(function (global) {
  'use strict';

  let cachedCyberFlareTex = null;
  let cachedCircuitDecalTex = null;
  let cachedLockReticleTex = null;
  let cachedNoiseBuffer = null;

  function getCyberFlareTex(THREE) {
    if (cachedCyberFlareTex) return cachedCyberFlareTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.24, 'rgba(130, 255, 240, 0.96)');
    g.addColorStop(0.55, 'rgba(255, 48, 145, 0.48)');
    g.addColorStop(1.0, 'rgba(30, 10, 50, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedCyberFlareTex = new THREE.CanvasTexture(c);
    cachedCyberFlareTex.colorSpace = THREE.SRGBColorSpace;
    return cachedCyberFlareTex;
  }

  function getCircuitDecalTex(THREE) {
    if (cachedCircuitDecalTex) return cachedCircuitDecalTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const bg = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    bg.addColorStop(0.0, 'rgba(10, 16, 32, 0.92)');
    bg.addColorStop(0.5, 'rgba(18, 22, 48, 0.65)');
    bg.addColorStop(0.85, 'rgba(10, 14, 28, 0.22)');
    bg.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(128, 128);
    // Octagonal holographic circuit frame
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const x = Math.cos(a) * 92;
      const y = Math.sin(a) * 92;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.9)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0, 245, 212, 0.95)';
    ctx.shadowBlur = 10;
    ctx.stroke();

    // Circuit trace lines
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
      ctx.lineTo(Math.cos(a) * 58, Math.sin(a) * 58);
      ctx.lineTo(Math.cos(a + 0.18) * 108, Math.sin(a + 0.18) * 108);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 245, 212, 0.88)' : 'rgba(255, 42, 133, 0.92)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();

    cachedCircuitDecalTex = new THREE.CanvasTexture(c);
    cachedCircuitDecalTex.colorSpace = THREE.SRGBColorSpace;
    return cachedCircuitDecalTex;
  }

  function getLockReticleTex(THREE) {
    if (cachedLockReticleTex) return cachedLockReticleTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    ctx.save();
    ctx.translate(128, 128);
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.95)';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(0, 245, 212, 0.95)';
    ctx.shadowBlur = 8;
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) + 0.25;
      const a1 = a0 + Math.PI / 2 - 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, 96, a0, a1);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 42, 133, 0.95)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60);
      ctx.lineTo(Math.cos(a) * 112, Math.sin(a) * 112);
      ctx.stroke();
    }
    ctx.restore();

    cachedLockReticleTex = new THREE.CanvasTexture(c);
    cachedLockReticleTex.colorSpace = THREE.SRGBColorSpace;
    return cachedLockReticleTex;
  }

  function getNoiseBuffer(audioCtx) {
    if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === audioCtx.sampleRate) {
      return cachedNoiseBuffer;
    }
    const len = Math.floor(audioCtx.sampleRate * 0.9);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    cachedNoiseBuffer = buf;
    return buf;
  }

  function playCyberCastSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      // Rising synth overclock turbine
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.26);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.32);

      // 3 rapid digital lock-on beeps
      [980, 1240, 1560].forEach((freq, idx) => {
        const b = audioCtx.createOscillator();
        const bGain = audioCtx.createGain();
        b.type = 'square';
        b.frequency.setValueAtTime(freq, now + idx * 0.06);
        bGain.gain.setValueAtTime(0.07, now + idx * 0.06);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.045);
        b.connect(bGain);
        bGain.connect(audioCtx.destination);
        b.start(now + idx * 0.06);
        b.stop(now + idx * 0.06 + 0.05);
      });
    } catch (_) {}
  }

  function playCyberImpactSfx(audioCtx, isCrit) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const sub = audioCtx.createOscillator();
      const sGain = audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(185, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.36);
      sGain.gain.setValueAtTime(isCrit ? 0.25 : 0.20, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      sub.connect(sGain);
      sGain.connect(audioCtx.destination);
      sub.start(now);
      sub.stop(now + 0.40);

      // Glitch-overload step sweep
      const glitch = audioCtx.createOscillator();
      const gGain = audioCtx.createGain();
      glitch.type = 'square';
      glitch.frequency.setValueAtTime(isCrit ? 1480 : 1120, now);
      glitch.frequency.setValueAtTime(420, now + 0.05);
      glitch.frequency.setValueAtTime(1760, now + 0.10);
      glitch.frequency.exponentialRampToValueAtTime(180, now + 0.26);
      gGain.gain.setValueAtTime(0.11, now);
      gGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      glitch.connect(gGain);
      gGain.connect(audioCtx.destination);
      glitch.start(now);
      glitch.stop(now + 0.30);

      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(audioCtx);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(1.5, now);
      bp.frequency.setValueAtTime(1600, now);
      bp.frequency.exponentialRampToValueAtTime(280, now + 0.32);
      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      noise.connect(bp);
      bp.connect(nGain);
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

  function createCyberLanceMaterial(THREE, isCrit) {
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
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vUv = uv;
          float n = fbm(position * 2.6 + vec3(0.0, -uTime * 14.0, uTime * 3.0));
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.48) * 0.12);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uCrit;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.3);
          float scan = 0.55 + 0.45 * sin(vUv.y * 42.0 - uTime * 28.0);
          float energy = smoothstep(0.20, 0.88, vNoise * 0.72 + scan * 0.34 + rim * 0.25);
          vec3 cCyan = vec3(0.08, 1.95, 1.75);
          vec3 cMagenta = vec3(2.15, 0.22, 0.95);
          vec3 baseCol = mix(cCyan, cMagenta, uCrit * 0.82 + rim * 0.35);
          vec3 col = mix(baseCol, vec3(1.9, 2.0, 2.1), smoothstep(0.65, 0.95, energy));
          float alpha = clamp(energy * uOpacity, 0.0, 0.95);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function createGlitchCageMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      wireframe: true,
      vertexShader: `
        uniform float uTime;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          float n = vnoise(position * 2.2 + vec3(floor(uTime * 22.0) * 1.7));
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.5) * 0.24);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying float vNoise;
        void main() {
          float glitch = step(0.25, fract(sin(uTime * 47.0 + vNoise * 12.0) * 43758.5453));
          vec3 col = mix(vec3(2.0, 0.20, 0.85), vec3(0.10, 1.85, 1.75), smoothstep(0.55, 0.9, vNoise));
          float alpha = clamp((0.5 + 0.5 * glitch) * uOpacity, 0.0, 0.92);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const skill = {
    id: 'cyber-mind',
    name: '电子机心',
    nameEn: 'Cyber Mind',
    icon: '⚡',
    mpCost: 24,
    cooldownSec: 12,
    type: 'attack',
    targetMode: 'single',
    order: 7,
    requiresUnlock: true,
    unlockBossId: 'boss_cyber_overlord',
    unlockSource: '东方赛博世界 · 零号机皇',
    unlockSourceEn: 'Cyber World · Unit Zero',
    desc: '零号机皇秘技（消耗 24 MP）：单体重击有高概率触发暴击，且有 50% 几率对目标施加「疯魔」（使其随机攻击包括自己在内的己方全体）。',
    descEn: 'Unit Zero Mastery (24 MP): Single-target strike with high Crit chance and a 50% chance to inflict FRENZY (target randomly attacks its own allies or itself).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(6, Math.round((this.cooldownSec - (lv - 1) * 1.0) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 24 MP)' : '灵力不足（需要 24 MP）',
          badge: isEn ? 'MP 24 · Crit+50% Frenzy' : 'MP 24 · 暴击/50%疯魔'
        };
      }
      return { ok: true, badge: isEn ? `MP 24 · Crit+50% Frenzy · ${cd}s` : `MP 24 · 暴击/50%疯魔 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, playerPos, enemyPos, targets, playerState, audioCtx, spawnBurst, onTargetImpact } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playCyberCastSfx(audioCtx);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.16;
      const critChance = Math.min(0.65, 0.35 + (skLv - 1) * 0.05);
      const isCrit = Math.random() < critChance;
      const baseDmg = (42 + Math.random() * 14 + (playerState.level - 1) * 5.2) * lvMult;
      const dmg = Math.round(baseDmg * (isCrit ? 1.75 : 1.0));

      const pBase = playerPos ? playerPos.clone() : new THREE.Vector3(-5.6, 0, 0.2);
      const eBase = enemyPos ? enemyPos.clone() : new THREE.Vector3(5.2, 0, 0);
      const startPos = pBase.clone().add(new THREE.Vector3(0.68, 1.38, 0));
      const targetPos = eBase.clone().add(new THREE.Vector3(0, 1.3, 0));
      const selId = ctx.targetId || (Array.isArray(targets) && targets[0] ? targets[0].id : null);

      const fireDir = targetPos.clone().sub(startPos);
      const fireDist = Math.max(0.5, fireDir.length());
      fireDir.normalize();

      const flareTex = getCyberFlareTex(THREE);
      const circuitTex = getCircuitDecalTex(THREE);
      const lockTex = getLockReticleTex(THREE);

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];

      const voxelGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
      disposablesGeo.push(voxelGeo);

      // Stage A: 3 Coaxial Holographic Octagonal Accelerator Rings + Target Lock-On Reticle
      const accelGroup = new THREE.Group();
      accelGroup.position.copy(startPos);
      accelGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fireDir);
      const accelRings = [];
      for (let i = 0; i < 3; i++) {
        const rGeo = new THREE.RingGeometry(0.58 + i * 0.22, 0.68 + i * 0.22, 8);
        const rMat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x00f5d4 : 0xff2a85,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(rGeo);
        disposablesMat.push(rMat);
        const rMesh = new THREE.Mesh(rGeo, rMat);
        rMesh.position.z = i * 0.36;
        accelGroup.add(rMesh);
        accelRings.push({ mesh: rMesh, mat: rMat, idx: i });
      }
      scene.add(accelGroup);
      temporaryObjs.push(accelGroup);

      const reticleGeo = new THREE.CircleGeometry(1.55, 24);
      const reticleMat = new THREE.MeshBasicMaterial({
        map: lockTex,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesGeo.push(reticleGeo);
      disposablesMat.push(reticleMat);
      const lockReticle = new THREE.Mesh(reticleGeo, reticleMat);
      lockReticle.rotation.x = -Math.PI / 2;
      lockReticle.position.set(eBase.x, 0.08, eBase.z);
      scene.add(lockReticle);
      temporaryObjs.push(lockReticle);

      // Stage B: Shader Cyber Rail-Lance + Stabilizer Rings + Full-Length Rail-Beam Wake
      const lanceGroup = new THREE.Group();
      const coneGeo = new THREE.ConeGeometry(isCrit ? 0.50 : 0.36, 2.1, 8);
      const coreCylGeo = new THREE.CylinderGeometry(isCrit ? 0.24 : 0.17, isCrit ? 0.32 : 0.22, 2.4, 12, 6, true);
      const stabGeo = new THREE.TorusGeometry(0.52, 0.055, 6, 8);
      disposablesGeo.push(coneGeo, coreCylGeo, stabGeo);

      const lanceMat = createCyberLanceMaterial(THREE, isCrit);
      const stabMat1 = new THREE.MeshBasicMaterial({
        color: 0x00f5d4,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const stabMat2 = new THREE.MeshBasicMaterial({
        color: 0xff2a85,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(lanceMat, stabMat1, stabMat2);

      // Orient meshes along +Y inside lanceGroup, then rotate lanceGroup to fireDir
      const coneMesh = new THREE.Mesh(coneGeo, lanceMat);
      coneMesh.position.y = 0.6;
      const coreCylMesh = new THREE.Mesh(coreCylGeo, lanceMat);
      coreCylMesh.position.y = -0.35;
      const stab1 = new THREE.Mesh(stabGeo, stabMat1);
      stab1.rotation.x = Math.PI / 2;
      stab1.position.y = -0.2;
      const stab2 = new THREE.Mesh(stabGeo, stabMat2);
      stab2.rotation.x = Math.PI / 2;
      stab2.scale.setScalar(1.32);
      stab2.position.y = -0.75;

      const lanceSpin = new THREE.Group();
      lanceSpin.add(coneMesh, coreCylMesh, stab1, stab2);
      lanceGroup.add(lanceSpin);
      lanceGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fireDir);
      const lanceLight = new THREE.PointLight(isCrit ? 0xff2a85 : 0x00f5d4, 5.2, 14);
      lanceGroup.add(lanceLight);
      lanceGroup.position.copy(startPos);
      lanceGroup.scale.setScalar(0.25);
      scene.add(lanceGroup);
      temporaryObjs.push(lanceGroup);

      // Full-length rail-beam wake cylinder
      const wakeGeo = new THREE.CylinderGeometry(isCrit ? 0.34 : 0.24, isCrit ? 0.22 : 0.15, fireDist, 12, 8, true);
      disposablesGeo.push(wakeGeo);
      const wakeMat = createCyberLanceMaterial(THREE, isCrit);
      disposablesMat.push(wakeMat);
      const wakeMesh = new THREE.Mesh(wakeGeo, wakeMat);
      wakeMesh.position.copy(startPos).lerp(targetPos, 0.5);
      wakeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fireDir);
      wakeMesh.visible = false;
      scene.add(wakeMesh);
      temporaryObjs.push(wakeMesh);

      // Stage C: Neon Flash, Octagonal Shockwaves, Circuit Burn Decal & Neural Hijack Glitch Cage
      const flashGeo = new THREE.SphereGeometry(isCrit ? 1.05 : 0.82, 14, 10);
      const shockGeo1 = new THREE.RingGeometry(0.55, 1.15, 8);
      const shockGeo2 = new THREE.RingGeometry(0.38, 0.88, 8);
      const decalGeo = new THREE.CircleGeometry(2.3, 24);
      const cageGeo = new THREE.IcosahedronGeometry(1.45, 1);
      const hexRingGeo = new THREE.TorusGeometry(1.12, 0.065, 6, 8);
      disposablesGeo.push(flashGeo, shockGeo1, shockGeo2, decalGeo, cageGeo, hexRingGeo);

      const flashMat = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xff70b8 : 0xb8fff5,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const shockMat1 = new THREE.MeshBasicMaterial({
        color: 0x00f5d4,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const shockMat2 = new THREE.MeshBasicMaterial({
        color: 0xff2a85,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const decalMat = new THREE.MeshBasicMaterial({
        map: circuitTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      const cageMat = createGlitchCageMaterial(THREE);
      const hexMat = new THREE.MeshBasicMaterial({
        color: 0xff2a85,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(flashMat, shockMat1, shockMat2, decalMat, cageMat, hexMat);

      const flashMesh = new THREE.Mesh(flashGeo, flashMat);
      flashMesh.position.copy(targetPos);
      const shock1 = new THREE.Mesh(shockGeo1, shockMat1);
      shock1.rotation.x = -Math.PI / 2;
      shock1.position.set(eBase.x, 0.10, eBase.z);
      const shock2 = new THREE.Mesh(shockGeo2, shockMat2);
      shock2.rotation.x = -Math.PI / 2;
      shock2.position.set(eBase.x, 0.12, eBase.z);
      const decalMesh = new THREE.Mesh(decalGeo, decalMat);
      decalMesh.rotation.x = -Math.PI / 2;
      decalMesh.position.set(eBase.x, 0.05, eBase.z);
      const cageMesh = new THREE.Mesh(cageGeo, cageMat);
      cageMesh.position.copy(targetPos);
      const hexMesh = new THREE.Mesh(hexRingGeo, hexMat);
      hexMesh.position.copy(targetPos).add(new THREE.Vector3(0, 0.65, 0));
      hexMesh.rotation.x = Math.PI / 2 - 0.35;

      const impactGroup = new THREE.Group();
      impactGroup.visible = false;
      impactGroup.add(decalMesh, shock1, shock2, flashMesh, cageMesh, hexMesh);
      scene.add(impactGroup);
      temporaryObjs.push(impactGroup);

      function spawnCyberParticle(origin, kind, vel) {
        if (kind === 'voxel') {
          const mat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.45 ? 0x00f5d4 : 0xff2a85,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(mat);
          const m = new THREE.Mesh(voxelGeo, mat);
          m.position.copy(origin);
          scene.add(m);
          temporaryObjs.push(m);
          particles.push({
            obj: m,
            mat,
            vel,
            gravity: -2.2,
            age: 0,
            life: 0.36 + Math.random() * 0.24,
            startScale: 0.8 + Math.random() * 0.85,
            endScale: 0.1,
            isSprite: false
          });
          return;
        }
        const mat = new THREE.SpriteMaterial({
          map: flareTex,
          color: Math.random() > 0.4 ? (isCrit ? 0xff4d9e : 0x00f5d4) : 0xff2a85,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.copy(origin);
        const s0 = 0.65 + Math.random() * 0.45;
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          vel,
          gravity: 0.4,
          age: 0,
          life: 0.26 + Math.random() * 0.16,
          startScale: s0,
          endScale: s0 * 0.2,
          isSprite: true
        });
      }

      const launchAt = 0.24;
      const impactAt = 0.54;
      const totalDur = 1.12;
      let impacted = false;
      let chargeTimer = 0;
      let trailTimer = 0;

      return new Promise((resolve) => {
        let elapsed = 0;

        ctx.registerFx((dt) => {
          elapsed += dt;

          // Stage A: Coaxial accelerator rings & lock-on reticle
          if (accelGroup.parent) {
            const aFade = elapsed < 0.28
              ? Math.min(1, elapsed / 0.10)
              : Math.max(0, 1 - (elapsed - 0.28) / 0.20);
            accelRings.forEach((ar) => {
              ar.mesh.rotation.z += dt * (ar.idx % 2 === 0 ? 6.5 : -7.5);
              ar.mat.opacity = 0.92 * aFade;
            });
            accelGroup.scale.setScalar(0.85 + Math.min(1, elapsed / 0.24) * 0.25);
            if (aFade <= 0.01) scene.remove(accelGroup);
          }

          if (elapsed < impactAt) {
            lockReticle.rotation.z += dt * 4.2;
            const lu = Math.min(1, elapsed / launchAt);
            lockReticle.scale.setScalar(1.3 - lu * 0.42);
            reticleMat.opacity = 0.92 * Math.min(1, elapsed / 0.10);
          } else if (lockReticle.parent) {
            scene.remove(lockReticle);
          }

          // Stage B: Lance charge & hypersonic flight
          if (!impacted) {
            lanceMat.uniforms.uTime.value = elapsed;
            lanceSpin.rotation.y += dt * 16;

            if (elapsed < launchAt) {
              const cu = elapsed / launchAt;
              lanceGroup.scale.setScalar(0.25 + cu * 0.80);
              chargeTimer += dt;
              if (chargeTimer >= 0.04) {
                chargeTimer = 0;
                const a = Math.random() * Math.PI * 2;
                const r = 0.95;
                spawnCyberParticle(
                  startPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, Math.sin(a) * r, Math.cos(a) * r)),
                  'voxel',
                  new THREE.Vector3(0, -Math.sin(a) * 2.2, -Math.cos(a) * 2.2)
                );
              }
            } else {
              if (!wakeMesh.visible) wakeMesh.visible = true;
              const u = Math.min(1, (elapsed - launchAt) / (impactAt - launchAt));
              lanceGroup.position.lerpVectors(startPos, targetPos, u);
              lanceGroup.scale.setScalar(1.05 + Math.sin(u * Math.PI) * 0.2);

              trailTimer += dt;
              if (trailTimer >= 0.022) {
                trailTimer = 0;
                spawnCyberParticle(
                  lanceGroup.position.clone(),
                  'flare',
                  fireDir.clone().multiplyScalar(-2.4).add(new THREE.Vector3((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.4))
                );
                if (Math.random() < 0.65) {
                  spawnCyberParticle(
                    lanceGroup.position.clone(),
                    'voxel',
                    new THREE.Vector3((Math.random() - 0.5) * 3.0, 0.8 + Math.random() * 1.8, (Math.random() - 0.5) * 3.0)
                  );
                }
              }
            }
          }

          if (wakeMesh.visible) {
            wakeMat.uniforms.uTime.value = elapsed;
            const wakeAge = Math.max(0, elapsed - launchAt);
            const wakeFade = Math.max(0, 1 - wakeAge / 0.45);
            const glitchFlicker = (Math.floor(elapsed * 45) % 4 === 0) ? 0.55 : 1.0;
            wakeMat.uniforms.uOpacity.value = wakeFade * glitchFlicker * 0.85;
            if (wakeFade <= 0.01 && wakeMesh.parent) scene.remove(wakeMesh);
          }

          // Stage C: Impact & Neural Hijack Glitch Cage
          if (!impacted && elapsed >= impactAt) {
            impacted = true;
            scene.remove(lanceGroup);
            impactGroup.visible = true;
            if (selId) onTargetImpact?.(selId);
            playCyberImpactSfx(audioCtx, isCrit);
            spawnBurst?.(targetPos, isCrit ? 0xff2a85 : 0x00f5d4, isCrit ? 26 : 18);
            spawnBurst?.(targetPos, 0xff4d6d, 12);

            for (let i = 0; i < 14; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 2.6 + Math.random() * 4.6;
              spawnCyberParticle(
                targetPos.clone(),
                'flare',
                new THREE.Vector3(Math.cos(a) * spd, 1.4 + Math.random() * 3.8, Math.sin(a) * spd)
              );
            }
            for (let i = 0; i < 16; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 3.2 + Math.random() * 5.2;
              spawnCyberParticle(
                targetPos.clone(),
                'voxel',
                new THREE.Vector3(Math.cos(a) * spd, 2.0 + Math.random() * 4.0, Math.sin(a) * spd)
              );
            }
          }

          if (impacted) {
            const imElapsed = elapsed - impactAt;
            const fu = Math.min(1, imElapsed / 0.22);
            flashMesh.scale.setScalar(0.9 + fu * (isCrit ? 3.2 : 2.4));
            flashMat.opacity = Math.max(0, 0.96 * (1 - fu));
            if (fu >= 1 && flashMesh.parent) impactGroup.remove(flashMesh);

            const s1u = Math.min(1, imElapsed / 0.44);
            shock1.scale.setScalar(0.75 + s1u * (isCrit ? 3.8 : 3.0));
            shockMat1.opacity = Math.max(0, 0.94 * (1 - s1u));

            const s2u = Math.min(1, Math.max(0, (imElapsed - 0.05) / 0.44));
            shock2.scale.setScalar(0.6 + s2u * (isCrit ? 3.2 : 2.5));
            shockMat2.opacity = Math.max(0, 0.94 * (1 - s2u));

            const du = Math.min(1, imElapsed / 0.56);
            decalMat.opacity = Math.max(0, 0.92 * (1 - du));

            // Glitch cage jitter & frenzy pulse
            cageMat.uniforms.uTime.value = elapsed;
            const cageFade = Math.max(0, 1 - imElapsed / 0.56);
            cageMat.uniforms.uOpacity.value = cageFade;
            const jitterAmt = 0.09 * cageFade;
            cageMesh.position.set(
              targetPos.x + (Math.random() - 0.5) * jitterAmt,
              targetPos.y + (Math.random() - 0.5) * jitterAmt,
              targetPos.z + (Math.random() - 0.5) * jitterAmt
            );
            cageMesh.rotation.y += dt * 7.2;
            hexMesh.rotation.z -= dt * 9.0;
            hexMat.opacity = 0.95 * cageFade;
          }

          // Update particles
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.age += dt;
            const pu = Math.min(1, p.age / p.life);
            p.vel.y += p.gravity * dt;
            p.obj.position.addScaledVector(p.vel, dt);
            if (!p.isSprite) {
              p.obj.rotation.x += dt * 13;
              p.obj.rotation.y += dt * 15;
            }
            const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, pu);
            p.obj.scale.setScalar(Math.max(0.02, sc));
            p.mat.opacity = Math.max(0, (1 - pu) * 0.92);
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

            const inflictedFrenzy = Math.random() < 0.50;
            resolve({
              damage: dmg,
              isCrit,
              inflictStatus: inflictedFrenzy ? 'frenzy' : null,
              statusTurns: inflictedFrenzy ? 2 : 0,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? (inflictedFrenzy
                    ? `⚡ Cyber Mind overload! ${isCrit ? 'CRITICAL ' : ''}Strike dealt ${dmg} damage & inflicted FRENZY!`
                    : `⚡ Cyber Mind overload! ${isCrit ? 'CRITICAL ' : ''}Strike dealt ${dmg} damage (target resisted FRENZY).`)
                : (inflictedFrenzy
                    ? `⚡ 「电子机心」超频穿刺${isCrit ? '触发暴击！' : '！'}造成 ${dmg} 点伤害，并使其陷入「疯魔」！`
                    : `⚡ 「电子机心」超频穿刺${isCrit ? '触发暴击！' : '！'}造成 ${dmg} 点伤害（未触发「疯魔」）。`)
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
