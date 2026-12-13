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

  const LEVELS_30 = [
    {
      "level": 1,
      "diff": "easy",
      "cols": 5,
      "rows": 5,
      "maxBudget": 7,
      "titleZh": "第 1 关 · 初识直管引水（预算 ≤ 7）",
      "titleEn": "Level 1 · First Straight Stream (Budget ≤ 7)",
      "tipZh": "用细管(S)将左侧 4 L/s 蓝水直接连通到右侧水池即可！",
      "tipEn": "Use S-pipes to connect the 4 L/s Blue source straight across to the sink!",
      "rocks": [
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 3,
          "c": 2
        }
      ],
      "sources": [
        {
          "r": 2,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 2,
          "c": 4,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 2,
      "diff": "easy",
      "cols": 5,
      "rows": 5,
      "maxBudget": 9,
      "titleZh": "第 2 关 · 绕石弯道（预算 ≤ 9）",
      "titleEn": "Level 2 · Rock Detour Elbow (Budget ≤ 9)",
      "tipZh": "中路有巨石挡道，用弯道与直管向上绕开巨石送到右上水池！",
      "tipEn": "A rock blocks the middle—use elbows and straights to route around it!",
      "rocks": [
        {
          "r": 2,
          "c": 2
        },
        {
          "r": 3,
          "c": 2
        }
      ],
      "sources": [
        {
          "r": 2,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 4,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 2,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 1,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 3,
      "diff": "easy",
      "cols": 5,
      "rows": 5,
      "maxBudget": 12,
      "titleZh": "第 3 关 · 南下折流渠（预算 ≤ 12）",
      "titleEn": "Level 3 · Southern Bend Canal (Budget ≤ 12)",
      "tipZh": "水流从顶部向下流出，绕过岩石送到右下角蓄水池！",
      "tipEn": "Route water downward from the top source around the rocks to the bottom-right sink!",
      "rocks": [
        {
          "r": 2,
          "c": 1
        },
        {
          "r": 2,
          "c": 2
        },
        {
          "r": 1,
          "c": 3
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 1,
          "color": "blue",
          "dir": 2,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 4,
          "c": 4,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 1,
          "c": 0,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 0,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 0,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 4,
      "diff": "easy",
      "cols": 5,
      "rows": 5,
      "maxBudget": 18,
      "titleZh": "第 4 关 · 粗管高压初体验（预算 ≤ 18）",
      "titleEn": "Level 4 · High-Flow L-Pipe Intro (Budget ≤ 18)",
      "tipZh": "源头水量高达 6 L/s，细管(S)上限仅 4 L/s 会爆压！请全程使用粗管(L, 上限 8 L/s)！",
      "tipEn": "Source outputs 6 L/s—S-pipes (max 4 L/s) will burst! Use L-pipes (max 8 L/s)!",
      "rocks": [
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 2,
          "c": 2
        }
      ],
      "sources": [
        {
          "r": 1,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 3,
          "c": 4,
          "color": "blue",
          "dir": 3,
          "reqFlow": 6
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 1,
          "kind": "elbow",
          "size": "L",
          "rot": 3
        },
        {
          "r": 0,
          "c": 1,
          "kind": "elbow",
          "size": "L",
          "rot": 1
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "elbow",
          "size": "L",
          "rot": 2
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "elbow",
          "size": "L",
          "rot": 0
        }
      ]
    },
    {
      "level": 5,
      "diff": "easy",
      "cols": 6,
      "rows": 5,
      "maxBudget": 17,
      "titleZh": "第 5 关 · 一分为二 · 三通分流（预算 ≤ 17）",
      "titleEn": "Level 5 · One-to-Two Tee Split (Budget ≤ 17)",
      "tipZh": "来水 6 L/s，用粗三通分流成上下两股 3 L/s，分流后就能换回便宜的细管(S)！",
      "tipEn": "Split 6 L/s with an L-Tee into two 3 L/s branches, then switch to S-pipes!",
      "rocks": [
        {
          "r": 1,
          "c": 3
        },
        {
          "r": 3,
          "c": 3
        }
      ],
      "sources": [
        {
          "r": 2,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 6,
      "diff": "easy",
      "cols": 6,
      "rows": 5,
      "maxBudget": 16,
      "titleZh": "第 6 关 · 双池灌溉 · 早期分流（预算 ≤ 16）",
      "titleEn": "Level 6 · Early-Split Irrigation (Budget ≤ 16)",
      "tipZh": "8 L/s 水流需平均分给左右两个 4 L/s 水池，注意分流前要用粗管！",
      "tipEn": "Split 8 L/s evenly to two 4 L/s sinks—keep L-pipes upstream of the Tee!",
      "rocks": [
        {
          "r": 2,
          "c": 2
        },
        {
          "r": 2,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 3,
          "color": "blue",
          "dir": 2,
          "flow": 8
        }
      ],
      "sinks": [
        {
          "r": 4,
          "c": 0,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 4,
          "c": 5,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 0,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 0,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 0,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 2,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 7,
      "diff": "easy",
      "cols": 6,
      "rows": 5,
      "maxBudget": 17,
      "titleZh": "第 7 关 · 峡谷穿行 · 省钱优化（预算 ≤ 17）",
      "titleEn": "Level 7 · Canyon Run · Budget Tuning (Budget ≤ 17)",
      "tipZh": "岩石排成峡谷通道，合理选用弯道绕行并控制造价在预算内！",
      "tipEn": "Thread through the rock canyon and keep construction cost under budget!",
      "rocks": [
        {
          "r": 0,
          "c": 2
        },
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 3,
          "c": 1
        },
        {
          "r": 3,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 2,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 8,
      "diff": "easy",
      "cols": 6,
      "rows": 5,
      "maxBudget": 16,
      "titleZh": "第 8 关 · 阶梯双翼分水（预算 ≤ 16）",
      "titleEn": "Level 8 · Stepped Dual-Wing Split (Budget ≤ 16)",
      "tipZh": "从右侧进水向左分流给上下两座花园水池！",
      "tipEn": "Feed 6 L/s from the right and split left into top and bottom garden sinks!",
      "rocks": [
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 3,
          "c": 2
        },
        {
          "r": 2,
          "c": 1
        }
      ],
      "sources": [
        {
          "r": 2,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 1
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 9,
      "diff": "easy",
      "cols": 6,
      "rows": 5,
      "maxBudget": 15,
      "titleZh": "第 9 关 · 回廊双出口（预算 ≤ 15）",
      "titleEn": "Level 9 · Cloister Twin Outlets (Budget ≤ 15)",
      "tipZh": "8 L/s 主水先下行再分流，注意别让细管超压！",
      "tipEn": "Route the 8 L/s trunk downward with L-pipes before splitting into 4 L/s branches!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 1,
          "c": 4
        },
        {
          "r": 3,
          "c": 2
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 2,
          "color": "blue",
          "dir": 2,
          "flow": 8
        }
      ],
      "sinks": [
        {
          "r": 4,
          "c": 0,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 4,
          "c": 5,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 0,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 0,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 3,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 10,
      "diff": "easy",
      "cols": 6,
      "rows": 5,
      "maxBudget": 16,
      "titleZh": "第 10 关 · 初阶结业 · 双分流微调（预算 ≤ 16）",
      "titleEn": "Level 10 · Easy Finale · Dual Branching (Budget ≤ 16)",
      "tipZh": "用最省钱的走线完成 8 L/s 到双 4 L/s 水池的供水工程！",
      "tipEn": "Complete the 8 L/s dual-outlet network cleanly within budget!",
      "rocks": [
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 2,
          "c": 4
        },
        {
          "r": 3,
          "c": 1
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 4,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 11,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 13,
      "titleZh": "第 11 关 · 双色初交汇 · 立交跨桥（预算 ≤ 13）",
      "titleEn": "Level 11 · Dual-Color Overpass Intro (Budget ≤ 13)",
      "tipZh": "蓝水竖流、琥珀水横流，交叉处不可混流，使用「╋ 立交跨桥」分开上下两层！",
      "tipEn": "Blue flows vertically and Amber horizontally—use an Overpass Bridge at the crossing!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 4,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 2,
          "color": "blue",
          "dir": 2,
          "flow": 4
        },
        {
          "r": 2,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 5,
          "c": 2,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 12,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 17,
      "titleZh": "第 12 关 · 错位双渠跨桥（预算 ≤ 17）",
      "titleEn": "Level 12 · Offset Dual Canals (Budget ≤ 17)",
      "tipZh": "两路水流起止点错位，规划好跨桥格的位置再铺设弯道！",
      "tipEn": "With offset endpoints, align a clean perpendicular crossing for the Overpass Bridge!",
      "rocks": [
        {
          "r": 1,
          "c": 4
        },
        {
          "r": 4,
          "c": 1
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 1,
          "color": "blue",
          "dir": 2,
          "flow": 4
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 5,
          "c": 3,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 1,
          "c": 5,
          "color": "amber",
          "dir": 2,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 2,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        }
      ]
    },
    {
      "level": 13,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 25,
      "titleZh": "第 13 关 · 蓝水双支 + 琥珀横穿（预算 ≤ 25）",
      "titleEn": "Level 13 · Blue Split & Amber Crossing (Budget ≤ 25)",
      "tipZh": "8 L/s 蓝水分流后，其中一条支线需要与琥珀营养液立交跨桥！",
      "tipEn": "Split 8 L/s Blue into two 4 L/s branches and bridge over the Amber stream!",
      "rocks": [
        {
          "r": 1,
          "c": 3
        },
        {
          "r": 3,
          "c": 1
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 4,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 5,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 2,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 14,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 24,
      "titleZh": "第 14 关 · 琥珀双翼 + 蓝流直贯（预算 ≤ 24）",
      "titleEn": "Level 14 · Amber Split & Blue Spine (Budget ≤ 24)",
      "tipZh": "6 L/s 琥珀灵液上下分流，与中央纵向蓝水各自通过立交跨桥！",
      "tipEn": "Split 6 L/s Amber into two 3 L/s sinks while Blue crosses straight down via bridges!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 4,
          "c": 1
        },
        {
          "r": 3,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 2,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 6
        },
        {
          "r": 0,
          "c": 3,
          "color": "blue",
          "dir": 2,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 5,
          "c": 5,
          "color": "amber",
          "dir": 0,
          "reqFlow": 3
        },
        {
          "r": 5,
          "c": 3,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 1,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 1,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 0,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 15,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 20,
      "titleZh": "第 15 关 · 双立交十字阵（预算 ≤ 20）",
      "titleEn": "Level 15 · Twin-Bridge Junction (Budget ≤ 20)",
      "tipZh": "巨石封住了绕路空间，需要布置两座立交跨桥或巧妙绕行来隔离双色水流！",
      "tipEn": "Rocks block outer detours—use overpass bridges cleanly to keep Blue and Amber separated!",
      "rocks": [
        {
          "r": 0,
          "c": 0
        },
        {
          "r": 5,
          "c": 0
        },
        {
          "r": 1,
          "c": 4
        },
        {
          "r": 4,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 2,
          "color": "blue",
          "dir": 2,
          "flow": 6
        },
        {
          "r": 2,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 5,
          "c": 1,
          "color": "blue",
          "dir": 0,
          "reqFlow": 3
        },
        {
          "r": 5,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 2,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 4,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 16,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 21,
      "titleZh": "第 16 关 · 高低压混编管网（预算 ≤ 21）",
      "titleEn": "Level 16 · Mixed-Pressure Network (Budget ≤ 21)",
      "tipZh": "8 L/s 蓝水与 6 L/s 琥珀水均超细管上限，分流前的粗管路径越短越省钱！",
      "tipEn": "Both 8 L/s Blue and 6 L/s Amber exceed S-pipe limits—split early to save budget!",
      "rocks": [
        {
          "r": 2,
          "c": 2
        },
        {
          "r": 3,
          "c": 3
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 1,
          "color": "blue",
          "dir": 2,
          "flow": 8
        },
        {
          "r": 5,
          "c": 4,
          "color": "amber",
          "dir": 0,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 4,
          "c": 0,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 5,
          "color": "amber",
          "dir": 2,
          "reqFlow": 3
        },
        {
          "r": 5,
          "c": 1,
          "color": "amber",
          "dir": 0,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 1,
          "kind": "tee",
          "size": "L",
          "rot": 1
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 0,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 3,
          "c": 0,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 4,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 4,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 3,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 17,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 22,
      "titleZh": "第 17 关 · 对角十字跨桥（预算 ≤ 22）",
      "titleEn": "Level 17 · Diagonal Twin Crossing (Budget ≤ 22)",
      "tipZh": "蓝流从左上送往右下，琥珀流从左下送往右上，巧妙选择正交跨桥点！",
      "tipEn": "Route Blue (top-left → bottom-right) and Amber (bottom-left → top-right) with an Overpass Bridge!",
      "rocks": [
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 4,
          "c": 3
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 4
        },
        {
          "r": 5,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 5,
          "c": 5,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 0,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 4,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 1,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 18,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 27,
      "titleZh": "第 18 关 · 双色双分流枢纽（预算 ≤ 27）",
      "titleEn": "Level 18 · Twin-Splitter Hub (Budget ≤ 27)",
      "tipZh": "蓝、琥珀两路各供两座水池，在中心区域交错跨桥！",
      "tipEn": "Both Blue and Amber split to 2 sinks each—coordinate the center crossing carefully!",
      "rocks": [
        {
          "r": 0,
          "c": 2
        },
        {
          "r": 5,
          "c": 3
        }
      ],
      "sources": [
        {
          "r": 2,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 0,
          "c": 4,
          "color": "amber",
          "dir": 2,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 2,
          "reqFlow": 4
        },
        {
          "r": 5,
          "c": 1,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 5,
          "c": 5,
          "color": "amber",
          "dir": 0,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 2,
          "c": 1,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 1,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 1,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 3,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 1,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        }
      ]
    },
    {
      "level": 19,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 23,
      "titleZh": "第 19 关 · 四分流精算师（预算 ≤ 23）",
      "titleEn": "Level 19 · Four-Way Flow Accountant (Budget ≤ 23)",
      "tipZh": "8 L/s 蓝水一分为二，并与横穿的 4 L/s 琥珀水立交跨桥！",
      "tipEn": "Split 8 L/s Blue into two 4 L/s streams while bridging across the 4 L/s Amber line!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 2,
          "c": 4
        },
        {
          "r": 4,
          "c": 2
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 3,
          "color": "blue",
          "dir": 2,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 5,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "reqFlow": 4
        },
        {
          "r": 5,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 3,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 2,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 1,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 3,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 5,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 20,
      "diff": "medium",
      "cols": 6,
      "rows": 6,
      "maxBudget": 27,
      "titleZh": "第 20 关 · 中阶结业 · 双色精密配水（预算 ≤ 27）",
      "titleEn": "Level 20 · Medium Finale · Precision Routing (Budget ≤ 27)",
      "tipZh": "预算更紧啦！尽量减少弯道并尽早分流换成细管(S)。",
      "tipEn": "Tighter budget! Minimize elbows and split early to afford S-pipes.",
      "rocks": [
        {
          "r": 1,
          "c": 4
        },
        {
          "r": 3,
          "c": 1
        },
        {
          "r": 4,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 5,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 3,
          "c": 5,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 5,
          "c": 5,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 2,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 21,
      "diff": "hard",
      "cols": 7,
      "rows": 6,
      "maxBudget": 34,
      "titleZh": "第 21 关 · 三色初合 · 瑶池三脉（预算 ≤ 34）",
      "titleEn": "Level 21 · Three-Stream Elixir Intro (Budget ≤ 34)",
      "tipZh": "蓝、琥珀、翠绿三路灵液并行！8 L/s 蓝水需一分为二，其余两路穿桥或绕石。",
      "tipEn": "Route Blue (split 8 L/s), Amber, and Emerald across 7×6 without mixing!",
      "rocks": [
        {
          "r": 2,
          "c": 2
        },
        {
          "r": 4,
          "c": 2
        },
        {
          "r": 1,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 1,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        },
        {
          "r": 5,
          "c": 0,
          "color": "emerald",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 5,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 4,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 1,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 2,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 3,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 2,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 22,
      "diff": "hard",
      "cols": 7,
      "rows": 6,
      "maxBudget": 41,
      "titleZh": "第 22 关 · 双源双色四分流（预算 ≤ 41）",
      "titleEn": "Level 22 · Dual-Source Fourfold Split (Budget ≤ 41)",
      "tipZh": "8 L/s 蓝水与 8 L/s 琥珀水各自一分为二，翠露穿心而过！",
      "tipEn": "Split both 8 L/s Blue and 8 L/s Amber into 4 L/s branches while Emerald crosses through!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 4,
          "c": 1
        },
        {
          "r": 2,
          "c": 5
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 5,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "emerald",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 4,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 1,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 5,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 3,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 23,
      "diff": "hard",
      "cols": 7,
      "rows": 6,
      "maxBudget": 27,
      "titleZh": "第 23 关 · 三色星形交汇（预算 ≤ 27）",
      "titleEn": "Level 23 · Tri-Color Star Junction (Budget ≤ 27)",
      "tipZh": "三路灵液分别来自上、左、下三面，规划不冲突的立交跨桥！",
      "tipEn": "Three streams enter from top, left, and bottom—coordinate orthogonal bridge crossings!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 4,
          "c": 1
        },
        {
          "r": 1,
          "c": 5
        },
        {
          "r": 4,
          "c": 5
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 3,
          "color": "blue",
          "dir": 2,
          "flow": 6
        },
        {
          "r": 2,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        },
        {
          "r": 5,
          "c": 4,
          "color": "emerald",
          "dir": 0,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 5,
          "c": 2,
          "color": "blue",
          "dir": 0,
          "reqFlow": 3
        },
        {
          "r": 3,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 2,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 0,
          "c": 4,
          "color": "emerald",
          "dir": 2,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 1,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 24,
      "diff": "hard",
      "cols": 7,
      "rows": 6,
      "maxBudget": 42,
      "titleZh": "第 24 关 · 翠露分流 · 黄金交叉（预算 ≤ 42）",
      "titleEn": "Level 24 · Emerald Split & Golden Cross (Budget ≤ 42)",
      "tipZh": "6 L/s 翠露也要一分为二，三色共供五座水池，注意分流前用粗管！",
      "tipEn": "Split 6 L/s Emerald as well as Blue—supply 5 sinks cleanly within budget!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 4,
          "c": 1
        },
        {
          "r": 3,
          "c": 5
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        },
        {
          "r": 5,
          "c": 0,
          "color": "emerald",
          "dir": 1,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 4,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 1,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 5,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 4,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 0,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 2,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 25,
      "diff": "hard",
      "cols": 7,
      "rows": 7,
      "maxBudget": 38,
      "titleZh": "第 25 关 · 七阶方阵 · 三脉护城河（预算 ≤ 38）",
      "titleEn": "Level 25 · 7×7 Moat Tri-Stream (Budget ≤ 38)",
      "tipZh": "在 7×7 广袤管网中避开四块岩石，完成三色供水！",
      "tipEn": "Navigate around 4 boulders across the 7×7 grid to feed all 4 outlets!",
      "rocks": [
        {
          "r": 2,
          "c": 2
        },
        {
          "r": 4,
          "c": 2
        },
        {
          "r": 2,
          "c": 5
        },
        {
          "r": 5,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        },
        {
          "r": 6,
          "c": 0,
          "color": "emerald",
          "dir": 1,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 6,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 3,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 1,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 6,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 26,
      "diff": "hard",
      "cols": 7,
      "rows": 7,
      "maxBudget": 36,
      "titleZh": "第 26 关 · 四方来水 · 天星立交（预算 ≤ 36）",
      "titleEn": "Level 26 · Cardinal Inflows · Star Interchange (Budget ≤ 36)",
      "tipZh": "水源从上、左、下三方涌入，规划立交跨桥避免交叉混流！",
      "tipEn": "Streams enter from north, west, and south—build clean orthogonal overpasses!",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 5,
          "c": 1
        },
        {
          "r": 5,
          "c": 5
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 3,
          "color": "blue",
          "dir": 2,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 6
        },
        {
          "r": 6,
          "c": 4,
          "color": "emerald",
          "dir": 0,
          "flow": 4
        }
      ],
      "sinks": [
        {
          "r": 6,
          "c": 2,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 0,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 0,
          "c": 4,
          "color": "emerald",
          "dir": 2,
          "reqFlow": 4
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 5,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 4,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 27,
      "diff": "hard",
      "cols": 7,
      "rows": 7,
      "maxBudget": 52,
      "titleZh": "第 27 关 · 三脉六泉 · 全域分流（预算 ≤ 52）",
      "titleEn": "Level 27 · Tri-Stream Six-Sink Grid (Budget ≤ 52)",
      "tipZh": "蓝、琥珀、翠绿三路灵液都要一分为二，精准送达六座水池！",
      "tipEn": "Split all three streams (Blue, Amber, Emerald) to feed 6 separate sinks!",
      "rocks": [
        {
          "r": 0,
          "c": 0
        },
        {
          "r": 6,
          "c": 0
        },
        {
          "r": 2,
          "c": 1
        }
      ],
      "sources": [
        {
          "r": 1,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 6
        },
        {
          "r": 5,
          "c": 0,
          "color": "emerald",
          "dir": 1,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 3,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 1,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 5,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 2,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 6,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 1,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 0,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 2,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "elbow",
          "size": "L",
          "rot": 2
        },
        {
          "r": 4,
          "c": 1,
          "kind": "elbow",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 2,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 2,
          "c": 5,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 1,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 3
        },
        {
          "r": 6,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        }
      ]
    },
    {
      "level": 28,
      "diff": "hard",
      "cols": 7,
      "rows": 7,
      "maxBudget": 38,
      "titleZh": "第 28 关 · 乱石迷宫 · 精密穿插（预算 ≤ 38）",
      "titleEn": "Level 28 · Boulder Maze · Tight Routing (Budget ≤ 38)",
      "tipZh": "巨石密集且预算紧张，寻找最简短的绕行与跨桥点！",
      "tipEn": "Dense boulders and tight budget—find the shortest detours and bridges!",
      "rocks": [
        {
          "r": 0,
          "c": 0
        },
        {
          "r": 2,
          "c": 2
        },
        {
          "r": 3,
          "c": 1
        },
        {
          "r": 4,
          "c": 3
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 2,
          "color": "blue",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 2,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 4
        },
        {
          "r": 6,
          "c": 2,
          "color": "emerald",
          "dir": 0,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 6,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 3,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 1,
          "c": 6,
          "color": "emerald",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 0,
          "color": "emerald",
          "dir": 1,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 0,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 4,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 0,
          "c": 5,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 1,
          "c": 5,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 5,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 6,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 1,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 2,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 3,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 5,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 5,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 4,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 29,
      "diff": "hard",
      "cols": 7,
      "rows": 7,
      "maxBudget": 40,
      "titleZh": "第 29 关 · 九曲回廊 · 逆向交错（预算 ≤ 40）",
      "titleEn": "Level 29 · Nine-Bend Reverse Crossing (Budget ≤ 40)",
      "tipZh": "三色管线在有限的通道里逆向交错，每座跨桥都需物尽其用！",
      "tipEn": "Three streams cross in reverse directions—make every bridge and Tee count!",
      "rocks": [
        {
          "r": 1,
          "c": 2
        },
        {
          "r": 1,
          "c": 4
        },
        {
          "r": 5,
          "c": 2
        },
        {
          "r": 4,
          "c": 4
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 1,
          "color": "blue",
          "dir": 2,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 6
        },
        {
          "r": 6,
          "c": 5,
          "color": "emerald",
          "dir": 3,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 6,
          "c": 1,
          "color": "blue",
          "dir": 0,
          "reqFlow": 4
        },
        {
          "r": 0,
          "c": 5,
          "color": "blue",
          "dir": 2,
          "reqFlow": 4
        },
        {
          "r": 2,
          "c": 6,
          "color": "amber",
          "dir": 2,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 6,
          "color": "amber",
          "dir": 3,
          "reqFlow": 3
        },
        {
          "r": 0,
          "c": 3,
          "color": "emerald",
          "dir": 2,
          "reqFlow": 3
        },
        {
          "r": 6,
          "c": 3,
          "color": "emerald",
          "dir": 0,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 1,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 2,
          "c": 1,
          "kind": "tee",
          "size": "L",
          "rot": 1
        },
        {
          "r": 3,
          "c": 1,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 1,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 4,
          "kind": "straight",
          "size": "L",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 3,
          "c": 6,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 4,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 4,
          "kind": "elbow",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "elbow",
          "size": "L",
          "rot": 2
        },
        {
          "r": 5,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 1
        },
        {
          "r": 4,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 1
        }
      ]
    },
    {
      "level": 30,
      "diff": "hard",
      "cols": 7,
      "rows": 7,
      "maxBudget": 45,
      "titleZh": "第 30 关 · 宗师大考 · 七曜三色总枢（预算 ≤ 45）",
      "titleEn": "Level 30 · Grand Master · Tri-Color Nexus (Budget ≤ 45)",
      "tipZh": "第 30 关终极水力总控！统筹 3 色 6 池、4 块礁石与超严格的造价预算。",
      "tipEn": "Level 30 Grand Finale! Orchestrate 3 colors, 6 sinks, 4 rocks, and a razor-thin budget.",
      "rocks": [
        {
          "r": 1,
          "c": 1
        },
        {
          "r": 1,
          "c": 5
        },
        {
          "r": 5,
          "c": 0
        },
        {
          "r": 5,
          "c": 5
        }
      ],
      "sources": [
        {
          "r": 0,
          "c": 3,
          "color": "blue",
          "dir": 2,
          "flow": 8
        },
        {
          "r": 3,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "flow": 8
        },
        {
          "r": 6,
          "c": 3,
          "color": "emerald",
          "dir": 0,
          "flow": 6
        }
      ],
      "sinks": [
        {
          "r": 0,
          "c": 0,
          "color": "blue",
          "dir": 1,
          "reqFlow": 4
        },
        {
          "r": 6,
          "c": 6,
          "color": "blue",
          "dir": 3,
          "reqFlow": 4
        },
        {
          "r": 0,
          "c": 6,
          "color": "amber",
          "dir": 2,
          "reqFlow": 4
        },
        {
          "r": 6,
          "c": 0,
          "color": "amber",
          "dir": 1,
          "reqFlow": 4
        },
        {
          "r": 3,
          "c": 6,
          "color": "emerald",
          "dir": 2,
          "reqFlow": 3
        },
        {
          "r": 4,
          "c": 0,
          "color": "emerald",
          "dir": 1,
          "reqFlow": 3
        }
      ],
      "samplePlan": [
        {
          "r": 1,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 2,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 0
        },
        {
          "r": 2,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 1,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 0,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 0,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 2,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 3,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 4,
          "c": 4,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 4,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 6,
          "c": 4,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 6,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 1,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 4,
          "c": 1,
          "kind": "bridge",
          "size": "L",
          "rot": 0
        },
        {
          "r": 5,
          "c": 1,
          "kind": "elbow",
          "size": "S",
          "rot": 0
        },
        {
          "r": 5,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 2
        },
        {
          "r": 6,
          "c": 2,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 6,
          "c": 1,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 3,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 3,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 2,
          "c": 5,
          "kind": "elbow",
          "size": "S",
          "rot": 1
        },
        {
          "r": 2,
          "c": 6,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        },
        {
          "r": 1,
          "c": 6,
          "kind": "straight",
          "size": "S",
          "rot": 1
        },
        {
          "r": 5,
          "c": 3,
          "kind": "straight",
          "size": "L",
          "rot": 1
        },
        {
          "r": 4,
          "c": 3,
          "kind": "tee",
          "size": "L",
          "rot": 2
        },
        {
          "r": 4,
          "c": 2,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 5,
          "kind": "straight",
          "size": "S",
          "rot": 0
        },
        {
          "r": 4,
          "c": 6,
          "kind": "elbow",
          "size": "S",
          "rot": 3
        }
      ]
    }
  ];

  function mount(container, ctx) {
    injectPipeStyles();
    const isEn = ctx.isEn;
    const reqLevel = Math.max(0, Math.min(LEVELS_30.length, Math.floor(Number(ctx.config.level) || 0)));
    const tier = Math.max(1, Math.min(4, Number(ctx.config.tier) || 1));
    const level = reqLevel > 0 ? LEVELS_30[reqLevel - 1] : (LEVELS[tier] || LEVELS[1]);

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
              level: reqLevel || undefined,
              cost: sim.totalCost,
              summaryZh: `完成开放式水管工程（${reqLevel ? `Lv.${reqLevel}` : `Tier ${tier}`}，造价 ${sim.totalCost}/${level.maxBudget}）！`,
              summaryEn: `Approved Pipe Network (${reqLevel ? `Lv.${reqLevel}` : `Tier ${tier}`}, Cost ${sim.totalCost}/${level.maxBudget})!`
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
      const cellSz = level.cols >= 7 ? 48 : 56;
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
        LEVELS_30,
        getPorts,
        getCapacity,
        getPartCost,
        buildGridFromLevel,
        simulateNetwork
      }
    });
  }
})(window);
