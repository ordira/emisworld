(function (global) {
  'use strict';

  let cachedStarOrbTex = null;
  let cachedPaintPuffTex = null;
  let cachedNoiseBuffer = null;

  function getStarOrbTex(THREE) {
    if (cachedStarOrbTex) return cachedStarOrbTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 235, 1.0)');
    g.addColorStop(0.24, 'rgba(255, 218, 95, 0.94)');
    g.addColorStop(0.50, 'rgba(98, 175, 255, 0.55)');
    g.addColorStop(0.78, 'rgba(58, 108, 235, 0.25)');
    g.addColorStop(1.0, 'rgba(24, 46, 130, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    // Concentric dashed Van Gogh brush halo
    ctx.save();
    ctx.translate(64, 64);
    ctx.strokeStyle = 'rgba(255, 235, 145, 0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    cachedStarOrbTex = new THREE.CanvasTexture(c);
    cachedStarOrbTex.colorSpace = THREE.SRGBColorSpace;
    return cachedStarOrbTex;
  }

  function getPaintPuffTex(THREE) {
    if (cachedPaintPuffTex) return cachedPaintPuffTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
    g.addColorStop(0.38, 'rgba(255, 225, 175, 0.72)');
    g.addColorStop(0.75, 'rgba(180, 150, 255, 0.28)');
    g.addColorStop(1.0, 'rgba(60, 40, 120, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedPaintPuffTex = new THREE.CanvasTexture(c);
    cachedPaintPuffTex.colorSpace = THREE.SRGBColorSpace;
    return cachedPaintPuffTex;
  }

  function getNoiseBuffer(audioCtx) {
    if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === audioCtx.sampleRate) {
      return cachedNoiseBuffer;
    }
    const len = Math.floor(audioCtx.sampleRate * 1.0);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    cachedNoiseBuffer = buf;
    return buf;
  }

  function playArtCastSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      // Impressionist major-9th celesta/harp arpeggio
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.01, now + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.10, now + i * 0.055 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.42);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.44);
      });

      // Sweeping brushstroke noise
      const brush = audioCtx.createBufferSource();
      brush.buffer = getNoiseBuffer(audioCtx);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(1.8, now);
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(1550, now + 0.28);
      const bGain = audioCtx.createGain();
      bGain.gain.setValueAtTime(0.01, now);
      bGain.gain.linearRampToValueAtTime(0.09, now + 0.12);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      brush.connect(bp);
      bp.connect(bGain);
      bGain.connect(audioCtx.destination);
      brush.start(now);
      brush.stop(now + 0.44);
    } catch (_) {}
  }

  function playArtImpactSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      [659.25, 987.77, 1318.51].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        osc.frequency.linearRampToValueAtTime(freq * 1.03, now + idx * 0.04 + 0.18);
        osc.frequency.linearRampToValueAtTime(freq * 0.98, now + idx * 0.04 + 0.36);
        gain.gain.setValueAtTime(0.08, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.38);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.40);
      });
    } catch (_) {}
  }

  const NOISE_GLSL = `
    float hash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }
    float vnoise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
            mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
            mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }
    float fbm(vec3 p) {
      float v = 0.0;
      float a = 0.52;
      for (int i = 0; i < 4; i++) {
        v += a * vnoise(p);
        p = p * 2.05 + vec3(1.7, 9.2, 4.1);
        a *= 0.5;
      }
      return v;
    }
  `;

  function createStarryCanvasMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        ${NOISE_GLSL}
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          float ang = atan(p.y, p.x);
          float swirlAng = ang + r * 3.4 - uTime * 2.2;
          vec3 samplePos = vec3(cos(swirlAng) * r * 3.2, sin(swirlAng) * r * 3.2, uTime * 0.55);
          float n1 = fbm(samplePos);
          float n2 = fbm(samplePos * 1.9 + vec3(4.2, n1 * 2.4, -uTime * 0.9));
          float strokes = 0.5 + 0.5 * sin(swirlAng * 5.0 + n1 * 7.0);

          vec3 cCobalt = vec3(0.12, 0.28, 1.05);
          vec3 cGold = vec3(1.75, 1.32, 0.28);
          vec3 cRose = vec3(1.55, 0.45, 1.15);

          vec3 col = mix(cCobalt, cGold, smoothstep(0.32, 0.82, n2 * 0.72 + strokes * 0.35));
          col = mix(col, cRose, smoothstep(0.58, 0.94, n1 * 0.85));

          // Twinkling procedural star dots
          float starCell = vnoise(vec3(p * 14.0, floor(uTime * 3.0) * 0.17));
          float star = smoothstep(0.84, 0.96, starCell);
          col += vec3(1.85, 1.68, 1.15) * star;

          float radialFade = (1.0 - smoothstep(0.52, 1.0, r)) * smoothstep(0.02, 0.14, r);
          float alpha = clamp((0.35 + n2 * 0.55 + star * 0.4) * radialFade * uOpacity, 0.0, 0.88);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function createBrushRibbonMaterial(THREE, colorRgb, seed) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
        uColor: { value: new THREE.Vector3(colorRgb[0], colorRgb[1], colorRgb[2]) },
        uOpacity: { value: 1.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime;
        uniform float uSeed;
        varying vec2 vUv;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vUv = uv;
          float n = fbm(position * 1.4 + vec3(uSeed, uTime * 2.8, -uTime * 2.1));
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.45) * 0.14);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying float vNoise;
        void main() {
          float endFade = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);
          float impasto = smoothstep(0.24, 0.86, vNoise + 0.25 * sin(vUv.x * 24.0 - uTime * 9.0));
          vec3 col = mix(uColor, vec3(1.75, 1.55, 1.15), smoothstep(0.65, 0.98, impasto) * 0.55);
          float alpha = clamp(endFade * (0.38 + impasto * 0.62) * uOpacity, 0.0, 0.92);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const skill = {
    id: 'artistic-heart',
    name: '艺术人心',
    nameEn: 'Artistic Heart',
    icon: '🎨',
    mpCost: 22,
    cooldownSec: 12,
    type: 'attack',
    targetMode: 'all',
    order: 6,
    requiresUnlock: true,
    unlockBossId: 'boss_vangogh_spirit',
    unlockSource: '梵高星空小镇 · 星月画灵',
    unlockSourceEn: 'Van Gogh Town · Starry Brush Spirit',
    desc: '星月画灵绝技（消耗 22 MP）：以金蓝油彩星云横扫全体敌人，并有高概率使其陷入「混乱」幻觉（随机攻防/误伤或发呆跳过）。',
    descEn: 'Brush Spirit Mastery (22 MP): Sweeps ALL foes in starry golden-blue paint with a high chance to inflict Confusion (random heal/friendly-fire/skip).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(7, Math.round((this.cooldownSec - (lv - 1) * 1.0) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 22 MP)' : '灵力不足（需要 22 MP）',
          badge: isEn ? `MP 22 · AoE Confuse` : `MP 22 · 群攻混乱`
        };
      }
      return { ok: true, badge: isEn ? `MP 22 · AoE Confuse · ${cd}s` : `MP 22 · 群攻混乱 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, playerPos, targets, enemyPos, playerState, audioCtx, spawnBurst, onTargetImpact } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playArtCastSfx(audioCtx);

      const targetList = (Array.isArray(targets) && targets.length > 0)
        ? targets
        : [{ id: 'single', pos: enemyPos || new THREE.Vector3(5.2, 0, 0) }];

      const center = new THREE.Vector3(5.2, 0, 0);
      if (targetList.length > 0) {
        center.set(0, 0, 0);
        targetList.forEach((t) => center.add(t.pos));
        center.divideScalar(targetList.length);
      }

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.16;
      const confuseChance = Math.min(0.85, 0.65 + (skLv - 1) * 0.05);

      const hits = targetList.map((t, idx) => {
        const dmg = Math.round((30 + Math.random() * 10 + (playerState.level - 1) * 4.2) * lvMult);
        const procConfuse = Math.random() < confuseChance;
        return {
          id: t.id,
          pos: t.pos.clone(),
          idx,
          damage: dmg,
          inflictStatus: procConfuse ? 'confusion' : null,
          statusTurns: 2,
          bursted: false
        };
      });

      const starOrbTex = getStarOrbTex(THREE);
      const paintPuffTex = getPaintPuffTex(THREE);
      const pBase = playerPos ? playerPos.clone() : new THREE.Vector3(-5.6, 0, 0.2);
      const sigilCenter = pBase.clone().add(new THREE.Vector3(0.75, 1.38, 0));

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];
      const impactEffects = [];

      const moteGeo = new THREE.OctahedronGeometry(0.09, 0);
      const streamOrbGeo = new THREE.SphereGeometry(0.24, 10, 8);
      const flashGeo = new THREE.SphereGeometry(0.75, 14, 10);
      const shockGeo = new THREE.RingGeometry(0.45, 0.96, 30);
      const confuseRingGeo = new THREE.TorusGeometry(0.55, 0.055, 8, 24);
      disposablesGeo.push(moteGeo, streamOrbGeo, flashGeo, shockGeo, confuseRingGeo);

      // Stage A: Painterly Palette Sigil + 3 Curving Paint-Stream Projectiles
      const sigilGroup = new THREE.Group();
      sigilGroup.position.copy(sigilCenter);
      const toCenter = center.clone().add(new THREE.Vector3(0, 1.0, 0)).sub(sigilCenter);
      sigilGroup.rotation.y = Math.atan2(toCenter.x, toCenter.z);

      const sOuterGeo = new THREE.RingGeometry(0.98, 1.18, 36);
      const sInnerGeo = new THREE.RingGeometry(0.58, 0.72, 6);
      const sDiscGeo = new THREE.CircleGeometry(1.04, 28);
      disposablesGeo.push(sOuterGeo, sInnerGeo, sDiscGeo);

      const sOuterMat = new THREE.MeshBasicMaterial({
        color: 0xffd24c,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sInnerMat = new THREE.MeshBasicMaterial({
        color: 0x3b6ee8,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sDiscMat = new THREE.MeshBasicMaterial({
        map: starOrbTex,
        color: 0x62d8ff,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(sOuterMat, sInnerMat, sDiscMat);

      const sOuter = new THREE.Mesh(sOuterGeo, sOuterMat);
      const sInner = new THREE.Mesh(sInnerGeo, sInnerMat);
      const sDisc = new THREE.Mesh(sDiscGeo, sDiscMat);
      sigilGroup.add(sDisc, sOuter, sInner);
      scene.add(sigilGroup);
      temporaryObjs.push(sigilGroup);

      const streamColors = [0xffd24c, 0x3b6ee8, 0xff8ad4];
      const paintStreams = streamColors.map((colHex, idx) => {
        const sMat = new THREE.MeshBasicMaterial({
          color: colHex,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(sMat);
        const mesh = new THREE.Mesh(streamOrbGeo, sMat);
        mesh.position.copy(sigilCenter);
        scene.add(mesh);
        temporaryObjs.push(mesh);
        const offsetZ = (idx - 1) * 1.45;
        return {
          mesh,
          mat: sMat,
          color: colHex,
          startPos: sigilCenter.clone(),
          ctrlPos: sigilCenter.clone().lerp(center, 0.5).add(new THREE.Vector3(0, 2.4 + (idx % 2) * 0.7, offsetZ)),
          endPos: center.clone().add(new THREE.Vector3(0, 1.1, 0)),
          delay: idx * 0.045,
          done: false,
          trailTimer: 0
        };
      });

      // Stage B: Starry Night Ground Vortex + 5 Undulating Oil-Paint Ribbons + 6 Star-Orbs
      const nebulaGroup = new THREE.Group();
      nebulaGroup.position.set(center.x, 0, center.z);
      nebulaGroup.visible = false;

      const canvasGeo = new THREE.CircleGeometry(4.4, 48);
      disposablesGeo.push(canvasGeo);
      const canvasMat = createStarryCanvasMaterial(THREE);
      disposablesMat.push(canvasMat);
      const canvasMesh = new THREE.Mesh(canvasGeo, canvasMat);
      canvasMesh.rotation.x = -Math.PI / 2;
      canvasMesh.position.y = 0.07;
      nebulaGroup.add(canvasMesh);

      const ribbonSpecs = [
        { rgb: [0.22, 0.52, 1.55], seed: 1.2 },
        { rgb: [1.75, 1.32, 0.30], seed: 4.5 },
        { rgb: [1.55, 0.45, 1.25], seed: 7.8 },
        { rgb: [0.38, 1.38, 1.75], seed: 11.1 },
        { rgb: [1.68, 1.15, 0.42], seed: 14.4 }
      ];
      const ribbonMats = [];
      ribbonSpecs.forEach((spec, rIdx) => {
        const pts = [];
        const baseA = (rIdx / ribbonSpecs.length) * Math.PI * 2;
        for (let s = 0; s <= 22; s++) {
          const frac = s / 22;
          const ang = baseA + frac * Math.PI * 2.2;
          const rad = 1.65 + (rIdx % 3) * 0.72 + Math.sin(frac * Math.PI * 2) * 0.35;
          const y = 0.55 + rIdx * 0.34 + Math.sin(frac * Math.PI * 3 + rIdx) * 0.48;
          pts.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const rGeo = new THREE.TubeGeometry(curve, 32, 0.11, 8, false);
        const rMat = createBrushRibbonMaterial(THREE, spec.rgb, spec.seed);
        disposablesGeo.push(rGeo);
        disposablesMat.push(rMat);
        ribbonMats.push(rMat);
        nebulaGroup.add(new THREE.Mesh(rGeo, rMat));
      });

      const starSphereGeo = new THREE.SphereGeometry(0.18, 10, 8);
      disposablesGeo.push(starSphereGeo);
      const starOrbs = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rad = 2.1 + (i % 2) * 1.15;
        const y = 1.45 + (i % 3) * 0.65;

        const orbMat = new THREE.MeshBasicMaterial({
          color: 0xffe484,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const haloMat = new THREE.SpriteMaterial({
          map: starOrbTex,
          color: i % 2 === 0 ? 0xffd24c : 0x62d8ff,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(orbMat, haloMat);

        const orb = new THREE.Mesh(starSphereGeo, orbMat);
        orb.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
        const halo = new THREE.Sprite(haloMat);
        halo.scale.setScalar(1.35);
        orb.add(halo);
        nebulaGroup.add(orb);
        starOrbs.push({ orb, orbMat, haloMat, baseY: y });
      }

      const goldLight = new THREE.PointLight(0xffd24c, 4.6, 16);
      goldLight.position.set(0.8, 2.5, 0.5);
      const blueLight = new THREE.PointLight(0x3b6ee8, 3.8, 16);
      blueLight.position.set(-0.8, 2.2, -0.5);
      nebulaGroup.add(goldLight, blueLight);

      scene.add(nebulaGroup);
      temporaryObjs.push(nebulaGroup);

      function spawnArtParticle(origin, colorHex, kind, vel) {
        if (kind === 'mote') {
          const mat = new THREE.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(mat);
          const m = new THREE.Mesh(moteGeo, mat);
          m.position.copy(origin);
          scene.add(m);
          temporaryObjs.push(m);
          particles.push({
            obj: m,
            mat,
            vel,
            gravity: -0.9,
            age: 0,
            life: 0.40 + Math.random() * 0.22,
            startScale: 0.85 + Math.random() * 0.7,
            endScale: 0.1,
            isSprite: false
          });
          return;
        }
        const mat = new THREE.SpriteMaterial({
          map: paintPuffTex,
          color: colorHex,
          transparent: true,
          opacity: 0.86,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.copy(origin);
        const s0 = 0.65 + Math.random() * 0.5;
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          vel,
          gravity: 0.6,
          age: 0,
          life: 0.34 + Math.random() * 0.20,
          startScale: s0,
          endScale: s0 * 0.25,
          isSprite: true
        });
      }

      function triggerArtHit(h) {
        const hitPos = h.pos.clone().add(new THREE.Vector3(0, 1.2, 0));
        onTargetImpact?.(h.id);
        spawnBurst?.(hitPos, h.inflictStatus ? 0xff9ce6 : 0xffd24c, 16);

        const flashMat = new THREE.MeshBasicMaterial({
          color: h.inflictStatus ? 0xffa6e8 : 0xffe484,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const shockMat = new THREE.MeshBasicMaterial({
          color: h.inflictStatus ? 0xff8ad4 : 0x62d8ff,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(flashMat, shockMat);

        const flash = new THREE.Mesh(flashGeo, flashMat);
        flash.position.copy(hitPos);
        const shock = new THREE.Mesh(shockGeo, shockMat);
        shock.rotation.x = -Math.PI / 2;
        shock.position.set(h.pos.x, 0.1, h.pos.z);
        scene.add(flash, shock);
        temporaryObjs.push(flash, shock);

        let confuseGroup = null;
        let cMat1 = null;
        let cMat2 = null;
        if (h.inflictStatus === 'confusion') {
          confuseGroup = new THREE.Group();
          confuseGroup.position.set(h.pos.x, 2.35, h.pos.z);
          cMat1 = new THREE.MeshBasicMaterial({
            color: 0xff8ad4,
            transparent: true,
            opacity: 0.94,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          cMat2 = new THREE.MeshBasicMaterial({
            color: 0xffd24c,
            transparent: true,
            opacity: 0.94,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(cMat1, cMat2);
          const cr1 = new THREE.Mesh(confuseRingGeo, cMat1);
          cr1.rotation.x = Math.PI / 2 - 0.32;
          const cr2 = new THREE.Mesh(confuseRingGeo, cMat2);
          cr2.rotation.x = Math.PI / 2 + 0.32;
          cr2.scale.setScalar(0.75);
          confuseGroup.add(cr1, cr2);
          scene.add(confuseGroup);
          temporaryObjs.push(confuseGroup);
        }

        impactEffects.push({
          flash,
          flashMat,
          shock,
          shockMat,
          confuseGroup,
          cMat1,
          cMat2,
          age: 0
        });

        const palette = [0x3b6ee8, 0xffd24c, 0xff8ad4, 0x62d8ff];
        for (let k = 0; k < 8; k++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 2.0 + Math.random() * 3.4;
          spawnArtParticle(
            hitPos.clone(),
            palette[k % palette.length],
            k % 2 === 0 ? 'mote' : 'puff',
            new THREE.Vector3(Math.cos(a) * spd, 1.4 + Math.random() * 2.8, Math.sin(a) * spd)
          );
        }
      }

      const streamEndAt = 0.26;
      const totalDur = 1.28;
      let impactSoundPlayed = false;
      let swirlParticleTimer = 0;
      const tmpPos = new THREE.Vector3();

      return new Promise((resolve) => {
        let elapsed = 0;

        ctx.registerFx((dt) => {
          elapsed += dt;

          // Stage A: Palette sigil & curving paint streams
          if (sigilGroup.parent) {
            sOuter.rotation.z += dt * 3.6;
            sInner.rotation.z -= dt * 4.8;
            const sFade = elapsed < 0.22
              ? Math.min(1, elapsed / 0.10)
              : Math.max(0, 1 - (elapsed - 0.22) / 0.20);
            sOuterMat.opacity = 0.92 * sFade;
            sInnerMat.opacity = 0.9 * sFade;
            sDiscMat.opacity = 0.62 * sFade;
            sigilGroup.scale.setScalar(0.8 + Math.min(1, elapsed / 0.20) * 0.32);
            if (sFade <= 0.01) scene.remove(sigilGroup);
          }

          for (const st of paintStreams) {
            if (st.done) continue;
            const localT = elapsed - st.delay;
            if (localT <= 0) continue;
            const su = Math.min(1, localT / (streamEndAt - 0.04));
            const inv = 1 - su;
            tmpPos.set(
              inv * inv * st.startPos.x + 2 * inv * su * st.ctrlPos.x + su * su * st.endPos.x,
              inv * inv * st.startPos.y + 2 * inv * su * st.ctrlPos.y + su * su * st.endPos.y,
              inv * inv * st.startPos.z + 2 * inv * su * st.ctrlPos.z + su * su * st.endPos.z
            );
            st.mesh.position.copy(tmpPos);
            st.trailTimer += dt;
            if (st.trailTimer >= 0.025) {
              st.trailTimer = 0;
              spawnArtParticle(
                tmpPos.clone(),
                st.color,
                'puff',
                new THREE.Vector3((Math.random() - 0.5) * 1.1, 0.5 + Math.random() * 0.6, (Math.random() - 0.5) * 1.1)
              );
            }
            if (su >= 1) {
              st.done = true;
              scene.remove(st.mesh);
            }
          }

          // Stage B: Starry Night Vortex & Oil-Paint Ribbons
          if (elapsed >= 0.18) {
            if (!nebulaGroup.visible) nebulaGroup.visible = true;
            const nLocal = elapsed - 0.18;
            const unfold = Math.min(1, nLocal / 0.24);
            const fadeOut = elapsed < 0.94 ? 1.0 : Math.max(0, 1 - (elapsed - 0.94) / 0.34);

            canvasMat.uniforms.uTime.value = elapsed;
            canvasMat.uniforms.uOpacity.value = unfold * fadeOut;
            ribbonMats.forEach((rm) => {
              rm.uniforms.uTime.value = elapsed;
              rm.uniforms.uOpacity.value = unfold * fadeOut;
            });

            nebulaGroup.rotation.y += dt * 4.8;
            nebulaGroup.scale.setScalar(0.38 + unfold * 0.68);
            starOrbs.forEach((so, idx) => {
              so.orb.position.y = so.baseY + Math.sin(elapsed * 6.5 + idx) * 0.18;
              so.orbMat.opacity = 0.95 * unfold * fadeOut;
              so.haloMat.opacity = 0.9 * unfold * fadeOut;
            });
            goldLight.intensity = 4.6 * unfold * fadeOut;
            blueLight.intensity = 3.8 * unfold * fadeOut;

            swirlParticleTimer += dt;
            if (swirlParticleTimer >= 0.045 && elapsed < 0.96) {
              swirlParticleTimer = 0;
              const a = Math.random() * Math.PI * 2;
              const r = 1.4 + Math.random() * 2.2;
              const palette = [0x3b6ee8, 0xffd24c, 0xff8ad4, 0x62d8ff];
              spawnArtParticle(
                new THREE.Vector3(center.x + Math.cos(a) * r, 0.4 + Math.random() * 1.8, center.z + Math.sin(a) * r),
                palette[Math.floor(Math.random() * palette.length)],
                Math.random() > 0.45 ? 'mote' : 'puff',
                new THREE.Vector3(-Math.sin(a) * 2.0, 1.2 + Math.random() * 1.6, Math.cos(a) * 2.0)
              );
            }
          }

          // Stage C: Staggered Enemy Hits & Confusion Halos
          hits.forEach((h) => {
            if (!h.bursted && elapsed >= 0.48 + h.idx * 0.07) {
              h.bursted = true;
              triggerArtHit(h);
              if (!impactSoundPlayed) {
                impactSoundPlayed = true;
                playArtImpactSfx(audioCtx);
              }
            }
          });

          // Update impact effects
          for (let i = impactEffects.length - 1; i >= 0; i--) {
            const ef = impactEffects[i];
            ef.age += dt;
            const fu = Math.min(1, ef.age / 0.22);
            ef.flash.scale.setScalar(0.8 + fu * 2.2);
            ef.flashMat.opacity = Math.max(0, 0.9 * (1 - fu));
            if (fu >= 1 && ef.flash.parent) scene.remove(ef.flash);

            const su = Math.min(1, ef.age / 0.44);
            ef.shock.scale.setScalar(0.6 + su * 2.8);
            ef.shockMat.opacity = Math.max(0, 0.92 * (1 - su));
            if (su >= 1 && ef.shock.parent) scene.remove(ef.shock);

            if (ef.confuseGroup) {
              ef.confuseGroup.rotation.y += dt * 7.5;
              ef.confuseGroup.position.y += dt * 0.45;
              const cu = Math.min(1, ef.age / 0.65);
              ef.cMat1.opacity = Math.max(0, 0.94 * (1 - cu));
              ef.cMat2.opacity = Math.max(0, 0.94 * (1 - cu));
            }
          }

          // Update particles
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.age += dt;
            const pu = Math.min(1, p.age / p.life);
            p.vel.y += p.gravity * dt;
            p.obj.position.addScaledVector(p.vel, dt);
            if (!p.isSprite) {
              p.obj.rotation.x += dt * 10;
              p.obj.rotation.y += dt * 12;
            }
            const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, pu);
            p.obj.scale.setScalar(Math.max(0.02, sc));
            p.mat.opacity = Math.max(0, (1 - pu) * 0.9);
            if (pu >= 1) {
              scene.remove(p.obj);
              particles.splice(i, 1);
            }
          }

          if (elapsed >= totalDur) {
            for (const o of temporaryObjs) {
              if (o.parent) o.parent.remove(o);
            }
            for (const g of disposablesGeo) g.dispose();
            for (const m of disposablesMat) m.dispose();

            const avgDmg = hits.length ? Math.round(hits.reduce((a, b) => a + b.damage, 0) / hits.length) : 0;
            const confusedCnt = hits.filter((h) => h.inflictStatus === 'confusion').length;
            resolve({
              targetMode: 'all',
              hits,
              damage: hits.length === 1 ? hits[0].damage : 0,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `🎨 Artistic Heart swept ${hits.length} foes (~${avgDmg} dmg each${confusedCnt ? `, ${confusedCnt} Inflicted CONFUSION!` : ''})!`
                : `🎨 「艺术人心」星月油彩席卷全场 ${hits.length} 敌，每名受到约 ${avgDmg} 点灵绘伤害${confusedCnt ? `，其中 ${confusedCnt} 名陷入「混乱」幻觉！` : '！'}`
            });
            return false;
          }
          return true;
        });
      });
    }
  };

  global.GHIBLI_SKILLS = global.GHIBLI_SKILLS || [];
  global.GHIBLI_SKILLS.push(skill);
})(window);
