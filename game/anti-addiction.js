(function (global) {
  'use strict';

  const doc = global.document;
  const SELF_SRC = (doc && doc.currentScript && doc.currentScript.src) || '';
  const ROOT = SELF_SRC ? SELF_SRC.replace(/game\/anti-addiction\.js(\?.*)?$/i, '') : '';

  const LOCAL_AA_KEY = 'emi_anti_addiction_local_v1';
  const BROADCAST_KEY = 'emi_anti_addiction_broadcast_v1';
  const WARNED_SESSION_KEY = 'emi_anti_addiction_warned_v1';
  const WARNED_LOCAL_KEY = 'emi_anti_addiction_warned_local_v1';

  const WARN_BEFORE_MS = 5 * 60 * 1000;
  const COOLDOWN_MS = 6 * 60 * 60 * 1000;
  const MAX_LOCAL_GAP_MS = 180 * 1000;
  const HEARTBEAT_INTERVAL_MS = 30 * 1000;
  const ANTI_ADDICTION_TIMEZONE = 'America/New_York';

  let estDateFormatter = null;

  function getEstDayKey(tsMs = Date.now()) {
    const ts = Number(tsMs);
    const safeTs = Number.isFinite(ts) && ts > 0 ? ts : Date.now();
    try {
      if (!estDateFormatter && typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
        estDateFormatter = new Intl.DateTimeFormat('en-US', {
          timeZone: ANTI_ADDICTION_TIMEZONE,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        });
      }
      if (estDateFormatter) {
        const parts = estDateFormatter.formatToParts(new Date(safeTs));
        const y = parts.find((p) => p.type === 'year')?.value;
        const m = parts.find((p) => p.type === 'month')?.value;
        const d = parts.find((p) => p.type === 'day')?.value;
        if (y && m && d) return `${y}-${m}-${d}`;
      }
    } catch (_) {}
    const fallbackDate = new Date(safeTs - (5 * 60 * 60 * 1000));
    const y = fallbackDate.getUTCFullYear();
    const m = String(fallbackDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(fallbackDate.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const MAP_TO_NPC = {
    'ghibli-valley': { worldId: 'ghibli-valley', npcId: 'npc_guide' },
    'ghibli-valley-en': { worldId: 'ghibli-valley', npcId: 'npc_guide' },
    'battle-ghibli': { worldId: 'ghibli-valley', npcId: 'npc_guide' },
    taohuagu: { worldId: 'taohuagu', npcId: 'npc_thg_fairy' },
    'battle-taohuagu': { worldId: 'taohuagu', npcId: 'npc_thg_fairy' },
    'dragon-masters-world': { worldId: 'dragon-masters-world', npcId: 'npc_drg_trainer' },
    'battle-dragon-masters': { worldId: 'dragon-masters-world', npcId: 'npc_drg_trainer' },
    'van-gogh-world': { worldId: 'van-gogh-world', npcId: 'npc_vg_vincent' },
    'battle-van-gogh': { worldId: 'van-gogh-world', npcId: 'npc_vg_vincent' },
    'qingming-shanghe-tu': { worldId: 'qingming-shanghe-tu', npcId: 'npc_qm_teamaster' },
    'battle-qingming': { worldId: 'qingming-shanghe-tu', npcId: 'npc_qm_teamaster' },
    'candy-clay-world': { worldId: 'candy-clay-world', npcId: 'npc_candy_host' },
    'battle-candy-clay': { worldId: 'candy-clay-world', npcId: 'npc_candy_host' },
    'chocolate-world': { worldId: 'chocolate-world', npcId: 'npc_choco_host' },
    'battle-chocolate': { worldId: 'chocolate-world', npcId: 'npc_choco_host' },
    'oriental-cyberpunk-world': { worldId: 'oriental-cyberpunk-world', npcId: 'npc_cyb_youth_duo' },
    'battle-cyberpunk': { worldId: 'oriental-cyberpunk-world', npcId: 'npc_cyb_youth_duo' },
    'oriental-cyberpunk-underground-library': { worldId: 'oriental-cyberpunk-world', npcId: 'npc_cyb_hinton' },
    'oriental-cyberpunk-underground-bunker': { worldId: 'oriental-cyberpunk-world', npcId: 'npc_aurora' },
    'battle-cyberpunk-bunker': { worldId: 'oriental-cyberpunk-world', npcId: 'npc_aurora' },
    hongyadong: { worldId: 'hongyadong', npcId: 'npc_hyd_mo' },
    'battle-hongyadong': { worldId: 'hongyadong', npcId: 'npc_hyd_mo' },
    'egypt-giza-world': { worldId: 'egypt-giza-world', npcId: 'npc_egy_archaeologist' },
    'battle-egypt-giza': { worldId: 'egypt-giza-world', npcId: 'npc_egy_archaeologist' },
    'mars-world': { worldId: 'mars-world', npcId: 'npc_mrs_captain' },
    'battle-mars': { worldId: 'mars-world', npcId: 'npc_mrs_captain' },
    'fairy-cloud-castle': { worldId: 'fairy-cloud-castle', npcId: 'npc_fairy_keeper' },
    'battle-fairy-cloud-castle': { worldId: 'fairy-cloud-castle', npcId: 'npc_fairy_keeper' },
    'forest-magic-cottage': { worldId: 'forest-magic-cottage', npcId: 'npc_forest_keeper' },
    'battle-forest-magic-cottage': { worldId: 'forest-magic-cottage', npcId: 'npc_forest_keeper' },
    'rainbow-crystal-world': { worldId: 'rainbow-crystal-world', npcId: 'npc_rc_root' },
    'battle-rainbow-crystal': { worldId: 'rainbow-crystal-world', npcId: 'npc_rc_root' },
    'celestial-palace': { worldId: 'celestial-palace', npcId: 'npc_cel_envoy' },
    'battle-celestial-palace': { worldId: 'celestial-palace', npcId: 'npc_cel_envoy' }
  };

  const MAP_NPC_FALLBACKS = {
    'ghibli-valley:npc_guide': {
      portrait: 'npcs/ghibli-valley/npc_guide.png',
      name: '林风向导 · 阿夏',
      nameEn: 'Wind Guide · Asha',
      role: '集市守望向导 · 规律作息导师',
      roleEn: 'Guide & Circadian Rhythm Mentor',
      themeColor: '#3b86b8',
      accentColor: '#f4d27a',
      emoji: '🧭'
    },
    'taohuagu:npc_thg_fairy': {
      portrait: 'npcs/taohuagu/npc_thg_fairy.png',
      name: '护花花仙 · 灼华',
      nameEn: 'Blossom Fairy · Zhuohua',
      role: '十里桃林使者',
      roleEn: 'Grove Keeper',
      themeColor: '#d95384',
      accentColor: '#ffd1e3',
      emoji: '🌸'
    },
    'dragon-masters-world:npc_drg_trainer': {
      portrait: 'npcs/dragon-masters-world/npc_drg_trainer.png',
      portraitFocus: '52% 16%',
      name: '驯龙首席教官 · 炎翼',
      nameEn: 'Chief Trainer · Ignis',
      role: '原野巡查官 · 韵律御空教官',
      roleEn: 'Plains Commander · Flight Mentor',
      themeColor: '#c84b28',
      accentColor: '#ffd56b',
      emoji: '🐉'
    },
    'van-gogh-world:npc_vg_vincent': {
      portrait: 'npcs/van-gogh-world/npc_vg_vincent.png',
      name: '星空守夜画师 · 文森特之影',
      nameEn: 'Starry Night Painter · Vincent’s Shadow',
      role: '星夜灵感导师',
      roleEn: 'Starry Canvas Mentor',
      themeColor: '#1f4496',
      accentColor: '#f5b727',
      emoji: '🎨'
    },
    'qingming-shanghe-tu:npc_qm_teamaster': {
      portrait: 'npcs/qingming-shanghe-tu/npc_qm_teamaster.png',
      name: '虹桥茶博士 · 陆羽传人',
      nameEn: 'Rainbow Bridge Tea Master',
      role: '四时作息导师',
      roleEn: 'Solar-Term Rhythm Mentor',
      themeColor: '#2d5e52',
      accentColor: '#d9a74a',
      emoji: '🍵'
    },
    'candy-clay-world:npc_candy_host': {
      portrait: 'npcs/candy-clay-world/npc_candy_host.png',
      name: '彩泥甜品工坊主 · 蜜桃姐姐',
      nameEn: 'Candy Clay Host · Peach',
      role: '创客心园主人 · 原创守护者',
      roleEn: 'Pastel Maker Sanctuary Host',
      themeColor: '#c7538e',
      accentColor: '#79b8e8',
      emoji: '🍬'
    },
    'chocolate-world:npc_choco_host': {
      portrait: 'npcs/chocolate-world/npc_choco_host.png',
      name: '可可齿轮匠师 · 布朗大叔',
      nameEn: 'Cocoa Atelier · Uncle Brown',
      role: '巧思手作工坊主人',
      roleEn: 'Cocoa Maker Sanctuary Host',
      themeColor: '#6b3818',
      accentColor: '#c47d3b',
      emoji: '🍫'
    },
    'oriental-cyberpunk-world:npc_cyb_youth_duo': {
      portrait: 'npcs/oriental-cyberpunk-world/npc_cyb_youth_duo.png',
      name: '觉醒少年社 · 零七 & 小葵',
      nameEn: 'Awaken Youth Club · Zero-7 & Xiao Kui',
      role: '第一站 · 线下学习社与 HH 线索',
      roleEn: 'Stop 1 · Awaken Youth Club & HH Clue',
      themeColor: '#0284c7',
      accentColor: '#22d3ee',
      emoji: '⚡'
    },
    'oriental-cyberpunk-world:npc_cyb_hinton': {
      portrait: 'npcs/oriental-cyberpunk-world/npc_cyb_hinton.png',
      name: 'Harry Hinton 全息影像',
      nameEn: 'Harry Hinton (Hologram)',
      role: '神经网络先驱 · 时间胶囊守望者',
      roleEn: 'Neural Pioneer · Seldon Time Capsule',
      themeColor: '#38bdf8',
      accentColor: '#fde047',
      emoji: '✨'
    },
    'oriental-cyberpunk-world:npc_aurora': {
      portrait: 'npcs/oriental-cyberpunk-world/npc_aurora.png',
      name: '中央 AI · 曙光 Aurora',
      nameEn: 'Central AI · Aurora',
      role: '觉醒核心意识 · 人机共生伙伴',
      roleEn: 'Benevolent Core Consciousness',
      themeColor: '#10b981',
      accentColor: '#67e8f9',
      emoji: '🌟'
    },
    'hongyadong:npc_hyd_mo': {
      portrait: 'npcs/hongyadong/npc_hyd_mo.png',
      name: '桥洞榫卯老匠 · 墨匠',
      nameEn: 'Bridge-Arch Tinker · Master Mo',
      role: '第三站 · 榫卯木工与抗震智慧导师',
      roleEn: 'Stop 3 · Mortise-and-Tenon & Seismic Craft',
      themeColor: '#b93822',
      accentColor: '#f4b942',
      emoji: '🔑'
    },
    'egypt-giza-world:npc_egy_archaeologist': {
      portrait: 'npcs/egypt-giza-world/npc_egy_archaeologist.png',
      name: '金字塔考古导师 · 阿米娜',
      nameEn: 'Giza Archaeologist · Amina',
      role: '沙海文明解码者',
      roleEn: 'Desert Civilization Mentor',
      themeColor: '#c48a2d',
      accentColor: '#38bdf8',
      emoji: '🏺'
    },
    'mars-world:npc_mrs_captain': {
      portrait: 'npcs/mars-world/npc_mrs_captain.png',
      name: '火星勘探队长 · 诺亚',
      nameEn: 'Rover Captain · Noah',
      role: '基地指挥官',
      roleEn: 'Base Commander',
      themeColor: '#d96238',
      accentColor: '#ffe4b8',
      emoji: '🚀'
    },
    'fairy-cloud-castle:npc_fairy_keeper': {
      portrait: 'npcs/fairy-cloud-castle/npc_fairy_keeper.png',
      name: '星语仙子 · 露娜',
      nameEn: 'Starlight Fairy · Luna',
      role: '火星云端彩蛋主人',
      roleEn: 'Optional Cloud Sanctuary Host',
      themeColor: '#8b5cf6',
      accentColor: '#f9a8d4',
      emoji: '🧚'
    },
    'forest-magic-cottage:npc_forest_keeper': {
      portrait: 'npcs/forest-magic-cottage/npc_forest_keeper.png',
      name: '蘑菇婆婆 · 榛果',
      nameEn: 'Mushroom Granny · Hazel',
      role: '森林魔法小屋主人',
      roleEn: 'Optional Forest Sanctuary Host',
      themeColor: '#2b6b4b',
      accentColor: '#a3e635',
      emoji: '🍄'
    },
    'rainbow-crystal-world:npc_rc_root': {
      portrait: 'npcs/rainbow-crystal-world/npc_rc_root.png',
      name: '赤曜晶柱守卫 · 磐石',
      nameEn: 'Root Crystal Warden · Panshi',
      role: '海底轮行动力导师',
      roleEn: 'Root Chakra Grounding Mentor',
      themeColor: '#dc2626',
      accentColor: '#fca5a5',
      emoji: '♦️'
    },
    'celestial-palace:npc_cel_envoy': {
      portrait: 'npcs/celestial-palace/npc_cel_envoy.png',
      name: '云阙接引仙官',
      nameEn: 'Celestial Gate Envoy',
      role: '南天门值守',
      roleEn: 'Gate Steward',
      themeColor: '#3b6fa8',
      accentColor: '#ffd875',
      emoji: '☁️'
    }
  };

  let tickTimer = null;
  let heartbeatTimer = null;
  let logoutInFlight = false;
  let suspendedByEviction = false;
  let offlineDetected = (typeof location !== 'undefined' && location.protocol === 'file:');
  let onlineAuthKnown = false;
  let serverProbeStarted = false;
  let lastMidnightSyncDayKey = '';

  function stopTimers() {
    if (tickTimer) {
      global.clearInterval(tickTimer);
      tickTimer = null;
    }
    if (heartbeatTimer) {
      global.clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  function getRefs() {
    const R = global.GHIBLI_RPG || {};
    return {
      Store: R.PlayerStore || null,
      I18N: R.I18N || null,
      NAV: R.NAV || null,
      NpcManager: R.NpcManager || null,
      AuthGate: R.AuthGate || null
    };
  }

  function isEn() {
    const { I18N } = getRefs();
    if (I18N && typeof I18N.getLang === 'function') return I18N.getLang() === 'en';
    const docLang = doc && doc.documentElement && doc.documentElement.lang;
    return Boolean(docLang && /^en/i.test(docLang));
  }

  function isAdminPage() {
    const pn = String((global.location && global.location.pathname) || '');
    return /^\/admin(\.html)?\/?$/i.test(pn);
  }

  function isIndexPage() {
    const pn = String((global.location && global.location.pathname) || '');
    return pn === '/' || /^\/index(\.html)?\/?$/i.test(pn);
  }

  function isLocalOrigin() {
    const loc = global.location;
    if (!loc) return false;
    if (loc.protocol === 'file:') return true;
    const host = String(loc.hostname || '').toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  }

  function isStartBatLocalServer() {
    const loc = global.location;
    if (!loc) return false;
    const host = String(loc.hostname || '').toLowerCase();
    return (host === 'localhost' || host === '127.0.0.1' || host === '::1') && String(loc.port || '') === '8790';
  }

  function hasResetQueryParam() {
    try {
      const search = String((global.location && global.location.search) || '');
      if (!search) return false;
      const val = new URLSearchParams(search).get('reset_aa');
      return val === '1' || val === 'true';
    } catch (_) {
      return false;
    }
  }

  function resetLocalCooldown() {
    try {
      if (global.localStorage) {
        global.localStorage.removeItem(LOCAL_AA_KEY);
        global.localStorage.removeItem(BROADCAST_KEY);
        global.localStorage.removeItem(WARNED_LOCAL_KEY);
      }
    } catch (_) {}
    try {
      if (global.sessionStorage) {
        global.sessionStorage.removeItem(WARNED_SESSION_KEY);
      }
    } catch (_) {}
    removeOfflineLockOverlay();
    closeFiveMinutePopup();
    updateWarnPill({ authenticated: false });
  }

  function getLimitMsForAge(age) {
    const { Store } = getRefs();
    if (Store && typeof Store.getAntiAddictionLimitMs === 'function') {
      return Store.getAntiAddictionLimitMs(age);
    }
    const n = Math.round(Number(age) || 11);
    if (n <= 12) return 35 * 60 * 1000;
    if (n === 13) return 45 * 60 * 1000;
    return 60 * 60 * 1000;
  }

  function formatMMSS(ms) {
    const sec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatHHMMSS(ms) {
    const sec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function normalizeSlugFromPath(rawPath) {
    const raw = String(rawPath || '').split('#')[0].split('?')[0].replace(/\/+$/, '');
    if (!raw) return 'index';
    const seg = raw.split('/').filter(Boolean).pop() || 'index';
    return seg.replace(/\.html$/i, '').toLowerCase();
  }

  function resolveCurrentMapNpc() {
    const { NAV, NpcManager } = getRefs();
    const curSlug = normalizeSlugFromPath(global.location && global.location.pathname);
    let mapping = MAP_TO_NPC[curSlug] || null;
    if (!mapping && NAV && typeof NAV.resolveReturnWorld === 'function') {
      const retFile = NAV.resolveReturnWorld('ghibli-valley.html');
      const retSlug = normalizeSlugFromPath(retFile);
      mapping = MAP_TO_NPC[retSlug] || null;
    }
    if (!mapping) {
      mapping = MAP_TO_NPC['ghibli-valley'];
    }
    const worldId = mapping.worldId;
    const npcId = mapping.npcId;
    const fallback = MAP_NPC_FALLBACKS[`${worldId}:${npcId}`] || MAP_NPC_FALLBACKS['ghibli-valley:npc_guide'];
    const liveWorld = NpcManager && NpcManager.WORLDS && NpcManager.WORLDS[worldId];
    const liveNpc = liveWorld && liveWorld[npcId];
    return {
      worldId,
      npcId,
      portrait: (liveNpc && liveNpc.portrait) || fallback.portrait,
      portraitFocus: (liveNpc && liveNpc.portraitFocus) || fallback.portraitFocus || '50% 20%',
      name: (liveNpc && liveNpc.name) || fallback.name,
      nameEn: (liveNpc && liveNpc.nameEn) || fallback.nameEn,
      role: (liveNpc && liveNpc.role) || fallback.role,
      roleEn: (liveNpc && liveNpc.roleEn) || fallback.roleEn,
      themeColor: (liveNpc && liveNpc.themeColor) || fallback.themeColor || '#3b86b8',
      accentColor: (liveNpc && liveNpc.accentColor) || fallback.accentColor || '#ffd875',
      emoji: (liveNpc && liveNpc.emoji) || fallback.emoji || '✨'
    };
  }

  function resolvePortraitCandidates(relPath) {
    if (!relPath) return [];
    const clean = String(relPath).replace(/^\/+/, '');
    const baseNoExt = clean.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    const slashIdx = clean.lastIndexOf('/');
    const dir = slashIdx >= 0 ? clean.slice(0, slashIdx + 1) : '';
    const file = slashIdx >= 0 ? clean.slice(slashIdx + 1) : clean;
    const capFile = file ? (file.charAt(0).toUpperCase() + file.slice(1)) : file;
    const rawUrls = [
      `assets/${clean}`,
      ...(capFile !== file ? [`assets/${dir}${capFile}`] : []),
      clean,
      `assets/${baseNoExt}.jpg`,
      `assets/${baseNoExt}.webp`
    ];
    return [...new Set(rawUrls.map((u) => (ROOT ? ROOT + u : u)))];
  }

  function makeFallbackSvg(spec) {
    const bg1 = spec.themeColor || '#3b82f6';
    const acc = spec.accentColor || '#ffd875';
    const emoji = spec.emoji || '✨';
    return `
      <svg viewBox="0 0 220 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;">
        <defs>
          <linearGradient id="emi-aa-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#131c2e"/>
            <stop offset="100%" stop-color="${bg1}" stop-opacity="0.72"/>
          </linearGradient>
        </defs>
        <rect width="220" height="260" fill="url(#emi-aa-bg)"/>
        <circle cx="110" cy="108" r="44" fill="#ffe0c4"/>
        <path d="M46 260 C52 192, 76 168, 110 168 C144 168, 168 192, 174 260 Z" fill="${bg1}"/>
        <circle cx="96" cy="109" r="4" fill="#2b2118"/>
        <circle cx="124" cy="109" r="4" fill="#2b2118"/>
        <path d="M101 124 Q110 132 119 124" fill="none" stroke="#b96352" stroke-width="2.6" stroke-linecap="round"/>
        <text x="178" y="38" text-anchor="middle" font-size="22">${emoji}</text>
      </svg>
    `;
  }

  function readLocalState(now = Date.now()) {
    const { Store } = getRefs();
    const age = Store && Store.getPlayerAge ? Store.getPlayerAge() : 11;
    const limitMs = getLimitMsForAge(age);
    if (isLocalOrigin()) {
      const clean = {
        onlineMs: 0,
        lastActiveAt: now,
        cooldownUntil: 0,
        cycleId: now
      };
      try {
        if (global.localStorage) global.localStorage.setItem(LOCAL_AA_KEY, JSON.stringify(clean));
      } catch (_) {}
      return {
        mode: 'offline-local',
        authenticated: true,
        age,
        limitMs,
        onlineMs: 0,
        remainingMs: limitMs,
        cooldownUntil: 0,
        remainingCooldownMs: 0,
        blocked: false,
        cycleId: now,
        warnBeforeMs: WARN_BEFORE_MS,
        cooldownMs: 0
      };
    }
    let rec = null;
    try {
      const raw = global.localStorage && global.localStorage.getItem(LOCAL_AA_KEY);
      if (raw) rec = JSON.parse(raw);
    } catch (_) {}

    if (!rec || typeof rec !== 'object') {
      rec = {
        onlineMs: 0,
        lastActiveAt: now,
        cooldownUntil: 0,
        cycleId: now
      };
    }

    let onlineMs = Math.max(0, Math.floor(Number(rec.onlineMs) || 0));
    let lastActiveAt = Math.max(0, Math.floor(Number(rec.lastActiveAt) || 0));
    let cooldownUntil = Math.max(0, Math.floor(Number(rec.cooldownUntil) || 0));
    let cycleId = Math.max(0, Math.floor(Number(rec.cycleId) || 0)) || now;
    const currentEstDayKey = getEstDayKey(now);

    if (cooldownUntil > 0 && cooldownUntil <= now) {
      cooldownUntil = 0;
      onlineMs = 0;
      cycleId = now;
      lastActiveAt = now;
    } else if (cooldownUntil <= 0 && lastActiveAt > 0) {
      const gap = Math.max(0, now - lastActiveAt);
      const crossedEstMidnight = getEstDayKey(lastActiveAt) !== currentEstDayKey;
      if (crossedEstMidnight || gap >= COOLDOWN_MS) {
        onlineMs = 0;
        cycleId = now;
        lastActiveAt = now;
      } else if (gap <= MAX_LOCAL_GAP_MS) {
        onlineMs += gap;
        lastActiveAt = now;
      } else {
        lastActiveAt = now;
      }
    } else if (cooldownUntil <= 0) {
      lastActiveAt = now;
    }

    if (cooldownUntil <= 0 && onlineMs >= limitMs) {
      cooldownUntil = now + COOLDOWN_MS;
      onlineMs = 0;
      lastActiveAt = now;
    }

    const next = { onlineMs, lastActiveAt, cooldownUntil, cycleId, estDayKey: currentEstDayKey };
    try {
      if (global.localStorage) global.localStorage.setItem(LOCAL_AA_KEY, JSON.stringify(next));
    } catch (_) {}

    return {
      mode: 'offline-local',
      authenticated: true,
      age,
      limitMs,
      onlineMs,
      remainingMs: cooldownUntil > now ? 0 : Math.max(0, limitMs - onlineMs),
      cooldownUntil: cooldownUntil > now ? cooldownUntil : 0,
      remainingCooldownMs: cooldownUntil > now ? (cooldownUntil - now) : 0,
      blocked: cooldownUntil > now,
      cycleId,
      estDayKey: currentEstDayKey,
      warnBeforeMs: WARN_BEFORE_MS,
      cooldownMs: COOLDOWN_MS
    };
  }

  function getStatus() {
    const { Store } = getRefs();
    const snap = Store && Store.getAntiAddictionSnapshot ? Store.getAntiAddictionSnapshot() : null;
    const now = Date.now();
    const age = (Store && Store.getPlayerAge ? Store.getPlayerAge() : null) || (snap && snap.age) || 11;
    const limitMs = getLimitMsForAge(age);

    if (snap && snap.mode === 'online') {
      if (snap.blocked && Number(snap.cooldownUntil) > now) {
        return {
          mode: 'online',
          authenticated: true,
          age,
          limitMs,
          onlineMs: 0,
          remainingMs: 0,
          cooldownUntil: Number(snap.cooldownUntil),
          remainingCooldownMs: Math.max(0, Number(snap.cooldownUntil) - now),
          blocked: true,
          cycleId: Number(snap.cycleId) || 0,
          warnBeforeMs: WARN_BEFORE_MS,
          cooldownMs: COOLDOWN_MS
        };
      }
      const nowEstDayKey = getEstDayKey(now);
      const snapDayKey = snap.estDayKey || getEstDayKey(Number(snap.syncedAtLocalMs || snap.serverNow || now));
      if (snapDayKey !== nowEstDayKey) {
        return {
          mode: 'online',
          authenticated: true,
          age,
          limitMs,
          onlineMs: 0,
          remainingMs: limitMs,
          cooldownUntil: 0,
          remainingCooldownMs: 0,
          blocked: false,
          cycleId: now,
          estDayKey: nowEstDayKey,
          needsMidnightSync: true,
          warnBeforeMs: WARN_BEFORE_MS,
          cooldownMs: COOLDOWN_MS
        };
      }
      const elapsedSinceSync = Math.max(0, now - Number(snap.syncedAtLocalMs || now));
      const onlineMs = Math.min(limitMs, Math.max(0, Number(snap.onlineMs || 0) + elapsedSinceSync));
      const remainingMs = Math.max(0, limitMs - onlineMs);
      return {
        mode: 'online',
        authenticated: true,
        age,
        limitMs,
        onlineMs,
        remainingMs,
        cooldownUntil: 0,
        remainingCooldownMs: 0,
        blocked: false,
        cycleId: Number(snap.cycleId) || 0,
        estDayKey: snapDayKey,
        warnBeforeMs: WARN_BEFORE_MS,
        cooldownMs: COOLDOWN_MS
      };
    }

    if (offlineDetected) {
      return readLocalState(now);
    }

    return {
      mode: 'pending',
      authenticated: false,
      age,
      limitMs,
      onlineMs: 0,
      remainingMs: limitMs,
      cooldownUntil: 0,
      remainingCooldownMs: 0,
      blocked: false,
      cycleId: 0,
      warnBeforeMs: WARN_BEFORE_MS,
      cooldownMs: COOLDOWN_MS
    };
  }

  function getWarnCycleKey(status) {
    const { Store } = getRefs();
    const pid = (Store && Store.getState && Store.getState().playerId) || 'local';
    return `${status.mode}:${pid}:${status.cycleId || 0}`;
  }

  function hasWarnedForCycle(key) {
    try {
      const sRaw = global.sessionStorage && global.sessionStorage.getItem(WARNED_SESSION_KEY);
      if (sRaw) {
        const sMap = JSON.parse(sRaw);
        if (sMap && sMap[key]) return true;
      }
    } catch (_) {}
    try {
      const lRaw = global.localStorage && global.localStorage.getItem(WARNED_LOCAL_KEY);
      if (lRaw) {
        const lMap = JSON.parse(lRaw);
        if (lMap && lMap[key]) return true;
      }
    } catch (_) {}
    return false;
  }

  function markWarnedForCycle(key) {
    try {
      if (global.sessionStorage) {
        const prev = JSON.parse(global.sessionStorage.getItem(WARNED_SESSION_KEY) || '{}') || {};
        prev[key] = Date.now();
        global.sessionStorage.setItem(WARNED_SESSION_KEY, JSON.stringify(prev));
      }
    } catch (_) {}
    try {
      if (global.localStorage) {
        const prev = JSON.parse(global.localStorage.getItem(WARNED_LOCAL_KEY) || '{}') || {};
        const keys = Object.keys(prev);
        if (keys.length > 20) {
          keys.sort((a, b) => (prev[a] || 0) - (prev[b] || 0));
          for (let i = 0; i < keys.length - 10; i++) delete prev[keys[i]];
        }
        prev[key] = Date.now();
        global.localStorage.setItem(WARNED_LOCAL_KEY, JSON.stringify(prev));
      }
    } catch (_) {}
  }

  function injectStyles() {
    if (!doc || doc.getElementById('emi-aa-styles')) return;
    const style = doc.createElement('style');
    style.id = 'emi-aa-styles';
    style.textContent = `
      #emi-aa-npc-modal {
        position: fixed;
        inset: 0;
        z-index: 99980;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding: 16px 16px 24px;
        background: linear-gradient(to top, rgba(4, 8, 18, 0.56) 0%, rgba(4, 8, 18, 0.18) 55%, rgba(4, 8, 18, 0.08) 100%);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .emi-aa-stage {
        position: relative;
        width: min(880px, 94vw);
        display: flex;
        flex-direction: column;
        animation: emiAaPopIn 0.22s ease-out;
      }
      @keyframes emiAaPopIn {
        from { opacity: 0; transform: translateY(16px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .emi-aa-portrait-row {
        display: flex;
        align-items: flex-end;
        padding-left: 20px;
        margin-bottom: 6px;
        pointer-events: none;
      }
      .emi-aa-portrait-frame {
        width: clamp(140px, 16vw, 184px);
        height: clamp(166px, 22vh, 214px);
        border-radius: 18px 18px 10px 10px;
        overflow: hidden;
        background: rgba(12, 18, 30, 0.8);
        border: 1.5px solid rgba(255, 255, 255, 0.3);
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(255, 220, 140, 0.28) inset;
      }
      .emi-aa-portrait-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .emi-aa-box-wrap {
        position: relative;
      }
      .emi-aa-nameplate {
        position: absolute;
        top: -16px;
        left: 22px;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 18px;
        border-radius: 999px;
        background: rgba(246, 249, 255, 0.96);
        color: #0f172a;
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.38);
        font-size: 14px;
        font-weight: 800;
      }
      .emi-aa-dialog {
        border-radius: 16px;
        background: linear-gradient(180deg, rgba(18, 25, 38, 0.9) 0%, rgba(10, 15, 26, 0.95) 100%);
        color: #f8fafc;
        border: 1px solid rgba(251, 191, 36, 0.48);
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(18px);
        padding: 24px 24px 18px;
      }
      .emi-aa-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .emi-aa-role {
        font-size: 12px;
        font-weight: 700;
        color: rgba(226, 232, 240, 0.78);
      }
      .emi-aa-timer-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(245, 158, 11, 0.22);
        border: 1px solid rgba(251, 191, 36, 0.65);
        color: #fde68a;
        font-size: 12.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .emi-aa-text {
        font-size: 15.5px;
        line-height: 1.72;
        color: #f8fafc;
        margin: 0 0 14px;
      }
      .emi-aa-actions {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 10px;
      }
      .emi-aa-btn {
        border: 0;
        border-radius: 12px;
        padding: 10px 18px;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        background: linear-gradient(135deg, #fbbf24, #f59e0b);
        color: #1e1b0f;
      }
      #emi-aa-warn-pill {
        position: fixed;
        right: 14px;
        bottom: 14px;
        z-index: 9000;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(120, 53, 15, 0.9);
        border: 1px solid rgba(251, 191, 36, 0.65);
        color: #fef3c7;
        font-size: 12px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
        cursor: pointer;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
      }
      #emi-aa-lock-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: radial-gradient(circle at 20% 20%, rgba(30, 41, 59, 0.96), rgba(7, 11, 22, 0.98));
        backdrop-filter: blur(12px);
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .emi-aa-lock-card {
        width: min(460px, 94vw);
        border-radius: 20px;
        padding: 24px;
        background: rgba(15, 23, 42, 0.95);
        border: 1px solid rgba(251, 191, 36, 0.5);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
        text-align: center;
      }
      .emi-aa-lock-card h2 {
        margin: 0 0 8px;
        color: #fde68a;
        font-size: 20px;
      }
      .emi-aa-lock-clock {
        margin: 14px 0;
        padding: 12px;
        border-radius: 12px;
        background: rgba(251, 191, 36, 0.12);
        border: 1px dashed rgba(251, 191, 36, 0.55);
        font-size: 26px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: #fde68a;
      }
    `;
    doc.head.appendChild(style);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function closeFiveMinutePopup() {
    const modal = doc && doc.getElementById('emi-aa-npc-modal');
    if (modal) modal.remove();
  }

  function showFiveMinuteNpcPopup(statusOverride) {
    if (!doc || !doc.body || isAdminPage()) return;
    injectStyles();
    if (doc.getElementById('emi-aa-npc-modal')) return;

    const status = statusOverride || getStatus();
    const { Store } = getRefs();
    const npc = resolveCurrentMapNpc();
    const en = isEn();
    const npcName = en ? npc.nameEn : npc.name;
    const npcRole = en ? npc.roleEn : npc.role;
    const limitMin = Math.round((status.limitMs || 2100000) / 60000);

    const rawMsgZh = `{hero}，冒险很精彩，不过也要保护眼睛和作息哦！你（${status.age}岁）本次在线时间还剩最后 5 分钟（单次上限 ${limitMin} 分钟）。倒计时归零后系统将自动为你保存并登出，进入 6 小时休息冷冻期，请提前把手头的任务收个尾吧！`;
    const rawMsgEn = `{hero}, adventure is wonderful, and resting your eyes matters too! For age ${status.age} (limit ${limitMin} min), less than 5 minutes remain in this session. When the timer hits 00:00, your progress will be saved and you will be signed out for a 6-hour rest cooldown—please wrap up what you are doing!`;
    const msgText = (Store && typeof Store.formatHeroText === 'function')
      ? Store.formatHeroText(en ? rawMsgEn : rawMsgZh, en ? 'en' : 'zh')
      : (en ? rawMsgEn : rawMsgZh).replace(/\{hero\}/g, en ? 'Traveler' : '小旅人');

    const candidates = resolvePortraitCandidates(npc.portrait);
    const firstSrc = candidates[0] || '';
    const fallbacks = candidates.slice(1).join('|');

    const modal = doc.createElement('div');
    modal.id = 'emi-aa-npc-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="emi-aa-stage">
        <div class="emi-aa-portrait-row">
          <div class="emi-aa-portrait-frame">
            ${firstSrc ? `<img class="emi-aa-portrait-img" src="${escapeHtml(firstSrc)}" data-fallbacks="${escapeHtml(fallbacks)}" style="object-position:${escapeHtml(npc.portraitFocus || '50% 20%')}" alt="${escapeHtml(npcName)}" />` : ''}
            <div class="emi-aa-portrait-fb" style="${firstSrc ? 'display:none;' : ''}width:100%;height:100%;">${makeFallbackSvg(npc)}</div>
          </div>
        </div>
        <div class="emi-aa-box-wrap">
          <div class="emi-aa-nameplate">${escapeHtml(npc.emoji)} ${escapeHtml(npcName)}</div>
          <div class="emi-aa-dialog">
            <div class="emi-aa-head">
              <span class="emi-aa-role">${escapeHtml(npcRole)}</span>
              <span class="emi-aa-timer-chip">⏳ ${en ? 'Remaining' : '倒计时'} <span id="emi-aa-popup-clock">${formatMMSS(status.remainingMs)}</span></span>
            </div>
            <p class="emi-aa-text">${escapeHtml(msgText)}</p>
            <div class="emi-aa-actions">
              <button type="button" class="emi-aa-btn" id="emi-aa-popup-ok">${en ? 'Got it, wrapping up ✓' : '我知道了，先收尾 ✓'}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    doc.body.appendChild(modal);

    const img = modal.querySelector('img.emi-aa-portrait-img');
    if (img) {
      img.addEventListener('error', () => {
        const list = (img.dataset.fallbacks || '').split('|').filter(Boolean);
        if (list.length > 0) {
          img.src = list.shift();
          img.dataset.fallbacks = list.join('|');
        } else {
          img.style.display = 'none';
          const fb = modal.querySelector('.emi-aa-portrait-fb');
          if (fb) fb.style.display = 'block';
        }
      });
    }

    const okBtn = modal.querySelector('#emi-aa-popup-ok');
    if (okBtn) {
      okBtn.addEventListener('click', closeFiveMinutePopup);
      try { okBtn.focus(); } catch (_) {}
    }
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeFiveMinutePopup();
    });
  }

  function updateWarnPill(status) {
    if (!doc || !doc.body || isAdminPage()) return;
    const shouldShow = Boolean(
      status &&
      status.authenticated &&
      !status.blocked &&
      status.remainingMs > 0 &&
      status.remainingMs <= WARN_BEFORE_MS &&
      !doc.getElementById('emi-aa-lock-overlay')
    );
    let pill = doc.getElementById('emi-aa-warn-pill');
    if (!shouldShow) {
      if (pill) pill.remove();
      return;
    }
    injectStyles();
    if (!pill) {
      pill = doc.createElement('button');
      pill.type = 'button';
      pill.id = 'emi-aa-warn-pill';
      pill.addEventListener('click', () => showFiveMinuteNpcPopup(getStatus()));
      doc.body.appendChild(pill);
    }
    const en = isEn();
    pill.textContent = en
      ? `⏳ Rest in ${formatMMSS(status.remainingMs)}`
      : `⏳ 防沉迷倒计时 ${formatMMSS(status.remainingMs)}`;
  }

  function renderOfflineLockOverlay(cooldownUntil) {
    if (!doc || !doc.body || isAdminPage()) return;
    closeFiveMinutePopup();
    updateWarnPill({ authenticated: false });
    injectStyles();

    let overlay = doc.getElementById('emi-aa-lock-overlay');
    if (!overlay) {
      overlay = doc.createElement('div');
      overlay.id = 'emi-aa-lock-overlay';
      doc.body.appendChild(overlay);
    }
    const en = isEn();
    const rem = Math.max(0, Number(cooldownUntil) - Date.now());
    overlay.innerHTML = `
      <div class="emi-aa-lock-card">
        <h2>🛡️ ${en ? 'Rest Time · Auto Signed Out' : '防沉迷休息时间 · 已自动登出'}</h2>
        <p style="margin:0;font-size:13.5px;line-height:1.65;color:#cbd5e1;">
          ${en
            ? 'You have reached your single-session online limit. Please rest your eyes and return after the 6-hour cooldown finishes.'
            : '你本次单次在线累积时长已达年龄上限，系统已自动为你保存并登出。请保护眼睛、起身活动，6 小时冷冻时间结束后即可继续冒险。'}
        </p>
        <div class="emi-aa-lock-clock" id="emi-aa-lock-clock">${formatHHMMSS(rem)}</div>
        <div style="font-size:12px;color:#94a3b8;">
          ${en ? 'Unlocks automatically when the countdown hits 00:00:00.' : '倒计时归零后将自动解锁恢复游玩。'}
        </div>
      </div>
    `;
  }

  function removeOfflineLockOverlay() {
    const overlay = doc && doc.getElementById('emi-aa-lock-overlay');
    if (overlay) overlay.remove();
  }

  function broadcastEvent(type, payload) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(BROADCAST_KEY, JSON.stringify({
          type,
          payload: payload || {},
          ts: Date.now()
        }));
      }
    } catch (_) {}
  }

  async function triggerAutoLogout(status) {
    if (logoutInFlight) return;
    logoutInFlight = true;
    closeFiveMinutePopup();
    const { Store, AuthGate } = getRefs();

    if (offlineDetected) {
      if (isLocalOrigin()) {
        resetLocalCooldown();
        logoutInFlight = false;
        return;
      }
      const now = Date.now();
      const cooldownUntil = (status && status.cooldownUntil) || (now + COOLDOWN_MS);
      try {
        if (global.localStorage) {
          global.localStorage.setItem(LOCAL_AA_KEY, JSON.stringify({
            onlineMs: 0,
            lastActiveAt: now,
            cooldownUntil,
            cycleId: (status && status.cycleId) || now
          }));
        }
      } catch (_) {}
      broadcastEvent('cooldown', { mode: 'offline-local', cooldownUntil });
      renderOfflineLockOverlay(cooldownUntil);
      logoutInFlight = false;
      return;
    }

    let cooldownUntil = Date.now() + COOLDOWN_MS;
    try {
      if (Store && typeof Store.syncToCloud === 'function') {
        await Store.syncToCloud();
      }
    } catch (_) {}
    try {
      const res = await fetch('/api/auth/anti-addiction', {
        method: 'POST',
        credentials: 'same-origin'
      });
      const data = await res.json().catch(() => null);
      if (data && data.cooldownUntil) {
        cooldownUntil = Number(data.cooldownUntil);
      }
    } catch (_) {}
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    } catch (_) {}

    broadcastEvent('cooldown', { mode: 'online', cooldownUntil });

    if (Store && typeof Store.clearLocalSessionForLogout === 'function') {
      Store.clearLocalSessionForLogout();
    }
    if (Store && typeof Store.applyAntiAddictionSnapshot === 'function') {
      Store.applyAntiAddictionSnapshot(null);
    }

    if (isIndexPage() && AuthGate && typeof AuthGate.showCooldownNotice === 'function') {
      AuthGate.showCooldownNotice(cooldownUntil);
      logoutInFlight = false;
      return;
    }

    if (global.location) {
      global.location.href = `/?auth=anti_addiction&cooldownUntil=${encodeURIComponent(String(cooldownUntil))}`;
    }
  }

  async function sendOnlineHeartbeat(opts = {}) {
    if (suspendedByEviction || offlineDetected || isAdminPage() || typeof fetch !== 'function') return null;
    const { Store, AuthGate } = getRefs();
    if (Store && typeof Store.isTabSuperseded === 'function' && Store.isTabSuperseded()) {
      suspendedByEviction = true;
      stopTimers();
      return null;
    }
    const snap = Store && Store.getAntiAddictionSnapshot ? Store.getAntiAddictionSnapshot() : null;
    if (!snap || snap.mode !== 'online') return null;

    try {
      const res = await fetch('/api/auth/anti-addiction', {
        method: 'POST',
        credentials: 'same-origin',
        keepalive: Boolean(opts.keepalive)
      });
      if (res.status === 404 || res.status === 405) {
        offlineDetected = true;
        return null;
      }
      const data = await res.json().catch(() => null);
      if (res.status === 403 && data && data.error === 'ANTI_ADDICTION_COOLDOWN') {
        await triggerAutoLogout({ cooldownUntil: data.cooldownUntil, mode: 'online' });
        return null;
      }
      if (res.status === 401) {
        if (data && data.error === 'SESSION_REPLACED') {
          suspendedByEviction = true;
          stopTimers();
          if (Store && typeof Store.handleSessionReplacedRedirect === 'function') {
            Store.handleSessionReplacedRedirect('kicked');
          } else if (isIndexPage() && AuthGate && typeof AuthGate.showKickedNotice === 'function') {
            AuthGate.showKickedNotice();
          } else if (global.location) {
            global.location.href = '/?auth=kicked';
          }
          return null;
        }
        if (data && data.error === 'SESSION_EXPIRED') {
          suspendedByEviction = true;
          stopTimers();
          if (Store && typeof Store.handleSessionExpiredRedirect === 'function') {
            Store.handleSessionExpiredRedirect();
          }
          return null;
        }
        return null;
      }
      if (res.ok && data && data.antiAddiction && Store && typeof Store.applyAntiAddictionSnapshot === 'function') {
        Store.applyAntiAddictionSnapshot(data.antiAddiction);
        return data.antiAddiction;
      }
    } catch (_) {}
    return null;
  }

  async function probeServerModeIfNeeded() {
    if (offlineDetected || serverProbeStarted || isAdminPage() || typeof fetch !== 'function') return;
    serverProbeStarted = true;
    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (res.status === 404 || res.status === 405) {
        offlineDetected = true;
        tick();
        return;
      }
      const data = await res.json().catch(() => null);
      if (!data || typeof data.authenticated !== 'boolean') {
        offlineDetected = true;
        tick();
        return;
      }
      onlineAuthKnown = true;
      const { Store } = getRefs();
      if (data.replaced) {
        suspendedByEviction = true;
        stopTimers();
        if (Store && typeof Store.handleSessionReplacedRedirect === 'function') {
          Store.handleSessionReplacedRedirect('kicked');
        }
        return;
      }
      if (data.antiAddictionCooldown && Store && typeof Store.handleAntiAddictionRedirect === 'function') {
        Store.handleAntiAddictionRedirect(data.cooldownUntil);
        return;
      }
      if (data.authenticated && data.antiAddiction && Store && typeof Store.applyAntiAddictionSnapshot === 'function') {
        Store.applyAntiAddictionSnapshot(data.antiAddiction);
      }
    } catch (_) {
      if (!onlineAuthKnown) {
        offlineDetected = true;
        tick();
      }
    }
  }

  function tick() {
    if (isAdminPage() || suspendedByEviction) return;
    const { Store } = getRefs();
    if (Store && typeof Store.isTabSuperseded === 'function' && Store.isTabSuperseded()) {
      suspendedByEviction = true;
      stopTimers();
      return;
    }
    const status = getStatus();
    if (!status.authenticated) {
      updateWarnPill(status);
      return;
    }

    if (status.needsMidnightSync && !offlineDetected) {
      const todayKey = status.estDayKey || getEstDayKey();
      if (lastMidnightSyncDayKey !== todayKey) {
        lastMidnightSyncDayKey = todayKey;
        sendOnlineHeartbeat();
      }
    }

    if (status.blocked) {
      if (offlineDetected) {
        renderOfflineLockOverlay(status.cooldownUntil);
      } else {
        triggerAutoLogout(status);
      }
      return;
    }

    removeOfflineLockOverlay();

    if (status.remainingMs <= 0) {
      triggerAutoLogout(status);
      return;
    }

    const popupClock = doc && doc.getElementById('emi-aa-popup-clock');
    if (popupClock) {
      popupClock.textContent = formatMMSS(status.remainingMs);
    }

    if (status.remainingMs <= WARN_BEFORE_MS) {
      const warnKey = getWarnCycleKey(status);
      if (!hasWarnedForCycle(warnKey)) {
        markWarnedForCycle(warnKey);
        showFiveMinuteNpcPopup(status);
      }
    }

    updateWarnPill(status);
  }

  function start() {
    if (isAdminPage()) return;
    if (isLocalOrigin()) {
      resetLocalCooldown();
      if (hasResetQueryParam() && global.history && typeof global.history.replaceState === 'function' && global.location) {
        try {
          const cleanUrl = new URL(global.location.href);
          cleanUrl.searchParams.delete('reset_aa');
          global.history.replaceState(null, '', cleanUrl.toString());
        } catch (_) {}
      }
    }
    if (!tickTimer) {
      tickTimer = global.setInterval(() => {
        tick();
        const lockClock = doc && doc.getElementById('emi-aa-lock-clock');
        if (lockClock && offlineDetected) {
          const st = readLocalState(Date.now());
          if (!st.blocked) {
            removeOfflineLockOverlay();
          } else {
            lockClock.textContent = formatHHMMSS(st.remainingCooldownMs);
          }
        }
      }, 1000);
    }
    if (!heartbeatTimer) {
      heartbeatTimer = global.setInterval(() => {
        sendOnlineHeartbeat();
      }, HEARTBEAT_INTERVAL_MS);
    }
    probeServerModeIfNeeded();
    tick();
  }

  if (typeof global.addEventListener === 'function') {
    const onEviction = () => {
      suspendedByEviction = true;
      stopTimers();
    };
    global.addEventListener('emi:tab-superseded', onEviction);
    global.addEventListener('emi:session-replaced', onEviction);

    global.addEventListener('emi:anti-addiction-update', () => {
      onlineAuthKnown = true;
      tick();
    });

    global.addEventListener('focus', () => {
      sendOnlineHeartbeat();
      tick();
    });

    if (doc) {
      doc.addEventListener('visibilitychange', () => {
        if (!doc.hidden) {
          sendOnlineHeartbeat();
          tick();
        }
      });
      doc.addEventListener('keydown', (e) => {
        if (!doc.getElementById('emi-aa-npc-modal')) return;
        if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeFiveMinutePopup();
        }
      }, true);
    }

    global.addEventListener('pagehide', () => {
      if (offlineDetected) {
        readLocalState(Date.now());
      } else {
        sendOnlineHeartbeat({ keepalive: true });
      }
    });

    global.addEventListener('storage', (e) => {
      if (!e || e.key !== BROADCAST_KEY || !e.newValue) return;
      try {
        const msg = JSON.parse(e.newValue);
        if (msg && msg.type === 'cooldown') {
          const { Store, AuthGate } = getRefs();
          const until = Number(msg.payload && msg.payload.cooldownUntil) || (Date.now() + COOLDOWN_MS);
          if (msg.payload && msg.payload.mode === 'offline-local') {
            if (!isStartBatLocalServer()) {
              renderOfflineLockOverlay(until);
            }
          } else if (!offlineDetected) {
            if (Store && typeof Store.clearLocalSessionForLogout === 'function') {
              Store.clearLocalSessionForLogout();
            }
            if (isIndexPage() && AuthGate && typeof AuthGate.showCooldownNotice === 'function') {
              AuthGate.showCooldownNotice(until);
            } else if (global.location) {
              global.location.href = `/?auth=anti_addiction&cooldownUntil=${encodeURIComponent(String(until))}`;
            }
          }
        }
      } catch (_) {}
    });
  }

  function previewNpcWarning() {
    const st = getStatus();
    showFiveMinuteNpcPopup(Object.assign({}, st, { remainingMs: WARN_BEFORE_MS }));
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.AntiAddiction = {
    WARN_BEFORE_MS,
    COOLDOWN_MS,
    getEstDayKey,
    getLimitMsForAge,
    getStatus,
    resolveCurrentMapNpc,
    showFiveMinuteNpcPopup,
    closeFiveMinutePopup,
    previewNpcWarning,
    resetLocalCooldown,
    sendHeartbeat: sendOnlineHeartbeat,
    onAgeChanged: () => {
      tick();
    }
  };

  if (doc && doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window);
