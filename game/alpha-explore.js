(function (game) {
  'use strict';
  const friends = {
    yami:['芽米','欢迎来到阿尔法！看，我一开心，头顶就会冒出两片小叶子。','Yami','Welcome to Alpha! Two little leaves pop up when I’m happy.'],
    moki:['木奇','仔细看，露珠屋的墙上有叶脉，太阳落山后它们会发光。','Moki','Look at the veins in the walls of a dew home. They glow after sunset.'],
    lulu:['露露','精灵不用吃饭。喝一口生命露，再把翅膀晒得暖暖的，就充满能量啦。','Lulu','No meals for us! A sip of Life Dew and a sunbath fill our wings with energy.'],
    flora:['芙萝','听，孵化花里有细小的敲击声。又有灵宠要出生啦！','Flora','Hear that tiny tapping in the nursery bloom? A little one is about to hatch!'],
    zevi:['希风','飞过第一枚花环，轻轻往上飞。下一枚总比上一枚高一点。','Zevi','Glide through the first hoop, then rise a little higher for the next.'],
    nori:['诺璃','太阳花把阳光酿成生命露。到了晚上，月光狐会陪我数星星。','Nori','Sun blossoms turn sunshine into Life Dew. At night my fox and I count stars.'],
    elvin:['艾尔文','曙光听见的是神树的心跳。静静等一会儿，下一道光就要来了。','Elvin','Aurora heard the Life Tree’s heartbeat. Wait quietly for its next pulse.'],
    bunny:['芽芽兔','耳朵里藏着两片嫩叶，能听见泥土下种子发芽的声音。','Sprout Bunny','Leaf ears hear the tiny crackle of seeds sprouting underground.'],
    cat:['苔苔猫','背上长出小蘑菇的时候，它就知道附近有秘密树洞了。','Moss Cat','Mushrooms sprout on its back near secret hollows.'],
    fish:['泡泡鱼','住在一颗会飞的水泡里。跟着它，就能找到清泉。','Bubble Fish','It floats in a flying bubble. Follow it to fresh water.'],
    turtle:['花园龟','它背着一座花园旅行。每朵花都来自不同的地方。','Garden Turtle','Each flower in its little traveling garden comes from a different place.'],
    dragon:['藤藤龙','尾巴上开了花，飞过的地方会落下金色的花粉。','Vine Dragon','A blossom on its tail scatters golden pollen in flight.'],
    deer:['星叶鹿','它轻轻晃动树枝角，把晒了一整天的阳光分给朋友。','Starlight Fawn','One shake of its antlers shares a whole day of sunlight.'],
    fox:['月光狐','夜里竖起两条尾巴，能捕捉来自遥远星球的信号。','Moonleaf Fox','Two raised tails catch messages from distant stars at night.'],
    traveler:['巡林精灵','从溪边一直飞到云端，每一层森林都有不同的风。','Forest scout','From creek to cloud, every layer has its own wind.']
  };
  game.exploreVoyage({
    create: game.createAlphaScene, spawn: [-5,4.2,33], bounds: [42,42,49], friends,
    guide: ['精灵手记','Field guide'], music: ['森林音乐','Forest music'],
    subtitle: ['飞过六枚花环 · 探访生命树冠','Six flower hoops · The living canopy'],
    intro: ['点击精灵或灵宠，听听它的故事。选择地区可预览风景；按 C 回到角色。','Tap a friend to hear its story. Choose a district to look around; C returns to your hero.'],
    sites: {
      valley:['初芽花谷','First Bloom'],village:['露珠小镇','Dewdrop'],market:['翠叶集市','Leaf Market'],
      brook:['月露溪谷','Moondew'],wilds:['千叶原野','Wilds'],pets:['灵宠园','Pet Garden'],
      training:['风叶训练场','Windleaf'],solar:['日光圣园','Sun Garden'],council:['长老议会','Council']
    },
    panorama: {pos:[-6,25,37],target:[0,14,0]},
    animals: world => world.characters,
    closeUp({root,scale,isPet},aspect) {
      const {x,y,z}=root.position;
      const distance=(isPet ? 2.24 : 2.95)*scale*(aspect<.8 ? 1.18 : 1);
      const height=y+scale*(isPet ? .45 : .8);
      return {pos:[x+Math.sin(root.rotation.y)*distance,height+.48,z+Math.cos(root.rotation.y)*distance],
        target:[x,height-scale*.22,z]};
    },
    train(world,prev,p) {
      if (p.x<14 || p.x>29 || p.z>-7 || p.y<13) return null;
      for (const gate of world.gates) {
        const {x,y,z}=gate.p.position;
        if (!gate.passed && (prev.z-z)*(p.z-z)<=0 && Math.hypot(p.x-x,p.y-y)<1.65) {
          gate.passed=true;
          gate.p.scale.setScalar(1.23);
          gate.spark.scale.setScalar(5.2);
        }
      }
      const count=world.gates.filter(g=>g.passed).length;
      return count===6 ? ['六枚花环都亮了！你和藤藤龙一样灵巧。','Six shining rings! You fly like a Vine Dragon.']
        : [`穿过花环，点亮它们！ ${count}/6`,`Fly through the flower rings! ${count}/6`];
    }
  });
})(window.GHIBLI_RPG);
