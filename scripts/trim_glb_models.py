#!/usr/bin/env python3
"""
Slim down heavy .glb models without Blender:
  1. GLBmodels/rdr2_heron.glb -> GLBmodels/rdr2_heron-trimmed.glb
     - Keep only the 4 combat animations (Idle, Attack, Hit, Death)
     - Collapse constant tracks & deduplicate timestamps
  2. GLBmodels/limuny.glb -> GLBmodels/limuny-trimmed.glb
     - Downsample 60fps Motion track (~15fps), collapse constant tracks, deduplicate timestamps
     - Resize & compress embedded textures (max 1024px; opaque -> JPEG q84, alpha -> optimized PNG)
  3. Garbage-collect & compact all unused bufferViews and accessors.

Usage:
  python scripts/trim_glb_models.py
"""
import argparse
import io
import json
import math
import os
import struct
from PIL import Image


TYPE_NUM_COMPS = {
    'SCALAR': 1,
    'VEC2': 2,
    'VEC3': 3,
    'VEC4': 4,
    'MAT2': 4,
    'MAT3': 9,
    'MAT4': 16,
}

COMP_FMT = {
    5120: ('b', 1, True),   # BYTE
    5121: ('B', 1, True),   # UNSIGNED_BYTE
    5122: ('h', 2, True),   # SHORT
    5123: ('H', 2, True),   # UNSIGNED_SHORT
    5125: ('I', 4, False),  # UNSIGNED_INT
    5126: ('f', 4, False),  # FLOAT
}


def read_glb(path):
    with open(path, 'rb') as f:
        data = f.read()
    magic, version, length = struct.unpack_from('<III', data, 0)
    assert magic == 0x46546C67, f'Invalid GLB magic in {path}'
    offset = 12
    gltf = None
    bin_chunk = b''
    while offset < len(data):
        clen, ctype = struct.unpack_from('<II', data, offset)
        offset += 8
        cdata = data[offset:offset + clen]
        offset += clen
        if ctype == 0x4E4F534A:
            gltf = json.loads(cdata.decode('utf-8'))
        elif ctype == 0x004E4942:
            bin_chunk = cdata
    return gltf, bin_chunk


def write_glb(path, gltf, bin_buf):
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


def decode_accessor(gltf, bin_buf, acc_idx):
    acc = gltf['accessors'][acc_idx]
    bv = gltf['bufferViews'][acc['bufferView']]
    bv_off = bv.get('byteOffset', 0)
    acc_off = acc.get('byteOffset', 0)
    base = bv_off + acc_off
    n_comp = TYPE_NUM_COMPS[acc['type']]
    fmt_ch, comp_sz, _ = COMP_FMT[acc['componentType']]
    elem_sz = n_comp * comp_sz
    stride = bv.get('byteStride', elem_sz)
    count = acc['count']
    normalized = bool(acc.get('normalized', False))
    ctype = acc['componentType']

    out = []
    for i in range(count):
        pos = base + i * stride
        vals = struct.unpack_from(f'<{n_comp}{fmt_ch}', bin_buf, pos)
        if normalized:
            if ctype == 5120:
                vals = tuple(max(-1.0, v / 127.0) for v in vals)
            elif ctype == 5121:
                vals = tuple(v / 255.0 for v in vals)
            elif ctype == 5122:
                vals = tuple(max(-1.0, v / 32767.0) for v in vals)
            elif ctype == 5123:
                vals = tuple(v / 65535.0 for v in vals)
        out.append(vals[0] if n_comp == 1 else list(vals))
    return out


def append_bin_view(new_bin, new_bvs, raw_bytes, target=None):
    while len(new_bin) % 4 != 0:
        new_bin.append(0)
    off = len(new_bin)
    new_bin.extend(raw_bytes)
    bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(raw_bytes)}
    if target is not None:
        bv['target'] = target
    idx = len(new_bvs)
    new_bvs.append(bv)
    return idx


def append_float_accessor(new_bin, new_bvs, new_accs, values, acc_type, min_max=False):
    if acc_type == 'SCALAR':
        raw = struct.pack(f'<{len(values)}f', *values)
    else:
        flat = [c for v in values for c in v]
        raw = struct.pack(f'<{len(flat)}f', *flat)
    bv_idx = append_bin_view(new_bin, new_bvs, raw)
    acc = {
        'bufferView': bv_idx,
        'componentType': 5126,
        'count': len(values),
        'type': acc_type,
    }
    if min_max and len(values) > 0:
        if acc_type == 'SCALAR':
            acc['min'] = [float(min(values))]
            acc['max'] = [float(max(values))]
        else:
            dims = len(values[0])
            acc['min'] = [float(min(v[d] for v in values)) for d in range(dims)]
            acc['max'] = [float(max(v[d] for v in values)) for d in range(dims)]
    acc_idx = len(new_accs)
    new_accs.append(acc)
    return acc_idx


