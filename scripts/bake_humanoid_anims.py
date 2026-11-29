#!/usr/bin/env python3
"""
Bake real glTF 2.0 skeletal Idle, Walk, Run, and Attack animations into
rigged humanoid .glb models (e.g. Link and Zelda from Ocarina of Time Remake)
without requiring Blender.

Usage:
  python scripts/bake_humanoid_anims.py
"""
import json
import math
import os
import struct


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
    # Apply X, then Y, then Z in world space: qZ * qY * qX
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
    # Column-major 4x4 glTF matrix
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

    # Orthonormalize & convert 3x3 rotation matrix to quaternion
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


# ---------- GLB I/O ----------

def read_glb(path):
    with open(path, 'rb') as f:
        data = f.read()
    magic, version, length = struct.unpack_from('<III', data, 0)
    assert magic == 0x46546C67, f'Invalid GLB magic in {path}'
    offset = 12
    json_chunk = None
    bin_chunk = b''
    while offset < len(data):
        chunk_len, chunk_type = struct.unpack_from('<II', data, offset)
        offset += 8
        chunk_data = data[offset:offset + chunk_len]
        offset += chunk_len
        if chunk_type == 0x4E4F534A:
            json_chunk = json.loads(chunk_data.decode('utf-8'))
        elif chunk_type == 0x004E4942:
            bin_chunk = chunk_data
    return json_chunk, bytearray(bin_chunk)


def write_glb(path, gltf, bin_buf):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    while len(bin_buf) % 4 != 0:
        bin_buf.append(0)
    gltf['buffers'][0]['byteLength'] = len(bin_buf)

    json_bytes = bytearray(json.dumps(gltf, separators=(',', ':'), ensure_ascii=False).encode('utf-8'))
    while len(json_bytes) % 4 != 0:
        json_bytes.append(0x20)

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_buf)
    header = struct.pack('<III', 0x46546C67, 2, total_len)
    j_hdr = struct.pack('<II', len(json_bytes), 0x4E4F534A)
    b_hdr = struct.pack('<II', len(bin_buf), 0x004E4942)
    with open(path, 'wb') as f:
        f.write(header)
        f.write(j_hdr)
        f.write(json_bytes)
        f.write(b_hdr)
        f.write(bin_buf)


def append_accessor(gltf, bin_buf, values, accessor_type, min_max=False):
    while len(bin_buf) % 4 != 0:
        bin_buf.append(0)
    byte_offset = len(bin_buf)

    if accessor_type == 'SCALAR':
        raw = struct.pack(f'<{len(values)}f', *values)
        count = len(values)
        vmin = [min(values)] if min_max else None
        vmax = [max(values)] if min_max else None
    elif accessor_type == 'VEC3':
        flat = [c for v in values for c in v]
        raw = struct.pack(f'<{len(flat)}f', *flat)
        count = len(values)
        vmin = vmax = None
    elif accessor_type == 'VEC4':
        flat = [c for v in values for c in v]
        raw = struct.pack(f'<{len(flat)}f', *flat)
        count = len(values)
        vmin = vmax = None
    else:
        raise ValueError(f'Unsupported accessor type: {accessor_type}')

    bin_buf.extend(raw)
    bv_idx = len(gltf['bufferViews'])
    gltf['bufferViews'].append({
        'buffer': 0,
        'byteOffset': byte_offset,
        'byteLength': len(raw)
    })

    acc = {
        'bufferView': bv_idx,
        'componentType': 5126,  # FLOAT
        'count': count,
        'type': accessor_type
    }
    if vmin is not None and vmax is not None:
        acc['min'] = vmin
        acc['max'] = vmax
    acc_idx = len(gltf['accessors'])
    gltf['accessors'].append(acc)
    return acc_idx


# ---------- Skeleton Analysis & World->Local Rotation ----------

