(function (global) {
  'use strict';

  let cachedWindGlowTex = null;
  let cachedMistTex = null;
  let cachedVortexMandalaTex = null;
  let cachedNoiseBuffer = null;

  function getWindGlowTex(THREE) {
    if (cachedWindGlowTex) return cachedWindGlowTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(235, 255, 248, 1.0)');
    g.addColorStop(0.28, 'rgba(110, 252, 200, 0.90)');
    g.addColorStop(0.62, 'rgba(28, 198, 146, 0.42)');
    g.addColorStop(1.0, 'rgba(10, 90, 70, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedWindGlowTex = new THREE.CanvasTexture(c);
    cachedWindGlowTex.colorSpace = THREE.SRGBColorSpace;
    return cachedWindGlowTex;
  }

  function getMistTex(THREE) {
    if (cachedMistTex) return cachedMistTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(205, 248, 232, 0.56)');
    g.addColorStop(0.5, 'rgba(110, 204, 175, 0.30)');
    g.addColorStop(1.0, 'rgba(40, 110, 92, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedMistTex = new THREE.CanvasTexture(c);
    cachedMistTex.colorSpace = THREE.SRGBColorSpace;
    return cachedMistTex;
  }

  function getVortexMandalaTex(THREE) {
    if (cachedVortexMandalaTex) return cachedVortexMandalaTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const bg = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
    bg.addColorStop(0.0, 'rgba(220, 255, 242, 0.85)');
    bg.addColorStop(0.45, 'rgba(72, 240, 185, 0.45)');
    bg.addColorStop(0.85, 'rgba(20, 160, 120, 0.16)');
    bg.addColorStop(1.0, 'rgba(10, 80, 60, 0.0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(128, 128);
    for (let arm = 0; arm < 6; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI * 2) / 6);
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const t = s / 24;
        const r = 16 + t * 98;
        const ang = t * 2.2;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(205, 255, 236, 0.85)';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(110, 255, 200, 0.9)';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    cachedVortexMandalaTex = new THREE.CanvasTexture(c);
    cachedVortexMandalaTex.colorSpace = THREE.SRGBColorSpace;
    return cachedVortexMandalaTex;
  }

  function getNoiseBuffer(audioCtx) {
    if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === audioCtx.sampleRate) {
      return cachedNoiseBuffer;
    }
    const len = Math.floor(audioCtx.sampleRate * 1.1);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    cachedNoiseBuffer = buf;
    return buf;
  }

  function playCycloneCastSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      [320, 680].forEach((startFreq, idx) => {
        const noise = audioCtx.createBufferSource();
        noise.buffer = getNoiseBuffer(audioCtx);
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(idx === 0 ? 1.6 : 2.6, now);
        bp.frequency.setValueAtTime(startFreq, now);
        bp.frequency.exponentialRampToValueAtTime(startFreq * 2.4, now + 0.35);
        bp.frequency.exponentialRampToValueAtTime(startFreq * 0.75, now + 0.95);

        const nGain = audioCtx.createGain();
        nGain.gain.setValueAtTime(0.01, now);
        nGain.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.11, now + 0.18);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(audioCtx.destination);
        noise.start(now);
        noise.stop(now + 1.02);
      });

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.34);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.88);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.90);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.92);
    } catch (_) {}
  }

  function playCycloneImpactSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const thump = audioCtx.createOscillator();
      const tGain = audioCtx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(190, now);
      thump.frequency.exponentialRampToValueAtTime(52, now + 0.24);
      tGain.gain.setValueAtTime(0.18, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      thump.connect(tGain);
      tGain.connect(audioCtx.destination);
      thump.start(now);
      thump.stop(now + 0.28);

      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(audioCtx);
      const hp = audioCtx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.Q.setValueAtTime(1.4, now);
      hp.frequency.setValueAtTime(1400, now);
      hp.frequency.exponentialRampToValueAtTime(420, now + 0.32);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.36);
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

  function createTornadoFunnelMaterial(THREE) {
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
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vUv = uv;
          float twist = position.y * 0.65 - uTime * 5.8;
          float c = cos(twist * 0.16);
          float s = sin(twist * 0.16);
          vec3 p = position;
          p.xz = mat2(c, -s, s, c) * p.xz;
          float n = fbm(p * 0.72 + vec3(0.0, -uTime * 3.4, uTime * 1.4));
          vNoise = n;
          vec3 displaced = p + normal * ((n - 0.45) * 0.42);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float angle = vUv.x * 6.2831853 * 3.0;
          float helix = 0.5 + 0.5 * sin(angle + vUv.y * 14.0 - uTime * 12.0);
          float vFade = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.25);
          float density = smoothstep(0.24, 0.88, vNoise * 0.78 + helix * 0.46 + rim * 0.25);
          vec3 cDeep = vec3(0.06, 0.72, 0.55);
          vec3 cJade = vec3(0.32, 1.32, 1.05);
          vec3 cFoam = vec3(1.25, 1.85, 1.65);
          vec3 col = mix(cDeep, cJade, density);
          col = mix(col, cFoam, smoothstep(0.62, 0.96, density * 0.75 + helix * 0.35));
          float alpha = clamp(density * vFade * (0.42 + rim * 0.45) * uOpacity, 0.0, 0.84);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function createInnerVortexMaterial(THREE) {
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
        uniform float uTime;
        varying vec2 vUv;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vUv = uv;
          float n = fbm(position * 0.95 + vec3(uTime * 2.0, -uTime * 4.8, 0.0));
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.5) * 0.22);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        varying float vNoise;
        void main() {
          float spiral = 0.5 + 0.5 * sin(vUv.x * 6.2831853 * 4.0 - vUv.y * 18.0 + uTime * 15.0);
          float vFade = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
          float intensity = smoothstep(0.28, 0.92, vNoise * 0.65 + spiral * 0.55);
          vec3 col = mix(vec3(0.25, 1.25, 0.95), vec3(1.45, 1.95, 1.80), intensity);
          float alpha = clamp(intensity * vFade * 0.72 * uOpacity, 0.0, 0.82);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const skill = {
    id: 'gale-storm',
    name: '旋风乱舞',
    nameEn: 'Gale Storm',
    icon: '🌀',
    mpCost: 12,
    cooldownSec: 8,
    type: 'attack',
    targetMode: 'all',
    order: 2,
    desc: '初始群攻技：消耗 12 MP 召唤旋风横扫全体敌人（基础冷却 8 秒，升级缩减冷却）',
    descEn: 'Starter AoE: Sweeping cyclone hits ALL enemies for 12 MP (8s base CD, shorter per level).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(4, Math.round((this.cooldownSec - (lv - 1) * 1) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 12 MP)' : '灵力不足（需要 12 MP）',
          badge: isEn ? 'MP 12 · AoE' : 'MP 12 · 群攻'
        };
      }
      return { ok: true, badge: isEn ? `MP 12 · AoE · ${cd}s` : `MP 12 · 群攻 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, targets, enemyPos, playerState, audioCtx, spawnBurst, onTargetImpact } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playCycloneCastSfx(audioCtx);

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
      const lvMult = 1 + (skLv - 1) * 0.15;
      const hits = targetList.map((t, idx) => ({
        id: t.id,
        pos: t.pos.clone(),
        idx,
        damage: Math.round((16 + Math.random() * 7 + (playerState.level - 1) * 2.5) * lvMult),
        wave1Done: false,
        wave2Done: false
      }));

      const glowTex = getWindGlowTex(THREE);
      const mistTex = getMistTex(THREE);
      const mandalaTex = getVortexMandalaTex(THREE);

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];
      const shockwaves = [];

      // Stage A: Ground Wind-Vortex Sigil
      const sigilGroup = new THREE.Group();
      sigilGroup.position.set(center.x, 0.06, center.z);
      const sigilOuterGeo = new THREE.RingGeometry(2.55, 2.95, 44);
      const sigilInnerGeo = new THREE.RingGeometry(1.45, 1.72, 6);
      const mandalaGeo = new THREE.CircleGeometry(2.85, 36);
      disposablesGeo.push(sigilOuterGeo, sigilInnerGeo, mandalaGeo);

      const sigilOuterMat = new THREE.MeshBasicMaterial({
        color: 0x6ef7c2,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sigilInnerMat = new THREE.MeshBasicMaterial({
        color: 0xdcfff2,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mandalaMat = new THREE.MeshBasicMaterial({
        map: mandalaTex,
        color: 0x7effcf,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(sigilOuterMat, sigilInnerMat, mandalaMat);

      const sigilOuter = new THREE.Mesh(sigilOuterGeo, sigilOuterMat);
      const sigilInner = new THREE.Mesh(sigilInnerGeo, sigilInnerMat);
      const mandalaMesh = new THREE.Mesh(mandalaGeo, mandalaMat);
      sigilOuter.rotation.x = -Math.PI / 2;
      sigilInner.rotation.x = -Math.PI / 2;
      mandalaMesh.rotation.x = -Math.PI / 2;
      sigilGroup.add(mandalaMesh, sigilOuter, sigilInner);
      scene.add(sigilGroup);
      temporaryObjs.push(sigilGroup);

      // Stage B: Towering Tornado Funnel + Inner Vortex + Helical Wind Ribbons
      const tornadoGroup = new THREE.Group();
      tornadoGroup.position.set(center.x, 0.05, center.z);

      const funnelGeo = new THREE.CylinderGeometry(2.7, 0.72, 6.2, 36, 20, true);
      const innerGeo = new THREE.CylinderGeometry(1.45, 0.36, 5.6, 28, 12, true);
      disposablesGeo.push(funnelGeo, innerGeo);

      const funnelMat = createTornadoFunnelMaterial(THREE);
      const innerMat = createInnerVortexMaterial(THREE);
      disposablesMat.push(funnelMat, innerMat);

      const funnelMesh = new THREE.Mesh(funnelGeo, funnelMat);
      funnelMesh.position.y = 3.1;
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      innerMesh.position.y = 2.8;
      tornadoGroup.add(funnelMesh, innerMesh);

      const ribbonMats = [];
      for (let r = 0; r < 4; r++) {
        const pts = [];
        const baseAngle = (r * Math.PI * 2) / 4;
        for (let s = 0; s <= 18; s++) {
          const u = s / 18;
          const radius = 0.75 + u * 2.25;
          const ang = baseAngle + u * Math.PI * 3.1;
          const y = 0.25 + u * 5.6;
          pts.push(new THREE.Vector3(Math.cos(ang) * radius, y, Math.sin(ang) * radius));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tubeGeo = new THREE.TubeGeometry(curve, 28, r % 2 === 0 ? 0.085 : 0.06, 6, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: r % 2 === 0 ? 0x62f5bc : 0xdcffef,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(tubeGeo);
        disposablesMat.push(tubeMat);
        ribbonMats.push(tubeMat);
        tornadoGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
      }

      const vortexLight = new THREE.PointLight(0x52f2b8, 4.8, 16);
      vortexLight.position.set(1.2, 2.4, 0.8);
      tornadoGroup.add(vortexLight);

      scene.add(tornadoGroup);
      temporaryObjs.push(tornadoGroup);

      // Orbiting wind debris/leaf shards
      const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
      const shockGeo = new THREE.RingGeometry(0.5, 1.05, 32);
      const flashGeo = new THREE.SphereGeometry(0.72, 14, 10);
      disposablesGeo.push(shardGeo, shockGeo, flashGeo);

      const debris = [];
      for (let i = 0; i < 30; i++) {
        const dMat = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xdcffef : (i % 2 === 0 ? 0x5df2b5 : 0x2ec48a),
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(dMat);
        const m = new THREE.Mesh(shardGeo, dMat);
        m.scale.set(0.6, 1.5, 0.35);
        scene.add(m);
        temporaryObjs.push(m);
        debris.push({
          mesh: m,
          mat: dMat,
          angle: Math.random() * Math.PI * 2,
          height: 0.25 + Math.random() * 5.2,
          angSpeed: 5.5 + Math.random() * 6.5,
          riseSpeed: 1.4 + Math.random() * 2.2,
          radOffset: 0.82 + Math.random() * 0.48
        });
      }

      function spawnCycloneParticle(pos, isMist, vel, life) {
        const mat = new THREE.SpriteMaterial({
          map: isMist ? mistTex : glowTex,
          color: isMist ? 0x9cf2d2 : 0x7ef7c2,
          transparent: true,
          opacity: isMist ? 0.52 : 0.86,
          blending: isMist ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.copy(pos);
        const s0 = isMist ? (0.85 + Math.random() * 0.65) : (0.65 + Math.random() * 0.45);
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          vel,
          age: 0,
          life: life || (isMist ? 0.45 : 0.30),
          startScale: s0,
          endScale: isMist ? s0 * 1.9 : s0 * 0.22
        });
      }

      function triggerWaveImpact(pos, isMaster) {
        const ringMat = new THREE.MeshBasicMaterial({
          color: isMaster ? 0xd8fff0 : 0x62f5bc,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const flashMat = new THREE.MeshBasicMaterial({
          color: 0xd8fff0,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(ringMat, flashMat);

        const ring = new THREE.Mesh(shockGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pos.x, 0.09, pos.z);

        const flash = new THREE.Mesh(flashGeo, flashMat);
        flash.position.set(pos.x, 1.2, pos.z);
        scene.add(ring, flash);
        temporaryObjs.push(ring, flash);

        shockwaves.push({
          ring,
          ringMat,
          flash,
          flashMat,
          maxScale: isMaster ? 5.6 : 2.8,
          age: 0
        });

        for (let i = 0; i < (isMaster ? 12 : 6); i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 2.4 + Math.random() * 3.8;
          spawnCycloneParticle(
            new THREE.Vector3(pos.x, 1.1, pos.z),
            i % 3 === 0,
            new THREE.Vector3(Math.cos(a) * spd, 1.2 + Math.random() * 2.8, Math.sin(a) * spd),
            0.35
          );
        }
      }

      const totalDur = 1.24;
      let mistTimer = 0;
      let masterWaveDone = false;

      return new Promise((resolve) => {
        let elapsed = 0;

        ctx.registerFx((dt) => {
          elapsed += dt;
          const u = Math.min(1, elapsed / totalDur);

          // Stage A: Ground vortex sigil
          sigilOuter.rotation.z += dt * 3.6;
          sigilInner.rotation.z -= dt * 5.2;
          mandalaMesh.rotation.z += dt * 2.8;
          const sigilEnv = elapsed < 0.22
            ? Math.min(1, elapsed / 0.14)
            : (elapsed < 0.86 ? 1.0 : Math.max(0, 1 - (elapsed - 0.86) / 0.34));
          sigilGroup.scale.setScalar(0.45 + Math.min(1, elapsed / 0.24) * 0.72);
          sigilOuterMat.opacity = 0.88 * sigilEnv;
          sigilInnerMat.opacity = 0.85 * sigilEnv;
          mandalaMat.opacity = 0.72 * sigilEnv;

          // Stage B: Tornado funnel rise, spin, fade
          const riseU = Math.min(1, Math.max(0, (elapsed - 0.08) / 0.26));
          const fadeOutU = elapsed < 0.86 ? 1.0 : Math.max(0, 1 - (elapsed - 0.86) / 0.36);
          funnelMat.uniforms.uTime.value = elapsed;
          innerMat.uniforms.uTime.value = elapsed;
          funnelMat.uniforms.uOpacity.value = riseU * fadeOutU;
          innerMat.uniforms.uOpacity.value = riseU * fadeOutU;

          tornadoGroup.rotation.y += dt * 11.5;
          tornadoGroup.scale.set(
            0.45 + riseU * 0.65 + u * 0.18,
            0.12 + riseU * 0.92,
            0.45 + riseU * 0.65 + u * 0.18
          );
          ribbonMats.forEach((rm, rIdx) => {
            rm.opacity = (0.72 + Math.sin(elapsed * 18 + rIdx) * 0.14) * riseU * fadeOutU;
          });
          vortexLight.intensity = (4.8 + Math.sin(elapsed * 24) * 1.1) * riseU * fadeOutU;

          // Orbiting debris shards
          for (const d of debris) {
            d.angle += d.angSpeed * dt;
            d.height += d.riseSpeed * dt;
            if (d.height > 5.6) d.height = 0.25;
            const heightFrac = d.height / 5.6;
            const r = (0.85 + heightFrac * 2.2) * d.radOffset * (0.65 + riseU * 0.45);
            d.mesh.position.set(
              center.x + Math.cos(d.angle) * r,
              d.height * (0.2 + riseU * 0.8),
              center.z + Math.sin(d.angle) * r
            );
            d.mesh.rotation.y = -d.angle;
            d.mesh.rotation.z += dt * 10;
            d.mat.opacity = 0.9 * riseU * fadeOutU;
          }

          mistTimer += dt;
          if (mistTimer >= 0.045 && elapsed < 0.92) {
            mistTimer = 0;
            const a = Math.random() * Math.PI * 2;
            const r = 1.1 + Math.random() * 1.6;
            spawnCycloneParticle(
              new THREE.Vector3(center.x + Math.cos(a) * r, 0.35 + Math.random() * 1.2, center.z + Math.sin(a) * r),
              Math.random() > 0.45,
              new THREE.Vector3(-Math.sin(a) * 2.6, 2.2 + Math.random() * 2.2, Math.cos(a) * 2.6),
              0.42
            );
          }

          // Stage C: Two-wave staggered impacts
          hits.forEach((h) => {
            if (!h.wave1Done && elapsed >= 0.42 + h.idx * 0.06) {
              h.wave1Done = true;
              onTargetImpact?.(h.id);
              spawnBurst?.(h.pos.clone().add(new THREE.Vector3(0, 1.15, 0)), 0x6ef7c8, 14);
              triggerWaveImpact(h.pos, false);
              if (h.idx === 0) playCycloneImpactSfx(audioCtx);
            }
            if (!h.wave2Done && elapsed >= 0.72 + h.idx * 0.05) {
              h.wave2Done = true;
              onTargetImpact?.(h.id);
              spawnBurst?.(h.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xd8fff0, 12);
              triggerWaveImpact(h.pos, false);
            }
          });

          if (!masterWaveDone && elapsed >= 0.74) {
            masterWaveDone = true;
            triggerWaveImpact(center, true);
            playCycloneImpactSfx(audioCtx);
          }

          // Update particles
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.age += dt;
            const pu = Math.min(1, p.age / p.life);
            p.obj.position.addScaledVector(p.vel, dt);
            const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, pu);
            p.obj.scale.setScalar(Math.max(0.02, sc));
            p.mat.opacity = Math.max(0, (1 - pu) * (p.mat.blending === THREE.AdditiveBlending ? 0.85 : 0.48));
            if (pu >= 1) {
              scene.remove(p.obj);
              particles.splice(i, 1);
            }
          }

          // Update shockwaves
          for (let i = shockwaves.length - 1; i >= 0; i--) {
            const sw = shockwaves[i];
            sw.age += dt;
            const ru = Math.min(1, sw.age / 0.42);
            sw.ring.scale.setScalar(0.75 + ru * sw.maxScale);
            sw.ringMat.opacity = Math.max(0, 0.92 * (1 - ru));
            if (ru >= 1 && sw.ring.parent) scene.remove(sw.ring);

            const fu = Math.min(1, sw.age / 0.22);
            sw.flash.scale.setScalar(0.8 + fu * 2.2);
            sw.flashMat.opacity = Math.max(0, 0.85 * (1 - fu));
            if (fu >= 1 && sw.flash.parent) scene.remove(sw.flash);
          }

          if (elapsed >= totalDur) {
            for (const o of temporaryObjs) {
              if (o.parent) o.parent.remove(o);
            }
            for (const g of disposablesGeo) g.dispose();
            for (const m of disposablesMat) m.dispose();

            const avgDmg = hits.length ? Math.round(hits.reduce((a, b) => a + b.damage, 0) / hits.length) : 0;
            resolve({
              targetMode: 'all',
              hits,
              damage: hits.length === 1 ? hits[0].damage : 0,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `🌀 Gale Storm swept all ${hits.length} enemies for ~${avgDmg} base AoE damage each!`
                : `🌀 「旋风乱舞」横扫全场的 ${hits.length} 名敌人，每名受到约 ${avgDmg} 点风伤！`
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
