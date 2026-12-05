(function (global) {
  'use strict';

// Shared 3D arena builders for all 16 world battle scenes.
// Spatial invariant: keep central combat circle (r <= 9.8, y = 0) and camera sightline (x in [-11, 11], z in [5, 19]) unobstructed.

function createRng(seed = 202612) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function applyPmremSkyEnv(THREE, renderer, scene, {
  topColor = 0x7ac8ff,
  horizonColor = 0xeaf6ff,
  groundColor = 0x75a85c,
  intensity = 0.85
} = {}) {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envGeo = new THREE.SphereGeometry(12, 20, 12);
    const tc = new THREE.Color(topColor);
    const hc = new THREE.Color(horizonColor);
    const gc = new THREE.Color(groundColor);
    const envMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTop: { value: tc },
        uHor: { value: hc },
        uGnd: { value: gc }
      },
      vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uGnd; varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=d.y>=0.0 ? mix(uHor, uTop, pow(clamp(d.y,0.0,1.0), 0.72)) : mix(uHor, uGnd, clamp(-d.y*2.0,0.0,1.0)); gl_FragColor=vec4(c,1.0); }'
    });
    envScene.add(new THREE.Mesh(envGeo, envMat));
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = intensity;
    envGeo.dispose();
    envMat.dispose();
    pmrem.dispose();
  } catch (_) {}
}

