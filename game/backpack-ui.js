/* ==========================================================================
   Emi's World · Backpack UI  (GHIBLI_RPG.BackpackUI)
   --------------------------------------------------------------------------
   One module for every backpack screen:
     • VIEWS — items / herbs / clues / quests / habits / profile + stats hero.
       backpack.html (the full page) renders its panels with these.
     • LITE BAG — the in-scene pop-up bag. On any 3D world page it:
         - opens instead of leaving the scene when the world's Bag button
           (#btn-backpack, #wrpg-lnk-bag or any [data-bag-lite]) is clicked,
         - toggles with the B key, closes with Esc,
         - adds a 🎒 Bag button next to the Market button on worlds that
           have no Bag button of their own.
   Look & feel come from ui-themes (same tokens as the full page and Market).
   Words live in STR below (EN + 中文).

   Page hooks (optional):
     BackpackUI.configure({ beforeLeave: fn, onMoodSelect: fn })
     BackpackUI.openLite({ tab: 'herbs', focusZone: 'essence' })
   ========================================================================== */
(function (global) {
  'use strict';
  if (global.GHIBLI_RPG && global.GHIBLI_RPG.BackpackUI) return;

  const doc = global.document;
  const SELF_SRC = (doc && doc.currentScript && doc.currentScript.src) || '';
  const ROOT = SELF_SRC ? SELF_SRC.replace(/game\/backpack-ui\.js(\?.*)?$/, '') : '';

  const refs = () => {
    const R = global.GHIBLI_RPG || {};
    return { DATA: R.DATA, Store: R.PlayerStore, I18N: R.I18N, NAV: R.NAV, UITheme: R.UITheme, Habit: R.HabitWidgets, EQUIP: global.GHIBLI_EQUIP };
  };

  /* ------------------------- All words (EN / 中文) ------------------------ */
  const STR = {
    en: {
      title: '🎒 Backpack', market: '🏮 Market', gear: '🛡️ Gear', atlas: '🌍 Map',
      full: '↗ Full page', fullTip: 'Open the full backpack page', close: 'Close (B)', bagBtn: () => '🎒 Bag', story: '📖 Story',
      tabs: { items: '🎒 Items', herbs: '🌿 Herbs', clues: '📜 Clues', quests: '🧭 Quests', habits: '📋 Habits', friends: '🤝 Friends', profile: '👤 Me' },
      xp: 'XP', hp: 'HP', mp: 'MP', gold: 'Gold', wins: 'Wins', herbsPicked: 'Herbs picked',
      cloudOn: '☁️ Synced', cloudOff: '💾 Saved', cloudOnTip: 'Synced with the cloud', cloudOffTip: 'Saved on this device',
      hpTip: (b, x) => `Base ${b} + gear & habits ${x}`,
      dragHint: 'Drag items into their boxes', sortAll: (p) => `🧹 Sort all · ⚡+${p}%`, sorted: (p) => `✅ Sorted · ⚡+${p}% speed`,
      collapseAll: 'Collapse all', expandAll: 'Expand all',
      zones: { new: '📥 New', essence: '✨ Essences', crystal: '💎 Crystals & Cores', relic: '📜 Scrolls & Loot' },
      dropHere: 'Drop here', use: 'Use', loading: 'Loading…',
      emptyItems: 'Your bag is empty — talk to mentors, win fights or visit the market!',
      emptyHerbs: 'No herbs yet — pick glowing herbs outside or buy some.',
      here: '📍 Here', locked: '🔒 ???', lockedRealm: (i) => `Realm ${i}`,
      clues: (a, b) => `📜 ${a}/${b}`, mentors: (a, b) => `💬 ${a}/${b}`,
      portalGo: (n) => `Go to ${n} ↗`, portalOpen: '✨ Portal open!', portalCleared: (a, b) => `✨ Guardian beaten (${a}/${b})`,
      bossAwake: (b) => `👑 ${b} is awake — go win!`, needClues: (t, b) => `🪨 Find all ${t} clues to wake ${b}`,
      clueLocked: (n) => `🔒 Finish ${n}'s trial to unlock`, aMentor: 'a mentor',
      forever: '✨ Open forever', openFor: (t) => `⏳ Open · ${t} left`, awakeRule: '👑 Awake! 1 win = 3 days · 3 wins = forever',
      needCluesShort: (a, b) => `🪨 Clues ${a}/${b}`, bossReady: '⚔️ Boss ready', lastWin: '🕒', never: 'Not beaten yet',
      kind: '🌸 Friendly', finale: '⚡ Final ×3', wins3: (a) => `👑 ${a}/3`,
      dh: (d, h) => `${d}d ${h}h`, h: (h) => `${h}h`,
      npcDone: (t) => `✅ ${t}/${t}`, npcWait: (s, t) => `⏳ ${s}/${t}`, npcReady: (t) => `0/${t}`, npcNow: (s, t) => `🎯 ${s}/${t}`,
      stage: (i) => `Stage ${i}`,
      nick: '🙂 Nickname', room: '🏰 Server / Room', age: '🎂 Age', gender: '🧑 Gender',
      genderGirl: '👧 Girl · Emi', genderBoy: '👦 Boy · Fred',
      save: '💾 Save', sync: '☁️ Sync', exp: '📤 Export', imp: '📥 Import', reset: '🗑️ Reset',
      roomNote: 'Rooms are opened by Admin. Entering a new room starts a fresh Lv.1 server save; previous room saves stay intact.',
      aaTitle: '🛡️ Healthy Play & Anti-Addiction Rules',
      aaCurrent: (age, min) => `Current age ${age} · Single-session limit ${min} min`,
      aaOnline: (t) => `Online ${t}`,
      aaRemain: (t) => `Remaining ${t}`,
      aaCooldown: (t) => `Rest cooldown active · ${t} left`,
      aaRules: [
        '• Ages 11–12 (and 10): auto sign-out after 35 minutes of cumulative online time in one session.',
        '• Age 13: auto sign-out after 45 minutes of cumulative online time in one session.',
        '• Ages 14–15: auto sign-out after 60 minutes of cumulative online time in one session.',
        '• 5-minute reminder: at 5 minutes remaining, the current map’s NPC pops up a proactive reminder.',
        '• 6-hour freeze: after single-session auto sign-out, a 6-hour cooldown begins before you can play again (signing out early keeps accumulated time until offline for 6 hours).'
      ],
      tUsed: (n, h, m) => `✓ ${n}  +${h} HP / +${m} MP`, tMoved: (n) => `✓ ${n} put away`,
      tAllSorted: (p) => `🎒 All sorted! ⚡+${p}% speed (+15💰 +10 XP)`, tSorted: (p, f) => `🎒 Sorted! ⚡+${p}%${f ? ' (+15💰 +10 XP)' : ''}`,
      tSaved: '✓ Profile saved', tSync: '☁️ Synced', tOffline: '💾 Saved on this device (offline)',
      tExport: '📤 Save file downloaded', tImport: '📥 Save restored', tImportFail: 'Import failed',
      confirmReset: 'Reset your backpack and level progress?', tReset: 'Progress reset',
      miniProgram: 'Mini Program',
      miniProgramTip: 'Open standalone Mini Programs hall (Lv.50+)',
      miniProgramLockedTip: 'Unlocks at Lv.50',
      miniProgramLocked: (lv) => `🔒 Reach Lv.50 to open Mini Programs (current Lv.${lv})!`
    },
    zh: {
      title: '🎒 背包', market: '🏮 集市', gear: '🛡️ 装备', atlas: '🌍 地图',
      full: '↗ 完整背包', fullTip: '打开完整背包页', close: '关闭 (B)', bagBtn: () => '🎒 背包', story: '📖 故事',
      tabs: { items: '🎒 物品', herbs: '🌿 草药', clues: '📜 线索', quests: '🧭 任务', habits: '📋 习惯', friends: '🤝 好友', profile: '👤 我的' },
      xp: '经验', hp: '气血', mp: '灵力', gold: '金币', wins: '胜场', herbsPicked: '采草药',
      cloudOn: '☁️ 已同步', cloudOff: '💾 已保存', cloudOnTip: '已与云端同步', cloudOffTip: '已保存在本机',
      hpTip: (b, x) => `基础 ${b} + 装备/习惯 ${x}`,
      dragHint: '把物品拖进对应的格子', sortAll: (p) => `🧹 一键整理 · ⚡+${p}%`, sorted: (p) => `✅ 已整理 · 移速 ⚡+${p}%`,
      collapseAll: '全部收起', expandAll: '全部展开',
      zones: { new: '📥 新物品', essence: '✨ 五行精魄', crystal: '💎 晶石与核心', relic: '📜 卷轴与战利品' },
      dropHere: '拖到这里', use: '使用', loading: '加载中…',
      emptyItems: '背包是空的——去找导师、打怪或逛集市吧！',
      emptyHerbs: '还没有草药——去野外采发光的草药，或在集市购买。',
      here: '📍 当前', locked: '🔒 ？？？', lockedRealm: (i) => `第 ${i} 域`,
      clues: (a, b) => `📜 ${a}/${b}`, mentors: (a, b) => `💬 ${a}/${b}`,
      portalGo: (n) => `前往 ${n} ↗`, portalOpen: '✨ 传送门已开启！', portalCleared: (a, b) => `✨ 守护者已击败（${a}/${b}）`,
      bossAwake: (b) => `👑「${b}」已苏醒——去挑战吧！`, needClues: (t, b) => `🪨 集齐 ${t} 条线索，唤醒「${b}」`,
      clueLocked: (n) => `🔒 完成「${n}」的试炼解锁`, aMentor: '本域导师',
      forever: '✨ 永久开放', openFor: (t) => `⏳ 开放中 · 还剩 ${t}`, awakeRule: '👑 已苏醒！赢 1 次开 3 天 · 赢 3 次永久',
      needCluesShort: (a, b) => `🪨 线索 ${a}/${b}`, bossReady: '⚔️ 可以挑战', lastWin: '🕒', never: '尚未通关',
      kind: '🌸 善良守护', finale: '⚡ 终局 ×3', wins3: (a) => `👑 ${a}/3`,
      dh: (d, h) => `${d}天${h}小时`, h: (h) => `${h}小时`,
      npcDone: (t) => `✅ ${t}/${t}`, npcWait: (s, t) => `⏳ ${s}/${t}`, npcReady: (t) => `0/${t}`, npcNow: (s, t) => `🎯 ${s}/${t}`,
      stage: (i) => `第 ${i} 阶`,
      nick: '🙂 昵称', room: '🏰 所在房间（区服）', age: '🎂 年龄', gender: '🧑 性别',
      genderGirl: '👧 女孩 · 艾米', genderBoy: '👦 男孩 · 弗雷德',
      save: '💾 保存', sync: '☁️ 同步', exp: '📤 导出', imp: '📥 导入', reset: '🗑️ 重置',
      roomNote: '房间（区服）由管理员开启。进入新房间将作为新服从 Lv.1 重新开始，原房间存档保留。',
      aaTitle: '🛡️ 健康游戏防沉迷说明',
      aaCurrent: (age, min) => `当前设置 ${age} 岁 · 单次在线上限 ${min} 分钟`,
      aaOnline: (t) => `本次已在线 ${t}`,
      aaRemain: (t) => `剩余时长 ${t}`,
      aaCooldown: (t) => `正在 6 小时休息冷冻期 · 还剩 ${t}`,
      aaRules: [
        '• 11–12 岁（含 10 岁）：单次在线累积满 35 分钟自动登出。',
        '• 13 岁：单次在线累积满 45 分钟自动登出。',
        '• 14–15 岁：单次在线累积满 60 分钟自动登出。',
        '• 倒计时 5 分钟提醒：剩余 5 分钟时，当前地图 NPC 将主动弹窗提醒。',
        '• 6 小时冷冻期：单次自动登出后需冷却 6 小时方可再次登录游玩（提前退出也会保留已累积时长，连续离线满 6 小时后清零）。'
      ],
      tUsed: (n, h, m) => `✓ ${n}  +${h} 气血 / +${m} 灵力`, tMoved: (n) => `✓「${n}」已放好`,
      tAllSorted: (p) => `🎒 全部整理好了！移速 ⚡+${p}%（+15💰 +10 经验）`, tSorted: (p, f) => `🎒 整理好了！⚡+${p}%${f ? '（+15💰 +10 经验）' : ''}`,
      tSaved: '✓ 档案已保存', tSync: '☁️ 已同步', tOffline: '💾 已保存在本机（离线）',
      tExport: '📤 存档已下载', tImport: '📥 存档已恢复', tImportFail: '导入失败',
      confirmReset: '确定要重置背包和等级进度吗？', tReset: '进度已重置',
      miniProgram: '小程序',
      miniProgramTip: '打开独立小程序游乐室（50级以上可进入）',
      miniProgramLockedTip: '50级以上解锁',
      miniProgramLocked: (lv) => `🔒 需要达到 Lv.50 才可开启「小程序」（当前 Lv.${lv}）！`
    }
  };
  const TAB_IDS = ['items', 'herbs', 'clues', 'quests', 'habits', 'friends', 'profile'];

  const T = (lang) => (lang === 'en' ? STR.en : STR.zh);
  const curLang = () => { const { I18N } = refs(); return I18N ? I18N.getLang() : 'en'; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pctOf = (a, b) => {
    const n = Number(b) > 0 ? Math.round((Number(a) / Number(b)) * 100) : 0;
    return Math.max(0, Math.min(100, n));
  };

  /* ------------------------- lazy dependencies -------------------------- */
  const scriptPromises = {};
  function loadScript(path, id) {
    if (scriptPromises[path]) return scriptPromises[path];
    scriptPromises[path] = new Promise((resolve) => {
      if (!doc) { resolve(); return; }
      const s = doc.createElement('script');
      if (id) s.id = id;
      s.src = ROOT + path;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      (doc.head || doc.documentElement).appendChild(s);
    });
    return scriptPromises[path];
  }

  async function ensureWorldData(R) {
    if (!R.WORLD_CONFIGS && !R.DATA?.WORLD_CONFIGS) await loadScript('game/world-rpg-data.js?v=20261217-lv30a');
    if (!R.DATA || !R.WORLD_CONFIGS || !R.WORLD_CLUES) return;
    if (!R.DATA.BEASTS?.boss_atlantis_echo) await loadScript('game/voyage-combat.js?v=20261222-voyage');
    if (!R.VoyageTrials) await loadScript('game/voyage-trials.js?v=20261222-voyage');
    if (R.VoyageTrials && !R.WORLD_CONFIGS['atlantis-world']) await loadScript('game/voyage-maps.js?v=20261222-voyage');
  }

  /** World pages load different script sets — fetch what the bag needs. */
  function ensureDeps() {
    const R = global.GHIBLI_RPG || {};
    const jobs = [];
    if (!R.UITheme && !(doc && doc.getElementById('ui-theme-manager-js'))) jobs.push(loadScript('ui-themes/theme-manager.js', 'ui-theme-manager-js'));
    jobs.push(ensureWorldData(R));
    if (!R.HabitWidgets) jobs.push(loadScript('game/habit-widgets.js'));
    if (!R.BACKYARD_DATA) jobs.push(loadScript('game/backyard-data.js?v=20261217-lv30a'));
    return Promise.all(jobs);
  }

  /* --------------------------- world registry --------------------------- */
  function buildWorldRegistry(st, activeSceneId) {
    const { DATA, Store } = refs();
    const WCFG = (global.GHIBLI_RPG && global.GHIBLI_RPG.WORLD_CONFIGS) || (DATA && DATA.WORLD_CONFIGS) || {};
    const seen = st.seenOpenings || {};
    const visited = st.visitedWorlds || {};
    const clears = st.bossClears || {};
    const doneNpcs = st.completedNpcs || {};
    const npcStages = st.npcStages || {};
    const clueSet = new Set((st.clues || []).map((c) => c && c.id).filter(Boolean));

    function hasAnyWorldActivity(worldId, clueIds, npcs) {
      if (activeSceneId === worldId || Boolean(visited[worldId]) || Boolean(seen[worldId])) return true;
      if ((clueIds || []).some((cid) => clueSet.has(cid))) return true;
      return (npcs || []).some((n) => Boolean(doneNpcs[n.id]) || (npcStages[n.id] && (npcStages[n.id].stage > 0 || npcStages[n.id].mistakes > 0)));
    }

    const defs = [{
      id: 'ghibli-valley', idx: 1, icon: '🌬️', title: '风之河谷', titleEn: 'Valley of the Wind',
      npcs: DATA.NPCS || [],
      clueIds: (DATA.CLUES_BY_ID ? Object.keys(DATA.CLUES_BY_ID) : ['clue_portal', 'clue_herbs', 'clue_beasts', 'clue_windmill']),
      requiresClues: true, bossInstanceId: 'boss_portal_warden', bossBeastId: 'portal_warden',
      bossMaxClears: 3, portalPermanentClears: 3,
      nextPortalFile: 'taohuagu.html', nextPortalIcon: '❀', nextPortalZh: '十里桃花谷', nextPortalEn: 'Peach Blossom Valley',
      unlocked: true
    }];

    const worldSpecs = [
      { id: 'taohuagu', idx: 2, icon: '🌸', nextPortalIcon: '🐉', prevBossId: 'boss_portal_warden' },
      { id: 'dragon-masters-world', idx: 3, icon: '🐉', nextPortalIcon: '🎨', prevBossId: 'boss_sylvan_guardian' },
      { id: 'van-gogh-world', idx: 4, icon: '🎨', nextPortalIcon: '🖼️', prevBossId: 'boss_dragon_master' },
      { id: 'qingming-shanghe-tu', idx: 5, icon: '🖼️', nextPortalIcon: '🌆', prevBossId: 'boss_vangogh_spirit' },
      { id: 'oriental-cyberpunk-world', idx: 6, icon: '🌆', nextPortalIcon: '🔺', prevBossId: 'boss_qingming_qilin', prevSceneKey: 'chocolate-world' },
      { id: 'egypt-giza-world', idx: 7, icon: '🔺', nextPortalIcon: '🚀', prevBossId: 'boss_cyber_overlord' },
      { id: 'mars-world', idx: 8, icon: '🚀', nextPortalIcon: '🌈', prevBossId: 'boss_egypt_guardian', prevSceneKey: 'egypt-giza-world' },
      { id: 'rainbow-crystal-world', idx: 9, icon: '🌈', nextPortalIcon: '☁️', prevBossId: 'boss_pyro_overlord' },
      { id: 'celestial-palace', idx: 10, icon: '☁️', nextPortalIcon: '⚡', prevBossId: 'boss_crystal_guardian', prevSceneKey: 'rainbow-crystal-world' },
      { id: 'atlantis-world', idx: 12, icon: '🌊', nextPortalIcon: '💎', voyage: true },
      { id: 'lava-crystal-world', idx: 13, icon: '💎', nextPortalIcon: '🌱', voyage: true },
      { id: 'alpha-world', idx: 14, icon: '🌱', nextPortalIcon: '💎', voyage: true }
    ];

    worldSpecs.forEach((sp) => {
      const cfg = WCFG[sp.id];
      if (!cfg) return;
      const bDef = (cfg.boss && cfg.boss.beastId && DATA.BEASTS) ? DATA.BEASTS[cfg.boss.beastId] : null;
      const bossMaxC = (bDef && bDef.maxClears) || 3;
      const permC = (bDef && bDef.portalPermanentClears) || bossMaxC || 3;
      const bossClearOk = sp.prevBossId ? ((clears[sp.prevBossId]?.count || 0) >= 1) : false;
      const prevVisitOk = sp.prevSceneKey ? Boolean(seen[sp.prevSceneKey] || visited[sp.prevSceneKey]) : false;
      const reqClues = cfg.boss && cfg.boss.requiresClues !== undefined ? Boolean(cfg.boss.requiresClues) : (Array.isArray(cfg.clueIds) && cfg.clueIds.length > 0);
      let mergedNpcs = cfg.npcs || [];
      let preserveNpcOrder = Boolean(sp.voyage);
      if (sp.id === 'oriental-cyberpunk-world') {
        const rawNpcs = [...mergedNpcs, ...((WCFG.hongyadong && WCFG.hongyadong.npcs) || [])];
        const order = ['npc_cyb_youth_duo', 'npc_cyb_xuanweizi', 'npc_hyd_mo', 'npc_cyb_roboshop'];
        const byId = new Map(rawNpcs.map((n) => [n.id, n]));
        mergedNpcs = [
          ...order.map((id) => byId.get(id)).filter(Boolean),
          ...rawNpcs.filter((n) => !order.includes(n.id))
        ];
        preserveNpcOrder = true;
      }
      defs.push({
        id: sp.id, idx: sp.idx, icon: sp.icon, title: cfg.title, titleEn: cfg.titleEn,
        npcs: mergedNpcs, preserveNpcOrder, clueIds: cfg.clueIds || [], requiresClues: reqClues, spawnPos: cfg.spawnPos,
        bossInstanceId: cfg.boss ? cfg.boss.instanceId : null,
        bossBeastId: cfg.boss ? cfg.boss.beastId : null,
        bossMaxClears: bossMaxC, portalPermanentClears: permC,
        nextPortalFile: sp.id === 'celestial-palace' ? 'oriental-cyberpunk-world.html' : (cfg.nextPortalFile || null),
        nextPortalIcon: sp.nextPortalIcon,
        nextPortalZh: sp.id === 'celestial-palace' ? '重返赛博终局' : (cfg.nextPortalZh || ''),
        nextPortalEn: sp.id === 'celestial-palace' ? 'Return to Cyberpunk Finale' : (cfg.nextPortalEn || ''),
        unlocked: sp.voyage ? Boolean(Store?.isWorldUnlocked?.(sp.id))
          : Boolean(bossClearOk || prevVisitOk || hasAnyWorldActivity(sp.id, cfg.clueIds, mergedNpcs))
      });
    });

    defs.push({
      id: 'oriental-cyberpunk-finale', idx: 11, icon: '⚡',
      title: '重返赛博 · 末日地堡三巨头', titleEn: 'Return to Cyberpunk · Bunker Trio Finale',
      npcs: [], clueIds: [], requiresClues: false,
      bossInstanceId: 'boss_cyber_finale_trio', bossBeastId: 'cyber_finale_darry',
      finaleNamesZh: '算力先知·达里·奥尔特 (Lv.120) / 幻乐造梦主·莫菲斯·金 & 铁壳永生者·维克多·克劳 (Lv.110 ×2)',
      finaleNamesEn: 'Darry Aurt (Lv.120) / Morpheus Jin & Victor Krall (Lv.110 ×2)',
      bossMaxClears: 3, portalPermanentClears: 3,
      nextPortalFile: 'oriental-cyberpunk-world.html', nextPortalIcon: '🌌',
      nextPortalZh: '前往赛博终局广场', nextPortalEn: 'Cyberpunk Finale Plaza',
      unlocked: Boolean((clears.boss_celestial_guardian?.count || 0) >= 1 || (clears.boss_cyber_finale_trio?.count || 0) > 0)
    });
    return defs.sort((a, b) => a.idx - b.idx);
  }

  /* -------------------------------- context ------------------------------ */
  function createHostState() {
    return {
      expandedClues: new Set(),
      expandedQuests: new Set(),
      collapsedZones: new Set(),
      cluesInit: false,
      questsInit: false
    };
  }

  /** ctx = everything a view needs. Hosts (page / lite bag) build one per render. */
  function makeCtx(o) {
    const { Store } = refs();
    const lang = o.lang || curLang();
    return {
      lang,
      isEn: lang === 'en',
      T: T(lang),
      st: Store.getState(),
      sceneId: o.sceneId || 'ghibli-valley',
      host: o.host || createHostState(),
      toast: o.toast || (() => {}),
      rerender: o.rerender || (() => {}),
      navigateCompartment: o.navigateCompartment || (() => {}),
      onMoodSelect: o.onMoodSelect
    };
  }

  function tabCounts(st) {
    const { DATA, Store } = refs();
    const isHerb = (id) => { const it = DATA.ITEMS[id]; return (it && it.category === 'herb') || String(id || '').startsWith('herb_'); };
    const all = Object.entries(st.inventory || {});
    const herbs = all.filter(([id]) => isHerb(id)).reduce((s, [, q]) => s + q, 0);
    const buckets = Store.getItemSortBuckets ? Store.getItemSortBuckets() : null;
    const items = buckets
      ? ['unsorted', 'essence', 'crystal', 'relic'].reduce((sum, k) => sum + (buckets[k] || []).reduce((s, [, q]) => s + q, 0), 0)
      : all.filter(([id]) => !isHerb(id)).reduce((s, [, q]) => s + q, 0);
    const friends = (Store.getPendingFriendRequestCount ? Store.getPendingFriendRequestCount() : 0)
      + (Store.getUnreadMyCottageGuestbookCount ? Store.getUnreadMyCottageGuestbookCount() : 0);
    return { items, herbs, friends };
  }

  function tabsHtml(ctx, activeTab, tabIds) {
    const counts = tabCounts(ctx.st);
    const tabsMarkup = (tabIds || TAB_IDS).map((id) => `
      <button type="button" role="tab" class="ui-tab ${id === activeTab ? 'is-active' : ''}" aria-selected="${id === activeTab}" data-bp-tab="${id}">
        ${ctx.T.tabs[id]}${counts[id] ? ` <span class="ui-count">${counts[id]}</span>` : ''}
      </button>
    `).join('');
    const lv = Math.max(1, Math.floor(Number(ctx.st && ctx.st.level) || 1));
    const mpLocked = lv < 50;
    const mpBtn = `
      <button type="button" class="ui-tab bp-mp-tab ${mpLocked ? 'is-locked' : ''}" data-bp-miniprogram="1" aria-disabled="${mpLocked ? 'true' : 'false'}" title="${esc(mpLocked ? ctx.T.miniProgramLockedTip : ctx.T.miniProgramTip)}">
        ${mpLocked ? '🔒' : '🎮'} ${ctx.T.miniProgram}${mpLocked ? ' <span class="ui-count">Lv.50</span>' : ''}
      </button>
    `;
    return tabsMarkup + mpBtn;
  }

  function bindMiniProgramButton(tabsEl, ctx, opts = {}) {
    if (!tabsEl) return;
    const btn = tabsEl.querySelector('[data-bp-miniprogram]');
    if (!btn) return;
    btn.onclick = () => {
      const { Store, NAV, I18N } = refs();
      const latestSt = (Store && typeof Store.getState === 'function') ? Store.getState() : (ctx && ctx.st);
      const lv = Math.max(1, Math.floor(Number(latestSt && latestSt.level) || 1));
      const lang = curLang();
      if (lv < 50) {
        if (ctx && typeof ctx.toast === 'function') ctx.toast(T(lang).miniProgramLocked(lv));
        return;
      }
      if (typeof opts.beforeLeave === 'function') {
        try { opts.beforeLeave(); } catch (_) {}
      }
      const returnFile = opts.returnFile
        || (NAV && typeof NAV.getCurrentWorldFile === 'function' ? NAV.getCurrentWorldFile() : '')
        || (NAV && typeof NAV.resolveReturnWorld === 'function' ? NAV.resolveReturnWorld('ghibli-valley.html') : 'ghibli-valley.html');
      const href = (NAV && typeof NAV.withReturn === 'function')
        ? NAV.withReturn('miniprograms.html', returnFile, lang)
        : (I18N && typeof I18N.withLang === 'function' ? I18N.withLang('miniprograms.html', lang) : 'miniprograms.html');
      if (global.location) global.location.href = href;
    };
  }

  /* ================================ VIEWS ================================ */
  function renderStats(el, ctx) {
    const { Store, EQUIP } = refs();
    const { st, T: t } = ctx;
    const eq = (EQUIP && typeof EQUIP.computeStats === 'function')
      ? EQUIP.computeStats(st)
      : { effectiveMaxHp: st.maxHp, effectiveMaxMp: st.maxMp, hpBonus: 0, mpBonus: 0 };
    const cloudOn = Store.getCloudStatus && Store.getCloudStatus() === 'synced';
    const xpMax = st.level * 80;
    el.innerHTML = `
      <div class="bp-lv" title="Lv.${st.level}"><b>${st.level}</b><small>LV</small></div>
      <div class="bp-bars">
        <div class="bp-bar-row" title="${t.xp}"><span>⭐</span><div class="ui-bar is-xp"><i style="--pct:${pctOf(st.xp, xpMax)}%"></i></div><span class="bp-val">${st.xp}/${xpMax}</span></div>
        <div class="bp-bar-row" title="${t.hp}${eq.hpBonus > 0 ? ' · ' + t.hpTip(st.maxHp, eq.hpBonus) : ''}"><span>❤️</span><div class="ui-bar is-hp"><i style="--pct:${pctOf(st.hp, eq.effectiveMaxHp)}%"></i></div><span class="bp-val">${st.hp}/${eq.effectiveMaxHp}</span></div>
        <div class="bp-bar-row" title="${t.mp}${eq.mpBonus > 0 ? ' · ' + t.hpTip(st.maxMp, eq.mpBonus) : ''}"><span>💧</span><div class="ui-bar is-mp"><i style="--pct:${pctOf(st.mp, eq.effectiveMaxMp)}%"></i></div><span class="bp-val">${st.mp}/${eq.effectiveMaxMp}</span></div>
      </div>
      <div class="bp-counters">
        <span class="ui-chip is-gold is-lg" title="${t.gold}">💰 ${st.gold}</span>
        <span class="ui-chip is-lg" title="${t.wins}">⚔️ ${(st.battleStats && st.battleStats.wins) || 0}</span>
        <span class="ui-chip is-good is-lg" title="${t.herbsPicked}">🌿 ${(st.battleStats && st.battleStats.totalHerbs) || 0}</span>
        <span class="ui-chip" title="${cloudOn ? t.cloudOnTip : t.cloudOffTip}">${cloudOn ? t.cloudOn : t.cloudOff}</span>
      </div>
    `;
  }

  function bindUseButtons(el, ctx) {
    const { Store, I18N } = refs();
    el.querySelectorAll('[data-use]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = Store.useItem(btn.dataset.use);
        const t = T(curLang());
        let msg = res.ok ? t.tUsed(I18N.pick(res.item, 'name'), res.hpGain, res.mpGain) : res.reason;
        if (res.ok && res.onboardingReward && res.onboardingReward.claimed) {
          const r = res.onboardingReward;
          const lvPart = r.leveledUp ? ` · 🎉 Lv.${r.level}!` : '';
          msg += ` · ✨+${r.xp} 💰+${r.gold}${lvPart}`;
        }
        ctx.toast(msg);
      });
    });
  }

  function renderItems(el, ctx) {
    const { DATA, Store, I18N } = refs();
    const { st, T: t, lang } = ctx;
    const COMP_ICON = { essence: '✨', crystal: '💎', relic: '📜' };
    const isHerb = (id, item) => (item && item.category === 'herb') || String(id || '').startsWith('herb_');
    const all = Object.entries(st.inventory || {});
    const buckets = Store.getItemSortBuckets
      ? Store.getItemSortBuckets()
      : { unsorted: all.filter(([id]) => !isHerb(id, DATA.ITEMS[id])), essence: [], crystal: [], relic: [] };
    const total = ['unsorted', 'essence', 'crystal', 'relic'].reduce((sum, k) => sum + (buckets[k] || []).reduce((s, [, q]) => s + q, 0), 0);
    const sorted = Boolean(st.habitState && st.habitState.bagOrganized);
    const summary = Store.getHabitSummary ? Store.getHabitSummary() : { potentialBuffs: { speedPct: 5 } };
    const spdPct = (summary.potentialBuffs && summary.potentialBuffs.speedPct) || 5;
    const compOf = (id, item) => (Store.getItemCompartment ? Store.getItemCompartment(id, item) : 'relic');

    const tile = ([id, qty], showTarget) => {
      const item = DATA.ITEMS[id] || { name: id, nameEn: id, icon: '📦', desc: '', descEn: '', usable: false };
      return `
        <div class="ui-tile bp-item" draggable="true" data-drag-item="${id}" title="${esc(I18N.pick(item, 'desc', lang))}">
          <span class="ui-qty">×${qty}</span>
          <div class="ui-icon">${item.icon}</div>
          <div class="ui-tile-name">${esc(I18N.pick(item, 'name', lang))}</div>
          ${showTarget ? `<span class="ui-chip is-good bp-target">→ ${COMP_ICON[compOf(id, item)] || '📜'}</span>` : ''}
          ${item.usable ? `<button type="button" class="ui-btn is-primary is-sm" data-use="${id}">${t.use}</button>` : ''}
        </div>
      `;
    };
    const collapsedZones = (ctx.host && ctx.host.collapsedZones) || new Set();
    const zone = (zId, list, isNew) => {
      const isCollapsed = collapsedZones.has(zId);
      return `
        <div class="bp-zone ${isNew ? 'is-new' : ''}${isCollapsed ? ' is-collapsed' : ''}" data-bp-zone="${zId}" ${isNew ? '' : `data-drop-zone="${zId}"`}>
          <button type="button" class="bp-zone-head" data-bp-zone-toggle="${zId}" aria-expanded="${!isCollapsed}">
            <span class="bp-zone-title-wrap">
              <span class="bp-zone-arrow" aria-hidden="true">▾</span>
              <h3 class="ui-h">${t.zones[zId]}</h3>
            </span>
            <span class="bp-zone-meta">
              ${isCollapsed && !isNew ? `<span class="bp-zone-drop-hint">${t.dropHere}</span>` : ''}
              <span class="ui-chip">×${list.reduce((s, [, q]) => s + q, 0)}</span>
            </span>
          </button>
          <div class="bp-zone-body">
            ${list.length ? `<div class="ui-tiles">${list.map((e) => tile(e, isNew)).join('')}</div>` : `<div class="bp-zone-empty">${t.dropHere}</div>`}
          </div>
        </div>
      `;
    };
    const unsorted = buckets.unsorted || [];
    const visibleZones = (unsorted.length ? ['new'] : []).concat(['essence', 'crystal', 'relic']);
    const allZonesCollapsed = total > 0 && visibleZones.every((z) => collapsedZones.has(z));
    const sortBar = `
      <div class="bp-sortbar">
        ${sorted ? `<span class="ui-chip is-good is-lg">${t.sorted(spdPct)}</span>` : `<span class="bp-sortbar-text">${t.dragHint}</span>`}
        <div class="bp-sortbar-actions">
          ${total > 0 ? `<button type="button" class="ui-btn is-sm" data-bp-toggle-all>${allZonesCollapsed ? t.expandAll : t.collapseAll}</button>` : ''}
          <button type="button" class="ui-btn is-primary" data-bp-sort>${t.sortAll(spdPct)}</button>
        </div>
      </div>
    `;

    if (total === 0) {
      el.innerHTML = sortBar + `<div class="ui-empty"><b>🎒</b>${t.emptyItems}</div>`;
    } else {
      el.innerHTML = sortBar
        + (unsorted.length ? zone('new', unsorted, true) : '')
        + ['essence', 'crystal', 'relic'].map((z) => zone(z, buckets[z] || [], false)).join('');

      el.querySelectorAll('[data-bp-zone-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const zId = btn.dataset.bpZoneToggle;
          if (!zId || !ctx.host || !ctx.host.collapsedZones) return;
          if (ctx.host.collapsedZones.has(zId)) ctx.host.collapsedZones.delete(zId);
          else ctx.host.collapsedZones.add(zId);
          renderItems(el, ctx);
        });
      });

      el.querySelector('[data-bp-toggle-all]')?.addEventListener('click', () => {
        if (!ctx.host || !ctx.host.collapsedZones) return;
        if (visibleZones.every((z) => ctx.host.collapsedZones.has(z))) {
          visibleZones.forEach((z) => ctx.host.collapsedZones.delete(z));
        } else {
          visibleZones.forEach((z) => ctx.host.collapsedZones.add(z));
        }
        renderItems(el, ctx);
      });

      el.querySelectorAll('[data-drag-item]').forEach((card) => {
        card.addEventListener('dragstart', (e) => {
          card.classList.add('is-dragging');
          if (e.dataTransfer) { e.dataTransfer.setData('text/plain', card.dataset.dragItem); e.dataTransfer.effectAllowed = 'move'; }
        });
        card.addEventListener('dragend', () => {
          card.classList.remove('is-dragging');
          el.querySelectorAll('.is-drop').forEach((z) => z.classList.remove('is-drop'));
        });
      });
      el.querySelectorAll('[data-drop-zone]').forEach((zoneEl) => {
        zoneEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
          zoneEl.classList.add('is-drop');
        });
        zoneEl.addEventListener('dragleave', (e) => { if (!zoneEl.contains(e.relatedTarget)) zoneEl.classList.remove('is-drop'); });
        zoneEl.addEventListener('drop', (e) => {
          e.preventDefault();
          zoneEl.classList.remove('is-drop');
          const id = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
          if (!id || !Store.placeItemInCompartment) return;
          const res = Store.placeItemInCompartment(id, zoneEl.dataset.dropZone);
          const tn = T(curLang());
          if (!res.ok) { ctx.toast(res.reason); return; }
          if (res.allSorted && res.firstTime) ctx.toast(tn.tAllSorted(spdPct));
          else { const def = DATA.ITEMS[id]; ctx.toast(tn.tMoved(def ? I18N.pick(def, 'name') : id)); }
        });
      });
    }
    el.querySelector('[data-bp-sort]')?.addEventListener('click', () => {
      const res = Store.organizeBackpack();
      ctx.toast(T(curLang()).tSorted(spdPct, res && res.firstTime));
    });
    bindUseButtons(el, ctx);
  }

  function renderHerbs(el, ctx) {
    const { DATA, I18N } = refs();
    const { st, T: t, lang } = ctx;
    const herbs = Object.entries(st.inventory || {}).filter(([id]) => {
      const it = DATA.ITEMS[id];
      return (it && it.category === 'herb') || String(id || '').startsWith('herb_');
    });
    if (!herbs.length) {
      el.innerHTML = `<div class="ui-empty"><b>🌿</b>${t.emptyHerbs}</div>`;
      return;
    }
    el.innerHTML = '<div class="ui-tiles" data-bp-zone="herb">' + herbs.map(([id, qty]) => {
      const item = DATA.ITEMS[id] || { name: id, nameEn: id, icon: '🌿', desc: '', descEn: '' };
      const hp = Number(item.hpRestore) || 0;
      const mp = Number(item.mpRestore) || 0;
      const isEn = lang === 'en';
      let cleanseChip = '';
      if (item.cleanseAll) {
        cleanseChip = `<span class="ui-chip is-good">✨ ${isEn ? 'Cure All' : '解全控'}</span>`;
      } else if (Array.isArray(item.cleanses) && item.cleanses.length > 0) {
        const cNames = item.cleanses
          .map((cId) => {
            const def = DATA.STATUS_EFFECTS && DATA.STATUS_EFFECTS[cId];
            return def ? esc(I18N.pick(def, 'name', lang)) : esc(cId);
          })
          .join('/');
        cleanseChip = `<span class="ui-chip is-good">✨ ${isEn ? `Cure ${cNames}` : `解${cNames}`}</span>`;
      }
      const spdChip = Number(item.speedBoostPct) > 0
        ? `<span class="ui-chip is-gold">⚡ +${item.speedBoostPct}%</span>`
        : '';
      return `
        <div class="ui-tile" title="${esc(I18N.pick(item, 'desc', lang))}">
          <span class="ui-qty">×${qty}</span>
          <div class="ui-icon">${item.icon}</div>
          <div class="ui-tile-name">${esc(I18N.pick(item, 'name', lang))}</div>
          <div class="ui-chips" style="justify-content:center;">
            ${hp > 0 ? `<span class="ui-chip is-hp">❤️ +${hp}</span>` : ''}
            ${mp > 0 ? `<span class="ui-chip is-mp">💧 +${mp}</span>` : ''}
            ${cleanseChip}
            ${spdChip}
          </div>
          <button type="button" class="ui-btn is-primary is-sm" data-use="${id}">${t.use}</button>
        </div>
      `;
    }).join('') + '</div>';
    bindUseButtons(el, ctx);
  }

  function lockedAcc(w, t) {
    return `
      <div class="ui-acc is-locked">
        <button type="button" class="ui-acc-head" disabled aria-disabled="true">
          <span class="ui-acc-title">${t.locked} <span class="ui-faint">${t.lockedRealm(w.idx)}</span></span>
        </button>
      </div>
    `;
  }

  function portalLink(w, ctx) {
    const { I18N } = refs();
    return `<a class="ui-btn is-primary" href="${I18N.withLang(w.nextPortalFile, ctx.lang)}">${w.nextPortalIcon || '❀'} ${esc(ctx.T.portalGo(ctx.isEn ? w.nextPortalEn : w.nextPortalZh))}</a>`;
  }

  function worldRegistryFor(ctx) {
    const list = buildWorldRegistry(ctx.st, ctx.sceneId);
    const h = ctx.host;
    if (!h.cluesInit) {
      h.cluesInit = true;
      h.expandedClues.add(list.some((w) => w.id === ctx.sceneId && w.unlocked) ? ctx.sceneId : 'ghibli-valley');
    }
    if (!h.questsInit) {
      h.questsInit = true;
      const here = list.find((w) => w.id === ctx.sceneId && w.unlocked);
      if (here) h.expandedQuests.add(here.id); else list.forEach((w) => { if (w.unlocked) h.expandedQuests.add(w.id); });
    }
    return list;
  }

  function renderClues(el, ctx) {
    const { DATA, Store, I18N } = refs();
    const { st, T: t, lang, isEn } = ctx;
    const worldList = worldRegistryFor(ctx);
    const owners = {};
    worldList.forEach((w) => (w.npcs || []).forEach((npc) => {
      const cid = npc && npc.rewards && npc.rewards.clue && npc.rewards.clue.id;
      if (cid) owners[cid] = npc;
    }));
    const saved = {};
    (st.clues || []).forEach((c) => { if (c && c.id) saved[c.id] = c; });

    el.innerHTML = '<div class="ui-acc-list">' + worldList.filter((w) => w.requiresClues).map((w) => {
      if (!w.unlocked) return lockedAcc(w, t);
      const isOpen = ctx.host.expandedClues.has(w.id);
      const prog = Store.getClueProgress ? Store.getClueProgress(w.clueIds) : { collected: 0, total: w.clueIds.length, allCollected: false };
      const rec = (w.bossInstanceId && Store.getBossClearRecord)
        ? Store.getBossClearRecord(w.bossInstanceId, { maxClears: w.bossMaxClears || 3, portalPermanentClears: w.portalPermanentClears || 3, requiresClues: true, requiredClueIds: w.clueIds })
        : { count: 0, portalPermanentClears: 3, portalOpen: false };
      const bossDef = w.bossBeastId && DATA.BEASTS ? DATA.BEASTS[w.bossBeastId] : null;
      const bossName = bossDef ? I18N.pick(bossDef, 'name', lang) : 'Boss';
      let status;
      if (rec.portalOpen && w.nextPortalFile) status = `<div class="bp-status is-open"><span>${t.portalOpen}</span>${portalLink(w, ctx)}</div>`;
      else if (rec.portalOpen) status = `<div class="bp-status is-open">${t.portalCleared(rec.count, w.portalPermanentClears || 3)}</div>`;
      else if (prog.allCollected && rec.npcsReady === false) status = `<div class="bp-status">${t.mentors(rec.doneNpcsCount, rec.totalNpcsCount)}</div>`;
      else if (prog.allCollected) status = `<div class="bp-status is-awake">${esc(t.bossAwake(bossName))}</div>`;
      else status = `<div class="bp-status">${esc(t.needClues(prog.total, bossName))}</div>`;
      const clues = w.clueIds.map((cid) => {
        const s = saved[cid];
        const ref = (DATA.WORLD_CLUES_BY_ID && DATA.WORLD_CLUES_BY_ID[cid]) || (DATA.CLUES_BY_ID && DATA.CLUES_BY_ID[cid]) || s;
        if (s && ref) {
          const fmtC = (txt) => (Store.formatHeroText ? Store.formatHeroText(txt, lang) : txt);
          return `
            <div class="ui-card bp-clue">
              <div class="bp-clue-title">📜 ${esc(fmtC(I18N.pick(ref, 'title', lang)))}</div>
              <div class="bp-clue-text">${esc(fmtC(I18N.pick(ref, 'text', lang)))}</div>
              <div class="bp-clue-src ui-faint">— ${esc(fmtC(I18N.pick(ref, 'source', lang)))}</div>
            </div>
          `;
        }
        const owner = owners[cid];
        const where = (owner && owner.locationHint) ? `（📍 ${I18N.pick(owner, 'locationHint', lang)}）` : '';
        return `<div class="ui-card bp-clue is-locked">${esc(t.clueLocked(owner ? I18N.pick(owner, 'name', lang) : t.aMentor) + where)}</div>`;
      }).join('');
      return `
        <div class="ui-acc ${isOpen ? 'is-open' : ''} ${w.id === ctx.sceneId ? 'is-current' : ''}">
          <button type="button" class="ui-acc-head" data-toggle-clue-world="${w.id}" aria-expanded="${isOpen}">
            <span class="ui-acc-title">${w.icon} ${esc(isEn ? w.titleEn : w.title)} ${w.id === ctx.sceneId ? `<span class="ui-chip is-good">${t.here}</span>` : ''}</span>
            <span class="ui-acc-meta">
              <span class="ui-chip ${prog.allCollected ? 'is-good' : ''}">${t.clues(prog.collected, prog.total)}</span>
              <span class="ui-acc-arrow">▼</span>
            </span>
          </button>
          <div class="ui-acc-body">${status}${clues}</div>
        </div>
      `;
    }).join('') + '</div>';
    el.querySelectorAll('[data-toggle-clue-world]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const set = ctx.host.expandedClues;
        const id = btn.dataset.toggleClueWorld;
        if (set.has(id)) set.delete(id); else set.add(id);
        ctx.rerender();
      });
    });
  }

  function renderQuests(el, ctx) {
    const { DATA, Store, I18N } = refs();
    const { st, T: t, lang, isEn } = ctx;
    const worldList = worldRegistryFor(ctx);
    const GUIDE = global.GHIBLI_RPG && global.GHIBLI_RPG.GUIDE;
    el.innerHTML = '<div class="ui-acc-list">' + worldList.map((w) => {
      if (!w.unlocked) return lockedAcc(w, t);
      const isOpen = ctx.host.expandedQuests.has(w.id);
      const prog = Store.getClueProgress ? Store.getClueProgress(w.clueIds) : { collected: 0, total: w.clueIds.length, allCollected: false };
      const rec = (w.bossInstanceId && Store.getBossClearRecord)
        ? Store.getBossClearRecord(w.bossInstanceId, { maxClears: w.bossMaxClears || 3, portalPermanentClears: w.portalPermanentClears || 3, requiresClues: Boolean(w.requiresClues), requiredClueIds: w.clueIds })
        : { count: 0, portalOpen: false, permanentUnlocked: false, remainingMs: 0, lastClearedAt: 0 };
      const bossDef = w.bossBeastId && DATA.BEASTS ? DATA.BEASTS[w.bossBeastId] : null;
      const bossName = bossDef ? I18N.pick(bossDef, 'name', lang) : 'Boss';
      const bossLv = bossDef ? `Lv.${bossDef.level}` : '';
      const roleChip = bossDef && bossDef.isBenevolentBoss
        ? `<span class="ui-chip is-good">${t.kind}</span>`
        : (bossDef && bossDef.isFinalBoss ? `<span class="ui-chip is-bad">${t.finale}</span>` : '');
      let portalText = w.requiresClues ? t.needCluesShort(prog.collected, prog.total) : t.bossReady;
      if (rec.needMarsElder) {
        portalText = isEn
          ? '👁️‍🗨️ Magma Overlord beaten · Return to Mars Light Elder to open Spirit Sight & the Light City'
          : '👁️‍🗨️ 已击败炽焰魔君 · 请返回火星与光体长老对话开启灵视之眼与光体圣城';
      } else if (rec.needCrystalChakras) {
        portalText = isEn
          ? `💎 Light all 7 Chakras at the Central Crystal Pillar (${rec.crystalChakrasLit || 0}/7) & finish 4 Mentors to summon Boss`
          : `💎 需点亮广场中央水晶柱 7 脉轮 (${rec.crystalChakrasLit || 0}/7) 与 4 位导师试炼，大Boss 才会现身`;
      } else if (rec.permanentUnlocked) portalText = t.forever;
      else if (rec.portalOpen) {
        const hrs = Math.max(1, Math.ceil(rec.remainingMs / 3600000));
        const d = Math.floor(hrs / 24);
        portalText = t.openFor(d > 0 ? t.dh(d, hrs % 24) : t.h(hrs));
      } else if (rec.npcsReady === false && prog.allCollected) portalText = t.mentors(rec.doneNpcsCount, rec.totalNpcsCount);
      else if (w.requiresClues && prog.allCollected) portalText = t.awakeRule;
      const last = rec.lastClearedAt ? new Date(rec.lastClearedAt).toLocaleString(isEn ? 'en-US' : 'zh-CN') : t.never;
      const bossCard = `
        <div class="ui-card is-relic bp-boss">
          <div class="bp-boss-top">
            <span class="bp-boss-name">👑 ${esc(bossName)} ${bossLv ? `<span class="ui-chip is-gold">${bossLv}</span>` : ''} ${roleChip}</span>
            <span class="ui-chip is-relic">${t.wins3(rec.count)}</span>
          </div>
          ${w.finaleNamesZh ? `<div class="ui-faint">👥 ${esc(isEn ? w.finaleNamesEn : w.finaleNamesZh)}</div>` : ''}
          <div style="font-weight:700;">${portalText}</div>
          <div class="ui-faint">${t.lastWin} ${last}</div>
          ${(rec.portalOpen && w.nextPortalFile) ? `<div>${portalLink(w, ctx)}</div>` : ''}
        </div>
      `;
      let done = 0;
      const npcs = (!w.preserveNpcOrder && GUIDE && typeof GUIDE.sortNpcsBySpawn === 'function')
        ? GUIDE.sortNpcsBySpawn(w.npcs || [], w.spawnPos || DATA.SPAWN_POS)
        : (w.npcs || []);
      const npcHtml = npcs.map((npc) => {
        const stages = Array.isArray(npc.stages) && npc.stages.length ? npc.stages : [{ title: '试炼', titleEn: 'Trial' }];
        const total = stages.length;
        const p = Store.getNpcProgress
          ? Store.getNpcProgress(npc.id, total)
          : { stage: st.completedNpcs[npc.id] ? total : 0, totalStages: total, done: Boolean(st.completedNpcs[npc.id]) };
        if (p.done) done++;
        const chip = p.done
          ? `<span class="ui-chip is-good">${t.npcDone(p.totalStages)}</span>`
          : (p.onCooldown
            ? `<span class="ui-chip is-gold">${t.npcWait(p.stage, p.totalStages)}</span>`
            : `<span class="ui-chip">${p.stage === 0 ? t.npcReady(p.totalStages) : t.npcNow(p.stage, p.totalStages)}</span>`);
        const steps = stages.map((stg, idx) => {
          const isDone = idx < p.stage || p.done;
          const isNow = !p.done && idx === p.stage;
          const cls = isDone ? 'is-done' : (isNow ? (p.onCooldown ? 'is-now is-wait' : 'is-now') : '');
          return `<li class="ui-step ${cls}">${esc((isEn ? stg.titleEn : stg.title) || t.stage(idx + 1))}</li>`;
        }).join('');
        return `
          <div class="ui-card ${p.done ? 'is-good' : ''}">
            <div class="bp-npc-top"><span class="bp-npc-name">${esc(I18N.pick(npc, 'name', lang))}</span>${chip}</div>
            <div class="bp-npc-role">${esc(I18N.pick(npc, 'role', lang))}</div>
            ${npc.locationHint ? `<div class="bp-npc-where">📍 ${esc(I18N.pick(npc, 'locationHint', lang))}</div>` : ''}
            <ul class="ui-steps">${steps}</ul>
          </div>
        `;
      }).join('');
      return `
        <div class="ui-acc ${isOpen ? 'is-open' : ''} ${w.id === ctx.sceneId ? 'is-current' : ''}">
          <button type="button" class="ui-acc-head" data-toggle-quest-world="${w.id}" aria-expanded="${isOpen}">
            <span class="ui-acc-title">${w.icon} ${esc(isEn ? w.titleEn : w.title)} ${w.id === ctx.sceneId ? `<span class="ui-chip is-good">${t.here}</span>` : ''}</span>
            <span class="ui-acc-meta">
              ${w.npcs.length ? `<span class="ui-chip">${t.mentors(done, w.npcs.length)}</span>` : ''}
              <span class="ui-chip is-relic">${t.wins3(rec.count)}</span>
              <span class="ui-acc-arrow">▼</span>
            </span>
          </button>
          <div class="ui-acc-body">${bossCard}${npcHtml ? `<div class="bp-npcs">${npcHtml}</div>` : ''}</div>
        </div>
      `;
    }).join('') + '</div>';
    el.querySelectorAll('[data-toggle-quest-world]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const set = ctx.host.expandedQuests;
        const id = btn.dataset.toggleQuestWorld;
        if (set.has(id)) set.delete(id); else set.add(id);
        ctx.rerender();
      });
    });
  }

  function renderHabits(el, ctx) {
    const { Habit } = refs();
    el.classList.add('bp-habits');
    if (!Habit) {
      el.innerHTML = `<div class="ui-empty">${ctx.T.loading}</div>`;
      ensureDeps().then(() => { if (refs().Habit) ctx.rerender(); });
      return;
    }
    Habit.renderDashboard(el, {
      lang: ctx.lang,
      onToast: ctx.toast,
      onNavigateCompartment: ctx.navigateCompartment,
      onMoodSelect: ctx.onMoodSelect
    });
  }

  let cachedAuthRooms = null;

  function renderProfile(el, ctx) {
    const { Store } = refs();
    const { st, T: t, lang } = ctx;
    const isEn = lang === 'en';
    const isOffline = (typeof location !== 'undefined' && location.protocol === 'file:');
    if (el.dataset.bpLang !== lang || !el.querySelector('[data-bp-profile]')) {
      el.dataset.bpLang = lang;
      el.innerHTML = `
        <div data-bp-profile>
          <div class="bp-form">
            <div class="ui-field"><label>${t.nick}</label><input class="ui-input" data-pf="nick" type="text" maxlength="24" /></div>
            <div class="ui-field"><label>${t.room}</label><input class="ui-input" data-pf="room" type="text" maxlength="24" ${isOffline ? '' : 'readonly disabled style="opacity:0.82;cursor:not-allowed;"'} /></div>
            <div class="ui-field"><label>${t.age}</label>
              <select class="ui-input" data-pf="age">${[10, 11, 12, 13, 14, 15].map((a) => `<option value="${a}">${a}</option>`).join('')}</select>
            </div>
            <div class="ui-field"><label>${t.gender}</label>
              <select class="ui-input" data-pf="gender" disabled style="opacity:0.82;cursor:not-allowed;"><option value="girl">${t.genderGirl}</option><option value="boy">${t.genderBoy}</option></select>
            </div>
          </div>
          <div class="bp-profile-actions">
            <button type="button" class="ui-btn is-primary" data-pf-act="save">${t.save}</button>
            <button type="button" class="ui-btn" data-pf-act="sync">${t.sync}</button>
            <button type="button" class="ui-btn" data-pf-act="switch-room" style="display:none;">🏰 ${isEn ? 'Switch Server' : '切换房间'}</button>
          </div>
          <div data-pf-rooms style="display:none;margin-top:10px;"></div>
          <div class="ui-card" data-pf-anti-addiction style="margin-top:14px;padding:14px 16px;"></div>
          <p class="bp-id ui-faint">${t.roomNote}</p>
        </div>
      `;
      const q = (k) => el.querySelector(`[data-pf="${k}"]`);
      const tn = () => T(curLang());
      const aaBox = el.querySelector('[data-pf-anti-addiction]');
      const fmtMinSec = (ms) => {
        const sec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      };
      const fmtHrMinSec = (ms) => {
        const sec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      };
      const paintAntiAddiction = () => {
        if (!aaBox || !aaBox.isConnected) return;
        const curT = tn();
        const ageVal = Store.getPlayerAge ? Store.getPlayerAge() : (Store.getState().playerAge || 11);
        const aaSt = Store.getAntiAddictionStatus ? Store.getAntiAddictionStatus() : null;
        const limitMs = (aaSt && aaSt.limitMs) || (Store.getAntiAddictionLimitMs ? Store.getAntiAddictionLimitMs(ageVal) : 35 * 60 * 1000);
        const limitMin = Math.round(limitMs / 60000);
        const onlineMs = aaSt ? Math.max(0, Number(aaSt.onlineMs || 0)) : 0;
        const remainingMs = aaSt ? Math.max(0, Number(aaSt.remainingMs || 0)) : limitMs;
        const pct = Math.max(0, Math.min(100, Math.round((onlineMs / Math.max(1, limitMs)) * 100)));
        const isWarn = Boolean(aaSt && aaSt.authenticated && !aaSt.blocked && remainingMs <= 5 * 60 * 1000);
        const isBlocked = Boolean(aaSt && aaSt.blocked);
        aaBox.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:14.5px;">${curT.aaTitle}</strong>
            <span class="ui-chip ${isBlocked ? 'is-bad' : (isWarn ? 'is-gold' : 'is-good')}">${esc(curT.aaCurrent(ageVal, limitMin))}</span>
          </div>
          <div class="ui-bar ${isBlocked || isWarn ? 'is-hp' : 'is-xp'}" style="margin-bottom:8px;"><i style="--pct:${isBlocked ? 100 : pct}%"></i></div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            ${isBlocked
              ? `<span class="ui-chip is-bad">${esc(curT.aaCooldown(fmtHrMinSec(aaSt.remainingCooldownMs || 0)))}</span>`
              : `<span class="ui-chip">${esc(curT.aaOnline(fmtMinSec(onlineMs)))}</span>
                 <span class="ui-chip ${isWarn ? 'is-gold' : 'is-good'}">${esc(curT.aaRemain(fmtMinSec(remainingMs)))}</span>`}
          </div>
          <div style="font-size:12.5px;line-height:1.68;color:var(--ui-text-soft);">
            ${curT.aaRules.map((line) => `<div>${esc(line)}</div>`).join('')}
          </div>
        `;
      };
      paintAntiAddiction();
      if (aaBox) {
        const aaTimer = global.setInterval(() => {
          if (!aaBox.isConnected) {
            global.clearInterval(aaTimer);
            return;
          }
          paintAntiAddiction();
        }, 1000);
        const onAaEvt = () => {
          if (!aaBox.isConnected) {
            global.removeEventListener('emi:anti-addiction-update', onAaEvt);
            return;
          }
          paintAntiAddiction();
        };
        global.addEventListener('emi:anti-addiction-update', onAaEvt);
      }

      ['nick', 'room', 'age'].forEach((k) => {
        const inp = q(k);
        if (!inp) return;
        const markDirty = () => { inp.dataset.pfDirty = '1'; };
        inp.addEventListener('input', markDirty);
        inp.addEventListener('change', markDirty);
      });

      const saveBtn = el.querySelector('[data-pf-act="save"]');
      saveBtn.addEventListener('click', async () => {
        const res = Store.setProfile({
          nickname: q('nick').value,
          ...(isOffline ? { roomCode: q('room').value } : {}),
          playerAge: Number(q('age').value) || 11
        }, { deferSync: !isOffline });
        paintAntiAddiction();
        if (res && res.ok === false) {
          ctx.toast(res.reason || 'Nickname unavailable');
          return;
        }
        ['nick', 'room', 'age'].forEach((k) => {
          const inp = q(k);
          if (inp) delete inp.dataset.pfDirty;
        });
        if (!isOffline && typeof Store.syncToCloud === 'function') {
          saveBtn.disabled = true;
          try {
            const syncRes = await Store.syncToCloud();
            paintAntiAddiction();
            if (syncRes && syncRes.ok === false && syncRes.status !== 'offline-local') {
              ctx.toast(syncRes.message || (isEn ? 'Cloud save failed, please retry.' : '云端保存失败，请重试。'));
              return;
            }
          } finally {
            saveBtn.disabled = false;
          }
        }
        ctx.toast(tn().tSaved);
      });
      el.querySelector('[data-pf-act="sync"]').addEventListener('click', async () => {
        const res = await Store.syncToCloud();
        ctx.toast(res && res.ok ? tn().tSync : tn().tOffline);
      });

      const switchBtn = el.querySelector('[data-pf-act="switch-room"]');
      const roomsBox = el.querySelector('[data-pf-rooms]');
      const paintRoomPicker = (rooms) => {
        if (!roomsBox || !Array.isArray(rooms) || rooms.length <= 1) return;
        const curCode = Store.getState().roomCode || 'wind-valley';
        roomsBox.innerHTML = rooms.map((rm) => {
          const active = rm.roomCode === curCode;
          const lvlLabel = rm.hasCharacter ? `Lv.${rm.level || 1}` : (isEn ? 'New Lv.1' : '新服 Lv.1');
          return `<button type="button" class="ui-btn is-sm ${active ? 'is-primary' : ''}" data-pick-room="${esc(rm.roomCode)}" style="margin:3px 6px 3px 0;">🏰 ${esc(rm.name)} (${esc(rm.roomCode)}) · ${lvlLabel}</button>`;
        }).join('');
        roomsBox.querySelectorAll('[data-pick-room]').forEach((b) => {
          b.addEventListener('click', async () => {
            const target = b.getAttribute('data-pick-room');
            if (!target || target === (Store.getState().roomCode || 'wind-valley')) return;
            b.disabled = true;
            try {
              const r = await fetch('/api/auth/select-room', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ roomCode: target })
              });
              const d = await r.json().catch(() => ({}));
              if (!r.ok || !d.ok) {
                if (r.status === 401 && d && d.error === 'SESSION_REPLACED') {
                  if (typeof Store.handleSessionReplacedRedirect === 'function') {
                    Store.handleSessionReplacedRedirect('kicked');
                  } else if (global.location) {
                    global.location.href = '/?auth=kicked';
                  }
                  return;
                }
                ctx.toast(d.message || (isEn ? 'Switch failed' : '切换失败'));
                b.disabled = false;
                return;
              }
              Store.applyAuthenticatedAccount?.(d.account);
              global.location.reload();
            } catch (_) {
              ctx.toast(isEn ? 'Network error' : '网络错误');
              b.disabled = false;
            }
          });
        });
      };

      switchBtn.addEventListener('click', () => {
        if (!cachedAuthRooms || cachedAuthRooms.length <= 1) return;
        const open = roomsBox.style.display !== 'none';
        roomsBox.style.display = open ? 'none' : 'block';
        if (!open) paintRoomPicker(cachedAuthRooms);
      });

      if (!isOffline && typeof fetch === 'function') {
        const applyRoomsList = (rooms) => {
          cachedAuthRooms = rooms;
          if (Array.isArray(rooms) && rooms.length > 1) {
            switchBtn.style.display = '';
          }
        };
        if (cachedAuthRooms) {
          applyRoomsList(cachedAuthRooms);
        } else {
          fetch('/api/auth/me', { credentials: 'same-origin' })
            .then((r) => (r && r.ok ? r.json().catch(() => null) : null))
            .then((d) => { if (d && d.authenticated && Array.isArray(d.rooms)) applyRoomsList(d.rooms); })
            .catch(() => {});
        }
      }
    }
    const set = (k, v) => {
      const inp = el.querySelector(`[data-pf="${k}"]`);
      if (inp && doc.activeElement !== inp && inp.dataset.pfDirty !== '1') inp.value = v;
    };
    set('nick', st.nickname || '');
    set('room', st.roomCode || '');
    set('age', String(st.playerAge || 11));
    set('gender', st.playerGender || 'girl');
  }

  let friendSearchPreview = null;
  let revealSecretUntil = 0;
  let revealTimerId = null;
  let visitingFriendGardenHandle = null;
  let visitingGardenZone = 'crystal';

  function ensureBackyardData(onReady) {
    if (global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA) return true;
    if (!doc) return false;
    let sc = doc.getElementById('by-data-lazy-js');
    if (!sc) {
      sc = doc.createElement('script');
      sc.id = 'by-data-lazy-js';
      sc.src = ROOT + 'game/backyard-data.js?v=20261217-lv30a';
      (doc.head || doc.documentElement).appendChild(sc);
    }
    if (typeof onReady === 'function') {
      sc.addEventListener('load', () => onReady(), { once: true });
    }
    return false;
  }

  function fmtWaitMs(ms, isEn) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (h > 0) return isEn ? `${h}h ${m}m` : `${h}小时${m}分`;
    return isEn ? `${Math.max(1, m)}m` : `${Math.max(1, m)}分钟`;
  }

  let lastFriendsRefreshAt = 0;

  function renderFriends(el, ctx) {
    const { Store, NAV, I18N } = refs();
    const BD = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
    const { st, isEn, lang } = ctx;
    const now = Date.now();
    const isOnlineFriends = Boolean(Store.isCloudFriendsActive && Store.isCloudFriendsActive());
    if (isOnlineFriends && Store.refreshFriendsAsync && (now - lastFriendsRefreshAt) > 6000) {
      lastFriendsRefreshAt = now;
      Store.refreshFriendsAsync(false).then((res) => {
        const active = doc && doc.activeElement;
        const typing = active && el.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
        if (res && el && el.isConnected && !visitingFriendGardenHandle && !typing) ctx.rerender();
      }).catch(() => {});
    }
    const friends = Store.getFriendsList ? Store.getFriendsList() : [];
    const reqs = Store.getFriendRequests ? Store.getFriendRequests() : { incoming: [], outgoing: [] };
    const incomingReqs = reqs.incoming || [];
    const outgoingReqs = reqs.outgoing || [];
    const isRevealed = now < revealSecretUntil;
    const curFile = (NAV && NAV.getCurrentWorldFile && NAV.getCurrentWorldFile()) || 'backpack.html';
    const isOffline = !isOnlineFriends;

    const candyUnlocked = Boolean(
      Store && typeof Store.isCandyChocoButtonUnlocked === 'function'
        ? Store.isCandyChocoButtonUnlocked()
        : ((st.level || 1) >= 30 && st.backyard && (st.backyard.npcTalked || st.backyard.rulesLearned || st.backyard.starterPlotsClaimed))
    );
    const ownBackyardFile = st.playerGender === 'boy' ? 'chocolate-world.html' : 'candy-clay-world.html';
    const isCandyChocoFile = (f) => f === 'candy-clay-world.html' || f === 'chocolate-world.html';
    let returnFallback = curFile === 'backpack.html'
      ? ((NAV && typeof NAV.resolveReturnWorld === 'function' && NAV.resolveReturnWorld('ghibli-valley.html')) || 'ghibli-valley.html')
      : curFile;
    if (!candyUnlocked && isCandyChocoFile(returnFallback)) {
      returnFallback = 'ghibli-valley.html';
    }

    const visitHref = (ph) => {
      const target = `cottage.html?visit=${encodeURIComponent(ph)}`;
      if (NAV && NAV.withReturn) return NAV.withReturn(target, returnFallback, lang);
      return I18N ? I18N.withLang(target, lang) : target;
    };

    const ownCottageHref = () => {
      const target = 'cottage.html';
      if (NAV && NAV.withReturn) return NAV.withReturn(target, returnFallback, lang);
      return I18N ? I18N.withLang(target, lang) : target;
    };

    const ownBackyardWorldHref = () => (I18N ? I18N.withLang(ownBackyardFile, lang) : ownBackyardFile);
    const meLevel = Math.max(1, Number(st.level) || 1);
    const meLocked30 = meLevel < 30;

    const renderPlotVisitorNotes = (stolenBy, targetZone) => {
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
      return `<div style="width:100%;margin-top:2px;padding:6px 8px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px dashed rgba(217,119,6,0.38);font-size:11.5px;line-height:1.45;color:var(--ui-text-soft);text-align:left;">${lines}</div>`;
    };

    const getOwnBackyardSummary = () => {
      const by = st.backyard || {};
      const ownedCounts = {
        crystal: Math.max(0, Math.min(5, Number(by.crystalPlots) || 0)),
        herb: Math.max(0, Math.min(5, Number(by.herbPlots) || 0)),
        pond: Math.max(0, Math.min(5, Number(by.pondSpots) || 0))
      };
      const readyCounts = { crystal: 0, herb: 0, pond: 0 };
      const spoiledCounts = { crystal: 0, herb: 0, pond: 0 };
      const growingCounts = { crystal: 0, herb: 0, pond: 0 };
      const readySlots = [];
      for (const z of ['crystal', 'herb', 'pond']) {
        for (let i = 0; i < ownedCounts[z]; i++) {
          const ps = Store.getPlotStatus ? Store.getPlotStatus(z, i, now) : { status: 'empty' };
          if (ps.status === 'ready') {
            readyCounts[z]++;
            readySlots.push({ zone: z, slotIdx: i });
          } else if (ps.status === 'spoiled') {
            spoiledCounts[z]++;
          } else if (ps.status === 'growing') {
            growingCounts[z]++;
          }
        }
      }
      const totalReady = readyCounts.crystal + readyCounts.herb + readyCounts.pond;
      const firstReadyZone = readyCounts.crystal > 0 ? 'crystal'
        : (readyCounts.herb > 0 ? 'herb' : (readyCounts.pond > 0 ? 'pond' : (ownedCounts.crystal > 0 ? 'crystal' : (ownedCounts.herb > 0 ? 'herb' : (ownedCounts.pond > 0 ? 'pond' : 'crystal')))));
      return { ownedCounts, readyCounts, spoiledCounts, growingCounts, readySlots, totalReady, firstReadyZone };
    };

    const ownSummary = getOwnBackyardSummary();

    if (visitingFriendGardenHandle === '__self__') {
      if (!BD) {
        ensureBackyardData(() => ctx.rerender());
        el.innerHTML = `<div class="ui-card" style="padding:16px;text-align:center;">🌱 ${isEn ? 'Loading backyard data...' : '正在加载我的后花园数据...'}</div>`;
        return;
      }
      const ownZone = (visitingGardenZone === 'herb' || visitingGardenZone === 'pond') ? visitingGardenZone : 'crystal';
      const ownedPlots = ownSummary.ownedCounts[ownZone] || 0;
      const pondDaily = Store.getPondDailyUsage ? Store.getPondDailyUsage() : { used: 0, limit: 4, remaining: 4, perSpotLimit: 4 };
      const worldLabel = st.playerGender === 'boy'
        ? (isEn ? '🍫 Chocolate World' : '🍫 前往巧克力世界')
        : (isEn ? '🍬 Candy World' : '🍬 前往糖果世界');

      let gridHtml = '';
      if (ownedPlots <= 0) {
        gridHtml = `
          <div class="ui-card" style="padding:18px;text-align:center;color:var(--ui-text-soft);display:flex;flex-direction:column;align-items:center;gap:10px;">
            <div>${isEn
              ? 'No plots unlocked in this zone yet. Reach Lv.30 and talk to NPCs in Candy / Chocolate World to unlock your starter plots for free!'
              : '这片园子暂未开启地块。达到 Lv.30 后与糖果世界 / 巧克力世界向导对话即可免费领取第一块地块哦～'}</div>
            ${candyUnlocked ? `<a class="ui-btn is-primary is-sm" href="${esc(ownBackyardWorldHref())}">${worldLabel}</a>` : ''}
          </div>
        `;
      } else {
        const cards = [];
        for (let i = 0; i < ownedPlots; i++) {
          const ps = Store.getPlotStatus ? Store.getPlotStatus(ownZone, i, now) : { status: 'empty' };
          const spotDaily = (ownZone === 'pond' && Store.getPondDailyUsage)
            ? Store.getPondDailyUsage(i)
            : { used: 0, limit: 4, remaining: 4 };
          const rec = ps.rec || null;
          let icon = ownZone === 'pond' ? '🎣' : '🪴';
          let title = isEn ? 'Open Plot' : (ownZone === 'pond' ? '空闲钓位' : '空闲地块');
          let sub = '';
          let statusTag = '';
          let btnHtml = '';
          let cardStyle = 'padding:12px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:7px;';

          if (ps.status === 'empty') {
            statusTag = ownZone === 'pond'
              ? `<span class="ui-chip ${spotDaily.remaining > 0 ? '' : 'is-bad'}">${isEn ? `Empty · Today ${spotDaily.used}/${spotDaily.limit}` : `空钓位 · 今日 ${spotDaily.used}/${spotDaily.limit}`}</span>`
              : `<span class="ui-chip">${isEn ? 'Empty' : '空地'}</span>`;
            if (ownZone === 'pond') {
              btnHtml = spotDaily.remaining > 0
                ? `<button type="button" class="ui-btn is-warm is-sm" style="width:100%;" data-own-fish="${i}">🎣 ${isEn ? 'Cast Rod' : '立即下竿'}</button>`
                : `<button type="button" class="ui-btn is-sm" style="width:100%;" disabled>${isEn ? 'Spot Limit Used' : '本钓位今日已满'}</button>`;
            } else {
              btnHtml = candyUnlocked && !meLocked30
                ? `<a class="ui-btn is-sm" style="width:100%;text-align:center;" href="${esc(ownBackyardWorldHref())}">${isEn ? '🌱 Go Plant' : '🌱 去后花园种植'}</a>`
                : `<button type="button" class="ui-btn is-sm" style="width:100%;" disabled>${isEn ? '🌱 Plant at Lv.30+' : '🌱 需 Lv.30+ 解锁'}</button>`;
            }
          } else {
            if (ownZone === 'crystal') {
              const crop = BD.getCrystalCropDef && BD.getCrystalCropDef(rec && rec.cropId);
              icon = (crop && crop.icon) || '💎';
              title = crop ? (isEn ? crop.nameEn : crop.name) : ((rec && rec.cropId) || '💎');
              const origQty = Math.max(1, Number(rec && rec.qty) || 1);
              const stolen = Math.max(0, Math.floor(Number(rec && rec.stolenCount) || 0));
              const netQty = Math.max(Math.ceil(origQty * 0.5), origQty - stolen);
              sub = stolen > 0
                ? (isEn ? `Yield: ${netQty}/${origQty} (${stolen} shared)` : `可收 ${netQty}/${origQty} 颗（好友串门采走 ${stolen}）`)
                : (isEn ? `Yield: ${netQty} crystal(s)` : `可收 ${netQty} 颗晶石`);
            } else if (ownZone === 'herb') {
              const crop = BD.getHerbCropDef && BD.getHerbCropDef(rec && rec.cropId);
              icon = (crop && crop.icon) || '🌿';
              title = crop ? (isEn ? crop.nameEn : crop.name) : ((rec && rec.cropId) || '🌿');
              const origQty = Math.max(1, Number(rec && rec.qty) || 1);
              const stolen = Math.max(0, Math.floor(Number(rec && rec.stolenCount) || 0));
              const netQty = Math.max(Math.ceil(origQty * 0.5), origQty - stolen);
              sub = stolen > 0
                ? (isEn ? `Yield: ${netQty}/${origQty} (${stolen} shared)` : `可收 ${netQty}/${origQty} 棵（好友串门采走 ${stolen}）`)
                : (isEn ? `Yield: ${netQty} herb(s)` : `可收 ${netQty} 棵草药`);
            } else {
              const rod = BD.getRodDef && BD.getRodDef(rec && rec.rodId);
              const fc = Math.max(1, Number(rec && rec.fishCount) || 1);
              icon = (rod && rod.icon) || '🎣';
              title = rod ? (isEn ? rod.nameEn : rod.name) : (isEn ? 'Fishing Rod' : '垂钓中');
              sub = isEn
                ? `Guaranteed ${fc} Five-Element Essence(s) · Today ${spotDaily.used}/${spotDaily.limit}`
                : `稳获 ${fc} 个五行精魄 · 今日 ${spotDaily.used}/${spotDaily.limit}`;
            }

            if (ps.status === 'growing') {
              const pct = Math.max(0, Math.min(100, Math.round((ps.progress || 0) * 100)));
              statusTag = `<span class="ui-chip">⏳ ${isEn ? `${fmtWaitMs(ps.remainingMs, true)} left (${pct}%)` : `还剩 ${fmtWaitMs(ps.remainingMs, false)} (${pct}%)`}</span>`;
              btnHtml = `<button type="button" class="ui-btn is-sm" style="width:100%;" disabled>${isEn ? 'Growing...' : '培育中...'}</button>`;
            } else if (ps.status === 'ready') {
              cardStyle += 'border-color:var(--ui-good);background:var(--ui-good-soft);';
              statusTag = `<span class="ui-chip is-good">✨ ${isEn ? `Ready · Spoils in ${fmtWaitMs(ps.spoilRemainingMs, true)}` : `已成熟 · ${fmtWaitMs(ps.spoilRemainingMs, false)}后逾期`}</span>`;
              btnHtml = `<button type="button" class="ui-btn is-primary is-sm" style="width:100%;" data-own-harvest="${ownZone}:${i}">🧺 ${isEn ? 'Harvest Now' : '立即收获'}</button>`;
            } else if (ps.status === 'spoiled') {
              cardStyle += 'border-color:var(--ui-bad);';
              statusTag = `<span class="ui-chip is-bad">💨 ${isEn ? 'Expired / Spoiled' : '已逾期失效'}</span>`;
              btnHtml = `<button type="button" class="ui-btn is-danger is-sm" style="width:100%;" data-own-clear="${ownZone}:${i}">🧹 ${isEn ? 'Clear Plot' : '清理地块'}</button>`;
            }
          }

          const visitorHtml = (ownZone === 'crystal' || ownZone === 'herb')
            ? renderPlotVisitorNotes(rec && rec.stolenBy, ownZone)
            : '';

          cards.push(`
            <div class="ui-card" style="${cardStyle}">
              <div style="font-size:11px;font-weight:800;opacity:0.65;align-self:flex-start;">#${i + 1}</div>
              <div style="font-size:34px;line-height:1.1;">${icon}</div>
              <div style="font-weight:800;font-size:13.5px;">${esc(title)}</div>
              ${sub ? `<div style="font-size:12px;color:var(--ui-text-soft);">${esc(sub)}</div>` : ''}
              ${statusTag}
              ${visitorHtml}
              <div style="width:100%;margin-top:auto;">${btnHtml}</div>
            </div>
          `);
        }
        gridHtml = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:10px;">${cards.join('')}</div>`;
      }

      el.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="ui-card" style="padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="ui-btn is-sm" data-fg-back>← ${isEn ? 'Back' : '返回好友列表'}</button>
              <span style="font-size:15px;font-weight:900;">🌿 ${esc(st.nickname || (isEn ? 'My' : '我的'))}${isEn ? '’s Backyard Harvest' : '的后花园 · 收成'}</span>
              <span class="ui-chip">Lv.${st.level || 1}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${ownSummary.totalReady > 0
                ? `<button type="button" class="ui-btn is-warm is-sm" data-own-harvest-all>✨ ${isEn ? `Harvest All (${ownSummary.totalReady})` : `一键全收 (${ownSummary.totalReady})`}</button>`
                : ''}
              ${candyUnlocked ? `<a class="ui-btn is-sm" href="${esc(ownBackyardWorldHref())}">${worldLabel}</a>` : ''}
              <a class="ui-btn is-primary is-sm" href="${esc(ownCottageHref())}">🏠 ${isEn ? 'My Cottage' : '我的小屋'}</a>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="ui-btn ${ownZone === 'crystal' ? 'is-primary' : ''}" data-fg-zone="crystal">
              💎 ${isEn ? `Crystal (${ownSummary.ownedCounts.crystal})` : `晶石园 (${ownSummary.ownedCounts.crystal}块)`}${ownSummary.readyCounts.crystal > 0 ? ` · ✨${ownSummary.readyCounts.crystal}` : ''}
            </button>
            <button type="button" class="ui-btn ${ownZone === 'herb' ? 'is-primary' : ''}" data-fg-zone="herb">
              🌿 ${isEn ? `Herb (${ownSummary.ownedCounts.herb})` : `草药园 (${ownSummary.ownedCounts.herb}块)`}${ownSummary.readyCounts.herb > 0 ? ` · ✨${ownSummary.readyCounts.herb}` : ''}
            </button>
            <button type="button" class="ui-btn ${ownZone === 'pond' ? 'is-primary' : ''}" data-fg-zone="pond">
              🎣 ${isEn ? `Pond (${ownSummary.ownedCounts.pond})` : `鱼塘 (${ownSummary.ownedCounts.pond}位)`}${ownSummary.readyCounts.pond > 0 ? ` · ✨${ownSummary.readyCounts.pond}` : ''}
            </button>
            ${ownZone === 'pond' ? `<span class="ui-chip ${pondDaily.remaining > 0 ? 'is-good' : ''}">🎣 ${isEn ? `Today: ${pondDaily.used}/${pondDaily.limit} (${pondDaily.perSpotLimit || 4}/spot)` : `今日垂钓: ${pondDaily.used}/${pondDaily.limit}（每钓位${pondDaily.perSpotLimit || 4}次）`}</span>` : ''}
          </div>

          ${gridHtml}
        </div>
      `;

      el.querySelector('[data-fg-back]').onclick = () => { visitingFriendGardenHandle = null; ctx.rerender(); };
      el.querySelectorAll('[data-fg-zone]').forEach((b) => {
        b.onclick = () => { visitingGardenZone = b.dataset.fgZone; ctx.rerender(); };
      });
      const formatHarvestToast = (r) => {
        if (!r || !r.ok) return (r && (r.story || r.reason)) || (isEn ? 'Cannot harvest yet.' : '暂时无法收获');
        if (r.zone === 'pond') {
          return isEn
            ? `🎣 Caught ${r.fishCount} ${r.sampleFish} → +${r.fishCount} Five-Element Essences!`
            : `🎣 钓获 ${r.fishCount} 条${r.sampleFish}，获得 ${r.fishCount} 个五行精魄！`;
        }
        const nm = (r.item && (isEn ? r.item.nameEn : r.item.name)) || r.itemId;
        return isEn ? `🧺 Harvested ${nm} ×${r.qty}!` : `🧺 收获 ${nm} ×${r.qty}！`;
      };
      el.querySelectorAll('[data-own-harvest]').forEach((b) => {
        b.onclick = () => {
          const parts = String(b.dataset.ownHarvest || '').split(':');
          const r = Store.harvestPlot(parts[0], Number(parts[1]));
          ctx.toast(formatHarvestToast(r));
          ctx.rerender();
        };
      });
      const harvestAllBtn = el.querySelector('[data-own-harvest-all]');
      if (harvestAllBtn) {
        harvestAllBtn.onclick = () => {
          let okCount = 0;
          for (const slot of ownSummary.readySlots) {
            const r = Store.harvestPlot(slot.zone, slot.slotIdx);
            if (r && r.ok) okCount++;
          }
          ctx.toast(okCount > 0
            ? (isEn ? `✨ Harvested ${okCount} plot(s)!` : `✨ 已一键收获 ${okCount} 块收成！`)
            : (isEn ? 'Nothing ready to harvest.' : '暂无可收获的地块'));
          ctx.rerender();
        };
      }
      el.querySelectorAll('[data-own-clear]').forEach((b) => {
        b.onclick = () => {
          const parts = String(b.dataset.ownClear || '').split(':');
          Store.clearSpoiledPlot(parts[0], Number(parts[1]));
          ctx.toast(isEn ? '🧹 Cleared spoiled plot!' : '🧹 已清理逾期地块，可以重新种植啦！');
          ctx.rerender();
        };
      });
      el.querySelectorAll('[data-own-fish]').forEach((b) => {
        b.onclick = () => {
          const r = Store.startFishing(Number(b.dataset.ownFish));
          ctx.toast(r && r.ok
            ? (isEn ? '🎣 Cast fishing rod!' : '🎣 已下竿垂钓（25分钟后收竿）！')
            : ((r && r.reason) || (isEn ? 'Cannot cast rod.' : '暂时无法下竿')));
          ctx.rerender();
        };
      });
      return;
    }

    if (visitingFriendGardenHandle) {
      const fr = friends.find((f) => f.publicHandle === visitingFriendGardenHandle);
      if (!fr) {
        visitingFriendGardenHandle = null;
      } else {
        if (!BD) {
          ensureBackyardData(() => ctx.rerender());
          el.innerHTML = `<div class="ui-card" style="padding:16px;text-align:center;">🌱 ${isEn ? 'Loading friend garden...' : '正在加载好友后花园数据...'}</div>`;
          return;
        }
        const meta = (isOnlineFriends && Store.getFriendBackyardMeta)
          ? Store.getFriendBackyardMeta(fr.publicHandle)
          : null;
        if (isOnlineFriends && Store.fetchFriendBackyardAsync) {
          const gStat = meta ? meta.status : (Store.getFriendBackyardStatus ? Store.getFriendBackyardStatus(fr.publicHandle) : 'idle');
          const shouldFetch = meta
            ? (meta.status === 'idle' || (meta.status === 'ready' && meta.isStale && !meta.refreshing))
            : (gStat === 'idle');
          if (shouldFetch) {
            Store.fetchFriendBackyardAsync(fr.publicHandle, false).then(() => {
              if (el && el.isConnected && visitingFriendGardenHandle === fr.publicHandle) ctx.rerender();
            }).catch(() => {});
          }
        }
        const gStatNow = meta ? meta.status : (Store.getFriendBackyardStatus ? Store.getFriendBackyardStatus(fr.publicHandle) : 'ready');
        const garden = Store.getFriendBackyard ? Store.getFriendBackyard(fr.publicHandle, now) : null;
        if (isOnlineFriends && !garden && (gStatNow === 'idle' || gStatNow === 'loading')) {
          el.innerHTML = `<div class="ui-card" style="padding:18px;text-align:center;">🌱 ${isEn ? `Loading ${esc(fr.nickname)}’s backyard...` : `正在加载「${esc(fr.nickname)}」的后花园数据...`}</div>`;
          return;
        }
        if (isOnlineFriends && !garden && gStatNow === 'error') {
          const isMutualOnly = Boolean(meta && meta.error === 'MUTUAL_FRIENDS_ONLY');
          const errMsg = isMutualOnly
            ? (isEn ? 'Mutual friends only — please make sure you are still mutual friends.' : '仅限互为好友才可以查看对方后花园哦，请确认双方仍为好友。')
            : (isEn ? `Failed to load ${esc(fr.nickname)}’s backyard. Please check your connection and try again.` : `加载「${esc(fr.nickname)}」的后花园失败，请检查网络后重试。`);
          el.innerHTML = `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div class="ui-card" style="padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="ui-btn is-sm" data-fg-back>← ${isEn ? 'Back' : '返回好友列表'}</button>
                  <span style="font-size:15px;font-weight:900;">🌿 ${esc(fr.nickname)} ${isEn ? '’s Backyard' : '的后花园'}</span>
                </div>
              </div>
              <div class="ui-card" style="padding:20px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;">
                <div style="font-size:13.5px;color:var(--ui-text-soft);">${errMsg}</div>
                ${isMutualOnly ? '' : `<button type="button" class="ui-btn is-primary is-sm" data-fg-retry>🔄 ${isEn ? 'Retry' : '点击重试'}</button>`}
              </div>
            </div>
          `;
          el.querySelector('[data-fg-back]').onclick = () => { visitingFriendGardenHandle = null; ctx.rerender(); };
          const retryBtn = el.querySelector('[data-fg-retry]');
          if (retryBtn) {
            retryBtn.onclick = async () => {
              retryBtn.disabled = true;
              if (Store.fetchFriendBackyardAsync) await Store.fetchFriendBackyardAsync(fr.publicHandle, true).catch(() => {});
              if (el && el.isConnected && visitingFriendGardenHandle === fr.publicHandle) ctx.rerender();
            };
          }
          return;
        }
        const quota = garden ? garden.quota : (Store.getFriendStealDailyQuota ? Store.getFriendStealDailyQuota() : { crystalUsed: 0, herbUsed: 0, perPlotDailyLimit: 1 });
        const zone = visitingGardenZone === 'herb' ? 'herb' : 'crystal';
        const slots = garden ? (zone === 'crystal' ? garden.crystalSlots : garden.herbSlots) : [];
        const ownedPlots = garden ? (zone === 'crystal' ? garden.crystalPlots : garden.herbPlots) : 0;

        el.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="ui-card" style="padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" class="ui-btn is-sm" data-fg-back>← ${isEn ? 'Back' : '返回好友列表'}</button>
                <span style="font-size:15px;font-weight:900;">🌿 ${esc(fr.nickname)} ${isEn ? '’s Backyard' : '的后花园'}</span>
                <span class="ui-chip">Lv.${fr.level}</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="ui-chip is-gold">💎 ${isEn ? `Crystals picked today: ${quota.crystalUsed}` : `今日已采晶石: ${quota.crystalUsed} 处`}</span>
                <span class="ui-chip is-good">🌿 ${isEn ? `Herbs picked today: ${quota.herbUsed}` : `今日已采草药: ${quota.herbUsed} 处`}</span>
                ${isOnlineFriends ? `<button type="button" class="ui-btn is-sm" data-fg-refresh>🔄 ${isEn ? 'Refresh' : '刷新'}</button>` : ''}
                <a class="ui-btn is-primary is-sm" href="${esc(visitHref(fr.publicHandle))}">🏠 ${isEn ? 'Cottage' : '参观小屋'}</a>
              </div>
            </div>

            <div class="ui-card" style="padding:10px 14px;background:var(--ui-gold-soft);border-color:var(--ui-gold);font-size:12.5px;line-height:1.5;">
              🤝 <b>${isEn ? 'Friendly Garden Rules:' : '串门采摘规则：'}</b>
              ${isEn
                ? 'Plots can be visited <b>2 hours after maturity</b> until reset/spoil. Pick <b>1 item per plot per batch</b> (each new harvest cycle can be picked once, e.g. up to 3 times/day for 8h herbs)! Plots with 5 herbs allow up to 2 visitors per batch, while at least <b>50%</b> of your friend’s yield is always protected!'
                : '对方作物<b>种植成熟满 2 小时后</b>至逾期重置前可串门采摘；<b>每块晶地与药地每个批次均可串门采 1 次</b>（例如 8 小时一熟的草药一天产 3 批，每批都可各采 1 次；种满 5 棵药材的地块每批最多允许 2 位好友依次来采）！当产量被采至 <b>50% 守护线</b> 时会自动留一半给好朋友！'}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="ui-btn ${zone === 'crystal' ? 'is-primary' : ''}" data-fg-zone="crystal">
                💎 ${isEn ? `Crystal Garden (${garden ? garden.crystalPlots : 0})` : `好友晶石园 (${garden ? garden.crystalPlots : 0}块)`}
              </button>
              <button type="button" class="ui-btn ${zone === 'herb' ? 'is-primary' : ''}" data-fg-zone="herb">
                🌿 ${isEn ? `Herb Garden (${garden ? garden.herbPlots : 0})` : `好友草药园 (${garden ? garden.herbPlots : 0}块)`}
              </button>
            </div>

            ${(!garden || ownedPlots <= 0)
              ? `<div class="ui-card" style="padding:16px;text-align:center;color:var(--ui-text-soft);">${isEn ? 'Your friend hasn’t unlocked plots in this garden yet.' : '好朋友暂时还没有开启这片园子的地块哦～'}</div>`
              : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:10px;">
                  ${slots.filter((s) => s.status !== 'locked').map((s) => {
                    const cName = s.crop ? (isEn ? s.crop.nameEn : s.crop.name) : (s.cropId || '');
                    const ico = s.crop ? s.crop.icon : (zone === 'crystal' ? '💎' : '🌿');
                    let statusTag = '';
                    let btnHtml = '';
                    let cardStyle = 'padding:12px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:7px;';
                    if (s.status === 'empty') {
                      statusTag = `<span class="ui-chip">${isEn ? 'Empty' : '空地'}</span>`;
                      btnHtml = `<button type="button" class="ui-btn is-sm" style="width:100%;" disabled>${isEn ? 'Nothing planted' : '暂未种植'}</button>`;
                    } else if (s.status === 'growing') {
                      statusTag = `<span class="ui-chip">⏳ ${isEn ? `Grows in ${fmtWaitMs(s.remainingGrowMs, true)}` : `还剩 ${fmtWaitMs(s.remainingGrowMs, false)} 成熟`}</span>`;
                      btnHtml = `<button type="button" class="ui-btn is-sm" style="width:100%;" disabled>${isEn ? 'Still Growing' : '正在生长中'}</button>`;
                    } else if (s.status === 'protect_2h') {
                      statusTag = `<span class="ui-chip is-gold">🛡️ ${isEn ? `2h Grace (${fmtWaitMs(s.stealOpenInMs, true)} left)` : `刚成熟保护 · ${fmtWaitMs(s.stealOpenInMs, false)}后可采`}</span>`;
                      btnHtml = `<button type="button" class="ui-btn is-sm" style="width:100%;" data-fg-msg="2h">${isEn ? 'Wait 2h After Mature' : '🕒 满2小时后才可采'}</button>`;
                    } else if (s.status === 'protected_50') {
                      cardStyle += 'border-color:var(--ui-gold);background:var(--ui-gold-soft);';
                      statusTag = `<span class="ui-chip is-gold">💛 ${isEn ? `50% Protected (${s.remainingQty}/${s.origQty})` : `已守护50%产量 (${s.remainingQty}/${s.origQty})`}</span>`;
                      btnHtml = `<button type="button" class="ui-btn is-sm" style="width:100%;" data-fg-msg="50">${isEn ? '💛 50% Protected' : '💛 留一半给好友 (已达50%)'}</button>`;
                    } else if (s.status === 'already_stole_plot') {
                      statusTag = `<span class="ui-chip is-good">✓ ${isEn ? `Picked (${s.remainingQty}/${s.origQty} left)` : `已采过 (剩${s.remainingQty}/${s.origQty})`}</span>`;
                      btnHtml = `<button type="button" class="ui-btn is-sm" style="width:100%;" disabled>${isEn ? 'Picked This Batch' : '本批次已采过'}</button>`;
                    } else if (s.status === 'spoiled') {
                      statusTag = `<span class="ui-chip is-bad">💨 ${isEn ? 'Expired / Reset' : '已逾期待重置'}</span>`;
                      btnHtml = `<button type="button" class="ui-btn is-sm" style="width:100%;" disabled>${isEn ? 'Expired' : '已逾期无法采'}</button>`;
                    } else {
                      cardStyle += 'border-color:var(--ui-good);background:var(--ui-good-soft);';
                      statusTag = `<span class="ui-chip is-good">✨ ${isEn ? `Stealable · ${s.remainingQty}/${s.origQty}` : `可串门采摘 · 剩${s.remainingQty}/${s.origQty}`}</span>`;
                      btnHtml = `<button type="button" class="ui-btn is-warm is-sm" style="width:100%;" data-fg-steal="${s.slotIdx}">${isEn ? `🧺 Pick 1 ${zone === 'crystal' ? 'Crystal' : 'Herb'}` : `🧺 悄悄采 1 ${zone === 'crystal' ? '颗晶石' : '棵草药'}`}</button>`;
                    }
                    const visitorHtml = renderPlotVisitorNotes(s.stolenBy, zone);
                    return `
                      <div class="ui-card" style="${cardStyle}">
                        <div style="font-size:11px;font-weight:800;opacity:0.65;align-self:flex-start;">#${s.slotIdx + 1}</div>
                        <div style="font-size:34px;line-height:1.1;">${s.status === 'empty' ? '🪴' : ico}</div>
                        <div style="font-weight:800;font-size:13.5px;">${s.status === 'empty' ? (isEn ? 'Open Plot' : '空闲地块') : esc(cName)}</div>
                        ${s.status !== 'empty' ? `<div style="font-size:12px;color:var(--ui-text-soft);">${isEn ? `Yield: ${s.remainingQty}/${s.origQty} · Reset in ${fmtWaitMs(s.spoilRemainingMs, true)}` : `剩余产量 ${s.remainingQty}/${s.origQty}${s.spoilRemainingMs > 0 ? ` · ${fmtWaitMs(s.spoilRemainingMs, false)}后重置` : ''}`}</div>` : ''}
                        ${statusTag}
                        ${visitorHtml}
                        <div style="width:100%;margin-top:auto;">${btnHtml}</div>
                      </div>
                    `;
                  }).join('')}
                </div>`
            }
          </div>
        `;

        el.querySelector('[data-fg-back]').onclick = () => { visitingFriendGardenHandle = null; ctx.rerender(); };
        const fgRefreshBtn = el.querySelector('[data-fg-refresh]');
        if (fgRefreshBtn) {
          fgRefreshBtn.onclick = async () => {
            fgRefreshBtn.disabled = true;
            try {
              const r = Store.fetchFriendBackyardAsync
                ? await Store.fetchFriendBackyardAsync(fr.publicHandle, true)
                : null;
              if (r && !r.ok) {
                ctx.toast(isEn ? 'Refresh failed, please try again.' : '刷新失败，请稍后重试');
              }
            } finally {
              fgRefreshBtn.disabled = false;
              if (el && el.isConnected && visitingFriendGardenHandle === fr.publicHandle) ctx.rerender();
            }
          };
        }
        el.querySelectorAll('[data-fg-zone]').forEach((b) => {
          b.onclick = () => { visitingGardenZone = b.dataset.fgZone; ctx.rerender(); };
        });
        el.querySelectorAll('[data-fg-msg]').forEach((b) => {
          b.onclick = () => {
            if (b.dataset.fgMsg === '50') {
              ctx.toast(isEn
                ? '💛 This plot has reached the 50% Friend Protection Limit! Leave the rest for your friend!'
                : '💛 这块地的产量已被采摘至 50% 好友守护线啦，留一半给好朋友自己收吧，不能再偷咯~');
            } else {
              ctx.toast(isEn
                ? '🕒 Please wait until 2 hours after maturity before picking!'
                : '🕒 这块地刚成熟不久，需等种植完成满 2 小时后才能串门采摘哦！');
            }
          };
        });
        el.querySelectorAll('[data-fg-steal]').forEach((b) => {
          b.onclick = async () => {
            b.disabled = true;
            try {
              const r = Store.stealFromFriendGardenAsync
                ? await Store.stealFromFriendGardenAsync(fr.publicHandle, zone, Number(b.dataset.fgSteal))
                : Store.stealFromFriendGarden(fr.publicHandle, zone, Number(b.dataset.fgSteal));
              if (r && r.ok) {
                const nm = (r.item && (isEn ? r.item.nameEn : r.item.name)) || (r.crop && (isEn ? r.crop.nameEn : r.crop.name)) || r.cropId;
                const fiftyNote = r.hitFiftyAfter
                  ? (isEn ? ' (Reached 50% protection floor!)' : '（该地块已至 50% 守护线，余下留给好友！）')
                  : '';
                ctx.toast(isEn
                  ? `🧺 Picked ${nm} ×1 from ${r.friendNickname || fr.nickname}!${fiftyNote}`
                  : `🧺 从「${r.friendNickname || fr.nickname}」的后花园采到 ${nm} ×1！${fiftyNote}`);
              } else {
                ctx.toast((r && r.reason) || (isEn ? 'Could not pick.' : '暂时无法采摘'));
              }
              ctx.rerender();
            } finally {
              b.disabled = false;
            }
          };
        });
        return;
      }
    }

    const previewCard = friendSearchPreview ? (() => {
      const p = friendSearchPreview.profile;
      const hDef = BD && BD.getHouseDef && BD.getHouseDef(p.houseId);
      const isAlready = Boolean(friendSearchPreview.alreadyFriend);
      const isPendingOut = Boolean(friendSearchPreview.pendingOutgoing);
      const isPendingIn = Boolean(friendSearchPreview.pendingIncoming);
      return `
        <div class="ui-card" style="padding:12px;margin-top:8px;border-color:var(--ui-good);background:var(--ui-good-soft);display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <b>${esc(p.nickname)}</b> · Lv.${p.level}
              ${hDef ? `<span class="ui-chip">${hDef.icon} ${esc(isEn ? hDef.nameEn : hDef.name)}</span>` : ''}
              <div style="font-size:12px;margin-top:4px;color:var(--ui-text-soft);">
                🛡️ ${isEn ? 'Mutual Verification: Both players must agree before becoming friends.' : '双向验证保护：发送申请并经对方同意后，才会正式互为好友。'}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${isAlready
                ? `<span class="ui-chip is-good">${isEn ? '✓ Mutual Friends' : '✓ 已互为好友'}</span>`
                : isPendingOut
                  ? `<span class="ui-chip is-gold">⏳ ${isEn ? 'Request Pending' : '申请已发送，等待对方验证'}</span>`
                  : isPendingIn
                    ? `<button type="button" class="ui-btn is-primary is-sm" data-fr-confirm-accept="${esc(friendSearchPreview.incomingRequestId || '')}">${isEn ? '✓ Accept Request' : '✓ 对方已申请，直接同意'}</button>`
                    : `<button type="button" class="ui-btn is-primary is-sm" data-fr-confirm>${isEn ? '📨 Send Friend Request' : '📨 发送好友申请'}</button>`
              }
              <button type="button" class="ui-btn is-sm" data-fr-clear>${isEn ? 'Cancel' : '取消'}</button>
            </div>
          </div>
          ${(!isAlready && !isPendingOut && !isPendingIn) ? `
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <input type="text" class="ui-input" data-fr-note maxlength="60" style="flex:1;min-width:190px;" placeholder="${isEn ? 'Optional verification note (e.g. Hi, it’s me! Never put your secret code!)' : '可选验证留言（如：我是XX，请勿填入秘密密令）'}" />
            </div>
          ` : ''}
        </div>
      `;
    })() : '';

    el.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="ui-card" style="padding:12px 14px;background:var(--ui-gold-soft);border-color:var(--ui-gold);font-size:13px;line-height:1.5;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            🛡️ <b>${isEn ? 'Kid-Safe Friends Rule:' : '小朋友网络安全守护：'}</b>
            ${isEn
              ? 'Only add friends you know in real life! Adding requires mutual approval. Your Secret Friend Code is private — never share it in chat or public places.'
              : '只能添加现实中认识的好友，且需对方验证同意才互为好友！专属密令仅本人可见，聊天与任何页面绝不会显示。'}
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <span class="ui-chip ${isOffline ? '' : 'is-good'}">${isOffline ? (isEn ? '🧪 Offline Demo' : '🧪 单机演示模式') : (isEn ? '☁️ Online Sync' : '☁️ 在线好友同步')}</span>
            <button type="button" class="ui-btn is-primary is-sm" data-fr-open-group>${isEn ? '👥 Group Chat' : '👥 好友群聊'}</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
          <div class="ui-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
            <div style="font-weight:800;">🪪 ${isEn ? 'My Public Nickname (Unique)' : '我的公开昵称（全服唯一不重复）'}</div>
            <div style="display:flex;gap:6px;">
              <input type="text" class="ui-input" data-fr-nick maxlength="16" value="${esc(st.nickname || '')}" placeholder="${isEn ? 'Unique nickname...' : '输入独一无二的昵称...'}" />
              <button type="button" class="ui-btn is-primary is-sm" data-fr-savenick>${isEn ? 'Save' : '修改'}</button>
            </div>
            <div class="ui-faint" style="font-size:12px;">${isEn ? 'Shown above your head in multiplayer, cottages & chat.' : '多人在线、小屋与聊天中仅展示此昵称。'}</div>
          </div>

          <div class="ui-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
            <div style="font-weight:800;">🔑 ${isEn ? 'My Secret Friend Code (Private)' : '我的加好友密令（仅本人可见）'}</div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <code style="padding:6px 10px;border-radius:8px;background:var(--ui-inset-bg);font-weight:800;letter-spacing:1px;">${isRevealed ? esc(st.uniqueId) : '••••-••••-••••'}</code>
              <button type="button" class="ui-btn is-sm" data-fr-reveal>${isRevealed ? (isEn ? '🙈 Hide' : '🙈 隐藏') : (isEn ? '👁️ Show 10s' : '👁️ 查看 10秒')}</button>
              <button type="button" class="ui-btn is-sm is-warm" data-fr-copy>${isEn ? '📋 Copy' : '📋 复制给好友'}</button>
            </div>
            <div class="ui-faint" style="font-size:12px;">${isEn ? 'Tell this code only to friends you trust in real life.' : '只告诉现实中认识的好友，用于搜索并向你发送验证申请。'}</div>
          </div>
        </div>

        ${(() => {
          const pi = Store.getPersonalInviteInfo ? Store.getPersonalInviteInfo() : null;
          if (!pi) return '';
          const lvDone = Boolean(pi.levelOk);
          const bossDone = Boolean(pi.bossOk);
          const curLv = Number(pi.currentLevel) || 1;
          const maxUses = Number(pi.maxUses) || 10;
          const used = Number(pi.usedCount) || 0;
          const rewardGold = Number(pi.rewardGold) || 500;
          const unclaimedGold = Number(pi.unclaimedGold) || 0;
          const refs = Array.isArray(pi.referrals) ? pi.referrals : [];
          if (!pi.eligible && !pi.unlocked) {
            return `
              <div class="ui-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--ui-inset-bg);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div style="font-weight:800;">🎟️ ${isEn ? 'Personal Invite Code (Locked)' : '我的专属邀请码（未解锁）'}</div>
                  <span class="ui-chip">🎁 ${isEn ? `Up to ${maxUses} friends · ${rewardGold}g each` : `可邀 ${maxUses} 人 · 双方各得 ${rewardGold} 金币`}</span>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px;">
                  <span class="ui-chip ${lvDone ? 'is-good' : ''}">${lvDone ? '✅' : '⏳'} ${isEn ? `Level ${curLv} / 5` : `等级 ${curLv} / 5`}</span>
                </div>
                <div class="ui-faint" style="font-size:12px;">
                  ${isEn
                    ? 'Reach Lv.5 to receive your personal invite code (10 uses). Friends who register with it automatically become mutual friends, and both of you earn 500 Gold!'
                    : '达到 5 级后，系统会弹窗广播并在此发放专属邀请码（上限 10 人）。好友使用你的邀请码注册后将自动互为好友，双方各自获得 500 金币！（管理员邀请码不直接加好友）'}
                </div>
              </div>
            `;
          }
          const isFull = used >= maxUses;
          const codeText = pi.code ? esc(pi.code) : (isEn ? 'Generating…' : '生成中…');
          return `
            <div class="ui-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;border-color:var(--ui-good);background:var(--ui-good-soft);">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div style="font-weight:800;">🎟️ ${isEn ? 'My Personal Invite Code' : '我的专属个人邀请码'}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <span class="ui-chip ${isFull ? 'is-gold' : 'is-good'}">${isEn ? `Invited ${used} / ${maxUses}` : `已邀请 ${used} / ${maxUses} 人`}</span>
                  <span class="ui-chip is-gold">🎁 ${isEn ? `+${rewardGold} Gold Both` : `双方各得 ${rewardGold} 金币`}</span>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <code style="padding:6px 12px;border-radius:8px;background:var(--ui-inset-bg);font-weight:900;font-size:14px;letter-spacing:1.2px;">${codeText}</code>
                ${pi.code ? `
                  <button type="button" class="ui-btn is-sm is-primary" data-fr-inv-copy>${isEn ? '📋 Copy Code' : '📋 复制邀请码'}</button>
                  <button type="button" class="ui-btn is-sm is-warm" data-fr-inv-link>${isEn ? '🔗 Copy Invite Link' : '🔗 复制邀请链接'}</button>
                ` : ''}
                ${unclaimedGold > 0 ? `<button type="button" class="ui-btn is-sm is-primary" data-fr-inv-claim>🎁 ${isEn ? `Claim +${unclaimedGold}g` : `领取 +${unclaimedGold} 金币`}</button>` : ''}
              </div>
              <div class="ui-faint" style="font-size:12px;">
                ${isEn
                  ? 'Share with friends to register! Only personal invite codes auto-add mutual friends & award 500 Gold to both sides (admin codes do not auto-add friends).'
                  : '仅限个人邀请码：好友注册成功后双方自动互为好友，各自获得 500 金币！（管理员设置的邀请码不直接加好友）'}
                ${pi.offlineDemo ? (isEn ? ' (Offline Demo Preview)' : '（单机演示预览）') : ''}
              </div>
              ${refs.length > 0 ? `
                <div style="padding-top:6px;border-top:1px solid rgba(128,128,128,0.2);display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                  <span style="font-size:12px;font-weight:700;">${isEn ? 'Joined Friends:' : '已受邀好友：'}</span>
                  ${refs.map((rf) => `<span class="ui-chip">${esc(rf.nickname)} <small>Lv.${rf.level || 1}</small>${rf.claimed ? ` · +${rf.rewardGold}g ✓` : ` · ${isEn ? 'Reward Ready' : '待到账'}`}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          `;
        })()}

        <div class="ui-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
          <div style="font-weight:800;">🔍 ${isEn ? 'Find & Request Friend (Exact Secret Code)' : '查找并申请好友（输入对方专属密令）'}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <input type="text" class="ui-input" data-fr-search style="flex:1;min-width:190px;text-transform:uppercase;" placeholder="${isEn ? 'Enter exact code e.g. EMI-TEST-1001' : '输入好友告知的完整密令（如 EMI-TEST-1001）'}" />
            <button type="button" class="ui-btn is-primary" data-fr-find>${isEn ? 'Search' : '查找'}</button>
          </div>
          ${previewCard}
          ${isOffline && BD && Array.isArray(BD.SIM_FRIENDS) ? `
            <div style="padding:8px 10px;border-radius:10px;background:var(--ui-inset-bg);font-size:12px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
              <span>🧪 <b>${isEn ? 'Offline Test Friends:' : '单机模拟好友测试：'}</b></span>
              ${BD.SIM_FRIENDS.map((s) => `<button type="button" class="ui-btn is-sm" data-fr-simfill="${s.testUniqueId}">${esc(s.nickname)}</button>`).join('')}
            </div>
          ` : ''}
        </div>

        ${(incomingReqs.length > 0 || outgoingReqs.length > 0 || isOffline) ? `
          <div class="ui-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;${incomingReqs.length > 0 ? 'border-color:var(--ui-gold);' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div style="font-weight:800;">📬 ${isEn ? `Friend Verification (${incomingReqs.length} incoming · ${outgoingReqs.length} sent)` : `好友验证消息（收到 ${incomingReqs.length} · 已发 ${outgoingReqs.length}）`}</div>
              ${isOffline ? `<button type="button" class="ui-btn is-sm" data-fr-sim-incoming>🧪 ${isEn ? 'Simulate Incoming Request' : '模拟收到好友申请'}</button>` : ''}
            </div>
            ${incomingReqs.map((r) => `
              <div style="padding:8px 10px;border-radius:10px;background:var(--ui-inset-bg);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                <div>
                  <b>${esc(r.nickname)}</b> <span class="ui-chip">Lv.${r.level || 1}</span>
                  ${r.note ? `<div class="ui-faint" style="font-size:12px;margin-top:3px;">💬 "${esc(r.note)}"</div>` : ''}
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="ui-btn is-primary is-sm" data-fr-accept="${esc(r.requestId)}">${isEn ? '✓ Accept' : '✓ 同意'}</button>
                  <button type="button" class="ui-btn is-sm is-danger" data-fr-reject="${esc(r.requestId)}">${isEn ? '✕ Decline' : '✕ 拒绝'}</button>
                </div>
              </div>
            `).join('')}
            ${outgoingReqs.map((r) => `
              <div style="padding:8px 10px;border-radius:10px;background:var(--ui-inset-bg);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                <div>
                  <b>${esc(r.nickname)}</b> <span class="ui-chip">Lv.${r.level || 1}</span>
                  <span class="ui-chip is-gold">⏳ ${isEn ? 'Waiting for approval…' : '等待对方验证通过…'}</span>
                  ${r.note ? `<div class="ui-faint" style="font-size:12px;margin-top:3px;">💬 "${esc(r.note)}"</div>` : ''}
                </div>
                <div style="display:flex;gap:6px;">
                  ${isOffline ? `<button type="button" class="ui-btn is-primary is-sm" data-fr-sim-accept-out="${esc(r.requestId)}">🧪 ${isEn ? 'Simulate Accept' : '模拟对方同意'}</button>` : ''}
                  <button type="button" class="ui-btn is-sm" data-fr-cancel="${esc(r.requestId)}">${isEn ? 'Withdraw' : '撤回'}</button>
                </div>
              </div>
            `).join('')}
            ${incomingReqs.length === 0 && outgoingReqs.length === 0
              ? `<div class="ui-faint" style="font-size:12px;">${isEn ? 'No pending verification requests right now.' : '暂无待处理的好友验证申请。'}</div>`
              : ''}
          </div>
        ` : ''}

        <div class="ui-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
          <div style="font-weight:800;">🏠 ${isEn ? `Mutual Friends (${friends.length})` : `互为好友列表 (${friends.length})`}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:8px;">
            ${(() => {
              const myHouseId = st.cottage && st.cottage.activeHouseId;
              const myHDef = BD && BD.getHouseDef && BD.getHouseDef(myHouseId);
              const myLikes = (st.cottage && st.cottage.likes) || 0;
              const unreadMyGb = Store.getUnreadMyCottageGuestbookCount ? Store.getUnreadMyCottageGuestbookCount() : 0;
              const redDotHtml = unreadMyGb > 0
                ? `<span title="${isEn ? `${unreadMyGb} new guestbook message(s)` : `${unreadMyGb} 条新留言`}" style="position:absolute;top:4px;right:6px;width:9px;height:9px;border-radius:999px;background:#ef4444;box-shadow:0 0 0 2px rgba(255,255,255,0.92),0 1px 4px rgba(0,0,0,0.35);pointer-events:none;"></span>`
                : '';
              return `
                <div class="ui-card" data-fr-self-card style="padding:10px;display:flex;flex-direction:column;gap:6px;border-color:var(--ui-gold);background:var(--ui-gold-soft);">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <b>${esc(st.nickname || (isEn ? 'Me' : '风谷旅人'))}</b>
                      <span class="ui-chip is-gold">${isEn ? 'Me' : '自己'}</span>
                      ${meLocked30 ? `<span class="ui-chip">🔒 ${isEn ? 'Lv.30 Required' : '需 Lv.30 开启'}</span>` : ''}
                    </span>
                    <span class="ui-chip">Lv.${meLevel}</span>
                  </div>
                  <div class="ui-faint" style="font-size:12px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span>${meLocked30
                      ? (isEn ? '🔒 Garden & 1st Cottage unlock at Lv.30' : '🔒 我的花园与第一套小屋需 Lv.30 开启')
                      : `${myHDef ? `${myHDef.icon} ${esc(isEn ? myHDef.nameEn : myHDef.name)}` : (isEn ? '🏠 Empty plot' : '🏠 暂未建房')} · 💖 ${myLikes}`
                    }</span>
                    ${!meLocked30 && ownSummary.totalReady > 0 ? `<span class="ui-chip is-good">✨ ${ownSummary.totalReady}${isEn ? ' Ready' : '可收'}</span>` : ''}
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;">
                    <button type="button" class="ui-btn ${meLocked30 ? '' : 'is-warm'} is-sm" style="flex:1;" data-fr-garden="__self__">${meLocked30 ? '🔒 ' : '🌿 '}${isEn ? 'My Garden' : '我的花园'}${!meLocked30 && ownSummary.totalReady > 0 ? ` (${ownSummary.totalReady})` : ''}</button>
                    ${meLocked30
                      ? `<button type="button" class="ui-btn is-sm" style="flex:1;" data-fr-self-cottage-locked>🔒 ${isEn ? 'My Cottage (Lv.30)' : '我的小屋 (需30级)'}</button>`
                      : `<a class="ui-btn is-primary is-sm" style="flex:1;text-align:center;position:relative;" href="${esc(ownCottageHref())}">${isEn ? '🏠 My Cottage' : '🏠 参观小屋'}${redDotHtml}</a>`
                    }
                  </div>
                </div>
              `;
            })()}
            ${friends.map((f) => {
              const hDef = BD && BD.getHouseDef && BD.getHouseDef(f.houseId);
              return `
                <div class="ui-card" style="padding:10px;display:flex;flex-direction:column;gap:6px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <b>${esc(f.nickname)}</b>
                    <span class="ui-chip">Lv.${f.level}</span>
                  </div>
                  <div class="ui-faint" style="font-size:12px;">
                    ${hDef ? `${hDef.icon} ${esc(isEn ? hDef.nameEn : hDef.name)}` : (isEn ? '🏠 Empty plot' : '🏠 暂未建房')} · 💖 ${f.likes || 0}
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;">
                    <button type="button" class="ui-btn is-primary is-sm" style="flex:1;" data-fr-chat="${esc(f.publicHandle)}">💬 ${isEn ? 'Chat' : '私聊'}</button>
                    <button type="button" class="ui-btn is-warm is-sm" style="flex:1;" data-fr-garden="${esc(f.publicHandle)}">${isEn ? '🌿 Garden' : '🌿 后花园'}</button>
                    <a class="ui-btn is-sm" style="flex:1;text-align:center;" href="${esc(visitHref(f.publicHandle))}">${isEn ? '🏠 Cottage' : '🏠 小屋'}</a>
                    <button type="button" class="ui-btn is-sm is-danger" data-fr-remove="${esc(f.publicHandle)}">${isEn ? 'Remove' : '移除'}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          ${friends.length === 0
            ? `<div class="ui-faint" style="font-size:13px;">${isEn ? 'No mutual friends yet — accept a request or send one using a real-life friend’s secret code!' : '还没有互为好友的小伙伴哦，同意验证申请或输入认识好友的密令发送申请吧！'}</div>`
            : ''}
        </div>
      </div>
    `;

    el.querySelector('[data-fr-savenick]').onclick = () => {
      const val = el.querySelector('[data-fr-nick]').value;
      const res = Store.setProfile({ nickname: val });
      if (res && res.ok === false) ctx.toast(res.reason);
      else ctx.toast(isEn ? '✓ Unique nickname saved!' : '✓ 唯一昵称已保存！');
      ctx.rerender();
    };
    el.querySelector('[data-fr-reveal]').onclick = () => {
      if (Date.now() < revealSecretUntil) {
        revealSecretUntil = 0;
        clearTimeout(revealTimerId);
      } else {
        revealSecretUntil = Date.now() + 10000;
        clearTimeout(revealTimerId);
        revealTimerId = setTimeout(() => { revealSecretUntil = 0; ctx.rerender(); }, 10100);
      }
      ctx.rerender();
    };
    el.querySelector('[data-fr-copy]').onclick = async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(st.uniqueId || '');
        }
        ctx.toast(isEn ? '✓ Copied! Share ONLY with friends you know.' : '✓ 已复制！请仅分享给现实中认识的好友');
      } catch (_) {
        ctx.toast(isEn ? 'Click Show 10s to view & copy.' : '请点击「查看 10秒」后手动复制给认识的好友');
      }
    };
    const invCopyBtn = el.querySelector('[data-fr-inv-copy]');
    if (invCopyBtn) {
      invCopyBtn.onclick = async () => {
        const pi = Store.getPersonalInviteInfo ? Store.getPersonalInviteInfo() : null;
        if (!pi || !pi.code) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(pi.code);
          }
          ctx.toast(isEn ? `✓ Invite code copied: ${pi.code}` : `✓ 个人邀请码已复制：${pi.code}`);
        } catch (_) {
          ctx.toast(isEn ? `Code: ${pi.code}` : `请手动复制邀请码：${pi.code}`);
        }
      };
    }
    const invLinkBtn = el.querySelector('[data-fr-inv-link]');
    if (invLinkBtn) {
      invLinkBtn.onclick = async () => {
        const pi = Store.getPersonalInviteInfo ? Store.getPersonalInviteInfo() : null;
        if (!pi || !pi.code) return;
        const origin = (global.location && global.location.origin) || '';
        const link = `${origin}/?invite=${encodeURIComponent(pi.code)}`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(link);
          }
          ctx.toast(isEn ? '✓ Invite link copied! Send it to your friend.' : '✓ 邀请链接已复制，发给好友点击即可注册！');
        } catch (_) {
          ctx.toast(link);
        }
      };
    }
    const invClaimBtn = el.querySelector('[data-fr-inv-claim]');
    if (invClaimBtn) {
      invClaimBtn.onclick = async () => {
        invClaimBtn.disabled = true;
        if (Store.claimInviteRewardsAsync) {
          await Store.claimInviteRewardsAsync();
        }
        ctx.rerender();
      };
    }
    const openGroupBtn = el.querySelector('[data-fr-open-group]');
    if (openGroupBtn) {
      openGroupBtn.onclick = () => {
        if (isLiteOpen()) closeLite();
        const ChatUI = global.GHIBLI_RPG && global.GHIBLI_RPG.ChatUI;
        if (ChatUI && typeof ChatUI.openCreateGroup === 'function') ChatUI.openCreateGroup();
      };
    }
    el.querySelectorAll('[data-fr-simfill]').forEach((b) => {
      b.onclick = () => {
        const inp = el.querySelector('[data-fr-search]');
        if (inp) inp.value = b.dataset.frSimfill;
      };
    });
    const findBtn = el.querySelector('[data-fr-find]');
    findBtn.onclick = async () => {
      const code = el.querySelector('[data-fr-search]').value;
      findBtn.disabled = true;
      try {
        const res = Store.lookupFriendAsync
          ? await Store.lookupFriendAsync(code)
          : Store.lookupFriendByUniqueId(code);
        if (!res.ok) {
          friendSearchPreview = null;
          ctx.toast(res.reason);
        } else {
          friendSearchPreview = Object.assign({}, res, { searchedCode: code });
        }
        ctx.rerender();
      } finally {
        findBtn.disabled = false;
      }
    };
    const confirmBtn = el.querySelector('[data-fr-confirm]');
    if (confirmBtn && friendSearchPreview) {
      confirmBtn.onclick = async () => {
        const code = friendSearchPreview.searchedCode || el.querySelector('[data-fr-search]').value;
        const noteEl = el.querySelector('[data-fr-note]');
        const note = noteEl ? noteEl.value : '';
        confirmBtn.disabled = true;
        try {
          const r = Store.sendFriendRequestAsync
            ? await Store.sendFriendRequestAsync(code, note)
            : Store.addFriendByUniqueId(code);
          if (!r || !r.ok) {
            ctx.toast((r && r.reason) || (isEn ? 'Request failed' : '发送申请失败'));
            return;
          }
          friendSearchPreview = null;
          if (r.autoAccepted && r.friend) {
            ctx.toast(isEn ? `✓ Mutual friends with ${r.friend.nickname}!` : `✓ 已与「${r.friend.nickname}」验证通过，互为好友！`);
          } else {
            ctx.toast(isEn ? '📨 Friend request sent! Waiting for approval.' : '📨 好友验证申请已发送，等待对方同意！');
          }
          ctx.rerender();
        } finally {
          confirmBtn.disabled = false;
        }
      };
    }
    const confirmAcceptBtn = el.querySelector('[data-fr-confirm-accept]');
    if (confirmAcceptBtn) {
      confirmAcceptBtn.onclick = async () => {
        const rid = confirmAcceptBtn.dataset.frConfirmAccept;
        if (!rid || !Store.respondFriendRequestAsync) return;
        const r = await Store.respondFriendRequestAsync(rid, 'accept');
        friendSearchPreview = null;
        ctx.toast(r && r.ok ? (isEn ? '✓ Friend request accepted!' : '✓ 已通过好友验证！') : ((r && r.reason) || 'Failed'));
        ctx.rerender();
      };
    }
    const clearBtn = el.querySelector('[data-fr-clear]');
    if (clearBtn) {
      clearBtn.onclick = () => { friendSearchPreview = null; ctx.rerender(); };
    }
    el.querySelectorAll('[data-fr-accept]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        const r = Store.respondFriendRequestAsync ? await Store.respondFriendRequestAsync(b.dataset.frAccept, 'accept') : null;
        ctx.toast(r && r.ok ? (isEn ? `✓ You and ${r.friend ? r.friend.nickname : 'friend'} are now mutual friends!` : `✓ 已同意！你们现在互为好友啦！`) : ((r && r.reason) || 'Failed'));
        ctx.rerender();
      };
    });
    el.querySelectorAll('[data-fr-reject]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        await Store.respondFriendRequestAsync?.(b.dataset.frReject, 'reject');
        ctx.toast(isEn ? 'Request declined.' : '已拒绝该好友申请');
        ctx.rerender();
      };
    });
    el.querySelectorAll('[data-fr-cancel]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        await Store.cancelFriendRequestAsync?.(b.dataset.frCancel);
        ctx.toast(isEn ? 'Request withdrawn.' : '已撤回好友申请');
        ctx.rerender();
      };
    });
    el.querySelectorAll('[data-fr-sim-accept-out]').forEach((b) => {
      b.onclick = () => {
        Store.simulateAcceptOutgoingRequest?.(b.dataset.frSimAcceptOut);
        ctx.toast(isEn ? '✓ Simulated friend accepted your request!' : '✓ 模拟好友已同意你的验证申请！');
        ctx.rerender();
      };
    });
    const simInBtn = el.querySelector('[data-fr-sim-incoming]');
    if (simInBtn) {
      simInBtn.onclick = () => {
        const res = Store.simulateIncomingFriendRequest?.();
        if (res && res.ok) {
          ctx.toast(isEn ? `📬 Received a request from ${res.request.nickname}!` : `📬 收到来自「${res.request.nickname}」的好友申请！`);
        } else {
          ctx.toast(isEn ? 'All test friends have already sent requests or been added!' : '所有测试好友都已经发送申请或已成为好友啦！');
        }
        ctx.rerender();
      };
    }
    el.querySelectorAll('[data-fr-chat]').forEach((b) => {
      b.onclick = () => {
        const targetHandle = b.dataset.frChat;
        if (isLiteOpen()) closeLite();
        const ChatUI = global.GHIBLI_RPG && global.GHIBLI_RPG.ChatUI;
        if (ChatUI && typeof ChatUI.openDM === 'function') {
          ChatUI.openDM(targetHandle);
        } else {
          ctx.toast(isEn ? 'Chat is loading...' : '聊天模块正在加载中...');
        }
      };
    });
    el.querySelectorAll('[data-fr-garden]').forEach((b) => {
      b.onclick = () => {
        if (b.dataset.frGarden === '__self__' && meLocked30) {
          ctx.toast(isEn
            ? `🔒 Reach Lv.30 to unlock My Garden & My Cottage (current Lv.${meLevel})!`
            : `🔒 需要达到 Lv.30 才可进入「我的花园」与「我的小屋」（当前 Lv.${meLevel}）！`);
          return;
        }
        visitingFriendGardenHandle = b.dataset.frGarden;
        visitingGardenZone = visitingFriendGardenHandle === '__self__'
          ? (ownSummary.firstReadyZone || 'crystal')
          : 'crystal';
        if (visitingFriendGardenHandle !== '__self__' && isOnlineFriends && Store.fetchFriendBackyardAsync) {
          const targetH = visitingFriendGardenHandle;
          Store.fetchFriendBackyardAsync(targetH, true).then(() => {
            if (el && el.isConnected && visitingFriendGardenHandle === targetH) ctx.rerender();
          }).catch(() => {});
        }
        ctx.rerender();
      };
    });
    const selfLockedCotBtn = el.querySelector('[data-fr-self-cottage-locked]');
    if (selfLockedCotBtn) {
      selfLockedCotBtn.onclick = () => {
        ctx.toast(isEn
          ? `🔒 Reach Lv.30 to unlock My Cottage & My Garden (current Lv.${meLevel})!`
          : `🔒 需要达到 Lv.30 才可开启「我的小屋」与「我的花园」（当前 Lv.${meLevel}）！`);
      };
    }
    el.querySelectorAll('[data-fr-remove]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        if (Store.removeFriendAsync) await Store.removeFriendAsync(b.dataset.frRemove);
        else Store.removeFriend(b.dataset.frRemove);
        ctx.toast(isEn ? 'Removed from both friends lists.' : '已双向解除好友关系');
        ctx.rerender();
      };
    });
  }

  const VIEWS = {
    stats: renderStats,
    items: renderItems,
    herbs: renderHerbs,
    clues: renderClues,
    quests: renderQuests,
    habits: renderHabits,
    friends: renderFriends,
    profile: renderProfile
  };

  function renderView(name, el, ctx) {
    if (!el || !VIEWS[name]) return;
    if (name !== 'habits') el.classList.remove('bp-habits');
    if (name !== 'profile') delete el.dataset.bpLang;
    VIEWS[name](el, ctx);
  }

  /** Scroll to and flash a compartment ('herb' | 'essence' | 'crystal' | 'relic'). */
  function flashZone(rootEl, compId) {
    if (!rootEl) return;
    setTimeout(() => {
      const target = rootEl.querySelector(`[data-bp-zone="${compId}"]`) || rootEl;
      if (target.classList.contains('is-collapsed')) {
        target.classList.remove('is-collapsed');
        target.querySelector('[data-bp-zone-toggle]')?.setAttribute('aria-expanded', 'true');
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.add('is-flash');
      setTimeout(() => target.classList.remove('is-flash'), 1500);
    }, 40);
  }

  /* ============================== LITE BAG ============================== */
  const lite = {
    el: null,
    tab: 'items',
    host: createHostState(),
    opts: {},
    source: null,
    subscribed: false,
    toastTimer: null
  };
  const NATIVE_BAG_SELECTOR = '#btn-backpack, #wrpg-lnk-bag, [data-bag-lite]';
  const OTHER_MODAL_SELECTOR = '.rpg-modal-backdrop.active, .wrpg-modal-bg.active, .amys-story-backdrop, #crystal-chakra-overlay.active, #npc-modal.active, #ghibli-merchant-modal.is-open';

  function currentWorld() {
    const { NAV } = refs();
    const file = (NAV && NAV.getCurrentWorldFile && NAV.getCurrentWorldFile()) || '';
    const meta = (NAV && NAV.WORLD_PAGES && NAV.WORLD_PAGES[file]) || null;
    return { file, meta, sceneId: (meta && meta.sceneId) || 'ghibli-valley' };
  }

  function liteToast(msg) {
    const el = lite.el && lite.el.querySelector('[data-bl="toast"]');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(lite.toastTimer);
    lite.toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
  }

  function ensureLiteModal() {
    if (lite.el) return lite.el;
    const m = doc.createElement('div');
    m.id = 'bag-lite-modal';
    m.className = 'ui-modal ui-scope';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = `
      <div class="ui-modal-card ui-sheet bl-card" tabindex="-1">
        <header class="ui-sheet-head">
          <div class="ui-sheet-who">
            <div class="ui-icon ui-sheet-avatar" aria-hidden="true">🎒</div>
            <div>
              <div class="ui-sheet-title" data-bl="title"></div>
              <div class="ui-sheet-sub" data-bl="sub"></div>
            </div>
          </div>
          <div class="ui-sheet-tools">
            <a class="ui-btn is-sm" data-bl="full" href="backpack.html"></a>
            <span data-bl="theme"></span>
            <button type="button" class="ui-btn is-icon" data-bl="lang"></button>
            <button type="button" class="ui-btn is-icon" data-bl="close">✕</button>
          </div>
        </header>
        <div class="ui-sheet-nav"><div class="ui-tabs is-big" data-bl="tabs" role="tablist"></div></div>
        <div class="ui-sheet-body" data-bl="body">
          <div class="ui-card bp-hero bl-hero" data-bl="hero"></div>
          <div class="bl-view" data-bl="view"></div>
        </div>
        <div class="ui-sheet-toast" data-bl="toast" role="status" aria-live="polite"></div>
      </div>
    `;
    doc.body.appendChild(m);
    lite.el = m;

    m.addEventListener('click', (e) => { if (e.target === m) closeLite(); });
    m.querySelector('[data-bl="close"]').addEventListener('click', closeLite);
    m.querySelector('[data-bl="lang"]').addEventListener('click', () => { const { I18N } = refs(); if (I18N) I18N.toggleLang(); renderLite(); });
    m.querySelector('[data-bl="full"]').addEventListener('click', onFullPage);
    // Keep typing / WASD inside the bag from steering the 3D scene.
    m.addEventListener('keydown', (e) => {
      const t = e.target;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (e.key === 'Escape' || (!typing && (e.key || '').toLowerCase() === 'b' && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        closeLite();
      }
      e.stopPropagation();
    });
    return m;
  }

  /** "Full page" keeps each world's own leave logic (it saves where you stood). */
  function onFullPage(e) {
    if (typeof lite.opts.beforeLeave === 'function') {
      try { lite.opts.beforeLeave(); } catch (_) {}
      return;
    }
    const src = (lite.source && doc.contains(lite.source)) ? lite.source : doc.querySelector('#btn-backpack, #wrpg-lnk-bag');
    if (src && src.tagName === 'A' && src.getAttribute('href')) {
      e.preventDefault();
      src.dataset.bagLiteBypass = '1';
      src.click();
      setTimeout(() => { delete src.dataset.bagLiteBypass; }, 0);
    }
  }

  function navigateLiteCompartment(compId) {
    lite.tab = compId === 'herb' ? 'herbs' : 'items';
    if (compId && lite.host && lite.host.collapsedZones) lite.host.collapsedZones.delete(compId);
    renderLite();
    flashZone(lite.el.querySelector('[data-bl="view"]'), compId);
  }

  function renderLite() {
    if (!lite.el || !isLiteOpen()) return;
    const { NAV, UITheme, I18N } = refs();
    const lang = curLang();
    const t = T(lang);
    const w = currentWorld();
    const ctx = makeCtx({
      lang,
      sceneId: w.sceneId,
      host: lite.host,
      toast: liteToast,
      rerender: renderLite,
      navigateCompartment: navigateLiteCompartment,
      onMoodSelect: lite.opts.onMoodSelect
    });
    const m = lite.el;
    m.querySelector('[data-bl="title"]').textContent = t.title;
    m.querySelector('[data-bl="sub"]').textContent = w.meta ? `📍 ${lang === 'en' ? w.meta.en : w.meta.zh}` : '';
    const full = m.querySelector('[data-bl="full"]');
    full.textContent = t.full;
    full.title = t.fullTip;
    let fullHref = NAV && w.file ? NAV.withReturn('backpack.html', w.file, lang) : (I18N ? I18N.withLang('backpack.html', lang) : 'backpack.html');
    if (lite.tab && lite.tab !== 'items') {
      fullHref += (fullHref.includes('?') ? '&' : '?') + 'tab=' + encodeURIComponent(lite.tab);
    }
    full.href = fullHref;
    const langBtn = m.querySelector('[data-bl="lang"]');
    langBtn.textContent = lang === 'en' ? '中' : 'EN';
    langBtn.title = lang === 'en' ? '中文' : 'English';
    const closeBtn = m.querySelector('[data-bl="close"]');
    closeBtn.title = t.close;
    closeBtn.setAttribute('aria-label', t.close);
    m.setAttribute('aria-label', t.title);
    if (UITheme) UITheme.mountPicker(m.querySelector('[data-bl="theme"]'));

    const tabsEl = m.querySelector('[data-bl="tabs"]');
    tabsEl.innerHTML = tabsHtml(ctx, lite.tab);
    tabsEl.querySelectorAll('[data-bp-tab]').forEach((b) => {
      b.onclick = () => { lite.tab = b.dataset.bpTab; renderLite(); };
    });
    bindMiniProgramButton(tabsEl, ctx, { returnFile: w.file, beforeLeave: lite.opts.beforeLeave });
    renderView('stats', m.querySelector('[data-bl="hero"]'), ctx);
    renderView(lite.tab, m.querySelector('[data-bl="view"]'), ctx);
  }

  function isLiteOpen() {
    return Boolean(lite.el && lite.el.classList.contains('is-open'));
  }

  function openLite(opts = {}) {
    if (!doc) return;
    const { Store, I18N } = refs();
    if (!Store) return;
    ensureLiteModal();
    if (opts.tab && TAB_IDS.includes(opts.tab)) lite.tab = opts.tab;
    if (opts.source) lite.source = opts.source;
    Store.reloadFromLocal?.();
    Store.claimOnboarding?.('first_click_bag', { xp: 50, gold: 50 });
    if (!lite.subscribed) {
      lite.subscribed = true;
      Store.subscribe(() => { if (isLiteOpen() && lite.tab !== 'profile') renderLite(); else if (isLiteOpen()) renderView('stats', lite.el.querySelector('[data-bl="hero"]'), makeCtx({ host: lite.host })); });
      I18N?.subscribe?.(() => renderLite());
    }
    lite.el.classList.add('is-open');
    try {
      if (typeof global.CustomEvent === 'function' && typeof global.dispatchEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('emi:bag-opened', { detail: { tab: lite.tab } }));
      }
    } catch (_) {}
    renderLite();
    ensureDeps().then(() => renderLite());
    if (Store.isCloudFriendsActive && Store.isCloudFriendsActive()) {
      Store.refreshFriendsAsync?.(false).catch(() => {});
    }
    lite.el.querySelector('.bl-card').focus({ preventScroll: true });
    if (opts.focusZone) flashZone(lite.el.querySelector('[data-bl="view"]'), opts.focusZone);
  }

  function closeLite() {
    if (lite.el) lite.el.classList.remove('is-open');
  }

  function toggleLite(opts) {
    if (isLiteOpen()) closeLite(); else openLite(opts);
  }

  function configure(o = {}) {
    Object.assign(lite.opts, o);
  }

  /* ------------------- world wiring (runs automatically) ----------------- */
  let mounted = false;
  let hudBtn = null;
  let mapBtn = null;
  let storyBtn = null;

  function injectHudStyles() {
    if (doc.getElementById('bag-lite-hud-css')) return;
    const st = doc.createElement('style');
    st.id = 'bag-lite-hud-css';
    st.textContent = `
      #ghibli-bag-btn, #ghibli-map-btn, #ghibli-story-btn {
        position: fixed; right: 16px; bottom: 66px; z-index: 82;
        appearance: none; border-radius: 999px;
        padding: 9px 15px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px; font-weight: 800; cursor: pointer;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34); backdrop-filter: blur(8px);
        transition: transform 0.16s ease, opacity 0.2s ease;
        text-decoration: none; display: inline-flex; align-items: center;
      }
      #ghibli-bag-btn {
        border: 1.5px solid rgba(255, 236, 170, 0.85);
        background: linear-gradient(135deg, rgba(244, 198, 102, 0.94), rgba(222, 152, 64, 0.96));
        color: #2c2010;
      }
      #ghibli-map-btn {
        border: 1.5px solid rgba(170, 236, 224, 0.85);
        background: linear-gradient(135deg, rgba(46, 128, 122, 0.94), rgba(32, 92, 118, 0.96));
        color: #fffdf8;
      }
      #ghibli-story-btn {
        border: 1.5px solid rgba(255, 224, 152, 0.68);
        background: linear-gradient(135deg, rgba(24, 34, 54, 0.92), rgba(44, 58, 84, 0.94));
        color: #fff8e6;
      }
      #ghibli-bag-btn:hover, #ghibli-map-btn:hover, #ghibli-story-btn:hover { transform: translateY(-2px); }
      body.hud-hidden #ghibli-bag-btn,
      body.hud-hidden #ghibli-map-btn,
      body.hud-hidden #ghibli-story-btn { opacity: 0; pointer-events: none; }
    `;
    doc.head.appendChild(st);
  }

  function hasNativeBag() {
    return Boolean(doc.querySelector('#btn-backpack, #wrpg-lnk-bag'));
  }

  function getSceneStoryId() {
    const id = String(currentWorld().file || '').replace(/\.html$/i, '');
    const SO = global.GHIBLI_RPG && global.GHIBLI_RPG.StoryOpenings;
    return (SO && SO.SCENES && SO.SCENES[id]) ? id : null;
  }

  function placeHudBtn() {
    if (!hudBtn && !mapBtn && !storyBtn) return;
    const m = doc.getElementById('ghibli-merchant-btn');
    const mr = m && m.getBoundingClientRect ? m.getBoundingClientRect() : null;
    const hasMarket = Boolean(mr && mr.width > 0);
    let anchorLeft = hasMarket ? mr.left : (global.innerWidth - 10);
    const bottomPx = hasMarket ? Math.round(global.innerHeight - mr.bottom) : 66;
    for (const el of [storyBtn, mapBtn, hudBtn]) {
      if (!el) continue;
      el.style.right = `${Math.round(global.innerWidth - anchorLeft + 8)}px`;
      el.style.bottom = `${bottomPx}px`;
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      const w = (rect && rect.width > 0) ? rect.width : 88;
      anchorLeft -= (w + 8);
    }
  }

  function refreshHudBtn() {
    const lang = curLang();
    const { I18N } = refs();
    if (hudBtn) {
      hudBtn.textContent = T(lang).bagBtn();
      hudBtn.title = 'B';
    }
    if (mapBtn) {
      mapBtn.textContent = T(lang).atlas;
      mapBtn.href = I18N ? I18N.withLang('index.html', lang) : 'index.html';
    }
    if (storyBtn) {
      storyBtn.textContent = T(lang).story;
    }
    requestAnimationFrame(placeHudBtn);
  }

  /** Add 🎒 Bag · 🌍 Map · 📖 Story floating pills for worlds without a native bar. */
  function syncHudBtn() {
    if (hasNativeBag()) {
      if (hudBtn) { hudBtn.remove(); hudBtn = null; }
      if (mapBtn) { mapBtn.remove(); mapBtn = null; }
      if (storyBtn) { storyBtn.remove(); storyBtn = null; }
      return;
    }
    if (hudBtn) { placeHudBtn(); return; }
    injectHudStyles();
    hudBtn = doc.createElement('button');
    hudBtn.type = 'button';
    hudBtn.id = 'ghibli-bag-btn';
    hudBtn.setAttribute('data-bag-lite', '');
    doc.body.appendChild(hudBtn);

    mapBtn = doc.createElement('a');
    mapBtn.id = 'ghibli-map-btn';
    mapBtn.href = 'index.html';
    doc.body.appendChild(mapBtn);

    const storyId = getSceneStoryId();
    if (storyId) {
      storyBtn = doc.createElement('button');
      storyBtn.type = 'button';
      storyBtn.id = 'ghibli-story-btn';
      storyBtn.addEventListener('click', () => {
        global.GHIBLI_RPG?.StoryOpenings?.showSceneOpening?.(storyId, { force: true, getLang: curLang });
      });
      doc.body.appendChild(storyBtn);
    }

    refreshHudBtn();
    const { I18N } = refs();
    I18N?.subscribe?.(refreshHudBtn);
  }

  function mountWorld() {
    if (mounted || !doc) return;
    const w = currentWorld();
    if (!w.file || w.file === 'index.html') return;
    mounted = true;

    // 1) Bag buttons/links open the lite bag instead of leaving the scene.
    doc.addEventListener('click', (e) => {
      const el = e.target && e.target.closest && e.target.closest(NATIVE_BAG_SELECTOR);
      if (!el || el.dataset.bagLiteBypass) return;
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // allow "open in new tab"
      e.preventDefault();
      e.stopPropagation();
      const requestedTab = el.dataset && el.dataset.voBagTab ? el.dataset.voBagTab : undefined;
      if (requestedTab) delete el.dataset.voBagTab;
      openLite({ source: el, ...(requestedTab ? { tab: requestedTab } : {}) });
    }, true);

    // 2) B toggles the bag anywhere in the world.
    doc.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if ((e.key || '').toLowerCase() !== 'b') return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (isLiteOpen()) { closeLite(); return; }
      if (doc.querySelector(OTHER_MODAL_SELECTOR)) return;
      openLite();
    });

    // 3) Worlds without a Bag button get one next to the Market button.
    const start = () => {
      let tries = 0;
      syncHudBtn();
      const timer = setInterval(() => {
        tries += 1;
        syncHudBtn();
        if (tries >= 20) clearInterval(timer);
      }, 1500);
      global.addEventListener('resize', placeHudBtn);
    };
    if (doc.readyState === 'complete') setTimeout(start, 800);
    else global.addEventListener('load', () => setTimeout(start, 800));

    // Warm up optional scripts and theme files in the background.
    setTimeout(() => { ensureDeps(); }, 2500);
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BackpackUI = {
    STR,
    TAB_IDS,
    VIEWS,
    buildWorldRegistry,
    createHostState,
    makeCtx,
    tabsHtml,
    bindMiniProgramButton,
    renderView,
    flashZone,
    ensureDeps,
    openLite,
    closeLite,
    toggleLite,
    isLiteOpen,
    configure,
    mountWorld
  };

  mountWorld();
})(window);
