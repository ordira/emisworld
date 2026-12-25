(function (global) {
  'use strict';

  const TOPS = [
    {
      id: 'top_linen_vest',
      slot: 'top',
      style: 'vest',
      name: '旅人亚麻护胸',
      nameEn: 'Traveler Linen Vest',
      icon: '🦺',
      price: 25,
      stats: { atk: 0, def: 4, maxHp: 15, maxMp: 0, speed: 0 },
      primaryColor: 0x6b9b6e,
      accentColor: 0xd9b36c,
      emissive: 0x000000,
      desc: '轻柔透气的风谷冒险背心（防御 +4，气血上限 +15）。',
      descEn: 'Breathable green valley vest with leather trim (+4 DEF, +15 Max HP).'
    },
    {
      id: 'top_ranger_tunic',
      slot: 'top',
      style: 'tunic',
      name: '游侠青风皮甲',
      nameEn: 'Gale Ranger Cuirass',
      icon: '🧥',
      price: 75,
      stats: { atk: 2, def: 8, maxHp: 25, maxMp: 0, speed: 0.02 },
      primaryColor: 0x3b785f,
      accentColor: 0xe6c878,
      emissive: 0x0f2b1e,
      desc: '附带护肩的草地游侠软甲（防御 +8，气血 +25，攻击 +2）。',
      descEn: 'Reinforced forest ranger leather armor (+8 DEF, +25 Max HP, +2 ATK).'
    },
    {
      id: 'top_wind_cuirass',
      slot: 'top',
      style: 'plate',
      name: '风行轻甲',
      nameEn: 'Windrunner Halfplate',
      icon: '🛡️',
      price: 130,
      stats: { atk: 0, def: 13, maxHp: 40, maxMp: 5, speed: 0.03 },
      primaryColor: 0x56a3d9,
      accentColor: 0xf7e8b2,
      emissive: 0x163859,
      desc: '青蓝轻合金胸甲，兼具优雅外观与坚固防护（防御 +13，气血 +40）。',
      descEn: 'Sky-blue alloy chestplate with gold trim (+13 DEF, +40 Max HP).'
    },
    {
      id: 'top_amber_plate',
      slot: 'top',
      style: 'plate',
      refinable: true,
      name: '岩熊琥珀重甲',
      nameEn: 'Amber Vanguard Plate',
      icon: '🔶',
      price: 200,
      stats: { atk: 2, def: 19, maxHp: 60, maxMp: 0, speed: 0 },
      primaryColor: 0xc97b38,
      accentColor: 0xffe49e,
      emissive: 0x452208,
      desc: '镶嵌森林琥珀的高级战甲（防御 +19，气血上限 +60）。',
      descEn: 'Amber-forged heavy breastplate built against fierce beasts (+19 DEF, +60 Max HP).'
    },
    {
      id: 'top_starlight_robe',
      slot: 'top',
      style: 'robe',
      refinable: true,
      name: '星辉守望法袍',
      nameEn: 'Starlight Guardian Coat',
      icon: '✨',
      price: 290,
      stats: { atk: 4, def: 24, maxHp: 80, maxMp: 20, speed: 0.04 },
      primaryColor: 0x485ca8,
      accentColor: 0x99f2ff,
      emissive: 0x1e2c6b,
      desc: '流淌微光的守望者礼装战甲，全面守护全身（防御 +24，气血 +80，灵力 +20）。',
      descEn: 'Luminous guardian battle coat weaving arcane ward (+24 DEF, +80 HP, +20 MP).'
    },
    {
      id: 'top_chrono_aegis',
      slot: 'top',
      style: 'plate',
      bossDropOnly: true,
      refinable: true,
      setId: 'dragon_rift',
      clanId: 'dragon',
      dropSource: '时空守卫 · 苍岚魔龙',
      dropSourceEn: 'Portal Warden · Zephyr Wyrm',
      rarity: 'legendary',
      name: '苍岚时空圣甲',
      nameEn: 'Chrono Aegis Plate',
      icon: '🛡️',
      price: 0,
      stats: { atk: 6, def: 32, maxHp: 120, maxMp: 30, speed: 0.05 },
      primaryColor: 0x0e5a7a,
      accentColor: 0xffd56b,
      emissive: 0x07344a,
      desc: '【中级大Boss专属掉落】时空守卫遗留的沧澜青金重甲（防御 +32，气血上限 +120，灵力 +30，攻击 +6）。',
      descEn: '[Boss Exclusive Drop] Ancient chrono-forged heavy breastplate (+32 DEF, +120 Max HP, +30 MP, +6 ATK).'
    },
    {
      id: 'top_celestial_aegis',
      slot: 'top',
      style: 'plate',
      bossDropOnly: true,
      refinable: true,
      setId: 'celestial_ward',
      clanId: 'celestial',
      dropSource: '天界圣殿守卫 · 穹霄神使',
      dropSourceEn: 'Celestial Gate Guardian',
      rarity: 'legendary',
      name: '穹霄圣羽圣铠',
      nameEn: 'Astral Seraph Aegis',
      icon: '🪽',
      price: 0,
      stats: { atk: 4, def: 38, maxHp: 110, maxMp: 55, speed: 0.05 },
      primaryColor: 0xdff2ff,
      accentColor: 0xffdf78,
      emissive: 0x3b86e8,
      desc: '【天界大Boss专属掉落】刻有星辰圣印的仙界金银胸甲（防御 +38，气血 +110，灵力 +55，攻击 +4，速度 +5%）。',
      descEn: '[Boss Exclusive Drop] Astral seraph breastplate blessed with celestial ward (+38 DEF, +110 HP, +55 MP, +4 ATK, +5% SPD).'
    },
    {
      id: 'top_sylvan_vestment',
      slot: 'top',
      style: 'robe',
      bossDropOnly: true,
      refinable: true,
      setId: 'elf_sylvan',
      clanId: 'elf',
      dropSource: '古林圣灵守卫 · 翠影妖精王',
      dropSourceEn: 'Sylvan Elder Guardian',
      rarity: 'legendary',
      name: '翠林圣叶法衣',
      nameEn: 'Sylvan Leaf Vestment',
      icon: '🍃',
      price: 0,
      stats: { atk: 6, def: 28, maxHp: 115, maxMp: 40, speed: 0.10 },
      primaryColor: 0x2f8f5c,
      accentColor: 0xf7d688,
      emissive: 0x1a6b42,
      desc: '【精灵大Boss专属掉落】碧叶花丝编织的精灵礼装战衣（防御 +28，气血 +115，灵力 +40，攻击 +6，速度 +10%）。',
      descEn: '[Boss Exclusive Drop] Living emerald leaf battle vestment (+28 DEF, +115 HP, +40 MP, +6 ATK, +10% SPD).'
    },
    {
      id: 'crystal_energy_top', slot: 'top', style: 'plate',
      bossDropOnly: true, refinable: true, setId: 'crystal_energy', clanId: 'crystal_energy',
      dropSource: '亚特兰蒂斯 · 无尽回声', dropSourceEn: 'Atlantis · Endless Echo',
      rarity: 'legendary', name: '白玉潮纹甲', nameEn: 'White Jade Tideplate', icon: '🐚', price: 0,
      stats: { def: 72, maxHp: 320 },
      primaryColor: 0xdcfff3, accentColor: 0x32b8c9, emissive: 0x4b9dab,
      desc: '白玉甲上的水纹会随潮声起伏。防御 +72，气血上限 +320。',
      descEn: 'The tide moves through white jade. +72 DEF, +320 HP.'
    },
    {
      id: 'top_pyro_plate',
      slot: 'top',
      style: 'plate',
      bossDropOnly: true,
      refinable: true,
      setId: 'pyro_abyss',
      clanId: 'pyro',
      dropSource: '地心炽焰魔君 · 炎狱霸主',
      dropSourceEn: 'Abyssal Magma Overlord',
      rarity: 'legendary',
      name: '炽焰黑曜重铠',
      nameEn: 'Abyssal Obsidian Plate',
      icon: '🌋',
      price: 0,
      stats: { atk: 12, def: 34, maxHp: 140, maxMp: 15, speed: 0.03 },
      primaryColor: 0x3a1c1a,
      accentColor: 0xff7b2e,
      emissive: 0xb82c10,
      desc: '【炽焰大Boss专属掉落】流淌熔岩火纹的玄铁重铠（攻击 +12，防御 +34，气血 +140，灵力 +15，速度 +3%）。',
      descEn: '[Boss Exclusive Drop] Molten obsidian armor forged in deep magma (+12 ATK, +34 DEF, +140 HP, +15 MP, +3% SPD).'
    }
  ];

  function buildMesh(THREE, item) {
    const g = new THREE.Group();
    const mainMat = new THREE.MeshStandardMaterial({
      color: item.primaryColor,
      emissive: new THREE.Color(item.emissive || 0x000000),
      emissiveIntensity: item.emissive ? 0.35 : 0,
      metalness: item.style === 'plate' ? 0.55 : 0.18,
      roughness: item.style === 'plate' ? 0.34 : 0.62
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: item.accentColor || 0xe6c878,
      metalness: 0.55,
      roughness: 0.35
    });

    // Chest overlay shell wrapping cleanly outside base shirt without z-fighting
    const chest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.168, 0.186, 0.30, 18, 1, false),
      mainMat
    );
    chest.scale.set(1.02, 1.0, 0.82);
    g.add(chest);

    // Golden/accent belt & emblem buckle
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.192, 0.194, 0.05, 18),
      trimMat
    );
    belt.scale.set(1.02, 1, 0.83);
    belt.position.y = -0.12;
    g.add(belt);

    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), trimMat);
    emblem.position.set(0, 0.04, 0.155);
    g.add(emblem);

    if (item.style === 'plate' || item.style === 'tunic' || item.style === 'robe') {
      for (const side of [-1, 1]) {
        const pauldron = new THREE.Mesh(
          new THREE.SphereGeometry(0.072, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
          mainMat
        );
        pauldron.position.set(side * 0.19, 0.125, 0);
        pauldron.rotation.z = -side * 0.45;
        g.add(pauldron);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 6, 16), trimMat);
        rim.position.set(side * 0.19, 0.105, 0);
        rim.rotation.x = Math.PI / 2;
        rim.rotation.y = side * 0.45;
        g.add(rim);
      }
    }

    return g;
  }

  global.GHIBLI_EQUIP_CATALOG = global.GHIBLI_EQUIP_CATALOG || {};
  global.GHIBLI_EQUIP_CATALOG.top = {
    slot: 'top',
    items: TOPS,
    buildMesh
  };
})(window);
