#!/usr/bin/env python3
"""
Prepare heavy rigged models (Group 2) and unrigged static models (Group 3)
using Blender 3.6 headless:
  - Group 2: collapse-decimate meshes >600 polys down to ~30k total tris,
    preserving skin weights, armature modifiers, and UVs.
  - Group 3: bake transforms, join meshes, weld duplicate vertices, verify
    +Z (glTF) / -Y (Blender) facing, normalize height with feet on Z=0,
    decimate to ~25-26k tris, place data-driven 19-bone humanoid rig, bind
    with automatic heat weights (+ capsule fallback), and apply anatomical
    weight cleanup (leg split, skirt protection, torso-arm separation).

Usage:
  blender --background --python scripts/blender_prepare_heroes.py
"""
import json
import math
import os
import struct
import sys
import bpy
import bmesh
from mathutils import Matrix, Vector

SRC_DIR = r"C:\Users\angiew\.gemini\antigravity\scratch\NewGLB-EmisWorld\new hero"
OUT_DIR = r"C:\Users\angiew\.gemini\antigravity\brain\7d487e65-ced0-4055-8f20-6097e8da9112\scratch\intermediate"

GROUP2_JOBS = [
    ("Egypt goddess.glb", "egypt_goddess_prep.glb", 30000),
    ("magneto_master_of_slumber.glb", "magneto_prep.glb", 30000),
    ("moon_knight_eternity_knight.glb", "moon_knight_prep.glb", 30000),
]

GROUP3_JOBS = [
    ("Student_tom.glb", "student_tom_prep.glb", 25000, 1.72, "student_tom"),
    ("young_rena_-_childhood_dream.glb", "young_rena_prep.glb", 26000, 1.48, "young_rena"),
    ("young_tom_-_childhood_memory.glb", "young_tom_prep.glb", 25000, 1.38, "young_tom"),
]

TYPE_NUM_COMPS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT2": 4, "MAT3": 9, "MAT4": 16}
COMP_FMT = {
    5120: ("b", 1),
    5121: ("B", 1),
    5122: ("h", 2),
    5123: ("H", 2),
    5125: ("I", 4),
    5126: ("f", 4),
}


def read_raw_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    magic, _, _ = struct.unpack_from("<III", data, 0)
    assert magic == 0x46546C67, f"Invalid GLB magic in {path}"
    off = 12
    gltf, bin_buf = None, bytearray()
    while off < len(data):
        clen, ctype = struct.unpack_from("<II", data, off)
        off += 8
        cd = data[off:off + clen]
        off += clen
        if ctype == 0x4E4F534A:
            gltf = json.loads(cd.decode("utf-8"))
        elif ctype == 0x004E4942:
            bin_buf = bytearray(cd)
    return gltf, bin_buf


def write_raw_glb(path, gltf, bin_buf):
    os.makedirs(os.path.dirname(path), exist_ok=True)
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


def decode_accessor(gltf, bin_buf, acc_idx):
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    base = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    n_comp = TYPE_NUM_COMPS[acc["type"]]
    fmt_ch, comp_sz = COMP_FMT[acc["componentType"]]
    stride = bv.get("byteStride", n_comp * comp_sz)
    norm = bool(acc.get("normalized", False))
    ctype = acc["componentType"]
    out = []
    for i in range(acc["count"]):
        vals = struct.unpack_from(f"<{n_comp}{fmt_ch}", bin_buf, base + i * stride)
        if norm:
            if ctype == 5120:
                vals = tuple(max(-1.0, v / 127.0) for v in vals)
            elif ctype == 5121:
                vals = tuple(v / 255.0 for v in vals)
            elif ctype == 5122:
                vals = tuple(max(-1.0, v / 32767.0) for v in vals)
            elif ctype == 5123:
                vals = tuple(v / 65535.0 for v in vals)
        out.append(vals[0] if n_comp == 1 else vals)
    return out


