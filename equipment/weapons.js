(function (global) {
  'use strict';

  const WEAPONS = [
    {
      id: 'wp_wood_sword',
      slot: 'weapon',
      modelType: 'sword',
      name: '橡木风剑',
      nameEn: 'Oak Wind Sword',
      icon: '🗡️',
      price: 20,
      stats: { atk: 6, def: 0, maxHp: 0, maxMp: 0, speed: 0 },
      primaryColor: 0x9b6b43,
      accentColor: 0xe6c88a,
      emissive: 0x000000,
      length: 0.56,
      desc: '河谷旅人入门木剑，轻便顺手（攻击 +6）。',
      descEn: 'Light oak training sword favored by young valley travelers (+6 ATK).'
    },
    {
      id: 'wp_iron_blade',
      slot: 'weapon',
      modelType: 'sword',
      name: '精钢短剑',
      nameEn: 'Tempered Steel Blade',
      icon: '⚔️',
      price: 65,
      stats: { atk: 11, def: 0, maxHp: 0, maxMp: 0, speed: 0 },
      primaryColor: 0xc8d4e0,
      accentColor: 0x4b749f,
      emissive: 0x162438,
      length: 0.62,
      desc: '千锤百炼的集市精钢剑，剑刃清亮（攻击 +11）。',
      descEn: 'Crisp forged market steel blade with balanced guard (+11 ATK).'
    },
    {
      id: 'wp_wind_saber',
      slot: 'weapon',
      modelType: 'saber',
      name: '青风弯刀',
      nameEn: 'Emerald Gale Saber',
      icon: '🌀',
      price: 110,
      stats: { atk: 16, def: 0, maxHp: 0, maxMp: 0, speed: 0.04 },
      primaryColor: 0x7df5be,
      accentColor: 0xf4c86a,
      emissive: 0x249664,
      length: 0.68,
      desc: '附带微风灵韵的弧形青风刃（攻击 +16，速度 +4%）。',
      descEn: 'Curved emerald gale saber humming with wind magic (+16 ATK, +4% SPD).'
    },
    {
      id: 'wp_flame_staff',
      slot: 'weapon',
      modelType: 'staff',
      name: '炽焰魔杖',
      nameEn: 'Embercaster Staff',
      icon: '🔥',
      price: 155,
      stats: { atk: 20, def: 0, maxHp: 0, maxMp: 12, speed: 0 },
      primaryColor: 0x6e442b,
      accentColor: 0xff7629,
      emissive: 0xe64815,
      length: 0.88,
      desc: '镶嵌火灵晶石的短杖，大幅增强攻势与灵力（攻击 +20，灵力 +12）。',
      descEn: 'Crystal-crowned ember staff amplifying strikes and mana (+20 ATK, +12 MP).'
    },
    {
      id: 'wp_jade_spear',
      slot: 'weapon',
      modelType: 'spear',
      refinable: true,
      name: '翠林长枪',
      nameEn: 'Verdant Halberd Spear',
      icon: '🔱',
      price: 210,
      stats: { atk: 24, def: 2, maxHp: 10, maxMp: 0, speed: 0 },
      primaryColor: 0x5c422c,
      accentColor: 0x5cf0c5,
      emissive: 0x1e8a70,
      length: 0.96,
      desc: '锋锐修长的森林守护战枪（攻击 +24，防御 +2，气血 +10）。',
      descEn: 'Long forest guardian spear with jade tip (+24 ATK, +2 DEF, +10 HP).'
    },
    {
      id: 'wp_star_greatsword',
      slot: 'weapon',
      modelType: 'greatsword',
      refinable: true,
      name: '星辰重剑',
      nameEn: 'Starlight Greatsword',
      icon: '✨',
      price: 320,
      stats: { atk: 32, def: 3, maxHp: 15, maxMp: 10, speed: 0 },
      primaryColor: 0x99d9ff,
      accentColor: 0xffd56b,
      emissive: 0x3b86e8,
      length: 0.86,
      desc: '凝聚星辉的传奇重剑，挥舞时星芒流转（攻击 +32，防御 +3，血蓝 +15/+10）。',
      descEn: 'Radiant starforged greatsword crackling with azure light (+32 ATK, +3 DEF).'
    },
    {
      id: 'wp_rift_blade',
      slot: 'weapon',
      modelType: 'greatsword',
      bossDropOnly: true,
      refinable: true,
      setId: 'dragon_rift',
      clanId: 'dragon',
      dropSource: '时空守卫 · 苍岚魔龙',
      dropSourceEn: 'Portal Warden · Zephyr Wyrm',
      rarity: 'legendary',
      name: '时空裂隙神剑',
      nameEn: 'Riftbreaker Blade',
      icon: '⚔️',
      price: 0,
      stats: { atk: 46, def: 4, maxHp: 25, maxMp: 20, speed: 0.08 },
      primaryColor: 0x2ec8e8,
      accentColor: 0xffd86b,
      emissive: 0x0c7fa8,
      length: 0.96,
      desc: '【中级大Boss专属掉落】凝聚时空裂隙威能的沧澜青金巨剑（攻击 +46，防御 +4，气血 +25，灵力 +20，速度 +8%）。',
      descEn: '[Boss Exclusive Drop] Cyan-azure & gold rift greatsword forged from time distortion (+46 ATK, +4 DEF, +25 HP, +20 MP, +8% SPD).'
    },
    {
      id: 'wp_merchant_katana',
      slot: 'weapon',
      modelType: 'saber',
      merchantExclusive: true,
      refinable: true,
      name: '流金风雅太刀',
      nameEn: 'Gilded Wind Katana',
      icon: '⚔️',
      price: 260,
      stats: { atk: 28, def: 2, maxHp: 0, maxMp: 10, speed: 0.06 },
      primaryColor: 0xf5d47a,
      accentColor: 0xd94b3b,
      emissive: 0x8f5b12,
      length: 0.80,
      desc: '【集市行商限定 · 可炼化】镶金流光武士太刀，支持五芒星阵精魄炼化（攻击 +28，防御 +2，速度 +6%）。',
      descEn: '[Market Exclusive · Refinable] Gilded wind katana eligible for Pentagram refinement (+28 ATK, +2 DEF, +6% SPD).'
    },
    {
      id: 'wp_celestial_halberd',
      slot: 'weapon',
      modelType: 'spear',
      bossDropOnly: true,
      refinable: true,
      setId: 'celestial_ward',
      clanId: 'celestial',
      dropSource: '天界圣殿守卫 · 穹霄神使',
      dropSourceEn: 'Celestial Gate Guardian',
      rarity: 'legendary',
      name: '天穹圣裁长枪',
      nameEn: 'Astral Judgment Halberd',
      icon: '🔱',
      price: 0,
      stats: { atk: 44, def: 8, maxHp: 20, maxMp: 35, speed: 0.06 },
      primaryColor: 0xe6f4ff,
      accentColor: 0xffdf78,
      emissive: 0x4ba8ff,
      length: 1.0,
      desc: '【天界大Boss专属掉落】凝聚穹霄圣光的苍银战戟（攻击 +44，防御 +8，气血 +20，灵力 +35，速度 +6%）。',
      descEn: '[Boss Exclusive Drop] Celestial silver halberd radiating astral judgment (+44 ATK, +8 DEF, +20 HP, +35 MP, +6% SPD).'
    },
    {
      id: 'wp_sylvan_staff',
      slot: 'weapon',
      modelType: 'staff',
      bossDropOnly: true,
      refinable: true,
      setId: 'elf_sylvan',
      clanId: 'elf',
      dropSource: '古林圣灵守卫 · 翠影妖精王',
      dropSourceEn: 'Sylvan Elder Guardian',
      rarity: 'legendary',
      name: '翠林生命古杖',
      nameEn: 'Sylvan Worldtree Staff',
      icon: '🌿',
      price: 0,
      stats: { atk: 42, def: 4, maxHp: 35, maxMp: 30, speed: 0.12 },
      primaryColor: 0x4fb878,
      accentColor: 0xffb7d8,
      emissive: 0x26b86a,
      length: 0.96,
      desc: '【精灵大Boss专属掉落】桃花古林世界树枝干雕琢的生命法杖（攻击 +42，防御 +4，气血 +35，灵力 +30，速度 +12%）。',
      descEn: '[Boss Exclusive Drop] Ancient worldtree staff pulsing with sylvan mana (+42 ATK, +4 DEF, +35 HP, +30 MP, +12% SPD).'
    },
    {
      id: 'crystal_energy_weapon', slot: 'weapon', modelType: 'saber',
      bossDropOnly: true, refinable: true, setId: 'crystal_energy', clanId: 'crystal_energy',
      dropSource: '熔岩晶洞 · 熔核守望者', dropSourceEn: 'Lava Cavern · Molten Warden',
      rarity: 'legendary', name: '晶核分光刃', nameEn: 'Crystal Core Prism Blade', icon: '🗡️', price: 0,
      stats: { atk: 125, maxMp: 55 },
      primaryColor: 0x80e2ff, accentColor: 0xffce64, emissive: 0x4f8acf, length: 0.96,
      desc: '晶刃将炉火折成两道光。攻击 +125，灵力上限 +55。',
      descEn: 'A crystal blade that splits forgelight in two. +125 ATK, +55 MP.'
    },
    {
      id: 'wp_pyro_greatsword',
      slot: 'weapon',
      modelType: 'greatsword',
      bossDropOnly: true,
      refinable: true,
      setId: 'pyro_abyss',
      clanId: 'pyro',
      dropSource: '地心炽焰魔君 · 炎狱霸主',
      dropSourceEn: 'Abyssal Magma Overlord',
      rarity: 'legendary',
      name: '炽焰熔核巨剑',
      nameEn: 'Abyssal Magma Cleaver',
      icon: '🔥',
      price: 0,
      stats: { atk: 58, def: 4, maxHp: 35, maxMp: 10, speed: 0.04 },
      primaryColor: 0x3b1e1c,
      accentColor: 0xff6b2b,
      emissive: 0xe63c12,
      length: 1.02,
      desc: '【炽焰大Boss专属掉落】地心黑曜熔岩锻造的炎狱巨刃（攻击 +58，防御 +4，气血 +35，灵力 +10，速度 +4%）。',
      descEn: '[Boss Exclusive Drop] Obsidian magma greatsword blazing with abyssal heat (+58 ATK, +4 DEF, +35 HP, +10 MP, +4% SPD).'
    }
  ];

  function buildMesh(THREE, item) {
    const g = new THREE.Group();
    const len = item.length || 0.62;
    const bladeMat = new THREE.MeshStandardMaterial({
      color: item.primaryColor,
      emissive: new THREE.Color(item.emissive || 0x000000),
      emissiveIntensity: item.emissive ? 0.55 : 0,
      metalness: item.modelType === 'staff' ? 0.25 : 0.72,
      roughness: 0.28
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: item.accentColor || 0xe6c88a,
      emissive: new THREE.Color(item.modelType === 'staff' ? (item.accentColor || 0xff7629) : 0x000000),
      emissiveIntensity: item.modelType === 'staff' ? 0.7 : 0.15,
      metalness: 0.6,
      roughness: 0.3
    });

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.13, 10), trimMat);
    grip.rotation.x = Math.PI / 2;
    g.add(grip);

    if (item.modelType === 'staff') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, len, 10), bladeMat);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = len * 0.35;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), trimMat);
      orb.position.z = len * 0.86;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 20), trimMat);
      ring.position.z = len * 0.86;
      g.add(shaft, orb, ring);
    } else if (item.modelType === 'spear') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, len, 10), bladeMat);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = len * 0.32;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 6), trimMat);
      tip.rotation.x = Math.PI / 2;
      tip.position.z = len * 0.88;
      g.add(shaft, tip);
    } else {
      const isHeavy = item.modelType === 'greatsword';
      const isSaber = item.modelType === 'saber';
      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(isHeavy ? 0.22 : 0.14, 0.028, 0.032),
        trimMat
      );
      guard.position.z = 0.075;
      g.add(guard);

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(isHeavy ? 0.075 : 0.038, isHeavy ? 0.022 : 0.016, len),
        bladeMat
      );
      blade.position.z = 0.09 + len * 0.5;
      if (isSaber) {
        blade.rotation.y = 0.08;
        blade.position.x = 0.018;
      }
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(isHeavy ? 0.042 : 0.024, 0.1, 4),
        bladeMat
      );
      tip.rotation.x = Math.PI / 2;
      tip.rotation.z = Math.PI / 4;
      tip.position.z = 0.09 + len + 0.045;
      if (isSaber) tip.position.x = 0.04;
      g.add(blade, tip);
    }

    return g;
  }

  global.GHIBLI_EQUIP_CATALOG = global.GHIBLI_EQUIP_CATALOG || {};
  global.GHIBLI_EQUIP_CATALOG.weapon = {
    slot: 'weapon',
    items: WEAPONS,
    buildMesh
  };
})(window);