def collect_mesh_skin_accessors(gltf):
    used = set()
    for mesh in gltf.get('meshes', []):
        for prim in mesh.get('primitives', []):
            if 'indices' in prim:
                used.add(prim['indices'])
            for ai in prim.get('attributes', {}).values():
                used.add(ai)
            for tgt in prim.get('targets', []):
                for ai in tgt.values():
                    used.add(ai)
    for skin in gltf.get('skins', []):
        if 'inverseBindMatrices' in skin:
            used.add(skin['inverseBindMatrices'])
    return used


def compress_image_bytes(raw_bytes, mime_type, max_dim=1024, jpeg_quality=84):
    im = Image.open(io.BytesIO(raw_bytes))
    w, h = im.size
    if max(w, h) > max_dim:
        scale = max_dim / float(max(w, h))
        im = im.resize((max(1, int(round(w * scale))), max(1, int(round(h * scale)))), Image.Resampling.LANCZOS)

    has_alpha = False
    if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
        rgba = im.convert('RGBA')
        alpha_min, _ = rgba.getextrema()[3]
        if alpha_min < 255:
            has_alpha = True
            im = rgba
        else:
            im = rgba.convert('RGB')
    elif im.mode != 'RGB':
        im = im.convert('RGB')

    buf = io.BytesIO()
    if has_alpha:
        im.save(buf, format='PNG', optimize=True)
        return buf.getvalue(), 'image/png'
    else:
        im.save(buf, format='JPEG', quality=jpeg_quality, optimize=True)
        return buf.getvalue(), 'image/jpeg'


def is_constant_series(vals, eps=1e-4):
    if len(vals) <= 2:
        return len(vals) == 2 and vals[0] == vals[1]
    v0 = vals[0]
    if isinstance(v0, (int, float)):
        return all(abs(v - v0) <= eps for v in vals[1:])
    dims = len(v0)
    for v in vals[1:]:
        for d in range(dims):
            if abs(v[d] - v0[d]) > eps:
                return False
    return True


def sample_track(times, vals, t, out_type):
    if t <= times[0]:
        return list(vals[0]) if isinstance(vals[0], list) else vals[0]
    if t >= times[-1]:
        return list(vals[-1]) if isinstance(vals[-1], list) else vals[-1]
    lo, hi = 0, len(times) - 1
    while hi - lo > 1:
        mid = (lo + hi) >> 1
        if times[mid] <= t:
            lo = mid
        else:
            hi = mid
    t0, t1 = times[lo], times[hi]
    u = 0.0 if t1 <= t0 else (t - t0) / (t1 - t0)
    a, b = vals[lo], vals[hi]
    if isinstance(a, (int, float)):
        return float(a + (b - a) * u)
    if out_type == 'VEC4':
        dot = sum(a[d] * b[d] for d in range(4))
        sb = [-b[d] for d in range(4)] if dot < 0.0 else b
        q = [a[d] + (sb[d] - a[d]) * u for d in range(4)]
        mag = math.sqrt(sum(c * c for c in q))
        return [c / mag for c in q] if mag > 1e-8 else list(a)
    return [float(a[d] + (b[d] - a[d]) * u) for d in range(len(a))]


def crop_track(times, vals, t_start, t_end, out_type, loop_pad=0.0):
    p0 = sample_track(times, vals, t_start, out_type)
    p1 = sample_track(times, vals, t_end, out_type)
    out_t = [0.0]
    out_v = [p0]
    for t, v in zip(times, vals):
        if t_start + 1e-4 < t < t_end - 1e-4:
            out_t.append(float(t - t_start))
            out_v.append(list(v) if isinstance(v, list) else v)
    dur = float(t_end - t_start)
    out_t.append(dur)
    out_v.append(p1)
    if loop_pad > 0.0:
        out_t.append(dur + float(loop_pad))
        out_v.append(list(p0) if isinstance(p0, list) else p0)
    return out_t, out_v


