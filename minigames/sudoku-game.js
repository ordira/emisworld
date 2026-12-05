(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const PUZZLE_TIERS = {
    1: {
      size: 4,
      boxR: 2,
      boxC: 2,
      labelZh: '初阶 4×4 数独（2×2 宫）',
      labelEn: 'Beginner 4×4 Sudoku (2×2 Boxes)',
      puzzles: [
        {
          nameZh: '风车四叶阵 · 甲',
          nameEn: 'Windmill Quad · A',
          puzzle: '1400304100040020',
          solution: '1432324123144123'
        },
        {
          nameZh: '风车四叶阵 · 乙',
          nameEn: 'Windmill Quad · B',
          puzzle: '3001040300020300',
          solution: '3241142341322314'
        }
      ]
    },
    2: {
      size: 6,
      boxR: 2,
      boxC: 3,
      labelZh: '进阶 6×6 数独（2×3 宫）',
      labelEn: 'Intermediate 6×6 Sudoku (2×3 Boxes)',
      puzzles: [
        {
          nameZh: '龙纹六合盘 · 甲',
          nameEn: 'Dragon Rune 6×6 · A',
          puzzle: '541000032001463005000360300610026040',
          solution: '541236632451463125215364354612126543'
        },
        {
          nameZh: '龙纹六合盘 · 乙',
          nameEn: 'Dragon Rune 6×6 · B',
          puzzle: '060400040650004006630510421005056000',
          solution: '165423243651514236632514421365356142'
        }
      ]
    },
    3: {
      size: 6,
      boxR: 2,
      boxC: 3,
      labelZh: '高级 6×6 数独（少提示推理）',
      labelEn: 'Advanced 6×6 Sudoku (Sparse Clues)',
      puzzles: [
        {
          nameZh: '百草药格 · 甲',
          nameEn: 'Apothecary Grid · A',
          puzzle: '001000024000000006056301340600000540',
          solution: '531264624135213456456321345612162543'
        },
        {
          nameZh: '百草药格 · 乙',
          nameEn: 'Apothecary Grid · B',
          puzzle: '500403006200060040050000602050000004',
          solution: '521463436215163542254136642351315624'
        }
      ]
    },
    4: {
      size: 9,
      boxR: 3,
      boxC: 3,
      labelZh: '标准 9×9 数独（入门）',
      labelEn: 'Standard 9×9 Sudoku (Intro)',
      puzzles: [
        {
          nameZh: '黄金比例阵 · 甲',
          nameEn: 'Golden Ratio 9×9 · A',
          puzzle: '806095020045030900710028030970280510120500000650970840380042109461050007090817000',
          solution: '836795421245136978719428635974283516128564793653971842387642159461359287592817364'
        },
        {
          nameZh: '黄金比例阵 · 乙',
          nameEn: 'Golden Ratio 9×9 · B',
          puzzle: '004090023000042000200000409016970085000400631508060090803514976140629008059007042',
          solution: '764195823391842567285736419416973285972458631538261794823514976147629358659387142'
        }
      ]
    },
    5: {
      size: 9,
      boxR: 3,
      boxC: 3,
      labelZh: '标准 9×9 数独（进阶）',
      labelEn: 'Standard 9×9 Sudoku (Mastery)',
      puzzles: [
        {
          nameZh: '九霄星宿阵 · 甲',
          nameEn: 'Celestial Chart 9×9 · A',
          puzzle: '403096280002300600001208050200600730130080042570430000300800000005000068000014020',
          solution: '453196287782345691691278354248651739136987542579432816324869175915723468867514923'
        },
        {
          nameZh: '九霄星宿阵 · 乙',
          nameEn: 'Celestial Chart 9×9 · B',
          puzzle: '001080040784900230002070068000007006050000020010320009200008173090060800000130004',
          solution: '961283745784956231532471968329847516458619327617325489246598173193764852875132694'
        }
      ]
    }
  };

  function getCandidates(board, n, boxR, boxC, r, c) {
    if (board[r * n + c] !== 0) return [];
    const used = new Set();
    for (let i = 0; i < n; i++) {
      if (board[r * n + i]) used.add(board[r * n + i]);
      if (board[i * n + c]) used.add(board[i * n + c]);
    }
    const br = Math.floor(r / boxR) * boxR;
    const bc = Math.floor(c / boxC) * boxC;
    for (let dr = 0; dr < boxR; dr++) {
      for (let dc = 0; dc < boxC; dc++) {
        const v = board[(br + dr) * n + (bc + dc)];
        if (v) used.add(v);
      }
    }
    const cands = [];
    for (let v = 1; v <= n; v++) {
      if (!used.has(v)) cands.push(v);
    }
    return cands;
  }

  function findConflicts(board, n, boxR, boxC) {
    const bad = new Set();
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const val = board[r * n + c];
        if (!val) continue;
        // Row & Col
        for (let i = 0; i < n; i++) {
          if (i !== c && board[r * n + i] === val) {
            bad.add(r * n + c);
            bad.add(r * n + i);
          }
          if (i !== r && board[i * n + c] === val) {
            bad.add(r * n + c);
            bad.add(i * n + c);
          }
        }
        // Box
        const br = Math.floor(r / boxR) * boxR;
        const bc = Math.floor(c / boxC) * boxC;
        for (let dr = 0; dr < boxR; dr++) {
          for (let dc = 0; dc < boxC; dc++) {
            const nr = br + dr;
            const nc = bc + dc;
            if ((nr !== r || nc !== c) && board[nr * n + nc] === val) {
              bad.add(r * n + c);
              bad.add(nr * n + nc);
            }
          }
        }
      }
    }
    return bad;
  }

  function isSolved(board, n, boxR, boxC) {
    if (board.some((v) => v === 0)) return false;
    return findConflicts(board, n, boxR, boxC).size === 0;
  }

  function findLogicalHint(board, solution, n, boxR, boxC) {
    let best = null;
    for (let i = 0; i < n * n; i++) {
      if (board[i] !== 0) continue;
      const r = Math.floor(i / n);
      const c = i % n;
      const cands = getCandidates(board, n, boxR, boxC, r, c);
      if (!best || cands.length < best.cands.length) {
        best = { idx: i, r, c, cands, ans: solution[i] };
        if (cands.length === 1) break;
      }
    }
    if (!best) return null;

    const rowLabel = best.r + 1;
    const colLabel = best.c + 1;
    if (best.cands.length === 1) {
      return {
        idx: best.idx,
        zh: `观察第 ${rowLabel} 行、第 ${colLabel} 列这个格子：它所在的行、列与宫内已排除了其他所有数字，只剩唯一候选「${best.cands[0]}」！`,
        en: `Check Row ${rowLabel}, Col ${colLabel}: its row, column, and box already rule out every digit except ${best.cands[0]}!`
      };
    }
    if (best.cands.length > 1) {
      return {
        idx: best.idx,
        zh: `看第 ${rowLabel} 行、第 ${colLabel} 列：结合同行同列同宫，这格只可能是 [${best.cands.join(', ')}] 之一，再核对相邻宫排除一下吧！`,
        en: `Look at Row ${rowLabel}, Col ${colLabel}: only [${best.cands.join(', ')}] can fit here—check neighboring boxes to narrow it down!`
      };
    }
    return {
      idx: best.idx,
      zh: `第 ${rowLabel} 行、第 ${colLabel} 列目前无合法候选数，说明前面某个格填错啦，先检查红色冲突或删改一步试试！`,
      en: `Row ${rowLabel}, Col ${colLabel} has 0 valid candidates—an earlier cell needs correction!`
    };
  }

  function injectSudokuStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-sudoku-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-sudoku-styles';
    s.textContent = `
      .mg-sdk-grid {
        display: grid;
        border: 2.5px solid var(--mg-text);
        border-radius: 6px;
        overflow: hidden;
        background: var(--mg-cell-bg);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
      }
      .mg-sdk-cell {
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        cursor: pointer;
        border-right: 1px solid var(--mg-border);
        border-bottom: 1px solid var(--mg-border);
        background: var(--mg-cell-bg);
        color: var(--mg-accent);
        font-weight: 800;
        transition: background 0.12s ease;
      }
      .mg-theme-dark .mg-sdk-cell { color: #38bdf8; }
      .mg-sdk-cell.given {
        background: var(--mg-cell-given);
        color: var(--mg-text);
        font-weight: 900;
      }
      .mg-sdk-cell.peer { background: var(--mg-cell-peer); }
      .mg-sdk-cell.match { background: var(--mg-cell-match); }
      .mg-sdk-cell.selected {
        background: var(--mg-cell-sel) !important;
        box-shadow: inset 0 0 0 2px #d97706;
      }
      .mg-sdk-cell.conflict {
        background: var(--mg-cell-err) !important;
        color: #dc2626 !important;
      }
      .mg-theme-dark .mg-sdk-cell.conflict { color: #fca5a5 !important; }
      .mg-sdk-notes {
        display: grid;
        width: 90%;
        height: 90%;
        font-size: 9px;
        line-height: 1;
        font-weight: 700;
        color: var(--mg-muted);
        place-items: center;
      }
      .mg-sdk-pad {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        justify-content: center;
        margin-top: 10px;
      }
      .mg-sdk-num {
        min-width: 34px;
        height: 34px;
        padding: 0 8px;
        border-radius: 8px;
        border: 1px solid var(--mg-btn-border);
        background: var(--mg-surface);
        color: var(--mg-text);
        font-size: 15px;
        font-weight: 800;
        cursor: pointer;
      }
      .mg-sdk-num:hover {
        background: var(--mg-btn-hover);
        transform: translateY(-1px);
      }
    `;
    document.head.appendChild(s);
  }

  function mount(container, ctx) {
    injectSudokuStyles();
    const isEn = ctx.isEn;
    const tier = Math.max(1, Math.min(5, Number(ctx.config.tier) || 1));
    const tierSpec = PUZZLE_TIERS[tier] || PUZZLE_TIERS[1];
    const { size: n, boxR, boxC, puzzles } = tierSpec;

    let puzIdx = 0;
    let givenMask = [];
    let board = [];
    let solution = [];
    let notes = [];
    let selectedIdx = -1;
    let noteMode = false;
    let won = false;
    let tipZh = `每行、每列、每个 ${boxR}×${boxC} 宫格内，数字 1–${n} 各出现且仅出现一次！`;
    let tipEn = `Fill every row, column, and ${boxR}×${boxC} box with digits 1–${n} without repeats!`;

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function loadPuzzle(idx) {
      puzIdx = ((idx % puzzles.length) + puzzles.length) % puzzles.length;
      const pObj = puzzles[puzIdx];
      board = pObj.puzzle.split('').map(Number);
      solution = pObj.solution.split('').map(Number);
      givenMask = board.map((v) => v !== 0);
      notes = Array.from({ length: n * n }, () => new Set());
      selectedIdx = board.findIndex((v) => v === 0);
      won = false;
      tipZh = `已载入「${pObj.nameZh}」：每行、每列、每个 ${boxR}×${boxC} 宫格数字 1–${n} 不重复！`;
      tipEn = `Loaded "${pObj.nameEn}": place 1–${n} once per row, column, and ${boxR}×${boxC} box!`;
      render();
    }

    function setCellValue(val) {
      if (won || selectedIdx < 0 || givenMask[selectedIdx]) return;
      if (noteMode && val !== 0) {
        if (board[selectedIdx] !== 0) return;
        if (notes[selectedIdx].has(val)) notes[selectedIdx].delete(val);
        else notes[selectedIdx].add(val);
        render();
        return;
      }

      board[selectedIdx] = val;
      if (val !== 0) notes[selectedIdx].clear();

      const conflicts = findConflicts(board, n, boxR, boxC);
      if (conflicts.has(selectedIdx)) {
        tipZh = `⚠️ 数字 ${val} 与同行、同列或同宫已有数字冲突啦，再核对一下！`;
        tipEn = `⚠️ ${val} conflicts with another cell in the same row, column, or box!`;
      } else if (isSolved(board, n, boxR, boxC)) {
        won = true;
        tipZh = '🎉 完美推理！每一行、每一列、每一宫都严丝合缝，数独破解成功！';
        tipEn = '🎉 Flawless logic! Every row, column, and box is complete!';
        render();
        if (!ctx.freePlay) {
          setTimeout(() => {
            ctx.onWin({
              gameId: 'sudoku',
              tier,
              summaryZh: `完成 ${n}×${n} 数独逻辑试炼！`,
              summaryEn: `Solved ${n}×${n} Sudoku logic trial!`
            });
          }, 420);
        }
        return;
      }
      render();
    }

    function onKeyDown(e) {
      if (won) return;
      if (/^[1-9]$/.test(e.key)) {
        const num = Number(e.key);
        if (num >= 1 && num <= n) {
          e.preventDefault();
          e.stopPropagation();
          setCellValue(num);
        }
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        e.stopPropagation();
        setCellValue(0);
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        const cur = selectedIdx >= 0 ? selectedIdx : 0;
        let r = Math.floor(cur / n);
        let c = cur % n;
        if (e.key === 'ArrowUp') r = (r - 1 + n) % n;
        if (e.key === 'ArrowDown') r = (r + 1) % n;
        if (e.key === 'ArrowLeft') c = (c - 1 + n) % n;
        if (e.key === 'ArrowRight') c = (c + 1) % n;
        selectedIdx = r * n + c;
        render();
      }
    }

    global.addEventListener('keydown', onKeyDown, true);

    function render() {
      const pObj = puzzles[puzIdx];
      const conflicts = findConflicts(board, n, boxR, boxC);
      const filledCount = board.filter((v) => v !== 0).length;
      const pct = Math.round((filledCount / (n * n)) * 100);
      const selR = selectedIdx >= 0 ? Math.floor(selectedIdx / n) : -1;
      const selC = selectedIdx >= 0 ? selectedIdx % n : -1;
      const selVal = selectedIdx >= 0 ? board[selectedIdx] : 0;
      const selBoxR = selR >= 0 ? Math.floor(selR / boxR) : -1;
      const selBoxC = selC >= 0 ? Math.floor(selC / boxC) : -1;

      const cellPx = n === 4 ? 54 : (n === 6 ? 44 : 33);
      const fontPx = n === 4 ? 22 : (n === 6 ? 19 : 16);
      const gridPx = cellPx * n;

      let cellsHtml = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const i = r * n + c;
          const val = board[i];
          const isGiven = givenMask[i];
          const isSel = i === selectedIdx;
          const isPeer = !isSel && selR >= 0 && (
            r === selR || c === selC || (Math.floor(r / boxR) === selBoxR && Math.floor(c / boxC) === selBoxC)
          );
          const isMatch = !isSel && selVal > 0 && val === selVal;
          const isBad = conflicts.has(i);

          const classes = [
            'mg-sdk-cell',
            isGiven ? 'given' : '',
            isPeer ? 'peer' : '',
            isMatch ? 'match' : '',
            isSel ? 'selected' : '',
            isBad ? 'conflict' : ''
          ].filter(Boolean).join(' ');

          const rightThick = (c + 1) % boxC === 0 && c + 1 < n ? 'border-right:2.5px solid var(--mg-text);' : '';
          const bottomThick = (r + 1) % boxR === 0 && r + 1 < n ? 'border-bottom:2.5px solid var(--mg-text);' : '';
          const noRight = c + 1 === n ? 'border-right:none;' : '';
          const noBottom = r + 1 === n ? 'border-bottom:none;' : '';

          let inner = val !== 0 ? String(val) : '';
          if (val === 0 && notes[i].size > 0) {
            const cols = n === 4 ? 2 : 3;
            const spans = Array.from({ length: n }, (_, k) => {
              const d = k + 1;
              return `<span>${notes[i].has(d) ? d : ''}</span>`;
            }).join('');
            inner = `<div class="mg-sdk-notes" style="grid-template-columns:repeat(${cols},1fr);">${spans}</div>`;
          }

          cellsHtml += `<div class="${classes}" data-sdk-idx="${i}" style="width:${cellPx}px;height:${cellPx}px;font-size:${fontPx}px;${rightThick}${bottomThick}${noRight}${noBottom}">${inner}</div>`;
        }
      }

      const numBtns = Array.from({ length: n }, (_, k) => {
        const d = k + 1;
        return `<button type="button" class="mg-sdk-num" data-sdk-num="${d}">${d}</button>`;
      }).join('');

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🔢 ${isEn ? tierSpec.labelEn : tierSpec.labelZh}</div>
          <div class="mg-badges">
            <span class="mg-badge">${isEn ? pObj.nameEn : pObj.nameZh}</span>
            <span class="mg-badge">${filledCount}/${n * n}</span>
          </div>
        </div>
        <div class="mg-progress-bar"><div class="mg-progress-fill" style="width:${pct}%"></div></div>
        <div class="mg-mentor-tip">💬 ${isEn ? tipEn : tipZh}</div>
        <div class="mg-stage-center">
          <div class="mg-sdk-grid" style="grid-template-columns:repeat(${n},${cellPx}px);width:${gridPx + 5}px;">
            ${cellsHtml}
          </div>
          <div class="mg-sdk-pad">
            ${numBtns}
            <button type="button" class="mg-sdk-num" data-sdk-num="0" title="${isEn ? 'Erase' : '清除'}">⌫</button>
          </div>
        </div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn ${noteMode ? 'active' : ''}" id="mg-sdk-notes">✏️ ${isEn ? 'Notes' : '草稿标记'}</button>
          <button type="button" class="mg-btn" id="mg-sdk-hint" ${won ? 'disabled' : ''}>💡 ${isEn ? 'Logic Hint' : '逻辑提示'}</button>
          <button type="button" class="mg-btn" id="mg-sdk-switch">🔀 ${isEn ? 'Switch Board' : '换一盘'}</button>
          <button type="button" class="mg-btn" id="mg-sdk-reset">🔄 ${isEn ? 'Reset' : '重置'}</button>
        </div>
      `;

      root.querySelectorAll('[data-sdk-idx]').forEach((cell) => {
        cell.addEventListener('click', () => {
          selectedIdx = Number(cell.dataset.sdkIdx);
          render();
        });
      });

      root.querySelectorAll('[data-sdk-num]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setCellValue(Number(btn.dataset.sdkNum));
        });
      });

      root.querySelector('#mg-sdk-notes')?.addEventListener('click', () => {
        noteMode = !noteMode;
        render();
      });

      root.querySelector('#mg-sdk-hint')?.addEventListener('click', () => {
        const h = findLogicalHint(board, solution, n, boxR, boxC);
        if (h) {
          selectedIdx = h.idx;
          tipZh = `💡 ${h.zh}`;
          tipEn = `💡 ${h.en}`;
          ctx.onHint(h.zh, h.en);
          render();
        }
      });

      root.querySelector('#mg-sdk-switch')?.addEventListener('click', () => {
        loadPuzzle(puzIdx + 1);
      });

      root.querySelector('#mg-sdk-reset')?.addEventListener('click', () => {
        loadPuzzle(puzIdx);
      });
    }

    loadPuzzle(0);

    return {
      destroy() {
        global.removeEventListener('keydown', onKeyDown, true);
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('sudoku', {
      title: '渐进数独 · 逻辑推理',
      titleEn: 'Progressive Sudoku · Logic Grid',
      mount,
      _engine: {
        PUZZLE_TIERS,
        getCandidates,
        findConflicts,
        isSolved,
        findLogicalHint
      }
    });
  }
})(window);
