#!/usr/bin/env python3
"""
Fix lighting/shading defects on assets/models/avatars/young_rena_hero.glb:
  1. Recompute consistent outward triangle winding via Blender bmesh.ops.recalc_face_normals
     across welded spatial vertices, then compute area-weighted smooth vertex normals
     shared seamlessly across UV seams.
  2. Keep only Base Color image (index 2) and TEXCOORD_0; drop black emissiveTexture,
     noisy normalTexture, metallicRoughnessTexture, and duplicate TEXCOORD_1..4.
  3. Set clean matte PBR material (metallicFactor=0.0, roughnessFactor=0.78, doubleSided=True).
  4. Compact bufferViews/accessors while preserving skin & ['Walk', 'Run'] animations verbatim.

Usage:
  blender --background --python scripts/fix_young_rena_lighting.py
"""
import json
import math
import os
import shutil
import struct
import bmesh
from mathutils import Vector

AVATAR_PATH = r"c:\Users\angiew\.gemini\antigravity\scratch\hongyadong-3d\assets\models\avatars\young_rena_hero.glb"
OPT_COPY_PATH = r"C:\Users\angiew\.gemini\antigravity\scratch\NewGLB-EmisWorld\new hero\optimized\young_rena_hero.glb"

TYPE_NUM_COMPS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT2": 4, "MAT3": 9, "MAT4": 16}
COMP_FMT = {
    5120: ("b", 1),
    5121: ("B", 1),
    5122: ("h", 2),
    5123: ("H", 2),
    5125: ("I", 4),
    5126: ("f", 4),
}


def read_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    magic, _, _ = struct.unpack_from("<III", data, 0)
    assert magic == 0x46546C67, f"Invalid GLB magic: {path}"
    off = 12
    gltf, bchunk = None, b""
    while off < len(data):
        clen, ctype = struct.unpack_from("<II", data, off)
        off += 8
        cd = data[off:off + clen]
        off += clen
        if ctype == 0x4E4F534A:
            gltf = json.loads(cd.decode("utf-8"))
        elif ctype == 0x004E4942:
            bchunk = cd
    return gltf, bchunk


def write_glb(path, gltf, bin_buf):
    while len(bin_buf) % 4 != 0:
        bin_buf.append(0)
    gltf["buffers"] = [{"byteLength": len(bin_buf)}]
    json_bytes = bytearray(json.dumps(gltf, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
    while len(json_bytes) % 4 != 0:
        json_bytes.append(0x20)
    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_buf)
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, total_len))
        f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
        f.write(json_bytes)
        f.write(struct.pack("<II", len(bin_buf), 0x004E4942))
        f.write(bin_buf)


def decode_acc(gltf, bchunk, ai):
    acc = gltf["accessors"][ai]
    bv = gltf["bufferViews"][acc["bufferView"]]
    base = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    nc = TYPE_NUM_COMPS[acc["type"]]
    fch, csz = COMP_FMT[acc["componentType"]]
    st = bv.get("byteStride", nc * csz)
    out = []
    for i in range(acc["count"]):
        vals = struct.unpack_from(f"<{nc}{fch}", bchunk, base + i * st)
        out.append(vals[0] if nc == 1 else vals)
    return out


def append_bv(new_bin, new_bvs, raw_bytes, target=None):
    while len(new_bin) % 4 != 0:
        new_bin.append(0)
    off = len(new_bin)
    new_bin.extend(raw_bytes)
    bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw_bytes)}
    if target is not None:
        bv["target"] = target
    idx = len(new_bvs)
    new_bvs.append(bv)
    return idx


def append_acc(new_bin, new_bvs, new_accs, values, acc_type, ctype, fmt_ch, min_max=False):
    if acc_type == "SCALAR":
        raw = struct.pack(f"<{len(values)}{fmt_ch}", *values)
    else:
        flat = [c for v in values for c in v]
        raw = struct.pack(f"<{len(flat)}{fmt_ch}", *flat)
    bv_idx = append_bv(new_bin, new_bvs, raw)
    acc = {"bufferView": bv_idx, "componentType": ctype, "count": len(values), "type": acc_type}
    if min_max and len(values) > 0:
        dims = len(values[0])
        acc["min"] = [float(min(v[d] for v in values)) for d in range(dims)]
        acc["max"] = [float(max(v[d] for v in values)) for d in range(dims)]
    idx = len(new_accs)
    new_accs.append(acc)
    return idx


