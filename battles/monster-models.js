(function (global) {
  'use strict';

  const texCache = new Map();

  function getTex(THREE, key, size, drawFn) {
    if (texCache.has(key)) return texCache.get(key);
    if (typeof document === 'undefined' || !THREE || !THREE.CanvasTexture) {
      texCache.set(key, null);
      return null;
    }
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(canvas);
    if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
    if ('RepeatWrapping' in THREE) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.needsUpdate = true;
    texCache.set(key, tex);
    return tex;
  }

  function makeFurTex(THREE, key, baseHex, darkHex, streakHex, opts = {}) {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      if (opts.stripes) {
        ctx.fillStyle = darkHex;
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(0, i * 42 + 8, s, 14);
        }
      }
      if (opts.spots) {
        for (let i = 0; i < 42; i++) {
          const x = (i * 67) % s;
          const y = (i * 103) % s;
          const r = 4 + (i % 5) * 2.2;
          ctx.fillStyle = streakHex;
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      for (let i = 0; i < 420; i++) {
        const x = (i * 73) % s;
        const y = (i * 41) % s;
        const len = 8 + (i % 12);
        ctx.strokeStyle = i % 3 === 0 ? streakHex : darkHex;
        ctx.globalAlpha = 0.28 + (i % 4) * 0.08;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + ((i % 5) - 2) * 1.4, y + len);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeScaleTex(THREE, key, baseHex, edgeHex, accentHex, mode = 'scales') {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      if (mode === 'koi') {
        // Sanke/Kohaku koi patches + delicate scale rims
        ctx.fillStyle = '#fff7ef';
        ctx.beginPath();
        ctx.ellipse(72, 128, 54, 96, 0.2, 0, Math.PI * 2);
        ctx.ellipse(204, 70, 44, 62, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accentHex;
        ctx.beginPath();
        ctx.ellipse(158, 178, 36, 48, 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (mode === 'prism') {
        const g = ctx.createLinearGradient(0, 0, s, s);
        g.addColorStop(0, '#4682e8');
        g.addColorStop(0.35, '#7c5eff');
        g.addColorStop(0.7, '#38e8ff');
        g.addColorStop(1, '#ff7be5');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      }
      const r = 18;
      for (let row = 0; row < 16; row++) {
        const y = row * 18;
        const off = (row % 2) * r;
        for (let col = -1; col < 9; col++) {
          const x = col * r * 2 + off;
          ctx.strokeStyle = edgeHex;
          ctx.globalAlpha = 0.42;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
          if (mode === 'prism' || mode === 'armor') {
            ctx.fillStyle = accentHex;
            ctx.globalAlpha = 0.14;
            ctx.beginPath();
            ctx.arc(x, y + 6, r * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeRockTex(THREE, key, baseHex, crackHex, glowHex, isMoss) {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 64; i++) {
        ctx.fillStyle = i % 2 === 0 ? crackHex : (isMoss ? '#3e7a47' : '#2a1612');
        ctx.globalAlpha = isMoss && i % 3 === 0 ? 0.36 : 0.22;
        ctx.beginPath();
        ctx.arc((i * 59) % s, (i * 97) % s, 8 + (i % 7) * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.82;
      ctx.strokeStyle = glowHex;
      ctx.lineWidth = isMoss ? 2.2 : 3.2;
      for (let i = 0; i < 12; i++) {
        let x = (i * 43) % s;
        let y = (i * 29) % s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let step = 0; step < 5; step++) {
          x += ((i + step) % 2 === 0 ? 18 : -14);
          y += 22;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeImpastoTex(THREE, key, bgHex, c1, c2, c3) {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, s, s);
      const cols = [c1, c2, c3];
      for (let i = 0; i < 120; i++) {
        const cx = (i * 53) % s;
        const cy = (i * 79) % s;
        const r = 10 + (i % 5) * 6;
        ctx.strokeStyle = cols[i % 3];
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(cx, cy, r, (i % 6) * 0.5, (i % 6) * 0.5 + 1.8);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeTechTex(THREE, key, baseHex, lineHex, accentHex) {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = lineHex;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 8; i++) {
        const p = i * 32;
        ctx.strokeRect(p + 2, 4, 28, s - 8);
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(s, p);
        ctx.stroke();
      }
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 6; i++) {
        const y = 22 + i * 40;
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.lineTo(80, y);
        ctx.lineTo(104, y + 14);
        ctx.lineTo(220, y + 14);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeSandGlyphTex(THREE, key) {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = '#b98f52';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#9c743d' : '#cfa86b';
        ctx.globalAlpha = 0.25;
        ctx.fillRect((i * 37) % s, (i * 61) % s, 14, 5);
      }
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#52e8ff';
      ctx.lineWidth = 2.4;
      for (let r = 0; r < 4; r++) {
        const y = 32 + r * 60;
        ctx.beginPath();
        ctx.moveTo(12, y - 16);
        ctx.lineTo(s - 12, y - 16);
        ctx.stroke();
        for (let c = 0; c < 4; c++) {
          const x = 32 + c * 58;
          ctx.beginPath();
          ctx.arc(x, y + 6, 8, 0, Math.PI * 2);
          ctx.moveTo(x, y + 14);
          ctx.lineTo(x, y + 30);
          ctx.moveTo(x - 9, y + 20);
          ctx.lineTo(x + 9, y + 20);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeInkWashTex(THREE, key, baseHex, inkHex, jadeHex) {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 28; i++) {
        const x = (i * 47) % s;
        const y = (i * 83) % s;
        const rad = 18 + (i % 5) * 10;
        const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
        g.addColorStop(0, i % 3 === 0 ? jadeHex : inkHex);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeFaceTex(THREE, key, skinHex, eyeHex, variant) {
    return getTex(THREE, key, 256, (ctx, s) => {
      ctx.fillStyle = skinHex;
      ctx.fillRect(0, 0, s, s);
      // Soft cheeks
      ctx.fillStyle = variant === 'imp' ? 'rgba(255,100,130,0.45)' : 'rgba(255,140,130,0.42)';
      ctx.beginPath();
      ctx.arc(96, 146, 15, 0, Math.PI * 2);
      ctx.arc(160, 146, 15, 0, Math.PI * 2);
      ctx.fill();

      for (const side of [-1, 1]) {
        const ex = 128 + side * 24;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, 124, 11, variant === 'imp' ? 9 : 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = eyeHex;
        ctx.beginPath();
        ctx.arc(ex, 124, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18141c';
        ctx.beginPath();
        ctx.arc(ex, 124, 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 2, 121, 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Brows
        ctx.strokeStyle = variant === 'warrior' ? '#241814' : '#3a2b2b';
        ctx.lineWidth = variant === 'warrior' ? 4.2 : 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (variant === 'warrior' || variant === 'imp') {
          ctx.moveTo(ex - side * 12, 108);
          ctx.lineTo(ex + side * 8, 113);
        } else {
          ctx.moveTo(ex - 10, 110);
          ctx.quadraticCurveTo(ex, 105, ex + 10, 110);
        }
        ctx.stroke();
      }
      if (variant === 'spirit') {
        ctx.fillStyle = '#70f5ff';
        ctx.beginPath();
        ctx.moveTo(128, 92);
        ctx.lineTo(133, 102);
        ctx.lineTo(128, 112);
        ctx.lineTo(123, 102);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = variant === 'imp' ? '#1c1020' : '#9c4c45';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (variant === 'imp') {
        ctx.arc(128, 142, 18, 0.1 * Math.PI, 0.9 * Math.PI);
      } else if (variant === 'warrior') {
        ctx.moveTo(116, 152);
        ctx.lineTo(140, 152);
      } else {
        ctx.arc(128, 144, 10, 0.2 * Math.PI, 0.8 * Math.PI);
      }
      ctx.stroke();
    });
  }

  function matStd(THREE, color, opts = {}) {
    const col = new THREE.Color(color);
    const emCol = opts.emissive !== undefined ? new THREE.Color(opts.emissive) : col;
    const params = Object.assign({
      color: col,
      roughness: 0.56,
      metalness: 0.08,
      envMapIntensity: 1.2,
      emissive: emCol,
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.12
    }, opts);
    params.color = col;
    params.emissive = emCol;
    return new THREE.MeshStandardMaterial(params);
  }

  function matGlow(THREE, color, intensity = 0.85, opts = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.24,
      metalness: 0.15,
      envMapIntensity: 1.25
    }, opts));
  }

  function matMetal(THREE, color, opts = {}) {
    return matStd(THREE, color, Object.assign({
      roughness: 0.28,
      metalness: 0.72,
      emissiveIntensity: 0.14
    }, opts));
  }

  function matGlass(THREE, color, opacity = 0.72, opts = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      emissive: color,
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.32,
      roughness: 0.16,
      metalness: 0.25,
      transparent: true,
      opacity,
      side: THREE.DoubleSide
    }, opts));
  }

  function addM(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const m = new parent._T.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    if (sx !== 1 || sy !== 1 || sz !== 1) m.scale.set(sx, sy, sz);
    m.castShadow = true;
    parent.add(m);
    return m;
  }

  function tagThree(group, THREE) {
    group._T = THREE;
    return group;
  }

  function newGroup(THREE, parent) {
    const g = tagThree(new THREE.Group(), THREE);
    if (parent) parent.add(g);
    return g;
  }

  function latheBody(THREE, pts, segs = 20) {
    const vecs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
    return new THREE.LatheGeometry(vecs, segs);
  }

  function taperedTube(THREE, pts, radius, tubularSegs = 22, radialSegs = 8, taperFn = null) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);
    if (typeof taperFn === 'function') {
      const pos = geo.attributes.position;
      const ringCount = radialSegs + 1;
      for (let i = 0; i <= tubularSegs; i++) {
        const t = i / tubularSegs;
        const center = curve.getPointAt(t);
        const factor = Math.max(0.03, taperFn(t));
        for (let j = 0; j < ringCount; j++) {
          const idx = i * ringCount + j;
          if (idx >= pos.count) break;
          pos.setXYZ(
            idx,
            center.x + (pos.getX(idx) - center.x) * factor,
            center.y + (pos.getY(idx) - center.y) * factor,
            center.z + (pos.getZ(idx) - center.z) * factor
          );
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }
    return geo;
  }

  function makeEyePair(THREE, parent, x, y, z, r, irisHex, pupilHex = 0x111118, browHex = null) {
    const irisMat = matGlow(THREE, irisHex, 0.65);
    const pupilMat = new THREE.MeshBasicMaterial({ color: pupilHex });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const browMat = browHex !== null ? matStd(THREE, browHex, { roughness: 0.7 }) : null;

    for (const s of [-1, 1]) {
      const eg = newGroup(THREE, parent);
      eg.position.set(s * x, y, z);
      addM(eg, new THREE.SphereGeometry(r, 10, 8), irisMat, 0, 0, 0);
      addM(eg, new THREE.SphereGeometry(r * 0.56, 8, 6), pupilMat, 0, 0, r * 0.56);
      addM(eg, new THREE.SphereGeometry(r * 0.24, 6, 6), glintMat, -r * 0.25, r * 0.28, r * 0.75);
      if (browMat) {
        addM(eg, new THREE.BoxGeometry(r * 2.2, r * 0.55, r * 1.1), browMat, 0, r * 0.95, 0, 0, 0, -s * 0.22);
      }
    }
  }

  function makeLeg(THREE, parent, opts) {
    const {
      x, y, z, thighLen, shinLen, rTop, rMid, rFoot,
      matUpper, matLower, matFoot, clawMat = null, clawCount = 0
    } = opts;
    const hip = newGroup(THREE, parent);
    hip.position.set(x, y, z);
    addM(hip, new THREE.CylinderGeometry(rTop, rMid, thighLen, 10), matUpper, 0, -thighLen * 0.45, 0);
    addM(hip, new THREE.SphereGeometry(rMid * 1.05, 8, 8), matLower || matUpper, 0, -thighLen * 0.9, 0.02);
    addM(hip, new THREE.CylinderGeometry(rMid, rFoot * 0.9, shinLen, 10), matLower || matUpper, 0, -thighLen - shinLen * 0.42, 0.03);
    const footY = -(thighLen + shinLen * 0.88);
    addM(hip, new THREE.SphereGeometry(rFoot, 10, 8), matFoot || matLower || matUpper, 0, footY, 0.06, 0, 0, 0, 1.05, 0.62, 1.35);
    if (clawMat && clawCount > 0) {
      for (let c = 0; c < clawCount; c++) {
        const off = (c - (clawCount - 1) * 0.5) * rFoot * 0.72;
        addM(hip, new THREE.ConeGeometry(rFoot * 0.24, rFoot * 0.95, 6), clawMat, off, footY - 0.01, rFoot * 1.35, Math.PI * 0.45, 0, 0);
      }
    }
    return hip;
  }

  function makeFeatheredWing(THREE, parent, sign, opts) {
    const {
      x, y, z, span = 1.15, chord = 0.42,
      covertMat, primaryMat, tipMat
    } = opts;
    const pivot = newGroup(THREE, parent);
    pivot.position.set(sign * x, y, z);

    // Wing shoulder & leading bone
    addM(pivot, new THREE.SphereGeometry(0.11, 8, 8), covertMat, sign * 0.06, 0, 0);
    const arm = addM(pivot, new THREE.BoxGeometry(span * 0.52, 0.07, chord * 0.58), covertMat, sign * span * 0.28, 0.02, -0.02);
    arm.rotation.y = -sign * 0.14;

    // Overlapping primary feathers + golden tips
    const count = 6;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const fLen = chord * (0.72 + t * 0.52);
      const fx = sign * (0.18 + t * span * 0.82);
      const fz = -0.14 - (1 - t) * 0.08;
      const mat = i >= count - 2 ? tipMat : primaryMat;
      const feather = addM(
        pivot,
        new THREE.BoxGeometry(span * 0.22, 0.032, fLen),
        mat,
        fx, -0.01 * i, fz,
        0, -sign * (0.18 + t * 0.25), 0
      );
      feather.castShadow = true;
    }
    return pivot;
  }

  function makeMembraneWing(THREE, parent, sign, opts) {
    const {
      x, y, z, span = 1.45, height = 0.88,
      boneMat, membraneMat, clawMat
    } = opts;
    const pivot = newGroup(THREE, parent);
    pivot.position.set(sign * x, y, z);

    // Upper & outer wing arm bones
    addM(pivot, new THREE.CylinderGeometry(0.055, 0.045, span * 0.52, 7), boneMat, sign * span * 0.24, height * 0.24, 0.04, 0, 0, -sign * 1.15);
    addM(pivot, new THREE.CylinderGeometry(0.045, 0.03, span * 0.58, 7), boneMat, sign * span * 0.72, height * 0.36, -0.05, 0, 0, -sign * 1.48);
    if (clawMat) {
      addM(pivot, new THREE.ConeGeometry(0.045, 0.18, 6), clawMat, sign * span * 0.46, height * 0.46, 0.12, 0.4, 0, -sign * 0.3);
    }

    // 3 radiating wing fingers + translucent wing panels
    for (let i = 0; i < 3; i++) {
      const ang = -0.25 - i * 0.38;
      const fLen = span * (0.58 - i * 0.08);
      addM(
        pivot,
        new THREE.CylinderGeometry(0.024, 0.012, fLen, 6),
        boneMat,
        sign * (span * 0.52 + Math.cos(ang) * fLen * 0.25),
        height * 0.22 + Math.sin(ang) * fLen * 0.35,
        -0.12 - i * 0.14,
        -0.35 * i, 0, -sign * (1.2 + i * 0.35)
      );
    }
    const panelA = addM(pivot, new THREE.PlaneGeometry(span * 0.56, height * 0.72), membraneMat, sign * span * 0.34, height * 0.05, -0.14, 0.28, -sign * 0.2, sign * 0.15);
    const panelB = addM(pivot, new THREE.PlaneGeometry(span * 0.56, height * 0.56), membraneMat, sign * span * 0.76, height * 0.12, -0.2, 0.24, -sign * 0.3, -sign * 0.18);
    panelA.castShadow = false;
    panelB.castShadow = false;
    return pivot;
  }

  function makeBlossom(THREE, petalColor = 0xffa6cb, coreColor = 0xffe484, scale = 1, cup = 0.25) {
    const grp = newGroup(THREE, null);
    const petalMat = matStd(THREE, petalColor, { emissiveIntensity: 0.28, roughness: 0.38, side: THREE.DoubleSide });
    const petalGeo = new THREE.SphereGeometry(0.13 * scale, 10, 8);
    petalGeo.scale(1.18, 0.34, 0.76);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = addM(grp, petalGeo, petalMat, Math.cos(a) * 0.13 * scale, 0.02 * scale, Math.sin(a) * 0.13 * scale);
      p.rotation.y = -a;
      p.rotation.z = cup;
    }
    addM(grp, new THREE.SphereGeometry(0.062 * scale, 8, 8), matGlow(THREE, coreColor, 0.75), 0, 0.03 * scale, 0);
    return grp;
  }

  function makeGroundRing(THREE, parent, rIn, rOut, color, opacity = 0.58) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(rIn, rOut, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    parent.add(ring);
    return ring;
  }

  function makeCtrl(id, group, updateFn) {
    const state = { action: null, timer: 0, duration: 0.45 };
    return {
      id,
      group,
      playAction(name) {
        if (!name) return;
        state.action = String(name);
        state.timer = name === 'death' ? 0.65 : (name === 'attack' ? 0.5 : 0.36);
        state.duration = state.timer;
      },
      animate(dt, elapsed) {
        let atkWave = 0;
        let hitWave = 0;
        let deathT = 0;
        if (state.timer > 0) {
          state.timer = Math.max(0, state.timer - dt);
          const u = 1 - (state.timer / Math.max(0.01, state.duration));
          if (state.action === 'attack') atkWave = Math.sin(u * Math.PI);
          else if (state.action === 'hit') hitWave = Math.sin(u * Math.PI);
          else if (state.action === 'death') deathT = u;
          if (state.timer <= 0) state.action = null;
        }
        updateFn(dt, elapsed, { action: state.action, atkWave, hitWave, deathT });
      }
    };
  }

  /* =========================================================================
   * 1. WIND VALLEY & FOREST MAGIC COTTAGE
   * ========================================================================= */

  function buildBoar(THREE, def, isJuvenile) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = isJuvenile
      ? makeFurTex(THREE, 'fur_boarlet', '#8c5f43', '#4b2f1f', '#ead4b0', { stripes: true })
      : makeFurTex(THREE, 'fur_boar', '#6e4934', '#3b2418', '#98694e');
    const furMat = matStd(THREE, def.bodyColor || (isJuvenile ? 0x855c42 : 0x6e4a35), { map: tex, roughness: 0.82 });
    const darkFur = matStd(THREE, isJuvenile ? 0x523424 : 0x3f271c, { roughness: 0.86 });
    const snoutMat = matStd(THREE, 0xd8a098, { roughness: 0.62 });
    const tuskMat = matStd(THREE, def.accentColor || 0xf4e8cc, { roughness: 0.3, emissiveIntensity: 0.16 });
    const hoofMat = matStd(THREE, 0x261d19, { roughness: 0.5, metalness: 0.15 });

    // Sculpted barrel boar body via Lathe rotated along +Z
    const bodyGeo = latheBody(THREE, [
      [0.01, -0.78], [0.34, -0.66], [0.54, -0.32], [0.58, 0.12],
      [0.62, 0.42], [0.52, 0.66], [0.28, 0.78], [0.01, 0.82]
    ], 18);
    const torso = addM(pivot, bodyGeo, furMat, 0, 0.76, -0.04, Math.PI / 2, 0, 0, 0.92, 1.0, 1.02);

    // Coarse dorsal ridge mane
    const maneCount = isJuvenile ? 4 : 6;
    for (let i = 0; i < maneCount; i++) {
      const z = 0.56 - i * (isJuvenile ? 0.22 : 0.19);
      const h = (isJuvenile ? 0.16 : 0.28) - i * 0.022;
      addM(pivot, new THREE.ConeGeometry(0.11, h, 6), darkFur, 0, 1.32 - i * 0.03, z, -0.35, 0, 0);
    }

    // Head + tapered snout + pink nose disc
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 0.96, 0.72);
    addM(headGrp, new THREE.SphereGeometry(0.42, 14, 12), furMat, 0, 0, 0, 0, 0, 0, 0.96, 0.92, 1.12);
    const snout = addM(headGrp, new THREE.CylinderGeometry(0.18, 0.3, 0.38, 12), furMat, 0, -0.07, 0.34, Math.PI / 2, 0, 0);
    snout.castShadow = true;
    addM(headGrp, new THREE.CylinderGeometry(0.175, 0.175, 0.06, 12), snoutMat, 0, -0.07, 0.54, Math.PI / 2, 0, 0);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.SphereGeometry(0.035, 6, 6), hoofMat, s * 0.065, -0.06, 0.57);
      // Expressive ears
      const ear = addM(headGrp, new THREE.ConeGeometry(isJuvenile ? 0.13 : 0.11, isJuvenile ? 0.3 : 0.25, 6), darkFur, s * 0.32, 0.28, -0.06, 0.35, 0, -s * 0.65);
      ear.scale.z = 0.45;
      // Curved ivory tusks via taperedTube
      const tuskPts = isJuvenile
        ? [[s * 0.14, -0.14, 0.34], [s * 0.22, -0.07, 0.43], [s * 0.24, 0.03, 0.44]]
        : [[s * 0.15, -0.14, 0.3], [s * 0.28, -0.03, 0.44], [s * 0.32, 0.16, 0.5], [s * 0.26, 0.3, 0.42]];
      const tuskGeo = taperedTube(THREE, tuskPts, isJuvenile ? 0.042 : 0.062, 12, 7, (t) => 1 - t * 0.84);
      addM(headGrp, tuskGeo, tuskMat);
    }
    makeEyePair(THREE, headGrp, 0.21, 0.12, 0.31, 0.062, isJuvenile ? 0xffb347 : 0xff5a2a, 0x18100d, 0x3b2418);

    // 4 cloven-hoofed legs
    const legs = [
      makeLeg(THREE, pivot, { x: -0.3, y: 0.56, z: 0.42, thighLen: 0.28, shinLen: 0.26, rTop: 0.16, rMid: 0.11, rFoot: 0.1, matUpper: furMat, matLower: darkFur, matFoot: hoofMat }),
      makeLeg(THREE, pivot, { x: 0.3, y: 0.56, z: 0.42, thighLen: 0.28, shinLen: 0.26, rTop: 0.16, rMid: 0.11, rFoot: 0.1, matUpper: furMat, matLower: darkFur, matFoot: hoofMat }),
      makeLeg(THREE, pivot, { x: -0.28, y: 0.56, z: -0.44, thighLen: 0.28, shinLen: 0.26, rTop: 0.16, rMid: 0.11, rFoot: 0.1, matUpper: furMat, matLower: darkFur, matFoot: hoofMat }),
      makeLeg(THREE, pivot, { x: 0.28, y: 0.56, z: -0.44, thighLen: 0.28, shinLen: 0.26, rTop: 0.16, rMid: 0.11, rFoot: 0.1, matUpper: furMat, matLower: darkFur, matFoot: hoofMat })
    ];

    // Curled tail + tuft
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.94, -0.78);
    const tailGeo = taperedTube(THREE, [[0, 0, 0], [0.06, 0.12, -0.16], [-0.04, 0.24, -0.22], [0.05, 0.3, -0.14]], 0.042, 12, 6, (t) => 1 - t * 0.5);
    addM(tailPiv, tailGeo, darkFur);
    addM(tailPiv, new THREE.SphereGeometry(0.065, 8, 6), darkFur, 0.05, 0.3, -0.14);

    g.scale.setScalar(def.scale || (isJuvenile ? 0.68 : 1.0));
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      const bob = Math.sin(elapsed * (isJuvenile ? 5.2 : 3.4)) * 0.035;
      pivot.position.y = bob + st.atkWave * 0.12;
      pivot.rotation.x = st.atkWave * -0.18 + st.hitWave * 0.18;
      headGrp.rotation.x = Math.sin(elapsed * 2.4) * 0.06 - st.atkWave * 0.38;
      tailPiv.rotation.y = Math.sin(elapsed * 7.0) * 0.28;
      legs.forEach((lg, i) => {
        lg.rotation.x = Math.sin(elapsed * 4.2 + i * 1.5) * 0.08 + (i < 2 ? -st.atkWave * 0.28 : st.atkWave * 0.2);
      });
    });
  }

  function buildWolf(THREE, def, isAlpha) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeFurTex(THREE, isAlpha ? 'fur_wolf_alpha' : 'fur_wolf_pack', isAlpha ? '#6a7c96' : '#7a8da8', '#3c4a60', '#dce8f8');
    const furMat = matStd(THREE, def.bodyColor || 0x6b7c93, { map: tex, roughness: 0.72 });
    const bellyMat = matStd(THREE, def.accentColor || 0xdce8f8, { roughness: 0.66 });
    const windMat = matGlow(THREE, isAlpha ? 0x72f5ff : 0xa5e6ff, isAlpha ? 0.65 : 0.35, { transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const clawMat = matStd(THREE, 0x1d232c, { roughness: 0.4 });

    // Lithe canine body
    const bodyGeo = latheBody(THREE, [
      [0.01, -0.85], [0.28, -0.72], [0.36, -0.3], [0.34, 0.08],
      [0.48, 0.44], [0.46, 0.68], [0.24, 0.82], [0.01, 0.86]
    ], 16);
    addM(pivot, bodyGeo, furMat, 0, 0.82, -0.05, Math.PI / 2, 0, 0, 0.88, 1.0, 1.06);

    // Lush chest mane ruff
    addM(pivot, new THREE.SphereGeometry(0.42, 12, 10), bellyMat, 0, 0.94, 0.48, 0, 0, 0, 0.95, 1.08, 0.88);
    if (isAlpha) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addM(pivot, new THREE.ConeGeometry(0.11, 0.38, 6), bellyMat, Math.cos(a) * 0.34, 1.05 + Math.sin(a) * 0.24, 0.46, -0.45, 0, -a + Math.PI / 2);
      }
    }

    // Neck & lupine head
    const neck = addM(pivot, new THREE.CylinderGeometry(0.21, 0.29, 0.5, 10), furMat, 0, 1.12, 0.56, 0.58, 0, 0);
    neck.castShadow = true;
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.28, 0.76);
    addM(headGrp, new THREE.SphereGeometry(0.28, 12, 10), furMat, 0, 0, 0, 0, 0, 0, 0.95, 0.92, 1.15);
    addM(headGrp, new THREE.ConeGeometry(0.15, 0.44, 10), furMat, 0, -0.05, 0.32, Math.PI * 0.52, 0, 0);
    addM(headGrp, new THREE.BoxGeometry(0.16, 0.06, 0.28), bellyMat, 0, -0.14, 0.26);
    addM(headGrp, new THREE.SphereGeometry(0.052, 8, 6), clawMat, 0, -0.03, 0.54);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.09, 0.32, 6), furMat, s * 0.17, 0.28, -0.04, -0.12, 0, -s * 0.24);
      addM(headGrp, new THREE.ConeGeometry(0.048, 0.22, 6), bellyMat, s * 0.17, 0.26, 0.0, -0.12, 0, -s * 0.24);
      // Fangs
      addM(headGrp, new THREE.ConeGeometry(0.022, 0.08, 5), bellyMat, s * 0.06, -0.11, 0.39, Math.PI, 0, 0);
    }
    makeEyePair(THREE, headGrp, 0.14, 0.08, 0.21, 0.048, isAlpha ? 0x5ef8ff : 0xffd24c, 0x0e1420, 0x3c4a60);

    if (isAlpha) {
      // Gale-crown crest
      addM(headGrp, new THREE.ConeGeometry(0.075, 0.28, 5), windMat, 0, 0.32, 0.06, -0.35, 0, 0);
    }

    // 4 canine legs
    const legs = [
      makeLeg(THREE, pivot, { x: -0.24, y: 0.72, z: 0.44, thighLen: 0.36, shinLen: 0.34, rTop: 0.13, rMid: 0.09, rFoot: 0.095, matUpper: furMat, matLower: bellyMat, matFoot: bellyMat, clawMat, clawCount: 3 }),
      makeLeg(THREE, pivot, { x: 0.24, y: 0.72, z: 0.44, thighLen: 0.36, shinLen: 0.34, rTop: 0.13, rMid: 0.09, rFoot: 0.095, matUpper: furMat, matLower: bellyMat, matFoot: bellyMat, clawMat, clawCount: 3 }),
      makeLeg(THREE, pivot, { x: -0.22, y: 0.72, z: -0.48, thighLen: 0.38, shinLen: 0.32, rTop: 0.14, rMid: 0.09, rFoot: 0.095, matUpper: furMat, matLower: bellyMat, matFoot: bellyMat, clawMat, clawCount: 3 }),
      makeLeg(THREE, pivot, { x: 0.22, y: 0.72, z: -0.48, thighLen: 0.38, shinLen: 0.32, rTop: 0.14, rMid: 0.09, rFoot: 0.095, matUpper: furMat, matLower: bellyMat, matFoot: bellyMat, clawMat, clawCount: 3 })
    ];

    // Bushy swept wolf tail
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.9, -0.78);
    const tailGeo = taperedTube(THREE, [[0, 0, 0], [0, 0.14, -0.32], [0, 0.38, -0.58], [0, 0.56, -0.78]], 0.14, 14, 8, (t) => 0.45 + Math.sin(t * Math.PI) * 0.75);
    addM(tailPiv, tailGeo, furMat);
    addM(tailPiv, new THREE.SphereGeometry(0.11, 8, 8), bellyMat, 0, 0.56, -0.78);

    let galeRing = null;
    if (isAlpha) {
      galeRing = addM(pivot, new THREE.TorusGeometry(0.95, 0.032, 6, 28), windMat, 0, 0.92, 0.05, Math.PI * 0.42, 0.18, 0);
    }

    g.scale.setScalar(def.scale || (isAlpha ? 1.12 : 0.84));
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 3.0) * 0.03 + st.atkWave * 0.16;
      pivot.rotation.x = st.atkWave * -0.2 + st.hitWave * 0.18;
      headGrp.rotation.x = Math.sin(elapsed * 2.2) * 0.06 + st.atkWave * 0.24;
      tailPiv.rotation.y = Math.sin(elapsed * 4.4) * 0.22;
      tailPiv.rotation.x = Math.sin(elapsed * 2.6) * 0.08;
      if (galeRing) galeRing.rotation.z += dt * 2.2;
      legs.forEach((lg, i) => {
        lg.rotation.x = (i < 2 ? -st.atkWave * 0.35 : st.atkWave * 0.25);
      });
    });
  }

  function buildBear(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const furMat = matStd(THREE, def.bodyColor || 0x5a4636, { roughness: 0.84 });
    const rockTex = makeRockTex(THREE, 'rock_moss_bear', '#696e68', '#3c423c', '#d49a4c', true);
    const rockMat = matStd(THREE, 0x70746c, { map: rockTex, roughness: 0.9 });
    const amberMat = matGlow(THREE, def.accentColor || 0xd49a4c, 0.72, { roughness: 0.22 });
    const clawMat = matStd(THREE, 0x1a171c, { roughness: 0.35, metalness: 0.3 });

    // Massive upright-hunched boulder bear torso
    const torso = addM(pivot, new THREE.SphereGeometry(0.68, 14, 12), furMat, 0, 1.02, -0.04, 0, 0, 0, 1.12, 1.16, 0.95);
    addM(pivot, new THREE.SphereGeometry(0.46, 12, 10), matStd(THREE, 0x7e644c, { roughness: 0.78 }), 0, 0.96, 0.34, 0, 0, 0, 0.96, 1.05, 0.65);

    // Rocky dorsal armor plates & amber crystal spires
    addM(pivot, new THREE.DodecahedronGeometry(0.46, 0), rockMat, 0, 1.38, -0.34, 0.2, 0.3, 0, 1.25, 0.82, 0.95);
    addM(pivot, new THREE.OctahedronGeometry(0.22, 0), amberMat, 0, 1.66, -0.34, 0.25, 0, 0, 0.7, 1.45, 0.7);
    addM(pivot, new THREE.OctahedronGeometry(0.18, 0), amberMat, 0, 1.08, 0.62, 0, 0, 0, 0.8, 1.1, 0.55);

    // Bear head + thick muzzle + rounded ears
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.68, 0.28);
    addM(headGrp, new THREE.SphereGeometry(0.38, 14, 12), furMat, 0, 0, 0, 0, 0, 0, 1.08, 0.96, 1.02);
    addM(headGrp, new THREE.CylinderGeometry(0.16, 0.22, 0.26, 10), matStd(THREE, 0x8a6c52, { roughness: 0.72 }), 0, -0.08, 0.3, Math.PI / 2, 0, 0);
    addM(headGrp, new THREE.SphereGeometry(0.07, 8, 6), clawMat, 0, -0.03, 0.43);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.SphereGeometry(0.11, 8, 8), furMat, s * 0.29, 0.28, -0.04, 0, 0, 0, 1, 1, 0.55);
      addM(headGrp, new THREE.DodecahedronGeometry(0.28, 0), rockMat, s * 0.66, -0.18, -0.24, 0, s * 0.4, -s * 0.2);
      addM(headGrp, new THREE.OctahedronGeometry(0.14, 0), amberMat, s * 0.72, 0.08, -0.24, 0, 0, -s * 0.4, 0.7, 1.4, 0.7);
    }
    makeEyePair(THREE, headGrp, 0.16, 0.08, 0.32, 0.052, 0xffae34, 0x16100a, 0x423024);

    // Heavy rock-gauntlet arms with triple claws
    const arms = [];
    for (const s of [-1, 1]) {
      const armPiv = newGroup(THREE, pivot);
      armPiv.position.set(s * 0.68, 1.32, 0.12);
      addM(armPiv, new THREE.CylinderGeometry(0.22, 0.18, 0.58, 10), furMat, s * 0.06, -0.26, 0.06, -0.2, 0, s * 0.16);
      addM(armPiv, new THREE.DodecahedronGeometry(0.24, 0), rockMat, s * 0.14, -0.62, 0.18);
      for (let c = -1; c <= 1; c++) {
        addM(armPiv, new THREE.ConeGeometry(0.036, 0.2, 6), clawMat, s * 0.14 + c * 0.075, -0.78, 0.32, Math.PI * 0.65, 0, 0);
      }
      arms.push({ piv: armPiv, s });
    }

    // Stout legs
    makeLeg(THREE, pivot, { x: -0.34, y: 0.64, z: -0.02, thighLen: 0.32, shinLen: 0.3, rTop: 0.22, rMid: 0.18, rFoot: 0.19, matUpper: furMat, matLower: rockMat, matFoot: furMat, clawMat, clawCount: 3 });
    makeLeg(THREE, pivot, { x: 0.34, y: 0.64, z: -0.02, thighLen: 0.32, shinLen: 0.3, rTop: 0.22, rMid: 0.18, rFoot: 0.19, matUpper: furMat, matLower: rockMat, matFoot: furMat, clawMat, clawCount: 3 });

    torso.castShadow = true;
    g.scale.setScalar(def.scale || 1.32);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 2.2) * 0.035 + st.atkWave * 0.1;
      pivot.rotation.x = st.atkWave * 0.18 - st.hitWave * 0.16;
      headGrp.rotation.y = Math.sin(elapsed * 1.4) * 0.08;
      for (const a of arms) {
        a.piv.rotation.x = Math.sin(elapsed * 2.4 + a.s) * 0.1 - st.atkWave * 1.15;
      }
    });
  }

  function buildStag(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeFurTex(THREE, 'fur_stag_mist', '#a8845c', '#7a5c3d', '#9ef0e8', { spots: true });
    const furMat = matStd(THREE, def.bodyColor || 0xa8845c, { map: tex, roughness: 0.66 });
    const creamMat = matStd(THREE, 0xf2eadc, { roughness: 0.6 });
    const antlerMat = matGlow(THREE, def.accentColor || 0x9ef0e8, 0.55, { roughness: 0.22, metalness: 0.18 });
    const mistMat = matGlass(THREE, 0xb8fff8, 0.52, { emissiveIntensity: 0.45 });
    const hoofMat = matStd(THREE, 0x261f1c, { roughness: 0.45 });

    // Noble slender stag torso
    const bodyGeo = latheBody(THREE, [
      [0.01, -0.82], [0.28, -0.7], [0.36, -0.3], [0.34, 0.1],
      [0.44, 0.45], [0.4, 0.68], [0.22, 0.8], [0.01, 0.85]
    ], 16);
    addM(pivot, bodyGeo, furMat, 0, 0.94, -0.04, Math.PI / 2, 0, 0, 0.86, 1.0, 1.02);

    // Mist-ruff collar
    addM(pivot, new THREE.TorusGeometry(0.32, 0.09, 8, 20), mistMat, 0, 1.12, 0.52, Math.PI * 0.35, 0, 0);

    // Tall graceful neck & head
    const headPivot = newGroup(THREE, pivot);
    headPivot.position.set(0, 1.18, 0.58);
    addM(headPivot, new THREE.CylinderGeometry(0.15, 0.23, 0.66, 10), furMat, 0, 0.26, 0.08, 0.32, 0, 0);
    addM(headPivot, new THREE.SphereGeometry(0.22, 12, 10), furMat, 0, 0.6, 0.22, 0, 0, 0, 0.88, 0.9, 1.18);
    addM(headPivot, new THREE.CylinderGeometry(0.085, 0.14, 0.34, 10), furMat, 0, 0.54, 0.44, Math.PI * 0.54, 0, 0);
    addM(headPivot, new THREE.SphereGeometry(0.045, 8, 6), hoofMat, 0, 0.54, 0.61);
    makeEyePair(THREE, headPivot, 0.13, 0.64, 0.36, 0.042, 0x8efeff, 0x0e2830, null);

    // Grand multi-tined crystalline antlers + hovering spirit orbs
    const orbs = [];
    for (const s of [-1, 1]) {
      addM(headPivot, new THREE.ConeGeometry(0.065, 0.26, 6), furMat, s * 0.18, 0.72, 0.12, -0.1, 0, -s * 0.65);
      const mainBeam = taperedTube(THREE, [
        [s * 0.08, 0.76, 0.18],
        [s * 0.26, 0.98, 0.08],
        [s * 0.42, 1.24, 0.06],
        [s * 0.38, 1.46, 0.18]
      ], 0.04, 14, 6, (t) => 1 - t * 0.68);
      const tineA = taperedTube(THREE, [
        [s * 0.26, 0.98, 0.08],
        [s * 0.34, 1.14, 0.28]
      ], 0.028, 8, 5, (t) => 1 - t * 0.7);
      const tineB = taperedTube(THREE, [
        [s * 0.42, 1.24, 0.06],
        [s * 0.56, 1.36, -0.06]
      ], 0.025, 8, 5, (t) => 1 - t * 0.72);
      addM(headPivot, mainBeam, antlerMat);
      addM(headPivot, tineA, antlerMat);
      addM(headPivot, tineB, antlerMat);

      const orb = addM(headPivot, new THREE.OctahedronGeometry(0.085, 0), mistMat, s * 0.48, 1.34, 0.24);
      orbs.push({ orb, s });
    }

    // Slender hoofed legs
    const legs = [
      makeLeg(THREE, pivot, { x: -0.22, y: 0.84, z: 0.44, thighLen: 0.42, shinLen: 0.42, rTop: 0.11, rMid: 0.075, rFoot: 0.07, matUpper: furMat, matLower: creamMat, matFoot: hoofMat }),
      makeLeg(THREE, pivot, { x: 0.22, y: 0.84, z: 0.44, thighLen: 0.42, shinLen: 0.42, rTop: 0.11, rMid: 0.075, rFoot: 0.07, matUpper: furMat, matLower: creamMat, matFoot: hoofMat }),
      makeLeg(THREE, pivot, { x: -0.2, y: 0.84, z: -0.46, thighLen: 0.44, shinLen: 0.4, rTop: 0.12, rMid: 0.075, rFoot: 0.07, matUpper: furMat, matLower: creamMat, matFoot: hoofMat }),
      makeLeg(THREE, pivot, { x: 0.2, y: 0.84, z: -0.46, thighLen: 0.44, shinLen: 0.4, rTop: 0.12, rMid: 0.075, rFoot: 0.07, matUpper: furMat, matLower: creamMat, matFoot: hoofMat })
    ];

    addM(pivot, new THREE.ConeGeometry(0.09, 0.24, 6), creamMat, 0, 1.04, -0.82, -0.9, 0, 0);

    g.scale.setScalar(def.scale || 1.16);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 2.4) * 0.03 + st.atkWave * 0.15;
      headPivot.rotation.x = Math.sin(elapsed * 1.8) * 0.05 + st.atkWave * 0.34 - st.hitWave * 0.22;
      for (const o of orbs) {
        o.orb.rotation.y += dt * 2.4 * o.s;
        o.orb.position.y = 1.34 + Math.sin(elapsed * 3.5 + o.s) * 0.06;
      }
      legs.forEach((lg, i) => {
        lg.rotation.x = i < 2 ? -st.atkWave * 0.3 : st.atkWave * 0.18;
      });
    });
  }

  function buildForestImp(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.42;

    const cloakMat = matStd(THREE, def.bodyColor || 0x5c4785, { roughness: 0.65 });
    const leafMat = matStd(THREE, 0x4b8f4e, { roughness: 0.6, side: THREE.DoubleSide });
    const lanternMat = matGlow(THREE, def.accentColor || 0xffd25a, 0.9);
    const faceTex = makeFaceTex(THREE, 'face_imp_forest', '#5c4785', '#ffd25a', 'imp');
    const faceMat = matStd(THREE, 0xffffff, { map: faceTex, roughness: 0.5, emissive: 0x5c4785, emissiveIntensity: 0.18 });
    const wingMat = matGlass(THREE, 0xc8ffb0, 0.58, { emissiveIntensity: 0.36 });

    // Tattered leaf cloak
    addM(pivot, latheBody(THREE, [[0.42, 0.08], [0.34, 0.42], [0.22, 0.88], [0.06, 1.0]], 12), cloakMat, 0, 0.05, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addM(pivot, new THREE.ConeGeometry(0.14, 0.34, 5), leafMat, Math.cos(a) * 0.3, 0.82, Math.sin(a) * 0.3, Math.PI * 0.72, -a, 0);
    }

    // Head + acorn-cap hood + imp horns
    const head = addM(pivot, new THREE.SphereGeometry(0.3, 14, 12), faceMat, 0, 1.18, 0.04);
    head.rotation.y = -Math.PI / 2;
    addM(pivot, new THREE.SphereGeometry(0.33, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), matStd(THREE, 0x6b4426, { roughness: 0.75 }), 0, 1.24, 0.02, -0.18, 0, 0);
    addM(pivot, new THREE.CylinderGeometry(0.03, 0.05, 0.16, 6), matStd(THREE, 0x5c3a1e), 0, 1.6, -0.04, -0.2, 0, 0);
    for (const s of [-1, 1]) {
      const hornGeo = taperedTube(THREE, [[s * 0.16, 1.38, 0.08], [s * 0.28, 1.58, 0.14], [s * 0.22, 1.72, 0.02]], 0.05, 8, 6, (t) => 1 - t * 0.8);
      addM(pivot, hornGeo, lanternMat);
      addM(pivot, new THREE.ConeGeometry(0.065, 0.24, 5), cloakMat, s * 0.32, 1.16, 0, 0, 0, -s * 1.15);
    }

    // Moth wings
    const wingPivs = [];
    for (const s of [-1, 1]) {
      const wp = newGroup(THREE, pivot);
      wp.position.set(s * 0.18, 0.86, -0.22);
      addM(wp, new THREE.SphereGeometry(0.34, 10, 8), wingMat, s * 0.34, 0.12, -0.06, 0.2, -s * 0.35, 0, 1.15, 0.08, 0.65);
      addM(wp, new THREE.SphereGeometry(0.24, 8, 6), wingMat, s * 0.26, -0.14, -0.08, 0.2, -s * 0.3, 0, 1.0, 0.08, 0.6);
      wingPivs.push({ wp, s });
    }

    // Twig staff with glowing acorn lantern
    const wandPiv = newGroup(THREE, pivot);
    wandPiv.position.set(0.38, 0.76, 0.22);
    addM(wandPiv, new THREE.CylinderGeometry(0.022, 0.03, 0.92, 6), matStd(THREE, 0x6b4426), 0, 0.1, 0.12, 0.45, 0, 0);
    addM(wandPiv, new THREE.OctahedronGeometry(0.11, 0), lanternMat, 0, 0.48, 0.36);

    makeGroundRing(THREE, g, 0.42, 0.56, 0xffd25a, 0.45);
    g.scale.setScalar(def.scale || 0.82);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = 0.42 + Math.sin(elapsed * 3.4) * 0.12;
      pivot.rotation.x = st.atkWave * 0.28 - st.hitWave * 0.24;
      wandPiv.rotation.x = Math.sin(elapsed * 3.2) * 0.15 + st.atkWave * 0.9;
      for (const w of wingPivs) {
        w.wp.rotation.y = w.s * Math.sin(elapsed * 12.0) * 0.42;
      }
    });
  }

  function buildMistWisp(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.48;

    const mistMat = matGlass(THREE, def.bodyColor || 0x3b8a9c, 0.72, { emissiveIntensity: 0.48 });
    const coreMat = matGlow(THREE, def.accentColor || 0x9ef8ff, 1.0);
    const maskMat = matStd(THREE, 0xf2fbff, { roughness: 0.28, emissive: 0x9ef8ff, emissiveIntensity: 0.25 });

    // Teardrop spirit body + inner glowing heart
    const bodyGeo = latheBody(THREE, [
      [0.01, 0.0], [0.16, 0.18], [0.42, 0.52], [0.46, 0.85],
      [0.34, 1.15], [0.14, 1.38], [0.01, 1.52]
    ], 16);
    addM(pivot, bodyGeo, mistMat);
    const core = addM(pivot, new THREE.OctahedronGeometry(0.22, 0), coreMat, 0, 0.76, 0);

    // Porcelain spirit mask facing +Z
    const mask = addM(pivot, new THREE.SphereGeometry(0.24, 12, 10), maskMat, 0, 0.9, 0.26, 0, 0, 0, 0.95, 1.12, 0.55);
    mask.castShadow = true;
    makeEyePair(THREE, pivot, 0.085, 0.92, 0.36, 0.038, 0x3b8a9c, 0x062028, null);

    // Flowing curled mist ribbons & orbiting dew motes
    const ribbonL = addM(pivot, taperedTube(THREE, [[-0.36, 0.82, 0], [-0.58, 0.58, -0.18], [-0.42, 0.24, -0.32]], 0.06, 12, 6, (t) => 1 - t * 0.75), coreMat);
    const ribbonR = addM(pivot, taperedTube(THREE, [[0.36, 0.82, 0], [0.58, 0.58, -0.18], [0.42, 0.24, -0.32]], 0.06, 12, 6, (t) => 1 - t * 0.75), coreMat);
    const orbit = newGroup(THREE, pivot);
    orbit.position.y = 0.78;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      addM(orbit, new THREE.SphereGeometry(0.065, 8, 8), coreMat, Math.cos(a) * 0.62, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.62);
    }

    makeGroundRing(THREE, g, 0.42, 0.56, 0x9ef8ff, 0.45);
    g.scale.setScalar(def.scale || 0.78);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = 0.48 + Math.sin(elapsed * 2.8) * 0.14;
      pivot.rotation.x = st.atkWave * 0.26 - st.hitWave * 0.22;
      core.rotation.y += dt * 2.2;
      orbit.rotation.y += dt * 1.8;
      ribbonL.rotation.z = Math.sin(elapsed * 3.0) * 0.12;
      ribbonR.rotation.z = -Math.sin(elapsed * 3.0) * 0.12;
    });
  }

  /* =========================================================================
   * 2. PEACH BLOSSOM VALLEY & CANDY CLAY WORLD
   * ========================================================================= */

  function buildPeachMountainApe(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeFurTex(THREE, 'fur_peach_ape', '#7c5442', '#4c3024', '#a87a62');
    const furMat = matStd(THREE, def.bodyColor || 0x7c5442, { map: tex, roughness: 0.76 });
    const skinMat = matStd(THREE, 0xe8bfa2, { roughness: 0.58 });
    const goldMat = matMetal(THREE, 0xffd56b, { emissive: 0x8a5b14, emissiveIntensity: 0.35 });
    const woodMat = matStd(THREE, 0x623b26, { roughness: 0.78 });

    // Sculpted ape torso + pale chest
    addM(pivot, latheBody(THREE, [[0.01, 0], [0.34, 0.1], [0.46, 0.45], [0.48, 0.72], [0.24, 0.92], [0.01, 0.96]], 16), furMat, 0, 0.54, 0, 0, 0, 0, 1.04, 1.0, 0.88);
    addM(pivot, new THREE.SphereGeometry(0.36, 12, 10), skinMat, 0, 0.96, 0.26, 0, 0, 0, 0.9, 1.06, 0.52);

    // Expressive macaque head + golden circlet + peach blossom crest
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.56, 0.12);
    addM(headGrp, new THREE.SphereGeometry(0.34, 14, 12), furMat, 0, 0, 0);
    addM(headGrp, new THREE.SphereGeometry(0.24, 12, 10), skinMat, 0, -0.06, 0.21, 0, 0, 0, 1.02, 0.88, 0.82);
    addM(headGrp, new THREE.SphereGeometry(0.045, 6, 6), matStd(THREE, 0x5c362a), 0, -0.04, 0.4);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.SphereGeometry(0.13, 8, 8), skinMat, s * 0.34, 0.02, -0.02, 0, 0, 0, 0.46, 1.0, 0.78);
    }
    makeEyePair(THREE, headGrp, 0.12, 0.06, 0.28, 0.052, 0xffd25a, 0x1c120d, 0x4c3024);

    // Golden headband & 5-petal peach flower
    addM(headGrp, new THREE.TorusGeometry(0.33, 0.038, 8, 22), goldMat, 0, 0.18, 0, Math.PI * 0.46, 0, 0);
    const bl = makeBlossom(THREE, def.accentColor || 0xffb3d4, 0xffe484, 0.72);
    bl.position.set(0, 0.24, 0.33);
    bl.rotation.x = Math.PI * 0.42;
    headGrp.add(bl);

    // Muscular arms; right hand grips a blooming peachwood staff/cudgel
    const armL = newGroup(THREE, pivot);
    armL.position.set(-0.5, 1.32, 0.06);
    addM(armL, new THREE.CylinderGeometry(0.12, 0.1, 0.72, 9), furMat, -0.06, -0.34, 0.1, -0.25, 0, -0.18);
    addM(armL, new THREE.SphereGeometry(0.13, 8, 8), skinMat, -0.14, -0.7, 0.2);

    const armR = newGroup(THREE, pivot);
    armR.position.set(0.5, 1.32, 0.06);
    addM(armR, new THREE.CylinderGeometry(0.12, 0.1, 0.72, 9), furMat, 0.06, -0.34, 0.14, -0.45, 0, 0.18);
    addM(armR, new THREE.SphereGeometry(0.13, 8, 8), skinMat, 0.14, -0.68, 0.28);
    const cudgel = newGroup(THREE, armR);
    cudgel.position.set(0.14, -0.68, 0.32);
    cudgel.rotation.x = 0.65;
    addM(cudgel, new THREE.CylinderGeometry(0.055, 0.042, 1.45, 8), woodMat, 0, 0.32, 0);
    addM(cudgel, new THREE.TorusGeometry(0.065, 0.02, 6, 12), goldMat, 0, 0.85, 0, Math.PI / 2, 0, 0);
    const tipFlower = makeBlossom(THREE, 0xff9ec4, 0xffe484, 0.55);
    tipFlower.position.set(0, 1.04, 0);
    cudgel.add(tipFlower);

    // Legs
    makeLeg(THREE, pivot, { x: -0.25, y: 0.58, z: -0.02, thighLen: 0.28, shinLen: 0.28, rTop: 0.15, rMid: 0.12, rFoot: 0.12, matUpper: furMat, matLower: furMat, matFoot: skinMat });
    makeLeg(THREE, pivot, { x: 0.25, y: 0.58, z: -0.02, thighLen: 0.28, shinLen: 0.28, rTop: 0.15, rMid: 0.12, rFoot: 0.12, matUpper: furMat, matLower: furMat, matFoot: skinMat });

    // S-curved prehensile tail
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.68, -0.38);
    addM(tailPiv, taperedTube(THREE, [[0, 0, 0], [0, 0.22, -0.36], [0.1, 0.62, -0.48], [0.02, 0.88, -0.28]], 0.065, 16, 7, (t) => 1 - t * 0.45), furMat);

    g.scale.setScalar(def.scale || 1.1);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = Math.abs(Math.sin(elapsed * 3.0)) * 0.06 + st.atkWave * 0.22;
      armL.rotation.x = Math.sin(elapsed * 3.2) * 0.2 - st.atkWave * 0.5;
      armR.rotation.x = -Math.sin(elapsed * 3.2) * 0.18 - st.atkWave * 1.25;
      headGrp.rotation.y = Math.sin(elapsed * 2.0) * 0.14;
      tailPiv.rotation.z = Math.sin(elapsed * 3.6) * 0.24;
    });
  }

  function buildPetalFox(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeFurTex(THREE, 'fur_petal_fox', '#c95e82', '#8f3052', '#ffe0ec');
    const coatMat = matStd(THREE, def.bodyColor || 0xc95e82, { map: tex, roughness: 0.62 });
    const creamMat = matStd(THREE, def.accentColor || 0xfff0c8, { roughness: 0.56 });
    const petalMat = matGlow(THREE, 0xffa8ce, 0.55, { side: THREE.DoubleSide });

    // Graceful fox body + fluffy chest ruff
    const bodyGeo = latheBody(THREE, [
      [0.01, -0.72], [0.22, -0.6], [0.3, -0.24], [0.28, 0.1],
      [0.36, 0.42], [0.32, 0.64], [0.18, 0.74], [0.01, 0.78]
    ], 16);
    addM(pivot, bodyGeo, coatMat, 0, 0.74, -0.04, Math.PI / 2, 0, 0, 0.88, 1.0, 1.0);
    addM(pivot, new THREE.SphereGeometry(0.32, 12, 10), creamMat, 0, 0.86, 0.44, 0, 0, 0, 0.92, 1.06, 0.78);

    // Pointed fox head + tall tufted ears + blossom hairpin
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.18, 0.62);
    addM(headGrp, new THREE.SphereGeometry(0.26, 12, 10), coatMat, 0, 0, 0, 0, 0, 0, 1.05, 0.92, 1.06);
    addM(headGrp, new THREE.ConeGeometry(0.14, 0.36, 10), creamMat, 0, -0.05, 0.28, Math.PI * 0.52, 0, 0);
    addM(headGrp, new THREE.SphereGeometry(0.04, 6, 6), matStd(THREE, 0x26141a), 0, -0.04, 0.46);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.1, 0.38, 6), coatMat, s * 0.18, 0.3, -0.04, -0.08, 0, -s * 0.28);
      addM(headGrp, new THREE.ConeGeometry(0.055, 0.24, 6), creamMat, s * 0.18, 0.28, 0.0, -0.08, 0, -s * 0.28);
    }
    const earBloom = makeBlossom(THREE, 0xffb3d4, 0xffe484, 0.52);
    earBloom.position.set(-0.22, 0.24, 0.06);
    earBloom.rotation.z = 0.5;
    headGrp.add(earBloom);
    makeEyePair(THREE, headGrp, 0.12, 0.05, 0.22, 0.044, 0xffd24c, 0x240c18, null);

    // 4 slender white-socked legs
    makeLeg(THREE, pivot, { x: -0.2, y: 0.64, z: 0.36, thighLen: 0.32, shinLen: 0.28, rTop: 0.1, rMid: 0.07, rFoot: 0.08, matUpper: coatMat, matLower: creamMat, matFoot: creamMat });
    makeLeg(THREE, pivot, { x: 0.2, y: 0.64, z: 0.36, thighLen: 0.32, shinLen: 0.28, rTop: 0.1, rMid: 0.07, rFoot: 0.08, matUpper: coatMat, matLower: creamMat, matFoot: creamMat });
    makeLeg(THREE, pivot, { x: -0.18, y: 0.64, z: -0.4, thighLen: 0.34, shinLen: 0.26, rTop: 0.11, rMid: 0.07, rFoot: 0.08, matUpper: coatMat, matLower: creamMat, matFoot: creamMat });
    makeLeg(THREE, pivot, { x: 0.18, y: 0.64, z: -0.4, thighLen: 0.34, shinLen: 0.26, rTop: 0.11, rMid: 0.07, rFoot: 0.08, matUpper: coatMat, matLower: creamMat, matFoot: creamMat });

    // Three lush curved tails with cream tips
    const tails = [];
    for (let t = -1; t <= 1; t++) {
      const tp = newGroup(THREE, pivot);
      tp.position.set(t * 0.08, 0.84, -0.66);
      const tGeo = taperedTube(THREE, [
        [0, 0, 0],
        [t * 0.22, 0.18, -0.34],
        [t * 0.42, 0.5, -0.62],
        [t * 0.38, 0.76, -0.78]
      ], 0.15, 16, 8, (u) => 0.4 + Math.sin(u * Math.PI) * 0.82);
      addM(tp, tGeo, coatMat);
      addM(tp, new THREE.SphereGeometry(0.11, 8, 8), creamMat, t * 0.38, 0.76, -0.78);
      tails.push({ tp, offset: t });
    }

    // Orbiting petals
    const petals = newGroup(THREE, pivot);
    petals.position.y = 1.05;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addM(petals, new THREE.CircleGeometry(0.08, 6), petalMat, Math.cos(a) * 0.95, Math.sin(a * 2) * 0.16, Math.sin(a) * 0.95, 0.4, a, 0);
    }

    g.scale.setScalar(def.scale || 1.0);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 2.8) * 0.03 + st.atkWave * 0.18;
      pivot.rotation.x = st.atkWave * -0.18 + st.hitWave * 0.18;
      headGrp.rotation.y = Math.sin(elapsed * 2.4) * 0.12;
      petals.rotation.y += dt * 1.4;
      for (const tl of tails) {
        tl.tp.rotation.y = tl.offset * 0.24 + Math.sin(elapsed * 3.8 + tl.offset) * 0.18;
        tl.tp.rotation.x = Math.sin(elapsed * 2.5 + tl.offset) * 0.08;
      }
    });
  }

  function buildWaterSpiritBase(THREE, def, theme) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.32;

    const isInk = theme === 'ink';
    const isStarry = theme === 'starry';
    const gownTex = isStarry
      ? makeImpastoTex(THREE, 'impasto_rhone_tex', '#173874', '#2e6de0', '#ffd24c', '#0d2252')
      : (isInk
        ? makeInkWashTex(THREE, 'water_ink_tex', '#2d6e66', '#163834', '#8fe8cc')
        : makeScaleTex(THREE, 'water_caustic_tex', '#2b8ab8', '#78ecff', '#d4fbff', 'armor'));

    const gownMat = matGlass(THREE, def.bodyColor || 0x2e8cb8, isStarry || isInk ? 0.9 : 0.8, {
      map: gownTex,
      emissiveIntensity: isStarry ? 0.34 : 0.26
    });
    const glowMat = matGlow(THREE, def.accentColor || 0x9ef8ff, 0.85, { transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    const faceTex = makeFaceTex(THREE, 'face_spirit_' + theme, isInk ? '#f4f7f2' : '#eaf9ff', isStarry ? '#ffd24c' : '#2e8cb8', 'spirit');
    const faceMat = matStd(THREE, 0xffffff, { map: faceTex, roughness: 0.38, emissive: def.accentColor || 0x9ef8ff, emissiveIntensity: 0.22 });

    // Sculpted flowing wave-gown
    const skirtGeo = latheBody(THREE, [
      [0.62, 0.0], [0.54, 0.28], [0.36, 0.62], [0.22, 0.96],
      [0.29, 1.24], [0.24, 1.44], [0.06, 1.5]
    ], 20);
    const skirt = addM(pivot, skirtGeo, gownMat);

    // Waist sash + Hanfu collar if ink
    addM(pivot, new THREE.TorusGeometry(0.24, 0.042, 8, 20), glowMat, 0, 1.0, 0, Math.PI / 2, 0, 0);

    // Serene head + hair bun + themed crown
    const head = addM(pivot, new THREE.SphereGeometry(0.25, 14, 12), faceMat, 0, 1.66, 0.02);
    head.rotation.y = -Math.PI / 2;
    const hairMat = matStd(THREE, isStarry ? 0x162a5c : (isInk ? 0x1d2524 : 0x1f6b8c), { roughness: 0.45 });
    addM(pivot, new THREE.SphereGeometry(0.265, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat, 0, 1.69, -0.01, -0.22, 0, 0);
    addM(pivot, new THREE.SphereGeometry(0.11, 10, 8), hairMat, 0, 1.94, -0.06);

    if (isStarry) {
      // Crescent moon + starry halo
      addM(pivot, new THREE.TorusGeometry(0.56, 0.032, 6, 26), glowMat, 0, 1.68, -0.18);
      addM(pivot, new THREE.TorusGeometry(0.18, 0.04, 8, 16, Math.PI * 1.3), glowMat, 0, 2.08, 0.06, 0, 0, 0.6);
    } else if (isInk) {
      // Jade hairpin + paper lantern
      addM(pivot, new THREE.CylinderGeometry(0.016, 0.016, 0.44, 6), glowMat, 0, 1.96, -0.06, 0, 0, Math.PI * 0.42);
      addM(pivot, new THREE.CylinderGeometry(0.11, 0.11, 0.24, 8), matGlow(THREE, 0xffd27a, 0.9), -0.46, 1.1, 0.28);
    } else {
      // Coral water-droplet tiara
      for (let i = -1; i <= 1; i++) {
        addM(pivot, new THREE.ConeGeometry(0.045, 0.18 - Math.abs(i) * 0.04, 6), glowMat, i * 0.12, 1.95, 0.08, 0.15, 0, -i * 0.2);
      }
    }

    // Flowing silk-water ribbons (飘带)
    const ribbons = [];
    for (const s of [-1, 1]) {
      const ribGeo = taperedTube(THREE, [
        [s * 0.26, 1.38, 0.04],
        [s * 0.56, 1.46, -0.12],
        [s * 0.66, 0.96, -0.22],
        [s * 0.44, 0.42, 0.18]
      ], 0.048, 16, 6, (t) => 1 - t * 0.55);
      ribbons.push({ m: addM(pivot, ribGeo, glowMat), s });
    }

    // Concentric spinning aura rings & orbiting motes
    const ringA = addM(pivot, new THREE.TorusGeometry(0.84, 0.035, 8, 28), glowMat, 0, 0.88, 0, Math.PI * 0.36, 0.2, 0);
    const ringB = addM(pivot, new THREE.TorusGeometry(0.7, 0.028, 8, 24), glowMat, 0, 1.02, 0, -Math.PI * 0.34, -0.2, 0);
    const orbit = newGroup(THREE, pivot);
    orbit.position.y = 0.92;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addM(orbit, new THREE.OctahedronGeometry(0.075, 0), glowMat, Math.cos(a) * 0.88, Math.sin(a * 2) * 0.14, Math.sin(a) * 0.88);
    }

    makeGroundRing(THREE, g, 0.62, 0.82, def.accentColor || 0x9ef8ff, 0.52);
    g.scale.setScalar(def.scale || 1.02);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = 0.32 + Math.sin(elapsed * 2.5) * 0.13 + st.atkWave * 0.15;
      pivot.rotation.x = st.atkWave * 0.22 - st.hitWave * 0.2;
      skirt.rotation.y += dt * 0.65;
      ringA.rotation.z += dt * 1.4;
      ringB.rotation.z -= dt * 1.7;
      orbit.rotation.y += dt * 1.5;
      for (const rb of ribbons) {
        rb.m.rotation.z = Math.sin(elapsed * 3.0 + rb.s) * 0.08;
      }
    });
  }

  function buildLotusKoiFiend(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.78;

    const koiTex = makeScaleTex(THREE, 'scales_koi_sanke', '#d94b5a', '#7c1c28', '#ffd56b', 'koi');
    const koiMat = matStd(THREE, def.bodyColor || 0xd94b5a, { map: koiTex, roughness: 0.28, metalness: 0.16 });
    const goldMat = matMetal(THREE, def.accentColor || 0xffd56b, { emissive: 0xb57c16, emissiveIntensity: 0.35 });
    const finMat = matGlass(THREE, 0xffa6bf, 0.76, { emissiveIntensity: 0.34 });

    // Sculpted Nishikigoi fish body facing +Z
    const bodyGeo = latheBody(THREE, [
      [0.01, -0.82], [0.11, -0.68], [0.24, -0.4], [0.42, -0.05],
      [0.46, 0.32], [0.38, 0.6], [0.22, 0.78], [0.01, 0.88]
    ], 18);
    addM(pivot, bodyGeo, koiMat, 0, 0, 0, Math.PI / 2, 0, 0, 0.8, 1.0, 1.06);

    // Rounded koi lips + eyes + curved golden dragon barbels
    addM(pivot, new THREE.TorusGeometry(0.11, 0.032, 6, 14), goldMat, 0, -0.04, 0.84);
    makeEyePair(THREE, pivot, 0.22, 0.12, 0.64, 0.068, 0xffe46b, 0x180a0c, null);
    for (const s of [-1, 1]) {
      const barbelGeo = taperedTube(THREE, [
        [s * 0.12, -0.04, 0.82],
        [s * 0.3, -0.1, 0.96],
        [s * 0.44, -0.22, 0.82],
        [s * 0.38, -0.34, 0.64]
      ], 0.022, 12, 6, (t) => 1 - t * 0.75);
      addM(pivot, barbelGeo, goldMat);
    }

    // Scalloped translucent dorsal fin
    for (let i = 0; i < 5; i++) {
      addM(pivot, new THREE.ConeGeometry(0.12, 0.38 - i * 0.03, 5), finMat, 0, 0.46 - i * 0.03, 0.24 - i * 0.18, -0.45, 0, 0, 0.25, 1.0, 1.0);
    }

    // Blooming lotus crown on forehead
    const lotus = makeBlossom(THREE, 0xff9ec4, 0xffe484, 0.92, 0.32);
    lotus.position.set(0, 0.42, 0.48);
    pivot.add(lotus);

    // Flowing multi-lobed veil tail
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0, -0.82);
    for (const s of [-1, 1]) {
      const lobe = addM(tailPiv, new THREE.SphereGeometry(0.32, 10, 8), finMat, s * 0.12, s * 0.08, -0.34, 0, s * 0.32, s * 0.35, 0.18, 0.85, 1.45);
      lobe.castShadow = false;
    }
    addM(tailPiv, new THREE.SphereGeometry(0.24, 10, 8), finMat, 0, -0.18, -0.3, -0.3, 0, 0, 0.16, 0.8, 1.25);

    // Fluttering pectoral fins
    const pecFins = [];
    for (const s of [-1, 1]) {
      const fp = newGroup(THREE, pivot);
      fp.position.set(s * 0.32, -0.14, 0.34);
      addM(fp, new THREE.SphereGeometry(0.26, 8, 6), finMat, s * 0.22, -0.04, -0.06, 0.2, -s * 0.3, -s * 0.2, 1.2, 0.12, 0.72);
      pecFins.push({ fp, s });
    }

    const ripple = makeGroundRing(THREE, g, 0.62, 0.86, 0xffa6c4, 0.55);
    g.scale.setScalar(def.scale || 1.14);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = 0.78 + Math.sin(elapsed * 2.6) * 0.12 + st.atkWave * 0.2;
      pivot.rotation.y = Math.sin(elapsed * 3.6) * 0.1;
      pivot.rotation.x = st.atkWave * 0.22 - st.hitWave * 0.2;
      tailPiv.rotation.y = Math.sin(elapsed * 6.5) * 0.44;
      for (const pf of pecFins) {
        pf.fp.rotation.z = pf.s * Math.sin(elapsed * 4.8) * 0.32;
      }
      ripple.scale.setScalar(1 + Math.sin(elapsed * 3.2) * 0.08);
    });
  }

  function buildSylvanSprite(THREE, def, isElder) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.45;

    const leafMat = matStd(THREE, def.bodyColor || 0x389c66, { roughness: 0.45 });
    const petalMat = matStd(THREE, def.accentColor || 0xffb8db, { emissiveIntensity: 0.35, roughness: 0.36, side: THREE.DoubleSide });
    const wingMat = matGlass(THREE, isElder ? 0xaef7d0 : 0xffcce6, 0.68, { emissiveIntensity: 0.45 });
    const faceTex = makeFaceTex(THREE, 'face_sylvan_' + (isElder ? 'elder' : 'sp'), '#fff0f6', '#389c66', 'spirit');
    const faceMat = matStd(THREE, 0xffffff, { map: faceTex, roughness: 0.4 });

    // Inverted 5-petal blossom skirt
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = addM(pivot, new THREE.SphereGeometry(0.24, 10, 8), petalMat, Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2, 0.35, -a, 0, 1.0, 1.5, 0.45);
      p.castShadow = true;
    }
    addM(pivot, new THREE.CylinderGeometry(0.14, 0.2, 0.42, 10), leafMat, 0, 0.72, 0);
    const head = addM(pivot, new THREE.SphereGeometry(0.24, 12, 10), faceMat, 0, 1.04, 0.02);
    head.rotation.y = -Math.PI / 2;

    // Blossom crown or antennae
    const crown = makeBlossom(THREE, 0xff9ec4, 0xffe484, isElder ? 0.85 : 0.65);
    crown.position.set(0, 1.3, 0);
    pivot.add(crown);

    const wingPivs = [];
    const pairs = isElder ? [0.88, 0.62] : [0.82];
    pairs.forEach((wy, idx) => {
      for (const s of [-1, 1]) {
        const wp = newGroup(THREE, pivot);
        wp.position.set(s * 0.14, wy, -0.18);
        addM(wp, new THREE.SphereGeometry(0.32 - idx * 0.08, 10, 8), wingMat, s * (0.34 - idx * 0.06), 0.1, -0.06, 0.2, -s * 0.35, 0, 1.2, 0.08, 0.75);
        wingPivs.push({ wp, s });
      }
    });

    // Floating stamen wand
    const wand = addM(pivot, new THREE.CylinderGeometry(0.018, 0.024, 0.88, 6), leafMat, 0.36, 0.72, 0.2, 0.35, 0, 0);
    addM(pivot, new THREE.OctahedronGeometry(0.09, 0), matGlow(THREE, 0xffe484, 0.9), 0.36, 1.12, 0.38);

    makeGroundRing(THREE, g, 0.4, 0.56, 0xffb8db, 0.48);
    g.scale.setScalar(def.scale || 0.88);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = 0.45 + Math.sin(elapsed * 3.0) * 0.12 + st.atkWave * 0.16;
      pivot.rotation.x = st.atkWave * 0.25 - st.hitWave * 0.22;
      crown.rotation.y += dt * 1.4;
      wand.rotation.x = 0.35 + st.atkWave * 0.7;
      for (const w of wingPivs) {
        w.wp.rotation.y = w.s * Math.sin(elapsed * 8.5) * 0.36;
      }
    });
  }

  /* =========================================================================
   * 3. DRAGON MASTERS WORLD
   * ========================================================================= */

  function buildPlainDrake(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeScaleTex(THREE, 'scales_drake', '#3b7a57', '#1e4530', '#f4c868');
    const bodyMat = matStd(THREE, def.bodyColor || 0x3b7a57, { map: tex, roughness: 0.48, metalness: 0.16 });
    const bellyMat = matStd(THREE, def.accentColor || 0xf4c868, { roughness: 0.42, emissiveIntensity: 0.18 });
    const hornMat = matStd(THREE, 0xf2dfaa, { roughness: 0.36 });

    // Sturdy reptilian torso + plated belly
    const bodyGeo = latheBody(THREE, [
      [0.01, -0.78], [0.24, -0.64], [0.42, -0.26], [0.44, 0.15],
      [0.46, 0.48], [0.34, 0.7], [0.18, 0.82], [0.01, 0.86]
    ], 16);
    addM(pivot, bodyGeo, bodyMat, 0, 0.68, -0.02, Math.PI / 2, 0, 0, 0.94, 1.0, 0.95);
    addM(pivot, new THREE.SphereGeometry(0.32, 12, 8), bellyMat, 0, 0.56, 0.12, 0, 0, 0, 0.9, 0.55, 1.85);

    // Neck & horned dragon head
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 0.94, 0.68);
    addM(headGrp, new THREE.CylinderGeometry(0.16, 0.24, 0.44, 10), bodyMat, 0, -0.08, -0.06, 0.55, 0, 0);
    addM(headGrp, new THREE.BoxGeometry(0.38, 0.28, 0.46), bodyMat, 0, 0.08, 0.16);
    addM(headGrp, new THREE.BoxGeometry(0.26, 0.16, 0.34), bodyMat, 0, 0.02, 0.46);
    addM(headGrp, new THREE.BoxGeometry(0.22, 0.07, 0.3), bellyMat, 0, -0.09, 0.42);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.065, 0.38, 7), hornMat, s * 0.14, 0.28, -0.04, -0.78, 0, -s * 0.2);
      addM(headGrp, new THREE.ConeGeometry(0.03, 0.1, 5), hornMat, s * 0.08, -0.05, 0.54, Math.PI, 0, 0);
      // Proto-wing buds
      addM(pivot, new THREE.ConeGeometry(0.16, 0.42, 4), bellyMat, s * 0.38, 0.98, 0.12, -0.4, s * 0.4, -s * 0.7, 0.3, 1.0, 1.0);
    }
    makeEyePair(THREE, headGrp, 0.16, 0.14, 0.34, 0.048, 0xffd24c, 0x1a0c06, 0x26543a);

    // Serrated dorsal ridge plates along back & tail
    for (let i = 0; i < 6; i++) {
      addM(pivot, new THREE.ConeGeometry(0.065, 0.2, 4), bellyMat, 0, 1.04 - i * 0.03, 0.42 - i * 0.2, -0.35, 0, 0);
    }

    // 4 clawed reptilian legs
    makeLeg(THREE, pivot, { x: -0.3, y: 0.56, z: 0.36, thighLen: 0.26, shinLen: 0.24, rTop: 0.15, rMid: 0.11, rFoot: 0.11, matUpper: bodyMat, matLower: bodyMat, matFoot: bellyMat, clawMat: hornMat, clawCount: 3 });
    makeLeg(THREE, pivot, { x: 0.3, y: 0.56, z: 0.36, thighLen: 0.26, shinLen: 0.24, rTop: 0.15, rMid: 0.11, rFoot: 0.11, matUpper: bodyMat, matLower: bodyMat, matFoot: bellyMat, clawMat: hornMat, clawCount: 3 });
    makeLeg(THREE, pivot, { x: -0.28, y: 0.56, z: -0.4, thighLen: 0.28, shinLen: 0.24, rTop: 0.16, rMid: 0.11, rFoot: 0.11, matUpper: bodyMat, matLower: bodyMat, matFoot: bellyMat, clawMat: hornMat, clawCount: 3 });
    makeLeg(THREE, pivot, { x: 0.28, y: 0.56, z: -0.4, thighLen: 0.28, shinLen: 0.24, rTop: 0.16, rMid: 0.11, rFoot: 0.11, matUpper: bodyMat, matLower: bodyMat, matFoot: bellyMat, clawMat: hornMat, clawCount: 3 });

    // Sweeping spiked tail
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.66, -0.74);
    addM(tailPiv, taperedTube(THREE, [[0, 0, 0], [0.06, 0.04, -0.36], [-0.04, 0.14, -0.74], [0, 0.24, -1.04]], 0.14, 16, 7, (t) => 1 - t * 0.78), bodyMat);
    addM(tailPiv, new THREE.ConeGeometry(0.08, 0.24, 5), bellyMat, 0, 0.28, -1.12, -Math.PI * 0.45, 0, 0);

    g.scale.setScalar(def.scale || 1.15);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 2.8) * 0.03 + st.atkWave * 0.15;
      headGrp.rotation.x = Math.sin(elapsed * 2.4) * 0.06 + st.atkWave * 0.34 - st.hitWave * 0.22;
      tailPiv.rotation.y = Math.sin(elapsed * 3.8) * 0.25;
    });
  }

  function buildWyvernStalker(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.44;

    const tex = makeScaleTex(THREE, 'scales_wyvern', '#6a4388', '#381e4f', '#ffb84d');
    const bodyMat = matStd(THREE, def.bodyColor || 0x6a4388, { map: tex, roughness: 0.44, metalness: 0.2 });
    const spineMat = matGlow(THREE, def.accentColor || 0xffb84d, 0.65);
    const membraneMat = matGlass(THREE, 0x9b5de5, 0.74, { emissiveIntensity: 0.34 });
    const boneMat = matStd(THREE, 0x452660, { roughness: 0.5 });

    // Aerodynamic hovering wyvern torso
    addM(pivot, latheBody(THREE, [[0.01, -0.68], [0.22, -0.5], [0.38, -0.1], [0.42, 0.32], [0.24, 0.62], [0.01, 0.7]], 16), bodyMat, 0, 0.96, 0, Math.PI * 0.36, 0, 0);

    // Sinuous neck + fierce horned head
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.38, 0.46);
    addM(headGrp, new THREE.CylinderGeometry(0.13, 0.2, 0.48, 10), bodyMat, 0, -0.12, -0.08, 0.42, 0, 0);
    addM(headGrp, new THREE.ConeGeometry(0.24, 0.56, 8), bodyMat, 0, 0.12, 0.16, Math.PI * 0.52, 0, 0);
    addM(headGrp, new THREE.BoxGeometry(0.18, 0.06, 0.32), spineMat, 0, 0.02, 0.22);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.055, 0.44, 6), spineMat, s * 0.12, 0.26, -0.1, -0.95, 0, -s * 0.22);
    }
    makeEyePair(THREE, headGrp, 0.12, 0.16, 0.2, 0.046, 0xffd24c, 0x1e0826, null);

    // Large articulated veined bat-dragon wings
    const wingL = makeMembraneWing(THREE, pivot, -1, { x: 0.32, y: 1.12, z: 0.08, span: 1.4, height: 0.86, boneMat, membraneMat, clawMat: spineMat });
    const wingR = makeMembraneWing(THREE, pivot, 1, { x: 0.32, y: 1.12, z: 0.08, span: 1.4, height: 0.86, boneMat, membraneMat, clawMat: spineMat });

    // Taloned hind legs tucked in flight
    for (const s of [-1, 1]) {
      makeLeg(THREE, pivot, { x: s * 0.22, y: 0.58, z: -0.06, thighLen: 0.24, shinLen: 0.24, rTop: 0.11, rMid: 0.075, rFoot: 0.08, matUpper: bodyMat, matLower: boneMat, matFoot: spineMat, clawMat: spineMat, clawCount: 3 });
    }

    // Whip tail with glowing barbed tail-blade
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.54, -0.42);
    addM(tailPiv, taperedTube(THREE, [[0, 0, 0], [0, -0.12, -0.38], [0, -0.04, -0.78], [0, 0.18, -1.08]], 0.11, 16, 7, (t) => 1 - t * 0.72), bodyMat);
    addM(tailPiv, new THREE.OctahedronGeometry(0.14, 0), spineMat, 0, 0.2, -1.14, 0, 0, 0, 0.45, 0.7, 1.5);

    makeGroundRing(THREE, g, 0.65, 0.85, 0xffb84d, 0.48);
    g.scale.setScalar(def.scale || 1.22);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = 0.44 + Math.sin(elapsed * 2.8) * 0.14 + st.atkWave * 0.18;
      pivot.rotation.x = st.atkWave * 0.24 - st.hitWave * 0.22;
      const flap = Math.sin(elapsed * 5.2) * 0.36;
      wingL.rotation.z = flap;
      wingR.rotation.z = -flap;
      tailPiv.rotation.y = Math.sin(elapsed * 4.0) * 0.28;
    });
  }

  /* =========================================================================
   * 4. VAN GOGH STARRY TOWN & QINGMING INK SCROLL
   * ========================================================================= */

  function buildCypressFieldStalker(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeImpastoTex(THREE, 'impasto_cypress_wolf', '#203854', '#16422c', '#f4c542', '#3568a8');
    const bodyMat = matStd(THREE, def.bodyColor || 0x2b4560, { map: tex, roughness: 0.62, emissiveIntensity: 0.2 });
    const cypressMat = matStd(THREE, 0x1b462c, { roughness: 0.72, emissive: 0x0e2a1a, emissiveIntensity: 0.2 });
    const starGoldMat = matGlow(THREE, def.accentColor || 0xf4c542, 0.85);

    // Lupine impasto body
    addM(pivot, latheBody(THREE, [[0.01, -0.78], [0.26, -0.66], [0.35, -0.25], [0.42, 0.38], [0.22, 0.76], [0.01, 0.82]], 16), bodyMat, 0, 0.78, -0.04, Math.PI / 2, 0, 0, 0.88, 1.0, 1.04);

    // Flame-shaped cypress tufts along spine & ruff
    for (let i = 0; i < 6; i++) {
      const h = 0.42 - i * 0.035;
      addM(pivot, new THREE.ConeGeometry(0.12, h, 7), cypressMat, 0, 1.24 - i * 0.03, 0.44 - i * 0.2, -0.32, 0, Math.sin(i) * 0.12);
    }

    // Head + star eyes
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.22, 0.7);
    addM(headGrp, new THREE.SphereGeometry(0.26, 12, 10), bodyMat, 0, 0, 0);
    addM(headGrp, new THREE.ConeGeometry(0.14, 0.4, 10), bodyMat, 0, -0.05, 0.28, Math.PI * 0.52, 0, 0);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.085, 0.32, 6), cypressMat, s * 0.16, 0.28, -0.04, -0.1, 0, -s * 0.22);
    }
    makeEyePair(THREE, headGrp, 0.13, 0.06, 0.21, 0.046, 0xffe45e, 0x162238, null);

    // Legs
    makeLeg(THREE, pivot, { x: -0.22, y: 0.68, z: 0.4, thighLen: 0.34, shinLen: 0.32, rTop: 0.12, rMid: 0.085, rFoot: 0.085, matUpper: bodyMat, matLower: cypressMat, matFoot: starGoldMat });
    makeLeg(THREE, pivot, { x: 0.22, y: 0.68, z: 0.4, thighLen: 0.34, shinLen: 0.32, rTop: 0.12, rMid: 0.085, rFoot: 0.085, matUpper: bodyMat, matLower: cypressMat, matFoot: starGoldMat });
    makeLeg(THREE, pivot, { x: -0.2, y: 0.68, z: -0.44, thighLen: 0.36, shinLen: 0.3, rTop: 0.13, rMid: 0.085, rFoot: 0.085, matUpper: bodyMat, matLower: cypressMat, matFoot: starGoldMat });
    makeLeg(THREE, pivot, { x: 0.2, y: 0.68, z: -0.44, thighLen: 0.36, shinLen: 0.3, rTop: 0.13, rMid: 0.085, rFoot: 0.085, matUpper: bodyMat, matLower: cypressMat, matFoot: starGoldMat });

    // Swirling cypress flame tail
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.86, -0.74);
    addM(tailPiv, taperedTube(THREE, [[0, 0, 0], [0.08, 0.2, -0.3], [-0.06, 0.48, -0.5], [0.04, 0.76, -0.62]], 0.14, 14, 7, (t) => 0.5 + Math.sin(t * Math.PI) * 0.7), cypressMat);

    // Orbiting starry wheat motes
    const orbit = newGroup(THREE, pivot);
    orbit.position.y = 1.05;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addM(orbit, new THREE.OctahedronGeometry(0.065, 0), starGoldMat, Math.cos(a) * 0.92, Math.sin(a * 2) * 0.15, Math.sin(a) * 0.92);
    }

    g.scale.setScalar(def.scale || 1.05);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 2.8) * 0.03 + st.atkWave * 0.18;
      pivot.rotation.x = st.atkWave * -0.18 + st.hitWave * 0.18;
      orbit.rotation.y += dt * 1.6;
      tailPiv.rotation.y = Math.sin(elapsed * 3.8) * 0.22;
    });
  }

  function buildSuburbInkFox(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeInkWashTex(THREE, 'fur_fox_ink_tex', '#e9efe8', '#222a28', '#52b89a');
    const bodyMat = matStd(THREE, 0xdce6df, { map: tex, roughness: 0.65 });
    const inkMat = matStd(THREE, 0x1e2524, { roughness: 0.72 });
    const jadeMat = matGlow(THREE, def.accentColor || 0x62d8b4, 0.7);
    const sealMat = matGlow(THREE, 0xe23d3d, 0.75);

    addM(pivot, latheBody(THREE, [[0.01, -0.72], [0.22, -0.6], [0.29, -0.24], [0.36, 0.42], [0.18, 0.74], [0.01, 0.78]], 16), bodyMat, 0, 0.74, -0.04, Math.PI / 2, 0, 0, 0.88, 1.0, 1.0);
    addM(pivot, new THREE.TorusGeometry(0.24, 0.045, 8, 18), jadeMat, 0, 0.96, 0.44, Math.PI * 0.35, 0, 0);

    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.18, 0.62);
    addM(headGrp, new THREE.SphereGeometry(0.25, 12, 10), bodyMat, 0, 0, 0);
    addM(headGrp, new THREE.ConeGeometry(0.13, 0.36, 10), bodyMat, 0, -0.05, 0.28, Math.PI * 0.52, 0, 0);
    addM(headGrp, new THREE.BoxGeometry(0.06, 0.06, 0.02), sealMat, 0, 0.14, 0.24);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.095, 0.38, 6), inkMat, s * 0.18, 0.3, -0.04, -0.08, 0, -s * 0.28);
    }
    makeEyePair(THREE, headGrp, 0.12, 0.05, 0.22, 0.044, 0x62d8b4, 0x101c1a, null);

    // Ink-dipped paws
    makeLeg(THREE, pivot, { x: -0.2, y: 0.64, z: 0.36, thighLen: 0.32, shinLen: 0.28, rTop: 0.1, rMid: 0.07, rFoot: 0.08, matUpper: bodyMat, matLower: inkMat, matFoot: inkMat });
    makeLeg(THREE, pivot, { x: 0.2, y: 0.64, z: 0.36, thighLen: 0.32, shinLen: 0.28, rTop: 0.1, rMid: 0.07, rFoot: 0.08, matUpper: bodyMat, matLower: inkMat, matFoot: inkMat });
    makeLeg(THREE, pivot, { x: -0.18, y: 0.64, z: -0.4, thighLen: 0.34, shinLen: 0.26, rTop: 0.11, rMid: 0.07, rFoot: 0.08, matUpper: bodyMat, matLower: inkMat, matFoot: inkMat });
    makeLeg(THREE, pivot, { x: 0.18, y: 0.64, z: -0.4, thighLen: 0.34, shinLen: 0.26, rTop: 0.11, rMid: 0.07, rFoot: 0.08, matUpper: bodyMat, matLower: inkMat, matFoot: inkMat });

    // Twin calligraphy-brush tails
    const tails = [];
    for (const s of [-1, 1]) {
      const tp = newGroup(THREE, pivot);
      tp.position.set(s * 0.08, 0.84, -0.66);
      const tGeo = taperedTube(THREE, [
        [0, 0, 0], [s * 0.24, 0.22, -0.34], [s * 0.36, 0.56, -0.6], [s * 0.28, 0.84, -0.74]
      ], 0.15, 16, 8, (u) => 0.4 + Math.sin(u * Math.PI) * 0.78);
      addM(tp, tGeo, bodyMat);
      addM(tp, new THREE.ConeGeometry(0.11, 0.26, 8), inkMat, s * 0.28, 0.9, -0.78, -0.45, 0, -s * 0.2);
      tails.push({ tp, s });
    }

    g.scale.setScalar(def.scale || 1.05);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 2.8) * 0.03 + st.atkWave * 0.18;
      pivot.rotation.x = st.atkWave * -0.18 + st.hitWave * 0.18;
      headGrp.rotation.y = Math.sin(elapsed * 2.1) * 0.14;
      for (const tl of tails) {
        tl.tp.rotation.y = tl.s * 0.2 + Math.sin(elapsed * 3.4 + tl.s) * 0.18;
      }
    });
  }

  /* =========================================================================
   * 5. ORIENTAL CYBERPUNK WORLD (BOTH BUILT FACING +Z)
   * ========================================================================= */

  function buildCyberInterceptor(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 1.18;

    const tex = makeTechTex(THREE, 'cyber_hull_cyan', '#325a8c', '#5b8ec4', '#00f5d4');
    const hullMat = matMetal(THREE, 0x3b689e, { map: tex, roughness: 0.34, metalness: 0.48, emissive: 0x1e4470, emissiveIntensity: 0.28 });
    const darkMat = matMetal(THREE, 0x1b2c44, { roughness: 0.36, metalness: 0.56, emissiveIntensity: 0.22 });
    const neonMat = matGlow(THREE, def.accentColor || 0x00f5d4, 1.05);
    const canopyMat = matGlass(THREE, 0x52fff0, 0.78, { emissiveIntensity: 0.68 });

    // Needle-nose stealth fuselage facing +Z
    addM(pivot, new THREE.ConeGeometry(0.32, 1.12, 6), hullMat, 0, 0.02, 0.76, Math.PI / 2, Math.PI / 6, 0, 1.15, 1.0, 0.68);
    addM(pivot, new THREE.BoxGeometry(0.68, 0.32, 1.18), hullMat, 0, 0.0, -0.1);
    addM(pivot, new THREE.SphereGeometry(0.28, 12, 10), canopyMat, 0, 0.18, 0.24, 0, 0, 0, 0.78, 0.62, 1.75);

    // Forward-swept twin delta wings + glowing cyan leading edges + underslung cannons
    for (const s of [-1, 1]) {
      const wing = addM(pivot, new THREE.BoxGeometry(1.12, 0.06, 0.68), hullMat, s * 0.78, -0.02, -0.14, 0, s * 0.34, -s * 0.06);
      wing.castShadow = true;
      addM(pivot, new THREE.BoxGeometry(1.12, 0.075, 0.08), neonMat, s * 0.78, -0.01, 0.16, 0, s * 0.34, -s * 0.06);
      // Twin tail stabilizers
      addM(pivot, new THREE.BoxGeometry(0.06, 0.44, 0.48), hullMat, s * 0.32, 0.24, -0.52, -0.25, 0, -s * 0.28);
      addM(pivot, new THREE.BoxGeometry(0.07, 0.38, 0.07), neonMat, s * 0.36, 0.26, -0.72, -0.25, 0, -s * 0.28);
      // Underslung plasma cannons facing +Z
      addM(pivot, new THREE.CylinderGeometry(0.042, 0.048, 0.68, 8), darkMat, s * 0.42, -0.16, 0.26, Math.PI / 2, 0, 0);
      addM(pivot, new THREE.SphereGeometry(0.05, 8, 8), neonMat, s * 0.42, -0.16, 0.62);
    }

    // Rear vector thrusters at -Z
    const exhaust = addM(pivot, new THREE.ConeGeometry(0.2, 0.56, 10), neonMat, 0, 0.0, -1.02, -Math.PI / 2, 0, 0);
    addM(pivot, new THREE.TorusGeometry(0.24, 0.04, 8, 18), darkMat, 0, 0.0, -0.72);

    makeGroundRing(THREE, g, 0.72, 0.92, 0x00f5d4, 0.48);
    g.scale.setScalar(def.scale || 1.15);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = 1.18 + Math.sin(elapsed * 3.4) * 0.12;
      pivot.rotation.z = Math.sin(elapsed * 2.2) * 0.08 + st.hitWave * 0.28;
      pivot.rotation.x = st.atkWave * 0.16;
      exhaust.scale.set(1, 0.85 + Math.sin(elapsed * 18) * 0.25 + st.atkWave * 0.5, 1);
    });
  }

  function buildCyberGunship(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 1.24;

    const tex = makeTechTex(THREE, 'cyber_hull_magenta', '#522c84', '#824dc4', '#ff3b9a');
    const hullMat = matMetal(THREE, 0x583288, { map: tex, roughness: 0.34, metalness: 0.46, emissive: 0x351b5c, emissiveIntensity: 0.3 });
    const darkMat = matMetal(THREE, 0x24163c, { roughness: 0.36, metalness: 0.56, emissiveIntensity: 0.22 });
    const neonMat = matGlow(THREE, def.accentColor || 0xff3b9a, 1.05);
    const visorMat = matGlow(THREE, 0x00f5d4, 0.9);

    // Armored multi-deck gunship hull facing +Z
    addM(pivot, new THREE.BoxGeometry(0.95, 0.52, 1.55), hullMat, 0, 0.04, 0.0);
    addM(pivot, new THREE.BoxGeometry(0.76, 0.28, 0.68), hullMat, 0, 0.36, 0.12);
    addM(pivot, new THREE.BoxGeometry(0.68, 0.16, 0.48), visorMat, 0, 0.32, 0.54);
    addM(pivot, new THREE.ConeGeometry(0.38, 0.56, 4), hullMat, 0, 0.0, 1.04, Math.PI / 2, Math.PI / 4, 0, 1.15, 1.0, 0.62);

    // Twin outrigger ducted VTOL thruster pods
    const rotors = [];
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.BoxGeometry(0.45, 0.12, 0.45), darkMat, s * 0.68, 0.08, -0.05);
      addM(pivot, new THREE.TorusGeometry(0.32, 0.07, 8, 18), hullMat, s * 1.06, 0.08, -0.05, Math.PI / 2, 0, 0);
      addM(pivot, new THREE.TorusGeometry(0.32, 0.03, 6, 18), neonMat, s * 1.06, 0.14, -0.05, Math.PI / 2, 0, 0);
      const rotor = addM(pivot, new THREE.BoxGeometry(0.52, 0.03, 0.1), visorMat, s * 1.06, 0.08, -0.05);
      rotors.push(rotor);

      // Heavy laser cannons facing +Z
      addM(pivot, new THREE.CylinderGeometry(0.065, 0.08, 0.85, 8), darkMat, s * 0.55, -0.22, 0.45, Math.PI / 2, 0, 0);
      addM(pivot, new THREE.SphereGeometry(0.075, 8, 8), neonMat, s * 0.55, -0.22, 0.9);
    }

    // Rotating top holo-radar dish
    const radar = newGroup(THREE, pivot);
    radar.position.set(0, 0.6, -0.22);
    addM(radar, new THREE.CylinderGeometry(0.04, 0.06, 0.2, 6), darkMat, 0, 0, 0);
    addM(radar, new THREE.BoxGeometry(0.52, 0.14, 0.06), neonMat, 0, 0.12, 0);

    // Rear thrusters at -Z
    addM(pivot, new THREE.CylinderGeometry(0.22, 0.28, 0.42, 10), neonMat, 0, 0.04, -0.92, Math.PI / 2, 0, 0);

    makeGroundRing(THREE, g, 0.85, 1.08, 0xff3b9a, 0.52);
    g.scale.setScalar(def.scale || 1.25);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = 1.24 + Math.sin(elapsed * 2.4) * 0.11;
      pivot.rotation.x = st.atkWave * 0.16 - st.hitWave * 0.18;
      radar.rotation.y += dt * 2.8;
      for (const r of rotors) r.rotation.y += dt * 16.0;
    });
  }

  /* =========================================================================
   * 6. EGYPT GIZA & MARS RED ROCK FRONTIER
   * ========================================================================= */

  function buildScorpion(THREE, def, isMartian) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = isMartian
      ? makeRockTex(THREE, 'rock_mars_crawler', '#8f3320', '#3d150c', '#ff9248', false)
      : makeSandGlyphTex(THREE, 'sand_scorpion_tex');
    const shellMat = matStd(THREE, def.bodyColor || (isMartian ? 0x8f3320 : 0x9c7238), {
      map: tex,
      roughness: isMartian ? 0.52 : 0.4,
      metalness: isMartian ? 0.35 : 0.45
    });
    const accMat = matGlow(THREE, def.accentColor || (isMartian ? 0xff9248 : 0xffd060), 0.72, { metalness: 0.35 });
    const darkMat = matStd(THREE, isMartian ? 0x3b1812 : 0x5c3e18, { roughness: 0.6 });

    // Segmented armored thorax & abdomen plates facing +Z
    addM(pivot, new THREE.SphereGeometry(0.46, 12, 10), shellMat, 0, 0.44, 0.16, 0, 0, 0, 1.25, 0.56, 1.15);
    for (let i = 0; i < 4; i++) {
      addM(pivot, new THREE.SphereGeometry(0.36 - i * 0.04, 10, 8), shellMat, 0, 0.44 - i * 0.015, -0.24 - i * 0.2, 0, 0, 0, 1.15, 0.52, 0.72);
    }
    if (!isMartian) {
      addM(pivot, new THREE.OctahedronGeometry(0.14, 0), matGlow(THREE, 0x52e8ff, 0.9), 0, 0.66, 0.18, 0, 0, 0, 1.1, 0.45, 1.3);
    }
    makeEyePair(THREE, pivot, 0.14, 0.5, 0.64, 0.046, isMartian ? 0xff7038 : 0x52e8ff, 0x160a08, null);

    // Twin heavy articulated pincer arms
    const pincers = [];
    for (const s of [-1, 1]) {
      const pp = newGroup(THREE, pivot);
      pp.position.set(s * 0.48, 0.42, 0.48);
      addM(pp, new THREE.CylinderGeometry(0.085, 0.075, 0.48, 8), shellMat, s * 0.14, 0, 0.2, Math.PI * 0.48, 0, -s * 0.45);
      addM(pp, new THREE.SphereGeometry(0.18, 10, 8), shellMat, s * 0.22, 0.02, 0.52, 0, 0, 0, 0.9, 0.7, 1.35);
      addM(pp, new THREE.ConeGeometry(0.075, 0.28, 6), accMat, s * 0.15, 0.02, 0.78, Math.PI * 0.5, -s * 0.28, 0);
      addM(pp, new THREE.ConeGeometry(0.065, 0.24, 6), accMat, s * 0.3, 0.02, 0.76, Math.PI * 0.5, s * 0.28, 0);
      pincers.push({ pp, s });
    }

    // Jointed arachnid legs
    const legPairs = isMartian ? 3 : 4;
    const legs = [];
    for (let i = 0; i < legPairs; i++) {
      const lz = 0.28 - i * 0.25;
      for (const s of [-1, 1]) {
        const lp = newGroup(THREE, pivot);
        lp.position.set(s * 0.44, 0.38, lz);
        addM(lp, new THREE.CylinderGeometry(0.048, 0.04, 0.42, 7), shellMat, s * 0.2, 0.08, 0, 0, 0, -s * 1.15);
        addM(lp, new THREE.CylinderGeometry(0.04, 0.022, 0.46, 7), darkMat, s * 0.4, -0.16, 0, 0, 0, s * 0.2);
        legs.push({ lp, s, i });
      }
    }

    // Arching 6-segment tail curving overhead to venomous stinger
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.44, -0.82);
    const tailCurve = [
      [0, 0, 0], [0, 0.32, -0.28], [0, 0.82, -0.2],
      [0, 1.12, 0.16], [0, 1.04, 0.52]
    ];
    addM(tailPiv, taperedTube(THREE, tailCurve, 0.12, 18, 8, (t) => 1 - t * 0.42), shellMat);
    for (let k = 1; k < tailCurve.length; k++) {
      addM(tailPiv, new THREE.TorusGeometry(0.11 - k * 0.01, 0.025, 6, 12), accMat, tailCurve[k][0], tailCurve[k][1], tailCurve[k][2], Math.PI * 0.3, 0, 0);
    }
    addM(tailPiv, new THREE.SphereGeometry(0.13, 10, 8), accMat, 0, 1.02, 0.58);
    addM(tailPiv, new THREE.ConeGeometry(0.055, 0.28, 8), accMat, 0, 0.94, 0.78, Math.PI * 0.65, 0, 0);

    g.scale.setScalar(def.scale || 1.1);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 3.2) * 0.025;
      tailPiv.rotation.x = Math.sin(elapsed * 2.6) * 0.08 + st.atkWave * 0.62 - st.hitWave * 0.25;
      for (const pc of pincers) {
        pc.pp.rotation.y = pc.s * (Math.sin(elapsed * 3.5) * 0.1 + st.atkWave * 0.35);
      }
      for (const lg of legs) {
        lg.lp.rotation.z = lg.s * Math.sin(elapsed * 6.0 + lg.i * 1.1) * 0.08;
      }
    });
  }

  function buildGolem(THREE, def, isMagma) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = isMagma
      ? makeRockTex(THREE, 'rock_magma_golem', '#5b2820', '#2a120e', '#ff6422', false)
      : makeSandGlyphTex(THREE, 'sand_golem_tex');
    const rockMat = matStd(THREE, isMagma ? 0x763426 : (def.bodyColor || 0xa4804a), {
      map: tex,
      roughness: isMagma ? 0.74 : 0.66,
      emissiveIntensity: isMagma ? 0.22 : 0.12
    });
    const coreMat = matGlow(THREE, def.accentColor || (isMagma ? 0xff4518 : 0x62e2ff), 1.05);
    const trimMat = isMagma ? rockMat : matMetal(THREE, 0xe8c45a, { emissiveIntensity: 0.22 });

    // Glowing inner core + sculpted stone armor shell
    const core = addM(pivot, new THREE.OctahedronGeometry(0.36, 0), coreMat, 0, 1.24, 0.14);
    addM(pivot, new THREE.CylinderGeometry(0.56, 0.36, 0.86, 6), rockMat, 0, 1.24, 0);
    addM(pivot, new THREE.CylinderGeometry(0.38, 0.3, 0.36, 6), rockMat, 0, 0.7, 0);
    if (!isMagma) {
      addM(pivot, new THREE.TorusGeometry(0.36, 0.055, 6, 16), trimMat, 0, 0.82, 0, Math.PI / 2, 0, 0);
    }

    // Head: Nemes Pharaoh headdress (Giza) or horned volcanic crag (Mars)
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.88, 0.06);
    addM(headGrp, new THREE.DodecahedronGeometry(0.28, 0), rockMat, 0, 0, 0);
    if (isMagma) {
      for (const s of [-1, 1]) {
        addM(headGrp, new THREE.ConeGeometry(0.09, 0.42, 6), rockMat, s * 0.22, 0.24, -0.02, -0.2, 0, -s * 0.42);
        addM(headGrp, new THREE.ConeGeometry(0.05, 0.22, 5), coreMat, s * 0.24, 0.26, 0.04, -0.2, 0, -s * 0.42);
      }
    } else {
      addM(headGrp, new THREE.CylinderGeometry(0.34, 0.42, 0.44, 6, 1, false, Math.PI * 0.25, Math.PI * 1.5), trimMat, 0, -0.04, -0.04);
      addM(headGrp, new THREE.ConeGeometry(0.08, 0.24, 4), coreMat, 0, 0.28, 0.22);
    }
    makeEyePair(THREE, headGrp, 0.12, 0.04, 0.24, 0.046, isMagma ? 0xff7b29 : 0x62e2ff, isMagma ? 0xffe484 : 0xffffff, null);

    // Floating boulder pauldrons + heavy monolith arms
    const arms = [];
    for (const s of [-1, 1]) {
      const armPiv = newGroup(THREE, pivot);
      armPiv.position.set(s * 0.72, 1.48, 0.04);
      addM(armPiv, new THREE.DodecahedronGeometry(0.28, 0), rockMat, s * 0.04, 0.08, 0);
      addM(armPiv, new THREE.OctahedronGeometry(0.11, 0), coreMat, s * 0.02, -0.22, 0);
      addM(armPiv, new THREE.BoxGeometry(0.32, 0.62, 0.32), rockMat, s * 0.08, -0.58, 0.1);
      addM(armPiv, new THREE.OctahedronGeometry(0.09, 0), coreMat, s * 0.08, -0.58, 0.27);
      arms.push({ armPiv, s });
    }

    // Pillar legs
    makeLeg(THREE, pivot, { x: -0.28, y: 0.62, z: 0, thighLen: 0.28, shinLen: 0.28, rTop: 0.19, rMid: 0.17, rFoot: 0.18, matUpper: rockMat, matLower: rockMat, matFoot: trimMat });
    makeLeg(THREE, pivot, { x: 0.28, y: 0.62, z: 0, thighLen: 0.28, shinLen: 0.28, rTop: 0.19, rMid: 0.17, rFoot: 0.18, matUpper: rockMat, matLower: rockMat, matFoot: trimMat });

    // Orbiting rock/ember fragments
    const orbit = newGroup(THREE, pivot);
    orbit.position.y = 1.25;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addM(orbit, new THREE.DodecahedronGeometry(0.09, 0), i % 2 === 0 ? coreMat : rockMat, Math.cos(a) * 0.96, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.96);
    }

    g.scale.setScalar(def.scale || 1.18);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 2.0) * 0.04;
      core.rotation.y += dt * 1.8;
      orbit.rotation.y += dt * 1.3;
      headGrp.rotation.x = st.hitWave * -0.22;
      for (const a of arms) {
        a.armPiv.rotation.x = Math.sin(elapsed * 2.2 + a.s) * 0.1 - st.atkWave * 1.15;
      }
    });
  }

  /* =========================================================================
   * 7. RAINBOW CRYSTAL WORLD
   * ========================================================================= */

  function buildCrystalShoreLynx(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const tex = makeFurTex(THREE, 'fur_prism_lynx', '#5d4b9a', '#352668', '#b88cff', { spots: true });
    const furMat = matStd(THREE, def.bodyColor || 0x5d4b9a, { map: tex, roughness: 0.54 });
    const prismMat = matGlass(THREE, def.accentColor || 0xff80df, 0.8, { emissiveIntensity: 0.55 });
    const cyanCrystal = matGlass(THREE, 0x7df9ff, 0.82, { emissiveIntensity: 0.6 });

    // Lithe feline body
    addM(pivot, latheBody(THREE, [[0.01, -0.74], [0.22, -0.62], [0.28, -0.2], [0.36, 0.42], [0.18, 0.74], [0.01, 0.78]], 16), furMat, 0, 0.76, -0.04, Math.PI / 2, 0, 0, 0.86, 1.0, 1.0);

    // Iridescent crystal shoulder & dorsal shards
    for (let i = 0; i < 4; i++) {
      addM(pivot, new THREE.OctahedronGeometry(0.14 - i * 0.015, 0), i % 2 === 0 ? prismMat : cyanCrystal, 0, 1.12 - i * 0.02, 0.34 - i * 0.22, -0.4, 0, 0, 0.55, 1.5, 0.75);
    }

    // Lynx head + tall ear tufts + glowing crystal tips
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.18, 0.62);
    addM(headGrp, new THREE.SphereGeometry(0.25, 12, 10), furMat, 0, 0, 0);
    addM(headGrp, new THREE.BoxGeometry(0.18, 0.12, 0.22), furMat, 0, -0.06, 0.2);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.09, 0.34, 6), furMat, s * 0.17, 0.28, -0.02, 0, 0, -s * 0.24);
      addM(headGrp, new THREE.OctahedronGeometry(0.08, 0), prismMat, s * 0.22, 0.46, -0.02, 0, 0, -s * 0.24, 0.55, 1.5, 0.55);
      // Cheek ruffs
      addM(headGrp, new THREE.ConeGeometry(0.07, 0.22, 5), cyanCrystal, s * 0.24, -0.06, 0.06, 0, 0, -s * 1.1);
    }
    makeEyePair(THREE, headGrp, 0.11, 0.05, 0.21, 0.044, 0x7df9ff, 0x260836, null);

    // Feline legs with crystal claws
    makeLeg(THREE, pivot, { x: -0.2, y: 0.66, z: 0.38, thighLen: 0.33, shinLen: 0.3, rTop: 0.11, rMid: 0.075, rFoot: 0.08, matUpper: furMat, matLower: furMat, matFoot: furMat, clawMat: cyanCrystal, clawCount: 3 });
    makeLeg(THREE, pivot, { x: 0.2, y: 0.66, z: 0.38, thighLen: 0.33, shinLen: 0.3, rTop: 0.11, rMid: 0.075, rFoot: 0.08, matUpper: furMat, matLower: furMat, matFoot: furMat, clawMat: cyanCrystal, clawCount: 3 });
    makeLeg(THREE, pivot, { x: -0.18, y: 0.66, z: -0.42, thighLen: 0.35, shinLen: 0.28, rTop: 0.12, rMid: 0.075, rFoot: 0.08, matUpper: furMat, matLower: furMat, matFoot: furMat, clawMat: cyanCrystal, clawCount: 3 });
    makeLeg(THREE, pivot, { x: 0.18, y: 0.66, z: -0.42, thighLen: 0.35, shinLen: 0.28, rTop: 0.12, rMid: 0.075, rFoot: 0.08, matUpper: furMat, matLower: furMat, matFoot: furMat, clawMat: cyanCrystal, clawCount: 3 });

    // Crystal bobtail + halo
    const tailPiv = newGroup(THREE, pivot);
    tailPiv.position.set(0, 0.86, -0.68);
    addM(tailPiv, new THREE.OctahedronGeometry(0.16, 0), prismMat, 0, 0.16, -0.18, -0.5, 0, 0, 0.65, 1.45, 0.65);

    const halo = addM(pivot, new THREE.TorusGeometry(0.84, 0.028, 6, 28), cyanCrystal, 0, 0.96, 0, Math.PI * 0.42, 0.2, 0);

    g.scale.setScalar(def.scale || 1.1);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = Math.sin(elapsed * 3.0) * 0.03 + st.atkWave * 0.2;
      pivot.rotation.x = st.atkWave * -0.2 + st.hitWave * 0.18;
      halo.rotation.z += dt * 1.8;
      tailPiv.rotation.y = Math.sin(elapsed * 4.5) * 0.26;
    });
  }

  function buildPrismSeaSerpent(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.24;

    const tex = makeScaleTex(THREE, 'scales_prism_serpent', '#2a76b8', '#ffffff', '#ff90f0', 'prism');
    const bodyMat = matStd(THREE, def.bodyColor || 0x2a76b8, { map: tex, roughness: 0.22, metalness: 0.3, emissiveIntensity: 0.26 });
    const crystalMat = matGlass(THREE, def.accentColor || 0x8ef7ff, 0.82, { emissiveIntensity: 0.62 });
    const roseMat = matGlass(THREE, 0xff80df, 0.78, { emissiveIntensity: 0.52 });

    // Majestic coiling S-curved serpent spine facing +Z
    const spinePts = [
      [0, 0.34, -1.05], [-0.36, 0.48, -0.62], [0.34, 0.76, -0.18],
      [-0.24, 1.14, 0.22], [0.06, 1.48, 0.56], [0, 1.62, 0.82]
    ];
    addM(pivot, taperedTube(THREE, spinePts, 0.24, 28, 10, (t) => 0.35 + Math.sin(t * Math.PI * 0.92) * 0.75), bodyMat);

    // Overlapping prismatic scale rings & dorsal crystal fins along curve
    for (let i = 1; i < spinePts.length - 1; i++) {
      const [px, py, pz] = spinePts[i];
      addM(pivot, new THREE.OctahedronGeometry(0.16, 0), i % 2 === 0 ? crystalMat : roseMat, px, py + 0.24, pz, -0.35, 0, 0, 0.35, 1.4, 0.8);
    }

    // Horned Eastern Jiao dragon head at +Z
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 1.62, 0.84);
    addM(headGrp, new THREE.BoxGeometry(0.36, 0.26, 0.46), bodyMat, 0, 0, 0.08);
    addM(headGrp, new THREE.ConeGeometry(0.16, 0.38, 6), bodyMat, 0, -0.02, 0.4, Math.PI * 0.52, 0, 0);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.055, 0.42, 6), crystalMat, s * 0.14, 0.24, -0.06, -0.82, 0, -s * 0.24);
      // Flared aquatic neck frill fins
      addM(headGrp, new THREE.ConeGeometry(0.18, 0.44, 5), roseMat, s * 0.28, 0.04, -0.12, 0.2, -s * 0.5, -s * 1.1, 0.25, 1.0, 1.0);
      // Crystalline whiskers
      addM(headGrp, taperedTube(THREE, [[s * 0.12, -0.04, 0.46], [s * 0.32, -0.1, 0.58], [s * 0.42, -0.22, 0.36]], 0.02, 10, 5, (t) => 1 - t * 0.7), crystalMat);
    }
    makeEyePair(THREE, headGrp, 0.15, 0.08, 0.26, 0.046, 0xfff078, 0x0a2c4a, null);

    // Fanned tail fin
    const tailFin = addM(pivot, new THREE.ConeGeometry(0.28, 0.54, 5), crystalMat, 0, 0.34, -1.24, -Math.PI * 0.55, 0, 0, 0.22, 1.0, 1.0);

    makeGroundRing(THREE, g, 0.72, 0.96, 0x8ef7ff, 0.55);
    g.scale.setScalar(def.scale || 1.22);
    return makeCtrl(def.id, g, (_dt, elapsed, st) => {
      pivot.position.y = 0.24 + Math.sin(elapsed * 2.5) * 0.12 + st.atkWave * 0.18;
      pivot.rotation.y = Math.sin(elapsed * 2.2) * 0.1;
      headGrp.rotation.x = Math.sin(elapsed * 3.0) * 0.08 + st.atkWave * 0.32 - st.hitWave * 0.2;
      tailFin.rotation.y = Math.sin(elapsed * 5.0) * 0.35;
    });
  }

  /* =========================================================================
   * 8. CELESTIAL PALACE & FAIRY CLOUD CASTLE
   * ========================================================================= */

  function buildCloudGuard(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const armorTex = makeScaleTex(THREE, 'armor_celestial_gold', '#e8b638', '#8a5c08', '#fff0a8', 'armor');
    const armorMat = matMetal(THREE, def.accentColor || 0xffc43d, { map: armorTex, emissive: 0x7a4800, emissiveIntensity: 0.28 });
    const crimsonMat = matStd(THREE, def.bodyColor || 0xc81e32, { emissive: 0x6b0b18, emissiveIntensity: 0.3, roughness: 0.45 });
    const navyMat = matStd(THREE, 0x1b2b4a, { roughness: 0.45, metalness: 0.3 });
    const bladeMat = matGlow(THREE, 0xffe478, 0.78, { metalness: 0.65 });
    const plumeMat = matStd(THREE, 0xff2e44, { emissive: 0xaa1122, emissiveIntensity: 0.45 });
    const faceTex = makeFaceTex(THREE, 'face_cloud_guard', '#f4cfa8', '#261b17', 'warrior');
    const faceMat = matStd(THREE, 0xffffff, { map: faceTex, roughness: 0.46 });

    // Armored greaves & pleated war-skirt
    makeLeg(THREE, pivot, { x: -0.16, y: 0.56, z: 0, thighLen: 0.26, shinLen: 0.26, rTop: 0.11, rMid: 0.09, rFoot: 0.095, matUpper: navyMat, matLower: armorMat, matFoot: navyMat });
    makeLeg(THREE, pivot, { x: 0.16, y: 0.56, z: 0, thighLen: 0.26, shinLen: 0.26, rTop: 0.11, rMid: 0.09, rFoot: 0.095, matUpper: navyMat, matLower: armorMat, matFoot: navyMat });
    addM(pivot, new THREE.CylinderGeometry(0.24, 0.36, 0.48, 12), crimsonMat, 0, 0.58, 0);
    addM(pivot, new THREE.CylinderGeometry(0.25, 0.25, 0.1, 12), armorMat, 0, 0.8, 0);

    // Mountain-pattern golden breastplate + cloud-scroll pauldrons
    addM(pivot, new THREE.CylinderGeometry(0.27, 0.24, 0.46, 12), armorMat, 0, 1.04, 0);
    addM(pivot, new THREE.OctahedronGeometry(0.09, 0), matGlow(THREE, 0x70f5ff, 0.75), 0, 1.06, 0.24, 0, 0, 0, 1, 1, 0.4);
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.SphereGeometry(0.16, 10, 8), armorMat, s * 0.34, 1.2, 0, 0, 0, 0, 1.25, 0.78, 1.05);
      addM(pivot, new THREE.ConeGeometry(0.055, 0.18, 6), crimsonMat, s * 0.42, 1.32, 0, 0, 0, -s * 0.6);
    }

    // Flowing crimson cape
    const cape = addM(pivot, new THREE.PlaneGeometry(0.68, 1.02), crimsonMat, 0, 0.76, -0.28, 0.22, 0, 0);
    cape.material.side = THREE.DoubleSide;

    // Warrior head + phoenix-winged golden helmet + tall scarlet plume
    const head = addM(pivot, new THREE.SphereGeometry(0.2, 14, 12), faceMat, 0, 1.44, 0);
    head.rotation.y = -Math.PI / 2;
    addM(pivot, new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), armorMat, 0, 1.46, 0);
    addM(pivot, new THREE.ConeGeometry(0.08, 0.24, 6), armorMat, 0, 1.72, 0);
    addM(pivot, taperedTube(THREE, [[0, 1.82, 0], [0, 1.94, -0.18], [0, 1.72, -0.44]], 0.08, 12, 6, (t) => 1 - t * 0.7), plumeMat);

    // Left octagonal celestial buckler shield
    addM(pivot, new THREE.CylinderGeometry(0.26, 0.26, 0.06, 8), crimsonMat, -0.4, 0.94, 0.18, 0, 0, Math.PI / 2);
    addM(pivot, new THREE.TorusGeometry(0.26, 0.032, 8, 16), armorMat, -0.4, 0.94, 0.18, 0, Math.PI / 2, 0);

    // Right hand Fangtian Huaji halberd (方天画戟)
    const halberd = newGroup(THREE, pivot);
    halberd.position.set(0.42, 0.92, 0.2);
    addM(halberd, new THREE.CylinderGeometry(0.026, 0.03, 1.95, 8), navyMat, 0, 0.18, 0);
    addM(halberd, new THREE.ConeGeometry(0.072, 0.38, 6), bladeMat, 0, 1.32, 0);
    addM(halberd, new THREE.TorusGeometry(0.17, 0.032, 6, 14, Math.PI * 1.15), bladeMat, 0.11, 1.0, 0, 0, 0, -Math.PI * 0.55);
    addM(halberd, new THREE.ConeGeometry(0.055, 0.2, 6), plumeMat, 0, 0.86, 0.06, Math.PI, 0, 0);

    // Rotating martial halo rings behind back
    const haloOuter = addM(pivot, new THREE.TorusGeometry(0.66, 0.04, 8, 28), matGlow(THREE, 0xffb732, 0.85), 0, 1.24, -0.2);
    const haloInner = addM(pivot, new THREE.TorusGeometry(0.5, 0.025, 6, 24), matGlow(THREE, 0xff3b4e, 0.85), 0, 1.24, -0.2);

    makeGroundRing(THREE, g, 0.58, 0.74, 0xffb732, 0.55);
    g.scale.setScalar(def.scale || 1.45);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = Math.abs(Math.sin(elapsed * 4.0)) * 0.045;
      cape.rotation.x = 0.22 + Math.sin(elapsed * 4.4) * 0.1;
      halberd.rotation.x = Math.sin(elapsed * 2.6) * 0.08 + st.atkWave * 1.1;
      pivot.rotation.x = -st.hitWave * 0.18;
      haloOuter.rotation.z += dt * 1.4;
      haloInner.rotation.z -= dt * 1.9;
    });
  }

  function buildJadeCrane(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.34;

    const featherTex = makeScaleTex(THREE, 'feather_crane_jade', '#0d8fa6', '#065060', '#ffd147', 'armor');
    const tealMat = matStd(THREE, def.bodyColor || 0x0d8fa6, { map: featherTex, roughness: 0.36 });
    const pearlMat = matStd(THREE, 0xf6fbff, { roughness: 0.34, emissive: 0x5cc8e6, emissiveIntensity: 0.16 });
    const goldMat = matMetal(THREE, def.accentColor || 0xffd147, { emissive: 0x885800, emissiveIntensity: 0.3 });
    const crestMat = matGlow(THREE, 0xe62b2b, 0.55);

    // Sleek sculpted crane torso + layered tail plume
    addM(pivot, latheBody(THREE, [[0.01, -0.58], [0.22, -0.38], [0.32, 0.02], [0.28, 0.36], [0.12, 0.56], [0.01, 0.62]], 16), pearlMat, 0, 0.66, 0, Math.PI * 0.44, 0, 0);
    for (let i = -1; i <= 1; i++) {
      addM(pivot, new THREE.ConeGeometry(0.14, 0.68, 6), i === 0 ? tealMat : pearlMat, i * 0.1, 0.68, -0.58, -Math.PI * 0.58, i * 0.24, 0, 0.28, 1.0, 1.0);
    }

    // S-curved crane neck + vermilion crown + golden beak
    const neckGrp = newGroup(THREE, pivot);
    neckGrp.position.set(0, 0.86, 0.28);
    addM(neckGrp, taperedTube(THREE, [[0, 0, 0], [0, 0.22, 0.14], [0, 0.46, 0.04], [0, 0.64, 0.16]], 0.072, 14, 8, (t) => 1 - t * 0.25), pearlMat);
    addM(neckGrp, new THREE.SphereGeometry(0.13, 10, 8), pearlMat, 0, 0.68, 0.2);
    addM(neckGrp, new THREE.SphereGeometry(0.085, 8, 6), crestMat, 0, 0.78, 0.18, 0, 0, 0, 0.9, 0.75, 1.3);
    addM(neckGrp, new THREE.ConeGeometry(0.038, 0.34, 6), goldMat, 0, 0.66, 0.42, Math.PI * 0.52, 0, 0);
    makeEyePair(THREE, neckGrp, 0.08, 0.7, 0.25, 0.026, 0xffd147, 0x160a08, null);

    // Slender golden legs
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.CylinderGeometry(0.024, 0.02, 0.62, 6), goldMat, s * 0.12, 0.14, -0.06, -0.15, 0, 0);
    }

    // Multi-layered articulated feathered wings
    const wingL = makeFeatheredWing(THREE, pivot, -1, { x: 0.22, y: 0.8, z: 0.04, span: 1.05, chord: 0.44, covertMat: pearlMat, primaryMat: tealMat, tipMat: goldMat });
    const wingR = makeFeatheredWing(THREE, pivot, 1, { x: 0.22, y: 0.8, z: 0.04, span: 1.05, chord: 0.44, covertMat: pearlMat, primaryMat: tealMat, tipMat: goldMat });

    const aura = makeGroundRing(THREE, g, 0.58, 0.76, 0x3be8ff, 0.52);
    g.scale.setScalar(def.scale || 1.35);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = 0.34 + Math.sin(elapsed * 2.8) * 0.12 + st.atkWave * 0.15;
      neckGrp.rotation.x = Math.sin(elapsed * 2.4) * 0.08 + st.atkWave * 0.42 - st.hitWave * 0.2;
      const flap = Math.sin(elapsed * 5.2) * 0.38;
      wingL.rotation.z = flap;
      wingR.rotation.z = -flap;
      aura.rotation.z += dt * 1.4;
    });
  }

  /* =========================================================================
   * 9. SHARED ESCORT WISP / DRONE / FIEND ARCHITECTURES (11 IDs)
   * ========================================================================= */

  function buildEscortWisp(THREE, def, style) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);
    pivot.position.y = 0.45;

    const mainMat = matStd(THREE, def.bodyColor || 0x4580c2, { roughness: 0.38, metalness: 0.25, emissiveIntensity: 0.26 });
    const accMat = matGlow(THREE, def.accentColor || 0xffe484, 0.9);
    const wingMat = matGlass(THREE, def.accentColor || 0xffe484, 0.7, { emissiveIntensity: 0.48 });

    // Central armored or crystalline core
    if (style === 'drone') {
      addM(pivot, new THREE.SphereGeometry(0.32, 12, 10), matMetal(THREE, def.bodyColor || 0x1a3458), 0, 0.86, 0);
      addM(pivot, new THREE.SphereGeometry(0.14, 10, 8), accMat, 0, 0.86, 0.26);
      addM(pivot, new THREE.TorusGeometry(0.48, 0.045, 6, 18), mainMat, 0, 0.86, 0, Math.PI * 0.35, 0, 0);
      for (const s of [-1, 1]) {
        addM(pivot, new THREE.BoxGeometry(0.1, 0.48, 0.28), mainMat, s * 0.44, 0.86, 0, 0, 0, -s * 0.25);
        addM(pivot, new THREE.CylinderGeometry(0.035, 0.04, 0.42, 6), accMat, s * 0.44, 0.68, 0.24, Math.PI / 2, 0, 0);
      }
      makeGroundRing(THREE, g, 0.44, 0.6, def.accentColor || 0x00f5d4, 0.5);
      g.scale.setScalar(def.scale || 0.98);
      return makeCtrl(def.id, g, (dt, elapsed, st) => {
        pivot.position.y = 0.45 + Math.sin(elapsed * 3.4) * 0.12;
        pivot.rotation.x = st.atkWave * 0.24 - st.hitWave * 0.22;
        pivot.rotation.z = Math.sin(elapsed * 2.0) * 0.08;
      });
    }

    if (style === 'magma_fiend') {
      addM(pivot, new THREE.ConeGeometry(0.36, 0.86, 8), mainMat, 0, 0.56, 0);
      addM(pivot, new THREE.OctahedronGeometry(0.2, 0), accMat, 0, 0.68, 0.2);
      const head = addM(pivot, new THREE.SphereGeometry(0.25, 12, 10), mainMat, 0, 1.12, 0.04);
      makeEyePair(THREE, pivot, 0.1, 1.14, 0.24, 0.04, 0xffd24c, 0x3a0800, null);
      for (const s of [-1, 1]) {
        addM(pivot, taperedTube(THREE, [[s * 0.14, 1.28, 0.04], [s * 0.28, 1.5, 0.1], [s * 0.22, 1.66, -0.02]], 0.045, 8, 6, (t) => 1 - t * 0.8), accMat);
      }
      const wL = makeMembraneWing(THREE, pivot, -1, { x: 0.18, y: 0.86, z: -0.16, span: 0.72, height: 0.5, boneMat: mainMat, membraneMat: wingMat });
      const wR = makeMembraneWing(THREE, pivot, 1, { x: 0.18, y: 0.86, z: -0.16, span: 0.72, height: 0.5, boneMat: mainMat, membraneMat: wingMat });
      makeGroundRing(THREE, g, 0.46, 0.62, 0xff7b29, 0.52);
      g.scale.setScalar(def.scale || 0.96);
      return makeCtrl(def.id, g, (_dt, elapsed, st) => {
        pivot.position.y = 0.45 + Math.sin(elapsed * 3.2) * 0.12;
        pivot.rotation.x = st.atkWave * 0.28 - st.hitWave * 0.22;
        const fl = Math.sin(elapsed * 7.5) * 0.35;
        wL.rotation.z = fl;
        wR.rotation.z = -fl;
      });
    }

    // Ornate floating spirit / arch-wisp / wyrm-wisp / brush-wisp / scroll-sprite / cipher-wisp / prism-wisp
    const coreShape = style === 'sand_cipher'
      ? new THREE.OctahedronGeometry(0.32, 0)
      : (style === 'prism_focus'
        ? new THREE.CylinderGeometry(0.22, 0.22, 0.68, 6)
        : new THREE.OctahedronGeometry(0.28, 1));
    const core = addM(pivot, coreShape, style === 'prism_focus' ? wingMat : mainMat, 0, 0.86, 0);
    const inner = addM(pivot, new THREE.OctahedronGeometry(0.16, 0), accMat, 0, 0.86, 0.06);

    // Distinct silhouette motif per escort name
    if (style === 'celestial' || style === 'celestial_arch') {
      addM(pivot, new THREE.TorusGeometry(0.46, 0.036, 8, 24), accMat, 0, 0.88, 0, Math.PI * 0.38, 0.3, 0);
      addM(pivot, new THREE.TorusGeometry(0.24, 0.028, 6, 18), accMat, 0, 1.32, 0, Math.PI / 2, 0, 0);
      if (style === 'celestial_arch') {
        addM(pivot, new THREE.ConeGeometry(0.06, 0.62, 6), accMat, 0.42, 0.86, 0.22, Math.PI * 0.45, 0, 0);
      }
    } else if (style === 'wyrm_guard') {
      addM(pivot, new THREE.ConeGeometry(0.18, 0.42, 8), mainMat, 0, 1.1, 0.14, Math.PI * 0.48, 0, 0);
      for (const s of [-1, 1]) {
        addM(pivot, new THREE.ConeGeometry(0.045, 0.32, 6), accMat, s * 0.12, 1.28, -0.02, -0.7, 0, -s * 0.2);
      }
      makeEyePair(THREE, pivot, 0.09, 1.12, 0.2, 0.035, 0xffd268, 0x200a30, null);
    } else if (style === 'starry_brush') {
      addM(pivot, new THREE.TorusGeometry(0.42, 0.03, 6, 20), accMat, 0, 1.06, -0.1);
      addM(pivot, new THREE.ConeGeometry(0.12, 0.34, 8), accMat, 0, 0.46, -0.14, -0.6, 0, 0);
    } else if (style === 'ink_scroll') {
      const scrollBar = addM(pivot, new THREE.CylinderGeometry(0.055, 0.055, 0.96, 10), matStd(THREE, 0xf2ead6), 0, 1.16, -0.1, 0, 0, Math.PI / 2);
      scrollBar.castShadow = true;
      addM(pivot, new THREE.PlaneGeometry(0.84, 0.68), wingMat, 0, 0.8, -0.12);
    } else if (style === 'sand_cipher') {
      addM(pivot, new THREE.ConeGeometry(0.32, 0.48, 4), matMetal(THREE, 0xe8c45a), 0, 0.96, 0, 0, Math.PI / 4, 0);
      addM(pivot, new THREE.TorusGeometry(0.48, 0.032, 6, 22), accMat, 0, 0.86, 0, Math.PI * 0.4, 0, 0);
    } else if (style === 'rift') {
      addM(pivot, new THREE.TorusGeometry(0.46, 0.036, 8, 22), accMat, 0, 0.86, 0, Math.PI * 0.32, 0.25, 0);
    }

    // Twin wings on all spirit wisps
    const wL = makeFeatheredWing(THREE, pivot, -1, { x: 0.2, y: 0.92, z: -0.1, span: 0.62, chord: 0.28, covertMat: mainMat, primaryMat: wingMat, tipMat: accMat });
    const wR = makeFeatheredWing(THREE, pivot, 1, { x: 0.2, y: 0.92, z: -0.1, span: 0.62, chord: 0.28, covertMat: mainMat, primaryMat: wingMat, tipMat: accMat });

    makeGroundRing(THREE, g, 0.44, 0.6, def.accentColor || 0xffe484, 0.5);
    g.scale.setScalar(def.scale || 0.95);
    return makeCtrl(def.id, g, (dt, elapsed, st) => {
      pivot.position.y = 0.45 + Math.sin(elapsed * 3.2) * 0.13 + st.atkWave * 0.16;
      pivot.rotation.x = st.atkWave * 0.25 - st.hitWave * 0.22;
      core.rotation.y += dt * 1.1;
      inner.rotation.y -= dt * 2.2;
      const fl = Math.sin(elapsed * 6.5) * 0.34;
      wL.rotation.z = fl;
      wR.rotation.z = -fl;
    });
  }

  /* =========================================================================
   * REGISTRY & PUBLIC API (41 MONSTERS / MINIONS)
   * ========================================================================= */

  const BUILDERS = {
    // Wind Valley & Forest Magic Cottage
    boar: (T, d) => buildBoar(T, d, false),
    boarlet: (T, d) => buildBoar(T, d, true),
    wolf: (T, d) => buildWolf(T, d, true),
    wolf_packmate: (T, d) => buildWolf(T, d, false),
    bear: (T, d) => buildBear(T, d),
    stag: (T, d) => buildStag(T, d),
    forest_imp: (T, d) => buildForestImp(T, d),
    mist_wisp: (T, d) => buildMistWisp(T, d),

    // Peach Blossom Valley & Candy Clay
    peach_mountain_ape: (T, d) => buildPeachMountainApe(T, d),
    petal_fox: (T, d) => buildPetalFox(T, d),
    stream_water_spirit: (T, d) => buildWaterSpiritBase(T, d, 'peach'),
    lotus_koi_fiend: (T, d) => buildLotusKoiFiend(T, d),
    sylvan_sprite: (T, d) => buildSylvanSprite(T, d, false),
    sylvan_elder_wisp: (T, d) => buildSylvanSprite(T, d, true),

    // Dragon Masters
    plain_drake: (T, d) => buildPlainDrake(T, d),
    wyvern_stalker: (T, d) => buildWyvernStalker(T, d),
    wyrm_guard_wisp: (T, d) => buildEscortWisp(T, d, 'wyrm_guard'),

    // Van Gogh Starry Town
    cypress_field_stalker: (T, d) => buildCypressFieldStalker(T, d),
    rhone_water_sprite: (T, d) => buildWaterSpiritBase(T, d, 'starry'),
    starry_brush_wisp: (T, d) => buildEscortWisp(T, d, 'starry_brush'),

    // Qingming Ink Scroll & Hongyadong
    suburb_ink_fox: (T, d) => buildSuburbInkFox(T, d),
    bianhe_water_spirit: (T, d) => buildWaterSpiritBase(T, d, 'ink'),
    ink_scroll_sprite: (T, d) => buildEscortWisp(T, d, 'ink_scroll'),

    // Oriental Cyberpunk
    cyber_drone_interceptor: (T, d) => buildCyberInterceptor(T, d),
    cyber_gunship: (T, d) => buildCyberGunship(T, d),
    cyber_overlord_drone: (T, d) => buildEscortWisp(T, d, 'drone'),

    // Egypt Giza
    sahara_dune_scorpion: (T, d) => buildScorpion(T, d, false),
    giza_sand_guardian: (T, d) => buildGolem(T, d, false),
    sand_cipher_wisp: (T, d) => buildEscortWisp(T, d, 'sand_cipher'),

    // Mars & Chocolate
    mars_rock_crawler: (T, d) => buildScorpion(T, d, true),
    canyon_golem: (T, d) => buildGolem(T, d, true),
    magma_imp: (T, d) => buildEscortWisp(T, d, 'magma_fiend'),
    pyro_overlord_fiend: (T, d) => buildEscortWisp(T, d, 'magma_fiend'),

    // Rainbow Crystal
    crystal_shore_lynx: (T, d) => buildCrystalShoreLynx(T, d),
    prism_sea_serpent: (T, d) => buildPrismSeaSerpent(T, d),
    prism_focus_wisp: (T, d) => buildEscortWisp(T, d, 'prism_focus'),

    // Celestial Palace & Fairy Cloud Castle
    cloud_guard: (T, d) => buildCloudGuard(T, d),
    jade_crane: (T, d) => buildJadeCrane(T, d),
    celestial_wisp: (T, d) => buildEscortWisp(T, d, 'celestial'),
    celestial_arch_wisp: (T, d) => buildEscortWisp(T, d, 'celestial_arch'),

    // Rift escort
    rift_wisp: (T, d) => buildEscortWisp(T, d, 'rift')
  };

  function hasMonster(id) {
    return Object.prototype.hasOwnProperty.call(BUILDERS, String(id || ''));
  }

  function listMonsters() {
    return Object.keys(BUILDERS);
  }

  function buildMonster(THREE, def, _opts) {
    const id = def && def.id ? String(def.id) : '';
    const fn = BUILDERS[id];
    if (typeof fn !== 'function') return null;
    return fn(THREE, def || {});
  }

  const api = {
    hasMonster,
    listMonsters,
    buildMonster,
    create: buildMonster
  };

  global.GHIBLI_MONSTER_MODELS = api;
  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.MonsterModels = api;
})(typeof window !== 'undefined' ? window : globalThis);