function createSkyDome(THREE, {
  radius = 195,
  topColor = 0x4b9ae6,
  midColor = 0x8ad0ff,
  horizonColor = 0xe7f6ff,
  bottomColor = 0x99c68b,
  stars = 0,
  starColor = 0xfff8dc,
  canvasPainter = null,
  canvasWidth = 1024,
  canvasHeight = 512
} = {}) {
  const group = new THREE.Group();
  let domeMat;
  if (typeof canvasPainter === 'function') {
    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    canvasPainter(ctx, canvasWidth, canvasHeight);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    domeMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false });
  } else {
    domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(topColor) },
        uMid: { value: new THREE.Color(midColor) },
        uHor: { value: new THREE.Color(horizonColor) },
        uBot: { value: new THREE.Color(bottomColor) }
      },
      vertexShader: 'varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform vec3 uTop, uMid, uHor, uBot;
        varying vec3 vPos;
        void main() {
          float y = vPos.y;
          vec3 col;
          if (y >= 0.0) {
            float k = clamp(y, 0.0, 1.0);
            col = k < 0.35 ? mix(uHor, uMid, k / 0.35) : mix(uMid, uTop, (k - 0.35) / 0.65);
          } else {
            col = mix(uHor, uBot, clamp(-y * 2.2, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 36, 24), domeMat);
  group.add(dome);

  if (stars > 0) {
    const rng = createRng(91283);
    const pos = new Float32Array(stars * 3);
    for (let i = 0; i < stars; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(0.12 + rng() * 0.88);
      const r = radius - 4;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const sMat = new THREE.PointsMaterial({ color: starColor, size: 1.15, transparent: true, opacity: 0.88, fog: false });
    group.add(new THREE.Points(sGeo, sMat));
  }
  return group;
}

function createGlowingArenaRing(THREE, {
  radius = 9.6,
  primaryColor = 0xfff0b3,
  secondaryColor = 0x6ce8ff,
  runeCount = 12,
  innerRing = true,
  style = 'runes'
} = {}) {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.28, radius + 0.14, 64),
    new THREE.MeshBasicMaterial({ color: primaryColor, side: THREE.DoubleSide, transparent: true, opacity: 0.58 })
  );
  outer.rotation.x = -Math.PI / 2;
  outer.position.y = 0.035;
  g.add(outer);

  if (innerRing) {
    const inner = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.82, radius - 0.68, 64),
      new THREE.MeshBasicMaterial({ color: secondaryColor, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.03;
    g.add(inner);
  }

  const runeGroup = new THREE.Group();
  runeGroup.position.y = 0.04;
  const rGeo = style === 'petals'
    ? new THREE.CircleGeometry(0.24, 6)
    : new THREE.RingGeometry(0.14, 0.28, style === 'hex' ? 6 : 4);
  const rMat = new THREE.MeshBasicMaterial({ color: secondaryColor, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
  for (let i = 0; i < runeCount; i++) {
    const a = (i / runeCount) * Math.PI * 2;
    const m = new THREE.Mesh(rGeo, rMat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = a;
    m.position.set(Math.cos(a) * (radius - 0.48), 0, Math.sin(a) * (radius - 0.48));
    runeGroup.add(m);
  }
  g.add(runeGroup);

  return {
    group: g,
    update(dt, elapsed) {
      runeGroup.rotation.y += dt * 0.06;
      outer.material.opacity = 0.48 + Math.sin(elapsed * 2.2) * 0.12;
    }
  };
}

function createPainterlyTree(THREE, {
  trunkColor = 0x6b4b35,
  leafColors = [0x4c9a4d, 0x66b858, 0x3b7d42],
  scale = 1.0,
  style = 'oak',
  seed = 101
} = {}) {
  const rng = createRng(seed);
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 0.9 });

  if (style === 'cypress') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 2.2, 8), trunkMat);
    trunk.position.y = 1.1;
    g.add(trunk);
    const cMat = new THREE.MeshStandardMaterial({ color: leafColors[0] || 0x163d2d, roughness: 0.85 });
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      const r = (1 - k * 0.65) * 1.15;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cMat);
      seg.scale.set(0.85, 1.55, 0.85);
      seg.position.set(Math.sin(i * 1.1) * 0.14, 2.1 + i * 1.05, Math.cos(i * 1.3) * 0.12);
      seg.castShadow = true;
      g.add(seg);
    }
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 8), cMat);
    tip.position.y = 8.1;
    g.add(tip);
  } else if (style === 'willow') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 3.2, 8), trunkMat);
    trunk.position.y = 1.6;
    trunk.rotation.z = 0.08;
    g.add(trunk);
    const crownMat = new THREE.MeshStandardMaterial({ color: leafColors[0] || 0x699e58, roughness: 0.86 });
    const frondMat = new THREE.MeshStandardMaterial({ color: leafColors[1] || 0x82b86d, roughness: 0.88, side: THREE.DoubleSide });
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 10), crownMat);
    crown.scale.set(1.25, 0.72, 1.25);
    crown.position.y = 3.45;
    g.add(crown);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.5 + rng() * 0.8, 5), frondMat);
      frond.position.set(Math.cos(a) * 1.55, 2.15, Math.sin(a) * 1.55);
      frond.rotation.z = (rng() - 0.5) * 0.16;
      g.add(frond);
    }
  } else if (style === 'peach' || style === 'clay' || style === 'oak') {
    const h = style === 'peach' ? 2.6 : 2.8;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, h, 8), trunkMat);
    trunk.position.y = h * 0.5;
    trunk.castShadow = true;
    g.add(trunk);

    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.4, 6), trunkMat);
    b1.position.set(-0.45, h * 0.85, 0.15);
    b1.rotation.z = 0.55;
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.4, 6), trunkMat);
    b2.position.set(0.45, h * 0.88, -0.15);
    b2.rotation.z = -0.55;
    g.add(b1, b2);

    const mats = leafColors.map((c) => new THREE.MeshStandardMaterial({
      color: c,
      roughness: style === 'clay' ? 0.55 : 0.85
    }));
    const clusters = style === 'peach'
      ? [
          [0, 3.6, 0, 1.45], [-1.05, 3.1, 0.35, 1.15], [1.05, 3.25, -0.25, 1.2],
          [0.2, 3.2, 0.95, 1.05], [-0.35, 4.1, -0.35, 1.0]
        ]
      : [
          [0, 3.85, 0, 1.65], [-1.15, 3.25, 0.3, 1.2], [1.15, 3.35, -0.3, 1.25],
          [0.15, 3.3, 1.05, 1.1], [-0.25, 4.35, -0.25, 1.05]
        ];
    clusters.forEach(([cx, cy, cz, r], idx) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mats[idx % mats.length]);
      puff.position.set(cx, cy, cz);
      puff.scale.y = style === 'peach' ? 0.72 : 0.84;
      puff.castShadow = true;
      g.add(puff);
    });
  } else if (style === 'palm') {
    const segs = 6;
    let cy = 0;
    let cx = 0;
    for (let i = 0; i < segs; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.24 - i * 0.02, 0.28 - i * 0.02, 0.95, 7), trunkMat);
      cx += 0.11;
      cy += 0.82;
      seg.position.set(cx, cy - 0.35, 0);
      seg.rotation.z = -0.13;
      g.add(seg);
    }
    const frondMat = new THREE.MeshStandardMaterial({ color: leafColors[0] || 0x4f9442, roughness: 0.78, side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 0.58), frondMat);
      frond.position.set(cx + Math.cos(a) * 1.15, cy + 0.1, Math.sin(a) * 1.15);
      frond.rotation.y = -a;
      frond.rotation.z = -0.32;
      g.add(frond);
    }
  } else if (style === 'crystal') {
    const tMat = new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 0.35, metalness: 0.25 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 3.0, 6), tMat);
    trunk.position.y = 1.5;
    g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const c = leafColors[i % leafColors.length] || 0x72f0ff;
      const cMat = new THREE.MeshStandardMaterial({
        color: c,
        emissive: new THREE.Color(c),
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.2,
        transparent: true,
        opacity: 0.88
      });
      const a = (i / 6) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), cMat);
      shard.scale.set(0.85, 1.35, 0.85);
      shard.position.set(Math.cos(a) * 0.95, 3.45 + (i % 2) * 0.55, Math.sin(a) * 0.95);
      shard.rotation.set((rng() - 0.5) * 0.4, a, (rng() - 0.5) * 0.4);
      g.add(shard);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

