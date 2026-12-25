(function (global) {
  'use strict';

  const STORAGE_KEY = 'ghibli_valley_rpg_v1';
  const ACTIVE_ROOM_KEY = 'emi_active_room_v1';
  const DISPLAY_SID_KEY = 'emi_display_sid_v1';
  const VO_COLLAPSED_SESSION_KEY = 'emi_vo_collapsed_session_v1';
  const LAST_GENDER_KEY = 'emi_last_gender_v1';
  const SELF_SCRIPT_SRC = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';

  function storageKeyForRoom(roomCode) {
    const clean = String(roomCode || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return (!clean || clean === 'wind-valley') ? STORAGE_KEY : `${STORAGE_KEY}::${clean}`;
  }

  function getInitialActiveRoom() {
    try {
      const r = global.sessionStorage ? global.sessionStorage.getItem(ACTIVE_ROOM_KEY) : '';
      if (r && /^[a-z0-9][a-z0-9_-]{1,23}$/i.test(r)) return r.toLowerCase();
    } catch (_) {}
    return 'wind-valley';
  }

  let activeRoomCode = getInitialActiveRoom();
  let activeStorageKey = storageKeyForRoom(activeRoomCode);

  function setActiveRoomKey(roomCode) {
    const clean = String(roomCode || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'wind-valley';
    activeRoomCode = clean;
    activeStorageKey = storageKeyForRoom(clean);
    try {
      if (global.sessionStorage) global.sessionStorage.setItem(ACTIVE_ROOM_KEY, clean);
    } catch (_) {}
    return activeStorageKey;
  }
  const IS_OFFLINE_LOCAL = (typeof location !== 'undefined' && location.protocol === 'file:');
  const NICKNAME_RE = /^[A-Za-z0-9]{2,16}$/;
  const REFLECTION_TARGETS = { herbs: 3, calms: 2, battles: 1 };
  const MAX_PLAYER_LEVEL = 150;
  const VOYAGE_WORLDS = ['atlantis-world', 'lava-crystal-world', 'alpha-world'];
  const VOYAGE_SKILL_WORLDS = {
    'stilltide-echo': 'atlantis-world',
    'core-refraction': 'lava-crystal-world'
  };
  const WORLD_PROGRESSION_ORDER = [
    'ghibli-valley',
    'taohuagu',
    'dragon-masters-world',
    'van-gogh-world',
    'qingming-shanghe-tu',
    'oriental-cyberpunk-world',
    'egypt-giza-world',
    'mars-world',
    'rainbow-crystal-world',
    'celestial-palace',
    ...VOYAGE_WORLDS
  ];

  const WORLD_CLEAR_REQUIREMENTS = {
    'ghibli-valley': {
      clues: ['clue_portal', 'clue_herbs', 'clue_beasts', 'clue_windmill'],
      npcs: ['npc_guide', 'npc_herbalist', 'npc_scholar', 'npc_engineer'],
      bossId: 'boss_portal_warden'
    },
    taohuagu: {
      clues: ['clue_thg_1', 'clue_thg_2', 'clue_thg_3', 'clue_thg_4', 'clue_thg_5'],
      npcs: ['npc_thg_fairy', 'npc_thg_herbalist', 'npc_thg_angler', 'npc_thg_bard', 'npc_thg_fox_envoy'],
      bossId: 'boss_sylvan_guardian'
    },
    'dragon-masters-world': {
      clues: ['clue_drg_1', 'clue_drg_2', 'clue_drg_3', 'clue_drg_4'],
      npcs: ['npc_drg_trainer', 'npc_drg_keeper', 'npc_drg_scholar', 'npc_drg_flute'],
      bossId: 'boss_dragon_master'
    },
    'van-gogh-world': {
      clues: ['clue_vg_1', 'clue_vg_2', 'clue_vg_3', 'clue_vg_4'],
      npcs: ['npc_vg_vincent', 'npc_vg_gleaner', 'npc_vg_colorist', 'npc_vg_postman'],
      bossId: 'boss_vangogh_spirit'
    },
    'qingming-shanghe-tu': {
      clues: ['clue_qm_1', 'clue_qm_2', 'clue_qm_3', 'clue_qm_4'],
      npcs: ['npc_qm_teamaster', 'npc_qm_boatman', 'npc_qm_painter', 'npc_qm_apothecary'],
      bossId: 'boss_qingming_qilin'
    },
    'oriental-cyberpunk-world': {
      clues: ['clue_cyb_1', 'clue_cyb_2', 'clue_cyb_3', 'clue_cyb_4'],
      npcs: ['npc_cyb_youth_duo', 'npc_cyb_xuanweizi', 'npc_cyb_roboshop', 'npc_hyd_mo'],
      bossId: 'boss_cyber_overlord'
    },
    'egypt-giza-world': {
      clues: ['clue_egy_1', 'clue_egy_2', 'clue_egy_3', 'clue_egy_4'],
      npcs: ['npc_egy_archaeologist', 'npc_egy_astronomer', 'npc_egy_mason', 'npc_egy_cipher'],
      bossId: 'boss_egypt_guardian'
    },
    'mars-world': {
      clues: ['clue_mrs_1', 'clue_mrs_2', 'clue_mrs_3', 'clue_mrs_4'],
      npcs: ['npc_mrs_captain', 'npc_mrs_botanist', 'npc_mrs_observer', 'npc_mrs_elder'],
      bossId: 'boss_pyro_overlord'
    },
    'rainbow-crystal-world': {
      clues: ['clue_rc_1', 'clue_rc_2', 'clue_rc_3', 'clue_rc_4'],
      npcs: ['npc_rc_root', 'npc_rc_heart', 'npc_rc_focus', 'npc_rc_crown'],
      bossId: 'boss_crystal_guardian'
    },
    'celestial-palace': {
      clues: ['clue_cel_1', 'clue_cel_2', 'clue_cel_3', 'clue_cel_4'],
      npcs: ['npc_cel_envoy', 'npc_cel_alchemy', 'npc_cel_vault', 'npc_cel_meditator'],
      bossId: 'boss_celestial_guardian'
    },
    'atlantis-world': {
      clues: ['clue_atlantis_reef', 'clue_atlantis_jelly', 'clue_atlantis_temple', 'clue_atlantis_seal'],
      npcs: ['npc_atl_milo', 'npc_atl_xiaoxi', 'npc_atl_lizhou', 'npc_atl_lanyin'],
      bossId: 'boss_atlantis_echo',
      voyageLevel: 130,
      firstClearItem: 'atlantis_star_chart'
    },
    'lava-crystal-world': {
      clues: ['clue_lava_lantern', 'clue_lava_rubbing', 'clue_lava_conduit', 'clue_lava_mirror'],
      npcs: ['npc_lava_glim', 'npc_lava_slowhill', 'npc_lava_redtail', 'npc_lava_bluewing'],
      bossId: 'boss_lava_warden',
      voyageLevel: 140,
      firstClearItem: 'lava_pass_seal'
    },
    'alpha-world': {
      clues: ['clue_alpha_wind', 'clue_alpha_lamp', 'clue_alpha_letter', 'clue_alpha_whistle'],
      npcs: ['npc_alpha_reed', 'npc_alpha_pip', 'npc_alpha_ring', 'npc_alpha_bellfruit'],
      bossId: 'boss_alpha_starcrown',
      voyageLevel: 150
    }
  };

  const BOSS_TO_WORLD_ID = {};
  for (const [wId, req] of Object.entries(WORLD_CLEAR_REQUIREMENTS)) {
    if (req && req.bossId) BOSS_TO_WORLD_ID[req.bossId] = wId;
  }

  const POST_VALLEY_WORLDS = [
    'taohuagu',
    'dragon-masters-world',
    'van-gogh-world',
    'candy-clay-world',
    'chocolate-world',
    'qingming-shanghe-tu',
    'oriental-cyberpunk-world',
    'hongyadong',
    'egypt-giza-world',
    'mars-world',
    'rainbow-crystal-world',
    'celestial-palace',
    'oriental-cyberpunk-finale',
    ...VOYAGE_WORLDS
  ];

  const VALLEY_NPC_CLUE_MAP = {
    npc_guide: 'clue_portal',
    npc_herbalist: 'clue_herbs',
    npc_scholar: 'clue_beasts',
    npc_engineer: 'clue_windmill'
  };

  const STARTER_OWNED_EQUIP_SET = new Set([
    'wp_wood_sword',
    'wp_wind_saber',
    'top_linen_vest',
    'pants_traveler',
    'boot_leather',
    'fly_glider',
    'acc_wind_cloak',
    'acc_jade_ring'
  ]);

  const HERB_INV_KEYS = new Set(['herb_heal', 'herb_mint', 'herb_bell']);

  function getReflectionTargetsForWorld(worldId) {
    const idx = WORLD_PROGRESSION_ORDER.indexOf(String(worldId || '').trim());
    const bonus = idx >= 0 ? Math.floor(idx / 2) : 0;
    return {
      herbs: REFLECTION_TARGETS.herbs + bonus,
      calms: REFLECTION_TARGETS.calms + bonus,
      battles: REFLECTION_TARGETS.battles + bonus
    };
  }

  function resolveWorldIdForNpc(npcId, worldIdOpt) {
    const explicit = String(worldIdOpt || '').trim();
    if (explicit) return explicit;
    const id = String(npcId || '').trim();
    if (id) {
      const cfgs = global.GHIBLI_RPG && global.GHIBLI_RPG.WORLD_CONFIGS;
      if (cfgs && typeof cfgs === 'object') {
        for (const [wid, wCfg] of Object.entries(cfgs)) {
          if (Array.isArray(wCfg && wCfg.npcs) && wCfg.npcs.some((n) => n && n.id === id)) {
            return wid;
          }
        }
      }
      if (id.startsWith('npc_thg_')) return 'taohuagu';
      if (id.startsWith('npc_drg_')) return 'dragon-masters-world';
      if (id.startsWith('npc_vg_') || id.startsWith('npc_vangogh_')) return 'van-gogh-world';
      if (id.startsWith('npc_qm_') || id.startsWith('npc_qingming_')) return 'qingming-shanghe-tu';
      if (id.startsWith('npc_cyb_')) return 'oriental-cyberpunk-world';
      if (id.startsWith('npc_egy_') || id.startsWith('npc_egypt_')) return 'egypt-giza-world';
      if (id.startsWith('npc_mrs_')) return 'mars-world';
      if (id.startsWith('npc_rc_') || id.startsWith('npc_cry_') || id.startsWith('npc_crystal_')) return 'rainbow-crystal-world';
      if (id.startsWith('npc_cel_')) return 'celestial-palace';
      for (const wid of VOYAGE_WORLDS) {
        if (WORLD_CLEAR_REQUIREMENTS[wid].npcs.includes(id)) return wid;
      }
    }
    return 'ghibli-valley';
  }

  function getReflectionTargetsForNpc(npcId, worldIdOpt) {
    return getReflectionTargetsForWorld(resolveWorldIdForNpc(npcId, worldIdOpt));
  }

  const MISTAKE_COOLDOWN_MS = 6 * 60 * 1000;
  const DEFAULT_HERB_RESPAWN_MS = 45000;
  const MIN_PLAYER_AGE = 10;
  const MAX_PLAYER_AGE = 15;
  const DEFAULT_PLAYER_AGE = 11;
  const DEFAULT_PLAYER_GENDER = 'girl';
  const ANTI_ADDICTION_WARN_MS = 5 * 60 * 1000;
  const ANTI_ADDICTION_COOLDOWN_MS = 6 * 60 * 60 * 1000;
  const ANTI_ADDICTION_TIMEZONE = 'America/New_York';
  const subscribers = new Set();
  let antiAddictionSnapshot = null;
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

  function getAntiAddictionLimitMs(age) {
    const clean = normalizePlayerAge(age);
    const eff = clean !== null ? clean : DEFAULT_PLAYER_AGE;
    if (eff <= 12) return 35 * 60 * 1000;
    if (eff === 13) return 45 * 60 * 1000;
    return 60 * 60 * 1000;
  }

  function applyAntiAddictionSnapshot(snap, opts = {}) {
    if (!snap || typeof snap !== 'object') {
      antiAddictionSnapshot = null;
    } else {
      antiAddictionSnapshot = Object.assign({
        mode: 'online',
        syncedAtLocalMs: Date.now(),
        estDayKey: snap.estDayKey || getEstDayKey(Number(snap.serverNow || Date.now()))
      }, snap);
      const snapAge = normalizePlayerAge(snap.age);
      if (opts.allowAgeOverwrite !== false && !hasPendingCloudSync && snapAge !== null && state.playerAge !== snapAge) {
        state.playerAge = snapAge;
        saveToLocal(state);
      }
    }
    notify();
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      try {
        global.dispatchEvent(new global.CustomEvent('emi:anti-addiction-update', { detail: antiAddictionSnapshot }));
      } catch (_) {}
    }
    return antiAddictionSnapshot;
  }

  function getAntiAddictionSnapshot() {
    return antiAddictionSnapshot;
  }

  function getAntiAddictionStatus() {
    const AA = global.GHIBLI_RPG && global.GHIBLI_RPG.AntiAddiction;
    if (AA && typeof AA.getStatus === 'function') {
      return AA.getStatus();
    }
    const age = getPlayerAge();
    const limitMs = getAntiAddictionLimitMs(age);
    const now = Date.now();
    if (antiAddictionSnapshot && antiAddictionSnapshot.mode === 'online') {
      if (antiAddictionSnapshot.blocked && Number(antiAddictionSnapshot.cooldownUntil) > now) {
        return {
          mode: 'online',
          authenticated: true,
          age,
          limitMs,
          onlineMs: 0,
          remainingMs: 0,
          cooldownUntil: Number(antiAddictionSnapshot.cooldownUntil),
          remainingCooldownMs: Math.max(0, Number(antiAddictionSnapshot.cooldownUntil) - now),
          blocked: true,
          cycleId: Number(antiAddictionSnapshot.cycleId) || 0,
          warnBeforeMs: ANTI_ADDICTION_WARN_MS,
          cooldownMs: ANTI_ADDICTION_COOLDOWN_MS
        };
      }
      const nowEstDayKey = getEstDayKey(now);
      const snapDayKey = antiAddictionSnapshot.estDayKey || getEstDayKey(Number(antiAddictionSnapshot.syncedAtLocalMs || antiAddictionSnapshot.serverNow || now));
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
          warnBeforeMs: ANTI_ADDICTION_WARN_MS,
          cooldownMs: ANTI_ADDICTION_COOLDOWN_MS
        };
      }
      const elapsed = Math.max(0, now - Number(antiAddictionSnapshot.syncedAtLocalMs || now));
      const onlineMs = Math.min(limitMs, Math.max(0, Number(antiAddictionSnapshot.onlineMs || 0) + elapsed));
      return {
        mode: 'online',
        authenticated: true,
        age,
        limitMs,
        onlineMs,
        remainingMs: Math.max(0, limitMs - onlineMs),
        cooldownUntil: 0,
        remainingCooldownMs: 0,
        blocked: false,
        cycleId: Number(antiAddictionSnapshot.cycleId) || 0,
        estDayKey: snapDayKey,
        warnBeforeMs: ANTI_ADDICTION_WARN_MS,
        cooldownMs: ANTI_ADDICTION_COOLDOWN_MS
      };
    }
    return {
      mode: IS_OFFLINE_LOCAL ? 'offline-local' : 'pending',
      authenticated: IS_OFFLINE_LOCAL,
      age,
      limitMs,
      onlineMs: 0,
      remainingMs: limitMs,
      cooldownUntil: 0,
      remainingCooldownMs: 0,
      blocked: false,
      cycleId: 0,
      warnBeforeMs: ANTI_ADDICTION_WARN_MS,
      cooldownMs: ANTI_ADDICTION_COOLDOWN_MS
    };
  }

  function handleAntiAddictionRedirect(cooldownUntil) {
    if (cloudDisabled || !global.location) return;
    const pathname = String(global.location.pathname || '');
    const isAdmin = /^\/admin(\.html)?\/?$/i.test(pathname);
    if (isAdmin) return;
    const until = Math.max(0, Number(cooldownUntil) || (Date.now() + ANTI_ADDICTION_COOLDOWN_MS));
    clearLocalSessionForLogout();
    applyAntiAddictionSnapshot(null);
    const isIndex = pathname === '/' || /^\/index(\.html)?\/?$/i.test(pathname);
    if (isIndex) {
      const AG = global.GHIBLI_RPG && global.GHIBLI_RPG.AuthGate;
      if (AG && typeof AG.showCooldownNotice === 'function') {
        AG.showCooldownNotice(until);
      }
      return;
    }
    global.location.href = `/?auth=anti_addiction&cooldownUntil=${encodeURIComponent(String(until))}`;
  }

  function normalizePlayerAge(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Math.round(Number(val));
    if (!Number.isFinite(n) || n < MIN_PLAYER_AGE || n > MAX_PLAYER_AGE) return null;
    return n;
  }

  function normalizePlayerGender(val) {
    if (val === null || val === undefined || val === '') return null;
    const s = String(val).trim().toLowerCase();
    if (s === 'boy' || s === 'male' || s === 'm' || s === '男' || s === '男孩') return 'boy';
    if (s === 'girl' || s === 'female' || s === 'f' || s === '女' || s === '女孩') return 'girl';
    return null;
  }

  function getDefaultAvatarForGender(gender) {
    const g = normalizePlayerGender(gender) || DEFAULT_PLAYER_GENDER;
    return g === 'boy' ? 'adventure-boy' : 'pastoral-adventurer';
  }

  function generatePlayerId() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return 'p_' + global.crypto.randomUUID().slice(0, 12);
    }
    return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function generateUniqueId() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `EMI-${seg()}-${seg()}`;
  }

  function generatePublicHandle() {
    const chars = '23456789abcdefghjkmnpqrstuvwxyz';
    return 'h_' + Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }

  function createDefaultBackyard() {
    return {
      npcTalked: false,
      rulesLearned: false,
      starterPlotsClaimed: false,
      crystalPlots: 0,
      crystalSlots: [],
      herbPlots: 0,
      herbSlots: [],
      pondSpots: 0,
      pondSlots: [],
      pondDailyDate: '',
      pondDailyCasts: 0,
      pondDailySlotCasts: [0, 0, 0, 0, 0],
      friendStealDailyDate: '',
      friendStealCrystalUsed: 0,
      friendStealHerbUsed: 0,
      simFriendSteals: {},
      lv30CongratsPending: false,
      lv30CongratsShown: false,
      ownedRods: ['rod_1_bamboo'],
      activeRodId: 'rod_1_bamboo'
    };
  }

  function createDefaultCottage() {
    return {
      ownedHouses: [],
      activeHouseId: null,
      ownedDecor: [],
      ownedDecorCounts: {},
      placed: {
        lamp: null,
        seat: null,
        table: null,
        rug: null,
        cornerL: null,
        cornerR: null,
        window: null,
        wardrobe: null
      },
      transforms: {},
      placedItems: [],
      houseLayouts: {},
      guestbook: [],
      friendGuestbooks: {},
      seededGuestbookFriends: [],
      guestbookSeenAt: 0,
      likesReceived: 0,
      likedToday: {}
    };
  }

  function sanitizeGuestbookMessage(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const text = String(raw.text || '').replace(/[\r\n\t]+/g, ' ').replace(/[\x00-\x1f]/g, '').trim().slice(0, 120);
    if (!text) return null;
    const id = String(raw.id || '').trim().slice(0, 48);
    const authorHandle = String(raw.authorHandle || '').trim().slice(0, 32);
    if (!id || !authorHandle) return null;
    const parentId = raw.parentId ? String(raw.parentId).trim().slice(0, 48) : '';
    const replyToNickname = (parentId && raw.replyToNickname)
      ? String(raw.replyToNickname).trim().slice(0, 24)
      : '';
    return {
      id,
      parentId,
      replyToNickname,
      authorHandle,
      authorNickname: String(raw.authorNickname || authorHandle).trim().slice(0, 24) || authorHandle,
      authorLevel: Math.max(1, Math.floor(Number(raw.authorLevel) || 1)),
      text,
      textEn: raw.textEn ? String(raw.textEn).slice(0, 140) : '',
      createdAt: Math.max(0, Math.floor(Number(raw.createdAt) || Date.now()))
    };
  }

  function inferDecorSlot(decorId, explicitSlot) {
    if (explicitSlot) return explicitSlot;
    const bd = (global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA) || null;
    const def = bd && bd.getDecorDef && bd.getDecorDef(decorId);
    if (def && def.slot) return def.slot;
    const id = String(decorId || '');
    if (id.startsWith('lamp_')) return 'lamp';
    if (id.startsWith('wardrobe_')) return 'wardrobe';
    if (id.startsWith('nightstand_')) return 'nightstand';
    if (id.startsWith('bookcase_')) return 'bookcase';
    if (id.startsWith('bedlamp_')) return 'bedlamp';
    if (id === 'chair_swivel_light' || id.startsWith('desk_')) return 'table';
    if (id.startsWith('sofa_') || id.startsWith('bed_') || id.startsWith('swing_') || id.startsWith('chair_')) return 'seat';
    if (id.startsWith('rug_')) return 'rug';
    return 'cornerL';
  }

  function getDecorSlotCandidates(slotKey, decorId) {
    if (slotKey === 'lamp') {
      return [
        { x: 1.45, y: 2.81, z: 0.10, scale: 1.0, rotY: 0 },
        { x: 1.55, y: 5.65, z: -0.10, scale: 1.0, rotY: 0 },
        { x: -1.65, y: 2.81, z: -0.35, scale: 1.0, rotY: 0 },
        { x: -1.65, y: 5.65, z: -0.35, scale: 1.0, rotY: 0 },
        { x: 0.45, y: 2.81, z: 0.95, scale: 1.0, rotY: 0 },
        { x: 0.55, y: 5.65, z: 0.85, scale: 1.0, rotY: 0 }
      ];
    }
    if (slotKey === 'seat') {
      return String(decorId || '').startsWith('bed_')
        ? [
            { x: 1.55, y: 3.01, z: -1.15, scale: 1.0, rotY: 0 },
            { x: 1.25, y: 0.16, z: -0.25, scale: 1.0, rotY: 0 },
            { x: 1.55, y: 3.01, z: 0.85, scale: 1.0, rotY: 0 }
          ]
        : [
            { x: 1.05, y: 0.16, z: -0.25, scale: 1.0, rotY: 0 },
            { x: 1.55, y: 0.16, z: 1.15, scale: 1.0, rotY: 0 },
            { x: 1.45, y: 3.01, z: 0.95, scale: 1.0, rotY: 0 },
            { x: -1.75, y: 0.16, z: 1.45, scale: 1.0, rotY: 0 }
          ];
    }
    if (slotKey === 'wardrobe') {
      const id = String(decorId || '');
      const isSlim = id === 'wardrobe_starter_classic' || id.startsWith('wardrobe_1d_');
      return isSlim
        ? [
            { x: 0.58, y: 3.01, z: -1.96, scale: 1.0, rotY: 0 },
            { x: 2.55, y: 3.01, z: -1.85, scale: 1.0, rotY: 0 },
            { x: 2.45, y: 0.16, z: -1.95, scale: 1.0, rotY: 0 },
            { x: -2.25, y: 0.16, z: 1.55, scale: 1.0, rotY: 1.57 }
          ]
        : [
            { x: 2.55, y: 3.01, z: -1.85, scale: 1.0, rotY: 0 },
            { x: 2.45, y: 0.16, z: -1.95, scale: 1.0, rotY: 0 },
            { x: 2.55, y: 3.01, z: 0.95, scale: 1.0, rotY: 0 },
            { x: -2.25, y: 0.16, z: 1.55, scale: 1.0, rotY: 1.57 }
          ];
    }
    if (slotKey === 'nightstand') {
      return [
        { x: 2.58, y: 3.01, z: -1.72, scale: 1.0, rotY: 0 },
        { x: 0.58, y: 3.01, z: -1.72, scale: 1.0, rotY: 0 },
        { x: 2.58, y: 0.16, z: -1.72, scale: 1.0, rotY: 0 }
      ];
    }
    if (slotKey === 'bookcase') {
      return [
        { x: 2.52, y: 0.16, z: -0.45, scale: 1.0, rotY: -1.57 },
        { x: 2.52, y: 3.01, z: 0.85, scale: 1.0, rotY: -1.57 },
        { x: -0.30, y: 0.16, z: -2.02, scale: 1.0, rotY: 0 }
      ];
    }
    if (slotKey === 'bedlamp') {
      return [
        { x: 2.58, y: 3.57, z: -1.72, scale: 1.0, rotY: 0 },
        { x: 0.58, y: 3.57, z: -1.72, scale: 1.0, rotY: 0 },
        { x: 2.18, y: 0.88, z: -1.78, scale: 1.0, rotY: 0 }
      ];
    }
    if (slotKey === 'table') {
      if (decorId === 'chair_swivel_light') {
        return [
          { x: 2.05, y: 0.16, z: -1.05, scale: 1.0, rotY: 0 },
          { x: 1.05, y: 0.16, z: 0.95, scale: 1.0, rotY: 0 },
          { x: 2.05, y: 3.01, z: 0.95, scale: 1.0, rotY: 0 }
        ];
      }
      return [
        { x: 2.18, y: 0.16, z: -1.78, scale: 1.0, rotY: 0 },
        { x: 0.95, y: 0.16, z: 0.95, scale: 1.0, rotY: 0 },
        { x: 2.05, y: 3.01, z: 0.95, scale: 1.0, rotY: 0 },
        { x: -1.65, y: 0.16, z: 1.55, scale: 1.0, rotY: 0 }
      ];
    }
    if (slotKey === 'rug') {
      return [
        { x: 1.45, y: 0.16, z: 1.08, scale: 0.84, rotY: 0 },
        { x: 1.55, y: 3.01, z: 0.55, scale: 0.78, rotY: 0 },
        { x: 0.85, y: 0.16, z: -0.55, scale: 0.78, rotY: 0 }
      ];
    }
    if (slotKey === 'cornerL') {
      return [
        { x: -2.15, y: 0.16, z: 1.68, scale: 1.0, rotY: 0 },
        { x: -1.25, y: 0.16, z: 1.75, scale: 1.0, rotY: 0 },
        { x: 0.55, y: 3.01, z: 1.55, scale: 1.0, rotY: 0 },
        { x: 2.45, y: 3.01, z: 1.55, scale: 1.0, rotY: 0 }
      ];
    }
    if (slotKey === 'cornerR') {
      return [
        { x: 2.52, y: 0.16, z: 1.72, scale: 1.0, rotY: 0 },
        { x: 2.52, y: 0.16, z: 0.35, scale: 1.0, rotY: 0 },
        { x: 2.52, y: 3.01, z: 1.55, scale: 1.0, rotY: 0 },
        { x: 0.55, y: 0.16, z: 1.75, scale: 1.0, rotY: 0 }
      ];
    }
    if (slotKey === 'window') {
      return [
        { x: 1.45, y: 1.08, z: -2.18, scale: 1.0, rotY: 0 },
        { x: 1.45, y: 3.93, z: -2.18, scale: 1.0, rotY: 0 },
        { x: 0.75, y: 1.08, z: -2.18, scale: 1.0, rotY: 0 },
        { x: 2.15, y: 3.93, z: -2.18, scale: 1.0, rotY: 0 }
      ];
    }
    return [{ x: 0, y: 0.16, z: 0, scale: 1.0, rotY: 0 }];
  }

  function getDefaultDecorTransform(slotKey, decorId) {
    const resolvedSlot = inferDecorSlot(decorId, slotKey);
    const list = getDecorSlotCandidates(resolvedSlot, decorId);
    return Object.assign({}, list[0]);
  }

  function findNonOverlappingDecorTransform(slotKey, decorId, existingItems) {
    const resolvedSlot = inferDecorSlot(decorId, slotKey);
    const candidates = getDecorSlotCandidates(resolvedSlot, decorId);
    const items = Array.isArray(existingItems) ? existingItems : [];
    const dist3 = (a, b) => {
      const dx = (Number(a.x) || 0) - (Number(b.x) || 0);
      const dy = (Number(a.y) || 0) - (Number(b.y) || 0);
      const dz = (Number(a.z) || 0) - (Number(b.z) || 0);
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
    };
    for (const c of candidates) {
      if (items.every((it) => dist3(c, it) >= 0.55)) {
        return Object.assign({}, c);
      }
    }
    const base = Object.assign({}, candidates[0]);
    for (let step = 1; step <= 16; step++) {
      const angle = step * 0.9;
      const rad = 0.65 + (step % 3) * 0.35;
      const trial = {
        x: Math.max(-2.6, Math.min(2.6, Math.round((base.x + Math.cos(angle) * rad) * 100) / 100)),
        y: base.y,
        z: Math.max(-2.1, Math.min(2.1, Math.round((base.z + Math.sin(angle) * rad) * 100) / 100)),
        scale: base.scale,
        rotY: base.rotY
      };
      if (items.every((it) => dist3(trial, it) >= 0.45)) return trial;
    }
    return base;
  }

  function resolveTargetHouseId(cot, targetHouseId) {
    const owned = Array.isArray(cot && cot.ownedHouses) ? cot.ownedHouses : [];
    if (targetHouseId && owned.includes(String(targetHouseId))) return String(targetHouseId);
    if (cot && cot.activeHouseId && (!owned.length || owned.includes(String(cot.activeHouseId)))) {
      return String(cot.activeHouseId);
    }
    return owned[0] ? String(owned[0]) : '__unassigned__';
  }

  function getTotalPlacedDecorCountsFromCottage(cot) {
    const out = {};
    if (!cot || typeof cot !== 'object') return out;
    const layouts = (cot.houseLayouts && typeof cot.houseLayouts === 'object' && !Array.isArray(cot.houseLayouts))
      ? cot.houseLayouts
      : null;
    if (layouts && Object.keys(layouts).length > 0) {
      for (const list of Object.values(layouts)) {
        if (!Array.isArray(list)) continue;
        for (const it of list) {
          if (it && it.decorId) out[it.decorId] = (out[it.decorId] || 0) + 1;
        }
      }
      return out;
    }
    const items = Array.isArray(cot.placedItems) ? cot.placedItems : [];
    for (const it of items) {
      if (it && it.decorId) out[it.decorId] = (out[it.decorId] || 0) + 1;
    }
    return out;
  }

  function getTotalPlacedDecorCount(cot, decorId) {
    return getTotalPlacedDecorCountsFromCottage(cot)[decorId] || 0;
  }

  function syncLegacyCottageMirrors(cot) {
    if (!cot || typeof cot !== 'object') return;
    if (!cot.houseLayouts || typeof cot.houseLayouts !== 'object' || Array.isArray(cot.houseLayouts)) {
      cot.houseLayouts = {};
    }
    const owned = Array.isArray(cot.ownedHouses) ? cot.ownedHouses : [];
    const activeKey = (cot.activeHouseId && (!owned.length || owned.includes(String(cot.activeHouseId))))
      ? String(cot.activeHouseId)
      : (owned[0] ? String(owned[0]) : '__unassigned__');
    if (!Array.isArray(cot.houseLayouts[activeKey])) {
      cot.houseLayouts[activeKey] = Array.isArray(cot.placedItems)
        ? cot.placedItems.map((it) => Object.assign({}, it))
        : [];
    }
    cot.placedItems = cot.houseLayouts[activeKey].map((it) => Object.assign({}, it));
    const counts = (cot.ownedDecorCounts && typeof cot.ownedDecorCounts === 'object') ? cot.ownedDecorCounts : {};
    cot.ownedDecor = Object.keys(counts).filter((id) => Number(counts[id]) > 0);
    const placed = { lamp: null, seat: null, table: null, rug: null, cornerL: null, cornerR: null, window: null, wardrobe: null };
    const transforms = {};
    for (const it of cot.placedItems) {
      if (!it || !it.decorId) continue;
      const slotKey = inferDecorSlot(it.decorId);
      if (Object.prototype.hasOwnProperty.call(placed, slotKey) && !placed[slotKey]) {
        placed[slotKey] = it.decorId;
        transforms[slotKey] = {
          x: it.x,
          y: it.y,
          z: it.z,
          scale: it.scale,
          rotY: it.rotY
        };
      }
    }
    cot.placed = placed;
    cot.transforms = transforms;
  }

  function sanitizeCottageTransform(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const x = Number(raw.x);
    const y = Number(raw.y);
    const z = Number(raw.z);
    const scale = raw.scale === undefined ? 1 : Number(raw.scale);
    const rotY = raw.rotY === undefined ? 0 : Number(raw.rotY);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(scale) || !Number.isFinite(rotY)) {
      return null;
    }
    const clampRound = (val, min, max, factor) => {
      const clamped = Math.max(min, Math.min(max, val));
      return Math.round(clamped * factor) / factor;
    };
    return {
      x: clampRound(x, -3.0, 3.0, 100),
      y: clampRound(y, 0.0, 5.8, 100),
      z: clampRound(z, -2.4, 2.4, 100),
      scale: clampRound(scale, 0.4, 2.2, 100),
      rotY: clampRound(rotY, -Math.PI * 2, Math.PI * 2, 1000)
    };
  }

  function createDefaultBazaar() {
    return {
      myListings: [],
      boughtSimIds: []
    };
  }

  function getLocalDateKey(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createDefaultCyberStory() {
    return {
      partyJoined: false,
      xuanweiziDone: false,
      hongyadongUnlocked: false,
      hasMoKey: false,
      broadcastSeen: false,
      hasRoboBox: false,
      boxOpened: false,
      libraryUnlocked: false,
      libraryDecrypted: false,
      libraryWrongAttempts: 0,
      hintonMet: false,
      alarmTriggered: false,
      escapedToEgypt: false,
      finaleIntroSeen: false,
      bunkerDarryDefeated: false,
      bunkerDuoDefeated: false,
      auroraEndingSeen: false
    };
  }

  function createDefaultMarsStory() {
    return {
      pyroPostBattleSeen: false,
      spiritEyeOpened: false,
      crystalPortalOpened: false,
      secretPortalsHinted: false
    };
  }

  function createDefaultCelestialStory() {
    return {
      postBossDialogueDone: false,
      immortalHerbUnlocked: false
    };
  }

  function createDefaultVanGoghStory() {
    return {
      postBossDialogueDone: false,
      candyPortalOpened: false
    };
  }

  function createDefaultDragonStory() {
    return {
      makerIntroDone: false,
      candyPortalOpened: false,
      bossAwakenNotified: false
    };
  }

  function createDefaultCrystalStory() {
    return {
      pillarMet: false,
      litChakras: 0,
      lastLitDate: '',
      activeChakraIdx: -1,
      bossGuided: false
    };
  }

  function createDefaultHabitState(dateKey = getLocalDateKey()) {
    return {
      habitDate: dateKey,
      bagOrganized: false,
      bagSortedAt: 0,
      sortedItemIds: {},
      toolsTidy: false,
      toolsReturnedCount: 0,
      toolsSlots: { measure: null, strike: null, nav: null, prune: null },
      scheduleActive: false,
      scheduleBlocks: { sleep: null, study: null, outdoor: null, creative: null },
      routineAligned: false,
      routineConfig: { wakeTime: '', sleepTime: '', moodKey: 'morning' },
      breathingUnlocked: false,
      breathingActive: false,
      breathingMinutesToday: 0,
      dailyClaimed: { backpack: false, tools: false, schedule: false, routine: false, breathing: false },
      habitStreak: 0
    };
  }

  function ensureDailyHabitReset(targetState, persist = false) {
    if (!targetState || typeof targetState !== 'object') return false;
    const today = getLocalDateKey();
    const h = targetState.habitState;
    if (h && h.habitDate === today) return false;
    const prevStreak = h ? Math.max(0, Math.floor(Number(h.habitStreak) || 0)) : 0;
    const prevToolsCount = h ? Math.max(0, Math.floor(Number(h.toolsReturnedCount) || 0)) : 0;
    const prevMoodKey = (h && h.routineConfig && h.routineConfig.moodKey) ? String(h.routineConfig.moodKey).slice(0, 16) : 'morning';
    const prevBreathingUnlocked = Boolean(h && h.breathingUnlocked);
    const fresh = createDefaultHabitState(today);
    fresh.habitStreak = prevStreak;
    fresh.toolsReturnedCount = prevToolsCount;
    fresh.breathingUnlocked = prevBreathingUnlocked;
    fresh.routineConfig = { wakeTime: '', sleepTime: '', moodKey: prevMoodKey };
    targetState.habitState = fresh;
    if (persist) saveToLocal(targetState);
    return true;
  }

  function sanitizeHerbRespawns(rawMap, now = Date.now()) {
    const clean = {};
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return clean;
    const cutoff = Number(now) || Date.now();
    let count = 0;
    for (const [rawKey, rawVal] of Object.entries(rawMap)) {
      if (count >= 256) break;
      const key = String(rawKey || '').trim();
      if (!key) continue;
      const ts = Math.floor(Number(rawVal) || 0);
      if (Number.isFinite(ts) && ts > cutoff) {
        clean[key] = ts;
        count += 1;
      }
    }
    return clean;
  }

  function createDefaultOnboarding() {
    return {
      claimed: {},
      checklistCollapsed: false,
      retroV1Applied: 0,
      welcomePromptShown: false,
      pendingRetroSummary: null
    };
  }

  function createDefaultState(existingId, existingUniqueId, existingHandle) {
    return {
      version: 1,
      playerId: existingId || generatePlayerId(),
      uniqueId: existingUniqueId || generateUniqueId(),
      publicHandle: existingHandle || generatePublicHandle(),
      nickname: 'WindTraveler',
      playerAge: DEFAULT_PLAYER_AGE,
      playerGender: DEFAULT_PLAYER_GENDER,
      roomCode: 'wind-valley',
      level: 1,
      xp: 0,
      hp: 100,
      maxHp: 100,
      mp: 60,
      maxMp: 60,
      gold: 20,
      inventory: {
        herb_heal: 1
      },
      clues: [],
      completedNpcs: {},
      npcStages: {},
      seenOpenings: {},
      visitedWorlds: { 'ghibli-valley': true },
      empathyCalms: {},
      cyberStory: createDefaultCyberStory(),
      marsStory: createDefaultMarsStory(),
      celestialStory: createDefaultCelestialStory(),
      vanGoghStory: createDefaultVanGoghStory(),
      dragonStory: createDefaultDragonStory(),
      crystalStory: createDefaultCrystalStory(),
      habitState: createDefaultHabitState(),
      defeatedBeasts: {},
      herbRespawns: {},
      battleStats: {
        wins: 0,
        totalHerbs: 0,
        worldKills: {},
        worldCoreMisses: {}
      },
      avatarId: getDefaultAvatarForGender(DEFAULT_PLAYER_GENDER),
      avatarExplicitlyChosen: false,
      ownedEquip: [
        'wp_wood_sword',
        'wp_wind_saber',
        'top_linen_vest',
        'pants_traveler',
        'boot_leather',
        'fly_glider',
        'acc_wind_cloak',
        'acc_jade_ring'
      ],
      spareEquipCounts: {},
      equipped: {
        weapon: 'wp_wind_saber',
        top: 'top_linen_vest',
        pants: null,
        boots: 'boot_leather',
        flyer: null,
        accessory: 'acc_wind_cloak'
      },
      skillLevels: {},
      unlockedSkills: [],
      equipRefines: {},
      bossClears: {},
      onboarding: createDefaultOnboarding(),
      backyard: createDefaultBackyard(),
      cottage: createDefaultCottage(),
      bazaar: createDefaultBazaar(),
      friends: [],
      friendRequests: { incoming: [], outgoing: [], _demoSeeded: false },
      returnState: null,
      updatedAt: Date.now()
    };
  }

  // Characters removed from the picker; saves that used them fall back to 'casual-girl'.
  const RETIRED_AVATAR_IDS = new Set(['glb_adventure_boy', 'glb_chibi_girl', 'glb_dino_boy', 'glb_unicorn', 'glb_chun_li', 'chinese-chef']);

  function normalizeState(raw) {
    const base = createDefaultState(raw && raw.playerId ? String(raw.playerId) : undefined);
    if (!raw || typeof raw !== 'object') return base;
    base.nickname = String(raw.nickname || base.nickname).slice(0, 24);
    base.roomCode = String(raw.roomCode || base.roomCode).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'wind-valley';
    base.level = Math.max(1, Number(raw.level) || 1);
    base.xp = Math.max(0, Number(raw.xp) || 0);
    const levelBaseHp = 100 + (base.level - 1) * 15;
    const levelBaseMp = 60 + (base.level - 1) * 10;
    base.maxHp = Math.max(levelBaseHp, Number(raw.maxHp) || levelBaseHp);
    base.maxMp = Math.max(levelBaseMp, Number(raw.maxMp) || levelBaseMp);
    base.inventory = Object.assign({}, raw.inventory || {});
    for (const k of Object.keys(base.inventory)) {
      if (!Number.isFinite(base.inventory[k]) || base.inventory[k] <= 0) {
        delete base.inventory[k];
      } else {
        base.inventory[k] = Math.floor(base.inventory[k]);
      }
    }
    base.clues = Array.isArray(raw.clues) ? raw.clues.slice(0, 100) : [];
    base.completedNpcs = Object.assign({}, raw.completedNpcs || {});
    base.defeatedBeasts = Object.assign({}, raw.defeatedBeasts || {});
    base.battleStats = Object.assign({ wins: 0, totalHerbs: 0, worldKills: {}, worldCoreMisses: {} }, raw.battleStats || {});
    const cleanWorldKills = {};
    if (base.battleStats.worldKills && typeof base.battleStats.worldKills === 'object') {
      for (const [wk, wv] of Object.entries(base.battleStats.worldKills)) {
        const cnt = Math.max(0, Math.floor(Number(wv) || 0));
        if (wk && cnt > 0) cleanWorldKills[String(wk)] = cnt;
      }
    }
    base.battleStats.worldKills = cleanWorldKills;
    const cleanWorldCoreMisses = {};
    if (base.battleStats.worldCoreMisses && typeof base.battleStats.worldCoreMisses === 'object') {
      for (const [wk, wv] of Object.entries(base.battleStats.worldCoreMisses)) {
        const cnt = Math.max(0, Math.floor(Number(wv) || 0));
        if (wk && cnt > 0) cleanWorldCoreMisses[String(wk)] = cnt;
      }
    }
    base.battleStats.worldCoreMisses = cleanWorldCoreMisses;

    const cloudMirror = base.battleStats || {};
    const rawHerbRespawns = (raw.herbRespawns && typeof raw.herbRespawns === 'object')
      ? raw.herbRespawns
      : (cloudMirror.herbRespawns && typeof cloudMirror.herbRespawns === 'object' ? cloudMirror.herbRespawns : {});
    base.herbRespawns = sanitizeHerbRespawns(rawHerbRespawns, Date.now());
    if (base.battleStats && Object.prototype.hasOwnProperty.call(base.battleStats, 'herbRespawns')) {
      delete base.battleStats.herbRespawns;
    }
    const parsedAge = normalizePlayerAge(raw.playerAge !== undefined ? raw.playerAge : cloudMirror.playerAge);
    base.playerAge = parsedAge !== null ? parsedAge : DEFAULT_PLAYER_AGE;
    const parsedGender = normalizePlayerGender(raw.playerGender !== undefined ? raw.playerGender : cloudMirror.playerGender);
    base.playerGender = parsedGender !== null ? parsedGender : DEFAULT_PLAYER_GENDER;
    const rawNpcStages = (raw.npcStages && typeof raw.npcStages === 'object')
      ? raw.npcStages
      : (cloudMirror.npcStages && typeof cloudMirror.npcStages === 'object' ? cloudMirror.npcStages : {});
    base.npcStages = {};
    for (const [k, rec] of Object.entries(rawNpcStages || {})) {
      if (rec && typeof rec === 'object') {
        base.npcStages[String(k)] = {
          stage: Math.max(0, Math.min(3, Math.floor(Number(rec.stage) || 0))),
          cooldownUntil: Math.max(0, Number(rec.cooldownUntil) || 0),
          cooldownActions: {
            herbs: Math.max(0, Math.floor(Number(rec.cooldownActions && rec.cooldownActions.herbs) || 0)),
            calms: Math.max(0, Math.floor(Number(rec.cooldownActions && rec.cooldownActions.calms) || 0)),
            battles: Math.max(0, Math.floor(Number(rec.cooldownActions && rec.cooldownActions.battles) || 0))
          },
          cooldownReason: rec.cooldownReason === 'mistake' ? 'mistake' : (rec.cooldownReason === 'stage' ? 'stage' : null),
          lastMistakeHint: typeof rec.lastMistakeHint === 'string' ? rec.lastMistakeHint : '',
          lastMistakeHintZh: typeof rec.lastMistakeHintZh === 'string' ? rec.lastMistakeHintZh : '',
          lastMistakeHintEn: typeof rec.lastMistakeHintEn === 'string' ? rec.lastMistakeHintEn : '',
          lastMistakePickedIndex: Number.isInteger(rec.lastMistakePickedIndex) ? rec.lastMistakePickedIndex : -1,
          mistakes: Math.max(0, Math.floor(Number(rec.mistakes) || 0)),
          habitDoneStages: Object.assign({}, rec.habitDoneStages || {}),
          courageRewardedStages: Object.assign({}, rec.courageRewardedStages || {}),
          finalRewarded: Boolean(rec.finalRewarded)
        };
      }
    }
    for (const [npcId, isDone] of Object.entries(base.completedNpcs || {})) {
      if (isDone) {
        const cur = base.npcStages[npcId] || { stage: 0, cooldownUntil: 0, mistakes: 0, habitDoneStages: {}, courageRewardedStages: {}, finalRewarded: true };
        cur.stage = 3;
        cur.cooldownUntil = 0;
        cur.finalRewarded = true;
        base.npcStages[npcId] = cur;
      }
    }

    const rawOpenings = (raw.seenOpenings && typeof raw.seenOpenings === 'object')
      ? raw.seenOpenings
      : (cloudMirror.seenOpenings && typeof cloudMirror.seenOpenings === 'object' ? cloudMirror.seenOpenings : {});
    base.seenOpenings = {};
    for (const [k, v] of Object.entries(rawOpenings || {})) {
      if (v) base.seenOpenings[String(k)] = true;
    }

    const rawVisited = (raw.visitedWorlds && typeof raw.visitedWorlds === 'object')
      ? raw.visitedWorlds
      : (cloudMirror.visitedWorlds && typeof cloudMirror.visitedWorlds === 'object' ? cloudMirror.visitedWorlds : {});
    base.visitedWorlds = { 'ghibli-valley': true };
    for (const [k, v] of Object.entries(rawVisited || {})) {
      if (v) base.visitedWorlds[String(k)] = true;
    }
    for (const [k, v] of Object.entries(base.seenOpenings || {})) {
      if (v && k !== 'atlas_intro') base.visitedWorlds[String(k)] = true;
    }

    // Backfill newly added Taohuagu clues for existing saves that already completed those NPCs
    const dataClueLookup = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && (global.GHIBLI_RPG.DATA.WORLD_CLUES_BY_ID || global.GHIBLI_RPG.WORLD_CLUES)) || {};
    const thgBackfill = [
      ['npc_thg_herbalist', 'clue_thg_4'],
      ['npc_thg_fox_envoy', 'clue_thg_5']
    ];
    for (const [npcKey, clueKey] of thgBackfill) {
      if (base.completedNpcs[npcKey] && !base.clues.some((c) => c && c.id === clueKey)) {
        const ref = dataClueLookup[clueKey] || { id: clueKey };
        base.clues.push(Object.assign({ id: clueKey }, ref));
      }
    }

    const rawEmpathy = (raw.empathyCalms && typeof raw.empathyCalms === 'object')
      ? raw.empathyCalms
      : (cloudMirror.empathyCalms && typeof cloudMirror.empathyCalms === 'object' ? cloudMirror.empathyCalms : {});
    base.empathyCalms = {};
    for (const [k, v] of Object.entries(rawEmpathy || {})) {
      const n = Math.floor(Number(v) || 0);
      if (n > 0) base.empathyCalms[String(k)] = n;
    }

    const rawCyber = (raw.cyberStory && typeof raw.cyberStory === 'object')
      ? raw.cyberStory
      : (cloudMirror.cyberStory && typeof cloudMirror.cyberStory === 'object' ? cloudMirror.cyberStory : {});
    const defCyber = createDefaultCyberStory();
    base.cyberStory = {};
    for (const k of Object.keys(defCyber)) {
      base.cyberStory[k] = typeof defCyber[k] === 'number'
        ? Math.max(0, Math.floor(Number(rawCyber[k]) || 0))
        : Boolean(rawCyber[k]);
    }

    const rawMars = (raw.marsStory && typeof raw.marsStory === 'object')
      ? raw.marsStory
      : (cloudMirror.marsStory && typeof cloudMirror.marsStory === 'object' ? cloudMirror.marsStory : {});
    const defMars = createDefaultMarsStory();
    base.marsStory = {};
    for (const k of Object.keys(defMars)) {
      base.marsStory[k] = Boolean(rawMars[k]);
    }

    const rawCelestial = (raw.celestialStory && typeof raw.celestialStory === 'object')
      ? raw.celestialStory
      : (cloudMirror.celestialStory && typeof cloudMirror.celestialStory === 'object' ? cloudMirror.celestialStory : {});
    const defCelestial = createDefaultCelestialStory();
    base.celestialStory = {};
    for (const k of Object.keys(defCelestial)) {
      base.celestialStory[k] = Boolean(rawCelestial[k]);
    }

    const rawVanGogh = (raw.vanGoghStory && typeof raw.vanGoghStory === 'object')
      ? raw.vanGoghStory
      : (cloudMirror.vanGoghStory && typeof cloudMirror.vanGoghStory === 'object' ? cloudMirror.vanGoghStory : {});
    const defVanGogh = createDefaultVanGoghStory();
    base.vanGoghStory = {};
    for (const k of Object.keys(defVanGogh)) {
      base.vanGoghStory[k] = Boolean(rawVanGogh[k]);
    }

    const rawDragon = (raw.dragonStory && typeof raw.dragonStory === 'object')
      ? raw.dragonStory
      : (cloudMirror.dragonStory && typeof cloudMirror.dragonStory === 'object' ? cloudMirror.dragonStory : {});
    const defDragon = createDefaultDragonStory();
    base.dragonStory = {};
    for (const k of Object.keys(defDragon)) {
      base.dragonStory[k] = Boolean(rawDragon[k]);
    }

    const rawCrystal = (raw.crystalStory && typeof raw.crystalStory === 'object')
      ? raw.crystalStory
      : (cloudMirror.crystalStory && typeof cloudMirror.crystalStory === 'object' ? cloudMirror.crystalStory : {});
    const litChakras = Math.max(0, Math.min(7, Math.floor(Number(rawCrystal.litChakras) || 0)));
    const rawIdx = rawCrystal.activeChakraIdx !== undefined ? Math.floor(Number(rawCrystal.activeChakraIdx)) : (litChakras > 0 ? litChakras - 1 : -1);
    const activeChakraIdx = litChakras <= 0
      ? -1
      : (Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx < litChakras ? rawIdx : litChakras - 1);
    const dateRaw = typeof rawCrystal.lastLitDate === 'string' ? rawCrystal.lastLitDate.trim().slice(0, 10) : '';
    base.crystalStory = {
      pillarMet: Boolean(rawCrystal.pillarMet || litChakras > 0),
      litChakras,
      lastLitDate: /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : '',
      activeChakraIdx,
      bossGuided: Boolean(rawCrystal.bossGuided && litChakras >= 7)
    };

    const rawHabits = (raw.habitState && typeof raw.habitState === 'object')
      ? raw.habitState
      : (cloudMirror.habitState && typeof cloudMirror.habitState === 'object' ? cloudMirror.habitState : {});
    const defHabits = createDefaultHabitState('');
    const rawBlocks = (rawHabits.scheduleBlocks && typeof rawHabits.scheduleBlocks === 'object') ? rawHabits.scheduleBlocks : {};
    const rawRoutine = (rawHabits.routineConfig && typeof rawHabits.routineConfig === 'object') ? rawHabits.routineConfig : {};
    const rawSlots = (rawHabits.toolsSlots && typeof rawHabits.toolsSlots === 'object') ? rawHabits.toolsSlots : {};
    const rawClaimed = (rawHabits.dailyClaimed && typeof rawHabits.dailyClaimed === 'object') ? rawHabits.dailyClaimed : {};
    const parseBlockVal = (val) => {
      if (val === null || val === undefined || val === '') return null;
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };
    const rawSortedIds = (rawHabits.sortedItemIds && typeof rawHabits.sortedItemIds === 'object') ? rawHabits.sortedItemIds : null;
    const sortedItemIds = {};
    if (rawSortedIds) {
      for (const [k, v] of Object.entries(rawSortedIds)) {
        if ((v === 'essence' || v === 'crystal' || v === 'relic') && (base.inventory[k] || 0) > 0) {
          sortedItemIds[String(k)] = v;
        }
      }
    } else if (rawHabits.bagOrganized) {
      const items = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS) || {};
      for (const k of Object.keys(base.inventory)) {
        const b = getItemCompartment(k, items[k]);
        if (b !== 'herb') sortedItemIds[k] = b;
      }
    }
    base.habitState = {
      habitDate: String(rawHabits.habitDate || ''),
      bagOrganized: Boolean(rawHabits.bagOrganized),
      bagSortedAt: Math.max(0, Number(rawHabits.bagSortedAt) || 0),
      sortedItemIds,
      toolsTidy: Boolean(rawHabits.toolsTidy),
      toolsReturnedCount: Math.max(0, Math.floor(Number(rawHabits.toolsReturnedCount) || 0)),
      toolsSlots: {
        measure: rawSlots.measure || null,
        strike: rawSlots.strike || null,
        nav: rawSlots.nav || null,
        prune: rawSlots.prune || null
      },
      scheduleActive: Boolean(rawHabits.scheduleActive),
      scheduleBlocks: {
        sleep: parseBlockVal(rawBlocks.sleep),
        study: parseBlockVal(rawBlocks.study),
        outdoor: parseBlockVal(rawBlocks.outdoor),
        creative: parseBlockVal(rawBlocks.creative)
      },
      routineAligned: Boolean(rawHabits.routineAligned),
      routineConfig: {
        wakeTime: String(rawRoutine.wakeTime || '').slice(0, 8),
        sleepTime: String(rawRoutine.sleepTime || '').slice(0, 8),
        moodKey: String(rawRoutine.moodKey || defHabits.routineConfig.moodKey).slice(0, 16)
      },
      breathingUnlocked: Boolean(rawHabits.breathingUnlocked || (base.cyberStory && base.cyberStory.xuanweiziDone)),
      breathingActive: Boolean(rawHabits.breathingActive),
      breathingMinutesToday: Math.max(0, Number(rawHabits.breathingMinutesToday) || 0),
      dailyClaimed: {
        backpack: Boolean(rawClaimed.backpack !== undefined ? rawClaimed.backpack : rawHabits.bagOrganized),
        tools: Boolean(rawClaimed.tools !== undefined ? rawClaimed.tools : rawHabits.toolsTidy),
        schedule: Boolean(rawClaimed.schedule !== undefined ? rawClaimed.schedule : rawHabits.scheduleActive),
        routine: Boolean(rawClaimed.routine !== undefined ? rawClaimed.routine : rawHabits.routineAligned),
        breathing: Boolean(rawClaimed.breathing !== undefined ? rawClaimed.breathing : rawHabits.breathingActive)
      },
      habitStreak: Math.max(0, Math.floor(Number(rawHabits.habitStreak) || 0))
    };
    ensureDailyHabitReset(base, false);
    const validAvatars = new Set(['casual-girl', 'casual-boy', 'pastoral-adventurer', 'adventure-boy', 'none']);
    const rawAvatar = raw.avatarId || cloudMirror.avatarId;
    base.avatarExplicitlyChosen = Boolean(
      raw.avatarExplicitlyChosen !== undefined
        ? raw.avatarExplicitlyChosen
        : cloudMirror.avatarExplicitlyChosen
    );
    const genderDefault = getDefaultAvatarForGender(base.playerGender);
    const loaderValid = Boolean(rawAvatar && global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader && typeof global.GHIBLI_RPG.AvatarLoader.isValidAvatar === 'function' && global.GHIBLI_RPG.AvatarLoader.isValidAvatar(rawAvatar));
    const looksLikeGlbId = typeof rawAvatar === 'string' && rawAvatar !== 'glb_dragon' && rawAvatar !== 'glb_limuny' && !RETIRED_AVATAR_IDS.has(rawAvatar) && /^glb_[a-zA-Z0-9_-]+$/.test(rawAvatar);
    const rawAvatarAllowed = validAvatars.has(rawAvatar) || loaderValid || looksLikeGlbId;
    if (rawAvatarAllowed && (base.avatarExplicitlyChosen || rawAvatar !== 'casual-girl')) {
      base.avatarId = rawAvatar;
    } else {
      base.avatarId = genderDefault;
    }

    const rawOnboarding = (raw.onboarding && typeof raw.onboarding === 'object')
      ? raw.onboarding
      : (cloudMirror.onboarding && typeof cloudMirror.onboarding === 'object' ? cloudMirror.onboarding : {});
    const rawPendingRetro = (rawOnboarding.pendingRetroSummary && typeof rawOnboarding.pendingRetroSummary === 'object')
      ? rawOnboarding.pendingRetroSummary
      : null;
    const retroXp = rawPendingRetro ? Math.max(0, Math.floor(Number(rawPendingRetro.xp) || 0)) : 0;
    const retroGold = rawPendingRetro ? Math.max(0, Math.floor(Number(rawPendingRetro.gold) || 0)) : 0;
    base.onboarding = {
      claimed: Object.assign({}, rawOnboarding.claimed && typeof rawOnboarding.claimed === 'object' ? rawOnboarding.claimed : {}),
      checklistCollapsed: Boolean(rawOnboarding.checklistCollapsed),
      retroV1Applied: Math.max(0, Math.floor(Number(rawOnboarding.retroV1Applied) || 0)),
      welcomePromptShown: Boolean(rawOnboarding.welcomePromptShown),
      pendingRetroSummary: (rawPendingRetro && (retroXp > 0 || retroGold > 0))
        ? {
            xp: retroXp,
            gold: retroGold,
            prevLevel: Math.max(1, Math.floor(Number(rawPendingRetro.prevLevel) || 1)),
            newLevel: Math.max(1, Math.floor(Number(rawPendingRetro.newLevel) || base.level || 1)),
            items: Array.isArray(rawPendingRetro.items) ? rawPendingRetro.items.slice(0, 16).map(String) : [],
            createdAt: Math.max(0, Math.floor(Number(rawPendingRetro.createdAt) || Date.now()))
          }
        : null
    };

    const rawOwned = Array.isArray(raw.ownedEquip)
      ? raw.ownedEquip
      : (Array.isArray(cloudMirror.ownedEquip) ? cloudMirror.ownedEquip : null);
    if (rawOwned) {
      base.ownedEquip = Array.from(new Set(rawOwned.map(String)));
    }

    const rawSpare = (raw.spareEquipCounts && typeof raw.spareEquipCounts === 'object')
      ? raw.spareEquipCounts
      : (cloudMirror.spareEquipCounts && typeof cloudMirror.spareEquipCounts === 'object' ? cloudMirror.spareEquipCounts : {});
    base.spareEquipCounts = {};
    for (const [k, v] of Object.entries(rawSpare || {})) {
      const cnt = Math.min(99, Math.max(0, Math.floor(Number(v) || 0)));
      if (cnt > 0 && k) base.spareEquipCounts[String(k)] = cnt;
    }

    const rawEquipped = (raw.equipped && typeof raw.equipped === 'object')
      ? raw.equipped
      : (cloudMirror.equipped && typeof cloudMirror.equipped === 'object' ? cloudMirror.equipped : null);
    if (rawEquipped) {
      base.equipped = {
        weapon: rawEquipped.weapon || null,
        top: rawEquipped.top || null,
        pants: rawEquipped.pants || null,
        boots: rawEquipped.boots || null,
        flyer: rawEquipped.flyer || null,
        accessory: rawEquipped.accessory || null
      };
    }

    const rawSkillLvs = (raw.skillLevels && typeof raw.skillLevels === 'object')
      ? raw.skillLevels
      : (cloudMirror.skillLevels && typeof cloudMirror.skillLevels === 'object' ? cloudMirror.skillLevels : {});
    base.skillLevels = {};
    for (const [k, v] of Object.entries(rawSkillLvs || {})) {
      const lv = Math.max(1, Math.min(7, Math.floor(Number(v) || 1)));
      if (lv > 1) base.skillLevels[String(k)] = lv;
    }

    const rawRefines = (raw.equipRefines && typeof raw.equipRefines === 'object')
      ? raw.equipRefines
      : (cloudMirror.equipRefines && typeof cloudMirror.equipRefines === 'object' ? cloudMirror.equipRefines : {});
    base.equipRefines = {};
    for (const [k, rec] of Object.entries(rawRefines || {})) {
      if (rec && typeof rec === 'object' && Number(rec.level) > 0) {
        base.equipRefines[String(k)] = {
          level: Math.max(1, Math.min(7, Math.floor(Number(rec.level) || 1))),
          bonusPct: Math.max(0, Math.round(Number(rec.bonusPct) || 0)),
          lastRollPct: Math.max(0, Math.round(Number(rec.lastRollPct) || 0)),
          crystalId: String(rec.crystalId || 'crystal_arcane'),
          totalCostGold: Math.max(0, Math.round(Number(rec.totalCostGold) || 0))
        };
      }
    }

    const rawBossClears = (raw.bossClears && typeof raw.bossClears === 'object')
      ? raw.bossClears
      : (cloudMirror.bossClears && typeof cloudMirror.bossClears === 'object' ? cloudMirror.bossClears : {});
    base.bossClears = {};
    const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
    for (const [k, rec] of Object.entries(rawBossClears || {})) {
      if (rec && typeof rec === 'object') {
        const cnt = Math.max(0, Math.floor(Number(rec.count) || 0));
        const lastClearedAt = Number(rec.lastClearedAt) || 0;
        let portalUnlockedUntil = Number(rec.portalUnlockedUntil) || 0;
        const permanentUnlocked = Boolean(rec.permanentUnlocked || cnt >= 3);
        let pendingEscapeCount = Boolean(rec.pendingEscapeCount);
        if (String(k) === 'boss_cyber_overlord' && cnt >= 1) {
          pendingEscapeCount = false;
          if (!permanentUnlocked && lastClearedAt > 0 && portalUnlockedUntil < lastClearedAt + THREE_DAYS_MS) {
            portalUnlockedUntil = lastClearedAt + THREE_DAYS_MS;
          }
        }
        base.bossClears[String(k)] = {
          count: cnt,
          lastClearedAt,
          portalUnlockedUntil,
          permanentUnlocked,
          pendingEscapeCount,
          xpAwarded: Boolean(rec.xpAwarded || cnt > 0 || pendingEscapeCount || lastClearedAt > 0)
        };
      }
    }

    const rawUnlockedSkills = Array.isArray(raw.unlockedSkills)
      ? raw.unlockedSkills
      : (Array.isArray(cloudMirror.unlockedSkills) ? cloudMirror.unlockedSkills : []);
    const skillUnlockSet = new Set(rawUnlockedSkills.map(String).filter(Boolean));
    if (base.bossClears.boss_dragon_master && base.bossClears.boss_dragon_master.count >= 1) {
      skillUnlockSet.add('dragon-mend');
    }
    if (base.bossClears.boss_vangogh_spirit && base.bossClears.boss_vangogh_spirit.count >= 1) {
      skillUnlockSet.add('artistic-heart');
    }
    if (base.bossClears.boss_cyber_overlord && base.bossClears.boss_cyber_overlord.count >= 1) {
      skillUnlockSet.add('cyber-mind');
    }
    base.unlockedSkills = Array.from(skillUnlockSet);

    base.uniqueId = String(raw.uniqueId || cloudMirror.uniqueId || base.uniqueId).toUpperCase().slice(0, 24) || base.uniqueId;
    base.publicHandle = String(raw.publicHandle || cloudMirror.publicHandle || base.publicHandle).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || base.publicHandle;

    const rawBy = (raw.backyard && typeof raw.backyard === 'object')
      ? raw.backyard
      : (cloudMirror.backyard && typeof cloudMirror.backyard === 'object' ? cloudMirror.backyard : {});
    const normSlotArr = (arr, cap, mapper) => {
      const out = [];
      for (let i = 0; i < cap; i++) {
        const s = Array.isArray(arr) ? arr[i] : null;
        out.push(s && typeof s === 'object' ? mapper(s) : null);
      }
      return out;
    };
    const cPlots = Math.max(0, Math.min(5, Math.floor(Number(rawBy.crystalPlots) || 0)));
    const hPlots = Math.max(0, Math.min(5, Math.floor(Number(rawBy.herbPlots) || 0)));
    const pSpots = Math.max(0, Math.min(5, Math.floor(Number(rawBy.pondSpots) || 0)));
    const ownedRodsSet = new Set(['rod_1_bamboo', ...(Array.isArray(rawBy.ownedRods) ? rawBy.ownedRods.map(String) : [])]);
    const activeRod = ownedRodsSet.has(String(rawBy.activeRodId || '')) ? String(rawBy.activeRodId) : 'rod_1_bamboo';
    const hasStarterAlready = cPlots >= 1 && hPlots >= 1 && pSpots >= 1;
    const normPondSlots = normSlotArr(rawBy.pondSlots, 5, (s) => ({
      rodId: String(s.rodId || 'rod_1_bamboo'),
      fishCount: Math.max(1, Math.min(9, Math.floor(Number(s.fishCount) || 1))),
      startedAt: Number(s.startedAt) || 0,
      durationMs: Math.max(60000, Number(s.durationMs) || 25 * 60000)
    }));
    const legacyPondDailyCasts = Math.max(0, Math.floor(Number(rawBy.pondDailyCasts) || 0));
    const normPondDailySlotCasts = [0, 0, 0, 0, 0];
    if (Array.isArray(rawBy.pondDailySlotCasts)) {
      for (let i = 0; i < 5; i++) {
        normPondDailySlotCasts[i] = Math.max(0, Math.floor(Number(rawBy.pondDailySlotCasts[i]) || 0));
      }
    } else if (legacyPondDailyCasts > 0) {
      const order = [];
      for (let i = 0; i < 5; i++) {
        if (normPondSlots[i]) order.push(i);
      }
      const ownedSpan = Math.max(1, pSpots);
      for (let i = 0; i < ownedSpan; i++) {
        if (!order.includes(i)) order.push(i);
      }
      let rem = legacyPondDailyCasts;
      let safety = 0;
      while (rem > 0 && safety < 20) {
        let progressed = false;
        for (const idx of order) {
          if (rem <= 0) break;
          if (normPondDailySlotCasts[idx] < 4) {
            normPondDailySlotCasts[idx] += 1;
            rem -= 1;
            progressed = true;
          }
        }
        if (!progressed) break;
        safety++;
      }
    }
    base.backyard = {
      npcTalked: Boolean(rawBy.npcTalked || rawBy.rulesLearned || hasStarterAlready),
      rulesLearned: Boolean(rawBy.rulesLearned || hasStarterAlready),
      starterPlotsClaimed: Boolean(rawBy.starterPlotsClaimed || hasStarterAlready),
      crystalPlots: cPlots,
      crystalSlots: normSlotArr(rawBy.crystalSlots, 5, (s) => ({
        cropId: String(s.cropId || ''),
        qty: Math.max(1, Math.min(3, Math.floor(Number(s.qty) || 1))),
        plantedAt: Number(s.plantedAt) || 0,
        durationMs: Math.max(60000, Number(s.durationMs) || 24 * 3600000),
        stolenCount: Math.max(0, Math.floor(Number(s.stolenCount) || 0)),
        stolenBy: Array.isArray(s.stolenBy) ? s.stolenBy.slice(0, 10).map(String) : []
      })),
      herbPlots: hPlots,
      herbSlots: normSlotArr(rawBy.herbSlots, 5, (s) => ({
        cropId: String(s.cropId || ''),
        qty: Math.max(1, Math.min(5, Math.floor(Number(s.qty) || 1))),
        plantedAt: Number(s.plantedAt) || 0,
        durationMs: Math.max(60000, Number(s.durationMs) || 8 * 3600000),
        stolenCount: Math.max(0, Math.floor(Number(s.stolenCount) || 0)),
        stolenBy: Array.isArray(s.stolenBy) ? s.stolenBy.slice(0, 10).map(String) : []
      })),
      pondSpots: pSpots,
      pondSlots: normPondSlots,
      pondDailyDate: typeof rawBy.pondDailyDate === 'string' ? rawBy.pondDailyDate.slice(0, 10) : '',
      pondDailyCasts: normPondDailySlotCasts.reduce((a, b) => a + b, 0),
      pondDailySlotCasts: normPondDailySlotCasts,
      friendStealDailyDate: typeof rawBy.friendStealDailyDate === 'string' ? rawBy.friendStealDailyDate.slice(0, 10) : '',
      friendStealCrystalUsed: Math.max(0, Math.floor(Number(rawBy.friendStealCrystalUsed) || 0)),
      friendStealHerbUsed: Math.max(0, Math.floor(Number(rawBy.friendStealHerbUsed) || 0)),
      simFriendSteals: (() => {
        const out = {};
        const src = rawBy.simFriendSteals;
        if (src && typeof src === 'object') {
          for (const [k, v] of Object.entries(src)) {
            const n = Math.floor(Number(v) || 0);
            if (n > 0) out[String(k)] = n;
          }
        }
        return out;
      })(),
      lv30CongratsPending: Boolean(rawBy.lv30CongratsPending && !rawBy.lv30CongratsShown),
      lv30CongratsShown: Boolean(rawBy.lv30CongratsShown),
      ownedRods: Array.from(ownedRodsSet),
      activeRodId: activeRod
    };

    const rawCot = (raw.cottage && typeof raw.cottage === 'object')
      ? raw.cottage
      : (cloudMirror.cottage && typeof cloudMirror.cottage === 'object' ? cloudMirror.cottage : {});
    const defCot = createDefaultCottage();
    const ownedHouses = Array.isArray(rawCot.ownedHouses) ? Array.from(new Set(rawCot.ownedHouses.map(String).filter(Boolean))) : [];
    const activeHouseId = (rawCot.activeHouseId && ownedHouses.includes(String(rawCot.activeHouseId)))
      ? String(rawCot.activeHouseId)
      : (ownedHouses[0] || null);
    const legacyOwnedDecor = Array.isArray(rawCot.ownedDecor) ? Array.from(new Set(rawCot.ownedDecor.map(String).filter(Boolean))) : [];
    const ownedDecorCounts = {};
    if (rawCot.ownedDecorCounts && typeof rawCot.ownedDecorCounts === 'object') {
      for (const [k, v] of Object.entries(rawCot.ownedDecorCounts)) {
        const cleanId = String(k || '').trim();
        const cnt = Math.floor(Number(v) || 0);
        if (cleanId && cnt > 0) ownedDecorCounts[cleanId] = Math.min(50, cnt);
      }
    }
    for (const id of legacyOwnedDecor) {
      if (!ownedDecorCounts[id]) ownedDecorCounts[id] = 1;
    }

    const seenInst = new Set();
    const usedCounts = {};
    const sanitizeRawItemList = (rawList, prefix) => {
      const outList = [];
      if (!Array.isArray(rawList)) return outList;
      for (let i = 0; i < rawList.length && outList.length < 60; i++) {
        const rawIt = rawList[i];
        if (!rawIt || typeof rawIt !== 'object') continue;
        const decorId = String(rawIt.decorId || '').trim();
        if (!decorId || !ownedDecorCounts[decorId]) continue;
        const alreadyUsed = usedCounts[decorId] || 0;
        if (alreadyUsed >= ownedDecorCounts[decorId]) continue;
        let instId = String(rawIt.instanceId || '').trim();
        if (!instId || seenInst.has(instId)) {
          instId = `${prefix}_${i}_${decorId}`;
        }
        seenInst.add(instId);
        usedCounts[decorId] = alreadyUsed + 1;
        const defT = getDefaultDecorTransform(inferDecorSlot(decorId), decorId);
        const cleanT = sanitizeCottageTransform(rawIt) || defT;
        outList.push(Object.assign({ instanceId: instId, decorId }, cleanT));
      }
      return outList;
    };

    const houseLayouts = {};
    if (rawCot.houseLayouts && typeof rawCot.houseLayouts === 'object' && !Array.isArray(rawCot.houseLayouts)) {
      const allowedKeys = ownedHouses.length ? ownedHouses.slice() : ['__unassigned__'];
      for (const hKey of allowedKeys) {
        houseLayouts[hKey] = sanitizeRawItemList(rawCot.houseLayouts[hKey], `hl_${hKey}`);
      }
      if (ownedHouses.length && activeHouseId && Array.isArray(rawCot.houseLayouts.__unassigned__) && rawCot.houseLayouts.__unassigned__.length && (!houseLayouts[activeHouseId] || !houseLayouts[activeHouseId].length)) {
        houseLayouts[activeHouseId] = sanitizeRawItemList(rawCot.houseLayouts.__unassigned__, `hl_${activeHouseId}`);
      }
    } else {
      let legacyItems = [];
      if (Array.isArray(rawCot.placedItems)) {
        legacyItems = sanitizeRawItemList(rawCot.placedItems, 'mig_item');
      } else {
        const rawPlaced = (rawCot.placed && typeof rawCot.placed === 'object') ? rawCot.placed : {};
        const rawTransforms = (rawCot.transforms && typeof rawCot.transforms === 'object') ? rawCot.transforms : {};
        for (const k of Object.keys(defCot.placed)) {
          const val = rawPlaced[k] ? String(rawPlaced[k]) : null;
          if (!val || !ownedDecorCounts[val]) continue;
          const alreadyUsed = usedCounts[val] || 0;
          if (alreadyUsed >= ownedDecorCounts[val]) continue;
          usedCounts[val] = alreadyUsed + 1;
          const cleanT = sanitizeCottageTransform(rawTransforms[k]) || getDefaultDecorTransform(k, val);
          const instId = seenInst.has(`mig_${k}`) ? `mig_${k}_${legacyItems.length}` : `mig_${k}`;
          seenInst.add(instId);
          legacyItems.push(Object.assign({ instanceId: instId, decorId: val }, cleanT));
        }
      }
      const targetKey = activeHouseId || '__unassigned__';
      houseLayouts[targetKey] = legacyItems;
      for (const hid of ownedHouses) {
        if (!Array.isArray(houseLayouts[hid])) houseLayouts[hid] = [];
      }
    }
    const activeLayoutKey = activeHouseId || '__unassigned__';
    if (!Array.isArray(houseLayouts[activeLayoutKey])) houseLayouts[activeLayoutKey] = [];
    const placedItems = houseLayouts[activeLayoutKey].map((it) => Object.assign({}, it));

    const rawLiked = (rawCot.likedToday && typeof rawCot.likedToday === 'object') ? rawCot.likedToday : {};
    const todayKey = getLocalDateKey();
    const likedToday = {};
    for (const [k, d] of Object.entries(rawLiked)) {
      if (d === todayKey) likedToday[String(k)] = d;
    }
    const rawGuestbook = Array.isArray(rawCot.guestbook) ? rawCot.guestbook : [];
    const guestbook = [];
    const seenGbIds = new Set();
    for (let i = 0; i < rawGuestbook.length && guestbook.length < 60; i++) {
      const msg = sanitizeGuestbookMessage(rawGuestbook[i]);
      if (!msg || seenGbIds.has(msg.id)) continue;
      seenGbIds.add(msg.id);
      guestbook.push(msg);
    }
    const rawFriendGb = (rawCot.friendGuestbooks && typeof rawCot.friendGuestbooks === 'object') ? rawCot.friendGuestbooks : {};
    const friendGuestbooks = {};
    for (const [targetH, list] of Object.entries(rawFriendGb)) {
      const h = String(targetH || '').trim();
      if (!h || !Array.isArray(list)) continue;
      const cleanList = [];
      const seenF = new Set();
      for (let i = 0; i < list.length && cleanList.length < 40; i++) {
        const msg = sanitizeGuestbookMessage(list[i]);
        if (!msg || seenF.has(msg.id)) continue;
        seenF.add(msg.id);
        cleanList.push(msg);
      }
      if (cleanList.length) friendGuestbooks[h] = cleanList;
    }
    const seededGuestbookFriends = Array.isArray(rawCot.seededGuestbookFriends)
      ? Array.from(new Set(rawCot.seededGuestbookFriends.map(String).filter(Boolean)))
      : [];

    base.cottage = {
      ownedHouses,
      activeHouseId,
      ownedDecor: [],
      ownedDecorCounts,
      placed: Object.assign({}, defCot.placed),
      transforms: {},
      placedItems,
      houseLayouts,
      guestbook,
      friendGuestbooks,
      seededGuestbookFriends,
      guestbookSeenAt: Math.max(0, Number(rawCot.guestbookSeenAt) || 0),
      likesReceived: Math.max(0, Math.floor(Number(rawCot.likesReceived) || 0)),
      likedToday
    };
    syncLegacyCottageMirrors(base.cottage);

    const rawBaz = (raw.bazaar && typeof raw.bazaar === 'object')
      ? raw.bazaar
      : (cloudMirror.bazaar && typeof cloudMirror.bazaar === 'object' ? cloudMirror.bazaar : {});
    base.bazaar = {
      myListings: Array.isArray(rawBaz.myListings) ? rawBaz.myListings.filter((x) => x && typeof x === 'object' && x.listingId).slice(0, 40) : [],
      boughtSimIds: Array.isArray(rawBaz.boughtSimIds) ? Array.from(new Set(rawBaz.boughtSimIds.map(String))).slice(0, 80) : []
    };

    const rawFriends = Array.isArray(raw.friends)
      ? raw.friends
      : (Array.isArray(cloudMirror.friends) ? cloudMirror.friends : []);
    const seenHandles = new Set();
    const simFriends = (global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA && Array.isArray(global.GHIBLI_RPG.BACKYARD_DATA.SIM_FRIENDS))
      ? global.GHIBLI_RPG.BACKYARD_DATA.SIM_FRIENDS
      : [];
    const simNickByHandle = new Map(simFriends.map((s) => [String(s.publicHandle || ''), String(s.nickname || '')]));
    base.friends = [];
    for (const f of rawFriends) {
      if (!f || typeof f !== 'object' || !f.publicHandle) continue;
      const ph = String(f.publicHandle);
      if (seenHandles.has(ph)) continue;
      seenHandles.add(ph);
      const refreshedSimNick = simNickByHandle.get(ph);
      base.friends.push({
        publicHandle: ph,
        nickname: (refreshedSimNick || String(f.nickname || 'Friend')).slice(0, 24),
        level: Math.max(1, Math.floor(Number(f.level) || 1)),
        addedAt: Number(f.addedAt) || Date.now()
      });
    }

    const rawFr = (raw.friendRequests && typeof raw.friendRequests === 'object')
      ? raw.friendRequests
      : (cloudMirror.friendRequests && typeof cloudMirror.friendRequests === 'object' ? cloudMirror.friendRequests : {});
    const normReqList = (arr) => {
      const out = [];
      const seenReq = new Set();
      if (!Array.isArray(arr)) return out;
      for (const r of arr) {
        if (!r || typeof r !== 'object' || !r.requestId || !r.publicHandle) continue;
        const rid = String(r.requestId).slice(0, 48);
        const ph = String(r.publicHandle).slice(0, 32);
        if (seenReq.has(rid)) continue;
        seenReq.add(rid);
        out.push({
          requestId: rid,
          publicHandle: ph,
          nickname: (simNickByHandle.get(ph) || String(r.nickname || 'Friend')).slice(0, 24),
          level: Math.max(1, Math.floor(Number(r.level) || 1)),
          houseId: r.houseId || null,
          note: String(r.note || '').slice(0, 60),
          createdAt: Number(r.createdAt) || Date.now()
        });
      }
      return out.slice(0, 50);
    };
    base.friendRequests = {
      incoming: normReqList(rawFr.incoming),
      outgoing: normReqList(rawFr.outgoing),
      _demoSeeded: Boolean(rawFr._demoSeeded)
    };

    base.returnState = raw.returnState && typeof raw.returnState === 'object' ? raw.returnState : null;
    base.updatedAt = Number(raw.updatedAt) || Date.now();
    const eqStats = (global.GHIBLI_EQUIP && typeof global.GHIBLI_EQUIP.computeStats === 'function')
      ? global.GHIBLI_EQUIP.computeStats(base)
      : null;
    const capHp = eqStats ? eqStats.effectiveMaxHp : (base.maxHp + 600);
    const capMp = eqStats ? eqStats.effectiveMaxMp : (base.maxMp + 300);
    base.hp = Math.max(0, Math.min(capHp, raw.hp !== undefined ? Number(raw.hp) : base.maxHp));
    base.mp = Math.max(0, Math.min(capMp, raw.mp !== undefined ? Number(raw.mp) : base.maxMp));
    base.gold = Math.max(0, Number(raw.gold) || 0);
    return base;
  }

  function getEffectiveBounds(st) {
    const target = st || state;
    if (global.GHIBLI_EQUIP && typeof global.GHIBLI_EQUIP.computeStats === 'function') {
      const s = global.GHIBLI_EQUIP.computeStats(target);
      return { maxHp: s.effectiveMaxHp, maxMp: s.effectiveMaxMp };
    }
    return { maxHp: target.maxHp, maxMp: target.maxMp };
  }

  let sessionEvicted = false;
  let tabSuperseded = false;

  function isSyncFrozen() {
    return sessionEvicted || tabSuperseded;
  }

  function isTabSuperseded() {
    return tabSuperseded;
  }

  let state = loadFromLocal();
  let cloudStatus = 'offline-local';
  let cloudDisabled = IS_OFFLINE_LOCAL;
  let syncTimer = null;
  let hasPendingCloudSync = false;
  const PENDING_SYNC_SUFFIX = ':pending_sync';
  const PENDING_SYNC_TTL_MS = 60 * 1000;

  function getPendingSyncKey() {
    return activeStorageKey + PENDING_SYNC_SUFFIX;
  }

  function markLocalSyncPending() {
    try {
      localStorage.setItem(getPendingSyncKey(), JSON.stringify({
        playerId: state && state.playerId ? String(state.playerId) : '',
        ts: Date.now()
      }));
    } catch (_) {}
  }

  function clearLocalSyncPending() {
    try {
      localStorage.removeItem(getPendingSyncKey());
    } catch (_) {}
  }

  function hasRecentLocalSyncPending() {
    try {
      const raw = localStorage.getItem(getPendingSyncKey());
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return false;
      if (parsed.playerId && state && state.playerId && String(parsed.playerId) !== String(state.playerId)) {
        return false;
      }
      const age = Date.now() - (Number(parsed.ts) || 0);
      if (age < 0 || age > PENDING_SYNC_TTL_MS) {
        localStorage.removeItem(getPendingSyncKey());
        return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }
  let localStateRevision = 0;
  let cloudRetryTimer = null;
  let cloudRetryAttempt = 0;
  const CLOUD_RETRY_DELAYS = [3000, 6000, 12000, 20000];

  function clearCloudRetry() {
    if (cloudRetryTimer) {
      clearTimeout(cloudRetryTimer);
      cloudRetryTimer = null;
    }
    cloudRetryAttempt = 0;
  }

  function scheduleCloudRetry(mode = 'push') {
    if (isSyncFrozen() || cloudDisabled || typeof fetch !== 'function') return;
    if (cloudRetryTimer) return;
    const delay = CLOUD_RETRY_DELAYS[Math.min(cloudRetryAttempt, CLOUD_RETRY_DELAYS.length - 1)];
    cloudRetryAttempt += 1;
    cloudRetryTimer = setTimeout(() => {
      cloudRetryTimer = null;
      if (isSyncFrozen() || cloudDisabled) return;
      if (hasPendingCloudSync || mode === 'push') {
        syncToCloud().catch(() => {});
      } else {
        syncFromCloud(false).catch(() => {});
      }
    }, delay);
  }

  async function fetchWithTimeout(url, opts = {}, timeoutMs = 12000) {
    if (opts && opts.keepalive) {
      return fetch(url, opts);
    }
    if (typeof AbortController !== 'function' || !timeoutMs || timeoutMs <= 0) {
      return fetch(url, opts);
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      try { ctrl.abort(); } catch (_) {}
    }, timeoutMs);
    try {
      return await fetch(url, Object.assign({}, opts, { signal: ctrl.signal }));
    } finally {
      clearTimeout(timer);
    }
  }

  function isDirectConsoleCall() {
    if (IS_OFFLINE_LOCAL || cloudDisabled) return false;
    const origin = (global.location && global.location.origin) || '';
    if (!origin || origin === 'null') return false;
    try {
      const lines = String(new Error().stack || '').split(/\r?\n/).slice(1);
      for (const line of lines) {
        if (!line || line.includes('player-store.js')) continue;
        if (line.includes(origin)) return false;
        if (/<anonymous>|debugger eval code|\bVM\d+:/i.test(line)) return true;
      }
    } catch (_) {}
    return false;
  }

  function loadFromLocal() {
    try {
      const txt = localStorage.getItem(activeStorageKey);
      if (txt) {
        const parsed = JSON.parse(txt);
        const normalized = normalizeState(parsed);
        const rawGender = normalizePlayerGender(parsed && (parsed.playerGender !== undefined ? parsed.playerGender : parsed.battleStats?.playerGender));
        if (rawGender !== null) {
          persistLastGender(normalized.playerGender);
        }
        if (normalizePlayerAge(parsed && parsed.playerAge) === null) {
          saveToLocal(normalized);
        }
        return normalized;
      }
    } catch (_) {}
    const fresh = createDefaultState();
    const remembered = readLastGender();
    if (remembered) {
      fresh.playerGender = remembered;
      fresh.avatarId = getDefaultAvatarForGender(remembered);
    }
    fresh.roomCode = activeRoomCode || 'wind-valley';
    saveToLocal(fresh);
    return fresh;
  }

  function reloadFromLocal() {
    try {
      const txt = localStorage.getItem(activeStorageKey);
      if (!txt) return getState();
      const next = normalizeState(JSON.parse(txt));
      if (JSON.stringify(next) !== JSON.stringify(state)) {
        state = next;
        notify();
      }
      return getState();
    } catch (_) {
      return getState();
    }
  }

  function saveToLocal(nextState) {
    if (tabSuperseded) return;
    try {
      nextState.updatedAt = Date.now();
      localStorage.setItem(activeStorageKey, JSON.stringify(nextState));
    } catch (_) {}
  }

  function notify() {
    const snap = getState();
    subscribers.forEach((fn) => {
      try { fn(snap, cloudStatus); } catch (_) {}
    });
  }

  function commit(scheduleCloud = true) {
    if (tabSuperseded) return;
    localStateRevision += 1;
    saveToLocal(state);
    notify();
    scheduleLv30CongratsCheck();
    if (scheduleCloud && !cloudDisabled && !isSyncFrozen()) {
      hasPendingCloudSync = true;
      markLocalSyncPending();
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => { syncToCloud(); }, 500);
    }
  }

  function getState() {
    ensureDailyHabitReset(state, true);
    return JSON.parse(JSON.stringify(state));
  }

  function getPlayerAge() {
    const clean = normalizePlayerAge(state.playerAge);
    return clean !== null ? clean : DEFAULT_PLAYER_AGE;
  }

  function setPlayerAge(age) {
    const clean = normalizePlayerAge(age);
    if (clean === null) {
      return { ok: false, playerAge: getPlayerAge() };
    }
    const prevAge = getPlayerAge();
    state.playerAge = clean;
    commit(true);
    if (clean !== prevAge) {
      const AA = global.GHIBLI_RPG && global.GHIBLI_RPG.AntiAddiction;
      if (AA && typeof AA.onAgeChanged === 'function') {
        AA.onAgeChanged(state.playerAge);
      }
    }
    return { ok: true, playerAge: state.playerAge };
  }

  function persistLastGender(gender) {
    const clean = normalizePlayerGender(gender);
    if (!clean) return;
    try { localStorage.setItem(LAST_GENDER_KEY, clean); } catch (_) {}
  }

  function readLastGender() {
    try {
      return normalizePlayerGender(localStorage.getItem(LAST_GENDER_KEY));
    } catch (_) {
      return null;
    }
  }

  function getPlayerGender() {
    const clean = normalizePlayerGender(state.playerGender);
    return clean !== null ? clean : DEFAULT_PLAYER_GENDER;
  }

  function getLastKnownGender() {
    try {
      if (localStorage.getItem(activeStorageKey)) {
        return getPlayerGender();
      }
      const last = readLastGender();
      if (last) return last;
    } catch (_) {}
    return getPlayerGender();
  }

  function getDefaultAvatarId(genderOverride) {
    const g = normalizePlayerGender(genderOverride) || getPlayerGender();
    return getDefaultAvatarForGender(g);
  }

  function applyGenderAvatarDefault(nextGender) {
    const standardDefaults = new Set(['casual-girl', 'casual-boy', 'pastoral-adventurer', 'adventure-boy']);
    if (!state.avatarExplicitlyChosen || standardDefaults.has(state.avatarId)) {
      state.avatarId = getDefaultAvatarForGender(nextGender);
    }
  }

  function setPlayerGender(gender) {
    const clean = normalizePlayerGender(gender);
    if (clean === null) {
      return { ok: false, playerGender: getPlayerGender() };
    }
    const prev = getPlayerGender();
    state.playerGender = clean;
    persistLastGender(clean);
    if (clean !== prev) {
      applyGenderAvatarDefault(clean);
    }
    commit(true);
    return { ok: true, playerGender: state.playerGender };
  }

  function getHeroInfo(genderOverride) {
    const g = normalizePlayerGender(genderOverride) || getPlayerGender();
    if (g === 'boy') {
      return {
        gender: 'boy',
        zh: '弗雷德',
        en: 'Fred',
        titleZh: '弗雷德的奇幻世界',
        titleEn: 'Fred’s World',
        childZh: '男孩',
        childEn: 'boy',
        pronZh: '他',
        pronEn: 'he',
        PronEn: 'He',
        possEn: 'his',
        objEn: 'him',
        reflEn: 'himself'
      };
    }
    return {
      gender: 'girl',
      zh: '艾米',
      en: 'Emi',
      titleZh: '艾米的奇幻世界',
      titleEn: 'Emi’s World',
      childZh: '女孩',
      childEn: 'girl',
      pronZh: '她',
      pronEn: 'she',
      PronEn: 'She',
      possEn: 'her',
      objEn: 'her',
      reflEn: 'herself'
    };
  }

  function formatHeroText(text, lang, genderOverride) {
    if (typeof text !== 'string' || !text) return text;
    const info = getHeroInfo(genderOverride);
    const isEn = String(lang || '').toLowerCase().startsWith('en');
    const heroName = isEn ? info.en : info.zh;
    return text
      .replace(/\{heroWorldZh\}/g, info.titleZh)
      .replace(/\{heroWorldEn\}/g, info.titleEn)
      .replace(/\{heroChildZh\}/g, info.childZh)
      .replace(/\{heroChildEn\}/g, info.childEn)
      .replace(/\{heroZh\}/g, info.zh)
      .replace(/\{heroEn\}/g, info.en)
      .replace(/\{hero\}/g, heroName)
      .replace(/\{pronZh\}/g, info.pronZh)
      .replace(/\{PronEn\}/g, info.PronEn)
      .replace(/\{pronEn\}/g, info.pronEn)
      .replace(/\{possEn\}/g, info.possEn)
      .replace(/\{objEn\}/g, info.objEn)
      .replace(/\{reflEn\}/g, info.reflEn)
      .replace(/Emi[’']s\s+World/g, info.titleEn)
      .replace(/Emi[’']s/g, `${info.en}’s`)
      .replace(/\bEmi\b/g, info.en)
      .replace(/艾米的奇幻世界/g, info.titleZh)
      .replace(/艾米/g, info.zh);
  }

  function isNicknameTakenLocally(name) {
    const clean = String(name || '').trim().toLowerCase();
    if (!clean) return false;
    const byData = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
    const sims = (byData && Array.isArray(byData.SIM_FRIENDS)) ? byData.SIM_FRIENDS : [];
    return sims.some((s) => String(s.nickname || '').trim().toLowerCase() === clean);
  }

  function setProfile({ nickname, roomCode, playerAge, playerGender }, opts = {}) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const prevNick = state.nickname;
    const prevAge = getPlayerAge();
    const prevGender = getPlayerGender();
    let nickChanged = false;
    let ageChanged = false;
    let genderChanged = false;
    if (typeof nickname === 'string') {
      const rawNick = nickname.trim();
      const isNickOnlyUpdate = roomCode === undefined && playerAge === undefined && playerGender === undefined;
      const isChangingNick = rawNick !== String(prevNick || '').trim();
      if (isNickOnlyUpdate || isChangingNick) {
        if (!NICKNAME_RE.test(rawNick)) {
          return {
            ok: false,
            reason: isEn
              ? 'Nickname must be 2-16 letters and numbers only (no symbols or other characters).'
              : '昵称只能包含英文字母和数字（2-16位），不允许特殊符号或其他文字'
          };
        }
        if (rawNick.toLowerCase() !== String(state.nickname || '').toLowerCase() && isNicknameTakenLocally(rawNick)) {
          return { ok: false, reason: isEn ? 'This nickname is already taken! Try another.' : '这个昵称已经被小伙伴占用啦，换一个吧！' };
        }
        if (rawNick !== prevNick) nickChanged = true;
        state.nickname = rawNick;
      }
    }
    if (IS_OFFLINE_LOCAL && typeof roomCode === 'string' && roomCode.trim()) {
      const cleaned = roomCode.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
      if (cleaned) {
        state.roomCode = cleaned;
        setActiveRoomKey(cleaned);
      }
    }
    if (playerAge !== undefined) {
      const cleanAge = normalizePlayerAge(playerAge);
      if (cleanAge !== null) {
        if (cleanAge !== prevAge) ageChanged = true;
        state.playerAge = cleanAge;
      }
    }
    if (playerGender !== undefined) {
      const cleanGender = normalizePlayerGender(playerGender);
      if (cleanGender !== null) {
        if (cleanGender !== prevGender) {
          genderChanged = true;
          applyGenderAvatarDefault(cleanGender);
        }
        state.playerGender = cleanGender;
        persistLastGender(cleanGender);
      }
    }
    const profileChanged = nickChanged || ageChanged || genderChanged;
    if (!cloudDisabled && opts && opts.deferSync) {
      commit(false);
      hasPendingCloudSync = true;
      markLocalSyncPending();
      clearTimeout(syncTimer);
      syncTimer = null;
    } else if (!cloudDisabled && profileChanged) {
      commit(false);
      hasPendingCloudSync = true;
      markLocalSyncPending();
      clearTimeout(syncTimer);
      syncTimer = null;
      syncToCloud();
    } else {
      commit(true);
    }
    syncDisplayUrlParams();
    if (ageChanged) {
      const AA = global.GHIBLI_RPG && global.GHIBLI_RPG.AntiAddiction;
      if (AA && typeof AA.onAgeChanged === 'function') {
        AA.onAgeChanged(state.playerAge);
      }
    }
    return { ok: true, state: getState() };
  }

  function markItemUnsortedIfNonHerb(itemId) {
    const items = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS;
    const def = items && items[itemId];
    if (getItemCompartment(itemId, def) !== 'herb') {
      ensureDailyHabitReset(state, false);
      state.habitState.sortedItemIds = state.habitState.sortedItemIds || {};
      delete state.habitState.sortedItemIds[itemId];
    }
  }

  function cleanSortedItemIfEmpty(itemId) {
    if ((state.inventory[itemId] || 0) <= 0 && state.habitState && state.habitState.sortedItemIds) {
      delete state.habitState.sortedItemIds[itemId];
    }
  }

  function addItem(itemId, qty = 1) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return false;
    if (!itemId || qty <= 0) return false;
    state.inventory[itemId] = (state.inventory[itemId] || 0) + Math.floor(qty);
    const items = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS;
    if (items && items[itemId] && items[itemId].category === 'herb') {
      state.battleStats.totalHerbs = (state.battleStats.totalHerbs || 0) + Math.floor(qty);
    } else {
      markItemUnsortedIfNonHerb(itemId);
    }
    commit(true);
    return true;
  }

  function useItem(itemId) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const count = state.inventory[itemId] || 0;
    if (count <= 0) {
      return { ok: false, reason: isEn ? 'Item not found in backpack' : '背包中没有该物品' };
    }
    const items = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS;
    const def = items && items[itemId];
    if (!def || !def.usable) {
      return { ok: false, reason: isEn ? 'This item cannot be used directly' : '该物品不可直接使用' };
    }

    const bounds = getEffectiveBounds(state);
    const prevHp = state.hp;
    const prevMp = state.mp;
    state.hp = Math.min(bounds.maxHp, state.hp + (def.hpRestore || 0));
    state.mp = Math.min(bounds.maxMp, state.mp + (def.mpRestore || 0));
    state.inventory[itemId] = count - 1;
    if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
    commit(true);

    const isHerb = (def.category === 'herb') || String(itemId || '').startsWith('herb_');
    const onboardingReward = isHerb
      ? claimOnboarding('first_use_herb', { xp: 100, gold: 50, meta: { itemId } })
      : null;

    return {
      ok: true,
      item: def,
      hpGain: state.hp - prevHp,
      mpGain: state.mp - prevMp,
      onboardingReward
    };
  }

  function addClue(clue) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return false;
    if (!clue || !clue.id) return false;
    if (state.clues.some((c) => c.id === clue.id)) return false;
    state.clues.push({
      id: clue.id,
      title: clue.title || '世界情报',
      titleEn: clue.titleEn || '',
      text: clue.text || '',
      textEn: clue.textEn || '',
      source: clue.source || '风之河谷',
      sourceEn: clue.sourceEn || '',
      unlockedAt: Date.now()
    });
    commit(true);
    return true;
  }

  function addGoldXp(gold = 0, xp = 0) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) {
      return { leveledUp: false, level: state.level, gold: state.gold, xp: state.xp };
    }
    state.gold = Math.max(0, state.gold + Math.floor(gold));
    state.xp = Math.max(0, state.xp + Math.floor(xp));
    const leveledUp = applyLevelProgression();
    if (leveledUp && !cloudDisabled) {
      commit(false);
      clearTimeout(syncTimer);
      syncToCloud();
    } else {
      commit(true);
    }
    if (leveledUp) {
      scheduleInviteUnlockCheck(650);
    }
    return { leveledUp, level: state.level, gold: state.gold, xp: state.xp };
  }

  function getOnboardingState() {
    const ob = (state.onboarding && typeof state.onboarding === 'object') ? state.onboarding : createDefaultOnboarding();
    return {
      claimed: Object.assign({}, ob.claimed || {}),
      checklistCollapsed: Boolean(ob.checklistCollapsed),
      retroV1Applied: Math.max(0, Math.floor(Number(ob.retroV1Applied) || 0)),
      welcomePromptShown: Boolean(ob.welcomePromptShown),
      pendingRetroSummary: ob.pendingRetroSummary ? Object.assign({}, ob.pendingRetroSummary, {
        items: Array.isArray(ob.pendingRetroSummary.items) ? ob.pendingRetroSummary.items.slice() : []
      }) : null
    };
  }

  function hasClaimedOnboarding(key) {
    if (!key) return false;
    return Boolean(state.onboarding && state.onboarding.claimed && state.onboarding.claimed[key]);
  }

  function setOnboardingChecklistCollapsed(collapsed) {
    if (!state.onboarding || typeof state.onboarding !== 'object') {
      state.onboarding = createDefaultOnboarding();
    }
    state.onboarding.checklistCollapsed = Boolean(collapsed);
    commit(true);
    return state.onboarding.checklistCollapsed;
  }

  function clearPendingOnboardingRetro() {
    if (!state.onboarding || typeof state.onboarding !== 'object') {
      state.onboarding = createDefaultOnboarding();
    }
    if (!state.onboarding.pendingRetroSummary) return false;
    state.onboarding.pendingRetroSummary = null;
    commit(true);
    return true;
  }

  function markOnboardingWelcomeShown() {
    if (!state.onboarding || typeof state.onboarding !== 'object') {
      state.onboarding = createDefaultOnboarding();
    }
    if (state.onboarding.welcomePromptShown) return true;
    state.onboarding.welcomePromptShown = true;
    commit(true);
    return true;
  }

  function claimOnboarding(key, reward = {}) {
    if (!key || typeof key !== 'string') {
      return { claimed: false, alreadyClaimed: false, key: '', gold: 0, xp: 0, leveledUp: false, level: state.level, prevLevel: state.level };
    }
    if (!isHighestWorldValley()) {
      return {
        claimed: false,
        alreadyClaimed: false,
        skippedPastValley: true,
        key,
        gold: 0,
        xp: 0,
        leveledUp: false,
        level: state.level,
        prevLevel: state.level
      };
    }
    if (!state.onboarding || typeof state.onboarding !== 'object') {
      state.onboarding = createDefaultOnboarding();
    }
    if (!state.onboarding.claimed || typeof state.onboarding.claimed !== 'object') {
      state.onboarding.claimed = {};
    }
    if (state.onboarding.claimed[key]) {
      return {
        claimed: false,
        alreadyClaimed: true,
        key,
        gold: 0,
        xp: 0,
        leveledUp: false,
        level: state.level,
        prevLevel: state.level
      };
    }

    const goldAmt = Math.max(0, Math.floor(Number(reward.gold) || 0));
    const xpAmt = Math.max(0, Math.floor(Number(reward.xp) || 0));
    const prevLevel = state.level;
    state.onboarding.claimed[key] = Date.now();

    let res = { leveledUp: false, level: state.level, gold: state.gold, xp: state.xp };
    if (goldAmt > 0 || xpAmt > 0) {
      res = addGoldXp(goldAmt, xpAmt);
    } else {
      commit(true);
    }

    const result = {
      claimed: true,
      alreadyClaimed: false,
      key,
      gold: goldAmt,
      xp: xpAmt,
      leveledUp: Boolean(res.leveledUp),
      level: res.level,
      prevLevel,
      meta: (reward && reward.meta) || null
    };
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      try {
        global.dispatchEvent(new global.CustomEvent('emi:onboarding-reward', { detail: result }));
      } catch (_) {}
    }
    return result;
  }

  function reconcileValleyOnboardingRetroactive(opts = {}) {
    if (!opts.fromCloudSync && cloudStatus === 'syncing') {
      return { applied: false, deferred: true, xp: 0, gold: 0, items: [] };
    }
    if (!state.onboarding || typeof state.onboarding !== 'object') {
      state.onboarding = createDefaultOnboarding();
    }
    if (!state.onboarding.claimed || typeof state.onboarding.claimed !== 'object') {
      state.onboarding.claimed = {};
    }
    if (!isHighestWorldValley()) {
      return { applied: false, reason: 'past-valley', xp: 0, gold: 0, items: [] };
    }
    if (state.onboarding.retroV1Applied) {
      return { applied: false, reason: 'already-applied', xp: 0, gold: 0, items: [] };
    }

    const claimed = state.onboarding.claimed;
    const retroItems = [];
    const clueIds = new Set(Array.isArray(state.clues) ? state.clues.map((c) => c && c.id).filter(Boolean) : []);
    let anyValleyNpcDetected = false;

    for (const [npcId, clueId] of Object.entries(VALLEY_NPC_CLUE_MAP)) {
      const stg = state.npcStages && state.npcStages[npcId];
      const hasStageActivity = Boolean(
        stg && (
          Number(stg.stage) > 0 ||
          Number(stg.mistakes) > 0 ||
          Number(stg.cooldownUntil) > 0 ||
          (stg.habitDoneStages && Object.keys(stg.habitDoneStages).length > 0)
        )
      );
      const detected = Boolean(
        (state.completedNpcs && state.completedNpcs[npcId]) ||
        hasStageActivity ||
        clueIds.has(clueId)
      );
      if (detected) {
        anyValleyNpcDetected = true;
        const k = 'npc_talk:' + npcId;
        if (!claimed[k]) retroItems.push({ key: k, xp: 100, gold: 50 });
      }
    }

    const inv = state.inventory || {};
    const totalHerbs = Number(state.battleStats && state.battleStats.totalHerbs) || 0;
    const herbPicked = Boolean(
      totalHerbs > 0 ||
      Object.keys(state.herbRespawns || {}).length > 0 ||
      Number(inv.herb_heal || 0) > 1 ||
      Number(inv.herb_mint || 0) > 0 ||
      Number(inv.herb_bell || 0) > 0
    );
    if (herbPicked && !claimed.first_click_herb) {
      retroItems.push({ key: 'first_click_herb', xp: 50, gold: 50 });
    }

    const hasPriorActivity = Boolean(
      state.level > 1 ||
      state.xp > 0 ||
      Number(state.battleStats && state.battleStats.wins) > 0 ||
      totalHerbs > 0 ||
      anyValleyNpcDetected
    );
    const herbUsed = Boolean(Number(inv.herb_heal || 0) < 1 && hasPriorActivity);
    if (herbUsed && !claimed.first_use_herb) {
      retroItems.push({ key: 'first_use_herb', xp: 100, gold: 50 });
    }

    const bagChecked = Boolean(
      (state.habitState && (state.habitState.bagOrganized || (state.habitState.dailyClaimed && state.habitState.dailyClaimed.backpack))) ||
      herbUsed ||
      claimed.first_use_herb
    );
    if (bagChecked && !claimed.first_click_bag) {
      retroItems.push({ key: 'first_click_bag', xp: 50, gold: 50 });
    }

    const hasExtraOwned = (Array.isArray(state.ownedEquip) ? state.ownedEquip : []).some((id) => !STARTER_OWNED_EQUIP_SET.has(id));
    const eq = state.equipped || {};
    const hasChangedNonFlyerLoadout = Boolean(
      eq.weapon !== 'wp_wind_saber' ||
      eq.top !== 'top_linen_vest' ||
      Boolean(eq.pants) ||
      eq.boots !== 'boot_leather' ||
      eq.accessory !== 'acc_wind_cloak'
    );
    if ((hasExtraOwned || hasChangedNonFlyerLoadout) && !claimed.first_click_equip) {
      retroItems.push({ key: 'first_click_equip', xp: 50, gold: 50 });
    }
    if (hasChangedNonFlyerLoadout && !claimed.first_equip_item) {
      retroItems.push({ key: 'first_equip_item', xp: 100, gold: 50 });
    }

    const marketVisited = Object.entries(inv).some(([itemId, cnt]) => Number(cnt) > 0 && !HERB_INV_KEYS.has(itemId));
    if (marketVisited && !claimed.first_click_market) {
      retroItems.push({ key: 'first_click_market', xp: 50, gold: 50 });
    }

    if (retroItems.length === 0) {
      return { applied: false, reason: 'nothing-to-credit', xp: 0, gold: 0, items: [] };
    }

    const totalXp = retroItems.reduce((acc, it) => acc + it.xp, 0);
    const totalGold = retroItems.reduce((acc, it) => acc + it.gold, 0);
    const prevLevel = state.level;
    const now = Date.now();
    state.onboarding.retroV1Applied = now;
    for (const it of retroItems) {
      claimed[it.key] = now;
    }

    const summary = {
      xp: totalXp,
      gold: totalGold,
      prevLevel,
      newLevel: prevLevel,
      items: retroItems.map((it) => it.key),
      createdAt: now
    };
    state.onboarding.pendingRetroSummary = summary;
    addGoldXp(totalGold, totalXp);
    summary.newLevel = state.level;
    commit(true);
    if (!cloudDisabled && typeof fetch === 'function') {
      clearTimeout(syncTimer);
      syncToCloud();
    }

    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      try {
        global.dispatchEvent(new global.CustomEvent('emi:onboarding-retro', { detail: summary }));
      } catch (_) {}
    }
    return { applied: true, summary };
  }

  function setHpMp(hp, mp) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return;
    const bounds = getEffectiveBounds(state);
    if (Number.isFinite(hp)) state.hp = Math.max(0, Math.min(bounds.maxHp, Math.round(hp)));
    if (Number.isFinite(mp)) state.mp = Math.max(0, Math.min(bounds.maxMp, Math.round(mp)));
    commit(true);
  }

  function markNpcDone(npcId) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return;
    if (!npcId) return;
    state.completedNpcs[npcId] = true;
    state.npcStages = state.npcStages || {};
    const prev = state.npcStages[npcId] || { stage: 0, cooldownUntil: 0, mistakes: 0, habitDoneStages: {}, courageRewardedStages: {}, finalRewarded: false };
    prev.stage = 3;
    prev.cooldownUntil = 0;
    prev.finalRewarded = true;
    state.npcStages[npcId] = prev;
    commit(true);
  }

  function ensureNpcStageRec(npcId) {
    state.npcStages = state.npcStages || {};
    if (!state.npcStages[npcId]) {
      state.npcStages[npcId] = {
        stage: state.completedNpcs && state.completedNpcs[npcId] ? 3 : 0,
        cooldownUntil: 0,
        cooldownActions: { herbs: 0, calms: 0, battles: 0 },
        mistakes: 0,
        habitDoneStages: {},
        courageRewardedStages: {},
        finalRewarded: Boolean(state.completedNpcs && state.completedNpcs[npcId])
      };
    } else if (!state.npcStages[npcId].cooldownActions || typeof state.npcStages[npcId].cooldownActions !== 'object') {
      state.npcStages[npcId].cooldownActions = { herbs: 0, calms: 0, battles: 0 };
    }
    return state.npcStages[npcId];
  }

  function getNpcProgress(npcId, totalStages = 3, worldIdOpt = null) {
    const t = Math.max(1, Number(totalStages) || 3);
    const rec = (state.npcStages && state.npcStages[npcId]) || {};
    const done = Boolean(state.completedNpcs && state.completedNpcs[npcId]) || Number(rec.stage) >= t;
    const stage = done ? t : Math.max(0, Math.min(t, Math.floor(Number(rec.stage) || 0)));
    const cooldownUntil = done ? 0 : (Number(rec.cooldownUntil) || 0);
    const remainingCooldownMs = Math.max(0, cooldownUntil - Date.now());
    const ca = rec.cooldownActions || {};
    return {
      stage,
      totalStages: t,
      done,
      cooldownUntil,
      remainingCooldownMs,
      onCooldown: !done && remainingCooldownMs > 0,
      cooldownReason: (!done && remainingCooldownMs > 0) ? (rec.cooldownReason || 'stage') : null,
      lastMistakeHint: (!done && remainingCooldownMs > 0) ? String(rec.lastMistakeHint || '') : '',
      lastMistakeHintZh: (!done && remainingCooldownMs > 0) ? String(rec.lastMistakeHintZh || '') : '',
      lastMistakeHintEn: (!done && remainingCooldownMs > 0) ? String(rec.lastMistakeHintEn || '') : '',
      lastMistakePickedIndex: (!done && remainingCooldownMs > 0 && Number.isInteger(rec.lastMistakePickedIndex)) ? rec.lastMistakePickedIndex : -1,
      cooldownActions: {
        herbs: Math.max(0, Math.floor(Number(ca.herbs) || 0)),
        calms: Math.max(0, Math.floor(Number(ca.calms) || 0)),
        battles: Math.max(0, Math.floor(Number(ca.battles) || 0))
      },
      reflectionTargets: getReflectionTargetsForNpc(npcId, worldIdOpt),
      mistakes: Math.max(0, Math.floor(Number(rec.mistakes) || 0)),
      habitDoneStages: Object.assign({}, rec.habitDoneStages || {})
    };
  }

  function recordNpcMistake(npcId, opts = {}) {
    if (!npcId) return { mistakes: 0, cooldownUntil: 0, remainingCooldownMs: 0, cooldownReason: null };
    const rec = ensureNpcStageRec(npcId);
    rec.mistakes = (Number(rec.mistakes) || 0) + 1;
    const rawCd = opts && opts.cooldownMs !== undefined ? Number(opts.cooldownMs) : MISTAKE_COOLDOWN_MS;
    const cooldownMs = Math.max(0, Number.isFinite(rawCd) ? rawCd : MISTAKE_COOLDOWN_MS);
    if (cooldownMs > 0) {
      rec.cooldownUntil = Date.now() + cooldownMs;
      rec.cooldownReason = 'mistake';
      rec.cooldownActions = { herbs: 0, calms: 0, battles: 0 };
    }
    const hasCjk = /[\u4e00-\u9fff]/;
    const rawHint = (opts && typeof opts.hint === 'string') ? opts.hint.trim() : '';
    let hZh = (opts && typeof opts.hintZh === 'string') ? opts.hintZh.trim() : '';
    let hEn = (opts && typeof opts.hintEn === 'string') ? opts.hintEn.trim() : '';
    if (rawHint) {
      if (!hZh && hasCjk.test(rawHint)) hZh = rawHint;
      else if (!hEn && !hasCjk.test(rawHint)) hEn = rawHint;
    }
    rec.lastMistakeHint = rawHint || hZh || hEn || '';
    rec.lastMistakeHintZh = hZh;
    rec.lastMistakeHintEn = hEn;
    rec.lastMistakePickedIndex = (opts && Number.isInteger(opts.pickedIndex)) ? opts.pickedIndex : -1;
    commit(true);
    return {
      mistakes: rec.mistakes,
      cooldownUntil: Number(rec.cooldownUntil) || 0,
      remainingCooldownMs: cooldownMs,
      cooldownReason: rec.cooldownReason || null
    };
  }

  function applyLevelProgression() {
    const prevLv = Math.max(1, Number(state.level) || 1);
    let leveledUp = false;
    while (state.level < MAX_PLAYER_LEVEL && state.xp >= state.level * 80) {
      state.xp -= state.level * 80;
      state.level += 1;
      state.maxHp += 15;
      state.maxMp += 10;
      const bounds = getEffectiveBounds(state);
      state.hp = bounds.maxHp;
      state.mp = bounds.maxMp;
      leveledUp = true;
    }
    if (state.level === MAX_PLAYER_LEVEL) state.xp = Math.min(state.xp, MAX_PLAYER_LEVEL * 80);
    if (prevLv < 30 && state.level >= 30 && state.backyard && !state.backyard.lv30CongratsShown) {
      state.backyard.lv30CongratsPending = true;
    }
    return leveledUp;
  }

  function completeNpcStage(npcId, opts = {}) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return { ok: false, blocked: true };
    if (!npcId) return { ok: false };
    const totalStages = Math.max(1, Number(opts.totalStages) || 3);
    const stageIndex = Math.max(0, Math.min(totalStages - 1, Math.floor(Number(opts.stageIndex) || 0)));
    const cooldownMs = Math.max(0, Number(opts.cooldownMs !== undefined ? opts.cooldownMs : 180000));
    const rec = ensureNpcStageRec(npcId);
    const isReplay = stageIndex < (Number(rec.stage) || 0) || Boolean(state.completedNpcs && state.completedNpcs[npcId]);

    let courageBonusXp = 0;
    let clueAdded = false;
    let goldEarned = 0;
    let xpEarned = 0;

    if (!isReplay) {
      rec.stage = Math.min(totalStages, Math.max(Number(rec.stage) || 0, stageIndex + 1));
      const sr = opts.stageReward || {};
      goldEarned += Math.max(0, Math.floor(Number(sr.gold) || 0));
      xpEarned += Math.max(0, Math.floor(Number(sr.xp) || 0));
      for (const [iid, qty] of Object.entries(sr.items || {})) {
        if (iid && qty > 0) {
          state.inventory[iid] = (state.inventory[iid] || 0) + Math.floor(qty);
          markItemUnsortedIfNonHerb(iid);
        }
      }

      if ((Number(rec.mistakes) || 0) > 0 && !(rec.courageRewardedStages && rec.courageRewardedStages[stageIndex])) {
        rec.courageRewardedStages = rec.courageRewardedStages || {};
        rec.courageRewardedStages[stageIndex] = true;
        courageBonusXp = 5;
        xpEarned += courageBonusXp;
      }

      if (rec.stage < totalStages) {
        rec.cooldownUntil = cooldownMs > 0 ? (Date.now() + cooldownMs) : 0;
        rec.cooldownReason = cooldownMs > 0 ? 'stage' : null;
        rec.lastMistakeHint = '';
        rec.lastMistakeHintZh = '';
        rec.lastMistakeHintEn = '';
        rec.lastMistakePickedIndex = -1;
        rec.cooldownActions = { herbs: 0, calms: 0, battles: 0 };
      } else {
        rec.cooldownUntil = 0;
        rec.cooldownReason = null;
        rec.lastMistakeHint = '';
        rec.lastMistakeHintZh = '';
        rec.lastMistakeHintEn = '';
        rec.lastMistakePickedIndex = -1;
        rec.cooldownActions = { herbs: 0, calms: 0, battles: 0 };
        state.completedNpcs[npcId] = true;
        if (opts.finalRewards && !rec.finalRewarded) {
          rec.finalRewarded = true;
          const fr = opts.finalRewards;
          for (const [iid, qty] of Object.entries(fr.items || {})) {
            if (iid && qty > 0) {
              state.inventory[iid] = (state.inventory[iid] || 0) + Math.floor(qty);
              markItemUnsortedIfNonHerb(iid);
            }
          }
          if (fr.clue && fr.clue.id && !state.clues.some((c) => c.id === fr.clue.id)) {
            state.clues.push({
              id: fr.clue.id,
              title: fr.clue.title || '世界情报',
              titleEn: fr.clue.titleEn || '',
              text: fr.clue.text || '',
              textEn: fr.clue.textEn || '',
              source: fr.clue.source || '风之河谷',
              sourceEn: fr.clue.sourceEn || '',
              unlockedAt: Date.now()
            });
            clueAdded = true;
          }
          goldEarned += Math.max(0, Math.floor(Number(fr.gold) || 0));
          xpEarned += Math.max(0, Math.floor(Number(fr.xp) || 0));
        }
      }
      state.gold = Math.max(0, state.gold + goldEarned);
      state.xp = Math.max(0, state.xp + xpEarned);
    }

    const leveledUp = applyLevelProgression();
    if (leveledUp && !cloudDisabled) {
      commit(false);
      clearTimeout(syncTimer);
      syncToCloud();
    } else {
      commit(true);
    }

    return {
      ok: true,
      isReplay,
      progress: getNpcProgress(npcId, totalStages),
      goldEarned,
      xpEarned,
      courageBonusXp,
      clueAdded,
      leveledUp,
      level: state.level
    };
  }

  function accelerateNpcCooldownByHabit(npcId, skipCommit = false) {
    if (!npcId) return null;
    const rec = ensureNpcStageRec(npcId);
    rec.habitDoneStages = rec.habitDoneStages || {};
    rec.habitDoneStages[rec.stage] = true;
    // Do not clear a 6-minute wrong-answer mistake freeze early via habit widget
    if (!(rec.cooldownReason === 'mistake' && Number(rec.cooldownUntil) > Date.now())) {
      rec.cooldownUntil = 0;
      rec.cooldownReason = null;
    }
    if (!skipCommit) commit(true);
    return getNpcProgress(npcId);
  }

  function recordReflectionProgress(npcIds, actionType, amount = 1, worldIdOpt = null) {
    const rawKey = String(actionType || '').toLowerCase();
    const key = rawKey.startsWith('herb')
      ? 'herbs'
      : (rawKey.startsWith('calm') ? 'calms' : (rawKey.startsWith('battle') ? 'battles' : null));
    const idList = Array.isArray(npcIds) && npcIds.length
      ? npcIds
      : Object.keys(state.npcStages || {});
    const defaultTargets = worldIdOpt
      ? getReflectionTargetsForWorld(worldIdOpt)
      : (idList.length ? getReflectionTargetsForNpc(idList[0], null) : Object.assign({}, REFLECTION_TARGETS));
    if (!key) return { unlocked: [], activeCount: 0, bestProgress: { herbs: 0, calms: 0, battles: 0, targets: defaultTargets } };

    state.npcStages = state.npcStages || {};
    const now = Date.now();
    const step = Math.max(1, Math.floor(Number(amount) || 1));
    const unlocked = [];
    let activeCount = 0;
    let changed = false;
    const bestProgress = { herbs: 0, calms: 0, battles: 0, targets: defaultTargets };

    for (const id of idList) {
      const rec = state.npcStages[id];
      if (!rec || Number(rec.cooldownUntil) <= now) continue;
      if (rec.cooldownReason === 'mistake') continue;
      const tgt = getReflectionTargetsForNpc(id, worldIdOpt);
      if (activeCount === 0) bestProgress.targets = tgt;
      activeCount++;
      rec.cooldownActions = Object.assign({ herbs: 0, calms: 0, battles: 0 }, rec.cooldownActions || {});
      rec.cooldownActions[key] = (Number(rec.cooldownActions[key]) || 0) + step;
      changed = true;
      for (const k of ['herbs', 'calms', 'battles']) {
        if (rec.cooldownActions[k] > bestProgress[k]) bestProgress[k] = rec.cooldownActions[k];
      }
      if (
        rec.cooldownActions.herbs >= tgt.herbs ||
        rec.cooldownActions.calms >= tgt.calms ||
        rec.cooldownActions.battles >= tgt.battles
      ) {
        rec.cooldownUntil = 0;
        unlocked.push(id);
      }
    }
    if (changed) commit(true);
    return { unlocked, activeCount, bestProgress };
  }

  function accelerateNpcCooldowns(npcIds) {
    if (!Array.isArray(npcIds) || !npcIds.length) return [];
    const now = Date.now();
    const unlocked = [];
    state.npcStages = state.npcStages || {};
    for (const id of npcIds) {
      const rec = state.npcStages[id];
      if (rec && rec.cooldownReason !== 'mistake' && Number(rec.cooldownUntil) > now) {
        rec.cooldownUntil = 0;
        unlocked.push(id);
      }
    }
    if (unlocked.length) commit(true);
    return unlocked;
  }

  function hasSeenOpening(sceneId) {
    if (!sceneId) return false;
    return Boolean(state.seenOpenings && state.seenOpenings[String(sceneId)]);
  }

  function markOpeningSeen(sceneId) {
    if (!sceneId) return false;
    state.seenOpenings = state.seenOpenings || {};
    if (state.seenOpenings[String(sceneId)]) return true;
    state.seenOpenings[String(sceneId)] = true;
    commit(true);
    return true;
  }

  function resetOpenings() {
    state.seenOpenings = {};
    commit(true);
  }

  function isWorldVisited(worldId) {
    return Boolean(state.visitedWorlds && state.visitedWorlds[String(worldId)]);
  }

  function markWorldVisited(worldId) {
    const key = String(worldId || '').trim();
    if (!key) return false;
    state.visitedWorlds = state.visitedWorlds || { 'ghibli-valley': true };
    if (state.visitedWorlds[key]) return true;
    state.visitedWorlds[key] = true;
    commit(true);
    return true;
  }

  function isNpcDone(npcId) {
    if (!npcId) return false;
    if (state.completedNpcs && state.completedNpcs[npcId]) return true;
    const rec = state.npcStages && state.npcStages[npcId];
    return Boolean(rec && Number(rec.stage) >= 3);
  }

  function getNpcCompletionSummary(requiredNpcIds) {
    const ids = Array.isArray(requiredNpcIds) ? requiredNpcIds.filter(Boolean) : [];
    const missingIds = ids.filter((id) => !isNpcDone(id));
    return {
      doneCount: ids.length - missingIds.length,
      totalCount: ids.length,
      missingIds,
      allDone: ids.length === 0 || missingIds.length === 0
    };
  }

  function getWorldPrereqStatus(worldId) {
    const req = WORLD_CLEAR_REQUIREMENTS[String(worldId || '').trim()];
    if (!req) {
      return {
        clues: { collected: 0, total: 0, missingIds: [], allCollected: true },
        cluesReady: true,
        doneNpcsCount: 0,
        totalNpcsCount: 0,
        missingNpcIds: [],
        npcsReady: true,
        prereqsReady: true,
        bossClearsCount: 0,
        bossCleared: true,
        worldCleared: true
      };
    }
    const clues = getClueProgress(req.clues);
    const npcs = getNpcCompletionSummary(req.npcs);
    const bossRec = (state.bossClears && req.bossId && state.bossClears[req.bossId]) || {};
    const bossClearsCount = Math.max(0, Math.floor(Number(bossRec.count) || 0));
    const bossCleared = bossClearsCount >= 1;
    const crystalChakrasLit = Math.max(0, Math.min(7, Math.floor(Number(state.crystalStory && state.crystalStory.litChakras) || 0)));
    const crystalChakrasReady = String(worldId || '').trim() !== 'rainbow-crystal-world' || crystalChakrasLit >= 7;
    const dragonCandyReady = String(worldId || '').trim() !== 'dragon-masters-world' || hasTalkedCandyChocoNpc() || bossCleared;
    const prereqsReady = req.voyageLevel
      ? isWorldUnlocked(worldId) && (bossCleared || (clues.allCollected && npcs.allDone))
      : Boolean(clues.allCollected && npcs.allDone && crystalChakrasReady && dragonCandyReady);
    const marsStoryReady = String(worldId || '').trim() !== 'mars-world' || Boolean(state.marsStory && state.marsStory.crystalPortalOpened);
    const vanGoghMuseReady = true;
    return {
      clues,
      cluesReady: clues.allCollected,
      doneNpcsCount: npcs.doneCount,
      totalNpcsCount: npcs.totalCount,
      missingNpcIds: npcs.missingIds,
      npcsReady: npcs.allDone,
      crystalChakrasLit,
      crystalChakrasReady,
      dragonCandyReady,
      prereqsReady,
      marsStoryReady,
      vanGoghMuseReady,
      bossClearsCount,
      bossCleared,
      worldCleared: Boolean(prereqsReady && bossCleared && marsStoryReady && vanGoghMuseReady)
    };
  }

  function isWorldCleared(worldId) {
    return getWorldPrereqStatus(worldId).worldCleared;
  }

  function isHighestWorldValley() {
    if (isWorldCleared('ghibli-valley')) return false;
    const visited = (state.visitedWorlds && typeof state.visitedWorlds === 'object') ? state.visitedWorlds : {};
    for (const wId of POST_VALLEY_WORLDS) {
      if (visited[wId]) return false;
    }
    const bossClears = (state.bossClears && typeof state.bossClears === 'object') ? state.bossClears : {};
    for (const [bossId, worldId] of Object.entries(BOSS_TO_WORLD_ID)) {
      if (worldId !== 'ghibli-valley' && bossClears[bossId] && Number(bossClears[bossId].count) >= 1) {
        return false;
      }
    }
    return true;
  }

  function getVoyageLevel(worldId) {
    return WORLD_CLEAR_REQUIREMENTS[worldId]?.voyageLevel || 0;
  }

  function isWorldUnlocked(worldId, activeMapId) {
    const wid = String(worldId || '').trim();
    if (!wid || wid === 'ghibli-valley') return true;
    const station = VOYAGE_WORLDS.indexOf(wid);
    if (station >= 0) {
      if (!state.cyberStory?.auroraEndingSeen) return false;
      // Travel is unlocked by the first win, independently of each portal's timer.
      return VOYAGE_WORLDS.slice(0, station).every((id) =>
        state.bossClears?.[WORLD_CLEAR_REQUIREMENTS[id].bossId]?.count >= 1);
    }
    if (activeMapId && String(activeMapId) === wid) return true;

    if (wid === 'taohuagu') return isWorldCleared('ghibli-valley');
    if (wid === 'dragon-masters-world') return isWorldCleared('taohuagu');
    if (wid === 'van-gogh-world') return isWorldCleared('dragon-masters-world');
    if (wid === 'candy-clay-world' || wid === 'chocolate-world') {
      return isCandyChocoButtonUnlocked();
    }
    if (wid === 'qingming-shanghe-tu') return isWorldCleared('van-gogh-world');
    if (wid === 'oriental-cyberpunk-world') {
      return isWorldCleared('qingming-shanghe-tu');
    }
    if (wid === 'hongyadong') {
      const cs = state.cyberStory || {};
      return isWorldCleared('qingming-shanghe-tu') && Boolean(cs.hongyadongUnlocked || isNpcDone('npc_cyb_xuanweizi'));
    }
    if (wid === 'egypt-giza-world') return isWorldCleared('oriental-cyberpunk-world');
    if (wid === 'mars-world') return isWorldCleared('egypt-giza-world');
    if (wid === 'rainbow-crystal-world') return isWorldCleared('mars-world');
    if (wid === 'celestial-palace') return isWorldCleared('rainbow-crystal-world');
    if (wid === 'oriental-cyberpunk-finale') return isWorldCleared('celestial-palace');
    return false;
  }

  function getItemCompartment(itemId, itemDef) {
    const id = String(itemId || '');
    const cat = itemDef && itemDef.category;
    if (cat === 'herb' || id.startsWith('herb_')) return 'herb';
    if (id.startsWith('essence_')) return 'essence';
    if (id.startsWith('crystal_') || id.endsWith('_core') || id === 'rift_core' || id === 'beast_crystal') return 'crystal';
    return 'relic';
  }

  function getGroupedInventory() {
    const items = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS) || {};
    const groups = { herb: [], essence: [], crystal: [], relic: [] };
    for (const [id, qty] of Object.entries(state.inventory || {})) {
      const def = items[id] || null;
      const bucket = getItemCompartment(id, def);
      groups[bucket].push([id, qty]);
    }
    return groups;
  }

  function getItemSortBuckets() {
    ensureDailyHabitReset(state, true);
    const items = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS) || {};
    const sortedMap = (state.habitState && state.habitState.sortedItemIds) || {};
    const buckets = { unsorted: [], essence: [], crystal: [], relic: [], herb: [] };
    for (const [id, qty] of Object.entries(state.inventory || {})) {
      if (qty <= 0) continue;
      const expected = getItemCompartment(id, items[id] || null);
      if (expected === 'herb') {
        buckets.herb.push([id, qty]);
      } else if (sortedMap[id] === expected) {
        buckets[expected].push([id, qty]);
      } else {
        buckets.unsorted.push([id, qty]);
      }
    }
    return buckets;
  }

  function grantHabitFirstReward(firstTime) {
    if (!firstTime) return { gold: 0, xp: 0, leveledUp: false };
    state.habitState.habitStreak = (Number(state.habitState.habitStreak) || 0) + 1;
    state.gold = Math.max(0, state.gold + 15);
    state.xp = Math.max(0, state.xp + 10);
    const leveledUp = applyLevelProgression();
    return { gold: 15, xp: 10, leveledUp };
  }

  function getHabitBonusValues(level = state.level) {
    const eqMgr = global.GHIBLI_EQUIP;
    if (eqMgr && typeof eqMgr.computeHabitBonusValues === 'function') {
      return eqMgr.computeHabitBonusValues(level);
    }
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    const baseAtk = 20 + (lv - 1) * 3;
    const baseMp = 60 + (lv - 1) * 10;
    const baseHp = 100 + (lv - 1) * 15;
    return {
      speedPct: 5,
      atk: Math.max(4, Math.round(baseAtk * 0.20)),
      mp: Math.max(15, Math.round(baseMp * 0.25)),
      hp: Math.max(20, Math.round(baseHp * 0.20))
    };
  }

  function placeItemInCompartment(itemId, targetCompartment) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    ensureDailyHabitReset(state, true);
    if (!itemId || (state.inventory[itemId] || 0) <= 0) {
      return { ok: false, reason: isEn ? 'Item not found in backpack' : '背包中没有该物品' };
    }
    const items = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS) || {};
    const def = items[itemId] || null;
    const expected = getItemCompartment(itemId, def);
    if (expected === 'herb') {
      return { ok: false, expected, reason: isEn ? 'Herbs belong in the Herbs tab' : '草药请在「草药」页签查看使用' };
    }
    const compNames = {
      essence: isEn ? 'Five-Element Box' : '五行精魄匣',
      crystal: isEn ? 'Crystal & Core Case' : '晶核锻造匣',
      relic: isEn ? 'Scroll & Relic Binder' : '秘卷战利品夹'
    };
    if (targetCompartment !== expected) {
      return {
        ok: false,
        expected,
        reason: isEn
          ? `This item belongs to "${compNames[expected] || expected}"!`
          : `该物品属于「${compNames[expected] || expected}」，请拖入对应区隔！`
      };
    }
    state.habitState.sortedItemIds = state.habitState.sortedItemIds || {};
    state.habitState.sortedItemIds[itemId] = expected;
    const bucketsAfter = getItemSortBuckets();
    const allSorted = bucketsAfter.unsorted.length === 0;
    let newlyActivated = false;
    let firstTime = false;
    let reward = { gold: 0, xp: 0, leveledUp: false };
    if (allSorted) {
      newlyActivated = !state.habitState.bagOrganized;
      firstTime = !(state.habitState.dailyClaimed && state.habitState.dailyClaimed.backpack);
      state.habitState.bagOrganized = true;
      state.habitState.bagSortedAt = Date.now();
      state.habitState.dailyClaimed = Object.assign({ backpack: false, tools: false, schedule: false, routine: false }, state.habitState.dailyClaimed);
      state.habitState.dailyClaimed.backpack = true;
      accelerateNpcCooldownByHabit('npc_herbalist', true);
      reward = grantHabitFirstReward(firstTime);
    }
    commit(true);
    return {
      ok: true,
      compartment: expected,
      allSorted,
      newlyActivated,
      firstTime,
      reward
    };
  }

  function organizeBackpack() {
    ensureDailyHabitReset(state, true);
    state.habitState = state.habitState || createDefaultHabitState();
    const items = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS) || {};
    const groups = getGroupedInventory();
    const order = ['herb', 'essence', 'crystal', 'relic'];
    const sorted = {};
    const sortedIds = Object.assign({}, state.habitState.sortedItemIds || {});
    for (const key of order) {
      groups[key].sort((a, b) => a[0].localeCompare(b[0]));
      for (const [id, qty] of groups[key]) {
        sorted[id] = qty;
        if (key !== 'herb') sortedIds[id] = getItemCompartment(id, items[id] || null);
      }
    }
    state.inventory = sorted;
    state.habitState.sortedItemIds = sortedIds;
    state.habitState.dailyClaimed = Object.assign({ backpack: false, tools: false, schedule: false, routine: false }, state.habitState.dailyClaimed);
    const firstTime = !state.habitState.dailyClaimed.backpack;
    state.habitState.bagOrganized = true;
    state.habitState.bagSortedAt = Date.now();
    state.habitState.dailyClaimed.backpack = true;
    accelerateNpcCooldownByHabit('npc_herbalist', true);
    const reward = grantHabitFirstReward(firstTime);
    commit(true);
    return { ok: true, firstTime, reward, groups };
  }

  const EXPECTED_TOOL_SLOTS = {
    measure: 'caliper',
    strike: 'mallet',
    nav: 'compass',
    prune: 'shears'
  };

  function returnToolsToRack(slotAssignments) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    ensureDailyHabitReset(state, true);
    state.habitState = state.habitState || createDefaultHabitState();
    state.habitState.dailyClaimed = Object.assign({ backpack: false, tools: false, schedule: false, routine: false }, state.habitState.dailyClaimed);
    if (state.habitState.dailyClaimed.tools) {
      return {
        ok: false,
        alreadyClaimed: true,
        reason: isEn
          ? "Today's tool rack bonus is already active (once per day, resets tomorrow)."
          : '今日「工具归位」加成已激活（每天清零，每日限一次）。'
      };
    }
    const input = slotAssignments && typeof slotAssignments === 'object' ? slotAssignments : {};
    for (const [slot, expectedTool] of Object.entries(EXPECTED_TOOL_SLOTS)) {
      if (input[slot] !== expectedTool) {
        return {
          ok: false,
          reason: isEn
            ? 'Match each tool to its matching silhouette slot on the workbench rack!'
            : '请把每样工具放回对应的木架轮廓槽位（测量→卡尺，敲击→木槌，定向→罗盘，修剪→花剪）！'
        };
      }
    }
    const firstTime = !state.habitState.dailyClaimed.tools;
    state.habitState.toolsTidy = true;
    state.habitState.dailyClaimed.tools = true;
    state.habitState.toolsReturnedCount = (Number(state.habitState.toolsReturnedCount) || 0) + 1;
    state.habitState.toolsSlots = Object.assign({}, EXPECTED_TOOL_SLOTS);
    accelerateNpcCooldownByHabit('npc_engineer', true);
    const reward = grantHabitFirstReward(firstTime);
    commit(true);
    return { ok: true, firstTime, reward, count: state.habitState.toolsReturnedCount };
  }

  function scatterToolsForPractice() {
    ensureDailyHabitReset(state, true);
    state.habitState = state.habitState || createDefaultHabitState();
    state.habitState.toolsSlots = { measure: null, strike: null, nav: null, prune: null };
    commit(true);
    return state.habitState.toolsSlots;
  }

  function saveDailySchedule(blocks) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    ensureDailyHabitReset(state, true);
    state.habitState = state.habitState || createDefaultHabitState();
    state.habitState.dailyClaimed = Object.assign({ backpack: false, tools: false, schedule: false, routine: false }, state.habitState.dailyClaimed);
    if (state.habitState.dailyClaimed.schedule) {
      return {
        ok: false,
        alreadyClaimed: true,
        reason: isEn
          ? "Today's 24h schedule bonus is already claimed (once per day, resets tomorrow)."
          : '今日 24 小时时间表加成已领取（每天清零，每日限一次）。'
      };
    }
    const b = blocks && typeof blocks === 'object' ? blocks : {};
    const parseManualHalfHour = (rawVal) => {
      if (rawVal === null || rawVal === undefined || rawVal === '') return null;
      const n = Number(rawVal);
      if (!Number.isFinite(n) || n < 0) return null;
      return Math.round(n * 2) / 2;
    };
    const sleep = parseManualHalfHour(b.sleep);
    const study = parseManualHalfHour(b.study);
    const outdoor = parseManualHalfHour(b.outdoor);
    const creative = parseManualHalfHour(b.creative);
    if (sleep === null || study === null || outdoor === null || creative === null) {
      return {
        ok: false,
        reason: isEn
          ? 'Please enter all 4 time blocks manually before saving!'
          : '请先手动输入全部 4 项实际小时数后再激活！'
      };
    }
    const total = Math.round((sleep + study + outdoor + creative) * 10) / 10;
    if (Math.abs(total - 24) > 0.05) {
      return {
        ok: false,
        reason: isEn
          ? `Total must equal 24h (currently ${total}h).`
          : `全天四项总计需要恰好等于 24 小时（当前为 ${total} 小时）。`
      };
    }
    if (sleep < 8) {
      return {
        ok: false,
        reason: isEn
          ? 'Teens age 11–14 need at least 8h of sleep for memory and growth!'
          : '11–14 岁正值长身体与脑力发育期，每日睡眠至少留足 8 小时哦！'
      };
    }
    if (outdoor < 1.5 || study < 2 || creative < 2) {
      return {
        ok: false,
        reason: isEn
          ? 'Keep healthy balance: >= 2h study, >= 1.5h outdoor/tidy, >= 2h creative rest.'
          : '注意劳逸均衡：学习至少 2h、户外整理至少 1.5h、手作留白至少 2h。'
      };
    }
    const firstTime = !state.habitState.dailyClaimed.schedule;
    state.habitState.scheduleActive = true;
    state.habitState.dailyClaimed.schedule = true;
    state.habitState.scheduleBlocks = { sleep, study, outdoor, creative };
    accelerateNpcCooldownByHabit('npc_scholar', true);
    const reward = grantHabitFirstReward(firstTime);
    commit(true);
    return { ok: true, firstTime, reward, scheduleBlocks: state.habitState.scheduleBlocks };
  }

  function calcSleepCycleInfo(wakeTime = '06:30', sleepTime = '21:30') {
    const parseMins = (s, fallback) => {
      const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || ''));
      if (!m) return fallback;
      const h = Math.max(0, Math.min(23, Number(m[1])));
      const min = Math.max(0, Math.min(59, Number(m[2])));
      return h * 60 + min;
    };
    const w = parseMins(wakeTime, 390);
    const s = parseMins(sleepTime, 1290);
    let diffMins = w - s;
    if (diffMins <= 0) diffMins += 24 * 60;
    const durationHours = Math.round((diffMins / 60) * 100) / 100;
    const cycles = Math.round((diffMins / 90) * 10) / 10;
    return { durationHours, cycles };
  }

  function recordRestRoutine(cfg = {}) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    ensureDailyHabitReset(state, true);
    state.habitState = state.habitState || createDefaultHabitState();
    state.habitState.dailyClaimed = Object.assign({ backpack: false, tools: false, schedule: false, routine: false }, state.habitState.dailyClaimed);
    if (state.habitState.dailyClaimed.routine) {
      return {
        ok: false,
        alreadyClaimed: true,
        reason: isEn
          ? "Today's steady rhythm bonus is already claimed (once per day, resets tomorrow)."
          : '今日「规律作息」加成已领取（每天清零，每日限一次）。'
      };
    }
    const cur = state.habitState.routineConfig || createDefaultHabitState().routineConfig;
    const wakeTime = String(cfg.wakeTime !== undefined ? cfg.wakeTime : (cur.wakeTime || '')).trim();
    const sleepTime = String(cfg.sleepTime !== undefined ? cfg.sleepTime : (cur.sleepTime || '')).trim();
    const moodKey = String(cfg.moodKey || cur.moodKey || 'morning');
    const timeRe = /^([01]?\d|2[0-3]):[0-5]\d$/;
    if (!timeRe.test(wakeTime) || !timeRe.test(sleepTime)) {
      return {
        ok: false,
        reason: isEn
          ? 'Please select both bedtime and wake-up time first!'
          : '请先手动选择每晚熄灯与清晨起床时间后再确认！'
      };
    }
    const info = calcSleepCycleInfo(wakeTime, sleepTime);
    if (info.durationHours < 7.5 || info.durationHours > 11) {
      return {
        ok: false,
        reason: isEn
          ? `Sleep window (${info.durationHours}h) is outside the 7.5h–11h steady rhythm! Try ~21:30 lights-out to 06:30 wake-up (6 cycles = 9h).`
          : `当前睡眠时长（${info.durationHours} 小时）不在 7.5–11 小时健康作息区间！试试 21:30 熄灯、06:30 起床（6 个 90 分钟周期 = 9 小时）。`
      };
    }
    const firstTime = !state.habitState.dailyClaimed.routine;
    state.habitState.routineAligned = true;
    state.habitState.dailyClaimed.routine = true;
    state.habitState.routineConfig = { wakeTime, sleepTime, moodKey };
    accelerateNpcCooldownByHabit('npc_guide', true);
    const reward = grantHabitFirstReward(firstTime);
    commit(true);
    return {
      ok: true,
      firstTime,
      reward,
      durationHours: info.durationHours,
      cycles: info.cycles,
      routineConfig: state.habitState.routineConfig
    };
  }

  function getCyberStory() {
    const def = createDefaultCyberStory();
    const cur = state.cyberStory || {};
    const out = {};
    for (const k of Object.keys(def)) {
      out[k] = typeof def[k] === 'number'
        ? Math.max(0, Math.floor(Number(cur[k]) || 0))
        : Boolean(cur[k]);
    }
    return out;
  }

  function updateCyberStory(patch = {}) {
    const def = createDefaultCyberStory();
    state.cyberStory = Object.assign(def, state.cyberStory || {});
    let changed = false;
    for (const [k, v] of Object.entries(patch || {})) {
      if (k in state.cyberStory) {
        const nextVal = typeof def[k] === 'number'
          ? Math.max(0, Math.floor(Number(v) || 0))
          : Boolean(v);
        if (state.cyberStory[k] !== nextVal) {
          state.cyberStory[k] = nextVal;
          changed = true;
        }
      }
    }
    if (changed) commit(true);
    return getCyberStory();
  }

  function getMarsStory() {
    const def = createDefaultMarsStory();
    const cur = state.marsStory || {};
    const out = {};
    for (const k of Object.keys(def)) {
      out[k] = Boolean(cur[k]);
    }
    return out;
  }

  function updateMarsStory(patch = {}) {
    const def = createDefaultMarsStory();
    state.marsStory = Object.assign(def, state.marsStory || {});
    let changed = false;
    for (const [k, v] of Object.entries(patch || {})) {
      if (k in state.marsStory) {
        const nextVal = Boolean(v);
        if (state.marsStory[k] !== nextVal) {
          state.marsStory[k] = nextVal;
          changed = true;
        }
      }
    }
    if (changed) commit(true);
    return getMarsStory();
  }

  function getCelestialStory() {
    const def = createDefaultCelestialStory();
    const cur = state.celestialStory || {};
    const out = {};
    for (const k of Object.keys(def)) {
      out[k] = Boolean(cur[k]);
    }
    return out;
  }

  function updateCelestialStory(patch = {}) {
    const def = createDefaultCelestialStory();
    state.celestialStory = Object.assign(def, state.celestialStory || {});
    let changed = false;
    for (const [k, v] of Object.entries(patch || {})) {
      if (k in state.celestialStory) {
        const nextVal = Boolean(v);
        if (state.celestialStory[k] !== nextVal) {
          state.celestialStory[k] = nextVal;
          changed = true;
        }
      }
    }
    if (changed) commit(true);
    return getCelestialStory();
  }

  function isImmortalHerbUnlocked() {
    return Boolean(state.celestialStory && state.celestialStory.immortalHerbUnlocked);
  }

  function getVanGoghStory() {
    const def = createDefaultVanGoghStory();
    const cur = state.vanGoghStory || {};
    const out = {};
    for (const k of Object.keys(def)) {
      out[k] = Boolean(cur[k]);
    }
    return out;
  }

  function updateVanGoghStory(patch = {}) {
    const def = createDefaultVanGoghStory();
    state.vanGoghStory = Object.assign(def, state.vanGoghStory || {});
    let changed = false;
    for (const [k, v] of Object.entries(patch || {})) {
      if (k in state.vanGoghStory) {
        const nextVal = Boolean(v);
        if (state.vanGoghStory[k] !== nextVal) {
          state.vanGoghStory[k] = nextVal;
          changed = true;
        }
      }
    }
    if (changed) commit(true);
    return getVanGoghStory();
  }

  function getDragonStory() {
    const def = createDefaultDragonStory();
    const cur = state.dragonStory || {};
    const out = {};
    for (const k of Object.keys(def)) {
      out[k] = Boolean(cur[k]);
    }
    return out;
  }

  function updateDragonStory(patch = {}) {
    const def = createDefaultDragonStory();
    state.dragonStory = Object.assign(def, state.dragonStory || {});
    let changed = false;
    for (const [k, v] of Object.entries(patch || {})) {
      if (k in state.dragonStory) {
        const nextVal = Boolean(v);
        if (state.dragonStory[k] !== nextVal) {
          state.dragonStory[k] = nextVal;
          changed = true;
        }
      }
    }
    if (changed) commit(true);
    return getDragonStory();
  }

  function hasTalkedCandyChocoNpc() {
    const by = state.backyard || {};
    return Boolean(by.npcTalked || by.rulesLearned || by.starterPlotsClaimed);
  }

  function markCandyChocoNpcTalked() {
    ensureSocialContainers();
    const firstTime = !state.backyard.npcTalked;
    if (firstTime) {
      state.backyard.npcTalked = true;
      commit(true);
    }
    return { ok: true, firstTime };
  }

  function isCandyChocoButtonUnlocked() {
    return Boolean(
      hasTalkedCandyChocoNpc() ||
      (state.dragonStory && state.dragonStory.candyPortalOpened) ||
      (state.vanGoghStory && state.vanGoghStory.candyPortalOpened) ||
      (state.bossClears && state.bossClears.boss_dragon_master && state.bossClears.boss_dragon_master.count >= 1) ||
      (state.bossClears && state.bossClears.boss_vangogh_spirit && state.bossClears.boss_vangogh_spirit.count >= 1)
    );
  }

  function isLv30CongratsPending() {
    ensureSocialContainers();
    return Boolean((state.level || 1) >= 30 && state.backyard.lv30CongratsPending && !state.backyard.lv30CongratsShown);
  }

  function markLv30CongratsShown() {
    ensureSocialContainers();
    let changed = false;
    if (state.backyard.lv30CongratsPending) {
      state.backyard.lv30CongratsPending = false;
      changed = true;
    }
    if (!state.backyard.lv30CongratsShown) {
      state.backyard.lv30CongratsShown = true;
      changed = true;
    }
    if (changed) commit(true);
    return { ok: true };
  }

  function getCrystalStory() {
    const def = createDefaultCrystalStory();
    const cur = state.crystalStory || {};
    const litChakras = Math.max(0, Math.min(7, Math.floor(Number(cur.litChakras) || 0)));
    const rawIdx = cur.activeChakraIdx !== undefined ? Math.floor(Number(cur.activeChakraIdx)) : (litChakras > 0 ? litChakras - 1 : -1);
    const activeChakraIdx = litChakras <= 0
      ? -1
      : (Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx < litChakras ? rawIdx : litChakras - 1);
    const todayDate = getLocalDateKey();
    const dateRaw = typeof cur.lastLitDate === 'string' ? cur.lastLitDate.trim().slice(0, 10) : '';
    const lastLitDate = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : '';
    const litToday = Boolean(litChakras > 0 && lastLitDate === todayDate);
    const allChakrasLit = litChakras >= 7;
    return {
      pillarMet: Boolean(cur.pillarMet || def.pillarMet || litChakras > 0),
      litChakras,
      lastLitDate,
      activeChakraIdx,
      bossGuided: Boolean(cur.bossGuided && allChakrasLit),
      todayDate,
      litToday,
      canLightToday: !allChakrasLit && !litToday,
      allChakrasLit
    };
  }

  function updateCrystalStory(patch = {}) {
    const def = createDefaultCrystalStory();
    state.crystalStory = Object.assign(def, state.crystalStory || {});
    const p = patch || {};
    if ('pillarMet' in p) state.crystalStory.pillarMet = Boolean(p.pillarMet);
    if ('litChakras' in p) state.crystalStory.litChakras = Math.max(0, Math.min(7, Math.floor(Number(p.litChakras) || 0)));
    if ('lastLitDate' in p) {
      const s = typeof p.lastLitDate === 'string' ? p.lastLitDate.trim().slice(0, 10) : '';
      state.crystalStory.lastLitDate = /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
    }
    if ('activeChakraIdx' in p) {
      const idx = Math.floor(Number(p.activeChakraIdx));
      const lit = state.crystalStory.litChakras;
      state.crystalStory.activeChakraIdx = lit <= 0 ? -1 : (Number.isFinite(idx) && idx >= 0 && idx < lit ? idx : lit - 1);
    } else if (state.crystalStory.litChakras <= 0) {
      state.crystalStory.activeChakraIdx = -1;
    } else if (state.crystalStory.activeChakraIdx >= state.crystalStory.litChakras) {
      state.crystalStory.activeChakraIdx = state.crystalStory.litChakras - 1;
    }
    if ('bossGuided' in p) state.crystalStory.bossGuided = Boolean(p.bossGuided && state.crystalStory.litChakras >= 7);
    commit(true);
    return getCrystalStory();
  }

  function lightNextCrystalChakra(opts = {}) {
    const force = Boolean(opts && opts.force);
    const cur = getCrystalStory();
    if (cur.litChakras >= 7) {
      return { ok: false, reason: 'already_complete', chakraIndex: 6, litChakras: 7, allLit: true, story: cur };
    }
    if (!force && cur.litToday) {
      return {
        ok: false,
        reason: 'already_lit_today',
        chakraIndex: Math.max(0, cur.litChakras - 1),
        litChakras: cur.litChakras,
        allLit: false,
        story: cur
      };
    }
    const nextLit = Math.min(7, cur.litChakras + 1);
    const chakraIndex = nextLit - 1;
    const isSeventh = nextLit >= 7;
    const goldGain = isSeventh ? 60 : 25;
    const xpGain = isSeventh ? 90 : 35;
    state.crystalStory = {
      pillarMet: true,
      litChakras: nextLit,
      lastLitDate: cur.todayDate,
      activeChakraIdx: chakraIndex,
      bossGuided: Boolean(cur.bossGuided && isSeventh)
    };
    const lvRes = addGoldXp(goldGain, xpGain);
    return {
      ok: true,
      reason: 'lit',
      chakraIndex,
      litChakras: nextLit,
      allLit: isSeventh,
      reward: { gold: goldGain, xp: xpGain, leveledUp: lvRes.leveledUp, level: lvRes.level },
      story: getCrystalStory()
    };
  }

  function unlockBoxBreathing() {
    ensureDailyHabitReset(state, true);
    state.habitState = state.habitState || createDefaultHabitState();
    if (state.habitState.breathingUnlocked) return true;
    state.habitState.breathingUnlocked = true;
    commit(true);
    return true;
  }

  function recordBoxBreathing(durationSec = 120) {
    ensureDailyHabitReset(state, true);
    state.habitState = state.habitState || createDefaultHabitState();
    state.habitState.breathingUnlocked = true;
    state.habitState.dailyClaimed = Object.assign(
      { backpack: false, tools: false, schedule: false, routine: false, breathing: false },
      state.habitState.dailyClaimed
    );
    const secs = Math.max(0, Number(durationSec) || 0);
    state.habitState.breathingMinutesToday = Math.round(((Number(state.habitState.breathingMinutesToday) || 0) + secs / 60) * 10) / 10;
    let newlyActivated = false;
    let firstTime = false;
    let reward = { gold: 0, xp: 0, leveledUp: false };
    if (secs >= 120) {
      newlyActivated = !state.habitState.breathingActive;
      firstTime = !state.habitState.dailyClaimed.breathing;
      state.habitState.breathingActive = true;
      state.habitState.dailyClaimed.breathing = true;
      reward = grantHabitFirstReward(firstTime);
    }
    commit(true);
    return {
      ok: true,
      breathingActive: Boolean(state.habitState.breathingActive),
      newlyActivated,
      firstTime,
      reward,
      minutesToday: state.habitState.breathingMinutesToday
    };
  }

  function getHabitSummary() {
    ensureDailyHabitReset(state, true);
    const h = state.habitState || createDefaultHabitState();
    const baseDone = [h.bagOrganized, h.toolsTidy, h.scheduleActive, h.routineAligned].filter(Boolean).length;
    const breathingUnlocked = Boolean(h.breathingUnlocked);
    const activeCount = baseDone + (breathingUnlocked && h.breathingActive ? 1 : 0);
    const totalCount = breathingUnlocked ? 5 : 4;
    const vals = getHabitBonusValues(state.level);
    return {
      habitDate: h.habitDate,
      bagOrganized: Boolean(h.bagOrganized),
      toolsTidy: Boolean(h.toolsTidy),
      scheduleActive: Boolean(h.scheduleActive),
      routineAligned: Boolean(h.routineAligned),
      breathingUnlocked,
      breathingActive: Boolean(h.breathingActive),
      breathingMinutesToday: Number(h.breathingMinutesToday) || 0,
      dailyClaimed: Object.assign({ backpack: false, tools: false, schedule: false, routine: false, breathing: false }, h.dailyClaimed || {}),
      activeCount,
      totalCount,
      habitStreak: Number(h.habitStreak) || 0,
      potentialBuffs: {
        speedPct: vals.speedPct,
        atk: vals.atk,
        mp: vals.mp,
        hp: vals.hp,
        breathingMpPct: 30,
        mentalControlPct: 50
      },
      buffs: {
        speedPct: h.bagOrganized ? vals.speedPct : 0,
        atk: h.toolsTidy ? vals.atk : 0,
        mp: h.scheduleActive ? vals.mp : 0,
        hp: h.routineAligned ? vals.hp : 0,
        breathingMpPct: h.breathingActive ? 30 : 0,
        mentalControlPct: h.breathingActive ? 50 : 0
      }
    };
  }

  function markBeastDefeated(instanceId) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return;
    if (!instanceId) return;
    state.defeatedBeasts[instanceId] = Date.now();
    state.battleStats.wins = (state.battleStats.wins || 0) + 1;
    recordReflectionProgress(null, 'battle', 1);
    commit(true);
  }

  function getWorldKillCount(worldId) {
    if (!worldId || !state.battleStats || !state.battleStats.worldKills) return 0;
    return Math.max(0, Number(state.battleStats.worldKills[String(worldId)]) || 0);
  }

  function recordWildKillsAndRollCore(worldId, defeatedCount = 1) {
    const DATA = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const milestone = Math.max(1, Number((DATA && DATA.WILD_CORE_MILESTONE) || 8));
    const chance = Number.isFinite(DATA && DATA.WILD_CORE_DROP_CHANCE) ? DATA.WILD_CORE_DROP_CHANCE : 0.70;
    const pityMisses = Math.max(1, Math.floor(Number((DATA && DATA.WILD_CORE_PITY_MISSES) || 1)));
    const wid = String(worldId || 'ghibli-valley');
    const coreId = (DATA && DATA.WORLD_CORE_DROPS && DATA.WORLD_CORE_DROPS[wid]) || null;

    state.battleStats = Object.assign({ wins: 0, totalHerbs: 0, worldKills: {}, worldCoreMisses: {} }, state.battleStats || {});
    state.battleStats.worldKills = Object.assign({}, state.battleStats.worldKills || {});
    state.battleStats.worldCoreMisses = Object.assign({}, state.battleStats.worldCoreMisses || {});
    const addN = Math.max(1, Math.floor(Number(defeatedCount) || 1));
    const prevKills = Math.max(0, Number(state.battleStats.worldKills[wid]) || 0);
    const nextKills = prevKills + addN;
    state.battleStats.worldKills[wid] = nextKills;

    const rolls = Math.max(0, Math.floor(nextKills / milestone) - Math.floor(prevKills / milestone));
    let misses = Math.max(0, Math.floor(Number(state.battleStats.worldCoreMisses[wid]) || 0));
    let droppedQty = 0;
    let pityTriggered = false;
    if (coreId && rolls > 0) {
      for (let i = 0; i < rolls; i++) {
        const isPity = misses >= pityMisses;
        if (isPity || Math.random() < chance) {
          droppedQty += 1;
          if (isPity) pityTriggered = true;
          misses = 0;
          state.inventory[coreId] = (state.inventory[coreId] || 0) + 1;
          markItemUnsortedIfNonHerb(coreId);
        } else {
          misses += 1;
        }
      }
      if (misses > 0) state.battleStats.worldCoreMisses[wid] = misses;
      else delete state.battleStats.worldCoreMisses[wid];
    }
    commit(true);
    return {
      worldId: wid,
      coreId,
      prevKills,
      totalKills: nextKills,
      progressInMilestone: nextKills % milestone,
      milestone,
      chance,
      pityMisses,
      consecutiveMisses: misses,
      nextGuaranteed: Boolean(coreId && misses >= pityMisses),
      pityTriggered,
      rolls,
      droppedQty
    };
  }

  function isBeastOnCooldown(instanceId, cooldownMs = 60000) {
    const t = state.defeatedBeasts && state.defeatedBeasts[instanceId];
    if (!t) return false;
    return (Date.now() - t) < cooldownMs;
  }

  function markHerbGathered(spotKey, respawnMs = DEFAULT_HERB_RESPAWN_MS) {
    if (!spotKey) return 0;
    const now = Date.now();
    const cdMs = Math.max(1000, Math.floor(Number(respawnMs) || DEFAULT_HERB_RESPAWN_MS));
    const respawnAt = now + cdMs;
    state.herbRespawns = sanitizeHerbRespawns(state.herbRespawns, now);
    state.herbRespawns[String(spotKey)] = respawnAt;
    commit(true);
    return respawnAt;
  }

  function getHerbRespawnAt(spotKey) {
    if (!spotKey || !state.herbRespawns) return 0;
    const ts = Number(state.herbRespawns[String(spotKey)]) || 0;
    return ts > Date.now() ? ts : 0;
  }

  function isHerbOnCooldown(spotKey) {
    return getHerbRespawnAt(spotKey) > Date.now();
  }

  function getHerbRemainingMs(spotKey) {
    const ts = getHerbRespawnAt(spotKey);
    return ts > 0 ? Math.max(0, ts - Date.now()) : 0;
  }

  function recordEmpathyCalm(beastId, instanceId, rewardOpts = {}) {
    if (!beastId) return { ok: false };
    state.empathyCalms = Object.assign({}, state.empathyCalms || {});
    const nextCount = (Number(state.empathyCalms[beastId]) || 0) + 1;
    state.empathyCalms[beastId] = nextCount;
    if (instanceId) {
      state.defeatedBeasts = Object.assign({}, state.defeatedBeasts || {});
      state.defeatedBeasts[instanceId] = Date.now();
    }
    const goldEarned = Math.max(0, Math.floor(Number(rewardOpts.gold) || 0));
    const xpEarned = Math.max(0, Math.floor(Number(rewardOpts.xp) || 0));
    state.gold = Math.max(0, state.gold + goldEarned);
    state.xp = Math.max(0, state.xp + xpEarned);
    if (rewardOpts.items && typeof rewardOpts.items === 'object') {
      for (const [iid, qty] of Object.entries(rewardOpts.items)) {
        if (iid && qty > 0) {
          state.inventory[iid] = (state.inventory[iid] || 0) + Math.floor(qty);
          markItemUnsortedIfNonHerb(iid);
        }
      }
    }
    const leveledUp = applyLevelProgression();
    commit(true);
    const totalCalms = Object.values(state.empathyCalms).reduce((a, b) => a + (Number(b) || 0), 0);
    return {
      ok: true,
      count: nextCount,
      totalCalms,
      leveledUp,
      level: state.level,
      goldEarned,
      xpEarned
    };
  }

  function getEmpathySummary() {
    const calms = state.empathyCalms || {};
    const totalCalms = Object.values(calms).reduce((a, b) => a + (Number(b) || 0), 0);
    const uniqueBeasts = Object.keys(calms).filter((k) => (Number(calms[k]) || 0) > 0).length;
    const npcDone = state.completedNpcs || {};
    const hasNpcBlessing = Boolean(npcDone.npc_thg_herbalist || npcDone.npc_thg_fox_envoy || npcDone.npc_thg_bard);
    const herbBonusPct = (totalCalms >= 1 || hasNpcBlessing) ? 20 : 0;
    return {
      totalCalms,
      uniqueBeasts,
      hasNpcBlessing,
      herbBonusPct
    };
  }

  function getClueProgress(requiredIdsOverride) {
    const dataRef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const requiredIds = (Array.isArray(requiredIdsOverride) && requiredIdsOverride.length > 0)
      ? requiredIdsOverride
      : ((dataRef && dataRef.CLUES_BY_ID)
        ? Object.keys(dataRef.CLUES_BY_ID)
        : ['clue_portal', 'clue_herbs', 'clue_beasts', 'clue_windmill']);
    const collectedIds = new Set((Array.isArray(state.clues) ? state.clues : []).map((c) => c && c.id).filter(Boolean));
    const missingIds = requiredIds.filter((id) => !collectedIds.has(id));
    const collected = requiredIds.length - missingIds.length;
    const total = requiredIds.length;
    return {
      collected,
      total,
      missingIds,
      allCollected: total === 0 || missingIds.length === 0
    };
  }

  function getBossClearRecord(instanceId = 'boss_portal_warden', optsOrMaxClears = 3) {
    const opts = (optsOrMaxClears && typeof optsOrMaxClears === 'object')
      ? optsOrMaxClears
      : { maxClears: optsOrMaxClears };
    const maxClears = Math.max(1, Number(opts.maxClears) || 3);
    const portalPermanentClears = Math.max(1, Number(opts.portalPermanentClears) || 3);
    const mappedWorldId = BOSS_TO_WORLD_ID[instanceId];
    const worldReq = mappedWorldId ? WORLD_CLEAR_REQUIREMENTS[mappedWorldId] : null;
    const isVoyage = Boolean(worldReq?.voyageLevel);
    const reqClueIds = (!isVoyage && Array.isArray(opts.requiredClueIds) && opts.requiredClueIds.length > 0)
      ? opts.requiredClueIds
      : (worldReq ? worldReq.clues : undefined);
    const reqNpcIds = (!isVoyage && Array.isArray(opts.requiredNpcIds) && opts.requiredNpcIds.length > 0)
      ? opts.requiredNpcIds
      : (worldReq ? worldReq.npcs : []);
    const requiresClues = !isVoyage && opts.requiresClues !== undefined
      ? Boolean(opts.requiresClues)
      : Boolean(worldReq ? worldReq.clues.length > 0 : (instanceId === 'boss_portal_warden'));
    const requiresNpcs = !isVoyage && opts.requiresNpcs !== undefined
      ? Boolean(opts.requiresNpcs)
      : Boolean(reqNpcIds && reqNpcIds.length > 0);
    const raw = (state.bossClears && state.bossClears[instanceId]) || {};
    const count = Math.max(0, Math.floor(Number(raw.count) || 0));
    const lastClearedAt = Number(raw.lastClearedAt) || 0;
    const portalUnlockedUntil = Number(raw.portalUnlockedUntil) || 0;
    const rawPermanent = Boolean(raw.permanentUnlocked || count >= portalPermanentClears);
    const now = Date.now();
    const rawRemainingMs = rawPermanent ? Infinity : Math.max(0, portalUnlockedUntil - now);
    const clues = getClueProgress(reqClueIds);
    const cluesReady = requiresClues ? clues.allCollected : true;
    const npcs = getNpcCompletionSummary(reqNpcIds);
    const npcsReady = requiresNpcs ? npcs.allDone : true;
    const voyageLocked = isVoyage && !isWorldUnlocked(mappedWorldId);
    const prereqsBaseReady = !voyageLocked && ((isVoyage && count > 0) || (cluesReady && npcsReady));
    const rawPassActive = Boolean(rawPermanent || rawRemainingMs > 0);
    const needMarsElder = Boolean(
      instanceId === 'boss_pyro_overlord' &&
      count >= 1 &&
      !(state.marsStory && state.marsStory.crystalPortalOpened)
    );
    const needDragonCandyExplore = Boolean(
      instanceId === 'boss_dragon_master' &&
      prereqsBaseReady &&
      count < 1 &&
      !hasTalkedCandyChocoNpc()
    );
    const passedVanGoghLegacy = Boolean(
      (state.visitedWorlds && state.visitedWorlds['qingming-shanghe-tu']) ||
      (state.bossClears && state.bossClears.boss_qingming_qilin && state.bossClears.boss_qingming_qilin.count >= 1)
    );
    const needVanGoghMuseDialogue = Boolean(
      instanceId === 'boss_vangogh_spirit' &&
      count >= 1 &&
      !(state.vanGoghStory && state.vanGoghStory.postBossDialogueDone) &&
      !passedVanGoghLegacy
    );
    const crystalChakrasLit = Math.max(0, Math.min(7, Math.floor(Number(state.crystalStory && state.crystalStory.litChakras) || 0)));
    const needCrystalChakras = Boolean(
      instanceId === 'boss_crystal_guardian' &&
      crystalChakrasLit < 7
    );
    const prereqsReady = Boolean(prereqsBaseReady && !needCrystalChakras && !needDragonCandyExplore);
    const storyBlocked = Boolean(needMarsElder);
    const permanentUnlocked = Boolean(prereqsReady && rawPermanent && !storyBlocked);
    const remainingMs = (prereqsReady && !storyBlocked) ? rawRemainingMs : 0;
    const portalOpen = Boolean(prereqsReady && rawPassActive && !storyBlocked);
    const canChallenge = Boolean(prereqsReady && !rawPassActive && count < maxClears);
    let lockReason = null;
    if (voyageLocked) lockReason = 'world_locked';
    else if (!prereqsBaseReady && !cluesReady) lockReason = 'need_clues';
    else if (!prereqsBaseReady && !npcsReady) lockReason = 'need_npcs';
    else if (needCrystalChakras) lockReason = 'need_crystal_chakras';
    else if (needDragonCandyExplore) lockReason = 'need_dragon_candy_explore';
    else if (needMarsElder) lockReason = 'need_mars_elder';
    else if (rawPermanent || count >= maxClears) lockReason = 'max_clears';
    else if (rawRemainingMs > 0) lockReason = 'pass_active';
    return {
      count,
      maxClears,
      portalPermanentClears,
      lastClearedAt,
      portalUnlockedUntil,
      permanentUnlocked,
      remainingMs,
      portalOpen,
      needMarsElder,
      needDragonCandyExplore,
      needVanGoghMuseDialogue,
      needCrystalChakras,
      crystalChakrasLit,
      crystalChakrasTotal: 7,
      clues,
      cluesReady,
      requiresClues,
      npcsReady,
      requiresNpcs,
      doneNpcsCount: npcs.doneCount,
      totalNpcsCount: npcs.totalCount,
      missingNpcIds: npcs.missingIds,
      prereqsReady,
      pendingEscapeCount: Boolean(raw.pendingEscapeCount),
      xpAwarded: Boolean(raw.xpAwarded || count > 0 || raw.pendingEscapeCount || lastClearedAt > 0),
      lockReason,
      canChallenge
    };
  }

  function recordBossClear(instanceId = 'boss_portal_warden', { maxClears = 3, portalPermanentClears = 3, unlockDurationMs = 3 * 24 * 60 * 60 * 1000, deferCountUntilEscape = false } = {}) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return { ok: false, blocked: true };
    const worldReq = WORLD_CLEAR_REQUIREMENTS[BOSS_TO_WORLD_ID[instanceId]];
    if (worldReq?.voyageLevel) {
      const current = getBossClearRecord(instanceId);
      if (!current.canChallenge) return { ...current, ok: false, blocked: true };
      if (!current.count && worldReq.firstClearItem) {
        state.inventory[worldReq.firstClearItem] = 1;
        markItemUnsortedIfNonHerb(worldReq.firstClearItem);
      }
    }
    const now = Date.now();
    state.bossClears = Object.assign({}, state.bossClears || {});
    const prev = state.bossClears[instanceId] || {};
    const prevCount = Math.max(0, Math.floor(Number(prev.count) || 0));
    const alreadyPerm = Boolean(prev.permanentUnlocked || prevCount >= portalPermanentClears);
    const shouldDefer = Boolean(deferCountUntilEscape && !alreadyPerm && prevCount === 0);
    const nextCount = shouldDefer ? prevCount : Math.min(maxClears, prevCount + 1);
    const permanentUnlocked = Boolean(alreadyPerm || nextCount >= portalPermanentClears);
    state.bossClears[instanceId] = {
      count: nextCount,
      lastClearedAt: now,
      portalUnlockedUntil: permanentUnlocked ? now + 365 * 24 * 60 * 60 * 1000 : (now + unlockDurationMs),
      permanentUnlocked,
      pendingEscapeCount: shouldDefer,
      xpAwarded: true
    };
    state.defeatedBeasts = Object.assign({}, state.defeatedBeasts || {});
    state.defeatedBeasts[instanceId] = now;
    if (!shouldDefer) {
      state.battleStats.wins = (state.battleStats.wins || 0) + 1;
    }
    commit(true);
    if (instanceId === 'boss_portal_warden') {
      scheduleInviteUnlockCheck(650);
    }
    return getBossClearRecord(instanceId, { maxClears, portalPermanentClears });
  }

  function confirmBossPortalEscape(instanceId = 'boss_cyber_overlord', { maxClears = 3, portalPermanentClears = 3, passDurationMs = 3 * 24 * 60 * 60 * 1000 } = {}) {
    const now = Date.now();
    state.bossClears = Object.assign({}, state.bossClears || {});
    const prev = state.bossClears[instanceId] || {};
    const prevCount = Math.max(0, Math.floor(Number(prev.count) || 0));
    if (!prev.pendingEscapeCount || Number(prev.portalUnlockedUntil || 0) <= now) {
      return {
        confirmed: false,
        record: getBossClearRecord(instanceId, { maxClears, portalPermanentClears })
      };
    }
    const nextCount = Math.min(maxClears, prevCount + 1);
    const permanentUnlocked = Boolean(prev.permanentUnlocked || nextCount >= portalPermanentClears);
    state.bossClears[instanceId] = {
      count: nextCount,
      lastClearedAt: Number(prev.lastClearedAt) || now,
      portalUnlockedUntil: permanentUnlocked ? now + 365 * 24 * 60 * 60 * 1000 : (now + passDurationMs),
      permanentUnlocked,
      pendingEscapeCount: false,
      xpAwarded: true
    };
    state.battleStats.wins = (state.battleStats.wins || 0) + 1;
    commit(true);
    return {
      confirmed: true,
      record: getBossClearRecord(instanceId, { maxClears, portalPermanentClears })
    };
  }

  function isPortalUnlocked(instanceId = 'boss_portal_warden', opts) {
    return getBossClearRecord(instanceId, opts).portalOpen;
  }

  function canChallengeBoss(instanceId = 'boss_portal_warden', opts) {
    return getBossClearRecord(instanceId, opts).canChallenge;
  }

  function getBossCoreConfig(clanId = 'dragon') {
    const dataRef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const cfgMap = dataRef && dataRef.BOSS_CORES_CONFIG;
    if (cfgMap && cfgMap[clanId]) return cfgMap[clanId];
    return {
      clanId: 'dragon',
      name: '龙族',
      nameEn: 'Dragon Clan',
      coreId: 'rift_core',
      crystalId: 'crystal_dragon',
      setId: 'dragon_rift',
      transmuteGold: 60,
      forgeGold: 120,
      relicIds: ['wp_rift_blade', 'top_chrono_aegis', 'pants_rift_greaves', 'boot_rift_treads', 'fly_rift_wings', 'acc_chrono_halo']
    };
  }

  function transmuteBossCoreToCrystal(clanId = 'dragon') {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const dataRef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const cfg = getBossCoreConfig(clanId);
    if (cfg.transmuteGold === null) {
      return { ok: false, reason: isEn ? 'Crystal Cores are for forging and skills only.' : '晶核只能用于锻造神器或升级战技。' };
    }
    const coreDef = dataRef && dataRef.ITEMS && dataRef.ITEMS[cfg.coreId];
    const coreName = coreDef ? (isEn ? coreDef.nameEn : coreDef.name) : cfg.coreId;
    if ((state.inventory[cfg.coreId] || 0) < 1) {
      return { ok: false, reason: isEn ? `Need 1 ${coreName}` : `需要 1 颗「${coreName}」` };
    }
    const costGold = Number(cfg.transmuteGold) || 60;
    if (state.gold < costGold) {
      return { ok: false, reason: isEn ? `Need ${costGold} Gold` : `需要 ${costGold} 金币` };
    }
    state.gold -= costGold;
    const rem = state.inventory[cfg.coreId] - 1;
    if (rem <= 0) delete state.inventory[cfg.coreId];
    else state.inventory[cfg.coreId] = rem;
    state.inventory[cfg.crystalId] = (state.inventory[cfg.crystalId] || 0) + 1;
    cleanSortedItemIfEmpty(cfg.coreId);
    markItemUnsortedIfNonHerb(cfg.crystalId);
    commit(true);
    return { ok: true, gold: state.gold, crystalId: cfg.crystalId, clanId: cfg.clanId };
  }

  function forgeClanRelicFromCore(clanId = 'dragon', requestedId = null) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const dataRef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const cfg = getBossCoreConfig(clanId);
    const relics = cfg.relicIds || [];
    if (relics.length === 0) {
      return { ok: false, reason: isEn ? 'No relics configured for this clan' : '暂无可锻造的套装神器' };
    }
    const ownedSet = new Set(Array.isArray(state.ownedEquip) ? state.ownedEquip : []);
    const missing = relics.filter((id) => !ownedSet.has(id));
    if ((requestedId && !missing.includes(requestedId)) || (!missing.length && cfg.missingOnly)) {
      return { ok: false, reason: isEn ? 'Select a missing relic from this set.' : '请选择本套装中尚未拥有的神器。' };
    }
    const coreDef = dataRef && dataRef.ITEMS && dataRef.ITEMS[cfg.coreId];
    const coreName = coreDef ? (isEn ? coreDef.nameEn : coreDef.name) : cfg.coreId;
    if ((state.inventory[cfg.coreId] || 0) < 2) {
      return { ok: false, reason: isEn ? `Need 2 ${coreName}` : `需要 2 颗「${coreName}」` };
    }
    const costGold = Number(cfg.forgeGold) || 120;
    if (state.gold < costGold) {
      return { ok: false, reason: isEn ? `Need ${costGold} Gold` : `需要 ${costGold} 金币` };
    }
    state.gold -= costGold;
    const rem = state.inventory[cfg.coreId] - 2;
    if (rem <= 0) delete state.inventory[cfg.coreId];
    else state.inventory[cfg.coreId] = rem;
    cleanSortedItemIfEmpty(cfg.coreId);

    const chosenId = requestedId || missing[0] || relics[Math.floor(Math.random() * relics.length)];
    const result = addEquipOrSpare(chosenId);
    commit(true);
    return { ...result, gold: state.gold, clanId: cfg.clanId };
  }

  function transmuteRiftCoreToCrystal() {
    return transmuteBossCoreToCrystal('dragon');
  }

  function forgeDragonRelicFromCore() {
    return forgeClanRelicFromCore('dragon');
  }

  function equipSet(setId) {
    const eqMgr = global.GHIBLI_EQUIP;
    if (!setId || !eqMgr || typeof eqMgr.getAllItems !== 'function') {
      return { ok: false, equippedCount: 0 };
    }
    const ownedSet = new Set(Array.isArray(state.ownedEquip) ? state.ownedEquip : []);
    const setItems = eqMgr.getAllItems().filter((it) => it && it.setId === setId && ownedSet.has(it.id));
    if (setItems.length === 0) return { ok: false, equippedCount: 0 };
    state.equipped = Object.assign({}, state.equipped || {});
    let count = 0;
    for (const it of setItems) {
      if (it.slot) {
        state.equipped[it.slot] = it.id;
        count += 1;
      }
    }
    commit(true);
    return { ok: true, equippedCount: count };
  }

  function exportSaveJson() {
    if (!IS_OFFLINE_LOCAL) return '';
    return JSON.stringify(getState(), null, 2);
  }

  function importSaveJson(rawText) {
    if (!IS_OFFLINE_LOCAL) {
      return { ok: false, reason: 'Disabled in online mode' };
    }
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    let parsed;
    try {
      parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
    } catch (_) {
      return { ok: false, reason: isEn ? 'Invalid JSON file format' : '无效的 JSON 存档格式' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, reason: isEn ? 'Save data must be a JSON object' : '存档数据必须是 JSON 对象' };
    }
    state = normalizeState(parsed);
    commit(true);
    syncDisplayUrlParams();
    return { ok: true, state: getState() };
  }

  function setReturnState(pos, target, graceMs = 6000) {
    state.returnState = {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      tx: target.x,
      ty: target.y,
      tz: target.z,
      savedAt: Date.now(),
      graceUntil: Date.now() + graceMs
    };
    commit(false);
  }

  function consumeReturnState() {
    const rs = state.returnState;
    if (!rs) return null;
    state.returnState = null;
    commit(false);
    return rs;
  }

  function setAvatarId(avatarId) {
    const valid = new Set(['casual-girl', 'casual-boy', 'pastoral-adventurer', 'adventure-boy', 'none']);
    const loaderValid = Boolean(avatarId && global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader && typeof global.GHIBLI_RPG.AvatarLoader.isValidAvatar === 'function' && global.GHIBLI_RPG.AvatarLoader.isValidAvatar(avatarId));
    const looksLikeGlbId = typeof avatarId === 'string' && avatarId !== 'glb_dragon' && avatarId !== 'glb_limuny' && !RETIRED_AVATAR_IDS.has(avatarId) && /^glb_[a-zA-Z0-9_-]+$/.test(avatarId);
    state.avatarId = (valid.has(avatarId) || loaderValid || looksLikeGlbId) ? avatarId : getDefaultAvatarId();
    state.avatarExplicitlyChosen = true;
    commit(true);
    return state.avatarId;
  }

  function addEquipOrSpare(itemId) {
    const isSpare = state.ownedEquip.includes(itemId);
    if (isSpare) {
      state.spareEquipCounts[itemId] = Math.min(99, (state.spareEquipCounts[itemId] || 0) + 1);
    } else {
      state.ownedEquip.push(itemId);
    }
    return { ok: true, itemId, isSpare, spareCount: state.spareEquipCounts[itemId] || 0 };
  }

  function grantEquipOrSpare(itemId) {
    if (!itemId || (!IS_OFFLINE_LOCAL && isDirectConsoleCall())) return { ok: false };
    const result = addEquipOrSpare(itemId);
    commit(true);
    return result;
  }

  function grantEquip(itemId) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return false;
    if (!itemId) return false;
    if (!Array.isArray(state.ownedEquip)) state.ownedEquip = [];
    if (!state.ownedEquip.includes(itemId)) {
      state.ownedEquip.push(itemId);
      commit(true);
      return true;
    }
    return false;
  }

  function equipItem(slot, itemId) {
    if (!slot || !itemId) return false;
    if (!Array.isArray(state.ownedEquip)) state.ownedEquip = [];
    const gear = global.GHIBLI_EQUIP?.getItem?.(itemId);
    if (gear?.setId === 'crystal_energy' && (gear.slot !== slot || !state.ownedEquip.includes(itemId))) return false;
    if (!state.ownedEquip.includes(itemId)) state.ownedEquip.push(itemId);
    state.equipped = Object.assign({}, state.equipped || {});
    state.equipped[slot] = itemId;
    commit(true);
    if (slot !== 'flyer') {
      claimOnboarding('first_equip_item', { xp: 100, gold: 50, meta: { slot, itemId } });
    }
    return true;
  }

  function unequipSlot(slot) {
    if (!slot || !state.equipped) return;
    state.equipped[slot] = null;
    commit(true);
  }

  function buyEquip(itemId, price = 0) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (global.GHIBLI_EQUIP?.getItem?.(itemId)?.setId === 'crystal_energy') {
      return { ok: false, reason: isEn ? 'Win or forge this relic.' : '请挑战远航首领或锻造此神器。' };
    }
    if (!Array.isArray(state.ownedEquip)) state.ownedEquip = [];
    if (state.ownedEquip.includes(itemId)) {
      return { ok: false, reason: isEn ? 'Already owned' : '已经拥有该装备' };
    }
    const cost = Math.max(0, Number(price) || 0);
    if (state.gold < cost) {
      return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    }
    state.gold -= cost;
    state.ownedEquip.push(itemId);
    commit(true);
    return { ok: true, gold: state.gold };
  }

  function removeItem(itemId, qty = 1) {
    const q = Math.floor(qty);
    if (!itemId || q <= 0) return false;
    const have = state.inventory[itemId] || 0;
    if (have < q) return false;
    const next = have - q;
    if (next <= 0) delete state.inventory[itemId];
    else state.inventory[itemId] = next;
    cleanSortedItemIfEmpty(itemId);
    commit(true);
    return true;
  }

  function buyItem(itemId, priceOverride, qty = 1, opts = {}) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const items = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS;
    const def = items && items[itemId];
    if (!def) return { ok: false, reason: isEn ? 'Unknown item' : '未知物品' };
    if (def.buyable === false) return { ok: false, reason: isEn ? 'Not sold here' : '此物品不出售' };
    if (def.worldId && def.worldId !== 'ghibli-valley' && !isWorldUnlocked(def.worldId, opts && opts.activeMapId)) {
      return {
        ok: false,
        reason: isEn ? 'Unlocks upon discovering a new world' : '新世界解锁后才可购买该物品'
      };
    }
    const minLv = Number(def.minBuyLevel) || 0;
    if (minLv > 0 && state.level < minLv) {
      return {
        ok: false,
        reason: isEn ? `Requires Lv.${minLv} to buy` : `需要达到 Lv.${minLv} 才能购买`
      };
    }
    const q = Math.max(1, Math.floor(qty));
    const unitPrice = Math.max(1, Number(priceOverride !== undefined ? priceOverride : (def.buyPrice || 20)));
    const total = unitPrice * q;
    if (state.gold < total) {
      return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    }
    state.gold -= total;
    state.inventory[itemId] = (state.inventory[itemId] || 0) + q;
    markItemUnsortedIfNonHerb(itemId);
    commit(true);
    return { ok: true, gold: state.gold, qty: q, totalCost: total, item: def };
  }

  function getSellPrice(itemId) {
    const items = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS;
    const def = items && items[itemId];
    if (!def || def.sellable === false) return 0;
    return Math.max(1, Math.floor((Number(def.buyPrice) || 20) / 2));
  }

  function sellItem(itemId, qty = 1) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const have = state.inventory[itemId] || 0;
    const q = Math.max(1, Math.floor(qty));
    if (have < q) return { ok: false, reason: isEn ? 'Not enough items' : '背包物品数量不足' };
    const unitPrice = getSellPrice(itemId);
    if (unitPrice <= 0) {
      return { ok: false, reason: isEn ? 'Quest items cannot be sold' : '任务关键物品不可出售' };
    }
    const gained = unitPrice * q;
    const rem = have - q;
    if (rem <= 0) delete state.inventory[itemId];
    else state.inventory[itemId] = rem;
    cleanSortedItemIfEmpty(itemId);
    state.gold += gained;
    commit(true);
    return { ok: true, gold: state.gold, gained, qty: q, unitPrice };
  }

  function sellEquip(itemId, opts = {}) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const eqMgr = global.GHIBLI_EQUIP;
    const item = eqMgr && eqMgr.getItem ? eqMgr.getItem(itemId) : null;
    if (opts && opts.fromSpare) {
      const curSpare = Math.max(0, Math.floor(Number(state.spareEquipCounts && state.spareEquipCounts[itemId]) || 0));
      if (!item || curSpare < 1) {
        return { ok: false, reason: isEn ? 'No spare relic to sell' : '没有可出售的多余神器' };
      }
      const baseValue = computeEquipMarketValue(itemId, { level: 0, bonusPct: 0 }).baseValue;
      if (!baseValue || baseValue <= 0) {
        return { ok: false, reason: isEn ? 'This relic cannot be sold' : '该专属神器不可出售' };
      }
      const gained = Math.max(1, Math.floor(baseValue / 2));
      if (curSpare <= 1) delete state.spareEquipCounts[itemId];
      else state.spareEquipCounts[itemId] = curSpare - 1;
      state.gold += gained;
      commit(true);
      return { ok: true, gold: state.gold, gained, item, fromSpare: true };
    }
    if (!Array.isArray(state.ownedEquip) || !state.ownedEquip.includes(itemId)) {
      return { ok: false, reason: isEn ? 'Equipment not owned' : '尚未拥有该装备' };
    }
    const equippedVals = Object.values(state.equipped || {});
    if (equippedVals.includes(itemId)) {
      return { ok: false, reason: isEn ? 'Unequip gear before selling' : '请先卸下正在穿戴的装备' };
    }
    if (!item || !item.price || item.price <= 0 || item.bossDropOnly) {
      return { ok: false, reason: isEn ? 'This relic cannot be sold' : '该专属神器不可出售' };
    }
    const gained = Math.max(1, Math.floor(item.price / 2));
    state.ownedEquip = state.ownedEquip.filter((id) => id !== itemId);
    if (state.equipRefines && state.equipRefines[itemId]) {
      delete state.equipRefines[itemId];
    }
    state.gold += gained;
    commit(true);
    return { ok: true, gold: state.gold, gained, item };
  }

  function getUpgradeCapBonus() {
    const rec = state.bossClears && state.bossClears.boss_cyber_overlord;
    return (rec && (Number(rec.count) || 0) >= 1) ? 2 : 0;
  }

  function getMaxSkillLevel(skillId) {
    const upgs = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.SKILL_UPGRADES;
    const cfg = upgs && upgs[skillId];
    return ((cfg && cfg.maxLevel) || 5) + getUpgradeCapBonus();
  }

  function getMaxRefineLevel() {
    return 5 + getUpgradeCapBonus();
  }

  function getSkillLevel(skillId) {
    return Math.max(1, Math.min(getMaxSkillLevel(skillId), Number(state.skillLevels && state.skillLevels[skillId]) || 1));
  }

  function getSkillUpgradeCost(skillId) {
    const upgs = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.SKILL_UPGRADES;
    const cfg = upgs && upgs[skillId];
    const level = getSkillLevel(skillId);
    if (!cfg) return null;
    const maxLevel = getMaxSkillLevel(skillId);
    if (level >= maxLevel) return { level, maxLevel, maxed: true, gold: 0, materials: [] };
    return {
      level,
      maxLevel,
      maxed: false,
      gold: (cfg.baseGold || 50) * level,
      materials: (cfg.materialIds || []).map((id) => ({ itemId: id, qty: level }))
    };
  }

  function upgradeSkill(skillId) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return { ok: false, blocked: true };
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const cost = getSkillUpgradeCost(skillId);
    if (!cost) return { ok: false, reason: isEn ? 'Unknown skill' : '未知技能' };
    if (VOYAGE_SKILL_WORLDS[skillId] && !isVoyageSkillUnlocked(skillId)) {
      return { ok: false, reason: isEn ? 'Complete all four commissions first.' : '请先完成本站四份委托。' };
    }
    if (cost.maxed) return { ok: false, reason: isEn ? 'Skill already maxed' : '技能已达最高等级' };
    if (state.gold < cost.gold) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    for (const m of cost.materials) {
      if ((state.inventory[m.itemId] || 0) < m.qty) {
        return { ok: false, reason: isEn ? 'Not enough essences or materials' : '所需精魄或战利品不足' };
      }
    }
    state.gold -= cost.gold;
    for (const m of cost.materials) {
      const rem = (state.inventory[m.itemId] || 0) - m.qty;
      if (rem <= 0) delete state.inventory[m.itemId];
      else state.inventory[m.itemId] = rem;
      cleanSortedItemIfEmpty(m.itemId);
    }
    state.skillLevels = Object.assign({}, state.skillLevels || {});
    const nextLv = cost.level + 1;
    state.skillLevels[skillId] = nextLv;
    if (!cloudDisabled) {
      commit(false);
      clearTimeout(syncTimer);
      syncToCloud();
    } else {
      commit(true);
    }
    return { ok: true, level: nextLv, gold: state.gold };
  }

  function craftHerb(recipeId) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const recipes = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.HERB_ALCHEMY_RECIPES) || [];
    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe) return { ok: false, reason: isEn ? 'Unknown alchemy recipe' : '未知炼药配方' };
    if (recipe.requiresUnlock === 'immortalHerb' && !isImmortalHerbUnlocked()) {
      return {
        ok: false,
        reason: isEn
          ? 'Complete the Celestial Guardian enlightenment dialogue in Celestial Palace to unlock Supreme Alchemy.'
          : '需在九霄天宫击败穹霄神使并完成启迪对话，习得最高炼药心法后方可炼制永生花。'
      };
    }
    const goldCost = Math.max(0, Number(recipe.goldCost) || 0);
    if (state.gold < goldCost) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    const inputs = Array.isArray(recipe.inputs) ? recipe.inputs : [];
    for (const inp of inputs) {
      if ((state.inventory[inp.itemId] || 0) < inp.qty) {
        return { ok: false, reason: isEn ? 'Not enough herbs or materials' : '所需草药或怪物材料不足' };
      }
    }
    state.gold -= goldCost;
    for (const inp of inputs) {
      const rem = (state.inventory[inp.itemId] || 0) - inp.qty;
      if (rem <= 0) delete state.inventory[inp.itemId];
      else state.inventory[inp.itemId] = rem;
      cleanSortedItemIfEmpty(inp.itemId);
    }
    const outQty = Math.max(1, Number(recipe.outputQty) || 1);
    state.inventory[recipe.outputId] = (state.inventory[recipe.outputId] || 0) + outQty;
    commit(true);
    const items = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS) || {};
    return {
      ok: true,
      recipeId: recipe.id,
      outputId: recipe.outputId,
      outputItem: items[recipe.outputId] || null,
      qty: outQty,
      goldCost,
      gold: state.gold
    };
  }

  function isVoyageSkillUnlocked(skillId) {
    const world = VOYAGE_SKILL_WORLDS[skillId];
    return Boolean(world && isWorldUnlocked(world) && getNpcCompletionSummary(WORLD_CLEAR_REQUIREMENTS[world].npcs).allDone);
  }

  function isSkillUnlocked(skillId) {
    if (!skillId) return false;
    if (VOYAGE_SKILL_WORLDS[skillId]) return isVoyageSkillUnlocked(skillId);
    return Array.isArray(state.unlockedSkills) && state.unlockedSkills.includes(String(skillId));
  }

  function unlockSkill(skillId) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return false;
    const id = String(skillId || '').trim();
    if (!id) return false;
    state.unlockedSkills = Array.isArray(state.unlockedSkills) ? state.unlockedSkills.slice() : [];
    if (state.unlockedSkills.includes(id)) return false;
    state.unlockedSkills.push(id);
    commit(true);
    return true;
  }

  function refineEquip(itemId, crystalId) {
    if (!IS_OFFLINE_LOCAL && isDirectConsoleCall()) return { ok: false, blocked: true };
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const eqMgr = global.GHIBLI_EQUIP;
    const data = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const item = eqMgr && eqMgr.getItem ? eqMgr.getItem(itemId) : null;
    if (!item || !Array.isArray(state.ownedEquip) || !state.ownedEquip.includes(itemId)) {
      return { ok: false, reason: isEn ? 'Equipment not owned' : '尚未拥有该装备' };
    }
    if (!eqMgr.isRefinable || !eqMgr.isRefinable(item)) {
      return { ok: false, reason: isEn ? 'Low-tier gear cannot be refined' : '低级普通装备不允许五行炼化' };
    }
    state.equipRefines = Object.assign({}, state.equipRefines || {});
    const cur = state.equipRefines[itemId] || { level: 0, bonusPct: 0 };
    const maxRefine = getMaxRefineLevel();
    if (cur.level >= maxRefine) {
      return { ok: false, reason: isEn ? `Max refinement (+${maxRefine}) reached` : `已达当前最高炼化等级 (+${maxRefine})` };
    }
    const allowed = eqMgr.getAllowedCenterCrystals ? eqMgr.getAllowedCenterCrystals(item) : ['crystal_arcane'];
    if (!allowed.includes(crystalId)) {
      return { ok: false, reason: isEn ? 'Invalid center crystal for this gear' : '中央晶石属性与该装备不匹配' };
    }
    const elements = item.setId === 'crystal_energy' ? [] : ((data && data.FIVE_ELEMENTS) || []);
    for (const el of elements) {
      if ((state.inventory[el.itemId] || 0) < 1) {
        return {
          ok: false,
          reason: isEn ? 'Need all 5 elemental essences (1 each)' : '请集齐金、木、水、火、土五种属性精魄各 1 个'
        };
      }
    }
    if ((state.inventory[crystalId] || 0) < 1) {
      return { ok: false, reason: isEn ? 'Missing required center crystal' : '缺少中央所需晶石' };
    }
    const cDef = data && data.ITEMS && data.ITEMS[crystalId];
    const prof = (cDef && cDef.refineProfile) || { minPct: 8, maxPct: 15, critChance: 0.15, critPct: 20 };

    for (const el of elements) {
      const rem = (state.inventory[el.itemId] || 0) - 1;
      if (rem <= 0) delete state.inventory[el.itemId];
      else state.inventory[el.itemId] = rem;
      cleanSortedItemIfEmpty(el.itemId);
    }
    const cRem = (state.inventory[crystalId] || 0) - 1;
    if (cRem <= 0) delete state.inventory[crystalId];
    else state.inventory[crystalId] = cRem;
    cleanSortedItemIfEmpty(crystalId);

    const isCrit = Math.random() < (prof.critChance || 0);
    const rollPct = isCrit
      ? prof.critPct
      : Math.round(prof.minPct + Math.random() * (prof.maxPct - prof.minPct));
    const crystalPrice = Number(cDef && cDef.buyPrice) || 90;
    const stepCostGold = elements.length * 47 + crystalPrice;
    const nextRec = {
      level: cur.level + 1,
      bonusPct: cur.bonusPct + rollPct,
      lastRollPct: rollPct,
      crystalId,
      totalCostGold: (Number(cur.totalCostGold) || (cur.level * stepCostGold)) + stepCostGold
    };
    state.equipRefines[itemId] = nextRec;
    commit(true);
    return {
      ok: true,
      level: nextRec.level,
      rollPct,
      isCrit,
      totalBonusPct: nextRec.bonusPct,
      crystal: cDef
    };
  }

  /* =========================================================================
     Backyard (Crystal Garden / Herb Garden / Fish Pond), Rods, Bazaar, Cottage & Friends
     ========================================================================= */
  function getByData() {
    return (global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA) || null;
  }

  function ensureSocialContainers() {
    if (!state.backyard || typeof state.backyard !== 'object') state.backyard = createDefaultBackyard();
    if (!Array.isArray(state.backyard.crystalSlots)) state.backyard.crystalSlots = [null, null, null, null, null];
    if (!Array.isArray(state.backyard.herbSlots)) state.backyard.herbSlots = [null, null, null, null, null];
    if (!Array.isArray(state.backyard.pondSlots)) state.backyard.pondSlots = [null, null, null, null, null];
    if (!Array.isArray(state.backyard.pondDailySlotCasts)) {
      state.backyard.pondDailySlotCasts = [0, 0, 0, 0, 0];
    } else {
      for (let i = 0; i < 5; i++) {
        state.backyard.pondDailySlotCasts[i] = Math.max(0, Math.floor(Number(state.backyard.pondDailySlotCasts[i]) || 0));
      }
      state.backyard.pondDailySlotCasts.length = 5;
    }
    if (!Array.isArray(state.backyard.ownedRods) || !state.backyard.ownedRods.length) state.backyard.ownedRods = ['rod_1_bamboo'];
    if (!state.backyard.activeRodId) state.backyard.activeRodId = 'rod_1_bamboo';
    if (!state.backyard.simFriendSteals || typeof state.backyard.simFriendSteals !== 'object') state.backyard.simFriendSteals = {};
    if (!state.cottage || typeof state.cottage !== 'object') state.cottage = createDefaultCottage();
    if (!state.cottage.ownedDecorCounts || typeof state.cottage.ownedDecorCounts !== 'object') state.cottage.ownedDecorCounts = {};
    if (!Array.isArray(state.cottage.placedItems)) state.cottage.placedItems = [];
    if (!state.cottage.houseLayouts || typeof state.cottage.houseLayouts !== 'object' || Array.isArray(state.cottage.houseLayouts)) {
      state.cottage.houseLayouts = {};
    }
    if (!Array.isArray(state.cottage.guestbook)) state.cottage.guestbook = [];
    if (!state.cottage.friendGuestbooks || typeof state.cottage.friendGuestbooks !== 'object') state.cottage.friendGuestbooks = {};
    if (!Array.isArray(state.cottage.seededGuestbookFriends)) state.cottage.seededGuestbookFriends = [];
    if (!Number.isFinite(Number(state.cottage.guestbookSeenAt))) state.cottage.guestbookSeenAt = 0;
    if (!state.bazaar || typeof state.bazaar !== 'object') state.bazaar = createDefaultBazaar();
    if (!Array.isArray(state.friends)) state.friends = [];
    if (!state.friendRequests || typeof state.friendRequests !== 'object') {
      state.friendRequests = { incoming: [], outgoing: [], _demoSeeded: false };
    }
    if (!Array.isArray(state.friendRequests.incoming)) state.friendRequests.incoming = [];
    if (!Array.isArray(state.friendRequests.outgoing)) state.friendRequests.outgoing = [];
  }

  function getMaxPlotCap(levelOpt) {
    const lv = Math.max(1, Math.floor(Number(levelOpt !== undefined ? levelOpt : state.level) || 1));
    if (lv < 30) return 0;
    return Math.min(5, 1 + Math.floor((lv - 30) / 20));
  }

  function markBackyardRulesLearned() {
    ensureSocialContainers();
    let changed = false;
    if (!state.backyard.npcTalked) {
      state.backyard.npcTalked = true;
      changed = true;
    }
    if (!state.backyard.rulesLearned) {
      state.backyard.rulesLearned = true;
      changed = true;
    }
    if (changed) commit(true);
    return { ok: true };
  }

  function claimStarterBackyardPlots() {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (!state.backyard.rulesLearned) {
      return {
        ok: false,
        reason: isEn
          ? 'Please read all 3 garden rule chapters with the guide NPC first!'
          : '请先听完晶石园、草药园和鱼塘的 3 段规则介绍哦！'
      };
    }
    if (state.backyard.starterPlotsClaimed) {
      return { ok: false, reason: isEn ? 'Starter plots already claimed!' : '已经领取过新手赠送的第一块地啦！' };
    }
    if (state.level < 30) {
      return {
        ok: false,
        reason: isEn
          ? `Reach Lv.30 to claim your free starter Crystal Plot, Herb Plot & Fishing Spot (current Lv.${state.level}).`
          : `需要角色达到 Lv.30 才能领取免费赠送的第一块晶地、药地和钓鱼位（当前 Lv.${state.level}）！`
      };
    }
    state.backyard.crystalPlots = Math.max(1, state.backyard.crystalPlots || 0);
    state.backyard.herbPlots = Math.max(1, state.backyard.herbPlots || 0);
    state.backyard.pondSpots = Math.max(1, state.backyard.pondSpots || 0);
    state.backyard.starterPlotsClaimed = true;
    commit(true);
    return { ok: true };
  }

  function getBackyardZoneMeta(zone) {
    if (zone === 'crystal') return { countKey: 'crystalPlots', slotsKey: 'crystalSlots', priceKey: 'crystal' };
    if (zone === 'herb') return { countKey: 'herbPlots', slotsKey: 'herbSlots', priceKey: 'herb' };
    if (zone === 'pond') return { countKey: 'pondSpots', slotsKey: 'pondSlots', priceKey: 'pond' };
    return null;
  }

  function getNextPlotPrice(zone) {
    ensureSocialContainers();
    const bd = getByData();
    const meta = getBackyardZoneMeta(zone);
    if (!bd || !meta) return null;
    const owned = state.backyard[meta.countKey] || 0;
    if (owned >= 5) return null;
    const arr = bd.PLOT_RULES && bd.PLOT_RULES.prices && bd.PLOT_RULES.prices[meta.priceKey];
    return Array.isArray(arr) ? (arr[owned] !== undefined ? arr[owned] : null) : null;
  }

  function buyBackyardPlot(zone) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const meta = getBackyardZoneMeta(zone);
    if (!meta) return { ok: false, reason: isEn ? 'Invalid zone' : '未知区域' };
    const owned = state.backyard[meta.countKey] || 0;
    const cap = getMaxPlotCap();
    if (owned >= 5) return { ok: false, reason: isEn ? 'Max 5 plots reached' : '已达 5 块地封顶上限' };
    if (owned === 0) {
      return {
        ok: false,
        reason: isEn
          ? 'Your 1st plot is a FREE gift at Lv.30 after learning the rules from Peach / Uncle Brown!'
          : '第一块地由向导 NPC 免费赠送！请达到 Lv.30 并与蜜桃姐姐/布朗大叔对话了解规则后领取。'
      };
    }
    if (owned >= cap) {
      const needLv = 30 + owned * 20;
      return {
        ok: false,
        reason: isEn ? `Reach Lv.${needLv} to unlock plot #${owned + 1}` : `需升级到 Lv.${needLv} 才可加购第 ${owned + 1} 块`
      };
    }
    const price = getNextPlotPrice(zone);
    if (!price || price <= 0) return { ok: false, reason: isEn ? 'Unavailable' : '不可购买' };
    if (state.gold < price) return { ok: false, reason: isEn ? `Need ${price} Gold` : `需要 ${price} 金币` };
    state.gold -= price;
    state.backyard[meta.countKey] = owned + 1;
    commit(true);
    if (!cloudDisabled && !isSyncFrozen()) syncToCloud().catch(() => {});
    return { ok: true, owned: owned + 1, gold: state.gold, price };
  }

  function getPlotStatus(zone, slotIdx, nowMs = Date.now()) {
    ensureSocialContainers();
    const meta = getBackyardZoneMeta(zone);
    if (!meta || slotIdx < 0 || slotIdx >= 5) return { status: 'locked' };
    const owned = state.backyard[meta.countKey] || 0;
    if (slotIdx >= owned) return { status: 'unbought' };
    const rec = state.backyard[meta.slotsKey][slotIdx];
    if (!rec) return { status: 'empty' };
    const startTs = zone === 'pond' ? Number(rec.startedAt) : Number(rec.plantedAt);
    const dur = Math.max(60000, Number(rec.durationMs) || 25 * 60000);
    const elapsed = Math.max(0, nowMs - startTs);
    const bd = getByData();
    const pondGraceMs = (bd && Number(bd.POND_SPOIL_GRACE_MS)) || (60 * 60000);
    const spoilAt = zone === 'pond' ? (dur + pondGraceMs) : (dur * 2);
    if (elapsed > spoilAt) {
      return {
        status: 'spoiled',
        rec,
        elapsedMs: elapsed,
        durationMs: dur,
        progress: 1,
        spoilStoryIdx: Math.abs(Math.floor(startTs / 1000) + slotIdx)
      };
    }
    if (elapsed >= dur) {
      return {
        status: 'ready',
        rec,
        elapsedMs: elapsed,
        durationMs: dur,
        spoilRemainingMs: Math.max(0, spoilAt - elapsed),
        progress: 1
      };
    }
    return {
      status: 'growing',
      rec,
      elapsedMs: elapsed,
      durationMs: dur,
      remainingMs: Math.max(0, dur - elapsed),
      progress: Math.max(0, Math.min(1, elapsed / dur))
    };
  }

  function plantCrystal(slotIdx, crystalId, qty = 3) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const st = getPlotStatus('crystal', slotIdx);
    if (st.status !== 'empty') return { ok: false, reason: isEn ? 'Plot is not empty' : '该地块当前不可种植' };
    const crop = bd && bd.getCrystalCropDef && bd.getCrystalCropDef(crystalId);
    if (!crop) return { ok: false, reason: isEn ? 'Unknown crystal crop' : '未知晶石品种' };
    const q = Math.max(1, Math.min(bd.CRYSTAL_MAX_QTY || 3, Math.floor(Number(qty) || 1)));
    const seedId = bd.CRYSTAL_SEED_ID || 'beast_crystal';
    const haveSeeds = state.inventory[seedId] || 0;
    if (haveSeeds < q) {
      return { ok: false, reason: isEn ? `Need ${q} Beast Spirit Crystals` : `需要 ${q} 颗「野兽灵晶」做种（当前 ${haveSeeds} 颗）` };
    }
    const rem = haveSeeds - q;
    if (rem <= 0) delete state.inventory[seedId];
    else state.inventory[seedId] = rem;
    cleanSortedItemIfEmpty(seedId);
    state.backyard.crystalSlots[slotIdx] = {
      cropId: crop.id,
      qty: q,
      plantedAt: Date.now(),
      durationMs: crop.durationMs
    };
    commit(true);
    if (!cloudDisabled && !isSyncFrozen()) syncToCloud().catch(() => {});
    return { ok: true, slotIdx, crop, qty: q };
  }

  function plantHerb(slotIdx, herbId, qty = 5) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const st = getPlotStatus('herb', slotIdx);
    if (st.status !== 'empty') return { ok: false, reason: isEn ? 'Plot is not empty' : '该地块当前不可种植' };
    const crop = bd && bd.getHerbCropDef && bd.getHerbCropDef(herbId);
    if (!crop) return { ok: false, reason: isEn ? 'Unknown herb crop' : '未知草药品种' };
    const q = Math.max(1, Math.min(bd.HERB_MAX_QTY || 5, Math.floor(Number(qty) || 1)));
    const seedId = bd.HERB_SEED_ID || 'herb_peach_dew';
    const haveSeeds = state.inventory[seedId] || 0;
    if (haveSeeds < q) {
      return { ok: false, reason: isEn ? `Need ${q} Peach Dew Herbs` : `需要 ${q} 棵「桃花灵露草」做种（当前 ${haveSeeds} 棵）` };
    }
    const rem = haveSeeds - q;
    if (rem <= 0) delete state.inventory[seedId];
    else state.inventory[seedId] = rem;
    state.backyard.herbSlots[slotIdx] = {
      cropId: crop.id,
      qty: q,
      plantedAt: Date.now(),
      durationMs: crop.durationMs
    };
    commit(true);
    if (!cloudDisabled && !isSyncFrozen()) syncToCloud().catch(() => {});
    return { ok: true, slotIdx, crop, qty: q };
  }

  function getPondDailyUsage(slotIdxOpt) {
    ensureSocialContainers();
    const bd = getByData();
    const limit = Math.max(1, Number(bd && bd.POND_DAILY_LIMIT) || 4);
    const durationMin = Math.max(1, Math.round(((bd && bd.POND_DURATION_MS) || (25 * 60000)) / 60000));
    const today = getLocalDateKey();
    if (state.backyard.pondDailyDate !== today) {
      state.backyard.pondDailyDate = today;
      state.backyard.pondDailyCasts = 0;
      state.backyard.pondDailySlotCasts = [0, 0, 0, 0, 0];
    }
    const slotCasts = state.backyard.pondDailySlotCasts;
    if (slotIdxOpt !== undefined && slotIdxOpt !== null) {
      const idx = Math.max(0, Math.min(4, Math.floor(Number(slotIdxOpt) || 0)));
      const used = Math.max(0, Math.floor(Number(slotCasts[idx]) || 0));
      const remaining = Math.max(0, limit - used);
      return {
        date: today,
        slotIdx: idx,
        used,
        limit,
        remaining,
        usedMin: used * durationMin,
        maxMin: limit * durationMin,
        perSpotLimit: limit,
        perSpotMaxMin: limit * durationMin
      };
    }
    const ownedSpots = Math.max(0, Math.min(5, Math.floor(Number(state.backyard.pondSpots) || 0)));
    const slotUsed = slotCasts.slice(0, 5);
    let used = 0;
    let remaining = 0;
    const totalLimit = ownedSpots > 0 ? ownedSpots * limit : limit;
    if (ownedSpots > 0) {
      for (let i = 0; i < ownedSpots; i++) {
        const u = Math.max(0, Math.floor(Number(slotUsed[i]) || 0));
        used += u;
        remaining += Math.max(0, limit - u);
      }
    } else {
      remaining = limit;
    }
    return {
      date: today,
      used,
      limit: totalLimit,
      remaining,
      usedMin: used * durationMin,
      maxMin: totalLimit * durationMin,
      perSpotLimit: limit,
      perSpotMaxMin: limit * durationMin,
      ownedSpots,
      slotUsed
    };
  }

  function startFishing(slotIdx) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const st = getPlotStatus('pond', slotIdx);
    if (st.status !== 'empty') return { ok: false, reason: isEn ? 'Fishing spot is busy' : '该钓位当前不可下竿' };
    const daily = getPondDailyUsage(slotIdx);
    if (daily.remaining <= 0) {
      return {
        ok: false,
        dailyLimitReached: true,
        reason: isEn
          ? `Spot #${slotIdx + 1} reached today's limit (${daily.limit} casts / ${daily.maxMin}m per spot per day). Try another open spot or come back tomorrow!`
          : `第 #${slotIdx + 1} 钓位今日钓鱼已达上限（每个钓位每天最多 ${daily.limit} 次，共 ${daily.maxMin} 分钟），可换其他空钓位或明天再来！`
      };
    }
    const rod = (bd && bd.getRodDef && bd.getRodDef(state.backyard.activeRodId)) || { id: 'rod_1_bamboo', fishCount: 1 };
    const dur = (bd && bd.POND_DURATION_MS) || (25 * 60000);
    state.backyard.pondSlots[slotIdx] = {
      rodId: rod.id,
      fishCount: Math.max(1, Math.min(9, Number(rod.fishCount) || 1)),
      startedAt: Date.now(),
      durationMs: dur
    };
    state.backyard.pondDailyDate = daily.date;
    state.backyard.pondDailySlotCasts[slotIdx] = daily.used + 1;
    state.backyard.pondDailyCasts = state.backyard.pondDailySlotCasts.reduce((a, b) => a + b, 0);
    commit(true);
    return {
      ok: true,
      slotIdx,
      rodId: rod.id,
      fishCount: state.backyard.pondSlots[slotIdx].fishCount,
      daily: getPondDailyUsage(slotIdx),
      summaryDaily: getPondDailyUsage()
    };
  }

  function harvestPlot(zone, slotIdx) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const meta = getBackyardZoneMeta(zone);
    if (!meta) return { ok: false, reason: 'Invalid zone' };
    const st = getPlotStatus(zone, slotIdx);
    if (st.status === 'spoiled') {
      const stories = (bd && bd.SPOIL_STORIES && bd.SPOIL_STORIES[zone]) || [];
      const pickStory = stories.length ? stories[st.spoilStoryIdx % stories.length] : { zh: '逾期太久无法收成啦！', en: 'Overdue and spoiled!' };
      return { ok: false, spoiled: true, story: isEn ? pickStory.en : pickStory.zh };
    }
    if (st.status !== 'ready') {
      return { ok: false, reason: isEn ? 'Not ready to harvest yet' : '尚未成熟，请耐心等待' };
    }
    const rec = st.rec;
    state.backyard[meta.slotsKey][slotIdx] = null;

    if (zone === 'crystal' || zone === 'herb') {
      const origQty = Math.max(1, Number(rec.qty) || 1);
      const stolen = Math.max(0, Math.floor(Number(rec.stolenCount) || 0));
      const minKeep = Math.ceil(origQty * 0.5);
      const qty = Math.max(minKeep, origQty - stolen);
      state.inventory[rec.cropId] = (state.inventory[rec.cropId] || 0) + qty;
      if (zone === 'crystal') markItemUnsortedIfNonHerb(rec.cropId);
      else state.battleStats.totalHerbs = (state.battleStats.totalHerbs || 0) + qty;
      commit(true);
      if (!cloudDisabled && !isSyncFrozen()) syncToCloud().catch(() => {});
      const itemDef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS && global.GHIBLI_RPG.DATA.ITEMS[rec.cropId];
      return { ok: true, zone, itemId: rec.cropId, qty, origQty, stolenCount: origQty - qty, item: itemDef };
    }

    // Pond: deterministic 1..9 fish -> 1..9 random five-element essences
    const fishCount = Math.max(1, Math.min(9, Number(rec.fishCount) || 1));
    const essIds = (bd && bd.ESSENCE_IDS) || ['essence_metal', 'essence_wood', 'essence_water', 'essence_fire', 'essence_earth'];
    const gainedEssences = {};
    for (let i = 0; i < fishCount; i++) {
      const eid = essIds[Math.floor(Math.random() * essIds.length)];
      gainedEssences[eid] = (gainedEssences[eid] || 0) + 1;
      state.inventory[eid] = (state.inventory[eid] || 0) + 1;
      markItemUnsortedIfNonHerb(eid);
    }
    const flavorArr = (bd && bd.FLAVOR_FISH) || [];
    const sampleFish = flavorArr.length ? flavorArr[Math.floor(Math.random() * flavorArr.length)] : { zh: '糖果小鱼', en: 'Candy Fish' };
    commit(true);
    return {
      ok: true,
      zone: 'pond',
      fishCount,
      gainedEssences,
      sampleFish: isEn ? sampleFish.en : sampleFish.zh
    };
  }

  function clearSpoiledPlot(zone, slotIdx) {
    ensureSocialContainers();
    const meta = getBackyardZoneMeta(zone);
    if (!meta || slotIdx < 0 || slotIdx >= 5) return false;
    state.backyard[meta.slotsKey][slotIdx] = null;
    commit(true);
    if (!cloudDisabled && !isSyncFrozen()) syncToCloud().catch(() => {});
    return true;
  }

  function buyFishingRod(rodId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const rod = bd && bd.getRodDef && bd.getRodDef(rodId);
    if (!rod) return { ok: false, reason: isEn ? 'Unknown fishing rod' : '未知渔具' };
    if (state.backyard.ownedRods.includes(rodId)) return { ok: false, reason: isEn ? 'Already owned' : '已拥有该渔具' };
    const reqLv = Math.max(1, Number(rod.reqLevel) || 1);
    const curLv = Math.max(1, Number(state.level) || 1);
    if (curLv < reqLv) {
      return {
        ok: false,
        reason: isEn
          ? `Requires Lv.${reqLv} to buy this rod (currently Lv.${curLv})`
          : `需达到 Lv.${reqLv} 才可购买此阶鱼竿（当前 Lv.${curLv}）`
      };
    }
    if (state.gold < rod.price) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    state.gold -= rod.price;
    state.backyard.ownedRods.push(rodId);
    state.backyard.activeRodId = rodId;
    commit(true);
    return { ok: true, rod, gold: state.gold };
  }

  function equipFishingRod(rodId) {
    ensureSocialContainers();
    if (!state.backyard.ownedRods.includes(rodId)) return false;
    const bd = getByData();
    const rod = bd && bd.getRodDef && bd.getRodDef(rodId);
    const reqLv = Math.max(1, Number(rod && rod.reqLevel) || 1);
    const curLv = Math.max(1, Number(state.level) || 1);
    if (curLv < reqLv) return false;
    state.backyard.activeRodId = rodId;
    commit(true);
    return true;
  }

  function computeEquipMarketValue(itemId, refineRecOpt) {
    const eqMgr = global.GHIBLI_EQUIP;
    const data = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const item = eqMgr && eqMgr.getItem ? eqMgr.getItem(itemId) : null;
    if (!item) return { baseValue: 0, refineCost: 0, marketPrice: 0 };
    let baseValue = Math.max(0, Number(item.price) || 0);
    if (baseValue <= 0 && item.clanId && data && data.BOSS_CORES_CONFIG && data.BOSS_CORES_CONFIG[item.clanId]) {
      const cfg = data.BOSS_CORES_CONFIG[item.clanId];
      const coreDef = data.ITEMS && data.ITEMS[cfg.coreId];
      const corePrice = Number(coreDef && coreDef.buyPrice) || 240;
      baseValue = 2 * corePrice + (Number(cfg.forgeGold) || 140);
    }
    if (baseValue <= 0 && (item.bossDropOnly || item.setId)) {
      baseValue = item.id === 'fly_ai_teleport' ? 680 : 600;
    }
    const rec = refineRecOpt !== undefined ? refineRecOpt : (state.equipRefines && state.equipRefines[itemId]);
    let refineCost = 0;
    if (rec && Number(rec.level) > 0) {
      if (Number(rec.totalCostGold) > 0) {
        refineCost = Math.round(Number(rec.totalCostGold));
      } else {
        const cDef = data && data.ITEMS && data.ITEMS[rec.crystalId || 'crystal_arcane'];
        const cPrice = Number(cDef && cDef.buyPrice) || 90;
        refineCost = Math.round(Number(rec.level) * (235 + cPrice));
      }
    }
    return { baseValue, refineCost, marketPrice: baseValue + refineCost };
  }

  const BAZAAR_AUTO_SELL_MAX_PCT = 60;
  let bazaarCloudUnavailable = false;

  function isCloudBazaarActive() {
    return !IS_OFFLINE_LOCAL && !cloudDisabled && !bazaarCloudUnavailable && !isSyncFrozen() && typeof fetch === 'function';
  }

  function getSimSaleDelayMs(discountPct) {
    const pct = Number(discountPct) || 75;
    if (pct <= BAZAAR_AUTO_SELL_MAX_PCT) return 25 * 1000;
    return 0;
  }

  function listEquipOnBazaar(itemId, discountPct = 75, opts = {}) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const eqMgr = global.GHIBLI_EQUIP;
    const item = eqMgr && eqMgr.getItem ? eqMgr.getItem(itemId) : null;
    const fromSpare = Boolean(opts && opts.fromSpare);
    const curSpare = Math.max(0, Math.floor(Number(state.spareEquipCounts && state.spareEquipCounts[itemId]) || 0));
    if (fromSpare) {
      if (!item || curSpare < 1) {
        return { ok: false, reason: isEn ? 'No spare relic to list' : '没有可挂牌的多余神器' };
      }
    } else {
      if (!item || !Array.isArray(state.ownedEquip) || !state.ownedEquip.includes(itemId)) {
        return { ok: false, reason: isEn ? 'Equipment not owned' : '尚未拥有该装备' };
      }
      if (Object.values(state.equipped || {}).includes(itemId)) {
        return { ok: false, reason: isEn ? 'Unequip gear before listing' : '请先卸下正在穿戴的装备再挂牌' };
      }
    }
    if (!eqMgr.isRefinable || !eqMgr.isRefinable(item)) {
      return { ok: false, reason: isEn ? 'Only refinable gear & relics can be listed' : '仅可炼化高级装备与神器可在此挂牌' };
    }
    const refineRec = !fromSpare && state.equipRefines ? state.equipRefines[itemId] : null;
    const hasRefine = Boolean(refineRec && Number(refineRec.level) >= 1);
    const isRelic = Boolean(item.bossDropOnly || item.setId);
    if (!fromSpare && !isRelic && !hasRefine) {
      return { ok: false, reason: isEn ? 'Refine non-relic gear at least once before listing' : '普通可炼化装备需至少炼化 +1 才可挂牌（未穿戴神器可直接挂牌）' };
    }
    const listingRefine = hasRefine ? Object.assign({}, refineRec) : { level: 0, bonusPct: 0 };
    const pct = Math.max(50, Math.min(95, Math.round((Number(discountPct) || 75) / 5) * 5));
    const val = computeEquipMarketValue(itemId, listingRefine);
    const askPrice = Math.max(1, Math.round(val.marketPrice * pct / 100));
    const now = Date.now();
    const autoSell = pct <= BAZAAR_AUTO_SELL_MAX_PCT;
    const delayMs = getSimSaleDelayMs(pct);
    const listing = {
      listingId: 'lst_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'equip',
      itemId,
      ...(fromSpare ? { fromSpare: true } : {}),
      refine: listingRefine,
      marketPrice: val.marketPrice,
      discountPct: pct,
      askPrice,
      status: 'active',
      autoSell,
      isServerListing: false,
      createdAt: now,
      expectedSaleAt: autoSell ? (now + delayMs) : 0
    };
    if (fromSpare) {
      if (curSpare <= 1) delete state.spareEquipCounts[itemId];
      else state.spareEquipCounts[itemId] = curSpare - 1;
    } else {
      state.ownedEquip = state.ownedEquip.filter((id) => id !== itemId);
      if (state.equipRefines) delete state.equipRefines[itemId];
    }
    state.bazaar.myListings.unshift(listing);
    commit(true);
    return { ok: true, listing };
  }

  function listRodOnBazaar(rodId, discountPct = 75) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const rod = bd && bd.getRodDef && bd.getRodDef(rodId);
    if (!rod || rod.starter) return { ok: false, reason: isEn ? 'Starter rod cannot be sold' : '新手自带简易竹钓竿不可出售' };
    if (!state.backyard.ownedRods.includes(rodId)) return { ok: false, reason: isEn ? 'Rod not owned' : '尚未拥有该渔具' };
    if (state.backyard.activeRodId === rodId) return { ok: false, reason: isEn ? 'Switch active rod first' : '请先切换其他渔具再挂牌' };
    const pct = Math.max(50, Math.min(95, Math.round((Number(discountPct) || 75) / 5) * 5));
    const askPrice = Math.max(1, Math.round(rod.price * pct / 100));
    const now = Date.now();
    const autoSell = pct <= BAZAAR_AUTO_SELL_MAX_PCT;
    const delayMs = getSimSaleDelayMs(pct);
    const listing = {
      listingId: 'lst_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'rod',
      rodId,
      marketPrice: rod.price,
      discountPct: pct,
      askPrice,
      status: 'active',
      autoSell,
      isServerListing: false,
      createdAt: now,
      expectedSaleAt: autoSell ? (now + delayMs) : 0
    };
    state.backyard.ownedRods = state.backyard.ownedRods.filter((id) => id !== rodId);
    state.bazaar.myListings.unshift(listing);
    commit(true);
    return { ok: true, listing };
  }

  function tickSimBazaarSales(nowMs = Date.now()) {
    ensureSocialContainers();
    let changed = false;
    for (const lst of state.bazaar.myListings) {
      if (
        lst &&
        lst.status === 'active' &&
        !lst.isServerListing &&
        Number(lst.discountPct) <= BAZAAR_AUTO_SELL_MAX_PCT &&
        Number(lst.expectedSaleAt) > 0 &&
        nowMs >= Number(lst.expectedSaleAt)
      ) {
        lst.status = 'sold';
        lst.autoSell = true;
        lst.soldAt = nowMs;
        changed = true;
      }
    }
    if (changed) commit(true);
    return changed;
  }

  function simulateInstantBazaarSale(listingId) {
    if (isCloudBazaarActive()) return false;
    ensureSocialContainers();
    const lst = state.bazaar.myListings.find((l) => l && l.listingId === listingId && l.status === 'active' && !l.isServerListing);
    if (!lst) return false;
    lst.status = 'sold';
    lst.soldAt = Date.now();
    commit(true);
    return true;
  }

  function cancelBazaarListing(listingId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const idx = state.bazaar.myListings.findIndex((l) => l && l.listingId === listingId);
    if (idx < 0) return { ok: false, reason: isEn ? 'Listing not found' : '未找到挂牌记录' };
    const lst = state.bazaar.myListings[idx];
    if (lst.status !== 'active') return { ok: false, reason: isEn ? 'Already sold or closed' : '该挂牌已成交或关闭' };
    if (lst.kind === 'rod') {
      if (!state.backyard.ownedRods.includes(lst.rodId)) state.backyard.ownedRods.push(lst.rodId);
    } else if (lst.fromSpare || state.ownedEquip.includes(lst.itemId)) {
      if (!state.spareEquipCounts || typeof state.spareEquipCounts !== 'object' || Array.isArray(state.spareEquipCounts)) {
        state.spareEquipCounts = {};
      }
      state.spareEquipCounts[lst.itemId] = Math.min(99, (Number(state.spareEquipCounts[lst.itemId]) || 0) + 1);
    } else {
      state.ownedEquip.push(lst.itemId);
      if (lst.refine && Number(lst.refine.level) >= 1) state.equipRefines[lst.itemId] = Object.assign({}, lst.refine);
    }
    state.bazaar.myListings.splice(idx, 1);
    commit(true);
    return { ok: true };
  }

  function claimBazaarSale(listingId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const idx = state.bazaar.myListings.findIndex((l) => l && l.listingId === listingId);
    if (idx < 0) return { ok: false, reason: isEn ? 'Listing not found' : '未找到挂牌记录' };
    const lst = state.bazaar.myListings[idx];
    if (lst.status !== 'sold') return { ok: false, reason: isEn ? 'Not sold yet' : '尚未售出' };
    const gained = Math.max(0, Number(lst.askPrice) || 0);
    state.gold += gained;
    state.bazaar.myListings.splice(idx, 1);
    commit(true);
    return { ok: true, gained, gold: state.gold };
  }

  function getSimBazaarOffers(nowMs = Date.now()) {
    ensureSocialContainers();
    const bd = getByData();
    const bought = new Set(state.bazaar.boughtSimIds || []);
    const out = [];

    if (bd && typeof bd.getDailySimBazaarOffers === 'function') {
      const daily = bd.getDailySimBazaarOffers(nowMs);
      for (const off of (daily && daily.offers) || []) {
        if (!off || bought.has(off.offerId)) continue;
        if (off.kind === 'rod') {
          const rod = bd.getRodDef && bd.getRodDef(off.rodId);
          if (!rod) continue;
          const askPrice = Math.max(1, Math.round(rod.price * off.discountPct / 100));
          out.push({
            offerId: off.offerId,
            kind: 'rod',
            rodId: off.rodId,
            sellerHandle: off.sellerHandle,
            sellerNickname: off.sellerNickname,
            sellerLevel: off.sellerLevel,
            leveledUpToday: Boolean(off.leveledUpToday),
            marketPrice: rod.price,
            discountPct: off.discountPct,
            askPrice,
            simSoldOut: Boolean(off.simSoldOut),
            simSoldBuyer: off.simSoldBuyer || ''
          });
        } else {
          const val = computeEquipMarketValue(off.itemId, off.refine);
          const askPrice = Math.max(1, Math.round(val.marketPrice * off.discountPct / 100));
          out.push({
            offerId: off.offerId,
            kind: 'equip',
            itemId: off.itemId,
            refine: Object.assign({}, off.refine),
            sellerHandle: off.sellerHandle,
            sellerNickname: off.sellerNickname,
            sellerLevel: off.sellerLevel,
            leveledUpToday: Boolean(off.leveledUpToday),
            marketPrice: val.marketPrice,
            discountPct: off.discountPct,
            askPrice,
            simSoldOut: Boolean(off.simSoldOut),
            simSoldBuyer: off.simSoldBuyer || ''
          });
        }
      }
      return out;
    }

    const sims = (bd && bd.SIM_FRIENDS) || [];
    for (const sim of sims) {
      for (const off of (sim.bazaarOffers || [])) {
        if (bought.has(off.offerId)) continue;
        if (off.kind === 'rod') {
          const rod = bd.getRodDef(off.rodId);
          if (!rod) continue;
          const askPrice = Math.max(1, Math.round(rod.price * off.discountPct / 100));
          out.push({
            offerId: off.offerId,
            kind: 'rod',
            rodId: off.rodId,
            sellerNickname: sim.nickname,
            sellerLevel: sim.level,
            marketPrice: rod.price,
            discountPct: off.discountPct,
            askPrice,
            simSoldOut: false,
            simSoldBuyer: ''
          });
        } else {
          const val = computeEquipMarketValue(off.itemId, off.refine);
          const askPrice = Math.max(1, Math.round(val.marketPrice * off.discountPct / 100));
          out.push({
            offerId: off.offerId,
            kind: 'equip',
            itemId: off.itemId,
            refine: Object.assign({}, off.refine),
            sellerNickname: sim.nickname,
            sellerLevel: sim.level,
            marketPrice: val.marketPrice,
            discountPct: off.discountPct,
            askPrice,
            simSoldOut: false,
            simSoldBuyer: ''
          });
        }
      }
    }
    return out;
  }

  function getDailySimBazaarDigest(nowMs = Date.now()) {
    const bd = getByData();
    if (bd && typeof bd.getDailySimBazaarOffers === 'function') {
      const daily = bd.getDailySimBazaarOffers(nowMs);
      const offers = getSimBazaarOffers(nowMs);
      const availableCount = offers.filter((o) => !o.simSoldOut).length;
      return {
        dateKey: daily.dateKey,
        dayIndex: daily.dayIndex,
        residents: daily.residents || [],
        leveledNames: daily.leveledNames || [],
        soldTodayCount: Number(daily.soldTodayCount) || 0,
        availableCount
      };
    }
    return { dateKey: '', dayIndex: 0, residents: [], leveledNames: [], soldTodayCount: 0, availableCount: 0 };
  }

  function buySimBazaarOffer(offerId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const offer = getSimBazaarOffers().find((o) => o.offerId === offerId);
    if (!offer) return { ok: false, reason: isEn ? 'Offer no longer available' : '该商品已被买走或下架' };
    if (offer.simSoldOut) {
      return {
        ok: false,
        reason: isEn
          ? 'Already snapped up by another traveler today — check back tomorrow!'
          : '该商品今天已被其他旅人抢先买走啦，明天 0 点再来逛逛吧！'
      };
    }
    if (state.gold < offer.askPrice) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    if (offer.kind === 'rod') {
      const bd = getByData();
      const rodDef = bd && bd.getRodDef && bd.getRodDef(offer.rodId);
      const reqLv = Math.max(1, Number(rodDef && rodDef.reqLevel) || 1);
      const curLv = Math.max(1, Number(state.level) || 1);
      if (curLv < reqLv) {
        return {
          ok: false,
          reason: isEn
            ? `Requires Lv.${reqLv} to buy this rod (currently Lv.${curLv})`
            : `需达到 Lv.${reqLv} 才可购买此阶鱼竿（当前 Lv.${curLv}）`
        };
      }
      if (state.backyard.ownedRods.includes(offer.rodId)) {
        return { ok: false, reason: isEn ? 'You already own this rod' : '你已经拥有同款渔具啦' };
      }
      state.gold -= offer.askPrice;
      state.backyard.ownedRods.push(offer.rodId);
    } else {
      if (state.ownedEquip.includes(offer.itemId)) {
        return { ok: false, reason: isEn ? 'You already own this gear' : '衣橱里已经拥有该装备啦' };
      }
      state.gold -= offer.askPrice;
      state.ownedEquip.push(offer.itemId);
      state.equipRefines = Object.assign({}, state.equipRefines || {});
      state.equipRefines[offer.itemId] = Object.assign({}, offer.refine);
    }
    state.bazaar.boughtSimIds.push(offerId);
    commit(true);
    if (isCloudBazaarActive()) {
      syncToCloud().catch(() => {});
    }
    return { ok: true, offer, gold: state.gold };
  }

  async function bazaarFetchJson(url, opts = {}) {
    try {
      const res = await fetch(url, Object.assign({ credentials: 'same-origin' }, opts));
      if (res.status === 404 || res.status === 405) {
        bazaarCloudUnavailable = true;
        return { ok: false, offline: true, status: res.status, data: null };
      }
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        if (data && data.error === 'SESSION_REPLACED') {
          handleSessionReplacedRedirect('kicked');
        } else {
          handleSessionExpiredRedirect();
        }
        return { ok: false, authError: true, status: 401, data };
      }
      if (res.status === 403 && data && data.error === 'ANTI_ADDICTION_COOLDOWN') {
        handleAntiAddictionRedirect(data.cooldownUntil);
        return { ok: false, authError: true, status: 403, data };
      }
      return { ok: res.ok, offline: false, status: res.status, data };
    } catch (_) {
      return { ok: false, offline: false, networkError: true, status: 0, data: null };
    }
  }

  async function fetchCloudBazaarShelf() {
    if (!isCloudBazaarActive()) {
      return { ok: false, offline: true, listings: [] };
    }
    const r = await bazaarFetchJson('/api/bazaar', { method: 'GET' });
    if (r.offline) return { ok: false, offline: true, listings: [] };
    if (!r.ok || !r.data || !r.data.ok) {
      return { ok: false, offline: false, listings: [] };
    }
    return {
      ok: true,
      offline: false,
      listings: Array.isArray(r.data.listings) ? r.data.listings : []
    };
  }

  async function syncMyCloudBazaarListings() {
    ensureSocialContainers();
    if (!isCloudBazaarActive()) {
      return { ok: false, offline: true, listings: state.bazaar.myListings };
    }
    const r = await bazaarFetchJson('/api/bazaar?sellerId=me', { method: 'GET' });
    if (r.offline) return { ok: false, offline: true, listings: state.bazaar.myListings };
    if (!r.ok || !r.data || !r.data.ok) {
      return { ok: false, offline: false, listings: state.bazaar.myListings };
    }
    const remoteRows = Array.isArray(r.data.listings) ? r.data.listings : [];
    const mappedServer = remoteRows.map((row) => ({
      listingId: String(row.listingId),
      kind: row.kind === 'rod' ? 'rod' : 'equip',
      ...(row.kind === 'rod' ? { rodId: String(row.rodId || row.itemId || '') } : { itemId: String(row.itemId || '') }),
      ...(row.kind === 'rod' ? {} : { refine: row.refine && typeof row.refine === 'object' ? Object.assign({}, row.refine) : { level: 0, bonusPct: 0 } }),
      marketPrice: Math.max(1, Number(row.marketPrice) || 100),
      discountPct: Math.max(50, Math.min(95, Number(row.discountPct) || 75)),
      askPrice: Math.max(1, Number(row.askPrice) || 1),
      status: row.status === 'sold' ? 'sold' : 'active',
      autoSell: false,
      isServerListing: true,
      buyerNickname: String(row.buyerNickname || ''),
      createdAt: Number(row.createdAt) || Date.now(),
      soldAt: Number(row.soldAt) || 0,
      expectedSaleAt: 0
    }));
    const localKept = (state.bazaar.myListings || []).filter((l) => l && !l.isServerListing);
    const nextListings = [...mappedServer, ...localKept].slice(0, 40);
    const prevJson = JSON.stringify(state.bazaar.myListings || []);
    const nextJson = JSON.stringify(nextListings);
    if (prevJson !== nextJson) {
      state.bazaar.myListings = nextListings;
      saveToLocal(state);
      notify();
    }
    return { ok: true, offline: false, listings: state.bazaar.myListings };
  }

  async function listEquipOnBazaarAsync(itemId, discountPct = 75, opts = {}) {
    const pct = Math.max(50, Math.min(95, Math.round((Number(discountPct) || 75) / 5) * 5));
    const fromSpare = Boolean(opts && opts.fromSpare);
    if (pct <= BAZAAR_AUTO_SELL_MAX_PCT || !isCloudBazaarActive()) {
      return listEquipOnBazaar(itemId, pct, opts);
    }
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const eqMgr = global.GHIBLI_EQUIP;
    const item = eqMgr && eqMgr.getItem ? eqMgr.getItem(itemId) : null;
    const curSpare = Math.max(0, Math.floor(Number(state.spareEquipCounts && state.spareEquipCounts[itemId]) || 0));
    if (fromSpare) {
      if (!item || curSpare < 1) {
        return { ok: false, reason: isEn ? 'No spare relic to list' : '没有可挂牌的多余神器' };
      }
    } else {
      if (!item || !Array.isArray(state.ownedEquip) || !state.ownedEquip.includes(itemId)) {
        return { ok: false, reason: isEn ? 'Equipment not owned' : '尚未拥有该装备' };
      }
      if (Object.values(state.equipped || {}).includes(itemId)) {
        return { ok: false, reason: isEn ? 'Unequip gear before listing' : '请先卸下正在穿戴的装备再挂牌' };
      }
    }
    if (!eqMgr.isRefinable || !eqMgr.isRefinable(item)) {
      return { ok: false, reason: isEn ? 'Only refinable gear & relics can be listed' : '仅可炼化高级装备与神器可在此挂牌' };
    }
    const refineRec = !fromSpare && state.equipRefines ? state.equipRefines[itemId] : null;
    const hasRefine = Boolean(refineRec && Number(refineRec.level) >= 1);
    const isRelic = Boolean(item.bossDropOnly || item.setId);
    if (!fromSpare && !isRelic && !hasRefine) {
      return { ok: false, reason: isEn ? 'Refine non-relic gear at least once before listing' : '普通可炼化装备需至少炼化 +1 才可挂牌（未穿戴神器可直接挂牌）' };
    }
    const listingRefine = hasRefine ? Object.assign({}, refineRec) : { level: 0, bonusPct: 0 };
    const val = computeEquipMarketValue(itemId, listingRefine);
    const r = await bazaarFetchJson('/api/bazaar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'list',
        kind: 'equip',
        itemId,
        refine: listingRefine,
        marketPrice: val.marketPrice,
        discountPct: pct,
        sellerHandle: state.publicHandle,
        sellerNickname: state.nickname
      })
    });
    if (r.offline) {
      return listEquipOnBazaar(itemId, pct, opts);
    }
    if (!r.ok || !r.data || !r.data.ok) {
      return {
        ok: false,
        reason: (r.data && r.data.message) || (isEn ? 'Failed to list item on bazaar' : '挂牌失败，请稍后重试')
      };
    }
    const srv = r.data.listing || {};
    const listing = {
      listingId: String(srv.listingId || r.data.listingId),
      kind: 'equip',
      itemId,
      ...(fromSpare ? { fromSpare: true } : {}),
      refine: listingRefine,
      marketPrice: val.marketPrice,
      discountPct: pct,
      askPrice: Math.max(1, Number(r.data.askPrice || srv.askPrice) || Math.round(val.marketPrice * pct / 100)),
      status: 'active',
      autoSell: false,
      isServerListing: true,
      buyerNickname: '',
      createdAt: Number(srv.createdAt) || Date.now(),
      soldAt: 0,
      expectedSaleAt: 0
    };
    if (fromSpare) {
      if (curSpare <= 1) delete state.spareEquipCounts[itemId];
      else state.spareEquipCounts[itemId] = curSpare - 1;
    } else {
      state.ownedEquip = state.ownedEquip.filter((id) => id !== itemId);
      if (state.equipRefines) delete state.equipRefines[itemId];
    }
    state.bazaar.myListings.unshift(listing);
    commit(true);
    await syncToCloud();
    return { ok: true, listing };
  }

  async function listRodOnBazaarAsync(rodId, discountPct = 75) {
    const pct = Math.max(50, Math.min(95, Math.round((Number(discountPct) || 75) / 5) * 5));
    if (pct <= BAZAAR_AUTO_SELL_MAX_PCT || !isCloudBazaarActive()) {
      return listRodOnBazaar(rodId, pct);
    }
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const rod = bd && bd.getRodDef && bd.getRodDef(rodId);
    if (!rod || rod.starter) return { ok: false, reason: isEn ? 'Starter rod cannot be sold' : '新手自带简易竹钓竿不可出售' };
    if (!state.backyard.ownedRods.includes(rodId)) return { ok: false, reason: isEn ? 'Rod not owned' : '尚未拥有该渔具' };
    if (state.backyard.activeRodId === rodId) return { ok: false, reason: isEn ? 'Switch active rod first' : '请先切换其他渔具再挂牌' };
    const r = await bazaarFetchJson('/api/bazaar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'list',
        kind: 'rod',
        itemId: rodId,
        marketPrice: rod.price,
        discountPct: pct,
        sellerHandle: state.publicHandle,
        sellerNickname: state.nickname
      })
    });
    if (r.offline) {
      return listRodOnBazaar(rodId, pct);
    }
    if (!r.ok || !r.data || !r.data.ok) {
      return {
        ok: false,
        reason: (r.data && r.data.message) || (isEn ? 'Failed to list rod on bazaar' : '渔具挂牌失败，请稍后重试')
      };
    }
    const srv = r.data.listing || {};
    const listing = {
      listingId: String(srv.listingId || r.data.listingId),
      kind: 'rod',
      rodId,
      marketPrice: rod.price,
      discountPct: pct,
      askPrice: Math.max(1, Number(r.data.askPrice || srv.askPrice) || Math.round(rod.price * pct / 100)),
      status: 'active',
      autoSell: false,
      isServerListing: true,
      buyerNickname: '',
      createdAt: Number(srv.createdAt) || Date.now(),
      soldAt: 0,
      expectedSaleAt: 0
    };
    state.backyard.ownedRods = state.backyard.ownedRods.filter((id) => id !== rodId);
    state.bazaar.myListings.unshift(listing);
    commit(true);
    await syncToCloud();
    return { ok: true, listing };
  }

  async function buyCloudBazaarOfferAsync(listing) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (!listing || !listing.listingId) {
      return { ok: false, reason: isEn ? 'Offer no longer available' : '该商品已被买走或下架' };
    }
    if (listing.isMine) {
      return { ok: false, reason: isEn ? 'Cannot buy your own listing' : '不能购买自己寄售的商品' };
    }
    const estPrice = Math.max(1, Number(listing.askPrice) || 0);
    if (state.gold < estPrice) {
      return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    }
    if (listing.kind === 'rod') {
      const rodId = String(listing.rodId || listing.itemId || '');
      const bd = getByData();
      const rodDef = bd && bd.getRodDef && bd.getRodDef(rodId);
      const reqLv = Math.max(1, Number(rodDef && rodDef.reqLevel) || 1);
      const curLv = Math.max(1, Number(state.level) || 1);
      if (curLv < reqLv) {
        return {
          ok: false,
          reason: isEn
            ? `Requires Lv.${reqLv} to buy this rod (currently Lv.${curLv})`
            : `需达到 Lv.${reqLv} 才可购买此阶鱼竿（当前 Lv.${curLv}）`
        };
      }
      if (state.backyard.ownedRods.includes(rodId)) {
        return { ok: false, reason: isEn ? 'You already own this rod' : '你已经拥有同款渔具啦' };
      }
    } else {
      const itemId = String(listing.itemId || '');
      if (state.ownedEquip.includes(itemId)) {
        return { ok: false, reason: isEn ? 'You already own this gear' : '衣橱里已经拥有该装备啦' };
      }
    }

    const r = await bazaarFetchJson('/api/bazaar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'buy',
        listingId: listing.listingId
      })
    });
    if (!r.ok || !r.data || !r.data.ok || !r.data.item) {
      return {
        ok: false,
        reason: (r.data && r.data.message) || (isEn ? 'Item already sold or unavailable' : '该商品已被其他玩家抢先买走或已下架')
      };
    }
    const bought = r.data.item;
    const paid = Math.max(1, Number(bought.askPrice || estPrice) || estPrice);
    if (state.gold < paid) {
      return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    }
    if (bought.kind === 'rod') {
      const rodId = String(bought.rodId || bought.itemId || '');
      state.gold -= paid;
      if (!state.backyard.ownedRods.includes(rodId)) state.backyard.ownedRods.push(rodId);
    } else {
      const itemId = String(bought.itemId || '');
      const refObj = bought.refine && typeof bought.refine === 'object' ? Object.assign({}, bought.refine) : { level: 0, bonusPct: 0 };
      state.gold -= paid;
      if (!state.ownedEquip.includes(itemId)) state.ownedEquip.push(itemId);
      if (Number(refObj.level) >= 1) {
        state.equipRefines = Object.assign({}, state.equipRefines || {});
        state.equipRefines[itemId] = refObj;
      }
    }
    commit(true);
    await syncToCloud();
    return { ok: true, offer: bought, gold: state.gold };
  }

  async function cancelBazaarListingAsync(listingId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const idx = state.bazaar.myListings.findIndex((l) => l && l.listingId === listingId);
    if (idx < 0) return { ok: false, reason: isEn ? 'Listing not found' : '未找到挂牌记录' };
    const lst = state.bazaar.myListings[idx];
    if (!lst.isServerListing || !isCloudBazaarActive()) {
      return cancelBazaarListing(listingId);
    }
    const r = await bazaarFetchJson('/api/bazaar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel', listingId })
    });
    if (r.offline) {
      return cancelBazaarListing(listingId);
    }
    if (!r.ok || !r.data || !r.data.ok) {
      if (r.data && r.data.error === 'ALREADY_SOLD') {
        lst.status = 'sold';
        lst.soldAt = Number(r.data.soldAt) || Date.now();
        lst.buyerNickname = String(r.data.buyerNickname || '');
        commit(true);
        return { ok: false, soldJustNow: true, reason: r.data.message };
      }
      return { ok: false, reason: (r.data && r.data.message) || (isEn ? 'Failed to cancel listing' : '下架失败，请重试') };
    }
    if (lst.kind === 'rod') {
      if (!state.backyard.ownedRods.includes(lst.rodId)) state.backyard.ownedRods.push(lst.rodId);
    } else if (lst.fromSpare || state.ownedEquip.includes(lst.itemId)) {
      if (!state.spareEquipCounts || typeof state.spareEquipCounts !== 'object' || Array.isArray(state.spareEquipCounts)) {
        state.spareEquipCounts = {};
      }
      state.spareEquipCounts[lst.itemId] = Math.min(99, (Number(state.spareEquipCounts[lst.itemId]) || 0) + 1);
    } else {
      state.ownedEquip.push(lst.itemId);
      if (lst.refine && Number(lst.refine.level) >= 1) {
        state.equipRefines = Object.assign({}, state.equipRefines || {});
        state.equipRefines[lst.itemId] = Object.assign({}, lst.refine);
      }
    }
    state.bazaar.myListings.splice(idx, 1);
    commit(true);
    await syncToCloud();
    return { ok: true };
  }

  async function claimBazaarSaleAsync(listingId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const idx = state.bazaar.myListings.findIndex((l) => l && l.listingId === listingId);
    if (idx < 0) return { ok: false, reason: isEn ? 'Listing not found' : '未找到挂牌记录' };
    const lst = state.bazaar.myListings[idx];
    if (!lst.isServerListing || !isCloudBazaarActive()) {
      const res = claimBazaarSale(listingId);
      if (res.ok && isCloudBazaarActive()) {
        await syncToCloud();
      }
      return res;
    }
    const r = await bazaarFetchJson('/api/bazaar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'claim', listingId })
    });
    if (!r.ok || !r.data || !r.data.ok) {
      return { ok: false, reason: (r.data && r.data.message) || (isEn ? 'Failed to claim gold' : '领取失败，请重试') };
    }
    const gained = Math.max(0, Number(r.data.askPrice || lst.askPrice) || 0);
    state.gold += gained;
    state.bazaar.myListings.splice(idx, 1);
    commit(true);
    await syncToCloud();
    return { ok: true, gained, gold: state.gold };
  }

  function buyCottageHouse(houseId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const house = bd && bd.getHouseDef && bd.getHouseDef(houseId);
    if (!house) return { ok: false, reason: isEn ? 'Unknown house model' : '未知小屋户型' };
    if (state.cottage.ownedHouses.includes(houseId)) return { ok: false, reason: isEn ? 'Already owned' : '已拥有该户型' };
    if (state.cottage.ownedHouses.length === 0 && (state.level || 1) < 30) {
      return {
        ok: false,
        reason: isEn
          ? `Reach Lv.30 to buy your first cottage (current Lv.${state.level || 1}).`
          : `需要达到 Lv.30 才可购买第一套小屋（当前 Lv.${state.level || 1}）！`
      };
    }
    if (state.gold < house.price) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    state.gold -= house.price;
    state.cottage.ownedHouses.push(houseId);
    if (state.cottage.ownedHouses.length === 1 && Array.isArray(state.cottage.houseLayouts.__unassigned__) && state.cottage.houseLayouts.__unassigned__.length) {
      state.cottage.houseLayouts[houseId] = state.cottage.houseLayouts.__unassigned__.map((it) => Object.assign({}, it));
      delete state.cottage.houseLayouts.__unassigned__;
    } else if (!Array.isArray(state.cottage.houseLayouts[houseId])) {
      state.cottage.houseLayouts[houseId] = [];
    }
    state.cottage.activeHouseId = houseId;
    syncLegacyCottageMirrors(state.cottage);
    commit(true);
    return { ok: true, house, gold: state.gold };
  }

  function selectCottageHouse(houseId) {
    ensureSocialContainers();
    if (!state.cottage.ownedHouses.includes(houseId)) return false;
    if (!Array.isArray(state.cottage.houseLayouts[houseId])) {
      state.cottage.houseLayouts[houseId] = [];
    }
    state.cottage.activeHouseId = houseId;
    syncLegacyCottageMirrors(state.cottage);
    commit(true);
    return true;
  }

  function makeDecorInstanceId() {
    return `dec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function buyCottageDecor(decorId, initialTransform, targetHouseId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const decor = bd && bd.getDecorDef && bd.getDecorDef(decorId);
    if (!decor) return { ok: false, reason: isEn ? 'Unknown decor item' : '未知家居道具' };
    const hKey = resolveTargetHouseId(state.cottage, targetHouseId);
    if (!Array.isArray(state.cottage.houseLayouts[hKey])) {
      state.cottage.houseLayouts[hKey] = [];
    }
    const targetList = state.cottage.houseLayouts[hKey];

    if (Array.isArray(decor.bundleIds) && decor.bundleIds.length > 0) {
      const childDefs = [];
      for (const cid of decor.bundleIds) {
        const cDef = bd && bd.getDecorDef && bd.getDecorDef(cid);
        if (!cDef) return { ok: false, reason: isEn ? 'Unknown bundle item' : '未知套装子件' };
        const ownedChild = Math.max(0, Math.floor(Number(state.cottage.ownedDecorCounts[cid]) || 0));
        if (ownedChild >= 30) {
          return { ok: false, reason: isEn ? `Max 30 copies of ${cDef.nameEn}` : `单件家居「${cDef.name}」最多拥有 30 件哦` };
        }
        childDefs.push(cDef);
      }
      if (state.gold < decor.price) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
      state.gold -= decor.price;
      const baseT = sanitizeCottageTransform(initialTransform);
      const placedIds = [];
      childDefs.forEach((cDef, idx) => {
        const prev = Math.max(0, Math.floor(Number(state.cottage.ownedDecorCounts[cDef.id]) || 0));
        state.cottage.ownedDecorCounts[cDef.id] = prev + 1;
        if (targetList.length < 60) {
          const cidInst = makeDecorInstanceId();
          let t = null;
          if (baseT && childDefs.length === 2) {
            const localOff = idx === 1
              ? { x: -0.35, z: -0.25, ry: 0 }
              : { x: 0.95, z: 0.35, ry: -Math.PI * 0.32 };
            const cosY = Math.cos(baseT.rotY);
            const sinY = Math.sin(baseT.rotY);
            const s = baseT.scale || 1;
            t = sanitizeCottageTransform({
              x: baseT.x + (localOff.x * cosY + localOff.z * sinY) * s,
              y: baseT.y,
              z: baseT.z + (-localOff.x * sinY + localOff.z * cosY) * s,
              scale: s,
              rotY: baseT.rotY + localOff.ry
            });
          }
          if (!t) {
            t = findNonOverlappingDecorTransform(cDef.slot, cDef.id, targetList);
          }
          targetList.push(Object.assign({ instanceId: cidInst, decorId: cDef.id }, t));
          placedIds.push(cidInst);
        }
      });
      syncLegacyCottageMirrors(state.cottage);
      commit(true);
      return {
        ok: true,
        decor,
        gold: state.gold,
        instanceId: placedIds[0] || null,
        instanceIds: placedIds,
        placedNow: placedIds.length > 0,
        isBundle: true,
        houseId: hKey
      };
    }

    const curOwned = Math.max(0, Math.floor(Number(state.cottage.ownedDecorCounts[decorId]) || 0));
    if (curOwned >= 30) return { ok: false, reason: isEn ? 'Max 30 copies of one item' : '单件家居最多拥有 30 件哦' };
    if (state.gold < decor.price) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    state.gold -= decor.price;
    state.cottage.ownedDecorCounts[decorId] = curOwned + 1;

    let instanceId = null;
    let placedNow = false;
    if (targetList.length < 60) {
      instanceId = makeDecorInstanceId();
      const t = sanitizeCottageTransform(initialTransform)
        || findNonOverlappingDecorTransform(decor.slot, decorId, targetList);
      targetList.push(Object.assign({ instanceId, decorId }, t));
      placedNow = true;
    }
    syncLegacyCottageMirrors(state.cottage);
    commit(true);
    return { ok: true, decor, gold: state.gold, instanceId, placedNow, houseId: hKey };
  }

  function sellCottageDecor(decorId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const decor = bd && bd.getDecorDef && bd.getDecorDef(decorId);
    const owned = Math.max(0, Math.floor(Number(state.cottage.ownedDecorCounts[decorId]) || 0));
    if (!decor || owned <= 0) {
      return { ok: false, reason: isEn ? 'Item not owned' : '尚未拥有该家居' };
    }
    const placedCount = getTotalPlacedDecorCount(state.cottage, decorId);
    if (owned <= placedCount) {
      return { ok: false, reason: isEn ? 'Pack away an item from your cottage before selling' : '请先在小屋中收起一件再出售' };
    }
    const gained = Math.max(1, Math.floor(decor.price / 2));
    if (owned <= 1) delete state.cottage.ownedDecorCounts[decorId];
    else state.cottage.ownedDecorCounts[decorId] = owned - 1;
    state.gold += gained;
    syncLegacyCottageMirrors(state.cottage);
    commit(true);
    return { ok: true, gained, gold: state.gold };
  }

  function placeCottageDecorItem(decorId, initialTransform, targetHouseId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const decor = bd && bd.getDecorDef && bd.getDecorDef(decorId);
    if (!decor) return { ok: false, reason: isEn ? 'Unknown decor item' : '未知家居道具' };
    const owned = Math.max(0, Math.floor(Number(state.cottage.ownedDecorCounts[decorId]) || 0));
    const placedCount = getTotalPlacedDecorCount(state.cottage, decorId);
    if (owned <= placedCount) {
      return { ok: false, reason: isEn ? 'No spare copies in storage' : '收纳箱里没有多余可摆件数啦（请先从其他小屋收起或再购买）' };
    }
    const hKey = resolveTargetHouseId(state.cottage, targetHouseId);
    if (!Array.isArray(state.cottage.houseLayouts[hKey])) {
      state.cottage.houseLayouts[hKey] = [];
    }
    const targetList = state.cottage.houseLayouts[hKey];
    if (targetList.length >= 60) {
      return { ok: false, reason: isEn ? 'Cottage item limit reached (60)' : '当前小屋最多同时摆放 60 件家居，请先收起部分物品' };
    }
    const t = sanitizeCottageTransform(initialTransform)
      || findNonOverlappingDecorTransform(decor.slot, decorId, targetList);
    const instance = Object.assign({ instanceId: makeDecorInstanceId(), decorId }, t);
    targetList.push(instance);
    syncLegacyCottageMirrors(state.cottage);
    commit(true);
    return { ok: true, instance, houseId: hKey };
  }

  function removeCottageDecorInstance(instanceId, targetHouseId) {
    ensureSocialContainers();
    if (!instanceId) return false;
    const layouts = state.cottage.houseLayouts || {};
    const searchKeys = targetHouseId && Array.isArray(layouts[targetHouseId])
      ? [targetHouseId, ...Object.keys(layouts).filter((k) => k !== targetHouseId)]
      : Object.keys(layouts);
    for (const hKey of searchKeys) {
      const list = layouts[hKey];
      if (!Array.isArray(list)) continue;
      const before = list.length;
      const next = list.filter((it) => it && it.instanceId !== instanceId);
      if (next.length !== before) {
        layouts[hKey] = next;
        syncLegacyCottageMirrors(state.cottage);
        commit(true);
        return true;
      }
    }
    return false;
  }

  function setCottageInstanceTransform(instanceId, transform, targetHouseId) {
    ensureSocialContainers();
    if (!instanceId) return false;
    const layouts = state.cottage.houseLayouts || {};
    const searchKeys = targetHouseId && Array.isArray(layouts[targetHouseId])
      ? [targetHouseId, ...Object.keys(layouts).filter((k) => k !== targetHouseId)]
      : Object.keys(layouts);
    for (const hKey of searchKeys) {
      const list = layouts[hKey];
      if (!Array.isArray(list)) continue;
      const idx = list.findIndex((it) => it && it.instanceId === instanceId);
      if (idx < 0) continue;
      const item = list[idx];
      const cleanT = transform
        ? sanitizeCottageTransform(transform)
        : getDefaultDecorTransform(inferDecorSlot(item.decorId), item.decorId);
      if (!cleanT) return false;
      list[idx] = Object.assign({}, item, cleanT);
      syncLegacyCottageMirrors(state.cottage);
      commit(true);
      return true;
    }
    return false;
  }

  function getCottageLayout(houseId) {
    ensureSocialContainers();
    const hKey = resolveTargetHouseId(state.cottage, houseId);
    const list = state.cottage.houseLayouts && Array.isArray(state.cottage.houseLayouts[hKey])
      ? state.cottage.houseLayouts[hKey]
      : [];
    return list.map((it) => Object.assign({}, it));
  }

  function getTotalPlacedDecorCounts() {
    ensureSocialContainers();
    return getTotalPlacedDecorCountsFromCottage(state.cottage);
  }

  function placeCottageDecor(slotKey, decorId, initialTransform) {
    ensureSocialContainers();
    if (!decorId) {
      const target = state.cottage.placedItems.find((it) => it && inferDecorSlot(it.decorId) === slotKey);
      if (!target) return true;
      return removeCottageDecorInstance(target.instanceId);
    }
    const res = placeCottageDecorItem(decorId, initialTransform);
    return Boolean(res && res.ok);
  }

  function setCottageDecorTransform(slotKey, transform) {
    ensureSocialContainers();
    const target = state.cottage.placedItems.find((it) => it && inferDecorSlot(it.decorId) === slotKey);
    if (!target) return false;
    return setCottageInstanceTransform(target.instanceId, transform);
  }

  let friendsCloudUnavailable = false;
  const onlineFriendsCache = {
    loaded: false,
    friends: [],
    incoming: [],
    outgoing: [],
    myCottageOtherTimes: [],
    personalInvite: null,
    lastFetchedAt: 0,
    inflight: null,
    claimingInvite: false
  };

  function isCloudFriendsActive() {
    return !IS_OFFLINE_LOCAL && !cloudDisabled && !friendsCloudUnavailable && !isSyncFrozen() && typeof fetch === 'function';
  }

  function dispatchFriendsUpdated() {
    try {
      if (typeof global.CustomEvent === 'function' && typeof global.dispatchEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('emi:friends-updated'));
      }
    } catch (_) {}
  }

  async function friendsFetchJson(url, opts = {}) {
    try {
      const res = await fetchWithTimeout(url, Object.assign({ credentials: 'same-origin' }, opts), 10000);
      const data = await res.json().catch(() => null);
      if (res.status === 405 || (res.status === 404 && (!data || typeof data.error !== 'string'))) {
        friendsCloudUnavailable = true;
        return { ok: false, offline: true, status: res.status, data: null };
      }
      if (res.status === 401) {
        if (data && data.error === 'SESSION_REPLACED') {
          handleSessionReplacedRedirect('kicked');
        } else if (typeof global.location !== 'undefined') {
          const pn = String(global.location.pathname || '');
          if (pn !== '/' && !/^\/(index|admin)(\.html)?\/?$/i.test(pn)) {
            handleSessionExpiredRedirect();
          }
        }
        return { ok: false, offline: false, status: res.status, data };
      }
      if (res.status === 403 && data && data.error === 'ANTI_ADDICTION_COOLDOWN') {
        handleAntiAddictionRedirect(data.cooldownUntil);
        return { ok: false, offline: false, status: res.status, data };
      }
      return { ok: res.ok, offline: false, status: res.status, data };
    } catch (_) {
      return { ok: false, offline: false, networkError: true, status: 0, data: null };
    }
  }

  function ensureOfflineDemoRequestSeed() {
    ensureSocialContainers();
    if (isCloudFriendsActive()) return false;
    if (state.friendRequests._demoSeeded) return false;
    state.friendRequests._demoSeeded = true;
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const firstSim = sims[0];
    if (
      firstSim &&
      !state.friends.some((f) => f.publicHandle === firstSim.publicHandle) &&
      !state.friendRequests.incoming.some((r) => r.publicHandle === firstSim.publicHandle) &&
      !state.friendRequests.outgoing.some((r) => r.publicHandle === firstSim.publicHandle)
    ) {
      state.friendRequests.incoming.push({
        requestId: 'sim_fr_in_' + firstSim.publicHandle,
        publicHandle: firstSim.publicHandle,
        nickname: firstSim.nickname,
        level: firstSim.level,
        houseId: (firstSim.cottage && firstSim.cottage.activeHouseId) || null,
        note: '嗨！我是云朵棉花糖，想和你互相加好友、一起聊天参观小屋呀~',
        createdAt: Date.now() - 120000
      });
    }
    commit(false);
    return true;
  }

  function mapFriendsError(code, isEn) {
    switch (code) {
      case 'NOT_FOUND':
        return isEn ? 'No player found with that exact secret ID in this room.' : '当前区服未找到该专属密令对应的玩家（请核对完整密令）';
      case 'CANNOT_ADD_SELF':
        return isEn ? 'That is your own secret ID!' : '不能添加自己为好友哦！';
      case 'ALREADY_FRIENDS':
        return isEn ? 'Already mutual friends!' : '你们已经互为好友啦！';
      case 'SECRET_CODE_BLOCKED':
        return isEn ? 'Security alert: never put your Secret Friend Code in a note!' : '🛡️ 安全提示：请勿在验证消息中发送专属密令！';
      case 'SEVERE_CONTENT_BLOCKED':
        return isEn ? 'Message contains inappropriate words and was blocked.' : '🛡️ 文明提示：消息包含不友好词汇，已被拦截！';
      case 'REQUEST_NOT_FOUND':
        return isEn ? 'Friend request no longer exists.' : '该好友申请已失效或已被处理。';
      default:
        return isEn ? 'Action failed, please try again.' : '操作失败，请稍后重试。';
    }
  }

  function sanitizeFriendMatch(sim) {
    if (!sim) return null;
    // NEVER return testUniqueId or uniqueId!
    return {
      publicHandle: sim.publicHandle,
      nickname: sim.nickname,
      level: sim.level,
      houseId: (sim.cottage && sim.cottage.activeHouseId) || null
    };
  }

  function lookupFriendByUniqueId(codeInput) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const code = String(codeInput || '').trim().toUpperCase();
    if (!code) return { ok: false, reason: isEn ? 'Please enter your friend’s secret ID' : '请输入认识好友的专属密令' };
    if (code === String(state.uniqueId || '').toUpperCase()) {
      return { ok: false, reason: isEn ? 'That is your own secret ID!' : '不能添加自己为好友哦！' };
    }
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const found = sims.find((s) => String(s.testUniqueId || '').toUpperCase() === code);
    if (!found) {
      return { ok: false, reason: isEn ? 'No player found with that exact secret ID' : '未找到该专属密令对应的玩家（请核对完整密令）' };
    }
    const already = (state.friends || []).some((f) => f.publicHandle === found.publicHandle);
    const pendingOutgoing = state.friendRequests.outgoing.some((r) => r.publicHandle === found.publicHandle);
    const inc = state.friendRequests.incoming.find((r) => r.publicHandle === found.publicHandle);
    return {
      ok: true,
      profile: sanitizeFriendMatch(found),
      alreadyFriend: already,
      pendingOutgoing,
      pendingIncoming: Boolean(inc),
      incomingRequestId: inc ? inc.requestId : null
    };
  }

  async function refreshFriendsAsync(force = false) {
    ensureSocialContainers();
    if (!isCloudFriendsActive()) {
      ensureOfflineDemoRequestSeed();
      return {
        ok: true,
        offline: true,
        friends: getFriendsList(),
        incoming: state.friendRequests.incoming.slice(),
        outgoing: state.friendRequests.outgoing.slice()
      };
    }
    const now = Date.now();
    if (!force && onlineFriendsCache.loaded && (now - onlineFriendsCache.lastFetchedAt) < 4000) {
      return {
        ok: true,
        offline: false,
        friends: onlineFriendsCache.friends.slice(),
        incoming: onlineFriendsCache.incoming.slice(),
        outgoing: onlineFriendsCache.outgoing.slice()
      };
    }
    if (onlineFriendsCache.inflight) return onlineFriendsCache.inflight;

    onlineFriendsCache.inflight = (async () => {
      const r = await friendsFetchJson('/api/friends', { method: 'GET' });
      if (r.offline) {
        ensureOfflineDemoRequestSeed();
        return {
          ok: true,
          offline: true,
          friends: getFriendsList(),
          incoming: state.friendRequests.incoming.slice(),
          outgoing: state.friendRequests.outgoing.slice()
        };
      }
      if (r.ok && r.data && r.data.ok) {
        onlineFriendsCache.loaded = true;
        onlineFriendsCache.friends = Array.isArray(r.data.friends) ? r.data.friends : [];
        onlineFriendsCache.incoming = Array.isArray(r.data.incomingRequests) ? r.data.incomingRequests : [];
        onlineFriendsCache.outgoing = Array.isArray(r.data.outgoingRequests) ? r.data.outgoingRequests : [];
        onlineFriendsCache.myCottageOtherTimes = Array.isArray(r.data.myCottageOtherTimes) ? r.data.myCottageOtherTimes : [];
        if (r.data.personalInvite && typeof r.data.personalInvite === 'object') {
          onlineFriendsCache.personalInvite = r.data.personalInvite;
        }
        onlineFriendsCache.lastFetchedAt = Date.now();
        notify();
        dispatchFriendsUpdated();
        if (onlineFriendsCache.personalInvite && Number(onlineFriendsCache.personalInvite.unclaimedGold) > 0 && !onlineFriendsCache.claimingInvite) {
          claimInviteRewardsAsync();
        }
        return {
          ok: true,
          offline: false,
          friends: onlineFriendsCache.friends.slice(),
          incoming: onlineFriendsCache.incoming.slice(),
          outgoing: onlineFriendsCache.outgoing.slice(),
          personalInvite: onlineFriendsCache.personalInvite
        };
      }
      return { ok: false, offline: false, friends: getFriendsList(), incoming: [], outgoing: [] };
    })();

    try {
      return await onlineFriendsCache.inflight;
    } finally {
      onlineFriendsCache.inflight = null;
    }
  }

  async function lookupFriendAsync(codeInput) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const code = String(codeInput || '').trim().toUpperCase();
    if (!code) return { ok: false, reason: isEn ? 'Please enter your friend’s secret ID' : '请输入认识好友的专属密令' };
    if (code === String(state.uniqueId || '').toUpperCase()) {
      return { ok: false, reason: isEn ? 'That is your own secret ID!' : '不能添加自己为好友哦！' };
    }
    if (!isCloudFriendsActive()) {
      return lookupFriendByUniqueId(code);
    }
    const r = await friendsFetchJson('/api/friends', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'lookup', uniqueId: code })
    });
    if (r.offline) return lookupFriendByUniqueId(code);
    if (!r.ok || !r.data || !r.data.ok) {
      const errCode = (r.data && r.data.error) || 'NOT_FOUND';
      return { ok: false, reason: mapFriendsError(errCode, isEn), error: errCode };
    }
    return {
      ok: true,
      profile: r.data.profile,
      alreadyFriend: Boolean(r.data.alreadyFriend),
      pendingOutgoing: Boolean(r.data.pendingOutgoing),
      pendingIncoming: Boolean(r.data.pendingIncoming),
      incomingRequestId: r.data.incomingRequestId || null
    };
  }

  async function sendFriendRequestAsync(codeInput, noteInput = '') {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const code = String(codeInput || '').trim().toUpperCase();
    if (!code) return { ok: false, reason: isEn ? 'Please enter your friend’s secret ID' : '请输入认识好友的专属密令' };

    let cleanNote = String(noteInput || '').trim().slice(0, 60);
    if (cleanNote && global.GHIBLI_RPG && global.GHIBLI_RPG.ChatFilter) {
      const checked = global.GHIBLI_RPG.ChatFilter.filterChatText(cleanNote, {
        maxLen: 60,
        ownUniqueId: state.uniqueId
      });
      if (!checked.ok) {
        return { ok: false, reason: mapFriendsError(checked.code, isEn), error: checked.code };
      }
      cleanNote = checked.text;
    }

    if (isCloudFriendsActive()) {
      const r = await friendsFetchJson('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request', uniqueId: code, note: cleanNote })
      });
      if (!r.offline) {
        if (!r.ok || !r.data || !r.data.ok) {
          const errCode = (r.data && r.data.error) || '';
          return { ok: false, reason: mapFriendsError(errCode, isEn), error: errCode };
        }
        await refreshFriendsAsync(true);
        return r.data;
      }
    }

    // Offline single-player verification demo flow
    const res = lookupFriendByUniqueId(code);
    if (!res.ok) return res;
    if (res.alreadyFriend) {
      return { ok: false, reason: isEn ? 'Already mutual friends!' : '你们已经互为好友啦！' };
    }
    if (res.pendingIncoming && res.incomingRequestId) {
      return respondFriendRequestAsync(res.incomingRequestId, 'accept');
    }
    if (res.pendingOutgoing) {
      return { ok: true, alreadyPending: true };
    }

    const reqId = 'sim_fr_out_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const reqEntry = {
      requestId: reqId,
      publicHandle: res.profile.publicHandle,
      nickname: res.profile.nickname,
      level: res.profile.level,
      houseId: res.profile.houseId || null,
      note: cleanNote,
      createdAt: Date.now()
    };
    state.friendRequests.outgoing.unshift(reqEntry);
    commit(true);
    dispatchFriendsUpdated();

    // Auto-simulate friend accepting after 2.5s in offline demo mode (if not cancelled)
    setTimeout(() => {
      try {
        simulateAcceptOutgoingRequest(reqId);
      } catch (_) {}
    }, 2500);

    return { ok: true, pending: true, request: reqEntry };
  }

  function simulateAcceptOutgoingRequest(requestId) {
    ensureSocialContainers();
    if (isCloudFriendsActive()) return false;
    const idx = state.friendRequests.outgoing.findIndex((r) => r.requestId === requestId);
    if (idx < 0) return false;
    const req = state.friendRequests.outgoing[idx];
    state.friendRequests.outgoing.splice(idx, 1);
    if (!state.friends.some((f) => f.publicHandle === req.publicHandle)) {
      state.friends.push({
        publicHandle: req.publicHandle,
        nickname: req.nickname,
        level: req.level,
        addedAt: Date.now()
      });
      ensureSimFriendGreetingsSeeded();
    }
    commit(true);
    dispatchFriendsUpdated();
    return true;
  }

  function simulateIncomingFriendRequest() {
    ensureSocialContainers();
    if (isCloudFriendsActive()) return { ok: false };
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const friendSet = new Set(state.friends.map((f) => f.publicHandle));
    const incSet = new Set(state.friendRequests.incoming.map((r) => r.publicHandle));
    const candidate = sims.find((s) => !friendSet.has(s.publicHandle) && !incSet.has(s.publicHandle));
    if (!candidate) return { ok: false };
    const reqEntry = {
      requestId: 'sim_fr_in_' + Date.now() + '_' + candidate.publicHandle,
      publicHandle: candidate.publicHandle,
      nickname: candidate.nickname,
      level: candidate.level,
      houseId: (candidate.cottage && candidate.cottage.activeHouseId) || null,
      note: '嗨！我想加你为好友，一起打怪和去小屋做客吧！',
      createdAt: Date.now()
    };
    state.friendRequests.incoming.unshift(reqEntry);
    commit(true);
    dispatchFriendsUpdated();
    return { ok: true, request: reqEntry };
  }

  async function respondFriendRequestAsync(requestId, decision) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const action = decision === 'reject' ? 'reject' : 'accept';
    if (isCloudFriendsActive()) {
      const r = await friendsFetchJson('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, requestId })
      });
      if (!r.offline) {
        if (!r.ok || !r.data || !r.data.ok) {
          const errCode = (r.data && r.data.error) || '';
          return { ok: false, reason: mapFriendsError(errCode, isEn), error: errCode };
        }
        await refreshFriendsAsync(true);
        return r.data;
      }
    }
    const idx = state.friendRequests.incoming.findIndex((r) => r.requestId === requestId);
    if (idx < 0) return { ok: false, reason: mapFriendsError('REQUEST_NOT_FOUND', isEn) };
    const req = state.friendRequests.incoming[idx];
    state.friendRequests.incoming.splice(idx, 1);
    let friend = null;
    if (action === 'accept') {
      state.friendRequests.outgoing = state.friendRequests.outgoing.filter((r) => r.publicHandle !== req.publicHandle);
      if (!state.friends.some((f) => f.publicHandle === req.publicHandle)) {
        friend = {
          publicHandle: req.publicHandle,
          nickname: req.nickname,
          level: req.level,
          addedAt: Date.now()
        };
        state.friends.push(friend);
        ensureSimFriendGreetingsSeeded();
      }
    }
    commit(true);
    dispatchFriendsUpdated();
    return { ok: true, friend };
  }

  async function cancelFriendRequestAsync(requestId) {
    ensureSocialContainers();
    if (isCloudFriendsActive()) {
      const r = await friendsFetchJson('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel', requestId })
      });
      if (!r.offline) {
        await refreshFriendsAsync(true);
        return Boolean(r.ok && r.data && r.data.ok);
      }
    }
    const before = state.friendRequests.outgoing.length;
    state.friendRequests.outgoing = state.friendRequests.outgoing.filter((r) => r.requestId !== requestId);
    if (state.friendRequests.outgoing.length !== before) {
      commit(true);
      dispatchFriendsUpdated();
      return true;
    }
    return false;
  }

  async function removeFriendAsync(publicHandle) {
    ensureSocialContainers();
    if (isCloudFriendsActive()) {
      const r = await friendsFetchJson('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove', publicHandle })
      });
      if (!r.offline) {
        await refreshFriendsAsync(true);
        return Boolean(r.ok && r.data && r.data.ok);
      }
    }
    const removed = removeFriend(publicHandle);
    dispatchFriendsUpdated();
    return removed;
  }

  function addFriendByUniqueId(codeInput) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const res = lookupFriendByUniqueId(codeInput);
    if (!res.ok) return res;
    if (res.alreadyFriend) {
      return { ok: false, reason: isEn ? 'Already in your friends list' : 'Ta 已经在你的好友列表里啦' };
    }
    const entry = {
      publicHandle: res.profile.publicHandle,
      nickname: res.profile.nickname,
      level: res.profile.level,
      addedAt: Date.now()
    };
    state.friends.push(entry);
    ensureSimFriendGreetingsSeeded();
    commit(true);
    dispatchFriendsUpdated();
    return { ok: true, friend: entry };
  }

  function removeFriend(publicHandle) {
    ensureSocialContainers();
    const before = state.friends.length;
    state.friends = state.friends.filter((f) => f.publicHandle !== publicHandle);
    if (state.friends.length !== before) {
      commit(true);
      return true;
    }
    return false;
  }

  function getFriendRequests() {
    ensureSocialContainers();
    if (isCloudFriendsActive() && onlineFriendsCache.loaded) {
      return {
        incoming: onlineFriendsCache.incoming.slice(),
        outgoing: onlineFriendsCache.outgoing.slice()
      };
    }
    ensureOfflineDemoRequestSeed();
    return {
      incoming: state.friendRequests.incoming.slice(),
      outgoing: state.friendRequests.outgoing.slice()
    };
  }

  function getPendingFriendRequestCount() {
    return getFriendRequests().incoming.length;
  }

  function getFriendsList() {
    ensureSocialContainers();
    if (isCloudFriendsActive() && onlineFriendsCache.loaded) {
      return onlineFriendsCache.friends.slice();
    }
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    return state.friends.map((f) => {
      const sim = sims.find((s) => s.publicHandle === f.publicHandle);
      return {
        publicHandle: f.publicHandle,
        nickname: sim ? sim.nickname : f.nickname,
        level: sim ? sim.level : f.level,
        houseId: sim && sim.cottage ? sim.cottage.activeHouseId : null,
        likes: sim ? sim.likes : 0,
        addedAt: f.addedAt
      };
    });
  }

  const FRIEND_BACKYARD_TTL_MS = 5000;
  const FRIEND_BACKYARD_ERROR_COOLDOWN_MS = 5000;
  const onlineBackyardCache = new Map();
  const onlineCottageCache = new Map();
  const onlineMyGuestbookCache = { loaded: false, loading: false, messages: [], fetchedAt: 0 };

  function resetSocialCaches() {
    onlineFriendsCache.loaded = false;
    onlineFriendsCache.friends = [];
    onlineFriendsCache.incoming = [];
    onlineFriendsCache.outgoing = [];
    onlineFriendsCache.myCottageOtherTimes = [];
    onlineFriendsCache.lastFetchedAt = 0;
    onlineFriendsCache.inflight = null;
    onlineBackyardCache.clear();
    onlineCottageCache.clear();
    onlineMyGuestbookCache.loaded = false;
    onlineMyGuestbookCache.loading = false;
    onlineMyGuestbookCache.messages = [];
    onlineMyGuestbookCache.fetchedAt = 0;
  }

  function getFriendCottage(publicHandle) {
    ensureSocialContainers();
    if (isCloudFriendsActive()) {
      const entry = onlineCottageCache.get(publicHandle);
      if (entry && entry.status === 'ready' && entry.data) {
        return JSON.parse(JSON.stringify(entry.data));
      }
      return null;
    }
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const sim = sims.find((s) => s.publicHandle === publicHandle);
    if (!sim) return null;
    const today = getLocalDateKey();
    return {
      publicHandle: sim.publicHandle,
      nickname: sim.nickname,
      level: sim.level,
      likes: sim.likes + (state.cottage.likedToday[publicHandle] === today ? 1 : 0),
      likedToday: state.cottage.likedToday[publicHandle] === today,
      cottage: JSON.parse(JSON.stringify(sim.cottage))
    };
  }

  function getFriendCottageStatus(publicHandle) {
    if (!isCloudFriendsActive()) return getFriendCottage(publicHandle) ? 'ready' : 'not_found';
    const entry = onlineCottageCache.get(publicHandle);
    return entry ? entry.status : 'idle';
  }

  async function fetchFriendCottageAsync(publicHandle, force = false) {
    ensureSocialContainers();
    const h = String(publicHandle || '').trim();
    if (!h) return { ok: false, error: 'MISSING_HANDLE' };
    if (!isCloudFriendsActive()) {
      const local = getFriendCottage(h);
      return local ? { ok: true, visitorView: local } : { ok: false, error: 'NOT_FOUND' };
    }
    const existing = onlineCottageCache.get(h);
    const now = Date.now();
    if (!force && existing && existing.status === 'ready' && (now - existing.fetchedAt) < 4000) {
      return { ok: true, visitorView: existing.data };
    }
    if (existing && existing.inflight) return existing.inflight;

    const inflight = (async () => {
      onlineCottageCache.set(h, { status: 'loading', data: existing ? existing.data : null, fetchedAt: 0, inflight: null });
      const viewerParam = state.publicHandle ? `&viewer=${encodeURIComponent(state.publicHandle)}` : '';
      const r = await friendsFetchJson(`/api/cottage?visit=${encodeURIComponent(h)}${viewerParam}`, { method: 'GET' });
      if (r.offline) {
        const local = getFriendCottage(h);
        return local ? { ok: true, visitorView: local } : { ok: false, error: 'NOT_FOUND' };
      }
      if (r.ok && r.data && r.data.ok && r.data.visitorView) {
        onlineCottageCache.set(h, { status: 'ready', data: r.data.visitorView, fetchedAt: Date.now(), inflight: null });
        notify();
        return { ok: true, visitorView: r.data.visitorView };
      }
      const errStatus = r.status === 404 ? 'not_found' : 'error';
      onlineCottageCache.set(h, { status: errStatus, data: null, error: (r.data && r.data.error) || 'ERROR', fetchedAt: Date.now(), inflight: null });
      notify();
      return { ok: false, error: (r.data && r.data.error) || 'NOT_FOUND' };
    })();

    const prev = onlineCottageCache.get(h) || { status: 'loading', data: null, fetchedAt: 0 };
    prev.inflight = inflight;
    onlineCottageCache.set(h, prev);
    return inflight;
  }

  function likeFriendCottage(publicHandle) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const today = getLocalDateKey();
    if (state.cottage.likedToday[publicHandle] === today) {
      return { ok: false, reason: isEn ? 'Already liked today!' : '今天已经给这个小屋点过赞啦！' };
    }
    state.cottage.likedToday[publicHandle] = today;
    commit(true);
    return { ok: true };
  }

  async function likeFriendCottageAsync(publicHandle) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (!isCloudFriendsActive()) return likeFriendCottage(publicHandle);
    const h = String(publicHandle || '').trim();
    const r = await friendsFetchJson('/api/cottage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'like', targetHandle: h, likerHandle: state.publicHandle })
    });
    if (r.offline) return likeFriendCottage(h);
    if (!r.ok || !r.data || !r.data.ok) {
      const code = r.data && r.data.error;
      if (code === 'ALREADY_LIKED_TODAY') {
        return { ok: false, reason: isEn ? 'Already liked today!' : '今天已经给这个小屋点过赞啦！' };
      }
      return { ok: false, reason: isEn ? 'Could not like cottage.' : '点赞失败，请稍后重试。' };
    }
    const cached = onlineCottageCache.get(h);
    if (cached && cached.data) {
      cached.data.likedToday = true;
      if (Number.isFinite(Number(r.data.likes))) cached.data.likes = Number(r.data.likes);
      else cached.data.likes = (Number(cached.data.likes) || 0) + 1;
      notify();
    }
    refreshFriendsAsync(true).catch(() => {});
    return { ok: true, likes: r.data.likes };
  }

  function ensureSimFriendGreetingsSeeded() {
    ensureSocialContainers();
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const seededSet = new Set(state.cottage.seededGuestbookFriends || []);
    let changed = false;
    for (const f of (state.friends || [])) {
      if (!f || !f.publicHandle || seededSet.has(f.publicHandle)) continue;
      const sim = sims.find((s) => s.publicHandle === f.publicHandle);
      if (sim && sim.greetingNote) {
        const msgId = `sim_greet_${sim.publicHandle}`;
        if (!state.cottage.guestbook.some((m) => m && m.id === msgId)) {
          state.cottage.guestbook.unshift({
            id: msgId,
            authorHandle: sim.publicHandle,
            authorNickname: sim.nickname,
            authorLevel: sim.level || 1,
            text: sim.greetingNote,
            textEn: sim.greetingNoteEn || '',
            createdAt: Number(f.addedAt) || Date.now()
          });
          if (state.cottage.guestbook.length > 60) state.cottage.guestbook.length = 60;
        }
        seededSet.add(f.publicHandle);
        state.cottage.seededGuestbookFriends.push(f.publicHandle);
        changed = true;
      }
    }
    return changed;
  }

  function getMyCottageGuestbook() {
    ensureSocialContainers();
    if (isCloudFriendsActive() && onlineMyGuestbookCache.loaded) {
      return onlineMyGuestbookCache.messages
        .slice()
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .map((m) => Object.assign({}, m));
    }
    if (ensureSimFriendGreetingsSeeded()) {
      commit(true);
    }
    return state.cottage.guestbook
      .slice()
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .map((m) => Object.assign({}, m));
  }

  async function fetchMyCottageGuestbookAsync(force = false) {
    ensureSocialContainers();
    if (!isCloudFriendsActive() || !state.publicHandle) return getMyCottageGuestbook();
    const now = Date.now();
    if (!force && onlineMyGuestbookCache.loaded && (now - onlineMyGuestbookCache.fetchedAt) < 4000) {
      return onlineMyGuestbookCache.messages.slice();
    }
    if (onlineMyGuestbookCache.loading) return onlineMyGuestbookCache.messages.slice();
    onlineMyGuestbookCache.loading = true;
    try {
      const h = state.publicHandle;
      const r = await friendsFetchJson(`/api/cottage?visit=${encodeURIComponent(h)}&viewer=${encodeURIComponent(h)}`, { method: 'GET' });
      if (r.ok && r.data && r.data.ok && r.data.visitorView) {
        const msgs = Array.isArray(r.data.visitorView.messages) ? r.data.visitorView.messages : [];
        onlineMyGuestbookCache.loaded = true;
        onlineMyGuestbookCache.messages = msgs;
        onlineMyGuestbookCache.fetchedAt = Date.now();
        onlineFriendsCache.myCottageOtherTimes = msgs
          .filter((m) => m && m.authorHandle && m.authorHandle !== state.publicHandle)
          .map((m) => Number(m.createdAt) || 0)
          .filter((t) => t > 0);
        if (Number(r.data.visitorView.likes) > (Number(state.cottage.likesReceived) || 0)) {
          state.cottage.likesReceived = Number(r.data.visitorView.likes);
        }
        notify();
      }
    } finally {
      onlineMyGuestbookCache.loading = false;
    }
    return getMyCottageGuestbook();
  }

  function getUnreadMyCottageGuestbookCount() {
    ensureSocialContainers();
    const seenAt = Math.max(0, Number(state.cottage && state.cottage.guestbookSeenAt) || 0);
    const selfHandle = String(state.publicHandle || '');
    if (isCloudFriendsActive()) {
      if (onlineMyGuestbookCache.loaded) {
        return onlineMyGuestbookCache.messages.filter(
          (m) => m && m.authorHandle && m.authorHandle !== selfHandle && (Number(m.createdAt) || 0) > seenAt
        ).length;
      }
      return (onlineFriendsCache.myCottageOtherTimes || []).filter((ts) => (Number(ts) || 0) > seenAt).length;
    }
    const localMsgs = getMyCottageGuestbook();
    return localMsgs.filter(
      (m) => m && m.authorHandle && m.authorHandle !== selfHandle && (Number(m.createdAt) || 0) > seenAt
    ).length;
  }

  function markMyCottageGuestbookRead() {
    ensureSocialContainers();
    const selfHandle = String(state.publicHandle || '');
    let maxTs = Date.now();
    for (const ts of (onlineFriendsCache.myCottageOtherTimes || [])) {
      if (Number(ts) > maxTs) maxTs = Number(ts);
    }
    for (const m of (onlineMyGuestbookCache.messages || [])) {
      if (m && m.authorHandle !== selfHandle && Number(m.createdAt) > maxTs) maxTs = Number(m.createdAt);
    }
    for (const m of (state.cottage.guestbook || [])) {
      if (m && m.authorHandle !== selfHandle && Number(m.createdAt) > maxTs) maxTs = Number(m.createdAt);
    }
    if ((Number(state.cottage.guestbookSeenAt) || 0) >= maxTs && getUnreadMyCottageGuestbookCount() === 0) {
      return false;
    }
    state.cottage.guestbookSeenAt = maxTs;
    commit(true);
    if (isCloudFriendsActive()) {
      syncToCloud().catch(() => {});
    }
    return true;
  }

  function resolveGuestbookRootId(list, parentId) {
    const pid = String(parentId || '').trim().slice(0, 48);
    if (!pid || !Array.isArray(list)) return '';
    const target = list.find((m) => m && m.id === pid);
    if (!target) return '';
    if (target.parentId) {
      const root = list.find((m) => m && m.id === target.parentId);
      return root ? root.id : '';
    }
    return target.id;
  }

  function postMyCottageMessage(text, opts) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const clean = String(text || '').replace(/[\r\n\t]+/g, ' ').replace(/[\x00-\x1f]/g, '').trim().slice(0, 120);
    if (!clean) {
      return { ok: false, reason: isEn ? 'Please enter a message first' : '请先输入留言内容哦！' };
    }
    const reqParentId = opts && opts.parentId ? String(opts.parentId).trim().slice(0, 48) : '';
    const parentId = reqParentId ? resolveGuestbookRootId(state.cottage.guestbook, reqParentId) : '';
    const replyToNickname = (parentId && opts && opts.replyToNickname)
      ? String(opts.replyToNickname).trim().slice(0, 24)
      : '';
    const msg = {
      id: `gb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      parentId,
      replyToNickname,
      authorHandle: state.publicHandle,
      authorNickname: state.nickname,
      authorLevel: state.level || 1,
      text: clean,
      textEn: '',
      createdAt: Date.now()
    };
    state.cottage.guestbook.unshift(msg);
    if (state.cottage.guestbook.length > 120) state.cottage.guestbook.length = 120;
    commit(true);
    return { ok: true, message: Object.assign({}, msg) };
  }

  function deleteMyCottageMessage(messageId) {
    ensureSocialContainers();
    if (!messageId) return false;
    const before = state.cottage.guestbook.length;
    state.cottage.guestbook = state.cottage.guestbook.filter((m) => m && m.id !== messageId && m.parentId !== messageId);
    if (state.cottage.guestbook.length === before) return false;
    commit(true);
    return true;
  }

  async function postMyCottageMessageAsync(text, opts) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (!isCloudFriendsActive()) return postMyCottageMessage(text, opts);
    const Filter = global.GHIBLI_RPG && global.GHIBLI_RPG.ChatFilter;
    let clean = String(text || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (!clean) return { ok: false, reason: isEn ? 'Please enter a message first' : '请先输入留言内容哦！' };
    if (Filter) {
      const checked = Filter.filterChatText(clean, { maxLen: 120, ownUniqueId: state.uniqueId });
      if (!checked.ok) return { ok: false, reason: mapFriendsError(checked.code, isEn) };
      clean = checked.text;
    }
    const r = await friendsFetchJson('/api/cottage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'message',
        targetHandle: state.publicHandle,
        authorHandle: state.publicHandle,
        parentId: (opts && opts.parentId) || '',
        replyToNickname: (opts && opts.replyToNickname) || '',
        content: clean
      })
    });
    if (r.offline) return postMyCottageMessage(text, opts);
    if (!r.ok || !r.data || !r.data.ok) {
      return { ok: false, reason: mapFriendsError((r.data && r.data.error) || '', isEn) };
    }
    await fetchMyCottageGuestbookAsync(true);
    return { ok: true, message: r.data.message };
  }

  async function deleteMyCottageMessageAsync(messageId) {
    ensureSocialContainers();
    if (!isCloudFriendsActive()) return deleteMyCottageMessage(messageId);
    const r = await friendsFetchJson('/api/cottage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_message', messageId, requesterHandle: state.publicHandle })
    });
    if (r.offline) return deleteMyCottageMessage(messageId);
    if (r.ok && r.data && r.data.ok) {
      await fetchMyCottageGuestbookAsync(true);
      return true;
    }
    return false;
  }

  function getFriendCottageMessages(targetHandle) {
    ensureSocialContainers();
    const h = String(targetHandle || '').trim();
    const myFriendSet = new Set(getFriendsList().map((f) => f && f.publicHandle).filter(Boolean));
    const isFriendWithHost = Boolean(h && myFriendSet.has(h));

    if (isCloudFriendsActive()) {
      const cached = onlineCottageCache.get(h);
      if (cached && cached.status === 'ready' && cached.data) {
        const rawMsgs = Array.isArray(cached.data.messages) ? cached.data.messages : [];
        const annotated = rawMsgs.map((m) => Object.assign({}, m, {
          parentId: m.parentId || '',
          replyToNickname: m.replyToNickname || '',
          relation: m.authorHandle === state.publicHandle ? 'self' : (m.authorHandle === h ? 'host' : 'mutual')
        }));
        annotated.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        return {
          messages: annotated,
          isFriendWithHost: Boolean(cached.data.isFriendWithHost || isFriendWithHost)
        };
      }
      return { messages: [], isFriendWithHost };
    }

    if (!h || !isFriendWithHost) {
      return { messages: [], isFriendWithHost: false };
    }

    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const sim = sims.find((s) => s.publicHandle === h);
    const seedList = (sim && sim.cottage && Array.isArray(sim.cottage.guestbook))
      ? sim.cottage.guestbook.map((g) => ({
          id: g.id,
          parentId: g.parentId || '',
          replyToNickname: g.replyToNickname || '',
          authorHandle: g.authorHandle,
          authorNickname: g.authorNickname,
          authorLevel: g.authorLevel || 1,
          text: g.text,
          textEn: g.textEn || '',
          createdAt: SIM_GARDEN_SESSION_ANCHOR - Math.round((Number(g.agoHours) || 1) * 3600000)
        }))
      : [];

    const userList = Array.isArray(state.cottage.friendGuestbooks[h]) ? state.cottage.friendGuestbooks[h] : [];
    const merged = [...userList, ...seedList];
    const visibleRaw = [];
    const seen = new Set();
    for (const m of merged) {
      if (!m || !m.id || seen.has(m.id)) continue;
      seen.add(m.id);
      const isSelf = m.authorHandle === state.publicHandle;
      const isHost = m.authorHandle === h;
      const isMutual = myFriendSet.has(m.authorHandle);
      // Strict privacy: non-friends' messages are NEVER exposed.
      if (!isSelf && !isHost && !isMutual) continue;
      visibleRaw.push(Object.assign({}, m, {
        parentId: m.parentId || '',
        replyToNickname: m.replyToNickname || '',
        relation: isSelf ? 'self' : (isHost ? 'host' : 'mutual')
      }));
    }
    const visibleRootIds = new Set(visibleRaw.filter((m) => !m.parentId).map((m) => m.id));
    const visible = visibleRaw.filter((m) => !m.parentId || visibleRootIds.has(m.parentId));
    visible.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return { messages: visible, isFriendWithHost: true };
  }

  function postFriendCottageMessage(targetHandle, text, opts) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const h = String(targetHandle || '').trim();
    const isFriendWithHost = Boolean(h && (state.friends || []).some((f) => f && f.publicHandle === h));
    if (!h || !isFriendWithHost) {
      return { ok: false, reason: isEn ? 'Add as mutual friends first to leave a message!' : '请先互加好友再来给 Ta 留言哦！' };
    }
    const clean = String(text || '').replace(/[\r\n\t]+/g, ' ').replace(/[\x00-\x1f]/g, '').trim().slice(0, 120);
    if (!clean) {
      return { ok: false, reason: isEn ? 'Please enter a message first' : '请先输入留言内容哦！' };
    }
    if (!Array.isArray(state.cottage.friendGuestbooks[h])) {
      state.cottage.friendGuestbooks[h] = [];
    }
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const sim = sims.find((s) => s.publicHandle === h);
    const seedList = (sim && sim.cottage && Array.isArray(sim.cottage.guestbook)) ? sim.cottage.guestbook : [];
    const reqParentId = opts && opts.parentId ? String(opts.parentId).trim().slice(0, 48) : '';
    const parentId = reqParentId
      ? resolveGuestbookRootId([...state.cottage.friendGuestbooks[h], ...seedList], reqParentId)
      : '';
    const replyToNickname = (parentId && opts && opts.replyToNickname)
      ? String(opts.replyToNickname).trim().slice(0, 24)
      : '';
    const msg = {
      id: `gb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      parentId,
      replyToNickname,
      authorHandle: state.publicHandle,
      authorNickname: state.nickname,
      authorLevel: state.level || 1,
      text: clean,
      textEn: '',
      createdAt: Date.now()
    };
    state.cottage.friendGuestbooks[h].unshift(msg);
    if (state.cottage.friendGuestbooks[h].length > 80) state.cottage.friendGuestbooks[h].length = 80;
    commit(true);

    if (!isSyncFrozen() && !cloudDisabled && global.location && global.location.protocol !== 'file:' && typeof global.fetch === 'function') {
      try {
        global.fetch('/api/cottage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'message',
            targetHandle: h,
            parentId,
            replyToNickname,
            authorHandle: state.publicHandle,
            authorNickname: state.nickname,
            authorLevel: state.level || 1,
            content: clean
          })
        }).catch(() => {});
      } catch (_) {}
    }

    return { ok: true, message: Object.assign({}, msg, { relation: 'self' }) };
  }

  function deleteFriendCottageMessage(targetHandle, messageId) {
    ensureSocialContainers();
    const h = String(targetHandle || '').trim();
    const list = state.cottage.friendGuestbooks[h];
    if (!h || !Array.isArray(list) || !messageId) return false;
    const before = list.length;
    state.cottage.friendGuestbooks[h] = list.filter((m) => !(m && (m.id === messageId || m.parentId === messageId) && m.authorHandle === state.publicHandle));
    if (state.cottage.friendGuestbooks[h].length === before) return false;
    commit(true);
    return true;
  }

  async function postFriendCottageMessageAsync(targetHandle, text, opts) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const h = String(targetHandle || '').trim();
    if (!isCloudFriendsActive()) return postFriendCottageMessage(h, text, opts);
    const Filter = global.GHIBLI_RPG && global.GHIBLI_RPG.ChatFilter;
    let clean = String(text || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (!clean) return { ok: false, reason: isEn ? 'Please enter a message first' : '请先输入留言内容哦！' };
    if (Filter) {
      const checked = Filter.filterChatText(clean, { maxLen: 120, ownUniqueId: state.uniqueId });
      if (!checked.ok) return { ok: false, reason: mapFriendsError(checked.code, isEn) };
      clean = checked.text;
    }
    const r = await friendsFetchJson('/api/cottage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'message',
        targetHandle: h,
        parentId: (opts && opts.parentId) || '',
        replyToNickname: (opts && opts.replyToNickname) || '',
        authorHandle: state.publicHandle,
        authorNickname: state.nickname,
        authorLevel: state.level || 1,
        content: clean
      })
    });
    if (r.offline) return postFriendCottageMessage(h, text, opts);
    if (!r.ok || !r.data || !r.data.ok) {
      const code = r.data && r.data.error;
      if (code === 'MUTUAL_FRIENDS_ONLY') {
        return { ok: false, reason: isEn ? 'Add as mutual friends first to leave a message!' : '请先互加好友再来给 Ta 留言哦！' };
      }
      return { ok: false, reason: mapFriendsError(code || '', isEn) };
    }
    await fetchFriendCottageAsync(h, true);
    return { ok: true, message: Object.assign({}, r.data.message, { relation: 'self' }) };
  }

  async function deleteFriendCottageMessageAsync(targetHandle, messageId) {
    ensureSocialContainers();
    const h = String(targetHandle || '').trim();
    if (!isCloudFriendsActive()) return deleteFriendCottageMessage(h, messageId);
    const r = await friendsFetchJson('/api/cottage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_message', messageId, requesterHandle: state.publicHandle })
    });
    if (r.offline) return deleteFriendCottageMessage(h, messageId);
    if (r.ok && r.data && r.data.ok) {
      await fetchFriendCottageAsync(h, true);
      return true;
    }
    return false;
  }

  const SIM_GARDEN_SESSION_ANCHOR = Date.now();

  function getFriendStealDailyQuota() {
    ensureSocialContainers();
    const bd = getByData();
    const rules = (bd && bd.FRIEND_STEAL_RULES) || { dailyCrystalLimit: 1, dailyHerbLimit: 1 };
    const today = getLocalDateKey();
    if (state.backyard.friendStealDailyDate !== today) {
      state.backyard.friendStealDailyDate = today;
      state.backyard.friendStealCrystalUsed = 0;
      state.backyard.friendStealHerbUsed = 0;
    }
    const crystalLimit = Math.max(1, Number(rules.dailyCrystalLimit) || 1);
    const herbLimit = Math.max(1, Number(rules.dailyHerbLimit) || 1);
    const crystalUsed = Math.max(0, Math.floor(Number(state.backyard.friendStealCrystalUsed) || 0));
    const herbUsed = Math.max(0, Math.floor(Number(state.backyard.friendStealHerbUsed) || 0));
    return {
      date: today,
      perPlotDailyLimit: Math.max(1, Number(rules.perPlotDailyLimit) || 1),
      crystalUsed,
      crystalLimit,
      crystalRemaining: Math.max(0, crystalLimit - crystalUsed),
      herbUsed,
      herbLimit,
      herbRemaining: Math.max(0, herbLimit - herbUsed)
    };
  }

  function buildFriendPlotView(publicHandle, zone, slotIdx, rawSlot, owned, today, nowMs, opts = {}) {
    if (slotIdx >= owned) return { slotIdx, status: 'locked' };
    if (!rawSlot || !rawSlot.cropId) return { slotIdx, status: 'empty' };
    const bd = getByData();
    const crop = zone === 'crystal'
      ? (bd && bd.getCrystalCropDef && bd.getCrystalCropDef(rawSlot.cropId))
      : (bd && bd.getHerbCropDef && bd.getHerbCropDef(rawSlot.cropId));
    const durationMs = Math.max(60000, Number(rawSlot.durationMs) || (crop && crop.durationMs) || (zone === 'crystal' ? 24 * 3600000 : 8 * 3600000));
    const hourMs = (bd && bd.HOUR_MS) || 3600000;
    let plantedAt = Number(rawSlot.plantedAt) || 0;
    if (!plantedAt) {
      if (rawSlot.maturedAgoHours !== undefined) {
        plantedAt = SIM_GARDEN_SESSION_ANCHOR - durationMs - Number(rawSlot.maturedAgoHours) * hourMs;
      } else if (rawSlot.remainingGrowHours !== undefined) {
        plantedAt = SIM_GARDEN_SESSION_ANCHOR - Math.max(0, durationMs - Number(rawSlot.remainingGrowHours) * hourMs);
      } else {
        plantedAt = SIM_GARDEN_SESSION_ANCHOR - durationMs - 3 * hourMs;
      }
    }
    const origQty = Math.max(1, Math.floor(Number(rawSlot.qty) || 1));
    const baseStolen = Math.max(0, Math.floor(Number(rawSlot.stolenCount) || 0));
    const baseStolenBy = Array.isArray(rawSlot.stolenBy) ? rawSlot.stolenBy.map((x) => String(x || '').trim()).filter(Boolean) : [];
    let stolenCount;
    let mySteal;
    let stolenBy = baseStolenBy.slice();
    if (opts && opts.isOnline) {
      stolenCount = baseStolen;
      mySteal = opts.mySteal ? 1 : 0;
    } else {
      const stealKey = `batch:${publicHandle}:${zone}:${slotIdx}:${Math.floor(plantedAt)}`;
      mySteal = Math.max(0, Math.floor(Number((state.backyard.simFriendSteals && state.backyard.simFriendSteals[stealKey]) || 0)));
      stolenCount = baseStolen + mySteal;
      if (mySteal > 0) {
        const myName = String(state.nickname || 'Traveler').trim();
        if (myName && stolenBy.length < stolenCount) {
          stolenBy.push(myName);
        }
      }
    }
    const minKeep = Math.ceil(origQty * 0.5);
    const maxStealable = Math.max(0, origQty - minKeep);
    const remainingQty = Math.max(minKeep, origQty - stolenCount);
    const delayMs = (bd && bd.FRIEND_STEAL_RULES && bd.FRIEND_STEAL_RULES.delayAfterMatureMs) || (2 * hourMs);
    const elapsed = Math.max(0, nowMs - plantedAt);
    const spoilAt = durationMs * 2;
    const stealOpenAt = durationMs + delayMs;

    let status = 'stealable';
    if (elapsed > spoilAt) status = 'spoiled';
    else if (elapsed < durationMs) status = 'growing';
    else if (elapsed < stealOpenAt) status = 'protect_2h';
    else if (stolenCount >= maxStealable) status = 'protected_50';
    else if (mySteal > 0) status = 'already_stole_plot';

    return {
      slotIdx,
      zone,
      cropId: rawSlot.cropId,
      crop,
      origQty,
      stolenCount,
      stolenBy,
      remainingQty,
      minKeep,
      maxStealable,
      mySteal,
      plantedAt,
      durationMs,
      status,
      remainingGrowMs: Math.max(0, durationMs - elapsed),
      stealOpenInMs: Math.max(0, stealOpenAt - elapsed),
      spoilRemainingMs: Math.max(0, spoilAt - elapsed)
    };
  }

  function getFriendBackyardStatus(publicHandle) {
    if (!isCloudFriendsActive()) return getFriendBackyard(publicHandle) ? 'ready' : 'error';
    const entry = onlineBackyardCache.get(publicHandle);
    return entry ? entry.status : 'idle';
  }

  function getFriendBackyardMeta(publicHandle) {
    if (!isCloudFriendsActive()) {
      return {
        status: getFriendBackyard(publicHandle) ? 'ready' : 'error',
        fetchedAt: Date.now(),
        error: '',
        permanent: false,
        refreshing: false,
        isStale: false
      };
    }
    const entry = onlineBackyardCache.get(publicHandle);
    if (!entry) {
      return { status: 'idle', fetchedAt: 0, error: '', permanent: false, refreshing: false, isStale: true };
    }
    const fetchedAt = Number(entry.fetchedAt) || 0;
    return {
      status: entry.status,
      fetchedAt,
      error: entry.error || '',
      permanent: Boolean(entry.permanent),
      refreshing: Boolean(entry.refreshing || entry.inflight),
      isStale: entry.status === 'ready' && (Date.now() - fetchedAt) >= FRIEND_BACKYARD_TTL_MS
    };
  }

  async function fetchFriendBackyardAsync(publicHandle, force = false) {
    ensureSocialContainers();
    const h = String(publicHandle || '').trim();
    if (!h) return { ok: false, error: 'MISSING_HANDLE' };
    if (!isCloudFriendsActive()) {
      const local = getFriendBackyard(h);
      return local ? { ok: true, garden: local } : { ok: false, error: 'NOT_FOUND' };
    }
    const existing = onlineBackyardCache.get(h);
    const now = Date.now();
    if (!force && existing && existing.status === 'ready' && (now - existing.fetchedAt) < FRIEND_BACKYARD_TTL_MS) {
      return { ok: true, data: existing.data };
    }
    if (!force && existing && existing.status === 'error' && !existing.permanent && (now - existing.fetchedAt) < FRIEND_BACKYARD_ERROR_COOLDOWN_MS) {
      return { ok: false, error: existing.error || 'ERROR' };
    }
    if (existing && existing.inflight) return existing.inflight;

    const hasPrevData = Boolean(existing && existing.data && existing.data.gardenView);
    const prevData = hasPrevData ? existing.data : null;
    const prevFetchedAt = hasPrevData ? (Number(existing.fetchedAt) || 0) : 0;

    const nextEntry = {
      status: hasPrevData ? 'ready' : 'loading',
      data: prevData,
      error: '',
      permanent: false,
      fetchedAt: prevFetchedAt,
      refreshing: true,
      inflight: null
    };
    onlineBackyardCache.set(h, nextEntry);

    const inflight = (async () => {
      const r = await friendsFetchJson(`/api/backyard-visit?visit=${encodeURIComponent(h)}`, { method: 'GET' });
      if (r.offline) {
        onlineBackyardCache.delete(h);
        const local = getFriendBackyard(h);
        return local ? { ok: true, garden: local } : { ok: false, error: 'NOT_FOUND' };
      }
      if (r.ok && r.data && r.data.ok && r.data.gardenView) {
        onlineBackyardCache.set(h, {
          status: 'ready',
          data: r.data,
          error: '',
          permanent: false,
          fetchedAt: Date.now(),
          refreshing: false,
          inflight: null
        });
        notify();
        return { ok: true, data: r.data };
      }
      const errCode = (r.data && r.data.error) || (r.networkError ? 'NETWORK_ERROR' : 'ERROR');
      const permanent = r.status === 403 || r.status === 404;
      if (hasPrevData && !permanent) {
        onlineBackyardCache.set(h, {
          status: 'ready',
          data: prevData,
          error: errCode,
          permanent: false,
          fetchedAt: Date.now(),
          refreshing: false,
          inflight: null
        });
      } else {
        onlineBackyardCache.set(h, {
          status: 'error',
          data: null,
          error: errCode,
          permanent,
          fetchedAt: Date.now(),
          refreshing: false,
          inflight: null
        });
      }
      notify();
      return { ok: false, error: errCode };
    })();

    nextEntry.inflight = inflight;
    return inflight;
  }

  function getFriendBackyard(publicHandle, nowMs = Date.now()) {
    ensureSocialContainers();
    if (isCloudFriendsActive()) {
      const entry = onlineBackyardCache.get(publicHandle);
      if (!entry || entry.status !== 'ready' || !entry.data || !entry.data.gardenView) return null;
      const gv = entry.data.gardenView;
      const quota = entry.data.quota || getFriendStealDailyQuota();
      const mySteals = Array.isArray(entry.data.mySteals) ? entry.data.mySteals : [];
      const myStealSet = new Set(mySteals.map((s) => `${s.zone}:${s.slotIdx}:${s.plantedAt}`));
      const cPlots = Math.max(0, Math.min(5, Math.floor(Number(gv.crystalPlots) || 0)));
      const hPlots = Math.max(0, Math.min(5, Math.floor(Number(gv.herbPlots) || 0)));
      const crystalSlots = [];
      const herbSlots = [];
      for (let i = 0; i < 5; i++) {
        const cRaw = (gv.crystalSlots || [])[i];
        const hRaw = (gv.herbSlots || [])[i];
        const cMy = Boolean(cRaw && myStealSet.has(`crystal:${i}:${Number(cRaw.plantedAt) || 0}`));
        const hMy = Boolean(hRaw && myStealSet.has(`herb:${i}:${Number(hRaw.plantedAt) || 0}`));
        crystalSlots.push(buildFriendPlotView(gv.publicHandle, 'crystal', i, cRaw, cPlots, quota.date, nowMs, { isOnline: true, mySteal: cMy }));
        herbSlots.push(buildFriendPlotView(gv.publicHandle, 'herb', i, hRaw, hPlots, quota.date, nowMs, { isOnline: true, mySteal: hMy }));
      }
      return {
        publicHandle: gv.publicHandle,
        nickname: gv.nickname,
        level: gv.level,
        crystalPlots: cPlots,
        herbPlots: hPlots,
        crystalSlots,
        herbSlots,
        quota
      };
    }

    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const sim = sims.find((s) => s.publicHandle === publicHandle);
    if (!sim || !sim.backyard) return null;
    const quota = getFriendStealDailyQuota();
    const by = sim.backyard;
    const cPlots = Math.max(0, Math.min(5, Math.floor(Number(by.crystalPlots) || 0)));
    const hPlots = Math.max(0, Math.min(5, Math.floor(Number(by.herbPlots) || 0)));
    const crystalSlots = [];
    const herbSlots = [];
    for (let i = 0; i < 5; i++) {
      crystalSlots.push(buildFriendPlotView(sim.publicHandle, 'crystal', i, (by.crystalSlots || [])[i], cPlots, quota.date, nowMs));
      herbSlots.push(buildFriendPlotView(sim.publicHandle, 'herb', i, (by.herbSlots || [])[i], hPlots, quota.date, nowMs));
    }
    return {
      publicHandle: sim.publicHandle,
      nickname: sim.nickname,
      level: sim.level,
      crystalPlots: cPlots,
      herbPlots: hPlots,
      crystalSlots,
      herbSlots,
      quota
    };
  }

  async function stealFromFriendGardenAsync(publicHandle, zone, slotIdx) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (!isCloudFriendsActive()) {
      return stealFromFriendGarden(publicHandle, zone, slotIdx);
    }
    const r = await friendsFetchJson('/api/backyard-visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerHandle: publicHandle, zone, slotIdx })
    });
    if (r.offline) return stealFromFriendGarden(publicHandle, zone, slotIdx);
    if (!r.ok || !r.data || !r.data.ok) {
      const code = r.data && r.data.error;
      const errMap = {
        PROTECT_2H: isEn ? 'This plot matured less than 2 hours ago — wait for the 2h grace period!' : '这块地刚成熟不久，需等种植完成满 2 小时后才能串门采摘哦！',
        PROTECTED_50_PERCENT: isEn ? '💛 Reached 50% Friend Protection Limit!' : '💛 这块地的产量已被采摘至 50% 好友守护线啦，留一半给好朋友吧！',
        ALREADY_STOLE_PLOT: isEn ? 'You already picked from this batch on this plot — come back when your friend plants a new batch!' : '你已经从这块地这一批作物采过 1 份啦，等好友种下一批再来串门吧！',
        DAILY_LIMIT_REACHED: isEn ? 'You already picked from this batch on this plot — come back when your friend plants a new batch!' : '你已经从这块地这一批作物采过 1 份啦，等好友种下一批再来串门吧！',
        STILL_GROWING: isEn ? 'Still growing — come back 2 hours after maturity!' : '作物还在生长中，需等成熟满 2 小时后才能采摘哦！',
        SPOILED: isEn ? 'This crop has expired/reset.' : '这块地已经逾期重置啦！',
        MUTUAL_FRIENDS_ONLY: isEn ? 'Mutual friends only!' : '仅限互为好友才可以串门采摘哦！'
      };
      await fetchFriendBackyardAsync(publicHandle, true).catch(() => {});
      return { ok: false, code, reason: errMap[code] || (isEn ? 'Could not pick from this plot.' : '暂时无法采摘该地块。') };
    }

    const cropId = r.data.cropId;
    state.inventory[cropId] = (state.inventory[cropId] || 0) + 1;
    if (zone === 'crystal') {
      markItemUnsortedIfNonHerb(cropId);
    } else {
      state.battleStats.totalHerbs = (state.battleStats.totalHerbs || 0) + 1;
    }
    if (r.data.gardenView) {
      onlineBackyardCache.set(publicHandle, {
        status: 'ready',
        data: { ok: true, gardenView: r.data.gardenView, quota: r.data.quota, mySteals: r.data.mySteals || [] },
        error: '',
        permanent: false,
        fetchedAt: Date.now(),
        refreshing: false,
        inflight: null
      });
    }
    commit(true);
    syncToCloud().catch(() => {});

    const bd = getByData();
    const crop = zone === 'crystal'
      ? (bd && bd.getCrystalCropDef && bd.getCrystalCropDef(cropId))
      : (bd && bd.getHerbCropDef && bd.getHerbCropDef(cropId));
    const itemDef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS && global.GHIBLI_RPG.DATA.ITEMS[cropId];
    return {
      ok: true,
      zone,
      cropId,
      crop,
      item: itemDef,
      qty: 1,
      friendNickname: (r.data.gardenView && r.data.gardenView.nickname) || '',
      remainingQty: r.data.remainingQty,
      hitFiftyAfter: Boolean(r.data.reachedFiftyFloor),
      quota: r.data.quota
    };
  }

  function stealFromFriendGarden(publicHandle, zone, slotIdx, nowMs = Date.now()) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (zone !== 'crystal' && zone !== 'herb') {
      return { ok: false, reason: isEn ? 'Only Crystal & Herb plots can be visited.' : '仅可前往晶石园与草药园串门采摘。' };
    }
    if (!state.friends.some((f) => f.publicHandle === publicHandle)) {
      return { ok: false, reason: isEn ? 'Add this friend first before visiting their garden!' : '需先成为好友，才可以互相串门采摘哦！' };
    }
    const garden = getFriendBackyard(publicHandle, nowMs);
    if (!garden) {
      return { ok: false, reason: isEn ? 'Friend backyard not found.' : '未找到好友的后花园档案。' };
    }
    const slots = zone === 'crystal' ? garden.crystalSlots : garden.herbSlots;
    const slot = slots[slotIdx];
    if (!slot || slot.status === 'locked' || slot.status === 'empty') {
      return { ok: false, reason: isEn ? 'Nothing planted in this plot.' : '这块地还是空的，没有作物可采。' };
    }
    if (slot.status === 'spoiled') {
      return { ok: false, reason: isEn ? 'This crop has already expired/reset.' : '这块地已经逾期重置啦，下次早点来串门吧！' };
    }
    if (slot.status === 'growing') {
      return { ok: false, reason: isEn ? 'Still growing — come back 2 hours after maturity!' : '作物还在生长中，需等成熟满 2 小时后才能采摘哦！' };
    }
    if (slot.status === 'protect_2h') {
      return {
        ok: false,
        code: 'PROTECT_2H',
        reason: isEn
          ? 'This plot matured less than 2 hours ago — come back after the 2h grace period!'
          : '这块地刚成熟不久，需等种植完成满 2 小时后才能串门采摘哦！'
      };
    }
    if (slot.status === 'protected_50') {
      return {
        ok: false,
        code: 'PROTECTED_50',
        reason: isEn
          ? '💛 This plot has reached the 50% Friend Protection Limit! Leave the rest for your friend to harvest!'
          : '💛 这块地的产量已被采摘至 50% 好友守护线啦，留一半给好朋友自己收吧，不能再偷咯~'
      };
    }
    if (slot.status === 'already_stole_plot') {
      return {
        ok: false,
        code: 'ALREADY_STOLE_PLOT',
        reason: isEn ? 'You already picked from this batch on this plot — come back when your friend plants a new batch!' : '你已经从这块地这一批作物采过 1 份啦，等好友种下一批再来串门吧！'
      };
    }
    const quota = getFriendStealDailyQuota();

    state.inventory[slot.cropId] = (state.inventory[slot.cropId] || 0) + 1;
    if (zone === 'crystal') {
      markItemUnsortedIfNonHerb(slot.cropId);
      state.backyard.friendStealCrystalUsed = quota.crystalUsed + 1;
    } else {
      state.battleStats.totalHerbs = (state.battleStats.totalHerbs || 0) + 1;
      state.backyard.friendStealHerbUsed = quota.herbUsed + 1;
    }
    state.backyard.friendStealDailyDate = quota.date;
    const stealKey = `batch:${publicHandle}:${zone}:${slotIdx}:${Math.floor(slot.plantedAt || 0)}`;
    state.backyard.simFriendSteals[stealKey] = 1;
    commit(true);

    const hitFiftyAfter = (slot.stolenCount + 1) >= slot.maxStealable;
    const itemDef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS && global.GHIBLI_RPG.DATA.ITEMS[slot.cropId];
    return {
      ok: true,
      zone,
      cropId: slot.cropId,
      crop: slot.crop,
      item: itemDef,
      qty: 1,
      friendNickname: garden.nickname,
      remainingQty: slot.remainingQty - 1,
      hitFiftyAfter,
      quota: getFriendStealDailyQuota()
    };
  }

  function reset() {
    if (!IS_OFFLINE_LOCAL) return getState();
    state = createDefaultState(state.playerId, state.uniqueId, state.publicHandle);
    commit(true);
    return getState();
  }

  function getOrCreateDisplaySid() {
    try {
      const existing = global.sessionStorage ? global.sessionStorage.getItem(DISPLAY_SID_KEY) : '';
      if (existing && /^[a-z0-9]{6,16}$/i.test(existing)) return existing;
    } catch (_) {}
    let sid = '';
    try {
      if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(6);
        global.crypto.getRandomValues(bytes);
        sid = Array.from(bytes, (b) => (b % 36).toString(36)).join('').slice(0, 8);
      }
    } catch (_) {}
    if (!sid || sid.length < 6) {
      sid = (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(0, 8) || 'emi00001';
    }
    try {
      if (global.sessionStorage) global.sessionStorage.setItem(DISPLAY_SID_KEY, sid);
    } catch (_) {}
    return sid;
  }

  function syncDisplayUrlParams(opts = {}) {
    if (!global.location || global.location.protocol === 'file:') return;
    if (!global.history || typeof global.history.replaceState !== 'function') return;
    const pathname = String(global.location.pathname || '');
    if (/^\/admin(\.html)?\/?$/i.test(pathname)) return;
    const isIndex = pathname === '/' || /^\/index(\.html)?\/?$/i.test(pathname);
    if (isIndex && opts.authenticated !== true) {
      let hasSid = false;
      try {
        hasSid = Boolean(global.sessionStorage && global.sessionStorage.getItem(DISPLAY_SID_KEY));
      } catch (_) {}
      if (!hasSid) return;
    }
    const nick = String((opts.nickname || state.nickname || '')).trim().slice(0, 16);
    if (!nick) return;
    const sid = getOrCreateDisplaySid();
    try {
      const u = new URL(global.location.href);
      if (opts.clearAuth) u.searchParams.delete('auth');
      u.searchParams.set('u', nick);
      u.searchParams.set('sid', sid);
      const nextRel = u.pathname + u.search + u.hash;
      const curRel = global.location.pathname + global.location.search + global.location.hash;
      if (nextRel !== curRel) {
        global.history.replaceState(null, '', nextRel);
      }
    } catch (_) {}
  }

  function applyAuthenticatedAccount(account) {
    if (!account || !account.playerId) return getState();
    sessionEvicted = false;
    const targetRoom = String(account.roomCode || 'wind-valley').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'wind-valley';
    setActiveRoomKey(targetRoom);

    const switched = state.playerId !== account.playerId || state.roomCode !== targetRoom;
    if (switched) {
      hasPendingCloudSync = false;
      clearLocalSyncPending();
      clearTimeout(syncTimer);
      syncTimer = null;
      clearCloudRetry();
      resetSocialCaches();
      try {
        if (global.sessionStorage) global.sessionStorage.removeItem(VO_COLLAPSED_SESSION_KEY);
      } catch (_) {}
      let restored = null;
      try {
        const txt = localStorage.getItem(activeStorageKey);
        if (txt) {
          const parsed = JSON.parse(txt);
          if (parsed && parsed.playerId === account.playerId && (parsed.roomCode || 'wind-valley') === targetRoom) {
            restored = normalizeState(parsed);
          }
        }
      } catch (_) {}
      state = restored || createDefaultState(
        account.playerId,
        account.uniqueId || generateUniqueId(),
        account.publicHandle || generatePublicHandle()
      );
      if (restored) {
        persistLastGender(state.playerGender);
      } else {
        const remembered = readLastGender();
        if (remembered) {
          state.playerGender = remembered;
          state.avatarId = getDefaultAvatarForGender(remembered);
        }
      }
    }
    state.playerId = String(account.playerId);
    state.roomCode = targetRoom;
    if (account.nickname) state.nickname = String(account.nickname).slice(0, 16);
    if (account.uniqueId) state.uniqueId = String(account.uniqueId);
    if (account.publicHandle) state.publicHandle = String(account.publicHandle);
    const accAge = normalizePlayerAge(account.playerAge);
    if (accAge !== null && !hasPendingCloudSync) state.playerAge = accAge;
    const accGender = normalizePlayerGender(account.playerGender);
    if (accGender !== null) {
      state.playerGender = accGender;
      applyGenderAvatarDefault(accGender);
      persistLastGender(accGender);
    }
    saveToLocal(state);
    notify();
    syncDisplayUrlParams({ authenticated: true, clearAuth: true, nickname: state.nickname });
    if (!cloudDisabled) {
      syncFromCloud(false);
    }
    return getState();
  }

  function clearLocalSessionForLogout() {
    hasPendingCloudSync = false;
    clearLocalSyncPending();
    clearTimeout(syncTimer);
    syncTimer = null;
    clearCloudRetry();
    resetSocialCaches();
    try {
      if (localStorage.getItem(activeStorageKey)) {
        persistLastGender(getPlayerGender());
      }
      localStorage.removeItem(activeStorageKey);
    } catch (_) {}
    try {
      if (global.sessionStorage) {
        global.sessionStorage.removeItem(DISPLAY_SID_KEY);
        global.sessionStorage.removeItem(ACTIVE_ROOM_KEY);
        global.sessionStorage.removeItem(VO_COLLAPSED_SESSION_KEY);
      }
    } catch (_) {}
    setActiveRoomKey('wind-valley');
    state = createDefaultState();
    const remembered = readLastGender();
    if (remembered) {
      state.playerGender = remembered;
      state.avatarId = getDefaultAvatarForGender(remembered);
    }
    cloudStatus = 'offline-local';
    notify();
    return getState();
  }

  function buildCloudPayload() {
    const activeHerbRespawns = sanitizeHerbRespawns(state.herbRespawns, Date.now());
    return Object.assign({}, state, {
      herbRespawns: activeHerbRespawns,
      battleStats: Object.assign({}, state.battleStats || {}, {
        playerAge: state.playerAge,
        playerGender: getPlayerGender(),
        avatarId: state.avatarId,
        avatarExplicitlyChosen: Boolean(state.avatarExplicitlyChosen),
        ownedEquip: state.ownedEquip,
        spareEquipCounts: state.spareEquipCounts,
        equipped: state.equipped,
        skillLevels: state.skillLevels,
        unlockedSkills: state.unlockedSkills,
        equipRefines: state.equipRefines,
        bossClears: state.bossClears,
        onboarding: state.onboarding,
        npcStages: state.npcStages,
        seenOpenings: state.seenOpenings,
        visitedWorlds: state.visitedWorlds,
        empathyCalms: state.empathyCalms,
        herbRespawns: activeHerbRespawns,
        cyberStory: state.cyberStory,
        marsStory: state.marsStory,
        celestialStory: state.celestialStory,
        vanGoghStory: state.vanGoghStory,
        dragonStory: state.dragonStory,
        crystalStory: state.crystalStory,
        habitState: state.habitState,
        uniqueId: state.uniqueId,
        publicHandle: state.publicHandle,
        backyard: state.backyard,
        cottage: state.cottage,
        bazaar: state.bazaar,
        friends: state.friends
      }),
      uniqueId: state.uniqueId,
      publicHandle: state.publicHandle,
      backyard: state.backyard,
      cottage: state.cottage
    });
  }

  let activeSyncPushPromise = null;
  let activeSyncPushRev = -1;

  async function syncToCloud() {
    if (isSyncFrozen() || cloudDisabled || typeof fetch !== 'function') {
      return {
        ok: false,
        status: tabSuperseded ? 'tab-superseded' : (sessionEvicted ? 'kicked' : cloudStatus)
      };
    }
    if (activeSyncPushPromise) {
      const inFlightRev = activeSyncPushRev;
      const targetRev = localStateRevision;
      const prevRes = await activeSyncPushPromise;
      if (localStateRevision <= inFlightRev || !hasPendingCloudSync) {
        return prevRes;
      }
      if (targetRev > inFlightRev && prevRes && prevRes.ok) {
        return syncToCloud();
      }
      return prevRes;
    }
    clearTimeout(syncTimer);
    syncTimer = null;
    const sentRev = localStateRevision;
    activeSyncPushRev = sentRev;
    cloudStatus = 'syncing';
    notify();
    const run = (async () => {
      try {
        const payload = buildCloudPayload();
        const res = await fetchWithTimeout('/api/player', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(payload)
        }, 12000);
        if (!res.ok) {
          if (res.status === 401 && typeof global.location !== 'undefined') {
            const errData = await res.json().catch(() => null);
            if (errData && errData.error === 'SESSION_REPLACED') {
              handleSessionReplacedRedirect('kicked');
              return { ok: false, status: 'kicked' };
            }
            const pn = String(global.location.pathname || '');
            if (pn !== '/' && !/^\/(index|admin)(\.html)?\/?$/i.test(pn)) {
              handleSessionExpiredRedirect();
              return { ok: false, status: 'expired' };
            }
          }
          if (res.status === 403) {
            const errData = await res.json().catch(() => null);
            if (errData && errData.error === 'ANTI_ADDICTION_COOLDOWN') {
              handleAntiAddictionRedirect(errData.cooldownUntil);
              return { ok: false, status: 'anti_addiction' };
            }
          }
          if (res.status === 400) {
            const errData = await res.json().catch(() => null);
            if (errData && errData.error === 'INVALID_NICKNAME') {
              hasPendingCloudSync = false;
              clearLocalSyncPending();
              clearCloudRetry();
              cloudStatus = 'rejected';
              notify();
              return { ok: false, status: 'invalid_nickname', message: errData.message || '' };
            }
          }
          if (res.status === 404 || res.status === 405) {
            cloudDisabled = true;
            clearLocalSyncPending();
            clearCloudRetry();
            cloudStatus = 'offline-local';
            notify();
            return { ok: false, status: cloudStatus };
          }
          if (res.status === 409) {
            const errData = await res.json().catch(() => null);
            hasPendingCloudSync = false;
            clearLocalSyncPending();
            clearCloudRetry();
            cloudStatus = 'rejected';
            notify();
            return { ok: false, status: 'nickname_taken', message: (errData && errData.message) || '' };
          }
          if (res.status === 422) {
            const errData = await res.json().catch(() => null);
            if (typeof console !== 'undefined' && console.warn) {
              console.warn('[PlayerStore] Cloud save rejected (422):', (errData && errData.reason) || errData);
            }
            hasPendingCloudSync = false;
            clearLocalSyncPending();
            clearCloudRetry();
            cloudStatus = 'rejected';
            notify();
            await syncFromCloud(true);
            return { ok: false, status: 'rejected', reason: (errData && errData.reason) || '' };
          }
          hasPendingCloudSync = true;
          cloudStatus = 'reconnecting';
          notify();
          scheduleCloudRetry('push');
          return { ok: false, status: cloudStatus };
        }
        const saveData = await res.json().catch(() => null);
        clearCloudRetry();
        const upToDate = (localStateRevision === sentRev);
        if (upToDate) {
          hasPendingCloudSync = false;
          clearLocalSyncPending();
          if (saveData && saveData.antiAddiction) {
            applyAntiAddictionSnapshot(saveData.antiAddiction);
          }
        } else {
          hasPendingCloudSync = true;
          if (saveData && saveData.antiAddiction) {
            applyAntiAddictionSnapshot(saveData.antiAddiction, { allowAgeOverwrite: false });
          }
          clearTimeout(syncTimer);
          syncTimer = setTimeout(() => { syncToCloud(); }, 500);
        }
        cloudStatus = 'synced';
        notify();
        return { ok: true, status: cloudStatus };
      } catch (_) {
        hasPendingCloudSync = true;
        cloudStatus = 'reconnecting';
        notify();
        scheduleCloudRetry('push');
        return { ok: false, status: cloudStatus };
      } finally {
        if (activeSyncPushPromise === run) {
          activeSyncPushPromise = null;
        }
      }
    })();
    activeSyncPushPromise = run;
    return run;
  }

  async function syncFromCloud(forceOverwrite = false) {
    if (isSyncFrozen() || cloudDisabled || typeof fetch !== 'function') {
      return {
        ok: false,
        status: tabSuperseded ? 'tab-superseded' : (sessionEvicted ? 'kicked' : cloudStatus)
      };
    }
    if (!forceOverwrite && !hasPendingCloudSync && hasRecentLocalSyncPending()) {
      hasPendingCloudSync = true;
      const pushRes = await syncToCloud();
      if (pushRes && pushRes.ok) {
        return { ok: true, status: cloudStatus, flushedPendingLocal: true };
      }
      return { ok: false, status: cloudStatus, pendingLocalPushFailed: true };
    }
    const startRev = localStateRevision;
    const prevCloudStatus = cloudStatus;
    cloudStatus = 'syncing';
    notify();
    try {
      const res = await fetchWithTimeout('/api/player?id=' + encodeURIComponent(state.playerId), {
        credentials: 'same-origin'
      }, 12000);
      if (!res.ok) {
        if (res.status === 401 && typeof global.location !== 'undefined') {
          const errData = await res.json().catch(() => null);
          if (errData && errData.error === 'SESSION_REPLACED') {
            handleSessionReplacedRedirect('kicked');
            return { ok: false, status: 'kicked' };
          }
          const pn = String(global.location.pathname || '');
          if (pn !== '/' && !/^\/(index|admin)(\.html)?\/?$/i.test(pn)) {
            handleSessionExpiredRedirect();
            return { ok: false, status: 'expired' };
          }
        }
        if (res.status === 403) {
          const errData = await res.json().catch(() => null);
          if (errData && errData.error === 'ANTI_ADDICTION_COOLDOWN') {
            handleAntiAddictionRedirect(errData.cooldownUntil);
            return { ok: false, status: 'anti_addiction' };
          }
        }
        if (res.status === 400) {
          const errData = await res.json().catch(() => null);
          if (errData && errData.error === 'INVALID_NICKNAME') {
            hasPendingCloudSync = false;
            clearCloudRetry();
            cloudStatus = 'rejected';
            notify();
            return { ok: false, status: 'invalid_nickname', message: errData.message || '' };
          }
        }
        if (res.status === 404 || res.status === 405) {
          cloudDisabled = true;
          clearCloudRetry();
          cloudStatus = 'offline-local';
          notify();
          return { ok: false, status: cloudStatus };
        }
        cloudStatus = 'reconnecting';
        notify();
        scheduleCloudRetry('pull');
        return { ok: false, status: cloudStatus };
      }
      const data = await res.json();
      clearCloudRetry();
      const remotePlayer = data && data.player;
      if (remotePlayer) {
        if (!forceOverwrite && (hasPendingCloudSync || localStateRevision !== startRev)) {
          cloudStatus = (prevCloudStatus === 'syncing' || prevCloudStatus === 'reconnecting') ? 'synced' : prevCloudStatus;
          notify();
          return { ok: true, status: cloudStatus, skippedStaleRemote: true };
        }
        if (remotePlayer.roomCode) {
          setActiveRoomKey(remotePlayer.roomCode);
        }
        const prevState = state;
        const nextState = normalizeState(remotePlayer);
        if (prevState && prevState.playerId === nextState.playerId && prevState.roomCode === nextState.roomCode && prevState.herbRespawns) {
          const activeLocalHerbs = sanitizeHerbRespawns(prevState.herbRespawns, Date.now());
          for (const [hk, hTs] of Object.entries(activeLocalHerbs)) {
            nextState.herbRespawns[hk] = Math.max(Number(nextState.herbRespawns[hk]) || 0, hTs);
          }
        }
        state = nextState;
        persistLastGender(state.playerGender);
        saveToLocal(state);
        syncDisplayUrlParams();
        hasPendingCloudSync = false;
        if (forceOverwrite) clearLocalSyncPending();
        cloudStatus = 'synced';
        reconcileValleyOnboardingRetroactive({ fromCloudSync: true });
        scheduleInviteUnlockCheck(650);
        maybeShowInviteeWelcomeBonus();
        if (isCloudFriendsActive() && !onlineFriendsCache.loaded) {
          setTimeout(() => { try { refreshFriendsAsync(false); } catch (_) {} }, 900);
        }
      } else {
        await syncToCloud();
        return { ok: true, status: cloudStatus };
      }
      cloudStatus = 'synced';
      notify();
      return { ok: true, status: cloudStatus };
    } catch (_) {
      cloudStatus = 'reconnecting';
      notify();
      scheduleCloudRetry('pull');
      return { ok: false, status: cloudStatus };
    }
  }

  function getCloudStatus() {
    return cloudStatus;
  }

  function getCounts() {
    const itemTotal = Object.values(state.inventory).reduce((a, b) => a + b, 0);
    return {
      itemKinds: Object.keys(state.inventory).length,
      itemTotal,
      clueCount: state.clues.length,
      npcDoneCount: Object.keys(state.completedNpcs).length
    };
  }

  function subscribe(fn) {
    if (typeof fn === 'function') subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('storage', (e) => {
      if (tabSuperseded) return;
      if (!e || e.key === activeStorageKey) reloadFromLocal();
    });
    global.addEventListener('pageshow', (e) => {
      if (tabSuperseded) return;
      if (e && e.persisted) reloadFromLocal();
    });
    global.addEventListener('online', () => {
      if (isSyncFrozen() || cloudDisabled) return;
      clearCloudRetry();
      if (hasPendingCloudSync) {
        syncToCloud().catch(() => {});
      } else if (cloudStatus === 'reconnecting') {
        syncFromCloud(false).catch(() => {});
      }
    });
    global.addEventListener('pagehide', () => {
      if (!isSyncFrozen() && hasPendingCloudSync && !cloudDisabled && typeof fetch === 'function') {
        hasPendingCloudSync = false;
        clearTimeout(syncTimer);
        try {
          fetch('/api/player', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            keepalive: true,
            body: JSON.stringify(buildCloudPayload())
          });
        } catch (_) {}
      }
    });
  }

  syncDisplayUrlParams();

  let sessionExpiresAt = 0;
  let sessionExpiryTimer = null;

  function handleSessionReplacedRedirect(reason = 'kicked') {
    if (cloudDisabled || !global.location) return;
    const pathname = String(global.location.pathname || '');
    const isAdmin = /^\/admin(\.html)?\/?$/i.test(pathname);
    if (isAdmin) return;
    sessionEvicted = true;
    hasPendingCloudSync = false;
    clearLocalSyncPending();
    clearTimeout(syncTimer);
    syncTimer = null;
    if (sessionExpiryTimer) {
      clearTimeout(sessionExpiryTimer);
      sessionExpiryTimer = null;
    }
    sessionExpiresAt = 0;
    clearLocalSessionForLogout();
    applyAntiAddictionSnapshot(null);
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      try {
        global.dispatchEvent(new global.CustomEvent('emi:session-replaced', { detail: { reason } }));
      } catch (_) {}
    }
    const isIndex = pathname === '/' || /^\/index(\.html)?\/?$/i.test(pathname);
    if (isIndex) {
      const AG = global.GHIBLI_RPG && global.GHIBLI_RPG.AuthGate;
      if (AG && typeof AG.showKickedNotice === 'function') {
        AG.showKickedNotice();
        return;
      }
    }
    global.location.href = '/?auth=kicked';
  }

  function handleSessionExpiredRedirect() {
    if (cloudDisabled || !global.location) return;
    const pathname = String(global.location.pathname || '');
    const isIndex = pathname === '/' || /^\/index(\.html)?\/?$/i.test(pathname);
    const isAdmin = /^\/admin(\.html)?\/?$/i.test(pathname);
    if (isIndex || isAdmin) return;
    sessionEvicted = true;
    hasPendingCloudSync = false;
    clearLocalSyncPending();
    clearTimeout(syncTimer);
    syncTimer = null;
    if (sessionExpiryTimer) {
      clearTimeout(sessionExpiryTimer);
      sessionExpiryTimer = null;
    }
    sessionExpiresAt = 0;
    clearLocalSessionForLogout();
    global.location.href = '/?auth=expired';
  }

  // Same-browser anti-multi-tab guard: newest tab claims leadership; older tabs pause sync & lock UI.
  const TAB_CHANNEL_NAME = 'emi_single_tab_v1';
  const TAB_LOCK_KEY = 'emi_active_tab_lock_v1';
  const TAB_ID = 'tab_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  let myClaimTs = 0;
  let tabBc = null;

  function isTabGuardEligible() {
    if (IS_OFFLINE_LOCAL) return false;
    if (typeof global.document === 'undefined' || !global.localStorage || !global.location) return false;
    try {
      if (global.self !== global.top) return false;
    } catch (_) {
      return false;
    }
    const pn = String(global.location.pathname || '');
    if (/^\/admin(\.html)?\/?$/i.test(pn)) return false;
    return true;
  }

  function getTabGuardLang() {
    try {
      const i18n = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
      if (i18n && typeof i18n.getLang === 'function') return i18n.getLang() === 'en' ? 'en' : 'zh';
    } catch (_) {}
    try {
      const stored = global.localStorage && global.localStorage.getItem('ghibli_valley_lang');
      if (stored === 'en' || stored === 'zh') return stored;
    } catch (_) {}
    try {
      const docLang = global.document && global.document.documentElement && global.document.documentElement.lang;
      if (docLang && /^en/i.test(docLang)) return 'en';
    } catch (_) {}
    return 'zh';
  }

  function renderTabSupersededOverlay() {
    const doc = global.document;
    if (!doc) return;
    if (!doc.body) {
      doc.addEventListener('DOMContentLoaded', renderTabSupersededOverlay, { once: true });
      return;
    }
    if (doc.getElementById('emi-multitab-overlay')) return;
    const isEnLang = getTabGuardLang() === 'en';
    const overlay = doc.createElement('div');
    overlay.id = 'emi-multitab-overlay';
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:100001',
      'background:radial-gradient(circle at 20% 15%, rgba(15,23,42,0.95), rgba(2,6,23,0.98))',
      'backdrop-filter:blur(10px)',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:20px 16px',
      'box-sizing:border-box',
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif',
      'color:#f1f5f9'
    ].join(';');

    const card = doc.createElement('div');
    card.style.cssText = [
      'width:100%',
      'max-width:440px',
      'background:rgba(15,23,42,0.96)',
      'border:1px solid rgba(251,191,36,0.45)',
      'border-radius:20px',
      'padding:24px 22px 20px',
      'box-shadow:0 24px 60px rgba(0,0,0,0.65)',
      'text-align:center'
    ].join(';');

    const title = doc.createElement('h2');
    title.style.cssText = 'margin:0 0 10px;font-size:20px;color:#fde68a;';
    title.textContent = isEnLang ? '🔒 Game Opened in Another Tab' : '🔒 已在另一个标签页打开游戏';

    const desc = doc.createElement('p');
    desc.style.cssText = 'margin:0 0 18px;font-size:13.5px;line-height:1.6;color:#cbd5e1;';
    desc.textContent = isEnLang
      ? 'Another tab of this game was opened in the same browser. To prevent save, gold, and equipment conflicts, syncing has been paused on this tab.'
      : '检测到你在同一浏览器中打开了新的游戏标签页。为避免存档、金币与装备数据互相覆盖，当前页面已自动暂停同步。';

    const btnTakeOver = doc.createElement('button');
    btnTakeOver.type = 'button';
    btnTakeOver.style.cssText = [
      'width:100%',
      'border:0',
      'border-radius:12px',
      'padding:11px 14px',
      'font-size:14px',
      'font-weight:700',
      'cursor:pointer',
      'background:linear-gradient(135deg,#fbbf24,#f59e0b)',
      'color:#1e1b0f',
      'margin-bottom:10px'
    ].join(';');
    btnTakeOver.textContent = isEnLang ? 'Take Over Here (Load Latest Save)' : '在此页继续游玩（同步最新存档）';
    btnTakeOver.addEventListener('click', () => {
      global.location.reload();
    });

    const btnHome = doc.createElement('button');
    btnHome.type = 'button';
    btnHome.style.cssText = [
      'width:100%',
      'border:1px solid rgba(148,163,184,0.32)',
      'background:rgba(255,255,255,0.06)',
      'color:#e2e8f0',
      'border-radius:12px',
      'padding:9px 14px',
      'font-size:13px',
      'font-weight:600',
      'cursor:pointer'
    ].join(';');
    btnHome.textContent = isEnLang ? 'Return to Home' : '返回首页';
    btnHome.addEventListener('click', () => {
      global.location.href = '/';
    });

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(btnTakeOver);
    card.appendChild(btnHome);
    overlay.appendChild(card);
    doc.body.appendChild(overlay);
  }

  function enterTabSuperseded() {
    if (tabSuperseded) return;
    tabSuperseded = true;
    hasPendingCloudSync = false;
    clearLocalSyncPending();
    clearTimeout(syncTimer);
    syncTimer = null;
    clearCloudRetry();
    resetSocialCaches();
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      try {
        global.dispatchEvent(new global.CustomEvent('emi:tab-superseded', { detail: { tabId: TAB_ID } }));
      } catch (_) {}
    }
    try {
      const bgm = global.GHIBLI_RPG && global.GHIBLI_RPG.BGM;
      if (bgm && typeof bgm.pause === 'function') bgm.pause();
    } catch (_) {}
    try {
      const doc = global.document;
      if (doc && typeof doc.querySelectorAll === 'function') {
        doc.querySelectorAll('audio').forEach((a) => {
          try { a.pause(); } catch (_) {}
        });
      }
    } catch (_) {}
    renderTabSupersededOverlay();
  }

  function handleIncomingTabClaim(msg) {
    if (!msg || !msg.tabId || msg.tabId === TAB_ID || msg.released) return;
    const msgTs = Number(msg.ts) || 0;
    if (msgTs > myClaimTs || (msgTs === myClaimTs && String(msg.tabId) > TAB_ID)) {
      enterTabSuperseded();
    }
  }

  function claimTabLeadership() {
    if (!isTabGuardEligible() || tabSuperseded) return;
    myClaimTs = Date.now();
    const payload = {
      type: 'claim',
      tabId: TAB_ID,
      ts: myClaimTs,
      released: false,
      path: String((global.location && global.location.pathname) || '')
    };
    try {
      global.localStorage.setItem(TAB_LOCK_KEY, JSON.stringify(payload));
    } catch (_) {}
    if (tabBc) {
      try { tabBc.postMessage(payload); } catch (_) {}
    }
  }

  function checkTabLockOwnership() {
    if (!isTabGuardEligible() || tabSuperseded) return;
    try {
      const raw = global.localStorage.getItem(TAB_LOCK_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.tabId && parsed.tabId !== TAB_ID && !parsed.released) {
        enterTabSuperseded();
      }
    } catch (_) {}
  }

  if (isTabGuardEligible()) {
    try {
      if (typeof global.BroadcastChannel === 'function') {
        tabBc = new global.BroadcastChannel(TAB_CHANNEL_NAME);
        tabBc.onmessage = (ev) => {
          if (ev && ev.data && ev.data.type === 'claim') {
            handleIncomingTabClaim(ev.data);
          }
        };
      }
    } catch (_) {}

    if (typeof global.addEventListener === 'function') {
      global.addEventListener('storage', (e) => {
        if (!e || e.key !== TAB_LOCK_KEY || !e.newValue) return;
        try {
          handleIncomingTabClaim(JSON.parse(e.newValue));
        } catch (_) {}
      });
      global.addEventListener('focus', checkTabLockOwnership);
      if (global.document) {
        global.document.addEventListener('visibilitychange', () => {
          if (!global.document.hidden) checkTabLockOwnership();
        });
      }
      global.addEventListener('pagehide', () => {
        if (tabSuperseded) return;
        try {
          const raw = global.localStorage.getItem(TAB_LOCK_KEY);
          const parsed = raw ? JSON.parse(raw) : null;
          if (parsed && parsed.tabId === TAB_ID) {
            global.localStorage.setItem(TAB_LOCK_KEY, JSON.stringify({
              type: 'release',
              tabId: TAB_ID,
              ts: myClaimTs,
              released: true,
              path: parsed.path || ''
            }));
          }
        } catch (_) {}
      });
      global.addEventListener('pageshow', (e) => {
        if (!e || !e.persisted || tabSuperseded) return;
        try {
          const raw = global.localStorage.getItem(TAB_LOCK_KEY);
          const parsed = raw ? JSON.parse(raw) : null;
          if (!parsed || parsed.tabId === TAB_ID || parsed.released === true) {
            claimTabLeadership();
            reloadFromLocal();
            if (!cloudDisabled && !isSyncFrozen()) syncFromCloud(false);
          } else {
            enterTabSuperseded();
          }
        } catch (_) {}
      });
    }

    claimTabLeadership();
  }

  function scheduleSessionExpiryCheck(expiresAt) {
    if (sessionExpiryTimer) {
      clearTimeout(sessionExpiryTimer);
      sessionExpiryTimer = null;
    }
    const exp = Number(expiresAt) || 0;
    if (!exp) return;
    sessionExpiresAt = exp;
    const check = () => {
      if (!sessionExpiresAt) return;
      const rem = sessionExpiresAt - Date.now();
      if (rem <= 0) {
        handleSessionExpiredRedirect();
      } else {
        sessionExpiryTimer = setTimeout(check, Math.min(2147483647, rem));
      }
    };
    check();
  }

  if (!cloudDisabled && typeof global.fetch === 'function' && global.location) {
    const pathname = String(global.location.pathname || '');
    const isIndex = pathname === '/' || /^\/index(\.html)?\/?$/i.test(pathname);
    const isAdmin = /^\/admin(\.html)?\/?$/i.test(pathname);
    if (!isIndex && !isAdmin) {
      if (hasRecentLocalSyncPending()) {
        setTimeout(() => {
          if (!isSyncFrozen() && !cloudDisabled && hasRecentLocalSyncPending()) {
            hasPendingCloudSync = true;
            syncToCloud().catch(() => {});
          }
        }, 150);
      }
      if (typeof global.addEventListener === 'function') {
        global.addEventListener('focus', () => {
          if (sessionExpiresAt && Date.now() >= sessionExpiresAt) handleSessionExpiredRedirect();
        });
        if (typeof global.document !== 'undefined') {
          global.document.addEventListener('visibilitychange', () => {
            if (!global.document.hidden && sessionExpiresAt && Date.now() >= sessionExpiresAt) {
              handleSessionExpiredRedirect();
            }
          });
        }
      }
      global.fetch('/api/auth/me', { credentials: 'same-origin' })
        .then((res) => {
          if (res && res.status === 401) {
            return res.json().catch(() => null).then((errData) => {
              if (errData && errData.error === 'SESSION_REPLACED') {
                handleSessionReplacedRedirect('kicked');
              } else {
                handleSessionExpiredRedirect();
              }
              return null;
            });
          }
          return res && res.ok ? res.json().catch(() => null) : null;
        })
        .then((data) => {
          if (!data) return;
          if (data.antiAddictionCooldown) {
            handleAntiAddictionRedirect(data.cooldownUntil);
            return;
          }
          if (!data.authenticated || !data.account) {
            if (data.replaced) handleSessionReplacedRedirect('kicked');
            else if (data.expired) handleSessionExpiredRedirect();
            return;
          }
          if (data.sessionExpiresAt) {
            scheduleSessionExpiryCheck(data.sessionExpiresAt);
          }
          if (data.antiAddiction) {
            applyAntiAddictionSnapshot(data.antiAddiction);
          }
          const accRoom = String(data.account.roomCode || 'wind-valley').toLowerCase();
          const accGender = normalizePlayerGender(data.account.playerGender);
          if (
            state.playerId !== String(data.account.playerId) ||
            state.roomCode !== accRoom ||
            (data.account.nickname && state.nickname !== String(data.account.nickname).slice(0, 16)) ||
            (accGender !== null && accGender !== state.playerGender)
          ) {
            applyAuthenticatedAccount(data.account);
          } else {
            syncDisplayUrlParams({ authenticated: true, nickname: data.account.nickname });
          }
        })
        .catch(() => {});
    }
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  const publicApi = {
    MIN_PLAYER_AGE,
    MAX_PLAYER_AGE,
    DEFAULT_PLAYER_AGE,
    ANTI_ADDICTION_WARN_MS,
    ANTI_ADDICTION_COOLDOWN_MS,
    getAntiAddictionLimitMs,
    getAntiAddictionStatus,
    getAntiAddictionSnapshot,
    applyAntiAddictionSnapshot,
    handleAntiAddictionRedirect,
    getState,
    reloadFromLocal,
    getPlayerAge,
    setPlayerAge,
    getPlayerGender,
    getLastKnownGender,
    setPlayerGender,
    getDefaultAvatarId,
    getHeroInfo,
    formatHeroText,
    setProfile,
    setAvatarId,
    grantEquip,
    grantEquipOrSpare,
    equipItem,
    unequipSlot,
    equipSet,
    buyEquip,
    removeItem,
    buyItem,
    getSellPrice,
    sellItem,
    sellEquip,
    getSkillLevel,
    getSkillUpgradeCost,
    upgradeSkill,
    craftHerb,
    isSkillUnlocked,
    isVoyageSkillUnlocked,
    unlockSkill,
    refineEquip,
    getUpgradeCapBonus,
    getMaxSkillLevel,
    getMaxRefineLevel,
    addItem,
    useItem,
    addClue,
    getClueProgress,
    addGoldXp,
    getOnboardingState,
    hasClaimedOnboarding,
    claimOnboarding,
    setOnboardingChecklistCollapsed,
    reconcileValleyOnboardingRetroactive,
    clearPendingOnboardingRetro,
    markOnboardingWelcomeShown,
    isHighestWorldValley,
    setHpMp,
    markNpcDone,
    isNpcDone,
    getNpcProgress,
    getWorldPrereqStatus,
    isWorldCleared,
    recordNpcMistake,
    completeNpcStage,
    accelerateNpcCooldownByHabit,
    accelerateNpcCooldowns,
    recordReflectionProgress,
    getReflectionTargetsForWorld,
    getReflectionTargetsForNpc,
    hasSeenOpening,
    markOpeningSeen,
    resetOpenings,
    isWorldVisited,
    markWorldVisited,
    isWorldUnlocked,
    getVoyageLevel,
    getItemCompartment,
    getGroupedInventory,
    getItemSortBuckets,
    placeItemInCompartment,
    organizeBackpack,
    returnToolsToRack,
    scatterToolsForPractice,
    saveDailySchedule,
    calcSleepCycleInfo,
    recordRestRoutine,
    getLocalDateKey,
    getHabitBonusValues,
    getHabitSummary,
    getCyberStory,
    updateCyberStory,
    getMarsStory,
    updateMarsStory,
    getCelestialStory,
    updateCelestialStory,
    isImmortalHerbUnlocked,
    getVanGoghStory,
    updateVanGoghStory,
    getDragonStory,
    updateDragonStory,
    hasTalkedCandyChocoNpc,
    markCandyChocoNpcTalked,
    isCandyChocoButtonUnlocked,
    isLv30CongratsPending,
    markLv30CongratsShown,
    getCrystalStory,
    updateCrystalStory,
    lightNextCrystalChakra,
    unlockBoxBreathing,
    recordBoxBreathing,
    markBeastDefeated,
    getWorldKillCount,
    recordWildKillsAndRollCore,
    isBeastOnCooldown,
    markHerbGathered,
    getHerbRespawnAt,
    isHerbOnCooldown,
    getHerbRemainingMs,
    recordEmpathyCalm,
    getEmpathySummary,
    getBossClearRecord,
    recordBossClear,
    confirmBossPortalEscape,
    isPortalUnlocked,
    canChallengeBoss,
    transmuteRiftCoreToCrystal,
    forgeDragonRelicFromCore,
    transmuteBossCoreToCrystal,
    forgeClanRelicFromCore,
    setReturnState,
    consumeReturnState,
    ...(IS_OFFLINE_LOCAL ? { exportSaveJson, importSaveJson, reset } : {}),
    applyAuthenticatedAccount,
    setActiveRoomKey,
    clearLocalSessionForLogout,
    handleSessionReplacedRedirect,
    handleSessionExpiredRedirect,
    isTabSuperseded,
    claimTabLeadership,
    syncDisplayUrlParams,
    syncToCloud,
    syncFromCloud,
    getCloudStatus,
    getCounts,
    subscribe,
    getMaxPlotCap,
    markBackyardRulesLearned,
    claimStarterBackyardPlots,
    getNextPlotPrice,
    buyBackyardPlot,
    getPlotStatus,
    plantCrystal,
    plantHerb,
    getPondDailyUsage,
    startFishing,
    harvestPlot,
    clearSpoiledPlot,
    buyFishingRod,
    equipFishingRod,
    BAZAAR_AUTO_SELL_MAX_PCT,
    isCloudBazaarActive,
    computeEquipMarketValue,
    listEquipOnBazaar,
    listEquipOnBazaarAsync,
    listRodOnBazaar,
    listRodOnBazaarAsync,
    tickSimBazaarSales,
    simulateInstantBazaarSale,
    cancelBazaarListing,
    cancelBazaarListingAsync,
    claimBazaarSale,
    claimBazaarSaleAsync,
    fetchCloudBazaarShelf,
    syncMyCloudBazaarListings,
    buyCloudBazaarOfferAsync,
    getSimBazaarOffers,
    getDailySimBazaarDigest,
    buySimBazaarOffer,
    buyCottageHouse,
    selectCottageHouse,
    buyCottageDecor,
    sellCottageDecor,
    placeCottageDecorItem,
    removeCottageDecorInstance,
    setCottageInstanceTransform,
    getCottageLayout,
    getTotalPlacedDecorCounts,
    findNonOverlappingDecorTransform,
    placeCottageDecor,
    setCottageDecorTransform,
    isCloudFriendsActive,
    refreshFriendsAsync,
    lookupFriendAsync,
    sendFriendRequestAsync,
    respondFriendRequestAsync,
    cancelFriendRequestAsync,
    removeFriendAsync,
    getFriendRequests,
    getPendingFriendRequestCount,
    simulateIncomingFriendRequest,
    simulateAcceptOutgoingRequest,
    lookupFriendByUniqueId,
    addFriendByUniqueId,
    removeFriend,
    getFriendsList,
    getFriendCottage,
    getFriendCottageStatus,
    fetchFriendCottageAsync,
    likeFriendCottage,
    likeFriendCottageAsync,
    getMyCottageGuestbook,
    fetchMyCottageGuestbookAsync,
    getUnreadMyCottageGuestbookCount,
    markMyCottageGuestbookRead,
    postMyCottageMessage,
    postMyCottageMessageAsync,
    deleteMyCottageMessage,
    deleteMyCottageMessageAsync,
    getFriendCottageMessages,
    postFriendCottageMessage,
    postFriendCottageMessageAsync,
    deleteFriendCottageMessage,
    deleteFriendCottageMessageAsync,
    getFriendStealDailyQuota,
    getFriendBackyard,
    getFriendBackyardStatus,
    getFriendBackyardMeta,
    fetchFriendBackyardAsync,
    stealFromFriendGarden,
    stealFromFriendGardenAsync,
    hasDefeatedFirstMapBoss,
    getPersonalInviteEligibility,
    getPersonalInviteInfo,
    claimInviteRewardsAsync
  };
  global.GHIBLI_RPG.PlayerStore = Object.freeze(publicApi);

  const PLAYER_INVITE_UNLOCK_LEVEL = 5;
  const PLAYER_INVITE_MAX_USES = 10;
  const PLAYER_INVITE_REWARD_GOLD = 500;
  const INVITE_UNLOCK_SHOWN_PREFIX = 'emi_invite_unlock_shown_v1_';

  function hasDefeatedFirstMapBoss(st = state) {
    const s = st || {};
    const bc = (s.bossClears && typeof s.bossClears === 'object') ? s.bossClears : {};
    const rec = bc.boss_portal_warden;
    if (rec && typeof rec === 'object') {
      if (Number(rec.count) >= 1 || Number(rec.lastClearedAt) > 0 || Boolean(rec.permanentUnlocked)) {
        return true;
      }
    }
    const db = (s.defeatedBeasts && typeof s.defeatedBeasts === 'object') ? s.defeatedBeasts : {};
    return Number(db.boss_portal_warden) > 0 || Number(db.portal_warden) > 0;
  }

  function getPersonalInviteEligibility(st = state) {
    const s = st || {};
    const currentLevel = Math.max(1, Number(s.level) || 1);
    const levelOk = currentLevel >= PLAYER_INVITE_UNLOCK_LEVEL;
    const bossOk = true;
    return {
      eligible: levelOk,
      levelOk,
      bossOk,
      currentLevel,
      unlockLevel: PLAYER_INVITE_UNLOCK_LEVEL,
      maxUses: PLAYER_INVITE_MAX_USES,
      rewardGold: PLAYER_INVITE_REWARD_GOLD
    };
  }

  function getPersonalInviteInfo() {
    const elig = getPersonalInviteEligibility(state);
    if (isCloudFriendsActive() && onlineFriendsCache.personalInvite) {
      const pi = onlineFriendsCache.personalInvite;
      return Object.assign({}, elig, pi, {
        eligible: Boolean(elig.eligible || pi.eligible),
        levelOk: Boolean(elig.levelOk || pi.levelOk),
        bossOk: Boolean(elig.bossOk || pi.bossOk),
        currentLevel: Math.max(elig.currentLevel, Number(pi.currentLevel) || 1),
        referrals: Array.isArray(pi.referrals) ? pi.referrals : []
      });
    }
    if (!isCloudFriendsActive()) {
      return Object.assign({}, elig, {
        unlocked: elig.eligible,
        code: elig.eligible ? 'INV-DEMO-1500' : '',
        active: elig.eligible,
        usedCount: 0,
        unclaimedCount: 0,
        unclaimedGold: 0,
        referrals: [],
        offlineDemo: true
      });
    }
    return Object.assign({}, elig, {
      unlocked: false,
      code: '',
      active: false,
      usedCount: 0,
      unclaimedCount: 0,
      unclaimedGold: 0,
      referrals: [],
      loading: elig.eligible
    });
  }

  async function claimInviteRewardsAsync() {
    if (!isCloudFriendsActive() || onlineFriendsCache.claimingInvite) {
      return { ok: false, claimedCount: 0, claimedGold: 0 };
    }
    onlineFriendsCache.claimingInvite = true;
    try {
      const r = await friendsFetchJson('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'claim_invite_rewards' })
      });
      if (!r.ok || !r.data || !r.data.ok) {
        return { ok: false, claimedCount: 0, claimedGold: 0 };
      }
      const claimedGold = Math.max(0, Math.floor(Number(r.data.claimedGold) || 0));
      const claimedCount = Math.max(0, Math.floor(Number(r.data.claimedCount) || 0));
      if (onlineFriendsCache.personalInvite) {
        onlineFriendsCache.personalInvite = Object.assign({}, onlineFriendsCache.personalInvite, {
          unclaimedCount: 0,
          unclaimedGold: 0,
          referrals: Array.isArray(r.data.referrals) ? r.data.referrals : (onlineFriendsCache.personalInvite.referrals || [])
        });
      }
      if (claimedGold > 0) {
        state.gold = Math.max(0, (Number(state.gold) || 0) + claimedGold);
        commit(false);
        clearTimeout(syncTimer);
        await syncToCloud();
        showInviteBonusModal({
          titleZh: `🎉 邀请奖励到账 +${claimedGold} 金币！`,
          titleEn: `🎉 Invite Reward: +${claimedGold} Gold!`,
          bodyZh: `已有 <strong>${claimedCount}</strong> 位好友通过你的专属邀请码加入冒险并自动与你互为好友，奖励已自动发放至你的背包！`,
          bodyEn: `<strong>${claimedCount}</strong> friend(s) joined with your personal invite code and were added as mutual friends. <strong>+${claimedGold} Gold</strong> has been added!`
        });
      }
      notify();
      dispatchFriendsUpdated();
      return { ok: true, claimedCount, claimedGold };
    } finally {
      onlineFriendsCache.claimingInvite = false;
    }
  }

  function isInviteUnlockBroadcastShown() {
    if (state && state.backyard && state.backyard.inviteUnlockBroadcastShown) return true;
    try {
      const k = INVITE_UNLOCK_SHOWN_PREFIX + String((state && state.playerId) || 'local');
      if (global.localStorage && global.localStorage.getItem(k) === '1') return true;
    } catch (_) {}
    return false;
  }

  function markInviteUnlockBroadcastShown() {
    try {
      const k = INVITE_UNLOCK_SHOWN_PREFIX + String((state && state.playerId) || 'local');
      if (global.localStorage) global.localStorage.setItem(k, '1');
    } catch (_) {}
    if (state && state.backyard && typeof state.backyard === 'object') {
      state.backyard.inviteUnlockBroadcastShown = true;
      commit(true);
    }
  }

  function ensureBroadcastStyles(doc) {
    if (!doc || doc.getElementById('invite-broadcast-style')) return;
    const stEl = doc.createElement('style');
    stEl.id = 'invite-broadcast-style';
    stEl.textContent = `
      #invite-unlock-broadcast-bg, #invite-bonus-broadcast-bg {
        position: fixed; inset: 0; z-index: 178; display: none;
        align-items: center; justify-content: center; padding: 16px;
        background: radial-gradient(circle at center, rgba(24, 52, 62, 0.82), rgba(10, 14, 28, 0.92));
        backdrop-filter: blur(8px);
      }
      #invite-unlock-broadcast-bg.active, #invite-bonus-broadcast-bg.active { display: flex; }
      .inv-bc-card {
        width: min(500px, 94vw); border-radius: 20px; padding: 22px 24px;
        background: linear-gradient(155deg, rgba(22, 46, 62, 0.98), rgba(16, 22, 44, 0.98));
        border: 1.5px solid rgba(250, 204, 21, 0.78);
        box-shadow: 0 22px 64px rgba(0, 0, 0, 0.7), inset 0 0 32px rgba(52, 211, 153, 0.14);
        color: #fffaf0; text-align: center;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .inv-bc-badge {
        display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 800;
        background: rgba(52, 211, 153, 0.18); border: 1px solid rgba(52, 211, 153, 0.55); color: #a7f3d0;
        margin-bottom: 10px;
      }
      .inv-bc-title { font-size: 20px; font-weight: 900; color: #fef08a; margin-bottom: 10px; }
      .inv-bc-body {
        font-size: 14px; line-height: 1.7; color: #f8fafc;
        background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 14px; padding: 13px 15px; margin-bottom: 14px;
      }
      .inv-bc-actions { display: flex; flex-direction: column; gap: 8px; }
      .inv-bc-btn {
        appearance: none; border-radius: 12px; padding: 11px 14px; font-size: 13.5px; font-weight: 800;
        cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center;
        border: 1px solid rgba(255, 255, 255, 0.24); background: rgba(255, 255, 255, 0.1); color: #f1f5f9;
      }
      .inv-bc-btn.primary {
        border: none; background: linear-gradient(135deg, #10b981, #f59e0b); color: #fffdf8;
        box-shadow: 0 8px 22px rgba(16, 185, 129, 0.35);
      }
    `;
    doc.head.appendChild(stEl);
  }

  function showInviteBonusModal({ titleZh, titleEn, bodyZh, bodyEn }) {
    try {
      const doc = global.document;
      const pn = String((global.location && global.location.pathname) || '');
      if (!doc || !doc.body || /\/battles\//i.test(pn) || /^\/admin(\.html)?\/?$/i.test(pn)) return;
      ensureBroadcastStyles(doc);
      let bg = doc.getElementById('invite-bonus-broadcast-bg');
      if (!bg) {
        bg = doc.createElement('div');
        bg.id = 'invite-bonus-broadcast-bg';
        doc.body.appendChild(bg);
      }
      const isEn = isLv30EnLang();
      bg.innerHTML = `
        <div class="inv-bc-card">
          <div class="inv-bc-badge">🎁✨ ${isEn ? 'Personal Invite Bonus' : '专属邀请福利'}</div>
          <div class="inv-bc-title">${isEn ? titleEn : titleZh}</div>
          <div class="inv-bc-body">${isEn ? bodyEn : bodyZh}</div>
          <div class="inv-bc-actions">
            <button type="button" class="inv-bc-btn primary" id="inv-bonus-ok-btn">✨ ${isEn ? 'Awesome!' : '太棒啦！'}</button>
          </div>
        </div>
      `;
      bg.classList.add('active');
      const okBtn = doc.getElementById('inv-bonus-ok-btn');
      if (okBtn) okBtn.onclick = () => bg.classList.remove('active');
    } catch (_) {}
  }

  function maybeShowInviteeWelcomeBonus() {
    try {
      if (!global.sessionStorage) return;
      const raw = global.sessionStorage.getItem('emi_new_invitee_bonus_v1');
      if (!raw) return;
      global.sessionStorage.removeItem('emi_new_invitee_bonus_v1');
      const bonus = JSON.parse(raw);
      if (!bonus || !bonus.rewarded) return;
      const gold = Number(bonus.rewardGold) || PLAYER_INVITE_REWARD_GOLD;
      const inviterName = String(bonus.inviterNickname || '').replace(/[<>&"]/g, '');
      const friendedZh = bonus.autoFriended ? '，并已自动与对方互为好友' : '';
      const friendedEn = bonus.autoFriended ? ' and you are now mutual friends' : '';
      showInviteBonusModal({
        titleZh: `🎉 欢迎加入！获赠 ${gold} 金币！`,
        titleEn: `🎉 Welcome! +${gold} Bonus Gold!`,
        bodyZh: inviterName
          ? `你已通过好友 <strong>${inviterName}</strong> 的个人邀请码注册${friendedZh}！系统已赠送 <strong>+${gold} 金币</strong> 到你的背包！`
          : `你已通过个人邀请码注册！系统已赠送 <strong>+${gold} 金币</strong> 到你的背包！`,
        bodyEn: inviterName
          ? `You joined using <strong>${inviterName}</strong>'s personal invite code${friendedEn}! <strong>+${gold} Gold</strong> has been added to your bag!`
          : `You joined with a personal invite code! <strong>+${gold} Gold</strong> has been added to your bag!`
      });
    } catch (_) {}
  }

  let inviteUnlockCheckTimer = null;
  function maybeShowInviteUnlockBroadcast() {
    try {
      const doc = global.document;
      const pn = String((global.location && global.location.pathname) || '');
      if (!doc || !doc.body) return;
      if (/\/battles\//i.test(pn) || /^\/admin(\.html)?\/?$/i.test(pn)) return;
      if (!getPersonalInviteEligibility().eligible || isInviteUnlockBroadcastShown()) return;
      if (hasBlockingModalForLv30(doc) || doc.getElementById('lv30-congrats-bg')?.classList.contains('active') || doc.getElementById('emi-auth-overlay')) {
        scheduleInviteUnlockCheck(1000);
        return;
      }
      if (isCloudFriendsActive()) {
        refreshFriendsAsync(true);
      }
      ensureBroadcastStyles(doc);
      let bg = doc.getElementById('invite-unlock-broadcast-bg');
      if (!bg) {
        bg = doc.createElement('div');
        bg.id = 'invite-unlock-broadcast-bg';
        doc.body.appendChild(bg);
      }
      const isEn = isLv30EnLang();
      bg.innerHTML = `
        <div class="inv-bc-card">
          <div class="inv-bc-badge">🎟️✨ ${isEn ? 'Personal Invite Unlocked' : '专属好友邀请码解锁'}</div>
          <div class="inv-bc-title">🎉 ${isEn ? 'Your Personal Invite Code Is Ready!' : '恭喜解锁「个人邀请码」！'}</div>
          <div class="inv-bc-body">
            ${isEn
              ? `You reached <strong>Lv.5</strong>!<br/>You now have a personal invite code in <strong>Backpack → Friends</strong> that can invite up to <strong>10 friends</strong>. Every friend who registers with it automatically becomes your mutual friend, and <strong>both of you earn 500 Gold!</strong>`
              : `你已达到 <strong>Lv.5</strong>！<br/>现在可以在 <strong>【背包 → 好友】</strong> 查看你的专属个人邀请码（上限 <strong>10 位好友</strong>）。好友使用你的邀请码注册后，双方将<strong>自动互为好友</strong>，并且<strong>各自获得 500 金币奖励！</strong>`}
          </div>
          <div class="inv-bc-actions">
            <button type="button" class="inv-bc-btn primary" id="inv-unlock-go-friends">🤝 ${isEn ? 'Open Friends Tab to View Code' : '前往好友栏查看邀请码'}</button>
            <button type="button" class="inv-bc-btn" id="inv-unlock-ok-btn">✨ ${isEn ? 'Got It!' : '知道啦！'}</button>
          </div>
        </div>
      `;
      bg.classList.add('active');
      const dismiss = () => {
        bg.classList.remove('active');
        markInviteUnlockBroadcastShown();
      };
      const goBtn = doc.getElementById('inv-unlock-go-friends');
      if (goBtn) {
        goBtn.onclick = () => {
          dismiss();
          const BUI = global.GHIBLI_RPG && global.GHIBLI_RPG.BackpackUI;
          if (BUI && typeof BUI.openLite === 'function' && !/backpack\.html/i.test(pn)) {
            BUI.openLite({ tab: 'friends' });
          } else {
            const root = SELF_SCRIPT_SRC ? SELF_SCRIPT_SRC.replace(/game\/player-store\.js(\?.*)?$/i, '') : '';
            global.location.href = root + 'backpack.html?tab=friends' + (isEn ? '&lang=en' : '');
          }
        };
      }
      const okBtn = doc.getElementById('inv-unlock-ok-btn');
      if (okBtn) okBtn.onclick = dismiss;
    } catch (_) {}
  }

  function scheduleInviteUnlockCheck(delayMs = 650) {
    try {
      const pn = String((global.location && global.location.pathname) || '');
      if (/\/battles\//i.test(pn) || /^\/admin(\.html)?\/?$/i.test(pn)) return;
      if (!getPersonalInviteEligibility().eligible || isInviteUnlockBroadcastShown()) return;
      if (inviteUnlockCheckTimer) clearTimeout(inviteUnlockCheckTimer);
      inviteUnlockCheckTimer = setTimeout(() => {
        inviteUnlockCheckTimer = null;
        maybeShowInviteUnlockBroadcast();
      }, delayMs);
    } catch (_) {}
  }

  let lv30CheckTimer = null;
  function hasBlockingModalForLv30(doc) {
    if (!doc) return true;
    const selectors = [
      '#npcm-modal-bg.active',
      '#npcm-bu-bg.active',
      '#vg-story-modal-bg.active',
      '#drg-story-modal-bg.active',
      '#mars-story-modal-bg.active',
      '#cel-story-modal-bg.active',
      '#cyb-story-modal-bg.active',
      '.wrpg-modal-bg.active',
      '#amys-scene-opening-modal'
    ];
    return Boolean(doc.querySelector(selectors.join(', ')));
  }

  function isLv30EnLang() {
    const I18N = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
    if (I18N && typeof I18N.getLang === 'function') return I18N.getLang() === 'en';
    const docLang = (global.document && global.document.documentElement && global.document.documentElement.lang) || '';
    return docLang.toLowerCase().startsWith('en');
  }

  function maybeShowLv30CongratsModal() {
    try {
      const doc = global.document;
      const pn = String((global.location && global.location.pathname) || '');
      if (!doc || !doc.body) return;
      if (/\/battles\//i.test(pn) || /^\/admin(\.html)?\/?$/i.test(pn)) return;
      if (!isLv30CongratsPending()) return;
      if (hasBlockingModalForLv30(doc)) {
        scheduleLv30CongratsCheck(900);
        return;
      }
      if (!doc.getElementById('lv30-congrats-style')) {
        const stEl = doc.createElement('style');
        stEl.id = 'lv30-congrats-style';
        stEl.textContent = `
          #lv30-congrats-bg {
            position: fixed; inset: 0; z-index: 175; display: none;
            align-items: center; justify-content: center; padding: 16px;
            background: radial-gradient(circle at center, rgba(44, 24, 62, 0.82), rgba(14, 12, 28, 0.92));
            backdrop-filter: blur(8px);
          }
          #lv30-congrats-bg.active { display: flex; }
          .lv30-card {
            width: min(500px, 94vw); border-radius: 20px; padding: 22px 24px;
            background: linear-gradient(155deg, rgba(46, 26, 70, 0.98), rgba(22, 18, 46, 0.98));
            border: 1.5px solid rgba(250, 204, 21, 0.72);
            box-shadow: 0 22px 64px rgba(0, 0, 0, 0.7), inset 0 0 32px rgba(244, 114, 182, 0.14);
            color: #fffaf0; text-align: center;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
          }
          .lv30-badge {
            display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 800;
            background: rgba(250, 204, 21, 0.18); border: 1px solid rgba(250, 204, 21, 0.52); color: #fde68a;
            margin-bottom: 10px;
          }
          .lv30-title { font-size: 20px; font-weight: 900; color: #fef08a; margin-bottom: 10px; }
          .lv30-body {
            font-size: 14px; line-height: 1.7; color: #f8fafc;
            background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.14);
            border-radius: 14px; padding: 13px 15px; margin-bottom: 14px;
          }
          .lv30-actions { display: flex; flex-direction: column; gap: 8px; }
          .lv30-btn {
            appearance: none; border-radius: 12px; padding: 11px 14px; font-size: 13.5px; font-weight: 800;
            cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center;
            border: 1px solid rgba(255, 255, 255, 0.24); background: rgba(255, 255, 255, 0.1); color: #f1f5f9;
          }
          .lv30-btn.primary {
            border: none; background: linear-gradient(135deg, #ec4899, #f59e0b); color: #fffdf8;
            box-shadow: 0 8px 22px rgba(236, 72, 153, 0.35);
          }
        `;
        doc.head.appendChild(stEl);
      }
      let bg = doc.getElementById('lv30-congrats-bg');
      if (!bg) {
        bg = doc.createElement('div');
        bg.id = 'lv30-congrats-bg';
        doc.body.appendChild(bg);
      }
      const isEn = isLv30EnLang();
      const canGoCandy = isCandyChocoButtonUnlocked();
      const candyUrl = getPlayerGender() === 'boy' ? 'chocolate-world.html' : 'candy-clay-world.html';
      const root = SELF_SCRIPT_SRC ? SELF_SCRIPT_SRC.replace(/game\/player-store\.js(\?.*)?$/i, '') : '';
      const targetHref = root + candyUrl + (isEn ? '?lang=en' : '');
      bg.innerHTML = `
        <div class="lv30-card">
          <div class="lv30-badge">🍬✨ ${isEn ? 'Maker Sanctuary Milestone' : '创客秘境成长里程碑'}</div>
          <div class="lv30-title">🎉 ${isEn ? 'Congrats on Reaching Lv.30!' : '恭喜升到 30 级！'}</div>
          <div class="lv30-body">
            ${isEn
              ? 'Awesome job, Hero! You have reached <strong>Lv.30</strong>—remember to visit <strong>Candy-Choco World</strong> to claim your <strong>FREE starter garden plots</strong>, buy your <strong>first 3D cottage</strong>, and visit friends!'
              : '小英雄太棒啦！你已升到 <strong>Lv.30</strong>，记得去 <strong>【糖巧世界】</strong> 免费领取第一块后花园地块、购买第一套专属小屋，并和好友串门互动哦！'}
          </div>
          <div class="lv30-actions">
            ${canGoCandy ? `<a href="${targetHref}" class="lv30-btn primary" id="lv30-go-candy-btn">${getPlayerGender() === 'boy' ? '🍫' : '🍬'} ${isEn ? 'Go to Candy-Choco World Now' : '立即前往「糖巧世界」'}</a>` : ''}
            <button type="button" class="lv30-btn ${canGoCandy ? '' : 'primary'}" id="lv30-ok-btn">✨ ${isEn ? 'Got It!' : '知道啦！'}</button>
          </div>
        </div>
      `;
      bg.classList.add('active');
      const dismiss = () => {
        bg.classList.remove('active');
        markLv30CongratsShown();
      };
      const goBtn = doc.getElementById('lv30-go-candy-btn');
      if (goBtn) {
        goBtn.addEventListener('click', () => {
          markLv30CongratsShown();
        });
      }
      const okBtn = doc.getElementById('lv30-ok-btn');
      if (okBtn) okBtn.addEventListener('click', dismiss);
    } catch (_) {}
  }

  function scheduleLv30CongratsCheck(delayMs = 450) {
    try {
      const pn = String((global.location && global.location.pathname) || '');
      if (/\/battles\//i.test(pn) || /^\/admin(\.html)?\/?$/i.test(pn)) return;
      if (!isLv30CongratsPending()) return;
      if (lv30CheckTimer) clearTimeout(lv30CheckTimer);
      lv30CheckTimer = setTimeout(() => {
        lv30CheckTimer = null;
        maybeShowLv30CongratsModal();
      }, delayMs);
    } catch (_) {}
  }

  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', () => {
        scheduleLv30CongratsCheck(650);
        scheduleInviteUnlockCheck(900);
        maybeShowInviteeWelcomeBonus();
      });
    } else {
      scheduleLv30CongratsCheck(650);
      scheduleInviteUnlockCheck(900);
      maybeShowInviteeWelcomeBonus();
    }
  }

  // Auto-load client anti-addiction timer, chat filter & chat widget on all non-admin pages.
  try {
    const doc = global.document;
    const pn = String((global.location && global.location.pathname) || '');
    const isAdmin = /^\/admin(\.html)?\/?$/i.test(pn);
    if (doc && !isAdmin) {
      const root = SELF_SCRIPT_SRC ? SELF_SCRIPT_SRC.replace(/game\/player-store\.js(\?.*)?$/i, '') : '';
      if (!global.GHIBLI_RPG.AntiAddiction && !doc.getElementById('emi-anti-addiction-js')) {
        const sc = doc.createElement('script');
        sc.id = 'emi-anti-addiction-js';
        sc.src = root + 'game/anti-addiction.js?v=20261215-est1';
        (doc.head || doc.documentElement).appendChild(sc);
      }
      if (!global.GHIBLI_RPG.ChatFilter && !doc.getElementById('emi-chat-filter-js')) {
        const cf = doc.createElement('script');
        cf.id = 'emi-chat-filter-js';
        cf.src = root + 'game/chat-filter.js?v=20261215-chat2';
        (doc.head || doc.documentElement).appendChild(cf);
      }
      if (!global.GHIBLI_RPG.ChatUI && !doc.getElementById('emi-chat-ui-js')) {
        const cu = doc.createElement('script');
        cu.id = 'emi-chat-ui-js';
        cu.src = root + 'game/chat-ui.js?v=20261218-sync1';
        (doc.head || doc.documentElement).appendChild(cu);
      }
      if (!global.GHIBLI_RPG.CoopInviteUI && !doc.getElementById('emi-coop-invite-ui-js')) {
        const ci = doc.createElement('script');
        ci.id = 'emi-coop-invite-ui-js';
        ci.src = root + 'game/coop-invite-ui.js?v=20261218-coop2';
        (doc.head || doc.documentElement).appendChild(ci);
      }
    }
  } catch (_) {}
})(window);