def collect_used_accessors(gltf):
    used = set()
    for mesh in gltf.get("meshes", []):
        for prim in mesh.get("primitives", []):
            if "indices" in prim:
                used.add(prim["indices"])
            for ai in prim.get("attributes", {}).values():
                used.add(ai)
    for skin in gltf.get("skins", []):
        if "inverseBindMatrices" in skin:
            used.add(skin["inverseBindMatrices"])
    for anim in gltf.get("animations", []):
        for smp in anim.get("samplers", []):
            used.add(smp["input"])
            used.add(smp["output"])
    return used


def fix_normals_and_winding(positions, indices):
    # Weld spatial vertices in a temporary bmesh so recalc_face_normals treats closed shells properly
    pos_key = lambda p: (round(p[0], 5), round(p[1], 5), round(p[2], 5))
    key_to_uid = {}
    vert_to_uid = []
    unique_pos = []
    for p in positions:
        k = pos_key(p)
        uid = key_to_uid.get(k)
        if uid is None:
            uid = len(unique_pos)
            key_to_uid[k] = uid
            unique_pos.append(p)
        vert_to_uid.append(uid)

    bm = bmesh.new()
    bm_verts = [bm.verts.new(p) for p in unique_pos]
    bm.verts.ensure_lookup_table()

    tri_records = []
    n_tris = len(indices) // 3
    for t in range(n_tris):
        i0, i1, i2 = int(indices[3 * t]), int(indices[3 * t + 1]), int(indices[3 * t + 2])
        u0, u1, u2 = vert_to_uid[i0], vert_to_uid[i1], vert_to_uid[i2]
        p0, p1, p2 = Vector(positions[i0]), Vector(positions[i1]), Vector(positions[i2])
        orig_fn = (p1 - p0).cross(p2 - p0)
        bm_f = None
        if u0 != u1 and u1 != u2 and u2 != u0:
            try:
                bm_f = bm.faces.new((bm_verts[u0], bm_verts[u1], bm_verts[u2]))
            except ValueError:
                bm_f = None
        tri_records.append((i0, i1, i2, orig_fn, bm_f))

    bm.faces.ensure_lookup_table()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    flipped = 0
    fixed_indices = []
    accum = [[0.0, 0.0, 0.0] for _ in range(len(unique_pos))]

    for i0, i1, i2, orig_fn, bm_f in tri_records:
        if bm_f is not None and bm_f.is_valid and orig_fn.length > 1e-12:
            if bm_f.normal.dot(orig_fn) < 0.0:
                i1, i2 = i2, i1
                flipped += 1
        fixed_indices.extend((i0, i1, i2))

        p0, p1, p2 = positions[i0], positions[i1], positions[i2]
        e1 = (p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])
        e2 = (p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2])
        fn = (
            e1[1] * e2[2] - e1[2] * e2[1],
            e1[2] * e2[0] - e1[0] * e2[2],
            e1[0] * e2[1] - e1[1] * e2[0],
        )
        for vi in (i0, i1, i2):
            a = accum[vert_to_uid[vi]]
            a[0] += fn[0]; a[1] += fn[1]; a[2] += fn[2]

    bm.free()

    new_normals = []
    for vi in range(len(positions)):
        ax, ay, az = accum[vert_to_uid[vi]]
        ln = math.sqrt(ax * ax + ay * ay + az * az)
        if ln > 1e-12:
            new_normals.append((ax / ln, ay / ln, az / ln))
        else:
            new_normals.append((0.0, 1.0, 0.0))

    # Measure post-fix agreement
    neg_cnt = 0
    for t in range(n_tris):
        i0, i1, i2 = fixed_indices[3 * t], fixed_indices[3 * t + 1], fixed_indices[3 * t + 2]
        p0, p1, p2 = Vector(positions[i0]), Vector(positions[i1]), Vector(positions[i2])
        fn = (p1 - p0).cross(p2 - p0)
        if fn.length > 1e-12:
            fn.normalize()
            if fn.dot(Vector(new_normals[i0])) < 0.0:
                neg_cnt += 1

    print(f"  Triangles={n_tris}, flipped_winding={flipped}, post-fix inverted_dot_neg={neg_cnt} ({100.0 * neg_cnt / max(1, n_tris):.2f}%)")
    return fixed_indices, new_normals