def analyze_skeleton(gltf):
    nodes = gltf['nodes']
    parent = {}
    for idx, n in enumerate(nodes):
        for ch in n.get('children', []):
            parent[ch] = idx

    local_t = {}
    local_r = {}
    local_s = {}
    for idx, n in enumerate(nodes):
        if 'matrix' in n:
            t, r, s = mat4_to_trs(n['matrix'])
        else:
            t = list(n.get('translation', [0.0, 0.0, 0.0]))
            r = qnorm(n.get('rotation', [0.0, 0.0, 0.0, 1.0]))
            s = list(n.get('scale', [1.0, 1.0, 1.0]))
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

    def find_bone(prefixes):
        if isinstance(prefixes, str):
            prefixes = [prefixes]
        for idx, n in enumerate(nodes):
            nm = n.get('name', '')
            for pref in prefixes:
                if nm.startswith(pref):
                    return idx
        return None

    bones = {
        'hips': find_bone('Hips_'),
        'spine': find_bone('Spine_'),
        'chest': find_bone('Chest_'),
        'neck': find_bone('Neck_'),
        'head': find_bone(['Head_90', 'Head_142', 'Head_']),
        'l_shoulder': find_bone('Left shoulder_'),
        'l_arm': find_bone('Left arm_'),
        'l_elbow': find_bone('Left elbow_'),
        'r_shoulder': find_bone('Right shoulder_'),
        'r_arm': find_bone('Right arm_'),
        'r_elbow': find_bone('Right elbow_'),
        'l_leg': find_bone('Left leg_'),
        'l_knee': find_bone('Left knee_'),
        'l_ankle': find_bone('Left ankle_'),
        'r_leg': find_bone('Right leg_'),
        'r_knee': find_bone('Right knee_'),
        'r_ankle': find_bone('Right ankle_'),
    }

    # Measure rest-pose upper arm elevation angle in world space (+Y is world up)
    def arm_elev_deg(arm_idx, elbow_idx):
        p0 = world_p[arm_idx]
        p1 = world_p[elbow_idx]
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        dz = p1[2] - p0[2]
        horiz = math.sqrt(dx * dx + dz * dz) or 1e-6
        return math.degrees(math.atan2(dy, horiz))

    l_elev = arm_elev_deg(bones['l_arm'], bones['l_elbow'])
    r_elev = arm_elev_deg(bones['r_arm'], bones['r_elbow'])

    # Target resting arm elevation = -66 deg (24 deg out from body sides)
    target_elev = -66.0
    l_drop_deg = l_elev - target_elev
    r_drop_deg = r_elev - target_elev

    return {
        'parent': parent,
        'local_t': local_t,
        'local_r': local_r,
        'world_p': world_p,
        'world_r': world_r,
        'bones': bones,
        'hips_height': max(0.05, world_p[bones['hips']][1]),
        'l_drop_deg': l_drop_deg,
        'r_drop_deg': r_drop_deg,
    }


def world_delta_to_local_quat(skel, node_idx, world_rot_q):
    pi = skel['parent'][node_idx]
    q_parent = skel['world_r'][pi]
    q_rest_local = skel['local_r'][node_idx]
    q_local_delta = qmul(qmul(qinv(q_parent), world_rot_q), q_parent)
    return qnorm(qmul(q_local_delta, q_rest_local))


def world_offset_to_local_trans(skel, node_idx, world_delta_vec):
    pi = skel['parent'][node_idx]
    q_parent = skel['world_r'][pi]
    # Note: parent scale up to GLTF_created_0_rootJoint cancels to 1.0 in world units,
    # while hips translation is in Armature_1 scaled space (1.0 unit ~ 0.1m).
    # Multiply by 100? Let's compute exact inverse world scale of parent!
    # Wait: world_p[hips][1] was ~0.10..0.11m in world units, while local_t[hips] was 10.03..11.42.
    # Ratio local_z / world_y gives exact parent scale!
    t_rest = skel['local_t'][node_idx]
    local_delta = qrot(qinv(q_parent), world_delta_vec)
    scale_ratio = (math.sqrt(sum(v * v for v in t_rest)) or 10.0) / skel['hips_height']
    return [t_rest[k] + local_delta[k] * scale_ratio for k in range(3)]


# ---------- Keyframe Generators (World Space: +X Left, +Y Up, +Z Forward) ----------
# Right-hand rule reminders:
#   +X pitch: Spine/Head >0 leans FORWARD; Arm/Thigh <0 swings FORWARD, >0 swings BACKWARD;
#             Knee >0 bends BACKWARD (natural); Elbow <0 bends FORWARD (natural).
#   +Y yaw:   >0 turns LEFT, <0 turns RIGHT.
#   +Z roll:  Left arm <0 lowers DOWN toward side; Right arm >0 lowers DOWN toward side.

