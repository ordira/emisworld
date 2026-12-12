#!/usr/bin/env python3
"""
Optimize all 9 hero GLB models (compact buffers, compress textures) and bake
natural, scale-aware skeletal 'Walk' and 'Run' animations only.

Reads:
  - Group 1 (light rigged): directly from NewGLB-EmisWorld/new hero/
  - Group 2 & 3 (decimated / auto-rigged by blender_prepare_heroes.py): from intermediate/

Writes:
  - NewGLB-EmisWorld/new hero/optimized/<stem>_hero.glb

Usage:
  python scripts/optimize_and_animate_heroes.py
  python scripts/optimize_and_animate_heroes.py --only belle_hero.glb student_tom_hero.glb
"""
import argparse
import io
import json
import math
import os
import re
import struct
from PIL import Image

RAW_DIR = r"C:\Users\angiew\.gemini\antigravity\scratch\NewGLB-EmisWorld\new hero"
PREP_DIR = r"C:\Users\angiew\.gemini\antigravity\brain\7d487e65-ced0-4055-8f20-6097e8da9112\scratch\intermediate"
OUT_DIR = os.path.join(RAW_DIR, "optimized")

HERO_JOBS = [
    # Group 1: light rigged originals
    {
        "src": os.path.join(RAW_DIR, "belle_zenless_zone_zero_by_nekopixil.glb"),
        "dst": "belle_hero.glb",
        "rig": "bip001",
        "target_arm_elev": -68.0,
        "walk_leg": 23.0,
        "run_leg": 38.0,
        "walk_arm": 18.0,
        "run_arm": 40.0,
        "arm_clear": 3.0,
    },
    {
        "src": os.path.join(RAW_DIR, "ocarina_of_time_remake_-_malon.glb"),
        "dst": "malon_hero.glb",
        "rig": "oot_malon",
        "target_arm_elev": -68.0,
        "walk_leg": 21.0,
        "run_leg": 29.0,
        "walk_arm": 19.0,
        "run_arm": 38.0,
        "arm_clear": 3.0,
    },
    {
        "src": os.path.join(RAW_DIR, "ocarina_of_time_remake_-_saria.glb"),
        "dst": "saria_hero.glb",
        "rig": "oot_saria",
        "target_arm_elev": -68.0,
        "walk_leg": 22.0,
        "run_leg": 36.0,
        "walk_arm": 19.0,
        "run_arm": 38.0,
        "arm_clear": 4.0,
    },
    # Group 2: decimated rigged
    {
        "src": os.path.join(PREP_DIR, "egypt_goddess_prep.glb"),
        "dst": "egypt_goddess_hero.glb",
        "rig": "unreal",
        "target_arm_elev": -70.0,
        "walk_leg": 24.0,
        "run_leg": 40.0,
        "walk_arm": 20.0,
        "run_arm": 42.0,
        "arm_clear": 3.0,
    },
    {
        "src": os.path.join(PREP_DIR, "magneto_prep.glb"),
        "dst": "magneto_hero.glb",
        "rig": "unreal",
        "target_arm_elev": -70.0,
        "walk_leg": 24.0,
        "run_leg": 40.0,
        "walk_arm": 20.0,
        "run_arm": 42.0,
        "arm_clear": 3.0,
    },
    {
        "src": os.path.join(PREP_DIR, "moon_knight_prep.glb"),
        "dst": "moon_knight_hero.glb",
        "rig": "unreal",
        "target_arm_elev": -70.0,
        "walk_leg": 24.0,
        "run_leg": 40.0,
        "walk_arm": 20.0,
        "run_arm": 42.0,
        "arm_clear": 3.0,
    },
    # Group 3: auto-rigged
    {
        "src": os.path.join(PREP_DIR, "student_tom_prep.glb"),
        "dst": "student_tom_hero.glb",
        "rig": "autorig",
        "target_arm_elev": -70.0,
        "walk_leg": 23.0,
        "run_leg": 38.0,
        "walk_arm": 18.0,
        "run_arm": 36.0,
        "arm_clear": 4.0,
    },
    {
        "src": os.path.join(PREP_DIR, "young_rena_prep.glb"),
        "dst": "young_rena_hero.glb",
        "rig": "autorig",
        "target_arm_elev": -66.0,
        "walk_leg": 20.0,
        "run_leg": 34.0,
        "walk_arm": 17.0,
        "run_arm": 34.0,
        "arm_clear": 5.0,
    },
    {
        "src": os.path.join(PREP_DIR, "young_tom_prep.glb"),
        "dst": "young_tom_hero.glb",
        "rig": "autorig",
        "target_arm_elev": -64.0,
        "walk_leg": 21.0,
        "run_leg": 34.0,
        "walk_arm": 11.0,
        "run_arm": 18.0,
        "run_elbow": -36.0,
        "arm_clear": 5.0,
    },
]


# ---------- Quaternion & Matrix Helpers (glTF uses [x, y, z, w]) ----------

def qnorm(q):
    x, y, z, w = q
    n = math.sqrt(x * x + y * y + z * z + w * w)
    if n < 1e-12:
        return [0.0, 0.0, 0.0, 1.0]
    return [x / n, y / n, z / n, w / n]


def qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return [
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz,
    ]


def qinv(q):
    x, y, z, w = qnorm(q)
    return [-x, -y, -z, w]


def qdot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]


