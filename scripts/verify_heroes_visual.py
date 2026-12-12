#!/usr/bin/env python3
"""
Verify all optimized hero GLBs:
  1. Check file size, triangle count, animation list == ['Walk', 'Run'].
  2. Evaluate exact glTF 2.0 Linear Blend Skinning (LBS) & bone kinematics
     across Walk & Run (works identically to Three.js GLTFLoader, avoiding
     Blender's multi-scale IBM import bug on Unreal Sketchfab rigs):
     - Loop closure (frame 0 vs end)
     - Swing-leg knee bend (+Z forward check)
     - Counter-phase arm/leg swing
     - Deformed mesh stability (no NaN, bboxY ratio within [0.65, 1.50])
  3. Render 6 panels per hero via BLENDER_WORKBENCH (TEXTURE + STUDIO lighting):
     - For Group 1 & 3 (Blender-native rigs), render animated Armature directly
       and ensure Base Color texture is selected as the active texture node.
     - For Group 2 (Unreal multi-scale IBM rigs), deform mesh vertices using
       exact glTF 2.0 LBS for each of the 6 poses and render in Blender Workbench
       with the hero's real materials/textures.

Usage:
  blender --background --python scripts/verify_heroes_visual.py
  blender --background --python scripts/verify_heroes_visual.py -- young_tom_hero.glb
"""
import json
import math
import os
import re
import struct
import sys
import bpy
from mathutils import Vector

OPT_DIR = r"C:\Users\angiew\.gemini\antigravity\scratch\NewGLB-EmisWorld\new hero\optimized"
PREV_DIR = r"C:\Users\angiew\.gemini\antigravity\brain\7d487e65-ced0-4055-8f20-6097e8da9112\scratch\previews"
RAW_PANEL_DIR = os.path.join(PREV_DIR, "_raw")

TYPE_NUM_COMPS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT2": 4, "MAT3": 9, "MAT4": 16}
COMP_FMT = {5120: ("b", 1), 5121: ("B", 1), 5122: ("h", 2), 5123: ("H", 2), 5125: ("I", 4), 5126: ("f", 4)}


# ---------- Pure glTF 2.0 Math & LBS Evaluator ----------

def read_glb(path):
    with open(path, "rb") as f:
        data = f.read()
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


def decode_acc(gltf, bchunk, ai):
    acc = gltf["accessors"][ai]
    bv = gltf["bufferViews"][acc["bufferView"]]
    base = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    nc = TYPE_NUM_COMPS[acc["type"]]
    fch, csz = COMP_FMT[acc["componentType"]]
    st = bv.get("byteStride", nc * csz)
    norm = bool(acc.get("normalized", False))
    ct = acc["componentType"]
    out = []
    for i in range(acc["count"]):
        vals = struct.unpack_from(f"<{nc}{fch}", bchunk, base + i * st)
        if norm:
            if ct == 5120:
                vals = tuple(max(-1.0, v / 127.0) for v in vals)
            elif ct == 5121:
                vals = tuple(v / 255.0 for v in vals)
            elif ct == 5122:
                vals = tuple(max(-1.0, v / 32767.0) for v in vals)
            elif ct == 5123:
                vals = tuple(v / 65535.0 for v in vals)
        out.append(vals[0] if nc == 1 else vals)
    return out


def qnorm(q):
    x, y, z, w = q
    n = math.sqrt(x * x + y * y + z * z + w * w)
    return [0.0, 0.0, 0.0, 1.0] if n < 1e-12 else [x / n, y / n, z / n, w / n]


