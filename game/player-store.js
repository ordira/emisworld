(function (global) {
  'use strict';

  const STORAGE_KEY = 'ghibli_valley_rpg_v1';
  const REFLECTION_TARGETS = { herbs: 3, calms: 2, battles: 1 };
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
    'celestial-palace'
  ];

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
    }
    return 'ghibli-valley';
  }

  function getReflectionTargetsForNpc(npcId, worldIdOpt) {
    return getReflectionTargetsForWorld(resolveWorldIdForNpc(npcId, worldIdOpt));
  }

  const MISTAKE_COOLDOWN_MS = 6 * 60 * 1000;
  const MIN_PLAYER_AGE = 10;
  const MAX_PLAYER_AGE = 15;
  const DEFAULT_PLAYER_AGE = 11;
  const DEFAULT_PLAYER_GENDER = 'girl';
  const subscribers = new Set();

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

  function generatePlayerId() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return 'p_' + global.crypto.randomUUID().slice(0, 12);
    }
    return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function getLocalDateKey(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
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
      dailyClaimed: { backpack: false, tools: false, schedule: false, routine: false },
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
    const fresh = createDefaultHabitState(today);
    fresh.habitStreak = prevStreak;
    fresh.toolsReturnedCount = prevToolsCount;
    fresh.routineConfig = { wakeTime: '', sleepTime: '', moodKey: prevMoodKey };
    targetState.habitState = fresh;
    if (persist) saveToLocal(targetState);
    return true;
  }

  function createDefaultState(existingId) {
    return {
      version: 1,
      playerId: existingId || generatePlayerId(),
      nickname: '风谷旅人',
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
      habitState: createDefaultHabitState(),
      defeatedBeasts: {},
      battleStats: {
        wins: 0,
        totalHerbs: 0,
        worldKills: {}
      },
      avatarId: 'casual-girl',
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
      returnState: null,
      updatedAt: Date.now()
    };
  }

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
    base.clues = Array.isArray(raw.clues) ? raw.clues.slice(0, 50) : [];
    base.completedNpcs = Object.assign({}, raw.completedNpcs || {});
    base.defeatedBeasts = Object.assign({}, raw.defeatedBeasts || {});
    base.battleStats = Object.assign({ wins: 0, totalHerbs: 0, worldKills: {} }, raw.battleStats || {});
    const cleanWorldKills = {};
    if (base.battleStats.worldKills && typeof base.battleStats.worldKills === 'object') {
      for (const [wk, wv] of Object.entries(base.battleStats.worldKills)) {
        const cnt = Math.max(0, Math.floor(Number(wv) || 0));
        if (wk && cnt > 0) cleanWorldKills[String(wk)] = cnt;
      }
    }
    base.battleStats.worldKills = cleanWorldKills;

    const cloudMirror = base.battleStats || {};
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
      dailyClaimed: {
        backpack: Boolean(rawClaimed.backpack !== undefined ? rawClaimed.backpack : rawHabits.bagOrganized),
        tools: Boolean(rawClaimed.tools !== undefined ? rawClaimed.tools : rawHabits.toolsTidy),
        schedule: Boolean(rawClaimed.schedule !== undefined ? rawClaimed.schedule : rawHabits.scheduleActive),
        routine: Boolean(rawClaimed.routine !== undefined ? rawClaimed.routine : rawHabits.routineAligned)
      },
      habitStreak: Math.max(0, Math.floor(Number(rawHabits.habitStreak) || 0))
    };
    ensureDailyHabitReset(base, false);
    const validAvatars = new Set(['casual-girl', 'chinese-chef', 'none']);
    const rawAvatar = raw.avatarId || cloudMirror.avatarId;
    const loaderValid = Boolean(rawAvatar && global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader && typeof global.GHIBLI_RPG.AvatarLoader.isValidAvatar === 'function' && global.GHIBLI_RPG.AvatarLoader.isValidAvatar(rawAvatar));
    const looksLikeGlbId = typeof rawAvatar === 'string' && rawAvatar !== 'glb_dragon' && rawAvatar !== 'glb_limuny' && /^glb_[a-zA-Z0-9_-]+$/.test(rawAvatar);
    base.avatarId = (validAvatars.has(rawAvatar) || loaderValid || looksLikeGlbId) ? rawAvatar : 'casual-girl';

    const rawOwned = Array.isArray(raw.ownedEquip)
      ? raw.ownedEquip
      : (Array.isArray(cloudMirror.ownedEquip) ? cloudMirror.ownedEquip : null);
    if (rawOwned) {
      base.ownedEquip = Array.from(new Set(rawOwned.map(String)));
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
          crystalId: String(rec.crystalId || 'crystal_arcane')
        };
      }
    }

    const rawBossClears = (raw.bossClears && typeof raw.bossClears === 'object')
      ? raw.bossClears
      : (cloudMirror.bossClears && typeof cloudMirror.bossClears === 'object' ? cloudMirror.bossClears : {});
    base.bossClears = {};
    for (const [k, rec] of Object.entries(rawBossClears || {})) {
      if (rec && typeof rec === 'object') {
        const cnt = Math.max(0, Math.floor(Number(rec.count) || 0));
        base.bossClears[String(k)] = {
          count: cnt,
          lastClearedAt: Number(rec.lastClearedAt) || 0,
          portalUnlockedUntil: Number(rec.portalUnlockedUntil) || 0,
          permanentUnlocked: Boolean(rec.permanentUnlocked || cnt >= 3)
        };
      }
    }

    const rawUnlockedSkills = Array.isArray(raw.unlockedSkills)
      ? raw.unlockedSkills
      : (Array.isArray(cloudMirror.unlockedSkills) ? cloudMirror.unlockedSkills : []);
    const skillUnlockSet = new Set(rawUnlockedSkills.map(String).filter(Boolean));
    if (base.bossClears.boss_vangogh_spirit && base.bossClears.boss_vangogh_spirit.count >= 1) {
      skillUnlockSet.add('artistic-heart');
    }
    if (base.bossClears.boss_cyber_overlord && base.bossClears.boss_cyber_overlord.count >= 1) {
      skillUnlockSet.add('cyber-mind');
    }
    base.unlockedSkills = Array.from(skillUnlockSet);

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

  let state = loadFromLocal();
  let cloudStatus = 'offline-local';
  let cloudDisabled = (typeof location !== 'undefined' && location.protocol === 'file:');
  let syncTimer = null;

  function loadFromLocal() {
    try {
      const txt = localStorage.getItem(STORAGE_KEY);
      if (txt) {
        const parsed = JSON.parse(txt);
        const normalized = normalizeState(parsed);
        if (normalizePlayerAge(parsed && parsed.playerAge) === null) {
          saveToLocal(normalized);
        }
        return normalized;
      }
    } catch (_) {}
    const fresh = createDefaultState();
    saveToLocal(fresh);
    return fresh;
  }

  function reloadFromLocal() {
    try {
      const txt = localStorage.getItem(STORAGE_KEY);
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
    try {
      nextState.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (_) {}
  }

  function notify() {
    const snap = getState();
    subscribers.forEach((fn) => {
      try { fn(snap, cloudStatus); } catch (_) {}
    });
  }

  function commit(scheduleCloud = true) {
    saveToLocal(state);
    notify();
    if (scheduleCloud && !cloudDisabled) {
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
    state.playerAge = clean;
    commit(true);
    return { ok: true, playerAge: state.playerAge };
  }

  function getPlayerGender() {
    const clean = normalizePlayerGender(state.playerGender);
    return clean !== null ? clean : DEFAULT_PLAYER_GENDER;
  }

  function setPlayerGender(gender) {
    const clean = normalizePlayerGender(gender);
    if (clean === null) {
      return { ok: false, playerGender: getPlayerGender() };
    }
    state.playerGender = clean;
    commit(true);
    return { ok: true, playerGender: state.playerGender };
  }

  function setProfile({ nickname, roomCode, playerAge, playerGender }) {
    if (typeof nickname === 'string' && nickname.trim()) {
      state.nickname = nickname.trim().slice(0, 24);
    }
    if (typeof roomCode === 'string' && roomCode.trim()) {
      const cleaned = roomCode.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
      if (cleaned) state.roomCode = cleaned;
    }
    if (playerAge !== undefined) {
      const cleanAge = normalizePlayerAge(playerAge);
      if (cleanAge !== null) state.playerAge = cleanAge;
    }
    if (playerGender !== undefined) {
      const cleanGender = normalizePlayerGender(playerGender);
      if (cleanGender !== null) state.playerGender = cleanGender;
    }
    commit(true);
    return getState();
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

    return {
      ok: true,
      item: def,
      hpGain: state.hp - prevHp,
      mpGain: state.mp - prevMp
    };
  }

  function addClue(clue) {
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
    state.gold = Math.max(0, state.gold + Math.floor(gold));
    state.xp = Math.max(0, state.xp + Math.floor(xp));
    let leveledUp = false;
    while (state.xp >= state.level * 80) {
      state.xp -= state.level * 80;
      state.level += 1;
      state.maxHp += 15;
      state.maxMp += 10;
      const bounds = getEffectiveBounds(state);
      state.hp = bounds.maxHp;
      state.mp = bounds.maxMp;
      leveledUp = true;
    }
    if (leveledUp && !cloudDisabled) {
      commit(false);
      clearTimeout(syncTimer);
      syncToCloud();
    } else {
      commit(true);
    }
    return { leveledUp, level: state.level, gold: state.gold, xp: state.xp };
  }

  function setHpMp(hp, mp) {
    const bounds = getEffectiveBounds(state);
    if (Number.isFinite(hp)) state.hp = Math.max(0, Math.min(bounds.maxHp, Math.round(hp)));
    if (Number.isFinite(mp)) state.mp = Math.max(0, Math.min(bounds.maxMp, Math.round(mp)));
    commit(true);
  }

  function markNpcDone(npcId) {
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
    let leveledUp = false;
    while (state.xp >= state.level * 80) {
      state.xp -= state.level * 80;
      state.level += 1;
      state.maxHp += 15;
      state.maxMp += 10;
      const bounds = getEffectiveBounds(state);
      state.hp = bounds.maxHp;
      state.mp = bounds.maxMp;
      leveledUp = true;
    }
    return leveledUp;
  }

  function completeNpcStage(npcId, opts = {}) {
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

  function isWorldUnlocked(worldId, activeMapId) {
    const wid = String(worldId || '').trim();
    if (!wid || wid === 'ghibli-valley') return true;
    if (activeMapId && String(activeMapId) === wid) return true;
    const visited = state.visitedWorlds || {};
    const seen = state.seenOpenings || {};
    if (visited[wid] || seen[wid]) return true;

    const clears = state.bossClears || {};
    const doneNpcs = state.completedNpcs || {};
    const npcStages = state.npcStages || {};
    const clueIds = new Set((Array.isArray(state.clues) ? state.clues : []).map((c) => c && c.id).filter(Boolean));
    const hasNpcOrCluePrefix = (cluePrefix, npcPrefix, ownBossId) => {
      if (ownBossId && (clears[ownBossId]?.count || 0) > 0) return true;
      for (const cid of clueIds) {
        if (cid.startsWith(cluePrefix)) return true;
      }
      for (const nid of Object.keys(doneNpcs)) {
        if (doneNpcs[nid] && nid.startsWith(npcPrefix)) return true;
      }
      for (const [nid, rec] of Object.entries(npcStages)) {
        if (nid.startsWith(npcPrefix) && rec && (rec.stage > 0 || rec.mistakes > 0)) return true;
      }
      return false;
    };

    if (wid === 'taohuagu') {
      return Boolean((clears.boss_portal_warden?.count || 0) >= 1 || hasNpcOrCluePrefix('clue_thg_', 'npc_thg_', 'boss_sylvan_guardian'));
    }
    if (wid === 'dragon-masters-world') {
      return Boolean((clears.boss_sylvan_guardian?.count || 0) >= 1 || hasNpcOrCluePrefix('clue_drg_', 'npc_drg_', 'boss_dragon_master'));
    }
    if (wid === 'van-gogh-world') {
      return Boolean((clears.boss_dragon_master?.count || 0) >= 1 || (clears.boss_vangogh_spirit?.count || 0) >= 1 || seen['van-gogh-world'] || visited['van-gogh-world']);
    }
    if (wid === 'qingming-shanghe-tu') {
      return Boolean((clears.boss_vangogh_spirit?.count || 0) >= 1 || (clears.boss_qingming_qilin?.count || 0) >= 1 || seen['qingming-shanghe-tu'] || visited['qingming-shanghe-tu']);
    }
    if (wid === 'oriental-cyberpunk-world') {
      return Boolean((clears.boss_qingming_qilin?.count || 0) >= 1 || seen['chocolate-world'] || visited['chocolate-world'] || hasNpcOrCluePrefix('clue_cyb_', 'npc_cyb_', 'boss_cyber_overlord'));
    }
    if (wid === 'egypt-giza-world') {
      return Boolean((clears.boss_cyber_overlord?.count || 0) >= 1 || (clears.boss_egypt_guardian?.count || 0) >= 1 || seen['egypt-giza-world'] || visited['egypt-giza-world']);
    }
    if (wid === 'mars-world') {
      return Boolean((clears.boss_egypt_guardian?.count || 0) >= 1 || seen['egypt-giza-world'] || visited['egypt-giza-world'] || hasNpcOrCluePrefix('clue_mrs_', 'npc_mrs_', 'boss_pyro_overlord'));
    }
    if (wid === 'rainbow-crystal-world') {
      return Boolean((clears.boss_pyro_overlord?.count || 0) >= 1 || (clears.boss_crystal_guardian?.count || 0) >= 1 || seen['rainbow-crystal-world'] || visited['rainbow-crystal-world']);
    }
    if (wid === 'celestial-palace') {
      return Boolean((clears.boss_crystal_guardian?.count || 0) >= 1 || seen['rainbow-crystal-world'] || visited['rainbow-crystal-world'] || hasNpcOrCluePrefix('clue_cel_', 'npc_cel_', 'boss_celestial_guardian'));
    }
    if (wid === 'oriental-cyberpunk-finale') {
      return Boolean((clears.boss_celestial_guardian?.count || 0) >= 1 || (clears.boss_cyber_finale_trio?.count || 0) >= 1);
    }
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

  function getHabitSummary() {
    ensureDailyHabitReset(state, true);
    const h = state.habitState || createDefaultHabitState();
    const activeCount = [h.bagOrganized, h.toolsTidy, h.scheduleActive, h.routineAligned].filter(Boolean).length;
    const vals = getHabitBonusValues(state.level);
    return {
      habitDate: h.habitDate,
      bagOrganized: Boolean(h.bagOrganized),
      toolsTidy: Boolean(h.toolsTidy),
      scheduleActive: Boolean(h.scheduleActive),
      routineAligned: Boolean(h.routineAligned),
      dailyClaimed: Object.assign({ backpack: false, tools: false, schedule: false, routine: false }, h.dailyClaimed || {}),
      activeCount,
      totalCount: 4,
      habitStreak: Number(h.habitStreak) || 0,
      potentialBuffs: {
        speedPct: vals.speedPct,
        atk: vals.atk,
        mp: vals.mp,
        hp: vals.hp
      },
      buffs: {
        speedPct: h.bagOrganized ? vals.speedPct : 0,
        atk: h.toolsTidy ? vals.atk : 0,
        mp: h.scheduleActive ? vals.mp : 0,
        hp: h.routineAligned ? vals.hp : 0
      }
    };
  }

  function markBeastDefeated(instanceId) {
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
    const milestone = Math.max(1, Number((DATA && DATA.WILD_CORE_MILESTONE) || 10));
    const chance = Number.isFinite(DATA && DATA.WILD_CORE_DROP_CHANCE) ? DATA.WILD_CORE_DROP_CHANCE : 0.40;
    const wid = String(worldId || 'ghibli-valley');
    const coreId = (DATA && DATA.WORLD_CORE_DROPS && DATA.WORLD_CORE_DROPS[wid]) || null;

    state.battleStats = Object.assign({ wins: 0, totalHerbs: 0, worldKills: {} }, state.battleStats || {});
    state.battleStats.worldKills = Object.assign({}, state.battleStats.worldKills || {});
    const addN = Math.max(1, Math.floor(Number(defeatedCount) || 1));
    const prevKills = Math.max(0, Number(state.battleStats.worldKills[wid]) || 0);
    const nextKills = prevKills + addN;
    state.battleStats.worldKills[wid] = nextKills;

    const rolls = Math.max(0, Math.floor(nextKills / milestone) - Math.floor(prevKills / milestone));
    let droppedQty = 0;
    if (coreId && rolls > 0) {
      for (let i = 0; i < rolls; i++) {
        if (Math.random() < chance) {
          droppedQty += 1;
          state.inventory[coreId] = (state.inventory[coreId] || 0) + 1;
          markItemUnsortedIfNonHerb(coreId);
        }
      }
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
      rolls,
      droppedQty
    };
  }

  function isBeastOnCooldown(instanceId, cooldownMs = 60000) {
    const t = state.defeatedBeasts && state.defeatedBeasts[instanceId];
    if (!t) return false;
    return (Date.now() - t) < cooldownMs;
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
    const requiresClues = opts.requiresClues !== undefined
      ? Boolean(opts.requiresClues)
      : (instanceId === 'boss_portal_warden');
    const raw = (state.bossClears && state.bossClears[instanceId]) || {};
    const count = Math.max(0, Math.floor(Number(raw.count) || 0));
    const lastClearedAt = Number(raw.lastClearedAt) || 0;
    const portalUnlockedUntil = Number(raw.portalUnlockedUntil) || 0;
    const permanentUnlocked = Boolean(raw.permanentUnlocked || count >= portalPermanentClears);
    const now = Date.now();
    const remainingMs = permanentUnlocked ? Infinity : Math.max(0, portalUnlockedUntil - now);
    const portalOpen = Boolean(permanentUnlocked || remainingMs > 0);
    const clues = getClueProgress(opts.requiredClueIds);
    const cluesReady = requiresClues ? clues.allCollected : true;
    const canChallenge = requiresClues
      ? (cluesReady && !portalOpen && count < maxClears)
      : (!portalOpen && count < maxClears);
    let lockReason = null;
    if (permanentUnlocked || count >= maxClears) lockReason = 'max_clears';
    else if (remainingMs > 0) lockReason = 'pass_active';
    else if (requiresClues && !cluesReady) lockReason = 'need_clues';
    return {
      count,
      maxClears,
      portalPermanentClears,
      lastClearedAt,
      portalUnlockedUntil,
      permanentUnlocked,
      remainingMs,
      portalOpen,
      clues,
      cluesReady,
      requiresClues,
      lockReason,
      canChallenge
    };
  }

  function recordBossClear(instanceId = 'boss_portal_warden', { maxClears = 3, portalPermanentClears = 3, unlockDurationMs = 3 * 24 * 60 * 60 * 1000 } = {}) {
    const now = Date.now();
    state.bossClears = Object.assign({}, state.bossClears || {});
    const prev = state.bossClears[instanceId] || {};
    const nextCount = Math.min(maxClears, Math.max(0, Math.floor(Number(prev.count) || 0)) + 1);
    const permanentUnlocked = Boolean(prev.permanentUnlocked || nextCount >= portalPermanentClears);
    state.bossClears[instanceId] = {
      count: nextCount,
      lastClearedAt: now,
      portalUnlockedUntil: permanentUnlocked ? now + 365 * 24 * 60 * 60 * 1000 : (now + unlockDurationMs),
      permanentUnlocked
    };
    state.defeatedBeasts = Object.assign({}, state.defeatedBeasts || {});
    state.defeatedBeasts[instanceId] = now;
    state.battleStats.wins = (state.battleStats.wins || 0) + 1;
    commit(true);
    return getBossClearRecord(instanceId, { maxClears, portalPermanentClears });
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

  function forgeClanRelicFromCore(clanId = 'dragon') {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const dataRef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    const cfg = getBossCoreConfig(clanId);
    const relics = cfg.relicIds || [];
    const ownedSet = new Set(Array.isArray(state.ownedEquip) ? state.ownedEquip : []);
    const missing = relics.filter((id) => !ownedSet.has(id));
    const clanLabel = isEn ? cfg.nameEn : cfg.name;
    if (missing.length === 0) {
      return { ok: false, reason: isEn ? `All ${relics.length} ${clanLabel} relics already unlocked` : `${clanLabel} ${relics.length} 件套已全部集齐` };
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
    const chosenId = missing[0];
    if (!Array.isArray(state.ownedEquip)) state.ownedEquip = [];
    state.ownedEquip.push(chosenId);
    commit(true);
    return { ok: true, itemId: chosenId, gold: state.gold, clanId: cfg.clanId };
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
    return JSON.stringify(getState(), null, 2);
  }

  function importSaveJson(rawText) {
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
    const valid = new Set(['casual-girl', 'chinese-chef', 'none']);
    const loaderValid = Boolean(avatarId && global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader && typeof global.GHIBLI_RPG.AvatarLoader.isValidAvatar === 'function' && global.GHIBLI_RPG.AvatarLoader.isValidAvatar(avatarId));
    const looksLikeGlbId = typeof avatarId === 'string' && avatarId !== 'glb_dragon' && avatarId !== 'glb_limuny' && /^glb_[a-zA-Z0-9_-]+$/.test(avatarId);
    state.avatarId = (valid.has(avatarId) || loaderValid || looksLikeGlbId) ? avatarId : 'casual-girl';
    commit(true);
    return state.avatarId;
  }

  function grantEquip(itemId) {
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
    if (!state.ownedEquip.includes(itemId)) state.ownedEquip.push(itemId);
    state.equipped = Object.assign({}, state.equipped || {});
    state.equipped[slot] = itemId;
    commit(true);
    return true;
  }

  function unequipSlot(slot) {
    if (!slot || !state.equipped) return;
    state.equipped[slot] = null;
    commit(true);
  }

  function buyEquip(itemId, price = 0) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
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

  function sellEquip(itemId) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (!Array.isArray(state.ownedEquip) || !state.ownedEquip.includes(itemId)) {
      return { ok: false, reason: isEn ? 'Equipment not owned' : '尚未拥有该装备' };
    }
    const equippedVals = Object.values(state.equipped || {});
    if (equippedVals.includes(itemId)) {
      return { ok: false, reason: isEn ? 'Unequip gear before selling' : '请先卸下正在穿戴的装备' };
    }
    const eqMgr = global.GHIBLI_EQUIP;
    const item = eqMgr && eqMgr.getItem ? eqMgr.getItem(itemId) : null;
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
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const cost = getSkillUpgradeCost(skillId);
    if (!cost) return { ok: false, reason: isEn ? 'Unknown skill' : '未知技能' };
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
    commit(true);
    return { ok: true, level: nextLv, gold: state.gold };
  }

  function craftHerb(recipeId) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const recipes = (global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.HERB_ALCHEMY_RECIPES) || [];
    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe) return { ok: false, reason: isEn ? 'Unknown alchemy recipe' : '未知炼药配方' };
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

  function isSkillUnlocked(skillId) {
    if (!skillId) return false;
    return Array.isArray(state.unlockedSkills) && state.unlockedSkills.includes(String(skillId));
  }

  function unlockSkill(skillId) {
    const id = String(skillId || '').trim();
    if (!id) return false;
    state.unlockedSkills = Array.isArray(state.unlockedSkills) ? state.unlockedSkills.slice() : [];
    if (state.unlockedSkills.includes(id)) return false;
    state.unlockedSkills.push(id);
    commit(true);
    return true;
  }

  function refineEquip(itemId, crystalId) {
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
    const elements = (data && data.FIVE_ELEMENTS) || [];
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
    const nextRec = {
      level: cur.level + 1,
      bonusPct: cur.bonusPct + rollPct,
      lastRollPct: rollPct,
      crystalId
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

  function reset() {
    state = createDefaultState(state.playerId);
    commit(true);
    return getState();
  }

  async function syncToCloud() {
    if (cloudDisabled || typeof fetch !== 'function') return { ok: false, status: cloudStatus };
    cloudStatus = 'syncing';
    notify();
    try {
      const payload = Object.assign({}, state, {
        battleStats: Object.assign({}, state.battleStats || {}, {
          playerAge: state.playerAge,
          playerGender: getPlayerGender(),
          avatarId: state.avatarId,
          ownedEquip: state.ownedEquip,
          equipped: state.equipped,
          skillLevels: state.skillLevels,
          unlockedSkills: state.unlockedSkills,
          equipRefines: state.equipRefines,
          bossClears: state.bossClears,
          npcStages: state.npcStages,
          seenOpenings: state.seenOpenings,
          visitedWorlds: state.visitedWorlds,
          empathyCalms: state.empathyCalms,
          habitState: state.habitState
        })
      });
      const res = await fetch('/api/player', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) cloudDisabled = true;
        cloudStatus = 'offline-local';
        notify();
        return { ok: false, status: cloudStatus };
      }
      cloudStatus = 'synced';
      notify();
      return { ok: true, status: cloudStatus };
    } catch (_) {
      cloudDisabled = true;
      cloudStatus = 'offline-local';
      notify();
      return { ok: false, status: cloudStatus };
    }
  }

  async function syncFromCloud() {
    if (cloudDisabled || typeof fetch !== 'function') return { ok: false, status: cloudStatus };
    cloudStatus = 'syncing';
    notify();
    try {
      const res = await fetch('/api/player?id=' + encodeURIComponent(state.playerId));
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) cloudDisabled = true;
        cloudStatus = 'offline-local';
        notify();
        return { ok: false, status: cloudStatus };
      }
      const data = await res.json();
      const remotePlayer = data && data.player;
      const remoteUpdatedAt = Number((remotePlayer && remotePlayer.updatedAt) || 0);
      const remoteLevel = Number((remotePlayer && remotePlayer.level) || 1);
      const staleLevelRegression = (state.level > remoteLevel) && ((state.updatedAt - remoteUpdatedAt) < 15000);
      if (remotePlayer && remoteUpdatedAt > state.updatedAt && !staleLevelRegression) {
        state = normalizeState(remotePlayer);
        saveToLocal(state);
      } else {
        await syncToCloud();
        return { ok: true, status: cloudStatus };
      }
      cloudStatus = 'synced';
      notify();
      return { ok: true, status: cloudStatus };
    } catch (_) {
      cloudDisabled = true;
      cloudStatus = 'offline-local';
      notify();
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
      if (!e || e.key === STORAGE_KEY) reloadFromLocal();
    });
    global.addEventListener('pageshow', (e) => {
      if (e && e.persisted) reloadFromLocal();
    });
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.PlayerStore = {
    MIN_PLAYER_AGE,
    MAX_PLAYER_AGE,
    DEFAULT_PLAYER_AGE,
    getState,
    reloadFromLocal,
    getPlayerAge,
    setPlayerAge,
    getPlayerGender,
    setPlayerGender,
    setProfile,
    setAvatarId,
    grantEquip,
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
    setHpMp,
    markNpcDone,
    getNpcProgress,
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
    markBeastDefeated,
    getWorldKillCount,
    recordWildKillsAndRollCore,
    isBeastOnCooldown,
    recordEmpathyCalm,
    getEmpathySummary,
    getBossClearRecord,
    recordBossClear,
    isPortalUnlocked,
    canChallengeBoss,
    transmuteRiftCoreToCrystal,
    forgeDragonRelicFromCore,
    transmuteBossCoreToCrystal,
    forgeClanRelicFromCore,
    setReturnState,
    consumeReturnState,
    exportSaveJson,
    importSaveJson,
    reset,
    syncToCloud,
    syncFromCloud,
    getCloudStatus,
    getCounts,
    subscribe
  };
})(window);
