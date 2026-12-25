(function (game) {
  'use strict';

  const { BEASTS, BOSS_SKILLS, ENCOUNTER_PACKS, SKILL_UPGRADES } = game.DATA;

  function bossSkill(id, name, nameEn, icon, status, statusSec, fxColor) {
    BOSS_SKILLS[id] = { id, name, nameEn, icon, status, statusSec, fxColor, cdTurns: 3, dmgMult: 1.08 };
  }
  bossSkill('hushed_bell', '无声之钟', 'Hushed Bell', '🔔', 'silence', 5, 0x8afaff);
  bossSkill('crossed_signal', '逆向灯信', 'Crossed Signals', '🌀', 'confusion', 4, 0x958aff);
  bossSkill('forge_pulse', '熔炉震荡', 'Forge Pulse', '🔨', 'stun', 1.4, 0xff9e4a);
  bossSkill('basalt_bind', '黑曜石锁', 'Obsidian Bind', '⛓️', 'root', 4, 0xe971ff);
  bossSkill('silver_hush', '银叶静默', 'Silver Hush', '🍃', 'silence', 4, 0xcbfffa);
  bossSkill('tangled_song', '回声缠绕', 'Tangled Song', '🌿', 'root', 4, 0x86ffc7);
  bossSkill('lost_voices', '万籁迷音', 'Lost Voices', '🌀', 'confusion', 4, 0xffd974);

  function register(def) {
    BEASTS[def.id] = { ...def, returnPage: `${def.worldId}.html`, voyage: true };
    ENCOUNTER_PACKS[def.id] = {
      name: def.name, nameEn: def.nameEn, members: [def.id], stageTier: def.stageTier,
      isMidBossPack: Boolean(def.isMidBoss)
    };
  }

  function station(worldId, prefix, stageTier, boss, patrols, herb) {
    const level = boss.level;
    register({
      ...boss, stageTier, worldId, isBoss: true, isMidBoss: true, scale: 1.5,
      enrageHpPct: 0.5, maxClears: 3, portalPermanentClears: 3, portalUnlockDays: 3,
      lootItemId: 'crystal_core', essenceDrops: { crystal_energy: 1 },
      gold: level * 4, xp: level * 10
    });
    patrols.forEach(([name, nameEn, bodyColor, accentColor], i) => {
      register({
        id: `${prefix}_wild_${i + 1}`, name, nameEn, worldId, stageTier, bodyColor, accentColor,
        level: level - 6 + 3 * i, maxHp: Math.round(boss.maxHp * (0.11 + i * 0.03)),
        atk: Math.round(boss.atk * (0.42 + 0.06 * i)), speed: boss.speed * 0.8,
        scale: 1, gold: level, xp: level * 2, lootItemId: herb
      });
    });
  }

  station('atlantis-world', 'atlantis', 12, {
    id: 'boss_atlantis_echo', name: '双岸战械 · 无尽回声', nameEn: 'Twin Shores · Endless Echo',
    level: 130, maxHp: 76000, atk: 640, speed: 1.55, bodyColor: 0x306c92, accentColor: 0x7cfff9,
    bossSkills: ['hushed_bell', 'crossed_signal'],
    bossEquipDrops: ['crystal_energy_accessory', 'crystal_energy_top']
  }, [
    ['逆流晶鳐', 'Undertow Ray', 0x257fb7, 0x93fffe],
    ['幽谷灯母', 'Lantern Jelly', 0x906dd3, 0xffb8ee]
  ], 'herb_moonwake');
  station('lava-crystal-world', 'lava', 13, {
    id: 'boss_lava_warden', name: '地心晶皇 · 熔核守望者', nameEn: 'Crystal Emperor · Molten Warden',
    level: 140, maxHp: 152000, atk: 740, speed: 1.85, bodyColor: 0x50314a, accentColor: 0xffad45,
    isBenevolentBoss: true, bossSkills: ['forge_pulse', 'basalt_bind'],
    bossEquipDrops: ['crystal_energy_weapon', 'crystal_energy_boots']
  }, [
    ['琥珀甲虫', 'Amber Scarab', 0x963430, 0xffda71],
    ['紫晶翼蝠', 'Amethyst Bat', 0x73397d, 0xcfacff]
  ], 'herb_emberheart');
  station('alpha-world', 'alpha', 14, {
    id: 'boss_alpha_starcrown', name: '万籁守门者 · 星冠古树', nameEn: 'Keeper of Voices · Starcrown',
    level: 150, maxHp: 304000, atk: 860, speed: 2.20, bodyColor: 0x265957, accentColor: 0xa7ffe2,
    bossSkills: ['silver_hush', 'tangled_song', 'lost_voices'],
    bossEquipDrops: ['crystal_energy_pants', 'crystal_energy_flyer']
  }, [
    ['银叶飞蛾', 'Silverleaf Moth', 0x549c97, 0xeeffef],
    ['浮露刺球', 'Dewthorn', 0x478960, 0xfcea85]
  ], 'herb_starbreath');

  function registerSkill(def, upgrade) {
    const { id, name, nameEn, icon, cooldownSec } = def;
    SKILL_UPGRADES[id] = {
      id, name, nameEn, icon, maxLevel: 5, materialIds: ['crystal_core'], baseCd: cooldownSec, ...upgrade
    };
    const skills = window.GHIBLI_SKILLS = window.GHIBLI_SKILLS || [];
    skills.push({
      ...def, requiresUnlock: true, voyageSkill: true,
      getCooldown(state) {
        const lv = state.skillLevels?.[id] || 1;
        return Math.max(upgrade.minCd, cooldownSec - (lv - 1) * upgrade.cdReducePerLv);
      },
      canUse({ playerState, lang }) {
        const unlocked = game.PlayerStore?.isVoyageSkillUnlocked(id);
        const badge = `MP ${def.mpCost} · ${this.getCooldown(playerState)}s`;
        if (!unlocked) return { ok: false, badge, reason: lang === 'en' ? def.unlockSourceEn : def.unlockSource };
        return { ok: playerState.mp >= def.mpCost, badge, reason: lang === 'en' ? 'Not enough MP' : '灵力不足' };
      }
    });
  }

  registerSkill({
    id: 'stilltide-echo', name: '静潮回响', nameEn: 'Stilltide Echo', icon: '🌊', order: 8,
    type: 'support', targetMode: 'party', mpCost: 48, cooldownSec: 12,
    unlockSource: '亚特兰蒂斯四份委托', unlockSourceEn: 'All four Atlantis commissions',
    desc: '平息反射，解除全队沉默与混乱，获得各自最大 HP 20% 的护盾，持续 4 秒。',
    descEn: 'Dispel reflection, silence and confusion. Shield each ally for 20% of their max HP for 4s.',
    execute(ctx) {
      for (const pos of [ctx.playerPos, ...(ctx.allyPositions || [])]) {
        if (pos) ctx.spawnBurst?.(pos.clone().setY(1.3), 0x6fffe6, 18);
      }
      return { stilltide: true, cleansesDebuffs: ['silence', 'confusion'], log: this.name };
    }
  }, { baseGold: 120, cdReducePerLv: 1, minCd: 6 });

  registerSkill({
    id: 'core-refraction', name: '晶核裂光', nameEn: 'Core Refraction', icon: '💎', order: 9,
    type: 'attack', targetMode: 'chain', mpCost: 60, cooldownSec: 10,
    unlockSource: '熔岩晶洞四份委托', unlockSourceEn: 'All four Lava Cavern commissions',
    desc: '主目标 260% 攻击，至多两个相邻目标各 130%。击破发光导晶、根结，主目标防御降低 20%，持续 6 秒。',
    descEn: '260% ATK, plus 130% to two neighbors. Pierce lit crystals and roots. Main target: −20% DEF for 6s.',
    execute(ctx) {
      const { playerState, targets, targetId } = ctx;
      const lv = playerState.skillLevels?.[this.id] || 1;
      const gear = window.GHIBLI_EQUIP.computeStats(playerState);
      // Wind Slash's unmodified base is the combat system's basic attack.
      const atk = 18 + 3 * (playerState.level - 1) + gear.atkBonus;
      const power = atk * (1 + (lv - 1) * SKILL_UPGRADES[this.id].dmgPctPerLv / 100);
      const primary = targets.find(t => t.id === targetId);
      const chain = [primary, ...targets.filter(t => t !== primary).slice(0, 2)];
      const hits = chain.map(({ id, pos }, i) => {
        ctx.onTargetImpact?.(id);
        if (pos) ctx.spawnBurst?.(pos.clone().setY(1.5), i ? 0xc7a0ff : 0xffd670, 24);
        return { id, damage: Math.round(power * (i ? 1.3 : 2.6)) };
      });
      return { hits, targetMode: 'all', refraction: true, includesGear: true, log: this.name };
    }
  }, { baseGold: 140, dmgPctPerLv: 15, cdReducePerLv: 0.75, minCd: 5 });
})(window.GHIBLI_RPG);
