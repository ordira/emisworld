(function (global) {
  'use strict';

  const HOUR_MS = 60 * 60 * 1000;
  const MIN_MS = 60 * 1000;

  const PLOT_RULES = {
    maxCap: 5,
    levelStep: 20,
    prices: {
      crystal: [300, 600, 1000, 1500, 2200],
      herb: [200, 450, 750, 1150, 1650],
      pond: [150, 350, 600, 950, 1400]
    }
  };

  const CRYSTAL_SEED_ID = 'beast_crystal';
  const CRYSTAL_MAX_QTY = 3;
  const CRYSTAL_CROPS = [
    {
      id: 'crystal_dragon',
      icon: '🐉',
      name: '龙族晶石',
      nameEn: 'Dragon Clan Crystal',
      hours: 24,
      durationMs: 24 * HOUR_MS,
      color: '#9c72ff',
      marketRefPrice: 468,
      desc: '龙脉结晶，24小时成熟（48小时逾期）。每颗消耗 1 颗野兽灵晶。',
      descEn: 'Dragon crystal. Matures in 24h (spoils at 48h). Uses 1 Beast Spirit Crystal per gem.'
    },
    {
      id: 'crystal_elf',
      icon: '🌿',
      name: '精灵族晶石',
      nameEn: 'Sylvan Elf Crystal',
      hours: 30,
      durationMs: 30 * HOUR_MS,
      color: '#4cd995',
      marketRefPrice: 494,
      desc: '翠林星露凝晶，30小时成熟（60小时逾期）。每颗消耗 1 颗野兽灵晶。',
      descEn: 'Sylvan crystal. Matures in 30h (spoils at 60h). Uses 1 Beast Spirit Crystal per gem.'
    },
    {
      id: 'crystal_pyro',
      icon: '🔥',
      name: '炽焰族晶石',
      nameEn: 'Pyro Clan Crystal',
      hours: 30,
      durationMs: 30 * HOUR_MS,
      color: '#ff7847',
      marketRefPrice: 494,
      desc: '地心热晶，30小时成熟（60小时逾期）。每颗消耗 1 颗野兽灵晶。',
      descEn: 'Pyro crystal. Matures in 30h (spoils at 60h). Uses 1 Beast Spirit Crystal per gem.'
    },
    {
      id: 'crystal_celestial',
      icon: '🪽',
      name: '天族晶石',
      nameEn: 'Celestial Clan Crystal',
      hours: 36,
      durationMs: 36 * HOUR_MS,
      color: '#7cd4ff',
      marketRefPrice: 494,
      desc: '九霄圣晶，36小时成熟（72小时逾期）。每颗消耗 1 颗野兽灵晶。',
      descEn: 'Celestial crystal. Matures in 36h (spoils at 72h). Uses 1 Beast Spirit Crystal per gem.'
    }
  ];

  const HERB_SEED_ID = 'herb_peach_dew';
  const HERB_MAX_QTY = 5;
  const HERB_CROPS = [
    {
      id: 'herb_star_sunflower',
      icon: '🌻',
      name: '四阶 · 向日葵星露',
      nameEn: 'T4 · Starry Sunflower Dew',
      tier: 4,
      hours: 8,
      durationMs: 8 * HOUR_MS,
      color: '#ffd24c',
      marketRefPrice: 112,
      desc: 'T4 高阶灵草，8小时成熟（16小时逾期）。每棵消耗 1 棵桃花灵露草。',
      descEn: 'T4 herb. Matures in 8h (spoils at 16h). Uses 1 Peach Dew Herb per plant.'
    },
    {
      id: 'herb_bianhe_tea',
      icon: '🍵',
      name: '五阶 · 汴河春茗芽',
      nameEn: 'T5 · Bianhe Spring Tea',
      tier: 5,
      hours: 9,
      durationMs: 9 * HOUR_MS,
      color: '#63d49b',
      marketRefPrice: 148,
      desc: 'T5 高阶灵草，9小时成熟（18小时逾期）。每棵消耗 1 棵桃花灵露草。',
      descEn: 'T5 herb. Matures in 9h (spoils at 18h). Uses 1 Peach Dew Herb per plant.'
    },
    {
      id: 'herb_cyber_cell',
      icon: '🧪',
      name: '六阶 · 纳米修复液',
      nameEn: 'T6 · Nano Repair Cell',
      tier: 6,
      hours: 10,
      durationMs: 10 * HOUR_MS,
      color: '#5ec8ff',
      marketRefPrice: 190,
      desc: 'T6 赛博灵剂，10小时成熟（20小时逾期）。每棵消耗 1 棵桃花灵露草。',
      descEn: 'T6 remedy. Matures in 10h (spoils at 20h). Uses 1 Peach Dew Herb per plant.'
    },
    {
      id: 'herb_giza_lotus',
      icon: '🏜️',
      name: '七阶 · 沙海金莲',
      nameEn: 'T7 · Golden Oasis Lotus',
      tier: 7,
      hours: 12,
      durationMs: 12 * HOUR_MS,
      color: '#f5b851',
      marketRefPrice: 240,
      desc: 'T7 圣莲，12小时成熟（24小时逾期）。每棵消耗 1 棵桃花灵露草。',
      descEn: 'T7 sacred lotus. Matures in 12h (spoils at 24h). Uses 1 Peach Dew Herb per plant.'
    }
  ];

  const POND_DURATION_MS = 15 * MIN_MS;
  const ESSENCE_IDS = ['essence_metal', 'essence_wood', 'essence_water', 'essence_fire', 'essence_earth'];

  const FISHING_RODS = [
    {
      id: 'rod_1_bamboo',
      tier: 1,
      icon: '🎋',
      name: '1阶 · 简易竹钓竿',
      nameEn: 'T1 · Simple Bamboo Rod',
      fishCount: 1,
      price: 0,
      starter: true,
      color: '#8cc270',
      desc: '新手自带渔具：每 15 分钟固定钓起 1 条鱼，必得 1 个随机五行精魄。',
      descEn: 'Starter rod: guarantees 1 fish & 1 random Five-Element Essence every 15m.'
    },
    {
      id: 'rod_2_candy',
      tier: 2,
      icon: '🍭',
      name: '2阶 · 糖霜双钩竿',
      nameEn: 'T2 · Sugar Twin-Hook Rod',
      fishCount: 2,
      price: 400,
      starter: false,
      color: '#ff9ec5',
      desc: '糖果双钩：每 15 分钟固定钓起 2 条鱼，必得 2 个随机五行精魄。',
      descEn: 'Twin candy hooks: guarantees 2 fish & 2 essences every 15m.'
    },
    {
      id: 'rod_3_cocoa',
      tier: 3,
      icon: '🍫',
      name: '3阶 · 可可三叉竿',
      nameEn: 'T3 · Cocoa Trident Rod',
      fishCount: 3,
      price: 800,
      starter: false,
      color: '#9e5a32',
      desc: '可可三叉钩：每 15 分钟固定钓起 3 条鱼，必得 3 个随机五行精魄。',
      descEn: 'Cocoa trident: guarantees 3 fish & 3 essences every 15m.'
    },
    {
      id: 'rod_4_starlight',
      tier: 4,
      icon: '🌟',
      name: '4阶 · 星辉四星竿',
      nameEn: 'T4 · Starlight Quad Rod',
      fishCount: 4,
      price: 1600,
      starter: false,
      color: '#ffd56b',
      desc: '星辉四钩：每 15 分钟固定钓起 4 条鱼，必得 4 个随机五行精魄。',
      descEn: 'Starlight quad: guarantees 4 fish & 4 essences every 15m.'
    },
    {
      id: 'rod_5_emerald',
      tier: 5,
      icon: '🍃',
      name: '5阶 · 青风五灵竿',
      nameEn: 'T5 · Emerald Fivefold Rod',
      fishCount: 5,
      price: 3200,
      starter: false,
      color: '#4cd995',
      desc: '青风五灵：每 15 分钟固定钓起 5 条鱼，必得 5 个随机五行精魄。',
      descEn: 'Fivefold wind rod: guarantees 5 fish & 5 essences every 15m.'
    },
    {
      id: 'rod_6_dragon',
      tier: 6,
      icon: '🐉',
      name: '6阶 · 苍岚六龙竿',
      nameEn: 'T6 · Dragon Six-Scale Rod',
      fishCount: 6,
      price: 6400,
      starter: false,
      color: '#9c72ff',
      desc: '苍岚龙纹竿：每 15 分钟固定钓起 6 条鱼，必得 6 个随机五行精魄。',
      descEn: 'Dragon scale rod: guarantees 6 fish & 6 essences every 15m.'
    },
    {
      id: 'rod_7_rainbow',
      tier: 7,
      icon: '🌈',
      name: '7阶 · 虹彩七曜竿',
      nameEn: 'T7 · Rainbow Prism Rod',
      fishCount: 7,
      price: 12800,
      starter: false,
      color: '#ff8cc8',
      desc: '七彩棱镜竿：每 15 分钟固定钓起 7 条鱼，必得 7 个随机五行精魄。',
      descEn: 'Rainbow prism rod: guarantees 7 fish & 7 essences every 15m.'
    },
    {
      id: 'rod_8_celestial',
      tier: 8,
      icon: '☁️',
      name: '8阶 · 九霄八宝神竿',
      nameEn: 'T8 · Celestial Octa-Rod',
      fishCount: 8,
      price: 25600,
      starter: false,
      color: '#7cd4ff',
      desc: '至高仙竿：每 15 分钟固定钓起 8 条鱼，必得 8 个随机五行精魄！',
      descEn: 'Supreme celestial rod: guarantees 8 fish & 8 essences every 15m.'
    }
  ];

  const FLAVOR_FISH = [
    { zh: '草莓泡泡鱼', en: 'Strawberry Bubblefish' },
    { zh: '焦糖小锦鲤', en: 'Caramel Mini Koi' },
    { zh: '薄荷果冻鱼', en: 'Mint Jellyfish' },
    { zh: '奶盖金丝鱼', en: 'Cream-Top Goldfish' },
    { zh: '可可松露鲶', en: 'Cocoa Truffle Catfish' }
  ];

  const SPOIL_STORIES = {
    crystal: [
      { zh: '一阵调皮的彩虹强风刮过，逾期太久的晶石被吹成了糖霜粉！', en: 'A playful rainbow gale swept through and turned the overdue crystals into sugar dust!' },
      { zh: '路过的云朵小怪以为是巨型棒棒糖，把过期晶石舔化啦！', en: 'A passing cloud imp mistook the overdue crystals for giant lollipops!' },
      { zh: '可可松鼠把熟过头的晶石当成焦糖弹珠，全部滚进树洞里了！', en: 'Cocoa squirrels rolled the overdue crystals into their burrow like marbles!' }
    ],
    herb: [
      { zh: '贪吃的棉花糖小怪趁夜溜进来，把熟透的灵草啃得只剩叶柄！', en: 'Sneaky marshmallow imps nibbled the overdue herbs down to the stems!' },
      { zh: '突发甜味小旋风把逾期草药连花瓣一起吹去云端旅行了！', en: 'A sweet mini-whirlwind whisked the overdue herbs away into the clouds!' },
      { zh: '一群勤劳糖果蜜蜂合力把发光草药搬回蜂巢酿蜜去了！', en: 'Busy candy bees carried all the overdue glowing herbs back to their hive!' }
    ],
    pond: [
      { zh: '大鱼等得太久没耐心啦，一甩尾巴把鱼线拽断游走了！', en: 'The fish got impatient waiting too long, snapped the line, and swam away!' },
      { zh: '调皮的果冻水獭趁你不在，把鱼篓里的渔获全部打包带走了！', en: 'A mischievous jelly otter ran off with the overdue catch!' },
      { zh: '一阵可可微风吹翻了小浮漂，鱼儿顺着浪花溜回湖底啦！', en: 'A cocoa breeze tipped the bobber over and the fish slipped back into the pond!' }
    ]
  };

  const COTTAGE_HOUSES = [
    {
      id: 'house_candy_dome',
      icon: '🍓',
      name: '马卡龙草莓穹顶屋',
      nameEn: 'Strawberry Macaron Dome',
      price: 400,
      palette: { wall: 0xffeef4, roof: 0xff9ec5, trim: 0xfff8f0, floor: 0xfbe0ea },
      desc: '粉白奶油圆顶搭配糖珠烟囱与草莓门框，甜美温馨的后花园入门屋。',
      descEn: 'Pastel cream dome with candy-sprinkle chimney and strawberry archway.'
    },
    {
      id: 'house_choco_waffle',
      icon: '🍫',
      name: '可可华夫木屋',
      nameEn: 'Cocoa Waffle Cabin',
      price: 400,
      palette: { wall: 0xf4dcc0, roof: 0x6b3a1e, trim: 0xd99b52, floor: 0x8d522c },
      desc: '焦糖华夫屋顶与黑巧原木梁架，满屋浓郁温润的烤可可香气。',
      descEn: 'Caramel waffle roof with dark cocoa timber beams and warm wood floor.'
    },
    {
      id: 'house_gingerbread',
      icon: '🍪',
      name: '姜饼糖霜小屋',
      nameEn: 'Gingerbread Frosting Cottage',
      price: 680,
      palette: { wall: 0xc97b42, roof: 0xfff6eb, trim: 0xff6b8b, floor: 0xdeb07c },
      desc: '拐杖糖立柱与厚厚白色糖霜檐角，像咬一口就能甜到心里的童话饼干屋。',
      descEn: 'Candy-cane columns, snowy icing eaves, and warm cookie-brick walls.'
    },
    {
      id: 'house_wind_loft',
      icon: '🌬️',
      name: '风谷木质阁楼',
      nameEn: 'Wind Valley Timber Loft',
      price: 880,
      palette: { wall: 0xf6eedb, roof: 0x4b9c6e, trim: 0x8b5e3c, floor: 0xd8b482 },
      desc: '侧墙带着缓缓转动的木制风车与青苔石基，还原风之河谷的自然气息。',
      descEn: 'Timber loft with a gentle spinning windmill and natural stone base.'
    },
    {
      id: 'house_peach_tea',
      icon: '🌸',
      name: '桃花木韵茶居',
      nameEn: 'Peach Blossom Tea Cottage',
      price: 1080,
      palette: { wall: 0xfff5ec, roof: 0xd85a7f, trim: 0x693f2e, floor: 0xe6d4a8 },
      desc: '圆形月洞花窗外探出粉红桃花枝，雅致清幽的东方茶室小筑。',
      descEn: 'Moon-gate blossom window with curved crimson eaves and tatami floor.'
    },
    {
      id: 'house_starry_studio',
      icon: '🎨',
      name: '星空蓝调画室',
      nameEn: 'Starry Night Atelier',
      price: 1280,
      palette: { wall: 0x223b6e, roof: 0x19294e, trim: 0xf6c945, floor: 0x5c4738 },
      desc: '钴蓝星夜壁画墙面与穹顶星月天窗，专为小画家打造的灵感工作室。',
      descEn: 'Cobalt starry walls, crescent roof finial, and luminous artist skylight.'
    },
    {
      id: 'house_crystal_dome',
      icon: '💎',
      name: '虹彩水晶温室',
      nameEn: 'Rainbow Crystal Conservatory',
      price: 1580,
      palette: { wall: 0xdaf4ff, roof: 0x9de0ff, trim: 0xf3c6ff, floor: 0xf0f8ff },
      desc: '半透明六棱水晶玻璃穹顶，在光线照射下折射七彩虹光。',
      descEn: 'Translucent hexagonal crystal conservatory glowing with prism light.'
    },
    {
      id: 'house_celestial_pavilion',
      icon: '☁️',
      name: '九霄云玉仙阁',
      nameEn: 'Celestial Cloud Pavilion',
      price: 1980,
      palette: { wall: 0xf8fbff, roof: 0x4580c2, trim: 0xffd56b, floor: 0xe6f2ff },
      desc: '白玉雕栏、流金飞檐与环绕基座的浮云，宛如云端之上的天界仙居。',
      descEn: 'White jade terrace, gilded flying eaves, and soft floating cloud puffs.'
    }
  ];

  const COTTAGE_DECOR = [
    // ---- Lamps (6) ----
    { id: 'lamp_sugar_star', kind: 'lamp', slot: 'lamp', icon: '🌟', name: '糖霜星芒吊灯', nameEn: 'Sugar Star Chandelier', price: 120, lightColor: 0xffe4a0, lightIntensity: 1.5, desc: '温柔的奶油金星芒吊灯。', descEn: 'Warm butter-gold star chandelier.' },
    { id: 'lamp_cocoa_lantern', kind: 'lamp', slot: 'lamp', icon: '🏮', name: '焦糖铜框暖灯', nameEn: 'Caramel Lantern Lamp', price: 140, lightColor: 0xffb36b, lightIntensity: 1.6, desc: '散落蜂蜜琥珀光的铜框吊灯。', descEn: 'Amber-glowing brass lantern.' },
    { id: 'lamp_peach_blossom', kind: 'lamp', slot: 'lamp', icon: '🌸', name: '桃花绢纱宫灯', nameEn: 'Peach Silk Palace Lamp', price: 180, lightColor: 0xffb8d2, lightIntensity: 1.55, desc: '映出淡淡桃花红晕的绢纱宫灯。', descEn: 'Soft rose silk palace lantern.' },
    { id: 'lamp_starry_halo', kind: 'lamp', slot: 'lamp', icon: '🌙', name: '星夜漩涡吊灯', nameEn: 'Starry Swirl Halo Lamp', price: 220, lightColor: 0xffe078, lightIntensity: 1.75, desc: '星月环绕的璀璨黄铜吊灯。', descEn: 'Glowing moon-and-star brass halo.' },
    { id: 'lamp_crystal_prism', kind: 'lamp', slot: 'lamp', icon: '💎', name: '七彩水晶吊灯', nameEn: 'Prism Crystal Chandelier', price: 280, lightColor: 0xc2f0ff, lightIntensity: 1.85, desc: '悬挂七彩菱晶的耀眼吊灯。', descEn: 'Dazzling prism crystal chandelier.' },
    { id: 'lamp_cloud_moon', kind: 'lamp', slot: 'lamp', icon: '✨', name: '九霄月轮仙灯', nameEn: 'Celestial Moon Halo Lamp', price: 340, lightColor: 0xe6f4ff, lightIntensity: 1.95, desc: '清冷圣洁的云端月轮神灯。', descEn: 'Radiant celestial moon halo.' },

    // ---- Furniture: Seat (4) ----
    { id: 'sofa_marshmallow', kind: 'furniture', slot: 'seat', icon: '🛋️', name: '棉花糖蓬松沙发', nameEn: 'Marshmallow Sofa', price: 180, desc: '坐上去像陷进粉色棉花糖里一样软绵。', descEn: 'Fluffy pastel marshmallow sofa.' },
    { id: 'sofa_truffle', kind: 'furniture', slot: 'seat', icon: '🍫', name: '松露软垫长椅', nameEn: 'Truffle Cushion Bench', price: 200, desc: '深棕可可木框配奶油长靠垫。', descEn: 'Dark cocoa bench with cream cushions.' },
    { id: 'bed_cloud_fluff', kind: 'furniture', slot: 'seat', icon: '🛏️', name: '云朵梦幻软床', nameEn: 'Cloud Fluff Bed', price: 280, desc: '被软绵白云包裹的午睡小床。', descEn: 'Cozy cloud-shaped nap bed.' },
    { id: 'swing_waffle', kind: 'furniture', slot: 'seat', icon: '🧺', name: '华夫藤编吊篮', nameEn: 'Waffle Hanging Chair', price: 320, desc: '轻轻晃动的焦糖藤编蛋形吊椅。', descEn: 'Gently swaying caramel egg chair.' },

    // ---- Furniture: Table (4) ----
    { id: 'desk_candy_craft', kind: 'furniture', slot: 'table', icon: '🧁', name: '彩泥手工圆桌', nameEn: 'Candy Craft Table', price: 160, desc: '马卡龙粉蓝配色的小巧手作桌椅组。', descEn: 'Pastel craft round table & stool.' },
    { id: 'desk_cocoa_clock', kind: 'furniture', slot: 'table', icon: '⚙️', name: '可可齿轮书桌', nameEn: 'Cocoa Gear Desk', price: 190, desc: '桌角嵌着黄铜小齿轮的匠心书桌。', descEn: 'Craftsman cocoa desk with brass gears.' },
    { id: 'desk_tea_low', kind: 'furniture', slot: 'table', icon: '🍵', name: '桃花低矮茶席', nameEn: 'Peach Blossom Tea Table', price: 240, desc: '配有两个软蒲团的东方矮茶几与茶壶。', descEn: 'Low timber tea table with cushions & teapot.' },
    { id: 'desk_starry_easel', kind: 'furniture', slot: 'table', icon: '🎨', name: '星夜木质画桌', nameEn: 'Starry Painter Easel & Desk', price: 260, desc: '自带小画架与颜料盘的木质工作桌。', descEn: 'Artist desk paired with a mini starry easel.' },

    // ---- Furniture: Rug (4) ----
    { id: 'rug_macaron', kind: 'furniture', slot: 'rug', icon: '🫧', name: '马卡龙双色圆毯', nameEn: 'Macaron Pastel Rug', price: 120, desc: '草莓粉与薄荷绿拼接的圆形绒毯。', descEn: 'Strawberry & mint woven round rug.' },
    { id: 'rug_choco_grid', kind: 'furniture', slot: 'rug', icon: '🧇', name: '华夫格子地毯', nameEn: 'Waffle Grid Rug', price: 140, desc: '焦糖格子编织的温暖大地毯。', descEn: 'Warm caramel waffle-grid rug.' },
    { id: 'rug_windmill', kind: 'furniture', slot: 'rug', icon: '🌿', name: '风谷青草编织毯', nameEn: 'Valley Meadow Rug', price: 180, desc: '绣着小花与风车纹样的手工布毯。', descEn: 'Hand-woven green meadow rug.' },
    { id: 'rug_crystal_star', kind: 'furniture', slot: 'rug', icon: '💠', name: '虹光星芒地毯', nameEn: 'Prismatic Star Rug', price: 260, desc: '印着八角星阵纹路的梦幻绒毯。', descEn: 'Luminous star-sigil centerpiece rug.' },

    // ---- Ornaments: Corner Left (4) ----
    { id: 'decor_clay_bunny', kind: 'ornament', slot: 'cornerL', icon: '🐰', name: '蜜桃歪耳粘土兔', nameEn: 'Crooked-Ear Clay Bunny', price: 100, desc: '蜜桃姐姐亲手捏的签名纪念小兔摆件！', descEn: 'Peach’s hand-signed crooked-ear clay bunny!' },
    { id: 'decor_choco_gear', kind: 'ornament', slot: 'cornerL', icon: '🕰️', name: '旋转可可齿轮塔', nameEn: 'Spinning Cocoa Gear Tower', price: 130, desc: '布朗大叔作品，可可齿轮会不停轻柔转动！', descEn: 'Uncle Brown’s gently rotating cocoa gear sculpture.' },
    { id: 'decor_mini_dragon', kind: 'ornament', slot: 'cornerL', icon: '🐉', name: '苍岚龙崽模型', nameEn: 'Mini Rift Dragon Statue', price: 220, desc: '霸气又可爱的缩小版苍岚小飞龙雕像。', descEn: 'Adorable miniature Zephyr Wyrm statue.' },
    { id: 'decor_crystal_tree', kind: 'ornament', slot: 'cornerL', icon: '🌳', name: '七彩水晶盆景树', nameEn: 'Rainbow Crystal Bonsai', price: 260, desc: '枝头结满七色晶簇的发光盆景。', descEn: 'Glowing bonsai bearing rainbow crystals.' },

    // ---- Ornaments: Corner Right (4) ----
    { id: 'decor_potted_peach', kind: 'ornament', slot: 'cornerR', icon: '🌺', name: '迷你桃花盆栽', nameEn: 'Mini Peach Bonsai', price: 110, desc: '四季盛开的粉嫩迷你桃树盆景。', descEn: 'Ever-blooming pink peach blossom pot.' },
    { id: 'decor_sunflower_vase', kind: 'ornament', slot: 'cornerR', icon: '🌻', name: '向日葵釉彩花瓶', nameEn: 'Starry Sunflower Vase', price: 140, desc: '致敬梵高星空的金灿灿向日葵陶瓶。', descEn: 'Golden sunflowers in a cobalt-glazed vase.' },
    { id: 'decor_cyber_gramophone', kind: 'ornament', slot: 'cornerR', icon: '📻', name: '复古胶带留声机', nameEn: 'Retro Tape Gramophone', price: 200, desc: '零七与小葵用胶带修好的怀旧音乐盒。', descEn: 'Offline Club’s taped retro music player.' },
    { id: 'decor_celestial_globe', kind: 'ornament', slot: 'cornerR', icon: '🌐', name: '星辰浑天仪', nameEn: 'Celestial Star Globe', price: 280, desc: '双环缓缓旋转的九霄星象仪。', descEn: 'Spinning golden celestial armillary sphere.' },

    // ---- Ornaments: Window / Shelf (4) ----
    { id: 'decor_cookie_jar', kind: 'ornament', slot: 'window', icon: '🍪', name: '满罐曲奇糖果罐', nameEn: 'Cookie & Candy Jar', price: 90, desc: '透明罐里装满彩糖豆和黄油小曲奇。', descEn: 'Glass jar packed with cookies and candy drops.' },
    { id: 'decor_cocoa_mug', kind: 'ornament', slot: 'window', icon: '☕', name: '热可可棉花糖杯组', nameEn: 'Hot Cocoa & Marshmallow Mugs', price: 95, desc: '冒着香甜热气的双人热可可杯。', descEn: 'Two warm mugs topped with mini marshmallows.' },
    { id: 'decor_wind_chime', kind: 'ornament', slot: 'window', icon: '🎐', name: '河谷琉璃风铃', nameEn: 'Valley Glass Wind Chime', price: 135, desc: '随微风轻晃的清脆琉璃风铃架。', descEn: 'Delicate swaying valley wind chime stand.' },
    { id: 'decor_mini_pyramid', kind: 'ornament', slot: 'window', icon: '🔺', name: '黄金分割小金字塔', nameEn: 'Golden Ratio Mini Pyramid', price: 190, desc: '泛着微光的吉萨 0.618 水晶金字塔。', descEn: 'Luminous 0.618 golden-ratio crystal pyramid.' }
  ];

  const BAZAAR_DISCOUNT_STEPS = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95];

  // Simulated friends for offline / local testing.
  // NOTE: testUniqueId is ONLY used for exact lookup simulation and NEVER exposed in public UIs/friends lists.
  const SIM_FRIENDS = [
    {
      publicHandle: 'sim_candy_01',
      testUniqueId: 'AMY-TEST-1001',
      nickname: '云朵棉花糖',
      level: 28,
      likes: 19,
      cottage: {
        activeHouseId: 'house_candy_dome',
        placed: {
          lamp: 'lamp_sugar_star',
          seat: 'sofa_marshmallow',
          table: 'desk_candy_craft',
          rug: 'rug_macaron',
          cornerL: 'decor_clay_bunny',
          cornerR: 'decor_potted_peach',
          window: 'decor_cookie_jar'
        }
      },
      bazaarOffers: [
        {
          offerId: 'sim_offer_1',
          kind: 'equip',
          itemId: 'wp_star_greatsword',
          refine: { level: 2, bonusPct: 28, crystalId: 'crystal_arcane', totalCostGold: 650 },
          discountPct: 75
        },
        {
          offerId: 'sim_offer_2',
          kind: 'rod',
          rodId: 'rod_2_candy',
          discountPct: 70
        }
      ]
    },
    {
      publicHandle: 'sim_choco_02',
      testUniqueId: 'AMY-TEST-2002',
      nickname: '焦糖小齿轮',
      level: 42,
      likes: 27,
      cottage: {
        activeHouseId: 'house_choco_waffle',
        placed: {
          lamp: 'lamp_cocoa_lantern',
          seat: 'sofa_truffle',
          table: 'desk_cocoa_clock',
          rug: 'rug_choco_grid',
          cornerL: 'decor_choco_gear',
          cornerR: 'decor_sunflower_vase',
          window: 'decor_cocoa_mug'
        }
      },
      bazaarOffers: [
        {
          offerId: 'sim_offer_3',
          kind: 'equip',
          itemId: 'wp_merchant_katana',
          refine: { level: 3, bonusPct: 44, crystalId: 'crystal_star', totalCostGold: 1245 },
          discountPct: 65
        },
        {
          offerId: 'sim_offer_4',
          kind: 'rod',
          rodId: 'rod_3_cocoa',
          discountPct: 75
        }
      ]
    },
    {
      publicHandle: 'sim_star_03',
      testUniqueId: 'AMY-TEST-3003',
      nickname: '星夜小画师',
      level: 55,
      likes: 34,
      cottage: {
        activeHouseId: 'house_starry_studio',
        placed: {
          lamp: 'lamp_starry_halo',
          seat: 'swing_waffle',
          table: 'desk_starry_easel',
          rug: 'rug_crystal_star',
          cornerL: 'decor_mini_dragon',
          cornerR: 'decor_sunflower_vase',
          window: 'decor_mini_pyramid'
        }
      },
      bazaarOffers: [
        {
          offerId: 'sim_offer_5',
          kind: 'equip',
          itemId: 'top_chrono_aegis',
          refine: { level: 2, bonusPct: 42, crystalId: 'crystal_dragon', totalCostGold: 1406 },
          discountPct: 80
        }
      ]
    },
    {
      publicHandle: 'sim_peach_04',
      testUniqueId: 'AMY-TEST-4004',
      nickname: '桃林听风客',
      level: 68,
      likes: 41,
      cottage: {
        activeHouseId: 'house_peach_tea',
        placed: {
          lamp: 'lamp_peach_blossom',
          seat: 'bed_cloud_fluff',
          table: 'desk_tea_low',
          rug: 'rug_windmill',
          cornerL: 'decor_crystal_tree',
          cornerR: 'decor_potted_peach',
          window: 'decor_wind_chime'
        }
      },
      bazaarOffers: [
        {
          offerId: 'sim_offer_6',
          kind: 'equip',
          itemId: 'wp_sylvan_staff',
          refine: { level: 3, bonusPct: 68, crystalId: 'crystal_elf', totalCostGold: 2187 },
          discountPct: 70
        },
        {
          offerId: 'sim_offer_7',
          kind: 'rod',
          rodId: 'rod_4_starlight',
          discountPct: 80
        }
      ]
    },
    {
      publicHandle: 'sim_sky_05',
      testUniqueId: 'AMY-TEST-5005',
      nickname: '九霄摘星童',
      level: 85,
      likes: 56,
      cottage: {
        activeHouseId: 'house_celestial_pavilion',
        placed: {
          lamp: 'lamp_cloud_moon',
          seat: 'bed_cloud_fluff',
          table: 'desk_tea_low',
          rug: 'rug_crystal_star',
          cornerL: 'decor_crystal_tree',
          cornerR: 'decor_celestial_globe',
          window: 'decor_wind_chime'
        }
      },
      bazaarOffers: [
        {
          offerId: 'sim_offer_8',
          kind: 'equip',
          itemId: 'wp_celestial_halberd',
          refine: { level: 3, bonusPct: 70, crystalId: 'crystal_celestial', totalCostGold: 2187 },
          discountPct: 85
        }
      ]
    }
  ];

  const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const HOUSE_MAP = byId(COTTAGE_HOUSES);
  const DECOR_MAP = byId(COTTAGE_DECOR);
  const ROD_MAP = byId(FISHING_RODS);
  const CRYSTAL_CROP_MAP = byId(CRYSTAL_CROPS);
  const HERB_CROP_MAP = byId(HERB_CROPS);

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BACKYARD_DATA = {
    HOUR_MS,
    MIN_MS,
    PLOT_RULES,
    CRYSTAL_SEED_ID,
    CRYSTAL_MAX_QTY,
    CRYSTAL_CROPS,
    HERB_SEED_ID,
    HERB_MAX_QTY,
    HERB_CROPS,
    POND_DURATION_MS,
    ESSENCE_IDS,
    FISHING_RODS,
    FLAVOR_FISH,
    SPOIL_STORIES,
    COTTAGE_HOUSES,
    COTTAGE_DECOR,
    BAZAAR_DISCOUNT_STEPS,
    SIM_FRIENDS,
    getHouseDef: (id) => HOUSE_MAP[id] || null,
    getDecorDef: (id) => DECOR_MAP[id] || null,
    getRodDef: (id) => ROD_MAP[id] || null,
    getCrystalCropDef: (id) => CRYSTAL_CROP_MAP[id] || null,
    getHerbCropDef: (id) => HERB_CROP_MAP[id] || null
  };
})(window);
