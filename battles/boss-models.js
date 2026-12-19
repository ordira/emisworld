(function (global) {
  'use strict';

  const texCache = new Map();

  function getTex(THREE, key, width, height, drawFn, opts = {}) {
    if (texCache.has(key)) return texCache.get(key);
    if (typeof document === 'undefined' || !THREE || !THREE.CanvasTexture) {
      texCache.set(key, null);
      return null;
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) drawFn(ctx, width, height);
    const tex = new THREE.CanvasTexture(canvas);
    if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
    if ('RepeatWrapping' in THREE) {
      tex.wrapS = opts.wrapS !== undefined ? opts.wrapS : THREE.RepeatWrapping;
      tex.wrapT = opts.wrapT !== undefined ? opts.wrapT : THREE.RepeatWrapping;
    }
    tex.needsUpdate = true;
    texCache.set(key, tex);
    return tex;
  }

  /* =========================================================================
   * Procedural Canvas Textures
   * ========================================================================= */

  function makeImpastoSwirlTex(THREE, key = 'boss_vg_impasto') {
    return getTex(THREE, key, 256, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#162f78');
      grad.addColorStop(0.5, '#264fa8');
      grad.addColorStop(1, '#18336e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Thick cobalt, sky-blue, and chrome-gold impasto strokes
      const palette = ['#3d73d6', '#ffd24c', '#f4a828', '#70b4ff', '#ffe68c', '#1a3b8a'];
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 89 + 44) % (w - 40)) + 20;
        const cy = ((i * 67 + 40) % (h - 40)) + 20;
        for (let r = 8; r < 52; r += 6) {
          ctx.strokeStyle = palette[(i + Math.floor(r / 6)) % palette.length];
          ctx.lineWidth = 4.2;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          const a0 = (i * 0.7 + r * 0.14) % (Math.PI * 2);
          ctx.arc(cx, cy, r, a0, a0 + Math.PI * 1.15);
          ctx.stroke();
        }
      }
      for (let s = 0; s < 160; s++) {
        const x = (s * 53) % w;
        const y = (s * 37) % h;
        const ang = Math.sin(x * 0.04) * 0.6 + Math.cos(y * 0.04) * 0.5;
        ctx.strokeStyle = s % 4 === 0 ? '#ffd24c' : (s % 2 === 0 ? '#6aa8f8' : '#1b3e96');
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = s % 4 === 0 ? 0.65 : 0.45;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * 18, y + Math.sin(ang) * 18);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeSongInkScrollTex(THREE, key = 'boss_qm_scroll') {
    return getTex(THREE, key, 512, 256, (ctx, w, h) => {
      // Aged Song silk parchment
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#efe6cd');
      bg.addColorStop(0.5, '#e6d8b4');
      bg.addColorStop(1, '#d8c79d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Celadon silk brocade border top & bottom
      ctx.fillStyle = '#367565';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillRect(0, h - 16, w, 16);
      ctx.fillStyle = '#d4b468';
      ctx.fillRect(0, 16, w, 4);
      ctx.fillRect(0, h - 20, w, 4);

      // Distant misty ink mountains (shan shui wash)
      const layers = [
        { color: 'rgba(62, 118, 102, 0.36)', yBase: 140, amp: 52, freq: 0.011, phase: 0.4 },
        { color: 'rgba(38, 86, 76, 0.48)', yBase: 158, amp: 38, freq: 0.016, phase: 1.9 },
        { color: 'rgba(28, 52, 48, 0.56)', yBase: 178, amp: 24, freq: 0.022, phase: 3.1 }
      ];
      for (const l of layers) {
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.moveTo(0, h - 20);
        for (let x = 0; x <= w; x += 8) {
          const y = l.yBase - Math.abs(Math.sin(x * l.freq + l.phase)) * l.amp - Math.sin(x * 0.03) * 8;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h - 20);
        ctx.closePath();
        ctx.fill();
      }

      // Bianhe river ripples
      ctx.strokeStyle = 'rgba(82, 174, 152, 0.52)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const y = 186 + i * 7;
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.bezierCurveTo(w * 0.33, y - 4, w * 0.66, y + 4, w - 16, y);
        ctx.stroke();
      }

      // Iconic Rainbow Arch Bridge silhouette in center
      ctx.strokeStyle = '#3a2b1c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(w * 0.5, 224, 62, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.5, 224, 54, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();

      // Vermilion seal stamp
      ctx.fillStyle = '#b9352b';
      ctx.fillRect(w - 64, 34, 28, 28);
      ctx.strokeStyle = '#efe6cd';
      ctx.lineWidth = 2;
      ctx.strokeRect(w - 60, 38, 20, 20);
      ctx.beginPath();
      ctx.moveTo(w - 50, 38);
      ctx.lineTo(w - 50, 58);
      ctx.moveTo(w - 60, 48);
      ctx.lineTo(w - 40, 48);
      ctx.stroke();
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function makeCyberArmorTex(THREE, key = 'boss_cyber_armor', accentHex = '#00f5d4', altHex = '#ff2a85') {
    return getTex(THREE, key, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#121f36';
      ctx.fillRect(0, 0, w, h);

      // Angular stealth panel seams
      ctx.strokeStyle = '#253c61';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) {
        const y = i * 32;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        ctx.strokeRect((i % 2) * 32 + 6, y + 4, 88, 24);
      }

      // Glowing cyan & magenta circuit traces
      for (let i = 0; i < 7; i++) {
        ctx.strokeStyle = i % 3 === 0 ? altHex : accentHex;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.85;
        const y = 18 + i * 34;
        ctx.beginPath();
        ctx.moveTo(8, y);
        ctx.lineTo(66 + (i % 3) * 18, y);
        ctx.lineTo(88 + (i % 3) * 18, y + 12);
        ctx.lineTo(w - 16, y + 12);
        ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(w - 16, y + 12, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeHoloCodeTex(THREE, key = 'boss_darry_holocode') {
    return getTex(THREE, key, 256, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(0, 215, 255, 0.08)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = 'bold 14px monospace';
      const tokens = ['01', '10', 'HH', 'AI', 'FF', 'λ0', '∑=', '∆t'];
      for (let col = 0; col < 12; col++) {
        const x = 6 + col * 21;
        for (let row = 0; row < 6; row++) {
          const idx = (col * 5 + row * 3) % tokens.length;
          ctx.fillStyle = row % 3 === 0 ? 'rgba(255, 216, 107, 0.88)' : 'rgba(98, 244, 255, 0.9)';
          ctx.fillText(tokens[idx], x, 20 + row * 19);
        }
      }
      ctx.strokeStyle = 'rgba(130, 248, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 2, w - 2, h - 4);
    });
  }

  function makeHieroglyphGoldTex(THREE, key = 'boss_egypt_glyphs') {
    return getTex(THREE, key, 256, 256, (ctx, w, h) => {
      // Gilded sandstone & lapis horizontal bands
      ctx.fillStyle = '#9e7226';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        const y = i * 64;
        ctx.fillStyle = '#1b3d7a';
        ctx.fillRect(0, y, w, 18);
        ctx.fillStyle = '#d4a644';
        ctx.fillRect(0, y + 18, w, 4);
        ctx.fillStyle = '#6c4d18';
        ctx.fillRect(0, y + 60, w, 4);

        // Glowing cyan 0.618 / Ankh / Eye glyphs
        ctx.strokeStyle = '#62e2ff';
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.88;
        for (let c = 0; c < 4; c++) {
          const cx = 32 + c * 64;
          const cy = y + 39;
          if ((i + c) % 3 === 0) {
            // Ankh
            ctx.beginPath();
            ctx.arc(cx, cy - 8, 6, 0, Math.PI * 2);
            ctx.moveTo(cx, cy - 2);
            ctx.lineTo(cx, cy + 12);
            ctx.moveTo(cx - 8, cy + 3);
            ctx.lineTo(cx + 8, cy + 3);
            ctx.stroke();
          } else if ((i + c) % 3 === 1) {
            // Golden ratio diamond eye
            ctx.beginPath();
            ctx.moveTo(cx - 12, cy);
            ctx.quadraticCurveTo(cx, cy - 9, cx + 12, cy);
            ctx.quadraticCurveTo(cx, cy + 9, cx - 12, cy);
            ctx.stroke();
            ctx.fillStyle = '#62e2ff';
            ctx.beginPath();
            ctx.arc(cx, cy, 3, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // 0.618 inscription
            ctx.fillStyle = '#78eaff';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('0.618', cx, cy + 4);
          }
        }
        ctx.globalAlpha = 1;
      }
    });
  }

  function makeLavaBasaltTex(THREE, key = 'boss_pyro_basalt') {
    return getTex(THREE, key, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2d1816';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3b211e' : '#1f100e';
        ctx.fillRect((i * 43) % w, (i * 67) % h, 26, 18);
      }
      // Molten orange-red fissures
      ctx.lineCap = 'round';
      for (let f = 0; f < 10; f++) {
        let x = (f * 31 + 12) % w;
        let y = (f * 47) % h;
        ctx.strokeStyle = '#ff3b14';
        ctx.lineWidth = 6.5;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let seg = 0; seg < 6; seg++) {
          x += ((f + seg) % 2 === 0 ? 1 : -1) * (16 + (seg * 7) % 18);
          y += 22 + (seg * 5) % 14;
          ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = '#ffae38';
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.92;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeCelestialSilkTex(THREE, key = 'boss_celestial_silk') {
    return getTex(THREE, key, 256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#2a5a9e');
      g.addColorStop(0.5, '#3b74b8');
      g.addColorStop(1, '#dce8f8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Gold cloud scrolls & star constellations
      ctx.strokeStyle = '#ffe280';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.8;
      for (let row = 0; row < 5; row++) {
        const y = 26 + row * 48;
        for (let col = 0; col < 4; col++) {
          const x = 32 + col * 64 + (row % 2) * 24;
          ctx.beginPath();
          ctx.arc(x, y, 14, Math.PI, Math.PI * 2.15);
          ctx.arc(x + 14, y + 4, 8, Math.PI * 0.8, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#fff5bd';
      for (let s = 0; s < 24; s++) {
        const sx = (s * 59 + 17) % w;
        const sy = (s * 37 + 11) % (h * 0.72);
        ctx.beginPath();
        ctx.arc(sx, sy, s % 3 === 0 ? 3.2 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeBossFaceTex(THREE, key, opts = {}) {
    return getTex(THREE, key, 256, 256, (ctx, w, h) => {
      const skin = opts.skin || '#ffe6d2';
      const eyeColor = opts.eyeColor || '#264fa8';
      const browColor = opts.browColor || '#4a3226';
      const mark = opts.mark || null;
      const visor = opts.visor || false;
      const smile = opts.smile !== false;

      ctx.fillStyle = skin;
      ctx.fillRect(0, 0, w, h);

      if (opts.blush !== false) {
        for (const cx of [96, 160]) {
          const rg = ctx.createRadialGradient(cx, 144, 2, cx, 144, 18);
          rg.addColorStop(0, opts.blushColor || 'rgba(255, 148, 138, 0.45)');
          rg.addColorStop(1, 'rgba(255, 148, 138, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(cx, 144, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (visor) {
        ctx.fillStyle = '#191028';
        ctx.fillRect(68, 108, 120, 32);
        ctx.fillStyle = eyeColor;
        ctx.globalAlpha = 0.88;
        ctx.fillRect(74, 114, 108, 20);
        ctx.globalAlpha = 1;
      } else {
        for (const side of [-1, 1]) {
          const ex = 128 + side * 24;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(ex, 124, 11.5, 9.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.arc(ex, 124, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = opts.pupilColor || '#141826';
          ctx.beginPath();
          ctx.arc(ex, 124, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 2.2, 121.2, 2.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = browColor;
          ctx.lineWidth = opts.stern ? 3.8 : 2.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          if (opts.stern) {
            ctx.moveTo(ex - side * 12, 106);
            ctx.lineTo(ex + side * 8, 111);
          } else {
            ctx.moveTo(ex - 10, 108);
            ctx.quadraticCurveTo(ex, 103, ex + 10, 108);
          }
          ctx.stroke();
        }
      }

      if (mark === 'sun') {
        ctx.fillStyle = '#ffd24c';
        ctx.beginPath();
        ctx.arc(128, 97, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (mark === 'star') {
        ctx.fillStyle = '#ffe684';
        ctx.beginPath();
        ctx.moveTo(128, 86);
        ctx.lineTo(132, 95);
        ctx.lineTo(141, 98);
        ctx.lineTo(132, 101);
        ctx.lineTo(128, 110);
        ctx.lineTo(124, 101);
        ctx.lineTo(115, 98);
        ctx.lineTo(124, 95);
        ctx.closePath();
        ctx.fill();
      } else if (mark === 'circuit') {
        ctx.strokeStyle = '#62f2ff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(128, 88);
        ctx.lineTo(128, 102);
        ctx.moveTo(122, 95);
        ctx.lineTo(134, 95);
        ctx.stroke();
      }

      ctx.strokeStyle = opts.mouthColor || '#a85a4e';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (smile) {
        ctx.arc(128, 144, 11, 0.2 * Math.PI, 0.8 * Math.PI);
      } else {
        ctx.moveTo(117, 152);
        ctx.lineTo(139, 152);
      }
      ctx.stroke();
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  /* =========================================================================
   * Shared Material & Geometry Helpers
   * ========================================================================= */

  function matStd(THREE, color, opts = {}) {
    const col = new THREE.Color(color);
    const emCol = opts.emissive !== undefined ? new THREE.Color(opts.emissive) : col;
    const params = Object.assign({
      color: col,
      roughness: 0.56,
      metalness: 0.1,
      envMapIntensity: 1.2,
      emissive: emCol,
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.12
    }, opts);
    params.color = col;
    params.emissive = emCol;
    return new THREE.MeshStandardMaterial(params);
  }

  function matMetal(THREE, color, opts = {}) {
    return matStd(THREE, color, Object.assign({
      roughness: 0.28,
      metalness: 0.72,
      emissiveIntensity: 0.14
    }, opts));
  }

  function matGlow(THREE, color, intensity = 0.82, opts = {}) {
    const col = new THREE.Color(color);
    const params = Object.assign({
      color: col,
      emissive: col,
      emissiveIntensity: intensity,
      roughness: 0.22,
      metalness: 0.15,
      envMapIntensity: 1.25
    }, opts);
    params.color = col;
    params.emissive = col;
    return new THREE.MeshStandardMaterial(params);
  }

  function matGlass(THREE, color, opacity = 0.55, opts = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      emissive: color,
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.28,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity,
      side: THREE.DoubleSide
    }, opts));
  }

  function newGroup(THREE, parent) {
    const g = new THREE.Group();
    g._T = THREE;
    if (parent) parent.add(g);
    return g;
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

  function latheBody(THREE, pts, segs = 20) {
    return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y)), segs);
  }

  function taperedTube(THREE, pts, radius, tubularSegs = 24, radialSegs = 8, taperFn = null) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);
    if (typeof taperFn === 'function') {
      const pos = geo.attributes.position;
      const ringCount = radialSegs + 1;
      for (let i = 0; i <= tubularSegs; i++) {
        const t = i / tubularSegs;
        const center = curve.getPointAt(t);
        const factor = Math.max(0.04, taperFn(t));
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

  function makeGroundAura(THREE, parent, rIn, rOut, color, opacity = 0.62) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(rIn, rOut, 40),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    parent.add(ring);
    return ring;
  }

  function makeFaceHead(THREE, parent, radius, faceTex, y = 0, z = 0) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: faceTex,
      roughness: 0.48,
      metalness: 0.04,
      emissive: 0xffe4d0,
      emissiveIntensity: 0.1
    });
    const head = addM(parent, new THREE.SphereGeometry(radius, 20, 16), mat, 0, y, z);
    // Align sphere UV center onto +Z front face
    head.rotation.y = -Math.PI / 2;
    return head;
  }

  function makeCtrl(id, group, updateFn) {
    const state = { action: null, timer: 0, duration: 0.5 };
    return {
      id,
      group,
      playAction(name) {
        if (!name) return;
        state.action = String(name);
        state.timer = name === 'death' ? 0.7 : (name === 'attack' ? 0.55 : 0.38);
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
   * 1. Van Gogh Starry Town — vangogh_sunflower_spirit (星月画灵 · 金色向日葵守望者)
   * ========================================================================= */
  function buildVanGoghSunflowerSpirit(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const impastoTex = makeImpastoSwirlTex(THREE);
    const cloakMat = matStd(THREE, def.bodyColor || 0x26489c, { map: impastoTex, roughness: 0.48, emissiveIntensity: 0.16 });
    const goldMat = matMetal(THREE, def.accentColor || 0xffd24c, { emissive: 0xf4a828, emissiveIntensity: 0.25 });
    const petalOuterMat = matStd(THREE, 0xffcc33, { emissive: 0xf4a828, emissiveIntensity: 0.32, roughness: 0.36, side: THREE.DoubleSide });
    const petalInnerMat = matStd(THREE, 0xffe875, { emissive: 0xffc83b, emissiveIntensity: 0.42, roughness: 0.34, side: THREE.DoubleSide });
    const seedMat = matStd(THREE, 0x5c3614, { roughness: 0.72, emissive: 0x3b2008, emissiveIntensity: 0.12 });
    const glowGold = matGlow(THREE, 0xffd85c, 0.88);
    const woodMat = matStd(THREE, 0x8d5a2b, { roughness: 0.65 });

    const aura = makeGroundAura(THREE, g, 1.15, 1.85, 0xffd24c, 0.56);
    const auraInner = makeGroundAura(THREE, g, 0.55, 1.12, 0x4578db, 0.42);

    // Flowing impasto cloak body
    const skirtGeo = latheBody(THREE, [
      [0.02, 0.12], [0.68, 0.22], [1.08, 0.52], [0.95, 1.15],
      [0.64, 1.85], [0.46, 2.38], [0.58, 2.75], [0.44, 2.98], [0.02, 3.05]
    ], 24);
    addM(pivot, skirtGeo, cloakMat, 0, 0, 0);

    // Gold sash & impasto ribbon hem
    addM(pivot, new THREE.TorusGeometry(0.56, 0.065, 10, 24), goldMat, 0, 2.15, 0, Math.PI / 2, 0, 0);
    const sashL = addM(pivot, new THREE.BoxGeometry(0.18, 1.15, 0.05), goldMat, -0.35, 1.62, 0.48, -0.18, 0, 0.22);
    const sashR = addM(pivot, new THREE.BoxGeometry(0.18, 1.15, 0.05), goldMat, 0.35, 1.62, 0.48, -0.18, 0, -0.22);
    sashL.castShadow = false;
    sashR.castShadow = false;

    // Sunflower seed-disc collar
    addM(pivot, new THREE.TorusGeometry(0.58, 0.11, 10, 24), seedMat, 0, 2.96, 0, Math.PI / 2, 0, 0);
    addM(pivot, new THREE.TorusGeometry(0.7, 0.05, 8, 24), goldMat, 0, 2.98, 0, Math.PI / 2, 0, 0);

    // Head with double-ringed golden sunflower petal crown (18 + 12)
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.42, 0.08);
    const faceTex = makeBossFaceTex(THREE, 'face_vg_sunflower', {
      skin: '#fff0db', eyeColor: '#264fa8', browColor: '#8d5b1a', mark: 'sun', smile: true
    });
    makeFaceHead(THREE, headGrp, 0.44, faceTex, 0, 0);

    const sunCrown = newGroup(THREE, headGrp);
    sunCrown.position.set(0, 0.06, -0.16);
    const petalOuterGeo = new THREE.SphereGeometry(0.16, 8, 6);
    petalOuterGeo.scale(0.65, 2.25, 0.26);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const p = addM(sunCrown, petalOuterGeo, petalOuterMat, Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0, 0, 0, a - Math.PI / 2);
      p.rotation.x = 0.24;
    }
    const petalInnerGeo = new THREE.SphereGeometry(0.13, 8, 6);
    petalInnerGeo.scale(0.6, 1.85, 0.26);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.14;
      const p = addM(sunCrown, petalInnerGeo, petalInnerMat, Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.07, 0, 0, a - Math.PI / 2);
      p.rotation.x = 0.18;
    }
    // Spiral Fibonacci seed collar ring behind head
    addM(sunCrown, new THREE.TorusGeometry(0.46, 0.08, 10, 22), seedMat, 0, 0, 0.02);

    // Orbiting Starry Night swirl halo & crescent moon behind shoulders
    const swirlHalo = newGroup(THREE, pivot);
    swirlHalo.position.set(0, 3.25, -0.58);
    addM(swirlHalo, new THREE.TorusGeometry(1.18, 0.06, 10, 36), matGlow(THREE, 0x5c96ff, 0.72), 0, 0, 0);
    addM(swirlHalo, new THREE.TorusGeometry(1.42, 0.045, 8, 36, Math.PI * 1.4), glowGold, 0, 0, 0.04, 0, 0, 0.5);
    // Glowing Crescent Moon
    const moon = addM(swirlHalo, new THREE.TorusGeometry(0.28, 0.085, 10, 20, Math.PI * 1.35), glowGold, 0.92, 0.95, 0.12, 0, 0, 1.1);
    moon.castShadow = false;
    // Orbiting impasto stars
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      addM(swirlHalo, new THREE.OctahedronGeometry(0.11, 0), glowGold, Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.08);
    }

    // Right arm wielding giant Van Gogh Paintbrush
    const brushArm = newGroup(THREE, pivot);
    brushArm.position.set(-0.76, 2.58, 0.18);
    addM(brushArm, new THREE.SphereGeometry(0.2, 10, 8), cloakMat, 0, 0, 0);
    addM(brushArm, new THREE.CylinderGeometry(0.12, 0.15, 0.85, 10), cloakMat, -0.1, -0.35, 0.2, 0.45, 0, -0.18);

    const brush = newGroup(THREE, brushArm);
    brush.position.set(-0.18, -0.58, 0.5);
    brush.rotation.set(0.65, 0.12, -0.18);
    addM(brush, new THREE.CylinderGeometry(0.065, 0.045, 2.75, 10), woodMat, 0, 0.35, 0);
    addM(brush, new THREE.CylinderGeometry(0.085, 0.072, 0.32, 12), goldMat, 0, 1.82, 0);
    addM(brush, latheBody(THREE, [[0.08, 0], [0.16, 0.18], [0.14, 0.36], [0.02, 0.58]], 12), glowGold, 0, 1.98, 0);
    // Dripping paint spheres from brush tip
    const dripA = addM(brush, new THREE.SphereGeometry(0.065, 8, 8), matGlow(THREE, 0x5ca0ff, 0.8), 0.12, 2.52, 0.05);
    const dripB = addM(brush, new THREE.SphereGeometry(0.055, 8, 8), glowGold, -0.1, 2.66, -0.04);

    // Left arm holding Artist's Palette with vivid oil paint dabs
    const palArm = newGroup(THREE, pivot);
    palArm.position.set(0.76, 2.58, 0.18);
    addM(palArm, new THREE.SphereGeometry(0.2, 10, 8), cloakMat, 0, 0, 0);
    addM(palArm, new THREE.CylinderGeometry(0.12, 0.15, 0.78, 10), cloakMat, 0.12, -0.28, 0.26, -0.65, 0, 0.2);

    const palette = newGroup(THREE, palArm);
    palette.position.set(0.22, -0.32, 0.62);
    palette.rotation.set(0.55, -0.3, 0.25);
    const palBoard = addM(palette, new THREE.CylinderGeometry(0.48, 0.48, 0.055, 20), woodMat, 0, 0, 0, 0, 0, 0, 1.18, 1, 0.85);
    palBoard.castShadow = true;
    const dabColors = [0xffd24c, 0x26489c, 0xff6b35, 0x3ec6a8, 0x8a5cff, 0xfff5d6];
    for (let i = 0; i < dabColors.length; i++) {
      const a = -0.8 + i * 0.65;
      addM(palette, new THREE.SphereGeometry(0.085, 8, 6), matGlow(THREE, dabColors[i], 0.52), Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.24, 0, 0, 0, 1, 0.55, 1);
    }

    g.userData.armMat = glowGold;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      const deathDrop = act.deathT * 1.1;
      const bob = Math.sin(elapsed * 2.1) * 0.14;
      pivot.position.y = 0.28 + bob - deathDrop;
      pivot.rotation.z = act.hitWave * 0.18 + Math.sin(elapsed * 1.1) * 0.03;
      pivot.rotation.x = act.atkWave * 0.24 - act.deathT * 0.45;
      sunCrown.rotation.z = elapsed * 0.25;
      swirlHalo.rotation.z = -elapsed * (0.45 + act.atkWave * 1.8);
      aura.rotation.z = elapsed * 0.5;
      auraInner.rotation.z = -elapsed * 0.7;
      // Giant brush sweeping impasto arc on attack
      brushArm.rotation.x = -0.15 + Math.sin(elapsed * 2.2) * 0.08 - act.atkWave * 1.25;
      brushArm.rotation.y = Math.sin(elapsed * 1.6) * 0.08 + act.atkWave * 0.85;
      palArm.rotation.x = -0.05 + Math.sin(elapsed * 1.9 + 1.0) * 0.07 + act.atkWave * 0.2;
      dripA.position.y = 2.52 + Math.sin(elapsed * 3.8) * 0.08;
      dripB.position.y = 2.66 + Math.cos(elapsed * 3.2) * 0.09;
    });
  }

  /* =========================================================================
   * 2. Qingming Ink Scroll — qingming_qilin_guardian (画卷瑞兽 · 汴水青麟)
   * ========================================================================= */
  function buildQingmingQilinGuardian(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const scrollTex = makeSongInkScrollTex(THREE);
    const jadeMat = matStd(THREE, def.bodyColor || 0x2b6e60, { roughness: 0.38, metalness: 0.18, emissive: 0x1d4d42, emissiveIntensity: 0.16 });
    const mintGlow = matGlow(THREE, def.accentColor || 0x9cf0c8, 0.75);
    const goldMat = matMetal(THREE, 0xd9b86c, { emissive: 0x8f6f2e, emissiveIntensity: 0.2 });
    const inkMat = matStd(THREE, 0x1d2b28, { roughness: 0.55, emissive: 0x10201d, emissiveIntensity: 0.08 });
    const cloudMat = matGlass(THREE, 0x8ef2d4, 0.55, { emissiveIntensity: 0.38 });
    const scrollMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, map: scrollTex, roughness: 0.55, metalness: 0.05,
      emissive: 0x45806c, emissiveIntensity: 0.14, side: THREE.DoubleSide
    });

    const aura = makeGroundAura(THREE, g, 1.35, 2.05, 0x52c4a0, 0.52);

    // Muscular quadruped celadon-jade torso oriented along +Z
    const bodyGeo = latheBody(THREE, [
      [0.02, -1.35], [0.46, -1.12], [0.68, -0.62], [0.58, 0.0],
      [0.72, 0.58], [0.64, 1.02], [0.34, 1.24], [0.02, 1.28]
    ], 18);
    const torso = addM(pivot, bodyGeo, jadeMat, 0, 1.56, 0, Math.PI / 2, 0, 0);
    torso.scale.set(0.95, 1, 1.08);

    // Decorative gold ridge scales down spine
    for (let i = 0; i < 6; i++) {
      const z = -0.88 + i * 0.35;
      addM(pivot, new THREE.ConeGeometry(0.09, 0.26, 6), i % 2 === 0 ? goldMat : mintGlow, 0, 2.24, z, -0.35, 0, 0);
    }

    // Arched dragon-deer neck
    const neckGrp = newGroup(THREE, pivot);
    neckGrp.position.set(0, 1.9, 0.92);
    const neckGeo = taperedTube(THREE, [[0, 0, 0], [0, 0.55, 0.28], [0, 1.08, 0.45]], 0.34, 14, 12, (t) => 1.05 - t * 0.28);
    addM(neckGrp, neckGeo, jadeMat, 0, 0, 0);

    // Flowing cloud-scroll mane
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      addM(neckGrp, new THREE.SphereGeometry(0.18 - t * 0.04, 10, 8), i % 2 === 0 ? cloudMat : mintGlow,
        0, 0.16 + t * 0.85, -0.18 + t * 0.36, 0, 0, 0, 0.65, 1.15, 1.55);
    }

    // Sculpted Qilin Head (dragon-deer snout, antlers, whiskers)
    const headGrp = newGroup(THREE, neckGrp);
    headGrp.position.set(0, 1.18, 0.52);
    addM(headGrp, new THREE.SphereGeometry(0.36, 14, 12), jadeMat, 0, 0, 0, 0, 0, 0, 0.92, 0.88, 1.18);
    // Elongated regal snout
    addM(headGrp, new THREE.BoxGeometry(0.34, 0.24, 0.46), jadeMat, 0, -0.06, 0.4);
    addM(headGrp, new THREE.SphereGeometry(0.16, 10, 8), inkMat, 0, 0.02, 0.62, 0, 0, 0, 1.1, 0.72, 0.8);
    // Luminous eyes
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.SphereGeometry(0.065, 8, 8), mintGlow, s * 0.24, 0.08, 0.24);
      addM(headGrp, new THREE.SphereGeometry(0.028, 6, 6), new THREE.MeshBasicMaterial({ color: 0x0a1c18 }), s * 0.26, 0.08, 0.29);
      // Branching jade-gold antlers
      const antlerCurve = taperedTube(THREE, [
        [s * 0.16, 0.22, -0.06],
        [s * 0.34, 0.58, -0.22],
        [s * 0.48, 0.96, -0.34]
      ], 0.055, 12, 8, (t) => 1 - t * 0.62);
      addM(headGrp, antlerCurve, goldMat, 0, 0, 0);
      addM(headGrp, new THREE.ConeGeometry(0.036, 0.28, 6), goldMat, s * 0.36, 0.66, -0.14, 0.45, 0, -s * 0.45);
      addM(headGrp, new THREE.ConeGeometry(0.028, 0.24, 6), mintGlow, s * 0.46, 0.86, -0.22, 0.5, 0, -s * 0.6);
      // Tapered ink-jade whiskers
      const whisker = taperedTube(THREE, [
        [s * 0.16, -0.08, 0.54],
        [s * 0.46, -0.14, 0.62],
        [s * 0.64, -0.26, 0.34]
      ], 0.024, 14, 6, (t) => 1 - t * 0.72);
      addM(headGrp, whisker, mintGlow, 0, 0, 0);
    }

    // 4 Articulated Legs with hooves & swirling cloud wisps
    const legPos = [
      { x: -0.42, z: 0.78, side: -1, front: true },
      { x: 0.42, z: 0.78, side: 1, front: true },
      { x: -0.44, z: -0.82, side: -1, front: false },
      { x: 0.44, z: -0.82, side: 1, front: false }
    ];
    const legs = legPos.map((lp) => {
      const hip = newGroup(THREE, pivot);
      hip.position.set(lp.x, 1.38, lp.z);
      addM(hip, new THREE.CylinderGeometry(0.18, 0.13, 0.66, 10), jadeMat, 0, -0.32, 0);
      addM(hip, new THREE.SphereGeometry(0.14, 8, 8), goldMat, 0, -0.66, 0.02);
      addM(hip, new THREE.CylinderGeometry(0.12, 0.095, 0.62, 10), jadeMat, 0, -0.96, 0.03);
      addM(hip, new THREE.CylinderGeometry(0.12, 0.15, 0.12, 10), goldMat, 0, -1.32, 0.06);
      // Translucent turquoise 祥云 cloud wisp at fetlock
      addM(hip, new THREE.TorusGeometry(0.18, 0.048, 8, 16, Math.PI * 1.45), cloudMat, 0, -1.16, -0.02, Math.PI * 0.45, 0, lp.side * 0.4);
      return { hip, front: lp.front, side: lp.side };
    });

    // Tufted ink-flame tail
    const tailGrp = newGroup(THREE, pivot);
    tailGrp.position.set(0, 1.72, -1.24);
    addM(tailGrp, taperedTube(THREE, [[0, 0, 0], [0, 0.28, -0.42], [0, 0.65, -0.62]], 0.08, 12, 8, (t) => 1 - t * 0.45), jadeMat, 0, 0, 0);
    addM(tailGrp, new THREE.SphereGeometry(0.24, 10, 8), mintGlow, 0, 0.78, -0.66, 0, 0, 0, 0.85, 1.35, 1.15);

    // Floating Unfurled Song Ink Scroll (清明长卷) hovering above its back
    const scrollGrp = newGroup(THREE, pivot);
    scrollGrp.position.set(0, 3.25, -0.15);
    const canvasPanel = addM(scrollGrp, new THREE.PlaneGeometry(2.65, 1.18), scrollMat, 0, 0, 0);
    canvasPanel.castShadow = false;
    // Jade & gold scroll rollers at left and right ends
    for (const s of [-1, 1]) {
      addM(scrollGrp, new THREE.CylinderGeometry(0.085, 0.085, 1.36, 12), goldMat, s * 1.34, 0, 0);
      addM(scrollGrp, new THREE.SphereGeometry(0.095, 8, 8), jadeMat, s * 1.34, 0.72, 0);
      addM(scrollGrp, new THREE.SphereGeometry(0.095, 8, 8), jadeMat, s * 1.34, -0.72, 0);
    }

    // Orbiting Dawn Bell & Dusk Drum (晨钟暮鼓) jade-gold rhythm ring
    const rhythmRing = newGroup(THREE, pivot);
    rhythmRing.position.set(0, 2.3, 0);
    const rTorus = addM(rhythmRing, new THREE.TorusGeometry(1.72, 0.04, 8, 42), goldMat, 0, 0, 0, Math.PI / 2, 0, 0);
    rTorus.castShadow = false;
    // Dawn Bell (晨钟)
    const bell = newGroup(THREE, rhythmRing);
    bell.position.set(1.72, 0.08, 0);
    addM(bell, latheBody(THREE, [[0.14, -0.16], [0.11, 0.08], [0.07, 0.2], [0.01, 0.24]], 14), goldMat, 0, 0, 0);
    addM(bell, new THREE.SphereGeometry(0.06, 8, 8), mintGlow, 0, -0.18, 0);
    // Dusk Drum (暮鼓)
    const drum = newGroup(THREE, rhythmRing);
    drum.position.set(-1.72, 0.08, 0);
    addM(drum, new THREE.CylinderGeometry(0.2, 0.2, 0.18, 16), matStd(THREE, 0x9b2e26, { roughness: 0.45 }), 0, 0, 0, 0, 0, Math.PI / 2);
    addM(drum, new THREE.CylinderGeometry(0.16, 0.16, 0.2, 16), matStd(THREE, 0xefe3c2, { roughness: 0.5 }), 0, 0, 0, 0, 0, Math.PI / 2);

    g.userData.armMat = mintGlow;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      const hover = Math.sin(elapsed * 2.4) * 0.07;
      pivot.position.y = hover - act.deathT * 0.9;
      // Regal rearing pose on attack
      pivot.rotation.x = -act.atkWave * 0.34 + act.deathT * 0.42;
      pivot.rotation.z = act.hitWave * 0.14;
      neckGrp.rotation.x = Math.sin(elapsed * 2.1) * 0.06 + act.atkWave * 0.18;
      tailGrp.rotation.x = Math.sin(elapsed * 3.1) * 0.12;
      scrollGrp.position.y = 3.25 + Math.sin(elapsed * 2.2 + 0.8) * 0.12 + act.atkWave * 0.25;
      scrollGrp.rotation.z = Math.sin(elapsed * 1.4) * 0.04;
      rhythmRing.rotation.y = elapsed * (0.7 + act.atkWave * 2.2);
      aura.rotation.z = -elapsed * 0.35;
      for (const l of legs) {
        if (l.front) {
          l.hip.rotation.x = Math.sin(elapsed * 2.5 + l.side) * 0.08 - act.atkWave * 0.55;
        } else {
          l.hip.rotation.x = -Math.sin(elapsed * 2.5 + l.side) * 0.06 + act.atkWave * 0.22;
        }
      }
    });
  }

  /* =========================================================================
   * 3. Oriental Cyberpunk — cyber_overlord (天枢赛博统帅 · 零号机皇)
   * ========================================================================= */
  function buildCyberOverlord(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const armorTex = makeCyberArmorTex(THREE, 'boss_unit_zero', '#00f5d4', '#ff2a85');
    const hullMat = matMetal(THREE, def.bodyColor || 0x16243b, { map: armorTex, metalness: 0.78, roughness: 0.28 });
    const cyanGlow = matGlow(THREE, def.accentColor || 0x00f5d4, 0.92);
    const magGlow = matGlow(THREE, def.emissiveColor || 0xff2a85, 0.88);
    const shieldMat = matGlass(THREE, 0x00f5d4, 0.42, { emissiveIntensity: 0.65 });
    const darkMetal = matMetal(THREE, 0x0e1524, { metalness: 0.85, roughness: 0.25 });

    const aura = makeGroundAura(THREE, g, 1.15, 1.88, 0x00f5d4, 0.55);
    const auraMag = makeGroundAura(THREE, g, 0.65, 1.1, 0xff2a85, 0.4);

    // Lower armored thruster skirt
    addM(pivot, latheBody(THREE, [
      [0.32, 0.45], [0.78, 0.95], [0.62, 1.65], [0.48, 2.05]
    ], 8), hullMat, 0, 0, 0);
    addM(pivot, new THREE.ConeGeometry(0.32, 0.62, 10), cyanGlow, 0, 0.35, 0, Math.PI, 0, 0);

    // Split angular chest framing a spinning Quantum Singularity Core
    const chestL = addM(pivot, new THREE.BoxGeometry(0.62, 1.25, 0.86), hullMat, -0.52, 2.65, 0, 0, 0, -0.1);
    const chestR = addM(pivot, new THREE.BoxGeometry(0.62, 1.25, 0.86), hullMat, 0.52, 2.65, 0, 0, 0, 0.1);
    chestL.castShadow = true;
    chestR.castShadow = true;
    // Angular pauldrons
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.BoxGeometry(0.68, 0.48, 0.92), hullMat, s * 0.98, 3.12, 0, 0, 0, -s * 0.26);
      addM(pivot, new THREE.BoxGeometry(0.7, 0.08, 0.94), s > 0 ? cyanGlow : magGlow, s * 0.98, 3.34, 0, 0, 0, -s * 0.26);
    }

    // Spinning Quantum Singularity Core inside dual gyroscopic rings
    const coreGrp = newGroup(THREE, pivot);
    coreGrp.position.set(0, 2.68, 0.14);
    addM(coreGrp, new THREE.OctahedronGeometry(0.26, 0), magGlow, 0, 0, 0);
    const gyroA = addM(coreGrp, new THREE.TorusGeometry(0.42, 0.04, 8, 24), cyanGlow, 0, 0, 0);
    const gyroB = addM(coreGrp, new THREE.TorusGeometry(0.34, 0.032, 8, 24), magGlow, 0, 0, 0, Math.PI / 2, 0, 0);

    // Crowned Visor Helm + sweeping magenta optic scanner + twin data-antenna horns
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.55, 0.06);
    addM(headGrp, new THREE.CylinderGeometry(0.36, 0.42, 0.52, 8), hullMat, 0, 0, 0);
    addM(headGrp, new THREE.BoxGeometry(0.56, 0.15, 0.14), darkMetal, 0, 0.04, 0.34);
    const scannerEye = addM(headGrp, new THREE.SphereGeometry(0.068, 8, 8), magGlow, 0, 0.04, 0.42);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.ConeGeometry(0.075, 0.78, 5), s > 0 ? cyanGlow : hullMat, s * 0.34, 0.52, -0.06, -0.22, 0, -s * 0.34);
    }
    addM(headGrp, new THREE.ConeGeometry(0.06, 0.48, 4), cyanGlow, 0, 0.5, 0.16, 0.3, 0, 0);

    // 6 Fan-arranged Floating Rail-Blade / EMP Drone-Wings behind back
    const wingPivot = newGroup(THREE, pivot);
    wingPivot.position.set(0, 2.75, -0.58);
    const railWings = [];
    for (let i = 0; i < 6; i++) {
      const side = i < 3 ? -1 : 1;
      const tier = i % 3;
      const wg = newGroup(THREE, wingPivot);
      const ang = side * (0.42 + tier * 0.38);
      wg.position.set(side * (0.65 + tier * 0.28), 0.78 - tier * 0.52, -tier * 0.12);
      wg.rotation.z = -ang;
      addM(wg, new THREE.BoxGeometry(0.24, 1.55 - tier * 0.18, 0.14), hullMat, 0, 0.52, 0);
      addM(wg, new THREE.BoxGeometry(0.06, 1.48 - tier * 0.18, 0.18), tier % 2 === 0 ? cyanGlow : magGlow, side * 0.1, 0.52, 0);
      railWings.push({ grp: wg, side, tier, baseRotZ: -ang, baseRotY: side * 0.22 });
    }

    // Right arm wielding glowing Quantum Halberd-Cannon
    const cannonArm = newGroup(THREE, pivot);
    cannonArm.position.set(-1.05, 2.65, 0.12);
    addM(cannonArm, new THREE.CylinderGeometry(0.16, 0.18, 0.88, 8), darkMetal, 0, -0.36, 0.18, 0.45, 0, 0);
    const weapon = newGroup(THREE, cannonArm);
    weapon.position.set(0, -0.58, 0.65);
    weapon.rotation.x = Math.PI * 0.45;
    addM(weapon, new THREE.CylinderGeometry(0.075, 0.085, 2.45, 8), hullMat, 0, 0.35, 0);
    addM(weapon, new THREE.CylinderGeometry(0.11, 0.11, 0.55, 8), darkMetal, 0, 1.35, 0);
    addM(weapon, new THREE.ConeGeometry(0.16, 0.68, 4), cyanGlow, 0, 1.88, 0);
    addM(weapon, new THREE.BoxGeometry(0.06, 0.85, 0.38), magGlow, 0, 1.35, 0.2);

    // Left forearm projecting Hexagonal Cyan Energy Shield
    const shieldArm = newGroup(THREE, pivot);
    shieldArm.position.set(1.05, 2.65, 0.18);
    addM(shieldArm, new THREE.CylinderGeometry(0.16, 0.18, 0.82, 8), darkMetal, 0, -0.32, 0.22, 0.55, 0, 0);
    const hexShield = newGroup(THREE, shieldArm);
    hexShield.position.set(0.12, -0.25, 0.72);
    addM(hexShield, new THREE.CylinderGeometry(0.88, 0.88, 0.06, 6), shieldMat, 0, 0, 0, Math.PI / 2, 0, 0);
    addM(hexShield, new THREE.TorusGeometry(0.88, 0.045, 6, 6), cyanGlow, 0, 0, 0.02, 0, 0, Math.PI / 6);

    g.userData.armMat = magGlow;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = 0.25 + Math.sin(elapsed * 2.5) * 0.14 - act.deathT * 1.1;
      pivot.rotation.x = act.atkWave * 0.22 - act.deathT * 0.4;
      pivot.rotation.z = act.hitWave * 0.18;
      gyroA.rotation.x = elapsed * 2.2;
      gyroA.rotation.y = elapsed * 1.4;
      gyroB.rotation.z = -elapsed * 2.6;
      scannerEye.position.x = Math.sin(elapsed * 4.2) * 0.16;
      aura.rotation.z = elapsed * 0.8;
      auraMag.rotation.z = -elapsed * 1.1;
      cannonArm.rotation.x = -0.1 - act.atkWave * 0.85;
      cannonArm.position.z = 0.12 + act.atkWave * 0.55;
      shieldArm.rotation.y = Math.sin(elapsed * 1.8) * 0.08 - act.atkWave * 0.25;
      for (const w of railWings) {
        w.grp.rotation.z = w.baseRotZ + Math.sin(elapsed * 2.6 + w.tier) * 0.05;
        // Fan forward on attack
        w.grp.rotation.y = w.baseRotY - w.side * act.atkWave * 0.72;
        w.grp.rotation.x = act.atkWave * 0.35;
      }
    });
  }

  /* =========================================================================
   * 4. Egypt Giza — egypt_spirit_guardian (外星精神门守卫 · 黄金星碑守护者)
   * ========================================================================= */
  function buildEgyptSpiritGuardian(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const glyphTex = makeHieroglyphGoldTex(THREE);
    const goldMat = matMetal(THREE, 0xd9a842, { emissive: 0x996d1a, emissiveIntensity: 0.2 });
    const lapisMat = matStd(THREE, 0x1a3e80, { roughness: 0.42, metalness: 0.35, emissive: 0x0f2554, emissiveIntensity: 0.14 });
    const skirtMat = matStd(THREE, def.bodyColor || 0x9e7226, { map: glyphTex, roughness: 0.42, metalness: 0.32, emissive: 0x2f7d91, emissiveIntensity: 0.16 });
    const cyanGlow = matGlow(THREE, def.accentColor || 0x62e2ff, 0.9);
    const obsidianMat = matMetal(THREE, 0x1a1c24, { metalness: 0.75, roughness: 0.28 });

    const aura = makeGroundAura(THREE, g, 1.2, 1.92, 0xd4a438, 0.56);
    const auraCyan = makeGroundAura(THREE, g, 0.62, 1.15, 0x62e2ff, 0.45);

    // Levitating pyramidal lower skirt etched with glowing cyan hieroglyphs & 0.618
    addM(pivot, new THREE.CylinderGeometry(0.46, 1.12, 1.85, 4), skirtMat, 0, 1.22, 0, 0, Math.PI / 4, 0);
    addM(pivot, new THREE.TorusGeometry(0.76, 0.06, 8, 20), goldMat, 0, 2.08, 0, Math.PI / 2, 0, 0);

    // Sculpted gold-lapis chest armor with glowing cyan Eye/Ankh core
    addM(pivot, latheBody(THREE, [
      [0.44, 2.05], [0.68, 2.55], [0.76, 2.86], [0.46, 3.08]
    ], 12), lapisMat, 0, 0, 0);
    addM(pivot, new THREE.BoxGeometry(0.95, 0.35, 0.85), goldMat, 0, 2.9, 0);
    // Glowing Eye/Ankh chest core
    const chestCore = addM(pivot, new THREE.OctahedronGeometry(0.24, 0), cyanGlow, 0, 2.66, 0.58);
    addM(pivot, new THREE.TorusGeometry(0.32, 0.04, 8, 20), goldMat, 0, 2.66, 0.56);

    // Obsidian-gold celestial falcon/jackal mask + striped golden-blue Nemes headdress
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.45, 0.06);
    // Nemes hood
    const hood = addM(headGrp, new THREE.CylinderGeometry(0.42, 0.62, 0.68, 6), lapisMat, 0, 0.02, -0.06);
    hood.rotation.y = Math.PI / 6;
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.BoxGeometry(0.2, 0.88, 0.24), goldMat, s * 0.42, -0.22, 0.14);
      addM(headGrp, new THREE.BoxGeometry(0.22, 0.12, 0.26), lapisMat, s * 0.42, -0.06, 0.14);
      addM(headGrp, new THREE.BoxGeometry(0.22, 0.12, 0.26), lapisMat, s * 0.42, -0.34, 0.14);
      // Tall jackal/falcon sentinel ears
      addM(headGrp, new THREE.ConeGeometry(0.11, 0.62, 4), obsidianMat, s * 0.24, 0.56, -0.02, -0.1, 0, -s * 0.12);
    }
    // Sleek mask & beak/snout
    addM(headGrp, new THREE.SphereGeometry(0.34, 14, 12), obsidianMat, 0, 0.02, 0.08, 0, 0, 0, 0.9, 1.0, 1.15);
    addM(headGrp, new THREE.ConeGeometry(0.16, 0.42, 4), goldMat, 0, -0.04, 0.44, Math.PI * 0.55, Math.PI / 4, 0);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.SphereGeometry(0.065, 8, 8), cyanGlow, s * 0.16, 0.08, 0.34);
    }

    // Floating Solar Disc + Golden Ratio Astrolabe Halo above crown
    const solarHalo = newGroup(THREE, pivot);
    solarHalo.position.set(0, 4.22, -0.08);
    addM(solarHalo, new THREE.SphereGeometry(0.22, 16, 12), cyanGlow, 0, 0, 0);
    const astroA = addM(solarHalo, new THREE.TorusGeometry(0.56, 0.038, 8, 32), goldMat, 0, 0, 0);
    const astroB = addM(solarHalo, new THREE.TorusGeometry(0.76, 0.028, 8, 32), cyanGlow, 0, 0, 0, Math.PI * 0.32, 0, 0);

    // Layered sweeping golden-cyan Horus Wing Panels behind shoulders
    const horusWings = [];
    for (const s of [-1, 1]) {
      const wp = newGroup(THREE, pivot);
      wp.position.set(s * 0.46, 2.86, -0.35);
      for (let i = 0; i < 4; i++) {
        const len = 1.68 - i * 0.22;
        const feather = addM(wp, new THREE.BoxGeometry(len, 0.2, 0.06), i % 2 === 0 ? goldMat : lapisMat,
          s * (len * 0.48 + 0.12), 0.18 - i * 0.26, -0.04 * i, 0, -s * 0.2, -s * (0.22 - i * 0.14));
        feather.castShadow = true;
        addM(wp, new THREE.BoxGeometry(len * 0.85, 0.048, 0.08), cyanGlow,
          s * (len * 0.48 + 0.12), 0.09 - i * 0.26, -0.04 * i, 0, -s * 0.2, -s * (0.22 - i * 0.14));
      }
      horusWings.push({ grp: wp, side: s });
    }

    // 2 Orbiting Mini-Pyramids
    const miniOrbit = newGroup(THREE, pivot);
    miniOrbit.position.set(0, 1.9, 0);
    const miniPyrs = [];
    for (let i = 0; i < 2; i++) {
      const ang = i * Math.PI;
      const mp = addM(miniOrbit, new THREE.ConeGeometry(0.28, 0.42, 4), goldMat, Math.cos(ang) * 1.48, 0, Math.sin(ang) * 1.48);
      addM(miniOrbit, new THREE.OctahedronGeometry(0.11, 0), cyanGlow, Math.cos(ang) * 1.48, 0.34, Math.sin(ang) * 1.48);
      miniPyrs.push(mp);
    }

    // Right hand holding tall glowing Astral Obelisk Was-Scepter
    const scepterArm = newGroup(THREE, pivot);
    scepterArm.position.set(-0.88, 2.75, 0.14);
    addM(scepterArm, new THREE.CylinderGeometry(0.14, 0.16, 0.78, 8), goldMat, 0, -0.32, 0.2, 0.48, 0, 0);
    const scepter = newGroup(THREE, scepterArm);
    scepter.position.set(-0.08, -0.45, 0.56);
    scepter.rotation.x = 0.25;
    addM(scepter, new THREE.CylinderGeometry(0.065, 0.09, 2.85, 4), obsidianMat, 0, 0.45, 0);
    addM(scepter, new THREE.ConeGeometry(0.15, 0.58, 4), cyanGlow, 0, 2.12, 0);
    addM(scepter, new THREE.TorusGeometry(0.22, 0.032, 6, 16), goldMat, 0, 1.75, 0);

    // Left hand conjuring a rotating Fibonacci spiral disc
    const fibArm = newGroup(THREE, pivot);
    fibArm.position.set(0.88, 2.75, 0.14);
    addM(fibArm, new THREE.CylinderGeometry(0.14, 0.16, 0.78, 8), goldMat, 0, -0.32, 0.2, 0.58, 0, 0);
    const fibDisc = newGroup(THREE, fibArm);
    fibDisc.position.set(0.16, -0.25, 0.72);
    addM(fibDisc, new THREE.TorusGeometry(0.42, 0.032, 6, 24), cyanGlow, 0, 0, 0);
    addM(fibDisc, new THREE.TorusGeometry(0.26, 0.026, 6, 20), goldMat, 0.1, 0, 0.02);
    addM(fibDisc, new THREE.TorusGeometry(0.14, 0.022, 6, 16), cyanGlow, 0.16, 0.06, 0.04);

    g.userData.armMat = cyanGlow;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = 0.26 + Math.sin(elapsed * 2.2) * 0.13 - act.deathT * 1.0;
      pivot.rotation.x = act.atkWave * 0.2 - act.deathT * 0.4;
      pivot.rotation.z = act.hitWave * 0.15;
      chestCore.rotation.y = elapsed * 2.0;
      astroA.rotation.z = elapsed * 1.2;
      astroB.rotation.y = -elapsed * 1.5;
      miniOrbit.rotation.y = elapsed * 0.9;
      for (const mp of miniPyrs) mp.rotation.y = -elapsed * 2.2;
      aura.rotation.z = elapsed * 0.35;
      auraCyan.rotation.z = -elapsed * 0.55;
      fibDisc.rotation.z = elapsed * (2.4 + act.atkWave * 3.0);
      // Thrust Obelisk Scepter forward on attack
      scepterArm.rotation.x = -0.15 - act.atkWave * 0.95;
      scepterArm.position.z = 0.14 + act.atkWave * 0.55;
      for (const w of horusWings) {
        w.grp.rotation.y = -w.side * (0.08 + Math.sin(elapsed * 1.9) * 0.08 + act.atkWave * 0.22);
      }
    });
  }

  /* =========================================================================
   * 5. Mars World — pyro_overlord (地心炽焰魔君 · 炎狱霸主)
   * ========================================================================= */
  function buildPyroOverlord(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const basaltTex = makeLavaBasaltTex(THREE);
    const basaltMat = matStd(THREE, def.bodyColor || 0x3b1915, { map: basaltTex, roughness: 0.72, metalness: 0.28, emissive: 0x5c180a, emissiveIntensity: 0.2 });
    const obsidianMat = matMetal(THREE, 0x1e1414, { metalness: 0.65, roughness: 0.42 });
    const magmaGlow = matGlow(THREE, def.accentColor || 0xff7b29, 0.92);
    const coreFire = matGlow(THREE, def.emissiveColor || 0xff3b14, 1.0);
    const wingMembrane = matGlass(THREE, 0xff5a18, 0.68, { emissive: 0xff340a, emissiveIntensity: 0.72 });

    const aura = makeGroundAura(THREE, g, 1.3, 2.08, 0xff4c18, 0.62);

    // Cracked obsidian legs planted firmly at y = 0
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.CylinderGeometry(0.32, 0.24, 0.95, 8), basaltMat, s * 0.52, 0.92, 0);
      addM(pivot, new THREE.SphereGeometry(0.24, 8, 8), magmaGlow, s * 0.52, 0.68, 0.14);
      addM(pivot, new THREE.CylinderGeometry(0.25, 0.36, 0.68, 8), obsidianMat, s * 0.52, 0.34, 0.05);
    }

    // Broad furnace-ribcage torso framing a pulsing Martian Core Magma Heart
    addM(pivot, new THREE.BoxGeometry(1.18, 0.55, 0.78), obsidianMat, 0, 1.48, 0);
    addM(pivot, new THREE.CylinderGeometry(0.96, 0.64, 1.35, 10), basaltMat, 0, 2.38, 0);
    const magmaHeart = addM(pivot, new THREE.IcosahedronGeometry(0.42, 0), coreFire, 0, 2.42, 0.38);
    // Furnace ribs over heart
    for (let r = 0; r < 3; r++) {
      addM(pivot, new THREE.TorusGeometry(0.66 - r * 0.06, 0.065, 6, 14, Math.PI * 0.85), obsidianMat,
        0, 2.22 + r * 0.24, 0.18, Math.PI * 0.45, 0, -Math.PI * 0.425);
    }

    // Jagged spiked volcanic pauldrons + floating ember shards
    for (const s of [-1, 1]) {
      const pGrp = newGroup(THREE, pivot);
      pGrp.position.set(s * 1.15, 2.92, 0);
      addM(pGrp, new THREE.DodecahedronGeometry(0.48, 0), basaltMat, 0, 0, 0);
      addM(pGrp, new THREE.ConeGeometry(0.16, 0.78, 5), obsidianMat, s * 0.22, 0.46, 0, 0, 0, -s * 0.42);
      addM(pGrp, new THREE.ConeGeometry(0.12, 0.55, 5), magmaGlow, s * 0.38, 0.26, 0.18, 0.25, 0, -s * 0.75);
    }

    // Fierce twin-horned obsidian demon helm & volcanic crown
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.45, 0.12);
    addM(headGrp, new THREE.DodecahedronGeometry(0.48, 0), obsidianMat, 0, 0, 0, 0, 0, 0, 0.95, 1.05, 1.05);
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.BoxGeometry(0.18, 0.08, 0.08), magmaGlow, s * 0.18, 0.06, 0.44, 0, 0, -s * 0.2);
      const horn = taperedTube(THREE, [
        [s * 0.32, 0.22, 0],
        [s * 0.68, 0.62, -0.14],
        [s * 0.58, 1.05, 0.08]
      ], 0.12, 12, 7, (t) => 1 - t * 0.72);
      addM(headGrp, horn, obsidianMat, 0, 0, 0);
    }
    // Volcanic crown spikes
    for (let c = -2; c <= 2; c++) {
      addM(headGrp, new THREE.ConeGeometry(0.08, 0.36 + (c === 0 ? 0.18 : 0), 4), magmaGlow, c * 0.16, 0.52, 0.12);
    }

    // Torn obsidian-ribbed Lava-Flame Wings
    const lavaWings = [];
    for (const s of [-1, 1]) {
      const wp = newGroup(THREE, pivot);
      wp.position.set(s * 0.65, 2.86, -0.45);
      for (let i = 0; i < 3; i++) {
        const bone = addM(wp, new THREE.BoxGeometry(1.75 - i * 0.22, 0.1, 0.12), obsidianMat,
          s * (0.82 - i * 0.08), 0.38 - i * 0.38, -0.15 * i, 0, -s * 0.24, s * (0.28 - i * 0.28));
        bone.castShadow = true;
      }
      const flameA = addM(wp, new THREE.PlaneGeometry(1.58, 1.25), wingMembrane, s * 0.88, 0.1, -0.22, 0.15, -s * 0.24, s * 0.12);
      flameA.castShadow = false;
      lavaWings.push({ grp: wp, side: s });
    }

    // Right arm gripping massive Molten Abyssal Greatsword
    const swordArm = newGroup(THREE, pivot);
    swordArm.position.set(-1.18, 2.68, 0.14);
    addM(swordArm, new THREE.CylinderGeometry(0.22, 0.2, 0.92, 8), basaltMat, 0, -0.42, 0.15, 0.38, 0, 0);
    const sword = newGroup(THREE, swordArm);
    sword.position.set(-0.08, -0.68, 0.58);
    sword.rotation.set(0.88, 0.06, -0.14);
    addM(sword, new THREE.CylinderGeometry(0.065, 0.065, 0.65, 8), obsidianMat, 0, -0.25, 0);
    addM(sword, new THREE.BoxGeometry(0.68, 0.16, 0.22), magmaGlow, 0, 0.14, 0);
    addM(sword, new THREE.BoxGeometry(0.32, 2.45, 0.09), obsidianMat, 0, 1.42, 0);
    addM(sword, new THREE.BoxGeometry(0.14, 2.38, 0.12), coreFire, 0, 1.42, 0);
    addM(sword, new THREE.ConeGeometry(0.22, 0.55, 4), magmaGlow, 0, 2.88, 0);

    // Left fist channeling hovering molten Abyssal Meteor orb
    const orbArm = newGroup(THREE, pivot);
    orbArm.position.set(1.18, 2.68, 0.14);
    addM(orbArm, new THREE.CylinderGeometry(0.22, 0.2, 0.88, 8), basaltMat, 0, -0.35, 0.26, 0.58, 0, 0);
    const meteor = newGroup(THREE, orbArm);
    meteor.position.set(0.22, -0.15, 0.88);
    addM(meteor, new THREE.DodecahedronGeometry(0.38, 0), obsidianMat, 0, 0, 0);
    addM(meteor, new THREE.TorusGeometry(0.45, 0.045, 8, 18), coreFire, 0, 0, 0, Math.PI * 0.35, 0.4, 0);
    addM(meteor, new THREE.SphereGeometry(0.26, 10, 8), magmaGlow, 0, 0, 0);

    g.userData.armMat = coreFire;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = Math.sin(elapsed * 2.0) * 0.04 - act.deathT * 1.1;
      pivot.rotation.x = act.atkWave * 0.26 - act.deathT * 0.48;
      pivot.rotation.z = act.hitWave * 0.18;
      magmaHeart.scale.setScalar(1 + Math.sin(elapsed * 5.2) * 0.1);
      meteor.rotation.y = elapsed * 2.0;
      meteor.rotation.x = elapsed * 1.4;
      meteor.position.y = -0.15 + Math.sin(elapsed * 3.2) * 0.12;
      aura.rotation.z = elapsed * 0.3;
      // Cleave downward with greatsword
      swordArm.rotation.x = -0.1 + Math.sin(elapsed * 2.1) * 0.06 - act.atkWave * 1.35;
      orbArm.rotation.x = -0.05 + act.atkWave * 0.25;
      for (const w of lavaWings) {
        w.grp.rotation.y = -w.side * (0.14 + Math.sin(elapsed * 2.3) * 0.12 + act.atkWave * 0.36);
      }
    });
  }

  /* =========================================================================
   * 6. Rainbow Crystal World — crystal_chakra_guardian (七彩晶灵 · 虹光心流守望者)
   * ========================================================================= */
  function buildCrystalChakraGuardian(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const CHAKRA_COLORS = [0xff4b5c, 0xff9f43, 0xffd93d, 0x38d982, 0x38c6ff, 0x5c6cff, 0xe0b0ff];
    const crystalMat = matGlass(THREE, def.bodyColor || 0x6258cc, 0.72, { emissive: 0x7b68ff, emissiveIntensity: 0.34, metalness: 0.28, roughness: 0.12 });
    const pureWhite = matGlow(THREE, 0xf2fbff, 0.92, { transparent: true, opacity: 0.88 });
    const silverMat = matMetal(THREE, 0xdbe6ff, { emissive: 0x7df9ff, emissiveIntensity: 0.2 });

    const aura = makeGroundAura(THREE, g, 1.1, 1.85, 0x7df9ff, 0.52);
    const auraViolet = makeGroundAura(THREE, g, 0.55, 1.08, 0xb87cff, 0.45);

    // Translucent hexagonal crystalline lotus skirt over refraction base
    addM(pivot, latheBody(THREE, [
      [0.02, 0.18], [0.55, 0.35], [0.95, 0.65], [0.76, 1.28], [0.52, 1.88], [0.68, 2.55], [0.42, 3.05], [0.02, 3.12]
    ], 6), crystalMat, 0, 0, 0);

    // Lotus petals flaring at waist
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addM(pivot, new THREE.ConeGeometry(0.28, 0.95, 5), matGlass(THREE, CHAKRA_COLORS[i], 0.62, { emissiveIntensity: 0.4 }),
        Math.cos(a) * 0.72, 1.22, Math.sin(a) * 0.72, Math.sin(a) * 0.65, 0, -Math.cos(a) * 0.65);
    }

    // 7 distinct glowing Chakra Orbs aligned vertically along central axis + energy filament
    addM(pivot, new THREE.CylinderGeometry(0.032, 0.032, 3.15, 8), pureWhite, 0, 2.38, 0.58);
    const chakraOrbs = CHAKRA_COLORS.map((hex, i) => {
      const y = 1.05 + i * 0.42;
      const orb = addM(pivot, new THREE.SphereGeometry(0.145, 14, 12), matGlow(THREE, hex, 0.88), 0, y, 0.6);
      return { orb, baseY: y, phase: i * 0.65 };
    });

    // Serene faceted crystal head with indigo third-eye gem & diamond diadem
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.42, 0.04);
    addM(headGrp, new THREE.OctahedronGeometry(0.46, 1), crystalMat, 0, 0, 0, 0, 0, 0, 0.9, 1.12, 0.92);
    // Indigo Third-Eye gem
    addM(headGrp, new THREE.OctahedronGeometry(0.095, 0), matGlow(THREE, 0x5c6cff, 0.95), 0, 0.14, 0.4);
    // Serene luminous eyes
    for (const s of [-1, 1]) {
      addM(headGrp, new THREE.SphereGeometry(0.06, 8, 8), pureWhite, s * 0.18, 0.02, 0.36);
    }
    // Diamond diadem
    addM(headGrp, new THREE.TorusGeometry(0.38, 0.035, 6, 6), silverMat, 0, 0.28, 0, Math.PI / 2, 0, 0);
    addM(headGrp, new THREE.OctahedronGeometry(0.14, 0), matGlow(THREE, 0xe0b0ff, 0.9), 0, 0.58, 0.06);

    // 7 floating rainbow crystal wing-shards forming an arched prismatic halo behind shoulders
    const shardHalo = newGroup(THREE, pivot);
    shardHalo.position.set(0, 2.85, -0.58);
    const shards = CHAKRA_COLORS.map((hex, i) => {
      const t = i / 6;
      const a = Math.PI * 0.12 + t * Math.PI * 0.76; // arch across top
      const sg = newGroup(THREE, shardHalo);
      const r = 1.48;
      sg.position.set(Math.cos(a) * r, Math.sin(a) * r - 0.15, 0);
      sg.rotation.z = a - Math.PI / 2;
      addM(sg, new THREE.OctahedronGeometry(0.22, 0), matGlow(THREE, hex, 0.78), 0, 0.25, 0, 0, 0, 0, 0.72, 2.35, 0.5);
      return { grp: sg, baseZ: a - Math.PI / 2, idx: i };
    });

    // Floating crystal-ribbon arms channeling a hovering Pure-White Refracting Octahedron Prism
    const prismArms = newGroup(THREE, pivot);
    prismArms.position.set(0, 2.35, 0.35);
    for (const s of [-1, 1]) {
      const rib = taperedTube(THREE, [
        [s * 0.58, 0.32, -0.15],
        [s * 1.05, 0.12, 0.35],
        [s * 0.58, -0.12, 0.85]
      ], 0.075, 16, 8, (t) => 1 - t * 0.3);
      addM(prismArms, rib, silverMat, 0, 0, 0);
      addM(prismArms, new THREE.OctahedronGeometry(0.14, 0), matGlow(THREE, s > 0 ? 0x38c6ff : 0xff9f43, 0.85), s * 0.58, -0.12, 0.88);
    }
    const prismCore = newGroup(THREE, prismArms);
    prismCore.position.set(0, -0.05, 0.98);
    addM(prismCore, new THREE.OctahedronGeometry(0.32, 0), pureWhite, 0, 0, 0);
    addM(prismCore, new THREE.TorusGeometry(0.46, 0.025, 6, 24), matGlow(THREE, 0x7df9ff, 0.82), 0, 0, 0, Math.PI / 3, 0, 0);

    g.userData.armMat = pureWhite;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = 0.32 + Math.sin(elapsed * 2.0) * 0.16 - act.deathT * 1.0;
      pivot.rotation.z = act.hitWave * 0.14;
      pivot.rotation.x = act.atkWave * 0.16 - act.deathT * 0.38;
      prismCore.rotation.y = elapsed * (1.8 + act.atkWave * 3.0);
      prismCore.rotation.x = elapsed * 1.1;
      prismArms.position.z = 0.35 + act.atkWave * 0.45;
      aura.rotation.z = elapsed * 0.45;
      auraViolet.rotation.z = -elapsed * 0.65;
      for (const c of chakraOrbs) {
        c.orb.scale.setScalar(1 + Math.sin(elapsed * 4.2 + c.phase) * 0.16 + act.atkWave * 0.25);
      }
      for (const sh of shards) {
        sh.grp.rotation.y = act.atkWave * 0.55 * (sh.idx < 3 ? 1 : -1);
        sh.grp.position.z = Math.sin(elapsed * 2.4 + sh.idx) * 0.08 + act.atkWave * 0.55;
      }
    });
  }

  /* =========================================================================
   * 7. Celestial Palace — celestial_guardian (天界圣殿守卫 · 穹霄神使)
   * ========================================================================= */
  function buildCelestialGuardian(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const silkTex = makeCelestialSilkTex(THREE);
    const azureArmor = matStd(THREE, def.bodyColor || 0x3b6fa8, { map: silkTex, roughness: 0.36, metalness: 0.35, emissiveIntensity: 0.16 });
    const whiteJade = matStd(THREE, 0xeaf4ff, { roughness: 0.32, metalness: 0.18, emissive: 0xaad8ff, emissiveIntensity: 0.16 });
    const goldMat = matMetal(THREE, def.accentColor || 0xffe484, { emissive: 0xd9a83b, emissiveIntensity: 0.25 });
    const skyGlow = matGlow(THREE, def.emissiveColor || 0x62c8ff, 0.88);
    const silkRibbonMat = matGlass(THREE, 0xa8e2ff, 0.72, { emissive: 0xffe8a0, emissiveIntensity: 0.38 });

    const aura = makeGroundAura(THREE, g, 1.25, 1.98, 0xffe484, 0.55);
    const auraSky = makeGroundAura(THREE, g, 0.65, 1.22, 0x62c8ff, 0.45);

    // Imperial azure-jade & white-jade battle skirt & armor
    addM(pivot, latheBody(THREE, [
      [0.02, 0.08], [0.76, 0.2], [1.02, 0.62], [0.85, 1.32], [0.52, 2.02], [0.72, 2.86], [0.46, 3.12]
    ], 18), azureArmor, 0, 0, 0);
    // White jade chest breastplate
    addM(pivot, new THREE.CylinderGeometry(0.56, 0.44, 0.92, 10), whiteJade, 0, 2.66, 0.08);
    addM(pivot, new THREE.TorusGeometry(0.58, 0.065, 8, 22), goldMat, 0, 2.12, 0, Math.PI / 2, 0, 0);
    // Gleaming gold pauldrons
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), goldMat, s * 0.82, 3.04, 0, 0, 0, -s * 0.32);
    }

    // Serene immortal face + Golden Phoenix-Cloud Star Tiara
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.55, 0.06);
    const faceTex = makeBossFaceTex(THREE, 'face_celestial_envoy', {
      skin: '#fff2e6', eyeColor: '#2d68b8', browColor: '#5c4b36', mark: 'star', smile: true
    });
    makeFaceHead(THREE, headGrp, 0.4, faceTex, 0, 0);
    // Hair chignon & golden phoenix crown
    addM(headGrp, new THREE.SphereGeometry(0.41, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), matStd(THREE, 0x1e2c48, { roughness: 0.4 }), 0, 0.08, -0.04);
    addM(headGrp, new THREE.TorusGeometry(0.38, 0.036, 8, 20), goldMat, 0, 0.34, 0, Math.PI / 2, 0, 0);
    for (let i = -2; i <= 2; i++) {
      addM(headGrp, new THREE.ConeGeometry(0.065, 0.34 + (i === 0 ? 0.2 : 0), 5), goldMat, i * 0.14, 0.58, 0.08, 0, 0, -i * 0.16);
    }

    // Rotating Double-Ring Big Dipper Astral Halo (7 glowing star gems)
    const dipperHalo = newGroup(THREE, pivot);
    dipperHalo.position.set(0, 3.35, -0.52);
    addM(dipperHalo, new THREE.TorusGeometry(1.18, 0.045, 8, 36), goldMat, 0, 0, 0);
    addM(dipperHalo, new THREE.TorusGeometry(1.42, 0.032, 8, 36), skyGlow, 0, 0, -0.04);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      addM(dipperHalo, new THREE.OctahedronGeometry(0.11, 0), i % 2 === 0 ? goldMat : skyGlow, Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0.04);
    }

    // 6 Layered Golden-White & Sky-Cyan Feathered Celestial Wings
    const wingPairs = [];
    for (const s of [-1, 1]) {
      const wp = newGroup(THREE, pivot);
      wp.position.set(s * 0.46, 2.9, -0.35);
      for (let tier = 0; tier < 3; tier++) {
        const span = 1.65 - tier * 0.25;
        const fMat = tier === 1 ? skyGlow : (tier === 0 ? whiteJade : goldMat);
        for (let k = 0; k < 3; k++) {
          const feather = addM(wp, new THREE.BoxGeometry(span * 0.45, 0.05, 0.32 - tier * 0.04), fMat,
            s * (0.4 + k * span * 0.26), 0.32 - tier * 0.34 - k * 0.05, -0.08 * tier,
            0.12, -s * (0.2 + k * 0.14), s * (0.22 - tier * 0.15));
          feather.castShadow = true;
        }
      }
      wingPairs.push({ grp: wp, side: s });
    }

    // Two graceful S-curved Dunhuang-style Floating Celestial Silk Ribbons (飘带)
    const ribL = addM(pivot, taperedTube(THREE, [
      [-0.58, 2.92, -0.18], [-1.35, 3.35, -0.35], [-1.62, 2.25, -0.15], [-1.25, 1.05, 0.22]
    ], 0.08, 24, 8, (t) => 0.7 + Math.sin(t * Math.PI) * 0.45), silkRibbonMat, 0, 0, 0);
    const ribR = addM(pivot, taperedTube(THREE, [
      [0.58, 2.92, -0.18], [1.35, 3.35, -0.35], [1.62, 2.25, -0.15], [1.25, 1.05, 0.22]
    ], 0.08, 24, 8, (t) => 0.7 + Math.sin(t * Math.PI) * 0.45), silkRibbonMat, 0, 0, 0);
    ribL.castShadow = false;
    ribR.castShadow = false;

    // Right hand holding tall ornate Celestial Astral Halberd (穹霄星戟)
    const halberdArm = newGroup(THREE, pivot);
    halberdArm.position.set(-0.92, 2.75, 0.14);
    addM(halberdArm, new THREE.CylinderGeometry(0.14, 0.16, 0.82, 8), whiteJade, 0, -0.34, 0.18, 0.45, 0, 0);
    const halberd = newGroup(THREE, halberdArm);
    halberd.position.set(-0.08, -0.52, 0.56);
    halberd.rotation.x = 0.35;
    addM(halberd, new THREE.CylinderGeometry(0.055, 0.055, 3.25, 10), goldMat, 0, 0.55, 0);
    addM(halberd, new THREE.ConeGeometry(0.14, 0.72, 4), skyGlow, 0, 2.42, 0);
    // Crescent halberd blade
    addM(halberd, new THREE.TorusGeometry(0.28, 0.045, 6, 16, Math.PI), skyGlow, 0.16, 1.92, 0, 0, 0, -Math.PI / 2);

    // Left hand cradling glowing Cloud Sea Lotus (云海仙莲)
    const lotusArm = newGroup(THREE, pivot);
    lotusArm.position.set(0.92, 2.75, 0.14);
    addM(lotusArm, new THREE.CylinderGeometry(0.14, 0.16, 0.8, 8), whiteJade, 0, -0.3, 0.25, 0.6, 0, 0);
    const lotus = newGroup(THREE, lotusArm);
    lotus.position.set(0.18, -0.18, 0.72);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addM(lotus, new THREE.SphereGeometry(0.12, 8, 6), matGlow(THREE, 0xffd6ec, 0.68),
        Math.cos(a) * 0.18, 0.04, Math.sin(a) * 0.18, 0, -a, 0.35, 1.25, 0.35, 0.68);
    }
    addM(lotus, new THREE.SphereGeometry(0.11, 10, 8), goldMat, 0, 0.08, 0);

    g.userData.armMat = skyGlow;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = 0.22 + Math.sin(elapsed * 2.1) * 0.12 - act.deathT * 1.0;
      pivot.rotation.z = act.hitWave * 0.14;
      pivot.rotation.x = act.atkWave * 0.22 - act.deathT * 0.4;
      dipperHalo.rotation.z = elapsed * (0.48 + act.atkWave * 1.6);
      aura.rotation.z = elapsed * 0.32;
      auraSky.rotation.z = -elapsed * 0.48;
      lotus.rotation.y = elapsed * 1.1;
      halberdArm.rotation.x = -0.12 + Math.sin(elapsed * 2.0) * 0.06 - act.atkWave * 1.2;
      for (const wp of wingPairs) {
        wp.grp.rotation.y = -wp.side * (0.06 + Math.sin(elapsed * 2.0) * 0.1 + act.atkWave * 0.28);
      }
      ribL.rotation.z = Math.sin(elapsed * 2.2) * 0.05;
      ribR.rotation.z = -Math.sin(elapsed * 2.2) * 0.05;
    });
  }

  /* =========================================================================
   * 8. Bunker Oligarch 1 — cyber_finale_darry (算力先知 · 达里·奥尔特)
   *    Compact width (~2.4) for trio spacing!
   * ========================================================================= */
  function buildDarryAurt(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const holoCodeTex = makeHoloCodeTex(THREE);
    const robeMat = matStd(THREE, 0xdce4ee, { metalness: 0.42, roughness: 0.36, emissive: 0x3b485e, emissiveIntensity: 0.12 });
    const slateMat = matMetal(THREE, def.bodyColor || 0x2a2f42, { metalness: 0.68, roughness: 0.32 });
    const goldMat = matMetal(THREE, def.accentColor || 0xffd86b, { emissive: 0xc29832, emissiveIntensity: 0.22 });
    const cyanGlow = matGlow(THREE, def.emissiveColor || 0x00f5d4, 0.9);
    const chromeMat = matMetal(THREE, 0xa8b8c8, { metalness: 0.88, roughness: 0.2 });

    const aura = makeGroundAura(THREE, g, 0.88, 1.28, 0x00f5d4, 0.52);

    // Tall silver-white metallic prophet robe over dark slate under-frame
    addM(pivot, latheBody(THREE, [
      [0.02, 0.08], [0.68, 0.14], [0.76, 0.65], [0.46, 1.72], [0.58, 2.75], [0.44, 3.05]
    ], 16), robeMat, 0, 0, 0);
    addM(pivot, new THREE.BoxGeometry(0.42, 1.75, 0.56), slateMat, 0, 1.45, 0.26);
    // High collar & golden-trimmed angular shoulders
    addM(pivot, new THREE.CylinderGeometry(0.36, 0.44, 0.48, 14, 1, true), robeMat, 0, 3.16, -0.02);
    addM(pivot, new THREE.BoxGeometry(1.52, 0.22, 0.64), robeMat, 0, 2.86, 0);
    addM(pivot, new THREE.BoxGeometry(1.56, 0.06, 0.66), goldMat, 0, 2.98, 0);
    // Glowing cyan V-circuit down chest
    addM(pivot, new THREE.TorusGeometry(0.36, 0.032, 6, 18, Math.PI), cyanGlow, 0, 2.66, 0.48, 0, 0, Math.PI);

    // Head: sleek silver hair, glowing cyan eyes
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.45, 0.06);
    const faceTex = makeBossFaceTex(THREE, 'face_darry', {
      skin: '#cdd4de', eyeColor: '#52f6ff', pupilColor: '#eaffff', browColor: '#8e9ab0',
      mark: 'circuit', smile: false, stern: true, blush: false
    });
    makeFaceHead(THREE, headGrp, 0.34, faceTex, 0, 0);
    addM(headGrp, new THREE.SphereGeometry(0.36, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), matStd(THREE, 0xc4cfdc, { metalness: 0.35, roughness: 0.38 }), 0, 0.08, -0.04, -0.25, 0, 0);

    // Triple Holographic Code Halo behind head
    const haloGrp = newGroup(THREE, pivot);
    haloGrp.position.set(0, 3.38, -0.45);
    const hRing1 = addM(haloGrp, new THREE.RingGeometry(0.82, 0.94, 32), matGlow(THREE, 0x7df5ff, 0.85, { transparent: true, opacity: 0.84, side: THREE.DoubleSide }), 0, 0, 0);
    const hRing2 = addM(haloGrp, new THREE.RingGeometry(1.06, 1.15, 6), matGlow(THREE, 0xffd86b, 0.72, { transparent: true, opacity: 0.7, side: THREE.DoubleSide }), 0, 0, -0.04);
    const codeBand = addM(haloGrp, new THREE.CylinderGeometry(0.98, 0.98, 0.44, 24, 1, true),
      new THREE.MeshBasicMaterial({ map: holoCodeTex, transparent: true, opacity: 0.72, side: THREE.DoubleSide }), 0, 0, 0);
    hRing1.castShadow = false;
    hRing2.castShadow = false;
    codeBand.castShadow = false;

    // 4 Orbiting gold-cyan compute blades (compact radius <= 1.18)
    const bladesOrbit = newGroup(THREE, pivot);
    bladesOrbit.position.set(0, 2.35, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      addM(bladesOrbit, new THREE.BoxGeometry(0.14, 0.72, 0.05), i % 2 === 0 ? cyanGlow : goldMat,
        Math.cos(a) * 1.12, 0, Math.sin(a) * 1.12, 0, -a, 0.25);
    }

    // Right hand wielding levitating Closed-Source Compute Monolith Scepter
    const scepterArm = newGroup(THREE, pivot);
    scepterArm.position.set(-0.78, 2.68, 0.14);
    addM(scepterArm, new THREE.CylinderGeometry(0.12, 0.14, 0.82, 10), robeMat, 0, -0.35, 0.18, 0.45, 0, 0);
    const monolith = newGroup(THREE, scepterArm);
    monolith.position.set(-0.08, -0.25, 0.62);
    addM(monolith, new THREE.BoxGeometry(0.24, 1.35, 0.14), slateMat, 0, 0.35, 0);
    addM(monolith, new THREE.BoxGeometry(0.08, 1.25, 0.18), cyanGlow, 0, 0.35, 0);
    addM(monolith, new THREE.OctahedronGeometry(0.18, 0), goldMat, 0, 1.22, 0);

    // Left cybernetic chrome arm projecting holographic neural-grid orb
    const neuralArm = newGroup(THREE, pivot);
    neuralArm.position.set(0.78, 2.68, 0.14);
    addM(neuralArm, new THREE.CylinderGeometry(0.11, 0.13, 0.78, 10), chromeMat, 0, -0.25, 0.32, 0.82, 0, 0);
    const neuralOrb = newGroup(THREE, neuralArm);
    neuralOrb.position.set(0.06, -0.05, 0.88);
    addM(neuralOrb, new THREE.IcosahedronGeometry(0.24, 1), matGlass(THREE, 0x00f5d4, 0.55, { emissiveIntensity: 0.85, wireframe: true }), 0, 0, 0);
    addM(neuralOrb, new THREE.SphereGeometry(0.11, 10, 8), goldMat, 0, 0, 0);

    g.userData.armMat = cyanGlow;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = 0.18 + Math.sin(elapsed * 2.2) * 0.1 - act.deathT * 1.0;
      pivot.rotation.z = act.hitWave * 0.16;
      pivot.rotation.x = act.atkWave * 0.18 - act.deathT * 0.4;
      hRing1.rotation.z = elapsed * (0.9 + act.atkWave * 2.8);
      hRing2.rotation.z = -elapsed * (1.2 + act.atkWave * 2.2);
      codeBand.rotation.y = elapsed * (1.0 + act.atkWave * 2.4);
      bladesOrbit.rotation.y = -elapsed * (1.3 + act.atkWave * 2.5);
      neuralOrb.rotation.y = elapsed * 2.4;
      neuralArm.position.z = 0.14 + act.atkWave * 0.55;
      scepterArm.rotation.x = -act.atkWave * 0.65;
      aura.rotation.z = elapsed * 0.5;
    });
  }

  /* =========================================================================
   * 9. Bunker Oligarch 2 — cyber_finale_morpheus (幻乐造梦主 · 莫菲斯·金)
   *    Compact width (~2.4) for trio spacing!
   * ========================================================================= */
  function buildMorpheusJin(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const coatMat = matStd(THREE, def.bodyColor || 0x4b1d5c, { roughness: 0.56, metalness: 0.25, emissive: 0x260c38, emissiveIntensity: 0.16 });
    const darkCoat = matStd(THREE, 0x221436, { roughness: 0.62, metalness: 0.22 });
    const goldMat = matMetal(THREE, 0xf0be59, { emissive: 0xa87c24, emissiveIntensity: 0.22 });
    const furMat = matStd(THREE, 0x6c2bb8, { emissive: 0x521ca6, emissiveIntensity: 0.36, roughness: 0.86 });
    const pinkGlow = matGlow(THREE, def.accentColor || 0xff62c8, 0.88);
    const cyanGlow = matGlow(THREE, 0x4ef5ff, 0.82);

    const aura = makeGroundAura(THREE, g, 0.88, 1.28, 0xff62c8, 0.52);

    // Flared royal-plum velvet showman coat
    addM(pivot, latheBody(THREE, [
      [0.02, 0.06], [0.76, 0.14], [0.82, 0.72], [0.46, 1.85], [0.58, 2.75], [0.4, 3.0]
    ], 16), coatMat, 0, 0, 0);
    // Gleaming gold lapels & cuffs
    addM(pivot, new THREE.BoxGeometry(0.46, 1.15, 0.52), goldMat, 0, 2.38, 0.22);
    addM(pivot, new THREE.BoxGeometry(0.28, 1.2, 0.56), darkCoat, 0, 2.35, 0.24);
    // Lush neon-purple fur mantle
    addM(pivot, new THREE.TorusGeometry(0.58, 0.2, 10, 20), furMat, 0, 2.94, -0.02, Math.PI * 0.44, 0, 0);

    // Head: dark violet-streaked hair + glowing magenta-violet Dream-Visor Goggles
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.4, 0.06);
    const faceTex = makeBossFaceTex(THREE, 'face_morpheus', {
      skin: '#d4b4c4', eyeColor: '#d45cff', visor: true, smile: true, blush: false, mouthColor: '#6d2b6c'
    });
    makeFaceHead(THREE, headGrp, 0.34, faceTex, 0, 0);
    addM(headGrp, new THREE.SphereGeometry(0.365, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), matStd(THREE, 0x241438, { emissive: 0x6f2be0, emissiveIntensity: 0.25 }), 0, 0.08, -0.03);
    // 3D visor frame
    addM(headGrp, new THREE.BoxGeometry(0.62, 0.16, 0.24), pinkGlow, 0, 0.04, 0.24);
    addM(headGrp, new THREE.BoxGeometry(0.65, 0.04, 0.26), goldMat, 0, 0.13, 0.24);

    // Theatrical outstretched conductor arms
    const armL = newGroup(THREE, pivot);
    armL.position.set(-0.62, 2.75, 0.12);
    addM(armL, new THREE.CylinderGeometry(0.11, 0.13, 0.85, 10), darkCoat, -0.22, -0.22, 0.24, 0.68, 0, 0.52);
    addM(armL, new THREE.CylinderGeometry(0.14, 0.14, 0.14, 10), goldMat, -0.42, -0.35, 0.52, 0.68, 0, 0.52);

    const armR = newGroup(THREE, pivot);
    armR.position.set(0.62, 2.75, 0.12);
    addM(armR, new THREE.CylinderGeometry(0.11, 0.13, 0.85, 10), darkCoat, 0.22, -0.22, 0.24, 0.68, 0, -0.52);
    addM(armR, new THREE.CylinderGeometry(0.14, 0.14, 0.14, 10), goldMat, 0.42, -0.35, 0.52, 0.68, 0, -0.52);

    // Twin orbiting neon-pink & cyan holographic ribbons
    const ribGrp = newGroup(THREE, pivot);
    ribGrp.position.set(0, 2.25, 0.1);
    const ribA = addM(ribGrp, new THREE.TorusGeometry(1.06, 0.042, 8, 36), pinkGlow, 0, 0, 0, 0.72, 0, 0);
    const ribB = addM(ribGrp, new THREE.TorusGeometry(1.18, 0.036, 8, 36), cyanGlow, 0, 0.08, 0, -0.68, 0, 0);
    ribA.castShadow = false;
    ribB.castShadow = false;

    // 3 Floating iridescent Dopamine Dream-Bubbles / Masks
    const bubbleOrbit = newGroup(THREE, pivot);
    bubbleOrbit.position.set(0, 2.4, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const bColor = i === 0 ? 0xff62c8 : (i === 1 ? 0xb94cff : 0x4ef5ff);
      addM(bubbleOrbit, new THREE.SphereGeometry(0.22, 12, 10), matGlass(THREE, bColor, 0.58, { emissiveIntensity: 0.72 }),
        Math.cos(a) * 1.12, Math.sin(i * 2.1) * 0.48, Math.sin(a) * 1.12);
    }

    g.userData.armMat = pinkGlow;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = 0.16 + Math.sin(elapsed * 2.4) * 0.1 - act.deathT * 1.0;
      pivot.rotation.z = act.hitWave * 0.16;
      pivot.rotation.x = act.atkWave * 0.16 - act.deathT * 0.4;
      ribA.rotation.y = elapsed * (1.5 + act.atkWave * 2.5);
      ribB.rotation.y = -elapsed * (1.3 + act.atkWave * 2.2);
      bubbleOrbit.rotation.y = elapsed * (0.95 + act.atkWave * 2.0);
      // Sweep both arms wide & forward on attack
      armL.rotation.y = Math.sin(elapsed * 2.0) * 0.12 - act.atkWave * 0.65;
      armR.rotation.y = -Math.sin(elapsed * 2.0) * 0.12 + act.atkWave * 0.65;
      ribGrp.position.z = 0.1 + act.atkWave * 0.62;
      aura.rotation.z = -elapsed * 0.55;
    });
  }

  /* =========================================================================
   * 10. Bunker Oligarch 3 — cyber_finale_victor (铁壳永生者 · 维克多·克劳)
   *     Compact width (~2.55) for trio spacing!
   * ========================================================================= */
  function buildVictorKrall(THREE, def) {
    const g = newGroup(THREE, null);
    const pivot = newGroup(THREE, g);

    const armorMat = matMetal(THREE, 0x4b5663, { metalness: 0.72, roughness: 0.38, emissive: 0x26323d, emissiveIntensity: 0.24 });
    const bronzeMat = matMetal(THREE, 0xc28a45, { metalness: 0.85, roughness: 0.3, emissive: 0x6b4518, emissiveIntensity: 0.14 });
    const mintGlow = matGlow(THREE, def.emissiveColor || 0x45c49e, 0.88);
    const amberGlow = matGlow(THREE, 0xff8a30, 0.92);
    const domeMat = matGlass(THREE, 0xb6e8ff, 0.36, { emissiveIntensity: 0.2, roughness: 0.08 });
    const shieldMat = matGlass(THREE, 0x45c49e, 0.45, { emissiveIntensity: 0.62 });

    const aura = makeGroundAura(THREE, g, 0.92, 1.32, 0x45c49e, 0.52);

    // Armored hydraulic legs planted at y = 0
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.CylinderGeometry(0.24, 0.28, 1.05, 10), armorMat, s * 0.38, 0.88, 0);
      addM(pivot, new THREE.CylinderGeometry(0.28, 0.32, 0.28, 10), bronzeMat, s * 0.38, 0.16, 0.06);
      addM(pivot, new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), bronzeMat, s * 0.56, 0.72, -0.14);
    }

    // Massive plated chest with emerald-mint bio-containment core & amber exhaust vents
    addM(pivot, new THREE.BoxGeometry(1.42, 1.48, 0.96), armorMat, 0, 2.15, 0);
    addM(pivot, new THREE.BoxGeometry(1.48, 0.18, 1.02), bronzeMat, 0, 2.66, 0);
    addM(pivot, new THREE.CylinderGeometry(0.28, 0.28, 0.18, 14), mintGlow, 0, 2.18, 0.48, Math.PI / 2, 0, 0);
    addM(pivot, new THREE.TorusGeometry(0.32, 0.045, 8, 18), bronzeMat, 0, 2.18, 0.48);

    // Bulky pauldrons with glowing amber vents
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.SphereGeometry(0.42, 12, 10), armorMat, s * 0.88, 2.75, 0, 0, 0, 0, 0.95, 0.95, 1.15);
      addM(pivot, new THREE.BoxGeometry(0.26, 0.1, 0.1), amberGlow, s * 0.88, 2.72, 0.38);
    }

    // Dorsal life-support canisters
    for (const s of [-1, 1]) {
      addM(pivot, new THREE.CylinderGeometry(0.18, 0.18, 1.15, 10), bronzeMat, s * 0.32, 2.35, -0.62);
      addM(pivot, new THREE.CylinderGeometry(0.12, 0.12, 0.78, 10), mintGlow, s * 0.32, 2.35, -0.72);
    }

    // Pressurized transparent glass helmet dome over respirator mask & amber cyber-eye
    const headGrp = newGroup(THREE, pivot);
    headGrp.position.set(0, 3.25, 0.04);
    addM(headGrp, new THREE.SphereGeometry(0.28, 14, 12), matStd(THREE, 0x9c8e88, { roughness: 0.7 }), 0, 0, 0);
    addM(headGrp, new THREE.BoxGeometry(0.28, 0.2, 0.22), armorMat, 0, -0.1, 0.2);
    addM(headGrp, new THREE.SphereGeometry(0.055, 8, 8), amberGlow, 0.09, 0.06, 0.25);
    addM(headGrp, new THREE.TorusGeometry(0.44, 0.08, 8, 20), bronzeMat, 0, -0.26, 0, Math.PI / 2, 0, 0);
    const dome = addM(headGrp, new THREE.SphereGeometry(0.46, 18, 14), domeMat, 0, 0.02, 0);
    dome.castShadow = false;

    // Twin curved breathing hoses (TubeGeometry) feeding into chest
    for (const s of [-1, 1]) {
      const hose = taperedTube(THREE, [
        [s * 0.12, 3.12, 0.26],
        [s * 0.38, 2.75, 0.56],
        [s * 0.42, 2.38, 0.48]
      ], 0.055, 14, 8);
      addM(pivot, hose, armorMat, 0, 0, 0);
    }

    // Right arm: Heavy Quarantine Clamp Gauntlet
    const clampArm = newGroup(THREE, pivot);
    clampArm.position.set(-0.92, 2.45, 0.12);
    addM(clampArm, new THREE.CylinderGeometry(0.2, 0.18, 0.92, 10), armorMat, 0, -0.38, 0.22, 0.55, 0, 0);
    addM(clampArm, new THREE.BoxGeometry(0.32, 0.32, 0.48), bronzeMat, 0, -0.58, 0.65);
    addM(clampArm, new THREE.BoxGeometry(0.1, 0.22, 0.35), amberGlow, -0.14, -0.58, 0.96);
    addM(clampArm, new THREE.BoxGeometry(0.1, 0.22, 0.35), amberGlow, 0.14, -0.58, 0.96);

    // Left arm: Hex-Grid Iron Curtain Shield
    const shieldArm = newGroup(THREE, pivot);
    shieldArm.position.set(0.92, 2.45, 0.14);
    addM(shieldArm, new THREE.CylinderGeometry(0.2, 0.18, 0.85, 10), armorMat, 0, -0.32, 0.22, 0.6, 0, 0);
    const shield = newGroup(THREE, shieldArm);
    shield.position.set(0.14, -0.32, 0.72);
    addM(shield, new THREE.CylinderGeometry(0.76, 0.76, 0.08, 6), shieldMat, 0, 0, 0, Math.PI / 2, 0, 0);
    addM(shield, new THREE.TorusGeometry(0.76, 0.06, 6, 6), bronzeMat, 0, 0, 0.02, 0, 0, Math.PI / 6);

    g.userData.armMat = mintGlow;

    return makeCtrl(def.id, g, (_dt, elapsed, act) => {
      pivot.position.y = Math.sin(elapsed * 1.9) * 0.03 - act.deathT * 0.95;
      pivot.rotation.z = act.hitWave * 0.14;
      pivot.rotation.x = act.atkWave * 0.22 - act.deathT * 0.45;
      // Slam Iron Curtain Shield & Clamp forward on attack
      clampArm.rotation.x = -0.05 - act.atkWave * 0.78;
      clampArm.position.z = 0.12 + act.atkWave * 0.48;
      shieldArm.position.z = 0.14 + act.atkWave * 0.56;
      aura.rotation.z = elapsed * 0.35;
    });
  }

  /* =========================================================================
   * Registry & Public API
   * ========================================================================= */
  const BOSS_BUILDERS = {
    vangogh_sunflower_spirit: buildVanGoghSunflowerSpirit,
    qingming_qilin_guardian: buildQingmingQilinGuardian,
    cyber_overlord: buildCyberOverlord,
    egypt_spirit_guardian: buildEgyptSpiritGuardian,
    pyro_overlord: buildPyroOverlord,
    crystal_chakra_guardian: buildCrystalChakraGuardian,
    celestial_guardian: buildCelestialGuardian,
    cyber_finale_darry: buildDarryAurt,
    cyber_finale_morpheus: buildMorpheusJin,
    cyber_finale_victor: buildVictorKrall
  };

  function hasBoss(id) {
    return Object.prototype.hasOwnProperty.call(BOSS_BUILDERS, String(id || ''));
  }

  function listBosses() {
    return Object.keys(BOSS_BUILDERS);
  }

  function buildBoss(THREE, def, _opts) {
    const id = def && def.id ? String(def.id) : '';
    const fn = BOSS_BUILDERS[id];
    if (typeof fn !== 'function') return null;
    return fn(THREE, def || {});
  }

  const api = {
    hasBoss,
    listBosses,
    buildBoss,
    create: buildBoss
  };

  global.GHIBLI_BOSS_MODELS = api;
  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BossModels = api;
})(typeof window !== 'undefined' ? window : globalThis);
