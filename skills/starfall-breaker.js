(function (global) {
  'use strict';

  let cachedStarGlowTex = null;
  let cachedNebulaSmokeTex = null;
  let cachedCosmicCraterTex = null;
  let cachedNoiseBuffer = null;

  function getStarGlowTex(THREE) {
    if (cachedStarGlowTex) return cachedStarGlowTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(255, 255, 245, 1.0)');
    g.addColorStop(0.24, 'rgba(255, 224, 130, 0.94)');
    g.addColorStop(0.55, 'rgba(186, 108, 255, 0.48)');
    g.addColorStop(1.0, 'rgba(80, 24, 140, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    // Subtle 4-point star flare
    ctx.save();
    ctx.translate(64, 64);
    ctx.fillStyle = 'rgba(255, 250, 225, 0.85)';
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 52, 4.2, (i * Math.PI) / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    cachedStarGlowTex = new THREE.CanvasTexture(c);
    cachedStarGlowTex.colorSpace = THREE.SRGBColorSpace;
    return cachedStarGlowTex;
  }

  function getNebulaSmokeTex(THREE) {
    if (cachedNebulaSmokeTex) return cachedNebulaSmokeTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(92, 46, 130, 0.68)');
    g.addColorStop(0.45, 'rgba(48, 24, 82, 0.44)');
    g.addColorStop(1.0, 'rgba(18, 10, 32, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedNebulaSmokeTex = new THREE.CanvasTexture(c);
    cachedNebulaSmokeTex.colorSpace = THREE.SRGBColorSpace;
    return cachedNebulaSmokeTex;
  }

  function getCosmicCraterTex(THREE) {
    if (cachedCosmicCraterTex) return cachedCosmicCraterTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const scorch = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
    scorch.addColorStop(0.0, 'rgba(18, 10, 34, 0.92)');
    scorch.addColorStop(0.45, 'rgba(42, 18, 72, 0.68)');
    scorch.addColorStop(0.80, 'rgba(20, 10, 40, 0.30)');
    scorch.addColorStop(1.0, 'rgba(10, 6, 20, 0.0)');
    ctx.fillStyle = scorch;
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    // Glowing fractured star ring & rays
    ctx.save();
    ctx.translate(128, 128);
    ctx.strokeStyle = 'rgba(255, 212, 110, 0.85)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255, 175, 80, 0.9)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.lineTo(Math.cos(a + 0.08) * 112, Math.sin(a + 0.08) * 112);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 214, 115, 0.88)' : 'rgba(195, 130, 255, 0.88)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();

    cachedCosmicCraterTex = new THREE.CanvasTexture(c);
    cachedCosmicCraterTex.colorSpace = THREE.SRGBColorSpace;
    return cachedCosmicCraterTex;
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

  function playStarfallCastSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      // Celestial chord shimmer
      [587.33, 880, 1174.66].forEach((freq, idx) => {
        const chime = audioCtx.createOscillator();
        const cGain = audioCtx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(freq, now + idx * 0.04);
        cGain.gain.setValueAtTime(0.01, now + idx * 0.04);
        cGain.gain.linearRampToValueAtTime(0.08, now + idx * 0.04 + 0.05);
        cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        chime.connect(cGain);
        cGain.connect(audioCtx.destination);
        chime.start(now + idx * 0.04);
        chime.stop(now + 0.44);
      });

      // Diving meteor scream
      const dive = audioCtx.createOscillator();
      const dGain = audioCtx.createGain();
      dive.type = 'sawtooth';
      dive.frequency.setValueAtTime(1180, now + 0.16);
      dive.frequency.exponentialRampToValueAtTime(175, now + 0.62);
      dGain.gain.setValueAtTime(0.001, now);
      dGain.gain.linearRampToValueAtTime(0.11, now + 0.24);
      dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.63);
      dive.connect(dGain);
      dGain.connect(audioCtx.destination);
      dive.start(now + 0.16);
      dive.stop(now + 0.64);
    } catch (_) {}
  }

  function playStarfallImpactSfx(audioCtx, isCrit) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const boom = audioCtx.createOscillator();
      const bGain = audioCtx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(isCrit ? 190 : 155, now);
      boom.frequency.exponentialRampToValueAtTime(36, now + 0.46);
      bGain.gain.setValueAtTime(isCrit ? 0.28 : 0.24, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      boom.connect(bGain);
      bGain.connect(audioCtx.destination);
      boom.start(now);
      boom.stop(now + 0.50);

      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(audioCtx);
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(isCrit ? 1800 : 1300, now);
      lp.frequency.exponentialRampToValueAtTime(160, now + 0.46);
      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.50);

      const sparkleFreqs = isCrit ? [1046.5, 1318.5, 1567.98] : [880, 1174.66];
      sparkleFreqs.forEach((f, idx) => {
        const sOsc = audioCtx.createOscillator();
        const sGain = audioCtx.createGain();
        sOsc.type = 'triangle';
        sOsc.frequency.setValueAtTime(f, now + idx * 0.03);
        sGain.gain.setValueAtTime(0.09, now + idx * 0.03);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        sOsc.connect(sGain);
        sGain.connect(audioCtx.destination);
        sOsc.start(now + idx * 0.03);
        sOsc.stop(now + 0.38);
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

  function createStarCoreMaterial(THREE, isCrit) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCrit: { value: isCrit ? 1.0 : 0.0 }
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vec3 p = position * 2.3 + vec3(uTime * 2.4, -uTime * 3.6, uTime * 1.9);
          float n = fbm(p);
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.46) * 0.26);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uCrit;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalW), normalize(vViewDir))), 1.9);
          float heat = clamp(vNoise * 1.15 + (1.0 - fresnel) * 0.34 - 0.14, 0.0, 1.0);
          vec3 cCrust = vec3(0.16, 0.06, 0.35);
          vec3 cMid = mix(vec3(0.85, 0.42, 1.25), vec3(1.45, 0.24, 0.78), uCrit);
          vec3 cHot = mix(vec3(1.85, 1.38, 0.58), vec3(2.1, 0.55, 1.35), uCrit);
          vec3 cCore = vec3(2.0, 1.92, 1.65);
          vec3 col = mix(cCrust, cMid, smoothstep(0.08, 0.42, heat));
          col = mix(col, cHot, smoothstep(0.40, 0.74, heat));
          col = mix(col, cCore, smoothstep(0.76, 0.96, heat));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
  }

  function createStarCoronaMaterial(THREE, isCrit) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCrit: { value: isCrit ? 1.0 : 0.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vec3 p = position * 2.5 + vec3(-uTime * 4.5, uTime * 3.1, 2.7);
          float n = fbm(p);
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.40) * 0.34);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uCrit;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.35);
          float plasma = smoothstep(0.32, 0.88, vNoise + rim * 0.28);
          vec3 cEdge = mix(vec3(0.68, 0.38, 1.45), vec3(1.55, 0.28, 0.98), uCrit);
          vec3 cBright = mix(vec3(1.75, 1.35, 0.48), vec3(1.95, 0.85, 1.55), uCrit);
          vec3 col = mix(cEdge, cBright, plasma);
          float alpha = clamp(plasma * (0.45 + rim * 0.45), 0.0, 0.86);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function createCometTailMaterial(THREE, isCrit) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCrit: { value: isCrit ? 1.0 : 0.0 },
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
          float n = fbm(position * 1.8 + vec3(0.0, -uTime * 11.0, 0.0));
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.5) * 0.22 * (1.0 - uv.y));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uCrit;
        uniform float uOpacity;
        varying vec2 vUv;
        varying float vNoise;
        void main() {
          float taper = smoothstep(1.0, 0.08, vUv.y);
          float streak = smoothstep(0.24, 0.88, vNoise + (1.0 - vUv.y) * 0.32);
          vec3 cTail = mix(vec3(0.68, 0.34, 1.42), vec3(1.45, 0.24, 0.92), uCrit);
          vec3 cHead = mix(vec3(1.9, 1.48, 0.65), vec3(2.05, 0.78, 1.45), uCrit);
          vec3 col = mix(cTail, cHead, 1.0 - vUv.y);
          float alpha = clamp(taper * streak * 0.82 * uOpacity, 0.0, 0.88);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const skill = {
    id: 'starfall-breaker',
    name: '星陨破空击',
    nameEn: 'Starfall Breaker',
    icon: '☄️',
    mpCost: 22,
    cooldownSec: 10,
    type: 'attack',
    targetMode: 'single',
    order: 4.5,
    unlockLevel: 15,
    desc: '15级觉醒单体绝技（消耗 22 MP）：召唤坠星重击单个目标，自带 30% 暴击（1.8倍伤害），并有 35%+ 概率使目标「眩晕」跳过下回合（基础冷却 10 秒）。',
    descEn: 'Lv.15 Awakening Single Strike (22 MP): Calls down a blazing star on ONE enemy with 30% Crit (1.8x DMG) and a 35%+ chance to STUN for 1 turn (10s base CD).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(5, Math.round((this.cooldownSec - (lv - 1) * 1.0) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 22 MP)' : '灵力不足（需要 22 MP）',
          badge: isEn ? `MP 22 · 30% Crit·Stun · ${cd}s` : `MP 22 · 30%暴击·眩晕 · ${cd}秒`
        };
      }
      return { ok: true, badge: isEn ? `MP 22 · 30% Crit·Stun · ${cd}s` : `MP 22 · 30%暴击·眩晕 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, enemyPos, targets, playerState, audioCtx, spawnBurst, onTargetImpact } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playStarfallCastSfx(audioCtx);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.16;
      const critChance = 0.30;
      const isCrit = Math.random() < critChance;
      const baseDmg = (52 + Math.random() * 14 + (playerState.level - 1) * 6.2) * lvMult;
      const dmg = Math.round(baseDmg * (isCrit ? 1.8 : 1.0));
      const stunChance = Math.min(0.60, 0.35 + (skLv - 1) * 0.05);
      const didStun = Math.random() < stunChance;

      const baseEnemy = enemyPos ? enemyPos.clone() : new THREE.Vector3(5.2, 0, 0);
      const targetPos = baseEnemy.clone().add(new THREE.Vector3(0, 1.15, 0));
      const startPos = targetPos.clone().add(new THREE.Vector3(-4.0, 10.2, -0.5));
      const selId = ctx.targetId || (Array.isArray(targets) && targets[0] ? targets[0].id : null);

      const starTex = getStarGlowTex(THREE);
      const nebulaTex = getNebulaSmokeTex(THREE);
      const craterTex = getCosmicCraterTex(THREE);

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];

      const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
      disposablesGeo.push(shardGeo);

      // Stage A: Sky Astral Portal Sigil + Ground Celestial Reticle
      const portalGroup = new THREE.Group();
      portalGroup.position.copy(startPos);
      const pOuterGeo = new THREE.RingGeometry(1.55, 1.86, 36);
      const pInnerGeo = new THREE.RingGeometry(0.95, 1.16, 6);
      const pDiscGeo = new THREE.CircleGeometry(1.68, 28);
      disposablesGeo.push(pOuterGeo, pInnerGeo, pDiscGeo);

      const pOuterMat = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xff62c8 : 0xffd25a,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const pInnerMat = new THREE.MeshBasicMaterial({
        color: 0xb682ff,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const pDiscMat = new THREE.MeshBasicMaterial({
        map: starTex,
        color: isCrit ? 0xff499e : 0xa675ff,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(pOuterMat, pInnerMat, pDiscMat);

      const pOuter = new THREE.Mesh(pOuterGeo, pOuterMat);
      const pInner = new THREE.Mesh(pInnerGeo, pInnerMat);
      const pDisc = new THREE.Mesh(pDiscGeo, pDiscMat);
      portalGroup.add(pDisc, pOuter, pInner);
      portalGroup.lookAt(targetPos);
      scene.add(portalGroup);
      temporaryObjs.push(portalGroup);

      const reticleGeo = new THREE.RingGeometry(1.15, 1.38, 32);
      const reticleMat = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xff62c8 : 0xffd25a,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesGeo.push(reticleGeo);
      disposablesMat.push(reticleMat);
      const reticleMesh = new THREE.Mesh(reticleGeo, reticleMat);
      reticleMesh.rotation.x = -Math.PI / 2;
      reticleMesh.position.set(targetPos.x, 0.07, targetPos.z);
      scene.add(reticleMesh);
      temporaryObjs.push(reticleMesh);

      // Stage B: Shader Meteor + Corona + Orbiting Halos + Comet Tail Cone
      const meteorGroup = new THREE.Group();
      const coreGeo = new THREE.IcosahedronGeometry(isCrit ? 0.84 : 0.66, 4);
      const coronaGeo = new THREE.IcosahedronGeometry(isCrit ? 1.22 : 0.98, 3);
      const haloGeo1 = new THREE.TorusGeometry(isCrit ? 1.28 : 1.02, 0.08, 8, 28);
      const haloGeo2 = new THREE.TorusGeometry(isCrit ? 1.48 : 1.18, 0.06, 8, 28);
      const tailGeo = new THREE.ConeGeometry(isCrit ? 1.15 : 0.92, 4.2, 20, 8, true);
      disposablesGeo.push(coreGeo, coronaGeo, haloGeo1, haloGeo2, tailGeo);

      const coreMat = createStarCoreMaterial(THREE, isCrit);
      const coronaMat = createStarCoronaMaterial(THREE, isCrit);
      const haloMat1 = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xff62c8 : 0xffd25a,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const haloMat2 = new THREE.MeshBasicMaterial({
        color: 0xa675ff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const tailMat = createCometTailMaterial(THREE, isCrit);
      disposablesMat.push(coreMat, coronaMat, haloMat1, haloMat2, tailMat);

      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
      const halo1 = new THREE.Mesh(haloGeo1, haloMat1);
      halo1.rotation.x = 0.7;
      const halo2 = new THREE.Mesh(haloGeo2, haloMat2);
      halo2.rotation.y = 0.8;

      // Comet tail oriented along reverse dive direction in world space via wrapper
      const meteorSpinGroup = new THREE.Group();
      meteorSpinGroup.add(coreMesh, coronaMesh, halo1, halo2);
      meteorGroup.add(meteorSpinGroup);

      const tailPivot = new THREE.Group();
      const tailMesh = new THREE.Mesh(tailGeo, tailMat);
      // Cone tip is +Y, base is -Y; move along +Y so base sits at meteor and tip trails behind
      tailMesh.position.y = 2.0;
      tailPivot.add(tailMesh);
      const diveBackDir = startPos.clone().sub(targetPos).normalize();
      tailPivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diveBackDir);
      meteorGroup.add(tailPivot);

      const meteorLight = new THREE.PointLight(isCrit ? 0xff499e : 0xffc857, 6.5, 16);
      meteorGroup.add(meteorLight);
      meteorGroup.position.copy(startPos);
      meteorGroup.scale.setScalar(0.18);
      scene.add(meteorGroup);
      temporaryObjs.push(meteorGroup);

      // Stage C: Supernova Flash, Light Pillar, Shockwaves, Crater & Stun Constellation
      const flashGeo = new THREE.SphereGeometry(isCrit ? 1.15 : 0.92, 16, 12);
      const pillarGeo = new THREE.CylinderGeometry(isCrit ? 0.95 : 0.75, isCrit ? 1.4 : 1.1, 10.5, 22, 1, true);
      const shockGeo1 = new THREE.RingGeometry(0.55, 1.25, 34);
      const shockGeo2 = new THREE.RingGeometry(0.42, 0.95, 30);
      const craterGeo = new THREE.CircleGeometry(isCrit ? 3.1 : 2.5, 32);
      disposablesGeo.push(flashGeo, pillarGeo, shockGeo1, shockGeo2, craterGeo);

      const flashMat = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xffd6f0 : 0xfff3c4,
        transparent: true,
        opacity: 0.98,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const pillarMat = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xff62c8 : 0xffd25a,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const shockMat1 = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xff62c8 : 0xffd25a,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const shockMat2 = new THREE.MeshBasicMaterial({
        color: 0xa675ff,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const craterMat = new THREE.MeshBasicMaterial({
        map: craterTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      });
      disposablesMat.push(flashMat, pillarMat, shockMat1, shockMat2, craterMat);

      const flashMesh = new THREE.Mesh(flashGeo, flashMat);
      flashMesh.position.copy(targetPos);
      const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pillarMesh.position.set(targetPos.x, 5.2, targetPos.z);
      const shock1 = new THREE.Mesh(shockGeo1, shockMat1);
      shock1.rotation.x = -Math.PI / 2;
      shock1.position.set(targetPos.x, 0.11, targetPos.z);
      const shock2 = new THREE.Mesh(shockGeo2, shockMat2);
      shock2.rotation.x = -Math.PI / 2;
      shock2.position.set(targetPos.x, 0.13, targetPos.z);
      const craterMesh = new THREE.Mesh(craterGeo, craterMat);
      craterMesh.rotation.x = -Math.PI / 2;
      craterMesh.position.set(targetPos.x, 0.05, targetPos.z);

      let shock3 = null;
      let shockMat3 = null;
      if (isCrit) {
        const shockGeo3 = new THREE.RingGeometry(0.75, 1.35, 36);
        shockMat3 = new THREE.MeshBasicMaterial({
          color: 0xff2a85,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(shockGeo3);
        disposablesMat.push(shockMat3);
        shock3 = new THREE.Mesh(shockGeo3, shockMat3);
        shock3.rotation.x = -Math.PI / 2;
        shock3.position.set(targetPos.x, 0.15, targetPos.z);
      }

      const impactGroup = new THREE.Group();
      impactGroup.visible = false;
      impactGroup.add(craterMesh, shock1, shock2, pillarMesh, flashMesh);
      if (shock3) impactGroup.add(shock3);
      scene.add(impactGroup);
      temporaryObjs.push(impactGroup);

      // Stun constellation halo
      let stunGroup = null;
      let stunRingMat = null;
      const stunStarMats = [];
      if (didStun) {
        stunGroup = new THREE.Group();
        stunGroup.position.copy(targetPos).add(new THREE.Vector3(0, 2.55, 0));
        stunGroup.visible = false;
        const stunRingGeo = new THREE.RingGeometry(0.72, 0.88, 28);
        stunRingMat = new THREE.MeshBasicMaterial({
          color: 0xffe066,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(stunRingGeo);
        disposablesMat.push(stunRingMat);
        const sRing = new THREE.Mesh(stunRingGeo, stunRingMat);
        sRing.rotation.x = -Math.PI / 2;
        stunGroup.add(sRing);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          const stMat = new THREE.MeshBasicMaterial({
            color: k % 2 === 0 ? 0xffe066 : 0xffffff,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(stMat);
          stunStarMats.push(stMat);
          const star = new THREE.Mesh(shardGeo, stMat);
          star.position.set(Math.cos(a) * 0.82, 0.08, Math.sin(a) * 0.82);
          star.scale.setScalar(1.25);
          stunGroup.add(star);
        }
        scene.add(stunGroup);
        temporaryObjs.push(stunGroup);
      }

      function spawnStarParticle(origin, kind, vel) {
        if (kind === 'shard') {
          const mat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.35 ? (isCrit ? 0xff70c8 : 0xffd25a) : 0xb884ff,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(mat);
          const m = new THREE.Mesh(shardGeo, mat);
          m.position.copy(origin);
          scene.add(m);
          temporaryObjs.push(m);
          particles.push({
            obj: m,
            mat,
            vel,
            gravity: -3.2,
            age: 0,
            life: 0.38 + Math.random() * 0.25,
            startScale: 0.9 + Math.random() * 0.85,
            endScale: 0.08,
            isSprite: false
          });
          return;
        }
        const isSmoke = kind === 'smoke';
        const mat = new THREE.SpriteMaterial({
          map: isSmoke ? nebulaTex : starTex,
          color: isSmoke ? 0x5c3480 : (Math.random() > 0.35 ? (isCrit ? 0xff62c8 : 0xffd86b) : 0xb682ff),
          transparent: true,
          opacity: isSmoke ? 0.56 : 0.92,
          blending: isSmoke ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.copy(origin);
        const s0 = isSmoke ? (0.85 + Math.random() * 0.55) : (0.78 + Math.random() * 0.55);
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          vel,
          gravity: isSmoke ? 1.4 : -0.8,
          age: 0,
          life: isSmoke ? (0.48 + Math.random() * 0.22) : (0.30 + Math.random() * 0.18),
          startScale: s0,
          endScale: isSmoke ? s0 * 1.9 : s0 * 0.2,
          isSprite: true
        });
      }

      const diveStart = 0.20;
      const impactAt = 0.62;
      const totalDur = 1.25;
      let impacted = false;
      let trailTimer = 0;

      return new Promise((resolve) => {
        let elapsed = 0;

        ctx.registerFx((dt) => {
          elapsed += dt;

          // Stage A: Sky astral portal & ground reticle
          if (portalGroup.parent) {
            pOuter.rotation.z += dt * 3.8;
            pInner.rotation.z -= dt * 5.2;
            const pFade = elapsed < 0.36
              ? Math.min(1, elapsed / 0.14)
              : Math.max(0, 1 - (elapsed - 0.36) / 0.24);
            pOuterMat.opacity = 0.92 * pFade;
            pInnerMat.opacity = 0.9 * pFade;
            pDiscMat.opacity = 0.65 * pFade;
            portalGroup.scale.setScalar(0.75 + Math.min(1, elapsed / 0.22) * 0.45);
            if (pFade <= 0.01) scene.remove(portalGroup);
          }

          if (elapsed < impactAt) {
            reticleMesh.rotation.z += dt * 4.5;
            const rPulse = 1.15 - Math.min(1, elapsed / impactAt) * 0.38;
            reticleMesh.scale.setScalar(rPulse);
            reticleMat.opacity = 0.9 * Math.min(1, elapsed / 0.12);
          } else if (reticleMesh.parent) {
            scene.remove(reticleMesh);
          }

          // Stage B: Meteor charge & plunge
          if (!impacted) {
            coreMat.uniforms.uTime.value = elapsed;
            coronaMat.uniforms.uTime.value = elapsed;
            tailMat.uniforms.uTime.value = elapsed;
            meteorSpinGroup.rotation.x += dt * 11;
            meteorSpinGroup.rotation.y += dt * 9;

            if (elapsed < diveStart) {
              const cu = elapsed / diveStart;
              meteorGroup.scale.setScalar(0.18 + cu * 0.82);
              tailMat.uniforms.uOpacity.value = cu * 0.55;
            } else {
              const fu = Math.min(1, (elapsed - diveStart) / (impactAt - diveStart));
              const ease = fu * fu * (0.35 + 0.65 * fu);
              meteorGroup.position.lerpVectors(startPos, targetPos, ease);
              meteorGroup.scale.setScalar(1.0 + fu * 0.16);
              tailMat.uniforms.uOpacity.value = 0.95;

              trailTimer += dt;
              if (trailTimer >= 0.022) {
                trailTimer = 0;
                spawnStarParticle(
                  meteorGroup.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4)),
                  'glow',
                  diveBackDir.clone().multiplyScalar(2.4).add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 0.5, (Math.random() - 0.5) * 1.2))
                );
                if (Math.random() < 0.5) {
                  spawnStarParticle(
                    meteorGroup.position.clone(),
                    'shard',
                    diveBackDir.clone().multiplyScalar(1.8).add(new THREE.Vector3((Math.random() - 0.5) * 2.8, (Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.8))
                  );
                }
                if (Math.random() < 0.42) {
                  spawnStarParticle(
                    meteorGroup.position.clone(),
                    'smoke',
                    diveBackDir.clone().multiplyScalar(1.1)
                  );
                }
              }
            }
          }

          // Stage C: Impact & Supernova afterglow
          if (!impacted && elapsed >= impactAt) {
            impacted = true;
            scene.remove(meteorGroup);
            impactGroup.visible = true;
            if (stunGroup) stunGroup.visible = true;

            if (selId) onTargetImpact?.(selId);
            playStarfallImpactSfx(audioCtx, isCrit);
            spawnBurst?.(targetPos, isCrit ? 0xff499e : 0xffc857, isCrit ? 28 : 20);
            if (didStun) {
              spawnBurst?.(targetPos.clone().add(new THREE.Vector3(0, 0.85, 0)), 0xffe066, 16);
            }

            for (let i = 0; i < 14; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 2.4 + Math.random() * 4.8;
              spawnStarParticle(
                targetPos.clone(),
                i % 3 === 0 ? 'smoke' : 'glow',
                new THREE.Vector3(Math.cos(a) * spd, 1.8 + Math.random() * 4.4, Math.sin(a) * spd)
              );
            }
            for (let i = 0; i < 16; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 3.6 + Math.random() * 5.8;
              spawnStarParticle(
                targetPos.clone(),
                'shard',
                new THREE.Vector3(Math.cos(a) * spd, 2.2 + Math.random() * 4.8, Math.sin(a) * spd)
              );
            }
          }

          if (impacted) {
            const imElapsed = elapsed - impactAt;
            const fu = Math.min(1, imElapsed / 0.24);
            flashMesh.scale.setScalar(1.0 + fu * (isCrit ? 3.4 : 2.6));
            flashMat.opacity = Math.max(0, 0.98 * (1 - fu));
            if (fu >= 1 && flashMesh.parent) impactGroup.remove(flashMesh);

            const pu = Math.min(1, imElapsed / 0.36);
            pillarMesh.scale.set(1 + pu * 0.7, 1, 1 + pu * 0.7);
            pillarMat.opacity = Math.max(0, 0.75 * (1 - pu));
            if (pu >= 1 && pillarMesh.parent) impactGroup.remove(pillarMesh);

            const s1u = Math.min(1, imElapsed / 0.46);
            shock1.scale.setScalar(0.8 + s1u * (isCrit ? 4.4 : 3.6));
            shockMat1.opacity = Math.max(0, 0.95 * (1 - s1u));

            const s2u = Math.min(1, Math.max(0, (imElapsed - 0.05) / 0.46));
            shock2.scale.setScalar(0.6 + s2u * 3.1);
            shockMat2.opacity = Math.max(0, 0.92 * (1 - s2u));

            if (shock3 && shockMat3) {
              const s3u = Math.min(1, Math.max(0, (imElapsed - 0.09) / 0.50));
              shock3.scale.setScalar(0.9 + s3u * 5.0);
              shockMat3.opacity = Math.max(0, 0.92 * (1 - s3u));
            }

            const cu = Math.min(1, imElapsed / 0.62);
            craterMat.opacity = Math.max(0, 0.9 * (1 - cu));

            if (stunGroup) {
              stunGroup.rotation.y += dt * 4.6;
              const stFade = Math.max(0, 1 - imElapsed / 0.62);
              stunRingMat.opacity = 0.92 * stFade;
              stunStarMats.forEach((m) => { m.opacity = 0.95 * stFade; });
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
              p.obj.rotation.x += dt * 11;
              p.obj.rotation.y += dt * 14;
            }
            const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, pu);
            p.obj.scale.setScalar(Math.max(0.02, sc));
            p.mat.opacity = Math.max(0, (1 - pu) * (p.mat.blending === THREE.AdditiveBlending ? 0.92 : 0.55));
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

            resolve({
              targetMode: 'single',
              damage: dmg,
              isCrit,
              inflictStatus: didStun ? 'stun' : null,
              statusTurns: didStun ? 1 : 0,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `☄️ Starfall Breaker${isCrit ? ' CRITICAL HIT!' : '!'} Dealt ${dmg} damage${didStun ? ' & STUNNED the target!' : '!'}`
                : `☄️ 「星陨破空击」${isCrit ? '触发 30% 暴击！' : '重击命中！'}造成 ${dmg} 点伤害${didStun ? '，并触发「眩晕」令敌无法行动！' : '！'}`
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
