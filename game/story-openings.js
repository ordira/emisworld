(function (global) {
  'use strict';

  const LOCAL_KEY = 'amys_world_seen_openings_v1';
  const CG_SEEN_KEY = 'amys_world_seen_cgs_v1';

  function fmtHero(text, lang, genderOverride) {
    if (typeof text !== 'string' || !text) return text;
    const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (Store && typeof Store.formatHeroText === 'function') {
      return Store.formatHeroText(text, lang, genderOverride);
    }
    const g = genderOverride || (Store && typeof Store.getPlayerGender === 'function' ? Store.getPlayerGender() : 'girl');
    const isBoy = g === 'boy';
    const isEn = String(lang || '').toLowerCase().startsWith('en');
    const zh = isBoy ? '弗雷德' : '艾米';
    const en = isBoy ? 'Fred' : 'Emi';
    return text
      .replace(/\{heroWorldZh\}/g, isBoy ? '弗雷德的奇幻世界' : '艾米的奇幻世界')
      .replace(/\{heroWorldEn\}/g, isBoy ? 'Fred’s World' : 'Emi’s World')
      .replace(/\{heroChildZh\}/g, isBoy ? '男孩' : '女孩')
      .replace(/\{heroChildEn\}/g, isBoy ? 'boy' : 'girl')
      .replace(/\{heroZh\}/g, zh)
      .replace(/\{heroEn\}/g, en)
      .replace(/\{hero\}/g, isEn ? en : zh)
      .replace(/\{pronZh\}/g, isBoy ? '他' : '她')
      .replace(/\{PronEn\}/g, isBoy ? 'He' : 'She')
      .replace(/\{pronEn\}/g, isBoy ? 'he' : 'she')
      .replace(/\{possEn\}/g, isBoy ? 'his' : 'her')
      .replace(/\{objEn\}/g, isBoy ? 'him' : 'her')
      .replace(/\{reflEn\}/g, isBoy ? 'himself' : 'herself');
  }

  const ATLAS_SLIDES = [
    {
      badgeZh: '序章 · 公元 2076',
      badgeEn: 'Prologue · A.D. 2076',
      titleZh: '被芯片包裹的城市',
      titleEn: 'A City Wrapped in Screens',
      icon: '🌆',
      gradient: 'linear-gradient(135deg, #1b2848 0%, #3b2458 100%)',
      textZh: '2076 年的赛博大城里，大家每天躲在胶囊舱里，靠 AI 帮自己算题、画画、做决定。久而久之，人们害怕犯错，也忘了自己动手的快乐。',
      textEn: 'In 2076, city kids hide inside glowing pods while AI solves every puzzle for them. Slowly, people grow afraid of making mistakes—and forget how good it feels to try.'
    },
    {
      badgeZh: '主角登场 · 风之河谷',
      badgeEn: 'Our Hero · Wind Valley',
      titleZh: '爱试错的{heroChildZh}{heroZh}',
      titleEn: '{heroEn}, Who Loves Trying Again',
      icon: '🌬️',
      gradient: 'linear-gradient(135deg, #1e5645 0%, #2d7a6e 100%)',
      textZh: '13 岁的{heroZh}住在没有脑机芯片的「风之河谷」。{pronZh}画画会涂出线外，下棋也会走错步，但{pronZh}最喜欢用自己的双手和大脑一次次重来！',
      textEn: 'Thirteen-year-old {heroEn} lives in Wind Valley without brain chips. {PronEn} sometimes colors outside the lines or misses a Go move—yet {pronEn} loves figuring things out {reflEn}!'
    },
    {
      badgeZh: '奇幻启程 · 十三界卷轴',
      badgeEn: 'Quest Begins · The Atlas',
      titleZh: '展开羊皮卷 · 第一站风之河谷',
      titleEn: 'Unroll the Scroll · Stop 01 Wind Valley',
      icon: '📜',
      gradient: 'linear-gradient(135deg, #6d471e 0%, #a86d2a 100%)',
      textZh: '谷口石拱传来奇怪的震动！现在就展开时空羊皮卷，从第一站「风之河谷」出发，去收集七种心灵力量，唤醒迷失的 2076 年世界吧！',
      textEn: 'Strange tremors shake the valley stone arch! Unroll the 3D parchment, start at Stop 01 Wind Valley, and gather the Seven Inner Powers to awaken 2076!'
    }
  ];

  const SCENES = {
    'ghibli-valley': {
      chapterZh: '第 1 站 · 自然与逻辑启蒙',
      chapterEn: 'Stop 01 · Logic & Daily Order',
      titleZh: '风之河谷',
      titleEn: 'Valley of the Wind',
      themeColor: 'linear-gradient(135deg, #2d7a4d, #4fa876)',
      storyZh: '风车转个不停，谷口的古老石拱却沉睡了。{heroZh}决定向四位河谷导师请教，用自己的大脑闯过三阶小试炼！',
      storyEn: 'Windmills turn softly, yet the stone portal stays asleep. {heroEn} must solve four mentors’ 3-step puzzles with {possEn} own mind to wake it!',
      previewsZh: [
        '🧮 向 4 位导师闯三阶数理棋艺试炼',
        '🌱 打卡整理背包、归位工具与作息小习惯',
        '🐉 集齐 4 条情报挑战苍岚魔龙开启时空门'
      ],
      previewsEn: [
        '🧮 Clear 4 mentors’ 3-step math & Go trials',
        '🌱 Practice tidy pack, tool rack & sleep habits',
        '🐉 Gather 4 clues to face Zephyr Wyrm & open the gate'
      ]
    },
    taohuagu: {
      chapterZh: '第 2 站 · 百草与共情',
      chapterEn: 'Stop 02 · Herbs & Empathy',
      titleZh: '十里桃花谷',
      titleEn: 'Peach Blossom Valley',
      themeColor: 'linear-gradient(135deg, #b84274, #e3799f)',
      storyZh: '桃花盛开，山上的灵猿和溪里的锦鲤却莫名焦躁。{heroZh}不靠蛮力，而是采草药、静心倾听它们的心声！',
      storyEn: 'Peach petals float over restless mountain apes and stream koi. Instead of fighting blindly, {heroEn} brews soothing herbs and listens closely!',
      previewsZh: [
        '🌺 采摘桃花灵露草，学习辨认山地与水边草药',
        '🐒 遇上山地猿狐与溪水鱼妖，倾听它们的烦恼',
        '🧚‍♀️ 集齐 5 条线索挑战翠影妖精王开启驯龙之门'
      ],
      previewsEn: [
        '🌺 Gather Peach Dew & tell hill from water herbs',
        '🐒 Meet ridge apes, foxes & stream koi spirits',
        '🧚‍♀️ Collect 5 clues to face Sylvan Guardian & open Dragon World'
      ]
    },
    'dragon-masters-world': {
      chapterZh: '第 3 站 · 韵律与御空',
      chapterEn: 'Stop 03 · Rhythm & Flight',
      titleZh: '驯龙大师世界',
      titleEn: 'Dragon Masters World',
      themeColor: 'linear-gradient(135deg, #3c7d4a, #c78b32)',
      storyZh: '龙笛声在彩虹瀑布旁回响！{heroZh}学会跟随音乐节拍与小龙做朋友，并展开双翼飞上高空。',
      storyEn: 'Dragon flutes echo past rainbow waterfalls! {heroEn} learns to match nature’s rhythm, befriend young drakes, and soar through open skies.',
      previewsZh: [
        '🐉 与驯龙教官、饲养官和学者完成三阶试炼',
        '🌱 采摘龙息炽草，在平坦草地迎战幼地龙',
        '👑 集齐 3 条线索唤醒苍穹古龙开启艺术画卷'
      ],
      previewsEn: [
        '🐉 Clear 3-step trials with trainers & scholars',
        '🌱 Gather Dragonbreath Grass & meet meadow drakes',
        '👑 Gather 3 clues to awaken Sky-Lord Dragon'
      ]
    },
    'van-gogh-world': {
      chapterZh: '第 4 站 · 艺术感知（西）',
      chapterEn: 'Stop 04 · Living Brushstrokes',
      titleZh: '梵高星空小镇',
      titleEn: 'Van Gogh Starry Town',
      themeColor: 'linear-gradient(135deg, #1f4496, #d99b26)',
      storyZh: '整座小镇像一幅会旋转的油画！文森特之影告诉{heroZh}：机器画得再完美，也比不上人类心里真诚的一笔。',
      storyEn: 'This swirling town looks like a living oil painting! Here {heroEn} learns why one honest, wobbly brushstroke beats a thousand machine-made pictures.',
      previewsZh: [
        '🎨 漫步阿尔勒咖啡馆、教堂与金色麦田',
        '🌻 体会暖色与冷色如何表达人类的快乐和勇气',
        '✨ 欣赏旋转星月夜幕，找回不怕画歪的自信'
      ],
      previewsEn: [
        '🎨 Stroll past Arles Café, spires & golden wheat',
        '🌻 Discover how warm & cool colors hold feelings',
        '✨ Dance beneath swirling stars with bold confidence'
      ]
    },
    'qingming-shanghe-tu': {
      chapterZh: '第 5 站 · 天人合一（东）',
      chapterEn: 'Stop 05 · Seasonal Rhythm',
      titleZh: '清明上河图',
      titleEn: 'Qingming Ink Scroll',
      themeColor: 'linear-gradient(135deg, #2d5e52, #7aa88c)',
      storyZh: '汴河两岸船只穿梭，虹桥上热闹又有序。宋代画卷里的古人日出而作、日落而息，让{heroZh}懂得不急不躁的智慧。',
      storyEn: 'Boats glide under the wooden Rainbow Bridge along Bianhe River. Watching people work by sunrise and rest at sunset teaches {heroEn} calm balance.',
      previewsZh: [
        '🏮 走上木构虹桥，看看古代宋朝的市井百业',
        '🍵 对比 24 小时永不眠的赛博城，学会张弛有度',
        '⛵ 乘画舫顺流赏景，感受东方水墨长卷之美'
      ],
      previewsEn: [
        '🏮 Cross the timber Rainbow Bridge into Song town',
        '🍵 Learn calm dawn-to-dusk rhythm over sleepless rush',
        '⛵ Cruise past river barges in living ink landscapes'
      ]
    },
    'candy-clay-world': {
      chapterZh: '第 6 站 · 艺术创客秘境',
      chapterEn: 'Stop 06 · Pastel Maker Haven',
      titleZh: '彩泥糖果世界',
      titleEn: 'Candy Clay World',
      themeColor: 'linear-gradient(135deg, #c7538e, #79b8e8)',
      storyZh: '马卡龙小山软乎乎的，糖果摩天轮缓缓转动！在这里，就算捏出歪歪扭扭的小作品，也是独一无二的宝贝。',
      storyEn: 'Soft macaron hills and a pastel Ferris wheel welcome young makers! Even a crooked handmade clay toy here is treasured as a true original.',
      previewsZh: [
        '🧁 漫游奶油蛋糕城堡与彩虹棒棒糖大道',
        '🎨 用自己冒险得来的材料构想专属艺术小屋',
        '🤝 未来还可与巧克力世界跨界交换手作作品'
      ],
      previewsEn: [
        '🧁 Explore frosting towers & rainbow lollipop lanes',
        '🎨 Dream up your cozy studio with adventure loot',
        '🤝 Share creations with the Chocolate makers’ market'
      ]
    },
    'chocolate-world': {
      chapterZh: '第 7 站 · 巧思手作工坊',
      chapterEn: 'Stop 07 · Cocoa Maker Haven',
      titleZh: '醇香巧克力世界',
      titleEn: 'Rich Chocolate World',
      themeColor: 'linear-gradient(135deg, #6b3818, #c47d3b)',
      storyZh: '热可可小河冒着暖气，焦糖齿轮咔嗒作响！{heroZh}发现把齿轮和手工搭在一起，做出来的城堡比芯片更厉害。',
      storyEn: 'Warm cocoa rivers steam beside clicking caramel gears! Building gadgets and castles with real patience proves hands are sharper than shortcuts.',
      previewsZh: [
        '🍫 穿过黑巧山峦、金箔松露塔与焦糖高架桥',
        '⚙️ 观察巧思机械齿轮，积累拼装与创作灵感',
        '🏮 在可可集市补给材料，准备迈向未来之城'
      ],
      previewsEn: [
        '🍫 Cross cocoa peaks, truffle spires & caramel bridges',
        '⚙️ Study clever gearwork for hands-on invention',
        '🏮 Stock up at the Cocoa Plaza before the cyber leap'
      ]
    },
    'oriental-cyberpunk-world': {
      chapterZh: '第 8 站 · 机械与思辨',
      chapterEn: 'Stop 08 · Critical Thinking',
      titleZh: '2076 东方赛博世界',
      titleEn: 'Oriental Cyberpunk 2076',
      themeColor: 'linear-gradient(135deg, #1b285c, #00a896)',
      storyZh: '霓虹高塔直插云霄，地面却见不到一只小动物！人们戴着芯片怕犯错，{heroZh}要飞上高空航道，找回独立思考的勇气。',
      storyEn: 'Neon towers pierce the clouds, yet zero creatures roam the streets! {heroEn} must strap on flight wings, soar into sky lanes, and think for {reflEn}.',
      previewsZh: [
        '🛸 地面无小怪！穿飞行翼升空撞击巡逻飞行器开战',
        '🧠 向骇客、技师与研究官闯三阶思辨试炼',
        '⚡ 击败零号机皇永久解锁 +7 炼化与 Lv.7 技能'
      ],
      previewsEn: [
        '🛸 Zero ground mobs—fly up to intercept sky craft!',
        '🧠 Clear 3-step critical-thinking trials with cyber allies',
        '⚡ Beat Cyber Overlord to unlock +7 / Lv.7 upgrade caps'
      ]
    },
    hongyadong: {
      chapterZh: '第 9 站 · 匠人古坊据点',
      chapterEn: 'Stop 09 · Tinker Craft Haven',
      titleZh: '洪崖洞山城古坊',
      titleEn: 'Hongyadong Cliff Haven',
      themeColor: 'linear-gradient(135deg, #8f261b, #d97e2a)',
      storyZh: '灯火通明的朱红吊脚楼贴着山崖层层搭起。藏在赛博都市背后的手作匠人，用亲手拧紧的每颗螺丝守护人间烟火。',
      storyEn: 'Lantern-lit red stilt towers cling to steep river cliffs. Hidden craftspeople here keep real-world woodworking and hand-built patience alive.',
      previewsZh: [
        '🏮 攀登十一度层叠吊脚楼，眺望两江夜色',
        '🌉 走过千厮门跨江大桥，聆听山崖银瀑飞流',
        '🔧 感受老工匠不靠 AI 代劳的踏实手艺精神'
      ],
      previewsEn: [
        '🏮 Climb glowing cliffside stilt towers over two rivers',
        '🌉 Stroll Qiansimen Bridge beside silver cliff falls',
        '🔧 Feel real-world craft patience behind the neon age'
      ]
    },
    'egypt-giza-world': {
      chapterZh: '第 10 站 · 沙海数理密码',
      chapterEn: 'Stop 10 · Desert Math Cipher',
      titleZh: '埃及吉萨金字塔',
      titleEn: 'Giza Pyramids, Egypt',
      themeColor: 'linear-gradient(135deg, #8a561a, #d4a13b)',
      storyZh: '金色沙漠上藏着神秘的几何图案与星光坐标！只有守时观察、用尺规测算黄金比例，才能推开外星精神之门。',
      storyEn: 'Geometric mysteries shimmer across golden dunes! Careful measurement, patience for timing, and sharp math eyes hold the key to an ancient gate.',
      previewsZh: [
        '📐 仰望三大金字塔与狮身人面像的精密几何',
        '🐫 随尼罗河绿洲驼队漫游，探索黄沙奥秘',
        '👁️ 准备用 0.618 黄金分割与密码唤醒高维灵视'
      ],
      previewsEn: [
        '📐 Study true-scale pyramids & the Great Sphinx',
        '🐫 Follow Nile oasis caravans across golden dunes',
        '👁️ Prepare math & timing to unlock Spirit Sight'
      ]
    },
    'mars-world': {
      chapterZh: '第 11 站 · 火星双面之谜',
      chapterEn: 'Stop 11 · Dual-State Mars',
      titleZh: '火星红岩基地',
      titleEn: 'Mars Red Rock World',
      themeColor: 'linear-gradient(135deg, #8f2d1a, #cf6236)',
      storyZh: '表面看来只有红岩荒山和铁蝎傀儡，其实高维光体火星人正与水晶共振！擦亮双眼，看穿表象下的真实奇迹吧。',
      storyEn: 'At first Mars looks like rusty rock and lava golems—yet radiant Light Martians hum in harmony above! Look deeper past surface appearances.',
      previewsZh: [
        '🦂 翻越红岩山岭迎战铁蝎与熔岩傀儡，采炎晶花',
        '🏰 火星旁还藏着仙堡与森林小屋两处彩蛋秘境',
        '🌋 集齐 3 条情报击败地心炽焰魔君指向水晶之境'
      ],
      previewsEn: [
        '🦂 Climb red ridges, gather Magma Blooms & battle golems',
        '🏰 Spot two optional easter-egg portals near the dunes',
        '🌋 Gather 3 clues to defeat the Magma Overlord'
      ]
    },
    'fairy-cloud-castle': {
      chapterZh: '火星私域彩蛋 1',
      chapterEn: 'Mars Easter Egg 1',
      titleZh: '云端仙堡秘境',
      titleEn: 'Fairy Cloud Castle',
      themeColor: 'linear-gradient(135deg, #5d64b8, #d482b8)',
      storyZh: '穿过火星高空云层，一座梦幻粉蓝城堡飘浮在棉花云上！这里是轻松好玩的天文童话小花园，慢慢逛就对啦。',
      storyEn: 'Above the clouds floats a dreamy pastel castle! Take a gentle break in this cozy sky garden full of fairy-tale charm and starlight.',
      previewsZh: [
        '☁️ 漫步云端悬桥与星星尖塔，放松心情',
        '🔭 感受天文与童话结合的轻松彩蛋小世界',
        '🎁 属于创作者的秘密花园，可随时返回主线'
      ],
      previewsEn: [
        '☁️ Wander cloud bridges and starlit castle spires',
        '🔭 Enjoy a cozy break blending sky lore and fairy tales',
        '🎁 Optional secret garden—return to Mars anytime'
      ]
    },
    'forest-magic-cottage': {
      chapterZh: '火星私域彩蛋 2',
      chapterEn: 'Mars Easter Egg 2',
      titleZh: '森林魔法小屋',
      titleEn: 'Forest Magic Cottage',
      themeColor: 'linear-gradient(135deg, #2b6b4b, #6da856)',
      storyZh: '岩石裂隙后面居然藏着绿意盎然的魔法森林！发光蘑菇、树屋小桥和森林小动物正悄悄欢迎你的到来。',
      storyEn: 'Behind a rocky fissure hides a glowing woodland cottage! Giant mushrooms, lantern paths, and gentle forest spirits welcome curious explorers.',
      previewsZh: [
        '🍄 拜访暖光蘑菇木屋与林间林荫小径',
        '🌿 认识森林植物与自然生态的可爱小故事',
        '🎁 属于创作者的静谧彩蛋，不卡关零压力'
      ],
      previewsEn: [
        '🍄 Visit the glowing mushroom cottage & timber trails',
        '🌿 Discover gentle woodland lore at your own pace',
        '🎁 Relaxing optional hideaway with zero pressure'
      ]
    },
    'rainbow-crystal-world': {
      chapterZh: '第 12 站 · 七彩专注力',
      chapterEn: 'Stop 12 · Sevenfold Focus',
      titleZh: '七彩水晶世界',
      titleEn: 'Rainbow Crystal World',
      themeColor: 'linear-gradient(135deg, #5248b8, #38b6d9)',
      storyZh: '七道彩虹晶柱悬浮在碧海之上，每一层都需要稳稳的专注力，不能急着抢快！静下心，让心中的光芒一点点点亮。',
      storyEn: 'Seven rainbow crystal spires float above turquoise waves! You can’t rush crystal focus—calm patience lights each color one steady step at a time.',
      previewsZh: [
        '💎 漫步七彩棱镜圣殿，抵挡多巴胺幻象诱惑',
        '🌈 了解由红到紫的七大专注能量，戒掉急躁',
        '🔮 在水晶矿商处收集珍稀晶石强化装备'
      ],
      previewsEn: [
        '💎 Explore prism spires & resist distraction traps',
        '🌈 Learn steady focus from ruby root to violet crown',
        '🔮 Trade rare crystals to refine your favorite gear'
      ]
    },
    'celestial-palace': {
      chapterZh: '第 13 站 · 澄明冥想与归来',
      chapterEn: 'Stop 13 · Lucid Return',
      titleZh: '九霄天庭',
      titleEn: 'Celestial Palace',
      themeColor: 'linear-gradient(135deg, #2d5aa6, #d99b38)',
      storyZh: '站在云海玉台上俯瞰地球，{heroZh}终于明白：科技本身不是坏人，人才是故事的主角！{pronZh}捧起心灯，准备重返人间唤醒大家。',
      storyEn: 'Looking down at Earth from cloud terraces, {heroEn} realizes technology isn’t the villain—people just forgot their inner anchor. Holding a warm mind-lamp, {pronEn} prepares to return!',
      previewsZh: [
        '☁️ 漫步南天门与上清金殿，采摘云海仙莲',
        '🧘‍♀️ 向三位仙官完成三阶静心试炼，领悟担当',
        '👑 集齐 3 条情报挑战穹霄神使，迎向终局归途'
      ],
      previewsEn: [
        '☁️ Walk jade cloud terraces & gather Cloud Sea Lotuses',
        '🧘‍♀️ Clear 3-step lucid meditation trials with celestials',
        '👑 Gather 3 clues to face the Celestial Gate Guardian'
      ]
    },
    'atlantis-world': {
      chapterZh: '星际远航 Ⅰ · 沉默的大陆 · Lv.130',
      chapterEn: 'Star Voyage I · The Silent Continent · Lv.130',
      titleZh: '亚特兰蒂斯海沟',
      titleEn: 'Atlantis Trench',
      themeColor: 'linear-gradient(135deg, #0b4f6c, #188fa7)',
      storyZh: '穿越星海虫洞后，{heroZh}的灵体可以去往任何世界。曙光画出了四千条航线，第一条却是往下。水下 750 米，升维者和残存的记忆还在等待对岸的回音。',
      storyEn: 'After crossing the wormhole, {heroEn} can travel in spirit to any world. Of Aurora’s four thousand routes the first leads down. At 750 metres below the sea, the Ascended and the echoes of old neighbours are waiting for a reply.',
      previewsZh: [
        '🪸 珊瑚花园：逆流生长的枝杈描出星海航线',
        '🪼 水母幽谷：跟随伞盖呼吸数出停顿节拍',
        '🏛️ 翻转神殿星图，找澜音盖上和解印，解除双岸战械'
      ],
      previewsEn: [
        '🪸 Coral Reef: trace counter-current branches into a star course',
        '🪼 Jelly Vale: breathe with pulsing bells to find the rhythm',
        '🏛️ Mirror the stars, find Lanyin’s seal and silence the war engine'
      ]
    },
    'lava-crystal-world': {
      chapterZh: '星际远航 Ⅱ · 没有见过夜晚的灯 · Lv.140',
      chapterEn: 'Star Voyage II · Lights That Have Never Seen Night · Lv.140',
      titleZh: '地心熔岩晶洞', titleEn: 'Lava Crystal Cavern',
      themeColor: 'linear-gradient(135deg, #44226e, #b44021)',
      storyZh: '双岸星图背面的三条线都指向地心。千万年来，琥珀矿镇从未见过外面的世界。见到{heroZh}，会发光的小居民们停下矿车，把五种光排成了客人记忆里的星空。',
      storyEn: 'The lines behind the chart meet at Earth’s heart. After millions of years in isolation the glowing residents stop their carts and arrange five living lights into the stars that {heroEn} remembers.',
      previewsZh: ['💡 寻访闪闪、慢山、赤尾和蓝翼，找回四件信物', '⚒️ 采烬心灵芝，前往黑曜王座接受晶皇试炼', '🌀 让全镇的灯保持明亮，从地心之心穿越虫洞'],
      previewsEn: ['💡 Help Glim, Slowhill, Redtail and Bluewing', '⚒️ Gather Emberheart Reishi and face the Warden at the Onyx Throne', '🌀 Keep the lights burning as you cross the Crystal Heart']
    },
    'alpha-world': {
      chapterZh: '星际远航 Ⅲ · 森林给地球的回信 · Lv.150',
      chapterEn: 'Star Voyage III · A Letter from the Forest · Lv.150',
      titleZh: '阿尔法星球', titleEn: 'Planet Alpha',
      themeColor: 'linear-gradient(135deg, #10574d, #387f63)',
      storyZh: '穿过地心虫洞，一片会呼吸的森林用小汐的声音问：“西岸，你们还在吗？”{heroZh}记起了第三拍后的停顿。让森林听见自己，也别忘了答应慢山的那一缕风。',
      storyEn: 'Beyond the wormhole the forest asks in Xiaoxi’s voice, “West Bank, are you still there?” {heroEn} remembers the pause after beat three, and a promise to bring Slowhill a breath of wind.',
      previewsZh: ['🍃 听风、育种、整理年轮，帮铃果寄信', '🌳 解除星冠古树的回声，等待森林开口', '🪽 飞越六枚花环，带着风声重返矿镇'],
      previewsEn: ['🍃 Listen to the wind, grow seeds and send Bellfruit’s letter', '🌳 Free the Starcrown Elder from the echoes', '🪽 Fly through six hoops and bring the wind home']
    }
  };

  /**
   * 3-CG-per-scene catalog:
   * - `index` only uses `opening`
   * - Every playable realm supports `{ opening, battle, ending }`
   */
  const CG_CATALOG = {
    index: {
      opening: "CG/index/Emi's_world_opening.mp4"
    },
    'ghibli-valley': { opening: null, battle: null, ending: null },
    taohuagu: { opening: null, battle: null, ending: null },
    'dragon-masters-world': { opening: null, battle: null, ending: null },
    'van-gogh-world': { opening: null, battle: null, ending: null },
    'qingming-shanghe-tu': { opening: null, battle: null, ending: null },
    'candy-clay-world': { opening: null, battle: null, ending: null },
    'chocolate-world': { opening: null, battle: null, ending: null },
    'oriental-cyberpunk-world': { opening: null, battle: null, ending: null },
    hongyadong: { opening: null, battle: null, ending: null },
    'egypt-giza-world': { opening: null, battle: null, ending: null },
    'mars-world': { opening: null, battle: null, ending: null },
    'fairy-cloud-castle': { opening: null, battle: null, ending: null },
    'forest-magic-cottage': { opening: null, battle: null, ending: null },
    'rainbow-crystal-world': { opening: null, battle: null, ending: null },
    'celestial-palace': { opening: null, battle: null, ending: null },
    'atlantis-world': { opening: null, battle: null, ending: null },
    'lava-crystal-world': { opening: null, battle: null, ending: null },
    'alpha-world': { opening: null, battle: null, ending: null }
  };

  function readSeenCgs() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(CG_SEEN_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') return obj;
      }
    } catch (_) {}
    return {};
  }

  function writeSeenCgs(map) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(CG_SEEN_KEY, JSON.stringify(map || {}));
      }
    } catch (_) {}
  }

  function cgStorageKey(sceneId, slot) {
    return `${String(sceneId || '')}:${String(slot || 'opening')}`;
  }

  function hasSeenCg(sceneId, slot) {
    if (!sceneId || !slot) return false;
    const local = readSeenCgs();
    return Boolean(local[cgStorageKey(sceneId, slot)]);
  }

  function markCgSeen(sceneId, slot) {
    if (!sceneId || !slot) return;
    const local = readSeenCgs();
    local[cgStorageKey(sceneId, slot)] = true;
    writeSeenCgs(local);
  }

  function getCgUrl(sceneId, slot) {
    const entry = CG_CATALOG[sceneId];
    if (!entry || typeof entry !== 'object') return null;
    const url = entry[slot || 'opening'];
    return typeof url === 'string' && url.trim() ? url.trim() : null;
  }

  function registerSceneCg(sceneId, slots) {
    if (!sceneId || !slots || typeof slots !== 'object') return null;
    const base = CG_CATALOG[sceneId] && typeof CG_CATALOG[sceneId] === 'object'
      ? CG_CATALOG[sceneId]
      : (sceneId === 'index' ? { opening: null } : { opening: null, battle: null, ending: null });
    CG_CATALOG[sceneId] = Object.assign({}, base, slots);
    return CG_CATALOG[sceneId];
  }

  function readLocalMap() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') return obj;
      }
    } catch (_) {}
    return {};
  }

  function writeLocalMap(map) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(LOCAL_KEY, JSON.stringify(map));
      }
    } catch (_) {}
  }

  function hasSeen(id) {
    if (!id) return false;
    const store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (store && typeof store.hasSeenOpening === 'function' && store.hasSeenOpening(id)) {
      return true;
    }
    const local = readLocalMap();
    return Boolean(local[id]);
  }

  function markSeen(id) {
    if (!id) return;
    const local = readLocalMap();
    local[id] = true;
    writeLocalMap(local);
    const store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (store && typeof store.markOpeningSeen === 'function') {
      store.markOpeningSeen(id);
    }
  }

  function resetAll() {
    writeLocalMap({});
    writeSeenCgs({});
    const store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (store && typeof store.resetOpenings === 'function') {
      store.resetOpenings();
    }
  }

  function injectStyles() {
    if (document.getElementById('amys-story-openings-css')) return;
    const st = document.createElement('style');
    st.id = 'amys-story-openings-css';
    st.textContent = `
      .amys-story-backdrop {
        position: fixed;
        inset: 0;
        z-index: 260;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(12, 16, 28, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        animation: amysFadeIn 0.28s ease;
      }
      @keyframes amysFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .amys-story-card {
        width: min(520px, 95vw);
        border-radius: 22px;
        overflow: hidden;
        background: #fffdf8;
        color: #2b2114;
        border: 2px solid rgba(255, 224, 152, 0.72);
        box-shadow: 0 26px 70px rgba(0, 0, 0, 0.55);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .amys-story-hero {
        padding: 20px 22px 16px;
        color: #fffdf9;
        position: relative;
      }
      .amys-story-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .amys-story-badge {
        display: inline-block;
        padding: 4px 11px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.22);
        border: 1px solid rgba(255, 255, 255, 0.42);
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.4px;
      }
      .amys-story-lang-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.52);
        background: rgba(0, 0, 0, 0.24);
        color: #fff;
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .amys-story-lang-btn:hover { background: rgba(0, 0, 0, 0.42); }
      .amys-story-title-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .amys-story-icon {
        font-size: 32px;
        line-height: 1;
        filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.28));
      }
      .amys-story-title {
        font-size: 21px;
        font-weight: 800;
        line-height: 1.25;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
      }
      .amys-story-body {
        padding: 18px 22px 20px;
      }
      .amys-story-text {
        font-size: 15px;
        line-height: 1.65;
        color: #362818;
        font-weight: 600;
        margin-bottom: 14px;
      }
      .amys-story-preview-title {
        font-size: 12px;
        font-weight: 800;
        color: #8a5b26;
        text-transform: uppercase;
        letter-spacing: 0.6px;
        margin-bottom: 8px;
      }
      .amys-story-list {
        list-style: none;
        margin: 0 0 16px;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .amys-story-list li {
        padding: 8px 11px;
        border-radius: 11px;
        background: #f8f0de;
        border: 1px solid rgba(176, 134, 68, 0.24);
        font-size: 13.5px;
        font-weight: 700;
        color: #3c2b17;
        line-height: 1.4;
      }
      .amys-story-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .amys-story-dots {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .amys-story-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: rgba(154, 118, 66, 0.28);
        transition: all 0.2s ease;
      }
      .amys-story-dot.active {
        width: 22px;
        background: #c87a28;
      }
      .amys-story-actions {
        display: flex;
        gap: 8px;
        margin-left: auto;
        align-items: center;
      }
      .amys-story-btn {
        appearance: none;
        border: 1px solid rgba(154, 118, 66, 0.36);
        background: #f5ebd4;
        color: #4a351c;
        border-radius: 999px;
        padding: 8px 15px;
        font-size: 13.5px;
        font-weight: 800;
        cursor: pointer;
        transition: transform 0.14s ease, filter 0.14s ease;
      }
      .amys-story-btn:hover { filter: brightness(0.96); }
      .amys-story-btn.primary {
        border: none;
        background: linear-gradient(135deg, #f3a64b, #d46b27);
        color: #fffdf8;
        box-shadow: 0 6px 18px rgba(212, 107, 39, 0.34);
        padding: 9px 18px;
      }
      .amys-story-btn.primary:hover {
        transform: translateY(-1px);
        filter: brightness(1.06);
      }
      .amys-age-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        margin: 12px 0 14px;
      }
      .amys-age-btn {
        appearance: none;
        padding: 12px 10px;
        border-radius: 14px;
        border: 2px solid rgba(176, 134, 68, 0.34);
        background: #faf3e4;
        color: #3c2b17;
        font-size: 16px;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .amys-age-btn:hover {
        transform: translateY(-2px);
        border-color: #d46b27;
        background: #fff5df;
      }
      .amys-age-btn.selected {
        border-color: #d46b27;
        background: linear-gradient(135deg, #f3a64b, #d46b27);
        color: #fffdf8;
        box-shadow: 0 6px 16px rgba(212, 107, 39, 0.32);
      }
      .amys-story-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        transform: none !important;
      }
      .amys-cg-overlay {
        position: fixed;
        inset: 0;
        z-index: 320;
        background: #04060d;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        animation: amysFadeIn 0.25s ease;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .amys-cg-video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        background: #000;
      }
      .amys-cg-topbar {
        position: absolute;
        top: 16px;
        left: 18px;
        right: 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        z-index: 3;
        pointer-events: none;
      }
      .amys-cg-pill {
        pointer-events: auto;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(10, 14, 24, 0.72);
        border: 1px solid rgba(255, 224, 152, 0.45);
        color: #fff8e6;
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.4px;
        backdrop-filter: blur(8px);
      }
      .amys-cg-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        pointer-events: auto;
      }
      .amys-cg-btn {
        appearance: none;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(14, 18, 30, 0.76);
        border: 1px solid rgba(255, 255, 255, 0.34);
        color: #fffdf8;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: background 0.16s ease, transform 0.14s ease;
      }
      .amys-cg-btn:hover {
        background: rgba(212, 107, 39, 0.85);
        border-color: rgba(255, 224, 152, 0.8);
        transform: translateY(-1px);
      }
      .amys-cg-progress-track {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 4px;
        background: rgba(255, 255, 255, 0.16);
        z-index: 3;
      }
      .amys-cg-progress-fill {
        width: 0%;
        height: 100%;
        background: linear-gradient(90deg, #f3a64b, #ffe49c);
        transition: width 0.15s linear;
      }
      .amys-cg-autoplay-gate {
        position: absolute;
        inset: 0;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(4, 6, 13, 0.68);
        backdrop-filter: blur(8px);
        z-index: 4;
        padding: 20px;
      }
      .amys-cg-gate-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        padding: 26px 32px;
        border-radius: 22px;
        background: rgba(18, 22, 36, 0.92);
        border: 1.5px solid rgba(255, 224, 152, 0.55);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
        color: #fffdf8;
        text-align: center;
      }
      .amys-cg-play-btn {
        appearance: none;
        border: none;
        border-radius: 999px;
        padding: 13px 28px;
        background: linear-gradient(135deg, #f3a64b, #d46b27);
        color: #fffdf8;
        font-size: 16px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 10px 26px rgba(212, 107, 39, 0.42);
      }
      .amys-cg-play-btn:hover { filter: brightness(1.08); }
      .amys-cg-skip-link {
        appearance: none;
        border: none;
        background: transparent;
        color: rgba(255, 248, 230, 0.78);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        text-decoration: underline;
      }
    `;
    document.head.appendChild(st);
  }

  function detectLang(getLangOpt) {
    if (typeof getLangOpt === 'function') {
      return String(getLangOpt() || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
    }
    const I18N = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
    if (I18N && typeof I18N.getLang === 'function') {
      return String(I18N.getLang() || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
    }
    const p = new URLSearchParams((global.location && global.location.search) || '');
    return p.get('lang') === 'en' ? 'en' : 'zh';
  }

  function playCg(sceneId, slot, opts = {}) {
    const cgSlot = slot || 'opening';
    const rawUrl = getCgUrl(sceneId, cgSlot);
    const onDone = typeof opts.onDone === 'function' ? opts.onDone : () => {};
    if (!rawUrl) {
      onDone({ played: false, reason: 'none' });
      return false;
    }
    const force = Boolean(opts.force);
    const onlyOnce = opts.onlyOnce !== false;
    if (!force && onlyOnce && hasSeenCg(sceneId, cgSlot)) {
      onDone({ played: false, reason: 'seen' });
      return false;
    }

    injectStyles();
    const existing = document.getElementById('amys-cg-overlay');
    if (existing) existing.remove();

    const lang = detectLang(opts.getLang);
    const isEn = lang === 'en';
    const slotLabelMap = {
      opening: isEn ? '🎬 Opening CG' : '🎬 开场 CG',
      battle: isEn ? '⚔️ Battle CG' : '⚔️ 战斗 CG',
      ending: isEn ? '🌟 Ending CG' : '🌟 结局 CG'
    };
    const slotLabel = slotLabelMap[cgSlot] || slotLabelMap.opening;

    const bgm = global.GHIBLI_RPG && global.GHIBLI_RPG.BgmManager;
    const prevDuck = bgm && typeof bgm.getState === 'function' ? bgm.getState().duckMult : 1.0;
    if (bgm && typeof bgm.setDuck === 'function') bgm.setDuck(0);

    const overlay = document.createElement('div');
    overlay.id = 'amys-cg-overlay';
    overlay.className = 'amys-cg-overlay';
    overlay.innerHTML = `
      <video class="amys-cg-video" playsinline preload="auto"></video>
      <div class="amys-cg-topbar">
        <div class="amys-cg-pill">${slotLabel}</div>
        <div class="amys-cg-controls">
          <button type="button" class="amys-cg-btn" id="amys-cg-mute">🔊 ${isEn ? 'Sound' : '声音'}</button>
          <button type="button" class="amys-cg-btn" id="amys-cg-skip">⏭ ${isEn ? 'Skip CG' : '跳过 CG'}</button>
        </div>
      </div>
      <div class="amys-cg-progress-track"><div class="amys-cg-progress-fill"></div></div>
      <div class="amys-cg-autoplay-gate">
        <div class="amys-cg-gate-card">
          <div style="font-size:15px;font-weight:800;">${slotLabel}</div>
          <button type="button" class="amys-cg-play-btn" id="amys-cg-gate-play">▶ ${isEn ? 'Click to Play CG' : '点击播放开场 CG'}</button>
          <button type="button" class="amys-cg-skip-link" id="amys-cg-gate-skip">${isEn ? 'Skip CG' : '跳过 CG'}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const video = overlay.querySelector('.amys-cg-video');
    const muteBtn = overlay.querySelector('#amys-cg-mute');
    const skipBtn = overlay.querySelector('#amys-cg-skip');
    const progressFill = overlay.querySelector('.amys-cg-progress-fill');
    const gateEl = overlay.querySelector('.amys-cg-autoplay-gate');
    const gatePlayBtn = overlay.querySelector('#amys-cg-gate-play');
    const gateSkipBtn = overlay.querySelector('#amys-cg-gate-skip');

    let settled = false;
    function syncMuteLabel() {
      if (!muteBtn) return;
      muteBtn.textContent = video.muted
        ? `🔇 ${isEn ? 'Muted' : '静音'}`
        : `🔊 ${isEn ? 'Sound' : '声音'}`;
    }

    function finish(reason, mark) {
      if (settled) return;
      settled = true;
      if (mark) markCgSeen(sceneId, cgSlot);
      document.removeEventListener('keydown', onKey);
      try {
        if (typeof video.pause === 'function') video.pause();
        video.src = '';
      } catch (_) {}
      overlay.remove();
      if (bgm && typeof bgm.setDuck === 'function') {
        bgm.setDuck(Number.isFinite(prevDuck) ? prevDuck : 1.0);
      }
      onDone({ played: Boolean(mark), reason });
    }

    function onKey(e) {
      if (e.code === 'Escape') finish('skipped', true);
    }
    document.addEventListener('keydown', onKey);

    video.addEventListener('ended', () => finish('ended', true));
    video.addEventListener('error', () => finish('error', false));
    video.addEventListener('timeupdate', () => {
      if (!progressFill || !video.duration || !Number.isFinite(video.duration)) return;
      const pct = Math.max(0, Math.min(100, (video.currentTime / video.duration) * 100));
      progressFill.style.width = `${pct.toFixed(1)}%`;
    });

    muteBtn.onclick = () => {
      video.muted = !video.muted;
      syncMuteLabel();
    };
    skipBtn.onclick = () => finish('skipped', true);
    gateSkipBtn.onclick = () => finish('skipped', true);
    gatePlayBtn.onclick = () => {
      gateEl.style.display = 'none';
      video.muted = false;
      syncMuteLabel();
      try {
        const p = typeof video.play === 'function' ? video.play() : null;
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            video.muted = true;
            syncMuteLabel();
            if (typeof video.play === 'function') {
              Promise.resolve(video.play()).catch(() => finish('error', false));
            }
          });
        }
      } catch (_) {
        finish('error', false);
      }
    };

    video.src = encodeURI(rawUrl);
    video.muted = false;
    syncMuteLabel();
    try {
      const playPromise = typeof video.play === 'function' ? video.play() : null;
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (!settled) gateEl.style.display = 'flex';
        });
      }
    } catch (_) {
      if (!settled) gateEl.style.display = 'flex';
    }
    return true;
  }

  function showAtlasOpening(opts = {}) {
    const force = Boolean(opts.force);
    const onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : () => {};
    const store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    const savedAge = store && typeof store.getPlayerAge === 'function' ? store.getPlayerAge() : 11;
    const needsAge = !hasSeen('atlas_intro');
    if (!force && hasSeen('atlas_intro')) {
      onComplete();
      return false;
    }

    function openAtlasDialog() {
      injectStyles();
      const existing = document.getElementById('amys-atlas-opening-modal');
      if (existing) existing.remove();

      let lang = detectLang(opts.getLang);
      let stepMode = needsAge ? 'age' : 'story';
      let selectedAge = savedAge || 11;
      let selectedGender = (store && typeof store.getPlayerGender === 'function' ? store.getPlayerGender() : 'girl') || 'girl';
      let userPickedAge = false;
      let userPickedGender = false;
      let slideIdx = 0;
      let unsubscribeStore = null;

      const backdrop = document.createElement('div');
      backdrop.id = 'amys-atlas-opening-modal';
      backdrop.className = 'amys-story-backdrop';
      backdrop.innerHTML = `<div class="amys-story-card" role="dialog" aria-modal="true"></div>`;
      document.body.appendChild(backdrop);

      function finish() {
        if (typeof unsubscribeStore === 'function') {
          unsubscribeStore();
          unsubscribeStore = null;
        }
        markSeen('atlas_intro');
        document.removeEventListener('keydown', onKey);
        backdrop.remove();
        onComplete();
      }

      if (store && typeof store.subscribe === 'function') {
        unsubscribeStore = store.subscribe((nextSt) => {
          if (stepMode !== 'age' || !nextSt) return;
          let changed = false;
          if (!userPickedAge && nextSt.playerAge && nextSt.playerAge !== selectedAge) {
            selectedAge = nextSt.playerAge;
            changed = true;
          }
          if (!userPickedGender && nextSt.playerGender && nextSt.playerGender !== selectedGender) {
            selectedGender = nextSt.playerGender;
            changed = true;
          }
          if (changed && backdrop.isConnected) render();
        });
      }

      function onKey(e) {
        if (e.code === 'Escape' && stepMode !== 'age') finish();
      }
      document.addEventListener('keydown', onKey);

      function replayAtlasCg() {
        backdrop.style.display = 'none';
        playCg('index', 'opening', {
          force: true,
          getLang: () => lang,
          onDone: () => {
            backdrop.style.display = 'flex';
          }
        });
      }

      function render() {
        const isEn = lang === 'en';
        const card = backdrop.querySelector('.amys-story-card');
        const hasIndexCg = Boolean(getCgUrl('index', 'opening'));

        if (stepMode === 'age') {
          const isOnlineMode = typeof location !== 'undefined' && location.protocol !== 'file:';
          const ages = [10, 11, 12, 13, 14, 15];
          const ageBtns = ages.map((a) => `
            <button type="button" class="amys-age-btn ${selectedAge === a ? 'selected' : ''}" data-age-pick="${a}">
              ${isEn ? `${a} yrs` : `${a} 岁`}
            </button>
          `).join('');
          const genderSection = isOnlineMode ? '' : `
                <div style="font-size:13px;font-weight:800;color:#5a3f1f;margin:8px 0 6px;">
                  ${isEn ? 'Choose Explorer Gender (unlocks your personal Maker World):' : '选择冒险者性别（决定专属创客秘境传送门）：'}
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
                  <button type="button" class="amys-age-btn ${selectedGender === 'girl' ? 'selected' : ''}" data-gender-pick="girl">
                    ${isEn ? '👧 Girl · Emi (Candy Clay)' : '👧 女孩 · 艾米（彩泥糖果）'}
                  </button>
                  <button type="button" class="amys-age-btn ${selectedGender === 'boy' ? 'selected' : ''}" data-gender-pick="boy">
                    ${isEn ? '👦 Boy · Fred (Chocolate)' : '👦 男孩 · 弗雷德（醇香巧克力）'}
                  </button>
                </div>`;
          card.innerHTML = `
            <div id="amys-age-gate">
              <div class="amys-story-hero" style="background:linear-gradient(135deg, #2d5a47 0%, #3d7a70 100%);">
                <div class="amys-story-top">
                  <span class="amys-story-badge">${isEn ? 'Step 0 · Explorer Profile (10–15)' : '启程登记 · 年龄档案（10–15岁）'}</span>
                  <button type="button" class="amys-story-lang-btn" id="amys-atlas-lang">${isEn ? '中文' : 'EN'}</button>
                </div>
                <div class="amys-story-title-row">
                  <span class="amys-story-icon">🎂</span>
                  <div class="amys-story-title">${isEn ? 'How Old Are You, Explorer?' : '欢迎来到奇幻世界！你今年几岁呀？'}</div>
                </div>
              </div>
              <div class="amys-story-body">
                <div class="amys-story-text" style="margin-bottom:6px;">
                  ${isEn
                    ? 'Select your age (10–15; defaults to 11). Every NPC has its own unique themed question bank, with all 3 progressive stages tailored to your exact age!'
                    : '第一次冒险前请先选择你的真实年龄（仅限 10–15 岁，未选时默认 11 岁）。全站每位 NPC 都有独立主题题库，且三阶试炼全部精准适配你的年龄、由浅入深！'}
                </div>
                <div class="amys-age-grid">${ageBtns}</div>
                ${genderSection}
                <div class="amys-story-footer" style="justify-content:space-between;">
                  ${hasIndexCg ? `<button type="button" class="amys-story-btn" id="amys-atlas-replay-cg">🎬 ${isEn ? 'Replay CG' : '重播 CG'}</button>` : '<span></span>'}
                  <button type="button" class="amys-story-btn primary" id="amys-age-confirm" ${selectedAge ? '' : 'disabled'}>
                    ${selectedAge
                      ? (isEn ? `✨ Confirm Age (${selectedAge}) & Begin` : `✨ 确认年龄 (${selectedAge} 岁) · 开启冒险`)
                      : (isEn ? 'Please select an age (10–15)' : '请先点击选择 10–15 岁')}
                  </button>
                </div>
              </div>
            </div>
          `;
          card.querySelector('#amys-atlas-lang').onclick = () => {
            lang = lang === 'zh' ? 'en' : 'zh';
            if (typeof opts.onSetLang === 'function') opts.onSetLang(lang);
            render();
          };
          const cgBtn = card.querySelector('#amys-atlas-replay-cg');
          if (cgBtn) cgBtn.onclick = replayAtlasCg;
          card.querySelectorAll('[data-age-pick]').forEach((btn) => {
            btn.onclick = () => {
              userPickedAge = true;
              selectedAge = Number(btn.dataset.agePick);
              render();
            };
          });
          card.querySelectorAll('[data-gender-pick]').forEach((btn) => {
            btn.onclick = () => {
              userPickedGender = true;
              selectedGender = btn.dataset.genderPick === 'boy' ? 'boy' : 'girl';
              render();
            };
          });
          card.querySelector('#amys-age-confirm').onclick = () => {
            if (!selectedAge || selectedAge < 10 || selectedAge > 15) return;
            if (store && typeof store.setProfile === 'function') {
              store.setProfile(isOnlineMode ? { playerAge: selectedAge } : { playerAge: selectedAge, playerGender: selectedGender });
            } else {
              if (store && typeof store.setPlayerAge === 'function') {
                store.setPlayerAge(selectedAge);
              }
              if (!isOnlineMode && store && typeof store.setPlayerGender === 'function') {
                store.setPlayerGender(selectedGender);
              }
            }
            if (!force && hasSeen('atlas_intro')) {
              finish();
              return;
            }
            stepMode = 'story';
            slideIdx = 0;
            render();
          };
          return;
        }

        const s = ATLAS_SLIDES[slideIdx];
        const isLast = slideIdx >= ATLAS_SLIDES.length - 1;
        const dots = ATLAS_SLIDES.map((_, i) => `<span class="amys-story-dot ${i === slideIdx ? 'active' : ''}"></span>`).join('');
        const slideTitle = fmtHero(isEn ? s.titleEn : s.titleZh, lang, selectedGender);
        const slideText = fmtHero(isEn ? s.textEn : s.textZh, lang, selectedGender);
        card.innerHTML = `
          <div class="amys-story-hero" style="background:${s.gradient};">
            <div class="amys-story-top">
              <span class="amys-story-badge">${isEn ? s.badgeEn : s.badgeZh}</span>
              <button type="button" class="amys-story-lang-btn" id="amys-atlas-lang">${isEn ? '中文' : 'EN'}</button>
            </div>
            <div class="amys-story-title-row">
              <span class="amys-story-icon">${s.icon}</span>
              <div class="amys-story-title">${slideTitle}</div>
            </div>
          </div>
          <div class="amys-story-body">
            <div class="amys-story-text">${slideText}</div>
            <div class="amys-story-footer">
              <div class="amys-story-dots">${dots}</div>
              <div class="amys-story-actions">
                ${hasIndexCg ? `<button type="button" class="amys-story-btn" id="amys-atlas-replay-cg">🎬 ${isEn ? 'Replay CG' : '重播 CG'}</button>` : ''}
                <button type="button" class="amys-story-btn" id="amys-atlas-skip">${isEn ? 'Skip' : '跳过'}</button>
                ${slideIdx > 0 ? `<button type="button" class="amys-story-btn" id="amys-atlas-prev">${isEn ? '← Back' : '← 上一页'}</button>` : ''}
                <button type="button" class="amys-story-btn primary" id="amys-atlas-next">${isLast ? (isEn ? '📜 Unroll the Parchment!' : '📜 展开羊皮卷 · 开启冒险！') : (isEn ? 'Next →' : '下一页 →')}</button>
              </div>
            </div>
          </div>
        `;

        card.querySelector('#amys-atlas-lang').onclick = () => {
          lang = lang === 'zh' ? 'en' : 'zh';
          if (typeof opts.onSetLang === 'function') opts.onSetLang(lang);
          render();
        };
        const cgBtn = card.querySelector('#amys-atlas-replay-cg');
        if (cgBtn) cgBtn.onclick = replayAtlasCg;
        card.querySelector('#amys-atlas-skip').onclick = finish;
        const prevBtn = card.querySelector('#amys-atlas-prev');
        if (prevBtn) prevBtn.onclick = () => { slideIdx = Math.max(0, slideIdx - 1); render(); };
        card.querySelector('#amys-atlas-next').onclick = () => {
          if (isLast) finish();
          else { slideIdx++; render(); }
        };
      }

      render();
    }

    const shouldPlayCg = opts.skipCg !== true
      && Boolean(getCgUrl('index', 'opening'))
      && (!hasSeen('atlas_intro') || force || opts.playCg === true);
    if (shouldPlayCg) {
      playCg('index', 'opening', {
        force: true,
        getLang: opts.getLang,
        onDone: () => openAtlasDialog()
      });
      return true;
    }

    openAtlasDialog();
    return true;
  }

  function showSceneOpening(sceneId, opts = {}) {
    const def = SCENES[sceneId];
    if (!def) return false;
    const force = Boolean(opts.force);
    if (!force && hasSeen(sceneId)) return false;

    function openSceneDialog() {
      injectStyles();
      const existing = document.getElementById('amys-scene-opening-modal');
      if (existing) existing.remove();

      let lang = detectLang(opts.getLang);
      const backdrop = document.createElement('div');
      backdrop.id = 'amys-scene-opening-modal';
      backdrop.className = 'amys-story-backdrop';
      backdrop.innerHTML = `<div class="amys-story-card" role="dialog" aria-modal="true"></div>`;
      document.body.appendChild(backdrop);

      function close() {
        markSeen(sceneId);
        document.removeEventListener('keydown', onKey);
        backdrop.remove();
        if (typeof opts.onClose === 'function') opts.onClose();
      }

      function onKey(e) {
        if (e.code === 'Escape') close();
      }
      document.addEventListener('keydown', onKey);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) close();
      });

      function render() {
        const isEn = lang === 'en';
        const card = backdrop.querySelector('.amys-story-card');
        const items = (isEn ? def.previewsEn : def.previewsZh).map((line) => fmtHero(line, lang));
        const listHtml = items.map((line) => `<li>${line}</li>`).join('');
        const sceneTitle = fmtHero(isEn ? def.titleEn : def.titleZh, lang);
        const sceneStory = fmtHero(isEn ? def.storyEn : def.storyZh, lang);
        const hasSceneCg = Boolean(getCgUrl(sceneId, 'opening'));
        card.innerHTML = `
          <div class="amys-story-hero" style="background:${def.themeColor};">
            <div class="amys-story-top">
              <span class="amys-story-badge">${isEn ? def.chapterEn : def.chapterZh}</span>
              <button type="button" class="amys-story-lang-btn" id="amys-scene-lang">${isEn ? '中文' : 'EN'}</button>
            </div>
            <div class="amys-story-title-row">
              <div class="amys-story-title">📖 ${sceneTitle}</div>
            </div>
          </div>
          <div class="amys-story-body">
            <div class="amys-story-text">${sceneStory}</div>
            <div class="amys-story-preview-title">${isEn ? 'What Awaits Here · Preview' : '本境精彩预告'}</div>
            <ul class="amys-story-list">${listHtml}</ul>
            <div class="amys-story-footer">
              <div class="amys-story-actions">
                ${hasSceneCg ? `<button type="button" class="amys-story-btn" id="amys-scene-replay-cg">🎬 ${isEn ? 'Replay CG' : '重播 CG'}</button>` : ''}
                <button type="button" class="amys-story-btn primary" id="amys-scene-start">${isEn ? '✨ Start Exploring' : '✨ 开始探索'}</button>
              </div>
            </div>
          </div>
        `;
        card.querySelector('#amys-scene-lang').onclick = () => {
          lang = lang === 'zh' ? 'en' : 'zh';
          const I18N = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
          if (I18N && typeof I18N.setLang === 'function') I18N.setLang(lang);
          render();
        };
        const cgBtn = card.querySelector('#amys-scene-replay-cg');
        if (cgBtn) {
          cgBtn.onclick = () => {
            backdrop.style.display = 'none';
            playCg(sceneId, 'opening', {
              force: true,
              getLang: () => lang,
              onDone: () => {
                backdrop.style.display = 'flex';
              }
            });
          };
        }
        card.querySelector('#amys-scene-start').onclick = close;
      }

      render();
    }

    const shouldPlayCg = opts.skipCg !== true
      && Boolean(getCgUrl(sceneId, 'opening'))
      && (!hasSeen(sceneId) || force || opts.playCg === true);
    if (shouldPlayCg) {
      playCg(sceneId, 'opening', {
        force: true,
        getLang: opts.getLang,
        onDone: () => openSceneDialog()
      });
      return true;
    }

    openSceneDialog();
    return true;
  }

  function detectSceneIdFromPath() {
    const path = ((global.location && global.location.pathname) || '').replace(/\/+$/, '');
    const file = path.split('/').pop() || '';
    const id = file.replace(/\.html$/i, '');
    return SCENES[id] ? id : null;
  }

  function autoMountSceneOpening() {
    const sceneId = detectSceneIdFromPath();
    if (!sceneId || hasSeen(sceneId)) return;

    let triggered = false;
    const triggerOnce = () => {
      if (triggered || hasSeen(sceneId)) return;
      triggered = true;
      showSceneOpening(sceneId);
    };

    const ls = document.getElementById('loading-screen');
    if (!ls || ls.classList.contains('hidden')) {
      setTimeout(triggerOnce, 350);
      return;
    }

    const obs = new MutationObserver(() => {
      if (ls.classList.contains('hidden')) {
        obs.disconnect();
        setTimeout(triggerOnce, 220);
      }
    });
    obs.observe(ls, { attributes: true, attributeFilter: ['class', 'style'] });

    const poll = setInterval(() => {
      if (ls.classList.contains('hidden')) {
        clearInterval(poll);
        obs.disconnect();
        setTimeout(triggerOnce, 220);
      }
    }, 500);

    setTimeout(() => {
      clearInterval(poll);
      obs.disconnect();
      triggerOnce();
    }, 6000);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', autoMountSceneOpening);
    } else {
      autoMountSceneOpening();
    }
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.StoryOpenings = {
    ATLAS_SLIDES,
    SCENES,
    CG_CATALOG,
    hasSeen,
    markSeen,
    hasSeenCg,
    markCgSeen,
    getCgUrl,
    registerSceneCg,
    playCg,
    resetAll,
    showAtlasOpening,
    showSceneOpening
  };
})(window);
