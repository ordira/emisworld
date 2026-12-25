(function (battle) {
  'use strict';

  // Project the same fraction of the saved HP/MP bars onto the voyage preset.
  // Keep exact combat values locally so low-level saves don't round away MP costs.
  battle.createVoyageStore = function (store, worldId) {
    const level = store.getVoyageLevel(worldId);
    const saved = store.getState();
    // Linear legacy skill damage needs a station bonus against doubling boss HP.
    const voyagePower = { 'atlantis-world': 5, 'lava-crystal-world': 7.5, 'alpha-world': 10 }[worldId];
    const preset = { level, voyagePower, maxHp: 100 + 15 * (level - 1), maxMp: 60 + 10 * (level - 1) };
    const original = window.GHIBLI_EQUIP.computeStats(saved);
    const stats = window.GHIBLI_EQUIP.computeStats({ ...saved, ...preset });
    const hpScale = stats.effectiveMaxHp / original.effectiveMaxHp;
    const mpScale = stats.effectiveMaxMp / original.effectiveMaxMp;
    let hp = Math.round(saved.hp * hpScale);
    let mp = Math.round(saved.mp * mpScale);
    function setHpMp(nextHp, nextMp) {
      hp = Math.min(stats.effectiveMaxHp, Math.max(0, Math.round(nextHp)));
      mp = Math.min(stats.effectiveMaxMp, Math.max(0, Math.round(nextMp)));
      store.setHpMp(hp / hpScale, mp / mpScale);
    }
    return {
      ...store,
      getState: () => ({ ...store.getState(), ...preset, hp, mp }),
      setHpMp,
      useItem(id) {
        const res = store.useItem(id);
        if (!res.ok) return res;
        const prevHp = hp;
        const prevMp = mp;
        setHpMp(hp + (res.item.hpRestore || 0), mp + (res.item.mpRestore || 0));
        return { ...res, hpGain: hp - prevHp, mpGain: mp - prevMp };
      }
    };
  };

  battle.createVoyageTrial = function (boss) {
    const reef = boss.def.id === 'boss_atlantis_echo';
    const lava = boss.def.id === 'boss_lava_warden';
    let beat = 1;
    let mirror = false;
    let nodes = lava ? 3 : 0;
    let exposed = false;
    let side = 1;
    let guarded = false;
    const guard = {
      id: 'voyage-guard', order: 10, type: 'support', icon: '🛡️', name: '停手防御', nameEn: 'Guard',
      desc: '留出第三拍，化解反射，下次受击减半。', descEn: 'Wait out the mirror. Halve the next strike.',
      canUse: ({ lang }) => ({ ok: mirror, badge: lang === 'en' ? 'Beat 3' : '第三拍' }),
      execute: () => ({ guard: true, log: '' })
    };

    function signal() {
      const wing = boss.enraged ? 3 - beat : beat;
      boss.visualCtrl?.signal?.({ mirror, nodes, wing: !lava && !exposed && beat <= 2 ? wing : 0 });
    }
    signal();

    function clearMirror(defend) {
      if (!mirror) return;
      mirror = false;
      guarded = defend;
      exposed = true;
      signal();
    }

    function breakNodes(all) {
      if (!nodes) return;
      nodes = all ? 0 : (nodes & (nodes - 1));
      exposed = !nodes;
      signal();
    }

    return {
      guard: lava ? null : guard,
      get mirror() { return mirror; },
      get nodes() { return nodes; },
      signal,
      clearMirror,
      breakNodes,
      // Called on the enemy's actual attacks, never on a skipped/stunned turn.
      advance() {
        const damageScale = guarded ? 0.5 : 1;
        guarded = false;
        if (mirror) exposed = true;
        mirror = false;
        if (lava) {
          if (boss.enraged || beat % 3 === 0) {
            side = 3 - side;
            nodes = boss.enraged ? side : 3;
          }
          beat++;
        } else {
          // Alpha alternates a three-beat mirror with a root phase, shortening
          // the latter from three beats to one after the half-health transition.
          const period = reef ? 3 : (boss.enraged ? 4 : 6);
          beat = beat >= period ? 1 : beat + 1;
          if (beat === 3) mirror = true;
          if (beat === 4) {
            nodes = 3;
            exposed = false;
          }
          if (beat === 1) nodes = 0;
        }
        signal();
        return damageScale;
      },
      hit(damage, refraction) {
        const counter = mirror;
        if (counter) {
          mirror = false;
          signal();
          return { damage: 0, counter: true };
        }
        breakNodes(refraction);
        // A successful pause or a full discharge exposes the boss's own energy.
        const pulse = exposed ? Math.round(boss.maxHp * 0.08) : 0;
        exposed = false;
        return { damage: Math.round(damage * (nodes ? 0.4 : 1)) + pulse, counter: false };
      },
      hint(en) {
        if (mirror) return en ? '③ ◈ Reflect · Guard / Stilltide' : '③ ◈ 反射 · 停手防御 / 静潮回响';
        if (nodes) {
          const mark = nodes === 3 ? '◆ ◆' : (nodes === 1 ? '◆ ◇' : '◇ ◆');
          const name = lava ? (en ? 'Crystals' : '导晶') : (en ? 'Roots' : '根结');
          return `${mark} ${name} · ${en ? 'Attack / Refract' : '依次攻击 / 晶核裂光'}`;
        }
        if (exposed) return en ? '◎ Open · Attack now!' : '◎ 卸甲 · 趁机进攻！';
        if (lava || beat > 3) return en ? '◇ ◇ Power returned' : '◇ ◇ 能量已回流';
        const left = (beat === 1) !== boss.enraged;
        return `${beat === 1 ? '①' : '②'} ${left ? '◀' : '▶'} ${en ? 'Reflect on beat 3' : '第三拍将反射'}`;
      }
    };
  };
})(window.GHIBLI_BATTLE);
