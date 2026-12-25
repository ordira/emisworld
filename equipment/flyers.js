(function (global) {
  'use strict';

  const FLYERS = [
    {
      id: 'fly_glider',
      slot: 'flyer',
      flyerType: 'glider',
      name: '风谷滑翔翼',
      nameEn: 'Valley Wind Glider',
      icon: '🪁',
      price: 45,
      stats: { atk: 0, def: 1, maxHp: 0, maxMp: 5, speed: 0.18, canFly: true },
      primaryColor: 0xf7eed6,
      accentColor: 0xd94b3b,
      emissive: 0x000000,
      desc: '穿上后按 Q 即可振翼升空翱翔河谷！（解锁飞行，速度 +18%）',
      descEn: 'White-and-crimson sail glider. Unlocks Q/E Flight & +18% Speed!'
    },
    {
      id: 'fly_jetpack',
      slot: 'flyer',
      flyerType: 'jetpack',
      name: '蒸汽推进背包',
      nameEn: 'Steam Rocket Jetpack',
      icon: '🚀',
      price: 120,
      stats: { atk: 2, def: 3, maxHp: 0, maxMp: 0, speed: 0.28, canFly: true },
      primaryColor: 0xc28a46,
      accentColor: 0x6ce8ff,
      emissive: 0x26b4e8,
      desc: '河谷风车工坊特制铜质推进器，喷出苍蓝尾焰升空（解锁飞行，速度 +28%）。',
      descEn: 'Brass windmill-workshop jetpack with glowing cyan thrusters (Flight + 28% Speed).'
    },
    {
      id: 'fly_broom',
      slot: 'flyer',
      flyerType: 'broom',
      name: '魔女飞天扫帚',
      nameEn: "Kiki's Magic Broom",
      icon: '🧹',
      price: 165,
      stats: { atk: 0, def: 0, maxHp: 0, maxMp: 20, speed: 0.35, canFly: true },
      primaryColor: 0x87542d,
      accentColor: 0xd9b35b,
      emissive: 0x62348f,
      desc: '琪琪同款魔力飞天扫帚，跨乘御风而行（解锁飞行，速度 +35%，灵力 +20）。',
      descEn: 'Enchanted delivery broomstick gliding effortlessly above the valley (Flight + 35% Speed).'
    },
    {
      id: 'fly_wind_wings',
      slot: 'flyer',
      flyerType: 'wings',
      refinable: true,
      name: '翡翠精灵之翼',
      nameEn: 'Emerald Spirit Wings',
      icon: '🦋',
      price: 230,
      stats: { atk: 4, def: 4, maxHp: 15, maxMp: 15, speed: 0.45, canFly: true },
      primaryColor: 0x6df2aa,
      accentColor: 0xf4ffd9,
      emissive: 0x2eb872,
      desc: '随飞行优雅扇动的碧绿光翼（解锁飞行，速度 +45%，攻防血蓝全面提升）。',
      descEn: 'Translucent emerald fairy wings that flap as you soar (Flight + 45% Speed).'
    },
    {
      id: 'fly_star_wings',
      slot: 'flyer',
      flyerType: 'wings',
      refinable: true,
      name: '星穹圣光羽翼',
      nameEn: 'Celestial Starlight Wings',
      icon: '🕊️',
      price: 340,
      stats: { atk: 8, def: 6, maxHp: 20, maxMp: 25, speed: 0.60, canFly: true },
      primaryColor: 0xffe488,
      accentColor: 0x9eeeff,
      emissive: 0x4898ff,
      desc: '传世金色圣光羽翼，振翅可疾驰高空（解锁飞行，速度 +60%，攻击 +8）。',
      descEn: 'Radiant golden-azure wings granting supreme flight speed (Flight + 60% Speed, +8 ATK).'
    },
    {
      id: 'fly_rift_wings',
      slot: 'flyer',
      flyerType: 'wings',
      bossDropOnly: true,
      refinable: true,
      setId: 'dragon_rift',
      clanId: 'dragon',
      dropSource: '时空守卫 · 苍岚魔龙',
      dropSourceEn: 'Portal Warden · Zephyr Wyrm',
      rarity: 'legendary',
      name: '裂隙苍龙之翼',
      nameEn: 'Rift Wyrm Wings',
      icon: '🐉',
      price: 0,
      stats: { atk: 12, def: 8, maxHp: 35, maxMp: 35, speed: 0.72, canFly: true },
      primaryColor: 0x24a8d8,
      accentColor: 0x7ef5ff,
      emissive: 0x0d74a6,
      desc: '【中级大Boss专属掉落】时空魔龙双翼凝化而成的苍穹神翼（解锁飞行，速度 +72%，攻击 +12，防御 +8）。',
      descEn: '[Boss Exclusive Drop] Luminous wyrm-forged rift wings (Flight +72% Speed, +12 ATK, +8 DEF, +35 HP/MP).'
    },
    {
      id: 'fly_celestial_wings',
      slot: 'flyer',
      flyerType: 'wings',
      bossDropOnly: true,
      refinable: true,
      setId: 'celestial_ward',
      clanId: 'celestial',
      dropSource: '天界圣殿守卫 · 穹霄神使',
      dropSourceEn: 'Celestial Gate Guardian',
      rarity: 'legendary',
      name: '穹霄六翼光羽',
      nameEn: 'Astral Seraph Wings',
      icon: '🪽',
      price: 0,
      stats: { atk: 10, def: 14, maxHp: 40, maxMp: 60, speed: 0.74, canFly: true },
      primaryColor: 0xfff5d6,
      accentColor: 0x8ee6ff,
      emissive: 0x55aaff,
      desc: '【天界大Boss专属掉落】圣殿神使遗留的璀璨苍穹光翼（解锁飞行，速度 +74%，攻击 +10，防御 +14，灵力 +60）。',
      descEn: '[Boss Exclusive Drop] Radiant seraph wings of heaven (Flight +74% Speed, +10 ATK, +14 DEF, +40 HP, +60 MP).'
    },
    {
      id: 'fly_sylvan_wings',
      slot: 'flyer',
      flyerType: 'wings',
      bossDropOnly: true,
      refinable: true,
      setId: 'elf_sylvan',
      clanId: 'elf',
      dropSource: '古林圣灵守卫 · 翠影妖精王',
      dropSourceEn: 'Sylvan Elder Guardian',
      rarity: 'legendary',
      name: '翠林灵蝶幻翼',
      nameEn: 'Sylvan Monarch Wings',
      icon: '🦋',
      price: 0,
      stats: { atk: 12, def: 8, maxHp: 45, maxMp: 45, speed: 0.84, canFly: true },
      primaryColor: 0x6ef2a8,
      accentColor: 0xffb3d9,
      emissive: 0x2ec97a,
      desc: '【精灵大Boss专属掉落】漫天桃华与翠影织就的精灵幻翼（解锁飞行，速度 +84%，攻击 +12，防御 +8）。',
      descEn: '[Boss Exclusive Drop] Iridescent petal-and-emerald wings (Flight +84% Speed, +12 ATK, +8 DEF, +45 HP/MP).'
    },
    {
      id: 'fly_pyro_wings',
      slot: 'flyer',
      flyerType: 'wings',
      bossDropOnly: true,
      refinable: true,
      setId: 'pyro_abyss',
      clanId: 'pyro',
      dropSource: '地心炽焰魔君 · 炎狱霸主',
      dropSourceEn: 'Abyssal Magma Overlord',
      rarity: 'legendary',
      name: '炽焰炎魔双翼',
      nameEn: 'Abyssal Flame Wings',
      icon: '🔥',
      price: 0,
      stats: { atk: 20, def: 10, maxHp: 55, maxMp: 20, speed: 0.70, canFly: true },
      primaryColor: 0xff5a22,
      accentColor: 0xffd25a,
      emissive: 0xd9320c,
      desc: '【炽焰大Boss专属掉落】燃烧地心烈焰的魔君霸翼（解锁飞行，速度 +70%，攻击 +20，防御 +10，气血 +55）。',
      descEn: '[Boss Exclusive Drop] Blazing abyssal demon wings (Flight +70% Speed, +20 ATK, +10 DEF, +55 HP, +20 MP).'
    },
    {
      id: 'crystal_energy_flyer', slot: 'flyer', flyerType: 'glider',
      bossDropOnly: true, refinable: true, setId: 'crystal_energy', clanId: 'crystal_energy',
      dropSource: '阿尔法 · 星冠古树', dropSourceEn: 'Planet Alpha · Starcrown',
      rarity: 'legendary', name: '林冠星帆', nameEn: 'Canopy Starsail', icon: '⛵', price: 0,
      stats: { speed: 0.25, maxMp: 100, canFly: true },
      primaryColor: 0x77d7c0, accentColor: 0xf9df98, emissive: 0x267d78,
      desc: '集齐套装，矿镇的五色星灯在帆下亮起。飞行，速度 +25%，灵力上限 +100。',
      descEn: 'Complete the set to light the mining town’s five lanterns. Flight, +25% SPD, +100 MP.'
    },
    {
      id: 'fly_ai_teleport',
      slot: 'flyer',
      flyerType: 'teleport',
      bossDropOnly: true,
      refinable: true,
      dropSource: '天枢赛博统帅 · 零号机皇',
      dropSourceEn: 'Cyber Overlord · Unit Zero',
      rarity: 'legendary',
      name: '瞬移',
      nameEn: 'Quantum Teleport Drive',
      icon: '⚡',
      price: 0,
      stats: { atk: 18, def: 12, maxHp: 50, maxMp: 60, speed: 0.95, canFly: true, canTeleport: true },
      primaryColor: 0x162844,
      accentColor: 0x00f5d4,
      emissive: 0xff2a85,
      desc: '【零号机皇专属掉落】原始AI量子跃迁飞行器！除高速飞行（+95%）外，第三人称按 T 键可向前量子瞬移 16 米，并开启「电子机心」秘技。',
      descEn: "[Unit Zero Boss Drop] Original-AI quantum drive! Grants Flight (+95% Speed), T-key 16m forward Teleport blink, & unlocks 'Cyber Mind'."
    }
  ];

  function buildMesh(THREE, item, fullSet = false) {
    const g = new THREE.Group();
    const mainMat = new THREE.MeshStandardMaterial({
      color: item.primaryColor,
      emissive: new THREE.Color(item.emissive || 0x000000),
      emissiveIntensity: item.emissive ? 0.45 : 0,
      transparent: item.flyerType === 'wings',
      opacity: item.flyerType === 'wings' ? 0.88 : 1.0,
      side: THREE.DoubleSide,
      roughness: 0.35
    });
    const accMat = new THREE.MeshStandardMaterial({
      color: item.accentColor || 0xffffff,
      emissive: new THREE.Color(item.flyerType === 'jetpack' ? 0x52e0ff : 0x000000),
      emissiveIntensity: item.flyerType === 'jetpack' ? 0.9 : 0.25,
      side: THREE.DoubleSide,
      roughness: 0.32
    });

    let leftWing = null;
    let rightWing = null;
    let flames = [];
    let teleportRings = [];

    if (item.flyerType === 'teleport') {
      const outerMat = new THREE.MeshStandardMaterial({
        color: 0x00f5d4,
        emissive: new THREE.Color(0x00f5d4),
        emissiveIntensity: 0.9,
        roughness: 0.2
      });
      const innerMat = new THREE.MeshStandardMaterial({
        color: 0xff2a85,
        emissive: new THREE.Color(0xff2a85),
        emissiveIntensity: 0.95,
        roughness: 0.2
      });
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), outerMat);
      core.position.set(0, 0.08, -0.06);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 28), outerMat);
      r1.position.set(0, 0.08, -0.08);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 8, 24), innerMat);
      r2.position.set(0, 0.08, -0.08);
      r2.rotation.y = Math.PI * 0.35;
      g.add(core, r1, r2);
      for (const s of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.022), mainMat);
        fin.position.set(s * 0.26, 0.14, -0.08);
        fin.rotation.z = s * 0.38;
        g.add(fin);
      }
      teleportRings.push(r1, r2, core);
    } else if (item.flyerType === 'glider') {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.35, 8), accMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 0.24, -0.06);
      g.add(bar);

      for (const s of [-1, 1]) {
        const sail = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.018, 0.38), mainMat);
        sail.position.set(s * 0.34, 0.24, -0.14);
        sail.rotation.z = -s * 0.14;
        sail.rotation.y = s * 0.18;
        g.add(sail);
      }
      if (item.id === 'crystal_energy_flyer' && fullSet) {
        const lantern = new THREE.OctahedronGeometry(0.044);
        [0xff8ade, 0x77ffbf, 0xff6740, 0xffda69, 0x67b9ff].forEach((color, i) => {
          const star = new THREE.Mesh(lantern, new THREE.MeshBasicMaterial({ color }));
          star.position.set((i - 2) * 0.24, 0.17 - Math.abs(i - 2) * 0.035, -0.35);
          g.add(star);
        });
      }
    } else if (item.flyerType === 'jetpack') {
      for (const s of [-1, 1]) {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.34, 12), mainMat);
        tank.position.set(s * 0.09, 0.0, -0.06);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 8), accMat);
        flame.rotation.x = Math.PI;
        flame.position.set(s * 0.09, -0.24, -0.06);
        g.add(tank, flame);
        flames.push(flame);
      }
    } else if (item.flyerType === 'broom') {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.35, 10), mainMat);
      stick.rotation.x = Math.PI / 2 - 0.18;
      stick.position.set(0, -0.45, -0.08);
      const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 10), accMat);
      bristles.rotation.x = -Math.PI / 2 + 0.18;
      bristles.position.set(0, -0.58, -0.78);
      g.add(stick, bristles);
    } else {
      // Wings
      const makeWing = (s) => {
        const pivot = new THREE.Group();
        pivot.position.set(s * 0.07, 0.08, -0.04);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.02), mainMat);
        upper.position.set(s * 0.29, 0.12, -0.04);
        upper.rotation.z = s * 0.28;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.018), accMat);
        lower.position.set(s * 0.22, -0.1, -0.04);
        lower.rotation.z = -s * 0.22;
        pivot.add(upper, lower);
        g.add(pivot);
        return pivot;
      };
      leftWing = makeWing(-1);
      rightWing = makeWing(1);
    }

    return {
      group: g,
      update(dt, elapsed, isFlying) {
        if (leftWing && rightWing) {
          const speed = isFlying ? 11.5 : 2.5;
          const amp = isFlying ? 0.55 : 0.12;
          const flap = Math.sin(elapsed * speed) * amp;
          leftWing.rotation.y = 0.25 + flap;
          rightWing.rotation.y = -0.25 - flap;
        }
        for (const fl of flames) {
          fl.visible = !!isFlying;
          if (isFlying) {
            fl.scale.setScalar(0.85 + Math.sin(elapsed * 28) * 0.28);
          }
        }
        if (teleportRings.length >= 3) {
          teleportRings[0].rotation.z = elapsed * 2.6;
          teleportRings[1].rotation.x = elapsed * 3.1;
          teleportRings[2].rotation.y = elapsed * 3.8;
          teleportRings[2].scale.setScalar(1.0 + Math.sin(elapsed * 6) * 0.12);
        }
      }
    };
  }

  global.GHIBLI_EQUIP_CATALOG = global.GHIBLI_EQUIP_CATALOG || {};
  global.GHIBLI_EQUIP_CATALOG.flyer = {
    slot: 'flyer',
    items: FLYERS,
    buildMesh
  };
})(window);
