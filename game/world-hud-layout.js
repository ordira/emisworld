/*
 * Emi's World · Unified world HUD layout  (game/world-hud-layout.js)
 *
 * Gives every 3D world page the HUD layout of Valley of the Wind
 * (ghibli-valley.html):
 *
 *   top-left      title card (h1 + tag + subtitle)
 *   top-right     action bar: stats · avatar · Equip · Market · Bag · Map · Story · Lang · Hide UI
 *                 key-hint pill underneath
 *   bottom-left   quest radar above the scene / performance badge
 *   bottom-right  BGM + Focus Hero stacked above the camera-preset & atmosphere panel
 *
 * Each world keeps its own buttons and handlers. This module only moves the
 * existing elements into those slots (matched by id / class), adds the few that
 * a world lacks (stats pill, Equip link, scene badge, Hide UI label), and
 * restyles them with the Valley look. Elements that shared modules inject later
 * (engine top bar, market / bag / map / story pills, BGM, Focus Hero, radar,
 * key hint) are docked as soon as they appear.
 *
 * Usage: <script src="game/world-hud-layout.js"></script> as the last script in <body>.
 * Not used by ghibli-valley.html, which is the reference layout.
 */
(function (global) {
  'use strict';

  const doc = global.document;
  if (!doc) return;
  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  if (global.GHIBLI_RPG.WorldHudLayout) return;

  /* ----------------------------- slot map ------------------------------ */

  // Top-right action bar, in Valley order. First match wins; later matches are hidden as duplicates.
  const TOP_SLOTS = [
    ['stats', ['#rpg-stats-pill', '#uhud-stats']],
    ['avatar', ['#avatar-mode-select', '#avatar-select']],
    ['equip', ['#btn-equip', '#wrpg-lnk-equip', '#uhud-btn-equip']],
    ['market', ['#btn-merchant', '#wrpg-btn-merchant', '#ghibli-merchant-btn']],
    ['bag', ['#btn-backpack', '#wrpg-lnk-bag', '#ghibli-bag-btn']],
    ['map', ['#btn-map', '#wrpg-lnk-map', '#ghibli-map-btn']],
    ['story', ['#btn-story', '#wrpg-btn-story', '#ghibli-story-btn']],
    ['lang', ['#btn-lang']],
    ['hide', ['#uhud-btn-hide']]
  ];
  // World hide toggles; the unified "Hide UI" button forwards clicks to them.
  const HIDE_SOURCES = ['#btn-hud-toggle', '#btn-hide-hud'];
  // Bottom-right stack above the panel, top to bottom.
  const BR_STACK = ['#ghibli-world-boss-btn', '#uhud-bgm-row', '#uhud-hero-row', '#btn-avatar-greet', '#btn-avatar-focus', '#mobile-views-toggle'];
  const RADAR_SOURCES = ['#rpg-radar', '.wrpg-radar'];
  const HINT_SOURCES = ['.hud-hints', '#hud-hints', '#wc-fps-hint'];
  const PERF_SOURCES = ['#fps-badge', '.fps-badge', '#hud-perf'];
  const HEADER_SOURCES = ['body > .hud-header', 'body > .hud-top-left'];
  // Where each world keeps its camera presets / atmosphere toggles / extra rows.
  const PRESET_SOURCES = ['body > .hud-bottom'];
  const ATMOS_SOURCES = ['body > .hud-top-right', 'body > .hud-top-actions'];
  const EXTRA_SOURCES = ['body > .hud-season-bar'];
  // Never moved into the panel (they have their own slot, or are labels).
  const RESERVED = [].concat(
    ...TOP_SLOTS.map((s) => s[1]),
    HIDE_SOURCES,
    BR_STACK,
    PERF_SOURCES,
    ['#hud-restore-btn', '#lbl-avatar', '.hud-label', '#btn-focus-hero', '#btn-hero-closeup', '#btn-bgm-toggle', '#vangogh-muse-trigger-btn', '#dragon-maker-trigger-btn']
  ).join(', ');

  const CONTROL_SEL = 'button, a, select, input, .time-slider-wrap';

  /* ------------------------------- styles ------------------------------ */

  const CSS = `
    body.uhud {
      --uhud-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    }
    body.uhud .uhud-emptied,
    body.uhud .uhud-dup,
    body.uhud #hud-restore-btn { display: none !important; }

    #uhud-tl, #uhud-tr, #uhud-bl, #uhud-br {
      position: fixed;
      z-index: 20;
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: none;
      font-family: var(--uhud-font);
      transition: opacity 0.35s ease;
    }
    #uhud-tl > *, #uhud-tr > *, #uhud-bl > *, #uhud-br > * { pointer-events: auto; }
    #uhud-tl { top: 16px; left: 16px; align-items: flex-start; max-width: min(470px, calc(100vw - 32px)); }
    /* the action bar wraps instead of running into the title card */
    #uhud-tr { top: 16px; right: 16px; z-index: 30; align-items: flex-end; max-width: calc(100vw - 48px - var(--uhud-tl-w, 0px)); }
    #uhud-bl { left: 16px; bottom: 16px; align-items: flex-start; }
    #uhud-br { right: 16px; bottom: 16px; align-items: flex-end; }

    /* ---- top-left title card (Valley .hud-header) ---- */
    #uhud-tl > .uhud-header {
      position: static !important;
      inset: auto !important;
      transform: none !important;
      margin: 0 !important;
      display: block;
      width: auto;
      max-width: min(470px, calc(100vw - 32px));
      padding: 12px 18px;
      border-radius: 16px;
      background: rgba(22, 46, 68, 0.48);
      border: 1px solid rgba(255, 250, 234, 0.28);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 8px 26px rgba(10, 28, 48, 0.22);
      color: #fffaf0;
      text-align: left;
      font-family: var(--uhud-font);
    }
    #uhud-tl > .uhud-header .hud-crest,
    #uhud-tl > .uhud-header .hud-seal-mini { display: none !important; }
    #uhud-tl > .uhud-header .hud-title-box { display: block; margin: 0; padding: 0; min-width: 0; }
    #uhud-tl > .uhud-header h1 {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 0 0 4px;
      font-family: var(--uhud-font);
      font-size: 17px;
      font-weight: 700;
      line-height: 1.3;
      letter-spacing: 1.5px;
      color: #fffaf0;
      background: none;
      -webkit-text-fill-color: currentColor;
      text-shadow: none;
    }
    #uhud-tl > .uhud-header p {
      margin: 0;
      font-family: var(--uhud-font);
      font-size: 11.5px;
      line-height: 1.45;
      letter-spacing: normal;
      color: rgba(255, 249, 235, 0.85);
      text-shadow: none;
    }
    #uhud-tl > .uhud-header .hud-tag,
    #uhud-tl > .uhud-header .hud-pill {
      font-size: 10.5px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(139, 224, 114, 0.24);
      border: 1px solid rgba(182, 245, 162, 0.45);
      color: #e9ffdf;
      letter-spacing: 0.5px;
      -webkit-text-fill-color: currentColor;
    }
    #uhud-tl > .uhud-header .telemetry-bar { margin-top: 6px; }

    /* ---- top-right action bar (Valley .hud-top-actions / .hud-top-btn) ---- */
    #uhud-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
    }
    #uhud-top > .uhud-tbtn {
      position: static !important;
      inset: auto !important;
      transform: none !important;
      margin: 0 !important;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      width: auto;
      min-width: 0;
      height: auto;
      padding: 7px 12px;
      border-radius: 11px;
      border: 1px solid rgba(255, 250, 234, 0.3);
      background: rgba(22, 46, 68, 0.46);
      color: #fffaf0;
      font-family: var(--uhud-font);
      font-size: 12px;
      font-weight: 400;
      line-height: 1.3;
      letter-spacing: normal;
      text-decoration: none;
      text-shadow: none;
      white-space: nowrap;
      cursor: pointer;
      box-shadow: none;
      opacity: 1;
      filter: none;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      transition: background 0.2s ease, border-color 0.2s ease, filter 0.2s ease;
    }
    #uhud-top > .uhud-tbtn:not(.uhud-slot-stats):not(.uhud-slot-equip):not(.uhud-slot-market):not(.uhud-slot-bag):hover {
      background: rgba(255, 244, 210, 0.28);
      border-color: rgba(255, 236, 178, 0.65);
    }
    #uhud-top > .uhud-slot-stats {
      padding: 6px 12px;
      gap: 8px;
      border-color: rgba(255, 236, 178, 0.42);
      background: rgba(20, 42, 62, 0.62);
      color: #fff6dc;
      font-weight: 600;
      cursor: default;
    }
    /* !important: some pages set these colours inline on the buttons */
    #uhud-top > .uhud-slot-avatar {
      display: inline-block;
      background: rgba(20, 42, 62, 0.78) !important;
      color: #fffaf0 !important;
      appearance: auto;
    }
    #uhud-top > .uhud-slot-avatar option { color: #1f2b38; background: #fffdf6; }
    #uhud-top > .uhud-slot-equip {
      background: linear-gradient(135deg, rgba(102, 196, 244, 0.85), rgba(56, 136, 196, 0.9)) !important;
      color: #102232 !important;
      font-weight: 700 !important;
    }
    #uhud-top > .uhud-slot-market {
      background: linear-gradient(135deg, rgba(208, 76, 48, 0.88), rgba(224, 140, 42, 0.92)) !important;
      color: #fffaf0 !important;
      font-weight: 700 !important;
    }
    #uhud-top > .uhud-slot-bag {
      background: linear-gradient(135deg, rgba(244, 198, 102, 0.88), rgba(222, 152, 64, 0.9)) !important;
      border-color: rgba(255, 245, 208, 0.85) !important;
      color: #2c2010 !important;
      font-weight: 700 !important;
    }
    #uhud-top > .uhud-slot-equip:hover,
    #uhud-top > .uhud-slot-market:hover,
    #uhud-top > .uhud-slot-bag:hover { filter: brightness(1.08); }

    /* ---- key hint under the bar (Valley #wc-fps-hint) ---- */
    #uhud-tr > .uhud-hint {
      position: static !important;
      inset: auto !important;
      transform: none !important;
      margin: 0 !important;
      display: block;
      width: auto;
      max-width: 100%;
      padding: 6px 13px;
      border-radius: 14px;
      background: rgba(14, 18, 28, 0.76);
      border: 1px solid rgba(255, 224, 168, 0.38);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: none;
      color: rgba(255, 245, 225, 0.92);
      font-family: var(--uhud-font);
      font-size: 11.5px;
      line-height: 1.45;
      text-align: right;
      white-space: normal;
      pointer-events: none;
      opacity: 1;
      transition: opacity 0.3s ease;
    }
    #uhud-tr > .uhud-hint kbd {
      display: inline-block;
      min-width: 0;
      padding: 0 4px;
      margin: 0 1px;
      border-radius: 3px;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.25);
      box-shadow: none;
      color: inherit;
      font-family: ui-monospace, monospace;
      font-size: 10px;
      line-height: 1.4;
    }

    /* ---- bottom-left radar + scene badge (Valley #rpg-radar / .hud-badge) ---- */
    #uhud-bl > .uhud-radar {
      position: static !important;
      inset: auto !important;
      transform: none !important;
      margin: 0 !important;
      width: auto;
      min-width: 0;
      max-width: 310px;
      padding: 8px 13px;
      border-radius: 12px;
      background: rgba(20, 42, 62, 0.56);
      border: 1px solid rgba(255, 246, 214, 0.28);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: none;
      color: #fff7e0;
      font-family: var(--uhud-font);
      font-size: 11.5px;
      line-height: 1.5;
    }
    #uhud-bl > #rpg-radar { pointer-events: none; }
    #uhud-bl > .uhud-badge {
      position: static !important;
      inset: auto !important;
      transform: none !important;
      margin: 0 !important;
      width: auto;
      max-width: min(420px, calc(100vw - 32px));
      padding: 9px 14px;
      border-radius: 13px;
      background: rgba(22, 46, 68, 0.48);
      border: 1px solid rgba(255, 250, 234, 0.24);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 6px 20px rgba(10, 28, 48, 0.2);
      color: rgba(255, 250, 238, 0.9);
      font-family: var(--uhud-font);
      font-size: 11.5px;
      line-height: 1.5;
      text-align: left;
    }
    #uhud-bl > .uhud-badge strong { color: #ffe28a; font-weight: 600; }
    #uhud-bl > .uhud-badge .uhud-perf,
    #uhud-bl > .uhud-badge .uhud-info {
      position: static !important;
      inset: auto !important;
      transform: none !important;
      margin: 0 !important;
      display: block;
      width: auto;
      min-width: 0;
      max-width: none;
      height: auto;
      padding: 0;
      border: 0;
      border-radius: 0;
      background: none;
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      font-family: var(--uhud-font);
      font-size: 11.5px;
      line-height: 1.5;
      text-align: left;
      opacity: 1;
    }
    #uhud-bl > .uhud-badge .uhud-perf { font-variant-numeric: tabular-nums; color: rgba(220, 244, 255, 0.86); }
    #uhud-bl > .uhud-badge .uhud-info { display: flex; flex-wrap: wrap; gap: 0 12px; color: rgba(255, 250, 238, 0.9); }
    #uhud-bl > .uhud-badge .uhud-info .info-pill-row { display: inline-flex; gap: 5px; }
    #uhud-bl > .uhud-badge .uhud-info .info-pill-val { color: #ffe28a; font-weight: 600; }

    /* ---- bottom-right stack + preset/atmosphere panel (Valley .hud-controls / .hud-btn) ---- */
    #uhud-br > :not(.uhud-panel) {
      position: static !important;
      inset: auto !important;
      margin: 0 !important;
    }
    /* Starlight Muse trigger sits left of BGM on one row */
    #uhud-bgm-row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: nowrap; }
    #uhud-bgm-row > * { position: static !important; inset: auto !important; margin: 0 !important; }
    /* Hero Close-Up sits left of Focus Hero on one row */
    #uhud-hero-row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
    #uhud-hero-row > * { position: static !important; inset: auto !important; margin: 0 !important; }
    #btn-avatar-greet.uhud-brbtn,
    #btn-avatar-focus.uhud-brbtn {
      appearance: none;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid rgba(255, 224, 152, 0.56);
      background: linear-gradient(135deg, rgba(22, 34, 54, 0.86), rgba(36, 56, 86, 0.9));
      color: #fff8ea;
      font-family: var(--uhud-font);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }
    #uhud-br > .uhud-panel {
      position: static !important;
      inset: auto !important;
      transform: none !important;
      margin: 0 !important;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: 7px;
      width: auto;
      max-width: min(720px, calc(100vw - 48px - var(--uhud-bl-w, 260px)));
      max-height: none;
      overflow: visible;
      padding: 10px 12px;
      border-radius: 16px;
      background: rgba(22, 46, 68, 0.48);
      border: 1px solid rgba(255, 250, 234, 0.26);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 8px 26px rgba(10, 28, 48, 0.24);
      font-family: var(--uhud-font);
      opacity: 1;
    }
    #uhud-br > .uhud-panel button,
    #uhud-br > .uhud-panel a {
      position: static;
      appearance: none;
      display: inline-flex;
      align-items: center;
      margin: 0;
      width: auto;
      min-width: 0;
      height: auto;
      padding: 6px 11px;
      border-radius: 10px;
      border: 1px solid rgba(255, 250, 234, 0.26);
      background: rgba(255, 252, 244, 0.12);
      color: #fffbf0;
      font-family: var(--uhud-font);
      font-size: 12px;
      font-weight: 400;
      line-height: 1.3;
      letter-spacing: normal;
      text-decoration: none;
      text-shadow: none;
      white-space: nowrap;
      cursor: pointer;
      box-shadow: none;
      opacity: 1;
      filter: none;
      transform: none;
      transition: all 0.2s ease;
    }
    #uhud-br > .uhud-panel button:hover,
    #uhud-br > .uhud-panel a:hover {
      background: rgba(255, 246, 214, 0.26);
      border-color: rgba(255, 236, 178, 0.65);
      transform: translateY(-1px);
    }
    #uhud-br > .uhud-panel button.active,
    #uhud-br > .uhud-panel a.active {
      background: linear-gradient(135deg, rgba(255, 214, 108, 0.85), rgba(242, 168, 72, 0.88));
      color: #243442;
      font-weight: 700;
      border-color: rgba(255, 247, 220, 0.85);
      box-shadow: 0 3px 12px rgba(242, 176, 76, 0.35);
    }
    #uhud-br > .uhud-panel .hud-divider,
    #uhud-br > .uhud-panel .uhud-divider {
      display: block;
      flex: 0 0 1px;
      width: 1px;
      height: 18px;
      margin: 0 2px;
      padding: 0;
      border: 0;
      background: rgba(255, 250, 234, 0.26);
    }
    #uhud-br > .uhud-panel .time-slider-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin: 0;
      padding: 0 4px;
      border: 0;
      background: none;
      color: #fffbf0;
      font-size: 12px;
    }
    #uhud-br > .uhud-panel input[type="range"] { width: 110px; accent-color: #f2b04c; }
    #uhud-br > .uhud-panel select {
      padding: 5px 8px;
      border-radius: 10px;
      border: 1px solid rgba(255, 250, 234, 0.26);
      background: rgba(20, 42, 62, 0.78);
      color: #fffbf0;
      font-family: var(--uhud-font);
      font-size: 12px;
    }

    /* ---- world drawers / detail cards: keep clear of the HUD columns ---- */
    body.uhud .codex-drawer,
    body.uhud .guide-drawer,
    body.uhud #component-drawer {
      top: calc(26px + var(--uhud-tr-h, 72px)) !important;
      right: 16px !important;
      bottom: auto !important;
      max-height: calc(100vh - var(--uhud-tr-h, 72px) - var(--uhud-br-h, 120px) - 62px) !important;
    }
    body.uhud .dragon-lore-card,
    body.uhud .info-card {
      top: auto !important;
      left: 16px !important;
      bottom: calc(26px + var(--uhud-bl-h, 60px)) !important;
    }
    body.uhud #amys-focus-hero-toast {
      right: 16px !important;
      bottom: calc(26px + var(--uhud-br-h, 120px)) !important;
    }

    /* ---- Hide UI: like Valley, the action bar stays, everything else fades ---- */
    body.uhud.hud-hidden #uhud-tl,
    body.uhud.hud-hidden #uhud-bl,
    body.uhud.hud-hidden #uhud-br,
    body.uhud.hud-hidden #uhud-tr > .uhud-hint {
      opacity: 0 !important;
      pointer-events: none !important;
    }
    body.uhud.hud-hidden #uhud-tl *,
    body.uhud.hud-hidden #uhud-bl *,
    body.uhud.hud-hidden #uhud-br * { pointer-events: none !important; }
    body.uhud.hud-hidden #uhud-top,
    body.uhud.hud-hidden #uhud-top > * {
      opacity: 1 !important;
      pointer-events: auto !important;
      visibility: visible !important;
    }

    /* ---- responsive (same breakpoints as Valley) ---- */
    @media (max-width: 1080px) {
      #uhud-top { gap: 5px; }
      #uhud-top > .uhud-tbtn { padding: 5px 8px; font-size: 11px; }
    }
    @media (max-width: 900px) {
      #uhud-tr > .uhud-hint { display: none !important; }
    }
    @media (max-width: 820px) {
      #uhud-tl { top: 12px; left: 12px; max-width: calc(100vw - 175px); }
      #uhud-tl > .uhud-header h1 { font-size: 15px; }
      #uhud-tr { top: 12px; right: 12px; max-width: calc(100vw - 36px - var(--uhud-tl-w, 0px)); }
      #uhud-br { left: 12px; right: 12px; bottom: 12px; }
      #uhud-br > .uhud-panel { align-self: stretch; max-width: none; justify-content: center; }
      #uhud-bl { left: 12px; bottom: calc(20px + var(--uhud-br-h, 120px)); }
      #uhud-bl > .uhud-badge { display: none !important; }
    }
    @media (max-width: 720px) {
      #uhud-tl, #uhud-bl > .uhud-radar { display: none !important; }
    }
  `;

  /* ------------------------------ helpers ------------------------------ */

  const $ = (sel) => { try { return doc.querySelector(sel); } catch (_) { return null; } };
  const $$ = (sel) => { try { return Array.from(doc.querySelectorAll(sel)); } catch (_) { return []; } };
  const OWN = '#uhud-tl, #uhud-tr, #uhud-bl, #uhud-br';

  function make(tag, id, cls) {
    const node = doc.createElement(tag);
    if (id) node.id = id;
    if (cls) node.className = cls;
    return node;
  }

  function divider() {
    return make('span', '', 'uhud-divider');
  }

  function rpg() {
    return global.GHIBLI_RPG || {};
  }

  function currentFile() {
    const NAV = rpg().NAV;
    const fromNav = NAV && typeof NAV.getCurrentWorldFile === 'function' ? NAV.getCurrentWorldFile() : '';
    if (fromNav) return fromNav;
    const path = ((global.location && global.location.pathname) || '').replace(/\/+$/, '');
    const raw = decodeURIComponent(path.split('/').pop() || '');
    return raw && !raw.endsWith('.html') ? (raw + '.html') : raw;
  }

  /** The page language: the world's own toggle is the source of truth (it offers the other language). */
  function detectLang() {
    const btn = doc.getElementById('btn-lang');
    const txt = btn ? String(btn.textContent || '').trim() : '';
    if (txt) {
      if (/[一-鿿]/.test(txt)) return 'en';
      if (/\b(en|english)\b/i.test(txt)) return 'zh';
    }
    const I18N = rpg().I18N;
    if (!btn && doc.documentElement.lang) {
      return /^zh/i.test(doc.documentElement.lang) ? 'zh' : 'en';
    }
    return I18N && typeof I18N.getLang === 'function' && I18N.getLang() === 'en' ? 'en' : 'zh';
  }

  /** Collect the interactive controls inside `sources` (DOM order) that belong in the panel. */
  function collectControls(sources) {
    const out = [];
    for (const sel of sources) {
      for (const root of $$(sel)) {
        if (root.closest(OWN)) continue;
        for (const node of root.querySelectorAll(CONTROL_SEL)) {
          if (out.includes(node)) continue;
          if (!node.classList.contains('time-slider-wrap') && node.closest('.time-slider-wrap')) continue;
          if (node.closest('.hud-hints')) continue;
          if (node.matches(RESERVED)) continue;
          out.push(node);
        }
        root.classList.add('uhud-emptied');
      }
    }
    return out;
  }

  /* ------------------------------- state ------------------------------- */

  let built = false;
  let cols = null;
  let topBar = null;
  let panel = null;
  let hideBtn = null;
  let equipLink = null;
  let statsPill = null;
  let badgeLine = null;
  let syncQueued = false;
  let labelsQueued = false;

  /* ------------------------------- build ------------------------------- */

  function build() {
    if (built || !doc.body) return;
    built = true;

    if (!doc.getElementById('uhud-layout-css')) {
      const st = make('style', 'uhud-layout-css');
      st.textContent = CSS;
      doc.head.appendChild(st);
    }
    doc.body.classList.add('uhud');

    cols = {
      tl: make('div', 'uhud-tl'),
      tr: make('div', 'uhud-tr'),
      bl: make('div', 'uhud-bl'),
      br: make('div', 'uhud-br')
    };
    topBar = make('div', 'uhud-top');
    cols.tr.appendChild(topBar);

    // Top-left: the world's title card.
    const header = HEADER_SOURCES.map($).find(Boolean);
    if (header) {
      header.classList.add('uhud-header');
      cols.tl.appendChild(header);
    }

    // Bottom-right panel: reuse a Valley-style .hud-controls, else gather presets + atmosphere toggles.
    const existingPanel = $('body > .hud-controls');
    panel = existingPanel || make('div', 'uhud-controls');
    panel.classList.add('uhud-panel');
    const sections = [];
    if (!existingPanel) sections.push(collectControls(PRESET_SOURCES));
    sections.push(collectControls(ATMOS_SOURCES));
    sections.push(collectControls(EXTRA_SOURCES));
    for (const items of sections) {
      if (!items.length) continue;
      if (panel.children.length) panel.appendChild(divider());
      items.forEach((node) => panel.appendChild(node));
    }
    $$('body > .hud-bottom').forEach((n) => n.classList.add('uhud-emptied'));
    cols.br.appendChild(panel);

    // Bottom-left badge: reuse .hud-badge, else build "World · procedural scene" + perf line.
    let badge = $('body > .hud-badge');
    if (!badge) {
      badge = make('div', 'uhud-badge');
      badgeLine = make('div', 'uhud-badge-line');
      badge.appendChild(badgeLine);
    }
    badge.classList.add('uhud-badge');
    const info = $('#info-pill-box');
    if (info) {
      info.classList.add('uhud-info');
      badge.insertBefore(info, badgeLine ? badgeLine.nextSibling : badge.firstChild);
    }
    const perf = PERF_SOURCES.map($).find(Boolean);
    if (perf) {
      perf.classList.add('uhud-perf');
      if (!badge.contains(perf)) badge.appendChild(perf);
    }
    cols.bl.appendChild(badge);

    // Unified Hide UI button (forwards to the world's own toggle so its logic still runs).
    hideBtn = make('button', 'uhud-btn-hide');
    hideBtn.type = 'button';
    hideBtn.addEventListener('click', () => {
      const src = HIDE_SOURCES.map($).find(Boolean);
      if (src) src.click();
      else doc.body.classList.toggle('hud-hidden');
      hideBtn.blur();
    });
    topBar.appendChild(hideBtn);

    ensureStatsPill();
    ensureEquipLink();

    doc.body.appendChild(cols.tl);
    doc.body.appendChild(cols.tr);
    doc.body.appendChild(cols.bl);
    doc.body.appendChild(cols.br);

    sync();
    refreshLabels();
    watch();
  }

  function ensureStatsPill() {
    if ($('#rpg-stats-pill')) return;
    const Store = rpg().PlayerStore;
    if (!Store || typeof Store.getState !== 'function') return;
    statsPill = make('div', 'uhud-stats');
    topBar.appendChild(statsPill);
    const render = () => {
      try {
        const st = Store.getState();
        const EQ = global.GHIBLI_EQUIP;
        const eq = EQ && typeof EQ.computeStats === 'function' ? EQ.computeStats(st) : null;
        const maxHp = (eq && eq.effectiveMaxHp) || st.maxHp;
        statsPill.textContent = `Lv.${st.level} · ❤️ ${st.hp}/${maxHp} · 💰 ${st.gold}`;
      } catch (_) {}
    };
    render();
    if (typeof Store.subscribe === 'function') Store.subscribe(render);
  }

  function ensureEquipLink() {
    if ($('#btn-equip') || $('#wrpg-lnk-equip')) return;
    equipLink = make('a', 'uhud-btn-equip');
    equipLink.href = 'equipment.html';
    topBar.appendChild(equipLink);
  }

  /* -------------------------------- sync ------------------------------- */

  /** Idempotent: dock anything that has appeared since the last pass. */
  function sync() {
    syncQueued = false;
    if (!built) return;

    // Top-right action bar.
    const ordered = [];
    for (const [slot, sels] of TOP_SLOTS) {
      const found = sels.map($).filter(Boolean);
      found.slice(1).forEach((n) => n.classList.add('uhud-dup'));
      const pick = found[0];
      if (!pick) continue;
      pick.classList.remove('uhud-dup');
      pick.classList.add('uhud-tbtn', `uhud-slot-${slot}`);
      ordered.push(pick);
    }
    const cur = Array.from(topBar.children);
    if (cur.length !== ordered.length || ordered.some((n, i) => cur[i] !== n)) {
      ordered.forEach((n) => topBar.appendChild(n));
    }
    HIDE_SOURCES.map($).filter(Boolean).forEach((n) => n.classList.add('uhud-dup'));
    $$('.wrpg-hud-bar').forEach((n) => n.classList.add('uhud-emptied'));

    // Key hint under the bar.
    const hints = Array.from(new Set(HINT_SOURCES.flatMap($$)));
    if (hints.length) {
      const hint = hints[0];
      hints.slice(1).forEach((n) => n.classList.add('uhud-dup'));
      hint.classList.add('uhud-hint');
      if (hint.parentNode !== cols.tr) cols.tr.appendChild(hint);
    }

    // Radar above the badge.
    const radars = Array.from(new Set(RADAR_SOURCES.flatMap($$)));
    radars.forEach((r) => {
      r.classList.add('uhud-radar');
      if (r.parentNode !== cols.bl) cols.bl.insertBefore(r, cols.bl.firstChild);
    });

    // Starlight Muse trigger + BGM toggle share one row (Muse left of BGM).
    const bgm = $('#btn-bgm-toggle');
    const vgMuse = $('#vangogh-muse-trigger-btn');
    if (bgm || vgMuse) {
      let row = doc.getElementById('uhud-bgm-row');
      if (!row) { row = make('div', 'uhud-bgm-row'); cols.br.appendChild(row); }
      if (vgMuse && vgMuse.parentNode !== row) row.insertBefore(vgMuse, row.firstChild);
      if (bgm && bgm.parentNode !== row) row.appendChild(bgm);
      else if (vgMuse && bgm && vgMuse.nextElementSibling !== bgm) row.appendChild(bgm);
    }

    // Hero Close-Up + Focus Hero share one row.
    const focus = $('#btn-focus-hero');
    if (focus) {
      let row = doc.getElementById('uhud-hero-row');
      if (!row) { row = make('div', 'uhud-hero-row'); cols.br.appendChild(row); }
      const closeUp = $('#btn-hero-closeup');
      if (closeUp && closeUp.parentNode !== row) row.insertBefore(closeUp, row.firstChild);
      if (focus.parentNode !== row) row.appendChild(focus);
    }

    // BGM / Focus Hero row / boss / avatar buttons stacked above the panel.
    const stack = BR_STACK.map($).filter(Boolean);
    stack.forEach((n) => n.classList.add('uhud-brbtn'));
    const want = stack.concat(panel);
    const have = Array.from(cols.br.children);
    if (have.length !== want.length || want.some((n, i) => have[i] !== n)) {
      want.forEach((n) => cols.br.appendChild(n));
    }

    updateVars();
  }

  function queueSync() {
    if (syncQueued) return;
    syncQueued = true;
    (global.requestAnimationFrame || ((fn) => setTimeout(fn, 16)))(sync);
    setTimeout(() => { if (syncQueued) sync(); }, 250); // rAF is paused in background tabs
  }

  /* ------------------------------- labels ------------------------------ */

  function refreshLabels() {
    labelsQueued = false;
    if (!built) return;
    const en = detectLang() === 'en';
    const hidden = doc.body.classList.contains('hud-hidden');
    hideBtn.textContent = en ? (hidden ? 'Show UI (U)' : 'Hide UI (U)') : (hidden ? '显示界面 (U)' : '隐藏界面 (U)');
    hideBtn.title = en ? 'Shortcut: U' : '快捷键 U';

    if (statsPill) statsPill.title = en ? 'Traveler Status' : '旅人状态';

    if (equipLink) {
      const NAV = rpg().NAV;
      const lang = en ? 'en' : 'zh';
      equipLink.textContent = en ? '🛡️ Equip' : '🛡️ 装备';
      equipLink.href = NAV && typeof NAV.withReturn === 'function'
        ? NAV.withReturn('equipment.html', currentFile(), lang)
        : `equipment.html?return=${encodeURIComponent(currentFile())}`;
    }

    if (badgeLine) {
      const NAV = rpg().NAV;
      const meta = NAV && NAV.WORLD_PAGES ? NAV.WORLD_PAGES[currentFile()] : null;
      const name = meta ? (en ? meta.en : meta.zh) : (doc.title || '').split(/[·|]/)[0].trim();
      badgeLine.innerHTML = '';
      const strong = make('strong');
      strong.textContent = name;
      badgeLine.appendChild(strong);
      badgeLine.appendChild(doc.createTextNode(en ? ' · Procedural 3D scene & textures' : ' · 纯代码程序化建模与贴图'));
    }
  }

  function queueLabels() {
    if (labelsQueued) return;
    labelsQueued = true;
    setTimeout(refreshLabels, 0);
  }

  /* ------------------------------ watchers ----------------------------- */

  function updateVars() {
    if (!cols) return;
    const rs = doc.documentElement.style;
    rs.setProperty('--uhud-tl-w', `${cols.tl.offsetWidth}px`);
    rs.setProperty('--uhud-bl-w', `${cols.bl.offsetWidth}px`);
    rs.setProperty('--uhud-tr-h', `${cols.tr.offsetHeight}px`);
    rs.setProperty('--uhud-bl-h', `${cols.bl.offsetHeight}px`);
    rs.setProperty('--uhud-br-h', `${cols.br.offsetHeight}px`);
  }

  function watch() {
    if (typeof MutationObserver !== 'undefined') {
      // Shared modules append their HUD pieces to <body>.
      new MutationObserver(queueSync).observe(doc.body, { childList: true });
      // Hide UI label follows body.hud-hidden.
      new MutationObserver(queueLabels).observe(doc.body, { attributes: true, attributeFilter: ['class'] });
      // Language follows the world's own toggle text. When the player switches it, also tell the
      // shared I18N so the docked Market / Bag / Map / Story pills switch with the page.
      const langBtn = doc.getElementById('btn-lang');
      if (langBtn) {
        let lastLang = detectLang();
        new MutationObserver(() => {
          const now = detectLang();
          if (now !== lastLang) {
            lastLang = now;
            const I18N = rpg().I18N;
            if (I18N && typeof I18N.setLang === 'function' && I18N.getLang() !== now) I18N.setLang(now);
          }
          queueLabels();
        }).observe(langBtn, { childList: true, characterData: true, subtree: true });
      }
    }
    const I18N = rpg().I18N;
    if (I18N && typeof I18N.subscribe === 'function') I18N.subscribe(queueLabels);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateVars);
      ro.observe(cols.tl);
      ro.observe(cols.tr);
      ro.observe(cols.bl);
      ro.observe(cols.br);
    }
    global.addEventListener('resize', updateVars);

    // U shows / hides the UI in every world (same as clicking Hide UI).
    global.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyU' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      e.preventDefault();
      if (hideBtn) hideBtn.click();
    });
  }

  global.GHIBLI_RPG.WorldHudLayout = { sync: queueSync, refreshLabels: queueLabels };

  if (doc.body) build();
  else doc.addEventListener('DOMContentLoaded', build, { once: true });
})(window);
