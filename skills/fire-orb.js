(function (global) {
  'use strict';

  let cachedFlameTex = null;
  let cachedSmokeTex = null;
  let cachedNoiseBuffer = null;

  function getFlameSpriteTex(THREE) {
    if (cachedFlameTex) return cachedFlameTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 235, 1.0)');
    g.addColorStop(0.22, 'rgba(255, 215, 95, 0.95)');
    g.addColorStop(0.55, 'rgba(255, 102, 20, 0.55)');
    g.addColorStop(1.0, 'rgba(180, 20, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedFlameTex = new THREE.CanvasTexture(c);
    cachedFlameTex.colorSpace = THREE.SRGBColorSpace;
    return cachedFlameTex;
  }

  function getSmokeSpriteTex(THREE) {
    if (cachedSmokeTex) return cachedSmokeTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(72, 44, 34, 0.65)');
    g.addColorStop(0.45, 'rgba(42, 32, 30, 0.42)');
    g.addColorStop(1.0, 'rgba(20, 16, 16, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedSmokeTex = new THREE.CanvasTexture(c);
    cachedSmokeTex.colorSpace = THREE.SRGBColorSpace;
    return cachedSmokeTex;
  }

  function getNoiseBuffer(audioCtx) {
    if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === audioCtx.sampleRate) {
      return cachedNoiseBuffer;
    }
    const len = Math.floor(audioCtx.sampleRate * 0.8);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    cachedNoiseBuffer = buf;
    return buf;
  }

  function playFireCastSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(audioCtx);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(1.8, now);
      bp.frequency.setValueAtTime(260, now);
      bp.frequency.exponentialRampToValueAtTime(920, now + 0.16);
      bp.frequency.exponentialRampToValueAtTime(380, now + 0.48);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.01, now);
      nGain.gain.linearRampToValueAtTime(0.18, now + 0.09);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.54);

      const osc = audioCtx.createOscillator();
      const oGain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(310, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.42);
      oGain.gain.setValueAtTime(0.02, now);
      oGain.gain.linearRampToValueAtTime(0.11, now + 0.08);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(oGain);
      oGain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch (_) {}
  }

  function playFireImpactSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const sub = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.32);
      subGain.gain.setValueAtTime(0.24, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      sub.connect(subGain);
      subGain.connect(audioCtx.destination);
      sub.start(now);
      sub.stop(now + 0.35);

      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(audioCtx);
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, now);
      lp.frequency.exponentialRampToValueAtTime(180, now + 0.38);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.22, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.42);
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

  function createCoreFireMaterial(THREE, seed) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uSeed;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vec3 p = position * 2.4 + vec3(uSeed, -uTime * 3.8, uTime * 2.1);
          float n = fbm(p);
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.45) * 0.28);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSeed;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalW), normalize(vViewDir))), 2.1);
          float heat = clamp(vNoise * 1.18 + (1.0 - fresnel) * 0.36 - 0.15, 0.0, 1.0);
          vec3 cDark = vec3(0.45, 0.03, 0.0);
          vec3 cOrange = vec3(1.15, 0.28, 0.02);
          vec3 cGold = vec3(1.4, 0.78, 0.12);
          vec3 cWhite = vec3(1.6, 1.45, 1.05);
          vec3 col = mix(cDark, cOrange, smoothstep(0.05, 0.42, heat));
          col = mix(col, cGold, smoothstep(0.38, 0.72, heat));
          col = mix(col, cWhite, smoothstep(0.70, 0.96, heat));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
  }

  function createCoronaFireMaterial(THREE, seed) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime;
        uniform float uSeed;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        ${NOISE_GLSL}
        void main() {
          vec3 p = position * 2.8 + vec3(-uTime * 5.2, uSeed, uTime * 3.1);
          float n = fbm(p);
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.4) * 0.36);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.4);
          float flame = smoothstep(0.36, 0.88, vNoise + rim * 0.25);
          vec3 col = mix(vec3(1.1, 0.24, 0.02), vec3(1.5, 0.92, 0.22), flame);
          float alpha = clamp(flame * (0.48 + rim * 0.42), 0.0, 0.85);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const skill = {
    id: 'fire-orb',
    name: '烈焰火球',
    nameEn: 'Fire Orb',
    icon: '🔥',
    mpCost: 15,
    cooldownSec: 6,
    type: 'attack',
    targetMode: 'all',
    order: 3,
    desc: '消耗 15 MP 凝结熔炎法阵齐射轰击全体敌人（基础冷却 6 秒）；持有「烈焰火球卷轴」威力 +35%',
    descEn: 'Conjures a flame sigil to hurl blazing fireballs at ALL enemies for 15 MP (6s base CD). +35% damage with Flame Orb Scroll.',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(3, Math.round((this.cooldownSec - (lv - 1) * 0.75) * 100) / 100);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 15 MP)' : '灵力不足（需要 15 MP）',
          badge: isEn ? `MP 15 · AoE · ${cd}s` : `MP 15 · 群攻 · ${cd}秒`
        };
      }
      const boosted = (ctx.playerState.inventory && ctx.playerState.inventory.flame_scroll > 0);
      return {
        ok: true,
        badge: boosted
          ? (isEn ? `MP 15 · AoE · Scroll+35% · ${cd}s` : `MP 15 · 群攻 · 卷轴+35% · ${cd}秒`)
          : (isEn ? `MP 15 · AoE · ${cd}s` : `MP 15 · 群攻 · ${cd}秒`)
      };
    },

    execute(ctx) {
      const { THREE, scene, playerPos, targets, enemyPos, playerState, audioCtx, spawnBurst, onTargetImpact } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playFireCastSfx(audioCtx);

      const targetList = (Array.isArray(targets) && targets.length > 0)
        ? targets
        : [{ id: 'single', pos: enemyPos }];

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.15;
      const hasScroll = Boolean(playerState.inventory && playerState.inventory.flame_scroll > 0);
      const scrollMult = hasScroll ? 1.35 : 1.0;

      const flameTex = getFlameSpriteTex(THREE);
      const smokeTex = getSmokeSpriteTex(THREE);

      const coreGeo = new THREE.IcosahedronGeometry(0.56, 4);
      const coronaGeo = new THREE.IcosahedronGeometry(0.84, 3);
      const flashGeo = new THREE.SphereGeometry(0.75, 16, 12);
      const shockGeo = new THREE.RingGeometry(0.45, 0.92, 32);
      const scorchGeo = new THREE.CircleGeometry(1.35, 24);
      const emberGeo = new THREE.OctahedronGeometry(0.08, 0);

      const disposablesGeo = [coreGeo, coronaGeo, flashGeo, shockGeo, scorchGeo, emberGeo];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];
      const explosions = [];

      // Stage A: Conjure Flame Sigil in front of player
      const sigilCenter = playerPos.clone().add(new THREE.Vector3(0.75, 1.38, 0));
      const sigilGroup = new THREE.Group();
      sigilGroup.position.copy(sigilCenter);
      sigilGroup.rotation.y = Math.PI / 2;

      const outerRingGeo = new THREE.RingGeometry(1.05, 1.24, 36);
      const innerRingGeo = new THREE.RingGeometry(0.62, 0.75, 6);
      const glowDiscGeo = new THREE.CircleGeometry(1.08, 28);
      disposablesGeo.push(outerRingGeo, innerRingGeo, glowDiscGeo);

      const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0xffaa38,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const innerRingMat = new THREE.MeshBasicMaterial({
        color: 0xffe694,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glowDiscMat = new THREE.MeshBasicMaterial({
        map: flameTex,
        color: 0xff6b1a,
        transparent: true,
        opacity: 0.55,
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

      function spawnParticle(pos, kind, vel) {
        if (kind === 'ember') {
          const mat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.4 ? 0xffe27a : 0xff7b29,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          disposablesMat.push(mat);
          const m = new THREE.Mesh(emberGeo, mat);
          m.position.copy(pos);
          scene.add(m);
          temporaryObjs.push(m);
          particles.push({
            obj: m,
            mat,
            vel,
            gravity: -2.4,
            age: 0,
            life: 0.35 + Math.random() * 0.25,
            startScale: 0.8 + Math.random() * 0.7,
            endScale: 0.1
          });
          return;
        }
        const isSmoke = kind === 'smoke';
        const mat = new THREE.SpriteMaterial({
          map: isSmoke ? smokeTex : flameTex,
          color: isSmoke ? 0x553b34 : (Math.random() > 0.35 ? 0xffaa3b : 0xff5418),
          transparent: true,
          opacity: isSmoke ? 0.58 : 0.88,
          blending: isSmoke ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.copy(pos);
        const s0 = isSmoke ? (0.75 + Math.random() * 0.45) : (0.85 + Math.random() * 0.5);
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          vel,
          gravity: isSmoke ? 1.8 : 1.1,
          age: 0,
          life: isSmoke ? (0.48 + Math.random() * 0.25) : (0.28 + Math.random() * 0.18),
          startScale: s0,
          endScale: isSmoke ? s0 * 1.9 : s0 * 0.22
        });
      }

      const chargeDur = 0.28;
      const staggerGap = 0.10;
      const flyDur = 0.48;
      const tailDur = 0.55;
      const count = targetList.length;
      const midIdx = (count - 1) * 0.5;
      const hits = [];

      const orbs = targetList.map((t, idx) => {
        const raw = (30 + Math.random() * 9 + (playerState.level - 1) * 4) * lvMult;
        const dmg = Math.round(raw * scrollMult);
        hits.push({ id: t.id, damage: dmg });

        const offsetIdx = idx - midIdx;
        const startPos = sigilCenter.clone().add(new THREE.Vector3(
          0.18,
          0.22 + Math.abs(offsetIdx) * -0.18 + (idx % 2) * 0.16,
          offsetIdx * 0.85
        ));
        const endPos = t.pos.clone().add(new THREE.Vector3(0, 1.25, 0));
        const ctrlPos = startPos.clone().lerp(endPos, 0.48).add(new THREE.Vector3(
          0,
          2.25 + Math.abs(offsetIdx) * 0.55,
          offsetIdx * 1.4
        ));

        const coreMat = createCoreFireMaterial(THREE, idx * 17.3 + 1.1);
        const coronaMat = createCoronaFireMaterial(THREE, idx * 23.7 + 3.4);
        disposablesMat.push(coreMat, coronaMat);

        const group = new THREE.Group();
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
        group.add(coreMesh, coronaMesh);

        let light = null;
        if (idx < 3) {
          light = new THREE.PointLight(0xff7824, 4.5, 12);
          group.add(light);
        }

        group.position.copy(startPos);
        group.scale.setScalar(0.15);
        scene.add(group);
        temporaryObjs.push(group);

        return {
          id: t.id,
          idx,
          group,
          coreMat,
          coronaMat,
          light,
          startPos,
          ctrlPos,
          endPos,
          launchAt: chargeDur + idx * staggerGap,
          trailTimer: 0,
          impacted: false
        };
      });

      function triggerExplosion(orb) {
        const hitPos = orb.endPos;
        const groundPos = new THREE.Vector3(hitPos.x, 0.06, hitPos.z);

        const flashMat = new THREE.MeshBasicMaterial({
          color: 0xfff0b8,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const shockMat = new THREE.MeshBasicMaterial({
          color: 0xff8a2b,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const scorchMat = new THREE.MeshBasicMaterial({
          color: 0x261008,
          transparent: true,
          opacity: 0.65,
          depthWrite: false
        });
        disposablesMat.push(flashMat, shockMat, scorchMat);

        const flashMesh = new THREE.Mesh(flashGeo, flashMat);
        flashMesh.position.copy(hitPos);

        const shockMesh = new THREE.Mesh(shockGeo, shockMat);
        shockMesh.rotation.x = -Math.PI / 2;
        shockMesh.position.copy(groundPos);

        const scorchMesh = new THREE.Mesh(scorchGeo, scorchMat);
        scorchMesh.rotation.x = -Math.PI / 2;
        scorchMesh.position.set(hitPos.x, 0.04, hitPos.z);

        scene.add(scorchMesh, shockMesh, flashMesh);
        temporaryObjs.push(scorchMesh, shockMesh, flashMesh);

        explosions.push({
          flashMesh,
          flashMat,
          shockMesh,
          shockMat,
          scorchMesh,
          scorchMat,
          age: 0
        });

        for (let i = 0; i < 10; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 1.6 + Math.random() * 3.4;
          spawnParticle(
            hitPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.4)),
            i % 3 === 0 ? 'smoke' : 'flame',
            new THREE.Vector3(Math.cos(a) * spd, 2.2 + Math.random() * 4.2, Math.sin(a) * spd)
          );
        }
        for (let i = 0; i < 8; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 3.0 + Math.random() * 5.0;
          spawnParticle(
            hitPos.clone(),
            'ember',
            new THREE.Vector3(Math.cos(a) * spd, 2.8 + Math.random() * 4.5, Math.sin(a) * spd)
          );
        }

        spawnBurst?.(hitPos, 0xff6a1a, 22);
        onTargetImpact?.(orb.id);
        playFireImpactSfx(audioCtx);
      }

      const totalDur = chargeDur + Math.max(0, count - 1) * staggerGap + flyDur + tailDur;
      const tmpPos = new THREE.Vector3();
      const prevTmpPos = new THREE.Vector3();

      return new Promise((resolve) => {
        let elapsed = 0;

        ctx.registerFx((dt) => {
          elapsed += dt;

          // Update sigil fade & spin
          if (sigilGroup.parent) {
            outerRing.rotation.z += dt * 3.2;
            innerRing.rotation.z -= dt * 4.4;
            const sigilFade = elapsed < chargeDur + 0.15
              ? Math.min(1, elapsed / 0.12)
              : Math.max(0, 1 - (elapsed - (chargeDur + 0.15)) / 0.25);
            outerRingMat.opacity = 0.9 * sigilFade;
            innerRingMat.opacity = 0.88 * sigilFade;
            glowDiscMat.opacity = 0.55 * sigilFade;
            sigilGroup.scale.setScalar(0.85 + Math.min(1, elapsed / chargeDur) * 0.32);
            if (sigilFade <= 0.01) {
              scene.remove(sigilGroup);
            }
          }

          // Update orbs
          for (const orb of orbs) {
            if (orb.impacted) continue;
            orb.coreMat.uniforms.uTime.value = elapsed;
            orb.coronaMat.uniforms.uTime.value = elapsed;
            orb.group.rotation.y += dt * 4.5;
            orb.group.rotation.x += dt * 2.8;

            if (elapsed < orb.launchAt) {
              const cu = Math.min(1, elapsed / chargeDur);
              const s = 0.18 + cu * 0.82 + Math.sin(elapsed * 22 + orb.idx) * 0.06;
              orb.group.scale.setScalar(s);
              if (orb.light) orb.light.intensity = 2.5 + cu * 2.2;
              orb.trailTimer += dt;
              if (orb.trailTimer >= 0.06) {
                orb.trailTimer = 0;
                spawnParticle(
                  orb.group.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.35, -0.1, (Math.random() - 0.5) * 0.35)),
                  'ember',
                  new THREE.Vector3((Math.random() - 0.5) * 1.2, 1.8 + Math.random() * 1.4, (Math.random() - 0.5) * 1.2)
                );
              }
            } else {
              const u = Math.min(1, (elapsed - orb.launchAt) / flyDur);
              const inv = 1 - u;
              prevTmpPos.copy(orb.group.position);

              // Quadratic Bezier interpolation
              tmpPos.set(
                inv * inv * orb.startPos.x + 2 * inv * u * orb.ctrlPos.x + u * u * orb.endPos.x,
                inv * inv * orb.startPos.y + 2 * inv * u * orb.ctrlPos.y + u * u * orb.endPos.y,
                inv * inv * orb.startPos.z + 2 * inv * u * orb.ctrlPos.z + u * u * orb.endPos.z
              );
              orb.group.position.copy(tmpPos);

              const pulse = 1.0 + Math.sin(elapsed * 28 + orb.idx) * 0.09;
              orb.group.scale.set(pulse * 1.15, pulse * 0.96, pulse * 0.96);
              if (orb.light) orb.light.intensity = 4.5 + Math.sin(elapsed * 32) * 0.8;

              orb.trailTimer += dt;
              if (orb.trailTimer >= 0.022) {
                orb.trailTimer = 0;
                const backDir = prevTmpPos.clone().sub(tmpPos).normalize().multiplyScalar(2.4);
                spawnParticle(
                  tmpPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.22, (Math.random() - 0.5) * 0.22, (Math.random() - 0.5) * 0.22)),
                  'flame',
                  backDir.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.7 + Math.random() * 0.7, (Math.random() - 0.5) * 0.8))
                );
                if (Math.random() < 0.45) {
                  spawnParticle(
                    tmpPos.clone(),
                    'smoke',
                    backDir.clone().multiplyScalar(0.55).add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 1.0, (Math.random() - 0.5) * 0.6))
                  );
                }
                if (Math.random() < 0.55) {
                  spawnParticle(
                    tmpPos.clone(),
                    'ember',
                    new THREE.Vector3((Math.random() - 0.5) * 2.5, 1.2 + Math.random() * 2.0, (Math.random() - 0.5) * 2.5)
                  );
                }
              }

              if (u >= 1 && !orb.impacted) {
                orb.impacted = true;
                scene.remove(orb.group);
                triggerExplosion(orb);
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
            const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, pu);
            p.obj.scale.setScalar(Math.max(0.02, sc));
            p.mat.opacity = Math.max(0, (1 - pu) * (p.mat.blending === THREE.AdditiveBlending ? 0.9 : 0.55));
            if (pu >= 1) {
              scene.remove(p.obj);
              particles.splice(i, 1);
            }
          }

          // Update explosions
          for (let i = explosions.length - 1; i >= 0; i--) {
            const ex = explosions[i];
            ex.age += dt;
            const fu = Math.min(1, ex.age / 0.22);
            ex.flashMesh.scale.setScalar(1 + fu * 2.4);
            ex.flashMat.opacity = Math.max(0, 0.95 * (1 - fu));
            if (fu >= 1 && ex.flashMesh.parent) scene.remove(ex.flashMesh);

            const su = Math.min(1, ex.age / 0.42);
            ex.shockMesh.scale.setScalar(0.6 + su * 2.8);
            ex.shockMat.opacity = Math.max(0, 0.92 * (1 - su));
            if (su >= 1 && ex.shockMesh.parent) scene.remove(ex.shockMesh);

            const cu = Math.min(1, ex.age / 0.70);
            ex.scorchMat.opacity = Math.max(0, 0.65 * (1 - cu));
            if (cu >= 1 && ex.scorchMesh.parent) scene.remove(ex.scorchMesh);
          }

          if (elapsed >= totalDur) {
            for (const o of temporaryObjs) {
              if (o.parent) o.parent.remove(o);
            }
            for (const g of disposablesGeo) g.dispose();
            for (const m of disposablesMat) m.dispose();

            const avgDmg = hits.length
              ? Math.round(hits.reduce((acc, h) => acc + h.damage, 0) / hits.length)
              : 0;
            resolve({
              targetMode: 'all',
              hits,
              damage: hits.length === 1 ? hits[0].damage : 0,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `🔥 Blazing Fire Orbs barraged all ${hits.length} enemies${hasScroll ? ' (Scroll Boosted)' : ''} for ~${avgDmg} fiery damage each!`
                : `🔥 你召唤烈焰法阵齐射「烈焰火球」${hasScroll ? '（卷轴增幅）' : ''}，轰击全体 ${hits.length} 名敌人，每名受到约 ${avgDmg} 点爆裂火伤！`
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
