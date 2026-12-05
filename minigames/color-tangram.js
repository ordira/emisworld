(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const U = 26; // pixels per tangram unit
  const VIEW_W = 480;
  const VIEW_H = 276;
  const TARGET_CX = 326;
  const TARGET_CY = 138;

  const PIECE_DEFS = {
    big1: {
      id: 'big1',
      group: 'big',
      color: '#ef4444',
      stroke: '#991b1b',
      nameZh: '大红三角',
      nameEn: 'Large Red △',
      verts: [[-2, -2 / 3], [2, -2 / 3], [0, 4 / 3]],
      rotSym: 360,
      chiral: false
    },
    big2: {
      id: 'big2',
      group: 'big',
      color: '#f59e0b',
      stroke: '#92400e',
      nameZh: '大橙三角',
      nameEn: 'Large Amber △',
      verts: [[-2, -2 / 3], [2, -2 / 3], [0, 4 / 3]],
      rotSym: 360,
      chiral: false
    },
    med: {
      id: 'med',
      group: 'med',
      color: '#10b981',
      stroke: '#065f46',
      nameZh: '中绿三角',
      nameEn: 'Medium Emerald △',
      verts: [[-2 / 3, -2 / 3], [4 / 3, -2 / 3], [-2 / 3, 4 / 3]],
      rotSym: 360,
      chiral: false
    },
    small1: {
      id: 'small1',
      group: 'small',
      color: '#3b82f6',
      stroke: '#1e40af',
      nameZh: '小蓝三角',
      nameEn: 'Small Blue △',
      verts: [[-1, -1 / 3], [1, -1 / 3], [0, 2 / 3]],
      rotSym: 360,
      chiral: false
    },
    small2: {
      id: 'small2',
      group: 'small',
      color: '#ec4899',
      stroke: '#9d174d',
      nameZh: '小粉三角',
      nameEn: 'Small Rose △',
      verts: [[-1, -1 / 3], [1, -1 / 3], [0, 2 / 3]],
      rotSym: 360,
      chiral: false
    },
    square: {
      id: 'square',
      group: 'square',
      color: '#eab308',
      stroke: '#854d0e',
      nameZh: '金黄正方形',
      nameEn: 'Gold Square',
      verts: [[0, -1], [1, 0], [0, 1], [-1, 0]],
      rotSym: 90,
      chiral: false
    },
    para: {
      id: 'para',
      group: 'para',
      color: '#8b5cf6',
      stroke: '#5b21b6',
      nameZh: '紫晶平行四边形',
      nameEn: 'Violet Parallelogram',
      verts: [[-1.5, 0.5], [0.5, 0.5], [1.5, -0.5], [-0.5, -0.5]],
      rotSym: 180,
      chiral: true
    }
  };

  const PIECE_ORDER = ['big1', 'big2', 'med', 'square', 'para', 'small1', 'small2'];

  const SILHOUETTES = {
    square: {
      id: 'square',
      nameZh: '桃溪方印（经典正方形）',
      nameEn: 'Blossom Seal (Classic Square)',
      poses: [
        { type: 'big1', x: 2, y: 0.6667, rot: 0, flip: false },
        { type: 'big2', x: 0.6667, y: 2, rot: 270, flip: false },
        { type: 'small1', x: 3.6667, y: 1, rot: 90, flip: false },
        { type: 'square', x: 3, y: 2, rot: 0, flip: false },
        { type: 'small2', x: 2, y: 2.6667, rot: 180, flip: false },
        { type: 'para', x: 1.5, y: 3.5, rot: 0, flip: false },
        { type: 'med', x: 3.3333, y: 3.3333, rot: 180, flip: false }
      ]
    },
    boat: {
      id: 'boat',
      nameZh: '桃林画舫（帆船）',
      nameEn: 'Blossom Sailboat',
      poses: [
        { type: 'big1', x: 3, y: 3.6667, rot: 0, flip: false },
        { type: 'med', x: 1.6667, y: 4.3333, rot: 270, flip: false },
        { type: 'para', x: 5.5, y: 3.5, rot: 0, flip: false },
        { type: 'big2', x: 2.3333, y: 1, rot: 90, flip: false },
        { type: 'small1', x: 3.3333, y: 2, rot: 270, flip: false },
        { type: 'square', x: 4, y: 1, rot: 0, flip: false },
        { type: 'small2', x: 4, y: 2.6667, rot: 180, flip: false }
      ]
    },
    arrow: {
      id: 'arrow',
      nameZh: '星夜松塔（指针箭）',
      nameEn: 'Starry Pine Arrow',
      poses: [
        { type: 'big1', x: -0.9428, y: 1.8856, rot: 315, flip: false },
        { type: 'big2', x: 0.9428, y: 1.8856, rot: 45, flip: false },
        { type: 'square', x: -0.7071, y: 3.5355, rot: 45, flip: false },
        { type: 'para', x: 0.7071, y: 4.2426, rot: 45, flip: true },
        { type: 'small1', x: -0.9428, y: 4.714, rot: 135, flip: false },
        { type: 'med', x: 0, y: 5.1854, rot: 45, flip: false },
        { type: 'small2', x: 0.9428, y: 3.2998, rot: 225, flip: false }
      ]
    },
    cottage: {
      id: 'cottage',
      nameZh: '阿尔勒小屋',
      nameEn: 'Arles Cottage',
      poses: [
        { type: 'big1', x: 0.9428, y: 2.357, rot: 135, flip: false },
        { type: 'big2', x: 1.8856, y: 3.2998, rot: 315, flip: false },
        { type: 'para', x: 0, y: 0.7071, rot: 135, flip: true },
        { type: 'med', x: 1.4142, y: 0.9428, rot: 45, flip: false },
        { type: 'small1', x: 2.357, y: 0.4714, rot: 225, flip: false },
        { type: 'small2', x: 3.2998, y: 0.9428, rot: 45, flip: false },
        { type: 'square', x: 2.1213, y: -0.7071, rot: 45, flip: false }
      ]
    },
    swan: {
      id: 'swan',
      nameZh: '七彩天鹅',
      nameEn: 'Rainbow Crystal Swan',
      poses: [
        { type: 'big1', x: 4.714, y: 4.714, rot: 315, flip: false },
        { type: 'big2', x: 6.5997, y: 3.7712, rot: 135, flip: false },
        { type: 'small1', x: 6.5997, y: 5.1854, rot: 315, flip: false },
        { type: 'square', x: 2.1213, y: 4.9497, rot: 45, flip: false },
        { type: 'med', x: 1.8856, y: 2.8284, rot: 135, flip: false },
        { type: 'para', x: 0.7071, y: 2.8284, rot: 135, flip: false },
        { type: 'small2', x: 0.4714, y: 1.8856, rot: 135, flip: false }
      ]
    },
    fish: {
      id: 'fish',
      nameZh: '棱镜彩鱼',
      nameEn: 'Prism Koi',
      poses: [
        { type: 'big1', x: 4.714, y: 1.8856, rot: 315, flip: false },
        { type: 'big2', x: 4.714, y: 3.7712, rot: 225, flip: false },
        { type: 'square', x: 2.1213, y: 2.1213, rot: 45, flip: false },
        { type: 'med', x: 1.4142, y: 3.2998, rot: 225, flip: false },
        { type: 'small1', x: 2.357, y: 3.7712, rot: 315, flip: false },
        { type: 'para', x: 6.364, y: 2.8284, rot: 135, flip: false },
        { type: 'small2', x: 7.5425, y: 1.8856, rot: 135, flip: false }
      ]
    },
    crown: {
      id: 'crown',
      nameZh: '七彩圣冠',
      nameEn: 'Prism Crown',
      poses: [
        { type: 'big1', x: 0.9428, y: 3.2998, rot: 45, flip: false },
        { type: 'big2', x: 4.714, y: 3.2998, rot: 315, flip: false },
        { type: 'med', x: 2.8284, y: 2.357, rot: 45, flip: false },
        { type: 'small1', x: 0.9428, y: 4.714, rot: 225, flip: false },
        { type: 'square', x: 2.1213, y: 4.9497, rot: 45, flip: false },
        { type: 'small2', x: 3.2998, y: 4.714, rot: 135, flip: false },
        { type: 'para', x: 4.2426, y: 4.9497, rot: 135, flip: true }
      ]
    },
    bird: {
      id: 'bird',
      nameZh: '七彩飞凰',
      nameEn: 'Rainbow Phoenix',
      poses: [
        { type: 'big1', x: 4.714, y: 1.8856, rot: 315, flip: false },
        { type: 'big2', x: 3.7712, y: 3.7712, rot: 135, flip: false },
        { type: 'para', x: 2.1213, y: 4.2426, rot: 135, flip: false },
        { type: 'small1', x: 0.9428, y: 5.1854, rot: 315, flip: false },
        { type: 'square', x: 6.364, y: 2.1213, rot: 45, flip: false },
        { type: 'small2', x: 7.5425, y: 1.8856, rot: 135, flip: false },
        { type: 'med', x: 4.2426, y: 5.1854, rot: 45, flip: false }
      ]
    }
  };

  const TIER_PUZZLES = {
    1: ['square', 'boat'],
    2: ['arrow', 'cottage'],
    3: ['swan', 'fish'],
    4: ['crown', 'bird']
  };

  function normAngle(deg) {
    return ((Math.round(deg) % 360) + 360) % 360;
  }

  function getPieceWorldVerts(type, cx, cy, rotDeg, flip, scale = U) {
    const def = PIECE_DEFS[type];
    const rad = (rotDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return def.verts.map(([px, py]) => {
      const fx = (flip && def.chiral) ? -px : px;
      const sx = fx * scale;
      const sy = py * scale;
      return [
        cx + sx * cos - sy * sin,
        cy + sx * sin + sy * cos
      ];
    });
  }

  function centerSilhouettePoses(poses) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of poses) {
      const pts = getPieceWorldVerts(p.type, p.x * U, p.y * U, p.rot, p.flip, U);
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    const dx = TARGET_CX - midX;
    const dy = TARGET_CY - midY;
    return poses.map((p) => ({
      type: p.type,
      x: p.x * U + dx,
      y: p.y * U + dy,
      rot: normAngle(p.rot),
      flip: Boolean(p.flip)
    }));
  }

  function isPoseAngleCompatible(pieceType, rotA, flipA, targetPose) {
    const def = PIECE_DEFS[pieceType];
    if (def.group !== PIECE_DEFS[targetPose.type].group) return false;
    if (def.chiral && Boolean(flipA) !== Boolean(targetPose.flip)) return false;
    const sym = def.rotSym || 360;
    const diff = normAngle(rotA - targetPose.rot);
    return diff % sym === 0;
  }

  function rasterEvaluate(targetPoses, userPieces) {
    if (typeof document === 'undefined') {
      return { coverage: 0, overlapRatio: 0, outsideRatio: 0, matched: false };
    }
    const scale = 0.5; // half-res offscreen canvas for fast pixel check
    const w = Math.round(VIEW_W * scale);
    const h = Math.round(VIEW_H * scale);

    const drawPolys = (polys, alpha) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g.scale(scale, scale);
      g.fillStyle = `rgba(255,255,255,${alpha})`;
      for (const poly of polys) {
        g.beginPath();
        poly.forEach(([x, y], idx) => (idx === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
        g.closePath();
        g.fill();
      }
      return g.getImageData(0, 0, w, h).data;
    };

    const targetPolys = targetPoses.map((p) => getPieceWorldVerts(p.type, p.x, p.y, p.rot, p.flip, U));
    const userPolys = userPieces.map((p) => getPieceWorldVerts(p.type, p.x, p.y, p.rot, p.flip, U));

    // Draw target opaque, and each user piece with ~0.45 alpha so overlaps stack alpha > 160
    const tData = drawPolys(targetPolys, 1.0);
    const uData = drawPolys(userPolys, 0.45);

    let targetPx = 0;
    let coveredTargetPx = 0;
    let userPx = 0;
    let outsidePx = 0;
    let overlapPx = 0;

    for (let i = 3; i < tData.length; i += 4) {
      const ta = tData[i];
      const ua = uData[i];
      const inTarget = ta > 128;
      const inUser = ua > 50;
      if (inTarget) targetPx++;
      if (inUser) {
        userPx++;
        if (inTarget) coveredTargetPx++;
        else outsidePx++;
        if (ua > 175) overlapPx++;
      }
    }

    const coverage = coveredTargetPx / Math.max(1, targetPx);
    const overlapRatio = overlapPx / Math.max(1, userPx);
    const outsideRatio = outsidePx / Math.max(1, userPx);
    const matched = coverage >= 0.90 && overlapRatio <= 0.08 && outsideRatio <= 0.10;
    return { coverage, overlapRatio, outsideRatio, matched };
  }

  function makeInitialTray(tier, puzzleIdx) {
    const slots = [
      { x: 64, y: 58, rot: 0 },
      { x: 122, y: 112, rot: 90 },
      { x: 62, y: 168, rot: 45 },
      { x: 118, y: 204, rot: 0 },
      { x: 58, y: 238, rot: 45 },
      { x: 120, y: 56, rot: 180 },
      { x: 64, y: 116, rot: 135 }
    ];
    return PIECE_ORDER.map((type, idx) => {
      const s = slots[idx];
      const rot = tier === 1 && puzzleIdx === 0 ? s.rot : normAngle(s.rot + (idx * 45));
      return {
        type,
        x: s.x,
        y: s.y,
        rot,
        flip: false
      };
    });
  }

  function mount(container, ctx) {
    const isEn = ctx.isEn;
    const tier = Math.max(1, Math.min(4, Number(ctx.config.tier) || 1));
    const puzzleIds = TIER_PUZZLES[tier] || TIER_PUZZLES[1];

    let pIdx = 0;
    let targetPoses = [];
    let pieces = [];
    let selectedType = 'big1';
    let hintType = null;
    let coveragePct = 0;
    let roundWon = false;
    let allWon = false;
    let dragState = null;

    let tipZh = '拖动左侧彩色拼板到右侧轮廓内！双击拼板或点下方按钮可旋转 45°，平行四边形可翻转。';
    let tipEn = 'Drag pieces into the target silhouette! Double-click or use buttons below to rotate 45° or flip.';

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function loadPuzzle(idx) {
      pIdx = idx;
      const sil = SILHOUETTES[puzzleIds[pIdx]] || SILHOUETTES.square;
      targetPoses = centerSilhouettePoses(sil.poses);
      pieces = makeInitialTray(tier, pIdx);
      selectedType = 'big1';
      hintType = null;
      roundWon = false;
      coveragePct = 0;
      tipZh = `拼出「${sil.nameZh}」：把 7 块七巧板严丝合缝填入右侧轮廓！`;
      tipEn = `Build "${sil.nameEn}": fit all 7 colorful pieces cleanly inside the silhouette!`;
      render();
    }

    function trySnapAndEvaluate() {
      const active = pieces.find((p) => p.type === selectedType);
      if (active) {
        // Magnetic snap to closest compatible unoccupied target slot
        let bestSlot = null;
        let bestDist = 20;
        for (const tp of targetPoses) {
          if (!isPoseAngleCompatible(active.type, active.rot, active.flip, tp)) continue;
          const occupied = pieces.some((other) => other.type !== active.type && Math.hypot(other.x - tp.x, other.y - tp.y) < 10);
          if (occupied) continue;
          const d = Math.hypot(active.x - tp.x, active.y - tp.y);
          if (d < bestDist) {
            bestDist = d;
            bestSlot = tp;
          }
        }
        if (bestSlot) {
          active.x = bestSlot.x;
          active.y = bestSlot.y;
          active.rot = bestSlot.rot;
          if (PIECE_DEFS[active.type].chiral) active.flip = bestSlot.flip;
          if (hintType === active.type) hintType = null;
        }
      }

      const ev = rasterEvaluate(targetPoses, pieces);
      coveragePct = Math.min(100, Math.round(ev.coverage * 100));

      if (ev.matched && !roundWon) {
        roundWon = true;
        if (pIdx + 1 < puzzleIds.length) {
          tipZh = '🎨 严丝合缝！几何构图太漂亮了！点击「下一幅图形 →」继续！';
          tipEn = '🎨 Perfect fit! Click "Next Silhouette →" to continue!';
        } else {
          allWon = true;
          tipZh = '🎉 巧思妙手！全部彩色七巧板试炼圆满完成！';
          tipEn = '🎉 Masterful geometry! All Color Tangram silhouettes completed!';
          if (!ctx.freePlay) {
            setTimeout(() => {
              ctx.onWin({
                gameId: 'color-tangram',
                tier,
                summaryZh: '完成彩色七巧板几何构图试炼！',
                summaryEn: 'Completed Color Tangram geometry trial!'
              });
            }, 480);
          }
        }
      } else if (ev.overlapRatio > 0.12) {
        tipZh = '提示：有两块拼板叠在一起啦，试着微调位置或旋转 45° 让边缘贴合！';
        tipEn = 'Tip: Two pieces are overlapping—adjust their position or rotate 45°!';
      }
      render();
    }

    function rotateSelected(deltaDeg) {
      if (roundWon) return;
      const p = pieces.find((item) => item.type === selectedType);
      if (!p) return;
      p.rot = normAngle(p.rot + deltaDeg);
      trySnapAndEvaluate();
    }

    function flipSelected() {
      if (roundWon) return;
      const p = pieces.find((item) => item.type === selectedType);
      if (!p) return;
      if (!PIECE_DEFS[p.type].chiral) {
        tipZh = '提示：只有紫色的「平行四边形」需要翻转镜像，三角形和正方形旋转即可！';
        tipEn = 'Tip: Only the Violet Parallelogram is asymmetric and needs flipping; triangles & square only rotate!';
        render();
        return;
      }
      p.flip = !p.flip;
      trySnapAndEvaluate();
    }

    function getSvgPoint(svgEl, clientX, clientY) {
      const rect = svgEl.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * VIEW_W,
        y: ((clientY - rect.top) / rect.height) * VIEW_H
      };
    }

    function renderSvg() {
      const targetPolysHtml = targetPoses.map((tp) => {
        const pts = getPieceWorldVerts(tp.type, tp.x, tp.y, tp.rot, tp.flip, U)
          .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        return `<polygon points="${pts}" fill="${ctx.theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(92,64,34,0.14)'}" stroke="${ctx.theme === 'dark' ? 'rgba(255,255,255,0.34)' : 'rgba(92,64,34,0.34)'}" stroke-width="1.4"/>`;
      }).join('');

      let hintHtml = '';
      if (hintType) {
        const hp = targetPoses.find((tp) => tp.type === hintType);
        if (hp) {
          const pts = getPieceWorldVerts(hp.type, hp.x, hp.y, hp.rot, hp.flip, U)
            .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
          hintHtml = `<polygon points="${pts}" fill="rgba(250,204,21,0.28)" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="5 3"/>`;
        }
      }

      // Render unselected pieces first, selected piece on top
      const ordered = pieces.slice().sort((a, b) => (a.type === selectedType ? 1 : (b.type === selectedType ? -1 : 0)));
      const piecesHtml = ordered.map((p) => {
        const def = PIECE_DEFS[p.type];
        const pts = getPieceWorldVerts(p.type, p.x, p.y, p.rot, p.flip, U)
          .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        const isSel = p.type === selectedType;
        return `<polygon data-tg-piece="${p.type}" points="${pts}" fill="${def.color}" fill-opacity="0.92" stroke="${isSel ? '#fef08a' : def.stroke}" stroke-width="${isSel ? 2.8 : 1.4}" style="cursor:grab;filter:${isSel ? 'drop-shadow(0 0 6px rgba(250,204,21,0.7))' : 'drop-shadow(0 2px 3px rgba(0,0,0,0.28))'};"/>`;
      }).join('');

      return `
        <svg id="mg-tg-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" style="width:100%;max-width:500px;height:auto;display:block;border-radius:12px;background:${ctx.theme === 'dark' ? 'rgba(15,23,42,0.56)' : '#f8efdc'};border:1.5px solid var(--mg-border);touch-action:none;">
          <line x1="176" y1="14" x2="176" y2="${VIEW_H - 14}" stroke="${ctx.theme === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(140,104,54,0.24)'}" stroke-dasharray="4 4"/>
          <text x="88" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="${ctx.theme === 'dark' ? '#cbd5e1' : '#7c6244'}">${isEn ? 'Pieces Tray' : '拼板区'}</text>
          <text x="326" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="${ctx.theme === 'dark' ? '#fde68a' : '#7c4e12'}">${isEn ? 'Target Silhouette' : '目标轮廓区'}</text>
          ${targetPolysHtml}
          ${hintHtml}
          ${piecesHtml}
        </svg>
      `;
    }

    function render() {
      const sil = SILHOUETTES[puzzleIds[pIdx]] || SILHOUETTES.square;
      const selDef = PIECE_DEFS[selectedType];

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🧩 ${isEn ? sil.nameEn : sil.nameZh}</div>
          <div class="mg-badges">
            <span class="mg-badge">${isEn ? 'Selected' : '选中'}: ${isEn ? selDef.nameEn : selDef.nameZh}</span>
            <span class="mg-badge ${roundWon ? 'success' : ''}">${isEn ? 'Fit' : '契合度'} ${coveragePct}%</span>
            <span class="mg-badge">${pIdx + 1}/${puzzleIds.length}</span>
          </div>
        </div>
        <div class="mg-progress-bar"><div class="mg-progress-fill" style="width:${coveragePct}%"></div></div>
        <div class="mg-mentor-tip">💬 ${isEn ? tipEn : tipZh}</div>
        <div class="mg-stage-center">${renderSvg()}</div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn" id="mg-tg-rotl" ${roundWon ? 'disabled' : ''}>↺ -45°</button>
          <button type="button" class="mg-btn" id="mg-tg-rotr" ${roundWon ? 'disabled' : ''}>↻ +45°</button>
          <button type="button" class="mg-btn" id="mg-tg-flip" ${roundWon ? 'disabled' : ''}>⇄ ${isEn ? 'Flip' : '翻转'}</button>
          <button type="button" class="mg-btn" id="mg-tg-hint" ${roundWon ? 'disabled' : ''}>💡 ${isEn ? 'Hint Piece' : '提示一块'}</button>
          <button type="button" class="mg-btn" id="mg-tg-reset">🔄 ${isEn ? 'Reset' : '重置'}</button>
          ${roundWon && pIdx + 1 < puzzleIds.length
            ? `<button type="button" class="mg-btn primary" id="mg-tg-next">${isEn ? 'Next Silhouette →' : '下一幅图形 →'}</button>`
            : ''}
          ${allWon && ctx.freePlay
            ? `<button type="button" class="mg-btn primary" id="mg-tg-replay">${isEn ? 'Play Again' : '再拼一遍'}</button>`
            : ''}
        </div>
      `;

      const svgEl = root.querySelector('#mg-tg-svg');
      if (svgEl) {
        svgEl.querySelectorAll('[data-tg-piece]').forEach((polyEl) => {
          polyEl.addEventListener('pointerdown', (e) => {
            if (roundWon) return;
            e.preventDefault();
            const type = polyEl.dataset.tgPiece;
            selectedType = type;
            const p = pieces.find((item) => item.type === type);
            const pt = getSvgPoint(svgEl, e.clientX, e.clientY);
            dragState = {
              type,
              offsetX: pt.x - p.x,
              offsetY: pt.y - p.y,
              moved: false
            };
            try { svgEl.setPointerCapture(e.pointerId); } catch (_) {}
          });

          polyEl.addEventListener('dblclick', (e) => {
            e.preventDefault();
            if (roundWon) return;
            selectedType = polyEl.dataset.tgPiece;
            rotateSelected(45);
          });
        });

        svgEl.addEventListener('pointermove', (e) => {
          if (!dragState || roundWon) return;
          const p = pieces.find((item) => item.type === dragState.type);
          if (!p) return;
          const pt = getSvgPoint(svgEl, e.clientX, e.clientY);
          const nx = Math.max(24, Math.min(VIEW_W - 24, pt.x - dragState.offsetX));
          const ny = Math.max(24, Math.min(VIEW_H - 24, pt.y - dragState.offsetY));
          if (Math.hypot(nx - p.x, ny - p.y) > 2) dragState.moved = true;
          p.x = nx;
          p.y = ny;

          // Update SVG polygon transform directly for 60fps drag smoothness
          const polyEl = svgEl.querySelector(`[data-tg-piece="${p.type}"]`);
          if (polyEl) {
            const pts = getPieceWorldVerts(p.type, p.x, p.y, p.rot, p.flip, U)
              .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
            polyEl.setAttribute('points', pts);
          }
        });

        const endDrag = (e) => {
          if (!dragState) return;
          try { svgEl.releasePointerCapture(e.pointerId); } catch (_) {}
          dragState = null;
          trySnapAndEvaluate();
        };
        svgEl.addEventListener('pointerup', endDrag);
        svgEl.addEventListener('pointercancel', endDrag);
      }

      root.querySelector('#mg-tg-rotl')?.addEventListener('click', () => rotateSelected(-45));
      root.querySelector('#mg-tg-rotr')?.addEventListener('click', () => rotateSelected(45));
      root.querySelector('#mg-tg-flip')?.addEventListener('click', flipSelected);
      root.querySelector('#mg-tg-reset')?.addEventListener('click', () => loadPuzzle(pIdx));
      root.querySelector('#mg-tg-next')?.addEventListener('click', () => {
        if (pIdx + 1 < puzzleIds.length) loadPuzzle(pIdx + 1);
      });
      root.querySelector('#mg-tg-replay')?.addEventListener('click', () => {
        allWon = false;
        loadPuzzle(0);
      });

      root.querySelector('#mg-tg-hint')?.addEventListener('click', () => {
        // Find a target pose not yet matched by a close piece
        const unplaced = targetPoses.find((tp) => !pieces.some((p) => (
          isPoseAngleCompatible(p.type, p.rot, p.flip, tp) && Math.hypot(p.x - tp.x, p.y - tp.y) < 16
        )));
        if (unplaced) {
          hintType = unplaced.type;
          const compatPiece = pieces.find((p) => PIECE_DEFS[p.type].group === PIECE_DEFS[unplaced.type].group && Math.hypot(p.x - unplaced.x, p.y - unplaced.y) > 16) || pieces.find((p) => p.type === unplaced.type);
          if (compatPiece) selectedType = compatPiece.type;
          const def = PIECE_DEFS[unplaced.type];
          tipZh = `💡 提示：已在轮廓中用虚线标出「${def.nameZh}」的位置（目标角度 ${unplaced.rot}°${def.chiral ? (unplaced.flip ? '，需翻转' : '，无需翻转') : ''}）！`;
          tipEn = `💡 Hint: Highlighted "${def.nameEn}" target slot (angle ${unplaced.rot}°${def.chiral ? (unplaced.flip ? ', flipped' : '') : ''})!`;
          ctx.onHint(tipZh, tipEn);
          render();
        }
      });
    }

    loadPuzzle(0);

    return {
      destroy() {
        dragState = null;
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('color-tangram', {
      title: '彩色七巧板 · 几何构图',
      titleEn: 'Color Tangram · Geometric Art',
      mount,
      _engine: {
        PIECE_DEFS,
        SILHOUETTES,
        TIER_PUZZLES,
        getPieceWorldVerts,
        centerSilhouettePoses
      }
    });
  }
})(window);
