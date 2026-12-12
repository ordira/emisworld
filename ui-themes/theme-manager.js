/* ==========================================================================
   Emi's World · UI Theme Manager
   --------------------------------------------------------------------------
   One small, dependency-free script that:
     1. keeps a registry of UI themes (THEMES below — add yours here),
     2. sets <html data-ui-theme="id"> and loads that theme's CSS + fonts,
     3. remembers the choice (localStorage) and honours ?theme=<id>,
     4. renders a tiny 🎨 picker anywhere: UITheme.mountPicker(el).

   Load it early in <head> (synchronously) so the first paint is themed:
     <script src="ui-themes/theme-manager.js"></script>
   game/market-merchant.js loads it automatically on pages that forget.

   Events: window 'ui-theme-change'  (detail: { id, theme })
           fired once the theme's stylesheet is ready.
   ========================================================================== */
(function (global) {
  'use strict';
  if (global.GHIBLI_RPG && global.GHIBLI_RPG.UITheme) return;

  const doc = global.document;
  const STORAGE_KEY = 'amys_world_ui_theme_v1';
  const DEFAULT_ID = 'classic';

  // Folder this script lives in (so CSS paths work from any page).
  const BASE = (function () {
    try {
      const src = (doc.currentScript && doc.currentScript.src) || '';
      if (src) return src.slice(0, src.lastIndexOf('/') + 1);
    } catch (_) {}
    return 'ui-themes/';
  })();

  /* ----------------------------------------------------------------------
     THEME REGISTRY
     - id:      used in data-ui-theme and in the CSS file selectors
     - css:     path relative to this folder
     - fonts:   optional web-font stylesheet (fallback fonts are set in CSS)
     - swatch:  3 colours shown in the picker
     To add a theme: copy themes/_template.css, then add one entry here
     (or call UITheme.register({...}) from any page).
     ---------------------------------------------------------------------- */
  const THEMES = [
    {
      id: 'classic',
      name: '经典',
      nameEn: 'Classic',
      icon: '🌾',
      css: 'themes/classic.css',
      fonts: null,
      swatch: ['#f5edd6', '#3f8c61', '#7246b8']
    },
    {
      id: 'notebook',
      name: '创意手账',
      nameEn: 'Creative Notes',
      icon: '✏️',
      css: 'themes/notebook.css',
      fonts: 'https://fonts.googleapis.com/css2?family=Gochi+Hand&family=Patrick+Hand&family=ZCOOL+KuaiLe&display=swap',
      swatch: ['#fffdf5', '#ffd95a', '#ff9fb6']
    },
    {
      id: 'ghibli',
      name: '风之绘本',
      nameEn: 'Meadow Tale',
      icon: '🍃',
      css: 'themes/ghibli.css',
      fonts: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@600;700;800&family=ZCOOL+QingKe+HuangYou&display=swap',
      swatch: ['#9fd3ec', '#6fae54', '#a0703f']
    },
    {
      id: 'console',
      name: '未来主机',
      nameEn: 'Neo Console',
      icon: '🎮',
      css: 'themes/console.css',
      fonts: 'https://fonts.googleapis.com/css2?family=Exo+2:wght@500;600;700;800&family=Orbitron:wght@600;700;800&display=swap',
      swatch: ['#050a17', '#2fe6ff', '#ff3fa4']
    }
  ];

  const listeners = new Set();
  const cssLinks = {};      // id -> <link>
  const cssReady = {};      // id -> true once loaded
  let currentId = null;
  let pendingId = null;

  function getI18N() {
    return global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
  }

  function langIsEn() {
    const I18N = getI18N();
    return I18N ? I18N.getLang() === 'en' : true;
  }

  function find(id) {
    return THEMES.find((t) => t.id === id) || null;
  }

  function label(theme) {
    if (!theme) return '';
    return langIsEn() ? (theme.nameEn || theme.name) : (theme.name || theme.nameEn);
  }

  function resolveUrl(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//.test(path) || path.startsWith('/')) return path;
    return BASE + path;
  }

  function ensureBaseCss() {
    if (!doc || doc.getElementById('ui-base-css')) return;
    const link = doc.createElement('link');
    link.id = 'ui-base-css';
    link.rel = 'stylesheet';
    link.href = resolveUrl('ui-base.css');
    try { link.setAttribute('blocking', 'render'); } catch (_) {}
    (doc.head || doc.documentElement).appendChild(link);
  }

  function ensureFonts(theme) {
    if (!doc || !theme || !theme.fonts) return;
    const fid = 'ui-theme-fonts-' + theme.id;
    if (doc.getElementById(fid)) return;
    if (!doc.getElementById('ui-fonts-preconnect')) {
      const pc = doc.createElement('link');
      pc.id = 'ui-fonts-preconnect';
      pc.rel = 'preconnect';
      pc.href = 'https://fonts.gstatic.com';
      pc.crossOrigin = 'anonymous';
      (doc.head || doc.documentElement).appendChild(pc);
    }
    const link = doc.createElement('link');
    link.id = fid;
    link.rel = 'stylesheet';
    link.href = theme.fonts;
    (doc.head || doc.documentElement).appendChild(link);
  }

  function ensureCss(theme, onReady) {
    if (!doc || !theme) return;
    if (!theme.css) { cssReady[theme.id] = true; onReady(); return; }
    if (cssReady[theme.id]) { onReady(); return; }
    let link = cssLinks[theme.id];
    if (!link) {
      link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = resolveUrl(theme.css);
      link.dataset.uiTheme = theme.id;
      try { link.setAttribute('blocking', 'render'); } catch (_) {}
      cssLinks[theme.id] = link;
      (doc.head || doc.documentElement).appendChild(link);
    }
    const done = () => { cssReady[theme.id] = true; onReady(); };
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true }); // still switch; tokens fall back to base
  }

  function emit(theme) {
    listeners.forEach((fn) => { try { fn(theme.id, theme); } catch (_) {} });
    try {
      global.dispatchEvent(new CustomEvent('ui-theme-change', { detail: { id: theme.id, theme } }));
    } catch (_) {}
    refreshPickers();
  }

  function readInitialId() {
    let id = null;
    try {
      const qs = new URLSearchParams(global.location.search);
      const q = qs.get('theme');
      if (q && find(q)) {
        id = q;
        try { localStorage.setItem(STORAGE_KEY, q); } catch (_) {}
      }
    } catch (_) {}
    if (!id) {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && find(saved)) id = saved;
      } catch (_) {}
    }
    return id || DEFAULT_ID;
  }

  /** Switch theme. The attribute flips only after the CSS has loaded,
   *  so there is no half-styled flash when switching. */
  function set(id, opts = {}) {
    const theme = find(id) || find(DEFAULT_ID);
    if (!theme) return;
    pendingId = theme.id;
    if (opts.persist !== false) {
      try { localStorage.setItem(STORAGE_KEY, theme.id); } catch (_) {}
    }
    ensureBaseCss();
    ensureFonts(theme);
    ensureCss(theme, () => {
      if (pendingId !== theme.id) return;
      currentId = theme.id;
      doc.documentElement.setAttribute('data-ui-theme', theme.id);
      emit(theme);
    });
  }

  function get() {
    return currentId || pendingId || DEFAULT_ID;
  }

  function list() {
    return THEMES.slice();
  }

  /** Add or replace a theme at runtime. */
  function register(def) {
    if (!def || !def.id) return;
    const idx = THEMES.findIndex((t) => t.id === def.id);
    const entry = Object.assign({ name: def.id, nameEn: def.id, icon: '🎨', swatch: [] }, def);
    if (idx >= 0) THEMES[idx] = entry; else THEMES.push(entry);
    refreshPickers();
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  /** Read a CSS custom property of the active theme (e.g. for Three.js colours). */
  function readVar(name, fallback) {
    try {
      const v = global.getComputedStyle(doc.documentElement).getPropertyValue(name).trim();
      return v || fallback || '';
    } catch (_) {
      return fallback || '';
    }
  }

  /* ----------------------------- Picker UI ------------------------------ */
  const pickers = new Set();
  let popEl = null;
  let popAnchor = null;

  function closePop() {
    if (popEl) popEl.remove();
    popEl = null;
    if (popAnchor) popAnchor.setAttribute('aria-expanded', 'false');
    popAnchor = null;
  }

  function openPop(anchor) {
    closePop();
    popAnchor = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    popEl = doc.createElement('div');
    popEl.className = 'ui-theme-pop ui-scope';
    popEl.setAttribute('role', 'menu');
    const active = get();
    popEl.innerHTML = `
      <div class="ui-theme-pop-title">🎨 ${langIsEn() ? 'Theme' : '界面主题'}</div>
      ${THEMES.map((t) => `
        <button type="button" role="menuitemradio" aria-checked="${t.id === active}" class="ui-theme-opt ${t.id === active ? 'is-active' : ''}" data-theme-id="${t.id}">
          <span class="ui-theme-swatch">${(t.swatch || []).slice(0, 3).map((c) => `<i style="background:${c}"></i>`).join('')}</span>
          <span class="ui-theme-name">${t.icon || ''} ${label(t)}</span>
          <span class="ui-theme-check">${t.id === active ? '✓' : ''}</span>
        </button>
      `).join('')}
    `;
    doc.body.appendChild(popEl);
    const r = anchor.getBoundingClientRect();
    const w = popEl.offsetWidth || 220;
    const left = Math.max(8, Math.min(global.innerWidth - w - 8, r.right - w));
    let top = r.bottom + 8;
    if (top + popEl.offsetHeight > global.innerHeight - 8) top = Math.max(8, r.top - popEl.offsetHeight - 8);
    popEl.style.left = left + 'px';
    popEl.style.top = top + 'px';
    popEl.querySelectorAll('[data-theme-id]').forEach((b) => {
      b.addEventListener('click', () => {
        set(b.dataset.themeId);
        closePop();
      });
    });
    const first = popEl.querySelector('.is-active') || popEl.querySelector('button');
    if (first) first.focus();
  }

  function renderPicker(host) {
    const btn = host.querySelector('.ui-theme-btn');
    if (!btn) return;
    const t = find(get());
    btn.title = (langIsEn() ? 'Theme: ' : '界面主题：') + label(t);
    btn.setAttribute('aria-label', btn.title);
  }

  function refreshPickers() {
    pickers.forEach((host) => {
      if (!host.isConnected) { pickers.delete(host); return; }
      renderPicker(host);
    });
  }

  /** Render a 🎨 button into `host`. opts.className adds button classes. */
  function mountPicker(host, opts = {}) {
    if (!host || host._uiThemeMounted) { if (host) renderPicker(host); return; }
    host._uiThemeMounted = true;
    host.innerHTML = `<button type="button" class="ui-btn is-icon ui-theme-btn ${opts.className || ''}" aria-haspopup="menu" aria-expanded="false">🎨</button>`;
    const btn = host.querySelector('button');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (popEl && popAnchor === btn) closePop(); else openPop(btn);
    });
    pickers.add(host);
    renderPicker(host);
  }

  if (doc) {
    doc.addEventListener('click', (e) => {
      if (popEl && !popEl.contains(e.target)) closePop();
    });
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popEl) closePop();
    });
    global.addEventListener('resize', closePop);
  }

  // Apply the saved theme immediately (attribute first so the first paint
  // already targets the right selectors while the CSS streams in).
  (function boot() {
    if (!doc) return;
    const id = readInitialId();
    pendingId = id;
    doc.documentElement.setAttribute('data-ui-theme', id);
    set(id, { persist: false });
    const I18N = getI18N();
    if (I18N && I18N.subscribe) I18N.subscribe(refreshPickers);
  })();

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.UITheme = {
    THEMES,
    list,
    get,
    set,
    register,
    onChange,
    readVar,
    mountPicker,
    label
  };
})(window);