def mat4_to_trs(m):
    tx, ty, tz = m[12], m[13], m[14]
    c0, c1, c2 = [m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]]
    sx = math.sqrt(sum(v * v for v in c0)) or 1.0
    sy = math.sqrt(sum(v * v for v in c1)) or 1.0
    sz = math.sqrt(sum(v * v for v in c2)) or 1.0
    r00, r10, r20 = c0[0] / sx, c0[1] / sx, c0[2] / sx
    r01, r11, r21 = c1[0] / sy, c1[1] / sy, c1[2] / sy
    r02, r12, r22 = c2[0] / sz, c2[1] / sz, c2[2] / sz
    tr = r00 + r11 + r22
    if tr > 0:
        s = math.sqrt(tr + 1.0) * 2.0; w = 0.25 * s; x = (r21 - r12) / s; y = (r02 - r20) / s; z = (r10 - r01) / s
    elif r00 > r11 and r00 > r22:
        s = math.sqrt(1.0 + r00 - r11 - r22) * 2.0; w = (r21 - r12) / s; x = 0.25 * s; y = (r01 + r10) / s; z = (r02 + r20) / s
    elif r11 > r22:
        s = math.sqrt(1.0 + r11 - r00 - r22) * 2.0; w = (r02 - r20) / s; x = (r01 + r10) / s; y = 0.25 * s; z = (r12 + r21) / s
    else:
        s = math.sqrt(1.0 + r22 - r00 - r11) * 2.0; w = (r10 - r01) / s; x = (r02 + r20) / s; y = (r12 + r21) / s; z = 0.25 * s
    return [tx, ty, tz], qnorm([x, y, z, w]), [sx, sy, sz]


def trs_to_mat4(t, q, s):
    x, y, z, w = q
    xx, yy, zz = x * x, y * y, z * z
    xy, xz, yz = x * y, x * z, y * z
    wx, wy, wz = w * x, w * y, w * z
    return [
        (1 - 2 * (yy + zz)) * s[0], (2 * (xy + wz)) * s[0], (2 * (xz - wy)) * s[0], 0.0,
        (2 * (xy - wz)) * s[1], (1 - 2 * (xx + zz)) * s[1], (2 * (yz + wx)) * s[1], 0.0,
        (2 * (xz + wy)) * s[2], (2 * (yz - wx)) * s[2], (1 - 2 * (xx + yy)) * s[2], 0.0,
        t[0], t[1], t[2], 1.0,
    ]


def mul4(a, b):
    out = [0.0] * 16
    for c in range(4):
        for r in range(4):
            out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
    return out


def tr_pt(m, v):
    return (
        m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12],
        m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13],
        m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14],
    )


def sample_anim_val(times, vals, t, is_quat):
    if t <= times[0]:
        return list(vals[0])
    if t >= times[-1]:
        return list(vals[-1])
    lo, hi = 0, len(times) - 1
    while hi - lo > 1:
        mid = (lo + hi) >> 1
        if times[mid] <= t:
            lo = mid
        else:
            hi = mid
    u = 0.0 if times[hi] <= times[lo] else (t - times[lo]) / (times[hi] - times[lo])
    a, b = vals[lo], vals[hi]
    if is_quat:
        dot = sum(a[k] * b[k] for k in range(4))
        sb = [-b[k] for k in range(4)] if dot < 0.0 else b
        return qnorm([a[k] + (sb[k] - a[k]) * u for k in range(4)])
    return [a[k] + (b[k] - a[k]) * u for k in range(len(a))]


def find_node(nodes, patterns):
    for pat in patterns:
        rx = re.compile(pat, re.IGNORECASE)
        for i, n in enumerate(nodes):
            if rx.match(n.get("name", "")):
                return i
    return None


def get_gltf_core_bones(nodes):
    return {
        "l_hand": find_node(nodes, [r"^Bip001 L Hand", r"^Left wrist_", r"^Wrist_L_", r"^hand_l(_|$)", r"^Hand\.L$"]),
        "r_hand": find_node(nodes, [r"^Bip001 R Hand", r"^Right wrist_", r"^Wrist_R_", r"^hand_r(_|$)", r"^Hand\.R$"]),
        "l_thigh": find_node(nodes, [r"^Bip001 L Thigh", r"^Left leg_", r"^Leg_1_L_", r"^thigh_l(_|$)", r"^Thigh\.L$"]),
        "l_knee": find_node(nodes, [r"^Bip001 L Calf", r"^Left knee_", r"^Leg_2_L_", r"^calf_l(_|$)", r"^Shin\.L$"]),
        "l_foot": find_node(nodes, [r"^Bip001 L Foot", r"^Left ankle_", r"^Ankle_L_", r"^foot_l(_|$)", r"^Foot\.L$"]),
        "r_thigh": find_node(nodes, [r"^Bip001 R Thigh", r"^Right leg_", r"^Leg_1_R_", r"^thigh_r(_|$)", r"^Thigh\.R$"]),
        "r_knee": find_node(nodes, [r"^Bip001 R Calf", r"^Right knee_", r"^Leg_2_R_", r"^calf_r(_|$)", r"^Shin\.R$"]),
        "r_foot": find_node(nodes, [r"^Bip001 R Foot", r"^Right ankle_", r"^Ankle_R_", r"^foot_r(_|$)", r"^Foot\.R$"]),
    }