def append_raw_accessor(gltf, bin_buf, values, acc_type, comp_type, fmt_ch, min_max=False):
    while len(bin_buf) % 4 != 0:
        bin_buf.append(0)
    off = len(bin_buf)
    if acc_type == "SCALAR":
        raw = struct.pack(f"<{len(values)}{fmt_ch}", *values)
    else:
        flat = [c for v in values for c in v]
        raw = struct.pack(f"<{len(flat)}{fmt_ch}", *flat)
    bin_buf.extend(raw)
    bv_idx = len(gltf["bufferViews"])
    gltf["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
    acc = {"bufferView": bv_idx, "componentType": comp_type, "count": len(values), "type": acc_type}
    if min_max and len(values) > 0:
        if acc_type == "SCALAR":
            acc["min"] = [float(min(values))]
            acc["max"] = [float(max(values))]
        else:
            dims = len(values[0])
            acc["min"] = [float(min(v[d] for v in values)) for d in range(dims)]
            acc["max"] = [float(max(v[d] for v in values)) for d in range(dims)]
    acc_idx = len(gltf["accessors"])
    gltf["accessors"].append(acc)
    return acc_idx


def ensure_object_mode():
    if bpy.context.active_object and bpy.context.active_object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")


def decimate_raw_primitive(gltf, bin_buf, prim, ratio):
    attrs = prim["attributes"]
    positions = decode_accessor(gltf, bin_buf, attrs["POSITION"])
    if "indices" in prim:
        raw_idx = decode_accessor(gltf, bin_buf, prim["indices"])
    else:
        raw_idx = list(range(len(positions)))
    faces = []
    for k in range(0, len(raw_idx) - 2, 3):
        a, b, c = int(raw_idx[k]), int(raw_idx[k + 1]), int(raw_idx[k + 2])
        if a != b and b != c and a != c:
            faces.append((a, b, c))

    uv_names = sorted(k for k in attrs.keys() if k.startswith("TEXCOORD_"))
    uv_data = {k: decode_accessor(gltf, bin_buf, attrs[k]) for k in uv_names}
    has_skin = ("JOINTS_0" in attrs) and ("WEIGHTS_0" in attrs)
    joints_data = decode_accessor(gltf, bin_buf, attrs["JOINTS_0"]) if has_skin else None
    weights_data = decode_accessor(gltf, bin_buf, attrs["WEIGHTS_0"]) if has_skin else None

    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new("raw_prim")
    me.from_pydata(positions, [], faces)
    me.update()
    for p in me.polygons:
        p.use_smooth = True

    for uname in uv_names:
        uv_layer = me.uv_layers.new(name=uname)
        uarr = uv_data[uname]
        for poly in me.polygons:
            for li in poly.loop_indices:
                vi = me.loops[li].vertex_index
                uv_layer.data[li].uv = (float(uarr[vi][0]), float(uarr[vi][1]))

    obj = bpy.data.objects.new("raw_obj", me)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    if has_skin:
        vg_map = {}
        for vi in range(len(positions)):
            js = joints_data[vi]
            ws = weights_data[vi]
            for k in range(4):
                w = float(ws[k])
                if w <= 1e-6:
                    continue
                ji = int(js[k])
                vg = vg_map.get(ji)
                if vg is None:
                    vg = obj.vertex_groups.new(name=f"j_{ji}")
                    vg_map[ji] = vg
                vg.add([vi], w, "ADD")

    # Weld spatial duplicates at UV seams so COLLAPSE preserves UV boundaries cleanly
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.update_edit_mesh(me)
    bpy.ops.object.mode_set(mode="OBJECT")

    mod = obj.modifiers.new(name="RawDecimate", type="DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = ratio
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)

    if has_skin and len(obj.vertex_groups) > 0:
        bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
        bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)

    me.calc_normals_split()
    me.calc_loop_triangles()

    vg_idx_to_joint = {}
    if has_skin:
        for vg in obj.vertex_groups:
            vg_idx_to_joint[vg.index] = int(vg.name[2:])

    # Precompute per-vertex (joints4, weights4)
    v_skin = []
    if has_skin:
        for v in me.vertices:
            pairs = [(vg_idx_to_joint[g.group], float(g.weight)) for g in v.groups if g.weight > 1e-6 and g.group in vg_idx_to_joint]
            pairs.sort(key=lambda x: x[1], reverse=True)
            pairs = pairs[:4]
            wsum = sum(w for _, w in pairs)
            if wsum <= 1e-6:
                v_skin.append(((0, 0, 0, 0), (1.0, 0.0, 0.0, 0.0)))
            else:
                js = [j for j, _ in pairs] + [0] * (4 - len(pairs))
                ws = [w / wsum for _, w in pairs] + [0.0] * (4 - len(pairs))
                v_skin.append((tuple(js), tuple(ws)))

    out_pos = []
    out_nrm = []
    out_uvs = {u: [] for u in uv_names}
    out_joints = []
    out_weights = []
    out_indices = []
    vert_cache = {}
    uv_layers = {u: me.uv_layers[u].data for u in uv_names}

    for tri in me.loop_triangles:
        tri_idx = []
        for li in tri.loops:
            lp = me.loops[li]
            vi = lp.vertex_index
            nrm = lp.normal
            nlen = math.sqrt(nrm[0] * nrm[0] + nrm[1] * nrm[1] + nrm[2] * nrm[2])
            if nlen > 1e-8:
                nx, ny, nz = nrm[0] / nlen, nrm[1] / nlen, nrm[2] / nlen
            else:
                nx, ny, nz = 0.0, 1.0, 0.0
            uv_tup = tuple((float(uv_layers[u][li].uv[0]), float(uv_layers[u][li].uv[1])) for u in uv_names)
            key = (
                vi,
                round(nx, 4), round(ny, 4), round(nz, 4),
                tuple((round(uv[0], 5), round(uv[1], 5)) for uv in uv_tup),
            )
            idx = vert_cache.get(key)
            if idx is None:
                idx = len(out_pos)
                vert_cache[key] = idx
                co = me.vertices[vi].co
                out_pos.append((float(co[0]), float(co[1]), float(co[2])))
                out_nrm.append((float(nx), float(ny), float(nz)))
                for ui, uname in enumerate(uv_names):
                    out_uvs[uname].append(uv_tup[ui])
                if has_skin:
                    js, ws = v_skin[vi]
                    out_joints.append(js)
                    out_weights.append(ws)
            tri_idx.append(idx)
        if tri_idx[0] != tri_idx[1] and tri_idx[1] != tri_idx[2] and tri_idx[0] != tri_idx[2]:
            out_indices.extend(tri_idx)

    # Update glTF primitive accessors
    new_attrs = {}
    new_attrs["POSITION"] = append_raw_accessor(gltf, bin_buf, out_pos, "VEC3", 5126, "f", min_max=True)
    new_attrs["NORMAL"] = append_raw_accessor(gltf, bin_buf, out_nrm, "VEC3", 5126, "f")
    for uname in uv_names:
        new_attrs[uname] = append_raw_accessor(gltf, bin_buf, out_uvs[uname], "VEC2", 5126, "f")
    if has_skin:
        new_attrs["JOINTS_0"] = append_raw_accessor(gltf, bin_buf, out_joints, "VEC4", 5123, "H")
        new_attrs["WEIGHTS_0"] = append_raw_accessor(gltf, bin_buf, out_weights, "VEC4", 5126, "f")

    if len(out_pos) < 65536:
        prim["indices"] = append_raw_accessor(gltf, bin_buf, out_indices, "SCALAR", 5123, "H")
    else:
        prim["indices"] = append_raw_accessor(gltf, bin_buf, out_indices, "SCALAR", 5125, "I")
    prim["attributes"] = new_attrs
    return len(out_indices) // 3


