/*
 * Emi's World · Shared world view options  (game/world-view-options.js)
 *
 * One place for the per-world view rules that every 3D world follows:
 *   1. At most 5 camera presets per world (the rest are hidden).
 *   2. Only two moods — daylight and sunset — picked from the computer's local
 *      clock (daylight 06:00–17:29, sunset otherwise) and re-checked every minute.
 *      A mood button stays for manual switching until the next day/sunset change.
 *   3. Mist / fog buttons are hidden.
 *   4. A "📸 Hero Close-Up" button sits left of "🎯 Focus Hero (C)" while a 3D
 *      character is active (no hotkey).
 *   5. Presets are for looking around only: the camera flies to the world's own
 *      viewpoint and the player never moves. In 3rd person the camera stays at that
 *      view while the character walks, until Focus Hero (C) or Hero Close-Up; in
 *      1st person a movement key or Focus Hero returns to the standing spot.
 *
 * A world hands over its preset data with WorldViewOptions.setPresets(obj); the
 * active character comes from GHIBLI_RPG.WorldHero (set by WorldAvatarController
 * or by the world itself). Include after the other game/ scripts.
 */
(function (global) {
  'use strict';

  const doc = global.document;
  if (!doc) return;
  const RPG = global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  if (RPG.WorldViewOptions) return;

  /*
   * keep:   preset keys to show (max 5), in their existing order.
   * mood:   { type: 'buttons', day, sunset, all } — the world has one button per mood
   *         { type: 'cycle', button, order, start, day, sunset } — one button cycles moods
   * hide:   extra controls to hide (mist / fog).
   * closeUpPreset: a world preset that already frames the character (Valley).
   */
  const CONFIG = {
    'ghibli-valley.html': {
      keep: ['panorama', 'market', 'teahouse', 'bridge', 'village'],
      closeUpPreset: 'character',
      mood: { type: 'cycle', button: '#btn-mood', order: ['summer', 'golden', 'morning'], start: 'summer', day: 'summer', sunset: 'golden' },
      hide: ['#btn-fog']
    },
    'taohuagu.html': {
      keep: ['panorama', 'waterfall', 'pavilion', 'cabins', 'squirrels'],
      mood: { type: 'cycle', button: '#btn-mood', order: ['daylight', 'sunset'], start: 'daylight', day: 'daylight', sunset: 'sunset' },
      hide: ['#btn-fog']
    },
    'dragon-masters-world.html': {
      keep: ['panorama', 'castle', 'lagoon', 'pyramid', 'portal'],
      mood: { type: 'buttons', day: '#btn-dawn', sunset: '#btn-dusk', all: '[data-mood]' }
    },
    'van-gogh-world.html': {
      keep: ['panorama', 'cafe', 'market', 'stairAlley', 'churchHill'],
      mood: { type: 'buttons', day: '#btn-mood-sunflower', sunset: '#btn-mood-twilight', all: '[data-mood]' }
    },
    'qingming-shanghe-tu.html': {
      keep: ['panorama', 'bridge', 'market', 'portal', 'makerPortal'],
      mood: { type: 'buttons', day: '#btn-day', sunset: '#btn-dusk', all: '#btn-day, #btn-dusk' }
    },
    'candy-clay-world.html': {
      keep: ['overview', 'plaza', 'portal', 'playground', 'zoo'],
      mood: { type: 'cycle', button: '#btn-mood', order: ['day', 'sunset', 'night'], start: 'day', day: 'day', sunset: 'sunset' }
    },
    'chocolate-world.html': {
      keep: ['panorama', 'aerospace', 'castle', 'river', 'portal'],
      // This world only has a daylight and an evening (starlight) look.
      mood: { type: 'cycle', button: '#btn-mood', order: ['daylight', 'starlight'], start: 'daylight', day: 'daylight', sunset: 'starlight' },
      hide: ['#btn-fog']
    },
    'oriental-cyberpunk-world.html': {
      keep: ['panorama', 'pagoda', 'imperial', 'street', 'portal'],
      mood: { type: 'buttons', day: '#btn-day', sunset: '#btn-twilight', all: '[data-mood]' }
    },
    'hongyadong.html': {
      // Night-scene world: no mood control to drive.
      keep: ['photo', 'panorama', 'hongya', 'bridge', 'river'],
      hide: ['#btn-fog']
    },
    'egypt-giza-world.html': {
      keep: ['overview', 'sphinx', 'khufu', 'khafre', 'street'],
      mood: { type: 'buttons', day: '#btn-mood-noon', sunset: '#btn-mood-sunset', all: '[data-mood]' }
    },
    'mars-world.html': {
      keep: ['overview', 'pyramid', 'portal', 'lightCity', 'face', 'outpost'],
      mood: { type: 'buttons', day: '#btn-mood-dusk', sunset: '#btn-mood-blueSunset', all: '[data-mood]' }
    },
    'fairy-cloud-castle.html': {
      keep: ['overview', 'hall', 'terrace', 'ballroom', 'bedroom'],
      mood: { type: 'buttons', day: '#btn-mood-golden', sunset: '#btn-mood-rosy', all: '[data-mood]' }
    },
    'forest-magic-cottage.html': {
      keep: ['overview', 'foyer', 'living', 'study', 'garden'],
      mood: { type: 'buttons', day: '#btn-mood-morning', sunset: '#btn-mood-dusk', all: '[data-mood]' }
    },
    'rainbow-crystal-world.html': {
      keep: ['panorama', 'keep', 'market', 'lagoon', 'portal'],
      mood: { type: 'buttons', day: '#btn-azure', sunset: '#btn-rose', all: '[data-mood]' }
    },
    'celestial-palace.html': {
      keep: ['panorama', 'shangqing', 'xuanqing', 'lingshan', 'cangbao'],
      mood: { type: 'buttons', day: '#btn-mood-dawn', sunset: '#btn-mood-violet', all: '[data-mood]' }
    },
    'atlantis-world.html': {
      keep: ['panorama', 'gate', 'reef', 'jelly', 'temple'],
      mood: { type: 'buttons', day: '#btn-mood-day', sunset: '#btn-mood-dusk', all: '[data-mood]' }
    },
    'lava-crystal-world.html': {
      keep: ['panorama', 'town', 'forest', 'forge', 'heart'],
      mood: { type: 'buttons', day: '#btn-mood-day', sunset: '#btn-mood-dusk', all: '[data-mood]' }
    },
    'alpha-world.html': {
      keep: ['panorama', 'village', 'pets', 'training', 'council'],
      mood: { type: 'buttons', day: '#btn-mood-day', sunset: '#btn-mood-dusk', all: '[data-mood]' }
    }
  };

  const file = (() => {
    const NAV = RPG.NAV;
    const f = NAV && typeof NAV.getCurrentWorldFile === 'function' ? NAV.getCurrentWorldFile() : '';
    if (f) return f;
    const raw = decodeURIComponent(String((global.location && global.location.pathname) || '').replace(/\/+$/, '').split('/').pop() || '');
    if (!raw) return '';
    return CONFIG[raw] ? raw : (CONFIG[raw + '.html'] ? raw + '.html' : raw);
  })();
  const cfg = CONFIG[file];
  if (!cfg) return;

  const $ = (sel) => { try { return doc.querySelector(sel); } catch (_) { return null; } };
  const $$ = (sel) => { try { return Array.from(doc.querySelectorAll(sel)); } catch (_) { return []; } };
  const presetKey = (el) => (el && el.dataset) ? (el.dataset.cam || el.dataset.preset || '') : '';
  let synthetic = false; // clicks this module makes on the world's own buttons
  const clickWorld = (el) => {
    if (!el) return;
    synthetic = true;
    try { el.click(); } finally { synthetic = false; }
  };

  function lang() {
    const btn = doc.getElementById('btn-lang');
    const t = btn ? String(btn.textContent || '').trim() : '';
    if (t) return /[一-鿿]/.test(t) ? 'en' : 'zh';
    return /^en/i.test(doc.documentElement.lang || '') ? 'en' : 'zh';
  }

  /* ------------------------------ styles ------------------------------ */
  const st = doc.createElement('style');
  st.id = 'wvo-css';
  st.textContent = `
    .wvo-hidden { display: none !important; }
    #btn-hero-closeup {
      position: fixed;
      right: 160px;
      bottom: 92px;
      z-index: 44;
      appearance: none;
      border: 1px solid rgba(255, 224, 152, 0.56);
      background: linear-gradient(135deg, rgba(22, 34, 54, 0.86), rgba(36, 56, 86, 0.90));
      color: #fff8ea;
      border-radius: 999px;
      padding: 8px 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      transition: transform 0.16s ease, opacity 0.25s ease, filter 0.16s ease;
      white-space: nowrap;
    }
    #btn-hero-closeup:hover { transform: translateY(-2px); filter: brightness(1.1); }
    body.hud-hidden #btn-hero-closeup { opacity: 0 !important; pointer-events: none !important; }
  `;
  (doc.head || doc.documentElement).appendChild(st);

  /* ---------------------- 1 & 3: presets and mist ---------------------- */
  function applyHiding() {
    const keep = new Set(cfg.keep || []);
    for (const el of $$('[data-cam], [data-preset]')) {
      const k = presetKey(el);
      if (!k) continue;
      if (k === cfg.closeUpPreset || (keep.size && !keep.has(k))) el.classList.add('wvo-hidden');
    }
    for (const sel of (cfg.hide || [])) $$(sel).forEach((el) => el.classList.add('wvo-hidden'));
  }

  /* ------------------ 2: daylight / sunset from the clock ------------------ */
  const periodNow = () => {
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    return (h >= 6 && h < 17.5) ? 'day' : 'sunset';
  };
  let moodNow = null;       // 'day' | 'sunset' as last applied
  let autoPeriod = null;    // clock period at the last automatic switch
  let moodToggle = null;    // our toggle (buttons-type worlds)
  let cycleIdx = 0;         // world's current index (cycle-type worlds)

  function setMood(which) {
    const m = cfg.mood;
    if (!m) return;
    if (m.type === 'buttons') {
      clickWorld($(which === 'day' ? m.day : m.sunset));
    } else {
      const btn = $(m.button);
      const target = m.order.indexOf(which === 'day' ? m.day : m.sunset);
      if (!btn || target < 0) return;
      for (let guard = 0; cycleIdx !== target && guard < m.order.length; guard++) {
        clickWorld(btn);
        cycleIdx = (cycleIdx + 1) % m.order.length;
      }
    }
    moodNow = which;
    refreshMoodLabel();
  }

  // A manual pick holds until the clock next crosses between daylight and sunset.
  function manualMood(which) {
    autoPeriod = periodNow();
    setMood(which);
  }

  function refreshMoodLabel() {
    if (!moodToggle || !cfg.mood || cfg.mood.type !== 'buttons') return;
    const src = $(moodNow === 'sunset' ? cfg.mood.sunset : cfg.mood.day);
    const name = src ? String(src.textContent || '').trim() : '';
    moodToggle.textContent = (lang() === 'en' ? 'Mood: ' : '氛围: ') + name;
    moodToggle.title = lang() === 'en' ? 'Daylight / Sunset (follows your local time)' : '白天 / 黄昏（跟随本地时间）';
  }

  function setupMood() {
    const m = cfg.mood;
    if (!m) return;
    if (m.type === 'buttons') {
      const all = $$(m.all);
      if (!all.length) return;
      all.forEach((el) => el.classList.add('wvo-hidden'));
      moodToggle = doc.createElement('button');
      moodToggle.type = 'button';
      moodToggle.id = 'wvo-mood-toggle';
      moodToggle.className = all[0].className.replace(/\bactive\b|\bwvo-hidden\b/g, '').trim() || 'hud-btn';
      all[0].parentNode.insertBefore(moodToggle, all[0]);
      moodToggle.addEventListener('click', () => manualMood((moodNow || periodNow()) === 'day' ? 'sunset' : 'day'));
      // Keep our label in the world's language (the world relabels its own hidden buttons).
      if (typeof MutationObserver !== 'undefined') {
        const mo = new MutationObserver(refreshMoodLabel);
        all.forEach((el) => mo.observe(el, { childList: true, characterData: true, subtree: true }));
      }
    } else {
      cycleIdx = Math.max(0, m.order.indexOf(m.start));
      const btn = $(m.button);
      if (!btn) return;
      // The world's own button stays; a press now only toggles daylight <-> sunset.
      btn.addEventListener('click', (e) => {
        if (synthetic) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        // Next tick: a click() on the same button during its own click dispatch is ignored by the browser.
        const next = (moodNow || periodNow()) === 'day' ? 'sunset' : 'day';
        setTimeout(() => manualMood(next), 0);
      }, true);
      btn.title = lang() === 'en' ? 'Daylight / Sunset (follows your local time)' : '白天 / 黄昏（跟随本地时间）';
    }
  }

  function autoMood() {
    if (!cfg.mood) return;
    const p = periodNow();
    if (p !== autoPeriod) {      // a manual choice lasts until the clock crosses into the other period
      autoPeriod = p;
      setMood(p);
    }
  }

  /* ---------------- 4: Hero Close-Up next to Focus Hero ---------------- */
  let closeBtn = null;
  const hero = () => RPG.WorldHero || null;

  function setupCloseUp() {
    closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.id = 'btn-hero-closeup';
    closeBtn.className = 'hud-layer';
    closeBtn.addEventListener('click', () => {
      closeBtn.blur();
      const h = hero();
      if (h && h.isActive()) h.closeUp();
    });
    doc.body.appendChild(closeBtn);
    refreshCloseUp();
  }

  function refreshCloseUp() {
    if (!closeBtn) return;
    const en = lang() === 'en';
    const label = en ? '📸 Hero Close-Up' : '📸 角色特写';
    if (closeBtn.textContent !== label) closeBtn.textContent = label;
    closeBtn.title = en ? 'Close-up of your character' : '镜头拉近查看角色';
    const h = hero();
    closeBtn.style.display = (h && h.isActive()) ? '' : 'none';
    // Without the unified HUD (Valley), sit just left of the Focus Hero pill.
    if (!doc.getElementById('uhud-br')) {
      const focus = doc.getElementById('btn-focus-hero');
      const r = focus && focus.getBoundingClientRect();
      if (r && r.width) {
        closeBtn.style.right = `${Math.round(global.innerWidth - r.left + 8)}px`;
        closeBtn.style.bottom = `${Math.round(global.innerHeight - r.bottom)}px`;
      }
    }
  }

  /* ------------- 5: presets are for looking around only ------------- */
  // A preset flies the camera to the world's own viewpoint so a new player can tour the map.
  // It never moves the player:
  //  - 3rd person: the camera stays at the preset view while the character walks; only
  //    Focus Hero (C) or Hero Close-Up brings the camera back to the character.
  //  - 1st person: the standing spot is remembered; a movement key or Focus Hero returns there.
  let presets = null;   // kept for worlds that hand them over (not needed for viewing)
  let fpHome = null;    // { pos, target } where the 1st-person player stands
  const NAV_KEYS = /^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Space|Comma|Period)$/;
  const isTyping = (t) => Boolean(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable));

  function heroActive() {
    const h = hero();
    return Boolean(h && h.isActive());
  }

  function returnHome() {
    const h = hero();
    if (!fpHome || !h || !h.camera || !h.controls) { fpHome = null; return false; }
    if (RPG.VoyageRpg) RPG.VoyageRpg.cancelView?.();
    h.camera.position.copy(fpHome.pos);
    h.controls.target.copy(fpHome.target);
    h.controls.update();
    fpHome = null;
    return true;
  }

  function beginView() {
    RPG.EncounterGraceUntil = Date.now() + 4000;
    const h = hero();
    if (!h) return;
    if (h.isActive()) {
      if (typeof h.setCameraDetached === 'function') h.setCameraDetached(true);
    } else if (!fpHome && h.camera && h.controls) {
      fpHome = { pos: h.camera.position.clone(), target: h.controls.target.clone() };
    }
  }
  doc.addEventListener('click', (e) => {
    if (synthetic) return;
    const btn = e.target && e.target.closest && e.target.closest('[data-cam], [data-preset]');
    if (!btn) return;
    const key = presetKey(btn);
    if (!key || key === cfg.closeUpPreset) return;
    beginView();
  }, true);

  // 1st person: leaving the preset view (moving / Focus Hero) returns to the standing spot.
  // Registered before the worlds' own handlers, so it runs first.
  global.addEventListener('keydown', (e) => {
    if (!fpHome || heroActive() || isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey || RPG.VoyageRpg?.busy()) return;
    if (NAV_KEYS.test(e.code || '')) {
      returnHome();
    } else if (e.code === 'KeyC') {
      returnHome();
      e.preventDefault();
      e.stopImmediatePropagation(); // instead of the world's "back to spawn"
    }
  }, true);
  doc.addEventListener('click', (e) => {
    const t = e.target && e.target.closest && e.target.closest('#btn-focus-hero');
    if (!t || !fpHome || heroActive()) return;
    returnHome();
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  // Picking a character while viewing a preset: drop it at the standing spot, not under the preset camera.
  doc.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'avatar-mode-select' && fpHome) returnHome();
  }, true);

  /* -------------------------------- boot -------------------------------- */
  function worldReady() {
    const ls = doc.getElementById('loading-screen');
    if (!ls) return true;
    const cs = global.getComputedStyle(ls);
    return ls.classList.contains('hidden') || cs.display === 'none' || cs.visibility === 'hidden';
  }

  function boot() {
    applyHiding();
    setupMood();
    setupCloseUp();
    setInterval(refreshCloseUp, 400);
    const wait = setInterval(() => {
      if (!worldReady()) return;
      clearInterval(wait);
      autoMood();
      setInterval(autoMood, 60000);
    }, 300);
  }

  RPG.WorldViewOptions = {
    config: cfg,
    setPresets: (obj) => { presets = obj || null; },
    beginView,
    // Where the 1st-person player is standing while a preset view is shown (else null).
    getViewHome: () => ((fpHome && !heroActive()) ? fpHome.pos : null),
    setMood,
    periodNow
  };

  if (doc.body) boot();
  else doc.addEventListener('DOMContentLoaded', boot, { once: true });
})(window);
