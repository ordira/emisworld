(function (global) {
  'use strict';

  function playCyberMindSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.34);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (_) {}
  }

  const skill = {
    id: 'cyber-mind',
    name: '电子机心',
    nameEn: 'Cyber Mind',
    icon: '⚡',
    mpCost: 24,
    cooldownSec: 11,
    type: 'attack',
    targetMode: 'single',
    order: 7,
    requiresUnlock: true,
    unlockBossId: 'boss_cyber_overlord',
    unlockSource: '东方赛博世界 · 零号机皇',
    unlockSourceEn: 'Cyber World · Unit Zero',
    desc: '零号机皇秘技（消耗 24 MP）：单体重击有高概率触发暴击，且 100% 对目标施加「疯魔」（使其随机攻击包括自己在内的己方全体）。',
    descEn: 'Unit Zero Mastery (24 MP): Single-target strike with high Crit chance that 100% inflicts FRENZY (target randomly attacks its own allies or itself).',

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
          badge: isEn ? 'MP 24 · Crit+Frenzy' : 'MP 24 · 暴击疯魔'
        };
      }
      return { ok: true, badge: isEn ? `MP 24 · Crit+Frenzy · ${cd}s` : `MP 24 · 暴击疯魔 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, playerPos, enemyPos, targets, playerState, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playCyberMindSfx(audioCtx);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.16;
      const critChance = Math.min(0.65, 0.35 + (skLv - 1) * 0.05);
      const isCrit = Math.random() < critChance;
      const baseDmg = (42 + Math.random() * 14 + (playerState.level - 1) * 5.2) * lvMult;
      const dmg = Math.round(baseDmg * (isCrit ? 1.75 : 1.0));

      const beamGroup = new THREE.Group();
      const lance = new THREE.Mesh(
        new THREE.ConeGeometry(isCrit ? 0.42 : 0.28, 2.2, 8),
        new THREE.MeshBasicMaterial({ color: isCrit ? 0xff2a85 : 0x00f5d4 })
      );
      lance.rotation.z = -Math.PI / 2;
      beamGroup.add(lance);
      for (let i = 0; i < 2; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.42 + i * 0.22, 0.05, 6, 20),
          new THREE.MeshBasicMaterial({ color: i === 0 ? 0x00f5d4 : 0xff2a85, transparent: true, opacity: 0.9 })
        );
        ring.rotation.y = Math.PI / 2;
        ring.position.x = -0.35 * i;
        beamGroup.add(ring);
      }

      const startPos = playerPos.clone().add(new THREE.Vector3(0.5, 1.35, 0));
      const targetPos = (enemyPos ? enemyPos.clone() : new THREE.Vector3(5.2, 0, 0)).add(new THREE.Vector3(0, 1.3, 0));
      beamGroup.position.copy(startPos);
      scene.add(beamGroup);

      return new Promise((resolve) => {
        let elapsed = 0;
        const duration = 0.56;
        let bursted = false;
        const selId = (Array.isArray(targets) && targets[0]) ? targets[0].id : null;

        ctx.registerFx((dt) => {
          elapsed += dt;
          const u = Math.min(1, elapsed / duration);
          beamGroup.position.lerpVectors(startPos, targetPos, Math.min(1, u * 1.15));
          beamGroup.rotation.x += dt * 16;
          if (!bursted && u >= 0.72) {
            bursted = true;
            if (selId) ctx.onTargetImpact?.(selId);
            spawnBurst?.(targetPos, isCrit ? 0xff2a85 : 0x00f5d4, isCrit ? 24 : 16);
            spawnBurst?.(targetPos, 0xff4d6d, 10);
          }
          if (elapsed >= duration) {
            scene.remove(beamGroup);
            resolve({
              damage: dmg,
              isCrit,
              inflictStatus: 'frenzy',
              statusTurns: 2,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `⚡ Cyber Mind overload! ${isCrit ? 'CRITICAL ' : ''}Strike dealt ${dmg} damage & 100% inflicted FRENZY!`
                : `⚡ 「电子机心」超频穿刺${isCrit ? '触发暴击！' : '！'}造成 ${dmg} 点伤害，并 100% 使其陷入「疯魔」！`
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