def build_gltf_evaluator(path):
    gltf, bchunk = read_glb(path)
    nodes = gltf["nodes"]
    parent = {c: i for i, n in enumerate(nodes) for c in n.get("children", [])}
    rest_t, rest_r, rest_s = {}, {}, {}
    for i, n in enumerate(nodes):
        if "matrix" in n:
            rest_t[i], rest_r[i], rest_s[i] = mat4_to_trs(n["matrix"])
        else:
            rest_t[i] = list(n.get("translation", [0.0, 0.0, 0.0]))
            rest_r[i] = qnorm(n.get("rotation", [0.0, 0.0, 0.0, 1.0]))
            rest_s[i] = list(n.get("scale", [1.0, 1.0, 1.0]))

    anims = {}
    for anim in gltf.get("animations", []):
        tracks = []
        dur = 0.0
        for ch in anim["channels"]:
            smp = anim["samplers"][ch["sampler"]]
            ts = decode_acc(gltf, bchunk, smp["input"])
            vs = decode_acc(gltf, bchunk, smp["output"])
            if ts:
                dur = max(dur, ts[-1])
            tracks.append((ch["target"]["node"], ch["target"]["path"], ts, vs))
        anims[anim["name"]] = (dur, tracks)

    skin = gltf["skins"][0]
    ibms = decode_acc(gltf, bchunk, skin["inverseBindMatrices"])
    joints = skin["joints"]

    mesh_data = []
    total_tris = 0
    for m in gltf["meshes"]:
        for p in m["primitives"]:
            at = p["attributes"]
            pos = decode_acc(gltf, bchunk, at["POSITION"])
            jnt = decode_acc(gltf, bchunk, at["JOINTS_0"])
            wgt = decode_acc(gltf, bchunk, at["WEIGHTS_0"])
            uv0 = decode_acc(gltf, bchunk, at["TEXCOORD_0"]) if "TEXCOORD_0" in at else None
            if "indices" in p:
                raw_idx = decode_acc(gltf, bchunk, p["indices"])
            else:
                raw_idx = list(range(len(pos)))
            faces = [(int(raw_idx[k]), int(raw_idx[k + 1]), int(raw_idx[k + 2])) for k in range(0, len(raw_idx) - 2, 3)]
            total_tris += len(faces)
            mat_name = gltf["materials"][p["material"]].get("name", "") if "material" in p else ""
            mesh_data.append((pos, jnt, wgt, uv0, faces, mat_name))

    def eval_pose(clip_name, u):
        t_cur = dict(rest_t); r_cur = dict(rest_r); s_cur = dict(rest_s)
        if clip_name in anims:
            dur, tracks = anims[clip_name]
            t_val = u * dur
            for ni, path_key, ts, vs in tracks:
                val = sample_anim_val(ts, vs, t_val, path_key == "rotation")
                if path_key == "translation":
                    t_cur[ni] = val
                elif path_key == "rotation":
                    r_cur[ni] = val
                elif path_key == "scale":
                    s_cur[ni] = val
        wm = {}
        def get_wm(i):
            if i in wm:
                return wm[i]
            lm = trs_to_mat4(t_cur[i], r_cur[i], s_cur[i])
            wm[i] = mul4(get_wm(parent[i]), lm) if i in parent else lm
            return wm[i]
        for i in range(len(nodes)):
            get_wm(i)
        joint_mats = [mul4(wm[joints[k]], ibms[k]) for k in range(len(joints))]
        return wm, joint_mats

    def eval_deformed_bbox(joint_mats):
        bmin = [1e9, 1e9, 1e9]; bmax = [-1e9, -1e9, -1e9]
        has_nan = False
        deformed_meshes = []
        for pos, jnt, wgt, uv0, faces, mat_name in mesh_data:
            out_verts = []
            for vi in range(len(pos)):
                v = pos[vi]; js = jnt[vi]; ws = wgt[vi]
                ox = oy = oz = 0.0
                for k in range(4):
                    w = ws[k]
                    if w <= 1e-6:
                        continue
                    jm = joint_mats[js[k]]
                    tx, ty, tz = tr_pt(jm, v)
                    ox += w * tx; oy += w * ty; oz += w * tz
                if math.isnan(ox) or math.isnan(oy) or math.isnan(oz):
                    has_nan = True
                else:
                    bmin[0] = min(bmin[0], ox); bmin[1] = min(bmin[1], oy); bmin[2] = min(bmin[2], oz)
                    bmax[0] = max(bmax[0], ox); bmax[1] = max(bmax[1], oy); bmax[2] = max(bmax[2], oz)
                # Convert glTF (+X left, +Y up, +Z fwd) -> Blender (+X, -Z, +Y)
                out_verts.append((ox, -oz, oy))
            deformed_meshes.append((out_verts, uv0, faces, mat_name))
        return bmin, bmax, has_nan, deformed_meshes

    return gltf, eval_pose, eval_deformed_bbox, total_tris