def repack_small_primitive(gltf, bin_buf, prim):
    """Copy a small (un-decimated) primitive out of a shared interleaved bufferView into compact bufferViews."""
    attrs = prim["attributes"]
    new_attrs = {}
    for k, ai in attrs.items():
        acc = gltf["accessors"][ai]
        vals = decode_accessor(gltf, bin_buf, ai)
        ctype = acc["componentType"]
        fmt_ch = COMP_FMT[ctype][0]
        acc_type = acc["type"]
        # Preserve normalized integer or float format cleanly
        if acc.get("normalized", False):
            # decode_accessor returned normalized floats; store as FLOAT for simplicity
            new_attrs[k] = append_raw_accessor(
                gltf, bin_buf, vals, acc_type, 5126, "f", min_max=(k == "POSITION")
            )
        else:
            new_attrs[k] = append_raw_accessor(
                gltf, bin_buf, vals, acc_type, ctype, fmt_ch, min_max=(k == "POSITION")
            )
    if "indices" in prim:
        iai = prim["indices"]
        iacc = gltf["accessors"][iai]
        ivals = decode_accessor(gltf, bin_buf, iai)
        ctype = iacc["componentType"]
        fmt_ch = COMP_FMT[ctype][0]
        prim["indices"] = append_raw_accessor(gltf, bin_buf, ivals, "SCALAR", ctype, fmt_ch)
    prim["attributes"] = new_attrs


def process_group2(src_name, dst_name, target_tris):
    src_path = os.path.join(SRC_DIR, src_name)
    dst_path = os.path.join(OUT_DIR, dst_name)
    print(f"\n=== [Group 2 Raw-Primitive] {src_name} -> {dst_name} (target {target_tris} tris) ===")

    gltf, bin_buf = read_raw_glb(src_path)
    accs = gltf["accessors"]
    prim_tris = []
    for mi, m in enumerate(gltf.get("meshes", [])):
        for pi, p in enumerate(m.get("primitives", [])):
            if "indices" in p:
                t = accs[p["indices"]]["count"] // 3
            else:
                t = accs[p["attributes"]["POSITION"]]["count"] // 3
            prim_tris.append((mi, pi, p, t))

    total_tris = sum(t for _, _, _, t in prim_tris)
    small_tris = sum(t for _, _, _, t in prim_tris if t <= 600)
    big_tris = max(1, total_tris - small_tris)
    target_big = max(1000, target_tris - small_tris)
    ratio = min(1.0, float(target_big) / float(big_tris))
    print(f"  Before: prims={len(prim_tris)}, total_tris={total_tris}, ratio={ratio:.4f}")

    after_tris = 0
    for mi, pi, p, t in prim_tris:
        if t <= 600 or ratio >= 0.99:
            repack_small_primitive(gltf, bin_buf, p)
            after_tris += t
            continue
        nt = decimate_raw_primitive(gltf, bin_buf, p, ratio)
        after_tris += nt
    print(f"  After: total_tris={after_tris}")

    write_raw_glb(dst_path, gltf, bin_buf)
    print(f"  Exported {dst_path} ({os.path.getsize(dst_path) / 1048576:.2f} MB)")


def band_pts(coords, z_lo, z_hi, x_min=-1e9, x_max=1e9):
    return [v for v in coords if z_lo <= v.z <= z_hi and x_min <= v.x <= x_max]


def mean_vec(pts, fallback):
    if not pts:
        return Vector(fallback)
    s = Vector((0.0, 0.0, 0.0))
    for p in pts:
        s += p
    return s / float(len(pts))


def detect_facing_sign(coords, h):
    """
    In Blender Z-up coordinates, glTF +Z corresponds to Blender -Y.
    Check lower-leg/foot extension: toes protrude farther from ankle centroid
    toward the front direction. Returns +1 if already facing -Y, -1 if facing +Y.
    """
    foot_pts = [v for v in coords if 0.0 <= v.z <= 0.06 * h]
    ankle_pts = [v for v in coords if 0.07 * h <= v.z <= 0.14 * h]
    if not foot_pts or not ankle_pts:
        return 1
    ankle_y = sum(v.y for v in ankle_pts) / len(ankle_pts)
    min_y = min(v.y for v in foot_pts)
    max_y = max(v.y for v in foot_pts)
    fwd_neg = ankle_y - min_y
    fwd_pos = max_y - ankle_y
    print(f"  Facing probe: ankle_y={ankle_y:+.3f}, foot_y=[{min_y:+.3f},{max_y:+.3f}], neg_ext={fwd_neg:.3f}, pos_ext={fwd_pos:.3f}")
    return -1 if fwd_pos > fwd_neg * 1.15 else 1


def detect_crotch_z(coords, h):
    """Highest Z below 0.50*H where left and right legs have a clear center gap."""
    best_z = 0.30 * h
    for i in range(10, 50):
        frac = i / 100.0
        pts = band_pts(coords, (frac - 0.015) * h, (frac + 0.015) * h)
        if len(pts) < 20:
            continue
        mid = sum(1 for v in pts if abs(v.x) < 0.012)
        left = sum(1 for v in pts if v.x > 0.025)
        right = sum(1 for v in pts if v.x < -0.025)
        if mid == 0 and left >= 8 and right >= 8:
            best_z = frac * h
    return best_z


