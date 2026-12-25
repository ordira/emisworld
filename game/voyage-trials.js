(function (game) {
  'use strict';

  // Load before voyage-maps and npc-manager. The three Atlantis
  // echoes share journal entries with the trials, never their completion flags.
  const worlds = game.VoyageTrials = {
    'atlantis-world': [],
    'lava-crystal-world': [],
    'alpha-world': []
  };
  const puzzles = {
    'pipe-network': ['🔧', '接水管工程', 'Pipe Network'],
    'bridge-architect': ['🌉', '桥梁建筑师', 'Bridge Architect'],
    'rule-weaver': ['✨', '规则魔法师', 'Rule Weaver'],
    'illusion-spire': ['🏛️', '幻境回廊', 'Mirage Spire']
  };

  function beat([text, textEn], speaker = 'npc') {
    return { speaker, text, textEn };
  }

  // The bank applies its stable option permutation, including the corresponding hints.
  function question(q, qEn, answers, [hint, hintEn], [explain, explainEn]) {
    const pairs = answers.map(a => Array.isArray(a) ? a : [String(a), String(a)]);
    return {
      q, qEn, options: pairs.map(a => a[0]), optionsEn: pairs.map(a => a[1]),
      correctIndex: 0, wrongHints: ['', hint, hint], wrongHintsEn: ['', hintEn, hintEn],
      explain, explainEn
    };
  }

  function add(worldId, {
    id, name: [name, nameEn], role: [role, roleEn], location: [locationHint, locationHintEn],
    colors: [coatColor, hatColor], emoji, gameId, task,
    intro, lore, guide, pause, clear, gift: [clueId, title, titleEn, text, textEn], questions
  }) {
    const quizBank = {};
    for (let age = 10; age <= 15; age++) quizBank[age] = questions(age - 10);
    const stages = quizBank[11].map((item, i) => ({
      ...item,
      title: ['观察', '试一试', '回访'][i],
      titleEn: ['Observe', 'Try', 'Report back'][i],
      options: item.options.map((text, j) => ({ text, textEn: item.optionsEn[j] })),
      cooldownMs: 0,
      stageReward: [{ gold: 35, xp: 60 }, { gold: 50, xp: 90 }, { gold: 0, xp: 0 }][i]
    }));
    const [icon, gameZh, gameEn] = puzzles[gameId];
    const clue = { id: clueId, title, titleEn, text, textEn, source: name, sourceEn: nameEn };
    const color = n => '#' + n.toString(16).padStart(6, '0');
    worlds[worldId].push({
      id, name, nameEn, role, roleEn, locationHint, locationHintEn,
      coatColor, hatColor, emoji, greeting: intro[0][0], greetingEn: intro[0][1],
      stages, quizBank, rewards: { gold: 130, xp: 200, clue },
      minigame: {
        stageIndex: 1, gameId, icon,
        title: `${task[0]} · ${gameZh}`, titleEn: `${task[1]} · ${gameEn}`
      },
      dialogue: {
        name, nameEn, role, roleEn, emoji,
        themeColor: color(coatColor), accentColor: color(hatColor),
        introBeats: intro.map((line, i) => beat(line, i === 1 ? 'hero' : 'npc')),
        returnBeats: [beat(guide)], notReadyBeats: [beat(pause)], loreBeats: [beat(lore)],
        guideText: guide[0], guideTextEn: guide[1], stageClearBeats: clear.map(line => beat(line)),
        completedBeats: [beat(clear[2]), beat([text, textEn], 'hero')]
      }
    });
  }

  add('atlantis-world', {
    id: 'npc_atl_milo', name: ['弥洛', 'Milo'], role: ['升维造渠师', 'Ascended Canal Builder'],
    location: ['珊瑚花园', 'Coral Reef'],
    colors: [0x087c92, 0xffb384], emoji: '🪸', gameId: 'pipe-network', task: ['描出逆流长枝', 'Trace the upstream branches'],
    intro: [
      ['{hero}，小心别碰我的袖口。里面有条运河，早班船刚开走！', 'Careful with my cuff, {hero}. There’s a canal in there. The early boat just left!'],
      ['袖口的河道断了。珊瑚的枝杈倒像那一段弯路。', 'Your canal has a gap. The coral looks like the missing bend.'],
      ['沉城前，两岸的人都走这条水路。借我三根逆流长枝的描线，好吗？', 'Before the sinking, both banks used this route. Will you trace three long branches that point upstream?']
    ],
    lore: ['我最得意的工程？有一回船开得特别低，奶奶坐在自家窗边就能买到菜。', 'My proudest project? Once I ran the boats so low that Gran could buy vegetables right from her window.'],
    guide: ['看气泡往哪边漂，再从朝另一边的枝杈里挑最长的三根。', 'Watch the bubbles drift. Pick the three longest branches pointing the other way.'],
    pause: ['先坐一班小船吧。坐到终点，再顺着弯道回来。', 'Take a boat ride first. Go all the way to the end and follow the bends back.'],
    clear: [
      ['气泡向右，枝尖向左。逆流的那一侧找到了！', 'Bubbles right, tips left. You found the upstream side!'],
      ['三笔连在一起了。把描图纸铺到我的袖口上。', 'Three strokes make one curve. Lay the tracing on my sleeve.'],
      ['看，两岸的船都拐进了同一道弯。把「逆流的枝杈」记下来吧。', 'Look, boats from both banks turn into the same bend. Record Branches against the Tide.']
    ],
    gift: ['clue_atlantis_reef', '逆流的枝杈', 'Branches against the Tide', '逆流的三根长枝拼出两岸共用的旧运河。这条弯线是星图的航线。', 'Three upstream branches trace the old canal shared by both banks. Its curve gives the course on the chart.'],
    questions(d) {
      const left = [3, 7, 12, 16, 24, 36][d], right = left + d + 2;
      const a = [4, 8, 12, 18, 23.5, 48.5][d], scale = [1, 2, 3, 5, 12, 25][d];
      const lengths = [a - 3, a + 1, a - 1, a, a - 2, a - 4, a - 0.5, a - 5, a - 6].slice(0, 4 + d);
      const sum = lengths.slice().sort((a, b) => b - a).slice(0, 3).reduce((x, y) => x + y);
      const route = (a + 2) * scale;
      return [
        question(`气泡向右。${left + right} 根枝杈中 ${right} 根向右，其余向左。几根逆流？`,
          `Bubbles drift right. Of ${left + right} tips, ${right} point right and the rest left. How many face upstream?`,
          [left, right, left + right], ['逆流就是和气泡反向。', 'Upstream is opposite the bubbles.'],
          [`${left + right} − ${right} = ${left}，这些枝尖朝左。`, `${left + right} − ${right} = ${left} tips pointing left.`]),
        question(`逆流枝长为 ${lengths.join('、')} 厘米。描最长三根共几厘米？`,
          `Upstream lengths in cm: ${lengths.join(', ')}. How many cm do the longest three total?`,
          [sum, sum - 1, sum + 1], ['从大到小排，只加前三根。', 'Sort longest first and add only the first three.'],
          [`最长三根合计 ${sum} 厘米。`, `The three longest total ${sum} cm.`]),
        question(`旧图上两岸重合的弯线长 ${a} 格，接上 2 格共用船闸。每格 ${scale} 米，报出共用航道全长（米）。`,
          `Both maps share a ${a}-square bend and a 2-square lock. At ${scale} m per square, report the shared length in metres.`,
          [route, a * scale, route * 2], ['算上船闸，重合的河段只算一次。', 'Include the lock and count the common route only once.'],
          [`(${a} + 2) × ${scale} = ${route} 米。`, `(${a} + 2) × ${scale} = ${route} m.`])
      ];
    }
  });

  add('atlantis-world', {
    id: 'npc_atl_xiaoxi', name: ['小汐', 'Xiaoxi'], role: ['修钟人的记忆残影', 'Bell Mender · Memory Echo'],
    location: ['水母幽谷', 'Jelly Vale'],
    colors: [0x7353b2, 0xf5a7fc], emoji: '🔔', gameId: 'rule-weaver', task: ['第三拍后留白', 'Leave a pause after beat three'],
    intro: [
      ['东岸的钟坏了。爸爸说，等西岸回话再敲。……东岸的钟坏了。爸爸说……', 'East Bank’s bell is broken. Dad says to wait for West Bank to answer before I ring it. … East Bank’s bell is broken. Dad says …'],
      ['这颗螺钉你已经拧紧啦。我们听听钟声和水母的节拍吧。', 'That screw is tight already. Let’s compare the bell with the jellyfish pulses.']
    ],
    lore: ['珊瑚背流面有银边的月汐藻，摘叶留根。爸爸嗓子哑了就去那儿。', 'Silver-edged Moonwake Kelp grows in the lee of the reef. Take leaves, leave roots. Dad goes there when he loses his voice.'],
    guide: ['你数了几声？我以前也光顾着数响的。把手放在钟上，试试它什么时候才不抖了。', 'How many chimes? I used to count only sounds. Put your hand on the bell. When does it stop trembling?'],
    pause: ['你托着螺钉，我替你数水母。', 'Hold my screw for me. I’ll count the jellies for you.'],
    clear: [
      ['一、二、三。再下一声呢？', 'One, two, three. Where’s the next one?'],
      ['嘘……钟还在抖。', 'Shh … the bell is still trembling.'],
      ['爸爸说，等西岸回话再敲。', 'Dad says to wait for West Bank to answer before I ring it.']
    ],
    gift: ['clue_atlantis_jelly', '两次闪光之间', 'Between Two Flashes', '每三次闪光后有一段长停顿。我等西岸的余音散尽，和小汐一起敲回去。', 'A long pause follows every three flashes. We waited for West Bank’s chime to fade and rang back together.'],
    questions(d) {
      const cycles = [2, 4, 7, 12, 21, 37][d];
      const pulse = [1, 2, 3, 1.5, 0.8, 0.35][d], rest = [2, 3, 5, 2.5, 1.6, 0.75][d];
      const period = +(pulse * 3 + rest).toFixed(2);
      const start = [4, 9, 16, 24.5, 37.2, 58.65][d], tail = [2, 4, 6, 3.5, 4.6, 0.85][d];
      const end = +(start + tail).toFixed(2);
      return [
        question(`水母闪三下，钟响一次。闪了 ${cycles * 3} 下，钟该响几次？`, `One chime per three flashes. How many chimes in ${cycles * 3} flashes?`,
          [cycles, cycles * 3, cycles + 1], ['每三下圈成一组。', 'Group the flashes in threes.'],
          [`${cycles * 3} ÷ 3 = ${cycles} 组。`, `${cycles * 3} ÷ 3 = ${cycles} groups.`]),
        question(`三拍，每拍 ${pulse} 秒，另留 ${rest} 秒静默。一个周期共几秒？`, `Three beats of ${pulse} s plus ${rest} s of silence. How many seconds in one cycle?`,
          [period, +(pulse * 3).toFixed(2), +(period + rest).toFixed(2)],
          ['长停顿只加一次。', 'Add the long pause only once.'], [`3 × ${pulse} + ${rest} = ${period} 秒。`, `3 × ${pulse} + ${rest} = ${period} seconds.`]),
        question(`第三拍后，西岸钟声在第 ${start} 秒传到，余音持续 ${tail} 秒。最早第几秒可以一起敲回去？`,
          `After beat three, West Bank’s chime arrives at ${start} s and lasts ${tail} s. When can we first ring back, in seconds?`,
          [end, start, +(start - tail).toFixed(2)], ['要等到手心感不到振动。', 'Wait until the vibration stops.'],
          [`${start} + ${tail} = ${end} 秒，西岸的钟终于响完了。`, `At ${start} + ${tail} = ${end} s, West Bank has finished ringing.`])
      ];
    }
  });

  add('atlantis-world', {
    id: 'npc_atl_lizhou', name: ['砾舟', 'Lizhou'], role: ['刻星匠的记忆残影', 'Star Carver · Memory Echo'],
    location: ['沉星神殿', 'Star Temple'],
    colors: [0x394e8f, 0xc3f6fa], emoji: '🌟', gameId: 'illusion-spire', task: ['翻转星图拓片', 'Turn the rubbing against the light'],
    intro: [
      ['我衣角上的白玉粉够画一片银河了。可最后这颗星，该刻在哪儿？', 'There’s enough jade dust on my hem for a galaxy. But where do I carve the last star?'],
      ['海面的星星和穹顶上的对不上。借我一张拓片好吗？', 'The surface stars don’t match the dome. May I borrow a rubbing?']
    ],
    lore: ['磨亮一小块玉，就多了一扇窗。躺在窗下的人看见的是另一面。', 'Polish a patch of jade and you have a window. Someone lying beneath it sees the other side.'],
    guide: ['迎光把拓片左右翻面，上边仍朝上。', 'Hold the rubbing to the light. Flip left to right, keeping the top up.'],
    pause: ['那就一起躺在台阶上吧。看星星不一定非得带着尺。', 'Let’s lie on the steps. You don’t always need a ruler to look at stars.'],
    clear: [
      ['中间那颗没动。两旁的倒是换了座位。', 'The middle star stayed put. The others traded seats.'],
      ['你拿稳拓片，我吹掉玉粉。', 'Hold it steady. I’ll blow away the dust.'],
      ['最后一颗也亮了！把「穹顶的倒影」带给引航人吧。', 'The last one shines! Take A Dome in Reflection to the navigator.']
    ],
    gift: ['clue_atlantis_temple', '穹顶的倒影', 'A Dome in Reflection', '翻过刻星拓片，从海底仰望的星空终于对齐。最后一颗星标出终点。', 'The reversed rubbing matches the stars as seen from the seabed. The last star marks the destination.'],
    questions(d) {
      const n = 2 * d + 5, col = 1 + Math.floor(d / 2), mirror = n + 1 - col, row = col + 1;
      const axis = [3, 5, 9, 15, 26, 54][d], x = [1, 2, 5, 8, 11, 17][d];
      return [
        question(`有 ${n} 颗星排成一行，每格一颗。左右翻面时仅正中不动，几颗换了位置？`,
          `${n} stars sit in a row, one per square. Only the centre stays put in a left-right reflection. How many change position?`,
          [n - 1, n, (n - 1) / 2], ['每对中都有两颗移动。', 'Both stars in each pair move.'],
          [`去掉正中的一颗，还剩 ${n - 1} 颗。`, `Exclude the middle star: ${n - 1} move.`]),
        question(`拓片共 ${n} 列，从 1 开始。第 ${col} 列第 ${row} 行左右翻面后是（列，行）？`,
          `The rubbing has ${n} columns starting at 1. Flip column ${col}, row ${row} left to right. Which (column, row)?`,
          [`(${mirror}, ${row})`, `(${col}, ${row})`, `(${mirror}, ${n + 1 - row})`],
          ['行不动，把从左数改成从右数。', 'Keep the row. Count columns from the right.'],
          [`镜像列为 ${n} + 1 − ${col} = ${mirror}。`, `The reflected column is ${n} + 1 − ${col} = ${mirror}.`]),
        question(`海底星图的镜轴在刻度 ${axis}，拓片的最后一颗星在 ${x}。要在轴另一边等距刻星，应刻在哪个刻度？`,
          `The seabed chart’s mirror line is at mark ${axis}. The last star is at ${x}. Where do we carve its equally distant reflection?`,
          [2 * axis - x, axis - x, axis + x], ['先求星距轴多远，再从轴向右量。', 'Find the distance to the line, then measure that far beyond it.'],
          [`${axis} + (${axis} − ${x}) = ${2 * axis - x}。`, `${axis} + (${axis} − ${x}) = ${2 * axis - x}.`])
      ];
    }
  });

  add('atlantis-world', {
    id: 'npc_atl_lanyin', name: ['澜音', 'Lanyin'], role: ['升维引航人', 'Ascended Navigator'],
    location: ['白玉神门', 'Jade Gate'],
    colors: [0x136774, 0xfde68a], emoji: '📜', gameId: 'bridge-architect', task: ['重连双岸信道', 'Reconnect the two banks'],
    intro: [
      ['我真想再听一次开市钟。那时我哼准一个音就能托起运河，孩子们坐在船里摘屋顶的橘子。', 'I miss the market bell. One note could lift a canal. Children picked rooftop oranges from their boats.'],
      ['两岸的灯信怎么会震碎托住大陆的晶床？', 'How could two light messages shatter the crystal bed beneath a continent?'],
      ['我们误把回信当攻击，每次都加倍奉还。小汐记不得后面那一天。我记得。能帮我还原最初的光吗？', 'We mistook a reply for a strike. Each bank sent back twice what it received. Xiaoxi doesn’t remember the next day. I do. Help me recover the first light.']
    ],
    lore: ['我一直以为，是他们先举起了武器。后来我把两封信叠起来，连那句「你们平安吗」都写在同一个地方。', 'I thought they took up arms first. Then I laid the letters together. Even “Are you safe?” was in exactly the same place.'],
    guide: ['战械放大几次，我们就减半几次。别拿最后的亮度猜第一封信的用意。', 'Halve once per amplification. The final brightness tells you little about the first letter’s intent.'],
    pause: ['灯信在我两只手里都放了这么多年。不差这一会儿。', 'I’ve held these letters in my hands for years. A little longer won’t hurt.'],
    clear: [
      ['两封信同一行都留了问号。', 'Both letters have a question mark on the same line.'],
      ['信道接通了，这次不再自动加倍。', 'The banks are linked again, without automatic doubling.'],
      ['我替两岸签名。请让「双岸和解印」和三段回声一起回到白玉神门。', 'I sign for both banks. Bring the Seal of Reconciliation and three echoes to the Jade Gate.']
    ],
    gift: ['clue_atlantis_seal', '双岸和解印', 'Seal of Reconciliation', '两岸最初都在问「你们平安吗」。战械第三拍合镜，停手防御或用静潮回响平息反射。', 'Both banks asked “Are you safe?” Guard on beat three when the mirror closes, or calm it with Stilltide Echo.'],
    questions(d) {
      const base = [3, 5, 7, 9, 13, 17][d], rounds = d + 1, amplified = base * 2 ** rounds;
      return [
        question(`东岸灯信有 ${base} 点光，西岸记录的亮度加倍一次。哪一份西岸记录与东岸相符？`,
          `East Bank sent ${base} units of light. West Bank recorded one doubling. Which reading matches?`,
          [base * 2, base, base + 2], ['加倍不是加二。', 'Doubling is not adding two.'],
          [`${base} × 2 = ${base * 2}。`, `${base} × 2 = ${base * 2}.`]),
        question(`战械连续加倍 ${rounds} 次后为 ${amplified} 点，原来几点？`, `After ${rounds} doublings the engine reads ${amplified}. What was the original value?`,
          [base, base * 2, base * 4], ['从最后一次开始，每次除以 2。', 'Work backwards, dividing by two each time.'],
          [`${amplified} ÷ ${2 ** rounds} = ${base}。`, `${amplified} ÷ ${2 ** rounds} = ${base}.`]),
        question(`两封信都写着「平安吗」。东岸原光 ${base}，西岸 ${amplified} 已加倍 ${rounds} 次。该请澜音如何签名？`,
          `Both ask “Are you safe?” East began at ${base}; West reached ${amplified} after ${rounds} doublings. How should Lanyin sign?`,
          [['原光相同，替两岸签名', 'Equal originals: sign for both'], ['西岸先攻击，只签东岸', 'West struck first: sign for East only'], ['亮度不同，命令回击', 'Different brightness: retaliate']],
          ['比较还原后的信息。', 'Compare the messages before amplification.'],
          [`原光都是 ${base}，两岸发出的是同一句问候。`, `Both began at ${base}. The two banks sent the same greeting.`])
      ];
    }
  });

  add('lava-crystal-world', {
    id: 'npc_lava_glim', name: ['闪闪', 'Glim'], role: ['晶石小精灵', 'Gem Sprite'],
    location: ['琥珀矿镇', 'Amber Town'],
    colors: [0x9947bd, 0xffb5f4], emoji: '💎', gameId: 'bridge-architect', task: ['架起回家的矿车桥', 'Bridge the gap for the family cart'],
    intro: [
      ['你是从石头的哪一边长出来的？呀，你的光怎么藏在里面！', 'Which side of the rock did you grow out of? Oh! How do you keep your light on the inside?'],
      ['我们那儿白天有太阳。到了晚上，有时能看见好多星星。', 'Where I live we have the sun by day. At night, sometimes, you can see thousands of stars.'],
      ['我要给你办个夜晚！咦，桥下那点粉紫是走散的幼崽。先陪我送它回家吧！', 'I’ll throw you a night! Wait, that violet spark under the bridge is a lost hatchling. Let’s get it home first!']
    ],
    lore: ['我练了好久才学会把光藏起来。你怎么一出生就会呀？', 'I had to practise for ages to hide my glow. How did you know how from birth?'],
    guide: ['粉紫冠晶跟着呼吸一明一暗。矿车灯可不会喘气。', 'A violet crown dims and brightens with each breath. Cart lamps don’t breathe.'],
    pause: ['那我先把星星画在车顶。你回来数数少了几颗。', 'I’ll draw stars on the cart roof. When you come back, count how many are missing.'],
    clear: [
      ['找到了！它把小冠晶藏在轮子下面呢。', 'There! A tiny crown tucked under the wheel.'],
      ['桥那头，有两盏粉紫的光在跟它一起呼吸！', 'Two violet lights across the bridge are breathing in time with it!'],
      ['一家团聚！快把「迎客灯」挂上车顶。今晚全镇一起扮星星！', 'Together again! Hang the Welcome Lantern on the roof. Tonight we’ll all be stars!']
    ],
    gift: ['clue_lava_lantern', '迎客灯', 'Welcome Lantern', '幼崽循着呼吸光回家。矿镇五种生灵各留一点光，拼出了第一个星夜。', 'The hatchling followed the breathing lights home. Five kinds of living light made the town’s first starry night.'],
    questions(d) {
      const n = [3, 4, 6, 8, 12, 16][d], carts = [2, 3, 5, 7, 11, 13][d];
      const cycle = [2, 3, 4, 5, 7, 9][d], repeats = 2 + d;
      const offset = [0, 1, 2, 3, 5, 7][d], time = cycle * repeats + offset;
      return [
        question(`桥下每排 ${n} 盏光，${carts} 排都是金色车灯，另有一点粉紫冠晶。找幼崽要排除多少盏车灯？`,
          `${carts} rows of ${n} gold cart lamps surround one violet crown. How many lamps can you rule out to find the hatchling?`,
          [n * carts, n * carts + 1, n + carts], ['粉紫冠晶不算车灯。', 'Don’t count the violet crown as a lamp.'],
          [`${n} × ${carts} = ${n * carts}，剩下的粉紫光属于幼崽。`, `${n} × ${carts} = ${n * carts}. The violet spark belongs to the hatchling.`]),
        question(`幼崽每 ${cycle} 秒亮一次。家人同步呼吸，首次在第 ${offset} 秒亮。再过 ${repeats} 个周期，哪盏灯跟它同步？`,
          `The family flashes every ${cycle} s, starting at ${offset} s. Which lamp matches after ${repeats} more cycles?`,
          [[`第 ${time} 秒亮`, `Flashes at ${time} s`], [`第 ${time - 1} 秒亮`, `Flashes at ${time - 1} s`], ['一直亮', 'Steady light']],
          ['第一次之后，每个周期加一次间隔。', 'Add one interval per cycle after the first flash.'],
          [`${offset} + ${cycle} × ${repeats} = ${time} 秒。`, `${offset} + ${cycle} × ${repeats} = ${time} seconds.`]),
        question(`幼崽回家了！车顶星灯每组需要五种生物各贡献 ${n} 点光。全镇送来 ${5 * n * repeats + 2} 点，按需分色，最多挂几组完整的灯？`,
          `The hatchling is home! Each roof lantern needs ${n} sparks from each of five species. With ${5 * n * repeats + 2} sparks in the colours needed, how many whole lanterns can we hang?`,
          [repeats, repeats + 1, repeats * 5], ['先算一组需要几点光，不够一组的留给幼崽。', 'Find sparks per lantern. Leave any remainder with the hatchling.'],
          [`每组 ${5 * n} 点，能挂 ${repeats} 组，余 2 点。`, `${5 * n} sparks each makes ${repeats} lanterns with two sparks left.`])
      ];
    }
  });

  add('lava-crystal-world', {
    id: 'npc_lava_slowhill', name: ['慢山', 'Slowhill'], role: ['水晶蜗牛', 'Crystal Snail'],
    location: ['地下灵泉 · 西部紫晶矿林', 'Glow Spring · Western Amethyst Mine'],
    colors: [0x23847c, 0x9affd5], emoji: '🐌', gameId: 'illusion-spire', task: ['沿蓝翼迹找空心晶柱', 'Follow blue wings to a hollow crystal'],
    intro: [
      ['晚上有多长？够不够我走到桥那头？', 'How long is a night? Could I get to the other end of this bridge in one?'],
      ['一起走一段试试。你壳里那条绿纹怎么会拐弯？', 'Let’s try a few steps together. Why does that green band in your shell bend?'],
      ['那是条早干了的河。借我的壳光，看看矿层里有没有星图上的弯。', 'It’s a river that dried long ago. Borrow my shell light. See if a vein bends like the chart.']
    ],
    lore: ['我小的时候，这座矿山还只是壳上一粒亮粉。我一边走，它一边长。', 'When I was small this mine was a speck of dust on my shell. As I walked, it grew.'],
    guide: ['沿着蓝翼留下的痕迹走。中空的晶柱，轻敲也会唱。', 'Follow the blue wing trails. A hollow crystal sings at the lightest tap.'],
    pause: ['不急。上回我等一朵花开，等着等着，脚底下长出了一座小山。', 'No hurry. Last time I waited for a flower to open, a hill grew under my foot.'],
    clear: [
      ['薄荷绿光底下，这道纹也拐了个弯。', 'See that bend under the mint light?'],
      ['蓝翼绕着它飞，里面空空的。耳朵贴上来。', 'Bluewing circled this one. It’s hollow. Put your ear to it.'],
      ['海底的三拍！带着「空心晶柱拓纹」去吧。回来告诉我，风吹过脸是什么感觉？', 'Three beats from the sea! Take the Hollow Crystal Rubbing. When you come back, tell me how wind feels on your face.']
    ],
    gift: ['clue_lava_rubbing', '空心晶柱拓纹', 'Hollow Crystal Rubbing', '晶柱与星图的弯线相合。海底的三拍在晶洞里也能唤起回声。', 'The crystal matches the curve on the chart. The three beats from the sea echo in the cavern too.'],
    questions(d) {
      const bands = 3 + d, years = [2, 5, 12, 25, 125, 250][d];
      const paths = [2, 3, 5, 7, 11, 13][d], distance = [3, 6, 9, 12, 18, 24][d];
      const interval = [2, 3, 5, 1.5, 0.75, 0.45][d], start = [0, 2, 5, 6, 8.5, 15.85][d];
      return [
        question(`壳光照出 ${bands} 道完整矿纹。此处每道形成要 ${years} 年，这段矿层记录了几年？`,
          `Shell light reveals ${bands} full mineral bands. Here each took ${years} years to form. How many years are recorded?`,
          [bands * years, bands + years, (bands - 1) * years], ['每道完整的纹都记录一段时间。', 'Every full band records a span of time.'],
          [`${bands} × ${years} = ${bands * years} 年。`, `${bands} × ${years} = ${bands * years} years.`]),
        question(`蝙蝠沿 ${paths} 段蓝色翼迹飞到空心晶柱，又原路飞回，共 ${2 * paths * distance} 米。每段等长，一段几米？`,
          `A bat follows ${paths} equal blue trails to the hollow crystal and retraces them, flying ${2 * paths * distance} m. How long is one trail in metres?`,
          [distance, distance * 2, 2 * paths * distance], ['把来回路程分成两半，再数单程的段数。', 'Halve the return trip, then divide by the number of trails.'],
          [`${2 * paths * distance} ÷ 2 ÷ ${paths} = ${distance} 米。`, `${2 * paths * distance} ÷ 2 ÷ ${paths} = ${distance} m.`]),
        question(`按星图在第 ${start} 秒敲第一下，间隔 ${interval} 秒。第几秒敲完第三下开始静候？`,
          `The chart says tap first at ${start} s, then every ${interval} s. When is the third tap before the pause?`,
          [[`第 ${(start + 2 * interval).toFixed(2)} 秒`, `${(start + 2 * interval).toFixed(2)} s`], [`第 ${(start + 3 * interval).toFixed(2)} 秒`, `${(start + 3 * interval).toFixed(2)} s`], [`第 ${(start + interval).toFixed(2)} 秒`, `${(start + interval).toFixed(2)} s`]],
          ['从第一拍到第三拍，只有两个间隔。', 'There are only two intervals from beat one to beat three.'],
          [`${start} + 2 × ${interval} = ${(start + 2 * interval).toFixed(2)} 秒。`, `${start} + 2 × ${interval} = ${(start + 2 * interval).toFixed(2)} s.`])
      ];
    }
  });

  add('lava-crystal-world', {
    id: 'npc_lava_redtail', name: ['赤尾', 'Redtail'], role: ['熔岩蜥蜴', 'Lava Newt'],
    location: ['东部琥珀升降井 · 地心熔炉', 'Eastern Amber Shaft · Great Forge'],
    colors: [0xb44024, 0xffb555], emoji: '🦎', gameId: 'pipe-network', task: ['循金光接通冷却渠', 'Route the cooling flow by gold light'],
    intro: [
      ['停！我尾尖画了整整三个圈啦，{hero}！', 'Stop! I’ve drawn three whole circles with my tail, {hero}!'],
      ['原来你是在打手势。升降井里那些金光也有意思吗？', 'So that’s a signal. Do the gold lights down the shaft mean something too?'],
      ['火焰团子在报矿层。那里的导晶错位，热都堵在炉子里了。', 'Ember puffs are calling the seam number. Its conduits slipped and trapped the heat in the forge.']
    ],
    lore: ['冷却渠边的烬心灵芝要等菌盖边缘变成琥珀色才采。小的留给下一班。', 'Pick Emberheart Reishi by the cooling channel only when the caps have amber rims. Leave small ones for the next shift.'],
    guide: ['看尾尖，别追着最亮的地方跑。尾巴画圆圈，是让你等一等！', 'Watch my tail, don’t chase the brightest spot. A circle means wait!'],
    pause: ['那我先把升降机停稳。咱俩坐着看火焰团子跳舞。', 'I’ll park the lift. We can sit and watch the ember puffs dance.'],
    clear: [
      ['见到橙红直纹再走，漂亮！', 'You waited for the straight orange stripe. Good!'],
      ['金光停了，升降机也停了。导晶槽就在锤头下。', 'The gold flashes stopped and so did the lift. The sockets are under the hammer.'],
      ['一、二、三，热流通了！带上「归流导晶」。晶皇护甲亮起时就看哪根导晶发光。', 'One, two, three, the heat is flowing! Take the Return Conduit. Watch which conduit lights the Warden’s armour.']
    ],
    gift: ['clue_lava_conduit', '归流导晶', 'Return Conduit', '锤头抬起时三枚导晶依序归槽。找到发亮的导晶，截断送向晶皇护甲的热流。', 'Three conduits slot in order while the hammer is raised. Break the lit conduit feeding heat to the Warden’s armour.'],
    questions(d) {
      const step = [2, 3, 4, 6, 7, 9][d], floor = [1, 2, 5, 7, 13, 19][d], pulses = d + 2;
      const slot = [1, 2, 4, 1.5, 0.75, 0.45][d], gap = [1, 1, 2, 0.5, 0.25, 0.15][d];
      return [
        question(`尾尖循环画 ${step - 1} 个圆再画一条直纹，直纹才可走一步。${step * pulses + 1} 次手势从圆开始，能走几步？`,
          `Redtail repeats ${step - 1} circles then one straight stripe. Step only on a stripe. How many steps in ${step * pulses + 1} gestures, starting with a circle?`,
          [pulses, pulses + 1, step * pulses + 1], ['一整个循环只走一步，圆圈要等。', 'One step per full cycle. Wait on circles.'],
          [`${pulses} 个整循环，最后一个圆圈要等。`, `${pulses} full cycles. Wait on the final circle.`]),
        question(`升降机从第 ${floor} 层出发，每见一次金光上升 ${step} 层。闪 ${pulses} 次停在哪层？`,
          `Starting on floor ${floor}, the lift rises ${step} floors per gold flash. Where does it stop after ${pulses} flashes?`,
          [floor + step * pulses, step * pulses, floor + step * (pulses + 1)], ['总升高层数和起点相加。', 'Add the total rise to the starting floor.'],
          [`${floor} + ${step} × ${pulses} = ${floor + step * pulses}。`, `${floor} + ${step} × ${pulses} = ${floor + step * pulses}.`]),
        question(`锤头抬起后，三枚导晶依次归槽，每枚 ${slot} 秒，换槽 ${gap} 秒。锤头至少要抬起几秒？`,
          `With the hammer raised, slot three conduits in order. Each takes ${slot} s; switching sockets takes ${gap} s. Minimum seconds needed?`,
          [+(3 * slot + 2 * gap).toFixed(2), +(3 * slot).toFixed(2), +(3 * slot + 3 * gap).toFixed(2)],
          ['三次归槽，只用换两次。', 'Three insertions need only two switches.'],
          [`3 × ${slot} + 2 × ${gap} = ${(3 * slot + 2 * gap).toFixed(2)} 秒。`, `3 × ${slot} + 2 × ${gap} = ${(3 * slot + 2 * gap).toFixed(2)} seconds.`])
      ];
    }
  });

  add('lava-crystal-world', {
    id: 'npc_lava_bluewing', name: ['蓝翼', 'Bluewing'], role: ['荧光洞穴蝠', 'Glow Bat'],
    location: ['地心之心', 'Crystal Heart'],
    colors: [0x305ab8, 0x80eaff], emoji: '🦇', gameId: 'rule-weaver', task: ['找出晶环回声缺口', 'Find the break in the echo rule'],
    intro: [
      ['跟着我的蓝边飞一圈，别眨眼。晶环把光送了出去，却没送回来。', 'Follow my blue wingtips around the ring. It sent the light out but never brought it home.'],
      ['一面晶镜歪了。我们能用回声找到它吗？', 'One mirror is tilted. Could we find it by its echo?']
    ],
    lore: ['我出生时矿镇就亮着。我想，送你走的那一天，每扇窗也该亮着。', 'The town was glowing when I was born. I want every window glowing the day you leave, too.'],
    guide: ['我拍一下翅膀，石壁就拍一下。刚才有个地方没理我，陪我再飞一圈吧！', 'I flap, the wall flaps back. One spot ignored me. Come around once more?'],
    pause: ['我先挂在这里。倒过来看，矿车就像一条流动的星河。', 'I’ll hang here. Upside down, the carts are a river of stars.'],
    clear: [
      ['绕完一圈，起点那颗蓝光又亮了。', 'A full circle! The blue light at the start is shining again.'],
      ['缺口就在回声最弱的地方。试着转转镜片。', 'The weakest echo marks the gap. Try turning the mirror.'],
      ['看！试送的光沿原路回家了。这面「回光镜片」交给你。', 'Look! The test beam went home along its own path. The Return Mirror is yours.']
    ],
    gift: ['clue_lava_mirror', '回光镜片', 'Return Mirror', '修正缺口处的晶镜，测试光就能回到矿镇。开启虫洞也不能熄灭家里的灯。', 'The corrected mirror sends the test beam home. Opening the wormhole must not put out the town’s lights.'],
    questions(d) {
      const count = [4, 6, 8, 12, 18, 24][d], turn = 360 / count;
      const input = [10, 20, 40, 60, 80, 120][d], loss = [3, 7, 12, 19, 23, 36][d];
      const tilt = [2, 4, 7, 12, 22.5, 37.5][d];
      return [
        question(`蓝翼沿晶环飞一周共 360°，经过 ${count} 段等长圆弧。每段转几度？`,
          `Bluewing flies 360° around a ring of ${count} equal arcs. How many degrees per arc?`,
          [turn, turn * 2, 360 - turn], ['把整圈平分。', 'Divide a full circle equally.'],
          [`360° ÷ ${count} = ${turn}°。`, `360° ÷ ${count} = ${turn}°.`]),
        question(`每段发出 ${input} 单位声波，A、B、C 分别损失 ${loss - 1}、${loss}、${loss + 2}。最弱的回声还剩多少单位？`,
          `Each section gets ${input} sound units. A, B, C lose ${loss - 1}, ${loss}, ${loss + 2} respectively. How many units remain in the weakest echo?`,
          [input - loss - 2, input - loss, input - loss + 1], ['损失最多的地方回声最弱。', 'The greatest loss leaves the weakest echo.'],
          [`C 只剩 ${input} − ${loss + 2} = ${input - loss - 2}。`, `C has just ${input} − ${loss + 2} = ${input - loss - 2} left.`]),
        question(`镜片转 1°，反射光同向转 2°。光束向右偏 ${tilt * 2}°，镜片该怎么调才能照回矿镇？`,
          `Turning a mirror 1° turns the reflected beam 2° the same way. The beam misses town by ${tilt * 2}° to the right. How should we turn the mirror?`,
          [[`左转 ${tilt}°`, `Left ${tilt}°`], [`右转 ${tilt}°`, `Right ${tilt}°`], [`左转 ${tilt * 2}°`, `Left ${tilt * 2}°`]],
          ['方向相反，镜片只需转偏差的一半。', 'Reverse the error with half as much mirror rotation.'],
          [`左转 ${tilt}°，光束向左转 ${tilt * 2}°。`, `${tilt}° left turns the beam ${tilt * 2}° left.`])
      ];
    }
  });

  add('alpha-world', {
    id: 'npc_alpha_reed', name: ['芽弦', 'Reed'], role: ['听风人', 'Wind Listener'],
    location: ['迎风林冠', 'Windward Canopy'],
    colors: [0x237763, 0xd3f3b4], emoji: '🍃', gameId: 'bridge-architect', task: ['跨过重叠回声', 'Bridge the repeating echoes'],
    intro: [
      ['「西岸，你们还在吗？」你也听见了吗，{hero}？我耳边的叶片认得那个声音。', '“West Bank, are you still there?” Did you hear it too, {hero}? The leaf by my ear knows that voice.'],
      ['是小汐！你们给她回过信吗？', 'It’s Xiaoxi! Did you ever answer her?'],
      ['我们每年都回信。每年，回来的声音都比上一次响一倍。后来守林人只好把整座森林的耳朵合上。', 'We answered every year. Every year the voice that came back was twice as loud. In the end the keeper had to close the ears of the entire forest.']
    ],
    lore: ['把叶片贴在耳边，连树背面的雨都听得见。留一片给地心那只想见风的蜗牛吧。', 'Hold a leaf to your ear and hear the rain behind the tree. Save one for the snail below who wants to meet the wind.'],
    guide: ['先记三片叶子最早响起的时刻，同一个声音第二次来就是回响。', 'Note the first time each leaf sings. The second copy is an echo.'],
    pause: ['我们可以不说话。等那片叶子翻过来，你就听得见树背面的雨。', 'We don’t have to talk. When that leaf turns over, you’ll hear the rain behind the tree.'],
    clear: [
      ['三片叶子的先后顺序记下了。', 'We have the order of the three leaves.'],
      ['现在重复的声音过不来了。把空叶子举高些。', 'The repeats can’t cross now. Hold the blank leaf up high.'],
      ['慢山听到的第一阵风里，没有谁替风说话。收好「风的原声」。', 'No one speaks over Slowhill’s first breeze. Keep Wind Alone safe.']
    ],
    gift: ['clue_alpha_wind', '风的原声', 'Wind Alone', '去掉重复的声音，在空白里录下一缕纯净的风。返航时带给慢山。', 'With the repeats gone, I recorded a breath of wind in the gap. Bring it back to Slowhill.'],
    questions(d) {
      const t = [1, 4, 8, 13, 25, 42][d], delta = [1, 3, 5, 1.5, 0.75, 0.125][d];
      const times = [t + delta, t + 2 * delta, t];
      const order = ['C → A → B', 'B → C → A', 'A → B → C'];
      const copies = d + 1, groups = 2 + d;
      const stop = [3, 8, 15, 18.5, 33.25, 55.75][d], echo = [1, 2, 4, 1.5, 0.75, 0.625][d];
      return [
        question(`三片风叶 A、B、C 分别在第 ${times.join('、')} 秒响起。先后顺序是？`,
          `Wind leaves A, B, C sound at ${times.join(', ')} seconds respectively. Which order do you hear?`,
          order, ['从最小的时间开始。', 'Start with the earliest time.'],
          [`${t}、${t + delta}、${t + 2 * delta} 秒，依次是 C、A、B。`, `At ${t}, ${t + delta}, ${t + 2 * delta} seconds we hear C, A, B.`]),
        question(`三片叶子各唱 ${groups} 声，每声另有 ${copies} 道回声。排除全部回声后还剩几声？`,
          `Each of three leaves sings ${groups} notes with ${copies} additional echoes per note. How many notes remain after filtering?`,
          [3 * groups, 3 * groups * (copies + 1), groups], ['只保留每个音的第一次。', 'Keep only the first copy of each note.'],
          [`原声为 3 × ${groups} = ${3 * groups} 声。`, `There are 3 × ${groups} = ${3 * groups} original notes.`]),
        question(`人声在第 ${stop} 秒结束，回响再持续 ${echo} 秒。想给慢山录下第一缕纯风，最早第几秒开始？`,
          `Speech ends at ${stop} s and echoes last ${echo} s longer. When can you start recording the very first wind alone for Slowhill?`,
          [stop + echo, stop, stop + echo * 2], ['等人声和余音都消失，不要再多等一轮。', 'Let both speech and its echo end, without waiting another round.'],
          [`${stop} + ${echo} = ${stop + echo} 秒，此时只剩风。`, `At ${stop} + ${echo} = ${stop + echo} s, only wind remains.`])
      ];
    }
  });

  add('alpha-world', {
    id: 'npc_alpha_pip', name: ['禾灯', 'Pip'], role: ['育种师', 'Seed Keeper'],
    location: ['浮露苗圃', 'Floating Dew Nursery'],
    colors: [0x507e2d, 0xffdc82], emoji: '🌱', gameId: 'pipe-network', task: ['把五色星灯接入苗圃', 'Channel five colours to the nursery'],
    intro: [
      ['{hero}，帮我托住这颗露珠。里面五个小家伙睡得正香。', 'Hold this dewdrop for me, {hero}. Five little ones are asleep inside.'],
      ['它们身上的光纹，和矿镇迎客灯的颜色一模一样！', 'Their markings are the exact colours of the town’s Welcome Lantern!'],
      ['那就把那晚的星空排给它们看吧。等它们自己睁开眼。', 'Show them how the stars looked that night. Let them open their eyes in their own time.']
    ],
    lore: ['林冠张开时，星息花会落下几片花瓣。捡落下的就好，花上还有小客人在睡觉。', 'The canopy opens and Starbreath Blooms drop petals. Gather only fallen ones. Small guests are sleeping in the flowers.'],
    guide: ['种子记得五种光。你见过这些光的主人，哪一种喜欢一蹦一跳地走路？', 'The seeds remember five lights. You met their owners. Which one likes to hop?'],
    pause: ['那我们等露珠自己飘过来。苗圃里最不缺的就是时间。', 'Let’s wait for the dew to float our way. There’s plenty of time in a nursery.'],
    clear: [
      ['五颗都在这里，一颗也没惊醒。', 'All five here, not one woken.'],
      ['粉紫、薄荷绿、橙红、蓝、金……星灯亮了。别催它们。', 'Violet, mint, orange, blue, gold … the lantern is lit. Let them sleep.'],
      ['最后一片芽也展开了！「我们在听」。把这盏「五色芽灯」带给古树吧。', 'The last shoot opened! “We’re listening.” Take the Five-Colour Seed Lamp to the Elder.']
    ],
    gift: ['clue_alpha_lamp', '五色芽灯', 'Five-Colour Seed Lamp', '矿镇五种光唤醒了小芽。让它们按自己的节奏展开，灯上显出「我们在听」。', 'Five cavern lights woke the shoots. As they opened at their own pace, the lamp read “We’re listening.”'],
    questions(d) {
      const marks = [2, 4, 7, 12, 18, 27][d], n = [3, 9, 12, 21, 35, 48][d];
      const colours = [['粉紫', 'Violet'], ['薄荷绿', 'Mint'], ['橙红', 'Orange'], ['蓝', 'Blue'], ['金', 'Gold']];
      const index = (n - 1) % 5;
      const last = [5, 8, 15, 22, 36, 54][d];
      const sprouts = [last - 4, last, last - 3, last - 1, last - 2];
      return [
        question(`五颗种子各有 ${marks} 道光纹，四颗已看清。第五颗还藏着 ${marks - 1} 道。目前能看到几道？`,
          `Each of five seeds has ${marks} markings. Four seeds are clear; the fifth hides ${marks - 1} markings. How many are visible?`,
          [4 * marks + 1, 5 * marks, 4 * marks], ['第五颗还有一道看得见。', 'One mark is visible on the fifth.'],
          [`4 × ${marks} + 1 = ${4 * marks + 1} 道。`, `4 × ${marks} + 1 = ${4 * marks + 1} visible marks.`]),
        question(`星灯从第 1 盏起按粉紫、薄荷绿、橙红、蓝、金循环。第 ${n} 盏接哪种光？`,
          `Starting at 1, lanterns repeat violet, mint, orange, blue, gold. Which light feeds lantern ${n}?`,
          [colours[index], colours[(index + 1) % 5], colours[(index + 4) % 5]],
          ['每五盏一组，第五盏是金色。', 'Group by fives. The fifth is gold.'],
          [`第 ${n} 盏在本组第 ${index + 1} 位，是${colours[index][0]}色。`, `Lantern ${n} is number ${index + 1} in its group: ${colours[index][1]}.`]),
        question(`五颗种子同时开始，发芽分别需 ${sprouts.join('、')} 分钟。不催芽，最早几分钟能读完整的「我们在听」？`,
          `The seeds start together and sprout after ${sprouts.join(', ')} minutes. Without rushing them, when can we read the whole “We’re listening”?`,
          [last, last - 2, last * 5 - 10], ['种子同时生长，要等最后一颗。', 'They grow together. Wait for the last one.'],
          [`最慢的一颗需要 ${last} 分钟。`, `The last seed needs ${last} minutes.`])
      ];
    }
  });

  add('alpha-world', {
    id: 'npc_alpha_ring', name: ['望年', 'Elder Ring'], role: ['年轮档案员', 'Growth Ring Archivist'],
    location: ['回音树海', 'Echo Grove'],
    colors: [0x805b39, 0xedd29b], emoji: '🪵', gameId: 'rule-weaver', task: ['按停顿分离自动回击', 'Separate retaliation from greetings'],
    intro: [
      ['年轮里的信会染指尖。看，这根是东岸的橘色，那根是西岸的海蓝。', 'Letters stain my fingers. This orange is East Bank, that sea blue is West.'],
      ['怎么两根手指到了这里，就变成同一种刺眼的白？', 'Why do both fingers turn the same dazzling white here?'],
      ['战械开始替两岸回话了。咱们把他们自己说的最后一句找回来。', 'The engine took over the conversation. Let’s find the last words the banks spoke for themselves.']
    ],
    lore: ['档案里最短的一封信，只有一声钟响。为了等它的下半句，我给它留了一整圈年轮。', 'Our shortest letter is a single chime. I saved an entire growth ring for its second half.'],
    guide: ['由外往里找最后的双色年轮。人的问候会停下来等，机器的回击不会。', 'Read inward to the last two-colour ring. A person pauses for a reply. The engine never waits.'],
    pause: ['我用落叶替你夹住这一页。下次还从这里读。', 'I’ll mark the page with a fallen leaf. We can start here next time.'],
    clear: [
      ['年轮里还有两岸各自的颜色。', 'Here are the two colours, still distinct.'],
      ['把没有停顿的回击划到旁边。现在听得见那声钟了。', 'Set the automatic replies aside. Now the bell is clear.'],
      ['小汐的钟声后面，终于接上澜音的「未寄出的回信」。至于回不回，由对岸决定。', 'Lanyin’s Unsent Letter finally follows Xiaoxi’s bell. Whether to answer is up to the other bank.']
    ],
    gift: ['clue_alpha_letter', '未寄出的回信', 'The Unsent Letter', '把澜音的问候接在小汐的钟声后，留一段空白，请远方的朋友自己选择是否回答。', 'I placed Lanyin’s greeting after Xiaoxi’s chime and left space for our distant friends to decide whether to answer.'],
    questions(d) {
      const outer = [9, 17, 35, 126, 302, 1204][d], white = [2, 4, 9, 28, 75, 218][d];
      const pause = [2, 3, 4, 1.5, 0.75, 0.375][d], end = [3, 6, 9, 14, 26, 47][d];
      return [
        question(`从中心向外编号。最外是第 ${outer} 圈，最后 ${white} 圈全白，再往里就是两岸最后的留言。在哪一圈？`,
          `Rings are numbered outwards. Ring ${outer} is outermost. The last ${white} rings are white. Which ring just inside holds the banks’ last words?`,
          [outer - white, outer - white + 1, outer + white], ['从最外圈向内倒数白色的圈数。', 'Count back by the number of white rings.'],
          [`第 ${outer} − ${white} = ${outer - white} 圈还保留双色。`, `Ring ${outer} − ${white} = ${outer - white} still has both colours.`]),
        question(`问候后至少停 ${pause} 秒，否则就是自动回击。录音在第 ${end} 秒结束，下一声最早第几秒才符合问候规则？`,
          `A greeting leaves at least ${pause} s; shorter gaps mark automatic retaliation. A recording ends at ${end} s. What is the earliest valid next start?`,
          [end + pause, end, end + 2 * pause], ['在结束时刻加上最短停顿。', 'Add the minimum silence to the end time.'],
          [`${end} + ${pause} = ${end + pause} 秒。`, `${end} + ${pause} = ${end + pause} seconds.`]),
        question(`小汐的钟声到第 ${end} 秒结束，澜音的问候长 ${pause} 秒。哪种剪接既按顺序又让对方自己选择回答？`,
          `Xiaoxi’s chime ends at ${end} s. Lanyin’s greeting lasts ${pause} s. Which edit preserves the order and allows a choice?`,
          [[`第 ${end} 秒接问候，然后静候`, `Add the greeting at ${end} s, then wait`], [`第 ${end - pause} 秒叠上问候`, `Overlay the greeting at ${end - pause} s`], [`第 ${end + pause} 秒起循环催答`, `Demand a reply on loop from ${end + pause} s`]],
          ['不要盖住钟声，也不替收信人决定。', 'Do not drown out the bell or decide for the recipient.'],
          [`第 ${end + pause} 秒问候说完，余下的时间留给对岸。`, `The greeting ends at ${end + pause} s. The remaining time belongs to the other bank.`])
      ];
    }
  });

  add('alpha-world', {
    id: 'npc_alpha_bellfruit', name: ['铃果', 'Bellfruit'], role: ['小小传声员', 'Junior Messenger'],
    location: ['世界树下', 'Beneath the World Tree'],
    colors: [0xb7436b, 0xffd1a3], emoji: '🪈', gameId: 'illusion-spire', task: ['翻到传声叶的收听面', 'Turn the leaf to its listening side'],
    intro: [
      ['喂？喂？……整棵树都在学我说话。你认得哪一个才是我吗？', 'Hello? Hello? … The whole tree is copying me. Can you tell which voice is mine?'],
      ['我试试。你的叶笛好像拿反了。', 'I’ll try. I think your leaf whistle is upside down.'],
      ['一紧张就会这样！我有个问题想问东岸的孩子，只想让他们听一次。', 'I do that when I’m nervous! I have a question for the children of East Bank. I only want them to hear it once.']
    ],
    lore: ['我收集过好多问题。真要送出去的时候，最想问的倒是最小的那一个。', 'I collected so many questions. When it’s time to send one, the tiniest one matters most.'],
    guide: ['第一声后面跟着的是回声。叶子银面说话，绿面收听。', 'The first voice is mine. Echoes follow. Silver speaks; green listens.'],
    pause: ['那就先不录。我也得再想想，隔着这么远，只能问一句的话，我最想知道什么。', 'Let’s not record yet. I need to think, too. If I could ask just one thing across such a distance, what would it be?'],
    clear: [
      ['你认出我了！比回声还轻的就是我的嗓音。', 'You found me! My voice is softer than the echoes.'],
      ['绿面朝外，森林终于没有抢着回答我了。', 'Green side out. The forest stopped answering before I could finish.'],
      ['录好了。我们说好，等古树醒来，先听，再让这支叶笛只响一次。', 'Recorded. Promise me we’ll wait for the tree to wake, listen first, then let this whistle sound just once.']
    ],
    gift: ['clue_alpha_whistle', '只响一次的叶笛', 'Single-Note Leaf Whistle', '铃果的问题收在叶笛里。让古树重新听见森林，选择「先听」，把安静留给她。', 'Bellfruit’s question is safe in the whistle. Restore the Elder’s hearing and choose “Listen first.” Leave the silence for her.'],
    questions(d) {
      const note = [2, 5, 12, 10.5, 24.25, 38.625][d], delay = [1, 2, 3, 0.5, 0.25, 0.125][d];
      const flips = [3, 6, 11, 18, 49, 108][d], odd = flips % 2;
      return [
        question(`三声相同的「喂」出现在第 ${note + delay * 2}、${note}、${note + delay} 秒。回声来得晚，哪一秒是铃果本人的声音？`,
          `Identical hellos are logged at ${note + delay * 2}, ${note} and ${note + delay} seconds. Echoes arrive later. Which timestamp is Bellfruit herself?`,
          [note, note + delay, note + delay * 2], ['记录没有排序，先找最早的。', 'The log is unsorted. Find the earliest time.'],
          [`第 ${note} 秒才是原声。`, `The original voice arrived at ${note} s.`]),
        question(`传声叶开始银面朝外，每翻一次就换面。已经翻了 ${flips} 次，最少再翻几次才能让绿色收听面朝外？`,
          `The leaf starts silver side out and switches sides every flip. After ${flips} flips, how many more at minimum to show the green listening side?`,
          [1 - odd, odd, 2], ['两次翻转就回到原面。', 'Two flips restore the starting side.'],
          [odd ? '奇数次后已是绿面。' : '偶数次后仍是银面，再翻一次。', odd ? 'An odd number already shows green.' : 'An even number leaves silver. Flip once more.']),
        question(`叶笛录下 ${note} 秒的问题，整棵树又存了 ${flips} 份回声。怎样遵守和铃果的约定？`,
          `The whistle holds a ${note}-second question. The tree saves ${flips} extra copies. How do we keep our promise to Bellfruit?`,
          [[`等古树醒，先听，只播原声 ${note} 秒`, `Wait for the Elder, listen first, play only the original ${note} s`], [`立刻播放 ${flips + 1} 次`, `Play all ${flips + 1} copies now`], ['替她回答，再反复发送', 'Answer for her and keep sending']],
          ['问题属于铃果，等她和古树都准备好。', 'It’s her question. Wait for her and the tree to be ready.'],
          ['只保留一份原声，给远方的孩子留出回答的时间。', 'Keep one original and give the children time to answer.'])
      ];
    }
  });

  game.AgeQuizBank?.registerVoyageTrials?.(worlds);
  game.MiniGames?.registerVoyageTrials?.(worlds);
})(window.GHIBLI_RPG = window.GHIBLI_RPG || {});
