(function (global) {
  'use strict';
  if (global.GHIBLI_RPG && global.GHIBLI_RPG.BackyardUI) return;

  const SELF_SRC = (global.document && global.document.currentScript && global.document.currentScript.src) || '';
  const ROOT = SELF_SRC ? SELF_SRC.replace(/game\/backyard-ui\.js(\?.*)?$/, '') : '';

  let styleInjected = false;
  let activeTab = 'crystal';
  let selectedCrystalId = 'crystal_dragon';
  let selectedCrystalQty = 3;
  let selectedHerbId = 'herb_star_sunflower';
  let selectedHerbQty = 5;
  let tickTimer = null;
  let toastTimer = null;
  let unsubFn = null;

  function getRefs() {
    const R = global.GHIBLI_RPG || {};
    return {
      DATA: R.DATA,
      I18N: R.I18N,
      Store: R.PlayerStore,
      BD: R.BACKYARD_DATA,
      Bazaar: R.BazaarUI,
      UITheme: R.UITheme
    };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function ensureThemeManager() {
    if (typeof document === 'undefined') return;
    if (global.GHIBLI_RPG && global.GHIBLI_RPG.UITheme) return;
    if (document.getElementById('ui-theme-manager-js')) return;
    const s = document.createElement('script');
    s.id = 'ui-theme-manager-js';
    s.src = ROOT + 'ui-themes/theme-manager.js';
    (document.head || document.documentElement).appendChild(s);
  }

  function injectStyles() {
    if (styleInjected || typeof document === 'undefined') return;
    styleInjected = true;
    const st = document.createElement('style');
    st.id = 'by-ui-styles';
    st.textContent = `
      #by-modal .by-top-bar {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 14px; border-radius: var(--ui-card-radius); background: var(--ui-inset-bg);
        border: 1px solid var(--ui-card-border); margin-bottom: 12px;
      }
      #by-modal .by-selector-box {
        display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        padding: 10px 14px; border-radius: var(--ui-card-radius); background: var(--ui-card-bg);
        border: var(--ui-card-bw) solid var(--ui-card-border); margin-bottom: 14px;
      }
      #by-modal .by-crop-pill {
        appearance: none; display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px;
        border-radius: 999px; border: 1.5px solid var(--ui-card-border); background: var(--ui-inset-bg);
        color: var(--ui-text); font: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer;
      }
      #by-modal .by-crop-pill.is-active {
        border-color: var(--ui-primary-solid); background: var(--ui-good-soft); color: var(--ui-text);
      }
      #by-modal .by-qty-group { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; }
      #by-modal .by-qty-btn {
        appearance: none; min-width: 30px; height: 28px; padding: 0 8px; border-radius: 8px;
        border: 1px solid var(--ui-card-border); background: var(--ui-inset-bg); color: var(--ui-text);
        font-weight: 800; font-size: 12px; cursor: pointer;
      }
      #by-modal .by-qty-btn.is-active {
        background: var(--ui-primary-solid); color: var(--ui-primary-text); border-color: transparent;
      }
      #by-modal .by-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 12px;
      }
      #by-modal .by-plot {
        display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px;
        padding: 14px 12px; min-height: 210px; position: relative;
      }
      #by-modal .by-plot.is-ready {
        border-color: var(--ui-gold); background: linear-gradient(160deg, #fffdf0, #fff4cc);
        box-shadow: 0 6px 20px rgba(217, 152, 24, 0.22);
      }
      #by-modal .by-plot.is-spoiled {
        border-style: dashed; border-color: var(--ui-bad); background: var(--ui-bad-soft);
      }
      #by-modal .by-plot.is-locked { opacity: 0.65; border-style: dashed; }
      #by-modal .by-plot-num {
        position: absolute; top: 8px; left: 10px; font-size: 11px; font-weight: 800; opacity: 0.65;
      }
      #by-modal .by-plot-icon { font-size: 40px; line-height: 1.1; margin-top: 8px; }
      #by-modal .by-plot-title { font-weight: 800; font-size: 14px; line-height: 1.3; }
      #by-modal .by-plot-meta { font-size: 12px; color: var(--ui-text-soft); line-height: 1.4; }
      #by-modal .by-progress {
        width: 100%; height: 8px; border-radius: 999px; background: rgba(0, 0, 0, 0.08); overflow: hidden;
      }
      #by-modal .by-progress > i {
        display: block; height: 100%; background: linear-gradient(90deg, #4b9c6e, #f0b429); border-radius: 999px;
      }
      #by-modal .by-plot .ui-btn { width: 100%; margin-top: auto; }
      @media (max-width: 560px) {
        #by-modal .by-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #by-modal .by-qty-group { margin-left: 0; }
      }
    `;
    document.head.appendChild(st);
  }

  function formatDuration(ms, isEn) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return isEn ? `${h}h ${m}m` : `${h}小时${m}分`;
    if (m > 0) return isEn ? `${m}m ${s}s` : `${m}分${s}秒`;
    return isEn ? `${s}s` : `${s}秒`;
  }

  function flashToast(msg) {
    const el = document.getElementById('by-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  function ensureModal() {
    ensureThemeManager();
    injectStyles();
    let modal = document.getElementById('by-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'by-modal';
    modal.className = 'ui-modal ui-scope';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="ui-modal-card ui-sheet" tabindex="-1">
        <header class="ui-sheet-head">
          <div class="ui-sheet-who">
            <div class="ui-icon ui-sheet-avatar" aria-hidden="true">🌱</div>
            <div>
              <div class="ui-sheet-title" id="by-title">后花园 · 种植与垂钓</div>
              <div class="ui-sheet-sub" id="by-sub"></div>
            </div>
          </div>
          <div class="ui-sheet-tools">
            <span class="ui-chip is-gold is-lg" id="by-gold">💰 0</span>
            <span class="ui-chip is-lg" id="by-level">⭐ Lv.1</span>
            <span id="by-theme"></span>
            <button type="button" class="ui-btn is-icon" id="by-lang-btn">中</button>
            <button type="button" class="ui-btn is-icon" id="by-close-btn">✕</button>
          </div>
        </header>
        <div class="ui-sheet-nav">
          <div class="ui-tabs is-big" id="by-tabs" role="tablist"></div>
        </div>
        <div class="ui-sheet-body" id="by-body"></div>
        <div class="ui-sheet-toast" id="by-toast" role="status" aria-live="polite"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#by-close-btn').addEventListener('click', close);
    modal.querySelector('#by-lang-btn').addEventListener('click', () => {
      const { I18N } = getRefs();
      if (I18N) { I18N.toggleLang(); render(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) close();
    });
    return modal;
  }

  function render() {
    const modal = document.getElementById('by-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    const { I18N, Store, BD, Bazaar, UITheme } = getRefs();
    if (!Store || !BD) return;

    const lang = I18N ? I18N.getLang() : 'zh';
    const isEn = lang === 'en';
    const st = Store.getState();
    const by = st.backyard || {};
    const cap = Store.getMaxPlotCap(st.level);

    modal.querySelector('#by-title').textContent = isEn ? 'Sweet Backyard · Farms & Pond' : '糖巧后花园 · 种植与垂钓';
    modal.querySelector('#by-sub').textContent = isEn
      ? 'Shared across Candy & Chocolate Worlds · Crops keep 1× grow time after mature; Pond keeps 1h!'
      : '糖果 & 巧克力两界共享存档 · 晶石/草药成熟后保留 1 倍时长，鱼塘收成后保留 1 小时！';
    modal.querySelector('#by-gold').textContent = `💰 ${st.gold}`;
    modal.querySelector('#by-level').textContent = `⭐ Lv.${st.level}`;
    const langBtn = modal.querySelector('#by-lang-btn');
    langBtn.textContent = isEn ? '中' : 'EN';
    if (UITheme) UITheme.mountPicker(modal.querySelector('#by-theme'));

    const tabs = [
      { id: 'crystal', label: isEn ? '💎 Crystal Garden' : '💎 晶石园' },
      { id: 'herb', label: isEn ? '🌿 Herb Garden' : '🌿 草药园' },
      { id: 'pond', label: isEn ? '🎣 Fish Pond' : '🎣 鱼塘' }
    ];
    modal.querySelector('#by-tabs').innerHTML = tabs.map((t) => `
      <button type="button" role="tab" class="ui-tab ${activeTab === t.id ? 'is-active' : ''}" data-bytab="${t.id}">${t.label}</button>
    `).join('');
    modal.querySelectorAll('[data-bytab]').forEach((b) => {
      b.onclick = () => { activeTab = b.dataset.bytab; render(); };
    });

    const bodyEl = modal.querySelector('#by-body');
    const zone = activeTab;
    const ownedCount = zone === 'crystal' ? (by.crystalPlots || 0) : (zone === 'herb' ? (by.herbPlots || 0) : (by.pondSpots || 0));
    const nextUnlockLv = ownedCount === 0 ? 30 : (ownedCount < 5 ? 30 + ownedCount * 20 : null);

    const renderVisitorNotes = (stolenBy, targetZone) => {
      const list = Array.isArray(stolenBy) ? stolenBy.map((x) => String(x || '').trim()).filter(Boolean) : [];
      if (!list.length) return '';
      const unitZh = targetZone === 'crystal' ? '颗晶石' : '棵药材';
      const unitEn = targetZone === 'crystal' ? 'crystal' : 'herb';
      const lines = list.map((name, idx) => {
        if (list.length === 1) {
          return isEn
            ? `<div>👣 Today <b>${esc(name)}</b> visited and took 1 ${unitEn}</div>`
            : `<div>👣 今天 <b>${esc(name)}</b> 来拜访，带走了一${unitZh}</div>`;
        }
        return isEn
          ? `<div>👣 Visitor #${idx + 1}: Today <b>${esc(name)}</b> visited and took 1 ${unitEn}</div>`
          : `<div>👣 ${idx + 1}号造访者：今天 <b>${esc(name)}</b> 来拜访，带走了一${unitZh}</div>`;
      }).join('');
      return `<div style="width:100%;margin-top:4px;padding:6px 8px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px dashed rgba(217,119,6,0.4);font-size:11.5px;line-height:1.45;color:#78350f;text-align:left;">${lines}</div>`;
    };

    let topRightHtml = '';
    if (zone === 'crystal') {
      const seedQty = st.inventory[BD.CRYSTAL_SEED_ID] || 0;
      topRightHtml = `<span class="ui-chip ${seedQty > 0 ? 'is-good' : 'is-bad'}">💎 ${isEn ? 'Seeds (Beast Crystal)' : '种子 · 野兽灵晶'}: ×${seedQty}</span>`;
    } else if (zone === 'herb') {
      const seedQty = st.inventory[BD.HERB_SEED_ID] || 0;
      topRightHtml = `<span class="ui-chip ${seedQty > 0 ? 'is-good' : 'is-bad'}">🌺 ${isEn ? 'Seeds (Peach Dew)' : '种子 · 桃花灵露草'}: ×${seedQty}</span>`;
    } else {
      const activeRod = BD.getRodDef(by.activeRodId) || BD.FISHING_RODS[0];
      const ownedRods = (by.ownedRods || ['rod_1_bamboo']).map((id) => BD.getRodDef(id)).filter(Boolean);
      topRightHtml = `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <label style="font-size:12px;font-weight:700;">🎣 ${isEn ? 'Rod' : '当前渔具'}:</label>
          <select id="by-rod-sel" class="ui-input" style="padding:4px 8px;font-size:12.5px;width:auto;">
            ${ownedRods.map((r) => `<option value="${r.id}" ${r.id === activeRod.id ? 'selected' : ''}>${r.icon} ${esc(isEn ? r.nameEn : r.name)} (${r.fishCount}${isEn ? ' ess/25m' : '精魄/25m'})</option>`).join('')}
          </select>
          <button type="button" class="ui-btn is-sm is-warm" id="by-goto-rods">${isEn ? '🛒 Buy Rods' : '🛒 买渔具'}</button>
        </div>
      `;
    }

    let selectorHtml = '';
    let pondDaily = null;
    if (zone === 'crystal') {
      const curCrop = BD.getCrystalCropDef(selectedCrystalId) || BD.CRYSTAL_CROPS[0];
      selectorHtml = `
        <div class="by-selector-box">
          <span style="font-size:12.5px;font-weight:800;">${isEn ? 'Crystal:' : '选择晶石：'}</span>
          ${BD.CRYSTAL_CROPS.map((c) => `
            <button type="button" class="by-crop-pill ${selectedCrystalId === c.id ? 'is-active' : ''}" data-pick-crystal="${c.id}">
              ${c.icon} ${esc(isEn ? c.nameEn : c.name)} · ${c.hours}h
            </button>
          `).join('')}
          <div class="by-qty-group">
            <span style="font-size:12px;font-weight:700;">${isEn ? 'Qty:' : '投入种子：'}</span>
            ${[1, 2, 3].map((q) => `
              <button type="button" class="by-qty-btn ${selectedCrystalQty === q ? 'is-active' : ''}" data-pick-cqty="${q}">×${q}</button>
            `).join('')}
          </div>
          <div style="width:100%;font-size:12px;color:var(--ui-text-soft);">${esc(isEn ? curCrop.descEn : curCrop.desc)}</div>
        </div>
      `;
    } else if (zone === 'herb') {
      const curCrop = BD.getHerbCropDef(selectedHerbId) || BD.HERB_CROPS[0];
      selectorHtml = `
        <div class="by-selector-box">
          <span style="font-size:12.5px;font-weight:800;">${isEn ? 'Herb (T4–T7):' : '选择高阶草药 (T4–T7)：'}</span>
          ${BD.HERB_CROPS.map((c) => `
            <button type="button" class="by-crop-pill ${selectedHerbId === c.id ? 'is-active' : ''}" data-pick-herb="${c.id}">
              ${c.icon} ${esc(isEn ? c.nameEn : c.name)} · ${c.hours}h
            </button>
          `).join('')}
          <div class="by-qty-group">
            <span style="font-size:12px;font-weight:700;">${isEn ? 'Qty:' : '投入种子：'}</span>
            ${[1, 2, 3, 4, 5].map((q) => `
              <button type="button" class="by-qty-btn ${selectedHerbQty === q ? 'is-active' : ''}" data-pick-hqty="${q}">×${q}</button>
            `).join('')}
          </div>
          <div style="width:100%;font-size:12px;color:var(--ui-text-soft);">${esc(isEn ? curCrop.descEn : curCrop.desc)}</div>
        </div>
      `;
    } else {
      const activeRod = BD.getRodDef(by.activeRodId) || BD.FISHING_RODS[0];
      pondDaily = Store.getPondDailyUsage ? Store.getPondDailyUsage() : { used: 0, limit: 4, remaining: 4, usedMin: 0, maxMin: 100, perSpotLimit: 4 };
      const perLim = pondDaily.perSpotLimit || 4;
      selectorHtml = `
        <div class="by-selector-box">
          <span style="font-size:13px;font-weight:800;">${activeRod.icon} ${esc(isEn ? activeRod.nameEn : activeRod.name)}</span>
          <span class="ui-chip is-good">${isEn ? `25m → ${activeRod.fishCount} Fish = ${activeRod.fishCount} Essences (100% Guaranteed)` : `25分钟必钓 ${activeRod.fishCount} 条鱼 = ${activeRod.fishCount} 个五行精魄（零概率 · 无需种子）`}</span>
          <span class="ui-chip ${pondDaily.remaining > 0 ? 'is-gold' : 'is-bad'}">${isEn ? `⏱️ Today: ${pondDaily.used}/${pondDaily.limit} (${perLim}/spot)` : `⏱️ 今日钓鱼：${pondDaily.used}/${pondDaily.limit} 次（每钓位 ${perLim} 次/日）`}</span>
          <span style="font-size:12px;color:var(--ui-text-soft);">${isEn ? `Max ${perLim} casts (${perLim * 25}m) per spot per day; 1h grace after ready (spoils if left > 1h 25m).` : `每个钓鱼位每天最多 ${perLim} 次（每钓位 ${perLim * 25} 分钟）；收成后保留 1 小时，超过 1 小时 25 分钟未收鱼儿会逃走。`}</span>
        </div>
      `;
    }

    const now = Date.now();
    const plotsHtml = [];
    for (let i = 0; i < 5; i++) {
      const ps = Store.getPlotStatus(zone, i, now);
      const plotNum = `#${i + 1}`;
      const spotDaily = (zone === 'pond' && Store.getPondDailyUsage)
        ? Store.getPondDailyUsage(i)
        : { used: 0, limit: 4, remaining: 4, maxMin: 100 };
      if (ps.status === 'unbought') {
        if (i === 0 && ownedCount === 0) {
          plotsHtml.push(`
            <div class="ui-card by-plot">
              <span class="by-plot-num">${plotNum}</span>
              <div class="by-plot-icon">🎁</div>
              <div class="by-plot-title">${isEn ? '1st Plot FREE Gift' : '向导免费赠送第 1 块'}</div>
              <div class="by-plot-meta">${isEn
                ? 'Requires Lv.30 & reading all 3 garden rules with Peach / Uncle Brown!'
                : '需达到 Lv.30 并与蜜桃姐姐/布朗大叔对话了解 3 段规则后免费领取！'
              }</div>
              <button type="button" class="ui-btn is-warm" data-by-talknpc="${zone}">${isEn ? '💬 Talk & Claim' : '💬 去听规则领地'}</button>
            </div>
          `);
          continue;
        }
        const isNext = i === ownedCount;
        const canBuyByLevel = i < cap;
        const price = BD.PLOT_RULES.prices[zone][i];
        const reqLv = i === 0 ? 30 : (30 + i * 20);
        if (isNext && canBuyByLevel) {
          plotsHtml.push(`
            <div class="ui-card by-plot">
              <span class="by-plot-num">${plotNum}</span>
              <div class="by-plot-icon">🪧</div>
              <div class="by-plot-title">${isEn ? `Plot ${i + 1} Available` : `可购买第 ${i + 1} 块地`}</div>
              <div class="by-plot-meta">${isEn ? `Unlock permanent ${zone} slot` : '解锁永久使用权'}</div>
              <button type="button" class="ui-btn is-warm" data-by-buyplot="${zone}">${isEn ? `Buy · ${price}G` : `购买 · ${price} 💰`}</button>
            </div>
          `);
        } else {
          plotsHtml.push(`
            <div class="ui-card by-plot is-locked">
              <span class="by-plot-num">${plotNum}</span>
              <div class="by-plot-icon">🔒</div>
              <div class="by-plot-title">${isEn ? `Plot ${i + 1} Locked` : `第 ${i + 1} 块未解锁`}</div>
              <div class="by-plot-meta">${canBuyByLevel
                ? (isEn ? 'Claim / buy previous plot first' : '请先领取或购买上一块地')
                : (isEn ? `Requires Lv.${reqLv}` : `角色达到 Lv.${reqLv} 可加购`)
              }</div>
              <button type="button" class="ui-btn" disabled>${isEn ? `Lv.${reqLv} · ${price}G` : `Lv.${reqLv} · ${price}G`}</button>
            </div>
          `);
        }
      } else if (ps.status === 'empty') {
        if (zone === 'crystal') {
          const crop = BD.getCrystalCropDef(selectedCrystalId) || BD.CRYSTAL_CROPS[0];
          plotsHtml.push(`
            <div class="ui-card by-plot">
              <span class="by-plot-num">${plotNum}</span>
              <div class="by-plot-icon">${crop.icon}</div>
              <div class="by-plot-title">${isEn ? 'Empty Crystal Bed' : '空闲晶石台'}</div>
              <div class="by-plot-meta">${isEn ? `Plant ${crop.nameEn} ×${selectedCrystalQty} (${crop.hours}h)` : `种 ${crop.name} ×${selectedCrystalQty} (${crop.hours}h)`}<br/>${isEn ? `Cost: Beast Crystal ×${selectedCrystalQty}` : `消耗野兽灵晶 ×${selectedCrystalQty}`}</div>
              <button type="button" class="ui-btn is-primary" data-by-plant="${i}">${isEn ? 'Plant Crystal' : '开始培育'}</button>
            </div>
          `);
        } else if (zone === 'herb') {
          const crop = BD.getHerbCropDef(selectedHerbId) || BD.HERB_CROPS[0];
          plotsHtml.push(`
            <div class="ui-card by-plot">
              <span class="by-plot-num">${plotNum}</span>
              <div class="by-plot-icon">${crop.icon}</div>
              <div class="by-plot-title">${isEn ? 'Empty Herb Bed' : '空闲草药畦'}</div>
              <div class="by-plot-meta">${isEn ? `Plant ${crop.nameEn} ×${selectedHerbQty} (${crop.hours}h)` : `种 ${crop.name} ×${selectedHerbQty} (${crop.hours}h)`}<br/>${isEn ? `Cost: Peach Dew ×${selectedHerbQty}` : `消耗桃花灵露草 ×${selectedHerbQty}`}</div>
              <button type="button" class="ui-btn is-primary" data-by-plant="${i}">${isEn ? 'Plant Herb' : '播下药种'}</button>
            </div>
          `);
        } else {
          const rod = BD.getRodDef(by.activeRodId) || BD.FISHING_RODS[0];
          const dailyCapped = spotDaily.remaining <= 0;
          const spotTag = isEn ? `Today ${spotDaily.used}/${spotDaily.limit}` : `今日 ${spotDaily.used}/${spotDaily.limit} 次`;
          plotsHtml.push(`
            <div class="ui-card by-plot">
              <span class="by-plot-num">${plotNum}</span>
              <div class="by-plot-icon">🎣</div>
              <div class="by-plot-title">${isEn ? 'Open Fishing Spot' : '空闲钓鱼位'}</div>
              <div class="by-plot-meta">${rod.icon} ${esc(isEn ? rod.nameEn : rod.name)}<br/>${isEn ? `25m → ${rod.fishCount} Essences · ${spotTag}` : `25分钟 → 必得 ${rod.fishCount} 精魄 · ${spotTag}`}</div>
              ${dailyCapped
                ? `<button type="button" class="ui-btn" disabled>${isEn ? `🌙 Spot Limit (${spotDaily.limit}/${spotDaily.limit})` : `🌙 本钓位今日已满 ${spotDaily.limit}/${spotDaily.limit} 次`}</button>`
                : `<button type="button" class="ui-btn is-primary" data-by-plant="${i}">${isEn ? 'Cast Line (Free)' : '免费下竿挂机'}</button>`}
            </div>
          `);
        }
      } else if (ps.status === 'growing') {
        const rec = ps.rec;
        const pct = Math.round(ps.progress * 100);
        let icon = '🎣', title = '', sub = '';
        if (zone === 'crystal') {
          const crop = BD.getCrystalCropDef(rec.cropId);
          icon = crop ? crop.icon : '💎';
          title = (crop ? (isEn ? crop.nameEn : crop.name) : rec.cropId) + ` ×${rec.qty}`;
          sub = isEn ? `Growing · ${formatDuration(ps.remainingMs, true)} left` : `结晶中 · 剩余 ${formatDuration(ps.remainingMs, false)}`;
        } else if (zone === 'herb') {
          const crop = BD.getHerbCropDef(rec.cropId);
          icon = crop ? crop.icon : '🌿';
          title = (crop ? (isEn ? crop.nameEn : crop.name) : rec.cropId) + ` ×${rec.qty}`;
          sub = isEn ? `Growing · ${formatDuration(ps.remainingMs, true)} left` : `生长中 · 剩余 ${formatDuration(ps.remainingMs, false)}`;
        } else {
          const rod = BD.getRodDef(rec.rodId);
          icon = rod ? rod.icon : '🎣';
          title = isEn ? `Fishing (${rec.fishCount} essences)` : `垂钓中（必得 ${rec.fishCount} 精魄）`;
          sub = `${formatDuration(ps.remainingMs, isEn)} · ${pct}% · ${isEn ? `Today ${spotDaily.used}/${spotDaily.limit}` : `今日 ${spotDaily.used}/${spotDaily.limit}`}`;
        }
        plotsHtml.push(`
          <div class="ui-card by-plot">
            <span class="by-plot-num">${plotNum}</span>
            <div class="by-plot-icon">${icon}</div>
            <div class="by-plot-title">${esc(title)}</div>
            <div class="by-progress"><i style="width:${pct}%"></i></div>
            <div class="by-plot-meta">${esc(sub)}</div>
            <button type="button" class="ui-btn" disabled>${isEn ? 'In Progress' : '耐心等待中…'}</button>
          </div>
        `);
      } else if (ps.status === 'ready') {
        const rec = ps.rec;
        let icon = '✨', title = '';
        let yieldNote = '';
        let visitorHtml = '';
        if (zone === 'crystal') {
          const crop = BD.getCrystalCropDef(rec.cropId);
          icon = crop ? crop.icon : '💎';
          const origQty = Math.max(1, Number(rec.qty) || 1);
          const stolen = Math.max(0, Math.floor(Number(rec.stolenCount) || 0));
          const netQty = Math.max(Math.ceil(origQty * 0.5), origQty - stolen);
          title = (crop ? (isEn ? crop.nameEn : crop.name) : rec.cropId) + ` ×${netQty}`;
          if (stolen > 0) {
            yieldNote = isEn ? `<br/>Shared ${stolen} · Remaining ${netQty}/${origQty}` : `<br/>好友带走 ${stolen} · 剩余可收 ${netQty}/${origQty}`;
          }
          visitorHtml = renderVisitorNotes(rec.stolenBy, zone);
        } else if (zone === 'herb') {
          const crop = BD.getHerbCropDef(rec.cropId);
          icon = crop ? crop.icon : '🌿';
          const origQty = Math.max(1, Number(rec.qty) || 1);
          const stolen = Math.max(0, Math.floor(Number(rec.stolenCount) || 0));
          const netQty = Math.max(Math.ceil(origQty * 0.5), origQty - stolen);
          title = (crop ? (isEn ? crop.nameEn : crop.name) : rec.cropId) + ` ×${netQty}`;
          if (stolen > 0) {
            yieldNote = isEn ? `<br/>Shared ${stolen} · Remaining ${netQty}/${origQty}` : `<br/>好友带走 ${stolen} · 剩余可收 ${netQty}/${origQty}`;
          }
          visitorHtml = renderVisitorNotes(rec.stolenBy, zone);
        } else {
          icon = '🐟';
          title = isEn ? `${rec.fishCount} Fish Ready!` : `大丰收 · ${rec.fishCount} 精魄！`;
        }
        plotsHtml.push(`
          <div class="ui-card by-plot is-ready">
            <span class="by-plot-num">${plotNum}</span>
            <div class="by-plot-icon">${icon}</div>
            <div class="by-plot-title">${esc(title)}</div>
            <div class="by-plot-meta" style="color:#8a5300;font-weight:700;">
              ${isEn ? `Spoils in ${formatDuration(ps.spoilRemainingMs, true)}` : `逾期倒计时：${formatDuration(ps.spoilRemainingMs, false)}`}${yieldNote}${zone === 'pond' ? `<br/>${isEn ? `Today ${spotDaily.used}/${spotDaily.limit}` : `今日 ${spotDaily.used}/${spotDaily.limit} 次`}` : ''}
            </div>
            ${visitorHtml}
            <button type="button" class="ui-btn is-warm" data-by-harvest="${i}">${isEn ? '✨ Harvest Now!' : '✨ 立即收成'}</button>
          </div>
        `);
      } else if (ps.status === 'spoiled') {
        const stories = (BD.SPOIL_STORIES && BD.SPOIL_STORIES[zone]) || [];
        const story = stories.length ? stories[ps.spoilStoryIdx % stories.length] : { zh: '逾期太久无法收成！', en: 'Overdue and spoiled!' };
        plotsHtml.push(`
          <div class="ui-card by-plot is-spoiled">
            <span class="by-plot-num">${plotNum}</span>
            <div class="by-plot-icon">💨</div>
            <div class="by-plot-title">${isEn ? 'Overdue & Spoiled!' : '逾期作废啦！'}</div>
            <div class="by-plot-meta">${esc(isEn ? story.en : story.zh)}${zone === 'pond' ? `<br/>${isEn ? `Today ${spotDaily.used}/${spotDaily.limit}` : `今日 ${spotDaily.used}/${spotDaily.limit} 次`}` : ''}</div>
            <button type="button" class="ui-btn is-danger" data-by-clear="${i}">${isEn ? '🧹 Clear Plot' : '🧹 清理重来'}</button>
          </div>
        `);
      }
    }

    bodyEl.innerHTML = `
      <div class="by-top-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="ui-chip">${isEn ? `Plots Owned: ${ownedCount}/${cap} (Max 5)` : `已购地块：${ownedCount} / 当前上限 ${cap}（5 封顶）`}</span>
          ${nextUnlockLv && ownedCount >= cap ? `<span class="ui-chip is-gold">${isEn ? `Next +1 slot at Lv.${nextUnlockLv}` : `升到 Lv.${nextUnlockLv} 可再买 1 块`}</span>` : ''}
        </div>
        ${topRightHtml}
      </div>
      ${selectorHtml}
      <div class="by-grid">${plotsHtml.join('')}</div>
    `;

    // Bind events
    const rodSel = bodyEl.querySelector('#by-rod-sel');
    if (rodSel) {
      rodSel.addEventListener('change', () => {
        Store.equipFishingRod(rodSel.value);
        render();
      });
    }
    const gotoRods = bodyEl.querySelector('#by-goto-rods');
    if (gotoRods) {
      gotoRods.addEventListener('click', () => {
        close();
        if (Bazaar && typeof Bazaar.open === 'function') Bazaar.open('rods');
      });
    }
    bodyEl.querySelectorAll('[data-pick-crystal]').forEach((b) => {
      b.onclick = () => { selectedCrystalId = b.dataset.pickCrystal; render(); };
    });
    bodyEl.querySelectorAll('[data-pick-cqty]').forEach((b) => {
      b.onclick = () => { selectedCrystalQty = Number(b.dataset.pickCqty) || 3; render(); };
    });
    bodyEl.querySelectorAll('[data-pick-herb]').forEach((b) => {
      b.onclick = () => { selectedHerbId = b.dataset.pickHerb; render(); };
    });
    bodyEl.querySelectorAll('[data-pick-hqty]').forEach((b) => {
      b.onclick = () => { selectedHerbQty = Number(b.dataset.pickHqty) || 5; render(); };
    });
    bodyEl.querySelectorAll('[data-by-talknpc]').forEach((b) => {
      b.onclick = () => {
        const stepMap = { crystal: 0, herb: 1, pond: 2 };
        const step = stepMap[b.dataset.byTalknpc] || 0;
        close();
        if (global.GHIBLI_RPG && global.GHIBLI_RPG.BackyardWorldScene && typeof global.GHIBLI_RPG.BackyardWorldScene.openHostDialog === 'function') {
          global.GHIBLI_RPG.BackyardWorldScene.openHostDialog(step);
        } else {
          flashToast(isEn ? 'Talk to Peach or Uncle Brown near spawn!' : '请前往出生点前方与蜜桃姐姐/布朗大叔对话哦！');
        }
      };
    });
    bodyEl.querySelectorAll('[data-by-buyplot]').forEach((b) => {
      b.onclick = () => {
        const res = Store.buyBackyardPlot(b.dataset.byBuyplot);
        flashToast(res.ok ? (isEn ? `Unlocked plot #${res.owned}!` : `✓ 成功购买第 ${res.owned} 块地！`) : res.reason);
        render();
      };
    });
    bodyEl.querySelectorAll('[data-by-plant]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.byPlant);
        let res;
        if (zone === 'crystal') res = Store.plantCrystal(idx, selectedCrystalId, selectedCrystalQty);
        else if (zone === 'herb') res = Store.plantHerb(idx, selectedHerbId, selectedHerbQty);
        else res = Store.startFishing(idx);
        if (res.ok) {
          flashToast(zone === 'pond'
            ? (isEn ? `Cast line! Guaranteed ${res.fishCount} essences in 25m.` : `🎣 下竿成功！25分钟后必收 ${res.fishCount} 个精魄！`)
            : (isEn ? `Planted ×${res.qty}!` : `🌱 种植成功 ×${res.qty}！`));
        } else {
          flashToast(res.reason);
        }
        render();
      };
    });
    bodyEl.querySelectorAll('[data-by-harvest]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.byHarvest);
        const res = Store.harvestPlot(zone, idx);
        if (res.ok) {
          if (zone === 'pond') {
            const items = (getRefs().DATA && getRefs().DATA.ITEMS) || {};
            const summary = Object.entries(res.gainedEssences).map(([eid, q]) => {
              const def = items[eid];
              return `${def ? def.icon : '✨'}${def ? (isEn ? def.nameEn : def.name) : eid} ×${q}`;
            }).join(isEn ? ', ' : '、');
            flashToast(isEn ? `Caught ${res.fishCount} fish (${res.sampleFish}) → ${summary}` : `🐟 钓起 ${res.fishCount} 条${res.sampleFish}！获得：${summary}`);
          } else {
            const nm = res.item ? (isEn ? res.item.nameEn : res.item.name) : res.itemId;
            const stolenNote = res.stolenCount > 0
              ? (isEn ? ` (${res.stolenCount} shared with friends, ≥50% protected!)` : `（期间有好友顺走了 ${res.stolenCount} 份，已为你贴心守护至少 50% 收成）`)
              : '';
            flashToast(isEn ? `Harvested ${nm} ×${res.qty}!${stolenNote}` : `✨ 成功收获 ${nm} ×${res.qty}！${stolenNote}`);
          }
        } else if (res.spoiled) {
          flashToast(res.story);
        } else {
          flashToast(res.reason);
        }
        render();
      };
    });
    bodyEl.querySelectorAll('[data-by-clear]').forEach((b) => {
      b.onclick = () => {
        Store.clearSpoiledPlot(zone, Number(b.dataset.byClear));
        flashToast(isEn ? 'Plot cleared!' : '🧹 已清理干净，可以重新种植啦！');
        render();
      };
    });
  }

  function isOpen() {
    const m = document.getElementById('by-modal');
    return Boolean(m && m.classList.contains('is-open'));
  }

  function open(tab = 'crystal') {
    if (['crystal', 'herb', 'pond'].includes(tab)) activeTab = tab;
    const modal = ensureModal();
    modal.classList.add('is-open');
    const { Store, I18N } = getRefs();
    if (Store && !unsubFn) unsubFn = Store.subscribe(() => { if (isOpen()) render(); });
    if (I18N && typeof I18N.subscribe === 'function' && !modal.dataset.i18nBound) {
      modal.dataset.i18nBound = '1';
      I18N.subscribe(() => { if (isOpen()) render(); });
    }
    clearInterval(tickTimer);
    tickTimer = setInterval(() => { if (isOpen()) render(); }, 1000);
    render();
  }

  function close() {
    const modal = document.getElementById('by-modal');
    if (modal) modal.classList.remove('is-open');
    clearInterval(tickTimer);
    tickTimer = null;
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BackyardUI = { open, close, isOpen, render };
})(window);
