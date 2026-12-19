(function (global) {
  'use strict';
  if (global.GHIBLI_RPG && global.GHIBLI_RPG.BazaarUI) return;

  const SELF_SRC = (global.document && global.document.currentScript && global.document.currentScript.src) || '';
  const ROOT = SELF_SRC ? SELF_SRC.replace(/game\/bazaar-ui\.js(\?.*)?$/, '') : '';

  let styleInjected = false;
  let activeTab = 'exchange';      // 'exchange' | 'rods' | 'houses' | 'decor'
  let activeExchangeSub = 'browse'; // 'browse' | 'sell' | 'mine'
  let activeDecorSub = 'all';       // 'all' | 'lamp' | 'furniture' | 'ornament'
  let activeFurnitureSub = 'all';   // 'all' | 'rest' | 'desk' | 'cabinet' | 'rug'
  const sliderDrafts = {};          // key -> discountPct (50..95)
  let tickTimer = null;
  let toastTimer = null;
  let unsubFn = null;
  let cloudShelf = [];
  let cloudLoaded = false;
  let cloudLoading = false;
  let cloudOffline = false;
  let actionInFlight = false;
  let lastCloudRefreshAt = 0;

  function getRefs() {
    const R = global.GHIBLI_RPG || {};
    return {
      DATA: R.DATA,
      I18N: R.I18N,
      Store: R.PlayerStore,
      BD: R.BACKYARD_DATA,
      NAV: R.NAV,
      EQUIP: global.GHIBLI_EQUIP,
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
    st.id = 'bz-ui-styles';
    st.textContent = `
      #bz-modal .bz-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
      #bz-modal .bz-card { display: flex; flex-direction: column; gap: 8px; padding: 14px; }
      #bz-modal .bz-head-row { display: flex; align-items: flex-start; gap: 10px; }
      #bz-modal .bz-ico { width: 50px; height: 50px; font-size: 28px; flex-shrink: 0; }
      #bz-modal .bz-name { font-weight: 800; font-size: 14px; line-height: 1.25; }
      #bz-modal .bz-sub { font-size: 12px; color: var(--ui-text-soft); line-height: 1.4; }
      #bz-modal .bz-tags { display: flex; flex-wrap: wrap; gap: 4px; }
      #bz-modal .bz-price-row { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-weight: 800; }
      #bz-modal .bz-price { font-family: var(--ui-font-num); font-size: 15.5px; color: var(--ui-gold-ink); }
      #bz-modal .bz-strike { text-decoration: line-through; opacity: 0.55; font-size: 12px; font-weight: 600; }
      #bz-modal .bz-slider-box {
        padding: 9px 10px; border-radius: 10px; background: var(--ui-inset-bg);
        border: 1px solid var(--ui-card-border); display: flex; flex-direction: column; gap: 6px;
      }
      #bz-modal .bz-slider-box input[type="range"] { width: 100%; accent-color: var(--ui-warm-solid); cursor: pointer; }
      #bz-modal .bz-actions { display: flex; gap: 6px; margin-top: auto; }
      #bz-modal .bz-actions .ui-btn { flex: 1; }
      #bz-modal .bz-banner {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
        padding: 10px 14px; border-radius: var(--ui-card-radius); background: var(--ui-inset-bg);
        border: 1px solid var(--ui-card-border); margin-bottom: 12px; font-size: 12.5px;
      }
      @media (max-width: 560px) {
        #bz-modal .bz-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(st);
  }

  function flashToast(msg) {
    const el = document.getElementById('bz-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  function speedLabel(pct, isEn) {
    if (pct <= 60) return isEn ? '⚡ Auto-Buyout (~25s)' : '⚡ 集市自动收购（约25秒）';
    if (pct <= 80) return isEn ? '🤝 Player Trade · Sweet Spot' : '🤝 玩家自主交易 · 性价比佳';
    return isEn ? '💎 Player Trade · Premium' : '💎 玩家自主交易 · 精品高价';
  }

  async function refreshCloudBazaar(silent = false) {
    const { Store } = getRefs();
    if (!Store || typeof Store.isCloudBazaarActive !== 'function' || !Store.isCloudBazaarActive()) {
      cloudOffline = true;
      cloudLoaded = true;
      cloudLoading = false;
      if (!silent && isOpen()) render();
      return;
    }
    if (cloudLoading) return;
    cloudLoading = true;
    if (!cloudLoaded && isOpen()) render();
    try {
      const [shelfRes, mineRes] = await Promise.all([
        typeof Store.fetchCloudBazaarShelf === 'function'
          ? Store.fetchCloudBazaarShelf()
          : Promise.resolve({ ok: false, offline: true, listings: [] }),
        typeof Store.syncMyCloudBazaarListings === 'function'
          ? Store.syncMyCloudBazaarListings()
          : Promise.resolve({ ok: false, offline: true, listings: [] })
      ]);
      if ((shelfRes && shelfRes.offline) || (mineRes && mineRes.offline)) {
        cloudOffline = true;
      } else {
        cloudOffline = false;
        if (shelfRes && shelfRes.ok) {
          cloudShelf = Array.isArray(shelfRes.listings) ? shelfRes.listings : [];
        }
      }
      cloudLoaded = true;
      lastCloudRefreshAt = Date.now();
    } catch (_) {
      cloudLoaded = true;
    } finally {
      cloudLoading = false;
      if (isOpen()) render();
    }
  }

  function getCottageHref(lang) {
    const { NAV, I18N } = getRefs();
    const curFile = (NAV && NAV.getCurrentWorldFile && NAV.getCurrentWorldFile()) || 'candy-clay-world.html';
    if (NAV && typeof NAV.withReturn === 'function') return NAV.withReturn('cottage.html', curFile, lang);
    return I18N ? I18N.withLang('cottage.html', lang) : 'cottage.html';
  }

  function ensureModal() {
    ensureThemeManager();
    injectStyles();
    let modal = document.getElementById('bz-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'bz-modal';
    modal.className = 'ui-modal ui-scope';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="ui-modal-card ui-sheet" tabindex="-1">
        <header class="ui-sheet-head">
          <div class="ui-sheet-who">
            <div class="ui-icon ui-sheet-avatar" aria-hidden="true">🏪</div>
            <div>
              <div class="ui-sheet-title" id="bz-title">糖果巧克力互通集市</div>
              <div class="ui-sheet-sub" id="bz-sub"></div>
            </div>
          </div>
          <div class="ui-sheet-tools">
            <span class="ui-chip is-gold is-lg" id="bz-gold">💰 0</span>
            <span id="bz-theme"></span>
            <button type="button" class="ui-btn is-icon" id="bz-lang-btn">中</button>
            <button type="button" class="ui-btn is-icon" id="bz-close-btn">✕</button>
          </div>
        </header>
        <div class="ui-sheet-nav">
          <div class="ui-tabs is-big" id="bz-tabs" role="tablist"></div>
          <div class="ui-tabs" id="bz-subtabs" role="tablist"></div>
        </div>
        <div class="ui-sheet-body" id="bz-body"></div>
        <div class="ui-sheet-toast" id="bz-toast" role="status" aria-live="polite"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#bz-close-btn').addEventListener('click', close);
    modal.querySelector('#bz-lang-btn').addEventListener('click', () => {
      const { I18N } = getRefs();
      if (I18N) { I18N.toggleLang(); render(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) close();
    });
    return modal;
  }

  function render() {
    const modal = document.getElementById('bz-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    const { I18N, Store, BD, EQUIP, UITheme } = getRefs();
    if (!Store || !BD) return;

    Store.tickSimBazaarSales();
    const lang = I18N ? I18N.getLang() : 'zh';
    const isEn = lang === 'en';
    const st = Store.getState();
    const myListings = (st.bazaar && st.bazaar.myListings) || [];
    const soldClaimCount = myListings.filter((l) => l.status === 'sold').length;

    modal.querySelector('#bz-title').textContent = isEn ? 'Candy-Chocolate Maker Bazaar' : '糖果巧克力互通集市';
    modal.querySelector('#bz-sub').textContent = isEn
      ? 'Trade relics, refined gear & rods, and buy cottage homes & decor with Gold!'
      : '金币互通交易 · 寄售未穿戴神器、炼化装备与闲置渔具 · 选购小屋户型与家具';
    modal.querySelector('#bz-gold').textContent = `💰 ${st.gold}`;
    modal.querySelector('#bz-lang-btn').textContent = isEn ? '中' : 'EN';
    if (UITheme) UITheme.mountPicker(modal.querySelector('#bz-theme'));

    const mainTabs = [
      { id: 'exchange', label: isEn ? `🏷️ Player Market${soldClaimCount ? ` (${soldClaimCount})` : ''}` : `🏷️ 玩家寄售行${soldClaimCount ? ` (${soldClaimCount})` : ''}` },
      { id: 'rods', label: isEn ? '🎣 Fishing Rods' : '🎣 渔具专柜' },
      { id: 'houses', label: isEn ? '🏠 Cottage Models' : '🏠 小屋户型' },
      { id: 'decor', label: isEn ? '🛋️ Lamps & Decor' : '🛋️ 灯饰·家具·摆设' }
    ];
    modal.querySelector('#bz-tabs').innerHTML = mainTabs.map((t) => `
      <button type="button" role="tab" class="ui-tab ${activeTab === t.id ? 'is-active' : ''}" data-bztab="${t.id}">${t.label}</button>
    `).join('');
    modal.querySelectorAll('[data-bztab]').forEach((b) => {
      b.onclick = () => {
        activeTab = b.dataset.bztab;
        if (activeTab === 'exchange' && (Date.now() - lastCloudRefreshAt > 2000)) {
          refreshCloudBazaar(true);
        }
        render();
      };
    });

    const subEl = modal.querySelector('#bz-subtabs');
    const bodyEl = modal.querySelector('#bz-body');

    if (activeTab === 'exchange') {
      subEl.style.display = 'flex';
      const exSubs = [
        { id: 'browse', label: isEn ? '🛍️ Browse Shelf' : '🛍️ 逛货架买好货' },
        { id: 'sell', label: isEn ? '📤 List Gear / Rods' : '📤 挂牌我的装备/渔具' },
        { id: 'mine', label: isEn ? `📦 My Stall (${myListings.length})` : `📦 我的摊位 (${myListings.length})` }
      ];
      subEl.innerHTML = exSubs.map((t) => `
        <button type="button" role="tab" class="ui-tab ${activeExchangeSub === t.id ? 'is-active' : ''}" data-bzexsub="${t.id}">${t.label}</button>
      `).join('');
      subEl.querySelectorAll('[data-bzexsub]').forEach((b) => {
        b.onclick = () => {
          activeExchangeSub = b.dataset.bzexsub;
          if ((activeExchangeSub === 'browse' || activeExchangeSub === 'mine') && (Date.now() - lastCloudRefreshAt > 1500)) {
            refreshCloudBazaar(true);
          }
          render();
        };
      });

      const isOnlineBazaar = !cloudOffline && typeof Store.isCloudBazaarActive === 'function' && Store.isCloudBazaarActive();

      if (activeExchangeSub === 'browse') {
        const renderBrowseCard = (o, isCloud) => {
          const isMine = isCloud && Boolean(o.isMine);
          const isSimSold = !isCloud && Boolean(o.simSoldOut);
          const sellerBadge = !isCloud
            ? `<span class="ui-chip">${isEn ? '🧳 Resident' : '🧳 游历旅人'}</span>`
            : '';
          const cardStyle = isMine
            ? 'border-color:var(--ui-gold);'
            : (isSimSold ? 'opacity:0.72;' : '');

          if (o.kind === 'rod') {
            const rodId = o.rodId || o.itemId;
            const rod = BD.getRodDef(rodId);
            const owned = (st.backyard && st.backyard.ownedRods || []).includes(rodId);
            const reqLv = (rod && rod.reqLevel) || 1;
            const lvLocked = (st.level || 1) < reqLv;
            let actionBtnHtml = '';
            if (isMine) {
              actionBtnHtml = `<button type="button" class="ui-btn" disabled>${isEn ? '📦 My Listing' : '📦 我的挂牌'}</button>`;
            } else if (isSimSold) {
              actionBtnHtml = `<button type="button" class="ui-btn" disabled>${isEn ? '✅ Sold Today' : '✅ 今日已售出'}</button>`;
            } else {
              const btnAttr = isCloud ? `data-bz-buycloud="${esc(o.listingId)}"` : `data-bz-buyoffer="${esc(o.offerId)}"`;
              const disabled = (owned || lvLocked || (isCloud && actionInFlight)) ? 'disabled' : '';
              const label = owned
                ? (isEn ? '✓ Owned' : '✓ 已有同款')
                : (lvLocked ? (isEn ? `🔒 Lv.${reqLv}+` : `🔒 需 Lv.${reqLv}`) : (isEn ? 'Buy Now' : '金币买下'));
              actionBtnHtml = `<button type="button" class="ui-btn is-primary" ${btnAttr} ${disabled}>${label}</button>`;
            }
            return `
              <div class="ui-card bz-card" style="${cardStyle}">
                <div class="bz-head-row">
                  <div class="ui-icon bz-ico">${rod ? rod.icon : '🎣'}</div>
                  <div>
                    <div class="bz-name">${esc(rod ? (isEn ? rod.nameEn : rod.name) : rodId)}</div>
                    <div class="bz-sub">${isEn ? 'Seller' : '卖家'}: <b>${esc(o.sellerNickname)}</b> (Lv.${o.sellerLevel || 1})</div>
                  </div>
                </div>
                <div class="bz-tags">
                  ${sellerBadge}
                  <span class="ui-chip is-good">25m → ${rod ? rod.fishCount : 1}${isEn ? ' ess' : '精魄'}</span>
                  <span class="ui-chip ${lvLocked ? '' : 'is-good'}">${lvLocked ? '🔒 ' : ''}Lv.${reqLv}+</span>
                  <span class="ui-chip is-gold">${o.discountPct}%</span>
                </div>
                <div class="bz-price-row">
                  <span class="bz-price">💰 ${o.askPrice}</span>
                  <span class="bz-strike">${o.marketPrice}G</span>
                </div>
                <div class="bz-actions">${actionBtnHtml}</div>
              </div>
            `;
          }

          const item = EQUIP && EQUIP.getItem ? EQUIP.getItem(o.itemId) : null;
          const nm = item ? (isEn ? item.nameEn : item.name) : o.itemId;
          const refLv = Number(o.refine && o.refine.level) || 0;
          const refPct = Number(o.refine && o.refine.bonusPct) || 0;
          const ownedEq = (st.ownedEquip || []).includes(o.itemId);
          let actionBtnHtml = '';
          if (isMine) {
            actionBtnHtml = `<button type="button" class="ui-btn" disabled>${isEn ? '📦 My Listing' : '📦 我的挂牌'}</button>`;
          } else if (isSimSold) {
            actionBtnHtml = `<button type="button" class="ui-btn" disabled>${isEn ? '✅ Sold Today' : '✅ 今日已售出'}</button>`;
          } else {
            const btnAttr = isCloud ? `data-bz-buycloud="${esc(o.listingId)}"` : `data-bz-buyoffer="${esc(o.offerId)}"`;
            const disabled = (ownedEq || (isCloud && actionInFlight)) ? 'disabled' : '';
            const label = ownedEq ? (isEn ? '✓ Owned' : '✓ 已有同款') : (isEn ? 'Buy Gear' : '金币购买');
            actionBtnHtml = `<button type="button" class="ui-btn is-primary" ${btnAttr} ${disabled}>${label}</button>`;
          }
          return `
            <div class="ui-card bz-card" style="${cardStyle}">
              <div class="bz-head-row">
                <div class="ui-icon bz-ico">${item ? item.icon : '⚔️'}</div>
                <div>
                  <div class="bz-name">${esc(nm)}</div>
                  <div class="bz-sub">${isEn ? 'Seller' : '卖家'}: <b>${esc(o.sellerNickname)}</b> (Lv.${o.sellerLevel || 1})</div>
                </div>
              </div>
              <div class="bz-tags">
                ${sellerBadge}
                <span class="ui-chip is-relic">${refLv >= 1 ? `✨ +${refLv} (+${refPct}%)` : (isEn ? '👑 Unrefined Relic' : '👑 原生神器')}</span>
                <span class="ui-chip is-gold">${o.discountPct}% ${isEn ? 'Market' : '市场价'}</span>
              </div>
              <div class="bz-price-row">
                <span class="bz-price">💰 ${o.askPrice}</span>
                <span class="bz-strike">${isEn ? 'Market' : '参考'} ${o.marketPrice}G</span>
              </div>
              <div class="bz-actions">${actionBtnHtml}</div>
            </div>
          `;
        };

        let realSectionHtml = '';
        if (isOnlineBazaar) {
          if (!cloudLoaded && cloudLoading) {
            realSectionHtml = `<div class="bz-banner"><span>⏳ ${isEn ? 'Loading live player market shelf...' : '正在加载同服真实玩家货架...'}</span></div>`;
          } else if (cloudShelf.length > 0) {
            realSectionHtml = `
              <div class="bz-banner">
                <span>🤝 <b>${isEn ? 'Live Player Shelf' : '同服真实玩家货架'}</b> · ${isEn ? 'Only seller nicknames are shown for child safety.' : '为保护小朋友隐私，仅显示卖家昵称。'}</span>
                <button type="button" class="ui-btn is-sm" data-bz-refresh>${cloudLoading ? '⏳' : (isEn ? '🔄 Refresh' : '🔄 刷新货架')}</button>
              </div>
              <div class="bz-grid" style="margin-bottom:16px;">
                ${cloudShelf.map((o) => renderBrowseCard(o, true)).join('')}
              </div>
            `;
          } else {
            realSectionHtml = `
              <div class="bz-banner">
                <span>🤝 <b>${isEn ? 'Live Player Shelf' : '同服真实玩家货架'}</b> · ${isEn ? 'No player listings right now (65%–95% listings appear here). Browse today\'s resident stalls below!' : '当前暂无其他玩家挂牌（65%–95% 寄售将展示在此处），下方可逛每日游历旅人货架！'}</span>
                <button type="button" class="ui-btn is-sm" data-bz-refresh>${cloudLoading ? '⏳' : (isEn ? '🔄 Refresh' : '🔄 刷新货架')}</button>
              </div>
            `;
          }
        }

        const offers = Store.getSimBazaarOffers();
        const digest = typeof Store.getDailySimBazaarDigest === 'function' ? Store.getDailySimBazaarDigest() : null;
        const dailyHighlight = digest
          ? (isEn
            ? `📅 <b>Daily Resident Stalls (${esc(digest.dateKey)})</b> · Refreshes daily at 00:00 · ${digest.soldTodayCount} traded today`
            : `📅 <b>每日游历旅人货架（${esc(digest.dateKey)}）</b> · 每日 0 点更新商品 · 今日已成交 ${digest.soldTodayCount} 件`)
          : (isEn ? '🧳 Daily Resident Stalls' : '🧳 每日游历旅人货架');

        const simSectionHtml = offers.length
          ? `
            <div class="bz-banner">
              <span>${dailyHighlight}</span>
            </div>
            <div class="bz-grid">
              ${offers.map((o) => renderBrowseCard(o, false)).join('')}
            </div>
          `
          : `<div class="bz-banner"><span>${isEn ? 'All of today\'s resident offers have been bought! Check back tomorrow at 00:00.' : '今天游历旅人的货架已经被你全部抢光啦，明天 0 点会更新新货！'}</span></div>`;

        bodyEl.innerHTML = realSectionHtml + simSectionHtml;
      } else if (activeExchangeSub === 'sell') {
        const equippedVals = new Set(Object.values(st.equipped || {}).filter(Boolean));
        const sellableGear = [];
        for (const eqId of (st.ownedEquip || [])) {
          if (equippedVals.has(eqId)) continue;
          const item = EQUIP && EQUIP.getItem ? EQUIP.getItem(eqId) : null;
          if (!item || !EQUIP.isRefinable || !EQUIP.isRefinable(item)) continue;
          const rawRef = st.equipRefines && st.equipRefines[eqId];
          const hasRefine = Boolean(rawRef && Number(rawRef.level) >= 1);
          const isRelic = Boolean(item.bossDropOnly || item.setId);
          if (isRelic || hasRefine) {
            const ref = hasRefine ? rawRef : { level: 0, bonusPct: 0 };
            sellableGear.push({ item, ref, isRelic, fromSpare: false, spareQty: 0, val: Store.computeEquipMarketValue(eqId, ref) });
          }
        }
        for (const [eqId, rawQty] of Object.entries(st.spareEquipCounts || {})) {
          const spareQty = Math.max(0, Math.floor(Number(rawQty) || 0));
          if (spareQty <= 0) continue;
          const item = EQUIP && EQUIP.getItem ? EQUIP.getItem(eqId) : null;
          if (!item || !EQUIP.isRefinable || !EQUIP.isRefinable(item)) continue;
          const ref = { level: 0, bonusPct: 0 };
          sellableGear.push({ item, ref, isRelic: true, fromSpare: true, spareQty, val: Store.computeEquipMarketValue(eqId, ref) });
        }
        sellableGear.sort((a, b) => (Number(Boolean(b.fromSpare)) - Number(Boolean(a.fromSpare))) || ((b.ref.level || 0) - (a.ref.level || 0)) || ((b.val.marketPrice || 0) - (a.val.marketPrice || 0)));
        const activeRodId = st.backyard && st.backyard.activeRodId;
        const sellableRods = (st.backyard && st.backyard.ownedRods || [])
          .map((rid) => BD.getRodDef(rid))
          .filter((r) => r && !r.starter && r.id !== activeRodId);

        if (!sellableGear.length && !sellableRods.length) {
          bodyEl.innerHTML = `
            <div class="bz-banner">
              <div>
                <strong>${isEn ? 'No listable relics, refined gear, or idle rods yet' : '暂时没有可挂牌的神器、炼化装备或闲置渔具'}</strong><br/>
                <span class="ui-faint">${isEn ? 'Unequip Divine Artifacts (refined or +0), +1 refined gear, or switch off a purchased fishing rod to list it at 50%–95% value!' : '卸下未穿戴的神器（含未炼化）或至少炼化 +1 的高级装备，或换下闲置的进阶渔具，即可按市场价 50%–95% 挂牌出售！'}</span>
              </div>
            </div>
          `;
          return;
        }

        const cards = [];
        for (const g of sellableGear) {
          const draftKey = (g.fromSpare ? 'spare_eq_' : 'eq_') + g.item.id;
          const pct = sliderDrafts[draftKey] || 75;
          const ask = Math.max(1, Math.round(g.val.marketPrice * pct / 100));
          const isRefined = !g.fromSpare && Number(g.ref && g.ref.level) >= 1;
          const subBadge = g.fromSpare
            ? (isEn ? `👑 Extra Relic ×${g.spareQty} (Ready to List)` : `👑 多余神器 ×${g.spareQty}（可直接挂牌，不影响穿戴）`)
            : isRefined
              ? `✨ +${g.ref.level} (+${g.ref.bonusPct}%)`
              : (isEn ? '👑 Relic (Unrefined)' : '👑 原生神器（未炼化）');
          const priceLine = isRefined
            ? (isEn ? `Base ${g.val.baseValue}G + Refine ${g.val.refineCost}G = <b>${g.val.marketPrice}G</b>` : `基础 ${g.val.baseValue}G + 炼化成本 ${g.val.refineCost}G = 市场价 <b>${g.val.marketPrice}G</b>`)
            : (isEn ? `Base Value: <b>${g.val.marketPrice}G</b>` : `基础市场价：<b>${g.val.marketPrice}G</b>`);
          cards.push(`
            <div class="ui-card bz-card" data-list-wrap="${draftKey}">
              <div class="bz-head-row">
                <div class="ui-icon bz-ico">${g.item.icon || '⚔️'}</div>
                <div>
                  <div class="bz-name">${esc(isEn ? g.item.nameEn : g.item.name)}</div>
                  <div class="bz-sub">${subBadge}</div>
                </div>
              </div>
              <div class="bz-sub">${priceLine}</div>
              <div class="bz-slider-box">
                <div class="bz-price-row">
                  <span><b data-pct-lbl="${draftKey}">${pct}%</b> · <span data-spd-lbl="${draftKey}">${speedLabel(pct, isEn)}</span></span>
                  <span class="bz-price" data-ask-lbl="${draftKey}">💰 ${ask}</span>
                </div>
                <input type="range" min="50" max="95" step="5" value="${pct}" data-bz-slider="${draftKey}" data-bz-mkt="${g.val.marketPrice}" />
              </div>
              <div class="bz-actions">
                <button type="button" class="ui-btn is-warm" data-bz-list-eq="${g.item.id}" data-bz-dkey="${draftKey}" data-bz-spare="${g.fromSpare ? '1' : ''}">
                  ${isEn ? 'List on Bazaar' : '确认挂牌'}
                </button>
              </div>
            </div>
          `);
        }
        for (const r of sellableRods) {
          const draftKey = 'rod_' + r.id;
          const pct = sliderDrafts[draftKey] || 75;
          const ask = Math.max(1, Math.round(r.price * pct / 100));
          cards.push(`
            <div class="ui-card bz-card" data-list-wrap="${draftKey}">
              <div class="bz-head-row">
                <div class="ui-icon bz-ico">${r.icon}</div>
                <div>
                  <div class="bz-name">${esc(isEn ? r.nameEn : r.name)}</div>
                  <div class="bz-sub">🎣 ${r.fishCount} ${isEn ? 'essences / 25m' : '精魄 / 25分钟'}</div>
                </div>
              </div>
              <div class="bz-sub">${isEn ? `Market Price: <b>${r.price}G</b>` : `渔具原价：<b>${r.price}G</b>`}</div>
              <div class="bz-slider-box">
                <div class="bz-price-row">
                  <span><b data-pct-lbl="${draftKey}">${pct}%</b> · <span data-spd-lbl="${draftKey}">${speedLabel(pct, isEn)}</span></span>
                  <span class="bz-price" data-ask-lbl="${draftKey}">💰 ${ask}</span>
                </div>
                <input type="range" min="50" max="95" step="5" value="${pct}" data-bz-slider="${draftKey}" data-bz-mkt="${r.price}" />
              </div>
              <div class="bz-actions">
                <button type="button" class="ui-btn is-warm" data-bz-list-rod="${r.id}" data-bz-dkey="${draftKey}">
                  ${isEn ? 'List Rod' : '挂牌渔具'}
                </button>
              </div>
            </div>
          `);
        }
        bodyEl.innerHTML = `
          <div class="bz-banner">
            <span>💡 ${isEn
              ? 'Rules: 50%–60% listings auto-sell to the Bazaar (~25s). 65%–95% listings go to the live player shelf for peer-to-peer trading (no auto-sale).'
              : '挂牌规则：定价 50%–60% 由集市自动收购（约 25 秒成交）；定价 65%–95% 将上架真实玩家货架，由同服玩家自主交易，不会自动售出。'}</span>
          </div>
          <div class="bz-grid">${cards.join('')}</div>
        `;
      } else {
        // My stall
        const isOffline = !isOnlineBazaar;
        if (!myListings.length) {
          bodyEl.innerHTML = `
            <div class="bz-banner">
              <span>${isEn ? 'You have no active or sold listings right now.' : '你的摊位空空如也，快去「挂牌我的装备/渔具」试试吧！'}</span>
              ${isOnlineBazaar ? `<button type="button" class="ui-btn is-sm" data-bz-refresh>${isEn ? '🔄 Refresh' : '🔄 刷新状态'}</button>` : ''}
            </div>
          `;
        } else {
          bodyEl.innerHTML = `
            ${isOnlineBazaar ? `
              <div class="bz-banner">
                <span>📦 ${isEn ? '50%–60% items auto-sell (~25s). 65%–95% items wait on the live shelf until another player buys them.' : '定价 ≤60% 由集市自动收购；定价 >60% 在真实玩家货架展示，等待同服玩家购买。'}</span>
                <button type="button" class="ui-btn is-sm" data-bz-refresh>${cloudLoading ? '⏳' : (isEn ? '🔄 Refresh' : '🔄 刷新状态')}</button>
              </div>
            ` : ''}
            <div class="bz-grid">${myListings.map((l) => {
              const isRod = l.kind === 'rod';
              const def = isRod ? BD.getRodDef(l.rodId) : (EQUIP && EQUIP.getItem ? EQUIP.getItem(l.itemId) : null);
              const nm = def ? (isEn ? def.nameEn : def.name) : (l.rodId || l.itemId);
              const ico = def ? def.icon : '🏷️';
              const isSold = l.status === 'sold';
              const isAutoTier = Number(l.discountPct) <= 60;
              const leftSec = Math.max(0, Math.ceil((Number(l.expectedSaleAt || 0) - Date.now()) / 1000));
              let statusLabel = '';
              if (isSold) {
                if (l.autoSell || isAutoTier) {
                  statusLabel = isEn ? '✅ Auto-Sold!' : '✅ 集市已收购！';
                } else {
                  statusLabel = isEn
                    ? `✅ Sold${l.buyerNickname ? ' to ' + esc(l.buyerNickname) : ''}!`
                    : `✅ 已售出${l.buyerNickname ? '（买家：' + esc(l.buyerNickname) + '）' : ''}！`;
                }
              } else if (isAutoTier) {
                statusLabel = isEn ? `⚡ Auto-buyout (~${leftSec}s)` : `⚡ 自动收购中（约 ${leftSec}s）`;
              } else if (l.isServerListing) {
                statusLabel = isEn ? '🤝 Listed for Players' : '🤝 玩家自主交易中（等待买家）';
              } else if (isOnlineBazaar) {
                statusLabel = isEn ? '⚠️ Legacy Local Listing' : '⚠️ 旧版本地挂牌（请下架重挂）';
              } else {
                statusLabel = isEn ? '🧪 Offline Preview' : '🧪 单机预览中';
              }
              return `
                <div class="ui-card bz-card" style="${isSold ? 'border-color:var(--ui-gold);background:var(--ui-gold-soft);' : ''}">
                  <div class="bz-head-row">
                    <div class="ui-icon bz-ico">${ico}</div>
                    <div>
                      <div class="bz-name">${esc(nm)}</div>
                      <div class="bz-sub">${isRod ? (isEn ? 'Fishing Rod' : '进阶渔具') : ((l.refine && Number(l.refine.level) >= 1) ? `✨ +${l.refine.level} (+${l.refine.bonusPct}%)` : (isEn ? '👑 Unrefined Relic' : '👑 原生神器'))}</div>
                    </div>
                  </div>
                  <div class="bz-tags">
                    <span class="ui-chip ${isSold ? 'is-good' : 'is-gold'}">${statusLabel}</span>
                    <span class="ui-chip">${l.discountPct}%</span>
                  </div>
                  <div class="bz-price-row">
                    <span class="bz-price">💰 ${l.askPrice}</span>
                    <span class="bz-strike">${l.marketPrice}G</span>
                  </div>
                  <div class="bz-actions">
                    ${isSold
                      ? `<button type="button" class="ui-btn is-primary" data-bz-claim="${esc(l.listingId)}" ${actionInFlight ? 'disabled' : ''}>${isEn ? `Claim +${l.askPrice}G` : `💰 领取 +${l.askPrice}G`}</button>`
                      : `<button type="button" class="ui-btn" data-bz-cancel="${esc(l.listingId)}" ${actionInFlight ? 'disabled' : ''}>${isEn ? 'Take Back' : '下架取回'}</button>
                         ${(isOffline && !l.isServerListing) ? `<button type="button" class="ui-btn is-warm" data-bz-simbuy="${esc(l.listingId)}">${isEn ? '⚡ Sim Buy' : '⚡ 模拟成交'}</button>` : ''}`
                    }
                  </div>
                </div>
              `;
            }).join('')}</div>
          `;
        }
      }
    } else if (activeTab === 'rods') {
      subEl.style.display = 'none';
      const ownedRods = new Set((st.backyard && st.backyard.ownedRods) || ['rod_1_bamboo']);
      const activeRodId = st.backyard && st.backyard.activeRodId;
      const curLv = st.level || 1;
      bodyEl.innerHTML = `
        <div class="bz-banner">
          <span>🎣 ${isEn ? 'Tier 2–9 rods unlock from Lv.50 (+10 levels/tier up to Lv.120), scale 1.5× in price (400G → 6,836G) & guarantee 1–9 essences every 25m!' : '渔具阶位自 Lv.50 解锁 2 阶起，每升 10 级解锁 1 阶直至 Lv.120（9 阶）；价格按 1.5 倍递增（400G → 6,836G），25 分钟固定出 1–9 个精魄！'}</span>
        </div>
        <div class="bz-grid">
          ${BD.FISHING_RODS.map((r) => {
            const isOwned = ownedRods.has(r.id);
            const isActive = activeRodId === r.id;
            const reqLv = r.reqLevel || 1;
            const lvLocked = !r.starter && curLv < reqLv;
            return `
              <div class="ui-card bz-card">
                <div class="bz-head-row">
                  <div class="ui-icon bz-ico">${r.icon}</div>
                  <div>
                    <div class="bz-name">${esc(isEn ? r.nameEn : r.name)}</div>
                    <div class="bz-sub">${esc(isEn ? r.descEn : r.desc)}</div>
                  </div>
                </div>
                <div class="bz-tags">
                  <span class="ui-chip is-good">25m → ${r.fishCount} ${isEn ? 'Essences' : '精魄'}</span>
                  ${r.starter
                    ? `<span class="ui-chip">${isEn ? 'Starter' : '自带'}</span>`
                    : `<span class="ui-chip">${lvLocked ? '🔒 ' : ''}Lv.${reqLv}+</span><span class="ui-chip is-gold">💰 ${r.price}</span>`}
                </div>
                <div class="bz-actions">
                  ${isActive
                    ? `<button type="button" class="ui-btn is-primary" disabled>${isEn ? '✓ Equipped' : '✓ 装备中'}</button>`
                    : (isOwned
                      ? `<button type="button" class="ui-btn" data-bz-equiprod="${r.id}">${isEn ? 'Equip Rod' : '换上此竿'}</button>`
                      : (lvLocked
                        ? `<button type="button" class="ui-btn" disabled>${isEn ? `🔒 Lv.${reqLv} · ${r.price}G` : `🔒 需 Lv.${reqLv} · ${r.price} 💰`}</button>`
                        : `<button type="button" class="ui-btn is-warm" data-bz-buyrod="${r.id}">${isEn ? `Buy · ${r.price}G` : `购买 · ${r.price} 💰`}</button>`))
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'houses') {
      subEl.style.display = 'none';
      const cot = st.cottage || {};
      const ownedH = new Set(cot.ownedHouses || []);
      const curLv = Math.max(1, Number(st.level) || 1);
      const needLv30FirstHouse = ownedH.size === 0 && curLv < 30;
      bodyEl.innerHTML = `
        <div class="bz-banner">
          <span>${needLv30FirstHouse
            ? (isEn ? `🔒 Reach Lv.30 to buy your first cottage (current Lv.${curLv}). Preview 8 styles in the Cottage stage anytime!` : `🔒 购买第一套小屋需达到 Lv.30（当前 Lv.${curLv}）！可先前往小屋页面免费 3D 预览 8 套户型。`)
            : (isEn ? '🏠 Collect up to 8 unique 3D cottage styles and decorate them inside!' : '🏠 集齐 8 套不同风格 3D 剖面小屋，买完可直接进入小屋自由装修！')
          }</span>
          <a class="ui-btn is-primary is-sm" href="${esc(getCottageHref(lang))}">${isEn ? '🏠 Open My Cottage ↗' : '🏠 去我的小屋 ↗'}</a>
        </div>
        <div class="bz-grid">
          ${BD.COTTAGE_HOUSES.map((h) => {
            const isOwned = ownedH.has(h.id);
            const isActive = cot.activeHouseId === h.id;
            return `
              <div class="ui-card bz-card">
                <div class="bz-head-row">
                  <div class="ui-icon bz-ico">${h.icon}</div>
                  <div>
                    <div class="bz-name">${esc(isEn ? h.nameEn : h.name)}</div>
                    <div class="bz-sub">${esc(isEn ? h.descEn : h.desc)}</div>
                  </div>
                </div>
                <div class="bz-price-row">
                  <span class="bz-price">💰 ${h.price}</span>
                  ${isActive ? `<span class="ui-chip is-good">${isEn ? 'Active' : '当前启用'}</span>` : ''}
                </div>
                <div class="bz-actions">
                  ${isOwned
                    ? (isActive
                      ? `<a class="ui-btn is-primary" href="${esc(getCottageHref(lang))}">${isEn ? 'Decorate ↗' : '去装修 ↗'}</a>`
                      : `<button type="button" class="ui-btn" data-bz-usehouse="${h.id}">${isEn ? 'Set Active' : '设为当前小屋'}</button>`)
                    : (needLv30FirstHouse
                      ? `<button type="button" class="ui-btn" disabled>${isEn ? `🔒 Lv.30 · ${h.price}G` : `🔒 需 Lv.30 · ${h.price} 💰`}</button>`
                      : `<button type="button" class="ui-btn is-warm" data-bz-buyhouse="${h.id}">${isEn ? `Buy · ${h.price}G` : `购买 · ${h.price} 💰`}</button>`)
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'decor') {
      subEl.style.display = 'flex';
      const allDec = BD.COTTAGE_DECOR;
      const lampCnt = allDec.filter((d) => d.kind === 'lamp').length;
      const furnList = allDec.filter((d) => d.kind === 'furniture');
      const ornCnt = allDec.filter((d) => d.kind === 'ornament').length;
      const dSubs = [
        { id: 'all', label: isEn ? `All (${allDec.length})` : `全部 (${allDec.length})` },
        { id: 'lamp', label: isEn ? `💡 Lamps (${lampCnt})` : `💡 灯饰 (${lampCnt})` },
        { id: 'furniture', label: isEn ? `🛋️ Furniture (${furnList.length})` : `🛋️ 家具 (${furnList.length})` },
        { id: 'ornament', label: isEn ? `🧸 Ornaments (${ornCnt})` : `🧸 摆设 (${ornCnt})` }
      ];
      subEl.innerHTML = dSubs.map((t) => `
        <button type="button" role="tab" class="ui-tab ${activeDecorSub === t.id ? 'is-active' : ''}" data-bzdecsub="${t.id}">${t.label}</button>
      `).join('');
      subEl.querySelectorAll('[data-bzdecsub]').forEach((b) => {
        b.onclick = () => { activeDecorSub = b.dataset.bzdecsub; render(); };
      });

      const cot = st.cottage || {};
      const ownedCounts = (cot.ownedDecorCounts && typeof cot.ownedDecorCounts === 'object') ? cot.ownedDecorCounts : {};
      const placedCounts = (Store && typeof Store.getTotalPlacedDecorCounts === 'function')
        ? Store.getTotalPlacedDecorCounts()
        : (() => {
            const out = {};
            if (Array.isArray(cot.placedItems)) {
              for (const it of cot.placedItems) {
                if (it && it.decorId) out[it.decorId] = (out[it.decorId] || 0) + 1;
              }
            } else {
              for (const id of Object.values(cot.placed || {})) {
                if (id) out[id] = (out[id] || 0) + 1;
              }
            }
            return out;
          })();
      const ownedFallback = new Set(cot.ownedDecor || []);
      let list = allDec.filter((d) => activeDecorSub === 'all' || d.kind === activeDecorSub);
      let furnSubHtml = '';
      if (activeDecorSub === 'furniture') {
        const fSubs = [
          { id: 'all', zh: '全部家具', en: 'All' },
          { id: 'rest', zh: '🛋️ 休息区', en: '🛋️ Rest & Lounge' },
          { id: 'desk', zh: '🪑 桌椅区', en: '🪑 Desks & Chairs' },
          { id: 'cabinet', zh: '🗄️ 柜子区', en: '🗄️ Cabinets' },
          { id: 'rug', zh: '🧶 地毯', en: '🧶 Rugs' }
        ];
        furnSubHtml = `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">${fSubs.map((fs) => {
          const c = fs.id === 'all' ? furnList.length : furnList.filter((x) => x.subKind === fs.id).length;
          return `<button type="button" class="ui-btn is-sm ${activeFurnitureSub === fs.id ? 'is-primary' : ''}" data-bzfurnsub="${fs.id}">${isEn ? fs.en : fs.zh} (${c})</button>`;
        }).join('')}</div>`;
        if (activeFurnitureSub !== 'all') {
          list = list.filter((d) => d.subKind === activeFurnitureSub);
        }
      }
      const slotLabels = {
        lamp: { zh: '主灯饰', en: 'Ceiling Lamp' },
        seat: { zh: '休息区', en: 'Seating' },
        wardrobe: { zh: '柜子区·衣柜', en: 'Wardrobe' },
        nightstand: { zh: '柜子区·床头柜', en: 'Nightstand' },
        bookcase: { zh: '柜子区·书柜', en: 'Bookcase' },
        table: { zh: '桌椅区', en: 'Desk & Chair' },
        rug: { zh: '地毯区', en: 'Rug' },
        bedlamp: { zh: '摆设·床头灯', en: 'Bedside Lamp' },
        cornerL: { zh: '左角摆设', en: 'Left Corner' },
        cornerR: { zh: '右角摆设', en: 'Right Corner' },
        window: { zh: '窗台摆设', en: 'Window Decor' }
      };
      bodyEl.innerHTML = `
        <div class="bz-banner">
          <span>🛋️ ${isEn ? 'All lamps, furniture & ornaments use Gold. You can buy multiple copies; spare items in storage resell at 50%.' : '所有灯饰、家具和摆设全部用金币购买，支持同一类别买多件搭配；已收起的闲置家居可半价回售！'}</span>
          <a class="ui-btn is-primary is-sm" href="${esc(getCottageHref(lang))}">${isEn ? '🏠 Place in Cottage ↗' : '🏠 回小屋摆放 ↗'}</a>
        </div>
        ${furnSubHtml}
        <div class="bz-grid">
          ${list.map((d) => {
            const isBundle = Array.isArray(d.bundleIds) && d.bundleIds.length > 0;
            const bundleOwned = isBundle
              ? Math.min(...d.bundleIds.map((cid) => Math.max(0, Math.floor(Number(ownedCounts[cid]) || 0))))
              : 0;
            const ownedCount = isBundle ? 0 : Math.max(ownedFallback.has(d.id) ? 1 : 0, Math.floor(Number(ownedCounts[d.id]) || 0));
            const placedCount = isBundle ? 0 : (placedCounts[d.id] || 0);
            const storedCount = Math.max(0, ownedCount - placedCount);
            const sl = slotLabels[d.slot] || { zh: d.slot, en: d.slot };
            const buyText = isBundle
              ? (isEn ? `Buy Set · ${d.price}G` : `购买套装 · ${d.price} 💰`)
              : (ownedCount > 0 ? (isEn ? `Buy More · ${d.price}G` : `再买 · ${d.price} 💰`) : (isEn ? `Buy · ${d.price}G` : `购买 · ${d.price} 💰`));
            return `
              <div class="ui-card bz-card">
                <div class="bz-head-row">
                  <div class="ui-icon bz-ico">${d.icon}</div>
                  <div>
                    <div class="bz-name">${esc(isEn ? d.nameEn : d.name)}</div>
                    <div class="bz-sub">${esc(isEn ? d.descEn : d.desc)}</div>
                  </div>
                </div>
                <div class="bz-tags">
                  <span class="ui-chip">${esc(isEn ? sl.en : sl.zh)}</span>
                  ${isBundle ? `<span class="ui-chip" style="background:rgba(245,176,65,0.22);color:#7a4800;">${isEn ? `Set ${100 - (d.bundleDiscount || 85)}% Off` : `套装 ${((d.bundleDiscount || 85) / 10).toFixed(1).replace(/\.0$/, '')}折`}</span>` : ''}
                  <span class="ui-chip is-gold">💰 ${d.price}</span>
                  ${isBundle && bundleOwned > 0 ? `<span class="ui-chip">${isEn ? `Sets owned: ${bundleOwned}` : `已购套装 ×${bundleOwned}`}</span>` : ''}
                  ${!isBundle && ownedCount > 0 ? `<span class="ui-chip">${isEn ? `Owned ${ownedCount} (Placed ${placedCount} / Stored ${storedCount})` : `已拥有 ${ownedCount}（摆 ${placedCount} / 存 ${storedCount}）`}</span>` : ''}
                </div>
                <div class="bz-actions">
                  <button type="button" class="ui-btn is-warm" data-bz-buydecor="${d.id}">${buyText}</button>
                  ${!isBundle && storedCount > 0 ? `<button type="button" class="ui-btn" data-bz-selldecor="${d.id}">${isEn ? `Sell 1 +${Math.floor(d.price / 2)}G` : `半价卖出1件 +${Math.floor(d.price / 2)}G`}</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    // Bind dynamic handlers
    bodyEl.querySelectorAll('[data-bzfurnsub]').forEach((b) => {
      b.onclick = () => { activeFurnitureSub = b.dataset.bzfurnsub; render(); };
    });
    bodyEl.querySelectorAll('[data-bz-slider]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.dataset.bzSlider;
        const mkt = Number(inp.dataset.bzMkt) || 100;
        const pct = Number(inp.value) || 75;
        sliderDrafts[key] = pct;
        const ask = Math.max(1, Math.round(mkt * pct / 100));
        const pctEl = bodyEl.querySelector(`[data-pct-lbl="${key}"]`);
        const spdEl = bodyEl.querySelector(`[data-spd-lbl="${key}"]`);
        const askEl = bodyEl.querySelector(`[data-ask-lbl="${key}"]`);
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (spdEl) spdEl.textContent = speedLabel(pct, isEn);
        if (askEl) askEl.textContent = `💰 ${ask}`;
      });
    });

    bodyEl.querySelectorAll('[data-bz-refresh]').forEach((b) => {
      b.onclick = () => { refreshCloudBazaar(false); };
    });

    bodyEl.querySelectorAll('[data-bz-list-eq]').forEach((b) => {
      b.onclick = async () => {
        if (actionInFlight) return;
        const pct = sliderDrafts[b.dataset.bzDkey] || 75;
        actionInFlight = true;
        b.disabled = true;
        try {
          const fn = Store.listEquipOnBazaarAsync || Store.listEquipOnBazaar;
          const res = await fn(b.dataset.bzListEq, pct, { fromSpare: b.dataset.bzSpare === '1' });
          if (res.ok) {
            if (pct <= 60) {
              flashToast(isEn ? `Listed for auto-buyout at ${res.listing.askPrice}G!` : `✓ 已按 ${pct}% (${res.listing.askPrice}G) 挂牌，约 25 秒自动收购！`);
            } else {
              flashToast(isEn ? `Listed on player shelf for ${res.listing.askPrice}G!` : `✓ 已按 ${pct}% (${res.listing.askPrice}G) 上架玩家货架，等待玩家购买！`);
            }
            activeExchangeSub = 'mine';
            if (pct > 60) refreshCloudBazaar(true);
          } else flashToast(res.reason);
        } finally {
          actionInFlight = false;
          render();
        }
      };
    });

    bodyEl.querySelectorAll('[data-bz-list-rod]').forEach((b) => {
      b.onclick = async () => {
        if (actionInFlight) return;
        const pct = sliderDrafts[b.dataset.bzDkey] || 75;
        actionInFlight = true;
        b.disabled = true;
        try {
          const fn = Store.listRodOnBazaarAsync || Store.listRodOnBazaar;
          const res = await fn(b.dataset.bzListRod, pct);
          if (res.ok) {
            if (pct <= 60) {
              flashToast(isEn ? `Rod listed for auto-buyout at ${res.listing.askPrice}G!` : `✓ 渔具已按 ${pct}% (${res.listing.askPrice}G) 挂牌，约 25 秒自动收购！`);
            } else {
              flashToast(isEn ? `Rod listed on player shelf for ${res.listing.askPrice}G!` : `✓ 渔具已按 ${pct}% (${res.listing.askPrice}G) 上架玩家货架！`);
            }
            activeExchangeSub = 'mine';
            if (pct > 60) refreshCloudBazaar(true);
          } else flashToast(res.reason);
        } finally {
          actionInFlight = false;
          render();
        }
      };
    });

    bodyEl.querySelectorAll('[data-bz-buycloud]').forEach((b) => {
      b.onclick = async () => {
        if (actionInFlight) return;
        const lid = b.dataset.bzBuycloud;
        const offer = cloudShelf.find((x) => x && x.listingId === lid);
        if (!offer) {
          flashToast(isEn ? 'Offer no longer available' : '该商品已被买走或下架');
          refreshCloudBazaar(true);
          return;
        }
        actionInFlight = true;
        b.disabled = true;
        try {
          const res = await Store.buyCloudBazaarOfferAsync(offer);
          flashToast(res.ok ? (isEn ? `Purchased for ${res.offer.askPrice}G!` : `✓ 购买成功！花费 ${res.offer.askPrice} 金币`) : res.reason);
          await refreshCloudBazaar(true);
        } finally {
          actionInFlight = false;
          render();
        }
      };
    });

    bodyEl.querySelectorAll('[data-bz-buyoffer]').forEach((b) => {
      b.onclick = () => {
        const res = Store.buySimBazaarOffer(b.dataset.bzBuyoffer);
        flashToast(res.ok ? (isEn ? `Purchased for ${res.offer.askPrice}G!` : `✓ 购买成功！花费 ${res.offer.askPrice} 金币`) : res.reason);
        render();
      };
    });

    bodyEl.querySelectorAll('[data-bz-cancel]').forEach((b) => {
      b.onclick = async () => {
        if (actionInFlight) return;
        actionInFlight = true;
        b.disabled = true;
        try {
          const fn = Store.cancelBazaarListingAsync || Store.cancelBazaarListing;
          const res = await fn(b.dataset.bzCancel);
          flashToast(res.ok ? (isEn ? 'Returned to your inventory!' : '✓ 已下架并取回物品') : res.reason);
          if (res.soldJustNow || res.ok) refreshCloudBazaar(true);
        } finally {
          actionInFlight = false;
          render();
        }
      };
    });

    bodyEl.querySelectorAll('[data-bz-simbuy]').forEach((b) => {
      b.onclick = () => {
        Store.simulateInstantBazaarSale(b.dataset.bzSimbuy);
        flashToast(isEn ? 'Simulated buyer purchased your listing!' : '⚡ 模拟买家已拍下，快点击领取金币吧！');
        render();
      };
    });

    bodyEl.querySelectorAll('[data-bz-claim]').forEach((b) => {
      b.onclick = async () => {
        if (actionInFlight) return;
        actionInFlight = true;
        b.disabled = true;
        try {
          const fn = Store.claimBazaarSaleAsync || Store.claimBazaarSale;
          const res = await fn(b.dataset.bzClaim);
          flashToast(res.ok ? (isEn ? `Claimed +${res.gained}G!` : `💰 到账 +${res.gained} 金币！`) : res.reason);
        } finally {
          actionInFlight = false;
          render();
        }
      };
    });

    bodyEl.querySelectorAll('[data-bz-buyrod]').forEach((b) => {
      b.onclick = () => {
        const res = Store.buyFishingRod(b.dataset.bzBuyrod);
        flashToast(res.ok ? (isEn ? `Bought & equipped ${res.rod.nameEn}!` : `🎣 已购买并装备「${res.rod.name}」！`) : res.reason);
        render();
      };
    });

    bodyEl.querySelectorAll('[data-bz-equiprod]').forEach((b) => {
      b.onclick = () => {
        Store.equipFishingRod(b.dataset.bzEquiprod);
        flashToast(isEn ? 'Rod equipped!' : '✓ 已更换渔具');
        render();
      };
    });

    bodyEl.querySelectorAll('[data-bz-buyhouse]').forEach((b) => {
      b.onclick = () => {
        const res = Store.buyCottageHouse(b.dataset.bzBuyhouse);
        flashToast(res.ok ? (isEn ? `Unlocked ${res.house.nameEn}!` : `🏠 已购买并启用「${res.house.name}」！`) : res.reason);
        render();
      };
    });

    bodyEl.querySelectorAll('[data-bz-usehouse]').forEach((b) => {
      b.onclick = () => {
        Store.selectCottageHouse(b.dataset.bzUsehouse);
        flashToast(isEn ? 'Active cottage switched!' : '✓ 已切换当前小屋户型');
        render();
      };
    });

    bodyEl.querySelectorAll('[data-bz-buydecor]').forEach((b) => {
      b.onclick = () => {
        const res = Store.buyCottageDecor(b.dataset.bzBuydecor);
        flashToast(res.ok
          ? (res.isBundle
            ? (isEn ? `Bought ${res.decor.nameEn} (single + double placed)!` : `✓ 已购入「${res.decor.name}」（单人+双人沙发已入屋）！`)
            : (isEn ? `Bought & placed ${res.decor.nameEn}!` : `✓ 已购买并摆放入小屋「${res.decor.name}」！`))
          : res.reason);
        render();
      };
    });

    bodyEl.querySelectorAll('[data-bz-selldecor]').forEach((b) => {
      b.onclick = () => {
        const res = Store.sellCottageDecor(b.dataset.bzSelldecor);
        flashToast(res.ok ? (isEn ? `Sold +${res.gained}G` : `💰 回售成功 +${res.gained} 金币`) : res.reason);
        render();
      };
    });

    bodyEl.querySelectorAll('a[href*="cottage.html"]').forEach((a) => {
      a.addEventListener('click', () => {
        if (global.GHIBLI_RPG && typeof global.GHIBLI_RPG.saveCurrentWorldPosition === 'function') {
          const snap = global.GHIBLI_RPG.saveCurrentWorldPosition();
          if (snap && Number.isFinite(snap.px) && Number.isFinite(snap.pz)) {
            const href = a.getAttribute('href') || '';
            const sep = href.includes('?') ? '&' : '?';
            if (!href.includes('px=')) {
              a.setAttribute('href', `${href}${sep}px=${snap.px}&py=${snap.py}&pz=${snap.pz}&pyaw=${snap.pyaw}`);
            }
          }
        }
      });
    });
  }

  function isOpen() {
    const m = document.getElementById('bz-modal');
    return Boolean(m && m.classList.contains('is-open'));
  }

  function open(tab = 'exchange') {
    if (['exchange', 'rods', 'houses', 'decor'].includes(tab)) activeTab = tab;
    const modal = ensureModal();
    modal.classList.add('is-open');
    const { Store } = getRefs();
    if (Store && !unsubFn) unsubFn = Store.subscribe(() => { if (isOpen()) render(); });
    clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      if (!isOpen()) return;
      if (Store) Store.tickSimBazaarSales();
      if (activeTab === 'exchange' && !actionInFlight) {
        if (activeExchangeSub === 'mine') {
          const stNow = Store && Store.getState ? Store.getState() : null;
          const hasAutoActive = Boolean(
            stNow && stNow.bazaar && Array.isArray(stNow.bazaar.myListings) &&
            stNow.bazaar.myListings.some((l) => l && l.status === 'active' && Number(l.discountPct) <= 60)
          );
          if (hasAutoActive) render();
        }
        if ((Date.now() - lastCloudRefreshAt) >= 8000) {
          refreshCloudBazaar(true);
        }
      }
    }, 1500);
    render();
    refreshCloudBazaar(true);
  }

  function close() {
    const modal = document.getElementById('bz-modal');
    if (modal) modal.classList.remove('is-open');
    clearInterval(tickTimer);
    tickTimer = null;
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BazaarUI = { open, close, isOpen, render };
})(window);
