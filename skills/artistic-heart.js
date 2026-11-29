(function (global) {
  'use strict';

  function playArtHeartSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.11, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.32);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.34);
      });
    } catch (_) {}
  }

  const skill = {
    id: 'artistic-heart',
    name: '艺术人心',
    nameEn: 'Artistic Heart',
    icon: '🎨',
    mpCost: 22,
    cooldownSec: 12,
    type: 'attack',
    targetMode: 'all',
    order: 6,
    requiresUnlock: true,
    unlockBossId: 'boss_vangogh_spirit',
    unlockSource: '梵高星空小镇 · 星月画灵',
    unlockSourceEn: 'Van Gogh Town · Starry Brush Spirit',
    desc: '星月画灵绝技（消耗 22 MP）：以金蓝油彩星云横扫全体敌人，并有高概率使其陷入「混乱」幻觉（随机攻防/误伤或发呆跳过）。',
    descEn: 'Brush Spirit Mastery (22 MP): Sweeps ALL foes in starry golden-blue paint with a high chance to inflict Confusion (random heal/friendly-fire/skip).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(7, Math.round((this.cooldownSec - (lv - 1) * 1.0) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 22 MP)' : '灵力不足（需要 22 MP）',
          badge: isEn ? `MP 22 · AoE Confuse` : `MP 22 · 群攻混乱`
        };
      }
      return { ok: true, badge: isEn ? `MP 22 · AoE Confuse · ${cd}s` : `MP 22 · 群攻混乱 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, targets, enemyPos, playerState, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playArtHeartSfx(audioCtx);

      const targetList = (Array.isArray(targets) && targets.length > 0)
        ? targets
        : [{ id: 'single', pos: enemyPos }];

      const center = new THREE.Vector3(5.2, 0, 0);
      if (targetList.length > 0) {
        center.set(0, 0, 0);
        targetList.forEach((t) => center.add(t.pos));
        center.divideScalar(targetList.length);
      }

      const swirlGroup = new THREE.Group();
      const colors = [0x3b6ee8, 0xffd24c, 0xff8ad4, 0x62d8ff];
      for (let i = 0; i < 4; i++) {
        const ribbon = new THREE.Mesh(
          new THREE.TorusGeometry(1.15 + i * 0.72, 0.09, 8, 32, Math.PI * 1.45),
          new THREE.MeshBasicMaterial({
            color: colors[i % colors.length],
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
          })
        );
        ribbon.rotation.x = Math.PI / 2 - 0.18 * (i % 2 === 0 ? 1 : -1);
        ribbon.rotation.z = i * 0.8;
        ribbon.position.y = 0.7 + i * 0.5;
        swirlGroup.add(ribbon);
      }
      swirlGroup.position.set(center.x, 0, center.z);
      scene.add(swirlGroup);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.16;
      const confuseChance = Math.min(0.85, 0.65 + (skLv - 1) * 0.05);

      const hits = targetList.map((t) => {
        const dmg = Math.round((30 + Math.random() * 10 + (playerState.level - 1) * 4.2) * lvMult);
        const procConfuse = Math.random() < confuseChance;
        return {
          id: t.id,
          pos: t.pos,
          damage: dmg,
          inflictStatus: procConfuse ? 'confusion' : null,
          statusTurns: 2,
          bursted: false
        };
      });

      return new Promise((resolve) => {
        let elapsed = 0;
        const duration = 0.78;
        ctx.registerFx((dt) => {
          elapsed += dt;
          const u = Math.min(1, elapsed / duration);
          swirlGroup.rotation.y += dt * 9.5;
          swirlGroup.scale.setScalar(0.8 + u * 0.65);
          swirlGroup.children.forEach((ch, idx) => {
            ch.rotation.z += dt * (3.2 + idx * 0.8);
            ch.material.opacity = Math.max(0, 0.92 * (1 - u * 0.85));
          });
          if (u >= 0.42) {
            hits.forEach((h) => {
              if (!h.bursted) {
                h.bursted = true;
                ctx.onTargetImpact?.(h.id);
                spawnBurst?.(h.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), h.inflictStatus ? 0xff9ce6 : 0xffd24c, 15);
              }
            });
          }
          if (elapsed >= duration) {
            scene.remove(swirlGroup);
            const avgDmg = hits.length ? Math.round(hits.reduce((a, b) => a + b.damage, 0) / hits.length) : 0;
            const confusedCnt = hits.filter((h) => h.inflictStatus === 'confusion').length;
            resolve({
              targetMode: 'all',
              hits,
              damage: hits.length === 1 ? hits[0].damage : 0,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `🎨 Artistic Heart swept ${hits.length} foes (~${avgDmg} dmg each${confusedCnt ? `, ${confusedCnt} Inflicted CONFUSION!` : ''})!`
                : `🎨 「艺术人心」星月油彩席卷全场 ${hits.length} 敌，每名受到约 ${avgDmg} 点灵绘伤害${confusedCnt ? `，其中 ${confusedCnt} 名陷入「混乱」幻觉！` : '！'}`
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
