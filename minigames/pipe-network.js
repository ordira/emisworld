(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  // 0=N, 1=E, 2=S, 3=W
  const DR = [-1, 0, 1, 0];
  const DC = [0, 1, 0, -1];
  const OPP = [2, 3, 0, 1];

  const COLORS = {
    blue:    { id: 'blue',    hex: '#38bdf8', darkHex: '#0284c7', nameZh: '清泉蓝水', nameEn: 'Blue Water' },
    amber:   { id: 'amber',   hex: '#f59e0b', darkHex: '#d97706', nameZh: '琥珀灵液', nameEn: 'Amber Nutrient' },
    emerald: { id: 'emerald', hex: '#10b981', darkHex: '#059669', nameZh: '翠微仙露', nameEn: 'Emerald Dew' }
  };

  const PART_COSTS = {
    straight: { S: 1, L: 2 },
    elbow:    { S: 1, L: 2 },
    tee:      { S: 2, L: 3 },
    bridge:   { S: 3, L: 3 }
  };

  function getPorts(cell) {
    if (!cell) return [];
    if (cell.kind === 'source' || cell.kind === 'sink') return [cell.dir];
    if (cell.kind === 'rock' || cell.kind === 'empty') return [];
    const rot = ((cell.rot || 0) % 4 + 4) % 4;
    if (cell.kind === 'straight') {
      return rot % 2 === 0 ? [1, 3] : [0, 2];
    }
    if (cell.kind === 'elbow') {
      return [rot, (rot + 1) % 4];
    }
    if (cell.kind === 'tee') {
      // rot 0: N-E-W [0,1,3]; rot 1: N-E-S [0,1,2]; rot 2: E-S-W [1,2,3]; rot 3: N-S-W [0,2,3]
      const missing = (rot + 2) % 4;
      return [0, 1, 2, 3].filter((d) => d !== missing);
    }
    if (cell.kind === 'bridge') {
      return [0, 1, 2, 3];
    }
    return [];
  }

  function getCapacity(cell) {
    if (!cell) return 0;
    if (cell.kind === 'bridge') return 8;
    return cell.size === 'L' ? 8 : 4;
  }

  function getPartCost(cell) {
    if (!cell || !PART_COSTS[cell.kind]) return 0;
    const sz = cell.size === 'L' ? 'L' : 'S';
    return PART_COSTS[cell.kind][sz];
  }

  function buildGridFromLevel(level, placedList) {
    const grid = Array.from({ length: level.rows }, () => Array(level.cols).fill(null));
    for (const r of (level.rocks || [])) {
      grid[r.r][r.c] = { kind: 'rock', fixed: true };
    }
    for (const s of level.sources) {
      grid[s.r][s.c] = { kind: 'source', fixed: true, color: s.color, dir: s.dir, flow: s.flow };
    }
    for (const sk of level.sinks) {
      grid[sk.r][sk.c] = { kind: 'sink', fixed: true, color: sk.color, dir: sk.dir, reqFlow: sk.reqFlow };
    }
    for (const p of (placedList || [])) {
      if (p.r >= 0 && p.r < level.rows && p.c >= 0 && p.c < level.cols && !grid[p.r][p.c]) {
        grid[p.r][p.c] = {
          kind: p.kind,
          size: p.size || (p.kind === 'bridge' ? 'L' : 'S'),
          rot: ((p.rot || 0) % 4 + 4) % 4,
          fixed: false
        };
      }
    }
    return grid;
  }

  function simulateNetwork(level, grid) {
    const leaks = [];
    const colorErrors = [];
    const overpressures = [];
    const cellFlowInfo = new Map(); // key "r,c" -> { main: { colors: Set, flow: 0, dirs: Map }, h: {...}, v: {...} }
    const sinkInfo = new Map(); // key "r,c" -> { colors: Set, flow: 0, reqFlow, expectedColor }

    for (const sk of level.sinks) {
      sinkInfo.set(`${sk.r},${sk.c}`, {
        r: sk.r,
        c: sk.c,
        colors: new Set(),
        flow: 0,
        reqFlow: sk.reqFlow,
        expectedColor: sk.color
      });
    }

    const ensureCellRec = (r, c) => {
      const k = `${r},${c}`;
      if (!cellFlowInfo.has(k)) {
        cellFlowInfo.set(k, {
          main: { colors: new Set(), flow: 0, outDirs: new Set() },
          h: { colors: new Set(), flow: 0 },
          v: { colors: new Set(), flow: 0 }
        });
      }
      return cellFlowInfo.get(k);
    };

    const inBounds = (r, c) => r >= 0 && r < level.rows && c >= 0 && c < level.cols;

    function pushStream(fromR, fromC, dir, color, flow, activeStack) {
      const nr = fromR + DR[dir];
      const nc = fromC + DC[dir];
      const inPort = OPP[dir];

      if (!inBounds(nr, nc)) {
        leaks.push({ r: fromR, c: fromC, dir });
        return;
      }
      const cell = grid[nr][nc];
      if (!cell || cell.kind === 'rock' || cell.kind === 'empty') {
        leaks.push({ r: fromR, c: fromC, dir });
        return;
      }
      const ports = getPorts(cell);
      if (!ports.includes(inPort)) {
        leaks.push({ r: fromR, c: fromC, dir });
        return;
      }

      if (cell.kind === 'source') {
        // Backflow into another source counts as leak/conflict
        leaks.push({ r: fromR, c: fromC, dir });
        return;
      }

      if (cell.kind === 'sink') {
        const sk = sinkInfo.get(`${nr},${nc}`);
        if (sk) {
          sk.colors.add(color);
          sk.flow += flow;
        }
        return;
      }

      const stackKey = `${nr},${nc},${inPort},${color}`;
      if (activeStack.has(stackKey)) {
        return;
      }
      activeStack.add(stackKey);

      const rec = ensureCellRec(nr, nc);
      if (cell.kind === 'bridge') {
        const isH = inPort === 1 || inPort === 3;
        const ch = isH ? rec.h : rec.v;
        ch.colors.add(color);
        ch.flow += flow;
        const outDir = OPP[inPort];
        pushStream(nr, nc, outDir, color, flow, activeStack);
      } else {
        rec.main.colors.add(color);
        rec.main.flow += flow;
        const outPorts = ports.filter((p) => p !== inPort);
        if (outPorts.length > 0) {
          const splitFlow = flow / outPorts.length;
          for (const outDir of outPorts) {
            rec.main.outDirs.add(outDir);
            pushStream(nr, nc, outDir, color, splitFlow, activeStack);
          }
        }
      }

      activeStack.delete(stackKey);
    }

    for (const src of level.sources) {
      const rec = ensureCellRec(src.r, src.c);
      rec.main.colors.add(src.color);
      rec.main.flow += src.flow;
      pushStream(src.r, src.c, src.dir, src.color, src.flow, new Set());
    }

    // Evaluate cell pressure & color integrity
    let totalCost = 0;
    let pipeCount = 0;
    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const cell = grid[r][c];
        if (!cell || cell.fixed) continue;
        pipeCount++;
        totalCost += getPartCost(cell);
        const cap = getCapacity(cell);
        const rec = cellFlowInfo.get(`${r},${c}`);
        if (!rec) continue;
        if (cell.kind === 'bridge') {
          if (rec.h.colors.size > 1) colorErrors.push({ r, c, reason: 'mix' });
          if (rec.v.colors.size > 1) colorErrors.push({ r, c, reason: 'mix' });
          if (rec.h.flow > cap + 0.01 || rec.v.flow > cap + 0.01) {
            overpressures.push({ r, c, flow: Math.max(rec.h.flow, rec.v.flow), cap });
          }
        } else {
          if (rec.main.colors.size > 1) colorErrors.push({ r, c, reason: 'mix' });
          if (rec.main.flow > cap + 0.01) {
            overpressures.push({ r, c, flow: rec.main.flow, cap });
          }
        }
      }
    }

    let allSinksMet = true;
    const sinksList = [];
    sinkInfo.forEach((sk) => {
      const wrongColor = Array.from(sk.colors).some((col) => col !== sk.expectedColor);
      if (wrongColor) colorErrors.push({ r: sk.r, c: sk.c, reason: 'wrong_sink_color' });
      const met = !wrongColor && sk.colors.has(sk.expectedColor) && sk.flow >= sk.reqFlow - 0.01;
      if (!met) allSinksMet = false;
      sinksList.push({ ...sk, wrongColor, met });
    });

    const overBudget = totalCost > level.maxBudget;
    const won = leaks.length === 0 && colorErrors.length === 0 && overpressures.length === 0 && allSinksMet && !overBudget;

    return {
      won,
      leaks,
      colorErrors,
      overpressures,
      sinks: sinksList,
      allSinksMet,
      totalCost,
      overBudget,
      pipeCount,
      cellFlowInfo
    };
  }

  const LEVELS = {
    1: {
      cols: 6,
      rows: 5,
      maxBudget: 16,
      titleZh: '溪水分流 · 管径与水量工程（预算 ≤ 16）',
      titleEn: 'Creek Hydraulics · Pipe Sizing & Split (Budget ≤ 16)',
      tipZh: '源头来水 6 L/s，细管(S)上限仅 4 L/s 会爆压！试着用粗管(L, 上限 8 L/s)接出主干，经三通分流成两股 3 L/s 后再改用省钱的细管绕过巨石送到上下水池（任意合理路径均可）。',
      tipEn: 'Source outputs 6 L/s—S-pipes (max 4 L/s) will burst! Use L-pipes (max 8 L/s) on the trunk, split with a Tee (3 L/s each), then switch to cheaper S-branches around the rocks!',
      rocks: [{ r: 1, c: 2 }, { r: 3, c: 2 }],
      sources: [{ r: 2, c: 0, color: 'blue', dir: 1, flow: 6 }],
      sinks: [
        { r: 0, c: 5, color: 'blue', dir: 3, reqFlow: 3 },
        { r: 4, c: 5, color: 'blue', dir: 3, reqFlow: 3 }
      ],
      samplePlan: [
        { r: 2, c: 1, kind: 'tee', size: 'L', rot: 1 }, // N-E-S? wait [0,2,3]? Source is W(3), want N(0),S(2),W(3) => rot 3!
        // Let's use straight + split at (2,3) for crisp samplePlan:
        //Wait let's fix samplePlan in level 1 to early split at (2,1) rot:3 (N,S,W)!
        { r: 1, c: 1, kind: 'elbow', size: 'S', rot: 1 },
        { r: 0, c: 1, kind: 'elbow', size: 'S', rot: 1 }, // wait let's double-check rot!
      ]
    },
    2: {
      cols: 6,
      rows: 6,
      maxBudget: 20,
      titleZh: '汴河双色水渠 · 绕道或跨桥（预算 ≤ 20）',
      titleEn: 'Dual-Color Canal · Detour or Overpass (Budget ≤ 20)',
      tipZh: '蓝水从上方流向正下方，琥珀水从左侧流向右侧，两路不可混流！你可以用「╋ 立交跨桥」十字交汇，也可以让蓝水绕道右侧（多种接法均可通过）。',
      tipEn: 'Route Blue (top → bottom) and Amber (left → right) without mixing! Use an Overpass Bridge OR detour around the right side.',
      rocks: [{ r: 1, c: 1 }, { r: 3, c: 3 }],
      sources: [
        { r: 0, c: 2, color: 'blue', dir: 2, flow: 4 },
        { r: 2, c: 0, color: 'amber', dir: 1, flow: 4 }
      ],
      sinks: [
        { r: 5, c: 2, color: 'blue', dir: 0, reqFlow: 4 },
        { r: 2, c: 4, color: 'amber', dir: 3, reqFlow: 4 }
      ],
      samplePlan: []
    },
    3: {
      cols: 6,
      rows: 6,
      maxBudget: 24,
      titleZh: '火星生态闭环供水管网（预算 ≤ 24）',
      titleEn: 'Mars Bio-Dome Pipe Network (Budget ≤ 24)',
      tipZh: '8 L/s 蓝水主干需分流供给两个 ≥4 L/s 生态舱，同时要把 4 L/s 琥珀营养液送往右侧培育区！注意分流前用粗管(L)，交叉处善用跨桥或绕路。',
      tipEn: 'Split 8 L/s Blue trunk into two ≥4 L/s bio-domes while routing 4 L/s Amber nutrient across! Keep L-pipes before splitting.',
      rocks: [{ r: 1, c: 3 }, { r: 3, c: 1 }, { r: 4, c: 4 }],
      sources: [
        { r: 0, c: 0, color: 'blue', dir: 1, flow: 8 },
        { r: 4, c: 0, color: 'amber', dir: 1, flow: 4 }
      ],
      sinks: [
        { r: 0, c: 5, color: 'blue', dir: 3, reqFlow: 4 },
        { r: 5, c: 5, color: 'blue', dir: 3, reqFlow: 4 },
        { r: 2, c: 5, color: 'amber', dir: 3, reqFlow: 4 }
      ],
      samplePlan: []
    },
    4: {
      cols: 7,
      rows: 6,
      maxBudget: 32,
      titleZh: '瑶池三色灵液管网总控（预算 ≤ 32）',
      titleEn: 'Three-Stream Elixir Pipe Network (Budget ≤ 32)',
      tipZh: '三路不同颜色灵液同时输送至四个炉口！规划主干管径（8 L/s 必须用粗管 L）、分流位置与立交跨桥，兼顾零泄漏与预算控制。',
      tipEn: 'Deliver 3 distinct elixir streams to 4 sinks within budget! Balance L-trunks, T-splitters, and bridges.',
      rocks: [{ r: 2, c: 2 }, { r: 4, c: 2 }, { r: 1, c: 4 }],
      sources: [
        { r: 1, c: 0, color: 'blue', dir: 1, flow: 8 },
        { r: 3, c: 0, color: 'amber', dir: 1, flow: 4 },
        { r: 5, c: 0, color: 'emerald', dir: 1, flow: 4 }
      ],
      sinks: [
        { r: 0, c: 6, color: 'blue', dir: 3, reqFlow: 4 },
        { r: 5, c: 6, color: 'blue', dir: 3, reqFlow: 4 },
        { r: 2, c: 6, color: 'amber', dir: 3, reqFlow: 4 },
        { r: 4, c: 6, color: 'emerald', dir: 3, reqFlow: 4 }
      ],
      samplePlan: []
    }
  };

  // Exact verified reference plans (one of multiple valid open-ended solutions per level)
  LEVELS[1].samplePlan = [
    { r: 2, c: 1, kind: 'tee', size: 'L', rot: 3 },
    { r: 1, c: 1, kind: 'straight', size: 'S', rot: 1 },
    { r: 0, c: 1, kind: 'elbow', size: 'S', rot: 1 },
    { r: 0, c: 2, kind: 'straight', size: 'S', rot: 0 },
    { r: 0, c: 3, kind: 'straight', size: 'S', rot: 0 },
    { r: 0, c: 4, kind: 'straight', size: 'S', rot: 0 },
    { r: 3, c: 1, kind: 'straight', size: 'S', rot: 1 },
    { r: 4, c: 1, kind: 'elbow', size: 'S', rot: 0 },
    { r: 4, c: 2, kind: 'straight', size: 'S', rot: 0 },
    { r: 4, c: 3, kind: 'straight', size: 'S', rot: 0 },
    { r: 4, c: 4, kind: 'straight', size: 'S', rot: 0 }
  ];

  LEVELS[2].samplePlan = [
    { r: 1, c: 2, kind: 'straight', size: 'S', rot: 1 },
    { r: 2, c: 2, kind: 'bridge', size: 'L', rot: 0 },
    { r: 3, c: 2, kind: 'straight', size: 'S', rot: 1 },
    { r: 4, c: 2, kind: 'straight', size: 'S', rot: 1 },
    { r: 2, c: 1, kind: 'straight', size: 'S', rot: 0 },
    { r: 2, c: 3, kind: 'straight', size: 'S', rot: 0 }
  ];

  LEVELS[3].samplePlan = [
    { r: 0, c: 1, kind: 'straight', size: 'L', rot: 0 },
    { r: 0, c: 2, kind: 'tee', size: 'L', rot: 2 },
    { r: 0, c: 3, kind: 'straight', size: 'S', rot: 0 },
    { r: 0, c: 4, kind: 'straight', size: 'S', rot: 0 },
    { r: 1, c: 2, kind: 'straight', size: 'S', rot: 1 },
    { r: 2, c: 2, kind: 'straight', size: 'S', rot: 1 },
    { r: 3, c: 2, kind: 'straight', size: 'S', rot: 1 },
    { r: 4, c: 2, kind: 'bridge', size: 'L', rot: 0 },
    { r: 5, c: 2, kind: 'elbow', size: 'S', rot: 0 },
    { r: 5, c: 3, kind: 'straight', size: 'S', rot: 0 },
    { r: 5, c: 4, kind: 'straight', size: 'S', rot: 0 },
    { r: 4, c: 1, kind: 'straight', size: 'S', rot: 0 },
    { r: 4, c: 3, kind: 'elbow', size: 'S', rot: 3 },
    { r: 3, c: 3, kind: 'straight', size: 'S', rot: 1 },
    { r: 2, c: 3, kind: 'elbow', size: 'S', rot: 1 },
    { r: 2, c: 4, kind: 'straight', size: 'S', rot: 0 }
  ];

  LEVELS[4].samplePlan = [
    { r: 1, c: 1, kind: 'straight', size: 'L', rot: 0 },
    { r: 1, c: 2, kind: 'tee', size: 'L', rot: 0 },
    { r: 0, c: 2, kind: 'elbow', size: 'S', rot: 1 },
    { r: 0, c: 3, kind: 'straight', size: 'S', rot: 0 },
    { r: 0, c: 4, kind: 'straight', size: 'S', rot: 0 },
    { r: 0, c: 5, kind: 'straight', size: 'S', rot: 0 },
    { r: 1, c: 3, kind: 'elbow', size: 'S', rot: 2 },
    { r: 2, c: 3, kind: 'elbow', size: 'S', rot: 0 },
    { r: 2, c: 4, kind: 'elbow', size: 'S', rot: 2 },
    { r: 3, c: 4, kind: 'bridge', size: 'L', rot: 0 },
    { r: 4, c: 4, kind: 'bridge', size: 'L', rot: 0 },
    { r: 5, c: 4, kind: 'elbow', size: 'S', rot: 0 },
    { r: 5, c: 5, kind: 'straight', size: 'S', rot: 0 },
    { r: 3, c: 1, kind: 'straight', size: 'S', rot: 0 },
    { r: 3, c: 2, kind: 'straight', size: 'S', rot: 0 },
    { r: 3, c: 3, kind: 'straight', size: 'S', rot: 0 },
    { r: 3, c: 5, kind: 'elbow', size: 'S', rot: 3 },
    { r: 2, c: 5, kind: 'elbow', size: 'S', rot: 1 },
    { r: 5, c: 1, kind: 'straight', size: 'S', rot: 0 },
    { r: 5, c: 2, kind: 'straight', size: 'S', rot: 0 },
    { r: 5, c: 3, kind: 'elbow', size: 'S', rot: 3 },
    { r: 4, c: 3, kind: 'elbow', size: 'S', rot: 1 },
    { r: 4, c: 5, kind: 'straight', size: 'S', rot: 0 }
  ];

  function mount(container, ctx) {
    injectPipeStyles();
    const isEn = ctx.isEn;
    const tier = Math.max(1, Math.min(4, Number(ctx.config.tier) || 1));
    const level = LEVELS[tier] || LEVELS[1];

    let placed = [];
    let selectedKind = 'straight'; // 'straight' | 'elbow' | 'tee' | 'bridge' | 'erase' | 'rotate'
    let selectedSize = 'S'; // 'S' | 'L'
    let showBlueprint = false;
    let won = false;
    let tipZh = level.tipZh;
    let tipEn = level.tipEn;

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function getPlacedAt(r, c) {
      return placed.find((p) => p.r === r && p.c === c) || null;
    }

    function diagnose(sim) {
      if (sim.won) {
        return {
          zh: '🎉 完美工程！所有水管零泄漏、零混色、水压稳定且未超预算！',
          en: '🎉 Flawless engineering! Zero leaks, zero mixing, safe pressure, and within budget!'
        };
      }
      if (sim.colorErrors.length > 0) {
        const ce = sim.colorErrors[0];
        return {
          zh: `⚠️ 警报：第 ${ce.r + 1} 行、第 ${ce.c + 1} 列发生「不同颜色混流」或接错终点！交叉处请改用「╋ 立交跨桥」或绕道。`,
          en: `⚠️ Alert: Color mixing or wrong sink color at Row ${ce.r + 1}, Col ${ce.c + 1}! Use an Overpass Bridge or detour.`
        };
      }
      if (sim.overpressures.length > 0) {
        const op = sim.overpressures[0];
        return {
          zh: `💥 超压警报：第 ${op.r + 1} 行、第 ${op.c + 1} 列水流量为 ${op.flow.toFixed(1)} L/s，超过细管上限 ${op.cap} L/s！请换成粗管(L)或先用三通分流。`,
          en: `💥 Overpressure at Row ${op.r + 1}, Col ${op.c + 1}: ${op.flow.toFixed(1)} L/s exceeds capacity (${op.cap} L/s)! Upgrade to L-pipe or split earlier.`
        };
      }
      if (sim.leaks.length > 0) {
        const lk = sim.leaks[0];
        return {
          zh: `💧 漏水警报：第 ${lk.r + 1} 行、第 ${lk.c + 1} 列的水管出口没有接好，水漏出去了！检查开口方向或继续延伸管道。`,
          en: `💧 Leak at Row ${lk.r + 1}, Col ${lk.c + 1}: an open pipe port is spilling water—rotate or extend it!`
        };
      }
      const unmet = sim.sinks.find((s) => !s.met);
      if (unmet) {
        return {
          zh: `🚰 第 ${unmet.r + 1} 行、第 ${unmet.c + 1} 列的出水口水量不足（当前 ${unmet.flow.toFixed(1)} / 需 ${unmet.reqFlow} L/s），请连通对应颜色管线！`,
          en: `🚰 Sink at Row ${unmet.r + 1}, Col ${unmet.c + 1} needs ${unmet.reqFlow} L/s (currently ${unmet.flow.toFixed(1)} L/s).`
        };
      }
      if (sim.overBudget) {
        return {
          zh: `💰 总造价 ${sim.totalCost} 超出预算上限 ${level.maxBudget}！试着在分流后（≤4 L/s）改用便宜的细管(S)，或减少冗余弯道。`,
          en: `💰 Cost ${sim.totalCost} exceeds budget ${level.maxBudget}! Use cheaper S-pipes on ≤4 L/s branches or shorten paths.`
        };
      }
      return { zh: level.tipZh, en: level.tipEn };
    }

    function onCellClick(r, c, isRightClick = false) {
      if (won) return;
      const fixedGrid = buildGridFromLevel(level, []);
      if (fixedGrid[r][c]) return; // cannot edit rock/source/sink

      const existing = getPlacedAt(r, c);

      if (isRightClick || selectedKind === 'erase') {
        if (existing) {
          placed = placed.filter((p) => !(p.r === r && p.c === c));
        }
      } else if (selectedKind === 'rotate') {
        if (existing && existing.kind !== 'bridge') {
          existing.rot = (existing.rot + 1) % 4;
        }
      } else if (existing) {
        const targetSize = selectedKind === 'bridge' ? 'L' : selectedSize;
        if (existing.kind === selectedKind && existing.size === targetSize) {
          if (existing.kind !== 'bridge') {
            existing.rot = (existing.rot + 1) % 4;
          }
        } else {
          existing.kind = selectedKind;
          existing.size = targetSize;
          existing.rot = 0;
        }
      } else {
        placed.push({
          r,
          c,
          kind: selectedKind,
          size: selectedKind === 'bridge' ? 'L' : selectedSize,
          rot: 0
        });
      }

      const sim = simulateNetwork(level, buildGridFromLevel(level, placed));
      if (sim.won) {
        won = true;
        tipZh = `🎉 管网验收通过！总造价 ${sim.totalCost} / ${level.maxBudget}，所有出水口水压完美达标！`;
        tipEn = `🎉 Network approved! Cost ${sim.totalCost} / ${level.maxBudget}, all sinks balanced!`;
        render(sim);
        if (!ctx.freePlay) {
          setTimeout(() => {
            ctx.onWin({
              gameId: 'pipe-network',
              tier,
              cost: sim.totalCost,
              summaryZh: `完成开放式水管工程（Tier ${tier}，造价 ${sim.totalCost}/${level.maxBudget}）！`,
              summaryEn: `Approved Pipe Network (Tier ${tier}, Cost ${sim.totalCost}/${level.maxBudget})!`
            });
          }, 480);
        }
        return;
      }

      // Live diagnostic feedback if there's an immediate error
      if (sim.colorErrors.length || sim.overpressures.length || sim.leaks.length || sim.overBudget) {
        const d = diagnose(sim);
        tipZh = d.zh;
        tipEn = d.en;
      } else {
        tipZh = level.tipZh;
        tipEn = level.tipEn;
      }
      render(sim);
    }

    function drawCellPipeSvg(cell, cx, cy, S, rec, isGhost = false) {
      if (!cell) return '';
      const half = S / 2;
      const ports = getPorts(cell);
      const isL = cell.size === 'L' || cell.kind === 'bridge';
      const outerW = isL ? 16 : 10;
      const innerW = isL ? 10 : 5.5;
      const opacity = isGhost ? '0.32' : '1';
      const pipeCol = isGhost ? '#facc15' : (ctx.theme === 'dark' ? '#64748b' : '#78716c');

      const portPt = (d) => [cx + DC[d] * half, cy + DR[d] * half];

      let out = `<g opacity="${opacity}">`;
      if (cell.kind === 'bridge') {
        const hColor = rec && rec.h.colors.size === 1 ? COLORS[Array.from(rec.h.colors)[0]].hex : null;
        const vColor = rec && rec.v.colors.size === 1 ? COLORS[Array.from(rec.v.colors)[0]].hex : null;
        // Vertical underneath
        out += `<line x1="${cx}" y1="${cy - half}" x2="${cx}" y2="${cy + half}" stroke="${pipeCol}" stroke-width="${outerW}" stroke-linecap="butt"/>`;
        if (vColor) out += `<line x1="${cx}" y1="${cy - half}" x2="${cx}" y2="${cy + half}" stroke="${vColor}" stroke-width="${innerW}" stroke-dasharray="5 3"/>`;
        // Horizontal bridge over with subtle shadow gap
        out += `<line x1="${cx - half}" y1="${cy}" x2="${cx + half}" y2="${cy}" stroke="#1e293b" stroke-width="${outerW + 3}" stroke-linecap="butt"/>`;
        out += `<line x1="${cx - half}" y1="${cy}" x2="${cx + half}" y2="${cy}" stroke="#94a3b8" stroke-width="${outerW}" stroke-linecap="butt"/>`;
        if (hColor) out += `<line x1="${cx - half}" y1="${cy}" x2="${cx + half}" y2="${cy}" stroke="${hColor}" stroke-width="${innerW}" stroke-dasharray="5 3"/>`;
        out += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="#e2e8f0" opacity="0.7"/>`;
      } else {
        const mainCols = rec && rec.main ? Array.from(rec.main.colors) : [];
        const streamColor = mainCols.length > 1
          ? '#ef4444'
          : (mainCols.length === 1 && COLORS[mainCols[0]] ? COLORS[mainCols[0]].hex : null);

        for (const d of ports) {
          const [px, py] = portPt(d);
          out += `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="${pipeCol}" stroke-width="${outerW}" stroke-linecap="round"/>`;
        }
        out += `<circle cx="${cx}" cy="${cy}" r="${outerW * 0.56}" fill="${pipeCol}"/>`;
        if (streamColor) {
          for (const d of ports) {
            const [px, py] = portPt(d);
            out += `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="${streamColor}" stroke-width="${innerW}" stroke-linecap="round" stroke-dasharray="5 3"/>`;
          }
          out += `<circle cx="${cx}" cy="${cy}" r="${innerW * 0.55}" fill="${streamColor}"/>`;
        }
      }
      out += `</g>`;
      return out;
    }

    function renderGridSvg(sim) {
      const grid = buildGridFromLevel(level, placed);
      const cellSz = level.cols >= 7 ? 52 : 56;
      const pad = 8;
      const w = level.cols * cellSz + pad * 2;
      const h = level.rows * cellSz + pad * 2;
      const half = cellSz / 2;

      const leakSet = new Set(sim.leaks.map((l) => `${l.r},${l.c},${l.dir}`));
      const errCells = new Set([
        ...sim.colorErrors.map((e) => `${e.r},${e.c}`),
        ...sim.overpressures.map((o) => `${o.r},${o.c}`)
      ]);
      const sinkMap = new Map(sim.sinks.map((s) => [`${s.r},${s.c}`, s]));

      let svg = `<svg id="mg-pipe-svg" viewBox="0 0 ${w} ${h}" style="width:min(${w}px, 100%);height:auto;display:block;border-radius:12px;background:${ctx.theme === 'dark' ? '#0f172a' : '#efe3c8'};border:1.5px solid var(--mg-border);touch-action:manipulation;">`;

      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const x = pad + c * cellSz;
          const y = pad + r * cellSz;
          const cx = x + half;
          const cy = y + half;
          const cell = grid[r][c];
          const key = `${r},${c}`;
          const hasErr = errCells.has(key);

          svg += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${cellSz - 3}" height="${cellSz - 3}" rx="7" fill="${hasErr ? 'rgba(239,68,68,0.22)' : (ctx.theme === 'dark' ? 'rgba(30,41,59,0.72)' : 'rgba(255,252,244,0.85)')}" stroke="${hasErr ? '#ef4444' : (ctx.theme === 'dark' ? 'rgba(148,163,184,0.22)' : 'rgba(154,118,66,0.25)')}" stroke-width="${hasErr ? 2 : 1}"/>`;

          if (showBlueprint && (!cell || !cell.fixed)) {
            const bp = (level.samplePlan || []).find((p) => p.r === r && p.c === c);
            if (bp) svg += drawCellPipeSvg(bp, cx, cy, cellSz, null, true);
          }

          if (cell) {
            if (cell.kind === 'rock') {
              const ry = cy + 4.5;
              const rx = 7;
              svg += `<g><title>${isEn ? 'Blocked obstacle (cannot place pipe)' : '堵塞障碍（不可铺设管道）'}</title>`;
              svg += `<polygon points="${cx},${y + 10} ${x + cellSz - 10},${y + cellSz - 12} ${x + 10},${y + cellSz - 12}" fill="#64748b" stroke="#475569" stroke-width="1.5"/>`;
              svg += `<text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="11" fill="#e2e8f0" font-weight="800">🪨</text>`;
              svg += `<line x1="${cx - rx}" y1="${ry - rx}" x2="${cx + rx}" y2="${ry + rx}" stroke="rgba(15,23,42,0.65)" stroke-width="4.4" stroke-linecap="round"/>`;
              svg += `<line x1="${cx + rx}" y1="${ry - rx}" x2="${cx - rx}" y2="${ry + rx}" stroke="rgba(15,23,42,0.65)" stroke-width="4.4" stroke-linecap="round"/>`;
              svg += `<line x1="${cx - rx}" y1="${ry - rx}" x2="${cx + rx}" y2="${ry + rx}" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>`;
              svg += `<line x1="${cx + rx}" y1="${ry - rx}" x2="${cx - rx}" y2="${ry + rx}" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>`;
              svg += `</g>`;
            } else if (cell.kind === 'source') {
              const col = COLORS[cell.color];
              const [px, py] = [cx + DC[cell.dir] * half, cy + DR[cell.dir] * half];
              svg += `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="${col.hex}" stroke-width="10" stroke-linecap="round"/>`;
              svg += `<circle cx="${cx}" cy="${cy}" r="16" fill="${col.darkHex}" stroke="#fff" stroke-width="2"/>`;
              svg += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10.5" fill="#fff" font-weight="900">${cell.flow}L</text>`;
            } else if (cell.kind === 'sink') {
              const col = COLORS[cell.color];
              const sk = sinkMap.get(key);
              const [px, py] = [cx + DC[cell.dir] * half, cy + DR[cell.dir] * half];
              svg += `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="${sk && sk.met ? col.hex : '#94a3b8'}" stroke-width="9" stroke-linecap="round"/>`;
              svg += `<rect x="${cx - 17}" y="${cy - 15}" width="34" height="30" rx="7" fill="${sk && sk.met ? col.darkHex : '#1e293b'}" stroke="${col.hex}" stroke-width="2.2"/>`;
              svg += `<text x="${cx}" y="${cy + 3}" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="900">${sk ? Math.round(sk.flow * 10) / 10 : 0}/${cell.reqFlow}L</text>`;
            } else {
              const rec = sim.cellFlowInfo.get(key);
              svg += drawCellPipeSvg(cell, cx, cy, cellSz, rec, false);
              if (rec && cell.kind !== 'bridge' && rec.main.flow > 0) {
                svg += `<text x="${x + cellSz - 5}" y="${y + 12}" text-anchor="end" font-size="8.5" font-weight="900" fill="${hasErr ? '#fca5a5' : (ctx.theme === 'dark' ? '#e2e8f0' : '#334155')}">${Math.round(rec.main.flow * 10) / 10}L</text>`;
              }
            }
          }

          // Draw leak indicators on open ports
          for (let d = 0; d < 4; d++) {
            if (leakSet.has(`${r},${c},${d}`)) {
              const lx = cx + DC[d] * (half - 2);
              const ly = cy + DR[d] * (half - 2);
              svg += `<circle cx="${lx}" cy="${ly}" r="5.5" fill="#ef4444" stroke="#fff" stroke-width="1.4"/>`;
            }
          }

          if (!cell || !cell.fixed) {
            svg += `<rect data-pipe-cell="${r},${c}" x="${x}" y="${y}" width="${cellSz}" height="${cellSz}" fill="transparent" style="cursor:pointer;"/>`;
          }
        }
      }

      svg += `</svg>`;
      return svg;
    }

    function render(simInput) {
      const sim = simInput || simulateNetwork(level, buildGridFromLevel(level, placed));
      const sinksDone = sim.sinks.filter((s) => s.met).length;

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🔧 ${isEn ? level.titleEn : level.titleZh}</div>
          <div class="mg-badges">
            <span class="mg-badge ${sim.allSinksMet ? 'success' : ''}">🚰 ${sinksDone}/${sim.sinks.length}</span>
            <span class="mg-badge ${sim.overBudget ? '' : 'success'}">💰 ${sim.totalCost}/${level.maxBudget}</span>
          </div>
        </div>
        <div class="mg-mentor-tip">💬 ${isEn ? tipEn : tipZh}</div>
        <div class="mg-toolbar" style="margin-top:0;margin-bottom:7px;">
          <button type="button" class="mg-btn ${selectedSize === 'S' ? 'active' : ''}" id="mg-p-sz-s">💧 S (${isEn ? 'Max 4L · Cost 1' : '细管 ≤4L · 价1'})</button>
          <button type="button" class="mg-btn ${selectedSize === 'L' ? 'active' : ''}" id="mg-p-sz-l">🌊 L (${isEn ? 'Max 8L · Cost 2' : '粗管 ≤8L · 价2'})</button>
        </div>
        <div class="mg-toolbar" style="margin-top:0;margin-bottom:9px;">
          <button type="button" class="mg-btn ${selectedKind === 'straight' ? 'active' : ''}" data-pipe-tool="straight">━ ${isEn ? 'Straight' : '直管'}</button>
          <button type="button" class="mg-btn ${selectedKind === 'elbow' ? 'active' : ''}" data-pipe-tool="elbow">┗ ${isEn ? 'Elbow' : '弯道'}</button>
          <button type="button" class="mg-btn ${selectedKind === 'tee' ? 'active' : ''}" data-pipe-tool="tee">┻ ${isEn ? 'Tee Split' : '三通分流'}</button>
          <button type="button" class="mg-btn ${selectedKind === 'bridge' ? 'active' : ''}" data-pipe-tool="bridge">╋ ${isEn ? 'Bridge(3)' : '立交跨桥(3)'}</button>
          <button type="button" class="mg-btn ${selectedKind === 'rotate' ? 'active' : ''}" data-pipe-tool="rotate">🔄 ${isEn ? 'Rotate' : '旋转'}</button>
          <button type="button" class="mg-btn ${selectedKind === 'erase' ? 'active' : ''}" data-pipe-tool="erase">🧽 ${isEn ? 'Erase' : '拆除'}</button>
        </div>
        <div class="mg-stage-center">${renderGridSvg(sim)}</div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn" id="mg-p-diag">💡 ${isEn ? 'Diagnose' : '工程诊断'}</button>
          ${(level.samplePlan && level.samplePlan.length)
            ? `<button type="button" class="mg-btn ${showBlueprint ? 'active' : ''}" id="mg-p-bp">📐 ${isEn ? 'Sample Plan' : '参考蓝图'}</button>`
            : ''}
          <button type="button" class="mg-btn" id="mg-p-clear">🔄 ${isEn ? 'Clear All' : '清空重铺'}</button>
        </div>
      `;

      root.querySelector('#mg-p-sz-s')?.addEventListener('click', () => { selectedSize = 'S'; render(sim); });
      root.querySelector('#mg-p-sz-l')?.addEventListener('click', () => { selectedSize = 'L'; render(sim); });
      root.querySelectorAll('[data-pipe-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedKind = btn.dataset.pipeTool;
          render(sim);
        });
      });

      root.querySelectorAll('[data-pipe-cell]').forEach((cellEl) => {
        cellEl.addEventListener('click', () => {
          const [r, c] = cellEl.dataset.pipeCell.split(',').map(Number);
          onCellClick(r, c, false);
        });
        cellEl.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          const [r, c] = cellEl.dataset.pipeCell.split(',').map(Number);
          onCellClick(r, c, true);
        });
      });

      root.querySelector('#mg-p-diag')?.addEventListener('click', () => {
        const d = diagnose(sim);
        tipZh = d.zh;
        tipEn = d.en;
        ctx.onHint(d.zh, d.en);
        render(sim);
      });

      root.querySelector('#mg-p-bp')?.addEventListener('click', () => {
        showBlueprint = !showBlueprint;
        if (showBlueprint) {
          tipZh = '📐 已显示一种参考蓝图（黄色虚影）——记住：只要满足水压、不漏水、不混色且不超预算，任何你设计的接法都能通关！';
          tipEn = '📐 Showing one sample blueprint—any leak-free, mix-free layout within budget & pressure passes!';
        }
        render(sim);
      });

      root.querySelector('#mg-p-clear')?.addEventListener('click', () => {
        placed = [];
        won = false;
        tipZh = level.tipZh;
        tipEn = level.tipEn;
        render();
      });
    }

    render();

    return {
      destroy() {
        container.innerHTML = '';
      }
    };
  }

  function injectPipeStyles() {
    // Shared .mg-* styles cover layout cleanly; nothing extra required unless needed later
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('pipe-network', {
      title: '水管工程 · 流量与管网设计',
      titleEn: 'Pipe Network · Hydraulics & Routing',
      mount,
      _engine: {
        LEVELS,
        getPorts,
        getCapacity,
        getPartCost,
        buildGridFromLevel,
        simulateNetwork
      }
    });
  }
})(window);
