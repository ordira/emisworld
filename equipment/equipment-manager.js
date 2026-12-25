(function (global) {
  'use strict';

  const CATEGORIES = [
    { id: 'weapon', name: '武器', nameEn: 'Weapons', statHint: '+ATK', statHintEn: '+ATK' },
    { id: 'top', name: '上衣', nameEn: 'Tops', statHint: '+DEF / +HP', statHintEn: '+DEF / +HP' },
    { id: 'pants', name: '裤装', nameEn: 'Pants', statHint: '+DEF / +HP', statHintEn: '+DEF / +HP' },
    { id: 'boots', name: '靴子', nameEn: 'Boots', statHint: '+SPD', statHintEn: '+SPD' },
    { id: 'flyer', name: '飞行器', nameEn: 'Flyers', statHint: '+SPD / 飞行', statHintEn: '+SPD / Flight' },
    { id: 'accessory', name: '配件', nameEn: 'Accessories', statHint: '+MP', statHintEn: '+MP' }
  ];

  const AVATAR_PROFILES = {
    'casual-girl': {
      rightHandPos: [0, -0.16, 0.015],
      leftHandPos: [0, -0.16, 0.015],
      waistWeaponPos: [0.225, 0.505, 0.025],
      waistWeaponScale: 0.96,
      torsoPos: [0, 0.67, 0.002],
      torsoScale: [1.0, 1.0, 1.0],
      backPos: [0, 0.72, -0.135],
      headPos: [0, 0.12, 0.02],
      headScale: 1.0,
      legUseHipPivot: true,
      legOffsetY: -0.115
    },
    'casual-boy': {
      rightHandPos: [0, -0.145, 0.015],
      leftHandPos: [0, -0.145, 0.015],
      waistWeaponPos: [0.21, 0.50, 0.025],
      waistWeaponScale: 0.95,
      torsoPos: [0, 0.67, 0.002],
      torsoScale: [0.96, 0.98, 0.97],
      backPos: [0, 0.72, -0.132],
      headPos: [0, 0.125, 0.018],
      headScale: 0.98,
      legUseHipPivot: true,
      legOffsetY: -0.115
    },
    'pastoral-adventurer': {
      rightHandPos: [0, -0.145, 0.015],
      leftHandPos: [0, -0.145, 0.015],
      waistWeaponPos: [0.215, 0.0, 0.025],
      waistWeaponScale: 0.94,
      torsoPos: [0, -0.052, 0.004],
      torsoScale: [0.95, 1.02, 0.97],
      backPos: [0, -0.02, -0.135],
      headPos: [0, 0.125, 0.018],
      headScale: 0.98,
      legUseHipPivot: true,
      legOffsetY: -0.115
    },
    'adventure-boy': {
      rightHandPos: [0, -0.145, 0.015],
      leftHandPos: [0, -0.145, 0.015],
      waistWeaponPos: [0.215, 0.0, 0.025],
      waistWeaponScale: 0.94,
      torsoPos: [0, -0.052, 0.004],
      torsoScale: [0.97, 1.02, 0.98],
      backPos: [0, -0.02, -0.135],
      headPos: [0, 0.145, 0.018],
      headScale: 0.98,
      legUseHipPivot: true,
      legOffsetY: -0.115
    },
    'glb_link': {
      rightHandPos: [0, -0.16, 0.015],
      leftHandPos: [0, -0.16, 0.015],
      waistWeaponPos: [0.22, 0.0, 0.02],
      waistWeaponScale: 1.0,
      torsoPos: [0, 1.13, 0.0],
      torsoScale: [1.08, 1.14, 1.06],
      backPos: [0, 1.14, -0.16],
      headPos: [0, 0.14, 0.02],
      headScale: 1.0,
      legUseHipPivot: true,
      legOffsetY: -0.12
    },
    'glb_zelda': {
      rightHandPos: [0, -0.16, 0.015],
      leftHandPos: [0, -0.16, 0.015],
      waistWeaponPos: [0.20, 0.0, 0.02],
      waistWeaponScale: 0.96,
      torsoPos: [0, 1.135, 0.0],
      torsoScale: [0.96, 1.05, 0.96],
      backPos: [0, 1.13, -0.15],
      headPos: [0, 0.14, 0.02],
      headScale: 1.0,
      legUseHipPivot: true,
      legOffsetY: -0.12
    },
    'glb_young_rena': {
      rightHandPos: [0, -0.14, 0.015],
      leftHandPos: [0, -0.14, 0.015],
      waistWeaponPos: [0.18, 0.0, 0.015],
      waistWeaponScale: 0.84,
      torsoPos: [0, 0.965, -0.005],
      torsoScale: [0.84, 0.90, 0.86],
      backPos: [0, 0.96, -0.12],
      backScale: 0.86,
      headPos: [0, 0.16, 0.01],
      headScale: 0.92,
      legUseHipPivot: true,
      legOffsetY: -0.10
    },
    'glb_saria': {
      rightHandPos: [0, -0.14, 0.015],
      leftHandPos: [0, -0.14, 0.015],
      waistWeaponPos: [0.17, 0.0, 0.015],
      waistWeaponScale: 0.84,
      torsoPos: [0, 0.875, 0.005],
      torsoScale: [0.88, 0.90, 0.90],
      backPos: [0, 0.89, -0.125],
      backScale: 0.86,
      headPos: [0, 0.155, 0.01],
      headScale: 0.92,
      legUseHipPivot: true,
      legOffsetY: -0.10
    },
    'glb_belle': {
      rightHandPos: [0, -0.15, 0.015],
      leftHandPos: [0, -0.15, 0.015],
      waistWeaponPos: [0.20, 0.0, 0.02],
      waistWeaponScale: 0.92,
      torsoPos: [0, 1.155, 0.005],
      torsoScale: [0.96, 1.08, 0.96],
      backPos: [0, 1.17, -0.14],
      backScale: 0.96,
      headPos: [0, 0.14, 0.02],
      headScale: 0.96,
      legUseHipPivot: true,
      legOffsetY: -0.115
    },
    'glb_malon': {
      rightHandPos: [0, -0.15, 0.015],
      leftHandPos: [0, -0.15, 0.015],
      waistWeaponPos: [0.20, 0.0, 0.02],
      waistWeaponScale: 0.92,
      torsoPos: [0, 1.095, 0.005],
      torsoScale: [0.98, 1.04, 1.04],
      backPos: [0, 1.11, -0.15],
      backScale: 0.96,
      headPos: [0, 0.14, 0.02],
      headScale: 0.96,
      legUseHipPivot: true,
      legOffsetY: -0.115
    },
    'glb-default': {
      rightHandPos: [0, -0.16, 0.015],
      leftHandPos: [0, -0.16, 0.015],
      waistWeaponPos: [0.22, 0.0, 0.02],
      waistWeaponScale: 1.0,
      torsoPos: [0, 1.12, 0.0],
      torsoScale: [1.0, 1.0, 1.0],
      backPos: [0, 1.13, -0.15],
      headPos: [0, 0.14, 0.02],
      headScale: 1.0,
      legUseHipPivot: true,
      legOffsetY: -0.12
    }
  };

  function getCatalog() {
    return global.GHIBLI_EQUIP_CATALOG || {};
  }

  function getByCategory(catId) {
    const cat = getCatalog()[catId];
    return cat && Array.isArray(cat.items) ? cat.items : [];
  }

  function getAllItems() {
    const out = [];
    for (const c of CATEGORIES) {
      out.push(...getByCategory(c.id));
    }
    return out;
  }

  function getItem(itemId) {
    if (!itemId) return null;
    for (const c of CATEGORIES) {
      const found = getByCategory(c.id).find((it) => it.id === itemId);
      if (found) return found;
    }
    return null;
  }

  const EQUIP_SETS = {
    dragon_rift: {
      id: 'dragon_rift',
      clanId: 'dragon',
      icon: '🐉',
      clanName: '龙族',
      clanNameEn: 'Dragon Clan',
      name: '龙族 · 苍岚龙裔套装',
      nameEn: 'Dragon · Rift Wyrm Set',
      sourceWorld: '风之河谷 · 驯龙大师世界',
      sourceWorldEn: 'Valley of the Wind · Dragon Masters World',
      bossName: '苍岚魔龙 / 苍穹古龙',
      bossNameEn: 'Zephyr Wyrm / Grand Dragon',
      totalPieces: 6,
      available: true,
      bonuses: [
        {
          count: 2,
          stats: { atk: 15, def: 8, maxHp: 0, maxMp: 0, speed: 0 },
          label: '2件：攻击+15 · 防御+8',
          labelEn: '2pc: +15 ATK · +8 DEF'
        },
        {
          count: 4,
          stats: { atk: 30, def: 18, maxHp: 100, maxMp: 50, speed: 0.15 },
          label: '4件：攻+30 · 防+18 · 血+100 · 蓝+50 · 速+15%',
          labelEn: '4pc: +30 ATK · +18 DEF · +100 HP · +50 MP · +15% SPD'
        },
        {
          count: 6,
          stats: { atk: 55, def: 32, maxHp: 220, maxMp: 110, speed: 0.25 },
          label: '6件：攻+55 · 防+32 · 血+220 · 蓝+110 · 速+25%',
          labelEn: '6pc: +55 ATK · +32 DEF · +220 HP · +110 MP · +25% SPD'
        }
      ]
    },
    celestial_ward: {
      id: 'celestial_ward',
      clanId: 'celestial',
      icon: '🪽',
      clanName: '天族',
      clanNameEn: 'Celestial Clan',
      name: '天族 · 穹霄圣卫套装',
      nameEn: 'Celestial · Astral Warden Set',
      sourceWorld: '七彩水晶世界 · 九霄天宫',
      sourceWorldEn: 'Rainbow Crystal World · Celestial Palace',
      bossName: '虹光心流守望者 / 穹霄神使',
      bossNameEn: 'Flow Guardian / Celestial Guardian',
      totalPieces: 6,
      available: true,
      bonuses: [
        {
          count: 2,
          stats: { atk: 0, def: 14, maxHp: 0, maxMp: 45, speed: 0 },
          label: '2件：防御+14 · 灵力+45',
          labelEn: '2pc: +14 DEF · +45 MP'
        },
        {
          count: 4,
          stats: { atk: 24, def: 28, maxHp: 60, maxMp: 120, speed: 0.15 },
          label: '4件：攻+24 · 防+28 · 血+60 · 蓝+120 · 速+15%',
          labelEn: '4pc: +24 ATK · +28 DEF · +60 HP · +120 MP · +15% SPD'
        },
        {
          count: 6,
          stats: { atk: 48, def: 52, maxHp: 160, maxMp: 240, speed: 0.25 },
          label: '6件：攻+48 · 防+52 · 血+160 · 蓝+240 · 速+25%',
          labelEn: '6pc: +48 ATK · +52 DEF · +160 HP · +240 MP · +25% SPD'
        }
      ]
    },
    elf_sylvan: {
      id: 'elf_sylvan',
      clanId: 'elf',
      icon: '🌿',
      clanName: '精灵族',
      clanNameEn: 'Sylvan Elf Clan',
      name: '精灵族 · 翠林圣灵套装',
      nameEn: 'Sylvan · Forest Spirit Set',
      sourceWorld: '十里桃花谷 · 清明上河图',
      sourceWorldEn: 'Peach Valley · Qingming Ink Scroll',
      bossName: '翠影妖精王 / 汴水青麟',
      bossNameEn: 'Sylvan Guardian / Scroll Qilin',
      totalPieces: 6,
      available: true,
      bonuses: [
        {
          count: 2,
          stats: { atk: 0, def: 0, maxHp: 45, maxMp: 20, speed: 0.15 },
          label: '2件：速度+15% · 血+45 · 蓝+20',
          labelEn: '2pc: +15% SPD · +45 HP · +20 MP'
        },
        {
          count: 4,
          stats: { atk: 26, def: 14, maxHp: 100, maxMp: 60, speed: 0.30 },
          label: '4件：攻+26 · 防+14 · 血+100 · 蓝+60 · 速+30%',
          labelEn: '4pc: +26 ATK · +14 DEF · +100 HP · +60 MP · +30% SPD'
        },
        {
          count: 6,
          stats: { atk: 50, def: 30, maxHp: 200, maxMp: 140, speed: 0.45 },
          label: '6件：攻+50 · 防+30 · 血+200 · 蓝+140 · 速+45%',
          labelEn: '6pc: +50 ATK · +30 DEF · +200 HP · +140 MP · +45% SPD'
        }
      ]
    },
    crystal_energy: {
      id: 'crystal_energy', clanId: 'crystal_energy', icon: '💠',
      clanName: '水晶核能', clanNameEn: 'Crystal Energy',
      name: '水晶核能套装', nameEn: 'Crystal Energy Set',
      sourceWorld: '亚特兰蒂斯 · 熔岩晶洞 · 阿尔法', sourceWorldEn: 'Atlantis · Lava Cavern · Planet Alpha',
      bossName: '无尽回声 / 熔核守望者 / 星冠古树', bossNameEn: 'Endless Echo / Molten Warden / Starcrown',
      totalPieces: 6, available: true,
      bonuses: [
        {
          count: 2, stats: { maxMp: 80, def: 20 },
          label: '2件「听潮」：灵力+80 · 防御+20',
          labelEn: '2pc Tidecaller: +80 MP · +20 DEF'
        },
        {
          count: 4, stats: { atk: 60, maxHp: 200 },
          label: '4件「引火」：攻击+60 · 气血+200',
          labelEn: '4pc Kindling: +60 ATK · +200 HP'
        },
        {
          count: 6, stats: { atk: 90, def: 45, maxHp: 360, maxMp: 160, speed: 0.25 },
          label: '6件「星海同频」：攻+90 · 防+45 · 血+360 · 蓝+160 · 速+25%',
          labelEn: '6pc Star Resonance: +90 ATK · +45 DEF · +360 HP · +160 MP · +25% SPD'
        }
      ]
    },
    pyro_abyss: {
      id: 'pyro_abyss',
      clanId: 'pyro',
      icon: '🔥',
      clanName: '炽焰族',
      clanNameEn: 'Pyro Clan',
      name: '炽焰族 · 地心熔岩套装',
      nameEn: 'Pyro · Magma Core Set',
      sourceWorld: '埃及吉萨世界 · 火星红岩基地',
      sourceWorldEn: 'Giza Plateau · Mars Red Rock Base',
      bossName: '黄金星碑守护者 / 炎狱霸主',
      bossNameEn: 'Giza Star-Stele / Magma Overlord',
      totalPieces: 6,
      available: true,
      bonuses: [
        {
          count: 2,
          stats: { atk: 24, def: 0, maxHp: 35, maxMp: 0, speed: 0 },
          label: '2件：攻击+24 · 气血+35',
          labelEn: '2pc: +24 ATK · +35 HP'
        },
        {
          count: 4,
          stats: { atk: 55, def: 16, maxHp: 120, maxMp: 20, speed: 0.08 },
          label: '4件：攻+55 · 防+16 · 血+120 · 蓝+20 · 速+8%',
          labelEn: '4pc: +55 ATK · +16 DEF · +120 HP · +20 MP · +8% SPD'
        },
        {
          count: 6,
          stats: { atk: 95, def: 34, maxHp: 260, maxMp: 60, speed: 0.18 },
          label: '6件：攻+95 · 防+34 · 血+260 · 蓝+60 · 速+18%',
          labelEn: '6pc: +95 ATK · +34 DEF · +260 HP · +60 MP · +18% SPD'
        }
      ]
    }
  };

  function getSet(setId) {
    return setId ? (EQUIP_SETS[setId] || null) : null;
  }

  function getAllSets() {
    return Object.values(EQUIP_SETS);
  }

  function getSetProgress(playerState) {
    const ownedSet = new Set((playerState && Array.isArray(playerState.ownedEquip)) ? playerState.ownedEquip : []);
    const equipped = (playerState && playerState.equipped) || {};
    const allItems = getAllItems();

    return Object.values(EQUIP_SETS).map((set) => {
      const ownedCount = allItems.filter((it) => it.setId === set.id && ownedSet.has(it.id)).length;
      let equippedCount = 0;
      for (const c of CATEGORIES) {
        const it = getItem(equipped[c.id]);
        if (it && it.setId === set.id) equippedCount += 1;
      }
      const activeBonuses = (set.bonuses || []).filter((b) => equippedCount >= b.count);
      return {
        set,
        ownedCount,
        equippedCount,
        activeBonuses
      };
    });
  }

  function isRefinable(item) {
    return Boolean(item && (item.refinable || item.bossDropOnly || item.setId));
  }

  function getAllowedCenterCrystals(item) {
    if (!item) return ['crystal_arcane', 'crystal_star'];
    const clanId = item.clanId || (item.setId && EQUIP_SETS[item.setId] ? EQUIP_SETS[item.setId].clanId : null);
    if (clanId === 'dragon') return ['crystal_dragon'];
    if (clanId === 'celestial') return ['crystal_celestial'];
    if (clanId === 'elf') return ['crystal_elf'];
    if (clanId === 'pyro') return ['crystal_pyro'];
    if (clanId === 'crystal_energy') return ['crystal_energy'];
    return ['crystal_arcane', 'crystal_star'];
  }

  function getRefinedItemStats(item, refineRec) {
    const base = (item && item.stats) || {};
    const mult = 1 + ((refineRec && Number(refineRec.bonusPct) > 0) ? Number(refineRec.bonusPct) / 100 : 0);
    return {
      atk: base.atk ? Math.round(base.atk * mult) : 0,
      def: base.def ? Math.round(base.def * mult) : 0,
      maxHp: base.maxHp ? Math.round(base.maxHp * mult) : 0,
      maxMp: base.maxMp ? Math.round(base.maxMp * mult) : 0,
      speed: base.speed ? Math.round(base.speed * mult * 1000) / 1000 : 0,
      canFly: Boolean(base.canFly),
      canTeleport: Boolean(base.canTeleport)
    };
  }

  function computeHabitBonusValues(level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    const baseAtk = 20 + (lv - 1) * 3;
    const baseMp = 60 + (lv - 1) * 10;
    const baseHp = 100 + (lv - 1) * 15;
    return {
      speedPct: 5,
      atk: Math.max(4, Math.round(baseAtk * 0.20)),
      mp: Math.max(15, Math.round(baseMp * 0.25)),
      hp: Math.max(20, Math.round(baseHp * 0.20))
    };
  }

  function computeStats(playerState) {
    const baseMaxHp = (playerState && playerState.maxHp) || 100;
    const baseMaxMp = (playerState && playerState.maxMp) || 60;
    const equipped = (playerState && playerState.equipped) || {};
    const refines = (playerState && playerState.equipRefines) || {};

    let atkBonus = 0;
    let defBonus = 0;
    let hpBonus = 0;
    let mpBonus = 0;
    let speedBonus = 0;
    let canFly = false;
    let canTeleport = false;
    const equippedSetCounts = {};

    for (const c of CATEGORIES) {
      const id = equipped[c.id];
      const item = getItem(id);
      if (!item || !item.stats) continue;
      const rs = getRefinedItemStats(item, refines[item.id]);
      atkBonus += rs.atk || 0;
      defBonus += rs.def || 0;
      hpBonus += rs.maxHp || 0;
      mpBonus += rs.maxMp || 0;
      speedBonus += rs.speed || 0;
      if (rs.canFly) canFly = true;
      if (rs.canTeleport) canTeleport = true;
      if (item.setId) {
        equippedSetCounts[item.setId] = (equippedSetCounts[item.setId] || 0) + 1;
      }
    }

    const activeSets = [];
    for (const [setId, eqCount] of Object.entries(equippedSetCounts)) {
      const setDef = EQUIP_SETS[setId];
      if (!setDef || !Array.isArray(setDef.bonuses)) continue;
      const unlockedTiers = setDef.bonuses.filter((b) => eqCount >= b.count);
      if (unlockedTiers.length > 0) {
        for (const tier of unlockedTiers) {
          const s = tier.stats || {};
          atkBonus += s.atk || 0;
          defBonus += s.def || 0;
          hpBonus += s.maxHp || 0;
          mpBonus += s.maxMp || 0;
          speedBonus += s.speed || 0;
        }
        activeSets.push({
          set: setDef,
          equippedCount: eqCount,
          highestTier: unlockedTiers[unlockedTiers.length - 1],
          unlockedTiers
        });
      }
    }

    const habits = (playerState && playerState.habitState) || {};
    const hVals = computeHabitBonusValues(playerState && playerState.level);
    const habitBonuses = [];
    if (habits.bagOrganized) {
      speedBonus += hVals.speedPct / 100;
      habitBonuses.push({ id: 'backpack', label: `🎒 整洁行囊 +${hVals.speedPct}% 移速`, labelEn: `🎒 Organized Pack +${hVals.speedPct}% SPD` });
    }
    if (habits.toolsTidy) {
      atkBonus += hVals.atk;
      habitBonuses.push({ id: 'tools', label: `🧰 工具归位 +${hVals.atk} 攻击`, labelEn: `🧰 Tools Returned +${hVals.atk} ATK` });
    }
    if (habits.scheduleActive) {
      mpBonus += hVals.mp;
      habitBonuses.push({ id: 'schedule', label: `📅 时间规划 +${hVals.mp} 灵力上限`, labelEn: `📅 Daily Schedule +${hVals.mp} Max MP` });
    }
    if (habits.routineAligned) {
      hpBonus += hVals.hp;
      habitBonuses.push({ id: 'routine', label: `🌙 规律作息 +${hVals.hp} 气血上限`, labelEn: `🌙 Steady Rhythm +${hVals.hp} Max HP` });
    }

    let mentalControlBonus = 0;
    if (habits.breathingActive) {
      const breathMpBonus = Math.max(18, Math.round((baseMaxMp + mpBonus) * 0.30));
      mpBonus += breathMpBonus;
      mentalControlBonus = 0.50;
      habitBonuses.push({
        id: 'breathing',
        label: `🧘 静心箱式呼吸 +30% 灵力(+${breathMpBonus}) · +50% 精神控制`,
        labelEn: `🧘 Box Breathing +30% MP(+${breathMpBonus}) · +50% Mind Control`
      });
    }

    return {
      atkBonus,
      defBonus,
      hpBonus,
      mpBonus,
      speedBonus,
      speedMult: 1 + speedBonus,
      effectiveMaxHp: baseMaxHp + hpBonus,
      effectiveMaxMp: baseMaxMp + mpBonus,
      canFly,
      canTeleport,
      mentalControlBonus,
      activeSets,
      habitBonuses
    };
  }

  function clearExistingMounts(avatar) {
    if (!avatar || !avatar.root) return;
    const toRemove = [];
    avatar.root.traverse((obj) => {
      if (obj.userData && obj.userData.__ghibliEquipMount) {
        toRemove.push(obj);
      }
      if (obj.userData && obj.userData.__hiddenForEquipBoot) {
        obj.visible = true;
        delete obj.userData.__hiddenForEquipBoot;
      }
    });
    for (const m of toRemove) {
      if (m.parent) m.parent.remove(m);
    }
  }

  function tagMount(obj) {
    obj.userData = obj.userData || {};
    obj.userData.__ghibliEquipMount = true;
    return obj;
  }

  function applyToAvatar(THREE, avatar, equippedMap) {
    if (!avatar || !avatar.rig) return { update: () => {} };
    clearExistingMounts(avatar);

    const rig = avatar.rig;
    const prof = AVATAR_PROFILES[avatar.id] || (avatar.isGlb ? AVATAR_PROFILES['glb-default'] : AVATAR_PROFILES['casual-girl']);
    const eq = equippedMap || {};
    const cat = getCatalog();
    const updaters = [];

    // 1. Weapon -> Waist-sheathed holster on hip (never hand-held, prevents head/body clipping while running)
    const wpItem = getItem(eq.weapon);
    const weaponParent = rig.waistPivot || rig.bodyPivot;
    if (wpItem && cat.weapon && weaponParent) {
      const holsterGroup = tagMount(new THREE.Group());
      const wPos = prof.waistWeaponPos || [0.225, 0.505, 0.025];
      holsterGroup.position.set(wPos[0], rig.waistPivot ? 0 : wPos[1], wPos[2]);
      holsterGroup.rotation.order = 'YXZ';

      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.78 });
      const buckleMat = new THREE.MeshStandardMaterial({ color: 0xd9b15f, metalness: 0.7, roughness: 0.3 });
      const beltLoop = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 18), leatherMat);
      beltLoop.rotation.y = Math.PI / 2;
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.036), buckleMat);
      clasp.position.set(-0.016, 0.012, 0);
      holsterGroup.add(beltLoop, clasp);

      const wpMesh = cat.weapon.buildMesh(THREE, wpItem);
      const isLongPole = wpItem.modelType === 'staff' || wpItem.modelType === 'spear';
      if (isLongPole) {
        wpMesh.position.set(0, 0, -0.26);
        holsterGroup.rotation.set(0.36, Math.PI - 0.24, 0.10);
      } else {
        wpMesh.position.set(0, 0, -0.05);
        holsterGroup.rotation.set(0.42, Math.PI - 0.22, 0.08);
      }
      holsterGroup.add(wpMesh);
      holsterGroup.scale.setScalar(prof.waistWeaponScale || 1.0);
      weaponParent.add(holsterGroup);
    }

    // 2. Top -> bodyPivot torso
    const topItem = getItem(eq.top);
    if (topItem && cat.top && rig.bodyPivot) {
      const mesh = tagMount(cat.top.buildMesh(THREE, topItem));
      mesh.position.set(...prof.torsoPos);
      mesh.scale.set(...prof.torsoScale);
      rig.bodyPivot.add(mesh);
    }

    // 3. Pants -> leftLeg + rightLeg
    const pantsItem = getItem(eq.pants);
    if (pantsItem && cat.pants && rig.leftLeg && rig.rightLeg) {
      const legL = prof.legUseHipPivot ? rig.leftLeg.hipPivot : rig.leftLeg;
      const legR = prof.legUseHipPivot ? rig.rightLeg.hipPivot : rig.rightLeg;
      if (legL && legR) {
        const mL = tagMount(cat.pants.buildLegMesh(THREE, pantsItem));
        const mR = tagMount(cat.pants.buildLegMesh(THREE, pantsItem));
        mL.position.set(0, prof.legOffsetY, 0);
        mR.position.set(0, prof.legOffsetY, 0);
        legL.add(mL);
        legR.add(mR);
      }
    }

    // 4. Boots -> leftShoe + rightShoe (replaces stock shoe meshes cleanly)
    const bootItem = getItem(eq.boots);
    if (bootItem && cat.boots && rig.leftShoe && rig.rightShoe) {
      [
        { shoe: rig.leftShoe, side: -1 },
        { shoe: rig.rightShoe, side: 1 }
      ].forEach(({ shoe, side }) => {
        for (const ch of shoe.children) {
          if (!ch.userData || !ch.userData.__ghibliEquipMount) {
            if (ch.visible) {
              ch.visible = false;
              ch.userData = ch.userData || {};
              ch.userData.__hiddenForEquipBoot = true;
            }
          }
        }
        const m = tagMount(cat.boots.buildFootMesh(THREE, bootItem, side));
        shoe.add(m);
      });
    }

    // 5. Flyer -> bodyPivot back
    const flyItem = getItem(eq.flyer);
    if (flyItem && cat.flyer && rig.bodyPivot) {
      const fullSet = flyItem.setId && CATEGORIES.every(({ id }) => getItem(eq[id])?.setId === flyItem.setId);
      const built = cat.flyer.buildMesh(THREE, flyItem, fullSet);
      const mesh = tagMount(built.group);
      mesh.position.set(...prof.backPos);
      if (prof.backScale) mesh.scale.setScalar(prof.backScale);
      rig.bodyPivot.add(mesh);
      if (typeof built.update === 'function') updaters.push(built.update);
    }

    // 6. Accessory -> back / leftHand / bothHands / head
    const accItem = getItem(eq.accessory);
    if (accItem && cat.accessory) {
      const built = cat.accessory.buildSubMeshes(THREE, accItem);
      if (built.target === 'back' && rig.bodyPivot) {
        const m = tagMount(built.primary);
        m.position.set(...prof.backPos);
        if (prof.backScale) m.scale.setScalar(prof.backScale);
        rig.bodyPivot.add(m);
      } else if (built.target === 'leftHand' && rig.leftArm && rig.leftArm.elbowPivot) {
        const m = tagMount(built.primary);
        m.position.set(...prof.leftHandPos);
        rig.leftArm.elbowPivot.add(m);
      } else if (built.target === 'bothHands' && rig.leftArm && rig.rightArm) {
        const mL = tagMount(built.left);
        const mR = tagMount(built.right);
        mL.position.set(...prof.leftHandPos);
        mR.position.set(...prof.rightHandPos);
        rig.leftArm.elbowPivot.add(mL);
        rig.rightArm.elbowPivot.add(mR);
      } else if (built.target === 'head' && rig.headPivot) {
        const m = tagMount(built.primary);
        m.position.set(...prof.headPos);
        m.scale.setScalar(prof.headScale || 1);
        rig.headPivot.add(m);
      }
    }

    return {
      update(dt, elapsed, isFlying) {
        for (const fn of updaters) {
          fn(dt, elapsed, isFlying);
        }
      }
    };
  }

  global.GHIBLI_EQUIP = {
    CATEGORIES,
    AVATAR_PROFILES,
    EQUIP_SETS,
    getAllItems,
    getByCategory,
    getItem,
    getSet,
    getAllSets,
    getSetProgress,
    isRefinable,
    getAllowedCenterCrystals,
    getRefinedItemStats,
    computeHabitBonusValues,
    computeStats,
    applyToAvatar,
    clearExistingMounts
  };
})(window);
