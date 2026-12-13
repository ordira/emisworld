(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  function createEmptyBoard(n) {
    return Array.from({ length: n }, () => Array(n).fill(0));
  }

  function cloneBoard(board) {
    return board.map((row) => row.slice());
  }

  function boardKey(board) {
    return board.map((row) => row.join('')).join('/');
  }

  function inBounds(n, r, c) {
    return r >= 0 && r < n && c >= 0 && c < n;
  }

  function getGroup(board, startR, startC) {
    const n = board.length;
    const color = board[startR][startC];
    if (!color) return { color: 0, stones: [], liberties: new Set() };
    const visited = new Set([`${startR},${startC}`]);
    const queue = [[startR, startC]];
    const stones = [];
    const liberties = new Set();

    while (queue.length > 0) {
      const [r, c] = queue.shift();
      stones.push([r, c]);
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(n, nr, nc)) continue;
        const val = board[nr][nc];
        const key = `${nr},${nc}`;
        if (val === 0) {
          liberties.add(key);
        } else if (val === color && !visited.has(key)) {
          visited.add(key);
          queue.push([nr, nc]);
        }
      }
    }
    return { color, stones, liberties };
  }

  function applyMove(board, r, c, color, koKey) {
    const n = board.length;
    if (!inBounds(n, r, c)) return { ok: false, reason: 'oob' };
    if (board[r][c] !== 0) return { ok: false, reason: 'occupied' };

    const next = cloneBoard(board);
    next[r][c] = color;
    const enemy = color === 1 ? 2 : 1;
    const captured = [];
    const seenCaptured = new Set();

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(n, nr, nc) || next[nr][nc] !== enemy) continue;
      const g = getGroup(next, nr, nc);
      if (g.liberties.size === 0) {
        for (const [sr, sc] of g.stones) {
          const sk = `${sr},${sc}`;
          if (!seenCaptured.has(sk)) {
            seenCaptured.add(sk);
            captured.push([sr, sc]);
            next[sr][sc] = 0;
          }
        }
      }
    }

    const ownGroup = getGroup(next, r, c);
    if (ownGroup.liberties.size === 0) {
      return { ok: false, reason: 'suicide' };
    }

    const nextBoardKey = boardKey(next);
    if (koKey && nextBoardKey === koKey) {
      return { ok: false, reason: 'ko' };
    }

    let nextKoKey = null;
    if (captured.length === 1 && ownGroup.stones.length === 1 && ownGroup.liberties.size === 1) {
      // Only a snapback/ko where immediately recapturing the single stone would restore prior board
      nextKoKey = boardKey(board);
    }

    return {
      ok: true,
      board: next,
      captured,
      koKey: nextKoKey
    };
  }

  function getAllLegalMoves(board, color, koKey) {
    const n = board.length;
    const moves = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (board[r][c] !== 0) continue;
        const res = applyMove(board, r, c, color, koKey);
        if (res.ok) moves.push({ r, c, res });
      }
    }
    return moves;
  }

  function collectAllGroups(board) {
    const n = board.length;
    const seen = new Set();
    const groups = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const k = `${r},${c}`;
        if (board[r][c] === 0 || seen.has(k)) continue;
        const g = getGroup(board, r, c);
        for (const [sr, sc] of g.stones) seen.add(`${sr},${sc}`);
        groups.push(g);
      }
    }
    return groups;
  }

  function chooseAiMove(board, aiColor, koKey, strength) {
    const playerColor = aiColor === 1 ? 2 : 1;
    const legal = getAllLegalMoves(board, aiColor, koKey);
    if (!legal.length) return null;

    const n = board.length;
    const center = (n - 1) / 2;
    const existingGroups = collectAllGroups(board);

    // Map player stones in atari (1 liberty) and AI stones in atari (1 liberty)
    const aiAtariSpots = new Set();
    for (const g of existingGroups) {
      if (g.color === aiColor && g.liberties.size === 1) {
        g.liberties.forEach((lk) => aiAtariSpots.add(lk));
      }
    }

    let bestScore = -Infinity;
    let bestCandidates = [];

    for (const m of legal) {
      let score = 0;
      const { r, c, res } = m;
      const key = `${r},${c}`;

      // 1. Immediate capture is huge
      if (res.captured.length > 0) {
        score += 120 * res.captured.length;
      }

      // 2. Save own group from atari
      if (aiAtariSpots.has(key)) {
        const savedGroup = getGroup(res.board, r, c);
        if (savedGroup.liberties.size >= 2) {
          score += 85 + savedGroup.stones.length * 8;
        } else {
          score -= 10; // still in atari
        }
      }

      // 3. Avoid self-atari unless capturing
      const myNewGroup = getGroup(res.board, r, c);
      if (myNewGroup.liberties.size === 1 && res.captured.length === 0) {
        score -= (strength >= 2 ? 70 : 25);
      } else if (myNewGroup.liberties.size >= 3) {
        score += 8;
      }

      // 3b. On Master strength (>= 4), penalize moves that allow immediate enemy counter-capture
      if (strength >= 4) {
        const enemyReplies = getAllLegalMoves(res.board, playerColor, res.koKey);
        let maxEnemyCap = 0;
        for (const em of enemyReplies) {
          if (em.res.captured.length > maxEnemyCap) maxEnemyCap = em.res.captured.length;
        }
        if (maxEnemyCap > 0) score -= 95 * maxEnemyCap;
      }

      // 4. Put player group into atari or reduce liberties
      const postGroups = collectAllGroups(res.board);
      for (const g of postGroups) {
        if (g.color === playerColor) {
          if (g.liberties.size === 1) score += (strength >= 2 ? 48 : 26) + g.stones.length * 4;
          else if (g.liberties.size === 2) score += (strength >= 2 ? 16 : 8);
        }
      }

      // 5. Connect to friendly stones or approach enemy
      let nearFriendly = 0;
      let nearEnemy = 0;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(n, nr, nc)) continue;
        if (board[nr][nc] === aiColor) nearFriendly++;
        else if (board[nr][nc] === playerColor) nearEnemy++;
      }
      score += nearEnemy * (strength >= 2 ? 9 : 4);
      score += nearFriendly * 4;

      // 6. Prefer center / star points over edge on empty areas
      const distCenter = Math.abs(r - center) + Math.abs(c - center);
      score += Math.max(0, (n - distCenter)) * 1.6;
      if (r === 0 || r === n - 1 || c === 0 || c === n - 1) score -= 5;

      // Slight randomness for beginner-friendly variety on lower tiers
      const jitter = strength <= 1 ? Math.random() * 14 : (strength === 2 ? Math.random() * 5 : Math.random() * 1.5);
      score += jitter;

      if (score > bestScore + 0.001) {
        bestScore = score;
        bestCandidates = [m];
      } else if (Math.abs(score - bestScore) <= 0.001) {
        bestCandidates.push(m);
      }
    }

    return bestCandidates[Math.floor(Math.random() * bestCandidates.length)] || legal[0];
  }

  function suggestPlayerHint(board, playerColor, koKey) {
    const enemyColor = playerColor === 1 ? 2 : 1;
    const legal = getAllLegalMoves(board, playerColor, koKey);
    if (!legal.length) return null;

    // Priority 1: Capture enemy immediately
    let captureMove = null;
    for (const m of legal) {
      if (m.res.captured.length > 0 && (!captureMove || m.res.captured.length > captureMove.res.captured.length)) {
        captureMove = m;
      }
    }
    if (captureMove) {
      return {
        r: captureMove.r,
        c: captureMove.c,
        zh: `看准这个交点！落子后白棋气尽，可直接提掉 ${captureMove.res.captured.length} 颗白子！`,
        en: `Spot this intersection! Playing here removes White's last liberty and captures ${captureMove.res.captured.length} stone(s)!`
      };
    }

    // Priority 2: Save own stone in atari
    const groups = collectAllGroups(board);
    for (const g of groups) {
      if (g.color === playerColor && g.liberties.size === 1) {
        const [lk] = Array.from(g.liberties);
        const [lr, lc] = lk.split(',').map(Number);
        const found = legal.find((m) => m.r === lr && m.c === lc);
        if (found && getGroup(found.res.board, lr, lc).liberties.size >= 2) {
          return {
            r: lr,
            c: lc,
            zh: '注意！你的黑棋只剩 1 口气啦，快长出这里把气补到 2 口以上！',
            en: 'Careful! Your Black group has only 1 liberty left—extend here to escape atari!'
          };
        }
      }
    }

    // Priority 3: Put enemy into atari
    for (const m of legal) {
      const post = collectAllGroups(m.res.board);
      const putAtari = post.some((g) => g.color === enemyColor && g.liberties.size === 1);
      if (putAtari && getGroup(m.res.board, m.r, m.c).liberties.size >= 2) {
        return {
          r: m.r,
          c: m.c,
          zh: '试着落在这里“打吃”对方，让白子只剩最后一口气！',
          en: 'Try playing here to put White in Atari (down to 1 liberty)!'
        };
      }
    }

    const best = chooseAiMove(board, playerColor, koKey, 3);
    if (!best) return null;
    return {
      r: best.r,
      c: best.c,
      zh: '可以先占领中央要点或紧住白棋外气，保持自己棋子至少 2 口气以上。',
      en: 'Claim a strong central point or reduce White’s liberties while keeping 2+ liberties for yourself.'
    };
  }

  function makeBoardFromCoords(n, blackCoords, whiteCoords) {
    const b = createEmptyBoard(n);
    for (const [r, c] of blackCoords) b[r][c] = 1;
    for (const [r, c] of whiteCoords) b[r][c] = 2;
    return b;
  }

  function buildRoundsForTier(tier) {
    if (tier <= 1) {
      return [
        {
          kind: 'puzzle',
          size: 5,
          targetCaptures: 1,
          showLibertiesDefault: true,
          titleZh: '第 1 关 · 认识“气”与提子',
          titleEn: 'Round 1 · Liberties & Capture',
          tipZh: '棋子上下左右相连的空点叫“气”。图中白子已被围住三面、只剩 1 口气，请点击白子最后一口气将它提掉！',
          tipEn: 'Empty adjacent points are a stone’s "liberties". This White stone has 1 liberty left—click it to capture!',
          board: makeBoardFromCoords(5, [[1, 2], [2, 1], [3, 2]], [[2, 2]]),
          winNoteZh: '漂亮！堵住最后一口气就能把对方棋子提下棋盘！',
          winNoteEn: 'Clean capture! Removing the final liberty lifts the stone off the board!'
        },
        {
          kind: 'puzzle',
          size: 5,
          targetCaptures: 2,
          showLibertiesDefault: true,
          titleZh: '第 2 关 · 抱吃连子',
          titleEn: 'Round 2 · Capturing Connected Stones',
          tipZh: '连成一片的棋子共用“气”。这两颗白子共用最后 1 口气，找出那个交点，一举提掉两颗白子！',
          tipEn: 'Connected stones share liberties. These two White stones share 1 final liberty—find it to capture both!',
          board: makeBoardFromCoords(
            5,
            [[1, 1], [1, 2], [2, 0], [3, 1], [3, 2]],
            [[2, 1], [2, 2]]
          ),
          winNoteZh: '太棒了！连在一起的棋子同生共死，气尽便一并被提！',
          winNoteEn: 'Great! Connected stones live or get captured together!'
        },
        {
          kind: 'match',
          size: 5,
          targetCaptures: 1,
          aiStrength: 1,
          showLibertiesDefault: true,
          titleZh: '第 3 关 · 5×5 吃子棋实战（先提 1 子胜）',
          titleEn: 'Round 3 · 5×5 Capture Go (First Capture Wins)',
          tipZh: '正式手谈开始！你执黑先行，和导师对弈 5×5 吃子棋：谁先提掉对方至少 1 颗子就获胜！',
          tipEn: 'Your move as Black! In 5×5 Capture Go, the first player to capture at least 1 enemy stone wins!',
          board: createEmptyBoard(5)
        }
      ];
    }

    if (tier === 2) {
      return [
        {
          kind: 'puzzle',
          size: 7,
          targetCaptures: 2,
          showLibertiesDefault: true,
          titleZh: '第 1 关 · 7×7 边线吃子（门吃）',
          titleEn: 'Round 1 · 7×7 Edge Capture',
          tipZh: '在棋盘边角处，白子只剩下 1 口气逃路。找准唯一逃生路口封锁它，提掉这两颗龙鳞白子！',
          tipEn: 'Near the edge, two White stones have just one escape point left. Seal that intersection to capture them!',
          board: makeBoardFromCoords(
            7,
            [[0, 2], [1, 2], [1, 3], [1, 4], [2, 3]],
            [[0, 3], [0, 4]]
          ),
          winNoteZh: '好手！棋盘边线天然少一口气，往往是初阶围棋吃子的好时机！',
          winNoteEn: 'Sharp move! Edges have fewer liberties, making edge captures much easier!'
        },
        {
          kind: 'match',
          size: 7,
          targetCaptures: 2,
          aiStrength: 2,
          showLibertiesDefault: false,
          titleZh: '第 2 关 · 7×7 吃子棋实战（先提 2 子胜）',
          titleEn: 'Round 2 · 7×7 Capture Go (First to 2 Captures)',
          tipZh: '你执黑先行，率先累计提掉 2 颗白子即可通关！注意保护自己气少的黑子。',
          tipEn: 'Play Black on the 7×7 board. Capture 2 White stones before White captures 2 of yours!',
          board: makeBoardFromCoords(7, [[2, 2], [4, 4]], [[2, 4], [4, 2]])
        }
      ];
    }

    const target = tier === 3 ? 3 : (tier === 4 ? 4 : 5);
    const strength = tier >= 5 ? 4 : (tier >= 4 ? 3 : 2);
    const tierTitleZh = tier >= 5 ? `大师 9×9 吃子棋（先提 ${target} 子胜）` : `9×9 吃子棋对弈（先提 ${target} 子胜）`;
    const tierTitleEn = tier >= 5 ? `Master 9×9 Capture Go (First to ${target})` : `9×9 Capture Go Match (First to ${target} Captures)`;
    return [
      {
        kind: 'match',
        size: 9,
        targetCaptures: target,
        aiStrength: strength,
        showLibertiesDefault: false,
        titleZh: tierTitleZh,
        titleEn: tierTitleEn,
        tipZh: `你执黑先行！在 9×9 棋盘上先提掉对方 ${target} 颗棋子即胜。记得利用星位连接、避免单子落入虎口！`,
        tipEn: `You play Black! First to capture ${target} enemy stones on the 9×9 board wins. Stay connected and avoid self-atari!`,
        board: makeBoardFromCoords(9, [[2, 2], [6, 6]], [[2, 6], [6, 2]])
      }
    ];
  }

  function getStarPoints(n) {
    if (n === 5) return [[2, 2]];
    if (n === 7) return [[2, 2], [2, 4], [3, 3], [4, 2], [4, 4]];
    if (n === 9) return [[2, 2], [2, 6], [4, 4], [6, 2], [6, 6]];
    return [];
  }

  function mount(container, ctx) {
    const isEn = ctx.isEn;
    const tier = Math.max(1, Math.min(5, Number(ctx.config.tier) || 1));
    const rounds = buildRoundsForTier(tier);

    let roundIdx = 0;
    let board = cloneBoard(rounds[0].board);
    let koKey = null;
    let playerCaptures = 0;
    let aiCaptures = 0;
    let lastMove = null;
    let hintCoord = null;
    let showLiberties = Boolean(rounds[0].showLibertiesDefault);
    let history = [];
    let aiTimer = null;
    let busy = false;
    let roundFinished = false;
    let matchWonAll = false;
    let tipZh = rounds[0].tipZh;
    let tipEn = rounds[0].tipEn;

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function clearAiTimer() {
      if (aiTimer) {
        clearTimeout(aiTimer);
        aiTimer = null;
      }
    }

    function loadRound(idx) {
      clearAiTimer();
      roundIdx = idx;
      const rd = rounds[idx];
      board = cloneBoard(rd.board);
      koKey = null;
      playerCaptures = 0;
      aiCaptures = 0;
      lastMove = null;
      hintCoord = null;
      showLiberties = Boolean(rd.showLibertiesDefault);
      history = [];
      busy = false;
      roundFinished = false;
      tipZh = rd.tipZh;
      tipEn = rd.tipEn;
      render();
    }

    function finishTrialSuccess() {
      matchWonAll = true;
      render();
      if (!ctx.freePlay) {
        setTimeout(() => {
          ctx.onWin({
            gameId: 'go-beginner',
            tier,
            summaryZh: `圆满完成初阶围棋（Tier ${tier}）实战试炼！`,
            summaryEn: `Completed Beginner Go (Tier ${tier}) practical trial!`
          });
        }, 450);
      }
    }

    function handleRoundVictory() {
      roundFinished = true;
      const rd = rounds[roundIdx];
      if (rd.winNoteZh) {
        tipZh = rd.winNoteZh;
        tipEn = rd.winNoteEn;
      } else {
        tipZh = `太精彩了！你成功提掉 ${playerCaptures} 颗白子，赢得本局胜利！`;
        tipEn = `Brilliant! You captured ${playerCaptures} White stone(s) and won the match!`;
      }
      if (roundIdx + 1 < rounds.length) {
        render();
      } else {
        finishTrialSuccess();
      }
    }

    function handlePlayerClick(r, c) {
      if (busy || roundFinished || matchWonAll) return;
      const rd = rounds[roundIdx];
      const res = applyMove(board, r, c, 1, koKey);

      if (!res.ok) {
        if (res.reason === 'occupied') return;
        if (res.reason === 'suicide') {
          tipZh = '⚠️ 这是“禁入点”（自杀手）：落子后黑棋没有气，也不能提掉白子。换一个有气或能吃子的交点吧！';
          tipEn = '⚠️ Suicide move! Black would have zero liberties without capturing anything. Pick another point!';
        } else if (res.reason === 'ko') {
          tipZh = '⚠️ 触发“打劫”规则：不能立刻回提同一颗单子，先走一步其他地方再回来吧！';
          tipEn = '⚠️ Ko rule! You cannot immediately recapture the single stone—play elsewhere first!';
        }
        render();
        return;
      }

      history.push({
        board: cloneBoard(board),
        koKey,
        playerCaptures,
        aiCaptures,
        lastMove
      });
      hintCoord = null;
      board = res.board;
      koKey = res.koKey;
      lastMove = { r, c, color: 1 };
      playerCaptures += res.captured.length;

      if (rd.kind === 'puzzle') {
        if (playerCaptures >= rd.targetCaptures) {
          handleRoundVictory();
          return;
        }
        // In puzzle mode, if player didn't capture the target yet, gently explain and undo or nudge
        tipZh = '这步还没提掉白子哦——再观察一下白子最后那 1 口气在哪里？（点“悔棋”或“导师提示”试试）';
        tipEn = 'That move didn’t capture the target yet—check where White’s last liberty is! (Try Undo or Hint)';
        render();
        return;
      }

      // Match mode
      if (playerCaptures >= rd.targetCaptures) {
        handleRoundVictory();
        return;
      }

      if (res.captured.length > 0) {
        tipZh = `👏 好棋！提掉 ${res.captured.length} 颗白子（黑已提 ${playerCaptures}/${rd.targetCaptures}）。轮到导师落白子…`;
        tipEn = `👏 Nice capture of ${res.captured.length} stone(s)! (${playerCaptures}/${rd.targetCaptures}). Mentor’s turn…`;
      } else {
        tipZh = '⏳ 导师正在思考白子落点…';
        tipEn = '⏳ Mentor is thinking of White’s reply…';
      }
      busy = true;
      render();

      aiTimer = setTimeout(() => {
        busy = false;
        const aiMove = chooseAiMove(board, 2, koKey, rd.aiStrength || 1);
        if (!aiMove) {
          tipZh = '白棋已无合适落点，你掌握了全局主动权！判黑棋胜！';
          tipEn = 'White has no good moves left—Black wins!';
          handleRoundVictory();
          return;
        }
        board = aiMove.res.board;
        koKey = aiMove.res.koKey;
        lastMove = { r: aiMove.r, c: aiMove.c, color: 2 };
        aiCaptures += aiMove.res.captured.length;

        if (aiCaptures >= rd.targetCaptures) {
          roundFinished = true;
          tipZh = `白棋先提满 ${aiCaptures} 颗黑子了！复盘看看刚才哪处被“叫吃”了，点下方“重开本局”再战一盘！`;
          tipEn = `White reached ${aiCaptures} captures first! Spot where Black ran short on liberties and click Rematch!`;
          render();
          return;
        }

        // Check if any player group is now in atari to give educational live coaching!
        const postGroups = collectAllGroups(board);
        const blackInAtari = postGroups.some((g) => g.color === 1 && g.liberties.size === 1);
        const whiteInAtari = postGroups.some((g) => g.color === 2 && g.liberties.size === 1);

        if (aiMove.res.captured.length > 0) {
          tipZh = `白棋提掉了你 ${aiMove.res.captured.length} 颗子！注意紧盯剩 1 口气的黑棋哦。`;
          tipEn = `White captured ${aiMove.res.captured.length} of your stones! Watch your 1-liberty groups.`;
        } else if (blackInAtari) {
          tipZh = '⚠️ 导师在“叫吃”你啦！有黑棋只剩 1 口气，快去长气或反吃白子！';
          tipEn = '⚠️ Atari! One of your Black groups has only 1 liberty left—save it or counter-capture!';
        } else if (whiteInAtari) {
          tipZh = '👀 发现机会！场上有白棋只剩 1 口气了，能一口提掉吗？';
          tipEn = '👀 Opportunity! A White group has only 1 liberty—can you capture it now?';
        } else {
          tipZh = '轮到你执黑落子。保持连接、寻找白子弱点！';
          tipEn = 'Your turn (Black). Stay connected and look for weak White stones!';
        }
        render();
      }, 360);
    }

    function renderBoardSvg(rd) {
      const n = rd.size;
      const cell = n === 5 ? 54 : (n === 7 ? 42 : 34);
      const pad = 26;
      const sizePx = pad * 2 + cell * (n - 1);
      const stars = getStarPoints(n);
      const groups = showLiberties ? collectAllGroups(board) : [];

      const coordToPx = (idx) => pad + idx * cell;
      const uid = `mg_go_${Math.random().toString(36).slice(2, 7)}`;

      let svg = `<svg viewBox="0 0 ${sizePx} ${sizePx}" style="width:min(300px, 74vw);height:auto;display:block;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.28);touch-action:manipulation;">`;
      svg += `
        <defs>
          <linearGradient id="${uid}_wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#eab96f"/>
            <stop offset="100%" stop-color="#d29a48"/>
          </linearGradient>
          <radialGradient id="${uid}_black" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#52525b"/>
            <stop offset="45%" stop-color="#18181b"/>
            <stop offset="100%" stop-color="#09090b"/>
          </radialGradient>
          <radialGradient id="${uid}_white" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="65%" stop-color="#f1f5f9"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="${sizePx}" height="${sizePx}" rx="10" fill="url(#${uid}_wood)" stroke="#8b5e2b" stroke-width="2"/>
      `;

      // Grid lines
      for (let i = 0; i < n; i++) {
        const p = coordToPx(i);
        svg += `<line x1="${pad}" y1="${p}" x2="${sizePx - pad}" y2="${p}" stroke="#4a3114" stroke-width="1.2" opacity="0.82"/>`;
        svg += `<line x1="${p}" y1="${pad}" x2="${p}" y2="${sizePx - pad}" stroke="#4a3114" stroke-width="1.2" opacity="0.82"/>`;
      }

      // Star points
      for (const [sr, sc] of stars) {
        svg += `<circle cx="${coordToPx(sc)}" cy="${coordToPx(sr)}" r="3.2" fill="#4a3114"/>`;
      }

      // Optional liberty markers
      if (showLiberties) {
        const libCounts = new Map();
        for (const g of groups) {
          for (const lk of g.liberties) {
            const cur = libCounts.get(lk) || { inAtari: false };
            if (g.liberties.size === 1) cur.inAtari = true;
            libCounts.set(lk, cur);
          }
        }
        libCounts.forEach((info, lk) => {
          const [lr, lc] = lk.split(',').map(Number);
          const x = coordToPx(lc);
          const y = coordToPx(lr);
          svg += `<circle cx="${x}" cy="${y}" r="${info.inAtari ? 5.2 : 3.4}" fill="${info.inAtari ? '#ef4444' : '#10b981'}" opacity="0.85"/>`;
        });
      }

      // Hint marker
      if (hintCoord) {
        const hx = coordToPx(hintCoord.c);
        const hy = coordToPx(hintCoord.r);
        svg += `<circle cx="${hx}" cy="${hy}" r="${cell * 0.34}" fill="rgba(245,158,11,0.32)" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="4 2"/>`;
      }

      // Stones & click targets
      const stoneR = cell * 0.43;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = coordToPx(c);
          const y = coordToPx(r);
          const val = board[r][c];
          if (val !== 0) {
            svg += `<circle cx="${x + 1.2}" cy="${y + 1.8}" r="${stoneR}" fill="rgba(0,0,0,0.28)"/>`;
            svg += `<circle cx="${x}" cy="${y}" r="${stoneR}" fill="url(#${uid}_${val === 1 ? 'black' : 'white'})" stroke="${val === 1 ? '#09090b' : '#94a3b8'}" stroke-width="0.9"/>`;
            if (lastMove && lastMove.r === r && lastMove.c === c) {
              svg += `<circle cx="${x}" cy="${y}" r="${stoneR * 0.38}" fill="none" stroke="${val === 1 ? '#fde68a' : '#ef4444'}" stroke-width="2"/>`;
            }
          } else {
            svg += `<circle data-go-pt="${r},${c}" cx="${x}" cy="${y}" r="${cell * 0.46}" fill="transparent" style="cursor:pointer;"/>`;
          }
        }
      }

      svg += `</svg>`;
      return svg;
    }

    function render() {
      const rd = rounds[roundIdx];
      const roundLabel = isEn ? rd.titleEn : rd.titleZh;
      const tipText = isEn ? tipEn : tipZh;
      const pct = Math.round(((roundIdx + (roundFinished ? 1 : 0)) / rounds.length) * 100);
      const lostMatch = roundFinished && rd.kind === 'match' && aiCaptures >= rd.targetCaptures;

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">⚫ ${roundLabel}</div>
          <div class="mg-badges">
            <span class="mg-badge">⚫ ${isEn ? 'Captured' : '黑提'}: ${playerCaptures}/${rd.targetCaptures}</span>
            ${rd.kind === 'match' ? `<span class="mg-badge">⚪ ${isEn ? 'White' : '白提'}: ${aiCaptures}/${rd.targetCaptures}</span>` : ''}
            <span class="mg-badge">${roundIdx + 1}/${rounds.length}</span>
          </div>
        </div>
        <div class="mg-progress-bar"><div class="mg-progress-fill" style="width:${pct}%"></div></div>
        <div class="mg-mentor-tip">💬 ${tipText}</div>
        <div class="mg-stage-center">
          ${renderBoardSvg(rd)}
        </div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn ${showLiberties ? 'active' : ''}" id="mg-go-libs">👁 ${isEn ? 'Liberties' : '显示气点'}</button>
          <button type="button" class="mg-btn" id="mg-go-hint" ${roundFinished || busy ? 'disabled' : ''}>💡 ${isEn ? 'Hint' : '导师提示'}</button>
          <button type="button" class="mg-btn" id="mg-go-undo" ${!history.length || roundFinished || busy ? 'disabled' : ''}>↩ ${isEn ? 'Undo' : '悔棋'}</button>
          <button type="button" class="mg-btn" id="mg-go-reset">🔄 ${isEn ? (lostMatch ? 'Rematch' : 'Reset') : (lostMatch ? '再战一盘' : '重开本局')}</button>
          ${roundFinished && !lostMatch && roundIdx + 1 < rounds.length
            ? `<button type="button" class="mg-btn primary" id="mg-go-next">${isEn ? 'Next Round →' : '进入下一关 →'}</button>`
            : ''}
          ${matchWonAll && ctx.freePlay
            ? `<button type="button" class="mg-btn primary" id="mg-go-replay-all">${isEn ? 'Play Again' : '再玩一遍'}</button>`
            : ''}
        </div>
      `;

      root.querySelectorAll('[data-go-pt]').forEach((el) => {
        el.addEventListener('click', () => {
          const [r, c] = el.dataset.goPt.split(',').map(Number);
          handlePlayerClick(r, c);
        });
      });

      root.querySelector('#mg-go-libs')?.addEventListener('click', () => {
        showLiberties = !showLiberties;
        render();
      });

      root.querySelector('#mg-go-hint')?.addEventListener('click', () => {
        const h = suggestPlayerHint(board, 1, koKey);
        if (h) {
          hintCoord = { r: h.r, c: h.c };
          tipZh = `💡 提示：${h.zh}`;
          tipEn = `💡 Hint: ${h.en}`;
          ctx.onHint(h.zh, h.en);
          render();
        }
      });

      root.querySelector('#mg-go-undo')?.addEventListener('click', () => {
        if (!history.length || busy || roundFinished) return;
        const prev = history.pop();
        board = prev.board;
        koKey = prev.koKey;
        playerCaptures = prev.playerCaptures;
        aiCaptures = prev.aiCaptures;
        lastMove = prev.lastMove;
        hintCoord = null;
        tipZh = '已退回上一步，重新落子看看！';
        tipEn = 'Reverted one move—try another point!';
        render();
      });

      root.querySelector('#mg-go-reset')?.addEventListener('click', () => {
        loadRound(roundIdx);
      });

      root.querySelector('#mg-go-next')?.addEventListener('click', () => {
        if (roundIdx + 1 < rounds.length) {
          loadRound(roundIdx + 1);
        }
      });

      root.querySelector('#mg-go-replay-all')?.addEventListener('click', () => {
        matchWonAll = false;
        loadRound(0);
      });
    }

    render();

    return {
      destroy() {
        clearAiTimer();
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('go-beginner', {
      title: '初阶围棋 · 气与提子',
      titleEn: 'Beginner Go · Liberties & Capture',
      mount,
      _engine: {
        createEmptyBoard,
        cloneBoard,
        getGroup,
        applyMove,
        getAllLegalMoves,
        chooseAiMove,
        buildRoundsForTier
      }
    });
  }
})(window);