function createPagodaPavilion(THREE, {
  width = 5.4,
  height = 5.2,
  tiers = 2,
  pillarColor = 0xb9372a,
  roofColor = 0x2a3b52,
  trimColor = 0xf4c763,
  eaveGlowColor = 0,
  lanternColor = 0xffa64d
} = {}) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.82 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: pillarColor, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({
    color: roofColor,
    roughness: 0.48,
    metalness: 0.18,
    emissive: eaveGlowColor ? new THREE.Color(eaveGlowColor) : new THREE.Color(0x000000),
    emissiveIntensity: eaveGlowColor ? 0.25 : 0
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.35, metalness: 0.55 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.65, width + 1.2), baseMat);
  plinth.position.y = 0.325;
  plinth.receiveShadow = true;
  g.add(plinth);

  const tierH = (height - 0.65) / Math.max(1, tiers);
  for (let t = 0; t < tiers; t++) {
    const scale = 1 - t * 0.24;
    const w = width * scale;
    const y0 = 0.65 + t * tierH;
    const hw = w * 0.42;
    for (const px of [-hw, hw]) {
      for (const pz of [-hw, hw]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, tierH * 0.78, 8), pillarMat);
        p.position.set(px, y0 + tierH * 0.39, pz);
        p.castShadow = true;
        g.add(p);
      }
    }
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.68, tierH * 0.7, w * 0.68),
      new THREE.MeshStandardMaterial({ color: 0x3a241b, emissive: new THREE.Color(lanternColor), emissiveIntensity: 0.22, roughness: 0.7 })
    );
    core.position.y = y0 + tierH * 0.35;
    g.add(core);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.82, tierH * 0.55, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = y0 + tierH * 0.92;
    roof.castShadow = true;
    g.add(roof);

    if (eaveGlowColor) {
      const neonEdge = new THREE.Mesh(
        new THREE.BoxGeometry(w * 1.14, 0.08, w * 1.14),
        new THREE.MeshBasicMaterial({ color: eaveGlowColor })
      );
      neonEdge.position.y = y0 + tierH * 0.68;
      g.add(neonEdge);
    }

    if (t === 0 && lanternColor) {
      const lMat = new THREE.MeshBasicMaterial({ color: lanternColor });
      for (const lx of [-hw * 1.15, hw * 1.15]) {
        const lan = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lMat);
        lan.scale.set(1, 1.3, 1);
        lan.position.set(lx, y0 + tierH * 0.56, hw * 1.15);
        g.add(lan);
      }
    }
  }

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 8), trimMat);
  finial.position.y = height + 0.4;
  g.add(finial);
  return g;
}

