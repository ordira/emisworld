(function (global) {
  'use strict';

  const LANG_STORAGE_KEY = 'ghibli_valley_lang';
  const langListeners = new Set();
  let currentLang = 'en';

  function normalizeLang(v) {
    return String(v || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  function initLang() {
    let resolved = null;
    try {
      const qs = new URLSearchParams(global.location ? global.location.search : '');
      const param = qs.get('lang');
      if (param === 'en' || param === 'zh') {
        resolved = param;
        localStorage.setItem(LANG_STORAGE_KEY, resolved);
      }
    } catch (_) {}

    if (!resolved) {
      try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === 'en' || saved === 'zh') resolved = saved;
      } catch (_) {}
    }

    currentLang = resolved || 'en';
    return currentLang;
  }

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    const next = normalizeLang(lang);
    currentLang = next;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch (_) {}
    try {
      if (global.history && typeof global.history.replaceState === 'function' && global.location) {
        const u = new URL(global.location.href);
        u.searchParams.set('lang', next);
        global.history.replaceState(null, '', u.toString());
      }
    } catch (_) {}
    langListeners.forEach((fn) => {
      try { fn(next); } catch (_) {}
    });
    return next;
  }

  function toggleLang() {
    return setLang(currentLang === 'en' ? 'zh' : 'en');
  }

  function withLang(url, langOverride) {
    const l = normalizeLang(langOverride || currentLang);
    const str = String(url || '');
    const hashIdx = str.indexOf('#');
    const hash = hashIdx >= 0 ? str.slice(hashIdx) : '';
    const base = hashIdx >= 0 ? str.slice(0, hashIdx) : str;
    const sepIdx = base.indexOf('?');
    const path = sepIdx >= 0 ? base.slice(0, sepIdx) : base;
    const qs = new URLSearchParams(sepIdx >= 0 ? base.slice(sepIdx + 1) : '');
    qs.set('lang', l);
    return path + '?' + qs.toString() + hash;
  }

  function pick(obj, field, langOverride) {
    if (!obj) return '';
    const l = normalizeLang(langOverride || currentLang);
    if (l === 'en') {
      return obj[field + 'En'] !== undefined ? obj[field + 'En'] : (obj[field] || '');
    }
    return obj[field] !== undefined ? obj[field] : (obj[field + 'En'] || '');
  }

  function subscribe(fn) {
    if (typeof fn === 'function') langListeners.add(fn);
    return () => langListeners.delete(fn);
  }

  initLang();

  const LAST_WORLD_KEY = 'amys_world_last_world_v1';
  const WORLD_PAGES = {
    'ghibli-valley.html': { zh: '风之河谷', en: 'Valley of the Wind', sceneId: 'ghibli-valley' },
    'taohuagu.html': { zh: '十里桃花谷', en: 'Peach Blossom Valley', sceneId: 'taohuagu' },
    'dragon-masters-world.html': { zh: '驯龙大师世界', en: 'Dragon Masters World', sceneId: 'dragon-masters-world' },
    'van-gogh-world.html': { zh: '梵高星空', en: 'Van Gogh Starry Night', sceneId: 'van-gogh-world' },
    'qingming-shanghe-tu.html': { zh: '清明上河图', en: 'Qingming Scroll', sceneId: 'qingming-shanghe-tu' },
    'candy-clay-world.html': { zh: '糖果粘土世界', en: 'Candy Clay World', sceneId: 'candy-clay-world' },
    'chocolate-world.html': { zh: '巧克力王国', en: 'Chocolate Kingdom', sceneId: 'chocolate-world' },
    'oriental-cyberpunk-world.html': { zh: '东方赛博城', en: 'Oriental Cyberpunk', sceneId: 'oriental-cyberpunk-world' },
    'oriental-cyberpunk-underground-library.html': { zh: 'U of T 地下图书馆', en: 'U of T Underground Library', sceneId: 'oriental-cyberpunk-world' },
    'oriental-cyberpunk-underground-bunker.html': { zh: 'AI 巨头末日地堡', en: 'AI Oligarch Doomsday Bunker', sceneId: 'oriental-cyberpunk-world' },
    'hongyadong.html': { zh: '洪崖洞古坊', en: 'Hongyadong', sceneId: 'hongyadong' },
    'egypt-giza-world.html': { zh: '埃及吉萨', en: 'Egypt Giza', sceneId: 'egypt-giza-world' },
    'mars-world.html': { zh: '火星红岩', en: 'Mars Frontier', sceneId: 'mars-world' },
    'fairy-cloud-castle.html': { zh: '仙云古堡', en: 'Fairy Cloud Castle', sceneId: 'fairy-cloud-castle' },
    'forest-magic-cottage.html': { zh: '森林魔法小屋', en: 'Forest Magic Cottage', sceneId: 'forest-magic-cottage' },
    'rainbow-crystal-world.html': { zh: '七彩水晶界', en: 'Rainbow Crystal World', sceneId: 'rainbow-crystal-world' },
    'celestial-palace.html': { zh: '九霄天庭', en: 'Celestial Palace', sceneId: 'celestial-palace' },
    'atlantis-world.html': { zh: '亚特兰蒂斯海沟', en: 'Atlantis Trench', sceneId: 'atlantis-world' },
    'lava-crystal-world.html': { zh: '熔岩晶洞', en: 'Lava Crystal Cavern', sceneId: 'lava-crystal-world' },
    'alpha-world.html': { zh: '阿尔法星球', en: 'Planet Alpha', sceneId: 'alpha-world' },
    'index.html': { zh: '首页世界地图', en: 'World Atlas', sceneId: 'ghibli-valley' }
  };

  const BATTLE_PAGES = {
    'ghibli-valley': 'battles/battle-ghibli.html',
    'ghibli-valley.html': 'battles/battle-ghibli.html',
    'taohuagu': 'battles/battle-taohuagu.html',
    'taohuagu.html': 'battles/battle-taohuagu.html',
    'dragon-masters-world': 'battles/battle-dragon-masters.html',
    'dragon-masters-world.html': 'battles/battle-dragon-masters.html',
    'van-gogh-world': 'battles/battle-van-gogh.html',
    'van-gogh-world.html': 'battles/battle-van-gogh.html',
    'qingming-shanghe-tu': 'battles/battle-qingming.html',
    'qingming-shanghe-tu.html': 'battles/battle-qingming.html',
    'candy-clay-world': 'battles/battle-candy-clay.html',
    'candy-clay-world.html': 'battles/battle-candy-clay.html',
    'chocolate-world': 'battles/battle-chocolate.html',
    'chocolate-world.html': 'battles/battle-chocolate.html',
    'oriental-cyberpunk-world': 'battles/battle-cyberpunk.html',
    'oriental-cyberpunk-world.html': 'battles/battle-cyberpunk.html',
    'oriental-cyberpunk-underground-library': 'battles/battle-cyberpunk.html',
    'oriental-cyberpunk-underground-library.html': 'battles/battle-cyberpunk.html',
    'oriental-cyberpunk-underground-bunker': 'battles/battle-cyberpunk-bunker.html',
    'oriental-cyberpunk-underground-bunker.html': 'battles/battle-cyberpunk-bunker.html',
    'hongyadong': 'battles/battle-hongyadong.html',
    'hongyadong.html': 'battles/battle-hongyadong.html',
    'egypt-giza-world': 'battles/battle-egypt-giza.html',
    'egypt-giza-world.html': 'battles/battle-egypt-giza.html',
    'mars-world': 'battles/battle-mars.html',
    'mars-world.html': 'battles/battle-mars.html',
    'fairy-cloud-castle': 'battles/battle-fairy-cloud-castle.html',
    'fairy-cloud-castle.html': 'battles/battle-fairy-cloud-castle.html',
    'forest-magic-cottage': 'battles/battle-forest-magic-cottage.html',
    'forest-magic-cottage.html': 'battles/battle-forest-magic-cottage.html',
    'rainbow-crystal-world': 'battles/battle-rainbow-crystal.html',
    'rainbow-crystal-world.html': 'battles/battle-rainbow-crystal.html',
    'celestial-palace': 'battles/battle-celestial-palace.html',
    'celestial-palace.html': 'battles/battle-celestial-palace.html',
    'atlantis-world': 'battles/battle-voyage.html',
    'atlantis-world.html': 'battles/battle-voyage.html',
    'lava-crystal-world': 'battles/battle-voyage.html',
    'lava-crystal-world.html': 'battles/battle-voyage.html',
    'alpha-world': 'battles/battle-voyage.html',
    'alpha-world.html': 'battles/battle-voyage.html',
    'index.html': 'battles/battle-ghibli.html'
  };

  function getBattlePage(worldKey, opts = {}) {
    if (
      opts && (
        opts.isFinale
        || opts.instanceId === 'boss_cyber_finale_trio'
        || opts.instanceId === 'boss_bunker_darry'
        || opts.instanceId === 'boss_bunker_duo'
        || String(opts.beastId || '').startsWith('cyber_finale_')
      )
    ) {
      return 'battles/battle-cyberpunk-bunker.html';
    }
    const normalizeKey = (raw) => {
      if (!raw) return '';
      let s = String(raw).trim().split('#')[0].split('?')[0];
      if (s.includes('/')) s = s.split('/').filter(Boolean).pop() || '';
      return s.toLowerCase();
    };
    const key = normalizeKey(worldKey);
    if (key && Object.prototype.hasOwnProperty.call(BATTLE_PAGES, key)) {
      return BATTLE_PAGES[key];
    }
    const bId = opts && opts.beastId ? String(opts.beastId) : '';
    const beastDef = bId && typeof BEASTS === 'object' ? BEASTS[bId] : null;
    if (beastDef && beastDef.returnPage) {
      const beastKey = normalizeKey(beastDef.returnPage);
      if (beastKey && Object.prototype.hasOwnProperty.call(BATTLE_PAGES, beastKey)) {
        return BATTLE_PAGES[beastKey];
      }
    }
    const curFile = getCurrentWorldFile();
    if (curFile && Object.prototype.hasOwnProperty.call(BATTLE_PAGES, curFile)) {
      return BATTLE_PAGES[curFile];
    }
    return 'battles/battle-ghibli.html';
  }

  function sanitizeWorldFile(raw) {
    if (!raw) return null;
    const str = String(raw).trim();
    if (!str) return null;
    const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(str);
    if (hasScheme && !/^(?:https?|file):/i.test(str)) return null;
    let pathname = '';
    if (/^https?:\/\//i.test(str)) {
      try {
        pathname = new URL(str).pathname || '';
      } catch (_) {
        pathname = str.split('#')[0].split('?')[0];
      }
    } else if (/^file:\/\//i.test(str)) {
      try {
        pathname = new URL(str).pathname || '';
      } catch (_) {
        pathname = str.split('#')[0].split('?')[0];
      }
    } else {
      pathname = str.split('#')[0].split('?')[0];
    }
    const trimmed = pathname.replace(/\/+$/, '');
    let candidate = '';
    if (!trimmed) {
      if (pathname === '/' || /^\/+$/.test(pathname)) {
        candidate = 'index.html';
      } else {
        return null;
      }
    } else {
      candidate = trimmed.split('/').filter(Boolean).pop() || '';
    }
    if (/^[a-z0-9-]+$/i.test(candidate)) {
      candidate += '.html';
    }
    if (!/^[a-z0-9-]+\.html$/i.test(candidate)) return null;
    const lower = candidate.toLowerCase();
    return Object.prototype.hasOwnProperty.call(WORLD_PAGES, lower) ? lower : null;
  }

  function saveLastWorld(file) {
    if (!file || file === 'index.html') return;
    try {
      if (global.sessionStorage) global.sessionStorage.setItem(LAST_WORLD_KEY, file);
    } catch (_) {}
  }

  function readLastWorld() {
    try {
      if (global.sessionStorage) return sanitizeWorldFile(global.sessionStorage.getItem(LAST_WORLD_KEY));
    } catch (_) {}
    return null;
  }

  function getCurrentWorldFile() {
    const pathname = (global.location && global.location.pathname) || '';
    return sanitizeWorldFile(pathname);
  }

  // Record active world automatically when visiting any world HTML page
  const _bootWorld = getCurrentWorldFile();
  if (_bootWorld) saveLastWorld(_bootWorld);

  function resolveReturnWorld(fallback = 'ghibli-valley.html') {
    const qs = new URLSearchParams((global.location && global.location.search) || '');
    const fromQuery = sanitizeWorldFile(qs.get('return')) || sanitizeWorldFile(qs.get('from'));
    if (fromQuery) {
      saveLastWorld(fromQuery);
      return fromQuery;
    }
    const ref = typeof global.document !== 'undefined' ? global.document.referrer : '';
    const fromRef = sanitizeWorldFile(ref);
    if (fromRef) {
      saveLastWorld(fromRef);
      return fromRef;
    }
    return readLastWorld() || sanitizeWorldFile(fallback) || 'ghibli-valley.html';
  }

  function withReturn(targetUrl, returnFile, langOverride) {
    const safeRet = sanitizeWorldFile(returnFile) || getCurrentWorldFile() || resolveReturnWorld();
    const str = String(targetUrl || '');
    const hashIdx = str.indexOf('#');
    const hash = hashIdx >= 0 ? str.slice(hashIdx) : '';
    const base = hashIdx >= 0 ? str.slice(0, hashIdx) : str;
    const sepIdx = base.indexOf('?');
    const path = sepIdx >= 0 ? base.slice(0, sepIdx) : base;
    const qs = new URLSearchParams(sepIdx >= 0 ? base.slice(sepIdx + 1) : '');
    if (safeRet) qs.set('return', safeRet);
    const merged = path + (qs.toString() ? '?' + qs.toString() : '') + hash;
    return withLang(merged, langOverride);
  }

  const WORLD_POS_MAP_KEY = 'amys_world_pos_map_v1';
  const POS_MAX_AGE_MS = 4 * 60 * 60 * 1000;

  function readPosMap() {
    const merged = {};
    const absorb = (storeObj) => {
      try {
        const raw = storeObj ? storeObj.getItem(WORLD_POS_MAP_KEY) : '';
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== 'object') return;
        for (const [k, rec] of Object.entries(parsed)) {
          if (!rec || typeof rec !== 'object') continue;
          const prev = merged[k];
          if (!prev || (Number(rec.savedAt) || 0) >= (Number(prev.savedAt) || 0)) {
            merged[k] = rec;
          }
        }
      } catch (_) {}
    };
    absorb(global.localStorage);
    absorb(global.sessionStorage);
    return merged;
  }

  function writePosMap(map) {
    const serialized = JSON.stringify(map || {});
    try {
      if (global.sessionStorage) global.sessionStorage.setItem(WORLD_POS_MAP_KEY, serialized);
    } catch (_) {}
    try {
      if (global.localStorage) global.localStorage.setItem(WORLD_POS_MAP_KEY, serialized);
    } catch (_) {}
  }

  function saveWorldPosition(worldFile, data = {}) {
    const file = sanitizeWorldFile(worldFile) || getCurrentWorldFile();
    if (!file || file === 'index.html' || !data) return;
    const x = Number(data.x);
    const z = Number(data.z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    const y = Number.isFinite(Number(data.y)) ? Number(data.y) : 0;
    const tx = Number.isFinite(Number(data.tx)) ? Number(data.tx) : x;
    const ty = Number.isFinite(Number(data.ty)) ? Number(data.ty) : (y + 1.4);
    const tz = Number.isFinite(Number(data.tz)) ? Number(data.tz) : z;
    const yaw = Number.isFinite(Number(data.yaw)) ? Number(data.yaw) : 0;
    const graceMs = Number.isFinite(Number(data.graceMs)) ? Number(data.graceMs) : 0;
    const map = readPosMap();
    map[file] = {
      x, y, z, tx, ty, tz, yaw,
      savedAt: Date.now(),
      graceUntil: graceMs > 0 ? (Date.now() + graceMs) : 0
    };
    writePosMap(map);
  }

  function peekWorldPosition(worldFile) {
    const file = sanitizeWorldFile(worldFile) || getCurrentWorldFile();
    if (!file || file === 'index.html') return null;
    const map = readPosMap();
    const rec = map[file];
    if (!rec || typeof rec !== 'object') return null;
    if (!Number.isFinite(rec.x) || !Number.isFinite(rec.z)) return null;
    if (rec.savedAt && (Date.now() - rec.savedAt > POS_MAX_AGE_MS)) return null;
    return rec;
  }

  function consumeWorldPosition(worldFile) {
    const file = sanitizeWorldFile(worldFile) || getCurrentWorldFile();
    const rec = peekWorldPosition(file);
    if (!rec) return null;
    const map = readPosMap();
    delete map[file];
    writePosMap(map);
    return rec;
  }

  function clearWorldPosition(worldFile) {
    const file = sanitizeWorldFile(worldFile) || getCurrentWorldFile();
    if (file) {
      const map = readPosMap();
      if (Object.prototype.hasOwnProperty.call(map, file)) {
        delete map[file];
        writePosMap(map);
      }
    }
    const store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (store && typeof store.consumeReturnState === 'function') {
      store.consumeReturnState();
    }
  }

  function shouldSkipLoadingScreen(worldFile) {
    const qs = new URLSearchParams((global.location && global.location.search) || '');
    const from = qs.get('from') || '';
    if (from === 'flee' || from === 'defeat') return false;
    if (qs.get('resume') !== '1') return false;
    const file = sanitizeWorldFile(worldFile) || getCurrentWorldFile();
    return Boolean(peekWorldPosition(file)) || from === 'equip' || from === 'backpack' || from === 'battle';
  }

  function applyInstantLoaderSuppression() {
    if (typeof global.document === 'undefined' || !shouldSkipLoadingScreen()) return;
    const doc = global.document;
    if (doc.documentElement) doc.documentElement.classList.add('amys-skip-loader');
    const ls = doc.getElementById && doc.getElementById('loading-screen');
    if (ls) {
      ls.classList.add('hidden');
      ls.style.display = 'none';
    }
    if (doc.head && !doc.getElementById('amys-skip-loader-css')) {
      const st = doc.createElement('style');
      st.id = 'amys-skip-loader-css';
      st.textContent = 'html.amys-skip-loader #loading-screen{display:none!important;opacity:0!important;pointer-events:none!important;transition:none!important;}';
      doc.head.appendChild(st);
    }
  }

  applyInstantLoaderSuppression();

  const WORLD_LOADER_EN = {
    'index.html': {
      title: "Emi's Fantasy World · 3D Antique Scroll",
      subtitle: 'Unroll the antique parchment atlas from Valley of the Wind across thirteen magical realms',
      status: 'Unrolling the antique nautical parchment scroll... 0%'
    },
    'ghibli-valley.html': {
      title: 'Valley of the Wind · Ghibli 3D',
      subtitle: 'Procedural watercolor textures, rolling emerald hills, river voyages & bustling market',
      status: 'Unfolding watercolor panorama... (0%)'
    },
    'taohuagu.html': {
      title: 'Ten Miles of Peach Blossoms · 3D Valley',
      subtitle: 'Procedural emerald peaks, waterside pavilions, cascades, spirit birds & blooming peach groves',
      status: 'Awakening the valley mists... (0%)'
    },
    'dragon-masters-world.html': {
      title: 'Dragon Masters · 3D Fantasy World',
      subtitle: "Kingdom of Bracken · King Roland's Castle · Underground Dragon Cavern · Ten Dragon Sanctuaries",
      status: 'Awakening Dragon Stone magic, initializing 3D world...'
    },
    'van-gogh-world.html': {
      title: "Van Gogh's World · Starry Night Town",
      subtitle: 'Procedural impasto starry sky, stepped lanes, Arles promenade, church spire & Rhone starlight',
      status: 'Mixing Prussian blue and cadmium yellow oils...'
    },
    'qingming-shanghe-tu.html': {
      title: 'Along the River During the Qingming Festival · 3D',
      subtitle: 'Song-dynasty ink-wash scroll · Rainbow Bridge market · Bianhe barges · camel caravans · misty peaks',
      status: 'Grinding ink and unrolling the 3D Song scroll...',
      emblemLetters: ['S', 'O', 'N', 'G']
    },
    'candy-clay-world.html': {
      title: 'Macaron Air-Dry Clay Candy World',
      subtitle: 'Procedural Air-Dry Clay textures & miniature pastel macaron candy kingdom',
      status: 'Sculpting pastel macaron clay... 0%'
    },
    'chocolate-world.html': {
      title: 'Chocolate Fantasia · Cocoa Wonderland',
      subtitle: 'Procedural open-air Chocolate Space Hall, Tech Museum, Grand Cocoa Castle & flowing Hot-Cocoa River',
      status: 'Tempering dark cocoa & golden glaze... (0%)'
    },
    'oriental-cyberpunk-world.html': {
      title: 'Oriental Cyberpunk World 3D',
      subtitle: 'Cloudtop Five-Tier Pagoda · Sky-Axis Palace · Multi-Tier Maglev · Sky Garden & Neon Walkways',
      status: 'Initializing Oriental Cyberpunk skyline...',
      emblemText: 'CYBER'
    },
    'oriental-cyberpunk-underground-library.html': {
      title: 'Former U of T Underground Library 3D',
      subtitle: '100% Procedural Geometry & Textures · Prof. Harry Hinton AI Hologram Chamber',
      status: 'Initializing WebGL renderer...',
      emblemText: 'LIB'
    },
    'oriental-cyberpunk-underground-bunker.html': {
      title: 'AI Oligarch Doomsday Bunker 3D',
      subtitle: '100% Procedural Geometry & Textures · -180m Sealed Abyss, Surveillance Wall & Three Oligarchs',
      status: 'Initializing WebGL renderer...',
      emblemText: 'ARK'
    },
    'hongyadong.html': {
      title: 'Mountain City Night · Hongyadong 3D',
      subtitle: 'Procedural 3D stilted architecture, riverfront glow & real-time night lighting',
      status: 'Initializing renderer... (0%)'
    },
    'egypt-giza-world.html': {
      title: 'Egypt Giza Plateau · 3D Pyramids',
      subtitle: 'True-scale Khufu, Khafre & Menkaure Pyramids, Great Sphinx, Causeway & Nile Oasis edge',
      status: 'Initializing Giza Plateau procedural textures... (0%)'
    },
    'mars-world.html': {
      title: 'Mars Cydonia · Red Planet 3D',
      subtitle: 'Procedural iron-oxide dunes, Martian pyramids, Face Mesa, obsidian obelisk, UFO fleet & rovers',
      status: 'Initializing Martian orbital atmosphere... (0%)'
    },
    'rainbow-crystal-world.html': {
      title: 'Rainbow Crystal World · Prism Realm',
      subtitle: 'Translucent crystal castles · prismatic bazaar · crystal folk & creatures · sky dragons',
      status: 'Crystallizing seven-chakra prisms for the 3D world...'
    },
    'celestial-palace.html': {
      title: 'Celestial Palace · Nine-Heavens Cloud Sea',
      subtitle: 'Procedural white-jade halls, prismatic halos, sky waterfalls, cloud seas & celestials',
      status: 'Gathering celestial clouds... (0%)'
    },
    'fairy-cloud-castle.html': {
      title: 'Cloud Wonderland · Pink Fairy Castle',
      subtitle: 'Procedural rose-gold marble castle, grand hall, starlight spiral stairs, sky council & ballroom',
      status: 'Blending white marble, rose-gold reliefs & stardust textures...'
    },
    'forest-magic-cottage.html': {
      title: 'Enchanted Woods · Magic Forest Cottage',
      subtitle: 'Procedural arched timber cottages, blue-flame hearth, vine study, moonlit conservatory & firefly garden',
      status: 'Blending aged oak, mossy forest stone & brass textures...'
    }
  };

  function applyInstantLoaderLocalization() {
    if (typeof global.document === 'undefined' || currentLang !== 'en') return false;
    const doc = global.document;
    const run = () => {
      const file = getCurrentWorldFile();
      const cfg = WORLD_LOADER_EN[file];
      const ls = doc.getElementById && doc.getElementById('loading-screen');
      if (!ls || !cfg) return;
      if (doc.documentElement) doc.documentElement.lang = 'en';
      const titleEl = ls.querySelector('#loader-title, .loader-title');
      if (titleEl && cfg.title) titleEl.textContent = cfg.title;
      const subEl = ls.querySelector('#loader-subtitle, .loader-subtitle');
      if (subEl && cfg.subtitle) subEl.textContent = cfg.subtitle;
      const statEl = ls.querySelector('#loader-status, #loader-step');
      if (statEl && cfg.status) statEl.textContent = cfg.status;
      if (Array.isArray(cfg.emblemLetters)) {
        const spans = ls.querySelectorAll('.loader-seal span');
        spans.forEach((sp, idx) => {
          if (cfg.emblemLetters[idx] !== undefined) sp.textContent = cfg.emblemLetters[idx];
        });
      }
      if (cfg.emblemText) {
        const emSp = ls.querySelector('.cyber-seal-emblem span, .loader-emblem span');
        if (emSp) emSp.textContent = cfg.emblemText;
      }
    };
    const lsNow = doc.getElementById && doc.getElementById('loading-screen');
    if (lsNow) run();
    else if (doc.addEventListener) doc.addEventListener('DOMContentLoaded', run, { once: true });
    return true;
  }

  applyInstantLoaderLocalization();

  function getReturnInfo(langOverride, opts = {}) {
    const l = normalizeLang(langOverride || currentLang);
    const isEn = l === 'en';
    const file = resolveReturnWorld('ghibli-valley.html');
    const meta = WORLD_PAGES[file] || WORLD_PAGES['ghibli-valley.html'];
    const hasSavedPos = Boolean(file !== 'index.html' && peekWorldPosition(file));
    const fromTag = opts && opts.from ? String(opts.from) : '';
    const baseHref = (fromTag && hasSavedPos)
      ? `${file}?from=${encodeURIComponent(fromTag)}&resume=1`
      : file;
    return {
      file,
      zh: meta.zh,
      en: meta.en,
      sceneId: meta.sceneId,
      hasSavedPos,
      backText: isEn ? `← Back to ${meta.en}` : `← 返回${meta.zh}`,
      href: withLang(baseHref, l)
    };
  }

  function mountFocusHeroButton(opts = {}) {
    if (typeof global.document === 'undefined') return null;
    const doc = global.document;

    if (!doc.getElementById('amys-focus-hero-css') && doc.head) {
      const st = doc.createElement('style');
      st.id = 'amys-focus-hero-css';
      st.textContent = `
        #btn-focus-hero {
          position: fixed;
          right: 18px;
          bottom: 92px;
          z-index: 44;
          appearance: none;
          border: 1px solid rgba(255, 224, 152, 0.56);
          background: linear-gradient(135deg, rgba(22, 34, 54, 0.86), rgba(36, 56, 86, 0.90));
          color: #fff8ea;
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.25s ease, filter 0.16s ease;
        }
        #btn-focus-hero:hover {
          transform: translateY(-2px);
          filter: brightness(1.1);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42), 0 0 14px rgba(255, 214, 130, 0.35);
        }
        #btn-focus-hero:active {
          transform: translateY(0);
        }
        body.hud-hidden #btn-focus-hero {
          opacity: 0 !important;
          pointer-events: none !important;
        }
        #amys-focus-hero-toast {
          position: fixed;
          right: 18px;
          bottom: 178px;
          z-index: 45;
          pointer-events: none;
          opacity: 0;
          padding: 6px 12px;
          border-radius: 999px;
          background: rgba(18, 28, 46, 0.9);
          border: 1px solid rgba(255, 224, 152, 0.5);
          color: #fff8ea;
          font-size: 12px;
          font-weight: 700;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.32);
          transition: opacity 0.22s ease;
        }
        #amys-focus-hero-toast.visible {
          opacity: 1;
        }
        @media (max-width: 720px) {
          #btn-focus-hero {
            right: 12px;
            bottom: 86px;
            padding: 7px 11px;
            font-size: 12px;
          }
          #amys-focus-hero-toast {
            right: 12px;
            bottom: 164px;
          }
        }
      `;
      doc.head.appendChild(st);
    }

    let state = global.__AMYS_FOCUS_HERO_STATE__;
    if (!state) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.id = 'btn-focus-hero';
      btn.className = 'hud-layer';

      const toast = doc.createElement('div');
      toast.id = 'amys-focus-hero-toast';

      const appendEls = () => {
        if (doc.body && !doc.getElementById('btn-focus-hero')) doc.body.appendChild(btn);
        if (doc.body && !doc.getElementById('amys-focus-hero-toast')) doc.body.appendChild(toast);
      };
      if (doc.body) appendEls();
      else doc.addEventListener('DOMContentLoaded', appendEls, { once: true });

      state = {
        btn,
        toast,
        toastTimer: null,
        onFocus: () => {},
        getLang: null
      };
      global.__AMYS_FOCUS_HERO_STATE__ = state;

      const resolveLang = (langOverride) => {
        if (langOverride) return normalizeLang(langOverride);
        if (typeof state.getLang === 'function') {
          const v = state.getLang();
          if (v) return normalizeLang(v);
        }
        return getLang();
      };

      state.updateLabel = (langOverride) => {
        const isEn = resolveLang(langOverride) === 'en';
        btn.textContent = isEn ? '🎯 Focus Hero (C)' : '🎯 回到角色 (C)';
        btn.title = isEn ? 'Snap camera back to character (Hotkey: C)' : '镜头立即回到角色身后（快捷键 C）';
      };

      state.triggerFocus = () => {
        if (typeof state.onFocus === 'function') state.onFocus();
        if (typeof btn.blur === 'function') btn.blur();
        const isEn = resolveLang() === 'en';
        toast.textContent = isEn ? '🎯 Focused on character' : '🎯 已回到角色视角';
        toast.classList.add('visible');
        clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(() => toast.classList.remove('visible'), 1300);
      };

      btn.addEventListener('click', state.triggerFocus);

      global.addEventListener('keydown', (e) => {
        if (e.code !== 'KeyC' || e.ctrlKey || e.metaKey || e.altKey) return;
        const t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
        if (doc.querySelector('.rpg-modal-backdrop.active, .wrpg-modal-bg.active, .amys-story-backdrop, #crystal-chakra-overlay.active, #npc-modal.active, #backpack-modal.active, #bag-lite-modal.is-open, #ghibli-merchant-modal.is-open')) return;
        e.preventDefault();
        state.triggerFocus();
      });

      subscribe(state.updateLabel);
    }

    if (typeof opts.onFocus === 'function') state.onFocus = opts.onFocus;
    if (typeof opts.getLang === 'function') state.getLang = opts.getLang;
    state.updateLabel();

    return {
      button: state.btn,
      setLang: state.updateLabel,
      trigger: state.triggerFocus
    };
  }

  const ITEMS = {
    herb_heal: {
      id: 'herb_heal',
      name: '一阶 · 疗伤草',
      nameEn: 'T1 · Healing Herb',
      icon: '🌿',
      category: 'herb',
      worldId: 'ghibli-valley',
      tier: 1,
      bossLevel: 10,
      usable: true,
      buyPrice: 20,
      hpRestore: 40,
      mpRestore: 0,
      rarity: 'common',
      desc: '【一阶草药 · 河谷Lv.10】风之河谷常见药草，可恢复 40 点气血。',
      descEn: '[Tier 1 · Valley Lv.10] Common valley medicinal herb. Restores 40 HP.'
    },
    herb_mint: {
      id: 'herb_mint',
      name: '一阶 · 月光薄荷',
      nameEn: 'T1 · Moonlight Mint',
      icon: '🍃',
      category: 'herb',
      worldId: 'ghibli-valley',
      tier: 1,
      bossLevel: 10,
      usable: true,
      buyPrice: 22,
      hpRestore: 0,
      mpRestore: 35,
      rarity: 'common',
      desc: '【一阶草药 · 河谷Lv.10】带着凉意与清香的银叶草，可恢复 35 点灵力。',
      descEn: '[Tier 1 · Valley Lv.10] Cool silver-leaf mint that restores 35 MP.'
    },
    herb_bell: {
      id: 'herb_bell',
      name: '一阶 · 风铃草',
      nameEn: 'T1 · Windbell Flower',
      icon: '🔔',
      category: 'herb',
      worldId: 'ghibli-valley',
      tier: 1,
      bossLevel: 10,
      usable: true,
      buyPrice: 38,
      hpRestore: 45,
      mpRestore: 25,
      rarity: 'rare',
      desc: '【一阶灵草 · 河谷Lv.10】迎风轻响的稀有灵草，可同时恢复 45 点气血与 25 点灵力。',
      descEn: '[Tier 1 · Valley Lv.10] Rare humming blossom. Restores 45 HP and 25 MP.'
    },
    herb_peach_dew: {
      id: 'herb_peach_dew',
      name: '二阶 · 桃花灵露草',
      nameEn: 'T2 · Peach Dew Herb',
      icon: '🌺',
      category: 'herb',
      worldId: 'taohuagu',
      tier: 2,
      bossLevel: 20,
      usable: true,
      buyPrice: 58,
      hpRestore: 65,
      mpRestore: 40,
      rarity: 'rare',
      desc: '【二阶灵草 · 桃花谷Lv.20】十里桃花山涧凝聚花露的灵草，可恢复 65 点气血与 40 点灵力。',
      descEn: '[Tier 2 · Peach Valley Lv.20] Dewy blossom herb. Restores 65 HP and 40 MP.'
    },
    herb_dragon_grass: {
      id: 'herb_dragon_grass',
      name: '三阶 · 龙息炽草',
      nameEn: 'T3 · Dragonbreath Grass',
      icon: '🌱',
      category: 'herb',
      worldId: 'dragon-masters-world',
      tier: 3,
      bossLevel: 30,
      usable: true,
      buyPrice: 82,
      hpRestore: 95,
      mpRestore: 50,
      rarity: 'rare',
      desc: '【三阶灵草 · 驯龙原野Lv.30】蕴含龙元灵气的赤金牧草，可恢复 95 点气血与 50 点灵力。',
      descEn: '[Tier 3 · Dragon Plains Lv.30] Vitality-rich dragon grass. Restores 95 HP and 50 MP.'
    },
    herb_star_sunflower: {
      id: 'herb_star_sunflower',
      name: '四阶 · 向日葵星露',
      nameEn: 'T4 · Starry Sunflower Dew',
      icon: '🌻',
      category: 'herb',
      worldId: 'van-gogh-world',
      tier: 4,
      bossLevel: 40,
      usable: true,
      buyPrice: 112,
      hpRestore: 125,
      mpRestore: 70,
      rarity: 'rare',
      desc: '【四阶灵草 · 梵高小镇Lv.40】吸纳星夜旋转星辉的向日葵花露，可恢复 125 点气血与 70 点灵力。',
      descEn: '[Tier 4 · Van Gogh Lv.40] Sunflower nectar infused with starry swirl light. Restores 125 HP and 70 MP.'
    },
    herb_bianhe_tea: {
      id: 'herb_bianhe_tea',
      name: '五阶 · 汴河春茗芽',
      nameEn: 'T5 · Bianhe Spring Tea',
      icon: '🍵',
      category: 'herb',
      worldId: 'qingming-shanghe-tu',
      tier: 5,
      bossLevel: 50,
      usable: true,
      buyPrice: 148,
      hpRestore: 160,
      mpRestore: 90,
      cleanses: ['slow'],
      rarity: 'rare',
      desc: '【五阶灵草 · 清明上河图Lv.50】清明汴河岸边百年茶坊精焙春芽，可恢复 160 点气血与 90 点灵力，并解除「减速」状态。',
      descEn: '[Tier 5 · Qingming Lv.50] Fine spring tea buds along Bianhe River. Restores 160 HP & 90 MP, and cleanses Slow.'
    },
    herb_cyber_cell: {
      id: 'herb_cyber_cell',
      name: '六阶 · 纳米修复液',
      nameEn: 'T6 · Nano Repair Cell',
      icon: '🧪',
      category: 'herb',
      worldId: 'oriental-cyberpunk-world',
      tier: 6,
      bossLevel: 60,
      usable: true,
      buyPrice: 190,
      hpRestore: 200,
      mpRestore: 115,
      cleanses: ['root'],
      rarity: 'epic',
      desc: '【六阶灵剂 · 赛博世界Lv.60】东方赛博高能纳米修复药剂，可恢复 200 点气血与 115 点灵力，并解除「定身」状态。',
      descEn: '[Tier 6 · Cyber Lv.60] High-tech cybernetic repair serum. Restores 200 HP & 115 MP, and cleanses Root.'
    },
    herb_giza_lotus: {
      id: 'herb_giza_lotus',
      name: '七阶 · 沙海金莲',
      nameEn: 'T7 · Golden Oasis Lotus',
      icon: '🏜️',
      category: 'herb',
      worldId: 'egypt-giza-world',
      tier: 7,
      bossLevel: 70,
      usable: true,
      buyPrice: 240,
      hpRestore: 250,
      mpRestore: 145,
      cleanses: ['stun'],
      rarity: 'epic',
      desc: '【七阶灵草 · 埃及吉萨Lv.70】绽放于尼罗河与金字塔星阵间的黄金圣莲，可恢复 250 点气血与 145 点灵力，并解除「眩晕」状态。',
      descEn: '[Tier 7 · Giza Lv.70] Sacred golden lotus blooming near the pyramids. Restores 250 HP & 145 MP, and cleanses Stun.'
    },
    herb_magma_flower: {
      id: 'herb_magma_flower',
      name: '八阶 · 火星炎晶花',
      nameEn: 'T8 · Mars Magma Bloom',
      icon: '🥀',
      category: 'herb',
      worldId: 'mars-world',
      tier: 8,
      bossLevel: 80,
      usable: true,
      buyPrice: 300,
      hpRestore: 310,
      mpRestore: 180,
      cleanses: ['slow', 'root'],
      rarity: 'epic',
      desc: '【八阶灵草 · 火星基地Lv.80】火星红岩火山裂隙旁绽放的耐热炎花，可恢复 310 点气血与 180 点灵力，并解除「减速 / 定身」双效果。',
      descEn: '[Tier 8 · Mars Lv.80] Heat-forged Martian ridge blossom. Restores 310 HP & 180 MP, and cleanses Slow & Root.'
    },
    herb_prism_dew: {
      id: 'herb_prism_dew',
      name: '九阶 · 虹光凝神露',
      nameEn: 'T9 · Prismatic Focus Dew',
      icon: '🌈',
      category: 'herb',
      worldId: 'rainbow-crystal-world',
      tier: 9,
      bossLevel: 90,
      usable: true,
      buyPrice: 370,
      hpRestore: 380,
      mpRestore: 225,
      cleanses: ['root', 'silence'],
      rarity: 'legendary',
      desc: '【九阶仙草 · 水晶世界Lv.90】七彩水晶共振凝结的纯净圣露，可恢复 380 点气血与 225 点灵力，并解除「定身 / 沉默」双效果。',
      descEn: '[Tier 9 · Crystal Lv.90] Pure resonant dew condensed by rainbow crystals. Restores 380 HP & 225 MP, and cleanses Root & Silence.'
    },
    herb_cloud_lotus: {
      id: 'herb_cloud_lotus',
      name: '十阶 · 云海仙莲',
      nameEn: 'T10 · Cloud Sea Lotus',
      icon: '🪷',
      category: 'herb',
      worldId: 'celestial-palace',
      tier: 10,
      bossLevel: 100,
      usable: true,
      buyPrice: 460,
      hpRestore: 480,
      mpRestore: 280,
      cleanses: ['stun', 'silence'],
      rarity: 'legendary',
      desc: '【十阶仙草 · 九霄天宫Lv.100】九霄瑶池之畔采撷的至尊仙雾白莲，可恢复 480 点气血与 280 点灵力，并解除「眩晕 / 沉默」双效果。',
      descEn: '[Tier 10 · Celestial Lv.100] Supreme celestial lotus from the Cloud Sea. Restores 480 HP & 280 MP, and cleanses Stun & Silence.'
    },
    herb_immortal_blossom: {
      id: 'herb_immortal_blossom',
      name: '十一阶 · 永生花',
      nameEn: 'T11 · Immortal Blossom',
      icon: '🌺',
      category: 'herb',
      worldId: 'celestial-palace',
      tier: 11,
      bossLevel: 120,
      usable: true,
      buyPrice: 680,
      hpRestore: 720,
      mpRestore: 420,
      cleanses: ['slow', 'root', 'stun', 'silence'],
      cleanseAll: true,
      speedBoostPct: 20,
      speedBoostSec: 30,
      rarity: 'legendary',
      desc: '【十一阶神草 · 穹霄最高炼药心法】天上一日、人间一年之境凝炼的永恒神花，可恢复 720 点气血与 420 点灵力，解除全部法术/控制特效，并令自身战斗速度提升 20%（持续 30 秒）。',
      descEn: '[Tier 11 · Supreme Celestial Alchemy] Eternal blossom forged beyond mortal time: restores 720 HP & 420 MP, cleanses ALL spell/debuff effects, and boosts battle speed by +20% (30s).'
    },
    herb_moonwake: {
      id: 'herb_moonwake', name: '十二阶 · 月汐藻', nameEn: 'T12 · Moonwake Kelp', icon: '🌙',
      category: 'herb', worldId: 'atlantis-world', tier: 12, bossLevel: 130, usable: true,
      buyPrice: 850, hpRestore: 900, mpRestore: 520, cleanses: ['silence', 'confusion'], rarity: 'legendary',
      desc: '珊瑚花园背流面的银边海藻。恢复 900 气血、520 灵力，解除沉默与混乱。',
      descEn: 'Silver-edged kelp from the Coral Garden. Restores 900 HP and 520 MP, clearing Silence and Confusion.'
    },
    herb_emberheart: {
      id: 'herb_emberheart', name: '十三阶 · 烬心灵芝', nameEn: 'T13 · Emberheart Reishi', icon: '🍄',
      category: 'herb', worldId: 'lava-crystal-world', tier: 13, bossLevel: 140, usable: true,
      buyPrice: 1050, hpRestore: 1150, mpRestore: 620, cleanses: ['stun', 'root'], rarity: 'legendary',
      desc: '地心熔炉冷却渠旁的琥珀色菌盖。恢复 1150 气血、620 灵力，解除眩晕与定身。',
      descEn: 'Amber caps from the forge cooling channel. Restores 1,150 HP and 620 MP, clearing Stun and Root.'
    },
    herb_starbreath: {
      id: 'herb_starbreath', name: '十四阶 · 星息花', nameEn: 'T14 · Starbreath Bloom', icon: '🌸',
      category: 'herb', worldId: 'alpha-world', tier: 14, bossLevel: 150, usable: true,
      buyPrice: 1350, hpRestore: 1500, mpRestore: 800, cleanseAll: true,
      cleanses: ['slow', 'root', 'stun', 'silence', 'confusion'], speedBoostPct: 25, speedBoostSec: 30, rarity: 'legendary',
      desc: '浮露苗圃自然飘落的花瓣。恢复 1500 气血、800 灵力，清除全部负面状态，战斗速度提升 25%，持续 30 秒。',
      descEn: 'Fallen petals from the floating nursery. Restores 1,500 HP and 800 MP, clears all debuffs and boosts battle speed by 25% for 30s.'
    },
    atlantis_star_chart: {
      id: 'atlantis_star_chart', name: '双岸星图', nameEn: 'Twin Shores Star Chart', icon: '🗺️',
      category: 'quest', worldId: 'atlantis-world', usable: false, buyable: false, sellable: false, rarity: 'legendary',
      desc: '澜音拼合的星图。三条线都收向地心，用它来校准虫洞的三道金环。',
      descEn: 'Lanyin’s chart. Three lines point to Earth’s heart, where they align the three golden rings.'
    },
    lava_pass_seal: {
      id: 'lava_pass_seal', name: '晶皇通行印', nameEn: 'Crystal Sovereign’s Seal', icon: '🔰',
      category: 'quest', worldId: 'lava-crystal-world', usable: false, buyable: false, sellable: false, rarity: 'legendary',
      desc: '熔核守望者授予的信物。在地心之心出示通行印，第三拍后静候。',
      descEn: 'A token of the Molten Warden. Present it at Earth’s heart and wait after the third beat.'
    },
    crystal_core: {
      id: 'crystal_core', name: '晶核', nameEn: 'Crystal Core', icon: '🔮',
      category: 'loot', worldId: 'atlantis-world', usable: false, buyable: false, buyPrice: 320, rarity: 'legendary',
      desc: '远航三界掉落。每两颗加锻造费可锻造一件尚未拥有的水晶核能神器；也可升级静潮回响或晶核裂光。不能用于炼化。',
      descEn: 'Voyage loot. Forge a missing Crystal Energy relic with two cores and a fee, or upgrade Stilltide Echo or Core Refraction. Not for refinement.'
    },
    crystal_energy: {
      id: 'crystal_energy', name: '核能晶石', nameEn: 'Energy Crystal', icon: '💠',
      category: 'crystal', worldId: 'atlantis-world', crystalTier: 'clan', clanId: 'crystal_energy', setId: 'crystal_energy',
      usable: false, buyable: false, buyPrice: 640, rarity: 'legendary',
      refineProfile: { minPct: 18, maxPct: 30, critChance: 0.35, critPct: 38 },
      desc: '远航首领掉落。每颗可直接炼化一件已拥有的水晶核能神器，不用于锻造或升级战技。',
      descEn: 'Voyage boss drop. Refines one owned Crystal Energy relic. Cannot forge relics or upgrade skills.'
    },
    cyber_core: {
      id: 'cyber_core',
      name: '赛博超频核心',
      nameEn: 'Cyber Overclock Core',
      icon: '⚡',
      category: 'loot',
      worldId: 'oriental-cyberpunk-world',
      usable: false,
      buyPrice: 280,
      rarity: 'epic',
      desc: '击败东方赛博「零号机皇」或每在赛博世界累计击败 8 只巡逻机有 70% 几率掉落（未中下次必掉，集市不售卖）：可用于升级「电子机心」或半价出售(140G)。',
      descEn: 'Dropped by Cyber Overlord or 70% chance every 8 Cyber Sky patrols defeated (pity guaranteed next on miss; not sold in Market): upgrades Cyber Mind or sells (140G).'
    },
    cloud_feather: {
      id: 'cloud_feather',
      name: '灵鹤云羽',
      nameEn: 'Astral Crane Plume',
      icon: '🪶',
      category: 'loot',
      worldId: 'celestial-palace',
      usable: false,
      buyPrice: 64,
      rarity: 'rare',
      desc: '九霄云海天兵与灵鹤掉落的仙羽战利品，可高价出售。',
      descEn: 'Luminous cloud plume dropped by Celestial guards.'
    },
    petal_essence: {
      id: 'petal_essence',
      name: '桃魂花魄',
      nameEn: 'Blossom Spirit Dew',
      icon: '🪷',
      category: 'loot',
      worldId: 'taohuagu',
      usable: false,
      buyPrice: 60,
      rarity: 'rare',
      desc: '桃花谷山地妖狐与溪流水灵掉落的灵韵结晶。',
      descEn: 'Fragrant essence crystallized by Peach Valley spirits.'
    },
    drake_scale: {
      id: 'drake_scale',
      name: '原野龙鳞',
      nameEn: 'Plains Drake Scale',
      icon: '🛡️',
      category: 'loot',
      worldId: 'dragon-masters-world',
      usable: false,
      buyPrice: 78,
      rarity: 'rare',
      desc: '驯龙原野幼龙蜕下的坚硬鳞甲。',
      descEn: 'Sturdy scale shed by Dragon Plains drakes.'
    },
    mars_shard: {
      id: 'mars_shard',
      name: '赤岩炎晶',
      nameEn: 'Martian Pyrite Shard',
      icon: '🪨',
      category: 'loot',
      worldId: 'mars-world',
      usable: false,
      buyPrice: 88,
      rarity: 'epic',
      desc: '火星高山沙蝎与熔岩傀儡体内的炙热矿晶。',
      descEn: 'Glowing magma crystal from Martian mountain beasts.'
    },
    cyber_chip: {
      id: 'cyber_chip',
      name: '浮空飞船芯片',
      nameEn: 'Skycraft AI Chip',
      icon: '💾',
      category: 'loot',
      worldId: 'oriental-cyberpunk-world',
      usable: false,
      buyPrice: 98,
      rarity: 'epic',
      desc: '空中拦截赛博飞行器掉落的高阶智能芯片。',
      descEn: 'High-grade neural module recovered from airborne Cybercraft.'
    },
    wind_emblem: {
      id: 'wind_emblem',
      name: '风行徽章',
      nameEn: 'Windrunner Emblem',
      icon: '🏅',
      category: 'key',
      usable: false,
      sellable: false,
      rarity: 'epic',
      desc: '河谷守望者授予的青铜风纹徽章，象征风之河谷通行荣誉。',
      descEn: 'Bronze wind-engraved medal bestowed by the Valley Watcher.'
    },
    wind_scroll: {
      id: 'wind_scroll',
      name: '风铃秘卷',
      nameEn: 'Windchime Scroll',
      icon: '📜',
      category: 'key',
      usable: false,
      sellable: false,
      rarity: 'rare',
      desc: '顾清风整理的风谷水文古卷，记载着风与雷元素的共鸣要诀。',
      descEn: 'Ancient hydro-scroll boosting Thunder Gale damage by +15%.'
    },
    flame_scroll: {
      id: 'flame_scroll',
      name: '烈焰火球卷轴',
      nameEn: 'Flame Orb Scroll',
      icon: '🔥',
      category: 'relic',
      usable: false,
      sellable: false,
      rarity: 'epic',
      desc: '携带此卷轴时，「烈焰火球」技能伤害永久提升 35%！',
      descEn: 'While held, permanently boosts Fire Orb skill damage by +35%!'
    },
    item_hh_key: {
      id: 'item_hh_key',
      name: '墨匠的古铜钥匙',
      nameEn: 'Master Mo’s Brass Key',
      icon: '🔑',
      category: 'key',
      usable: false,
      sellable: false,
      rarity: 'epic',
      desc: '洪崖洞桥洞榫卯老匠「墨匠」托付的精巧黄铜钥匙，可开启托利托大学街祖传机器人密盒。',
      descEn: 'Intricate brass key entrusted by Tinker Mo under Hongyadong Bridge; unlocks the Heritage Box on University St.'
    },
    item_hh_box: {
      id: 'item_hh_box',
      name: '祖传机器人密盒',
      nameEn: 'Grandfather’s Locked Box',
      icon: '📦',
      category: 'key',
      usable: false,
      sellable: false,
      rarity: 'epic',
      desc: '托利托大学街机器人店主祖父留下的密封机械盒，里面藏着寻找前 U of T 地下图书馆的笔记与地图。',
      descEn: 'Sealed heritage box from a robotics pioneer containing notes and a map to the Former U of T Underground Library.'
    },
    item_spark_emblem: {
      id: 'item_spark_emblem',
      name: '独立思辨星火徽章',
      nameEn: 'Spark of Critical Inquiry',
      icon: '🏅',
      category: 'relic',
      usable: false,
      sellable: false,
      rarity: 'legendary',
      desc: 'Harry Hinton 全息影像授予未来少年的星火信物：善用 AI 作望远镜，永远亲自提问、怀疑与选择。',
      descEn: 'Bestowed by Harry Hinton’s hologram: use AI as a telescope, while always questioning, verifying, and choosing yourself.'
    },
    item_giza_key: {
      id: 'item_giza_key',
      name: '埃及金字塔坐标密钥',
      nameEn: 'Giza Coordinates Key',
      icon: '🧭',
      category: 'key',
      usable: false,
      sellable: false,
      rarity: 'legendary',
      desc: '指向埃及吉萨大金字塔群「0.618 黄金分割点」与外星精神力之门的加密星历密钥。',
      descEn: 'Encrypted star-calendar coordinates pointing to Giza’s 0.618 Golden Ratio plaza and Alien Spirit Gate.'
    },
    beast_crystal: {
      id: 'beast_crystal',
      name: '野兽灵晶',
      nameEn: 'Beast Spirit Crystal',
      icon: '💎',
      category: 'loot',
      worldId: 'ghibli-valley',
      usable: false,
      buyPrice: 47,
      rarity: 'uncommon',
      desc: '林间野兽体内凝结的微光晶石，可用于技能升级或出售给集市贩子。',
      descEn: 'Glowing spirit crystal condensed inside wild beasts, used for skill upgrades or selling.'
    },
    wolf_pelt: {
      id: 'wolf_pelt',
      name: '苍风毛皮',
      nameEn: 'Gale Wolf Pelt',
      icon: '🐺',
      category: 'loot',
      worldId: 'ghibli-valley',
      usable: false,
      buyPrice: 32,
      rarity: 'rare',
      desc: '苍风巨狼的银灰厚毛，可用于强化「旋风乱舞」或半价出售换金币。',
      descEn: 'Thick silver-gray fur from a Gale Wolf, used to upgrade Gale Storm or sell for gold.'
    },
    bear_amber: {
      id: 'bear_amber',
      name: '岩熊琥珀',
      nameEn: 'Rock Bear Amber',
      icon: '🟠',
      category: 'loot',
      worldId: 'ghibli-valley',
      usable: false,
      buyPrice: 91,
      rarity: 'epic',
      desc: '溪谷岩熊守护的千年松脂琥珀，可用于升级火系技能或出售。',
      descEn: 'Millennia-old pine amber guarded by the Valley Rock Bear.'
    },
    stag_antler: {
      id: 'stag_antler',
      name: '迷雾灵角',
      nameEn: 'Mist Stag Antler',
      icon: '🦌',
      category: 'loot',
      worldId: 'ghibli-valley',
      usable: false,
      buyPrice: 73,
      rarity: 'rare',
      desc: '迷雾角鹿褪下的半透明灵角，可用于升级「风雷怒击」缩短冷却。',
      descEn: 'Translucent shed antler of the Mist Stag, used to upgrade Thunder Gale.'
    },
    rift_core: {
      id: 'rift_core',
      name: '时空龙核',
      nameEn: 'Rift Wyrm Core',
      icon: '🔮',
      category: 'loot',
      worldId: 'ghibli-valley',
      usable: false,
      buyPrice: 234,
      rarity: 'epic',
      desc: '苍岚魔龙掉落，或每在风之河谷/驯龙世界累计击败 8 只小怪有 70% 几率掉落（未中下次必掉，集市不售卖）：可用于提炼龙族晶石、锻造龙族神器或半价出售(117G)。',
      descEn: 'Dropped by Bosses or 70% chance every 8 wild monsters defeated in Wind/Dragon Worlds (pity guaranteed next on miss; not sold in Market): transmute to Dragon Crystal, forge a Dragon Relic, or sell (117G).'
    },
    celestial_core: {
      id: 'celestial_core',
      name: '天穹圣核',
      nameEn: 'Astral Sanctuary Core',
      icon: '🌟',
      category: 'loot',
      worldId: 'celestial-palace',
      usable: false,
      buyPrice: 247,
      rarity: 'epic',
      desc: '天界/水晶 Boss 掉落，或每在该域累计击败 8 只小怪有 70% 几率掉落（未中下次必掉，集市不售卖）：可提炼天族晶石、锻造天族神器或半价出售(123G)。',
      descEn: 'Dropped by Bosses or 70% chance every 8 wild monsters in Celestial/Crystal Worlds (pity guaranteed next on miss; not sold in Market): transmute to Celestial Crystal, forge a Celestial Relic, or sell (123G).'
    },
    sylvan_core: {
      id: 'sylvan_core',
      name: '古林灵核',
      nameEn: 'Sylvan Spirit Core',
      icon: '🌸',
      category: 'loot',
      worldId: 'taohuagu',
      usable: false,
      buyPrice: 247,
      rarity: 'epic',
      desc: '古林圣灵守卫掉落，或每在桃花谷累计击败 8 只小怪有 70% 几率掉落（未中下次必掉，集市不售卖）：可提炼精灵族晶石、锻造精灵神器或半价出售(123G)。',
      descEn: 'Dropped by Bosses or 70% chance every 8 wild monsters in Peach Blossom Valley (pity guaranteed next on miss; not sold in Market): transmute to Sylvan Crystal, forge a Sylvan Relic, or sell (123G).'
    },
    pyro_core: {
      id: 'pyro_core',
      name: '地心焰核',
      nameEn: 'Abyssal Magma Core',
      icon: '🔥',
      category: 'loot',
      worldId: 'mars-world',
      usable: false,
      buyPrice: 260,
      rarity: 'epic',
      desc: '地心炽焰魔君掉落，或每在火星/埃及累计击败 8 只小怪有 70% 几率掉落（未中下次必掉，集市不售卖）：可提炼炽焰族晶石、锻造炽焰神器或半价出售(130G)。',
      descEn: 'Dropped by Bosses or 70% chance every 8 wild monsters in Mars/Egypt (pity guaranteed next on miss; not sold in Market): transmute to Pyro Crystal, forge a Pyro Relic, or sell (130G).'
    },
    vangogh_brush_relic: {
      id: 'vangogh_brush_relic',
      name: '印象光影画笔',
      nameEn: 'Impressionist Light Brush',
      icon: '🖌️',
      category: 'loot',
      worldId: 'van-gogh-world',
      usable: false,
      buyPrice: 280,
      rarity: 'epic',
      desc: '击败梵高小镇「星月画灵」或每在梵高小镇累计击败 8 只小怪有 70% 几率掉落（未中下次必掉，集市不售卖）：可用于升级「艺术人心」或半价出售(140G)。',
      descEn: 'Dropped by Starry Brush Spirit or 70% chance every 8 wild monsters defeated in Van Gogh Town (pity guaranteed next on miss; not sold in Market): upgrades Artistic Heart or sells (140G).'
    },
    qingming_jade_relic: {
      id: 'qingming_jade_relic',
      name: '天人合一玉佩',
      nameEn: 'Seasonal Harmony Jade',
      icon: '💠',
      category: 'loot',
      worldId: 'qingming-shanghe-tu',
      usable: false,
      buyPrice: 295,
      rarity: 'epic',
      desc: '清明上河图「汴水青麟」认可你通晓四时节律后赠予的温润青玉佩。',
      descEn: 'Serene jade pendant gifted by the Bianhe Qilin for mastering calm seasonal balance.'
    },
    egypt_cipher_core: {
      id: 'egypt_cipher_core',
      name: '黄金分割星印',
      nameEn: 'Golden Ratio Star Seal',
      icon: '🔺',
      category: 'loot',
      worldId: 'egypt-giza-world',
      usable: false,
      buyPrice: 320,
      rarity: 'epic',
      desc: '吉萨黄金星碑守护者授予的 0.618 星历密钥，开启通往高维火星的精神共鸣。',
      descEn: '0.618 celestial cipher key bestowed by the Giza Star-Stele Guardian.'
    },
    crystal_prism_core: {
      id: 'crystal_prism_core',
      name: '七轮心流圣晶',
      nameEn: 'Seven-Chakra Prism Core',
      icon: '🌈',
      category: 'loot',
      worldId: 'rainbow-crystal-world',
      usable: false,
      buyPrice: 92,
      rarity: 'epic',
      desc: '七彩水晶世界怪物掉落及集市可购的共鸣材料（亦可用于炼制九阶「虹光凝神露」）。',
      descEn: 'Resonant material dropped by Crystal World foes and sold in the Market (used to brew T9 Prismatic Focus Dew).'
    },
    aurora_spark_core: {
      id: 'aurora_spark_core',
      name: '曙光思辨核心',
      nameEn: 'Aurora Critical-Mind Core',
      icon: '☀️',
      category: 'loot',
      worldId: 'oriental-cyberpunk-world',
      usable: false,
      buyPrice: 420,
      rarity: 'legendary',
      desc: '净化终极巨头「达里·奥尔特」后凝结的自由思辨火种，唤醒中央 AI「曙光 Aurora」。',
      descEn: 'Core of independent human thought reclaimed from Darry Aurt to awaken Aurora.'
    },
    dream_shatter_core: {
      id: 'dream_shatter_core',
      name: '破幻心流核心',
      nameEn: 'Dream-Break Focus Core',
      icon: '🎭',
      category: 'loot',
      worldId: 'oriental-cyberpunk-world',
      usable: false,
      buyPrice: 400,
      rarity: 'legendary',
      desc: '打破「莫菲斯·金」多巴胺虚拟囚笼的觉醒勋核。',
      descEn: 'Medal core forged by breaking Morpheus Jin’s dopamine illusion cage.'
    },
    iron_freedom_core: {
      id: 'iron_freedom_core',
      name: '解壳自由核心',
      nameEn: 'Unbound Breath Core',
      icon: '🦅',
      category: 'loot',
      worldId: 'oriental-cyberpunk-world',
      usable: false,
      buyPrice: 400,
      rarity: 'legendary',
      desc: '破除「维克多·克劳」封闭机械铁壳后重见阳光的自由核心。',
      descEn: 'Core of sunlit freedom won by dismantling Victor Krall’s sealed iron bunker.'
    },
    essence_metal: {
      id: 'essence_metal',
      name: '金之精魄',
      nameEn: 'Metal Spirit Essence',
      icon: '🪙',
      category: 'essence',
      element: 'metal',
      usable: false,
      buyPrice: 47,
      rarity: 'uncommon',
      desc: '五行「金」属性精魄，用于技能升级与高级装备五芒星阵炼化。',
      descEn: 'Five-Element Metal essence for skill upgrades and Pentagram refinement.'
    },
    essence_wood: {
      id: 'essence_wood',
      name: '木之精魄',
      nameEn: 'Wood Spirit Essence',
      icon: '🌿',
      category: 'essence',
      element: 'wood',
      usable: false,
      buyPrice: 47,
      rarity: 'uncommon',
      desc: '五行「木」属性精魄，用于技能升级与高级装备五芒星阵炼化。',
      descEn: 'Five-Element Wood essence for skill upgrades and Pentagram refinement.'
    },
    essence_water: {
      id: 'essence_water',
      name: '水之精魄',
      nameEn: 'Water Spirit Essence',
      icon: '💧',
      category: 'essence',
      element: 'water',
      usable: false,
      buyPrice: 47,
      rarity: 'uncommon',
      desc: '五行「水」属性精魄，用于技能升级与高级装备五芒星阵炼化。',
      descEn: 'Five-Element Water essence for skill upgrades and Pentagram refinement.'
    },
    essence_fire: {
      id: 'essence_fire',
      name: '火之精魄',
      nameEn: 'Fire Spirit Essence',
      icon: '🔥',
      category: 'essence',
      element: 'fire',
      usable: false,
      buyPrice: 47,
      rarity: 'uncommon',
      desc: '五行「火」属性精魄，用于技能升级与高级装备五芒星阵炼化。',
      descEn: 'Five-Element Fire essence for skill upgrades and Pentagram refinement.'
    },
    essence_earth: {
      id: 'essence_earth',
      name: '土之精魄',
      nameEn: 'Earth Spirit Essence',
      icon: '🪨',
      category: 'essence',
      element: 'earth',
      usable: false,
      buyPrice: 47,
      rarity: 'uncommon',
      desc: '五行「土」属性精魄，用于技能升级与高级装备五芒星阵炼化。',
      descEn: 'Five-Element Earth essence for skill upgrades and Pentagram refinement.'
    },
    crystal_arcane: {
      id: 'crystal_arcane',
      name: '灵能水晶',
      nameEn: 'Arcane Core Crystal',
      icon: '💎',
      category: 'crystal',
      crystalTier: 'normal',
      usable: false,
      minBuyLevel: 7,
      buyPrice: 90,
      rarity: 'rare',
      refineProfile: { minPct: 8, maxPct: 15, critChance: 0.15, critPct: 20 },
      desc: '普通高级装备五芒星中央核心水晶：炼化提升 +8%~15%（15% 概率暴击 +20%）。',
      descEn: 'Center crystal for high-tier gear: +8%~15% boost (15% chance for +20% crit).'
    },
    crystal_star: {
      id: 'crystal_star',
      name: '璀璨星晶',
      nameEn: 'Starlight Core Crystal',
      icon: '💠',
      category: 'crystal',
      crystalTier: 'normal',
      usable: false,
      minBuyLevel: 15,
      buyPrice: 180,
      rarity: 'epic',
      refineProfile: { minPct: 14, maxPct: 24, critChance: 0.30, critPct: 30 },
      desc: '高阶星光中央水晶：炼化普通高级装备提升 +14%~24%（30% 概率暴击 +30%）。',
      descEn: 'High-grade center crystal: +14%~24% boost (30% chance for +30% crit).'
    },
    crystal_dragon: {
      id: 'crystal_dragon',
      name: '龙族晶石',
      nameEn: 'Dragon Clan Crystal',
      icon: '🐉',
      category: 'crystal',
      worldId: 'ghibli-valley',
      crystalTier: 'clan',
      clanId: 'dragon',
      setId: 'dragon_rift',
      usable: false,
      buyPrice: 468,
      rarity: 'legendary',
      refineProfile: { minPct: 16, maxPct: 28, critChance: 0.35, critPct: 36 },
      desc: '龙族套装专属中央晶石：炼化龙族神器提升 +16%~28%（35% 概率暴击 +36%）。',
      descEn: 'Dragon Clan center crystal for Dragon Relic Sets: +16%~28% boost (35% crit +36%).'
    },
    crystal_celestial: {
      id: 'crystal_celestial',
      name: '天族晶石',
      nameEn: 'Celestial Clan Crystal',
      icon: '🪽',
      category: 'crystal',
      worldId: 'rainbow-crystal-world',
      crystalTier: 'clan',
      clanId: 'celestial',
      setId: 'celestial_ward',
      usable: false,
      buyPrice: 494,
      rarity: 'legendary',
      refineProfile: { minPct: 16, maxPct: 28, critChance: 0.35, critPct: 36 },
      desc: '天族套装专属中央晶石：炼化天族神器提升 +16%~28%（35% 概率暴击 +36%）。',
      descEn: 'Celestial Clan center crystal for Celestial Sets: +16%~28% boost (35% crit +36%).'
    },
    crystal_elf: {
      id: 'crystal_elf',
      name: '精灵族晶石',
      nameEn: 'Sylvan Elf Crystal',
      icon: '🌿',
      category: 'crystal',
      worldId: 'taohuagu',
      crystalTier: 'clan',
      clanId: 'elf',
      setId: 'elf_sylvan',
      usable: false,
      buyPrice: 494,
      rarity: 'legendary',
      refineProfile: { minPct: 16, maxPct: 28, critChance: 0.35, critPct: 36 },
      desc: '精灵族套装专属中央晶石：炼化精灵神器提升 +16%~28%（35% 概率暴击 +36%）。',
      descEn: 'Sylvan Elf center crystal for Forest Spirit Sets: +16%~28% boost (35% crit +36%).'
    },
    crystal_pyro: {
      id: 'crystal_pyro',
      name: '炽焰族晶石',
      nameEn: 'Pyro Clan Crystal',
      icon: '🔥',
      category: 'crystal',
      worldId: 'egypt-giza-world',
      crystalTier: 'clan',
      clanId: 'pyro',
      setId: 'pyro_abyss',
      usable: false,
      buyPrice: 494,
      rarity: 'legendary',
      refineProfile: { minPct: 18, maxPct: 30, critChance: 0.35, critPct: 38 },
      desc: '炽焰族套装专属中央晶石：炼化炽焰神器提升 +18%~30%（35% 概率暴击 +38%）。',
      descEn: 'Pyro Clan center crystal for Magma Core Sets: +18%~30% boost (35% crit +38%).'
    }
  };

  const WORKSHOP_TOOLS = [
    { id: 'caliper', slot: 'measure', icon: '📐', name: '铜卡尺', nameEn: 'Brass Caliper', slotName: '📏 测量槽', slotNameEn: '📏 Measure Slot' },
    { id: 'mallet', slot: 'strike', icon: '🔨', name: '橡木槌', nameEn: 'Oak Mallet', slotName: '🔨 敲击槽', slotNameEn: '🔨 Strike Slot' },
    { id: 'compass', slot: 'nav', icon: '🧭', name: '寻风罗盘', nameEn: 'Wind Compass', slotName: '🧭 定向槽', slotNameEn: '🧭 Nav Slot' },
    { id: 'shears', slot: 'prune', icon: '✂️', name: '采药花剪', nameEn: 'Herb Shears', slotName: '🌿 修剪槽', slotNameEn: '🌿 Prune Slot' }
  ];

  const ITEM_COMPARTMENTS = [
    { id: 'herb', icon: '🌿', name: '急救草药袋', nameEn: 'Herb & Remedy Pouch', desc: '战斗与疗伤随手取用', descEn: 'Quick combat & field healing' },
    { id: 'essence', icon: '✨', name: '五行精魄匣', nameEn: 'Five-Element Box', desc: '用于装备五行炼化', descEn: 'Used in Pentagram refinement' },
    { id: 'crystal', icon: '💎', name: '晶核锻造匣', nameEn: 'Crystal & Core Case', desc: '炼化晶石与龙核重器', descEn: 'Crystals & boss cores' },
    { id: 'relic', icon: '📜', name: '秘卷战利品夹', nameEn: 'Scroll & Relic Binder', desc: '秘籍卷轴与冒险战利品', descEn: 'Scrolls, emblems & loot' }
  ];

  const NPCS = [
    {
      id: 'npc_guide',
      name: '林风向导 · 阿夏',
      nameEn: 'Wind Guide · Asha',
      role: '集市守望向导 · 规律作息导师',
      roleEn: 'Guide & Circadian Rhythm Mentor',
      habitType: 'routine',
      cooldownSec: 180,
      x: 39,
      z: 10,
      locationHint: '林风集市入口广场旁',
      locationHintEn: 'Beside the Wind Valley Market square',
      yaw: 0.45,
      cloakColor: 0x3b86b8,
      hatColor: 0xf4d27a,
      greeting: '欢迎来到风之河谷！好向导不仅靠脚力，更靠距离数理推算与顺应晨昏的规律作息。通过三阶试炼，这份时空线索与徽章便属于你！',
      greetingEn: 'Welcome to the Valley of the Wind! A true pathfinder pairs distance math with steady morning-and-evening rest rhythms. Complete my 3 progressive trials to claim the portal clue!',
      stages: [
        {
          title: '第 1 阶 · 观察与距离数理',
          titleEn: 'Stage 1 · Route & Distance Math',
          reflectionPrompt: '阿夏建议你先散步吹吹河风，或打开下方「晨昏作息钟」校准今日作息即可立刻继续第二阶！',
          reflectionPromptEn: 'Take a short breeze walk, or log your Circadian Rest Clock below to unlock Stage 2 right away!',
          reward: { gold: 15, xp: 10 },
          q: '从河畔集市出发，先向西走 60 米过石桥、再向北走 80 米抵达时空石拱旁。按勾股数理算一算，集市到石拱的直线距离是多少？若以每秒 5 米匀速往返一次且途中采药停留 60 秒，一共需要多少秒？',
          qEn: 'Starting from the Market, you walk 60 m west across the bridge and 80 m north to the stone arch. What is the straight-line distance? At 5 m/s round trip plus a 60s herb stop, how many seconds total?',
          options: [
            'A. 直线 100 米；往返共需 100 秒',
            'B. 直线 140 米；往返共需 116 秒',
            'C. 直线 100 米；往返共需 80 秒',
            'D. 直线 70 米；往返共需 90 秒'
          ],
          optionsEn: [
            'A. 100 m straight; 100s round trip total',
            'B. 140 m straight; 116s total',
            'C. 100 m straight; 80s total',
            'D. 70 m straight; 90s total'
          ],
          answerIndex: 0,
          wrongHints: [
            '',
            '先别急着把 60 和 80 直接相加哦！直角三角形斜边满足 60² + 80² = 3600 + 6400 = 10000，开方试试看？',
            '直线距离算对啦（100 米）！别忘了是“往返”两趟共 200 米哦：200 ÷ 5 + 60 = ？',
            '画个直角草图试试：60、80、100 正好是一组经典 3:4:5 勾股数！'
          ],
          wrongHintsEn: [
            '',
            'Careful not to simply add 60 + 80! On a right triangle, 60² + 80² = 3600 + 6400 = 10000. What is √10000?',
            '100 m one-way is right! Remember a round trip is 200 m: 200 ÷ 5 + 60 = ?',
            'Try sketching a 3:4:5 right triangle scaled by 20: 60 m and 80 m give 100 m!'
          ],
          explain: '推演漂亮！60²+80²=100²（直线 100 米），往返 200 米 ÷ 5 米/秒 = 40 秒，加上 60 秒停留刚好 100 秒！出门前算清时间，才不会天黑迷路。',
          explainEn: 'Great deduction! √(60²+80²) = 100 m straight; 200 m round trip ÷ 5 m/s = 40s, plus 60s stop = 100s!'
        },
        {
          title: '第 2 阶 · 睡眠周期推算与试错',
          titleEn: 'Stage 2 · 90-Minute Sleep Cycle Math',
          reflectionPrompt: '合上算术草稿歇口气吧——采几株草药或记录今日作息后，即可进入终阶全局考验！',
          reflectionPromptEn: 'Pause to let the math settle, or commit your Rest Rhythm below to unlock the final stage!',
          reward: { gold: 20, xp: 15 },
          q: '脑科学研究发现，人脑约每 90 分钟完成一个「深睡巩固周期」，把白天算过的数理与见闻存入长期记忆。如果 13 岁的{hero}想睡足 6 个完整周期、且早上 06:30 起床，昨晚最晚几点应该熄灯？',
          qEn: 'Human brains consolidate daytime math and memories in ~90-minute deep-sleep cycles. If 13-year-old {hero} wants 6 full cycles and wakes at 06:30 AM, when should lights go out?',
          options: [
            'A. 23:00（只睡 7.5 小时就够啦）',
            'B. 21:30（共 9 小时 = 6 × 90 分钟）',
            'C. 00:30（白天靠 AI 帮我记就行）',
            'D. 19:30（一共 11 小时）'
          ],
          optionsEn: [
            'A. 23:00 (only 7.5 hours)',
            'B. 21:30 (9 hours = 6 × 90 minutes)',
            'C. 00:30 (let AI remember everything)',
            'D. 19:30 (11 hours total)'
          ],
          answerIndex: 1,
          wrongHints: [
            '算算看：23:00 到 06:30 是 7.5 小时（5 个周期），对 11–14 岁正在长身体的少年，6 个周期更饱满哦！',
            '',
            '如果熬夜交由 AI 代记，自己的记忆回路会慢慢生锈呢！先算算 6 × 90 分钟是多少小时？',
            '19:30 到 06:30 是 11 小时啦！再算一次 6 × 90 分钟 = 540 分钟 = 几小时？'
          ],
          wrongHintsEn: [
            '23:00 to 06:30 is 7.5 hours (5 cycles); growing 11–14 year olds thrive on 6 full cycles!',
            '',
            'Outsourcing your memory to AI lets your own mind rust! Calculate 6 × 90 minutes in hours.',
            '19:30 to 06:30 is 11 hours! Check 6 × 90 minutes = 540 minutes = how many hours?'
          ],
          explain: '没错！6 × 90 分钟 = 540 分钟 = 9 小时，从 06:30 倒推 9 小时正是 21:30。睡好觉的大脑比熬夜猛刷题清醒十倍！',
          explainEn: 'Exact! 6 × 90 min = 540 min = 9 hours; counting back from 06:30 gives 21:30.'
        },
        {
          title: '第 3 阶 · 顺应天时的全局心法',
          titleEn: 'Stage 3 · Rhythm of the Journey',
          reward: { gold: 0, xp: 0 },
          q: '（全局远行观）何时该用 `Shift` 冲刺探索、何时该静心休息？另外，风之河谷西北侧山麓的「时空隧道」可以直接通往哪一个幻境世界？',
          qEn: '(Whole-Journey Wisdom) When should a traveler sprint vs rest—and where does the northwest stone Time Portal lead?',
          options: [
            'A. 半夜疲惫也要开 Shift 狂奔；通往火星红岩',
            'B. 白天精力充沛时善用 Shift 冲刺、Space 跳跃探索，入夜前收工休息；石拱直通「十里桃花谷」',
            'C. 永远待在屋里不出门；通往梵高星空',
            'D. 无所谓作息；石拱只是一块装饰石头'
          ],
          optionsEn: [
            'A. Sprint exhausted all night; leads to Mars',
            'B. Sprint (Shift) & jump (Space) with daytime energy, wind down before dusk; leads to Peach Blossom Valley',
            'C. Stay indoors forever; leads to Van Gogh Town',
            'D. Rhythm never matters; arch is just rock'
          ],
          answerIndex: 1,
          wrongHints: [
            '疲惫时强行赶路容易在郊区遇险哦，再看看西北石拱真正连接的是哪座桃林山谷？',
            '',
            '走进阳光与微风里才能看到世界呀！再确认一下下一站的桃花幻境名字？',
            '只要集齐 4 条情报击败苍岚魔龙，青苔石拱就会绽放桃花漩涡！'
          ],
          wrongHintsEn: [
            'Forcing marches while exhausted invites danger—and check which blossom valley sits behind the portal.',
            '',
            'Stepping outdoors into sunlight connects us to the world! Check the name of Chapter 2.',
            'Once 4 clues awaken and clear Zephyr Wyrm, the mossy arch blooms open!'
          ],
          explain: '心智通透！懂得顺应晨昏节律张弛有度，又有 Shift/Space/Q/E 娴熟脚力，西北时空石拱正通往「三生三世 · 十里桃花谷」！',
          explainEn: 'Wise balance! Master daytime sprint/jump with evening rest; the northwest portal opens straight into Peach Blossom Valley!'
        }
      ],
      questions: [
        {
          q: '风之河谷西北侧山麓的「时空隧道」可以直接通往哪一个幻境世界？',
          qEn: 'Which fantasy realm does the Time Portal on the northwest hillside lead directly into?',
          options: [
            'A. 三生三世 · 十里桃花谷',
            'B. 埃及吉萨大金字塔',
            'C. 火星红岩基地',
            'D. 梵高星空小镇'
          ],
          optionsEn: [
            'A. Ten Miles of Peach Blossoms (Taohuagu)',
            'B. Great Pyramids of Giza, Egypt',
            'C. Mars Red Rock Base',
            'D. Van Gogh Starry Town'
          ],
          answerIndex: 0,
          explain: '答对了！西北侧山麓矗立着通往「三生三世十里桃花谷」的石拱时空隧道。',
          explainEn: 'Correct! The northwest stone arch warps into Peach Blossom Valley.'
        }
      ],
      rewards: {
        items: { wind_emblem: 1 },
        gold: 50,
        xp: 30,
        clue: {
          id: 'clue_portal',
          title: '时空拱门与规律作息秘闻',
          titleEn: 'Portal & Circadian Rhythm Secret',
          text: '风之河谷西北侧山麓藏有通往十里桃花谷的时空拱门；规律晨昏作息能令旅人气血饱满、步履生风。',
          textEn: 'The northwest hillside hides the Time Portal to Peach Blossom Valley; a steady circadian rhythm fortifies HP and clarity.',
          source: '林风向导 · 阿夏',
          sourceEn: 'Wind Guide · Asha'
        }
      }
    },
    {
      id: 'npc_herbalist',
      name: '微风茶座 · 采药婆婆',
      nameEn: 'Breeze Tea · Granny Mei',
      role: '河畔草药师 · 背包整理导师',
      roleEn: 'Herbalist & Pack Organization Mentor',
      habitType: 'backpack',
      cooldownSec: 180,
      x: 33,
      z: -15,
      locationHint: '微风茶座河畔草坪旁',
      locationHintEn: 'At the riverside Breeze Tea Terrace',
      yaw: -0.95,
      cloakColor: 0x4f9468,
      hatColor: 0xe8d9b5,
      greeting: '小旅人，草药不但要会辨识药量，更要懂得按类别整理进背包隔层！乱糟糟的袋子在野兽面前可帮不上忙。来闯闯婆婆的三阶草药算术吧？',
      greetingEn: 'Young traveler, healing takes both herb dosage math and a neatly sorted pack! A messy sack fails in battle. Ready for my 3 herbalism & sorting trials?',
      stages: [
        {
          title: '第 1 阶 · 精准配药数理',
          titleEn: 'Stage 1 · Linear Herb Dosage Math',
          reflectionPrompt: '喝杯薄荷茶歇一会，或用下方「背包四象限整理术」把物品分门别类，即可直接解锁第二阶！',
          reflectionPromptEn: 'Sip some mint tea or run the 4-Pouch Backpack Organizer below to unlock Stage 2 immediately!',
          reward: { gold: 15, xp: 10 },
          q: '{hero}在探险后需要至少补回 110 点气血（HP）与 50 点灵力（MP）。已知 🌿 疗伤草(+35 HP)、🍃 月光薄荷(+30 MP)、🔔 风铃草(+45 HP, +25 MP)。最少需要用几株草药就能同时达到 110 HP 和 50 MP 以上？',
          qEn: '{hero} needs at least 110 HP and 50 MP restored. Given Healing Herb (+35 HP), Moonlight Mint (+30 MP), and Windbell (+45 HP, +25 MP), what is the FEWEST total herbs needed?',
          options: [
            'A. 2 株（2 株风铃草就够了）',
            'B. 3 株（2 株风铃草 + 1 株疗伤草）',
            'C. 4 株（2 株疗伤草 + 2 株月光薄荷）',
            'D. 5 株'
          ],
          optionsEn: [
            'A. 2 herbs (2 Windbells are enough)',
            'B. 3 herbs (2 Windbells + 1 Healing Herb)',
            'C. 4 herbs (2 Healing Herbs + 2 Mints)',
            'D. 5 herbs'
          ],
          answerIndex: 1,
          wrongHints: [
            '仔细加一加哦：2 株风铃草是 90 HP、50 MP，气血还差 20 点才到 110 呢！',
            '',
            '4 株当然也行，但我们找的是“最少几株”！想想风铃草能同时补血和补蓝，能不能少用 1 株？',
            '肯定不用 5 株这么多，先试试 2 株风铃草能补多少血和蓝？'
          ],
          wrongHintsEn: [
            'Add it carefully: 2 Windbells give 90 HP and 50 MP—still 20 HP short of 110!',
            '',
            '4 herbs works, too, but can we do even fewer using Windbell’s dual restore?',
            'Definitely fewer than 5! Try starting with 2 Windbells (+90 HP / +50 MP).'
          ],
          explain: '算得准！2 株风铃草（+90 HP, +50 MP）再加 1 株疗伤草（+35 HP）= 共 125 HP / 50 MP，仅需 3 株！双效风铃草就是省格子的好帮手。',
          explainEn: 'Sharp math! 2 Windbells (+90 HP, +50 MP) + 1 Healing Herb (+35 HP) = 125 HP / 50 MP in only 3 herbs!'
        },
        {
          title: '第 2 阶 · 分类概率与采药手速',
          titleEn: 'Stage 2 · Set Sorting & Probability',
          reflectionPrompt: '去草坡采一株野草，或点击下方四象限整理背包即可迎来第三阶！',
          reflectionPromptEn: 'Forage a meadow herb or sort your backpack pouches below to advance to Stage 3!',
          reward: { gold: 20, xp: 15 },
          q: '若背包混放了 12 件杂物（其中只有 3 株草药），慌乱时闭眼抓一次拿到草药的概率只有 3/12 = 25%。如果把行囊按「草药 / 精魄 / 晶核 / 秘卷」四象限分区放好，急救拿取命中率是多少？在野外靠近草药按哪个键可采摘？',
          qEn: 'In a messy 12-item sack with 3 herbs, a blind grab hits an herb only 25% of the time (3/12). When sorted into 4 dedicated pouches, what is your emergency herb grab accuracy—and which key harvests wild herbs?',
          options: [
            'A. 50%；按 H 键采药',
            'B. 100% 直达草药袋；靠近按 F 键采药',
            'C. 75%；按 R 键采药',
            'D. 25% 没变化；按 Ctrl 键'
          ],
          optionsEn: [
            'A. 50%; press H to harvest',
            'B. 100% direct pouch reach; press F to harvest',
            'C. 75%; press R to harvest',
            'D. 25% unchanged; press Ctrl'
          ],
          answerIndex: 1,
          wrongHints: [
            '如果单独把草药放进第一格“急救草药袋”，里面全都是草药，准确率可不止 50% 哦！',
            '',
            '分区后每类各归其位，草药袋里每一株都是救命药，把握是百分百！另外采药键就在字母 F 上。',
            '试试整理一下自己的书包或游戏背包——物品归位后找东西会快得像魔法一样！'
          ],
          wrongHintsEn: [
            'Once herbs live in their own pouch, every item inside is a remedy—much higher than 50%!',
            '',
            'Categorizing puts every remedy in one predictable pouch (100% accuracy!), and F is the valley forage key.',
            'Try organizing your real schoolbag too—knowing every pocket’s job turns chaos into 100% speed!'
          ],
          explain: '全对！分类整理把 25% 的瞎碰变成 100% 的从容直达；野外按 F 键（或鼠标点击）就能轻松采摘发光草药！',
          explainEn: '100% spot-on! Clear pouches turn 25% guesswork into instant certainty—and F gathers glowing herbs cleanly!'
        },
        {
          title: '第 3 阶 · 未雨绸缪的行囊智慧',
          titleEn: 'Stage 3 · Prepared Pack Philosophy',
          reward: { gold: 0, xp: 0 },
          q: '（全局收纳观）面对未知的荒野与野兽领地，下面哪种生活与背包习惯最能让你在挑战中气定神闲？',
          qEn: '(Holistic Preparedness) Facing wild trails and school days alike, which pack habit brings calm confidence?',
          options: [
            'A. 每次等打到残血或出门迟到前才满地翻找',
            'B. 出发前就做好分区清点（草药/材料/任务品各归其袋），用完或回家后顺手整理复位',
            'C. 把所有东西混塞成一个大包裹，重就全扔掉',
            'D. 根本不带草药，全凭运气硬扛'
          ],
          optionsEn: [
            'A. Wait until HP drops to 1 or the morning bell rings to rummage everywhere',
            'B. Pre-sort into dedicated pouches before setting out, and reset the pack after returning home',
            'C. Cram everything into one mixed pile or throw gear away',
            'D. Skip herbs entirely and hope for luck'
          ],
          answerIndex: 1,
          wrongHints: [
            '临阵慌乱最容易失误呀，提前 3 分钟整理能省去半小时懊恼！',
            '',
            '珍惜每一份辛苦收集的物品并放进对应口袋，才是真旅人的风范。',
            '有备无患比侥幸过关走得更远哦！'
          ],
          wrongHintsEn: [
            'Last-minute panic causes avoidable mistakes—3 minutes of sorting saves half an hour of stress!',
            '',
            'Honoring your gear with dedicated pockets is the hallmark of a seasoned traveler.',
            'Quiet preparation beats blind luck every time!'
          ],
          explain: '真是个细心又聪慧的孩子！行囊井然有序，心里自然不慌。收下婆婆的薄荷、疗伤草与河谷草药志吧！',
          explainEn: 'Thoughtful and steady! A tidy pack breeds a calm mind. Take these herbs and the Valley Herb Guide!'
        }
      ],
      questions: [
        {
          q: '在风之河谷郊区采到的「月光薄荷」，服用后主要能恢复什么状态？',
          qEn: 'What does Moonlight Mint primarily restore when used?',
          options: ['A. 仅增加移动速度', 'B. 恢复 30 点灵力（MP）', 'C. 增加 100 金币', 'D. 直接消灭场上野兽'],
          optionsEn: ['A. Speed only', 'B. Restores 30 MP', 'C. 100 Gold', 'D. Defeats beasts'],
          answerIndex: 1,
          explain: '月光薄荷专注恢复 30 点灵力。',
          explainEn: 'Moonlight Mint restores 30 MP.'
        }
      ],
      rewards: {
        items: { herb_mint: 2, herb_heal: 1 },
        gold: 40,
        xp: 25,
        clue: {
          id: 'clue_herbs',
          title: '河谷草药与四象限整理图志',
          titleEn: 'Valley Herb & 4-Pouch Packing Guide',
          text: '郊区生长着疗伤草、月光薄荷与风铃草；养成背包四象限分区整理的习惯可提升 5% 移速并从容应对恶战。',
          textEn: 'Valley outskirts bloom with Healing Herbs, Mint, and Windbells; organizing your 4 pack pouches grants +5% speed.',
          source: '微风茶座 · 采药婆婆',
          sourceEn: 'Breeze Tea · Granny Mei'
        }
      }
    },
    {
      id: 'npc_scholar',
      name: '河畔弈棋学者 · 顾清风',
      nameEn: 'Chess Scholar · Gu Qingfeng',
      role: '弈棋与时间表规划导师',
      roleEn: 'Go Strategist & Daily Schedule Mentor',
      habitType: 'schedule',
      cooldownSec: 180,
      x: -32,
      z: 6,
      locationHint: '西岸河畔林间石亭棋桌旁',
      locationHintEn: 'At the lakeside stone Go chess pavilion',
      yaw: 1.45,
      cloakColor: 0x2f7f8c,
      hatColor: 0xe6c87a,
      greeting: '我正对河弈棋、推演时光的分布。下棋看全局，一天 24 小时也是一盘棋！闯过我的三阶时间数理与弈棋试炼，这套秘卷与野兽情报便属于你。',
      greetingEn: 'I study chess beside the river. A good Go board balances open space and thick stones—just like planning a 24-hour day! Pass my 3 trials for the beast notes and wind scroll.',
      stages: [
        {
          title: '第 1 阶 · 一日 24 小时比例数理',
          titleEn: 'Stage 1 · 24-Hour Fraction Allocation',
          reflectionPrompt: '棋局需留白，思考要停顿。走走石桥或打开下方「24 小时时间表罗盘」亲手排一版作息即可进入第二阶！',
          reflectionPromptEn: 'Even Go masters pause between moves! Walk the bridge or build your 24h Daily Schedule below to unlock Stage 2!',
          reward: { gold: 18, xp: 12 },
          q: '一天共 24 小时。顾清风建议用「分数比例」规划每日时间表：睡眠占 3/8，数理与学业占 1/4，户外运动与桌面整理占 1/6。算一算，这三项共占多少小时？还留出多少小时给自由手作与休息留白？',
          qEn: 'A day has 24 hours. Spending 3/8 on sleep, 1/4 on math & study, and 1/6 on outdoor movement & tidying uses how many hours—leaving how many hours for creative crafts and free breathing room?',
          options: [
            'A. 共 19 小时；留白 5 小时',
            'B. 共 18 小时；留白 6 小时',
            'C. 共 20 小时；留白 4 小时',
            'D. 共 15 小时；留白 9 小时'
          ],
          optionsEn: [
            'A. 19 hours used; 5 hours free space',
            'B. 18 hours used; 6 hours free',
            'C. 20 hours used; 4 hours free',
            'D. 15 hours used; 9 hours free'
          ],
          answerIndex: 0,
          wrongHints: [
            '',
            '逐项算一遍：24×(3/8) = 9，24×(1/4) = 6，24×(1/6) = 4，9 + 6 + 4 = ？',
            '接近啦！再把 9 小时 + 6 小时 + 4 小时仔细加一次：24 减去它们剩几小时？',
            '24 × 3/8 是 9 小时，加上学习和运动不止 15 小时哦！'
          ],
          wrongHintsEn: [
            '',
            'Calculate term by term: 24×(3/8) = 9h, 24×(1/4) = 6h, 24×(1/6) = 4h. Sum = ?',
            'Close! Re-add 9 + 6 + 4, then subtract from 24.',
            'Remember 24 × 3/8 = 9h alone; add 6h + 4h to see the total!'
          ],
          explain: '妙哉！9 + 6 + 4 = 19 小时，恰留出 5 小时自由手作与放松！好时间表不是把每一分钟塞满，而是让睡眠、专注、运动与留白像棋子一样均衡呼吸。',
          explainEn: 'Clean arithmetic! 9 + 6 + 4 = 19h, preserving 5h for creative freedom. A wise schedule leaves breathing room!'
        },
        {
          title: '第 2 阶 · 专注效率对比与野兽洞察',
          titleEn: 'Stage 2 · Focus Efficiency & Valley Survey',
          reflectionPrompt: '再微调一下下方「24 小时时间表」，或去岸边看会儿木船，片刻后开启终阶弈棋抉择！',
          reflectionPromptEn: 'Fine-tune your 24h Schedule below or watch the riverboats briefly to unlock the final stage!',
          reward: { gold: 22, xp: 15 },
          q: '围棋切忌“愚形挤死一块”。假设{hero}精神饱满时学习 4 小时（效率 100%，得 4.0 有效成果）就去散步休息；而小凯熬夜硬撑 6 小时但昏昏沉沉（效率跌至 60%，仅得 3.6 有效成果）。谁的收获更大？顺便问问，郊外一共有几处野兽巡游领地？',
          qEn: 'In Go, overcrowded stones lose vitality. Fresh focus for 4h at 100% efficiency yields 4.0 units; exhausted cramming for 6h at 60% yields 3.6 units. Which achieves more—and how many beast territories patrol the valley?',
          options: [
            'A. 硬撑 6 小时收获更大；郊区仅 1 处',
            'B. 4 小时专注+留白收获更大（4.0 > 3.6）；郊区有 4 处野兽领地',
            'C. 一样多；郊区没有野兽',
            'D. 直接让 AI 替做作业最快'
          ],
          optionsEn: [
            'A. Exhausted 6h wins; 1 beast territory',
            'B. Focused 4h + rest wins (4.0 > 3.6); 4 beast territories patrol the outskirts',
            'C. Exactly equal; zero beasts',
            'D. Just let AI finish homework instantly'
          ],
          answerIndex: 1,
          wrongHints: [
            '比比看数字大小：4 × 100% = 4.0，而 6 × 60% = 3.6，4.0 比 3.6 更大还省出了 2 小时运动时间呢！',
            '',
            '4.0 明显大于 3.6 哦；而且河谷东北、东南、西南和北林共有 4 处巡游野兽领地！',
            'AI 代劳表面最快，但你自己大脑的有效思考值为 0 呀！重新比较 4.0 与 3.6 吧。'
          ],
          wrongHintsEn: [
            'Compare the products: 4 × 1.0 = 4.0 vs 6 × 0.6 = 3.6. 4.0 wins AND saves 2 hours!',
            '',
            '4.0 > 3.6! Plus four wild beast territories guard the NE, SE, SW, and north woods.',
            'Having AI do your thinking gives 0 growth to your own brain. Compare 4.0 vs 3.6!'
          ],
          explain: '大局明晰！“有效产出 = 时间 × 专注度”，懂得保护精力比盲目堆时长聪明得多；郊外确实有野猪、巨狼、岩熊、角鹿 4 处领地。',
          explainEn: 'Clear vision! Effective output = time × focus. Protecting clarity beats exhausted grinding; 4 beast territories roam the valley.'
        },
        {
          title: '第 3 阶 · 棋艺全局观：弃子争先',
          titleEn: 'Stage 3 · Whole-Board Go Maxim: Let Go to Lead',
          reward: { gold: 0, xp: 0 },
          q: '（弈棋终极哲思）围棋高手常说「弃子争先」——舍得放弃角上两颗占不到便宜的小子，去抢占全盘中央的大格局。在 11–14 岁的日常生活里，哪种做法最体现「弃子争先」？',
          qEn: '(Whole-Board Strategy) Go masters sacrifice small corner stones to seize the central board. In daily life (ages 11–14), what shows this same wisdom?',
          options: [
            'A. 舍不得睡前那 20 分钟漫无目的刷视频，结果次日一整天犯困走神',
            'B. 主动舍弃睡前贪玩的“边角诱惑”，按时间表熄灯休息，赢回第二天全天的创造力与主动权',
            'C. 每一道题都只求 AI 一秒给完美答案，不敢犯一丁点错',
            'D. 下一盘棋走错一步就掀翻棋盘不玩了'
          ],
          optionsEn: [
            'A. Clinging to 20 minutes of mindless late-night scrolling and feeling foggy all next day',
            'B. Letting go of small bedtime distractions to follow your schedule and win the whole next day’s clarity',
            'C. Asking AI for instant perfect answers out of fear of one mistake',
            'D. Flipping the chessboard after one bad move'
          ],
          answerIndex: 1,
          wrongHints: [
            '只盯着睡前“边角小甜头”，却输掉了整片“白天的中腹大局”，这就是典型的丢西瓜捡芝麻呀！',
            '',
            '棋手正是靠走错几十盘复盘才变强的，AI 替你走棋你就永远学不会布局。',
            '真正的棋士欢迎“复盘改错”！再选出那个着眼全天精力大局的选项吧。'
          ],
          wrongHintsEn: [
            'Winning a tiny bedtime distraction while losing all of tomorrow’s focus is trading the whole board for one corner!',
            '',
            'Every strong player learns by reviewing honest mistakes—let’s pick the option that guards the whole board.',
            'True strategists never quit over one slip; choose the habit that protects tomorrow’s vitality!'
          ],
          explain: '太棒了！能为明天的整片天地舍下眼前小诱惑，你的眼界已有了真正棋士的气象！秘卷与四野情报请收好！',
          explainEn: 'Masterful! Sacrificing tiny distractions to command your whole day is true big-picture strategy. Claim your Windchime Scroll and beast notes!'
        }
      ],
      questions: [
        {
          q: '以下哪种植物能在战斗中同时恢复气血（HP）与灵力（MP）？',
          qEn: 'Which valley herb restores BOTH HP and MP in a single use?',
          options: ['A. 疗伤草', 'B. 月光薄荷', 'C. 风铃草', 'D. 普通蒲公英'],
          optionsEn: ['A. Healing Herb', 'B. Moonlight Mint', 'C. Windbell Flower', 'D. Dandelion'],
          answerIndex: 2,
          explain: '风铃草可同时恢复 45 HP 与 25 MP。',
          explainEn: 'Windbell Flower restores 45 HP and 25 MP.'
        }
      ],
      rewards: {
        items: { wind_scroll: 1 },
        gold: 80,
        xp: 40,
        clue: {
          id: 'clue_beasts',
          title: '郊区野兽与棋局时间表手记',
          titleEn: 'Beasts & Whole-Board Schedule Notes',
          text: '郊区四方各有守护野兽巡游；每日用比例规划「睡眠/数理/运动/留白」24 小时时间表可按等级比例提升灵力上限。',
          textEn: 'Four beast territories patrol the valley; keeping a balanced 24h proportional schedule raises Max MP scaled to your level.',
          source: '河畔弈棋学者 · 顾清风',
          sourceEn: 'Chess Scholar · Gu Qingfeng'
        }
      }
    },
    {
      id: 'npc_engineer',
      name: '风车工匠 · 巴鲁大叔',
      nameEn: 'Windmill Smith · Uncle Pazu',
      role: '首席风车技师 · 工具归位导师',
      roleEn: 'Master Smith & Tool-Order Mentor',
      habitType: 'tools',
      cooldownSec: 180,
      x: -66,
      z: -58,
      locationHint: '西北高坡风车工坊院落前',
      locationHintEn: 'In front of the northwest Windmill Workshop courtyard',
      yaw: 0.72,
      cloakColor: 0xc95d3d,
      hatColor: 0x5c4738,
      greeting: '哈哈哈！你能登上西山风车坡，腿脚和脑筋肯定都不赖！真正的工匠不仅会算齿轮比，用完工具还会物归原位。来试试我的三阶机关算术吧？',
      greetingEn: 'Haha! Climbing Windmill Hill takes grit! A real craftsperson calculates gear ratios AND hangs every tool back on its peg. Ready for my 3 workshop trials?',
      stages: [
        {
          title: '第 1 阶 · 风车齿轮传动比数理',
          titleEn: 'Stage 1 · Gear Ratio Arithmetic',
          reflectionPrompt: '风车转起来了！趁机在下方「工坊四器归位台」把 4 件日常工具放回木架槽位，就能立刻开启第二阶！',
          reflectionPromptEn: 'Hear those gears spin! Hang all 4 scattered tools onto the Workbench Pegboard below to jump right into Stage 2!',
          reward: { gold: 20, xp: 12 },
          q: '山坡中心那座大风车的主驱动轮有 36 个齿轮，每分钟稳稳转 20 圈；它严丝合缝带动旁边只有 12 个齿的小风轮。算一算，12 齿小风轮每分钟会转多少圈？另外主风车是什么标志配色？',
          qEn: 'Our main windmill drive gear has 36 teeth spinning at 20 RPM, meshing cleanly with a 12-tooth pinion. How fast does the 12-tooth gear spin—and what color is the main centerpiece windmill?',
          options: [
            'A. 每分钟 40 圈；全黑铁塔',
            'B. 每分钟 60 圈；白底红顶红条纹主风车',
            'C. 每分钟 6.7 圈；纯金塔身',
            'D. 每分钟 30 圈；紫色水晶塔'
          ],
          optionsEn: [
            'A. 40 RPM; all-black tower',
            'B. 60 RPM; Crimson roof on white tower',
            'C. 6.7 RPM; solid gold tower',
            'D. 30 RPM; purple crystal spire'
          ],
          answerIndex: 1,
          wrongHints: [
            '再算一次比率：36 个齿 ÷ 12 个齿 = 3 倍转速哦，3 × 20 = ？',
            '',
            '小齿轮齿数更少，所以它转得比大轮“更快”而不是更慢！而且回头看看山顶 C 位风车，明明是红白相间呢。',
            '公式是：小轮转速 = 大轮转速 × (大轮齿数 ÷ 小轮齿数) = 20 × (36 ÷ 12)！'
          ],
          wrongHintsEn: [
            'Check the ratio: 36 teeth ÷ 12 teeth = 3× speed! So 3 × 20 RPM = ?',
            '',
            'A smaller gear spins FASTER than a larger driver! And look behind you at the red-and-white windmill!',
            'Use: Pinion RPM = Driver RPM × (36 ÷ 12) = 20 × 3!'
          ],
          explain: '机械好手！大轮转 1 圈走过 36 个齿，小轮每 12 个齿转 1 圈，所以 36 ÷ 12 = 3 倍，小轮每分钟转 60 圈！旁边红白主风车正靠它供能呢。',
          explainEn: 'Fine engineering! 36 ÷ 12 = 3× ratio, so 20 × 3 = 60 RPM driving our Crimson & White centerpiece windmill!'
        },
        {
          title: '第 2 阶 · 散乱工具的时间损耗账',
          titleEn: 'Stage 2 · Cost of Misplaced Tools',
          reflectionPrompt: '去吹吹山风或再把下方「工坊四器归位台」整理一遍，就能立刻迎来第三阶！',
          reflectionPromptEn: 'Enjoy the hillside breeze or tidy the 4-Tool Pegboard below to unlock Stage 3 immediately!',
          reward: { gold: 25, xp: 15 },
          q: '巴鲁大叔做过一笔“工具秩序账”：如果做完作业或手工后从不归位，每天花 4 分钟到处翻找东西、每天翻找 3 次，一年按 300 天计算，一共会白白浪费多少时间？',
          qEn: 'Uncle Pazu kept a tally: if you never put tools away and spend 4 minutes hunting misplaced items 3 times a day across 300 days a year, how much time is silently lost?',
          options: [
            'A. 一共 120 分钟（2 小时）',
            'B. 一共 3600 分钟（整整 60 小时，足够学会好几门新手艺！）',
            'C. 一共 600 分钟（10 小时）',
            'D. 这点零碎时间无所谓啦'
          ],
          optionsEn: [
            'A. 120 minutes (2 hours)',
            'B. 3,600 minutes (60 full hours—enough to learn whole new crafts!)',
            'C. 600 minutes (10 hours)',
            'D. Tiny lost minutes never add up'
          ],
          answerIndex: 1,
          wrongHints: [
            '先算每天：3 次 × 4 分钟 = 12 分钟/天；再乘 300 天可不止 120 分钟哦！',
            '',
            '12 分钟/天 × 300 天 = 3600 分钟，再除以每小时 60 分钟试试看！',
            '小习惯乘以 300 天威力惊人！算算 4 × 3 × 300 ÷ 60 是几小时？'
          ],
          wrongHintsEn: [
            'Daily loss: 3 × 4 = 12 minutes/day. Now multiply 12 × 300 days!',
            '',
            '12 min/day × 300 days = 3,600 minutes! Divide by 60 to see how many hours vanish.',
            'Tiny habits multiplied by 300 days become huge! Compute (4 × 3 × 300) ÷ 60.'
          ],
          explain: '惊人的复利吧！每天浪费 12 分钟 × 300 天 = 3600 分钟 = 整整 60 小时！随手花 5 秒把笔、尺、工具放回原位，其实就是给自己赚回几十个小时生命。',
          explainEn: 'Eye-opening math! 12 min/day × 300 days = 3,600 min = 60 hours saved simply by spending 5 seconds returning tools to place!'
        },
        {
          title: '第 3 阶 · 匠心收尾与技能节奏',
          titleEn: 'Stage 3 · Craft Closure & Combat Rhythm',
          reward: { gold: 0, xp: 0 },
          q: '（善始善终与战斗续航）像每次完工必将四件工具挂回原位一样，战斗也需要稳妥的能量节奏——不消耗 MP（0 灵力）即可稳定起手攻击野兽的技能是哪一个？',
          qEn: '(Finishing Strong & Skill Rhythm) Just as crafts end cleanly on the pegboard, combat relies on steady energy flow. Which skill attacks reliably for 0 MP cost?',
          options: [
            'A. 疾风斩（0 灵力消耗）',
            'B. 烈焰火球',
            'C. 风雷怒击',
            'D. 以上全都要消耗 MP'
          ],
          optionsEn: [
            'A. Wind Slash (0 MP cost)',
            'B. Fire Orb',
            'C. Thunder Gale',
            'D. All skills cost MP'
          ],
          answerIndex: 0,
          wrongHints: [
            '',
            '烈焰火球威力虽猛，但每次都会消耗不少灵力（MP）哦！想想最基础的风系剑技？',
            '风雷怒击要攒够较多 MP 才能发动大招呢。',
            '有一个基础风系招式是完全免费的零耗技能，最适合先手蓄力！'
          ],
          wrongHintsEn: [
            '',
            'Fire Orb hits hard but spends MP! Think of your foundational wind-blade strike.',
            'Thunder Gale requires saving up significant MP.',
            'One core wind attack costs zero MP so you never get stuck!'
          ],
          explain: '大功告成！「疾风斩」零消耗起手蓄力，攒足 MP 后再轰出烈焰火球，就像用完工具顺手归位般行云流水！卷轴与线索归你啦！',
          explainEn: 'Masterfully done! Wind Slash costs 0 MP to build rhythm before unleashing Fire Orb—smooth as hanging tools back on the rack!'
        }
      ],
      questions: [
        {
          q: '战斗时若想在不消耗 MP（0 灵力）的前提下稳步攻击野兽，应该使用哪一个技能？',
          qEn: 'Which battle skill attacks reliably for 0 MP cost when your spirit energy runs low?',
          options: ['A. 疾风斩', 'B. 烈焰火球', 'C. 风雷怒击', 'D. 以上都要消耗 MP'],
          optionsEn: ['A. Wind Slash', 'B. Fire Orb', 'C. Thunder Gale', 'D. All cost MP'],
          answerIndex: 0,
          explain: '疾风斩零消耗即可挥出三道青风刃。',
          explainEn: 'Wind Slash costs 0 MP.'
        }
      ],
      rewards: {
        items: { flame_scroll: 1 },
        gold: 100,
        xp: 50,
        clue: {
          id: 'clue_windmill',
          title: '风车工坊与工具归位奥义',
          titleEn: 'Windmill & Tool-Order Secret',
          text: '携带烈焰火球卷轴后，「烈焰火球」技能威力永久提升 35%；每日将工具归回原位可按等级比例获得攻击加持。',
          textEn: 'Holding Flame Orb Scroll boosts Fire Orb damage +35%; keeping tools returned to their pegs grants level-scaled ATK.',
          source: '风车工匠 · 巴鲁大叔',
          sourceEn: 'Windmill Smith · Uncle Pazu'
        }
      }
    }
  ];

  const CLUES_BY_ID = {};
  NPCS.forEach((npc) => {
    if (npc.rewards && npc.rewards.clue) {
      CLUES_BY_ID[npc.rewards.clue.id] = npc.rewards.clue;
    }
  });

  const HERB_SPOTS = [
    { id: 'h0', itemId: 'herb_heal', x: 48, z: 22 },
    { id: 'h1', itemId: 'herb_mint', x: 58, z: 28 },
    { id: 'h2', itemId: 'herb_bell', x: 72, z: 12 },
    { id: 'h3', itemId: 'herb_heal', x: 62, z: -38 },
    { id: 'h4', itemId: 'herb_mint', x: 84, z: -22 },
    { id: 'h5', itemId: 'herb_heal', x: 64, z: 52 },
    { id: 'h6', itemId: 'herb_bell', x: 86, z: 42 },
    { id: 'h7', itemId: 'herb_heal', x: -54, z: 34 },
    { id: 'h8', itemId: 'herb_mint', x: -72, z: 18 },
    { id: 'h9', itemId: 'herb_bell', x: -62, z: 70 },
    { id: 'h10', itemId: 'herb_heal', x: -56, z: -46 },
    { id: 'h11', itemId: 'herb_mint', x: -84, z: -22 },
    { id: 'h12', itemId: 'herb_bell', x: 48, z: -72 }
  ];

  const BEASTS = {
    boar: {
      id: 'boar',
      name: '林间野猪',
      nameEn: 'Wild Boar',
      level: 4,
      maxHp: 170,
      atk: 20,
      speed: 0.95,
      isBoss: false,
      bodyColor: 0x6e4a35,
      accentColor: 0xf0e0c0,
      scale: 1.0,
      lootItemId: 'beast_crystal',
      essenceDrops: { essence_earth: 1, essence_wood: 1 },
      gold: 39,
      xp: 114,
      desc: '性格暴躁的林间壮硕野猪，一对弯牙闪着寒光。',
      descEn: 'A burly forest boar with gleaming tusks guarding the northeastern meadows.'
    },
    wolf: {
      id: 'wolf',
      name: '苍风狼王',
      nameEn: 'Alpha Gale Wolf',
      level: 4,
      maxHp: 200,
      atk: 22,
      speed: 1.15,
      isBoss: false,
      bodyColor: 0x6b7c93,
      accentColor: 0xdce8f8,
      scale: 1.12,
      lootItemId: 'wolf_pelt',
      essenceDrops: { essence_metal: 1, essence_wood: 1 },
      gold: 55,
      xp: 144,
      desc: '率领苍风狼群在东南郊野奔袭的头狼。',
      descEn: 'Alpha silver-coated wolf leading a fast southeastern pack.'
    },
    bear: {
      id: 'bear',
      name: '溪谷岩熊王',
      nameEn: 'Rock Bear Boss',
      level: 6,
      maxHp: 300,
      atk: 29,
      speed: 0.78,
      isBoss: true,
      bodyColor: 0x5a4636,
      accentColor: 0xd49a4c,
      scale: 1.32,
      lootItemId: 'bear_amber',
      essenceDrops: { essence_earth: 1, essence_fire: 1 },
      gold: 85,
      xp: 216,
      desc: '西南荒野的厚甲首领巨熊，常带着林间小鬼一同巡山。',
      descEn: 'Armored boss bear guarding ancient amber with forest imp minions.'
    },
    stag: {
      id: 'stag',
      name: '迷雾角鹿王',
      nameEn: 'Mist Stag Lord',
      level: 6,
      maxHp: 260,
      atk: 26,
      speed: 1.05,
      isBoss: true,
      bodyColor: 0xa8845c,
      accentColor: 0x9ef0e8,
      scale: 1.16,
      lootItemId: 'stag_antler',
      essenceDrops: { essence_water: 1, essence_wood: 1 },
      gold: 68,
      xp: 180,
      desc: '北林幽谷的灵鹿首领，有迷雾灵鬼环绕护卫。',
      descEn: 'Mystical stag lord of the northern haze accompanied by mist sprites.'
    },
    portal_warden: {
      id: 'portal_warden',
      name: '时空守卫 · 苍岚魔龙',
      nameEn: 'Portal Warden · Zephyr Wyrm',
      level: 10,
      tier: 'mid_boss',
      clanId: 'dragon',
      setId: 'dragon_rift',
      stageTier: 1,
      maxHp: 2800,
      atk: 62,
      speed: 1.05,
      isBoss: true,
      isMidBoss: true,
      meshKind: 'portal_boss',
      bodyColor: 0x3b2c68,
      accentColor: 0xffc857,
      emissiveColor: 0x9b5cff,
      scale: 1.85,
      bossSkills: ['rift_slow', 'thunder_stun', 'time_root'],
      enrageHpPct: 0.5,
      lootItemId: 'rift_core',
      essenceDrops: { essence_metal: 1, essence_wood: 1, essence_water: 1, essence_fire: 1, essence_earth: 1, crystal_dragon: 1 },
      bossEquipDrops: ['wp_rift_blade', 'top_chrono_aegis', 'pants_rift_greaves', 'boot_rift_treads', 'fly_rift_wings', 'acc_chrono_halo'],
      herbDrops: { herb_bell: 3, herb_heal: 3, herb_mint: 3 },
      gold: 380,
      xp: 1950,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      respawnCooldownMs: 180000,
      locationHint: '风之河谷西北山麓时空石拱前',
      locationHintEn: 'Before the northwest Time Stone Arch',
      desc: '盘踞在风之河谷时空隧道前的中级大Boss，拥有逾 10 倍常规怪兽血量与 2 倍攻击力，擅长减速、眩晕与定身特技！',
      descEn: 'Mid-tier guardian dragon before the Time Portal (2800 HP, 2x ATK). Inflicts Slow, Stun, and Root—team up to defeat it for legendary gear!'
    },
    celestial_guardian: {
      id: 'celestial_guardian',
      name: '天界圣殿守卫 · 穹霄神使',
      nameEn: 'Celestial Gate Guardian',
      level: 100,
      tier: 'mid_boss',
      clanId: 'celestial',
      setId: 'celestial_ward',
      stageTier: 2,
      maxHp: 54000,
      atk: 460,
      speed: 1.24,
      isBoss: true,
      isMidBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x3b6fa8,
      accentColor: 0xffe484,
      emissiveColor: 0x62c8ff,
      scale: 1.9,
      bossSkills: ['chrono_silence', 'astral_judgment', 'rift_slow'],
      enrageHpPct: 0.45,
      lootItemId: 'celestial_core',
      essenceDrops: { essence_metal: 2, essence_water: 2, crystal_celestial: 1 },
      bossEquipDrops: ['wp_celestial_halberd', 'top_celestial_aegis', 'pants_celestial_greaves', 'boot_celestial_treads', 'fly_celestial_wings', 'acc_celestial_halo'],
      herbDrops: { herb_bell: 3, herb_mint: 4 },
      gold: 1575,
      xp: 19500,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      returnPage: 'celestial-palace.html',
      returnLabel: '返回九霄天宫',
      returnLabelEn: 'Return to Celestial Palace',
      desc: '守卫九霄天宫南天门的天族大Boss，与七彩水晶世界共同掉落全套 6 件「天族 · 穹霄圣卫套装」！',
      descEn: 'Guardian of the Celestial Palace. Shares the 6-piece Celestial Astral Warden set with Rainbow Crystal World!'
    },
    sylvan_guardian: {
      id: 'sylvan_guardian',
      name: '古林圣灵守卫 · 翠影妖精王',
      nameEn: 'Sylvan Elder Guardian',
      level: 20,
      tier: 'mid_boss',
      clanId: 'elf',
      setId: 'elf_sylvan',
      stageTier: 2,
      maxHp: 6200,
      atk: 105,
      speed: 1.2,
      isBoss: true,
      isMidBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x2a7a52,
      accentColor: 0xffb8db,
      emissiveColor: 0x45e68e,
      scale: 1.82,
      bossSkills: ['sylvan_entangle', 'rift_slow', 'chrono_silence'],
      enrageHpPct: 0.45,
      lootItemId: 'sylvan_core',
      essenceDrops: { essence_wood: 2, essence_water: 2, crystal_elf: 1 },
      bossEquipDrops: ['wp_sylvan_staff', 'top_sylvan_vestment', 'pants_sylvan_leggings', 'boot_sylvan_striders', 'fly_sylvan_wings', 'acc_sylvan_circlet'],
      herbDrops: { herb_bell: 4, herb_heal: 3 },
      gold: 480,
      xp: 3150,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      returnPage: 'taohuagu.html',
      returnLabel: '返回十里桃花谷',
      returnLabelEn: 'Return to Peach Valley',
      desc: '栖息于十里桃花古林深处的精灵族大Boss，与清明上河图共同掉落全套 6 件「精灵族 · 翠林圣灵套装」！',
      descEn: 'Forest sovereign of Peach Valley. Shares the 6-piece Sylvan Spirit set with Qingming Ink Scroll!'
    },
    pyro_overlord: {
      id: 'pyro_overlord',
      name: '地心炽焰魔君 · 炎狱霸主',
      nameEn: 'Abyssal Magma Overlord',
      level: 80,
      tier: 'mid_boss',
      clanId: 'pyro',
      setId: 'pyro_abyss',
      stageTier: 2,
      maxHp: 35500,
      atk: 355,
      speed: 1.16,
      isBoss: true,
      isMidBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x4a1a14,
      accentColor: 0xff7b29,
      emissiveColor: 0xff3b14,
      scale: 2.0,
      bossSkills: ['pyro_meteor', 'thunder_stun', 'chrono_silence'],
      enrageHpPct: 0.5,
      lootItemId: 'pyro_core',
      essenceDrops: { essence_fire: 2, essence_earth: 2, crystal_pyro: 1 },
      bossEquipDrops: ['wp_pyro_greatsword', 'top_pyro_plate', 'pants_pyro_greaves', 'boot_pyro_treads', 'fly_pyro_wings', 'acc_pyro_crown'],
      herbDrops: { herb_bell: 4, herb_heal: 4 },
      gold: 1230,
      xp: 14400,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      returnPage: 'mars-world.html',
      returnLabel: '返回火星红岩基地',
      returnLabelEn: 'Return to Mars Base',
      desc: '盘踞火星赤岩熔核裂隙的焰魔霸主，与埃及吉萨世界共同掉落全套 6 件「炽焰族 · 地心熔岩套装」！',
      descEn: 'Fierce magma overlord of Mars Base. Shares the 6-piece Pyro Magma Core set with Giza Plateau!'
    },
    dragon_master_boss: {
      id: 'dragon_master_boss',
      name: '驯龙大统领 · 苍穹古龙',
      nameEn: 'Grand Dragon Overlord',
      level: 30,
      tier: 'mid_boss',
      clanId: 'dragon',
      setId: 'dragon_rift',
      stageTier: 2,
      maxHp: 9400,
      atk: 145,
      speed: 1.12,
      isBoss: true,
      isMidBoss: true,
      requiresClues: false,
      unlocksSkillId: 'dragon-mend',
      meshKind: 'portal_boss',
      bodyColor: 0x3b2c68,
      accentColor: 0xffd56b,
      emissiveColor: 0x8f5bff,
      scale: 1.95,
      bossSkills: ['thunder_stun', 'time_root', 'rift_slow'],
      enrageHpPct: 0.45,
      lootItemId: 'rift_core',
      essenceDrops: { essence_metal: 2, essence_fire: 2, crystal_dragon: 1 },
      bossEquipDrops: ['wp_rift_blade', 'top_chrono_aegis', 'pants_rift_greaves', 'boot_rift_treads', 'fly_rift_wings', 'acc_chrono_halo'],
      herbDrops: { herb_dragon_grass: 3, herb_bell: 3 },
      gold: 585,
      xp: 4500,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      returnPage: 'dragon-masters-world.html',
      returnLabel: '返回驯龙大师世界',
      returnLabelEn: 'Return to Dragon World',
      desc: '巡守驯龙大师圣殿的古龙霸主，与风之河谷共同掉落全套 6 件「龙族 · 苍岚龙裔套装」与时空龙核！',
      descEn: 'Ancient Wyrm Overlord guarding Dragon Masters World. Shares the 6-piece Dragon Rift Wyrm set with Valley of the Wind!'
    },
    cyber_overlord: {
      id: 'cyber_overlord',
      name: '天枢赛博统帅 · 零号机皇',
      nameEn: 'Cyber Overlord · Unit Zero',
      level: 60,
      tier: 'mid_boss',
      clanId: 'cyber',
      setId: null,
      stageTier: 2,
      maxHp: 22500,
      atk: 262,
      speed: 1.24,
      isBoss: true,
      isMidBoss: true,
      requiresClues: false,
      unlocksUpgradeCapBonus: 2,
      unlocksSkillId: 'cyber-mind',
      meshKind: 'portal_boss',
      bodyColor: 0x16243b,
      accentColor: 0x00f5d4,
      emissiveColor: 0xff2a85,
      scale: 2.05,
      bossSkills: ['cyber_emp_stun', 'chrono_silence', 'rift_slow'],
      enrageHpPct: 0.5,
      lootItemId: 'cyber_core',
      essenceDrops: { essence_metal: 2, essence_wood: 2, essence_water: 2, essence_fire: 2, essence_earth: 2, crystal_star: 1 },
      bossEquipDrops: ['fly_ai_teleport'],
      herbDrops: { herb_cyber_cell: 3, herb_bell: 3 },
      gold: 960,
      xp: 10200,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockMinutes: 5,
      requirePortalEscapeToCount: true,
      returnPage: 'oriental-cyberpunk-world.html',
      returnLabel: '返回东方赛博世界',
      returnLabelEn: 'Return to Cyber World',
      desc: '三位 AI 寡头暗中安置在前 U of T 地下图书馆拦截 HH 继承者的终极智脑！首次（1/3）击败将开启 5 分钟逃生隧道前往埃及，过门即计入 1/3、解锁 +2 上限并开放 3 天（机皇隐匿）；若 5 分钟内未过门则不计次并重新现身（期间重战不重复涨经验）。3 天后可再战 2/3、3/3（仍可获经验），满 3/3 永久开放！',
      descEn: 'Stationed in the U of T Underground Library by the three oligarchs to intercept HH seekers! Your 1st clear opens a 5-minute escape portal to Egypt—crossing in time scores 1/3, unlocks +2 Caps, and keeps the portal open (boss hidden) for 3 days; timing out respawns Unit Zero without counting (and retries award no duplicate XP). Return after the 3-day pass to clear 2/3 & 3/3 (XP granted, permanent open at 3/3)!'
    },
    vangogh_sunflower_spirit: {
      id: 'vangogh_sunflower_spirit',
      name: '星月画灵 · 金色向日葵守望者',
      nameEn: 'Starry Brush Spirit · Sunflower Warden',
      level: 40,
      tier: 'mid_boss',
      clanId: 'art',
      setId: null,
      stageTier: 2,
      maxHp: 13000,
      atk: 182,
      speed: 1.18,
      isBoss: true,
      isMidBoss: true,
      isBenevolentBoss: true,
      requiresClues: false,
      unlocksSkillId: 'artistic-heart',
      meshKind: 'portal_boss',
      bodyColor: 0x26489c,
      accentColor: 0xffd24c,
      emissiveColor: 0xf4a828,
      scale: 1.88,
      bossSkills: ['starry_brush_rain', 'rift_slow'],
      enrageHpPct: 0.4,
      lootItemId: 'vangogh_brush_relic',
      essenceDrops: { essence_fire: 2, essence_wood: 2, crystal_arcane: 1 },
      bossEquipDrops: ['acc_vangogh_brush'],
      herbDrops: { herb_bell: 3, herb_mint: 3 },
      gold: 690,
      xp: 6300,
      maxClears: 1,
      portalPermanentClears: 1,
      portalUnlockDays: 3,
      returnPage: 'van-gogh-world.html',
      returnLabel: '返回梵高星空小镇',
      returnLabelEn: 'Return to Van Gogh Starry Town',
      desc: '守护梵高油画世界的善良艺术画灵！1 次切磋即可永久通关，独家掉落「梵高画笔」配件，并开启「艺术人心」群体幻觉（混乱）神技！',
      descEn: 'Benevolent guardian spirit of Van Gogh Starry Town. 1 clear = Permanent Pass! Drops Van Gogh Starry Brush accessory & unlocks Artistic Heart AoE Confusion skill!'
    },
    qingming_qilin_guardian: {
      id: 'qingming_qilin_guardian',
      name: '画卷瑞兽 · 汴水青麟',
      nameEn: 'Scroll Qilin · Bianhe Serenity',
      level: 50,
      tier: 'mid_boss',
      clanId: 'elf',
      setId: 'elf_sylvan',
      stageTier: 2,
      maxHp: 17200,
      atk: 220,
      speed: 1.15,
      isBoss: true,
      isMidBoss: true,
      isBenevolentBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x2b6e60,
      accentColor: 0x9cf0c8,
      emissiveColor: 0x52c4a0,
      scale: 1.92,
      bossSkills: ['qilin_rhythm_wave', 'chrono_silence'],
      enrageHpPct: 0.4,
      lootItemId: 'qingming_jade_relic',
      essenceDrops: { essence_water: 2, essence_earth: 2, crystal_elf: 1 },
      bossEquipDrops: ['wp_sylvan_staff', 'top_sylvan_vestment', 'pants_sylvan_leggings', 'boot_sylvan_striders', 'fly_sylvan_wings', 'acc_sylvan_circlet'],
      herbDrops: { herb_bell: 3, herb_heal: 3 },
      gold: 810,
      xp: 8100,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      returnPage: 'qingming-shanghe-tu.html',
      returnLabel: '返回清明上河图',
      returnLabelEn: 'Return to Qingming Ink Scroll',
      desc: '宋代水墨长卷的善良瑞兽守望者，与十里桃花谷共同掉落全套 6 件「精灵族 · 翠林圣灵套装」！',
      descEn: 'Benevolent Qilin of the Song Ink Scroll. Shares the 6-piece Sylvan Forest Spirit set with Peach Valley!'
    },
    egypt_spirit_guardian: {
      id: 'egypt_spirit_guardian',
      name: '外星精神门守卫 · 黄金星碑守护者',
      nameEn: 'Astral Gate Guardian · Giza Star-Stele',
      level: 70,
      tier: 'mid_boss',
      clanId: 'pyro',
      setId: 'pyro_abyss',
      stageTier: 2,
      maxHp: 28500,
      atk: 308,
      speed: 1.18,
      isBoss: true,
      isMidBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x7c581e,
      accentColor: 0x62e2ff,
      emissiveColor: 0xd4a438,
      scale: 1.98,
      bossSkills: ['golden_ratio_pulse', 'chrono_silence', 'thunder_stun'],
      enrageHpPct: 0.45,
      lootItemId: 'egypt_cipher_core',
      essenceDrops: { essence_metal: 2, essence_earth: 2, crystal_pyro: 1 },
      bossEquipDrops: ['wp_pyro_greatsword', 'top_pyro_plate', 'pants_pyro_greaves', 'boot_pyro_treads', 'fly_pyro_wings', 'acc_pyro_crown'],
      herbDrops: { herb_bell: 4, herb_mint: 4 },
      gold: 1095,
      xp: 12300,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      returnPage: 'egypt-giza-world.html',
      returnLabel: '返回埃及吉萨世界',
      returnLabelEn: 'Return to Giza Plateau',
      desc: '镇守吉萨 0.618 黄金分割星碑的精神力试炼守卫，与火星世界共同掉落全套 6 件「炽焰族 · 地心熔岩套装」！',
      descEn: 'Mental-power guardian of Giza. Shares the 6-piece Pyro Magma Core set with Mars Red Rock Base!'
    },
    crystal_chakra_guardian: {
      id: 'crystal_chakra_guardian',
      name: '七彩晶灵 · 虹光心流守望者',
      nameEn: 'Rainbow Crystal Spirit · Flow Guardian',
      level: 90,
      tier: 'mid_boss',
      clanId: 'celestial',
      setId: 'celestial_ward',
      stageTier: 2,
      maxHp: 44000,
      atk: 405,
      speed: 1.22,
      isBoss: true,
      isMidBoss: true,
      isBenevolentBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x5248b8,
      accentColor: 0x7df9ff,
      emissiveColor: 0xb87cff,
      scale: 2.02,
      bossSkills: ['prism_focus_beam', 'chrono_silence', 'rift_slow'],
      enrageHpPct: 0.45,
      lootItemId: 'celestial_core',
      essenceDrops: { essence_water: 2, essence_wood: 2, essence_metal: 2, crystal_celestial: 1 },
      bossEquipDrops: ['wp_celestial_halberd', 'top_celestial_aegis', 'pants_celestial_greaves', 'boot_celestial_treads', 'fly_celestial_wings', 'acc_celestial_halo'],
      herbDrops: { herb_bell: 4, herb_heal: 4 },
      gold: 1395,
      xp: 16800,
      maxClears: 3,
      portalPermanentClears: 3,
      portalUnlockDays: 3,
      returnPage: 'rainbow-crystal-world.html',
      returnLabel: '返回七彩水晶世界',
      returnLabelEn: 'Return to Rainbow Crystal World',
      desc: '温和澄澈的七脉轮水晶善良守护者！与九霄天宫共同掉落全套 6 件「天族 · 穹霄圣卫套装」！',
      descEn: 'Benevolent Seven-Chakra guardian before Heaven. Shares the 6-piece Celestial Astral Warden set with Celestial Palace!'
    },
    cyber_finale_darry: {
      id: 'cyber_finale_darry',
      name: '算力先知 · 达里·奥尔特',
      nameEn: 'Compute Prophet · Darry Aurt',
      level: 120,
      tier: 'ultimate_boss',
      clanId: 'cyber',
      setId: null,
      stageTier: 2,
      maxHp: 38000,
      atk: 560,
      speed: 1.28,
      isBoss: true,
      isMidBoss: true,
      isFinalBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x2a2f42,
      accentColor: 0xffd86b,
      emissiveColor: 0x00f5d4,
      scale: 2.1,
      bossSkills: ['compute_override', 'chrono_silence', 'cyber_emp_stun'],
      enrageHpPct: 0.5,
      lootItemId: 'aurora_spark_core',
      essenceDrops: { essence_metal: 3, essence_fire: 3, crystal_star: 2 },
      herbDrops: { herb_cyber_cell: 4, herb_cloud_lotus: 3 },
      gold: 1100,
      xp: 12000,
      maxClears: 99,
      portalUnlockDays: 3,
      returnPage: 'oriental-cyberpunk-underground-bunker.html',
      returnLabel: '返回末日地堡',
      returnLabelEn: 'Return to Doomsday Bunker',
      desc: '终局三巨头主帅！半机械闭源母机操控者，施放「思维代管」，需以独立思考与七境灵光净化。',
      descEn: 'Lead Bunker Oligarch fusing body and closed-source compute; unleash independent thought to purify his core!'
    },
    cyber_finale_morpheus: {
      id: 'cyber_finale_morpheus',
      name: '幻乐造梦主 · 莫菲斯·金',
      nameEn: 'Dream Weaver · Morpheus Jin',
      level: 110,
      tier: 'ultimate_boss',
      clanId: 'cyber',
      setId: null,
      stageTier: 2,
      maxHp: 26000,
      atk: 485,
      speed: 1.26,
      isBoss: true,
      isMidBoss: true,
      isFinalBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x4b1d5c,
      accentColor: 0xff62c8,
      emissiveColor: 0xb94cff,
      scale: 1.98,
      bossSkills: ['dopamine_daze', 'rift_slow'],
      enrageHpPct: 0.5,
      lootItemId: 'dream_shatter_core',
      gold: 825,
      xp: 9600,
      maxClears: 99,
      portalUnlockDays: 3,
      returnPage: 'oriental-cyberpunk-underground-bunker.html',
      returnLabel: '返回末日地堡',
      returnLabelEn: 'Return to Doomsday Bunker',
      desc: '终局三巨头之一！操纵虚拟胶囊多巴胺幻象的寡头，施放「多巴胺眩晕」扰乱心神。',
      descEn: 'Bunker Oligarch commanding addictive dopamine dream-pods.'
    },
    cyber_finale_victor: {
      id: 'cyber_finale_victor',
      name: '铁壳永生者 · 维克多·克劳',
      nameEn: 'Iron-Shell Immortal · Victor Krall',
      level: 110,
      tier: 'ultimate_boss',
      clanId: 'cyber',
      setId: null,
      stageTier: 2,
      maxHp: 26000,
      atk: 495,
      speed: 1.22,
      isBoss: true,
      isMidBoss: true,
      isFinalBoss: true,
      requiresClues: false,
      meshKind: 'portal_boss',
      bodyColor: 0x2c3b3d,
      accentColor: 0x9ef0b8,
      emissiveColor: 0x45c49e,
      scale: 2.0,
      bossSkills: ['iron_curtain_root', 'thunder_stun'],
      enrageHpPct: 0.5,
      lootItemId: 'iron_freedom_core',
      gold: 825,
      xp: 9600,
      maxClears: 99,
      portalUnlockDays: 3,
      returnPage: 'oriental-cyberpunk-underground-bunker.html',
      returnLabel: '返回末日地堡',
      returnLabelEn: 'Return to Doomsday Bunker',
      desc: '终局三巨头之一！垄断封闭外骨骼与防化胶囊舱的寡头，施放「隔离铁幕定身」。',
      descEn: 'Bunker Oligarch monopolizing sealed exoskeletons and fear-based quarantine shells.'
    },
    cloud_guard: {
      id: 'cloud_guard',
      name: '云海巡天兵',
      nameEn: 'Cloud Sea Guard',
      level: 94,
      maxHp: 5850,
      atk: 294,
      speed: 1.05,
      isBoss: false,
      bodyColor: 0xc81e32,
      accentColor: 0xffc43d,
      scale: 1.45,
      lootItemId: 'cloud_feather',
      essenceDrops: { essence_metal: 1, essence_water: 1 },
      herbDrops: { herb_cloud_lotus: 1 },
      gold: 720,
      xp: 3540,
      returnPage: 'celestial-palace.html',
      returnLabel: '返回九霄天宫',
      returnLabelEn: 'Return to Celestial Palace',
      desc: '守卫九霄仙桥与玉阶的天庭甲士。',
      descEn: 'Armored celestial guard patrolling the cloud terraces.'
    },
    jade_crane: {
      id: 'jade_crane',
      name: '碧霄灵鹤妖',
      nameEn: 'Astral Crane Fiend',
      level: 96,
      maxHp: 6350,
      atk: 310,
      speed: 1.24,
      isBoss: false,
      bodyColor: 0x0d8fa6,
      accentColor: 0xffd147,
      scale: 1.35,
      lootItemId: 'cloud_feather',
      essenceDrops: { essence_wood: 1, essence_metal: 1 },
      herbDrops: { herb_cloud_lotus: 1 },
      gold: 780,
      xp: 3840,
      returnPage: 'celestial-palace.html',
      returnLabel: '返回九霄天宫',
      returnLabelEn: 'Return to Celestial Palace',
      desc: '受灵气紊乱惊扰的仙鹤精怪，身法迅捷。',
      descEn: 'Swift celestial crane agitated by astral rift energy.'
    },
    peach_mountain_ape: {
      id: 'peach_mountain_ape',
      name: '桃山灵猿',
      nameEn: 'Peach Ridge Ape',
      level: 14,
      maxHp: 560,
      atk: 48,
      speed: 1.08,
      isBoss: false,
      bodyColor: 0x7c5442,
      accentColor: 0xffb3d4,
      scale: 1.1,
      lootItemId: 'petal_essence',
      essenceDrops: { essence_earth: 1, essence_wood: 1 },
      herbDrops: { herb_peach_dew: 1 },
      gold: 102,
      xp: 420,
      returnPage: 'taohuagu.html',
      returnLabel: '返回十里桃花谷',
      returnLabelEn: 'Return to Peach Valley',
      desc: '出没于桃花谷四周翠峰山坡的野性灵猿。',
      descEn: 'Agile ridge ape roaming the surrounding mountain slopes of Peach Valley.'
    },
    petal_fox: {
      id: 'petal_fox',
      name: '花影妖狐',
      nameEn: 'Petal Illusion Fox',
      level: 14,
      maxHp: 590,
      atk: 52,
      speed: 1.26,
      isBoss: false,
      bodyColor: 0xc95e82,
      accentColor: 0xfff0c8,
      scale: 1.0,
      lootItemId: 'petal_essence',
      essenceDrops: { essence_fire: 1, essence_wood: 1 },
      herbDrops: { herb_peach_dew: 1 },
      gold: 111,
      xp: 450,
      returnPage: 'taohuagu.html',
      returnLabel: '返回十里桃花谷',
      returnLabelEn: 'Return to Peach Valley',
      desc: '盘踞在山林高处的花影狐妖，速度极快。',
      descEn: 'Quick illusion fox prowling the hillside peach groves.'
    },
    stream_water_spirit: {
      id: 'stream_water_spirit',
      name: '桃溪水魅',
      nameEn: 'Stream Water Wraith',
      level: 16,
      maxHp: 660,
      atk: 55,
      speed: 1.15,
      isBoss: false,
      bodyColor: 0x2e8cb8,
      accentColor: 0x9ef8ff,
      scale: 1.02,
      lootItemId: 'petal_essence',
      essenceDrops: { essence_water: 2 },
      herbDrops: { herb_peach_dew: 1 },
      gold: 123,
      xp: 495,
      returnPage: 'taohuagu.html',
      returnLabel: '返回十里桃花谷',
      returnLabelEn: 'Return to Peach Valley',
      desc: '潜伏于桃花谷溪流与碧水湖面上的水系精灵怪。',
      descEn: 'Aquatic spirit gliding along Peach Valley rivers and lakes.'
    },
    lotus_koi_fiend: {
      id: 'lotus_koi_fiend',
      name: '红莲锦鲤妖',
      nameEn: 'Crimson Koi Fiend',
      level: 16,
      maxHp: 720,
      atk: 59,
      speed: 1.18,
      isBoss: false,
      bodyColor: 0xd94b5a,
      accentColor: 0xffd56b,
      scale: 1.14,
      lootItemId: 'petal_essence',
      essenceDrops: { essence_water: 1, essence_fire: 1 },
      herbDrops: { herb_peach_dew: 1 },
      gold: 132,
      xp: 540,
      returnPage: 'taohuagu.html',
      returnLabel: '返回十里桃花谷',
      returnLabelEn: 'Return to Peach Valley',
      desc: '盘踞桃花湖水面深处的妖化巨鲤，守护水之精魄。',
      descEn: 'Enchanted giant koi patrolling the lake waters of Peach Valley.'
    },
    plain_drake: {
      id: 'plain_drake',
      name: '原野幼地龙',
      nameEn: 'Meadow Plains Drake',
      level: 24,
      maxHp: 1100,
      atk: 78,
      speed: 1.1,
      isBoss: false,
      bodyColor: 0x3b7a57,
      accentColor: 0xf4c868,
      scale: 1.15,
      lootItemId: 'drake_scale',
      essenceDrops: { essence_earth: 1, essence_wood: 1 },
      herbDrops: { herb_dragon_grass: 1 },
      gold: 177,
      xp: 780,
      returnPage: 'dragon-masters-world.html',
      returnLabel: '返回驯龙大师世界',
      returnLabelEn: 'Return to Dragon World',
      desc: '在驯龙大师地图四周平坦草地上奔跑巡游的野生幼龙。',
      descEn: 'Wild drake roaming the flat emerald plains of Dragon Masters World.'
    },
    wyvern_stalker: {
      id: 'wyvern_stalker',
      name: '旷野棘翼龙',
      nameEn: 'Plains Spine Wyvern',
      level: 26,
      maxHp: 1260,
      atk: 86,
      speed: 1.22,
      isBoss: false,
      bodyColor: 0x6a4388,
      accentColor: 0xffb84d,
      scale: 1.22,
      lootItemId: 'drake_scale',
      essenceDrops: { essence_metal: 1, essence_fire: 1 },
      herbDrops: { herb_dragon_grass: 1 },
      gold: 201,
      xp: 900,
      returnPage: 'dragon-masters-world.html',
      returnLabel: '返回驯龙大师世界',
      returnLabelEn: 'Return to Dragon World',
      desc: '盘旋于外围开阔平地的成年猎龙。',
      descEn: 'Fierce spine wyvern stalking the outer grassy flatlands.'
    },
    mars_rock_crawler: {
      id: 'mars_rock_crawler',
      name: '赤岩铁蝎',
      nameEn: 'Red Ridge Crawler',
      level: 74,
      maxHp: 4250,
      atk: 226,
      speed: 1.08,
      isBoss: false,
      bodyColor: 0x8f3320,
      accentColor: 0xff9248,
      scale: 1.18,
      lootItemId: 'mars_shard',
      essenceDrops: { essence_fire: 1, essence_earth: 1 },
      herbDrops: { herb_magma_flower: 1 },
      gold: 540,
      xp: 2640,
      returnPage: 'mars-world.html',
      returnLabel: '返回火星红岩基地',
      returnLabelEn: 'Return to Mars Base',
      desc: '潜伏在火星外围红岩山岭之间的甲壳异兽。',
      descEn: 'Armored Martian crawler nesting across the outer mountain ridges.'
    },
    canyon_golem: {
      id: 'canyon_golem',
      name: '峡谷熔岩傀儡',
      nameEn: 'Canyon Magma Golem',
      level: 76,
      maxHp: 4850,
      atk: 242,
      speed: 0.92,
      isBoss: false,
      bodyColor: 0x5c2418,
      accentColor: 0xff4518,
      scale: 1.32,
      lootItemId: 'mars_shard',
      essenceDrops: { essence_fire: 2, essence_metal: 1 },
      herbDrops: { herb_magma_flower: 1 },
      gold: 593,
      xp: 2880,
      returnPage: 'mars-world.html',
      returnLabel: '返回火星红岩基地',
      returnLabelEn: 'Return to Mars Base',
      desc: '由火星高地火山岩凝聚而成的巨型炎能傀儡。',
      descEn: 'Heavy volcanic golem guarding Martian highland slopes.'
    },
    cyber_drone_interceptor: {
      id: 'cyber_drone_interceptor',
      name: '天枢巡航战机',
      nameEn: 'Cyber Interceptor Craft',
      level: 54,
      maxHp: 2900,
      atk: 164,
      speed: 1.3,
      isBoss: false,
      meshKind: 'aircraft',
      bodyColor: 0x1b2f4a,
      accentColor: 0x00f5d4,
      scale: 1.15,
      lootItemId: 'cyber_chip',
      essenceDrops: { essence_metal: 2, essence_fire: 1 },
      herbDrops: { herb_cyber_cell: 1 },
      gold: 383,
      xp: 1860,
      returnPage: 'oriental-cyberpunk-world.html',
      returnLabel: '返回东方赛博世界',
      returnLabelEn: 'Return to Cyber World',
      desc: '在东方赛博都市高空航道高速巡逻的无人武装战机，仅在玩家升空触碰飞行器航道时触发空战！',
      descEn: 'Autonomous cyber craft patrolling high sky lanes. Engages when you fly into its flight path!'
    },
    cyber_gunship: {
      id: 'cyber_gunship',
      name: '霓虹浮空炮艇',
      nameEn: 'Neon Sky Gunship',
      level: 56,
      maxHp: 3260,
      atk: 176,
      speed: 1.24,
      isBoss: false,
      meshKind: 'aircraft',
      bodyColor: 0x2c1b47,
      accentColor: 0xff3b9a,
      scale: 1.25,
      lootItemId: 'cyber_chip',
      essenceDrops: { essence_metal: 1, essence_water: 1, essence_earth: 1 },
      herbDrops: { herb_cyber_cell: 1 },
      gold: 428,
      xp: 2070,
      returnPage: 'oriental-cyberpunk-world.html',
      returnLabel: '返回东方赛博世界',
      returnLabelEn: 'Return to Cyber World',
      desc: '装备高能霓虹激光的重型赛博浮空飞艇！',
      descEn: 'Heavy neon-armored skyship patrolling upper cyberpunk air corridors.'
    },
    cypress_field_stalker: {
      id: 'cypress_field_stalker',
      name: '丝柏麦田魅影',
      nameEn: 'Cypress Wheat Stalker',
      level: 34,
      maxHp: 1650,
      atk: 108,
      speed: 1.12,
      isBoss: false,
      meshKind: 'wolf',
      bodyColor: 0x2b4560,
      accentColor: 0xf4c542,
      scale: 1.05,
      lootItemId: 'drake_scale',
      essenceDrops: { essence_wood: 1, essence_earth: 1 },
      herbDrops: { herb_star_sunflower: 1 },
      gold: 203,
      xp: 930,
      returnPage: 'van-gogh-world.html',
      returnLabel: '返回梵高星空小镇',
      returnLabelEn: 'Return to Van Gogh Town',
      desc: '游荡在梵高小镇外围金黄麦田与丝柏山麓的油彩影狼！',
      descEn: 'Painted shadow wolf prowling outer wheatfields and cypress hills.'
    },
    rhone_water_sprite: {
      id: 'rhone_water_sprite',
      name: '星夜罗讷河灵',
      nameEn: 'Rhône Starlight Sprite',
      level: 36,
      maxHp: 1850,
      atk: 116,
      speed: 1.16,
      isBoss: false,
      meshKind: 'spirit',
      bodyColor: 0x1c4a86,
      accentColor: 0xffd54f,
      scale: 1.1,
      lootItemId: 'drake_scale',
      essenceDrops: { essence_water: 1, essence_wood: 1 },
      herbDrops: { herb_star_sunflower: 1 },
      gold: 225,
      xp: 1035,
      returnPage: 'van-gogh-world.html',
      returnLabel: '返回梵高星空小镇',
      returnLabelEn: 'Return to Van Gogh Town',
      desc: '栖息在罗讷河星光水面上的高阶星夜水灵！',
      descEn: 'Starry water spirit gliding across the outer Rhône River.'
    },
    suburb_ink_fox: {
      id: 'suburb_ink_fox',
      name: '汴京郊野墨狐',
      nameEn: 'Bianjing Suburb Ink Fox',
      level: 44,
      maxHp: 2280,
      atk: 134,
      speed: 1.18,
      isBoss: false,
      meshKind: 'wolf',
      bodyColor: 0x2d3a36,
      accentColor: 0x62d8b4,
      scale: 1.05,
      lootItemId: 'bear_amber',
      essenceDrops: { essence_wood: 1, essence_earth: 1 },
      herbDrops: { herb_bianhe_tea: 1 },
      gold: 278,
      xp: 1290,
      returnPage: 'qingming-shanghe-tu.html',
      returnLabel: '返回清明上河图',
      returnLabelEn: 'Return to Qingming Scroll',
      desc: '出没在汴京城外远郊竹林岸畔的工笔墨狐！',
      descEn: 'Ink-wash fox roaming the outer suburban riverbanks.'
    },
    bianhe_water_spirit: {
      id: 'bianhe_water_spirit',
      name: '汴河水魅',
      nameEn: 'Bianhe River Spirit',
      level: 46,
      maxHp: 2520,
      atk: 144,
      speed: 1.2,
      isBoss: false,
      meshKind: 'spirit',
      bodyColor: 0x2c6b66,
      accentColor: 0xa6f2d4,
      scale: 1.12,
      lootItemId: 'bear_amber',
      essenceDrops: { essence_water: 1, essence_metal: 1 },
      herbDrops: { herb_bianhe_tea: 1 },
      gold: 308,
      xp: 1425,
      returnPage: 'qingming-shanghe-tu.html',
      returnLabel: '返回清明上河图',
      returnLabelEn: 'Return to Qingming Scroll',
      desc: '潜伏于汴河上下游水波间的古卷水灵！',
      descEn: 'Jade-water spirit haunting upstream and downstream Bianhe River.'
    },
    sahara_dune_scorpion: {
      id: 'sahara_dune_scorpion',
      name: '撒哈拉金沙蝎',
      nameEn: 'Sahara Dune Scorpion',
      level: 64,
      maxHp: 3720,
      atk: 196,
      speed: 1.2,
      isBoss: false,
      meshKind: 'crawler',
      bodyColor: 0x8f6734,
      accentColor: 0xffd060,
      scale: 1.1,
      lootItemId: 'beast_crystal',
      essenceDrops: { essence_earth: 1, essence_fire: 1 },
      herbDrops: { herb_giza_lotus: 1 },
      gold: 465,
      xp: 2280,
      returnPage: 'egypt-giza-world.html',
      returnLabel: '返回埃及吉萨世界',
      returnLabelEn: 'Return to Giza Pyramids',
      desc: '潜伏在吉萨外围大沙海中的黄金甲蝎！',
      descEn: 'Armored dune scorpion patrolling the outer Sahara sands.'
    },
    giza_sand_guardian: {
      id: 'giza_sand_guardian',
      name: '吉萨外域沙傀儡',
      nameEn: 'Outer Giza Sand Golem',
      level: 66,
      maxHp: 4050,
      atk: 208,
      speed: 1.15,
      isBoss: false,
      meshKind: 'golem',
      bodyColor: 0xa4804a,
      accentColor: 0x62e2ff,
      scale: 1.18,
      lootItemId: 'beast_crystal',
      essenceDrops: { essence_earth: 1, essence_metal: 1 },
      herbDrops: { herb_giza_lotus: 1 },
      gold: 503,
      xp: 2460,
      returnPage: 'egypt-giza-world.html',
      returnLabel: '返回埃及吉萨世界',
      returnLabelEn: 'Return to Giza Pyramids',
      desc: '镇守吉萨外围荒漠遗迹的高阶星碑沙石傀儡！',
      descEn: 'Ancient sand-stone golem patrolling outer Giza desert ruins.'
    },
    crystal_shore_lynx: {
      id: 'crystal_shore_lynx',
      name: '外滩棱镜妖',
      nameEn: 'Outer Crystal Lynx',
      level: 84,
      maxHp: 5050,
      atk: 262,
      speed: 1.26,
      isBoss: false,
      meshKind: 'wolf',
      bodyColor: 0x5d4b9a,
      accentColor: 0xff80df,
      scale: 1.1,
      lootItemId: 'crystal_prism_core',
      essenceDrops: { essence_metal: 1, essence_wood: 1 },
      herbDrops: { herb_prism_dew: 1 },
      gold: 630,
      xp: 3150,
      returnPage: 'rainbow-crystal-world.html',
      returnLabel: '返回七彩水晶世界',
      returnLabelEn: 'Return to Crystal World',
      desc: '巡游在水晶外滩礁岸边的棱镜灵兽！',
      descEn: 'Prismatic lynx patrolling the outer crystal island shores.'
    },
    prism_sea_serpent: {
      id: 'prism_sea_serpent',
      name: '虹海晶蛟',
      nameEn: 'Prismatic Sea Serpent',
      level: 86,
      maxHp: 5500,
      atk: 278,
      speed: 1.28,
      isBoss: false,
      meshKind: 'spirit',
      bodyColor: 0x2a76b8,
      accentColor: 0x8ef7ff,
      scale: 1.22,
      lootItemId: 'crystal_prism_core',
      essenceDrops: { essence_water: 1, essence_fire: 1 },
      herbDrops: { herb_prism_dew: 1 },
      gold: 690,
      xp: 3420,
      returnPage: 'rainbow-crystal-world.html',
      returnLabel: '返回七彩水晶世界',
      returnLabelEn: 'Return to Crystal World',
      desc: '翻涌于水晶世界外围七彩海域的晶脉海蛟！',
      descEn: 'Luminous sea serpent gliding through the outer crystal sea.'
    }
  };

  const STATUS_EFFECTS = {
    slow: {
      id: 'slow',
      name: '减速',
      nameEn: 'Slowed',
      icon: '❄️',
      color: '#78d8ff',
      atbMult: 0.5,
      defaultSec: 8,
      desc: '行动条充能速度降低 50%',
      descEn: 'ATB charge speed reduced by 50%'
    },
    stun: {
      id: 'stun',
      name: '眩晕',
      nameEn: 'Stunned',
      icon: '💫',
      color: '#ffe066',
      atbMult: 0,
      blocksAllSkills: true,
      defaultSec: 4.5,
      desc: '无法行动且行动条暂停',
      descEn: 'Cannot act and ATB gauge is frozen'
    },
    root: {
      id: 'root',
      name: '定身',
      nameEn: 'Rooted',
      icon: '⛓️',
      color: '#c78cff',
      atbMult: 0.85,
      blocksFlee: true,
      sealedSkills: ['wind-slash', 'gale-storm'],
      defaultSec: 7,
      desc: '无法撤退且近战风刃技能封锁（法术与草药可用）',
      descEn: 'Cannot flee; melee wind skills sealed (spells & herbs allowed)'
    },
    silence: {
      id: 'silence',
      name: '沉默',
      nameEn: 'Silenced',
      icon: '🔇',
      color: '#ff90c0',
      atbMult: 1.0,
      sealedSkills: ['fire-orb', 'thunder-gale'],
      defaultSec: 6,
      minStageTier: 2,
      desc: '高阶灵力法术暂时封锁',
      descEn: 'High-tier spirit spells sealed'
    },
    confusion: {
      id: 'confusion',
      name: '混乱',
      nameEn: 'Confused',
      icon: '🌀',
      color: '#ff9ce6',
      desc: '陷入星月画境幻觉：随机攻击或治疗敌我目标，亦可能发呆跳过一轮。',
      descEn: 'Hallucinating: randomly attacks or heals any side, or skips turn.'
    },
    frenzy: {
      id: 'frenzy',
      name: '疯魔',
      nameEn: 'Frenzied',
      icon: '🔥',
      color: '#ff4d6d',
      desc: '电子心智失控：回合内随机攻击己方阵营目标（包含自己）。',
      descEn: 'AI Mind Hack: uncontrollably attacks a random ally (including self).'
    }
  };

  const BOSS_SKILLS = {
    rift_slow: {
      id: 'rift_slow',
      name: '寒风迟滞',
      nameEn: 'Rift Frost Gale',
      icon: '❄️',
      minStageTier: 1,
      dmgMult: 1.15,
      status: 'slow',
      statusSec: 8,
      cdTurns: 2,
      fxColor: 0x62d8ff,
      log: '刮起凛冽时空寒风，对你施加「减速」(8秒)！',
      logEn: 'unleashed Rift Frost Gale, inflicting Slow (8s)!'
    },
    thunder_stun: {
      id: 'thunder_stun',
      name: '时空震荡',
      nameEn: 'Chrono Shockwave',
      icon: '💫',
      minStageTier: 1,
      dmgMult: 1.25,
      status: 'stun',
      statusSec: 4.5,
      cdTurns: 3,
      fxColor: 0xffe066,
      log: '释放时空雷震，将你震入「眩晕」(4.5秒)！',
      logEn: 'unleashed Chrono Shockwave, Stunning you (4.5s)!'
    },
    time_root: {
      id: 'time_root',
      name: '虚空禁锢',
      nameEn: 'Void Rune Bind',
      icon: '⛓️',
      minStageTier: 1,
      dmgMult: 1.1,
      status: 'root',
      statusSec: 7,
      cdTurns: 3,
      fxColor: 0xb978ff,
      log: '降下紫金符文锁链，对你施加「定身」(7秒)！',
      logEn: 'cast Void Rune Bind, Rooting you in chains (7s)!'
    },
    chrono_silence: {
      id: 'chrono_silence',
      name: '静默裂隙',
      nameEn: 'Rift Silence',
      icon: '🔇',
      minStageTier: 2,
      dmgMult: 1.2,
      status: 'silence',
      statusSec: 6,
      cdTurns: 3,
      fxColor: 0xff78b8,
      log: '展开静默结界，暂时封锁高阶法术(6秒)！',
      logEn: 'cast Rift Silence, sealing high-tier spells (6s)!'
    },
    astral_judgment: {
      id: 'astral_judgment',
      name: '穹霄星裁',
      nameEn: 'Astral Judgment',
      icon: '⚡',
      minStageTier: 2,
      dmgMult: 1.3,
      status: 'stun',
      statusSec: 4,
      cdTurns: 3,
      fxColor: 0x7ad4ff,
      log: '降下九霄星辰圣裁，对你造成重创并震入「眩晕」(4秒)！',
      logEn: 'called down Astral Judgment, Stunning you (4s)!'
    },
    sylvan_entangle: {
      id: 'sylvan_entangle',
      name: '圣藤缠绕·汲取',
      nameEn: 'Sylvan Entangle',
      icon: '🌿',
      minStageTier: 2,
      dmgMult: 1.15,
      status: 'root',
      statusSec: 6.5,
      healPct: 0.08,
      cdTurns: 3,
      fxColor: 0x5ef09c,
      log: '唤出古林荆棘缠绕「定身」(6.5秒)并吸取生命恢复自身气血！',
      logEn: 'summoned thorny vines to Root you (6.5s) and regenerate HP!'
    },
    pyro_meteor: {
      id: 'pyro_meteor',
      name: '地心陨炎爆',
      nameEn: 'Abyssal Meteor',
      icon: '☄️',
      minStageTier: 2,
      dmgMult: 1.42,
      status: 'slow',
      statusSec: 7,
      cdTurns: 2,
      fxColor: 0xff5a22,
      log: '引爆地心炙热陨炎，造成高额伤害并附带「减速」(7秒)！',
      logEn: 'hurled an Abyssal Meteor for massive damage and Slow (7s)!'
    },
    cyber_emp_stun: {
      id: 'cyber_emp_stun',
      name: '量子脉冲震荡',
      nameEn: 'Quantum EMP Shock',
      icon: '⚡',
      minStageTier: 2,
      dmgMult: 1.38,
      status: 'stun',
      statusSec: 4.5,
      cdTurns: 3,
      fxColor: 0x00f5d4,
      log: '发射天枢高压电磁脉冲，重创目标并震入「眩晕」(4.5秒)！',
      logEn: 'fired a Quantum EMP Shockwave, Stunning you (4.5s)!'
    },
    starry_brush_rain: {
      id: 'starry_brush_rain',
      name: '金色颜料漩涡',
      nameEn: 'Golden Swirl Brushstrokes',
      icon: '🌻',
      minStageTier: 2,
      dmgMult: 1.24,
      status: 'slow',
      statusSec: 6,
      cdTurns: 2,
      fxColor: 0xffd24c,
      log: '挥洒旋转星月金粉笔触切磋试炼，令速度暂缓「减速」(6秒)！',
      logEn: 'swirled joyful golden brushstrokes, testing footing with Slow (6s)!'
    },
    qilin_rhythm_wave: {
      id: 'qilin_rhythm_wave',
      name: '晨钟暮鼓节律',
      nameEn: 'Dawn Bell & Dusk Drum Wave',
      icon: '🔔',
      minStageTier: 2,
      dmgMult: 1.26,
      status: 'silence',
      statusSec: 6,
      cdTurns: 3,
      fxColor: 0x52c4a0,
      log: '奏响汴河晨钟暮鼓，考校心静定力「沉默」(6秒)！',
      logEn: 'sounded the Song Scroll chime, quieting active skills with Silence (6s)!'
    },
    golden_ratio_pulse: {
      id: 'golden_ratio_pulse',
      name: '0.618 星碑共鸣',
      nameEn: 'Golden Ratio Pulse',
      icon: '📐',
      minStageTier: 2,
      dmgMult: 1.32,
      status: 'stun',
      statusSec: 4.5,
      cdTurns: 3,
      fxColor: 0x62e2ff,
      log: '激发吉萨黄金分割星光冲击波，震慑思绪「眩晕」(4.5秒)！',
      logEn: 'channeled a 0.618 Star-Stele Pulse, Stunning you (4.5s)!'
    },
    prism_focus_beam: {
      id: 'prism_focus_beam',
      name: '七彩专注棱光',
      nameEn: 'Sevenfold Prism Beam',
      icon: '💎',
      minStageTier: 2,
      dmgMult: 1.35,
      status: 'slow',
      statusSec: 7,
      cdTurns: 3,
      fxColor: 0xb87cff,
      log: '折射七彩脉轮心流光束，考验稳健步伐「减速」(7秒)！',
      logEn: 'refracted a Sevenfold Focus Beam, testing steady pace with Slow (7s)!'
    },
    compute_override: {
      id: 'compute_override',
      name: '思维代管 · 算力洪流',
      nameEn: 'Compute Override Flood',
      icon: '🧮',
      minStageTier: 2,
      dmgMult: 1.45,
      status: 'silence',
      statusSec: 7,
      cdTurns: 3,
      fxColor: 0x00f5d4,
      log: '倾泻闭源算力洪流试图接管判断，封锁法术「沉默」(7秒)！',
      logEn: 'unleashed a closed-source Compute Flood trying to Silence your skills (7s)!'
    },
    dopamine_daze: {
      id: 'dopamine_daze',
      name: '多巴胺幻乐眩晕',
      nameEn: 'Dopamine Dream Daze',
      icon: '🎭',
      minStageTier: 2,
      dmgMult: 1.38,
      status: 'stun',
      statusSec: 5,
      cdTurns: 3,
      fxColor: 0xff62c8,
      log: '释放高刺激虚拟幻梦声浪，诱发「眩晕」(5秒)！',
      logEn: 'projected high-stimulus dream illusions, inflicting Stun (5s)!'
    },
    iron_curtain_root: {
      id: 'iron_curtain_root',
      name: '隔离铁幕定身',
      nameEn: 'Iron Curtain Lockdown',
      icon: '⛓️',
      minStageTier: 2,
      dmgMult: 1.4,
      status: 'root',
      statusSec: 6,
      cdTurns: 3,
      fxColor: 0x45c49e,
      log: '降下重型隔离铁壳束缚目标，造成「定身」(6秒)！',
      logEn: 'dropped a quarantine exoskeleton cage, inflicting Root (6s)!'
    }
  };

  const MINIONS = {
    boarlet: {
      id: 'boarlet',
      name: '林间小野猪',
      nameEn: 'Forest Boarlet',
      level: 3,
      maxHp: 65,
      atk: 11,
      speed: 1.15,
      meshKind: 'beast',
      bodyColor: 0x7c573f,
      accentColor: 0xebd8b8,
      scale: 0.68,
      gold: 14,
      xp: 36
    },
    wolf_packmate: {
      id: 'wolf_packmate',
      name: '苍风野狼',
      nameEn: 'Gale Wolf',
      level: 3,
      maxHp: 80,
      atk: 14,
      speed: 1.28,
      meshKind: 'beast',
      bodyColor: 0x788aa3,
      accentColor: 0xe6f0fc,
      scale: 0.84,
      gold: 20,
      xp: 48
    },
    forest_imp: {
      id: 'forest_imp',
      name: '林间小鬼',
      nameEn: 'Forest Imp',
      level: 5,
      maxHp: 90,
      atk: 15,
      speed: 1.22,
      meshKind: 'imp',
      bodyColor: 0x5c4785,
      accentColor: 0xffd25a,
      scale: 0.82,
      gold: 24,
      xp: 60
    },
    mist_wisp: {
      id: 'mist_wisp',
      name: '迷雾灵鬼',
      nameEn: 'Mist Sprite',
      level: 4,
      maxHp: 75,
      atk: 13,
      speed: 1.24,
      meshKind: 'imp',
      bodyColor: 0x3b8a9c,
      accentColor: 0x9ef8ff,
      scale: 0.78,
      gold: 20,
      xp: 54
    },
    rift_wisp: {
      id: 'rift_wisp',
      name: '裂隙灵影',
      nameEn: 'Rift Wisp',
      level: 6,
      maxHp: 220,
      atk: 24,
      speed: 1.1,
      meshKind: 'imp',
      bodyColor: 0x56398f,
      accentColor: 0xffd268,
      scale: 0.9,
      gold: 35,
      xp: 150
    },
    celestial_wisp: {
      id: 'celestial_wisp',
      name: '星辉天侍',
      nameEn: 'Astral Sentinel',
      level: 94,
      maxHp: 3500,
      atk: 212,
      speed: 1.15,
      meshKind: 'imp',
      bodyColor: 0x4580c2,
      accentColor: 0xffe484,
      scale: 0.92,
      gold: 278,
      xp: 1500
    },
    sylvan_sprite: {
      id: 'sylvan_sprite',
      name: '桃林花灵',
      nameEn: 'Blossom Sprite',
      level: 14,
      maxHp: 350,
      atk: 38,
      speed: 1.22,
      meshKind: 'imp',
      bodyColor: 0x389c66,
      accentColor: 0xffb8db,
      scale: 0.88,
      gold: 54,
      xp: 255
    },
    magma_imp: {
      id: 'magma_imp',
      name: '熔岩火魔',
      nameEn: 'Magma Fiend',
      level: 74,
      maxHp: 2500,
      atk: 162,
      speed: 1.12,
      meshKind: 'imp',
      bodyColor: 0x70261a,
      accentColor: 0xff7b29,
      scale: 0.96,
      gold: 218,
      xp: 1140
    },
    sylvan_elder_wisp: {
      id: 'sylvan_elder_wisp',
      name: '桃林圣花侍',
      nameEn: 'Sylvan Blossom Guard',
      level: 16,
      maxHp: 520,
      atk: 48,
      speed: 1.22,
      meshKind: 'imp',
      bodyColor: 0x389c66,
      accentColor: 0xffb8db,
      scale: 0.94,
      gold: 48,
      xp: 255
    },
    wyrm_guard_wisp: {
      id: 'wyrm_guard_wisp',
      name: '苍穹龙卫灵',
      nameEn: 'Wyrm Guard Wisp',
      level: 24,
      maxHp: 760,
      atk: 64,
      speed: 1.15,
      meshKind: 'imp',
      bodyColor: 0x56398f,
      accentColor: 0xffd268,
      scale: 0.96,
      gold: 60,
      xp: 360
    },
    cyber_overlord_drone: {
      id: 'cyber_overlord_drone',
      name: '天枢护航重机',
      nameEn: 'Overlord Escort Drone',
      level: 54,
      maxHp: 1650,
      atk: 114,
      speed: 1.24,
      meshKind: 'imp',
      bodyColor: 0x1a3458,
      accentColor: 0x00f5d4,
      scale: 0.98,
      gold: 72,
      xp: 495
    },
    pyro_overlord_fiend: {
      id: 'pyro_overlord_fiend',
      name: '炎狱近卫魔',
      nameEn: 'Abyssal Guard Fiend',
      level: 74,
      maxHp: 2280,
      atk: 150,
      speed: 1.16,
      meshKind: 'imp',
      bodyColor: 0x70261a,
      accentColor: 0xff7b29,
      scale: 1.0,
      gold: 84,
      xp: 645
    },
    celestial_arch_wisp: {
      id: 'celestial_arch_wisp',
      name: '九霄金甲天侍',
      nameEn: 'Arch-Astral Sentinel',
      level: 94,
      maxHp: 3100,
      atk: 192,
      speed: 1.2,
      meshKind: 'imp',
      bodyColor: 0x4580c2,
      accentColor: 0xffe484,
      scale: 1.02,
      gold: 99,
      xp: 840
    },
    starry_brush_wisp: {
      id: 'starry_brush_wisp',
      name: '星夜彩羽小灵',
      nameEn: 'Starry Brush Wisp',
      level: 34,
      maxHp: 1040,
      atk: 80,
      speed: 1.2,
      meshKind: 'imp',
      bodyColor: 0x26489c,
      accentColor: 0xffd24c,
      scale: 0.94,
      gold: 63,
      xp: 420
    },
    ink_scroll_sprite: {
      id: 'ink_scroll_sprite',
      name: '丹青墨韵灵侍',
      nameEn: 'Ink Scroll Sprite',
      level: 44,
      maxHp: 1320,
      atk: 96,
      speed: 1.18,
      meshKind: 'imp',
      bodyColor: 0x2b6e60,
      accentColor: 0x9cf0c8,
      scale: 0.96,
      gold: 69,
      xp: 510
    },
    sand_cipher_wisp: {
      id: 'sand_cipher_wisp',
      name: '星沙密码守卫灵',
      nameEn: 'Sand Cipher Wisp',
      level: 64,
      maxHp: 1950,
      atk: 130,
      speed: 1.18,
      meshKind: 'imp',
      bodyColor: 0x7c581e,
      accentColor: 0x62e2ff,
      scale: 0.98,
      gold: 81,
      xp: 630
    },
    prism_focus_wisp: {
      id: 'prism_focus_wisp',
      name: '虹光棱镜小灵',
      nameEn: 'Prism Focus Wisp',
      level: 84,
      maxHp: 2650,
      atk: 170,
      speed: 1.22,
      meshKind: 'imp',
      bodyColor: 0x5248b8,
      accentColor: 0x7df9ff,
      scale: 1.0,
      gold: 93,
      xp: 750
    }
  };

  const ENCOUNTER_PACKS = {
    boar: {
      name: '野猪小队',
      nameEn: 'Wild Boar Duo',
      members: ['boar', 'boarlet']
    },
    wolf: {
      name: '苍风狼群',
      nameEn: 'Gale Wolf Pack',
      members: ['wolf', 'wolf_packmate', 'wolf_packmate']
    },
    bear: {
      name: '岩熊首领与小鬼',
      nameEn: 'Rock Bear Boss & Imps',
      members: ['bear', 'forest_imp', 'forest_imp']
    },
    stag: {
      name: '迷雾鹿灵阵',
      nameEn: 'Mist Stag & Sprites',
      members: ['stag', 'mist_wisp', 'mist_wisp']
    },
    portal_warden: {
      name: '时空隧道中级大Boss军团',
      nameEn: 'Time Portal Mid-Boss Guard',
      isMidBossPack: true,
      stageTier: 1,
      members: ['portal_warden', 'rift_wisp', 'rift_wisp']
    },
    celestial_guardian: {
      name: '九霄天宫圣殿军团',
      nameEn: 'Celestial Sanctuary Guard',
      isMidBossPack: true,
      stageTier: 2,
      members: ['celestial_guardian', 'celestial_arch_wisp', 'celestial_arch_wisp']
    },
    sylvan_guardian: {
      name: '古林圣灵花阵',
      nameEn: 'Sylvan Blossom Guard',
      isMidBossPack: true,
      stageTier: 2,
      members: ['sylvan_guardian', 'sylvan_elder_wisp', 'sylvan_elder_wisp']
    },
    pyro_overlord: {
      name: '地心炽焰魔军',
      nameEn: 'Abyssal Magma Legion',
      isMidBossPack: true,
      stageTier: 2,
      members: ['pyro_overlord', 'pyro_overlord_fiend', 'pyro_overlord_fiend']
    },
    dragon_master_boss: {
      name: '苍穹古龙军团',
      nameEn: 'Grand Dragon Legion',
      isMidBossPack: true,
      stageTier: 2,
      members: ['dragon_master_boss', 'wyrm_guard_wisp', 'wyrm_guard_wisp']
    },
    cyber_overlord: {
      name: '天枢机皇空中舰队',
      nameEn: 'Cyber Overlord Armada',
      isMidBossPack: true,
      stageTier: 2,
      members: ['cyber_overlord', 'cyber_overlord_drone', 'cyber_overlord_drone']
    },
    vangogh_sunflower_spirit: {
      name: '星月向日葵友切阵',
      nameEn: 'Starry Sunflower Showcase',
      isMidBossPack: true,
      stageTier: 2,
      members: ['vangogh_sunflower_spirit', 'starry_brush_wisp', 'starry_brush_wisp']
    },
    qingming_qilin_guardian: {
      name: '汴河青麟四时阵',
      nameEn: 'Bianhe Scroll Harmony Guard',
      isMidBossPack: true,
      stageTier: 2,
      members: ['qingming_qilin_guardian', 'ink_scroll_sprite', 'ink_scroll_sprite']
    },
    egypt_spirit_guardian: {
      name: '吉萨黄金星碑阵',
      nameEn: 'Giza Astral Star-Stele Guard',
      isMidBossPack: true,
      stageTier: 2,
      members: ['egypt_spirit_guardian', 'sand_cipher_wisp', 'sand_cipher_wisp']
    },
    crystal_chakra_guardian: {
      name: '七彩脉轮心流阵',
      nameEn: 'Seven-Chakra Prism Guard',
      isMidBossPack: true,
      stageTier: 2,
      members: ['crystal_chakra_guardian', 'prism_focus_wisp', 'prism_focus_wisp']
    },
    cyber_finale_darry: {
      name: '末日地堡 · 算力先知 达里·奥尔特 (Lv.120)',
      nameEn: 'Doomsday Bunker · Darry Aurt (Lv.120)',
      isMidBossPack: true,
      stageTier: 2,
      members: ['cyber_finale_darry']
    },
    cyber_finale_duo: {
      name: '末日地堡 · 幻乐造梦主 & 铁壳永生者 (Lv.110 ×2)',
      nameEn: 'Doomsday Bunker · Morpheus Jin & Victor Krall (Lv.110 ×2)',
      isMidBossPack: true,
      stageTier: 2,
      members: ['cyber_finale_morpheus', 'cyber_finale_victor']
    },
    cyber_finale_trio: {
      name: '重返赛博 · 末日地堡三巨头终极战',
      nameEn: 'Cyber Finale · Bunker Oligarch Trio',
      isMidBossPack: true,
      stageTier: 2,
      members: ['cyber_finale_darry', 'cyber_finale_morpheus', 'cyber_finale_victor']
    },
    cyber_finale_morpheus: {
      name: '末日地堡 · 幻乐造梦主 & 铁壳永生者 (Lv.110 ×2)',
      nameEn: 'Doomsday Bunker · Morpheus Jin & Victor Krall (Lv.110 ×2)',
      isMidBossPack: true,
      stageTier: 2,
      members: ['cyber_finale_morpheus', 'cyber_finale_victor']
    },
    cyber_finale_victor: {
      name: '末日地堡 · 铁壳永生者 & 幻乐造梦主 (Lv.110 ×2)',
      nameEn: 'Doomsday Bunker · Victor Krall & Morpheus Jin (Lv.110 ×2)',
      isMidBossPack: true,
      stageTier: 2,
      members: ['cyber_finale_morpheus', 'cyber_finale_victor']
    },
    cloud_guard: {
      name: '云海天兵巡逻队',
      nameEn: 'Cloud Terrace Patrol',
      members: ['cloud_guard', 'jade_crane']
    },
    jade_crane: {
      name: '碧霄双鹤阵',
      nameEn: 'Astral Crane Duo',
      members: ['jade_crane', 'celestial_wisp']
    },
    peach_mountain_ape: {
      name: '桃山灵猿群',
      nameEn: 'Peach Ridge Troop',
      members: ['peach_mountain_ape', 'petal_fox']
    },
    petal_fox: {
      name: '山林花影妖阵',
      nameEn: 'Blossom Ridge Foxes',
      members: ['petal_fox', 'sylvan_sprite']
    },
    stream_water_spirit: {
      name: '桃溪水魅阵',
      nameEn: 'Stream Spirit Pair',
      members: ['stream_water_spirit', 'mist_wisp']
    },
    lotus_koi_fiend: {
      name: '红莲水灵群',
      nameEn: 'Crimson Koi Swarm',
      members: ['lotus_koi_fiend', 'stream_water_spirit']
    },
    plain_drake: {
      name: '原野幼龙小队',
      nameEn: 'Meadow Drake Pack',
      members: ['plain_drake', 'plain_drake']
    },
    wyvern_stalker: {
      name: '旷野双翼龙群',
      nameEn: 'Plains Wyvern Pack',
      members: ['wyvern_stalker', 'plain_drake']
    },
    mars_rock_crawler: {
      name: '赤岩沙蝎群',
      nameEn: 'Red Ridge Swarm',
      members: ['mars_rock_crawler', 'mars_rock_crawler']
    },
    canyon_golem: {
      name: '峡谷炎傀防卫阵',
      nameEn: 'Canyon Magma Guard',
      members: ['canyon_golem', 'magma_imp']
    },
    cyber_drone_interceptor: {
      name: '高空无人机拦截编队',
      nameEn: 'Sky Drone Squadron',
      members: ['cyber_drone_interceptor', 'cyber_drone_interceptor']
    },
    cyber_gunship: {
      name: '霓虹浮空炮艇编队',
      nameEn: 'Neon Skyship Wing',
      members: ['cyber_gunship', 'cyber_drone_interceptor']
    },
    cypress_field_stalker: {
      name: '丝柏麦田魅影群',
      nameEn: 'Cypress Wheat Stalkers',
      members: ['cypress_field_stalker']
    },
    rhone_water_sprite: {
      name: '罗讷河星夜水灵群',
      nameEn: 'Rhône Starlight Sprites',
      members: ['rhone_water_sprite', 'cypress_field_stalker']
    },
    suburb_ink_fox: {
      name: '汴京郊野墨狐群',
      nameEn: 'Suburb Ink Foxes',
      members: ['suburb_ink_fox']
    },
    bianhe_water_spirit: {
      name: '汴河水魅群',
      nameEn: 'Bianhe River Spirits',
      members: ['bianhe_water_spirit', 'suburb_ink_fox']
    },
    sahara_dune_scorpion: {
      name: '撒哈拉金沙蝎群',
      nameEn: 'Sahara Dune Scorpions',
      members: ['sahara_dune_scorpion']
    },
    giza_sand_guardian: {
      name: '吉萨外域沙傀儡群',
      nameEn: 'Outer Giza Sand Golems',
      members: ['giza_sand_guardian', 'sahara_dune_scorpion']
    },
    crystal_shore_lynx: {
      name: '外滩棱镜妖群',
      nameEn: 'Outer Crystal Lynxes',
      members: ['crystal_shore_lynx']
    },
    prism_sea_serpent: {
      name: '虹海晶蛟群',
      nameEn: 'Prismatic Sea Serpents',
      members: ['prism_sea_serpent', 'crystal_shore_lynx']
    }
  };

  const BEAST_SPAWNS = [
    { instanceId: 'beast_ne_boar', beastId: 'boar', x: 76, z: -54, patrolRadius: 7.5, speed: 0.55 },
    { instanceId: 'beast_se_wolf', beastId: 'wolf', x: 78, z: 56, patrolRadius: 9.0, speed: 0.65 },
    { instanceId: 'beast_sw_bear', beastId: 'bear', x: -76, z: 58, patrolRadius: 7.0, speed: 0.42 },
    { instanceId: 'beast_n_stag', beastId: 'stag', x: 46, z: -86, patrolRadius: 8.5, speed: 0.58 },
    { instanceId: 'boss_portal_warden', beastId: 'portal_warden', x: -78, z: -52, patrolRadius: 2.6, speed: 0.38, aggroRadius: 10.5, maxClears: 3, portalUnlockDays: 3, cooldownMs: 180000 }
  ];

  const FIVE_ELEMENTS = [
    { id: 'metal', itemId: 'essence_metal', icon: '🪙', name: '金', nameEn: 'Metal', color: '#f5b841' },
    { id: 'wood', itemId: 'essence_wood', icon: '🌿', name: '木', nameEn: 'Wood', color: '#45b872' },
    { id: 'water', itemId: 'essence_water', icon: '💧', name: '水', nameEn: 'Water', color: '#44a8eb' },
    { id: 'fire', itemId: 'essence_fire', icon: '🔥', name: '火', nameEn: 'Fire', color: '#eb5842' },
    { id: 'earth', itemId: 'essence_earth', icon: '🪨', name: '土', nameEn: 'Earth', color: '#b5844c' }
  ];

  const SKILL_UPGRADES = {
    'wind-slash': {
      id: 'wind-slash',
      name: '疾风斩',
      nameEn: 'Wind Slash',
      icon: '🌪️',
      maxLevel: 5,
      baseGold: 45,
      materialIds: ['beast_crystal', 'essence_wood'],
      dmgPctPerLv: 15,
      cdReducePerLv: 0,
      baseCd: 0,
      minCd: 0
    },
    'gale-storm': {
      id: 'gale-storm',
      name: '旋风乱舞',
      nameEn: 'Gale Storm',
      icon: '🌀',
      maxLevel: 5,
      baseGold: 60,
      materialIds: ['wolf_pelt', 'essence_metal'],
      dmgPctPerLv: 15,
      cdReducePerLv: 1,
      baseCd: 8,
      minCd: 4
    },
    'fire-orb': {
      id: 'fire-orb',
      name: '烈焰火球',
      nameEn: 'Fire Orb',
      icon: '🔥',
      maxLevel: 5,
      baseGold: 70,
      materialIds: ['petal_essence', 'essence_fire'],
      dmgPctPerLv: 15,
      cdReducePerLv: 0.75,
      baseCd: 6,
      minCd: 3
    },
    'thunder-gale': {
      id: 'thunder-gale',
      name: '风雷怒击',
      nameEn: 'Thunder Gale',
      icon: '⚡',
      maxLevel: 5,
      baseGold: 90,
      materialIds: ['stag_antler', 'essence_water'],
      dmgPctPerLv: 18,
      cdReducePerLv: 1.2,
      baseCd: 12,
      minCd: 6
    },
    'starfall-breaker': {
      id: 'starfall-breaker',
      name: '星陨破空击',
      nameEn: 'Starfall Breaker',
      icon: '☄️',
      maxLevel: 5,
      baseGold: 95,
      materialIds: ['drake_scale', 'essence_metal'],
      dmgPctPerLv: 16,
      cdReducePerLv: 1.0,
      baseCd: 10,
      minCd: 5
    },
    'herb-heal': {
      id: 'herb-heal',
      name: '草药治愈',
      nameEn: 'Herb Heal',
      icon: '🌿',
      maxLevel: 5,
      baseGold: 55,
      materialIds: ['beast_crystal', 'essence_earth'],
      healPctPerLv: 18,
      cdReducePerLv: 0,
      baseCd: 0,
      minCd: 0
    },
    'dragon-mend': {
      id: 'dragon-mend',
      name: '龙息愈合',
      nameEn: 'Dragonbreath Mend',
      icon: '💚',
      maxLevel: 5,
      baseGold: 85,
      materialIds: ['rift_core', 'essence_wood'],
      healPctPerLv: 25,
      cdReducePerLv: 0.8,
      baseCd: 8,
      minCd: 4
    },
    'artistic-heart': {
      id: 'artistic-heart',
      name: '艺术人心',
      nameEn: 'Artistic Heart',
      icon: '🎨',
      maxLevel: 5,
      baseGold: 95,
      materialIds: ['vangogh_brush_relic', 'essence_fire'],
      dmgPctPerLv: 16,
      cdReducePerLv: 1.0,
      baseCd: 12,
      minCd: 7
    },
    'cyber-mind': {
      id: 'cyber-mind',
      name: '电子机心',
      nameEn: 'Cyber Mind',
      icon: '⚡',
      maxLevel: 5,
      baseGold: 110,
      materialIds: ['cyber_core', 'essence_metal'],
      dmgPctPerLv: 16,
      cdReducePerLv: 1.0,
      baseCd: 11,
      minCd: 6
    }
  };

  const BOSS_CORES_CONFIG = {
    dragon: {
      clanId: 'dragon',
      name: '龙族',
      nameEn: 'Dragon Clan',
      icon: '🐉',
      coreId: 'rift_core',
      crystalId: 'crystal_dragon',
      setId: 'dragon_rift',
      transmuteGold: 60,
      forgeGold: 120,
      relicIds: ['wp_rift_blade', 'top_chrono_aegis', 'pants_rift_greaves', 'boot_rift_treads', 'fly_rift_wings', 'acc_chrono_halo']
    },
    celestial: {
      clanId: 'celestial',
      name: '天族',
      nameEn: 'Celestial Clan',
      icon: '🪽',
      coreId: 'celestial_core',
      crystalId: 'crystal_celestial',
      setId: 'celestial_ward',
      transmuteGold: 80,
      forgeGold: 160,
      relicIds: ['wp_celestial_halberd', 'top_celestial_aegis', 'pants_celestial_greaves', 'boot_celestial_treads', 'fly_celestial_wings', 'acc_celestial_halo']
    },
    elf: {
      clanId: 'elf',
      name: '精灵族',
      nameEn: 'Sylvan Elf Clan',
      icon: '🌿',
      coreId: 'sylvan_core',
      crystalId: 'crystal_elf',
      setId: 'elf_sylvan',
      transmuteGold: 80,
      forgeGold: 160,
      relicIds: ['wp_sylvan_staff', 'top_sylvan_vestment', 'pants_sylvan_leggings', 'boot_sylvan_striders', 'fly_sylvan_wings', 'acc_sylvan_circlet']
    },
    pyro: {
      clanId: 'pyro',
      name: '炽焰族',
      nameEn: 'Pyro Clan',
      icon: '🔥',
      coreId: 'pyro_core',
      crystalId: 'crystal_pyro',
      setId: 'pyro_abyss',
      transmuteGold: 90,
      forgeGold: 180,
      relicIds: ['wp_pyro_greatsword', 'top_pyro_plate', 'pants_pyro_greaves', 'boot_pyro_treads', 'fly_pyro_wings', 'acc_pyro_crown']
    },
    crystal_energy: {
      clanId: 'crystal_energy', name: '水晶核能', nameEn: 'Crystal Energy', icon: '💠',
      coreId: 'crystal_core', crystalId: 'crystal_energy', setId: 'crystal_energy',
      transmuteGold: null, forgeGold: 220, missingOnly: true,
      relicIds: [
        'crystal_energy_accessory', 'crystal_energy_top', 'crystal_energy_weapon',
        'crystal_energy_boots', 'crystal_energy_pants', 'crystal_energy_flyer'
      ]
    }
  };

  function resolveMistakeHint(prog, currentQObj, isEn, fallbackStages = []) {
    if (!prog) return '';
    const CJK_RE = /[\u4e00-\u9fff]/;
    const DEFAULT_EN = 'Good try—take a moment to review the clue carefully and test another idea after the freeze!';
    const DEFAULT_ZH = '勇敢试错很棒！先别急着找答案，结合提示换个思路再想想吧！';
    const candidates = [currentQObj, ...(Array.isArray(fallbackStages) ? fallbackStages : [])].filter(Boolean);
    const hasAnyHint = Boolean(prog.lastMistakeHintZh || prog.lastMistakeHintEn || prog.lastMistakeHint);

    if (isEn) {
      const storedEn = String(prog.lastMistakeHintEn || '').trim();
      if (storedEn && !CJK_RE.test(storedEn)) return storedEn;
      if (Number.isInteger(prog.lastMistakePickedIndex) && prog.lastMistakePickedIndex >= 0) {
        const byIdx = currentQObj && Array.isArray(currentQObj.wrongHintsEn)
          ? String(currentQObj.wrongHintsEn[prog.lastMistakePickedIndex] || '').trim()
          : '';
        if (byIdx && !CJK_RE.test(byIdx)) return byIdx;
      }
      const rawZh = String(prog.lastMistakeHintZh || prog.lastMistakeHint || '').trim();
      if (rawZh) {
        for (const q of candidates) {
          const zhArr = Array.isArray(q.wrongHints) ? q.wrongHints : [];
          const enArr = Array.isArray(q.wrongHintsEn) ? q.wrongHintsEn : [];
          const i = zhArr.findIndex((h) => String(h || '').trim() === rawZh);
          if (i >= 0 && enArr[i] && !CJK_RE.test(String(enArr[i]))) {
            return String(enArr[i]).trim();
          }
        }
      }
      const rawLegacy = String(prog.lastMistakeHint || '').trim();
      if (rawLegacy && !CJK_RE.test(rawLegacy)) return rawLegacy;
      return hasAnyHint ? DEFAULT_EN : '';
    }

    const storedZh = String(prog.lastMistakeHintZh || '').trim();
    if (storedZh && CJK_RE.test(storedZh)) return storedZh;
    if (Number.isInteger(prog.lastMistakePickedIndex) && prog.lastMistakePickedIndex >= 0) {
      const byIdxZh = currentQObj && Array.isArray(currentQObj.wrongHints)
        ? String(currentQObj.wrongHints[prog.lastMistakePickedIndex] || '').trim()
        : '';
      if (byIdxZh && CJK_RE.test(byIdxZh)) return byIdxZh;
    }
    const rawEn = String(prog.lastMistakeHintEn || prog.lastMistakeHint || '').trim();
    if (rawEn) {
      for (const q of candidates) {
        const zhArr = Array.isArray(q.wrongHints) ? q.wrongHints : [];
        const enArr = Array.isArray(q.wrongHintsEn) ? q.wrongHintsEn : [];
        const i = enArr.findIndex((h) => String(h || '').trim() === rawEn);
        if (i >= 0 && zhArr[i] && CJK_RE.test(String(zhArr[i]))) {
          return String(zhArr[i]).trim();
        }
      }
    }
    const rawLegacyZh = String(prog.lastMistakeHint || '').trim();
    if (rawLegacyZh && CJK_RE.test(rawLegacyZh)) return rawLegacyZh;
    return hasAnyHint ? DEFAULT_ZH : '';
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.I18N = {
    initLang,
    resolveWorldLang: () => initLang(),
    getLang,
    setLang,
    toggleLang,
    withLang,
    pick,
    subscribe,
    resolveMistakeHint,
    applyLoaderLocalization: applyInstantLoaderLocalization
  };
  global.GHIBLI_RPG.NAV = {
    WORLD_PAGES,
    BATTLE_PAGES,
    getBattlePage,
    sanitizeWorldFile,
    getCurrentWorldFile,
    resolveReturnWorld,
    withReturn,
    getReturnInfo,
    saveWorldPosition,
    peekWorldPosition,
    consumeWorldPosition,
    clearWorldPosition,
    shouldSkipLoadingScreen,
    applyInstantLoaderSuppression,
    mountFocusHeroButton
  };
  const COMPASS_LABELS = [
    { zh: '正北', en: 'North (N)' },
    { zh: '东北', en: 'Northeast (NE)' },
    { zh: '正东', en: 'East (E)' },
    { zh: '东南', en: 'Southeast (SE)' },
    { zh: '正南', en: 'South (S)' },
    { zh: '西南', en: 'Southwest (SW)' },
    { zh: '正西', en: 'West (W)' },
    { zh: '西北', en: 'Northwest (NW)' }
  ];

  function getCompassDirection(dx, dz, isEn) {
    if (Math.abs(dx) < 0.5 && Math.abs(dz) < 0.5) {
      return isEn ? 'Nearby' : '就在近旁';
    }
    const deg = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
    const idx = Math.round(deg / 45) % 8;
    const entry = COMPASS_LABELS[idx] || COMPASS_LABELS[0];
    return isEn ? entry.en : entry.zh;
  }

  function sortNpcsBySpawn(npcs, spawnPos) {
    const list = Array.isArray(npcs) ? [...npcs] : [];
    const sp = spawnPos || { x: 0, z: 0 };
    return list.sort((a, b) =>
      Math.hypot((Number(a.x) || 0) - sp.x, (Number(a.z) || 0) - sp.z) -
      Math.hypot((Number(b.x) || 0) - sp.x, (Number(b.z) || 0) - sp.z)
    );
  }

  function isNpcTrialDone(npc, store) {
    if (!npc || !store) return false;
    const totalStages = Array.isArray(npc.stages) && npc.stages.length ? npc.stages.length : 1;
    if (typeof store.getNpcProgress === 'function') {
      return Boolean(store.getNpcProgress(npc.id, totalStages).done);
    }
    const st = typeof store.getState === 'function' ? store.getState() : null;
    return Boolean(st && st.completedNpcs && st.completedNpcs[npc.id]);
  }

  function buildGuideVector(target, origin) {
    const o = origin || { x: 0, z: 0 };
    const dx = (Number(target.x) || 0) - (Number(o.x) || 0);
    const dz = (Number(target.z) || 0) - (Number(o.z) || 0);
    return {
      dx,
      dz,
      dist: Math.round(Math.hypot(dx, dz)),
      dirZh: getCompassDirection(dx, dz, false),
      dirEn: getCompassDirection(dx, dz, true)
    };
  }

  function resolveCyberEscapeGuide({ mapId, npcs, fromPos, currentNpc, store, boss, bossDef }) {
    const origin = fromPos || currentNpc || { x: 0, z: 58 };
    const list = Array.isArray(npcs) ? npcs : [];
    const byId = Object.fromEntries(list.filter((n) => n && n.id).map((n) => [n.id, n]));
    const isDone = (id) => {
      if (!store) return false;
      const matched = byId[id];
      if (matched) return isNpcTrialDone(matched, store);
      if (typeof store.isNpcDone === 'function') return Boolean(store.isNpcDone(id));
      const st = typeof store.getState === 'function' ? store.getState() : null;
      return Boolean(st && st.completedNpcs && st.completedNpcs[id]);
    };
    const cs = (store && typeof store.getCyberStory === 'function') ? (store.getCyberStory() || {}) : {};

    // Escape-room progression order: 觉醒社 -> 玄微子 -> 墨匠 -> 阿哲 -> 密盒/图书馆 -> 零号机皇
    if (mapId === 'hongyadong' || Boolean(byId.npc_hyd_mo)) {
      if (!isDone('npc_hyd_mo') && byId.npc_hyd_mo) {
        const vec = buildGuideVector(byId.npc_hyd_mo, origin);
        return Object.assign({
          kind: 'npc',
          npc: byId.npc_hyd_mo,
          orderNum: 3,
          totalNpcs: 4,
          isEscapeOrder: true
        }, vec);
      }
      const retPortalTarget = {
        x: 106,
        z: -11.5,
        name: '回城隧道 → 托利托大学街「阿哲」',
        nameEn: 'Return Portal → Ah-Zhe on University Ave',
        role: '第四站 · 大学街机器人商店',
        roleEn: 'Stop 4 · University Ave Robot Shop',
        locationHint: '沿滨江路一直往正东走到尽头 (106, -11.5) 穿过回城隧道返回托利托，前往大学街 (-20, 18) 找阿哲',
        locationHintEn: 'Follow Riverside Road all the way east to (106, -11.5) for the return portal, then visit Ah-Zhe at (-20, 18)'
      };
      return Object.assign({
        kind: 'story_step',
        target: retPortalTarget,
        orderNum: 4,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(retPortalTarget, origin));
    }

    if (!isDone('npc_cyb_youth_duo') && byId.npc_cyb_youth_duo) {
      return Object.assign({
        kind: 'npc',
        npc: byId.npc_cyb_youth_duo,
        orderNum: 1,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(byId.npc_cyb_youth_duo, origin));
    }
    if (!isDone('npc_cyb_xuanweizi') && byId.npc_cyb_xuanweizi) {
      return Object.assign({
        kind: 'npc',
        npc: byId.npc_cyb_xuanweizi,
        orderNum: 2,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(byId.npc_cyb_xuanweizi, origin));
    }
    if (!isDone('npc_hyd_mo') && !cs.hasMoKey) {
      const moTarget = {
        x: 51.8,
        z: -8.6,
        fixedY: 38.0,
        name: '洪崖洞通道 · 桥洞匠师「墨匠」',
        nameEn: 'Hongyadong Portal → Master Mo',
        role: '第三站 · 取回 HH 古铜钥匙',
        roleEn: 'Stop 3 · Retrieve HH Brass Key',
        locationHint: '乘东侧观光电梯至 Y=38m 空中花园，前往玄微子右后方 (51.8, -8.6) 的洪崖洞时空通道拜访墨匠',
        locationHintEn: 'Take East Elevator to Y=38m Sky Garden & enter the Hongyadong Portal behind-right of Xuanweizi (51.8, -8.6)'
      };
      return Object.assign({
        kind: 'story_step',
        target: moTarget,
        orderNum: 3,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(moTarget, origin));
    }
    if (!isDone('npc_cyb_roboshop') && byId.npc_cyb_roboshop) {
      return Object.assign({
        kind: 'npc',
        npc: byId.npc_cyb_roboshop,
        orderNum: 4,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(byId.npc_cyb_roboshop, origin));
    }
    if (!cs.libraryUnlocked && byId.npc_cyb_roboshop) {
      const boxTarget = {
        x: byId.npc_cyb_roboshop.x,
        z: byId.npc_cyb_roboshop.z,
        name: '找阿哲用古铜钥匙开启「祖传密盒」',
        nameEn: 'Unlock Heritage Box with Ah-Zhe',
        role: '密室解密 · 开启大学街密盒',
        roleEn: 'Escape Clue · Open Heritage Box',
        locationHint: '点击阿哲并用墨匠的古铜钥匙开启祖传机器人密盒',
        locationHintEn: 'Speak to Ah-Zhe to open Grandfather’s Heritage Box with Master Mo’s Key'
      };
      return Object.assign({
        kind: 'story_step',
        target: boxTarget,
        orderNum: 4,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(boxTarget, origin));
    }
    if (!cs.libraryDecrypted) {
      const libTarget = {
        x: -28,
        z: 18,
        name: '前 U of T 地下图书馆密码门',
        nameEn: 'Former U of T Underground Library',
        role: '密室解密 · 破解管理员密码',
        roleEn: 'Escape Clue · Library Passcode',
        locationHint: '前往大学街西侧 (-28, 18) 阿哲身旁的蓝色通道破译 4 位管理员密码',
        locationHintEn: 'Head to the glowing blue portal beside Ah-Zhe (-28, 18) to crack the 4-digit passcode'
      };
      return Object.assign({
        kind: 'story_step',
        target: libTarget,
        orderNum: 4,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(libTarget, origin));
    }
    if (!cs.hintonMet || !cs.alarmTriggered) {
      const enterLibTarget = {
        x: -28,
        z: 18,
        name: '进入前 U of T 地下图书馆 · 对话教授 AI 影像',
        nameEn: 'Enter Former U of T Library · Prof. Hinton AI',
        role: '密室解密 · 点击或走入阿哲身旁蓝色通道',
        roleEn: 'Escape Clue · Click or Walk Into Portal',
        locationHint: '点击或直接走进阿哲身旁 (-28, 18) 已开启的地下图书馆通道，与 Harry Hinton 教授 AI 影像对话',
        locationHintEn: 'Click or walk into the open portal beside Ah-Zhe (-28, 18) to speak with Prof. Hinton’s AI hologram'
      };
      return Object.assign({
        kind: 'story_step',
        target: enterLibTarget,
        orderNum: 4,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(enterLibTarget, origin));
    }

    if (mapId === 'dragon-masters-world' && store && typeof store.hasTalkedCandyChocoNpc === 'function' && !store.hasTalkedCandyChocoNpc()) {
      const bCleared = Boolean(store.getState && store.getState().bossClears && store.getState().bossClears.boss_dragon_master && store.getState().bossClears.boss_dragon_master.count >= 1);
      if (!bCleared) {
        const px = -14.0, pz = 20.0;
        const dx = px - (Number(origin.x) || 0);
        const dz = pz - (Number(origin.z) || 0);
        return {
          kind: 'story_step',
          orderNum: 1,
          totalNpcs: 1,
          target: {
            id: 'dragon_maker_portal',
            name: '糖巧世界 · 金色隧道',
            nameEn: 'Candy-Choco Golden Tunnel',
            role: '前往创客秘境结识向导，解封苍穹古龙',
            roleEn: 'Enter Maker Sanctuary & talk to guide to unseal Boss',
            locationHint: '罗兰城堡左侧 · 军需官与炎翼教官之间',
            locationHintEn: 'Left of Castle, between Quartermaster & Ignis',
            x: px,
            z: pz
          },
          dx,
          dz,
          dist: Math.round(Math.hypot(dx, dz)),
          dirZh: getCompassDirection(dx, dz, false),
          dirEn: getCompassDirection(dx, dz, true)
        };
      }
    }

    if (boss) {
      return Object.assign({
        kind: 'boss',
        boss,
        bossDef: bossDef || null,
        totalNpcs: 4,
        isEscapeOrder: true
      }, buildGuideVector(boss, origin));
    }
    return null;
  }

  function resolveNextGuide({ mapId, npcs, spawnPos, currentNpc, fromPos, store, boss, bossDef }) {
    const list = Array.isArray(npcs) ? npcs : [];
    if (
      mapId === 'oriental-cyberpunk-world' ||
      mapId === 'hongyadong' ||
      list.some((n) => n && (n.id === 'npc_cyb_youth_duo' || n.id === 'npc_hyd_mo'))
    ) {
      return resolveCyberEscapeGuide({ mapId, npcs: list, fromPos, currentNpc, store, boss, bossDef });
    }

    const ordered = sortNpcsBySpawn(list, spawnPos);
    const origin = fromPos || currentNpc || spawnPos || { x: 0, z: 0 };
    const curIdx = currentNpc ? ordered.findIndex((n) => n.id === currentNpc.id) : -1;
    let targetNpc = null;
    if (curIdx >= 0) {
      for (let i = curIdx + 1; i < ordered.length; i++) {
        if (!isNpcTrialDone(ordered[i], store)) {
          targetNpc = ordered[i];
          break;
        }
      }
      if (!targetNpc) {
        for (let i = 0; i < curIdx; i++) {
          if (!isNpcTrialDone(ordered[i], store)) {
            targetNpc = ordered[i];
            break;
          }
        }
      }
    } else {
      targetNpc = ordered.find((n) => !isNpcTrialDone(n, store)) || null;
    }

    if (targetNpc) {
      const dx = (Number(targetNpc.x) || 0) - (Number(origin.x) || 0);
      const dz = (Number(targetNpc.z) || 0) - (Number(origin.z) || 0);
      const orderNum = ordered.findIndex((n) => n.id === targetNpc.id) + 1;
      return {
        kind: 'npc',
        npc: targetNpc,
        orderNum,
        totalNpcs: ordered.length,
        dx,
        dz,
        dist: Math.round(Math.hypot(dx, dz)),
        dirZh: getCompassDirection(dx, dz, false),
        dirEn: getCompassDirection(dx, dz, true)
      };
    }

    if (mapId === 'rainbow-crystal-world' && store && typeof store.getCrystalStory === 'function') {
      const crs = store.getCrystalStory();
      if (!crs.allChakrasLit) {
        const px = 4, pz = 22;
        const dx = px - (Number(origin.x) || 0);
        const dz = pz - (Number(origin.z) || 0);
        return {
          kind: 'story_step',
          orderNum: crs.litChakras,
          totalNpcs: 7,
          target: {
            id: 'crystal_pillar_npc',
            name: `中央水晶柱 · 第 ${crs.litChakras + 1} 脉轮`,
            nameEn: `Central Crystal Pillar · Chakra ${crs.litChakras + 1}`,
            role: '每日点亮一脉轮（呼吸静观）',
            roleEn: 'Daily Breath & Chakra Focus (1/day)',
            locationHint: '七彩晶市广场正中央',
            locationHintEn: 'Center of the Seven-Hue Crystal Bazaar',
            x: px,
            z: pz
          },
          dx,
          dz,
          dist: Math.round(Math.hypot(dx, dz)),
          dirZh: getCompassDirection(dx, dz, false),
          dirEn: getCompassDirection(dx, dz, true)
        };
      }
    }

    if (mapId === 'dragon-masters-world' && store && typeof store.hasTalkedCandyChocoNpc === 'function' && !store.hasTalkedCandyChocoNpc()) {
      const bCleared = Boolean(store.getState && store.getState().bossClears && store.getState().bossClears.boss_dragon_master && store.getState().bossClears.boss_dragon_master.count >= 1);
      if (!bCleared) {
        const px = -14.0, pz = 20.0;
        const dx = px - (Number(origin.x) || 0);
        const dz = pz - (Number(origin.z) || 0);
        return {
          kind: 'story_step',
          orderNum: 1,
          totalNpcs: 1,
          target: {
            id: 'dragon_maker_portal',
            name: '糖巧世界 · 金色隧道',
            nameEn: 'Candy-Choco Golden Tunnel',
            role: '前往创客秘境结识向导，解封苍穹古龙',
            roleEn: 'Enter Maker Sanctuary & talk to guide to unseal Boss',
            locationHint: '罗兰城堡左侧 · 军需官与炎翼教官之间',
            locationHintEn: 'Left of Castle, between Quartermaster & Ignis',
            x: px,
            z: pz
          },
          dx,
          dz,
          dist: Math.round(Math.hypot(dx, dz)),
          dirZh: getCompassDirection(dx, dz, false),
          dirEn: getCompassDirection(dx, dz, true)
        };
      }
    }

    if (boss) {
      const dx = (Number(boss.x) || 0) - (Number(origin.x) || 0);
      const dz = (Number(boss.z) || 0) - (Number(origin.z) || 0);
      return {
        kind: 'boss',
        boss,
        bossDef: bossDef || null,
        totalNpcs: ordered.length,
        dx,
        dz,
        dist: Math.round(Math.hypot(dx, dz)),
        dirZh: getCompassDirection(dx, dz, false),
        dirEn: getCompassDirection(dx, dz, true)
      };
    }
    return null;
  }

  function renderGuideCardHtml(guideInfo, isEn) {
    if (!guideInfo) return '';
    if ((guideInfo.kind === 'npc' && guideInfo.npc) || (guideInfo.kind === 'story_step' && guideInfo.target)) {
      const t = guideInfo.kind === 'story_step' ? guideInfo.target : guideInfo.npc;
      const tName = isEn ? (t.nameEn || t.name) : t.name;
      const tRole = isEn ? (t.roleEn || t.role || '') : (t.role || '');
      const tHint = isEn ? (t.locationHintEn || t.locationHint || '') : (t.locationHint || '');
      const dir = isEn ? guideInfo.dirEn : guideInfo.dirZh;
      const isCrystalPillar = Boolean(guideInfo.kind === 'story_step' && t && t.id === 'crystal_pillar_npc');
      const isDragonMaker = Boolean(guideInfo.kind === 'story_step' && t && t.id === 'dragon_maker_portal');
      const orderTag = isCrystalPillar
        ? (isEn ? `Chakra ${guideInfo.orderNum}/${guideInfo.totalNpcs}` : `七脉轮 · ${guideInfo.orderNum}/${guideInfo.totalNpcs}`)
        : (isDragonMaker
          ? (isEn ? 'Maker Sanctuary' : '创客秘境')
          : (guideInfo.isEscapeOrder
            ? (isEn ? `Escape Order ${guideInfo.orderNum}/${guideInfo.totalNpcs}` : `密室解密顺序 · 第 ${guideInfo.orderNum}/${guideInfo.totalNpcs} 步`)
            : (isEn ? `Mentor ${guideInfo.orderNum}/${guideInfo.totalNpcs}` : `第 ${guideInfo.orderNum}/${guideInfo.totalNpcs} 位导师`)));
      const heading = isCrystalPillar
        ? (isEn ? 'Next Crystal Pillar Awakening' : '下一阶段 · 广场中央水晶柱')
        : (isDragonMaker
          ? (isEn ? 'Next Step · Explore Candy-Choco World' : '下一阶段 · 开启糖巧创客秘境')
          : (guideInfo.isEscapeOrder
            ? (isEn ? 'Next Escape-Room Objective' : '下一解密关键目标')
            : (isEn ? 'Next Mentor Location Guidance' : '下一位导师指引')));
      return `
        <div class="npc-next-guide-card" style="margin-top:10px;padding:11px 13px;border-radius:12px;background:linear-gradient(135deg,#fff8e6,#f4ebd1);border:1.5px solid rgba(201,134,34,0.45);color:#3a2812;font-size:13px;line-height:1.6;">
          <div style="font-weight:900;color:#8a5210;margin-bottom:4px;">🧭 ${heading} · ${orderTag}</div>
          <div>${isEn
            ? `Head <strong>${dir}</strong> (~<strong>${guideInfo.dist}m</strong>) to <strong>${tName}</strong>${tRole ? ` (${tRole})` : ''}.`
            : `请向<strong>${dir}</strong>方向前行约 <strong>${guideInfo.dist} 米</strong>，前往 <strong>${tName}</strong>${tRole ? `（${tRole}）` : ''}。`}</div>
          ${tHint ? `<div style="margin-top:3px;font-weight:700;color:#2b6f4a;">📍 ${tHint} <span style="opacity:0.78;font-weight:600;">(${t.x}, ${t.z})</span></div>` : `<div style="margin-top:3px;opacity:0.8;">📍 (${t.x}, ${t.z})</div>`}
        </div>
      `;
    }
    if (guideInfo.kind === 'boss' && guideInfo.boss) {
      const b = guideInfo.boss;
      const bDef = guideInfo.bossDef || {};
      const bName = isEn ? (bDef.nameEn || bDef.name || 'World Boss') : (bDef.name || '世界守护Boss');
      const bHint = isEn
        ? (b.locationHintEn || bDef.locationHintEn || b.locationHint || bDef.locationHint || '')
        : (b.locationHint || bDef.locationHint || '');
      const dir = isEn ? guideInfo.dirEn : guideInfo.dirZh;
      return `
        <div class="npc-next-guide-card" style="margin-top:10px;padding:11px 13px;border-radius:12px;background:linear-gradient(135deg,#f6f0ff,#ebe1fc);border:1.5px solid rgba(132,92,204,0.45);color:#351c63;font-size:13px;line-height:1.6;">
          <div style="font-weight:900;color:#5a2ca0;margin-bottom:4px;">👑 ${isEn ? 'All Mentors Cleared · Boss Awakened!' : '本域导师已全部完成 · 挑战大Boss！'}</div>
          <div>${isEn
            ? `Head <strong>${dir}</strong> (~<strong>${guideInfo.dist}m</strong>) to challenge <strong>${bName}</strong>.`
            : `请向<strong>${dir}</strong>方向前行约 <strong>${guideInfo.dist} 米</strong>，前往挑战 <strong>${bName}</strong>。`}</div>
          ${bHint ? `<div style="margin-top:3px;font-weight:700;">📍 ${bHint} <span style="opacity:0.78;font-weight:600;">(${b.x}, ${b.z})</span></div>` : `<div style="margin-top:3px;opacity:0.8;">📍 (${b.x}, ${b.z})</div>`}
        </div>
      `;
    }
    return '';
  }

  function renderRadarNextHtml(guideInfo, isEn) {
    if (!guideInfo) return '';
    if (guideInfo.kind === 'story_step' && guideInfo.target) {
      const t = guideInfo.target;
      const tName = isEn ? (t.nameEn || t.name) : t.name;
      const tHint = isEn ? (t.locationHintEn || t.locationHint || '') : (t.locationHint || '');
      const dir = isEn ? guideInfo.dirEn : guideInfo.dirZh;
      if (t.id === 'crystal_pillar_npc') {
        return isEn
          ? `<div style="color:#f5d0fe;">💎 Next Step (${guideInfo.orderNum}/${guideInfo.totalNpcs}): <strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`
          : `<div style="color:#f5d0fe;">💎 脉轮指引 (${guideInfo.orderNum}/${guideInfo.totalNpcs})：<strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`;
      }
      if (t.id === 'dragon_maker_portal') {
        return isEn
          ? `<div style="color:#fde68a;">🍬 Next Step: <strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`
          : `<div style="color:#fde68a;">🍬 创客秘境：<strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`;
      }
      return isEn
        ? `<div style="color:#ffd875;">🔐 Escape Step (${guideInfo.orderNum}/${guideInfo.totalNpcs}): <strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`
        : `<div style="color:#ffd875;">🔐 解密线索 (${guideInfo.orderNum}/${guideInfo.totalNpcs})：<strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`;
    }
    if (guideInfo.kind === 'npc' && guideInfo.npc) {
      const t = guideInfo.npc;
      const tName = isEn ? (t.nameEn || t.name) : t.name;
      const tHint = isEn ? (t.locationHintEn || t.locationHint || '') : (t.locationHint || '');
      const dir = isEn ? guideInfo.dirEn : guideInfo.dirZh;
      if (guideInfo.isEscapeOrder) {
        return isEn
          ? `<div style="color:#ffd875;">🔐 Escape Step (${guideInfo.orderNum}/${guideInfo.totalNpcs}): <strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`
          : `<div style="color:#ffd875;">🔐 解密顺序 (${guideInfo.orderNum}/${guideInfo.totalNpcs})：<strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`;
      }
      return isEn
        ? `<div style="color:#ffd875;">🧭 Next Trial (${guideInfo.orderNum}/${guideInfo.totalNpcs}): <strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`
        : `<div style="color:#ffd875;">🧭 下一位试炼 (${guideInfo.orderNum}/${guideInfo.totalNpcs})：<strong>${tName}</strong> · ${dir} ${guideInfo.dist}m${tHint ? ` · ${tHint}` : ''} (${t.x}, ${t.z})</div>`;
    }
    return '';
  }

  function overlapsY(c, y, height = 1.85) {
    if (!Number.isFinite(y)) return true;
    if (Number.isFinite(c.maxY) && y >= c.maxY - 0.15) return false;
    if (Number.isFinite(c.minY) && (y + height) <= c.minY + 0.15) return false;
    return true;
  }

  function pushFromColliderXZ(px, pz, c, bodyRadius) {
    if (!c) return { x: px, z: pz, hit: false };
    if (c.shape === 'box') {
      const halfW = Number(c.halfW) || 1.0;
      const halfD = Number(c.halfD) || 1.0;
      const rot = Number(c.rotY) || 0;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const dxW = px - (Number(c.x) || 0);
      const dzW = pz - (Number(c.z) || 0);
      // Transform world delta into box local frame (rotate by -rot)
      const lx = dxW * cosR - dzW * sinR;
      const lz = dxW * sinR + dzW * cosR;
      const clx = Math.max(-halfW, Math.min(halfW, lx));
      const clz = Math.max(-halfD, Math.min(halfD, lz));
      if (Math.abs(lx) <= halfW && Math.abs(lz) <= halfD) {
        const penX = halfW - Math.abs(lx);
        const penZ = halfD - Math.abs(lz);
        let nlx = lx;
        let nlz = lz;
        if (penX < penZ) {
          nlx = (lx >= 0 ? 1 : -1) * (halfW + bodyRadius);
        } else {
          nlz = (lz >= 0 ? 1 : -1) * (halfD + bodyRadius);
        }
        return {
          x: (Number(c.x) || 0) + (nlx * cosR + nlz * sinR),
          z: (Number(c.z) || 0) + (-nlx * sinR + nlz * cosR),
          hit: true
        };
      }
      const dx = lx - clx;
      const dz = lz - clz;
      const dSq = dx * dx + dz * dz;
      if (dSq < bodyRadius * bodyRadius) {
        const d = Math.sqrt(dSq);
        const nx = d < 1e-5 ? 1 : dx / d;
        const nz = d < 1e-5 ? 0 : dz / d;
        const nlx = clx + nx * bodyRadius;
        const nlz = clz + nz * bodyRadius;
        return {
          x: (Number(c.x) || 0) + (nlx * cosR + nlz * sinR),
          z: (Number(c.z) || 0) + (-nlx * sinR + nlz * cosR),
          hit: true
        };
      }
      return { x: px, z: pz, hit: false };
    }

    const r = (Number(c.radius) || 1.2) + bodyRadius;
    const dx = px - (Number(c.x) || 0);
    const dz = pz - (Number(c.z) || 0);
    const dSq = dx * dx + dz * dz;
    if (dSq < r * r) {
      const d = Math.sqrt(dSq);
      if (d < 1e-5) {
        return { x: (Number(c.x) || 0) + r, z: Number(c.z) || 0, hit: true };
      }
      const scale = r / d;
      return {
        x: (Number(c.x) || 0) + dx * scale,
        z: (Number(c.z) || 0) + dz * scale,
        hit: true
      };
    }
    return { x: px, z: pz, hit: false };
  }

  function resolveHorizontal(x, z, colliders, opts = {}) {
    const radius = Number.isFinite(opts.radius) ? opts.radius : 0.65;
    const y = Number.isFinite(opts.y) ? opts.y : null;
    const height = Number.isFinite(opts.height) ? opts.height : 1.85;
    const bounds = opts.bounds || null;
    const passes = Math.max(1, Number(opts.passes) || 4);
    const clampVal = (px, pz) => {
      if (!bounds) return { x: px, z: pz };
      const minX = Number.isFinite(bounds.minX) ? bounds.minX : -Infinity;
      const maxX = Number.isFinite(bounds.maxX) ? bounds.maxX : Infinity;
      const minZ = Number.isFinite(bounds.minZ) ? bounds.minZ : -Infinity;
      const maxZ = Number.isFinite(bounds.maxZ) ? bounds.maxZ : Infinity;
      return {
        x: Math.max(minX, Math.min(maxX, px)),
        z: Math.max(minZ, Math.min(maxZ, pz))
      };
    };

    let pt = clampVal(x, z);
    let moved = pt.x !== x || pt.z !== z;
    const list = Array.isArray(colliders) ? colliders : [];
    for (let pass = 0; pass < passes; pass++) {
      let passMoved = false;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (!c || !overlapsY(c, y, height)) continue;
        const res = pushFromColliderXZ(pt.x, pt.z, c, radius);
        if (res.hit) {
          pt = clampVal(res.x, res.z);
          moved = true;
          passMoved = true;
        }
      }
      if (!passMoved) break;
    }
    return { x: pt.x, z: pt.z, moved };
  }

  function isInsideAny(x, z, colliders, opts = {}) {
    const radius = Number.isFinite(opts.radius) ? opts.radius : 0.45;
    const y = Number.isFinite(opts.y) ? opts.y : null;
    const height = Number.isFinite(opts.height) ? opts.height : 1.85;
    const list = Array.isArray(colliders) ? colliders : [];
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (!c || !overlapsY(c, y, height)) continue;
      if (pushFromColliderXZ(x, z, c, radius).hit) return true;
    }
    return false;
  }

  function createPagodaCollider(x, baseY, z, opts = {}) {
    const baseW = Number(opts.baseW) || 10.5;
    const baseD = Number(opts.baseD) || 10.5;
    const floors = Number(opts.floors) || 1;
    const floorH = Number(opts.floorH) || 3.0;
    const rotY = Number(opts.rotY) || 0;
    return {
      shape: 'box',
      x,
      z,
      halfW: (baseW + 3.2) * 0.5,
      halfD: (baseD + 3.2) * 0.5,
      rotY,
      minY: baseY - 1.5,
      maxY: baseY + 1.4 + floors * (floorH + 0.35) + 4.5
    };
  }

  global.GHIBLI_RPG.PHYSICS = {
    overlapsY,
    resolveHorizontal,
    isInsideAny,
    createPagodaCollider
  };

  global.GHIBLI_RPG.GUIDE = {
    getCompassDirection,
    sortNpcsBySpawn,
    resolveNextGuide,
    renderGuideCardHtml,
    renderRadarNextHtml
  };

  const BOSS_LADDER = [
    { tier: 1, worldId: 'ghibli-valley', instanceId: 'boss_portal_warden', beastIds: ['portal_warden'], level: 10 },
    { tier: 2, worldId: 'taohuagu', instanceId: 'boss_sylvan_guardian', beastIds: ['sylvan_guardian'], level: 20 },
    { tier: 3, worldId: 'dragon-masters-world', instanceId: 'boss_dragon_master', beastIds: ['dragon_master_boss'], level: 30 },
    { tier: 4, worldId: 'van-gogh-world', instanceId: 'boss_vangogh_spirit', beastIds: ['vangogh_sunflower_spirit'], level: 40, isBenevolentBoss: true },
    { tier: 5, worldId: 'qingming-shanghe-tu', instanceId: 'boss_qingming_qilin', beastIds: ['qingming_qilin_guardian'], level: 50, isBenevolentBoss: true },
    { tier: 6, worldId: 'oriental-cyberpunk-world', instanceId: 'boss_cyber_overlord', beastIds: ['cyber_overlord'], level: 60 },
    { tier: 7, worldId: 'egypt-giza-world', instanceId: 'boss_egypt_guardian', beastIds: ['egypt_spirit_guardian'], level: 70 },
    { tier: 8, worldId: 'mars-world', instanceId: 'boss_pyro_overlord', beastIds: ['pyro_overlord'], level: 80 },
    { tier: 9, worldId: 'rainbow-crystal-world', instanceId: 'boss_crystal_guardian', beastIds: ['crystal_chakra_guardian'], level: 90, isBenevolentBoss: true },
    { tier: 10, worldId: 'celestial-palace', instanceId: 'boss_celestial_guardian', beastIds: ['celestial_guardian'], level: 100 },
    { tier: 11, worldId: 'oriental-cyberpunk-world', instanceId: 'boss_cyber_finale_trio', beastIds: ['cyber_finale_darry', 'cyber_finale_morpheus', 'cyber_finale_victor'], level: 120, isFinalBoss: true },
    { tier: 12, worldId: 'atlantis-world', instanceId: 'boss_atlantis_echo', beastIds: ['boss_atlantis_echo'], level: 130 },
    { tier: 13, worldId: 'lava-crystal-world', instanceId: 'boss_lava_warden', beastIds: ['boss_lava_warden'], level: 140 },
    { tier: 14, worldId: 'alpha-world', instanceId: 'boss_alpha_starcrown', beastIds: ['boss_alpha_starcrown'], level: 150 }
  ];

  const WILD_CORE_MILESTONE = 8;
  const WILD_CORE_DROP_CHANCE = 0.70;
  const WILD_CORE_PITY_MISSES = 1;
  const WORLD_CORE_DROPS = {
    'ghibli-valley': 'rift_core',
    'dragon-masters-world': 'rift_core',
    'taohuagu': 'sylvan_core',
    'van-gogh-world': 'vangogh_brush_relic',
    'qingming-shanghe-tu': 'sylvan_core',
    'oriental-cyberpunk-world': 'cyber_core',
    'egypt-giza-world': 'pyro_core',
    'mars-world': 'pyro_core',
    'rainbow-crystal-world': 'celestial_core',
    'celestial-palace': 'celestial_core',
    'atlantis-world': 'crystal_core',
    'lava-crystal-world': 'crystal_core',
    'alpha-world': 'crystal_core'
  };

  const HERB_ALCHEMY_RECIPES = [
    {
      id: 'alchemy_t2_peach',
      tier: 2,
      outputId: 'herb_peach_dew',
      outputQty: 2,
      goldCost: 16,
      inputs: [
        { itemId: 'herb_heal', qty: 2 },
        { itemId: 'wolf_pelt', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t3_dragon',
      tier: 3,
      outputId: 'herb_dragon_grass',
      outputQty: 2,
      goldCost: 10,
      inputs: [
        { itemId: 'herb_peach_dew', qty: 1 },
        { itemId: 'petal_essence', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t4_star',
      tier: 4,
      outputId: 'herb_star_sunflower',
      outputQty: 2,
      goldCost: 15,
      inputs: [
        { itemId: 'herb_dragon_grass', qty: 1 },
        { itemId: 'drake_scale', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t5_bianhe',
      tier: 5,
      outputId: 'herb_bianhe_tea',
      outputQty: 2,
      goldCost: 25,
      inputs: [
        { itemId: 'herb_star_sunflower', qty: 1 },
        { itemId: 'bear_amber', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t6_cyber',
      tier: 6,
      outputId: 'herb_cyber_cell',
      outputQty: 2,
      goldCost: 45,
      inputs: [
        { itemId: 'herb_bianhe_tea', qty: 1 },
        { itemId: 'cyber_chip', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t7_giza',
      tier: 7,
      outputId: 'herb_giza_lotus',
      outputQty: 2,
      goldCost: 110,
      inputs: [
        { itemId: 'herb_cyber_cell', qty: 1 },
        { itemId: 'beast_crystal', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t8_magma',
      tier: 8,
      outputId: 'herb_magma_flower',
      outputQty: 2,
      goldCost: 120,
      inputs: [
        { itemId: 'herb_giza_lotus', qty: 1 },
        { itemId: 'mars_shard', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t9_prism',
      tier: 9,
      outputId: 'herb_prism_dew',
      outputQty: 2,
      goldCost: 160,
      inputs: [
        { itemId: 'herb_magma_flower', qty: 1 },
        { itemId: 'crystal_prism_core', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t10_cloud',
      tier: 10,
      outputId: 'herb_cloud_lotus',
      outputQty: 2,
      goldCost: 245,
      inputs: [
        { itemId: 'herb_prism_dew', qty: 1 },
        { itemId: 'cloud_feather', qty: 1 }
      ]
    },
    {
      id: 'alchemy_t11_immortal',
      tier: 11,
      outputId: 'herb_immortal_blossom',
      outputQty: 1,
      goldCost: 18,
      requiresUnlock: 'immortalHerb',
      inputs: [
        { itemId: 'herb_cloud_lotus', qty: 1 },
        { itemId: 'cloud_feather', qty: 1 }
      ]
    }
  ];

  global.GHIBLI_RPG.DATA = {
    SPAWN_POS: { x: 42, z: 18 },
    BOSS_LADDER,
    HERB_ALCHEMY_RECIPES,
    ITEMS,
    WORKSHOP_TOOLS,
    ITEM_COMPARTMENTS,
    NPCS,
    CLUES_BY_ID,
    HERB_SPOTS,
    BEASTS,
    MINIONS,
    ENCOUNTER_PACKS,
    BEAST_SPAWNS,
    STATUS_EFFECTS,
    BOSS_SKILLS,
    FIVE_ELEMENTS,
    SKILL_UPGRADES,
    BOSS_CORES_CONFIG,
    WILD_CORE_MILESTONE,
    WILD_CORE_DROP_CHANCE,
    WILD_CORE_PITY_MISSES,
    WORLD_CORE_DROPS
  };
})(window);
