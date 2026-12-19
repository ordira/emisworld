(function (global) {
  'use strict';

  const doc = global.document;
  if (!doc) return;
  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  if (global.GHIBLI_RPG.ChatUI) return;

  const MAX_GROUP_MEMBERS = 20;
  const CHAT_RETENTION_DAYS = 90;
  const CHAT_RETENTION_MS = CHAT_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const CHAT_RECALL_WINDOW_MS = 5 * 60 * 1000;
  const REACTION_EMOJIS = ['👍', '❤️', '😂', '🎉', '🔥', '💯'];
  const THREAD_POLL_MS = 2500;
  const SUMMARY_POLL_MS = 10000;
  const OFFLINE_CHAT_PREFIX = 'emi_offline_chat_v1_';
  const LAUNCHER_POS_KEY = 'emi_chat_launcher_pos_v1';
  const DRAWER_POS_KEY = 'emi_chat_drawer_pos_v1';
  const DRAG_MARGIN_PX = 8;
  const DRAG_THRESHOLD_PX = 6;

  const getStore = () => global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
  const getFilter = () => global.GHIBLI_RPG && global.GHIBLI_RPG.ChatFilter;
  const getI18N = () => global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
  const isEnLang = () => {
    const i = getI18N();
    return Boolean(i && typeof i.getLang === 'function' && i.getLang() === 'en');
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function isAdminPage() {
    const pn = String((global.location && global.location.pathname) || '');
    return /^\/admin(\.html)?\/?$/i.test(pn);
  }

  function isIndexPage() {
    const pn = String((global.location && global.location.pathname) || '');
    return pn === '/' || /^\/index(\.html)?\/?$/i.test(pn);
  }

  if (isAdminPage()) return;

  let chatCloudUnavailable = false;
  let chatAuthBlocked = false;
  function isOnlineChatMode() {
    const Store = getStore();
    if (!Store) return false;
    if (typeof location !== 'undefined' && location.protocol === 'file:') return false;
    if (chatCloudUnavailable || chatAuthBlocked) return false;
    const st = Store.getCloudStatus ? Store.getCloudStatus() : 'offline-local';
    if (st === 'kicked' || st === 'expired' || st === 'tab-superseded') return false;
    if (Store.isTabSuperseded && Store.isTabSuperseded()) return false;
    if (Store.isCloudFriendsActive && !Store.isCloudFriendsActive()) return false;
    return typeof fetch === 'function';
  }

  function canShowOnCurrentPage() {
    if (isAdminPage()) return false;
    const Store = getStore();
    if (!Store) return false;
    const isFile = typeof location !== 'undefined' && location.protocol === 'file:';
    if (!isFile && chatAuthBlocked) return false;
    if (isIndexPage()) {
      const st = Store.getCloudStatus ? Store.getCloudStatus() : 'offline-local';
      return isFile || st === 'synced';
    }
    return true;
  }

  // ---------------- Offline Demo Persistence & Sim Replies ----------------

  function getOfflineStorageKey() {
    const Store = getStore();
    const st = Store && Store.getState ? Store.getState() : null;
    const pid = (st && st.playerId) || 'local';
    return OFFLINE_CHAT_PREFIX + pid;
  }

  function pruneOfflineDb(db, nowMs = Date.now()) {
    if (!db || typeof db !== 'object') return false;
    const cutoff = nowMs - CHAT_RETENTION_MS;
    let pruned = false;
    if (db.dms && typeof db.dms === 'object') {
      for (const [k, list] of Object.entries(db.dms)) {
        if (!Array.isArray(list)) continue;
        const kept = list.filter((m) => m && Number(m.createdAt || 0) >= cutoff);
        if (kept.length !== list.length) {
          db.dms[k] = kept;
          pruned = true;
        }
      }
    }
    if (Array.isArray(db.groups)) {
      for (const g of db.groups) {
        if (!g || !Array.isArray(g.messages)) continue;
        const kept = g.messages.filter((m) => m && Number(m.createdAt || 0) >= cutoff);
        if (kept.length !== g.messages.length) {
          g.messages = kept;
          pruned = true;
        }
      }
    }
    return pruned;
  }

  function loadOfflineDb() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(getOfflineStorageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const db = {
            nextId: Math.max(100, Number(parsed.nextId) || 100),
            dms: (parsed.dms && typeof parsed.dms === 'object') ? parsed.dms : {},
            groups: Array.isArray(parsed.groups) ? parsed.groups : [],
            reads: (parsed.reads && typeof parsed.reads === 'object') ? parsed.reads : {}
          };
          if (pruneOfflineDb(db)) saveOfflineDb(db);
          return db;
        }
      }
    } catch (_) {}
    return { nextId: 100, dms: {}, groups: [], reads: {} };
  }

  function saveOfflineDb(db) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(getOfflineStorageKey(), JSON.stringify(db));
      }
    } catch (_) {}
  }

  function ensureSimGreetingInOfflineDm(db, friend) {
    if (!friend || !friend.publicHandle) return;
    const list = db.dms[friend.publicHandle];
    if (Array.isArray(list) && list.length > 0) return;
    const en = isEnLang();
    const bd = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
    const sim = bd && Array.isArray(bd.SIM_FRIENDS) ? bd.SIM_FRIENDS.find((s) => s.publicHandle === friend.publicHandle) : null;
    const text = sim
      ? (en ? (sim.greetingNoteEn || 'Hi! Glad we are mutual friends!') : (sim.greetingNote || '嗨！很高兴和你互为好友呀，随时找我聊天哦~'))
      : (en ? 'Hi! Ready to explore together!' : '嗨！我们互为好友啦，一起冒险吧~');
    const id = db.nextId++;
    db.dms[friend.publicHandle] = [{
      id,
      channelType: 'dm',
      senderHandle: friend.publicHandle,
      senderNickname: friend.nickname,
      senderLevel: friend.level || 1,
      content: text,
      kind: 'text',
      createdAt: Date.now() - 30000,
      isSelf: false
    }];
  }

  function buildOfflineReplyText(senderNickname, userContent, en) {
    const lower = String(userContent || '').toLowerCase();
    if (/boss|battle|fight|打怪|组队|战斗/.test(lower)) {
      return en
        ? `Count me in! Let’s meet at the portal and defeat the Boss together! ⚔️`
        : `算我一个！我们在传送门附近集合，一起去打 Boss 吧！⚔️`;
    }
    if (/cottage|house|visit|like|小屋|串门|点赞|参观/.test(lower)) {
      return en
        ? `Aww thank you! Come visit my cottage anytime — I left snacks by the table! 🏠`
        : `谢谢你呀！欢迎随时来我小屋串门点赞，桌上留了小点心哦~ 🏠`;
    }
    if (/garden|herb|crystal|fish|pond|后花园|晶石|草药|钓鱼|鱼塘/.test(lower)) {
      return en
        ? `Ooh good idea! My garden herbs are growing nicely, let’s check the pond too! 🌿🎣`
        : `好主意呀！我的后花园草药长得正好，一会儿再去桥边钓几条鱼！🌿🎣`;
    }
    if (/bazaar|market|shop|集市|商店|装备/.test(lower)) {
      return en
        ? `I spotted some awesome discounted gear at the Candy-Choco Bazaar today! 🏮`
        : `今天糖巧集市有好多折扣装备呢，快去逛逛看有没有合适的！🏮`;
    }
    if (/thank|thx|谢谢|感谢/.test(lower)) {
      return en
        ? `You’re super welcome! Friends always help each other out! 💖`
        : `不客气呀！好朋友之间本来就应该互相帮忙嘛~ 💖`;
    }
    if (/bye|sleep|rest|拜拜|再见|休息/.test(lower)) {
      return en
        ? `See you next time, take a good rest! 🌙✨`
        : `拜拜啦，注意休息，下次上线再一起玩！🌙✨`;
    }
    const pool = en
      ? [
        `Haha nice! ${senderNickname} is cheering for your adventure today! ✨`,
        `Sounds fun! Let me know whenever you want to team up or visit cottages! 😊`,
        `Totally agree! Have you checked out the Candy & Chocolate Worlds yet? 🍓🍫`
      ]
      : [
        `哈哈收到啦！祝你今天冒险一路顺利呀！✨`,
        `听起来超棒的！随时喊我组队或者互访小屋哦~ 😊`,
        `好呀好呀，你去糖果粘土世界和巧克力王国逛过吗？🍓🍫`
      ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getOfflineSummary() {
    const Store = getStore();
    const st = Store && Store.getState ? Store.getState() : {};
    const friends = Store && Store.getFriendsList ? Store.getFriendsList() : [];
    const friendMap = new Map(friends.map((f) => [f.publicHandle, f]));
    const pendingRequestCount = Store && Store.getPendingFriendRequestCount ? Store.getPendingFriendRequestCount() : 0;
    const db = loadOfflineDb();

    let changed = false;
    const dms = [];
    let totalUnread = 0;

    const onlineOfflineHandles = new Set(friends.slice(0, 2).map((f) => f.publicHandle));
    for (const f of friends) {
      if (!db.dms[f.publicHandle]) {
        ensureSimGreetingInOfflineDm(db, f);
        changed = true;
      }
      const msgs = db.dms[f.publicHandle] || [];
      const readKey = 'dm:' + f.publicHandle;
      const lastRead = Number(db.reads[readKey]) || 0;
      const unreadCount = msgs.filter((m) => m.id > lastRead && !m.isSelf && m.kind !== 'system').length;
      totalUnread += unreadCount;
      dms.push({
        publicHandle: f.publicHandle,
        nickname: f.nickname,
        level: f.level || 1,
        isOnline: onlineOfflineHandles.has(f.publicHandle),
        lastMessage: msgs.length ? msgs[msgs.length - 1] : null,
        unreadCount
      });
    }
    dms.sort((a, b) => ((b.lastMessage && b.lastMessage.createdAt) || 0) - ((a.lastMessage && a.lastMessage.createdAt) || 0));

    const selfHandle = st.publicHandle || 'me_local';
    const groups = db.groups.map((g) => {
      const readKey = 'grp:' + g.groupId;
      const lastRead = Number(db.reads[readKey]) || 0;
      const msgs = g.messages || [];
      const unreadCount = msgs.filter((m) => m.id > lastRead && !m.isSelf && m.kind !== 'system' && !m.recalled).length;
      totalUnread += unreadCount;
      const unreadMentionCount = msgs.filter((m) => (
        m.id > lastRead && !m.isSelf && m.kind !== 'system' && !m.recalled
        && Array.isArray(m.mentions) && m.mentions.some((x) => x && x.handle === selfHandle)
      )).length;
      const refreshedMembers = (g.members || []).map((m) => {
        if (m.publicHandle === selfHandle) {
          return { publicHandle: selfHandle, nickname: st.nickname || 'Me', level: st.level || 1, role: m.role, isOnline: true };
        }
        const f = friendMap.get(m.publicHandle);
        return {
          publicHandle: m.publicHandle,
          nickname: f ? f.nickname : m.nickname,
          level: f ? f.level : (m.level || 1),
          role: m.role,
          isOnline: onlineOfflineHandles.has(m.publicHandle)
        };
      });
      const pendingInvites = Array.isArray(g.pendingInvites) ? g.pendingInvites : [];
      const isOwner = g.ownerHandle === selfHandle;
      return {
        groupId: g.groupId,
        name: g.name,
        ownerHandle: g.ownerHandle,
        isOwner,
        memberCount: refreshedMembers.length,
        maxMembers: MAX_GROUP_MEMBERS,
        members: refreshedMembers,
        pendingInvites: isOwner ? pendingInvites : pendingInvites.filter((r) => r.inviterHandle === selfHandle),
        pendingInviteCount: isOwner ? pendingInvites.length : 0,
        lastMessage: msgs.length ? msgs[msgs.length - 1] : null,
        unreadCount,
        unreadMentionCount,
        updatedAt: g.updatedAt || g.createdAt || 0
      };
    });
    groups.sort((a, b) => ((b.lastMessage && b.lastMessage.createdAt) || b.updatedAt) - ((a.lastMessage && a.lastMessage.createdAt) || a.updatedAt));
    const pendingGroupInviteCount = groups.reduce((s, g) => s + (Number(g.pendingInviteCount) || 0), 0);
    const totalUnreadMentions = groups.reduce((s, g) => s + (Number(g.unreadMentionCount) || 0), 0);

    if (changed) saveOfflineDb(db);
    return {
      ok: true,
      selfHandle,
      pendingRequestCount,
      pendingGroupInviteCount,
      totalUnread,
      totalUnreadMentions,
      dms,
      groups
    };
  }

  // ---------------- State & Networking ----------------

  const ui = {
    open: false,
    railTab: 'dm', // 'dm' | 'group'
    subView: 'empty', // 'empty' | 'thread' | 'create_group' | 'manage_group' | 'invite_group'
    activeChannel: null, // { type: 'dm', targetHandle } | { type: 'group', groupId }
    summary: { selfHandle: '', pendingRequestCount: 0, pendingGroupInviteCount: 0, totalUnread: 0, totalUnreadMentions: 0, dms: [], groups: [] },
    messages: [],
    activeGroup: null,
    showEmoji: false,
    showQuick: false,
    showMentionPicker: false,
    mentionQuery: '',
    replyTo: null, // { id, senderNickname, excerpt }
    pendingMentionHandles: new Set(),
    openReactMsgId: 0,
    lastFeedDigest: '',
    selectedCreateHandles: new Set(),
    selectedInviteHandles: new Set(),
    toastMsg: '',
    toastTimer: null,
    pollTimer: null,
    mounted: false,
    launcherEl: null,
    drawerEl: null,
    lastSendAt: 0,
    threadLoadSeq: 0,
    threadLoading: false,
    threadError: false,
    threadInflightKey: '',
    threadAbortCtrl: null,
    summaryInflight: false,
    summaryLoadedOnce: false,
    summaryError: false,
    channelCache: new Map(),
    lastCacheOwnerKey: ''
  };

  function getCacheOwnerKey() {
    const Store = getStore();
    const st = Store && Store.getState ? Store.getState() : {};
    return `${st.playerId || 'local'}:${st.roomCode || 'wind-valley'}`;
  }

  function ensureCacheOwner() {
    const ownerKey = getCacheOwnerKey();
    if (ownerKey !== ui.lastCacheOwnerKey) {
      ui.lastCacheOwnerKey = ownerKey;
      ui.channelCache.clear();
      ui.summaryLoadedOnce = false;
      ui.summaryError = false;
      ui.threadLoading = false;
      ui.threadError = false;
      ui.messages = [];
      ui.lastFeedDigest = '';
      if (ui.threadAbortCtrl) {
        try { ui.threadAbortCtrl.abort(); } catch (_) {}
        ui.threadAbortCtrl = null;
      }
      ui.threadInflightKey = '';
    }
  }

  function getChannelSnap(ch) {
    if (!ch) return '';
    return ch.type === 'dm' ? ('dm:' + ch.targetHandle) : ('grp:' + ch.groupId);
  }

  function saveChannelCache(ch, messages, group) {
    if (!ch || !isOnlineChatMode()) return;
    ensureCacheOwner();
    const key = getChannelSnap(ch);
    if (!key) return;
    ui.channelCache.set(key, {
      messages: Array.isArray(messages) ? messages.slice(-60) : [],
      group: group || null,
      fetchedAt: Date.now()
    });
  }

  function getChannelCache(ch) {
    if (!ch || !isOnlineChatMode()) return null;
    ensureCacheOwner();
    const key = getChannelSnap(ch);
    return key ? (ui.channelCache.get(key) || null) : null;
  }

  function deleteChannelCache(ch) {
    if (!ch) return;
    const key = getChannelSnap(ch);
    if (key) ui.channelCache.delete(key);
  }

  function showToast(msg) {
    ui.toastMsg = String(msg || '');
    const el = ui.drawerEl && ui.drawerEl.querySelector('[data-ec="toast"]');
    if (el) {
      el.textContent = ui.toastMsg;
      el.classList.toggle('is-show', Boolean(ui.toastMsg));
    }
    clearTimeout(ui.toastTimer);
    if (ui.toastMsg) {
      ui.toastTimer = setTimeout(() => {
        ui.toastMsg = '';
        const t = ui.drawerEl && ui.drawerEl.querySelector('[data-ec="toast"]');
        if (t) t.classList.remove('is-show');
      }, 2800);
    }
  }

  function mapChatError(code) {
    const en = isEnLang();
    switch (code) {
      case 'SECRET_CODE_BLOCKED':
        return en ? '🛡️ Blocked: Never share your Secret Friend Code in chat!' : '🛡️ 安全拦截：严禁在聊天或群名中发送加好友密令！';
      case 'SEVERE_CONTENT_BLOCKED':
        return en ? '🛡️ Blocked: Message contains prohibited or unsafe words.' : '🛡️ 文明拦截：消息包含违规或不安全词汇，无法发送。';
      case 'MUTUAL_FRIENDS_ONLY':
        return en ? 'Only mutual friends can chat directly.' : '仅限互为好友后才可发起私聊哦。';
      case 'FRIENDS_ONLY_INVITE':
        return en ? 'You can only invite your own mutual friends to a group.' : '群聊仅允许邀请你自己互为好友的小伙伴！';
      case 'GROUP_FULL':
        return en ? `Group limit reached (${MAX_GROUP_MEMBERS} members max).` : `群聊人数已达上限（最多 ${MAX_GROUP_MEMBERS} 人）！`;
      case 'GROUP_NAME_TOO_SHORT':
        return en ? 'Group name must be at least 2 characters.' : '群聊名称至少需要 2 个字哦。';
      case 'RATE_LIMITED':
        return en ? 'Slow down a little bit~' : '发送太快啦，休息一秒再发~';
      case 'OWNER_ONLY':
        return en ? 'Only the group owner can do that.' : '仅群主可执行此操作。';
      case 'OWNER_MUST_TRANSFER':
        return en ? 'Transfer group ownership to another member before leaving, or dissolve the group.' : '群主不可直接退群，请先将群主移交给其他成员（或直接解散群聊）。';
      case 'INVALID_TRANSFER_TARGET':
        return en ? 'Please choose another current group member to transfer ownership to.' : '请选择群内其他成员作为新群主。';
      case 'INVALID_REPLY_TARGET':
        return en ? 'That message cannot be quoted (it may have been recalled).' : '该消息无法引用（可能已被撤回）。';
      case 'INVALID_REACTION':
      case 'CANNOT_REACT_MESSAGE':
        return en ? 'This reaction cannot be applied to that message.' : '无法对该消息添加此表情回应。';
      case 'CANNOT_RECALL_OTHERS':
        return en ? 'You can only recall your own messages.' : '仅可撤回自己发送的消息。';
      case 'RECALL_WINDOW_EXPIRED':
        return en ? 'Messages can only be recalled within 5 minutes.' : '仅支持撤回 5 分钟内发送的消息。';
      case 'MESSAGE_NOT_FOUND':
        return en ? 'Message not found or already expired.' : '消息不存在或已过期。';
      default:
        return en ? 'Action failed, please try again.' : '操作失败，请稍后重试。';
    }
  }

  async function chatFetchJson(url, opts = {}) {
    const timeoutMs = Number(opts && opts.timeoutMs) > 0 ? Number(opts.timeoutMs) : 10000;
    const extSignal = opts && opts.signal;
    const fetchOpts = Object.assign({ credentials: 'same-origin' }, opts);
    delete fetchOpts.timeoutMs;
    delete fetchOpts.signal;

    let ctrl = null;
    let timer = null;
    let timedOut = false;
    let onExtAbort = null;

    if (typeof AbortController === 'function') {
      ctrl = new AbortController();
      fetchOpts.signal = ctrl.signal;
      if (extSignal) {
        if (extSignal.aborted) {
          return { ok: false, offline: false, aborted: true, networkError: false, status: 0, data: null };
        }
        onExtAbort = () => {
          try { ctrl.abort(); } catch (_) {}
        };
        extSignal.addEventListener('abort', onExtAbort, { once: true });
      }
      timer = setTimeout(() => {
        timedOut = true;
        try { ctrl.abort(); } catch (_) {}
      }, timeoutMs);
    }

    try {
      const res = await fetch(url, fetchOpts);
      const data = await res.json().catch(() => null);
      if (res.status === 405 || (res.status === 404 && (!data || typeof data.error !== 'string'))) {
        chatCloudUnavailable = true;
        return { ok: false, offline: true, aborted: false, networkError: false, status: res.status, data: null };
      }
      if (res.status === 401 || res.status === 403) {
        if (data && data.error === 'SESSION_REPLACED') {
          getStore()?.handleSessionReplacedRedirect?.('kicked');
        }
        return { ok: false, offline: false, aborted: false, networkError: false, status: res.status, data };
      }
      return { ok: res.ok, offline: false, aborted: false, networkError: false, status: res.status, data };
    } catch (_) {
      const aborted = Boolean((extSignal && extSignal.aborted) || (ctrl && ctrl.signal.aborted && !timedOut));
      return { ok: false, offline: false, aborted, networkError: !aborted, status: 0, data: null };
    } finally {
      if (timer) clearTimeout(timer);
      if (extSignal && onExtAbort) {
        try { extSignal.removeEventListener('abort', onExtAbort); } catch (_) {}
      }
    }
  }

  async function refreshSummary() {
    ensureCacheOwner();
    if (!canShowOnCurrentPage()) {
      updateLauncherVisibility();
      return;
    }
    if (!isOnlineChatMode()) {
      ui.summary = getOfflineSummary();
      ui.summaryLoadedOnce = true;
      ui.summaryError = false;
      renderLauncher();
      if (ui.open) renderRailAndHeader();
      return;
    }
    if (ui.summaryInflight) return;
    ui.summaryInflight = true;
    try {
      const r = await chatFetchJson('/api/chat?mode=summary', { method: 'GET', timeoutMs: 10000 });
      if (r.offline) {
        ui.summary = getOfflineSummary();
        ui.summaryLoadedOnce = true;
        ui.summaryError = false;
        renderLauncher();
        if (ui.open) renderRailAndHeader();
        return;
      }
      if (r.ok && r.data && r.data.ok) {
        ui.summaryLoadedOnce = true;
        ui.summaryError = false;
        ui.summary = {
          selfHandle: r.data.selfHandle || '',
          pendingRequestCount: Number(r.data.pendingRequestCount) || 0,
          pendingGroupInviteCount: Number(r.data.pendingGroupInviteCount) || 0,
          totalUnread: Number(r.data.totalUnread) || 0,
          totalUnreadMentions: Number(r.data.totalUnreadMentions) || 0,
          dms: Array.isArray(r.data.dms) ? r.data.dms : [],
          groups: Array.isArray(r.data.groups) ? r.data.groups : []
        };
        if (ui.activeChannel && ui.activeChannel.type === 'group') {
          const refreshedGrp = ui.summary.groups.find((g) => g.groupId === ui.activeChannel.groupId);
          if (refreshedGrp) ui.activeGroup = refreshedGrp;
        }
        renderLauncher();
        if (ui.open) {
          renderRailAndHeader();
          syncOnlineDotsInPane();
        }
      } else if (r.status === 401) {
        chatAuthBlocked = true;
        updateLauncherVisibility();
        stopPolling();
      } else if (!r.aborted) {
        ui.summaryError = true;
        if (!ui.summaryLoadedOnce && ui.open) {
          renderRailAndHeader();
        }
      }
    } finally {
      ui.summaryInflight = false;
    }
  }

  function computeMessagesDigest(list) {
    if (!Array.isArray(list) || !list.length) return 'empty';
    return list.map((m) => {
      const rx = Array.isArray(m.reactions)
        ? m.reactions.map((r) => `${r.emoji}:${r.count}:${r.reactedByMe ? 1 : 0}`).join(',')
        : '';
      const rq = m.replyTo ? `${m.replyTo.id}:${m.replyTo.excerpt || ''}` : '';
      return `${m.id}|${m.recalled ? 1 : 0}|${rq}|${rx}`;
    }).join(';');
  }

  function clearComposeAssist(resetDom = false) {
    ui.replyTo = null;
    ui.pendingMentionHandles.clear();
    ui.showMentionPicker = false;
    ui.mentionQuery = '';
    ui.openReactMsgId = 0;
    if (resetDom && ui.drawerEl) {
      renderComposeAssistSlots();
    }
  }

  async function loadThreadMessages(incremental = false) {
    ensureCacheOwner();
    if (!ui.activeChannel) return;
    const ch = ui.activeChannel;
    const chSnap = getChannelSnap(ch);

    if (isOnlineChatMode()) {
      if (incremental && ui.threadInflightKey === chSnap) {
        return;
      }
      if (!incremental && ui.threadAbortCtrl) {
        try { ui.threadAbortCtrl.abort(); } catch (_) {}
        ui.threadAbortCtrl = null;
      }
    }

    const seq = ++ui.threadLoadSeq;
    const isStale = () => {
      if (seq !== ui.threadLoadSeq || !ui.activeChannel) return true;
      return getChannelSnap(ui.activeChannel) !== chSnap;
    };
    if (!isOnlineChatMode()) {
      ui.threadLoading = false;
      ui.threadError = false;
      const Store = getStore();
      const friends = Store && Store.getFriendsList ? Store.getFriendsList() : [];
      const db = loadOfflineDb();
      const prevMaxId = ui.messages.length ? ui.messages[ui.messages.length - 1].id : 0;
      if (ch.type === 'dm') {
        if (!friends.some((f) => f.publicHandle === ch.targetHandle)) {
          ui.messages = [];
          ui.subView = 'empty';
          ui.activeChannel = null;
          renderDrawerBody();
          return;
        }
        const list = db.dms[ch.targetHandle] || [];
        ui.messages = list.slice(-60);
        if (ui.messages.length > 0) {
          db.reads['dm:' + ch.targetHandle] = ui.messages[ui.messages.length - 1].id;
          saveOfflineDb(db);
        }
      } else if (ch.type === 'group') {
        const g = db.groups.find((x) => x.groupId === ch.groupId);
        if (!g) {
          ui.messages = [];
          ui.subView = 'empty';
          ui.activeChannel = null;
          renderDrawerBody();
          return;
        }
        ui.messages = (g.messages || []).slice(-60);
        if (ui.messages.length > 0) {
          db.reads['grp:' + g.groupId] = ui.messages[ui.messages.length - 1].id;
          saveOfflineDb(db);
        }
      }
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      const nextMaxId = ui.messages.length ? ui.messages[ui.messages.length - 1].id : 0;
      ui.summary = getOfflineSummary();
      if (ch.type === 'group') {
        ui.activeGroup = ui.summary.groups.find((x) => x.groupId === ch.groupId) || null;
      }
      renderLauncher();
      renderRailAndHeader();
      renderMessagesList(!incremental || nextMaxId > prevMaxId, !incremental);
      return;
    }

    ui.threadInflightKey = chSnap;
    ui.threadError = false;
    if (!incremental && ui.messages.length === 0) {
      ui.threadLoading = true;
      renderMessagesList(false, false);
    }

    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    ui.threadAbortCtrl = ctrl;

    const qs = ch.type === 'dm'
      ? `mode=messages&channelType=dm&targetHandle=${encodeURIComponent(ch.targetHandle)}&afterId=0`
      : `mode=messages&channelType=group&groupId=${encodeURIComponent(ch.groupId)}&afterId=0`;

    let r;
    try {
      r = await chatFetchJson('/api/chat?' + qs, {
        method: 'GET',
        signal: ctrl ? ctrl.signal : undefined,
        timeoutMs: 10000
      });
    } finally {
      if (ui.threadAbortCtrl === ctrl) ui.threadAbortCtrl = null;
      if (ui.threadInflightKey === chSnap) ui.threadInflightKey = '';
    }

    if (isStale() || r.aborted) return;
    if (r.offline) {
      return loadThreadMessages(false);
    }
    if (!r.ok || !r.data || !r.data.ok) {
      ui.threadLoading = false;
      if (r.data && (r.data.error === 'MUTUAL_FRIENDS_ONLY' || r.data.error === 'NOT_GROUP_MEMBER' || r.data.error === 'GROUP_NOT_FOUND')) {
        deleteChannelCache(ch);
        showToast(mapChatError(r.data.error));
        ui.subView = 'empty';
        ui.activeChannel = null;
        await refreshSummary();
        renderDrawerBody();
        return;
      }
      if (ui.messages.length === 0) {
        ui.threadError = true;
        renderMessagesList(false, false);
      }
      return;
    }

    ui.threadLoading = false;
    ui.threadError = false;
    const incoming = Array.isArray(r.data.messages) ? r.data.messages : [];
    if (r.data.group) ui.activeGroup = r.data.group;
    const prevMaxId = ui.messages.length ? ui.messages[ui.messages.length - 1].id : 0;
    const nextMaxId = incoming.length ? incoming[incoming.length - 1].id : 0;
    const digest = computeMessagesDigest(incoming);
    saveChannelCache(ch, incoming, r.data.group || ui.activeGroup);
    if (incremental && digest === ui.lastFeedDigest) {
      return;
    }
    ui.messages = incoming;
    ui.lastFeedDigest = digest;
    renderMessagesList(!incremental || nextMaxId > prevMaxId, !incremental);
    refreshSummary();
  }

  function resolveMentionsForOffline(text, members, selfHandle, reqHandles) {
    if (!Array.isArray(members)) return [];
    const reqSet = new Set(reqHandles || []);
    const textLower = String(text || '').toLowerCase();
    const out = [];
    for (const m of members) {
      if (!m || !m.publicHandle || m.publicHandle === selfHandle) continue;
      const nickLower = String(m.nickname || '').trim().toLowerCase();
      if (reqSet.has(m.publicHandle) || (nickLower && textLower.includes('@' + nickLower))) {
        out.push({ handle: m.publicHandle, nickname: m.nickname || '' });
        if (out.length >= 10) break;
      }
    }
    return out;
  }

  async function sendMessage(rawText, kind = 'text') {
    if (!ui.activeChannel) return false;
    const now = Date.now();
    if (now - ui.lastSendAt < 750) {
      showToast(mapChatError('RATE_LIMITED'));
      return false;
    }
    const Store = getStore();
    const Filter = getFilter();
    const st = Store && Store.getState ? Store.getState() : {};
    const checked = Filter
      ? Filter.filterChatText(rawText, { maxLen: 160, ownUniqueId: st.uniqueId || '' })
      : { ok: Boolean(String(rawText || '').trim()), text: String(rawText || '').trim().slice(0, 160), filtered: false };

    if (!checked.ok) {
      if (checked.code !== 'EMPTY_TEXT') showToast(mapChatError(checked.code));
      return false;
    }

    ui.lastSendAt = now;
    const ch = ui.activeChannel;
    const replyDraft = ui.replyTo ? Object.assign({}, ui.replyTo) : null;
    const mentionHandles = Array.from(ui.pendingMentionHandles);

    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      const friends = Store && Store.getFriendsList ? Store.getFriendsList() : [];
      const selfHandle = st.publicHandle || 'me_local';
      const g = ch.type === 'group' ? db.groups.find((x) => x.groupId === ch.groupId) : null;
      const mentions = ch.type === 'group' && g
        ? resolveMentionsForOffline(checked.text, g.members, selfHandle, mentionHandles)
        : [];
      const selfMsg = {
        id: db.nextId++,
        channelType: ch.type,
        senderHandle: selfHandle,
        senderNickname: st.nickname || (isEnLang() ? 'Me' : '风谷旅人'),
        senderLevel: st.level || 1,
        content: checked.text,
        kind,
        createdAt: Date.now(),
        isSelf: true,
        recalled: false,
        recalledAt: 0,
        replyTo: replyDraft ? {
          id: Number(replyDraft.id) || 0,
          senderNickname: String(replyDraft.senderNickname || ''),
          excerpt: String(replyDraft.excerpt || '').slice(0, 64)
        } : null,
        mentions,
        reactions: []
      };

      let replyFriend = null;
      if (ch.type === 'dm') {
        const fr = friends.find((f) => f.publicHandle === ch.targetHandle);
        if (!fr) {
          showToast(mapChatError('MUTUAL_FRIENDS_ONLY'));
          return false;
        }
        db.dms[ch.targetHandle] = db.dms[ch.targetHandle] || [];
        db.dms[ch.targetHandle].push(selfMsg);
        db.reads['dm:' + ch.targetHandle] = selfMsg.id;
        replyFriend = fr;
      } else {
        if (!g) return false;
        g.messages = g.messages || [];
        g.messages.push(selfMsg);
        g.updatedAt = Date.now();
        db.reads['grp:' + g.groupId] = selfMsg.id;
        const peers = (g.members || []).filter((m) => m.publicHandle !== selfHandle);
        if (peers.length > 0) {
          const picked = peers[Math.floor(Math.random() * peers.length)];
          replyFriend = friends.find((f) => f.publicHandle === picked.publicHandle) || picked;
        }
      }

      saveOfflineDb(db);
      clearComposeAssist(true);
      if (checked.filtered) {
        showToast(isEnLang() ? '🛡️ Some words were masked to keep chat friendly.' : '🛡️ 部分词汇已自动和谐为 ***');
      }
      await loadThreadMessages(false);

      if (replyFriend) {
        const targetHandleSnap = ch.type === 'dm' ? ch.targetHandle : '';
        const groupIdSnap = ch.type === 'group' ? ch.groupId : '';
        const sentIdSnap = selfMsg.id;
        const sentTextSnap = selfMsg.content;
        setTimeout(() => {
          try {
            const db2 = loadOfflineDb();
            const en = isEnLang();
            const replyText = buildOfflineReplyText(replyFriend.nickname, checked.text, en);
            const rMsg = {
              id: db2.nextId++,
              channelType: ch.type,
              senderHandle: replyFriend.publicHandle,
              senderNickname: replyFriend.nickname,
              senderLevel: replyFriend.level || 1,
              content: replyText,
              kind: 'text',
              createdAt: Date.now(),
              isSelf: false,
              recalled: false,
              recalledAt: 0,
              replyTo: Math.random() < 0.35
                ? { id: sentIdSnap, senderNickname: selfMsg.senderNickname, excerpt: sentTextSnap.slice(0, 64) }
                : null,
              mentions: [],
              reactions: []
            };
            if (targetHandleSnap) {
              db2.dms[targetHandleSnap] = db2.dms[targetHandleSnap] || [];
              db2.dms[targetHandleSnap].push(rMsg);
              if (ui.open && ui.activeChannel && ui.activeChannel.type === 'dm' && ui.activeChannel.targetHandle === targetHandleSnap) {
                db2.reads['dm:' + targetHandleSnap] = rMsg.id;
              }
            } else if (groupIdSnap) {
              const g2 = db2.groups.find((x) => x.groupId === groupIdSnap);
              if (g2) {
                g2.messages = g2.messages || [];
                g2.messages.push(rMsg);
                g2.updatedAt = Date.now();
                if (ui.open && ui.activeChannel && ui.activeChannel.type === 'group' && ui.activeChannel.groupId === groupIdSnap) {
                  db2.reads['grp:' + groupIdSnap] = rMsg.id;
                }
              }
            }
            saveOfflineDb(db2);
            if (ui.open && ui.subView === 'thread') {
              loadThreadMessages(false);
            } else {
              refreshSummary();
            }
          } catch (_) {}
        }, 900);
      }
      return true;
    }

    const payload = ch.type === 'dm'
      ? {
          action: 'send',
          channelType: 'dm',
          targetHandle: ch.targetHandle,
          content: checked.text,
          kind,
          ...(replyDraft ? { replyToMsgId: replyDraft.id } : {})
        }
      : {
          action: 'send',
          channelType: 'group',
          groupId: ch.groupId,
          content: checked.text,
          kind,
          ...(replyDraft ? { replyToMsgId: replyDraft.id } : {}),
          ...(mentionHandles.length ? { mentionHandles } : {})
        };
    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (r.offline) return sendMessage(rawText, kind);
    if (!r.ok || !r.data || !r.data.ok) {
      showToast(mapChatError((r.data && r.data.error) || ''));
      return false;
    }
    clearComposeAssist(true);
    if (r.data.wasFiltered || checked.filtered) {
      showToast(isEnLang() ? '🛡️ Some words were masked to keep chat friendly.' : '🛡️ 部分词汇已自动和谐为 ***');
    }
    if (r.data.message) {
      const seen = new Set(ui.messages.map((m) => m.id));
      if (!seen.has(r.data.message.id)) ui.messages.push(r.data.message);
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      ui.threadLoading = false;
      ui.threadError = false;
      saveChannelCache(ch, ui.messages, ui.activeGroup);
      renderMessagesList(true, true);
      refreshSummary();
    }
    return true;
  }

  async function toggleReaction(messageId, emoji) {
    const mid = Number(messageId) || 0;
    if (!mid || !REACTION_EMOJIS.includes(emoji) || !ui.activeChannel) return;
    ui.openReactMsgId = 0;

    if (!isOnlineChatMode()) {
      const Store = getStore();
      const st = Store && Store.getState ? Store.getState() : {};
      const selfNick = st.nickname || (isEnLang() ? 'Me' : '风谷旅人');
      const db = loadOfflineDb();
      const list = ui.activeChannel.type === 'dm'
        ? (db.dms[ui.activeChannel.targetHandle] || [])
        : ((db.groups.find((x) => x.groupId === ui.activeChannel.groupId) || {}).messages || []);
      const target = list.find((m) => m.id === mid);
      if (!target || target.kind === 'system' || target.recalled) {
        showToast(mapChatError('CANNOT_REACT_MESSAGE'));
        return;
      }
      target.reactions = Array.isArray(target.reactions) ? target.reactions : [];
      const existing = target.reactions.find((r) => r.emoji === emoji);
      if (existing) {
        if (existing.reactedByMe) {
          existing.count = Math.max(0, (Number(existing.count) || 1) - 1);
          existing.reactedByMe = false;
          existing.names = (existing.names || []).filter((n) => n !== selfNick);
          if (existing.count === 0) {
            target.reactions = target.reactions.filter((r) => r.emoji !== emoji);
          }
        } else {
          existing.count = (Number(existing.count) || 0) + 1;
          existing.reactedByMe = true;
          existing.names = (existing.names || []).concat(selfNick);
        }
      } else {
        target.reactions.push({ emoji, count: 1, reactedByMe: true, names: [selfNick] });
      }
      saveOfflineDb(db);
      const localTarget = ui.messages.find((m) => m.id === mid);
      if (localTarget) localTarget.reactions = target.reactions;
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      renderMessagesList(false, false);
      return;
    }

    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_reaction', messageId: mid, emoji })
    });
    if (r.ok && r.data && r.data.ok) {
      const target = ui.messages.find((m) => m.id === mid);
      if (target) {
        target.reactions = Array.isArray(r.data.reactions) ? r.data.reactions : [];
      }
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      saveChannelCache(ui.activeChannel, ui.messages, ui.activeGroup);
      renderMessagesList(false, false);
    } else {
      showToast(mapChatError((r.data && r.data.error) || ''));
    }
  }

  async function recallMessage(messageId) {
    const mid = Number(messageId) || 0;
    if (!mid || !ui.activeChannel) return;
    const en = isEnLang();
    const confirmText = en
      ? 'Recall this message? Everyone in this chat will see it as recalled.'
      : '确定撤回这条消息吗？撤回后双方/群内都会显示「消息已撤回」。';
    if (typeof global.confirm === 'function' && !global.confirm(confirmText)) return;

    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      const list = ui.activeChannel.type === 'dm'
        ? (db.dms[ui.activeChannel.targetHandle] || [])
        : ((db.groups.find((x) => x.groupId === ui.activeChannel.groupId) || {}).messages || []);
      const target = list.find((m) => m.id === mid);
      if (!target) {
        showToast(mapChatError('MESSAGE_NOT_FOUND'));
        return;
      }
      if (!target.isSelf) {
        showToast(mapChatError('CANNOT_RECALL_OTHERS'));
        return;
      }
      if ((Date.now() - Number(target.createdAt || 0)) > CHAT_RECALL_WINDOW_MS) {
        showToast(mapChatError('RECALL_WINDOW_EXPIRED'));
        return;
      }
      target.recalled = true;
      target.recalledAt = Date.now();
      target.content = '';
      target.replyTo = null;
      target.mentions = [];
      target.reactions = [];
      list.forEach((m) => {
        if (m.replyTo && m.replyTo.id === mid) {
          m.replyTo.excerpt = '[Recalled]';
        }
      });
      saveOfflineDb(db);
      if (ui.replyTo && ui.replyTo.id === mid) {
        ui.replyTo = null;
        renderComposeAssistSlots();
      }
      await loadThreadMessages(false);
      return;
    }

    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'recall_message', messageId: mid })
    });
    if (r.ok && r.data && r.data.ok) {
      const target = ui.messages.find((m) => m.id === mid);
      if (target) {
        target.recalled = true;
        target.recalledAt = r.data.recalledAt || Date.now();
        target.content = '';
        target.replyTo = null;
        target.mentions = [];
        target.reactions = [];
      }
      ui.messages.forEach((m) => {
        if (m.replyTo && m.replyTo.id === mid) {
          m.replyTo.excerpt = '[Recalled]';
        }
      });
      if (ui.replyTo && ui.replyTo.id === mid) {
        ui.replyTo = null;
        renderComposeAssistSlots();
      }
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      saveChannelCache(ui.activeChannel, ui.messages, ui.activeGroup);
      renderMessagesList(false, false);
      refreshSummary();
    } else {
      showToast(mapChatError((r.data && r.data.error) || ''));
    }
  }

  async function deleteMessage(messageId) {
    const mid = Number(messageId) || 0;
    if (!mid || !ui.activeChannel) return;
    const en = isEnLang();
    const confirmText = en
      ? 'Delete this message from your chat view? (Only removed for you.)'
      : '从你的聊天记录中删除这条消息？（仅自己不可见，不影响对方。）';
    if (typeof global.confirm === 'function' && !global.confirm(confirmText)) return;

    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      if (ui.activeChannel.type === 'dm') {
        const list = db.dms[ui.activeChannel.targetHandle] || [];
        db.dms[ui.activeChannel.targetHandle] = list.filter((m) => m.id !== mid);
      } else {
        const g = db.groups.find((x) => x.groupId === ui.activeChannel.groupId);
        if (g && Array.isArray(g.messages)) {
          g.messages = g.messages.filter((m) => m.id !== mid);
        }
      }
      saveOfflineDb(db);
      if (ui.replyTo && ui.replyTo.id === mid) {
        ui.replyTo = null;
        renderComposeAssistSlots();
      }
      await loadThreadMessages(false);
      return;
    }

    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_message', messageId: mid })
    });
    if (r.ok && r.data && r.data.ok) {
      ui.messages = ui.messages.filter((m) => m.id !== mid);
      if (ui.replyTo && ui.replyTo.id === mid) {
        ui.replyTo = null;
        renderComposeAssistSlots();
      }
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      saveChannelCache(ui.activeChannel, ui.messages, ui.activeGroup);
      renderMessagesList(false, false);
      refreshSummary();
    } else {
      showToast(mapChatError((r.data && r.data.error) || ''));
    }
  }

  async function createGroup(nameRaw, memberHandles) {
    const Store = getStore();
    const Filter = getFilter();
    const st = Store && Store.getState ? Store.getState() : {};
    const checkedName = Filter
      ? Filter.filterChatText(nameRaw, { maxLen: 24, ownUniqueId: st.uniqueId || '' })
      : { ok: Boolean(String(nameRaw || '').trim()), text: String(nameRaw || '').trim().slice(0, 24) };

    if (!checkedName.ok) {
      showToast(mapChatError(checkedName.code === 'EMPTY_TEXT' ? 'GROUP_NAME_TOO_SHORT' : checkedName.code));
      return false;
    }
    if (checkedName.text.length < 2) {
      showToast(mapChatError('GROUP_NAME_TOO_SHORT'));
      return false;
    }
    const cleanHandles = Array.from(new Set(memberHandles || []));
    if (1 + cleanHandles.length > MAX_GROUP_MEMBERS) {
      showToast(mapChatError('GROUP_FULL'));
      return false;
    }

    if (!isOnlineChatMode()) {
      const friends = Store && Store.getFriendsList ? Store.getFriendsList() : [];
      const fMap = new Map(friends.map((f) => [f.publicHandle, f]));
      for (const h of cleanHandles) {
        if (!fMap.has(h)) {
          showToast(mapChatError('FRIENDS_ONLY_INVITE'));
          return false;
        }
      }
      const db = loadOfflineDb();
      const selfHandle = st.publicHandle || 'me_local';
      const now = Date.now();
      const gid = 'sim_grp_' + now + '_' + Math.random().toString(36).slice(2, 6);
      const members = [{ publicHandle: selfHandle, nickname: st.nickname || 'Me', level: st.level || 1, role: 'owner' }];
      for (const h of cleanHandles) {
        const f = fMap.get(h);
        members.push({ publicHandle: f.publicHandle, nickname: f.nickname, level: f.level || 1, role: 'member' });
      }
      const sysMsg = {
        id: db.nextId++,
        channelType: 'group',
        senderHandle: selfHandle,
        senderNickname: st.nickname || 'Me',
        senderLevel: st.level || 1,
        content: isEnLang() ? `${st.nickname || 'Me'} created group "${checkedName.text}"` : `${st.nickname || '我'} 创建了群聊「${checkedName.text}」`,
        kind: 'system',
        createdAt: now,
        isSelf: false
      };
      db.groups.unshift({
        groupId: gid,
        name: checkedName.text,
        ownerHandle: selfHandle,
        createdAt: now,
        updatedAt: now,
        members,
        messages: [sysMsg]
      });
      db.reads['grp:' + gid] = sysMsg.id;
      saveOfflineDb(db);
      ui.selectedCreateHandles.clear();
      await refreshSummary();
      await openGroup(gid);
      return true;
    }

    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_group', name: checkedName.text, memberHandles: cleanHandles })
    });
    if (r.offline) return createGroup(nameRaw, memberHandles);
    if (!r.ok || !r.data || !r.data.ok || !r.data.group) {
      showToast(mapChatError((r.data && r.data.error) || ''));
      return false;
    }
    ui.selectedCreateHandles.clear();
    await refreshSummary();
    await openGroup(r.data.group.groupId);
    return true;
  }

  async function inviteMembersToActiveGroup(memberHandles) {
    if (!ui.activeGroup) return false;
    const gid = ui.activeGroup.groupId;
    const cleanHandles = Array.from(new Set(memberHandles || []));
    if (!cleanHandles.length) return false;

    if (!isOnlineChatMode()) {
      const Store = getStore();
      const friends = Store && Store.getFriendsList ? Store.getFriendsList() : [];
      const fMap = new Map(friends.map((f) => [f.publicHandle, f]));
      const db = loadOfflineDb();
      const g = db.groups.find((x) => x.groupId === gid);
      if (!g) return false;
      const existing = new Set((g.members || []).map((m) => m.publicHandle));
      const toAdd = [];
      for (const h of cleanHandles) {
        if (!fMap.has(h)) {
          showToast(mapChatError('FRIENDS_ONLY_INVITE'));
          return false;
        }
        if (!existing.has(h)) toAdd.push(fMap.get(h));
      }
      if (g.members.length + toAdd.length > MAX_GROUP_MEMBERS) {
        showToast(mapChatError('GROUP_FULL'));
        return false;
      }
      for (const f of toAdd) {
        g.members.push({ publicHandle: f.publicHandle, nickname: f.nickname, level: f.level || 1, role: 'member' });
      }
      if (toAdd.length) {
        const st = Store && Store.getState ? Store.getState() : {};
        g.updatedAt = Date.now();
        g.messages.push({
          id: db.nextId++,
          channelType: 'group',
          senderHandle: st.publicHandle || 'me_local',
          senderNickname: st.nickname || 'Me',
          senderLevel: st.level || 1,
          content: isEnLang() ? `Invited ${toAdd.map((x) => x.nickname).join(', ')}` : `邀请了 ${toAdd.map((x) => x.nickname).join('、')} 加入群聊`,
          kind: 'system',
          createdAt: Date.now(),
          isSelf: false
        });
      }
      saveOfflineDb(db);
      ui.selectedInviteHandles.clear();
      await loadThreadMessages(false);
      renderDrawerBody();
      return true;
    }

    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'invite_members', groupId: gid, memberHandles: cleanHandles })
    });
    if (r.offline) return inviteMembersToActiveGroup(memberHandles);
    if (!r.ok || !r.data || !r.data.ok) {
      showToast(mapChatError((r.data && r.data.error) || ''));
      return false;
    }
    ui.selectedInviteHandles.clear();
    if (r.data.group) ui.activeGroup = r.data.group;
    if (r.data.mode === 'pending_approval') {
      showToast(isEnLang()
        ? '📨 Invite request sent! Waiting for group owner’s approval.'
        : '📨 入群申请已提交，等待群主验证同意！');
    } else if (Number(r.data.addedCount) > 0) {
      showToast(isEnLang() ? '✓ Added friend(s) to the group!' : '✓ 已将好友加入群聊！');
    }
    await refreshSummary();
    renderDrawerBody();
    return true;
  }

  async function reviewGroupInvite(requestId, decision) {
    if (!ui.activeGroup) return false;
    const gid = ui.activeGroup.groupId;
    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      const g = db.groups.find((x) => x.groupId === gid);
      if (!g) return false;
      g.pendingInvites = Array.isArray(g.pendingInvites) ? g.pendingInvites : [];
      const idx = g.pendingInvites.findIndex((r) => r.requestId === requestId);
      if (idx < 0) return false;
      const req = g.pendingInvites[idx];
      g.pendingInvites.splice(idx, 1);
      if (decision === 'approve') {
        if (g.members.length >= MAX_GROUP_MEMBERS) {
          showToast(mapChatError('GROUP_FULL'));
          return false;
        }
        if (!g.members.some((m) => m.publicHandle === req.inviteeHandle)) {
          g.members.push({ publicHandle: req.inviteeHandle, nickname: req.inviteeNickname, level: req.inviteeLevel || 1, role: 'member' });
        }
      }
      saveOfflineDb(db);
      await refreshSummary();
      renderDrawerBody();
      return true;
    }
    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'review_group_invite', groupId: gid, requestId, decision })
    });
    if (!r.ok || !r.data || !r.data.ok) {
      showToast(mapChatError((r.data && r.data.error) || ''));
      return false;
    }
    if (r.data.group) ui.activeGroup = r.data.group;
    showToast(decision === 'approve'
      ? (isEnLang() ? '✓ Approved! Friend added to group.' : '✓ 已同意入群申请！')
      : (isEnLang() ? 'Declined invite request.' : '已拒绝该入群申请'));
    await refreshSummary();
    renderDrawerBody();
    return true;
  }

  async function cancelGroupInvite(requestId) {
    if (!ui.activeGroup) return false;
    const gid = ui.activeGroup.groupId;
    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      const g = db.groups.find((x) => x.groupId === gid);
      if (!g) return false;
      g.pendingInvites = (g.pendingInvites || []).filter((r) => r.requestId !== requestId);
      saveOfflineDb(db);
      await refreshSummary();
      renderDrawerBody();
      return true;
    }
    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel_group_invite', groupId: gid, requestId })
    });
    if (r.ok && r.data && r.data.ok) {
      if (r.data.group) ui.activeGroup = r.data.group;
      await refreshSummary();
      renderDrawerBody();
      return true;
    }
    showToast(mapChatError((r.data && r.data.error) || ''));
    return false;
  }

  async function renameActiveGroup(newName) {
    if (!ui.activeGroup) return false;
    const Store = getStore();
    const Filter = getFilter();
    const st = Store && Store.getState ? Store.getState() : {};
    const checked = Filter
      ? Filter.filterChatText(newName, { maxLen: 24, ownUniqueId: st.uniqueId || '' })
      : { ok: Boolean(String(newName || '').trim()), text: String(newName || '').trim().slice(0, 24) };
    if (!checked.ok || checked.text.length < 2) {
      showToast(mapChatError(!checked.ok ? checked.code : 'GROUP_NAME_TOO_SHORT'));
      return false;
    }
    const gid = ui.activeGroup.groupId;
    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      const g = db.groups.find((x) => x.groupId === gid);
      if (!g) return false;
      g.name = checked.text;
      g.updatedAt = Date.now();
      saveOfflineDb(db);
      await loadThreadMessages(false);
      renderDrawerBody();
      return true;
    }
    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'rename_group', groupId: gid, name: checked.text })
    });
    if (!r.ok || !r.data || !r.data.ok) {
      showToast(mapChatError((r.data && r.data.error) || ''));
      return false;
    }
    if (r.data.group) ui.activeGroup = r.data.group;
    await loadThreadMessages(false);
    renderDrawerBody();
    return true;
  }

  async function kickGroupMember(targetHandle) {
    if (!ui.activeGroup) return;
    const gid = ui.activeGroup.groupId;
    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      const g = db.groups.find((x) => x.groupId === gid);
      if (!g) return;
      g.members = (g.members || []).filter((m) => m.publicHandle !== targetHandle);
      saveOfflineDb(db);
      await loadThreadMessages(false);
      renderDrawerBody();
      return;
    }
    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'kick_member', groupId: gid, targetHandle })
    });
    if (r.ok && r.data && r.data.ok) {
      if (r.data.group) ui.activeGroup = r.data.group;
      await loadThreadMessages(false);
      renderDrawerBody();
    } else {
      showToast(mapChatError((r.data && r.data.error) || ''));
    }
  }

  async function transferGroupOwner(targetHandle, targetNickname) {
    if (!ui.activeGroup || !targetHandle) return;
    const en = isEnLang();
    const displayName = targetNickname || targetHandle;
    const msg = en
      ? `Transfer group ownership to "${displayName}"?`
      : `确定将群主移交给「${displayName}」吗？`;
    if (typeof global.confirm === 'function' && !global.confirm(msg)) return;
    const gid = ui.activeGroup.groupId;
    if (!isOnlineChatMode()) {
      const Store = getStore();
      const st = Store && Store.getState ? Store.getState() : {};
      const selfHandle = st.publicHandle || 'me_local';
      const db = loadOfflineDb();
      const g = db.groups.find((x) => x.groupId === gid);
      if (!g || g.ownerHandle !== selfHandle) {
        showToast(mapChatError('OWNER_ONLY'));
        return;
      }
      const tm = (g.members || []).find((m) => m.publicHandle === targetHandle && m.publicHandle !== selfHandle);
      if (!tm) {
        showToast(mapChatError('INVALID_TRANSFER_TARGET'));
        return;
      }
      g.ownerHandle = targetHandle;
      g.members.forEach((m) => {
        m.role = m.publicHandle === targetHandle ? 'owner' : 'member';
      });
      g.messages = Array.isArray(g.messages) ? g.messages : [];
      const selfNick = st.nickname || 'Me';
      g.messages.push({
        id: db.nextId++,
        senderHandle: selfHandle,
        senderNickname: selfNick,
        senderLevel: st.level || 1,
        content: `${selfNick} transferred group ownership to ${tm.nickname || displayName}`,
        kind: 'system',
        createdAt: Date.now(),
        isSelf: true
      });
      g.updatedAt = Date.now();
      saveOfflineDb(db);
      ui.selectedInviteHandles.clear();
      await refreshSummary();
      await loadThreadMessages(false);
      renderDrawerBody();
      showToast(en
        ? `Owner changed to ${displayName}.`
        : `群主已变更为 ${displayName}。`);
      return;
    }
    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'transfer_owner', groupId: gid, targetHandle })
    });
    if (r.ok && r.data && r.data.ok) {
      if (r.data.group) ui.activeGroup = r.data.group;
      ui.selectedInviteHandles.clear();
      await refreshSummary();
      await loadThreadMessages(false);
      renderDrawerBody();
      showToast(en
        ? `Owner changed to ${displayName}.`
        : `群主已变更为 ${displayName}。`);
    } else {
      showToast(mapChatError((r.data && r.data.error) || ''));
    }
  }

  async function leaveOrDissolveGroup(actionName) {
    if (!ui.activeGroup) return;
    if (actionName === 'leave_group' && ui.activeGroup.isOwner) {
      showToast(mapChatError('OWNER_MUST_TRANSFER'));
      return;
    }
    const gid = ui.activeGroup.groupId;
    if (!isOnlineChatMode()) {
      const db = loadOfflineDb();
      db.groups = db.groups.filter((x) => x.groupId !== gid);
      saveOfflineDb(db);
      ui.activeChannel = null;
      ui.activeGroup = null;
      ui.subView = 'empty';
      await refreshSummary();
      renderDrawerBody();
      return;
    }
    const r = await chatFetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: actionName, groupId: gid })
    });
    if (r.ok && r.data && r.data.ok) {
      ui.activeChannel = null;
      ui.activeGroup = null;
      ui.subView = 'empty';
      await refreshSummary();
      renderDrawerBody();
    } else {
      showToast(mapChatError((r.data && r.data.error) || ''));
    }
  }

  // ---------------- Styles & DOM Mounting ----------------

  function injectStyles() {
    if (doc.getElementById('emi-chat-style')) return;
    const style = doc.createElement('style');
    style.id = 'emi-chat-style';
    style.textContent = `
      #emi-chat-launcher {
        position: fixed;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 9500;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 9px 14px;
        border-radius: 999px;
        border: 1px solid rgba(255, 224, 150, 0.55);
        background: linear-gradient(135deg, rgba(35, 26, 46, 0.92), rgba(56, 38, 68, 0.92));
        color: #fff6df;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
        backdrop-filter: blur(8px);
        cursor: grab;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        transition: transform 0.16s ease, box-shadow 0.16s ease;
      }
      #emi-chat-launcher:hover {
        transform: translateY(-50%) scale(1.04);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.44);
      }
      #emi-chat-launcher.has-custom-pos {
        right: auto !important;
        bottom: auto !important;
        transform: none !important;
      }
      #emi-chat-launcher.has-custom-pos:hover {
        transform: scale(1.04) !important;
      }
      #emi-chat-launcher.is-dragging {
        transition: none !important;
        transform: none !important;
        cursor: grabbing !important;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.52);
      }
      #emi-chat-launcher .ec-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 19px;
        height: 19px;
        padding: 0 5px;
        border-radius: 999px;
        background: #ef4444;
        color: #fff;
        font-size: 11px;
        font-weight: 900;
      }
      #emi-chat-launcher .ec-badge.is-zero { display: none; }

      #emi-chat-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9600;
        background: rgba(12, 10, 20, 0.54);
        backdrop-filter: blur(4px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 12px;
      }
      #emi-chat-backdrop.is-open { display: flex; }

      #emi-chat-drawer {
        width: min(720px, calc(100vw - 24px));
        height: min(540px, calc(100vh - 64px));
        display: flex;
        flex-direction: column;
        border-radius: 18px;
        overflow: hidden;
        background: #231b2e;
        color: #f8f2e6;
        border: 1px solid rgba(255, 224, 150, 0.38);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.58);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        position: relative;
      }
      #emi-chat-drawer.has-custom-pos {
        position: fixed;
        margin: 0;
      }
      #emi-chat-drawer.is-dragging {
        transition: none !important;
      }
      .ec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 14px;
        background: rgba(0, 0, 0, 0.18);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        cursor: grab;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }
      #emi-chat-drawer.is-dragging .ec-head {
        cursor: grabbing;
      }
      .ec-head-title { font-size: 15px; font-weight: 900; display: flex; align-items: center; gap: 8px; }
      .ec-pill {
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 999px;
        background: rgba(255, 214, 107, 0.18);
        color: #ffd97d;
        border: 1px solid rgba(255, 214, 107, 0.35);
      }
      .ec-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.08);
        color: inherit;
        border-radius: 10px;
        padding: 6px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .ec-btn:hover { background: rgba(255, 255, 255, 0.16); }
      .ec-btn.is-primary {
        background: linear-gradient(135deg, #f5b942, #e68a2e);
        color: #261404;
        border-color: transparent;
      }
      .ec-btn.is-danger {
        background: rgba(239, 68, 68, 0.2);
        color: #fecaca;
        border-color: rgba(239, 68, 68, 0.45);
      }
      .ec-btn:disabled { opacity: 0.5; cursor: not-allowed; }

      .ec-main {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 220px 1fr;
      }
      .ec-rail {
        border-right: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        flex-direction: column;
        min-height: 0;
        background: rgba(0, 0, 0, 0.12);
      }
      .ec-rail-tabs {
        display: flex;
        gap: 4px;
        padding: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .ec-rail-tab {
        flex: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        white-space: nowrap;
        padding: 6px 4px;
        border-radius: 8px;
        border: 1px solid transparent;
        background: transparent;
        color: rgba(248, 242, 230, 0.74);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .ec-rail-tab.is-active {
        color: #f8f2e6;
        background: rgba(255, 214, 107, 0.18);
        border-color: rgba(255, 214, 107, 0.35);
      }
      .ec-req-banner {
        margin: 6px 8px 0;
        padding: 7px 9px;
        border-radius: 9px;
        background: rgba(245, 158, 11, 0.2);
        border: 1px solid rgba(245, 158, 11, 0.45);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        text-align: left;
        color: #fde68a;
      }
      .ec-rail-list {
        flex: 1;
        overflow-y: auto;
        padding: 6px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ec-channel-item {
        width: 100%;
        text-align: left;
        padding: 8px 9px;
        border-radius: 10px;
        border: 1px solid transparent;
        background: transparent;
        color: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .ec-channel-item:hover { background: rgba(255, 255, 255, 0.06); }
      .ec-channel-item.is-active {
        background: rgba(255, 214, 107, 0.14);
        border-color: rgba(255, 214, 107, 0.4);
      }
      .ec-channel-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12.5px; font-weight: 800; }
      .ec-channel-sub { font-size: 11px; opacity: 0.68; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ec-unread {
        min-width: 17px;
        height: 17px;
        padding: 0 5px;
        border-radius: 999px;
        background: #ef4444;
        color: #fff;
        font-size: 10px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .ec-status-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        display: inline-block;
        flex-shrink: 0;
      }
      .ec-status-dot.is-online {
        background: #22c55e;
        box-shadow: 0 0 6px rgba(34, 197, 94, 0.75);
      }
      .ec-status-dot.is-offline {
        background: #6b7280;
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
      }

      .ec-pane {
        display: flex;
        flex-direction: column;
        min-height: 0;
        min-width: 0;
      }
      .ec-pane-head {
        padding: 9px 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ec-safety-bar {
        padding: 4px 12px;
        font-size: 11px;
        background: rgba(255, 214, 107, 0.09);
        color: #f3dc9c;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }
      .ec-feed {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ec-msg-row { display: flex; flex-direction: column; max-width: 84%; position: relative; }
      .ec-msg-row.is-self { align-self: flex-end; align-items: flex-end; }
      .ec-msg-row.is-peer { align-self: flex-start; align-items: flex-start; }
      .ec-msg-row.is-sys { align-self: center; align-items: center; max-width: 95%; }
      .ec-msg-head { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; max-width: 100%; }
      .ec-msg-row.is-self .ec-msg-head { flex-direction: row-reverse; }
      .ec-msg-meta { font-size: 10.5px; opacity: 0.68; white-space: nowrap; }
      .ec-msg-actions {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        opacity: 0.55;
        transition: opacity 0.15s ease;
      }
      .ec-msg-row:hover .ec-msg-actions,
      .ec-msg-row:focus-within .ec-msg-actions { opacity: 1; }
      .ec-act-btn {
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: #f8f2e6;
        border-radius: 6px;
        padding: 1px 5px;
        font-size: 11px;
        line-height: 1.3;
        cursor: pointer;
      }
      .ec-act-btn:hover { background: rgba(255, 214, 107, 0.24); border-color: rgba(255, 214, 107, 0.45); }
      .ec-bubble {
        padding: 8px 11px;
        border-radius: 13px;
        font-size: 13px;
        line-height: 1.45;
        word-break: break-word;
      }
      .ec-msg-row.is-self .ec-bubble {
        background: linear-gradient(135deg, #f5b942, #e08d35);
        color: #241202;
        border-bottom-right-radius: 4px;
      }
      .ec-msg-row.is-peer .ec-bubble {
        background: rgba(255, 255, 255, 0.11);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-bottom-left-radius: 4px;
      }
      .ec-msg-row.is-sys .ec-bubble {
        background: rgba(255, 255, 255, 0.07);
        font-size: 11.5px;
        opacity: 0.8;
        padding: 4px 10px;
      }
      .ec-msg-row.is-recalled .ec-bubble {
        background: rgba(255, 255, 255, 0.05) !important;
        border: 1px dashed rgba(255, 255, 255, 0.18) !important;
        color: rgba(248, 242, 230, 0.62) !important;
        font-size: 12px;
        font-style: italic;
        padding: 5px 10px;
      }
      .ec-msg-row.is-mentioned .ec-bubble {
        box-shadow: 0 0 0 1.5px rgba(245, 185, 66, 0.82), 0 4px 14px rgba(245, 185, 66, 0.2);
      }
      .ec-msg-row.is-flash .ec-bubble {
        box-shadow: 0 0 0 2.5px #ffd66b, 0 0 18px rgba(255, 214, 107, 0.55) !important;
        transition: box-shadow 0.2s ease;
      }
      .ec-quote-box {
        display: block;
        width: 100%;
        text-align: left;
        margin-bottom: 5px;
        padding: 4px 7px;
        border-radius: 7px;
        border: 0;
        border-left: 3px solid rgba(255, 214, 107, 0.85);
        background: rgba(0, 0, 0, 0.2);
        color: inherit;
        font-size: 11.5px;
        line-height: 1.35;
        cursor: pointer;
      }
      .ec-msg-row.is-self .ec-quote-box {
        background: rgba(36, 18, 2, 0.14);
        border-left-color: rgba(36, 18, 2, 0.55);
      }
      .ec-quote-box:hover { opacity: 0.9; text-decoration: underline; }
      .ec-mention-tag {
        display: inline-block;
        padding: 0 4px;
        border-radius: 5px;
        font-weight: 800;
        background: rgba(255, 214, 107, 0.24);
        color: #ffd66b;
      }
      .ec-msg-row.is-self .ec-mention-tag {
        background: rgba(36, 18, 2, 0.18);
        color: #241202;
      }
      .ec-mention-pill {
        padding: 1px 5px;
        border-radius: 999px;
        background: rgba(245, 158, 11, 0.26);
        border: 1px solid rgba(245, 158, 11, 0.65);
        color: #fde68a;
        font-size: 10px;
        font-weight: 900;
        white-space: nowrap;
      }
      .ec-react-picker {
        display: inline-flex;
        gap: 4px;
        margin-top: 4px;
        padding: 4px 6px;
        border-radius: 999px;
        background: rgba(20, 17, 30, 0.96);
        border: 1px solid rgba(255, 214, 107, 0.4);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
      }
      .ec-reactions {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
      }
      .ec-react-chip {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 7px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.08);
        color: #f8f2e6;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .ec-react-chip:hover { background: rgba(255, 255, 255, 0.16); }
      .ec-react-chip.is-mine {
        background: rgba(255, 214, 107, 0.22);
        border-color: rgba(255, 214, 107, 0.6);
        color: #ffe39a;
      }
      .ec-quote-draft {
        padding: 6px 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        border-left: 3px solid #f5b942;
        background: rgba(255, 214, 107, 0.08);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
      }
      .ec-mention-tray {
        padding: 6px 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(18, 15, 27, 0.94);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        max-height: 110px;
        overflow-y: auto;
      }
      .ec-mention-opt {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 8px;
        border-radius: 999px;
        border: 1px solid rgba(255, 214, 107, 0.3);
        background: rgba(255, 255, 255, 0.07);
        color: #f8f2e6;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .ec-mention-opt:hover { background: rgba(255, 214, 107, 0.22); }

      .ec-tray {
        padding: 8px 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(0, 0, 0, 0.18);
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        max-height: 120px;
        overflow-y: auto;
      }
      .ec-emoji-btn {
        border: 0;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 8px;
        padding: 4px 7px;
        font-size: 16px;
        cursor: pointer;
      }
      .ec-emoji-btn:hover { background: rgba(255, 255, 255, 0.2); }
      .ec-qp-btn {
        border: 1px solid rgba(255, 214, 107, 0.3);
        background: rgba(255, 214, 107, 0.1);
        color: inherit;
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 11.5px;
        cursor: pointer;
      }
      .ec-qp-btn:hover { background: rgba(255, 214, 107, 0.22); }

      .ec-compose {
        padding: 9px 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        align-items: center;
        gap: 6px;
        background: rgba(0, 0, 0, 0.14);
      }
      .ec-input {
        flex: 1;
        min-width: 0;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(0, 0, 0, 0.32);
        color: #f8f2e6;
        padding: 7px 10px;
        font-size: 13px;
        outline: none;
      }
      .ec-input::placeholder { color: rgba(248, 242, 230, 0.52); }
      .ec-input:focus { border-color: #f5b942; }

      .ec-form-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ec-check-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
        gap: 6px;
      }
      .ec-check-item {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 9px;
        border-radius: 9px;
        background: rgba(255, 255, 255, 0.06);
        font-size: 12.5px;
        cursor: pointer;
      }
      .ec-toast {
        position: absolute;
        left: 50%;
        bottom: 58px;
        transform: translateX(-50%);
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(15, 12, 22, 0.94);
        border: 1px solid rgba(255, 214, 107, 0.5);
        color: #fff6df;
        font-size: 12px;
        font-weight: 700;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.18s ease;
        z-index: 10;
      }
      .ec-toast.is-show { opacity: 1; }

      @media (max-width: 680px) {
        #emi-chat-launcher {
          left: auto;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
        }
        #emi-chat-launcher:hover { transform: translateY(-50%) scale(1.04); }
        #emi-chat-drawer {
          width: min(370px, calc(100vw - 16px));
          height: min(470px, calc(100vh - 96px));
        }
        .ec-main { grid-template-columns: 1fr; grid-template-rows: 145px 1fr; }
        .ec-rail { border-right: 0; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
      }
    `;
    (doc.head || doc.documentElement).appendChild(style);
  }

  function clampNum(v, lo, hi) {
    if (hi < lo) return lo;
    return Math.min(Math.max(v, lo), hi);
  }

  function loadSavedRatioPos(key) {
    try {
      const raw = global.localStorage && global.localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Number.isFinite(parsed.xPct) || !Number.isFinite(parsed.yPct)) return null;
      return {
        xPct: clampNum(Number(parsed.xPct), 0, 1),
        yPct: clampNum(Number(parsed.yPct), 0, 1)
      };
    } catch (_) {
      return null;
    }
  }

  function getElDimensions(el) {
    const rect = (el && el.getBoundingClientRect) ? el.getBoundingClientRect() : null;
    const w = Math.max(1, (rect && rect.width) || (el && el.offsetWidth) || 88);
    const h = Math.max(1, (rect && rect.height) || (el && el.offsetHeight) || 40);
    return { rect, w, h };
  }

  function getViewportSize() {
    const vw = Math.max(100, Number(global.innerWidth) || (doc.documentElement && doc.documentElement.clientWidth) || 390);
    const vh = Math.max(100, Number(global.innerHeight) || (doc.documentElement && doc.documentElement.clientHeight) || 844);
    return { vw, vh };
  }

  function saveRatioPos(key, left, top, w, h) {
    try {
      if (!global.localStorage) return;
      const { vw, vh } = getViewportSize();
      const spanX = Math.max(1, vw - w - DRAG_MARGIN_PX * 2);
      const spanY = Math.max(1, vh - h - DRAG_MARGIN_PX * 2);
      const xPct = clampNum((left - DRAG_MARGIN_PX) / spanX, 0, 1);
      const yPct = clampNum((top - DRAG_MARGIN_PX) / spanY, 0, 1);
      global.localStorage.setItem(key, JSON.stringify({ xPct, yPct }));
    } catch (_) {}
  }

  function applySavedRatioPos(el, key) {
    if (!el) return false;
    const saved = loadSavedRatioPos(key);
    if (!saved) return false;
    const { vw, vh } = getViewportSize();
    const { w, h } = getElDimensions(el);
    const maxL = Math.max(DRAG_MARGIN_PX, vw - w - DRAG_MARGIN_PX);
    const maxT = Math.max(DRAG_MARGIN_PX, vh - h - DRAG_MARGIN_PX);
    const left = Math.round(clampNum(DRAG_MARGIN_PX + saved.xPct * Math.max(0, maxL - DRAG_MARGIN_PX), DRAG_MARGIN_PX, maxL));
    const top = Math.round(clampNum(DRAG_MARGIN_PX + saved.yPct * Math.max(0, maxT - DRAG_MARGIN_PX), DRAG_MARGIN_PX, maxT));
    el.classList.add('has-custom-pos');
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    return true;
  }

  function clampCustomPosInPlace(el, key) {
    if (!el || !el.classList || !el.classList.contains('has-custom-pos')) return;
    if (key && applySavedRatioPos(el, key)) return;
    const { vw, vh } = getViewportSize();
    const { rect, w, h } = getElDimensions(el);
    const curL = Number.parseFloat(el.style.left);
    const curT = Number.parseFloat(el.style.top);
    const baseL = Number.isFinite(curL) ? curL : (rect ? rect.left : DRAG_MARGIN_PX);
    const baseT = Number.isFinite(curT) ? curT : (rect ? rect.top : DRAG_MARGIN_PX);
    el.style.left = `${Math.round(clampNum(baseL, DRAG_MARGIN_PX, Math.max(DRAG_MARGIN_PX, vw - w - DRAG_MARGIN_PX)))}px`;
    el.style.top = `${Math.round(clampNum(baseT, DRAG_MARGIN_PX, Math.max(DRAG_MARGIN_PX, vh - h - DRAG_MARGIN_PX)))}px`;
  }

  function makeFloatingDraggable({ el, handleEl, storageKey, ignoreInteractiveOnHandle = false, onDragEnd = null }) {
    if (!el || !handleEl) return { consumeDraggedFlag: () => false };
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;
    let boxW = 0;
    let boxH = 0;
    let moved = false;
    let suppressClickUntil = 0;

    handleEl.addEventListener('pointerdown', (e) => {
      if (pointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (ignoreInteractiveOnHandle && e.target && e.target.closest && e.target.closest('button, input, textarea, select, a, [role="button"]')) {
        return;
      }
      pointerId = e.pointerId != null ? e.pointerId : 0;
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
      const { rect, w, h } = getElDimensions(el);
      originLeft = rect ? rect.left : (Number.parseFloat(el.style.left) || DRAG_MARGIN_PX);
      originTop = rect ? rect.top : (Number.parseFloat(el.style.top) || DRAG_MARGIN_PX);
      boxW = w;
      boxH = h;
      try { handleEl.setPointerCapture?.(pointerId); } catch (_) {}
    });

    handleEl.addEventListener('pointermove', (e) => {
      const pid = e.pointerId != null ? e.pointerId : 0;
      if (pointerId === null || pid !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      if (!moved) {
        moved = true;
        el.classList.add('has-custom-pos', 'is-dragging');
      }
      e.preventDefault?.();
      e.stopPropagation?.();
      const { vw, vh } = getViewportSize();
      const nextL = Math.round(clampNum(originLeft + dx, DRAG_MARGIN_PX, Math.max(DRAG_MARGIN_PX, vw - boxW - DRAG_MARGIN_PX)));
      const nextT = Math.round(clampNum(originTop + dy, DRAG_MARGIN_PX, Math.max(DRAG_MARGIN_PX, vh - boxH - DRAG_MARGIN_PX)));
      el.style.left = `${nextL}px`;
      el.style.top = `${nextT}px`;
    });

    const finishDrag = (e) => {
      const pid = e.pointerId != null ? e.pointerId : 0;
      if (pointerId === null || pid !== pointerId) return;
      const wasMoved = moved;
      pointerId = null;
      moved = false;
      el.classList.remove('is-dragging');
      try { handleEl.releasePointerCapture?.(pid); } catch (_) {}
      if (wasMoved) {
        suppressClickUntil = Date.now() + 360;
        const left = Number.parseFloat(el.style.left);
        const top = Number.parseFloat(el.style.top);
        const { w, h } = getElDimensions(el);
        if (Number.isFinite(left) && Number.isFinite(top)) {
          saveRatioPos(storageKey, left, top, w, h);
        }
        onDragEnd?.(true);
      }
    };

    handleEl.addEventListener('pointerup', finishDrag);
    handleEl.addEventListener('pointercancel', finishDrag);

    return {
      consumeDraggedFlag: () => {
        if (Date.now() < suppressClickUntil) {
          suppressClickUntil = 0;
          return true;
        }
        return false;
      }
    };
  }

  function restoreLauncherPosition() {
    if (!ui.launcherEl) return;
    applySavedRatioPos(ui.launcherEl, LAUNCHER_POS_KEY);
    clampCustomPosInPlace(ui.launcherEl, LAUNCHER_POS_KEY);
  }

  function restoreDrawerPosition() {
    if (!ui.drawerEl) return;
    const drawer = ui.drawerEl.querySelector('#emi-chat-drawer');
    if (!drawer) return;
    applySavedRatioPos(drawer, DRAWER_POS_KEY);
    clampCustomPosInPlace(drawer, DRAWER_POS_KEY);
  }

  function scheduleDrawerClamp() {
    const raf = global.requestAnimationFrame || ((fn) => setTimeout(fn, 0));
    raf(() => restoreDrawerPosition());
  }

  function resetPosition() {
    try {
      if (global.localStorage) {
        global.localStorage.removeItem(LAUNCHER_POS_KEY);
        global.localStorage.removeItem(DRAWER_POS_KEY);
      }
    } catch (_) {}
    if (ui.launcherEl) {
      ui.launcherEl.classList.remove('has-custom-pos', 'is-dragging');
      ui.launcherEl.style.left = '';
      ui.launcherEl.style.top = '';
    }
    if (ui.drawerEl) {
      const drawer = ui.drawerEl.querySelector('#emi-chat-drawer');
      if (drawer) {
        drawer.classList.remove('has-custom-pos', 'is-dragging');
        drawer.style.left = '';
        drawer.style.top = '';
      }
    }
  }

  let launcherDragCtrl = null;
  let drawerDragCtrl = null;

  function ensureMounted() {
    if (ui.mounted) return;
    if (!doc.body) return;
    injectStyles();

    const launcher = doc.createElement('button');
    launcher.id = 'emi-chat-launcher';
    launcher.type = 'button';
    launcher.innerHTML = `<span>💬</span><span data-ec-lbl></span><span class="ec-badge is-zero" data-ec-badge>0</span>`;
    launcherDragCtrl = makeFloatingDraggable({
      el: launcher,
      handleEl: launcher,
      storageKey: LAUNCHER_POS_KEY
    });
    launcher.onclick = (e) => {
      if (launcherDragCtrl && launcherDragCtrl.consumeDraggedFlag()) {
        e?.preventDefault?.();
        return;
      }
      toggle();
    };
    doc.body.appendChild(launcher);
    ui.launcherEl = launcher;

    const backdrop = doc.createElement('div');
    backdrop.id = 'emi-chat-backdrop';
    backdrop.innerHTML = `
      <div id="emi-chat-drawer" role="dialog" aria-modal="true" tabindex="-1">
        <div class="ec-head">
          <div class="ec-head-title">
            <span data-ec="title"></span>
            <span class="ec-pill" data-ec="mode"></span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="ec-btn is-primary" data-ec="newgrp"></button>
            <button type="button" class="ec-btn" data-ec="close">✕</button>
          </div>
        </div>
        <div class="ec-main">
          <aside class="ec-rail">
            <div class="ec-rail-tabs">
              <button type="button" class="ec-rail-tab" data-ec-tab="dm"></button>
              <button type="button" class="ec-rail-tab" data-ec-tab="group"></button>
            </div>
            <button type="button" class="ec-req-banner" data-ec="reqbanner" style="display:none;"></button>
            <div class="ec-rail-list" data-ec="raillist"></div>
          </aside>
          <section class="ec-pane" data-ec="pane"></section>
        </div>
        <div class="ec-toast" data-ec="toast"></div>
      </div>
    `;
    doc.body.appendChild(backdrop);
    ui.drawerEl = backdrop;

    const drawer = backdrop.querySelector('#emi-chat-drawer');
    drawerDragCtrl = makeFloatingDraggable({
      el: drawer,
      handleEl: drawer.querySelector('.ec-head'),
      storageKey: DRAWER_POS_KEY,
      ignoreInteractiveOnHandle: true
    });
    backdrop.addEventListener('click', (e) => {
      if (drawerDragCtrl && drawerDragCtrl.consumeDraggedFlag()) return;
      if (e.target === backdrop) close();
    });
    ['keydown', 'keyup', 'keypress'].forEach((evt) => {
      drawer.addEventListener(evt, (e) => {
        if (evt === 'keydown' && e.key === 'Escape') {
          e.preventDefault();
          close();
        }
        e.stopPropagation();
      });
    });
    drawer.addEventListener('click', (e) => {
      const t = e.target;
      if (ui.openReactMsgId && (!t || !t.closest || !t.closest('.ec-react-picker, [data-ec-act-react]'))) {
        ui.openReactMsgId = 0;
        drawer.querySelectorAll('.ec-react-picker').forEach((el) => el.remove());
      }
      if (ui.showEmoji && (!t || !t.closest || !t.closest('[data-ec="emojitray"], [data-ec="toggleemoji"]'))) {
        ui.showEmoji = false;
        drawer.querySelectorAll('[data-ec="emojitray"]').forEach((el) => el.remove());
      }
      if (ui.showQuick && (!t || !t.closest || !t.closest('[data-ec="qptray"], [data-ec="togglequick"]'))) {
        ui.showQuick = false;
        drawer.querySelectorAll('[data-ec="qptray"]').forEach((el) => el.remove());
      }
      if (ui.showMentionPicker && (!t || !t.closest || !t.closest('[data-ec="mentionslot"], [data-ec="togglemention"], [data-ec="msginput"]'))) {
        ui.showMentionPicker = false;
        ui.mentionQuery = '';
        renderComposeAssistSlots();
      }
    });

    backdrop.querySelector('[data-ec="close"]').onclick = () => close();
    backdrop.querySelector('[data-ec="newgrp"]').onclick = () => openCreateGroup();
    backdrop.querySelector('[data-ec="reqbanner"]').onclick = () => openFriendsBackpackTab();
    backdrop.querySelectorAll('[data-ec-tab]').forEach((b) => {
      b.onclick = async () => {
        const targetTab = b.dataset.ecTab === 'group' ? 'group' : 'dm';
        ui.railTab = targetTab;
        renderRailAndHeader();
        await refreshSummary();
        if (ui.railTab !== targetTab || !ui.open) return;
        if (targetTab === 'dm') {
          if (ui.summary.dms && ui.summary.dms.length > 0) {
            await openDM(ui.summary.dms[0].publicHandle);
          } else {
            ui.activeChannel = null;
            ui.activeGroup = null;
            ui.messages = [];
            ui.subView = 'empty';
            renderDrawerBody();
          }
        } else {
          if (ui.summary.groups && ui.summary.groups.length > 0) {
            await openGroup(ui.summary.groups[0].groupId);
          } else {
            ui.activeChannel = null;
            ui.activeGroup = null;
            ui.messages = [];
            ui.subView = 'empty';
            renderDrawerBody();
          }
        }
      };
    });

    ui.mounted = true;
    updateLauncherVisibility();
    renderLauncher();
    restoreLauncherPosition();
  }

  function updateLauncherVisibility() {
    if (!ui.launcherEl) return;
    const show = canShowOnCurrentPage();
    ui.launcherEl.style.display = show ? 'inline-flex' : 'none';
    if (show) restoreLauncherPosition();
  }

  function renderLauncher() {
    if (!ui.launcherEl) return;
    updateLauncherVisibility();
    const en = isEnLang();
    const lbl = ui.launcherEl.querySelector('[data-ec-lbl]');
    const badge = ui.launcherEl.querySelector('[data-ec-badge]');
    if (lbl) lbl.textContent = en ? 'Chat' : '聊天';
    const total = (Number(ui.summary.totalUnread) || 0)
      + (Number(ui.summary.pendingRequestCount) || 0)
      + (Number(ui.summary.pendingGroupInviteCount) || 0);
    if (badge) {
      badge.textContent = total > 99 ? '99+' : String(total);
      badge.classList.toggle('is-zero', total <= 0);
    }
  }

  function openFriendsBackpackTab() {
    close();
    const BUI = global.GHIBLI_RPG && global.GHIBLI_RPG.BackpackUI;
    if (BUI && typeof BUI.openLite === 'function' && !/backpack\.html/i.test(String(location.pathname || ''))) {
      BUI.openLite({ tab: 'friends' });
      return;
    }
    const I18N = getI18N();
    const href = I18N && I18N.withLang ? I18N.withLang('backpack.html?tab=friends') : 'backpack.html?tab=friends';
    if (global.location) global.location.href = href;
  }

  function statusDotHtml(isOnline, en, handle = '') {
    const title = isOnline ? (en ? 'Online' : '在线') : (en ? 'Offline' : '离线');
    const hAttr = handle ? ` data-ec-status-handle="${esc(handle)}"` : '';
    return `<span class="ec-status-dot ${isOnline ? 'is-online' : 'is-offline'}"${hAttr} title="${title}" aria-label="${title}"></span>`;
  }

  function syncOnlineDotsInPane() {
    if (!ui.drawerEl || !ui.open) return;
    const en = isEnLang();
    const onlineByHandle = new Map();
    for (const d of (ui.summary.dms || [])) {
      if (d && d.publicHandle) onlineByHandle.set(d.publicHandle, Boolean(d.isOnline));
    }
    if (ui.activeGroup && Array.isArray(ui.activeGroup.members)) {
      for (const m of ui.activeGroup.members) {
        if (m && m.publicHandle) onlineByHandle.set(m.publicHandle, Boolean(m.isOnline));
      }
    }
    ui.drawerEl.querySelectorAll('[data-ec-status-handle]').forEach((dot) => {
      const h = dot.getAttribute('data-ec-status-handle');
      if (!h || !onlineByHandle.has(h)) return;
      const on = onlineByHandle.get(h);
      dot.classList.toggle('is-online', on);
      dot.classList.toggle('is-offline', !on);
      const t = on ? (en ? 'Online' : '在线') : (en ? 'Offline' : '离线');
      dot.title = t;
      dot.setAttribute('aria-label', t);
    });
    const dmStatusEl = ui.drawerEl.querySelector('[data-ec-dm-status]');
    if (dmStatusEl && ui.activeChannel && ui.activeChannel.type === 'dm') {
      const f = (ui.summary.dms || []).find((x) => x.publicHandle === ui.activeChannel.targetHandle);
      if (f) {
        dmStatusEl.textContent = f.isOnline ? (en ? 'Online' : '在线') : (en ? 'Offline' : '离线');
      }
    }
  }

  function renderRailAndHeader() {
    if (!ui.drawerEl) return;
    const en = isEnLang();
    const online = isOnlineChatMode();
    ui.drawerEl.querySelector('[data-ec="title"]').textContent = en ? '💬 Friends & Group Chat' : '💬 好友与群组聊天';
    ui.drawerEl.querySelector('[data-ec="mode"]').textContent = online ? (en ? '☁️ Online' : '☁️ 在线模式') : (en ? '🧪 Offline Demo' : '🧪 单机演示');
    ui.drawerEl.querySelector('[data-ec="newgrp"]').textContent = en ? '➕ New Group' : '➕ 建群';

    const dmUnread = (ui.summary.dms || []).reduce((s, d) => s + (d.unreadCount || 0), 0);
    const grpUnread = (ui.summary.groups || []).reduce((s, g) => s + (g.unreadCount || 0) + (g.isOwner ? (g.pendingInviteCount || 0) : 0), 0);

    const dmTab = ui.drawerEl.querySelector('[data-ec-tab="dm"]');
    const grpTab = ui.drawerEl.querySelector('[data-ec-tab="group"]');
    const fmtUnreadPill = (n) => (n > 0 ? `<span class="ec-unread">${n > 99 ? '99+' : n}</span>` : '');
    dmTab.innerHTML = `${en ? '💬 Friends' : '💬 好友'}${fmtUnreadPill(dmUnread)}`;
    grpTab.innerHTML = `${en ? '👥 Groups' : '👥 群聊'}${fmtUnreadPill(grpUnread)}`;
    dmTab.classList.toggle('is-active', ui.railTab === 'dm');
    grpTab.classList.toggle('is-active', ui.railTab === 'group');

    const reqBtn = ui.drawerEl.querySelector('[data-ec="reqbanner"]');
    const pend = Number(ui.summary.pendingRequestCount) || 0;
    if (pend > 0) {
      reqBtn.style.display = 'block';
      reqBtn.textContent = en ? `📬 ${pend} pending friend request(s) → Verify` : `📬 有 ${pend} 条好友申请待验证 → 点击处理`;
    } else {
      reqBtn.style.display = 'none';
    }

    const listEl = ui.drawerEl.querySelector('[data-ec="raillist"]');
    if (ui.railTab === 'dm') {
      const dms = ui.summary.dms || [];
      if (!dms.length) {
        if (online && !ui.summaryLoadedOnce) {
          if (ui.summaryError && !ui.summaryInflight) {
            listEl.innerHTML = `<div style="padding:12px;font-size:12px;opacity:0.8;line-height:1.5;">
              ${en ? 'Failed to load friends list.' : '好友列表加载失败，请重试。'}
              <div style="margin-top:8px;"><button type="button" class="ec-btn is-primary" data-ec-retry-summary>${en ? '🔄 Retry' : '🔄 点击重试'}</button></div>
            </div>`;
            const retryBtn = listEl.querySelector('[data-ec-retry-summary]');
            if (retryBtn) retryBtn.onclick = () => { refreshSummary().then(() => { if (ui.open) renderRailAndHeader(); }); };
            return;
          }
          listEl.innerHTML = `<div style="padding:12px;font-size:12px;opacity:0.7;line-height:1.5;">${en ? '⏳ Loading…' : '⏳ 正在加载列表…'}</div>`;
          return;
        }
        listEl.innerHTML = `<div style="padding:12px;font-size:12px;opacity:0.7;line-height:1.5;">
          ${en ? 'No mutual friends yet. Add & verify friends in Backpack → Friends!' : '暂无互为好友的小伙伴，请先在「背包 → 好友」中验证添加好友吧！'}
          <div style="margin-top:8px;"><button type="button" class="ec-btn is-primary" data-ec-go-friends>${en ? 'Open Friends' : '去好友列表'}</button></div>
        </div>`;
        const goBtn = listEl.querySelector('[data-ec-go-friends]');
        if (goBtn) goBtn.onclick = () => openFriendsBackpackTab();
        return;
      }
      listEl.innerHTML = dms.map((d) => {
        const active = ui.subView === 'thread' && ui.activeChannel && ui.activeChannel.type === 'dm' && ui.activeChannel.targetHandle === d.publicHandle;
        const msgPreview = d.lastMessage
          ? (d.lastMessage.recalled ? (en ? '[Message recalled]' : '[消息已撤回]') : d.lastMessage.content)
          : (en ? 'Say hello!' : '打个招呼吧~');
        const useRx = Boolean(d.lastReaction && d.lastReaction.createdAt >= ((d.lastMessage && d.lastMessage.createdAt) || 0));
        const preview = useRx
          ? (en ? `${d.lastReaction.actorNickname} reacted ${d.lastReaction.emoji}` : `${d.lastReaction.actorNickname} 回应了 ${d.lastReaction.emoji}`)
          : msgPreview;
        return `
          <button type="button" class="ec-channel-item ${active ? 'is-active' : ''}" data-ec-dm="${esc(d.publicHandle)}">
            <div class="ec-channel-top">
              <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;">${statusDotHtml(d.isOnline, en, d.publicHandle)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(d.nickname)}</span> <small style="opacity:0.65;">Lv.${d.level || 1}</small></span>
              ${d.unreadCount > 0 ? `<span class="ec-unread">${d.unreadCount}</span>` : ''}
            </div>
            <div class="ec-channel-sub">${esc(preview)}</div>
          </button>
        `;
      }).join('');
      listEl.querySelectorAll('[data-ec-dm]').forEach((b) => {
        b.onclick = () => openDM(b.dataset.ecDm);
      });
    } else {
      const groups = ui.summary.groups || [];
      if (!groups.length) {
        if (online && !ui.summaryLoadedOnce) {
          if (ui.summaryError && !ui.summaryInflight) {
            listEl.innerHTML = `<div style="padding:12px;font-size:12px;opacity:0.8;line-height:1.5;">
              ${en ? 'Failed to load groups.' : '群聊列表加载失败，请重试。'}
              <div style="margin-top:8px;"><button type="button" class="ec-btn is-primary" data-ec-retry-summary>${en ? '🔄 Retry' : '🔄 点击重试'}</button></div>
            </div>`;
            const retryBtn = listEl.querySelector('[data-ec-retry-summary]');
            if (retryBtn) retryBtn.onclick = () => { refreshSummary().then(() => { if (ui.open) renderRailAndHeader(); }); };
            return;
          }
          listEl.innerHTML = `<div style="padding:12px;font-size:12px;opacity:0.7;line-height:1.5;">${en ? '⏳ Loading…' : '⏳ 正在加载列表…'}</div>`;
          return;
        }
        listEl.innerHTML = `<div style="padding:12px;font-size:12px;opacity:0.7;line-height:1.5;">
          ${en ? 'No groups yet. Create a friend group (up to 20 mutual friends)!' : '还没有加入任何群聊，快创建一个好友群（最多 20 人）吧！'}
        </div>`;
        return;
      }
      listEl.innerHTML = groups.map((g) => {
        const active = (ui.subView === 'thread' || ui.subView === 'manage_group' || ui.subView === 'invite_group') && ui.activeChannel && ui.activeChannel.type === 'group' && ui.activeChannel.groupId === g.groupId;
        const previewText = g.lastMessage
          ? (g.lastMessage.recalled ? (en ? '[Message recalled]' : '[消息已撤回]') : g.lastMessage.content)
          : '';
        const msgPreview = g.lastMessage ? `${g.lastMessage.senderNickname}: ${previewText}` : (en ? 'Group created' : '群聊已创建');
        const useRx = Boolean(g.lastReaction && g.lastReaction.createdAt >= ((g.lastMessage && g.lastMessage.createdAt) || 0));
        const preview = useRx
          ? (en ? `${g.lastReaction.actorNickname} reacted ${g.lastReaction.emoji}` : `${g.lastReaction.actorNickname} 回应了 ${g.lastReaction.emoji}`)
          : msgPreview;
        const gBadge = (g.unreadCount || 0) + (g.isOwner ? (g.pendingInviteCount || 0) : 0);
        const mentionBadge = (Number(g.unreadMentionCount) || 0) > 0
          ? `<span class="ec-mention-pill">${en ? '@You' : '@有人@你'}</span>`
          : '';
        return `
          <button type="button" class="ec-channel-item ${active ? 'is-active' : ''}" data-ec-grp="${esc(g.groupId)}">
            <div class="ec-channel-top">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">👥 ${esc(g.name)}</span>
              <span style="display:inline-flex;align-items:center;gap:4px;">
                ${mentionBadge}
                <small style="opacity:0.68;">${g.memberCount}/${g.maxMembers || MAX_GROUP_MEMBERS}</small>
                ${gBadge > 0 ? `<span class="ec-unread">${gBadge}</span>` : ''}
              </span>
            </div>
            <div class="ec-channel-sub">${esc(preview)}</div>
          </button>
        `;
      }).join('');
      listEl.querySelectorAll('[data-ec-grp]').forEach((b) => {
        b.onclick = () => openGroup(b.dataset.ecGrp);
      });
    }
  }

  function formatTime(ts) {
    if (!ts) return '';
    try {
      const d = new Date(Number(ts));
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch (_) {
      return '';
    }
  }

  function escapeRegExp(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function formatBubbleContent(content, mentions) {
    const escaped = esc(content);
    if (!Array.isArray(mentions) || !mentions.length) return escaped;
    const patterns = Array.from(new Set(
      mentions
        .map((m) => String((m && m.nickname) || '').trim())
        .filter(Boolean)
    )).sort((a, b) => b.length - a.length)
      .map((nick) => '@' + escapeRegExp(esc(nick)));
    if (!patterns.length) return escaped;
    const rx = new RegExp(`(${patterns.join('|')})`, 'gi');
    return escaped.replace(rx, (hit) => `<span class="ec-mention-tag">${hit}</span>`);
  }

  function getGroupMentionCandidates(query = '') {
    if (!ui.activeChannel || ui.activeChannel.type !== 'group' || !ui.activeGroup) return [];
    const selfHandle = (ui.summary && ui.summary.selfHandle) || (getStore()?.getState?.().publicHandle) || '';
    const q = String(query || '').trim().toLowerCase();
    return (ui.activeGroup.members || []).filter((m) => {
      if (!m || !m.publicHandle || m.publicHandle === selfHandle) return false;
      if (!q) return true;
      return String(m.nickname || '').toLowerCase().includes(q);
    });
  }

  function renderComposeAssistSlots() {
    if (!ui.drawerEl || ui.subView !== 'thread') return;
    const en = isEnLang();
    const replySlot = ui.drawerEl.querySelector('[data-ec="replyslot"]');
    if (replySlot) {
      if (ui.replyTo) {
        const ex = ui.replyTo.excerpt || '';
        replySlot.innerHTML = `
          <div class="ec-quote-draft">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              ↩ ${en ? 'Replying to' : '回复'} <b>${esc(ui.replyTo.senderNickname)}</b>: ${esc(ex.slice(0, 56))}
            </span>
            <button type="button" class="ec-act-btn" data-ec-reply-cancel title="${en ? 'Cancel quote' : '取消引用'}">✕</button>
          </div>
        `;
        const cancelBtn = replySlot.querySelector('[data-ec-reply-cancel]');
        if (cancelBtn) {
          cancelBtn.onclick = () => {
            ui.replyTo = null;
            renderComposeAssistSlots();
          };
        }
      } else {
        replySlot.innerHTML = '';
      }
    }

    const mentionSlot = ui.drawerEl.querySelector('[data-ec="mentionslot"]');
    if (mentionSlot) {
      if (ui.showMentionPicker && ui.activeChannel && ui.activeChannel.type === 'group') {
        const cands = getGroupMentionCandidates(ui.mentionQuery);
        mentionSlot.innerHTML = `
          <div class="ec-mention-tray">
            <span style="font-size:11px;opacity:0.7;margin-right:2px;">@${en ? 'Mention:' : '提醒群友:'}</span>
            ${cands.length === 0
              ? `<span style="font-size:11.5px;opacity:0.65;">${en ? 'No matching group member' : '没有匹配的群成员'}</span>`
              : cands.map((m) => `
                  <button type="button" class="ec-mention-opt" data-ec-mention-handle="${esc(m.publicHandle)}" data-ec-mention-name="${esc(m.nickname)}">
                    ${statusDotHtml(m.isOnline, en, m.publicHandle)}<span>@${esc(m.nickname)}</span>
                  </button>
                `).join('')}
          </div>
        `;
        mentionSlot.querySelectorAll('[data-ec-mention-handle]').forEach((b) => {
          b.onclick = () => {
            const handle = b.dataset.ecMentionHandle;
            const nick = b.dataset.ecMentionName || '';
            const inp = ui.drawerEl && ui.drawerEl.querySelector('[data-ec="msginput"]');
            if (inp && nick) {
              const val = inp.value || '';
              const pos = inp.selectionStart != null ? inp.selectionStart : val.length;
              const before = val.slice(0, pos);
              const after = val.slice(pos);
              const atMatch = before.match(/@([^\s@]{0,24})$/);
              const nextBefore = atMatch
                ? before.slice(0, before.length - atMatch[0].length) + `@${nick} `
                : before + `@${nick} `;
              inp.value = nextBefore + after;
              const newPos = nextBefore.length;
              inp.focus();
              if (typeof inp.setSelectionRange === 'function') inp.setSelectionRange(newPos, newPos);
            }
            if (handle) ui.pendingMentionHandles.add(handle);
            ui.showMentionPicker = false;
            ui.mentionQuery = '';
            renderComposeAssistSlots();
          };
        });
      } else {
        mentionSlot.innerHTML = '';
      }
    }
  }

  function renderMessagesList(shouldFollow = false, forceBottom = false) {
    if (!ui.drawerEl || ui.subView !== 'thread') return;
    const feed = ui.drawerEl.querySelector('[data-ec="feed"]');
    if (!feed) return;
    const en = isEnLang();
    if (!ui.messages.length) {
      if (ui.threadLoading) {
        feed.innerHTML = `<div style="margin:auto;text-align:center;font-size:12.5px;opacity:0.72;">
          ${en ? '⏳ Loading messages…' : '⏳ 正在加载消息…'}
        </div>`;
        return;
      }
      if (ui.threadError) {
        feed.innerHTML = `<div style="margin:auto;text-align:center;font-size:12.5px;opacity:0.85;display:flex;flex-direction:column;align-items:center;gap:8px;">
          <span>${en ? 'Failed to load messages. Please try again.' : '消息加载失败，请点击重试。'}</span>
          <button type="button" class="ec-btn is-primary" data-ec-retry-thread>${en ? '🔄 Retry' : '🔄 点击重试'}</button>
        </div>`;
        const retryBtn = feed.querySelector('[data-ec-retry-thread]');
        if (retryBtn) retryBtn.onclick = () => loadThreadMessages(false);
        return;
      }
      feed.innerHTML = `<div style="margin:auto;text-align:center;font-size:12.5px;opacity:0.65;">
        ${en ? 'No messages yet — send a quick phrase or say hi! 👋' : '还没有消息哦，发句快捷问候或表情开启对话吧！👋'}
      </div>`;
      return;
    }
    const nearBottom = (feed.scrollHeight - feed.scrollTop - feed.clientHeight) < 80;
    const prevScrollTop = feed.scrollTop;
    const selfHandle = (ui.summary && ui.summary.selfHandle) || (getStore()?.getState?.().publicHandle) || '';
    const now = Date.now();

    feed.innerHTML = ui.messages.map((m) => {
      if (m.kind === 'system') {
        return `<div class="ec-msg-row is-sys" data-ec-msg-id="${m.id}"><div class="ec-bubble">${esc(m.content)}</div></div>`;
      }
      const cls = m.isSelf ? 'is-self' : 'is-peer';
      if (m.recalled) {
        const who = m.isSelf ? (en ? 'You' : '你') : esc(m.senderNickname);
        return `
          <div class="ec-msg-row ${cls} is-recalled" data-ec-msg-id="${m.id}">
            <div class="ec-msg-head">
              <div class="ec-msg-meta">${esc(m.senderNickname)} · ${formatTime(m.createdAt)}</div>
              <div class="ec-msg-actions">
                <button type="button" class="ec-act-btn" data-ec-act-delete="${m.id}" title="${en ? 'Delete for me' : '删除（仅自己不可见）'}">🗑️</button>
              </div>
            </div>
            <div class="ec-bubble">${en ? `${who} recalled a message` : `${who} 撤回了一条消息`}</div>
          </div>
        `;
      }
      const mentionsSelf = !m.isSelf && Array.isArray(m.mentions) && m.mentions.some((x) => x && x.handle === selfHandle);
      const canRecall = Boolean(m.isSelf && m.createdAt && (now - Number(m.createdAt)) <= CHAT_RECALL_WINDOW_MS);
      const quoteHtml = (m.replyTo && m.replyTo.id)
        ? `<button type="button" class="ec-quote-box" data-ec-jump-msg="${m.replyTo.id}">
             <b>${esc(m.replyTo.senderNickname)}</b>: ${esc(m.replyTo.excerpt === '[Recalled]' ? (en ? '[Message recalled]' : '[原消息已撤回]') : (m.replyTo.excerpt || ''))}
           </button>`
        : '';
      const pickerHtml = ui.openReactMsgId === m.id
        ? `<div class="ec-react-picker">${REACTION_EMOJIS.map((em) => `<button type="button" class="ec-emoji-btn" style="padding:2px 6px;font-size:15px;" data-ec-react-pick="${m.id}" data-ec-react-emoji="${em}">${em}</button>`).join('')}</div>`
        : '';
      const reactionsHtml = (Array.isArray(m.reactions) && m.reactions.length > 0)
        ? `<div class="ec-reactions">${m.reactions.map((rx) => {
            const title = Array.isArray(rx.names) && rx.names.length ? rx.names.join(', ') : '';
            return `<button type="button" class="ec-react-chip ${rx.reactedByMe ? 'is-mine' : ''}" data-ec-react-chip="${m.id}" data-ec-react-emoji="${esc(rx.emoji)}" title="${esc(title)}">${esc(rx.emoji)} <span>${rx.count}</span></button>`;
          }).join('')}</div>`
        : '';
      return `
        <div class="ec-msg-row ${cls}${mentionsSelf ? ' is-mentioned' : ''}" data-ec-msg-id="${m.id}">
          <div class="ec-msg-head">
            <div class="ec-msg-meta">${esc(m.senderNickname)} · Lv.${m.senderLevel || 1} · ${formatTime(m.createdAt)}</div>
            <div class="ec-msg-actions">
              <button type="button" class="ec-act-btn" data-ec-act-react="${m.id}" title="${en ? 'React' : '表情回应'}">😊+</button>
              <button type="button" class="ec-act-btn" data-ec-act-quote="${m.id}" title="${en ? 'Quote reply' : '引用回复'}">↩</button>
              ${canRecall ? `<button type="button" class="ec-act-btn" data-ec-act-recall="${m.id}" title="${en ? 'Recall (within 5m)' : '撤回（5分钟内）'}">↶ ${en ? 'Recall' : '撤回'}</button>` : ''}
              <button type="button" class="ec-act-btn" data-ec-act-delete="${m.id}" title="${en ? 'Delete for me' : '删除（仅自己不可见）'}">🗑️</button>
            </div>
          </div>
          <div class="ec-bubble">${quoteHtml}${formatBubbleContent(m.content, m.mentions)}</div>
          ${pickerHtml}
          ${reactionsHtml}
        </div>
      `;
    }).join('');

    feed.querySelectorAll('[data-ec-act-react]').forEach((b) => {
      b.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const id = Number(b.dataset.ecActReact);
        ui.openReactMsgId = ui.openReactMsgId === id ? 0 : id;
        renderMessagesList(false, false);
      };
    });
    feed.querySelectorAll('[data-ec-react-pick]').forEach((b) => {
      b.onclick = () => toggleReaction(Number(b.dataset.ecReactPick), b.dataset.ecReactEmoji);
    });
    feed.querySelectorAll('[data-ec-react-chip]').forEach((b) => {
      b.onclick = () => toggleReaction(Number(b.dataset.ecReactChip), b.dataset.ecReactEmoji);
    });
    feed.querySelectorAll('[data-ec-act-quote]').forEach((b) => {
      b.onclick = () => {
        const id = Number(b.dataset.ecActQuote);
        const msg = ui.messages.find((x) => x.id === id);
        if (!msg || msg.recalled) return;
        ui.replyTo = {
          id: msg.id,
          senderNickname: msg.senderNickname || '',
          excerpt: String(msg.content || '').slice(0, 64)
        };
        ui.openReactMsgId = 0;
        renderComposeAssistSlots();
        const inp = ui.drawerEl && ui.drawerEl.querySelector('[data-ec="msginput"]');
        if (inp) inp.focus();
      };
    });
    feed.querySelectorAll('[data-ec-act-recall]').forEach((b) => {
      b.onclick = () => recallMessage(Number(b.dataset.ecActRecall));
    });
    feed.querySelectorAll('[data-ec-act-delete]').forEach((b) => {
      b.onclick = () => deleteMessage(Number(b.dataset.ecActDelete));
    });
    feed.querySelectorAll('[data-ec-jump-msg]').forEach((b) => {
      b.onclick = () => {
        const targetId = Number(b.dataset.ecJumpMsg);
        const row = feed.querySelector(`[data-ec-msg-id="${targetId}"]`);
        if (!row) {
          showToast(en ? 'Original message is older than the visible history.' : '原消息较早，未在当前加载记录中。');
          return;
        }
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        row.classList.add('is-flash');
        setTimeout(() => row.classList.remove('is-flash'), 1500);
      };
    });

    if (forceBottom || (shouldFollow && nearBottom)) {
      feed.scrollTop = feed.scrollHeight;
    } else {
      feed.scrollTop = prevScrollTop;
    }
  }

  function renderDrawerBody() {
    if (!ui.drawerEl) return;
    renderRailAndHeader();
    const pane = ui.drawerEl.querySelector('[data-ec="pane"]');
    const en = isEnLang();
    const Filter = getFilter();

    if (ui.subView === 'create_group') {
      const friends = ui.summary.dms || [];
      const selectedCount = ui.selectedCreateHandles.size;
      const totalCount = 1 + selectedCount;
      pane.innerHTML = `
        <div class="ec-pane-head">
          <b>👥 ${en ? 'Create Friend Group (Max 20)' : '创建好友群聊（上限 20 人）'}</b>
          <button type="button" class="ec-btn" data-ec-cg-cancel>${en ? 'Cancel' : '取消'}</button>
        </div>
        <div class="ec-safety-bar">🛡️ ${en ? 'Only your mutual friends can be invited. Never put Secret Codes in group names.' : '仅限邀请你自己的互为好友入群，严禁在群名中填入密令。'}</div>
        <div class="ec-form-body">
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">${en ? 'Group Name (2–24 chars)' : '群聊名称（2–24 字）'}</div>
            <input type="text" class="ec-input" style="width:100%;" data-ec-cg-name maxlength="24" placeholder="${en ? 'e.g. Candy Boss Squad' : '例如：糖果打Boss小分队'}" />
          </div>
          <div style="font-size:12px;font-weight:700;">
            ${en
              ? `Invite Mutual Friends (${selectedCount} / 19 selected · Total ${totalCount} / ${MAX_GROUP_MEMBERS})`
              : `邀请互为好友（已选 ${selectedCount} / 19 位 · 连同自己共 ${totalCount} / ${MAX_GROUP_MEMBERS} 人）`}
          </div>
          ${friends.length === 0
            ? `<div style="font-size:12px;opacity:0.7;">${en ? 'No mutual friends available to invite yet.' : '暂无互为好友的小伙伴可邀请。'}</div>`
            : `<div class="ec-check-list">
                ${friends.map((f) => {
                  const checked = ui.selectedCreateHandles.has(f.publicHandle);
                  const disabled = !checked && totalCount >= MAX_GROUP_MEMBERS;
                  return `
                    <label class="ec-check-item">
                      <input type="checkbox" data-ec-cg-pick="${esc(f.publicHandle)}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
                      <span style="display:inline-flex;align-items:center;gap:6px;">${statusDotHtml(f.isOnline, en, f.publicHandle)}<span>${esc(f.nickname)}</span> <small style="opacity:0.65;">Lv.${f.level || 1}</small></span>
                    </label>
                  `;
                }).join('')}
              </div>`}
          <div style="margin-top:auto;display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" class="ec-btn is-primary" data-ec-cg-submit>${en ? 'Create Group' : '确认创建'}</button>
          </div>
        </div>
      `;
      pane.querySelector('[data-ec-cg-cancel]').onclick = () => {
        ui.subView = ui.activeChannel ? 'thread' : 'empty';
        renderDrawerBody();
      };
      pane.querySelectorAll('[data-ec-cg-pick]').forEach((cb) => {
        cb.onchange = () => {
          const h = cb.dataset.ecCgPick;
          if (cb.checked) {
            if (1 + ui.selectedCreateHandles.size >= MAX_GROUP_MEMBERS) {
              cb.checked = false;
              showToast(mapChatError('GROUP_FULL'));
              return;
            }
            ui.selectedCreateHandles.add(h);
          } else {
            ui.selectedCreateHandles.delete(h);
          }
          const nameVal = pane.querySelector('[data-ec-cg-name]').value;
          renderDrawerBody();
          const newInp = pane.querySelector('[data-ec-cg-name]');
          if (newInp) newInp.value = nameVal;
        };
      });
      pane.querySelector('[data-ec-cg-submit]').onclick = async () => {
        const nameVal = pane.querySelector('[data-ec-cg-name]').value;
        await createGroup(nameVal, Array.from(ui.selectedCreateHandles));
      };
      return;
    }

    if (ui.subView === 'invite_group' && ui.activeGroup) {
      const g = ui.activeGroup;
      const memberHandles = new Set((g.members || []).map((m) => m.publicHandle));
      const pendingHandles = new Set((g.pendingInvites || []).map((r) => r.inviteeHandle));
      const invitableFriends = (ui.summary.dms || []).filter((f) => !memberHandles.has(f.publicHandle) && !pendingHandles.has(f.publicHandle));
      const remainingSlots = Math.max(0, (g.maxMembers || MAX_GROUP_MEMBERS) - (g.memberCount || 0));
      const pendingList = Array.isArray(g.pendingInvites) ? g.pendingInvites : [];

      pane.innerHTML = `
        <div class="ec-pane-head">
          <b>➕ ${en ? `Invite Friends to "${esc(g.name)}"` : `邀请好友加入「${esc(g.name)}」`} (${g.memberCount}/${g.maxMembers || MAX_GROUP_MEMBERS})</b>
          <button type="button" class="ec-btn" data-ec-ig-back>← ${en ? 'Back to Chat' : '返回聊天'}</button>
        </div>
        <div class="ec-safety-bar">🛡️ ${g.isOwner
          ? (en ? `Group Owner: selected mutual friends join directly (max ${MAX_GROUP_MEMBERS}).` : `你是群主：所选互为好友将直接加入群聊（上限 ${MAX_GROUP_MEMBERS} 人）。`)
          : (en ? `Group Member: invites require the group owner’s approval before joining.` : `你是群友：拉入的好友需等待群主同意后才正式入群。`)}</div>
        <div class="ec-form-body">
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">
              ${en
                ? `Select Mutual Friends (${remainingSlots} slots left)`
                : `选择互为好友（还可加入 ${remainingSlots} 人）`}
            </div>
            ${remainingSlots <= 0
              ? `<div style="font-size:12px;opacity:0.7;">${en ? 'Group is full (20/20).' : '群聊已满 20 人，无法继续拉人。'}</div>`
              : invitableFriends.length === 0
                ? `<div style="font-size:12px;opacity:0.7;">${en ? 'No more mutual friends available to invite right now.' : '暂无可邀请的互为好友（可能已在群内或等待审批中）。'}</div>`
                : `<div class="ec-check-list">
                    ${invitableFriends.map((f) => {
                      const checked = ui.selectedInviteHandles.has(f.publicHandle);
                      const disabled = !checked && ui.selectedInviteHandles.size >= remainingSlots;
                      return `
                        <label class="ec-check-item">
                          <input type="checkbox" data-ec-ig-pick="${esc(f.publicHandle)}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
                          <span style="display:inline-flex;align-items:center;gap:6px;">${statusDotHtml(f.isOnline, en, f.publicHandle)}<span>${esc(f.nickname)}</span> <small style="opacity:0.65;">Lv.${f.level || 1}</small></span>
                        </label>
                      `;
                    }).join('')}
                  </div>
                  <div style="margin-top:8px;">
                    <button type="button" class="ec-btn is-primary" data-ec-ig-submit ${ui.selectedInviteHandles.size === 0 ? 'disabled' : ''}>
                      ${g.isOwner
                        ? (en ? '➕ Add Selected Friends' : '➕ 直接拉入群聊')
                        : (en ? '📨 Request Owner Approval' : '📨 提交群主审批')}
                    </button>
                  </div>`}
          </div>
          ${pendingList.length > 0 ? `
            <div style="padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);">
              <div style="font-size:12px;font-weight:700;margin-bottom:6px;">
                📬 ${g.isOwner
                  ? (en ? `Pending Join Requests (${pendingList.length})` : `待审批入群申请 (${pendingList.length})`)
                  : (en ? `My Pending Invite Requests (${pendingList.length})` : `我发起的待审批申请 (${pendingList.length})`)}
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${pendingList.map((r) => `
                  <div class="ec-check-item" style="justify-content:space-between;cursor:default;">
                    <span>
                      <b>${esc(r.inviteeNickname)}</b> <small style="opacity:0.65;">Lv.${r.inviteeLevel || 1}</small>
                      <small style="opacity:0.72;"> · ${en ? `invited by ${esc(r.inviterNickname)}` : `由 ${esc(r.inviterNickname)} 邀请`}</small>
                    </span>
                    <span style="display:inline-flex;gap:5px;">
                      ${g.isOwner
                        ? `<button type="button" class="ec-btn is-primary" style="padding:3px 8px;font-size:11px;" data-ec-ig-approve="${esc(r.requestId)}">${en ? '✓ Approve' : '✓ 同意'}</button>
                           <button type="button" class="ec-btn is-danger" style="padding:3px 8px;font-size:11px;" data-ec-ig-reject="${esc(r.requestId)}">${en ? '✕ Decline' : '✕ 拒绝'}</button>`
                        : `<span style="font-size:11px;opacity:0.75;align-self:center;">⏳ ${en ? 'Pending' : '待审批'}</span>
                           <button type="button" class="ec-btn" style="padding:3px 8px;font-size:11px;" data-ec-ig-cancel="${esc(r.requestId)}">${en ? 'Cancel' : '撤回'}</button>`}
                    </span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
      pane.querySelector('[data-ec-ig-back]').onclick = () => {
        ui.subView = 'thread';
        renderDrawerBody();
        loadThreadMessages(false);
      };
      pane.querySelectorAll('[data-ec-ig-pick]').forEach((cb) => {
        cb.onchange = () => {
          const h = cb.dataset.ecIgPick;
          if (cb.checked) {
            if (ui.selectedInviteHandles.size >= remainingSlots) {
              cb.checked = false;
              showToast(mapChatError('GROUP_FULL'));
              return;
            }
            ui.selectedInviteHandles.add(h);
          } else {
            ui.selectedInviteHandles.delete(h);
          }
          renderDrawerBody();
        };
      });
      const subBtn = pane.querySelector('[data-ec-ig-submit]');
      if (subBtn) {
        subBtn.onclick = () => inviteMembersToActiveGroup(Array.from(ui.selectedInviteHandles));
      }
      pane.querySelectorAll('[data-ec-ig-approve]').forEach((b) => {
        b.onclick = () => reviewGroupInvite(b.dataset.ecIgApprove, 'approve');
      });
      pane.querySelectorAll('[data-ec-ig-reject]').forEach((b) => {
        b.onclick = () => reviewGroupInvite(b.dataset.ecIgReject, 'reject');
      });
      pane.querySelectorAll('[data-ec-ig-cancel]').forEach((b) => {
        b.onclick = () => cancelGroupInvite(b.dataset.ecIgCancel);
      });
      return;
    }

    if (ui.subView === 'manage_group' && ui.activeGroup) {
      const g = ui.activeGroup;
      const memberHandles = new Set((g.members || []).map((m) => m.publicHandle));
      const pendingHandles = new Set((g.pendingInvites || []).map((r) => r.inviteeHandle));
      const invitableFriends = (ui.summary.dms || []).filter((f) => !memberHandles.has(f.publicHandle) && !pendingHandles.has(f.publicHandle));
      const remainingSlots = Math.max(0, (g.maxMembers || MAX_GROUP_MEMBERS) - (g.memberCount || 0));
      const pendingList = Array.isArray(g.pendingInvites) ? g.pendingInvites : [];
      pane.innerHTML = `
        <div class="ec-pane-head">
          <b>⚙️ ${esc(g.name)} (${g.memberCount}/${g.maxMembers || MAX_GROUP_MEMBERS})</b>
          <button type="button" class="ec-btn" data-ec-mg-back>← ${en ? 'Back to Chat' : '返回聊天'}</button>
        </div>
        <div class="ec-safety-bar">🛡️ ${en ? `Only mutual friends can be invited · Cap ${MAX_GROUP_MEMBERS} members.` : `仅可邀请自己的互为好友入群 · 群上限 ${MAX_GROUP_MEMBERS} 人。`}</div>
        <div class="ec-form-body">
          ${g.isOwner ? `
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="text" class="ec-input" data-ec-mg-name maxlength="24" value="${esc(g.name)}" />
              <button type="button" class="ec-btn is-primary" data-ec-mg-rename>${en ? 'Rename' : '改群名'}</button>
            </div>
          ` : ''}
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">${en ? `Members (${g.memberCount}/${g.maxMembers || MAX_GROUP_MEMBERS})` : `群成员 (${g.memberCount}/${g.maxMembers || MAX_GROUP_MEMBERS})`}</div>
            <div class="ec-check-list">
              ${(g.members || []).map((m) => `
                <div class="ec-check-item" style="justify-content:space-between;cursor:default;">
                  <span style="display:inline-flex;align-items:center;gap:6px;">${statusDotHtml(m.isOnline, en, m.publicHandle)}<span>${m.role === 'owner' ? '👑 ' : ''}${esc(m.nickname)}</span> <small style="opacity:0.65;">Lv.${m.level || 1}</small></span>
                  ${(g.isOwner && m.role !== 'owner')
                    ? `<span style="display:inline-flex;gap:5px;flex-shrink:0;">
                         <button type="button" class="ec-btn" style="padding:2px 6px;font-size:11px;" data-ec-mg-transfer="${esc(m.publicHandle)}" data-ec-mg-transfer-name="${esc(m.nickname)}">${en ? '👑 Make Owner' : '👑 移交群主'}</button>
                         <button type="button" class="ec-btn is-danger" style="padding:2px 6px;font-size:11px;" data-ec-mg-kick="${esc(m.publicHandle)}">${en ? 'Remove' : '移出'}</button>
                       </span>`
                    : ''}
                </div>
              `).join('')}
            </div>
          </div>
          ${pendingList.length > 0 ? `
            <div>
              <div style="font-size:12px;font-weight:700;margin-bottom:6px;">
                📬 ${g.isOwner
                  ? (en ? `Pending Join Requests (${pendingList.length})` : `待群主审批的入群申请 (${pendingList.length})`)
                  : (en ? `My Pending Invite Requests (${pendingList.length})` : `我提交的待审批申请 (${pendingList.length})`)}
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${pendingList.map((r) => `
                  <div class="ec-check-item" style="justify-content:space-between;cursor:default;">
                    <span>
                      <b>${esc(r.inviteeNickname)}</b> <small style="opacity:0.65;">Lv.${r.inviteeLevel || 1}</small>
                      <small style="opacity:0.72;"> · ${en ? `invited by ${esc(r.inviterNickname)}` : `由 ${esc(r.inviterNickname)} 邀请`}</small>
                    </span>
                    <span style="display:inline-flex;gap:5px;">
                      ${g.isOwner
                        ? `<button type="button" class="ec-btn is-primary" style="padding:3px 8px;font-size:11px;" data-ec-mg-approve="${esc(r.requestId)}">${en ? '✓ Approve' : '✓ 同意'}</button>
                           <button type="button" class="ec-btn is-danger" style="padding:3px 8px;font-size:11px;" data-ec-mg-reject="${esc(r.requestId)}">${en ? '✕ Decline' : '✕ 拒绝'}</button>`
                        : `<span style="font-size:11px;opacity:0.75;align-self:center;">⏳ ${en ? 'Pending' : '待审批'}</span>
                           <button type="button" class="ec-btn" style="padding:3px 8px;font-size:11px;" data-ec-mg-cancel="${esc(r.requestId)}">${en ? 'Cancel' : '撤回'}</button>`}
                    </span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">
              ${en
                ? `Invite Mutual Friends (${remainingSlots} slots left)`
                : `邀请互为好友入群（还可邀请 ${remainingSlots} 人）`}
            </div>
            ${remainingSlots <= 0
              ? `<div style="font-size:12px;opacity:0.7;">${en ? 'Group is full (20/20).' : '群聊已满 20 人，无法继续邀请。'}</div>`
              : invitableFriends.length === 0
                ? `<div style="font-size:12px;opacity:0.7;">${en ? 'All your mutual friends are already in this group or pending!' : '你所有的互为好友都已在群内或等待审批中！'}</div>`
                : `<div class="ec-check-list">
                    ${invitableFriends.map((f) => {
                      const checked = ui.selectedInviteHandles.has(f.publicHandle);
                      const disabled = !checked && ui.selectedInviteHandles.size >= remainingSlots;
                      return `
                        <label class="ec-check-item">
                          <input type="checkbox" data-ec-mg-inv="${esc(f.publicHandle)}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
                          <span style="display:inline-flex;align-items:center;gap:6px;">${statusDotHtml(f.isOnline, en, f.publicHandle)}<span>${esc(f.nickname)}</span> <small style="opacity:0.65;">Lv.${f.level || 1}</small></span>
                        </label>
                      `;
                    }).join('')}
                  </div>
                  <div style="margin-top:8px;">
                    <button type="button" class="ec-btn is-primary" data-ec-mg-invite-go ${ui.selectedInviteHandles.size === 0 ? 'disabled' : ''}>
                      ${g.isOwner ? (en ? '➕ Add Selected' : '➕ 直接拉入群聊') : (en ? '📨 Request Approval' : '📨 提交群主审批')}
                    </button>
                  </div>`}
          </div>
          <div style="margin-top:auto;display:flex;gap:8px;align-items:center;justify-content:flex-end;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);">
            ${g.isOwner
              ? `<span style="font-size:11.5px;opacity:0.75;margin-right:auto;align-self:center;">${en ? 'Transfer ownership to another member before leaving.' : '群主需先移交群主给其他成员后才可退群。'}</span>
                 <button type="button" class="ec-btn is-danger" data-ec-mg-dissolve>${en ? 'Dissolve Group' : '解散群聊'}</button>`
              : `<button type="button" class="ec-btn is-danger" data-ec-mg-leave>${en ? 'Leave Group' : '退出群聊'}</button>`}
          </div>
        </div>
      `;
      pane.querySelector('[data-ec-mg-back]').onclick = () => {
        ui.subView = 'thread';
        renderDrawerBody();
        loadThreadMessages(false);
      };
      const renameBtn = pane.querySelector('[data-ec-mg-rename]');
      if (renameBtn) {
        renameBtn.onclick = () => renameActiveGroup(pane.querySelector('[data-ec-mg-name]').value);
      }
      pane.querySelectorAll('[data-ec-mg-transfer]').forEach((b) => {
        b.onclick = () => transferGroupOwner(b.dataset.ecMgTransfer, b.dataset.ecMgTransferName || '');
      });
      pane.querySelectorAll('[data-ec-mg-kick]').forEach((b) => {
        b.onclick = () => kickGroupMember(b.dataset.ecMgKick);
      });
      pane.querySelectorAll('[data-ec-mg-approve]').forEach((b) => {
        b.onclick = () => reviewGroupInvite(b.dataset.ecMgApprove, 'approve');
      });
      pane.querySelectorAll('[data-ec-mg-reject]').forEach((b) => {
        b.onclick = () => reviewGroupInvite(b.dataset.ecMgReject, 'reject');
      });
      pane.querySelectorAll('[data-ec-mg-cancel]').forEach((b) => {
        b.onclick = () => cancelGroupInvite(b.dataset.ecMgCancel);
      });
      pane.querySelectorAll('[data-ec-mg-inv]').forEach((cb) => {
        cb.onchange = () => {
          const h = cb.dataset.ecMgInv;
          if (cb.checked) {
            if (ui.selectedInviteHandles.size >= remainingSlots) {
              cb.checked = false;
              showToast(mapChatError('GROUP_FULL'));
              return;
            }
            ui.selectedInviteHandles.add(h);
          } else {
            ui.selectedInviteHandles.delete(h);
          }
          renderDrawerBody();
        };
      });
      const invGo = pane.querySelector('[data-ec-mg-invite-go]');
      if (invGo) {
        invGo.onclick = () => inviteMembersToActiveGroup(Array.from(ui.selectedInviteHandles));
      }
      const leaveBtn = pane.querySelector('[data-ec-mg-leave]');
      if (leaveBtn) leaveBtn.onclick = () => leaveOrDissolveGroup('leave_group');
      const disBtn = pane.querySelector('[data-ec-mg-dissolve]');
      if (disBtn) disBtn.onclick = () => leaveOrDissolveGroup('dissolve_group');
      return;
    }

    if (ui.subView !== 'thread' || !ui.activeChannel) {
      pane.innerHTML = `
        <div class="ec-safety-bar">🛡️ ${en ? 'Mutual friends only · No secret codes · Filter active · Auto-deleted after 90 days' : '仅限互为好友 · 严禁泄露密令 · 文明过滤保护中 · 记录保留 90 天超期自动删除'}</div>
        <div style="margin:auto;padding:20px;text-align:center;max-width:340px;opacity:0.8;font-size:13px;line-height:1.6;">
          ${en
            ? 'Select a mutual friend or group on the left to start chatting, or click <b>➕ New Group</b> to create a friend group (up to 20 members)!'
            : '在左侧选择一位互为好友的小伙伴或群聊即可开始聊天，也可以点击右上角 <b>➕ 建群</b> 创建一个最多 20 人的好友群！'}
        </div>
      `;
      return;
    }

    let headTitle = '';
    let rightActionHtml = '';
    if (ui.activeChannel.type === 'dm') {
      const f = (ui.summary.dms || []).find((x) => x.publicHandle === ui.activeChannel.targetHandle);
      headTitle = f
        ? `<span style="display:inline-flex;align-items:center;gap:6px;">${statusDotHtml(f.isOnline, en, f.publicHandle)}<span>${esc(f.nickname)}</span> <small style="opacity:0.68;">Lv.${f.level || 1} · <span data-ec-dm-status>${f.isOnline ? (en ? 'Online' : '在线') : (en ? 'Offline' : '离线')}</span></small></span>`
        : '💬 Chat';
    } else {
      const g = ui.activeGroup || (ui.summary.groups || []).find((x) => x.groupId === ui.activeChannel.groupId);
      headTitle = g
        ? `👥 ${esc(g.name)} <small style="opacity:0.68;">(${g.memberCount}/${g.maxMembers || MAX_GROUP_MEMBERS})</small>`
        : '👥 Group';
      if (g) {
        const pendCnt = g.isOwner ? (Number(g.pendingInviteCount) || 0) : 0;
        const pendBadge = pendCnt > 0 ? ` <span class="ec-unread">${pendCnt}</span>` : '';
        rightActionHtml = `
          <div style="display:inline-flex;align-items:center;gap:6px;">
            <button type="button" class="ec-btn" data-ec="addmember" title="${en ? 'Invite mutual friends to group' : '拉好友进群'}">＋</button>
            <button type="button" class="ec-btn" data-ec="managegrp" style="display:inline-flex;align-items:center;gap:4px;">⚙️ ${en ? 'Manage' : '群管理'}${pendBadge}</button>
          </div>
        `;
      }
    }

    const emojis = (Filter && Filter.EMOJIS) || ['😊', '👍', '💖', '⚔️', '🏠'];
    const phrases = (Filter && Filter.QUICK_PHRASES) || [];

    pane.innerHTML = `
      <div class="ec-pane-head">
        <div style="font-weight:800;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${headTitle}</div>
        <div>${rightActionHtml}</div>
      </div>
      <div class="ec-safety-bar">🛡️ ${en ? 'Mutual friends only · No secret codes · Filter active · Auto-deleted after 90 days' : '仅限互为好友 · 严禁泄露密令 · 文明过滤保护中 · 记录保留 90 天超期自动删除'}</div>
      <div class="ec-feed" data-ec="feed"></div>
      <div data-ec="mentionslot"></div>
      <div data-ec="replyslot"></div>
      ${ui.showEmoji ? `
        <div class="ec-tray" data-ec="emojitray">
          ${emojis.map((em) => `<button type="button" class="ec-emoji-btn" data-ec-emoji="${esc(em)}">${em}</button>`).join('')}
        </div>
      ` : ''}
      ${ui.showQuick ? `
        <div class="ec-tray" data-ec="qptray">
          ${phrases.map((qp) => `<button type="button" class="ec-qp-btn" data-ec-qp="${esc(en ? qp.en : qp.zh)}">${esc(en ? qp.en : qp.zh)}</button>`).join('')}
        </div>
      ` : ''}
      <div class="ec-compose">
        <button type="button" class="ec-btn" data-ec="toggleemoji" title="${en ? 'Emojis' : '表情'}">😊</button>
        <button type="button" class="ec-btn" data-ec="togglequick" title="${en ? 'Quick phrases' : '快捷短语'}">⚡${en ? 'Quick' : '快捷语'}</button>
        ${ui.activeChannel.type === 'group' ? `<button type="button" class="ec-btn" data-ec="togglemention" title="${en ? 'Mention member (@)' : '提醒群成员 (@)'}">@</button>` : ''}
        <input type="text" class="ec-input" data-ec="msginput" maxlength="160" placeholder="${en ? 'Type a friendly message (no secret codes)...' : '输入友好聊天内容（严禁发送密令）...'}" />
        <button type="button" class="ec-btn is-primary" data-ec="send">${en ? 'Send' : '发送'}</button>
      </div>
    `;

    const addMemberBtn = pane.querySelector('[data-ec="addmember"]');
    if (addMemberBtn) {
      addMemberBtn.onclick = async () => {
        ui.subView = 'invite_group';
        ui.selectedInviteHandles.clear();
        renderDrawerBody();
        await refreshSummary();
        if (ui.subView === 'invite_group') renderDrawerBody();
      };
    }
    const manageBtn = pane.querySelector('[data-ec="managegrp"]');
    if (manageBtn) {
      manageBtn.onclick = async () => {
        ui.subView = 'manage_group';
        ui.selectedInviteHandles.clear();
        renderDrawerBody();
        await refreshSummary();
        if (ui.subView === 'manage_group') renderDrawerBody();
      };
    }

    const inputEl = pane.querySelector('[data-ec="msginput"]');
    const sendBtn = pane.querySelector('[data-ec="send"]');
    const doSend = async () => {
      const val = inputEl.value;
      if (!val || !val.trim()) return;
      const ok = await sendMessage(val, 'text');
      if (ok) {
        inputEl.value = '';
        inputEl.focus();
      }
    };
    sendBtn.onclick = doSend;
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        doSend();
      }
    });
    if (ui.activeChannel.type === 'group') {
      inputEl.addEventListener('input', () => {
        const val = inputEl.value || '';
        const pos = inputEl.selectionStart != null ? inputEl.selectionStart : val.length;
        const before = val.slice(0, pos);
        const m = before.match(/@([^\s@]{0,24})$/);
        if (m) {
          ui.showMentionPicker = true;
          ui.mentionQuery = m[1] || '';
          renderComposeAssistSlots();
        } else if (ui.showMentionPicker) {
          ui.showMentionPicker = false;
          ui.mentionQuery = '';
          renderComposeAssistSlots();
        }
      });
    }

    const mentionToggle = pane.querySelector('[data-ec="togglemention"]');
    if (mentionToggle) {
      mentionToggle.onclick = () => {
        ui.showMentionPicker = !ui.showMentionPicker;
        ui.mentionQuery = '';
        renderComposeAssistSlots();
        inputEl.focus();
      };
    }

    pane.querySelector('[data-ec="toggleemoji"]').onclick = () => {
      const draft = inputEl.value;
      ui.showEmoji = !ui.showEmoji;
      if (ui.showEmoji) ui.showQuick = false;
      renderDrawerBody();
      const inp = pane.querySelector('[data-ec="msginput"]');
      if (inp) { inp.value = draft; inp.focus(); }
    };
    pane.querySelector('[data-ec="togglequick"]').onclick = () => {
      const draft = inputEl.value;
      ui.showQuick = !ui.showQuick;
      if (ui.showQuick) ui.showEmoji = false;
      renderDrawerBody();
      const inp = pane.querySelector('[data-ec="msginput"]');
      if (inp) { inp.value = draft; inp.focus(); }
    };

    pane.querySelectorAll('[data-ec-emoji]').forEach((b) => {
      b.onclick = () => {
        const em = b.dataset.ecEmoji;
        const pos = inputEl.selectionStart || inputEl.value.length;
        inputEl.value = inputEl.value.slice(0, pos) + em + inputEl.value.slice(pos);
        inputEl.focus();
      };
    });
    pane.querySelectorAll('[data-ec-qp]').forEach((b) => {
      b.onclick = async () => {
        ui.showQuick = false;
        await sendMessage(b.dataset.ecQp, 'quick');
        renderDrawerBody();
      };
    });

    renderComposeAssistSlots();
    renderMessagesList(true, true);
  }

  // ---------------- Polling & Lifecycle ----------------

  function startPolling() {
    stopPolling();
    const intervalMs = ui.open ? THREAD_POLL_MS : SUMMARY_POLL_MS;
    ui.pollTimer = setInterval(() => {
      if (doc.hidden || !canShowOnCurrentPage()) return;
      if (ui.open && ui.subView === 'thread' && ui.activeChannel) {
        loadThreadMessages(true);
      } else {
        refreshSummary();
      }
    }, intervalMs);
  }

  function stopPolling() {
    if (ui.pollTimer) {
      clearInterval(ui.pollTimer);
      ui.pollTimer = null;
    }
  }

  async function open(opts = {}) {
    ensureMounted();
    if (!ui.drawerEl) return;
    ui.open = true;
    ui.drawerEl.classList.add('is-open');
    scheduleDrawerClamp();
    await refreshSummary();

    if (opts.createGroup) {
      ui.railTab = 'group';
      ui.subView = 'create_group';
      ui.selectedCreateHandles.clear();
      renderDrawerBody();
    } else if (opts.dmHandle) {
      await openDM(opts.dmHandle);
    } else if (opts.groupId) {
      await openGroup(opts.groupId);
    } else {
      if (ui.subView === 'empty') {
        if (ui.summary.dms && ui.summary.dms.length > 0) {
          await openDM(ui.summary.dms[0].publicHandle);
        } else if (ui.summary.groups && ui.summary.groups.length > 0) {
          await openGroup(ui.summary.groups[0].groupId);
        } else {
          renderDrawerBody();
        }
      } else {
        renderDrawerBody();
      }
    }
    startPolling();
  }

  function close() {
    ui.open = false;
    if (ui.drawerEl) ui.drawerEl.classList.remove('is-open');
    startPolling();
  }

  function toggle() {
    if (ui.open) close(); else open();
  }

  async function openDM(publicHandle) {
    ensureMounted();
    ensureCacheOwner();
    stopPolling();
    if (!ui.open) {
      ui.open = true;
      ui.drawerEl.classList.add('is-open');
      scheduleDrawerClamp();
      await refreshSummary();
    }
    const nextChannel = { type: 'dm', targetHandle: publicHandle };
    const sameChannel = ui.activeChannel && getChannelSnap(ui.activeChannel) === getChannelSnap(nextChannel);
    const cached = getChannelCache(nextChannel);
    ui.railTab = 'dm';
    ui.subView = 'thread';
    ui.activeChannel = nextChannel;
    ui.activeGroup = null;
    if (sameChannel && ui.messages.length > 0) {
      ui.threadLoading = false;
      ui.threadError = false;
    } else if (cached && Array.isArray(cached.messages)) {
      ui.messages = cached.messages.slice();
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      ui.threadLoading = false;
      ui.threadError = false;
    } else {
      ui.messages = [];
      ui.lastFeedDigest = '';
      ui.threadLoading = isOnlineChatMode();
      ui.threadError = false;
    }
    clearComposeAssist(false);
    ui.showEmoji = false;
    ui.showQuick = false;
    renderDrawerBody();
    await loadThreadMessages(false);
    startPolling();
  }

  async function openGroup(groupId) {
    ensureMounted();
    ensureCacheOwner();
    stopPolling();
    if (!ui.open) {
      ui.open = true;
      ui.drawerEl.classList.add('is-open');
      scheduleDrawerClamp();
      await refreshSummary();
    }
    const nextChannel = { type: 'group', groupId };
    const sameChannel = ui.activeChannel && getChannelSnap(ui.activeChannel) === getChannelSnap(nextChannel);
    const cached = getChannelCache(nextChannel);
    ui.railTab = 'group';
    ui.subView = 'thread';
    ui.activeChannel = nextChannel;
    ui.activeGroup = (ui.summary.groups || []).find((g) => g.groupId === groupId) || (cached && cached.group) || null;
    if (!ui.activeGroup) {
      await refreshSummary();
      ui.activeGroup = (ui.summary.groups || []).find((g) => g.groupId === groupId) || null;
    }
    if (sameChannel && ui.messages.length > 0) {
      ui.threadLoading = false;
      ui.threadError = false;
    } else if (cached && Array.isArray(cached.messages)) {
      ui.messages = cached.messages.slice();
      ui.lastFeedDigest = computeMessagesDigest(ui.messages);
      ui.threadLoading = false;
      ui.threadError = false;
    } else {
      ui.messages = [];
      ui.lastFeedDigest = '';
      ui.threadLoading = isOnlineChatMode();
      ui.threadError = false;
    }
    clearComposeAssist(false);
    ui.showEmoji = false;
    ui.showQuick = false;
    renderDrawerBody();
    await loadThreadMessages(false);
    startPolling();
  }

  async function openCreateGroup() {
    return open({ createGroup: true });
  }

  function boot() {
    ensureMounted();
    const Store = getStore();
    let wasVisible = canShowOnCurrentPage();
    if (Store && typeof Store.subscribe === 'function') {
      Store.subscribe(() => {
        const st = Store.getCloudStatus ? Store.getCloudStatus() : 'offline-local';
        if (st === 'synced') chatAuthBlocked = false;
        const nowVisible = canShowOnCurrentPage();
        updateLauncherVisibility();
        if (!wasVisible && nowVisible) {
          refreshSummary();
          startPolling();
        }
        wasVisible = nowVisible;
      });
    }
    const I18N = getI18N();
    if (I18N && typeof I18N.subscribe === 'function') {
      I18N.subscribe(() => {
        renderLauncher();
        if (ui.open) renderDrawerBody();
      });
    }
    global.addEventListener('emi:friends-updated', () => {
      refreshSummary().then(() => {
        if (ui.open) renderDrawerBody();
      });
    });
    doc.addEventListener('visibilitychange', () => {
      if (!doc.hidden && canShowOnCurrentPage()) {
        refreshSummary();
      }
    });
    const clampChatFloatingOverlays = () => {
      clampCustomPosInPlace(ui.launcherEl, LAUNCHER_POS_KEY);
      if (ui.open) scheduleDrawerClamp();
    };
    global.addEventListener('resize', clampChatFloatingOverlays);
    global.addEventListener('orientationchange', clampChatFloatingOverlays);
    refreshSummary();
    startPolling();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  global.GHIBLI_RPG.ChatUI = {
    open,
    close,
    toggle,
    openDM,
    openGroup,
    openCreateGroup,
    refreshSummary,
    resetPosition,
    isOpen: () => ui.open
  };
})(window);
