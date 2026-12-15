(function (global) {
  'use strict';

  let cachedDewGlowTex = null;
  let cachedPetalTex = null;
  let cachedLotusMandalaTex = null;
  let cachedNoiseBuffer = null;

  function getDewGlowTex(THREE) {
    if (cachedDewGlowTex) return cachedDewGlowTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 245, 1.0)');
    g.addColorStop(0.28, 'rgba(175, 255, 200, 0.92)');
    g.addColorStop(0.62, 'rgba(85, 225, 145, 0.44)');
    g.addColorStop(1.0, 'rgba(30, 120, 75, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedDewGlowTex = new THREE.CanvasTexture(c);
    cachedDewGlowTex.colorSpace = THREE.SRGBColorSpace;
    return cachedDewGlowTex;
  }

  function getPetalTex(THREE) {
    if (cachedPetalTex) return cachedPetalTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.quadraticCurveTo(34, -14, 0, 48);
    ctx.quadraticCurveTo(-34, -14, 0, -48);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -48, 0, 48);
    g.addColorStop(0.0, 'rgba(255, 255, 245, 1.0)');
    g.addColorStop(0.55, 'rgba(210, 255, 224, 0.92)');
    g.addColorStop(1.0, 'rgba(120, 230, 165, 0.55)');
    ctx.shadowColor = 'rgba(180, 255, 210, 0.9)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    cachedPetalTex = new THREE.CanvasTexture(c);
    cachedPetalTex.colorSpace = THREE.SRGBColorSpace;
    return cachedPetalTex;
  }

  function getLotusMandalaTex(THREE) {
    if (cachedLotusMandalaTex) return cachedLotusMandalaTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const bg = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
    bg.addColorStop(0.0, 'rgba(245, 255, 235, 0.9)');
    bg.addColorStop(0.45, 'rgba(140, 248, 175, 0.45)');
    bg.addColorStop(0.85, 'rgba(80, 210, 140, 0.16)');
    bg.addColorStop(1.0, 'rgba(30, 120, 75, 0.0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(128, 128);
    ctx.strokeStyle = 'rgba(235, 255, 225, 0.88)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(155, 255, 195, 0.95)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 106, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 8);
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(22, -64, 0, -106);
      ctx.quadraticCurveTo(-22, -64, 0, -24);
      ctx.fillStyle = 'rgba(220, 255, 235, 0.25)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    cachedLotusMandalaTex = new THREE.CanvasTexture(c);
    cachedLotusMandalaTex.colorSpace = THREE.SRGBColorSpace;
    return cachedLotusMandalaTex;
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

  function playHealCastSfx(audioCtx, isImmortal) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const notes = isImmortal
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.01, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.07 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.42);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.44);
      });

      const breeze = audioCtx.createBufferSource();
      breeze.buffer = getNoiseBuffer(audioCtx);
      const hp = audioCtx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.Q.setValueAtTime(2.5, now);
      hp.frequency.setValueAtTime(1600, now);
      hp.frequency.exponentialRampToValueAtTime(2800, now + 0.45);
      const bGain = audioCtx.createGain();
      bGain.gain.setValueAtTime(0.005, now);
      bGain.gain.linearRampToValueAtTime(0.06, now + 0.16);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      breeze.connect(hp);
      hp.connect(bGain);
      bGain.connect(audioCtx.destination);
      breeze.start(now);
      breeze.stop(now + 0.58);
    } catch (_) {}
  }

  function playPurifyChimeSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      [1174.66, 1567.98].forEach((freq, idx) => {
        const bell = audioCtx.createOscillator();
        const bGain = audioCtx.createGain();
        bell.type = 'triangle';
        bell.frequency.setValueAtTime(freq, now + idx * 0.04);
        bGain.gain.setValueAtTime(0.09, now + idx * 0.04);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.45);
        bell.connect(bGain);
        bGain.connect(audioCtx.destination);
        bell.start(now + idx * 0.04);
        bell.stop(now + idx * 0.04 + 0.48);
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

  function createSanctuaryPillarMaterial(THREE, isImmortal) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uImmortal: { value: isImmortal ? 1.0 : 0.0 },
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
          float n = fbm(position * 1.15 + vec3(0.0, -uTime * 2.6, uTime * 0.8));
          vNoise = n;
          vec3 displaced = position + normal * ((n - 0.45) * 0.18);
          vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uImmortal;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying float vNoise;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.4);
          float ribbon = 0.5 + 0.5 * sin(vUv.x * 6.2831853 * 3.0 + vUv.y * 12.0 - uTime * 7.5);
          float vFade = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));
          float glow = smoothstep(0.26, 0.88, vNoise * 0.72 + ribbon * 0.35 + rim * 0.25);

          vec3 cEmerald = vec3(0.42, 1.45, 0.72);
          vec3 cGold = vec3(1.50, 1.45, 0.70);
          vec3 cSakura = vec3(1.80, 0.78, 1.45);
          vec3 cCyan = vec3(0.60, 1.70, 1.85);

          vec3 cA = mix(cEmerald, cSakura, uImmortal);
          vec3 cB = mix(cGold, cCyan, uImmortal);
          vec3 col = mix(cA, cB, clamp(ribbon * 0.65 + rim * 0.35, 0.0, 1.0));
          float alpha = clamp(glow * vFade * (0.34 + rim * 0.46) * uOpacity, 0.0, 0.78);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const FALLBACK_HERB_ORDER = [
    { id: 'herb_immortal_blossom', tier: 11, icon: '🌺', cleanses: ['slow', 'root', 'stun', 'silence'], cleanseAll: true, speedBoostPct: 20, speedBoostSec: 30, hpRestore: 720, mpRestore: 420 },
    { id: 'herb_cloud_lotus', tier: 10, icon: '🪷', cleanses: ['stun', 'silence'], hpRestore: 480, mpRestore: 280 },
    { id: 'herb_prism_dew', tier: 9, icon: '🌈', cleanses: ['root', 'silence'], hpRestore: 380, mpRestore: 225 },
    { id: 'herb_magma_flower', tier: 8, icon: '🥀', cleanses: ['slow', 'root'], hpRestore: 310, mpRestore: 180 },
    { id: 'herb_giza_lotus', tier: 7, icon: '🏜️', cleanses: ['stun'], hpRestore: 250, mpRestore: 145 },
    { id: 'herb_cyber_cell', tier: 6, icon: '🧪', cleanses: ['root'], hpRestore: 200, mpRestore: 115 },
    { id: 'herb_bianhe_tea', tier: 5, icon: '🍵', cleanses: ['slow'], hpRestore: 160, mpRestore: 90 },
    { id: 'herb_star_sunflower', tier: 4, icon: '🌻', cleanses: [], hpRestore: 125, mpRestore: 70 },
    { id: 'herb_dragon_grass', tier: 3, icon: '🐉', cleanses: [], hpRestore: 95, mpRestore: 50 },
    { id: 'herb_peach_dew', tier: 2, icon: '🍑', cleanses: [], hpRestore: 72, mpRestore: 36 },
    { id: 'herb_bell', tier: 1, icon: '🌺', cleanses: [], hpRestore: 52, mpRestore: 24 },
    { id: 'herb_heal', tier: 1, icon: '🌿', cleanses: [], hpRestore: 38, mpRestore: 0 },
    { id: 'herb_mint', tier: 1, icon: '🍃', cleanses: [], hpRestore: 0, mpRestore: 28 }
  ];

  function getAllHerbItems() {
    const items = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS;
    if (!items) return FALLBACK_HERB_ORDER.slice();
    const list = Object.values(items).filter((it) => (
      it && it.usable !== false && (it.category === 'herb' || String(it.id || '').startsWith('herb_'))
    ));
    if (!list.length) return FALLBACK_HERB_ORDER.slice();
    return list.sort((a, b) => {
      const td = (Number(b.tier) || 1) - (Number(a.tier) || 1);
      if (td !== 0) return td;
      const potB = (Number(b.hpRestore) || 0) + (Number(b.mpRestore) || 0);
      const potA = (Number(a.hpRestore) || 0) + (Number(a.mpRestore) || 0);
      if (potB !== potA) return potB - potA;
      return String(a.id).localeCompare(String(b.id));
    });
  }

  function getHerbCleanses(item) {
    if (!item) return [];
    if (item.cleanseAll) return ['slow', 'root', 'stun', 'silence'];
    return Array.isArray(item.cleanses) ? item.cleanses : [];
  }

  function herbCanCleanse(item, debuffId) {
    if (!item || !debuffId) return false;
    if (item.cleanseAll) return true;
    return Array.isArray(item.cleanses) && item.cleanses.includes(debuffId);
  }

  function getTotalHerbs(inv) {
    if (!inv) return 0;
    return getAllHerbItems().reduce((sum, it) => sum + Math.max(0, Number(inv[it.id]) || 0), 0);
  }

  function canCleanseDebuff(inv, debuffId) {
    if (!inv || !debuffId) return false;
    return getAllHerbItems().some((it) => (inv[it.id] || 0) > 0 && herbCanCleanse(it, debuffId));
  }

  function hasHpRestoreHerb(inv) {
    if (!inv) return false;
    return getAllHerbItems().some((it) => (inv[it.id] || 0) > 0 && (Number(it.hpRestore) || 0) > 0);
  }

  /**
   * Smart battle herb selector:
   * 1) If player has active debuffs, scan owned herbs from highest tier down for one that cleanses ALL active debuffs.
   * 2) Otherwise scan from highest tier down for one that cleanses AT LEAST ONE active debuff (sorted by tier descending, then match count).
   * 3) If no active debuff (or no matching cleanse herb is owned), pick the highest-tier owned herb overall.
   */
  function pickBestHerb(inv, activeDebuffs) {
    if (!inv) return null;
    const owned = getAllHerbItems().filter((it) => (inv[it.id] || 0) > 0);
    if (!owned.length) return null;

    const active = Object.keys(activeDebuffs || {}).filter((k) => Number(activeDebuffs[k]) > 0);
    if (active.length > 0) {
      const fullMatch = owned.find((it) => active.every((d) => herbCanCleanse(it, d)));
      if (fullMatch) return fullMatch.id;

      let bestPartial = null;
      let bestMatchCount = 0;
      for (const it of owned) {
        const matchCount = active.filter((d) => herbCanCleanse(it, d)).length;
        if (matchCount > 0) {
          // Highest tier comes first in `owned`; prefer highest tier matching any active debuff,
          // breaking ties within the same tier by more matched debuffs.
          if (!bestPartial || (Number(it.tier) || 1) > (Number(bestPartial.tier) || 1)
            || ((Number(it.tier) || 1) === (Number(bestPartial.tier) || 1) && matchCount > bestMatchCount)) {
            bestPartial = it;
            bestMatchCount = matchCount;
          }
          if ((Number(it.tier) || 1) > (Number(bestPartial.tier) || 1)) break;
        }
      }
      if (bestPartial) return bestPartial.id;
    }

    return owned[0].id;
  }

  const skill = {
    id: 'herb-heal',
    name: '草药治愈',
    nameEn: 'Herb Heal',
    icon: '🌿',
    mpCost: 0,
    cooldownSec: 0,
    type: 'heal',
    targetMode: 'self',
    order: 5,
    desc: '自动从高到低匹配当前负面抗性草药（T5-T7解1种、T8-T10解2种、T11永生花解全状态并加速+20%），恢复大量气血与灵力',
    descEn: 'Auto-picks highest-tier herb matching active debuffs (T5-T7 cure 1, T8-T10 cure 2, T11 cures ALL & +20% SPD) while restoring HP/MP.',
    pickBestHerb,
    getTotalHerbs,
    canCleanseDebuff,
    hasHpRestoreHerb,

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const inv = (ctx.playerState && ctx.playerState.inventory) || {};
      const allHerbs = getAllHerbItems();
      const total = allHerbs.reduce((sum, it) => sum + Math.max(0, Number(inv[it.id]) || 0), 0);
      if (total <= 0) {
        return {
          ok: false,
          reason: isEn ? 'No herbs in backpack (forage or brew)' : '背包中没有草药（可采摘或炼制）',
          badge: isEn ? 'Herbs ×0' : '草药 ×0'
        };
      }
      const chosenId = pickBestHerb(inv, ctx.activeDebuffs);
      const chosen = allHerbs.find((it) => it.id === chosenId) || allHerbs[0];
      const active = Object.keys(ctx.activeDebuffs || {}).filter((k) => Number(ctx.activeDebuffs[k]) > 0);
      const matched = active.some((d) => herbCanCleanse(chosen, d));
      const tierTxt = chosen && chosen.tier ? `T${chosen.tier}` : '';
      return {
        ok: true,
        chosenHerbId: chosenId,
        badge: matched
          ? `${chosen.icon} ${isEn ? 'Cure' : '解控'}${tierTxt} · ×${total}`
          : `${chosen ? chosen.icon : '🌿'} ${tierTxt || (isEn ? 'Herbs' : '草药')} ×${total}`
      };
    },

    execute(ctx, options = {}) {
      const { THREE, scene, playerPos, playerState, store, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      const herbId = options.herbId || pickBestHerb(playerState.inventory, ctx.activeDebuffs || options.activeDebuffs);
      const res = store.useItem(herbId);
      if (!res.ok) {
        return Promise.resolve({
          damage: 0,
          heal: 0,
          mpRestore: 0,
          cancelled: true,
          log: isEn ? '⚠️ No usable herbs in backpack!' : '⚠️ 背包里暂无可用草药！'
        });
      }

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const empSummary = store.getEmpathySummary ? store.getEmpathySummary() : { herbBonusPct: 0 };
      const empMult = 1 + (empSummary.herbBonusPct || 0) / 100;
      let totalHpGain = res.hpGain;
      let totalMpGain = res.mpGain;
      const skFactor = skLv > 1 ? (skLv - 1) * 0.18 : 0;
      const bonusHp = res.item.hpRestore ? Math.round(res.item.hpRestore * ((1 + skFactor) * empMult - 1)) : 0;
      const bonusMp = res.item.mpRestore ? Math.round(res.item.mpRestore * ((1 + skFactor) * empMult - 1)) : 0;
      if (bonusHp > 0 || bonusMp > 0) {
        const curSt = store.getState();
        const prevHp = curSt.hp;
        const prevMp = curSt.mp;
        store.setHpMp(curSt.hp + bonusHp, curSt.mp + bonusMp);
        const afterSt = store.getState();
        totalHpGain += Math.max(0, afterSt.hp - prevHp);
        totalMpGain += Math.max(0, afterSt.mp - prevMp);
      }

      const isImmortal = Boolean(res.item.cleanseAll || res.item.speedBoostPct);
      const cleansesDebuffs = getHerbCleanses(res.item);
      const speedBoostPct = Number(res.item.speedBoostPct) || 0;
      const speedBoostSec = Number(res.item.speedBoostSec) || 0;

      const fxColor = isImmortal ? 0xff9fe5 : 0x8cf59a;
      const accentColor = isImmortal ? 0x67e8f9 : 0xfff09e;
      playHealCastSfx(audioCtx, isImmortal);

      const pPos = playerPos ? playerPos.clone() : new THREE.Vector3(-5.6, 0, 0.2);
      const dewTex = getDewGlowTex(THREE);
      const petalTex = getPetalTex(THREE);
      const lotusTex = getLotusMandalaTex(THREE);

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];

      // Stage A: Sacred Botanical Lotus Mandala & Dual Rune Rings beneath player
      const mandalaGroup = new THREE.Group();
      mandalaGroup.position.set(pPos.x, 0.06, pPos.z);

      const lotusGeo = new THREE.CircleGeometry(2.05, 36);
      const ring1Geo = new THREE.RingGeometry(1.45, 1.68, 36);
      const ring2Geo = new THREE.RingGeometry(0.95, 1.12, 8);
      disposablesGeo.push(lotusGeo, ring1Geo, ring2Geo);

      const lotusMat = new THREE.MeshBasicMaterial({
        map: lotusTex,
        color: isImmortal ? 0xffb3ee : 0x9cf7b2,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ring1Mat = new THREE.MeshBasicMaterial({
        color: fxColor,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ring2Mat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesMat.push(lotusMat, ring1Mat, ring2Mat);

      const lotusMesh = new THREE.Mesh(lotusGeo, lotusMat);
      const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
      const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
      lotusMesh.rotation.x = -Math.PI / 2;
      ring1Mesh.rotation.x = -Math.PI / 2;
      ring2Mesh.rotation.x = -Math.PI / 2;
      mandalaGroup.add(lotusMesh, ring1Mesh, ring2Mesh);
      scene.add(mandalaGroup);
      temporaryObjs.push(mandalaGroup);

      // Stage B: Shader Sanctuary Pillar + 2 Ascending Rings + 2 Helical Vine/Light Ribbons
      const pillarGeo = new THREE.CylinderGeometry(1.38, 1.18, 4.3, 32, 14, true);
      disposablesGeo.push(pillarGeo);
      const pillarMat = createSanctuaryPillarMaterial(THREE, isImmortal);
      disposablesMat.push(pillarMat);
      const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pillarMesh.position.set(pPos.x, 2.2, pPos.z);
      scene.add(pillarMesh);
      temporaryObjs.push(pillarMesh);

      const sweepRings = [];
      const sweepGeo = new THREE.TorusGeometry(1.22, 0.075, 10, 32);
      disposablesGeo.push(sweepGeo);
      for (let r = 0; r < 2; r++) {
        const sMat = new THREE.MeshBasicMaterial({
          color: r === 0 ? fxColor : accentColor,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(sMat);
        const sMesh = new THREE.Mesh(sweepGeo, sMat);
        sMesh.rotation.x = Math.PI / 2;
        sMesh.position.set(pPos.x, 0.2, pPos.z);
        scene.add(sMesh);
        temporaryObjs.push(sMesh);
        sweepRings.push({ mesh: sMesh, mat: sMat, delay: r * 0.22 });
      }

      const vineGroup = new THREE.Group();
      vineGroup.position.set(pPos.x, 0.05, pPos.z);
      const vineMats = [];
      for (let v = 0; v < 2; v++) {
        const pts = [];
        const baseA = v * Math.PI;
        for (let s = 0; s <= 20; s++) {
          const frac = s / 20;
          const ang = baseA + frac * Math.PI * 2.8;
          const rad = 1.25 - frac * 0.22;
          pts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.1 + frac * 3.6, Math.sin(ang) * rad));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const vGeo = new THREE.TubeGeometry(curve, 28, 0.055, 6, false);
        const vMat = new THREE.MeshBasicMaterial({
          color: v === 0 ? fxColor : accentColor,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(vGeo);
        disposablesMat.push(vMat);
        vineMats.push(vMat);
        vineGroup.add(new THREE.Mesh(vGeo, vMat));
      }
      const healLight = new THREE.PointLight(fxColor, 4.2, 12);
      healLight.position.set(0, 1.8, 0);
      vineGroup.add(healLight);
      scene.add(vineGroup);
      temporaryObjs.push(vineGroup);

      // Stage C: Purifying Shockwave & Crown Blossom Flash
      const purifyTriggered = cleansesDebuffs.length > 0 || isImmortal || speedBoostPct > 0;
      let purifyRing = null;
      let purifyMat = null;
      if (purifyTriggered) {
        const pGeo = new THREE.RingGeometry(0.55, 1.05, 36);
        purifyMat = new THREE.MeshBasicMaterial({
          color: isImmortal ? 0x67e8f9 : 0xffe680,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(pGeo);
        disposablesMat.push(purifyMat);
        purifyRing = new THREE.Mesh(pGeo, purifyMat);
        purifyRing.rotation.x = -Math.PI / 2;
        purifyRing.position.set(pPos.x, 0.14, pPos.z);
        purifyRing.visible = false;
        scene.add(purifyRing);
        temporaryObjs.push(purifyRing);
      }

      const crownGeo = new THREE.SphereGeometry(0.65, 14, 10);
      const crownMat = new THREE.MeshBasicMaterial({
        color: isImmortal ? 0xffc8f2 : 0xdcffdf,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesGeo.push(crownGeo);
      disposablesMat.push(crownMat);
      const crownMesh = new THREE.Mesh(crownGeo, crownMat);
      crownMesh.position.set(pPos.x, 2.75, pPos.z);
      scene.add(crownMesh);
      temporaryObjs.push(crownMesh);

      function spawnHealParticle(isPetal) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.55 + Math.random() * 0.85;
        const mat = new THREE.SpriteMaterial({
          map: isPetal ? petalTex : dewTex,
          color: isPetal ? (isImmortal ? 0xffaae8 : 0x9cf7aa) : (Math.random() > 0.4 ? accentColor : fxColor),
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.set(pPos.x + Math.cos(a) * r, 0.18 + Math.random() * 0.5, pPos.z + Math.sin(a) * r);
        const s0 = isPetal ? (0.34 + Math.random() * 0.24) : (0.38 + Math.random() * 0.30);
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          angle: a,
          radius: r,
          angSpeed: (isPetal ? 2.4 : 3.2) * (Math.random() > 0.2 ? 1 : -1),
          vy: 1.9 + Math.random() * 1.8,
          age: 0,
          life: 0.52 + Math.random() * 0.28,
          startScale: s0,
          endScale: s0 * 0.35
        });
      }

      // Seed initial motes
      for (let i = 0; i < 12; i++) {
        spawnHealParticle(i % 2 === 0);
      }

      spawnBurst?.(pPos.clone().add(new THREE.Vector3(0, 1.1, 0)), fxColor, isImmortal ? 26 : 18);

      const totalDur = 1.05;
      let particleTimer = 0;
      let purifyFired = false;

      return new Promise((resolve) => {
        let elapsed = 0;
        const i18n = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
        const itemName = i18n ? i18n.pick(res.item, 'name', ctx.lang) : res.item.name;

        ctx.registerFx((dt) => {
          elapsed += dt;

          // Stage A: Lotus mandala
          lotusMesh.rotation.z += dt * 1.4;
          ring1Mesh.rotation.z += dt * 2.4;
          ring2Mesh.rotation.z -= dt * 3.1;
          const mEnv = elapsed < 0.20
            ? Math.min(1, elapsed / 0.14)
            : (elapsed < 0.72 ? 1.0 : Math.max(0, 1 - (elapsed - 0.72) / 0.32));
          mandalaGroup.scale.setScalar(0.5 + Math.min(1, elapsed / 0.22) * 0.62);
          lotusMat.opacity = 0.85 * mEnv;
          ring1Mat.opacity = 0.9 * mEnv;
          ring2Mat.opacity = 0.88 * mEnv;

          // Stage B: Sanctuary pillar & ascending rings & vines
          const pEnv = elapsed < 0.18
            ? Math.min(1, elapsed / 0.16)
            : (elapsed < 0.74 ? 1.0 : Math.max(0, 1 - (elapsed - 0.74) / 0.30));
          pillarMat.uniforms.uTime.value = elapsed;
          pillarMat.uniforms.uOpacity.value = pEnv;
          pillarMesh.scale.set(0.85 + pEnv * 0.18, 0.25 + Math.min(1, elapsed / 0.24) * 0.75, 0.85 + pEnv * 0.18);

          vineGroup.rotation.y += dt * 3.4;
          vineMats.forEach((vm) => { vm.opacity = 0.88 * pEnv; });
          healLight.intensity = (4.2 + Math.sin(elapsed * 14) * 0.9) * pEnv;

          sweepRings.forEach((sr) => {
            const localT = Math.max(0, elapsed - sr.delay);
            const su = Math.min(1, localT / 0.68);
            sr.mesh.position.y = 0.2 + su * 3.2;
            sr.mesh.scale.setScalar(0.85 + Math.sin(su * Math.PI) * 0.35);
            sr.mat.opacity = localT <= 0 ? 0 : Math.max(0, 0.9 * (1 - su));
          });

          particleTimer += dt;
          if (particleTimer >= 0.042 && elapsed < 0.78) {
            particleTimer = 0;
            spawnHealParticle(Math.random() > 0.42);
          }

          // Stage C: Purifying shockwave & crown blossom
          if (purifyTriggered && !purifyFired && elapsed >= 0.36) {
            purifyFired = true;
            purifyRing.visible = true;
            playPurifyChimeSfx(audioCtx);
          }
          if (purifyFired && purifyRing) {
            const pu = Math.min(1, (elapsed - 0.36) / 0.48);
            purifyRing.scale.setScalar(0.85 + pu * 3.4);
            purifyMat.opacity = Math.max(0, 0.95 * (1 - pu));
          }

          if (elapsed >= 0.34) {
            const cu = Math.min(1, (elapsed - 0.34) / 0.42);
            crownMesh.scale.setScalar(0.65 + cu * 2.1);
            crownMat.opacity = Math.max(0, Math.sin(cu * Math.PI) * 0.75);
          }

          // Update spiraling particles
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.age += dt;
            const pu = Math.min(1, p.age / p.life);
            p.angle += p.angSpeed * dt;
            p.obj.position.x = pPos.x + Math.cos(p.angle) * (p.radius * (1 - pu * 0.25));
            p.obj.position.z = pPos.z + Math.sin(p.angle) * (p.radius * (1 - pu * 0.25));
            p.obj.position.y += p.vy * dt;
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

            const parts = [];
            if (totalHpGain > 0) parts.push(isEn ? `restored ${totalHpGain} HP` : `恢复 ${totalHpGain} 气血`);
            if (totalMpGain > 0) parts.push(isEn ? `restored ${totalMpGain} MP` : `恢复 ${totalMpGain} 灵力`);
            if (parts.length === 0) parts.push(isEn ? 'already at full health' : '状态已满');
            resolve({
              damage: 0,
              heal: totalHpGain,
              mpRestore: totalMpGain,
              cleanseAll: Boolean(res.item.cleanseAll),
              cleansesDebuffs,
              speedBoostPct,
              speedBoostSec,
              usedItem: res.item,
              log: isEn
                ? `${res.item.icon || '🌿'} Used ${itemName}: ${parts.join(', ')}!`
                : `${res.item.icon || '🌿'} 你使用了「${itemName}」，${parts.join('、')}！`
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
