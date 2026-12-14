(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const W = 840;
  const H = 440;
  const GRID = 40;
  const UNIT = 40;
  const WATER_Y = 380;

  const DT = 1 / 60;
  const SUBSTEPS = 8;
  const SOLVER_ITERS = 16;
  const GRAVITY = 420;
  const VEL_DAMP = 0.9965;
  const GRACE_TIME = 0.18;

  const MATERIALS = {
    road: {
      id: 'road',
      icon: '🛣️',
      zh: '桥面',
      en: 'Road',
      color: '#334155',
      darkColor: '#cbd5e1',
      width: 7,
      drivable: true,
      maxLen: 112,
      costPerUnit: 18,
      massPerUnit: 1.05,
      compliance: 0.000085,
      maxTensionForce: 14600,
      maxCompressionForce: 16500
    },
    wood: {
      id: 'wood',
      icon: '🪵',
      zh: '木梁',
      en: 'Wood',
      color: '#b4692e',
      darkColor: '#d97706',
      width: 5.5,
      drivable: false,
      maxLen: 126,
      costPerUnit: 9,
      massPerUnit: 0.55,
      compliance: 0.00016,
      maxTensionForce: 24500,
      maxCompressionForce: 26000
    },
    steel: {
      id: 'steel',
      icon: '🔩',
      zh: '钢梁',
      en: 'Steel',
      color: '#475569',
      darkColor: '#94a3b8',
      width: 6.5,
      drivable: false,
      maxLen: 155,
      costPerUnit: 22,
      massPerUnit: 1.15,
      compliance: 0.000042,
      maxTensionForce: 42000,
      maxCompressionForce: 45000
    },
    cable: {
      id: 'cable',
      icon: '🪢',
      zh: '钢索',
      en: 'Cable',
      color: '#0284c7',
      darkColor: '#38bdf8',
      width: 3,
      drivable: false,
      tensionOnly: true,
      maxLen: 360,
      costPerUnit: 11,
      massPerUnit: 0.18,
      compliance: 0.000075,
      maxTensionForce: 22000,
      maxCompressionForce: Infinity
    }
  };

  const VEHICLES = {
    sedan: {
      id: 'sedan',
      icon: '🚗',
      zh: '小轿车',
      en: 'Sedan',
      mass: 3.2,
      speed: 86,
      wheelbase: 34,
      wheelR: 7,
      bodyH: 15,
      color: '#ef4444'
    },
    van: {
      id: 'van',
      icon: '🚐',
      zh: '露营车',
      en: 'Van',
      mass: 4.8,
      speed: 78,
      wheelbase: 38,
      wheelR: 7.5,
      bodyH: 19,
      color: '#f59e0b'
    },
    truck: {
      id: 'truck',
      icon: '🚚',
      zh: '重卡车',
      en: 'Truck',
      mass: 7.4,
      speed: 68,
      wheelbase: 44,
      wheelR: 8.5,
      bodyH: 22,
      color: '#2563eb'
    },
    bus: {
      id: 'bus',
      icon: '🚌',
      zh: '大巴车',
      en: 'Bus',
      mass: 9.2,
      speed: 62,
      wheelbase: 50,
      wheelR: 8.5,
      bodyH: 22,
      color: '#eab308'
    },
    rally: {
      id: 'rally',
      icon: '🏎️',
      zh: '跑车',
      en: 'Sports Car',
      mass: 3.4,
      speed: 112,
      wheelbase: 34,
      wheelR: 6.5,
      bodyH: 12,
      color: '#ec4899'
    }
  };

  // Helper generators for clean, verified truss/arch/suspension blueprints
  function seg(x1, y1, x2, y2, mat) {
    return { x1, y1, x2, y2, mat };
  }

  function roadRow(xStart, xEnd, y, step = 80) {
    const out = [];
    for (let x = xStart; x < xEnd; x += step) {
      out.push(seg(x, y, Math.min(x + step, xEnd), y, 'road'));
    }
    return out;
  }

  // Flat warren truss above deck: deck anchors at xStart, xEnd at deckY; top peaks offset by +step/2
  function upperWarren(xStart, xEnd, deckY, mat, h = 40, step = 80, includeDeck = true) {
    const out = includeDeck ? roadRow(xStart, xEnd, deckY, step) : [];
    const tops = [];
    for (let x = xStart; x < xEnd; x += step) {
      const mx = x + step / 2;
      const ty = deckY - h;
      tops.push([mx, ty]);
      out.push(seg(x, deckY, mx, ty, mat));
      out.push(seg(x + step, deckY, mx, ty, mat));
    }
    for (let i = 0; i < tops.length - 1; i++) {
      out.push(seg(tops[i][0], tops[i][1], tops[i + 1][0], tops[i + 1][1], mat));
    }
    return out;
  }

  // Pratt / triangle bracing using grid vertices at (x, deckY) & (x, deckY - h)
  function gridUpperTruss(xStart, xEnd, deckY, mat, h = 40, step = 80, includeDeck = true) {
    const out = includeDeck ? roadRow(xStart, xEnd, deckY, step) : [];
    const n = Math.round((xEnd - xStart) / step);
    const mid = xStart + (n / 2) * step;
    for (let i = 0; i < n; i++) {
      const lx = xStart + i * step;
      const rx = lx + step;
      if (i > 0) out.push(seg(lx, deckY, lx, deckY - h, mat));
      if (i > 0 && i < n - 1) out.push(seg(lx, deckY - h, rx, deckY - h, mat));
      if (lx < mid) {
        out.push(seg(lx, deckY, rx, deckY - h, mat));
      } else {
        out.push(seg(lx, deckY - h, rx, deckY, mat));
      }
    }
    return out;
  }

  // Underslung triangular truss supported by cliff pins at (xStart, deckY + h) and (xEnd, deckY + h)
  function underTruss(xStart, xEnd, deckY, mat, h = 40, step = 80, includeDeck = true) {
    const out = includeDeck ? roadRow(xStart, xEnd, deckY, step) : [];
    const n = Math.round((xEnd - xStart) / step);
    const botY = deckY + h;
    for (let i = 1; i < n; i++) {
      const x = xStart + i * step;
      out.push(seg(x, deckY, x, botY, mat));
    }
    for (let i = 0; i < n; i++) {
      const lx = xStart + i * step;
      const rx = lx + step;
      if (i === 0) {
        out.push(seg(lx, botY, rx, botY, mat));
        out.push(seg(lx, botY, rx, deckY, mat));
      } else if (i === n - 1) {
        out.push(seg(lx, botY, rx, botY, mat));
        out.push(seg(lx, deckY, rx, botY, mat));
      } else {
        out.push(seg(lx, botY, rx, botY, mat));
        if (lx + step / 2 <= (xStart + xEnd) / 2) {
          out.push(seg(lx, botY, rx, deckY, mat));
        } else {
          out.push(seg(lx, deckY, rx, botY, mat));
        }
      }
    }
    return out;
  }

  // Classic symmetric arch road spanning over boat clearance with triangulated arch ribs above it
  function archClearanceBridge(xStart, xEnd, deckY, peakRise = 80, ribMat = 'wood') {
    const mid = (xStart + xEnd) / 2;
    const half = (xEnd - xStart) / 2;
    const cols = Math.round((xEnd - xStart) / 80);
    const pts = [];
    for (let i = 0; i <= cols; i++) {
      const x = xStart + i * 80;
      const u = (x - mid) / half;
      const rise = Math.round((1 - u * u) * (peakRise / 40)) * 40;
      pts.push([x, deckY - rise]);
    }
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      out.push(seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'road'));
    }
    // Lower buttress struts from cliff abutment anchor (xStart, deckY+40) & (xEnd, deckY+40)
    if (pts.length >= 4) {
      out.push(seg(xStart, deckY + 40, pts[1][0], pts[1][1], ribMat));
      out.push(seg(xEnd, deckY + 40, pts[pts.length - 2][0], pts[pts.length - 2][1], ribMat));
    }
    // Top chord connecting arch shoulder joints into rigid crown triangles
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i];
      const topY = py - 40;
      out.push(seg(px, py, px, topY, ribMat));
      if (i === 1) {
        out.push(seg(xStart, deckY, px, topY, ribMat));
      }
      if (i === pts.length - 2) {
        out.push(seg(xEnd, deckY, px, topY, ribMat));
      }
      if (i > 1) {
        const [prevX, prevY] = pts[i - 1];
        const prevTopY = prevY - 40;
        out.push(seg(prevTopX(prevX), prevTopY, px, topY, ribMat));
        if (px <= mid) {
          out.push(seg(prevX, prevY, px, topY, ribMat));
        } else {
          out.push(seg(prevX, prevTopY, px, py, ribMat));
        }
      }
    }
    function prevTopX(x) { return x; }
    return out;
  }

  function makeLevel({
    lv, band, titleZh, titleEn, tipZh, tipEn,
    leftX = 200, rightX = 640, leftY = 240, rightY = 240,
    extraAnchors = [], piers = [], towers = [], clearance = null,
    allowedMaterials = ['road', 'wood'], budget = 200,
    vehicles = ['sedan'], hintBeams = []
  }) {
    const anchors = [
      { x: leftX, y: leftY },
      { x: rightX, y: rightY },
      ...extraAnchors
    ];
    for (const p of piers) {
      anchors.push({ x: p.x, y: p.y });
    }
    for (const tw of towers) {
      for (const py of (tw.pinYs || [tw.topY])) {
        anchors.push({ x: tw.x, y: py });
      }
    }
    // Deduplicate anchors
    const seen = new Set();
    const uniqAnchors = [];
    for (const a of anchors) {
      const k = `${a.x},${a.y}`;
      if (!seen.has(k)) {
        seen.add(k);
        uniqAnchors.push({ x: a.x, y: a.y });
      }
    }
    return {
      lv,
      band,
      titleZh,
      titleEn,
      tipZh,
      tipEn,
      leftDeck: { x1: 0, x2: leftX, y: leftY },
      rightDeck: { x1: rightX, x2: W, y: rightY },
      startX: Math.max(46, leftX - 110),
      finishX: Math.min(W - 44, rightX + 95),
      waterY: WATER_Y,
      piers,
      towers,
      clearance,
      anchors: uniqAnchors,
      allowedMaterials,
      budget,
      vehicles,
      hintBeams
    };
  }

  const LEVELS = [
    // ==================== EASY (Lv.1–10) ====================
    makeLevel({
      lv: 1, band: 'easy',
      titleZh: '第 1 关 · 初建小桥', titleEn: 'Lv.1 · First Span',
      tipZh: '点击并拖动连接左右两个绿色锚点铺设「桥面」，再用木梁搭建三角支撑。',
      tipEn: 'Connect both anchor pins with Road, then add simple triangular Wood bracing.',
      leftX: 320, rightX: 520, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 320, y: 280 }, { x: 520, y: 280 }],
      allowedMaterials: ['road', 'wood'],
      budget: 180,
      vehicles: ['sedan'],
      hintBeams: [
        ...roadRow(320, 520, 240, 100),
        seg(320, 280, 420, 240, 'wood'),
        seg(520, 280, 420, 240, 'wood')
      ]
    }),
    makeLevel({
      lv: 2, band: 'easy',
      titleZh: '第 2 关 · 三角稳固原则', titleEn: 'Lv.2 · Golden Triangle',
      tipZh: '三角形是最稳定的结构！在桥面上方或下方用木梁架起三角桁架。',
      tipEn: 'Triangles resist bending! Build a Wood A-frame truss above the Road deck.',
      leftX: 280, rightX: 560, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 280, y: 280 }, { x: 560, y: 280 }],
      allowedMaterials: ['road', 'wood'],
      budget: 230,
      vehicles: ['sedan'],
      hintBeams: [
        ...roadRow(280, 560, 240, 70),
        seg(280, 280, 350, 240, 'wood'),
        seg(560, 280, 490, 240, 'wood'),
        seg(350, 240, 420, 200, 'wood'),
        seg(490, 240, 420, 200, 'wood'),
        seg(420, 240, 420, 200, 'wood')
      ]
    }),
    makeLevel({
      lv: 3, band: 'easy',
      titleZh: '第 3 关 · 岩岸斜撑', titleEn: 'Lv.3 · Cliff Buttress',
      tipZh: '利用两岸下方岩壁锚点向上斜撑，可以把桥梁重量直接导回山体。',
      tipEn: 'Brace upward from the lower cliff pins to channel load directly into rock.',
      leftX: 280, rightX: 520, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 280, y: 280 }, { x: 520, y: 280 }],
      allowedMaterials: ['road', 'wood'],
      budget: 280,
      vehicles: ['van'],
      hintBeams: underTruss(280, 520, 240, 'wood', 40, 80, true)
    }),
    makeLevel({
      lv: 4, band: 'easy',
      titleZh: '第 4 关 · 沃伦木桁架', titleEn: 'Lv.4 · Warren Wood Truss',
      tipZh: '连续三角形组成「沃伦桁架」，是现代木桥与铁桥最经典的承重形态。',
      tipEn: 'Chained triangles form a classic Warren truss—strong across wider spans.',
      leftX: 240, rightX: 560, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 240, y: 280 }, { x: 560, y: 280 }],
      allowedMaterials: ['road', 'wood'],
      budget: 330,
      vehicles: ['van'],
      hintBeams: upperWarren(240, 560, 240, 'wood', 40, 80, true)
    }),
    makeLevel({
      lv: 5, band: 'easy',
      titleZh: '第 5 关 · 缓坡过河', titleEn: 'Lv.5 · Gentle Slope',
      tipZh: '两岸高度差 40px 时，可平缓斜铺桥面并搭配斜撑桁架。',
      tipEn: 'Bridge a 40px elevation drop with sloped Road segments braced cleanly below.',
      leftX: 280, rightX: 520, leftY: 240, rightY: 200,
      extraAnchors: [{ x: 280, y: 280 }, { x: 520, y: 240 }],
      allowedMaterials: ['road', 'wood'],
      budget: 260,
      vehicles: ['sedan'],
      hintBeams: [
        seg(280, 240, 360, 240, 'road'),
        seg(360, 240, 440, 200, 'road'),
        seg(440, 200, 520, 200, 'road'),
        seg(280, 280, 360, 240, 'wood'),
        seg(280, 280, 360, 280, 'wood'),
        seg(360, 240, 360, 280, 'wood'),
        seg(360, 280, 440, 240, 'wood'),
        seg(360, 240, 440, 240, 'wood'),
        seg(440, 200, 440, 240, 'wood'),
        seg(440, 240, 520, 240, 'wood')
      ]
    }),
    makeLevel({
      lv: 6, band: 'easy',
      titleZh: '第 6 关 · 河心石墩', titleEn: 'Lv.6 · River Pier Support',
      tipZh: '善用河中央的石墩锚点！将长桥拆成两跨会轻松很多。',
      tipEn: 'Use the stone pier pin in mid-river to split a long bridge into two easy spans.',
      leftX: 200, rightX: 640, leftY: 240, rightY: 240,
      piers: [{ x: 420, y: 280, w: 36 }],
      extraAnchors: [{ x: 200, y: 280 }, { x: 640, y: 280 }],
      allowedMaterials: ['road', 'wood'],
      budget: 520,
      vehicles: ['van'],
      hintBeams: [
        ...roadRow(200, 520, 240, 80),
        ...roadRow(520, 640, 240, 60),
        seg(200, 280, 280, 240, 'wood'),
        seg(200, 280, 280, 280, 'wood'),
        seg(280, 240, 280, 280, 'wood'),
        seg(280, 280, 360, 240, 'wood'),
        seg(280, 280, 360, 280, 'wood'),
        seg(360, 240, 360, 280, 'wood'),
        seg(360, 280, 420, 280, 'wood'),
        seg(360, 240, 420, 280, 'wood'),
        seg(440, 240, 420, 280, 'wood'),
        seg(440, 240, 520, 280, 'wood'),
        seg(420, 280, 520, 280, 'wood'),
        seg(520, 240, 520, 280, 'wood'),
        seg(520, 280, 580, 240, 'wood'),
        seg(520, 280, 640, 280, 'wood'),
        seg(580, 240, 640, 280, 'wood')
      ]
    }),
    makeLevel({
      lv: 7, band: 'easy',
      titleZh: '第 7 关 · 双车同行', titleEn: 'Lv.7 · Two-Car Convoy',
      tipZh: '两辆小车前后驶入桥面，桁架的连续上弦能帮你稳住桥面振动。',
      tipEn: 'Two cars load the deck together—use a continuous top chord across all triangles.',
      leftX: 240, rightX: 560, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 240, y: 280 }, { x: 560, y: 280 }],
      allowedMaterials: ['road', 'wood'],
      budget: 380,
      vehicles: ['sedan', 'van'],
      hintBeams: [
        ...upperWarren(240, 560, 240, 'wood', 40, 80, true),
        seg(240, 280, 320, 240, 'wood'),
        seg(560, 280, 480, 240, 'wood')
      ]
    }),
    makeLevel({
      lv: 8, band: 'easy',
      titleZh: '第 8 关 · 上下合璧木桁', titleEn: 'Lv.8 · Double-Chained Truss',
      tipZh: '跨度达到 5 格时，把上下弦斜撑与山体下锚点联动，刚度大幅提升。',
      tipEn: 'Link upper Warren triangles with cliff knee-braces across this 5-cell span.',
      leftX: 200, rightX: 600, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 200, y: 280 }, { x: 600, y: 280 }],
      allowedMaterials: ['road', 'wood'],
      budget: 580,
      vehicles: ['van'],
      hintBeams: [
        ...upperWarren(200, 600, 240, 'wood', 40, 80, true),
        seg(200, 280, 280, 240, 'wood'),
        seg(200, 280, 280, 280, 'wood'),
        seg(280, 240, 280, 280, 'wood'),
        seg(280, 280, 360, 240, 'wood'),
        seg(600, 280, 520, 240, 'wood'),
        seg(600, 280, 520, 280, 'wood'),
        seg(520, 240, 520, 280, 'wood'),
        seg(520, 280, 440, 240, 'wood')
      ]
    }),
    makeLevel({
      lv: 9, band: 'easy',
      titleZh: '第 9 关 · 钢索初体验', titleEn: 'Lv.9 · Suspension Intro',
      tipZh: '首次解锁「钢索」！钢索超长且只受拉力，适合从高塔斜拉承托桥面。',
      tipEn: 'Cables are extra-long & tension-only—hang deck joints cleanly from the center pylon!',
      leftX: 200, rightX: 600, leftY: 240, rightY: 240,
      towers: [{ x: 400, topY: 120, baseY: 240, pinYs: [120] }],
      extraAnchors: [{ x: 200, y: 280 }, { x: 600, y: 280 }],
      allowedMaterials: ['road', 'wood', 'cable'],
      budget: 430,
      vehicles: ['van'],
      hintBeams: [
        ...roadRow(200, 600, 240, 80),
        seg(200, 280, 280, 240, 'wood'),
        seg(600, 280, 520, 240, 'wood'),
        seg(400, 120, 280, 240, 'cable'),
        seg(400, 120, 360, 240, 'cable'),
        seg(400, 120, 440, 240, 'cable'),
        seg(400, 120, 520, 240, 'cable')
      ]
    }),
    makeLevel({
      lv: 10, band: 'easy',
      titleZh: '第 10 关 · 重卡初试炼', titleEn: 'Lv.10 · Heavy Truck Trial',
      tipZh: '重型卡车首次登场！需要用上下复合木桁架或钢索协同承重。',
      tipEn: 'Your first Heavy Truck! Combine upper trusses with lower abutment bracing.',
      leftX: 200, rightX: 600, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 200, y: 280 }, { x: 600, y: 280 }],
      allowedMaterials: ['road', 'wood', 'cable'],
      budget: 680,
      vehicles: ['truck'],
      hintBeams: [
        ...upperWarren(200, 600, 240, 'wood', 40, 80, true),
        ...underTruss(200, 600, 240, 'wood', 40, 80, false)
      ]
    }),

    // ==================== MEDIUM (Lv.11–20) ====================
    makeLevel({
      lv: 11, band: 'medium',
      titleZh: '第 11 关 · 钢梁初铸', titleEn: 'Lv.11 · Structural Steel',
      tipZh: '中级篇章解锁高强度「钢梁」！钢梁抗压与抗拉强度翻倍，轻松扛住大卡车。',
      tipEn: 'Steel beams unlock now—twice the strength for longer heavy-truck spans!',
      leftX: 200, rightX: 640, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 200, y: 280 }, { x: 640, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 920,
      vehicles: ['truck'],
      hintBeams: [
        ...roadRow(200, 600, 240, 80),
        seg(600, 240, 640, 240, 'road'),
        ...upperWarren(200, 600, 240, 'steel', 40, 80, false),
        seg(600, 240, 640, 280, 'steel'),
        seg(640, 280, 560, 200, 'steel'),
        seg(200, 280, 280, 240, 'steel')
      ]
    }),
    makeLevel({
      lv: 12, band: 'medium',
      titleZh: '第 12 关 · 帆船通航拱桥', titleEn: 'Lv.12 · Sailboat Arch',
      tipZh: '河中有帆船通行净空区！任何桥梁杆件都不能穿过虚线区域，请向上造拱桥。',
      tipEn: 'Keep clear of the dashed boat lane! Arch the Road deck cleanly over the mast.',
      leftX: 200, rightX: 600, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 200, y: 280 }, { x: 600, y: 280 }],
      clearance: { x1: 315, y1: 220, x2: 485, y2: 380 },
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 620,
      vehicles: ['van'],
      hintBeams: archClearanceBridge(200, 600, 240, 80, 'wood')
    }),
    makeLevel({
      lv: 13, band: 'medium',
      titleZh: '第 13 关 · 高低峡谷阶梯', titleEn: 'Lv.13 · Stepped Canyon',
      tipZh: '左右岸落差 80px，借助高塔斜拉索和钢梁逐段抬升桥面。',
      tipEn: 'An 80px cliff climb—step the deck upward and anchor with cliff braces + steel.',
      leftX: 240, rightX: 560, leftY: 280, rightY: 200,
      extraAnchors: [{ x: 240, y: 320 }, { x: 560, y: 240 }],
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 560,
      vehicles: ['van'],
      hintBeams: [
        seg(240, 280, 320, 280, 'road'),
        seg(320, 280, 400, 240, 'road'),
        seg(400, 240, 480, 200, 'road'),
        seg(480, 200, 560, 200, 'road'),
        seg(240, 320, 320, 280, 'steel'),
        seg(240, 320, 320, 320, 'wood'),
        seg(320, 280, 320, 320, 'wood'),
        seg(320, 320, 400, 280, 'wood'),
        seg(320, 280, 400, 280, 'wood'),
        seg(400, 240, 400, 280, 'wood'),
        seg(400, 280, 480, 240, 'wood'),
        seg(400, 240, 480, 240, 'wood'),
        seg(480, 200, 480, 240, 'wood'),
        seg(480, 240, 560, 240, 'steel'),
        seg(560, 240, 480, 200, 'steel')
      ]
    }),
    makeLevel({
      lv: 14, band: 'medium',
      titleZh: '第 14 关 · 双塔悬索桥', titleEn: 'Lv.14 · Twin-Tower Suspension',
      tipZh: '利用两岸高耸索塔用「钢索」悬吊桥面，主跨内保持轻量化三角形即可！',
      tipEn: 'Hang every deck joint from both high pylons with tension Cables!',
      leftX: 160, rightX: 680, leftY: 240, rightY: 240,
      towers: [
        { x: 240, topY: 120, baseY: 240, pinYs: [120] },
        { x: 600, topY: 120, baseY: 240, pinYs: [120] }
      ],
      extraAnchors: [{ x: 160, y: 280 }, { x: 680, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 800,
      vehicles: ['truck'],
      hintBeams: [
        ...roadRow(160, 640, 240, 80),
        seg(640, 240, 680, 240, 'road'),
        seg(160, 280, 240, 240, 'steel'),
        seg(680, 280, 600, 240, 'steel'),
        seg(240, 120, 320, 240, 'cable'),
        seg(240, 120, 400, 240, 'cable'),
        seg(240, 120, 480, 240, 'cable'),
        seg(600, 120, 400, 240, 'cable'),
        seg(600, 120, 480, 240, 'cable'),
        seg(600, 120, 560, 240, 'cable'),
        seg(320, 240, 360, 200, 'wood'),
        seg(400, 240, 360, 200, 'wood'),
        seg(400, 240, 440, 200, 'wood'),
        seg(480, 240, 440, 200, 'wood'),
        seg(360, 200, 440, 200, 'wood')
      ]
    }),
    makeLevel({
      lv: 15, band: 'medium',
      titleZh: '第 15 关 · 双墩大长桥', titleEn: 'Lv.15 · Twin-Pier Viaduct',
      tipZh: '三段连续跨度横跨宽阔河谷，中段配合中央双石墩稳定分载。',
      tipEn: 'Three crisp spans resting across twin river piers keep stress well below 50%.',
      leftX: 120, rightX: 720, leftY: 240, rightY: 240,
      piers: [{ x: 320, y: 280, w: 32 }, { x: 520, y: 280, w: 32 }],
      extraAnchors: [{ x: 120, y: 280 }, { x: 720, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 740,
      vehicles: ['van', 'truck'],
      hintBeams: [
        ...roadRow(120, 680, 240, 80),
        seg(680, 240, 720, 240, 'road'),
        seg(120, 280, 200, 240, 'wood'),
        seg(200, 240, 260, 280, 'wood'),
        seg(260, 280, 320, 280, 'wood'),
        seg(260, 280, 280, 240, 'wood'),
        seg(280, 240, 320, 280, 'steel'),
        seg(360, 240, 320, 280, 'steel'),
        seg(360, 240, 400, 200, 'wood'),
        seg(440, 240, 400, 200, 'wood'),
        seg(440, 240, 480, 200, 'wood'),
        seg(520, 240, 480, 200, 'wood'),
        seg(400, 200, 480, 200, 'wood'),
        seg(440, 240, 520, 280, 'steel'),
        seg(520, 240, 520, 280, 'steel'),
        seg(600, 240, 520, 280, 'steel'),
        seg(600, 240, 640, 280, 'wood'),
        seg(520, 280, 640, 280, 'wood'),
        seg(640, 280, 720, 280, 'wood'),
        seg(640, 280, 680, 240, 'wood'),
        seg(680, 240, 720, 280, 'wood')
      ]
    }),
    makeLevel({
      lv: 16, band: 'medium',
      titleZh: '第 16 关 · 精打细算', titleEn: 'Lv.16 · Tight Budget',
      tipZh: '预算十分紧张！尽可能多用性价比极高的「木梁」做高效三角。',
      tipEn: 'Strict budget! Rely on cost-efficient Wood triangles—save Steel for key joints.',
      leftX: 240, rightX: 600, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 240, y: 280 }, { x: 600, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 340,
      vehicles: ['sedan', 'rally'],
      hintBeams: [
        ...roadRow(240, 560, 240, 80),
        seg(560, 240, 600, 240, 'road'),
        seg(240, 280, 320, 240, 'wood'),
        seg(320, 240, 360, 200, 'wood'),
        seg(400, 240, 360, 200, 'wood'),
        seg(400, 240, 440, 200, 'wood'),
        seg(480, 240, 440, 200, 'wood'),
        seg(480, 240, 520, 200, 'wood'),
        seg(560, 240, 520, 200, 'wood'),
        seg(360, 200, 440, 200, 'wood'),
        seg(440, 200, 520, 200, 'wood'),
        seg(600, 280, 560, 240, 'wood')
      ]
    }),
    makeLevel({
      lv: 17, band: 'medium',
      titleZh: '第 17 关 · 重卡下陡坡', titleEn: 'Lv.17 · Downhill Heavy Haul',
      tipZh: '重型卡车从高处俯冲冲击下坡桥面，下端衔接点必须用钢梁顶住推力！',
      tipEn: 'The Heavy Truck slams downward onto the lower bank—anchor the base with Steel!',
      leftX: 240, rightX: 560, leftY: 200, rightY: 280,
      extraAnchors: [{ x: 240, y: 240 }, { x: 560, y: 320 }],
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 560,
      vehicles: ['truck'],
      hintBeams: [
        seg(240, 200, 320, 200, 'road'),
        seg(320, 200, 400, 240, 'road'),
        seg(400, 240, 480, 280, 'road'),
        seg(480, 280, 560, 280, 'road'),
        seg(240, 240, 320, 200, 'steel'),
        seg(240, 240, 320, 240, 'wood'),
        seg(320, 200, 320, 240, 'wood'),
        seg(320, 240, 400, 280, 'wood'),
        seg(320, 240, 400, 240, 'wood'),
        seg(400, 240, 400, 280, 'wood'),
        seg(400, 280, 480, 320, 'steel'),
        seg(400, 240, 480, 280, 'steel'),
        seg(400, 280, 480, 280, 'wood'),
        seg(480, 280, 480, 320, 'wood'),
        seg(480, 320, 560, 320, 'steel'),
        seg(560, 320, 480, 280, 'steel')
      ]
    }),
    makeLevel({
      lv: 18, band: 'medium',
      titleZh: '第 18 关 · 单塔斜拉帆桥', titleEn: 'Lv.18 · Cable-Stayed Sail Span',
      tipZh: '兼顾上方帆船净空！利用高塔向两侧拉出放射状钢索，托起拱形桥面。',
      tipEn: 'Stay above the sailboat zone while radiating Steel Cables from the tall central pylon!',
      leftX: 160, rightX: 680, leftY: 240, rightY: 240,
      towers: [{ x: 420, topY: 80, baseY: 200, pinYs: [80, 120] }],
      extraAnchors: [{ x: 160, y: 280 }, { x: 680, y: 280 }],
      clearance: { x1: 240, y1: 215, x2: 365, y2: 380 },
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 760,
      vehicles: ['van', 'sedan'],
      hintBeams: [
        seg(160, 240, 240, 200, 'road'),
        seg(240, 200, 320, 200, 'road'),
        seg(320, 200, 400, 200, 'road'),
        seg(400, 200, 480, 200, 'road'),
        seg(480, 200, 560, 200, 'road'),
        seg(560, 200, 600, 240, 'road'),
        seg(600, 240, 680, 240, 'road'),
        seg(160, 280, 240, 200, 'steel'),
        seg(680, 280, 600, 240, 'steel'),
        seg(420, 80, 240, 200, 'cable'),
        seg(420, 80, 320, 200, 'cable'),
        seg(420, 80, 400, 200, 'cable'),
        seg(420, 80, 480, 200, 'cable'),
        seg(420, 80, 560, 200, 'cable'),
        seg(420, 120, 320, 200, 'steel'),
        seg(420, 120, 400, 200, 'wood'),
        seg(420, 120, 480, 200, 'steel')
      ]
    }),
    makeLevel({
      lv: 19, band: 'medium',
      titleZh: '第 19 关 · 双重卡编队', titleEn: 'Lv.19 · Dual-Truck Convoy',
      tipZh: '两辆重型卡车接连通过，钢梁主桁配双侧下弦支撑确保万无一失。',
      tipEn: 'Two Heavy Trucks roll in convoy! Reinforce the Steel deck truss with cliff steel braces.',
      leftX: 200, rightX: 600, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 200, y: 280 }, { x: 600, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 980,
      vehicles: ['truck', 'truck'],
      hintBeams: [
        ...upperWarren(200, 600, 240, 'steel', 40, 80, true),
        seg(200, 280, 280, 240, 'steel'),
        seg(600, 280, 520, 240, 'steel'),
        seg(200, 280, 280, 280, 'steel'),
        seg(280, 240, 280, 280, 'wood'),
        seg(600, 280, 520, 280, 'steel'),
        seg(520, 240, 520, 280, 'wood')
      ]
    }),
    makeLevel({
      lv: 20, band: 'medium',
      titleZh: '第 20 关 · 夕阳大跨拱门', titleEn: 'Lv.20 · Sunset Grand Arch',
      tipZh: '中级终极考题：用钢拱桥跨越大游轮航道，让大巴稳稳通行！',
      tipEn: 'Medium Finale! Span the wide ship channel with a Steel arch so the Tour Bus crosses.',
      leftX: 160, rightX: 680, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 160, y: 200 }, { x: 160, y: 280 }, { x: 680, y: 200 }, { x: 680, y: 280 }],
      clearance: { x1: 315, y1: 215, x2: 525, y2: 380 },
      allowedMaterials: ['road', 'wood', 'steel'],
      budget: 1180,
      vehicles: ['bus'],
      hintBeams: [
        seg(160, 240, 240, 200, 'road'),
        seg(240, 200, 320, 200, 'road'),
        seg(320, 200, 420, 160, 'road'),
        seg(420, 160, 520, 200, 'road'),
        seg(520, 200, 600, 200, 'road'),
        seg(600, 200, 680, 240, 'road'),
        seg(160, 280, 240, 200, 'steel'),
        seg(160, 200, 240, 200, 'steel'),
        seg(160, 200, 240, 160, 'steel'),
        seg(240, 200, 240, 160, 'steel'),
        seg(240, 160, 320, 160, 'steel'),
        seg(240, 200, 320, 160, 'steel'),
        seg(320, 200, 320, 160, 'steel'),
        seg(320, 160, 420, 120, 'steel'),
        seg(420, 160, 420, 120, 'steel'),
        seg(320, 200, 420, 120, 'steel'),
        seg(420, 120, 520, 160, 'steel'),
        seg(420, 120, 520, 200, 'steel'),
        seg(520, 200, 520, 160, 'steel'),
        seg(520, 160, 600, 160, 'steel'),
        seg(520, 160, 600, 200, 'steel'),
        seg(600, 200, 600, 160, 'steel'),
        seg(680, 200, 600, 160, 'steel'),
        seg(680, 200, 600, 200, 'steel'),
        seg(680, 280, 600, 200, 'steel')
      ]
    }),

    // ==================== HARD (Lv.21–30) ====================
    makeLevel({
      lv: 21, band: 'hard',
      titleZh: '第 21 关 · 星夜无墩长虹', titleEn: 'Lv.21 · Midnight Clear Span',
      tipZh: '高级篇开启！12 格全无桥墩深谷，必须用深钢桁架组合承受重卡弯矩。',
      tipEn: 'Hard Band begins! Zero piers across 12 cells—build a deep Steel Pratt truss.',
      leftX: 160, rightX: 680, leftY: 240, rightY: 240,
      extraAnchors: [{ x: 160, y: 160 }, { x: 160, y: 280 }, { x: 680, y: 160 }, { x: 680, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 1320,
      vehicles: ['truck'],
      hintBeams: [
        ...roadRow(160, 640, 240, 80),
        seg(640, 240, 680, 240, 'road'),
        seg(160, 160, 240, 160, 'steel'),
        seg(160, 160, 240, 240, 'steel'),
        seg(160, 280, 240, 240, 'steel'),
        seg(240, 240, 240, 160, 'steel'),
        seg(240, 160, 320, 160, 'steel'),
        seg(240, 240, 320, 160, 'steel'),
        seg(320, 240, 320, 160, 'steel'),
        seg(320, 160, 400, 160, 'steel'),
        seg(320, 240, 400, 160, 'steel'),
        seg(400, 240, 400, 160, 'steel'),
        seg(400, 160, 480, 160, 'steel'),
        seg(400, 160, 480, 240, 'steel'),
        seg(480, 240, 480, 160, 'steel'),
        seg(480, 160, 560, 160, 'steel'),
        seg(480, 160, 560, 240, 'steel'),
        seg(560, 240, 560, 160, 'steel'),
        seg(560, 160, 640, 160, 'steel'),
        seg(560, 160, 640, 240, 'steel'),
        seg(640, 240, 640, 160, 'steel'),
        seg(680, 160, 640, 160, 'steel'),
        seg(680, 160, 640, 240, 'steel'),
        seg(680, 280, 640, 240, 'steel')
      ]
    }),
    makeLevel({
      lv: 22, band: 'hard',
      titleZh: '第 22 关 · 巨轮悬索大桥', titleEn: 'Lv.22 · Tall Ship Suspension',
      tipZh: '宽阔巨轮净空 + 极远两岸，先用桥面拱绕开净空，再借双塔钢索全部提拉起来！',
      tipEn: 'Lift an elevated Road span clear of the tall ship channel using twin Cable towers.',
      leftX: 160, rightX: 680, leftY: 240, rightY: 240,
      towers: [
        { x: 240, topY: 80, baseY: 240, pinYs: [80] },
        { x: 600, topY: 80, baseY: 240, pinYs: [80] }
      ],
      extraAnchors: [{ x: 160, y: 280 }, { x: 680, y: 280 }],
      clearance: { x1: 315, y1: 215, x2: 525, y2: 380 },
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 920,
      vehicles: ['bus'],
      hintBeams: [
        seg(160, 240, 240, 240, 'road'),
        seg(240, 240, 320, 200, 'road'),
        seg(320, 200, 420, 200, 'road'),
        seg(420, 200, 520, 200, 'road'),
        seg(520, 200, 600, 240, 'road'),
        seg(600, 240, 680, 240, 'road'),
        seg(240, 80, 320, 200, 'cable'),
        seg(240, 80, 420, 200, 'cable'),
        seg(600, 80, 420, 200, 'cable'),
        seg(600, 80, 520, 200, 'cable'),
        seg(320, 200, 370, 160, 'steel'),
        seg(420, 200, 370, 160, 'steel'),
        seg(420, 200, 470, 160, 'steel'),
        seg(520, 200, 470, 160, 'steel'),
        seg(370, 160, 470, 160, 'steel'),
        seg(160, 280, 240, 240, 'steel'),
        seg(680, 280, 600, 240, 'steel')
      ]
    }),
    makeLevel({
      lv: 23, band: 'hard',
      titleZh: '第 23 关 · 巴士重卡双星', titleEn: 'Lv.23 · Bus & Truck Tandem',
      tipZh: '大巴 + 重卡双车同时压境，中央石墩配合双侧钢桁架才能扛住极限重量！',
      tipEn: 'Bus + Truck tandem load! Combine the mid-pier with deep Steel truss chords.',
      leftX: 120, rightX: 720, leftY: 240, rightY: 240,
      piers: [{ x: 420, y: 280, w: 36 }],
      extraAnchors: [{ x: 120, y: 200 }, { x: 120, y: 280 }, { x: 720, y: 200 }, { x: 720, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 1360,
      vehicles: ['bus', 'truck'],
      hintBeams: [
        ...roadRow(120, 680, 240, 80),
        seg(680, 240, 720, 240, 'road'),
        seg(120, 200, 200, 200, 'steel'),
        seg(120, 200, 200, 240, 'steel'),
        seg(120, 280, 200, 240, 'steel'),
        seg(200, 240, 200, 200, 'steel'),
        seg(200, 200, 280, 200, 'steel'),
        seg(200, 240, 280, 200, 'steel'),
        seg(280, 240, 280, 200, 'steel'),
        seg(280, 200, 360, 200, 'steel'),
        seg(280, 240, 360, 200, 'steel'),
        seg(360, 240, 360, 200, 'steel'),
        seg(360, 200, 420, 240, 'steel'),
        seg(360, 240, 420, 280, 'steel'),
        seg(440, 240, 420, 280, 'steel'),
        seg(420, 240, 440, 200, 'steel'),
        seg(440, 240, 440, 200, 'steel'),
        seg(440, 200, 520, 200, 'steel'),
        seg(440, 200, 520, 240, 'steel'),
        seg(520, 240, 520, 200, 'steel'),
        seg(520, 200, 600, 200, 'steel'),
        seg(520, 200, 600, 240, 'steel'),
        seg(600, 240, 600, 200, 'steel'),
        seg(600, 200, 680, 200, 'steel'),
        seg(600, 200, 680, 240, 'steel'),
        seg(680, 240, 680, 200, 'steel'),
        seg(720, 200, 680, 200, 'steel'),
        seg(720, 200, 680, 240, 'steel'),
        seg(720, 280, 680, 240, 'steel')
      ]
    }),
    makeLevel({
      lv: 24, band: 'hard',
      titleZh: '第 24 关 · 极限省钱大考', titleEn: 'Lv.24 · Razor Budget Span',
      tipZh: '极低预算下通过两辆高速跑车，用高塔钢索取代昂贵钢梁是制胜关键。',
      tipEn: 'Ultra-tight budget for two Rally cars—hang lightweight Wood deck on Cables!',
      leftX: 160, rightX: 680, leftY: 240, rightY: 240,
      towers: [{ x: 420, topY: 120, baseY: 240, pinYs: [120] }],
      extraAnchors: [{ x: 160, y: 280 }, { x: 680, y: 280 }],
      allowedMaterials: ['road', 'wood', 'cable'],
      budget: 620,
      vehicles: ['rally', 'rally'],
      hintBeams: [
        ...roadRow(160, 640, 240, 80),
        seg(640, 240, 680, 240, 'road'),
        seg(160, 280, 240, 240, 'wood'),
        seg(680, 280, 600, 240, 'wood'),
        seg(420, 120, 240, 240, 'cable'),
        seg(420, 120, 320, 240, 'cable'),
        seg(420, 120, 400, 240, 'cable'),
        seg(420, 120, 480, 240, 'cable'),
        seg(420, 120, 560, 240, 'cable'),
        seg(420, 120, 640, 240, 'cable')
      ]
    }),
    makeLevel({
      lv: 25, band: 'hard',
      titleZh: '第 25 关 · 悬崖飞跃天梯', titleEn: 'Lv.25 · Cliffside Skyclimb',
      tipZh: '高差 80px 的深谷上坡还要扛住重卡爬坡，高塔钢索可以完美分担拉力。',
      tipEn: 'Haul a Heavy Truck up an 80px gorge climb by pairing Steel trusses with Cables.',
      leftX: 160, rightX: 640, leftY: 280, rightY: 200,
      towers: [{ x: 400, topY: 80, baseY: 200, pinYs: [80] }],
      extraAnchors: [{ x: 160, y: 320 }, { x: 640, y: 240 }],
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 880,
      vehicles: ['truck'],
      hintBeams: [
        seg(160, 280, 240, 280, 'road'),
        seg(240, 280, 320, 240, 'road'),
        seg(320, 240, 400, 240, 'road'),
        seg(400, 240, 480, 200, 'road'),
        seg(480, 200, 560, 200, 'road'),
        seg(560, 200, 640, 200, 'road'),
        seg(160, 320, 240, 280, 'steel'),
        seg(240, 280, 320, 280, 'steel'),
        seg(320, 240, 320, 280, 'wood'),
        seg(320, 280, 400, 240, 'steel'),
        seg(400, 240, 480, 240, 'steel'),
        seg(480, 200, 480, 240, 'wood'),
        seg(480, 240, 560, 200, 'steel'),
        seg(560, 200, 640, 240, 'steel'),
        seg(400, 80, 240, 280, 'cable'),
        seg(400, 80, 320, 240, 'cable'),
        seg(400, 80, 400, 240, 'cable'),
        seg(400, 80, 480, 200, 'cable'),
        seg(400, 80, 560, 200, 'cable')
      ]
    }),
    makeLevel({
      lv: 26, band: 'hard',
      titleZh: '第 26 关 · 双舰并行航道', titleEn: 'Lv.26 · Twin-Channel Bridge',
      tipZh: '左右各有一条帆船航道，只有正中石墩可落地，造出经典的双跨斜拉 M 型桥！',
      tipEn: 'Two separate boat lanes flank a center pier—craft a symmetric twin-arch/cable span!',
      leftX: 120, rightX: 720, leftY: 240, rightY: 240,
      piers: [{ x: 420, y: 240, w: 34 }],
      towers: [{ x: 420, topY: 80, baseY: 240, pinYs: [80] }],
      extraAnchors: [{ x: 120, y: 280 }, { x: 720, y: 280 }],
      clearance: { x1: 210, y1: 215, x2: 330, y2: 380 },
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 900,
      vehicles: ['van', 'truck'],
      hintBeams: [
        seg(120, 240, 200, 200, 'road'),
        seg(200, 200, 280, 200, 'road'),
        seg(280, 200, 360, 200, 'road'),
        seg(360, 200, 420, 240, 'road'),
        seg(420, 240, 480, 240, 'road'),
        seg(480, 240, 560, 240, 'road'),
        seg(560, 240, 640, 240, 'road'),
        seg(640, 240, 720, 240, 'road'),
        seg(120, 280, 200, 200, 'steel'),
        seg(420, 80, 200, 200, 'cable'),
        seg(420, 80, 280, 200, 'cable'),
        seg(420, 80, 360, 200, 'cable'),
        seg(420, 80, 480, 240, 'cable'),
        seg(420, 80, 560, 240, 'cable'),
        seg(420, 80, 640, 240, 'cable'),
        seg(720, 280, 640, 240, 'steel'),
        seg(200, 200, 280, 160, 'wood'),
        seg(280, 200, 280, 160, 'wood'),
        seg(280, 160, 360, 200, 'wood')
      ]
    }),
    makeLevel({
      lv: 27, band: 'hard',
      titleZh: '第 27 关 · 三车大队行军', titleEn: 'Lv.27 · Triple Convoy',
      tipZh: '小车、重卡、大巴三车相继上桥！整座桥体需同时应对多处峰值应力。',
      tipEn: 'Sedan + Truck + Bus roll across together—keep full-span Steel truss & double cables steady!',
      leftX: 160, rightX: 680, leftY: 240, rightY: 240,
      towers: [
        { x: 240, topY: 120, baseY: 240, pinYs: [120] },
        { x: 600, topY: 120, baseY: 240, pinYs: [120] }
      ],
      extraAnchors: [{ x: 160, y: 280 }, { x: 680, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 1120,
      vehicles: ['sedan', 'truck', 'bus'],
      hintBeams: [
        ...roadRow(160, 640, 240, 80),
        seg(640, 240, 680, 240, 'road'),
        seg(160, 280, 240, 240, 'steel'),
        seg(680, 280, 600, 240, 'steel'),
        seg(240, 120, 320, 240, 'cable'),
        seg(240, 120, 400, 240, 'cable'),
        seg(240, 120, 480, 240, 'cable'),
        seg(600, 120, 320, 240, 'cable'),
        seg(600, 120, 400, 240, 'cable'),
        seg(600, 120, 480, 240, 'cable'),
        seg(600, 120, 560, 240, 'cable'),
        seg(240, 240, 320, 200, 'steel'),
        seg(320, 240, 320, 200, 'steel'),
        seg(320, 200, 400, 200, 'steel'),
        seg(320, 240, 400, 200, 'steel'),
        seg(400, 240, 400, 200, 'steel'),
        seg(400, 200, 480, 200, 'steel'),
        seg(400, 200, 480, 240, 'steel'),
        seg(480, 240, 480, 200, 'steel'),
        seg(480, 200, 560, 240, 'steel')
      ]
    }),
    makeLevel({
      lv: 28, band: 'hard',
      titleZh: '第 28 关 · 偏心石墩奇桥', titleEn: 'Lv.28 · Asymmetric Pier Span',
      tipZh: '石墩不在正中间！短跨省料、长跨由钢索与深钢桁架联合拉起。',
      tipEn: 'The pier is off-center! Go light on the short span and reinforce the wide right chasm.',
      leftX: 120, rightX: 720, leftY: 240, rightY: 240,
      piers: [{ x: 300, y: 280, w: 32 }],
      towers: [{ x: 640, topY: 120, baseY: 240, pinYs: [120] }],
      extraAnchors: [{ x: 120, y: 280 }, { x: 720, y: 280 }],
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 1120,
      vehicles: ['truck', 'van'],
      hintBeams: [
        seg(120, 240, 200, 240, 'road'),
        seg(200, 240, 280, 240, 'road'),
        seg(280, 240, 360, 240, 'road'),
        seg(360, 240, 440, 240, 'road'),
        seg(440, 240, 520, 240, 'road'),
        seg(520, 240, 600, 240, 'road'),
        seg(600, 240, 680, 240, 'road'),
        seg(680, 240, 720, 240, 'road'),
        seg(120, 280, 200, 240, 'wood'),
        seg(200, 240, 240, 280, 'wood'),
        seg(240, 280, 300, 280, 'wood'),
        seg(280, 240, 300, 280, 'steel'),
        seg(360, 240, 300, 280, 'steel'),
        seg(280, 240, 360, 200, 'steel'),
        seg(360, 240, 360, 200, 'steel'),
        seg(360, 200, 440, 200, 'steel'),
        seg(360, 240, 440, 200, 'steel'),
        seg(440, 240, 440, 200, 'steel'),
        seg(440, 200, 520, 200, 'steel'),
        seg(440, 200, 520, 240, 'steel'),
        seg(520, 240, 520, 200, 'steel'),
        seg(520, 200, 600, 240, 'steel'),
        seg(640, 120, 360, 240, 'cable'),
        seg(640, 120, 440, 240, 'cable'),
        seg(640, 120, 520, 240, 'cable'),
        seg(640, 120, 600, 240, 'cable'),
        seg(720, 280, 680, 240, 'steel')
      ]
    }),
    makeLevel({
      lv: 29, band: 'hard',
      titleZh: '第 29 关 · 双重巴极速谷', titleEn: 'Lv.29 · Twin Bus Rush',
      tipZh: '两辆超重大巴连续通过高净空航道！双高塔斜拉索 + 拱顶钢桁架联合发力。',
      tipEn: 'Two heavy Buses clear the tall ship lane! Combine twin tower Cables with a Steel arch.',
      leftX: 120, rightX: 720, leftY: 240, rightY: 240,
      towers: [
        { x: 200, topY: 80, baseY: 240, pinYs: [80] },
        { x: 640, topY: 80, baseY: 240, pinYs: [80] }
      ],
      extraAnchors: [{ x: 120, y: 280 }, { x: 720, y: 280 }],
      clearance: { x1: 315, y1: 215, x2: 525, y2: 380 },
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 1280,
      vehicles: ['bus', 'bus'],
      hintBeams: [
        seg(120, 240, 200, 240, 'road'),
        seg(200, 240, 280, 200, 'road'),
        seg(280, 200, 360, 200, 'road'),
        seg(360, 200, 440, 200, 'road'),
        seg(440, 200, 520, 200, 'road'),
        seg(520, 200, 600, 200, 'road'),
        seg(600, 200, 640, 240, 'road'),
        seg(640, 240, 720, 240, 'road'),
        seg(120, 280, 200, 240, 'steel'),
        seg(720, 280, 640, 240, 'steel'),
        seg(200, 80, 200, 240, 'cable'),
        seg(200, 80, 280, 200, 'cable'),
        seg(200, 80, 360, 200, 'cable'),
        seg(200, 80, 440, 200, 'cable'),
        seg(640, 80, 440, 200, 'cable'),
        seg(640, 80, 520, 200, 'cable'),
        seg(640, 80, 600, 200, 'cable'),
        seg(640, 80, 640, 240, 'cable'),
        seg(280, 200, 320, 160, 'steel'),
        seg(360, 200, 320, 160, 'steel'),
        seg(360, 200, 400, 160, 'steel'),
        seg(440, 200, 400, 160, 'steel'),
        seg(440, 200, 480, 160, 'steel'),
        seg(520, 200, 480, 160, 'steel'),
        seg(520, 200, 560, 160, 'steel'),
        seg(600, 200, 560, 160, 'steel'),
        seg(320, 160, 400, 160, 'steel'),
        seg(400, 160, 480, 160, 'steel'),
        seg(480, 160, 560, 160, 'steel')
      ]
    }),
    makeLevel({
      lv: 30, band: 'hard',
      titleZh: '第 30 关 · 终极传奇大桥', titleEn: 'Lv.30 · Grand Master Bridge',
      tipZh: '最终试炼：跨越 15 格极宽峡谷 + 巨轮净空 + 三辆重装车队！请施展全部桥梁智慧。',
      tipEn: 'Grand Finale! Cross a 15-cell chasm above tall ships with a 3-vehicle heavy convoy.',
      leftX: 120, rightX: 720, leftY: 240, rightY: 240,
      towers: [
        { x: 200, topY: 80, baseY: 240, pinYs: [80] },
        { x: 640, topY: 80, baseY: 240, pinYs: [80] }
      ],
      extraAnchors: [{ x: 120, y: 280 }, { x: 720, y: 280 }],
      clearance: { x1: 315, y1: 215, x2: 525, y2: 380 },
      allowedMaterials: ['road', 'wood', 'steel', 'cable'],
      budget: 1480,
      vehicles: ['rally', 'truck', 'bus'],
      hintBeams: [
        seg(120, 240, 200, 240, 'road'),
        seg(200, 240, 280, 200, 'road'),
        seg(280, 200, 360, 200, 'road'),
        seg(360, 200, 440, 200, 'road'),
        seg(440, 200, 520, 200, 'road'),
        seg(520, 200, 600, 200, 'road'),
        seg(600, 200, 640, 240, 'road'),
        seg(640, 240, 720, 240, 'road'),
        seg(120, 280, 200, 240, 'steel'),
        seg(720, 280, 640, 240, 'steel'),
        seg(200, 240, 240, 160, 'steel'),
        seg(280, 200, 240, 160, 'steel'),
        seg(240, 160, 320, 160, 'steel'),
        seg(280, 200, 320, 160, 'steel'),
        seg(360, 200, 320, 160, 'steel'),
        seg(320, 160, 400, 160, 'steel'),
        seg(360, 200, 400, 160, 'steel'),
        seg(440, 200, 400, 160, 'steel'),
        seg(400, 160, 480, 160, 'steel'),
        seg(440, 200, 480, 160, 'steel'),
        seg(520, 200, 480, 160, 'steel'),
        seg(480, 160, 560, 160, 'steel'),
        seg(520, 200, 560, 160, 'steel'),
        seg(600, 200, 560, 160, 'steel'),
        seg(560, 160, 640, 240, 'steel'),
        seg(200, 80, 280, 200, 'cable'),
        seg(200, 80, 360, 200, 'cable'),
        seg(200, 80, 440, 200, 'cable'),
        seg(200, 80, 520, 200, 'cable'),
        seg(640, 80, 360, 200, 'cable'),
        seg(640, 80, 440, 200, 'cable'),
        seg(640, 80, 520, 200, 'cable'),
        seg(640, 80, 600, 200, 'cable')
      ]
    })
  ];

  // Segment-AABB intersection test for boat clearance zone
  function segIntersectsBox(x1, y1, x2, y2, box) {
    if (!box) return false;
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    if (maxX <= box.x1 + 2 || minX >= box.x2 - 2 || maxY <= box.y1 + 2 || minY >= box.y2 - 2) {
      return false;
    }
    // Liang-Barsky inside shrunk box so exact boundary grazing is allowed
    const bx1 = box.x1 + 2;
    const by1 = box.y1 + 2;
    const bx2 = box.x2 - 2;
    const by2 = box.y2 - 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    let t0 = 0;
    let t1 = 1;
    const checks = [
      [-dx, x1 - bx1],
      [dx, bx2 - x1],
      [-dy, y1 - by1],
      [dy, by2 - y1]
    ];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-9) {
        if (q < 0) return false;
      } else {
        const r = q / p;
        if (p < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 < t1;
  }

  function computeBeamCost(b) {
    const mat = MATERIALS[b.mat];
    if (!mat) return 0;
    const len = Math.hypot(b.x2 - b.x1, b.y2 - b.y1);
    return Math.max(1, Math.round((len / UNIT) * mat.costPerUnit));
  }

  function computeTotalCost(beams) {
    return (beams || []).reduce((sum, b) => sum + computeBeamCost(b), 0);
  }

  function buildSimulation(level, placedBeams) {
    const nodeMap = new Map();
    const nodes = [];
    const getOrCreateNode = (x, y, pinned) => {
      const rx = Math.round(x);
      const ry = Math.round(y);
      const key = `${rx},${ry}`;
      if (nodeMap.has(key)) {
        const n = nodeMap.get(key);
        if (pinned) n.pinned = true;
        return n;
      }
      const n = {
        id: nodes.length,
        x: rx,
        y: ry,
        ox: rx,
        oy: ry,
        pinned: Boolean(pinned),
        mass: 0.25,
        invMass: 0
      };
      nodeMap.set(key, n);
      nodes.push(n);
      return n;
    };

    for (const a of (level.anchors || [])) {
      getOrCreateNode(a.x, a.y, true);
    }

    const beams = [];
    let clearanceHit = false;
    for (const pb of (placedBeams || [])) {
      const mat = MATERIALS[pb.mat];
      if (!mat) continue;
      const a = getOrCreateNode(pb.x1, pb.y1, false);
      const b = getOrCreateNode(pb.x2, pb.y2, false);
      if (a.id === b.id) continue;
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const halfMass = 0.5 * (len / UNIT) * mat.massPerUnit;
      a.mass += halfMass;
      b.mass += halfMass;
      const hitClear = segIntersectsBox(a.x, a.y, b.x, b.y, level.clearance);
      if (hitClear) clearanceHit = true;
      beams.push({
        a,
        b,
        mat: pb.mat,
        len,
        lambda: 0,
        stress: 0,
        smoothStress: 0,
        broken: false,
        clearanceHit: hitClear
      });
    }

    for (const n of nodes) {
      n.invMass = n.pinned ? 0 : 1 / Math.max(0.25, n.mass);
    }

    const vehicles = (level.vehicles || ['sedan']).map((vid, idx) => {
      const vDef = VEHICLES[vid] || VEHICLES.sedan;
      const rearX = level.startX - idx * 84;
      const frontX = rearX + vDef.wheelbase;
      const deckY = level.leftDeck.y;
      const wr = vDef.wheelR;
      const wm = vDef.mass * 0.5;
      return {
        idx,
        def: vDef,
        rear: { x: rearX, y: deckY - wr, ox: rearX, oy: deckY - wr, invMass: 1 / wm, grounded: true, tx: 1, ty: 0 },
        front: { x: frontX, y: deckY - wr, ox: frontX, oy: deckY - wr, invMass: 1 / wm, grounded: true, tx: 1, ty: 0 },
        finished: false,
        failed: false
      };
    });

    return {
      level,
      nodes,
      beams,
      vehicles,
      debris: [],
      splashes: [],
      simTime: 0,
      peakStress: 0,
      brokenCount: 0,
      clearanceHit,
      status: clearanceHit ? 'clearance_fail' : 'running'
    };
  }

  function stepSimulation(sim, onBreak) {
    if (!sim || sim.status !== 'running') return;
    const lv = sim.level;
    const subDt = DT / SUBSTEPS;
    const gStep = GRAVITY * subDt * subDt;

    // Static road decks
    const staticSegs = [
      { x1: lv.leftDeck.x1 - 420, y1: lv.leftDeck.y, x2: lv.leftDeck.x2, y2: lv.leftDeck.y, isStatic: true },
      { x1: lv.rightDeck.x1, y1: lv.rightDeck.y, x2: lv.rightDeck.x2 + 240, y2: lv.rightDeck.y, isStatic: true }
    ];

    const roadBeams = sim.beams.filter((b) => !b.broken && MATERIALS[b.mat].drivable);
    const activeBeams = sim.beams.filter((b) => !b.broken);

    for (let s = 0; s < SUBSTEPS; s++) {
      sim.simTime += subDt;

      // 1. Integrate structural nodes (Verlet)
      for (const n of sim.nodes) {
        if (n.pinned) continue;
        const vx = (n.x - n.ox) * VEL_DAMP;
        const vy = (n.y - n.oy) * VEL_DAMP;
        n.ox = n.x;
        n.oy = n.y;
        n.x += vx;
        n.y += vy + gStep;
      }

      // 2. Integrate vehicles & apply drive propulsion along last tangent
      for (const veh of sim.vehicles) {
        if (veh.failed) continue;
        const pastGoal = veh.finished && veh.rear.x >= lv.finishX + 35;
        const targetDisp = (pastGoal ? 0 : (veh.finished ? veh.def.speed * 0.45 : veh.def.speed)) * subDt;
        for (const wh of [veh.rear, veh.front]) {
          let vx = (wh.x - wh.ox) * (pastGoal ? 0.90 : 0.994);
          let vy = (wh.y - wh.oy) * 0.994;
          if (wh.grounded) {
            const curT = vx * wh.tx + vy * wh.ty;
            const deltaT = (targetDisp - curT) * 0.32;
            vx += wh.tx * deltaT;
            vy += wh.ty * deltaT;
          }
          wh.ox = wh.x;
          wh.oy = wh.y;
          wh.x += vx;
          wh.y += vy + gStep;
          wh.grounded = false;
        }
      }

      // 3. Reset XPBD lambdas for substep
      for (const b of activeBeams) b.lambda = 0;

      // Pre-gather contact segments for each wheel once per substep for speed & stability
      const wheelCandidates = [];
      for (const veh of sim.vehicles) {
        if (veh.failed) continue;
        const wr = veh.def.wheelR;
        for (const wh of [veh.rear, veh.front]) {
          const list = [];
          for (const segObj of staticSegs) {
            if (wh.x >= segObj.x1 - wr * 2 && wh.x <= segObj.x2 + wr * 2) {
              list.push({ isStatic: true, segObj });
            }
          }
          for (const rb of roadBeams) {
            const minX = Math.min(rb.a.x, rb.b.x) - wr * 2;
            const maxX = Math.max(rb.a.x, rb.b.x) + wr * 2;
            if (wh.x >= minX && wh.x <= maxX) {
              list.push({ isStatic: false, rb });
            }
          }
          wheelCandidates.push({ veh, wh, wr, list });
        }
      }

      // 4. XPBD constraint solver iterations
      for (let it = 0; it < SOLVER_ITERS; it++) {
        for (const b of activeBeams) {
          const wA = b.a.invMass;
          const wB = b.b.invMass;
          const wSum = wA + wB;
          if (wSum <= 0) continue;

          const dx = b.b.x - b.a.x;
          const dy = b.b.y - b.a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 1e-6) continue;
          const C = dist - b.len;
          const mat = MATERIALS[b.mat];
          if (mat.tensionOnly && C <= 0) continue;

          const tildeAlpha = mat.compliance / (subDt * subDt);
          const dLambda = (-C - tildeAlpha * b.lambda) / (wSum + tildeAlpha);
          b.lambda += dLambda;

          const nx = dx / dist;
          const ny = dy / dist;
          if (wA > 0) {
            b.a.x -= wA * dLambda * nx;
            b.a.y -= wA * dLambda * ny;
          }
          if (wB > 0) {
            b.b.x += wB * dLambda * nx;
            b.b.y += wB * dLambda * ny;
          }
        }

        // Wheel-road contacts & vehicle wheelbase constraints
        for (const wc of wheelCandidates) {
          const { wh, wr, list } = wc;
          let bestPen = 0;
          let bestContact = null;
          for (const cand of list) {
            let x1, y1, x2, y2;
            if (cand.isStatic) {
              x1 = cand.segObj.x1; y1 = cand.segObj.y1;
              x2 = cand.segObj.x2; y2 = cand.segObj.y2;
            } else {
              x1 = cand.rb.a.x; y1 = cand.rb.a.y;
              x2 = cand.rb.b.x; y2 = cand.rb.b.y;
              if (x2 < x1) {
                const tx = x1, ty = y1;
                x1 = x2; y1 = y2; x2 = tx; y2 = ty;
              }
            }
            const dx = x2 - x1;
            const dy = y2 - y1;
            const lenSq = dx * dx + dy * dy;
            if (lenSq < 1e-6) continue;
            const len = Math.sqrt(lenSq);
            const rawT = ((wh.x - x1) * dx + (wh.y - y1) * dy) / lenSq;
            const t = Math.max(0, Math.min(1, rawT));
            const qx = x1 + t * dx;
            const qy = y1 + t * dy;
            // Upward unit normal
            let nx = dy / len;
            let ny = -dx / len;
            if (ny > 0) { nx = -nx; ny = -ny; }
            const vx = wh.x - qx;
            const vy = wh.y - qy;
            const dCenter = Math.hypot(vx, vy);
            if (rawT <= 0 || rawT >= 1) {
              const pen = wr - dCenter;
              if (pen > 0 && dCenter > 1e-6 && vy <= wr * 0.65 && pen > bestPen) {
                bestPen = pen;
                bestContact = { cand, t, nx: vx / dCenter, ny: vy / dCenter, tx: dx / len, ty: dy / len };
              }
            } else {
              const signedDist = vx * nx + vy * ny;
              const pen = wr - signedDist;
              if (pen > 0 && signedDist > -wr * 1.4 && pen > bestPen) {
                bestPen = pen;
                bestContact = { cand, t, nx, ny, tx: dx / len, ty: dy / len };
              }
            }
          }
          if (bestContact) {
            wh.grounded = true;
            wh.tx = bestContact.tx;
            wh.ty = bestContact.ty;
            if (bestContact.cand.isStatic) {
              wh.x += bestPen * bestContact.nx;
              wh.y += bestPen * bestContact.ny;
            } else {
              const rb = bestContact.cand.rb;
              const swap = rb.b.x < rb.a.x;
              const nA = swap ? rb.b : rb.a;
              const nB = swap ? rb.a : rb.b;
              const w1 = nA.invMass * (1 - bestContact.t);
              const w2 = nB.invMass * bestContact.t;
              const wDeck = (1 - bestContact.t) * w1 + bestContact.t * w2;
              const wTot = wh.invMass + wDeck;
              if (wTot > 0) {
                const corr = bestPen / wTot;
                wh.x += corr * wh.invMass * bestContact.nx;
                wh.y += corr * wh.invMass * bestContact.ny;
                nA.x -= corr * w1 * bestContact.nx;
                nA.y -= corr * w1 * bestContact.ny;
                nB.x -= corr * w2 * bestContact.nx;
                nB.y -= corr * w2 * bestContact.ny;
              }
            }
          }
        }

        // Rigid wheelbase constraint between rear and front wheels
        for (const veh of sim.vehicles) {
          if (veh.failed) continue;
          const dx = veh.front.x - veh.rear.x;
          const dy = veh.front.y - veh.rear.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 1e-6) continue;
          const diff = (dist - veh.def.wheelbase) / dist;
          veh.rear.x += dx * 0.5 * diff;
          veh.rear.y += dy * 0.5 * diff;
          veh.front.x -= dx * 0.5 * diff;
          veh.front.y -= dy * 0.5 * diff;
        }
      }

      // 5. Evaluate XPBD beam stresses and snap over-stressed members
      for (const b of activeBeams) {
        const mat = MATERIALS[b.mat];
        const force = -b.lambda / (subDt * subDt);
        let ratio = 0;
        if (force >= 0) {
          ratio = force / mat.maxTensionForce;
        } else if (!mat.tensionOnly) {
          ratio = (-force) / mat.maxCompressionForce;
        }
        b.stress = ratio;
        b.smoothStress = b.smoothStress * 0.86 + ratio * 0.14;
        if (sim.simTime > GRACE_TIME) {
          if (b.smoothStress > sim.peakStress) sim.peakStress = b.smoothStress;
          if (b.smoothStress > 1.0) {
            b.broken = true;
            sim.brokenCount += 1;
            const mx = (b.a.x + b.b.x) * 0.5;
            const my = (b.a.y + b.b.y) * 0.5;
            for (let k = 0; k < 6; k++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 40 + Math.random() * 90;
              sim.debris.push({
                x: mx,
                y: my,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 35,
                color: mat.color,
                life: 0.9
              });
            }
            if (typeof onBreak === 'function') onBreak(b);
          }
        }
      }
    }

    // Update debris & splashes once per visual frame
    for (let i = sim.debris.length - 1; i >= 0; i--) {
      const p = sim.debris[i];
      p.vy += GRAVITY * DT * 0.9;
      p.x += p.vx * DT;
      p.y += p.vy * DT;
      p.life -= DT;
      if (p.life <= 0) sim.debris.splice(i, 1);
    }
    for (let i = sim.splashes.length - 1; i >= 0; i--) {
      const sp = sim.splashes[i];
      sp.vy += GRAVITY * DT * 0.6;
      sp.x += sp.vx * DT;
      sp.y += sp.vy * DT;
      sp.life -= DT;
      if (sp.life <= 0) sim.splashes.splice(i, 1);
    }

    // Check win / fail state
    let allFinished = true;
    for (const veh of sim.vehicles) {
      if (veh.finished) continue;
      const cy = (veh.rear.y + veh.front.y) * 0.5;
      const cx = (veh.rear.x + veh.front.x) * 0.5;
      if (cy > lv.waterY + 12 || cy > H + 30 || cx < -220 || cx > W + 200) {
        if (!veh.failed) {
          veh.failed = true;
          for (let k = 0; k < 10; k++) {
            sim.splashes.push({
              x: Math.max(0, Math.min(W, cx)),
              y: lv.waterY,
              vx: (Math.random() - 0.5) * 140,
              vy: -90 - Math.random() * 140,
              life: 0.75
            });
          }
        }
        sim.status = 'failed';
        return;
      }
      if (veh.rear.x >= lv.finishX && veh.front.x >= lv.finishX) {
        veh.finished = true;
      } else {
        allFinished = false;
      }
    }
    if (allFinished && sim.vehicles.length > 0) {
      sim.status = 'won';
    }
  }

  function runHeadlessTest(level, beams, maxSteps = 2200) {
    const sim = buildSimulation(level, beams);
    if (sim.status !== 'running') {
      return {
        status: sim.status,
        steps: 0,
        brokenCount: sim.brokenCount,
        peakStress: sim.peakStress,
        clearanceHit: sim.clearanceHit
      };
    }
    let steps = 0;
    while (sim.status === 'running' && steps < maxSteps) {
      stepSimulation(sim);
      steps++;
    }
    if (sim.status === 'running') sim.status = 'timeout';
    return {
      status: sim.status,
      steps,
      brokenCount: sim.brokenCount,
      peakStress: sim.peakStress,
      clearanceHit: sim.clearanceHit
    };
  }

  // ==================== VISUAL RENDERING ====================
  function stressColor(baseHex, stress, isSim) {
    if (!isSim) return baseHex;
    const s = Math.max(0, stress);
    if (s < 0.42) return '#22c55e';
    if (s < 0.74) return '#facc15';
    if (s < 0.92) return '#f97316';
    return '#ef4444';
  }

  function drawScene(ctx2d, level, mode, state, animT) {
    const band = level.band;
    // 1. Sky backdrop per band
    const sky = ctx2d.createLinearGradient(0, 0, 0, WATER_Y);
    if (band === 'easy') {
      sky.addColorStop(0, '#7dd3fc');
      sky.addColorStop(0.6, '#bae6fd');
      sky.addColorStop(1, '#fef9c3');
    } else if (band === 'medium') {
      sky.addColorStop(0, '#7c3aed');
      sky.addColorStop(0.45, '#f97316');
      sky.addColorStop(1, '#fde047');
    } else {
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.6, '#1e293b');
      sky.addColorStop(1, '#312e81');
    }
    ctx2d.fillStyle = sky;
    ctx2d.fillRect(0, 0, W, WATER_Y);

    // Stars or sun/clouds
    if (band === 'hard') {
      ctx2d.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 34; i++) {
        const sx = (i * 197 + 41) % W;
        const sy = (i * 89 + 23) % 210;
        const r = (i % 3 === 0) ? 1.8 : 1.0;
        ctx2d.beginPath();
        ctx2d.arc(sx, sy, r, 0, Math.PI * 2);
        ctx2d.fill();
      }
      ctx2d.fillStyle = '#fef08a';
      ctx2d.beginPath();
      ctx2d.arc(720, 68, 22, 0, Math.PI * 2);
      ctx2d.fill();
    } else {
      ctx2d.fillStyle = band === 'easy' ? 'rgba(255,255,255,0.65)' : 'rgba(255,237,213,0.35)';
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 230 + animT * 8) % (W + 120)) - 60;
        const cy = 48 + (i % 2) * 34;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx2d.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
        ctx2d.arc(cx + 38, cy, 16, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }

    // 2. Subtle grid in build mode
    if (mode === 'build') {
      ctx2d.strokeStyle = band === 'hard' ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.09)';
      ctx2d.lineWidth = 1;
      for (let x = 0; x <= W; x += GRID) {
        ctx2d.beginPath();
        ctx2d.moveTo(x, 0);
        ctx2d.lineTo(x, WATER_Y);
        ctx2d.stroke();
      }
      for (let y = 0; y <= WATER_Y; y += GRID) {
        ctx2d.beginPath();
        ctx2d.moveTo(0, y);
        ctx2d.lineTo(W, y);
        ctx2d.stroke();
      }
    }

    // 3. Water
    const waterGrad = ctx2d.createLinearGradient(0, WATER_Y, 0, H);
    waterGrad.addColorStop(0, band === 'hard' ? '#1d4ed8' : (band === 'medium' ? '#0284c7' : '#0ea5e9'));
    waterGrad.addColorStop(1, band === 'hard' ? '#0f172a' : '#0369a1');
    ctx2d.fillStyle = waterGrad;
    ctx2d.fillRect(0, WATER_Y, W, H - WATER_Y);
    ctx2d.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx2d.lineWidth = 2;
    ctx2d.beginPath();
    for (let x = 0; x <= W; x += 20) {
      const wy = WATER_Y + Math.sin(x * 0.05 + animT * 3) * 2.5;
      if (x === 0) ctx2d.moveTo(x, wy);
      else ctx2d.lineTo(x, wy);
    }
    ctx2d.stroke();

    // 4. River boat clearance zone & decorative sailboat
    if (level.clearance) {
      const cl = level.clearance;
      ctx2d.save();
      ctx2d.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx2d.fillRect(cl.x1, cl.y1, cl.x2 - cl.x1, cl.y2 - cl.y1);
      ctx2d.setLineDash([7, 5]);
      ctx2d.strokeStyle = '#f59e0b';
      ctx2d.lineWidth = 2;
      ctx2d.strokeRect(cl.x1, cl.y1, cl.x2 - cl.x1, cl.y2 - cl.y1);
      ctx2d.setLineDash([]);

      // Sailboat gently bobbing inside clearance lane
      const bx = (cl.x1 + cl.x2) * 0.5 + Math.sin(animT * 0.9) * 14;
      const by = WATER_Y;
      ctx2d.fillStyle = '#92400e';
      ctx2d.beginPath();
      ctx2d.moveTo(bx - 30, by - 12);
      ctx2d.lineTo(bx + 30, by - 12);
      ctx2d.lineTo(bx + 20, by + 2);
      ctx2d.lineTo(bx - 20, by + 2);
      ctx2d.closePath();
      ctx2d.fill();
      ctx2d.fillStyle = '#f8fafc';
      ctx2d.beginPath();
      ctx2d.moveTo(bx, by - 14);
      ctx2d.lineTo(bx, Math.max(cl.y1 + 14, by - 110));
      ctx2d.lineTo(bx + 26, by - 22);
      ctx2d.closePath();
      ctx2d.fill();

      ctx2d.fillStyle = band === 'hard' ? '#fde68a' : '#92400e';
      ctx2d.font = 'bold 11px sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.fillText('⛵ Boat Clearance', (cl.x1 + cl.x2) * 0.5, cl.y1 + 15);
      ctx2d.restore();
    }

    // 5. Left & Right cliffs + turf + road decks
    const cliffCol = band === 'easy' ? '#57534e' : (band === 'medium' ? '#9a3412' : '#334155');
    const turfCol = band === 'easy' ? '#16a34a' : (band === 'medium' ? '#ca8a04' : '#475569');
    for (const dk of [level.leftDeck, level.rightDeck]) {
      ctx2d.fillStyle = cliffCol;
      ctx2d.fillRect(dk.x1, dk.y, dk.x2 - dk.x1, H - dk.y);
      ctx2d.fillStyle = turfCol;
      ctx2d.fillRect(dk.x1, dk.y, dk.x2 - dk.x1, 10);
      ctx2d.fillStyle = '#1e293b';
      ctx2d.fillRect(dk.x1, dk.y - 4, dk.x2 - dk.x1, 7);
      ctx2d.fillStyle = '#e2e8f0';
      for (let lx = dk.x1 + 10; lx < dk.x2 - 14; lx += 28) {
        ctx2d.fillRect(lx, dk.y - 1.5, 14, 2);
      }
    }

    // Finish flag on right bank
    ctx2d.strokeStyle = '#f8fafc';
    ctx2d.lineWidth = 3;
    ctx2d.beginPath();
    ctx2d.moveTo(level.finishX, level.rightDeck.y);
    ctx2d.lineTo(level.finishX, level.rightDeck.y - 38);
    ctx2d.stroke();
    ctx2d.fillStyle = '#16a34a';
    ctx2d.beginPath();
    ctx2d.moveTo(level.finishX, level.rightDeck.y - 38);
    ctx2d.lineTo(level.finishX + 22, level.rightDeck.y - 30);
    ctx2d.lineTo(level.finishX, level.rightDeck.y - 22);
    ctx2d.closePath();
    ctx2d.fill();

    // 6. River piers & suspension towers
    for (const p of (level.piers || [])) {
      const pw = p.w || 32;
      ctx2d.fillStyle = '#64748b';
      ctx2d.fillRect(p.x - pw / 2, p.y, pw, H - p.y);
      ctx2d.fillStyle = '#94a3b8';
      ctx2d.fillRect(p.x - pw / 2 - 4, p.y, pw + 8, 12);
    }
    for (const tw of (level.towers || [])) {
      ctx2d.strokeStyle = '#94a3b8';
      ctx2d.lineWidth = 7;
      ctx2d.beginPath();
      ctx2d.moveTo(tw.x - 8, tw.baseY);
      ctx2d.lineTo(tw.x, tw.topY);
      ctx2d.lineTo(tw.x + 8, tw.baseY);
      ctx2d.stroke();
      ctx2d.fillStyle = '#cbd5e1';
      ctx2d.fillRect(tw.x - 10, tw.topY - 4, 20, 8);
    }

    // 7. Optional blueprint hint overlay (build mode only)
    if (mode === 'build' && state.showHint && Array.isArray(level.hintBeams)) {
      ctx2d.save();
      ctx2d.setLineDash([6, 4]);
      for (const hb of level.hintBeams) {
        const mat = MATERIALS[hb.mat] || MATERIALS.wood;
        ctx2d.strokeStyle = hb.mat === 'road' ? 'rgba(14, 165, 233, 0.72)' : (hb.mat === 'cable' ? 'rgba(56, 189, 248, 0.72)' : 'rgba(16, 185, 129, 0.7)');
        ctx2d.lineWidth = mat.width * 0.7;
        ctx2d.beginPath();
        ctx2d.moveTo(hb.x1, hb.y1);
        ctx2d.lineTo(hb.x2, hb.y2);
        ctx2d.stroke();
      }
      ctx2d.restore();
    }

    // 8. Beams (from simulation if testing, otherwise placedBeams)
    const isSim = mode === 'test' && state.sim;
    const beamList = isSim ? state.sim.beams : state.placedBeams;
    const isDark = band === 'hard';

    for (const b of beamList) {
      if (isSim && b.broken) continue;
      const mat = MATERIALS[b.mat];
      const x1 = isSim ? b.a.x : b.x1;
      const y1 = isSim ? b.a.y : b.y1;
      const x2 = isSim ? b.b.x : b.x2;
      const y2 = isSim ? b.b.y : b.y2;
      const isBadClearance = segIntersectsBox(x1, y1, x2, y2, level.clearance);

      let col = isDark ? mat.darkColor : mat.color;
      if (isBadClearance) col = '#ef4444';
      else if (isSim) col = stressColor(col, b.smoothStress, true);

      ctx2d.lineCap = 'round';
      ctx2d.strokeStyle = col;
      ctx2d.lineWidth = mat.width;
      ctx2d.beginPath();
      // Draw slack catenary droop on cable if compressed
      if (isSim && mat.tensionOnly && Math.hypot(x2 - x1, y2 - y1) < b.len * 0.996) {
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5 + Math.min(24, (b.len - Math.hypot(x2 - x1, y2 - y1)) * 1.4);
        ctx2d.moveTo(x1, y1);
        ctx2d.quadraticCurveTo(mx, my, x2, y2);
      } else {
        ctx2d.moveTo(x1, y1);
        ctx2d.lineTo(x2, y2);
      }
      ctx2d.stroke();

      if (b.mat === 'road' && !isBadClearance) {
        ctx2d.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx2d.lineWidth = 1.6;
        ctx2d.setLineDash([8, 6]);
        ctx2d.beginPath();
        ctx2d.moveTo(x1, y1);
        ctx2d.lineTo(x2, y2);
        ctx2d.stroke();
        ctx2d.setLineDash([]);
      }
    }

    // 9. Joints & Anchors
    if (isSim) {
      for (const n of state.sim.nodes) {
        ctx2d.beginPath();
        ctx2d.arc(n.x, n.y, n.pinned ? 5.5 : 3.8, 0, Math.PI * 2);
        ctx2d.fillStyle = n.pinned ? '#22c55e' : '#f8fafc';
        ctx2d.fill();
        ctx2d.strokeStyle = '#0f172a';
        ctx2d.lineWidth = 1.5;
        ctx2d.stroke();
      }
    } else {
      const jointSet = new Map();
      for (const a of level.anchors) jointSet.set(`${a.x},${a.y}`, { x: a.x, y: a.y, pinned: true });
      for (const b of state.placedBeams) {
        if (!jointSet.has(`${b.x1},${b.y1}`)) jointSet.set(`${b.x1},${b.y1}`, { x: b.x1, y: b.y1, pinned: false });
        if (!jointSet.has(`${b.x2},${b.y2}`)) jointSet.set(`${b.x2},${b.y2}`, { x: b.x2, y: b.y2, pinned: false });
      }
      for (const pt of jointSet.values()) {
        ctx2d.beginPath();
        ctx2d.arc(pt.x, pt.y, pt.pinned ? 6 : 4.2, 0, Math.PI * 2);
        ctx2d.fillStyle = pt.pinned ? '#22c55e' : '#ffffff';
        ctx2d.fill();
        ctx2d.strokeStyle = '#0f172a';
        ctx2d.lineWidth = 1.6;
        ctx2d.stroke();
      }
    }

    // 10. Build preview ghost beam & hovered snap ring
    if (mode === 'build') {
      if (state.dragStart && state.hoverPt) {
        const ax = state.dragStart.x;
        const ay = state.dragStart.y;
        const bx = state.hoverPt.x;
        const by = state.hoverPt.y;
        const dist = Math.hypot(bx - ax, by - ay);
        const mat = MATERIALS[state.tool] || MATERIALS.road;
        const clearBad = segIntersectsBox(ax, ay, bx, by, level.clearance);
        const valid = dist >= 16 && dist <= mat.maxLen && !clearBad;
        ctx2d.save();
        ctx2d.setLineDash([6, 4]);
        ctx2d.strokeStyle = valid ? '#10b981' : '#ef4444';
        ctx2d.lineWidth = mat.width;
        ctx2d.beginPath();
        ctx2d.moveTo(ax, ay);
        ctx2d.lineTo(bx, by);
        ctx2d.stroke();
        ctx2d.restore();

        if (dist >= 8) {
          const previewCost = computeBeamCost({ x1: ax, y1: ay, x2: bx, y2: by, mat: state.tool });
          ctx2d.fillStyle = valid ? '#0f172a' : '#dc2626';
          ctx2d.fillRect((ax + bx) * 0.5 - 24, (ay + by) * 0.5 - 24, 48, 18);
          ctx2d.fillStyle = '#ffffff';
          ctx2d.font = 'bold 11px sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.fillText(clearBad ? 'NO!' : `$${previewCost}`, (ax + bx) * 0.5, (ay + by) * 0.5 - 11);
        }
      }
      if (state.hoverPt && state.tool !== 'erase') {
        ctx2d.beginPath();
        ctx2d.arc(state.hoverPt.x, state.hoverPt.y, 9, 0, Math.PI * 2);
        ctx2d.strokeStyle = '#f59e0b';
        ctx2d.lineWidth = 2;
        ctx2d.stroke();
      }
      if (state.dragStart) {
        ctx2d.beginPath();
        ctx2d.arc(state.dragStart.x, state.dragStart.y, 9, 0, Math.PI * 2);
        ctx2d.strokeStyle = '#10b981';
        ctx2d.lineWidth = 2.5;
        ctx2d.stroke();
      }
    }

    // 11. Vehicles (preview parked at start in build mode, live physics in test mode)
    const vehList = isSim ? state.sim.vehicles : (level.vehicles || []).map((vid, idx) => {
      const d = VEHICLES[vid] || VEHICLES.sedan;
      const rx = level.startX - idx * 84;
      const fx = rx + d.wheelbase;
      const wy = level.leftDeck.y - d.wheelR;
      return { def: d, rear: { x: rx, y: wy }, front: { x: fx, y: wy } };
    });

    for (const v of vehList) {
      const rx = v.rear.x;
      const ry = v.rear.y;
      const fx = v.front.x;
      const fy = v.front.y;
      const cx = (rx + fx) * 0.5;
      const cy = (ry + fy) * 0.5;
      const ang = Math.atan2(fy - ry, fx - rx);
      const wb = v.def.wheelbase;
      const bh = v.def.bodyH;
      const wr = v.def.wheelR;

      ctx2d.save();
      ctx2d.translate(cx, cy);
      ctx2d.rotate(ang);

      // Chassis body
      ctx2d.fillStyle = v.def.color;
      ctx2d.strokeStyle = '#0f172a';
      ctx2d.lineWidth = 1.6;
      const bodyW = wb + wr * 1.9;
      ctx2d.beginPath();
      ctx2d.roundRect(-bodyW * 0.5, -bh - 2, bodyW, bh, 4);
      ctx2d.fill();
      ctx2d.stroke();

      // Windshield / cabin window
      ctx2d.fillStyle = '#e0f2fe';
      ctx2d.fillRect(bodyW * 0.08, -bh + 2, bodyW * 0.34, bh * 0.48);

      // Wheels
      for (const wx of [-wb * 0.5, wb * 0.5]) {
        ctx2d.beginPath();
        ctx2d.arc(wx, 0, wr, 0, Math.PI * 2);
        ctx2d.fillStyle = '#1e293b';
        ctx2d.fill();
        ctx2d.beginPath();
        ctx2d.arc(wx, 0, wr * 0.45, 0, Math.PI * 2);
        ctx2d.fillStyle = '#cbd5e1';
        ctx2d.fill();
      }
      ctx2d.restore();
    }

    // 12. Debris & water splashes
    if (isSim) {
      for (const p of state.sim.debris) {
        ctx2d.fillStyle = p.color;
        ctx2d.globalAlpha = Math.max(0, p.life);
        ctx2d.fillRect(p.x - 3, p.y - 2, 6, 4);
      }
      ctx2d.globalAlpha = 1;
      for (const sp of state.sim.splashes) {
        ctx2d.fillStyle = '#bae6fd';
        ctx2d.globalAlpha = Math.max(0, sp.life);
        ctx2d.beginPath();
        ctx2d.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
        ctx2d.fill();
      }
      ctx2d.globalAlpha = 1;
    }
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-bridge-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-bridge-styles';
    s.textContent = `
      .mg-br-canvas-wrap {
        position: relative;
        width: 100%;
        border-radius: 12px;
        overflow: hidden;
        border: 1.5px solid var(--mg-border);
        background: #0f172a;
      }
      .mg-br-canvas {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 840 / 440;
        touch-action: none;
        cursor: crosshair;
        user-select: none;
      }
      .mg-br-status {
        margin-top: 8px;
        padding: 7px 11px;
        border-radius: 9px;
        font-size: 12.5px;
        font-weight: 800;
        background: var(--mg-surface);
        border: 1px solid var(--mg-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
      }
      .mg-br-status.is-win {
        background: rgba(16, 185, 129, 0.16);
        border-color: rgba(22, 163, 74, 0.55);
        color: #15803d;
      }
      .mg-br-status.is-fail {
        background: rgba(239, 68, 68, 0.14);
        border-color: rgba(220, 38, 38, 0.5);
        color: #b91c1c;
      }
      .mg-theme-dark .mg-br-status.is-win { color: #86efac; }
      .mg-theme-dark .mg-br-status.is-fail { color: #fca5a5; }
    `;
    document.head.appendChild(s);
  }

  function distPointToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function mount(container, ctx) {
    injectStyles();
    const isEn = ctx.isEn;
    const reqLv = Math.max(1, Math.min(30, Math.floor(Number(ctx.config && ctx.config.level) || 1)));
    const level = LEVELS[reqLv - 1] || LEVELS[0];

    const DRAFT_KEY = `emis_bridge_draft_v1_${level.lv}`;
    const state = {
      mode: 'build',
      tool: level.allowedMaterials.includes('road') ? 'road' : level.allowedMaterials[0],
      placedBeams: (() => {
        try {
          const raw = global.localStorage && global.localStorage.getItem(DRAFT_KEY);
          const arr = raw ? JSON.parse(raw) : [];
          return Array.isArray(arr) ? arr : [];
        } catch (_) {
          return [];
        }
      })(),
      undoStack: [],
      showHint: false,
      soundOn: true,
      dragStart: null,
      hoverPt: null,
      pointerDownPos: null,
      sim: null,
      winNotified: false
    };

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    let audioCtx = null;
    function playFx(kind) {
      if (!state.soundOn) return;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      try {
        if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const ac = audioCtx;
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        if (kind === 'place') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(660, now + 0.06);
          g.gain.setValueAtTime(0.08, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          osc.connect(g); g.connect(ac.destination);
          osc.start(now); osc.stop(now + 0.09);
        } else if (kind === 'erase') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(190, now + 0.07);
          g.gain.setValueAtTime(0.07, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          osc.connect(g); g.connect(ac.destination);
          osc.start(now); osc.stop(now + 0.09);
        } else if (kind === 'break') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
          g.gain.setValueAtTime(0.09, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
          osc.connect(g); g.connect(ac.destination);
          osc.start(now); osc.stop(now + 0.17);
        } else if (kind === 'win') {
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((f, i) => {
            const o = ac.createOscillator();
            const gn = ac.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(f, now + i * 0.09);
            gn.gain.setValueAtTime(0.09, now + i * 0.09);
            gn.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.35);
            o.connect(gn); gn.connect(ac.destination);
            o.start(now + i * 0.09); o.stop(now + i * 0.09 + 0.36);
          });
        }
      } catch (_) {}
    }

    function saveDraft() {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(DRAFT_KEY, JSON.stringify(state.placedBeams));
        }
      } catch (_) {}
    }

    function pushUndo() {
      state.undoStack.push(state.placedBeams.map((b) => ({ ...b })));
      if (state.undoStack.length > 35) state.undoStack.shift();
    }

    function snapPoint(lx, ly) {
      // Snap to nearest existing joint within 16px first, else nearest GRID intersection
      let best = null;
      let bestD = 17;
      for (const a of level.anchors) {
        const d = Math.hypot(lx - a.x, ly - a.y);
        if (d < bestD) { bestD = d; best = { x: a.x, y: a.y }; }
      }
      for (const b of state.placedBeams) {
        for (const [px, py] of [[b.x1, b.y1], [b.x2, b.y2]]) {
          const d = Math.hypot(lx - px, ly - py);
          if (d < bestD) { bestD = d; best = { x: px, y: py }; }
        }
      }
      if (best) return best;
      const gx = Math.max(40, Math.min(W - 40, Math.round(lx / GRID) * GRID));
      const gy = Math.max(40, Math.min(WATER_Y - 20, Math.round(ly / GRID) * GRID));
      return { x: gx, y: gy };
    }

    function addBeam(p1, p2, matId) {
      if (!p1 || !p2 || !MATERIALS[matId]) return false;
      const x1 = Math.round(p1.x);
      const y1 = Math.round(p1.y);
      const x2 = Math.round(p2.x);
      const y2 = Math.round(p2.y);
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const mat = MATERIALS[matId];
      if (dist < 16 || dist > mat.maxLen) {
        ctx.onToast(isEn ? `Beam length out of range (${Math.round(dist)}/${mat.maxLen}px)` : `杆件长度超出限制（${Math.round(dist)}/${mat.maxLen}px）`);
        return false;
      }
      if (segIntersectsBox(x1, y1, x2, y2, level.clearance)) {
        ctx.onToast(isEn ? 'Cannot cross Boat Clearance zone!' : '不可穿过下方帆船通行净空区！');
        return false;
      }
      const dup = state.placedBeams.some((b) =>
        (b.x1 === x1 && b.y1 === y1 && b.x2 === x2 && b.y2 === y2) ||
        (b.x1 === x2 && b.y1 === y2 && b.x2 === x1 && b.y2 === y1)
      );
      if (dup) return false;
      pushUndo();
      state.placedBeams.push({ x1, y1, x2, y2, mat: matId });
      saveDraft();
      playFx('place');
      return true;
    }

    function eraseBeamNear(lx, ly) {
      let bestIdx = -1;
      let bestD = 15;
      for (let i = 0; i < state.placedBeams.length; i++) {
        const b = state.placedBeams[i];
        const d = distPointToSeg(lx, ly, b.x1, b.y1, b.x2, b.y2);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      if (bestIdx >= 0) {
        pushUndo();
        state.placedBeams.splice(bestIdx, 1);
        saveDraft();
        playFx('erase');
        return true;
      }
      return false;
    }

    function bandLabel() {
      if (level.band === 'easy') return isEn ? 'Easy' : '低级';
      if (level.band === 'medium') return isEn ? 'Medium' : '中级';
      return isEn ? 'Hard' : '高级';
    }

    function startTest() {
      const totalCost = computeTotalCost(state.placedBeams);
      if (state.placedBeams.length === 0) {
        ctx.onToast(isEn ? 'Place bridge segments first!' : '请先铺设桥面与支撑梁！');
        return;
      }
      state.dragStart = null;
      state.mode = 'test';
      state.winNotified = false;
      state.sim = buildSimulation(level, state.placedBeams);
      state.sim.overBudget = totalCost > level.budget;
      render();
    }

    function stopTest() {
      state.mode = 'build';
      state.sim = null;
      state.winNotified = false;
      render();
    }

    function updateStatusDom() {
      const costBadge = root.querySelector('#mg-br-cost');
      const stressBadge = root.querySelector('#mg-br-stress');
      const statusBox = root.querySelector('#mg-br-status');
      const cost = computeTotalCost(state.placedBeams);
      const over = cost > level.budget;
      if (costBadge) {
        costBadge.textContent = `💰 ${cost} / ${level.budget}`;
        costBadge.style.color = over ? '#ef4444' : '';
      }
      const stressPct = state.sim ? Math.round(state.sim.peakStress * 100) : 0;
      if (stressBadge) {
        stressBadge.textContent = `📊 ${stressPct}%`;
      }
      if (statusBox) {
        statusBox.className = 'mg-br-status';
        if (state.mode === 'build') {
          statusBox.innerHTML = `<span>🛠️ ${isEn ? 'Build Mode: Drag or tap two points to place beams · Right-click deletes' : '建造模式：按住拖动或先后点击两点连线造桥 · 右键可快速删除'}</span><span>${isEn ? `Convoy: ${level.vehicles.map((v) => VEHICLES[v].icon).join(' ')}` : `待测车队：${level.vehicles.map((v) => `${VEHICLES[v].icon}${VEHICLES[v].zh}`).join(' + ')}`}</span>`;
        } else if (state.sim && state.sim.status === 'won') {
          statusBox.classList.add('is-win');
          const msg = state.sim.overBudget
            ? (isEn ? `⚠️ Bridge held, but Cost (${cost}) exceeds Budget (${level.budget})!` : `⚠️ 车辆安全通过，但造价 (${cost}) 超出预算 (${level.budget})，请精简用料！`)
            : (isEn ? `🏆 Success! Cost ${cost}/${level.budget} · Max Stress ${stressPct}%` : `🏆 通车成功！造价 ${cost}/${level.budget} · 峰值应力 ${stressPct}%`);
          statusBox.innerHTML = `<span>${msg}</span><span>${isEn ? 'Edit or Advance' : '可微调或挑战下一关'}</span>`;
        } else if (state.sim && (state.sim.status === 'failed' || state.sim.status === 'clearance_fail')) {
          statusBox.classList.add('is-fail');
          const msg = state.sim.status === 'clearance_fail'
            ? (isEn ? '⛵ Structural beam blocks the Boat Clearance zone!' : '⛵ 桥梁杆件挡住了船只通行净空区，请抬高桥身！')
            : (isEn ? `💥 Bridge Collapsed! (${state.sim.brokenCount} beam(s) snapped) — Click "Edit" to reinforce!` : `💥 桥梁坍塌！（共 ${state.sim.brokenCount} 根杆件断裂）点击「返回修改」加固脆弱处！`);
          statusBox.innerHTML = `<span>${msg}</span><span>📊 ${stressPct}%</span>`;
        } else {
          statusBox.innerHTML = `<span>🚗 ${isEn ? 'Testing in progress... Watch green/yellow/red stress colors!' : '正在模拟物理承重……观察绿色→黄色→红色应力热力线！'}</span><span>📊 ${stressPct}%</span>`;
        }
      }
    }

    let canvas = null;
    let ctx2d = null;
    let rafId = null;
    let destroyed = false;
    let lastTs = 0;
    let accum = 0;
    let animT = 0;

    function canvasCoords(ev) {
      const rect = canvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * W;
      const y = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * H;
      return { x, y };
    }

    function render() {
      const cost = computeTotalCost(state.placedBeams);
      const isBuild = state.mode === 'build';
      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🌉 ${isEn ? level.titleEn : level.titleZh}</div>
          <div class="mg-badges">
            <span class="mg-badge">${bandLabel()}</span>
            <span class="mg-badge" id="mg-br-cost">💰 ${cost} / ${level.budget}</span>
            <span class="mg-badge" id="mg-br-stress">📊 0%</span>
          </div>
        </div>
        <div class="mg-mentor-tip">💡 ${isEn ? level.tipEn : level.tipZh}</div>
        <div class="mg-br-canvas-wrap">
          <canvas class="mg-br-canvas" id="mg-br-canvas" width="${W}" height="${H}"></canvas>
        </div>
        <div class="mg-br-status" id="mg-br-status"></div>
        <div class="mg-toolbar" style="margin-top:8px;">
          ${level.allowedMaterials.map((mid) => {
            const m = MATERIALS[mid];
            return `<button type="button" class="mg-btn ${state.tool === mid ? 'active' : ''}" data-br-tool="${mid}" ${isBuild ? '' : 'disabled'}>${m.icon} ${isEn ? m.en : m.zh} ($${m.costPerUnit})</button>`;
          }).join('')}
          <button type="button" class="mg-btn ${state.tool === 'erase' ? 'active' : ''}" data-br-tool="erase" ${isBuild ? '' : 'disabled'}>🗑️ ${isEn ? 'Erase' : '删除'}</button>
          <button type="button" class="mg-btn" id="mg-br-undo" ${isBuild && state.undoStack.length ? '' : 'disabled'}>↩️ ${isEn ? 'Undo' : '撤销'}</button>
          <button type="button" class="mg-btn" id="mg-br-clear" ${isBuild && state.placedBeams.length ? '' : 'disabled'}>🧹 ${isEn ? 'Clear' : '清空'}</button>
          <button type="button" class="mg-btn ${state.showHint ? 'active' : ''}" id="mg-br-hint" ${isBuild ? '' : 'disabled'}>💡 ${isEn ? 'Blueprint' : '蓝图提示'}</button>
          <button type="button" class="mg-btn ${state.soundOn ? 'active' : ''}" id="mg-br-sound">${state.soundOn ? '🔊' : '🔇'}</button>
          <button type="button" class="mg-btn primary" id="mg-br-run">
            ${isBuild ? (isEn ? '▶ Test Bridge' : '▶ 测试通车') : (isEn ? '⏹ Stop & Edit' : '⏹ 返回修改')}
          </button>
        </div>
      `;

      canvas = root.querySelector('#mg-br-canvas');
      ctx2d = canvas ? canvas.getContext('2d') : null;
      if (canvas && ctx2d) {
        const dpr = Math.min(2, Math.max(1, global.devicePixelRatio || 1));
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

        canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        canvas.addEventListener('pointerdown', (e) => {
          if (state.mode !== 'build') return;
          const pt = canvasCoords(e);
          if (e.button === 2 || state.tool === 'erase') {
            if (eraseBeamNear(pt.x, pt.y)) render();
            return;
          }
          const snapped = snapPoint(pt.x, pt.y);
          if (state.dragStart) {
            if (snapped.x === state.dragStart.x && snapped.y === state.dragStart.y) {
              state.dragStart = null;
            } else {
              addBeam(state.dragStart, snapped, state.tool);
              state.dragStart = null;
              render();
              return;
            }
          } else {
            state.dragStart = snapped;
            state.pointerDownPos = pt;
          }
        });
        canvas.addEventListener('pointermove', (e) => {
          if (state.mode !== 'build') return;
          const pt = canvasCoords(e);
          state.hoverPt = snapPoint(pt.x, pt.y);
        });
        canvas.addEventListener('pointerup', (e) => {
          if (state.mode !== 'build' || !state.dragStart) return;
          const pt = canvasCoords(e);
          const snapped = snapPoint(pt.x, pt.y);
          if (state.pointerDownPos && Math.hypot(pt.x - state.pointerDownPos.x, pt.y - state.pointerDownPos.y) >= 14) {
            if (snapped.x !== state.dragStart.x || snapped.y !== state.dragStart.y) {
              addBeam(state.dragStart, snapped, state.tool);
              state.dragStart = null;
              render();
            }
          }
        });
        canvas.addEventListener('pointerleave', () => {
          state.hoverPt = null;
        });
      }

      root.querySelectorAll('[data-br-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tool = btn.dataset.brTool;
          state.dragStart = null;
          render();
        });
      });
      root.querySelector('#mg-br-undo')?.addEventListener('click', () => {
        if (state.mode !== 'build' || !state.undoStack.length) return;
        state.placedBeams = state.undoStack.pop();
        state.dragStart = null;
        saveDraft();
        render();
      });
      root.querySelector('#mg-br-clear')?.addEventListener('click', () => {
        if (state.mode !== 'build' || !state.placedBeams.length) return;
        pushUndo();
        state.placedBeams = [];
        state.dragStart = null;
        saveDraft();
        render();
      });
      root.querySelector('#mg-br-hint')?.addEventListener('click', () => {
        state.showHint = !state.showHint;
        render();
      });
      root.querySelector('#mg-br-sound')?.addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        render();
      });
      root.querySelector('#mg-br-run')?.addEventListener('click', () => {
        if (state.mode === 'build') startTest();
        else stopTest();
      });

      updateStatusDom();
    }

    function tick(ts) {
      if (destroyed) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      animT += dt;

      if (state.mode === 'test' && state.sim && state.sim.status === 'running') {
        accum += dt;
        let steps = 0;
        while (accum >= DT && steps < 3) {
          stepSimulation(state.sim, () => playFx('break'));
          accum -= DT;
          steps++;
        }
        updateStatusDom();
        if (state.sim.status === 'won' && !state.sim.overBudget && !state.winNotified && !ctx.freePlay) {
          state.winNotified = true;
          playFx('win');
          const cost = computeTotalCost(state.placedBeams);
          ctx.onWin({
            gameId: 'bridge-architect',
            level: level.lv,
            summaryZh: `桥梁建筑师第 ${level.lv} 关通车成功！（造价 ${cost}/${level.budget}）`,
            summaryEn: `Bridge Architect Lv.${level.lv} Passed! (Cost ${cost}/${level.budget})`
          });
        }
      }

      if (ctx2d) {
        drawScene(ctx2d, level, state.mode, state, animT);
      }

      if (typeof global.requestAnimationFrame === 'function') {
        rafId = global.requestAnimationFrame(tick);
      }
    }

    render();
    if (typeof global.requestAnimationFrame === 'function') {
      rafId = global.requestAnimationFrame(tick);
    }

    return {
      destroy() {
        destroyed = true;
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
    MG.register('bridge-architect', {
      title: '桥梁建筑师',
      titleEn: 'Bridge Architect',
      mount,
      _engine: {
        MATERIALS,
        VEHICLES,
        LEVELS,
        computeBeamCost,
        computeTotalCost,
        segIntersectsBox,
        buildSimulation,
        stepSimulation,
        runHeadlessTest
      }
    });
  }
})(window);