def qaxis(axis, deg):
    rad = math.radians(deg)
    s = math.sin(rad * 0.5)
    c = math.cos(rad * 0.5)
    ax, ay, az = axis
    ln = math.sqrt(ax * ax + ay * ay + az * az) or 1.0
    return [ax / ln * s, ay / ln * s, az / ln * s, c]


def qeuler_xyz(rx_deg, ry_deg, rz_deg):
    qx = qaxis((1.0, 0.0, 0.0), rx_deg)
    qy = qaxis((0.0, 1.0, 0.0), ry_deg)
    qz = qaxis((0.0, 0.0, 1.0), rz_deg)
    return qnorm(qmul(qz, qmul(qy, qx)))


def qrot(q, v):
    qx, qy, qz, qw = q
    vx, vy, vz = v
    tx = 2.0 * (qy * vz - qz * vy)
    ty = 2.0 * (qz * vx - qx * vz)
    tz = 2.0 * (qx * vy - qy * vx)
    return [
        vx + qw * tx + (qy * tz - qz * ty),
        vy + qw * ty + (qz * tx - qx * tz),
        vz + qw * tz + (qx * ty - qy * tx),
    ]


def mat4_to_trs(m):
    tx, ty, tz = m[12], m[13], m[14]
    c0 = [m[0], m[1], m[2]]
    c1 = [m[4], m[5], m[6]]
    c2 = [m[8], m[9], m[10]]
    sx = math.sqrt(sum(v * v for v in c0)) or 1.0
    sy = math.sqrt(sum(v * v for v in c1)) or 1.0
    sz = math.sqrt(sum(v * v for v in c2)) or 1.0
    r00, r10, r20 = c0[0] / sx, c0[1] / sx, c0[2] / sx
    r01, r11, r21 = c1[0] / sy, c1[1] / sy, c1[2] / sy
    r02, r12, r22 = c2[0] / sz, c2[1] / sz, c2[2] / sz

    trace = r00 + r11 + r22
    if trace > 0.0:
        s = math.sqrt(trace + 1.0) * 2.0
        w = 0.25 * s
        x = (r21 - r12) / s
        y = (r02 - r20) / s
        z = (r10 - r01) / s
    elif r00 > r11 and r00 > r22:
        s = math.sqrt(1.0 + r00 - r11 - r22) * 2.0
        w = (r21 - r12) / s
        x = 0.25 * s
        y = (r01 + r10) / s
        z = (r02 + r20) / s
    elif r11 > r22:
        s = math.sqrt(1.0 + r11 - r00 - r22) * 2.0
        w = (r02 - r20) / s
        x = (r01 + r10) / s
        y = 0.25 * s
        z = (r12 + r21) / s
    else:
        s = math.sqrt(1.0 + r22 - r00 - r11) * 2.0
        w = (r10 - r01) / s
        x = (r02 + r20) / s
        y = (r12 + r21) / s
        z = 0.25 * s
    return [tx, ty, tz], qnorm([x, y, z, w]), [sx, sy, sz]


# ---------- GLB I/O & Buffer Compaction ----------

def read_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    magic, version, length = struct.unpack_from("<III", data, 0)
    assert magic == 0x46546C67, f"Invalid GLB magic in {path}"
    offset = 12
    gltf = None
    bin_chunk = b""
    while offset < len(data):
        clen, ctype = struct.unpack_from("<II", data, offset)
        offset += 8
        cdata = data[offset:offset + clen]
        offset += clen
        if ctype == 0x4E4F534A:
            gltf = json.loads(cdata.decode("utf-8"))
        elif ctype == 0x004E4942:
            bin_chunk = cdata
    return gltf, bin_chunk


