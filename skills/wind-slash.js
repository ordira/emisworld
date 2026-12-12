(function (global) {
  'use strict';

  let cachedWindGlowTex = null;
  let cachedWindSlashTex = null;
  let cachedWindMistTex = null;
  let cachedNoiseBuffer = null;

  function getWindGlowTex(THREE) {
    if (cachedWindGlowTex) return cachedWindGlowTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(240, 255, 248, 1.0)');
    g.addColorStop(0.26, 'rgba(130, 255, 208, 0.92)');
    g.addColorStop(0.60, 'rgba(32, 210, 148, 0.45)');
    g.addColorStop(1.0, 'rgba(10, 120, 88, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedWindGlowTex = new THREE.CanvasTexture(c);
    cachedWindGlowTex.colorSpace = THREE.SRGBColorSpace;
    return cachedWindGlowTex;
  }

  function getWindSlashTex(THREE) {
    if (cachedWindSlashTex) return cachedWindSlashTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(12, 82);
    ctx.quadraticCurveTo(128, 10, 244, 82);
    ctx.quadraticCurveTo(128, 42, 12, 82);
    ctx.closePath();
    const g = ctx.createLinearGradient(12, 64, 244, 64);
    g.addColorStop(0.0, 'rgba(90, 255, 200, 0.0)');
    g.addColorStop(0.25, 'rgba(140, 255, 215, 0.85)');
    g.addColorStop(0.5, 'rgba(248, 255, 252, 1.0)');
    g.addColorStop(0.75, 'rgba(140, 255, 215, 0.85)');
    g.addColorStop(1.0, 'rgba(90, 255, 200, 0.0)');
    ctx.shadowColor = 'rgba(120, 255, 210, 0.95)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    cachedWindSlashTex = new THREE.CanvasTexture(c);
    cachedWindSlashTex.colorSpace = THREE.SRGBColorSpace;
    return cachedWindSlashTex;
  }

  function getWindMistTex(THREE) {
    if (cachedWindMistTex) return cachedWindMistTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(220, 255, 242, 0.55)');
    g.addColorStop(0.5, 'rgba(125, 232, 195, 0.28)');
    g.addColorStop(1.0, 'rgba(40, 140, 110, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedWindMistTex = new THREE.CanvasTexture(c);
    cachedWindMistTex.colorSpace = THREE.SRGBColorSpace;
    return cachedWindMistTex;
  }

  function getNoiseBuffer(audioCtx) {
    if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === audioCtx.sampleRate) {
      return cachedNoiseBuffer;
    }
    const len = Math.floor(audioCtx.sampleRate * 0.7);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    cachedNoiseBuffer = buf;
    return buf;
  }

  function playWindCastSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(audioCtx);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(2.2, now);
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(1650, now + 0.14);
      bp.frequency.exponentialRampToValueAtTime(540, now + 0.36);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.01, now);
      nGain.gain.linearRampToValueAtTime(0.16, now + 0.06);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.40);

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.10);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.30);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    } catch (_) {}
  }

  function playWindHitSfx(audioCtx, hitIndex) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(audioCtx);
      const hp = audioCtx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1100 + hitIndex * 220, now);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.17, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.18);

      const ping = audioCtx.createOscillator();
      const pGain = audioCtx.createGain();
      ping.type = 'sine';
      const baseFreq = 680 + hitIndex * 140;
      ping.frequency.setValueAtTime(baseFreq, now);
      ping.frequency.exponentialRampToValueAtTime(baseFreq * 0.48, now + 0.14);
      pGain.gain.setValueAtTime(0.12, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      ping.connect(pGain);
      pGain.connect(audioCtx.destination);
      ping.start(now);
      ping.stop(now + 0.16);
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

  function createWindBladeMaterial(THREE, seed) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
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
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vUv = uv;
          vec3 p = position * 2.8 + vec3(-uTime * 7.5, uSeed, uTime * 3.4);
          float n = fbm(p);
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.45) * 0.09);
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
          float arcFade = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.35);
          float streak = smoothstep(0.22, 0.86, vNoise + rim * 0.35);
          vec3 cTeal = vec3(0.08, 0.85, 0.58);
          vec3 cMint = vec3(0.55, 1.45, 1.15);
          vec3 cEdge = vec3(1.4, 1.85, 1.65);
          vec3 col = mix(cTeal, cMint, streak);
          col = mix(col, cEdge, smoothstep(0.55, 0.95, rim + streak * 0.35));
          float alpha = clamp(arcFade * (0.45 + streak * 0.55) * uOpacity, 0.0, 0.95);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function createWindSheathMaterial(THREE, seed) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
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
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vUv = uv;
          vec3 p = position * 2.2 + vec3(-uTime * 9.0, uSeed + 3.1, uTime * 4.2);
          float n = fbm(p);
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.38) * 0.16);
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
          float arcFade = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.2);
          float wisp = smoothstep(0.32, 0.88, vNoise + rim * 0.28);
          vec3 col = mix(vec3(0.12, 0.95, 0.65), vec3(1.15, 1.75, 1.48), wisp);
          float alpha = clamp(arcFade * wisp * (0.35 + rim * 0.45) * uOpacity, 0.0, 0.78);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const skill = {
    id: 'wind-slash',
    name: '疾风斩',
    nameEn: 'Wind Slash',
    icon: '🌪️',
    mpCost: 0,
    cooldownSec: 0,
    type: 'attack',
    targetMode: 'single',
    order: 1,
    desc: '零消耗挥出三道青风月刃斩击敌人（伤害随等级成长）',
    descEn: 'Slashes with three emerald wind crescents at 0 MP cost (scales with level).',

    canUse() {
      return { ok: true, badge: 'MP 0' };
    },

    execute(ctx) {
      const { THREE, scene, playerPos, enemyPos, targets, playerState, audioCtx, spawnBurst, onTargetImpact } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playWindCastSfx(audioCtx);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.15;
      const dmg = Math.round((18 + Math.random() * 7 + (playerState.level - 1) * 3) * lvMult);

      const glowTex = getWindGlowTex(THREE);
      const slashTex = getWindSlashTex(THREE);
      const mistTex = getWindMistTex(THREE);

      const pBase = playerPos ? playerPos.clone() : new THREE.Vector3(-5.6, 0, 0.2);
      const eBase = enemyPos ? enemyPos.clone() : new THREE.Vector3(5.2, 0, 0);
      const targetPos = eBase.clone().add(new THREE.Vector3(0, 1.25, 0));
      const sigilCenter = pBase.clone().add(new THREE.Vector3(0.65, 1.35, 0));
      const toTarget = targetPos.clone().sub(sigilCenter);
      const yawToTarget = Math.atan2(toTarget.x, toTarget.z);
      const selId = ctx.targetId || (Array.isArray(targets) && targets[0] ? targets[0].id : null);

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];
      const slashFlashes = [];

      const shardGeo = new THREE.OctahedronGeometry(0.085, 0);
      const flashSphereGeo = new THREE.SphereGeometry(0.62, 14, 10);
      const crossPlaneGeo = new THREE.PlaneGeometry(2.5, 1.25);
      const groundRingGeo = new THREE.RingGeometry(0.45, 0.95, 32);
      const scuffGeo = new THREE.CircleGeometry(1.15, 24);
      disposablesGeo.push(shardGeo, flashSphereGeo, crossPlaneGeo, groundRingGeo, scuffGeo);

      // Stage A: Jade Wind-Rune Sigil
      const sigilGroup = new THREE.Group();
      sigilGroup.position.copy(sigilCenter);
      sigilGroup.rotation.y = yawToTarget;

      const outerRingGeo = new THREE.RingGeometry(0.86, 1.04, 32);
      const innerRingGeo = new THREE.RingGeometry(0.50, 0.62, 6);
      const glowDiscGeo = new THREE.CircleGeometry(0.92, 24);
      disposablesGeo.push(outerRingGeo, innerRingGeo, glowDiscGeo);

      const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0x6ef7c2,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const innerRingMat = new THREE.MeshBasicMaterial({
        color: 0xdcfff2,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glowDiscMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        color: 0x38e8a8,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(outerRingMat, innerRingMat, glowDiscMat);

      const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
      const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
      const glowDisc = new THREE.Mesh(glowDiscGeo, glowDiscMat);
      sigilGroup.add(glowDisc, outerRing, innerRing);
      scene.add(sigilGroup);
      temporaryObjs.push(sigilGroup);

      function spawnWindParticle(pos, kind, vel) {
        if (kind === 'shard') {
          const mat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.4 ? 0xa6ffe0 : 0x45e8a8,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(mat);
          const m = new THREE.Mesh(shardGeo, mat);
          m.position.copy(pos);
          m.scale.set(0.65, 1.4, 0.4);
          scene.add(m);
          temporaryObjs.push(m);
          particles.push({
            obj: m,
            mat,
            vel,
            gravity: -1.4,
            spin: (Math.random() - 0.5) * 14,
            age: 0,
            life: 0.28 + Math.random() * 0.22,
            startScale: 0.8 + Math.random() * 0.65,
            endScale: 0.08,
            isSprite: false
          });
          return;
        }
        const isMist = kind === 'mist';
        const mat = new THREE.SpriteMaterial({
          map: isMist ? mistTex : glowTex,
          color: isMist ? 0xb4f7dc : (Math.random() > 0.35 ? 0x7ef7c2 : 0xd8fff0),
          transparent: true,
          opacity: isMist ? 0.48 : 0.85,
          blending: isMist ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.copy(pos);
        const s0 = isMist ? (0.65 + Math.random() * 0.4) : (0.62 + Math.random() * 0.42);
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          vel,
          gravity: isMist ? 0.9 : 0.4,
          spin: 0,
          age: 0,
          life: isMist ? (0.36 + Math.random() * 0.18) : (0.22 + Math.random() * 0.14),
          startScale: s0,
          endScale: isMist ? s0 * 1.7 : s0 * 0.18,
          isSprite: true
        });
      }

      // Stage B: 3 staggered crescent blades on distinct Bezier arcs
      const tilts = [0.55, 0.0, -0.58];
      const launchTimes = [0.06, 0.17, 0.28];
      const flyDur = 0.28;
      const tailDur = 0.32;
      const totalDur = launchTimes[2] + flyDur + tailDur;

      const rightVec = new THREE.Vector3(-toTarget.z, 0, toTarget.x).normalize();
      if (rightVec.lengthSq() < 0.01) rightVec.set(0, 0, 1);

      const blades = [0, 1, 2].map((i) => {
        const bladeGeo = new THREE.TorusGeometry(0.92 + i * 0.14, 0.11, 10, 28, Math.PI * 1.15);
        const sheathGeo = new THREE.TorusGeometry(0.95 + i * 0.14, 0.21, 8, 24, Math.PI * 1.15);
        disposablesGeo.push(bladeGeo, sheathGeo);

        const bladeMat = createWindBladeMaterial(THREE, i * 13.7 + 1.3);
        const sheathMat = createWindSheathMaterial(THREE, i * 19.1 + 4.2);
        disposablesMat.push(bladeMat, sheathMat);

        const group = new THREE.Group();
        const coreMesh = new THREE.Mesh(bladeGeo, bladeMat);
        const sheathMesh = new THREE.Mesh(sheathGeo, sheathMat);
        // Center the partial torus arc around origin
        coreMesh.rotation.z = -Math.PI * 0.575;
        sheathMesh.rotation.z = -Math.PI * 0.575;
        group.add(coreMesh, sheathMesh);

        let light = null;
        if (i === 0) {
          light = new THREE.PointLight(0x62f5bc, 3.6, 10);
          group.add(light);
        }

        const latOffset = (i - 1) * 0.72;
        const heightOffset = i === 0 ? 0.35 : (i === 1 ? 0.05 : -0.22);
        const startPos = sigilCenter.clone()
          .addScaledVector(rightVec, latOffset * 0.45)
          .add(new THREE.Vector3(0, heightOffset * 0.5, 0));
        const endPos = targetPos.clone().add(new THREE.Vector3(0, (1 - i) * 0.18, 0));
        const ctrlPos = startPos.clone().lerp(endPos, 0.5)
          .addScaledVector(rightVec, latOffset * 1.65)
          .add(new THREE.Vector3(0, 0.85 + heightOffset * 1.3, 0));

        group.position.copy(startPos);
        group.rotation.order = 'YXZ';
        group.rotation.y = yawToTarget;
        group.rotation.x = Math.PI / 2;
        group.rotation.z = tilts[i];
        group.scale.setScalar(0.25);
        scene.add(group);
        temporaryObjs.push(group);

        return {
          idx: i,
          group,
          bladeMat,
          sheathMat,
          light,
          tilt: tilts[i],
          startPos,
          ctrlPos,
          endPos,
          launchAt: launchTimes[i],
          trailTimer: 0,
          impacted: false
        };
      });

      function triggerBladeImpact(blade) {
        const hitPos = blade.endPos;
        const isLast = blade.idx === 2;

        // Cross-slash flash plane at blade tilt
        const crossMat = new THREE.MeshBasicMaterial({
          map: slashTex,
          color: blade.idx % 2 === 0 ? 0xa8ffe2 : 0xffffff,
          transparent: true,
          opacity: 0.96,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const flashMat = new THREE.MeshBasicMaterial({
          color: 0xd8fff0,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(crossMat, flashMat);

        const crossMesh = new THREE.Mesh(crossPlaneGeo, crossMat);
        crossMesh.position.copy(hitPos);
        crossMesh.lookAt(cameraPosFallback(hitPos));
        crossMesh.rotation.z = blade.tilt;

        const flashMesh = new THREE.Mesh(flashSphereGeo, flashMat);
        flashMesh.position.copy(hitPos);
        scene.add(crossMesh, flashMesh);
        temporaryObjs.push(crossMesh, flashMesh);

        let ringMesh = null;
        let ringMat = null;
        let scuffMesh = null;
        let scuffMat = null;
        if (isLast) {
          ringMat = new THREE.MeshBasicMaterial({
            color: 0x62f5bc,
            transparent: true,
            opacity: 0.92,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          scuffMat = new THREE.MeshBasicMaterial({
            map: mistTex,
            color: 0x35b88a,
            transparent: true,
            opacity: 0.45,
            depthWrite: false
          });
          disposablesMat.push(ringMat, scuffMat);
          ringMesh = new THREE.Mesh(groundRingGeo, ringMat);
          ringMesh.rotation.x = -Math.PI / 2;
          ringMesh.position.set(hitPos.x, 0.08, hitPos.z);

          scuffMesh = new THREE.Mesh(scuffGeo, scuffMat);
          scuffMesh.rotation.x = -Math.PI / 2;
          scuffMesh.position.set(hitPos.x, 0.05, hitPos.z);
          scene.add(scuffMesh, ringMesh);
          temporaryObjs.push(scuffMesh, ringMesh);
        }

        slashFlashes.push({
          crossMesh,
          crossMat,
          flashMesh,
          flashMat,
          ringMesh,
          ringMat,
          scuffMesh,
          scuffMat,
          age: 0
        });

        for (let k = 0; k < 6; k++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 2.0 + Math.random() * 3.6;
          spawnWindParticle(
            hitPos.clone(),
            k % 3 === 0 ? 'mist' : 'glow',
            new THREE.Vector3(Math.cos(a) * spd, 1.0 + Math.random() * 2.6, Math.sin(a) * spd)
          );
        }
        for (let k = 0; k < 5; k++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 3.2 + Math.random() * 4.4;
          spawnWindParticle(
            hitPos.clone(),
            'shard',
            new THREE.Vector3(Math.cos(a) * spd, 1.4 + Math.random() * 3.2, Math.sin(a) * spd)
          );
        }

        if (selId) onTargetImpact?.(selId);
        spawnBurst?.(hitPos, blade.idx === 2 ? 0xd8fff0 : 0x7ef7c2, isLast ? 16 : 10);
        playWindHitSfx(audioCtx, blade.idx);
      }

      function cameraPosFallback(p) {
        return new THREE.Vector3(p.x - 0.5, p.y + 3.2, p.z + 11.0);
      }

      const tmpPos = new THREE.Vector3();
      const prevTmpPos = new THREE.Vector3();

      return new Promise((resolve) => {
        let elapsed = 0;

        ctx.registerFx((dt) => {
          elapsed += dt;

          // Update Stage A sigil
          if (sigilGroup.parent) {
            outerRing.rotation.z += dt * 4.2;
            innerRing.rotation.z -= dt * 5.8;
            const sigilFade = elapsed < 0.24
              ? Math.min(1, elapsed / 0.08)
              : Math.max(0, 1 - (elapsed - 0.24) / 0.22);
            outerRingMat.opacity = 0.9 * sigilFade;
            innerRingMat.opacity = 0.88 * sigilFade;
            glowDiscMat.opacity = 0.52 * sigilFade;
            sigilGroup.scale.setScalar(0.8 + Math.min(1, elapsed / 0.16) * 0.35);
            if (sigilFade <= 0.01) {
              scene.remove(sigilGroup);
            }
          }

          // Update Stage B blades
          for (const b of blades) {
            if (b.impacted) continue;
            b.bladeMat.uniforms.uTime.value = elapsed;
            b.sheathMat.uniforms.uTime.value = elapsed;

            if (elapsed < b.launchAt) {
              const cu = Math.min(1, elapsed / Math.max(0.05, b.launchAt));
              b.group.scale.setScalar(0.25 + cu * 0.55);
              b.bladeMat.uniforms.uOpacity.value = 0.5 + cu * 0.5;
              b.sheathMat.uniforms.uOpacity.value = 0.4 + cu * 0.45;
              if (b.light) b.light.intensity = 2.0 + cu * 1.8;
            } else {
              const u = Math.min(1, (elapsed - b.launchAt) / flyDur);
              const inv = 1 - u;
              prevTmpPos.copy(b.group.position);

              tmpPos.set(
                inv * inv * b.startPos.x + 2 * inv * u * b.ctrlPos.x + u * u * b.endPos.x,
                inv * inv * b.startPos.y + 2 * inv * u * b.ctrlPos.y + u * u * b.endPos.y,
                inv * inv * b.startPos.z + 2 * inv * u * b.ctrlPos.z + u * u * b.endPos.z
              );
              b.group.position.copy(tmpPos);
              b.group.scale.setScalar(0.85 + Math.sin(u * Math.PI) * 0.32);
              b.group.rotation.y += dt * 11.5;
              b.bladeMat.uniforms.uOpacity.value = u < 0.82 ? 1.0 : Math.max(0.2, 1.0 - (u - 0.82) * 3.5);
              b.sheathMat.uniforms.uOpacity.value = b.bladeMat.uniforms.uOpacity.value * 0.85;
              if (b.light) b.light.intensity = 3.8 + Math.sin(elapsed * 30) * 0.7;

              b.trailTimer += dt;
              if (b.trailTimer >= 0.024) {
                b.trailTimer = 0;
                const backDir = prevTmpPos.clone().sub(tmpPos);
                if (backDir.lengthSq() > 1e-5) backDir.normalize().multiplyScalar(2.2);
                spawnWindParticle(
                  tmpPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.25)),
                  'glow',
                  backDir.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.35 + Math.random() * 0.5, (Math.random() - 0.5) * 0.8))
                );
                if (Math.random() < 0.5) {
                  spawnWindParticle(
                    tmpPos.clone(),
                    'shard',
                    new THREE.Vector3((Math.random() - 0.5) * 2.2, 0.8 + Math.random() * 1.4, (Math.random() - 0.5) * 2.2)
                  );
                }
                if (Math.random() < 0.35) {
                  spawnWindParticle(
                    tmpPos.clone(),
                    'mist',
                    backDir.clone().multiplyScalar(0.45).add(new THREE.Vector3(0, 0.55, 0))
                  );
                }
              }

              if (u >= 1) {
                b.impacted = true;
                scene.remove(b.group);
                triggerBladeImpact(b);
              }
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
              p.obj.rotation.z += p.spin * dt;
              p.obj.rotation.x += p.spin * 0.6 * dt;
            }
            const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, pu);
            p.obj.scale.setScalar(Math.max(0.02, sc));
            p.mat.opacity = Math.max(0, (1 - pu) * (p.mat.blending === THREE.AdditiveBlending ? 0.88 : 0.45));
            if (pu >= 1) {
              scene.remove(p.obj);
              particles.splice(i, 1);
            }
          }

          // Update impact cross-slashes & finisher shockwave
          for (let i = slashFlashes.length - 1; i >= 0; i--) {
            const sf = slashFlashes[i];
            sf.age += dt;
            const cu = Math.min(1, sf.age / 0.20);
            sf.crossMesh.scale.set(0.8 + cu * 1.1, 0.85 + cu * 0.55, 1);
            sf.crossMat.opacity = Math.max(0, 0.96 * (1 - cu));
            if (cu >= 1 && sf.crossMesh.parent) scene.remove(sf.crossMesh);

            const fu = Math.min(1, sf.age / 0.18);
            sf.flashMesh.scale.setScalar(0.8 + fu * 2.1);
            sf.flashMat.opacity = Math.max(0, 0.88 * (1 - fu));
            if (fu >= 1 && sf.flashMesh.parent) scene.remove(sf.flashMesh);

            if (sf.ringMesh) {
              const ru = Math.min(1, sf.age / 0.34);
              sf.ringMesh.scale.setScalar(0.65 + ru * 3.1);
              sf.ringMat.opacity = Math.max(0, 0.92 * (1 - ru));
              if (ru >= 1 && sf.ringMesh.parent) scene.remove(sf.ringMesh);
            }
            if (sf.scuffMesh) {
              const su = Math.min(1, sf.age / 0.42);
              sf.scuffMat.opacity = Math.max(0, 0.45 * (1 - su));
              if (su >= 1 && sf.scuffMesh.parent) scene.remove(sf.scuffMesh);
            }
          }

          if (elapsed >= totalDur) {
            for (const o of temporaryObjs) {
              if (o.parent) o.parent.remove(o);
            }
            for (const g of disposablesGeo) g.dispose();
            for (const m of disposablesMat) m.dispose();

            resolve({
              damage: dmg,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `🌪️ You cast Wind Slash! Three emerald blades deal ${dmg} damage!`
                : `🌪️ 你施展「疾风斩」，青风月刃对敌造成 ${dmg} 点伤害！`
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
