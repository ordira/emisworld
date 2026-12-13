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

  const LEVELS_30 = [
    {
      "level": 1,
      "diff": "easy",
      "size": 4,
      "boxR": 2,
      "boxC": 2,
      "nameZh": "第 1 关 · 4×4",
      "nameEn": "Level 1 · 4×4",
      "puzzle": "0214410003401430",
      "solution": "3214412323411432"
    },
    {
      "level": 2,
      "diff": "easy",
      "size": 4,
      "boxR": 2,
      "boxC": 2,
      "nameZh": "第 2 关 · 4×4",
      "nameEn": "Level 2 · 4×4",
      "puzzle": "0024201031420000",
      "solution": "1324241331424231"
    },
    {
      "level": 3,
      "diff": "easy",
      "size": 4,
      "boxR": 2,
      "boxC": 2,
      "nameZh": "第 3 关 · 4×4",
      "nameEn": "Level 3 · 4×4",
      "puzzle": "1020200130004010",
      "solution": "1324243131424213"
    },
    {
      "level": 4,
      "diff": "easy",
      "size": 4,
      "boxR": 2,
      "boxC": 2,
      "nameZh": "第 4 关 · 4×4",
      "nameEn": "Level 4 · 4×4",
      "puzzle": "0000130000100023",
      "solution": "2431134232144123"
    },
    {
      "level": 5,
      "diff": "easy",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 5 关 · 6×6",
      "nameEn": "Level 5 · 6×6",
      "puzzle": "214030306014160023432501520100000052",
      "solution": "214635356214165423432561523146641352"
    },
    {
      "level": 6,
      "diff": "easy",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 6 关 · 6×6",
      "nameEn": "Level 6 · 6×6",
      "puzzle": "230604640030020561106243500000400015",
      "solution": "231654645132324561156243513426462315"
    },
    {
      "level": 7,
      "diff": "easy",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 7 关 · 6×6",
      "nameEn": "Level 7 · 6×6",
      "puzzle": "006130014026040360200400650203402001",
      "solution": "526134314526145362263415651243432651"
    },
    {
      "level": 8,
      "diff": "easy",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 8 关 · 6×6",
      "nameEn": "Level 8 · 6×6",
      "puzzle": "463125000340136250000003050060001500",
      "solution": "463125215346136254524613352461641532"
    },
    {
      "level": 9,
      "diff": "easy",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 9 关 · 6×6",
      "nameEn": "Level 9 · 6×6",
      "puzzle": "001603000020240105053062400210000054",
      "solution": "521643364521246135153462435216612354"
    },
    {
      "level": 10,
      "diff": "easy",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 10 关 · 6×6",
      "nameEn": "Level 10 · 6×6",
      "puzzle": "000106063002632014040620010060300000",
      "solution": "425136163452632514541623214365356241"
    },
    {
      "level": 11,
      "diff": "medium",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 11 关 · 6×6",
      "nameEn": "Level 11 · 6×6",
      "puzzle": "013000600031501002004000306024100600",
      "solution": "413265625431561342234516356124142653"
    },
    {
      "level": 12,
      "diff": "medium",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 12 关 · 6×6",
      "nameEn": "Level 12 · 6×6",
      "puzzle": "004603000050065400040000000520020346",
      "solution": "254613613254165432342165436521521346"
    },
    {
      "level": 13,
      "diff": "medium",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 13 关 · 6×6",
      "nameEn": "Level 13 · 6×6",
      "puzzle": "510000002060403100000300650043004000",
      "solution": "516432342561423156165324651243234615"
    },
    {
      "level": 14,
      "diff": "medium",
      "size": 6,
      "boxR": 2,
      "boxC": 3,
      "nameZh": "第 14 关 · 6×6",
      "nameEn": "Level 14 · 6×6",
      "puzzle": "000630005000050120000004001040026000",
      "solution": "142635365412654123213564531246426351"
    },
    {
      "level": 15,
      "diff": "medium",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 15 关 · 9×9",
      "nameEn": "Level 15 · 9×9",
      "puzzle": "020534008730698520485200309000812006600040830158063090849307005203400980000009040",
      "solution": "926534178731698524485271369394812756672945831158763492849327615213456987567189243"
    },
    {
      "level": 16,
      "diff": "medium",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 16 关 · 9×9",
      "nameEn": "Level 16 · 9×9",
      "puzzle": "000600712170008063634001085041079006700080120006010070027894600005007298918205000",
      "solution": "589643712172958463634721985241579836753486129896312574327894651465137298918265347"
    },
    {
      "level": 17,
      "diff": "medium",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 17 关 · 9×9",
      "nameEn": "Level 17 · 9×9",
      "puzzle": "907400620001007000340001987090600008700500246002008300100320060034700500256894173",
      "solution": "987453621621987435345261987593642718718539246462178359179325864834716592256894173"
    },
    {
      "level": 18,
      "diff": "medium",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 18 关 · 9×9",
      "nameEn": "Level 18 · 9×9",
      "puzzle": "800407100007903000040080007034102680000604020276030014009800371080001269300760008",
      "solution": "892457136657913842143286597934172685518694723276538914469825371785341269321769458"
    },
    {
      "level": 19,
      "diff": "medium",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 19 关 · 9×9",
      "nameEn": "Level 19 · 9×9",
      "puzzle": "075300208063020075208075603000031002300008050000000036034007009021509360680010000",
      "solution": "175396248963824175248175693456731982392648751817952436534267819721589364689413527"
    },
    {
      "level": 20,
      "diff": "medium",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 20 关 · 9×9",
      "nameEn": "Level 20 · 9×9",
      "puzzle": "070410839410700000005000004036054000000020390020960451000209040054070900080540170",
      "solution": "672415839413798625895632714936154287541827396728963451167289543254371968389546172"
    },
    {
      "level": 21,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 21 关 · 9×9",
      "nameEn": "Level 21 · 9×9",
      "puzzle": "001020890500400700720800000300675208070000300012300060083260400150904682000000070",
      "solution": "461723895538491726729856134394675218675182349812349567983267451157934682246518973"
    },
    {
      "level": 22,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 22 关 · 9×9",
      "nameEn": "Level 22 · 9×9",
      "puzzle": "090608003000210090620300810100009080302060100700102000965740328000000000000980470",
      "solution": "591678243837214596624395817156439782342867159789152634965741328478523961213986475"
    },
    {
      "level": 23,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 23 关 · 9×9",
      "nameEn": "Level 23 · 9×9",
      "puzzle": "008004000006070038310050020094080360007403800030000401400000000603549080075000640",
      "solution": "758234916246971538319856724194782365567413892832695471481367259623549187975128643"
    },
    {
      "level": 24,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 24 关 · 9×9",
      "nameEn": "Level 24 · 9×9",
      "puzzle": "610890004050000000000540129009050087000604000400000560045900816083000970000710000",
      "solution": "612893754954127638837546129369251487571684293428379561745932816183465972296718345"
    },
    {
      "level": 25,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 25 关 · 9×9",
      "nameEn": "Level 25 · 9×9",
      "puzzle": "060000713308010000100936850080650100400000090600492000000029608000000400000780005",
      "solution": "965248713348517269172936854789653142423871596651492387534129678897365421216784935"
    },
    {
      "level": 26,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 26 关 · 9×9",
      "nameEn": "Level 26 · 9×9",
      "puzzle": "070200000080745321500000600260800007000004008008003500020068000614090000007002040",
      "solution": "471236859986745321532189674263851497795624138148973562329468715614597283857312946"
    },
    {
      "level": 27,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 27 关 · 9×9",
      "nameEn": "Level 27 · 9×9",
      "puzzle": "000100000508704000006005907030000002205370004870020030000456003140080070000000009",
      "solution": "397162548528794361416835927931648752265371894874529136789456213142983675653217489"
    },
    {
      "level": 28,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 28 关 · 9×9",
      "nameEn": "Level 28 · 9×9",
      "puzzle": "900204006003090504000010000037060800009000013541008000680320050000001080000000400",
      "solution": "958274136123896574476513298237169845869452713541738629684327951795641382312985467"
    },
    {
      "level": 29,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 29 关 · 9×9",
      "nameEn": "Level 29 · 9×9",
      "puzzle": "023560000900300000800000450000200000000006705001075020000140590000902370002000010",
      "solution": "723564981954381267816729453675293148289416735431875629367148592148952376592637814"
    },
    {
      "level": 30,
      "diff": "hard",
      "size": 9,
      "boxR": 3,
      "boxC": 3,
      "nameZh": "第 30 关 · 9×9",
      "nameEn": "Level 30 · 9×9",
      "puzzle": "000000000950074000081000300090000000700201003000900025073100098610009070000050000",
      "solution": "237518649956374281481692357392765814745281963168943725573126498614839572829457136"
    }
  ];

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
    const reqLevel = Math.max(0, Math.min(LEVELS_30.length, Math.floor(Number(ctx.config.level) || 0)));
    const tier = Math.max(1, Math.min(5, Number(ctx.config.tier) || 1));
    const lvObj = reqLevel > 0 ? LEVELS_30[reqLevel - 1] : null;
    const DIFF_LABEL = {
      easy: { zh: '低级', en: 'Easy' },
      medium: { zh: '中级', en: 'Medium' },
      hard: { zh: '高级', en: 'Hard' }
    };
    const tierSpec = lvObj
      ? {
          size: lvObj.size,
          boxR: lvObj.boxR,
          boxC: lvObj.boxC,
          labelZh: `数独 · ${DIFF_LABEL[lvObj.diff].zh} Lv.${lvObj.level}（${lvObj.size}×${lvObj.size}）`,
          labelEn: `Sudoku · ${DIFF_LABEL[lvObj.diff].en} Lv.${lvObj.level} (${lvObj.size}×${lvObj.size})`,
          puzzles: [lvObj]
        }
      : (PUZZLE_TIERS[tier] || PUZZLE_TIERS[1]);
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
              level: reqLevel || undefined,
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
          ${reqLevel > 0 ? '' : `<button type="button" class="mg-btn" id="mg-sdk-switch">🔀 ${isEn ? 'Switch Board' : '换一盘'}</button>`}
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
        LEVELS_30,
        getCandidates,
        findConflicts,
        isSolved,
        findLogicalHint
      }
    });
  }
})(window);