def build_pose_idle(skel, u):
    p = u * 2.0 * math.pi
    b = math.sin(p)
    b2 = math.sin(p + 0.6)
    ld = skel['l_drop_deg']
    rd = skel['r_drop_deg']

    rots = {
        'hips': (0.0, 0.0, 0.0),
        'spine': (1.5 + b * 1.2, 0.0, 0.0),
        'chest': (b2 * 1.8, 0.0, 0.0),
        'neck': (-1.0 - b * 0.8, math.sin(p * 0.5) * 1.5, 0.0),
        'head': (-1.0 + b * 0.8, math.sin(p * 0.5) * 2.5, math.cos(p) * 1.2),
        'l_shoulder': (0.0, 0.0, -ld * 0.25),
        'l_arm': (-4.0 + b * 1.5, 0.0, -ld * 0.75 + b * 1.2),
        'l_elbow': (-16.0 - b * 2.5, 0.0, 0.0),
        'r_shoulder': (0.0, 0.0, rd * 0.25),
        'r_arm': (-4.0 + b * 1.5, 0.0, rd * 0.75 - b * 1.2),
        'r_elbow': (-16.0 - b * 2.5, 0.0, 0.0),
        'l_leg': (-2.0, -3.0, -1.5),
        'l_knee': (5.0, 0.0, 0.0),
        'l_ankle': (-3.0, 0.0, 0.0),
        'r_leg': (-2.0, 3.0, 1.5),
        'r_knee': (5.0, 0.0, 0.0),
        'r_ankle': (-3.0, 0.0, 0.0),
    }
    hip_dy = skel['hips_height'] * 0.012 * b
    return rots, [0.0, hip_dy, 0.0]


def build_pose_walk(skel, u):
    p = u * 2.0 * math.pi
    s = math.sin(p)
    c = math.cos(p)
    ld = skel['l_drop_deg']
    rd = skel['r_drop_deg']

    # Asymmetric leg swing: forward reach (-26 deg), push-off (+22 deg)
    l_leg_x = -24.0 * s - 2.0
    r_leg_x = 24.0 * s - 2.0
    # Knee bends during swing phase (when opposite cos/sin peaks)
    l_knee_x = 8.0 + 38.0 * max(0.0, c) + 6.0 * max(0.0, -s)
    r_knee_x = 8.0 + 38.0 * max(0.0, -c) + 6.0 * max(0.0, s)

    rots = {
        'hips': (2.0, -s * 6.0, c * 2.5),
        'spine': (4.5, s * 5.0, -c * 1.5),
        'chest': (2.5, s * 6.0, -c * 1.5),
        'neck': (-2.5, -s * 4.0, 0.0),
        'head': (-3.0, -s * 5.0, 0.0),
        'l_shoulder': (0.0, s * 4.0, -ld * 0.25),
        'l_arm': (20.0 * s - 3.0, 0.0, -ld * 0.78),
        'l_elbow': (-22.0 - 12.0 * max(0.0, -s), 0.0, 0.0),
        'r_shoulder': (0.0, -s * 4.0, rd * 0.25),
        'r_arm': (-20.0 * s - 3.0, 0.0, rd * 0.78),
        'r_elbow': (-22.0 - 12.0 * max(0.0, s), 0.0, 0.0),
        'l_leg': (l_leg_x, 0.0, -1.0),
        'l_knee': (l_knee_x, 0.0, 0.0),
        'l_ankle': (-0.35 * l_knee_x, 0.0, 0.0),
        'r_leg': (r_leg_x, 0.0, 1.0),
        'r_knee': (r_knee_x, 0.0, 0.0),
        'r_ankle': (-0.35 * r_knee_x, 0.0, 0.0),
    }
    # Double-frequency vertical stride bounce
    hip_dy = skel['hips_height'] * (-0.03 + 0.045 * abs(s))
    return rots, [0.0, hip_dy, 0.0]