def detect_neck_z(coords, h, z_lo_frac=0.68, z_hi_frac=0.86):
    """Minimum torso/head width band between chest and head."""
    best_w = 1e9
    best_z = 0.78 * h
    for i in range(int(z_lo_frac * 100), int(z_hi_frac * 100)):
        frac = i / 100.0
        pts = band_pts(coords, (frac - 0.012) * h, (frac + 0.012) * h)
        if len(pts) < 20:
            continue
        # Use central core points within |x| < 0.16 to avoid shoulder/hair outliers
        core = [v for v in pts if abs(v.x) < 0.16]
        if len(core) < 15:
            core = pts
        xs = sorted(v.x for v in core)
        w = xs[int(len(xs) * 0.95)] - xs[int(len(xs) * 0.05)]
        if w < best_w:
            best_w = w
            best_z = frac * h
    return best_z


def detect_outer_arm_point(coords, z_center, half_band, side, x_inner_min):
    """Find centroid of outer arm slice on +X (L, side=+1) or -X (R, side=-1)."""
    pts = [
        v for v in coords
        if (z_center - half_band) <= v.z <= (z_center + half_band)
        and (v.x * side) >= x_inner_min
    ]
    if not pts:
        return None
    # Take the outer 60% in X to lock onto the arm cylinder rather than skirt/torso edge
    pts_sorted = sorted(pts, key=lambda v: v.x * side, reverse=True)
    outer = pts_sorted[:max(6, int(len(pts_sorted) * 0.65))]
    # Filter to tight cluster around outer median X so hand/skirt aren't mixed
    med_x = outer[len(outer) // 2].x
    cluster = [v for v in outer if abs(v.x - med_x) < 0.08]
    return mean_vec(cluster or outer, outer[0])


def compute_skeleton_joints(coords, h, profile):
    crotch_z = detect_crotch_z(coords, h)
    neck_z = detect_neck_z(coords, h)
    hips_z = crotch_z + (0.045 if profile != "young_tom" else 0.055) * h
    spine_z = hips_z + (neck_z - hips_z) * 0.30
    chest_z = hips_z + (neck_z - hips_z) * 0.66
    head_base_z = neck_z + 0.035 * h
    head_top_z = 0.96 * h

    # Spine/torso Y centroids
    hips_pts = band_pts(coords, hips_z - 0.025 * h, hips_z + 0.025 * h, -0.14, 0.14)
    spine_pts = band_pts(coords, spine_z - 0.025 * h, spine_z + 0.025 * h, -0.14, 0.14)
    chest_pts = band_pts(coords, chest_z - 0.025 * h, chest_z + 0.025 * h, -0.14, 0.14)
    neck_pts = band_pts(coords, neck_z - 0.02 * h, neck_z + 0.02 * h, -0.10, 0.10)
    head_pts = band_pts(coords, head_base_z, 0.92 * h, -0.15, 0.15)

    hips_p = Vector((0.0, mean_vec(hips_pts, (0, 0, hips_z)).y, hips_z))
    spine_p = Vector((0.0, mean_vec(spine_pts, (0, hips_p.y, spine_z)).y, spine_z))
    chest_p = Vector((0.0, mean_vec(chest_pts, (0, spine_p.y, chest_z)).y, chest_z))
    neck_p = Vector((0.0, mean_vec(neck_pts, (0, chest_p.y, neck_z)).y, neck_z))
    head_p = Vector((0.0, mean_vec(head_pts, (0, neck_p.y, head_base_z)).y, head_base_z))
    head_top = Vector((0.0, head_p.y, head_top_z))

    # Legs per side
    joints = {
        "hips": hips_p,
        "spine": spine_p,
        "chest": chest_p,
        "neck": neck_p,
        "head": head_p,
        "head_top": head_top,
        "crotch_z": crotch_z,
        "neck_z": neck_z,
    }

    for side, sname in [(+1, "L"), (-1, "R")]:
        x_lo = 0.015 if side > 0 else -1e9
        x_hi = 1e9 if side > 0 else -0.015
        thigh_pts = band_pts(coords, crotch_z * 0.86, crotch_z * 0.98, x_lo, x_hi)
        knee_pts = band_pts(coords, crotch_z * 0.50, crotch_z * 0.58, x_lo, x_hi)
        ankle_pts = band_pts(coords, 0.04 * h, 0.09 * h, x_lo, x_hi)
        foot_pts = band_pts(coords, 0.0, 0.04 * h, x_lo, x_hi)

        thigh_c = mean_vec(thigh_pts, (0.09 * side, hips_p.y, crotch_z * 0.92))
        knee_c = mean_vec(knee_pts, (thigh_c.x, thigh_c.y - 0.01, crotch_z * 0.54))
        ankle_c = mean_vec(ankle_pts, (thigh_c.x, thigh_c.y + 0.02, 0.06 * h))

        # Toe sits toward front (-Y) of foot cluster
        if foot_pts:
            toe_y = min(v.y for v in foot_pts) + 0.02
            toe_x = ankle_c.x
        else:
            toe_y = ankle_c.y - 0.10
            toe_x = ankle_c.x
        toe_c = Vector((toe_x, toe_y, 0.015 * h))
        toe_tip = Vector((toe_x, toe_y - 0.04, 0.010 * h))

        if profile == "young_rena":
            # Above knee is flared skirt; lock thigh X/Y to upper leg line below skirt
            upper_leg_pts = band_pts(coords, crotch_z * 0.62, crotch_z * 0.75, x_lo, x_hi)
            ul_c = mean_vec(upper_leg_pts, knee_c)
            joints[f"thigh_{sname}"] = Vector((ul_c.x, ul_c.y, crotch_z * 0.94))
        else:
            joints[f"thigh_{sname}"] = Vector((thigh_c.x, thigh_c.y, crotch_z * 0.94))
        joints[f"knee_{sname}"] = Vector((knee_c.x, knee_c.y, crotch_z * 0.54))
        joints[f"ankle_{sname}"] = Vector((ankle_c.x, ankle_c.y, 0.055 * h))
        joints[f"toe_{sname}"] = toe_c
        joints[f"toe_tip_{sname}"] = toe_tip

        # Arms per side
        if profile == "student_tom":
            sh_z, el_z, wr_z, hd_z = 0.745 * h, 0.59 * h, 0.46 * h, 0.40 * h
            x_sh, x_el, x_wr = 0.17, 0.21, 0.23
            fallback_sh = Vector((0.18 * side, chest_p.y + 0.02, sh_z))
            fallback_el = Vector((0.25 * side, chest_p.y + 0.04, el_z))
            fallback_wr = Vector((0.28 * side, chest_p.y - 0.01, wr_z))
            fallback_hd = Vector((0.30 * side, chest_p.y - 0.03, hd_z))
        elif profile == "young_rena":
            sh_z, el_z, wr_z, hd_z = 0.70 * h, 0.55 * h, 0.44 * h, 0.39 * h
            x_sh, x_el, x_wr = 0.15, 0.22, 0.28
            fallback_sh = Vector((0.15 * side, chest_p.y, sh_z))
            fallback_el = Vector((0.24 * side, chest_p.y, el_z))
            fallback_wr = Vector((0.32 * side, chest_p.y, wr_z))
            fallback_hd = Vector((0.35 * side, chest_p.y, hd_z))
        else:  # young_tom
            sh_z, el_z, wr_z, hd_z = 0.695 * h, 0.54 * h, 0.42 * h, 0.36 * h
            x_sh, x_el, x_wr = 0.115, 0.13, 0.135
            fallback_sh = Vector((0.125 * side, chest_p.y + 0.02, sh_z))
            fallback_el = Vector((0.165 * side, chest_p.y + 0.02, el_z))
            fallback_wr = Vector((0.175 * side, chest_p.y + 0.01, wr_z))
            fallback_hd = Vector((0.180 * side, chest_p.y, hd_z))

        sh_p = detect_outer_arm_point(coords, sh_z, 0.025 * h, side, x_sh) or fallback_sh
        el_p = detect_outer_arm_point(coords, el_z, 0.025 * h, side, x_el) or fallback_el
        wr_p = detect_outer_arm_point(coords, wr_z, 0.025 * h, side, x_wr) or fallback_wr
        if profile == "young_tom":
            # Keep hand tip aligned with wrist X/Y and ending above shorts flare (z=0.51)
            hd_p = Vector((wr_p.x, wr_p.y, wr_z - 0.065))
        else:
            hd_p = detect_outer_arm_point(coords, hd_z, 0.025 * h, side, x_wr) or fallback_hd

        # Keep clavicle inboard of shoulder joint
        clav_p = Vector((0.04 * side, (chest_p.y + sh_p.y) * 0.5, sh_p.z + 0.01 * h))
        joints[f"clav_{sname}"] = clav_p
        joints[f"sh_{sname}"] = Vector((sh_p.x * 0.88, sh_p.y, sh_z))
        joints[f"el_{sname}"] = Vector((el_p.x, el_p.y, el_z))
        joints[f"wr_{sname}"] = Vector((wr_p.x, wr_p.y, wr_z))
        joints[f"hd_{sname}"] = Vector((hd_p.x, hd_p.y, hd_z))

    return joints


def create_armature(name, joints):
    arm_data = bpy.data.armatures.new(name + "_Data")
    arm_obj = bpy.data.objects.new(name, arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")

    eb = arm_data.edit_bones

    def add_bone(bname, head, tail, parent=None, connect=False):
        b = eb.new(bname)
        b.head = Vector(head)
        t = Vector(tail)
        if (t - b.head).length < 0.005:
            t = b.head + Vector((0, 0, 0.03))
        b.tail = t
        if parent:
            b.parent = parent
            b.use_connect = connect
        # Align roll consistently (+Z local toward world -Y for torso/limbs)
        b.align_roll(Vector((0.0, -1.0, 0.0)))
        return b

    hips = add_bone("Hips", joints["hips"], joints["spine"])
    spine = add_bone("Spine", joints["spine"], joints["chest"], hips, connect=True)
    chest = add_bone("Chest", joints["chest"], joints["neck"], spine, connect=True)
    neck = add_bone("Neck", joints["neck"], joints["head"], chest, connect=True)
    add_bone("Head", joints["head"], joints["head_top"], neck, connect=True)

    for s in ("L", "R"):
        clav = add_bone(f"Shoulder.{s}", joints[f"clav_{s}"], joints[f"sh_{s}"], chest, connect=False)
        uarm = add_bone(f"UpperArm.{s}", joints[f"sh_{s}"], joints[f"el_{s}"], clav, connect=True)
        farm = add_bone(f"Forearm.{s}", joints[f"el_{s}"], joints[f"wr_{s}"], uarm, connect=True)
        add_bone(f"Hand.{s}", joints[f"wr_{s}"], joints[f"hd_{s}"], farm, connect=True)

        thigh = add_bone(f"Thigh.{s}", joints[f"thigh_{s}"], joints[f"knee_{s}"], hips, connect=False)
        shin = add_bone(f"Shin.{s}", joints[f"knee_{s}"], joints[f"ankle_{s}"], thigh, connect=True)
        foot = add_bone(f"Foot.{s}", joints[f"ankle_{s}"], joints[f"toe_{s}"], shin, connect=True)
        add_bone(f"Toe.{s}", joints[f"toe_{s}"], joints[f"toe_tip_{s}"], foot, connect=True)

    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def point_seg_dist(p, a, b):
    ab = b - a
    len_sq = ab.length_squared
    if len_sq < 1e-10:
        return (p - a).length
    t = max(0.0, min(1.0, (p - a).dot(ab) / len_sq))
    proj = a + ab * t
    return (p - proj).length


def fallback_capsule_weights(mesh_obj, arm_obj, joints, h, profile):
    """Assign smooth inverse-distance capsule weights to any unweighted vertices."""
    vgroups = {vg.name: vg for vg in mesh_obj.vertex_groups}
    for b in arm_obj.data.bones:
        if b.name not in vgroups:
            vgroups[b.name] = mesh_obj.vertex_groups.new(name=b.name)

    segs = [(b.name, b.head_local.copy(), b.tail_local.copy()) for b in arm_obj.data.bones]
    crotch_z = joints["crotch_z"]
    hips_z = joints["hips"].z
    neck_z = joints["neck_z"]
    arm_segs = []
    for s in ("L", "R"):
        arm_segs.append((joints[f"sh_{s}"], joints[f"el_{s}"]))
        arm_segs.append((joints[f"el_{s}"], joints[f"wr_{s}"]))
        arm_segs.append((joints[f"wr_{s}"], joints[f"hd_{s}"]))

    arm_set = {"Shoulder.L", "UpperArm.L", "Forearm.L", "Hand.L", "Shoulder.R", "UpperArm.R", "Forearm.R", "Hand.R"}
    fixed = 0
    for v in mesh_obj.data.vertices:
        wsum = sum(g.weight for g in v.groups)
        if wsum >= 0.05:
            continue
        fixed += 1
        co = v.co
        in_skirt = (profile == "young_rena") and (crotch_z * 0.72 <= co.z <= hips_z + 0.10 * h)
        near_arm = min(point_seg_dist(co, a, b) for a, b in arm_segs) < 0.068
        scores = []
        for bname, a, b in segs:
            if co.z < crotch_z - 0.01:
                if co.x >= 0.0 and bname.endswith(".R"):
                    continue
                if co.x < 0.0 and bname.endswith(".L"):
                    continue
            if co.z > neck_z + 0.02 and bname not in ("Neck", "Head"):
                continue
            if co.x > 0.04 and bname in {"Shoulder.R", "UpperArm.R", "Forearm.R", "Hand.R"}:
                continue
            if co.x < -0.04 and bname in {"Shoulder.L", "UpperArm.L", "Forearm.L", "Hand.L"}:
                continue
            if in_skirt and not near_arm and bname in arm_set:
                continue
            if profile == "young_tom" and abs(co.x) < 0.115 and co.z < neck_z and bname in arm_set:
                continue
            d = point_seg_dist(co, a, b)
            scores.append((bname, 1.0 / ((d + 0.022) ** 3.2)))
        if not scores:
            scores = [("Hips", 1.0)]
        scores.sort(key=lambda x: x[1], reverse=True)
        top = scores[:4]
        tot = sum(s for _, s in top) or 1.0
        for bname, s in top:
            vgroups[bname].add([v.index], s / tot, "REPLACE")
    print(f"  Capsule fallback applied to {fixed} unweighted verts")


def cleanup_weights(mesh_obj, arm_obj, joints, h, profile):
    fallback_capsule_weights(mesh_obj, arm_obj, joints, h, profile)

    vgroups = mesh_obj.vertex_groups
    vg_idx_to_name = {vg.index: vg.name for vg in vgroups}
    vg_by_name = {vg.name: vg for vg in vgroups}

    crotch_z = joints["crotch_z"]
    hips_z = joints["hips"].z
    neck_z = joints["neck_z"]

    arm_bones_L = {"Shoulder.L", "UpperArm.L", "Forearm.L", "Hand.L"}
    arm_bones_R = {"Shoulder.R", "UpperArm.R", "Forearm.R", "Hand.R"}
    arm_bones_all = arm_bones_L | arm_bones_R
    leg_bones_L = {"Thigh.L", "Shin.L", "Foot.L", "Toe.L"}
    leg_bones_R = {"Thigh.R", "Shin.R", "Foot.R", "Toe.R"}

    # Precompute arm segment endpoints for proximity test
    arm_segs = []
    for s in ("L", "R"):
        arm_segs.append((joints[f"sh_{s}"], joints[f"el_{s}"]))
        arm_segs.append((joints[f"el_{s}"], joints[f"wr_{s}"]))
        arm_segs.append((joints[f"wr_{s}"], joints[f"hd_{s}"]))

    for v in mesh_obj.data.vertices:
        co = v.co
        # 1. Strict left/right leg separation below crotch
        if co.z < crotch_z - 0.005:
            if co.x > 0.006:
                for bn in leg_bones_R:
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])
            elif co.x < -0.006:
                for bn in leg_bones_L:
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])

        # 2. Prevent cross-side arm contamination
        if co.x > 0.04:
            for bn in arm_bones_R:
                if bn in vg_by_name:
                    vg_by_name[bn].remove([v.index])
        elif co.x < -0.04:
            for bn in arm_bones_L:
                if bn in vg_by_name:
                    vg_by_name[bn].remove([v.index])

        # 3. Profile-specific anatomical separation
        if profile == "young_rena":
            # Skirt zone: protect skirt from arm/hand weights unless vertex is right inside forearm/hand
            if crotch_z * 0.82 <= co.z <= hips_z + 0.08 * h:
                min_arm_d = min(point_seg_dist(co, a, b) for a, b in arm_segs)
                if min_arm_d > 0.065:
                    for bn in ("UpperArm.L", "Forearm.L", "Hand.L", "UpperArm.R", "Forearm.R", "Hand.R"):
                        if bn in vg_by_name:
                            vg_by_name[bn].remove([v.index])
                    # Also ensure skirt stays split cleanly L/R near legs and anchors to Hips
                    if abs(co.x) < 0.06:
                        if "Hips" in vg_by_name:
                            vg_by_name["Hips"].add([v.index], 0.35, "ADD")

        elif profile == "young_tom":
            # Shorts & lower body (z < 0.52m): strictly zero arm weights so swinging hands never pull shorts!
            if co.z < 0.52:
                for bn in arm_bones_all:
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])
                rem = sum(
                    g.weight for g in v.groups
                    if vg_idx_to_name.get(g.group) not in arm_bones_all
                )
                if rem < 0.05:
                    target_b = "Thigh.L" if co.x > 0.02 else ("Thigh.R" if co.x < -0.02 else "Hips")
                    vg_by_name[target_b].add([v.index], 1.0, "REPLACE")
            # Inner torso core: keep arms from pulling chest/belly
            elif abs(co.x) < 0.115 and co.z < neck_z:
                for bn in arm_bones_all:
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])
                # Ensure core has torso weight if removing arm left it empty
                rem = sum(
                    g.weight for g in v.groups
                    if vg_idx_to_name.get(g.group) not in arm_bones_all
                )
                if rem < 0.05:
                    target_b = "Chest" if co.z > (hips_z + neck_z) * 0.5 else "Spine"
                    vg_by_name[target_b].add([v.index], 1.0, "REPLACE")

        elif profile == "student_tom":
            # Inner torso core below shoulder shouldn't be pulled by Forearm/Hand
            if abs(co.x) < 0.135 and co.z < neck_z:
                for bn in ("Forearm.L", "Hand.L", "Forearm.R", "Hand.R"):
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])
            # Left-hand hanging ribbon (outer x > 0.22, z in 0.58..0.82): attach cleanly to Hand.L (no leg/hip split)
            if co.x > 0.22 and 0.56 <= co.z <= 0.82:
                for bn in leg_bones_L | leg_bones_R | {"Hips", "Spine"}:
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])
                rem = sum(g.weight for g in v.groups)
                if rem < 0.05 and "Hand.L" in vg_by_name:
                    vg_by_name["Hand.L"].add([v.index], 1.0, "REPLACE")

        # 4. Head isolation above neck so arms/chest don't warp chin/hair
        if co.z > neck_z + 0.04 * h:
            for bn in arm_bones_all | leg_bones_L | leg_bones_R | {"Hips", "Spine"}:
                if bn in vg_by_name:
                    vg_by_name[bn].remove([v.index])
            rem = sum(g.weight for g in v.groups)
            if rem < 0.05 and "Head" in vg_by_name:
                vg_by_name["Head"].add([v.index], 1.0, "REPLACE")

    # Smooth in WEIGHT_PAINT mode, limit to 4 bones per vertex (glTF limit), and normalize
    ensure_object_mode()
    bpy.ops.object.select_all(action="DESELECT")
    mesh_obj.select_set(True)
    bpy.context.view_layer.objects.active = mesh_obj
    if len(mesh_obj.vertex_groups) > 0:
        mesh_obj.vertex_groups.active_index = 0
    try:
        bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
        bpy.ops.object.vertex_group_smooth(group_select_mode="ALL", factor=0.4, repeat=3)
        bpy.ops.object.mode_set(mode="OBJECT")
    except Exception as e:
        ensure_object_mode()
        print(f"  Smooth note: {e}")

    # Post-smooth strict guard for young_tom red shorts (crimson pixels or z < 0.51m)
    if profile == "young_tom":
        base_img = None
        for mat in mesh_obj.data.materials:
            if mat and mat.use_nodes and mat.node_tree:
                bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                if bsdf and bsdf.inputs["Base Color"].is_linked:
                    nd = bsdf.inputs["Base Color"].links[0].from_node
                    if nd.type == "TEX_IMAGE" and nd.image:
                        base_img = nd.image
                        break
        vert_uv = {}
        if base_img and mesh_obj.data.uv_layers:
            uv_data = mesh_obj.data.uv_layers[0].data
            for lp in mesh_obj.data.loops:
                if lp.vertex_index not in vert_uv:
                    vert_uv[lp.vertex_index] = uv_data[lp.index].uv
            iw, ih = base_img.size[0], base_img.size[1]
            px = list(base_img.pixels)
        else:
            iw = ih = 0
            px = []

        shorts_fixed = 0
        for v in mesh_obj.data.vertices:
            co = v.co
            is_shorts = (co.z < 0.51)
            if not is_shorts and co.z < 0.65 and v.index in vert_uv and iw > 0:
                u, vv = vert_uv[v.index]
                ix = max(0, min(iw - 1, int((u % 1.0) * iw)))
                iy = max(0, min(ih - 1, int((vv % 1.0) * ih)))
                off = (iy * iw + ix) * 4
                r, g, b = px[off], px[off + 1], px[off + 2]
                if r > 0.10 and r > 1.55 * max(g, 0.01) and r > 1.55 * max(b, 0.01):
                    is_shorts = True
            if is_shorts:
                had_arm = any(vg_idx_to_name.get(g.group) in arm_bones_all and g.weight > 1e-4 for g in v.groups)
                if had_arm:
                    shorts_fixed += 1
                for bn in arm_bones_all:
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])
                rem = sum(g.weight for g in v.groups if vg_idx_to_name.get(g.group) not in arm_bones_all)
                if rem < 0.05:
                    tb = "Thigh.L" if co.x > 0.02 else ("Thigh.R" if co.x < -0.02 else "Hips")
                    vg_by_name[tb].add([v.index], 1.0, "REPLACE")
        print(f"  young_tom shorts guard cleaned {shorts_fixed} vertices")
        # Gentle 1-pass transition smooth so finger/pocket bridge triangles don't snap sharply
        try:
            bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
            bpy.ops.object.vertex_group_smooth(group_select_mode="ALL", factor=0.25, repeat=1)
            bpy.ops.object.mode_set(mode="OBJECT")
        except Exception:
            ensure_object_mode()
        # Re-clear arm weights below z=0.49m so leg hem stays clean
        for v in mesh_obj.data.vertices:
            if v.co.z < 0.49:
                for bn in arm_bones_all:
                    if bn in vg_by_name:
                        vg_by_name[bn].remove([v.index])

    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)


