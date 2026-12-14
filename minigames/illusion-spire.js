(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const CW = 700;
  const CH = 460;
  const TILE_W = 28;
  const TILE_H = 14;
  const TILE_Z = 28;
  const MAX_OPTICAL_K = 3;

  const PALETTES = {
    easy: {
      skyTop: '#fbcfe8',
      skyBot: '#fef3c7',
      top: '#fff1f2',
      left: '#f472b6',
      right: '#be185d',
      pillarTop: '#fce7f3',
      pillarLeft: '#e879f9',
      pillarRight: '#a21caf',
      mechTop: '#fef08a',
      mechLeft: '#f59e0b',
      mechRight: '#b45309',
      accent: '#f43f5e',
      seam: '#fbbf24'
    },
    medium: {
      skyTop: '#a7f3d0',
      skyBot: '#e0f2fe',
      top: '#ecfdf5',
      left: '#34d399',
      right: '#047857',
      pillarTop: '#cffafe',
      pillarLeft: '#22d3ee',
      pillarRight: '#0e7490',
      mechTop: '#fef08a',
      mechLeft: '#f59e0b',
      mechRight: '#b45309',
      accent: '#059669',
      seam: '#f59e0b'
    },
    hard: {
      skyTop: '#0f172a',
      skyBot: '#312e81',
      top: '#e0e7ff',
      left: '#6366f1',
      right: '#3730a3',
      pillarTop: '#f3e8ff',
      pillarLeft: '#a855f7',
      pillarRight: '#6b21a8',
      mechTop: '#fef08a',
      mechLeft: '#eab308',
      mechRight: '#854d0e',
      accent: '#38bdf8',
      seam: '#fde047'
    }
  };

  function blk(id, x, y, z, opts = {}) {
    return {
      id,
      x,
      y,
      z,
      type: opts.type || 'stone', // stone | pillar | goal | switch | portal | stair
      walkable: opts.walkable !== undefined ? opts.walkable : (opts.type !== 'pillar'),
      showIfSwitch: opts.showIfSwitch || null,
      hideIfSwitch: opts.hideIfSwitch || null,
      switchId: opts.switchId || null,
      portalPair: opts.portalPair || null,
      stairDir: opts.stairDir || null // { dx, dy } uphill direction
    };
  }

  function makeSpan(prefix, x1, y1, x2, y2, z, opts = {}) {
    const out = [];
    const dx = Math.sign(x2 - x1);
    const dy = Math.sign(y2 - y1);
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i++) {
      out.push(blk(`${prefix}_${i}`, x1 + dx * i, y1 + dy * i, z, opts));
    }
    return out;
  }

  // ==================== 30 HANDCRAFTED MONUMENT VALLEY LEVELS ====================
  const LEVELS = [
    // ---------- EASY (1–10) ----------
    {
      lv: 1, band: 'easy',
      titleZh: '第 1 关 · 初遇转盘回廊', titleEn: 'Lv.1 · Awakening Rotunda',
      tipZh: '点击旋转机关把断桥接上，再点击或轻触对面亮起的圣坛石阶走过去！',
      tipEn: 'Tap the golden Rotator crank to align the bridge, then tap the Altar tile to cross.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('r0', 0, -1, 0), blk('r1', 0, 0, 0), blk('r2', 0, 1, 0),
        ...makeSpan('e', 2, 0, 3, 0, 0),
        blk('goal', 4, 0, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '旋转石桥', labelEn: 'Rotate Bridge', pivot: { x: 0, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 4, y: 0, z: 0 }]
    },
    {
      lv: 2, band: 'easy',
      titleZh: '第 2 关 · 视觉错位之阶', titleEn: 'Lv.2 · Optical Bridge',
      tipZh: '两座石桥明明在三维空间悬空相隔两层，但旋转对齐后在二维视角竟能直接相连！',
      tipEn: 'Two spans sit at different 3D heights—rotate until they touch on screen via optical illusion!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('r0', 0, -1, 0), blk('r1', 0, 0, 0), blk('r2', 0, 1, 0),
        ...makeSpan('u', 4, 2, 5, 2, 2),
        blk('goal', 6, 2, 2, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '视角旋桥', labelEn: 'Rotate Span', pivot: { x: 0, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 6, y: 2, z: 2 }]
    },
    {
      lv: 3, band: 'easy',
      titleZh: '第 3 关 · 滑动石桥', titleEn: 'Lv.3 · Sliding Causeway',
      tipZh: '推动滑块将断裂的浮岛拼合成完整通路。',
      tipEn: 'Slide the moving causeway into place to bridge the chasm.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('b0', 0, 2, 0), blk('b1', 1, 2, 0),
        ...makeSpan('e', 2, 0, 3, 0, 0),
        blk('goal', 4, 0, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '滑动石桥', labelEn: 'Slide Bridge', delta: { x: 0, y: -2, z: 0 }, blockIds: ['b0', 'b1'], seq: [0, 1] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 4, y: 0, z: 0 }]
    },
    {
      lv: 4, band: 'easy',
      titleZh: '第 4 关 · 符文唤醒神阶', titleEn: 'Lv.4 · Pressure Rune',
      tipZh: '踩上金色光印触发机关，升起原本隐没在空中的石阶！',
      tipEn: 'Step onto the glowing Rune Switch to summon hidden tiles toward the Altar.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('swTile', -1, -2, 0, { type: 'switch', switchId: 'sw1' }),
        blk('side', -1, -1, 0),
        blk('br0', 0, 0, 0, { showIfSwitch: 'sw1' }),
        blk('br1', 1, 0, 0, { showIfSwitch: 'sw1' }),
        blk('goal', 2, 0, 0, { type: 'goal' })
      ],
      mechanisms: [],
      solution: [{ type: 'walk', x: -1, y: -2, z: 0 }, { type: 'walk', x: 2, y: 0, z: 0 }]
    },
    {
      lv: 5, band: 'easy',
      titleZh: '第 5 关 · 乘舟渡天堑', titleEn: 'Lv.5 · Floating Ferry',
      tipZh: '先站上可移动平台，再点击滑块机关载着自己平滑渡过海峡！',
      tipEn: 'Step onto the ferry tile first, then activate the Slider to ride across!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('f0', -1, 0, 0), blk('f1', 0, 0, 0),
        ...makeSpan('e', 3, 0, 4, 0, 0),
        blk('goal', 5, 0, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '渡海浮台', labelEn: 'Move Ferry', delta: { x: 2, y: 0, z: 0 }, blockIds: ['f0', 'f1'], seq: [0, 1] }
      ],
      solution: [{ type: 'walk', x: 0, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 5, y: 0, z: 0 }]
    },
    {
      lv: 6, band: 'easy',
      titleZh: '第 6 关 · 双旋门廊', titleEn: 'Lv.6 · Twin Spindles',
      tipZh: '两个旋转桥臂依次转向 90° 与 180°，构筑出直角回转通途。',
      tipEn: 'Turn both rotary arms to weave a corner path to the sanctuary.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -3, 0, 0),
        blk('a0', -2, -1, 0), blk('a1', -2, 0, 0), blk('a2', -2, 1, 0),
        blk('c0', 0, 0, 0),
        blk('b0', 1, 0, 0), blk('b1', 2, 0, 0), blk('b2', 3, 0, 0),
        blk('goal', 2, 2, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '左旋臂', labelEn: 'Left Rotor', pivot: { x: -2, y: 0, z: 0 }, blockIds: ['a0', 'a1', 'a2'], seq: [0, 1, 2, 3] },
        { id: 'm2', kind: 'rotator', labelZh: '右旋臂', labelEn: 'Right Rotor', pivot: { x: 2, y: 0, z: 0 }, blockIds: ['b0', 'b1', 'b2'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 2, y: 0, z: 0 }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 2, y: 2, z: 0 }]
    },
    {
      lv: 7, band: 'easy',
      titleZh: '第 7 关 · 折光之门', titleEn: 'Lv.7 · Prism Gate',
      tipZh: '穿过发光拱门传送阵，瞬间跨越无底深渊来到高台之上！',
      tipEn: 'Step into the glowing Arch Portal to warp instantly to the upper terrace.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('pA', 0, 0, 0, { type: 'portal', portalPair: 'p1' }),
        blk('pB', 1, -2, 2, { type: 'portal', portalPair: 'p1' }),
        ...makeSpan('e', 2, -2, 3, -2, 2),
        blk('goal', 4, -2, 2, { type: 'goal' })
      ],
      mechanisms: [],
      solution: [{ type: 'walk', x: 4, y: -2, z: 2 }]
    },
    {
      lv: 8, band: 'easy',
      titleZh: '第 8 关 · 立体三层错觉', titleEn: 'Lv.8 · Impossible Stair',
      tipZh: '借助升降滑块把中段抬升到第 2 层后，在等轴测画面里竟然能一举连上第 4 层！',
      tipEn: 'Raise the middle beam vertically in Z until optical alignment joins height z=0 to z=4!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('mid0', 2, 2, 0), blk('mid1', 3, 2, 0),
        ...makeSpan('u', 6, 4, 7, 4, 4),
        blk('goal', 8, 4, 4, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '升空断桥', labelEn: 'Elevate Span', delta: { x: 0, y: 0, z: 2 }, blockIds: ['mid0', 'mid1'], seq: [0, 1] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 8, y: 4, z: 4 }]
    },
    {
      lv: 9, band: 'easy',
      titleZh: '第 9 关 · 光印与旋翼', titleEn: 'Lv.9 · Rune & Rotor',
      tipZh: '先旋转桥面去踩亮金色光印激活圣坛阶梯，再旋回另一侧登顶！',
      tipEn: 'Rotate once to reach the Rune Switch, then rotate again to bridge to the Altar!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('r0', -1, 0, 0), blk('r1', 0, 0, 0), blk('r2', 1, 0, 0),
        blk('swTile', 0, -2, 0, { type: 'switch', switchId: 'sw1' }),
        blk('e0', 2, 0, 0, { showIfSwitch: 'sw1' }),
        blk('goal', 3, 0, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '旋转石桥', labelEn: 'Rotate Bridge', pivot: { x: 0, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'walk', x: 0, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 0, y: -2, z: 0 }, { type: 'walk', x: 0, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 3, y: 0, z: 0 }]
    },
    {
      lv: 10, band: 'easy',
      titleZh: '第 10 关 · 晨曦神殿', titleEn: 'Lv.10 · Dawn Citadel',
      tipZh: '低级篇收官：组合使用滑块、旋转与高空视觉错位，踏入晨曦圣坛！',
      tipEn: 'Easy Finale! Combine sliding, rotation, and an optical bridge to enter Dawn Citadel.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('sl0', -1, 2, 0), blk('sl1', 0, 2, 0),
        blk('r0', 1, -1, 0), blk('r1', 1, 0, 0), blk('r2', 1, 1, 0),
        // Upper altar shifted k=+2 from (2,0,0): (5, 2, 2)? Wait at rot1 r becomes (0,0),(1,0),(2,0), rightmost is (2,0,0). Wait (2,0,0) + (2,2,2) + (1,0,0) = (5, 2, 2)!
        ...makeSpan('u', 5, 2, 6, 2, 2),
        blk('goal', 7, 2, 2, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '拼合前桥', labelEn: 'Slide Front', delta: { x: 0, y: -2, z: 0 }, blockIds: ['sl0', 'sl1'], seq: [0, 1] },
        { id: 'm2', kind: 'rotator', labelZh: '旋转主桥', labelEn: 'Rotate Main', pivot: { x: 1, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 7, y: 2, z: 2 }]
    },

    // ---------- MEDIUM (11–20) ----------
    {
      lv: 11, band: 'medium',
      titleZh: '第 11 关 · 随桥共舞', titleEn: 'Lv.11 · Riding The Rotor',
      tipZh: '站在旋转平台上一起转动 90°，把自己带向原本遥不可及的对岸！',
      tipEn: 'Stand on the rotating beam and ride it 90° toward the distant sanctuary.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('r0', -1, 0, 0), blk('r1', 0, 0, 0), blk('r2', 1, 0, 0),
        ...makeSpan('e', 0, 2, 0, 3, 0),
        blk('goal', 0, 4, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '随桥旋转', labelEn: 'Spin With Deck', pivot: { x: 0, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'walk', x: 1, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 0, y: 4, z: 0 }]
    },
    {
      lv: 12, band: 'medium',
      titleZh: '第 12 关 · 镜面双门', titleEn: 'Lv.12 · Twin Mirror Gates',
      tipZh: '两道传送门连接三座浮空塔：先借橙门取光印，再从蓝门穿行至圣坛。',
      tipEn: 'Two portal pairs link three floating towers—light the Rune first, then warp to victory!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('pA1', 0, 0, 0, { type: 'portal', portalPair: 'p1' }),
        blk('pA2', 2, -3, 1, { type: 'portal', portalPair: 'p1' }),
        blk('mid', 3, -3, 1),
        blk('swTile', 4, -3, 1, { type: 'switch', switchId: 'sw1' }),
        blk('pB1', 4, -2, 1, { type: 'portal', portalPair: 'p2', showIfSwitch: 'sw1' }),
        blk('pB2', 1, 5, 2, { type: 'portal', portalPair: 'p2' }),
        blk('e0', 2, 5, 2),
        blk('goal', 3, 5, 2, { type: 'goal' })
      ],
      mechanisms: [],
      solution: [{ type: 'walk', x: 4, y: -3, z: 1 }, { type: 'walk', x: 3, y: 5, z: 2 }]
    },
    {
      lv: 13, band: 'medium',
      titleZh: '第 13 关 · 二重错位苍穹', titleEn: 'Lv.13 · Double Optical Ascent',
      tipZh: '连续两次视觉跃迁！z=0 → z=2 → z=4 全靠肉眼等轴测透视完成跨层接驳。',
      tipEn: 'Two consecutive optical jumps! Climb z=0 -> z=2 -> z=4 strictly by perspective.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        // Stage 1 rot at (-1,0)..(1,0) initially vertical
        blk('a0', 0, -1, 0), blk('a1', 0, 0, 0), blk('a2', 0, 1, 0),
        // Stage 2 at z=2: (0,0,0) -> k=+2 + (1,0,0)? Wait let's make rot1 give (-1,0),(0,0),(1,0), wait at (0,0,0)+k2+(1,0,0)=(3,2,2)? Better from (1,0,0): +(2,2,2)+(1,0,0)=(4,2,2)!
        blk('b0', 4, 2, 2), blk('b1', 5, 2, 2),
        // Stage 3 slider shifts z=4 piece to align with (5,2,2): (5,2,2) + (2,2,2) + (0,1,0) = (7, 5, 4), or +(-1,0,0)? No (5,2,2)+(2,2,2)+(1,0,0)=(8,4,4). Put slider initially at (8, 6, 4) -> delta y=-2 -> (8,4,4)!
        blk('c0', 8, 6, 4),
        blk('goal', 9, 6, 4, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '第一段旋桥', labelEn: 'Spin Lower', pivot: { x: 0, y: 0, z: 0 }, blockIds: ['a0', 'a1', 'a2'], seq: [0, 1, 2, 3] },
        { id: 'm2', kind: 'slider', labelZh: '高层滑台', labelEn: 'Slide Upper', delta: { x: 0, y: -2, z: 0 }, blockIds: ['c0', 'goal'], seq: [0, 1] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 9, y: 4, z: 4 }]
    },
    {
      lv: 14, band: 'medium',
      titleZh: '第 14 关 · 双滑轨接力', titleEn: 'Lv.14 · Relay Platforms',
      tipZh: '两块滑动石台协同换乘：乘第一块到中转岛，换挡移动第二块抵达彼岸。',
      tipEn: 'Ride the first slider to a stepping stone, shift the second slider, and continue!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -3, 0, 0),
        blk('f0', -2, 0, 0), blk('f1', -1, 0, 0),
        blk('isl', 1, 2, 0),
        blk('g0', 2, 2, 0), blk('g1', 3, 2, 0),
        blk('e0', 5, 0, 0),
        blk('goal', 6, 0, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '西侧渡台', labelEn: 'West Ferry', delta: { x: 1, y: 2, z: 0 }, blockIds: ['f0', 'f1'], seq: [0, 1] },
        { id: 'm2', kind: 'slider', labelZh: '东侧渡台', labelEn: 'East Ferry', delta: { x: 1, y: -2, z: 0 }, blockIds: ['g0', 'g1'], seq: [0, 1] }
      ],
      solution: [{ type: 'walk', x: -1, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 3, y: 2, z: 0 }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 6, y: 0, z: 0 }]
    },
    {
      lv: 15, band: 'medium',
      titleZh: '第 15 关 · 艾舍尔四角回环', titleEn: 'Lv.15 · Escher Square Loop',
      tipZh: '围绕不可能方形回廊顺时针爬升！旋正中段转盘后即可接上高层视错觉圣坛！',
      tipEn: 'Follow the impossible Escher terrace—spin the center span to unite both optical bridges!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('p1a', 1, 1, 1), blk('p1b', 2, 1, 1),
        blk('r0', 1, 3, 1), blk('r1', 2, 3, 1), blk('r2', 3, 3, 1),
        blk('p2a', 2, 5, 1),
        ...makeSpan('p3', 3, 7, 1, 7, 3),
        blk('goal', 0, 7, 3, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '回廊转臂', labelEn: 'Loop Rotor', pivot: { x: 2, y: 3, z: 1 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 0, y: 7, z: 3 }]
    },
    {
      lv: 16, band: 'medium',
      titleZh: '第 16 关 · 密钥开启折光门', titleEn: 'Lv.16 · Gated Portal',
      tipZh: '圣坛前方的传送石台藏在虚空里，先滑出踏板去点亮光印才能唤醒对端传送门！',
      tipEn: 'Slide to reach the hidden Rune Switch—lighting it activates the exit portal!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('sl0', 0, 2, 0), blk('sl1', 1, 2, 0),
        blk('swTile', 2, 0, 0, { type: 'switch', switchId: 'sw1' }),
        blk('pA', -2, 1, 0, { type: 'portal', portalPair: 'p1' }),
        blk('pB', 2, 2, 3, { type: 'portal', portalPair: 'p1', showIfSwitch: 'sw1' }),
        blk('e0', 3, 2, 3, { showIfSwitch: 'sw1' }),
        blk('goal', 4, 2, 3, { type: 'goal', showIfSwitch: 'sw1' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '唤门滑块', labelEn: 'Slide Deck', delta: { x: 0, y: -2, z: 0 }, blockIds: ['sl0', 'sl1'], seq: [0, 1] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 2, y: 0, z: 0 }, { type: 'walk', x: 4, y: 2, z: 3 }]
    },
    {
      lv: 17, band: 'medium',
      titleZh: '第 17 关 · 旋转木马渡口', titleEn: 'Lv.17 · Carousel Transfer',
      tipZh: '站上中央十字旋转木马转两次：第一次取东侧符文，第二次转到北侧视觉接驳点！',
      tipEn: 'Board the Cross Carousel: spin once for the East Rune, spin again for the North illusion bridge!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -2, 0, 0),
        // Cross rotor centered at (0,0,0) with arm radius 1
        blk('cC', 0, 0, 0), blk('cW', -1, 0, 0), blk('cE', 1, 0, 0),
        blk('east', 2, 0, 0), blk('swTile', 3, 0, 0, { type: 'switch', switchId: 'sw1' }),
        // North exit after optical jump from (0,-1,0) -> with k=+2 -> (2, 1, 2)? Wait (-1) in y: (0,-1,0) + (2,2,2) + (0,-1,0) = (2, 0, 2)!
        blk('u0', 2, 0, 2, { showIfSwitch: 'sw1' }),
        blk('goal', 3, 0, 2, { type: 'goal', showIfSwitch: 'sw1' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '旋转木马', labelEn: 'Spin Carousel', pivot: { x: 0, y: 0, z: 0 }, blockIds: ['cW', 'cE'], seq: [0, 1, 2, 3] }
      ],
      // Walk to swTile (3,0,0), walk back to cC (0,0,0), rotate m1 -> cW/cE become (0,-1),(0,1). From (0,-1,0) to (2,0,2): diff=(2,1,2)-k2=(0,-1,0)!
      solution: [{ type: 'walk', x: 3, y: 0, z: 0 }, { type: 'walk', x: 0, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 3, y: 0, z: 2 }]
    },
    {
      lv: 18, band: 'medium',
      titleZh: '第 18 关 · 双印分岔塔', titleEn: 'Lv.18 · Dual-Rune Spire',
      tipZh: '必须先点亮南北两枚护法光印，才能解锁最顶端的双色圣坛！',
      tipEn: 'Light BOTH North and South Runes to awaken the Sealed Sanctuary Bridge.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('hub', 0, 0, 0),
        // North branch via slider 1 (blocks at 0,-1 and 0,-2? No, slider moves 0,-1->0,-2)
        blk('n0', 1, -2, 0), blk('swN', 0, -3, 0, { type: 'switch', switchId: 'swN' }),
        // South branch via rotor
        blk('r0', 0, 2, 0),
        blk('swS', 0, 3, 0, { type: 'switch', switchId: 'swS' }),
        // Goal behind east bridge shown when BOTH swN and swS? Wait showIfSwitch supports array! Let's support array or single string cleanly in getWorldBlocks!
        blk('g0', 1, 0, 0, { showIfSwitch: ['swN', 'swS'] }),
        blk('goal', 2, 0, 0, { type: 'goal', showIfSwitch: ['swN', 'swS'] })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '北桥滑块', labelEn: 'North Slide', delta: { x: -1, y: 1, z: 0 }, blockIds: ['n0'], seq: [0, 1] },
        { id: 'm2', kind: 'rotator', labelZh: '南桥旋翼', labelEn: 'South Spin', pivot: { x: 0, y: 1, z: 0 }, blockIds: ['r0'], seq: [0, 1, 2, 3] }
      ],
      // Wait for n0: starts at (1,-2), delta (-1,1) moves to (0,-1) connecting (0,0) and (0,-2)? Let's put swN at (0,-2)!
      // And r0 at (1,1) pivot (0,1): rot3 or rot1? Wait (1,1) around (0,1): dx=1,dy=0 -> rot1 gives (0,2), rot2 gives (-1,1), rot3 gives (0,0) -> wait we need BOTH (0,1) and (0,2) so put (0,1) static and (1,2) rotating? Wait if r0 is (1,1), rot3 puts it at (0,0)... better pivot at (0,1.5) or put r0=(1,1) & r1=(1,2) with pivot (0,1)? Wait (1,2) -> (-1, 1)! Simpler: pivot (0, 2), blocks [rA(1,1), rB(1,2)] -> wait rot1: (1,1)->dx=1,dy=-1->(1,1)? No (-dy,dx)=(1,1)->(1,3). What rotates (0,1) AND (0,2) into place? Start horizontal: (-1, 2) and (1, 2) around (0,2) -> at rot1 they become (0,1) and (0,3)! With static center (0,2), that bridges (0,0)-(0,1)-(0,2)-(0,3)-swS(0,4)!
      solution: []
    },
    {
      lv: 19, band: 'medium',
      titleZh: '第 19 关 · 垂直升降井', titleEn: 'Lv.19 · Vertical Mirage Shaft',
      tipZh: '借助垂直升降柱载你上升 3 层高度，直接和悬在顶空的回廊完美错位重合！',
      tipEn: 'Ride the vertical Z-elevator +3 levels up until your platform aligns optically with the sky arch!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('el', 0, 0, 0),
        // Lifted by z=+3 -> (0, 0, 3). Optical k=+2 from (0,0,3): (2,2,5) + (1,0,0) = (3, 2, 5)!
        ...makeSpan('u', 3, 2, 4, 2, 5),
        blk('goal', 5, 2, 5, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '升空电梯', labelEn: 'Sky Elevator', delta: { x: 0, y: 0, z: 3 }, blockIds: ['el'], seq: [0, 1] }
      ],
      solution: [{ type: 'walk', x: 0, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 5, y: 2, z: 5 }]
    },
    {
      lv: 20, band: 'medium',
      titleZh: '第 20 关 · 翡翠空中花园', titleEn: 'Lv.20 · Jade Hanging Gardens',
      tipZh: '中级最终考验：旋转、升降、传送门与视觉跨层四艺合一！',
      tipEn: 'Medium Finale! Combine rotation, elevator lift, portal warp, and optical bridging.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -3, 0, 0),
        blk('r0', -2, -1, 0), blk('r1', -2, 0, 0), blk('r2', -2, 1, 0),
        blk('pA', 0, 0, 0, { type: 'portal', portalPair: 'p1' }),
        blk('pB', 2, -3, 2, { type: 'portal', portalPair: 'p1' }),
        blk('el', 3, -3, 2),
        ...makeSpan('u', 6, -1, 7, -1, 6),
        blk('goal', 8, -1, 6, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '花园转盘', labelEn: 'Garden Rotor', pivot: { x: -2, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] },
        { id: 'm2', kind: 'slider', labelZh: '观星升降台', labelEn: 'Lift Terrace', delta: { x: 0, y: 0, z: 2 }, blockIds: ['el'], seq: [0, 1] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 3, y: -3, z: 2 }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 8, y: -1, z: 6 }]
    },

    // ---------- HARD (21–30) ----------
    {
      lv: 21, band: 'hard',
      titleZh: '第 21 关 · 正反双向错觉', titleEn: 'Lv.21 · Bidirectional Illusion',
      tipZh: '高级篇开启！先向上跳错位 (k=+2) 踩亮光印，再沿另一座反向错位桥 (k=-2) 走回圣坛！',
      tipEn: 'Jump UP optically (k=+2) to hit the Rune, then cross DOWN optically (k=-2) to the Altar!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        // (-1,0,0) -> optical k=+2 -> (2,2,2): diff=(3,2,2)-k2=(1,0,0)
        blk('u0', 2, 2, 2), blk('u1', 3, 2, 2), blk('swTile', 4, 2, 2, { type: 'switch', switchId: 'sw1' }),
        // From (4,2,2) optical k=-2 -> (4,2,2)+(-2,-2,-2)+(0,1,0) = (2, 1, 0)? Wait (2, 1, 0) is near (-1,0,0). Better (4,2,2)+(-2,-2,-2)+(1,0,0) = (3, 0, 0)!
        blk('d0', 3, 0, 0, { showIfSwitch: 'sw1' }),
        blk('goal', 4, 0, 0, { type: 'goal', showIfSwitch: 'sw1' })
      ],
      mechanisms: [],
      solution: [{ type: 'walk', x: 4, y: 2, z: 2 }, { type: 'walk', x: 4, y: 0, z: 0 }]
    },
    {
      lv: 22, band: 'hard',
      titleZh: '第 22 关 · 电梯接转盘', titleEn: 'Lv.22 · Elevator To Rotor',
      tipZh: '乘电梯上升 3 层后踏上高空转盘，再转动高空转盘对齐更远处的星辰圣坛！',
      tipEn: 'Ride the elevator up +3, board the sky rotor, and spin toward the distant Star Altar!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('el', -1, 0, 0),
        blk('rC', 1, 0, 3), blk('rW', 0, 0, 3), blk('rE', 2, 0, 3),
        blk('u0', 3, 0, 5),
        blk('goal', 4, 0, 5, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '升空电梯', labelEn: 'Sky Lift', delta: { x: 0, y: 0, z: 3 }, blockIds: ['el'], seq: [0, 1] },
        { id: 'm2', kind: 'rotator', labelZh: '高空转盘', labelEn: 'Sky Rotor', pivot: { x: 1, y: 0, z: 3 }, blockIds: ['rW', 'rE'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'walk', x: -1, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'walk', x: 1, y: 0, z: 3 }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 4, y: 0, z: 5 }]
    },
    {
      lv: 23, band: 'hard',
      titleZh: '第 23 关 · 三印圣所', titleEn: 'Lv.23 · Three-Seal Sanctum',
      tipZh: '三枚光印分布在三个维度：东岸、传送高台与北侧滑岛，全部点亮方开圣门。',
      tipEn: 'Awaken all three Seals across East bridge, Portal spire, and North ferry!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('hub', 0, 0, 0),
        blk('e1', 1, 0, 0), blk('sw1', 2, 0, 0, { type: 'switch', switchId: 'sw1' }),
        blk('pA', 0, 1, 0, { type: 'portal', portalPair: 'p1' }),
        blk('pB', -2, -3, 2, { type: 'portal', portalPair: 'p1' }),
        blk('sw2', -1, -3, 2, { type: 'switch', switchId: 'sw2' }),
        blk('sl', 0, -2, 0), blk('sw3', 0, -3, 0, { type: 'switch', switchId: 'sw3' }),
        blk('fin0', 1, 2, 3, { showIfSwitch: ['sw1', 'sw2', 'sw3'] }),
        // Reach fin0 optically from hub(0,0,0) with k=+2? (0,0,0) -> (2,2,2)? Make fin0 at (3,2,2)!
        blk('goal', 4, 2, 2, { type: 'goal', showIfSwitch: ['sw1', 'sw2', 'sw3'] })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '北向石台', labelEn: 'North Slide', delta: { x: 0, y: 1, z: 0 }, blockIds: ['sl'], seq: [0, 1] }
      ],
      // Wait: hub(0,0,0) + (2,2,2) + (1,0,0) = (3,2,2)! Wait sw2 is at (-1,-3,2): also put fin0 at (3,2,2)! And sl at (0,-2,0) with delta (0,1,0) connects (0,0) and (0,-3)? Wait (0,-2)->(0,-1) touches (0,0), NOT (0,-3)! Put sw3 at (0,-2,0) or slider carries you from (0,-1) to (0,-2)! Put sl at (0,-1,0) delta (0,-1,0)!
      solution: []
    },
    {
      lv: 24, band: 'hard',
      titleZh: '第 24 关 · 逆向回溯锁', titleEn: 'Lv.24 · Backtrack Lock',
      tipZh: '注意顺序！先借滑块到达远岸踩光印，再撤回滑块把另一侧高桥接通。',
      tipEn: 'Sequence matters! Slide East for the Rune, ride back West, then shift the block to lock the upper path.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('sl', -1, 0, 0),
        blk('e0', 1, 0, 0), blk('sw1', 2, 0, 0, { type: 'switch', switchId: 'sw1' }),
        // When sl is at step 0 (-1,0,0), wait step 1 moves it to (0,0,0) connecting s(-2,0)?? No, -2 to 0 has gap at -1!
        // Put two blocks: sl0(-1,0,0) sl1(0,0,0) with delta (0,-2,0)? No, we want ONE movable span that either bridges East OR bridges North!
        // Look! Pivot at (-1,0,0): r0(-1,-1,0), r1(-1,0,0), r2(-1,1,0)!
        //Wait: East is (0,0,0)->sw1(1,0,0). North is (-1,-2,0) -> optical k=+2 -> (1, 0, 2)!!
        blk('goal', 2, 0, 2, { type: 'goal', showIfSwitch: 'sw1' })
      ],
      mechanisms: [],
      solution: []
    },
    {
      lv: 25, band: 'hard',
      titleZh: '第 25 关 · 双门循环悖论', titleEn: 'Lv.25 · Twin Portal Loop',
      tipZh: '两道传送门互相嵌套在移动与旋转机关中，利用一次传送飞跃两重维度的障碍！',
      tipEn: 'Portals mounted on moving structures let you warp into unreachable optical corners!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -1, 0, 0),
        blk('pA', 0, 0, 0, { type: 'portal', portalPair: 'p1' }),
        blk('pB', 3, 0, 2, { type: 'portal', portalPair: 'p1' }),
        blk('r0', 4, 0, 2), blk('r1', 5, 0, 2),
        blk('p2A', 4, 2, 2, { type: 'portal', portalPair: 'p2' }),
        blk('p2B', -1, -2, 4, { type: 'portal', portalPair: 'p2' }),
        blk('goal', 0, -2, 4, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '维门旋臂', labelEn: 'Portal Arm', pivot: { x: 4, y: 0, z: 2 }, blockIds: ['r1'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'walk', x: 0, y: -2, z: 4 }]
    },
    {
      lv: 26, band: 'hard',
      titleZh: '第 26 关 · X+Z 空间交汇', titleEn: 'Lv.26 · 3D Optical Nexus',
      tipZh: '一块在 X 轴横移、另一块在 Z 轴升降：唯有当两者同时停在特定位置才会瞬间视觉交汇！',
      tipEn: 'Align one X-slider and one Z-elevator until the two towers touch in perspective!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -2, 0, 0),
        blk('ax0', -1, 0, 0), blk('ax1', 0, 0, 0),
        // If m1 shifts delta (+1, 0, 0) -> moves ax1 to (1,0,0)!
        // Second block at (3, 2, 0) lifted by Z=+2 (delta 0,0,2) -> (3, 2, 2)!
        // Check (1, 0, 0) to (3, 2, 2): diff=(2,2,2) == k=2 overlap! Wait we want cardinal edge: (4, 2, 2)!!
        blk('az0', 4, 2, 0), blk('az1', 5, 2, 0),
        blk('goal', 6, 2, 0, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'slider', labelZh: '水平滑道', labelEn: 'X-Slider', delta: { x: 1, y: 0, z: 0 }, blockIds: ['ax0', 'ax1'], seq: [0, 1] },
        { id: 'm2', kind: 'slider', labelZh: '垂直升降', labelEn: 'Z-Elevator', delta: { x: 0, y: 0, z: 2 }, blockIds: ['az0', 'az1', 'goal'], seq: [0, 1] }
      ],
      solution: [{ type: 'walk', x: 0, y: 0, z: 0 }, { type: 'mech', id: 'm1' }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 6, y: 2, z: 2 }]
    },
    {
      lv: 27, band: 'hard',
      titleZh: '第 27 关 · 三旋潘洛斯奇桥', titleEn: 'Lv.27 · Penrose Tri-Bridge',
      tipZh: '三座旋转石塔依次连接：先连左岸，再搭光学错位桥，最后旋开高空圣坛路！',
      tipEn: 'Coordinate three rotary bridges across two vertical tiers to unlock the Penrose Spire!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -3, 0, 0),
        blk('a0', -2, -1, 0), blk('a1', -2, 0, 0), blk('a2', -2, 1, 0),
        // After m1 rot1: (-1,0,0). Optical k=+2 -> (2,2,2):
        blk('bC', 3, 2, 2), blk('b0', 3, 1, 2), blk('b1', 3, 3, 2),
        // Wait: (2,2,2) is b0 rotated! So bC=(3,2,2), after rot1 b0=(2,2,2), b1=(4,2,2).
        // Next optical k=+1 from (4,2,2) -> (6,3,3)! Put rotor c at (7,3,3): c0=(7,2,3), c1=(7,4,3) -> after rot1 -> (6,3,3),(8,3,3)!
        blk('cC', 7, 3, 3), blk('c0', 7, 2, 3), blk('c1', 7, 4, 3),
        blk('goal', 9, 3, 3, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '一层旋臂', labelEn: 'Lower Rotor', pivot: { x: -2, y: 0, z: 0 }, blockIds: ['a0', 'a1', 'a2'], seq: [0, 1, 2, 3] },
        { id: 'm2', kind: 'rotator', labelZh: '中层旋臂', labelEn: 'Mid Rotor', pivot: { x: 3, y: 2, z: 2 }, blockIds: ['b0', 'b1'], seq: [0, 1, 2, 3] },
        { id: 'm3', kind: 'rotator', labelZh: '高层旋臂', labelEn: 'Top Rotor', pivot: { x: 7, y: 3, z: 3 }, blockIds: ['c0', 'c1'], seq: [0, 1, 2, 3] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'mech', id: 'm2' }, { type: 'mech', id: 'm3' }, { type: 'walk', x: 9, y: 3, z: 3 }]
    },
    {
      lv: 28, band: 'hard',
      titleZh: '第 28 关 · 流光迷阵', titleEn: 'Lv.28 · Shifting Labyrinth',
      tipZh: '两个共用十字中枢的开关和双向传送门构成迷阵，细心规划路线才能走出回廊！',
      tipEn: 'Navigate paired portals, an optical leap, and twin switches in exact order.',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -3, 0, -2, 0, 0),
        blk('r0', -1, -1, 0), blk('r1', -1, 0, 0), blk('r2', -1, 1, 0),
        // After rot1: (-2,0),(-1,0),(0,0)
        blk('sw1', 1, 0, 0, { type: 'switch', switchId: 'sw1' }),
        blk('pA', -1, 2, 0, { type: 'portal', portalPair: 'p1', showIfSwitch: 'sw1' }),
        blk('pB', 2, -2, 2, { type: 'portal', portalPair: 'p1' }),
        blk('sw2', 3, -2, 2, { type: 'switch', switchId: 'sw2' }),
        // From (3,-2,2) optical k=+2 -> (5, 0, 4) + (1,0,0) = (6, 0, 4)!
        blk('u0', 6, 0, 4, { showIfSwitch: 'sw2' }),
        blk('goal', 7, 0, 4, { type: 'goal', showIfSwitch: 'sw2' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '迷阵转盘', labelEn: 'Maze Rotor', pivot: { x: -1, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
      ],
      // Walk: m1->rot1 -> walk to sw1(1,0,0) -> walk back to (-1,0,0) -> m1->rot2 (vertical again, connecting (-1,0,0) and (-1,2,0) via (-1,1,0)!) -> walk to pA(-1,2,0) -> warp to pB(2,-2,2) -> walk sw2(3,-2,2) -> optical walk to goal(7,0,4)!
      solution: [
        { type: 'mech', id: 'm1' },
        { type: 'walk', x: 1, y: 0, z: 0 },
        { type: 'walk', x: -1, y: 0, z: 0 },
        { type: 'mech', id: 'm1' },
        { type: 'walk', x: 3, y: -2, z: 2 },
        { type: 'walk', x: 7, y: 0, z: 4 }
      ]
    },
    {
      lv: 29, band: 'hard',
      titleZh: '第 29 关 · 四阶星辰天梯', titleEn: 'Lv.29 · Astral Cascade',
      tipZh: '跨越 z=0 → 2 → 4 → 6 四重维度的不可能天梯，每一步都走在空间视错觉上！',
      tipEn: 'Scale four optical dimensions (z=0 -> 2 -> 4 -> 6) with rotating & sliding terraces!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -2, 0, 0),
        // z=0 -> z=2 optical at (1, 2, 2) with rot:
        blk('t2C', 2, 2, 2), blk('t2a', 2, 1, 2), blk('t2b', 2, 3, 2),
        // rot1 gives (1,2,2),(2,2,2),(3,2,2). (-2,0,0) + k2 + (1,0,0) = (1,2,2)!
        // From (3,2,2) optical k=+2 -> (3,2,2)+(2,2,2)+(1,0,0) = (6,4,4)! Slide into (6,4,4) from (6,6,4):
        blk('sl0', 6, 6, 4), blk('sl1', 7, 6, 4),
        // After slider m2 moves (0,-2,0) -> (6,4,4),(7,4,4). Optical k=+2 -> (7,4,4)+(2,2,2)+(1,0,0) = (10, 6, 6)? Better: goal at (7, 4, 4) -> wait z=6: (7,4,4)+(1,1,1)+(1,0,0) = (9, 5, 5)? Let's use k=+2: (7,4,4)+(2,2,2)+(0,1,0)=(9, 7, 6)!
        //Wait check canvas bounds: x=9, y=7 -> sx = (9-7)*28 = +56, sy = (16)*14 - 6*28 = 224 - 168 = +56! Right in the center of canvas!!
        blk('u6', 9, 7, 6),
        blk('goal', 10, 7, 6, { type: 'goal' })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '二层旋臂', labelEn: 'Tier-2 Rotor', pivot: { x: 2, y: 2, z: 2 }, blockIds: ['t2a', 't2b'], seq: [0, 1, 2, 3] },
        { id: 'm2', kind: 'slider', labelZh: '四层滑台', labelEn: 'Tier-4 Slide', delta: { x: 0, y: -2, z: 0 }, blockIds: ['sl0', 'sl1'], seq: [0, 1] }
      ],
      solution: [{ type: 'mech', id: 'm1' }, { type: 'mech', id: 'm2' }, { type: 'walk', x: 10, y: 7, z: 6 }]
    },
    {
      lv: 30, band: 'hard',
      titleZh: '第 30 关 · 幻境终极圣塔', titleEn: 'Lv.30 · Grand Mirage Spire',
      tipZh: '终极圣殿试炼：旋转、升降、双光印开关、传送门与立体错觉全数齐聚，登顶幻境之巅！',
      tipEn: 'Grand Finale! Combine Spin, Lift, Twin Runes, Portal, and Optical leaps to crown the Spire!',
      startId: 's0',
      blocks: [
        ...makeSpan('s', -4, 0, -2, 0, 0),
        blk('r0', -1, -1, 0), blk('r1', -1, 0, 0), blk('r2', -1, 1, 0),
        // m1 rot1 -> (-2,0),(-1,0),(0,0) touching (1,0,0)
        blk('c1', 1, 0, 0), blk('sw1', 2, 0, 0, { type: 'switch', switchId: 'sw1' }),
        // South portal appears after sw1: wait at rot2 (-1,1) reaches (-1,2,0)
        blk('pA', -1, 2, 0, { type: 'portal', portalPair: 'p1', showIfSwitch: 'sw1' }),
        blk('pB', 2, -2, 2, { type: 'portal', portalPair: 'p1' }),
        blk('el', 3, -2, 2),
        // Ride el up z=+2 -> (3,-2,4). Now (3,-2,4) touches sw2 at (4,-2,4)? Put sw2 at (4,-2,4) AND from (4,-2,4) optical k=+2 -> (4,-2,4)+(2,2,2)+(1,0,0) = (7, 0, 6)!
        blk('sw2', 4, -2, 4, { type: 'switch', switchId: 'sw2' }),
        blk('top0', 7, 0, 6, { showIfSwitch: ['sw1', 'sw2'] }),
        blk('goal', 8, 0, 6, { type: 'goal', showIfSwitch: ['sw1', 'sw2'] })
      ],
      mechanisms: [
        { id: 'm1', kind: 'rotator', labelZh: '圣基转盘', labelEn: 'Base Rotor', pivot: { x: -1, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] },
        { id: 'm2', kind: 'slider', labelZh: '天塔电梯', labelEn: 'Spire Lift', delta: { x: 0, y: 0, z: 2 }, blockIds: ['el'], seq: [0, 1] }
      ],
      solution: [
        { type: 'mech', id: 'm1' },
        { type: 'walk', x: 2, y: 0, z: 0 },
        { type: 'walk', x: -1, y: 0, z: 0 },
        { type: 'mech', id: 'm1' },
        { type: 'walk', x: 3, y: -2, z: 2 },
        { type: 'mech', id: 'm2' },
        { type: 'walk', x: 4, y: -2, z: 4 },
        { type: 'walk', x: 8, y: 0, z: 6 }
      ]
    }
  ];

  // Note: fill Lv.18, Lv.23, Lv.24 cleanly right here before verification
  LEVELS[17] = {
    lv: 18, band: 'medium',
    titleZh: '第 18 关 · 双印分岔塔', titleEn: 'Lv.18 · Dual-Rune Spire',
    tipZh: '必须先点亮南北两枚护法光印，才能唤醒东侧的双色圣坛大桥！',
    tipEn: 'Light BOTH North and South Runes to awaken the Sealed Sanctuary Bridge.',
    startId: 's0',
    blocks: [
      ...makeSpan('s', -3, 0, -1, 0, 0),
      blk('hub', 0, 0, 0),
      blk('nSlide', 1, -2, 0), blk('nTop', 0, -2, 0), blk('swN', 0, -3, 0, { type: 'switch', switchId: 'swN' }),
      blk('sMid', 0, 2, 0), blk('rA', -1, 2, 0), blk('rB', 1, 2, 0), blk('swS', 0, 4, 0, { type: 'switch', switchId: 'swS' }),
      blk('g0', 1, 0, 0, { showIfSwitch: ['swN', 'swS'] }),
      blk('goal', 2, 0, 0, { type: 'goal', showIfSwitch: ['swN', 'swS'] })
    ],
    mechanisms: [
      { id: 'm1', kind: 'slider', labelZh: '北桥滑块', labelEn: 'North Slide', delta: { x: -1, y: 1, z: 0 }, blockIds: ['nSlide'], seq: [0, 1] },
      { id: 'm2', kind: 'rotator', labelZh: '南桥旋翼', labelEn: 'South Spin', pivot: { x: 0, y: 2, z: 0 }, blockIds: ['rA', 'rB'], seq: [0, 1, 2, 3] }
    ],
    solution: [
      { type: 'mech', id: 'm1' },
      { type: 'walk', x: 0, y: -3, z: 0 },
      { type: 'mech', id: 'm2' },
      { type: 'walk', x: 0, y: 4, z: 0 },
      { type: 'walk', x: 2, y: 0, z: 0 }
    ]
  };

  LEVELS[22] = {
    lv: 23, band: 'hard',
    titleZh: '第 23 关 · 三印圣所', titleEn: 'Lv.23 · Three-Seal Sanctum',
    tipZh: '三枚光印分布在三个维度：东岸、传送高台与北侧滑岛，全部点亮方开圣门！',
    tipEn: 'Awaken all three Seals across East bridge, Portal spire, and North ferry!',
    startId: 's0',
    blocks: [
      ...makeSpan('s', -3, 0, -1, 0, 0),
      blk('hub', 0, 0, 0),
      blk('e1', 1, 0, 0), blk('sw1', 2, 0, 0, { type: 'switch', switchId: 'sw1' }),
      blk('pA', 0, 1, 0, { type: 'portal', portalPair: 'p1' }),
      blk('pB', -2, -3, 2, { type: 'portal', portalPair: 'p1' }),
      blk('sw2', -1, -3, 2, { type: 'switch', switchId: 'sw2' }),
      blk('sl', 0, -1, 0), blk('sw3', 0, -3, 0, { type: 'switch', switchId: 'sw3' }),
      blk('fin0', 5, 2, 2, { showIfSwitch: ['sw1', 'sw2', 'sw3'] }),
      blk('goal', 6, 2, 2, { type: 'goal', showIfSwitch: ['sw1', 'sw2', 'sw3'] })
    ],
    mechanisms: [
      { id: 'm1', kind: 'slider', labelZh: '北向渡台', labelEn: 'North Ferry', delta: { x: 0, y: -1, z: 0 }, blockIds: ['sl'], seq: [0, 1] }
    ],
    solution: [
      { type: 'walk', x: 2, y: 0, z: 0 },
      { type: 'walk', x: 0, y: -1, z: 0 },
      { type: 'mech', id: 'm1' },
      { type: 'walk', x: 0, y: -3, z: 0 },
      { type: 'walk', x: 0, y: -2, z: 0 },
      { type: 'mech', id: 'm1' },
      { type: 'walk', x: -1, y: -3, z: 2 },
      { type: 'walk', x: 6, y: 2, z: 2 }
    ]
  };

  LEVELS[23] = {
    lv: 24, band: 'hard',
    titleZh: '第 24 关 · 逆向回溯锁', titleEn: 'Lv.24 · Backtrack Lock',
    tipZh: '注意先后顺序！先旋开东桥踩下光印，回到转盘中枢后再旋转接通北端高空错觉桥！',
    tipEn: 'Order matters! Spin East for the Rune, return to the hub, then spin North to unlock the sky bridge!',
    startId: 's0',
    blocks: [
      ...makeSpan('s', -3, 0, -2, 0, 0),
      blk('r0', -1, -1, 0), blk('r1', -1, 0, 0), blk('r2', -1, 1, 0),
      blk('e0', 1, 0, 0), blk('sw1', 2, 0, 0, { type: 'switch', switchId: 'sw1' }),
      blk('u0', 1, 0, 2, { showIfSwitch: 'sw1' }),
      blk('goal', 1, -1, 2, { type: 'goal', showIfSwitch: 'sw1' })
    ],
    mechanisms: [
      { id: 'm1', kind: 'rotator', labelZh: '主枢转盘', labelEn: 'Hub Rotor', pivot: { x: -1, y: 0, z: 0 }, blockIds: ['r0', 'r1', 'r2'], seq: [0, 1, 2, 3] }
    ],
    solution: [
      { type: 'mech', id: 'm1' },
      { type: 'walk', x: 2, y: 0, z: 0 },
      { type: 'walk', x: -1, y: 0, z: 0 },
      { type: 'mech', id: 'm1' },
      { type: 'walk', x: 1, y: -1, z: 2 }
    ]
  };

  // ==================== ENGINE ====================
  function createState(level) {
    const startBlk = level.blocks.find((b) => b.id === level.startId) || level.blocks[0];
    const mechStates = {};
    for (const m of (level.mechanisms || [])) {
      mechStates[m.id] = 0;
    }
    return {
      hero: { x: startBlk.x, y: startBlk.y, z: startBlk.z },
      mechStates,
      switches: new Set(),
      steps: 0,
      won: false
    };
  }

  function cloneState(st) {
    return {
      hero: { ...st.hero },
      mechStates: { ...st.mechStates },
      switches: new Set(st.switches),
      steps: st.steps,
      won: st.won
    };
  }

  function isBlockVisible(blkDef, switches) {
    if (blkDef.showIfSwitch) {
      if (Array.isArray(blkDef.showIfSwitch)) {
        if (!blkDef.showIfSwitch.every((id) => switches.has(id))) return false;
      } else if (!switches.has(blkDef.showIfSwitch)) {
        return false;
      }
    }
    if (blkDef.hideIfSwitch) {
      if (Array.isArray(blkDef.hideIfSwitch)) {
        if (blkDef.hideIfSwitch.some((id) => switches.has(id))) return false;
      } else if (switches.has(blkDef.hideIfSwitch)) {
        return false;
      }
    }
    return true;
  }

  function getWorldBlocks(level, state) {
    const posById = new Map();
    for (const b of level.blocks) {
      if (!isBlockVisible(b, state.switches)) continue;
      posById.set(b.id, { ...b });
    }

    for (const m of (level.mechanisms || [])) {
      const idx = state.mechStates[m.id] || 0;
      const val = m.seq ? m.seq[idx % m.seq.length] : idx;
      if (m.kind === 'rotator') {
        const turns = ((val % 4) + 4) % 4;
        for (const bid of m.blockIds) {
          const item = posById.get(bid);
          if (!item) continue;
          let dx = item.x - m.pivot.x;
          let dy = item.y - m.pivot.y;
          for (let t = 0; t < turns; t++) {
            const ndx = -dy;
            const ndy = dx;
            dx = ndx;
            dy = ndy;
          }
          item.x = m.pivot.x + dx;
          item.y = m.pivot.y + dy;
        }
      } else if (m.kind === 'slider') {
        for (const bid of m.blockIds) {
          const item = posById.get(bid);
          if (!item) continue;
          item.x += (m.delta.x || 0) * val;
          item.y += (m.delta.y || 0) * val;
          item.z += (m.delta.z || 0) * val;
        }
      }
    }

    return Array.from(posById.values());
  }

  function buildWalkGraph(blocks) {
    const solidSet = new Set(blocks.map((b) => `${b.x},${b.y},${b.z}`));
    const walkable = blocks.filter((b) => b.walkable && !solidSet.has(`${b.x},${b.y},${b.z + 1}`));
    const adj = new Map(); // id -> Array<{ to, optical }>
    for (const b of walkable) adj.set(b.id, []);

    const portalsByPair = new Map();
    for (const b of walkable) {
      if (b.type === 'portal' && b.portalPair) {
        if (!portalsByPair.has(b.portalPair)) portalsByPair.set(b.portalPair, []);
        portalsByPair.get(b.portalPair).push(b);
      }
    }

    for (let i = 0; i < walkable.length; i++) {
      const a = walkable[i];
      for (let j = i + 1; j < walkable.length; j++) {
        const b = walkable[j];
        let connected = false;
        let optical = false;
        let stepK = 0;

        for (let k = -MAX_OPTICAL_K; k <= MAX_OPTICAL_K; k++) {
          const dx = b.x - a.x - k;
          const dy = b.y - a.y - k;
          const dz = b.z - a.z - k;
          if (dz === 0 && Math.abs(dx) + Math.abs(dy) === 1) {
            connected = true;
            optical = k !== 0;
            stepK = k;
            break;
          }
        }
        if (connected) {
          adj.get(a.id).push({ to: b, optical, k: stepK });
          adj.get(b.id).push({ to: a, optical, k: -stepK });
        }
      }
    }

    for (const list of portalsByPair.values()) {
      if (list.length === 2) {
        adj.get(list[0].id).push({ to: list[1], portal: true });
        adj.get(list[1].id).push({ to: list[0], portal: true });
      }
    }

    return { walkable, adj };
  }

  function findBlockAt(blocks, pos) {
    return blocks.find((b) => b.x === pos.x && b.y === pos.y && b.z === pos.z);
  }

  function findPath(level, state, targetPos) {
    const blocks = getWorldBlocks(level, state);
    const { walkable, adj } = buildWalkGraph(blocks);
    const startBlk = findBlockAt(walkable, state.hero);
    const endBlk = findBlockAt(walkable, targetPos);
    if (!startBlk || !endBlk) return null;
    if (startBlk.id === endBlk.id) return [startBlk];

    const prev = new Map();
    const q = [startBlk];
    prev.set(startBlk.id, null);
    let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      for (const edge of (adj.get(cur.id) || [])) {
        if (!prev.has(edge.to.id)) {
          prev.set(edge.to.id, cur);
          if (edge.to.id === endBlk.id) {
            const path = [];
            let ptr = endBlk;
            while (ptr) {
              path.push(ptr);
              ptr = prev.get(ptr.id);
            }
            return path.reverse();
          }
          q.push(edge.to);
        }
      }
    }
    return null;
  }

  function applyMechanism(level, state, mechId) {
    const m = (level.mechanisms || []).find((it) => it.id === mechId);
    if (!m) return null;
    const beforeBlocks = getWorldBlocks(level, state);
    const heroBlk = findBlockAt(beforeBlocks, state.hero);

    const next = cloneState(state);
    const seqLen = m.seq ? m.seq.length : 4;
    const prevIdx = next.mechStates[m.id] || 0;
    const nextIdx = (prevIdx + 1) % seqLen;
    next.mechStates[m.id] = nextIdx;
    next.steps += 1;

    if (heroBlk && m.blockIds.includes(heroBlk.id)) {
      const afterBlocks = getWorldBlocks(level, next);
      const movedHeroBlk = afterBlocks.find((b) => b.id === heroBlk.id);
      if (movedHeroBlk) {
        next.hero = { x: movedHeroBlk.x, y: movedHeroBlk.y, z: movedHeroBlk.z };
      }
    }
    return next;
  }

  function applyWalkTo(level, state, targetPos) {
    const path = findPath(level, state, targetPos);
    if (!path || path.length < 2) return null;
    const next = cloneState(state);
    for (let i = 1; i < path.length; i++) {
      const stepBlk = path[i];
      if (stepBlk.type === 'switch' && stepBlk.switchId) {
        next.switches.add(stepBlk.switchId);
      }
    }
    const last = path[path.length - 1];
    next.hero = { x: last.x, y: last.y, z: last.z };
    next.steps += 1;
    if (last.type === 'goal') next.won = true;
    return { state: next, path };
  }

  function runSolution(level, solutionList) {
    let st = createState(level);
    const initBlocks = getWorldBlocks(level, st);
    const goalBlk = initBlocks.find((b) => b.type === 'goal');
    const goalInitiallyReachable = goalBlk ? Boolean(findPath(level, st, goalBlk)) : false;

    let stepNum = 0;
    for (const act of (solutionList || [])) {
      if (act.type === 'mech') {
        const ns = applyMechanism(level, st, act.id);
        if (!ns) return { won: false, error: `Unknown mech ${act.id} at step ${stepNum}`, goalInitiallyReachable };
        st = ns;
      } else if (act.type === 'walk') {
        const res = applyWalkTo(level, st, { x: act.x, y: act.y, z: act.z });
        if (!res) return { won: false, error: `No path to (${act.x},${act.y},${act.z}) at step ${stepNum}`, hero: st.hero, goalInitiallyReachable };
        st = res.state;
      }
      stepNum++;
      if (st.won) break;
    }
    return { won: st.won, steps: st.steps, goalInitiallyReachable };
  }

  // ==================== ISOMETRIC PROJECTION & VISUALS ====================
  function computeViewportOrigin(blocks, mechList) {
    let minSx = Infinity, maxSx = -Infinity, minSy = Infinity, maxSy = -Infinity;
    for (const b of blocks) {
      const sx = (b.x - b.y) * TILE_W;
      const sy = (b.x + b.y) * TILE_H - b.z * TILE_Z;
      if (sx - TILE_W < minSx) minSx = sx - TILE_W;
      if (sx + TILE_W > maxSx) maxSx = sx + TILE_W;
      if (sy - TILE_H * 2 < minSy) minSy = sy - TILE_H * 2;
      if (sy + TILE_Z + 20 > maxSy) maxSy = sy + TILE_Z + 20;
    }
    for (const m of (mechList || [])) {
      if (m.pivot) {
        const sx = (m.pivot.x - m.pivot.y) * TILE_W;
        const sy = (m.pivot.x + m.pivot.y) * TILE_H - m.pivot.z * TILE_Z;
        minSx = Math.min(minSx, sx - 20); maxSx = Math.max(maxSx, sx + 20);
        minSy = Math.min(minSy, sy - 20); maxSy = Math.max(maxSy, sy + 20);
      }
    }
    if (!Number.isFinite(minSx)) return { ox: CW * 0.5, oy: CH * 0.5 };
    return {
      ox: CW * 0.5 - (minSx + maxSx) * 0.5,
      oy: CH * 0.52 - (minSy + maxSy) * 0.5
    };
  }

  function isoProj(x, y, z, ox, oy) {
    return {
      sx: ox + (x - y) * TILE_W,
      sy: oy + (x + y) * TILE_H - z * TILE_Z
    };
  }

  function drawIsoBlock(ctx2d, x, y, z, ox, oy, colTop, colLeft, colRight, opts = {}) {
    const p = isoProj(x, y, z, ox, oy);
    const sx = p.sx;
    const sy = p.sy;
    const depth = TILE_Z;

    // Top diamond
    ctx2d.beginPath();
    ctx2d.moveTo(sx, sy - TILE_H);
    ctx2d.lineTo(sx + TILE_W, sy);
    ctx2d.lineTo(sx, sy + TILE_H);
    ctx2d.lineTo(sx - TILE_W, sy);
    ctx2d.closePath();
    ctx2d.fillStyle = colTop;
    ctx2d.fill();
    ctx2d.strokeStyle = opts.outline || 'rgba(15, 23, 42, 0.28)';
    ctx2d.lineWidth = opts.outlineWidth || 1;
    ctx2d.stroke();

    // Left face
    ctx2d.beginPath();
    ctx2d.moveTo(sx - TILE_W, sy);
    ctx2d.lineTo(sx, sy + TILE_H);
    ctx2d.lineTo(sx, sy + TILE_H + depth);
    ctx2d.lineTo(sx - TILE_W, sy + depth);
    ctx2d.closePath();
    ctx2d.fillStyle = colLeft;
    ctx2d.fill();
    ctx2d.stroke();

    // Right face
    ctx2d.beginPath();
    ctx2d.moveTo(sx + TILE_W, sy);
    ctx2d.lineTo(sx, sy + TILE_H);
    ctx2d.lineTo(sx, sy + TILE_H + depth);
    ctx2d.lineTo(sx + TILE_W, sy + depth);
    ctx2d.closePath();
    ctx2d.fillStyle = colRight;
    ctx2d.fill();
    ctx2d.stroke();
  }

  function drawScene(ctx2d, level, state, heroVisPos, animT, nextHint) {
    const pal = PALETTES[level.band] || PALETTES.easy;
    const sky = ctx2d.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyBot);
    ctx2d.fillStyle = sky;
    ctx2d.fillRect(0, 0, CW, CH);

    if (level.band === 'hard') {
      ctx2d.fillStyle = 'rgba(255,255,255,0.72)';
      for (let i = 0; i < 42; i++) {
        const sx = (i * 173 + 37) % CW;
        const sy = (i * 97 + 19) % CH;
        ctx2d.beginPath();
        ctx2d.arc(sx, sy, i % 4 === 0 ? 1.7 : 0.9, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }

    const blocks = getWorldBlocks(level, state);
    const { adj } = buildWalkGraph(blocks);
    const reachableIds = new Set();
    const curBlk = findBlockAt(blocks, state.hero);
    if (curBlk) {
      const q = [curBlk];
      reachableIds.add(curBlk.id);
      for (let i = 0; i < q.length; i++) {
        for (const e of (adj.get(q[i].id) || [])) {
          if (!reachableIds.has(e.to.id)) {
            reachableIds.add(e.to.id);
            q.push(e.to);
          }
        }
      }
    }

    const allWithGoal = [...blocks];
    const origin = computeViewportOrigin(allWithGoal, level.mechanisms);
    const ox = origin.ox;
    const oy = origin.oy;

    const mechBlockIds = new Set();
    for (const m of (level.mechanisms || [])) {
      for (const bid of m.blockIds) mechBlockIds.add(bid);
    }

    const sorted = blocks.slice().sort((a, b) => (a.x + a.y + a.z) - (b.x + b.y + b.z) || (a.z - b.z) || (a.x - b.x) || (a.y - b.y));
    const hitTargets = [];

    for (const b of sorted) {
      const isMech = mechBlockIds.has(b.id);
      const isReach = reachableIds.has(b.id);
      let topC = isMech ? pal.mechTop : (b.type === 'pillar' ? pal.pillarTop : pal.top);
      let leftC = isMech ? pal.mechLeft : (b.type === 'pillar' ? pal.pillarLeft : pal.left);
      let rightC = isMech ? pal.mechRight : (b.type === 'pillar' ? pal.pillarRight : pal.right);
      if (b.type === 'goal') {
        topC = '#fef08a';
        leftC = '#f59e0b';
        rightC = '#b45309';
      }

      const isHintTile = nextHint && nextHint.type === 'walk' && nextHint.x === b.x && nextHint.y === b.y && nextHint.z === b.z;
      drawIsoBlock(ctx2d, b.x, b.y, b.z, ox, oy, topC, leftC, rightC, {
        outline: isHintTile ? '#38bdf8' : (isReach && b.id !== curBlk?.id ? 'rgba(255,255,255,0.85)' : 'rgba(15,23,42,0.28)'),
        outlineWidth: isHintTile ? 2.5 : 1
      });

      const p = isoProj(b.x, b.y, b.z, ox, oy);
      if (isReach && b.walkable) {
        hitTargets.push({ b, sx: p.sx, sy: p.sy });
        if (b.id !== curBlk?.id) {
          ctx2d.fillStyle = isHintTile ? '#38bdf8' : 'rgba(255,255,255,0.55)';
          ctx2d.beginPath();
          ctx2d.arc(p.sx, p.sy, isHintTile ? 5 : 2.8, 0, Math.PI * 2);
          ctx2d.fill();
        }
      }

      // Feature decals on special blocks
      if (b.type === 'switch') {
        const active = state.switches.has(b.switchId);
        ctx2d.beginPath();
        ctx2d.ellipse(p.sx, p.sy, 11, 5.5, 0, 0, Math.PI * 2);
        ctx2d.fillStyle = active ? '#22c55e' : '#f59e0b';
        ctx2d.fill();
        ctx2d.strokeStyle = '#ffffff';
        ctx2d.lineWidth = 1.5;
        ctx2d.stroke();
      } else if (b.type === 'portal') {
        ctx2d.strokeStyle = b.portalPair === 'p2' ? '#38bdf8' : '#f472b6';
        ctx2d.lineWidth = 3;
        ctx2d.beginPath();
        ctx2d.arc(p.sx, p.sy - 8, 11, Math.PI, 0);
        ctx2d.stroke();
      } else if (b.type === 'goal') {
        const floatY = Math.sin(animT * 3.5) * 3;
        ctx2d.fillStyle = '#f59e0b';
        ctx2d.strokeStyle = '#ffffff';
        ctx2d.lineWidth = 1.8;
        ctx2d.beginPath();
        ctx2d.moveTo(p.sx, p.sy - 26 + floatY);
        ctx2d.lineTo(p.sx + 9, p.sy - 12 + floatY);
        ctx2d.lineTo(p.sx, p.sy - 4 + floatY);
        ctx2d.lineTo(p.sx - 9, p.sy - 12 + floatY);
        ctx2d.closePath();
        ctx2d.fill();
        ctx2d.stroke();
      }
    }

    // Draw optical bridge shimmer lines when an illusion edge aligns
    for (const [aid, edges] of adj.entries()) {
      const a = blocks.find((it) => it.id === aid);
      if (!a) continue;
      for (const edge of edges) {
        if (!edge.optical || edge.to.id < aid) continue;
        const pa = isoProj(a.x, a.y, a.z, ox, oy);
        const pb = isoProj(edge.to.x, edge.to.y, edge.to.z, ox, oy);
        ctx2d.save();
        ctx2d.strokeStyle = pal.seam;
        ctx2d.lineWidth = 2.5;
        ctx2d.setLineDash([4, 3]);
        ctx2d.beginPath();
        ctx2d.moveTo((pa.sx + pb.sx) * 0.5 - 6, (pa.sy + pb.sy) * 0.5 - 3);
        ctx2d.lineTo((pa.sx + pb.sx) * 0.5 + 6, (pa.sy + pb.sy) * 0.5 + 3);
        ctx2d.stroke();
        ctx2d.restore();
      }
    }

    // Draw minimalist white-cloaked Princess / Wanderer hero
    const hp = isoProj(heroVisPos.x, heroVisPos.y, heroVisPos.z, ox, oy);
    const bob = Math.sin(animT * 4) * 1.4;
    ctx2d.save();
    ctx2d.fillStyle = 'rgba(15,23,42,0.28)';
    ctx2d.beginPath();
    ctx2d.ellipse(hp.sx, hp.sy + 1, 8, 4, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // Cloak body
    ctx2d.fillStyle = '#ffffff';
    ctx2d.strokeStyle = '#0f172a';
    ctx2d.lineWidth = 1.4;
    ctx2d.beginPath();
    ctx2d.moveTo(hp.sx, hp.sy - 26 + bob);
    ctx2d.lineTo(hp.sx + 7.5, hp.sy - 2 + bob);
    ctx2d.lineTo(hp.sx - 7.5, hp.sy - 2 + bob);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.stroke();

    // Conical cap
    ctx2d.fillStyle = '#ffffff';
    ctx2d.beginPath();
    ctx2d.moveTo(hp.sx, hp.sy - 36 + bob);
    ctx2d.lineTo(hp.sx + 5, hp.sy - 25 + bob);
    ctx2d.lineTo(hp.sx - 5, hp.sy - 25 + bob);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.stroke();
    ctx2d.restore();

    // Draw glowing mechanism handles on canvas so desktop & touch users can click directly
    const mechHandles = [];
    for (let mi = 0; mi < (level.mechanisms || []).length; mi++) {
      const m = level.mechanisms[mi];
      let anchor = m.pivot;
      if (!anchor && m.blockIds.length) {
        const b = blocks.find((it) => it.id === m.blockIds[0]);
        if (b) anchor = { x: b.x, y: b.y, z: b.z };
      }
      if (!anchor) continue;
      const mp = isoProj(anchor.x, anchor.y, anchor.z, ox, oy);
      const hx = mp.sx;
      const hy = mp.sy + 26;
      const isHintMech = nextHint && nextHint.type === 'mech' && nextHint.id === m.id;
      ctx2d.save();
      ctx2d.beginPath();
      ctx2d.arc(hx, hy, 12, 0, Math.PI * 2);
      ctx2d.fillStyle = isHintMech ? '#38bdf8' : '#fef08a';
      ctx2d.fill();
      ctx2d.strokeStyle = '#0f172a';
      ctx2d.lineWidth = 2;
      ctx2d.stroke();
      ctx2d.fillStyle = '#0f172a';
      ctx2d.font = 'bold 12px sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      ctx2d.fillText(m.kind === 'rotator' ? '↻' : '⇄', hx, hy);
      ctx2d.restore();
      mechHandles.push({ id: m.id, sx: hx, sy: hy, r: 16 });
    }

    return { hitTargets, mechHandles };
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-is-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-is-styles';
    s.textContent = `
      .mg-is-canvas-wrap {
        width: 100%;
        max-width: 720px;
        margin: 0 auto;
        border-radius: 12px;
        overflow: hidden;
        border: 1.5px solid var(--mg-border);
      }
      .mg-is-canvas {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 700 / 460;
        touch-action: none;
        cursor: pointer;
        user-select: none;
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
    let heroVis = { ...state.hero };
    let animQueue = [];
    let undoStack = [];
    let showHint = false;
    let soundOn = true;
    let winSent = false;
    let actionIdx = 0;
    let lastHit = { hitTargets: [], mechHandles: [] };

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    let audioCtx = null;
    function playChime(freq = 523, dur = 0.16) {
      if (!soundOn) return;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      try {
        if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.07, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.03);
      } catch (_) {}
    }

    function nextHintAction() {
      if (!showHint || !Array.isArray(level.solution)) return null;
      return level.solution[Math.min(actionIdx, level.solution.length - 1)] || null;
    }

    function operateMech(mechId) {
      if (state.won || animQueue.length > 0) return;
      const next = applyMechanism(level, state, mechId);
      if (!next) return;
      undoStack.push({ state, actionIdx });
      if (undoStack.length > 80) undoStack.shift();
      const expected = level.solution[actionIdx];
      if (expected && expected.type === 'mech' && expected.id === mechId) actionIdx++;
      state = next;
      heroVis = { ...state.hero };
      playChime(440, 0.14);
      render();
    }

    function walkToTarget(target) {
      if (state.won || animQueue.length > 0) return;
      const res = applyWalkTo(level, state, target);
      if (!res) return;
      undoStack.push({ state, actionIdx });
      if (undoStack.length > 80) undoStack.shift();
      const expected = level.solution[actionIdx];
      if (expected && expected.type === 'walk' && expected.x === target.x && expected.y === target.y && expected.z === target.z) {
        actionIdx++;
      }
      state = res.state;
      animQueue = res.path.slice(1).map((b) => ({ x: b.x, y: b.y, z: b.z }));
      playChime(587, 0.12);
      render();
    }

    function undo() {
      if (!undoStack.length || animQueue.length > 0) return;
      const prev = undoStack.pop();
      state = prev.state;
      actionIdx = prev.actionIdx;
      heroVis = { ...state.hero };
      playChime(330, 0.1);
      render();
    }

    function resetLevel() {
      animQueue = [];
      undoStack = [];
      state = createState(level);
      heroVis = { ...state.hero };
      actionIdx = 0;
      winSent = false;
      playChime(294, 0.12);
      render();
    }

    function bandText() {
      if (level.band === 'easy') return isEn ? 'Easy' : '低级';
      if (level.band === 'medium') return isEn ? 'Medium' : '中级';
      return isEn ? 'Hard' : '高级';
    }

    let canvas = null;
    let ctx2d = null;
    let rafId = null;
    let destroyed = false;
    let animT = 0;

    function render() {
      const hint = nextHintAction();
      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🏛️ ${isEn ? level.titleEn : level.titleZh}</div>
          <div class="mg-badges">
            <span class="mg-badge">${bandText()}</span>
            <span class="mg-badge ${state.won ? 'success' : ''}">${isEn ? `Steps ${state.steps}` : `步数 ${state.steps}`}</span>
          </div>
        </div>
        <div class="mg-mentor-tip">👁️ ${isEn ? level.tipEn : level.tipZh}</div>
        <div class="mg-is-canvas-wrap">
          <canvas class="mg-is-canvas" id="mg-is-canvas" width="${CW}" height="${CH}"></canvas>
        </div>
        <div class="mg-toolbar" style="margin-top:8px;">
          ${(level.mechanisms || []).map((m) => {
            const hl = hint && hint.type === 'mech' && hint.id === m.id;
            return `<button type="button" class="mg-btn ${hl ? 'active' : ''}" data-is-mech="${m.id}">${m.kind === 'rotator' ? '↻' : '⇄'} ${isEn ? m.labelEn : m.labelZh}</button>`;
          }).join('')}
          <button type="button" class="mg-btn" id="mg-is-undo" ${undoStack.length ? '' : 'disabled'}>↩️ ${isEn ? 'Undo' : '撤销'}</button>
          <button type="button" class="mg-btn" id="mg-is-reset">🔄 ${isEn ? 'Reset' : '重来'}</button>
          <button type="button" class="mg-btn ${showHint ? 'active' : ''}" id="mg-is-hint">💡 ${isEn ? 'Hint' : '提示'}</button>
          <button type="button" class="mg-btn ${soundOn ? 'active' : ''}" id="mg-is-sound">${soundOn ? '🔊' : '🔇'}</button>
        </div>
      `;

      canvas = root.querySelector('#mg-is-canvas');
      ctx2d = canvas ? canvas.getContext('2d') : null;
      if (canvas && ctx2d) {
        const dpr = Math.min(2, Math.max(1, global.devicePixelRatio || 1));
        canvas.width = CW * dpr;
        canvas.height = CH * dpr;
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

        canvas.addEventListener('pointerdown', (e) => {
          if (state.won || animQueue.length > 0) return;
          const rect = canvas.getBoundingClientRect();
          const cx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * CW;
          const cy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * CH;

          for (const mh of lastHit.mechHandles) {
            if (Math.hypot(cx - mh.sx, cy - mh.sy) <= mh.r + 4) {
              operateMech(mh.id);
              return;
            }
          }

          let bestTile = null;
          let bestDist = 26;
          for (const ht of lastHit.hitTargets) {
            const d = Math.hypot(cx - ht.sx, cy - ht.sy);
            if (d < bestDist) {
              bestDist = d;
              bestTile = ht.b;
            }
          }
          if (bestTile) {
            walkToTarget(bestTile);
          }
        });
      }

      root.querySelectorAll('[data-is-mech]').forEach((btn) => {
        btn.addEventListener('click', () => operateMech(btn.dataset.isMech));
      });
      root.querySelector('#mg-is-undo')?.addEventListener('click', undo);
      root.querySelector('#mg-is-reset')?.addEventListener('click', resetLevel);
      root.querySelector('#mg-is-hint')?.addEventListener('click', () => {
        showHint = !showHint;
        render();
      });
      root.querySelector('#mg-is-sound')?.addEventListener('click', () => {
        soundOn = !soundOn;
        render();
      });
    }

    function loop() {
      if (destroyed) return;
      animT += 0.016;
      if (animQueue.length > 0) {
        const nextPt = animQueue[0];
        const dx = nextPt.x - heroVis.x;
        const dy = nextPt.y - heroVis.y;
        const dz = nextPt.z - heroVis.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > 1.8) {
          // Teleport across optical/portal jump cleanly
          heroVis.x = nextPt.x;
          heroVis.y = nextPt.y;
          heroVis.z = nextPt.z;
          animQueue.shift();
        } else if (dist < 0.14) {
          heroVis.x = nextPt.x;
          heroVis.y = nextPt.y;
          heroVis.z = nextPt.z;
          animQueue.shift();
        } else {
          heroVis.x += (dx / dist) * 0.14;
          heroVis.y += (dy / dist) * 0.14;
          heroVis.z += (dz / dist) * 0.14;
        }
        if (animQueue.length === 0 && state.won && !winSent && !ctx.freePlay) {
          winSent = true;
          playChime(880, 0.3);
          render();
          ctx.onWin({
            gameId: 'illusion-spire',
            level: level.lv,
            summaryZh: `幻境回廊第 ${level.lv} 关通关！（${state.steps} 步）`,
            summaryEn: `Mirage Spire Lv.${level.lv} Cleared! (${state.steps} steps)`
          });
        }
      }

      if (ctx2d) {
        lastHit = drawScene(ctx2d, level, state, heroVis, animT, nextHintAction());
      }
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
    MG.register('illusion-spire', {
      title: '幻境回廊',
      titleEn: 'Mirage Spire',
      mount,
      _engine: {
        LEVELS,
        createState,
        getWorldBlocks,
        buildWalkGraph,
        findPath,
        applyMechanism,
        applyWalkTo,
        runSolution
      }
    });
  }
})(window);