def build_pose_run(skel, u):
    p = u * 2.0 * math.pi
    s = math.sin(p)
    c = math.cos(p)
    ld = skel['l_drop_deg']
    rd = skel['r_drop_deg']

    l_leg_x = -44.0 * s - 6.0
    r_leg_x = 44.0 * s - 6.0
    l_knee_x = 12.0 + 74.0 * max(0.0, c) + 12.0 * max(0.0, -s)
    r_knee_x = 12.0 + 74.0 * max(0.0, -c) + 12.0 * max(0.0, s)

    rots = {
        'hips': (6.0, -s * 10.0, c * 4.0),
        'spine': (9.0, s * 8.0, -c * 2.0),
        'chest': (5.0, s * 10.0, -c * 2.5),
        'neck': (-7.0, -s * 7.0, 0.0),
        'head': (-9.0, -s * 8.0, 0.0),
        'l_shoulder': (0.0, s * 8.0, -ld * 0.25),
        'l_arm': (46.0 * s - 8.0, 0.0, -ld * 0.80),
        'l_elbow': (-68.0 - 16.0 * max(0.0, -s), 0.0, 0.0),
        'r_shoulder': (0.0, -s * 8.0, rd * 0.25),
        'r_arm': (-46.0 * s - 8.0, 0.0, rd * 0.80),
        'r_elbow': (-68.0 - 16.0 * max(0.0, s), 0.0, 0.0),
        'l_leg': (l_leg_x, 0.0, -1.5),
        'l_knee': (l_knee_x, 0.0, 0.0),
        'l_ankle': (-0.3 * l_knee_x, 0.0, 0.0),
        'r_leg': (r_leg_x, 0.0, 1.5),
        'r_knee': (r_knee_x, 0.0, 0.0),
        'r_ankle': (-0.3 * r_knee_x, 0.0, 0.0),
    }
    hip_dy = skel['hips_height'] * (-0.06 + 0.095 * abs(s))
    return rots, [0.0, hip_dy, 0.0]


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def build_pose_attack(skel, u):
    # 0.0 -> 0.30: wind-up (coil right, raise right arm back/up)
    # 0.30 -> 0.58: explosive forward-left slash/cast sweep + lunge
    # 0.58 -> 1.00: smooth recovery to Idle
    wind = smoothstep(0.0, 0.30, u) * (1.0 - smoothstep(0.30, 0.45, u))
    slash = smoothstep(0.28, 0.52, u) * (1.0 - smoothstep(0.58, 1.0, u))
    ld = skel['l_drop_deg']
    rd = skel['r_drop_deg']

    # Right arm raises up & back on windup, then slashes across forward-left
    r_arm_x = -8.0 + 48.0 * wind - 115.0 * slash
    r_arm_y = -25.0 * wind + 58.0 * slash
    r_arm_z = rd * 0.75 - 48.0 * wind - 18.0 * slash
    r_elb_x = -20.0 - 52.0 * wind - 10.0 * slash

    # Left arm balances back during slash
    l_arm_x = -4.0 - 28.0 * wind + 32.0 * slash
    l_arm_z = -ld * 0.75 + 15.0 * slash
    l_elb_x = -18.0 - 22.0 * slash

    # Torso coil & lunge
    hips_y = -22.0 * wind + 26.0 * slash
    spine_x = -4.0 * wind + 14.0 * slash
    chest_y = -18.0 * wind + 24.0 * slash
    head_y = -hips_y * 0.75 - chest_y * 0.4

    lunge = slash * 0.85 + wind * 0.25
    rots = {
        'hips': (4.0 * slash, hips_y, 0.0),
        'spine': (spine_x, -10.0 * wind + 14.0 * slash, 0.0),
        'chest': (2.0 + 8.0 * slash, chest_y, 0.0),
        'neck': (-4.0 * slash, head_y * 0.4, 0.0),
        'head': (-6.0 * slash, head_y * 0.6, 0.0),
        'l_shoulder': (0.0, 0.0, -ld * 0.25),
        'l_arm': (l_arm_x, 0.0, l_arm_z),
        'l_elbow': (l_elb_x, 0.0, 0.0),
        'r_shoulder': (0.0, -14.0 * wind + 18.0 * slash, rd * 0.25 - 16.0 * wind),
        'r_arm': (r_arm_x, r_arm_y, r_arm_z),
        'r_elbow': (r_elb_x, 0.0, 0.0),
        'l_leg': (-24.0 * lunge - 2.0, -4.0, -2.0),
        'l_knee': (32.0 * lunge + 5.0, 0.0, 0.0),
        'l_ankle': (-10.0 * lunge, 0.0, 0.0),
        'r_leg': (22.0 * lunge - 2.0, 4.0, 2.0),
        'r_knee': (18.0 * lunge + 5.0, 0.0, 0.0),
        'r_ankle': (-8.0 * lunge, 0.0, 0.0),
    }
    hip_dy = skel['hips_height'] * (-0.05 * lunge)
    hip_dz = skel['hips_height'] * (0.14 * slash)
    return rots, [0.0, hip_dy, hip_dz]


