(function (global) {
  'use strict';

  const PANTS = [
    {
      id: 'pants_traveler',
      slot: 'pants',
      name: '山野帆布护腿',
      nameEn: 'Meadow Canvas Greaves',
      icon: '👖',
      price: 20,
      stats: { atk: 0, def: 3, maxHp: 10, maxMp: 0, speed: 0 },
      primaryColor: 0x7b6348,
      accentColor: 0xd9b87a,
      emissive: 0x000000,
      desc: '结实耐磨的山林绑腿护膝（防御 +3，气血 +10）。',
      descEn: 'Sturdy meadow canvas wraps and knee pads (+3 DEF, +10 Max HP).'
    },
    {
      id: 'pants_forest_greaves',
      slot: 'pants',
      name: '翠影皮护裤',
      nameEn: 'Verdant Leather Leggings',
      icon: '🟩',
      price: 60,
      stats: { atk: 0, def: 7, maxHp: 20, maxMp: 0, speed: 0.02 },
      primaryColor: 0x3b7a57,
      accentColor: 0xe6c878,
      emissive: 0x0c2416,
      desc: '染成青翠色的游侠护腿，柔韧轻盈（防御 +7，气血 +20）。',
      descEn: 'Supple forest-dyed ranger leggings (+7 DEF, +20 Max HP).'
    },
    {
      id: 'pants_gale_leggings',
      slot: 'pants',
      name: '苍风胫甲',
      nameEn: 'Galewind Cuisses',
      icon: '💠',
      price: 115,
      stats: { atk: 0, def: 11, maxHp: 30, maxMp: 5, speed: 0.04 },
      primaryColor: 0x4888b8,
      accentColor: 0xdaf2ff,
      emissive: 0x16324d,
      desc: '流线型风纹合金护腿（防御 +11，气血 +30，灵力 +5）。',
      descEn: 'Aerodynamic sky-alloy leg plates (+11 DEF, +30 Max HP, +5 MP).'
    },
    {
      id: 'pants_iron_tassets',
      slot: 'pants',
      name: '磐石锻铁护腿',
      nameEn: 'Ironbark Tassets',
      icon: '⛓️',
      price: 185,
      stats: { atk: 0, def: 16, maxHp: 45, maxMp: 0, speed: 0 },
      primaryColor: 0x626b7a,
      accentColor: 0xe0aa4c,
      emissive: 0x181c24,
      desc: '厚实的锻铁腿甲，抵挡野兽冲撞（防御 +16，气血 +45）。',
      descEn: 'Heavy forged tassets built to absorb beast charges (+16 DEF, +45 Max HP).'
    },
    {
      id: 'pants_star_cuisses',
      slot: 'pants',
      refinable: true,
      name: '星轨龙鳞战裤',
      nameEn: 'Starscale Battle Greaves',
      icon: '🌟',
      price: 270,
      stats: { atk: 2, def: 22, maxHp: 65, maxMp: 10, speed: 0.05 },
      primaryColor: 0x4954a6,
      accentColor: 0xffd978,
      emissive: 0x20286b,
      desc: '星芒鳞片编织的高阶战裤（防御 +22，气血 +65，速度 +5%）。',
      descEn: 'Starlight-scaled leg armor for elite explorers (+22 DEF, +65 Max HP).'
    },
    {
      id: 'pants_rift_greaves',
      slot: 'pants',
      bossDropOnly: true,
      refinable: true,
      setId: 'dragon_rift',
      clanId: 'dragon',
      dropSource: '时空守卫 · 苍岚魔龙',
      dropSourceEn: 'Portal Warden · Zephyr Wyrm',
      rarity: 'legendary',
      name: '苍岚龙鳞护腿',
      nameEn: 'Rift Wyrm Scale Greaves',
      icon: '🐉',
      price: 0,
      stats: { atk: 5, def: 28, maxHp: 95, maxMp: 20, speed: 0.06 },
      primaryColor: 0x0e5a7a,
      accentColor: 0xffd56b,
      emissive: 0x07344a,
      desc: '【中级大Boss专属掉落】沧澜青金龙鳞铸造的时空战裤（攻击 +5，防御 +28，气血 +95，灵力 +20，速度 +6%）。',
      descEn: '[Boss Exclusive Drop] Chrono dragon-scale greaves (+5 ATK, +28 DEF, +95 Max HP, +20 MP, +6% SPD).'
    },
    {
      id: 'pants_celestial_greaves',
      slot: 'pants',
      bossDropOnly: true,
      refinable: true,
      setId: 'celestial_ward',
      clanId: 'celestial',
      dropSource: '天界圣殿守卫 · 穹霄神使',
      dropSourceEn: 'Celestial Gate Guardian',
      rarity: 'legendary',
      name: '穹霄云纹胫甲',
      nameEn: 'Astral Cloud Greaves',
      icon: '☁️',
      price: 0,
      stats: { atk: 4, def: 32, maxHp: 85, maxMp: 40, speed: 0.05 },
      primaryColor: 0xcbe8ff,
      accentColor: 0xffdf78,
      emissive: 0x3376cc,
      desc: '【天界大Boss专属掉落】刻满云霄星纹的圣卫胫甲（攻击 +4，防御 +32，气血 +85，灵力 +40，速度 +5%）。',
      descEn: '[Boss Exclusive Drop] Cloud-etched celestial leg plates (+4 ATK, +32 DEF, +85 Max HP, +40 MP, +5% SPD).'
    },
    {
      id: 'pants_sylvan_leggings',
      slot: 'pants',
      bossDropOnly: true,
      refinable: true,
      setId: 'elf_sylvan',
      clanId: 'elf',
      dropSource: '古林圣灵守卫 · 翠影妖精王',
      dropSourceEn: 'Sylvan Elder Guardian',
      rarity: 'legendary',
      name: '翠林灵藤护腿',
      nameEn: 'Sylvan Vine Greaves',
      icon: '🌿',
      price: 0,
      stats: { atk: 5, def: 24, maxHp: 90, maxMp: 30, speed: 0.09 },
      primaryColor: 0x2b7a4f,
      accentColor: 0xffc6df,
      emissive: 0x185c38,
      desc: '【精灵大Boss专属掉落】古林圣藤缠绕的轻盈灵护腿（攻击 +5，防御 +24，气血 +90，灵力 +30，速度 +9%）。',
      descEn: '[Boss Exclusive Drop] Agile vine-woven forest greaves (+5 ATK, +24 DEF, +90 Max HP, +30 MP, +9% SPD).'
    },
    {
      id: 'crystal_energy_pants', slot: 'pants',
      bossDropOnly: true, refinable: true, setId: 'crystal_energy', clanId: 'crystal_energy',
      dropSource: '阿尔法 · 星冠古树', dropSourceEn: 'Planet Alpha · Starcrown',
      rarity: 'legendary', name: '星根织光裤', nameEn: 'Starroot Lightweave', icon: '🌿', price: 0,
      stats: { def: 60, maxHp: 360 },
      primaryColor: 0x285759, accentColor: 0xc6ffc1, emissive: 0x179774,
      desc: '星根把林间的光织成丝线。防御 +60，气血上限 +360。',
      descEn: 'Starbound roots weave forest light into thread. +60 DEF, +360 HP.'
    },
    {
      id: 'pants_pyro_greaves',
      slot: 'pants',
      bossDropOnly: true,
      refinable: true,
      setId: 'pyro_abyss',
      clanId: 'pyro',
      dropSource: '地心炽焰魔君 · 炎狱霸主',
      dropSourceEn: 'Abyssal Magma Overlord',
      rarity: 'legendary',
      name: '炽焰熔岩胫甲',
      nameEn: 'Abyssal Magma Greaves',
      icon: '🔥',
      price: 0,
      stats: { atk: 10, def: 28, maxHp: 110, maxMp: 10, speed: 0.04 },
      primaryColor: 0x3d1c18,
      accentColor: 0xff6e28,
      emissive: 0xa6260d,
      desc: '【炽焰大Boss专属掉落】熔核锻造的炎魔重装胫甲（攻击 +10，防御 +28，气血 +110，灵力 +10，速度 +4%）。',
      descEn: '[Boss Exclusive Drop] Magma-tempered obsidian leg armor (+10 ATK, +28 DEF, +110 Max HP, +10 MP, +4% SPD).'
    }
  ];

  function buildLegMesh(THREE, item) {
    const g = new THREE.Group();
    const legMat = new THREE.MeshStandardMaterial({
      color: item.primaryColor,
      emissive: new THREE.Color(item.emissive || 0x000000),
      emissiveIntensity: item.emissive ? 0.35 : 0,
      metalness: 0.4,
      roughness: 0.45
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: item.accentColor || 0xe6c878,
      metalness: 0.55,
      roughness: 0.3
    });

    const wrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.074, 0.22, 14),
      legMat
    );
    g.add(wrap);

    const kneeGuard = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 8),
      trimMat
    );
    kneeGuard.scale.set(1.0, 0.85, 0.65);
    kneeGuard.position.set(0, -0.06, 0.068);
    g.add(kneeGuard);

    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.012, 6, 16),
      trimMat
    );
    strap.rotation.x = Math.PI / 2;
    strap.position.y = 0.06;
    g.add(strap);

    return g;
  }

  global.GHIBLI_EQUIP_CATALOG = global.GHIBLI_EQUIP_CATALOG || {};
  global.GHIBLI_EQUIP_CATALOG.pants = {
    slot: 'pants',
    items: PANTS,
    buildLegMesh
  };
})(window);
