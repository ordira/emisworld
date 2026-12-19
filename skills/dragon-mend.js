(function (global) {
  'use strict';

  let cachedGlowTex = null;
  let cachedRuneTex = null;

  function getDragonGlowTex(THREE) {
    if (cachedGlowTex) return cachedGlowTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 240, 1.0)');
    g.addColorStop(0.28, 'rgba(130, 255, 195, 0.92)');
    g.addColorStop(0.62, 'rgba(255, 215, 105, 0.45)');
    g.addColorStop(1.0, 'rgba(24, 110, 72, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    cachedGlowTex = new THREE.CanvasTexture(c);
    cachedGlowTex.colorSpace = THREE.SRGBColorSpace;
    return cachedGlowTex;
  }

  function getDragonRuneTex(THREE) {
    if (cachedRuneTex) return cachedRuneTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const bg = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    bg.addColorStop(0.0, 'rgba(240, 255, 228, 0.85)');
    bg.addColorStop(0.48, 'rgba(105, 245, 185, 0.36)');
    bg.addColorStop(0.84, 'rgba(255, 214, 96, 0.22)');
    bg.addColorStop(1.0, 'rgba(20, 90, 60, 0.0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(128, 128);
    ctx.strokeStyle = 'rgba(255, 232, 148, 0.92)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(110, 255, 190, 0.95)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 104, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 6);
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(14, -92);
      ctx.lineTo(0, -104);
      ctx.lineTo(-14, -92);
      ctx.closePath();
      ctx.fillStyle = 'rgba(155, 255, 205, 0.32)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    cachedRuneTex = new THREE.CanvasTexture(c);
    cachedRuneTex.colorSpace = THREE.SRGBColorSpace;
    return cachedRuneTex;
  }

  function playDragonMendSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const chord = [392.0, 523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.01, now + idx * 0.065);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.13 : 0.095, now + idx * 0.065 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.46);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.48);
      });
    } catch (_) {}
  }

  const skill = {
    id: 'dragon-mend',
    name: '龙息愈合',
    nameEn: 'Dragonbreath Mend',
    icon: '💚',
    mpCost: 20,
    cooldownSec: 8,
    type: 'heal',
    targetMode: 'party',
    order: 5.5,
    requiresUnlock: true,
    unlockBossId: 'boss_dragon_master',
    unlockSource: '驯龙大师世界 · 苍穹古龙',
    unlockSourceEn: 'Dragon Masters World · Grand Dragon Overlord',
    desc: '苍穹古龙秘技（消耗 20 MP）：引动青金龙息覆盖全队，为自己与全体队友恢复最大气血比例生命值（1级 16%，升至 7级达 40%，升级同时缩短冷却）。',
    descEn: 'Ancient Wyrm Mastery (20 MP): Sweeps emerald-gold dragonbreath across the entire party, healing yourself and all allies for a % of Max HP (16% at Lv.1, 40% at Lv.7; upgrades reduce cooldown).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(4, Math.round((this.cooldownSec - (lv - 1) * 0.8) * 10) / 10);
    },

    getHealPct(playerState) {
      const lv = Math.max(1, Number(playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1);
      return Math.min(0.60, Math.round((0.16 + (lv - 1) * 0.04) * 100) / 100);
    },

    getHealAmount(playerState, targetMaxHpOpt) {
      const equipMod = global.GHIBLI_EQUIP;
      const effectiveMaxHp = Number.isFinite(Number(targetMaxHpOpt)) && Number(targetMaxHpOpt) > 0
        ? Number(targetMaxHpOpt)
        : ((equipMod && typeof equipMod.computeStats === 'function')
          ? equipMod.computeStats(playerState).effectiveMaxHp
          : ((playerState && playerState.maxHp) || 100));
      const pct = this.getHealPct(playerState);
      return Math.max(35, Math.round(effectiveMaxHp * pct));
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      const pctInt = Math.round(this.getHealPct(ctx.playerState) * 100);
      if (!ctx.playerState || ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 20 MP)' : '灵力不足（需要 20 MP）',
          badge: isEn ? 'MP 20 · Party Heal' : 'MP 20 · 群疗'
        };
      }
      return {
        ok: true,
        badge: isEn ? `MP 20 · Party ${pctInt}% · ${cd}s` : `MP 20 · 群疗 ${pctInt}% · ${cd}秒`
      };
    },

    execute(ctx) {
      const { THREE, scene, playerPos, allyPositions, store, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      const curSt = store.getState();
      const equipMod = global.GHIBLI_EQUIP;
      const effectiveMaxHp = (equipMod && typeof equipMod.computeStats === 'function')
        ? equipMod.computeStats(curSt).effectiveMaxHp
        : (curSt.maxHp || 100);
      const healPct = this.getHealPct(curSt);
      const pctInt = Math.round(healPct * 100);
      const rawHeal = this.getHealAmount(curSt, effectiveMaxHp);
      const prevHp = curSt.hp;
      store.setHpMp(Math.min(effectiveMaxHp, curSt.hp + rawHeal), curSt.mp);
      const actualGain = Math.max(0, store.getState().hp - prevHp);

      playDragonMendSfx(audioCtx);

      if (!THREE || !scene || typeof ctx.registerFx !== 'function') {
        return Promise.resolve({
          damage: 0,
          heal: actualGain,
          partyHealPct: healPct,
          mpRestore: 0,
          log: isEn
            ? `💚 Dragonbreath Mend healed the party (${pctInt}% Max HP, +${actualGain} HP to you)!`
            : `💚 施展「龙息愈合」群体疗愈（全队 ${pctInt}% 气血，自身恢复 ${actualGain} 点）！`
        });
      }

      const pPos = playerPos ? playerPos.clone() : new THREE.Vector3(-5.6, 0, 0.2);
      const glowTex = getDragonGlowTex(THREE);
      const runeTex = getDragonRuneTex(THREE);

      const disposablesGeo = [];
      const disposablesMat = [];
      const temporaryObjs = [];
      const particles = [];

      const runeGeo = new THREE.CircleGeometry(2.15, 36);
      const runeMat = new THREE.MeshBasicMaterial({
        map: runeTex,
        color: 0xb8ffd8,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesGeo.push(runeGeo);
      disposablesMat.push(runeMat);
      const runeMesh = new THREE.Mesh(runeGeo, runeMat);
      runeMesh.rotation.x = -Math.PI / 2;
      runeMesh.position.set(pPos.x, 0.06, pPos.z);
      scene.add(runeMesh);
      temporaryObjs.push(runeMesh);

      const allyRunes = [];
      const rawAllies = Array.isArray(allyPositions) ? allyPositions : [];
      rawAllies.forEach((entry) => {
        const ap = (entry && entry.pos) ? entry.pos : entry;
        if (!ap || !Number.isFinite(ap.x) || !Number.isFinite(ap.z)) return;
        const aMesh = new THREE.Mesh(runeGeo, runeMat);
        aMesh.rotation.x = -Math.PI / 2;
        aMesh.position.set(ap.x, 0.06, ap.z);
        scene.add(aMesh);
        temporaryObjs.push(aMesh);
        allyRunes.push(aMesh);
        spawnBurst?.(new THREE.Vector3(ap.x, (ap.y || 0) + 1.15, ap.z), 0x6dffb8, 14);
      });

      const spiralRings = [];
      for (let i = 0; i < 2; i++) {
        const ringGeo = new THREE.TorusGeometry(1.15 - i * 0.18, 0.065, 8, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: i === 0 ? 0x5ef5a8 : 0xffd76a,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesGeo.push(ringGeo);
        disposablesMat.push(ringMat);
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2 + (i === 0 ? 0.16 : -0.16);
        ringMesh.position.set(pPos.x, 0.25 + i * 0.25, pPos.z);
        scene.add(ringMesh);
        temporaryObjs.push(ringMesh);
        spiralRings.push({ mesh: ringMesh, mat: ringMat, delay: i * 0.14 });
      }

      const auraGeo = new THREE.CylinderGeometry(0.95, 1.25, 2.8, 24, 1, true);
      const auraMat = new THREE.MeshBasicMaterial({
        color: 0x6dffb8,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposablesGeo.push(auraGeo);
      disposablesMat.push(auraMat);
      const auraMesh = new THREE.Mesh(auraGeo, auraMat);
      auraMesh.position.set(pPos.x, 1.4, pPos.z);
      scene.add(auraMesh);
      temporaryObjs.push(auraMesh);

      const healLight = new THREE.PointLight(0x78ffba, 3.6, 8);
      healLight.position.set(pPos.x, 1.5, pPos.z);
      scene.add(healLight);
      temporaryObjs.push(healLight);

      function spawnMote(isGold) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.5 + Math.random() * 0.85;
        const mat = new THREE.SpriteMaterial({
          map: glowTex,
          color: isGold ? 0xffe07d : 0x7effbf,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        disposablesMat.push(mat);
        const sp = new THREE.Sprite(mat);
        sp.position.set(pPos.x + Math.cos(a) * r, 0.2 + Math.random() * 0.45, pPos.z + Math.sin(a) * r);
        const s0 = 0.34 + Math.random() * 0.28;
        sp.scale.setScalar(s0);
        scene.add(sp);
        temporaryObjs.push(sp);
        particles.push({
          obj: sp,
          mat,
          angle: a,
          radius: r,
          angSpeed: 3.1 * (isGold ? -1 : 1),
          vy: 2.1 + Math.random() * 1.6,
          age: 0,
          life: 0.5 + Math.random() * 0.25,
          startScale: s0,
          endScale: s0 * 0.32
        });
      }

      for (let i = 0; i < 12; i++) {
        spawnMote(i % 2 === 1);
      }
      spawnBurst?.(pPos.clone().add(new THREE.Vector3(0, 1.15, 0)), 0x6dffb8, 20);

      const totalDur = 0.95;
      let moteTimer = 0;

      return new Promise((resolve) => {
        let elapsed = 0;
        ctx.registerFx((dt) => {
          elapsed += dt;
          const env = elapsed < 0.18
            ? Math.min(1, elapsed / 0.16)
            : (elapsed < 0.66 ? 1.0 : Math.max(0, 1 - (elapsed - 0.66) / 0.29));

          runeMesh.rotation.z += dt * 1.9;
          runeMesh.scale.setScalar(0.55 + Math.min(1, elapsed / 0.2) * 0.55);
          runeMat.opacity = 0.88 * env;
          allyRunes.forEach((aMesh) => {
            aMesh.rotation.z += dt * 1.9;
            aMesh.scale.setScalar(0.48 + Math.min(1, elapsed / 0.2) * 0.44);
          });

          auraMesh.rotation.y += dt * 2.6;
          auraMesh.scale.set(0.85 + env * 0.22, 0.3 + Math.min(1, elapsed / 0.22) * 0.72, 0.85 + env * 0.22);
          auraMat.opacity = 0.34 * env;
          healLight.intensity = 3.8 * env;

          spiralRings.forEach((sr, idx) => {
            const lt = Math.max(0, elapsed - sr.delay);
            const u = Math.min(1, lt / 0.72);
            sr.mesh.position.y = 0.25 + u * 2.8;
            sr.mesh.rotation.z += dt * (idx === 0 ? 3.5 : -3.5);
            sr.mesh.scale.setScalar(0.85 + Math.sin(u * Math.PI) * 0.32);
            sr.mat.opacity = lt <= 0 ? 0 : Math.max(0, 0.9 * (1 - u));
          });

          moteTimer += dt;
          if (moteTimer >= 0.045 && elapsed < 0.72) {
            moteTimer = 0;
            spawnMote(Math.random() > 0.5);
          }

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

            resolve({
              damage: 0,
              heal: actualGain,
              partyHealPct: healPct,
              mpRestore: 0,
              log: isEn
                ? `💚 Dragonbreath Mend healed the party (${pctInt}% Max HP, +${actualGain} HP to you)!`
                : `💚 你施展「龙息愈合」群体疗愈（全队 ${pctInt}% 气血，自身恢复 ${actualGain} 点）！`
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
