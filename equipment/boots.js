(function (global) {
  'use strict';

  const BOOTS = [
    {
      id: 'boot_leather',
      slot: 'boots',
      winged: false,
      name: '小牛皮漫步靴',
      nameEn: 'Meadow Leather Boots',
      icon: '🥾',
      price: 25,
      stats: { atk: 0, def: 1, maxHp: 0, maxMp: 0, speed: 0.12 },
      primaryColor: 0x8a522e,
      accentColor: 0xf0d290,
      emissive: 0x000000,
      desc: '替换原本鞋子，步履更加轻快稳健（速度 +12%，防御 +1）。',
      descEn: 'Supple stitched boots replacing stock shoes (+12% Speed, +1 DEF).'
    },
    {
      id: 'boot_wind_runners',
      slot: 'boots',
      winged: false,
      name: '疾风旅人靴',
      nameEn: 'Windrunner Boots',
      icon: '👟',
      price: 75,
      stats: { atk: 0, def: 2, maxHp: 0, maxMp: 0, speed: 0.22 },
      primaryColor: 0x3b8f68,
      accentColor: 0xfff0b8,
      emissive: 0x103b28,
      desc: '绿白镶金的山地跑靴，爬坡涉路更快（速度 +22%，防御 +2）。',
      descEn: 'Trail-running emerald boots built for hills and bridges (+22% Speed, +2 DEF).'
    },
    {
      id: 'boot_swift_greaves',
      slot: 'boots',
      winged: false,
      name: '琉璃钢战靴',
      nameEn: 'Azure Steel Greaves',
      icon: '🛡️',
      price: 130,
      stats: { atk: 0, def: 4, maxHp: 10, maxMp: 0, speed: 0.32 },
      primaryColor: 0x457bb8,
      accentColor: 0xc2ecff,
      emissive: 0x132c4d,
      desc: '兼顾护踝装甲与疾行附魔（速度 +32%，防御 +4，气血 +10）。',
      descEn: 'Enchanted steel-shod boots balancing speed and armor (+32% Speed, +4 DEF).'
    },
    {
      id: 'boot_wing_sandals',
      slot: 'boots',
      winged: true,
      refinable: true,
      name: '羽翼飞毛靴',
      nameEn: 'Winged Gale Boots',
      icon: '🪽',
      price: 195,
      stats: { atk: 0, def: 3, maxHp: 0, maxMp: 10, speed: 0.42 },
      primaryColor: 0xf4e3b8,
      accentColor: 0x7ef5d4,
      emissive: 0x2a6b5e,
      desc: '靴侧装有一对洁白小羽翼，奔跑时脚底生风（速度 +42%，灵力 +10）。',
      descEn: 'Wing-trimmed enchanted boots that glide across stone roads (+42% Speed, +10 MP).'
    },
    {
      id: 'boot_cloud_striders',
      slot: 'boots',
      winged: true,
      refinable: true,
      name: '踏云流星靴',
      nameEn: 'Cloudstrider Boots',
      icon: '🌠',
      price: 280,
      stats: { atk: 0, def: 8, maxHp: 15, maxMp: 15, speed: 0.55 },
      primaryColor: 0x4f68c9,
      accentColor: 0xffe484,
      emissive: 0x2c3b8a,
      desc: '河谷速度巅峰圣靴，宛如御云而行（速度 +55%，防御 +8）。',
      descEn: 'Top-tier celestial boots granting swift cloud-stepping strides (+55% Speed, +8 DEF).'
    },
    {
      id: 'boot_rift_treads',
      slot: 'boots',
      winged: true,
      bossDropOnly: true,
      refinable: true,
      setId: 'dragon_rift',
      clanId: 'dragon',
      dropSource: '时空守卫 · 苍岚魔龙',
      dropSourceEn: 'Portal Warden · Zephyr Wyrm',
      rarity: 'legendary',
      name: '苍岚踏空龙靴',
      nameEn: 'Rift Wyrm Sky Treads',
      icon: '⚡',
      price: 0,
      stats: { atk: 4, def: 14, maxHp: 45, maxMp: 25, speed: 0.62 },
      primaryColor: 0x0e5a7a,
      accentColor: 0xffd56b,
      emissive: 0x07344a,
      desc: '【中级大Boss专属掉落】御风破空的龙翼圣靴（攻击 +4，防御 +14，气血 +45，灵力 +25，速度 +62%）。',
      descEn: '[Boss Exclusive Drop] Storm-forged wyrm sky treads (+4 ATK, +14 DEF, +45 Max HP, +25 MP, +62% SPD).'
    },
    {
      id: 'boot_celestial_treads',
      slot: 'boots',
      winged: true,
      bossDropOnly: true,
      refinable: true,
      setId: 'celestial_ward',
      clanId: 'celestial',
      dropSource: '天界圣殿守卫 · 穹霄神使',
      dropSourceEn: 'Celestial Gate Guardian',
      rarity: 'legendary',
      name: '穹霄踏云圣靴',
      nameEn: 'Astral Sky Treads',
      icon: '🪽',
      price: 0,
      stats: { atk: 3, def: 18, maxHp: 40, maxMp: 40, speed: 0.62 },
      primaryColor: 0xd9f0ff,
      accentColor: 0xffe484,
      emissive: 0x3a88e0,
      desc: '【天界大Boss专属掉落】云端疾行的星辉羽翼战靴（攻击 +3，防御 +18，气血 +40，灵力 +40，速度 +62%）。',
      descEn: '[Boss Exclusive Drop] Winged astral treads for cloudborne battles (+3 ATK, +18 DEF, +40 Max HP, +40 MP, +62% SPD).'
    },
    {
      id: 'boot_sylvan_striders',
      slot: 'boots',
      winged: true,
      bossDropOnly: true,
      refinable: true,
      setId: 'elf_sylvan',
      clanId: 'elf',
      dropSource: '古林圣灵守卫 · 翠影妖精王',
      dropSourceEn: 'Sylvan Elder Guardian',
      rarity: 'legendary',
      name: '翠林疾影风靴',
      nameEn: 'Sylvan Gale Striders',
      icon: '🍃',
      price: 0,
      stats: { atk: 5, def: 12, maxHp: 45, maxMp: 25, speed: 0.72 },
      primaryColor: 0x389c66,
      accentColor: 0xffe296,
      emissive: 0x1e7d4b,
      desc: '【精灵大Boss专属掉落】掠影无声的精灵风翼圣靴（攻击 +5，防御 +12，气血 +45，灵力 +25，速度 +72%）。',
      descEn: '[Boss Exclusive Drop] Swift sylvan forest-wind striders (+5 ATK, +12 DEF, +45 Max HP, +25 MP, +72% SPD).'
    },
    {
      id: 'crystal_energy_boots', slot: 'boots', winged: true,
      bossDropOnly: true, refinable: true, setId: 'crystal_energy', clanId: 'crystal_energy',
      dropSource: '熔岩晶洞 · 熔核守望者', dropSourceEn: 'Lava Cavern · Molten Warden',
      rarity: 'legendary', name: '逐烬踏光靴', nameEn: 'Emberlight Treads', icon: '🥾', price: 0,
      stats: { speed: 0.18, def: 24 },
      primaryColor: 0x473f6b, accentColor: 0xffcb70, emissive: 0xe46734,
      desc: '踏过余烬，留下金色的脚印。速度 +18%，防御 +24。',
      descEn: 'Leave golden footprints in the embers. +18% SPD, +24 DEF.'
    },
    {
      id: 'boot_pyro_treads',
      slot: 'boots',
      winged: true,
      bossDropOnly: true,
      refinable: true,
      setId: 'pyro_abyss',
      clanId: 'pyro',
      dropSource: '地心炽焰魔君 · 炎狱霸主',
      dropSourceEn: 'Abyssal Magma Overlord',
      rarity: 'legendary',
      name: '炽焰踏火战靴',
      nameEn: 'Abyssal Ember Treads',
      icon: '🔥',
      price: 0,
      stats: { atk: 9, def: 16, maxHp: 60, maxMp: 10, speed: 0.58 },
      primaryColor: 0x451b14,
      accentColor: 0xff7b29,
      emissive: 0xc93510,
      desc: '【炽焰大Boss专属掉落】踏碎火山岩浆的炎翼重靴（攻击 +9，防御 +16，气血 +60，灵力 +10，速度 +58%）。',
      descEn: '[Boss Exclusive Drop] Magma-plated battle treads (+9 ATK, +16 DEF, +60 Max HP, +10 MP, +58% SPD).'
    }
  ];

  function buildFootMesh(THREE, item, side) {
    const g = new THREE.Group();
    const bootMat = new THREE.MeshStandardMaterial({
      color: item.primaryColor,
      emissive: new THREE.Color(item.emissive || 0x000000),
      emissiveIntensity: item.emissive ? 0.35 : 0,
      roughness: 0.45
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: item.accentColor || 0xf0d290,
      roughness: 0.32,
      metalness: 0.35
    });

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.036, 0.215), trimMat);
    sole.position.set(0, 0.018, 0.035);
    g.add(sole);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.08, 0.185), bootMat);
    upper.position.set(0, 0.068, 0.025);
    g.add(upper);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), bootMat);
    toeCap.scale.set(0.95, 0.72, 1.15);
    toeCap.position.set(0, 0.062, 0.11);
    g.add(toeCap);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.085, 12), trimMat);
    cuff.position.set(0, 0.125, -0.01);
    g.add(cuff);

    if (item.winged) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.13, 4), trimMat);
      wing.rotation.z = side * -0.85;
      wing.rotation.x = -0.35;
      wing.position.set(side * 0.075, 0.11, -0.02);
      g.add(wing);
    }

    return g;
  }

  global.GHIBLI_EQUIP_CATALOG = global.GHIBLI_EQUIP_CATALOG || {};
  global.GHIBLI_EQUIP_CATALOG.boots = {
    slot: 'boots',
    items: BOOTS,
    buildFootMesh
  };
})(window);
