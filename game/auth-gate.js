(function (global) {
  'use strict';

  // Local file:// preview stays completely offline with zero auth blocking.
  if (typeof location !== 'undefined' && location.protocol === 'file:') {
    return;
  }

  const STYLES = `
    #emi-auth-overlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: radial-gradient(circle at 20% 15%, rgba(30, 41, 59, 0.94), rgba(7, 11, 22, 0.97));
      backdrop-filter: blur(10px);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      box-sizing: border-box;
      padding: 20px 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
      color: #f1f5f9;
      overflow-y: auto;
    }
    #emi-auth-card {
      width: 100%;
      max-width: 470px;
      margin: auto 0;
      flex-shrink: 0;
      box-sizing: border-box;
      background: rgba(15, 23, 42, 0.96);
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 20px;
      padding: 22px 22px 20px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
    }
    #emi-auth-card h2 {
      margin: 0 0 4px;
      font-size: 21px;
      color: #fde68a;
    }
    .emi-auth-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .emi-auth-head h2 {
      flex: 1;
      min-width: 0;
    }
    .emi-auth-lang-btn {
      flex-shrink: 0;
      border: 1px solid rgba(251, 191, 36, 0.45);
      background: rgba(255, 255, 255, 0.08);
      color: #fef3c7;
      border-radius: 999px;
      padding: 4px 11px;
      font-size: 12px;
      font-weight: 700;
      line-height: 1.3;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .emi-auth-lang-btn:hover {
      background: rgba(251, 191, 36, 0.22);
      border-color: rgba(251, 191, 36, 0.8);
    }
    .emi-auth-sub {
      font-size: 13px;
      color: #94a3b8;
      margin-bottom: 14px;
    }
    .emi-auth-tabs {
      display: flex;
      gap: 6px;
      margin-bottom: 14px;
    }
    .emi-auth-tab {
      flex: 1;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(255, 255, 255, 0.04);
      color: #cbd5e1;
      border-radius: 10px;
      padding: 8px 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .emi-auth-tab.active {
      background: linear-gradient(135deg, rgba(251, 191, 36, 0.25), rgba(245, 158, 11, 0.16));
      border-color: rgba(251, 191, 36, 0.65);
      color: #fef3c7;
    }
    .emi-auth-field {
      margin-bottom: 11px;
    }
    .emi-auth-field label {
      display: block;
      font-size: 12px;
      color: #cbd5e1;
      margin-bottom: 4px;
    }
    .emi-auth-field input,
    .emi-auth-field select {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 11px;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: rgba(2, 6, 23, 0.72);
      color: #f8fafc;
      font-size: 14px;
      outline: none;
    }
    .emi-auth-field input:focus,
    .emi-auth-field select:focus {
      border-color: #fbbf24;
    }
    .emi-auth-btn {
      width: 100%;
      border: 0;
      border-radius: 12px;
      padding: 11px 14px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      background: linear-gradient(135deg, #fbbf24, #f59e0b);
      color: #1e1b0f;
      margin-top: 4px;
    }
    .emi-auth-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .emi-auth-btn-sec {
      border: 1px solid rgba(148, 163, 184, 0.3);
      background: rgba(255, 255, 255, 0.06);
      color: #e2e8f0;
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .emi-auth-msg {
      margin-top: 10px;
      padding: 9px 11px;
      border-radius: 10px;
      font-size: 13px;
      display: none;
    }
    .emi-auth-msg.err {
      display: block;
      background: rgba(127, 29, 29, 0.45);
      border: 1px solid rgba(248, 113, 113, 0.5);
      color: #fecaca;
    }
    .emi-auth-msg.ok {
      display: block;
      background: rgba(6, 78, 59, 0.45);
      border: 1px solid rgba(52, 211, 153, 0.5);
      color: #a7f3d0;
    }
    .emi-auth-msg.warn {
      display: block;
      background: rgba(120, 53, 15, 0.45);
      border: 1px solid rgba(251, 191, 36, 0.5);
      color: #fde68a;
    }
    .emi-temp-reveal {
      margin: 10px 0;
      padding: 12px;
      border-radius: 10px;
      border: 1px dashed rgba(251, 191, 36, 0.65);
      background: rgba(251, 191, 36, 0.12);
      text-align: center;
      font-family: ui-monospace, Menlo, Consolas, monospace;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fde68a;
      user-select: all;
    }
    #emi-account-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 10px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.82);
      border: 1px solid rgba(251, 191, 36, 0.38);
      color: #fef3c7;
      font-size: 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
      backdrop-filter: blur(8px);
      pointer-events: auto;
    }
    #emi-account-pill button {
      border: 1px solid rgba(148, 163, 184, 0.3);
      background: rgba(255, 255, 255, 0.08);
      color: #e2e8f0;
      border-radius: 999px;
      padding: 2px 8px;
      font-size: 11px;
      cursor: pointer;
    }
    #emi-account-pill button:hover {
      background: rgba(255, 255, 255, 0.16);
    }
  `;

  const LAST_AUTH_NICK_KEY = 'emi_last_auth_nick_v1';
  let langOverride = null;
  let currentAccount = null;
  let currentRooms = [];
  let currentQuestions = [];
  let currentSessionExpiresAt = 0;
  let autoLogoutTimer = null;
  let cooldownDisplayTimer = null;
  let cooldownVerifyTimer = null;
  let cooldownVerifyFocusHandler = null;
  let cooldownVerifyVisHandler = null;
  let openModalType = null;
  let openModalArgs = null;

  function saveLastAuthNickname(nick) {
    try {
      const clean = String(nick || '').trim();
      if (clean && global.localStorage) {
        global.localStorage.setItem(LAST_AUTH_NICK_KEY, clean);
      }
    } catch (_) {}
  }

  function getLastAuthNickname() {
    try {
      return String((global.localStorage && global.localStorage.getItem(LAST_AUTH_NICK_KEY)) || '').trim();
    } catch (_) {
      return '';
    }
  }

  function clearCooldownUrlParams() {
    try {
      if (typeof history === 'undefined' || !history.replaceState) return;
      if (!location.search.includes('auth=anti_addiction') && !location.search.includes('cooldownUntil=') && !location.search.includes('nick=')) {
        return;
      }
      const cleanUrl = new URL(location.href);
      if (cleanUrl.searchParams.get('auth') === 'anti_addiction') {
        cleanUrl.searchParams.delete('auth');
      }
      cleanUrl.searchParams.delete('cooldownUntil');
      cleanUrl.searchParams.delete('nick');
      history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    } catch (_) {}
  }

  function clearCooldownDisplayTimer() {
    if (cooldownDisplayTimer) {
      clearInterval(cooldownDisplayTimer);
      cooldownDisplayTimer = null;
    }
    if (cooldownVerifyTimer) {
      clearInterval(cooldownVerifyTimer);
      cooldownVerifyTimer = null;
    }
    if (cooldownVerifyFocusHandler && typeof global.removeEventListener === 'function') {
      global.removeEventListener('focus', cooldownVerifyFocusHandler);
      cooldownVerifyFocusHandler = null;
    }
    if (cooldownVerifyVisHandler && typeof document.removeEventListener === 'function') {
      document.removeEventListener('visibilitychange', cooldownVerifyVisHandler);
      cooldownVerifyVisHandler = null;
    }
  }

  function formatCooldownHMS(ms) {
    const sec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function startCooldownCountdownInMsg(msgNode, cooldownUntil, nickOpt) {
    clearCooldownDisplayTimer();
    let until = Number(cooldownUntil) || 0;
    const nick = String(nickOpt || getLastAuthNickname() || '').trim();
    const showCleared = (clearedByAdmin) => {
      clearCooldownDisplayTimer();
      clearCooldownUrlParams();
      if (!msgNode) return;
      msgNode.className = 'emi-auth-msg ok';
      msgNode.textContent = clearedByAdmin
        ? txt(
            '防沉迷冷冻已解除，现在可以重新登录游玩啦！',
            'Your rest cooldown has been cleared. You may sign in now!'
          )
        : txt(
            '6 小时防沉迷冷冻时间已结束，现在可以重新登录游玩啦！',
            'Your 6-hour rest cooldown has ended. You may sign in again now!'
          );
    };
    const render = () => {
      if (!msgNode || !msgNode.isConnected) {
        clearCooldownDisplayTimer();
        return;
      }
      const rem = Math.max(0, until - Date.now());
      if (rem <= 0) {
        showCleared(false);
        return;
      }
      msgNode.className = 'emi-auth-msg warn';
      msgNode.textContent = txt(
        `已触发健康游戏防沉迷（单次在线达上限，自动登出并冷冻 6 小时）。剩余冷却时间：${formatCooldownHMS(rem)}`,
        `Anti-addiction rest cooldown active (6h freeze after session limit). Time remaining: ${formatCooldownHMS(rem)}`
      );
    };
    render();
    cooldownDisplayTimer = setInterval(render, 1000);

    if (nick && typeof fetch === 'function') {
      const verifyWithServer = async () => {
        if (!msgNode || !msgNode.isConnected) {
          clearCooldownDisplayTimer();
          return;
        }
        try {
          const res = await fetch('/api/auth/me?checkCooldownNick=' + encodeURIComponent(nick), {
            credentials: 'same-origin',
            cache: 'no-store'
          });
          if (!res.ok) return;
          const data = await res.json().catch(() => null);
          if (!data || !data.cooldownChecked) return;
          if (!data.cooldownActive) {
            showCleared(true);
            return;
          }
          if (Number(data.cooldownUntil) > Date.now()) {
            until = Number(data.cooldownUntil);
            render();
          }
        } catch (_) {}
      };
      cooldownVerifyTimer = setInterval(verifyWithServer, 20000);
      cooldownVerifyFocusHandler = () => verifyWithServer();
      cooldownVerifyVisHandler = () => {
        if (!document.hidden) verifyWithServer();
      };
      if (typeof global.addEventListener === 'function') {
        global.addEventListener('focus', cooldownVerifyFocusHandler);
      }
      if (typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', cooldownVerifyVisHandler);
      }
    }
  }

  function getLang() {
    if (langOverride === 'en' || langOverride === 'zh') return langOverride;
    try {
      const i18n = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
      if (i18n && typeof i18n.getLang === 'function') return i18n.getLang();
    } catch (_) {}
    try {
      const docLang = document.documentElement && document.documentElement.lang;
      if (docLang) return /^en/i.test(docLang) ? 'en' : 'zh';
    } catch (_) {}
    return 'zh';
  }

  function isEn() {
    return getLang() === 'en';
  }

  function txt(zh, en) {
    return isEn() ? en : zh;
  }

  function getPreferredGender() {
    try {
      const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
      if (PS && typeof PS.getLastKnownGender === 'function') {
        return PS.getLastKnownGender();
      }
      if (PS && typeof PS.getPlayerGender === 'function' && PS.getPlayerGender() === 'boy') {
        return 'boy';
      }
      const saved = global.localStorage && global.localStorage.getItem('emi_last_gender_v1');
      if (saved === 'boy' || saved === 'girl') return saved;
    } catch (_) {}
    return 'girl';
  }

  function getAuthBrandTitle(genderOverride) {
    const g = genderOverride === 'boy' || genderOverride === 'girl' ? genderOverride : getPreferredGender();
    if (g === 'boy') {
      return txt('✨ 弗雷德的奇幻世界 · 冒险者通行证', "✨ Fred's World · Adventurer Pass");
    }
    return txt('✨ 艾米的奇幻世界 · 冒险者通行证', "✨ Emi's World · Adventurer Pass");
  }

  function toggleModalLang() {
    const nextLang = isEn() ? 'zh' : 'en';
    const i18n = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
    if (i18n && typeof i18n.setLang === 'function') {
      i18n.setLang(nextLang);
      return;
    }
    try {
      global.localStorage && global.localStorage.setItem('ghibli_valley_lang', nextLang);
    } catch (_) {}
    if (document.documentElement) {
      document.documentElement.lang = nextLang === 'en' ? 'en' : 'zh-CN';
    }
    refreshLanguage(nextLang);
  }

  function makeCardHead(titleText) {
    return el('div', { className: 'emi-auth-head' }, [
      el('h2', { text: titleText }),
      el('button', {
        type: 'button',
        className: 'emi-auth-lang-btn',
        text: isEn() ? '中' : 'En',
        title: txt('Switch to English', '切换为中文'),
        'aria-label': txt('Switch to English', '切换为中文'),
        onclick: toggleModalLang
      })
    ]);
  }

  function injectStyles() {
    if (document.getElementById('emi-auth-styles')) return;
    const style = document.createElement('style');
    style.id = 'emi-auth-styles';
    style.textContent = STYLES;
    document.head.appendChild(style);
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') node.textContent = v;
        else if (k === 'className') node.className = v;
        else if (k === 'onclick') node.addEventListener('click', v);
        else node.setAttribute(k, v);
      }
    }
    if (Array.isArray(children)) {
      children.forEach((c) => c && node.appendChild(c));
    }
    return node;
  }

  function clearEl(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  async function apiJson(url, options) {
    const res = await fetch(url, Object.assign({ credentials: 'same-origin' }, options || {}));
    const data = await res.json().catch(() => ({}));
    return { res, data };
  }

  function buildRoomBadgeOrSelect(rooms, preferredRoomCode) {
    const list = Array.isArray(rooms) && rooms.length
      ? rooms
      : [{ roomCode: 'wind-valley', name: 'Wind Valley · Main Server', isDefault: true }];
    const initialCode = (preferredRoomCode && list.some((r) => r.roomCode === preferredRoomCode))
      ? preferredRoomCode
      : list[0].roomCode;

    if (list.length <= 1) {
      const r = list[0];
      const badge = el('div', {
        className: 'emi-auth-field',
        style: 'padding:8px 11px;border-radius:10px;background:rgba(30,41,59,0.72);border:1px solid rgba(148,163,184,0.22);font-size:12px;color:#cbd5e1;'
      }, [
        el('span', { text: `🏰 ${txt('当前开放区服', 'Server')}: ${r.name} (${r.roomCode})` })
      ]);
      return { node: badge, getRoomCode: () => r.roomCode };
    }

    const sel = el('select');
    list.forEach((r) => {
      const opt = el('option', {
        value: r.roomCode,
        text: `🏰 ${r.name} (${r.roomCode})${r.isDefault ? txt(' · 主服', ' · Main') : txt(' · 新服', ' · New')}`
      });
      if (r.roomCode === initialCode) opt.selected = true;
      sel.appendChild(opt);
    });

    const wrap = el('div', { className: 'emi-auth-field' }, [
      el('label', { text: txt('选择进入房间（区服）', 'Select Server / Room') }),
      sel,
      el('div', {
        className: 'emi-auth-sub',
        style: 'margin:4px 0 0;font-size:11.5px;',
        text: txt('进入新开启的房间将从 Lv.1 从零开始冒险，原房间存档各自独立保留。', 'Entering a newly opened room starts a fresh Lv.1 save; previous room saves remain intact.')
      })
    ]);
    return { node: wrap, getRoomCode: () => sel.value };
  }

  function showRoomSwitchModal(account, rooms) {
    const prev = document.getElementById('emi-auth-overlay');
    if (prev) prev.remove();
    openModalType = 'roomSwitch';
    openModalArgs = { account, rooms };
    const closeModal = () => {
      openModalType = null;
      openModalArgs = null;
      overlay.remove();
    };

    const list = Array.isArray(rooms) ? rooms : [];
    const curRoom = account.roomCode || 'wind-valley';
    const msgBox = el('div', { className: 'emi-auth-msg' });
    const listWrap = el('div', { style: 'display:flex;flex-direction:column;gap:8px;margin-top:8px;' });

    list.forEach((rm) => {
      const isCurrent = rm.roomCode === curRoom;
      const badgeTxt = rm.hasCharacter
        ? `Lv.${rm.level || 1}`
        : txt('🆕 新服 · 从零开始 (Lv.1)', '🆕 New Server · Start Lv.1');
      const btn = el('button', {
        type: 'button',
        className: 'emi-auth-btn-sec',
        style: `width:100%;text-align:left;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;${isCurrent ? 'border-color:rgba(251,191,36,0.75);background:rgba(251,191,36,0.12);' : ''}`,
        onclick: async () => {
          if (isCurrent) {
            closeModal();
            return;
          }
          msgBox.className = 'emi-auth-msg';
          btn.disabled = true;
          try {
            const { res, data } = await apiJson('/api/auth/select-room', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ roomCode: rm.roomCode })
            });
            if (!res.ok || !data.ok) {
              if (res.status === 401) {
                closeModal();
                if (data && data.error === 'SESSION_REPLACED') {
                  const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
                  if (PS && typeof PS.clearLocalSessionForLogout === 'function') {
                    PS.clearLocalSessionForLogout();
                  }
                  showKickedNotice();
                } else {
                  triggerExpiredLogout();
                }
                return;
              }
              msgBox.className = 'emi-auth-msg err';
              msgBox.textContent = data.message || txt('切换失败', 'Failed to switch room');
              btn.disabled = false;
              return;
            }
            const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
            if (PS && typeof PS.applyAuthenticatedAccount === 'function') {
              PS.applyAuthenticatedAccount(data.account);
            }
            if (data.antiAddiction && PS && typeof PS.applyAntiAddictionSnapshot === 'function') {
              PS.applyAntiAddictionSnapshot(data.antiAddiction);
            }
            closeModal();
            location.reload();
          } catch (err) {
            msgBox.className = 'emi-auth-msg err';
            msgBox.textContent = err.message || 'Network error';
            btn.disabled = false;
          }
        }
      }, [
        el('div', null, [
          el('div', { text: `🏰 ${rm.name}`, style: 'font-weight:700;color:#fef3c7;' }),
          el('div', { text: `${rm.roomCode}${rm.description ? ' · ' + rm.description : ''}`, style: 'font-size:11.5px;color:#94a3b8;' })
        ]),
        el('span', {
          text: isCurrent ? txt(`✓ 当前 (${badgeTxt})`, `✓ Current (${badgeTxt})`) : badgeTxt,
          style: 'font-size:12px;font-weight:700;color:#7dd3fc;white-space:nowrap;'
        })
      ]);
      listWrap.appendChild(btn);
    });

    const card = el('div', { id: 'emi-auth-card' }, [
      makeCardHead(txt('🏰 切换游戏房间 / 区服', '🏰 Switch Server / Room')),
      el('div', {
        className: 'emi-auth-sub',
        text: txt('同一账号在不同房间拥有独立存档。进入未探索的新房间将从 Lv.1 重新出发。', 'Your account keeps a separate character save per room. New rooms start at Lv.1.')
      }),
      listWrap,
      msgBox,
      el('div', { style: 'margin-top:12px;text-align:right;' }, [
        el('button', {
          type: 'button',
          className: 'emi-auth-btn-sec',
          text: txt('关闭', 'Close'),
          onclick: closeModal
        })
      ])
    ]);

    const overlay = el('div', { id: 'emi-auth-overlay' }, [card]);
    overlay.dataset.lang = getLang();
    document.body.appendChild(overlay);
  }

  function mountAccountPill(account, rooms, onOpenChangePassword) {
    const existing = document.getElementById('emi-account-pill');
    if (existing) existing.remove();
    if (!account) return;

    currentAccount = account;
    currentRooms = Array.isArray(rooms) ? rooms : [];

    const roomList = currentRooms;
    const curRoom = account.roomCode || 'wind-valley';
    const children = [
      el('span', { text: `👤 ${account.nickname} · 🏰 ${curRoom}` })
    ];

    if (roomList.length > 1) {
      children.push(el('button', {
        type: 'button',
        text: txt('换服', 'Server'),
        onclick: () => showRoomSwitchModal(account, roomList)
      }));
    }

    children.push(
      el('button', {
        type: 'button',
        text: txt('改密码', 'Password'),
        onclick: onOpenChangePassword
      }),
      el('button', {
        type: 'button',
        text: txt('退出', 'Logout'),
        onclick: async () => {
          currentAccount = null;
          currentSessionExpiresAt = 0;
          if (autoLogoutTimer) {
            clearTimeout(autoLogoutTimer);
            autoLogoutTimer = null;
          }
          await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
          const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
          if (PS && typeof PS.clearLocalSessionForLogout === 'function') {
            PS.clearLocalSessionForLogout();
          }
          location.href = '/';
        }
      })
    );

    const pill = el('div', { id: 'emi-account-pill', className: 'hud-layer' }, children);

    const topRight = document.querySelector('.hud-top-right');
    if (topRight) {
      pill.style.alignSelf = 'flex-end';
      const bgmBtn = document.getElementById('btn-bgm-toggle');
      if (bgmBtn && bgmBtn.parentNode === topRight && bgmBtn.classList.contains('in-hud-flow')) {
        topRight.insertBefore(pill, bgmBtn);
      } else {
        topRight.appendChild(pill);
      }
    } else {
      pill.style.position = 'fixed';
      pill.style.top = '12px';
      pill.style.right = '12px';
      pill.style.zIndex = '9000';
      document.body.appendChild(pill);
    }
  }

  function showChangePasswordModal(forced, onDone) {
    const prev = document.getElementById('emi-auth-overlay');
    if (prev) prev.remove();
    openModalType = 'changePassword';
    openModalArgs = { forced: Boolean(forced), onDone };
    const closeModal = () => {
      openModalType = null;
      openModalArgs = null;
      overlay.remove();
    };

    const curInput = el('input', {
      type: 'password',
      autocomplete: 'current-password',
      placeholder: txt('输入当前密码', 'Current password')
    });
    const newInput = el('input', {
      type: 'password',
      autocomplete: 'new-password',
      placeholder: txt('新密码（6-64位）', 'New password (6-64 chars)')
    });
    const confirmInput = el('input', {
      type: 'password',
      autocomplete: 'new-password',
      placeholder: txt('再次输入新密码', 'Confirm new password')
    });
    const msgBox = el('div', { className: 'emi-auth-msg' });
    const submitBtn = el('button', {
      type: 'submit',
      className: 'emi-auth-btn',
      text: txt('保存新密码并进入', 'Save New Password')
    });

    const form = el('form', null, [
      !forced
        ? el('div', { className: 'emi-auth-field' }, [
            el('label', { text: txt('当前密码', 'Current Password') }),
            curInput
          ])
        : null,
      el('div', { className: 'emi-auth-field' }, [
        el('label', { text: txt('新密码', 'New Password') }),
        newInput
      ]),
      el('div', { className: 'emi-auth-field' }, [
        el('label', { text: txt('确认新密码', 'Confirm New Password') }),
        confirmInput
      ]),
      submitBtn,
      !forced
        ? el('div', { style: 'margin-top:8px; text-align:right;' }, [
            el('button', {
              type: 'button',
              className: 'emi-auth-btn-sec',
              text: txt('取消', 'Cancel'),
              onclick: closeModal
            })
          ])
        : null,
      msgBox
    ]);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msgBox.className = 'emi-auth-msg';
      if (newInput.value.length < 6) {
        msgBox.className = 'emi-auth-msg err';
        msgBox.textContent = txt('新密码至少需要 6 个字符。', 'New password must be at least 6 characters.');
        return;
      }
      if (newInput.value !== confirmInput.value) {
        msgBox.className = 'emi-auth-msg err';
        msgBox.textContent = txt('两次输入的新密码不一致。', 'Passwords do not match.');
        return;
      }
      submitBtn.disabled = true;
      try {
        const { res, data } = await apiJson('/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentPassword: curInput.value,
            newPassword: newInput.value
          })
        });
        if (!res.ok || !data.ok) {
          if (res.status === 401 && data && data.error === 'SESSION_REPLACED') {
            closeModal();
            const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
            if (PS && typeof PS.clearLocalSessionForLogout === 'function') {
              PS.clearLocalSessionForLogout();
            }
            showKickedNotice();
            return;
          }
          msgBox.className = 'emi-auth-msg err';
          msgBox.textContent = data.message || txt('修改失败', 'Failed to update password');
          return;
        }
        closeModal();
        if (typeof onDone === 'function') onDone();
      } catch (err) {
        msgBox.className = 'emi-auth-msg err';
        msgBox.textContent = err.message || 'Network error';
      } finally {
        submitBtn.disabled = false;
      }
    });

    const card = el('div', { id: 'emi-auth-card' }, [
      makeCardHead(forced ? txt('🔐 请设置新密码', '🔐 Set Your New Password') : txt('🔑 修改密码', '🔑 Change Password')),
      el('div', {
        className: 'emi-auth-sub',
        text: forced
          ? txt('你正在使用临时密码登录，请先设置一个自己的新密码。', 'You signed in with a temporary password. Please set a personal password before playing.')
          : txt('更新你的登录密码。', 'Update your account password.')
      }),
      form
    ]);

    const overlay = el('div', { id: 'emi-auth-overlay' }, [card]);
    overlay.dataset.lang = getLang();
    document.body.appendChild(overlay);
  }

  function triggerExpiredLogout() {
    if (autoLogoutTimer) {
      clearTimeout(autoLogoutTimer);
      autoLogoutTimer = null;
    }
    currentAccount = null;
    currentSessionExpiresAt = 0;
    const pill = document.getElementById('emi-account-pill');
    if (pill) pill.remove();
    fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (PS && typeof PS.clearLocalSessionForLogout === 'function') {
      PS.clearLocalSessionForLogout();
    }
    showAuthModal(currentQuestions, 'expired', currentRooms);
  }

  function scheduleAutoLogout(expiresAt) {
    if (autoLogoutTimer) {
      clearTimeout(autoLogoutTimer);
      autoLogoutTimer = null;
    }
    const exp = Number(expiresAt) || 0;
    if (!exp) return;
    currentSessionExpiresAt = exp;
    const check = () => {
      if (!currentAccount || !currentSessionExpiresAt) return;
      const rem = currentSessionExpiresAt - Date.now();
      if (rem <= 0) {
        triggerExpiredLogout();
      } else {
        autoLogoutTimer = setTimeout(check, Math.min(2147483647, rem));
      }
    };
    check();
  }

  function showAuthModal(questions, noticeCode, rooms, initialTabOpt, extraArgs) {
    const prev = document.getElementById('emi-auth-overlay');
    if (prev) prev.remove();
    clearCooldownDisplayTimer();

    currentQuestions = Array.isArray(questions) ? questions : currentQuestions;
    currentRooms = Array.isArray(rooms) ? rooms : currentRooms;
    let activeTab = initialTabOpt || 'login';
    openModalType = 'auth';
    openModalArgs = { questions: currentQuestions, noticeCode, rooms: currentRooms, activeTab, extraArgs: extraArgs || null };

    const bodyWrap = el('div');
    const globalMsg = el('div', { className: 'emi-auth-msg' });

    if (noticeCode === 'required') {
      globalMsg.className = 'emi-auth-msg warn';
      globalMsg.textContent = txt('请先登录你的冒险者账号，再进入奇幻世界。', 'Please sign in before entering a world.');
    } else if (noticeCode === 'suspended') {
      globalMsg.className = 'emi-auth-msg err';
      globalMsg.textContent = txt('该账号已被管理员暂停使用。', 'This account has been suspended by an administrator.');
    } else if (noticeCode === 'change_password') {
      globalMsg.className = 'emi-auth-msg warn';
      globalMsg.textContent = txt('请先登录并修改你的临时密码。', 'Please sign in and replace your temporary password.');
    } else if (noticeCode === 'room_closed') {
      globalMsg.className = 'emi-auth-msg warn';
      globalMsg.textContent = txt('原房间已被管理员关闭，请选择开放的房间重新进入。', 'Your previous room was closed by an administrator. Please choose an open server.');
    } else if (noticeCode === 'expired') {
      globalMsg.className = 'emi-auth-msg warn';
      globalMsg.textContent = txt('登录已超过 24 小时并自动退出，请重新登录。', 'Your 24-hour session has expired and signed you out. Please sign in again.');
    } else if (noticeCode === 'kicked') {
      globalMsg.className = 'emi-auth-msg err';
      globalMsg.textContent = txt(
        '你的账号已在另一台设备登录，当前终端已自动下线。如非本人操作，请尽快修改密码。',
        'Your account was signed in on another device, so this session was automatically signed out. If this was not you, please change your password.'
      );
    } else if (noticeCode === 'anti_addiction') {
      const qsUntil = Number((extraArgs && extraArgs.cooldownUntil) || new URLSearchParams(location.search).get('cooldownUntil') || 0);
      const cdNick = String((extraArgs && extraArgs.nick) || new URLSearchParams(location.search).get('nick') || getLastAuthNickname() || '').trim();
      if (qsUntil > Date.now()) {
        startCooldownCountdownInMsg(globalMsg, qsUntil, cdNick);
      } else if (extraArgs && extraArgs.serverBlocked) {
        globalMsg.className = 'emi-auth-msg warn';
        globalMsg.textContent = txt(
          '本次单次在线累积时长已达上限，系统已自动登出并进入 6 小时休息冷冻期。',
          'Your single-session online limit was reached. You have been signed out for a 6-hour rest cooldown.'
        );
      } else {
        clearCooldownUrlParams();
      }
    }

    const tabLogin = el('button', { type: 'button', className: 'emi-auth-tab' + (activeTab === 'login' ? ' active' : ''), text: txt('登录', 'Login') });
    const tabReg = el('button', { type: 'button', className: 'emi-auth-tab' + (activeTab === 'register' ? ' active' : ''), text: txt('邀请码注册', 'Register') });
    const tabRecover = el('button', { type: 'button', className: 'emi-auth-tab' + (activeTab === 'recover' ? ' active' : ''), text: txt('忘记密码', 'Forgot Password') });

    function setTab(name) {
      activeTab = name;
      if (openModalType === 'auth' && openModalArgs) openModalArgs.activeTab = name;
      tabLogin.classList.toggle('active', name === 'login');
      tabReg.classList.toggle('active', name === 'register');
      tabRecover.classList.toggle('active', name === 'recover');
      const titleEl = document.querySelector('#emi-auth-card .emi-auth-head h2');
      if (titleEl) titleEl.textContent = getAuthBrandTitle();
      renderTab();
      const ov = document.getElementById('emi-auth-overlay');
      if (ov) ov.scrollTop = 0;
    }

    tabLogin.addEventListener('click', () => setTab('login'));
    tabReg.addEventListener('click', () => setTab('register'));
    tabRecover.addEventListener('click', () => setTab('recover'));

    function finishLogin(account, nextRooms, sessionExpiresAt, antiAddiction) {
      if (history.replaceState && (location.search.includes('auth=') || location.search.includes('cooldownUntil=') || location.search.includes('nick=') || location.search.includes('invite='))) {
        const cleanUrl = new URL(location.href);
        cleanUrl.searchParams.delete('auth');
        cleanUrl.searchParams.delete('cooldownUntil');
        cleanUrl.searchParams.delete('nick');
        cleanUrl.searchParams.delete('invite');
        history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
      clearCooldownDisplayTimer();
      saveLastAuthNickname(account && account.nickname);
      openModalType = null;
      openModalArgs = null;
      try {
        if (global.sessionStorage) global.sessionStorage.removeItem('emi_vo_collapsed_session_v1');
      } catch (_) {}
      const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
      if (PS && typeof PS.claimTabLeadership === 'function') {
        PS.claimTabLeadership();
      }
      if (PS && typeof PS.applyAuthenticatedAccount === 'function') {
        PS.applyAuthenticatedAccount(account);
      }
      if (antiAddiction && PS && typeof PS.applyAntiAddictionSnapshot === 'function') {
        PS.applyAntiAddictionSnapshot(antiAddiction);
      }
      overlay.remove();
      mountAccountPill(account, nextRooms || rooms || [], () => showChangePasswordModal(false));
      scheduleAutoLogout(sessionExpiresAt);
      if (account.mustChangePassword) {
        showChangePasswordModal(true);
      }
    }

    function renderLogin() {
      const nickIn = el('input', { type: 'text', autocomplete: 'username', placeholder: txt('输入你的玩家昵称', 'Your nickname'), required: 'true' });
      const passIn = el('input', { type: 'password', autocomplete: 'current-password', placeholder: txt('输入密码', 'Password'), required: 'true' });
      const roomPick = buildRoomBadgeOrSelect(rooms, 'wind-valley');
      const msg = el('div', { className: 'emi-auth-msg' });
      const btn = el('button', { type: 'submit', className: 'emi-auth-btn', text: txt('登录进入世界 ✦', 'Sign In & Play ✦') });

      const form = el('form', null, [
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('玩家昵称', 'Nickname') }), nickIn]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('密码', 'Password') }), passIn]),
        roomPick.node,
        btn,
        msg
      ]);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        msg.className = 'emi-auth-msg';
        btn.disabled = true;
        try {
          const { res, data } = await apiJson('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nickname: nickIn.value.trim(),
              password: passIn.value,
              roomCode: roomPick.getRoomCode()
            })
          });
          if (!res.ok || !data.ok) {
            if (res.status === 403 && data.error === 'ANTI_ADDICTION_COOLDOWN' && data.cooldownUntil) {
              const triedNick = nickIn.value.trim();
              saveLastAuthNickname(triedNick);
              startCooldownCountdownInMsg(msg, data.cooldownUntil, triedNick);
            } else {
              msg.className = 'emi-auth-msg err';
              msg.textContent = data.message || txt('登录失败', 'Login failed');
            }
            return;
          }
          finishLogin(data.account, data.rooms, data.sessionExpiresAt, data.antiAddiction);
        } catch (err) {
          msg.className = 'emi-auth-msg err';
          msg.textContent = err.message || 'Network error';
        } finally {
          btn.disabled = false;
        }
      });
      bodyWrap.appendChild(form);
    }

    function buildQuestionSelect(defaultIdx) {
      const sel = el('select');
      (questions || []).forEach((q, idx) => {
        const opt = el('option', { value: q.id, text: isEn() ? q.en : `${q.zh}` });
        if (idx === defaultIdx) opt.selected = true;
        sel.appendChild(opt);
      });
      return sel;
    }

    function renderRegister() {
      const prefillInvite = String((extraArgs && extraArgs.prefillInvite) || '').trim().toUpperCase();
      const inviteIn = el('input', { type: 'text', placeholder: 'INV-XXXX-XXXX', style: 'text-transform:uppercase;', required: 'true' });
      if (prefillInvite) inviteIn.value = prefillInvite;
      const inviteHint = prefillInvite
        ? el('div', {
            style: 'margin-top:4px;font-size:12px;color:#6ee7b7;',
            text: txt('🎁 使用好友的个人邀请码注册，成功后自动互为好友并获赠 500 金币！', '🎁 Registering with a friend’s personal invite code auto-adds both as mutual friends & grants 500 Gold!')
          })
        : null;
      const nickIn = el('input', { type: 'text', maxlength: '16', placeholder: txt('2-16 个字符（全服唯一）', '2-16 chars (unique)'), required: 'true' });
      const passIn = el('input', { type: 'password', autocomplete: 'new-password', placeholder: txt('至少 6 位密码', 'At least 6 characters'), required: 'true' });
      const ageSel = el('select');
      [10, 11, 12, 13, 14, 15].forEach((a) => {
        const opt = el('option', {
          value: String(a),
          text: isEn() ? `${a} yrs` : `${a} 岁`
        });
        if (a === 11) opt.selected = true;
        ageSel.appendChild(opt);
      });
      const genderSel = el('select');
      const defaultGender = getPreferredGender() === 'boy' ? 'boy' : 'girl';
      [
        { value: 'girl', text: txt('👧 女孩 · 艾米 (Emi)', '👧 Girl · Emi') },
        { value: 'boy', text: txt('👦 男孩 · 弗雷德 (Fred)', '👦 Boy · Fred') }
      ].forEach((item) => {
        const opt = el('option', { value: item.value, text: item.text });
        if (item.value === defaultGender) opt.selected = true;
        genderSel.appendChild(opt);
      });
      genderSel.addEventListener('change', () => {
        const titleEl = document.querySelector('#emi-auth-card .emi-auth-head h2');
        if (titleEl) titleEl.textContent = getAuthBrandTitle(genderSel.value);
      });
      const q1Sel = buildQuestionSelect(0);
      const a1In = el('input', { type: 'text', maxlength: '80', placeholder: txt('密保问题 1 的答案', 'Answer 1'), required: 'true' });
      const q2Sel = buildQuestionSelect(1);
      const a2In = el('input', { type: 'text', maxlength: '80', placeholder: txt('密保问题 2 的答案', 'Answer 2'), required: 'true' });
      const roomPick = buildRoomBadgeOrSelect(rooms, 'wind-valley');
      const msg = el('div', { className: 'emi-auth-msg' });
      const btn = el('button', { type: 'submit', className: 'emi-auth-btn', text: txt('使用邀请码注册并进入 ✦', 'Register & Enter ✦') });

      const form = el('form', null, [
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('邀请码', 'Invitation Code') }), inviteIn, ...(inviteHint ? [inviteHint] : [])]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('玩家昵称', 'Nickname') }), nickIn]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('登录密码', 'Password') }), passIn]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('冒险者年龄', 'Player Age') }), ageSel]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('性别', 'Gender') }), genderSel]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('密保问题 1（用于找回密码）', 'Security Question 1') }), q1Sel]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('答案 1', 'Answer 1') }), a1In]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('密保问题 2（不能与问题 1 相同）', 'Security Question 2 (must differ)') }), q2Sel]),
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('答案 2', 'Answer 2') }), a2In]),
        roomPick.node,
        btn,
        msg
      ]);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        msg.className = 'emi-auth-msg';
        const nickVal = nickIn.value.trim();
        if (!/^[A-Za-z0-9]{2,16}$/.test(nickVal)) {
          msg.className = 'emi-auth-msg err';
          msg.textContent = txt(
            '昵称只能包含英文字母和数字（2-16位），不允许特殊符号或其他文字。',
            'Nickname must be 2-16 letters and numbers only (no symbols or other characters).'
          );
          return;
        }
        if (q1Sel.value === q2Sel.value) {
          msg.className = 'emi-auth-msg err';
          msg.textContent = txt('请选择两个不同的密保问题。', 'Please pick two different security questions.');
          return;
        }
        btn.disabled = true;
        try {
          const { res, data } = await apiJson('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              inviteCode: inviteIn.value.trim().toUpperCase(),
              nickname: nickIn.value.trim(),
              password: passIn.value,
              playerAge: Number(ageSel.value) || 11,
              playerGender: genderSel.value === 'boy' ? 'boy' : 'girl',
              secQ1: q1Sel.value,
              secA1: a1In.value,
              secQ2: q2Sel.value,
              secA2: a2In.value,
              roomCode: roomPick.getRoomCode()
            })
          });
          if (!res.ok || !data.ok) {
            msg.className = 'emi-auth-msg err';
            msg.textContent = data.message || txt('注册失败', 'Registration failed');
            return;
          }
          if (data.inviteBonus && data.inviteBonus.rewarded && global.sessionStorage) {
            try {
              global.sessionStorage.setItem('emi_new_invitee_bonus_v1', JSON.stringify(data.inviteBonus));
            } catch (_) {}
          }
          finishLogin(data.account, data.rooms, data.sessionExpiresAt, data.antiAddiction);
        } catch (err) {
          msg.className = 'emi-auth-msg err';
          msg.textContent = err.message || 'Network error';
        } finally {
          btn.disabled = false;
        }
      });
      bodyWrap.appendChild(form);
    }

    function renderRecover() {
      const nickIn = el('input', { type: 'text', placeholder: txt('输入你要找回的昵称', 'Enter your nickname') });
      const lookupBtn = el('button', { type: 'button', className: 'emi-auth-btn', text: txt('查询我的密保问题', 'Load My Security Questions') });
      const step2Wrap = el('div', { style: 'margin-top:12px; display:none;' });
      const msg = el('div', { className: 'emi-auth-msg' });

      lookupBtn.addEventListener('click', async () => {
        msg.className = 'emi-auth-msg';
        const nick = nickIn.value.trim();
        if (!nick) {
          msg.className = 'emi-auth-msg err';
          msg.textContent = txt('请先输入昵称。', 'Please enter your nickname.');
          return;
        }
        lookupBtn.disabled = true;
        try {
          const { res, data } = await apiJson('/api/auth/recover?nickname=' + encodeURIComponent(nick));
          if (!res.ok || !data.ok) {
            msg.className = 'emi-auth-msg err';
            msg.textContent = data.message || txt('查询失败', 'Lookup failed');
            return;
          }

          clearEl(step2Wrap);
          step2Wrap.style.display = 'block';

          const q1 = data.questions[0];
          const q2 = data.questions[1];
          const a1In = el('input', { type: 'text', placeholder: txt('输入答案 1', 'Answer 1'), required: 'true' });
          const a2In = el('input', { type: 'text', placeholder: txt('输入答案 2', 'Answer 2'), required: 'true' });
          const genBtn = el('button', { type: 'submit', className: 'emi-auth-btn', text: txt('验证并生成临时密码', 'Verify & Generate Temp Password') });
          const tempBox = el('div', { style: 'display:none;' });

          const form2 = el('form', null, [
            el('div', { className: 'emi-auth-field' }, [el('label', { text: `1) ${isEn() ? q1.en : q1.zh}` }), a1In]),
            el('div', { className: 'emi-auth-field' }, [el('label', { text: `2) ${isEn() ? q2.en : q2.zh}` }), a2In]),
            genBtn,
            tempBox
          ]);

          form2.addEventListener('submit', async (e) => {
            e.preventDefault();
            msg.className = 'emi-auth-msg';
            genBtn.disabled = true;
            try {
              const r2 = await apiJson('/api/auth/recover', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  nickname: data.nickname,
                  answer1: a1In.value,
                  answer2: a2In.value
                })
              });
              if (!r2.res.ok || !r2.data.ok) {
                msg.className = 'emi-auth-msg err';
                msg.textContent = r2.data.message || txt('验证失败', 'Verification failed');
                return;
              }
              clearEl(tempBox);
              tempBox.style.display = 'block';
              tempBox.appendChild(el('div', {
                className: 'emi-auth-sub',
                style: 'margin:10px 0 4px; color:#a7f3d0;',
                text: txt('验证成功！请记住你的临时密码并用它登录（登录后需立即设置新密码）：', 'Verified! Use this temporary password to sign in (you will set a new password right after):')
              }));
              tempBox.appendChild(el('div', { className: 'emi-temp-reveal', text: r2.data.tempPassword }));
              tempBox.appendChild(el('button', {
                type: 'button',
                className: 'emi-auth-btn-sec',
                style: 'width:100%;',
                text: txt('去登录 →', 'Go to Login →'),
                onclick: () => setTab('login')
              }));
            } catch (err2) {
              msg.className = 'emi-auth-msg err';
              msg.textContent = err2.message || 'Network error';
            } finally {
              genBtn.disabled = false;
            }
          });

          step2Wrap.appendChild(form2);
        } catch (err) {
          msg.className = 'emi-auth-msg err';
          msg.textContent = err.message || 'Network error';
        } finally {
          lookupBtn.disabled = false;
        }
      });

      bodyWrap.appendChild(el('div', null, [
        el('div', { className: 'emi-auth-field' }, [el('label', { text: txt('玩家昵称', 'Nickname') }), nickIn]),
        lookupBtn,
        step2Wrap,
        msg
      ]));
    }

    function renderTab() {
      clearEl(bodyWrap);
      if (activeTab === 'login') renderLogin();
      else if (activeTab === 'register') renderRegister();
      else renderRecover();
    }

    renderTab();

    const head = makeCardHead(getAuthBrandTitle());
    head.style.marginBottom = '14px';

    const card = el('div', { id: 'emi-auth-card' }, [
      head,
      globalMsg,
      el('div', { className: 'emi-auth-tabs' }, [tabLogin, tabReg, tabRecover]),
      bodyWrap
    ]);

    const overlay = el('div', { id: 'emi-auth-overlay' }, [card]);
    overlay.dataset.lang = getLang();
    document.body.appendChild(overlay);
  }

  function refreshLanguage(langOpt) {
    if (langOpt === 'en' || langOpt === 'zh') {
      langOverride = langOpt;
    } else {
      langOverride = null;
    }
    if (currentAccount && document.getElementById('emi-account-pill')) {
      mountAccountPill(currentAccount, currentRooms, () => showChangePasswordModal(false));
    }
    const overlay = document.getElementById('emi-auth-overlay');
    if (overlay && openModalType && overlay.dataset.lang !== getLang()) {
      if (openModalType === 'auth' && openModalArgs) {
        showAuthModal(openModalArgs.questions, openModalArgs.noticeCode, openModalArgs.rooms, openModalArgs.activeTab, openModalArgs.extraArgs);
      } else if (openModalType === 'roomSwitch' && openModalArgs) {
        showRoomSwitchModal(openModalArgs.account, openModalArgs.rooms);
      } else if (openModalType === 'changePassword' && openModalArgs) {
        showChangePasswordModal(openModalArgs.forced, openModalArgs.onDone);
      }
    }
  }

  function showCooldownNotice(cooldownUntil) {
    injectStyles();
    const pill = document.getElementById('emi-account-pill');
    if (pill) pill.remove();
    currentAccount = null;
    currentSessionExpiresAt = 0;
    if (autoLogoutTimer) {
      clearTimeout(autoLogoutTimer);
      autoLogoutTimer = null;
    }
    showAuthModal(currentQuestions, 'anti_addiction', currentRooms, 'login', { cooldownUntil });
  }

  function showKickedNotice() {
    injectStyles();
    const pill = document.getElementById('emi-account-pill');
    if (pill) pill.remove();
    currentAccount = null;
    currentSessionExpiresAt = 0;
    if (autoLogoutTimer) {
      clearTimeout(autoLogoutTimer);
      autoLogoutTimer = null;
    }
    showAuthModal(currentQuestions, 'kicked', currentRooms, 'login');
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.AuthGate = {
    refreshLanguage,
    showCooldownNotice,
    showKickedNotice
  };
  if (global.GHIBLI_RPG.I18N && typeof global.GHIBLI_RPG.I18N.subscribe === 'function') {
    global.GHIBLI_RPG.I18N.subscribe((nextLang) => refreshLanguage(nextLang));
  }
  if (global.GHIBLI_RPG.PlayerStore && typeof global.GHIBLI_RPG.PlayerStore.subscribe === 'function') {
    global.GHIBLI_RPG.PlayerStore.subscribe(() => {
      if (openModalType === 'auth') {
        const titleEl = document.querySelector('#emi-auth-card .emi-auth-head h2');
        if (titleEl) titleEl.textContent = getAuthBrandTitle();
      }
    });
  }

  if (typeof global.addEventListener === 'function') {
    const checkWakeExpiry = () => {
      if (currentAccount && currentSessionExpiresAt && Date.now() >= currentSessionExpiresAt) {
        triggerExpiredLogout();
      }
    };
    global.addEventListener('focus', checkWakeExpiry);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkWakeExpiry();
    });
  }

  async function boot() {
    try {
      const params = new URLSearchParams(location.search);
      const authNotice = params.get('auth');
      const qsUntil = Number(params.get('cooldownUntil') || 0);
      const checkNick = String(params.get('nick') || getLastAuthNickname() || '').trim();
      const meUrl = (authNotice === 'anti_addiction' && checkNick)
        ? '/api/auth/me?checkCooldownNick=' + encodeURIComponent(checkNick)
        : '/api/auth/me';
      const res = await fetch(meUrl, { credentials: 'same-origin', cache: 'no-store' });
      // Local static HTTP server (e.g., start.bat) returns 404/405 for /api/* -> keep offline local mode.
      if (res.status === 404 || res.status === 405) return;
      const data = await res.json().catch(() => null);
      if (!data || typeof data.authenticated !== 'boolean') return;

      injectStyles();
      currentQuestions = Array.isArray(data.questions) ? data.questions : [];
      currentRooms = Array.isArray(data.rooms) ? data.rooms : [];

      if (data.authenticated && data.account) {
        saveLastAuthNickname(data.account.nickname);
        clearCooldownUrlParams();
        const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
        if (PS && typeof PS.applyAuthenticatedAccount === 'function') {
          PS.applyAuthenticatedAccount(data.account);
        }
        if (data.antiAddiction && PS && typeof PS.applyAntiAddictionSnapshot === 'function') {
          PS.applyAntiAddictionSnapshot(data.antiAddiction);
        }
        mountAccountPill(data.account, currentRooms, () => showChangePasswordModal(false));
        scheduleAutoLogout(data.sessionExpiresAt);
        if (data.account.mustChangePassword) {
          showChangePasswordModal(true);
        }
        return;
      }

      if (data.expired || data.replaced || data.antiAddictionCooldown) {
        const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
        if (PS && typeof PS.clearLocalSessionForLogout === 'function') {
          PS.clearLocalSessionForLogout();
        }
      }

      let resolvedNotice = data.suspended
        ? 'suspended'
        : (data.antiAddictionCooldown
          ? 'anti_addiction'
          : (data.replaced ? 'kicked' : (data.expired ? 'expired' : authNotice)));
      let extraArgs = null;

      if (data.antiAddictionCooldown) {
        extraArgs = { cooldownUntil: data.cooldownUntil, serverBlocked: true, nick: checkNick };
      } else if (resolvedNotice === 'anti_addiction') {
        if (data.cooldownChecked) {
          if (data.cooldownActive && Number(data.cooldownUntil) > Date.now()) {
            extraArgs = { cooldownUntil: data.cooldownUntil, serverBlocked: true, nick: checkNick };
          } else {
            clearCooldownUrlParams();
            resolvedNotice = null;
          }
        } else if (qsUntil > Date.now()) {
          extraArgs = { cooldownUntil: qsUntil, nick: checkNick };
        } else {
          clearCooldownUrlParams();
          resolvedNotice = null;
        }
      }

      const urlInvite = String(params.get('invite') || '').trim().toUpperCase().slice(0, 32);
      const startTab = urlInvite ? 'register' : 'login';
      if (urlInvite) {
        extraArgs = Object.assign({}, extraArgs || {}, { prefillInvite: urlInvite });
      }
      showAuthModal(currentQuestions, resolvedNotice, currentRooms, startTab, extraArgs);
    } catch (_) {
      // Network unreachable -> allow offline local fallback
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
