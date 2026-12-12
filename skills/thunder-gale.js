(function (global) {
  'use strict';

  let cachedSparkGlowTex = null;
  let cachedStormCloudTex = null;
  let cachedElectricCraterTex = null;
  let cachedNoiseBuffer = null;

  function getSparkGlowTex(THREE) {
    if (cachedSparkGlowTex) return cachedSparkGlowTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.24, 'rgba(155, 244, 255, 0.96)');
    g.addColorStop(0.58, 'rgba(48, 175, 255, 0.45)');
    g.addColorStop(1.0, 'rgba(20, 40, 120, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedSparkGlowTex = new THREE.CanvasTexture(c);
    cachedSparkGlowTex.colorSpace = THREE.SRGBColorSpace;
    return cachedSparkGlowTex;
  }

  function getStormCloudTex(THREE) {
    if (cachedStormCloudTex) return cachedStormCloudTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(28, 24, 58, 0.85)');
    g.addColorStop(0.45, 'rgba(42, 36, 82, 0.56)');
    g.addColorStop(1.0, 'rgba(18, 16, 40, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedStormCloudTex = new THREE.CanvasTexture(c);
    cachedStormCloudTex.colorSpace = THREE.SRGBColorSpace;
    return cachedStormCloudTex;
  }

  function getElectricCraterTex(THREE) {
    if (cachedElectricCraterTex) return cachedElectricCraterTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const scorch = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
    scorch.addColorStop(0.0, 'rgba(12, 16, 28, 0.92)');
    scorch.addColorStop(0.42, 'rgba(18, 26, 42, 0.72)');
    scorch.addColorStop(0.78, 'rgba(12, 18, 30, 0.32)');
    scorch.addColorStop(1.0, 'rgba(8, 10, 16, 0.0)');
    ctx.fillStyle = scorch;
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    // Jagged glowing cyan & gold lightning cracks
    for (let i = 0; i < 10; i++) {
      const baseAng = (i * Math.PI * 2) / 10 + 0.15;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      let x = 128;
      let y = 128;
      for (let s = 1; s <= 5; s++) {
        const dist = s * 20;
        const jitter = (s % 2 === 0 ? 1 : -1) * 0.14;
        x = 128 + Math.cos(baseAng + jitter) * dist;
        y = 128 + Math.sin(baseAng + jitter) * dist;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 232, 120, 0.92)' : 'rgba(125, 245, 255, 0.95)';
      ctx.lineWidth = i % 2 === 0 ? 3.2 : 2.0;
      ctx.shadowColor = i % 3 === 0 ? 'rgba(255, 210, 80, 0.9)' : 'rgba(90, 235, 255, 0.95)';
      ctx.shadowBlur = 10;
      ctx.stroke();
    }

    cachedElectricCraterTex = new THREE.CanvasTexture(c);
    cachedElectricCraterTex.colorSpace = THREE.SRGBColorSpace;
    return cachedElectricCraterTex;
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

  function playThunderChargeSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const hum = audioCtx.createOscillator();
      const hGain = audioCtx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(160, now);
      hum.frequency.exponentialRampToValueAtTime(520, now + 0.27);
      hGain.gain.setValueAtTime(0.01, now);
      hGain.gain.linearRampToValueAtTime(0.09, now + 0.20);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      hum.connect(hGain);
      hGain.connect(audioCtx.destination);
      hum.start(now);
      hum.stop(now + 0.32);

      const staticSrc = audioCtx.createBufferSource();
      staticSrc.buffer = getNoiseBuffer(audioCtx);
      const hp = audioCtx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2200, now);
      const sGain = audioCtx.createGain();
      sGain.gain.setValueAtTime(0.01, now);
      sGain.gain.linearRampToValueAtTime(0.09, now + 0.22);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      staticSrc.connect(hp);
      hp.connect(sGain);
      sGain.connect(audioCtx.destination);
      staticSrc.start(now);
      staticSrc.stop(now + 0.30);
    } catch (_) {}
  }

  function playThunderStrikeSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const sub = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(165, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.44);
      subGain.gain.setValueAtTime(0.26, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      sub.connect(subGain);
      subGain.connect(audioCtx.destination);
      sub.start(now);
      sub.stop(now + 0.50);

      // Sharp lightning crack
      const crack = audioCtx.createBufferSource();
      crack.buffer = getNoiseBuffer(audioCtx);
      const hp = audioCtx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1200, now);
      const cGain = audioCtx.createGain();
      cGain.gain.setValueAtTime(0.26, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      crack.connect(hp);
      hp.connect(cGain);
      cGain.connect(audioCtx.destination);
      crack.start(now);
      crack.stop(now + 0.18);

      // Rolling thunder rumble
      const rumble = audioCtx.createBufferSource();
      rumble.buffer = getNoiseBuffer(audioCtx);
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(680, now);
      lp.frequency.exponentialRampToValueAtTime(110, now + 0.65);
      const rGain = audioCtx.createGain();
      rGain.gain.setValueAtTime(0.22, now);
      rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.70);
      rumble.connect(lp);
      lp.connect(rGain);
      rGain.connect(audioCtx.destination);
      rumble.start(now);
      rumble.stop(now + 0.72);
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

  function createLightningPillarMaterial(THREE) {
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
          float n = fbm(vec3(position.x * 2.2, position.y * 0.85 - uTime * 14.0, position.z * 2.2));
          vNoise = n;
          float jitter = (vnoise(vec3(position.y * 1.4, uTime * 28.0, 3.7)) - 0.5) * 0.34;
          vec3 displaced = position + normal * ((n - 0.45) * 0.25);
          displaced.x += jitter;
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
          float centerView = abs(dot(normalize(vNormalW), normalize(vViewDir)));
          float arcBand = sin(vUv.x * 6.2831853 * 4.0 + vNoise * 5.0 - uTime * 22.0) * 0.5 + 0.5;
          float plasma = smoothstep(0.18, 0.90, vNoise * 0.72 + arcBand * 0.38 + centerView * 0.25);
          float vFade = smoothstep(0.0, 0.06, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
          vec3 cVioletCyan = vec3(0.28, 0.72, 1.45);
          vec3 cCore = vec3(1.65, 2.0, 2.25);
          vec3 col = mix(cVioletCyan, cCore, smoothstep(0.32, 0.85, plasma));
          float alpha = clamp(plasma * vFade * uOpacity, 0.0, 0.96);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function createElectricCoronaMaterial(THREE) {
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
          float n = fbm(vec3(position.x * 1.4, position.y * 0.7 + uTime * 11.0, position.z * 1.4));
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.42) * 0.42);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.35);
          float vFade = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
          float arc = smoothstep(0.30, 0.88, vNoise + rim * 0.35);
          vec3 col = mix(vec3(0.36, 0.55, 1.55), vec3(0.85, 1.75, 2.05), arc);
          float alpha = clamp(arc * vFade * (0.35 + rim * 0.5) * uOpacity, 0.0, 0.80);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const skill = {
    id: 'thunder-gale',
    name: '风雷怒击',
    nameEn: 'Thunder Gale',
    icon: '⚡',
    mpCost: 25,
    cooldownSec: 12,
    type: 'attack',
    targetMode: 'single',
    order: 4,
    desc: '单体高攻雷爆：消耗 25 MP 汇聚天雷重劈单个目标，造成极高爆发伤害（基础冷却 12 秒，升级大幅增伤并缩减冷却）',
    descEn: 'High-ATK Single Burst: Focuses a devastating sky thunderbolt onto ONE enemy for 25 MP (12s base CD).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(6, Math.round((this.cooldownSec - (lv - 1) * 1.2) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 25 MP)' : '灵力不足（需要 25 MP）',
          badge: isEn ? `MP 25 · Single Burst · ${cd}s` : `MP 25 · 单体高攻 · ${cd}秒`
        };
      }
      return { ok: true, badge: isEn ? `MP 25 · Single Burst · ${cd}s` : `MP 25 · 单体高攻 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, enemyPos, targets, playerState, audioCtx, spawnBurst, onTargetImpact } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playThunderChargeSfx(audioCtx);

      const pos = (enemyPos ? enemyPos.clone() : new THREE.Vector3(5.2, 0, 0));
      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.18;
      const hasWindScroll = Boolean(playerState.inventory && playerState.inventory.wind_scroll > 0);
      const raw = (64 + Math.random() * 16 + (playerState.level - 1) * 7.5) * lvMult;
      const dmg = Math.round(raw * (hasWindScroll ? 1.15 : 1.0));

      const selId = ctx.targetId || (Array.isArray(targets) && targets[0] ? targets[0].id : null);
      const sparkTex = getSparkGlowTex(THREE);
      const cloudTex = getStormCloudTex(THREE);
      const craterTex = getElectricCraterTex(THREE);

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];

      const shardGeo = new THREE.OctahedronGeometry(0.09, 0);
      disposablesGeo.push(shardGeo);

      // Stage A: Overhead Storm Cloud Cluster + Sky Sigil + Ground Target Sigil
      const skyGroup = new THREE.Group();
      skyGroup.position.set(pos.x, 10.2, pos.z);
      const skyClouds = [];
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2;
        const dist = i === 0 ? 0.0 : 1.25 + (i % 2) * 0.55;
        const cMat = new THREE.SpriteMaterial({
          map: cloudTex,
          color: i % 2 === 0 ? 0x26214d : 0x3b3370,
          transparent: true,
          opacity: 0.0,
          depthWrite: false
        });
        disposablesMat.push(cMat);
        const sp = new THREE.Sprite(cMat);
        sp.position.set(Math.cos(ang) * dist, (i % 3) * 0.25 - 0.2, Math.sin(ang) * dist);
        sp.scale.setScalar(2.6 + (i % 2) * 0.8);
        skyGroup.add(sp);
        skyClouds.push({ sp, mat: cMat, baseScale: 2.6 + (i % 2) * 0.8 });
      }
      const skySigilGeo = new THREE.RingGeometry(1.45, 1.72, 32);
      const skySigilMat = new THREE.MeshBasicMaterial({
        color: 0x70f3ff,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesGeo.push(skySigilGeo);
      disposablesMat.push(skySigilMat);
      const skySigil = new THREE.Mesh(skySigilGeo, skySigilMat);
      skySigil.rotation.x = -Math.PI / 2;
      skySigil.position.y = -0.35;
      skyGroup.add(skySigil);
      scene.add(skyGroup);
      temporaryObjs.push(skyGroup);

      const groundSigilGroup = new THREE.Group();
      groundSigilGroup.position.set(pos.x, 0.08, pos.z);
      const gRing1Geo = new THREE.RingGeometry(1.25, 1.48, 36);
      const gRing2Geo = new THREE.RingGeometry(0.75, 0.92, 6);
      disposablesGeo.push(gRing1Geo, gRing2Geo);
      const gRing1Mat = new THREE.MeshBasicMaterial({
        color: 0x70f3ff,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const gRing2Mat = new THREE.MeshBasicMaterial({
        color: 0xffe680,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(gRing1Mat, gRing2Mat);
      const gRing1 = new THREE.Mesh(gRing1Geo, gRing1Mat);
      const gRing2 = new THREE.Mesh(gRing2Geo, gRing2Mat);
      gRing1.rotation.x = -Math.PI / 2;
      gRing2.rotation.x = -Math.PI / 2;
      groundSigilGroup.add(gRing1, gRing2);
      scene.add(groundSigilGroup);
      temporaryObjs.push(groundSigilGroup);

      // Stage B: Sky Thunderbolt Strike (Shader Pillar + Corona + 5 Jagged 3D Tube Bolts + 4 Forks)
      const boltGroup = new THREE.Group();
      boltGroup.visible = false;

      const pillarGeo = new THREE.CylinderGeometry(0.46, 0.74, 11.2, 22, 16, true);
      const coronaGeo = new THREE.CylinderGeometry(1.18, 1.52, 11.2, 22, 10, true);
      disposablesGeo.push(pillarGeo, coronaGeo);
      const pillarMat = createLightningPillarMaterial(THREE);
      const coronaMat = createElectricCoronaMaterial(THREE);
      disposablesMat.push(pillarMat, coronaMat);

      const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pillarMesh.position.set(pos.x, 5.6, pos.z);
      const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
      coronaMesh.position.set(pos.x, 5.6, pos.z);
      boltGroup.add(pillarMesh, coronaMesh);

      const boltTubeMats = [];
      for (let b = 0; b < 5; b++) {
        const pts = [];
        const spread = b === 0 ? 0.25 : 0.95;
        const baseOx = (b === 0 ? 0 : Math.cos((b / 4) * Math.PI * 2) * spread);
        const baseOz = (b === 0 ? 0 : Math.sin((b / 4) * Math.PI * 2) * spread);
        const segs = 9;
        for (let s = 0; s <= segs; s++) {
          const frac = s / segs;
          const y = 10.4 - frac * 10.25;
          const taper = 1 - frac * 0.88;
          const jx = s === 0 || s === segs ? 0 : (Math.random() - 0.5) * 1.15;
          const jz = s === 0 || s === segs ? 0 : (Math.random() - 0.5) * 0.95;
          pts.push(new THREE.Vector3(pos.x + baseOx * taper + jx, y, pos.z + baseOz * taper + jz));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tGeo = new THREE.TubeGeometry(curve, 24, b === 0 ? 0.14 : (b % 2 === 0 ? 0.085 : 0.065), 6, false);
        const tMat = new THREE.MeshBasicMaterial({
          color: b === 0 ? 0xe8ffff : (b % 2 === 1 ? 0xffe680 : 0x70f3ff),
          transparent: true,
          opacity: 0.96,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(tGeo);
        disposablesMat.push(tMat);
        boltTubeMats.push(tMat);
        boltGroup.add(new THREE.Mesh(tGeo, tMat));

        // 4 forked outer sub-branches
        if (b >= 1) {
          const branchStart = pts[Math.floor(segs * 0.35 + (b % 2) * 1.5)];
          const fPts = [
            branchStart.clone(),
            branchStart.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.4, -1.2, (Math.random() - 0.5) * 1.2)),
            branchStart.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2.2, -2.5, (Math.random() - 0.5) * 1.8))
          ];
          const fCurve = new THREE.CatmullRomCurve3(fPts);
          const fGeo = new THREE.TubeGeometry(fCurve, 10, 0.04, 5, false);
          const fMat = new THREE.MeshBasicMaterial({
            color: b % 2 === 0 ? 0x70f3ff : 0xffe680,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesGeo.push(fGeo);
          disposablesMat.push(fMat);
          boltTubeMats.push(fMat);
          boltGroup.add(new THREE.Mesh(fGeo, fMat));
        }
      }

      const strikeLight = new THREE.PointLight(0x99f3ff, 0, 20);
      strikeLight.position.set(pos.x, 2.0, pos.z);
      boltGroup.add(strikeLight);
      scene.add(boltGroup);
      temporaryObjs.push(boltGroup);

      // Stage C: Thunderblast Flash, Shockwaves & Cracked Electrified Crater
      const flashGeo = new THREE.SphereGeometry(0.95, 16, 12);
      const shockGeo1 = new THREE.RingGeometry(0.55, 1.18, 32);
      const shockGeo2 = new THREE.RingGeometry(0.36, 0.85, 28);
      const craterGeo = new THREE.CircleGeometry(2.6, 32);
      disposablesGeo.push(flashGeo, shockGeo1, shockGeo2, craterGeo);

      const flashMat = new THREE.MeshBasicMaterial({
        color: 0xeaffff,
        transparent: true,
        opacity: 0.98,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const shockMat1 = new THREE.MeshBasicMaterial({
        color: 0x70f3ff,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const shockMat2 = new THREE.MeshBasicMaterial({
        color: 0xffe680,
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
      disposablesMat.push(flashMat, shockMat1, shockMat2, craterMat);

      const flashMesh = new THREE.Mesh(flashGeo, flashMat);
      flashMesh.position.set(pos.x, 1.25, pos.z);
      const shock1 = new THREE.Mesh(shockGeo1, shockMat1);
      shock1.rotation.x = -Math.PI / 2;
      shock1.position.set(pos.x, 0.10, pos.z);
      const shock2 = new THREE.Mesh(shockGeo2, shockMat2);
      shock2.rotation.x = -Math.PI / 2;
      shock2.position.set(pos.x, 0.12, pos.z);
      const craterMesh = new THREE.Mesh(craterGeo, craterMat);
      craterMesh.rotation.x = -Math.PI / 2;
      craterMesh.position.set(pos.x, 0.05, pos.z);

      const blastGroup = new THREE.Group();
      blastGroup.visible = false;
      blastGroup.add(craterMesh, shock1, shock2, flashMesh);
      scene.add(blastGroup);
      temporaryObjs.push(blastGroup);

      function spawnElectricParticle(origin, kind, vel) {
        if (kind === 'shard') {
          const mat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.35 ? 0x8ef5ff : 0xffe680,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(mat);
          const m = new THREE.Mesh(shardGeo, mat);
          m.position.copy(origin);
          m.scale.set(0.55, 1.75, 0.55);
          scene.add(m);
          temporaryObjs.push(m);
          particles.push({
            obj: m,
            mat,
            vel,
            gravity: -4.2,
            age: 0,
            life: 0.36 + Math.random() * 0.24,
            startScale: 0.9 + Math.random() * 0.8,
            endScale: 0.08,
            isSprite: false
          });
          return;
        }
        const isSmoke = kind === 'smoke';
        const mat = new THREE.SpriteMaterial({
          map: isSmoke ? cloudTex : sparkTex,
          color: isSmoke ? 0x3b355e : (Math.random() > 0.35 ? 0x99f3ff : 0xffe680),
          transparent: true,
          opacity: isSmoke ? 0.56 : 0.92,
          blending: isSmoke ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.copy(origin);
        const s0 = isSmoke ? (0.85 + Math.random() * 0.55) : (0.72 + Math.random() * 0.5);
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          vel,
          gravity: isSmoke ? 1.5 : -1.2,
          age: 0,
          life: isSmoke ? (0.5 + Math.random() * 0.25) : (0.28 + Math.random() * 0.18),
          startScale: s0,
          endScale: isSmoke ? s0 * 1.9 : s0 * 0.2,
          isSprite: true
        });
      }

      const strikeAt = 0.28;
      const surgeAt = 0.44;
      const totalDur = 1.18;
      let struck = false;
      let surged = false;
      let chargeSparkTimer = 0;

      return new Promise((resolve) => {
        let elapsed = 0;

        ctx.registerFx((dt) => {
          elapsed += dt;

          // Stage A: Storm lock-on
          const skyEnv = elapsed < strikeAt
            ? Math.min(1, elapsed / 0.16)
            : Math.max(0, 1 - (elapsed - strikeAt) / 0.72);
          skyClouds.forEach((sc, idx) => {
            sc.mat.opacity = 0.72 * skyEnv;
            const pulse = 1 + Math.sin(elapsed * 18 + idx) * 0.08;
            sc.sp.scale.setScalar(sc.baseScale * pulse);
          });
          skyGroup.rotation.y += dt * 1.8;
          skySigil.rotation.z -= dt * 4.5;
          skySigilMat.opacity = 0.9 * skyEnv;

          if (elapsed < strikeAt) {
            const cu = elapsed / strikeAt;
            gRing1.rotation.z += dt * 5.0;
            gRing2.rotation.z -= dt * 6.5;
            groundSigilGroup.scale.setScalar(1.35 - cu * 0.42);
            gRing1Mat.opacity = 0.92 * Math.min(1, cu * 2.5);
            gRing2Mat.opacity = 0.92 * Math.min(1, cu * 2.5);

            chargeSparkTimer += dt;
            if (chargeSparkTimer >= 0.038) {
              chargeSparkTimer = 0;
              const a = Math.random() * Math.PI * 2;
              const r = 0.7 + Math.random() * 0.8;
              spawnElectricParticle(
                new THREE.Vector3(pos.x + Math.cos(a) * r, 0.15, pos.z + Math.sin(a) * r),
                'glow',
                new THREE.Vector3(-Math.cos(a) * 1.2, 2.8 + Math.random() * 2.4, -Math.sin(a) * 1.2)
              );
            }
          } else {
            if (groundSigilGroup.parent) scene.remove(groundSigilGroup);
          }

          // Stage B & C: Lightning Strike & Thunderblast
          if (!struck && elapsed >= strikeAt) {
            struck = true;
            boltGroup.visible = true;
            blastGroup.visible = true;
            if (selId) onTargetImpact?.(selId);
            playThunderStrikeSfx(audioCtx);
            spawnBurst?.(pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0x99f3ff, 26);
            spawnBurst?.(pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xffe680, 16);

            for (let i = 0; i < 14; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 2.6 + Math.random() * 4.8;
              spawnElectricParticle(
                pos.clone().add(new THREE.Vector3(0, 1.15, 0)),
                i % 3 === 0 ? 'smoke' : 'glow',
                new THREE.Vector3(Math.cos(a) * spd, 1.5 + Math.random() * 4.2, Math.sin(a) * spd)
              );
            }
            for (let i = 0; i < 16; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 3.8 + Math.random() * 6.2;
              spawnElectricParticle(
                pos.clone().add(new THREE.Vector3(0, 1.0, 0)),
                'shard',
                new THREE.Vector3(Math.cos(a) * spd, 2.4 + Math.random() * 4.6, Math.sin(a) * spd)
              );
            }
          }

          if (struck) {
            const stElapsed = elapsed - strikeAt;
            const boltDur = 0.48;
            const boltFade = Math.max(0, 1 - stElapsed / boltDur);
            const flicker = (Math.floor(stElapsed * 42) % 3 === 0) ? 0.55 : 1.0;

            pillarMat.uniforms.uTime.value = elapsed;
            coronaMat.uniforms.uTime.value = elapsed;
            pillarMat.uniforms.uOpacity.value = boltFade * flicker;
            coronaMat.uniforms.uOpacity.value = boltFade * 0.88;
            boltTubeMats.forEach((m, idx) => {
              const subFlicker = ((Math.floor(stElapsed * 48 + idx) % 2) === 0) ? 1.0 : 0.45;
              m.opacity = 0.96 * boltFade * subFlicker;
            });
            strikeLight.intensity = 12.0 * boltFade * flicker;

            if (!surged && elapsed >= surgeAt) {
              surged = true;
              if (selId) onTargetImpact?.(selId);
              spawnBurst?.(pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xffe680, 14);
              for (let i = 0; i < 10; i++) {
                const a = Math.random() * Math.PI * 2;
                const spd = 3.2 + Math.random() * 4.8;
                spawnElectricParticle(
                  pos.clone().add(new THREE.Vector3(0, 1.1, 0)),
                  'shard',
                  new THREE.Vector3(Math.cos(a) * spd, 2.2 + Math.random() * 3.8, Math.sin(a) * spd)
                );
              }
            }

            if (boltFade <= 0.01 && boltGroup.parent) {
              scene.remove(boltGroup);
            }

            // Blast animations
            const fu = Math.min(1, stElapsed / 0.24);
            flashMesh.scale.setScalar(1.0 + fu * 2.8);
            flashMat.opacity = Math.max(0, 0.98 * (1 - fu));
            if (fu >= 1 && flashMesh.parent) blastGroup.remove(flashMesh);

            const s1u = Math.min(1, stElapsed / 0.52);
            shock1.scale.setScalar(0.75 + s1u * 3.8);
            shockMat1.opacity = Math.max(0, 0.95 * (1 - s1u));

            const s2u = Math.min(1, Math.max(0, (stElapsed - 0.06) / 0.48));
            shock2.scale.setScalar(0.6 + s2u * 3.0);
            shockMat2.opacity = Math.max(0, 0.92 * (1 - s2u));

            const cu = Math.min(1, stElapsed / 0.88);
            craterMat.opacity = Math.max(0, 0.9 * (1 - cu));
          }

          // Update particles
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.age += dt;
            const pu = Math.min(1, p.age / p.life);
            p.vel.y += p.gravity * dt;
            p.obj.position.addScaledVector(p.vel, dt);
            if (!p.isSprite) {
              p.obj.rotation.x += dt * 12;
              p.obj.rotation.z += dt * 15;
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
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `⚡ Thunder Gale focused a devastating lightning pillar${hasWindScroll ? ' (Scroll Resonance)' : ''} for ${dmg} high single-target damage!`
                : `⚡ 「风雷怒击」天雷聚顶重劈目标${hasWindScroll ? '（风铃秘卷共鸣）' : ''}，造成 ${dmg} 点高额单体爆发伤害！`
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