def check_kinematics(fname):
    path = os.path.join(OPT_DIR, fname)
    mb = os.path.getsize(path) / 1048576.0
    gltf, eval_pose, eval_deformed_bbox, tris = build_gltf_evaluator(path)
    nodes = gltf["nodes"]
    bones = get_gltf_core_bones(nodes)
    anim_names = [a["name"] for a in gltf.get("animations", [])]

    _, jm0 = eval_pose("__rest__", 0.0)
    bmin0, bmax0, nan0, _ = eval_deformed_bbox(jm0)
    height = max(1e-5, bmax0[1] - bmin0[1])  # glTF +Y is height

    print("=" * 76)
    print(f"VERIFY: {fname} ({mb:.2f} MB, tris={tris}, anims={anim_names})")
    print(f"  glTF Rest BBox H={height:.4f}, size=({bmax0[0]-bmin0[0]:.4f}, {bmax0[1]-bmin0[1]:.4f}, {bmax0[2]-bmin0[2]:.4f}), nan={nan0}")

    ok = (anim_names == ["Walk", "Run"]) and not nan0
    for clip in ("Walk", "Run"):
        wm0, _ = eval_pose(clip, 0.0)
        wm1, _ = eval_pose(clip, 1.0)
        max_loop = max(
            math.sqrt(sum((wm1[bi][12 + c] - wm0[bi][12 + c]) ** 2 for c in range(3)))
            for bi in bones.values() if bi is not None
        ) / height

        # u=0.25: left leg forward (+Z in glTF), right arm forward (+Z)
        wm25, jm25 = eval_pose(clip, 0.25)
        bmin_a, bmax_a, nan_a, _ = eval_deformed_bbox(jm25)
        ratio_h = (bmax_a[1] - bmin_a[1]) / height
        lf_z = wm25[bones["l_foot"]][14]; rf_z = wm25[bones["r_foot"]][14]
        lh_z = wm25[bones["l_hand"]][14]; rh_z = wm25[bones["r_hand"]][14]

        # Swing-leg knee bend: L knee peaks at u=0.0 (cos=1), R knee peaks at u=0.50 (cos=-1)
        wm00, _ = eval_pose(clip, 0.00)
        l_chord_z = 0.5 * (wm00[bones["l_thigh"]][14] + wm00[bones["l_foot"]][14])
        l_knee_fwd = (wm00[bones["l_knee"]][14] - l_chord_z) / height

        wm50, _ = eval_pose(clip, 0.50)
        r_chord_z = 0.5 * (wm50[bones["r_thigh"]][14] + wm50[bones["r_foot"]][14])
        r_knee_fwd = (wm50[bones["r_knee"]][14] - r_chord_z) / height

        counter_ok = (lf_z > rf_z) and (rh_z > lh_z)
        knee_ok = (l_knee_fwd > 0.015) and (r_knee_fwd > 0.015)
        bbox_ok = (0.65 <= ratio_h <= 1.50) and not nan_a
        loop_ok = max_loop < 0.005

        status = "PASS" if (counter_ok and knee_ok and bbox_ok and loop_ok) else "WARN"
        if status != "PASS":
            ok = False
        print(
            f"  [{clip}] {status} | loop_err={max_loop:.5f} | counter_phase={counter_ok} "
            f"(Lfoot-Rfoot={(lf_z-rf_z)/height:+.3f}, Rhand-Lhand={(rh_z-lh_z)/height:+.3f}) | "
            f"swing_knee_fwd=({l_knee_fwd:+.3f},{r_knee_fwd:+.3f}) | bboxH_ratio={ratio_h:.3f}"
        )
    return ok, gltf, eval_pose, eval_deformed_bbox, bmin0, bmax0