def trim_and_compact_glb(
    src_path,
    dst_path,
    keep_anims_map=None,
    keep_anims_specs=None,
    anim_step=1,
    compress_images=False,
    max_img_dim=1024,
):
    gltf, bin_buf = read_glb(src_path)
    old_bvs = gltf.get('bufferViews', [])
    old_accs = gltf.get('accessors', [])

    # 1. Preserve mesh/skin accessors & their bufferViews verbatim
    kept_mesh_accs = sorted(collect_mesh_skin_accessors(gltf))
    kept_mesh_bvs = sorted({
        old_accs[ai]['bufferView']
        for ai in kept_mesh_accs
        if 'bufferView' in old_accs[ai]
    })

    new_bin = bytearray()
    new_bvs = []
    new_accs = []
    bv_remap = {}
    acc_remap = {}

    for old_bv_idx in kept_mesh_bvs:
        bv = dict(old_bvs[old_bv_idx])
        off = bv.get('byteOffset', 0)
        ln = bv['byteLength']
        raw = bin_buf[off:off + ln]
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        new_off = len(new_bin)
        new_bin.extend(raw)
        bv['buffer'] = 0
        bv['byteOffset'] = new_off
        new_bv_idx = len(new_bvs)
        new_bvs.append(bv)
        bv_remap[old_bv_idx] = new_bv_idx

    for old_acc_idx in kept_mesh_accs:
        acc = dict(old_accs[old_acc_idx])
        if 'bufferView' in acc:
            acc['bufferView'] = bv_remap[acc['bufferView']]
        new_acc_idx = len(new_accs)
        new_accs.append(acc)
        acc_remap[old_acc_idx] = new_acc_idx

    # Remap meshes & skins accessor references
    for mesh in gltf.get('meshes', []):
        for prim in mesh.get('primitives', []):
            if 'indices' in prim:
                prim['indices'] = acc_remap[prim['indices']]
            for k in list(prim.get('attributes', {}).keys()):
                prim['attributes'][k] = acc_remap[prim['attributes'][k]]
            for tgt in prim.get('targets', []):
                for k in list(tgt.keys()):
                    tgt[k] = acc_remap[tgt[k]]
    for skin in gltf.get('skins', []):
        if 'inverseBindMatrices' in skin:
            skin['inverseBindMatrices'] = acc_remap[skin['inverseBindMatrices']]

    # 2. Copy/compress images into fresh bufferViews
    for im in gltf.get('images', []):
        if 'bufferView' not in im:
            continue
        obv = old_bvs[im['bufferView']]
        off = obv.get('byteOffset', 0)
        raw = bin_buf[off:off + obv['byteLength']]
        mime = im.get('mimeType', 'image/png')
        if compress_images:
            raw, mime = compress_image_bytes(raw, mime, max_dim=max_img_dim)
            im['mimeType'] = mime
        im['bufferView'] = append_bin_view(new_bin, new_bvs, raw)

    # 3. Filter, crop, scale, downsample, collapse constant channels, & deduplicate time accessors
    time_acc_cache = {}

    def get_or_add_time_acc(times):
        key = struct.pack(f'<{len(times)}f', *times)
        if key not in time_acc_cache:
            time_acc_cache[key] = append_float_accessor(new_bin, new_bvs, new_accs, times, 'SCALAR', min_max=True)
        return time_acc_cache[key]

    source_anims = gltf.get('animations', [])
    anim_jobs = []
    if keep_anims_specs is not None:
        by_name = {a.get('name', ''): a for a in source_anims}
        for spec in keep_anims_specs:
            src_anim = by_name.get(spec['src'])
            if src_anim is None:
                for cand in source_anims:
                    if spec['src'] in cand.get('name', ''):
                        src_anim = cand
                        break
            if src_anim is None:
                raise ValueError(f"Animation clip {spec['src']!r} not found in {src_path}")
            anim_jobs.append((src_anim, spec))
    elif keep_anims_map is not None:
        for anim in source_anims:
            orig_name = anim.get('name', '')
            for substr, target_name in keep_anims_map.items():
                if substr in orig_name:
                    anim_jobs.append((anim, {'name': target_name}))
                    break
    else:
        for anim in source_anims:
            anim_jobs.append((anim, {'name': anim.get('name', '')}))

    new_animations = []
    for anim, spec in anim_jobs:
        out_name = spec['name']
        crop = spec.get('crop')
        time_scale = float(spec.get('time_scale', 1.0))

        old_samplers = anim.get('samplers', [])
        old_channels = anim.get('channels', [])
        new_samplers = []
        new_channels = []

        for ch in old_channels:
            smp = old_samplers[ch['sampler']]
            interp = smp.get('interpolation', 'LINEAR')
            times = decode_accessor(gltf, bin_buf, smp['input'])
            vals = decode_accessor(gltf, bin_buf, smp['output'])
            out_type = old_accs[smp['output']]['type']

            if crop is not None and interp != 'CUBICSPLINE' and len(times) >= 1:
                t_start, t_end, loop_pad = crop
                times, vals = crop_track(times, vals, t_start, t_end, out_type, loop_pad=loop_pad)

            if is_constant_series(vals) and interp != 'CUBICSPLINE' and len(times) >= 2:
                times = [times[0], times[-1]]
                vals = [vals[0], vals[0]]
            elif anim_step > 1 and interp != 'CUBICSPLINE' and len(times) > 4:
                idxs = list(range(0, len(times), anim_step))
                if idxs[-1] != len(times) - 1:
                    idxs.append(len(times) - 1)
                times = [times[i] for i in idxs]
                vals = [vals[i] for i in idxs]

            if time_scale != 1.0:
                times = [float(t * time_scale) for t in times]

            t_acc_idx = get_or_add_time_acc(times)
            v_acc_idx = append_float_accessor(new_bin, new_bvs, new_accs, vals, out_type, min_max=False)

            ns_idx = len(new_samplers)
            new_samplers.append({
                'input': t_acc_idx,
                'output': v_acc_idx,
                'interpolation': interp,
            })
            new_channels.append({
                'sampler': ns_idx,
                'target': dict(ch['target']),
            })

        new_animations.append({
            'name': out_name,
            'samplers': new_samplers,
            'channels': new_channels,
        })

    gltf['bufferViews'] = new_bvs
    gltf['accessors'] = new_accs
    gltf['animations'] = new_animations

    write_glb(dst_path, gltf, new_bin)
    src_mb = os.path.getsize(src_path) / 1048576.0
    dst_mb = os.path.getsize(dst_path) / 1048576.0
    print(f'{os.path.basename(src_path)} ({src_mb:.2f} MB) -> {os.path.basename(dst_path)} ({dst_mb:.2f} MB) | anims={[a["name"] for a in new_animations]}')