def bake_animation_clip(gltf, bin_buf, skel, name, duration, num_frames, pose_fn):
    times = [duration * i / (num_frames - 1) for i in range(num_frames)]
    time_acc = append_accessor(gltf, bin_buf, times, 'SCALAR', min_max=True)

    bone_keys = [
        'hips', 'spine', 'chest', 'neck', 'head',
        'l_shoulder', 'l_arm', 'l_elbow',
        'r_shoulder', 'r_arm', 'r_elbow',
        'l_leg', 'l_knee', 'l_ankle',
        'r_leg', 'r_knee', 'r_ankle'
    ]
    rot_tracks = {bk: [] for bk in bone_keys}
    hip_trans_track = []

    for i in range(num_frames):
        u = i / (num_frames - 1)
        rots, hip_dvec = pose_fn(skel, u)
        hip_trans_track.append(world_offset_to_local_trans(skel, skel['bones']['hips'], hip_dvec))

        for bk in bone_keys:
            b_idx = skel['bones'].get(bk)
            if b_idx is None:
                continue
            rx, ry, rz = rots[bk]
            w_rot = qeuler_xyz(rx, ry, rz)
            q_loc = world_delta_to_local_quat(skel, b_idx, w_rot)
            # Ensure shortest-path quaternion sign continuity across frames
            if rot_tracks[bk] and qdot(rot_tracks[bk][-1], q_loc) < 0.0:
                q_loc = [-v for v in q_loc]
            rot_tracks[bk].append(q_loc)

    samplers = []
    channels = []

    # Hips translation channel
    hips_idx = skel['bones']['hips']
    t_acc = append_accessor(gltf, bin_buf, hip_trans_track, 'VEC3')
    s_idx = len(samplers)
    samplers.append({'input': time_acc, 'output': t_acc, 'interpolation': 'LINEAR'})
    channels.append({'sampler': s_idx, 'target': {'node': hips_idx, 'path': 'translation'}})

    # Rotation channels
    for bk in bone_keys:
        b_idx = skel['bones'].get(bk)
        if b_idx is None or not rot_tracks[bk]:
            continue
        r_acc = append_accessor(gltf, bin_buf, rot_tracks[bk], 'VEC4')
        s_idx = len(samplers)
        samplers.append({'input': time_acc, 'output': r_acc, 'interpolation': 'LINEAR'})
        channels.append({'sampler': s_idx, 'target': {'node': b_idx, 'path': 'rotation'}})

    return {
        'name': name,
        'samplers': samplers,
        'channels': channels
    }


def process_model(src_path, dst_path):
    gltf, bin_buf = read_glb(src_path)
    skel = analyze_skeleton(gltf)
    print(
        f'[{os.path.basename(src_path)}] hips_h={skel["hips_height"]:.4f}m, '
        f'l_drop={skel["l_drop_deg"]:.1f}deg, r_drop={skel["r_drop_deg"]:.1f}deg'
    )
    missing = [k for k, v in skel['bones'].items() if v is None]
    if missing:
        raise RuntimeError(f'Missing bones in {src_path}: {missing}')

    gltf['animations'] = [
        bake_animation_clip(gltf, bin_buf, skel, 'Idle', 2.00, 25, build_pose_idle),
        bake_animation_clip(gltf, bin_buf, skel, 'Walk', 0.90, 25, build_pose_walk),
        bake_animation_clip(gltf, bin_buf, skel, 'Run', 0.60, 21, build_pose_run),
        bake_animation_clip(gltf, bin_buf, skel, 'Attack', 0.65, 21, build_pose_attack),
    ]
    write_glb(dst_path, gltf, bin_buf)
    print(f'  -> Exported {dst_path} ({os.path.getsize(dst_path) / 1048576:.2f} MB) with {[a["name"] for a in gltf["animations"]]}')


def main():
    jobs = [
        ('GLBmodels/ocarina_of_time_remake_-_link_adult.glb', 'assets/models/avatars/link_adult_animated.glb'),
        ('GLBmodels/ocarina_of_time_remake_-_zelda.glb', 'assets/models/avatars/zelda_animated.glb'),
    ]
    for src, dst in jobs:
        process_model(src, dst)


if __name__ == '__main__':
    main()
