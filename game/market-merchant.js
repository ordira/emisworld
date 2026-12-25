(function (global) {
  'use strict';

  // Captured while this file executes, so the theme manager can be found
  // relative to it on any page (world pages don't load it themselves).
  const SELF_SRC = (global.document && global.document.currentScript && global.document.currentScript.src) || '';

  /* ------------------------------------------------------------------
     Merchants per world · keep greetings to one short line.
     ------------------------------------------------------------------ */
  const MAP_MERCHANTS = {
    'ghibli-valley': { icon: '🏮', name: '锦云集市贩子', nameEn: 'Breeze Bazaar', greeting: '河畔集市，欢迎光临！', greetingEn: 'Welcome to the riverside bazaar!' },
    'taohuagu': { icon: '🌸', name: '桃花溪灵商', nameEn: 'Peach Blossom Shop', greeting: '桃花开了，来补给吧！', greetingEn: 'Fresh supplies under the peach trees!' },
    'hongyadong': { icon: '🏮', name: '洪崖灯市货郎', nameEn: 'Lantern Trader', greeting: '灯火之下，好货多多！', greetingEn: 'Lantern-lit deals, all night long!' },
    'qingming-shanghe-tu': { icon: '🏯', name: '汴京虹桥商贾', nameEn: 'Rainbow Bridge Shop', greeting: '虹桥市集，百货齐全！', greetingEn: 'Everything you need at Rainbow Bridge!' },
    'celestial-palace': { icon: '☁️', name: '云霄天宫仙商', nameEn: 'Sky Palace Shop', greeting: '仙市开张，勇者请进！', greetingEn: 'The sky market is open, hero!' },
    'oriental-cyberpunk-world': { icon: '🤖', name: '霓虹赛博黑市商', nameEn: 'Neon Broker', greeting: '霓虹黑市，现货直供。', greetingEn: 'Neon deals, straight from the grid.' },
    'candy-clay-world': { icon: '🍬', name: '糖果黏土甜品商', nameEn: 'Candy Clay Shop', greeting: '甜甜的集市开张啦！', greetingEn: 'The sweetest shop in town!' },
    'chocolate-world': { icon: '🍫', name: '可可工坊商人', nameEn: 'Cocoa Atelier', greeting: '可可工坊，随买随用！', greetingEn: 'Cocoa-fresh supplies!' },
    'dragon-masters-world': { icon: '🐉', name: '驯龙峡谷军需官', nameEn: 'Dragon Quartermaster', greeting: '驯龙前哨，龙族特供！', greetingEn: 'Dragon-grade gear, right here!' },
    'egypt-giza-world': { icon: '🐪', name: '吉萨金字塔商旅', nameEn: 'Giza Caravan', greeting: '沙漠商队到站啦！', greetingEn: 'The desert caravan has arrived!' },
    'fairy-cloud-castle': { icon: '🧚', name: '云端仙堡妖精商', nameEn: 'Cloud Fairy Shop', greeting: '云端小铺，魔法满满！', greetingEn: 'Magic goods from above the clouds!' },
    'forest-magic-cottage': { icon: '🍄', name: '密林小屋药商', nameEn: 'Cottage Herbalist', greeting: '林间小屋，草药飘香。', greetingEn: 'Herbs fresh from the forest!' },
    'mars-world': { icon: '🚀', name: '火星赤岩补给官', nameEn: 'Mars Supply Post', greeting: '火星补给站，欢迎！', greetingEn: 'Welcome to the Mars supply post!' },
    'rainbow-crystal-world': { icon: '💎', name: '虹彩水晶矿商', nameEn: 'Crystal Lapidary', greeting: '水晶矿铺，闪闪发光！', greetingEn: 'Crystals that sparkle and shine!' },
    'van-gogh-world': { icon: '🎨', name: '星空小镇画坊商', nameEn: 'Starry Town Shop', greeting: '星空夜市，开张啦！', greetingEn: 'The starry night market is open!' },
    'atlantis-world': { icon: '🐚', name: '亚特兰蒂斯珠商', nameEn: 'Abyssal Pearl Trader', greeting: '水下七百五十米，深海奇珍任挑！', greetingEn: '750 m below the waves — deep-sea supplies!' },
    'lava-crystal-world': { icon: '💎', name: '琥珀矿镇晶铺', nameEn: 'Amber Town Crystal Shop', greeting: '第一次见到来自石头外面的客人！', greetingEn: 'Our first visitor from beyond the rock!' },
    'alpha-world': { icon: '🌱', name: '翠叶集市', nameEn: 'Leaf Market', greeting: '听听叶片里收藏的风声吧。', greetingEn: 'Listen to the wind caught in these leaves.' }
  };

  const BUY_CATALOG = {
    herbs: [
      'herb_heal', 'herb_mint', 'herb_bell',
      'herb_peach_dew', 'herb_dragon_grass', 'herb_cyber_cell', 'herb_magma_flower', 'herb_cloud_lotus',
      'herb_moonwake', 'herb_emberheart', 'herb_starbreath'
    ],
    essences: ['essence_metal', 'essence_wood', 'essence_water', 'essence_fire', 'essence_earth'],
    crystals: ['crystal_arcane', 'crystal_star', 'crystal_dragon', 'crystal_elf', 'crystal_pyro', 'crystal_celestial'],
    materials: [
      'beast_crystal', 'wolf_pelt', 'bear_amber', 'stag_antler',
      'petal_essence', 'drake_scale',
      'cyber_chip', 'mars_shard', 'crystal_prism_core', 'cloud_feather'
    ],
    gear: ['wp_merchant_katana', 'acc_merchant_amulet', 'wp_jade_spear', 'wp_star_greatsword', 'top_amber_plate', 'pants_star_cuisses', 'boot_wing_sandals', 'fly_wind_wings', 'acc_star_circlet']
  };

  const WORLD_ORIGIN_LABELS = {
    'ghibli-valley': { icon: '🌬️', zh: '风之河谷', en: 'Wind Valley' },
    'taohuagu': { icon: '🌸', zh: '十里桃花谷', en: 'Peach Valley' },
    'dragon-masters-world': { icon: '🐉', zh: '驯龙世界', en: 'Dragon World' },
    'oriental-cyberpunk-world': { icon: '🌆', zh: '东方赛博', en: 'Cyberpunk 2076' },
    'egypt-giza-world': { icon: '🔺', zh: '埃及吉萨', en: 'Giza Pyramids' },
    'mars-world': { icon: '🚀', zh: '火星红岩', en: 'Mars Base' },
    'rainbow-crystal-world': { icon: '💎', zh: '七彩水晶', en: 'Crystal World' },
    'celestial-palace': { icon: '☁️', zh: '九霄天宫', en: 'Celestial Palace' },
    'atlantis-world': { icon: '🌊', zh: '亚特兰蒂斯海沟', en: 'Atlantis Trench' },
    'lava-crystal-world': { icon: '💎', zh: '熔岩晶洞', en: 'Lava Crystal Cavern' },
    'alpha-world': { icon: '🌱', zh: '阿尔法星球', en: 'Planet Alpha' }
  };

  /* All UI words live here (edit freely). */
  const STR = {
    en: {
      buy: '🛒 Buy', sell: '💰 Sell · ½ price',
      cats: { herbs: '🌿 Herbs', essences: '✨ Essences', crystals: '💎 Crystals', materials: '🐾 Loot', gear: '🛡️ Gear' },
      buyBtn: 'Buy', owned: '✓ Owned', newWorld: '🔒 New world', needLv: (lv) => `🔒 Lv.${lv}`,
      inBag: 'In your bag', each: 'each', sell1: 'Sell 1', sellAll: (g) => `All +${g}`, sellGear: 'Sell',
      hidden: (n) => `🔒 Locked items (${n})`, hiddenTip: 'Find a new world to unlock',
      nothing: 'Nothing to sell yet', nothingSub: 'Quest items and worn gear stay with you.',
      noGear: 'Gear list not loaded on this page.',
      bought: (n, q, g) => `✓ ${n} ×${q}  −${g}💰`, boughtGear: (n) => `✓ ${n} added to your wardrobe`,
      sold: (q, g) => `✓ Sold ×${q}  +${g}💰`, soldGear: (g) => `✓ Gear sold  +${g}💰`,
      close: 'Close', refinable: 'Refinable', exclusive: 'Market only'
    },
    zh: {
      buy: '🛒 购买', sell: '💰 出售 · 半价',
      cats: { herbs: '🌿 草药', essences: '✨ 精魄', crystals: '💎 晶石', materials: '🐾 材料', gear: '🛡️ 装备' },
      buyBtn: '购买', owned: '✓ 已拥有', newWorld: '🔒 新世界', needLv: (lv) => `🔒 Lv.${lv}`,
      inBag: '背包里已有', each: '/个', sell1: '卖 1 个', sellAll: (g) => `全卖 +${g}`, sellGear: '出售',
      hidden: (n) => `🔒 未解锁物品（${n}）`, hiddenTip: '去新世界即可解锁',
      nothing: '暂时没有可卖的东西', nothingSub: '任务物品和穿着的装备不能卖。',
      noGear: '此页面未加载装备库。',
      bought: (n, q, g) => `✓ ${n} ×${q}  −${g}💰`, boughtGear: (n) => `✓ ${n} 已放进衣橱`,
      sold: (q, g) => `✓ 已售出 ×${q}  +${g}💰`, soldGear: (g) => `✓ 装备已售出  +${g}💰`,
      close: '关闭', refinable: '可炼化', exclusive: '集市限定'
    }
  };

  let styleInjected = false;
  let activeMapId = 'ghibli-valley';
  let activeMode = 'buy';
  let activeBuyCat = 'herbs';
  const hiddenExpanded = { herbs: false, materials: false };
  let toastTimer = null;
  let unsubscribeFn = null;

  function getRefs() {
    return {
      DATA: global.GHIBLI_RPG && global.GHIBLI_RPG.DATA,
      I18N: global.GHIBLI_RPG && global.GHIBLI_RPG.I18N,
      Store: global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore,
      EQUIP: global.GHIBLI_EQUIP,
      UITheme: global.GHIBLI_RPG && global.GHIBLI_RPG.UITheme
    };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  /** Pages that don't load the theme manager still get themed modals. */
  function ensureThemeManager() {
    if (typeof document === 'undefined') return;
    if (global.GHIBLI_RPG && global.GHIBLI_RPG.UITheme) return;
    if (document.getElementById('ui-theme-manager-js')) return;
    const root = SELF_SRC ? SELF_SRC.replace(/game\/market-merchant\.js(\?.*)?$/, '') : '';
    const s = document.createElement('script');
    s.id = 'ui-theme-manager-js';
    s.src = root + 'ui-themes/theme-manager.js';
    (document.head || document.documentElement).appendChild(s);
  }

  function injectStyles() {
    if (styleInjected || typeof document === 'undefined') return;
    styleInjected = true;
    const st = document.createElement('style');
    st.id = 'gm-market-styles';
    st.textContent = `
      /* ---- World HUD buttons (unchanged, live on 3D world pages) ---- */
      #ghibli-merchant-btn {
        position: fixed; right: 16px; bottom: 66px; z-index: 82;
        appearance: none; border: 1.5px solid rgba(255, 214, 108, 0.72); border-radius: 999px;
        padding: 9px 15px;
        background: linear-gradient(135deg, rgba(168, 48, 36, 0.92), rgba(212, 128, 32, 0.94));
        color: #fff9e6;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px; font-weight: 800; cursor: pointer;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34); backdrop-filter: blur(8px);
        transition: transform 0.16s ease, opacity 0.2s ease;
      }
      #ghibli-merchant-btn:hover { transform: translateY(-2px); }
      body.hud-hidden #ghibli-merchant-btn { opacity: 0; pointer-events: none; }
      #ghibli-world-boss-btn {
        position: fixed; right: 16px; bottom: 114px; z-index: 82;
        appearance: none; border: 1.5px solid rgba(212, 168, 255, 0.82); border-radius: 999px;
        padding: 9px 15px;
        background: linear-gradient(135deg, rgba(84, 38, 138, 0.94), rgba(146, 52, 118, 0.94));
        color: #fff9f2;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px; font-weight: 800; cursor: pointer;
        box-shadow: 0 8px 22px rgba(28, 10, 56, 0.42); backdrop-filter: blur(8px);
        transition: transform 0.16s ease, opacity 0.2s ease;
      }
      #ghibli-world-boss-btn:hover { transform: translateY(-2px); }
      body.hud-hidden #ghibli-world-boss-btn { opacity: 0; pointer-events: none; }

      /* ---- Market modal: shell layout is .ui-sheet* in ui-themes/ui-base.css ---- */
      #ghibli-merchant-modal .gm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
      #ghibli-merchant-modal .gm-item { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 14px 10px 10px; }
      #ghibli-merchant-modal .gm-item .ui-icon { width: 64px; height: 64px; font-size: 36px; }
      #ghibli-merchant-modal .gm-name { display: flex; align-items: center; justify-content: center; min-height: 2.5em; font-weight: 800; font-size: 13.5px; line-height: 1.25; }
      #ghibli-merchant-modal .gm-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
      #ghibli-merchant-modal .gm-tags:empty { display: none; }
      #ghibli-merchant-modal .gm-price { font-family: var(--ui-font-num); font-weight: 800; font-size: 15px; color: var(--gm-price-color, var(--ui-gold-ink)); }
      #ghibli-merchant-modal .gm-price small { font-size: 11px; opacity: 0.7; font-weight: 700; }
      #ghibli-merchant-modal .gm-actions { display: flex; gap: 6px; width: 100%; margin-top: auto; }
      #ghibli-merchant-modal .gm-actions .ui-btn { flex: 1 1 auto; padding-left: 6px; padding-right: 6px; }
      #ghibli-merchant-modal .gm-actions .ui-btn.is-qty { flex: 0 0 auto; min-width: 44px; }
      #ghibli-merchant-modal .gm-item.is-unlit .ui-icon { filter: grayscale(1); opacity: 0.5; }
      #ghibli-merchant-modal .gm-hidden-wrap { margin-top: 14px; }
      #ghibli-merchant-modal .gm-hidden-wrap:empty { display: none; }
      #ghibli-merchant-modal .gm-hidden-toggle { justify-content: space-between; }
      #ghibli-merchant-modal .gm-hidden-grid { margin-top: 10px; }
      #ghibli-merchant-modal .gm-wide { grid-column: 1 / -1; }
      @media (max-width: 560px) {
        #ghibli-merchant-modal .gm-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    ensureThemeManager();
    injectStyles();
    let modal = document.getElementById('ghibli-merchant-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'ghibli-merchant-modal';
    modal.className = 'ui-modal ui-scope';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="ui-modal-card ui-sheet gm-card" tabindex="-1">
        <header class="ui-sheet-head">
          <div class="ui-sheet-who">
            <div class="ui-icon ui-sheet-avatar" id="gm-avatar" aria-hidden="true">🏮</div>
            <div>
              <div class="ui-sheet-title" id="gm-title">Market</div>
              <div class="ui-sheet-sub" id="gm-sub"></div>
            </div>
          </div>
          <div class="ui-sheet-tools">
            <span class="ui-chip is-gold is-lg" id="gm-gold">💰 0</span>
            <span class="ui-chip is-lg" id="gm-level">⭐ 1</span>
            <span id="gm-theme"></span>
            <button type="button" class="ui-btn is-icon" id="gm-lang-btn">中</button>
            <button type="button" class="ui-btn is-icon" id="gm-close-btn" aria-label="Close">✕</button>
          </div>
        </header>
        <div class="ui-sheet-nav">
          <div class="ui-tabs is-big" id="gm-tabs" role="tablist"></div>
          <div class="ui-tabs" id="gm-subcats" role="tablist"></div>
        </div>
        <div class="ui-sheet-body">
          <div class="gm-grid" id="gm-grid"></div>
          <div class="gm-hidden-wrap" id="gm-hidden-wrap"></div>
        </div>
        <div class="ui-sheet-toast" id="gm-toast" role="status" aria-live="polite"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    modal.querySelector('#gm-close-btn').addEventListener('click', close);
    modal.querySelector('#gm-lang-btn').addEventListener('click', () => {
      const { I18N } = getRefs();
      if (I18N) {
        I18N.toggleLang();
        render();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) close();
    });
    return modal;
  }

  function flashToast(msg) {
    const el = document.getElementById('gm-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
  }

  function statChips(stats, isEn) {
    const s = stats || {};
    const out = [];
    if (s.atk) out.push(`<span class="ui-chip">⚔️ +${s.atk}</span>`);
    if (s.def) out.push(`<span class="ui-chip">🛡️ +${s.def}</span>`);
    if (s.maxHp) out.push(`<span class="ui-chip is-hp">❤️ +${s.maxHp}</span>`);
    if (s.maxMp) out.push(`<span class="ui-chip is-mp">💧 +${s.maxMp}</span>`);
    if (s.speed) out.push(`<span class="ui-chip">⚡ +${Math.round(s.speed * 100)}%</span>`);
    if (s.canFly) out.push(`<span class="ui-chip is-good">🪽 ${isEn ? 'Fly' : '飞行'}</span>`);
    return out.join('');
  }

  function render() {
    const modal = document.getElementById('ghibli-merchant-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    const { DATA, I18N, Store, EQUIP, UITheme } = getRefs();
    if (!DATA || !I18N || !Store) return;

    const lang = I18N.getLang();
    const isEn = lang === 'en';
    const T = isEn ? STR.en : STR.zh;
    const st = Store.getState();
    const merchant = MAP_MERCHANTS[activeMapId] || MAP_MERCHANTS['ghibli-valley'];

    modal.querySelector('#gm-avatar').textContent = merchant.icon || '🏮';
    modal.querySelector('#gm-title').textContent = I18N.pick(merchant, 'name', lang);
    modal.querySelector('#gm-sub').textContent = I18N.pick(merchant, 'greeting', lang);
    modal.querySelector('#gm-level').textContent = `⭐ Lv.${st.level}`;
    modal.querySelector('#gm-gold').textContent = `💰 ${st.gold}`;
    const langBtn = modal.querySelector('#gm-lang-btn');
    langBtn.textContent = isEn ? '中' : 'EN';
    langBtn.title = isEn ? '中文' : 'English';
    const closeBtn = modal.querySelector('#gm-close-btn');
    closeBtn.title = T.close;
    closeBtn.setAttribute('aria-label', T.close);
    if (UITheme) UITheme.mountPicker(modal.querySelector('#gm-theme'));

    modal.querySelector('#gm-tabs').innerHTML = `
      <button type="button" role="tab" class="ui-tab ${activeMode === 'buy' ? 'is-active' : ''}" data-gmmode="buy">${T.buy}</button>
      <button type="button" role="tab" class="ui-tab ${activeMode === 'sell' ? 'is-active' : ''}" data-gmmode="sell">${T.sell}</button>
    `;
    modal.querySelectorAll('[data-gmmode]').forEach((b) => {
      b.onclick = () => {
        activeMode = b.dataset.gmmode;
        render();
      };
    });

    const subEl = modal.querySelector('#gm-subcats');
    const gridEl = modal.querySelector('#gm-grid');
    const hiddenEl = modal.querySelector('#gm-hidden-wrap');
    if (hiddenEl) hiddenEl.innerHTML = '';

    if (activeMode === 'buy') {
      subEl.style.display = 'flex';
      subEl.innerHTML = Object.keys(BUY_CATALOG).map((id) => `
        <button type="button" role="tab" class="ui-tab ${activeBuyCat === id ? 'is-active' : ''}" data-gmbuycat="${id}">${T.cats[id]}</button>
      `).join('');
      subEl.querySelectorAll('[data-gmbuycat]').forEach((b) => {
        b.onclick = () => {
          activeBuyCat = b.dataset.gmbuycat;
          render();
        };
      });

      if (activeBuyCat === 'gear') {
        if (!EQUIP) {
          gridEl.innerHTML = `<div class="ui-empty gm-wide">${T.noGear}</div>`;
          return;
        }
        const owned = new Set(st.ownedEquip || []);
        gridEl.innerHTML = BUY_CATALOG.gear.map((eqId) => {
          const item = EQUIP.getItem(eqId);
          if (!item) return '';
          const isOwned = owned.has(eqId);
          const price = item.price || 100;
          const tags = [];
          if (item.merchantExclusive) tags.push(`<span class="ui-chip is-gold" title="${T.exclusive}">🏮</span>`);
          if (EQUIP.isRefinable && EQUIP.isRefinable(item)) tags.push(`<span class="ui-chip is-relic" title="${T.refinable}">⭐</span>`);
          return `
            <div class="ui-card is-hover gm-item ${isOwned ? 'is-good' : ''}" title="${esc(I18N.pick(item, 'desc', lang))}">
              <div class="ui-icon">${item.icon}</div>
              <div class="gm-name">${esc(I18N.pick(item, 'name', lang))}</div>
              <div class="gm-tags">${statChips(item.stats, isEn)}${tags.join('')}</div>
              ${isOwned ? '' : `<div class="gm-price">💰 ${price}</div>`}
              <div class="gm-actions">
                ${isOwned
                  ? `<button type="button" class="ui-btn" disabled>${T.owned}</button>`
                  : `<button type="button" class="ui-btn is-primary" data-buyeq="${eqId}" data-price="${price}" ${st.gold < price ? 'disabled' : ''}>${T.buyBtn}</button>`}
              </div>
            </div>
          `;
        }).join('');

        gridEl.querySelectorAll('[data-buyeq]').forEach((btn) => {
          btn.onclick = () => {
            const res = Store.buyEquip(btn.dataset.buyeq, Number(btn.dataset.price));
            if (res.ok) {
              const it = EQUIP.getItem(btn.dataset.buyeq);
              flashToast(T.boughtGear(I18N.pick(it, 'name', lang)));
            } else {
              flashToast(res.reason);
            }
            render();
          };
        });
      } else {
        const supportsHidden = activeBuyCat === 'herbs' || activeBuyCat === 'materials';
        const allIds = BUY_CATALOG[activeBuyCat] || [];
        const isWorldOpen = (wid) => {
          if (!wid || wid === 'ghibli-valley') return true;
          if (Store && typeof Store.isWorldUnlocked === 'function') {
            return Store.isWorldUnlocked(wid, activeMapId);
          }
          return activeMapId === wid;
        };

        const unlockedIds = [];
        const hiddenIds = [];
        allIds.forEach((itemId) => {
          const def = DATA.ITEMS[itemId];
          if (!def) return;
          if (supportsHidden && def.worldId && !isWorldOpen(def.worldId)) {
            hiddenIds.push(itemId);
          } else {
            unlockedIds.push(itemId);
          }
        });

        gridEl.innerHTML = unlockedIds.map((itemId) => {
          const def = DATA.ITEMS[itemId];
          const price = def.buyPrice || 20;
          const have = (st.inventory && st.inventory[itemId]) || 0;
          const minLv = Number(def.minBuyLevel) || 0;
          const levelLocked = minLv > 0 && st.level < minLv;
          const worldLocked = !supportsHidden && Boolean(def.worldId && def.worldId !== 'ghibli-valley' && !isWorldOpen(def.worldId));
          const isRestricted = levelLocked || worldLocked;

          const tags = [];
          if (worldLocked) tags.push(`<span class="ui-chip is-bad">${T.newWorld}</span>`);
          else if (levelLocked) tags.push(`<span class="ui-chip is-bad">${T.needLv(minLv)}</span>`);
          const origin = (!worldLocked && def.worldId) ? WORLD_ORIGIN_LABELS[def.worldId] : null;
          if (origin && def.worldId !== 'ghibli-valley') {
            tags.push(`<span class="ui-chip" title="${esc(isEn ? origin.en : origin.zh)}">${origin.icon}</span>`);
          }
          if (def.hpRestore) tags.push(`<span class="ui-chip is-hp">❤️ +${def.hpRestore}</span>`);
          if (def.mpRestore) tags.push(`<span class="ui-chip is-mp">💧 +${def.mpRestore}</span>`);
          if (!worldLocked && def.refineProfile) tags.push(`<span class="ui-chip is-relic">⚡ +${def.refineProfile.minPct}~${def.refineProfile.maxPct}%</span>`);

          return `
            <div class="ui-card is-hover gm-item${worldLocked ? ' is-unlit' : ''}" data-market-item="${itemId}" title="${esc(I18N.pick(def, 'desc', lang))}">
              ${have > 0 ? `<span class="ui-qty" title="${T.inBag}">×${have}</span>` : ''}
              <div class="ui-icon">${def.icon}</div>
              <div class="gm-name">${esc(I18N.pick(def, 'name', lang))}</div>
              <div class="gm-tags">${tags.join('')}</div>
              <div class="gm-price">💰 ${price}</div>
              <div class="gm-actions">
                <button type="button" class="ui-btn is-primary" data-buyitem="${itemId}" data-qty="1" ${isRestricted || st.gold < price ? 'disabled' : ''}>${isRestricted ? '🔒' : T.buyBtn}</button>
                <button type="button" class="ui-btn is-qty" data-buyitem="${itemId}" data-qty="5" title="×5 = 💰${price * 5}" ${isRestricted || st.gold < price * 5 ? 'disabled' : ''}>×5</button>
              </div>
            </div>
          `;
        }).join('');

        gridEl.querySelectorAll('[data-buyitem]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.dataset.buyitem;
            const qty = Number(btn.dataset.qty) || 1;
            const res = Store.buyItem(id, undefined, qty, { activeMapId });
            if (res.ok) {
              flashToast(T.bought(I18N.pick(res.item, 'name', lang), qty, res.totalCost));
            } else {
              flashToast(res.reason);
            }
            render();
          };
        });

        if (hiddenEl && supportsHidden && hiddenIds.length > 0) {
          const isHidOpen = Boolean(hiddenExpanded[activeBuyCat]);
          const cardsHtml = isHidOpen
            ? ('<div class="gm-grid gm-hidden-grid">' + hiddenIds.map((itemId) => {
              const def = DATA.ITEMS[itemId];
              return `
                <div class="ui-card gm-item is-unlit" data-hidden-item="${itemId}" title="${T.hiddenTip}">
                  <div class="ui-icon">${def.icon}</div>
                  <div class="gm-name">${esc(I18N.pick(def, 'name', lang))}</div>
                  <div class="gm-tags"><span class="ui-chip is-bad">${T.newWorld}</span></div>
                </div>
              `;
            }).join('') + '</div>')
            : '';

          hiddenEl.innerHTML = `
            <button type="button" class="ui-btn is-block gm-hidden-toggle" data-gm-hidden-toggle="${activeBuyCat}" aria-expanded="${isHidOpen ? 'true' : 'false'}">
              <span>${T.hidden(hiddenIds.length)}</span>
              <span>${isHidOpen ? '▲' : '▼'}</span>
            </button>
            ${cardsHtml}
          `;

          hiddenEl.querySelectorAll('[data-gm-hidden-toggle]').forEach((btn) => {
            btn.onclick = () => {
              const cat = btn.dataset.gmHiddenToggle;
              hiddenExpanded[cat] = !hiddenExpanded[cat];
              render();
            };
          });
        }
      }
      return;
    }

    // Sell tab (50% value)
    subEl.style.display = 'none';
    const invEntries = Object.entries(st.inventory || {}).filter(([id, q]) => q > 0 && Store.getSellPrice(id) > 0);
    const eqEquippedSet = new Set(Object.values(st.equipped || {}).filter(Boolean));
    const sellableEquips = EQUIP
      ? (st.ownedEquip || []).map((id) => EQUIP.getItem(id)).filter((it) => it && it.price > 0 && !it.bossDropOnly && !eqEquippedSet.has(it.id))
      : [];
    const sellableSpareRelics = EQUIP
      ? Object.entries(st.spareEquipCounts || {}).map(([id, qty]) => ({
          item: EQUIP.getItem(id),
          qty: Math.max(0, Math.floor(Number(qty) || 0))
        })).filter((x) => x.item && x.qty > 0)
      : [];

    if (invEntries.length === 0 && sellableEquips.length === 0 && sellableSpareRelics.length === 0) {
      gridEl.innerHTML = `<div class="ui-empty gm-wide"><b>🎒</b>${T.nothing}<div class="ui-faint" style="margin-top:4px;">${T.nothingSub}</div></div>`;
      return;
    }

    const itemCards = invEntries.map(([id, qty]) => {
      const def = DATA.ITEMS[id];
      if (!def) return '';
      const unit = Store.getSellPrice(id);
      return `
        <div class="ui-card is-hover gm-item" title="${esc(I18N.pick(def, 'desc', lang))}">
          <span class="ui-qty">×${qty}</span>
          <div class="ui-icon">${def.icon}</div>
          <div class="gm-name">${esc(I18N.pick(def, 'name', lang))}</div>
          <div class="gm-price">💰 +${unit} <small>${T.each}</small></div>
          <div class="gm-actions">
            <button type="button" class="ui-btn is-warm" data-sellitem="${id}" data-qty="1">${T.sell1}</button>
            ${qty > 1 ? `<button type="button" class="ui-btn is-qty" data-sellitem="${id}" data-qty="${qty}">${T.sellAll(unit * qty)}</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const equipCards = sellableEquips.map((it) => {
      const half = Math.max(1, Math.floor(it.price / 2));
      return `
        <div class="ui-card is-hover gm-item" title="${esc(I18N.pick(it, 'desc', lang))}">
          <div class="ui-icon">${it.icon}</div>
          <div class="gm-name">${esc(I18N.pick(it, 'name', lang))}</div>
          <div class="gm-price">💰 +${half}</div>
          <div class="gm-actions">
            <button type="button" class="ui-btn is-warm" data-selleq="${it.id}">${T.sellGear}</button>
          </div>
        </div>
      `;
    }).join('');

    const spareCards = sellableSpareRelics.map(({ item: it, qty }) => {
      const baseVal = Store.computeEquipMarketValue
        ? Store.computeEquipMarketValue(it.id, { level: 0, bonusPct: 0 }).baseValue
        : (Number(it.price) || 600);
      const half = Math.max(1, Math.floor(baseVal / 2));
      return `
        <div class="ui-card is-hover gm-item" title="${esc(I18N.pick(it, 'desc', lang))}">
          <span class="ui-qty">${lang === 'en' ? `Spare×${qty}` : `余×${qty}`}</span>
          <div class="ui-icon">${it.icon}</div>
          <div class="gm-name">👑 ${esc(I18N.pick(it, 'name', lang))}</div>
          <div class="gm-price">💰 +${half}</div>
          <div class="gm-actions">
            <button type="button" class="ui-btn is-warm" data-selleq="${it.id}" data-sellspare="1">${T.sellGear}</button>
          </div>
        </div>
      `;
    }).join('');

    gridEl.innerHTML = itemCards + spareCards + equipCards;
    gridEl.querySelectorAll('[data-sellitem]').forEach((btn) => {
      btn.onclick = () => {
        const res = Store.sellItem(btn.dataset.sellitem, Number(btn.dataset.qty) || 1);
        flashToast(res.ok ? T.sold(res.qty, res.gained) : res.reason);
        render();
      };
    });
    gridEl.querySelectorAll('[data-selleq]').forEach((btn) => {
      btn.onclick = () => {
        const res = Store.sellEquip(btn.dataset.selleq, { fromSpare: btn.dataset.sellspare === '1' });
        flashToast(res.ok ? T.soldGear(res.gained) : res.reason);
        render();
      };
    });
  }

  function open(mapId, opts = {}) {
    if (mapId) activeMapId = mapId;
    if (opts.mode === 'buy' || opts.mode === 'sell') activeMode = opts.mode;
    if (opts.buyCat && BUY_CATALOG[opts.buyCat]) activeBuyCat = opts.buyCat;
    const modal = ensureModal();
    modal.classList.add('is-open');
    const { Store } = getRefs();
    if (!unsubscribeFn && Store && Store.subscribe) {
      unsubscribeFn = Store.subscribe(() => render());
    }
    render();
  }

  function close() {
    const modal = document.getElementById('ghibli-merchant-modal');
    if (modal) modal.classList.remove('is-open');
  }

  function isOpen() {
    const modal = document.getElementById('ghibli-merchant-modal');
    return Boolean(modal && modal.classList.contains('is-open'));
  }

  function mountWorldBossButton({ beastId, instanceId, returnPage } = {}) {
    if (!beastId || typeof document === 'undefined') return;
    injectStyles();
    if (document.getElementById('ghibli-world-boss-btn')) return;

    const { DATA, I18N, Store } = getRefs();
    const bossDef = DATA && DATA.BEASTS && DATA.BEASTS[beastId];
    const btn = document.createElement('button');
    btn.id = 'ghibli-world-boss-btn';
    const refreshBossLabel = () => {
      const isEn = I18N ? I18N.getLang() === 'en' : false;
      const rec = Store && Store.getBossClearRecord
        ? Store.getBossClearRecord(instanceId, { maxClears: (bossDef && bossDef.maxClears) || 99, requiresClues: false })
        : { count: 0 };
      const countTag = rec.count > 0 ? ` (${rec.count})` : '';
      const shortName = bossDef ? I18N.pick(bossDef, 'name') : beastId;
      btn.title = shortName;
      btn.textContent = isEn ? `⚔️ Challenge Boss${countTag}` : `⚔️ 挑战大Boss${countTag}`;
    };
    refreshBossLabel();
    I18N?.subscribe?.(refreshBossLabel);
    Store?.subscribe?.(refreshBossLabel);
    btn.addEventListener('click', () => {
      const battlePage = (global.GHIBLI_RPG?.NAV?.getBattlePage?.(returnPage || activeMapId || 'ghibli-valley.html', {
        beastId,
        instanceId
      })) || 'battles/battle-ghibli.html';
      const targetUrl = `${battlePage}?beast=${encodeURIComponent(beastId)}&instance=${encodeURIComponent(instanceId || ('boss_' + beastId))}&return=${encodeURIComponent(returnPage || 'ghibli-valley.html')}`;
      global.location.href = I18N ? I18N.withLang(targetUrl) : targetUrl;
    });
    document.body.appendChild(btn);
  }

  function mountHudButton({ mapId = 'ghibli-valley', worldBoss = null } = {}) {
    activeMapId = mapId;
    injectStyles();
    if (!document.getElementById('ghibli-merchant-btn')) {
      const { I18N } = getRefs();
      const btn = document.createElement('button');
      btn.id = 'ghibli-merchant-btn';
      const refreshBtnLabel = () => {
        const isEn = I18N ? I18N.getLang() === 'en' : false;
        btn.textContent = isEn ? '🏮 Market' : '🏮 集市';
      };
      refreshBtnLabel();
      I18N?.subscribe?.(refreshBtnLabel);
      btn.addEventListener('click', () => open(mapId));
      document.body.appendChild(btn);
    }
    if (worldBoss && worldBoss.beastId) {
      mountWorldBossButton(worldBoss);
    }
  }

  // Start loading themes early so the first modal open is already styled.
  ensureThemeManager();

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.MarketMerchant = {
    MAP_MERCHANTS,
    BUY_CATALOG,
    STR,
    open,
    close,
    isOpen,
    render,
    mountHudButton,
    mountWorldBossButton
  };
})(window);
