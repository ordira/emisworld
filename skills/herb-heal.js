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
      const fxColor = isImmortal ? 0xff9fe5 : 0x8cf59a;
      playHealSfx(audioCtx);
      const aura = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.08, 10, 32),
        new THREE.MeshBasicMaterial({ color: fxColor, transparent: true, opacity: 0.9 })
      );
      aura.rotation.x = Math.PI / 2;
      aura.position.set(playerPos.x, 0.25, playerPos.z);
      scene.add(aura);
      spawnBurst?.(playerPos.clone().add(new THREE.Vector3(0, 1.1, 0)), fxColor, isImmortal ? 26 : 18);

      const cleansesDebuffs = getHerbCleanses(res.item);
      const speedBoostPct = Number(res.item.speedBoostPct) || 0;
      const speedBoostSec = Number(res.item.speedBoostSec) || 0;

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
