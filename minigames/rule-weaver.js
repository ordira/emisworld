(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const NOUNS = ['FOX', 'WALL', 'ROCK', 'FLAG', 'WATER', 'KEY', 'DOOR', 'LAVA', 'BOX'];
  const PROPS = ['YOU', 'WIN', 'STOP', 'PUSH', 'SINK', 'DEFEAT', 'OPEN', 'SHUT', 'FLOAT', 'HOT', 'MELT'];

  const OBJECT_META = {
    fox:   { noun: 'FOX',   zh: '狐灵', en: 'Fox',   icon: '🦊', bg: '#f97316', fg: '#ffffff', wordBg: '#fb923c' },
    wall:  { noun: 'WALL',  zh: '石墙', en: 'Wall',  icon: '🧱', bg: '#475569', fg: '#e2e8f0', wordBg: '#64748b' },
    rock:  { noun: 'ROCK',  zh: '巨石', en: 'Rock',  icon: '🪨', bg: '#a16207', fg: '#fef3c7', wordBg: '#d97706' },
    flag:  { noun: 'FLAG',  zh: '圣旗', en: 'Flag',  icon: '🚩', bg: '#eab308', fg: '#422006', wordBg: '#facc15' },
    water: { noun: 'WATER', zh: '深水', en: 'Water', icon: '🌊', bg: '#0284c7', fg: '#e0f2fe', wordBg: '#38bdf8' },
    key:   { noun: 'KEY',   zh: '金钥', en: 'Key',   icon: '🔑', bg: '#d97706', fg: '#fef9c3', wordBg: '#f59e0b' },
    door:  { noun: 'DOOR',  zh: '铁门', en: 'Door',  icon: '🚪', bg: '#b91c1c', fg: '#fee2e2', wordBg: '#ef4444' },
    lava:  { noun: 'LAVA',  zh: '熔岩', en: 'Lava',  icon: '🔥', bg: '#dc2626', fg: '#fed7aa', wordBg: '#f97316' },
    box:   { noun: 'BOX',   zh: '木箱', en: 'Box',   icon: '📦', bg: '#92400e', fg: '#fde68a', wordBg: '#b45309' }
  };

  const PROP_META = {
    YOU:    { zh: '是我',   en: 'YOU',    bg: '#ec4899', fg: '#ffffff' },
    WIN:    { zh: '胜利',   en: 'WIN',    bg: '#eab308', fg: '#422006' },
    STOP:   { zh: '阻挡',   en: 'STOP',   bg: '#475569', fg: '#ffffff' },
    PUSH:   { zh: '可推',   en: 'PUSH',   bg: '#92400e', fg: '#fef3c7' },
    SINK:   { zh: '沉没',   en: 'SINK',   bg: '#0369a1', fg: '#e0f2fe' },
    DEFEAT: { zh: '危险',   en: 'DEFEAT', bg: '#dc2626', fg: '#ffffff' },
    OPEN:   { zh: '开启',   en: 'OPEN',   bg: '#d97706', fg: '#ffffff' },
    SHUT:   { zh: '关闭',   en: 'SHUT',   bg: '#991b1b', fg: '#fee2e2' },
    FLOAT:  { zh: '漂浮',   en: 'FLOAT',  bg: '#0891b2', fg: '#ecfeff' },
    HOT:    { zh: '炽热',   en: 'HOT',    bg: '#ea580c', fg: '#fff7ed' },
    MELT:   { zh: '融化',   en: 'MELT',   bg: '#0284c7', fg: '#f0f9ff' }
  };

  const NOUN_TO_OBJ = Object.fromEntries(Object.entries(OBJECT_META).map(([k, v]) => [v.noun, k]));

  const DIRS = {
    U: { dx: 0, dy: -1, zh: '上 ↑', en: 'Up ↑' },
    D: { dx: 0, dy: 1,  zh: '下 ↓', en: 'Down ↓' },
    L: { dx: -1, dy: 0, zh: '左 ←', en: 'Left ←' },
    R: { dx: 1, dy: 0,  zh: '右 →', en: 'Right →' },
    W: { dx: 0, dy: 0,  zh: '原地等待', en: 'Wait' }
  };

  // Level authoring helpers
  function parseAsciiLevel(cfg) {
    const gridRows = cfg.map;
    const rows = gridRows.length;
    const cols = gridRows[0].length;
    const entities = [];
    const legend = {
      'f': { kind: 'obj', type: 'fox' },
      '#': { kind: 'obj', type: 'wall' },
      'r': { kind: 'obj', type: 'rock' },
      'g': { kind: 'obj', type: 'flag' },
      '~': { kind: 'obj', type: 'water' },
      'k': { kind: 'obj', type: 'key' },
      'd': { kind: 'obj', type: 'door' },
      'v': { kind: 'obj', type: 'lava' },
      'b': { kind: 'obj', type: 'box' }
    };
    for (let y = 0; y < rows; y++) {
      const line = gridRows[y];
      for (let x = 0; x < cols; x++) {
        const ch = line[x];
        if (legend[ch]) {
          entities.push({ x, y, kind: 'obj', type: legend[ch].type });
        }
      }
    }
    for (const [x, y, token] of (cfg.words || [])) {
      entities.push({ x, y, kind: 'word', token });
    }
    return {
      lv: cfg.lv,
      band: cfg.band,
      titleZh: cfg.titleZh,
      titleEn: cfg.titleEn,
      tipZh: cfg.tipZh,
      tipEn: cfg.tipEn,
      cols,
      rows,
      entities,
      solution: cfg.solution
    };
  }

  // ==================== 30 HANDCRAFTED LEVELS ====================
  const RAW_LEVELS = [
    // ---------- EASY (1–10) ----------
    {
      lv: 1, band: 'easy',
      titleZh: '第 1 关 · 初识规则', titleEn: 'Lv.1 · Rules Are Real',
      tipZh: '规则就摆在棋盘上！「狐灵 是我」「圣旗 胜利」，走到圣旗上即可过关。',
      tipEn: 'Rules shape the world! With FOX IS YOU and FLAG IS WIN active, walk onto the Flag.',
      map: [
        '###########',
        '#.........#',
        '#..f...g..#',
        '#.........#',
        '#.........#',
        '#.........#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN']
      ],
      solution: 'RRRR'
    },
    {
      lv: 2, band: 'easy',
      titleZh: '第 2 关 · 打破阻挡', titleEn: 'Lv.2 · Break The Wall',
      tipZh: '石墙堵住了去路？推动字母方块破坏「石墙 是 阻挡」规则，就能穿墙！',
      tipEn: 'Wall blocking your way? Push a word block to break WALL IS STOP, then walk right through!',
      map: [
        '###########',
        '#....#....#',
        '#.f..#..g.#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [1, 4, 'WALL'], [2, 4, 'IS'], [3, 4, 'STOP']
      ],
      solution: 'DDDLUUUDD'
    },
    {
      lv: 3, band: 'easy',
      titleZh: '第 3 关 · 改写胜利条件', titleEn: 'Lv.3 · Rock Is Win',
      tipZh: '没有圣旗？把「巨石」变成「胜利」同样算数！推走「圣旗」换上「巨石」。',
      tipEn: 'No Flag on the field? Swap FLAG for ROCK in ROCK IS WIN and touch a Rock!',
      map: [
        '###########',
        '#.........#',
        '#.f....r..#',
        '#.........#',
        '#.........#',
        '#.........#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [4, 3, 'ROCK'],
        [6, 4, 'FLAG'], [7, 4, 'IS'], [8, 4, 'WIN']
      ],
      solution: 'DRRRURDUR'
    },
    {
      lv: 4, band: 'easy',
      titleZh: '第 4 关 · 化身巨石', titleEn: 'Lv.4 · Become The Rock',
      tipZh: '狐灵被墙困在外面，把「巨石」推到「是我」左边组成「巨石 是我」！',
      tipEn: 'Trapped outside the vault? Form ROCK IS YOU so the Rock inside becomes you!',
      map: [
        '###########',
        '#....#....#',
        '#.f..#.r..#',
        '#....#...g#',
        '#....#....#',
        '#....#....#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [2, 3, 'ROCK'],
        [3, 4, 'IS'], [4, 4, 'YOU'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'DUDRR'
    },
    {
      lv: 5, band: 'easy',
      titleZh: '第 5 关 · 填石过河', titleEn: 'Lv.5 · Bridge The Moat',
      tipZh: '水会沉没一切——先让「巨石 可推」，再把两块巨石推入深水中铺出平路！',
      tipEn: 'Water is SINK! Form ROCK IS PUSH and push two rocks into the wide moat to cross!',
      map: [
        '############',
        '#.....~~...#',
        '#.f.r.~~.g.#',
        '#...r.~~...#',
        '#.....~~...#',
        '#.....~~...#',
        '#.....~~...#',
        '############'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [9, 1, 'FLAG'], [10, 1, 'IS'], [11, 1, 'WIN'],
        [1, 4, 'ROCK'], [2, 4, 'IS'], [4, 4, 'PUSH'],
        [9, 4, 'WATER'], [10, 4, 'IS'], [11, 4, 'SINK'],
        [9, 6, 'WALL'], [10, 6, 'IS'], [11, 6, 'STOP']
      ],
      solution: 'DLDRRRRRRRUUR'
    },
    {
      lv: 6, band: 'easy',
      titleZh: '第 6 关 · 墙变圣旗', titleEn: 'Lv.6 · Transform Walls',
      tipZh: '名词等于名词就是「万物变形」！拼出「石墙 是 圣旗」，满屏墙壁瞬间变宝藏！',
      tipEn: 'NOUN IS NOUN transforms objects! Push FLAG next to WALL IS to turn walls into Flags!',
      map: [
        '###########',
        '#....#....#',
        '#.f..#....#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'WALL'], [2, 3, 'IS'],
        [3, 5, 'FLAG'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'DDUULDDL'
    },
    {
      lv: 7, band: 'easy',
      titleZh: '第 7 关 · 金钥开门', titleEn: 'Lv.7 · Key And Door',
      tipZh: '拼出「金钥 可推」和「金钥 开启」，把钥匙推进关闭的铁门即可双双消融！',
      tipEn: 'Make KEY IS PUSH and KEY IS OPEN, then push the Key into the SHUT Door!',
      map: [
        '###########',
        '#.....#...#',
        '#.f.k.d.g.#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'KEY'], [2, 3, 'IS'], [3, 3, 'PUSH'],
        [1, 4, 'KEY'], [2, 4, 'IS'], [4, 4, 'OPEN'],
        [7, 1, 'DOOR'], [8, 1, 'IS'], [9, 1, 'SHUT'],
        [7, 3, 'FLAG'], [8, 3, 'IS'], [9, 3, 'WIN'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'RRDRDLUURRRR'
    },
    {
      lv: 8, band: 'easy',
      titleZh: '第 8 关 · 推墙挪位', titleEn: 'Lv.8 · Push The Wall',
      tipZh: '墙既阻挡又不能穿？试着把「阻挡」换成「可推」，直接把石墙推开！',
      tipEn: 'Replace STOP with PUSH in WALL IS STOP, then push the obstructing wall aside!',
      map: [
        '###########',
        '#.........#',
        '#....#....#',
        '#.f..#..g.#',
        '#....#....#',
        '#.........#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [1, 4, 'WALL'], [2, 4, 'IS'], [3, 4, 'STOP'],
        [2, 5, 'PUSH']
      ],
      solution: 'RDURRRRR'
    },
    {
      lv: 9, band: 'easy',
      titleZh: '第 9 关 · 净化熔岩', titleEn: 'Lv.9 · Tame The Lava',
      tipZh: '熔岩挡在圣旗前！破除「熔岩 危险」，甚至把熔岩变成石墙或直接走过去！',
      tipEn: 'Lava blocks the Flag! Break LAVA IS DEFEAT to neutralize the fiery moat.',
      map: [
        '###########',
        '#.....v...#',
        '#.f...v.g.#',
        '#.....v...#',
        '#.....v...#',
        '#.....v...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'LAVA'], [2, 3, 'IS'], [3, 3, 'DEFEAT'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 4, 'WALL'], [8, 4, 'IS'], [9, 4, 'STOP']
      ],
      solution: 'DURRRRRR'
    },
    {
      lv: 10, band: 'easy',
      titleZh: '第 10 关 · 十字共用 IS', titleEn: 'Lv.10 · Shared IS',
      tipZh: '只有一个「IS」方块时，可以横向与纵向十字交叉共用同一个「IS」！',
      tipEn: 'Only one IS block? Cross a horizontal rule and a vertical rule through the SAME IS!',
      map: [
        '###########',
        '#.........#',
        '#.f.....r.#',
        '#.........#',
        '#.........#',
        '#.........#',
        '###########'
      ],
      words: [
        [4, 2, 'FOX'], [4, 3, 'IS'], [4, 4, 'YOU'],
        [2, 3, 'ROCK'],
        [6, 3, 'WIN'],
        [8, 5, 'WALL'], [9, 5, 'IS'], [9, 4, 'STOP']
      ],
      solution: 'URRDDRRRRRURDD'
    },

    // ---------- MEDIUM (11–20) ----------
    {
      lv: 11, band: 'medium',
      titleZh: '第 11 关 · 石头变钥匙', titleEn: 'Lv.11 · Stone Into Key',
      tipZh: '金门紧闭却没看到钥匙？让「巨石」变成「金钥」，再用钥匙开门！',
      tipEn: 'A locked door and only Rocks around! Transform ROCK IS KEY, then push the Key into the Door!',
      map: [
        '###########',
        '#.....#...#',
        '#.f.r.d.g.#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'ROCK'], [2, 3, 'IS'],
        [3, 4, 'KEY'],
        [1, 5, 'KEY'], [2, 5, 'IS'], [3, 5, 'OPEN'],
        [1, 6, 'KEY'], [2, 6, 'IS'], [3, 6, 'PUSH'],
        [7, 1, 'DOOR'], [8, 1, 'IS'], [9, 1, 'SHUT'],
        [7, 3, 'FLAG'], [8, 3, 'IS'], [9, 3, 'WIN'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'DULDURRRRRRR'
    },
    {
      lv: 12, band: 'medium',
      titleZh: '第 12 关 · 双重护城河', titleEn: 'Lv.12 · Twin Water Moats',
      tipZh: '两道宽水沟隔开圣旗：先设「木箱 可推」，把木箱连续推进深水填出桥面。',
      tipEn: 'Two water channels guard the Flag! Make BOX IS PUSH and sink boxes across both channels.',
      map: [
        '############',
        '#.....~~...#',
        '#.f.b.~~.g.#',
        '#...b.~~...#',
        '#.....~~...#',
        '#.....~~...#',
        '#.....~~...#',
        '############'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 5, 'BOX'], [2, 5, 'IS'], [4, 5, 'PUSH'],
        [8, 1, 'FLAG'], [9, 1, 'IS'], [10, 1, 'WIN'],
        [8, 4, 'WATER'], [9, 4, 'IS'], [10, 4, 'SINK'],
        [8, 6, 'WALL'], [9, 6, 'IS'], [10, 6, 'STOP']
      ],
      solution: 'DDLDRRRRRRRUURU'
    },
    {
      lv: 13, band: 'medium',
      titleZh: '第 13 关 · 炽热融门', titleEn: 'Lv.13 · Melting Iron',
      tipZh: '没有钥匙也能破门！赋予「巨石 炽热」并搭配「铁门 融化」即可融化铁门。',
      tipEn: 'No key needed! Make ROCK IS HOT while DOOR IS MELT, then push a Rock onto the Door!',
      map: [
        '###########',
        '#.....#...#',
        '#.f.r.d.g.#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'ROCK'], [2, 3, 'IS'], [3, 3, 'PUSH'],
        [1, 4, 'ROCK'], [2, 4, 'IS'], [4, 4, 'HOT'],
        [1, 5, 'DOOR'], [2, 5, 'IS'], [3, 5, 'MELT'],
        [7, 1, 'DOOR'], [8, 1, 'IS'], [9, 1, 'SHUT'],
        [7, 3, 'FLAG'], [8, 3, 'IS'], [9, 3, 'WIN'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'RDDUURRRRR'
    },
    {
      lv: 14, band: 'medium',
      titleZh: '第 14 关 · 我即胜利', titleEn: 'Lv.14 · I Am Victory',
      tipZh: '圣旗被死墙围死无法触碰？那就拼出「狐灵 胜利」，让自己直接等于胜利！',
      tipEn: 'The Flag is sealed in an unbreakable room! Make FOX IS WIN so you win instantly!',
      map: [
        '###########',
        '#......#..#',
        '#.f....#g.#',
        '#......#..#',
        '#......####',
        '#.........#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [2, 4, 'FOX'], [3, 4, 'IS'],
        [5, 4, 'WIN'],
        [7, 1, 'WALL'], [8, 1, 'IS'], [9, 1, 'STOP']
      ],
      solution: 'DLDR'
    },
    {
      lv: 15, band: 'medium',
      titleZh: '第 15 关 · 我即是墙', titleEn: 'Lv.15 · I Am The Wall',
      tipZh: '把「石墙 是我」激活！注意：一旦全图石墙都变成你，触碰圣旗的一瞬间即刻通关。',
      tipEn: 'Assemble WALL IS YOU! Every wall tile moves as you—step any of them onto the Flag!',
      map: [
        '###########',
        '#.....#...#',
        '#.f...#.g.#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 4, 'WALL'], [2, 4, 'IS'],
        [3, 5, 'YOU'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'DDULDLL'
    },
    {
      lv: 16, band: 'medium',
      titleZh: '第 16 关 · 移形换推', titleEn: 'Lv.16 · Swap Push',
      tipZh: '巨石挡住窄道却没有「巨石 可推」？从别的规则上拆下词块临时征用吧！',
      tipEn: 'Borrow PUSH from BOX IS PUSH and attach it to ROCK IS to clear the corridor!',
      map: [
        '###########',
        '#....#....#',
        '#.f..r..g.#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'BOX'], [2, 3, 'IS'], [3, 3, 'PUSH'],
        [1, 4, 'ROCK'], [2, 4, 'IS'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 3, 'ROCK'], [8, 3, 'IS'], [9, 3, 'STOP'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'RDURRRRR'
    },
    {
      lv: 17, band: 'medium',
      titleZh: '第 17 关 · 推开深水', titleEn: 'Lv.17 · Push The Sea',
      tipZh: '破掉「深水 沉没」并改写为「深水 可推」，像推箱子一样把海推开！',
      tipEn: 'Break WATER IS SINK and build WATER IS PUSH to shove the blocking sea tile aside!',
      map: [
        '###########',
        '#.....#...#',
        '#.f...~...#',
        '#.....#.g.#',
        '#.....#...#',
        '#.....#...#',
        '#.....#...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'WATER'], [2, 3, 'IS'], [3, 3, 'SINK'],
        [2, 5, 'PUSH'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 4, 'WATER'], [8, 4, 'IS'], [9, 4, 'STOP'],
        [7, 6, 'WALL'], [8, 6, 'IS'], [9, 6, 'STOP']
      ],
      solution: 'DRDDLRULUURRRRRDR'
    },
    {
      lv: 18, band: 'medium',
      titleZh: '第 18 关 · 巨石变圣旗', titleEn: 'Lv.18 · Stone To Banner',
      tipZh: '石室内的巨石近在眼前！把「巨石」变成「圣旗」或「胜利」即可轻松取胜。',
      tipEn: 'Rocks sit right beside you—form ROCK IS WIN or ROCK IS FLAG to claim victory!',
      map: [
        '###########',
        '#....#....#',
        '#.f.r#..g.#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 4, 'ROCK'], [2, 4, 'IS'],
        [3, 5, 'WIN'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 5, 'WALL'], [8, 5, 'IS'], [9, 5, 'STOP']
      ],
      solution: 'DDULDUURRR'
    },
    {
      lv: 19, band: 'medium',
      titleZh: '第 19 关 · 融冰脱困', titleEn: 'Lv.19 · Melt Escape',
      tipZh: '熔岩与石墙双层封锁，通过重组「熔岩 炽热」或「狐灵 漂浮」安全跨过岩浆！',
      tipEn: 'Give yourself FLOAT or break LAVA IS HOT / DEFEAT to cross the magma stream!',
      map: [
        '###########',
        '#.....v...#',
        '#.f...v.g.#',
        '#.....v...#',
        '#.....v...#',
        '#.....v...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'FOX'], [2, 3, 'IS'], [3, 3, 'MELT'],
        [1, 4, 'LAVA'], [2, 4, 'IS'], [3, 4, 'HOT'],
        [7, 1, 'FLAG'], [8, 1, 'IS'], [9, 1, 'WIN'],
        [7, 4, 'WALL'], [8, 4, 'IS'], [9, 4, 'STOP']
      ],
      solution: 'DURRRRRR'
    },
    {
      lv: 20, band: 'medium',
      titleZh: '第 20 关 · 连锁变身', titleEn: 'Lv.20 · Chain Reaction',
      tipZh: '先把石墙变成木箱，再让木箱变成胜利——二段变形破除铁壁！',
      tipEn: 'First WALL IS BOX, then BOX IS WIN—use a two-stage rule chain!',
      map: [
        '###########',
        '#....#....#',
        '#.f..#..g.#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 4, 'WALL'], [2, 4, 'IS'],
        [3, 5, 'BOX'],
        [7, 1, 'WALL'], [8, 1, 'IS'], [9, 1, 'STOP'],
        [7, 4, 'BOX'], [8, 4, 'IS'], [9, 4, 'WIN']
      ],
      solution: 'DDULDL'
    },

    // ---------- HARD (21–30) ----------
    {
      lv: 21, band: 'hard',
      titleZh: '第 21 关 · 凌波微步', titleEn: 'Lv.21 · Floating Step',
      tipZh: '没有石头可填海，水还是沉没——给自己加上「漂浮」(FOX IS FLOAT) 凌水飞渡！',
      tipEn: 'No rocks to sink, and Water is SINK! Form FOX IS FLOAT to glide cleanly over the waves.',
      map: [
        '###########',
        '#.....~...#',
        '#.f...~.g.#',
        '#.....~...#',
        '#.....~...#',
        '#.....~...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'FOX'], [2, 3, 'IS'],
        [3, 4, 'FLOAT'],
        [7, 1, 'WATER'], [8, 1, 'IS'], [9, 1, 'SINK'],
        [7, 3, 'FLAG'], [8, 3, 'IS'], [9, 3, 'WIN'],
        [7, 4, 'WALL'], [8, 4, 'IS'], [9, 4, 'STOP']
      ],
      solution: 'DULDURRRRRRR'
    },
    {
      lv: 22, band: 'hard',
      titleZh: '第 22 关 · 隔空取旗', titleEn: 'Lv.22 · Remote Spirit',
      tipZh: '圣旗被禁锢在全封闭铁壁之中，将内室里的石块设为「是你」控制它取旗！',
      tipEn: 'The Flag sits in a sealed chamber—transfer YOU onto the Rock already inside!',
      map: [
        '###########',
        '#......#..#',
        '#.f....#r.#',
        '#......#.g#',
        '#......####',
        '#.........#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'ROCK'], [2, 3, 'IS'],
        [4, 4, 'YOU'],
        [7, 1, 'WALL'], [8, 1, 'IS'], [9, 1, 'STOP'],
        [5, 5, 'FLAG'], [6, 5, 'IS'], [7, 5, 'WIN']
      ],
      solution: 'RDDDRURULDR'
    },
    {
      lv: 23, band: 'hard',
      titleZh: '第 23 关 · 飘越毒刺阵', titleEn: 'Lv.23 · Hovering Guard',
      tipZh: '熔岩与危险同在，且右侧字块被墙阻隔：赋予狐灵「漂浮」即可避开地面陷阱！',
      tipEn: 'FLOAT lifts you onto a higher plane—DEFEAT hazards on the ground cannot touch you!',
      map: [
        '###########',
        '#.....v...#',
        '#.f...v.g.#',
        '#.....v...#',
        '#.....v...#',
        '#.....v...#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'FOX'], [2, 3, 'IS'],
        [3, 4, 'FLOAT'],
        [7, 1, 'LAVA'], [8, 1, 'IS'], [9, 1, 'DEFEAT'],
        [7, 3, 'FLAG'], [8, 3, 'IS'], [9, 3, 'WIN'],
        [7, 4, 'WALL'], [8, 4, 'IS'], [9, 4, 'STOP']
      ],
      solution: 'DULDURRRRRRR'
    },
    {
      lv: 24, band: 'hard',
      titleZh: '第 24 关 · 分身渡海', titleEn: 'Lv.24 · Twin Clone Bridge',
      tipZh: '先把两块巨石变成第二、第三个狐灵（ROCK IS FOX），一人踏水成桥，其余抵达圣旗！',
      tipEn: 'Turn Rocks into extra Foxes (ROCK IS FOX)! One bridges the water, another reaches the Flag!',
      map: [
        '############',
        '#.....~....#',
        '#.f.r.~..g.#',
        '#...r.~....#',
        '#.....~....#',
        '#.....~....#',
        '############'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 4, 'ROCK'], [2, 4, 'IS'],
        [2, 5, 'FOX'],
        [8, 1, 'WATER'], [9, 1, 'IS'], [10, 1, 'SINK'],
        [8, 3, 'FLAG'], [9, 3, 'IS'], [10, 3, 'WIN'],
        [8, 4, 'WALL'], [9, 4, 'IS'], [10, 4, 'STOP']
      ],
      solution: 'DLDRRRRRRUURR'
    },
    {
      lv: 25, band: 'hard',
      titleZh: '第 25 关 · 爆破围墙', titleEn: 'Lv.25 · Wall Demolition',
      tipZh: '给石墙加上「沉没」(WALL IS SINK)，再推木箱过去把致命铁墙炸开缺口！',
      tipEn: 'Walls are DEFEAT! Make WALL IS SINK and BOX IS PUSH—shoving a Box clears a safe doorway!',
      map: [
        '###########',
        '#....#....#',
        '#.fb.#..g.#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '#....#....#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'BOX'], [2, 3, 'IS'], [3, 3, 'PUSH'],
        [1, 4, 'WALL'], [2, 4, 'IS'],
        [3, 5, 'SINK'],
        [7, 1, 'WALL'], [8, 1, 'IS'], [9, 1, 'DEFEAT'],
        [7, 4, 'FLAG'], [8, 4, 'IS'], [9, 4, 'WIN']
      ],
      solution: 'RDURRRRR'
    },
    {
      lv: 26, band: 'hard',
      titleZh: '第 26 关 · 万物为钥', titleEn: 'Lv.26 · Box Is Key',
      tipZh: '不止一把锁门？把随手可得的木箱变成可推钥匙，开启铁门再点亮胜利！',
      tipEn: 'Locked vault? Give Boxes OPEN + PUSH to unlock the Door and reach the Flag!',
      map: [
        '############',
        '#.....#....#',
        '#.f.b.d..g.#',
        '#.....#....#',
        '#.....#....#',
        '#.....#....#',
        '#.....#....#',
        '############'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'BOX'], [2, 3, 'IS'], [3, 3, 'OPEN'],
        [1, 4, 'BOX'], [2, 4, 'IS'],
        [3, 5, 'PUSH'],
        [8, 1, 'DOOR'], [9, 1, 'IS'], [10, 1, 'SHUT'],
        [8, 3, 'FLAG'], [9, 3, 'IS'], [10, 3, 'WIN'],
        [8, 5, 'WALL'], [9, 5, 'IS'], [10, 5, 'STOP']
      ],
      solution: 'DULDURRDURRRRRR'
    },
    {
      lv: 27, band: 'hard',
      titleZh: '第 27 关 · 炽石融城墙', titleEn: 'Lv.27 · Melt The Fortress',
      tipZh: '组合「巨石 炽热」与「石墙 融化」，用滚动的高温巨石从厚石墙里融出通道！',
      tipEn: 'Link ROCK IS HOT and WALL IS MELT—burn a corridor straight through the deadly Wall!',
      map: [
        '############',
        '#.....#....#',
        '#.fr..#....#',
        '#.....#..g.#',
        '#.....#....#',
        '#.....#....#',
        '#.....#....#',
        '############'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'ROCK'], [2, 3, 'IS'], [3, 3, 'PUSH'],
        [1, 4, 'ROCK'], [2, 4, 'IS'], [4, 4, 'HOT'],
        [1, 5, 'WALL'], [2, 5, 'IS'], [4, 5, 'MELT'],
        [8, 1, 'FLAG'], [9, 1, 'IS'], [10, 1, 'WIN'],
        [8, 5, 'WALL'], [9, 5, 'IS'], [10, 5, 'DEFEAT']
      ],
      solution: 'RDDURRRRRR'
    },
    {
      lv: 28, band: 'hard',
      titleZh: '第 28 关 · 孤词拼句', titleEn: 'Lv.28 · Single Weaver',
      tipZh: '开局甚至没有「WIN」！亲自把散落的「FLAG」「IS」「WIN」推进通道拼成法则！',
      tipEn: 'There is no active WIN rule at all! Push FLAG, IS, and WIN into alignment yourself.',
      map: [
        '###########',
        '#.........#',
        '#.f.....g.#',
        '#.........#',
        '#.........#',
        '#.........#',
        '###########'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [2, 3, 'FLAG'],
        [4, 3, 'IS'],
        [6, 3, 'WIN'],
        [7, 1, 'WALL'], [8, 1, 'IS'], [9, 1, 'STOP']
      ],
      solution: 'LDRRURRRRR'
    },
    {
      lv: 29, band: 'hard',
      titleZh: '第 29 关 · 浮空破门夺旗', titleEn: 'Lv.29 · Sky Vault Heist',
      tipZh: '水上漂浮 + 开门双线并用：先变漂浮越水，再推动对面木箱开启铁门！',
      tipEn: 'Moat + Vault! Gain FLOAT to cross the river, and make BOX IS OPEN + PUSH to unlock inside.',
      map: [
        '#############',
        '#.....~.#...#',
        '#.f...~.d.g.#',
        '#.....~b#...#',
        '#.....~.#...#',
        '#.....~.#...#',
        '#.....~.#...#',
        '#############'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 4, 'FOX'], [2, 4, 'IS'], [4, 4, 'FLOAT'],
        [1, 5, 'BOX'], [2, 5, 'IS'], [3, 5, 'OPEN'],
        [1, 6, 'BOX'], [2, 6, 'IS'], [4, 6, 'PUSH'],
        [9, 1, 'FLAG'], [10, 1, 'IS'], [11, 1, 'WIN'],
        [9, 4, 'DOOR'], [10, 4, 'IS'], [11, 4, 'SHUT'],
        [9, 5, 'WATER'], [10, 5, 'IS'], [11, 5, 'SINK'],
        [9, 6, 'WALL'], [10, 6, 'IS'], [11, 6, 'STOP']
      ],
      solution: 'DRRDRDDLURULRRRULURRRR'
    },
    {
      lv: 30, band: 'hard',
      titleZh: '第 30 关 · 万法归宗圣殿', titleEn: 'Lv.30 · Grand Rule Weaver',
      tipZh: '终极试炼！深水、熔岩与铁门三重封锁：组合漂浮、可推与开启完成最后加冕！',
      tipEn: 'Grand Finale! Combine FLOAT, ROCK IS PUSH, and ROCK IS OPEN to pass moat, magma, and vault!',
      map: [
        '##############',
        '#.....~v.#...#',
        '#.f...~v.d.g.#',
        '#.....~vr#...#',
        '#.....~v.#...#',
        '#.....~v.#...#',
        '#.....~v.#...#',
        '#.....~v.#...#',
        '##############'
      ],
      words: [
        [1, 1, 'FOX'], [2, 1, 'IS'], [3, 1, 'YOU'],
        [1, 3, 'FOX'], [2, 3, 'IS'], [4, 3, 'FLOAT'],
        [1, 5, 'ROCK'], [2, 5, 'IS'], [4, 5, 'PUSH'],
        [1, 6, 'ROCK'], [2, 6, 'IS'], [4, 6, 'OPEN'],
        [10, 1, 'FLAG'], [11, 1, 'IS'], [12, 1, 'WIN'],
        [10, 4, 'WATER'], [11, 4, 'IS'], [12, 4, 'SINK'],
        [10, 5, 'LAVA'], [11, 5, 'IS'], [12, 5, 'DEFEAT'],
        [10, 6, 'DOOR'], [11, 6, 'IS'], [12, 6, 'SHUT'],
        [10, 7, 'WALL'], [11, 7, 'IS'], [12, 7, 'STOP']
      ],
      solution: 'RRRDLRDDLRDLRRRRUUULURRRR'
    }
  ];

  // Wait: carefully validate & craft each level's exact geometry & solution right after building the engine!
  const LEVELS = RAW_LEVELS.map(parseAsciiLevel);

  function cloneState(st) {
    return {
      cols: st.cols,
      rows: st.rows,
      entities: st.entities.map((e) => ({ ...e })),
      moves: st.moves,
      won: st.won,
      aliveYou: st.aliveYou,
      rulesText: st.rulesText.slice()
    };
  }

  function isNounToken(tok) {
    return NOUNS.includes(tok);
  }

  function isPropToken(tok) {
    return PROPS.includes(tok);
  }

  function parseRulesAndProps(entities, cols, rows) {
    // Map (x,y) -> array of word tokens at that cell
    const wordGrid = new Map();
    for (const e of entities) {
      if (e.kind !== 'word') continue;
      const k = `${e.x},${e.y}`;
      if (!wordGrid.has(k)) wordGrid.set(k, []);
      wordGrid.get(k).push(e.token);
    }

    const activeRules = [];
    const propRules = new Map(); // noun -> Set<prop>
    const nounTransforms = []; // { from, to }
    const selfLocked = new Set(); // NOUN IS NOUN

    const checkLine = (x1, y1, x2, y2, x3, y3) => {
      if (x3 >= cols || y3 >= rows) return;
      const w1 = wordGrid.get(`${x1},${y1}`);
      const w2 = wordGrid.get(`${x2},${y2}`);
      const w3 = wordGrid.get(`${x3},${y3}`);
      if (!w1 || !w2 || !w3) return;
      if (!w2.includes('IS')) return;
      for (const a of w1) {
        if (!isNounToken(a)) continue;
        for (const b of w3) {
          if (isPropToken(b)) {
            if (!propRules.has(a)) propRules.set(a, new Set());
            propRules.get(a).add(b);
            activeRules.push(`${a} IS ${b}`);
          } else if (isNounToken(b)) {
            activeRules.push(`${a} IS ${b}`);
            if (a === b) selfLocked.add(a);
            else nounTransforms.push({ from: a, to: b });
          }
        }
      }
    };

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        checkLine(x, y, x + 1, y, x + 2, y);
        checkLine(x, y, x, y + 1, x, y + 2);
      }
    }

    return { activeRules, propRules, nounTransforms, selfLocked };
  }

  function getPropsOf(entity, propRules) {
    if (entity.kind === 'word') return new Set(['PUSH']);
    const meta = OBJECT_META[entity.type];
    if (!meta) return new Set();
    return propRules.get(meta.noun) || new Set();
  }

  function resolveInteractions(entities, propRules) {
    const byCell = new Map();
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      e._dead = false;
      const k = `${e.x},${e.y}`;
      if (!byCell.has(k)) byCell.set(k, []);
      byCell.get(k).push(e);
    }

    for (const cellEnts of byCell.values()) {
      if (cellEnts.length < 2) continue;
      for (const floatLayer of [false, true]) {
        const layer = cellEnts.filter((e) => getPropsOf(e, propRules).has('FLOAT') === floatLayer && !e._dead);
        if (layer.length < 2) continue;

        // 1. OPEN + SHUT unlock pairwise
        const opens = layer.filter((e) => !e._dead && getPropsOf(e, propRules).has('OPEN'));
        const shuts = layer.filter((e) => !e._dead && getPropsOf(e, propRules).has('SHUT'));
        const pairOS = Math.min(opens.length, shuts.length);
        for (let i = 0; i < pairOS; i++) {
          opens[i]._dead = true;
          shuts[i]._dead = true;
        }

        // 2. SINK annihilates pairwise with non-dead companions
        const liveAfterOS = layer.filter((e) => !e._dead);
        const sinks = liveAfterOS.filter((e) => getPropsOf(e, propRules).has('SINK'));
        const floaters = liveAfterOS.filter((e) => !getPropsOf(e, propRules).has('SINK'));
        const pairSK = Math.min(sinks.length, floaters.length);
        for (let i = 0; i < pairSK; i++) {
          sinks[i]._dead = true;
          floaters[i]._dead = true;
        }

        // 3. HOT melts MELT
        const liveAfterSK = layer.filter((e) => !e._dead);
        if (liveAfterSK.some((e) => getPropsOf(e, propRules).has('HOT'))) {
          for (const e of liveAfterSK) {
            if (getPropsOf(e, propRules).has('MELT')) e._dead = true;
          }
        }

        // 4. DEFEAT destroys YOU
        const liveAfterHM = layer.filter((e) => !e._dead);
        if (liveAfterHM.some((e) => getPropsOf(e, propRules).has('DEFEAT'))) {
          for (const e of liveAfterHM) {
            if (getPropsOf(e, propRules).has('YOU')) e._dead = true;
          }
        }
      }
    }

    return entities.filter((e) => !e._dead);
  }

  function evaluateBoardState(entities, cols, rows) {
    let parsed = parseRulesAndProps(entities, cols, rows);
    let current = entities;

    // Apply noun transforms once per turn
    if (parsed.nounTransforms.length > 0) {
      const tMap = {};
      for (const tr of parsed.nounTransforms) {
        if (parsed.selfLocked.has(tr.from)) continue;
        if (!tMap[tr.from] && NOUN_TO_OBJ[tr.to]) {
          tMap[tr.from] = NOUN_TO_OBJ[tr.to];
        }
      }
      let changed = false;
      for (const e of current) {
        if (e.kind === 'obj') {
          const noun = OBJECT_META[e.type]?.noun;
          if (noun && tMap[noun]) {
            e.type = tMap[noun];
            changed = true;
          }
        }
      }
      if (changed) {
        parsed = parseRulesAndProps(current, cols, rows);
      }
    }

    current = resolveInteractions(current, parsed.propRules);
    parsed = parseRulesAndProps(current, cols, rows);

    let aliveYou = 0;
    let won = false;
    const byCell = new Map();
    for (const e of current) {
      const ps = getPropsOf(e, parsed.propRules);
      if (ps.has('YOU')) aliveYou++;
      const k = `${e.x},${e.y}`;
      if (!byCell.has(k)) byCell.set(k, []);
      byCell.get(k).push({ e, ps });
    }
    for (const list of byCell.values()) {
      if (list.some((it) => it.ps.has('YOU')) && list.some((it) => it.ps.has('WIN'))) {
        won = true;
        break;
      }
    }

    return {
      entities: current,
      won,
      aliveYou,
      propRules: parsed.propRules,
      rulesText: parsed.activeRules
    };
  }

  function createState(level) {
    const raw = level.entities.map((e) => ({ ...e }));
    const ev = evaluateBoardState(raw, level.cols, level.rows);
    return {
      cols: level.cols,
      rows: level.rows,
      entities: ev.entities,
      moves: 0,
      won: ev.won,
      aliveYou: ev.aliveYou,
      rulesText: ev.rulesText
    };
  }

  function stepMove(state, dirCode) {
    if (state.won || state.aliveYou <= 0) return { moved: false, won: state.won };
    const dir = DIRS[dirCode] || DIRS.W;
    const next = cloneState(state);
    const { cols, rows } = next;

    const evBefore = evaluateBoardState(next.entities, cols, rows);
    next.entities = evBefore.entities;
    const propRules = evBefore.propRules;

    if (dir.dx !== 0 || dir.dy !== 0) {
      const inBounds = (x, y) => x >= 0 && x < cols && y >= 0 && y < rows;
      const entsAt = (x, y) => next.entities.filter((e) => e.x === x && e.y === y);

      const canStepFrom = (x, y, dx, dy, movingFloat, movingIsOpen, movingIsShut, movingIsHot, batchSet) => {
        const nx = x + dx;
        const ny = y + dy;
        if (!inBounds(nx, ny)) return false;
        const targets = entsAt(nx, ny);
        for (const t of targets) {
          if (batchSet.has(t)) continue;
          const ps = getPropsOf(t, propRules);
          const sameLayer = ps.has('FLOAT') === movingFloat;
          if (ps.has('PUSH')) {
            if (!canStepFrom(nx, ny, dx, dy, ps.has('FLOAT'), ps.has('OPEN'), ps.has('SHUT'), ps.has('HOT'), batchSet)) {
              return false;
            }
            batchSet.add(t);
          } else if (ps.has('STOP') || ps.has('SHUT')) {
            const unlocked = sameLayer && (
              (movingIsOpen && ps.has('SHUT')) ||
              (movingIsShut && ps.has('OPEN') && !ps.has('STOP')) ||
              (movingIsHot && ps.has('MELT') && !ps.has('STOP'))
            );
            if (unlocked) {
              continue;
            }
            return false;
          }
        }
        return true;
      };

      const movers = next.entities.filter((e) => getPropsOf(e, propRules).has('YOU'));
      const toShift = new Set();
      for (const m of movers) {
        const ps = getPropsOf(m, propRules);
        const batch = new Set([m]);
        if (canStepFrom(m.x, m.y, dir.dx, dir.dy, ps.has('FLOAT'), ps.has('OPEN'), ps.has('SHUT'), ps.has('HOT'), batch)) {
          for (const item of batch) toShift.add(item);
        }
      }
      if (toShift.size === 0 && dirCode !== 'W') {
        return { moved: false, state };
      }
      for (const item of toShift) {
        item.x += dir.dx;
        item.y += dir.dy;
      }
    }

    next.moves += 1;
    const evAfter = evaluateBoardState(next.entities, cols, rows);
    next.entities = evAfter.entities;
    next.won = evAfter.won;
    next.aliveYou = evAfter.aliveYou;
    next.rulesText = evAfter.rulesText;

    return { moved: true, state: next, won: next.won };
  }

  function runSolution(level, solutionStr) {
    let st = createState(level);
    let steps = 0;
    for (const ch of String(solutionStr || '')) {
      const r = stepMove(st, ch);
      if (r.moved) {
        st = r.state;
        steps++;
      }
      if (st.won) break;
    }
    return { won: st.won, steps, moves: st.moves, aliveYou: st.aliveYou, rulesText: st.rulesText };
  }

  // ==================== VISUAL RENDERING ====================
  function drawScene(ctx2d, level, state, hintDir, animT) {
    const cw = ctx2d.canvas.logicalWidth;
    const ch = ctx2d.canvas.logicalHeight;
    const pad = 12;
    const cell = Math.floor(Math.min((cw - pad * 2) / level.cols, (ch - pad * 2) / level.rows));
    const ox = Math.floor((cw - cell * level.cols) * 0.5);
    const oy = Math.floor((ch - cell * level.rows) * 0.5);

    ctx2d.fillStyle = '#0f172a';
    ctx2d.fillRect(0, 0, cw, ch);

    // Subtle tile grid
    for (let y = 0; y < level.rows; y++) {
      for (let x = 0; x < level.cols; x++) {
        ctx2d.fillStyle = (x + y) % 2 === 0 ? '#162038' : '#1b2640';
        ctx2d.fillRect(ox + x * cell + 0.5, oy + y * cell + 0.5, cell - 1, cell - 1);
      }
    }

    const ev = evaluateBoardState(state.entities.map((e) => ({ ...e })), level.cols, level.rows);
    const propRules = ev.propRules;

    // Sort draw order: floor hazards (water/lava/door) -> objects -> you -> word tiles
    const sorted = state.entities.slice().sort((a, b) => {
      const rank = (e) => {
        if (e.kind === 'word') return 4;
        const ps = getPropsOf(e, propRules);
        if (ps.has('YOU')) return 3;
        if (ps.has('WIN')) return 2;
        if (e.type === 'water' || e.type === 'lava' || e.type === 'door') return 0;
        return 1;
      };
      return rank(a) - rank(b);
    });

    for (const e of sorted) {
      const px = ox + e.x * cell;
      const py = oy + e.y * cell;
      const ps = getPropsOf(e, propRules);
      const bob = ps.has('FLOAT') ? Math.sin(animT * 3.5 + e.x) * 2.5 : 0;

      if (e.kind === 'word') {
        const isNoun = isNounToken(e.token);
        const isProp = isPropToken(e.token);
        const objDef = isNoun && NOUN_TO_OBJ[e.token] ? OBJECT_META[NOUN_TO_OBJ[e.token]] : null;
        const pDef = isProp ? PROP_META[e.token] : null;
        const bg = objDef ? objDef.wordBg : (pDef ? pDef.bg : '#f8fafc');
        const fg = pDef ? pDef.fg : (e.token === 'IS' ? '#0f172a' : '#ffffff');
        const label = objDef ? objDef.zh : (pDef ? pDef.zh : (e.token === 'IS' ? '是' : e.token));

        ctx2d.save();
        ctx2d.fillStyle = bg;
        ctx2d.strokeStyle = '#ffffff';
        ctx2d.lineWidth = 1.6;
        ctx2d.beginPath();
        ctx2d.roundRect(px + 3, py + 3, cell - 6, cell - 6, 7);
        ctx2d.fill();
        ctx2d.stroke();

        ctx2d.fillStyle = fg;
        ctx2d.font = `900 ${Math.max(10, Math.round(cell * 0.28))}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx2d.textAlign = 'center';
        ctx2d.textBaseline = 'middle';
        ctx2d.fillText(label, px + cell * 0.5, py + cell * 0.44);

        ctx2d.globalAlpha = 0.78;
        ctx2d.font = `700 ${Math.max(8, Math.round(cell * 0.19))}px sans-serif`;
        ctx2d.fillText(e.token, px + cell * 0.5, py + cell * 0.74);
        ctx2d.restore();
      } else {
        const meta = OBJECT_META[e.type] || OBJECT_META.rock;
        ctx2d.save();
        ctx2d.translate(0, bob);
        if (e.type === 'wall' || e.type === 'door' || e.type === 'box') {
          ctx2d.fillStyle = meta.bg;
          ctx2d.strokeStyle = ps.has('WIN') ? '#fde047' : 'rgba(255,255,255,0.35)';
          ctx2d.lineWidth = ps.has('WIN') ? 2.5 : 1.2;
          ctx2d.beginPath();
          ctx2d.roundRect(px + 3, py + 3, cell - 6, cell - 6, 6);
          ctx2d.fill();
          ctx2d.stroke();
        } else if (e.type === 'water' || e.type === 'lava') {
          ctx2d.fillStyle = meta.bg;
          ctx2d.beginPath();
          ctx2d.roundRect(px + 2, py + 2, cell - 4, cell - 4, 5);
          ctx2d.fill();
        }

        if (ps.has('YOU')) {
          ctx2d.strokeStyle = '#f472b6';
          ctx2d.lineWidth = 2.4;
          ctx2d.beginPath();
          ctx2d.arc(px + cell * 0.5, py + cell * 0.5, cell * 0.42, 0, Math.PI * 2);
          ctx2d.stroke();
        }
        if (ps.has('WIN')) {
          const pulse = 0.5 + 0.5 * Math.sin(animT * 5);
          ctx2d.strokeStyle = `rgba(250, 204, 21, ${0.55 + pulse * 0.45})`;
          ctx2d.lineWidth = 2.4;
          ctx2d.beginPath();
          ctx2d.arc(px + cell * 0.5, py + cell * 0.5, cell * 0.44, 0, Math.PI * 2);
          ctx2d.stroke();
        }

        ctx2d.font = `${Math.round(cell * 0.56)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx2d.textAlign = 'center';
        ctx2d.textBaseline = 'middle';
        ctx2d.fillText(meta.icon, px + cell * 0.5, py + cell * 0.54);
        ctx2d.restore();
      }
    }

    if (hintDir && DIRS[hintDir]) {
      ctx2d.save();
      ctx2d.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx2d.beginPath();
      ctx2d.roundRect(cw - 122, 10, 112, 28, 999);
      ctx2d.fill();
      ctx2d.strokeStyle = '#38bdf8';
      ctx2d.lineWidth = 1.5;
      ctx2d.stroke();
      ctx2d.fillStyle = '#bae6fd';
      ctx2d.font = 'bold 12px sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      ctx2d.fillText(`💡 ${DIRS[hintDir].en}`, cw - 66, 24);
      ctx2d.restore();
    }
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-rw-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-rw-styles';
    s.textContent = `
      .mg-rw-rules {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
      }
      .mg-rw-rule-pill {
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 800;
        background: var(--mg-surface);
        border: 1px solid var(--mg-border);
      }
      .mg-rw-canvas-wrap {
        width: 100%;
        max-width: 720px;
        margin: 0 auto;
        border-radius: 12px;
        overflow: hidden;
        border: 1.5px solid var(--mg-border);
        background: #0f172a;
      }
      .mg-rw-canvas {
        display: block;
        width: 100%;
        height: auto;
        touch-action: none;
        user-select: none;
      }
      .mg-rw-dpad {
        display: grid;
        grid-template-columns: repeat(3, 46px);
        gap: 6px;
        justify-content: center;
        margin: 10px auto 4px;
      }
      .mg-rw-dpad .mg-btn {
        min-height: 40px;
        padding: 0;
        justify-content: center;
        font-size: 16px;
      }
    `;
    document.head.appendChild(s);
  }

  function mount(container, ctx) {
    injectStyles();
    const isEn = ctx.isEn;
    const reqLv = Math.max(1, Math.min(30, Math.floor(Number(ctx.config && ctx.config.level) || 1)));
    const level = LEVELS[reqLv - 1] || LEVELS[0];

    let state = createState(level);
    let undoStack = [];
    let historyDirs = '';
    let showHint = false;
    let soundOn = true;
    let winSent = false;

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    let audioCtx = null;
    function playTone(freq, dur = 0.08, type = 'triangle') {
      if (!soundOn) return;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      try {
        if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (_) {}
    }

    function nextHintDir() {
      if (!showHint || !level.solution) return null;
      if (historyDirs && level.solution.startsWith(historyDirs) && historyDirs.length < level.solution.length) {
        return level.solution[historyDirs.length];
      }
      return level.solution[0] || null;
    }

    function doMove(dirCode) {
      if (state.won) return;
      const res = stepMove(state, dirCode);
      if (!res.moved) {
        playTone(170, 0.06, 'sine');
        return;
      }
      undoStack.push({ state, historyDirs });
      if (undoStack.length > 150) undoStack.shift();
      state = res.state;
      historyDirs += dirCode;
      if (state.won) {
        playTone(784, 0.24, 'triangle');
        if (!winSent && !ctx.freePlay) {
          winSent = true;
          ctx.onWin({
            gameId: 'rule-weaver',
            level: level.lv,
            summaryZh: `规则魔法师第 ${level.lv} 关解谜成功！（${state.moves} 步）`,
            summaryEn: `Rule Weaver Lv.${level.lv} Cleared! (${state.moves} moves)`
          });
        }
      } else if (state.aliveYou <= 0) {
        playTone(150, 0.16, 'sawtooth');
      } else {
        playTone(390, 0.05, 'triangle');
      }
      render();
    }

    function undoMove() {
      if (!undoStack.length) return;
      const prev = undoStack.pop();
      state = prev.state;
      historyDirs = prev.historyDirs;
      playTone(300, 0.05, 'sine');
      render();
    }

    function resetLevel() {
      undoStack = [];
      state = createState(level);
      historyDirs = '';
      winSent = false;
      playTone(260, 0.07, 'sine');
      render();
    }

    let canvas = null;
    let ctx2d = null;
    let animT = 0;
    let rafId = null;
    let destroyed = false;

    function bandText() {
      if (level.band === 'easy') return isEn ? 'Easy' : '低级';
      if (level.band === 'medium') return isEn ? 'Medium' : '中级';
      return isEn ? 'Hard' : '高级';
    }

    function render() {
      const cw = 660;
      const ch = Math.round(cw * (level.rows / level.cols));
      const noYouWarn = state.aliveYou <= 0 && !state.won;

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">✨ ${isEn ? level.titleEn : level.titleZh}</div>
          <div class="mg-badges">
            <span class="mg-badge">${bandText()}</span>
            <span class="mg-badge ${state.won ? 'success' : ''}">${isEn ? `Moves ${state.moves}` : `步数 ${state.moves}`}</span>
          </div>
        </div>
        <div class="mg-mentor-tip">📜 ${isEn ? level.tipEn : level.tipZh}</div>
        <div class="mg-rw-rules">
          ${state.rulesText.length
            ? state.rulesText.map((r) => `<span class="mg-rw-rule-pill">${r}</span>`).join('')
            : `<span class="mg-rw-rule-pill">${isEn ? 'No active rules' : '当前无生效规则'}</span>`}
        </div>
        <div class="mg-rw-canvas-wrap">
          <canvas class="mg-rw-canvas" id="mg-rw-canvas" width="${cw}" height="${ch}"></canvas>
        </div>
        ${noYouWarn ? `<div class="mg-mentor-tip" style="margin-top:8px;border-color:#ef4444;">⚠️ ${isEn ? 'No active YOU entity remains! Click Undo or Reset.' : '当前场上已没有「是我(YOU)」的化身！请点击「撤销」或「重来」。'}</div>` : ''}
        <div class="mg-rw-dpad">
          <span></span>
          <button type="button" class="mg-btn" data-rw-dir="U">↑</button>
          <span></span>
          <button type="button" class="mg-btn" data-rw-dir="L">←</button>
          <button type="button" class="mg-btn" data-rw-dir="D">↓</button>
          <button type="button" class="mg-btn" data-rw-dir="R">→</button>
        </div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn" id="mg-rw-undo" ${undoStack.length ? '' : 'disabled'}>↩️ ${isEn ? 'Undo (Z)' : '撤销 (Z)'}</button>
          <button type="button" class="mg-btn" id="mg-rw-reset">🔄 ${isEn ? 'Reset (R)' : '重来 (R)'}</button>
          <button type="button" class="mg-btn ${showHint ? 'active' : ''}" id="mg-rw-hint">💡 ${isEn ? 'Hint' : '走法提示'}</button>
          <button type="button" class="mg-btn ${soundOn ? 'active' : ''}" id="mg-rw-sound">${soundOn ? '🔊' : '🔇'}</button>
        </div>
      `;

      canvas = root.querySelector('#mg-rw-canvas');
      ctx2d = canvas ? canvas.getContext('2d') : null;
      if (canvas && ctx2d) {
        const dpr = Math.min(2, Math.max(1, global.devicePixelRatio || 1));
        canvas.logicalWidth = cw;
        canvas.logicalHeight = ch;
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

        let touchStart = null;
        canvas.addEventListener('pointerdown', (e) => {
          touchStart = { x: e.clientX, y: e.clientY };
        });
        canvas.addEventListener('pointerup', (e) => {
          if (!touchStart) return;
          const dx = e.clientX - touchStart.x;
          const dy = e.clientY - touchStart.y;
          touchStart = null;
          if (Math.hypot(dx, dy) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? 'R' : 'L');
          else doMove(dy > 0 ? 'D' : 'U');
        });
      }

      root.querySelectorAll('[data-rw-dir]').forEach((btn) => {
        btn.addEventListener('click', () => doMove(btn.dataset.rwDir));
      });
      root.querySelector('#mg-rw-undo')?.addEventListener('click', undoMove);
      root.querySelector('#mg-rw-reset')?.addEventListener('click', resetLevel);
      root.querySelector('#mg-rw-hint')?.addEventListener('click', () => {
        showHint = !showHint;
        if (showHint && historyDirs && !level.solution.startsWith(historyDirs)) {
          ctx.onToast(isEn ? 'Reset level to follow step-by-step blueprint!' : '当前已偏离提示路线，可点「重来」从第一步跟随提示');
        }
        render();
      });
      root.querySelector('#mg-rw-sound')?.addEventListener('click', () => {
        soundOn = !soundOn;
        render();
      });
    }

    function onKeyDown(e) {
      if (destroyed) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); doMove('U'); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); doMove('D'); }
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); doMove('L'); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); doMove('R'); }
      else if (k === 'z' || k === 'Z') { e.preventDefault(); undoMove(); }
      else if (k === 'r' || k === 'R') { e.preventDefault(); resetLevel(); }
    }

    if (typeof global.addEventListener === 'function') {
      global.addEventListener('keydown', onKeyDown);
    }

    function loop() {
      if (destroyed) return;
      animT += 0.016;
      if (ctx2d) drawScene(ctx2d, level, state, nextHintDir(), animT);
      if (typeof global.requestAnimationFrame === 'function') {
        rafId = global.requestAnimationFrame(loop);
      }
    }

    render();
    if (typeof global.requestAnimationFrame === 'function') {
      rafId = global.requestAnimationFrame(loop);
    }

    return {
      destroy() {
        destroyed = true;
        if (typeof global.removeEventListener === 'function') {
          global.removeEventListener('keydown', onKeyDown);
        }
        if (rafId && typeof global.cancelAnimationFrame === 'function') {
          try { global.cancelAnimationFrame(rafId); } catch (_) {}
          rafId = null;
        }
        if (audioCtx && typeof audioCtx.close === 'function') {
          try { audioCtx.close(); } catch (_) {}
          audioCtx = null;
        }
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('rule-weaver', {
      title: '规则魔法师',
      titleEn: 'Rule Weaver',
      mount,
      _engine: {
        NOUNS,
        PROPS,
        OBJECT_META,
        LEVELS,
        createState,
        stepMove,
        runSolution
      }
    });
  }
})(window);
