(function (global) {
  'use strict';

  const faceTextureCache = new Map();

  function getStylizedFaceTexture(THREE, variant = 'villager') {
    const key = String(variant || 'villager');
    if (faceTextureCache.has(key)) return faceTextureCache.get(key);

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    // Soft cheek blush
    const blushColor = key === 'fox_envoy'
      ? 'rgba(248, 134, 178, 0.72)'
      : (key === 'light_elder' ? 'rgba(176, 196, 255, 0.52)' : 'rgba(255, 148, 142, 0.68)');
    const blushEdge = key === 'light_elder' ? 'rgba(176, 196, 255, 0)' : 'rgba(255, 148, 142, 0)';
    for (const cx of [102, 154]) {
      const blush = ctx.createRadialGradient(cx, 138, 1, cx, 138, 14);
      blush.addColorStop(0, blushColor);
      blush.addColorStop(1, blushEdge);
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.arc(cx, 138, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    if (key === 'blindfold') {
      // Crisp silk blindfold ribbon across eyes with subtle fabric sheen folds
      const bandGrad = ctx.createLinearGradient(0, 108, 0, 134);
      bandGrad.addColorStop(0, '#f4f7fb');
      bandGrad.addColorStop(0.5, '#ffffff');
      bandGrad.addColorStop(1, '#dce6ef');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(42, 108, 172, 26);

      ctx.strokeStyle = 'rgba(130, 152, 172, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(42, 109);
      ctx.lineTo(214, 109);
      ctx.moveTo(42, 133);
      ctx.lineTo(214, 133);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(162, 184, 204, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(64, 117);
      ctx.quadraticCurveTo(128, 121, 192, 116);
      ctx.moveTo(70, 125);
      ctx.quadraticCurveTo(128, 129, 188, 124);
      ctx.stroke();
    } else {
      // Eyes
      const eyeW = key === 'child' || key === 'fairy' ? 6.0 : (key === 'fox_envoy' ? 6.4 : 5.3);
      const eyeH = key === 'child' || key === 'fairy' ? 7.6 : (key === 'fox_envoy' ? 5.6 : 6.7);
      const eyeFill = key === 'fox_envoy'
        ? '#b86814'
        : (key === 'fairy' ? '#2c1f2e' : (key === 'light_elder' ? '#3b3f8c' : '#261b17'));

      for (const idx of [0, 1]) {
        const ex = idx === 0 ? 111 : 145;
        ctx.fillStyle = eyeFill;
        ctx.beginPath();
        ctx.ellipse(ex, 122, eyeW, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();

        if (key === 'fox_envoy') {
          ctx.strokeStyle = '#c43e6a';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          const dir = idx === 0 ? -1 : 1;
          ctx.moveTo(ex, 117);
          ctx.lineTo(ex + dir * 10, 114);
          ctx.stroke();
        }

        // Specular catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 1.9, 119.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 1.6, 124.8, 1.0, 0, Math.PI * 2);
        ctx.fill();

        // Eyebrows
        ctx.strokeStyle = key === 'light_elder'
          ? '#eef4ff'
          : (key === 'elder' ? '#e2e6ea' : (key === 'fox_envoy' ? '#9e7c8c' : '#4a3226'));
        ctx.lineWidth = key === 'elder' || key === 'light_elder' ? 3.2 : 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 6.5, 110);
        ctx.quadraticCurveTo(ex, 106.5, ex + 6.5, 110);
        ctx.stroke();
      }
    }

    // Fairy forehead blossom mark (huadian) or Light Elder 4-point star mark
    if (key === 'fairy') {
      ctx.fillStyle = '#e64d84';
      ctx.beginPath();
      ctx.arc(128, 103, 3.0, 0, Math.PI * 2);
      ctx.fill();
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 3.8, 103 + Math.sin(a) * 3.8, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (key === 'light_elder') {
      ctx.fillStyle = '#dbeafe';
      ctx.beginPath();
      ctx.moveTo(128, 96);
      ctx.lineTo(130.2, 100.2);
      ctx.lineTo(134.5, 102);
      ctx.lineTo(130.2, 103.8);
      ctx.lineTo(128, 108);
      ctx.lineTo(125.8, 103.8);
      ctx.lineTo(121.5, 102);
      ctx.lineTo(125.8, 100.2);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle nose
    ctx.strokeStyle = key === 'light_elder' ? 'rgba(124, 132, 200, 0.45)' : 'rgba(165, 102, 86, 0.5)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(128, 130);
    ctx.lineTo(126, 135.5);
    ctx.stroke();

    // Mouth / Elder mustache & beard (light_elder keeps a serene beardless smile)
    if (key === 'elder') {
      ctx.fillStyle = '#eef1f4';
      ctx.beginPath();
      ctx.ellipse(121, 141, 8.5, 3.8, -0.15, 0, Math.PI * 2);
      ctx.ellipse(135, 141, 8.5, 3.8, 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(116, 145);
      ctx.quadraticCurveTo(128, 168, 140, 145);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = key === 'fairy' || key === 'fox_envoy'
        ? '#c94c72'
        : (key === 'light_elder' ? '#7c84c8' : '#9c4e46');
      ctx.lineWidth = key === 'child' ? 2.8 : 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(128, 141, key === 'child' ? 9.5 : 8.0, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    faceTextureCache.set(key, tex);
    return tex;
  }

  /* ------------------------------------------------------------------------
   * Shared faces for every world's figures (NPCs, pedestrians, villagers…)
   *
   * makeFaceMaterial(THREE, { variant, skin, emissive, roughness })
   *   -> a material carrying the hand-drawn face, tinted by the skin colour.
   * applyFace(THREE, headMesh, { variant, skin, facing, emissive })
   *   -> puts the face on an existing head. Sphere-like heads get the face
   *      turned toward `facing` ('+z' default, '-z', '+x', '-x'); box heads get
   *      it on that side only. Variants: villager, child, elder, fairy,
   *      fox_envoy, blindfold.
   * ---------------------------------------------------------------------- */
  const FACE_FACING_YAW = { '+x': 0, '+z': -Math.PI / 2, '-x': Math.PI, '-z': Math.PI / 2 };

  function makeFaceMaterial(THREE, opts = {}) {
    const skin = opts.skin !== undefined ? opts.skin : 0xfee4ce;
    const mat = new THREE.MeshStandardMaterial({
      color: skin,
      map: getStylizedFaceTexture(THREE, opts.variant || 'villager'),
      roughness: opts.roughness !== undefined ? opts.roughness : 0.55
    });
    if (opts.emissive !== undefined) {
      mat.emissive = new THREE.Color(opts.emissive);
      mat.emissiveIntensity = opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.25;
    }
    if (opts.transparent) {
      mat.transparent = true;
      mat.opacity = opts.opacity !== undefined ? opts.opacity : 0.85;
    }
    return mat;
  }

  function applyFace(THREE, head, opts = {}) {
    if (!head || !head.isMesh) return head;
    const prev = Array.isArray(head.material) ? head.material[0] : head.material;
    const skin = opts.skin !== undefined ? opts.skin : (prev && prev.color ? prev.color.getHex() : 0xfee4ce);
    const faceMat = makeFaceMaterial(THREE, Object.assign({}, opts, { skin }));
    const facing = opts.facing || '+z';
    const geo = head.geometry;
    if (geo && geo.type === 'BoxGeometry') {
      // Box faces are ordered +x, -x, +y, -y, +z, -z: only the facing side gets the drawing.
      const plain = prev && prev.clone ? prev.clone() : new THREE.MeshStandardMaterial({ color: skin, roughness: 0.6 });
      const sides = ['+x', '-x', '+y', '-y', '+z', '-z'].map((k) => (k === facing ? faceMat : plain));
      head.material = sides;
    } else {
      head.material = faceMat;
      head.rotation.y += FACE_FACING_YAW[facing] !== undefined ? FACE_FACING_YAW[facing] : FACE_FACING_YAW['+z'];
    }
    return head;
  }

  /* ------------------------------------------------------------------------
   * Role outfits for world mentors (NPC_OUTFITS below picks one per NPC id)
   * A small kit of hats, held props and extras placed on buildHumanoidBase().
   * Figure faces +z; right hand ≈ (+0.46, 1.0, 0.2), left hand ≈ (-0.46, 1.0, 0.2).
   * ---------------------------------------------------------------------- */
  const std = (THREE, color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, extra));
  const glow = (THREE, color, intensity = 0.6, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.35 }, extra));
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE_REF.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  let THREE_REF = null;

  const HATS = {
    beret(T, c) { const g = new T.Group(); const top = mesh(new T.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), std(T, c)); top.scale.set(1.15, 0.5, 1.15); top.position.set(-0.05, 2.02, 0); top.rotation.z = 0.25; g.add(top, mesh(new T.SphereGeometry(0.035, 8, 6), std(T, c), -0.05, 2.2, 0)); return g; },
    straw(T, c = 0xe8c66a) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.62, 0.62, 0.03, 20), std(T, c), 0, 2.02, 0), mesh(new T.CylinderGeometry(0.26, 0.3, 0.24, 16), std(T, c), 0, 2.14, 0), mesh(new T.CylinderGeometry(0.305, 0.305, 0.05, 16), std(T, 0x5a3a24), 0, 2.06, 0)); return g; },
    conical(T, c = 0xcfae6a) { const h = mesh(new T.ConeGeometry(0.66, 0.36, 18, 1, true), std(T, c, { side: T.DoubleSide }), 0, 2.12, 0); return h; },
    futou(T, c = 0x1d1d22) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.3, 0.32, 0.3, 14), std(T, c), 0, 2.08, 0)); for (const s of [-1, 1]) { const wing = mesh(new T.BoxGeometry(0.62, 0.035, 0.07), std(T, c), s * 0.56, 2.12, -0.04); g.add(wing); } return g; },
    scholar(T, c = 0x2a2a30) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.28, 0.31, 0.22, 14), std(T, c), 0, 2.06, 0), mesh(new T.BoxGeometry(0.46, 0.05, 0.46), std(T, c), 0, 2.2, 0)); return g; },
    cap(T, c = 0x213a66, band = 0xe8c15a) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.3, 0.33, 0.22, 16), std(T, c), 0, 2.05, 0), mesh(new T.CylinderGeometry(0.335, 0.335, 0.05, 16), std(T, band, { metalness: 0.5 }), 0, 1.98, 0)); const brim = mesh(new T.BoxGeometry(0.34, 0.03, 0.2), std(T, 0x111318), 0, 1.95, 0.3); g.add(brim); return g; },
    pith(T, c = 0xd8c08a) { const g = new T.Group(); const dome = mesh(new T.SphereGeometry(0.36, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), std(T, c)); dome.position.y = 1.96; g.add(dome, mesh(new T.CylinderGeometry(0.52, 0.52, 0.03, 20), std(T, c), 0, 1.97, 0), mesh(new T.CylinderGeometry(0.365, 0.365, 0.05, 16), std(T, 0x6a4a2a), 0, 2.0, 0)); return g; },
    nemes(T, c = 0x2a62b8, stripe = 0xe9c35a) { const g = new T.Group(); const hood = mesh(new T.SphereGeometry(0.37, 16, 12, Math.PI / 2 + 1.13, Math.PI * 2 - 2.26, 0, Math.PI * 0.62), std(T, c, { side: T.DoubleSide })); hood.position.y = 1.82; g.add(hood); for (const s of [-1, 1]) { const flap = mesh(new T.BoxGeometry(0.16, 0.6, 0.08), std(T, stripe), s * 0.3, 1.5, 0.1); g.add(flap); } g.add(mesh(new T.CylinderGeometry(0.375, 0.375, 0.06, 16), std(T, stripe, { metalness: 0.6 }), 0, 1.98, 0)); return g; },
    headscarf(T, c = 0xf3ead8) { const g = new T.Group(); const s = mesh(new T.SphereGeometry(0.355, 16, 12, Math.PI / 2 + 1.13, Math.PI * 2 - 2.26, 0, Math.PI * 0.6), std(T, c, { side: T.DoubleSide })); s.position.set(0, 1.81, -0.02); s.scale.set(1.04, 1.06, 1.06); const knot = mesh(new T.SphereGeometry(0.07, 8, 6), std(T, c), 0, 1.66, -0.33); g.add(s, knot); return g; },
    hood(T, c = 0x3a2a5c) { const h = mesh(new T.SphereGeometry(0.4, 16, 12, Math.PI / 2 + 1.13, Math.PI * 2 - 2.26, 0, Math.PI * 0.7), std(T, c, { side: T.DoubleSide })); h.position.set(0, 1.79, -0.03); h.scale.set(1.02, 1.1, 1.06); return h; },
    helmetHorned(T, c = 0x8a8f99) { const g = new T.Group(); const dome = mesh(new T.SphereGeometry(0.36, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), std(T, c, { metalness: 0.6, roughness: 0.35 })); dome.position.y = 1.86; g.add(dome); for (const s of [-1, 1]) { const horn = mesh(new T.ConeGeometry(0.07, 0.42, 8), std(T, 0xf2e6c8), s * 0.36, 2.12, 0); horn.rotation.z = -s * 0.7; g.add(horn); } return g; },
    spaceHelmet(T) { const g = new T.Group(); const glass = mesh(new T.SphereGeometry(0.46, 18, 14), new T.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.2, depthWrite: false })); glass.position.y = 1.8; glass.castShadow = false; g.add(glass, mesh(new T.TorusGeometry(0.4, 0.06, 8, 20), std(T, 0xe9e9ee, { metalness: 0.5 }), 0, 1.42, 0)); g.children[1].rotation.x = Math.PI / 2; return g; },
    visor(T, c = 0x31e6ff) { const g = new T.Group(); const band = mesh(new T.TorusGeometry(0.335, 0.035, 8, 28), glow(T, c, 1.1)); band.position.set(0, 1.84, 0); band.rotation.x = Math.PI / 2; g.add(band, mesh(new T.BoxGeometry(0.44, 0.09, 0.05), glow(T, c, 1.3, { transparent: true, opacity: 0.85 }), 0, 1.84, 0.31)); return g; },
    goggles(T) { const g = new T.Group(); for (const s of [-1, 1]) { const lens = mesh(new T.CylinderGeometry(0.075, 0.075, 0.06, 12), std(T, 0xc7a46a, { metalness: 0.7, roughness: 0.3 }), s * 0.12, 2.02, 0.22); lens.rotation.x = Math.PI / 2; g.add(lens); } g.add(mesh(new T.TorusGeometry(0.34, 0.025, 6, 20), std(T, 0x3a2a20), 0, 2.0, 0)); g.children[2].rotation.x = Math.PI / 2; return g; },
    halo(T, c = 0xffe9a8) { const h = mesh(new T.TorusGeometry(0.3, 0.035, 8, 28), glow(T, c, 1.2), 0, 2.32, -0.05); h.rotation.x = Math.PI / 2 - 0.2; return h; },
    crown(T, c = 0xe9c35a) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.26, 0.28, 0.14, 12, 1, true), std(T, c, { metalness: 0.75, roughness: 0.3, side: T.DoubleSide }), 0, 2.08, 0)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(mesh(new T.ConeGeometry(0.05, 0.16, 6), std(T, c, { metalness: 0.75, roughness: 0.3 }), Math.cos(a) * 0.26, 2.22, Math.sin(a) * 0.26)); } return g; },
    tiara(T, c = 0xe0b0ff) { const g = new T.Group(); const band = mesh(new T.TorusGeometry(0.32, 0.025, 6, 24, Math.PI), std(T, 0xf4f0ff, { metalness: 0.6, roughness: 0.25 }), 0, 1.98, 0); band.rotation.y = Math.PI; band.rotation.x = -0.25; g.add(band); const gem = mesh(new T.OctahedronGeometry(0.09, 0), glow(T, c, 0.9), 0, 2.12, 0.28); g.add(gem); return g; },
    bun(T, c = 0x261d24, pin = 0xe9c35a) { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(0.15, 12, 10), std(T, c), 0, 2.15, -0.08)); const p = mesh(new T.CylinderGeometry(0.015, 0.015, 0.4, 6), std(T, pin, { metalness: 0.6 }), 0, 2.17, -0.08); p.rotation.z = 1.3; g.add(p); return g; },
    beanie(T, c = 0x6a4a3a) { const b = mesh(new T.SphereGeometry(0.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), std(T, c)); b.position.y = 1.9; return b; },
    wizard(T, c = 0x3a2a6c) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.5, 0.5, 0.03, 20), std(T, c), 0, 2.0, 0), mesh(new T.ConeGeometry(0.3, 0.7, 16), std(T, c), 0, 2.36, 0)); return g; }
  };

  const PROPS = {
    paletteBrush(T) { const g = new T.Group(); const pal = mesh(new T.CylinderGeometry(0.22, 0.22, 0.03, 18), std(T, 0xc89a62), -0.46, 1.08, 0.24); pal.rotation.x = Math.PI / 2 - 0.4; g.add(pal); [0xe23b3b, 0xf0c63a, 0x2f6fd8, 0x3cb371].forEach((c, i) => { const dab = mesh(new T.SphereGeometry(0.035, 6, 5), std(T, c), -0.46 + Math.cos(i * 1.3) * 0.12, 1.1 + Math.sin(i * 1.3) * 0.1, 0.27); g.add(dab); }); const brush = mesh(new T.CylinderGeometry(0.015, 0.02, 0.5, 6), std(T, 0x6e4736), 0.46, 1.1, 0.24); brush.rotation.z = -0.5; g.add(brush, mesh(new T.ConeGeometry(0.03, 0.08, 6), std(T, 0x2f6fd8), 0.58, 1.31, 0.24)); return g; },
    wheat(T) { const g = new T.Group(); for (let i = 0; i < 7; i++) { const s = mesh(new T.CylinderGeometry(0.01, 0.01, 0.7, 4), std(T, 0xd9b44a), 0.44 + (i - 3) * 0.02, 1.15, 0.22); s.rotation.z = (i - 3) * 0.08; g.add(s, mesh(new T.SphereGeometry(0.035, 6, 4), std(T, 0xe8c45a), 0.44 + (i - 3) * 0.05, 1.5, 0.22)); } return g; },
    satchel(T, c = 0x6a4428) { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(0.34, 0.26, 0.12), std(T, c), 0.38, 0.9, 0.12)); const strap = mesh(new T.TorusGeometry(0.5, 0.02, 4, 24, Math.PI), std(T, c), 0.05, 1.3, 0.05); strap.rotation.z = -0.7; g.add(strap); const letter = mesh(new T.BoxGeometry(0.2, 0.13, 0.01), std(T, 0xfbf4e2), 0.38, 1.08, 0.2); letter.rotation.z = 0.2; g.add(letter); return g; },
    teapot(T, c = 0x6f9a8a) { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(0.14, 12, 10), std(T, c, { roughness: 0.3 }), 0.46, 1.0, 0.24)); const spout = mesh(new T.CylinderGeometry(0.02, 0.035, 0.16, 6), std(T, c), 0.6, 1.02, 0.24); spout.rotation.z = -1.0; g.add(spout, mesh(new T.SphereGeometry(0.035, 6, 5), std(T, c), 0.46, 1.15, 0.24)); return g; },
    oar(T) { const g = new T.Group(); const pole = mesh(new T.CylinderGeometry(0.03, 0.03, 2.0, 8), std(T, 0x8a6a46), 0.48, 1.0, 0.18); pole.rotation.z = 0.12; const blade = mesh(new T.BoxGeometry(0.16, 0.5, 0.03), std(T, 0x8a6a46), 0.36, 0.05, 0.18); g.add(pole, blade); return g; },
    scroll(T) { const g = new T.Group(); const paper = mesh(new T.CylinderGeometry(0.06, 0.06, 0.46, 10), std(T, 0xf6ecd2), 0.44, 1.02, 0.24); paper.rotation.z = Math.PI / 2; g.add(paper); for (const s of [-1, 1]) { const end = mesh(new T.CylinderGeometry(0.075, 0.075, 0.04, 10), std(T, 0x8a3a2a), 0.44 + s * 0.25, 1.02, 0.24); end.rotation.z = Math.PI / 2; g.add(end); } return g; },
    basket(T) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.2, 0.15, 0.18, 12, 1, true), std(T, 0xb08a4a, { side: T.DoubleSide }), -0.46, 0.92, 0.22)); for (let i = 0; i < 4; i++) g.add(mesh(new T.SphereGeometry(0.06, 6, 5), std(T, [0x4eb87d, 0x7fd06a, 0xe88aa8, 0x5ca86a][i]), -0.46 + (i - 1.5) * 0.08, 1.02, 0.22)); const handle = mesh(new T.TorusGeometry(0.16, 0.015, 4, 14, Math.PI), std(T, 0xb08a4a), -0.46, 1.0, 0.22); g.add(handle); return g; },
    trowel(T) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.02, 0.025, 0.2, 6), std(T, 0x6e4736), 0.46, 1.0, 0.24)); const blade = mesh(new T.ConeGeometry(0.07, 0.2, 4), std(T, 0xb6bcc4, { metalness: 0.8, roughness: 0.3 }), 0.46, 0.82, 0.24); blade.rotation.x = Math.PI; g.add(blade); return g; },
    astrolabe(T) { const g = new T.Group(); const r1 = mesh(new T.TorusGeometry(0.18, 0.02, 6, 24), std(T, 0xe9c35a, { metalness: 0.8, roughness: 0.25 }), 0.46, 1.12, 0.26); const r2 = r1.clone(); r2.rotation.y = Math.PI / 2; const core = mesh(new T.SphereGeometry(0.05, 8, 6), glow(T, 0x9fd8ff, 0.8), 0.46, 1.12, 0.26); g.add(r1, r2, core); return g; },
    setSquare(T) { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(0.04, 0.42, 0.03), std(T, 0xc9a46a), 0.46, 1.08, 0.24), mesh(new T.BoxGeometry(0.3, 0.04, 0.03), std(T, 0xc9a46a), 0.59, 0.89, 0.24)); return g; },
    tablet(T, c = 0x31e6ff) { const g = new T.Group(); const slab = mesh(new T.BoxGeometry(0.3, 0.4, 0.03), std(T, 0x1c2330), -0.44, 1.08, 0.26); slab.rotation.x = -0.4; const screen = mesh(new T.BoxGeometry(0.26, 0.34, 0.005), glow(T, c, 0.9), -0.44, 1.085, 0.282); screen.rotation.x = -0.4; g.add(slab, screen); return g; },
    stoneTablet(T) { const g = new T.Group(); const slab = mesh(new T.BoxGeometry(0.32, 0.42, 0.06), std(T, 0xd8c8a0), -0.44, 1.06, 0.26); slab.rotation.x = -0.3; g.add(slab); for (let i = 0; i < 5; i++) g.add(mesh(i % 2 ? new T.BoxGeometry(0.08, 0.025, 0.01) : new T.SphereGeometry(0.02, 6, 4), std(T, 0x6a4a2a), -0.52 + i * 0.04, 1.12 - (i % 3) * 0.07, 0.3)); return g; },
    wrench(T) { const g = new T.Group(); const handle = mesh(new T.BoxGeometry(0.05, 0.42, 0.03), std(T, 0xb6bcc4, { metalness: 0.8, roughness: 0.3 }), 0.46, 1.0, 0.24); handle.rotation.z = -0.3; const head = mesh(new T.TorusGeometry(0.06, 0.025, 6, 12, Math.PI * 1.5), std(T, 0xb6bcc4, { metalness: 0.8, roughness: 0.3 }), 0.53, 1.22, 0.24); g.add(handle, head); return g; },
    gear(T) { const g = new T.Group(); const ring = mesh(new T.TorusGeometry(0.1, 0.035, 6, 16), std(T, 0xc9a04a, { metalness: 0.8, roughness: 0.3 }), -0.46, 1.06, 0.26); g.add(ring); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(mesh(new T.BoxGeometry(0.04, 0.04, 0.04), std(T, 0xc9a04a, { metalness: 0.8 }), -0.46 + Math.cos(a) * 0.14, 1.06 + Math.sin(a) * 0.14, 0.26)); } return g; },
    staffOrb(T, c = 0xbfe9ff) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.028, 0.035, 1.8, 8), std(T, 0x6e4736), 0.48, 0.95, 0.22), mesh(new T.SphereGeometry(0.12, 12, 10), glow(T, c, 0.9), 0.48, 1.92, 0.22)); return g; },
    crystalStaff(T, c = 0xe0b0ff) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.025, 0.032, 1.8, 8), std(T, 0xf4f0ff, { metalness: 0.5, roughness: 0.3 }), 0.48, 0.95, 0.22)); const gem = mesh(new T.OctahedronGeometry(0.15, 0), glow(T, c, 0.8, { transparent: true, opacity: 0.9 }), 0.48, 1.96, 0.22); gem.scale.y = 1.5; g.add(gem); return g; },
    crystalOrb(T, c = 0x8f8cff) { return mesh(new T.IcosahedronGeometry(0.15, 1), glow(T, c, 0.9, { transparent: true, opacity: 0.85 }), -0.44, 1.12, 0.3); },
    lantern(T, c = 0xff8a3a) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.11, 0.11, 0.2, 8), glow(T, c, 1.0), -0.46, 0.95, 0.24), mesh(new T.ConeGeometry(0.13, 0.08, 8), std(T, 0x3a2a20), -0.46, 1.09, 0.24)); return g; },
    flute(T) { const f = mesh(new T.CylinderGeometry(0.02, 0.02, 0.62, 8), std(T, 0x9a6a3a), 0.2, 1.62, 0.36); f.rotation.z = Math.PI / 2 - 0.15; return f; },
    book(T, c = 0x4a2a6c) { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(0.3, 0.06, 0.24), std(T, c), -0.44, 1.06, 0.28), mesh(new T.BoxGeometry(0.26, 0.065, 0.2), glow(T, 0xb48cff, 0.6), -0.44, 1.065, 0.28)); return g; },
    plant(T) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.1, 0.08, 0.14, 10), std(T, 0xb46a3a), -0.46, 0.95, 0.24)); for (let i = 0; i < 4; i++) { const leaf = mesh(new T.SphereGeometry(0.07, 6, 5), std(T, 0x4fbf6a), -0.46 + Math.cos(i * 1.6) * 0.06, 1.08 + i * 0.02, 0.24 + Math.sin(i * 1.6) * 0.06); leaf.scale.y = 1.6; g.add(leaf); } return g; },
    egg(T) { const e = mesh(new T.SphereGeometry(0.15, 14, 12), std(T, 0x9fd88a, { roughness: 0.4 }), -0.46, 1.04, 0.26); e.scale.y = 1.3; return e; },
    lance(T) { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(0.025, 0.025, 2.1, 8), std(T, 0x6e4736), 0.48, 1.05, 0.2), mesh(new T.ConeGeometry(0.06, 0.24, 8), std(T, 0xc9ccd4, { metalness: 0.85, roughness: 0.25 }), 0.48, 2.2, 0.2)); return g; },
    sword(T) { const g = new T.Group(); const blade = mesh(new T.BoxGeometry(0.05, 0.8, 0.02), std(T, 0xe6ecf2, { metalness: 0.9, roughness: 0.2 }), 0.46, 1.25, 0.24); g.add(blade, mesh(new T.BoxGeometry(0.22, 0.04, 0.05), std(T, 0xe9c35a, { metalness: 0.7 }), 0.46, 0.85, 0.24)); return g; },
    gourd(T) { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(0.11, 10, 8), std(T, 0xd9a84a), 0.44, 0.9, 0.22), mesh(new T.SphereGeometry(0.075, 10, 8), std(T, 0xd9a84a), 0.44, 1.05, 0.22)); return g; },
    beads(T) { const g = new T.Group(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.add(mesh(new T.SphereGeometry(0.03, 6, 5), std(T, 0x8a4a2a), Math.cos(a) * 0.3, 1.42 + Math.sin(a) * 0.05 - 0.05, Math.sin(a) * 0.3 + 0.05)); } return g; },
    holoOrb(T, c = 0xffd76a) { return mesh(new T.SphereGeometry(0.13, 12, 10), glow(T, c, 1.2, { transparent: true, opacity: 0.8 }), -0.44, 1.16, 0.32); }
  };

  const EXTRAS = {
    cape(T, c) { const cp = mesh(new T.CylinderGeometry(0.34, 0.62, 1.4, 16, 1, true, Math.PI * 0.6, Math.PI * 0.8), std(T, c, { side: T.DoubleSide }), 0, 0.86, -0.04); return cp; },
    apron(T, c = 0xf2ead8) { const a = mesh(new T.BoxGeometry(0.44, 0.7, 0.03), std(T, c), 0, 0.82, 0.28); a.rotation.x = -0.32; return a; },
    beard(T, c = 0xeef1f4) { const b = mesh(new T.ConeGeometry(0.16, 0.34, 10), std(T, c), 0, 1.52, 0.24); b.rotation.x = Math.PI + 0.25; return b; },
    shoulderPads(T, c = 0xc9a04a) { const g = new T.Group(); for (const s of [-1, 1]) g.add(mesh(new T.SphereGeometry(0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), std(T, c, { metalness: 0.6, roughness: 0.35 }), s * 0.3, 1.5, 0)); return g; },
    backpack(T, c = 0xd8dde4) { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(0.44, 0.5, 0.22), std(T, c, { metalness: 0.3 }), 0, 1.25, -0.34), mesh(new T.CylinderGeometry(0.05, 0.05, 0.4, 8), glow(T, 0x7fe0ff, 0.6), 0.15, 1.3, -0.47)); return g; },
    necklace(T, c = 0xe9c35a) { const n = mesh(new T.TorusGeometry(0.27, 0.04, 6, 24), std(T, c, { metalness: 0.7, roughness: 0.3 }), 0, 1.5, 0.02); n.rotation.x = Math.PI / 2 - 0.35; return n; },
    collar(T, c = 0xe9c35a) { const n = mesh(new T.CylinderGeometry(0.3, 0.38, 0.1, 18, 1, true), std(T, c, { metalness: 0.6, roughness: 0.3, side: T.DoubleSide }), 0, 1.54, 0); return n; },
    chakraGem(T, c) { return mesh(new T.OctahedronGeometry(0.08, 0), glow(T, c, 1.0), 0, 1.3, 0.3); },
    thirdEye(T, c = 0x8f8cff) { return mesh(new T.OctahedronGeometry(0.045, 0), glow(T, c, 1.2), 0, 1.92, 0.31); },
    scarf(T, c) { const s = mesh(new T.TorusGeometry(0.25, 0.07, 8, 18), std(T, c), 0, 1.55, 0.02); s.rotation.x = Math.PI / 2; return s; },
    belt(T, c = 0x6a4428) { return mesh(new T.CylinderGeometry(0.33, 0.35, 0.08, 16), std(T, c), 0, 0.98, 0); },
    headphones(T, c = 0x31e6ff) { const g = new T.Group(); const arc = mesh(new T.TorusGeometry(0.34, 0.025, 6, 18, Math.PI), std(T, 0x1c2330), 0, 1.82, 0); g.add(arc); for (const s of [-1, 1]) g.add(mesh(new T.CylinderGeometry(0.09, 0.09, 0.07, 12), glow(T, c, 0.8), s * 0.34, 1.8, 0)); g.children.slice(1).forEach((m) => { m.rotation.z = Math.PI / 2; }); return g; },
    starPatches(T, c = 0xffe9a8) { const g = new T.Group(); for (let i = 0; i < 6; i++) { const a = i * 1.1; g.add(mesh(new T.OctahedronGeometry(0.035, 0), glow(T, c, 1.0), Math.cos(a) * 0.4, 0.4 + i * 0.12, Math.sin(a) * 0.4 + 0.1)); } return g; },
    glowRobe(T, c) { const r = mesh(new T.ConeGeometry(0.6, 1.5, 16, 1, true), glow(T, c, 0.55, { transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false }), 0, 0.78, 0); r.castShadow = false; return r; }
  };

  /*
   * Mentor outfits by NPC id, chosen from each mentor's role in world-rpg-data.js.
   * coat / trim: robe colours · skin · face variant · hat: [kind, ...args] · props / extras: [[kind, ...args]]
   */
  const NPC_OUTFITS = {
    // Celestial Palace
    npc_cel_envoy: { coat: 0x4580c2, trim: 0xe9c35a, hat: ['crown'], props: [['staffOrb', 0xe8f6ff]], extras: [['shoulderPads'], ['cape', 0xe8eef8]] },
    npc_cel_alchemy: { coat: 0x55b8a8, trim: 0xf2e6c8, hat: ['bun', 0x261d24, 0x55b8a8], props: [['gourd']], extras: [['apron', 0xeaf6f2]] },
    npc_cel_vault: { coat: 0x7c62b8, trim: 0xe9c35a, hat: ['crown', 0xd8d0ff], props: [['sword']], extras: [['cape', 0x4a3a7c], ['shoulderPads']] },
    npc_cel_meditator: { coat: 0xf3efe2, trim: 0x8fc8b8, face: 'elder', hat: ['halo'], props: [], extras: [['beads'], ['beard']] },
    // Dragon Masters
    npc_drg_trainer: { coat: 0xb84c28, trim: 0x4a2a18, hat: ['helmetHorned'], props: [['lance']], extras: [['shoulderPads', 0x8a8f99], ['cape', 0x7a2a18]] },
    npc_drg_keeper: { coat: 0x3b8c62, trim: 0xf2e6c8, hat: ['straw', 0xd8b86a], props: [['egg']], extras: [['apron', 0xf2ead8]] },
    npc_drg_scholar: { coat: 0x5c3e94, trim: 0xe9c35a, face: 'elder', hat: ['hood', 0x3a2a5c], props: [['book']], extras: [['beard']] },
    npc_drg_flute: { coat: 0x2f6f8f, trim: 0xf2e6c8, hat: ['beret', 0x1f4f6f], props: [['flute']], extras: [['cape', 0x1f4f6f]] },
    // Mars
    npc_mrs_captain: { coat: 0xd96238, trim: 0xe9e9ee, hat: ['spaceHelmet'], props: [['tablet', 0x7fe0ff]], extras: [['backpack'], ['belt', 0x3a3f48]] },
    npc_mrs_botanist: { coat: 0x4b9c7a, trim: 0xe9e9ee, hat: ['spaceHelmet'], props: [['plant']], extras: [['backpack']] },
    npc_mrs_observer: { coat: 0x8c2e20, trim: 0x3a2a20, hat: ['spaceHelmet'], props: [['lantern', 0xff6a2a]], extras: [['cape', 0x5a1e14]] },
    npc_mrs_elder: {
      coat: 0xd8d0ff,
      trim: 0xf4f6ff,
      face: 'light_elder',
      skin: 0xece8ff,
      faceGlow: 0xaab8ff,
      hairColor: 0xeaf0ff,
      lightBody: {
        bodyGlow: 0x9faeff,
        trimGlow: 0xdbeafe,
        auraColor: 0xb9ccff,
        starColors: [0xffffff, 0xc7e8ff, 0xd8ccff, 0x9fd8ff]
      },
      hat: ['tiara', 0x9fd8ff],
      props: [['crystalStaff', 0x9fd8ff]],
      extras: [['halo-extra'], ['glowRobe', 0xb9ccff]]
    },
    // Oriental Cyberpunk
    npc_cyb_hacker: { coat: 0x19426e, trim: 0x31e6ff, hat: ['visor', 0x31e6ff], props: [['tablet', 0x31e6ff]], extras: [['headphones', 0xff3fbf]] },
    npc_cyb_tech: { coat: 0x6b2868, trim: 0xffb03a, hat: ['goggles'], props: [['wrench']], extras: [['apron', 0x3a3f48], ['belt', 0x2a2a30]] },
    npc_cyb_director: { coat: 0x224c58, trim: 0xffd76a, hat: ['visor', 0xffd76a], props: [['holoOrb', 0xffd76a]], extras: [['cape', 0x14303a]] },
    npc_cyb_tinker: { coat: 0x7a5236, trim: 0xc9a04a, face: 'elder', hat: ['beanie', 0x4a3a2a], props: [['wrench'], ['gear']], extras: [['apron', 0x5a3a24], ['beard', 0xdcdcdc]] },
    // Van Gogh
    npc_vg_vincent: { coat: 0x2f5ea8, trim: 0xf0c63a, hat: ['straw', 0xe8c66a], props: [['paletteBrush']], extras: [['beard', 0xc2622a]] },
    npc_vg_gleaner: { coat: 0xc99a3a, trim: 0x6a4a2a, hat: ['headscarf', 0xf3ead8], props: [['wheat']], extras: [['apron', 0xf2ead8]] },
    npc_vg_colorist: { coat: 0xd4586c, trim: 0x2f8f8a, hat: ['beret', 0x2f8f8a], props: [['paletteBrush']], extras: [['apron', 0xf6efe0]] },
    npc_vg_postman: { coat: 0x24427e, trim: 0xe8c15a, hat: ['cap', 0x24427e, 0xe8c15a], props: [['satchel']], extras: [['beard', 0x7a4a2a]] },
    // Qingming
    npc_qm_teamaster: { coat: 0x6c8a5a, trim: 0xf2e6c8, face: 'elder', hat: ['scholar', 0x2a2a30], props: [['teapot']], extras: [['beard']] },
    npc_qm_boatman: { coat: 0x5c6e7a, trim: 0xc9b08a, face: 'elder', hat: ['conical'], props: [['oar']], extras: [['belt', 0x8a6a46]] },
    npc_qm_painter: { coat: 0x8a6b4a, trim: 0xf2e6c8, hat: ['futou'], props: [['scroll']], extras: [] },
    npc_qm_apothecary: { coat: 0x3f8a7a, trim: 0xf2e6c8, hat: ['bun', 0x261d24, 0x3f8a7a], props: [['basket']], extras: [['apron', 0xf2ead8]] },
    // Egypt · Giza
    npc_egy_archaeologist: { coat: 0xc8a46a, trim: 0x6a4a2a, skin: 0xe0b48a, hat: ['pith'], props: [['trowel']], extras: [['satchel', 0x7a5a36], ['belt']] },
    npc_egy_astronomer: { coat: 0x2c3f78, trim: 0xe9c35a, skin: 0xc8956a, hat: ['nemes', 0x2a62b8, 0xe9c35a], props: [['astrolabe']], extras: [['starPatches'], ['collar']] },
    npc_egy_mason: { coat: 0xe8dcc0, trim: 0x8a6a46, skin: 0xc8956a, hat: ['headscarf', 0xf3ead8], props: [['setSquare']], extras: [['belt', 0x8a6a46]] },
    npc_egy_cipher: { coat: 0xf2ecd8, trim: 0x2f8f8a, skin: 0xd8a47a, hat: ['nemes', 0x2f8f8a, 0xe9c35a], props: [['stoneTablet']], extras: [['collar']] },
    // Rainbow Crystal (chakras)
    npc_rc_root: { coat: 0xc0392b, trim: 0xf4f0ff, face: 'elder', hat: ['tiara', 0xff5a5a], props: [['crystalStaff', 0xff5a5a]], extras: [['chakraGem', 0xff3a3a], ['beard']] },
    npc_rc_heart: { coat: 0x2ecc71, trim: 0x4aa8ff, hat: ['tiara', 0x5aff9a], props: [['crystalOrb', 0x5aff9a]], extras: [['chakraGem', 0x3aff8a], ['scarf', 0x4aa8ff]] },
    npc_rc_focus: { coat: 0x3f3d9c, trim: 0xb8b4ff, hat: ['hood', 0x2a2870], props: [['crystalOrb', 0x8f8cff]], extras: [['thirdEye', 0x8f8cff], ['chakraGem', 0x6a68ff]] },
    npc_rc_crown: { coat: 0xe8dcff, trim: 0xb48cff, hat: ['crown', 0xd8c8ff], props: [['crystalStaff', 0xf4eaff]], extras: [['halo-extra'], ['cape', 0xb48cff], ['chakraGem', 0xd8b4ff]] }
  };

  let starlightAuraTexture = null;
  function getStarlightAuraTexture(THREE) {
    if (starlightAuraTexture) return starlightAuraTexture;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(232, 244, 255, 0.56)');
    grad.addColorStop(0.35, 'rgba(185, 206, 255, 0.28)');
    grad.addColorStop(0.7, 'rgba(160, 178, 255, 0.08)');
    grad.addColorStop(1, 'rgba(160, 175, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    starlightAuraTexture = tex;
    return tex;
  }

  function buildOutfitNpc(THREE, npcDef, outfit) {
    THREE_REF = THREE;
    const base = buildHumanoidBase(THREE, npcDef.coatColor || outfit.coat || 0x4b9c6e, outfit.trim || 0xf2e6c8, outfit.face || 'villager', outfit.skin || 0xfee4ce);
    if (outfit.faceGlow !== undefined && base.head && base.head.material) {
      base.head.material.emissive = new THREE.Color(outfit.faceGlow);
      base.head.material.emissiveIntensity = outfit.lightBody ? 0.42 : 0.35;
      if (outfit.lightBody) base.head.material.roughness = 0.28;
    }
    if (outfit.hairColor !== undefined && base.hairMat) {
      base.hairMat.color.setHex(outfit.hairColor);
    }
    const g = base.g;
    const add = (lib, spec) => {
      if (!spec) return;
      const [kind, ...args] = spec;
      if (kind === 'halo-extra') { g.add(HATS.halo(THREE)); return; }
      const fn = lib[kind];
      if (typeof fn === 'function') {
        const part = fn(THREE, ...args);
        if (part) g.add(part);
      }
    };
    add(HATS, outfit.hat);
    (outfit.props || []).forEach((p) => add(PROPS, p));
    (outfit.extras || []).forEach((e) => add(EXTRAS, e));

    if (outfit.lightBody) {
      const lb = outfit.lightBody;
      const bodyGlow = lb.bodyGlow || 0x9faeff;
      const trimGlow = lb.trimGlow || 0xdbeafe;
      const auraColor = lb.auraColor || 0xb9ccff;
      const starColors = Array.isArray(lb.starColors) && lb.starColors.length ? lb.starColors : [0xffffff, 0xc7e8ff];

      // Luminous translucent starlight body
      base.coatMat.emissive = new THREE.Color(bodyGlow);
      base.coatMat.emissiveIntensity = 0.62;
      base.coatMat.roughness = 0.24;
      base.coatMat.transparent = true;
      base.coatMat.opacity = 0.88;

      base.trimMat.emissive = new THREE.Color(trimGlow);
      base.trimMat.emissiveIntensity = 0.7;
      base.trimMat.roughness = 0.22;
      base.trimMat.transparent = true;
      base.trimMat.opacity = 0.92;

      base.hairMat.emissive = new THREE.Color(trimGlow);
      base.hairMat.emissiveIntensity = 0.56;
      base.hairMat.roughness = 0.25;

      base.robe.castShadow = false;
      base.head.castShadow = false;

      const auraSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: getStarlightAuraTexture(THREE),
        color: auraColor,
        transparent: true,
        opacity: 0.84,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      auraSprite.position.set(0, 1.18, 0);
      auraSprite.scale.set(2.4, 3.1, 1);
      g.add(auraSprite);

      const groundRing = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.92, 28),
        new THREE.MeshBasicMaterial({
          color: auraColor,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      groundRing.rotation.x = -Math.PI / 2;
      groundRing.position.y = 0.05;
      g.add(groundRing);

      const starGeo = new THREE.OctahedronGeometry(0.036, 0);
      const starMotes = [];
      for (let i = 0; i < 18; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: starColors[i % starColors.length],
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const m = new THREE.Mesh(starGeo, mat);
        const angle = (i / 18) * Math.PI * 2;
        const radius = 0.48 + (i % 4) * 0.14;
        const baseY = 0.25 + ((i * 0.19) % 2.1);
        m.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
        g.add(m);
        starMotes.push({
          mesh: m,
          mat,
          angle,
          radius,
          baseY,
          speed: 0.42 + (i % 5) * 0.12,
          phase: i * 0.77
        });
      }

      const starLight = new THREE.PointLight(0xc7dcff, 3.0, 8.5, 1.8);
      starLight.position.set(0, 1.35, 0);
      g.add(starLight);

      return {
        group: g,
        animate(_dt, elapsed) {
          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.0);
          base.coatMat.emissiveIntensity = 0.56 + pulse * 0.16;
          base.trimMat.emissiveIntensity = 0.64 + pulse * 0.16;
          auraSprite.material.opacity = 0.72 + pulse * 0.22;
          auraSprite.scale.set(2.3 + pulse * 0.22, 3.0 + pulse * 0.25, 1);
          groundRing.material.opacity = 0.18 + pulse * 0.12;
          starLight.intensity = 2.6 + pulse * 0.9;

          for (const s of starMotes) {
            const a = s.angle + elapsed * s.speed;
            const yDrift = Math.sin(elapsed * 1.6 + s.phase) * 0.12;
            const tw = 0.55 + 0.45 * Math.sin(elapsed * 3.8 + s.phase * 1.7);
            s.mesh.position.set(Math.cos(a) * s.radius, s.baseY + yDrift, Math.sin(a) * s.radius);
            s.mesh.rotation.y = a * 2.0;
            s.mesh.scale.setScalar(0.65 + tw * 0.7);
            s.mat.opacity = 0.35 + tw * 0.65;
          }
        }
      };
    }

    return { group: g, animate() {} };
  }

  const CUSTOM_BEAST_IDS = new Set([
    'peach_mountain_ape',
    'petal_fox',
    'stream_water_spirit',
    'lotus_koi_fiend',
    'sylvan_guardian',
    'cloud_guard',
    'jade_crane'
  ]);

  function hasCustomBeast(beastId) {
    return CUSTOM_BEAST_IDS.has(String(beastId || ''));
  }

  function makePetalBlossom(THREE, colorHex = 0xffb3d4, coreHex = 0xffe484, scale = 1) {
    const grp = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.22,
      roughness: 0.45,
      side: THREE.DoubleSide
    });
    const petalGeo = new THREE.SphereGeometry(0.11 * scale, 8, 6);
    petalGeo.scale(1.2, 0.45, 0.78);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(Math.cos(a) * 0.12 * scale, 0, Math.sin(a) * 0.12 * scale);
      p.rotation.y = -a;
      grp.add(p);
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.055 * scale, 8, 6),
      new THREE.MeshBasicMaterial({ color: coreHex })
    );
    grp.add(core);
    return grp;
  }

  function buildPeachMountainApe(THREE, def) {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: def.bodyColor || 0x7c5442, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb89c, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd56b, emissive: 0x8a5b14, emissiveIntensity: 0.3, metalness: 0.55, roughness: 0.32 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), furMat);
    torso.scale.set(1.02, 1.15, 0.88);
    torso.position.set(0, 1.05, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), skinMat);
    belly.scale.set(0.92, 1.02, 0.55);
    belly.position.set(0, 1.02, 0.38);
    bodyPivot.add(belly);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), furMat);
    head.position.set(0, 1.82, 0.16);
    head.castShadow = true;
    bodyPivot.add(head);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), skinMat);
    muzzle.scale.set(1.05, 0.82, 0.9);
    muzzle.position.set(0, 1.72, 0.45);
    bodyPivot.add(muzzle);

    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
      ear.scale.set(0.55, 1, 0.75);
      ear.position.set(s * 0.44, 1.84, 0.12);
      bodyPivot.add(ear);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
      eye.position.set(s * 0.15, 1.88, 0.52);
      bodyPivot.add(eye);
    }

    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 8, 20), goldMat);
    headband.rotation.x = Math.PI * 0.46;
    headband.position.set(0, 2.02, 0.16);
    bodyPivot.add(headband);

    const blossom = makePetalBlossom(THREE, def.accentColor || 0xffb3d4, 0xffe484, 0.85);
    blossom.position.set(0, 2.1, 0.54);
    blossom.rotation.x = Math.PI * 0.45;
    bodyPivot.add(blossom);

    const armPivots = [];
    for (const s of [-1, 1]) {
      const armPiv = new THREE.Group();
      armPiv.position.set(s * 0.66, 1.38, 0.08);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.96, 9), furMat);
      arm.position.set(s * 0.08, -0.45, 0.12);
      arm.rotation.z = s * 0.22;
      arm.rotation.x = -0.25;
      arm.castShadow = true;
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
      fist.position.set(s * 0.18, -0.92, 0.24);
      armPiv.add(arm, fist);
      bodyPivot.add(armPiv);
      armPivots.push(armPiv);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.66, 9), furMat);
      leg.position.set(s * 0.34, 0.35, -0.05);
      leg.castShadow = true;
      g.add(leg);
    }

    const tailPiv = new THREE.Group();
    tailPiv.position.set(0, 0.65, -0.5);
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 8, 16, Math.PI * 1.25), furMat);
    tail.rotation.y = Math.PI / 2;
    tail.position.set(0, 0.26, -0.34);
    tailPiv.add(tail);
    bodyPivot.add(tailPiv);

    const sc = def.scale || 1.08;
    g.scale.setScalar(sc);
    return {
      group: g,
      animate(_dt, elapsed) {
        bodyPivot.position.y = Math.abs(Math.sin(elapsed * 3.8)) * 0.1;
        bodyPivot.rotation.z = Math.sin(elapsed * 1.9) * 0.06;
        armPivots[0].rotation.x = Math.sin(elapsed * 3.8) * 0.38;
        armPivots[1].rotation.x = -Math.sin(elapsed * 3.8) * 0.38;
        tailPiv.rotation.y = Math.sin(elapsed * 3.2) * 0.28;
      }
    };
  }

  function buildPetalFox(THREE, def) {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: def.bodyColor || 0xc95e82, roughness: 0.62 });
    const creamMat = new THREE.MeshStandardMaterial({ color: def.accentColor || 0xfff0c8, emissive: 0xffd0e4, emissiveIntensity: 0.18, roughness: 0.55 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe47a });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 12), furMat);
    torso.scale.set(0.88, 0.85, 1.55);
    torso.position.set(0, 0.78, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const chestRuff = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), creamMat);
    chestRuff.scale.set(0.9, 0.95, 0.75);
    chestRuff.position.set(0, 0.84, 0.62);
    bodyPivot.add(chestRuff);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.24, 0.76);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), furMat);
    skull.scale.set(1.02, 0.9, 1.08);
    skull.castShadow = true;
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 10), creamMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.05, 0.36);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0x3b1f2b }));
    nose.position.set(0, -0.04, 0.57);
    headGroup.add(skull, snout, nose);

    for (const s of [-1, 1]) {
      const earOut = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 6), furMat);
      earOut.position.set(s * 0.21, 0.36, -0.02);
      earOut.rotation.z = -s * 0.22;
      const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 6), creamMat);
      earIn.position.set(s * 0.21, 0.35, 0.04);
      earIn.rotation.z = -s * 0.22;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(s * 0.14, 0.06, 0.3);
      headGroup.add(earOut, earIn, eye);
    }
    bodyPivot.add(headGroup);

    for (const lx of [-0.26, 0.26]) {
      for (const lz of [-0.46, 0.48]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.62, 8), furMat);
        leg.position.set(lx, 0.32, lz);
        leg.castShadow = true;
        bodyPivot.add(leg);
      }
    }

    // 5 fanned spirit tails
    const tailPivots = [];
    for (let t = 0; t < 5; t++) {
      const fan = (t - 2) * 0.34;
      const tp = new THREE.Group();
      tp.position.set(0, 0.88, -0.72);
      tp.rotation.y = fan;
      const tBody = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.92, 10), t % 2 === 0 ? furMat : creamMat);
      tBody.rotation.x = -Math.PI * 0.32;
      tBody.position.set(0, 0.32, -0.32);
      const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), creamMat);
      tTip.position.set(0, 0.56, -0.56);
      tp.add(tBody, tTip);
      bodyPivot.add(tp);
      tailPivots.push(tp);
    }

    const petalRing = new THREE.Group();
    petalRing.position.set(0, 1.25, 0);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const bl = makePetalBlossom(THREE, 0xffbfd9, 0xfff0aa, 0.52);
      bl.position.set(Math.cos(a) * 1.05, Math.sin(a * 2) * 0.18, Math.sin(a) * 1.05);
      petalRing.add(bl);
    }
    g.add(petalRing);

    g.scale.setScalar(def.scale || 1.0);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = Math.sin(elapsed * 4.2) * 0.06;
        headGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.07;
        for (let i = 0; i < tailPivots.length; i++) {
          tailPivots[i].rotation.x = Math.sin(elapsed * 3.4 + i * 0.65) * 0.18;
        }
        petalRing.rotation.y += dt * 1.4;
      }
    };
  }

  function buildStreamWaterSpirit(THREE, def) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x2e8cb8,
      emissive: 0x165a7a,
      emissiveIntensity: 0.42,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.88
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0x9ef8ff,
      emissive: def.accentColor || 0x9ef8ff,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      transparent: true,
      opacity: 0.82
    });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.48, 16, 1, true), bodyMat);
    skirt.position.y = 0.95;
    skirt.material.side = THREE.DoubleSide;
    bodyPivot.add(skirt);

    const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 1), glowMat);
    innerCore.position.y = 1.25;
    bodyPivot.add(innerCore);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), glowMat);
    head.position.y = 1.92;
    bodyPivot.add(head);

    const tiara = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xeaffff }));
    tiara.scale.set(0.7, 1.5, 0.7);
    tiara.position.y = 2.28;
    bodyPivot.add(tiara);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0b3a54 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), eyeMat);
      eye.position.set(s * 0.11, 1.94, 0.26);
      bodyPivot.add(eye);

      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 8, 16, Math.PI), glowMat);
      ribbon.position.set(s * 0.44, 1.5, 0);
      ribbon.rotation.z = s * 0.55;
      bodyPivot.add(ribbon);
    }

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 8, 28), glowMat);
    ringA.rotation.x = Math.PI * 0.38;
    ringA.position.y = 1.35;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 8, 24), bodyMat);
    ringB.rotation.x = -Math.PI * 0.34;
    ringB.position.y = 1.48;
    bodyPivot.add(ringA, ringB);

    const droplets = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), glowMat);
      drop.position.set(Math.cos(a) * 1.02, 1.25, Math.sin(a) * 1.02);
      bodyPivot.add(drop);
      droplets.push({ mesh: drop, baseA: a });
    }

    g.scale.setScalar(def.scale || 1.02);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = Math.sin(elapsed * 2.8) * 0.18;
        skirt.rotation.y += dt * 0.8;
        ringA.rotation.z += dt * 1.5;
        ringB.rotation.z -= dt * 1.8;
        for (const d of droplets) {
          const a = d.baseA + elapsed * 1.6;
          d.mesh.position.set(Math.cos(a) * 1.02, 1.25 + Math.sin(elapsed * 3.5 + d.baseA) * 0.2, Math.sin(a) * 1.02);
        }
      }
    };
  }

  function buildLotusKoiFiend(THREE, def) {
    const g = new THREE.Group();
    const koiMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0xd94b5a,
      emissive: 0x5c141d,
      emissiveIntensity: 0.25,
      roughness: 0.32,
      metalness: 0.18
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffd56b,
      emissive: 0xb57c16,
      emissiveIntensity: 0.32,
      roughness: 0.35
    });
    const finMat = new THREE.MeshStandardMaterial({
      color: 0xffb3c1,
      emissive: 0xff7896,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    });

    const swimPivot = new THREE.Group();
    swimPivot.position.y = 0.82;
    g.add(swimPivot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), koiMat);
    torso.scale.set(0.84, 0.94, 1.78);
    torso.castShadow = true;
    swimPivot.add(torso);

    const dorsalSpot = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), goldMat);
    dorsalSpot.scale.set(0.68, 0.45, 1.15);
    dorsalSpot.position.set(0, 0.36, 0.1);
    swimPivot.add(dorsalSpot);

    const dorsalFin = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.44), finMat);
    dorsalFin.rotation.y = Math.PI / 2;
    dorsalFin.position.set(0, 0.62, -0.08);
    swimPivot.add(dorsalFin);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.94);
    for (const s of [-1, 1]) {
      const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.85, 6), finMat);
      lobe.rotation.x = Math.PI / 2;
      lobe.rotation.z = s * 0.38;
      lobe.scale.set(0.28, 1, 1);
      lobe.position.set(s * 0.16, s * 0.08, -0.38);
      tailPivot.add(lobe);
    }
    swimPivot.add(tailPivot);

    const pecFins = [];
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe46b }));
      eye.position.set(s * 0.34, 0.16, 0.72);
      swimPivot.add(eye);

      const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.01, 0.56, 6), goldMat);
      whisker.position.set(s * 0.28, -0.06, 1.02);
      whisker.rotation.z = s * 0.72;
      whisker.rotation.x = 0.65;
      swimPivot.add(whisker);

      const pec = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.34), finMat);
      pec.position.set(s * 0.56, -0.14, 0.26);
      pec.rotation.x = Math.PI * 0.42;
      pec.rotation.z = s * 0.32;
      swimPivot.add(pec);
      pecFins.push({ mesh: pec, sign: s });
    }

    const lotus = makePetalBlossom(THREE, 0xff9ec4, 0xffe484, 1.05);
    lotus.position.set(0, 0.54, 0.58);
    swimPivot.add(lotus);

    g.scale.setScalar(def.scale || 1.12);
    return {
      group: g,
      animate(_dt, elapsed) {
        swimPivot.position.y = 0.82 + Math.sin(elapsed * 2.6) * 0.12;
        swimPivot.rotation.y = Math.sin(elapsed * 3.8) * 0.12;
        tailPivot.rotation.y = Math.sin(elapsed * 6.5) * 0.42;
        for (const pf of pecFins) {
          pf.mesh.rotation.y = pf.sign * Math.sin(elapsed * 4.4) * 0.28;
        }
      }
    };
  }

  function buildSylvanGuardian(THREE, def) {
    const g = new THREE.Group();
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x2a7a52,
      emissive: 0x164a30,
      emissiveIntensity: 0.35,
      roughness: 0.42
    });
    const sakuraMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffb8db,
      emissive: 0xff8dc4,
      emissiveIntensity: 0.42,
      roughness: 0.35
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: def.emissiveColor || 0x45e68e,
      emissive: def.emissiveColor || 0x45e68e,
      emissiveIntensity: 0.85,
      roughness: 0.2
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xaef7d0,
      emissive: 0x45e68e,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e2c, roughness: 0.82 });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.86, 2.05, 14), emeraldMat);
    mantle.position.y = 1.18;
    mantle.castShadow = true;
    bodyPivot.add(mantle);

    const shoulderShawl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.36, 12), sakuraMat);
    shoulderShawl.position.y = 1.98;
    bodyPivot.add(shoulderShawl);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), coreMat);
    core.position.set(0, 1.72, 0.56);
    bodyPivot.add(core);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.45 }));
    head.position.y = 2.45;
    head.castShadow = true;
    bodyPivot.add(head);

    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0x45e68e }));
      eye.position.set(s * 0.13, 2.47, 0.32);
      bodyPivot.add(eye);

      // Antler branch + blossom crown
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.72, 6), barkMat);
      antler.position.set(s * 0.28, 2.94, 0.02);
      antler.rotation.z = -s * 0.38;
      bodyPivot.add(antler);

      const crownFlower = makePetalBlossom(THREE, 0xffb8db, 0xffe484, 0.75);
      crownFlower.position.set(s * 0.42, 3.22, 0.08);
      bodyPivot.add(crownFlower);
    }

    // 4 Fairy butterfly wings
    const wingPivots = [];
    const wingSpecs = [
      { s: -1, y: 2.08, w: 1.45, h: 0.95, ry: -0.35 },
      { s: 1, y: 2.08, w: 1.45, h: 0.95, ry: 0.35 },
      { s: -1, y: 1.45, w: 1.05, h: 0.72, ry: -0.42 },
      { s: 1, y: 1.45, w: 1.05, h: 0.72, ry: 0.42 }
    ];
    for (const ws of wingSpecs) {
      const wp = new THREE.Group();
      wp.position.set(ws.s * 0.24, ws.y, -0.38);
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(ws.w, ws.h), wingMat);
      wing.position.set(ws.s * ws.w * 0.48, 0.1, -0.15);
      wing.rotation.y = ws.ry;
      wp.add(wing);
      bodyPivot.add(wp);
      wingPivots.push({ grp: wp, s: ws.s });
    }

    // Spirit staff
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 2.4, 8), barkMat);
    staff.position.set(0.76, 1.38, 0.32);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), coreMat);
    orb.position.set(0.76, 2.66, 0.32);
    bodyPivot.add(staff, orb);

    const runeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.04, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x7effb2, transparent: true, opacity: 0.65 })
    );
    runeRing.rotation.x = Math.PI / 2;
    runeRing.position.y = 0.22;
    bodyPivot.add(runeRing);

    const sc = def.scale ? Math.min(def.scale, 1.65) : 1.55;
    g.scale.setScalar(sc);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = Math.sin(elapsed * 2.1) * 0.14;
        core.rotation.y += dt * 1.8;
        orb.rotation.y -= dt * 2.2;
        runeRing.rotation.z += dt * 0.9;
        const flap = Math.sin(elapsed * 4.2) * 0.26;
        for (const wp of wingPivots) {
          wp.grp.rotation.y = wp.s * flap;
        }
      }
    };
  }

  function buildFallbackBeast(THREE, def, isBoss) {
    const g = new THREE.Group();
    const matBody = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x7a4b38,
      emissive: def.emissiveColor ? new THREE.Color(def.emissiveColor) : new THREE.Color(0x000000),
      emissiveIntensity: def.emissiveColor ? 0.38 : 0,
      roughness: 0.48
    });
    const matAcc = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffd56b,
      emissive: new THREE.Color(def.accentColor || 0xffd56b),
      emissiveIntensity: isBoss ? 0.48 : 0.25,
      metalness: 0.35
    });
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(isBoss ? 1.1 : 0.72, 0), matBody);
    body.position.y = isBoss ? 1.65 : 0.9;
    body.castShadow = true;
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(isBoss ? 0.55 : 0.34, 0), matAcc);
    crest.position.y = isBoss ? 2.85 : 1.75;
    g.add(body, crest);
    if (isBoss) {
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 1.85), matAcc);
      wingL.position.set(-0.35, 2.0, -1.25);
      wingL.rotation.y = -0.35;
      const wingR = wingL.clone();
      wingR.position.z = 1.25;
      wingR.rotation.y = 0.35;
      g.add(wingL, wingR);
    }
    return {
      group: g,
      animate(dt) {
        crest.rotation.y += dt * (isBoss ? 2.5 : 2.0);
      }
    };
  }

  function buildCloudGuard(THREE, def) {
    const g = new THREE.Group();
    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const armorMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffc43d,
      emissive: new THREE.Color(0x7a4800),
      emissiveIntensity: 0.3,
      metalness: 0.58,
      roughness: 0.28
    });
    const crimsonMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0xc81e32,
      emissive: new THREE.Color(0x6b0b18),
      emissiveIntensity: 0.38,
      roughness: 0.42
    });
    const navyMat = new THREE.MeshStandardMaterial({
      color: 0x1b2b4a,
      roughness: 0.48,
      metalness: 0.25
    });
    const bladeGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffe478,
      emissive: new THREE.Color(0xffb830),
      emissiveIntensity: 0.78,
      metalness: 0.65,
      roughness: 0.2
    });
    const plumeMat = new THREE.MeshStandardMaterial({
      color: 0xff2e44,
      emissive: new THREE.Color(0xaa1122),
      emissiveIntensity: 0.48,
      roughness: 0.4
    });

    // Armored skirt & greaves
    const greavesL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.78, 8), navyMat);
    greavesL.position.set(-0.22, 0.39, 0);
    const greavesR = greavesL.clone();
    greavesR.position.x = 0.22;
    bodyPivot.add(greavesL, greavesR);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.52, 0.68, 10), crimsonMat);
    skirt.position.y = 0.84;
    skirt.castShadow = true;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.16, 12), armorMat);
    belt.position.y = 1.15;
    bodyPivot.add(skirt, belt);

    // Golden breastplate & spiked pauldrons
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.66, 12), armorMat);
    chest.position.y = 1.48;
    chest.castShadow = true;
    bodyPivot.add(chest);

    for (const s of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), armorMat);
      pauldron.scale.set(1.25, 0.78, 1.05);
      pauldron.position.set(s * 0.48, 1.72, 0);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), crimsonMat);
      spike.position.set(s * 0.6, 1.88, 0);
      spike.rotation.z = -s * 0.6;
      bodyPivot.add(pauldron, spike);
    }

    // Flowing crimson cape
    const cape = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.45),
      new THREE.MeshStandardMaterial({
        color: 0xc81e32,
        emissive: new THREE.Color(0x5a0814),
        emissiveIntensity: 0.32,
        side: THREE.DoubleSide,
        roughness: 0.5
      })
    );
    cape.position.set(0, 1.05, -0.38);
    cape.rotation.x = 0.22;
    bodyPivot.add(cape);

    // Head & high-crowned golden helmet with tall scarlet plume
    const faceMat = makeFaceMaterial(THREE, { variant: 'guardian', skin: 0xf4cfa8 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), faceMat);
    head.position.y = 2.02;
    head.rotation.y = -Math.PI * 0.5;
    bodyPivot.add(head);

    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), armorMat);
    helm.position.y = 2.04;
    const helmCrest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), armorMat);
    helmCrest.position.y = 2.42;
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.68, 8), plumeMat);
    plume.position.set(0, 2.52, -0.22);
    plume.rotation.x = -0.68;
    bodyPivot.add(helm, helmCrest, plume);

    // Left arm buckler shield
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 12), crimsonMat);
    shield.rotation.z = Math.PI / 2;
    shield.position.set(-0.56, 1.32, 0.24);
    const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 16), armorMat);
    shieldRim.rotation.y = Math.PI / 2;
    shieldRim.position.copy(shield.position);
    bodyPivot.add(shield, shieldRim);

    // Right hand tall celestial halberd (方天画戟)
    const halberd = new THREE.Group();
    halberd.position.set(0.58, 1.25, 0.24);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 2.85, 8), navyMat);
    shaft.position.y = 0.25;
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.52, 6), bladeGlowMat);
    spearTip.position.y = 1.88;
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 6, 14, Math.PI * 1.15), bladeGlowMat);
    crescent.position.set(0.16, 1.45, 0);
    crescent.rotation.z = -Math.PI * 0.55;
    halberd.add(shaft, spearTip, crescent);
    bodyPivot.add(halberd);

    // Rotating martial halo behind back so the guard pops against white jade
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.055, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xffb732 })
    );
    haloRing.position.set(0, 1.72, -0.28);
    const innerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.032, 6, 24),
      new THREE.MeshBasicMaterial({ color: 0xff3b4e })
    );
    innerHalo.position.copy(haloRing.position);
    bodyPivot.add(haloRing, innerHalo);

    // Ground beacon ring
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.88, 1.08, 24),
      new THREE.MeshBasicMaterial({ color: 0xff4c38, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.08;
    g.add(auraRing);

    const sc = def.scale || 1.45;
    g.scale.setScalar(sc);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = Math.abs(Math.sin(elapsed * 4.2)) * 0.07;
        cape.rotation.x = 0.22 + Math.sin(elapsed * 4.5) * 0.12;
        halberd.rotation.x = Math.sin(elapsed * 2.6) * 0.08;
        haloRing.rotation.z += dt * 1.4;
        innerHalo.rotation.z -= dt * 1.9;
        const pulse = 1.0 + Math.sin(elapsed * 4.0) * 0.08;
        auraRing.scale.setScalar(pulse);
      }
    };
  }

  function buildJadeCrane(THREE, def) {
    const g = new THREE.Group();
    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 0.45;
    g.add(bodyPivot);

    const tealMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x0d8fa6,
      emissive: new THREE.Color(0x004a5e),
      emissiveIntensity: 0.34,
      roughness: 0.35
    });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xf4fbff,
      emissive: new THREE.Color(0x5cc8e6),
      emissiveIntensity: 0.22,
      roughness: 0.38
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffd147,
      emissive: new THREE.Color(0x885800),
      emissiveIntensity: 0.32,
      metalness: 0.5,
      roughness: 0.28
    });
    const crestMat = new THREE.MeshStandardMaterial({
      color: 0xe62b2b,
      emissive: new THREE.Color(0x991414),
      emissiveIntensity: 0.52
    });

    // Sleek crane body + tail feathers
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), pearlMat);
    torso.scale.set(0.85, 0.85, 1.48);
    torso.position.y = 0.95;
    torso.castShadow = true;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 8), tealMat);
    tail.rotation.x = -Math.PI * 0.56;
    tail.position.set(0, 1.02, -0.88);
    bodyPivot.add(torso, tail);

    // Legs
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.82, 6), goldMat);
      leg.position.set(s * 0.16, 0.25, -0.05);
      bodyPivot.add(leg);
    }

    // Long curved neck, head, vermilion crown crest & golden beak
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.78, 8), pearlMat);
    neck.position.set(0, 1.48, 0.45);
    neck.rotation.x = 0.28;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), pearlMat);
    head.position.set(0, 1.85, 0.58);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), crestMat);
    crown.scale.set(1.0, 0.8, 1.35);
    crown.position.set(0, 1.98, 0.55);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.42, 6), goldMat);
    beak.rotation.x = Math.PI * 0.52;
    beak.position.set(0, 1.83, 0.86);
    bodyPivot.add(neck, head, crown, beak);

    // Wide teal + gold-tipped flapping wings
    const wingPivots = [];
    for (const s of [-1, 1]) {
      const wp = new THREE.Group();
      wp.position.set(s * 0.28, 1.12, 0.05);
      const wingMain = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.62), tealMat);
      wingMain.position.set(s * 0.56, 0, -0.05);
      const wingTip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.42), goldMat);
      wingTip.position.set(s * 1.16, 0.02, -0.14);
      wp.add(wingMain, wingTip);
      bodyPivot.add(wp);
      wingPivots.push({ grp: wp, s });
    }

    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.042, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x3be8ff })
    );
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.08;
    g.add(auraRing);

    const sc = def.scale || 1.35;
    g.scale.setScalar(sc);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = 0.42 + Math.sin(elapsed * 2.8) * 0.16;
        const flap = Math.sin(elapsed * 5.2) * 0.42;
        for (const wp of wingPivots) {
          wp.grp.rotation.z = wp.s * flap;
        }
        auraRing.rotation.z += dt * 1.6;
      }
    };
  }

  function buildBeastVisual(THREE, def, isBoss) {
    const id = def && def.id;
    if (id === 'peach_mountain_ape') return buildPeachMountainApe(THREE, def);
    if (id === 'petal_fox') return buildPetalFox(THREE, def);
    if (id === 'stream_water_spirit') return buildStreamWaterSpirit(THREE, def);
    if (id === 'lotus_koi_fiend') return buildLotusKoiFiend(THREE, def);
    if (id === 'sylvan_guardian') return buildSylvanGuardian(THREE, def);
    if (id === 'cloud_guard') return buildCloudGuard(THREE, def);
    if (id === 'jade_crane') return buildJadeCrane(THREE, def);
    return buildFallbackBeast(THREE, def || {}, Boolean(isBoss));
  }

  function buildHumanoidBase(THREE, coatColor, trimColor, faceVariant, skinHex = 0xfee4ce) {
    const g = new THREE.Group();
    const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.62 });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.56 });
    const faceMat = new THREE.MeshStandardMaterial({
      color: skinHex,
      map: getStylizedFaceTexture(THREE, faceVariant),
      roughness: 0.52
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x261d24, roughness: 0.72 });

    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.48, 16), coatMat);
    robe.position.y = 0.76;
    robe.castShadow = true;
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.22, 14), trimMat);
    sash.position.y = 1.1;
    const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.44, 14), coatMat);
    shoulders.position.y = 1.36;
    shoulders.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 14), faceMat);
    head.position.y = 1.78;
    head.rotation.y = -Math.PI * 0.5;
    head.castShadow = true;

    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.345, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hairBack.position.set(0, 1.81, -0.02);
    hairBack.rotation.x = -0.18;

    g.add(robe, sash, shoulders, head, hairBack);
    return { g, coatMat, trimMat, skinMat, hairMat, head, robe };
  }

  function buildNpcVisual(THREE, npcDef = {}) {
    const app = npcDef.appearance || 'villager';

    if (app === 'peach_fairy') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0xe66a9e, 0xfff0f6, 'fairy');
      const g = base.g;
      const silkMat = new THREE.MeshStandardMaterial({
        color: 0xffbfd9,
        emissive: 0xff80b4,
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
      });
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), base.hairMat);
      bun.position.set(0, 2.16, -0.06);
      const pinFlower = makePetalBlossom(THREE, 0xffd2e4, 0xffe484, 0.72);
      pinFlower.position.set(0.14, 2.14, 0.08);
      g.add(bun, pinFlower);

      const ribbons = [];
      for (const s of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 18, Math.PI * 1.15), silkMat);
        rib.position.set(s * 0.36, 1.38, -0.12);
        rib.rotation.z = s * 0.5;
        g.add(rib);
        ribbons.push({ mesh: rib, s });
      }

      const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.035, 1.72, 8),
        new THREE.MeshStandardMaterial({ color: 0x6e4736, roughness: 0.78 })
      );
      staff.position.set(0.46, 0.96, 0.24);
      const staffBloom = makePetalBlossom(THREE, 0xffa6cb, 0xffe484, 0.95);
      staffBloom.position.set(0.46, 1.86, 0.24);
      g.add(staff, staffBloom);

      const petals = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(
          new THREE.CircleGeometry(0.065, 6),
          new THREE.MeshBasicMaterial({ color: 0xffc6df, side: THREE.DoubleSide })
        );
        p.position.set(Math.cos(a) * 0.78, 1.35 + (i % 3) * 0.22, Math.sin(a) * 0.78);
        petals.add(p);
      }
      g.add(petals);
      return {
        group: g,
        animate(dt, elapsed) {
          petals.rotation.y += dt * 1.1;
          for (const r of ribbons) {
            r.mesh.rotation.x = Math.sin(elapsed * 2.4 + r.s) * 0.14;
          }
        }
      };
    }

    if (app === 'valley_angler') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x3b8a6b, 0x9b7e56, 'elder', 0xf6d6b8);
      const g = base.g;
      const strawMat = new THREE.MeshStandardMaterial({ color: npcDef.hatColor || 0xe2c478, roughness: 0.75 });
      const basketMat = new THREE.MeshStandardMaterial({ color: 0x8f6239, roughness: 0.85 });

      const douli = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.28, 16), strawMat);
      douli.position.set(0, 2.08, 0);
      douli.castShadow = true;
      g.add(douli);

      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.48, 10), basketMat);
      basket.position.set(0, 1.24, -0.36);
      basket.rotation.x = -0.18;
      const sprig = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x62cf84, emissive: 0x2a7a48, emissiveIntensity: 0.35 })
      );
      sprig.position.set(0, 1.52, -0.4);
      g.add(basket, sprig);

      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.032, 2.15, 7),
        new THREE.MeshStandardMaterial({ color: 0xa4854a, roughness: 0.7 })
      );
      rod.position.set(0.46, 1.18, 0.35);
      rod.rotation.x = 0.38;
      g.add(rod);

      const gourd = new THREE.Group();
      gourd.position.set(0.48, 1.88, 0.74);
      const gourdBot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xe3b452, roughness: 0.42 })
      );
      const gourdTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xe3b452, roughness: 0.42 })
      );
      gourdTop.position.y = 0.14;
      gourd.add(gourdBot, gourdTop);
      g.add(gourd);

      return {
        group: g,
        animate(_dt, elapsed) {
          gourd.rotation.z = Math.sin(elapsed * 2.1) * 0.12;
        }
      };
    }

    if (app === 'blind_qin_master') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x5ca88a, 0xf2f7f0, 'blindfold');
      const g = base.g;
      const topknot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 10), base.hairMat);
      topknot.position.set(0, 2.14, -0.02);
      const jadePin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6),
        new THREE.MeshStandardMaterial({ color: 0x8ef5c4, emissive: 0x35a872, emissiveIntensity: 0.45 })
      );
      jadePin.rotation.z = Math.PI / 2;
      jadePin.position.set(0, 2.18, -0.02);
      g.add(topknot, jadePin);

      // Stone table + Carved 3D Guqin zither in front
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f7c78, roughness: 0.85 });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2b1d, roughness: 0.55 });
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.46), stoneMat);
      table.position.set(0, 0.43, 0.78);
      table.castShadow = true;
      const qin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.09, 0.24), woodMat);
      qin.position.set(0, 0.91, 0.78);
      qin.castShadow = true;
      g.add(table, qin);

      const waveMat = new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
      const waveRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.52, 24), waveMat);
      waveRing.rotation.x = -Math.PI / 2;
      waveRing.position.set(0, 0.98, 0.78);
      g.add(waveRing);

      return {
        group: g,
        animate(_dt, elapsed) {
          const cycle = (elapsed * 0.55) % 1;
          const sc = 0.75 + cycle * 1.15;
          waveRing.scale.setScalar(sc);
          waveMat.opacity = Math.max(0, 0.65 * (1 - cycle));
        }
      };
    }

    if (app === 'herb_apprentice') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x4eb87d, 0xfff5ec, 'child');
      const g = base.g;
      g.scale.setScalar(0.88);
      const ribbonMat = new THREE.MeshStandardMaterial({ color: npcDef.hatColor || 0xff9ec4, roughness: 0.5 });
      for (const s of [-1, 1]) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), base.hairMat);
        bun.position.set(s * 0.28, 2.08, -0.02);
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 12), ribbonMat);
        tie.position.set(s * 0.28, 2.02, -0.02);
        tie.rotation.x = Math.PI / 2;
        g.add(bun, tie);
      }
      const lantern = new THREE.Group();
      lantern.position.set(-0.46, 1.32, 0.28);
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshStandardMaterial({ color: 0xa2ffd0, emissive: 0x4be892, emissiveIntensity: 0.72, roughness: 0.25 })
      );
      lantern.add(orb);
      g.add(lantern);

      return {
        group: g,
        animate(dt, elapsed) {
          orb.rotation.y += dt * 1.6;
          lantern.position.y = 1.32 + Math.sin(elapsed * 2.8) * 0.06;
        }
      };
    }

    if (app === 'fox_envoy') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0xf4eef8, 0xe28ab4, 'fox_envoy');
      const g = base.g;
      const whiteHairMat = new THREE.MeshStandardMaterial({ color: 0xf0eaf4, roughness: 0.55 });
      base.hairMat.color.setHex(0xf0eaf4);

      const earOutMat = whiteHairMat;
      const earInMat = new THREE.MeshStandardMaterial({ color: 0xffb3cf, roughness: 0.5 });
      for (const s of [-1, 1]) {
        const earOut = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 6), earOutMat);
        earOut.position.set(s * 0.2, 2.15, 0.02);
        earOut.rotation.z = -s * 0.24;
        const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 6), earInMat);
        earIn.position.set(s * 0.2, 2.14, 0.07);
        earIn.rotation.z = -s * 0.24;
        g.add(earOut, earIn);
      }

      const tails = [];
      for (let t = -1; t <= 1; t++) {
        const tp = new THREE.Group();
        tp.position.set(0, 0.85, -0.34);
        tp.rotation.y = t * 0.42;
        const tCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.86, 10), whiteHairMat);
        tCone.rotation.x = -Math.PI * 0.35;
        tCone.position.set(0, 0.22, -0.34);
        const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), earInMat);
        tTip.position.set(0, 0.42, -0.58);
        tp.add(tCone, tTip);
        g.add(tp);
        tails.push({ grp: tp, idx: t });
      }

      const paperLantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xffe4f0, emissive: 0xffa6cb, emissiveIntensity: 0.65, roughness: 0.3 })
      );
      paperLantern.position.set(0.46, 1.46, 0.32);
      g.add(paperLantern);

      return {
        group: g,
        animate(_dt, elapsed) {
          paperLantern.position.y = 1.46 + Math.sin(elapsed * 2.5) * 0.06;
          for (const t of tails) {
            t.grp.rotation.x = Math.sin(elapsed * 2.8 + t.idx * 0.7) * 0.14;
          }
        }
      };
    }

    if (app === 'peach_merchant') {
      const g = new THREE.Group();
      const base = buildHumanoidBase(THREE, 0xc24878, 0xffd5e5, 'merchant');
      base.g.position.set(0, 0.62, -0.2);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.35, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: 0xffd875, roughness: 0.45 })
      );
      cap.position.set(0, 2.1, 0);
      base.g.add(cap);
      g.add(base.g);
      return { group: g, animate() {} };
    }

    // Mentors in the other worlds dress for their role (see NPC_OUTFITS).
    if (npcDef.id && NPC_OUTFITS[npcDef.id]) {
      return buildOutfitNpc(THREE, npcDef, NPC_OUTFITS[npcDef.id]);
    }

    // Default stylized villager upgrade for other worlds
    const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x4b9c6e, npcDef.hatColor || 0xffe484, 'villager');
    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(0.44, 0.35, 12),
      new THREE.MeshStandardMaterial({ color: npcDef.hatColor || 0xffe484, roughness: 0.5 })
    );
    hat.position.y = 2.1;
    base.g.add(hat);
    return { group: base.g, animate() {} };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BeastVisuals = {
    getStylizedFaceTexture,
    makeFaceMaterial,
    applyFace,
    NPC_OUTFITS,
    hasCustomBeast,
    buildBeastVisual,
    buildNpcVisual
  };
})(window);