def trim_chun_li():
    trim_and_compact_glb(
        src_path='GLBmodels/chun-li.glb',
        dst_path='GLBmodels/chun-li-trimmed.glb',
        keep_anims_specs=[
            {'src': '[Action Stash].001', 'name': 'Walk', 'time_scale': 1.0},
            {'src': '[Action Stash].001', 'name': 'Run', 'time_scale': 0.56},
            {'src': '[Action Stash].003', 'name': 'Fly', 'crop': (1.55, 3.85, 0.25), 'time_scale': 1.0},
            {'src': '[Action Stash].006', 'name': 'Attack', 'time_scale': 1.0},
        ],
        anim_step=2,
        compress_images=True,
        max_img_dim=1024,
    )


def main():
    parser = argparse.ArgumentParser(description='Trim and compact GLB models.')
    parser.add_argument('--only', choices=['all', 'heron', 'limuny', 'chun-li'], default='all')
    args = parser.parse_args()

    if args.only in ('all', 'heron'):
        trim_and_compact_glb(
            src_path='GLBmodels/rdr2_heron.glb',
            dst_path='GLBmodels/rdr2_heron-trimmed.glb',
            keep_anims_map={
                '0007_amb_creatures_bird_world_heron_catch_fish_idle0.ycd__idle_a': 'Idle',
                '0001_amb_creatures_bird_world_heron_catch_fish_fly_enter.ycd__enter': 'Attack',
                '0008_amb_creatures_bird_world_heron_catch_fish_quick_exit.ycd__exit': 'Hit',
                '0002_amb_creatures_bird_world_heron_catch_fish_fly_exit.ycd__exit': 'Death',
            },
            anim_step=1,
            compress_images=False,
        )

    if args.only in ('all', 'limuny'):
        trim_and_compact_glb(
            src_path='GLBmodels/limuny.glb',
            dst_path='GLBmodels/limuny-trimmed.glb',
            keep_anims_specs=[
                {'src': 'Motion', 'name': 'Motion', 'crop': (0.0, 46.80, 0.35), 'time_scale': 1.0},
            ],
            anim_step=4,
            compress_images=True,
            max_img_dim=1024,
        )

    if args.only in ('all', 'chun-li'):
        trim_chun_li()


if __name__ == '__main__':
    main()
