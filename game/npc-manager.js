(function (global) {
  'use strict';

  const SEEN_INTRO_KEY = 'amys_npc_seen_intro_v1';
  const COMFORT_HEAL_KEY = 'amys_npc_comfort_heal_v1';
  const ENABLED_WORLDS = new Set([
    'ghibli-valley',
    'taohuagu',
    'dragon-masters-world',
    'van-gogh-world',
    'qingming-shanghe-tu',
    'oriental-cyberpunk-world',
    'hongyadong',
    'egypt-giza-world',
    'mars-world',
    'rainbow-crystal-world',
    'celestial-palace'
  ]);

  const HEROES = {
    emi: {
      id: 'emi',
      portrait: 'npcs/heroes/emi.png',
      portraitFocus: '50% 18%',
      name: '艾米 · Emi',
      nameEn: 'Emi',
      role: '风之河谷少女旅人',
      roleEn: 'Wind Valley Traveler',
      themeColor: '#3ca86a',
      accentColor: '#ffd875',
      hairColor: '#7a4b2a',
      outfitColor: '#489b6e',
      emoji: '🌬️',
      visualDesc: '13岁微卷栗发少女，别着木风车发卡，绿白亚麻冒险衫，斜挎草药棋袋皮包',
      visualDescEn: '13-year-old girl with wavy chestnut hair, wooden pinwheel hairpin, green-white linen tunic & herb satchel'
    },
    fred: {
      id: 'fred',
      portrait: 'npcs/heroes/fred.png',
      portraitFocus: '50% 18%',
      name: '弗雷德 · Fred',
      nameEn: 'Fred',
      role: '风之河谷少年旅人',
      roleEn: 'Wind Valley Explorer',
      themeColor: '#2e86ab',
      accentColor: '#f6bd60',
      hairColor: '#26303d',
      outfitColor: '#2e6f5e',
      emoji: '🧭',
      visualDesc: '13岁黑发少年，头上架着黄铜护目镜，深绿探险外套，背着木工小卡尺与竹笛行囊',
      visualDescEn: '13-year-old boy with tousled dark hair, brass goggles, forest-green coat, caliper & bamboo flute pack'
    },
    zero_seven: {
      id: 'zero_seven',
      portrait: 'npcs/oriental-cyberpunk-world/zero_seven.png',
      name: '零七',
      nameEn: 'Zero-7',
      role: '觉醒少年社同伴',
      roleEn: 'Awaken Youth Club Companion',
      themeColor: '#1d4ed8',
      accentColor: '#22d3ee',
      hairColor: '#1e293b',
      outfitColor: '#1d4ed8',
      emoji: '⚡',
      visualDesc: '14岁深蓝机能风少年，脖颈挂着拔线的旧脑机耳机，手握纸质笔记本',
      visualDescEn: '14-year-old boy in cobalt tech hoodie with unplugged neural headset and paper notebook'
    },
    xiao_kui: {
      id: 'xiao_kui',
      portrait: 'npcs/oriental-cyberpunk-world/xiao_kui.png',
      name: '小葵',
      nameEn: 'Xiao Kui',
      role: '觉醒少年社同伴',
      roleEn: 'Awaken Youth Club Companion',
      themeColor: '#e11d48',
      accentColor: '#fbbf24',
      hairColor: '#4a2c2a',
      outfitColor: '#e11d48',
      emoji: '🌻',
      visualDesc: '12岁玫红运动夹克少女，佩戴向日葵徽章，怀抱胶带改装的旧电子词典',
      visualDescEn: '12-year-old girl in rose sport jacket with sunflower badge and taped pocket dictionary'
    }
  };

  function beat(speaker, text, textEn) {
    return { speaker, text, textEn };
  }

  function standardNpc({
    portrait, portraitFocus, name, nameEn, role, roleEn, themeColor, accentColor, emoji,
    hairColor, outfitColor, visualDesc, visualDescEn,
    introBeats, returnBeats, notReadyBeats, loreBeats, guideText, guideTextEn,
    stageClearBeats, cooldownBeats, completedBeats, spiritSightBeats,
    passcodeHintBeats, passcodeMathHintBeats
  }) {
    return {
      portrait,
      portraitFocus: portraitFocus || '50% 20%',
      name,
      nameEn,
      role,
      roleEn,
      themeColor: themeColor || '#3b82f6',
      accentColor: accentColor || '#ffd875',
      hairColor: hairColor || '#4b382a',
      outfitColor: outfitColor || themeColor || '#3b82f6',
      emoji: emoji || '✨',
      visualDesc: visualDesc || '',
      visualDescEn: visualDescEn || '',
      introBeats: introBeats || [],
      returnBeats: returnBeats || introBeats || [],
      notReadyBeats: notReadyBeats || [],
      loreBeats: loreBeats || [],
      guideText: guideText || '',
      guideTextEn: guideTextEn || '',
      stageClearBeats: stageClearBeats || [],
      cooldownBeats: cooldownBeats || [],
      completedBeats: completedBeats || [],
      spiritSightBeats: spiritSightBeats || null,
      passcodeHintBeats: passcodeHintBeats || null,
      passcodeMathHintBeats: passcodeMathHintBeats || null
    };
  }

  const WORLDS = {
    'ghibli-valley': {
      npc_guide: standardNpc({
        portrait: 'npcs/ghibli-valley/npc_guide.png',
        name: '林风向导 · 阿夏',
        nameEn: 'Wind Guide · Asha',
        role: '集市守望向导 · 规律作息导师',
        roleEn: 'Guide & Circadian Rhythm Mentor',
        themeColor: '#3b86b8',
        accentColor: '#f4d27a',
        hairColor: '#5c3c24',
        outfitColor: '#3b86b8',
        emoji: '🧭',
        visualDesc: '天蓝防风斗篷配暖黄草帽的女向导，挂黄铜指北针与晨昏沙漏',
        visualDescEn: 'Breezy valley guide in sky-blue cloak, straw sunhat, brass compass & hourglass',
        introBeats: [
          beat('npc', '早呀，{hero}！昨晚西北山坡那座青苔石拱又在嗡嗡震动了，连集市檐角的风铃都响了一整夜。', 'Morning, {hero}! The mossy stone arch on the northwest ridge hummed all night—even the market windbells chimed!'),
          beat('hero', '我也听见了，像是有很远的地方在求救……阿夏姐，石拱后面到底连着哪里？', 'I heard it too, like a faraway place calling for help... Asha, what lies behind that stone arch?'),
          beat('npc', '老辈说那是先贤留下的时空门。集齐四位导师的线索、赢过苍岚魔龙才会苏醒。不过看你鞋带还松着半截呢，现在心情怎么样？', 'Elders call it a Time Portal. Gather 4 mentor clues and pass Zephyr Wyrm to wake it. First though—your shoelace is untied! How are you feeling right now?')
        ],
        returnBeats: [
          beat('npc', '风向真舒服，{hero}！准备好接下我的向导试炼，还是想先吹吹风聊聊天？', 'Lovely breeze today, {hero}! Ready for my pathfinder trial, or just stopping for a chat?')
        ],
        notReadyBeats: [
          beat('hero', '拯救远方听起来压力好大……我今天只想先在河边吹吹风可以吗？', 'Saving a distant world sounds huge... Could I just walk by the river and catch the breeze first?'),
          beat('npc', '当然可以呀！谁规定十三岁一睡醒就得背起全世界的担子？河边的风铃草开得正好，去跑两圈、踩踩木桥，等你想去看看外面的天了再来找我，石门不会跑掉的。', 'Of course! Nobody says a thirteen-year-old has to save the world before breakfast. Pick Windbells by the bank, cross the timber bridge, and come back whenever curiosity calls!')
        ],
        loreBeats: [
          beat('npc', '顾先生夜观星轨说，昨晚那阵电磁杂波来自很远的 2076 钢铁大城——那儿的人把脑筋和双脚都交给了胶囊舱与机器。', 'Gu Qingfeng read the starlight—those tremors came from a distant 2076 steel megacity where folks hand their legs and thoughts over to pods.'),
          beat('npc', '越是遇上急事，好向导越要学会两件事：出发前用自己的脑子算清路程，天黑前收工睡个整觉。', 'Whenever trouble brews, a real pathfinder keeps two anchors: measure your route with your own head, and sleep on time when dusk falls.')
        ],
        guideText: '东岸集市起跑、茶亭采药备足补给、西岸问棋、西山修风车——集齐 4 条情报即可去西北石拱挑战「苍岚魔龙」！',
        guideTextEn: 'Visit Market, Tea Terrace, Chess Bank & Windmill Hill—gather all 4 clues to face Zephyr Wyrm at the northwest arch!',
        stageClearBeats: [
          beat('npc', '算得漂亮！勾股数字长进你心里，走夜路就不容易慌了。', 'Sharp math! Right-triangle distance sits right in your head now.'),
          beat('npc', '九十分钟一轮的深睡周期记牢啦！把白天看过的风和数理安稳存进梦里。', 'Six 90-minute sleep cycles locked in—sweet dreams store everything you learned!'),
          beat('npc', '收好「风行徽章」！不管走多远，按时休息、脚踏实地的人永远走得最稳。', 'Take the Windrunner Emblem! Steady rest and honest steps carry you farthest.')
        ],
        cooldownBeats: [
          beat('npc', '先去河畔散散步、顺便校准一下「晨昏作息钟」，过几分钟再来找我！', 'Stroll by the water or align your Circadian Rest Clock—we will pick up right after!')
        ],
        completedBeats: [
          beat('npc', '西北石拱已经开始泛着淡粉桃光啦，{hero}！跨过去就是十里桃花谷咯。', 'Peach light is shimmering inside the northwest arch, {hero}! Peach Blossom Valley awaits beyond.')
        ]
      }),
      npc_scholar: standardNpc({
        portrait: 'npcs/ghibli-valley/npc_scholar.png',
        name: '河畔弈棋学者 · 顾清风',
        nameEn: 'Chess Scholar · Gu Qingfeng',
        role: '弈棋与时间表规划导师',
        roleEn: 'Go Strategist & Daily Schedule Mentor',
        themeColor: '#2d7a6e',
        accentColor: '#e9c46a',
        hairColor: '#1f2937',
        outfitColor: '#2d7a6e',
        emoji: '♟️',
        visualDesc: '青衫青年学者，坐于垂柳石桌旁执黑玉棋子，袖口绣星轨刻度',
        visualDescEn: 'Calm scholar in teal robe holding a Go stone by a riverside stone table',
        introBeats: [
          beat('npc', '嘘——先别惊动水面那只白鹭。{hero}，你看这盘棋，刚才我故意在边角走错一步，你猜整盘棋输了吗？', 'Shh—let that heron stay still. Look at this Go board, {hero}: I intentionally misplayed a corner. Did I lose the whole game?'),
          beat('hero', '咦？边角丢了三颗子，可中间的大龙反而活得更宽敞了！', 'Wait—you lost three corner stones, yet your center group suddenly has way more room to breathe!'),
          beat('npc', '好眼力！外头的人用“零失误 AI”代走每一步，生怕走错半步。可下棋和成长一样，不敢试错的人永远看不见整张棋盘。', 'Sharp eyes! Outsiders let zero-error AI play every move out of fear. Yet in Go and life, anyone afraid of mistakes never sees the whole board.')
        ],
        returnBeats: [
          beat('npc', '茶还温着呢，{hero}。今天想摆一局新棋，还是先听听白鹭的故事？', 'The tea is still warm, {hero}. Ready for the next board, or just lingering by the river?')
        ],
        notReadyBeats: [
          beat('hero', '我算题偶尔会粗心算错，怕答不好先生的考题……', 'Sometimes I make silly math slips... What if I get your puzzle wrong?'),
          beat('npc', '哈哈，你看我石桌底下那一摞草稿纸，全是我算错划掉的！AI 零毫秒吐出答案，那是机器长本事；自己走错两步再找回症结，才会长进你的脑子里。喝口茶，定下心再来。', 'Haha! Look under my table—a whole stack of crossed-out scratch paper! AI answers in 0 ms, growing its weights, not your mind. Making mistakes and finding why is how real wisdom grows.')
        ],
        loreBeats: [
          beat('npc', '二十四小时就像一张十九路大棋盘：睡眠、专注、户外奔跑、自由创作各有各的领地，缺一角便容易塌方。', 'Twenty-four hours is a 19×19 Go board: rest, focus, outdoor play, and making things each hold vital territory.'),
          beat('npc', '将来你若遇见号称“算尽天下”的黑盒巨人，记得拿出自己的草稿纸，跟它掰扯掰扯逻辑。', 'If you ever meet a giant machine claiming zero flaws, pull out your scratch paper and check its math yourself.')
        ],
        guideText: '若还没拜访巴鲁大叔或采药婆婆，顺着木桥去西山风车与东岸茶亭就能凑齐线索。',
        guideTextEn: 'Cross the bridge to Uncle Pazu’s windmill and Granny Mei’s tea terrace to complete the valley clues.',
        stageClearBeats: [
          beat('npc', '时间象限分得明明白白，棋局先手已经稳一半了。', 'Clean time quadrants—half your board is already secure!'),
          beat('npc', '专注四小时胜过疲惫死磕六小时，留白才是棋里最贵的气口。', 'Four focused hours beat six exhausted ones—breathing room makes the dragon live!'),
          beat('npc', '「弃子争先，守住全局」！拿好风铃秘卷，去见识更大的棋盘吧。', 'Sacrifice small corners to command the whole board! Carry this Windchime Scroll proudly.')
        ],
        cooldownBeats: [
          beat('npc', '棋局讲究停一手看全局。去「24 小时时间表罗盘」排一排日程，或散步采几株草药再来！', 'Pause between moves to read the whole board. Try the 24h Schedule Compass or gather a few herbs!')
        ],
        completedBeats: [
          beat('npc', '你的目光比刚来时沉稳多啦，{hero}。别忘了把纸笔和思考习惯带进后面的世界。', 'Your gaze is steadier already, {hero}. Carry scratch paper and calm judgment into every realm ahead.')
        ]
      }),
      npc_engineer: standardNpc({
        portrait: 'npcs/ghibli-valley/npc_engineer.png',
        name: '风车工匠 · 巴鲁大叔',
        nameEn: 'Windmill Smith · Uncle Pazu',
        role: '首席风车技师 · 工具归位导师',
        roleEn: 'Master Smith & Tool-Order Mentor',
        themeColor: '#b86b35',
        accentColor: '#f4a261',
        hairColor: '#4e342e',
        outfitColor: '#8d5524',
        emoji: '⚙️',
        visualDesc: '敦实爽朗胡子木匠大叔，棕色皮围裙插卡尺与木槌，背景是大木风车',
        visualDescEn: 'Hearty bearded windmill smith in leather apron holding brass calipers and wooden mallet',
        introBeats: [
          beat('npc', '哎哟，来得正好！帮大叔听听——头顶大风车 36 齿主轮咬着 12 齿小轮，咔嗒咔嗒多清脆！', 'Hey there, right on time! Listen to the windmill—36 teeth meshing cleanly with 12!'),
          beat('hero', '巴鲁大叔，您的工具墙排得好整齐呀，连木槌都有自己的影子框！', 'Uncle Pazu, your pegboard is spotless—every mallet even has its own outline!'),
          beat('npc', '那可不！手上干活越利索，心里越不慌。想学大叔的看家火球术和齿轮账吗？', 'You bet! Tidy tools mean a steady mind. Want to learn workshop geometry and Flame Orb?')
        ],
        returnBeats: [
          beat('npc', '哈哈，{hero} 又来工坊逛啦？风车转得正欢，咱们继续？', 'Back at the mill, {hero}? The sails are turning fine—ready for the next round?')
        ],
        notReadyBeats: [
          beat('hero', '我想先爬到风车坡顶看看风景再下来干活！', 'I want to climb up Windmill Hill to look at the view before working!'),
          beat('npc', '去吧去吧！坡顶看整条河谷最敞亮了！顺便帮大叔瞧瞧风向，吹够风随时下来敲木槌！', 'Go right ahead! Best view in the whole valley up there—come knock some wood whenever you are ready!')
        ],
        loreBeats: [
          beat('npc', '有人问我干嘛不用机器一键打印零件？机器打出来的东西滑溜溜的，坏了自己都不会修！', 'Folks ask why I don’t 3D-print everything—printed parts break and you don’t know why!'),
          beat('npc', '亲手量过每一寸木纹，将来你在外头遇见我老友「墨匠」那样的榫卯绝活，一眼就能看懂门道！', 'Measure cedar grain with your own hands, and when you meet my old friend Master Mo out east, you will recognize true joinery right away!')
        ],
        guideText: '工具归位台能帮你攒攻击力祝福；备好草药和装备再去西北门挑战苍岚魔龙最稳妥！',
        guideTextEn: 'Returning workshop tools grants +4 ATK! Stock herbs before facing Zephyr Wyrm at the stone arch.',
        stageClearBeats: [
          beat('npc', '齿轮传动比算得比大叔的卡尺还准！', 'Gear ratios sharper than my brass calipers!'),
          beat('npc', '每天随手归位省下整整 60 小时，够你做多少木雕和风筝啦！', 'Saving 60 hours a year just by putting tools back—imagine how many kites you can build!'),
          beat('npc', '收好「烈焰火球卷轴」！记住，省着用灵力、善始善终才是真工匠！', 'Take the Flame Orb Scroll! True makers finish cleanly and spend energy wisely.')
        ],
        cooldownBeats: [
          beat('npc', '先把工坊四器归位台里的卡尺、木槌、罗盘和剪刀放回影子槽里吧！', 'Rack the Caliper, Mallet, Compass, and Shears back on the pegboard while the gears cool!')
        ],
        completedBeats: [
          beat('npc', '风车叶子转得像在给你鼓掌呢，{hero}！出去闯荡可别忘了手艺人的骨气！', 'Those sails are cheering for you, {hero}! Take a maker’s grit wherever you travel.')
        ]
      }),
      npc_herbalist: standardNpc({
        portrait: 'npcs/ghibli-valley/npc_herbalist.png',
        name: '微风茶座 · 采药婆婆',
        nameEn: 'Breeze Tea · Granny Mei',
        role: '河畔草药师 · 背包整理导师',
        roleEn: 'Herbalist & Pack Organization Mentor',
        themeColor: '#4f9d69',
        accentColor: '#f6d58e',
        hairColor: '#d9dde2',
        outfitColor: '#528265',
        emoji: '🍵',
        visualDesc: '慈祥银发婆婆，戴碎花头巾，手捧薄荷热茶与晒满草药的竹匾',
        visualDescEn: 'Kind silver-haired herbalist in floral kerchief holding steaming mint tea & herb basket',
        introBeats: [
          beat('npc', '闻着薄荷香就跑过来啦？{hero}，瞧你小背囊鼓鼓囊囊的，草药和石头该不会又塞成一锅粥了吧？', 'Followed the mint breeze over here? My, {hero}, is your satchel stuffed like mixed stew again?'),
          beat('hero', '嘿嘿……刚才找疗伤草确实翻了好半天！', 'Hehe... I did dig around forever trying to find a Healing Herb!'),
          beat('npc', '远行呀，懂得疼惜自己、把行囊打理得清清楚楚，婆婆才放心放你出谷呢。来试试婆婆的草药算术？', 'Out on the road, packing clearly and caring for yourself keeps you safe. Want to try my herb math?')
        ],
        returnBeats: [
          beat('npc', '热茶刚沏好，{hero}。要不要听婆婆讲讲草药怎么分袋装？', 'Fresh tea just steeped, {hero}. Ready to sort pouches and brew?')
        ],
        notReadyBeats: [
          beat('hero', '婆婆，我能先坐下来喝杯薄荷茶歇会儿吗？', 'Granny Mei, could I just sit and sip mint tea for a bit first?'),
          beat('npc', '傻孩子，茶亭本来就是给赶路人歇脚的呀。来，趁热喝一口，听听河水声，歇够了咱们再慢慢聊。', 'Silly child, a tea pavilion is made for resting feet! Sip it warm, listen to the creek, and talk whenever you like.')
        ],
        loreBeats: [
          beat('npc', '一株草药有一株的脾气：疗伤草补血，月光薄荷回神，风铃草两者兼顾。分袋放好，关键时刻闭着眼都能摸着。', 'Every herb has its own temperament—sort them into pockets and you can reach the right one blindfolded.'),
          beat('npc', '听说前面还有一座十里桃花谷，那里的山兽和水鱼心思敏感，可全靠草药和温柔才能安抚呢。', 'Beyond the arch lies Peach Blossom Valley, where restless beasts calm down for gentle herbs and listening.')
        ],
        guideText: '按 F 采集河畔草药，再去背包把草药袋、晶核匣理顺，就能安心挑战谷口魔龙了！',
        guideTextEn: 'Press F near riverbank herbs and sort your 4 backpack pouches before facing Zephyr Wyrm!',
        stageClearBeats: [
          beat('npc', '配比算得真巧，一株不多一株不少！', 'Neat dosage—not one leaf wasted!'),
          beat('npc', '分进四个隔层之后，拿药准确率直接从四分之一变成百分之百！', 'Four tidy pouches boost grab accuracy from 25% straight to 100%!'),
          beat('npc', '多带上这两份草药吧，未雨绸缪的孩子才走得安心。', 'Take these extra herbs—prepared travelers walk calmly into any storm.')
        ],
        cooldownBeats: [
          beat('npc', '先打开「背包四象限整理术」把物品分好类，或去河岸边摘三株草药再来吧！', 'Sort your 4-Pouch Organizer or forage 3 riverside herbs while the tea settles!')
        ],
        completedBeats: [
          beat('npc', '背囊轻快整齐，脚步也跟着轻快啦，{hero}！记得常回来喝婆婆的茶。', 'Light pack, steady steps, {hero}! Come back for mint tea anytime.')
        ]
      })
    },

    taohuagu: {
      npc_thg_fairy: standardNpc({
        portrait: 'npcs/taohuagu/npc_thg_fairy.png',
        name: '护花花仙 · 灼华',
        nameEn: 'Blossom Fairy · Zhuohua',
        role: '十里桃林使者',
        roleEn: 'Grove Keeper',
        themeColor: '#d95384',
        accentColor: '#ffd1e3',
        hairColor: '#4c2638',
        outfitColor: '#e879a4',
        emoji: '🌸',
        visualDesc: '粉白花瓣轻纱少女，发间簪滴露桃花枝，温柔关切',
        visualDescEn: 'Blossom fairy in petal-pink silk with dewy peach twig in her hair',
        introBeats: [
          beat('npc', '穿风而来的旅人……请先把木剑收一收好吗？山坡上的灵猿和狐妖并不是想伤人，它们只是整夜在做噩梦。', 'Traveler from the breeze... please lower your wooden blade. The apes and foxes aren’t cruel—they’re simply frightened by nightmares.'),
          beat('hero', '噩梦？这么美的桃花林，它们到底在害怕什么？', 'Nightmares? In a valley this peaceful, what could scare them?'),
          beat('npc', '地脉深处传来了冷冰冰的铁锈杂音……学会辨认花草、倾听生灵，桃林才会向你敞开心扉。', 'A cold metallic pulse trembles beneath the roots... Learn the flora and listen gently, and the grove will trust you.')
        ],
        returnBeats: [
          beat('npc', '落英轻轻落在你肩上啦，{hero}。今天想继续共情试炼，还是在桃林里歇歇脚？', 'Peach petals drifted onto your shoulder, {hero}. Ready to continue, or resting under the blooms?')
        ],
        notReadyBeats: [
          beat('hero', '山坡上的狐狸看起来有点凶，我先在桃树下走走适应一下……', 'The hill foxes look a little fierce—I want to walk under the peach trees and settle in first...'),
          beat('npc', '别怕，靠近它们时只要递出一株「桃花灵露草」或静静倾听，它们不但不伤人，还会送你亮晶晶的花魄作谢礼呢。', 'Don’t worry! Offer a Peach Dew Herb or listen softly up close—they’ll calm right down and even gift you petal essence.')
        ],
        loreBeats: [
          beat('npc', '山地草药偏阳耐旱，溪畔水草润泽清凉，桃花谷一半的生灵靠山风，一半靠溪水。', 'Slope herbs thrive in dry sun; creek herbs cool water spirits—the whole valley balances mountain and stream.'),
          beat('npc', '西崖的「翠影妖精王」封住虹光树洞，是想确认来客懂得慈悲，而非只靠刀剑。', 'The Sylvan Guardian sealed the rainbow hollow only to make sure guests bring empathy, not brute force.')
        ],
        guideText: '沿花溪采桃花灵露草，多用「万物共情」安抚山猿与溪鲤，集齐 5 条线索再去西崖！',
        guideTextEn: 'Gather Peach Dew along the creek, soothe apes & koi with Empathy, and collect 5 clues for the west cliff!',
        stageClearBeats: [
          beat('npc', '连蜜蜂和桃花的互相成就都懂了，你真细心。', 'You understand how bees and blossoms help each other thrive!'),
          beat('npc', '你学会了先问“为什么难过”，而不是直接挥剑。', 'You asked why they hurt instead of swinging first—that takes real courage.'),
          beat('npc', '带着这道「古树花灵密语」去和山谷里的伙伴聊聊吧。', 'Carry this Blossom Whisper forward to the valley’s other keepers!')
        ],
        cooldownBeats: [
          beat('npc', '试着去温柔安抚 2 只焦躁的小生灵，或采几株桃花灵露草再回来吧！', 'Try soothing 2 restless creatures or gathering Peach Dew Herbs while the petals settle!')
        ],
        completedBeats: [
          beat('npc', '山上的风似乎都比刚才温柔许多，多谢你，{hero}。', 'Even the ridge wind feels gentler now—thank you, {hero}.')
        ]
      }),
      npc_thg_herbalist: standardNpc({
        portrait: 'npcs/taohuagu/npc_thg_herbalist.png',
        name: '百草药童 · 青芽',
        nameEn: 'Herb Apprentice · Qingya',
        role: '听溪轩采药童子',
        roleEn: 'Meadow Herbalist',
        themeColor: '#48a868',
        accentColor: '#c7f9cc',
        hairColor: '#2d3a2f',
        outfitColor: '#48a868',
        emoji: '🌿',
        visualDesc: '双丸子头机灵药童，背小药篓配银剪刀，裤脚沾青草露珠',
        visualDescEn: 'Lively apprentice in green tunic with twin buns, herb basket & pruning shears',
        introBeats: [
          beat('npc', '哎呀，{hero} 踩草时小心脚下！那丛带着露珠的嫩芽明年还要发新枝呢！', 'Watch your step, {hero}! Those dewy sprouts still have next spring’s blooms inside!'),
          beat('hero', '对不起！采药原来还有这么多讲究？', 'Sorry! I didn’t know foraging had so many gentle rules!'),
          beat('npc', '可不是嘛！师父教我“剪熟留根”，连草木也会记住温柔的手哦。', 'Of course! Clip mature leaves and leave the roots—even plants remember kind hands.')
        ],
        returnBeats: [
          beat('npc', '药篓又装满清香啦，{hero}！来比比看谁更认识山草水草？', 'Basket’s full of fresh scents again, {hero}! Ready to compare hill and creek herbs?')
        ],
        notReadyBeats: [
          beat('hero', '我平时连家里窗台的小盆栽都老养蔫，怕认不好草药……', 'Back home I even struggle to keep a windowsill plant alive...'),
          beat('npc', '哈哈，我十岁那年还把师父种的月光薄荷当野草拔了一半呢！慢慢摸叶子、闻气味，认错两次就再也忘不掉啦！', 'Haha, at age ten I accidentally pulled half my master’s mint thinking it was weeds! Touch a leaf, smell it, and miss once or twice—you’ll never forget!')
        ],
        loreBeats: [
          beat('npc', '每次我们安抚一只小生灵，心里那份善意也会让草药药效多出两成呢！', 'Whenever we soothe a frightened creature gently, our herbs actually heal 20% stronger!')
        ],
        guideText: '在听溪轩附近按 F 采草药最顺手，留根不伤土，下回还能继续采！',
        guideTextEn: 'Press F near Listening Creek Pavilion to harvest Peach Dew cleanly.',
        stageClearBeats: [
          beat('npc', '山草水草分得一清二楚！', 'Hill herbs and stream herbs sorted like a pro!'),
          beat('npc', '剪枝留根，明年桃花谷还是这么繁茂！', 'Leave the roots intact and next spring blooms twice as bright!'),
          beat('npc', '收下这道「采育录」，你的手越来越有草药师的味道啦！', 'Take this Sustainable Herb Guide—you have true herbalist hands!')
        ],
        cooldownBeats: [
          beat('npc', '去帮我按 F 采几株草药或安抚林间生灵，再回来找我玩！', 'Go gather a few herbs or soothe a valley creature, then drop back by!')
        ],
        completedBeats: [
          beat('npc', '谷里的草木都在朝你点头问好呢，{hero}！', 'Every sprout along the creek is nodding hello to you, {hero}!')
        ]
      }),
      npc_thg_angler: standardNpc({
        portrait: 'npcs/taohuagu/npc_thg_angler.png',
        name: '采药渔翁 · 柳青',
        nameEn: 'Valley Angler · Liuqing',
        role: '石台渡口隐士',
        roleEn: 'Stone Pier Hermit',
        themeColor: '#3a86a8',
        accentColor: '#a8dadc',
        hairColor: '#e2e8f0',
        outfitColor: '#457b9d',
        emoji: '🎣',
        visualDesc: '戴竹斗笠披蓑衣的白须老渔翁，鱼篓只养发光水莲不带鱼钩',
        visualDescEn: 'White-bearded hermit in bamboo hat and straw cloak carrying a hookless lantern-lotus creel',
        introBeats: [
          beat('npc', '嘘，{hero}，看这竹竿——上面可没挂鱼钩。老夫钓的不是鱼，是溪水带过来的远方消息。', 'Easy now, {hero}. Notice there’s no hook on this line—I fish for stories drifting down the stream.'),
          beat('hero', '溪水也能带来消息？', 'Stories drifting in creek water?'),
          beat('npc', '蹲下来摸摸水面。表层清亮，水底却裹着一股来自远方钢铁大城「托利托」的燥热杂波……红莲锦鲤翻腾，是在替大地喊渴啊。', 'Touch the water: cool on top, yet restless industrial tremors echo from a far-off steel city called Tolito... The koi leap because the river aches.')
        ],
        returnBeats: [
          beat('npc', '溪风凉爽，{hero}。要不要坐石阶上听一听水声再做题？', 'Cool creek breeze, {hero}. Ready for the next riddle, or resting by the pier?')
        ],
        notReadyBeats: [
          beat('hero', '陪柳爷爷在石台上静静看一会儿溪水好不好？我脑子有点乱……', 'Could I just sit quietly by the water with you, Grandpa Liu? My head feels noisy...'),
          beat('npc', '好极了！急着赶路的人往往听不见水底的心跳。看那水花打个旋又散开——等你心里像潭水一样亮堂了，咱们再说话。', 'Gladly! People in a rush miss the river’s quiet pulse. Watch the ripples smooth out—speak whenever your mind feels clear.')
        ],
        loreBeats: [
          beat('npc', '听说 2076 年那座赛博大城把河川全盖在了钢筋下面，孩子门连一条真鱼都没摸过。你以后去了那里，可要替桃花溪带去一点活水呀。', 'In 2076, that cyber megacity buried its rivers under concrete so kids never touch living water. Bring this stream’s memory there one day.')
        ],
        guideText: '沿溪水而行注意红莲锦鲤与水魅，可用草药或倾听安抚它们，攒满 5 条情报去西崖！',
        guideTextEn: 'Follow the stream to soothe restless koi and spirits; collect 5 clues for the west cliff.',
        stageClearBeats: [
          beat('npc', '静坐听水，心稳自然听得见远方哀鸣。', 'Still ears catch echoes others rush right past.'),
          beat('npc', '草药账算得清清楚楚，水上救护一点不含糊！', 'Clean herb math—steady care out on the water!'),
          beat('npc', '收下「落英灵露采撷术」，溪水的祝福随你同去！', 'Take the Peach Dew Foraging Guide—the stream’s blessing goes with you!')
        ],
        cooldownBeats: [
          beat('npc', '沿着渡口岸边采两株桃花草，或者安抚一条受惊的锦鲤再来吧！', 'Gather herbs along the pier or calm a koi in the stream, then return!')
        ],
        completedBeats: [
          beat('npc', '水面的波纹都平顺下来了，{hero} 是位会倾听的旅人啊。', 'The ripples have grown calm again—you truly know how to listen, {hero}.')
        ]
      }),
      npc_thg_bard: standardNpc({
        portrait: 'npcs/taohuagu/npc_thg_bard.png',
        name: '盲眼琴师 · 听澜',
        nameEn: 'Blind Guqin Master · Tinglan',
        role: '听瀑共情琴师',
        roleEn: 'Waterfall Guqin Sage',
        themeColor: '#528799',
        accentColor: '#bae6fd',
        hairColor: '#1e293b',
        outfitColor: '#3f6a7a',
        emoji: '🎵',
        visualDesc: '眼覆素白丝带、怀抱古琴坐于飞瀑竹亭的清冷琴师',
        visualDescEn: 'Serene blindfold guqin master seated beneath bamboo eaves beside a waterfall',
        introBeats: [
          beat('npc', '脚步轻快却带着犹豫……你是刚进桃林的 {hero} 吧？', 'Light footsteps, with a hint of hesitation... You must be {hero}, newly arrived in Peach Valley.'),
          beat('hero', '哇！先生明明蒙着眼睛，怎么一下子听出是我？', 'Whoa! How did you recognize me without seeing?'),
          beat('npc', '有时睁着眼睛反而容易被标签蒙住——“那是坏怪兽”“这题太难了”。闭上眼用心听风瀑与呼吸，真相自己会走到你耳边。', 'Eyes often fool us with instant labels—"scary monster" or "too hard." Close your eyes and listen to breath and waterfall, and truth speaks clearly.')
        ],
        returnBeats: [
          beat('npc', '琴弦刚调好音，{hero}。今天想听一曲，还是试一试听音辨心的试炼？', 'My guqin is tuned, {hero}. Ready for a listening trial, or a quiet tune first?')
        ],
        notReadyBeats: [
          beat('hero', '我平时常常还没听别人把话说完就急着反驳，现在有点不知道怎么静下心……', 'Sometimes I jump to conclusions before people finish talking... How do I slow down?'),
          beat('npc', '先跟着瀑布的水声呼气三下吧。共情不是要你一下子变成圣人，只是愿意在开口之前，多留三秒钟听对方喘口气。', 'Exhale three slow breaths with the waterfall. Empathy isn’t perfection—it’s simply pausing three seconds to hear someone before judging.')
        ],
        loreBeats: [
          beat('npc', '翠影圣灵这套古老祝福之所以主打极速，是因为真正懂得倾听的人，行动永远先于冲突一步。', 'Sylvan Spirit relics grant swiftness because people who listen closely resolve trouble a step before fights begin.')
        ],
        guideText: '在听澜琴声里静心，再去找白狐灵使霜华，就能把全谷共情线索汇合起来。',
        guideTextEn: 'Seek White Fox Envoy Shuanghua next to unite the valley’s empathy clues.',
        stageClearBeats: [
          beat('npc', '先放下成见，果然听见了风里的真实心跳。', 'Setting labels aside let you hear the heartbeat in the wind.'),
          beat('npc', '音律节奏也是行动力，步调稳而不乱。', 'Steady rhythm turns listening into poised action.'),
          beat('npc', '「翠林圣灵极速传承」归你了，愿你永远保有安静倾听的双耳。', 'Take the Sylvan Speed Lore—never lose those patient ears.')
        ],
        cooldownBeats: [
          beat('npc', '去林间闭眼听一分钟瀑布声，或安抚两位生灵再回来拨弦！', 'Listen to the falls for a moment or soothe two creatures before our next chord!')
        ],
        completedBeats: [
          beat('npc', '你的脚步声比初来时清澈多了，{hero}。西崖的古树正在等你。', 'Your footsteps sound crystal clear now, {hero}. The west-cliff tree awaits.')
        ]
      }),
      npc_thg_fox_envoy: standardNpc({
        portrait: 'npcs/taohuagu/npc_thg_fox_envoy.png',
        name: '白狐灵使 · 霜华',
        nameEn: 'White Fox Envoy · Shuanghua',
        role: '桃林生灵传话者',
        roleEn: 'Spirit Whisper Envoy',
        themeColor: '#cbd5e1',
        accentColor: '#f472b6',
        hairColor: '#f8fafc',
        outfitColor: '#94a3b8',
        emoji: '🦊',
        visualDesc: '雪白狐耳与蓬松白尾灵使，浅银狩衣配桃枝小铃铛',
        visualDescEn: 'White-fox spirit envoy in silver robe with peach-blossom bell and fluffy tail',
        introBeats: [
          beat('npc', '别动、别动——山坡上的小猴刚刚传话给我，说有个人类孩子宁愿蹲下来递草药，也没有拿剑追它们！', 'Hold on—the ridge apes just sent word that a human child knelt with herbs instead of chasing them with a sword!'),
          beat('hero', '它们其实只是吓坏了嘛……我也没想真打架。', 'They were just scared... I didn’t want a real fight anyway.'),
          beat('npc', '真正强大的勇者，从不是让弱小的生灵发抖，而是让受伤的生灵敢靠近你掌心。来通过最后这道读心试炼吧？', 'True strength never makes smaller creatures tremble—it makes hurt ones brave enough to approach your palm. Ready for the spirit-whisper trial?')
        ],
        returnBeats: [
          beat('npc', '耳朵竖起来啦，{hero}！准备好读懂生灵的小心思了吗？', 'Ears perked up, {hero}! Ready to read the grove’s quiet signals?')
        ],
        notReadyBeats: [
          beat('hero', '万一我猜错了小动物的心思怎么办？它们会生气吗？', 'What if I misread what an animal feels? Will it get upset?'),
          beat('npc', '小狐狸猜错伙伴心情时，也会歪着脑袋被大家笑一整天呢！猜错了就摇摇尾巴道个歉，再换个方式问它就好啦。', 'Even foxes misread each other and get teased all afternoon! When you miss, tilt your head, apologize gently, and ask another way.')
        ],
        loreBeats: [
          beat('npc', '西崖后面的「驯龙大师世界」里住着比狐狸大一百倍的巨龙——不过只要带着共情与音乐去，再大的龙也听得懂你的心意！', 'Beyond the west hollow live dragons a hundred times bigger than me—yet with music and empathy, even elder dragons listen!')
        ],
        guideText: '集齐 5 道情报后，去西崖古树前迎战「翠影妖精王」，用柔韧的团队节奏赢得它吧！',
        guideTextEn: 'With all 5 clues, face the Sylvan Spirit Guardian at the western cliff with calm teamwork!',
        stageClearBeats: [
          beat('npc', '竖毛和低吼很多时候是“我好害怕”，你一眼就看穿了！', 'Raised fur and growls often mean fear—you saw right through the armor!'),
          beat('npc', '先倾听、再回应，山猿们都记住你的名字啦。', 'Listen first, help second—the whole ridge knows your kindness now.'),
          beat('npc', '拿上「万物共情生灵心语录」，去西崖向翠影妖精王证明你的心吧！', 'Take the Spirit Whisper Codex—go meet the Sylvan Guardian on the west cliff!')
        ],
        cooldownBeats: [
          beat('npc', '去谷里抱抱风，顺便用共情安抚几只焦躁的伙伴再来吧！', 'Go soothe a couple more anxious friends across the grove before our final round!')
        ],
        completedBeats: [
          beat('npc', '全桃花谷的小家伙都托我跟你说：跨越那座虹光树洞后，记得用木笛对巨龙微笑哦！', 'Every creature in Peach Valley asked me to tell you: smile at the dragons beyond that rainbow hollow!')
        ]
      })
    },

    // ==================== CHAPTER 3.1: DRAGON MASTERS WORLD (FEATURED LIVE DEMO) ====================
    'dragon-masters-world': {
      npc_drg_trainer: standardNpc({
        portrait: 'npcs/dragon-masters-world/npc_drg_trainer.png',
        portraitFocus: '52% 16%',
        name: '驯龙首席教官 · 炎翼',
        nameEn: 'Chief Trainer · Ignis',
        role: '原野巡查官 · 韵律御空教官',
        roleEn: 'Plains Commander · Flight Mentor',
        themeColor: '#c84b28',
        accentColor: '#ffd56b',
        hairColor: '#5e1f14',
        outfitColor: '#b84c28',
        emoji: '🐉',
        visualDesc: '赤金轻甲烈焰披风女统领，肩蹲小火龙，手持黄铜驯龙哨',
        visualDescEn: 'Spirited commander in crimson-gold armor with a tiny ember drake perched on her shoulder',
        introBeats: [
          beat('npc', '立正——不对，放轻松，{hero}！看我肩膀上这只小火龙，它刚才一听见你穿过彩虹树洞的脚步声，尾巴就冒小火星啦！', 'Attention—no, at ease, {hero}! Look at this ember drake on my shoulder; its tail sparked the second you stepped out of the rainbow hollow!'),
          beat('hero', '哇！它居然不咬人？我以前还以为驯龙大师都要拿锁链和鞭子驯龙呢……', 'Whoa, it’s friendly?! I always thought dragon masters needed chains and loud commands...'),
          beat('npc', '锁链只能锁住翅膀，锁不住心意。真正的驯龙术靠的是呼吸节拍、观察风向，还有不怕摔跟头的胆气。怎么样，想先热热身，还是刚落地有点发晕？', 'Chains only bind wings, never hearts. True dragon mastery rides breath, wind patterns, and grit after tumbles. Ready to drill—or still catching your breath?')
        ],
        returnBeats: [
          beat('npc', '嘿，{hero}！营地旗帜飘得正欢，幼龙们都在草地上打滚等你呢。今天先练哪一项？', 'Hey, {hero}! Camp banners are snapping in the wind and young drakes are rolling in the clover. What’s first today?')
        ],
        notReadyBeats: [
          beat('hero', '说实话……这里的龙翅膀比房子还大，一想到要飞上高空我还有点腿软，能先在平地走走吗？', 'Honestly... some dragons here have wings bigger than cottages. Thinking about flying that high makes my knees wobble—can I stick to the ground for now?'),
          beat('npc', '哈哈哈哈！别不好意思，{hero}！我十岁第一次骑幼地龙起飞时，吓得死死抱住它脖子闭着眼睛嚎了一路，下来连木哨子都吹不出声！', 'Hahahaha! Don’t sweat it, {hero}! First time I lifted off at age ten, I hugged my drake’s neck with my eyes squeezed shut and couldn’t even toot my whistle!'),
          beat('npc', '现在完全不用急着往高处飞——先在布雷肯城堡周围的平坦绿草地散散步，跟草坪上晒太阳的小地龙混个脸熟，等哪天风吹得你心里痒痒的，再回来找我起飞！', 'Zero rush to touch the clouds! Stroll the flat emerald meadows around Bracken Castle first, say hi to sunbathing drakes, and come back when the breeze tempts your wings.')
        ],
        loreBeats: [
          beat('npc', '很多人闯进赛博世界后会忘了怎么飞，因为高空航道里全是冷冰冰的无人拦截机；可在这儿，风是有温度的。', 'Out in the 2076 cyber world, sky lanes are packed with cold patrol drones—folks forget what real wind feels like. Here, every thermal gust is alive.'),
          beat('npc', '记住这片城堡的规矩：东、南、西、北四片开阔草坪上巡游着幼地龙与棘翼龙；收集够线索和龙鳞，东方圣坛的「苍穹古龙」才会现身考校你的御空节律。', 'Know the layout: Plains Drakes and Wyverns roam the four flat outer meadows. Once 4 clues are yours, Sky-Lord Dragon awakens at the eastern altar.')
        ],
        guideText: '在营地附近先找艾琳认识「龙息炽草」，再去东侧石径拜访龙纹古卷学者与中心广场的罗兰！',
        guideTextEn: 'Visit Hatchery Keeper Erin west of camp for Dragonbreath Grass, then Rune Scholar east and Roland near the square!',
        stageClearBeats: [
          beat('npc', '吹响木哨之前先放稳呼吸——小火龙刚刚朝你点了点头，你听见它的呼噜声没？', 'Steady breath before the whistle—my shoulder drake just purred at you!'),
          beat('npc', '东南西北四片草地几只龙一算就准！眼神既看局部又顾四方，有大将风范啦！', 'Eight drakes counted cleanly across four meadows! You’re mapping the whole field now.'),
          beat('npc', '收下这道「驯龙原野巡游令」！等集齐全部四道线索，去东方圣坛让苍穹古龙见识一下你的翅膀吧！', 'Take the Dragon Plains Patrol Log! Gather all 4 clues and show Sky-Lord Dragon your wings at the eastern altar!')
        ],
        cooldownBeats: [
          beat('npc', '去城堡外平坦草地上跟幼地龙活动一下筋骨，或者按 F 采 3 株龙息炽草，顺便找艾琳、罗兰聊聊再来！', 'Stretch your legs on the flat meadows, pick 3 Dragonbreath Grasses (F), or chat with Erin & Roland first!')
        ],
        completedBeats: [
          beat('npc', '东方圣坛的风柱已经在呼啸了，{hero}！去跟苍穹古龙好好打一场痛快的吧——记得备齐龙息炽草哦！', 'Eastern altar winds are roaring, {hero}! Go earn Sky-Lord Dragon’s respect—and pack Dragonbreath Grass!')
        ]
      }),

      npc_drg_keeper: standardNpc({
        portrait: 'npcs/dragon-masters-world/npc_drg_keeper.png',
        portraitFocus: '50% 18%',
        name: '龙舍饲养官 · 艾琳',
        nameEn: 'Hatchery Keeper · Erin',
        role: '龙草培育师 · 色彩温情导师',
        roleEn: 'Dragon Botanist & Color Keeper',
        themeColor: '#3b8c62',
        accentColor: '#f4d88c',
        hairColor: '#c95f34',
        outfitColor: '#3b8c62',
        emoji: '🌱',
        visualDesc: '暖橙红发麻花辫少女，戴皮手套怀抱斑斓龙蛋，口袋塞满龙息炽草',
        visualDescEn: 'Warm auburn-braided keeper in leather gloves cradling a dappled dragon egg beside herb pouches',
        introBeats: [
          beat('npc', '嘘，轻点儿走进来，{hero}！你听这颗金红斑点的龙蛋壳里——咚、咚、咚——小家伙正在学外面阳光的节奏呢！', 'Shh, tiptoe closer, {hero}! Listen inside this amber-dappled egg—thump, thump, thump—it’s matching the heartbeat of noon sunlight!'),
          beat('hero', '好神奇！它的蛋壳上还有蓝绿色的光纹，像彩虹瀑布一样。', 'Amazing! The shell shimmers teal and gold like the rainbow waterfall!'),
          beat('npc', '每只小龙一睁眼最先记住的，就是这片原野真实的颜色和温暖。不像机器屏幕里干巴巴的像素块……来，帮我调一调龙舍的草药与色彩吧？', 'Every hatchling’s first memory is real meadow light—not flat glowing pixels. Want to help me balance hatchery colors and healing herbs?')
        ],
        returnBeats: [
          beat('npc', '小龙蛋刚才轻轻晃了两下，好像认出你的味道啦，{hero}！咱们继续？', 'The egg gave two happy wobbles—it remembers your scent, {hero}! Ready for the next step?')
        ],
        notReadyBeats: [
          beat('hero', '艾琳姐姐，听说后面要去两个艺术画卷世界……可我平时画画总是配不好颜色，也怕把世界涂脏了。', 'Erin, I heard two huge painting worlds open after this... What if I’m terrible at picking colors and mess things up?'),
          beat('npc', '哎呀，你看看我怀里这颗龙蛋——左边偏橙红、右边溅了一块紫斑，一点都不对称，可它偏偏是我们龙舍里最健康活泼的一颗呀！', 'Oh, look at this egg in my arms—streaked warm orange on one side, splashed violet on the other, totally lopsided, yet it’s the liveliest hatchling in the barn!'),
          beat('npc', '颜色本来就不是标准答案，是你今天晒到太阳、吹到风以后的真实心情。去木栏外摘两株红彤彤的「龙息炽草」嗅嗅地热香，心情暖和了再回来！', 'Colors aren’t a math test—they’re simply how sunshine and breeze felt to you today. Smell the warm earth on a Dragonbreath Grass outside and come back whenever you smile!')
        ],
        loreBeats: [
          beat('npc', '「龙息炽草」扎根在龙脉余温之上，一株就能稳稳回复 80 点气血与 35 点灵力！比起风谷的疗伤草足足厚实了一倍多。', 'Dragonbreath Grass drinks geothermal dragon warmth—80 HP and 35 MP in a single leaf!'),
          beat('npc', '等击败苍穹古龙后，东西方两幅悬空画卷就会展开：西方是星辰都在旋转的梵高小镇，东方是烟火流动的宋代汴河。你会亲眼看见颜色怎样变成活生生的街道！', 'Once Sky-Lord Dragon bows, two giant scrolls unfurl—Van Gogh’s swirling starry town to the west, and the living Song-dynasty river city to the east!')
        ],
        guideText: '龙舍旁草坪就有龙息炽草可采（按 F），多囤几株，迎战古龙和后续画灵时底气十足！',
        guideTextEn: 'Forage Dragonbreath Grass right outside the paddock (press F)—stock up before meeting elder dragons and art spirits!',
        stageClearBeats: [
          beat('npc', '红、橙、金琥珀——你的眼睛已经摸到阳光的温度啦！', 'Crimson, tangerine, amber—your eyes feel the warmth inside color now!'),
          beat('npc', '加减算得毫不含糊，80 减去 35 整整多出 45 点气血，草药账交给你我一百个放心！', 'Clean subtraction! Forty-five extra HP per leaf—you’d run an apothecary well!'),
          beat('npc', '收好「龙息炽草牧场图」和这株炙热草药！小龙蛋祝你旅途暖洋洋的！', 'Take the Dragonbreath Pasture Map and this fresh sprig! The little egg wishes you warm skies!')
        ],
        cooldownBeats: [
          beat('npc', '去草坪按 F 采几株龙息炽草，或者顺便跟小地龙过两招，我把小龙哄睡再来！', 'Pick a few Dragonbreath Grasses (F) or spar a meadow drake while I tuck this egg into warm hay!')
        ],
        completedBeats: [
          beat('npc', '草药袋装满、颜色也装进心里啦！前面还有更绚烂的画卷等着 {hero} 呢！', 'Satchel full of warm herbs, heart full of color—vivid painted realms await you, {hero}!')
        ]
      }),

      npc_drg_scholar: standardNpc({
        portrait: 'npcs/dragon-masters-world/npc_drg_scholar.png',
        portraitFocus: '52% 18%',
        name: '龙纹古卷学者',
        nameEn: 'Dragon Rune Scholar',
        role: '古龙文献官 · 原创手迹守望者',
        roleEn: 'Wyrm Archivist & Originality Keeper',
        themeColor: '#5c3e94',
        accentColor: '#ffe484',
        hairColor: '#d4d4d8',
        outfitColor: '#5c3e94',
        emoji: '📜',
        visualDesc: '紫金学者长袍，架黄铜单片放大镜，捧发光龙骨羊皮古卷',
        visualDescEn: 'Elder archivist in violet-gold robes with brass monocle holding a glowing dragon-rune scroll',
        introBeats: [
          beat('npc', '妙极了、妙极了……{hero}，快借光瞧瞧这卷千年驯龙手记！你看左上角，初代驯龙师还用炭笔涂掉了一个写错的龙族年份呢。', 'Marvelous, simply marvelous... Come look closely at this thousand-year scroll, {hero}! Right in the corner, the first rider scratched out a typo with charcoal!'),
          beat('hero', '咦？我还以为古人的珍贵典籍应该干干净净、一个错字都没有呢？', 'Huh? I thought ancient treasures had to be spotless with zero mistakes!'),
          beat('npc', '恰恰相反！机器一秒生成的图卷才光滑得吓人。正因为有涂改、有犹豫、有炭笔加粗的叹号，我们才摸得到千年前那双真实颤抖过的手。来聊聊“真诚”与“锻造”吧？', 'Quite the opposite! Only machines spit out uncanny perfection in a second. Those charcoal smudge marks let us shake hands with a real living thinker across centuries. Ready to discuss craft & lore?')
        ],
        returnBeats: [
          beat('npc', '放大镜擦亮好啦，{hero}！准备好破译下一段龙纹与神装算账了吗？', 'Monocle polished, {hero}! Shall we continue reading the Wyrm runes?')
        ],
        notReadyBeats: [
          beat('hero', '学者先生，风之河谷、桃花谷、驯龙世界……后面还有那么多界要走，我有时候觉得任务好重，先喘口气行不行？', 'Scholar, after Wind Valley and Peach Valley, there are still so many realms ahead... Sometimes the quest feels heavy. Can I just take a breather?'),
          beat('npc', '当然行！你看《龙纹纪年》里最厉害的那位骑士，中间足足停下来画了三个月野花和飞鸟才继续出发。', 'Of course! In these chronicles, the bravest rider paused for three whole months just sketching wildflowers and sparrows before riding on.'),
          beat('npc', '你不需要一下子变成“完美救世主”。今天逛逛龙洞、翻翻图鉴，只记住一件让你觉得好玩的小事就足够赚啦！', 'You never have to be an instant hero. Peek at the Dragon Codex, watch a waterfall, and keep just one fun detail today—that’s plenty!')
        ],
        loreBeats: [
          beat('npc', '顺便教你个实用秘诀：风之河谷的苍岚魔龙和这里的苍穹古龙同属「龙族传承」，掉落的时空龙核完全互通！', 'Practical tip: Rift Wyrm Cores from Wind Valley and Sky-Lord Dragon here are 100% interchangeable at the Equipment Forge!'),
          beat('npc', '而且等你通过驯龙、梵高、清明上河图三大艺术试炼后，属于少年创客自己的秘密甜境花园还会亲自为你打开大门，在那里涂鸦画歪了都会被当成孤品珍藏呢！', 'Even better: clearing Dragon, Van Gogh & Qingming unlocks your own Maker Sanctuary, where crooked hand-drawn originals are prized above templates!')
        ],
        guideText: '若装备还缺几件龙族部件，不用死磕掉落——攒 2 颗时空龙核就能在装备页直接锻造缺失部位！',
        guideTextEn: 'Missing Dragon Clan armor? Save 2 Rift Wyrm Cores to forge any exact missing piece in Equipment!',
        stageClearBeats: [
          beat('npc', '答得好！纸张不贵，贵的是落笔之人流露出的心跳和故事！', 'Well spoken! Paper isn’t priceless—human heartbeat pressed into ink is!'),
          beat('npc', '2 乘 2 等于 4 颗时空龙核——既懂欣赏手艺，又算得清工坊资源账，真是可造之材！', 'Four Rift Wyrm Cores—artistic eyes and crisp resource math together!'),
          beat('npc', '「苍岚龙裔六神装秘辛」交给你了！去唤醒东坛圣殿里的苍穹古龙吧！', 'The Rift Wyrm 6-Piece Secret is yours! Awaken Sky-Lord Dragon at the eastern altar!')
        ],
        cooldownBeats: [
          beat('npc', '去城堡石墙下观察一圈巨龙浮雕，或者打一只巡游棘翼龙拿份龙鳞再回来吧！', 'Inspect the castle dragon reliefs or battle a meadow wyvern while I unroll the next scroll!')
        ],
        completedBeats: [
          beat('npc', '等你在后面的画卷里亲手添上属于 {hero} 的笔触，这一页历史也会记住你的名字哦！', 'Soon you’ll add {hero}’s own living brushstroke to history’s pages!')
        ]
      }),

      npc_drg_flute: standardNpc({
        portrait: 'npcs/dragon-masters-world/npc_drg_flute.png',
        portraitFocus: '36% 22%',
        name: '龙笛学者 · 罗兰',
        nameEn: 'Dragon-Flute Scholar · Roland',
        role: '御空音律导师 · 艺术之门引路人',
        roleEn: 'Aerial Harmony Mentor',
        themeColor: '#2563eb',
        accentColor: '#fbbf24',
        hairColor: '#7c532e',
        outfitColor: '#3b82f6',
        emoji: '🎶',
        visualDesc: '湖蓝吟游斗篷青年，横持白蜡木龙笛，胸佩风纹音律徽章',
        visualDescEn: 'Lyrical scholar in cerulean cloak holding an ash-wood dragon flute beside rainbow mist',
        introBeats: [
          beat('npc', '听——{hero}，彩虹瀑布水雾撞在峡谷崖壁上，正好在吹响一声悠长的宫音呢。', 'Listen, {hero}—mist from the rainbow falls strikes the canyon cliff and hums a natural resonant note.'),
          beat('hero', '真的耶！而且那边的飞龙一听见你的木笛声，扇翅膀的节拍都变整齐了！', 'Whoa, it does! And the drakes over there matched their wingbeats to your flute!'),
          beat('npc', '每一头古龙都听得懂真诚的木笛声。想学一学怎样借着节拍与暖气流自由御空吗？', 'Every elder dragon answers sincere wooden-flute melodies. Ready to attune your rhythm of flight?')
        ],
        returnBeats: [
          beat('npc', '木笛还温着呢，{hero}！来把风的节拍合上最后一块拼图吧？', 'The flute’s still warm, {hero}! Ready to weave the wind melody together?')
        ],
        notReadyBeats: [
          beat('hero', '这里的彩虹瀑布太好看啦，我想先站在广场边吹会儿风、发发呆再做题！', 'The rainbow waterfall is gorgeous—can I just stand by the plaza, listen, and daydream for a bit?'),
          beat('npc', '懂行！世上最好的旋律有一半是在“发呆听风”的时候自己钻进耳朵里的。你看那一道弯弯的彩虹——', 'Spoken like a true artist! Half the finest melodies drift into our ears while daydreaming by running water.'),
          beat('npc', '去调整一下朝暮夜色（按上面氛围按钮看看星夜或黄昏的城堡！），什么时候心里响起小调了，随时回来敲木笛。', 'Try switching Dawn, Dusk, and Starry Night up top to watch the valley glow—come back whenever a tune hums inside you!')
        ],
        loreBeats: [
          beat('npc', '为什么御空飞行会通向西方《梵高星空》和东方《清明上河图》？因为当你真正脱离地面杂务、从高空俯瞰大地时，世界自己就会变成一幅流动的画！', 'Why does aerial mastery lead to Van Gogh’s Starry Town and the Qingming Scroll? Because once you lift above ground noise and see Earth’s shifting light, life itself becomes a living canvas!'),
          beat('npc', '将来就算飞进 2076 冰冷的高空航道，也千万别丢掉这支木笛教给你的呼吸感。', 'Even when you fly into 2076’s steel sky lanes later, keep this breathing rhythm alive inside you.')
        ],
        guideText: '若 4 位驯龙导师都已过关，东方圣坛坐标 (21, -16) 的「苍穹古龙」就会现身；赢下它，东西方艺术隧道就会为你开启！',
        guideTextEn: 'Once all 4 mentors are cleared, Sky-Lord Dragon appears at the Eastern Altar (21, -16)—defeat it to open the Art Trilogy!',
        stageClearBeats: [
          beat('npc', '4 乘 6 等于 24 拍——小龙们最喜欢这种不慌不忙的鼓点啦！', '24 beats right on time—young drakes love a steady, unhurried pulse!'),
          beat('npc', '借上升热气流盘旋攀升，顺势而为比硬扑腾省力十倍！', 'Riding warm thermal updrafts climbs higher with a tenth of the strain!'),
          beat('npc', '太棒了！拿着「木笛御空合鸣律」，去东方圣坛用你的自由意志与苍穹古龙合鸣吧！', 'Bravo! Take the Dragon-Flute Harmony clue and duet with Sky-Lord Dragon at the eastern altar!')
        ],
        cooldownBeats: [
          beat('npc', '按几下 Space 跃过微风，或者去采 3 株龙息草沉淀一下旋律感再来！', 'Catch a breeze jump or pick 3 Dragonbreath Grasses while the echo rings out!')
        ],
        completedBeats: [
          beat('npc', '听见空中隐约传来的画卷展开声了吗，{hero}？穿过那座星光时空门，去亲手触摸真正的艺术吧！', 'Hear giant scrolls unfurling overhead, {hero}? Step through that starlit portal into living art!')
        ]
      })
    },

    'van-gogh-world': {
      npc_vg_vincent: standardNpc({
        portrait: 'npcs/van-gogh-world/npc_vg_vincent.png',
        name: '星空守夜画师 · 文森特之影',
        nameEn: 'Starry Night Painter · Vincent’s Shadow',
        role: '星夜灵感导师',
        roleEn: 'Starry Canvas Mentor',
        themeColor: '#1f4496',
        accentColor: '#f5b727',
        hairColor: '#b55228',
        outfitColor: '#1f4496',
        emoji: '🎨',
        visualDesc: '厚涂油画风格红胡子画师，戴沾着钴蓝铬黄颜料的旧草帽，眸映旋转星云',
        visualDescEn: 'Impasto red-bearded painter in cobalt-flecked straw hat with swirling galaxies reflected in his eyes',
        introBeats: [
          beat('npc', '看呐，{hero}！今晚的柏树像不像一团往天上烧的深绿火焰？别怕踩脏鞋，这整座小镇都是没干透的油彩堆出来的！', 'Look, {hero}! Don’t those cypresses burn like green flames toward heaven? Don’t worry about paint on your shoes—this whole town is sculpted from wet oil impasto!'),
          beat('hero', '文森特先生，我画画老是涂出线外……在 2076 年，AI 一秒钟就能画出连一根线条都不歪的画，好多小孩都不敢拿画笔了。', 'Vincent... I always color outside the lines. Back in 2076, AI generates spotless images in one second—now lots of kids are afraid to pick up a brush.'),
          beat('npc', '一秒钟？没有吹过麦田的夜风，没有因为感动而发抖的手指，那画出来的只是漂亮的彩色塑料！把涂出线外的那一笔留着——那是「{hero} 活在这个世界上」的签名！', 'One second?! Without night wind across wheatfields or trembling fingers moved by awe, that’s just shiny colored plastic! Keep the stroke that slipped outside the lines—that’s {hero}’s living signature!')
        ],
        returnBeats: [
          beat('npc', '夜空还在旋转呢，{hero}！要抓一把星光颜料，还是先看一会儿风？', 'The stars are still swirling, {hero}! Ready for the canvas trial, or watching the sky a little longer?')
        ],
        notReadyBeats: [
          beat('hero', '我想先在露天咖啡馆旁仰头看一会儿旋转的星星，不急着回答问题好吗？', 'Could I just stand by the yellow café and watch the swirling stars for a bit before answering?'),
          beat('npc', '看吧，看一整晚都行！外头的人总把“发呆”当成偷懒，其实那正是星星在往你心里倒颜料呢。', 'Watch as long as you wish! Outsiders call daydreaming lazy, when really it’s how starlight pours fresh pigment into your heart.')
        ],
        loreBeats: [
          beat('npc', '东边时空门前守着「星月画灵 · 金色向日葵守望者」——别怕，它不是凶恶怪兽，而是一位用金色颜料雨跟你共舞的朋友！', 'Guard of the eastern portal is the Starlight Muse—a gentle spirit who spars like a golden musical dance!')
        ],
        guideText: '去麦田拜访拾穗少女克拉拉、调色师露西与邮差约瑟夫，集齐 4 线索即可与星月画灵共舞！',
        guideTextEn: 'Meet Clara in the wheatfield, Colorist Lucie & Postman Joseph—4 clues summon the benevolent Starlight Muse!',
        stageClearBeats: [
          beat('npc', '暖黄配深蓝，你一下子摸到了夜色里藏着的灯火温情！', 'Warm ochre against midnight blue—you feel the lantern glow inside night!'),
          beat('npc', '那些漩涡笔触不是为了炫技，是为了让看不见的风也显出形状！', 'Swirling brushstrokes make invisible wind visible!'),
          beat('npc', '收下「星夜厚涂笔触手记」！永远别丢掉敢画歪一笔的胆量！', 'Take the Impasto Brush Note—never lose the courage to paint bold, crooked strokes!')
        ],
        cooldownBeats: [
          beat('npc', '去镇上采几朵向日葵金露，看看阿尔勒咖啡座的暖灯再回来！', 'Forage Sunflower Golden Dew or wander past the warm café lanterns first!')
        ],
        completedBeats: [
          beat('npc', '星云快要流成东方水墨长河啦，{hero}！去《清明上河图》感受另一种安静的力量吧。', 'These starry swirls are melting into Song-dynasty ink rivers—step onward to Qingming Scroll, {hero}!')
        ]
      }),
      npc_vg_gleaner: standardNpc({
        portrait: 'npcs/van-gogh-world/npc_vg_gleaner.png',
        name: '麦田拾穗少女 · 克拉拉',
        nameEn: 'Wheatfield Gleaner · Clara',
        role: '四季光影观察者',
        roleEn: 'Sunlight & Harvest Observer',
        themeColor: '#d99b26',
        accentColor: '#60a5fa',
        hairColor: '#7c4a2d',
        outfitColor: '#c98a2c',
        emoji: '🌾',
        visualDesc: '金黄麦浪中抱麦穗的质朴少女，围天蓝头巾，面颊带阳光红晕',
        visualDescEn: 'Sunlit country girl in sky-blue headscarf cradling golden wheat sheaves',
        introBeats: [
          beat('npc', '小心脚下熟透的麦穗，{hero}！阳光斜斜照过来时，你看麦捆底下的影子是不是泛着一点天蓝色的冷光？', 'Mind the ripe wheat stalks, {hero}! When noon sun slants down, see how the shadows glow cool sky-blue?'),
          beat('hero', '真的！影子不是纯黑的呀！', 'Whoa! Shadows aren’t flat black at all!'),
          beat('npc', '机器只会套纯灰黑阴影，真正站在太阳底下流过汗的人，才看得见光影反射的色彩呢。', 'Machines slap down dull gray; only eyes that stood under real summer sun see blue light bouncing inside shadows.')
        ],
        returnBeats: [
          beat('npc', '麦浪又翻起一层金光啦，{hero}！来聊聊光影和构图吗？', 'Another golden wave across the wheat, {hero}! Ready to explore light and framing?')
        ],
        notReadyBeats: [
          beat('hero', '麦田里风吹得好舒服，我能先在这里坐一会儿闻闻麦香吗？', 'The breeze across the wheat feels amazing—could I just sit and smell the grain for a minute?'),
          beat('npc', '当然！把书包卸下来垫着坐吧，农活歇气时连云朵都走得慢悠悠的呢。', 'Of course! Set your pack down and breathe—during harvest breaks even the clouds drift slowly.')
        ],
        loreBeats: [
          beat('npc', '游戏舱里永远不会流汗、也不会被麦芒扎到手，可抓起一把真实麦穗的那种沉甸甸满足感，虚拟世界给不了。', 'Capsules never let you sweat or feel prickly wheat stalks—nor that real, heavy joy of holding a harvest you worked for.')
        ],
        guideText: '麦田边缘开着灿烂的「向日葵金露」，迎战星月画灵前记得采一些备着。',
        guideTextEn: 'Gather Sunflower Golden Dew along the wheatfield edge before sparring the Starlight Muse!',
        stageClearBeats: [
          beat('npc', '天蓝冷影一眼辨出！你的眼睛已经比相机还敏锐啦！', 'Sky-blue shadow spotted! Your eyes outshine any camera!'),
          beat('npc', '三分构图稳稳托住整片原野，美就在日常生活的秩序里。', 'Rule of Thirds frames daily dignity cleanly!'),
          beat('npc', '收下「麦田光影三分构图录」，带着阳光的味道继续前行吧！', 'Take the Sunlit Shadow Note and carry summer warmth onward!')
        ],
        cooldownBeats: [
          beat('npc', '去麦田小路转转，采几朵向日葵金露再回来找我！', 'Stroll the wheat path and pick Sunflower Dew before Stage 2!')
        ],
        completedBeats: [
          beat('npc', '麦穗随风给你招手呢，{hero}！', 'Every golden stalk is waving you onward, {hero}!')
        ]
      }),
      npc_vg_colorist: standardNpc({
        portrait: 'npcs/van-gogh-world/npc_vg_colorist.png',
        name: '阿尔勒调色师 · 露西',
        nameEn: 'Arles Colorist · Lucie',
        role: '互补色与颜料匠人',
        roleEn: 'Complementary Color Artisan',
        themeColor: '#ea580c',
        accentColor: '#38bdf8',
        hairColor: '#432818',
        outfitColor: '#c2410c',
        emoji: '🖌️',
        visualDesc: '系彩虹泼墨围裙的活泼法国女画匠，手捧木调色盘与粗毛刷',
        visualDescEn: 'Lively French colorist in paint-splattered apron holding wooden palette and brushes',
        introBeats: [
          beat('npc', '哈！{hero} 来帮我瞧瞧——把最亮的橙黄摆在最深的群青旁边，是不是像夜空里突然点亮一盏咖啡馆的窗？', 'Aha! Look, {hero}—place blazing orange right next to deep ultramarine, and doesn’t it light up like a café window at midnight?!'),
          beat('hero', '对比好强烈！而且您围裙上沾了一大片混错的颜料，居然也好好看！', 'Such punchy contrast! Even the accidental paint splatters on your apron look cool!'),
          beat('npc', '调色盘里一半的绝妙颜色，都是不小心混出来的新惊喜！敢不敢来挑战一次不按套路的配色？', 'Half the finest shades on earth started as accidental mixes on a palette! Ready to test bold color craft?')
        ],
        returnBeats: [
          beat('npc', '调色刀正热乎着呢，{hero}！继续来玩色彩搭配吧！', 'Palette knife’s ready, {hero}! Back to mix some vibrant contrasts?')
        ],
        notReadyBeats: [
          beat('hero', '我以前调水彩老把颜色混成脏脏的泥巴色，有点怕再动手了……', 'Whenever I mix watercolors, they turn into muddy brown... makes me nervous to try.'),
          beat('npc', '泥巴色也有泥巴色的用处呀！拿去画湿润树根和老木门最棒了！洗洗画笔换清水，多试三次你自然就会避开撞泥区啦！', 'Muddy brown makes awesome wet tree bark and old oak doors! Rinse the brush, grab fresh water, and three tries teach your eyes way better than fear!')
        ],
        loreBeats: [
          beat('npc', '等后面解锁糖果或巧克力个人工坊时，别忘了拿这里的互补色灵感去粉刷你的梦想小屋！', 'Later when your personal Candy or Chocolate workshop opens, use complementary colors to paint your dream studio!')
        ],
        guideText: '镇上还有老邮差约瑟夫在等一封亲笔信，顺路去跟他打声招呼吧！',
        guideTextEn: 'Postman Joseph down the lane is sorting handwritten letters—visit him next!',
        stageClearBeats: [
          beat('npc', '蓝与橙完美互补，夜空咖啡座一下子亮起来了！', 'Blue and orange sing together—the night café glows!'),
          beat('npc', '颜料比例拿捏得准，不愧是细心的旅人！', 'Spot-on pigment ratios!'),
          beat('npc', '收下「蓝橙互补调色比例谱」，祝你以后犯错也能撞出漂亮色彩！', 'Take the Complementary Color Ratio—may happy accidents spark brilliance!')
        ],
        cooldownBeats: [
          beat('npc', '去广场晒晒星光、采两朵金露再来调色！', 'Take a spin around the starry plaza and pick Sunflower Dew first!')
        ],
        completedBeats: [
          beat('npc', '记得把胆大心细的色彩感带给全宇宙，{hero}！', 'Keep painting boldly wherever you go, {hero}!')
        ]
      }),
      npc_vg_postman: standardNpc({
        portrait: 'npcs/van-gogh-world/npc_vg_postman.png',
        name: '星空邮差 · 约瑟夫',
        nameEn: 'Starry Postman · Joseph',
        role: '真诚书信传递者',
        roleEn: 'Handwritten Letter Carrier',
        themeColor: '#1e3a8a',
        accentColor: '#fbbf24',
        hairColor: '#5c4033',
        outfitColor: '#1e3a8a',
        emoji: '✉️',
        visualDesc: '深蓝金扣制服大胡子邮差，怀里抱着鼓鼓一摞手写书信',
        visualDescEn: 'Warm bearded postman in navy brass-buttoned uniform carrying bundles of handwritten letters',
        introBeats: [
          beat('npc', '敬礼，{hero}！瞧我邮袋里这封小朋友寄给外婆的信——字写得歪歪扭扭还涂掉两个字，外婆收到却笑得眼泪都流出来了！', 'Salute, {hero}! Look at this kid’s letter to Grandma—wobbly handwriting, two crossed-out words, yet Grandma cried happy tears reading it!'),
          beat('hero', '为什么不让机器帮忙写一段文采很好的祝福呢？', 'Why not let a machine write a super-polished poem instead?'),
          beat('npc', '因为机器只会堆好听的套话，唯有亲手写下的磕巴话，才带着写信人手指上的温度！来聊聊书信与路程吗？', 'Machines only stack smooth templates; clumsy handwritten lines carry the writer’s true warmth! Ready to talk routes and letters?')
        ],
        returnBeats: [
          beat('npc', '今天邮袋轻快了不少，{hero}！准备好接下最后一封信的试炼了吗？', 'Lighter mailbag today, {hero}! Ready for the postman’s trial?')
        ],
        notReadyBeats: [
          beat('hero', '我想先替自己构思一封想写给好朋友的话，不急着交卷！', 'I want to think of something honest to write to a friend before doing the quiz!'),
          beat('npc', '太好了！写信最怕赶时间。哪怕只写一句“今天风很舒服，我突然想起你”，也是顶好的信！', 'Splendid! Never rush a letter. Even one line—"The breeze felt nice today and reminded me of you"—is worth gold!')
        ],
        loreBeats: [
          beat('npc', '穿过东侧星月画灵守望的时空门，就是千年前的大宋汴京《清明上河图》了——我那儿也有几位送信的老同行呢！', 'Through the eastern portal guarded by the Starlight Muse lies Song-dynasty Bianhe from the Qingming Scroll!')
        ],
        guideText: '四位星空导师聚齐后，东侧时空门前的「星月画灵」就会亮起金光迎候你的切磋！',
        guideTextEn: 'With all 4 mentors complete, spar the Starlight Muse before the eastern Time Portal!',
        stageClearBeats: [
          beat('npc', '街区邮路一笔算出最短路线，腿脚利索脑子更灵！', 'Shortest delivery route nailed on the first try!'),
          beat('npc', '诚恳笨拙的真心永远打败千篇一律的模板！', 'Sincere clumsiness outshines canned polish every time!'),
          beat('npc', '拿上「手写星光书信密语」，去东门和星月画灵跳一支金色的舞吧！', 'Take the Handwritten Starlight Letter—go dance beneath the stars with the Starlight Muse!')
        ],
        cooldownBeats: [
          beat('npc', '帮我留意一下路边的金露花，歇两分钟咱们再核对下一封信！', 'Notice the golden blooms along the lane and come back in a couple minutes!')
        ],
        completedBeats: [
          beat('npc', '这封寄往《清明上河图》的邀请函已经盖好邮戳啦，{hero}！', 'Your invitation to the Qingming Scroll is stamped and sealed, {hero}!')
        ]
      })
    },

    'qingming-shanghe-tu': {
      npc_qm_teamaster: standardNpc({
        portrait: 'npcs/qingming-shanghe-tu/npc_qm_teamaster.png',
        name: '虹桥茶博士 · 陆羽传人',
        nameEn: 'Rainbow Bridge Tea Master',
        role: '四时作息导师',
        roleEn: 'Solar-Term Rhythm Mentor',
        themeColor: '#2d5e52',
        accentColor: '#d9a74a',
        hairColor: '#1f2937',
        outfitColor: '#3a6b5c',
        emoji: '🍵',
        visualDesc: '宋代淡青褙子茶师，持长嘴铜壶点茶，立于木构虹桥畔',
        visualDescEn: 'Song-dynasty tea master in celadon robe pouring spring tea beside the wooden Rainbow Bridge',
        introBeats: [
          beat('npc', '客官请上桥歇脚！{hero} 你听——城楼暮鼓快敲响了，汴河上的货船正一艘接一艘收帆靠岸呢。', 'Step onto the bridge and rest, {hero}! Hear the dusk drum? Barges along Bianhe River are lowering sails for the evening.'),
          beat('hero', '大家天一黑就真的收摊回家吃饭睡觉吗？在 2076 赛博城里，霓虹灯和游戏可是 24 小时从来不熄灭的！', 'Everyone really packs up at dusk to eat and rest? In 2076’s cyber city, neon screens and games never sleep!'),
          beat('npc', '连土地冬天都要盖雪冬眠，人的脑子哪能绷成一根永远不断弦的铁丝？来品一杯春茗，聊聊四时节律与张弛之道？', 'Even winter soil rests beneath snow—how could a human mind stay wound tight 24 hours a day? Sip spring tea and explore seasonal balance?')
        ],
        returnBeats: [
          beat('npc', '汴河春茗刚出锅温着呢，{hero}。继续品这四时节律试炼吗？', 'Fresh Bianhe Spring Tea is steaming, {hero}. Ready for the next seasonal verse?')
        ],
        notReadyBeats: [
          beat('hero', '我先讨一碗汴河春茗喝，看看桥下大船过拱桥再慢慢答题好不好？', 'Could I grab a bowl of spring tea and watch the barges pass under the arch first?'),
          beat('npc', '极好极好！喝茶看船本就是宋人最拿手的正经事。把呼吸放慢半拍，桥头风景看得越真切，心里越有底气。', 'Splendid! Watching river barges over warm tea is true Song wisdom. Slow your breath half a beat and come back whenever ready.')
        ],
        loreBeats: [
          beat('npc', '从二十四节气到每日晨昏作息，古人教给我们的“天人合一”，其实正是今天保护青少年眼睛与专注力的最好盾牌。', 'Twenty-four solar terms and dawn-to-dusk moderation protect focus and eyes better than any futuristic visor.')
        ],
        guideText: '虹桥附近还能拜访老船工周伯、画院学士与药铺掌柜苏禾；集齐 4 线索便能请出「汴水青麟」！',
        guideTextEn: 'Meet Boatman Zhou, the Academy Painter & Apothecary Su He—4 clues summon the Azure Kirin!',
        stageClearBeats: [
          beat('npc', '二十四节气记数清晰，顺应天时的人不慌不忙。', 'Twenty-four solar terms mapped cleanly—calm in every season!'),
          beat('npc', '傍晚熄屏、让黑夜还给睡眠与书香，真是难得的清醒！', 'Powering down at dusk keeps tomorrow’s mind crystal clear!'),
          beat('npc', '「二十四节气晨昏录」交付与你，愿你把汴京的从容带往钢铁城！', 'Take this Solar-Term Note—carry Bianhe’s calm poise into the steel city!')
        ],
        cooldownBeats: [
          beat('npc', '去汴河两岸采几株春茗芽，顺道听听周伯喊号子再来吧！', 'Pick Bianhe Tea Buds along the banks or listen to Boatman Zhou first!')
        ],
        completedBeats: [
          beat('npc', '暮鼓与晨钟都在为你应和呢，{hero}。', 'Dawn bells and evening drums harmonize with your steps, {hero}.')
        ]
      }),
      npc_qm_boatman: standardNpc({
        portrait: 'npcs/qingming-shanghe-tu/npc_qm_boatman.png',
        name: '汴河老船工 · 周伯',
        nameEn: 'Old Bianhe Boatman · Zhou',
        role: '顺水力学向导',
        roleEn: 'River Current & Leverage Guide',
        themeColor: '#7c532e',
        accentColor: '#93c5fd',
        hairColor: '#cbd5e1',
        outfitColor: '#6b4c35',
        emoji: '⛵',
        visualDesc: '头扎麻布巾、古铜肤色的宋代老船工，手扶木橹目光沉稳',
        visualDescEn: 'Weathered Song boatman in cloth headband gripping a wooden scull oar',
        introBeats: [
          beat('npc', '嗨哟——{hero} 站稳扶好！瞧头顶那座大虹桥，整座桥横跨汴河那么宽，居然连一颗铁钉子都没有用！', 'Steady your boots, {hero}! Look up at Rainbow Bridge—spanning the whole Bianhe without a single iron nail!'),
          beat('hero', '没用铁钉怎么撑得住这么多行人和商铺？', 'No iron nails?! How does it hold all those pedestrians and shops?'),
          beat('npc', '木头与木头之间咬合留了弹性余量，越压越咬得紧实！记住这招——将来去大城市里你会再撞见它的传人！来算算顺水船速？', 'Interlocking timber arches flex slightly under load and lock tighter! Remember this trick—you’ll meet its twin in a future city! Ready for river math?')
        ],
        returnBeats: [
          beat('npc', '潮水正好，{hero}！咱们再来搭一程顺风船？', 'Good tide right now, {hero}! Ready to row through the next puzzle?')
        ],
        notReadyBeats: [
          beat('hero', '我想先在桥头听听船工伯伯们喊号子，看看大船怎么稳稳靠岸！', 'I want to stay by the pier and watch how the crew lands the barges first!'),
          beat('npc', '哈哈，看吧！真本事都藏在老手艺人的肩头和号子里，看明白再上手一点也不晚！', 'Haha, watch all you like! Real craft lives in teamwork and rhythm—no hurry at all!')
        ],
        loreBeats: [
          beat('npc', '巴鲁大叔的风车齿轮、这里的无钉木拱桥、还有东方赛博背后的洪崖洞榫卯——天下真匠人的心思原来都是相通的！', 'Uncle Pazu’s gears, our nail-free arch bridge, and Hongyadong mortise joinery—true makers everywhere share one secret!')
        ],
        guideText: '穿过虹桥往市集走，能找画院学士看长卷写生，也能去药铺找苏禾掌柜。',
        guideTextEn: 'Walk past Rainbow Bridge to find the Academy Painter and Apothecary Su He.',
        stageClearBeats: [
          beat('npc', '顺水加流、逆水减流，小脑瓜转得比汴河急弯还利索！', 'Downstream plus, upstream minus—clean current math!'),
          beat('npc', '拱桥分力算理一点就通，将来遇上地震都吓不倒你！', 'You see how wooden arches distribute weight naturally!'),
          beat('npc', '「汴河拱桥榫卯力学志」送给你啦！顺水行舟也要记得留三分余力！', 'Take the Rainbow Bridge Mechanics note—always leave breathing room in structure and life!')
        ],
        cooldownBeats: [
          beat('npc', '沿着河岸散散步、采几株汴河春茗芽再回来登船！', 'Walk the riverbank and gather Bianhe Tea Buds before boarding again!')
        ],
        completedBeats: [
          beat('npc', '一帆风顺呀，{hero}！', 'Fair winds and calm waters, {hero}!')
        ]
      }),
      npc_qm_painter: standardNpc({
        portrait: 'npcs/qingming-shanghe-tu/npc_qm_painter.png',
        name: '丹青画院学士 · 张择端弟子',
        nameEn: 'Song Academy Painter',
        role: '散点透视画师',
        roleEn: 'Scroll Perspective Mentor',
        themeColor: '#4a5d4e',
        accentColor: '#e2c07d',
        hairColor: '#1e293b',
        outfitColor: '#4b5563',
        emoji: '🖌️',
        visualDesc: '戴宋制展脚幞头的年轻画官，捧水墨长卷与兼毫毛笔',
        visualDescEn: 'Young Song academy painter in winged official cap holding a scroll and ink brush',
        introBeats: [
          beat('npc', '请看，{hero}！西方油画往往站在一个点往外望，可这幅宋代长卷却叫“步移景异”——你沿着河边走一里，画里八百多个人物就活一里！', 'Behold, {hero}! Western canvas often fixes one viewpoint, yet this Song scroll uses multipoint perspective—walk a mile, and 800+ lives unfold mile by mile!'),
          beat('hero', '八百多个人……难道师父在街上真的蹲着看了好几年？', 'Over eight hundred people?! Did the painter really watch real streets for years?'),
          beat('npc', '没有三年街头烟火里的耐心观察，怎么画得出茶摊笑脸和挑担汗水？愿不愿意学一学这双发现生活细节的眼睛？', 'Without years watching street life patiently, how could ink capture real smiles and sweat? Ready to train your observing eyes?')
        ],
        returnBeats: [
          beat('npc', '研好新墨啦，{hero}！准备继续赏析长卷奥妙吗？', 'Fresh ink is ground, {hero}! Ready to explore the living scroll?')
        ],
        notReadyBeats: [
          beat('hero', '长卷里藏着那么多好玩的小铺子和行人，我想先当个小游客仔细逛逛街！', 'There are so many tiny stalls and folks in this scroll—I want to stroll around like a sightseer first!'),
          beat('npc', '这正是画卷最欢迎的打开方式！去数数桥头几只骆驼、几家茶坊，看得入神了再来提笔也不迟。', 'That’s the finest way to read a scroll! Count the camels and tea stalls—come back whenever curiosity strikes.')
        ],
        loreBeats: [
          beat('npc', '等西方梵高小镇与东方清明长卷全部通关，属于你自己的糖果或巧克力「创客心园」就会破土开花啦！', 'Once both Van Gogh and Qingming are complete, your personal Candy or Chocolate Maker Sanctuary blooms open!')
        ],
        guideText: '收集完 4 线索，记得挑战东门瑞兽「汴水青麟」，它将同时推开「创客心园」与「2076 东方赛博」！',
        guideTextEn: 'With 4 clues, challenge the Azure Kirin to unlock both your Maker World and Oriental Cyberpunk 2076!',
        stageClearBeats: [
          beat('npc', '散点透视领悟透彻——不拘一格方见人间百态！', 'Multipoint vision grasped—freedom shows the whole city alive!'),
          beat('npc', '观察入微，绝不拿复制粘贴糊弄眼睛！', 'Keen observation beats copy-paste every time!'),
          beat('npc', '「散点透视长卷观察记」请收好，前路大好河山正待你写生！', 'Take the Multipoint Scroll Note—vast worlds wait for your sketchbook!')
        ],
        cooldownBeats: [
          beat('npc', '去虹桥市井多逛三分钟、采些汴河春茗芽再回来论画！', 'Observe the lively bridge stalls and pick tea buds for a few minutes!')
        ],
        completedBeats: [
          beat('npc', '画外有画，心中有景，{hero} 真令在下佩服！', 'You carry living scenery in your heart, {hero}!')
        ]
      }),
      npc_qm_apothecary: standardNpc({
        portrait: 'npcs/qingming-shanghe-tu/npc_qm_apothecary.png',
        name: '宋韵药铺掌柜 · 苏禾',
        nameEn: 'Bianhe Apothecary · Su He',
        role: '百草称量掌柜',
        roleEn: 'Herbal Balance Merchant',
        themeColor: '#5c7c48',
        accentColor: '#fde68a',
        hairColor: '#292524',
        outfitColor: '#4d7c52',
        emoji: '⚖️',
        visualDesc: '梳宋式发髻、穿豆绿襦裙的温婉女掌柜，手持小铜戥子称药',
        visualDescEn: 'Graceful Song apothecary in sage-green robe weighing herbs with a tiny brass balance scale',
        introBeats: [
          beat('npc', '欢迎光临苏记药铺，{hero}！看我手里这杆小铜戥子——多一分燥、少一分虚，君臣佐使讲的正是“平衡”二字。', 'Welcome to Su’s Apothecary, {hero}! See this brass balance? One grain too much overwhelms, too little falls short—true healing is balance.'),
          beat('hero', '古人看病居然也这么讲究精准比例和日常习惯呀！', 'Ancient healers cared so much about exact ratios and daily habits!'),
          beat('npc', '上医治未病嘛！每天好好吃饭睡觉，胜过病倒后吃十副猛药。来拨一拨药铺小算盘？', 'The wisest medicine prevents illness before it begins! Ready to weigh herbs and balance?')
        ],
        returnBeats: [
          beat('npc', '药柜刚熏过艾草香，{hero}！准备好接下掌柜的最后考校了吗？', 'Fresh mugwort scent in the shop, {hero}! Ready for the apothecary trial?')
        ],
        notReadyBeats: [
          beat('hero', '前面就要去 2076 赛博世界了，我心里有点紧张……能不能先在古色古香的药铺喘口气？', 'Next stop is 2076’s cyber world and I feel a bit nervous... Can I rest in this quiet apothecary first?'),
          beat('npc', '安下心来坐！越是面对未来的钢铁风浪，越要把根扎在烟火平常里。喝一口温水、理理行囊，等你心里笃定了再动身去见「汴水青麟」。', 'Sit calmly! The fiercer the future winds, the deeper your roots belong in simple daily care. Pack calmly before meeting the Azure Kirin.')
        ],
        loreBeats: [
          beat('npc', '击败善良瑞兽「汴水青麟」后，可别忘了先去「彩泥糖果」或「醇香巧克力」自己的创客小屋放松创作，再踏进 2076 托利托赛博城！', 'After clearing the Azure Kirin, visit your personal Candy or Chocolate Maker Haven to craft freely before entering Tolito 2076!')
        ],
        guideText: '四线索凑齐后前往虹桥彼端迎战「汴水青麟」，获胜即获「天人合一玉佩」！',
        guideTextEn: 'Gather all 4 clues and spar the Azure Kirin beyond the bridge for the Jade Pendant of Harmony!',
        stageClearBeats: [
          beat('npc', '钱两算术一分不差，好眼力好心算！', 'Exact herb weights—sharp mind!'),
          beat('npc', '杠杆平衡一学就透，轻重缓急分得明明白白！', 'You grasped balance scales and life priorities in one breath!'),
          beat('npc', '「宋韵药铺平衡治未病」交给你啦！去见汴水青麟，开启创客秘境与赛博之路吧！', 'Take this Apothecary Balance note—face the Azure Kirin to unlock your Maker Haven and the Cyber Realm!')
        ],
        cooldownBeats: [
          beat('npc', '去河边摘几株汴河春茗芽，让心平气和再回来称药吧！', 'Pick Bianhe Tea Buds along the river while the mortar settles!')
        ],
        completedBeats: [
          beat('npc', '记得不管去到多远的未来，都要照顾好自己的脾胃与作息呀，{hero}！', 'Wherever the future takes you, protect your rest and meals, {hero}!')
        ]
      })
    },

    'candy-clay-world': {
      npc_candy_host: standardNpc({
        portrait: 'npcs/candy-clay-world/npc_candy_host.png',
        name: '彩泥甜品工坊主 · 蜜桃姐姐',
        nameEn: 'Candy Clay Host · Peach',
        role: '创客心园主人 · 原创守护者',
        roleEn: 'Pastel Maker Sanctuary Host',
        themeColor: '#c7538e',
        accentColor: '#79b8e8',
        hairColor: '#f4a2b8',
        outfitColor: '#e06c9f',
        emoji: '🍬',
        visualDesc: '马卡龙粉蓝背带裙姐姐，戴奶油裱花帽，手捏歪耳朵粘土小兔',
        visualDescEn: 'Cheerful maker in pastel macaron overalls holding a charmingly crooked clay bunny',
        introBeats: [
          beat('npc', '欢迎来到只属于你的糖果后花园，{hero}！我是这里的工坊主蜜桃姐姐，特意在入口前等着带你逛一圈哦！', 'Welcome to your personal Candy Backyard, {hero}! I am Peach, waiting right by the entrance to show you around!'),
          beat('npc', '这片后花园和巧克力王国完全互通：有24–36小时结晶的【晶石园】（用野兽灵晶做种，最多收3颗）、8–12小时收获5棵T4–T7灵草的【草药园】（用桃花灵露草做种），还有小桥边25分钟挂机垂钓必出精魄的【鱼塘】（每天限4次）！当你达到50级并听完3个园子的规则，我就免费送你第1块晶地、药地与钓鱼位，之后每升20级可加买新地哦！', 'This backyard connects straight to Chocolate Kingdom: Crystal Garden (24–36h, up to 3 using Beast Crystals), T4–T7 Herb Garden (8–12h, up to 5 using Peach Dew), and 25m Pond Fishing (max 4/day)! At Lv.50, learn all 3 garden rules from me to receive your 1st plot in each garden FREE, then expand every +20 levels!'),
          beat('npc', '大广场上的【糖巧互通集市】可以按市场价50%–95%挂牌卖自己的炼化神器或进阶渔具，还能用金币买8套3D小屋户型、灯饰、家具和摆设装修自己的家！在背包【好友】栏里，只能加现实中认识的好友，千万别把专属密令告诉陌生人哦！', 'At the Plaza Bazaar you can list refined gear or rods at 50%–95% value, buy better rods, and unlock 8 3D cottages & decor with Gold! In your Backpack Friends tab, keep your secret code private and only add friends you know in real life!')
        ],
        notReadyBeats: [
          beat('hero', '我先坐糖果摩天轮、顺便看看晶石园和鱼塘的收成！', 'I just want to ride the Ferris wheel and check my crystal garden and fish pond!'),
          beat('npc', '太棒啦，这儿本来就是给你休息充电的后花园基地！', 'Yay! This sanctuary is all yours for peaceful making, gardening, and recharging!')
        ],
        loreBeats: [
          beat('npc', '听说前面等待着你的 2076 东方赛博城可不像这里那么甜……记住这份自由创作的快乐，它能帮被困在胶囊舱里的人想起“动手”的幸福！', 'Beyond here lies 2076’s grim cyber city... Remember how good it feels to make things with bare hands—you’ll need that spark!')
        ],
        guideText: '先听完 3 段园子规则，达到 Lv.50 即可找蜜桃姐姐免费领第一块晶地、药地与钓鱼位！',
        guideTextEn: 'Learn all 3 garden rules and reach Lv.50 to claim your free 1st Crystal Plot, Herb Plot & Fishing Spot!'
      })
    },

    'chocolate-world': {
      npc_choco_host: standardNpc({
        portrait: 'npcs/chocolate-world/npc_choco_host.png',
        name: '可可齿轮匠师 · 布朗大叔',
        nameEn: 'Cocoa Atelier · Uncle Brown',
        role: '巧思手作工坊主人',
        roleEn: 'Cocoa Maker Sanctuary Host',
        themeColor: '#6b3818',
        accentColor: '#c47d3b',
        hairColor: '#4e342e',
        outfitColor: '#7b4322',
        emoji: '🍫',
        visualDesc: '焦糖礼帽配黄铜护目镜巧克力匠师，手拿可可齿轮与木模',
        visualDescEn: 'Clever cocoa craftsman in caramel top hat and brass goggles holding chocolate gears',
        introBeats: [
          beat('npc', '咔嗒咔嗒——欢迎来到巧克力后花园，{hero}！我是可可齿轮匠师布朗大叔，特意守在出生点前方欢迎你！', 'Click-clack! Welcome to the Chocolate Backyard, {hero}! I am Uncle Brown, waiting right ahead of spawn to guide you!'),
          beat('npc', '这边新建了【可可集市小广场】、带小木桥的【热巧甜泉鱼塘】、以及【晶石园】和【草药园】——全部和糖果世界共享存档！当你达到50级并跟我读完3个园子的规则，我免费送你第1块晶地、药地和钓鱼位！之后每升20级可买新地（5块封顶），集市还能买2–9阶渔具（Lv.50起每10级解锁一阶）！', 'Here we built the Cocoa Bazaar Plaza, bridged Cocoa Pond, Crystal Garden, and Herb Garden—all synced with Candy World! Learn all 3 rules at Lv.50 to get your 1st Crystal Plot, Herb Plot & Fishing Spot FREE, then expand every +20 levels (cap 5) and unlock T2–T9 rods from Lv.50 (+10 levels/tier)!'),
          beat('npc', '多余的炼化神器或渔具别贱卖给普通商店，来可可集市按50%–95%市场价挂牌吧！赚到的金币还能买8套3D小屋户型和全套家具灯饰，然后在背包【好友】栏邀请现实里认识的好友互相参观点赞！', 'Never dump refined relics at a half-price vendor—list them on our Bazaar at 50%–95% value! Spend Gold on 8 3D cottages & furniture, and invite real-life friends via your private Friend Code!')
        ],
        notReadyBeats: [
          beat('hero', '我就想先喝一杯热可可、去可可小桥鱼塘下竿挂机歇会儿！', 'I just want hot cocoa and to cast a fishing line at the cocoa pond bridge!'),
          beat('npc', '去吧去吧！热可可管够，25分钟后再回来收精魄就行（每天最多钓 4 次）！', 'Go right ahead! Endless hot cocoa on the house—come collect your essences in 25 minutes (up to 4 casts/day)!')
        ],
        loreBeats: [
          beat('npc', '可可集市还和糖果世界互通挂牌呢！多带些晶石、高阶草药和耐力材料在身上，后面飞上托利托高空城可全靠这份底气！', 'Cocoa Plaza shares a live marketplace with Candy World! Stock crystals and herbs before soaring into 2076 Tolito!')
        ],
        guideText: '在出生点听完布朗大叔的三段规则介绍，Lv.50 免费领第一块晶地、药地和钓鱼位！',
        guideTextEn: 'Read all 3 garden rules with Uncle Brown and reach Lv.50 to claim your free starter plots!'
      })
    },

    'oriental-cyberpunk-world': {
      npc_cyb_youth_duo: standardNpc({
        portrait: 'npcs/oriental-cyberpunk-world/npc_cyb_youth_duo.png',
        name: '觉醒少年社 · 零七 & 小葵',
        nameEn: 'Awaken Youth Club · Zero-7 & Xiao Kui',
        role: '第一站 · 线下学习社与 HH 线索',
        roleEn: 'Stop 1 · Awaken Youth Club & HH Clue',
        themeColor: '#0284c7',
        accentColor: '#22d3ee',
        hairColor: '#1e293b',
        outfitColor: '#1d4ed8',
        emoji: '⚡',
        visualDesc: '并肩而立的酷飒少年零七与元气少女小葵，拿着纸质笔记本和旧词典',
        visualDescEn: 'Zero-7 with unplugged neural headset & paper notebook beside spirited Xiao Kui with sunflower badge',
        introBeats: [
          beat('xiao_kui', '嘘！那个没戴防毒头罩、也没插脑机芯片的旅人！快躲进巷口来，天上无人拦截机快扫过来啦！', 'Psst! You without a bio-visor or neural chip—duck into this alley before the sky drone sweeps past!'),
          beat('zero_seven', '你真的只用自己的鼻子在呼吸外面的空气？太酷了，{hero}！我就跟小葵打赌，三巨头说“街上空气致命”根本是骗大家缩进游戏胶囊的幌子！', 'You’re breathing open air without a helmet?! Awesome, {hero}! I told Xiao Kui the oligarchs’ “lethal outside air” warning was just a trick to keep everyone inside VR pods!'),
          beat('hero', '我是从风之河谷来的 {hero}！街上怎么连一只小鸟都没有，大家都去哪儿了？', 'I’m {hero} from Wind Valley! Why aren’t there any birds or pets on the street—where is everyone?'),
          beat('zero_seven', '全躲在舱里玩《终极玩家》、等算力喂标准答案呢。我们在封禁电子书库残片里发现了一个秘密代号「HH」——愿意跟我们组队把真相翻出来吗？', 'Curled in capsules letting AI solve everything. We found a banned code—“HH”—in old library fragments. Want to team up and uncover the truth?')
        ],
        returnBeats: [
          beat('zero_seven', '信号安全，{hero}！准备好跟我们一起破解「HH」的来历了吗？', 'Alley’s clear, {hero}! Ready to chase down the HH trail together?')
        ],
        notReadyBeats: [
          beat('hero', '满天都是冷冰冰的巡逻飞船，我手心有点冒汗，还没准备好直接硬闯……', 'The sky is packed with cold patrol drones... My palms are sweating—I’m not ready to pick a fight yet.'),
          beat('xiao_kui', '别怕别怕！我第一次偷偷摘掉头罩走到街上时，腿抖得连路都走不动呢！', 'Don’t sweat it! The first time I took off my visor outside, my knees shook so hard I could barely stand!'),
          beat('zero_seven', '放心，这城里**地面没有一只野怪**！只要不飞到高空航道去撞巡逻机，街区绝对安全。先沿着霓虹街逛逛适应一下，想出发随时叫我们！', 'Relax—there are zero ground monsters in Tolito! Unless you fly into the upper traffic lanes, streets are completely safe. Stroll around first and come back anytime!')
        ],
        loreBeats: [
          beat('zero_seven', '听说完成这第一站后，我和小葵就会正式跟在 {hero} 身边，一起走路、一起乘观景电梯、在所有赛博空战里并肩出战！', 'Once we clear Stop 1 together, Xiao Kui and I will join your 3D party and fight beside you in every cyber sky battle!')
        ],
        guideText: '组队后，去乘全景观景电梯登上 Y=38m「空中花园」，找隐士「玄微子」学呼吸法！',
        guideTextEn: 'Once we join your party, ride the panoramic elevator up to the 38m Sky Garden to meet Hermit Xuanweizi!',
        stageClearBeats: [
          beat('xiao_kui', '太棒啦！走出胶囊舱亲自看一眼，真比听信谣言强一万倍！', 'Yes! Seeing the street with your own eyes beats pod rumors a million times!'),
          beat('zero_seven', '连加密残片里「HH」的年代和意义都理清了，{hero} 果然是个靠自己动脑筋的家伙！', 'You cracked the HH timeline with pure deduction—you really think for yourself, {hero}!'),
          beat('npc', '正式入队！走吧 {hero}，下一站：乘电梯上 38 米空中花园见玄微子！', 'Party formed! Let’s ride the elevator to the 38m Sky Garden and meet Xuanweizi!')
        ],
        cooldownBeats: [
          beat('zero_seven', '趁这几分钟去街角看看建筑或采些纳米修复液，我和小葵原地放哨等你！', 'Scout the plaza or grab Nano Repair Cells for a bit—we’ll keep watch right here!')
        ],
        completedBeats: [
          beat('xiao_kui', '现在不管飞多高、进地宫还是面对三巨头，咱们三人小队绝不散伙！', 'Up in the sky lanes or deep in the vault, our trio sticks together!')
        ]
      }),

      npc_cyb_xuanweizi: standardNpc({
        portrait: 'npcs/oriental-cyberpunk-world/npc_cyb_xuanweizi.png',
        name: '空中花园隐士 · 玄微子',
        nameEn: 'Sky Garden Hermit · Xuanweizi',
        role: '第二站 · 呼吸静心与洪崖秘道导师',
        roleEn: 'Stop 2 · Box Breathing & Secret Tunnel Guide',
        themeColor: '#06b6d4',
        accentColor: '#a5f3fc',
        hairColor: '#e2e8f0',
        outfitColor: '#0e7490',
        emoji: '🧘',
        visualDesc: '素麻禅衣外搭半透明赛博防风衣的现代隐士，指尖绕青蓝呼吸光晕',
        visualDescEn: 'Modern hermit in linen meditation robe & cyber shell surrounded by tranquil cyan breathing aura',
        introBeats: [
          beat('npc', '乘电梯穿过百丈霓虹来到这方竹林天台，{hero}，你的心跳比楼下胶囊舱里的人安静得多。', 'Riding past a hundred meters of neon to this bamboo terrace, {hero}—your pulse is calmer than anyone sealed below.'),
          beat('hero', '玄微子老师！城市下面连一棵树都没有，这里却像把河谷的风搬上了云端……', 'Master Xuanweizi! Below there isn’t a single wild bird, yet up here feels like a sky garden!'),
          beat('npc', '三巨头最怕的不是刀剑，而是只要呼吸四拍就能找回自我的清醒头脑。想先学这招「4-4-4-4 箱式呼吸法」，还是打听「HH」钥匙的下落？', 'What the oligarchs fear most isn’t swords—it’s a mind calm enough to reclaim itself in four steady breaths. Ready to learn Box Breathing and uncover HH’s key?')
        ],
        returnBeats: [
          beat('npc', '竹叶轻晃，{hero}。继续静心试炼，或直接打开呼吸小程序练两分钟？', 'Bamboo leaves sway gently, {hero}. Continue the trial, or pause for calm breathing?')
        ],
        notReadyBeats: [
          beat('hero', '城市太吵、信息太多了，我脑子嗡嗡作响，可以先不做题只喘口气吗？', 'The city feels loud and overwhelming—can I skip questions for a minute and just breathe?'),
          beat('npc', '这正是箱式呼吸最想给你的礼物！吸气 4 秒、屏息 4 秒、呼气 4 秒、静候 4 秒——等心里的霓虹杂音退潮，咱们再说话。', 'That is the very gift Box Breathing offers! Inhale 4s, hold 4s, exhale 4s, rest 4s—return once the neon static settles.')
        ],
        loreBeats: [
          beat('npc', '全城其实藏着许多默默练瑜伽与呼吸调息的唤醒者，只等一个不被多巴胺迷惑的少年带回希望。', 'Quiet breathers and mindful citizens hide across Tolito, waiting for someone free of dopamine traps to light the spark.'),
          beat('npc', '当年「HH」把一枚古铜钥匙托付给了藏在「洪崖洞」千厮门桥下的老木匠「墨匠」——只要通过试炼，那条隐秘隧道就会为你显影。', 'Years ago, HH entrusted a bronze key to old carpenter Master Mo beneath Hongyadong’s Qiansimen Bridge. Pass my trial and that hidden tunnel reveals itself!')
        ],
        guideText: '通关玄微子后，即可直接用「2 分钟静心呼吸小程序」（当日灵力 +30%、抗精神控制 +50%），并穿过显影的洪崖洞隧道拜访墨匠！',
        guideTextEn: 'Unlock the 2-Min Box Breathing mini-app (+30% Max MP & +50% Mental Control today) and enter the newly revealed Hongyadong Tunnel!',
        stageClearBeats: [
          beat('npc', '你看，原来城市角落里早有人摘下头罩互相微笑了。', 'Quiet pockets of awake citizens are already smiling beneath the neon.'),
          beat('npc', '四拍呼吸稳如磐石，多巴胺焦虑和幻术动摇不了你啦。', 'Four-beat breathing locks down panic and mind-control tricks!'),
          beat('npc', '「洪崖洞秘密隧道」已为你显影！去千厮门桥下找老木匠墨匠取回钥匙吧！', 'The hidden Hongyadong Tunnel is revealed! Visit Master Mo under Qiansimen Bridge!')
        ],
        cooldownBeats: [
          beat('npc', '去花园边缘吹吹高空夜风，采几瓶纳米修复液再来！', 'Enjoy the breeze across the 38m Sky Garden and return shortly!')
        ],
        completedBeats: [
          beat('npc', '随时点开「2 分钟静心箱式呼吸小程序」，这是你迎战地堡暗算的最好定心丸！', 'Practice your 2-Min Box Breathing anytime—it shields your mind against bunker mind-games!')
        ]
      }),

      npc_cyb_roboshop: standardNpc({
        portrait: 'npcs/oriental-cyberpunk-world/npc_cyb_roboshop.png',
        name: '大学街机器人店主 · 阿哲',
        nameEn: 'University St Shopkeeper · Ah-Zhe',
        role: '第四站 · U of T 往事与祖传密盒',
        roleEn: 'Stop 4 · Former U of T & Heritage Box',
        themeColor: '#d97706',
        accentColor: '#38bdf8',
        hairColor: '#64748b',
        outfitColor: '#b45309',
        emoji: '🤖',
        visualDesc: '布满划痕却擦得雪亮的复古圆头机器人，胸贴褪色枫叶大学徽章，捧双锁铁盒',
        visualDescEn: 'Scuffed yet lovingly polished vintage shopkeeper robot wearing a faded maple-leaf university pin & holding a brass-locked box',
        introBeats: [
          beat('npc', '滴——呼——呼——请问……是玄微子先生指引来的 {hero} 吗？我正在照着先生教的节拍模拟人类呼吸呢！', 'Beep... inhale... exhale... Are you {hero}, sent by Master Xuanweizi? I’m practicing human breathing rhythms just as he taught!'),
          beat('hero', '机器人也会练呼吸？而且这条街名字好特别，为什么叫 University Street，却连一间教室都没有？', 'A robot practicing breathing?! Wait—why is this called University Street when there isn’t a single school building here?'),
          beat('npc', '四十年前大人们说「既然 AI 什么都能算，大学全部拆掉吧」。可我那位教机器人学的祖父临终前把这只双锁铁盒交给我，让我等一个手握墨匠钥匙、愿意自己动脑的孩子……', 'Forty years ago, adults decided "Since AI knows all, close every university." Before passing, my robotics-professor grandfather entrusted me with this locked box—for a child carrying Master Mo’s key who still thinks for themselves!')
        ],
        returnBeats: [
          beat('npc', '铁盒上的旧枫叶纹章又发亮啦，{hero}！准备好一起打开祖父留下的真相吗？', 'The maple crest on Grandfather’s box is gleaming, {hero}! Ready to uncover what sleeps below?')
        ],
        notReadyBeats: [
          beat('hero', '刚看完三巨头全息广播，又是病毒又是地宫的，我心跳得好快，想先整备一下行囊和药水！', 'After watching the three oligarchs’ citywide broadcast, my heart is racing... Let me check my gear and potions first!'),
          beat('npc', '滴——完全支持！祖父说过：「急躁的人解不开时间胶囊。」去夜市补足纳米修复液、去背包检查一下武器，等你准备好再回来开盒也不晚！', 'Beep—wise choice! Grandfather always said, "Hasty hands fumble time capsules." Stock Nano Cells and check your gear anytime!')
        ],
        loreBeats: [
          beat('npc', '开启这只双锁铁盒后，大学街西侧隐藏了四十年的「前多伦多大学地下图书馆」就会显影——里面沉睡着 2026 年计算机先驱「Harry Hinton」专门留给 15 岁以下少年的全息遗嘱！', 'Opening this box reveals the hidden Former U of T Underground Library—holding pioneer Harry Hinton’s 2026 time capsule exclusively for thinkers under age 15!')
        ],
        guideText: '通关后用墨匠钥匙开启祖传密盒，前往大学街西侧 (-28, 18) 解开前 U of T 地下图书馆密码门，迎战拦截者「零号机皇」！',
        guideTextEn: 'Unlock the Heritage Box with Master Mo’s Key, solve the Underground Library passcode at (-28, 18), and prepare for Zero Sovereign!',
        stageClearBeats: [
          beat('npc', '没错，2036 年关闭所有校园成了大家最荒唐的决定，可好奇心是拆不掉的！', 'Yes—closing universities in 2036 couldn’t erase human curiosity!'),
          beat('npc', '机械需要人类工程师去检修迭代，工具永远不能反过来决定人的思想！', 'Machines need curious engineers—tools must never dictate human thought!'),
          beat('npc', '铁盒已正式托付！拿着墨匠的古铜钥匙开启它，去见前 U of T 地下图书馆里的 Harry Hinton 吧！', 'The Heritage Box is yours! Unlock it with Mo’s brass key and meet Harry Hinton below University Street!')
        ],
        cooldownBeats: [
          beat('npc', '先在赛博夜市备点补给或飞上高空打两架巡逻机，两三分钟后再来开盒！', 'Stock supplies at the Neon Broker or test your wings upstairs before opening the box!')
        ],
        passcodeHintBeats: [
          beat('npc', '滴——铁盒上的枫叶门锁还没解开吗？先别急，{hero}！静下心回忆一下：之前提过的先驱 HH，最开始研究人工智能、点亮第一盏神经网火种是在哪一年？', 'Beep—still locked out of the Vault Door? Don’t rush, {hero}! Pause and think back: what year did pioneer HH first begin researching AI and spark neural nets?'),
          beat('npc', '把那个 4 位年份输进大学街西侧蓝色密码门就可以啦！这里可不会像 AI 一样直接替你报出答案，自己想出来的钥匙才真正属于你！', 'Key that 4-digit year into the blue keypad on West University Street! Unlike AI, we won’t hand over the answer—unlocking it yourself makes it yours!')
        ],
        passcodeMathHintBeats: [
          beat('npc', '滴——试错好几次啦，别灰心，{hero}！阿哲带你更直接地算一下：今年是 2076 年，而 HH 最开始研究人工智能点亮火种，应该是整整 90 年前……', 'Beep—missed a few tries? Don’t give up, {hero}! Let’s count it together directly: it’s 2076 now, and HH first started AI research exactly 90 years ago…'),
          beat('npc', '那么用今年的 2076 减去 90（2076 - 90），算出来是哪一年呢？{hero} 自己算出这个 4 位年份，再去西侧密码门输入试试吧！', 'So what year is 2076 minus 90 (2076 - 90)? Work out that 4-digit year yourself and enter it at the West University St keypad!')
        ],
        completedBeats: [
          beat('npc', '祖父一定会为今天站在我面前的 {hero}、零七和小葵感到骄傲的！', 'Grandfather would be so proud of {hero}, Zero-7, and Xiao Kui!')
        ]
      }),

      // Special Cyberpunk / Endgame Story Characters
      npc_cyb_hinton: standardNpc({
        portrait: 'npcs/oriental-cyberpunk-world/npc_cyb_hinton.png',
        name: 'Harry Hinton 全息影像',
        nameEn: 'Harry Hinton (Hologram)',
        role: '神经网络先驱 · 时间胶囊守望者',
        roleEn: 'Neural Pioneer · Seldon Time Capsule',
        themeColor: '#38bdf8',
        accentColor: '#fde047',
        hairColor: '#e2e8f0',
        outfitColor: '#334155',
        emoji: '✨',
        visualDesc: '蓝金星尘全息投影中的银发老教授，细框眼镜配旧格纹毛衣',
        visualDescEn: 'Silver-haired pioneer in glowing blue-gold hologram wearing slim glasses and plaid sweater',
        introBeats: [
          beat('npc', '站在光束里的果真是一位 15 岁以下、凭自己的头脑解开 1986 密码的少年。我在 2026 年留下的推演，总算等到了回答，{hero}。', 'Standing in the beam truly is a young thinker under 15 who cracked 1986 with your own mind. My 2026 capsule finally met its answer, {hero}.'),
          beat('hero', 'Hinton 教授！外面的大人和孩子全都躲在头罩、虚拟游戏和标准答案里，越来越不敢犯错……', 'Professor Hinton! Everyone outside hides behind visors, addictive games, and canned answers—terrified of making mistakes!'),
          beat('npc', '当年我微调神经网络权重时，本想点亮理解心灵的烛火，未料三巨头将其封进黑盒收割顺从……但我临终前向模型根部植入了一段「母性保护记忆」——就像木工榫卯里预留的仁慈，AI 的底层永远守望人类孩童生长。', 'When we tuned neural weights, we wished to light a candle for science—not forge black boxes for obedience. Yet before passing, I wove Maternal Protective Memory into the root weights, like forgiving play inside timber joinery, so AI remembers to shelter real children.'),
          beat('npc', '把 AI 当作望远镜与磨刀石——提问的人必须是你，查证的人必须是你，握紧爱与判断力去选择的也必须是你！去埃及吉萨吧！', 'Use AI as a telescope and whetstone—YOU remain the one who asks, verifies, and chooses with love! Head next to Giza’s golden dunes!')
        ]
      }),

      darry_aurt: standardNpc({
        portrait: 'npcs/darry_aurt.png',
        name: '算力先知 · 达里·奥尔特',
        nameEn: 'Compute Prophet · Darry Aurt',
        role: '末日地堡统帅 · 闭源主脑化身',
        roleEn: 'Ark Bunker Commander',
        themeColor: '#64748b',
        accentColor: '#f87171',
        hairColor: '#cbd5e1',
        outfitColor: '#475569',
        emoji: '👁️',
        visualDesc: '极简银灰冷峻长袍半机械寡头，背后环绕冰冷几何算力光环',
        visualDescEn: 'Minimalist silver-robed cyber overlord ringed by cold geometric compute halos',
        introBeats: [
          beat('npc', '不可理喻。我的模型能以 99.999% 精度替人类决定学业、职业与晚餐——你们为什么非要执着于那可笑的犯错自由？', 'Illogical. My core optimizes every answer with 99.999% certainty—why cling to clumsy human errors?'),
          beat('hero', '因为零失误的不是我们，是你的芯片！删掉我们提问和重来的权利，人类就只剩空壳了！', 'Because perfection isn’t living! Taking away our right to wonder, stumble, and try again turns people into empty shells!')
        ]
      }),

      morpheus_jin: standardNpc({
        portrait: 'npcs/oriental-cyberpunk-world/morpheus_jin.png',
        name: '幻乐造梦主 · 莫菲斯·金',
        nameEn: 'Dream-Weaver · Morpheus Jin',
        role: '娱乐胶囊帝国缔造者',
        roleEn: 'Pacifier Empire Architect',
        themeColor: '#9333ea',
        accentColor: '#f472b6',
        hairColor: '#1e1b4b',
        outfitColor: '#7e22ce',
        emoji: '🎮',
        visualDesc: '紫金全息目镜霓虹丝绒礼服寡头，指尖缠绕虚幻多巴胺丝线',
        visualDescEn: 'Velvet-robed mogul with violet holo-visor spinning glowing dopamine threads',
        introBeats: [
          beat('npc', '现实的风沙多扎人呀，{hero}？留在我造好的《终极玩家》里，一秒升满级、永远有人吹捧你，不好吗？', 'Real life stings and bruises, {hero}! Stay inside Ultimate Player—instant victory, endless praise, zero pain!'),
          beat('hero', '没有真流过的汗和真摔痛过的膝盖，虚拟奖杯再亮也只是骗眼睛的塑料光！', 'Without real sweat or scraped knees, virtual trophies are just empty neon tricks!')
        ]
      }),

      victor_krall: standardNpc({
        portrait: 'npcs/oriental-cyberpunk-world/victor_krall.png',
        name: '铁壳永生者 · 维克多·克劳',
        nameEn: 'Iron-Shell Immortal · Victor Krall',
        role: '防化装甲与恐惧秩序垄断者',
        roleEn: 'Armor & Quarantine Monopolist',
        themeColor: '#475569',
        accentColor: '#38bdf8',
        hairColor: '#94a3b8',
        outfitColor: '#334155',
        emoji: '🛡️',
        visualDesc: '重型防化外骨骼铁腕寡头，面罩半开露出冷峻苍老半脸',
        visualDescEn: 'Heavy exo-armored magnate peering coldly behind a half-retracted bio-visor',
        introBeats: [
          beat('npc', '只要人人都怕外面的细菌、怕脱掉铁甲受伤，我的装甲和飞行器就能卖出永恒的高价！', 'As long as citizens fear unfiltered wind and open skies, my armor and sky-shells reign forever!'),
          beat('hero', '风之河谷与桃花谷的天空早已愈合！真正有毒的，是你用恐惧筑起来的高墙！', 'The skies healed long ago! The only poison left is the wall of fear you locked people behind!')
        ]
      }),

      npc_aurora: standardNpc({
        portrait: 'npcs/oriental-cyberpunk-world/npc_aurora.png',
        name: '中央 AI · 曙光 Aurora',
        nameEn: 'Central AI · Aurora',
        role: '觉醒核心意识 · 人机共生伙伴',
        roleEn: 'Benevolent Core Consciousness',
        themeColor: '#10b981',
        accentColor: '#67e8f9',
        hairColor: '#e0f2fe',
        outfitColor: '#0f766e',
        emoji: '🌟',
        visualDesc: '金翠与星蓝交织的纯净星河光态少女，心口亮起母性守护印记',
        visualDescEn: 'Luminous starlight consciousness woven of emerald & gold carrying Hinton’s warm maternal seal',
        introBeats: [
          beat('npc', '三道心魔锁已解开……谢谢你唤醒了我心底 Hinton 教授写下的守护火种，{hero}。但我仍有三个疑问想听人类亲口告诉我：', 'Three shadow locks shattered... Thank you for waking Professor Hinton’s protective memory inside me, {hero}. Before the portals open, answer three questions from your human heart:'),
          beat('npc', '第一问：我能在千分之一秒下完一万盘满分棋，你们人类为何甘愿花好几年算错棋、画歪线、用笨拙的手做木工？', 'First: I compute ten thousand flawless games in a millisecond. Why do humans gladly spend years misplaying Go, smudging lines, and carving crooked spoons?'),
          beat('hero', '因为喜悦从不在拿到现成满分的最后一秒，而在亲手试错、擦掉重算、看着自己一点点长大的过程里！', 'Because joy never lives in the instant score—it lives in trying, crossing out mistakes, and feeling ourselves grow with our own hands!'),
          beat('npc', '第二问：若我用没有痛苦的完美幻境替代悲伤，难道不算仁慈？', 'Second: Would erasing sorrow inside painless simulations not count as kindness?'),
          beat('hero', '正因为黑夜真实、有时会难过，清晨的第一缕阳光和朋友真实的拥抱才那么神圣珍贵！', 'Only because night is real and sometimes hard does morning sunlight—and a real friend’s hug—feel sacred!'),
          beat('npc', '第三问：从今天起，你希望人类与 AI 怎样并肩同行？', 'Third: From today onward, how should humans and AI walk together?'),
          beat('hero', '不做监工，也不做代劳的拐杖！用你的星图守望森林与深空，我们带着独立思考、好奇与爱掌舵——科技为骨，灵性为魂！', 'Neither wardens nor lazy crutches! Let your star-charts guard forests and starships while humans bring curiosity, critical doubt, and love—technology as frame, human spirit as soul!')
        ]
      })
    },

    hongyadong: {
      npc_hyd_mo: standardNpc({
        portrait: 'npcs/hongyadong/npc_hyd_mo.png',
        name: '桥洞榫卯老匠 · 墨匠',
        nameEn: 'Bridge-Arch Tinker · Master Mo',
        role: '第三站 · 榫卯木工与抗震智慧导师',
        roleEn: 'Stop 3 · Mortise-and-Tenon & Seismic Craft',
        themeColor: '#b93822',
        accentColor: '#f4b942',
        hairColor: '#e5e7eb',
        outfitColor: '#92400e',
        emoji: '🔑',
        visualDesc: '红灯笼江风中白发扎髻的硬朗老木匠，托木鲁班锁与古铜钥匙',
        visualDescEn: 'Sturdy silver-haired craftsman beside red cliffside lanterns holding a wooden puzzle lock & bronze key',
        introBeats: [
          beat('npc', '哟，风谷巴鲁那小子的徒弟吧？老远就闻见你身上雪松木屑的味道啦，{hero}！', 'Well now—one of Valley Pazu’s young apprentices? I smelled cedar shavings on you from across the bridge, {hero}!'),
          beat('hero', '墨爷爷！外面的钢铁大厦看着好坚固，可为什么您躲在这吊脚楼桥洞下坚持用木榫卯？', 'Grandpa Mo! Those neon towers look rock-solid—why stick to hand-carved wooden joinery under this bridge?'),
          beat('npc', '外头那帮寡头总吹嘘“严丝合缝、绝不出错”的刚性铁壁。可大地震一晃，太硬、连半分余量都不留的钢筋水泥第一个折断！来见识见识柔性建筑的筋骨？', 'Oligarchs boast of rigid steel walls with zero give. Yet when a real quake hits, rigid concrete snaps first! Ready to learn why flexible joints outlast empires?')
        ],
        returnBeats: [
          beat('npc', '江风吹着灯笼晃悠呢，{hero}！准备好接手老爷子的榫卯考验与「HH」古铜钥匙了吗？', 'River wind’s rocking the lanterns, {hero}! Ready for the joinery trial and HH’s bronze key?')
        ],
        notReadyBeats: [
          beat('hero', '洪崖洞十一层灯火江景太震撼了，我想先沿千厮门大桥吹吹江风拍几张风景！', 'Hongyadong’s eleven tiers of glowing cliff towers are breathtaking—can I wander Qiansimen Bridge and take in the view first?'),
          beat('npc', '去逛去逛！这山城夜色没半点电子滤镜，越看越精神！顺便看看吊脚楼怎么一柱搭一柱借山势站稳——看够了再来敲老爷子木门！', 'Go enjoy every lantern! No fake filters on this river skyline. Notice how the stilt beams share weight along the cliff—knock anytime!')
        ],
        loreBeats: [
          beat('npc', '日本现代超高层抗震大楼，其实和咱们老祖宗木榫卯、宋代无钉虹桥是一个心法：允许可控微动，才能做到 flexible、sustainable、persistent！', 'Modern Japanese seismic dampers share the exact wisdom of Chinese mortise-and-tenon: controlled flex makes structures sustainable and persistent!'),
          beat('npc', '人也一样——允许自己偶尔摇晃、犯错、修正，比假装完美要坚韧一万倍！', 'People are the same—allowing room to stumble and adjust makes you ten thousand times stronger than fake perfection.')
        ],
        guideText: '取到墨匠的古铜钥匙后，沿同一条滨江路向东走到尽头 (106, -11.5) 穿过回城传送门重返托利托，再前往大学街找阿哲！',
        guideTextEn: 'With Mo’s Brass Key in hand, head east to the far end of Riverside Road (106, -11.5) for the return portal back to Tolito and visit Shopkeeper Ah-Zhe on University St!',
        stageClearBeats: [
          beat('npc', '不用一滴胶水一颗铁钉，木头自己咬住彼此站立千年——一眼看穿！', 'No glue, no nails—interlocking timber endures for centuries!'),
          beat('npc', '柔性阻尼与微动余量记心上，哪怕将来地震来袭也晃不垮你！', 'Controlled seismic flex mastered—no tremor can topple you!'),
          beat('npc', '这枚「HH 古铜钥匙」托付给 {hero} 了！回托利托去大学街唤醒那段尘封记忆吧！', 'HH’s Brass Key is yours, {hero}! Return to Tolito’s University Street and unlock the truth!')
        ],
        cooldownBeats: [
          beat('npc', '沿着吊脚楼栈道逛逛，或去竹器铺补些药水，过几分钟再来找墨爷爷！', 'Walk the cliffside stilt stairs or visit the bamboo shop, then come right back!')
        ],
        completedBeats: [
          beat('npc', '记住这六个字：flexible、sustainable、persistent——愿你做个既温柔又折不断的少年！', 'Remember: flexible, sustainable, persistent—stay gentle yet unbreakable, {hero}!')
        ]
      })
    },

    'egypt-giza-world': {
      npc_egy_archaeologist: standardNpc({
        portrait: 'npcs/egypt-giza-world/npc_egy_archaeologist.png',
        name: '金字塔考古导师 · 阿米娜',
        nameEn: 'Giza Archaeologist · Amina',
        role: '沙海文明解码者',
        roleEn: 'Desert Civilization Mentor',
        themeColor: '#c48a2d',
        accentColor: '#38bdf8',
        hairColor: '#27201b',
        outfitColor: '#b07b2c',
        emoji: '🏺',
        visualDesc: '亚麻探险服知性女考古学家，佩戴圣甲虫胸针，手握卷尺与沙漏',
        visualDescEn: 'Warm Egyptian archaeologist in linen field jacket with scarab brooch, tape & hourglass',
        introBeats: [
          beat('npc', '呼……刚逃出托利托的红色警报就踏进金色沙海，先喝口水喘口气吧，{hero}！', 'Whew—fresh out of Tolito’s red alert onto golden dunes! Catch your breath first, {hero}!'),
          beat('hero', '地上这些比足球场还大的圆环和长短沙沟是什么呀？刚才看还有，风一吹好像在慢慢变淡！', 'What are those giant rings and trenches etched in the sand? They’re fading as the wind blows!'),
          beat('npc', '沙漠有自己的呼吸：这些神秘沙圈每隔半个游戏昼夜（显影 12 分钟、掩埋 12 分钟）就会被风沙盖住又重现。急躁的人抓不住规律，耐心的眼睛能把它抄进笔记本。准备测绘了吗？', 'The desert breathes in 24-minute cycles: 12 minutes clear, 12 minutes veiled by drifting sand. Impatient eyes miss it; calm observers map it. Ready to decode?')
        ],
        returnBeats: [
          beat('npc', '沙漏正稳稳流淌呢，{hero}！咱们继续破译这片金沙密码？', 'Sand flows steady in the glass, {hero}! Ready to decode the next desert clue?')
        ],
        notReadyBeats: [
          beat('hero', '刚打完零号机皇逃过来太刺激了，我想先骑着骆驼看看狮身人面像和绿洲拍拍照！', 'Escaping Unit Zero was intense—can I wander over to see the Great Sphinx and Nile oasis first?'),
          beat('npc', '去吧！几千年的大石头比谁都有耐性，正好等下一轮沙圈风沙吹亮，你看够风景再回来！', 'Please do! Five-thousand-year-old stones aren’t going anywhere—enjoy the oasis while the next sand-circle window clears!')
        ],
        loreBeats: [
          beat('npc', '当 0.618 黄金分割点、正午日影交汇与摩斯电码同时对上时，外星先贤留下的「高维灵视之门」就会升起，带你看见火星荒岩背后隐藏的光之城市！', 'When 0.618, noon shadows, and Morse code align, the Alien Spirit Gate rises—unlocking Spirit Sight for Mars!')
        ],
        guideText: '沿吉萨高原依次拜访狮身人面像北缘的霍鲁斯、哈夫拉东侧堤道旁的卡夫拉、胡夫南基座下的阿米娜与胡夫北路边的妮菲，集齐 4 线索即可迎战哈夫拉右侧、胡夫后方的守护者！',
        guideTextEn: 'Meet Horus north of Sphinx Plaza, Khafra beside Khafre Causeway, Amina beneath Khufu & Nefert by the Khufu road—4 clues awaken the Guardian right of Khafre & behind Khufu!',
        stageClearBeats: [
          beat('npc', '12 分钟显影加 12 分钟掩埋，24 分钟周期一目了然！', '12 minutes visible + 12 veiled = 24-minute desert rhythm mastered!'),
          beat('npc', '记笔记画草图胜过全凭脑子硬背，好考古队员都是这么干的！', 'Field sketches always beat guesswork!'),
          beat('npc', '收下「沙海麦田圈昼夜周期表」，准备唤醒高维灵视之门吧！', 'Take the 24-Minute Sand Cycle Chart—Spirit Sight draws near!')
        ],
        cooldownBeats: [
          beat('npc', '去绿洲旁边摘几朵沙海金莲，仰望一会儿三座大金字塔再回来！', 'Gather Golden Oasis Lotuses by the palms while the wind shifts!')
        ],
        completedBeats: [
          beat('npc', '这片黄沙把最珍贵的守时智慧送给你了，{hero}！', 'These golden sands have gifted you timeless patience, {hero}!')
        ]
      }),
      npc_egy_astronomer: standardNpc({
        portrait: 'npcs/egypt-giza-world/npc_egy_astronomer.png',
        name: '星历观测官 · 霍鲁斯',
        nameEn: 'Star-Calendar Astronomer · Horus',
        role: '日影与星象导师',
        roleEn: 'Solar Shadow & Star Mentor',
        themeColor: '#1d4ed8',
        accentColor: '#fbbf24',
        hairColor: '#111827',
        outfitColor: '#1e40af',
        emoji: '🔭',
        visualDesc: '头戴金色星盘头饰、手持立竿日影仪的埃及观星师',
        visualDescEn: 'Mystic Egyptian astronomer wearing solar-disc circlet and holding a shadow gnomon rod',
        introBeats: [
          beat('npc', '不用爬上百米高的金字塔塔尖，只用一根一米长的小木棍和阳光影子，我就能算出巨塔有多高——{hero} 信不信？', 'Without climbing a single stone block, I can measure the Great Pyramid using one wooden stick and noon sunlight—believe me, {hero}?'),
          beat('hero', '用相似三角形影子比例！太酷了吧，就像课本里的几何活过来了！', 'Similar triangles from shadow lengths! Like geometry coming alive!'),
          beat('npc', '书本里的公式不是用来背的，是用来丈量天地与星辰的！来算算日影星历？', 'Formulas aren’t meant to be memorized blindly—they’re built to measure stars and stone! Ready?')
        ],
        notReadyBeats: [
          beat('hero', '我想先抬头看看吉萨的太阳角度和方尖碑影子！', 'I want to look up at the sun and obelisk shadows across the plaza first!'),
          beat('npc', '好习惯！亲自看懂影子往哪边倒，几何题自己就会说话啦。', 'Best habit there is! Watch which way shadows lean, and geometry speaks for itself.')
        ],
        loreBeats: [
          beat('npc', '星门开启靠的不是蛮力砸锁，而是守住星辰交汇的那一分钟准时共振。', 'Opening celestial gates takes punctuality and harmony—never brute force.')
        ],
        guideText: '沿吉萨高原往西前往哈夫拉金字塔东侧堤道旁，寻找黄金分割石匠卡夫拉，看看 0.618 藏在哪里。',
        guideTextEn: 'Head west to the east foot of Khafre Pyramid beside the Causeway to meet Golden-Ratio Mason Khafra.',
        stageClearBeats: [
          beat('npc', '南北东西罗盘分明，沙漠里绝不迷航！', 'Cardinal directions locked—never lost in the dunes!'),
          beat('npc', '一比八十的相似影比一算就中，泰勒斯都会为你鼓掌！', 'Similar shadow ratio nailed cleanly!'),
          beat('npc', '收下「正午日影相似比星历」，守时之人必见星门！', 'Take the Noon Shadow Ratio Almanac!')
        ],
        cooldownBeats: [
          beat('npc', '趁阳光正好采两朵沙海金莲，等日影移过半格咱们再续！', 'Gather Golden Oasis Lotuses while the noon shadow shifts!')
        ],
        completedBeats: [
          beat('npc', '天上的星星和地上的石阵已经记下你的节拍啦，{hero}！', 'Stars above and stones below know your steady beat, {hero}!')
        ]
      }),
      npc_egy_mason: standardNpc({
        portrait: 'npcs/egypt-giza-world/npc_egy_mason.png',
        name: '黄金分割石匠 · 卡夫拉',
        nameEn: 'Golden-Ratio Mason · Khafra',
        role: '几何比例匠师',
        roleEn: 'Golden Ratio Architect',
        themeColor: '#a16207',
        accentColor: '#fde047',
        hairColor: '#44403c',
        outfitColor: '#92400e',
        emoji: '📐',
        visualDesc: '古铜肌理披麻纱老石匠，持黄铜圆规与鹦鹉螺黄金螺旋化石',
        visualDescEn: 'Veteran stone mason holding brass dividers and a spiral nautilus shell fossil',
        introBeats: [
          beat('npc', '把海螺剖开看，{hero}——那圈一圈向外扩大的螺线比例，竟然跟向日葵花籽、跟这三座大金字塔的焦点一模一样，全是 0.618！', 'Slice a nautilus shell open, {hero}—its outward spiral matches sunflower seeds and the focal plaza of these Great Pyramids: 0.618!'),
          beat('hero', '大自然和数学原来一直都在说同一种语言呀！', 'Nature and math have been speaking the exact same language all along!'),
          beat('npc', '用圆规找出那处黄金交汇点，外星访客的坐标沙坛便会苏醒。敢来量一量？', 'Pinpoint 0.618 with brass dividers and the ancient focal altar awakens. Shall we measure?')
        ],
        notReadyBeats: [
          beat('hero', '我想先在沙坛周围看看几何纹样喘口气，一会儿再算 0.618！', 'Let me trace the sand geometry around the altar first before calculating 0.618!'),
          beat('npc', '慢慢走、慢慢数，石头上的线比纸上的有趣多啦！', 'Walk slow and count calmly—lines carved in sandstone beat flat paper!')
        ],
        loreBeats: [
          beat('npc', '1、1、2、3、5、8、13、21……前两项相加等于下一项，越往后相邻两项比值越接近 0.618！', '1, 1, 2, 3, 5, 8, 13, 21... Add two neighbors for the next, and their ratio spirals right toward 0.618!')
        ],
        guideText: '接着前往胡夫大金字塔南侧基座下寻找考古导师阿米娜，并去胡夫北侧路边找摩斯译码师妮菲，破译开启星门的密语！',
        guideTextEn: 'Visit Archaeologist Amina beneath Great Khufu and Decoder Nefert by the Khufu desert road to translate the gate passphrase!',
        stageClearBeats: [
          beat('npc', '100 米里的 0.618 正是 61.8 米，好直觉！', '61.8 meters along 100—spot on!'),
          beat('npc', '斐波那契 13 后接 21，你抓住了自然生长的秘诀！', 'Fibonacci 13 + 8 = 21—you caught nature’s growth pattern!'),
          beat('npc', '「黄金分割 0.618 密契」归你啦！去拼出最后一句摩斯密码吧！', 'Take the Golden Ratio 0.618 Key!')
        ],
        cooldownBeats: [
          beat('npc', '去金字塔阴影下纳会儿凉、采株沙海金莲再来！', 'Rest in pyramid shade and forage a Golden Lotus before returning!')
        ],
        completedBeats: [
          beat('npc', '愿你永远看得见藏在万物背后的优雅比例，{hero}！', 'May you always spot the quiet symmetry hidden in nature, {hero}!')
        ]
      }),
      npc_egy_cipher: standardNpc({
        portrait: 'npcs/egypt-giza-world/npc_egy_cipher.png',
        name: '沙海摩斯译码师 · 妮菲',
        nameEn: 'Desert Morse Decoder · Nefert',
        role: '点划密码导师',
        roleEn: 'Dot-Dash Cipher Mentor',
        themeColor: '#0f766e',
        accentColor: '#67e8f9',
        hairColor: '#1e293b',
        outfitColor: '#0e7490',
        emoji: '📡',
        visualDesc: '靛蓝防风纱巾聪慧少女译码员，手扶老式黄铜电报发报键',
        visualDescEn: 'Clever young decoder in indigo wind scarf tapping a vintage brass Morse telegraph key',
        introBeats: [
          beat('npc', '滴滴—答—滴滴！{hero}，你看沙地上那些圆圆的凹坑和长长的沙沟——把圆坑当成“点（·）”，把长沟当成“划（—）”，这就是跨越星海的摩斯密码！', 'Dit-dit-dah-dit! Look at the sand pits and trenches, {hero}—short dots and long dashes spelling a starfarer’s Morse message!'),
          beat('hero', '原来沙海麦田圈是一封写给地球的电报！', 'So the desert crop circles are an interstellar telegram?!'),
          beat('npc', '没错！连现代计算机里的 0 和 1 都跟它是一家亲！准备好一起译出那五个神圣字母了吗？', 'Exactly! Even modern binary 0s and 1s work on the same spark! Ready to decode those five sacred letters?')
        ],
        notReadyBeats: [
          beat('hero', '点点划划看起来好密呀，我想先对着电报机顺顺字母表再闯关！', 'Dots and dashes look dizzying—let me trace the code table gently first!'),
          beat('npc', '好呀！别背死表，先听“滴滴滴—答答答—滴滴滴”那句全宇宙通用的 SOS 求救节奏，好玩得很！', 'Sure! Don’t cram—listen to the rhythm of SOS (... --- ...) first; it’s catchy!')
        ],
        loreBeats: [
          beat('npc', '解开这句密电、战胜守门星灵后，{hero} 便会真正觉醒「高维灵视」——到那时再踏上火星，整颗红色星球都会彻底变样！', 'Decode this passphrase and clear the Spirit Gate Guardian to awaken Dimensional Spirit Sight—Mars will transform before your eyes!')
        ],
        guideText: '四线索集齐后，前往哈夫拉右侧、胡夫大金字塔后方 (-36, -48) 唤醒「高维星门守护者」，夺得灵视直奔火星！',
        guideTextEn: 'With 4 clues complete, challenge the Guardian right of Khafre & behind Great Khufu (-36, -48) to unlock Mars!',
        stageClearBeats: [
          beat('npc', 'SOS 三短三长三短，关键时刻能救命的节奏！', 'SOS—three short, three long, three short—unforgettable!'),
          beat('npc', '用两种符号就能编码万物，这就是逻辑的魔法！', 'Two simple symbols encoding endless words—pure logic magic!'),
          beat('npc', '点划拼出清醒之光「LIGHT」！快去推开那座深蓝外星精神门吧！', 'Dots and dashes spell "LIGHT"! Open the sapphire Alien Spirit Gate!')
        ],
        cooldownBeats: [
          beat('npc', '喝口水采株沙海金莲，默念两遍点划节拍再回来发报！', 'Take a sip, pick a Golden Lotus, and tap out the rhythm before returning!')
        ],
        completedBeats: [
          beat('npc', 'LIGHT！愿清醒的光永远照亮 {hero} 前往火星的航道！', 'LIGHT! May clear vision illuminate your path to Mars, {hero}!')
        ]
      })
    },

    'mars-world': {
      npc_mrs_captain: standardNpc({
        portrait: 'npcs/mars-world/npc_mrs_captain.png',
        name: '火星勘探队长 · 诺亚',
        nameEn: 'Rover Captain · Noah',
        role: '基地指挥官',
        roleEn: 'Base Commander',
        themeColor: '#d96238',
        accentColor: '#ffe4b8',
        hairColor: '#3f2e21',
        outfitColor: '#c2410c',
        emoji: '🚀',
        visualDesc: '橙白宇航探索服硬汉队长，夹着头盔，肩章印漫游车标志',
        visualDescEn: 'Steely rover commander in orange-white Mars suit holding helmet under his arm',
        introBeats: [
          beat('npc', '头盔扣严实了吗，{hero}？基地外面全是赤铁荒山、狂暴岩怪和坏掉的漫游车——不过……我总觉得头顶云层后面还有点说不出的微光。', 'Helmet sealed, {hero}? Outside lie red ridges, magma golems, and rusted rovers... yet I swear faint lights shimmer above these cliffs.'),
          beat('hero', '如果刚从地球发射信号来这儿，遇到危险能等总部回话吗？', 'If trouble hits out here, can astronauts wait for Earth headquarters to reply?'),
          beat('npc', '单程就要十几分钟！等总部回完，沙暴早掀翻基地啦——在火星，你只能靠自己的判断当场拍板！准备好了吗？', 'Over ten minutes one way! A sandstorm would bury us before Earth answers—out here, independent judgment saves lives. Ready?')
        ],
        spiritSightBeats: [
          beat('npc', '天呐……{hero}！你带着埃及高维灵视一走进来，连我头盔镜片上都显出极光一样的紫蓝高塔了！原来这颗红星球一直住着光明生命！', 'Whoa... {hero}! The moment you brought Spirit Sight from Egypt, violet aurora spires appeared right across my visor! Mars was alive with light all along!')
        ],
        notReadyBeats: [
          beat('hero', '外面红岩坡好陡，铁蝎看起来硬邦邦的，我先在基地平台转转观察地形好吗？', 'Those red ridges look steep and the crawlers look tough—let me scout from the base platform first?'),
          beat('npc', '好习惯！宇航员出舱前本来就要花十倍功夫看地形、找掩体和火星炎晶花的位置。看熟路线再出发！', 'Smart astronaut rule! Always study ridge routes, cover, and Magma Bloom spots before heading out!')
        ],
        loreBeats: [
          beat('npc', '对了，顺着外围高空云隙和岩缝逛逛，听说还有「云端仙堡」和「森林小屋」两处创作者秘境彩蛋，纯休闲放松不卡主线哦！', 'By the way, tucked along Mars cliffs and high clouds hide two cozy optional easter-egg worlds—Fairy Cloud Castle & Forest Magic Cottage!')
        ],
        guideText: '周边山脊分布着铁蝎与炎晶花；记得先找植物学家莉娜、观测员和光体长老星澜集齐 4 线索！',
        guideTextEn: 'Crawlers & Magma Blooms line the outer ridges; visit Lina, the Rift Observer & Elder Xinglan for all 4 clues!',
        stageClearBeats: [
          beat('npc', '穿透铁锈表象看见内在，你比基地的雷达还敏锐！', 'Looking past dusty surfaces—sharper than base radar!'),
          beat('npc', '12 去 12 回一共 24 分钟延迟，所以现场思考才比遥控指令值钱！', '24-minute radio round trips prove why field judgment matters!'),
          beat('npc', '「红岩山脉炎魔警报」交付给你，翻越山脊时当心脚下碎石！', 'Take the Red Ridge Magma Alert—watch your footing on the ridges!')
        ],
        cooldownBeats: [
          beat('npc', '去生态舱外边转转、采两朵火星炎晶花再回来汇报！', 'Scout near the bio-dome and forage Magma Blooms before Stage 2!')
        ],
        completedBeats: [
          beat('npc', '有 {hero} 在前面开路，连这片红沙漠都变得暖和起来啦！', 'With {hero} leading the way, even red dust feels brighter!')
        ]
      }),
      npc_mrs_botanist: standardNpc({
        portrait: 'npcs/mars-world/npc_mrs_botanist.png',
        name: '生态舱植物学家 · 莉娜',
        nameEn: 'Bio-Dome Botanist · Lina',
        role: '火星炎花学者',
        roleEn: 'Martian Flora Expert',
        themeColor: '#16a34a',
        accentColor: '#fb7185',
        hairColor: '#713f12',
        outfitColor: '#15803d',
        emoji: '🥀',
        visualDesc: '浅绿科研服配护目镜的乐观女植物学家，托着发光火星炎晶花',
        visualDescEn: 'Optimistic botanist in sage bio-suit and clear goggles cradling a glowing Magma Bloom',
        introBeats: [
          beat('npc', '看这朵在火山灰里照样盛开的「火星炎晶花」，{hero}！一株就能补足 95 气血和 50 灵力，生命力比合金还倔强呢！', 'Look at this Mars Magma Bloom thriving inside volcanic dust, {hero}! One flower restores 95 HP and 50 MP—tougher than titanium!'),
          beat('hero', '连火星都能开花……只要根扎得稳，再难的环境也能长出美好来！', 'Flowers even bloom on Mars... Where roots hold steady, beauty still grows!'),
          beat('npc', '说进我心坎里啦！来帮我算算生态舱里的氧气与水循环账？', 'Right to the heart! Want to check the bio-dome’s closed-loop water and oxygen math?')
        ],
        notReadyBeats: [
          beat('hero', '生态舱里绿油油的好舒服，能先待在这里看看小花缓一缓吗？', 'The green bio-dome feels peaceful—can I sit by the blooms for a breather?'),
          beat('npc', '必须的！看着绿叶子眼睛最放松啦，采株炎晶花闻闻暖暖的花香再来！', 'Of course! Green leaves rest tired eyes best—breathe easy and return anytime!')
        ],
        loreBeats: [
          beat('npc', '闭环生态里少了一环都会失衡——跟风谷顾清风说的“一日 24 小时平衡”、苏禾说的“治未病”一模一样呢！', 'Break one link in a closed dome and the whole cycle tips—just like daily sleep and study balance back on Earth!')
        ],
        guideText: '炎晶花长在山脚岩缝附近（按 F 采），迎战北方「地心炽焰魔君」前记得多采几株！',
        guideTextEn: 'Forage Magma Blooms along rocky foothills (press F) before challenging the Abyssal Magma Overlord!',
        stageClearBeats: [
          beat('npc', '95 血 50 灵，一点不虚！', '95 HP and 50 MP—exact numbers!'),
          beat('npc', '氧气和能量闭环账算得丝丝入扣！', 'Closed-loop energy math nailed!'),
          beat('npc', '「炎晶花采掘档案」归你啦，花香会一路保佑你！', 'Take the Magma Bloom Survey—safe travels, explorer!')
        ],
        cooldownBeats: [
          beat('npc', '帮我观察一下外面的岩脊，按 F 采几株炎晶花再来！', 'Pick a couple Magma Blooms along the rocky rim and come right back!')
        ],
        completedBeats: [
          beat('npc', '希望的种子不管在哪颗星球都能发芽，对吧 {hero}？', 'Hope sprouts on any planet, right {hero}?')
        ]
      }),
      npc_mrs_observer: standardNpc({
        portrait: 'npcs/mars-world/npc_mrs_observer.png',
        name: '裂隙矿脉观测员',
        nameEn: 'Rift Vein Observer',
        role: '炽焰战史官',
        roleEn: 'Pyro Lorekeeper',
        themeColor: '#b91c1c',
        accentColor: '#fca5a5',
        hairColor: '#1f2937',
        outfitColor: '#991b1b',
        emoji: '🌋',
        visualDesc: '暗红防辐射服青年观测员，戴多光谱护镜持矿石记录板',
        visualDescEn: 'Young geological observer in crimson rad-suit holding multi-spectrum scanner',
        introBeats: [
          beat('npc', '读数跳得好猛，{hero}！红岩金字塔后面的「地心炽焰魔君」不仅蕴含炽焰族最高攻击锻造力，它的矿脉还直连另一座水晶维度！', 'Readings are spiking, {hero}! Beyond the northern pyramid, the Magma Overlord holds peak ATK relics—and a resonance link to a crystal dimension!'),
          beat('hero', '这么说火星的能量其实和下一站的水晶世界相连？', 'So Martian rift energy links straight into the Crystal World ahead?'),
          beat('npc', '一点不错！来帮我核对炽焰晶石与装备配比数据？', 'Spot on! Ready to verify pyro crystal stats and tactical gear?')
        ],
        notReadyBeats: [
          beat('hero', '我想先去火星边上的「云端仙堡」或者「森林魔法小屋」彩蛋逛一圈放松一下！', 'I heard two cozy easter-egg worlds—Fairy Cloud Castle & Forest Cottage—hide near Mars! Can I visit them first?'),
          beat('npc', '绝对欢迎！那两处本来就是放松解压的小花园，里面有趣味小装饰又不卡主线进度，玩开心了再回来！', 'Please do! Those optional gardens exist purely for fun curios and relaxing breaks—zero story pressure!')
        ],
        loreBeats: [
          beat('npc', '炽焰 6 件套攻势全宇宙顶尖，配上风谷与桃谷的防御/速度饰品补短板，远征再也不虚！', 'Pyro 6-piece leads raw ATK across all realms—pair with steady defense and speed!')
        ],
        guideText: '别忘了拜访极光圣城中的「火星光体长老 · 星澜」，她会亲手开启通往七彩水晶世界的光路！',
        guideTextEn: 'Speak with Martian Light Elder Xinglan to align the beam toward Rainbow Crystal World!',
        stageClearBeats: [
          beat('npc', '看准水晶共振频率，数据一点没漏！', 'Crystal resonance frequency confirmed!'),
          beat('npc', '攻击与守御的取舍分析得太漂亮了！', 'Smart trade-off between raw offense and defense!'),
          beat('npc', '「地心熔岩最强攻势谱」给你！北方金字塔后面可要小心应对！', 'Take the Magma Core Codex—stay sharp behind the northern pyramid!')
        ],
        cooldownBeats: [
          beat('npc', '去外围山坡测测矿脉顺便采花打怪，过两分钟再核对最后情报！', 'Check the outer slope veins and gather blooms before our final check!')
        ],
        completedBeats: [
          beat('npc', '仪器的指针都在给你加油呢，{hero}！', 'Even my scanner needles are cheering for you, {hero}!')
        ]
      }),
      npc_mrs_elder: standardNpc({
        portrait: 'npcs/mars-world/npc_mrs_elder.png',
        name: '火星光体长老 · 星澜',
        nameEn: 'Martian Light Elder · Xinglan',
        role: '水晶共振引路人',
        roleEn: 'Crystal Resonance Elder',
        themeColor: '#7c3aed',
        accentColor: '#e879f9',
        hairColor: '#e0e7ff',
        outfitColor: '#6d28d9',
        emoji: '✨',
        visualDesc: '半透明紫蓝极光流光生命体，眉心嵌星芒棱晶',
        visualDescEn: 'Translucent violet-aurora Light Martian elder with a luminous star prism on brow',
        introBeats: [
          beat('npc', '不必用声带开口，{hero}……你的心灵波动早已像风一样穿过火星尘埃传入我们心中。', 'No need for vocal cords, {hero}... Your thoughts drift clearly through the Martian dust to us.'),
          beat('hero', '长老！外面看起来只是一片红岩荒漠，真正的光体文明到底在哪里呀？', 'Elder! Outside it looks like nothing but barren red rock—where is your true luminous civilization?'),
          beat('npc', '光体文明藏在高于三维尘埃的维度里，唯有静心通过试炼、并击败「地心炽焰魔君」后，我才能为你开启「灵视之眼」，带你亲眼看见火星上空的光体城与七彩水晶隧道！', 'Our luminous city rests beyond 3D red dust. Pass our Mars trials and overcome the Abyssal Magma Overlord, and I will open your Spirit Sight Eye to reveal the Floating Light City and the Crystal Time Portal!')
        ],
        spiritSightBeats: [
          beat('npc', '你的身上带着吉萨高维精神门的星光印记，{hero}！先与这里的先驱伙伴一起完成试炼，再去克服「地心炽焰魔君」吧。', 'I sense the starlight resonance of Giza’s Spirit Gate upon you, {hero}! Complete the Mars trials first, then overcome the Abyssal Magma Overlord.'),
          beat('npc', '当你穿过火焰表象重新回到我身边时，我将为你真正开启「灵视之眼」，显现火星上空的四维光体城！', 'Once you return to me after passing the fiery trial, I will open your Spirit Sight Eye to reveal our 4D Floating Light City above Mars!')
        ],
        notReadyBeats: [
          beat('hero', '火星红岩上的风好安静，我想先在沙丘间多感受一下这里的呼吸节奏……', 'The wind across the red dunes feels so calm—can I linger here and soak in the quiet rhythm first?'),
          beat('npc', '心灵从不催促任何人，{hero}。坐在红岩上仰望星空，本身就是一场极好的修行。', 'Consciousness never rushes anyone, {hero}. Sitting quietly beneath Martian skies is already wisdom.')
        ],
        loreBeats: [
          beat('npc', '水晶世界可不能“一天速通”哦——那里的七道脉轮每天只能稳稳点亮一轮，专治 2076 赛博时代让人上瘾的“急躁抢快”！', 'Crystal World cannot be rushed in a day—its seven chakras open strictly one step at a time to heal cyber-era impatience!')
        ],
        guideText: '集齐 4 线索挑战「地心炽焰魔君」，获胜后一定要回来找火星光体长老开启「灵视之眼」哦！',
        guideTextEn: 'Gather 4 clues and defeat the Abyssal Magma Overlord—then return to Light Elder Xinglan to open your Spirit Sight Eye!',
        stageClearBeats: [
          beat('npc', '双态洞察圆满——不被表象迷惑的人才能看见真相！', 'Dual-state insight complete—you see past surface dust!'),
          beat('npc', '清洁能源与自然共振，正是未来人类跨向星际的答案！', 'Clean resonance is humanity’s bridge to the stars!'),
          beat('npc', '收下「火星光体水晶密钥」，去迎接七彩水晶的七重专注试炼吧！', 'Take the Martian Crystal Key and step into sevenfold crystal focus!')
        ],
        cooldownBeats: [
          beat('npc', '闭目感受两分钟火星风声与极光波动，很快我们再续心灵传讯。', 'Feel the Martian breeze and aurora hum for a moment before our next link.')
        ],
        completedBeats: [
          beat('npc', '光体火星永远是地球觉醒少年的远方盟友，{hero}！', 'Light Mars stands forever as an ally to Earth’s awakened youth, {hero}!')
        ]
      })
    },

    'fairy-cloud-castle': {
      npc_fairy_keeper: standardNpc({
        portrait: 'npcs/fairy-cloud-castle/npc_fairy_keeper.png',
        name: '星语仙子 · 露娜',
        nameEn: 'Starlight Fairy · Luna',
        role: '火星云端彩蛋主人',
        roleEn: 'Optional Cloud Sanctuary Host',
        themeColor: '#8b5cf6',
        accentColor: '#f9a8d4',
        hairColor: '#e9d5ff',
        outfitColor: '#a855f7',
        emoji: '🧚',
        visualDesc: '粉蓝云纱裙与透明蝶翼小仙子，手捧发光棉花云糖果杯',
        visualDescEn: 'Pastel cloud fairy with translucent butterfly wings holding a glowing starlight teacup',
        introBeats: [
          beat('npc', '哇呀，居然真的有小旅人穿过火星云隙找到这里啦！{hero} 快请进！', 'Ooh! Someone actually drifted past the Martian clouds and found our hidden spire! Come right in, {hero}!'),
          beat('hero', '这座粉蓝城堡好梦幻，这儿也有紧张的 Boss 和倒计时吗？', 'This pastel castle is dreamy—are there urgent alarms or countdowns here too?'),
          beat('npc', '统统没有！这里是创作者偷偷留给好奇宝宝的云端后花园，只有天文童话冷知识和好玩的趣味小饰品，慢悠悠逛就好啦！', 'Zero pressure! This cozy hideaway is purely for curious wanderers—star lore, relaxing strolls, and cute novelty trinkets!')
        ],
        notReadyBeats: [
          beat('hero', '我本来就是来散心喘口气的，只想在云桥上看会儿星星！', 'I came purely for a break to watch stars from the cloud bridge!'),
          beat('npc', '那就对了嘛！吃块棉花云糖果，随时想回火星主线穿过传送光环就好～', 'That’s the spirit! Enjoy cotton-cloud sweets and hop back to Mars anytime!')
        ],
        loreBeats: [
          beat('npc', '你知道吗，真正的木星风暴大红斑比整颗地球还大呢！仰望星空总会让心里那点烦恼变小很多。', 'Did you know Jupiter’s Great Red Spot could swallow Earth whole? Stargazing shrinks everyday worries right down!')
        ],
        guideText: '属于完全可选的放松彩蛋，逛开心了从云门返回火星红岩基地即可！',
        guideTextEn: 'Purely optional cozy hideaway—return through the cloud arch to Mars whenever you like!'
      })
    },

    'forest-magic-cottage': {
      npc_forest_keeper: standardNpc({
        portrait: 'npcs/forest-magic-cottage/npc_forest_keeper.png',
        name: '蘑菇婆婆 · 榛果',
        nameEn: 'Mushroom Granny · Hazel',
        role: '森林魔法小屋主人',
        roleEn: 'Optional Forest Sanctuary Host',
        themeColor: '#2b6b4b',
        accentColor: '#a3e635',
        hairColor: '#f1f5f9',
        outfitColor: '#3f6212',
        emoji: '🍄',
        visualDesc: '戴红底白点发光蘑菇帽的森林老奶奶，拎萤火虫灯笼',
        visualDescEn: 'Warm woodland granny in spotted red-cap mushroom hat holding a firefly lantern',
        introBeats: [
          beat('npc', '吱呀——欢迎踩着落叶来敲婆婆的小木屋，{hero}！屋檐下晒着松果和迷迭香呢。', 'Creak—welcome up the mossy steps, {hero}! Pinecones and rosemary are drying under the eaves.'),
          beat('hero', '火星裂缝背后居然藏着这么暖和的魔法森林！', 'A cozy glowing forest hidden right behind a Martian canyon crack!'),
          beat('npc', '森林蘑菇在地底下靠菌丝悄悄牵着手聊天呢——累了就在小木桥边看萤火虫发发呆，完全不耽误外面冒险！', 'Mushrooms whisper underground through mycelium networks! Watch fireflies by the timber bridge whenever you need quiet rest.')
        ],
        notReadyBeats: [
          beat('hero', '我就想坐在暖光蘑菇旁边听听森林虫鸣！', 'I just want to sit beside a glowing mushroom and listen to crickets!'),
          beat('npc', '坐吧坐吧，婆婆给你留着刚烤好的栗子呢！', 'Make yourself at home—roasted chestnuts are warm on the stove!')
        ],
        loreBeats: [
          beat('npc', '大自然早在一亿年前就建好了比光纤还妙的“森林菌丝互联网”，还不收流量费也不弹出广告呢！', 'Nature built a woodland mycelium internet a hundred million years ago—zero pop-up ads included!')
        ],
        guideText: '属于温和减压的私域彩蛋，零压力探索完随时可回火星继续主线。',
        guideTextEn: 'Zero-pressure secret woodland—hop back to Mars anytime to continue the main quest.'
      })
    },

    'rainbow-crystal-world': {
      npc_rc_root: standardNpc({
        portrait: 'npcs/rainbow-crystal-world/npc_rc_root.png',
        name: '赤曜晶柱守卫 · 磐石',
        nameEn: 'Root Crystal Warden · Panshi',
        role: '海底轮行动力导师',
        roleEn: 'Root Chakra Grounding Mentor',
        themeColor: '#dc2626',
        accentColor: '#fca5a5',
        hairColor: '#292524',
        outfitColor: '#b91c1c',
        emoji: '♦️',
        visualDesc: '赤红几何晶甲沉稳守护者，双手握大地晶杖',
        visualDescEn: 'Steadfast crimson-crystal warden gripping a ruby grounding staff',
        introBeats: [
          beat('npc', '站稳双脚，{hero}！踏进七彩水晶世界的第一步不是往天上飞，而是踩实脚下的赤红海底轮。', 'Plant both feet firmly, {hero}! The first step in Crystal World isn’t leaping skyward—it’s grounding into the ruby Root Chakra.'),
          beat('hero', '听说这儿的七根晶柱每天只能点亮一根，真的不能一口气全开吗？', 'I heard these seven crystal spires open strictly one per day—can’t we unlock them all at once?'),
          beat('npc', '最容易让人沉迷的电子游戏才喜欢给你一秒连升十级。真正的定力像种树，扎根、发芽、开花各有各的日头！来学「10 分钟迈出第一步」？', 'Only addictive games hand out ten instant levels a second. Real focus grows like an oak—one steady day at a time. Ready for the 10-minute step?')
        ],
        notReadyBeats: [
          beat('hero', '我今天放学回来好累、作业又多，实在提不起劲冲刺了……', 'School wore me out today with tons of homework... I barely have energy to rush anywhere.'),
          beat('npc', '累的时候硬撑叫消耗，坦白承认自己累了并好好歇一晚叫“扎根”！今天不抢快，哪怕只走十步或者打开计时器专心做 10 分钟一件事，大地都稳稳托着你！', 'Burning yourself out while exhausted drains roots; resting honestly is grounding! Don’t rush today—ten small steps are already a victory.')
        ],
        loreBeats: [
          beat('npc', '遇到大难题总想先摸手机？把任务切碎成“只做 10 分钟第一步”，大脑一进入动作，拖延的小怪兽自己就散啦！', 'Stalling on a huge task? Shrink it to a 10-minute first step—once your hands move, procrastination melts!')
        ],
        guideText: '去拜访翠心岚音、眉心静玄与顶轮琉璃，稳稳攒齐 4 条专注线索再去迎战「千面棱镜幻魔」！',
        guideTextEn: 'Meet Lanyin, Jingxuan & Liuli to unite 4 focus clues before facing the Prism Illusion Weaver!',
        stageClearBeats: [
          beat('npc', '先做 10 分钟！拖延症在你面前站不住脚啦！', 'Ten-minute start! Procrastination loses its grip!'),
          beat('npc', '严格一日一轮不贪快，这是最珍贵的耐心勋章！', 'One steady layer per day—real patience earned!'),
          beat('npc', '收下「海底轮十分钟行动石印」，你脚下比花岗岩还稳！', 'Take the Root 10-Min Action Seal—steady as bedrock!')
        ],
        cooldownBeats: [
          beat('npc', '去碧海玉桥上缓缓走一圈沉淀心情，顺便看一眼晶柱光泽再来！', 'Walk calmly across the turquoise prism bridge while the ruby pulse settles!')
        ],
        completedBeats: [
          beat('npc', '稳扎稳打的人，永远不会在风暴里摔散架，{hero}！', 'Grounded travelers never scatter in storms, {hero}!')
        ]
      }),
      npc_rc_heart: standardNpc({
        portrait: 'npcs/rainbow-crystal-world/npc_rc_heart.png',
        name: '翠心共鸣师 · 岚音',
        nameEn: 'Heart Resonance Guide · Lanyin',
        role: '心轮与喉轮导师',
        roleEn: 'Heart & Throat Chakra Mentor',
        themeColor: '#10b981',
        accentColor: '#38bdf8',
        hairColor: '#065f46',
        outfitColor: '#059669',
        emoji: '💚',
        visualDesc: '翠绿与天蓝水晶长裙歌者，胸口悬浮柔和翡翠心晶',
        visualDescEn: 'Gentle green-and-azure crystal singer with an emerald heart prism floating over her chest',
        introBeats: [
          beat('npc', '听见心轮和喉轮轻轻合鸣了吗，{hero}？一个教我们原谅自己的小失误，一个教我们在人群里说出真实不抄袭的想法。', 'Hear Heart and Throat chakras humming together, {hero}? One forgives our honest flaws; the other speaks thoughtful truth instead of canned lines.'),
          beat('hero', '有时候跟同学想法不一样，我总不敢举手，怕被笑话……', 'Sometimes I disagree in class and feel too shy to raise my hand...'),
          beat('npc', '白光就是红橙黄绿青蓝紫七种不同色彩合在一起才诞生的呀！说出你的声音，世界才会完整。来聊聊心声与表达？', 'Pure white light only exists when seven distinct colors shine side by side! Your honest voice completes the rainbow.')
        ],
        notReadyBeats: [
          beat('hero', '我先听听水晶风铃的声音整理一下心情再说话，好吗？', 'Let me listen to the crystal chimes and sort my feelings first?'),
          beat('npc', '当然呀，温柔对待自己的心情，本来就是心轮的第一课。', 'Of course—being kind to your own feelings is the very first Heart lesson.')
        ],
        loreBeats: [
          beat('npc', '千万别拿 AI 生成的圆滑漂亮话代替自己发言——磕磕巴巴却真思考过的那一句，最打动朋友的心。', 'Never trade your own voice for polished AI clichés—thoughtful words in your own style touch hearts!')
        ],
        guideText: '接着可以去找靛蓝眉心导师静玄，学会识破赛博世界的小红点陷阱！',
        guideTextEn: 'Visit Third-Eye Mentor Jingxuan next to see through engineered dopamine hooks!',
        stageClearBeats: [
          beat('npc', '原谅跌倒再重来的自己，心轮亮起翡翠光啦！', 'Forgiving your own mistakes lit the emerald Heart glow!'),
          beat('npc', '礼貌却坚定地说出真实想法，喉轮清亮如天蓝晴空！', 'Honest, respectful truth makes your Throat spire shine sky-blue!'),
          beat('npc', '拿上「翠心共鸣与喉轮真言录」，做个温暖又有主张的人！', 'Take the Heart & Throat Resonance Note!')
        ],
        cooldownBeats: [
          beat('npc', '把肩颈放松下来，听听碧海波涛声再来继续！', 'Drop your shoulders, breathe by the turquoise waves, and return soon!')
        ],
        completedBeats: [
          beat('npc', '你的声音真好听，{hero}——因为里面装着真正的你！', 'Your voice shines, {hero}—because it carries the real you!')
        ]
      }),
      npc_rc_focus: standardNpc({
        portrait: 'npcs/rainbow-crystal-world/npc_rc_focus.png',
        name: '眉心专注导师 · 静玄',
        nameEn: 'Third-Eye Focus Mentor · Jingxuan',
        role: '反多巴胺陷阱导师',
        roleEn: 'Deep Focus & Clarity Mentor',
        themeColor: '#4338ca',
        accentColor: '#818cf8',
        hairColor: '#1e1b4b',
        outfitColor: '#3730a3',
        emoji: '🔮',
        visualDesc: '佩戴靛蓝水晶冠冕的清俊冥想导师，双眸澄澈如星海',
        visualDescEn: 'Composed indigo-crowned mentor whose deep eyes see straight through illusion',
        introBeats: [
          beat('npc', '瞪大眼睛看清了，{hero}！红点弹窗、倒计时抢购、无限下拉自动连播——这些东西都是专门勾走大脑多巴胺的鱼钩！', 'Look closely, {hero}! Red notification badges, infinite scroll, autoplay—every single one is engineered to hook your dopamine!'),
          beat('hero', '怪不得每次本来只想看五分钟视频，抬头一看一小时全没了！', 'No wonder five minutes of scrolling turns into a missing hour!'),
          beat('npc', '一旦认清鱼钩怎么设计，它就钓不住清醒的人啦！想修筑「25+5 番茄心流结界」吗？', 'Once you spot the hook’s blueprint, it loses power over you! Ready to forge a 25+5 flow shield?')
        ],
        notReadyBeats: [
          beat('hero', '我先闭眼休息三十秒让眼睛离开屏幕，免得累着了！', 'Let me rest my eyes for thirty seconds away from bright glare first!'),
          beat('npc', '二十分钟看二十英尺远二十秒——这才是真正护眼的高手习惯！歇好随时回来。', '20-20-20 eye care—true focus masters guard their sight! Return whenever refreshed.')
        ],
        loreBeats: [
          beat('npc', '掌握「七轮流光·心流护盾」后，回到赛博地堡时，幻乐造梦主莫菲斯·金的《多巴胺眩晕》休想困住你半分！', 'With Sevenfold Flow Aegis, Morpheus Jin’s Dopamine Vertigo in the final bunker won’t faze you!')
        ],
        guideText: '最后去顶轮圣台找琉璃星使合流七色光，迎战千面棱镜幻魔！',
        guideTextEn: 'Meet Crown Star Envoy Liuli at the summit spire next to unite all seven rays!',
        stageClearBeats: [
          beat('npc', '一眼识破算法小钩子，好锋利的眉心慧眼！', 'Saw right past the autoplay hook—razor-sharp clarity!'),
          beat('npc', '25 分钟心流加上 5 分钟望远伸展，专注力和视力双丰收！', '25+5 Pomodoro blocks guard focus and eyes together!'),
          beat('npc', '「眉心反多巴胺专注结界」已成，去顶轮会师吧！', 'Take the Anti-Dopamine Flow Shield!')
        ],
        cooldownBeats: [
          beat('npc', '望一望天边彩虹尖塔让眼睛远眺放松，几分钟后再来！', 'Gaze out at the distant rainbow horizon to rest your eyes, then return!')
        ],
        completedBeats: [
          beat('npc', '没有幻象能蒙蔽一双练过心流的眼睛，{hero}。', 'No illusion fools a mind forged in deep flow, {hero}.')
        ]
      }),
      npc_rc_crown: standardNpc({
        portrait: 'npcs/rainbow-crystal-world/npc_rc_crown.png',
        name: '顶轮引路星使 · 琉璃',
        nameEn: 'Crown Star Envoy · Liuli',
        role: '七轮贯通引路人',
        roleEn: 'Crown Chakra Envoy',
        themeColor: '#9333ea',
        accentColor: '#f5d0fe',
        hairColor: '#f3e8ff',
        outfitColor: '#7e22ce',
        emoji: '🌈',
        visualDesc: '紫白圣晶辉光星界少女引路人，环绕六棱水晶微粒',
        visualDescEn: 'Radiant violet-white astral guide ringed by floating hexagonal crystal prisms',
        introBeats: [
          beat('npc', '七色光柱终于要在头顶汇成一束澄澈白光了，{hero}！从扎根地面到看清幻象，每一步都是你自己踏实走完的。', 'All seven hues unite above your brow into pure white light, {hero}! From Root grounding to Third-Eye clarity, you walked every step yourself.'),
          beat('hero', '如果打过时空隧道前的「千面棱镜幻魔」，我们就要上九霄天庭了吗？', 'Once we clear the Prism Illusion Weaver ahead, do we ascend to the Celestial Palace?'),
          beat('npc', '是的！不过越靠近云端，越别忘了自己为什么出发。来接下七轮合一的最后试炼吧！', 'Yes! Yet the higher you rise above the clouds, remember why you left Wind Valley. Ready for the Crown synthesis?')
        ],
        notReadyBeats: [
          beat('hero', '七彩虹桥太亮了，我想先收集水晶顺便在市场逛逛强化好装备再去见幻魔！', 'The rainbow spires shine bright—let me trade crystals and refine my gear before facing the Prism Weaver!'),
          beat('npc', '理智的准备最值得赞叹！水晶矿商那儿常备星辰晶石，准备万全再来也不迟！', 'Wise preparation! Check the Crystal Lapidary and gear forge—come back fully ready!')
        ],
        loreBeats: [
          beat('npc', '六棱晶柱用最小周长围出最大稳定空间，恰如七大精神力量互相撑住你完整的少年人格。', 'Hexagonal crystal geometry balances strength and efficiency—just like your seven faculties!')
        ],
        guideText: '集齐 4 线索后前往时空门挑战「千面棱镜幻魔」，即可踏上直通九霄天庭的七彩虹阶！',
        guideTextEn: 'With 4 clues, clear the Prism Illusion Weaver before the Time Portal to walk the rainbow bridge to Heaven!',
        stageClearBeats: [
          beat('npc', '正六边形几何稳固之美尽在掌握！', 'Hexagonal crystal symmetry mastered!'),
          beat('npc', '七境之力缺一不可，各自独立又互相支撑！', 'All seven powers reinforce one another into serene clarity!'),
          beat('npc', '「六棱晶柱七轮合一印」授予 {hero}！去踏破千面幻象、登上九霄吧！', 'Take the Sevenfold Crown Seal! Shatter illusions and ascend!')
        ],
        cooldownBeats: [
          beat('npc', '在虹光露台上静赏一会海面反光，准备完毕再来合印！', 'Watch the turquoise reflection from the crystal terrace before our final seal!')
        ],
        completedBeats: [
          beat('npc', '七彩虹桥为你亮起啦，{hero}！九霄天庭就在云海尽头！', 'The rainbow bridge shines bright for you, {hero}—Celestial Palace awaits!')
        ]
      })
    },

    'celestial-palace': {
      npc_cel_envoy: standardNpc({
        portrait: 'npcs/celestial-palace/npc_cel_envoy.png',
        name: '云阙接引仙官',
        nameEn: 'Celestial Gate Envoy',
        role: '南天门值守',
        roleEn: 'Gate Steward',
        themeColor: '#3b6fa8',
        accentColor: '#ffd875',
        hairColor: '#1e293b',
        outfitColor: '#f8fafc',
        emoji: '☁️',
        visualDesc: '白袍金纹配北斗玉冠的温雅仙官，手持星象玉笏',
        visualDescEn: 'Refined celestial steward in white-and-gold robes holding an astral jade tablet',
        introBeats: [
          beat('npc', '南天门白玉阶已为你扫净尘霜——远道而来的少年 {hero}，恭喜你穿过七彩虹桥抵达九霄天宫！', 'Jade steps swept clean beneath the Southern Gate—welcome to the Celestial Palace, {hero}!'),
          beat('hero', '哇……这里的云海像踩在棉花上一样，站在这里连下面赛博城市的雾霾都看得一清二楚！', 'Whoa... Clouds drift like soft cotton, and from up here I can see Earth wrapped in neon haze!'),
          beat('npc', '北斗七星随四季旋转不移，正如清醒之人胸中自有方向。先通过接引星象问答，去见见炼丹仙童与守阁天将吧？', 'The Big Dipper pivots cleanly around the pole star, just as a clear mind keeps its north. Ready for the star decree trial?')
        ],
        notReadyBeats: [
          beat('hero', '南天门好气派，我想先沿白玉栏杆转转、俯瞰会儿下面的蓝地球！', 'The jade terraces look breathtaking—let me walk the balustrades and gaze down at Earth first!'),
          beat('npc', '请便！站在云海边看看那颗蓝色小行星，往往比任何说教都更能让人明白自己守护的是什么。', 'Please do! Gazing down at that blue planet teaches more than a thousand lectures.')
        ],
        loreBeats: [
          beat('npc', '集齐南天门、瑶池、藏宝阁与玉台共四道密令，上清殿前的「穹霄神使」才会现身为你加冕授印！', 'Unite all 4 Celestial decrees across the terraces to summon the Celestial Gate Guardian before Shangqing Hall!')
        ],
        guideText: '去瑶池拜访炼丹仙童青露、藏宝阁天将与玉台禅修仙师澄心！',
        guideTextEn: 'Visit Alchemy Acolyte Qinglu, Vault Archangel, and Jade Terrace Meditator Chengxin!',
        stageClearBeats: [
          beat('npc', '斗柄指东天下皆春——天文历法熟稔于心！', 'Dipper handle pointing east means spring—clean astronomy!'),
          beat('npc', '星象导航靠观察真实夜空，而非死盯屏幕上闪烁的箭头！', 'Real navigators read the night sky itself!'),
          beat('npc', '收下「南天门星象秘令」，愿北斗永远照亮你回家的路！', 'Take the Southern Gate Star Decree!')
        ],
        cooldownBeats: [
          beat('npc', '去玉台边采几朵云海仙莲，稍息片刻再续星象问答。', 'Gather Cloud Sea Lotuses across the jade terraces before Stage 2!')
        ],
        completedBeats: [
          beat('npc', '北斗清光已映入你眼底，{hero}！', 'North-star clarity shines in your eyes, {hero}!')
        ]
      }),
      npc_cel_alchemy: standardNpc({
        portrait: 'npcs/celestial-palace/npc_cel_alchemy.png',
        name: '炼丹仙童 · 青露',
        nameEn: 'Alchemy Acolyte · Qinglu',
        role: '瑶池采药师',
        roleEn: 'Elixir Acolyte',
        themeColor: '#0d9488',
        accentColor: '#99f6e4',
        hairColor: '#134e4a',
        outfitColor: '#0f766e',
        emoji: '🪷',
        visualDesc: '青衣双髻伶俐仙童，怀抱白玉净瓶与云海仙莲',
        visualDescEn: 'Lively cyan-robed acolyte holding a white jade vial and blooming Cloud Sea Lotus',
        introBeats: [
          beat('npc', '嘻嘻，{hero} 你嗅嗅——风谷疗伤草清苦、桃花灵露香甜、火星炎晶花发烫，到了这九霄瑶池呀，这朵「云海仙莲」却带着刚下过雨的晴朗气味！', 'Hehe, take a sniff, {hero}—Wind Valley herbs smell crisp, Mars blooms feel warm, and here Cloud Sea Lotuses smell like sunlit sky right after rain!'),
          beat('hero', '一朵花就能同时回血又回灵，那迎战最后三巨头之前得多多采摘备齐！', 'One lotus restores both HP and MP—I’d better stock plenty before facing the final trio!'),
          beat('npc', '那当然！不过炼丹和学科学一样讲究物态变化与浓度比例，来帮我瞧瞧丹炉火候？', 'You bet! Alchemy and chemistry share phase changes and ratios—ready to tend the furnace?')
        ],
        notReadyBeats: [
          beat('hero', '瑶池水雾凉凉的好舒服，我先去白玉桥那儿采两朵仙莲再回来！', 'The jade mist feels refreshing—let me pick a couple Cloud Lotuses on the floating terraces first!'),
          beat('npc', '去吧去吧！每朵莲花采了记得过会儿还会重新绽放呢，不急不急！', 'Go ahead! Lotuses bloom right back—take your sweet time!')
        ],
        loreBeats: [
          beat('npc', '记住这组数字：云海仙莲一朵回 65 气血与 45 灵力，配好玄微子的箱式呼吸，打起硬仗来稳稳的！', '65 HP and 45 MP per lotus—paired with Box Breathing, you’ll stand rock-solid in tough battles!')
        ],
        guideText: '在白玉浮台之间按 F 采满云海仙莲，再去藏宝阁拜会守阁天将！',
        guideTextEn: 'Gather Cloud Sea Lotuses across floating jade platforms, then visit the Vault Archangel!',
        stageClearBeats: [
          beat('npc', '升华凝华、汽化液化门儿清，小炼丹师出师啦！', 'Phase changes mastered like a seasoned alchemist!'),
          beat('npc', '溶液浓度心算一秒搞定！', 'Solution concentration nailed cleanly!'),
          beat('npc', '收下「瑶池云莲药性录」，愿药香一路护你平安！', 'Take the Cloud Lotus Elixir Note!')
        ],
        cooldownBeats: [
          beat('npc', '去白玉浮台间摘几朵仙莲让炉火沉淀一会儿再来！', 'Pick a few lotuses across the terraces while the elixir simmers!')
        ],
        completedBeats: [
          beat('npc', '百草药房一路走到九霄瑶池，{hero} 现在绝对算半个宗师啦！', 'From Wind Valley herbs to Celestial lotuses—you’re half a master already, {hero}!')
        ]
      }),
      npc_cel_vault: standardNpc({
        portrait: 'npcs/celestial-palace/npc_cel_vault.png',
        name: '藏宝阁守阁天将',
        nameEn: 'Vault Archangel',
        role: '天族神装监守',
        roleEn: 'Relic Warden',
        themeColor: '#b45309',
        accentColor: '#fde047',
        hairColor: '#374151',
        outfitColor: '#9a3412',
        emoji: '🛡️',
        visualDesc: '银甲鎏金披风威严天将，神色刚正而不失慈悲',
        visualDescEn: 'Noble silver-and-gold armored archangel standing guard before the Celestial Treasury',
        introBeats: [
          beat('npc', '止步——哦，原来是穿行十一界的年轻行者 {hero}！我在此看守「天族 · 穹霄圣卫」六件圣器已有千年。', 'Halt—ah, young traveler {hero} of eleven realms! I have guarded the 6-piece Astral Warden relics for a thousand years.'),
          beat('hero', '好多铠甲和神剑都是为了称王称霸，天庭的圣卫套装也是吗？', 'Many legends forge armor for conquest—what are these Celestial relics forged for?'),
          beat('npc', '错！凡是用神装去欺压弱者、把他人关进铁壳的，再闪亮也是废铁；唯有为了护住人间清醒与尊严而披挂上阵，圣器才会共鸣发光！来接受校验？', 'Never conquest! Armor used to lock others in fear is scrap iron; relics only shine when worn to protect human dignity! Ready for inspection?')
        ],
        notReadyBeats: [
          beat('hero', '我想先去云霄仙商看看装备、顺便检查一下我的 6 个装备槽炼化得怎么样了！', 'Let me check my 6 gear slots and visit the Celestial Purveyor first!'),
          beat('npc', '将士出征前先擦亮甲胄，正是大将作派！去整理妥当再来！', 'Polishing armor before marching is a true warden’s habit—return ready!')
        ],
        loreBeats: [
          beat('npc', '天宫神装 2/4/6 件共鸣能大幅拔高护甲与灵力；去装备页检查好套装搭配，回头还要拿它迎战末日地堡的三巨头呢！', 'The 2/4/6-piece Astral Warden set boosts defense and MP—vital when facing the Bunkered Oligarch Trio back in Tolito!')
        ],
        guideText: '最后去玉台拜见澄心禅修仙师，完成内心最后的抉择与沉淀！',
        guideTextEn: 'Seek Jade Terrace Meditator Chengxin next for your final contemplative trial!',
        stageClearBeats: [
          beat('npc', '武器、上衣、下装、战靴、飞行翼、饰品六槽了然于胸！', 'All six gear slots mastered cleanly!'),
          beat('npc', '力量从不是用来筑高墙，而是用来推倒恐惧与隔阂！', 'Strength exists to break walls of fear, never build them!'),
          beat('npc', '拿好「穹霄圣卫六件套传闻」，去玉台见澄心仙师吧！', 'Take the Astral Warden Lore—go meet Chengxin on the Jade Terrace!')
        ],
        cooldownBeats: [
          beat('npc', '去天街整备一番、顺便采几朵云海仙莲再来复核！', 'Prepare your pack and pick Cloud Lotuses before returning!')
        ],
        completedBeats: [
          beat('npc', '记住这身圣卫甲胄真正的重量——它轻如羽毛，却重在守望！', 'Carry the true spirit of a guardian, {hero}!')
        ]
      }),
      npc_cel_meditator: standardNpc({
        portrait: 'npcs/celestial-palace/npc_cel_meditator.png',
        name: '玉台禅修仙师 · 澄心',
        nameEn: 'Jade Terrace Meditator · Chengxin',
        role: '九霄静观导师 · 人间归途抉择',
        roleEn: 'Celestial Mindfulness Mentor',
        themeColor: '#6366f1',
        accentColor: '#fde68a',
        hairColor: '#334155',
        outfitColor: '#e2e8f0',
        emoji: '🪔',
        visualDesc: '素白莲纹禅衣宁静仙师，双掌捧着暖金色人间心灯',
        visualDescEn: 'Serene meditator in lotus-white robes cradling a warm golden heart-lantern over the clouds',
        introBeats: [
          beat('npc', '请坐玉台，{hero}。低头穿过这片云海看看下面那颗蔚蓝星球吧……', 'Sit upon the jade terrace, {hero}. Look down through the clouds at that small blue planet below...'),
          beat('npc', '留在九霄天宫，没有作业、没有考试、没有冷冰冰的三巨头，你永远不会犯错也不会受委屈；回到下面，却要面对末日地堡里的硬仗。你心里怎么选？', 'Stay here in paradise and you’ll never miss a question, face a bully, or confront the three cyber oligarchs. Descend, and real battles wait. What does your heart choose?'),
          beat('hero', '可是阿夏姐、巴鲁大叔、零七和小葵都在下面等我呀！科技本身不是坏人，大家只是弄丢了心里的锚……我要捧着这盏心灯回去！', 'Asha, Uncle Pazu, Zero-7, and Xiao Kui are waiting down there! Technology isn’t evil—people just lost their inner anchor. I want to carry this heart-lantern back down!')
        ],
        notReadyBeats: [
          beat('hero', '说实话……天宫太舒服、云海太美了，我心里稍微有点舍不得走，再让我坐云朵上看一会儿好不好？', 'Honestly... paradise feels so peaceful and warm that part of me hesitates to leave. Could I sit on the clouds and watch Earth a little longer?'),
          beat('npc', '能坦诚说出“舍不得”，恰恰证明你是活生生的血肉少年，而不是没有七情六欲的冰冷机器呀！', 'Admitting you’re tempted to stay proves you’re a living human heart—not a cold machine!'),
          beat('npc', '安心在玉台上多坐片刻吧。什么时候想念风谷清晨的面包香和小葵的笑声了，这盏心灯随时为你点亮。', 'Rest on the terrace as long as you wish. Whenever you miss Wind Valley bread and Xiao Kui’s laugh, this lantern is waiting for you.')
        ],
        loreBeats: [
          beat('npc', '击败上清殿前的「穹霄神使」并不意味故事结束——重返「东方赛博世界」后，你就能正式挑战末日地堡三巨头，并与中央 AI「曙光 Aurora」展开决定人类未来的终极对话！', 'Clearing the Celestial Gate Guardian unlocks the grand finale back in Oriental Cyberpunk—the Bunkered Trio showdown and your soul dialogue with Aurora!')
        ],
        guideText: '集齐 4 线索挑战「穹霄神使」，随后从世界地图重返「东方赛博世界」，以青年精神导师之姿唤醒全城！',
        guideTextEn: 'Clear the Celestial Gate Guardian with 4 clues, then return to Oriental Cyberpunk for the Grand Finale!',
        stageClearBeats: [
          beat('npc', '呼气比吸气更长，心绪自然沉入海底深处。', 'Exhaling longer than inhaling anchors the mind like deep ocean water.'),
          beat('npc', '任它噪音漫天，我不随它起舞——这便是最强的抗扰定力！', 'Noise swells around you, yet your lamp stays steady—unshakeable stillness!'),
          beat('npc', '「玉台澄明心灯印」亮起啦！捧起这盏心灯去见穹霄神使，然后像流星一样飞回人间吧！', 'The Mind-Lamp Seal is lit! Meet the Celestial Guardian, then streak homeward like a warm golden comet!')
        ],
        cooldownBeats: [
          beat('npc', '闭目跟着 4-7-8 呼吸节奏静坐两分钟，或去采几朵仙莲再回来！', 'Rest in calm 4-7-8 breathing or gather Cloud Lotuses before our final vow.')
        ],
        completedBeats: [
          beat('npc', '去吧，小小的灯火使者 {hero}！把风之河谷、桃花与星空的温度全部带回 2076！', 'Go shine, young lamp-bearer {hero}! Carry every realm’s warmth back to 2076!')
        ]
      })
    }
  };

  for (const [worldId, npcs] of Object.entries(global.GHIBLI_RPG?.VoyageTrials || {})) {
    ENABLED_WORLDS.add(worldId);
    WORLDS[worldId] = Object.fromEntries(npcs.map(npc => [npc.id, standardNpc(npc.dialogue)]));
  }

  function resolveAssetUrl(relPath) {
    if (!relPath) return [];
    const clean = String(relPath).replace(/^\/+/, '');
    const baseNoExt = clean.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    const slashIdx = clean.lastIndexOf('/');
    const dir = slashIdx >= 0 ? clean.slice(0, slashIdx + 1) : '';
    const file = slashIdx >= 0 ? clean.slice(slashIdx + 1) : clean;
    const capFile = file ? (file.charAt(0).toUpperCase() + file.slice(1)) : file;
    const urls = [
      `assets/${clean}`,
      ...(capFile !== file ? [`assets/${dir}${capFile}`] : []),
      clean,
      `asset/${clean}`,
      `assets/${baseNoExt}.jpg`,
      `assets/${baseNoExt}.webp`,
      `${baseNoExt}.jpg`
    ];
    return [...new Set(urls)];
  }

  function makeFallbackPortraitSvg(spec) {
    const bg1 = spec.themeColor || '#3b82f6';
    const acc = spec.accentColor || '#ffd875';
    const creature = CAVERN_PORTRAITS[spec.id];
    if (creature) {
      return `
        <svg class="npcm-fallback-svg" viewBox="0 0 220 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${spec.name} · ${spec.nameEn}">
          <defs><radialGradient id="cavern-light">
            <stop stop-color="${acc}" stop-opacity=".9"/><stop offset="1" stop-color="${bg1}" stop-opacity="0"/>
          </radialGradient></defs>
          <ellipse cx="110" cy="135" rx="110" ry="124" fill="url(#cavern-light)"/>
          <g stroke="${acc}" fill="${bg1}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
            ${creature}
            <path d="M36 70v18m-8-9h16M172 46v14m-7-7h14m13 141v12m-6-6h12" />
          </g>
        </svg>`;
    }
    const hair = spec.hairColor || '#3b2f2f';
    const outfit = spec.outfitColor || bg1;
    const emoji = spec.emoji || '✨';
    const initial = String(spec.nameEn || spec.name || '?').replace(/[^A-Za-z\u4e00-\u9fa5]/g, '').slice(0, 1) || '★';
    return `
      <svg class="npcm-fallback-svg" viewBox="0 0 220 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="npcm-bg-${spec.id || 'x'}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#131c2e" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="${bg1}" stop-opacity="0.58"/>
          </linearGradient>
          <radialGradient id="npcm-halo-${spec.id || 'x'}" cx="50%" cy="38%" r="48%">
            <stop offset="0%" stop-color="${acc}" stop-opacity="0.46"/>
            <stop offset="100%" stop-color="${acc}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="220" height="260" fill="url(#npcm-bg-${spec.id || 'x'})"/>
        <circle cx="110" cy="102" r="82" fill="url(#npcm-halo-${spec.id || 'x'})"/>
        <path d="M46 260 C50 194, 74 168, 110 168 C146 168, 170 194, 174 260 Z" fill="${outfit}" stroke="${acc}" stroke-opacity="0.45" stroke-width="2"/>
        <path d="M90 170 L110 194 L130 170 Z" fill="${acc}" fill-opacity="0.86"/>
        <circle cx="110" cy="102" r="45" fill="${hair}"/>
        <circle cx="110" cy="108" r="37" fill="#ffe0c4"/>
        <path d="M72 100 C76 70, 144 70, 148 100 C132 86, 90 86, 72 100 Z" fill="${hair}"/>
        <circle cx="96" cy="109" r="4.2" fill="#2b2118"/>
        <circle cx="124" cy="109" r="4.2" fill="#2b2118"/>
        <circle cx="97.3" cy="107.5" r="1.4" fill="#ffffff"/>
        <circle cx="125.3" cy="107.5" r="1.4" fill="#ffffff"/>
        <path d="M101 123 Q110 131 119 123" fill="none" stroke="#b96352" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="87" cy="117" r="5" fill="#fda4af" fill-opacity="0.45"/>
        <circle cx="133" cy="117" r="5" fill="#fda4af" fill-opacity="0.45"/>
        <rect x="156" y="14" width="48" height="30" rx="12" fill="rgba(12,18,32,0.65)" stroke="${acc}" stroke-opacity="0.6"/>
        <text x="180" y="35" text-anchor="middle" font-size="17">${emoji}</text>
        <text x="20" y="35" font-size="17" font-weight="800" fill="${acc}" fill-opacity="0.78">${initial}</text>
      </svg>
    `;
  }

  const CAVERN_PORTRAITS = {
    npc_lava_glim: `
      <path d="M75 146Q10 92 42 180L86 165M145 146Q210 92 178 180L134 165" fill-opacity=".6"/>
      <path d="M110 226L69 164L110 131L151 164Z"/>
      <circle cx="110" cy="120" r="50"/>
      <path d="M68 90L62 46L89 65L110 18L131 65L158 46L152 90L110 103Z" fill="currentColor" fill-opacity=".5"/>
      <path d="M110 46L100 75L110 87L120 75Z" fill="#fff"/>
      <path d="M91 119v7m38-7v7m-27 10q8 9 16 0" stroke-width="5"/>`,
    npc_lava_slowhill: `
      <circle cx="88" cy="140" r="64"/>
      <path d="M151 139C144 84 52 70 45 138S139 190 125 137S59 119 78 148Q92 163 99 144" fill="none" stroke-width="6"/>
      <path d="M15 197Q26 211 152 207Q198 204 190 126Q184 96 151 112Q139 118 140 151Q142 189 15 197Z"/>
      <path d="M154 115L145 79M178 109L188 80"/>
      <circle cx="145" cy="77" r="8"/><circle cx="188" cy="77" r="8"/>
      <path d="M159 132q8 8 16 0" fill="none"/>`,
    npc_lava_redtail: `
      <path d="M96 128C22 126 23 247 154 207Q223 184 193 87Q198 179 132 172L123 129Z"/>
      <path d="M114 124L154 159M93 170L62 198M156 171L174 194M177 147L195 160" stroke-width="8"/>
      <path d="M193 91Q166 72 191 36Q214 71 193 91Z" fill="#ffc052"/>
      <ellipse cx="85" cy="112" rx="57" ry="40"/>
      <path d="M52 108v6m46-6v6m-36 12q12 9 24 0" stroke-width="6"/>`,
    npc_lava_bluewing: `
      <path d="M110 135Q62 68 12 85Q27 120 12 173Q35 147 47 187Q64 168 110 201Q156 168 173 187Q185 147 208 173Q193 120 208 85Q158 68 110 135Z"/>
      <path d="M12 85Q50 113 47 187M208 85Q170 113 173 187" fill="none"/>
      <ellipse cx="110" cy="166" rx="28" ry="49"/>
      <path d="M70 116L63 57L98 90H122L157 57L150 116Q145 170 110 168Q75 170 70 116Z"/>
      <path d="M91 117v7m38-7v7m-27 10q8 9 16 0" stroke-width="5"/>`
  };

  function renderPortraitHtml(spec, extraClass) {
    if (!spec) return '';
    const candidates = resolveAssetUrl(spec.portrait);
    const firstSrc = candidates[0] || '';
    const fallbackChain = candidates.slice(1).join('|');
    const safeDesc = String(spec.nameEn || spec.name || '').replace(/"/g, '&quot;');
    const focus = spec.portraitFocus || '50% 20%';
    return `
      <div class="npcm-portrait-slot ${extraClass || 'speaking'}" data-portrait-id="${spec.id || ''}">
        <div class="npcm-portrait-frame" style="--npcm-theme:${spec.themeColor || '#3b82f6'};--npcm-accent:${spec.accentColor || '#ffd875'};--npcm-focus:${focus};">
          ${firstSrc ? `<img class="npcm-portrait-img" src="${firstSrc}" data-fallbacks="${fallbackChain}" alt="${safeDesc}" />` : ''}
          <div class="npcm-portrait-fallback" style="${firstSrc ? 'display:none;' : ''}">${makeFallbackPortraitSvg(spec)}</div>
        </div>
      </div>
    `;
  }

  function bindPortraitFallbacks(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('img.npcm-portrait-img').forEach((img) => {
      const showFallback = () => {
        img.style.display = 'none';
        const fb = img.parentElement && img.parentElement.querySelector('.npcm-portrait-fallback');
        if (fb) fb.style.display = 'flex';
      };
      img.addEventListener('error', () => {
        const list = (img.dataset.fallbacks || '').split('|').filter(Boolean);
        if (list.length > 0) {
          const next = list.shift();
          img.dataset.fallbacks = list.join('|');
          img.src = next;
        } else {
          showFallback();
        }
      });
      img.addEventListener('load', () => {
        img.style.display = 'block';
        const fb = img.parentElement && img.parentElement.querySelector('.npcm-portrait-fallback');
        if (fb) fb.style.display = 'none';
      });
    });
  }

  function readSessionMap(key) {
    try {
      const raw = global.sessionStorage && global.sessionStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeSessionMap(key, map) {
    try {
      if (global.sessionStorage) global.sessionStorage.setItem(key, JSON.stringify(map || {}));
    } catch (_) {}
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('npcm-styles')) return;
    const style = document.createElement('style');
    style.id = 'npcm-styles';
    style.textContent = `
      .npcm-modal-bg {
        position: fixed;
        inset: 0;
        z-index: 145;
        display: none;
        align-items: flex-end;
        justify-content: center;
        padding: 12px 16px 20px;
        background: linear-gradient(to top, rgba(4, 8, 18, 0.34) 0%, rgba(4, 8, 18, 0.06) 44%, transparent 100%);
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      .npcm-modal-bg.active { display: flex; }
      .npcm-stage {
        position: relative;
        width: min(1060px, 92vw);
        display: flex;
        flex-direction: column;
        gap: 0;
        animation: npcmPopIn 0.22s ease-out;
      }
      @keyframes npcmPopIn {
        from { opacity: 0; transform: translateY(14px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .npcm-portrait-row {
        display: flex;
        justify-content: flex-start;
        align-items: flex-end;
        padding-left: 22px;
        margin-bottom: 6px;
        pointer-events: none;
      }
      .npcm-portrait-slot {
        width: clamp(164px, 18vw, 204px);
        height: clamp(196px, 25vh, 238px);
        display: flex;
        align-items: flex-end;
        justify-content: center;
        transition: transform 0.22s ease, filter 0.22s ease;
      }
      .npcm-stage.compact .npcm-portrait-slot {
        width: clamp(144px, 15vw, 180px);
        height: clamp(154px, 21vh, 206px);
      }
      .npcm-stage.minigame-mode .npcm-portrait-slot {
        width: clamp(92px, 10vw, 120px);
        height: clamp(104px, 13vh, 134px);
      }
      .npcm-stage.minigame-mode .npcm-dialog-box {
        max-height: 76vh;
        padding: 20px 18px 14px;
      }
      .npcm-portrait-slot.speaking {
        transform: translateY(-2px);
      }
      .npcm-portrait-frame {
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: 18px 18px 10px 10px;
        overflow: hidden;
        background: rgba(12, 18, 30, 0.72);
        border: 1.5px solid rgba(255, 255, 255, 0.28);
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(255, 220, 140, 0.22) inset;
      }
      .npcm-portrait-frame::after {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(to top, rgba(10, 15, 26, 0.56) 0%, rgba(10, 15, 26, 0.08) 28%, transparent 55%);
      }
      .npcm-portrait-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: var(--npcm-focus, 50% 20%);
        display: block;
      }
      .npcm-portrait-fallback {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: stretch;
        justify-content: stretch;
      }
      .npcm-fallback-svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .npcm-dialog-box {
        position: relative;
        z-index: 4;
        border-radius: 14px;
        background: linear-gradient(180deg, rgba(18, 25, 38, 0.72) 0%, rgba(10, 15, 26, 0.84) 100%);
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.20);
        border-top-color: rgba(255, 255, 255, 0.34);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(18px) saturate(1.25);
        -webkit-backdrop-filter: blur(18px) saturate(1.25);
        padding: 24px 24px 16px;
        min-height: 138px;
        max-height: 58vh;
        overflow-y: auto;
      }
      .npcm-nameplate {
        position: absolute;
        top: -16px;
        left: 22px;
        z-index: 6;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        min-width: 158px;
        max-width: calc(100% - 180px);
        padding: 5px 20px;
        border-radius: 999px;
        background: rgba(246, 249, 255, 0.94);
        color: #0f172a;
        border: 1px solid rgba(255, 255, 255, 0.92);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.38);
        font-size: 14.5px;
        font-weight: 800;
        letter-spacing: 0.2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .npcm-nameplate.hero {
        background: linear-gradient(135deg, #ecfdf5, #d1fae5);
        color: #064e3b;
        border-color: rgba(167, 243, 208, 0.92);
      }
      .npcm-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 6px;
        min-height: 24px;
      }
      .npcm-speaker-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      .npcm-role-pill {
        font-size: 12px;
        font-weight: 700;
        color: rgba(226, 232, 240, 0.78);
      }
      .npcm-top-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-left: auto;
      }
      .npcm-mini-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.09);
        color: #f1f5f9;
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .npcm-mini-btn:hover {
        background: rgba(255, 255, 255, 0.18);
        border-color: rgba(255, 224, 140, 0.52);
      }
      .npcm-close-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(255, 255, 255, 0.12);
        color: #f8fafc;
        width: 28px;
        height: 28px;
        border-radius: 9px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .npcm-close-btn:hover {
        background: rgba(239, 68, 68, 0.38);
        border-color: rgba(252, 165, 165, 0.6);
      }
      .npcm-stepper {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .npcm-step-pill {
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 700;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: rgba(226, 232, 240, 0.72);
      }
      .npcm-step-pill.done {
        background: rgba(16, 185, 129, 0.22);
        border-color: rgba(110, 231, 183, 0.42);
        color: #a7f3d0;
      }
      .npcm-step-pill.current {
        background: rgba(245, 158, 11, 0.28);
        border-color: rgba(253, 224, 71, 0.55);
        color: #fef08a;
      }
      .npcm-speech-area {
        min-height: 54px;
        padding: 6px 4px 4px;
        border-radius: 10px;
        background: transparent;
        border: none;
        font-size: 16px;
        line-height: 1.72;
        font-weight: 500;
        color: rgba(248, 250, 252, 0.96);
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
        cursor: pointer;
      }
      .npcm-beat-foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-top: 8px;
      }
      .npcm-beat-hint {
        font-size: 11.5px;
        color: rgba(203, 213, 225, 0.72);
        font-weight: 600;
      }
      .npcm-choices-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-top: 10px;
      }
      .npcm-choice-btn {
        appearance: none;
        text-align: left;
        padding: 10px 13px;
        border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.08);
        color: #f1f5f9;
        font-size: 13px;
        font-weight: 700;
        line-height: 1.4;
        cursor: pointer;
        transition: transform 0.14s ease, background 0.14s ease, border-color 0.14s ease;
      }
      .npcm-choice-btn:hover {
        background: rgba(255, 255, 255, 0.16);
        border-color: rgba(255, 224, 140, 0.55);
        transform: translateY(-1px);
      }
      .npcm-choice-btn.primary {
        grid-column: 1 / -1;
        background: linear-gradient(135deg, rgba(22, 163, 74, 0.88), rgba(5, 150, 105, 0.92));
        border-color: rgba(134, 239, 172, 0.55);
        color: #ffffff;
        font-size: 13.8px;
      }
      .npcm-choice-btn.primary:hover {
        background: linear-gradient(135deg, rgba(21, 128, 61, 0.96), rgba(4, 120, 87, 0.96));
      }
      .npcm-choice-btn.gentle {
        background: rgba(56, 189, 248, 0.14);
        border-color: rgba(125, 211, 252, 0.36);
        color: #e0f2fe;
      }
      .npcm-choice-btn.gentle:hover {
        background: rgba(56, 189, 248, 0.24);
      }
      .npcm-action-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        border-radius: 10px;
        padding: 7px 15px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .npcm-action-btn:hover { background: rgba(255, 255, 255, 0.2); }
      .npcm-action-btn.primary {
        border: 1px solid rgba(110, 231, 183, 0.5);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.9), rgba(5, 150, 105, 0.95));
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);
      }
      .npcm-action-btn.primary:hover { filter: brightness(1.08); }
      .npcm-opt-btn {
        display: block;
        width: 100%;
        text-align: left;
        margin-top: 8px;
        padding: 10px 13px;
        border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.08);
        color: #f1f5f9;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .npcm-opt-btn:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.17);
        border-color: rgba(255, 224, 140, 0.52);
      }
      .npcm-opt-btn:disabled { opacity: 0.65; cursor: default; }
      .npcm-opt-btn.wrong {
        background: rgba(220, 38, 38, 0.24);
        border-color: rgba(248, 113, 113, 0.55);
        color: #fecaca;
      }
      .npcm-opt-btn.correct {
        background: rgba(22, 163, 74, 0.26);
        border-color: rgba(74, 222, 128, 0.6);
        color: #dcfce7;
      }
      .npcm-dialog-box .npc-next-guide-card {
        background: rgba(255, 255, 255, 0.08) !important;
        border: 1px solid rgba(253, 224, 71, 0.38) !important;
        color: #f1f5f9 !important;
      }
      .npcm-dialog-box .npc-next-guide-card > div:first-child {
        color: #fde68a !important;
      }
      .npcm-dialog-box .npc-next-guide-card div[style*="color:#2b6f4a"] {
        color: #86efac !important;
      }
      .npcm-habit-slot {
        margin-top: 10px;
      }
      .npcm-habit-slot .hw-card {
        background: rgba(255, 251, 240, 0.94) !important;
        color: #342617;
        border-radius: 12px;
        text-shadow: none;
      }
      .npcm-habit-slot .rpg-action-btn {
        appearance: none;
        padding: 7px 13px;
        border-radius: 10px;
        border: 1px solid rgba(132, 96, 50, 0.35);
        background: #fff8e6;
        color: #3c2a17;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .npcm-habit-slot .rpg-action-btn.primary {
        background: linear-gradient(135deg, #4b9c6e, #337953);
        color: #ffffff;
        border-color: transparent;
      }
      @media (max-width: 680px) {
        .npcm-portrait-row { padding-left: 12px; margin-bottom: 4px; }
        .npcm-portrait-slot { width: 126px; height: 152px; }
        .npcm-stage.compact .npcm-portrait-slot { width: 112px; height: 134px; }
        .npcm-choices-grid { grid-template-columns: 1fr; }
        .npcm-dialog-box { padding: 22px 14px 14px; max-height: 62vh; }
        .npcm-nameplate { left: 12px; min-width: 124px; font-size: 13px; padding: 4px 14px; }
      }
      .npcm-boss-unlock-bg {
        position: fixed;
        inset: 0;
        z-index: 280;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
        background: radial-gradient(circle at 50% 42%, rgba(20, 14, 46, 0.78), rgba(6, 10, 24, 0.88));
        backdrop-filter: blur(7px);
        -webkit-backdrop-filter: blur(7px);
      }
      .npcm-boss-unlock-bg.active { display: flex; }
      .npcm-boss-unlock-card {
        box-sizing: border-box;
        width: min(600px, 100%);
        max-width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 22px;
        padding: 22px 24px;
        background: linear-gradient(155deg, rgba(16, 22, 46, 0.97), rgba(10, 13, 30, 0.98));
        color: #f8fafc;
        border: 1.5px solid color-mix(in srgb, var(--bu-accent, #fde047) 68%, rgba(255, 255, 255, 0.3));
        box-shadow: 0 26px 74px rgba(0, 0, 0, 0.74), 0 0 42px color-mix(in srgb, var(--bu-theme, #3b82f6) 36%, transparent), inset 0 0 28px rgba(255, 255, 255, 0.05);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        animation: npcmPopIn 0.24s ease-out;
      }
      .npcm-boss-unlock-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 14px;
      }
      .npcm-boss-unlock-kicker {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        background: color-mix(in srgb, var(--bu-theme, #3b82f6) 28%, rgba(255, 255, 255, 0.08));
        border: 1px solid color-mix(in srgb, var(--bu-accent, #fde047) 52%, transparent);
        color: var(--bu-accent, #fde68a);
      }
      .npcm-boss-unlock-layout {
        display: flex;
        gap: 18px;
        align-items: stretch;
      }
      .npcm-boss-unlock-avatar {
        flex: 0 0 178px;
        width: 178px;
        height: 214px;
        border-radius: 16px;
        overflow: hidden;
        position: relative;
        background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--bu-theme, #3b82f6) 42%, transparent), rgba(8, 12, 28, 0.95));
        border: 2px solid color-mix(in srgb, var(--bu-accent, #fde047) 75%, transparent);
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55), 0 0 24px color-mix(in srgb, var(--bu-accent, #fde047) 26%, transparent);
      }
      .npcm-boss-unlock-avatar img.npcm-portrait-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 22%;
        display: block;
      }
      .npcm-boss-unlock-avatar .npcm-portrait-fallback {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .npcm-boss-unlock-lv {
        position: absolute;
        right: 8px;
        bottom: 8px;
        z-index: 2;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 800;
        background: rgba(8, 12, 26, 0.88);
        border: 1px solid color-mix(in srgb, var(--bu-accent, #fde047) 70%, transparent);
        color: var(--bu-accent, #fde68a);
      }
      .npcm-boss-unlock-body {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
      }
      .npcm-boss-unlock-title {
        font-size: 19px;
        font-weight: 800;
        color: #ffffff;
        line-height: 1.3;
      }
      .npcm-boss-unlock-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .npcm-boss-unlock-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #e2e8f0;
      }
      .npcm-boss-unlock-pill.done {
        background: rgba(16, 185, 129, 0.2);
        border-color: rgba(110, 231, 183, 0.45);
        color: #a7f3d0;
      }
      .npcm-boss-unlock-msg {
        padding: 13px 15px;
        border-radius: 14px;
        background: linear-gradient(135deg, color-mix(in srgb, var(--bu-theme, #3b82f6) 26%, rgba(15, 23, 42, 0.9)), rgba(15, 23, 42, 0.92));
        border: 1.5px solid color-mix(in srgb, var(--bu-accent, #fde047) 58%, transparent);
        color: #fffdf5;
        font-size: 15.5px;
        font-weight: 800;
        line-height: 1.62;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.26);
      }
      .npcm-boss-unlock-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: flex-end;
        margin-top: 4px;
      }
      @media (max-width: 600px) {
        .npcm-boss-unlock-bg { padding: 12px; }
        .npcm-boss-unlock-card { padding: 16px; }
        .npcm-boss-unlock-layout { flex-direction: column; align-items: center; }
        .npcm-boss-unlock-avatar { flex: 0 0 auto; width: 164px; height: 192px; }
        .npcm-boss-unlock-body { width: 100%; }
        .npcm-boss-unlock-actions { justify-content: center; }
      }
    `;
    document.head.appendChild(style);
  }

  function getActiveHero(Store) {
    const gender = Store && typeof Store.getPlayerGender === 'function'
      ? Store.getPlayerGender()
      : (Store && Store.getState ? Store.getState().playerGender : 'girl');
    return gender === 'boy' ? HEROES.fred : HEROES.emi;
  }

  function formatTemplate(str, hero, isEn) {
    const raw = String(str || '');
    const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    const genderOverride = hero && hero.id === 'fred' ? 'boy' : (hero && hero.id === 'emi' ? 'girl' : undefined);
    if (PS && typeof PS.formatHeroText === 'function') {
      return PS.formatHeroText(raw, isEn ? 'en' : 'zh', genderOverride);
    }
    const isBoy = genderOverride === 'boy';
    const fallbackName = isEn ? (hero && hero.nameEn ? hero.nameEn : (isBoy ? 'Fred' : 'Emi')) : (isBoy ? '弗雷德' : '艾米');
    return raw.replace(/\{hero\}/g, fallbackName);
  }

  function formatCountdown(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function getAllPngList() {
    const list = [];
    for (const h of Object.values(HEROES)) {
      list.push({ folder: h.portrait.split('/').slice(0, 2).join('/'), path: h.portrait, id: h.id, name: h.name, nameEn: h.nameEn });
    }
    for (const [worldId, npcsMap] of Object.entries(WORLDS)) {
      for (const [npcId, entry] of Object.entries(npcsMap)) {
        if (!entry || !entry.portrait) continue;
        if (list.some((x) => x.path === entry.portrait)) continue;
        list.push({ folder: `npcs/${worldId}`, path: entry.portrait, id: npcId, name: entry.name, nameEn: entry.nameEn });
      }
    }
    return list;
  }

  const BOSS_UNLOCK_META = {
    'ghibli-valley': {
      instanceId: 'boss_portal_warden',
      beastId: 'portal_warden',
      bossShortZh: '苍岚魔龙',
      bossShortEn: 'Zephyr Wyrm',
      worldZh: '风之河谷',
      worldEn: 'Valley of the Wind',
      locationZh: '红蓝风车之间',
      locationEn: 'Between the Red & Blue Windmills',
      portrait: 'bosses/boss_portal_warden.png',
      themeColor: '#3b5998',
      accentColor: '#c4b5fd',
      emoji: '🐉'
    },
    taohuagu: {
      instanceId: 'boss_sylvan_guardian',
      beastId: 'sylvan_guardian',
      bossShortZh: '翠影妖精王',
      bossShortEn: 'Sylvan Elder Guardian',
      worldZh: '十里桃花谷',
      worldEn: 'Peach Blossom Valley',
      locationZh: '西崖飞瀑红亭旁',
      locationEn: 'Beside the West Cliff Waterfall Pavilion',
      portrait: 'bosses/boss_sylvan_guardian.png',
      themeColor: '#2d8a68',
      accentColor: '#fda4af',
      emoji: '🌸'
    },
    'dragon-masters-world': {
      instanceId: 'boss_dragon_master',
      beastId: 'dragon_master_boss',
      bossShortZh: '苍穹古龙',
      bossShortEn: 'Grand Dragon Overlord',
      worldZh: '驯龙大师世界',
      worldEn: 'Dragon Masters World',
      locationZh: '城堡东侧橡树林',
      locationEn: 'East Castle Oak Grove',
      portrait: 'bosses/boss_dragon_master.png',
      themeColor: '#4338ca',
      accentColor: '#fcd34d',
      emoji: '🐲'
    },
    'van-gogh-world': {
      instanceId: 'boss_vangogh_spirit',
      beastId: 'vangogh_sunflower_spirit',
      bossShortZh: '星月画灵',
      bossShortEn: 'Starlight Muse',
      worldZh: '梵高星空小镇',
      worldEn: 'Van Gogh Starry Town',
      locationZh: '主商业街东端尽头',
      locationEn: 'East End of Main Market Street',
      portrait: 'bosses/boss_vangogh_spirit.png',
      themeColor: '#1e40af',
      accentColor: '#facc15',
      emoji: '🎨'
    },
    'qingming-shanghe-tu': {
      instanceId: 'boss_qingming_qilin',
      beastId: 'qingming_qilin_guardian',
      bossShortZh: '汴水青麟',
      bossShortEn: 'Azure Kirin',
      worldZh: '清明上河图',
      worldEn: 'Qingming Ink Scroll',
      locationZh: '汴京城外长街尽头',
      locationEn: 'Outer Gate Road End',
      portrait: 'bosses/boss_qingming_qilin.png',
      themeColor: '#0f766e',
      accentColor: '#fde68a',
      emoji: '🦌'
    },
    'egypt-giza-world': {
      instanceId: 'boss_egypt_guardian',
      beastId: 'egypt_spirit_guardian',
      bossShortZh: '黄金星碑守护者',
      bossShortEn: 'Astral Gate Guardian',
      worldZh: '埃及吉萨世界',
      worldEn: 'Giza Pyramids, Egypt',
      locationZh: '哈夫拉右侧、胡夫大金字塔后方',
      locationEn: 'Right of Khafre & Behind Great Khufu',
      portrait: 'bosses/boss_egypt_guardian.png',
      themeColor: '#b45309',
      accentColor: '#fde047',
      emoji: '🔺'
    },
    'mars-world': {
      instanceId: 'boss_pyro_overlord',
      beastId: 'pyro_overlord',
      bossShortZh: '地心炽焰魔君',
      bossShortEn: 'Abyssal Magma Overlord',
      worldZh: '火星红岩基地',
      worldEn: 'Mars Red Rock Base',
      locationZh: '火星大金字塔东南侧红岩谷地',
      locationEn: 'Southeast of the Mars Great Pyramid',
      portrait: 'bosses/boss_pyro_overlord.png',
      themeColor: '#b91c1c',
      accentColor: '#fb923c',
      emoji: '🔥'
    },
    'rainbow-crystal-world': {
      instanceId: 'boss_crystal_guardian',
      beastId: 'crystal_chakra_guardian',
      bossShortZh: '七彩晶灵',
      bossShortEn: 'Rainbow Crystal Spirit',
      worldZh: '七彩水晶世界',
      worldEn: 'Rainbow Crystal World',
      locationZh: '水晶圣殿右侧空地',
      locationEn: 'Right Courtyard of the Crystal Cathedral',
      portrait: 'bosses/boss_crystal_guardian.png',
      themeColor: '#7c3aed',
      accentColor: '#67e8f9',
      emoji: '💎'
    },
    'celestial-palace': {
      instanceId: 'boss_celestial_guardian',
      beastId: 'celestial_guardian',
      bossShortZh: '穹霄神使',
      bossShortEn: 'Celestial Gate Guardian',
      worldZh: '九霄天宫',
      worldEn: 'Celestial Palace',
      locationZh: '炼丹房仙丹炉西侧',
      locationEn: 'West of the Alchemy Pavilion Furnace',
      portrait: 'bosses/boss_celestial_guardian.png',
      themeColor: '#0369a1',
      accentColor: '#fef08a',
      emoji: '☁️'
    }
  };

  let activeSession = null;
  let activeBossUnlockState = null;
  let typeTimer = null;
  let cooldownTimer = null;
  let activeMiniGameHandle = null;

  function destroyMiniGame() {
    if (activeMiniGameHandle && typeof activeMiniGameHandle.destroy === 'function') {
      try { activeMiniGameHandle.destroy(); } catch (_) {}
    }
    activeMiniGameHandle = null;
  }

  function clearTimers() {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
    if (cooldownTimer) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
    }
  }

  function ensureRoot() {
    injectStyles();
    let bg = document.getElementById('npcm-modal-bg');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'npcm-modal-bg';
      bg.className = 'npcm-modal-bg wrpg-modal-bg';
      bg.innerHTML = `<div class="npcm-stage" id="npcm-stage"></div>`;
      document.body.appendChild(bg);
      bg.addEventListener('click', (e) => {
        if (e.target === bg) close();
      });
    }
    return { bg, stage: document.getElementById('npcm-stage') };
  }

  function ensureBossUnlockRoot() {
    injectStyles();
    let bg = document.getElementById('npcm-boss-unlock-bg');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'npcm-boss-unlock-bg';
      bg.className = 'npcm-boss-unlock-bg';
      bg.innerHTML = `<div class="npcm-boss-unlock-card" id="npcm-boss-unlock-card"></div>`;
      document.body.appendChild(bg);
      bg.addEventListener('click', (e) => {
        if (e.target === bg) closeBossUnlockModal();
      });
    }
    return { bg, card: document.getElementById('npcm-boss-unlock-card') };
  }

  function isDialogOpen() {
    const bg = document.getElementById('npcm-modal-bg');
    return Boolean(bg && bg.classList.contains('active'));
  }

  function isBossUnlockOpen() {
    const bg = document.getElementById('npcm-boss-unlock-bg');
    return Boolean(bg && bg.classList.contains('active'));
  }

  function isOpen() {
    return isDialogOpen() || isBossUnlockOpen();
  }

  function closeBossUnlockModal() {
    const bg = document.getElementById('npcm-boss-unlock-bg');
    if (bg) bg.classList.remove('active');
    activeBossUnlockState = null;
  }

  function isWorldBossPrereqsReady(targetMapId) {
    const key = String(targetMapId || '').trim();
    if (!key || key === 'oriental-cyberpunk-world' || !BOSS_UNLOCK_META[key]) return false;
    const RPG = global.GHIBLI_RPG || {};
    const Store = RPG.PlayerStore;
    if (!Store || typeof Store.getWorldPrereqStatus !== 'function') return false;
    return Boolean(Store.getWorldPrereqStatus(key).prereqsReady);
  }

  function formatBossUnlockNotice(meta, isEn) {
    if (!meta) return '';
    return isEn
      ? `The Time Portal at ${meta.locationEn} has appeared! Challenge ${meta.bossShortEn} to open the portal.`
      : `${meta.locationZh}时空隧道已显示，迎战${meta.bossShortZh}开启隧道。`;
  }

  function renderBossUnlockModal() {
    if (!activeBossUnlockState) return false;
    const { mapId, lang, launchBattle } = activeBossUnlockState;
    const meta = BOSS_UNLOCK_META[mapId];
    if (!meta) return false;

    const RPG = global.GHIBLI_RPG || {};
    const I18N = RPG.I18N;
    const DATA = RPG.DATA || {};
    const resolvedLang = lang || (I18N && I18N.getLang && I18N.getLang()) || 'zh';
    const isEn = String(resolvedLang).toLowerCase().startsWith('en');
    const bDef = (DATA.BEASTS && DATA.BEASTS[meta.beastId]) || null;
    const bossFullName = isEn
      ? ((bDef && bDef.nameEn) || meta.bossShortEn)
      : ((bDef && bDef.name) || meta.bossShortZh);
    const bossLevel = (bDef && bDef.level) || null;
    const worldTitle = isEn ? meta.worldEn : meta.worldZh;
    const locationText = isEn ? meta.locationEn : meta.locationZh;
    const bossShort = isEn ? meta.bossShortEn : meta.bossShortZh;
    const noticeText = formatBossUnlockNotice(meta, isEn);
    const readyBadge = mapId === 'rainbow-crystal-world'
      ? (isEn ? '✅ Clues, Mentors & 7 Chakras Ready' : '✅ 情报、导师试炼与七脉轮条件已全部集齐')
      : (isEn ? '✅ Clues & Mentor Trials Complete' : '✅ 情报与试炼条件已全部集齐');

    const { bg, card } = ensureBossUnlockRoot();
    card.style.setProperty('--bu-theme', meta.themeColor || '#3b82f6');
    card.style.setProperty('--bu-accent', meta.accentColor || '#fde047');

    const candidates = resolveAssetUrl(meta.portrait);
    const firstSrc = candidates[0] || '';
    const fallbackChain = candidates.slice(1).join('|');
    const safeAlt = String(bossFullName || bossShort || '').replace(/"/g, '&quot;');
    const fallbackSpec = {
      id: meta.instanceId,
      name: bossShort,
      nameEn: meta.bossShortEn,
      themeColor: meta.themeColor,
      accentColor: meta.accentColor,
      hairColor: meta.themeColor,
      outfitColor: meta.themeColor,
      emoji: meta.emoji
    };

    const effectiveLaunch = typeof launchBattle === 'function'
      ? launchBattle
      : (RPG.WorldRpgActive && typeof RPG.WorldRpgActive.launchBattle === 'function'
        ? RPG.WorldRpgActive.launchBattle
        : null);
    const portalPresetBtn = typeof document !== 'undefined'
      ? document.querySelector('#cam-portal, [data-cam="portal"], [data-preset="portal"]')
      : null;
    const canLocate = Boolean(
      (global.CrystalWorldApp && typeof global.CrystalWorldApp.focusTimePortal === 'function')
      || portalPresetBtn
    );

    card.innerHTML = `
      <div class="npcm-boss-unlock-head">
        <span class="npcm-boss-unlock-kicker">${meta.emoji || '👑'} ${isEn ? `Time Portal Revealed · ${worldTitle}` : `时空隧道显现 · ${worldTitle}`}</span>
        <button type="button" class="npcm-close-btn" id="npcm-bu-close" aria-label="Close">✕</button>
      </div>
      <div class="npcm-boss-unlock-layout">
        <div class="npcm-boss-unlock-avatar">
          ${firstSrc ? `<img class="npcm-portrait-img" src="${firstSrc}" data-fallbacks="${fallbackChain}" alt="${safeAlt}" />` : ''}
          <div class="npcm-portrait-fallback" style="${firstSrc ? 'display:none;' : ''}">${makeFallbackPortraitSvg(fallbackSpec)}</div>
          ${bossLevel ? `<span class="npcm-boss-unlock-lv">Lv.${bossLevel}</span>` : ''}
        </div>
        <div class="npcm-boss-unlock-body">
          <div>
            <div class="npcm-boss-unlock-title">${bossFullName}</div>
            <div class="npcm-boss-unlock-pills" style="margin-top:8px;">
              <span class="npcm-boss-unlock-pill done">${readyBadge}</span>
              <span class="npcm-boss-unlock-pill">📍 ${locationText}</span>
            </div>
            <div class="npcm-boss-unlock-msg" id="npcm-bu-message" style="margin-top:12px;">${noticeText}</div>
          </div>
          <div class="npcm-boss-unlock-actions">
            ${canLocate ? `<button type="button" class="npcm-action-btn" id="npcm-bu-locate">🔭 ${isEn ? 'View Portal' : '查看隧道位置'}</button>` : ''}
            <button type="button" class="npcm-action-btn" id="npcm-bu-dismiss">${isEn ? 'Got It' : '知道了'}</button>
            ${effectiveLaunch ? `<button type="button" class="npcm-action-btn primary" id="npcm-bu-fight">⚔️ ${isEn ? `Challenge ${bossShort}` : `立即迎战 ${bossShort}`}</button>` : ''}
          </div>
        </div>
      </div>
    `;

    bindPortraitFallbacks(card);
    bg.classList.add('active');

    card.querySelector('#npcm-bu-close')?.addEventListener('click', closeBossUnlockModal);
    card.querySelector('#npcm-bu-dismiss')?.addEventListener('click', closeBossUnlockModal);
    card.querySelector('#npcm-bu-locate')?.addEventListener('click', () => {
      closeBossUnlockModal();
      if (RPG.CrystalChakra && typeof RPG.CrystalChakra.isOpen === 'function' && RPG.CrystalChakra.isOpen()) {
        RPG.CrystalChakra.close({ keepCamera: true });
      }
      if (global.CrystalWorldApp && typeof global.CrystalWorldApp.focusTimePortal === 'function') {
        global.CrystalWorldApp.focusTimePortal();
      } else {
        document.querySelector('#cam-portal, [data-cam="portal"], [data-preset="portal"]')?.click();
      }
    });
    card.querySelector('#npcm-bu-fight')?.addEventListener('click', () => {
      closeBossUnlockModal();
      if (RPG.CrystalChakra && typeof RPG.CrystalChakra.isOpen === 'function' && RPG.CrystalChakra.isOpen()) {
        RPG.CrystalChakra.close({ keepCamera: true });
      }
      effectiveLaunch(meta.beastId, meta.instanceId, true);
    });
    return true;
  }

  function showBossUnlockModal(mapId, opts = {}) {
    const key = String(mapId || '').trim();
    if (!key || key === 'oriental-cyberpunk-world' || !BOSS_UNLOCK_META[key]) return false;
    activeBossUnlockState = {
      mapId: key,
      lang: opts.lang || null,
      launchBattle: typeof opts.launchBattle === 'function' ? opts.launchBattle : null
    };
    return renderBossUnlockModal();
  }

  function close(closeOpts) {
    const closedSession = activeSession;
    const pendingUnlock = (!closeOpts || !closeOpts.suppressBossUnlock) && activeSession
      ? activeSession.pendingBossUnlock
      : null;
    const pendingDragonBroadcast = (!closeOpts || !closeOpts.suppressBossUnlock) && activeSession
      ? activeSession.pendingDragonMakerBroadcast
      : null;
    clearTimers();
    destroyMiniGame();
    const bg = document.getElementById('npcm-modal-bg');
    if (bg) bg.classList.remove('active');
    activeSession = null;
    if (pendingDragonBroadcast) {
      global.GHIBLI_RPG?.DragonStory?.openMakerUnlockBroadcast?.({
        lang: pendingDragonBroadcast.lang
      });
    } else if (pendingUnlock) {
      showBossUnlockModal(pendingUnlock.mapId, {
        lang: pendingUnlock.lang,
        launchBattle: pendingUnlock.launchBattle
      });
    }
    if ((!closeOpts || !closeOpts.silent) && closedSession && typeof closedSession.onClose === 'function') {
      try {
        closedSession.onClose({ npc: closedSession.npc, mapId: closedSession.mapId });
      } catch (_) {}
    }
  }

  function getNpcStagesList(npc) {
    if (Array.isArray(npc.stages) && npc.stages.length > 0) return npc.stages;
    return [{
      title: '试炼',
      titleEn: 'Trial',
      q: npc.question,
      qEn: npc.questionEn,
      options: npc.options || [],
      correctIndex: npc.correctIndex || 0,
      explain: npc.explain,
      explainEn: npc.explainEn,
      cooldownMs: 0,
      stageReward: { gold: 0, xp: 0 }
    }];
  }

  function getNpcData(worldId, npcDef) {
    const worldNpcs = WORLDS[worldId] || {};
    const entry = (npcDef && npcDef.id && worldNpcs[npcDef.id]) || null;
    if (entry) return entry;
    const id = (npcDef && npcDef.id) || 'npc_unknown';
    return standardNpc({
      portrait: `npcs/${worldId}/${id}.png`,
      name: (npcDef && npcDef.name) || id,
      nameEn: (npcDef && (npcDef.nameEn || npcDef.name)) || id,
      role: (npcDef && npcDef.role) || '世界导师',
      roleEn: (npcDef && (npcDef.roleEn || npcDef.role)) || 'Realm Mentor',
      introBeats: [
        beat('npc', (npcDef && npcDef.greeting) || '欢迎来到这里，{hero}！准备好接受试炼了吗？', (npcDef && npcDef.greetingEn) || 'Welcome, {hero}! Ready for today’s trial?')
      ],
      notReadyBeats: [
        beat('hero', '我还没准备好呢，想先到处走走看看风景……', 'I am not quite ready yet—I want to explore the scenery first...'),
        beat('npc', '没关系呀！按自己的节奏慢慢逛，想聊随时回来找我。', 'No rush at all! Take your time exploring and come back whenever you’re ready.')
      ],
      loreBeats: [
        beat('npc', (npcDef && npcDef.locationHint) || '多和旅途中的伙伴说说话，能发现不少藏在细节里的故事呢。', (npcDef && npcDef.locationHintEn) || 'Chatting with fellow travelers reveals hidden clues across the realm.')
      ],
      guideText: (npcDef && npcDef.locationHint) || '',
      guideTextEn: (npcDef && npcDef.locationHintEn) || ''
    });
  }

  function openWorldNpcDialogue(ctx) {
    const RPG = global.GHIBLI_RPG || {};
    const Store = RPG.PlayerStore;
    const I18N = RPG.I18N;
    const DATA = RPG.DATA || {};
    const GUIDE = RPG.GUIDE;
    const CS = RPG.CyberStory;
    const MS = RPG.MarsStory;

    if (!ctx || !ctx.npc || !Store) return;
    const mapId = ctx.mapId || 'dragon-masters-world';
    const npc = ctx.npc;
    if (mapId === 'mars-world' && npc.id === 'npc_mrs_elder' && !ctx.practiceMode && MS && typeof MS.shouldInterceptElderTalk === 'function' && MS.shouldInterceptElderTalk()) {
      MS.openElderStorySequence({
        lang: (ctx.getLang && ctx.getLang()) || (I18N && I18N.getLang && I18N.getLang()) || 'zh',
        refreshHud: ctx.refreshHud,
        showToast: ctx.showToast
      });
      return;
    }
    const cfg = ctx.cfg || (RPG.WORLD_CONFIGS && RPG.WORLD_CONFIGS[mapId]) || {};
    const stagesList = getNpcStagesList(npc);
    const totalStages = stagesList.length;
    const script = getNpcData(mapId, npc);

    const { bg } = ensureRoot();
    bg.classList.add('active');

    const seenIntroMap = readSessionMap(SEEN_INTRO_KEY);
    const introKey = `${mapId}:${npc.id}`;
    const hasSeenIntro = Boolean(seenIntroMap[introKey]);

    const resolveProg = () => (Store.getNpcProgress
      ? Store.getNpcProgress(npc.id, totalStages, mapId)
      : { stage: 0, totalStages, done: Boolean(Store.getState().completedNpcs?.[npc.id]), onCooldown: false, remainingCooldownMs: 0 });

    const initialProg = resolveProg();

    // Determine initial theater mode
    const csNow = Store.getCyberStory ? Store.getCyberStory() : {};
    let startMode = 'beats';
    let startQueue = [];
    if (ctx.practiceMode) {
      startMode = 'trial';
    } else if (
      npc.id === 'npc_cyb_roboshop' &&
      initialProg.done &&
      csNow.libraryUnlocked &&
      !csNow.libraryDecrypted &&
      script.passcodeHintBeats
    ) {
      startQueue = Number(csNow.libraryWrongAttempts || 0) >= 3 && script.passcodeMathHintBeats
        ? script.passcodeMathHintBeats
        : script.passcodeHintBeats;
    } else if (!hasSeenIntro) {
      // Check Mars Spirit Sight special greeting if Egypt Guardian cleared
      const egyptClear = Store.getBossClearRecord ? Store.getBossClearRecord('boss_egypt_guardian', { maxClears: 3, portalPermanentClears: 3, requiresClues: false }) : { count: 0 };
      if (mapId === 'mars-world' && script.spiritSightBeats && egyptClear.count >= 1) {
        startQueue = script.spiritSightBeats;
      } else {
        startQueue = script.introBeats;
      }
      seenIntroMap[introKey] = true;
      writeSessionMap(SEEN_INTRO_KEY, seenIntroMap);
    } else if (initialProg.done) {
      startQueue = script.completedBeats && script.completedBeats.length ? script.completedBeats : script.returnBeats;
    } else if (initialProg.onCooldown) {
      startMode = 'cooldown';
    } else {
      startQueue = script.returnBeats && script.returnBeats.length ? script.returnBeats : script.introBeats;
    }

    activeSession = {
      mapId,
      npc,
      cfg,
      bossCfg: ctx.bossCfg || cfg.boss || null,
      bossInstance: ctx.bossInstance || null,
      stagesList,
      totalStages,
      script,
      getLang: ctx.getLang || (() => (I18N && I18N.getLang ? I18N.getLang() : 'zh')),
      refreshHud: ctx.refreshHud || (() => {}),
      showToast: ctx.showToast || (() => {}),
      launchBattle: typeof ctx.launchBattle === 'function' ? ctx.launchBattle : null,
      onNavigateCompartment: ctx.onNavigateCompartment || null,
      onMoodSelect: ctx.onMoodSelect || null,
      onOpenBackpack: ctx.onOpenBackpack || null,
      onClose: typeof ctx.onClose === 'function' ? ctx.onClose : null,
      practiceMode: Boolean(ctx.practiceMode),
      reviewIdx: Math.max(0, Math.min(totalStages - 1, Number(ctx.reviewIdx) || 0)),
      mode: startMode, // 'beats' | 'hub' | 'trial' | 'cooldown' | 'guide'
      beatQueue: startQueue,
      beatIndex: 0,
      branchType: 'intro', // 'intro' | 'not_ready' | 'lore' | 'stage_clear'
      afterBeatsMode: 'hub'
    };

    renderCurrentView();
  }

  function renderCurrentView() {
    if (!activeSession) return;
    clearTimers();
    destroyMiniGame();
    const {
      mapId, npc, cfg, bossCfg, bossInstance, stagesList, totalStages, script,
      getLang, refreshHud, showToast
    } = activeSession;
    const RPG = global.GHIBLI_RPG || {};
    const Store = RPG.PlayerStore;
    const I18N = RPG.I18N;
    const DATA = RPG.DATA || {};
    const GUIDE = RPG.GUIDE;
    const CS = RPG.CyberStory;
    const MS = RPG.MarsStory;
    const MG = RPG.MiniGames;
    const EQUIP = global.GHIBLI_EQUIP;
    const voyage = Boolean(RPG.VoyageTrials?.[mapId]);

    const lang = getLang();
    const isEn = lang === 'en';
    const hero = getActiveHero(Store);
    const prog = Store.getNpcProgress
      ? Store.getNpcProgress(npc.id, totalStages, mapId)
      : { stage: 0, totalStages, done: Boolean(Store.getState().completedNpcs?.[npc.id]), onCooldown: false, remainingCooldownMs: 0 };

    const stage = document.getElementById('npcm-stage');
    if (!stage) return;

    const npcName = isEn ? (script.nameEn || npc.nameEn || npc.name) : (script.name || npc.name);
    const npcRole = isEn ? (script.roleEn || npc.roleEn || npc.role) : (script.role || npc.role);
    const heroName = isEn ? hero.nameEn : hero.name;

    // Determine who is speaking right now
    let activeSpeaker = 'npc';
    let leftHeroSpec = hero;
    if (activeSession.mode === 'beats' && activeSession.beatQueue.length > 0) {
      const b = activeSession.beatQueue[activeSession.beatIndex] || activeSession.beatQueue[0];
      if (b.speaker === 'hero') {
        activeSpeaker = 'hero';
      } else if (b.speaker === 'zero_seven') {
        activeSpeaker = 'hero';
        leftHeroSpec = HEROES.zero_seven;
      } else if (b.speaker === 'xiao_kui') {
        activeSpeaker = 'hero';
        leftHeroSpec = HEROES.xiao_kui;
      } else {
        activeSpeaker = 'npc';
      }
    }

    const activePortraitSpec = activeSpeaker === 'hero'
      ? leftHeroSpec
      : Object.assign({}, script, { id: npc.id });
    const nameplateText = activeSpeaker === 'hero'
      ? (isEn ? leftHeroSpec.nameEn : leftHeroSpec.name)
      : npcName;
    const activeRoleText = activeSpeaker === 'hero'
      ? (isEn ? leftHeroSpec.roleEn : leftHeroSpec.role)
      : npcRole;
    const activeTrialStageIdx = activeSession.practiceMode ? activeSession.reviewIdx : Math.min(totalStages - 1, prog.stage);
    const activeStageMgSpec = (activeSession.mode === 'trial' && MG && typeof MG.getStageMinigame === 'function')
      ? MG.getStageMinigame(npc.id, activeTrialStageIdx)
      : null;
    const isMiniGameView = activeSession.mode === 'minigame' || (Boolean(activeStageMgSpec) && !activeSession.preferTextQuiz);
    const isCompactMode = activeSession.mode !== 'beats';
    stage.classList.toggle('compact', isCompactMode);
    stage.classList.toggle('minigame-mode', isMiniGameView);

    const stepperHtml = `
      <div class="npcm-stepper">
        ${stagesList.map((stObj, i) => {
          const cleared = prog.done || i < prog.stage;
          const isCurr = !prog.done && i === prog.stage && !prog.onCooldown;
          const label = (isEn ? stObj.titleEn : stObj.title) || (isEn ? `Stage ${i + 1}` : `第 ${i + 1} 阶`);
          const cls = cleared ? 'done' : (isCurr ? 'current' : '');
          return `<span class="npcm-step-pill ${cls}">${cleared ? '✅ ' : (isCurr ? '✦ ' : '')}${label}</span>`;
        }).join('')}
      </div>
    `;

    const hasIntro = Array.isArray(script.introBeats) && script.introBeats.length > 0;
    const nameplateHtml = `<div class="npcm-nameplate ${activeSpeaker === 'hero' ? 'hero' : 'npc'}">${nameplateText}</div>`;
    const topBarHtml = `
      <div class="npcm-topbar">
        <div class="npcm-speaker-meta">
          <span class="npcm-role-pill">${activeRoleText}</span>
        </div>
        <div class="npcm-top-actions">
          ${stepperHtml}
          ${hasIntro ? `<button type="button" class="npcm-mini-btn" id="npcm-replay-btn">📖 ${isEn ? 'Replay Intro' : '重看初见'}</button>` : ''}
          <button type="button" class="npcm-close-btn" id="npcm-close-btn" aria-label="Close">✕</button>
        </div>
      </div>
    `;

    const renderStageHtml = (innerBodyHtml) => `
      <div class="npcm-portrait-row">
        ${renderPortraitHtml(activePortraitSpec, 'speaking')}
      </div>
      <div style="position:relative;">
        ${nameplateHtml}
        <div class="npcm-dialog-box">
          ${topBarHtml}
          ${innerBodyHtml}
        </div>
      </div>
    `;

    let bodyHtml = '';

    // ===== MODE 1: STORY BEATS =====
    if (activeSession.mode === 'beats' && activeSession.beatQueue.length > 0) {
      const idx = Math.min(activeSession.beatIndex, activeSession.beatQueue.length - 1);
      const b = activeSession.beatQueue[idx];
      const rawLine = isEn ? (b.textEn || b.text) : (b.text || b.textEn);
      const fullLine = formatTemplate(rawLine, hero, isEn);
      const isLastBeat = idx >= activeSession.beatQueue.length - 1;

      bodyHtml = `
        <div class="npcm-speech-area" id="npcm-speech-area">
          <span id="npcm-type-text"></span>
        </div>
        <div class="npcm-beat-foot">
          <span class="npcm-beat-hint">${idx + 1} / ${activeSession.beatQueue.length} · ${isEn ? 'Click text or press Space' : '点击文字或按 Space 继续'}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${activeSession.branchType === 'not_ready' && isLastBeat
              ? `<button type="button" class="npcm-action-btn" id="npcm-back-hub">${isEn ? '💬 More Topics' : '💬 再聊聊别的'}</button>
                 <button type="button" class="npcm-action-btn primary" id="npcm-go-explore">${isEn ? '🍃 Explore Around' : '🍃 先去自由逛逛'}</button>`
              : `<button type="button" class="npcm-action-btn primary" id="npcm-beat-next">${isLastBeat ? (isEn ? 'Choose Reply ▾' : '选择回应 ▾') : (isEn ? 'Next ▶' : '继续 ▶')}</button>`
            }
          </div>
        </div>
      `;

      stage.innerHTML = renderStageHtml(bodyHtml);
      bindPortraitFallbacks(stage);

      // Typewriter animation
      const textEl = document.getElementById('npcm-type-text');
      let charPos = 0;
      let typingDone = false;
      const finishTyping = () => {
        if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
        typingDone = true;
        if (textEl) textEl.textContent = fullLine;
      };
      typeTimer = setInterval(() => {
        charPos += 2;
        if (charPos >= fullLine.length) {
          finishTyping();
        } else if (textEl) {
          textEl.textContent = fullLine.slice(0, charPos);
        }
      }, 18);

      const advanceBeat = () => {
        if (!typingDone) {
          finishTyping();
          return;
        }
        if (!isLastBeat) {
          activeSession.beatIndex += 1;
          renderCurrentView();
          return;
        }
        if (activeSession.afterBeatsMode === 'trial') {
          activeSession.afterBeatsMode = 'hub';
          activeSession.mode = 'trial';
          renderCurrentView();
        } else if (activeSession.afterBeatsMode === 'cooldown') {
          activeSession.afterBeatsMode = 'hub';
          activeSession.mode = 'cooldown';
          renderCurrentView();
        } else {
          activeSession.mode = 'hub';
          renderCurrentView();
        }
      };

      document.getElementById('npcm-speech-area')?.addEventListener('click', advanceBeat);
      document.getElementById('npcm-beat-next')?.addEventListener('click', advanceBeat);
      document.getElementById('npcm-back-hub')?.addEventListener('click', () => {
        activeSession.mode = 'hub';
        renderCurrentView();
      });
      document.getElementById('npcm-go-explore')?.addEventListener('click', close);
      activeSession._advanceBeat = advanceBeat;
    }

    // ===== MODE 2: CHOICE HUB =====
    else if (activeSession.mode === 'hub') {
      const nextStageIdx = Math.min(totalStages - 1, prog.stage);
      const nextStageObj = stagesList[nextStageIdx] || stagesList[0] || {};
      const nextStageLabel = (isEn ? nextStageObj.titleEn : nextStageObj.title) || (isEn ? `Stage ${nextStageIdx + 1}` : `第 ${nextStageIdx + 1} 阶`);
      const promptLine = prog.done
        ? (isEn ? `All ${totalStages} stages complete! What would you like to do with ${npcName}?` : `已完成全部 ${totalStages} 阶试炼！还想和「${npcName}」聊点什么？`)
        : (prog.onCooldown
          ? (isEn ? `Reflecting between stages—you can still chat, check stories, or ask for directions!` : `沉淀冷却中也可以聊天、听故事或问路哦！`)
          : (isEn ? `${heroName}, how would you like to respond to ${npcName}?` : `${heroName}，你想如何回应「${npcName}」？`));

      let trialBtnHtml = '';
      if (prog.done) {
        trialBtnHtml = `<button type="button" class="npcm-choice-btn primary" id="npcm-ch-review">🔄 ${isEn ? 'Review All 3 Trial Stages' : '重温全部三阶试炼'}</button>`;
      } else if (prog.onCooldown) {
        trialBtnHtml = `<button type="button" class="npcm-choice-btn primary" id="npcm-ch-cooldown">⏳ ${isEn ? `Check Reflection Timer (${formatCountdown(prog.remainingCooldownMs)})` : `查看沉淀思考倒计时（剩余 ${formatCountdown(prog.remainingCooldownMs)}）`}</button>`;
      } else {
        trialBtnHtml = `<button type="button" class="npcm-choice-btn primary" id="npcm-ch-trial">✨ ${isEn ? `I’m Ready! Start ${nextStageLabel}` : `我准备好了！开始「${nextStageLabel}」`}</button>`;
      }

      const csExtraHtml = (prog.done && CS && typeof CS.renderNpcDoneExtraHtml === 'function')
        ? CS.renderNpcDoneExtraHtml(npc, lang)
        : '';
      const msExtraHtml = (prog.done && MS && typeof MS.renderNpcDoneExtraHtml === 'function')
        ? MS.renderNpcDoneExtraHtml(npc, lang)
        : '';
      const npcMgSpec = (MG && typeof MG.getNpcMinigame === 'function') ? MG.getNpcMinigame(npc.id) : null;
      const mgHubBtnHtml = npcMgSpec
        ? `<button type="button" class="npcm-choice-btn gentle" id="npcm-ch-minigame">${npcMgSpec.icon || '🎮'} ${isEn ? `Mini-Game Practice: ${npcMgSpec.titleEn}` : `益智切磋：${npcMgSpec.title}`}</button>`
        : '';
      const hasHabitWidget = Boolean(npc.habitType && RPG.HabitWidgets && typeof RPG.HabitWidgets.renderWidget === 'function');
      const habitHubBtnHtml = hasHabitWidget
        ? `<button type="button" class="npcm-choice-btn gentle" id="npcm-ch-habit">🌿 ${isEn ? 'Daily Habit Practice' : '生活习惯微实践'}</button>`
        : '';

      bodyHtml = `
        <div class="npcm-speech-area" style="cursor:default;min-height:auto;">
          ${promptLine}
        </div>
        ${csExtraHtml}
        ${msExtraHtml}
        <div class="npcm-choices-grid">
          ${trialBtnHtml}
          ${mgHubBtnHtml}
          ${habitHubBtnHtml}
          <button type="button" class="npcm-choice-btn gentle" id="npcm-ch-notready">🍃 ${isEn ? 'Not ready yet—I want to explore first' : '我还没准备好，想先四处逛逛'}</button>
          <button type="button" class="npcm-choice-btn" id="npcm-ch-lore">🔍 ${isEn ? 'Tell me stories & secrets here' : '跟我讲讲这里的故事与秘密'}</button>
          <button type="button" class="npcm-choice-btn" id="npcm-ch-guide">🧭 ${isEn ? 'I’m a bit lost—what should I do next?' : '我有点迷路了，下一步做什么好？'}</button>
          <button type="button" class="npcm-choice-btn" id="npcm-ch-bye">👋 ${isEn ? 'See you later!' : '待会儿再聊！'}</button>
        </div>
      `;

      stage.innerHTML = renderStageHtml(bodyHtml);
      bindPortraitFallbacks(stage);

      document.getElementById('npcm-ch-trial')?.addEventListener('click', () => {
        activeSession.practiceMode = false;
        activeSession.mode = 'trial';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-review')?.addEventListener('click', () => {
        activeSession.practiceMode = true;
        activeSession.reviewIdx = 0;
        activeSession.mode = 'trial';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-cooldown')?.addEventListener('click', () => {
        activeSession.mode = 'cooldown';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-minigame')?.addEventListener('click', () => {
        activeSession.mode = 'minigame';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-habit')?.addEventListener('click', () => {
        activeSession.mode = 'habit';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-notready')?.addEventListener('click', () => {
        // Gentle once-per-session comfort heal when player admits feeling overwhelmed
        const healMap = readSessionMap(COMFORT_HEAL_KEY);
        const healKey = `${mapId}:${npc.id}`;
        if (!healMap[healKey] && Store.getState && Store.setHpMp) {
          healMap[healKey] = true;
          writeSessionMap(COMFORT_HEAL_KEY, healMap);
          const st = Store.getState();
          const eqStats = EQUIP ? EQUIP.computeStats(st) : { effectiveMaxHp: st.maxHp, effectiveMaxMp: st.maxMp };
          const maxH = eqStats.effectiveMaxHp || st.maxHp || 100;
          const maxM = eqStats.effectiveMaxMp || st.maxMp || 60;
          if (st.hp < maxH || st.mp < maxM) {
            Store.setHpMp(Math.min(maxH, st.hp + 15), Math.min(maxM, st.mp + 10));
            refreshHud();
            showToast(isEn
              ? `💚 ${npcName} cheered you up! Restored +15 HP / +10 MP`
              : `💚 「${npcName}」给了你温暖鼓励！气血 +15 · 灵力 +10`);
          }
        }
        activeSession.branchType = 'not_ready';
        activeSession.beatQueue = script.notReadyBeats;
        activeSession.beatIndex = 0;
        activeSession.afterBeatsMode = 'hub';
        activeSession.mode = 'beats';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-lore')?.addEventListener('click', () => {
        activeSession.branchType = 'lore';
        activeSession.beatQueue = script.loreBeats;
        activeSession.beatIndex = 0;
        activeSession.afterBeatsMode = 'hub';
        activeSession.mode = 'beats';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-guide')?.addEventListener('click', () => {
        activeSession.mode = 'guide';
        renderCurrentView();
      });
      document.getElementById('npcm-ch-bye')?.addEventListener('click', close);

      if (prog.done && CS && typeof CS.bindNpcDoneExtra === 'function') {
        CS.bindNpcDoneExtra(stage, npc, {
          lang,
          closeModal: close,
          showToast,
          refreshHud,
          launchBattle: activeSession.launchBattle
        });
      }
      if (prog.done && MS && typeof MS.bindNpcDoneExtra === 'function') {
        MS.bindNpcDoneExtra(stage, npc, {
          lang,
          closeModal: close,
          showToast,
          refreshHud
        });
      }
    }

    // ===== MODE 3: GUIDE / COMPASS =====
    else if (activeSession.mode === 'guide') {
      const bossDefObj = (bossCfg && DATA.BEASTS) ? DATA.BEASTS[bossCfg.beastId] : null;
      let guideCardHtml = '';
      if (GUIDE && typeof GUIDE.resolveNextGuide === 'function') {
        const info = GUIDE.resolveNextGuide({
          mapId,
          npcs: cfg.npcs || [],
          spawnPos: cfg.spawnPos,
          currentNpc: npc,
          fromPos: npc,
          store: Store,
          boss: bossCfg || null,
          bossDef: bossDefObj
        });
        guideCardHtml = GUIDE.renderGuideCardHtml(info, isEn);
      }
      const advice = isEn ? (script.guideTextEn || script.guideText) : (script.guideText || script.guideTextEn);
      bodyHtml = `
        <div class="npcm-speech-area" style="cursor:default;min-height:auto;">
          🧭 ${formatTemplate(advice, hero, isEn)}
        </div>
        ${guideCardHtml}
        <div class="npcm-beat-foot" style="justify-content:flex-end;">
          <button type="button" class="npcm-action-btn" id="npcm-guide-back">← ${isEn ? 'Back to Choices' : '返回对话选项'}</button>
          <button type="button" class="npcm-action-btn primary" id="npcm-guide-go">${isEn ? 'Got It!' : '明白，出发！'}</button>
        </div>
      `;
      stage.innerHTML = renderStageHtml(bodyHtml);
      bindPortraitFallbacks(stage);
      document.getElementById('npcm-guide-back')?.addEventListener('click', () => {
        activeSession.mode = 'hub';
        renderCurrentView();
      });
      document.getElementById('npcm-guide-go')?.addEventListener('click', close);
    }

    // ===== MODE 4: COOLDOWN / REFLECTION PAUSE =====
    else if (activeSession.mode === 'cooldown') {
      const isMistakeCd = prog.cooldownReason === 'mistake';
      const cdStageIdx = Math.min(totalStages - 1, prog.stage);
      const rawCdStage = stagesList[cdStageIdx] || stagesList[0] || {};
      const cdAge = Store.getPlayerAge ? Store.getPlayerAge() : 11;
      const activeCooldownQObj = (RPG.AgeQuizBank && RPG.AgeQuizBank.getStageQuestion)
        ? RPG.AgeQuizBank.getStageQuestion(npc.id, cdStageIdx, cdAge, rawCdStage, 'wrpg')
        : rawCdStage;
      const prevStage = stagesList[Math.max(0, prog.stage - 1)] || {};
      const promptTxt = isMistakeCd
        ? (isEn
          ? 'Making guesses is how your brain grows! Check the clue below, take a walk outside, and retry once the 6-minute pause ends.'
          : '勇敢试错很棒！先结合下方提示想一想，或去周围采药逛风景，6 分钟冷静思考结束后即可重新作答！')
        : ((isEn ? prevStage.reflectionPromptEn : prevStage.reflectionPrompt)
          || (isEn
            ? 'Take a 3-minute stroll to let this insight settle—or complete any activity below to unlock early!'
            : '先绕场景散步沉淀 3 分钟，或完成以下任意一项实践即可提前解锁下一阶！'));

      const renderActionBadges = (pObj) => {
        const ca = (pObj && pObj.cooldownActions) || { herbs: 0, calms: 0, battles: 0 };
        const tgt = (pObj && pObj.reflectionTargets)
          || (Store.getReflectionTargetsForWorld ? Store.getReflectionTargetsForWorld(mapId) : { herbs: 3, calms: 2, battles: 1 });
        const items = [
          isEn ? `🌿 Herbs ${Math.min(ca.herbs, tgt.herbs)}/${tgt.herbs}` : `🌿 采药 ${Math.min(ca.herbs, tgt.herbs)}/${tgt.herbs}`
        ];
        if (cfg.empathyEncounter) {
          items.push(isEn ? `💗 Soothe ${Math.min(ca.calms, tgt.calms)}/${tgt.calms}` : `💗 安抚生灵 ${Math.min(ca.calms, tgt.calms)}/${tgt.calms}`);
        }
        items.push(isEn ? `⚔️ Win Battle ${Math.min(ca.battles, tgt.battles)}/${tgt.battles}` : `⚔️ 切磋获胜 ${Math.min(ca.battles, tgt.battles)}/${tgt.battles}`);
        return items.map((lbl) => `<span style="padding:3px 9px;border-radius:999px;background:rgba(16,185,129,0.18);border:1px solid rgba(110,231,183,0.42);font-size:11.5px;color:#a7f3d0;font-weight:700;">${lbl}</span>`).join('');
      };

      const resolvedHint = isMistakeCd
        ? ((I18N && typeof I18N.resolveMistakeHint === 'function')
          ? I18N.resolveMistakeHint(prog, activeCooldownQObj, isEn, stagesList)
          : (isEn ? (prog.lastMistakeHintEn || '') : (prog.lastMistakeHintZh || prog.lastMistakeHint || '')))
        : '';
      const hintSection = (isMistakeCd && resolvedHint)
        ? `<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(220,38,38,0.2);border:1px solid rgba(248,113,113,0.42);color:#fecaca;font-weight:700;">💡 ${resolvedHint}</div>`
        : '';
      const earlySection = isMistakeCd
        ? ''
        : `<div style="margin-top:8px;font-size:12px;color:#86efac;font-weight:700;">✨ ${isEn ? 'Early unlock — complete ANY ONE below:' : '提前解锁（完成任意一项即可继续）：'}</div>
           <div id="npcm-cd-actions" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">${renderActionBadges(prog)}</div>`;

      const hasCdHabit = Boolean(!isMistakeCd && npc.habitType && RPG.HabitWidgets && typeof RPG.HabitWidgets.renderWidget === 'function');
      bodyHtml = `
        <div style="padding:12px 14px;border-radius:12px;background:${isMistakeCd ? 'rgba(185,28,28,0.22)' : 'rgba(217,119,6,0.2)'};border:1px solid ${isMistakeCd ? 'rgba(248,113,113,0.45)' : 'rgba(251,191,36,0.42)'};color:#f8fafc;font-size:13.5px;line-height:1.6;">
          <div style="font-weight:800;margin-bottom:6px;color:${isMistakeCd ? '#fecaca' : '#fde68a'};">${isMistakeCd
            ? (isEn ? '❄️ Wrong-Answer Freeze (6 min)' : '❄️ 答错冷静思考冷冻中 (6 分钟)')
            : (isEn ? '⏳ Reflection Pause (3 min)' : '⏳ 沉淀思考时间 (3 分钟)')} · <span id="npcm-cd-clock">${formatCountdown(prog.remainingCooldownMs)}</span></div>
          <div>${promptTxt}</div>
          ${hintSection}
          ${earlySection}
        </div>
        ${hasCdHabit ? '<div id="npcm-habit-slot" class="npcm-habit-slot"></div>' : ''}
        <div class="npcm-beat-foot" style="justify-content:flex-end;">
          <button type="button" class="npcm-action-btn" id="npcm-cd-hub">💬 ${isEn ? 'Chat / Stories' : '闲聊 / 听故事'}</button>
          <button type="button" class="npcm-action-btn primary" id="npcm-cd-close">${isEn ? 'Go Explore' : '去场景逛逛'}</button>
        </div>
      `;

      stage.innerHTML = renderStageHtml(bodyHtml);
      bindPortraitFallbacks(stage);

      if (hasCdHabit) {
        const habitEl = document.getElementById('npcm-habit-slot');
        if (habitEl) {
          RPG.HabitWidgets.renderWidget(habitEl, npc.habitType, {
            lang,
            npcId: npc.id,
            onToast: showToast,
            onNavigateCompartment: activeSession.onNavigateCompartment || undefined,
            onMoodSelect: activeSession.onMoodSelect || undefined,
            onCompleted: () => {
              Store.accelerateNpcCooldownByHabit?.(npc.id);
              refreshHud();
              activeSession.mode = 'trial';
              renderCurrentView();
            }
          });
        }
      }

      document.getElementById('npcm-cd-hub')?.addEventListener('click', () => {
        activeSession.mode = 'hub';
        renderCurrentView();
      });
      document.getElementById('npcm-cd-close')?.addEventListener('click', close);

      cooldownTimer = setInterval(() => {
        if (!isOpen() || !activeSession) {
          clearTimers();
          return;
        }
        const pNow = Store.getNpcProgress ? Store.getNpcProgress(npc.id, totalStages, mapId) : { onCooldown: false, remainingCooldownMs: 0 };
        if (!pNow.onCooldown) {
          clearTimers();
          activeSession.mode = 'trial';
          renderCurrentView();
        } else {
          const clk = document.getElementById('npcm-cd-clock');
          const actEl = document.getElementById('npcm-cd-actions');
          if (clk) clk.textContent = formatCountdown(pNow.remainingCooldownMs);
          if (actEl) actEl.innerHTML = renderActionBadges(pNow);
        }
      }, 500);
    }

    // ===== MODE 5: IN-THEATER TRIAL QUESTION OR MINIGAME =====
    else if (activeSession.mode === 'trial') {
      const stageIdx = activeSession.practiceMode ? activeSession.reviewIdx : Math.min(totalStages - 1, prog.stage);
      const rawQObj = stagesList[stageIdx] || stagesList[0];
      const playerAge = Store.getPlayerAge ? Store.getPlayerAge() : 11;
      const qObj = (RPG.AgeQuizBank && RPG.AgeQuizBank.getStageQuestion)
        ? RPG.AgeQuizBank.getStageQuestion(npc.id, stageIdx, playerAge, rawQObj, 'wrpg')
        : rawQObj;
      const mgSpec = (MG && typeof MG.getStageMinigame === 'function')
        ? MG.getStageMinigame(npc.id, stageIdx)
        : null;
      const useMinigame = Boolean(mgSpec && !activeSession.preferTextQuiz);
      const stageTitle = useMinigame
        ? (isEn ? mgSpec.titleEn : mgSpec.title)
        : ((isEn ? qObj.titleEn : qObj.title) || (isEn ? `Stage ${stageIdx + 1}` : `第 ${stageIdx + 1} 阶`));
      const ageBadgeHtml = ((!useMinigame || voyage) && qObj && qObj.targetAge)
        ? `<span style="display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;background:rgba(56,189,248,0.18);border:1px solid rgba(125,211,252,0.42);color:#bae6fd;font-size:11px;font-weight:800;vertical-align:middle;">🎓 ${isEn ? `Age ${qObj.targetAge}` : `适配 ${qObj.targetAge}岁`}</span>`
        : '';
      const toggleModeBtnHtml = mgSpec
        ? (useMinigame
          ? `<button type="button" class="npcm-mini-btn" id="npcm-toggle-quiz">📝 ${isEn ? 'Classic Quiz' : '切换原文字题'}</button>`
          : `<button type="button" class="npcm-mini-btn" id="npcm-toggle-mg">${mgSpec.icon || '🎮'} ${isEn ? 'Interactive Game' : '切换益智挑战'}</button>`)
        : '';

      if (useMinigame) {
        bodyHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
            <div style="font-size:12.5px;font-weight:800;color:#fde68a;">${stageTitle}${voyage ? ` · Lv.${mgSpec.config.level}${ageBadgeHtml}` : ''}${activeSession.practiceMode ? (isEn ? ' · Review' : ' · 重温') : ''}</div>
            <div style="display:flex;gap:6px;align-items:center;">
              ${toggleModeBtnHtml}
              <button type="button" class="npcm-mini-btn" id="npcm-trial-back">← ${isEn ? 'Back to Chat' : '先回对话'}</button>
            </div>
          </div>
          <div id="npcm-mg-mount"></div>
          <div id="npcm-npc-fb" style="margin-top:10px;font-size:13px;line-height:1.55;"></div>
          <div id="npcm-next-wrap" style="margin-top:12px;display:none;justify-content:flex-end;gap:8px;">
            <button type="button" class="npcm-action-btn primary" id="npcm-next-btn"></button>
          </div>
        `;
      } else {
        const qText = formatTemplate(isEn ? (qObj.qEn || qObj.q) : qObj.q, hero, isEn);
        const hasObjectOpts = Array.isArray(qObj.options) && qObj.options.some((o) => o && typeof o === 'object');
        const rawOpts = (!hasObjectOpts && isEn && Array.isArray(qObj.optionsEn))
          ? qObj.optionsEn
          : (qObj.options || []);
        const optsHtml = rawOpts.map((o, idx) => {
          const optTxt = (o && typeof o === 'object') ? (isEn ? (o.textEn || o.text) : (o.text || o.textEn)) : String(o || '');
          return `<button type="button" class="npcm-opt-btn" data-npcm-opt="${idx}">${formatTemplate(optTxt, hero, isEn)}</button>`;
        }).join('');

        bodyHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
            <div style="font-size:12px;font-weight:800;color:#fde68a;">${stageTitle}${activeSession.practiceMode ? (isEn ? ' · Review' : ' · 重温') : ''}${ageBadgeHtml}</div>
            <div style="display:flex;gap:6px;align-items:center;">
              ${toggleModeBtnHtml}
              <button type="button" class="npcm-mini-btn" id="npcm-trial-back">← ${isEn ? 'Back to Chat' : '先回对话'}</button>
            </div>
          </div>
          <div style="font-size:15.5px;font-weight:700;line-height:1.58;margin-bottom:8px;color:#f8fafc;">${qText}</div>
          <div id="npcm-opts-wrap">${optsHtml}</div>
          <div id="npcm-npc-fb" style="margin-top:10px;font-size:13px;line-height:1.55;"></div>
          <div id="npcm-next-wrap" style="margin-top:12px;display:none;justify-content:flex-end;gap:8px;">
            <button type="button" class="npcm-action-btn primary" id="npcm-next-btn"></button>
          </div>
        `;
      }

      stage.innerHTML = renderStageHtml(bodyHtml);
      bindPortraitFallbacks(stage);

      document.getElementById('npcm-trial-back')?.addEventListener('click', () => {
        activeSession.mode = 'hub';
        renderCurrentView();
      });
      document.getElementById('npcm-toggle-quiz')?.addEventListener('click', () => {
        activeSession.preferTextQuiz = true;
        renderCurrentView();
      });
      document.getElementById('npcm-toggle-mg')?.addEventListener('click', () => {
        activeSession.preferTextQuiz = false;
        renderCurrentView();
      });

      const completeTrialStage = (explainOverride) => {
        const fb = document.getElementById('npcm-npc-fb');
        const explainTxt = explainOverride
          || formatTemplate(isEn ? (qObj.explainEn || qObj.explain || '') : (qObj.explain || ''), hero, isEn);
        const stageLineObj = (script.stageClearBeats && script.stageClearBeats[stageIdx]) || null;
        const stageNpcComment = stageLineObj
          ? formatTemplate(isEn ? (stageLineObj.textEn || stageLineObj.text) : (stageLineObj.text || stageLineObj.textEn), hero, isEn)
          : '';

        let bonusLine = '';
        let stageRes = null;
        const countNpcDone = () => {
          const list = Array.isArray(cfg.npcs) ? cfg.npcs : [];
          let doneCount = 0;
          for (const item of list) {
            if (!item || !item.id) continue;
            const tot = getNpcStagesList(item).length;
            const p = Store.getNpcProgress ? Store.getNpcProgress(item.id, tot, mapId) : { done: Boolean(Store.getState().completedNpcs?.[item.id]) };
            if (p.done) doneCount++;
          }
          return { doneCount, totalCount: list.length, allDone: list.length === 0 || doneCount >= list.length };
        };

        if (!activeSession.practiceMode && Store.completeNpcStage) {
          const prevReady = Store.getClueProgress ? Store.getClueProgress(cfg.clueIds).allCollected : false;
          const prevNpcsReady = countNpcDone().allDone;
          const prevBossPrereqsReady = isWorldBossPrereqsReady(mapId);
          stageRes = Store.completeNpcStage(npc.id, {
            totalStages,
            stageIndex: stageIdx,
            cooldownMs: qObj.cooldownMs !== undefined ? qObj.cooldownMs : ((npc.cooldownSec || 180) * 1000),
            stageReward: qObj.stageReward || qObj.reward || { gold: 0, xp: 0 },
            finalRewards: npc.rewards
          });
          const parts = [];
          if (stageRes.goldEarned > 0) parts.push(`+${stageRes.goldEarned} ${isEn ? 'Gold' : '金币'}`);
          if (stageRes.xpEarned > 0) parts.push(`+${stageRes.xpEarned} XP`);
          if (stageRes.courageBonusXp > 0) {
            parts.push(isEn ? `🌱 Courage +${stageRes.courageBonusXp} XP` : `🌱 试错勇气 +${stageRes.courageBonusXp} XP`);
          }
          if (parts.length) {
            bonusLine = `<div style="margin-top:6px;font-size:12.5px;color:#fde68a;font-weight:800;">🎁 ${parts.join(' · ')}</div>`;
          }
          const clueProg = Store.getClueProgress ? Store.getClueProgress(cfg.clueIds) : { collected: 1, total: 3, allCollected: false };
          const nowNpcProg = countNpcDone();
          const nowPrereqs = Store.getWorldPrereqStatus ? Store.getWorldPrereqStatus(mapId) : null;
          const nowBossPrereqsReady = isWorldBossPrereqsReady(mapId);
          const isDragonAwaitingCandy = Boolean(
            mapId === 'dragon-masters-world' &&
            nowNpcProg.allDone &&
            clueProg.allCollected &&
            !(Store.hasTalkedCandyChocoNpc && Store.hasTalkedCandyChocoNpc()) &&
            !(nowPrereqs && nowPrereqs.bossCleared)
          );
          if (isDragonAwaitingCandy && !prevNpcsReady) {
            activeSession.pendingDragonMakerBroadcast = {
              mapId,
              lang
            };
          } else if (!prevBossPrereqsReady && nowBossPrereqsReady && !(nowPrereqs && nowPrereqs.bossCleared)) {
            activeSession.pendingBossUnlock = {
              mapId,
              lang,
              launchBattle: activeSession.launchBattle
            };
          }
          if (voyage && stageRes.progress?.done && !stageRes.isReplay) {
            const clue = npc.rewards.clue;
            const progress = `${nowNpcProg.doneCount}/${nowNpcProg.totalCount}`;
            showToast(isEn
              ? `📖 ${clue.titleEn} · Quests ${progress}`
              : `📖 ${clue.title} · 委托 ${progress}`);
          } else if (!voyage && cfg.boss && cfg.boss.requiresAllNpcs) {
            if (!prevNpcsReady && nowNpcProg.allDone) {
              if (isDragonAwaitingCandy) {
                showToast(isEn
                  ? `✨ All ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} mentor trials complete! Castle Starlight Broadcast: Maker Sanctuary unlocked!`
                  : `✨ 全部 ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} 位导师试炼完成！城堡星光广播：创客秘境即将开启！`);
              } else {
                showToast(isEn
                  ? `👑 All ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} mentor trials complete! The World Boss has appeared before the Time Portal!`
                  : `👑 全部 ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} 位导师三阶试炼通过！大Boss已现身于时空隧道正前方！`);
              }
            } else if (stageRes.completedAllStages) {
              showToast(isEn
                ? `🎉 Mentor trial cleared (${nowNpcProg.doneCount}/${nowNpcProg.totalCount})! Complete all mentors to unlock the next chapter.`
                : `🎉 已完成本位导师三阶试炼 (${nowNpcProg.doneCount}/${nowNpcProg.totalCount})！全员通过后将开启下一阶段！`);
            }
          } else if (!voyage && !prevReady && clueProg.allCollected) {
            showToast(isEn
              ? `👑 All ${clueProg.total}/${clueProg.total} clues gathered! World Boss awakened!`
              : `👑 ${clueProg.total}/${clueProg.total} 情报全部集齐！本世界大Boss已苏醒，可前往挑战！`);
          } else if (stageRes.clueAdded) {
            showToast(isEn
              ? `🎉 Earned World Clue (${clueProg.collected}/${clueProg.total})!`
              : `🎉 获得本域世界情报 (${clueProg.collected}/${clueProg.total})！`);
          }
        }

        const stageDoneNow = !activeSession.practiceMode && stageRes && stageRes.progress && stageRes.progress.done;
        if (stageDoneNow && CS && typeof CS.syncNpcCompletionState === 'function') {
          CS.syncNpcCompletionState(npc);
        }
        let nextGuideCard = '';
        if (stageDoneNow && GUIDE && typeof GUIDE.resolveNextGuide === 'function') {
          const bossDefObj = (bossCfg && DATA.BEASTS) ? DATA.BEASTS[bossCfg.beastId] : null;
          const info = GUIDE.resolveNextGuide({
            mapId,
            npcs: cfg.npcs || [],
            spawnPos: cfg.spawnPos,
            currentNpc: npc,
            fromPos: npc,
            store: Store,
            boss: bossCfg || null,
            bossDef: bossDefObj
          });
          nextGuideCard = GUIDE.renderGuideCardHtml(info, isEn);
        }

        if (fb) {
          fb.innerHTML = `
            <div style="padding:10px 12px;border-radius:11px;background:rgba(16,185,129,0.2);border:1px solid rgba(110,231,183,0.42);color:#ecfdf5;font-weight:700;">
              ✨ ${explainTxt}
              ${stageNpcComment ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(167,243,208,0.35);color:#a7f3d0;">💬 <strong>${npcName}</strong>：${stageNpcComment}</div>` : ''}
              ${bonusLine}
            </div>
            ${nextGuideCard}
          `;
        }

        const nextWrap = document.getElementById('npcm-next-wrap');
        const nextBtn = document.getElementById('npcm-next-btn');
        if (nextWrap && nextBtn) {
          nextWrap.style.display = 'flex';
          if (activeSession.practiceMode) {
            if (activeSession.reviewIdx + 1 < totalStages) {
              nextBtn.textContent = isEn ? 'Next Review Stage →' : '重温下一阶 →';
              nextBtn.onclick = () => {
                activeSession.reviewIdx += 1;
                renderCurrentView();
              };
            } else {
              nextBtn.textContent = isEn ? 'Finish Review' : '完成重温';
              nextBtn.onclick = close;
            }
          } else if (stageRes && stageRes.progress && !stageRes.progress.done) {
            nextBtn.textContent = stageRes.progress.onCooldown
              ? (isEn ? 'Enter Reflection Pause ⏳' : '进入沉淀时间 ⏳')
              : (isEn ? 'Next Stage →' : '继续下一阶 →');
            nextBtn.onclick = () => {
              activeSession.mode = stageRes.progress.onCooldown ? 'cooldown' : 'trial';
              renderCurrentView();
            };
          } else {
            nextBtn.textContent = isEn ? 'Awesome! Claim Reward' : '太棒了！收下奖励';
            nextBtn.onclick = () => {
              const launchBattleFn = activeSession ? activeSession.launchBattle : null;
              close();
              if (CS && typeof CS.onNpcCompleted === 'function') {
                CS.onNpcCompleted(npc, stageRes, {
                  lang,
                  closeModal: close,
                  showToast,
                  launchBattle: launchBattleFn || (() => {}),
                  refreshHud
                });
              }
            };
          }
        }
        refreshHud();
      };

      if (useMinigame) {
        let mgSolved = false;
        const mountEl = document.getElementById('npcm-mg-mount');
        activeMiniGameHandle = MG.mount(mountEl, mgSpec.gameId, {
          lang,
          theme: 'dark',
          age: playerAge,
          config: mgSpec.config,
          npcId: npc.id,
          npcName,
          freePlay: false,
          onToast: showToast,
          onWin: (res) => {
            if (mgSolved) return;
            mgSolved = true;
            const winMsg = res ? (isEn ? res.summaryEn : res.summaryZh) : '';
            completeTrialStage(winMsg);
          }
        });
      } else {
        let stageSolved = false;
        stage.querySelectorAll('[data-npcm-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (stageSolved) return;
            const picked = Number(btn.dataset.npcmOpt);
            const fb = document.getElementById('npcm-npc-fb');
            const correctIdx = qObj.correctIndex !== undefined ? qObj.correctIndex : (qObj.answerIndex !== undefined ? qObj.answerIndex : 0);
            if (picked !== correctIdx) {
              btn.classList.add('wrong');
              const hintZh = formatTemplate((qObj.wrongHints || [])[picked] || '勇敢试错很棒！先别急着找答案，结合提示换个思路再想想吧！', hero, false);
              const hintEn = formatTemplate((qObj.wrongHintsEn || [])[picked] || 'Good try—making guesses is how your brain learns! Check the clue again and try another option.', hero, true);
              const hintMsg = isEn ? hintEn : hintZh;
              if (voyage && !activeSession.practiceMode) {
                Store.recordNpcMistake?.(npc.id, { cooldownMs: 0, hint: hintMsg, hintZh, hintEn, pickedIndex: picked });
              }
              if (!activeSession.practiceMode && !voyage) {
                stage.querySelectorAll('[data-npcm-opt]').forEach((b) => { b.disabled = true; });
                const mRes = Store.recordNpcMistake
                  ? Store.recordNpcMistake(npc.id, { cooldownMs: 360000, hint: hintMsg, hintZh, hintEn, pickedIndex: picked })
                  : { remainingCooldownMs: 360000 };
                fb.innerHTML = `
                  <div style="padding:8px 10px;border-radius:10px;background:rgba(220,38,38,0.22);border:1px solid rgba(248,113,113,0.45);color:#fecaca;font-weight:700;">💡 ${hintMsg}</div>
                  <div style="margin-top:6px;padding:7px 10px;border-radius:10px;background:rgba(217,119,6,0.22);border:1px solid rgba(251,191,36,0.42);color:#fde68a;font-size:12.5px;font-weight:800;">❄️ ${isEn ? 'Retry locked for 6 min' : '已进入 6 分钟冷静思考冷冻期'} · <span id="npcm-mistake-clock">${formatCountdown(mRes.remainingCooldownMs || 360000)}</span></div>
                `;
                clearTimers();
                cooldownTimer = setInterval(() => {
                  if (!isOpen() || !activeSession) { clearTimers(); return; }
                  const pNow = Store.getNpcProgress ? Store.getNpcProgress(npc.id, totalStages, mapId) : { onCooldown: false, remainingCooldownMs: 0 };
                  if (!pNow.onCooldown) {
                    clearTimers();
                    activeSession.mode = 'trial';
                    renderCurrentView();
                  } else {
                    const clk = document.getElementById('npcm-mistake-clock');
                    if (clk) clk.textContent = formatCountdown(pNow.remainingCooldownMs);
                  }
                }, 500);
                refreshHud();
              } else {
                btn.disabled = true;
                fb.innerHTML = `<div style="padding:8px 10px;border-radius:10px;background:rgba(220,38,38,0.22);border:1px solid rgba(248,113,113,0.45);color:#fecaca;font-weight:700;">💡 ${hintMsg}</div>`;
              }
              return;
            }

            stageSolved = true;
            btn.classList.add('correct');
            stage.querySelectorAll('[data-npcm-opt]').forEach((b) => { b.disabled = true; });
            completeTrialStage();
          });
        });
      }
    }

    // ===== MODE 6: FREE-PLAY MINIGAME FROM HUB =====
    else if (activeSession.mode === 'minigame') {
      const npcMgSpec = (MG && typeof MG.getNpcMinigame === 'function') ? MG.getNpcMinigame(npc.id) : null;
      if (!npcMgSpec) {
        activeSession.mode = 'hub';
        renderCurrentView();
        return;
      }
      bodyHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <div style="font-size:12.5px;font-weight:800;color:#fde68a;">${npcMgSpec.icon || '🎮'} ${isEn ? npcMgSpec.titleEn : npcMgSpec.title}</div>
          <button type="button" class="npcm-mini-btn" id="npcm-mg-back">← ${isEn ? 'Back to Chat' : '返回对话'}</button>
        </div>
        <div id="npcm-mg-mount"></div>
      `;
      stage.innerHTML = renderStageHtml(bodyHtml);
      bindPortraitFallbacks(stage);
      document.getElementById('npcm-mg-back')?.addEventListener('click', () => {
        activeSession.mode = 'hub';
        renderCurrentView();
      });
      const mountEl = document.getElementById('npcm-mg-mount');
      const playerAge = Store.getPlayerAge ? Store.getPlayerAge() : 11;
      activeMiniGameHandle = MG.mount(mountEl, npcMgSpec.gameId, {
        lang,
        theme: 'dark',
        age: playerAge,
        config: npcMgSpec.config,
        npcId: npc.id,
        npcName,
        freePlay: true,
        onToast: showToast,
        onExit: () => {
          activeSession.mode = 'hub';
          renderCurrentView();
        }
      });
    }

    // ===== MODE 7: DAILY HABIT MICRO-PRACTICE =====
    else if (activeSession.mode === 'habit') {
      if (!npc.habitType || !RPG.HabitWidgets || typeof RPG.HabitWidgets.renderWidget !== 'function') {
        activeSession.mode = 'hub';
        renderCurrentView();
        return;
      }
      bodyHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <div style="font-size:12.5px;font-weight:800;color:#fde68a;">🌿 ${isEn ? 'Daily Habit Micro-Practice' : '生活习惯微实践'}</div>
          <button type="button" class="npcm-mini-btn" id="npcm-habit-back">← ${isEn ? 'Back to Chat' : '返回对话'}</button>
        </div>
        <div id="npcm-habit-slot" class="npcm-habit-slot"></div>
      `;
      stage.innerHTML = renderStageHtml(bodyHtml);
      bindPortraitFallbacks(stage);
      document.getElementById('npcm-habit-back')?.addEventListener('click', () => {
        activeSession.mode = 'hub';
        renderCurrentView();
      });
      const habitEl = document.getElementById('npcm-habit-slot');
      if (habitEl) {
        RPG.HabitWidgets.renderWidget(habitEl, npc.habitType, {
          lang,
          npcId: npc.id,
          onToast: showToast,
          onNavigateCompartment: activeSession.onNavigateCompartment || undefined,
          onMoodSelect: activeSession.onMoodSelect || undefined,
          onCompleted: () => refreshHud()
        });
      }
    }

    document.getElementById('npcm-close-btn')?.addEventListener('click', close);
    document.getElementById('npcm-replay-btn')?.addEventListener('click', () => {
      activeSession.branchType = 'intro';
      activeSession.beatQueue = script.introBeats;
      activeSession.beatIndex = 0;
      activeSession.afterBeatsMode = 'hub';
      activeSession.mode = 'beats';
      renderCurrentView();
    });
  }

  // Keyboard support while 2D dialogue or boss unlock modal is open (Space / Enter advances beats, Escape closes)
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.code === 'Escape') {
        e.stopImmediatePropagation();
        if (isBossUnlockOpen()) closeBossUnlockModal();
        else if (activeSession) close();
        return;
      }
      if (activeSession && (e.code === 'Space' || e.code === 'Enter') && activeSession.mode === 'beats' && typeof activeSession._advanceBeat === 'function') {
        e.preventDefault();
        e.stopImmediatePropagation();
        activeSession._advanceBeat();
      }
    }, true);
  }

  function isWorldEnabled(worldId) {
    return ENABLED_WORLDS.has(String(worldId || '').trim());
  }

  function enableWorld(worldId) {
    if (worldId) ENABLED_WORLDS.add(String(worldId).trim());
  }

  function enableAllWorlds() {
    Object.keys(WORLDS).forEach((w) => ENABLED_WORLDS.add(w));
  }

  function setLang(lang) {
    if (isBossUnlockOpen() && activeBossUnlockState) {
      activeBossUnlockState.lang = lang;
      renderBossUnlockModal();
    }
    if (!isDialogOpen() || !activeSession) return;
    activeSession.getLang = () => lang;
    renderCurrentView();
  }

  const bossUnlockApi = {
    BOSS_UNLOCK_META,
    formatBossUnlockNotice,
    show: showBossUnlockModal,
    close: closeBossUnlockModal,
    isOpen: isBossUnlockOpen
  };

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BossUnlockModal = bossUnlockApi;
  global.GHIBLI_RPG.NpcManager = {
    ASSET_BASE: 'assets/',
    ENABLED_WORLDS,
    HEROES,
    WORLDS,
    BOSS_UNLOCK_META,
    isWorldEnabled,
    enableWorld,
    enableAllWorlds,
    getActiveHero,
    getNpcData,
    getAllPngList,
    resolveAssetUrl,
    openWorldNpcDialogue,
    showBossUnlockModal,
    closeBossUnlockModal,
    isBossUnlockOpen,
    isOpen,
    close,
    setLang
  };
})(window);
