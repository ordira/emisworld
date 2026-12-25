(function (game) {
  'use strict';
  game.exploreVoyage({
    create: game.createLavaCrystalScene, spawn:[0,12,38.5], bounds:[43,52,25],
    guide:['生物图鉴','Field guide'], music:['洞窟音乐','Cavern music'],
    subtitle:['地下 850 米 · 紫晶矿林与琥珀升降井','850 m below · Amethyst Mine & Amber Shaft'],
    intro:['地下没有日光，这里的生灵演化出了自己的光。选择一种，前往它的栖息地观察。','Without sunlight, the creatures here evolved their own light. Select one to visit its habitat.'],
    sites:{
      entry:['黑曜石入口','Obsidian Gate'],town:['琥珀矿镇','Amber Town'],forest:['紫晶矿林','Amethyst Mine'],
      pool:['地下灵泉','Glow Spring'],gorge:['熔岩峡谷','Lava Gorge'],forge:['地心熔炉','Great Forge'],
      heart:['地心之心','Crystal Heart'],throne:['黑曜王座','Onyx Throne']
    },
    friends:{
      sprite:['晶石小精灵','冠晶下的发光细胞随呼吸闪烁。幼崽靠这抹粉紫色认出家人。','Gem Sprite','Cells below its crown pulse with every breath. Young sprites know their families by this violet glow.'],
      snail:['水晶蜗牛','薄壳下的腺体发出柔和的薄荷绿光，照亮石缝里的苔藓。','Crystal Snail','Glands beneath its shell cast mint light on the moss tucked into rock crevices.'],
      bat:['荧光洞穴蝠','翼缘的蓝色光带随振翅闪动，飞过晶柱时，群落靠它保持队形。','Glow Bat','Blue stripes trace each wingbeat, keeping the flock together among the crystal spires.'],
      newt:['熔岩蜥蜴','橙红光斑沿背脊延伸到尾尖。趴在冷却的岩壳上，它仍像一道流动的熔岩。','Lava Newt','Orange markings run down its spine to its tail, mimicking a seam of lava even on cold rock.'],
      ember:['火焰团子','体内的金色光囊一收一放。它跳起来时，伙伴就能看见熔炉边的集合信号。','Ember Puff','A golden light sac expands and contracts. A bouncing puff signals its friends to gather at the forge.']
    },
    panorama:{pos:[0,15,37],target:[0,4,-3]},
    animals: world => world.animals.map(a=>({ ...a, id:a.info.id, isPet:true })),
    closeUp({info},aspect,world) {
      const [x,z,tx,ty,tz]=info.view;
      return {pos:[x,world.groundAt(x,z)+2.18,z],target:[tx,ty,tz]};
    }
  });
})(window.GHIBLI_RPG);