def write_glb(path, gltf, bin_buf):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    while len(bin_buf) % 4 != 0:
        bin_buf.append(0)
    if "buffers" not in gltf or not gltf["buffers"]:
        gltf["buffers"] = [{"byteLength": len(bin_buf)}]
    else:
        gltf["buffers"] = [{"byteLength": len(bin_buf)}]

    json_bytes = bytearray(json.dumps(gltf, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
    while len(json_bytes) % 4 != 0:
        json_bytes.append(0x20)

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_buf)
    header = struct.pack("<III", 0x46546C67, 2, total_len)
    j_hdr = struct.pack("<II", len(json_bytes), 0x4E4F534A)
    b_hdr = struct.pack("<II", len(bin_buf), 0x004E4942)
    with open(path, "wb") as f:
        f.write(header)
        f.write(j_hdr)
        f.write(json_bytes)
        f.write(b_hdr)
        f.write(bin_buf)


def collect_mesh_skin_accessors(gltf):
    used = set()
    for mesh in gltf.get("meshes", []):
        for prim in mesh.get("primitives", []):
            if "indices" in prim:
                used.add(prim["indices"])
            for ai in prim.get("attributes", {}).values():
                used.add(ai)
            for tgt in prim.get("targets", []):
                for ai in tgt.values():
                    used.add(ai)
    for skin in gltf.get("skins", []):
        if "inverseBindMatrices" in skin:
            used.add(skin["inverseBindMatrices"])
    return used


def append_bin_view(new_bin, new_bvs, raw_bytes, target=None):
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


def append_float_accessor(new_bin, new_bvs, new_accs, values, acc_type, min_max=False):
    if acc_type == "SCALAR":
        raw = struct.pack(f"<{len(values)}f", *values)
    else:
        flat = [c for v in values for c in v]
        raw = struct.pack(f"<{len(flat)}f", *flat)
    bv_idx = append_bin_view(new_bin, new_bvs, raw)
    acc = {
        "bufferView": bv_idx,
        "componentType": 5126,
        "count": len(values),
        "type": acc_type,
    }
    if min_max and len(values) > 0:
        if acc_type == "SCALAR":
            acc["min"] = [float(min(values))]
            acc["max"] = [float(max(values))]
        else:
            dims = len(values[0])
            acc["min"] = [float(min(v[d] for v in values)) for d in range(dims)]
            acc["max"] = [float(max(v[d] for v in values)) for d in range(dims)]
    acc_idx = len(new_accs)
    new_accs.append(acc)
    return acc_idx


def collect_normal_image_indices(gltf):
    normal_imgs = set()
    textures = gltf.get("textures", [])
    for mat in gltf.get("materials", []):
        nt = mat.get("normalTexture")
        if nt and "index" in nt:
            ti = nt["index"]
            if 0 <= ti < len(textures):
                src = textures[ti].get("source")
                if src is not None:
                    normal_imgs.add(src)
    return normal_imgs


def compress_image_bytes(raw_bytes, is_normal=False, max_dim=1024, jpeg_quality=82):
    im = Image.open(io.BytesIO(raw_bytes))
    w, h = im.size
    limit = 512 if (is_normal and max(w, h) > 512) else max_dim
    if max(w, h) > limit:
        scale = limit / float(max(w, h))
        im = im.resize(
            (max(1, int(round(w * scale))), max(1, int(round(h * scale)))),
            Image.Resampling.LANCZOS,
        )

    has_alpha = False
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA")
        alpha_min, _ = rgba.getextrema()[3]
        if alpha_min < 250 and not is_normal:
            has_alpha = True
            im = rgba
        else:
            im = rgba.convert("RGB")
    elif im.mode != "RGB":
        im = im.convert("RGB")

    if has_alpha:
        buf = io.BytesIO()
        im.save(buf, format="PNG", optimize=True)
        return buf.getvalue(), "image/png"

    if is_normal:
        # Try PNG first; use high-quality JPEG only if PNG is huge (>220 KB)
        pbuf = io.BytesIO()
        im.save(pbuf, format="PNG", optimize=True)
        if len(pbuf.getvalue()) <= 220 * 1024:
            return pbuf.getvalue(), "image/png"
        jbuf = io.BytesIO()
        im.save(jbuf, format="JPEG", quality=92, optimize=True)
        return jbuf.getvalue(), "image/jpeg"

    jbuf = io.BytesIO()
    im.save(jbuf, format="JPEG", quality=jpeg_quality, optimize=True)
    return jbuf.getvalue(), "image/jpeg"


def compact_base_assets(gltf, bin_buf):
    """Copy mesh/skin accessors verbatim and compress images into a clean buffer."""
    old_bvs = gltf.get("bufferViews", [])
    old_accs = gltf.get("accessors", [])

    kept_mesh_accs = sorted(collect_mesh_skin_accessors(gltf))
    kept_mesh_bvs = sorted({
        old_accs[ai]["bufferView"]
        for ai in kept_mesh_accs
        if "bufferView" in old_accs[ai]
    })

    new_bin = bytearray()
    new_bvs = []
    new_accs = []
    bv_remap = {}
    acc_remap = {}

    for old_bv_idx in kept_mesh_bvs:
        bv = dict(old_bvs[old_bv_idx])
        off = bv.get("byteOffset", 0)
        ln = bv["byteLength"]
        raw = bin_buf[off:off + ln]
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        new_off = len(new_bin)
        new_bin.extend(raw)
        bv["buffer"] = 0
        bv["byteOffset"] = new_off
        new_bv_idx = len(new_bvs)
        new_bvs.append(bv)
        bv_remap[old_bv_idx] = new_bv_idx

    for old_acc_idx in kept_mesh_accs:
        acc = dict(old_accs[old_acc_idx])
        if "bufferView" in acc:
            acc["bufferView"] = bv_remap[acc["bufferView"]]
        new_acc_idx = len(new_accs)
        new_accs.append(acc)
        acc_remap[old_acc_idx] = new_acc_idx

    for mesh in gltf.get("meshes", []):
        for prim in mesh.get("primitives", []):
            if "indices" in prim:
                prim["indices"] = acc_remap[prim["indices"]]
            for k in list(prim.get("attributes", {}).keys()):
                prim["attributes"][k] = acc_remap[prim["attributes"][k]]
            for tgt in prim.get("targets", []):
                for k in list(tgt.keys()):
                    tgt[k] = acc_remap[tgt[k]]
    for skin in gltf.get("skins", []):
        if "inverseBindMatrices" in skin:
            skin["inverseBindMatrices"] = acc_remap[skin["inverseBindMatrices"]]

    normal_imgs = collect_normal_image_indices(gltf)
    for idx, im in enumerate(gltf.get("images", [])):
        if "bufferView" not in im:
            continue
        obv = old_bvs[im["bufferView"]]
        off = obv.get("byteOffset", 0)
        raw = bin_buf[off:off + obv["byteLength"]]
        comp_raw, mime = compress_image_bytes(raw, is_normal=(idx in normal_imgs), max_dim=1024, jpeg_quality=82)
        im["mimeType"] = mime
        im["bufferView"] = append_bin_view(new_bin, new_bvs, comp_raw)

    gltf["bufferViews"] = new_bvs
    gltf["accessors"] = new_accs
    gltf["animations"] = []
    return new_bin


# ---------- Skeleton Analysis & Mapping ----------

def find_node_by_patterns(nodes, joint_set, patterns):
    for pat in patterns:
        rx = re.compile(pat, re.IGNORECASE)
        for idx in joint_set:
            nm = nodes[idx].get("name", "")
            if rx.match(nm):
                return idx
    for pat in patterns:
        rx = re.compile(pat, re.IGNORECASE)
        for idx, n in enumerate(nodes):
            nm = n.get("name", "")
            if rx.match(nm):
                return idx
    return None


def map_bones(gltf, rig_type):
    nodes = gltf["nodes"]
    joint_set = list(gltf["skins"][0]["joints"]) if gltf.get("skins") else list(range(len(nodes)))

    if rig_type == "bip001":
        spec = {
            "hips": [r"^Bip001 Pelvis"],
            "spine": [r"^Bip001 Spine_"],
            "chest": [r"^Bip001 Spine2", r"^Bip001 Spine1"],
            "neck": [r"^Bip001 Neck_"],
            "head": [r"^Bip001 Head_"],
            "l_shoulder": [r"^Bip001 L Clavicle_"],
            "l_arm": [r"^Bip001 L UpperArm_"],
            "l_elbow": [r"^Bip001 L Forearm_"],
            "r_shoulder": [r"^Bip001 R Clavicle_"],
            "r_arm": [r"^Bip001 R UpperArm_"],
            "r_elbow": [r"^Bip001 R Forearm_"],
            "l_leg": [r"^Bip001 L Thigh_"],
            "l_knee": [r"^Bip001 L Calf_"],
            "l_ankle": [r"^Bip001 L Foot_"],
            "r_leg": [r"^Bip001 R Thigh_"],
            "r_knee": [r"^Bip001 R Calf_"],
            "r_ankle": [r"^Bip001 R Foot_"],
        }
    elif rig_type == "oot_malon":
        spec = {
            "hips": [r"^Hips_"],
            "spine": [r"^Spine_"],
            "chest": [r"^Chest_"],
            "neck": [r"^Neck_"],
            "head": [r"^Head_"],
            "l_shoulder": [r"^Left shoulder_"],
            "l_arm": [r"^Left arm_"],
            "l_elbow": [r"^Left elbow_"],
            "r_shoulder": [r"^Right shoulder_"],
            "r_arm": [r"^Right arm_"],
            "r_elbow": [r"^Right elbow_"],
            "l_leg": [r"^Left leg_"],
            "l_knee": [r"^Left knee_"],
            "l_ankle": [r"^Left ankle_"],
            "r_leg": [r"^Right leg_"],
            "r_knee": [r"^Right knee_"],
            "r_ankle": [r"^Right ankle_"],
        }
    elif rig_type == "oot_saria":
        spec = {
            "hips": [r"^Skl_Root_"],
            "spine": [r"^Spine_1_"],
            "chest": [r"^Spine_2_"],
            "neck": [r"^Neck_"],
            "head": [r"^Head_"],
            "l_shoulder": [r"^Clavicle_L_"],
            "l_arm": [r"^Arm_1_L_"],
            "l_elbow": [r"^Arm_2_L_"],
            "r_shoulder": [r"^Clavicle_R_"],
            "r_arm": [r"^Arm_1_R_"],
            "r_elbow": [r"^Arm_2_R_"],
            "l_leg": [r"^Leg_1_L_"],
            "l_knee": [r"^Leg_2_L_"],
            "l_ankle": [r"^Ankle_L_"],
            "r_leg": [r"^Leg_1_R_"],
            "r_knee": [r"^Leg_2_R_"],
            "r_ankle": [r"^Ankle_R_"],
        }
    elif rig_type == "unreal":
        spec = {
            "hips": [r"^pelvis(_|$)"],
            "spine": [r"^spine_01(_|$)"],
            "spine_02": [r"^spine_02(_|$)"],
            "chest": [r"^spine_03(_|$)"],
            "spine_04": [r"^spine_04(_|$)"],
            "neck": [r"^neck_01(_|$)"],
            "head": [r"^head(_|_\d|$)"],
            "l_shoulder": [r"^clavicle_l(_|$)"],
            "l_arm": [r"^upperarm_l(_|$)"],
            "l_elbow": [r"^lowerarm_l(_|$)"],
            "r_shoulder": [r"^clavicle_r(_|$)"],
            "r_arm": [r"^upperarm_r(_|$)"],
            "r_elbow": [r"^lowerarm_r(_|$)"],
            "l_leg": [r"^thigh_l(_|$)"],
            "l_knee": [r"^calf_l(_|$)"],
            "l_ankle": [r"^foot_l(_|$)"],
            "r_leg": [r"^thigh_r(_|$)"],
            "r_knee": [r"^calf_r(_|$)"],
            "r_ankle": [r"^foot_r(_|$)"],
        }
    elif rig_type == "autorig":
        spec = {
            "hips": [r"^Hips$"],
            "spine": [r"^Spine$"],
            "chest": [r"^Chest$"],
            "neck": [r"^Neck$"],
            "head": [r"^Head$"],
            "l_shoulder": [r"^Shoulder\.L$"],
            "l_arm": [r"^UpperArm\.L$"],
            "l_elbow": [r"^Forearm\.L$"],
            "r_shoulder": [r"^Shoulder\.R$"],
            "r_arm": [r"^UpperArm\.R$"],
            "r_elbow": [r"^Forearm\.R$"],
            "l_leg": [r"^Thigh\.L$"],
            "l_knee": [r"^Shin\.L$"],
            "l_ankle": [r"^Foot\.L$"],
            "r_leg": [r"^Thigh\.R$"],
            "r_knee": [r"^Shin\.R$"],
            "r_ankle": [r"^Foot\.R$"],
        }
    else:
        raise ValueError(f"Unknown rig type: {rig_type}")

    bones = {k: find_node_by_patterns(nodes, joint_set, pats) for k, pats in spec.items()}
    required = [
        "hips", "spine", "chest", "neck", "head",
        "l_arm", "l_elbow", "r_arm", "r_elbow",
        "l_leg", "l_knee", "l_ankle", "r_leg", "r_knee", "r_ankle",
    ]
    missing = [k for k in required if bones.get(k) is None]
    if missing:
        raise RuntimeError(f"Missing required bones ({rig_type}): {missing}")

    # Collect trailing cape/cloak/skirt chains for secondary motion
    cape_chains = []
    if rig_type == "unreal":
        # Group chains like Cloak_303_L1..7 or Cape01_1..10
        by_prefix = {}
        for idx in joint_set:
            nm = nodes[idx].get("name", "")
            m = re.match(r"^(Cloak_\d+_[LR]|Cape\d+_)(\d+)", nm)
            if m:
                by_prefix.setdefault(m.group(1), []).append((int(m.group(2)), idx))
        for pref, items in by_prefix.items():
            items.sort(key=lambda x: x[0])
            cape_chains.append((pref, [idx for _, idx in items[:6]]))
    elif rig_type == "oot_saria":
        for idx in joint_set:
            nm = nodes[idx].get("name", "")
            if nm.startswith("Skirt_1_Back"):
                cape_chains.append(("skirt_back", [idx]))
            elif nm.startswith("Skirt_1_Front"):
                cape_chains.append(("skirt_front", [idx]))

    return bones, cape_chains


def analyze_skeleton(gltf, job):
    nodes = gltf["nodes"]
    parent = {}
    for idx, n in enumerate(nodes):
        for ch in n.get("children", []):
            parent[ch] = idx

    local_t = {}
    local_r = {}
    local_s = {}
    for idx, n in enumerate(nodes):
        if "matrix" in n:
            t, r, s = mat4_to_trs(n["matrix"])
        else:
            t = list(n.get("translation", [0.0, 0.0, 0.0]))
            r = qnorm(n.get("rotation", [0.0, 0.0, 0.0, 1.0]))
            s = list(n.get("scale", [1.0, 1.0, 1.0]))
        local_t[idx] = t
        local_r[idx] = r
        local_s[idx] = s

    world_p = {}
    world_r = {}
    world_s = {}

    def compute(i):
        if i in world_r:
            return
        if i not in parent:
            world_p[i] = local_t[i]
            world_r[i] = local_r[i]
            world_s[i] = local_s[i]
        else:
            pi = parent[i]
            compute(pi)
            ps = world_s[pi]
            st = [local_t[i][k] * ps[k] for k in range(3)]
            rt = qrot(world_r[pi], st)
            world_p[i] = [world_p[pi][k] + rt[k] for k in range(3)]
            world_r[i] = qnorm(qmul(world_r[pi], local_r[i]))
            world_s[i] = [ps[k] * local_s[i][k] for k in range(3)]

    for i in range(len(nodes)):
        compute(i)

    bones, cape_chains = map_bones(gltf, job["rig"])

    def arm_elev_deg(arm_idx, elbow_idx):
        p0 = world_p[arm_idx]
        p1 = world_p[elbow_idx]
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        dz = p1[2] - p0[2]
        horiz = math.sqrt(dx * dx + dz * dz) or 1e-9
        return math.degrees(math.atan2(dy, horiz))

    def leg_splay_deg(thigh_idx, ankle_idx, side_sign):
        # Positive when leg splays outward away from body centerline (+X for L, -X for R)
        p0 = world_p[thigh_idx]
        p1 = world_p[ankle_idx]
        dx = (p1[0] - p0[0]) * side_sign
        dy = p0[1] - p1[1]
        return math.degrees(math.atan2(dx, max(1e-9, dy)))

    def leg_pitch_deg(a_idx, b_idx):
        # Positive when lower point b is forward (+Z) of upper point a
        p0 = world_p[a_idx]
        p1 = world_p[b_idx]
        dz = p1[2] - p0[2]
        dy = p0[1] - p1[1]
        return math.degrees(math.atan2(dz, max(1e-9, dy)))

    l_elev = arm_elev_deg(bones["l_arm"], bones["l_elbow"])
    r_elev = arm_elev_deg(bones["r_arm"], bones["r_elbow"])
    target_elev = job["target_arm_elev"]
    l_drop_deg = max(0.0, l_elev - target_elev)
    r_drop_deg = max(0.0, r_elev - target_elev)

    # Correct wide A-stance legs toward natural ~2.5 deg stance
    l_splay = leg_splay_deg(bones["l_leg"], bones["l_ankle"], +1.0)
    r_splay = leg_splay_deg(bones["r_leg"], bones["r_ankle"], -1.0)
    l_leg_in = max(0.0, l_splay - 2.5) * 0.68
    r_leg_in = max(0.0, r_splay - 2.5) * 0.68

    # Neutralize asymmetric contrapposto rest pitch on thighs (e.g. Student_tom, young_tom)
    l_rest_pitch = leg_pitch_deg(bones["l_leg"], bones["l_knee"])
    r_rest_pitch = leg_pitch_deg(bones["r_leg"], bones["r_knee"])
    if abs(l_rest_pitch - r_rest_pitch) > 2.5:
        avg_pitch = 0.5 * (l_rest_pitch + r_rest_pitch)
        l_pitch_bias = l_rest_pitch - avg_pitch
        r_pitch_bias = r_rest_pitch - avg_pitch
    else:
        l_pitch_bias = 0.0
        r_pitch_bias = 0.0

    # Measure vertical leg length in world units for scale-exact hip bounce
    l_len = abs(world_p[bones["l_leg"]][1] - world_p[bones["l_ankle"]][1])
    r_len = abs(world_p[bones["r_leg"]][1] - world_p[bones["r_ankle"]][1])
    leg_len = max(1e-6, 0.5 * (l_len + r_len))

    return {
        "rig": job["rig"],
        "job": job,
        "parent": parent,
        "local_t": local_t,
        "local_r": local_r,
        "local_s": local_s,
        "world_p": world_p,
        "world_r": world_r,
        "world_s": world_s,
        "bones": bones,
        "cape_chains": cape_chains,
        "leg_len": leg_len,
        "l_elev": l_elev,
        "r_elev": r_elev,
        "l_drop_deg": l_drop_deg,
        "r_drop_deg": r_drop_deg,
        "l_splay": l_splay,
        "r_splay": r_splay,
        "l_leg_in": l_leg_in,
        "r_leg_in": r_leg_in,
        "l_pitch_bias": l_pitch_bias,
        "r_pitch_bias": r_pitch_bias,
    }


def world_delta_to_local_quat(skel, node_idx, world_rot_q):
    if node_idx not in skel["parent"]:
        return qnorm(qmul(world_rot_q, skel["local_r"][node_idx]))
    pi = skel["parent"][node_idx]
    q_parent = skel["world_r"][pi]
    q_rest_local = skel["local_r"][node_idx]
    q_local_delta = qmul(qmul(qinv(q_parent), world_rot_q), q_parent)
    return qnorm(qmul(q_local_delta, q_rest_local))


def world_offset_to_local_trans(skel, node_idx, world_delta_vec):
    t_rest = skel["local_t"][node_idx]
    if node_idx not in skel["parent"]:
        return [t_rest[k] + world_delta_vec[k] for k in range(3)]
    pi = skel["parent"][node_idx]
    q_parent = skel["world_r"][pi]
    s_parent = skel["world_s"][pi]
    local_delta = qrot(qinv(q_parent), world_delta_vec)
    return [
        t_rest[k] + local_delta[k] / (s_parent[k] if abs(s_parent[k]) > 1e-9 else 1.0)
        for k in range(3)
    ]


# ---------- Walk & Run Pose Builders (World Space: +X Left, +Y Up, +Z Forward) ----------
# Right-hand rule:
#   +X pitch: Spine/Head >0 leans FORWARD; Arm/Thigh <0 swings FORWARD, >0 swings BACKWARD;
#             Knee >0 bends BACKWARD; Elbow <0 bends FORWARD.
#   +Y yaw:   >0 turns LEFT, <0 turns RIGHT.
#   +Z roll:  Left arm/leg <0 moves INWARD/DOWN toward centerline; Right arm/leg >0 moves INWARD/DOWN.

def build_pose_walk(skel, u):
    p = u * 2.0 * math.pi
    s = math.sin(p)
    c = math.cos(p)
    j = skel["job"]
    ld = skel["l_drop_deg"]
    rd = skel["r_drop_deg"]
    leg_amp = j["walk_leg"]
    arm_amp = j["walk_arm"]
    clr = j["arm_clear"]

    # Thigh pitch (<0 is forward)
    l_leg_x = -leg_amp * s - 2.0 + skel["l_pitch_bias"]
    r_leg_x = leg_amp * s - 2.0 + skel["r_pitch_bias"]

    # Knee bends backward (>0) during swing phase and subtly at contact
    l_knee_x = 6.0 + 38.0 * max(0.0, c) + 5.0 * max(0.0, -s)
    r_knee_x = 6.0 + 38.0 * max(0.0, -c) + 5.0 * max(0.0, s)

    # Spine distribution: if unreal has spine_02 / spine_04, spread smoothly
    has_sp2 = skel["bones"].get("spine_02") is not None
    has_sp4 = skel["bones"].get("spine_04") is not None
    sp_lean = 3.8
    sp_yaw = s * 6.0
    sp_roll = -c * 1.8

    rots = {
        "hips": (2.0, -s * 5.0, c * 2.2),
        "spine": (sp_lean * (0.35 if has_sp2 else 0.55), sp_yaw * 0.45, sp_roll * 0.45),
        "chest": (sp_lean * (0.30 if has_sp2 else 0.45), sp_yaw * 0.55, sp_roll * 0.55),
        "neck": (-2.0, -s * 3.5, 0.0),
        "head": (-2.0, -s * 4.0, 0.0),
        "l_shoulder": (0.0, s * 3.5, -ld * 0.22),
        "l_arm": (arm_amp * s - 2.0, 0.0, -ld * 0.78 + clr),
        "l_elbow": (-18.0 - 12.0 * max(0.0, -s), 0.0, 0.0),
        "r_shoulder": (0.0, -s * 3.5, rd * 0.22),
        "r_arm": (-arm_amp * s - 2.0, 0.0, rd * 0.78 - clr),
        "r_elbow": (-18.0 - 12.0 * max(0.0, s), 0.0, 0.0),
        "l_leg": (l_leg_x, 0.0, -skel["l_leg_in"]),
        "l_knee": (l_knee_x, 0.0, 0.0),
        "l_ankle": (-0.30 * l_knee_x, 0.0, 0.0),
        "r_leg": (r_leg_x, 0.0, skel["r_leg_in"]),
        "r_knee": (r_knee_x, 0.0, 0.0),
        "r_ankle": (-0.30 * r_knee_x, 0.0, 0.0),
    }
    if has_sp2:
        rots["spine_02"] = (sp_lean * 0.20, sp_yaw * 0.25, sp_roll * 0.25)
    if has_sp4:
        rots["spine_04"] = (sp_lean * 0.15, sp_yaw * 0.20, sp_roll * 0.20)

    # Secondary cape / skirt motion
    extra = []
    for cname, chain in skel["cape_chains"]:
        if cname == "skirt_back":
            extra.append((chain[0], (6.0 + 6.0 * max(0.0, -s, s), 0.0, 0.0)))
        elif cname == "skirt_front":
            extra.append((chain[0], (-6.0 - 6.0 * max(0.0, s, -s), 0.0, 0.0)))
        else:
            # Unreal cape/cloak trails back (+X >0 pitches backward away from legs)
            for k, b_idx in enumerate(chain):
                wave = 2.5 * math.sin(p * 2.0 - k * 0.65)
                extra.append((b_idx, (4.5 + wave, 0.0, 0.0)))

    hip_dy = skel["leg_len"] * (-0.025 + 0.042 * abs(s))
    return rots, [0.0, hip_dy, 0.0], extra


def build_pose_run(skel, u):
    p = u * 2.0 * math.pi
    s = math.sin(p)
    c = math.cos(p)
    j = skel["job"]
    ld = skel["l_drop_deg"]
    rd = skel["r_drop_deg"]
    leg_amp = j["run_leg"]
    arm_amp = j["run_arm"]
    clr = j["arm_clear"]
    elb_base = j.get("run_elbow", -64.0)

    l_leg_x = -leg_amp * s - 5.0 + skel["l_pitch_bias"]
    r_leg_x = leg_amp * s - 5.0 + skel["r_pitch_bias"]

    l_knee_x = 12.0 + 72.0 * max(0.0, c) + 10.0 * max(0.0, -s)
    r_knee_x = 12.0 + 72.0 * max(0.0, -c) + 10.0 * max(0.0, s)

    has_sp2 = skel["bones"].get("spine_02") is not None
    has_sp4 = skel["bones"].get("spine_04") is not None
    sp_lean = 12.0
    sp_yaw = s * 10.0
    sp_roll = -c * 2.5

    rots = {
        "hips": (5.5, -s * 9.0, c * 3.5),
        "spine": (sp_lean * (0.35 if has_sp2 else 0.55), sp_yaw * 0.45, sp_roll * 0.45),
        "chest": (sp_lean * (0.30 if has_sp2 else 0.45), sp_yaw * 0.55, sp_roll * 0.55),
        "neck": (-6.5, -s * 6.0, 0.0),
        "head": (-8.0, -s * 7.0, 0.0),
        "l_shoulder": (0.0, s * 7.0, -ld * 0.22),
        "l_arm": (arm_amp * s - 6.0, 0.0, -ld * 0.80 + clr),
        "l_elbow": (elb_base - 14.0 * max(0.0, -s), 0.0, 0.0),
        "r_shoulder": (0.0, -s * 7.0, rd * 0.22),
        "r_arm": (-arm_amp * s - 6.0, 0.0, rd * 0.80 - clr),
        "r_elbow": (elb_base - 14.0 * max(0.0, s), 0.0, 0.0),
        "l_leg": (l_leg_x, 0.0, -skel["l_leg_in"]),
        "l_knee": (l_knee_x, 0.0, 0.0),
        "l_ankle": (-0.28 * l_knee_x, 0.0, 0.0),
        "r_leg": (r_leg_x, 0.0, skel["r_leg_in"]),
        "r_knee": (r_knee_x, 0.0, 0.0),
        "r_ankle": (-0.28 * r_knee_x, 0.0, 0.0),
    }
    if has_sp2:
        rots["spine_02"] = (sp_lean * 0.20, sp_yaw * 0.25, sp_roll * 0.25)
    if has_sp4:
        rots["spine_04"] = (sp_lean * 0.15, sp_yaw * 0.20, sp_roll * 0.20)

    extra = []
    for cname, chain in skel["cape_chains"]:
        if cname == "skirt_back":
            extra.append((chain[0], (14.0 + 8.0 * abs(s), 0.0, 0.0)))
        elif cname == "skirt_front":
            extra.append((chain[0], (-14.0 - 8.0 * abs(s), 0.0, 0.0)))
        else:
            for k, b_idx in enumerate(chain):
                wave = 4.0 * math.sin(p * 2.0 - k * 0.7)
                extra.append((b_idx, (7.0 + wave, 0.0, 0.0)))

    hip_dy = skel["leg_len"] * (-0.055 + 0.090 * abs(s))
    return rots, [0.0, hip_dy, 0.0], extra


def bake_clip(gltf, bin_buf, skel, name, duration, num_frames, pose_fn, time_cache):
    times = [float(duration * i / (num_frames - 1)) for i in range(num_frames)]
    t_key = struct.pack(f"<{len(times)}f", *times)
    if t_key not in time_cache:
        time_cache[t_key] = append_float_accessor(
            bin_buf, gltf["bufferViews"], gltf["accessors"], times, "SCALAR", min_max=True
        )
    time_acc = time_cache[t_key]

    bone_keys = [
        "hips", "spine", "spine_02", "chest", "spine_04", "neck", "head",
        "l_shoulder", "l_arm", "l_elbow",
        "r_shoulder", "r_arm", "r_elbow",
        "l_leg", "l_knee", "l_ankle",
        "r_leg", "r_knee", "r_ankle",
    ]
    rot_tracks = {}
    hip_trans_track = []

    for i in range(num_frames):
        u = i / float(num_frames - 1)
        rots, hip_dvec, extra = pose_fn(skel, u)
        hip_trans_track.append(world_offset_to_local_trans(skel, skel["bones"]["hips"], hip_dvec))

        frame_targets = []
        for bk in bone_keys:
            b_idx = skel["bones"].get(bk)
            if b_idx is not None and bk in rots:
                frame_targets.append((b_idx, rots[bk]))
        for b_idx, euler_xyz in extra:
            frame_targets.append((b_idx, euler_xyz))

        for b_idx, (rx, ry, rz) in frame_targets:
            w_rot = qeuler_xyz(rx, ry, rz)
            q_loc = world_delta_to_local_quat(skel, b_idx, w_rot)
            track = rot_tracks.setdefault(b_idx, [])
            if track and qdot(track[-1], q_loc) < 0.0:
                q_loc = [-v for v in q_loc]
            track.append(q_loc)

    # Guarantee exact loop closure between frame 0 and frame -1
    for b_idx, track in rot_tracks.items():
        if len(track) >= 2:
            q0 = track[0]
            if qdot(track[-2], q0) < 0.0:
                q0 = [-v for v in q0]
            track[-1] = list(q0)
    if len(hip_trans_track) >= 2:
        hip_trans_track[-1] = list(hip_trans_track[0])

    samplers = []
    channels = []

    hips_idx = skel["bones"]["hips"]
    t_acc = append_float_accessor(bin_buf, gltf["bufferViews"], gltf["accessors"], hip_trans_track, "VEC3")
    s_idx = len(samplers)
    samplers.append({"input": time_acc, "output": t_acc, "interpolation": "LINEAR"})
    channels.append({"sampler": s_idx, "target": {"node": hips_idx, "path": "translation"}})

    for b_idx, track in rot_tracks.items():
        r_acc = append_float_accessor(bin_buf, gltf["bufferViews"], gltf["accessors"], track, "VEC4")
        s_idx = len(samplers)
        samplers.append({"input": time_acc, "output": r_acc, "interpolation": "LINEAR"})
        channels.append({"sampler": s_idx, "target": {"node": b_idx, "path": "rotation"}})

    return {"name": name, "samplers": samplers, "channels": channels}


def process_hero(job):
    src_path = job["src"]
    dst_path = os.path.join(OUT_DIR, job["dst"])
    gltf, raw_bin = read_glb(src_path)
    new_bin = compact_base_assets(gltf, raw_bin)

    skel = analyze_skeleton(gltf, job)
    print(
        f"[{job['dst']}] rig={job['rig']}, leg_len={skel['leg_len']:.4f}, "
        f"arm_elev=({skel['l_elev']:.1f},{skel['r_elev']:.1f}), "
        f"leg_in=({skel['l_leg_in']:.1f},{skel['r_leg_in']:.1f}), "
        f"pitch_bias=({skel['l_pitch_bias']:.1f},{skel['r_pitch_bias']:.1f}), "
        f"extra_chains={len(skel['cape_chains'])}"
    )

    time_cache = {}
    gltf["animations"] = [
        bake_clip(gltf, new_bin, skel, "Walk", 0.90, 25, build_pose_walk, time_cache),
        bake_clip(gltf, new_bin, skel, "Run", 0.58, 21, build_pose_run, time_cache),
    ]

    write_glb(dst_path, gltf, new_bin)
    dst_mb = os.path.getsize(dst_path) / 1048576.0
    print(f"  -> {dst_path} ({dst_mb:.2f} MB) | anims={[a['name'] for a in gltf['animations']]}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", nargs="*", default=None)
    args = parser.parse_args()
    only = set(args.only) if args.only else None

    os.makedirs(OUT_DIR, exist_ok=True)
    for job in HERO_JOBS:
        if only and job["dst"] not in only and job["dst"].replace("_hero.glb", "") not in only:
            continue
        process_hero(job)


if __name__ == "__main__":
    main()