def main():
    gltf, raw_bin = read_glb(AVATAR_PATH)
    prim = gltf["meshes"][0]["primitives"][0]
    attrs = prim["attributes"]

    positions = decode_acc(gltf, raw_bin, attrs["POSITION"])
    indices = decode_acc(gltf, raw_bin, prim["indices"])
    fixed_indices, new_normals = fix_normals_and_winding(positions, indices)

    # Find Base Color image bytes (via material -> baseColorTexture -> textures -> source)
    mat0 = gltf["materials"][prim.get("material", 0)]
    bc_tex_idx = mat0["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    bc_img_idx = gltf["textures"][bc_tex_idx]["source"]
    bc_img = dict(gltf["images"][bc_img_idx])
    obv = gltf["bufferViews"][bc_img["bufferView"]]
    bc_bytes = raw_bin[obv.get("byteOffset", 0):obv.get("byteOffset", 0) + obv["byteLength"]]

    # Strip redundant TEXCOORD_1..4, keep POSITION, NORMAL, TEXCOORD_0, JOINTS_0, WEIGHTS_0
    for extra_uv in ("TEXCOORD_1", "TEXCOORD_2", "TEXCOORD_3", "TEXCOORD_4"):
        attrs.pop(extra_uv, None)

    # Append new NORMAL & indices accessors into gltf before compacting
    tmp_bin = bytearray(raw_bin)
    bvs = gltf["bufferViews"]
    accs = gltf["accessors"]
    attrs["NORMAL"] = append_acc(tmp_bin, bvs, accs, new_normals, "VEC3", 5126, "f")
    if len(positions) < 65536:
        prim["indices"] = append_acc(tmp_bin, bvs, accs, fixed_indices, "SCALAR", 5123, "H")
    else:
        prim["indices"] = append_acc(tmp_bin, bvs, accs, fixed_indices, "SCALAR", 5125, "I")

    # Compact all used accessors/bufferViews cleanly
    used_accs = sorted(collect_used_accessors(gltf))
    used_bvs = sorted({accs[ai]["bufferView"] for ai in used_accs if "bufferView" in accs[ai]})

    new_bin = bytearray()
    new_bvs = []
    new_accs = []
    bv_remap = {}
    acc_remap = {}

    for obi in used_bvs:
        bv = dict(bvs[obi])
        off = bv.get("byteOffset", 0)
        raw = tmp_bin[off:off + bv["byteLength"]]
        new_bv_idx = append_bv(new_bin, new_bvs, raw)
        bv["buffer"] = 0
        bv["byteOffset"] = new_bvs[new_bv_idx]["byteOffset"]
        new_bvs[new_bv_idx] = bv
        bv_remap[obi] = new_bv_idx

    for oai in used_accs:
        acc = dict(accs[oai])
        if "bufferView" in acc:
            acc["bufferView"] = bv_remap[acc["bufferView"]]
        new_accs.append(acc)
        acc_remap[oai] = len(new_accs) - 1

    for mesh in gltf.get("meshes", []):
        for p in mesh.get("primitives", []):
            if "indices" in p:
                p["indices"] = acc_remap[p["indices"]]
            for k in list(p.get("attributes", {}).keys()):
                p["attributes"][k] = acc_remap[p["attributes"][k]]
    for skin in gltf.get("skins", []):
        if "inverseBindMatrices" in skin:
            skin["inverseBindMatrices"] = acc_remap[skin["inverseBindMatrices"]]
    for anim in gltf.get("animations", []):
        for smp in anim.get("samplers", []):
            smp["input"] = acc_remap[smp["input"]]
            smp["output"] = acc_remap[smp["output"]]

    # Write single Base Color image + clean matte anime PBR material
    bc_img["bufferView"] = append_bv(new_bin, new_bvs, bc_bytes)
    gltf["images"] = [bc_img]
    gltf["samplers"] = [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}]
    gltf["textures"] = [{"sampler": 0, "source": 0}]
    gltf["materials"] = [{
        "name": "Material_0",
        "doubleSided": True,
        "pbrMetallicRoughness": {
            "baseColorTexture": {"index": 0},
            "metallicFactor": 0.0,
            "roughnessFactor": 0.78,
        },
    }]
    prim["material"] = 0
    gltf["bufferViews"] = new_bvs
    gltf["accessors"] = new_accs

    write_glb(AVATAR_PATH, gltf, new_bin)
    print(f"Wrote fixed GLB: {AVATAR_PATH} ({os.path.getsize(AVATAR_PATH) / 1048576:.2f} MB)")
    if os.path.isdir(os.path.dirname(OPT_COPY_PATH)):
        shutil.copy2(AVATAR_PATH, OPT_COPY_PATH)
        print(f"Copied to: {OPT_COPY_PATH}")


if __name__ == "__main__":
    main()