# ---------- Blender Workbench Contact-Sheet Renderer ----------

def setup_render(height):
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.display.shading.light = "STUDIO"
    sc.display.shading.color_type = "TEXTURE"
    sc.display.shading.show_specular_highlight = True
    sc.render.resolution_x = 400
    sc.render.resolution_y = 420
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    if sc.world is None:
        sc.world = bpy.data.worlds.new("World")
    sc.world.color = (0.18, 0.20, 0.24)

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 50.0
    cam_data.clip_start = max(0.0005, height * 0.01)
    cam_data.clip_end = max(100.0, height * 100.0)
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    sc.collection.objects.link(cam_obj)
    sc.camera = cam_obj
    return cam_obj


def aim_camera(cam_obj, target, eye):
    cam_obj.location = Vector(eye)
    direction = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def fix_workbench_basecolor_textures():
    """Ensure Workbench displays the Base Color image texture instead of emissive/roughness masks."""
    for mat in bpy.data.materials:
        if not mat.use_nodes or not mat.node_tree:
            continue
        nodes = mat.node_tree.nodes
        principled = next((n for n in nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not principled:
            continue
        bc_sock = principled.inputs.get("Base Color")
        if bc_sock and bc_sock.is_linked:
            src = bc_sock.links[0].from_node
            # Walk back through Mix/Separate if any, else direct TEX_IMAGE
            tex = src if src.type == "TEX_IMAGE" else None
            if tex is None:
                for inp in src.inputs:
                    if inp.is_linked and inp.links[0].from_node.type == "TEX_IMAGE":
                        tex = inp.links[0].from_node
                        break
            if tex is not None:
                nodes.active = tex


def find_action(clip_prefix):
    if clip_prefix in bpy.data.actions:
        return bpy.data.actions[clip_prefix]
    for a in bpy.data.actions:
        if a.name.startswith(clip_prefix + "_"):
            return a
    return None


def set_blender_action(arm, clip_prefix, u):
    act = find_action(clip_prefix)
    if act is None:
        return
    arm.animation_data.action = act
    f0, f1 = act.frame_range
    frame = f0 + u * (f1 - f0)
    bpy.context.scene.frame_set(int(round(frame)), subframe=frame - int(round(frame)))
    bpy.context.view_layer.update()


def render_hero_panels(fname, gltf, eval_pose, eval_deformed_bbox, bmin0, bmax0):
    path = os.path.join(OPT_DIR, fname)
    stem = fname.replace(".glb", "")
    os.makedirs(RAW_PANEL_DIR, exist_ok=True)

    # glTF coords -> Blender coords: (x, -z, y)
    center_b = Vector((
        0.5 * (bmin0[0] + bmax0[0]),
        -0.5 * (bmin0[2] + bmax0[2]),
        0.5 * (bmin0[1] + bmax0[1]),
    ))
    height = max(1e-5, bmax0[1] - bmin0[1])
    target = Vector((center_b.x, center_b.y, bmin0[1] + height * 0.50))
    dist = height * 1.95

    panels = [
        ("Walk", 0.00, (0.0, -dist, 0.0)),
        ("Walk", 0.25, (dist * 0.82, -dist * 0.56, height * 0.04)),
        ("Walk", 0.75, (dist * 0.82, -dist * 0.56, height * 0.04)),
        ("Run",  0.25, (dist * 0.82, -dist * 0.56, height * 0.04)),
        ("Run",  0.75, (dist * 0.82, -dist * 0.56, height * 0.04)),
        ("Run",  0.25, (0.0, -dist, 0.0)),
    ]

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    bpy.context.view_layer.update()
    fix_workbench_basecolor_textures()
    cam = setup_render(height)

    is_unreal = any(k in stem for k in ("egypt_goddess", "magneto", "moon_knight"))
    if not is_unreal:
        arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
        if not arm.animation_data:
            arm.animation_data_create()
        for idx, (clip, u, offset) in enumerate(panels):
            set_blender_action(arm, clip, u)
            aim_camera(cam, target, target + Vector(offset))
            bpy.context.scene.render.filepath = os.path.join(RAW_PANEL_DIR, f"{stem}_p{idx}.png")
            bpy.ops.render.render(write_still=True)
    else:
        # Rebuild clean meshes from exact glTF 2.0 LBS evaluation (preserving imported materials/textures)
        mats_by_name = {m.name: m for m in bpy.data.materials}
        for o in list(bpy.data.objects):
            if o.type != "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)

        # Build template mesh objects once, then update vertex coordinates per panel
        _, jm0 = eval_pose("__rest__", 0.0)
        _, _, _, def0 = eval_deformed_bbox(jm0)
        render_objs = []
        for mi, (verts, uv0, faces, mat_name) in enumerate(def0):
            me = bpy.data.meshes.new(f"lbs_{mi}")
            me.from_pydata(verts, [], faces)
            me.update()
            for p in me.polygons:
                p.use_smooth = True
            if uv0:
                uvl = me.uv_layers.new(name="UVMap")
                for poly in me.polygons:
                    for li in poly.loop_indices:
                        vi = me.loops[li].vertex_index
                        # Blender UV V is 1 - glTF V for packed images imported by Blender
                        uvl.data[li].uv = (float(uv0[vi][0]), 1.0 - float(uv0[vi][1]))
            if mat_name in mats_by_name:
                me.materials.append(mats_by_name[mat_name])
            obj = bpy.data.objects.new(f"lbs_obj_{mi}", me)
            bpy.context.collection.objects.link(obj)
            render_objs.append(obj)

        for idx, (clip, u, offset) in enumerate(panels):
            _, jm = eval_pose(clip, u)
            _, _, _, def_meshes = eval_deformed_bbox(jm)
            for obj, (verts, _, _, _) in zip(render_objs, def_meshes):
                flat = [c for v in verts for c in v]
                obj.data.vertices.foreach_set("co", flat)
                obj.data.update()
            aim_camera(cam, target, target + Vector(offset))
            bpy.context.scene.render.filepath = os.path.join(RAW_PANEL_DIR, f"{stem}_p{idx}.png")
            bpy.ops.render.render(write_still=True)


def main():
    only = None
    if "--" in sys.argv:
        args = sys.argv[sys.argv.index("--") + 1:]
        if args:
            only = set(args)

    files = sorted(f for f in os.listdir(OPT_DIR) if f.lower().endswith(".glb"))
    all_ok = True
    for fname in files:
        if only and fname not in only and fname.replace("_hero.glb", "") not in only:
            continue
        ok, gltf, eval_pose, eval_deformed_bbox, bmin0, bmax0 = check_kinematics(fname)
        if not ok:
            all_ok = False
        render_hero_panels(fname, gltf, eval_pose, eval_deformed_bbox, bmin0, bmax0)
    print("\nALL KINEMATIC CHECKS PASSED:", all_ok)


if __name__ == "__main__":
    main()
