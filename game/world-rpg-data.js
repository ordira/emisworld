(function (global) {
  'use strict';

  const WORLD_CLUES = {
    // Celestial Palace (3 clues -> Celestial Gate Guardian)
    clue_cel_1: {
      id: 'clue_cel_1',
      title: '南天门星象秘令',
      titleEn: 'Southern Gate Star Decree',
      source: '云阙接引仙官',
      sourceEn: 'Celestial Gate Envoy',
      text: '九霄天宫的守护结界与北斗星辰相连，需集齐三道天庭密令方可唤醒上清殿前的「穹霄神使」。',
      textEn: 'Three Celestial decrees harmonize the starry ward before Shangqing Hall, awakening the Celestial Gate Guardian.'
    },
    clue_cel_2: {
      id: 'clue_cel_2',
      title: '瑶池云莲药性录',
      titleEn: 'Cloud Lotus Elixir Note',
      source: '炼丹仙童 · 青露',
      sourceEn: 'Alchemy Acolyte · Qinglu',
      text: '云海仙莲盛开于天宫各座白玉浮台之间，采摘炼服可同时恢复 65 点气血与 45 点灵力。',
      textEn: 'Cloud Sea Lotuses bloom across floating jade terraces, restoring 65 HP and 45 MP.'
    },
    clue_cel_3: {
      id: 'clue_cel_3',
      title: '穹霄圣卫六件套传闻',
      titleEn: 'Astral Warden 6-Piece Lore',
      source: '藏宝阁守阁天将',
      sourceEn: 'Vault Archangel',
      text: '击败天界圣殿守卫将掉落天族六件圣器与「天穹圣核」，穿齐 2/4/6 件可触发高额防御与灵力祝福！',
      textEn: 'Defeat Celestial Gate Guardian for the 6-piece Astral Warden relics and Astral Core.'
    },

    // Peach Blossom Valley (5 clues -> Sylvan Elder Guardian)
    clue_thg_1: {
      id: 'clue_thg_1',
      title: '桃林古树花灵密语',
      titleEn: 'Ancient Blossom Whisper',
      source: '护花花仙 · 灼华',
      sourceEn: 'Blossom Fairy · Zhuohua',
      text: '桃花谷四周翠峰栖息着灵猿与狐妖，而溪流与湖面上潜伏着水魅与红莲锦鲤妖；集齐五道情报即可挑战西崖「翠影妖精王」。',
      textEn: 'Ridge apes and foxes prowl the hills while spirits swim the waters. Gather 5 clues to face the Sylvan Guardian!'
    },
    clue_thg_2: {
      id: 'clue_thg_2',
      title: '落英灵露采撷术',
      titleEn: 'Peach Dew Foraging Guide',
      source: '采药渔翁 · 柳青',
      sourceEn: 'Valley Angler · Liuqing',
      text: '沿岸与山脚盛放的桃花灵露草按 F 即可采摘，配合青冥草药可稳步克制精灵圣卫的藤蔓汲取。',
      textEn: 'Press F near Peach Dew Herbs along banks and slopes to counter Sylvan Regeneration.'
    },
    clue_thg_3: {
      id: 'clue_thg_3',
      title: '翠林圣灵极速传承',
      titleEn: 'Sylvan Spirit Speed Lore',
      source: '盲眼琴师 · 听澜',
      sourceEn: 'Blind Guqin Master · Tinglan',
      text: '精灵族 6 件套主打极高移动与行动速度加成，收集古林灵核还能在装备工坊直接锻造缺失部位。',
      textEn: 'Sylvan Spirit 6pc relics grant unmatched speed; use Sylvan Cores to forge missing pieces.'
    },
    clue_thg_4: {
      id: 'clue_thg_4',
      title: '山草水草可持续采育录',
      titleEn: 'Hill & Creek Sustainable Herb Guide',
      source: '百草药童 · 青芽',
      sourceEn: 'Herb Apprentice · Qingya',
      text: '采摘桃花谷山地与溪畔草药时，只剪成熟花叶、留根护土方能岁岁萌发；配合安抚生灵还能激发生效 +20% 的万物共情药疗。',
      textEn: 'Clip mature stems and leave roots intact across Peach Valley slopes and creeks; pairing empathy unlocks +20% herbal healing.'
    },
    clue_thg_5: {
      id: 'clue_thg_5',
      title: '万物共情生灵心语录',
      titleEn: 'Spirit Whisper & Empathy Codex',
      source: '白狐灵使 · 霜华',
      sourceEn: 'White Fox Envoy · Shuanghua',
      text: '桃花谷的焦躁山猿、花狐与溪鲤背后皆藏不安与求援；静心读懂信号并温柔安抚，即可化解对抗并提前唤醒试炼感悟。',
      textEn: 'Restless valley apes, foxes, and koi hide fear beneath their warnings; reading their signals gently resolves conflict peacefully.'
    },

    // Dragon Masters World (3 clues -> Grand Dragon Overlord)
    clue_drg_1: {
      id: 'clue_drg_1',
      title: '驯龙原野巡游令',
      titleEn: 'Dragon Plains Patrol Log',
      source: '驯龙首席教官 · 炎翼',
      sourceEn: 'Chief Trainer · Ignis',
      text: '原野幼龙与棘翼龙常在城堡四周的平坦草地上游荡；集齐三份训龙密报后，东方圣坛将现身「驯龙大统领 · 苍穹古龙」。',
      textEn: 'Drakes patrol the flat meadows surrounding the castle. Collect 3 clues to awaken the Grand Dragon Overlord!'
    },
    clue_drg_2: {
      id: 'clue_drg_2',
      title: '龙息炽草牧场图',
      titleEn: 'Dragonbreath Pasture Map',
      source: '龙舍饲养官 · 艾琳',
      sourceEn: 'Hatchery Keeper · Erin',
      text: '龙息炽草吸收了龙脉地热，每株可回 80 气血与 35 灵力，是迎战古龙群的必备草药。',
      textEn: 'Dragonbreath Grass restores 80 HP and 35 MP—essential before challenging the Overlord.'
    },
    clue_drg_3: {
      id: 'clue_drg_3',
      title: '苍岚龙裔六神装秘辛',
      titleEn: 'Rift Wyrm 6-Piece Secret',
      source: '龙纹古卷学者',
      sourceEn: 'Dragon Rune Scholar',
      text: '苍穹古龙同样属于龙族霸主，挑战胜利即可补齐龙族六件神装，与风之河谷龙核无缝互通锻造。',
      textEn: 'Grand Dragon Overlord drops the same 6-piece Dragon Clan set & Rift Wyrm Cores.'
    },

    // Mars World (3 clues -> Abyssal Magma Overlord)
    clue_mrs_1: {
      id: 'clue_mrs_1',
      title: '红岩山脉炎魔警报',
      titleEn: 'Red Ridge Magma Alert',
      source: '火星勘探队长 · 诺亚',
      sourceEn: 'Rover Captain · Noah',
      text: '火星铁蝎与熔岩傀儡盘踞于基地外围的红岩群山之上；集齐三份科研情报后，金字塔后方裂隙的「地心炽焰魔君」将苏醒。',
      textEn: 'Crawlers and golems guard Mars outer mountain ridges. Collect 3 clues to awaken the Abyssal Magma Overlord!'
    },
    clue_mrs_2: {
      id: 'clue_mrs_2',
      title: '炎晶花采掘档案',
      titleEn: 'Magma Bloom Survey',
      source: '生态舱植物学家 · 莉娜',
      sourceEn: 'Bio-Dome Botanist · Lina',
      text: '火星炎晶花耐受极端高温，服用单株即可瞬间恢复 95 气血与 50 灵力。',
      textEn: 'Heat-forged Magma Blooms restore 95 HP and 50 MP in a single use.'
    },
    clue_mrs_3: {
      id: 'clue_mrs_3',
      title: '地心熔岩最强攻势谱',
      titleEn: 'Magma Core Attack Codex',
      source: '裂隙矿脉观测员',
      sourceEn: 'Rift Vein Observer',
      text: '炽焰族 6 件套拥有全游戏最高的攻击力增幅，使用火之精魄与炽焰族晶石炼化可大幅拔高爆发。',
      textEn: 'Pyro Magma Core 6pc set delivers the highest raw ATK bonus among all four clans.'
    },

    // Oriental Cyberpunk World (4 Tolito + Hongyadong Stations -> Hinton Vault -> Unit Zero Ambush)
    clue_cyb_1: {
      id: 'clue_cyb_1',
      title: '觉醒少年社：封禁书库中的 HH 线索',
      titleEn: 'Awaken Youth Club: Banned Library HH Trace',
      source: '觉醒少年社',
      sourceEn: 'Awaken Youth Club',
      text: '两位觉醒少年从被封禁的电子图书馆残留文献里发现了神秘代号「HH」，并决定加入{hero}小队在赛博世界一路同行并肩战斗！下一步请乘电梯登上 38m 空中花园寻找隐士玄微子。',
      textEn: 'From a banned digital archive, the two youth found the clue "HH" and joined {hero}’s party! Ride the elevator to the 38m Sky Garden to meet Hermit Xuanweizi.'
    },
    clue_cyb_2: {
      id: 'clue_cyb_2',
      title: '玄微子：箱式呼吸法与洪崖洞时空通道',
      titleEn: 'Xuanweizi: Box Breathing & Sky Garden Hongyadong Portal',
      source: '空中花园隐士 · 玄微子',
      sourceEn: 'Sky Garden Hermit · Xuanweizi',
      text: '习得 4-4-4-4 静心箱式呼吸法（每日练习 2 分钟，当日全战斗灵力上限 +30% 并强化精神控制）！玄微子揭示：洪崖洞桥洞下的老木匠「墨匠」手握 HH 的钥匙，通往洪崖洞的时空通道已在玄微子身旁的空中花园空地上显现。',
      textEn: 'Learned 4-4-4-4 Box Breathing (2 min/day = +30% Max MP & +50% Mind Control in battle)! Xuanweizi points to Tinker Mo under Hongyadong Bridge; the Hongyadong Time Portal has opened right beside him in the Sky Garden clearing.'
    },
    clue_cyb_3: {
      id: 'clue_cyb_3',
      title: '墨匠：榫卯抗震哲学与古铜钥匙',
      titleEn: 'Master Mo: Flexible Joinery & Brass Key',
      source: '洪崖洞桥洞工匠 · 墨匠',
      sourceEn: 'Bridge-Arch Tinker · Master Mo',
      text: '木榫卯与日本抗震建筑允许结构拥有柔性缓冲空间（flexible, sustainable, persistent），因此远胜僵硬的钢筋水泥。带着墨匠托付的「古铜钥匙」重返托利托赛博城吧！',
      textEn: 'Like Japanese seismic dampers, wooden mortise-and-tenon flexes to endure centuries. Return to Tolito Cyber City carrying Master Mo’s Brass Key!'
    },

    clue_cel_4: {
      id: 'clue_cel_4',
      title: '玉台澄明心灯印',
      titleEn: 'Jade Terrace Mind-Lamp Seal',
      source: '玉台禅修仙师 · 澄心',
      sourceEn: 'Jade Terrace Meditator · Chengxin',
      text: '定力与慈悲并举，集齐四道天宫情报后，上清殿前的「穹霄神使」将正式现身授印。',
      textEn: 'Lucid focus and compassion unite—gather all 4 Celestial clues to awaken the Celestial Gate Guardian.'
    },
    clue_drg_4: {
      id: 'clue_drg_4',
      title: '木笛御空合鸣律',
      titleEn: 'Dragon-Flute Aerial Harmony',
      source: '龙笛学者 · 罗兰',
      sourceEn: 'Dragon-Flute Scholar · Roland',
      text: '木笛节拍与热气流共鸣之时，集齐四道驯龙情报即可在东方圣坛迎战「驯龙大统领 · 苍穹古龙」。',
      textEn: 'When flute rhythm meets thermal lift, gather all 4 Dragon clues to challenge the Grand Dragon Overlord.'
    },
    clue_mrs_4: {
      id: 'clue_mrs_4',
      title: '火星光体水晶密钥',
      titleEn: 'Martian Light-City Crystal Key',
      source: '火星光体长老 · 星澜',
      sourceEn: 'Martian Light Elder · Xinglan',
      text: '以灵视穿透红岩表象并与水晶共振，集齐四道火星情报即可唤醒「地心炽焰魔君」。',
      textEn: 'See past red dust into crystal resonance—gather all 4 Mars clues to awaken the Abyssal Magma Overlord.'
    },
    clue_cyb_4: {
      id: 'clue_cyb_4',
      title: '大学街机器人店掌柜：祖传密盒与前 U of T 地宫图',
      titleEn: 'University Ave Robot-Shop Owner: Locked Box & Map',
      source: '大学街机器人店掌柜 · 阿哲',
      sourceEn: 'University Ave Robot-Shop Owner · Ah-Zhe',
      text: '40 年前人类取消了所有大学，U of T 只剩下一条大学街街名。用墨匠的钥匙打开人类店主阿哲的机器人专家祖父留下的密盒，即可找到前 U of T 地下图书馆里的 Harry Hinton AI 全息影像！',
      textEn: 'Universities were replaced by AI 40 years ago—U of T survives only as University Avenue. Unlock human shop-owner Ah-Zhe’s Grandfather Box with Mo’s Key to find the Former U of T Underground Library!'
    },

    // Van Gogh Starry Town (4 clues -> Starlight Muse)
    clue_vg_1: {
      id: 'clue_vg_1',
      title: '星夜厚涂笔触手记',
      titleEn: 'Impasto Starry Brush Note',
      source: '星空守夜画师 · 文森特之影',
      sourceEn: 'Starry Night Painter · Vincent’s Shadow',
      text: '旋转的冷暖笔触记录着真实的心跳；集齐四道星夜情报后，「星月画灵」将在东侧时空隧道正前方现身。',
      textEn: 'Swirling warm-cool brushstrokes carry living emotion; gather all 4 clues to summon the Starlight Muse before the Time Portal.'
    },
    clue_vg_2: {
      id: 'clue_vg_2',
      title: '麦田光影三分构图录',
      titleEn: 'Sunlit Shadow & Thirds Note',
      source: '麦田拾穗少女 · 克拉拉',
      sourceEn: 'Wheatfield Gleaner · Clara',
      text: '阳光下的阴影泛着天蓝冷光，三分构图与勤劳日常共同构成生动的画境。',
      textEn: 'Sunlit shadows hold cool sky blues, while Rule-of-Thirds framing honors everyday dignity.'
    },
    clue_vg_3: {
      id: 'clue_vg_3',
      title: '蓝橙互补调色比例谱',
      titleEn: 'Complementary Color Ratio',
      source: '阿尔勒调色师 · 露西',
      sourceEn: 'Arles Colorist · Lucie',
      text: '蓝与橙互补点亮夜空咖啡座，画布上允许混色出错的勇气往往催生新灵感。',
      textEn: 'Blue and orange ignite beside each other, and happy color accidents spark fresh inspiration.'
    },
    clue_vg_4: {
      id: 'clue_vg_4',
      title: '手写星光书信密语',
      titleEn: 'Handwritten Starlight Letter',
      source: '星空邮差 · 约瑟夫',
      sourceEn: 'Starry Postman · Joseph',
      text: '一封真诚的手写信胜过千篇一律的模板；胜过「星月画灵」即可开启通往《清明上河图》的时空隧道。',
      textEn: 'One heartfelt handwritten letter outshines canned templates; clear the Starlight Muse to open the Qingming portal.'
    },

    // Qingming Ink Scroll (4 clues -> Azure Kirin)
    clue_qm_1: {
      id: 'clue_qm_1',
      title: '二十四节气晨昏录',
      titleEn: 'Solar-Term Dawn-Dusk Note',
      source: '虹桥茶博士 · 陆羽传人',
      sourceEn: 'Rainbow Bridge Tea Master',
      text: '晨钟启城、暮鼓歇市，顺应四时节律方能守住清醒定力；集齐四道汴京情报即可唤醒「汴水青麟」。',
      textEn: 'Work with dawn and rest at dusk—gather all 4 Qingming clues to summon the Azure Kirin before the Time Portal.'
    },
    clue_qm_2: {
      id: 'clue_qm_2',
      title: '汴河拱桥榫卯力学志',
      titleEn: 'Rainbow Bridge Arch Mechanics',
      source: '汴河老船工 · 周伯',
      sourceEn: 'Old Bianhe Boatman · Zhou',
      text: '不用铁钉的木拱虹桥靠几何分散压力，顺水行舟与齐心协作让船队安然渡桥。',
      textEn: 'Interlocking timber arches distribute loads naturally, while teamwork guides barges safely beneath.'
    },
    clue_qm_3: {
      id: 'clue_qm_3',
      title: '散点透视长卷观察记',
      titleEn: 'Multipoint Scroll Observation',
      source: '丹青画院学士 · 张择端弟子',
      sourceEn: 'Song Academy Painter',
      text: '步移景异的散点透视记录下八百多人的真实烟火，细节源自耐心观察而非复制。',
      textEn: 'Multipoint perspective captures 800+ living figures through patient observation of real life.'
    },
    clue_qm_4: {
      id: 'clue_qm_4',
      title: '宋韵药铺平衡治未病',
      titleEn: 'Apothecary Balance & Prevention',
      source: '宋韵药铺掌柜 · 苏禾',
      sourceEn: 'Bianhe Apothecary · Su He',
      text: '君臣佐使称量分明、规律作息治未病；击败「汴水青麟」将同时开启赛博世界与专属创客隧道！',
      textEn: 'Balanced measure and steady rest prevent illness; clearing the Azure Kirin opens both the Cyber and Maker portals!'
    },

    // Egypt Giza Pyramids (4 clues -> Spirit Gate Guardian)
    clue_egy_1: {
      id: 'clue_egy_1',
      title: '沙海麦田圈昼夜周期表',
      titleEn: '24-Minute Sand Cycle Chart',
      source: '金字塔考古导师 · 阿米娜',
      sourceEn: 'Giza Archaeologist · Amina',
      text: '沙圈显影 12 分钟、掩埋 12 分钟；集齐四道吉萨情报即可在黄金分割沙坛迎战「高维星门守护者」。',
      textEn: 'Sand patterns appear for 12m and bury for 12m; gather all 4 Giza clues to awaken the Spirit Gate Guardian.'
    },
    clue_egy_2: {
      id: 'clue_egy_2',
      title: '正午日影相似比星历',
      titleEn: 'Noon Shadow Ratio Almanac',
      source: '星历观测官 · 霍鲁斯',
      sourceEn: 'Star-Calendar Astronomer · Horus',
      text: '利用木棍与金字塔日影相似比即可测高，守时等待特定星象交汇方可开启星门。',
      textEn: 'Similar shadow triangles reveal pyramid height, while patient timing aligns the celestial gate.'
    },
    clue_egy_3: {
      id: 'clue_egy_3',
      title: '黄金分割 0.618 密契',
      titleEn: 'Golden Ratio 0.618 Key',
      source: '黄金分割石匠 · 卡夫拉',
      sourceEn: 'Golden-Ratio Mason · Khafra',
      text: '沿着轴线定位 0.618 黄金分割焦点，斐波那契螺旋在自然与几何间搭起桥梁。',
      textEn: 'Pinpoint 0.618 along the plaza axis where Fibonacci geometry links nature and stone.'
    },
    clue_egy_4: {
      id: 'clue_egy_4',
      title: '沙海摩斯 LIGHT 密电',
      titleEn: 'Desert Morse LIGHT Passphrase',
      source: '沙海摩斯译码师 · 妮菲',
      sourceEn: 'Desert Morse Decoder · Nefert',
      text: '短点长划译出清醒之光「LIGHT」，战胜星门守护者后即可觉醒高维灵视前往火星！',
      textEn: 'Dots and dashes spell "LIGHT"—defeat the Spirit Gate Guardian to awaken Spirit Sight for Mars!'
    },

    // Rainbow Crystal World (4 clues -> Prism Illusion Weaver)
    clue_rc_1: {
      id: 'clue_rc_1',
      title: '海底轮十分钟行动石印',
      titleEn: 'Root 10-Min Action Seal',
      source: '赤曜晶柱守卫 · 磐石',
      sourceEn: 'Root Crystal Warden · Panshi',
      text: '把大难题拆成 10 分钟第一步、每日稳开一脉轮；集齐四道水晶情报即可迎战「千面棱镜幻魔」。',
      textEn: 'Start with a 10-min step and unlock 1 chakra per day; gather all 4 Crystal clues to face the Prism Weaver.'
    },
    clue_rc_2: {
      id: 'clue_rc_2',
      title: '翠心共鸣与喉轮真言录',
      titleEn: 'Heart & Throat Resonance Note',
      source: '翠心共鸣师 · 岚音',
      sourceEn: 'Heart Resonance Guide · Lanyin',
      text: '接纳自己的不完美，并用真诚思考过的语言表达观点，如同七色光合成纯净白光。',
      textEn: 'Embrace imperfection and speak your thoughtful truth—seven hues uniting into radiant white light.'
    },
    clue_rc_3: {
      id: 'clue_rc_3',
      title: '眉心反多巴胺专注结界',
      titleEn: 'Anti-Dopamine Flow Shield',
      source: '眉心专注导师 · 静玄',
      sourceEn: 'Third-Eye Focus Mentor · Jingxuan',
      text: '识破红点与无限连播算法钩子，用 25+5 分钟番茄心流守护大脑深度专注。',
      textEn: 'See past autoplay hooks and guard deep focus with 25+5 Pomodoro flow blocks.'
    },
    clue_rc_4: {
      id: 'clue_rc_4',
      title: '六棱晶柱七轮合一印',
      titleEn: 'Hexagonal Sevenfold Crown Seal',
      source: '顶轮引路星使 · 琉璃',
      sourceEn: 'Crown Star Envoy · Liuli',
      text: '七轮贯通、身心平衡之后，击败时空隧道前的「千面棱镜幻魔」即可踏上九霄虹阶！',
      textEn: 'All seven chakras aligned—clear the Prism Illusion Weaver before the Time Portal to ascend to Heaven!'
    }
  };

  const WORLD_CONFIGS = {
    'celestial-palace': {
      mapId: 'celestial-palace',
      pageFile: 'celestial-palace.html',
      title: '九霄天宫',
      titleEn: 'Celestial Palace',
      accentColor: '#78d8ff',
      spawnPos: { x: 0, z: 30 },
      clueIds: ['clue_cel_1', 'clue_cel_2', 'clue_cel_3', 'clue_cel_4'],
      nextPortalFile: null,
      nextPortalZh: null,
      nextPortalEn: null,
      merchant: {
        x: -7,
        z: 45,
        name: '云霄天宫仙商',
        nameEn: 'Celestial Purveyor',
        roofColor: 0x3b6fa8,
        accentColor: 0xffd875
      },
      boss: {
        instanceId: 'boss_celestial_guardian',
        requiresClues: true,
        requiresAllNpcs: true,
        beastId: 'celestial_guardian',
        x: 0,
        z: -14,
        patrolRadius: 2.8,
        speed: 0.42,
        aggroRadius: 10.5,
        locationHint: '九霄中轴上清主殿白玉广场前',
        locationHintEn: 'Before the central Shangqing Hall jade plaza'
      },
      npcs: [
        {
          id: 'npc_cel_envoy',
          name: '云阙接引仙官',
          nameEn: 'Celestial Gate Envoy',
          role: '南天门值守',
          roleEn: 'Gate Steward',
          x: 7,
          z: 45,
          locationHint: '南天门白玉接引广场东侧',
          locationHintEn: 'On the eastern side of South Heaven Gate jade terrace',
          coatColor: 0x4580c2,
          hatColor: 0xfff0b8,
          question: '如何才能唤醒盘踞九霄上清殿前的「天界圣殿守卫」？',
          questionEn: 'How do you awaken the Celestial Gate Guardian before Shangqing Hall?',
          options: [
            { text: '集齐天宫 3 位仙官的情报密令', textEn: 'Gather all 3 Celestial NPC intelligence clues' },
            { text: '直接跳入云海', textEn: 'Jump directly into the clouds' },
            { text: '原地等待一小时', textEn: 'Wait idle for an hour' }
          ],
          correctIndex: 0,
          explain: '答对了！集齐 3 道天庭密令后，天界圣殿守卫便会现身迎战！',
          explainEn: 'Correct! Collect all 3 Celestial clues to awaken the Gate Guardian!',
          stages: [
            {
              title: '第 1 阶 · 观察星象',
              titleEn: 'Stage 1 · Sky Watch',
              q: '抬头看南天门玉台！北斗星一共由几颗主星连成勺子形状？',
              qEn: 'Look up from the jade terrace! How many bright stars form the Big Dipper?',
              options: [
                { text: '7 颗星', textEn: '7 stars' },
                { text: '3 颗星', textEn: '3 stars' },
                { text: '12 颗星', textEn: '12 stars' }
              ],
              correctIndex: 0,
              wrongHints: ['', '3 颗连不成勺子哦，再数数天上的斗柄和斗身！', '12 颗太多啦，想一想“北斗七星”的名字。'],
              wrongHintsEn: ['', '3 stars cannot form a dipper—count the handle and bowl again!', '12 is too many! Think of the famous seven-star dipper.'],
              explain: '没错！北斗七星自古就是旅人辨认方向的好帮手。',
              explainEn: 'Right! The 7 stars of the Big Dipper have guided travelers for ages.',
              reflectionPrompt: '先绕着玉台散步看一看云海，或采一株仙草，再来推演下一步吧！',
              reflectionPromptEn: 'Stroll the cloud terrace or pick a herb to let your thoughts settle!',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 推演星律',
              titleEn: 'Stage 2 · Star Logic',
              q: '如果天宫有 3 座星台，每座需要 2 道星光才能点亮，一共需要几道星光？',
              qEn: 'If 3 star altars each need 2 beams of starlight to glow, how many beams total?',
              options: [
                { text: '6 道星光', textEn: '6 beams' },
                { text: '5 道星光', textEn: '5 beams' },
                { text: '9 道星光', textEn: '9 beams' }
              ],
              correctIndex: 0,
              wrongHints: ['', '3 + 2 是相加哦，每座都要 2 道，试试乘法 3 × 2！', '3 × 3 才是 9 哦，再算一算 3 × 2。'],
              wrongHintsEn: ['', '3 + 2 only adds once—each of the 3 altars needs 2, so multiply 3 × 2!', '3 × 3 is 9; check 3 × 2 again!'],
              explain: '3 × 2 = 6！自己发现算式错误再改正，比抄答案更棒！',
              explainEn: '3 × 2 = 6! Catching and fixing your own math step builds real skill!',
              reflectionPrompt: '闭眼深呼吸三下，想想俯瞰人间时的心情，准备迎接最后一道考验。',
              reflectionPromptEn: 'Take three calm breaths and prepare for the final step.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 心法契约',
              titleEn: 'Stage 3 · Gate Oath',
              q: '如何才能唤醒盘踞九霄上清殿前的「天界圣殿守卫」？',
              qEn: 'How do you awaken the Celestial Gate Guardian before Shangqing Hall?',
              options: [
                { text: '集齐天宫 3 位仙官的情报密令', textEn: 'Gather all 3 Celestial NPC intelligence clues' },
                { text: '直接跳入云海', textEn: 'Jump directly into the clouds' },
                { text: '原地等待一小时', textEn: 'Wait idle for an hour' }
              ],
              correctIndex: 0,
              wrongHints: ['', '跳进云海只会白白摔疼，守卫看重的是智慧与线索！', '光干等不动脑筋，结界可不会自己打开哦。'],
              wrongHintsEn: ['', 'Jumping into clouds won’t help—the Guardian respects wisdom!', 'Waiting idly won’t unlock the starry ward!'],
              explain: '答对了！集齐 3 道天庭密令后，天界圣殿守卫便会现身迎战！',
              explainEn: 'Correct! Collect all 3 Celestial clues to awaken the Gate Guardian!',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 70, xp: 95, items: { herb_cloud_lotus: 1, essence_metal: 1 }, clue: WORLD_CLUES.clue_cel_1 }
        },
        {
          id: 'npc_cel_alchemy',
          name: '炼丹仙童 · 青露',
          nameEn: 'Alchemy Acolyte · Qinglu',
          role: '瑶池采药师',
          roleEn: 'Elixir Acolyte',
          x: -12,
          z: 13.5,
          locationHint: '上清殿前白玉广场西侧（瑶池炼丹浮台阶前）',
          locationHintEn: 'Western Shangqing Hall front jade plaza',
          coatColor: 0x55b8a8,
          hatColor: 0xffe484,
          question: '九霄浮台上生长的「云海仙莲」服用后有何奇效？',
          questionEn: 'What does foraging and using a Cloud Sea Lotus restore?',
          options: [
            { text: '恢复 65 气血与 45 灵力', textEn: 'Restores 65 HP and 45 MP' },
            { text: '只能增加 5 点金币', textEn: 'Only grants 5 Gold' },
            { text: '会减少 20 气血', textEn: 'Drains 20 HP' }
          ],
          correctIndex: 0,
          explain: '没错！云海仙莲是天界必备的双补仙草。',
          explainEn: 'Yes! Cloud Sea Lotus restores both HP (65) and MP (45).',
          stages: [
            {
              title: '第 1 阶 · 认草采露',
              titleEn: 'Stage 1 · Spot the Lotus',
              q: '九霄天宫的浮台边生长着发光仙草，按键盘哪个键可以快速采摘附近的草药？',
              qEn: 'Glowing lotuses grow on the jade terraces—which key harvests nearby herbs?',
              options: [
                { text: '按 F 键（或直接点击草药）', textEn: 'Press F (or click the herb)' },
                { text: '不停狂按空格跳下浮台', textEn: 'Jump off the terrace' },
                { text: '把电脑关机', textEn: 'Turn off the computer' }
              ],
              correctIndex: 0,
              wrongHints: ['', '跳下浮台可采不到莲花哦，试试互动按键！', '哈哈，关机就真的看不见仙草啦！'],
              wrongHintsEn: ['', 'Jumping off won’t pick the lotus—try the interact key!', 'Haha, shutting down won’t pick any herbs!'],
              explain: '太棒了！走近发光草药按 F 或用鼠标点击，就能放进背包。',
              explainEn: 'Awesome! Walk near any glowing herb and press F or click it.',
              reflectionPrompt: '去旁边的白玉台采一株仙草试试手，青露立刻教你下一招！',
              reflectionPromptEn: 'Try foraging one glowing herb nearby to unlock the next lesson!',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 炼丹配比',
              titleEn: 'Stage 2 · Elixir Math',
              q: '假如一株云海仙莲能回 45 灵力，连续使用 2 株一共能恢复多少灵力？',
              qEn: 'If 1 Cloud Sea Lotus restores 45 MP, how much MP do 2 lotuses restore?',
              options: [
                { text: '90 点灵力', textEn: '90 MP' },
                { text: '75 点灵力', textEn: '75 MP' },
                { text: '47 点灵力', textEn: '47 MP' }
              ],
              correctIndex: 0,
              wrongHints: ['', '45 + 45 再仔细加一次：40+40=80，5+5=10！', '45 + 2 才是 47 哦，这里是 2 株仙莲。'],
              wrongHintsEn: ['', 'Add 45 + 45 carefully: 40+40=80 and 5+5=10!', '45 + 2 is 47, but we used 2 whole lotuses!'],
              explain: '90 点灵力！懂得算清补给数量，上场战斗就不会手忙脚乱啦。',
              explainEn: '90 MP! Knowing your recovery numbers keeps you calm in battle.',
              reflectionPrompt: '稍作停歇，想想平时学习时是不是也像炼丹一样不能心急。',
              reflectionPromptEn: 'Pause a moment—good alchemy, like good learning, never rushes.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 药性归心',
              titleEn: 'Stage 3 · Lotus Wisdom',
              q: '九霄浮台上生长的「云海仙莲」服用后有何奇效？',
              qEn: 'What does foraging and using a Cloud Sea Lotus restore?',
              options: [
                { text: '恢复 65 气血与 45 灵力', textEn: 'Restores 65 HP and 45 MP' },
                { text: '只能增加 5 点金币', textEn: 'Only grants 5 Gold' },
                { text: '会减少 20 气血', textEn: 'Drains 20 HP' }
              ],
              correctIndex: 0,
              wrongHints: ['', '仙莲是救命草药，不是钱袋子哦。', '温柔的仙莲只会治疗同伴，不会伤人。'],
              wrongHintsEn: ['', 'Lotuses heal adventurers—they aren’t coins!', 'Healing herbs restore health, never drain it!'],
              explain: '没错！云海仙莲是天界必备的双补仙草。',
              explainEn: 'Yes! Cloud Sea Lotus restores both HP (65) and MP (45).',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 70, xp: 95, items: { herb_cloud_lotus: 1, essence_water: 1 }, clue: WORLD_CLUES.clue_cel_2 }
        },
        {
          id: 'npc_cel_vault',
          name: '藏宝阁守阁天将',
          nameEn: 'Vault Archangel',
          role: '天族神装监守',
          roleEn: 'Relic Warden',
          x: 12,
          z: 13.5,
          locationHint: '上清殿前白玉广场东侧（藏宝阁廊阶前）',
          locationHintEn: 'Eastern Shangqing Hall front jade plaza',
          coatColor: 0x7c62b8,
          hatColor: 0xffd56b,
          question: '「天族 · 穹霄圣卫套装」一共需要集齐多少件激活全部三档套装加成？',
          questionEn: 'How many pieces complete the full 3-tier Celestial Astral Warden Set?',
          options: [
            { text: '6 件套（2 / 4 / 6 件阶梯加成）', textEn: '6 Pieces (2 / 4 / 6pc Tier Bonuses)' },
            { text: '只需要 1 件', textEn: 'Only 1 piece' },
            { text: '12 件套', textEn: '12 pieces' }
          ],
          correctIndex: 0,
          explain: '正确！武器、上衣、裤装、靴子、飞行器与配件共 6 件激活全部神威！',
          explainEn: 'Right! All 6 gear slots form the complete Celestial 6-piece set!',
          stages: [
            {
              title: '第 1 阶 · 装备部位',
              titleEn: 'Stage 1 · Gear Slots',
              q: '想在「装备试衣间」里穿齐整套战甲，角色身上共有武器、上衣、裤装、靴子、飞行器和配件几个部位？',
              qEn: 'Weapon, Top, Pants, Boots, Flyer, and Accessory—how many gear slots is that in total?',
              options: [
                { text: '6 个部位', textEn: '6 slots' },
                { text: '2 个部位', textEn: '2 slots' },
                { text: '10 个部位', textEn: '10 slots' }
              ],
              correctIndex: 0,
              wrongHints: ['', '手指头数一数：武器、上衣、裤装、靴子、飞行器、配件！', '没有 10 个那么多，再细数一遍这六样。'],
              wrongHintsEn: ['', 'Count them on your fingers: weapon, top, pants, boots, flyer, accessory!', 'Not 10—count those six slots again!'],
              explain: '6 个部位！记清楚装备栏结构，搭配套装就更轻松了。',
              explainEn: '6 slots! Knowing your wardrobe makes building sets easy.',
              reflectionPrompt: '在云海之间逛逛或采一株仙草，静下心来思考套装共鸣的秘密。',
              reflectionPromptEn: 'Stroll the cloud deck or gather a herb before the next check.',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 守望人间',
              titleEn: 'Stage 2 · Why Return?',
              q: '站在九霄俯瞰 2076 年地球的雾霾，{hero}为什么不留在天宫享福，反而要重返人间？',
              qEn: 'Seeing Earth covered in neon haze below, why does {hero} choose to return instead of staying in paradise?',
              options: [
                { text: '因为真正的勇气是回去陪伴和唤醒同伴', textEn: 'True courage means returning to awaken & help friends' },
                { text: '因为天宫没有零食卖', textEn: 'Because the palace has no snacks' },
                { text: '因为{pronZh}迷路了', textEn: 'Because {pronEn} got lost' }
              ],
              correctIndex: 0,
              wrongHints: ['', '哈哈，天宫集市可热闹了，{hero}心里惦记的是人类朋友。', '{hero}可没迷路，{pronZh}是主动接过心灯下界的！'],
              wrongHintsEn: ['', 'Haha, snacks aren’t why—{pronEn} cares about the people back on Earth!', '{PronEn} isn’t lost—{pronEn} carries the heart-lamp home by choice!'],
              explain: '说得好！学到的本领越强，越要带着温暖去帮助身边的人。',
              explainEn: 'Well said! Real strength means sharing warmth with others.',
              reflectionPrompt: '收好这份担当与仁心，准备接下藏宝阁的最后考验。',
              reflectionPromptEn: 'Hold onto that kindness—the final Vault test awaits.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 40 }
            },
            {
              title: '第 3 阶 · 圣卫之印',
              titleEn: 'Stage 3 · Astral Seal',
              q: '「天族 · 穹霄圣卫套装」一共需要集齐多少件激活全部三档套装加成？',
              qEn: 'How many pieces complete the full 3-tier Celestial Astral Warden Set?',
              options: [
                { text: '6 件套（2 / 4 / 6 件阶梯加成）', textEn: '6 Pieces (2 / 4 / 6pc Tier Bonuses)' },
                { text: '只需要 1 件', textEn: 'Only 1 piece' },
                { text: '12 件套', textEn: '12 pieces' }
              ],
              correctIndex: 0,
              wrongHints: ['', '1 件可激活不了 2/4/6 阶梯共鸣哦。', '12 件太多啦，正好等于刚才数的装备部位数！'],
              wrongHintsEn: ['', '1 piece can’t trigger 2/4/6 set tiers!', 'Not 12—it matches the 6 gear slots you just counted!'],
              explain: '正确！武器、上衣、裤装、靴子、飞行器与配件共 6 件激活全部神威！',
              explainEn: 'Right! All 6 gear slots form the complete Celestial 6-piece set!',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 80, xp: 110, items: { crystal_celestial: 1 }, clue: WORLD_CLUES.clue_cel_3 }
        },
        {
          id: 'npc_cel_meditator',
          name: '玉台禅修仙师 · 澄心',
          nameEn: 'Jade Terrace Meditator · Chengxin',
          role: '九霄静观导师',
          roleEn: 'Celestial Mindfulness Mentor',
          x: -7,
          z: 51,
          robeColor: 0x90e0ef,
          accentColor: 0xffe49c,
          greeting: '浮云千变，唯心澄明不动。你可愿在玉台上静坐片刻，观照万物呼吸？',
          greetingEn: 'Clouds shift endlessly, yet a lucid mind stays calm. Ready for a serene trial on the Jade Terrace?',
          stages: [
            {
              title: '第 1 阶 · 呼吸节律',
              titleEn: 'Stage 1 · Breath Cadence',
              q: '“4-7-8”深呼吸冥想法中，吸气 4 秒、屏息 7 秒、呼气 8 秒，完成 1 轮共需要多少秒？',
              qEn: 'In 4-7-8 breathing (4s inhale, 7s hold, 8s exhale), how many seconds is 1 full cycle?',
              options: [
                { text: '19 秒', textEn: '19 seconds' },
                { text: '15 秒', textEn: '15 seconds' },
                { text: '24 秒', textEn: '24 seconds' }
              ],
              correctIndex: 0,
              wrongHints: ['', '把 4 + 7 + 8 再仔细加一遍哦。', '24 秒多算了 5 秒呢！'],
              wrongHintsEn: ['', 'Add 4 + 7 + 8 carefully.', '24 seconds is 5 seconds too many!'],
              explain: '4 + 7 + 8 = 19 秒！三轮不过一分钟，就能帮大脑迅速恢复平静。',
              explainEn: '4 + 7 + 8 = 19 seconds! Just 3 cycles take under a minute to calm the mind.',
              reflectionPrompt: '闭眼做三次深呼吸，再去采几朵云海仙莲沉淀心绪吧。',
              reflectionPromptEn: 'Take 3 calm breaths or gather a few herbs before returning.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 静心抗扰',
              titleEn: 'Stage 2 · Calm Focus',
              q: '面对弹窗广告与碎片消息的轰炸，哪一种习惯最能守住九霄天庭的“澄明定力”？',
              qEn: 'When bombarded by pop-ups and noisy feeds, which habit best protects lucid focus?',
              options: [
                { text: '设定 25 分钟无干扰专注时段，结束后再统一查看', textEn: 'Use a 25-minute distraction-free focus block, then check later' },
                { text: '一边写题一边每 30 秒切屏看一次消息', textEn: 'Switch tabs every 30 seconds while studying' },
                { text: '把音量开到最大用噪音盖过焦虑', textEn: 'Blast loud audio to drown out stress' }
              ],
              correctIndex: 0,
              wrongHints: ['', '频繁切屏会让注意力碎片化哦。', '更多噪音只会让大脑更疲惫。'],
              wrongHintsEn: ['', 'Frequent tab-switching fragments your focus!', 'Extra noise only tires the mind further.'],
              explain: '分段专注、集中处理信息，是守护清醒思考的最好结界。',
              explainEn: 'Dedicated focus blocks protect deep thinking from digital noise.',
              reflectionPrompt: '带着这份定力，去完成最后一轮禅修悟道吧。',
              reflectionPromptEn: 'Carry this calm clarity into the final reflection stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 入世担当',
              titleEn: 'Stage 3 · Compassionate Return',
              q: '{hero}修成澄明冥想后，为何没有永远留在无忧无虑的天庭？',
              qEn: 'After mastering lucid meditation, why does {hero} choose not to stay forever in carefree Heaven?',
              options: [
                { text: '{pronZh}心系仍在赛博雾霾中迷失的人们，愿带回内在之光', textEn: '{PronEn} cares for people lost in cyber haze and returns to share inner light' },
                { text: '因为天庭没有 Wi-Fi', textEn: 'Because Heaven has no Wi-Fi' },
                { text: '因为{pronZh}把行李忘在商店了', textEn: 'Because {pronEn} left luggage at a shop' }
              ],
              correctIndex: 0,
              wrongHints: ['', '哈哈，天庭可不靠 Wi-Fi 传递心灵共鸣！', '不是因为行李，而是源于对他人的同理心。'],
              wrongHintsEn: ['', 'Haha, celestial resonance doesn’t rely on Wi-Fi!', 'It’s compassion, not lost luggage!'],
              explain: '真正的强大不是逃离喧嚣，而是带着清明与慈悲回到人间点亮他人！',
              explainEn: 'True strength is returning with clarity and kindness to uplift others!',
              cooldownMs: 0,
              stageReward: { gold: 40, xp: 60 }
            }
          ],
          rewards: { gold: 80, xp: 110, items: { herb_cloud_lotus: 2 }, clue: WORLD_CLUES.clue_cel_4 }
        }
      ],
      herbs: [
        { id: 'cel_h1', itemId: 'herb_cloud_lotus', x: 5, z: 52 },
        { id: 'cel_h2', itemId: 'herb_cloud_lotus', x: -18, z: 2 },
        { id: 'cel_h3', itemId: 'herb_bell', x: 18, z: -6 },
        { id: 'cel_h4', itemId: 'herb_cloud_lotus', x: -58, z: 17 },
        { id: 'cel_h5', itemId: 'herb_mint', x: 48, z: 17 },
        { id: 'cel_h6', itemId: 'herb_cloud_lotus', x: -55.5, z: -39.5 }
      ],
      beasts: [
        { instanceId: 'cel_guard_shangqing_w', beastId: 'cloud_guard', x: -18.5, z: -8.5, patrolRadius: 1.8, speed: 0.56, aggroRadius: 7.5 },
        { instanceId: 'cel_guard_shangqing_e', beastId: 'cloud_guard', x: 18.5, z: -8.5, patrolRadius: 1.8, speed: 0.56, aggroRadius: 7.5 },
        { instanceId: 'cel_guard_west', beastId: 'cloud_guard', x: -63.5, z: 22.0, patrolRadius: 2.5, speed: 0.54, aggroRadius: 8.0 },
        { instanceId: 'cel_guard_west_rim', beastId: 'cloud_guard', x: -53.0, z: -1.5, patrolRadius: 1.5, speed: 0.52, aggroRadius: 7.5 },
        { instanceId: 'cel_guard_cloudpath', beastId: 'cloud_guard', x: -44.0, z: -21.0, patrolRadius: 2.5, speed: 0.52, aggroRadius: 7.5 },
        { instanceId: 'cel_guard_ling', beastId: 'cloud_guard', x: -54.7, z: -38.4, patrolRadius: 1.0, speed: 0.54, aggroRadius: 7.5 },
        { instanceId: 'cel_crane_shangqing_s', beastId: 'jade_crane', x: -6.5, z: 15.2, patrolRadius: 1.6, speed: 0.62, aggroRadius: 6.5 },
        { instanceId: 'cel_crane_mideast', beastId: 'jade_crane', x: 32.0, z: 6.0, patrolRadius: 2.4, speed: 0.60, aggroRadius: 7.5 },
        { instanceId: 'cel_crane_east', beastId: 'jade_crane', x: 60.0, z: 25.8, patrolRadius: 1.8, speed: 0.62, aggroRadius: 8.0 },
        { instanceId: 'cel_crane_east_rim', beastId: 'jade_crane', x: 73.8, z: 12.0, patrolRadius: 1.8, speed: 0.60, aggroRadius: 7.5 },
        { instanceId: 'cel_crane_alchemy', beastId: 'jade_crane', x: 64.0, z: -56.5, patrolRadius: 1.8, speed: 0.58, aggroRadius: 8.0 },
        { instanceId: 'cel_crane_ling_rim', beastId: 'jade_crane', x: -73.5, z: -57.5, patrolRadius: 1.1, speed: 0.58, aggroRadius: 7.5 }
      ]
    },

    taohuagu: {
      mapId: 'taohuagu',
      pageFile: 'taohuagu.html',
      title: '十里桃花谷',
      titleEn: 'Peach Blossom Valley',
      accentColor: '#ff9ec4',
      spawnPos: { x: 65, z: 44 },
      empathyEncounter: true,
      clueIds: ['clue_thg_1', 'clue_thg_2', 'clue_thg_3', 'clue_thg_4', 'clue_thg_5'],
      nextPortalFile: 'dragon-masters-world.html',
      nextPortalZh: '驯龙大师世界',
      nextPortalEn: 'Dragon Masters World',
      merchant: {
        x: 61,
        z: 44,
        name: '桃花溪灵商',
        nameEn: 'Peach Merchant',
        appearance: 'peach_merchant',
        roofColor: 0xc24878,
        accentColor: 0xffd5e5
      },
      boss: {
        instanceId: 'boss_sylvan_guardian',
        requiresClues: true,
        requiresAllNpcs: true,
        beastId: 'sylvan_guardian',
        x: -44,
        z: 22,
        patrolRadius: 2.6,
        speed: 0.48,
        aggroRadius: 10.0,
        locationHint: '西南桥头望楼北侧石台前',
        locationHintEn: 'On the stone terrace north of the Southwest Bridge Watchtower'
      },
      npcs: [
        {
          id: 'npc_thg_fairy',
          name: '护花花仙 · 灼华',
          nameEn: 'Blossom Fairy · Zhuohua',
          role: '十里桃林使者',
          roleEn: 'Grove Keeper',
          appearance: 'peach_fairy',
          x: 61,
          z: 38,
          locationHint: '桃花居南侧桃林花径旁',
          locationHintEn: 'Along the blossom path just south of Peach Residence',
          coatColor: 0xe66a9e,
          hatColor: 0xffd9e8,
          question: '桃花谷里的常规野怪分别出没在哪些地形？',
          questionEn: 'Where do normal monsters spawn across Peach Blossom Valley?',
          options: [
            { text: '四周山上（猿/狐）与溪湖水里（水魅/锦鲤妖）', textEn: 'Surrounding hills (Apes/Foxes) and rivers/lake waters (Spirits/Koi)' },
            { text: '只在城市马路上', textEn: 'Only on paved highways' },
            { text: '只在太空轨道上', textEn: 'Only in outer space' }
          ],
          correctIndex: 0,
          explain: '没错！山地猎手盘踞周围翠峰，水灵妖魔则游弋于桃溪与湖面。',
          explainEn: 'Yes! Hill beasts roam surrounding peaks while spirits glide across the waters.',
          stages: [
            {
              title: '第 1 阶 · 观察生态',
              titleEn: 'Stage 1 · Spot the Habitat',
              q: '桃林四周既有一座座青山，中间还有蜿蜒的桃花溪。你觉得猴子和小狐狸喜欢待在哪里？',
              qEn: 'Peach Valley has green peaks around a winding stream. Where do apes and foxes naturally roam?',
              options: [
                { text: '山林斜坡与花影林间', textEn: 'Mountain slopes and shaded groves' },
                { text: '深水河底', textEn: 'Deep underwater' },
                { text: '外太空陨石坑', textEn: 'Moon craters' }
              ],
              correctIndex: 0,
              wrongHints: ['', '猿猴和狐狸可不会在水底呼吸呀，再想想！', '这里是十里桃花谷，还没有到太空呢。'],
              wrongHintsEn: ['', 'Apes and foxes don’t breathe underwater—think again!', 'We’re in Peach Blossom Valley, not outer space yet!'],
              explain: '观察得很仔细！不同的生灵都有自己熟悉的家园。',
              explainEn: 'Great observation! Every creature has its own home.',
              reflectionPrompt: '去花溪边采一株灵草，听听风吹桃叶的声音再回来吧！',
              reflectionPromptEn: 'Pick a glowing herb near the blossoms and return!',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 倾听烦忧',
              titleEn: 'Stage 2 · Why So Restless?',
              q: '溪水里的小锦鲤平时很温和，今天却冲撞旅人，最可能的原因是什么？',
              qEn: 'Stream koi are usually gentle—why are they agitated today?',
              options: [
                { text: '感应到远方废水与失衡，心慌害怕', textEn: 'They sense distant water pollution & imbalance' },
                { text: '它们想当赛博机器鱼', textEn: 'They want to become robot fish' },
                { text: '它们讨厌粉色桃花', textEn: 'They hate pink peach petals' }
              ],
              correctIndex: 0,
              wrongHints: ['', '小鱼才不想变成冷冰冰的机器呢！', '桃花谷的小鱼最喜欢桃花瓣了，再想一想真正的原因。'],
              wrongHintsEn: ['', 'River koi don’t want to turn into cold machines!', 'Koi love peach petals—what really troubles their water?'],
              explain: '共情就是先放下指责，试着理解对方为什么害怕或难过。',
              explainEn: 'Empathy starts by asking *why* someone hurts instead of blaming.',
              reflectionPrompt: '轻轻记住这份同理心，准备回答灼华的最后一问。',
              reflectionPromptEn: 'Keep that gentle empathy ready for the final question.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 山水共情',
              titleEn: 'Stage 3 · Valley Map',
              q: '桃花谷里的常规野怪分别出没在哪些地形？',
              qEn: 'Where do normal monsters spawn across Peach Blossom Valley?',
              options: [
                { text: '四周山上（猿/狐）与溪湖水里（水魅/锦鲤妖）', textEn: 'Surrounding hills (Apes/Foxes) and rivers/lake waters (Spirits/Koi)' },
                { text: '只在城市马路上', textEn: 'Only on paved highways' },
                { text: '只在太空轨道上', textEn: 'Only in outer space' }
              ],
              correctIndex: 0,
              wrongHints: ['', '桃花谷里全是青石小路和溪流，没有赛博马路哦。', '桃花谷可是在地球山水间呀！'],
              wrongHintsEn: ['', 'There are no paved highways in Peach Valley!', 'Peach Valley sits among Earth’s peaks and streams!'],
              explain: '没错！山地猎手盘踞周围翠峰，水灵妖魔则游弋于桃溪与湖面。',
              explainEn: 'Yes! Hill beasts roam surrounding peaks while spirits glide across the waters.',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 65, xp: 90, items: { herb_peach_dew: 1, essence_wood: 1 }, clue: WORLD_CLUES.clue_thg_1 }
        },
        {
          id: 'npc_thg_herbalist',
          name: '百草药童 · 青芽',
          nameEn: 'Herb Apprentice · Qingya',
          role: '听溪轩采药童子',
          roleEn: 'Meadow Herbalist',
          appearance: 'herb_apprentice',
          x: 40,
          z: 26,
          locationHint: '听溪轩旁溪畔药圃石阶下',
          locationHintEn: 'Beside Listening Creek Pavilion near the herb terrace',
          coatColor: 0x4eb87d,
          hatColor: 0xffd6e6,
          question: '采摘山地桃花灵露草与水畔药草时，为什么要留下一半花根不连根拔起？',
          questionEn: 'Why leave half the roots untouched when foraging mountain & waterside herbs?',
          options: [
            { text: '让草药来年继续抽芽生长，生灵也有药吃', textEn: 'So herbs regrow every season for both travelers and creatures' },
            { text: '因为篮子装不下', textEn: 'Just because the basket is heavy' },
            { text: '拔起来不好玩', textEn: 'Pulling roots isn’t fun' }
          ],
          correctIndex: 0,
          explain: '说得真棒！懂得给自然留有余地，药露也会回馈更强的疗愈力。',
          explainEn: 'Well said! Caring for the meadow rewards you with stronger healing brews.',
          stages: [
            {
              title: '第 1 阶 · 山草水草',
              titleEn: 'Stage 1 · Hill & Bank Herbs',
              q: '青芽提着小灯笼区分草药：喜欢充足阳光的山地草药，和喜欢水汽的溪边草药比，叶子往往怎么长？',
              qEn: 'Compared to shady creek plants, how do sunny hillside herb leaves often grow?',
              options: [
                { text: '叶片更厚实、绒毛较多以锁住水分', textEn: 'Thicker with fine fuzz to keep moisture in sunny air' },
                { text: '长成塑料小方块', textEn: 'Like little plastic cubes' },
                { text: '会像火箭一样飞上天', textEn: 'Launching into orbit like rockets' }
              ],
              correctIndex: 0,
              wrongHints: ['', '真正的大自然草木不会长出塑料方块哦！', '哈哈，小药草可没有火箭引擎呀。'],
              wrongHintsEn: ['', 'Real meadow herbs never grow plastic cubes!', 'Herbs don’t have rocket engines—look closely at leaves!'],
              explain: '答对了！细心观察叶片细节，就能认出它长在山坡还是溪畔。',
              explainEn: 'Right! Leaf texture reveals whether an herb loves sunlit ridges or misty banks.',
              reflectionPrompt: '去山坡或溪边采一株桃花灵露草，看看它的花瓣颜色再回来！',
              reflectionPromptEn: 'Gather one Peach Dew Herb nearby and inspect its petals!',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 留根护草',
              titleEn: 'Stage 2 · Leave Roots',
              q: '采摘山地桃花灵露草与水畔药草时，为什么要只采成熟枝叶、留下花根？',
              qEn: 'Why harvest mature stems gently and leave the roots in the soil?',
              options: [
                { text: '让草药来年继续抽芽生长，守护山谷生态', textEn: 'So plants regenerate next season and protect the valley' },
                { text: '让草药生病枯萎', textEn: 'To make them wilt faster' },
                { text: '因为土太硬拔不动', textEn: 'Because the soil is made of concrete' }
              ],
              correctIndex: 0,
              wrongHints: ['', '留根是为了让它们活得更健康，不会枯萎呀！', '桃花谷的泥土松软湿润，可不是水泥地呢。'],
              wrongHintsEn: ['', 'Leaving roots keeps herbs alive and thriving!', 'Valley soil is soft loam, not concrete!'],
              explain: '取之有度，大地才会源源不断地赠送礼物！',
              explainEn: 'Harvesting mindfully keeps the meadow bountiful!',
              reflectionPrompt: '记住这份温柔，准备学青芽最后一招共情煎药法。',
              reflectionPromptEn: 'Keep that care in mind for Qingya’s soothing brew secret.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 安神花露',
              titleEn: 'Stage 3 · Soothing Brew',
              q: '遇到焦躁的桃山灵猿或红莲锦鲤妖时，除了直接对战，还能怎么做？',
              qEn: 'Besides fighting restless apes or koi in 3D battle, what gentler path works in Peach Valley?',
              options: [
                { text: '递上桃花灵露草或静心倾听安抚它们，开启「万物共情」疗效加成', textEn: 'Offer Peach Dew Herb or listen empathetically to soothe them (+20% herb heal)' },
                { text: '站在旁边大声吵架', textEn: 'Argue loudly beside them' },
                { text: '把湖水全部抽干', textEn: 'Drain the entire lake' }
              ],
              correctIndex: 0,
              wrongHints: ['', '吵架只会让小生灵更加紧张呢！', '抽干湖水小鱼就没家了，千万不能那样做！'],
              wrongHintsEn: ['', 'Shouting only frightens anxious creatures more!', 'Draining the lake would destroy koi homes!'],
              explain: '太棒了！现在你的草药在战斗里也会因为「万物共情」而提升 20% 疗效！',
              explainEn: 'Awesome! Your Empathy blessing now boosts Herb Healing by +20% in battle!',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 65, xp: 95, items: { herb_peach_dew: 2, essence_wood: 1 }, clue: WORLD_CLUES.clue_thg_4 }
        },
        {
          id: 'npc_thg_angler',
          name: '采药渔翁 · 柳青',
          nameEn: 'Valley Angler · Liuqing',
          role: '石台渡口隐士',
          roleEn: 'Stone Pier Hermit',
          appearance: 'valley_angler',
          x: 31.4,
          z: 9.2,
          locationHint: '石台渡口垂钓岸边',
          locationHintEn: 'At the Stone Ferry Landing beside the creek',
          coatColor: 0x3b8a6b,
          hatColor: 0xe8d08c,
          question: '遇上精灵族大Boss「翠影妖精王」施放生命汲取时，哪种草药最适合补足双状态？',
          questionEn: 'Which Valley herb restores both HP and MP during Sylvan Boss battles?',
          options: [
            { text: '桃花灵露草（恢复 55 气血与 38 灵力）', textEn: 'Peach Dew Herb (55 HP & 38 MP)' },
            { text: '普通木棍', textEn: 'Plain wooden stick' },
            { text: '空矿泉水瓶', textEn: 'Empty bottle' }
          ],
          correctIndex: 0,
          explain: '正是！山坡和溪岸边的桃花灵露草非常充沛。',
          explainEn: 'Correct! Gather Peach Dew Herbs along the hills and banks.',
          stages: [
            {
              title: '第 1 阶 · 静坐听水',
              titleEn: 'Stage 1 · Listen to Water',
              q: '想看清浑浊溪水底下有什么小石头，最好怎么做？',
              qEn: 'How can you see pebbles clearly beneath swirling stream water?',
              options: [
                { text: '先静下心停一停，等泥沙慢慢沉淀', textEn: 'Sit still for a moment and let silt settle' },
                { text: '用大木棍把水搅得更乱', textEn: 'Stir the water harder with a stick' },
                { text: '闭上眼睛大喊大叫', textEn: 'Close your eyes and shout' }
              ],
              correctIndex: 0,
              wrongHints: ['', '越搅动泥沙，水面就越看不清哦！', '闭眼大喊只会把小鱼吓跑呢。'],
              wrongHintsEn: ['', 'Stirring only makes the water cloudier!', 'Shouting will only scare away the fish!'],
              explain: '说得真好！遇到难题心烦时，先停一停、静一静，答案就会浮出来。',
              explainEn: 'Exactly! When a problem feels muddy, pausing helps clarity appear.',
              reflectionPrompt: '到溪边采一株草药、看看水面波光，等心情平稳再聊下一步。',
              reflectionPromptEn: 'Forage a herb along the bank and let your mind settle.',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 算算草药包',
              titleEn: 'Stage 2 · Herb Math',
              q: '1 株桃花灵露草能回 55 气血。如果{hero}受了 100 点伤，至少要准备几株才够回满？',
              qEn: 'One Peach Dew Herb heals 55 HP. If {hero} is missing 100 HP, at least how many does {pronEn} need?',
              options: [
                { text: '2 株（一共可回 110 气血）', textEn: '2 herbs (110 HP total)' },
                { text: '1 株就够 100 啦', textEn: '1 herb is enough for 100' },
                { text: '5 株才够', textEn: '5 herbs' }
              ],
              correctIndex: 0,
              wrongHints: ['', '1 株只有 55 气血，还差 45 呢，再加 1 株试试！', '5 株太多啦，题里问的是“至少几株”哦。'],
              wrongHintsEn: ['', '1 herb only heals 55 HP—try adding one more!', '5 is far more than needed—find the *minimum* number!'],
              explain: '55 × 2 = 110 ≥ 100！先算好数量再去探险，心里更有底。',
              explainEn: '55 × 2 = 110 ≥ 100! Planning supplies makes you a steady adventurer.',
              reflectionPrompt: '整理好你的草药袋，准备迎接柳青爷爷的最后一问。',
              reflectionPromptEn: 'Check your herb pouch and get ready for the final step.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 灵露济世',
              titleEn: 'Stage 3 · Healing Dew',
              q: '遇上精灵族大Boss「翠影妖精王」施放生命汲取时，哪种草药最适合补足双状态？',
              qEn: 'Which Valley herb restores both HP and MP during Sylvan Boss battles?',
              options: [
                { text: '桃花灵露草（恢复 55 气血与 38 灵力）', textEn: 'Peach Dew Herb (55 HP & 38 MP)' },
                { text: '普通木棍', textEn: 'Plain wooden stick' },
                { text: '空矿泉水瓶', textEn: 'Empty bottle' }
              ],
              correctIndex: 0,
              wrongHints: ['', '木棍可不能当药喝哦！', '空瓶子装不了灵露，得采新鲜的桃花灵露草！'],
              wrongHintsEn: ['', 'You can’t drink a wooden stick!', 'An empty bottle heals nothing—pick fresh Peach Dew!'],
              explain: '正是！山坡和溪岸边的桃花灵露草非常充沛。',
              explainEn: 'Correct! Gather Peach Dew Herbs along the hills and banks.',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 65, xp: 90, items: { herb_peach_dew: 1, essence_water: 1 }, clue: WORLD_CLUES.clue_thg_2 }
        },
        {
          id: 'npc_thg_bard',
          name: '盲眼琴师 · 听澜',
          nameEn: 'Blind Guqin Master · Tinglan',
          role: '听瀑共情琴师',
          roleEn: 'Waterfall Guqin Sage',
          appearance: 'blind_qin_master',
          x: -6.5,
          z: 2.0,
          locationHint: '中央孤峰南侧石台琴坪（中层配殿前空地）',
          locationHintEn: 'On the open southern stone terrace before the mid-level side hall',
          coatColor: 0x5ca88a,
          hatColor: 0xf2f7f0,
          question: '精灵族「翠林圣灵套装」最突出的战斗与探索加成是？',
          questionEn: 'What signature advantage does the Sylvan Spirit 6-piece set excel at?',
          options: [
            { text: '极高的移动速度与行动速度（+75% 总速加成阶梯）', textEn: 'Massive movement & ATB speed boosts' },
            { text: '让角色无法移动', textEn: 'Freezing the character' },
            { text: '把金币清零', textEn: 'Clearing all Gold' }
          ],
          correctIndex: 0,
          explain: '答对了！集齐 5 条线索后，快前往西侧石崖挑战古林圣灵守卫吧！',
          explainEn: 'Right! Gather all 5 clues and head to the western cliff now to challenge the Sylvan Elder Guardian!',
          stages: [
            {
              title: '第 1 阶 · 听风辨声',
              titleEn: 'Stage 1 · Listen First',
              q: '和同学意见不一样的时候，什么做法最像真正的“万物共情”？',
              qEn: 'When you disagree with a friend, what shows true empathy?',
              options: [
                { text: '先耐心听完对方为什么这么想', textEn: 'Listen patiently to understand their view first' },
                { text: '立刻打断并抢着说自己全对', textEn: 'Interrupt and insist you are always right' },
                { text: '让 AI 写一段话应付对方', textEn: 'Let an AI write a canned reply' }
              ],
              correctIndex: 0,
              wrongHints: ['', '抢着说话会让对方关上心门哦，试着先听一听。', '用 AI 敷衍朋友，朋友会觉得你并不在乎他呀。'],
              wrongHintsEn: ['', 'Interrupting closes hearts—try listening first!', 'Canned AI replies don’t show genuine care for a friend!'],
              explain: '真棒！认真倾听，比急着反驳更有力量。',
              explainEn: 'Wonderful! Listening calmly opens hearts far better than arguing.',
              reflectionPrompt: '闭眼听一会儿琴声与瀑布水声，再采一株草药回来继续吧！',
              reflectionPromptEn: 'Listen to the guqin and waterfall breeze, or pick a herb to return.',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 速度节奏',
              titleEn: 'Stage 2 · Tempo Math',
              q: '如果行动条跑满需要 10 秒，提速一半（速度快一倍）后，几秒就能行动一次？',
              qEn: 'If a turn bar normally takes 10 seconds to fill, how fast does it fill at double speed?',
              options: [
                { text: '5 秒', textEn: '5 seconds' },
                { text: '20 秒', textEn: '20 seconds' },
                { text: '10 秒不变', textEn: 'Still 10 seconds' }
              ],
              correctIndex: 0,
              wrongHints: ['', '速度快一倍，花的时间就会少一半哦！试试 10 ÷ 2。', '速度变快了，等待时间当然会变短！'],
              wrongHintsEn: ['', 'Double speed cuts the wait time in half—try 10 ÷ 2!', 'Faster speed means a shorter wait!'],
              explain: '5 秒！这就是精灵套装让人行动如风的数学秘密。',
              explainEn: '5 seconds! That is the math behind Sylvan speed.',
              reflectionPrompt: '抚弦沉心，准备收下听澜琴师赠予的最后线索。',
              reflectionPromptEn: 'Let the melody settle before Tinglan’s final question.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 40 }
            },
            {
              title: '第 3 阶 · 翠影祝福',
              titleEn: 'Stage 3 · Sylvan Lore',
              q: '精灵族「翠林圣灵套装」最突出的战斗与探索加成是？',
              qEn: 'What signature advantage does the Sylvan Spirit 6-piece set excel at?',
              options: [
                { text: '极高的移动速度与行动速度（+75% 总速加成阶梯）', textEn: 'Massive movement & ATB speed boosts' },
                { text: '让角色无法移动', textEn: 'Freezing the character' },
                { text: '把金币清零', textEn: 'Clearing all Gold' }
              ],
              correctIndex: 0,
              wrongHints: ['', '精灵族如风般轻盈，怎么会冻住自己呢！', '哈哈，套装只会帮我们变得更厉害，不会清零金币。'],
              wrongHintsEn: ['', 'Sylvan spirits are swift as wind—they wouldn’t freeze you!', 'Set gear helps you—it never wipes your gold!'],
              explain: '答对了！集齐 5 条线索后，快前往西侧石崖挑战古林圣灵守卫吧！',
              explainEn: 'Right! Gather all 5 clues and head to the western cliff now to challenge the Sylvan Elder Guardian!',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { crystal_elf: 1 }, clue: WORLD_CLUES.clue_thg_3 }
        },

        {
          id: 'npc_thg_fox_envoy',
          name: '白狐灵使 · 霜华',
          nameEn: 'White Fox Envoy · Shuanghua',
          role: '桃林生灵传话者',
          roleEn: 'Spirit Whisper Envoy',
          appearance: 'fox_envoy',
          x: -44.6,
          z: 20.9,
          yaw: 2.214,
          locationHint: '西南跨谷高架廊桥西端桥面上',
          locationHintEn: 'On the southwest end of the elevated stone-pier bridge',
          coatColor: 0xf4eef8,
          hatColor: 0xffc6df,
          question: '为什么桃花谷里的部分山猿和溪鲤会主动靠过来又急着躲闪？',
          questionEn: 'Why do some apes and koi dart close and shy away in Peach Valley?',
          options: [
            { text: '它们想向人类求助，却又害怕被伤害', textEn: 'They want help but fear getting hurt' },
            { text: '它们在练习太空漫步', textEn: 'They are practicing moonwalking' },
            { text: '它们想抢走你的背包密码', textEn: 'They want your backpack password' }
          ],
          correctIndex: 0,
          explain: '你读懂了生灵眼神里的害怕与期待！共情让勇气不再冰冷。',
          explainEn: 'You saw both their fear and hope—true courage is gentle!',
          stages: [
            {
              title: '第 1 阶 · 读懂信号',
              titleEn: 'Stage 1 · Read Signals',
              q: '当小动物竖起耳朵、夹紧尾巴低吼时，它真正想表达的情绪通常是？',
              qEn: 'When a wild fox tucks its tail and growls softly, what is it really feeling?',
              options: [
                { text: '紧张防备，担心家园或同伴受伤', textEn: 'Nervous and protective of its home or family' },
                { text: '想请你一起去网吧', textEn: 'Inviting you to a cyber cafe' },
                { text: '在背诵乘法口诀', textEn: 'Reciting multiplication tables' }
              ],
              correctIndex: 0,
              wrongHints: ['', '霜华摇摇头：动物可不懂什么网吧哦！', '哈哈，小狐狸更关心身边是不是安全。'],
              wrongHintsEn: ['', 'Shuanghua shakes her tails: wild spirits don’t visit cafes!', 'They care about safety, not times tables!'],
              explain: '看得真准！愤怒和低吼背后，往往藏着不安与守护。',
              explainEn: 'Spot on! Growls often hide fear and a wish to protect.',
              reflectionPrompt: '试着找附近的山林小灵或采一株草药，体会一下它们的视角吧。',
              reflectionPromptEn: 'Check a nearby hillside or forage a herb before continuing.',
              cooldownMs: 180000,
              stageReward: { gold: 20, xp: 30 }
            },
            {
              title: '第 2 阶 · 先听再帮',
              titleEn: 'Stage 2 · Listen Before Action',
              q: '如果伙伴哭着说“我这道题永远也做不出来”，你觉得第一句回应哪句更温暖？',
              qEn: 'If a friend cries “I’ll never solve this!”, which first response helps most?',
              options: [
                { text: '“先别急，我陪你看看卡在哪一步，我们一起拆开看”', textEn: '“Take a breath—show me which step feels stuck and we’ll look together”' },
                { text: '“这都这么简单你还不会，太笨了”', textEn: '“It’s so easy, why don’t you get it?”' },
                { text: '“快去买个机器人替你做”', textEn: '“Just buy a robot to replace your brain”' }
              ],
              correctIndex: 0,
              wrongHints: ['', '贴负面标签只会让朋友更难过，换成支持他的话试试！', '让机器代替思考会剥夺成长的快乐哦。'],
              wrongHintsEn: ['', 'Harsh labels deepen the hurt—try gentle support!', 'Replacing thought with a machine robs the joy of learning!'],
              explain: '先接住情绪、再一起拆解问题，这就是“万物共情”最珍贵的力量。',
              explainEn: 'Holding space for feelings before solving together—that is real empathy.',
              reflectionPrompt: '望一眼西崖桃花与守护结界，准备回答霜华最后一问。',
              reflectionPromptEn: 'Glance toward the western guardian cliff for the final question.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 生灵之心',
              titleEn: 'Stage 3 · Heart of the Grove',
              q: '为什么桃花谷里的部分山猿和溪鲤会主动靠过来又急着躲闪？',
              qEn: 'Why do some apes and koi dart close and shy away in Peach Valley?',
              options: [
                { text: '它们想向人类求助，却又害怕被伤害', textEn: 'They want help but fear getting hurt' },
                { text: '它们在练习太空漫步', textEn: 'They are practicing moonwalking' },
                { text: '它们想抢走你的背包密码', textEn: 'They want your backpack password' }
              ],
              correctIndex: 0,
              wrongHints: ['', '霜华笑着摆摆三只白尾：不是太空漫步啦！', '小动物可不会用电脑密码呢，再选一次吧！'],
              wrongHintsEn: ['', 'Shuanghua laughs with a flick of three white tails—not moonwalking!', 'Forest spirits don’t use computer passwords!'],
              explain: '你读懂了生灵眼神里的害怕与期待！共情让勇气不再冰冷。',
              explainEn: 'You saw both their fear and hope—true courage is gentle!',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { herb_peach_dew: 1, essence_water: 1, crystal_elf: 1 }, clue: WORLD_CLUES.clue_thg_5 }
        }
      ],
      herbs: [
        { id: 'thg_h1', itemId: 'herb_peach_dew', x: 64, z: 48 },
        { id: 'thg_h2', itemId: 'herb_peach_dew', x: 37, z: 22 },
        { id: 'thg_h3', itemId: 'herb_bell', x: 18, z: 34 },
        { id: 'thg_h4', itemId: 'herb_peach_dew', x: -42, z: 25 },
        { id: 'thg_h5', itemId: 'herb_mint', x: 88, z: 42 },
        { id: 'thg_h6', itemId: 'herb_peach_dew', x: 76, z: 18 }
      ],
      beasts: [
        // 周边山林巡游小怪（可行走山坡 + 共情/战斗双分支）
        {
          instanceId: 'thg_hill_ape',
          beastId: 'peach_mountain_ape',
          placement: 'ground',
          x: 92,
          z: 44,
          patrolRadius: 6.5,
          speed: 0.56,
          aggroRadius: 8.5,
          habitatZh: '⛰️ 东麓桃山坡',
          habitatEn: '⛰️ East Peach Ridge',
          whisperZh: '桃山灵猿抱着落花焦躁跺脚：古树泉眼这几天水味苦涩，幼猿不敢喝水……',
          whisperEn: 'The Peach Ridge Ape clutches fallen petals: the hillside spring turned bitter and cubs are thirsty…',
          empathyPrompt: {
            q: '灵猿指着山泉干涸的裂口低鸣，你用什么方法安抚它最有效？',
            qEn: 'The ape whimpers at a dry spring crack. How do you calm it kindly?',
            options: [
              { text: '分一半清甜泉水与花瓣给它，帮它清理堵塞的枯叶', textEn: 'Share cool spring water and clear the fallen leaves clogging the trickle' },
              { text: '抢走它抱着的桃枝', textEn: 'Snatch away the peach branch it holds' },
              { text: '往泉眼扔石头', textEn: 'Throw stones into the spring' }
            ],
            correctIndex: 0,
            sootheReply: '清泉重新缓缓淌出！桃山灵猿开心地咧嘴一笑，摘下一束灵气桃花赠予你。',
            sootheReplyEn: 'Clear water trickles again! The ridge ape beams and offers you glowing peach blossoms.'
          }
        },
        {
          instanceId: 'thg_hill_fox',
          beastId: 'petal_fox',
          placement: 'ground',
          x: 52,
          z: -44,
          patrolRadius: 5.5,
          speed: 0.65,
          aggroRadius: 8.2,
          habitatZh: '⛰️ 东北红阁高台',
          habitatEn: '⛰️ Northeast Terrace Peak',
          whisperZh: '花影妖狐蓬起五条长尾警惕环顾：远处天际总有嗡嗡电磁噪响，吓得林鸟不敢落枝……',
          whisperEn: 'Petal Fox fans five tails nervously: distant mechanical hums frighten every nesting songbird…',
          empathyPrompt: {
            q: '听到妖狐被远处噪音惊吓，{hero}轻声说了什么让它放下戒备？',
            qEn: 'Seeing the fox startled by distant noise, what gentle promise reassures it?',
            options: [
              { text: '“别怕，等风起铃响，我会去把失去平衡的世界修好”', textEn: '“Don’t be afraid—I’ll mend the noisy imbalance beyond the hills”' },
              { text: '“你尾巴真吵，别动！”', textEn: '“Stop waving those tails so loudly!”' },
              { text: '“机器比森林好多了”', textEn: '“Loud machines are better than forests”' }
            ],
            correctIndex: 0,
            sootheReply: '花影妖狐的尾巴轻轻垂落，围着{hero}转了一圈，留下温暖的花魂精魄。',
            sootheReplyEn: 'Petal Fox relaxes its five tails, circles gently around {hero}, and gifts warm essence.'
          }
        },
        {
          instanceId: 'thg_hill_ape2',
          beastId: 'peach_mountain_ape',
          placement: 'ground',
          x: 84,
          z: 54,
          patrolRadius: 6.5,
          speed: 0.54,
          aggroRadius: 8.2,
          habitatZh: '⛰️ 东南彩林坡',
          habitatEn: '⛰️ Southeast Blossom Slope',
          whisperZh: '守果灵猿紧张地护住背后的新芽：怕又有偷摘连根拔起的人闯进林子……',
          whisperEn: 'This ape guards tender shoots behind its back, fearing thoughtless harvesters…',
          empathyPrompt: {
            q: '怎样向灵猿证明你不是来破坏桃林的人？',
            qEn: 'How do you show the ape you came to protect, not uproot, the grove?',
            options: [
              { text: '退后半步蹲下来，轻手帮歪斜的小桃苗培好泥土', textEn: 'Kneel gently back a step and pat soil around a leaning sapling' },
              { text: '冲上去抓小桃苗', textEn: 'Charge straight at the saplings' },
              { text: '放烟花吓唬它', textEn: 'Set off loud firecrackers' }
            ],
            correctIndex: 0,
            sootheReply: '看见你护住幼苗，灵猿立刻放松双肩，把怀里攒下的晶亮精魄塞给你！',
            sootheReplyEn: 'Seeing your gentle care for saplings, the ape gladly shares its gathered essence!'
          }
        },
        {
          instanceId: 'thg_grove_fox1',
          beastId: 'petal_fox',
          placement: 'ground',
          x: 72,
          z: 60,
          patrolRadius: 5.5,
          speed: 0.62,
          aggroRadius: 8.2,
          habitatZh: '🌸 南麓桃花草甸',
          habitatEn: '🌸 South Peach Meadow',
          whisperZh: '花影妖狐在南麓花丛间焦急踱步：风里飘着焦糊味，落下的花瓣都不香了……',
          whisperEn: 'Petal Fox paces anxiously through the southern meadow: a scorched scent in the wind dulls the fallen petals…',
          empathyPrompt: {
            q: '想安抚南麓花丛里躁动的小狐狸，{hero}可以怎么做？',
            qEn: 'How can {hero} calm the anxious Petal Fox in the southern blossom meadow?',
            options: [
              { text: '蹲下轻声安抚，并帮它拂去沾在尾尖的灰尘', textEn: 'Kneel gently to soothe it and brush dust off its five tails' },
              { text: '大喊着追着它跑', textEn: 'Chase after it while shouting' },
              { text: '把四周的花枝都折断', textEn: 'Snap off all the nearby blossom branches' }
            ],
            correctIndex: 0,
            sootheReply: '小狐狸轻嗅你的袖口后安静下来，抖落一瓣闪亮的桃花精魄送给你！',
            sootheReplyEn: 'Petal Fox sniffs your sleeve, calms down, and shakes loose a glowing peach essence for you!'
          }
        },
        {
          instanceId: 'thg_grove_fox2',
          beastId: 'petal_fox',
          placement: 'ground',
          x: 78,
          z: 10,
          patrolRadius: 5.5,
          speed: 0.64,
          aggroRadius: 8.2,
          habitatZh: '🌸 云深北坡桃林',
          habitatEn: '🌸 North Peach Slope',
          whisperZh: '花影妖狐竖起耳朵守在北坡桃树下：林间灵气忽强忽弱，小家伙有点认不清归路……',
          whisperEn: 'Petal Fox perks its ears beneath the northern peach trees: flickering valley energy makes the trail hard to follow…',
          empathyPrompt: {
            q: '小狐狸在北坡桃林迷失了方向，{hero}怎样帮它安心？',
            qEn: 'How does {hero} help the lost fox on the northern peach slope feel safe?',
            options: [
              { text: '沿花瓣飘落的方向指路，轻拍地面陪它认清林径', textEn: 'Point along the petal-strewn trail and tap the ground softly beside it' },
              { text: '拿石头往远处丢惊吓它', textEn: 'Toss stones to startle it away' },
              { text: '蒙住它的眼睛转圈', textEn: 'Cover its eyes and spin it around' }
            ],
            correctIndex: 0,
            sootheReply: '小狐狸顺着花香找回了熟悉的树洞，开心地摇摇五条尾巴向你道谢！',
            sootheReplyEn: 'Following the petal scent home, Petal Fox wags all five tails in gratitude!'
          }
        },
        {
          instanceId: 'thg_grove_ape3',
          beastId: 'peach_mountain_ape',
          placement: 'ground',
          x: 34,
          z: 46,
          patrolRadius: 5.2,
          speed: 0.56,
          aggroRadius: 8.2,
          habitatZh: '🌸 溪西落英林地',
          habitatEn: '🌸 West-Bank Blossom Glade',
          whisperZh: '桃林灵猿蹲在溪西花径旁揉着肚子：山坡那边的野桃这阵子总掉青果……',
          whisperEn: 'A Peach Ridge Ape rubs its belly in the west-bank glade: nearby trees have been dropping unripe fruit…',
          empathyPrompt: {
            q: '面对溪西林地里郁闷的小灵猿，{hero}怎么帮它最贴心？',
            qEn: 'What is the kindest way for {hero} to cheer up the glade ape?',
            options: [
              { text: '帮它挑出饱满成熟的甘甜桃果，并轻拍肩头安慰它', textEn: 'Pick out ripe sweet peaches for it and give a gentle reassuring pat' },
              { text: '只把涩青果全塞给它', textEn: 'Hand it only sour unripe peaches' },
              { text: '踢翻它身旁的果篮', textEn: 'Kick over its fruit basket' }
            ],
            correctIndex: 0,
            sootheReply: '尝到香甜熟桃的灵猿乐得直拍掌，还挑了一枚最亮的灵魄回赠给你！',
            sootheReplyEn: 'Delighted by the sweet ripe peach, the ape claps happily and gifts you a bright essence!'
          }
        },
        // 碧湖水里游弋水怪（贴合水面向下修正至 waterY: 0.15）
        {
          instanceId: 'thg_water_spirit',
          beastId: 'stream_water_spirit',
          placement: 'water',
          waterY: 0.15,
          x: -16,
          z: 16,
          patrolRadius: 7.5,
          speed: 0.58,
          aggroRadius: 8.5,
          habitatZh: '💧 中央碧湖水域',
          habitatEn: '💧 Jade Lake Waters',
          whisperZh: '桃溪水魅身上水环紊乱闪烁：下游传来的浊流记忆让溪水再也映不出蓝天……',
          whisperEn: 'Hydro rings flicker uneasily: bitter memories of downstream sludge cloud the reflection…',
          empathyPrompt: {
            q: '想抚平水魅心中混浊的浪花记忆，最合拍的做法是？',
            qEn: 'What helps soothe the Water Wraith’s troubled ripple memories?',
            options: [
              { text: '顺着水波轻掬一捧净水，静静听它倾诉失衡之痛', textEn: 'Cup clear water gently and listen calmly to its story' },
              { text: '拿木桨狠狠拍打水面', textEn: 'Slap the water hard with an oar' },
              { text: '笑话它颜色不好看', textEn: 'Mock its shimmering color' }
            ],
            correctIndex: 0,
            sootheReply: '紊乱的水环重新亮起澄澈碧光，水魅化作一缕清凉泉风向你致敬。',
            sootheReplyEn: 'Its water halos clear into pure cyan, bowing softly as a cool breeze.'
          }
        },
        {
          instanceId: 'thg_water_koi',
          beastId: 'lotus_koi_fiend',
          placement: 'water',
          waterY: 0.15,
          x: 8,
          z: 24,
          patrolRadius: 7.2,
          speed: 0.62,
          aggroRadius: 8.5,
          habitatZh: '💧 桃溪入湖口',
          habitatEn: '💧 Blossom Creek Mouth',
          whisperZh: '红莲锦鲤妖急促摆动金尾：湖面飘落了太多无主的尘埃，莲花差点喘不过气……',
          whisperEn: 'The Crimson Koi thrashes in worry: drifting soot threatens the lotus blooms on the water…',
          empathyPrompt: {
            q: '红莲锦鲤最在乎湖面的莲花，{hero}怎么做能让它立刻欢喜起来？',
            qEn: 'What makes the Crimson Koi calm and joyful right away?',
            options: [
              { text: '吹散灰尘，顺手送上一片干净香甜的桃花瓣', textEn: 'Blow away the soot and float a clean, fragrant peach petal onto the lotus' },
              { text: '把它拖上岸晒太阳', textEn: 'Drag the koi onto dry sand' },
              { text: '踩碎荷叶', textEn: 'Step on the lotus pads' }
            ],
            correctIndex: 0,
            sootheReply: '红莲锦鲤在水中划出一个金色圆满水花，头顶红莲为你绽放出一道祝福！',
            sootheReplyEn: 'Crimson Koi leaps in a golden arc and blooms its lotus crown in thanks!'
          }
        }
      ]
    },

    'dragon-masters-world': {
      mapId: 'dragon-masters-world',
      pageFile: 'dragon-masters-world.html',
      title: '驯龙大师世界',
      titleEn: 'Dragon Masters World',
      accentColor: '#ffbe55',
      spawnPos: { x: -10, z: 28 },
      clueIds: ['clue_drg_1', 'clue_drg_2', 'clue_drg_3', 'clue_drg_4'],
      nextPortalFile: 'van-gogh-world.html',
      nextPortalZh: '梵高星空小镇',
      nextPortalEn: 'Van Gogh Starry Town',
      merchant: {
        x: -14,
        z: 31.5,
        name: '驯龙峡谷军需官',
        nameEn: 'Dragon Quartermaster',
        roofColor: 0x8f4624,
        accentColor: 0xffd166
      },
      boss: {
        instanceId: 'boss_dragon_master',
        requiresClues: true,
        requiresAllNpcs: true,
        beastId: 'dragon_master_boss',
        x: 21,
        z: -16,
        patrolRadius: 3.0,
        speed: 0.42,
        aggroRadius: 10.5,
        locationHint: '东方圣坛古龙祭台中央',
        locationHintEn: 'At the Eastern Grand Dragon Altar'
      },
      npcs: [
        {
          id: 'npc_drg_trainer',
          name: '驯龙首席教官 · 炎翼',
          nameEn: 'Chief Trainer · Ignis',
          role: '原野巡查官',
          roleEn: 'Plains Commander',
          x: -4,
          z: 24,
          locationHint: '驯龙营地前开阔草坪哨点',
          locationHintEn: 'At the open meadow outpost near Dragon Camp',
          coatColor: 0xb84c28,
          hatColor: 0xffd56b,
          question: '驯龙大师地图四周的普通龙族野怪主要在哪里活动？',
          questionEn: 'Where do wild drakes patrol around Dragon Masters World?',
          options: [
            { text: '城堡周边平坦广阔的草地原野上', textEn: 'Surrounding flat emerald meadow plains' },
            { text: '高空外太空轨道', textEn: 'Outer space orbit' },
            { text: '赛博高架桥底层', textEn: 'Neon highway underpass' }
          ],
          correctIndex: 0,
          explain: '没错！去东、南、西侧开阔平地猎杀幼地龙与棘翼龙就能迅速刷精魄与龙鳞。',
          explainEn: 'Correct! Hunt Plains Drakes & Wyverns across the flat outer meadows.',
          stages: [
            {
              title: '第 1 阶 · 韵律之耳',
              titleEn: 'Stage 1 · Flute Rhythm',
              q: '想用木笛和幼龙成为朋友，吹笛子时最重要的是什么？',
              qEn: 'When playing a wooden flute to befriend young drakes, what matters most?',
              options: [
                { text: '听清节拍呼吸，用真诚的心意吹响', textEn: 'Feel the steady beat and play from the heart' },
                { text: '越大声越吵越好', textEn: 'Blast as loudly as possible' },
                { text: '用电脑直接放录音代替', textEn: 'Just play a robot recording' }
              ],
              correctIndex: 0,
              wrongHints: ['', '太刺耳的噪音会把小龙吓跑哦！', '小龙能听出是不是你亲口吹的温柔声音呀。'],
              wrongHintsEn: ['', 'Loud screeching will startle the drakes!', 'Dragons can tell a real breath from a canned recording!'],
              explain: '真棒！音乐和艺术最动人的地方，就是人类的呼吸与真心。',
              explainEn: 'Yes! Real music carries human breath and heart.',
              reflectionPrompt: '在草地上走一圈或采一株龙息炽草，听听风吹过原野的节奏。',
              reflectionPromptEn: 'Walk the meadow or pick a herb while feeling the breeze.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 方位观察',
              titleEn: 'Stage 2 · Plains Patrol',
              q: '布雷肯城堡周围是一望无际的平坦草地。如果东南西北 4 片草地各有 2 只幼龙，一共有几只？',
              qEn: 'Four wide meadows surround the castle, with 2 drakes each. How many drakes total?',
              options: [
                { text: '8 只幼龙', textEn: '8 drakes' },
                { text: '6 只幼龙', textEn: '6 drakes' },
                { text: '10 只幼龙', textEn: '10 drakes' }
              ],
              correctIndex: 0,
              wrongHints: ['', '4 + 2 是 6，可 4 片草地“各有”2 只，试试 4 × 2！', '数一数：2、4、6、8！还差一点就对了。'],
              wrongHintsEn: ['', '4 + 2 is 6, but *each* of the 4 meadows has 2—try 4 × 2!', 'Count by twos: 2, 4, 6, 8!'],
              explain: '4 × 2 = 8 只！掌握分布规律，巡逻再也不迷路。',
              explainEn: '4 × 2 = 8! Counting patterns helps you map the plains.',
              reflectionPrompt: '整理好飞行翼准备，再来回答炎翼教官的最后一题。',
              reflectionPromptEn: 'Check your flight gear before the final question.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 原野巡逻令',
              titleEn: 'Stage 3 · Patrol Log',
              q: '驯龙大师地图四周的普通龙族野怪主要在哪里活动？',
              qEn: 'Where do wild drakes patrol around Dragon Masters World?',
              options: [
                { text: '城堡周边平坦广阔的草地原野上', textEn: 'Surrounding flat emerald meadow plains' },
                { text: '高空外太空轨道', textEn: 'Outer space orbit' },
                { text: '赛博高架桥底层', textEn: 'Neon highway underpass' }
              ],
              correctIndex: 0,
              wrongHints: ['', '小幼龙喜欢在绿草地上晒太阳，不在太空哦。', '这里是中世纪奇幻王国，没有霓虹高架桥！'],
              wrongHintsEn: ['', 'Young drakes sunbathe on green grass, not in orbit!', 'No neon highways in this dragon kingdom!'],
              explain: '没错！去东、南、西侧开阔平地猎杀幼地龙与棘翼龙就能迅速刷精魄与龙鳞。',
              explainEn: 'Correct! Hunt Plains Drakes & Wyverns across the flat outer meadows.',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { herb_dragon_grass: 1, essence_earth: 1 }, clue: WORLD_CLUES.clue_drg_1 }
        },
        {
          id: 'npc_drg_keeper',
          name: '龙舍饲养官 · 艾琳',
          nameEn: 'Hatchery Keeper · Erin',
          role: '龙草培育师',
          roleEn: 'Dragon Botanist',
          x: -24,
          z: 31.5,
          locationHint: '西侧幼龙栖息草坪木栏旁',
          locationHintEn: 'Beside the western drake paddock',
          coatColor: 0x3b8c62,
          hatColor: 0xf4d88c,
          question: '迎战古龙之前采摘「龙息炽草」，单株能够恢复多少气血？',
          questionEn: 'How much HP does a single Dragonbreath Grass restore?',
          options: [
            { text: '恢复 80 点气血（附带 35 点灵力）', textEn: '80 HP (plus 35 MP)' },
            { text: '恢复 5 点气血', textEn: '5 HP only' },
            { text: '毫无恢复效果', textEn: 'No restoration' }
          ],
          correctIndex: 0,
          explain: '答对了！龙息炽草蕴含浓郁龙脉生命力！',
          explainEn: 'Right! Dragonbreath Grass heals 80 HP and 35 MP.',
          stages: [
            {
              title: '第 1 阶 · 色彩感知',
              titleEn: 'Stage 1 · Living Colors',
              q: '艾琳正在给彩虹瀑布调色！以下哪一组颜色全部属于温暖明亮的“暖色调”？',
              qEn: 'Erin is painting the rainbow falls! Which set of colors are all warm tones?',
              options: [
                { text: '赤红、橙黄、金琥珀', textEn: 'Crimson, Tangerine, Golden Amber' },
                { text: '冰蓝、深靛、雪白', textEn: 'Ice Blue, Deep Indigo, Snow White' },
                { text: '纯黑与灰铁', textEn: 'Pitch Black and Iron Gray' }
              ],
              correctIndex: 0,
              wrongHints: ['', '冰蓝和雪白让人感觉凉飕飕的，属于冷色调哦。', '黑灰是中性无彩色，试试像太阳和火焰一样的颜色！'],
              wrongHintsEn: ['', 'Ice blue and snow feel cool—those are cool tones!', 'Black and gray are neutral; look for colors like fire and sunshine!'],
              explain: '答对啦！用眼睛发现光影和冷暖，是学画画和看世界的第一步。',
              explainEn: 'Nice! Noticing warm and cool light with your own eyes starts true art.',
              reflectionPrompt: '采一株温暖红亮的龙息炽草，感受大地的地热吧！',
              reflectionPromptEn: 'Forage a Dragonbreath Grass to feel the meadow warmth.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 疗愈计算',
              titleEn: 'Stage 2 · Healing Sum',
              q: '如果风之河谷疗伤草回 35 气血，桃花灵露回 55 气血，龙息炽草回 80 气血——龙息炽草比疗伤草多回多少点？',
              qEn: 'Healing Herb restores 35 HP; Dragonbreath Grass restores 80 HP. How much more does Dragonbreath Grass heal?',
              options: [
                { text: '多恢复 45 点气血', textEn: '45 more HP' },
                { text: '多恢复 25 点气血', textEn: '25 more HP' },
                { text: '一样多', textEn: 'The exact same' }
              ],
              correctIndex: 0,
              wrongHints: ['', '算算 80 - 35：80 - 30 = 50，再减 5 等于多少？', '80 和 35 可差了不少呢！再减一次试试。'],
              wrongHintsEn: ['', 'Try 80 - 35 step by step: 80 - 30 = 50, minus 5 more!', '80 and 35 are quite different—subtract again!'],
              explain: '80 - 35 = 45！越往高阶世界走，学会的新草药越厉害。',
              explainEn: '80 - 35 = 45! Stronger realms grow stronger healing herbs.',
              reflectionPrompt: '稍微歇口气，艾琳准备告诉你龙息炽草的完整数值。',
              reflectionPromptEn: 'Take a breath—Erin has one last question on Dragonbreath Grass.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 3 阶 · 炽草本源',
              titleEn: 'Stage 3 · Dragon Herb',
              q: '迎战古龙之前采摘「龙息炽草」，单株能够恢复多少气血？',
              qEn: 'How much HP does a single Dragonbreath Grass restore?',
              options: [
                { text: '恢复 80 点气血（附带 35 点灵力）', textEn: '80 HP (plus 35 MP)' },
                { text: '恢复 5 点气血', textEn: '5 HP only' },
                { text: '毫无恢复效果', textEn: 'No restoration' }
              ],
              correctIndex: 0,
              wrongHints: ['', '5 点可救不了驯龙骑士呀！刚才算的数里藏着答案哦。', '龙息炽草可是大补药，怎么会无效呢？'],
              wrongHintsEn: ['', '5 HP wouldn’t save a dragon rider—remember the 80 we just used!', 'Dragonbreath Grass is super restorative!'],
              explain: '答对了！龙息炽草蕴含浓郁龙脉生命力！',
              explainEn: 'Right! Dragonbreath Grass heals 80 HP and 35 MP.',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { herb_dragon_grass: 1, essence_fire: 1 }, clue: WORLD_CLUES.clue_drg_2 }
        },
        {
          id: 'npc_drg_scholar',
          name: '龙纹古卷学者',
          nameEn: 'Dragon Rune Scholar',
          role: '古龙文献官',
          roleEn: 'Wyrm Archivist',
          x: 17,
          z: 17.5,
          locationHint: '地下龙洞东侧空地石径旁',
          locationHintEn: 'On the clear meadow path east of the Dragon Cave',
          coatColor: 0x5c3e94,
          hatColor: 0xffe484,
          question: '挑战东方圣坛的「驯龙大统领 · 苍穹古龙」可获得什么核心神装？',
          questionEn: 'What legendary set drops from Grand Dragon Overlord?',
          options: [
            { text: '全套 6 件「龙族 · 苍岚龙裔套装」与时空龙核', textEn: '6-Piece Dragon Rift Wyrm Set & Rift Wyrm Core' },
            { text: '只有木剑', textEn: 'Only a wood sword' },
            { text: '只有空白信封', textEn: 'Empty envelopes' }
          ],
          correctIndex: 0,
          explain: '正是！集齐三份情报后，东方圣坛（坐标 x:21, z:-16）的古龙霸主已为你苏醒！',
          explainEn: 'Yes! Challenge Grand Dragon Overlord near the eastern grove (21, -16)!',
          stages: [
            {
              title: '第 1 阶 · 完美 vs 真诚',
              titleEn: 'Stage 1 · Art Soul',
              q: 'AI 只要 1 秒就能画出看起来“零瑕疵”的龙，为什么大家还是更珍视少年自己画的作品？',
              qEn: 'An AI draws a "flawless" dragon in 1 second. Why do people still treasure a kid’s hand-drawn sketch?',
              options: [
                { text: '因为手绘里藏着真实的心意、观察和故事', textEn: 'Because real drawings hold human feeling, eyes & story' },
                { text: '因为电脑不会画颜色', textEn: 'Because computers cannot show colors' },
                { text: '因为纸比屏幕更贵', textEn: 'Because paper costs more than screens' }
              ],
              correctIndex: 0,
              wrongHints: ['', '电脑当然能显示颜色，但它自己感受不到阳光和敬畏。', '珍贵的不是纸的价格，而是创作者的心意！'],
              wrongHintsEn: ['', 'Computers display color, yet never feel awe or sunshine!', 'It’s the heart inside the drawing—not the price of paper!'],
              explain: '说得太对了！接下来东方与西方两幅艺术画卷正等着你去感受。',
              explainEn: 'Spot on! Twin Eastern and Western art realms await you ahead.',
              reflectionPrompt: '散步观察城堡石墙与天空云彩，或者采一株草药再来吧。',
              reflectionPromptEn: 'Observe the castle walls or pick a herb before Stage 2.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 龙核锻造账',
              titleEn: 'Stage 2 · Core Math',
              q: '在装备工坊用 2 颗「时空龙核」和 120 金币能直接锻造 1 件缺失的龙族神装。如果还缺 2 件，需要几颗龙核？',
              qEn: 'Forging 1 missing Dragon relic takes 2 Rift Wyrm Cores. How many Cores to forge 2 missing pieces?',
              options: [
                { text: '4 颗时空龙核', textEn: '4 Rift Wyrm Cores' },
                { text: '2 颗就够了', textEn: '2 Cores' },
                { text: '6 颗才够', textEn: '6 Cores' }
              ],
              correctIndex: 0,
              wrongHints: ['', '2 颗只能造 1 件哦，造 2 件要 2 × 2！', '6 颗可以造 3 件啦，我们只需要 2 件。'],
              wrongHintsEn: ['', '2 Cores make 1 piece—for 2 pieces, multiply 2 × 2!', '6 Cores would forge 3 pieces!'],
              explain: '4 颗龙核！会算账就能把战利品用得恰到好处。',
              explainEn: '4 Cores! Smart math helps you use every boss drop wisely.',
              reflectionPrompt: '准备就绪了吗？来接下最后一道古龙谜题。',
              reflectionPromptEn: 'Ready? Here comes the final Wyrm Archivist question.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 40 }
            },
            {
              title: '第 3 阶 · 古龙试炼',
              titleEn: 'Stage 3 · Overlord Drop',
              q: '挑战东方圣坛的「驯龙大统领 · 苍穹古龙」可获得什么核心神装？',
              qEn: 'What legendary set drops from Grand Dragon Overlord?',
              options: [
                { text: '全套 6 件「龙族 · 苍岚龙裔套装」与时空龙核', textEn: '6-Piece Dragon Rift Wyrm Set & Rift Wyrm Core' },
                { text: '只有木剑', textEn: 'Only a wood sword' },
                { text: '只有空白信封', textEn: 'Empty envelopes' }
              ],
              correctIndex: 0,
              wrongHints: ['', '古龙统领怎么可能小气到只掉一把木剑呢！', '哈哈，信封可挡不住敌人的攻击呀。'],
              wrongHintsEn: ['', 'A Dragon Overlord wouldn’t drop just a plain wooden sword!', 'Empty envelopes won’t protect you in battle!'],
              explain: '正是！集齐三份情报后，东方圣坛（坐标 x:21, z:-16）的古龙霸主已为你苏醒！',
              explainEn: 'Yes! Challenge Grand Dragon Overlord near the eastern grove (21, -16)!',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 85, xp: 120, items: { crystal_dragon: 1 }, clue: WORLD_CLUES.clue_drg_3 }
        },
        {
          id: 'npc_drg_flute',
          name: '龙笛学者 · 罗兰',
          nameEn: 'Dragon-Flute Scholar · Roland',
          role: '御空音律导师',
          roleEn: 'Aerial Harmony Mentor',
          x: 6,
          z: 24,
          robeColor: 0x3b82f6,
          accentColor: 0xfbbf24,
          greeting: '每一头古龙都听得懂真诚的木笛声。来试试用节奏与韵律唤醒你的御空感知吧！',
          greetingEn: 'Every elder dragon answers sincere wooden-flute melodies. Ready to attune your rhythm of flight?',
          stages: [
            {
              title: '第 1 阶 · 节拍声学',
              titleEn: 'Stage 1 · Flute Rhythm',
              q: '龙笛吹奏一段“4/4 拍”的唤醒曲，一小节有 4 拍；吹完 6 小节一共多少拍？',
              qEn: 'A dragon-flute melody in 4/4 time has 4 beats per measure. How many beats are in 6 measures?',
              options: [
                { text: '24 拍', textEn: '24 beats' },
                { text: '10 拍', textEn: '10 beats' },
                { text: '18 拍', textEn: '18 beats' }
              ],
              correctIndex: 0,
              wrongHints: ['', '4 拍重复 6 次，要用乘法 4 × 6 哦！', '18 拍只有 4.5 小节啦。'],
              wrongHintsEn: ['', 'Repeat 4 beats 6 times: multiply 4 × 6!', '18 beats is only 4.5 measures.'],
              explain: '4 × 6 = 24 拍！稳定的节拍能让飞龙与骑手同步振翅。',
              explainEn: '4 × 6 = 24 beats! Steady rhythm synchronizes rider and dragon wings.',
              reflectionPrompt: '吹响木笛，去草地收集几株龙息草沉淀一下旋律感吧。',
              reflectionPromptEn: 'Gather a few herbs or calm a creature while letting the melody settle.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 气流滑翔',
              titleEn: 'Stage 2 · Thermal Gliding',
              q: '龙族在山谷迎风坡盘旋上升时，主要借用了哪种自然现象来省力飞得更高？',
              qEn: 'When dragons spiral upward along sunlit valley slopes, what natural force helps them climb?',
              options: [
                { text: '地形抬升与暖气流（上升热气流）', textEn: 'Ridge lift & rising warm thermal currents' },
                { text: '把翅膀完全收起来自由落体', textEn: 'Tucking wings completely in freefall' },
                { text: '在原地闭眼不动', textEn: 'Standing still with eyes closed' }
              ],
              correctIndex: 0,
              wrongHints: ['', '收起翅膀会加速下坠而不是上升哦！', '顺着上升气流滑翔才最省力。'],
              wrongHintsEn: ['', 'Tucking wings drops altitude instead of climbing!', 'Riding rising warm air saves wing energy!'],
              explain: '观察风向与上升气流，就像滑翔机与雄鹰一样顺势而为！',
              explainEn: 'Reading wind and thermals lets flyers soar effortlessly with nature!',
              reflectionPrompt: '感受风的托举，准备迎接最后一阶音律共鸣。',
              reflectionPromptEn: 'Feel the updraft and return for the final harmony trial.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 艺术之门',
              titleEn: 'Stage 3 · Gate of Art',
              q: '为何通关驯龙世界后，时空隧道会引向「梵高星空小镇」与「清明上河图」？',
              qEn: 'Why does clearing Dragon Masters open the path to Van Gogh’s Starry Town and Qingming Scroll?',
              options: [
                { text: '御空看见天地色彩与韵律后，正是觉醒人类艺术感知力的时刻', textEn: 'Soaring above color and rhythm awakens human artistic perception' },
                { text: '因为飞龙只想去喝咖啡', textEn: 'Because dragons just want espresso' },
                { text: '因为画卷里藏着游戏外挂', textEn: 'Because paintings hide cheat codes' }
              ],
              correctIndex: 0,
              wrongHints: ['', '哈哈，飞龙可不喝咖啡！', '艺术画卷靠的是用心感受，而不是外挂。'],
              wrongHintsEn: ['', 'Haha, dragons don’t drink espresso!', 'Art awakens perception, not cheat codes!'],
              explain: '色彩、音律与天地画卷相连，去尽情感受自由的艺术笔触吧！',
              explainEn: 'Color, melody, and living art connect—step boldly into the Art Trilogy!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 65 }
            }
          ],
          rewards: { gold: 85, xp: 120, items: { herb_dragon_grass: 2 }, clue: WORLD_CLUES.clue_drg_4 }
        }
      ],
      herbs: [
        { id: 'drg_h1', itemId: 'herb_dragon_grass', x: -12, z: 36 },
        { id: 'drg_h2', itemId: 'herb_dragon_grass', x: 18, z: 26 },
        { id: 'drg_h3', itemId: 'herb_bell', x: -26, z: 36 },
        { id: 'drg_h4', itemId: 'herb_dragon_grass', x: 42, z: 10 },
        { id: 'drg_h5', itemId: 'herb_mint', x: -20, z: 38 },
        { id: 'drg_h6', itemId: 'herb_dragon_grass', x: 34, z: -28 }
      ],
      beasts: [
        // 周边平坦草地
        { instanceId: 'drg_plain_se', beastId: 'plain_drake', placement: 'ground', x: 52, z: 38, patrolRadius: 8.5, speed: 0.58, aggroRadius: 9.0 },
        { instanceId: 'drg_plain_sw', beastId: 'wyvern_stalker', placement: 'ground', x: -48, z: 46, patrolRadius: 9.0, speed: 0.64, aggroRadius: 9.2 },
        { instanceId: 'drg_plain_nw', beastId: 'plain_drake', placement: 'ground', x: -56, z: -12, patrolRadius: 8.5, speed: 0.56, aggroRadius: 9.0 },
        { instanceId: 'drg_plain_e', beastId: 'wyvern_stalker', placement: 'ground', x: 64, z: -8, patrolRadius: 9.0, speed: 0.62, aggroRadius: 9.2 },
        // 外围补充：冰龙坡、月亮龙坡与南岸彩虹祭坛两侧（每图至少 8 只）
        { instanceId: 'drg_frost_n', beastId: 'plain_drake', placement: 'ground', x: -12, z: -64, patrolRadius: 8.5, speed: 0.57, aggroRadius: 9 },
        { instanceId: 'drg_moon_ne', beastId: 'wyvern_stalker', placement: 'ground', x: 44, z: -52, patrolRadius: 9.0, speed: 0.63, aggroRadius: 9.2 },
        { instanceId: 'drg_altar_se', beastId: 'plain_drake', placement: 'ground', x: 28, z: 60, patrolRadius: 8.5, speed: 0.57, aggroRadius: 9 },
        { instanceId: 'drg_altar_sw', beastId: 'wyvern_stalker', placement: 'ground', x: -20, z: 60, patrolRadius: 9.0, speed: 0.6, aggroRadius: 9.2 }
      ]
    },

    'mars-world': {
      mapId: 'mars-world',
      pageFile: 'mars-world.html',
      title: '火星红岩基地',
      titleEn: 'Mars Red Rock Base',
      accentColor: '#ff7043',
      spawnPos: { x: 16, z: 32 },
      clueIds: ['clue_mrs_1', 'clue_mrs_2', 'clue_mrs_3', 'clue_mrs_4'],
      nextPortalFile: 'rainbow-crystal-world.html',
      nextPortalZh: '彩虹水晶世界',
      nextPortalEn: 'Rainbow Crystal World',
      merchant: {
        x: 18,
        z: 21,
        name: '火星赤岩补给官',
        nameEn: 'Mars Outpost Trader',
        roofColor: 0xa63322,
        accentColor: 0xffa65c
      },
      boss: {
        instanceId: 'boss_pyro_overlord',
        requiresClues: true,
        requiresAllNpcs: true,
        beastId: 'pyro_overlord',
        x: 0,
        z: -52,
        patrolRadius: 3.0,
        speed: 0.42,
        aggroRadius: 11.0,
        locationHint: '北方红岩金字塔后方熔岩圣殿',
        locationHintEn: 'Behind the northern Pyro Pyramid'
      },
      npcs: [
        {
          id: 'npc_mrs_captain',
          name: '火星勘探队长 · 诺亚',
          nameEn: 'Rover Captain · Noah',
          role: '基地指挥官',
          roleEn: 'Base Commander',
          x: 7,
          z: 27,
          locationHint: '火星红岩基地主舱门外平台',
          locationHintEn: 'On the platform outside Mars Base main airlock',
          coatColor: 0xd96238,
          hatColor: 0xffe4b8,
          question: '火星红岩基地外围的普通怪兽（铁蝎与熔岩傀儡）栖息在哪里？',
          questionEn: 'Where do Martian Crawlers & Canyon Golems spawn?',
          options: [
            { text: '四周起伏的红岩山区与高地山脊', textEn: 'Surrounding Martian mountain ridges & rocky highlands' },
            { text: '深海珊瑚礁里', textEn: 'Deep ocean coral reefs' },
            { text: '竹林小船上', textEn: 'Bamboo river boats' }
          ],
          correctIndex: 0,
          explain: '没错！翻越基地四周的高山沙丘即可猎杀火系与土系怪兽获取炎晶！',
          explainEn: 'Correct! Climb the surrounding Martian ridges to battle Crawlers and Golems.',
          stages: [
            {
              title: '第 1 阶 · 穿透表象',
              titleEn: 'Stage 1 · Look Closer',
              q: '火星表面看上去一片红岩荒凉，可长老却说这里藏着光体圣城！遇到事只看表面容易怎样？',
              qEn: 'Mars looks barren on the surface, yet a luminous city hides within! What happens if we only judge by surface looks?',
              options: [
                { text: '会错过背后更深的真相与善意', textEn: 'We miss the deeper truth and kindness underneath' },
                { text: '会变得跑得更快', textEn: 'We start running faster' },
                { text: '会把红岩变成巧克力', textEn: 'Red rocks turn into chocolate' }
              ],
              correctIndex: 0,
              wrongHints: ['', '跑步速度可和观察力没关系哦！', '哈哈，巧克力在地球甜境岛，不在火星上！'],
              wrongHintsEn: ['', 'Running speed won’t reveal hidden truth!', 'Haha, chocolate is back on Earth’s sweet island!'],
              explain: '没错！学会穿透表象去思考，就能看见别人看不见的高维奇迹。',
              explainEn: 'Yes! Looking past surfaces reveals wonders others miss.',
              reflectionPrompt: '看看远处的火星红岩山脊，或采一朵炎晶花再回来吧！',
              reflectionPromptEn: 'Scan the red Martian ridges or gather a Magma Bloom!',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 信号延迟',
              titleEn: 'Stage 2 · Signal Math',
              q: '从地球发无线电信号到火星，有时单程要 12 分钟。一问一答往返一趟需要多久？',
              qEn: 'A radio signal from Earth to Mars takes 12 minutes one way. How long for a round-trip question and reply?',
              options: [
                { text: '24 分钟', textEn: '24 minutes' },
                { text: '12 分钟', textEn: '12 minutes' },
                { text: '6 分钟', textEn: '6 minutes' }
              ],
              correctIndex: 0,
              wrongHints: ['', '12 分钟只是“去”的时间，还得算上回答“回来”的 12 分钟哦！', '信号可不会比光速还快一倍变成 6 分钟。'],
              wrongHintsEn: ['', '12 minutes is only one way—don’t forget the 12-minute reply!', 'Signals can’t go faster than light to become 6 minutes!'],
              explain: '12 + 12 = 24 分钟！宇航员和火星先驱都需要极大的耐心。',
              explainEn: '12 + 12 = 24 minutes! Space explorers rely on calm patience.',
              reflectionPrompt: '稍候片刻，准备确认火星红岩的巡逻地形情报。',
              reflectionPromptEn: 'Pause briefly, then confirm where Martian beasts patrol.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 40 }
            },
            {
              title: '第 3 阶 · 红岩巡防',
              titleEn: 'Stage 3 · Ridge Alert',
              q: '火星红岩基地外围的普通怪兽（铁蝎与熔岩傀儡）栖息在哪里？',
              qEn: 'Where do Martian Crawlers & Canyon Golems spawn?',
              options: [
                { text: '四周起伏的红岩山区与高地山脊', textEn: 'Surrounding Martian mountain ridges & rocky highlands' },
                { text: '深海珊瑚礁里', textEn: 'Deep ocean coral reefs' },
                { text: '竹林小船上', textEn: 'Bamboo river boats' }
              ],
              correctIndex: 0,
              wrongHints: ['', '火星现在还没有蓝色大海和珊瑚礁哦。', '竹林小船留在地球的河谷与江南啦！'],
              wrongHintsEn: ['', 'No deep ocean reefs on Mars’s red desert!', 'Bamboo river boats belong back on Earth!'],
              explain: '没错！翻越基地四周的高山沙丘即可猎杀火系与土系怪兽获取炎晶！',
              explainEn: 'Correct! Climb the surrounding Martian ridges to battle Crawlers and Golems.',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 85, xp: 120, items: { herb_magma_flower: 1, essence_fire: 1 }, clue: WORLD_CLUES.clue_mrs_1 }
        },
        {
          id: 'npc_mrs_botanist',
          name: '生态舱植物学家 · 莉娜',
          nameEn: 'Bio-Dome Botanist · Lina',
          role: '火星炎花学者',
          roleEn: 'Martian Flora Expert',
          x: -20,
          z: 26,
          locationHint: '西侧生态培养舱穹顶旁',
          locationHintEn: 'Beside the western Bio-Dome greenhouse',
          coatColor: 0x4b9c7a,
          hatColor: 0xfff0c2,
          question: '采集「火星炎晶花」可同时为角色恢复多少气血与灵力？',
          questionEn: 'How much HP & MP does Mars Magma Bloom restore?',
          options: [
            { text: '95 气血与 50 灵力', textEn: '95 HP and 50 MP' },
            { text: '1 气血与 0 灵力', textEn: '1 HP and 0 MP' },
            { text: '会立刻眩晕', textEn: 'Causes Stun' }
          ],
          correctIndex: 0,
          explain: '正确！遇到火星高温山岭记得顺手采摘炎晶花补给！',
          explainEn: 'Right! Magma Blooms provide 95 HP and 50 MP.',
          stages: [
            {
              title: '第 1 阶 · 耐热之花',
              titleEn: 'Stage 1 · Desert Bloom',
              q: '火星白天气温很冷、沙尘很大，生态舱周围的炎晶花是怎么在岩石间活下来的？',
              qEn: 'Mars is dusty and harsh—how do Magma Blooms survive among the red rocks?',
              options: [
                { text: '深扎岩缝吸收地热与微弱阳光水汽', textEn: 'Anchoring deep in rock cracks for geothermal warmth' },
                { text: '每天点外卖喝奶茶', textEn: 'Ordering milk tea delivery' },
                { text: '靠吵架保持体温', textEn: 'Arguing to stay warm' }
              ],
              correctIndex: 0,
              wrongHints: ['', '哈哈，火星上可没有外卖小哥呀！', '植物可不会吵架，它们靠扎根大地坚持！'],
              wrongHintsEn: ['', 'Haha, no food delivery rovers on Mars!', 'Plants don’t argue—they root deeply and endure!'],
              explain: '像小花一样在逆境里扎根吸收营养，也是成长的秘密！',
              explainEn: 'Just like resilient flowers, deep roots keep us steady!',
              reflectionPrompt: '去附近摘一朵火星炎晶花观察它的晶瓣，然后回来找莉娜。',
              reflectionPromptEn: 'Gather a nearby Magma Bloom and return to Lina.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 生态能量账',
              titleEn: 'Stage 2 · Energy Math',
              q: '1 朵炎晶花可以回 50 灵力。如果在魔王战中用了 3 朵，总共恢复多少灵力？',
              qEn: '1 Magma Bloom restores 50 MP. How much MP do 3 Blooms restore in a boss fight?',
              options: [
                { text: '150 点灵力', textEn: '150 MP' },
                { text: '100 点灵力', textEn: '100 MP' },
                { text: '53 点灵力', textEn: '53 MP' }
              ],
              correctIndex: 0,
              wrongHints: ['', '100 是 2 朵的量哦，再加 1 朵 50！', '50 + 3 才等于 53，这里是 50 × 3 呢。'],
              wrongHintsEn: ['', '100 is only 2 blooms—add one more 50!', '50 + 3 is 53, but we used 50 × 3!'],
              explain: '50 × 3 = 150！算对能量就能放心地释放大招了。',
              explainEn: '50 × 3 = 150 MP! Smart budgeting powers your strongest spells.',
              reflectionPrompt: '把算好的笔记放进心里，准备最后一道药性确认。',
              reflectionPromptEn: 'Keep that math in mind for Lina’s final check.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 40 }
            },
            {
              title: '第 3 阶 · 炎晶档案',
              titleEn: 'Stage 3 · Bloom Survey',
              q: '采集「火星炎晶花」可同时为角色恢复多少气血与灵力？',
              qEn: 'How much HP & MP does Mars Magma Bloom restore?',
              options: [
                { text: '95 气血与 50 灵力', textEn: '95 HP and 50 MP' },
                { text: '1 气血与 0 灵力', textEn: '1 HP and 0 MP' },
                { text: '会立刻眩晕', textEn: 'Causes Stun' }
              ],
              correctIndex: 0,
              wrongHints: ['', '刚才还说过 1 朵就能回 50 灵力哦，再选一次！', '炎晶花是珍贵补品，不会让你眩晕的！'],
              wrongHintsEn: ['', 'Remember we just calculated 50 MP per bloom!', 'Magma Blooms heal you—they never cause stun!'],
              explain: '正确！遇到火星高温山岭记得顺手采摘炎晶花补给！',
              explainEn: 'Right! Magma Blooms provide 95 HP and 50 MP.',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 85, xp: 120, items: { herb_magma_flower: 1, essence_earth: 1 }, clue: WORLD_CLUES.clue_mrs_2 }
        },
        {
          id: 'npc_mrs_observer',
          name: '裂隙矿脉观测员',
          nameEn: 'Rift Vein Observer',
          role: '炽焰战史官',
          roleEn: 'Pyro Lorekeeper',
          x: 8.5,
          z: -4.5,
          locationHint: '火星金字塔东前方观测空地',
          locationHintEn: 'On open ground just east-front of the Mars Pyramid entrance',
          coatColor: 0x8c2e20,
          hatColor: 0xffc857,
          question: '金字塔后方的大Boss「地心炽焰魔君」专属掉落哪一套 6 件神装？',
          questionEn: 'Which 6-piece set drops from the Abyssal Magma Overlord?',
          options: [
            { text: '炽焰族 · 地心熔岩套装与地心焰核', textEn: 'Pyro · Magma Core Set & Abyssal Magma Core' },
            { text: '木质钓鱼竿一套', textEn: 'Wooden fishing gear' },
            { text: '白色厨师帽', textEn: 'White chef hat' }
          ],
          correctIndex: 0,
          explain: '答对了！集齐 3 条线索后，前往金字塔后方挑战炎狱霸主吧！',
          explainEn: 'Spot on! Defeat Abyssal Magma Overlord behind the grand pyramid!',
          stages: [
            {
              title: '第 1 阶 · 水晶共振',
              titleEn: 'Stage 1 · Crystal Link',
              q: '火星光体长老告诉{hero}，为什么火星人的灵性科技既强大又不污染星球？',
              qEn: 'Why is the Light Martians’ technology both powerful and zero-pollution?',
              options: [
                { text: '因为他们与纯净的「水晶能量」和谐共振', textEn: 'They resonate harmoniously with pure Crystal Energy' },
                { text: '因为他们天天烧煤炭', textEn: 'Because they burn coal all day' },
                { text: '因为火星上只有塑料垃圾', textEn: 'Because Mars only uses plastic' }
              ],
              correctIndex: 0,
              wrongHints: ['', '烧煤炭只会制造更多黑烟和污染哦！', '塑料垃圾可做不出光之圣城呀。'],
              wrongHintsEn: ['', 'Burning coal causes heavy smoke and pollution!', 'Plastic waste certainly can’t power a city of light!'],
              explain: '正是！这也是为什么火星通往下一站「七彩水晶世界」。',
              explainEn: 'Exactly! That is why Mars connects toward Rainbow Crystal World.',
              reflectionPrompt: '看看火星金字塔旁的彩蛋星门与群山，稍歇后再来吧！',
              reflectionPromptEn: 'Gaze at the Martian pyramid and dunes before Stage 2.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 攻防对比',
              titleEn: 'Stage 2 · Set Strategy',
              q: '精灵 6 件套跑得最快，而炽焰 6 件套攻击力最高！面对高血量但速度慢的傀儡，选哪种打法更聪明？',
              qEn: 'Sylvan gear gives top speed, while Pyro gives top ATK. Against a slow, high-HP golem, what helps break through?',
              options: [
                { text: '提升攻击爆发（如炽焰装备或火系技能）迅速破防', textEn: 'Boost ATK burst (Pyro gear/fire skills) to break high HP' },
                { text: '原地发呆等它自己投降', textEn: 'Stand idle waiting for it to surrender' },
                { text: '把武器全卸掉空手上去', textEn: 'Unequip your weapon and fight bare-handed' }
              ],
              correctIndex: 0,
              wrongHints: ['', '熔岩傀儡可不会自己投降呀！', '把武器卸掉攻击力会大幅下降，太吃亏啦。'],
              wrongHintsEn: ['', 'Lava golems won’t surrender on their own!', 'Unequipping your weapon hurts your damage output!'],
              explain: '很棒的战术眼光！根据敌人弱点选装备，比死磕更聪明。',
              explainEn: 'Great strategy! Matching gear to each enemy beats brute force.',
              reflectionPrompt: '准备好了就来回答炽焰战史官的最后一问吧！',
              reflectionPromptEn: 'Ready for the Pyro Lorekeeper’s final question!',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 焰核密令',
              titleEn: 'Stage 3 · Magma Set',
              q: '金字塔后方的大Boss「地心炽焰魔君」专属掉落哪一套 6 件神装？',
              qEn: 'Which 6-piece set drops from the Abyssal Magma Overlord?',
              options: [
                { text: '炽焰族 · 地心熔岩套装与地心焰核', textEn: 'Pyro · Magma Core Set & Abyssal Magma Core' },
                { text: '木质钓鱼竿一套', textEn: 'Wooden fishing gear' },
                { text: '白色厨师帽', textEn: 'White chef hat' }
              ],
              correctIndex: 0,
              wrongHints: ['', '岩浆里可钓不到鱼呀，再猜！', '厨师帽在角色试衣间，不在火山魔王身上哦。'],
              wrongHintsEn: ['', 'You can’t fish inside lava—try again!', 'Chef hats aren’t dropped by magma lords!'],
              explain: '答对了！集齐 3 条线索后，前往金字塔后方挑战炎狱霸主吧！',
              explainEn: 'Spot on! Defeat Abyssal Magma Overlord behind the grand pyramid!',
              cooldownMs: 0,
              stageReward: { gold: 0, xp: 0 }
            }
          ],
          rewards: { gold: 95, xp: 135, items: { crystal_pyro: 1 }, clue: WORLD_CLUES.clue_mrs_3 }
        },
        {
          id: 'npc_mrs_elder',
          name: '火星光体长老 · 星澜',
          nameEn: 'Martian Light Elder · Xinglan',
          role: '水晶共振引路人',
          roleEn: 'Crystal Resonance Elder',
          x: -10,
          z: 16,
          robeColor: 0xa78bfa,
          accentColor: 0x38bdf8,
          greeting: '当你学会穿透荒凉表象，就会看见红岩之上流光浮动的火星圣城。',
          greetingEn: 'Look past barren red dust, and the luminous crystal city of Mars reveals itself.',
          stages: [
            {
              title: '第 1 阶 · 双态洞察',
              titleEn: 'Stage 1 · Dual-State Sight',
              q: '为什么同一颗火星，在“物质视角”下是一片荒漠，开启“高维灵视”后却能看见光体城市？',
              qEn: 'Why does Mars look barren under a purely material lens yet reveal a luminous city under Spirit Sight?',
              options: [
                { text: '只看表象容易忽略隐藏的秩序，提升感知力才能看见更深层的真实', textEn: 'Surface appearances hide deeper harmony until perception deepens' },
                { text: '因为火星人每天早上把房子拆了', textEn: 'Because Martians pack away their houses every morning' },
                { text: '因为探测车镜头忘记擦灰了', textEn: 'Because rovers forgot to wipe their lenses' }
              ],
              correctIndex: 0,
              wrongHints: ['', '光体城市并非砖石搭建，也不会每天拆掉哦！', '这不只是灰尘的问题，而是观察维度的提升。'],
              wrongHintsEn: ['', 'Luminous cities aren’t torn down each morning!', 'It’s about deepening perception, not dusty lenses!'],
              explain: '科学探索与心灵洞察都告诉我们：不要被第一眼的表象局限！',
              explainEn: 'Both science and insight remind us: never stop at surface appearances!',
              reflectionPrompt: '去红岩边采些炎晶花或观察矿脉，稍后再来聆听水晶的秘密。',
              reflectionPromptEn: 'Explore the red ridges for a bit before the next stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 能源共振',
              titleEn: 'Stage 2 · Clean Resonance',
              q: '火星光体文明为何能既拥有星际科技、又不破坏红色星球的生态？',
              qEn: 'How does the Martian light civilization enjoy advanced tech without polluting their planet?',
              options: [
                { text: '与自然水晶能量和谐共振，追求低耗与再生而非掠夺', textEn: 'Harmonizing with crystal resonance and sustainable regeneration' },
                { text: '把垃圾全倒进黑洞里不管了', textEn: 'Dumping all waste into black holes' },
                { text: '完全不用任何工具', textEn: 'Refusing all tools forever' }
              ],
              correctIndex: 0,
              wrongHints: ['', '制造更多垃圾并不是长久之道哦。', '他们善用科技，只是懂得节制与共生。'],
              wrongHintsEn: ['', 'Hiding waste isn’t true sustainability!', 'They use technology—with wisdom and balance.'],
              explain: '善用能源并与自然共生，正是 2076 年地球最需要学会的功课。',
              explainEn: 'Using energy in harmony with nature is Earth’s vital lesson for 2076.',
              reflectionPrompt: '准备好连通七彩水晶维度了吗？来做最后一次校准吧。',
              reflectionPromptEn: 'Ready to align the beam toward Rainbow Crystal World?',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 50 }
            },
            {
              title: '第 3 阶 · 水晶光路',
              titleEn: 'Stage 3 · Crystal Beam',
              q: '火星金字塔能源柱即将为你打开通往「七彩水晶世界」的光路，那里最考验什么品质？',
              qEn: 'The Martian spire opens the beam to Rainbow Crystal World. What quality does it test most?',
              options: [
                { text: '戒除急躁、逐日专注修炼的定力（七脉轮专注力）', textEn: 'Anti-rush patience and unbreakable daily focus' },
                { text: '比谁点鼠标最快', textEn: 'Fastest mouse-clicking speed' },
                { text: '比谁记住最多广告语', textEn: 'Memorizing the most ad slogans' }
              ],
              correctIndex: 0,
              wrongHints: ['', '水晶修炼最忌讳急功近利地狂点哦！', '当然不是记住广告语啦！'],
              wrongHintsEn: ['', 'Crystal mastery rejects frantic clicking!', 'Definitely not memorizing ads!'],
              explain: '愿你在七彩水晶世界中修得七轮定力，光路已在前方亮起！',
              explainEn: 'May you build unshakeable clarity across all seven crystal chakras!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 95, xp: 135, items: { herb_magma_flower: 2 }, clue: WORLD_CLUES.clue_mrs_4 }
        }
      ],
      herbs: [
        { id: 'mrs_h1', itemId: 'herb_magma_flower', x: 24, z: 12 },
        { id: 'mrs_h2', itemId: 'herb_magma_flower', x: -34, z: 18 },
        { id: 'mrs_h3', itemId: 'herb_bell', x: 12, z: -8 },
        { id: 'mrs_h4', itemId: 'herb_magma_flower', x: -46, z: -32 },
        { id: 'mrs_h5', itemId: 'herb_mint', x: 46, z: -26 },
        { id: 'mrs_h6', itemId: 'herb_magma_flower', x: 48, z: 36 }
      ],
      beasts: [
        // 火星周边山区
        { instanceId: 'mrs_mtn_crawler_nw', beastId: 'mars_rock_crawler', placement: 'ground', x: -62, z: -44, patrolRadius: 8.5, speed: 0.56, aggroRadius: 9.2 },
        { instanceId: 'mrs_mtn_golem_ne', beastId: 'canyon_golem', placement: 'ground', x: 64, z: -40, patrolRadius: 8.0, speed: 0.46, aggroRadius: 9.5 },
        { instanceId: 'mrs_mtn_crawler_se', beastId: 'mars_rock_crawler', placement: 'ground', x: 62, z: 48, patrolRadius: 8.5, speed: 0.58, aggroRadius: 9.2 },
        { instanceId: 'mrs_mtn_golem_sw', beastId: 'canyon_golem', placement: 'ground', x: -58, z: 52, patrolRadius: 8.0, speed: 0.48, aggroRadius: 9.5 },
        // 外围补充：东南西北四面红岩平原（每图至少 8 只）
        { instanceId: 'mrs_plain_n', beastId: 'mars_rock_crawler', placement: 'ground', x: 5, z: -80, patrolRadius: 8.5, speed: 0.57, aggroRadius: 9.2 },
        { instanceId: 'mrs_plain_s', beastId: 'canyon_golem', placement: 'ground', x: 0, z: 82, patrolRadius: 8.0, speed: 0.47, aggroRadius: 9.5 },
        { instanceId: 'mrs_plain_w', beastId: 'canyon_golem', placement: 'ground', x: -82, z: 0, patrolRadius: 8.0, speed: 0.47, aggroRadius: 9.5 },
        { instanceId: 'mrs_plain_e', beastId: 'mars_rock_crawler', placement: 'ground', x: 84, z: 4, patrolRadius: 8.5, speed: 0.57, aggroRadius: 9.2 }
      ]
    },

    'oriental-cyberpunk-world': {
      mapId: 'oriental-cyberpunk-world',
      pageFile: 'oriental-cyberpunk-world.html',
      title: '托利托 · 东方赛博世界',
      titleEn: 'Tolito · Oriental Cyberpunk',
      accentColor: '#00f5d4',
      spawnPos: { x: 0, z: 58 },
      clueIds: ['clue_cyb_1', 'clue_cyb_2', 'clue_cyb_3', 'clue_cyb_4'],
      nextPortalFile: 'egypt-giza-world.html',
      nextPortalZh: '埃及吉萨金字塔',
      nextPortalEn: 'Giza Pyramids, Egypt',
      skyAircraftEncounter: true,
      skyEncounterAltitude: 4.5,
      skyEncounterRadius: 9.2,
      merchant: {
        x: 6.5,
        z: 54,
        name: '托利托黑市补给商',
        nameEn: 'Tolito Cyber Broker',
        roofColor: 0x1a3458,
        accentColor: 0x00f5d4
      },
      boss: {
        instanceId: 'boss_cyber_overlord',
        requiresClues: true,
        beastId: 'cyber_overlord',
        requiresAllNpcs: true,
        requiresCustomCheck: 'cyberAlarmTriggered',
        x: 0,
        z: -26.5,
        flyOffsetY: 2.0,
        patrolRadius: 1.5,
        speed: 0.46,
        aggroRadius: 8.5,
        locationHint: '天枢紫禁殿平台 · 地下图书馆警报截杀区',
        locationHintEn: 'Imperial Hall · Underground Library Interceptor Zone'
      },
      finaleBoss: {
        instanceId: 'boss_cyber_finale_trio',
        beastId: 'cyber_finale_darry',
        requiresBossClear: 'boss_celestial_guardian',
        requiresClues: false,
        useBunkerPortal: true,
        x: 0,
        z: 22,
        flyOffsetY: 12,
        patrolRadius: 4.5,
        speed: 0.55,
        aggroRadius: 11.0,
        locationHint: '云顶宝塔正前方 · 三束曙光地堡入口 (Lv.120 / Lv.110×2)',
        locationHintEn: 'Cloudtop Pagoda Plaza · Dawn Beams Bunker Entrance (Lv.120 / Lv.110×2)'
      },
      npcs: [
        {
          id: 'npc_cyb_youth_duo',
          name: '觉醒少年社',
          nameEn: 'Awaken Youth Club',
          role: '第一站 · 线下学习社与电子书库线索',
          roleEn: 'Stop 1 · Awaken Youth Club & HH Clue',
          x: -6.2,
          z: 48.0,
          locationHint: '托利托青龙大街西侧（第一站）',
          locationHintEn: 'West lane of Qinglong Ave, Tolito (Stop 1)',
          coatColor: 0x19426e,
          hatColor: 0x00f5d4,
          question: '为什么高空航道嗡嗡作响而地上却看不见小动物？',
          questionEn: 'Why do drones patrol high above while streets have zero beasts?',
          options: [
            { text: '人类害怕病毒与犯错，把自己锁进科技壳里；需要升空拦截飞行器开战', textEn: 'Fear locked citizens in tech shells; fly up to intercept sky craft!' },
            { text: '小动物去火星开演唱会了', textEn: 'Animals moved to Mars for concerts' },
            { text: '街道禁止一切声音', textEn: 'Streets ban sound' }
          ],
          correctIndex: 0,
          explain: '没错！现在零七与小葵正式加入你的冒险小队！',
          explainEn: 'Right! Zero-7 & Xiao Kui now join your party across Tolito & battles!',
          stages: [
            {
              title: '第 1 阶 · 走出铁壳',
              titleEn: 'Stage 1 · Stepping Outside',
              q: '你好！我是零七，旁边是小葵——我们在托利托办了一家不让 AI 代写的线下学习社。你看整条霓虹街上：为什么只有戴头罩与坐胶囊的市民，却一只野生小怪都没有？',
              qEn: 'Hi! I’m Zero-7 and this is Xiao Kui—we run an offline study club in Tolito. Look along the street: why are there only visor-wearing citizens and zero ground monsters?',
              options: [
                { text: '因为大家被病毒谣言与“零失误”灌输，锁进防护壳与高空航道里；必须飞上高空才会撞见巡逻飞行器开战！', textEn: 'Fear and "zero-error" conditioning pushed life into sealed shells—you must fly up to intercept sky craft!' },
                { text: '因为小怪全躲在地铁里打游戏', textEn: 'Monsters are gaming in subways' },
                { text: '因为地球取消了白天和黑夜', textEn: 'Earth cancelled day and night' }
              ],
              correctIndex: 0,
              wrongHints: ['', '地铁里可没有野兽，抬头看看头顶不断掠过的机械飞行器！', '托利托依然有昼夜和霓虹雨夜呢。'],
              wrongHintsEn: ['', 'Look overhead at the patrolling mechanical skycraft!', 'Tolito still cycles twilight, day, and neon night!'],
              explain: '说到了点子上！在赛博城，想靠战斗磨炼配合，就得穿起飞行翼升空迎战高空飞行器。',
              explainEn: 'Bullseye! Equip flight wings and soar upward whenever you want aerial combat here.',
              reflectionPrompt: '去街道旁采一瓶纳米修复液，看看高空飞船再回来找我们！',
              reflectionPromptEn: 'Gather a Nano Repair Cell nearby and spot the skycraft above!',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 40 }
            },
            {
              title: '第 2 阶 · 封禁书库的 HH',
              titleEn: 'Stage 2 · Banned Library HH',
              q: '其实我和小葵最近从系统封禁的旧电子图书馆边缘，恢复了一段写着「HH」的残破索引——传说只有先辈「HH」知道如何让人类走出精神铁壳、重新亲近自然。要是全班十个人遇到难题都直接抄 AI 答案，哪件东西最先消失？',
              qEn: 'Xiao Kui and I recovered a banned library index marked "HH"—rumored to hold the key for humanity to leave its tech shell. If ten kids copy one AI answer, what disappears first?',
              options: [
                { text: '属于每个人自己的好奇提问、纠错勇气与独立判断力', textEn: 'Each young thinker’s own curiosity, mistake-fixing grit, and independent judgment' },
                { text: '电脑屏幕的亮度', textEn: 'Screen brightness' },
                { text: '云轨列车的速度', textEn: 'Maglev train speed' }
              ],
              correctIndex: 0,
              wrongHints: ['', '屏幕再亮也点不亮借来的思考哦！', '云轨速度跟我们动不动脑筋没关系呢。'],
              wrongHintsEn: ['', 'A bright screen never replaces thinking for yourself!', 'Train speeds don’t think for humans!'],
              explain: '太对啦！我们俩决定立刻收拾好工具，正式加入{hero}的队伍一起查出「HH」到底是谁！',
              explainEn: 'Yes! That’s why we’re packing up to join {hero}’s party and track down "HH" together!',
              reflectionPrompt: '稍等片刻，零七和小葵正在穿戴随行装备准备入队！',
              reflectionPromptEn: 'Just a moment—Zero-7 and Xiao Kui are gearing up to follow you!',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 50 }
            },
            {
              title: '第 3 阶 · 组队向空中花园进发',
              titleEn: 'Stage 3 · Party Joined · Sky Garden',
              q: '（组队确认）零七与小葵已准备好：今后在赛博都市与洪崖洞漫游时我们的身影会一直跟在你身后，且所有赛博战斗都会自动并肩参战！下一站听说高处「空中花园」住着一位隐士玄微子，我们怎么上去最快？',
              qEn: '(Party Ready) Zero-7 & Xiao Kui will now follow beside you in Tolito & Hongyadong and fight in all Cyber battles! How do we reach Hermit Xuanweizi in the 38m Sky Garden?',
              options: [
                { text: '搭乘东侧「LED 观光电梯」直升 38m 二层空中花园找玄微子！', textEn: 'Ride the eastern Panoramic Elevator straight up to the 38m Sky Garden deck!' },
                { text: '挖穿地心隧道', textEn: 'Dig through Earth’s core' },
                { text: '原地等待明天太阳', textEn: 'Wait motionless until tomorrow' }
              ],
              correctIndex: 0,
              wrongHints: ['', '空中花园在 38 米高空呢，观光电梯就在大道右侧闪着青色霓虹！', '走起来！电梯每 4 秒就停靠一次，去 38m 空中花园看看吧。'],
              wrongHintsEn: ['', 'The Sky Garden stands 38m above! Look for the glowing Panoramic Elevator on the east avenue.', 'Let’s move—ride the elevator up to 38m!'],
              explain: '🤝 组队成功！零七与小葵已跟上你的脚步！搭乘观光电梯去 38m 空中花园拜访「玄微子」吧！',
              explainEn: '🤝 Party Joined! Zero-7 & Xiao Kui are right behind you—head to the 38m Sky Garden via the elevator!',
              cooldownMs: 0,
              stageReward: { gold: 40, xp: 60 }
            }
          ],
          rewards: { gold: 90, xp: 130, items: { herb_cyber_cell: 1, essence_metal: 1 }, clue: WORLD_CLUES.clue_cyb_1 }
        },
        {
          id: 'npc_cyb_xuanweizi',
          name: '空中花园隐士 · 玄微子',
          nameEn: 'Sky Garden Hermit · Xuanweizi',
          role: '第二站 · 呼吸静心与洪崖秘道导师',
          roleEn: 'Stop 2 · Box Breathing & Secret Tunnel Guide',
          x: 45.5,
          z: -4.0,
          fixedY: 38.0,
          locationHint: '乘东侧观光电梯至 Y=38m 空中花园中央（第二站）',
          locationHintEn: 'Take East Elevator to Y=38m Sky Garden Center (Stop 2)',
          coatColor: 0x206864,
          hatColor: 0xb8fff0,
          question: '每日练习 2 分钟箱式呼吸（Box Breathing 4-4-4-4）能为战斗带来什么增益？',
          questionEn: 'What daily battle buff does 2 minutes of 4-4-4-4 Box Breathing provide?',
          options: [
            { text: '提供当日全部战斗 +30% 灵力上限，并增强精神控制与抗干扰定力', textEn: '+30% Max MP across all battles that day and +50% Mental Control resistance' },
            { text: '让角色变成石头不能动', textEn: 'Turns player to stone' },
            { text: '清空所有金币', textEn: 'Clears all gold' }
          ],
          correctIndex: 0,
          explain: '正是！呼吸稳住了，心神就不受算法和恐惧控制。去洪崖洞桥洞找墨匠拿 HH 钥匙吧！',
          explainEn: 'Exact! Steady breath frees your mind from fear and noise. Seek Master Mo under Hongyadong Bridge!',
          stages: [
            {
              title: '第 1 阶 · 社区里的呼吸行者',
              titleEn: 'Stage 1 · Breath Against Noise',
              q: '难得有没被胶囊和虚拟画面困住的孩子登上这片空中花园。我正带着一群修行与瑜伽伙伴在各社区教大家「呼吸法」——当焦虑、愤怒或想无脑刷屏时，为什么先调节呼吸能重启大脑理智？',
              qEn: 'How rare to see youth climb above the neon pods! My community yoga & mindfulness circle teaches breathing across Tolito. Why does slow rhythmic breathing calm panic and impulse?',
              options: [
                { text: '稳定深呼吸会激活副交感神经，让心率平缓，使前额叶重新夺回情绪舵盘', textEn: 'Rhythmic breathing calms the nervous system and restores calm executive focus' },
                { text: '因为吸气能直接发电', textEn: 'Because inhaling generates electricity' },
                { text: '因为憋气越久成绩越高', textEn: 'Because holding breath forever raises grades' }
              ],
              correctIndex: 0,
              wrongHints: ['', '虽然不发电，但呼吸真的是人体自带的免费“情绪稳压器”！', '不需要硬憋到难受哦，柔和均匀地呼吸才对！'],
              wrongHintsEn: ['', 'Breathing doesn’t make electricity, yet it IS your body’s built-in calm regulator!', 'Never strain—gentle steady rhythm is the key!'],
              explain: '悟性极佳！把注意力从屏幕拉回一呼一吸，你就已经在重新连接自己的内心。',
              explainEn: 'Keen insight! Returning awareness to a single breath reconnects you with yourself.',
              reflectionPrompt: '闭眼听听高空花园的风声，稍后我来传授你 4-4-4-4「箱式呼吸法」。',
              reflectionPromptEn: 'Feel the high-garden breeze; next I’ll teach you 4-4-4-4 Box Breathing.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 箱式呼吸 4-4-4-4',
              titleEn: 'Stage 2 · Box Breathing 4-4-4-4',
              q: '来算一笔节律账：所谓「箱式呼吸（Box Breathing）」就像画一个四边相等的正方形——吸气 4 秒、屏息 4 秒、呼气 4 秒、停顿 4 秒。那么每完成 1 轮完整呼吸是几秒？如果每日坚持练习 2 分钟（120 秒），大约刚好完成几轮（含半轮）稳心循环？',
              qEn: 'In Box Breathing (4s Inhale · 4s Hold · 4s Exhale · 4s Rest), how long is one cycle—and how many full 16s cycles fit inside a 2-minute (120s) daily session?',
              options: [
                { text: '每轮 16 秒；2 分钟刚好约 7.5 轮（7 轮多），足以令当日灵力上限 +30%！', textEn: '16s per cycle; ~7.5 cycles in 2 minutes—unlocking +30% Max MP & Mental Control!' },
                { text: '每轮 8 秒；2 分钟完成 20 轮', textEn: '8s per cycle; 20 cycles' },
                { text: '每轮 60 秒；只需 1 轮', textEn: '60s per cycle; 1 cycle' }
              ],
              correctIndex: 0,
              wrongHints: ['', '把正方形四条边加起来：4 + 4 + 4 + 4 = ？然后再拿 120 ÷ 它试试看！', '4 个 4 秒加在一起是 16 秒，不是 60 秒哦！'],
              wrongHintsEn: ['', 'Add all 4 sides of the box: 4 + 4 + 4 + 4 = ?, then divide 120 by it!', 'Four sides of 4s equal 16s, not 60s!'],
              explain: '算得清清楚楚！等会儿我会为你点亮「静心呼吸练习小程序」，以后每天练 2 分钟，当天所有战斗灵力上限直接 +30% 且大幅抵抗精神控制！',
              explainEn: 'Spot on! Next I’ll unlock the Mindful Breathing mini-app—2 minutes daily gives +30% Max MP & +50% Mental Control!',
              reflectionPrompt: '再深吸一口草木清香，准备打开洪崖洞的隐秘线索。',
              reflectionPromptEn: 'One calm breath before learning where HH’s key rests.',
              cooldownMs: 180000,
              stageReward: { gold: 40, xp: 55 }
            },
            {
              title: '第 3 阶 · 洪崖洞墨匠线索',
              titleEn: 'Stage 3 · Tinker Mo & Sky Garden Portal',
              q: '（习法与指路）听完这一段话后，我将立刻教给你箱式呼吸小程序，并在我身旁这片 Y=38m 空中花园空地上为你打开通往「洪崖洞」的时空通道！你可知道「HH」当年那把关键的钥匙此刻在谁手中？',
              qEn: '(Unlocking Breathing & Portal) Once you finish, I will launch the Box Breathing mini-app and open the Hongyadong Time Portal right beside me here on the Y=38m Sky Garden clearing! Who currently safeguards HH’s brass key?',
              options: [
                { text: '洪崖洞千厮门桥洞下坚守榫卯手艺的老匠人「墨匠」', textEn: 'Tinker Mo, the traditional mortise-and-tenon woodworker under Hongyadong Bridge' },
                { text: '高空无人战机的程序里', textEn: 'Inside a patrol drone’s firmware' },
                { text: '三位超级富豪的口袋里', textEn: 'Inside the oligarchs’ pockets' }
              ],
              correctIndex: 0,
              wrongHints: ['', '冷冰冰的无人机可不懂守候旧日信念，去桥洞找那位真正用双手造物的老匠人！', '三位富豪最想掩盖 HH 的一切，钥匙怎么会在他们身上呢。'],
              wrongHintsEn: ['', 'Look beneath Hongyadong’s great bridge arch for an artisan who builds with wood and bare hands!', 'The oligarchs tried to erase HH—they never held Mo’s key.'],
              explain: '🌬️ 玄微子轻拂长袖：静心呼吸法已解锁！通往洪崖洞的时空通道也已在我身旁的空中花园空地上显现，完成两分钟箱式呼吸即可就近踏入穿越前往找墨匠！',
              explainEn: '🌬️ Box Breathing unlocked & the Hongyadong Time Portal has appeared right beside Xuanweizi on the Sky Garden clearing!',
              cooldownMs: 0,
              stageReward: { gold: 50, xp: 80 }
            }
          ],
          rewards: { gold: 100, xp: 150, items: { herb_bell: 2, essence_water: 1 }, clue: WORLD_CLUES.clue_cyb_2 }
        },
        {
          id: 'npc_cyb_roboshop',
          name: '大学街机器人店掌柜 · 阿哲',
          nameEn: 'University Ave Robot-Shop Owner · Ah-Zhe',
          role: '第四站 · 售卖机器人的店主与 U of T 往事',
          roleEn: 'Stop 4 · Human Robot Merchant & Heritage Box',
          x: -20.0,
          z: 18.0,
          locationHint: '托利托「大学街（University Ave · 原 U of T）」西侧机器人商店（第四站）',
          locationHintEn: 'West University Ave Robot Shop (Former U of T, Stop 4)',
          coatColor: 0x3b3578,
          hatColor: 0x6ce8ff,
          question: '如何才能解开爷爷留下的祖传机器人密盒并找到 Harry Hinton 全息影像？',
          questionEn: 'How do you open Grandfather’s locked robot box and find Harry Hinton’s hologram?',
          options: [
            { text: '先去洪崖洞桥洞找墨匠拿到古铜钥匙开启密盒，再依地图破解前 U of T 地下图书馆密码', textEn: 'Use Master Mo’s key from Hongyadong to open the box, then decrypt Former U of T Underground Library' },
            { text: '花钱向 Darry Aurt 买密码', textEn: 'Buy the code from Darry Aurt' },
            { text: '用激光锯切开', textEn: 'Saw it open with a laser' }
          ],
          correctIndex: 0,
          explain: '对！快拿着密盒与墨匠钥匙开启祖父的遗言地图吧！',
          explainEn: 'Yes! Use Master Mo’s key on the Heritage Box to reveal the Underground Library!',
          stages: [
            {
              title: '第 1 阶 · 消失的大学街',
              titleEn: 'Stage 1 · A Street Without Campus',
              q: '欢迎进店坐坐！我其实也是玄微子老师呼吸社区的追随者。听了刚才全城播报的警告，很多年轻人跑来问我「多伦多大学（U of T）」在哪——你知道为什么整条 University Street 只剩下一块路牌了吗？',
              qEn: 'Welcome! I also practice breathing in Xuanweizi’s community. Many asked about "U of T" after the city broadcast—why is U of T only a street name in Tolito today?',
              options: [
                { text: '因为 40 年前（2036 年），人们迷信 AI 能替所有人思考和教学，所有真实大学全部被 AI 取消取代了', textEn: '40 years ago (2036), AI replaced every university, leaving only the street name behind' },
                { text: '因为大学集体搬去海底了', textEn: 'Universities moved under the ocean' },
                { text: '因为这城市从没建过学校', textEn: 'There were never any schools here' }
              ],
              correctIndex: 0,
              wrongHints: ['', '多伦多地面上真真切切有过百年学府，直到 40 年前被寡头的“AI 取代教育计划”拆除了！', '大学街这个名字本身就证明这里曾书声琅琅呀。'],
              wrongHintsEn: ['', 'Real campuses stood here until oligarchs abolished universities 40 years ago!', 'The very name "University Street" remembers what used to stand here!'],
              explain: '唉，没错……当人类觉得不再需要一起讨论、辩论和犯错成长时，大学就变成了只剩路牌的回忆。',
              explainEn: 'Sadly true… when society thought learning only meant downloading instant answers, real campuses vanished.',
              reflectionPrompt: '看看橱窗里老式齿轮机器人零件，听我讲讲爷爷留下的遗物。',
              reflectionPromptEn: 'Check the vintage clockwork bot beside you—next I’ll share my grandfather’s secret.',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 50 }
            },
            {
              title: '第 2 阶 · 机器人专家爷爷的密盒',
              titleEn: 'Stage 2 · Grandfather’s Sealed Box',
              q: '其实我爷爷五十多年前曾是一位顶尖机器人专家。他在临终前锁好了一只铜铁密盒交给我，只可惜配套钥匙早就流落在外。根据时间算算：如果今天是 2076 年、大学在 40 年前被取消（2036 年），而 HH 最早在 1986 年点亮了深度学习神经网络基础——2076 年距离那场 1986 年的科研火种恰好过去多少年？',
              qEn: 'My grandfather, an early robotics pioneer, left a sealed heritage box whose key was lost long ago. If today is 2076, how many years have passed since HH’s landmark 1986 neural-network paper?',
              options: [
                { text: '刚好过去 90 年（2076 - 1986 = 90）', textEn: '90 years (2076 - 1986 = 90)' },
                { text: '刚好过去 40 年', textEn: '40 years' },
                { text: '刚好过去 50 年', textEn: '50 years' }
              ],
              correctIndex: 0,
              wrongHints: ['', '40 年前是 2036 年取消大学的年份，再往前算到 1986 年试试看！', '50 年前是 2026 年，再往前推 40 年才是 1986 年！'],
              wrongHintsEn: ['', '40 years ago was 2036; subtract 1986 from 2076!', '50 years ago was 2026; count back to 1986!'],
              explain: '没错，2076 − 90 正是 HH 点亮反向传播火种的那一年——爷爷叮嘱我牢牢记住它，说不定地下密室的门锁就和它有关！',
              explainEn: 'Exact—90 years before 2076 is the year HH sparked backpropagation! Hold onto that year—it might unlock something underground!',
              reflectionPrompt: '若你从洪崖洞墨匠那里带回了古铜钥匙，准备当场开启祖传密盒吧！',
              reflectionPromptEn: 'If you brought Master Mo’s brass key from Hongyadong, get ready to unlock the box!',
              cooldownMs: 180000,
              stageReward: { gold: 40, xp: 60 }
            },
            {
              title: '第 3 阶 · 钥匙与密盒重逢',
              titleEn: 'Stage 3 · Key Meets the Heritage Box',
              q: '（开启前 U of T 地下图书馆）这只祖传密盒唯有结合「洪崖洞墨匠托付的古铜钥匙」才能温和打开、而不损毁里面脆弱的纸质地图。为什么不能用暴力激光切割直接破盒？',
              qEn: '(Opening the Heritage Box) Only Tinker Mo’s gentle brass key unlocks Grandfather’s Heritage Box safely. Why shouldn’t we slice it open with a laser?',
              options: [
                { text: '盲目暴力破坏会烧毁里面脆弱的手写线索与前 U of T 地下图书馆地图；顺着纹理用钥匙才能完好读出前人托付', textEn: 'Brute force destroys the fragile handwritten map inside; using the proper key preserves the pioneers’ message!' },
                { text: '因为店主舍不得盒子的铁皮价格', textEn: 'Because the metal box costs too much' },
                { text: '因为钥匙能直接变成飞船', textEn: 'Because the key transforms into a starship' }
              ],
              correctIndex: 0,
              wrongHints: ['', '盒子材质普通，真正珍贵的是里面尘封半个世纪的地图与手写留言！', '哈哈，这只是老手艺人打制的铜钥匙，重点在于耐心对准锁孔。'],
              wrongHintsEn: ['', 'The metal isn’t pricey—the delicate paper map inside is priceless!', 'Haha, it’s an artisan’s brass key made for patient hands!'],
              explain: '📦 我把爷爷留下的「祖传机器人密盒」交给你！如果你已经拿到了墨匠的古铜钥匙，现在就可以当场开启密盒，找到前 U of T 地下图书馆的位置！',
              explainEn: '📦 Here is Grandfather’s Locked Heritage Box! If you hold Master Mo’s Key, unlock it right now to reveal the Former U of T Underground Library!',
              cooldownMs: 0,
              stageReward: { gold: 50, xp: 70 }
            }
          ],
          rewards: { gold: 100, xp: 150, items: { item_hh_box: 1, herb_cyber_cell: 1 }, clue: WORLD_CLUES.clue_cyb_4 }
        }
      ],
      herbs: [
        { id: 'cyb_h1', itemId: 'herb_cyber_cell', x: 6.5, z: 46 },
        { id: 'cyb_h2', itemId: 'herb_cyber_cell', x: -6.5, z: 42 },
        { id: 'cyb_h3', itemId: 'herb_bell', x: 18, z: 18 },
        { id: 'cyb_h4', itemId: 'herb_cyber_cell', x: -16, z: 18 },
        { id: 'cyb_h5', itemId: 'herb_mint', x: 6.5, z: 32 },
        { id: 'cyb_h6', itemId: 'herb_cyber_cell', x: -6.5, z: 32 }
      ],
      beasts: [] // 东方赛博世界地面无常规怪兽，飞起碰到高空飞行器才引发空战
    },

    hongyadong: {
      mapId: 'hongyadong',
      pageFile: 'hongyadong.html',
      title: '洪崖洞 · 桥洞榫卯工坊',
      titleEn: 'Hongyadong · Bridge Joinery Haven',
      accentColor: '#ffaa38',
      spawnPos: { x: 24, z: -11.0 },
      clueIds: ['clue_cyb_3'],
      nextPortalFile: 'oriental-cyberpunk-world.html',
      nextPortalZh: '返回托利托东方赛博',
      nextPortalEn: 'Return to Tolito Cyber City',
      boss: null,
      merchant: {
        x: 16,
        z: -11.5,
        name: '山城百草竹器铺',
        nameEn: 'Cliffside Craft Broker',
        roofColor: 0xb83e26,
        accentColor: 0xffd166
      },
      npcs: [
        {
          id: 'npc_hyd_mo',
          name: '桥洞榫卯老匠 · 墨匠',
          nameEn: 'Bridge-Arch Tinker · Master Mo',
          role: '第三站 · 榫卯木工与抗震智慧导师',
          roleEn: 'Stop 3 · Mortise-and-Tenon & Seismic Craft',
          x: -58,
          z: -11.5,
          fixedY: 7.95,
          locationHint: '洪崖洞滨江路西段 · 千厮门大桥桥洞下方（第三站）',
          locationHintEn: 'Under Qiansimen Bridge Arch along Hongyadong Riverside Road (Stop 3)',
          coatColor: 0x78553a,
          hatColor: 0xf59e0b,
          question: '为什么千年木榫卯建筑与日本高层抗震大楼都强调“允许空间柔性连接”？',
          questionEn: 'Why do ancient wooden pagodas and Japanese seismic skyscrapers both rely on flexible joints?',
          options: [
            { text: '柔性空间连接比刚性钢筋水泥更能吸收震动能量（flexible, sustainable, persistent）', textEn: 'Flexible clearance absorbs seismic energy—far more sustainable & persistent than rigid concrete' },
            { text: '因为木头里涂了胶水永不老化', textEn: 'Because glue never ages' },
            { text: '因为工程师忘了拧紧螺丝', textEn: 'Because builders forgot bolts' }
          ],
          correctIndex: 0,
          explain: '说得太透彻了！拿着「HH 的古铜钥匙」，走东侧小步或直接从桥洞回城门重返托利托吧！',
          explainEn: 'Brilliant! Take Master Mo’s Brass Key and return via the cyber tunnel to Tolito!',
          stages: [
            {
              title: '第 1 阶 · 榫卯无钉千年立',
              titleEn: 'Stage 1 · Nail-Free Joinery',
              q: '（桥洞木工房）欢迎来到洪崖洞千厮门大桥下！你们看吊脚楼与古塔，全程不用一根铁钉，仅靠凹凸咬合的「榫卯」就能屹立上千年——如果把它硬生生用铁焊死成一根实心死铁柱，遇上大风或地震反而容易怎样？',
              qEn: 'Welcome under Qiansimen Bridge! Traditional stilt towers stand for centuries without iron nails using wooden mortise-and-tenon. What happens if joints are welded rigidly instead?',
              options: [
                { text: '毫无活动缓冲余地，剧烈震动一来应力集中反而容易脆裂折断', textEn: 'With zero room to flex, stress concentrates and rigid structures crack or snap' },
                { text: '会自己飞上天', textEn: 'It floats into the sky' },
                { text: '会变得越来越轻', textEn: 'It loses weight over time' }
              ],
              correctIndex: 0,
              wrongHints: ['', '越是看似毫无妥协的“硬碰硬”，遇到突然强震越容易脆断哦！', '质量和重量可不会凭空变轻，再想想抗震“以柔克刚”的原理。'],
              wrongHintsEn: ['', 'Ultra-rigid joints break easily under shockwaves—think about yielding energy!', 'Weight doesn’t vanish; think about flexing vs cracking!'],
              explain: '好眼光！留出几毫米呼吸与滑动的余地，才叫做“以柔克刚”。',
              explainEn: 'Sharp eyes! Leaving a few millimeters of breathing room creates strength through grace.',
              reflectionPrompt: '摸一摸江风拂过的木榫梁柱，下一阶看看现代日本抗震大楼怎么向古塔偷师！',
              reflectionPromptEn: 'Inspect the bridge-arch timber joinery—next we compare modern Japanese seismic engineering!',
              cooldownMs: 180000,
              stageReward: { gold: 40, xp: 55 }
            },
            {
              title: '第 2 阶 · 抗震大楼与柔性连接',
              titleEn: 'Stage 2 · Seismic Damping Math',
              q: '你大概听说过日本的高层建筑与古代五重塔在强震中几乎不倒：工程师在楼底加装柔性隔震垫（Base Isolation）、内部加装减震阻尼摆，就像木榫卯那样故意“允许连接处微微晃动并耗散能量”。相比把整栋楼浇筑成完全僵硬的钢筋水泥（rigid concrete），柔性连接最显著的三大优点是什么？',
              qEn: 'Japan’s seismic skyscrapers and 5-story wooden pagodas survive major quakes using flexible dampers & base isolators that let joints shift cleanly. Compared to rigid concrete, why is flexible connection superior?',
              options: [
                { text: '更灵活卸力（flexible）、震后可长期修复持续使用（sustainable & persistent），比刚性硬扛更耐百年考验！', textEn: 'More flexible at dissipating shockwaves, and far more sustainable & persistent over centuries!' },
                { text: '仅仅因为木头颜色比较复古', textEn: 'Only because timber looks vintage' },
                { text: '因为刚性钢筋水泥根本建不高', textEn: 'Because concrete cannot build tall towers' }
              ],
              correctIndex: 0,
              wrongHints: ['', '美观只是附带，真正救命的是“卸掉震动能量”和“长久可持续（sustainable & persistent）”！', '钢筋水泥也能建很高，但在强震面前往往伤筋动骨难持久。'],
              wrongHintsEn: ['', 'Beyond vintage looks, flexible space keeps buildings sustainable & persistent after shocks!', 'Concrete builds tall, yet rigid stress causes deep internal fractures!'],
              explain: '太精准了！**Flexible、Sustainable、Persistent**——允许空间错位缓冲的智慧，无论造桥造楼还是做人做事，都要比死板硬撑长久得多！',
              explainEn: 'Exact! **Flexible, Sustainable, Persistent**—making room to bend beats brittle rigidity in architecture and life alike!',
              reflectionPrompt: '算好了这笔建筑与心灵的抗震账，我这就把珍藏多年的神秘钥匙交给你。',
              reflectionPromptEn: 'Wait a beat—I’m fetching HH’s old brass key from my tool chest!',
              cooldownMs: 180000,
              stageReward: { gold: 45, xp: 65 }
            },
            {
              title: '第 3 阶 · 托付 HH 的古铜钥匙',
              titleEn: 'Stage 3 · Receiving HH’s Key',
              q: '（钥匙交接）这把「古铜钥匙」是一位老朋友几十年前悄悄托付我保管的。老实说，我并不知道「HH」究竟是谁、藏在哪里——只听玄微子说你们在赛博城会遇上解开谜底的人。拿到钥匙后，我们的下一步要去哪里？',
              qEn: '(Key Handover) An old friend entrusted me with this Brass Key decades ago—though honestly I don’t know who "HH" is or where they are. Carrying this key, what is our next move?',
              options: [
                { text: '通过桥洞西侧「重返托利托赛博」传送门回去，警惕三位 AI 寡头的全城广播并调查「U of T 大学街」！', textEn: 'Take the return portal back to Tolito Cyber City, watch the citywide broadcast, and investigate University Street!' },
                { text: '把钥匙扔进嘉陵江试水深', textEn: 'Drop the key into Jialing River' },
                { text: '改行在洪崖洞开奶茶店', textEn: 'Quit and open a tea stall forever' }
              ],
              correctIndex: 0,
              wrongHints: ['', '千万别扔掉！那可是打开祖传机器人密盒的唯一原配钥匙！', '等拯救了 2076 年被关进壳里的孩子们，我们再来喝茶庆祝也不迟！'],
              wrongHintsEn: ['', 'Don’t toss it—it’s the sole key to Grandfather’s Heritage Box!', 'Tea can wait until we help awaken 2076!'],
              explain: '🔑 获得「墨匠的古铜钥匙」！快踏入旁边的回城光门重返托利托吧，总感觉三位大老板正在策划一场全城广播……',
              explainEn: '🔑 Obtained Master Mo’s Brass Key! Step through the return portal to Tolito—the oligarchs’ broadcast awaits!',
              cooldownMs: 0,
              stageReward: { gold: 50, xp: 80 }
            }
          ],
          rewards: { gold: 110, xp: 160, items: { item_hh_key: 1, essence_earth: 1 }, clue: WORLD_CLUES.clue_cyb_3 }
        }
      ],
      herbs: [
        { id: 'hyd_h1', itemId: 'herb_heal', x: -16, z: -12 },
        { id: 'hyd_h2', itemId: 'herb_bell', x: -38, z: -10 },
        { id: 'hyd_h3', itemId: 'herb_mint', x: 10, z: -11 }
      ],
      beasts: []
    },

    'van-gogh-world': {
      mapId: 'van-gogh-world',
      pageFile: 'van-gogh-world.html',
      title: '梵高星空小镇',
      titleEn: 'Van Gogh Starry Town',
      accentColor: '#ffd24c',
      spawnPos: { x: 0.5, z: 16.5 },
      clueIds: ['clue_vg_1', 'clue_vg_2', 'clue_vg_3', 'clue_vg_4'],
      nextPortalFile: 'qingming-shanghe-tu.html',
      nextPortalZh: '清明上河图',
      nextPortalEn: 'Qingming Ink Scroll',
      boss: {
        instanceId: 'boss_vangogh_spirit',
        beastId: 'vangogh_sunflower_spirit',
        requiresClues: true,
        requiresAllNpcs: true,
        x: 29.0,
        z: 13.5,
        patrolRadius: 1.0,
        speed: 0.42,
        aggroRadius: 7.5,
        locationHint: '东侧集市尽头 · 时光隧道正前方',
        locationHintEn: 'At the east end of Market Street, right before the Time Portal'
      },
      npcs: [
        {
          id: 'npc_vg_vincent',
          name: '星空守夜画师 · 文森特之影',
          nameEn: 'Starry Night Painter · Vincent’s Shadow',
          role: '星夜灵感导师',
          roleEn: 'Starry Canvas Mentor',
          x: -10,
          z: 10,
          robeColor: 0x1d4ed8,
          accentColor: 0xfacc15,
          greeting: '你看夜空中的星云，不是死板的直线，而是带着生命温度的旋转光流。',
          greetingEn: 'Look at the night sky—not stiff straight lines, but living swirls of warm light.',
          stages: [
            {
              title: '第 1 阶 · 色彩温度',
              titleEn: 'Stage 1 · Color Temperature',
              q: '在《星月夜》与《向日葵》的调色盘里，哪一组属于能带来温暖与希望的“暖色调”？',
              qEn: 'In Starry Night & Sunflowers, which palette belongs to warm, hopeful tones?',
              options: [
                { text: '金黄、向日葵橙与琥珀暖棕', textEn: 'Golden yellow, sunflower orange & warm amber' },
                { text: '深海钴蓝、冰霜青与冷灰', textEn: 'Deep cobalt, frost cyan & cool slate' },
                { text: '纯黑与纯白', textEn: 'Pure black & pure white' }
              ],
              correctIndex: 0,
              wrongHints: ['', '钴蓝和冰霜青属于深邃的冷色调哦！', '黑白属于无彩色，再找找太阳般的颜色。'],
              wrongHintsEn: ['', 'Cobalt and frost cyan are cool tones!', 'Black and white are neutral—look for sunlit hues!'],
              explain: '暖黄与橙色像阳光一样传递热忱，而冷蓝则衬托出夜空的深邃！',
              explainEn: 'Warm golds and oranges radiate energy while cool blues deepen the night sky!',
              reflectionPrompt: '去广场转一转看看路灯与星光，待会儿再继续聊笔触。',
              reflectionPromptEn: 'Stroll past the glowing cafés and flowers before the next round.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 笔触情绪',
              titleEn: 'Stage 2 · Living Brushstrokes',
              q: '如果画一棵风中的柏树，为什么手绘略带颤抖的厚涂笔触，往往比机器磨皮修图更打动人？',
              qEn: 'Why do slightly trembling hand-painted brushstrokes move people more than machine airbrushing?',
              options: [
                { text: '它记录了画者当时的心跳、风的节奏与真实的生命感受', textEn: 'They carry the artist’s real heartbeat, wind rhythm & lived emotion' },
                { text: '因为画家的手刚好抽筋了', textEn: 'Because the painter only had a hand cramp' },
                { text: '因为机器买不起颜料', textEn: 'Because machines can’t afford paint' }
              ],
              correctIndex: 0,
              wrongHints: ['', '那可不是抽筋，而是有意为之的韵律表达！', '再想想艺术传递的是什么。'],
              wrongHintsEn: ['', 'Those swirls are intentional rhythm, not cramps!', 'Think about what art truly communicates.'],
              explain: '真实的情感不需要“零瑕疵”，有温度的笔触就是灵魂的签名！',
              explainEn: 'Authentic emotion never needs sterile perfection—living strokes are your soul’s signature!',
              reflectionPrompt: '准备好了吗？来回答最后一阶关于“AI与艺术”的思考题。',
              reflectionPromptEn: 'Ready for the final reflection on art and AI?',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 心灵之眼',
              titleEn: 'Stage 3 · Inner Light',
              q: '当 AI 可以在 1 秒内画出 100 张精美的星空图时，少年自己拿起画笔的意义是什么？',
              qEn: 'When AI can generate 100 polished starry pictures in 1 second, why still pick up a real brush?',
              options: [
                { text: '用自己的眼睛观察世界、用双手体验创造的过程，哪怕涂出线外也是独一无二的成长', textEn: 'Observing with your own eyes and creating by hand—even messy strokes are uniquely yours' },
                { text: '为了和机器比谁手速更快', textEn: 'To race machines on speed' },
                { text: '为了证明颜料比像素更贵', textEn: 'To prove paint costs more than pixels' }
              ],
              correctIndex: 0,
              wrongHints: ['', '机器算力比手速快得多，人类的强项在于感受与热爱！', '价值不在于颜料价格，而在于创造本身。'],
              wrongHintsEn: ['', 'Don’t race machines on speed—human strength is feeling and originality!', 'The value lies in creating, not paint cost.'],
              explain: '去勇敢画下属于你自己的第一笔吧！',
              explainEn: 'Paint boldly—every honest brushstroke belongs to you!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 60 }
            }
          ],
          rewards: { gold: 80, xp: 110, items: { herb_bell: 2 }, clue: WORLD_CLUES.clue_vg_1 }
        },
        {
          id: 'npc_vg_gleaner',
          name: '麦田拾穗少女 · 克拉拉',
          nameEn: 'Wheatfield Gleaner · Clara',
          role: '四季光影观察者',
          roleEn: 'Sunlight & Harvest Observer',
          x: 12,
          z: 18,
          robeColor: 0xeab308,
          accentColor: 0x92400e,
          greeting: '正午的金黄麦浪和黄昏的紫蓝长影，每半小时就会悄悄换一套衣裳呢。',
          greetingEn: 'Golden noon wheat and violet dusk shadows shift their palette every hour.',
          stages: [
            {
              title: '第 1 阶 · 影子秘密',
              titleEn: 'Stage 1 · Shadow Colors',
              q: '印象派画师仔细观察阳光下的麦田后发现，地上的影子其实并不是纯黑色，而常常带有哪种颜色？',
              qEn: 'Impressionists noticed outdoor shadows aren’t pure black—what hue do they often hold?',
              options: [
                { text: '环境反射的蓝紫色（冷色）', textEn: 'Reflected sky blue or violet (cool tones)' },
                { text: '荧光粉红色', textEn: 'Neon hot pink' },
                { text: '完全透明看不见', textEn: 'Completely invisible' }
              ],
              correctIndex: 0,
              wrongHints: ['', '想想头顶的蓝天会给阴影染上什么颜色！', '阴影当然看得见，只是不是死黑一片。'],
              wrongHintsEn: ['', 'Think about sky light bouncing into shadows!', 'Shadows are visible—just not flat black!'],
              explain: '天空的蓝光反射进暗部，这就是为什么大师的画里连影子都在发光！',
              explainEn: 'Skylight reflects into shadows—making even dark areas glow with life!',
              reflectionPrompt: '去看看小镇台阶上的光影变化，一会儿再来找我。',
              reflectionPromptEn: 'Observe the light on the stepped alleys before the next question.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 黄金比例',
              titleEn: 'Stage 2 · Horizon Composition',
              q: '画风景画时，把地平线放在画面的三分之一处（而不是正中间对半切开），通常有什么好处？',
              qEn: 'Why place the horizon at one-third of the canvas instead of cutting it exactly in half?',
              options: [
                { text: '画面更有主次与纵深感，能突出天空或大地的主角', textEn: 'Creates stronger hierarchy and depth for sky or land' },
                { text: '可以省下一半颜料', textEn: 'Saves half the paint' },
                { text: '因为尺子断了一半', textEn: 'Because the ruler snapped in half' }
              ],
              correctIndex: 0,
              wrongHints: ['', '整个画布还是都要上色的，省不下颜料哦！', '哈哈，这叫“三分构图法”，可不是尺子断了。'],
              wrongHintsEn: ['', 'You still paint the whole canvas!', 'That’s the Rule of Thirds, not a broken ruler!'],
              explain: '三分法让构图既稳又灵动，《星月夜》就把大部分空间留给了旋转的夜空！',
              explainEn: 'The Rule of Thirds gives Starry Night its soaring expanse of swirling sky!',
              reflectionPrompt: '稍微歇歇眼，准备最后一阶田野共情问答。',
              reflectionPromptEn: 'Rest your eyes briefly before the final harvest question.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 劳动之美',
              titleEn: 'Stage 3 · Dignity of Labor',
              q: '为什么画作不仅画城堡贵族，也要画麦田里弯腰拾穗、汗水闪亮的普通人？',
              qEn: 'Why paint everyday harvesters in the fields instead of only kings and castles?',
              options: [
                { text: '每一份认真生活与流汗劳动的普通人，身上都有值得尊敬的光芒', textEn: 'Every person working and living earnestly carries dignity worth honoring' },
                { text: '因为画农夫不用画皇冠比较省事', textEn: 'Because drawing farmers skips drawing crowns' },
                { text: '因为城堡门锁着进不去', textEn: 'Because castle doors were locked' }
              ],
              correctIndex: 0,
              wrongHints: ['', '画麦穗和光影的细节可一点不比皇冠简单！', '这是源于对普通人的尊重与热爱。'],
              wrongHintsEn: ['', 'Painting golden wheat and light isn’t easier than crowns!', 'It comes from deep respect for everyday people.'],
              explain: '真正的艺术眼睛，能从平凡日常里看见金子般的光！',
              explainEn: 'True artistic eyes see golden light inside everyday life!',
              cooldownMs: 0,
              stageReward: { gold: 40, xp: 60 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { herb_heal: 2 }, clue: WORLD_CLUES.clue_vg_2 }
        },
        {
          id: 'npc_vg_colorist',
          name: '阿尔勒调色师 · 露西',
          nameEn: 'Arles Colorist · Lucie',
          role: '互补色与颜料匠人',
          roleEn: 'Complementary Color Artisan',
          x: -14,
          z: 22,
          robeColor: 0xf97316,
          accentColor: 0x38bdf8,
          greeting: '把蓝色和橙色放在一起，两块颜色就会像星光一样彼此点亮！',
          greetingEn: 'Place blue beside orange, and both colors ignite like starlight!',
          stages: [
            {
              title: '第 1 阶 · 互补对比',
              titleEn: 'Stage 1 · Complementary Pairs',
              q: '在色环上，蓝色的正对面（互补色）是哪一种颜色？这也是夜空咖啡馆最耀眼的配色！',
              qEn: 'On the color wheel, which hue sits directly opposite blue as its vibrant complement?',
              options: [
                { text: '橙色（暖橙黄）', textEn: 'Orange (warm amber-orange)' },
                { text: '深紫色', textEn: 'Dark purple' },
                { text: '森林绿', textEn: 'Forest green' }
              ],
              correctIndex: 0,
              wrongHints: ['', '紫色和蓝色是邻居（邻近色），不是对面哦！', '绿色也是蓝色的邻近家族成员。'],
              wrongHintsEn: ['', 'Purple sits next to blue—not opposite!', 'Green is also a cool neighbor to blue.'],
              explain: '蓝与橙、黄与紫、红与绿，互补色并列能产生最强烈的视觉张力！',
              explainEn: 'Blue & orange, yellow & purple, red & green—complements make each other pop!',
              reflectionPrompt: '去看看夜色咖啡座的灯光，感受下蓝与橙的碰撞吧。',
              reflectionPromptEn: 'Check the blue-and-gold glow near the café before returning.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 颜料配比',
              titleEn: 'Stage 2 · Pigment Mixing',
              q: '露西调配向日葵金颜料，需要 3 份柠檬黄和 1 份暖橙。要调 20 份同样的金颜料，需要几份柠檬黄？',
              qEn: 'Sunflower gold uses 3 parts yellow to 1 part orange. How many parts yellow to make 20 total parts?',
              options: [
                { text: '15 份', textEn: '15 parts' },
                { text: '10 份', textEn: '10 parts' },
                { text: '12 份', textEn: '12 parts' }
              ],
              correctIndex: 0,
              wrongHints: ['', '总数 3+1=4 份为一组，20 份有 5 组！', '5 组 × 每组 3 份黄色，再算算！'],
              wrongHintsEn: ['', 'Each batch has 3+1=4 parts, so 20 parts = 5 batches!', 'Multiply 5 batches × 3 parts yellow!'],
              explain: '3/4 × 20 = 15 份柠檬黄 + 5 份暖橙！调色盘里也藏着比例数学。',
              explainEn: '3/4 of 20 = 15 parts yellow + 5 parts orange! Color mixing uses clean ratios too.',
              reflectionPrompt: '洗洗画笔沉淀片刻，准备最后一阶颜料秘诀。',
              reflectionPromptEn: 'Rinse your brush briefly before the final color wisdom.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 允许混色',
              titleEn: 'Stage 3 · Happy Accidents',
              q: '调色时不小心把一滴绿颜料沾进了黄色里，最好的创客心态是什么？',
              qEn: 'If a drop of green accidentally lands in your yellow paint, what’s the best maker mindset?',
              options: [
                { text: '把它变成一片嫩绿新叶或春草，化“失误”为新的灵感', textEn: 'Turn it into fresh spring leaves—transforming a mistake into new inspiration' },
                { text: '立刻把整张画撕掉发脾气', textEn: 'Rip up the whole canvas in frustration' },
                { text: '从此再也不敢调色', textEn: 'Swear off mixing colors forever' }
              ],
              correctIndex: 0,
              wrongHints: ['', '撕掉画纸就错过一次意想不到的惊喜啦！', '大师也常常从“画错一笔”里找到神来之笔。'],
              wrongHintsEn: ['', 'Tearing it up misses an unexpected discovery!', 'Great artists often turn happy accidents into masterpieces.'],
              explain: '{hero}也会把颜色涂出线外，但正是“不完美”让每幅画都鲜活无比！',
              explainEn: 'Even {hero} paints outside the lines—imperfection keeps creativity alive!',
              cooldownMs: 0,
              stageReward: { gold: 40, xp: 60 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { herb_mint: 2 }, clue: WORLD_CLUES.clue_vg_3 }
        },
        {
          id: 'npc_vg_postman',
          name: '星空邮差 · 约瑟夫',
          nameEn: 'Starry Postman · Joseph',
          role: '真诚书信传递者',
          roleEn: 'Handwritten Letter Carrier',
          x: 20,
          z: 12,
          robeColor: 0x0f766e,
          accentColor: 0xfde047,
          greeting: '再快的电子群发，也比不上一封歪歪扭扭却写满真心话的手写信！',
          greetingEn: 'No instant mass-text can match a slightly crooked handwritten letter full of heart!',
          stages: [
            {
              title: '第 1 阶 · 邮路距离',
              titleEn: 'Stage 1 · Postal Route',
              q: '约瑟夫送信从咖啡馆出发向东走 300 米到花店，再向北走 400 米到教堂，如果走直对角线小路回到咖啡馆有多远？',
              qEn: 'Joseph walks 300m east from Café to Florist, then 400m north to Church. How long is the straight diagonal path back?',
              options: [
                { text: '500 米', textEn: '500 meters' },
                { text: '700 米', textEn: '700 meters' },
                { text: '350 米', textEn: '350 meters' }
              ],
              correctIndex: 0,
              wrongHints: ['', '700 米是直角两段相加，斜边比两段之和更短哦（勾股 3-4-5）！', '350 米比北边那段 400 米还要短，不可能呢。'],
              wrongHintsEn: ['', '700m is both legs added—use the 3-4-5 right triangle!', '350m is shorter than the 400m leg!'],
              explain: '经典的 300-400-500 直角三角形！走对角线小路省了整整 200 米。',
              explainEn: 'Classic 3-4-5 right triangle! The diagonal shortcut saves 200 meters.',
              reflectionPrompt: '沿长堤散散步，再回来听约瑟夫讲手写信的故事。',
              reflectionPromptEn: 'Stroll along the quay before the next postman stage.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 写信的心',
              titleEn: 'Stage 2 · Authentic Voice',
              q: '朋友过生日时，哪种祝福方式最能传递真正的共情与心意？',
              qEn: 'On a friend’s birthday, which greeting conveys the deepest genuine care?',
              options: [
                { text: '回忆一件你们一起经历的小事，亲手写下几句真心的祝福', textEn: 'Mention a shared memory and write a few heartfelt words yourself' },
                { text: '让 AI 批量生成 500 字华丽却千篇一律的模板', textEn: 'Paste a 500-word generic AI template' },
                { text: '只发一个“1”', textEn: 'Reply with a single digit "1"' }
              ],
              correctIndex: 0,
              wrongHints: ['', '华丽的模板没有你们共同的记忆，读起来冷冰冰的。', '敷衍的一句“1”可传递不了温暖呀。'],
              wrongHintsEn: ['', 'Generic templates lack your real shared memories!', 'A bare "1" feels rushed and cold.'],
              explain: '哪怕字迹有点歪、句子很朴实，只要包含真实回忆，朋友一定能感受到温暖！',
              explainEn: 'Simple words tied to real memories warm the heart far more than polished templates!',
              reflectionPrompt: '整理好心意，来迎接最后一阶信使试炼。',
              reflectionPromptEn: 'Prepare for the final postman reflection.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 下一站提示',
              titleEn: 'Stage 3 · Next Realm',
              q: '打败善良的「星月画灵」后，星夜小镇东头的时空隧道将带我们去往哪幅东方画卷？',
              qEn: 'After clearing the gentle Starlight Muse, which Eastern masterpiece awaits beyond the portal?',
              options: [
                { text: '清明上河图（体悟天人合一与四时作息）', textEn: 'Qingming Ink Scroll (Seasonal Harmony & Daily Rhythm)' },
                { text: '直接跳到火星熔岩坑', textEn: 'Straight to Mars lava craters' },
                { text: '回到风谷原地睡觉', textEn: 'Back to Wind Valley to nap' }
              ],
              correctIndex: 0,
              wrongHints: ['', '火星在后面几站呢，先去体验东方宋韵长卷！', '我们的冒险还要继续跨越大洋去汴河呢。'],
              wrongHintsEn: ['', 'Mars comes later—first explore the Song-dynasty scroll!', 'The journey continues onward to Bianhe River!'],
              explain: '西方浓烈星空之后，正是东方温润的《清明上河图》！去广场挑战「星月画灵」吧！',
              explainEn: 'From swirling Starry Night to serene Song ink—challenge the Starlight Muse at the plaza!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 65 }
            }
          ],
          rewards: { gold: 80, xp: 115, items: { herb_heal: 1, herb_mint: 1 }, clue: WORLD_CLUES.clue_vg_4 }
        }
      ],
      herbs: [
        { id: 'vg_h1', itemId: 'herb_star_sunflower', x: -16, z: 14 },
        { id: 'vg_h2', itemId: 'herb_dragon_grass', x: 16, z: 22 },
        { id: 'vg_h3', itemId: 'herb_star_sunflower', x: -6, z: 26 },
        { id: 'vg_h4', itemId: 'herb_bell', x: 24, z: 18 }
      ],
      beasts: [
        { instanceId: 'vg_rhone_w', beastId: 'rhone_water_sprite', placement: 'water', waterY: -2.2, x: -42, z: 62, patrolRadius: 7.5, speed: 0.56, aggroRadius: 8.5 },
        { instanceId: 'vg_rhone_e', beastId: 'rhone_water_sprite', placement: 'water', waterY: -2.2, x: 42, z: 64, patrolRadius: 7.5, speed: 0.58, aggroRadius: 8.5 },
        { instanceId: 'vg_suburb_nw', beastId: 'cypress_field_stalker', placement: 'ground', x: -64, z: -30, patrolRadius: 7.0, speed: 0.55, aggroRadius: 8.5 },
        { instanceId: 'vg_suburb_ne', beastId: 'cypress_field_stalker', placement: 'ground', x: 66, z: -26, patrolRadius: 7.0, speed: 0.55, aggroRadius: 8.5 },
        // 外围补充：罗讷河中段与东段、北麓麦田、西郊（每图至少 8 只）
        { instanceId: 'vg_rhone_c', beastId: 'rhone_water_sprite', placement: 'water', waterY: -2.2, x: 0, z: 64, patrolRadius: 7.5, speed: 0.57, aggroRadius: 8.5 },
        { instanceId: 'vg_rhone_far_e', beastId: 'rhone_water_sprite', placement: 'water', waterY: -2.2, x: 72, z: 64, patrolRadius: 7.5, speed: 0.57, aggroRadius: 8.5 },
        { instanceId: 'vg_wheat_n', beastId: 'cypress_field_stalker', placement: 'ground', x: 0, z: -56, patrolRadius: 7.0, speed: 0.55, aggroRadius: 8.5 },
        { instanceId: 'vg_suburb_w', beastId: 'cypress_field_stalker', placement: 'ground', x: -54, z: 16, patrolRadius: 7.0, speed: 0.55, aggroRadius: 8.5 }
      ]
    },

    'qingming-shanghe-tu': {
      mapId: 'qingming-shanghe-tu',
      pageFile: 'qingming-shanghe-tu.html',
      title: '清明上河图',
      titleEn: 'Qingming Ink Scroll',
      accentColor: '#52c4a0',
      spawnPos: { x: -16, z: 16 },
      clueIds: ['clue_qm_1', 'clue_qm_2', 'clue_qm_3', 'clue_qm_4'],
      nextPortalFile: 'oriental-cyberpunk-world.html',
      nextPortalZh: '东方赛博世界',
      nextPortalEn: 'Oriental Cyberpunk World',
      boss: {
        instanceId: 'boss_qingming_qilin',
        beastId: 'qingming_qilin_guardian',
        requiresClues: true,
        requiresAllNpcs: true,
        x: 83.5,
        z: -15.3,
        patrolRadius: 1.0,
        speed: 0.42,
        aggroRadius: 7.5,
        locationHint: '城外长街尽头 · 时光隧道正前方',
        locationHintEn: 'At the outer gate road, right before the Time Portal'
      },
      npcs: [
        {
          id: 'npc_qm_teamaster',
          name: '虹桥茶博士 · 陆羽传人',
          nameEn: 'Rainbow Bridge Tea Master',
          role: '四时作息导师',
          roleEn: 'Solar-Term Rhythm Mentor',
          x: -2.0,
          z: 4.5,
          locationHint: '虹桥桥面中段西侧',
          locationHintEn: 'West lane atop Rainbow Bridge deck',
          robeColor: 0x059669,
          accentColor: 0xfde68a,
          greeting: '日出而作，日落而息。一盏汴河春茶，最讲究火候与节气。',
          greetingEn: 'Work with the sunrise, rest with the dusk—even a cup of Bianhe tea honors seasonal timing.',
          stages: [
            {
              title: '第 1 阶 · 节气数理',
              titleEn: 'Stage 1 · 24 Solar Terms',
              q: '中国传统“二十四节气”把一年四季平均分润在 12 个月里，平均每个月有几个节气？',
              qEn: 'The traditional 24 Solar Terms span 12 months. How many solar terms fall in each month?',
              options: [
                { text: '2 个', textEn: '2 solar terms' },
                { text: '4 个', textEn: '4 solar terms' },
                { text: '1 个', textEn: '1 solar term' }
              ],
              correctIndex: 0,
              wrongHints: ['', '4 × 12 = 48 个，比 24 多了一倍哦！', '1 × 12 = 12 个，少了一半啦。'],
              wrongHintsEn: ['', '4 × 12 = 48, double 24!', '1 × 12 = 12, half of 24!'],
              explain: '24 ÷ 12 = 2 个！立春、雨水、清明、谷雨……古人靠它安排农时与起居。',
              explainEn: '24 ÷ 12 = 2 per month! Ancient observers timed planting and rest by this rhythm.',
              reflectionPrompt: '喝口清茶，去汴河边采集几株春芽沉淀片刻。',
              reflectionPromptEn: 'Sip some tea and gather herbs along the river before returning.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 傍晚息屏',
              titleEn: 'Stage 2 · Dusk Rest',
              q: '宋代市井“晨钟启城、暮鼓歇市”，这给 2076 年 24 小时沉迷屏幕的都市人什么启示？',
              qEn: 'What does Song-era "dawn bells open, dusk drums rest" teach 2076’s 24/7 screen-glued cities?',
              options: [
                { text: '夜晚应当留给睡眠与大脑修复，放下电子屏幕才有清醒的明天', textEn: 'Evenings belong to rest and sleep—putting screens away protects tomorrow’s clarity' },
                { text: '半夜打鼓吵醒大家起来刷手机', textEn: 'Bang drums at midnight to wake people for scrolling' },
                { text: '白天永远不要出门', textEn: 'Never step outdoors during daylight' }
              ],
              correctIndex: 0,
              wrongHints: ['', '暮鼓是提醒大家收工休息，可不是催人刷屏哦！', '白天正是顺应阳光活动与学习的好时光。'],
              wrongHintsEn: ['', 'Dusk drums signal rest, not midnight scrolling!', 'Daylight is meant for active learning and movement.'],
              explain: '张弛有度，晚上睡足，白天才能如画中市集般充满生机！',
              explainEn: 'Restful nights fuel vibrant, focused days!',
              reflectionPrompt: '静待茶香散开，准备最后一阶天人合一试炼。',
              reflectionPromptEn: 'Wait calmly for the final Harmony stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 过犹不及',
              titleEn: 'Stage 3 · Moderation',
              q: '泡好一壶春茶既不能用滚沸急火闷糊，也不能用冷水久泡无味。这体现了哪种东方处世智慧？',
              qEn: 'Brewing fine tea requires neither scorching heat nor ice-cold water. What wisdom does this reflect?',
              options: [
                { text: '“恰到好处”的节制与中庸平衡', textEn: 'Mindful moderation and balanced pacing' },
                { text: '越极端越好', textEn: 'The more extreme, the better' },
                { text: '水越贵茶越甜', textEn: 'Costlier water makes sweeter tea' }
              ],
              correctIndex: 0,
              wrongHints: ['', '极端火候只会毁了一壶好茶呀。', '功夫在于火候拿捏，而不是水价高低。'],
              wrongHintsEn: ['', 'Extremes ruin a delicate brew!', 'Skill lies in balance, not expensive water.'],
              explain: '学习、游戏、运动与休息各得其所，便是天人合一的节律！',
              explainEn: 'Balance across study, play, exercise, and rest is living harmony!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 65 }
            }
          ],
          rewards: { gold: 80, xp: 110, items: { herb_mint: 2 }, clue: WORLD_CLUES.clue_qm_1 }
        },
        {
          id: 'npc_qm_boatman',
          name: '汴河老船工 · 周伯',
          nameEn: 'Old Bianhe Boatman · Zhou',
          role: '顺水力学向导',
          roleEn: 'River Current & Leverage Guide',
          x: -22,
          z: 18.8,
          locationHint: '汴河南岸西段青石长街（货船码头旁）',
          locationHintEn: 'West South-Bank Stone Avenue beside the cargo wharf',
          robeColor: 0x0284c7,
          accentColor: 0xd97706,
          greeting: '大木船要穿过虹桥洞，靠的不是蛮力硬拽，而是看准水流与杠杆！',
          greetingEn: 'Guiding a wooden barge beneath Rainbow Bridge takes smart reading of currents—not brute force!',
          stages: [
            {
              title: '第 1 阶 · 顺逆流速',
              titleEn: 'Stage 1 · River Speed',
              q: '船工在静水中划船每小时能行 6 千米，顺着每小时 2 千米的汴河水流往下游划，实际船速是多少？',
              qEn: 'A boat rows 6 km/h in still water. Moving downstream with a 2 km/h current, what is its speed?',
              options: [
                { text: '每小时 8 千米', textEn: '8 km/h' },
                { text: '每小时 4 千米', textEn: '4 km/h' },
                { text: '每小时 12 千米', textEn: '12 km/h' }
              ],
              correctIndex: 0,
              wrongHints: ['', '4 千米是逆水顶风的速度，顺水要加上水流速度！', '这里要用加法 6 + 2，不是乘法 6 × 2 哦。'],
              wrongHintsEn: ['', '4 km/h is upstream—add the current going downstream!', 'Add 6 + 2 rather than multiplying!'],
              explain: '6 + 2 = 8 千米/小时！顺势而行事半功倍。',
              explainEn: '6 + 2 = 8 km/h! Working with natural forces doubles efficiency.',
              reflectionPrompt: '去看看河岸石阶与货船，稍后再来过下一关。',
              reflectionPromptEn: 'Watch the river barges before the next stage.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 拱桥承重',
              titleEn: 'Stage 2 · Arch Bridge',
              q: '汴河虹桥不用一根铁钉，仅靠木梁互相搭接成拱形就能稳稳承载行人车马，它利用了什么力学原理？',
              qEn: 'Rainbow Bridge uses interlocking wooden beams in an arch without iron nails. Why is it so strong?',
              options: [
                { text: '拱形结构把上方重量分散传导到两岸桥基上', textEn: 'An arch distributes downward weight outward into the riverbanks' },
                { text: '因为涂了魔法胶水', textEn: 'Because it uses magic glue' },
                { text: '因为桥上的人都会轻功', textEn: 'Because pedestrians float weightlessly' }
              ],
              correctIndex: 0,
              wrongHints: ['', '古人靠榫卯和拱形几何承重，可没有魔法胶水！', '桥上的马车货物可沉着呢。'],
              wrongHintsEn: ['', 'Ancient builders used geometry and joinery, not magic glue!', 'Heavy carts cross that bridge every day!'],
              explain: '榫卯与拱形结构把压力化整为零，是中国古代工程的奇迹！',
              explainEn: 'Interlocking arches turn vertical loads into outward compression—an engineering marvel!',
              reflectionPrompt: '感受一下虹桥的稳固，准备最后一阶水上试炼。',
              reflectionPromptEn: 'Appreciate the bridge’s balance before the final stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 协作号子',
              titleEn: 'Stage 3 · Teamwork',
              q: '大船过桥时，船头放桅杆、两岸拉纤绳、舵手掌方向，最核心的成功要素是什么？',
              qEn: 'Lowering the mast, pulling towlines, and steering at the bridge—what makes it succeed?',
              options: [
                { text: '各司其职、节奏一致的团队协作', textEn: 'Clear roles and synchronized teamwork' },
                { text: '大家各划各的比嗓门大', textEn: 'Everyone rowing separately and shouting' },
                { text: '闭眼不管往前撞', textEn: 'Closing eyes and ramming ahead' }
              ],
              correctIndex: 0,
              wrongHints: ['', '各划各的会让船打转撞桥墩哦！', '冷静配合才能平安穿过桥洞。'],
              wrongHintsEn: ['', 'Pulling against each other spins the boat!', 'Calm coordination clears the arch safely.'],
              explain: '一个人可以走得快，但齐心协力才能行稳致远！',
              explainEn: 'Steady teamwork carries everyone safely through tight passages!',
              cooldownMs: 0,
              stageReward: { gold: 40, xp: 60 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { herb_heal: 2 }, clue: WORLD_CLUES.clue_qm_2 }
        },
        {
          id: 'npc_qm_painter',
          name: '丹青画院学士 · 张择端弟子',
          nameEn: 'Song Academy Painter',
          role: '散点透视画师',
          roleEn: 'Scroll Perspective Mentor',
          x: 11,
          z: 22.0,
          locationHint: '虹桥南岸东侧青石长街',
          locationHintEn: 'East South-Bank Stone Avenue near Rainbow Bridge',
          robeColor: 0x475569,
          accentColor: 0x34d399,
          greeting: '西方油画常把目光定在一个焦点，而我们的长卷，能带你边走边看十里烟火！',
          greetingEn: 'Western canvases often fix one vanishing point, while our handscroll invites your eyes to walk mile after mile!',
          stages: [
            {
              title: '第 1 阶 · 散点透视',
              titleEn: 'Stage 1 · Shifting Perspective',
              q: '《清明上河图》长达 5 米多，把郊外、虹桥和繁华城门连在一起而不扭曲，它运用了哪种中国画透视法？',
              qEn: 'How does the 5-meter Qingming scroll show countryside, bridge, and city gate without distortion?',
              options: [
                { text: '散点透视（移动视点，步移景异）', textEn: 'Moving/multipoint perspective (walking through scenes)' },
                { text: '只画一个黑点', textEn: 'Drawing only one black dot' },
                { text: '闭着眼睛乱点', textEn: 'Dotting blindly with eyes shut' }
              ],
              correctIndex: 0,
              wrongHints: ['', '只画黑点怎么看得到繁华街市呀！', '那是极其严谨的观察与构图法。'],
              wrongHintsEn: ['', 'A single black dot wouldn’t show the bustling market!', 'It uses deliberate shifting viewpoints.'],
              explain: '“散点透视”就像把相机装在漫步者的眼睛里，展开长卷如同亲自游历！',
              explainEn: 'Multipoint perspective lets the viewer stroll smoothly right inside the painting!',
              reflectionPrompt: '四处走走看看街市建筑，再回来聊画卷里的生活气息。',
              reflectionPromptEn: 'Walk past the Song-era shops before the next stage.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 细节观察',
              titleEn: 'Stage 2 · Living Details',
              q: '画卷里画了 800 多个人物，有的赶驴、有的喝茶、有的在药铺抓药。这反映了宋代画师怎样的观察习惯？',
              qEn: 'Over 800 tiny figures—tea drinkers, mule drivers, herbalists—appear in the scroll. What does this show?',
              options: [
                { text: '对真实生活细致入微的耐心观察与热爱', textEn: 'Patient, affectionate observation of everyday life' },
                { text: '直接复制粘贴同一个火柴人', textEn: 'Copy-pasting one stick figure 800 times' },
                { text: '全靠猜着画', textEn: 'Guessing without ever looking outside' }
              ],
              correctIndex: 0,
              wrongHints: ['', '画里每个人的动作神态都不一样哦！', '没有长期实地写生是画不出这么多细节的。'],
              wrongHintsEn: ['', 'Every single figure has a distinct pose and job!', 'Only real-world sketching captures such variety.'],
              explain: '放下电子设备的浮躁，去留心身边人的表情与动作，世界比屏幕精彩得多！',
              explainEn: 'Look up from screens—the real world around you holds endless stories!',
              reflectionPrompt: '整理好思路，准备画院学士的最后一问。',
              reflectionPromptEn: 'Prepare for the Academy Painter’s final question.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 画卷瑞兽',
              titleEn: 'Stage 3 · Azure Kirin',
              q: '守卫汴河虹桥南岸的善良瑞兽「汴水青麟」最看重挑战者的什么态度？',
              qEn: 'What does the gentle guardian Azure Kirin value most in a challenger?',
              options: [
                { text: '进退有序、不贪功冒进的平和心境', textEn: 'Poised balance—advancing with clarity and yielding without greed' },
                { text: '胡乱狂点技能不看节奏', textEn: 'Spamming skills blindly' },
                { text: '把画卷撕碎', textEn: 'Tearing the scroll' }
              ],
              correctIndex: 0,
              wrongHints: ['', '狂点技能可过不了瑞兽的节律考验哦。', '我们要守护画卷，不是破坏它！'],
              wrongHintsEn: ['', 'Blind spamming fails the rhythmic trial!', 'We protect the living scroll!'],
              explain: '去虹桥南岸青石广场（坐标 x:2, z:22）向「汴水青麟」讨教一番吧！',
              explainEn: 'Visit the South Bianhe Stone Plaza (x:2, z:22) to spar with the Azure Kirin!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 65 }
            }
          ],
          rewards: { gold: 80, xp: 110, items: { herb_bell: 2 }, clue: WORLD_CLUES.clue_qm_3 }
        },
        {
          id: 'npc_qm_apothecary',
          name: '宋韵药铺掌柜 · 苏禾',
          nameEn: 'Bianhe Apothecary · Su He',
          role: '百草称量掌柜',
          roleEn: 'Herbal Balance Merchant',
          x: -10,
          z: -21.5,
          locationHint: '虹桥北岸青石广场西侧长街（过桥即见）',
          locationHintEn: 'North Bridge Plaza West Avenue (just across Rainbow Bridge)',
          robeColor: 0x92400e,
          accentColor: 0x86efac,
          greeting: '抓药讲究君臣佐使、斤两分明，差一钱都可能变了药性。',
          greetingEn: 'Blending herbs demands exact measure—even one gram shifts the balance.',
          stages: [
            {
              title: '第 1 阶 · 药铺算术',
              titleEn: 'Stage 1 · Herbal Measure',
              q: '苏掌柜配一副安神茶需要 12 克薄荷与 8 克风铃草。如果要给 4 位船工各配一副，共需多少克薄荷？',
              qEn: 'One calming tea needs 12g Mint and 8g Windbell. How many grams of Mint for 4 boatmen?',
              options: [
                { text: '48 克', textEn: '48 grams' },
                { text: '32 克', textEn: '32 grams' },
                { text: '20 克', textEn: '20 grams' }
              ],
              correctIndex: 0,
              wrongHints: ['', '32 克是 4 副风铃草的重量，题目问的是薄荷哦！', '20 克只够 1 副的总重。'],
              wrongHintsEn: ['', '32g is for 4 portions of Windbell—check Mint!', '20g is just 1 total portion!'],
              explain: '12 × 4 = 48 克薄荷！细心看清题干，抓药才不会抓错。',
              explainEn: '12 × 4 = 48g Mint! Careful reading prevents mix-ups at the apothecary.',
              reflectionPrompt: '去河畔采集几株草药，稍后再来学配伍法则。',
              reflectionPromptEn: 'Gather a few herbs along the bank before returning.',
              cooldownMs: 180000,
              stageReward: { gold: 25, xp: 35 }
            },
            {
              title: '第 2 阶 · 天平原理',
              titleEn: 'Stage 2 · Balance Scale',
              q: '古药铺用的等臂小天平，左盘放 15 克草药，右盘放了一个 10 克砝码和几个 1 克小砝码才正好平衡？',
              qEn: 'An equal-arm scale has 15g of herbs on the left, and one 10g weight on the right. How many 1g weights balance it?',
              options: [
                { text: '5 个', textEn: '5 weights' },
                { text: '15 个', textEn: '15 weights' },
                { text: '10 个', textEn: '10 weights' }
              ],
              correctIndex: 0,
              wrongHints: ['', '右盘已经有 10 克了，10 + 15 = 25 克就偏沉啦！', '10 + 10 = 20 克，还是比 15 克重。'],
              wrongHintsEn: ['', 'There’s already 10g on the right—10 + 15 = 25g!', '10 + 10 = 20g is still too heavy!'],
              explain: '15 - 10 = 5 个 1 克砝码！天平两端的平衡，就像生活中的劳逸结合。',
              explainEn: '15 - 10 = 5 one-gram weights! Scale balance mirrors daily work-rest balance.',
              reflectionPrompt: '整理一下药匣，准备苏掌柜的最后一阶问答。',
              reflectionPromptEn: 'Prepare for the apothecary’s final stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 3 阶 · 对症下药',
              titleEn: 'Stage 3 · Prevention First',
              q: '《清明上河图》里的名医常说“治未病”——在日常生活中，哪种做法最符合这个道理？',
              qEn: 'Which daily habit best matches the traditional wisdom of "preventing illness before it starts"?',
              options: [
                { text: '规律睡眠、均衡饮食、坚持户外运动并保持好心情', textEn: 'Steady sleep, balanced meals, outdoor exercise & emotional calm' },
                { text: '每天熬夜等病倒了再猛吃药', textEn: 'Staying up late until sick, then relying only on pills' },
                { text: '整天躺在胶囊舱里不动', textEn: 'Lying inside a capsule pod all day' }
              ],
              correctIndex: 0,
              wrongHints: ['', '熬夜伤身后再补救可就晚啦！', '缺少阳光与运动会让身体越来越弱。'],
              wrongHintsEn: ['', 'Waiting until burnout is much harder to fix!', 'Lack of sunlight and movement weakens health.'],
              explain: '照顾好自己的作息与身体，就是最高明的“养生大药”！',
              explainEn: 'Caring for your daily sleep, movement, and mood is the wisest medicine of all!',
              cooldownMs: 0,
              stageReward: { gold: 40, xp: 60 }
            }
          ],
          rewards: { gold: 75, xp: 105, items: { herb_heal: 1, herb_mint: 1 }, clue: WORLD_CLUES.clue_qm_4 }
        }
      ],
      herbs: [
        { id: 'qm_h1', itemId: 'herb_bianhe_tea', x: -12, z: 18 },
        { id: 'qm_h2', itemId: 'herb_star_sunflower', x: -2, z: 16 },
        { id: 'qm_h3', itemId: 'herb_bianhe_tea', x: 8.5, z: 17.5 },
        { id: 'qm_h4', itemId: 'herb_mint', x: -18, z: 22 }
      ],
      beasts: [
        { instanceId: 'qm_river_w', beastId: 'bianhe_water_spirit', placement: 'water', waterY: 0.0, x: -46, z: 0, patrolRadius: 6.5, speed: 0.54, aggroRadius: 8.5 },
        { instanceId: 'qm_river_e', beastId: 'bianhe_water_spirit', placement: 'water', waterY: 0.0, x: 46, z: 4, patrolRadius: 6.5, speed: 0.56, aggroRadius: 8.5 },
        { instanceId: 'qm_suburb_sw', beastId: 'suburb_ink_fox', placement: 'ground', x: -55, z: 46, patrolRadius: 7.5, speed: 0.58, aggroRadius: 8.5 },
        { instanceId: 'qm_suburb_se', beastId: 'suburb_ink_fox', placement: 'ground', x: 56, z: 48, patrolRadius: 7.5, speed: 0.58, aggroRadius: 8.5 },
        // 外围补充：汴河上下游两端、南郊田野两处（每图至少 8 只）
        { instanceId: 'qm_river_far_w', beastId: 'bianhe_water_spirit', placement: 'water', waterY: 0, x: -74, z: -10, patrolRadius: 6.5, speed: 0.55, aggroRadius: 8.5 },
        { instanceId: 'qm_river_far_e', beastId: 'bianhe_water_spirit', placement: 'water', waterY: 0, x: 74, z: 8, patrolRadius: 6.5, speed: 0.55, aggroRadius: 8.5 },
        { instanceId: 'qm_field_s', beastId: 'suburb_ink_fox', placement: 'ground', x: -4, z: 50, patrolRadius: 7.5, speed: 0.58, aggroRadius: 8.5 },
        { instanceId: 'qm_field_se', beastId: 'suburb_ink_fox', placement: 'ground', x: 32, z: 62, patrolRadius: 7.5, speed: 0.58, aggroRadius: 8.5 }
      ]
    },

    'egypt-giza-world': {
      mapId: 'egypt-giza-world',
      pageFile: 'egypt-giza-world.html',
      title: '埃及吉萨世界',
      titleEn: 'Giza Pyramids, Egypt',
      accentColor: '#62e2ff',
      spawnPos: { x: 148, z: 12 },
      clueIds: ['clue_egy_1', 'clue_egy_2', 'clue_egy_3', 'clue_egy_4'],
      nextPortalFile: 'mars-world.html',
      nextPortalZh: '火星红岩基地',
      nextPortalEn: 'Mars Red Rock Base',
      boss: {
        instanceId: 'boss_egypt_guardian',
        beastId: 'egypt_spirit_guardian',
        requiresClues: true,
        requiresAllNpcs: true,
        x: -36,
        z: -48,
        patrolRadius: 1.5,
        speed: 0.42,
        aggroRadius: 8.5,
        locationHint: '哈夫拉右侧、胡夫大金字塔后方时空隧道前',
        locationHintEn: 'Before the Time Portal right of Khafre & behind Great Khufu'
      },
      npcs: [
        {
          id: 'npc_egy_archaeologist',
          name: '金字塔考古导师 · 阿米娜',
          nameEn: 'Giza Archaeologist · Amina',
          role: '沙海文明解码者',
          roleEn: 'Desert Civilization Mentor',
          x: 16,
          z: -22,
          locationHint: '胡夫大金字塔南侧基座下',
          locationHintEn: 'Beneath the south base of Great Khufu Pyramid',
          robeColor: 0xd97706,
          accentColor: 0xfef08a,
          greeting: '黄沙之上的几何圈阵只显影半个游戏昼夜，风沙很快就会将它掩埋。',
          greetingEn: 'These desert geometric circles appear for just half a game day before drifting sands cover them.',
          stages: [
            {
              title: '第 1 阶 · 沙圈周期',
              titleEn: 'Stage 1 · Sand Circle Cycle',
              q: '吉萨沙海麦田圈采用游戏内“24 分钟昼夜周期”：显影 12 分钟、掩埋 12 分钟。1 小时（60 分钟）内能看到几次完整显影？',
              qEn: 'Giza’s sand circles follow a 24-minute cycle (12m visible, 12m buried). How many full cycles fit in 60 minutes?',
              options: [
                { text: '2 次完整周期（外加第 3 次的一半）', textEn: '2 full cycles (plus half of a 3rd)' },
                { text: '只有 1 次', textEn: 'Only 1 cycle' },
                { text: '10 次', textEn: '10 cycles' }
              ],
              correctIndex: 0,
              wrongHints: ['', '60 ÷ 24 算一算，可不止 1 次哦！', '10 × 24 = 240 分钟 = 4 小时啦。'],
              wrongHintsEn: ['', 'Divide 60 by 24—more than 1 cycle fits!', '10 × 24 = 240 minutes!'],
              explain: '60 ÷ 24 = 2.5 次！这样每天玩 30 分钟的少年也一定能亲眼观测到沙圈。',
              explainEn: '60 ÷ 24 = 2.5 cycles! Every 30-minute explorer gets a clear observation window.',
              reflectionPrompt: '记录下沙面刻痕，去绿洲采些草药等沙圈再次显影吧。',
              reflectionPromptEn: 'Explore the oasis herbs while waiting for the next sand alignment.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 精准记录',
              titleEn: 'Stage 2 · Field Notes',
              q: '面对转瞬即逝的考古现象，哪一种科考习惯最可靠？',
              qEn: 'When observing a fleeting natural phenomenon, which scientific habit is most reliable?',
              options: [
                { text: '立刻画草图、测数据并标注时间坐标', textEn: 'Sketch immediately, measure carefully & log timestamps' },
                { text: '凭模糊印象等明天再回忆', textEn: 'Rely on vague memory tomorrow' },
                { text: '自己编几个数字填上去', textEn: 'Make up fake numbers' }
              ],
              correctIndex: 0,
              wrongHints: ['', '细节很容易在几小时后忘掉哦！', '伪造数据会直接误导后续所有的推理。'],
              wrongHintsEn: ['', 'Details fade fast without field notes!', 'Invented numbers ruin every later calculation.'],
              explain: '一手实地记录与诚实求真，是一切科学发现的基石！',
              explainEn: 'Honest field notes and real measurements are the bedrock of discovery!',
              reflectionPrompt: '整理好笔记本，准备最后一阶考古破译。',
              reflectionPromptEn: 'Prepare your field notes for the final stage.',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 灵视钥匙',
              titleEn: 'Stage 3 · Spirit Sight',
              q: '开启吉萨的「外星精神力之门」后，我们将获得哪项能力去重新认识火星？',
              qEn: 'What new perception does Giza’s Alien Spirit Gate awaken for visiting Mars?',
              options: [
                { text: '高维灵视（穿透荒凉表象，看见火星光体城市）', textEn: 'Dimensional Spirit Sight (revealing Mars’s luminous crystal city)' },
                { text: '瞬间把金字塔搬走', textEn: 'Teleporting pyramids away' },
                { text: '永久隐身不再说话', textEn: 'Permanent silence' }
              ],
              correctIndex: 0,
              wrongHints: ['', '我们可不搬走金字塔，而是打开看世界的更高视角！', '觉醒的是洞察力，不是闭口不言。'],
              wrongHintsEn: ['', 'We gain a higher lens of perception, not pyramid-moving!', 'It awakens insight, not silence.'],
              explain: '带着「高维灵视」，准备前往黄金分割沙坛挑战守护者吧！',
              explainEn: 'With Spirit Sight, challenge the Guardian at the Golden-Ratio Spirit Gate!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 90, xp: 125, items: { herb_bell: 2 }, clue: WORLD_CLUES.clue_egy_1 }
        },
        {
          id: 'npc_egy_astronomer',
          name: '星历观测官 · 霍鲁斯',
          nameEn: 'Star-Calendar Astronomer · Horus',
          role: '日影与星象导师',
          roleEn: 'Solar Shadow & Star Mentor',
          x: 146,
          z: 36,
          locationHint: '狮身人面像广场北缘 · 观星沙坛',
          locationHintEn: 'North edge of Sphinx Plaza · Stargazing Terrace',
          robeColor: 0x1e3a8a,
          accentColor: 0x38bdf8,
          greeting: '金字塔的四面正对着东西南北，在正午日影交汇的瞬间，星门才会回应你的呼唤。',
          greetingEn: 'The Great Pyramids align to true cardinal directions; at noon shadow convergence, the Spirit Gate answers.',
          stages: [
            {
              title: '第 1 阶 · 方位测绘',
              titleEn: 'Stage 1 · Cardinal Directions',
              q: '面向北方站立，顺时针向右转 90°，这时你正对着哪个方向？',
              qEn: 'If you face North and turn 90° clockwise to your right, which direction are you facing?',
              options: [
                { text: '东方', textEn: 'East' },
                { text: '西方', textEn: 'West' },
                { text: '南方', textEn: 'South' }
              ],
              correctIndex: 0,
              wrongHints: ['', '面向北时，左手边才是西，右手边是东哦！', '转向南需要转 180°。'],
              wrongHintsEn: ['', 'Facing North, West is to your left and East is to your right!', 'Facing South takes a 180° turn.'],
              explain: '上北下南、左西右东！方向感是野外探索与星象定位的第一步。',
              explainEn: 'North-East-South-West clockwise! Clear orientation guides every expedition.',
              reflectionPrompt: '抬头看看沙漠星轨，稍后再来测算日影角度。',
              reflectionPromptEn: 'Observe the desert sky before the next astronomy stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 相似三角形',
              titleEn: 'Stage 2 · Shadow Ratio',
              q: '正午时，1 米高的木棍在沙地上投下 0.5 米长的影子；同一时刻，大金字塔的影子长 70 米，金字塔有多高？',
              qEn: 'At noon, a 1m stick casts a 0.5m shadow. At the same moment, a pyramid casts a 70m shadow. How tall is it?',
              options: [
                { text: '140 米', textEn: '140 meters' },
                { text: '35 米', textEn: '35 meters' },
                { text: '70 米', textEn: '70 meters' }
              ],
              correctIndex: 0,
              wrongHints: ['', '物体高度是影长的 2 倍（1 ÷ 0.5 = 2），不是一半哦！', '只有影长和身高 1:1 时才会是 70 米。'],
              wrongHintsEn: ['', 'Height is double the shadow (1 ÷ 0.5 = 2), not half!', '70m would only happen at a 1:1 shadow ratio.'],
              explain: '70 × 2 = 140 米！泰勒斯当年就是用一根木棍的影子测出了大金字塔的高度！',
              explainEn: '70 × 2 = 140m! Thales famously measured the Great Pyramid using a single stick’s shadow!',
              reflectionPrompt: '真棒！稍作休整，来听听星历的最后启示。',
              reflectionPromptEn: 'Rest briefly before the final celestial calendar insight.',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 守时与规律',
              titleEn: 'Stage 3 · Natural Timing',
              q: '星门为何不随时敞开，而是规定在特定时辰交汇开启？',
              qEn: 'Why does the Spirit Gate open only at a specific astronomical alignment instead of anytime?',
              options: [
                { text: '教人学会尊重自然规律与守时等待的耐心', textEn: 'To teach respect for natural cycles and patient timing' },
                { text: '因为星门电池接触不良', textEn: 'Because the gate has a loose battery' },
                { text: '因为管理员睡过头了', textEn: 'Because the gatekeeper overslept' }
              ],
              correctIndex: 0,
              wrongHints: ['', '星门靠宇宙规律运转，可没有电池！', '当然不是睡过头，而是天地节律的仪式感。'],
              wrongHintsEn: ['', 'Cosmic alignments don’t run on loose batteries!', 'It’s cosmic timing, not oversleeping!'],
              explain: '守住时间规律，方能与天地星辰共振！',
              explainEn: 'Respecting timing lets us resonate with the cosmos!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 90, xp: 125, items: { herb_mint: 2 }, clue: WORLD_CLUES.clue_egy_2 }
        },
        {
          id: 'npc_egy_mason',
          name: '黄金分割石匠 · 卡夫拉',
          nameEn: 'Golden-Ratio Mason · Khafra',
          role: '几何比例匠师',
          roleEn: 'Golden Ratio Architect',
          x: -10,
          z: 34,
          locationHint: '哈夫拉金字塔东侧堤道旁 · 黄金分割测绘台',
          locationHintEn: 'East foot of Khafre Pyramid beside the Causeway',
          robeColor: 0xca8a04,
          accentColor: 0xffffff,
          greeting: '金字塔的斜高与底边之间，藏着令天地都和谐的黄金比例 0.618。',
          greetingEn: 'Between the pyramid’s slant and base hides 0.618—the Golden Ratio of harmony.',
          stages: [
            {
              title: '第 1 阶 · 黄金比例',
              titleEn: 'Stage 1 · 0.618 Ratio',
              q: '一条 100 米长的沙坛轴线，按照黄金分割比例（≈ 0.618）来定位能源点，它距离起点大约是多少米？',
              qEn: 'Along a 100m desert axis, at what distance from the start does the Golden Ratio (~0.618) focal point sit?',
              options: [
                { text: '约 61.8 米', textEn: 'About 61.8 meters' },
                { text: '约 50 米', textEn: 'About 50 meters' },
                { text: '约 10 米', textEn: 'About 10 meters' }
              ],
              correctIndex: 0,
              wrongHints: ['', '50 米是正中心（0.5），黄金分割比一半稍多一点！', '10 米只是 0.1 处。'],
              wrongHintsEn: ['', '50m is the midpoint (0.5)—Golden Ratio is ~0.618!', '10m is just 0.1 of the length.'],
              explain: '100 × 0.618 = 61.8 米！向日葵螺旋、鹦鹉螺与星系旋臂都藏着这个比例。',
              explainEn: '100 × 0.618 = 61.8m! Sunflowers, nautilus shells, and galaxies share this ratio.',
              reflectionPrompt: '去沙坛边量一量步数，稍后再来探寻几何之美。',
              reflectionPromptEn: 'Pace out the plaza proportions before returning.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 斐波那契',
              titleEn: 'Stage 2 · Fibonacci Sequence',
              q: '自然界里与黄金分割紧密相连的“兔子数列（斐波那契数列）”：1, 1, 2, 3, 5, 8, ( ? )，括号里是几？',
              qEn: 'In the Fibonacci sequence tied to the Golden Ratio—1, 1, 2, 3, 5, 8, (?)—what comes next?',
              options: [
                { text: '13', textEn: '13' },
                { text: '11', textEn: '11' },
                { text: '16', textEn: '16' }
              ],
              correctIndex: 0,
              wrongHints: ['', '规律是前两个数相加等于下一个数：5 + 8 = ？', '16 是 8 的两倍，不符合“前两项之和”哦。'],
              wrongHintsEn: ['', 'Each term equals the sum of the two before it: 5 + 8 = ?', '16 is 8 × 2, not 5 + 8!'],
              explain: '5 + 8 = 13！越往后相邻两项的比值就越逼近 0.618 或 1.618。',
              explainEn: '5 + 8 = 13! Ratios of consecutive Fibonacci terms converge right onto 0.618 / 1.618.',
              reflectionPrompt: '稍事沉淀，准备最后一阶立体几何挑战。',
              reflectionPromptEn: 'Pause briefly before the final geometry stage.',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 金字塔面',
              titleEn: 'Stage 3 · Pyramid Faces',
              q: '一座标准的四棱锥金字塔，包含底面和侧面在内，一共有多少个面？',
              qEn: 'Including its square base and 4 triangular sides, how many faces does a square pyramid have in total?',
              options: [
                { text: '5 个面', textEn: '5 faces' },
                { text: '4 个面', textEn: '4 faces' },
                { text: '6 个面', textEn: '6 faces' }
              ],
              correctIndex: 0,
              wrongHints: ['', '4 个只是侧面三角形，别忘了脚下的正方形底面！', '6 个面是正方体（立方体）哦。'],
              wrongHintsEn: ['', '4 is just the triangular sides—don’t forget the square base!', '6 faces is a cube!'],
              explain: '1 个正方形底面 + 4 个三角形侧面 = 5 个面！稳如金字塔。',
              explainEn: '1 square base + 4 triangular sides = 5 faces! Rock-solid geometry.',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 90, xp: 125, items: { herb_heal: 2 }, clue: WORLD_CLUES.clue_egy_3 }
        },
        {
          id: 'npc_egy_cipher',
          name: '沙海摩斯译码师 · 妮菲',
          nameEn: 'Desert Morse Decoder · Nefert',
          role: '点划密码导师',
          roleEn: 'Dot-Dash Cipher Mentor',
          x: 46,
          z: -111,
          locationHint: '靠近胡夫大金字塔北侧的沙漠环线道路边',
          locationHintEn: 'Beside the desert road near Great Khufu Pyramid',
          robeColor: 0x0d9488,
          accentColor: 0xfacc15,
          greeting: '沙沟是“划”，沙坑是“点”。把点划连起来，就是穿越星海的摩斯密码！',
          greetingEn: 'Long trenches are dashes, small pits are dots—decode them to read the Morse star message!',
          stages: [
            {
              title: '第 1 阶 · SOS 求救',
              titleEn: 'Stage 1 · SOS Signal',
              q: '国际通用的摩斯密码求救信号“SOS”，对应的是哪一组点与划？',
              qEn: 'Which dot-and-dash pattern represents the universal Morse distress signal "SOS"?',
              options: [
                { text: '···  ---  ···（三短、三长、三短）', textEn: '... --- ... (3 dots, 3 dashes, 3 dots)' },
                { text: '· - · - · -', textEn: '.- .- .-' },
                { text: '--- --- ---', textEn: '--- --- ---' }
              ],
              correctIndex: 0,
              wrongHints: ['', 'S 是三点（···），O 是三划（---），合起来记住最简单！', '三个划（---）只是字母 O 哦。'],
              wrongHintsEn: ['', 'S = 3 dots (...), O = 3 dashes (---)!', 'Three dashes alone is just O!'],
              explain: '··· --- ···！即便在没有网络的荒漠或大海，手电筒与敲击声也能传递 SOS。',
              explainEn: '... --- ...! Even without cell service, a flashlight or knock can send SOS.',
              reflectionPrompt: '去沙坛边默念两遍点划节拍，一会儿回来破译数字密码。',
              reflectionPromptEn: 'Practice tapping the rhythm before returning to decode numbers.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 二进制思维',
              titleEn: 'Stage 2 · Binary Encoding',
              q: '摩斯密码只用“短点”和“长划”两种基本符号就能传递全世界的文字，这和现代计算机的哪种编码思想相通？',
              qEn: 'Morse code encodes entire messages using just dots and dashes. What modern computing idea shares this principle?',
              options: [
                { text: '用 0 和 1 组合万物的二进制思想', textEn: 'Binary (0 and 1 combinations)' },
                { text: '必须用 100 种不同颜色才能传消息', textEn: 'Needing 100 distinct colors' },
                { text: '完全随机乱发', textEn: 'Sending random noise' }
              ],
              correctIndex: 0,
              wrongHints: ['', '恰好相反，越简单的两态符号越抗干扰！', '随机乱发无法被接收端还原。'],
              wrongHintsEn: ['', 'Simple two-state signals resist noise best!', 'Random noise can’t be decoded reliably.'],
              explain: '化繁为简的编码之美，从沙海点划一直延续到今天的星际通信！',
              explainEn: 'Two-symbol encoding spans from desert Morse all the way to deep-space radio!',
              reflectionPrompt: '准备好了吗？来译出星门的最后一句口令。',
              reflectionPromptEn: 'Ready to decode the Spirit Gate’s final message?',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 星门密电',
              titleEn: 'Stage 3 · Gate Passphrase',
              q: '破译沙海摩斯密码“L-I-G-H-T”后，为何它能唤醒「外星精神力之门」？',
              qEn: 'After decoding the desert Morse word "L-I-G-H-T", why does it awaken the Alien Spirit Gate?',
              options: [
                { text: '“光”象征人类不被芯片蒙蔽的清醒好奇心与内在精神之光', textEn: '"Light" symbolizes humanity’s uncorrupted curiosity and inner clarity' },
                { text: '因为门锁刚好坏了叫“Light”', textEn: 'Because the lock is broken' },
                { text: '因为沙漠太晒需要遮阳', textEn: 'Because the desert needs shade' }
              ],
              correctIndex: 0,
              wrongHints: ['', '这可是跨越星际的精神暗号，不是坏掉的锁！', '“Light”指的是心灵与智慧之光。'],
              wrongHintsEn: ['', 'It’s an interstellar beacon, not a broken lock!', '"Light" stands for clarity and wisdom.'],
              explain: '内在之光已点亮！去哈夫拉右侧、胡夫大金字塔后方 (-36, -48) 的时空门前挑战守护者，开启火星之旅吧！',
              explainEn: 'Inner light awakened! Challenge the Guardian at (-36, -48), right of Khafre & behind Great Khufu, to unlock Mars!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 90, xp: 125, items: { herb_heal: 1, herb_bell: 1 }, clue: WORLD_CLUES.clue_egy_4 }
        }
      ],
      herbs: [
        { id: 'egy_h1', itemId: 'herb_giza_lotus', x: 144, z: 22 },
        { id: 'egy_h2', itemId: 'herb_cyber_cell', x: 152, z: 10 },
        { id: 'egy_h3', itemId: 'herb_giza_lotus', x: 136, z: 10 },
        { id: 'egy_h4', itemId: 'herb_bell', x: 150, z: 24 }
      ],
      beasts: [
        { instanceId: 'egy_desert_s', beastId: 'giza_sand_guardian', placement: 'ground', x: 40, z: 110, patrolRadius: 8.5, speed: 0.52, aggroRadius: 9.0 },
        { instanceId: 'egy_desert_n', beastId: 'giza_sand_guardian', placement: 'ground', x: -30, z: -90, patrolRadius: 8.5, speed: 0.54, aggroRadius: 9.0 },
        { instanceId: 'egy_desert_w', beastId: 'sahara_dune_scorpion', placement: 'ground', x: -110, z: -40, patrolRadius: 8.0, speed: 0.58, aggroRadius: 8.8 },
        { instanceId: 'egy_oasis_out', beastId: 'sahara_dune_scorpion', placement: 'ground', x: 185, z: -75, patrolRadius: 8.0, speed: 0.58, aggroRadius: 8.8 },
        // 外围补充：高原四周开阔沙漠（避开金字塔与营地，每图至少 8 只）
        { instanceId: 'egy_dune_far_w', beastId: 'giza_sand_guardian', placement: 'ground', x: -165, z: 130, patrolRadius: 8.5, speed: 0.53, aggroRadius: 9 },
        { instanceId: 'egy_dune_far_n', beastId: 'sahara_dune_scorpion', placement: 'ground', x: 80, z: -160, patrolRadius: 8.0, speed: 0.58, aggroRadius: 8.8 },
        { instanceId: 'egy_plateau_e', beastId: 'giza_sand_guardian', placement: 'ground', x: 80, z: -4, patrolRadius: 8.5, speed: 0.53, aggroRadius: 9 },
        { instanceId: 'egy_dune_far_s', beastId: 'sahara_dune_scorpion', placement: 'ground', x: -46, z: 180, patrolRadius: 8.0, speed: 0.58, aggroRadius: 8.8 }
      ]
    },

    'rainbow-crystal-world': {
      mapId: 'rainbow-crystal-world',
      pageFile: 'rainbow-crystal-world.html',
      title: '七彩水晶世界',
      titleEn: 'Rainbow Crystal World',
      accentColor: '#b87cff',
      spawnPos: { x: 4, z: 34 },
      clueIds: ['clue_rc_1', 'clue_rc_2', 'clue_rc_3', 'clue_rc_4'],
      nextPortalFile: 'celestial-palace.html',
      nextPortalZh: '九霄天庭',
      nextPortalEn: 'Celestial Palace',
      boss: {
        instanceId: 'boss_crystal_guardian',
        beastId: 'crystal_chakra_guardian',
        requiresClues: true,
        requiresAllNpcs: true,
        requiresCustomCheck: 'crystalChakrasLit',
        x: 18,
        z: -10,
        patrolRadius: 1.2,
        speed: 0.44,
        aggroRadius: 8.0,
        locationHint: '水晶圣殿右侧 · 时光隧道正前方',
        locationHintEn: 'Right in front of the Time Portal beside the Cathedral'
      },
      npcs: [
        {
          id: 'npc_rc_root',
          name: '赤曜晶柱守卫 · 磐石',
          nameEn: 'Root Crystal Warden · Panshi',
          role: '海底轮行动力导师',
          roleEn: 'Root Chakra Grounding Mentor',
          x: -10,
          z: 28,
          robeColor: 0xdc2626,
          accentColor: 0xfca5a5,
          greeting: '万丈高楼起于基石。七彩水晶的第一步，是扎根现实、战胜拖延！',
          greetingEn: 'Every tower begins with a solid base. The first crystal step is grounding in reality and beating procrastination!',
          stages: [
            {
              title: '第 1 阶 · 迈出第一步',
              titleEn: 'Stage 1 · First Action',
              q: '面对一项看起来很难的大作业，海底轮“行动力法则”最推荐怎么开始？',
              qEn: 'Facing a big, daunting project, what does Root Chakra grounding recommend first?',
              options: [
                { text: '拆成 10 分钟就能完成的一小步，立刻动手做第一题', textEn: 'Break it into a 10-minute first step and start right away' },
                { text: '先刷 2 小时短视频“找灵感”', textEn: 'Scroll short videos for 2 hours "for inspiration"' },
                { text: '等明天半夜再一口气写完', textEn: 'Wait until midnight tomorrow to cram' }
              ],
              correctIndex: 0,
              wrongHints: ['', '刷短视频往往越刷越不想动哦！', '拖到半夜只会让自己焦虑又困倦。'],
              wrongHintsEn: ['', 'Endless scrolling drains momentum instead of building it!', 'Midnight cramming only spikes stress.'],
              explain: '先做 10 分钟，行动本身就会消除一大半焦虑！',
              explainEn: 'Starting with just 10 minutes dissolves most procrastination anxiety!',
              reflectionPrompt: '在水晶广场散步采一朵灵草，沉淀一下踏实的行动力。',
              reflectionPromptEn: 'Gather a crystal herb and return when ready.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 七日节奏',
              titleEn: 'Stage 2 · Seven-Day Cadence',
              q: '七彩水晶世界共有 7 大脉轮，规定“每日限开 1 轮”。如果每天稳步修炼 1 轮，第几天能全部贯通？',
              qEn: 'Rainbow Crystal World unlocks strictly 1 of 7 chakras per day. On which day are all 7 harmonized?',
              options: [
                { text: '第 7 天', textEn: 'Day 7' },
                { text: '第 1 天一口气全点亮', textEn: 'All 7 on Day 1' },
                { text: '第 14 天', textEn: 'Day 14' }
              ],
              correctIndex: 0,
              wrongHints: ['', '急功近利地一口气刷完会破坏沉淀节奏哦！', '每天 1 轮，7 轮只需要 7 天，不用 14 天。'],
              wrongHintsEn: ['', 'Rushing all 7 in one day breaks mindful reflection!', '1 chakra per day takes 7 days, not 14.'],
              explain: '7 天稳步积累，每一步都走得扎实！',
              explainEn: '7 steady days build lasting mastery!',
              reflectionPrompt: '守住节奏，准备海底轮最后一问。',
              reflectionPromptEn: 'Prepare for the Root Warden’s final question.',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 现实锚点',
              titleEn: 'Stage 3 · Real-World Anchor',
              q: '游戏外哪种日常习惯，最能像“赤红海底轮”一样稳固你的身心安全感？',
              qEn: 'Which real-life habit strengthens your Root stability most?',
              options: [
                { text: '每天户外晒太阳运动、按时吃饭睡觉并整理书桌', textEn: 'Daily outdoor movement, regular meals & sleep, and a tidy desk' },
                { text: '一整天关在黑屋里不喝水', textEn: 'Staying in a dark room skipping water' },
                { text: '把闹钟全部关掉', textEn: 'Turning off all alarms' }
              ],
              correctIndex: 0,
              wrongHints: ['', '晒太阳、喝水与运动才是身体最需要的能量！', '规律作息才能让人感到笃定与自信。'],
              wrongHintsEn: ['', 'Sunlight, water, and movement keep you grounded!', 'Steady routines build real confidence.'],
              explain: '扎根现实生活，心才不会随虚拟风浪漂浮！',
              explainEn: 'Rooted in healthy real-world habits, your mind stays steady anywhere!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 95, xp: 130, items: { herb_cloud_lotus: 2 }, clue: WORLD_CLUES.clue_rc_1 }
        },
        {
          id: 'npc_rc_heart',
          name: '翠心共鸣师 · 岚音',
          nameEn: 'Heart Resonance Guide · Lanyin',
          role: '心轮与喉轮导师',
          roleEn: 'Heart & Throat Chakra Mentor',
          x: 12,
          z: 26,
          robeColor: 0x10b981,
          accentColor: 0x60a5fa,
          greeting: '心轮教你接纳不完美，喉轮教你用真诚的语言说出自己的真实想法。',
          greetingEn: 'The Heart Chakra embraces imperfection; the Throat Chakra speaks your honest truth.',
          stages: [
            {
              title: '第 1 阶 · 接纳不完美',
              titleEn: 'Stage 1 · Self-Compassion',
              q: '考试或比赛没拿到满分时，符合“翠绿心轮”智慧的自我对话是哪一句？',
              qEn: 'When a test or match falls short of 100%, which self-talk reflects Heart Chakra wisdom?',
              options: [
                { text: '“这次错题刚好帮我发现了盲区，我改掉它就会更强！”', textEn: '"These mistakes just showed me what to improve—fixing them makes me stronger!"' },
                { text: '“我真是太笨了，干脆放弃算了。”', textEn: '"I’m hopeless—I should just quit."' },
                { text: '“肯定全是别人的错，我不可能错。”', textEn: '"It’s everyone else’s fault; I never err."' }
              ],
              correctIndex: 0,
              wrongHints: ['', '自我否定会熄灭好奇心，允许自己一步步变好！', '推卸责任也会让人错过成长的机会哦。'],
              wrongHintsEn: ['', 'Self-putdowns dim curiosity—give yourself room to grow!', 'Blaming others hides what we can improve.'],
              explain: '接纳自己的不完美，同时勇敢复盘改进，就是成长型思维！',
              explainEn: 'Accepting imperfection while learning from errors is true growth mindset!',
              reflectionPrompt: '去看看透明水晶动物们，待会儿再来练习喉轮表达。',
              reflectionPromptEn: 'Stroll past the crystal creatures before the next stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 真诚表达',
              titleEn: 'Stage 2 · Honest Voice',
              q: '天蓝“喉轮”提醒少年们在讨论时要敢于表达真实观点，下面哪种表达最可贵？',
              qEn: 'The sky-blue Throat Chakra honors authentic expression. Which habit is most valuable?',
              options: [
                { text: '先认真听懂他人理由，再用自己的话清晰说出同意或质疑的地方', textEn: 'Listen carefully first, then clearly voice your own reasoning' },
                { text: '大家说什么我就跟着复制粘贴', textEn: 'Copy whatever the loudest voice says' },
                { text: '从头到尾只会说“随便”', textEn: 'Only ever say "whatever"' }
              ],
              correctIndex: 0,
              wrongHints: ['', '人云亦云会让自己的声音慢慢消失哦。', '勇敢说出“为什么”，哪怕观点还在摸索中也很棒！'],
              wrongHintsEn: ['', 'Echoing the crowd erases your own voice!', 'Sharing your "why"—even imperfectly—builds real confidence!'],
              explain: '清晰而友善地表达真实想法，比复制任何标准答案都更闪耀！',
              explainEn: 'Speaking thoughtfully in your own voice outshines any canned answer!',
              reflectionPrompt: '稍作停顿，准备共鸣师的最后一问。',
              reflectionPromptEn: 'Pause briefly before the final resonance question.',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 棱镜折射',
              titleEn: 'Stage 3 · Prism Light',
              q: '一束白光穿过水晶三棱镜后，会折射分散出几种彩虹基本色光（赤橙黄绿青蓝紫）？',
              qEn: 'When white sunlight passes through a crystal prism, how many classic rainbow bands does it reveal?',
              options: [
                { text: '7 种', textEn: '7 colors' },
                { text: '2 种', textEn: '2 colors' },
                { text: '12 种', textEn: '12 colors' }
              ],
              correctIndex: 0,
              wrongHints: ['', '红橙黄绿青蓝紫，可不止 2 种哦！', '经典七色虹光对应 7 个水晶脉轮！'],
              wrongHintsEn: ['', 'Red, orange, yellow, green, blue, indigo, violet—more than 2!', 'The classic rainbow spectrum has 7 bands, matching the 7 chakras!'],
              explain: '正是 7 色光谱！每一种情绪与天赋合在一起，才构成完整的生命之光。',
              explainEn: '7 spectral hues—together, all of your strengths form one radiant whole!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 95, xp: 130, items: { herb_mint: 2 }, clue: WORLD_CLUES.clue_rc_2 }
        },
        {
          id: 'npc_rc_focus',
          name: '眉心专注导师 · 静玄',
          nameEn: 'Third-Eye Focus Mentor · Jingxuan',
          role: '反多巴胺陷阱导师',
          roleEn: 'Deep Focus & Clarity Mentor',
          x: -12,
          z: 16,
          robeColor: 0x4f46e5,
          accentColor: 0xa5b4fc,
          greeting: '靛蓝眉心轮被称为“专注心眼”，它能帮你看穿令人上瘾的虚幻多巴胺陷阱。',
          greetingEn: 'The indigo Third-Eye Chakra is your lens of deep focus—seeing right through engineered dopamine traps.',
          stages: [
            {
              title: '第 1 阶 · 识别陷阱',
              titleEn: 'Stage 1 · Spotting Traps',
              q: '赛博“奶头乐”游戏常常用“连续签到警告、红色小红点、无限自动连播”让人停不下来，这利用了什么心理？',
              qEn: 'Endless autoplay, red badges, and streak threats keep people hooked. What are they exploiting?',
              options: [
                { text: '制造焦虑与即时多巴胺刺激，夺走人的自主停手能力', textEn: 'Urgency & instant dopamine loops designed to override your self-control' },
                { text: '在免费帮大家锻炼手指', textEn: 'Free finger exercise' },
                { text: '帮你节省电费', textEn: 'Saving electricity' }
              ],
              correctIndex: 0,
              wrongHints: ['', '无限连播可是为了让你多看几小时屏幕，不会省电哦！', '认清设计套路，就不会轻易上钩啦。'],
              wrongHintsEn: ['', 'Autoplay keeps screens running longer, not saving power!', 'Spotting the hook helps you step away freely.'],
              explain: '看穿“红色催促”只是算法钩子，你就能随时优雅地按下暂停键！',
              explainEn: 'Seeing algorithmic hooks clearly puts you back in charge of the pause button!',
              reflectionPrompt: '闭眼休息 10 秒钟，去广场逛一圈再来继续。',
              reflectionPromptEn: 'Rest your eyes briefly before returning to the mentor.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 番茄专注',
              titleEn: 'Stage 2 · Deep Work Math',
              q: '静玄采用“25 分钟专注 + 5 分钟休息”的番茄工作法。连续完成 3 轮专注与休息（含第 3 次休息），一共过去了多少分钟？',
              qEn: 'Using a 25-min focus + 5-min break Pomodoro cycle, how many minutes pass across 3 full cycles?',
              options: [
                { text: '90 分钟（1.5 小时）', textEn: '90 minutes (1.5 hours)' },
                { text: '60 分钟', textEn: '60 minutes' },
                { text: '75 分钟', textEn: '75 minutes' }
              ],
              correctIndex: 0,
              wrongHints: ['', '每轮 25 + 5 = 30 分钟，3 轮就是 3 × 30！', '75 分钟只算了专注时间，忘了加上休息的 15 分钟哦。'],
              wrongHintsEn: ['', 'Each cycle is 25 + 5 = 30 mins, so 3 cycles = 3 × 30!', '75 mins skips the three 5-minute breaks!'],
              explain: '3 × 30 = 90 分钟！恰好吻合人体一个完整的精力专注节律。',
              explainEn: '3 × 30 = 90 minutes—matching a natural human ultradian focus rhythm!',
              reflectionPrompt: '再沉淀片刻，准备最后一阶定力心法。',
              reflectionPromptEn: 'Pause briefly before the final focus stage.',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 心流护盾',
              titleEn: 'Stage 3 · Flow Aegis',
              q: '当你真正进入读书、画画或解数理题的“心流（Flow）”状态时，会有什么样的感受？',
              qEn: 'What does true "Flow" feel like when deeply absorbed in reading, drawing, or solving a puzzle?',
              options: [
                { text: '外界杂念消失、时间过得飞快，完成后感到充实而平静', textEn: 'Distractions fade, time flies, and you feel fulfilled and calm afterward' },
                { text: '越做越暴躁想摔东西', textEn: 'Furious and wanting to smash things' },
                { text: '脑袋一片空白什么都不记得', textEn: 'Total blank exhaustion with zero memory' }
              ],
              correctIndex: 0,
              wrongHints: ['', '心流让人平静专注，而不是暴躁哦。', '充实而愉悦的成就感才是真正的心流体验！'],
              wrongHintsEn: ['', 'Flow brings calm absorption, not anger!', 'True flow leaves you energized and fulfilled.'],
              explain: '心流护盾已为你凝结！这是对抗一切浮躁幻象的最强屏障。',
              explainEn: 'Your Flow Aegis is forged—the strongest shield against shallow distractions!',
              cooldownMs: 0,
              stageReward: { gold: 45, xp: 70 }
            }
          ],
          rewards: { gold: 95, xp: 130, items: { herb_bell: 2 }, clue: WORLD_CLUES.clue_rc_3 }
        },
        {
          id: 'npc_rc_crown',
          name: '顶轮引路星使 · 琉璃',
          nameEn: 'Crown Star Envoy · Liuli',
          role: '七轮贯通引路人',
          roleEn: 'Crown Chakra Envoy',
          x: 14,
          z: 16,
          robeColor: 0x9333ea,
          accentColor: 0xfef9c3,
          greeting: '七道虹光贯通头顶之时，便是前往九霄天庭、俯瞰人间烟火的起点。',
          greetingEn: 'When all seven rainbow beams crown your spirit, the Rainbow Bridge to Celestial Palace opens.',
          stages: [
            {
              title: '第 1 阶 · 晶体对称',
              titleEn: 'Stage 1 · Hexagonal Quartz',
              q: '观察七彩水晶广场周围的天然石英晶柱，它们的横截面大多是几边形？',
              qEn: 'Observe the natural quartz crystal pillars around the plaza—how many sides does their hexagonal cross-section have?',
              options: [
                { text: '6 边形（六棱柱）', textEn: '6 sides (hexagonal)' },
                { text: '3 边形', textEn: '3 sides' },
                { text: '10 边形', textEn: '10 sides' }
              ],
              correctIndex: 0,
              wrongHints: ['', '提示就在名字里：“六棱晶柱”哦！', '自然界石英晶体最常见的是 6 边形结构。'],
              wrongHintsEn: ['', 'Think "hexagonal" = how many sides?', 'Natural quartz crystals famously form 6-sided prisms!'],
              explain: '雪花、蜂巢与石英晶柱都偏爱六边形，这是自然界最省料又稳固的几何奇迹！',
              explainEn: 'Snowflakes, honeycombs, and quartz all love hexagons—nature’s strongest efficiency!',
              reflectionPrompt: '环顾广场晶柱，稍后再来确认通往天庭的心境。',
              reflectionPromptEn: 'Admire the crystal pillars before returning for the next stage.',
              cooldownMs: 180000,
              stageReward: { gold: 30, xp: 45 }
            },
            {
              title: '第 2 阶 · 整体合流',
              titleEn: 'Stage 2 · Sevenfold Unity',
              q: '为什么不能只练顶轮，而必须从海底轮到顶轮逐一打通七大脉轮？',
              qEn: 'Why must all seven chakras be balanced from Root to Crown instead of skipping straight to the top?',
              options: [
                { text: '行动力、情感、自信、共情、表达、专注与智慧相辅相成，缺一不可', textEn: 'Action, emotion, confidence, empathy, voice, focus & wisdom support one another' },
                { text: '因为楼梯少了几级爬不上去', textEn: 'Because the stairs are missing steps' },
                { text: '只是为了多等几天', textEn: 'Just to waste extra days' }
              ],
              correctIndex: 0,
              wrongHints: ['', '没有扎实的日常行动与共情，高空楼阁很容易摇晃哦。', '每一步都是为了让你成为完整而平衡的自己！'],
              wrongHintsEn: ['', 'Without grounded habits and empathy, lofty ideas wobble!', 'Every step builds a balanced, resilient whole!'],
              explain: '七境合一，方能无惧风浪！',
              explainEn: 'All seven faculties together make you unstoppable!',
              reflectionPrompt: '七彩虹桥即将展开，来迎接最后一问。',
              reflectionPromptEn: 'The Rainbow Bridge awaits—ready for the final question?',
              cooldownMs: 180000,
              stageReward: { gold: 35, xp: 55 }
            },
            {
              title: '第 3 阶 · 天庭之阶',
              titleEn: 'Stage 3 · Bridge to Heaven',
              q: '击败中央广场的「千面棱镜幻魔」后，七彩虹阶将把{hero}送往哪一重境界？',
              qEn: 'After defeating the Prism Illusion Weaver in the central plaza, where does the Rainbow Bridge lead?',
              options: [
                { text: '九霄天庭（修习澄明冥想，准备重返人间）', textEn: 'Celestial Palace (Lucid Meditation before returning to Earth)' },
                { text: '回到起点重新选年龄', textEn: 'Back to re-pick age' },
                { text: '掉进糖果罐里', textEn: 'Into a candy jar' }
              ],
              correctIndex: 0,
              wrongHints: ['', '我们已经一路走到第 9 站啦，前方是九霄天庭！', '糖果世界是艺术通关的创客秘境哦。'],
              wrongHintsEn: ['', 'Ahead lies Celestial Palace!', 'Candy World is the art-mastery maker sanctuary.'],
              explain: '四位导师试炼与广场中央水晶柱的 7 脉轮全部点亮后，时空隧道前（x:22, z:-14）就会现身「千面棱镜幻魔」！',
              explainEn: 'Once all 4 Mentor trials AND all 7 Chakras at the Central Crystal Pillar are lit, challenge the Prism Illusion Weaver before the Time Portal (22, -14)!',
              cooldownMs: 0,
              stageReward: { gold: 50, xp: 75 }
            }
          ],
          rewards: { gold: 100, xp: 140, items: { herb_cloud_lotus: 1, herb_bell: 1 }, clue: WORLD_CLUES.clue_rc_4 }
        }
      ],
      herbs: [
        { id: 'rc_h1', itemId: 'herb_prism_dew', x: -16, z: 22 },
        { id: 'rc_h2', itemId: 'herb_magma_flower', x: 18, z: 22 },
        { id: 'rc_h3', itemId: 'herb_prism_dew', x: -6, z: 32 },
        { id: 'rc_h4', itemId: 'herb_cloud_lotus', x: 10, z: 32 }
      ],
      beasts: [
        { instanceId: 'rc_sea_nw', beastId: 'prism_sea_serpent', placement: 'water', waterY: 0.0, x: -64, z: -44, patrolRadius: 8.5, speed: 0.58, aggroRadius: 9.0 },
        { instanceId: 'rc_sea_se', beastId: 'prism_sea_serpent', placement: 'water', waterY: 0.0, x: 64, z: 48, patrolRadius: 8.5, speed: 0.58, aggroRadius: 9.0 },
        { instanceId: 'rc_shore_sw', beastId: 'crystal_shore_lynx', placement: 'ground', x: -54, z: 48, patrolRadius: 7.0, speed: 0.6, aggroRadius: 8.5 },
        { instanceId: 'rc_shore_ne', beastId: 'crystal_shore_lynx', placement: 'ground', x: 56, z: -42, patrolRadius: 7.0, speed: 0.6, aggroRadius: 8.5 },
        // 外围补充：南海与东海、北岸与西岸（每图至少 8 只）
        { instanceId: 'rc_sea_s', beastId: 'prism_sea_serpent', placement: 'water', waterY: 0, x: 6, z: 86, patrolRadius: 8.5, speed: 0.58, aggroRadius: 9 },
        { instanceId: 'rc_sea_e', beastId: 'prism_sea_serpent', placement: 'water', waterY: 0, x: 86, z: 22, patrolRadius: 8.5, speed: 0.58, aggroRadius: 9 },
        { instanceId: 'rc_shore_n', beastId: 'crystal_shore_lynx', placement: 'ground', x: -2, z: -66, patrolRadius: 7.0, speed: 0.6, aggroRadius: 8.5 },
        { instanceId: 'rc_shore_w', beastId: 'crystal_shore_lynx', placement: 'ground', x: -66, z: 6, patrolRadius: 7.0, speed: 0.6, aggroRadius: 8.5 }
      ]
    }
  };

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.WORLD_CLUES = WORLD_CLUES;
  global.GHIBLI_RPG.WORLD_CONFIGS = WORLD_CONFIGS;

  if (global.GHIBLI_RPG.DATA) {
    global.GHIBLI_RPG.DATA.WORLD_CLUES_BY_ID = WORLD_CLUES;
    global.GHIBLI_RPG.DATA.WORLD_CONFIGS = WORLD_CONFIGS;
  }
})(window);
