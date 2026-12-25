(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});

  const GAME_SCRIPTS = {
    'go-beginner': 'minigames/go-beginner.js',
    'chess': 'minigames/chess-game.js',
    'chakra-breathing': 'minigames/chakra-breathing.js?v=20261213-ckui6',
    'sudoku': 'minigames/sudoku-game.js',
    'pitch-melody': 'minigames/pitch-melody.js?v=20261221-pm1',
    'color-tangram': 'minigames/color-tangram.js',
    'klotski-slide': 'minigames/klotski-slide.js',
    'pipe-network': 'minigames/pipe-network.js',
    'bridge-architect': 'minigames/bridge-architect.js?v=20261213-bridge1',
    'rule-weaver': 'minigames/rule-weaver.js?v=20261213-rw1',
    'illusion-spire': 'minigames/illusion-spire.js?v=20261213-is2'
  };

  /**
   * Stage 3 (stageIndex: 2) interactive minigame assignments across 10 worlds (26 NPCs):
   * - Stop 01 Wind Valley (ghibli-valley): Go T1 (npc_scholar), Sudoku T1 (npc_engineer), Klotski T1 (npc_herbalist)
   * - Stop 02 Peach Blossom Valley (taohuagu): Pitch T1 (npc_thg_bard), Tangram T1 (npc_thg_fairy), Pipe T1 (npc_thg_angler)
   * - Stop 03 Dragon Masters World: Go T2 (npc_drg_trainer), Pitch T2 (npc_drg_flute)
   * - Stop 04 Van Gogh Starry Town: Tangram T2 (npc_vg_colorist), Sudoku T2 (npc_vg_postman)
   * - Stop 05 Qingming Scroll: Go T3 (npc_qm_teamaster), Sudoku T3 (npc_qm_apothecary), Pipe T2 (npc_qm_boatman)
   * - Stop 09 Hongyadong: Klotski T2 (npc_hyd_mo)
   * - Stop 10 Egypt Giza: Go T3 (npc_egy_astronomer), Sudoku T3 (npc_egy_mason), Klotski T3 (npc_egy_archaeologist)
   * - Stop 11 Mars World: Pitch T3 (npc_mrs_elder), Tangram T3 (npc_mrs_observer), Pipe T3 (npc_mrs_botanist)
   * - Stop 12 Rainbow Crystal World: Pitch T4 (npc_rc_heart), Tangram T4 (npc_rc_crown)
   * - Stop 13 Celestial Palace: Go T4 (npc_cel_meditator), Sudoku T4 (npc_cel_envoy), Klotski T4 (npc_cel_vault), Pipe T4 (npc_cel_alchemy)
   */
  const STAGE_MINIGAMES = {
    // Stop 01: Wind Valley (ghibli-valley.html) — Go & Sudoku Tier 1
    npc_scholar: {
      stageIndex: 2,
      gameId: 'go-beginner',
      icon: '⚫',
      title: '第 3 阶 · 初阶围棋实战：气与提子',
      titleEn: 'Stage 3 · Beginner Go: Liberties & Capture',
      config: { tier: 1 }
    },
    npc_engineer: {
      stageIndex: 2,
      gameId: 'sudoku',
      icon: '🔢',
      title: '第 3 阶 · 风车齿轮 4×4 数独',
      titleEn: 'Stage 3 · Windmill Gear 4×4 Sudoku',
      config: { tier: 1 }
    },

    // Stop 02: Peach Blossom Valley (taohuagu.html) — Art & Music Tier 1
    npc_thg_bard: {
      stageIndex: 2,
      gameId: 'pitch-melody',
      icon: '🎵',
      title: '第 3 阶 · 听瀑辨音：五声琴韵记谱',
      titleEn: 'Stage 3 · Guqin Pentatonic Ear Training',
      config: { tier: 1, timbre: 'guqin' }
    },
    npc_thg_fairy: {
      stageIndex: 2,
      gameId: 'color-tangram',
      icon: '🧩',
      title: '第 3 阶 · 彩色七巧板：桃林几何构图',
      titleEn: 'Stage 3 · Blossom Color Tangram',
      config: { tier: 1 }
    },

    // Stop 03: Dragon Masters World — Go Tier 2 & Dragon Flute Pitch Tier 2
    npc_drg_trainer: {
      stageIndex: 2,
      gameId: 'go-beginner',
      icon: '⚫',
      title: '第 3 阶 · 中阶围棋：7×7 战术吃子棋',
      titleEn: 'Stage 3 · Go Tactics: 7×7 Capture Trial',
      config: { tier: 2 }
    },
    npc_drg_flute: {
      stageIndex: 2,
      gameId: 'pitch-melody',
      icon: '🪈',
      title: '第 3 阶 · 龙笛清音：七声音阶记谱',
      titleEn: 'Stage 3 · Dragon Flute C-Major Ear Training',
      config: { tier: 2, timbre: 'flute' }
    },

    // Stop 04: Van Gogh Starry Town — Color Tangram Tier 2 & Postman Sudoku Tier 2
    npc_vg_colorist: {
      stageIndex: 2,
      gameId: 'color-tangram',
      icon: '🧩',
      title: '第 3 阶 · 阿尔勒彩色七巧板',
      titleEn: 'Stage 3 · Arles Stained-Glass Tangram',
      config: { tier: 2 }
    },
    npc_vg_postman: {
      stageIndex: 2,
      gameId: 'sudoku',
      icon: '🔢',
      title: '第 3 阶 · 星空邮路 6×6 数独',
      titleEn: 'Stage 3 · Starry Post Route 6×6 Sudoku',
      config: { tier: 2 }
    },

    // Stop 05: Qingming Scroll — Go & Sudoku Tier 3
    npc_qm_teamaster: {
      stageIndex: 2,
      gameId: 'go-beginner',
      icon: '⚫',
      title: '第 3 阶 · 宋韵手谈：9×9 吃子棋（先提 3 子胜）',
      titleEn: 'Stage 3 · Song Dynasty 9×9 Capture Go (First to 3)',
      config: { tier: 3 }
    },
    npc_qm_apothecary: {
      stageIndex: 2,
      gameId: 'sudoku',
      icon: '🔢',
      title: '第 3 阶 · 百草药柜 6×6 进阶数独',
      titleEn: 'Stage 3 · Apothecary 6×6 Advanced Sudoku',
      config: { tier: 3 }
    },

    // Stop 10: Egypt Giza — Go & Sudoku Tier 3
    npc_egy_astronomer: {
      stageIndex: 2,
      gameId: 'go-beginner',
      icon: '⚫',
      title: '第 3 阶 · 星历棋阵：9×9 围棋（先提 3 子胜）',
      titleEn: 'Stage 3 · Astral 9×9 Capture Go (First to 3)',
      config: { tier: 3 }
    },
    npc_egy_mason: {
      stageIndex: 2,
      gameId: 'sudoku',
      icon: '🔢',
      title: '第 3 阶 · 黄金比例 6×6 进阶数独',
      titleEn: 'Stage 3 · Golden Ratio 6×6 Advanced Sudoku',
      config: { tier: 3 }
    },

    // Stop 11: Mars World — Pitch Melody & Color Tangram Tier 3
    npc_mrs_elder: {
      stageIndex: 2,
      gameId: 'pitch-melody',
      icon: '🎵',
      title: '第 3 阶 · 星澜共振：十二半音阶记谱',
      titleEn: 'Stage 3 · Starlight Resonance: Chromatic Ear Training',
      config: { tier: 3, timbre: 'crystal' }
    },
    npc_mrs_observer: {
      stageIndex: 2,
      gameId: 'color-tangram',
      icon: '🧩',
      title: '第 3 阶 · 火星晶矿彩色七巧板',
      titleEn: 'Stage 3 · Martian Crystal Color Tangram',
      config: { tier: 3 }
    },

    // Stop 12: Rainbow Crystal World — Pitch Melody & Color Tangram Tier 4
    npc_rc_heart: {
      stageIndex: 2,
      gameId: 'pitch-melody',
      icon: '💎',
      title: '第 3 阶 · 七彩心轮：高阶半音阶记谱',
      titleEn: 'Stage 3 · Heart Chakra Tier 4: Extended Ear Training',
      config: { tier: 4, timbre: 'crystal' }
    },
    npc_rc_crown: {
      stageIndex: 2,
      gameId: 'color-tangram',
      icon: '🧩',
      title: '第 3 阶 · 七彩顶轮高阶七巧板',
      titleEn: 'Stage 3 · Crown Prism Tier 4 Tangram',
      config: { tier: 4 }
    },

    // Stop 13: Celestial Palace — Go & Sudoku Tier 4
    npc_cel_meditator: {
      stageIndex: 2,
      gameId: 'go-beginner',
      icon: '⚫',
      title: '第 3 阶 · 九霄手谈：9×9 天元围棋（先提 4 子胜）',
      titleEn: 'Stage 3 · Celestial 9×9 Capture Go (First to 4)',
      config: { tier: 4 }
    },
    npc_cel_envoy: {
      stageIndex: 2,
      gameId: 'sudoku',
      icon: '🔢',
      title: '第 3 阶 · 星宿天盘 9×9 标准数独',
      titleEn: 'Stage 3 · Astral Chart 9×9 Sudoku',
      config: { tier: 4 }
    },

    // Klotski Sliding Puzzle (Tiers 1–4)
    npc_herbalist: {
      stageIndex: 2,
      gameId: 'klotski-slide',
      icon: '🧱',
      title: '第 3 阶 · 药箱出库：初阶华容道',
      titleEn: 'Stage 3 · Herb Crate Klotski (Intro)',
      config: { tier: 1 }
    },
    npc_hyd_mo: {
      stageIndex: 2,
      gameId: 'klotski-slide',
      icon: '🧱',
      title: '第 3 阶 · 榫卯木匣：中阶华容道',
      titleEn: 'Stage 3 · Mortise Wood Klotski',
      config: { tier: 2 }
    },
    npc_egy_archaeologist: {
      stageIndex: 2,
      gameId: 'klotski-slide',
      icon: '🧱',
      title: '第 3 阶 · 密室巨石：进阶华容道',
      titleEn: 'Stage 3 · Pyramid Chamber Klotski',
      config: { tier: 3 }
    },
    npc_cel_vault: {
      stageIndex: 2,
      gameId: 'klotski-slide',
      icon: '🧱',
      title: '第 3 阶 · 藏宝天机锁：大师华容道',
      titleEn: 'Stage 3 · Celestial Vault Klotski',
      config: { tier: 4 }
    },

    // Open-Ended Pipe Network Hydraulics (Tiers 1–4)
    npc_thg_angler: {
      stageIndex: 2,
      gameId: 'pipe-network',
      icon: '🔧',
      title: '第 3 阶 · 溪水分流：管径与水量工程',
      titleEn: 'Stage 3 · Creek Hydraulics: Pipe Sizing & Splitting',
      config: { tier: 1 }
    },
    npc_qm_boatman: {
      stageIndex: 2,
      gameId: 'pipe-network',
      icon: '🔧',
      title: '第 3 阶 · 汴河双色水渠：绕道与跨桥工程',
      titleEn: 'Stage 3 · Dual-Color Canal Engineering',
      config: { tier: 2 }
    },
    npc_mrs_botanist: {
      stageIndex: 2,
      gameId: 'pipe-network',
      icon: '🔧',
      title: '第 3 阶 · 火星生态闭环供水管网',
      titleEn: 'Stage 3 · Mars Bio-Dome Pipe Network',
      config: { tier: 3 }
    },
    npc_cel_alchemy: {
      stageIndex: 2,
      gameId: 'pipe-network',
      icon: '🔧',
      title: '第 3 阶 · 瑶池三色灵液管网总控',
      titleEn: 'Stage 3 · Three-Stream Elixir Pipe Network',
      config: { tier: 4 }
    }
  };

  // Each age gets five of the arcade's 30 levels. The stop and the hero's
  // progress within the voyage select a board without ever gating travel.
  function registerVoyageTrials(worlds) {
    for (const [stop, npcs] of Object.values(worlds).entries()) {
      for (const npc of npcs) {
        STAGE_MINIGAMES[npc.id] = { ...npc.minigame, stop };
      }
    }
  }
  if (RPG.VoyageTrials) registerVoyageTrials(RPG.VoyageTrials);

  const registry = new Map();
  const loadingPromises = new Map();

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('ghibli-minigame-styles')) return;
    const style = document.createElement('style');
    style.id = 'ghibli-minigame-styles';
    style.textContent = `
      .mg-root {
        --mg-bg: rgba(255, 250, 238, 0.9);
        --mg-surface: #fffdf7;
        --mg-border: rgba(164, 124, 68, 0.36);
        --mg-text: #312314;
        --mg-muted: #745d42;
        --mg-tip-bg: rgba(246, 234, 206, 0.85);
        --mg-tip-border: rgba(186, 134, 58, 0.42);
        --mg-btn-bg: #f6ebd4;
        --mg-btn-border: rgba(154, 118, 66, 0.38);
        --mg-btn-text: #3a2a17;
        --mg-btn-hover: #ecdbb5;
        --mg-accent: #2d8a56;
        --mg-accent-2: #3ca86a;
        --mg-cell-bg: #fffdf8;
        --mg-cell-given: #f1e6ce;
        --mg-cell-sel: #fde68a;
        --mg-cell-peer: #fbf2da;
        --mg-cell-match: #dbeafe;
        --mg-cell-err: #fee2e2;
        font-family: inherit;
        color: var(--mg-text);
        background: var(--mg-bg);
        border: 1.5px solid var(--mg-border);
        border-radius: 14px;
        padding: 12px 13px;
        user-select: none;
      }
      .mg-root.mg-theme-dark {
        --mg-bg: rgba(15, 23, 42, 0.72);
        --mg-surface: rgba(30, 41, 59, 0.88);
        --mg-border: rgba(255, 255, 255, 0.2);
        --mg-text: #f8fafc;
        --mg-muted: #cbd5e1;
        --mg-tip-bg: rgba(30, 58, 138, 0.28);
        --mg-tip-border: rgba(125, 211, 252, 0.38);
        --mg-btn-bg: rgba(255, 255, 255, 0.1);
        --mg-btn-border: rgba(255, 255, 255, 0.22);
        --mg-btn-text: #f1f5f9;
        --mg-btn-hover: rgba(255, 255, 255, 0.2);
        --mg-cell-bg: rgba(15, 23, 42, 0.86);
        --mg-cell-given: rgba(51, 65, 85, 0.88);
        --mg-cell-sel: rgba(217, 119, 6, 0.45);
        --mg-cell-peer: rgba(51, 65, 85, 0.55);
        --mg-cell-match: rgba(37, 99, 235, 0.36);
        --mg-cell-err: rgba(220, 38, 38, 0.38);
      }
      .mg-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }
      .mg-title {
        font-size: 14.5px;
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .mg-badges {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
      }
      .mg-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: var(--mg-btn-bg);
        border: 1px solid var(--mg-btn-border);
        color: var(--mg-text);
      }
      .mg-badge.success {
        background: rgba(16, 185, 129, 0.22);
        border-color: rgba(52, 211, 153, 0.5);
        color: #10b981;
      }
      .mg-theme-dark .mg-badge.success { color: #a7f3d0; }
      .mg-mentor-tip {
        padding: 8px 11px;
        border-radius: 10px;
        background: var(--mg-tip-bg);
        border: 1px solid var(--mg-tip-border);
        font-size: 12.5px;
        line-height: 1.5;
        font-weight: 600;
        color: var(--mg-text);
        margin-bottom: 10px;
      }
      .mg-progress-bar {
        height: 6px;
        border-radius: 999px;
        background: var(--mg-btn-bg);
        overflow: hidden;
        margin-bottom: 9px;
        border: 1px solid var(--mg-border);
      }
      .mg-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #34d399, #10b981);
        transition: width 0.25s ease;
      }
      .mg-toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
        justify-content: center;
        margin-top: 9px;
      }
      .mg-btn {
        appearance: none;
        border: 1px solid var(--mg-btn-border);
        background: var(--mg-btn-bg);
        color: var(--mg-btn-text);
        border-radius: 9px;
        padding: 6px 11px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.14s ease, transform 0.12s ease, border-color 0.14s ease;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .mg-btn:hover:not(:disabled) {
        background: var(--mg-btn-hover);
        transform: translateY(-1px);
      }
      .mg-btn:disabled { opacity: 0.48; cursor: not-allowed; }
      .mg-btn.active {
        border-color: #f59e0b;
        box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.28);
      }
      .mg-btn.primary {
        border-color: rgba(52, 211, 153, 0.55);
        background: linear-gradient(135deg, #16a34a, #059669);
        color: #ffffff;
      }
      .mg-btn.primary:hover:not(:disabled) {
        background: linear-gradient(135deg, #15803d, #047857);
      }
      .mg-loading {
        padding: 28px 14px;
        text-align: center;
        font-size: 13px;
        font-weight: 700;
        color: var(--mg-muted);
      }
      .mg-stage-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      @media (max-width: 600px) {
        .mg-root { padding: 9px 10px; }
        .mg-btn { padding: 5px 9px; font-size: 11.5px; }
      }
    `;
    document.head.appendChild(style);
  }

  function register(gameId, def) {
    if (!gameId || !def || typeof def.mount !== 'function') return;
    registry.set(gameId, def);
  }

  function getGame(gameId) {
    return registry.get(gameId) || null;
  }

  function ensureLoaded(gameId) {
    if (registry.has(gameId)) return Promise.resolve(registry.get(gameId));
    if (loadingPromises.has(gameId)) return loadingPromises.get(gameId);

    const src = GAME_SCRIPTS[gameId];
    if (!src) return Promise.reject(new Error(`Unknown minigame: ${gameId}`));

    const p = new Promise((resolve, reject) => {
      if (typeof document === 'undefined') {
        reject(new Error('No document to load minigame script'));
        return;
      }
      const existing = document.querySelector(`script[data-minigame-id="${gameId}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(registry.get(gameId)));
        existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)));
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.dataset.minigameId = gameId;
      script.onload = () => {
        const mod = registry.get(gameId);
        if (mod) resolve(mod);
        else reject(new Error(`Minigame ${gameId} did not call MiniGames.register()`));
      };
      script.onerror = () => {
        loadingPromises.delete(gameId);
        reject(new Error(`Failed to load script ${src}`));
      };
      document.body.appendChild(script);
    });

    loadingPromises.set(gameId, p);
    return p;
  }

  function getStageMinigame(npcId, stageIndex) {
    const spec = getNpcMinigame(npcId);
    if (!spec) return null;
    if (Number(stageIndex) !== Number(spec.stageIndex)) return null;
    return spec;
  }

  function getNpcMinigame(npcId) {
    const spec = STAGE_MINIGAMES[npcId];
    if (!spec || spec.stop === undefined) return spec || null;
    const store = RPG.PlayerStore;
    const age = Math.max(10, Math.min(15, Math.round(store?.getPlayerAge?.() || 11)));
    const level = Number(store?.getState?.()?.level) || 1;
    const bonus = level >= 150 ? 2 : level >= 130 ? 1 : 0;
    return { ...spec, config: { level: 1 + (age - 10) * 5 + spec.stop + bonus } };
  }

  function mount(container, gameId, ctx = {}) {
    if (!container) return { destroy() {} };
    injectStyles();

    let destroyed = false;
    let innerHandle = null;
    const isEn = ctx.lang === 'en';
    const themeCls = ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light';

    container.innerHTML = `<div class="mg-root ${themeCls}"><div class="mg-loading">⏳ ${isEn ? 'Loading interactive challenge...' : '正在铺开益智棋盘与工具...'}</div></div>`;

    ensureLoaded(gameId)
      .then((def) => {
        if (destroyed) return;
        const normalizedCtx = {
          lang: isEn ? 'en' : 'zh',
          isEn,
          theme: ctx.theme === 'dark' ? 'dark' : 'light',
          age: Number(ctx.age) || 11,
          config: ctx.config || {},
          freePlay: Boolean(ctx.freePlay),
          npcId: ctx.npcId || '',
          npcName: ctx.npcName || '',
          onWin: result => { if (!destroyed && typeof ctx.onWin === 'function') ctx.onWin(result); },
          onHint: typeof ctx.onHint === 'function' ? ctx.onHint : () => {},
          onExit: typeof ctx.onExit === 'function' ? ctx.onExit : () => {},
          onToast: typeof ctx.onToast === 'function' ? ctx.onToast : () => {}
        };
        container.innerHTML = '';
        innerHandle = def.mount(container, normalizedCtx) || null;
      })
      .catch((err) => {
        if (destroyed) return;
        container.innerHTML = `
          <div class="mg-root ${themeCls}">
            <div class="mg-mentor-tip">⚠️ ${isEn ? 'Unable to load this minigame right now.' : '暂时无法加载该小游戏，请切换原文字试炼或稍后重试。'}</div>
          </div>
        `;
        if (typeof console !== 'undefined' && console.warn) {
          console.warn('[MiniGames] load failed:', err);
        }
      });

    return {
      destroy() {
        destroyed = true;
        if (innerHandle && typeof innerHandle.destroy === 'function') {
          try { innerHandle.destroy(); } catch (_) {}
        }
        innerHandle = null;
        if (container) container.innerHTML = '';
      }
    };
  }

  RPG.MiniGames = {
    GAME_SCRIPTS,
    STAGE_MINIGAMES,
    registerVoyageTrials,
    register,
    getGame,
    ensureLoaded,
    getStageMinigame,
    getNpcMinigame,
    mount
  };
})(window);
