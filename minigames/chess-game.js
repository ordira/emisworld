(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const TIER_SPECS = {
    1: { depth: 1, quiescence: false, noise: 90, labelZh: '低级 · 入门新手', labelEn: 'Easy · Beginner' },
    2: { depth: 2, quiescence: false, noise: 18, labelZh: '中级 · 进阶棋手', labelEn: 'Medium · Club' },
    3: { depth: 3, quiescence: false, noise: 0,  labelZh: '高级 · 战术高手', labelEn: 'Hard · Tactician' },
    4: { depth: 3, quiescence: true,  noise: 0,  labelZh: '大师 · 深度挑战', labelEn: 'Master · Deep Search' }
  };

  const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const UNICODE_PIECES = {
    K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
    k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟'
  };

  // Piece-Square Tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
  const PST = {
    p: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [50, 50, 50, 50, 50, 50, 50, 50],
      [10, 10, 20, 30, 30, 20, 10, 10],
      [5,  5, 10, 27, 27, 10,  5,  5],
      [0,  0,  0, 24, 24,  0,  0,  0],
      [5, -5,-10,  0,  0,-10, -5,  5],
      [5, 10, 10,-22,-22, 10, 10,  5],
      [0,  0,  0,  0,  0,  0,  0,  0]
    ],
    n: [
      [-50,-40,-30,-30,-30,-30,-40,-50],
      [-40,-20,  0,  0,  0,  0,-20,-40],
      [-30,  0, 10, 15, 15, 10,  0,-30],
      [-30,  5, 15, 20, 20, 15,  5,-30],
      [-30,  0, 15, 20, 20, 15,  0,-30],
      [-30,  5, 10, 15, 15, 10,  5,-30],
      [-40,-20,  0,  5,  5,  0,-20,-40],
      [-50,-40,-30,-30,-30,-30,-40,-50]
    ],
    b: [
      [-20,-10,-10,-10,-10,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  5, 10, 10,  5,  0,-10],
      [-10,  5,  5, 10, 10,  5,  5,-10],
      [-10,  0, 10, 10, 10, 10,  0,-10],
      [-10, 10, 10, 10, 10, 10, 10,-10],
      [-10,  5,  0,  0,  0,  0,  5,-10],
      [-20,-10,-10,-10,-10,-10,-10,-20]
    ],
    r: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [5, 10, 10, 10, 10, 10, 10,  5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [0,  0,  0,  5,  5,  0,  0,  0]
    ],
    q: [
      [-20,-10,-10, -5, -5,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  5,  5,  5,  5,  0,-10],
      [-5,  0,  5,  5,  5,  5,  0, -5],
      [0,  0,  5,  5,  5,  5,  0, -5],
      [-10,  5,  5,  5,  5,  5,  0,-10],
      [-10,  0,  5,  0,  0,  0,  0,-10],
      [-20,-10,-10, -5, -5,-10,-10,-20]
    ],
    k: [
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-20,-30,-30,-40,-40,-30,-30,-20],
      [-10,-20,-20,-20,-20,-20,-20,-10],
      [20, 20,  0,  0,  0,  0, 20, 20],
      [20, 30, 10,  0,  0, 10, 30, 20]
    ]
  };

  function pieceColor(ch) {
    if (!ch) return null;
    return ch === ch.toUpperCase() ? 'w' : 'b';
  }

  function cloneBoard(b) {
    return b.map((row) => row.slice());
  }

  function posKeyOf(state) {
    const rows = state.board.map((row) => row.map((c) => c || '.').join('')).join('/');
    const c = state.castling;
    const cStr = `${c.wK ? 'K' : ''}${c.wQ ? 'Q' : ''}${c.bK ? 'k' : ''}${c.bQ ? 'q' : ''}` || '-';
    const epStr = state.ep ? `${state.ep[0]},${state.ep[1]}` : '-';
    return `${rows}|${state.turn}|${cStr}|${epStr}`;
  }

  function createInitialState() {
    const board = [
      ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
    ];
    const st = {
      board,
      turn: 'w',
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      ep: null,
      halfmove: 0,
      fullmove: 1,
      repCounts: new Map()
    };
    st.repCounts.set(posKeyOf(st), 1);
    return st;
  }

  function fromFen(fen) {
    const parts = String(fen || '').trim().split(/\s+/);
    const rows = (parts[0] || '').split('/');
    const board = Array.from({ length: 8 }, () => Array(8).fill(null));
    for (let r = 0; r < 8 && r < rows.length; r++) {
      let c = 0;
      for (const ch of rows[r]) {
        if (/[1-8]/.test(ch)) c += Number(ch);
        else if (c < 8) board[r][c++] = ch;
      }
    }
    const turn = parts[1] === 'b' ? 'b' : 'w';
    const cPart = parts[2] || '-';
    const castling = {
      wK: cPart.includes('K'),
      wQ: cPart.includes('Q'),
      bK: cPart.includes('k'),
      bQ: cPart.includes('q')
    };
    let ep = null;
    if (parts[3] && parts[3] !== '-' && /^[a-h][1-8]$/.test(parts[3])) {
      const col = parts[3].charCodeAt(0) - 97;
      const row = 8 - Number(parts[3][1]);
      ep = [row, col];
    }
    const st = {
      board,
      turn,
      castling,
      ep,
      halfmove: Number(parts[4]) || 0,
      fullmove: Number(parts[5]) || 1,
      repCounts: new Map()
    };
    st.repCounts.set(posKeyOf(st), 1);
    return st;
  }

  function cloneState(st, trackReps = true) {
    return {
      board: cloneBoard(st.board),
      turn: st.turn,
      castling: { ...st.castling },
      ep: st.ep ? [st.ep[0], st.ep[1]] : null,
      halfmove: st.halfmove,
      fullmove: st.fullmove,
      repCounts: trackReps ? new Map(st.repCounts) : st.repCounts
    };
  }

  function findKing(board, color) {
    const k = color === 'w' ? 'K' : 'k';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === k) return [r, c];
      }
    }
    return null;
  }

  function isSquareAttacked(board, r, c, byColor) {
    // Pawns
    const pDir = byColor === 'w' ? 1 : -1;
    const pawnCh = byColor === 'w' ? 'P' : 'p';
    const pr = r + pDir;
    if (pr >= 0 && pr < 8) {
      if (c - 1 >= 0 && board[pr][c - 1] === pawnCh) return true;
      if (c + 1 < 8 && board[pr][c + 1] === pawnCh) return true;
    }
    // Knights
    const knightCh = byColor === 'w' ? 'N' : 'n';
    const kJumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of kJumps) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === knightCh) return true;
    }
    // King
    const kingCh = byColor === 'w' ? 'K' : 'k';
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === kingCh) return true;
      }
    }
    // Orthogonal (Rook / Queen)
    const rookCh = byColor === 'w' ? 'R' : 'r';
    const queenCh = byColor === 'w' ? 'Q' : 'q';
    const ortho = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of ortho) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const ch = board[nr][nc];
        if (ch) {
          if (ch === rookCh || ch === queenCh) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
    // Diagonal (Bishop / Queen)
    const bishopCh = byColor === 'w' ? 'B' : 'b';
    const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of diag) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const ch = board[nr][nc];
        if (ch) {
          if (ch === bishopCh || ch === queenCh) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
    return false;
  }

  function isInCheck(board, color) {
    const kp = findKing(board, color);
    if (!kp) return false;
    return isSquareAttacked(board, kp[0], kp[1], color === 'w' ? 'b' : 'w');
  }

  function applyMove(state, move, trackReps = true) {
    const next = cloneState(state, trackReps);
    const b = next.board;
    const piece = b[move.fromR][move.fromC];
    const color = pieceColor(piece);
    const type = piece.toLowerCase();
    const target = b[move.toR][move.toC];

    let captured = target || null;
    b[move.fromR][move.fromC] = null;

    if (move.isEnPassant) {
      const capR = move.fromR;
      const capC = move.toC;
      captured = b[capR][capC];
      b[capR][capC] = null;
    }

    if (move.promo) {
      b[move.toR][move.toC] = color === 'w' ? move.promo.toUpperCase() : move.promo.toLowerCase();
    } else {
      b[move.toR][move.toC] = piece;
    }

    if (move.castle === 'K') {
      const row = color === 'w' ? 7 : 0;
      b[row][5] = b[row][7];
      b[row][7] = null;
    } else if (move.castle === 'Q') {
      const row = color === 'w' ? 7 : 0;
      b[row][3] = b[row][0];
      b[row][0] = null;
    }

    // Update castling rights
    if (piece === 'K') { next.castling.wK = false; next.castling.wQ = false; }
    if (piece === 'k') { next.castling.bK = false; next.castling.bQ = false; }
    if (move.fromR === 7 && move.fromC === 0) next.castling.wQ = false;
    if (move.fromR === 7 && move.fromC === 7) next.castling.wK = false;
    if (move.fromR === 0 && move.fromC === 0) next.castling.bQ = false;
    if (move.fromR === 0 && move.fromC === 7) next.castling.bK = false;
    if (move.toR === 7 && move.toC === 0) next.castling.wQ = false;
    if (move.toR === 7 && move.toC === 7) next.castling.wK = false;
    if (move.toR === 0 && move.toC === 0) next.castling.bQ = false;
    if (move.toR === 0 && move.toC === 7) next.castling.bK = false;

    // Update en passant square
    if (type === 'p' && Math.abs(move.toR - move.fromR) === 2) {
      next.ep = [(move.fromR + move.toR) / 2, move.fromC];
    } else {
      next.ep = null;
    }

    next.halfmove = (type === 'p' || captured) ? 0 : (next.halfmove + 1);
    if (color === 'b') next.fullmove += 1;
    next.turn = color === 'w' ? 'b' : 'w';

    if (trackReps) {
      const k = posKeyOf(next);
      next.repCounts.set(k, (next.repCounts.get(k) || 0) + 1);
    }

    return next;
  }

  function generatePseudoMoves(state) {
    const moves = [];
    const b = state.board;
    const color = state.turn;
    const enemy = color === 'w' ? 'b' : 'w';

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = b[r][c];
        if (!piece || pieceColor(piece) !== color) continue;
        const type = piece.toLowerCase();

        if (type === 'p') {
          const dir = color === 'w' ? -1 : 1;
          const startRow = color === 'w' ? 6 : 1;
          const promoRow = color === 'w' ? 0 : 7;
          const nr = r + dir;
          if (nr >= 0 && nr < 8) {
            if (!b[nr][c]) {
              if (nr === promoRow) {
                for (const promo of ['q', 'r', 'b', 'n']) {
                  moves.push({ fromR: r, fromC: c, toR: nr, toC: c, promo });
                }
              } else {
                moves.push({ fromR: r, fromC: c, toR: nr, toC: c });
                const nr2 = r + dir * 2;
                if (r === startRow && !b[nr2][c]) {
                  moves.push({ fromR: r, fromC: c, toR: nr2, toC: c });
                }
              }
            }
            for (const dc of [-1, 1]) {
              const nc = c + dc;
              if (nc < 0 || nc >= 8) continue;
              const target = b[nr][nc];
              if (target && pieceColor(target) === enemy) {
                if (nr === promoRow) {
                  for (const promo of ['q', 'r', 'b', 'n']) {
                    moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target, promo });
                  }
                } else {
                  moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
                }
              } else if (state.ep && state.ep[0] === nr && state.ep[1] === nc) {
                moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: b[r][nc], isEnPassant: true });
              }
            }
          }
        } else if (type === 'n') {
          for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
            const target = b[nr][nc];
            if (!target || pieceColor(target) === enemy) {
              moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target || null });
            }
          }
        } else if (type === 'k') {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const nr = r + dr, nc = c + dc;
              if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
              const target = b[nr][nc];
              if (!target || pieceColor(target) === enemy) {
                moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target || null });
              }
            }
          }
          // Castling
          const homeRow = color === 'w' ? 7 : 0;
          const kRight = color === 'w' ? state.castling.wK : state.castling.bK;
          const qRight = color === 'w' ? state.castling.wQ : state.castling.bQ;
          const rookExpected = color === 'w' ? 'R' : 'r';
          if (r === homeRow && c === 4 && !isInCheck(b, color)) {
            if (kRight && b[homeRow][7] === rookExpected && !b[homeRow][5] && !b[homeRow][6]) {
              if (!isSquareAttacked(b, homeRow, 5, enemy) && !isSquareAttacked(b, homeRow, 6, enemy)) {
                moves.push({ fromR: r, fromC: c, toR: homeRow, toC: 6, castle: 'K' });
              }
            }
            if (qRight && b[homeRow][0] === rookExpected && !b[homeRow][1] && !b[homeRow][2] && !b[homeRow][3]) {
              if (!isSquareAttacked(b, homeRow, 3, enemy) && !isSquareAttacked(b, homeRow, 2, enemy)) {
                moves.push({ fromR: r, fromC: c, toR: homeRow, toC: 2, castle: 'Q' });
              }
            }
          }
        } else {
          const dirs = type === 'b'
            ? [[-1,-1],[-1,1],[1,-1],[1,1]]
            : (type === 'r'
              ? [[-1,0],[1,0],[0,-1],[0,1]]
              : [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);
          for (const [dr, dc] of dirs) {
            let nr = r + dr, nc = c + dc;
            while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
              const target = b[nr][nc];
              if (!target) {
                moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
              } else {
                if (pieceColor(target) === enemy) {
                  moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
                }
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
        }
      }
    }
    return moves;
  }

  function generateLegalMoves(state) {
    const color = state.turn;
    const pseudo = generatePseudoMoves(state);
    const legal = [];
    for (const m of pseudo) {
      const next = applyMove(state, m, false);
      if (!isInCheck(next.board, color)) {
        legal.push(m);
      }
    }
    return legal;
  }

  function isInsufficientMaterial(board) {
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const ch = board[r][c];
        if (!ch) continue;
        const t = ch.toLowerCase();
        if (t !== 'k') pieces.push({ ch, t, sqColor: (r + c) % 2 });
      }
    }
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0].t === 'b' || pieces[0].t === 'n')) return true;
    if (pieces.length === 2 && pieces[0].t === 'b' && pieces[1].t === 'b' && pieces[0].sqColor === pieces[1].sqColor) {
      return true;
    }
    return false;
  }

  function getGameStatus(state) {
    const legal = generateLegalMoves(state);
    const inCheck = isInCheck(state.board, state.turn);
    if (legal.length === 0) {
      if (inCheck) {
        return {
          over: true,
          result: 'checkmate',
          winner: state.turn === 'w' ? 'b' : 'w',
          inCheck: true,
          legal
        };
      }
      return { over: true, result: 'stalemate', winner: null, inCheck: false, legal };
    }
    if (state.halfmove >= 100) {
      return { over: true, result: 'draw_50', winner: null, inCheck, legal };
    }
    if (isInsufficientMaterial(state.board)) {
      return { over: true, result: 'draw_material', winner: null, inCheck, legal };
    }
    const key = posKeyOf(state);
    if ((state.repCounts.get(key) || 0) >= 3) {
      return { over: true, result: 'draw_repetition', winner: null, inCheck, legal };
    }
    return { over: false, result: 'playing', winner: null, inCheck, legal };
  }

  function evaluateBoard(state) {
    const b = state.board;
    let score = 0; // positive = good for White
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const ch = b[r][c];
        if (!ch) continue;
        const isW = ch === ch.toUpperCase();
        const t = ch.toLowerCase();
        const base = PIECE_VALUES[t] || 0;
        const pstRow = isW ? r : 7 - r;
        const pstVal = PST[t] ? PST[t][pstRow][c] : 0;
        const val = base + pstVal;
        score += isW ? val : -val;
      }
    }
    return state.turn === 'w' ? score : -score;
  }

  function scoreMoveOrder(state, m) {
    let s = 0;
    if (m.captured) {
      const victim = PIECE_VALUES[m.captured.toLowerCase()] || 100;
      const attacker = PIECE_VALUES[state.board[m.fromR][m.fromC].toLowerCase()] || 100;
      s += 10000 + victim * 10 - attacker;
    }
    if (m.promo) s += 9000 + (PIECE_VALUES[m.promo] || 0);
    if (m.castle) s += 300;
    return s;
  }

  function chooseAiMove(state, tier = 2) {
    const spec = TIER_SPECS[tier] || TIER_SPECS[2];
    const legal = generateLegalMoves(state);
    if (!legal.length) return null;

    legal.sort((a, b) => scoreMoveOrder(state, b) - scoreMoveOrder(state, a));

    let nodes = 0;
    const maxNodes = tier >= 4 ? 15000 : 10000;

    function quiescence(st, alpha, beta, qDepth) {
      nodes++;
      const standPat = evaluateBoard(st);
      if (qDepth <= 0 || nodes >= maxNodes) return standPat;
      if (standPat >= beta) return beta;
      if (alpha < standPat) alpha = standPat;

      const caps = generateLegalMoves(st).filter((m) => m.captured || m.promo);
      caps.sort((a, b) => scoreMoveOrder(st, b) - scoreMoveOrder(st, a));
      for (const m of caps) {
        if (nodes >= maxNodes) break;
        const next = applyMove(st, m, false);
        const sc = -quiescence(next, -beta, -alpha, qDepth - 1);
        if (sc >= beta) return beta;
        if (sc > alpha) alpha = sc;
      }
      return alpha;
    }

    function negamax(st, depth, alpha, beta) {
      nodes++;
      if (depth <= 0 || nodes >= maxNodes) {
        return spec.quiescence ? quiescence(st, alpha, beta, 3) : evaluateBoard(st);
      }
      const moves = generateLegalMoves(st);
      if (moves.length === 0) {
        return isInCheck(st.board, st.turn) ? (-19000 - depth) : 0;
      }
      moves.sort((a, b) => scoreMoveOrder(st, b) - scoreMoveOrder(st, a));
      let best = -Infinity;
      for (const m of moves) {
        if (nodes >= maxNodes) break;
        const next = applyMove(st, m, false);
        const sc = -negamax(next, depth - 1, -beta, -alpha);
        if (sc > best) best = sc;
        if (sc > alpha) alpha = sc;
        if (alpha >= beta) break;
      }
      return best === -Infinity ? evaluateBoard(st) : best;
    }

    let bestScore = -Infinity;
    let bestMoves = [];
    for (const m of legal) {
      const next = applyMove(state, m, false);
      let sc = -negamax(next, spec.depth - 1, -Infinity, Infinity);
      if (spec.noise > 0) {
        sc += (Math.random() - 0.5) * spec.noise;
      }
      if (sc > bestScore + 0.001) {
        bestScore = sc;
        bestMoves = [m];
      } else if (Math.abs(sc - bestScore) <= 0.001) {
        bestMoves.push(m);
      }
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)] || legal[0];
  }

  function formatMoveNotation(state, move) {
    if (move.castle === 'K') return 'O-O';
    if (move.castle === 'Q') return 'O-O-O';
    const files = 'abcdefgh';
    const piece = state.board[move.fromR][move.fromC];
    const t = piece.toLowerCase();
    const pLetter = t === 'p' ? (move.captured ? files[move.fromC] : '') : t.toUpperCase();
    const cap = move.captured ? 'x' : '';
    const dst = `${files[move.toC]}${8 - move.toR}`;
    const promo = move.promo ? `=${move.promo.toUpperCase()}` : '';
    return `${pLetter}${cap}${dst}${promo}`;
  }

  function injectChessStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-chess-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-chess-styles';
    s.textContent = `
      .mg-ch-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        align-items: flex-start;
        justify-content: center;
      }
      .mg-ch-board-frame {
        display: inline-grid;
        grid-template-columns: 18px auto;
        grid-template-rows: auto 18px;
        gap: 4px;
        padding: 8px;
        border-radius: 12px;
        background: linear-gradient(155deg, #6d4c2f, #49301b);
        border: 2px solid #352110;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
      }
      .mg-ch-ranks {
        display: grid;
        grid-template-rows: repeat(8, 1fr);
        align-items: center;
        justify-items: center;
        font-size: 10.5px;
        font-weight: 800;
        color: #f3e2c4;
      }
      .mg-ch-files {
        grid-column: 2;
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        align-items: center;
        justify-items: center;
        font-size: 10.5px;
        font-weight: 800;
        color: #f3e2c4;
      }
      .mg-ch-grid {
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        width: min(352px, 78vw);
        height: min(352px, 78vw);
        border: 1.5px solid #2b1a0c;
        border-radius: 4px;
        overflow: hidden;
        user-select: none;
      }
      .mg-ch-sq {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: clamp(22px, 5.2vw, 31px);
        line-height: 1;
        transition: filter 0.1s ease;
      }
      .mg-ch-sq.light { background: #f2dec0; }
      .mg-ch-sq.dark  { background: #b58863; }
      .mg-ch-sq.last  { box-shadow: inset 0 0 0 999px rgba(250, 204, 21, 0.34); }
      .mg-ch-sq.sel   { box-shadow: inset 0 0 0 3px #16a34a, inset 0 0 0 999px rgba(74, 222, 128, 0.28); }
      .mg-ch-sq.hint  { box-shadow: inset 0 0 0 3px #f59e0b, inset 0 0 0 999px rgba(245, 158, 11, 0.32); }
      .mg-ch-sq.check { background: radial-gradient(circle, #ef4444 10%, #b91c1c 90%); }
      .mg-ch-piece-w {
        color: #ffffff;
        text-shadow: 0 1px 2px #0f172a, 0 -1px 1px #0f172a, 1px 0 1px #0f172a, -1px 0 1px #0f172a;
      }
      .mg-ch-piece-b {
        color: #111827;
        text-shadow: 0 1px 1px rgba(255, 255, 255, 0.35);
      }
      .mg-ch-dot {
        position: absolute;
        width: 28%;
        height: 28%;
        border-radius: 50%;
        background: rgba(22, 163, 74, 0.65);
        pointer-events: none;
      }
      .mg-ch-cap-ring {
        position: absolute;
        inset: 3px;
        border-radius: 50%;
        border: 3px solid rgba(220, 38, 38, 0.72);
        pointer-events: none;
      }
      .mg-ch-side {
        min-width: 195px;
        max-width: 240px;
        flex: 1 1 195px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .mg-ch-box {
        padding: 9px 11px;
        border-radius: 10px;
        background: var(--mg-surface);
        border: 1px solid var(--mg-border);
        font-size: 12px;
      }
      .mg-ch-moves {
        max-height: 150px;
        overflow-y: auto;
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11.5px;
      }
      .mg-ch-promo-bar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 10px;
        background: rgba(245, 158, 11, 0.22);
        border: 1.5px solid #f59e0b;
        margin-bottom: 8px;
      }
    `;
    document.head.appendChild(s);
  }

  function mount(container, ctx) {
    injectChessStyles();
    const isEn = ctx.isEn;
    const tier = Math.max(1, Math.min(4, Number(ctx.config.tier) || 1));
    const spec = TIER_SPECS[tier] || TIER_SPECS[1];

    let playerSide = 'w';
    let state = createInitialState();
    let history = [];
    let moveNotations = [];
    let capturedW = [];
    let capturedB = [];
    let selectedSq = null;
    let hintMove = null;
    let lastMove = null;
    let pendingPromo = null; // { fromR, fromC, toR, toC, options }
    let busy = false;
    let aiTimer = null;
    let won = false;
    let tipZh = `你执白先行（${spec.labelZh}），将死对方国王即可获胜！`;
    let tipEn = `You play White (${spec.labelEn}). Checkmate the Black King to win!`;

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function clearAiTimer() {
      if (aiTimer) {
        clearTimeout(aiTimer);
        aiTimer = null;
      }
    }

    function computeMaterialDiff() {
      const sum = (arr) => arr.reduce((s, ch) => s + (PIECE_VALUES[ch.toLowerCase()] || 0), 0);
      const wCapVal = sum(capturedW); // black pieces captured by white
      const bCapVal = sum(capturedB);
      return Math.round((wCapVal - bCapVal) / 100);
    }

    function executeMove(move, isAi) {
      const note = formatMoveNotation(state, move);
      history.push({
        state: cloneState(state, true),
        capturedW: capturedW.slice(),
        capturedB: capturedB.slice(),
        lastMove,
        moveNotations: moveNotations.slice()
      });

      const movingColor = state.turn;
      if (move.captured) {
        if (movingColor === 'w') capturedW.push(move.captured);
        else capturedB.push(move.captured);
      }

      state = applyMove(state, move, true);
      lastMove = { fromR: move.fromR, fromC: move.fromC, toR: move.toR, toC: move.toC };
      moveNotations.push(note);
      selectedSq = null;
      hintMove = null;
      pendingPromo = null;

      const status = getGameStatus(state);
      if (status.over) {
        busy = false;
        if (status.result === 'checkmate') {
          if (status.winner === playerSide) {
            won = true;
            tipZh = `🎉 将杀获胜！共走了 ${Math.ceil(moveNotations.length / 2)} 回合！`;
            tipEn = `🎉 Checkmate! You won in ${Math.ceil(moveNotations.length / 2)} moves!`;
            render();
            if (!ctx.freePlay) {
              setTimeout(() => {
                ctx.onWin({
                  gameId: 'chess',
                  tier,
                  moves: Math.ceil(moveNotations.length / 2),
                  summaryZh: `在国际象棋（${spec.labelZh}）中将死对手获胜！`,
                  summaryEn: `Won Chess (${spec.labelEn}) by checkmate!`
                });
              }, 450);
            }
            return;
          } else {
            tipZh = '👑 对方将杀！可以点“悔棋”复盘或“重开一局”再战！';
            tipEn = '👑 Checkmate! Try Undo to review or Reset for a rematch!';
          }
        } else if (status.result === 'stalemate') {
          tipZh = '🤝 逼和（无子可动但未被将军），本局和棋！';
          tipEn = '🤝 Stalemate! The game ends in a draw.';
        } else {
          tipZh = '🤝 双方达成和棋（子力不足 / 50步 / 三次重复局面）！';
          tipEn = '🤝 Draw by insufficient material, 50-move rule, or threefold repetition!';
        }
        render();
        return;
      }

      if (!isAi && state.turn !== playerSide) {
        tipZh = status.inCheck
          ? '⚡ 将军！AI 正在应对中…'
          : '⏳ 对手正在思考走法…';
        tipEn = status.inCheck
          ? '⚡ Check! AI is responding…'
          : '⏳ AI is thinking…';
        busy = true;
        render();
        aiTimer = setTimeout(() => {
          busy = false;
          const aiMove = chooseAiMove(state, tier);
          if (aiMove) executeMove(aiMove, true);
          else render();
        }, 280);
        return;
      }

      if (status.inCheck) {
        tipZh = '⚠️ 你被将军了！必须解除将军威胁！';
        tipEn = '⚠️ You are in check! Defend your King!';
      } else {
        tipZh = playerSide === 'w' ? '轮到你走白棋。' : '轮到你走黑棋。';
        tipEn = playerSide === 'w' ? 'Your turn (White).' : 'Your turn (Black).';
      }
      render();
    }

    function startNewGame(side) {
      clearAiTimer();
      playerSide = side || playerSide;
      state = createInitialState();
      history = [];
      moveNotations = [];
      capturedW = [];
      capturedB = [];
      selectedSq = null;
      hintMove = null;
      lastMove = null;
      pendingPromo = null;
      busy = false;
      won = false;
      if (playerSide === 'w') {
        tipZh = `你执白先行（${spec.labelZh}），将死对方国王即可获胜！`;
        tipEn = `You play White (${spec.labelEn}). Checkmate the Black King to win!`;
        render();
      } else {
        tipZh = `你执黑后行（${spec.labelZh}），白棋先行思考中…`;
        tipEn = `You play Black (${spec.labelEn}). White is thinking…`;
        busy = true;
        render();
        aiTimer = setTimeout(() => {
          busy = false;
          const aiMove = chooseAiMove(state, tier);
          if (aiMove) executeMove(aiMove, true);
          else render();
        }, 280);
      }
    }

    function onSquareClick(r, c) {
      if (busy || pendingPromo) return;
      const status = getGameStatus(state);
      if (status.over || state.turn !== playerSide) return;

      const legal = status.legal;
      if (selectedSq) {
        const matching = legal.filter((m) => m.fromR === selectedSq[0] && m.fromC === selectedSq[1] && m.toR === r && m.toC === c);
        if (matching.length === 1) {
          executeMove(matching[0], false);
          return;
        }
        if (matching.length > 1) {
          pendingPromo = { options: matching };
          render();
          return;
        }
      }

      const ch = state.board[r][c];
      if (ch && pieceColor(ch) === playerSide) {
        selectedSq = [r, c];
        render();
      } else {
        selectedSq = null;
        render();
      }
    }

    function render() {
      const status = getGameStatus(state);
      const legal = status.legal;
      const kingPos = status.inCheck ? findKing(state.board, state.turn) : null;
      const flipped = playerSide === 'b';
      const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      const displayRows = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
      const displayCols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];

      const destTargets = new Map();
      if (selectedSq) {
        for (const m of legal) {
          if (m.fromR === selectedSq[0] && m.fromC === selectedSq[1]) {
            destTargets.set(`${m.toR},${m.toC}`, m);
          }
        }
      }

      let squaresHtml = '';
      for (const r of displayRows) {
        for (const c of displayCols) {
          const isLight = (r + c) % 2 === 0;
          const isSel = selectedSq && selectedSq[0] === r && selectedSq[1] === c;
          const isLast = lastMove && ((lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c));
          const isHint = hintMove && ((hintMove.fromR === r && hintMove.fromC === c) || (hintMove.toR === r && hintMove.toC === c));
          const isCheckSq = kingPos && kingPos[0] === r && kingPos[1] === c;
          const targetMove = destTargets.get(`${r},${c}`);
          const ch = state.board[r][c];

          const cls = [
            'mg-ch-sq',
            isLight ? 'light' : 'dark',
            isLast ? 'last' : '',
            isSel ? 'sel' : '',
            isHint ? 'hint' : '',
            isCheckSq ? 'check' : ''
          ].filter(Boolean).join(' ');

          const pieceHtml = ch
            ? `<span class="${pieceColor(ch) === 'w' ? 'mg-ch-piece-w' : 'mg-ch-piece-b'}">${UNICODE_PIECES[ch]}</span>`
            : '';
          const markerHtml = targetMove
            ? (targetMove.captured ? '<span class="mg-ch-cap-ring"></span>' : '<span class="mg-ch-dot"></span>')
            : '';

          squaresHtml += `<div class="${cls}" data-ch-sq="${r},${c}">${pieceHtml}${markerHtml}</div>`;
        }
      }

      const ranksHtml = displayRows.map((r) => `<span>${8 - r}</span>`).join('');
      const filesHtml = displayCols.map((c) => `<span>${files[c]}</span>`).join('');

      const matDiff = computeMaterialDiff();
      const playerDiff = playerSide === 'w' ? matDiff : -matDiff;
      const diffBadge = playerDiff > 0 ? `+${playerDiff}` : (playerDiff < 0 ? `${playerDiff}` : '0');

      const capWText = capturedW.map((ch) => UNICODE_PIECES[ch]).join(' ') || '—';
      const capBText = capturedB.map((ch) => UNICODE_PIECES[ch]).join(' ') || '—';

      let movesHtml = '';
      for (let i = 0; i < moveNotations.length; i += 2) {
        const turnNo = Math.floor(i / 2) + 1;
        const wMove = moveNotations[i] || '';
        const bMove = moveNotations[i + 1] || '';
        movesHtml += `<span><b>${turnNo}.</b> ${wMove}${bMove ? ' ' + bMove : ''}</span>`;
      }

      let promoHtml = '';
      if (pendingPromo && pendingPromo.options.length) {
        const btns = pendingPromo.options.map((m, idx) => {
          const glyph = UNICODE_PIECES[playerSide === 'w' ? m.promo.toUpperCase() : m.promo];
          return `<button type="button" class="mg-btn" data-ch-promo="${idx}" style="font-size:20px;padding:4px 10px;">${glyph}</button>`;
        }).join('');
        promoHtml = `
          <div class="mg-ch-promo-bar">
            <span style="font-size:12px;font-weight:800;">👑 ${isEn ? 'Promote Pawn to:' : '兵升变选择：'}</span>
            ${btns}
          </div>
        `;
      }

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">♟️ ${isEn ? `Chess · ${spec.labelEn}` : `国际象棋 · ${spec.labelZh}`}</div>
          <div class="mg-badges">
            <span class="mg-badge">${isEn ? 'Turn' : '回合'}: ${state.fullmove}</span>
            <span class="mg-badge ${won ? 'success' : ''}">${isEn ? 'Material' : '子力差'}: ${diffBadge}</span>
          </div>
        </div>
        <div class="mg-mentor-tip">💬 ${isEn ? tipEn : tipZh}</div>
        ${promoHtml}
        <div class="mg-ch-wrap">
          <div class="mg-ch-board-frame">
            <div class="mg-ch-ranks">${ranksHtml}</div>
            <div class="mg-ch-grid">${squaresHtml}</div>
            <div class="mg-ch-files">${filesHtml}</div>
          </div>
          <div class="mg-ch-side">
            <div class="mg-ch-box">
              <div style="font-weight:800;margin-bottom:4px;">${isEn ? 'Your Side' : '选择执棋方'}</div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="mg-btn ${playerSide === 'w' ? 'active' : ''}" data-ch-side="w" style="flex:1;justify-content:center;">♔ ${isEn ? 'White' : '执白'}</button>
                <button type="button" class="mg-btn ${playerSide === 'b' ? 'active' : ''}" data-ch-side="b" style="flex:1;justify-content:center;">♚ ${isEn ? 'Black' : '执黑'}</button>
              </div>
            </div>
            <div class="mg-ch-box">
              <div><b>${isEn ? 'Captured by White:' : '白方吃子：'}</b> ${capWText}</div>
              <div style="margin-top:4px;"><b>${isEn ? 'Captured by Black:' : '黑方吃子：'}</b> ${capBText}</div>
            </div>
            <div class="mg-ch-box">
              <div style="font-weight:800;margin-bottom:4px;">📜 ${isEn ? 'Move History' : '棋谱记录'}</div>
              <div class="mg-ch-moves">${movesHtml || `<span style="opacity:0.65;">${isEn ? 'No moves yet' : '尚未落子'}</span>`}</div>
            </div>
          </div>
        </div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn" id="mg-ch-hint" ${busy || status.over || state.turn !== playerSide ? 'disabled' : ''}>💡 ${isEn ? 'Hint' : '走法提示'}</button>
          <button type="button" class="mg-btn" id="mg-ch-undo" ${busy || !history.length ? 'disabled' : ''}>↩ ${isEn ? 'Undo' : '悔棋'}</button>
          <button type="button" class="mg-btn" id="mg-ch-reset">🔄 ${isEn ? 'New Game' : '重开一局'}</button>
        </div>
      `;

      root.querySelectorAll('[data-ch-sq]').forEach((el) => {
        el.addEventListener('click', () => {
          const [r, c] = el.dataset.chSq.split(',').map(Number);
          onSquareClick(r, c);
        });
      });

      root.querySelectorAll('[data-ch-promo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!pendingPromo) return;
          const m = pendingPromo.options[Number(btn.dataset.chPromo)];
          if (m) executeMove(m, false);
        });
      });

      root.querySelectorAll('[data-ch-side]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const side = btn.dataset.chSide;
          if (side !== playerSide) startNewGame(side);
        });
      });

      root.querySelector('#mg-ch-hint')?.addEventListener('click', () => {
        if (busy || status.over || state.turn !== playerSide) return;
        const best = chooseAiMove(state, Math.max(2, tier));
        if (best) {
          hintMove = best;
          selectedSq = [best.fromR, best.fromC];
          const note = formatMoveNotation(state, best);
          tipZh = `💡 建议走法：${note}（已在棋盘高亮起止格）`;
          tipEn = `💡 Suggested move: ${note} (highlighted on board)`;
          render();
        }
      });

      root.querySelector('#mg-ch-undo')?.addEventListener('click', () => {
        if (busy || !history.length) return;
        clearAiTimer();
        // Undo back to player's turn (typically 2 plies, or 1 if AI hasn't moved / game ended on player's move)
        let snap = history.pop();
        while (history.length && snap.state.turn !== playerSide) {
          snap = history.pop();
        }
        state = snap.state;
        capturedW = snap.capturedW;
        capturedB = snap.capturedB;
        lastMove = snap.lastMove;
        moveNotations = snap.moveNotations;
        selectedSq = null;
        hintMove = null;
        pendingPromo = null;
        won = false;
        tipZh = '已悔棋回到上一步！';
        tipEn = 'Reverted to your previous turn!';
        render();
      });

      root.querySelector('#mg-ch-reset')?.addEventListener('click', () => startNewGame(playerSide));
    }

    startNewGame('w');

    return {
      destroy() {
        clearAiTimer();
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('chess', {
      title: '国际象棋 · 战术对弈',
      titleEn: 'International Chess · Tactical Match',
      mount,
      _engine: {
        TIER_SPECS,
        createInitialState,
        fromFen,
        generateLegalMoves,
        applyMove,
        isInCheck,
        getGameStatus,
        chooseAiMove
      }
    });
  }
})(window);