function createWaterfall(THREE, {
  width = 4.2,
  height = 14,
  color = 0x72d8ff,
  foamColor = 0xf4fbff
} = {}) {
  const g = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 128, 0);
  const c = new THREE.Color(color);
  const r = Math.round(c.r * 255), gr = Math.round(c.g * 255), b = Math.round(c.b * 255);
  grad.addColorStop(0, `rgba(${r},${gr},${b},0.35)`);
  grad.addColorStop(0.5, `rgba(220,246,255,0.85)`);
  grad.addColorStop(1, `rgba(${r},${gr},${b},0.35)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 42; i++) {
    ctx.fillRect((i * 29) % 120, (i * 47) % 240, 4, 24 + (i % 3) * 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;

  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
  );
  sheet.position.y = height * 0.5;
  g.add(sheet);

  const foamGroup = new THREE.Group();
  const fMat = new THREE.MeshBasicMaterial({ color: foamColor, transparent: true, opacity: 0.7 });
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.6 + (i % 3) * 0.25, 10, 8), fMat);
    p.scale.set(1.4, 0.5, 1.1);
    p.position.set(((i / 5) - 0.5) * width * 0.9, 0.25, 0.35);
    foamGroup.add(p);
  }
  g.add(foamGroup);

  return {
    group: g,
    update(dt, elapsed) {
      tex.offset.y += dt * 1.45;
      foamGroup.children.forEach((p, idx) => {
        p.position.y = 0.22 + Math.abs(Math.sin(elapsed * 3.2 + idx)) * 0.32;
      });
    }
  };
}

function createWaterPlane(THREE, {
  radius = 48,
  color = 0x2c8ca8,
  emissive = 0x0b3042,
  opacity = 0.88,
  y = -0.18
} = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: 0.3,
    roughness: 0.14,
    metalness: 0.35,
    transparent: opacity < 1,
    opacity
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 48), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return {
    mesh,
    update(dt, elapsed) {
      mesh.position.y = y + Math.sin(elapsed * 1.4) * 0.03;
    }
  };
}

function createFloatingParticles(THREE, {
  count = 90,
  area = { x: 28, y: 14, z: 26 },
  color = 0xfff5c0,
  colors = null,
  size = 0.24,
  speedY = 0.45,
  driftX = 0.35,
  minY = 0.3,
  maxY = 14,
  seed = 4040
} = {}) {
  const rng = createRng(seed);
  const positions = new Float32Array(count * 3);
  const colorArr = colors ? new Float32Array(count * 3) : null;
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rng() - 0.5) * area.x * 2;
    positions[i * 3 + 1] = minY + rng() * (maxY - minY);
    positions[i * 3 + 2] = (rng() - 0.5) * area.z * 2 - 3;
    phases[i] = rng() * Math.PI * 2;
    if (colorArr) {
      const c = new THREE.Color(colors[i % colors.length]);
      colorArr[i * 3] = c.r;
      colorArr[i * 3 + 1] = c.g;
      colorArr[i * 3 + 2] = c.b;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  if (colorArr) geo.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));
  const mat = new THREE.PointsMaterial({
    color: colors ? 0xffffff : color,
    vertexColors: Boolean(colors),
    size,
    transparent: true,
    opacity: 0.86,
    depthWrite: false
  });
  const points = new THREE.Points(geo, mat);

  return {
    points,
    update(dt, elapsed) {
      const pos = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] += speedY * dt;
        pos[i * 3] += Math.sin(elapsed * 1.1 + phases[i]) * driftX * dt;
        if (speedY > 0 && pos[i * 3 + 1] > maxY) pos[i * 3 + 1] = minY;
        if (speedY < 0 && pos[i * 3 + 1] < minY) pos[i * 3 + 1] = maxY;
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

function createCloudSea(THREE, {
  count = 24,
  minRadius = 16,
  maxRadius = 46,
  y = -1.6,
  color = 0xffffff,
  emissive = 0xffe4f0,
  emissiveIntensity = 0.25,
  seed = 777
} = {}) {
  const rng = createRng(seed);
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    roughness: 0.92
  });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.2;
    const r = minRadius + rng() * (maxRadius - minRadius);
    const puff = new THREE.Group();
    const lobes = 3 + (i % 3);
    for (let j = 0; j < lobes; j++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(2.4 + rng() * 2.1, 10, 8), mat);
      s.scale.set(1.45, 0.58, 1.25);
      s.position.set((j - 1) * 2.1, (rng() - 0.5) * 0.6, (rng() - 0.5) * 1.4);
      puff.add(s);
    }
    puff.position.set(Math.cos(a) * r, y + (rng() - 0.5) * 1.4, Math.sin(a) * r - 4);
    puff.userData.baseY = puff.position.y;
    puff.userData.phase = rng() * Math.PI * 2;
    group.add(puff);
  }
  return {
    group,
    update(dt, elapsed) {
      group.children.forEach((p) => {
        p.position.y = p.userData.baseY + Math.sin(elapsed * 0.7 + p.userData.phase) * 0.28;
      });
    }
  };
}

function createMountainRing(THREE, {
  count = 14,
  minDist = 42,
  maxDist = 66,
  minH = 12,
  maxH = 26,
  color = 0x5c806e,
  snowCap = false,
  arcStart = Math.PI * 0.95,
  arcEnd = Math.PI * 2.05,
  seed = 333
} = {}) {
  const rng = createRng(seed);
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true });
  const snowMat = snowCap ? new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.75, flatShading: true }) : null;
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const a = arcStart + t * (arcEnd - arcStart) + (rng() - 0.5) * 0.08;
    const dist = minDist + rng() * (maxDist - minDist);
    const h = minH + rng() * (maxH - minH);
    const r = h * (0.65 + rng() * 0.35);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
    cone.position.set(Math.cos(a) * dist, h * 0.45 - 1, Math.sin(a) * dist);
    cone.rotation.y = rng() * Math.PI;
    g.add(cone);
    if (snowMat && h > (minH + maxH) * 0.52) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 7), snowMat);
      cap.position.set(cone.position.x, cone.position.y + h * 0.34, cone.position.z);
      cap.rotation.y = cone.rotation.y;
      g.add(cap);
    }
  }
  return g;
}

function createLanternPost(THREE, {
  height = 2.6,
  postColor = 0x3b2a22,
  glowColor = 0xffc668
} = {}) {
  const g = new THREE.Group();
  const pMat = new THREE.MeshStandardMaterial({ color: postColor, roughness: 0.65, metalness: 0.25 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, height, 8), pMat);
  post.position.y = height * 0.5;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), pMat);
  arm.position.set(0.22, height - 0.1, 0);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    new THREE.MeshBasicMaterial({ color: glowColor })
  );
  bulb.scale.set(1, 1.25, 1);
  bulb.position.set(0.45, height - 0.32, 0);
  g.add(post, arm, bulb);
  return g;
}

function createCrystalSpire(THREE, {
  radius = 0.72,
  height = 4.5,
  color = 0x62e8ff,
  emissiveIntensity = 0.55
} = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity,
    roughness: 0.16,
    metalness: 0.22,
    transparent: true,
    opacity: 0.88
  });
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.52, radius, height * 0.76, 6), mat);
  shaft.position.y = height * 0.38;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.52, height * 0.28, 6), mat);
  tip.position.y = height * 0.9;
  g.add(shaft, tip);
  return g;
}

  global.GHIBLI_BATTLE = global.GHIBLI_BATTLE || {};
  global.GHIBLI_BATTLE.ArenaHelpers = {
    createRng,
    applyPmremSkyEnv,
    createSkyDome,
    createGlowingArenaRing,
    createPainterlyTree,
    createPagodaPavilion,
    createWaterfall,
    createWaterPlane,
    createFloatingParticles,
    createCloudSea,
    createMountainRing,
    createLanternPost,
    createCrystalSpire
  };
})(window);
