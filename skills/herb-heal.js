(function (global) {
  'use strict';

  function playHealSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.11, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.34);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.35);
      });
    } catch (_) {}
  }

  function pickBestHerb(inv) {
    if (!inv) return null;
    if ((inv.herb_bell || 0) > 0) return 'herb_bell';
    if ((inv.herb_heal || 0) > 0) return 'herb_heal';
    if ((inv.herb_mint || 0) > 0) return 'herb_mint';
    return null;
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
    desc: '消耗背包里的 1 株草药恢复气血与/或灵力，并解除「减速 / 定身」状态',
    descEn: 'Consumes 1 gathered herb from your backpack to restore HP/MP and cleanse Slow/Root debuffs.',

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const inv = (ctx.playerState && ctx.playerState.inventory) || {};
      const total = (inv.herb_heal || 0) + (inv.herb_mint || 0) + (inv.herb_bell || 0);
      if (total <= 0) {
        return {
          ok: false,
          reason: isEn ? 'No herbs in backpack (forage in valley outskirts)' : '背包中没有草药（可在河谷郊区采摘）',
          badge: isEn ? 'Herbs ×0' : '草药 ×0'
        };
      }
      return { ok: true, badge: isEn ? `Herbs ×${total}` : `草药 ×${total}` };
    },

    execute(ctx, options = {}) {
      const { THREE, scene, playerPos, playerState, store, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      const herbId = options.herbId || pickBestHerb(playerState.inventory);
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

      playHealSfx(audioCtx);
      const aura = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.08, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0x8cf59a, transparent: true, opacity: 0.9 })
      );
      aura.rotation.x = Math.PI / 2;
      aura.position.set(playerPos.x, 0.25, playerPos.z);
      scene.add(aura);
      spawnBurst?.(playerPos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x8cf59a, 18);

      return new Promise((resolve) => {
        let elapsed = 0;
        const duration = 0.62;
        const i18n = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
        const itemName = i18n ? i18n.pick(res.item, 'name', ctx.lang) : res.item.name;
        ctx.registerFx((dt) => {
          elapsed += dt;
          const u = Math.min(1, elapsed / duration);
          aura.position.y = 0.25 + u * 2.1;
          aura.scale.setScalar(1 + u * 0.45);
          aura.material.opacity = Math.max(0, 0.9 * (1 - u));
          if (elapsed >= duration) {
            scene.remove(aura);
            const parts = [];
            if (totalHpGain > 0) parts.push(isEn ? `restored ${totalHpGain} HP` : `恢复 ${totalHpGain} 气血`);
            if (totalMpGain > 0) parts.push(isEn ? `restored ${totalMpGain} MP` : `恢复 ${totalMpGain} 灵力`);
            if (parts.length === 0) parts.push(isEn ? 'already at full health' : '状态已满');
            resolve({
              damage: 0,
              heal: totalHpGain,
              mpRestore: totalMpGain,
              cleansesDebuffs: ['slow', 'root'],
              usedItem: res.item,
              log: isEn
                ? `🌿 Used ${itemName}: ${parts.join(', ')}!`
                : `🌿 你使用了「${itemName}」，${parts.join('、')}！`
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
