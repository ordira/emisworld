(function (global) {
  'use strict';

  function playCycloneSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.55);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    } catch (_) {}
  }

  const skill = {
    id: 'gale-storm',
    name: '旋风乱舞',
    nameEn: 'Gale Storm',
    icon: '🌀',
    mpCost: 12,
    cooldownSec: 8,
    type: 'attack',
    targetMode: 'all',
    order: 2,
    desc: '初始群攻技：消耗 12 MP 召唤旋风横扫全体敌人（基础冷却 8 秒，升级缩减冷却）',
    descEn: 'Starter AoE: Sweeping cyclone hits ALL enemies for 12 MP (8s base CD, shorter per level).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(4, Math.round((this.cooldownSec - (lv - 1) * 1) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 12 MP)' : '灵力不足（需要 12 MP）',
          badge: isEn ? 'MP 12 · AoE' : 'MP 12 · 群攻'
        };
      }
      return { ok: true, badge: isEn ? `MP 12 · AoE · ${cd}s` : `MP 12 · 群攻 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, targets, enemyPos, playerState, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playCycloneSfx(audioCtx);

      const targetList = (Array.isArray(targets) && targets.length > 0)
        ? targets
        : [{ id: 'single', pos: enemyPos }];

      const center = new THREE.Vector3(5.2, 0, 0);
      if (targetList.length > 0) {
        center.set(0, 0, 0);
        targetList.forEach((t) => center.add(t.pos));
        center.divideScalar(targetList.length);
      }

      const stormGroup = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.1 + i * 0.75, 0.08, 8, 32),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0x62f5bc : 0xd6fff2,
            transparent: true,
            opacity: 0.85
          })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.55 + i * 0.55;
        stormGroup.add(ring);
      }
      stormGroup.position.set(center.x, 0, center.z);
      scene.add(stormGroup);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.15;
      const hits = targetList.map((t) => ({
        id: t.id,
        pos: t.pos,
        damage: Math.round((16 + Math.random() * 7 + (playerState.level - 1) * 2.5) * lvMult),
        bursted: false
      }));

      return new Promise((resolve) => {
        let elapsed = 0;
        const duration = 0.72;
        ctx.registerFx((dt) => {
          elapsed += dt;
          const u = Math.min(1, elapsed / duration);
          stormGroup.rotation.y += dt * 14;
          stormGroup.scale.setScalar(0.75 + u * 0.65);
          stormGroup.children.forEach((ch) => {
            ch.material.opacity = Math.max(0, 0.88 * (1 - u * 0.85));
          });
          if (u >= 0.45) {
            hits.forEach((h) => {
              if (!h.bursted) {
                h.bursted = true;
                spawnBurst?.(h.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x6ef7c8, 12);
              }
            });
          }
          if (elapsed >= duration) {
            scene.remove(stormGroup);
            const avgDmg = hits.length ? Math.round(hits.reduce((a, b) => a + b.damage, 0) / hits.length) : 0;
            resolve({
              targetMode: 'all',
              hits,
              damage: hits.length === 1 ? hits[0].damage : 0,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `🌀 Gale Storm swept all ${hits.length} enemies for ~${avgDmg} base AoE damage each!`
                : `🌀 「旋风乱舞」横扫全场的 ${hits.length} 名敌人，每名受到约 ${avgDmg} 点风伤！`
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
