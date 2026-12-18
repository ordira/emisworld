(function (global) {
  'use strict';

  const doc = global.document;
  if (!doc) return;
  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  if (global.GHIBLI_RPG.CoopInviteUI) return;

  const LOCAL_INVITE_KEY = 'emi_local_battle_invites_v1';
  const LOCAL_CHANNEL_NAME = 'emi_coop_invite_v1';
  const BG_POLL_MS = 5000;
  const PRESENCE_FRESH_MS = 4500;
  const MODAL_REFRESH_MS = 3000;

  const getStore = () => global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
  const getData = () => global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
  const getNav = () => global.GHIBLI_RPG && global.GHIBLI_RPG.NAV;
  const getI18N = () => global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;

  function isEnLang() {
    const i = getI18N();
    return Boolean(i && typeof i.getLang === 'function' && i.getLang() === 'en');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;'
    }[c]));
  }

  function getRootPrefix() {
    try {
      const pn = String((global.location && global.location.pathname) || '');
      if (/\/battles\//i.test(pn)) return '../';
    } catch (_) {}
    return '';
  }

  function isAdminPage() {
    const pn = String((global.location && global.location.pathname) || '');
    return /^\/admin(\.html)?\/?$/i.test(pn);
  }

  function isBattlePage() {
    const pn = String((global.location && global.location.pathname) || '');
    return /\/battles\//i.test(pn);
  }

  function isIndexPage() {
    const pn = String((global.location && global.location.pathname) || '');
    return pn === '/' || /^\/index(\.html)?\/?$/i.test(pn);
  }

  if (isAdminPage()) return;

  function detectCurrentWorldId() {
    try {
      const nav = getNav();
      const f = nav && typeof nav.getCurrentWorldFile === 'function' ? nav.getCurrentWorldFile() : '';
      if (f && /^[a-z0-9-]+\.html$/i.test(f) && f !== 'index.html' && f !== 'backpack.html' && f !== 'equipment.html') {
        return f.replace(/\.html$/i, '').toLowerCase();
      }
      const pn = String((global.location && global.location.pathname) || '');
      const seg = pn.replace(/\/+$/, '').split('/').filter(Boolean).pop() || '';
      const clean = seg.replace(/\.html$/i, '').toLowerCase();
      if (clean && clean !== 'index' && clean !== 'backpack' && clean !== 'equipment' && !clean.startsWith('battle-')) {
        return clean;
      }
    } catch (_) {}
    return '';
  }

  function isCloudActive() {
    const Store = getStore();
    if (!Store) return false;
    if (typeof location !== 'undefined' && location.protocol === 'file:') return false;
    const st = Store.getCloudStatus ? Store.getCloudStatus() : 'offline-local';
    if (st === 'kicked' || st === 'expired' || st === 'tab-superseded') return false;
    if (Store.isTabSuperseded && Store.isTabSuperseded()) return false;
    if (Store.isCloudFriendsActive && !Store.isCloudFriendsActive()) return false;
    return typeof fetch === 'function';
  }

  function canRunToastHere() {
    if (isAdminPage() || isBattlePage()) return false;
    const Store = getStore();
    if (!Store) return false;
    const isFile = typeof location !== 'undefined' && location.protocol === 'file:';
    if (isIndexPage()) {
      const st = Store.getCloudStatus ? Store.getCloudStatus() : 'offline-local';
      return isFile || st === 'synced';
    }
    return true;
  }

  async function battleApi(payload) {
    const res = await fetch('/api/battle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data && data.ok !== false, status: res.status, data };
  }

  function resolveWorldLabel(worldId, isEn) {
    if (!worldId) return isEn ? 'World' : '当前世界';
    const nav = getNav();
    const wp = nav && nav.WORLD_PAGES;
    const key = worldId.endsWith('.html') ? worldId : `${worldId}.html`;
    if (wp && wp[key]) {
      return isEn ? (wp[key].en || worldId) : (wp[key].zh || worldId);
    }
    return worldId;
  }

  function resolveBeastLabel(beastId, isEn) {
    const DATA = getData();
    const def = DATA && DATA.BEASTS && DATA.BEASTS[beastId];
    if (def) {
      const name = isEn ? (def.nameEn || def.name) : (def.name || def.nameEn);
      const lv = def.level ? ` (Lv.${def.level})` : '';
      return `${name}${lv}`;
    }
    return beastId || 'Boss';
  }

  // ---------------- Local Demo Invite Storage (file:// & offline) ----------------
  let localBc = null;
  try {
    if (typeof BroadcastChannel === 'function') {
      localBc = new BroadcastChannel(LOCAL_CHANNEL_NAME);
    }
  } catch (_) {}

  function readLocalInvites() {
    try {
      const raw = JSON.parse(global.localStorage?.getItem(LOCAL_INVITE_KEY) || '[]');
      const now = Date.now();
      return (Array.isArray(raw) ? raw : []).filter((inv) => inv && Number(inv.expiresAt || 0) > now);
    } catch (_) {
      return [];
    }
  }

  function writeLocalInvites(list) {
    try {
      global.localStorage?.setItem(LOCAL_INVITE_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (_) {}
  }

  // ---------------- Scoped Styles ----------------
  function injectStyles() {
    if (doc.getElementById('emi-coop-invite-styles')) return;
    const style = doc.createElement('style');
    style.id = 'emi-coop-invite-styles';
    style.textContent = `
      .emi-coop-toast-stack {
        position: fixed;
        top: 64px;
        right: 16px;
        z-index: 99980;
        width: min(350px, calc(100vw - 24px));
        display: flex;
        flex-direction: column;
        gap: 10px;
        pointer-events: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .emi-coop-toast {
        pointer-events: auto;
        padding: 12px 14px;
        border-radius: 16px;
        background: linear-gradient(145deg, rgba(31, 24, 66, 0.96), rgba(18, 32, 58, 0.96));
        border: 1.5px solid rgba(255, 214, 102, 0.78);
        color: #fffaf0;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(12px);
        animation: emiCoopSlideIn 0.24s ease-out;
      }
      @keyframes emiCoopSlideIn {
        from { opacity: 0; transform: translateY(-8px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .emi-coop-toast-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        font-size: 13px;
        font-weight: 800;
        line-height: 1.4;
        color: #ffe89e;
      }
      .emi-coop-toast-sub {
        margin-top: 4px;
        font-size: 12px;
        color: rgba(238, 245, 255, 0.92);
        line-height: 1.4;
      }
      .emi-coop-toast-actions {
        margin-top: 9px;
        display: flex;
        gap: 8px;
      }
      .emi-coop-btn-accept {
        flex: 1;
        padding: 7px 11px;
        border-radius: 10px;
        border: 0;
        background: linear-gradient(135deg, #ffd35c, #f59b2a);
        color: #2c1703;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .emi-coop-btn-accept:disabled { opacity: 0.65; cursor: wait; }
      .emi-coop-btn-decline {
        padding: 7px 11px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.26);
        background: rgba(255, 255, 255, 0.1);
        color: #eef5ff;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .emi-coop-close-x {
        border: 0;
        background: transparent;
        color: rgba(255, 255, 255, 0.72);
        font-size: 16px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 4px;
      }
      .emi-coop-modal-bg {
        position: fixed;
        inset: 0;
        z-index: 99990;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
        background: rgba(8, 12, 26, 0.66);
        backdrop-filter: blur(5px);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .emi-coop-modal-bg.active { display: flex; }
      .emi-coop-modal {
        width: min(500px, 100%);
        max-height: min(86vh, 660px);
        display: flex;
        flex-direction: column;
        border-radius: 20px;
        background: linear-gradient(160deg, #1a2444, #141c34);
        border: 1.5px solid rgba(255, 214, 112, 0.56);
        color: #fffaf0;
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.56);
        overflow: hidden;
      }
      .emi-coop-modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px 10px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      }
      .emi-coop-modal-title { font-size: 15.5px; font-weight: 800; color: #ffe79e; }
      .emi-coop-modal-sub { font-size: 11.5px; color: #b7d3ff; margin-top: 2px; }
      .emi-coop-tabs {
        display: flex;
        gap: 8px;
        padding: 10px 16px 0;
      }
      .emi-coop-tab {
        flex: 1;
        padding: 8px 10px;
        border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #d7e5ff;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .emi-coop-tab.active {
        background: linear-gradient(135deg, rgba(255, 210, 96, 0.28), rgba(245, 155, 42, 0.22));
        border-color: rgba(255, 214, 102, 0.8);
        color: #fff3c6;
      }
      .emi-coop-modal-body {
        padding: 12px 16px 14px;
        overflow-y: auto;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .emi-coop-friend-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 13px;
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.12);
      }
      .emi-coop-friend-row.selected {
        border-color: rgba(255, 214, 102, 0.82);
        background: rgba(255, 214, 102, 0.13);
      }
      .emi-coop-friend-name { font-size: 13.5px; font-weight: 800; color: #fffaf0; }
      .emi-coop-friend-meta { font-size: 11px; color: #b9cff5; margin-top: 2px; }
      .emi-coop-action-btn {
        padding: 6px 12px;
        border-radius: 9px;
        border: 1px solid rgba(255, 218, 128, 0.65);
        background: linear-gradient(135deg, #ffd35c, #f59b2a);
        color: #2b1603;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .emi-coop-action-btn.secondary {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.28);
        color: #eef5ff;
      }
      .emi-coop-action-btn.sent {
        background: rgba(82, 196, 134, 0.22);
        border-color: rgba(114, 232, 166, 0.62);
        color: #b4ffd6;
        cursor: default;
      }
      .emi-coop-action-btn:disabled { opacity: 0.6; cursor: not-allowed; }
      .emi-coop-box {
        padding: 11px 12px;
        border-radius: 13px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.14);
        font-size: 12px;
      }
      .emi-coop-input-row {
        display: flex;
        gap: 8px;
        margin-top: 7px;
      }
      .emi-coop-input {
        flex: 1;
        min-width: 0;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(10, 16, 32, 0.72);
        color: #fff;
        font-size: 12.5px;
        outline: none;
      }
      .emi-coop-modal-foot {
        display: flex;
        gap: 8px;
        padding: 11px 16px 14px;
        border-top: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(10, 15, 28, 0.45);
      }
      .emi-coop-mini-toast {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99995;
        padding: 9px 16px;
        border-radius: 999px;
        background: rgba(20, 30, 56, 0.94);
        border: 1px solid rgba(255, 214, 102, 0.7);
        color: #fff3c4;
        font-size: 12.5px;
        font-weight: 700;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
      }
    `;
    doc.head.appendChild(style);
  }

  function showMiniToast(msg) {
    injectStyles();
    const el = doc.createElement('div');
    el.className = 'emi-coop-mini-toast';
    el.textContent = msg;
    doc.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  // ---------------- Incoming Invites & Boss Battles Discovery ----------------
  let pendingInvites = [];
  let activeBossBattles = [];
  const dismissedBattleIds = new Set();
  const declinedInviteIds = new Set();
  let lastPresencePushAt = 0;
  let pollTimer = null;
  let pollInFlight = false;
  let toastStackEl = null;

  function resolveBattleIsBoss(obj) {
    if (!obj) return false;
    if (obj.isBoss !== undefined) return Boolean(obj.isBoss);
    const def = obj.beastId ? (getData()?.BEASTS?.[obj.beastId]) : null;
    if (def && def.isMidBoss) return true;
    return String(obj.instanceId || '').toLowerCase().startsWith('boss_');
  }

  function ensureToastStack() {
    if (!doc.body) return null;
    injectStyles();
    if (!toastStackEl || !toastStackEl.isConnected) {
      toastStackEl = doc.createElement('div');
      toastStackEl.id = 'emi-coop-invite-toast';
      toastStackEl.className = 'emi-coop-toast-stack';
      doc.body.appendChild(toastStackEl);
    }
    return toastStackEl;
  }

  function navigateToCoopBattle({ battleId, beastId, instanceId, worldId, battlePage, returnPage, roomCode }) {
    const Store = getStore();
    const NAV = getNav();
    const lang = getI18N()?.getLang?.() || 'zh';
    const curWorld = detectCurrentWorldId();
    const curWorldFile = curWorld ? `${curWorld}.html` : '';

    if (curWorldFile && NAV && typeof NAV.saveWorldPosition === 'function') {
      const worldApp = global.DRAGON_MASTERS_WORLD?.app;
      let pos = null;
      try {
        if (worldApp?.thirdPerson?.isActive?.()) pos = worldApp.thirdPerson.getPosition();
        else if (worldApp?.camera?.position) pos = worldApp.camera.position;
      } catch (_) {}
      if (pos) {
        NAV.saveWorldPosition(curWorldFile, {
          x: pos.x, y: pos.y, z: pos.z,
          tx: pos.x, ty: (pos.y || 0) + 1.4, tz: pos.z,
          graceMs: 7000
        });
      }
    }

    const st = Store?.getState?.() || {};
    const resolvedRoom = roomCode || st.roomCode || 'wind-valley';
    const safeBattlePage = /^battles\/battle-[a-z0-9-]+\.html$/i.test(String(battlePage || ''))
      ? battlePage
      : (NAV?.getBattlePage?.(worldId || returnPage || 'ghibli-valley', { beastId, instanceId }) || 'battles/battle-ghibli.html');
    const safeReturn = curWorldFile
      || (/^[a-z0-9-]+\.html$/i.test(String(returnPage || '')) ? returnPage : `${worldId || 'ghibli-valley'}.html`);

    const qs = new URLSearchParams({
      beast: beastId || 'portal_warden',
      instance: instanceId || 'boss_portal_warden',
      battle: battleId,
      coop: '1',
      room: resolvedRoom,
      return: safeReturn,
      lang
    });
    global.location.href = `${getRootPrefix()}${safeBattlePage}?${qs.toString()}`;
  }

  async function acceptInvite(inv, btnEl) {
    const isEn = isEnLang();
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = isEn ? 'Joining...' : '正在加入组队...';
    }
    if (isCloudActive()) {
      const res = await battleApi({
        action: 'respond_invite',
        inviteId: inv.inviteId,
        response: 'accept'
      });
      if (!res.ok) {
        pendingInvites = pendingInvites.filter((x) => x.inviteId !== inv.inviteId);
        renderToastStack();
        showMiniToast(isEn ? 'This Boss battle has already ended.' : '该场组队 Boss 战已结束或已满员');
        return;
      }
      const b = res.data.battle || inv;
      navigateToCoopBattle(b);
      return;
    }

    const list = readLocalInvites().map((x) => (
      x.inviteId === inv.inviteId ? { ...x, status: 'accepted', respondedAt: Date.now() } : x
    ));
    writeLocalInvites(list);
    localBc?.postMessage({ type: 'invite_update' });
    navigateToCoopBattle(inv);
  }

  async function declineInvite(inv) {
    declinedInviteIds.add(inv.inviteId);
    pendingInvites = pendingInvites.filter((x) => x.inviteId !== inv.inviteId);
    renderToastStack();
    if (isCloudActive()) {
      await battleApi({ action: 'respond_invite', inviteId: inv.inviteId, response: 'decline' }).catch(() => {});
    } else {
      const list = readLocalInvites().map((x) => (
        x.inviteId === inv.inviteId ? { ...x, status: 'declined', respondedAt: Date.now() } : x
      ));
      writeLocalInvites(list);
      localBc?.postMessage({ type: 'invite_update' });
    }
  }

  function renderToastStack() {
    if (!canRunToastHere()) {
      if (toastStackEl) toastStackEl.innerHTML = '';
      return;
    }
    const stack = ensureToastStack();
    if (!stack) return;
    const isEn = isEnLang();

    const visibleInvites = pendingInvites.filter((inv) => inv && !declinedInviteIds.has(inv.inviteId));
    const invitedBattleIds = new Set(visibleInvites.map((inv) => inv.battleId));
    const curWorld = detectCurrentWorldId();
    const visibleBattles = activeBossBattles.filter((b) => (
      b
      && b.isBoss !== false
      && !invitedBattleIds.has(b.battleId)
      && !dismissedBattleIds.has(b.battleId)
      && (b.isFriend || (curWorld && b.worldId === curWorld))
    ));
    visibleBattles.sort((a, b) => {
      if (Boolean(a.isFriend) !== Boolean(b.isFriend)) return a.isFriend ? -1 : 1;
      const aSame = Boolean(curWorld && a.worldId === curWorld);
      const bSame = Boolean(curWorld && b.worldId === curWorld);
      if (aSame !== bSame) return aSame ? -1 : 1;
      return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
    });

    if (visibleInvites.length === 0 && visibleBattles.length === 0) {
      stack.innerHTML = '';
      return;
    }

    const cards = [];
    for (const inv of visibleInvites.slice(0, 2)) {
      const invIsBoss = resolveBattleIsBoss(inv);
      const bossLabel = resolveBeastLabel(inv.beastId, isEn);
      const worldLabel = resolveWorldLabel(inv.worldId, isEn);
      cards.push(`
        <div class="emi-coop-toast" data-invite-id="${esc(inv.inviteId)}">
          <div class="emi-coop-toast-head">
            <span>⚔️ ${isEn
              ? `Friend ${esc(inv.hostNickname)} (Lv.${inv.hostLevel || 1}) invites you to ${invIsBoss ? 'Co-op Boss' : 'Co-op Battle'}!`
              : `好友「${esc(inv.hostNickname)}」(Lv.${inv.hostLevel || 1}) 邀你组队${invIsBoss ? '打 Boss' : '一起打怪'}！`}</span>
            <button type="button" class="emi-coop-close-x" data-action="decline" title="Close">×</button>
          </div>
          <div class="emi-coop-toast-sub">
            ${invIsBoss ? '👑' : '⚔️'} ${esc(bossLabel)} · 📍 ${esc(worldLabel)} (${inv.partyCount || 1} ${isEn ? 'in party' : '人在队中'})
          </div>
          <div class="emi-coop-toast-actions">
            <button type="button" class="emi-coop-btn-accept" data-action="accept">
              ${invIsBoss
                ? (isEn ? '⚔️ Accept & Fight Boss' : '⚔️ 接受邀请 · 组队打Boss')
                : (isEn ? '⚔️ Accept & Join Battle' : '⚔️ 接受邀请 · 组队参战')}
            </button>
            <button type="button" class="emi-coop-btn-decline" data-action="decline">
              ${isEn ? 'Later' : '暂不参战'}
            </button>
          </div>
        </div>
      `);
    }

    for (const b of visibleBattles.slice(0, 2)) {
      const bossLabel = resolveBeastLabel(b.beastId, isEn);
      const worldLabel = resolveWorldLabel(b.worldId, isEn);
      const sameWorld = Boolean(curWorld && b.worldId === curWorld);
      const headText = b.isFriend
        ? (sameWorld
          ? (isEn ? `Friend ${esc(b.hostName)} is fighting ${esc(bossLabel)}` : `好友「${esc(b.hostName)}」正在本图挑战「${esc(bossLabel)}」`)
          : (isEn ? `Friend ${esc(b.hostName)} is fighting ${esc(bossLabel)} in ${esc(worldLabel)}` : `好友「${esc(b.hostName)}」正在【${esc(worldLabel)}】挑战「${esc(bossLabel)}」`))
        : (isEn ? `${esc(b.hostName)} (Lv.${b.hostLevel || 1}) is fighting ${esc(bossLabel)}` : `同图旅人「${esc(b.hostName)}」(Lv.${b.hostLevel || 1}) 正在挑战「${esc(bossLabel)}」`);
      const subText = b.isFriend
        ? (sameWorld
          ? (isEn ? `Same-world friend Boss co-op (${b.partyCount || 1} in party)` : `好友同图组队战 · 可随时加入（当前 ${b.partyCount || 1} 人）`)
          : (isEn ? `Cross-world friend Boss co-op · ${esc(worldLabel)} (${b.partyCount || 1} in party)` : `好友跨图提示 · 点击直接传送并肩助战（当前 ${b.partyCount || 1} 人）`))
        : (isEn ? `Same-world public Boss co-op (${b.partyCount || 1} in party)` : `同地图大 Boss 开放助战（当前 ${b.partyCount || 1} 人）`);
      cards.push(`
        <div class="emi-coop-toast" data-battle-id="${esc(b.battleId)}">
          <div class="emi-coop-toast-head">
            <span>${b.isFriend ? '🤝' : '⚔️'} ${headText}</span>
            <button type="button" class="emi-coop-close-x" data-action="dismiss-battle" title="Close">×</button>
          </div>
          <div class="emi-coop-toast-sub">${subText}</div>
          <div class="emi-coop-toast-actions">
            <button type="button" class="emi-coop-btn-accept" data-action="join-battle">
              ${b.isFriend
                ? (isEn ? '⚔️ Join Friend Boss' : '⚔️ 加入好友打Boss')
                : (isEn ? '⚔️ Join Boss Battle' : '⚔️ 加入组队打Boss')}
            </button>
          </div>
        </div>
      `);
    }

    stack.innerHTML = cards.join('');

    stack.querySelectorAll('.emi-coop-toast[data-invite-id]').forEach((card) => {
      const iid = card.getAttribute('data-invite-id');
      const inv = visibleInvites.find((x) => x.inviteId === iid);
      if (!inv) return;
      card.querySelector('[data-action="accept"]')?.addEventListener('click', (e) => {
        acceptInvite(inv, e.currentTarget);
      });
      card.querySelectorAll('[data-action="decline"]').forEach((btn) => {
        btn.addEventListener('click', () => declineInvite(inv));
      });
    });

    stack.querySelectorAll('.emi-coop-toast[data-battle-id]').forEach((card) => {
      const bid = card.getAttribute('data-battle-id');
      const b = visibleBattles.find((x) => x.battleId === bid);
      if (!b) return;
      card.querySelector('[data-action="join-battle"]')?.addEventListener('click', (e) => {
        e.currentTarget.disabled = true;
        navigateToCoopBattle({
          battleId: b.battleId,
          beastId: b.beastId,
          instanceId: b.instanceId,
          worldId: b.worldId || curWorld,
          battlePage: b.battlePage,
          returnPage: `${curWorld || b.worldId || 'ghibli-valley'}.html`
        });
      });
      card.querySelector('[data-action="dismiss-battle"]')?.addEventListener('click', () => {
        dismissedBattleIds.add(b.battleId);
        renderToastStack();
      });
    });
  }

  function onPresencePayload({ activeBattles, pendingBattleInvites } = {}) {
    lastPresencePushAt = Date.now();
    if (Array.isArray(pendingBattleInvites)) {
      pendingInvites = pendingBattleInvites;
    }
    if (Array.isArray(activeBattles)) {
      activeBossBattles = activeBattles;
    }
    renderToastStack();
  }

  async function pollInvitesOnce() {
    if (pollInFlight || !canRunToastHere()) return;
    if (doc.visibilityState === 'hidden') return;
    const Store = getStore();
    const st = Store?.getState?.();
    if (!st || !st.playerId) return;

    pollInFlight = true;
    try {
      const curWorld = detectCurrentWorldId();
      if (isCloudActive()) {
        const res = await battleApi({
          action: 'list_invites',
          worldId: curWorld || undefined
        });
        if (res.ok && res.data) {
          pendingInvites = Array.isArray(res.data.incoming) ? res.data.incoming : [];
          activeBossBattles = Array.isArray(res.data.friendBattles) ? res.data.friendBattles : [];
          renderToastStack();
        }
      } else {
        const allInv = readLocalInvites();
        pendingInvites = allInv.filter((inv) => (
          inv.status === 'pending'
          && inv.roomCode === (st.roomCode || 'wind-valley')
          && (inv.targetHandle === st.publicHandle || inv.targetPlayerId === st.playerId)
        ));
        const CoopMod = global.GHIBLI_RPG.CoopBattleSync;
        if (CoopMod && typeof CoopMod.listLocalActiveBattles === 'function') {
          activeBossBattles = CoopMod.listLocalActiveBattles(st.roomCode || 'wind-valley')
            .filter((b) => b.hostId !== st.playerId);
        } else {
          activeBossBattles = [];
        }
        renderToastStack();
      }
    } catch (_) {
    } finally {
      pollInFlight = false;
    }
  }

  function startBackgroundPolling() {
    if (pollTimer || !canRunToastHere()) return;
    pollInvitesOnce();
    pollTimer = global.setInterval(() => {
      if (!canRunToastHere()) return;
      if (Date.now() - lastPresencePushAt < PRESENCE_FRESH_MS) return;
      pollInvitesOnce();
    }, BG_POLL_MS);
  }

  if (localBc) {
    localBc.onmessage = () => {
      pollInvitesOnce();
      if (activeModalOpts) refreshModalData();
    };
  }

  // ---------------- Direct Friend Co-op Invite & Add Friend Modal ----------------
  let modalBgEl = null;
  let activeModalOpts = null;
  let activeTab = 'friends';
  let candidates = [];
  let candidatesLoading = false;
  const selectedHandles = new Set();
  const sentHandlesLocal = new Set();
  let revealCodeTimer = null;
  let revealOwnCodeUntil = 0;
  let addFeedback = '';
  let addFeedbackOk = false;
  let modalRefreshTimer = null;

  function closeModal() {
    if (modalRefreshTimer) {
      clearInterval(modalRefreshTimer);
      modalRefreshTimer = null;
    }
    if (modalBgEl) modalBgEl.classList.remove('active');
    const prevOpts = activeModalOpts;
    activeModalOpts = null;
    selectedHandles.clear();
    sentHandlesLocal.clear();
    addFeedback = '';
    if (prevOpts && typeof prevOpts.onClose === 'function') {
      try { prevOpts.onClose(); } catch (_) {}
    }
  }

  function ensureModal() {
    injectStyles();
    if (modalBgEl && modalBgEl.isConnected) return modalBgEl;
    modalBgEl = doc.createElement('div');
    modalBgEl.id = 'emi-coop-invite-modal-bg';
    modalBgEl.className = 'emi-coop-modal-bg';
    modalBgEl.addEventListener('click', (e) => {
      if (e.target === modalBgEl) closeModal();
    });
    doc.body.appendChild(modalBgEl);
    return modalBgEl;
  }

  async function refreshModalData() {
    if (!activeModalOpts) return;
    const Store = getStore();
    const st = Store?.getState?.() || {};
    const curBattleId = activeModalOpts.battleId || '';
    if (isCloudActive()) {
      candidatesLoading = candidates.length === 0;
      renderModal();
      try {
        await Store?.refreshFriendsAsync?.(false);
        const res = await battleApi({
          action: 'list_invite_candidates',
          worldId: activeModalOpts.worldId || detectCurrentWorldId() || 'ghibli-valley',
          battleId: curBattleId || undefined
        });
        if (res.ok && Array.isArray(res.data?.candidates)) {
          candidates = res.data.candidates;
        }
      } catch (_) {}
      candidatesLoading = false;
      renderModal();
      return;
    }

    const friends = Store?.getFriendsList ? Store.getFriendsList() : [];
    const localInvs = readLocalInvites().filter((inv) => curBattleId && inv.battleId === curBattleId);
    const partySet = new Set(activeModalOpts.partyIds || []);
    candidates = friends.map((f) => {
      const inv = localInvs.find((x) => x.targetHandle === f.publicHandle);
      return {
        publicHandle: f.publicHandle,
        nickname: f.nickname,
        level: f.level || 1,
        online: true,
        worldId: activeModalOpts.worldId || detectCurrentWorldId() || 'ghibli-valley',
        inParty: partySet.has(f.publicHandle),
        inviteStatus: inv ? inv.status : null
      };
    });
    candidatesLoading = false;
    renderModal();
  }

  async function sendDirectInvite(targetHandles, launchAfter = false) {
    if (!activeModalOpts) return;
    const isEn = isEnLang();
    const Store = getStore();
    const st = Store?.getState?.() || {};
    let battleId = activeModalOpts.battleId || '';
    if (!battleId && typeof activeModalOpts.waitForBattleId === 'function') {
      try {
        battleId = await activeModalOpts.waitForBattleId();
        if (battleId) activeModalOpts.battleId = battleId;
      } catch (_) {}
    }

    const handles = Array.isArray(targetHandles) ? targetHandles.filter(Boolean) : [targetHandles].filter(Boolean);
    if (handles.length === 0) {
      if (launchAfter && typeof activeModalOpts.onLaunchBattle === 'function') {
        const cb = activeModalOpts.onLaunchBattle;
        closeModal();
        cb('');
      }
      return;
    }

    const resolvedWorldId = activeModalOpts.worldId || detectCurrentWorldId() || 'ghibli-valley';
    const resolvedBattlePage = activeModalOpts.battlePage
      || getNav()?.getBattlePage?.(resolvedWorldId, { beastId: activeModalOpts.beastId, instanceId: activeModalOpts.instanceId })
      || 'battles/battle-ghibli.html';
    const resolvedReturnPage = activeModalOpts.returnPage || `${resolvedWorldId}.html`;
    const modalIsBoss = resolveBattleIsBoss(activeModalOpts);

    if (isCloudActive()) {
      const res = await battleApi({
        action: 'invite_friend',
        battleId: battleId || undefined,
        beastId: activeModalOpts.beastId,
        instanceId: activeModalOpts.instanceId,
        isBoss: modalIsBoss,
        worldId: resolvedWorldId,
        battlePage: resolvedBattlePage,
        returnPage: resolvedReturnPage,
        targetHandles: handles
      });
      if (!res.ok) {
        showMiniToast(isEn ? 'Could not send invite. Please try again.' : '邀请发送失败，请确认对方为互加好友');
        return;
      }
      battleId = res.data.battleId || battleId;
      activeModalOpts.battleId = battleId;
      handles.forEach((h) => sentHandlesLocal.add(h));
      showMiniToast(isEn
        ? `Invited ${handles.length} friend(s) to ${modalIsBoss ? 'Boss battle' : 'co-op battle'}!`
        : `已向 ${handles.length} 位好友发送组队${modalIsBoss ? '打 Boss ' : ''}邀请！`);
      if (launchAfter && typeof activeModalOpts.onLaunchBattle === 'function') {
        const cb = activeModalOpts.onLaunchBattle;
        closeModal();
        cb(battleId);
        return;
      }
      refreshModalData();
      return;
    }

    // Offline local demo fallback
    const cleanRoom = st.roomCode || 'wind-valley';
    battleId = battleId || `local_${cleanRoom}_${activeModalOpts.instanceId}_${Date.now().toString(36)}`;
    activeModalOpts.battleId = battleId;
    const list = readLocalInvites();
    const now = Date.now();
    for (const h of handles) {
      const existing = list.find((x) => x.battleId === battleId && x.targetHandle === h && x.status === 'pending');
      if (existing) {
        existing.expiresAt = now + 180000;
      } else {
        list.unshift({
          inviteId: `bi_loc_${now}_${Math.random().toString(36).slice(2, 6)}`,
          roomCode: cleanRoom,
          battleId,
          beastId: activeModalOpts.beastId,
          instanceId: activeModalOpts.instanceId,
          isBoss: modalIsBoss,
          worldId: resolvedWorldId,
          battlePage: resolvedBattlePage,
          returnPage: resolvedReturnPage,
          hostPlayerId: st.playerId,
          hostHandle: st.publicHandle,
          hostNickname: st.nickname,
          hostLevel: st.level || 1,
          targetHandle: h,
          status: 'pending',
          createdAt: now,
          expiresAt: now + 180000
        });
      }
      sentHandlesLocal.add(h);
    }
    writeLocalInvites(list);
    localBc?.postMessage({ type: 'invite_update' });
    showMiniToast(isEn ? 'Co-op invite sent!' : (modalIsBoss ? '组队打 Boss 邀请已发出！' : '组队参战邀请已发出！'));
    if (launchAfter && typeof activeModalOpts.onLaunchBattle === 'function') {
      const cb = activeModalOpts.onLaunchBattle;
      closeModal();
      cb(battleId);
      return;
    }
    refreshModalData();
  }

  function renderModal() {
    if (!activeModalOpts) return;
    const bg = ensureModal();
    const isEn = isEnLang();
    const Store = getStore();
    const st = Store?.getState?.() || {};
    const reqs = Store?.getFriendRequests ? Store.getFriendRequests() : { incoming: [], outgoing: [] };
    const incCount = Array.isArray(reqs.incoming) ? reqs.incoming.length : 0;
    const isPreBattle = activeModalOpts.mode === 'pre-battle';
    const modalIsBoss = resolveBattleIsBoss(activeModalOpts);
    const bossLabel = resolveBeastLabel(activeModalOpts.beastId, isEn);
    const worldLabel = resolveWorldLabel(activeModalOpts.worldId, isEn);

    let bodyHtml = '';
    if (activeTab === 'friends') {
      if (candidatesLoading) {
        bodyHtml = `<div class="emi-coop-box" style="text-align:center;">${isEn ? 'Loading mutual friends...' : '正在读取好友与在线状态...'}</div>`;
      } else if (candidates.length === 0) {
        bodyHtml = `
          <div class="emi-coop-box" style="text-align:center;padding:18px 14px;">
            <div style="font-size:13.5px;font-weight:800;margin-bottom:6px;">
              ${isEn ? 'No mutual friends yet!' : '还没有互加好友哦！'}
            </div>
            <div style="color:#bfd4fa;margin-bottom:12px;">
              ${isEn
                ? 'Add a real-life friend directly here with their Secret Friend Code, then team up for Boss battles together.'
                : '可以直接在这里输入好友的专属密令加好友，互相通过后就能直接组队打 Boss！'}
            </div>
            <button type="button" class="emi-coop-action-btn" id="emi-coop-goto-add">
              ➕ ${isEn ? 'Add Friend Directly' : '立即去直接加好友'}
            </button>
          </div>
        `;
      } else {
        bodyHtml = candidates.map((c) => {
          const sameWorld = c.online && c.worldId && activeModalOpts.worldId && c.worldId === activeModalOpts.worldId;
          const locText = c.inParty
            ? (isEn ? '⚔️ Already in Party' : '⚔️ 已在队伍中')
            : sameWorld
              ? (isEn ? `🟢 Online · Same World (${worldLabel})` : `🟢 在线 · 同在「${worldLabel}」`)
              : c.online
                ? (isEn ? `🟢 Online · ${resolveWorldLabel(c.worldId, true)}` : `🟢 在线 · ${resolveWorldLabel(c.worldId, false)}`)
                : (isEn ? '⚪ Offline' : '⚪ 离线');
          const invStat = c.inviteStatus || (sentHandlesLocal.has(c.publicHandle) ? 'pending' : null);
          const isSelected = selectedHandles.has(c.publicHandle);

          let rightHtml = '';
          if (c.inParty) {
            rightHtml = `<span class="emi-coop-action-btn sent">✅ ${isEn ? 'In Party' : '已入队'}</span>`;
          } else if (invStat === 'accepted') {
            rightHtml = `<span class="emi-coop-action-btn sent">✅ ${isEn ? 'Accepted' : '已接受'}</span>`;
          } else if (invStat === 'pending') {
            rightHtml = `<span class="emi-coop-action-btn sent">⏳ ${isEn ? 'Invited' : '已邀请'}</span>`;
          } else if (isPreBattle) {
            rightHtml = `
              <div style="display:flex;gap:6px;align-items:center;">
                <button type="button" class="emi-coop-action-btn ${isSelected ? '' : 'secondary'}" data-toggle-handle="${esc(c.publicHandle)}">
                  ${isSelected ? (isEn ? '☑ Selected' : '☑ 已选') : (isEn ? '☐ Select' : '☐ 选择')}
                </button>
                <button type="button" class="emi-coop-action-btn" data-quick-invite="${esc(c.publicHandle)}">
                  ${isEn ? '⚔️ Invite & Go' : '⚔️ 邀并开战'}
                </button>
              </div>
            `;
          } else {
            rightHtml = `
              <button type="button" class="emi-coop-action-btn" data-invite-handle="${esc(c.publicHandle)}">
                📨 ${isEn ? 'Invite' : (modalIsBoss ? '邀请打Boss' : '邀请参战')}
              </button>
            `;
          }

          return `
            <div class="emi-coop-friend-row ${isSelected ? 'selected' : ''}">
              <div>
                <div class="emi-coop-friend-name">${esc(c.nickname)} <span style="font-size:11px;color:#ffd87a;">Lv.${c.level || 1}</span></div>
                <div class="emi-coop-friend-meta">${esc(locText)}</div>
              </div>
              ${rightHtml}
            </div>
          `;
        }).join('');
      }
    } else {
      const codeVisible = Date.now() < revealOwnCodeUntil;
      const ownCodeDisplay = codeVisible ? (st.uniqueId || '----') : '••••-••••-••••';
      const incomingHtml = incCount > 0
        ? `
          <div class="emi-coop-box">
            <div style="font-weight:800;color:#ffe69a;margin-bottom:6px;">
              📬 ${isEn ? `Incoming Friend Requests (${incCount})` : `待确认的好友申请 (${incCount})`}
            </div>
            ${reqs.incoming.map((r) => `
              <div class="emi-coop-friend-row" style="margin-top:6px;">
                <div>
                  <div class="emi-coop-friend-name">${esc(r.nickname)} <span style="font-size:11px;color:#ffd87a;">Lv.${r.level || 1}</span></div>
                  ${r.note ? `<div class="emi-coop-friend-meta">${esc(r.note)}</div>` : ''}
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="emi-coop-action-btn" data-accept-fr="${esc(r.requestId)}">✅ ${isEn ? 'Accept' : '同意'}</button>
                  <button type="button" class="emi-coop-action-btn secondary" data-reject-fr="${esc(r.requestId)}">✕</button>
                </div>
              </div>
            `).join('')}
          </div>
        `
        : '';

      bodyHtml = `
        ${incomingHtml}
        <div class="emi-coop-box">
          <div style="font-weight:800;color:#ffe69a;">🔑 ${isEn ? 'My Secret Friend Code (Private)' : '我的专属加好友密令（仅告诉认识的伙伴）'}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:7px;">
            <code style="flex:1;padding:7px 10px;border-radius:9px;background:rgba(0,0,0,0.35);font-size:13px;letter-spacing:1px;">${esc(ownCodeDisplay)}</code>
            <button type="button" class="emi-coop-action-btn secondary" id="emi-coop-toggle-code">${codeVisible ? (isEn ? 'Hide' : '隐藏') : (isEn ? 'Show 10s' : '显示10秒')}</button>
            <button type="button" class="emi-coop-action-btn secondary" id="emi-coop-copy-code">${isEn ? 'Copy Code' : '复制密令'}</button>
          </div>
        </div>
        <div class="emi-coop-box">
          <div style="font-weight:800;color:#ffe69a;">➕ ${isEn ? 'Add Friend by Secret Code' : '直接输入好友密令加好友'}</div>
          <div class="emi-coop-input-row">
            <input type="text" class="emi-coop-input" id="emi-coop-fr-input" placeholder="${isEn ? 'Enter exact friend code e.g. EMI-XXXX-XXXX' : '输入对方专属密令，例如 EMI-XXXX-XXXX'}" />
            <button type="button" class="emi-coop-action-btn" id="emi-coop-fr-send">${isEn ? 'Add Friend' : '加好友'}</button>
          </div>
          ${addFeedback ? `<div style="margin-top:7px;font-size:12px;font-weight:700;color:${addFeedbackOk ? '#8fffbf' : '#ffb4b4'};">${esc(addFeedback)}</div>` : ''}
        </div>
      `;
    }

    const footHtml = isPreBattle
      ? `
        <div class="emi-coop-modal-foot">
          <button type="button" class="emi-coop-action-btn" id="emi-coop-launch-party" style="flex:1;padding:9px 12px;font-size:13px;">
            ${selectedHandles.size > 0
              ? (isEn ? `⚔️ Invite ${selectedHandles.size} & Start Boss Battle` : `⚔️ 发送邀请并进入 Boss 战 (${selectedHandles.size}人)`)
              : (isEn ? '⚔️ Enter Boss Battle (Invite Inside Too)' : '⚔️ 直接进入 Boss 战（战斗内也可邀好友）')}
          </button>
          <button type="button" class="emi-coop-action-btn secondary" id="emi-coop-close-foot">${isEn ? 'Cancel' : '取消'}</button>
        </div>
      `
      : `
        <div class="emi-coop-modal-foot">
          <button type="button" class="emi-coop-action-btn secondary" id="emi-coop-close-foot" style="flex:1;padding:8px 12px;">
            ${isEn ? 'Back to Battle' : (modalIsBoss ? '返回 Boss 战斗' : '返回当前战斗')}
          </button>
        </div>
      `;

    bg.innerHTML = `
      <div class="emi-coop-modal" role="dialog" aria-modal="true">
        <div class="emi-coop-modal-head">
          <div>
            <div class="emi-coop-modal-title">🤝 ${isEn
              ? (modalIsBoss ? 'Direct Friend Co-op Boss' : 'Direct Friend Co-op Battle')
              : (modalIsBoss ? '直接邀好友组队打 Boss' : '直接邀好友组队迎战')}</div>
            <div class="emi-coop-modal-sub">${modalIsBoss ? '👑' : '⚔️'} ${esc(bossLabel)} · 📍 ${esc(worldLabel)}</div>
          </div>
          <button type="button" class="emi-coop-close-x" id="emi-coop-modal-x">×</button>
        </div>
        <div class="emi-coop-tabs">
          <button type="button" class="emi-coop-tab ${activeTab === 'friends' ? 'active' : ''}" id="emi-coop-tab-friends">
            🤝 ${isEn ? `Mutual Friends (${candidates.length})` : `互加好友列表 (${candidates.length})`}
          </button>
          <button type="button" class="emi-coop-tab ${activeTab === 'add' ? 'active' : ''}" id="emi-coop-tab-add">
            ➕ ${isEn ? 'Direct Add Friend' : '直接加好友'}${incCount > 0 ? ` (${incCount})` : ''}
          </button>
        </div>
        <div class="emi-coop-modal-body">${bodyHtml}</div>
        ${footHtml}
      </div>
    `;

    bg.querySelector('#emi-coop-modal-x')?.addEventListener('click', closeModal);
    bg.querySelector('#emi-coop-close-foot')?.addEventListener('click', closeModal);
    bg.querySelector('#emi-coop-tab-friends')?.addEventListener('click', () => {
      activeTab = 'friends';
      refreshModalData();
    });
    bg.querySelector('#emi-coop-tab-add')?.addEventListener('click', () => {
      activeTab = 'add';
      renderModal();
    });
    bg.querySelector('#emi-coop-goto-add')?.addEventListener('click', () => {
      activeTab = 'add';
      renderModal();
    });

    bg.querySelectorAll('[data-invite-handle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const h = e.currentTarget.getAttribute('data-invite-handle');
        e.currentTarget.disabled = true;
        sendDirectInvite([h], false);
      });
    });

    bg.querySelectorAll('[data-toggle-handle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const h = e.currentTarget.getAttribute('data-toggle-handle');
        if (selectedHandles.has(h)) selectedHandles.delete(h);
        else selectedHandles.add(h);
        renderModal();
      });
    });

    bg.querySelectorAll('[data-quick-invite]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const h = e.currentTarget.getAttribute('data-quick-invite');
        e.currentTarget.disabled = true;
        sendDirectInvite([h], true);
      });
    });

    bg.querySelector('#emi-coop-launch-party')?.addEventListener('click', (e) => {
      e.currentTarget.disabled = true;
      sendDirectInvite(Array.from(selectedHandles), true);
    });

    bg.querySelector('#emi-coop-toggle-code')?.addEventListener('click', () => {
      if (Date.now() < revealOwnCodeUntil) {
        revealOwnCodeUntil = 0;
      } else {
        revealOwnCodeUntil = Date.now() + 10000;
        if (revealCodeTimer) clearTimeout(revealCodeTimer);
        revealCodeTimer = setTimeout(() => renderModal(), 10100);
      }
      renderModal();
    });

    bg.querySelector('#emi-coop-copy-code')?.addEventListener('click', async () => {
      try {
        await global.navigator?.clipboard?.writeText?.(st.uniqueId || '');
        showMiniToast(isEn ? 'Secret Friend Code copied!' : '已复制我的好友密令！');
      } catch (_) {}
    });

    bg.querySelector('#emi-coop-fr-send')?.addEventListener('click', async () => {
      const inp = bg.querySelector('#emi-coop-fr-input');
      const code = String(inp?.value || '').trim();
      if (!code || !Store?.sendFriendRequestAsync) return;
      const res = await Store.sendFriendRequestAsync(code);
      if (res && res.ok) {
        addFeedbackOk = true;
        addFeedback = res.autoAccepted
          ? (isEn ? 'You are now mutual friends! Switch to Mutual Friends tab to invite!' : '双方已自动互加为好友！快去「互加好友列表」邀请一起打 Boss 吧！')
          : (isEn ? 'Friend request sent! Once they accept, you can invite them immediately.' : '好友申请已发送！对方点同意后即可直接组队。');
        await refreshModalData();
      } else {
        addFeedbackOk = false;
        addFeedback = (res && res.reason) || (isEn ? 'Friend code not found in this server.' : '未找到该好友密令（请确认同区服且拼写准确）');
        renderModal();
      }
    });

    bg.querySelectorAll('[data-accept-fr]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        const rid = e.currentTarget.getAttribute('data-accept-fr');
        e.currentTarget.disabled = true;
        const r = await Store?.respondFriendRequestAsync?.(rid, 'accept');
        if (r && r.ok) {
          showMiniToast(isEn ? 'Friend added! You can invite them now.' : '已加为好友！现在可直接邀请组队了');
          activeTab = 'friends';
          await refreshModalData();
        }
      });
    });

    bg.querySelectorAll('[data-reject-fr]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        const rid = e.currentTarget.getAttribute('data-reject-fr');
        await Store?.respondFriendRequestAsync?.(rid, 'reject');
        renderModal();
      });
    });
  }

  function openInviteModal(opts = {}) {
    activeModalOpts = { ...opts };
    activeTab = 'friends';
    candidates = [];
    selectedHandles.clear();
    addFeedback = '';
    if (typeof opts.onOpen === 'function') {
      try { opts.onOpen(); } catch (_) {}
    }
    ensureModal().classList.add('active');
    refreshModalData();
    if (modalRefreshTimer) clearInterval(modalRefreshTimer);
    modalRefreshTimer = setInterval(() => {
      if (activeModalOpts && activeTab === 'friends') {
        refreshModalData();
      }
    }, MODAL_REFRESH_MS);
  }

  global.GHIBLI_RPG.CoopInviteUI = {
    openInviteModal,
    closeInviteModal: closeModal,
    onPresencePayload,
    pollInvitesOnce
  };

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', startBackgroundPolling);
  } else {
    startBackgroundPolling();
  }
})(window);
