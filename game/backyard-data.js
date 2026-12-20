(function (global) {
  'use strict';

  const HOUR_MS = 60 * 60 * 1000;
  const MIN_MS = 60 * 1000;

  const PLOT_RULES = {
    maxCap: 5,
    unlockBaseLevel: 30,
    levelStep: 20,
    prices: {
      crystal: [0, 1000, 2000, 4000, 8000],
      herb: [0, 1000, 2000, 4000, 8000],
      pond: [0, 1000, 2000, 4000, 8000]
    }
  };

  const NPC_RULE_CHAPTERS = [
    {
      zone: 'crystal',
      icon: '💎',
      title: '第一段 · 晶石园规则',
      titleEn: 'Rule 1 · Crystal Garden',
      text: '在【晶石园】里，我们用「野兽灵晶」做种来培育四大部族晶石（龙族24小时、精灵/炽焰30小时、天族36小时）。每块晶地最多投入3颗野兽灵晶、成熟一次最多收获3颗对应部族晶石！记得要在成熟后、超过培育时长一倍前收下哦，不然调皮的大风或云朵小怪会把它们吹散弄丢。当你达到 Lv.30 并听完这三段规则，我就免费送你第一块晶石地（购置第一套小屋同样需达到 Lv.30 开启）！以后每升20级（50/70/90/110级）还能用金币加买第2–5块新地（1,000 / 2,000 / 4,000 / 8,000 金币），5块封顶。',
      textEn: 'In the Crystal Garden, plant 1–3 Beast Spirit Crystals to grow Clan Crystals (Dragon 24h, Elf/Pyro 30h, Celestial 36h) for up to 3 crystals per harvest! Harvest before 2× grow time or winds/imps will spoil them. Reach Lv.30 and read all 3 rules to get your 1st plot FREE (buying your 1st cottage also unlocks at Lv.30), then expand every +20 levels (Lv.50/70/90/110 at 1,000 / 2,000 / 4,000 / 8,000 G, cap 5).'
    },
    {
      zone: 'herb',
      icon: '🌿',
      title: '第二段 · 草药园规则',
      titleEn: 'Rule 2 · Herb Garden',
      text: '在【草药园】里，我们用「桃花灵露草」做种，专种 T4–T7 阶的高价值草药：向日葵星露（8小时）、汴河春茗芽（9小时）、纳米修复液（10小时）和沙海金莲（12小时）。每块药地最多投入5棵种，成熟后一次就能收获5棵草药！同样记住：超过本身时长一倍没收就会被棉花糖小怪或蜜蜂顺走哦。达到 Lv.30 听完规则后，第一块药地也是免费送给你！',
      textEn: 'In the Herb Garden, plant 1–5 Peach Dew Herbs to cultivate T4–T7 high-tier herbs (8h–12h) for up to 5 herbs per harvest! Collect before 2× grow time or marshmallow imps will nibble them. Your 1st herb plot is also gifted FREE at Lv.30 after learning all 3 rules!'
    },
    {
      zone: 'pond',
      icon: '🎣',
      title: '第三段 · 鱼塘与渔具规则',
      titleEn: 'Rule 3 · Fish Pond & Rods',
      text: '在桥边的【鱼塘】挂机钓鱼不需要任何种子或鱼饵！每次下竿只需25分钟（成熟后保留1小时，超过1小时25分钟大鱼会拽断鱼线逃跑），每个钓鱼位每天最多钓 4 次（每钓位共 100 分钟，次日零点重置）。你自带的简易竹钓竿每次25分钟固定钓1条鱼、必出1个五行精魄（零概率稳稳拿）。去糖巧集市还能购买2–9阶高级渔具（50级可直接买2阶，之后每增加10级解锁1阶直至120级9阶；价格按1.5倍递增：400G到6,836G），25分钟固定钓2–9条鱼出2–9个精魄，闲置渔具也能挂牌交易！达到 Lv.30 听完这段规则，我立刻把第一块晶地、第一块药地和第一个钓鱼位一起送给你！',
      textEn: 'Fishing at the pond needs zero seeds! Cast for 25 minutes (1h grace after ready, spoils at 1h 25m), up to 4 casts (100 min) per fishing spot per day (resets at midnight). Your starter rod guarantees 1 fish = 1 random Five-Element Essence every 25m; Tier 2–9 rods unlock from Lv.50 (T2) and every +10 levels up to Lv.120 (T9), scaling 1.5× in price (400G–6,836G) for 2–9 guaranteed essences (and can be resold!). Finish reading at Lv.30 to claim all 3 starter plots FREE!'
    }
  ];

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

  const POND_DURATION_MS = 25 * MIN_MS;
  const POND_SPOIL_GRACE_MS = 60 * MIN_MS;
  const POND_DAILY_LIMIT = 4;
  const POND_DAILY_MAX_MIN = 100;
  const ESSENCE_IDS = ['essence_metal', 'essence_wood', 'essence_water', 'essence_fire', 'essence_earth'];

  const FISHING_RODS = [
    {
      id: 'rod_1_bamboo',
      tier: 1,
      reqLevel: 1,
      icon: '🎋',
      name: '1阶 · 简易竹钓竿',
      nameEn: 'T1 · Simple Bamboo Rod',
      fishCount: 1,
      price: 0,
      starter: true,
      color: '#8cc270',
      desc: '新手自带渔具：每 25 分钟固定钓起 1 条鱼，必得 1 个随机五行精魄。',
      descEn: 'Starter rod: guarantees 1 fish & 1 random Five-Element Essence every 25m.'
    },
    {
      id: 'rod_2_candy',
      tier: 2,
      reqLevel: 50,
      icon: '🍭',
      name: '2阶 · 糖霜双钩竿',
      nameEn: 'T2 · Sugar Twin-Hook Rod',
      fishCount: 2,
      price: 400,
      starter: false,
      color: '#ff9ec5',
      desc: '糖果双钩（Lv.50）：每 25 分钟固定钓起 2 条鱼，必得 2 个随机五行精魄。',
      descEn: 'Twin candy hooks (Lv.50): guarantees 2 fish & 2 essences every 25m.'
    },
    {
      id: 'rod_3_cocoa',
      tier: 3,
      reqLevel: 60,
      icon: '🍫',
      name: '3阶 · 可可三叉竿',
      nameEn: 'T3 · Cocoa Trident Rod',
      fishCount: 3,
      price: 600,
      starter: false,
      color: '#9e5a32',
      desc: '可可三叉钩（Lv.60）：每 25 分钟固定钓起 3 条鱼，必得 3 个随机五行精魄。',
      descEn: 'Cocoa trident (Lv.60): guarantees 3 fish & 3 essences every 25m.'
    },
    {
      id: 'rod_4_starlight',
      tier: 4,
      reqLevel: 70,
      icon: '🌟',
      name: '4阶 · 星辉四星竿',
      nameEn: 'T4 · Starlight Quad Rod',
      fishCount: 4,
      price: 900,
      starter: false,
      color: '#ffd56b',
      desc: '星辉四钩（Lv.70）：每 25 分钟固定钓起 4 条鱼，必得 4 个随机五行精魄。',
      descEn: 'Starlight quad (Lv.70): guarantees 4 fish & 4 essences every 25m.'
    },
    {
      id: 'rod_5_emerald',
      tier: 5,
      reqLevel: 80,
      icon: '🍃',
      name: '5阶 · 青风五灵竿',
      nameEn: 'T5 · Emerald Fivefold Rod',
      fishCount: 5,
      price: 1350,
      starter: false,
      color: '#4cd995',
      desc: '青风五灵（Lv.80）：每 25 分钟固定钓起 5 条鱼，必得 5 个随机五行精魄。',
      descEn: 'Fivefold wind rod (Lv.80): guarantees 5 fish & 5 essences every 25m.'
    },
    {
      id: 'rod_6_dragon',
      tier: 6,
      reqLevel: 90,
      icon: '🐉',
      name: '6阶 · 苍岚六龙竿',
      nameEn: 'T6 · Dragon Six-Scale Rod',
      fishCount: 6,
      price: 2025,
      starter: false,
      color: '#9c72ff',
      desc: '苍岚龙纹竿（Lv.90）：每 25 分钟固定钓起 6 条鱼，必得 6 个随机五行精魄。',
      descEn: 'Dragon scale rod (Lv.90): guarantees 6 fish & 6 essences every 25m.'
    },
    {
      id: 'rod_7_rainbow',
      tier: 7,
      reqLevel: 100,
      icon: '🌈',
      name: '7阶 · 虹彩七曜竿',
      nameEn: 'T7 · Rainbow Prism Rod',
      fishCount: 7,
      price: 3038,
      starter: false,
      color: '#ff8cc8',
      desc: '七彩棱镜竿（Lv.100）：每 25 分钟固定钓起 7 条鱼，必得 7 个随机五行精魄。',
      descEn: 'Rainbow prism rod (Lv.100): guarantees 7 fish & 7 essences every 25m.'
    },
    {
      id: 'rod_8_celestial',
      tier: 8,
      reqLevel: 110,
      icon: '☁️',
      name: '8阶 · 九霄八宝神竿',
      nameEn: 'T8 · Celestial Octa-Rod',
      fishCount: 8,
      price: 4557,
      starter: false,
      color: '#7cd4ff',
      desc: '九霄神竿（Lv.110）：每 25 分钟固定钓起 8 条鱼，必得 8 个随机五行精魄！',
      descEn: 'Supreme celestial rod (Lv.110): guarantees 8 fish & 8 essences every 25m!'
    },
    {
      id: 'rod_9_starocean',
      tier: 9,
      reqLevel: 120,
      icon: '🌌',
      name: '9阶 · 星海九霄圣竿',
      nameEn: 'T9 · Star-Ocean Sovereign Rod',
      fishCount: 9,
      price: 6836,
      starter: false,
      color: '#ffd066',
      desc: '传说圣竿（Lv.120）：每 25 分钟固定钓起 9 条鱼，必得 9 个随机五行精魄！',
      descEn: 'Legendary Lv.120 rod: guarantees 9 fish & 9 essences every 25m!'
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
      price: 1580,
      palette: { wall: 0xffeef4, roof: 0xff9ec5, trim: 0xfff8f0, floor: 0xfbe0ea },
      desc: '粉白奶油圆顶搭配糖珠烟囱与草莓门框，甜美温馨的后花园入门屋。',
      descEn: 'Pastel cream dome with candy-sprinkle chimney and strawberry archway.'
    },
    {
      id: 'house_choco_waffle',
      icon: '🍫',
      name: '可可华夫木屋',
      nameEn: 'Cocoa Waffle Cabin',
      price: 1580,
      palette: { wall: 0xf4dcc0, roof: 0x6b3a1e, trim: 0xd99b52, floor: 0x8d522c },
      desc: '焦糖华夫屋顶与黑巧原木梁架，满屋浓郁温润的烤可可香气。',
      descEn: 'Caramel waffle roof with dark cocoa timber beams and warm wood floor.'
    },
    {
      id: 'house_gingerbread',
      icon: '🍪',
      name: '姜饼糖霜小屋',
      nameEn: 'Gingerbread Frosting Cottage',
      price: 1580,
      palette: { wall: 0xc97b42, roof: 0xfff6eb, trim: 0xff6b8b, floor: 0xdeb07c },
      desc: '拐杖糖立柱与厚厚白色糖霜檐角，像咬一口就能甜到心里的童话饼干屋。',
      descEn: 'Candy-cane columns, snowy icing eaves, and warm cookie-brick walls.'
    },
    {
      id: 'house_wind_loft',
      icon: '🌬️',
      name: '风谷木质阁楼',
      nameEn: 'Wind Valley Timber Loft',
      price: 1580,
      palette: { wall: 0xf6eedb, roof: 0x4b9c6e, trim: 0x8b5e3c, floor: 0xd8b482 },
      desc: '侧墙带着缓缓转动的木制风车与青苔石基，还原风之河谷的自然气息。',
      descEn: 'Timber loft with a gentle spinning windmill and natural stone base.'
    },
    {
      id: 'house_peach_tea',
      icon: '🌸',
      name: '桃花木韵茶居',
      nameEn: 'Peach Blossom Tea Cottage',
      price: 1580,
      palette: { wall: 0xfff5ec, roof: 0xd85a7f, trim: 0x693f2e, floor: 0xe6d4a8 },
      desc: '圆形月洞花窗外探出粉红桃花枝，雅致清幽的东方茶室小筑。',
      descEn: 'Moon-gate blossom window with curved crimson eaves and tatami floor.'
    },
    {
      id: 'house_starry_studio',
      icon: '🎨',
      name: '星空蓝调画室',
      nameEn: 'Starry Night Atelier',
      price: 1580,
      palette: { wall: 0x223b6e, roof: 0x19294e, trim: 0xf6c945, floor: 0x5c4738 },
      desc: '钴蓝星夜壁画墙面与穹顶星月天窗，专为小画家打造的灵感工作室。',
      descEn: 'Cobalt starry walls, crescent roof finial, and luminous artist skylight.'
    },
    {
      id: 'house_crystal_dome',
      icon: '💎',
      name: '虹彩水晶温室',
      nameEn: 'Rainbow Crystal Conservatory',
      price: 1980,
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
    { id: 'lamp_cloud_moon', kind: 'lamp', slot: 'lamp', icon: '✨', name: '九霄月轮仙灯', nameEn: 'Celestial Moon Halo Lamp', price: 310, lightColor: 0xe6f4ff, lightIntensity: 1.95, desc: '清冷圣洁的云端月轮神灯。', descEn: 'Radiant celestial moon halo.' },

    // ---- Furniture: Seat (4) -> subKind: rest ----
    { id: 'sofa_marshmallow', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛋️', name: '棉花糖蓬松沙发', nameEn: 'Marshmallow Sofa', price: 180, desc: '坐上去像陷进粉色棉花糖里一样软绵。', descEn: 'Fluffy pastel marshmallow sofa.' },
    { id: 'sofa_truffle', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🍫', name: '松露软垫长椅', nameEn: 'Truffle Cushion Bench', price: 200, desc: '深棕可可木框配奶油长靠垫。', descEn: 'Dark cocoa bench with cream cushions.' },
    { id: 'bed_cloud_fluff', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛏️', name: '云朵梦幻软床', nameEn: 'Cloud Fluff Bed', price: 560, desc: '被软绵白云包裹的午睡小床。', descEn: 'Cozy cloud-shaped nap bed.' },
    { id: 'swing_waffle', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🧺', name: '华夫藤编吊篮', nameEn: 'Waffle Hanging Chair', price: 250, desc: '轻轻晃动的焦糖藤编蛋形吊椅。', descEn: 'Gently swaying caramel egg chair.' },

    // ---- Furniture: Table (4) -> subKind: desk ----
    { id: 'desk_candy_craft', kind: 'furniture', subKind: 'desk', slot: 'table', icon: '🧁', name: '彩泥手工圆桌', nameEn: 'Candy Craft Table', price: 210, desc: '马卡龙粉蓝配色的小巧手作桌椅组。', descEn: 'Pastel craft round table & stool.' },
    { id: 'desk_cocoa_clock', kind: 'furniture', subKind: 'desk', slot: 'table', icon: '⚙️', name: '可可齿轮书桌', nameEn: 'Cocoa Gear Desk', price: 235, desc: '桌角嵌着黄铜小齿轮的匠心书桌。', descEn: 'Craftsman cocoa desk with brass gears.' },
    { id: 'desk_tea_low', kind: 'furniture', subKind: 'desk', slot: 'table', icon: '🍵', name: '桃花低矮茶席', nameEn: 'Peach Blossom Tea Table', price: 255, desc: '配有两个软蒲团的东方矮茶几与茶壶。', descEn: 'Low timber tea table with cushions & teapot.' },
    { id: 'desk_starry_easel', kind: 'furniture', subKind: 'desk', slot: 'table', icon: '🎨', name: '星夜木质画桌', nameEn: 'Starry Painter Easel & Desk', price: 280, desc: '自带小画架与颜料盘的木质工作桌。', descEn: 'Artist desk paired with a mini starry easel.' },

    // ---- Furniture: Rug (4) -> subKind: rug ----
    { id: 'rug_macaron', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '🫧', name: '马卡龙双色圆毯', nameEn: 'Macaron Pastel Rug', price: 120, desc: '草莓粉与薄荷绿拼接的圆形绒毯。', descEn: 'Strawberry & mint woven round rug.' },
    { id: 'rug_choco_grid', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '🧇', name: '华夫格子地毯', nameEn: 'Waffle Grid Rug', price: 140, desc: '焦糖格子编织的温暖大地毯。', descEn: 'Warm caramel waffle-grid rug.' },
    { id: 'rug_windmill', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '🌿', name: '风谷青草编织毯', nameEn: 'Valley Meadow Rug', price: 180, desc: '绣着小花与风车纹样的手工布毯。', descEn: 'Hand-woven green meadow rug.' },
    { id: 'rug_crystal_star', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '💠', name: '虹光星芒地毯', nameEn: 'Prismatic Star Rug', price: 220, desc: '印着八角星阵纹路的梦幻绒毯。', descEn: 'Luminous star-sigil centerpiece rug.' },

    // ---- Ornaments: Corner Left (4) ----
    { id: 'decor_clay_bunny', kind: 'ornament', slot: 'cornerL', icon: '🐰', name: '蜜桃歪耳粘土兔', nameEn: 'Crooked-Ear Clay Bunny', price: 100, desc: '蜜桃姐姐亲手捏的签名纪念小兔摆件！', descEn: 'Peach’s hand-signed crooked-ear clay bunny!' },
    { id: 'decor_choco_gear', kind: 'ornament', slot: 'cornerL', icon: '🕰️', name: '旋转可可齿轮塔', nameEn: 'Spinning Cocoa Gear Tower', price: 130, desc: '布朗大叔作品，可可齿轮会不停轻柔转动！', descEn: 'Uncle Brown’s gently rotating cocoa gear sculpture.' },
    { id: 'decor_mini_dragon', kind: 'ornament', slot: 'cornerL', icon: '🐉', name: '苍岚龙崽模型', nameEn: 'Mini Rift Dragon Statue', price: 180, desc: '霸气又可爱的缩小版苍岚小飞龙雕像。', descEn: 'Adorable miniature Zephyr Wyrm statue.' },
    { id: 'decor_crystal_tree', kind: 'ornament', slot: 'cornerL', icon: '🌳', name: '七彩水晶盆景树', nameEn: 'Rainbow Crystal Bonsai', price: 200, desc: '枝头结满七色晶簇的发光盆景。', descEn: 'Glowing bonsai bearing rainbow crystals.' },

    // ---- Ornaments: Corner Right (4) ----
    { id: 'decor_potted_peach', kind: 'ornament', slot: 'cornerR', icon: '🌺', name: '迷你桃花盆栽', nameEn: 'Mini Peach Bonsai', price: 110, desc: '四季盛开的粉嫩迷你桃树盆景。', descEn: 'Ever-blooming pink peach blossom pot.' },
    { id: 'decor_sunflower_vase', kind: 'ornament', slot: 'cornerR', icon: '🌻', name: '向日葵釉彩花瓶', nameEn: 'Starry Sunflower Vase', price: 140, desc: '致敬梵高星空的金灿灿向日葵陶瓶。', descEn: 'Golden sunflowers in a cobalt-glazed vase.' },
    { id: 'decor_cyber_gramophone', kind: 'ornament', slot: 'cornerR', icon: '📻', name: '复古胶带留声机', nameEn: 'Retro Tape Gramophone', price: 165, desc: '零七与小葵用胶带修好的怀旧音乐盒。', descEn: 'Awaken Youth Club’s taped retro music player.' },
    { id: 'decor_celestial_globe', kind: 'ornament', slot: 'cornerR', icon: '🌐', name: '星辰浑天仪', nameEn: 'Celestial Star Globe', price: 215, desc: '双环缓缓旋转的九霄星象仪。', descEn: 'Spinning golden celestial armillary sphere.' },

    // ---- Ornaments: Window / Shelf (4) ----
    { id: 'decor_cookie_jar', kind: 'ornament', slot: 'window', icon: '🍪', name: '满罐曲奇糖果罐', nameEn: 'Cookie & Candy Jar', price: 90, desc: '透明罐里装满彩糖豆和黄油小曲奇。', descEn: 'Glass jar packed with cookies and candy drops.' },
    { id: 'decor_cocoa_mug', kind: 'ornament', slot: 'window', icon: '☕', name: '热可可棉花糖杯组', nameEn: 'Hot Cocoa & Marshmallow Mugs', price: 95, desc: '冒着香甜热气的双人热可可杯。', descEn: 'Two warm mugs topped with mini marshmallows.' },
    { id: 'decor_wind_chime', kind: 'ornament', slot: 'window', icon: '🎐', name: '河谷琉璃风铃', nameEn: 'Valley Glass Wind Chime', price: 135, desc: '随微风轻晃的清脆琉璃风铃架。', descEn: 'Delicate swaying valley wind chime stand.' },
    { id: 'decor_mini_pyramid', kind: 'ornament', slot: 'window', icon: '🔺', name: '黄金分割小金字塔', nameEn: 'Golden Ratio Mini Pyramid', price: 155, desc: '泛着微光的吉萨 0.618 水晶金字塔。', descEn: 'Luminous 0.618 golden-ratio crystal pyramid.' },

    // ---- Sculptural Lamps (+7) ----
    { id: 'lamp_bamboo_trio', kind: 'lamp', slot: 'lamp', icon: '🏮', name: '竹编三头垂吊灯', nameEn: 'Woven Bamboo Trio Pendant', price: 260, lightColor: 0xffd699, lightIntensity: 1.75, desc: '错落垂吊的天然藤编三灯罩，散落温润暖光。', descEn: 'Staggered trio of woven rattan shades casting warm golden light.' },
    { id: 'lamp_sputnik_halo', kind: 'lamp', slot: 'lamp', icon: '✨', name: '轻奢金环星芒枝形灯', nameEn: 'Gilded Sputnik Halo Chandelier', price: 340, lightColor: 0xffe8b0, lightIntensity: 2.0, desc: '金色光环与晶莹星球交错放射的轻奢艺术主灯。', descEn: 'Radiating brass arms alternating crystal globes and glowing halo rings.' },
    { id: 'lamp_linear_ring_bar', kind: 'lamp', slot: 'lamp', icon: '⭕', name: '双环横杆分子吊灯', nameEn: 'Double-Ring Linear Bar Lamp', price: 295, lightColor: 0xffebb8, lightIntensity: 1.85, desc: '纤细黄铜横杆串联发光双环与玻璃泡泡球灯。', descEn: 'Slim brass linear bar linking glowing twin rings and glass orbs.' },
    { id: 'lamp_triple_black_rings', kind: 'lamp', slot: 'lamp', icon: '🖤', name: '极简黑金三层悬浮环灯', nameEn: 'Tiered Matte-Black Floating Rings', price: 365, lightColor: 0xf4f7ff, lightIntensity: 2.0, desc: '三圈大小渐变悬浮黑框内嵌明亮暖白光带。', descEn: 'Three suspended matte-black rings lined with bright LED halos.' },
    { id: 'lamp_brass_six_island', kind: 'lamp', slot: 'lamp', icon: '🕯️', name: '黄铜六头水晶岛台长吊灯', nameEn: 'Brass 6-Light Crystal Island Bar', price: 350, lightColor: 0xffe6b3, lightIntensity: 1.95, desc: '优雅一字长杆排列六盏棱面水晶玻璃钟罩灯。', descEn: 'Architectural brass linear bar holding six faceted crystal bells.' },
    { id: 'lamp_geometric_frames', kind: 'lamp', slot: 'lamp', icon: '🔲', name: '摩登重叠方框吸顶灯', nameEn: 'Layered Geometric Frame Light', price: 325, lightColor: 0xfff3d6, lightIntensity: 1.9, desc: '错位交叠的几何黑金矩形灯框，充满现代立体感。', descEn: 'Interlocking geometric rectangular frames with crisp perimeter glow.' },
    { id: 'lamp_crystal_rain_tubes', kind: 'lamp', slot: 'lamp', icon: '💧', name: '流光冰柱瀑布吊灯', nameEn: 'Cascading Crystal Tube Chandelier', price: 385, lightColor: 0xfff0d4, lightIntensity: 2.05, desc: '十一束高低起伏的香槟金水晶光柱如星雨垂落。', descEn: 'Cascading spiral of slender champagne-gold crystal light tubes.' },

    // ---- Plush Beds with Soft Pillows (+4) -> subKind: rest ----
    { id: 'bed_macaron_dream', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛏️', name: '马卡龙奶油云朵大床', nameEn: 'Macaron Cream Plush Bed', price: 640, desc: '云朵造型软包床头配蓬松奶油被与双倍软枕。', descEn: 'Scalloped cloud headboard, creamy duvet, and twin fluffy pillows.' },
    { id: 'bed_walnut_nordic', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛏️', name: '胡桃木暖咖软枕大床', nameEn: 'Walnut Nordic Plush Bed', price: 680, desc: '温润实木床架搭配燕麦厚被与大号抱枕组。', descEn: 'Warm walnut frame with oat linen quilt and oversized soft pillows.' },
    { id: 'bed_starry_canopy', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛏️', name: '星夜天鹅绒双枕大床', nameEn: 'Starry Velvet Plush Bed', price: 720, desc: '深海天鹅绒镶金床头配软糯奶蓝被褥与星月靠枕。', descEn: 'Deep velvet gold-trimmed headboard with cloud-soft blue bedding.' },
    { id: 'bed_mint_forest', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛏️', name: '薄荷森林软包大床', nameEn: 'Mint Breeze Upholstered Bed', price: 660, desc: '清新薄荷绿软包床背，配两只雪白绵软大枕头。', descEn: 'Fresh sage-mint upholstered headboard with plump snow-white pillows.' },

    // ---- Single Chaise Loungers (+2) & Single Armchairs (+2) -> subKind: rest ----
    { id: 'chair_lounger_cream', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛋️', name: '云朵奶油单人躺椅', nameEn: 'Cream Cloud Chaise Lounger', price: 210, desc: '贴合曲线的流线型单人贵妃躺椅，配颈部软枕。', descEn: 'Contoured ergonomic cream chaise lounger with neck bolster.' },
    { id: 'chair_lounger_caramel', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🪑', name: '焦糖皮质单人躺椅', nameEn: 'Caramel Leather Lounge Chair', price: 240, desc: '胡桃曲木背壳配厚实焦糖软包座垫与配套脚凳。', descEn: 'Bentwood caramel lounge chair paired with a tilted matching ottoman.' },
    { id: 'chair_armchair_sage', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🪑', name: '森系丝绒单人扶手椅', nameEn: 'Sage Velvet Armchair', price: 165, desc: '宽大厚实的鼠尾草绿丝绒单人沙发椅，配姜黄靠枕。', descEn: 'Plush sage velvet armchair with oak legs and mustard accent pillow.' },
    { id: 'chair_armchair_terracotta', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🧡', name: '南瓜奶油单人扶手椅', nameEn: 'Pumpkin Terracotta Armchair', price: 175, desc: '贝壳环抱造型陶土橙单人扶手椅，软萌包裹感十足。', descEn: 'Curved terracotta velvet shell armchair with creamy round cushion.' },

    // ---- Luxury Sofas (Single / Double / 85% Bundle Sets) & L-Shaped Sectionals (+13) -> subKind: rest ----
    { id: 'sofa_lux_cream_1', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛋️', name: '奶油金边竖纹单人沙发', nameEn: 'Cream Channeled Luxury Armchair', price: 200, desc: '奶白竖纹褶皱围合黑胡桃金环扶手，优雅轻奢百搭款。', descEn: 'Ribbed ivory luxury armchair framed with espresso wood and brushed gold rings.' },
    { id: 'sofa_lux_cream_2', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🛋️', name: '奶油金边竖纹双人沙发', nameEn: 'Cream Channeled Luxury Sofa', price: 300, desc: '蓬松奶白竖纹大双人沙发搭鎏金饰边与焦糖抱枕，适配甜品屋与仙阁。', descEn: 'Two-seat ribbed ivory sofa with gold-ringed walnut arm inlays and plush pillows.' },
    { id: 'sofa_set_cream', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '👑', name: '奶油金边轻奢沙发套装', nameEn: 'Cream Channeled Sofa Set (1+2)', price: 425, bundleIds: ['sofa_lux_cream_1', 'sofa_lux_cream_2'], bundleDiscount: 85, desc: '包含单人+双人奶油竖纹沙发各1件（立享85折组合价，买后可分开摆放）！', descEn: 'Includes 1 armchair + 1 double sofa at 15% bundle savings (can be placed separately)!' },
    { id: 'sofa_lux_navy_1', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '💙', name: '星夜蓝鎏金拉扣单人沙发', nameEn: 'Starry Sapphire Velvet Armchair', price: 220, desc: '深邃宝石蓝天鹅绒菱格拉扣配镜面金包边，自带星夜氛围。', descEn: 'Deep sapphire tufted velvet armchair wrapped in mirror-gold trim.' },
    { id: 'sofa_lux_navy_2', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🌌', name: '星夜蓝鎏金拉扣双人沙发', nameEn: 'Starry Sapphire Velvet Sofa', price: 320, desc: '古典切斯特菲尔德拉扣背与鎏金底座，天生绝配星空蓝调画室！', descEn: 'Tufted sapphire Chesterfield loveseat with sweeping gold base and quilted sides.' },
    { id: 'sofa_set_navy', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '✨', name: '星夜蓝丝绒轻奢套装', nameEn: 'Starry Sapphire Sofa Set (1+2)', price: 459, bundleIds: ['sofa_lux_navy_1', 'sofa_lux_navy_2'], bundleDiscount: 85, desc: '星夜蓝鎏金单人+双人沙发整套组合（85折特惠，可独立移动摆放）。', descEn: 'Complete sapphire velvet armchair + loveseat bundle (15% off, movable pieces).' },
    { id: 'sofa_lux_grey_1', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🩶', name: '云灰金框竖纹单人沙发', nameEn: 'Dove-Grey Velvet Armchair', price: 200, desc: '银雾云灰丝绒内折竖纹，嵌香槟金包框与高挑金脚。', descEn: 'Dove-grey pleated velvet armchair with brushed champagne-gold frame & legs.' },
    { id: 'sofa_lux_grey_2', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🕊️', name: '云灰金框竖纹双人沙发', nameEn: 'Dove-Grey Velvet Sofa', price: 300, desc: '清冷高级莫兰迪灰丝绒双人沙发，搭香槟金饰边衬出水晶通透感。', descEn: 'Morandi dove-grey channel-tufted loveseat trimmed with brushed gold bands.' },
    { id: 'sofa_set_grey', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '💎', name: '云灰金框轻奢沙发套装', nameEn: 'Dove-Grey Velvet Sofa Set (1+2)', price: 425, bundleIds: ['sofa_lux_grey_1', 'sofa_lux_grey_2'], bundleDiscount: 85, desc: '云灰金框单人+双人丝绒沙发套组（85折组合价，买即双件入屋）。', descEn: 'Includes 1 dove-grey armchair + 1 double sofa at 15% bundle discount.' },
    { id: 'sofa_l_teal_cloud', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🐚', name: '湖青海盐L型组合沙发', nameEn: 'Teal & Cream Quilted L-Sectional', price: 480, desc: '珍珠白烤漆底框配湖青绗缝头枕与贵妃榻，珊瑚红抱枕点亮糖果水晶屋。', descEn: 'Sleek white-trimmed L-sectional with aqua quilted headrests and coral pillows.' },
    { id: 'sofa_l_cream_gold', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🧈', name: '奶白拉扣金边L型沙发', nameEn: 'Ivory Gold-Trim Tufted L-Sectional', price: 510, desc: '暖乳白宽厚拉扣扶手配全圈香槟金围边，搭焦糖与森绿靠枕，温暖高级。', descEn: 'Warm ivory L-sectional featuring tufted side arms, gold base trim & caramel pillows.' },
    { id: 'sofa_l_plum_velvet', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🍇', name: '紫晶天鹅绒拉扣L型沙发', nameEn: 'Royal Plum Chesterfield L-Sectional', price: 520, desc: '醇厚紫罗兰天鹅绒满背拉扣搭配葫芦金脚与金丝抱枕，雅致华贵。', descEn: 'Rich plum velvet tufted Chesterfield sectional on turned gold legs.' },
    { id: 'sofa_l_pearl_palace', kind: 'furniture', subKind: 'rest', slot: 'seat', icon: '🦢', name: '珠白雕金贵妃L型沙发', nameEn: 'Pearl Palace Curved-Chaise L-Sectional', price: 540, desc: '弧形圆润贵妃位搭珠白菱格拉扣与宽幅金箔底边，宛若云端仙宫客厅。', descEn: 'Curved-chaise pearl Chesterfield L-sectional with wide mirror-gold plinth ribbon.' },

    // ---- Colorful Wardrobes (+4) -> subKind: cabinet ----
    { id: 'wardrobe_cream_white', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🚪', name: '奶油法式双门衣柜', nameEn: 'French Cream Wardrobe', price: 435, desc: '雕花奶油白双开门大衣柜，下部带抽屉与黄铜拉手。', descEn: 'Creamy double-door wardrobe with molded panels and brass knobs.' },
    { id: 'wardrobe_sakura_pink', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🌸', name: '樱花粉马卡龙衣柜', nameEn: 'Sakura Pink Wardrobe', price: 450, desc: '温柔樱花粉配色衣柜，点缀珍珠金小圆把手。', descEn: 'Sweet sakura-pink wardrobe accented with pearl-gold handles.' },
    { id: 'wardrobe_sage_mint', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🌿', name: '莫兰迪薄荷绿衣柜', nameEn: 'Morandi Sage Mint Wardrobe', price: 465, desc: '清新莫兰迪鼠尾草绿双门衣柜，配原木高脚。', descEn: 'Morandi sage-mint wardrobe resting on natural oak tapered legs.' },
    { id: 'wardrobe_walnut_gold', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🪵', name: '焦糖胡桃木轻奢衣柜', nameEn: 'Caramel Walnut Luxury Wardrobe', price: 510, desc: '深焦糖胡桃木柜体镶嵌香槟金长拉手，沉稳大方。', descEn: 'Rich walnut wardrobe framed with champagne-gold long pulls.' },

    // ---- Patterned Rectangular Runner Rugs (+4) -> subKind: rug ----
    { id: 'rug_streamline_sunset', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '🌅', name: '流线落日长条地毯', nameEn: 'Sunset Streamline Runner Rug', price: 190, desc: '陶土橘、杏粉与奶白交织的有机流线型彩色长条地毯。', descEn: 'Flowing organic wave pattern in terracotta, peach, cream, and sage.' },
    { id: 'rug_streamline_ocean', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '🌊', name: '流线海浪长条地毯', nameEn: 'Ocean Flow Streamline Rug', price: 195, desc: '钴蓝、海青、浅水绿与暖金碰撞的曲线流线长条毯。', descEn: 'Fluid coastal waves blending cobalt blue, teal, aqua, and warm sand.' },
    { id: 'rug_stripe_rainbow', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '🌈', name: '缤纷横条长条地毯', nameEn: 'Colorful Stripe Runner Rug', price: 185, desc: '明快多色粗细横条拼织长条地毯，两端带手工流苏。', descEn: 'Crisp multicolor horizontal stripe runner rug with woven fringe ends.' },
    { id: 'rug_hui_geometric', kind: 'furniture', subKind: 'rug', slot: 'rug', icon: '🏮', name: '回字纹雅韵长条地毯', nameEn: 'Classic Hui-Pattern Runner Rug', price: 220, desc: '嵌套回字几何边框搭配陶红、藏青与暖金雅致长毯。', descEn: 'Nested Chinese Hui-fret border rug in terracotta, navy, and gold.' },

    // ---- Coat Rack Ornament (+1) ----
    { id: 'decor_wood_coat_rack', kind: 'ornament', slot: 'cornerL', icon: '🧥', name: '原木树枝挂衣架', nameEn: 'Natural Wood Coat Rack Stand', price: 165, desc: '原木立式树杈挂衣架，挂着奶油贝雷帽、针织开衫与小包。', descEn: 'Branch-style oak coat stand holding a knit cardigan, beret, and mini bag.' },

    // ---- Starter Classic Cabinet Items (100-150G) ----
    { id: 'wardrobe_starter_classic', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🚪', name: '原始经典单门小衣柜', nameEn: 'Classic Starter Wardrobe', price: 145, desc: '经典复古小屋原配窄款单门小衣柜，温柔豆沙粉搭奶油竖条纹。', descEn: 'Original cottage starter slim single-door wardrobe with vertical cream trim.' },
    { id: 'nightstand_starter_classic', kind: 'furniture', subKind: 'cabinet', slot: 'nightstand', icon: '🗄️', name: '原始经典方正床头柜', nameEn: 'Classic Starter Nightstand', price: 110, desc: '经典小屋原配简洁方正床头柜，百搭实用入门款。', descEn: 'Original cottage starter compact cube nightstand.' },

    // ---- Light High-Back Swivel Desk Chair (+1) -> subKind: desk ----
    { id: 'chair_swivel_light', kind: 'furniture', subKind: 'desk', slot: 'table', icon: '🪑', name: '浅色高背人体工学转椅', nameEn: 'Light High-Back Swivel Chair', price: 185, desc: '燕麦奶白透气网背配高回弹软座、护腰靠垫与五星顺滑滑轮。', descEn: 'Oatmeal-cream ergonomic high-back swivel chair with headrest, armrests & 5-star casters.' },

    // ---- 6 Nightstands (Single/Double Drawer, Legged & Floor-Base) -> subKind: cabinet ----
    { id: 'nightstand_cream_1d_legs', kind: 'furniture', subKind: 'cabinet', slot: 'nightstand', icon: '🗄️', name: '奶油单屉高脚床头柜', nameEn: 'Cream 1-Drawer Legged Nightstand', price: 135, desc: '上单抽屉搭下开放书格与实木高脚设计，轻盈灵动。', descEn: 'Single top drawer over an open cubby on slim wooden legs.' },
    { id: 'nightstand_walnut_2d_legs', kind: 'furniture', subKind: 'cabinet', slot: 'nightstand', icon: '🪵', name: '胡桃双屉细脚床头柜', nameEn: 'Walnut 2-Drawer Legged Nightstand', price: 165, desc: '深胡桃双抽屉配黄铜细拉手与纤细斜脚，质感满满。', descEn: 'Two walnut drawers with brass pulls resting on tapered splayed legs.' },
    { id: 'nightstand_sage_2d_floor', kind: 'furniture', subKind: 'cabinet', slot: 'nightstand', icon: '🌿', name: '薄荷绿双屉落地床头柜', nameEn: 'Sage 2-Drawer Floor Nightstand', price: 155, desc: '清新薄荷绿无脚落地双抽屉柜，稳重大容量。', descEn: 'Flush floor-base two-drawer nightstand in calming sage green.' },
    { id: 'nightstand_blush_1d_floor', kind: 'furniture', subKind: 'cabinet', slot: 'nightstand', icon: '🌸', name: '蜜桃粉单屉落地床头柜', nameEn: 'Blush 1-Drawer Open Floor Nightstand', price: 145, desc: '温柔蜜桃粉无脚落地款，单抽屉搭配下方开放杂物格。', descEn: 'Floor-standing blush nightstand combining a drawer and open shelf.' },
    { id: 'nightstand_oak_2d_legs', kind: 'furniture', subKind: 'cabinet', slot: 'nightstand', icon: '🛏️', name: '原木拱弧双屉高脚床头柜', nameEn: 'Oak Arched 2-Drawer Nightstand', price: 170, desc: '暖橡木圆润边角配拱形凹槽双抽屉与实木支撑脚。', descEn: 'Warm oak dual-drawer nightstand with arched cutouts and raised legs.' },
    { id: 'nightstand_cloud_1d_floor', kind: 'furniture', subKind: 'cabinet', slot: 'nightstand', icon: '☁️', name: '云朵白极简单屉落地柜', nameEn: 'Cloud White Slim Floor Nightstand', price: 140, desc: '纯白极简风无脚落地单屉床头柜，底座内收防积灰。', descEn: 'Minimalist cloud-white single-drawer floor nightstand with recessed plinth.' },

    // ---- 4 Single-Door Wardrobes -> subKind: cabinet ----
    { id: 'wardrobe_1d_cream', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🚪', name: '法式拱门奶白单门衣柜', nameEn: 'French Arch 1-Door Cream Wardrobe', price: 220, desc: '窄身材省空间，拱形法式雕花单开门搭配黄铜圆拉手。', descEn: 'Slim cream single-door wardrobe with French arch molding and brass knob.' },
    { id: 'wardrobe_1d_oak', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🪵', name: '日式百叶原木单门衣柜', nameEn: 'Oak Louvered 1-Door Wardrobe', price: 235, desc: '天然橡木百叶散热单门设计，搭配温润高脚造型。', descEn: 'Natural oak single-door wardrobe featuring horizontal louvered slats.' },
    { id: 'wardrobe_1d_mint', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🌿', name: '清风薄荷单门带屉衣柜', nameEn: 'Mint 1-Door Drawer Wardrobe', price: 230, desc: '薄荷绿单门配底部独立大抽屉与原木细脚，收纳有序。', descEn: 'Pastel mint single-door wardrobe with lower pull drawer and oak legs.' },
    { id: 'wardrobe_1d_navy', kind: 'furniture', subKind: 'cabinet', slot: 'wardrobe', icon: '🌙', name: '星夜蓝镶金单门衣柜', nameEn: 'Starry Navy Gold-Trim Wardrobe', price: 255, desc: '钴蓝单门镶嵌细金色门框与长条拉手，深邃高级。', descEn: 'Deep navy single-door wardrobe accented with brushed gold frame and bar pull.' },

    // ---- 4 Bookcases with Books (2 Glass-Door, 2 Open No-Door) -> subKind: cabinet ----
    { id: 'bookcase_glass_walnut', kind: 'furniture', subKind: 'cabinet', slot: 'bookcase', icon: '📚', name: '胡桃玻璃双门满书书柜', nameEn: 'Walnut Glass-Door Bookcase', price: 330, desc: '通透玻璃双门防尘书柜，四层摆满各色精装读物。', descEn: 'Walnut display bookcase with glass doors filled with colorful books.' },
    { id: 'bookcase_glass_cream', kind: 'furniture', subKind: 'cabinet', slot: 'bookcase', icon: '📖', name: '奶油拱窗玻璃门书柜', nameEn: 'Cream Arch Glass Bookcase', price: 345, desc: '法式奶油格栅玻璃门书柜，透出整齐排列的画册与精装书。', descEn: 'Cream glass-paneled bookcase showcasing neat rows of art books.' },
    { id: 'bookcase_open_oak', kind: 'furniture', subKind: 'cabinet', slot: 'bookcase', icon: '📕', name: '原木无门开放满格书柜', nameEn: 'Oak Open-Shelf Bookcase', price: 260, desc: '随手拿取的无门开放式原木书架，塞满彩色书本与书立。', descEn: 'Doorless warm oak bookcase packed with upright and stacked books.' },
    { id: 'bookcase_open_sage', kind: 'furniture', subKind: 'cabinet', slot: 'bookcase', icon: '🌿', name: '莫兰迪错层开放书柜', nameEn: 'Sage Staggered Open Bookcase', price: 275, desc: '薄荷灰绿错格无门书架，点缀彩皮图书与迷你绿植。', descEn: 'Doorless staggered sage shelving filled with books and a mini planter.' },

    // ---- 4 Bedside Lamps (in Ornaments / 摆设) ----
    { id: 'bedlamp_classic_cone', kind: 'ornament', slot: 'bedlamp', icon: '🛋️', name: '经典暖光锥罩床头灯', nameEn: 'Classic Cone Bedside Lamp', price: 105, lightColor: 0xffe49c, lightIntensity: 1.0, desc: '复刻经典鹅黄锥形灯罩床头小台灯，可自由摆在任意床头柜上。', descEn: 'Classic warm yellow cone-shade bedside lamp for any nightstand.' },
    { id: 'bedlamp_mushroom_amber', kind: 'ornament', slot: 'bedlamp', icon: '🍄', name: '琥珀玻璃蘑菇床头灯', nameEn: 'Amber Glass Mushroom Lamp', price: 155, lightColor: 0xffc67a, lightIntensity: 1.15, desc: '圆润饱满的糖色玻璃小蘑菇台灯，散落柔和橘子暖光。', descEn: 'Rounded amber glass mushroom bedside lamp casting a cozy glow.' },
    { id: 'bedlamp_pleated_cream', kind: 'ornament', slot: 'bedlamp', icon: '🕯️', name: '奶白百褶陶瓷床头灯', nameEn: 'Cream Pleated Ceramic Lamp', price: 165, lightColor: 0xfff0cc, lightIntensity: 1.1, desc: '温柔褶皱灯伞搭配釉面陶瓷灯座，宛如奶油小裙摆。', descEn: 'Glazed ceramic bedside lamp topped with a crisp pleated cream shade.' },
    { id: 'bedlamp_moon_orb', kind: 'ornament', slot: 'bedlamp', icon: '🌙', name: '星月浮球床头夜灯', nameEn: 'Crescent Moon Orb Night Lamp', price: 185, lightColor: 0xe8f3ff, lightIntensity: 1.2, desc: '黄铜弯月架托起一颗发光奶白月亮球，伴你香甜入睡。', descEn: 'Brushed brass crescent holding a glowing frosted moon sphere.' }
  ];

  const BAZAAR_DISCOUNT_STEPS = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95];

  const FRIEND_STEAL_RULES = {
    delayAfterMatureMs: 2 * HOUR_MS,
    perPlotBatchLimit: 1,
    perPlotDailyLimit: 1,
    dailyCrystalLimit: 1,
    dailyHerbLimit: 1,
    qtyPerSteal: 1,
    minKeepRatio: 0.5
  };

  // Simulated friends for offline / local testing.
  // NOTE: testUniqueId is ONLY used for exact lookup simulation and NEVER exposed in public UIs/friends lists.
  const SIM_FRIENDS = [
    {
      publicHandle: 'sim_candy_01',
      testUniqueId: 'EMI-TEST-1001',
      nickname: 'CloudMallow',
      level: 28,
      likes: 19,
      greetingNote: '刚去参观了你的小窝，草莓和软灯搭配得超温柔，欢迎常来糖果屋坐坐！',
      greetingNoteEn: 'Just visited your cottage — love the cozy pastel vibe! Drop by mine anytime!',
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
        },
        guestbook: [
          { id: 'gb_c1', authorHandle: 'sim_candy_01', authorNickname: 'CloudMallow', authorLevel: 28, text: '今天新换了棉花糖沙发，欢迎好朋友来试坐呀！', textEn: 'Got a fluffy marshmallow sofa today — friends come try it out!', agoHours: 1.5 },
          { id: 'gb_c2', authorHandle: 'sim_choco_02', authorNickname: 'CaramelGear', authorLevel: 42, text: '窗台上的曲奇罐看得我都馋了哈哈~', textEn: 'That cookie jar on your windowsill looks delicious!', agoHours: 5 },
          { id: 'gb_c3', authorHandle: 'sim_peach_04', authorNickname: 'PeachBreeze', authorLevel: 68, text: '二楼的浴室搭配得很清爽呢，顺便偷瞄了一眼露台~', textEn: 'Love how breezy the upper floor bathroom looks!', agoHours: 14 }
        ]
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
      ],
      backyard: {
        crystalPlots: 2,
        crystalSlots: [
          { cropId: 'crystal_dragon', qty: 3, maturedAgoHours: 5, stolenCount: 0 },
          null
        ],
        herbPlots: 2,
        herbSlots: [
          { cropId: 'herb_star_sunflower', qty: 5, maturedAgoHours: 3, stolenCount: 0 },
          { cropId: 'herb_bianhe_tea', qty: 4, maturedAgoHours: 4, stolenCount: 2, stolenBy: ['CaramelGear', 'PeachBreeze'] }
        ]
      }
    },
    {
      publicHandle: 'sim_choco_02',
      testUniqueId: 'EMI-TEST-2002',
      nickname: 'CaramelGear',
      level: 42,
      likes: 27,
      greetingNote: '哈哈终于互加好友啦！我送的齿轮挂件和可可咖啡香不香？随时来我的华夫木屋留言哦！',
      greetingNoteEn: 'So glad we are friends now! Leave a note at my Waffle Cabin anytime!',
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
        },
        guestbook: [
          { id: 'gb_ch1', authorHandle: 'sim_choco_02', authorNickname: 'CaramelGear', authorLevel: 42, text: '二楼的浴缸水温刚刚好，齿轮塔转个不停太解压啦！', textEn: 'The cocoa gear sculpture never stops spinning — so relaxing!', agoHours: 2 },
          { id: 'gb_ch2', authorHandle: 'sim_candy_01', authorNickname: 'CloudMallow', authorLevel: 28, text: '热可可棉花糖杯组太治愈啦，给你点个大大的赞！', textEn: 'The hot cocoa mugs are super cozy! Left you a big like!', agoHours: 6 },
          { id: 'gb_ch3', authorHandle: 'sim_star_03', authorNickname: 'StarryPainter', authorLevel: 55, text: '松露长椅配向日葵花瓶很有复古画室的味道！', textEn: 'Dark cocoa bench with sunflowers feels like a vintage atelier!', agoHours: 11 }
        ]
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
      ],
      backyard: {
        crystalPlots: 1,
        crystalSlots: [
          { cropId: 'crystal_pyro', qty: 3, maturedAgoHours: 0.75, stolenCount: 0 }
        ],
        herbPlots: 1,
        herbSlots: [
          { cropId: 'herb_cyber_cell', qty: 5, maturedAgoHours: 3.5, stolenCount: 1, stolenBy: ['PeachBreeze'] }
        ]
      }
    },
    {
      publicHandle: 'sim_star_03',
      testUniqueId: 'EMI-TEST-3003',
      nickname: 'StarryPainter',
      level: 55,
      likes: 34,
      greetingNote: '星月为证！你的小屋配色很有艺术感，有空来我的星空蓝调画室喝茶看画呀！',
      greetingNoteEn: 'Your cottage palette has great artistic flair! Visit my Starry Atelier anytime!',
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
        },
        guestbook: [
          { id: 'gb_s1', authorHandle: 'sim_star_03', authorNickname: 'StarryPainter', authorLevel: 55, text: '新画了几幅星月速写放在画架旁，欢迎好朋友们来评画留言~', textEn: 'Pinned new starry sketches by the easel — friends are welcome to leave notes!', agoHours: 3 },
          { id: 'gb_s2', authorHandle: 'sim_choco_02', authorNickname: 'CaramelGear', authorLevel: 42, text: '坐在华夫吊篮里看向日葵画作真享受！', textEn: 'Swinging in the waffle chair while admiring the sunflowers is bliss!', agoHours: 8 },
          { id: 'gb_s3', authorHandle: 'sim_sky_05', authorNickname: 'SkyStargazer', authorLevel: 85, text: '夜灯模式一开，整个画室像银河一样发光！', textEn: 'In warm night mode the whole atelier glows like a galaxy!', agoHours: 18 }
        ]
      },
      bazaarOffers: [
        {
          offerId: 'sim_offer_5',
          kind: 'equip',
          itemId: 'top_chrono_aegis',
          refine: { level: 2, bonusPct: 42, crystalId: 'crystal_dragon', totalCostGold: 1406 },
          discountPct: 80
        }
      ],
      backyard: {
        crystalPlots: 2,
        crystalSlots: [
          { cropId: 'crystal_elf', qty: 3, maturedAgoHours: 6, stolenCount: 0 },
          { cropId: 'crystal_dragon', qty: 2, maturedAgoHours: 8, stolenCount: 1, stolenBy: ['SkyStargazer'] }
        ],
        herbPlots: 1,
        herbSlots: [
          { cropId: 'herb_giza_lotus', qty: 5, remainingGrowHours: 4, stolenCount: 0 }
        ]
      }
    },
    {
      publicHandle: 'sim_peach_04',
      testUniqueId: 'EMI-TEST-4004',
      nickname: 'PeachBreeze',
      level: 68,
      likes: 41,
      greetingNote: '桃花笺寄语：在你的小屋里感到格外安心，记得常去桃林茶居尝新茶、留言给我哟。',
      greetingNoteEn: 'Wishing you peaceful moments in your cottage! Come sip tea and leave a note at mine!',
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
        },
        guestbook: [
          { id: 'gb_p1', authorHandle: 'sim_peach_04', authorNickname: 'PeachBreeze', authorLevel: 68, text: '刚泡好一壶白毫桃花茶，风铃叮当响着等好友来做客。', textEn: 'Fresh peach tea is brewed while the wind chime rings gently for friends.', agoHours: 2.5 },
          { id: 'gb_p2', authorHandle: 'sim_candy_01', authorNickname: 'CloudMallow', authorLevel: 28, text: '云朵大床软绵绵的，一楼的茶席也好雅致！', textEn: 'The cloud bed upstairs is so dreamy, and the tea table feels so peaceful!', agoHours: 9 }
        ]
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
      ],
      backyard: {
        crystalPlots: 1,
        crystalSlots: [
          { cropId: 'crystal_celestial', qty: 3, maturedAgoHours: 10, stolenCount: 0 }
        ],
        herbPlots: 1,
        herbSlots: [
          { cropId: 'herb_giza_lotus', qty: 5, maturedAgoHours: 2.5, stolenCount: 0 }
        ]
      }
    },
    {
      publicHandle: 'sim_sky_05',
      testUniqueId: 'EMI-TEST-5005',
      nickname: 'SkyStargazer',
      level: 85,
      likes: 56,
      greetingNote: '九霄清风捎来祝福：小屋越建越气派了，得空来我云玉仙阁坐看流云！',
      greetingNoteEn: 'Blessings from the Celestial Pavilion! Come watch the clouds drift by anytime!',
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
        },
        guestbook: [
          { id: 'gb_k1', authorHandle: 'sim_sky_05', authorNickname: 'SkyStargazer', authorLevel: 85, text: '浑天仪正在演算明日星象，欢迎诸位好友留下宝贵印记！', textEn: 'The star globe turns smoothly tonight — leave your mark on the board!', agoHours: 4 },
          { id: 'gb_k2', authorHandle: 'sim_star_03', authorNickname: 'StarryPainter', authorLevel: 55, text: '月轮仙灯和水晶盆景树配在一起简直绝美！', textEn: 'Moon halo lamp plus crystal bonsai looks straight out of a myth!', agoHours: 16 }
        ]
      },
      bazaarOffers: [
        {
          offerId: 'sim_offer_8',
          kind: 'equip',
          itemId: 'wp_celestial_halberd',
          refine: { level: 3, bonusPct: 70, crystalId: 'crystal_celestial', totalCostGold: 2187 },
          discountPct: 85
        }
      ],
      backyard: {
        crystalPlots: 1,
        crystalSlots: [
          { cropId: 'crystal_celestial', qty: 3, maturedAgoHours: 12, stolenCount: 1 }
        ],
        herbPlots: 1,
        herbSlots: [
          { cropId: 'herb_giza_lotus', qty: 5, maturedAgoHours: 5, stolenCount: 2 }
        ]
      }
    }
  ];

  const SIM_EPOCH_UTC_MS = Date.UTC(2026, 11, 1); // 2026-12-01

  function getSimLocalDateKey(nowMs = Date.now()) {
    const d = new Date(Number(nowMs) || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getSimDayIndex(nowMs = Date.now()) {
    const d = new Date(Number(nowMs) || Date.now());
    const utcDay = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.max(0, Math.floor((utcDay - SIM_EPOCH_UTC_MS) / 86400000));
  }

  function simHashInt(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const SIM_DAILY_DISCOUNTS = [65, 70, 75, 80, 85];
  const SIM_TRAVELER_BUYERS = ['WindWanderer', 'StarlightFox', 'CloudRunner', 'PeachPetal', 'CrystalSeeker', 'CocoaCrafter'];

  const SIM_DAILY_ACTIVITIES = [
    { zh: '风之河谷采药炼化', en: 'Refining gear in Wind Valley' },
    { zh: '糖果可可湖畔垂钓', en: 'Fishing at Candy-Cocoa Pond' },
    { zh: '秘境挑战守护灵兽', en: 'Challenging realm guardians' },
    { zh: '后花园培育部族晶石', en: 'Growing clan crystals' },
    { zh: '集市巡游淘换装备', en: 'Browsing the Maker Bazaar' }
  ];

  // Note: baseRefineMin/Max strictly stay within 1..3 to match online /api/player +3 refine sync cap.
  const SIM_DAILY_OFFER_POOLS = {
    sim_candy_01: [
      { kind: 'equip', itemId: 'wp_star_greatsword', crystalId: 'crystal_arcane', baseRefineMin: 1, baseRefineMax: 2, minSimLevel: 20 },
      { kind: 'equip', itemId: 'top_amber_plate', crystalId: 'crystal_arcane', baseRefineMin: 1, baseRefineMax: 2, minSimLevel: 20 },
      { kind: 'equip', itemId: 'wp_jade_spear', crystalId: 'crystal_arcane', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 20 },
      { kind: 'rod', rodId: 'rod_2_candy', minSimLevel: 25 },
      { kind: 'equip', itemId: 'pants_star_cuisses', crystalId: 'crystal_star', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 30 }
    ],
    sim_choco_02: [
      { kind: 'equip', itemId: 'wp_merchant_katana', crystalId: 'crystal_star', baseRefineMin: 2, baseRefineMax: 3, minSimLevel: 35 },
      { kind: 'equip', itemId: 'top_starlight_robe', crystalId: 'crystal_star', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 35 },
      { kind: 'rod', rodId: 'rod_3_cocoa', minSimLevel: 40 },
      { kind: 'equip', itemId: 'pants_star_cuisses', crystalId: 'crystal_arcane', baseRefineMin: 2, baseRefineMax: 3, minSimLevel: 40 },
      { kind: 'equip', itemId: 'wp_rift_blade', crystalId: 'crystal_dragon', baseRefineMin: 1, baseRefineMax: 2, minSimLevel: 48 }
    ],
    sim_star_03: [
      { kind: 'equip', itemId: 'top_chrono_aegis', crystalId: 'crystal_dragon', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 50 },
      { kind: 'equip', itemId: 'pants_rift_greaves', crystalId: 'crystal_dragon', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 50 },
      { kind: 'equip', itemId: 'wp_pyro_greatsword', crystalId: 'crystal_pyro', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 55 },
      { kind: 'rod', rodId: 'rod_4_starlight', minSimLevel: 55 },
      { kind: 'equip', itemId: 'top_pyro_plate', crystalId: 'crystal_pyro', baseRefineMin: 2, baseRefineMax: 3, minSimLevel: 60 }
    ],
    sim_peach_04: [
      { kind: 'equip', itemId: 'wp_sylvan_staff', crystalId: 'crystal_elf', baseRefineMin: 2, baseRefineMax: 3, minSimLevel: 60 },
      { kind: 'equip', itemId: 'top_sylvan_vestment', crystalId: 'crystal_elf', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 65 },
      { kind: 'rod', rodId: 'rod_4_starlight', minSimLevel: 65 },
      { kind: 'equip', itemId: 'pants_sylvan_leggings', crystalId: 'crystal_elf', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 68 },
      { kind: 'rod', rodId: 'rod_5_emerald', minSimLevel: 72 }
    ],
    sim_sky_05: [
      { kind: 'equip', itemId: 'wp_celestial_halberd', crystalId: 'crystal_celestial', baseRefineMin: 2, baseRefineMax: 3, minSimLevel: 75 },
      { kind: 'equip', itemId: 'top_celestial_aegis', crystalId: 'crystal_celestial', baseRefineMin: 2, baseRefineMax: 3, minSimLevel: 80 },
      { kind: 'equip', itemId: 'pants_celestial_greaves', crystalId: 'crystal_celestial', baseRefineMin: 1, baseRefineMax: 3, minSimLevel: 82 },
      { kind: 'rod', rodId: 'rod_6_dragon', minSimLevel: 85 },
      { kind: 'rod', rodId: 'rod_7_rainbow', minSimLevel: 95 }
    ]
  };

  const CRYSTAL_PRICE_FALLBACK = {
    crystal_arcane: 90,
    crystal_star: 130,
    crystal_dragon: 468,
    crystal_elf: 494,
    crystal_pyro: 494,
    crystal_celestial: 494
  };

  function getDailySimProgress(nowMs = Date.now()) {
    const ms = Number(nowMs) || Date.now();
    const dateKey = getSimLocalDateKey(ms);
    const dayIndex = getSimDayIndex(ms);
    const hour = new Date(ms).getHours();

    const residents = SIM_FRIENDS.map((sim, idx) => {
      const gained = Math.floor((dayIndex + idx) * 0.45);
      const prevGained = Math.floor((Math.max(0, dayIndex - 1) + idx) * 0.45);
      const currentLevel = Math.min(125, sim.level + gained);
      const prevLevel = Math.min(125, sim.level + prevGained);
      const leveledUpToday = dayIndex > 0 && currentLevel > prevLevel;
      const actIdx = simHashInt(`${dateKey}:${sim.publicHandle}:act`) % SIM_DAILY_ACTIVITIES.length;
      const act = SIM_DAILY_ACTIVITIES[actIdx];
      return {
        publicHandle: sim.publicHandle,
        nickname: sim.nickname,
        baseLevel: sim.level,
        currentLevel,
        leveledUpToday,
        activityZh: act.zh,
        activityEn: act.en
      };
    });

    const leveledNames = residents.filter((r) => r.leveledUpToday).map((r) => `${r.nickname} Lv.${r.currentLevel}`);
    return {
      dateKey,
      dayIndex,
      hour,
      residents,
      leveledNames
    };
  }

  function getDailySimBazaarOffers(nowMs = Date.now()) {
    const progress = getDailySimProgress(nowMs);
    const { dateKey, dayIndex, hour, residents, leveledNames } = progress;
    const rawOffers = [];

    residents.forEach((res, idx) => {
      const sim = SIM_FRIENDS[idx];
      const poolAll = SIM_DAILY_OFFER_POOLS[sim.publicHandle] || [];
      const eligible = poolAll.filter((entry) => res.currentLevel >= (Number(entry.minSimLevel) || 1));
      const pool = eligible.length ? eligible : poolAll;
      if (!pool.length) return;

      const slotCount = ((dayIndex + idx) % 2 === 0 || idx === 0) ? 2 : 1;
      const startIdx = simHashInt(`${dateKey}:${sim.publicHandle}:pick`) % pool.length;
      const pickedIndices = [];
      for (let s = 0; s < Math.min(slotCount, pool.length); s++) {
        pickedIndices.push((startIdx + s) % pool.length);
      }

      pickedIndices.forEach((pIdx, slotIdx) => {
        const tpl = pool[pIdx];
        const seed = `${dateKey}:${sim.publicHandle}:${slotIdx}`;
        const h = simHashInt(seed);
        const discountPct = SIM_DAILY_DISCOUNTS[h % SIM_DAILY_DISCOUNTS.length];
        const offerId = `sim_daily_${dateKey}_${sim.publicHandle}_${slotIdx}`;

        if (tpl.kind === 'rod') {
          rawOffers.push({
            offerId,
            kind: 'rod',
            rodId: tpl.rodId,
            sellerHandle: sim.publicHandle,
            sellerNickname: sim.nickname,
            sellerLevel: res.currentLevel,
            leveledUpToday: res.leveledUpToday,
            discountPct,
            _seedHash: h
          });
        } else {
          const minRef = Math.max(1, Math.min(3, Number(tpl.baseRefineMin) || 1));
          const maxRef = Math.max(minRef, Math.min(3, Number(tpl.baseRefineMax) || 2));
          const refLevel = minRef + ((h >>> 4) % (maxRef - minRef + 1));
          const bonusPct = Math.round(refLevel * (14 + (refLevel * 2)));
          const cId = tpl.crystalId || 'crystal_arcane';
          const cPrice = CRYSTAL_PRICE_FALLBACK[cId] || 90;
          const totalCostGold = Math.round(refLevel * (235 + cPrice));
          rawOffers.push({
            offerId,
            kind: 'equip',
            itemId: tpl.itemId,
            refine: {
              level: refLevel,
              bonusPct,
              crystalId: cId,
              totalCostGold
            },
            sellerHandle: sim.publicHandle,
            sellerNickname: sim.nickname,
            sellerLevel: res.currentLevel,
            leveledUpToday: res.leveledUpToday,
            discountPct,
            _seedHash: h
          });
        }
      });
    });

    // Deterministically simulate up to 2 intra-day sales across the resident pool (hours 10 & 16)
    // so the market shows live turnover while keeping 5+ offers buyable every day.
    const ranked = rawOffers
      .map((o, idx) => ({ idx, key: simHashInt(`${dateKey}:soldrank:${o.offerId}`) }))
      .sort((a, b) => a.key - b.key);
    const soldSlots = new Map();
    if (ranked.length >= 4) {
      soldSlots.set(ranked[0].idx, 10);
      soldSlots.set(ranked[1].idx, 16);
    } else if (ranked.length >= 2) {
      soldSlots.set(ranked[0].idx, 12);
    }

    let soldTodayCount = 0;
    const offers = rawOffers.map((o, idx) => {
      const soldAtHour = soldSlots.has(idx) ? soldSlots.get(idx) : 99;
      const simSoldOut = hour >= soldAtHour;
      if (simSoldOut) soldTodayCount += 1;
      const buyerIdx = simHashInt(`${dateKey}:buyer:${o.offerId}`) % SIM_TRAVELER_BUYERS.length;
      const out = Object.assign({}, o, {
        simSoldOut,
        simSoldAtHour: soldAtHour < 24 ? soldAtHour : 0,
        simSoldBuyer: simSoldOut ? SIM_TRAVELER_BUYERS[buyerIdx] : ''
      });
      delete out._seedHash;
      return out;
    });

    return {
      dateKey,
      dayIndex,
      hour,
      residents,
      leveledNames,
      offers,
      soldTodayCount
    };
  }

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
    NPC_RULE_CHAPTERS,
    CRYSTAL_SEED_ID,
    CRYSTAL_MAX_QTY,
    CRYSTAL_CROPS,
    HERB_SEED_ID,
    HERB_MAX_QTY,
    HERB_CROPS,
    POND_DURATION_MS,
    POND_SPOIL_GRACE_MS,
    POND_DAILY_LIMIT,
    POND_DAILY_MAX_MIN,
    ESSENCE_IDS,
    FISHING_RODS,
    FLAVOR_FISH,
    SPOIL_STORIES,
    COTTAGE_HOUSES,
    COTTAGE_DECOR,
    BAZAAR_DISCOUNT_STEPS,
    FRIEND_STEAL_RULES,
    SIM_FRIENDS,
    getDailySimProgress,
    getDailySimBazaarOffers,
    getHouseDef: (id) => HOUSE_MAP[id] || null,
    getDecorDef: (id) => DECOR_MAP[id] || null,
    getRodDef: (id) => ROD_MAP[id] || null,
    getCrystalCropDef: (id) => CRYSTAL_CROP_MAP[id] || null,
    getHerbCropDef: (id) => HERB_CROP_MAP[id] || null
  };
})(window);
