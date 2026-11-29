(function (global) {
  'use strict';

  function playStarfallSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1020, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.28);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.36);

      const boom = audioCtx.createOscillator();
      const bGain = audioCtx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(150, now + 0.22);
      boom.frequency.exponentialRampToValueAtTime(42, now + 0.56);
      bGain.gain.setValueAtTime(0.001, now);
      bGain.gain.setValueAtTime(0.22, now + 0.22);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      boom.connect(bGain);
      bGain.connect(audioCtx.destination);
      boom.start(now + 0.22);
      boom.stop(now + 0.6);
    } catch (_) {}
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
      const { THREE, scene, enemyPos, targets, playerState, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playStarfallSfx(audioCtx);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.16;
      const critChance = 0.30;
      const isCrit = Math.random() < critChance;
      const baseDmg = (52 + Math.random() * 14 + (playerState.level - 1) * 6.2) * lvMult;
      const dmg = Math.round(baseDmg * (isCrit ? 1.8 : 1.0));
      const stunChance = Math.min(0.60, 0.35 + (skLv - 1) * 0.05);
      const didStun = Math.random() < stunChance;

      const targetPos = (enemyPos ? enemyPos.clone() : new THREE.Vector3(5.2, 0, 0)).add(new THREE.Vector3(0, 1.15, 0));
      const startPos = new THREE.Vector3(targetPos.x - 3.5, 11.0, targetPos.z);

      const disposables = [];
      const meteorGroup = new THREE.Group();
      const coreGeo = new THREE.IcosahedronGeometry(isCrit ? 0.56 : 0.42, 1);
      const coreMat = new THREE.MeshBasicMaterial({ color: isCrit ? 0xff499e : 0xffc857 });
      const haloGeo = new THREE.TorusGeometry(isCrit ? 0.78 : 0.62, 0.09, 8, 22);
      const haloMat = new THREE.MeshBasicMaterial({ color: 0xa675ff, transparent: true, opacity: 0.92 });
      const shockGeo = new THREE.RingGeometry(0.45, 1.15, 28);
      const shockMat = new THREE.MeshBasicMaterial({ color: isCrit ? 0xff62c8 : 0xffe066, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
      disposables.push(coreGeo, coreMat, haloGeo, haloMat, shockGeo, shockMat);

      meteorGroup.add(new THREE.Mesh(coreGeo, coreMat), new THREE.Mesh(haloGeo, haloMat));
      meteorGroup.position.copy(startPos);

      const shockRing = new THREE.Mesh(shockGeo, shockMat);
      shockRing.rotation.x = -Math.PI / 2;
      shockRing.position.set(targetPos.x, 0.12, targetPos.z);
      shockRing.visible = false;

      scene.add(meteorGroup, shockRing);
      const selId = ctx.targetId || (Array.isArray(targets) && targets[0] ? targets[0].id : null);

      return new Promise((resolve) => {
        let elapsed = 0;
        const duration = 0.68;
        let impacted = false;

        ctx.registerFx((dt) => {
          elapsed += dt;
          const u = Math.min(1, elapsed / duration);
          if (u < 0.62) {
            const fu = u / 0.62;
            meteorGroup.position.lerpVectors(startPos, targetPos, fu * fu);
            meteorGroup.rotation.x += dt * 14;
            meteorGroup.rotation.y += dt * 11;
          } else {
            if (!impacted) {
              impacted = true;
              meteorGroup.visible = false;
              shockRing.visible = true;
              if (selId) ctx.onTargetImpact?.(selId);
              spawnBurst?.(targetPos, isCrit ? 0xff499e : 0xffc857, isCrit ? 26 : 18);
              if (didStun) {
                spawnBurst?.(targetPos.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xffe066, 16);
              }
            }
            const su = (u - 0.62) / 0.38;
            shockRing.scale.setScalar(1 + su * 3.6);
            shockMat.opacity = Math.max(0, 0.95 * (1 - su));
          }

          if (elapsed >= duration) {
            scene.remove(meteorGroup);
            scene.remove(shockRing);
            disposables.forEach((d) => { try { d.dispose?.(); } catch (_) {} });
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