def process_group3(src_name, dst_name, target_tris, target_height, profile):
    src_path = os.path.join(SRC_DIR, src_name)
    dst_path = os.path.join(OUT_DIR, dst_name)
    print(f"\n=== [Group 3] {src_name} -> {dst_name} (target {target_tris} tris, H={target_height}m) ===")

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src_path)
    bpy.context.view_layer.update()

    # Bake world transforms into each mesh and detach from parent empties
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    for m in meshes:
        mw = m.matrix_world.copy()
        m.parent = None
        m.matrix_world = Matrix.Identity(4)
        m.data.transform(mw)

    for o in list(bpy.data.objects):
        if o.type != "MESH":
            bpy.data.objects.remove(o, do_unlink=True)

    # Join all meshes into one
    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        m.select_set(True)
    mesh_obj = meshes[0]
    bpy.context.view_layer.objects.active = mesh_obj
    if len(meshes) > 1:
        bpy.ops.object.join()
    mesh_obj.name = f"{profile}_mesh"

    # Weld split Object_0..N seams and fix normals
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(mesh_obj.data)
    before_v = len(bm.verts)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0003)
    bmesh.update_edit_mesh(mesh_obj.data)
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.delete_loose(use_verts=True, use_edges=True, use_faces=False)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    print(f"  Joined & welded verts: {before_v} -> {len(mesh_obj.data.vertices)}, polys={len(mesh_obj.data.polygons)}")

    # Compute raw world bbox and normalize to target height, feet at Z=0, centered X/Y
    coords = [v.co.copy() for v in mesh_obj.data.vertices]
    min_x = min(v.x for v in coords); max_x = max(v.x for v in coords)
    min_y = min(v.y for v in coords); max_y = max(v.y for v in coords)
    min_z = min(v.z for v in coords); max_z = max(v.z for v in coords)
    raw_h = max(1e-5, max_z - min_z)
    scale = target_height / raw_h
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)

    tmat = Matrix.Scale(scale, 4) @ Matrix.Translation(Vector((-cx, -cy, -min_z)))
    mesh_obj.data.transform(tmat)

    # Check facing sign; rotate 180 deg around Z if toes point +Y instead of -Y
    coords = [v.co.copy() for v in mesh_obj.data.vertices]
    if detect_facing_sign(coords, target_height) < 0:
        print("  Rotating 180 deg around Z so character faces -Y (glTF +Z)")
        mesh_obj.data.transform(Matrix.Rotation(math.pi, 4, "Z"))
        coords = [v.co.copy() for v in mesh_obj.data.vertices]

    # Decimate before rigging so heat weighting is fast and clean
    cur_polys = len(mesh_obj.data.polygons)
    if cur_polys > target_tris:
        ratio = float(target_tris) / float(cur_polys)
        mod = mesh_obj.modifiers.new(name="HeroDecimate", type="DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = ratio
        mod.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier=mod.name)
    print(f"  Decimated: verts={len(mesh_obj.data.vertices)}, polys={len(mesh_obj.data.polygons)}")

    # Re-read coordinates after decimation
    coords = [v.co.copy() for v in mesh_obj.data.vertices]
    joints = compute_skeleton_joints(coords, target_height, profile)
    print(f"  Skeleton landmarks: crotch_z={joints['crotch_z']:.3f}, hips_z={joints['hips'].z:.3f}, neck_z={joints['neck_z']:.3f}")
    for side in ("L", "R"):
        print(f"    Arm.{side}: sh={tuple(round(v,3) for v in joints[f'sh_{side}'])} el={tuple(round(v,3) for v in joints[f'el_{side}'])} wr={tuple(round(v,3) for v in joints[f'wr_{side}'])}")
        print(f"    Leg.{side}: th={tuple(round(v,3) for v in joints[f'thigh_{side}'])} kn={tuple(round(v,3) for v in joints[f'knee_{side}'])} an={tuple(round(v,3) for v in joints[f'ankle_{side}'])}")

    arm_obj = create_armature(f"{profile}_Armature", joints)

    # Bind with ARMATURE_AUTO
    bpy.ops.object.select_all(action="DESELECT")
    mesh_obj.select_set(True)
    arm_obj.select_set(True)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")

    cleanup_weights(mesh_obj, arm_obj, joints, target_height, profile)

    # Report unweighted count
    zero_w = sum(1 for v in mesh_obj.data.vertices if sum(g.weight for g in v.groups) < 0.01)
    print(f"  Post-cleanup zero-weight verts: {zero_w}/{len(mesh_obj.data.vertices)}")

    os.makedirs(OUT_DIR, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=dst_path,
        export_format="GLB",
        export_animations=False,
        export_skins=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    print(f"  Exported {dst_path} ({os.path.getsize(dst_path) / 1048576:.2f} MB)")


def main():
    only = None
    if "--" in sys.argv:
        args = sys.argv[sys.argv.index("--") + 1:]
        if args:
            only = set(args)

    for src, dst, t_tris in GROUP2_JOBS:
        if only and dst not in only and src not in only:
            continue
        process_group2(src, dst, t_tris)

    for src, dst, t_tris, th, prof in GROUP3_JOBS:
        if only and dst not in only and prof not in only and src not in only:
            continue
        process_group3(src, dst, t_tris, th, prof)


if __name__ == "__main__":
    main()
