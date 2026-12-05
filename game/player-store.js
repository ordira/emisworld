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
    }
  };

  const BOSS_TO_WORLD_ID = {};
  for (const [wId, req] of Object.entries(WORLD_CLEAR_REQUIREMENTS)) {
    if (req && req.bossId) BOSS_TO_WORLD_ID[req.bossId] = wId;
  }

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

  function generateUniqueId() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `AMY-${seg()}-${seg()}`;
  }

  function generatePublicHandle() {
    const chars = '23456789abcdefghjkmnpqrstuvwxyz';
    return 'h_' + Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }

  function createDefaultBackyard() {
    return {
      crystalPlots: 0,
      crystalSlots: [],
      herbPlots: 0,
      herbSlots: [],
      pondSpots: 0,
      pondSlots: [],
      ownedRods: ['rod_1_bamboo'],
      activeRodId: 'rod_1_bamboo'
    };
  }

  function createDefaultCottage() {
    return {
      ownedHouses: [],
      activeHouseId: null,
      ownedDecor: [],
      placed: {
        lamp: null,
        seat: null,
        table: null,
        rug: null,
        cornerL: null,
        cornerR: null,
        window: null
      },
      likesReceived: 0,
      likedToday: {}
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

  function createDefaultState(existingId, existingUniqueId, existingHandle) {
    return {
      version: 1,
      playerId: existingId || generatePlayerId(),
      uniqueId: existingUniqueId || generateUniqueId(),
      publicHandle: existingHandle || generatePublicHandle(),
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
      cyberStory: createDefaultCyberStory(),
      marsStory: createDefaultMarsStory(),
      celestialStory: createDefaultCelestialStory(),
      crystalStory: createDefaultCrystalStory(),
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
      backyard: createDefaultBackyard(),
      cottage: createDefaultCottage(),
      bazaar: createDefaultBazaar(),
      friends: [],
      returnState: null,
      updatedAt: Date.now()
    };
  }

  // Characters removed from the picker; saves that used them fall back to 'casual-girl'.
  const RETIRED_AVATAR_IDS = new Set(['glb_adventure_boy', 'glb_chibi_girl', 'glb_dino_boy', 'glb_unicorn']);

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
    const validAvatars = new Set(['casual-girl', 'chinese-chef', 'none']);
    const rawAvatar = raw.avatarId || cloudMirror.avatarId;
    const loaderValid = Boolean(rawAvatar && global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader && typeof global.GHIBLI_RPG.AvatarLoader.isValidAvatar === 'function' && global.GHIBLI_RPG.AvatarLoader.isValidAvatar(rawAvatar));
    const looksLikeGlbId = typeof rawAvatar === 'string' && rawAvatar !== 'glb_dragon' && rawAvatar !== 'glb_limuny' && !RETIRED_AVATAR_IDS.has(rawAvatar) && /^glb_[a-zA-Z0-9_-]+$/.test(rawAvatar);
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
    base.backyard = {
      crystalPlots: cPlots,
      crystalSlots: normSlotArr(rawBy.crystalSlots, 5, (s) => ({
        cropId: String(s.cropId || ''),
        qty: Math.max(1, Math.min(3, Math.floor(Number(s.qty) || 1))),
        plantedAt: Number(s.plantedAt) || 0,
        durationMs: Math.max(60000, Number(s.durationMs) || 24 * 3600000)
      })),
      herbPlots: hPlots,
      herbSlots: normSlotArr(rawBy.herbSlots, 5, (s) => ({
        cropId: String(s.cropId || ''),
        qty: Math.max(1, Math.min(5, Math.floor(Number(s.qty) || 1))),
        plantedAt: Number(s.plantedAt) || 0,
        durationMs: Math.max(60000, Number(s.durationMs) || 8 * 3600000)
      })),
      pondSpots: pSpots,
      pondSlots: normSlotArr(rawBy.pondSlots, 5, (s) => ({
        rodId: String(s.rodId || 'rod_1_bamboo'),
        fishCount: Math.max(1, Math.min(8, Math.floor(Number(s.fishCount) || 1))),
        startedAt: Number(s.startedAt) || 0,
        durationMs: Math.max(60000, Number(s.durationMs) || 15 * 60000)
      })),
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
    const ownedDecor = Array.isArray(rawCot.ownedDecor) ? Array.from(new Set(rawCot.ownedDecor.map(String).filter(Boolean))) : [];
    const rawPlaced = (rawCot.placed && typeof rawCot.placed === 'object') ? rawCot.placed : {};
    const placed = {};
    for (const k of Object.keys(defCot.placed)) {
      const val = rawPlaced[k] ? String(rawPlaced[k]) : null;
      placed[k] = (val && ownedDecor.includes(val)) ? val : null;
    }
    const rawLiked = (rawCot.likedToday && typeof rawCot.likedToday === 'object') ? rawCot.likedToday : {};
    const todayKey = getLocalDateKey();
    const likedToday = {};
    for (const [k, d] of Object.entries(rawLiked)) {
      if (d === todayKey) likedToday[String(k)] = d;
    }
    base.cottage = {
      ownedHouses,
      activeHouseId,
      ownedDecor,
      placed,
      likesReceived: Math.max(0, Math.floor(Number(rawCot.likesReceived) || 0)),
      likedToday
    };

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
    base.friends = [];
    for (const f of rawFriends) {
      if (!f || typeof f !== 'object' || !f.publicHandle) continue;
      const ph = String(f.publicHandle);
      if (seenHandles.has(ph)) continue;
      seenHandles.add(ph);
      base.friends.push({
        publicHandle: ph,
        nickname: String(f.nickname || '好友').slice(0, 24),
        level: Math.max(1, Math.floor(Number(f.level) || 1)),
        addedAt: Number(f.addedAt) || Date.now()
      });
    }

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
      .replace(/Amy[’']s\s+World/g, info.titleEn)
      .replace(/Amy[’']s/g, `${info.en}’s`)
      .replace(/\bAmy\b/g, info.en)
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

  function setProfile({ nickname, roomCode, playerAge, playerGender }) {
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    if (typeof nickname === 'string' && nickname.trim()) {
      const nextNick = nickname.trim().slice(0, 16);
      if (nextNick.length < 2) {
        return { ok: false, reason: isEn ? 'Nickname must be at least 2 characters' : '昵称至少需要 2 个字符' };
      }
      if (nextNick.toLowerCase() !== String(state.nickname || '').toLowerCase() && isNicknameTakenLocally(nextNick)) {
        return { ok: false, reason: isEn ? 'This nickname is already taken! Try another.' : '这个昵称已经被小伙伴占用啦，换一个吧！' };
      }
      state.nickname = nextNick;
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
    const prereqsReady = Boolean(clues.allCollected && npcs.allDone && crystalChakrasReady);
    const marsStoryReady = String(worldId || '').trim() !== 'mars-world' || Boolean(state.marsStory && state.marsStory.crystalPortalOpened);
    return {
      clues,
      cluesReady: clues.allCollected,
      doneNpcsCount: npcs.doneCount,
      totalNpcsCount: npcs.totalCount,
      missingNpcIds: npcs.missingIds,
      npcsReady: npcs.allDone,
      crystalChakrasLit,
      crystalChakrasReady,
      prereqsReady,
      marsStoryReady,
      bossClearsCount,
      bossCleared,
      worldCleared: Boolean(prereqsReady && bossCleared && marsStoryReady)
    };
  }

  function isWorldCleared(worldId) {
    return getWorldPrereqStatus(worldId).worldCleared;
  }

  function isWorldUnlocked(worldId, activeMapId) {
    const wid = String(worldId || '').trim();
    if (!wid || wid === 'ghibli-valley') return true;
    if (activeMapId && String(activeMapId) === wid) return true;

    if (wid === 'taohuagu') return isWorldCleared('ghibli-valley');
    if (wid === 'dragon-masters-world') return isWorldCleared('taohuagu');
    if (wid === 'van-gogh-world') return isWorldCleared('dragon-masters-world');
    if (wid === 'qingming-shanghe-tu') return isWorldCleared('van-gogh-world');
    if (wid === 'candy-clay-world' || wid === 'chocolate-world' || wid === 'oriental-cyberpunk-world') {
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
    const mappedWorldId = BOSS_TO_WORLD_ID[instanceId];
    const worldReq = mappedWorldId ? WORLD_CLEAR_REQUIREMENTS[mappedWorldId] : null;
    const reqClueIds = (Array.isArray(opts.requiredClueIds) && opts.requiredClueIds.length > 0)
      ? opts.requiredClueIds
      : (worldReq ? worldReq.clues : undefined);
    const reqNpcIds = (Array.isArray(opts.requiredNpcIds) && opts.requiredNpcIds.length > 0)
      ? opts.requiredNpcIds
      : (worldReq ? worldReq.npcs : []);
    const requiresClues = opts.requiresClues !== undefined
      ? Boolean(opts.requiresClues)
      : Boolean(worldReq ? worldReq.clues.length > 0 : (instanceId === 'boss_portal_warden'));
    const requiresNpcs = opts.requiresNpcs !== undefined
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
    const prereqsBaseReady = Boolean(cluesReady && npcsReady);
    const rawPassActive = Boolean(rawPermanent || rawRemainingMs > 0);
    const needMarsElder = Boolean(
      instanceId === 'boss_pyro_overlord' &&
      count >= 1 &&
      !(state.marsStory && state.marsStory.crystalPortalOpened)
    );
    const crystalChakrasLit = Math.max(0, Math.min(7, Math.floor(Number(state.crystalStory && state.crystalStory.litChakras) || 0)));
    const needCrystalChakras = Boolean(
      instanceId === 'boss_crystal_guardian' &&
      crystalChakrasLit < 7
    );
    const prereqsReady = Boolean(prereqsBaseReady && !needCrystalChakras);
    const permanentUnlocked = Boolean(prereqsReady && rawPermanent && !needMarsElder);
    const remainingMs = (prereqsReady && !needMarsElder) ? rawRemainingMs : 0;
    const portalOpen = Boolean(prereqsReady && rawPassActive && !needMarsElder);
    const canChallenge = Boolean(prereqsReady && !rawPassActive && count < maxClears);
    let lockReason = null;
    if (!cluesReady) lockReason = 'need_clues';
    else if (!npcsReady) lockReason = 'need_npcs';
    else if (needCrystalChakras) lockReason = 'need_crystal_chakras';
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
    const looksLikeGlbId = typeof avatarId === 'string' && avatarId !== 'glb_dragon' && avatarId !== 'glb_limuny' && !RETIRED_AVATAR_IDS.has(avatarId) && /^glb_[a-zA-Z0-9_-]+$/.test(avatarId);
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
    const crystalPrice = Number(cDef && cDef.buyPrice) || 90;
    const stepCostGold = 5 * 47 + crystalPrice;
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
    if (!Array.isArray(state.backyard.ownedRods) || !state.backyard.ownedRods.length) state.backyard.ownedRods = ['rod_1_bamboo'];
    if (!state.backyard.activeRodId) state.backyard.activeRodId = 'rod_1_bamboo';
    if (!state.cottage || typeof state.cottage !== 'object') state.cottage = createDefaultCottage();
    if (!state.bazaar || typeof state.bazaar !== 'object') state.bazaar = createDefaultBazaar();
    if (!Array.isArray(state.friends)) state.friends = [];
  }

  function getMaxPlotCap(levelOpt) {
    const lv = Math.max(1, Math.floor(Number(levelOpt !== undefined ? levelOpt : state.level) || 1));
    return Math.min(5, 1 + Math.floor(lv / 20));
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
    return Array.isArray(arr) ? (arr[owned] || null) : null;
  }

  function buyBackyardPlot(zone) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const meta = getBackyardZoneMeta(zone);
    if (!meta) return { ok: false, reason: isEn ? 'Invalid zone' : '未知区域' };
    const owned = state.backyard[meta.countKey] || 0;
    const cap = getMaxPlotCap();
    if (owned >= 5) return { ok: false, reason: isEn ? 'Max 5 plots reached' : '已达 5 块地封顶上限' };
    if (owned >= cap) {
      const needLv = owned * 20;
      return {
        ok: false,
        reason: isEn ? `Reach Lv.${needLv} to unlock plot #${owned + 1}` : `需升级到 Lv.${needLv} 才可加购第 ${owned + 1} 块`
      };
    }
    const price = getNextPlotPrice(zone);
    if (!price) return { ok: false, reason: isEn ? 'Unavailable' : '不可购买' };
    if (state.gold < price) return { ok: false, reason: isEn ? `Need ${price} Gold` : `需要 ${price} 金币` };
    state.gold -= price;
    state.backyard[meta.countKey] = owned + 1;
    commit(true);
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
    const dur = Math.max(60000, Number(rec.durationMs) || 15 * 60000);
    const elapsed = Math.max(0, nowMs - startTs);
    const spoilAt = dur * 2;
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
    return { ok: true, slotIdx, crop, qty: q };
  }

  function startFishing(slotIdx) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const st = getPlotStatus('pond', slotIdx);
    if (st.status !== 'empty') return { ok: false, reason: isEn ? 'Fishing spot is busy' : '该钓位当前不可下竿' };
    const rod = (bd && bd.getRodDef && bd.getRodDef(state.backyard.activeRodId)) || { id: 'rod_1_bamboo', fishCount: 1 };
    const dur = (bd && bd.POND_DURATION_MS) || (15 * 60000);
    state.backyard.pondSlots[slotIdx] = {
      rodId: rod.id,
      fishCount: Math.max(1, Math.min(8, Number(rod.fishCount) || 1)),
      startedAt: Date.now(),
      durationMs: dur
    };
    commit(true);
    return { ok: true, slotIdx, rodId: rod.id, fishCount: state.backyard.pondSlots[slotIdx].fishCount };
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
      const qty = Math.max(1, Number(rec.qty) || 1);
      state.inventory[rec.cropId] = (state.inventory[rec.cropId] || 0) + qty;
      if (zone === 'crystal') markItemUnsortedIfNonHerb(rec.cropId);
      else state.battleStats.totalHerbs = (state.battleStats.totalHerbs || 0) + qty;
      commit(true);
      const itemDef = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA && global.GHIBLI_RPG.DATA.ITEMS && global.GHIBLI_RPG.DATA.ITEMS[rec.cropId];
      return { ok: true, zone, itemId: rec.cropId, qty, item: itemDef };
    }

    // Pond: deterministic 1..8 fish -> 1..8 random five-element essences
    const fishCount = Math.max(1, Math.min(8, Number(rec.fishCount) || 1));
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
    return true;
  }

  function debugShiftBackyardTime(deltaMs) {
    ensureSocialContainers();
    const shift = Number(deltaMs) || 0;
    for (let i = 0; i < 5; i++) {
      if (state.backyard.crystalSlots[i]) state.backyard.crystalSlots[i].plantedAt -= shift;
      if (state.backyard.herbSlots[i]) state.backyard.herbSlots[i].plantedAt -= shift;
      if (state.backyard.pondSlots[i]) state.backyard.pondSlots[i].startedAt -= shift;
    }
    commit(false);
    return true;
  }

  function buyFishingRod(rodId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const rod = bd && bd.getRodDef && bd.getRodDef(rodId);
    if (!rod) return { ok: false, reason: isEn ? 'Unknown fishing rod' : '未知渔具' };
    if (state.backyard.ownedRods.includes(rodId)) return { ok: false, reason: isEn ? 'Already owned' : '已拥有该渔具' };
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

  function getSimSaleDelayMs(discountPct) {
    const pct = Number(discountPct) || 75;
    if (pct <= 60) return 25 * 1000;
    if (pct <= 75) return 75 * 1000;
    if (pct <= 85) return 180 * 1000;
    return 420 * 1000;
  }

  function listEquipOnBazaar(itemId, discountPct = 75) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const eqMgr = global.GHIBLI_EQUIP;
    const item = eqMgr && eqMgr.getItem ? eqMgr.getItem(itemId) : null;
    if (!item || !Array.isArray(state.ownedEquip) || !state.ownedEquip.includes(itemId)) {
      return { ok: false, reason: isEn ? 'Equipment not owned' : '尚未拥有该装备' };
    }
    if (Object.values(state.equipped || {}).includes(itemId)) {
      return { ok: false, reason: isEn ? 'Unequip gear before listing' : '请先卸下正在穿戴的装备再挂牌' };
    }
    if (!eqMgr.isRefinable || !eqMgr.isRefinable(item)) {
      return { ok: false, reason: isEn ? 'Only refinable gear & relics can be listed' : '仅可炼化高级装备与神器可在此挂牌' };
    }
    const refineRec = state.equipRefines && state.equipRefines[itemId];
    if (!refineRec || Number(refineRec.level) < 1) {
      return { ok: false, reason: isEn ? 'Refine gear at least once before listing' : '需先经过至少 1 次炼化才可上糖巧集市挂牌' };
    }
    const pct = Math.max(50, Math.min(95, Math.round((Number(discountPct) || 75) / 5) * 5));
    const val = computeEquipMarketValue(itemId, refineRec);
    const askPrice = Math.max(1, Math.round(val.marketPrice * pct / 100));
    const now = Date.now();
    const listing = {
      listingId: 'lst_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'equip',
      itemId,
      refine: Object.assign({}, refineRec),
      marketPrice: val.marketPrice,
      discountPct: pct,
      askPrice,
      status: 'active',
      createdAt: now,
      expectedSaleAt: now + getSimSaleDelayMs(pct)
    };
    state.ownedEquip = state.ownedEquip.filter((id) => id !== itemId);
    delete state.equipRefines[itemId];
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
    const inUse = (state.backyard.pondSlots || []).some((s) => s && s.rodId === rodId);
    if (inUse) return { ok: false, reason: isEn ? 'Finish active fishing cast first' : '该渔具正在鱼塘垂钓中，请收竿后再挂牌' };
    const pct = Math.max(50, Math.min(95, Math.round((Number(discountPct) || 75) / 5) * 5));
    const askPrice = Math.max(1, Math.round(rod.price * pct / 100));
    const now = Date.now();
    const listing = {
      listingId: 'lst_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'rod',
      rodId,
      marketPrice: rod.price,
      discountPct: pct,
      askPrice,
      status: 'active',
      createdAt: now,
      expectedSaleAt: now + getSimSaleDelayMs(pct)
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
      if (lst && lst.status === 'active' && nowMs >= Number(lst.expectedSaleAt || 0)) {
        lst.status = 'sold';
        lst.soldAt = nowMs;
        changed = true;
      }
    }
    if (changed) commit(true);
    return changed;
  }

  function simulateInstantBazaarSale(listingId) {
    ensureSocialContainers();
    const lst = state.bazaar.myListings.find((l) => l && l.listingId === listingId && l.status === 'active');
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
    } else {
      if (!state.ownedEquip.includes(lst.itemId)) state.ownedEquip.push(lst.itemId);
      if (lst.refine) state.equipRefines[lst.itemId] = Object.assign({}, lst.refine);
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

  function getSimBazaarOffers() {
    ensureSocialContainers();
    const bd = getByData();
    const sims = (bd && bd.SIM_FRIENDS) || [];
    const bought = new Set(state.bazaar.boughtSimIds || []);
    const out = [];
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
            askPrice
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
            askPrice
          });
        }
      }
    }
    return out;
  }

  function buySimBazaarOffer(offerId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const offer = getSimBazaarOffers().find((o) => o.offerId === offerId);
    if (!offer) return { ok: false, reason: isEn ? 'Offer no longer available' : '该商品已被买走或下架' };
    if (state.gold < offer.askPrice) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    if (offer.kind === 'rod') {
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
    return { ok: true, offer, gold: state.gold };
  }

  function buyCottageHouse(houseId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const house = bd && bd.getHouseDef && bd.getHouseDef(houseId);
    if (!house) return { ok: false, reason: isEn ? 'Unknown house model' : '未知小屋户型' };
    if (state.cottage.ownedHouses.includes(houseId)) return { ok: false, reason: isEn ? 'Already owned' : '已拥有该户型' };
    if (state.gold < house.price) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    state.gold -= house.price;
    state.cottage.ownedHouses.push(houseId);
    state.cottage.activeHouseId = houseId;
    commit(true);
    return { ok: true, house, gold: state.gold };
  }

  function selectCottageHouse(houseId) {
    ensureSocialContainers();
    if (!state.cottage.ownedHouses.includes(houseId)) return false;
    state.cottage.activeHouseId = houseId;
    commit(true);
    return true;
  }

  function buyCottageDecor(decorId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const decor = bd && bd.getDecorDef && bd.getDecorDef(decorId);
    if (!decor) return { ok: false, reason: isEn ? 'Unknown decor item' : '未知家居道具' };
    if (state.cottage.ownedDecor.includes(decorId)) return { ok: false, reason: isEn ? 'Already owned' : '已拥有该家居' };
    if (state.gold < decor.price) return { ok: false, reason: isEn ? 'Not enough gold' : '金币不足' };
    state.gold -= decor.price;
    state.cottage.ownedDecor.push(decorId);
    state.cottage.placed[decor.slot] = decorId;
    commit(true);
    return { ok: true, decor, gold: state.gold };
  }

  function sellCottageDecor(decorId) {
    ensureSocialContainers();
    const isEn = (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang() === 'en');
    const bd = getByData();
    const decor = bd && bd.getDecorDef && bd.getDecorDef(decorId);
    if (!decor || !state.cottage.ownedDecor.includes(decorId)) {
      return { ok: false, reason: isEn ? 'Item not owned' : '尚未拥有该家居' };
    }
    if (state.cottage.placed[decor.slot] === decorId) {
      return { ok: false, reason: isEn ? 'Remove from cottage before selling' : '请先从小屋撤下再出售' };
    }
    const gained = Math.max(1, Math.floor(decor.price / 2));
    state.cottage.ownedDecor = state.cottage.ownedDecor.filter((id) => id !== decorId);
    state.gold += gained;
    commit(true);
    return { ok: true, gained, gold: state.gold };
  }

  function placeCottageDecor(slotKey, decorId) {
    ensureSocialContainers();
    if (!Object.prototype.hasOwnProperty.call(state.cottage.placed, slotKey)) return false;
    if (!decorId) {
      state.cottage.placed[slotKey] = null;
      commit(true);
      return true;
    }
    const bd = getByData();
    const decor = bd && bd.getDecorDef && bd.getDecorDef(decorId);
    if (!decor || decor.slot !== slotKey || !state.cottage.ownedDecor.includes(decorId)) return false;
    state.cottage.placed[slotKey] = decorId;
    commit(true);
    return true;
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
    return { ok: true, profile: sanitizeFriendMatch(found), alreadyFriend: already };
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
    commit(true);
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

  function getFriendsList() {
    ensureSocialContainers();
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

  function getFriendCottage(publicHandle) {
    ensureSocialContainers();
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

  function reset() {
    state = createDefaultState(state.playerId, state.uniqueId, state.publicHandle);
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
          cyberStory: state.cyberStory,
          marsStory: state.marsStory,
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
    getHeroInfo,
    formatHeroText,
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
    getCrystalStory,
    updateCrystalStory,
    lightNextCrystalChakra,
    unlockBoxBreathing,
    recordBoxBreathing,
    markBeastDefeated,
    getWorldKillCount,
    recordWildKillsAndRollCore,
    isBeastOnCooldown,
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
    exportSaveJson,
    importSaveJson,
    reset,
    syncToCloud,
    syncFromCloud,
    getCloudStatus,
    getCounts,
    subscribe,
    getMaxPlotCap,
    getNextPlotPrice,
    buyBackyardPlot,
    getPlotStatus,
    plantCrystal,
    plantHerb,
    startFishing,
    harvestPlot,
    clearSpoiledPlot,
    debugShiftBackyardTime,
    buyFishingRod,
    equipFishingRod,
    computeEquipMarketValue,
    listEquipOnBazaar,
    listRodOnBazaar,
    tickSimBazaarSales,
    simulateInstantBazaarSale,
    cancelBazaarListing,
    claimBazaarSale,
    getSimBazaarOffers,
    buySimBazaarOffer,
    buyCottageHouse,
    selectCottageHouse,
    buyCottageDecor,
    sellCottageDecor,
    placeCottageDecor,
    lookupFriendByUniqueId,
    addFriendByUniqueId,
    removeFriend,
    getFriendsList,
    getFriendCottage,
    likeFriendCottage
  };
})(window);
