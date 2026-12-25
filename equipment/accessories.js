(function (global) {
  'use strict';

  const ACCESSORIES = [
    {
      id: 'acc_wind_cloak',
      slot: 'accessory',
      subSlot: 'back',
      name: '流风旅行披风',
      nameEn: 'Breeze Traveler Cloak',
      icon: '🧣',
      price: 30,
      stats: { atk: 0, def: 3, maxHp: 0, maxMp: 15, speed: 0.02 },
      primaryColor: 0x3b8c74,
      accentColor: 0xf4d47c,
      emissive: 0x0c2e22,
      desc: '戴在肩背上的绿色披风，聚拢风谷灵气（灵力 +15，防御 +3）。',
      descEn: 'Flowing valley cloak gathering gentle wind mana (+15 Max MP, +3 DEF).'
    },
    {
      id: 'acc_jade_ring',
      slot: 'accessory',
      subSlot: 'leftHand',
      name: '翠玉灵戒',
      nameEn: 'Jade Spirit Ring',
      icon: '💍',
      price: 80,
      stats: { atk: 4, def: 0, maxHp: 0, maxMp: 22, speed: 0 },
      primaryColor: 0x62f5b2,
      accentColor: 0xffe48a,
      emissive: 0x1fb878,
      desc: '佩戴在左手的发光玉石戒指（灵力上限 +22，攻击 +4）。',
      descEn: 'Glowing emerald ring worn on the left hand (+22 Max MP, +4 ATK).'
    },
    {
      id: 'acc_gale_gloves',
      slot: 'accessory',
      subSlot: 'bothHands',
      name: '苍风符文手套',
      nameEn: 'Gale Rune Gauntlets',
      icon: '🧤',
      price: 135,
      stats: { atk: 6, def: 2, maxHp: 0, maxMp: 28, speed: 0 },
      primaryColor: 0x4878b5,
      accentColor: 0x9ef0ff,
      emissive: 0x1a4878,
      desc: '双手佩戴的风系符文护手，出招带青光（灵力 +28，攻击 +6，防御 +2）。',
      descEn: 'Rune-etched gloves worn on both hands (+28 Max MP, +6 ATK, +2 DEF).'
    },
    {
      id: 'acc_star_circlet',
      slot: 'accessory',
      subSlot: 'head',
      refinable: true,
      name: '星辉魔法头环',
      nameEn: 'Starlight Circlet',
      icon: '👑',
      price: 190,
      stats: { atk: 3, def: 5, maxHp: 10, maxMp: 35, speed: 0 },
      primaryColor: 0xffe07d,
      accentColor: 0x9cf0ff,
      emissive: 0x5c8aff,
      desc: '额前悬星的璀璨发冠（灵力上限 +35，防御 +5）。',
      descEn: 'Luminous astral circlet boosting mana reserves (+35 Max MP, +5 DEF).'
    },
    {
      id: 'acc_phoenix_cape',
      slot: 'accessory',
      subSlot: 'back',
      refinable: true,
      name: '朝霞火羽披风',
      nameEn: 'Dawnflame Mantle',
      icon: '🔥',
      price: 245,
      stats: { atk: 8, def: 8, maxHp: 15, maxMp: 45, speed: 0.03 },
      primaryColor: 0xd4493b,
      accentColor: 0xffd069,
      emissive: 0x7a1c14,
      desc: '如朝霞般炽烈的披风，兼具法力增幅与防护（灵力 +45，攻防 +8）。',
      descEn: 'Crimson-gold mantle surging with dawn mana (+45 Max MP, +8 ATK, +8 DEF).'
    },
    {
      id: 'acc_arcane_ring',
      slot: 'accessory',
      subSlot: 'leftHand',
      refinable: true,
      name: '星穹秘法指环',
      nameEn: 'Astral Arcane Ring',
      icon: '🔮',
      price: 310,
      stats: { atk: 10, def: 3, maxHp: 0, maxMp: 60, speed: 0 },
      primaryColor: 0x9480ff,
      accentColor: 0xe6f8ff,
      emissive: 0x5d42e6,
      desc: '环绕星环的顶级法力指环（灵力上限 +60，攻击 +10）。',
      descEn: 'Supreme arcane ring encircled by drifting starlight (+60 Max MP, +10 ATK).'
    },
    {
      id: 'acc_chrono_halo',
      slot: 'accessory',
      subSlot: 'head',
      bossDropOnly: true,
      refinable: true,
      setId: 'dragon_rift',
      clanId: 'dragon',
      dropSource: '时空守卫 · 苍岚魔龙',
      dropSourceEn: 'Portal Warden · Zephyr Wyrm',
      rarity: 'legendary',
      name: '时空守望圣冠',
      nameEn: 'Chrono Warden Halo',
      icon: '👑',
      price: 0,
      stats: { atk: 14, def: 8, maxHp: 25, maxMp: 85, speed: 0.08 },
      primaryColor: 0xffdf78,
      accentColor: 0x38d9e8,
      emissive: 0x1088a8,
      desc: '【中级大Boss专属掉落】环绕时空符文的沧澜青金守望圣冠（灵力上限 +85，攻击 +14，防御 +8，速度 +8%）。',
      descEn: '[Boss Exclusive Drop] Imperial chrono rune halo (+85 Max MP, +14 ATK, +8 DEF, +8% SPD).'
    },
    {
      id: 'acc_merchant_amulet',
      slot: 'accessory',
      subSlot: 'leftHand',
      merchantExclusive: true,
      refinable: true,
      name: '商行招财灵符',
      nameEn: "Merchant's Fortune Ring",
      icon: '🧿',
      price: 220,
      stats: { atk: 7, def: 6, maxHp: 20, maxMp: 40, speed: 0.05 },
      primaryColor: 0xffc857,
      accentColor: 0x62f5bc,
      emissive: 0xb87414,
      desc: '【集市行商限定 · 可炼化】商会秘制金玉灵戒，支持五芒星阵精魄炼化（攻+7 · 防+6 · 血+20 · 蓝+40 · 速+5%）。',
      descEn: "[Market Exclusive · Refinable] Golden jade merchant's ring eligible for Pentagram refinement."
    },
    {
      id: 'acc_celestial_halo',
      slot: 'accessory',
      subSlot: 'head',
      bossDropOnly: true,
      refinable: true,
      setId: 'celestial_ward',
      clanId: 'celestial',
      dropSource: '天界圣殿守卫 · 穹霄神使',
      dropSourceEn: 'Celestial Gate Guardian',
      rarity: 'legendary',
      name: '穹霄星冕圣环',
      nameEn: 'Astral Sovereign Halo',
      icon: '👑',
      price: 0,
      stats: { atk: 12, def: 12, maxHp: 30, maxMp: 110, speed: 0.08 },
      primaryColor: 0xffe484,
      accentColor: 0x99eeff,
      emissive: 0x4da6ff,
      desc: '【天界大Boss专属掉落】流转九霄星辉的金色圣冕（灵力 +110，攻击 +12，防御 +12，气血 +30，速度 +8%）。',
      descEn: '[Boss Exclusive Drop] Imperial astral halo channeling celestial mana (+110 MP, +12 ATK, +12 DEF, +30 HP, +8% SPD).'
    },
    {
      id: 'acc_sylvan_circlet',
      slot: 'accessory',
      subSlot: 'head',
      bossDropOnly: true,
      refinable: true,
      setId: 'elf_sylvan',
      clanId: 'elf',
      dropSource: '古林圣灵守卫 · 翠影妖精王',
      dropSourceEn: 'Sylvan Elder Guardian',
      rarity: 'legendary',
      name: '翠林花冠圣环',
      nameEn: 'Sylvan Blossom Circlet',
      icon: '🌸',
      price: 0,
      stats: { atk: 13, def: 8, maxHp: 40, maxMp: 85, speed: 0.12 },
      primaryColor: 0x7ff5b2,
      accentColor: 0xffb8db,
      emissive: 0x35c97a,
      desc: '【精灵大Boss专属掉落】永不凋谢的桃花翠叶圣冠（灵力 +85，攻击 +13，防御 +8，气血 +40，速度 +12%）。',
      descEn: '[Boss Exclusive Drop] Evergreen blossom crown of the Sylvan King (+85 MP, +13 ATK, +8 DEF, +40 HP, +12% SPD).'
    },
    {
      id: 'acc_pyro_crown',
      slot: 'accessory',
      subSlot: 'head',
      bossDropOnly: true,
      refinable: true,
      setId: 'pyro_abyss',
      clanId: 'pyro',
      dropSource: '地心炽焰魔君 · 炎狱霸主',
      dropSourceEn: 'Abyssal Magma Overlord',
      rarity: 'legendary',
      name: '炽焰魔君炎冠',
      nameEn: 'Abyssal Flame Crown',
      icon: '👑',
      price: 0,
      stats: { atk: 22, def: 8, maxHp: 45, maxMp: 45, speed: 0.06 },
      primaryColor: 0xff6229,
      accentColor: 0xffdc6b,
      emissive: 0xd62e0a,
      desc: '【炽焰大Boss专属掉落】熔岩晶石镶嵌的炎狱王冠（攻击 +22，防御 +8，气血 +45，灵力 +45，速度 +6%）。',
      descEn: '[Boss Exclusive Drop] Crown of blazing magma crystals (+22 ATK, +8 DEF, +45 HP, +45 MP, +6% SPD).'
    },
    {
      id: 'crystal_energy_accessory', slot: 'accessory', subSlot: 'leftHand',
      bossDropOnly: true, refinable: true, setId: 'crystal_energy', clanId: 'crystal_energy',
      dropSource: '亚特兰蒂斯 · 无尽回声', dropSourceEn: 'Atlantis · Endless Echo',
      rarity: 'legendary', name: '双岸回音坠', nameEn: 'Twin Shores Echo Pendant', icon: '💧', price: 0,
      stats: { maxMp: 180, def: 18 },
      primaryColor: 0x57edee, accentColor: 0xffec9c, emissive: 0x22b7d8,
      desc: '双岸的钟声藏在同一滴水里。灵力上限 +180，防御 +18。',
      descEn: 'Both shores’ bells in one drop of water. +180 MP, +18 DEF.'
    },
    {
      id: 'acc_vangogh_brush',
      slot: 'accessory',
      subSlot: 'leftHand',
      visualKind: 'brush',
      bossDropOnly: true,
      refinable: true,
      dropSource: '星月画灵 · 金色向日葵守望者',
      dropSourceEn: 'Starry Brush Spirit · Sunflower Warden',
      rarity: 'legendary',
      name: '梵高画笔',
      nameEn: "Van Gogh's Starry Brush",
      icon: '🖌️',
      price: 0,
      stats: { atk: 16, def: 8, maxHp: 35, maxMp: 95, speed: 0.08 },
      primaryColor: 0x2a56b8,
      accentColor: 0xffd24c,
      emissive: 0xf4a828,
      desc: '【梵高小镇大Boss专属掉落】星月画灵亲赠的印象派神笔！并永久开启「艺术人心」群体混乱神技（攻+16 · 防+8 · 血+35 · 蓝+95 · 速+8%）。',
      descEn: "[Van Gogh Boss Drop] Impressionist brush of Starry Night! Unlocks 'Artistic Heart' AoE Confusion skill (+16 ATK, +8 DEF, +35 HP, +95 MP, +8% SPD)."
    }
  ];

  function buildSubMeshes(THREE, item) {
    const mainMat = new THREE.MeshStandardMaterial({
      color: item.primaryColor,
      emissive: new THREE.Color(item.emissive || 0x000000),
      emissiveIntensity: item.emissive ? 0.55 : 0,
      side: THREE.DoubleSide,
      roughness: 0.35
    });
    const accMat = new THREE.MeshStandardMaterial({
      color: item.accentColor || 0xffe48a,
      emissive: new THREE.Color(item.accentColor || 0xffe48a),
      emissiveIntensity: 0.35,
      roughness: 0.3
    });

    if (item.subSlot === 'back') {
      const g = new THREE.Group();
      const cape = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.62, 10, 1, true, Math.PI * 0.65, Math.PI * 0.7),
        mainMat
      );
      cape.position.set(0, -0.24, -0.02);
      cape.rotation.x = 0.22;
      const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), accMat);
      clasp.position.set(0, 0.05, 0.02);
      g.add(cape, clasp);
      return { target: 'back', primary: g };
    }

    if (item.subSlot === 'leftHand') {
      const g = new THREE.Group();
      if (item.visualKind === 'brush') {
        const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c361c, roughness: 0.65 });
        const ferruleMat = new THREE.MeshStandardMaterial({ color: 0xffe478, metalness: 0.8, roughness: 0.25 });
        const tipMat = new THREE.MeshStandardMaterial({
          color: 0xffdf66,
          emissive: new THREE.Color(0x3a6ef5),
          emissiveIntensity: 0.85,
          roughness: 0.2
        });
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.56, 10), woodMat);
        shaft.rotation.x = Math.PI / 2 - 0.28;
        shaft.position.set(0, 0.04, 0.06);
        const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.08, 10), ferruleMat);
        ferrule.rotation.x = Math.PI / 2 - 0.28;
        ferrule.position.set(0, 0.12, 0.34);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 10), tipMat);
        tip.rotation.x = Math.PI / 2 - 0.28;
        tip.position.set(0, 0.145, 0.425);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.008, 6, 20), accMat);
        halo.position.set(0, 0.145, 0.41);
        g.add(shaft, ferrule, tip, halo);
        return { target: 'leftHand', primary: g };
      }
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 18), accMat);
      band.rotation.x = Math.PI / 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), mainMat);
      gem.position.set(0, 0.015, 0.046);
      g.add(band, gem);
      return { target: 'leftHand', primary: g };
    }

    if (item.subSlot === 'bothHands') {
      const makeGauntlet = () => {
        const g = new THREE.Group();
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.11, 12), mainMat);
        cuff.position.y = 0.03;
        const rune = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.01, 6, 16), accMat);
        rune.rotation.x = Math.PI / 2;
        rune.position.y = 0.06;
        g.add(cuff, rune);
        return g;
      };
      return { target: 'bothHands', left: makeGauntlet(), right: makeGauntlet() };
    }

    // head circlet
    const g = new THREE.Group();
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.014, 8, 28), mainMat);
    crown.rotation.x = Math.PI / 2 - 0.12;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), accMat);
    star.position.set(0, 0.025, 0.185);
    g.add(crown, star);
    return { target: 'head', primary: g };
  }

  global.GHIBLI_EQUIP_CATALOG = global.GHIBLI_EQUIP_CATALOG || {};
  global.GHIBLI_EQUIP_CATALOG.accessory = {
    slot: 'accessory',
    items: ACCESSORIES,
    buildSubMeshes
  };
})(window);
