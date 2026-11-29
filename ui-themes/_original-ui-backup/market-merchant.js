(function (global) {
  'use strict';

  const MAP_MERCHANTS = {
    'ghibli-valley': {
      name: '锦云集市贩子',
      nameEn: 'Breeze Bazaar Peddler',
      greeting: '欢迎光临风之河谷河畔集市！草药、五行精魄、炼化晶石与行商限定装备任你挑选，背包余货也按原价 50% 现钱收购！',
      greetingEn: 'Welcome to Breeze Bazaar! Stock up on herbs, Five-Element essences, crystals & special gear—or sell extras at 50% value!'
    },
    'taohuagu': {
      name: '桃花溪灵商',
      nameEn: 'Peach Blossom Merchant',
      greeting: '十里桃林灵气氤氲，带足五行精魄与风铃草再去探秘吧！多余材料按 50% 金币回收。',
      greetingEn: 'Peach petals carry ancient spirit mana! Restock herbs, essences & crystals here, or sell loot at 50% price.'
    },
    'hongyadong': {
      name: '洪崖灯市货郎',
      nameEn: 'Hongyadong Lantern Trader',
      greeting: '吊脚楼灯火万千，行商专柜备齐五星炼化晶石与限定兵器，闲置材料半价即刻结清！',
      greetingEn: 'Under glowing stilt-house lanterns, trade herbs, essences, crystals & rare gear anytime!'
    },
    'qingming-shanghe-tu': {
      name: '汴京虹桥商贾',
      nameEn: 'Rainbow Bridge Merchant',
      greeting: '汴河画卷百业兴旺，草药精魄、晶石神器一应俱全，支持半价变现背包货品。',
      greetingEn: 'Bustling Rainbow Bridge market—browse herbs, essences, crystals & special gear!'
    },
    'celestial-palace': {
      name: '云霄天宫仙商',
      nameEn: 'Celestial Palace Purveyor',
      greeting: '南天门外仙市专营天族晶石与五行灵魄，诚招勇者采购补给，余物半价回收。',
      greetingEn: 'At Celestial Gate, stock up on Celestial Crystals, Five-Element essences & sacred gear!'
    },
    'oriental-cyberpunk-world': {
      name: '霓虹赛博黑市商',
      nameEn: 'Neon Cyber Broker',
      greeting: '霓虹雨夜黑市直供五星晶石与高阶精魄，旧战利品按 50% 实时折现。',
      greetingEn: 'Welcome to the Neon Cyber Exchange—pick up crystals, essences & gear, or liquidate loot at 50%!'
    },
    'candy-clay-world': {
      name: '糖果黏土甜品商',
      nameEn: 'Candy Clay Peddler',
      greeting: '软糯糖果集市开张啦！补满疗伤草与五行精魄继续快乐冒险，背包半价随卖。',
      greetingEn: 'Sweet clay market open! Stock herbs, essences & gear or sell extras for 50% gold!'
    },
    'chocolate-world': {
      name: '可可工坊商人',
      nameEn: 'Cocoa Atelier Trader',
      greeting: '醇香巧克力广场补给站：全套草药、五行精魄与水晶随买随用，余物半价回购。',
      greetingEn: 'Cocoa Plaza Supply Station—buy herbs, essences, crystals & special gear!'
    },
    'dragon-masters-world': {
      name: '驯龙峡谷军需官',
      nameEn: 'Dragon Quartermaster',
      greeting: '驯龙峡谷前哨特供龙族晶石与五行精魄，助你炼化传说神器，半价回收战利品！',
      greetingEn: 'Dragon Valley Outpost—featuring Dragon Clan Crystals, essences & refinable weapons!'
    },
    'egypt-giza-world': {
      name: '吉萨金字塔商旅',
      nameEn: 'Giza Caravan Trader',
      greeting: '大漠骆驼商队带来草药、五行精魄与星辉晶石，半价收购各类兽晶毛皮。',
      greetingEn: 'Desert caravan stocked with herbs, Five-Element essences, crystals & special gear!'
    },
    'fairy-cloud-castle': {
      name: '云端仙堡妖精商',
      nameEn: 'Cloud Castle Fairy Vendor',
      greeting: '云巅魔法市集专供月光薄荷、晶石与光翼，欢迎半价寄售背包杂物。',
      greetingEn: 'Skyborne Fairy Bazaar—grab herbs, crystals & wings or sell loot at 50%!'
    },
    'forest-magic-cottage': {
      name: '密林小屋药商',
      nameEn: 'Magic Cottage Herbalist',
      greeting: '幽暗森林木屋补给点：各种草药、精灵族晶石与五行精魄齐全，战利品半价回收。',
      greetingEn: 'Forest Cottage supply shop—herbs, Sylvan Elf Crystals, essences & refinable gear!'
    },
    'mars-world': {
      name: '火星赤岩补给官',
      nameEn: 'Mars Outpost Trader',
      greeting: '红色星环基地特供炽焰族晶石与火之精魄，余物按 50% 金币折现。',
      greetingEn: 'Mars Red Rock Outpost—stocked with Pyro Clan Crystals, essences & gear!'
    },
    'rainbow-crystal-world': {
      name: '虹彩水晶矿商',
      nameEn: 'Rainbow Crystal Lapidary',
      greeting: '水晶秘境直营店：灵能水晶、璀璨星晶与四大族群晶石应有尽有，半价收矿收兽晶。',
      greetingEn: 'Rainbow Crystal Lapidary—every core & clan crystal plus herbs and refinable gear!'
    },
    'van-gogh-world': {
      name: '星空小镇画坊商',
      nameEn: 'Starry Town Merchant',
      greeting: '星月漩涡下的夜间集市：购买草药、五行精魄与炼化水晶，或把背包余物半价售出！',
      greetingEn: 'Midnight market under swirling stars—stock herbs, essences, crystals & special gear!'
    }
  };

  const BUY_CATALOG = {
    herbs: [
      'herb_heal', 'herb_mint', 'herb_bell',
      'herb_peach_dew', 'herb_dragon_grass', 'herb_cyber_cell', 'herb_magma_flower', 'herb_cloud_lotus'
    ],
    essences: ['essence_metal', 'essence_wood', 'essence_water', 'essence_fire', 'essence_earth'],
    crystals: ['crystal_arcane', 'crystal_star', 'crystal_dragon', 'crystal_celestial', 'crystal_elf', 'crystal_pyro'],
    materials: [
      'beast_crystal', 'wolf_pelt', 'bear_amber', 'stag_antler', 'rift_core',
      'petal_essence', 'sylvan_core', 'drake_scale',
      'cyber_chip', 'cyber_core', 'mars_shard', 'pyro_core',
      'cloud_feather', 'celestial_core'
    ],
    gear: ['wp_merchant_katana', 'acc_merchant_amulet', 'wp_jade_spear', 'wp_star_greatsword', 'top_amber_plate', 'pants_star_cuisses', 'boot_wing_sandals', 'fly_wind_wings', 'acc_star_circlet']
  };

  const WORLD_ORIGIN_LABELS = {
    'ghibli-valley': { zh: '🌬️ 风之河谷', en: '🌬️ Wind Valley' },
    'taohuagu': { zh: '🌸 十里桃花谷', en: '🌸 Peach Valley' },
    'dragon-masters-world': { zh: '🐉 驯龙世界', en: '🐉 Dragon World' },
    'oriental-cyberpunk-world': { zh: '🌆 东方赛博', en: '🌆 Cyberpunk 2076' },
    'mars-world': { zh: '🚀 火星红岩', en: '🚀 Mars Base' },
    'celestial-palace': { zh: '☁️ 九霄天宫', en: '☁️ Celestial Palace' }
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
      EQUIP: global.GHIBLI_EQUIP
    };
  }

  function injectStyles() {
    if (styleInjected || typeof document === 'undefined') return;
    styleInjected = true;
    const st = document.createElement('style');
    st.textContent = `
      #ghibli-merchant-btn {
        position: fixed;
        right: 16px;
        bottom: 66px;
        z-index: 82;
        appearance: none;
        border: 1.5px solid rgba(255, 214, 108, 0.72);
        border-radius: 999px;
        padding: 9px 15px;
        background: linear-gradient(135deg, rgba(168, 48, 36, 0.92), rgba(212, 128, 32, 0.94));
        color: #fff9e6;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34);
        backdrop-filter: blur(8px);
        transition: transform 0.16s ease, opacity 0.2s ease;
      }
      #ghibli-merchant-btn:hover { transform: translateY(-2px); }
      body.hud-hidden #ghibli-merchant-btn { opacity: 0; pointer-events: none; }

      #ghibli-world-boss-btn {
        position: fixed;
        right: 16px;
        bottom: 114px;
        z-index: 82;
        appearance: none;
        border: 1.5px solid rgba(212, 168, 255, 0.82);
        border-radius: 999px;
        padding: 9px 15px;
        background: linear-gradient(135deg, rgba(84, 38, 138, 0.94), rgba(146, 52, 118, 0.94));
        color: #fff9f2;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(28, 10, 56, 0.42);
        backdrop-filter: blur(8px);
        transition: transform 0.16s ease, opacity 0.2s ease;
      }
      #ghibli-world-boss-btn:hover { transform: translateY(-2px); }
      body.hud-hidden #ghibli-world-boss-btn { opacity: 0; pointer-events: none; }

      #ghibli-merchant-modal {
        position: fixed;
        inset: 0;
        z-index: 120;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(12, 22, 34, 0.66);
        backdrop-filter: blur(7px);
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      #ghibli-merchant-modal.active { display: flex; }
      .gm-card {
        width: min(740px, 96vw);
        max-height: 88vh;
        overflow-y: auto;
        border-radius: 20px;
        padding: 20px 22px;
        background: linear-gradient(160deg, #fffdf6, #f4e6c8);
        color: #352717;
        border: 1.5px solid rgba(204, 152, 68, 0.55);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.44);
      }
      .gm-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .gm-title { font-size: 19px; font-weight: 800; }
      .gm-sub { font-size: 12.5px; color: #6e573b; margin-top: 3px; line-height: 1.45; }
      .gm-top-right { display: flex; gap: 8px; align-items: center; }
      .gm-gold {
        padding: 6px 12px;
        border-radius: 999px;
        background: #fff4cf;
        border: 1px solid rgba(196, 146, 56, 0.45);
        font-weight: 800;
        font-size: 13px;
      }
      .gm-close {
        appearance: none;
        border: 1px solid rgba(132, 98, 52, 0.35);
        background: #fff8e6;
        color: #3f2d18;
        border-radius: 9px;
        padding: 6px 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .gm-tabs, .gm-subcats {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .gm-tab {
        appearance: none;
        border: 1px solid rgba(144, 108, 58, 0.35);
        background: rgba(255, 250, 236, 0.85);
        color: #4f3a20;
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .gm-tab.active {
        background: #b04628;
        color: #fffaf0;
        border-color: #b04628;
      }
      .gm-subpill {
        appearance: none;
        border: 1px solid rgba(144, 108, 58, 0.28);
        background: rgba(255, 253, 245, 0.85);
        color: #5b4528;
        padding: 5px 11px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .gm-subpill.active {
        background: #3d2b17;
        color: #fff9eb;
        border-color: #3d2b17;
      }
      .gm-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        gap: 10px;
      }
      .gm-item {
        padding: 12px;
        border-radius: 13px;
        background: rgba(255, 254, 249, 0.92);
        border: 1px solid rgba(164, 128, 72, 0.25);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
      }
      .gm-item-title { font-size: 14px; font-weight: 800; }
      .gm-item-desc { font-size: 11.5px; color: #6a543a; line-height: 1.45; margin-top: 4px; }
      .gm-item-badge {
        display: inline-block;
        margin-top: 4px;
        font-size: 10.5px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 6px;
        background: #f4e6c5;
        color: #5a4224;
      }
      .gm-item-badge.locked {
        background: #fbe2df;
        color: #9c2b23;
        border: 1px solid rgba(180, 56, 46, 0.28);
      }
      .gm-act-row { display: flex; gap: 6px; flex-wrap: wrap; }
      .gm-btn {
        flex: 1;
        appearance: none;
        border: 1px solid rgba(132, 98, 52, 0.35);
        background: #fff7e0;
        color: #3f2d18;
        border-radius: 8px;
        padding: 6px 9px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .gm-btn.primary {
        background: linear-gradient(135deg, #4b9c6e, #337953);
        color: #fff;
        border-color: transparent;
      }
      .gm-btn.sell {
        background: linear-gradient(135deg, #e09b38, #c2761c);
        color: #fffaf0;
        border-color: transparent;
      }
      .gm-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .gm-origin-pill {
        display: inline-block;
        margin-top: 4px;
        font-size: 10.5px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 6px;
        background: #e6f4ea;
        color: #1f683f;
        border: 1px solid rgba(56, 152, 96, 0.28);
      }
      .gm-hidden-wrap {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1.5px dashed rgba(154, 118, 66, 0.34);
      }
      .gm-hidden-wrap:empty {
        display: none;
        margin-top: 0;
        padding-top: 0;
        border-top: none;
      }
      .gm-hidden-toggle {
        width: 100%;
        appearance: none;
        border: 1px solid rgba(140, 128, 110, 0.38);
        background: rgba(236, 229, 214, 0.78);
        color: #5b5042;
        border-radius: 11px;
        padding: 9px 14px;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      .gm-hidden-toggle:hover {
        background: rgba(228, 220, 203, 0.92);
      }
      .gm-hidden-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        gap: 10px;
        margin-top: 10px;
      }
      .gm-item.unlit {
        filter: grayscale(1);
        opacity: 0.62;
        background: rgba(226, 220, 208, 0.72);
        border: 1.5px dashed rgba(130, 120, 106, 0.45);
      }
      .gm-unlit-icon {
        display: inline-block;
        opacity: 0.55;
      }
      .gm-toast {
        margin-top: 10px;
        min-height: 20px;
        font-size: 12.5px;
        font-weight: 700;
        color: #2f704c;
        text-align: center;
      }
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let modal = document.getElementById('ghibli-merchant-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'ghibli-merchant-modal';
    modal.innerHTML = `
      <div class="gm-card">
        <div class="gm-head">
          <div>
            <div class="gm-title" id="gm-title">🏮 Market Bazaar</div>
            <div class="gm-sub" id="gm-sub"></div>
          </div>
          <div class="gm-top-right">
            <span class="gm-gold" id="gm-level">⭐ Lv.1</span>
            <span class="gm-gold" id="gm-gold">💰 0</span>
            <button class="gm-close" id="gm-lang-btn">中文</button>
            <button class="gm-close" id="gm-close-btn">✕</button>
          </div>
        </div>
        <div class="gm-tabs" id="gm-tabs"></div>
        <div class="gm-subcats" id="gm-subcats"></div>
        <div class="gm-grid" id="gm-grid"></div>
        <div class="gm-hidden-wrap" id="gm-hidden-wrap"></div>
        <div class="gm-toast" id="gm-toast"></div>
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
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el) el.textContent = '';
    }, 2600);
  }

  function render() {
    const modal = document.getElementById('ghibli-merchant-modal');
    if (!modal || !modal.classList.contains('active')) return;
    const { DATA, I18N, Store, EQUIP } = getRefs();
    if (!DATA || !I18N || !Store) return;

    const lang = I18N.getLang();
    const isEn = lang === 'en';
    const st = Store.getState();
    const merchant = MAP_MERCHANTS[activeMapId] || MAP_MERCHANTS['ghibli-valley'];

    modal.querySelector('#gm-title').textContent = `🏮 ${I18N.pick(merchant, 'name', lang)}`;
    modal.querySelector('#gm-sub').textContent = I18N.pick(merchant, 'greeting', lang);
    modal.querySelector('#gm-level').textContent = `⭐ Lv.${st.level}`;
    modal.querySelector('#gm-gold').textContent = `💰 ${st.gold}`;
    modal.querySelector('#gm-lang-btn').textContent = isEn ? '中文' : 'EN';
    modal.querySelector('#gm-close-btn').textContent = isEn ? 'Close' : '关闭';

    modal.querySelector('#gm-tabs').innerHTML = `
      <button class="gm-tab ${activeMode === 'buy' ? 'active' : ''}" data-gmmode="buy">🛒 ${isEn ? 'Buy Goods' : '购买货品'}</button>
      <button class="gm-tab ${activeMode === 'sell' ? 'active' : ''}" data-gmmode="sell">💰 ${isEn ? 'Sell Backpack (50%)' : '半价出售背包 (50%)'}</button>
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
      const catTabs = [
        { id: 'herbs', label: isEn ? '🌿 Herbs' : '🌿 草药补给' },
        { id: 'essences', label: isEn ? '✨ 5-Element Essences' : '✨ 五行精魄' },
        { id: 'crystals', label: isEn ? '💎 Crystals' : '💎 炼化晶石' },
        { id: 'materials', label: isEn ? '🐾 Materials' : '🐾 战利品材料' },
        { id: 'gear', label: isEn ? '🛡️ Special Gear' : '🛡️ 特别/可炼化装备' }
      ];
      subEl.style.display = 'flex';
      subEl.innerHTML = catTabs.map((c) => `
        <button class="gm-subpill ${activeBuyCat === c.id ? 'active' : ''}" data-gmbuycat="${c.id}">${c.label}</button>
      `).join('');
      subEl.querySelectorAll('[data-gmbuycat]').forEach((b) => {
        b.onclick = () => {
          activeBuyCat = b.dataset.gmbuycat;
          render();
        };
      });

      if (activeBuyCat === 'gear') {
        if (!EQUIP) {
          gridEl.innerHTML = `<div style="grid-column:1/-1;font-size:13px;">${isEn ? 'Equipment catalog unavailable here.' : '当前页面未加载装备库。'}</div>`;
          return;
        }
        const owned = new Set(st.ownedEquip || []);
        gridEl.innerHTML = BUY_CATALOG.gear.map((eqId) => {
          const item = EQUIP.getItem(eqId);
          if (!item) return '';
          const isOwned = owned.has(eqId);
          const price = item.price || 100;
          const badge = item.merchantExclusive
            ? (isEn ? '🏮 Market Exclusive · Refinable' : '🏮 集市限定 · 可炼化')
            : (EQUIP.isRefinable && EQUIP.isRefinable(item) ? (isEn ? '⭐ Refinable Gear' : '⭐ 可五行炼化') : '');
          return `
            <div class="gm-item">
              <div>
                <div class="gm-item-title">${item.icon} ${I18N.pick(item, 'name', lang)}</div>
                ${badge ? `<span class="gm-item-badge">${badge}</span>` : ''}
                <div class="gm-item-desc">${I18N.pick(item, 'desc', lang)}</div>
              </div>
              <div class="gm-act-row">
                ${isOwned
                  ? `<button class="gm-btn" disabled>✅ ${isEn ? 'Owned' : '已拥有'}</button>`
                  : `<button class="gm-btn primary" data-buyeq="${eqId}" data-price="${price}" ${st.gold < price ? 'disabled' : ''}>💰 ${isEn ? 'Buy' : '购买'} (${price})</button>`}
              </div>
            </div>
          `;
        }).join('');

        gridEl.querySelectorAll('[data-buyeq]').forEach((btn) => {
          btn.onclick = () => {
            const res = Store.buyEquip(btn.dataset.buyeq, Number(btn.dataset.price));
            if (res.ok) {
              const it = EQUIP.getItem(btn.dataset.buyeq);
              flashToast(isEn ? `Bought ${I18N.pick(it, 'name', lang)}!` : `已购买「${I18N.pick(it, 'name', lang)}」并加入装备库！`);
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

          let lockBadge = '';
          if (worldLocked) {
            lockBadge = `<span class="gm-item-badge locked">${isEn ? '🔒 New World Unlock' : '🔒 新世界解锁'}</span>`;
          } else if (minLv > 0) {
            lockBadge = levelLocked
              ? `<span class="gm-item-badge locked">${isEn ? `🔒 Requires Lv.${minLv}` : `🔒 需 Lv.${minLv} 购买`}</span>`
              : `<span class="gm-item-badge">${isEn ? `🔓 Lv.${minLv}+` : `🔓 Lv.${minLv}+ 可购`}</span>`;
          }

          const originMeta = (!worldLocked && def.worldId) ? WORLD_ORIGIN_LABELS[def.worldId] : null;
          const originPill = ((supportsHidden || activeBuyCat === 'crystals') && originMeta)
            ? `<span class="gm-origin-pill">${isEn ? originMeta.en : originMeta.zh}</span>`
            : '';

          let buy1Label = isEn ? `Buy 1 (${price})` : `买 1 (${price}G)`;
          if (worldLocked) {
            buy1Label = isEn ? `🔒 New World (${price}G)` : `🔒 新世界解锁 (${price}G)`;
          } else if (levelLocked) {
            buy1Label = isEn ? `🔒 Lv.${minLv} (${price}G)` : `🔒 Lv.${minLv}解锁 (${price}G)`;
          }

          return `
            <div class="gm-item${worldLocked ? ' unlit' : ''}" data-market-item="${itemId}">
              <div>
                <div class="gm-item-title">${def.icon} ${I18N.pick(def, 'name', lang)}</div>
                <span class="gm-item-badge">${isEn ? `Owned: ${have}` : `背包已有：${have}`}</span>
                ${originPill}
                ${lockBadge}
                <div class="gm-item-desc">${I18N.pick(def, 'desc', lang)}</div>
              </div>
              <div class="gm-act-row">
                <button class="gm-btn primary" data-buyitem="${itemId}" data-qty="1" ${isRestricted || st.gold < price ? 'disabled' : ''}>${buy1Label}</button>
                <button class="gm-btn" data-buyitem="${itemId}" data-qty="5" ${isRestricted || st.gold < price * 5 ? 'disabled' : ''}>${isEn ? `×5 (${price * 5})` : `×5 (${price * 5}G)`}</button>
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
              flashToast(isEn
                ? `Purchased ${I18N.pick(res.item, 'name', lang)} ×${qty} (-${res.totalCost}G)`
                : `成功购买 ${I18N.pick(res.item, 'name', lang)} ×${qty}（-${res.totalCost} 金币）`);
            } else {
              flashToast(res.reason);
            }
            render();
          };
        });

        if (hiddenEl && supportsHidden && hiddenIds.length > 0) {
          const isHidOpen = Boolean(hiddenExpanded[activeBuyCat]);
          const catTitle = activeBuyCat === 'herbs'
            ? (isEn ? 'Other Realms · Unlit Herbs' : '其他世界 · 未点亮草药')
            : (isEn ? 'Other Realms · Unlit Materials' : '其他世界 · 未点亮战利品材料');
          const cardsHtml = isHidOpen
            ? ('<div class="gm-hidden-grid">' + hiddenIds.map((itemId) => {
              const def = DATA.ITEMS[itemId];
              return `
                <div class="gm-item unlit" data-hidden-item="${itemId}">
                  <div>
                    <div class="gm-item-title"><span class="gm-unlit-icon">${def.icon}</span> 🔒 ${I18N.pick(def, 'name', lang)}</div>
                    <span class="gm-item-badge locked">${isEn ? '🔒 Unlit · New World Unlock' : '🔒 未点亮 · 新世界解锁'}</span>
                    <div class="gm-item-desc">${isEn
                      ? 'Unlocks once a new world is discovered to light up this item and allow purchase.'
                      : '新世界解锁后自动点亮，开启对应区域即可购买。'}</div>
                  </div>
                  <div class="gm-act-row">
                    <button class="gm-btn" disabled>${isEn ? '🔒 New World Unlock' : '🔒 新世界解锁'}</button>
                  </div>
                </div>
              `;
            }).join('') + '</div>')
            : '';

          hiddenEl.innerHTML = `
            <button type="button" class="gm-hidden-toggle" data-gm-hidden-toggle="${activeBuyCat}" aria-expanded="${isHidOpen ? 'true' : 'false'}">
              <span>🔒 ${isEn ? `Hidden Items · ${catTitle} (${hiddenIds.length})` : `隐藏物品栏 · ${catTitle}（${hiddenIds.length}）`}</span>
              <span>${isHidOpen ? (isEn ? '▲ Collapse' : '▲ 收起') : (isEn ? '▼ Expand' : '▼ 点击展开')}</span>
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

    // Sell Tab (50% Half Price)
    subEl.style.display = 'none';
    const invEntries = Object.entries(st.inventory || {}).filter(([id, q]) => q > 0 && Store.getSellPrice(id) > 0);
    const eqEquippedSet = new Set(Object.values(st.equipped || {}).filter(Boolean));
    const sellableEquips = EQUIP
      ? (st.ownedEquip || []).map((id) => EQUIP.getItem(id)).filter((it) => it && it.price > 0 && !it.bossDropOnly && !eqEquippedSet.has(it.id))
      : [];

    if (invEntries.length === 0 && sellableEquips.length === 0) {
      gridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:24px;color:#6c553b;">${isEn
        ? 'No sellable items or unequipped gear right now (quest scrolls & equipped gear cannot be sold).'
        : '背包里暂无可出售的多余物品或闲置装备（任务卷轴、已穿戴装备及 Boss 神器不可出售）。'}</div>`;
      return;
    }

    const itemCards = invEntries.map(([id, qty]) => {
      const def = DATA.ITEMS[id];
      if (!def) return '';
      const unit = Store.getSellPrice(id);
      return `
        <div class="gm-item">
          <div>
            <div class="gm-item-title">${def.icon} ${I18N.pick(def, 'name', lang)} ×${qty}</div>
            <span class="gm-item-badge">${isEn ? `50% Sell Value: +${unit}G each` : `半价回收：+${unit} 金币 / 个`}</span>
            <div class="gm-item-desc">${I18N.pick(def, 'desc', lang)}</div>
          </div>
          <div class="gm-act-row">
            <button class="gm-btn sell" data-sellitem="${id}" data-qty="1">${isEn ? `Sell 1 (+${unit}G)` : `卖 1 (+${unit}G)`}</button>
            ${qty > 1 ? `<button class="gm-btn" data-sellitem="${id}" data-qty="${qty}">${isEn ? `Sell All (+${unit * qty}G)` : `全卖 (+${unit * qty}G)`}</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const equipCards = sellableEquips.map((it) => {
      const half = Math.max(1, Math.floor(it.price / 2));
      return `
        <div class="gm-item">
          <div>
            <div class="gm-item-title">${it.icon} ${I18N.pick(it, 'name', lang)}</div>
            <span class="gm-item-badge">${isEn ? `Unequipped Gear · 50%: +${half}G` : `闲置装备 · 半价 +${half} 金币`}</span>
            <div class="gm-item-desc">${I18N.pick(it, 'desc', lang)}</div>
          </div>
          <div class="gm-act-row">
            <button class="gm-btn sell" data-selleq="${it.id}">${isEn ? `Sell 50% (+${half}G)` : `半价出售 (+${half}G)`}</button>
          </div>
        </div>
      `;
    }).join('');

    gridEl.innerHTML = itemCards + equipCards;
    gridEl.querySelectorAll('[data-sellitem]').forEach((btn) => {
      btn.onclick = () => {
        const res = Store.sellItem(btn.dataset.sellitem, Number(btn.dataset.qty) || 1);
        if (res.ok) {
          flashToast(isEn ? `Sold ×${res.qty} for +${res.gained} Gold!` : `已半价售出 ×${res.qty}，获得 +${res.gained} 金币！`);
        } else {
          flashToast(res.reason);
        }
        render();
      };
    });
    gridEl.querySelectorAll('[data-selleq]').forEach((btn) => {
      btn.onclick = () => {
        const res = Store.sellEquip(btn.dataset.selleq);
        if (res.ok) {
          flashToast(isEn ? `Sold gear for +${res.gained} Gold!` : `已半价出售闲置装备，获得 +${res.gained} 金币！`);
        } else {
          flashToast(res.reason);
        }
        render();
      };
    });
  }

  function open(mapId, opts = {}) {
    if (mapId) activeMapId = mapId;
    if (opts.mode === 'buy' || opts.mode === 'sell') activeMode = opts.mode;
    if (opts.buyCat && BUY_CATALOG[opts.buyCat]) activeBuyCat = opts.buyCat;
    const modal = ensureModal();
    modal.classList.add('active');
    const { Store } = getRefs();
    if (!unsubscribeFn && Store && Store.subscribe) {
      unsubscribeFn = Store.subscribe(() => render());
    }
    render();
  }

  function close() {
    const modal = document.getElementById('ghibli-merchant-modal');
    if (modal) modal.classList.remove('active');
  }

  function isOpen() {
    const modal = document.getElementById('ghibli-merchant-modal');
    return Boolean(modal && modal.classList.contains('active'));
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
      const targetUrl = `battle-ghibli.html?beast=${encodeURIComponent(beastId)}&instance=${encodeURIComponent(instanceId || ('boss_' + beastId))}&return=${encodeURIComponent(returnPage || 'ghibli-valley.html')}`;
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
        btn.textContent = isEn ? '🏮 Market' : '🏮 集市贩子';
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

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.MarketMerchant = {
    MAP_MERCHANTS,
    BUY_CATALOG,
    open,
    close,
    isOpen,
    render,
    mountHudButton,
    mountWorldBossButton
  };
})(window);
