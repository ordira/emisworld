/*
 * Emi's World · Mobile Touch Controls (game/mobile-controls.js)
 *
 * Provides a bottom-left virtual joystick (WASD) with strict inner-dot
 * containment and adjacent Up/Down (Q/E) elevation buttons on touch/mobile
 * viewports, plus a collapsible mobile Views toggle for the bottom-right panel.
 */
(function (global) {
  'use strict';

  const doc = global.document;
  if (!doc) return;
  const RPG = global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  if (RPG.MobileControls) return;

  const MOBILE_QUERY = '(pointer: coarse), (hover: none), (max-width: 820px)';
  const KEY_CHARS = {
    KeyW: 'w',
    KeyA: 'a',
    KeyS: 's',
    KeyD: 'd',
    KeyQ: 'q',
    KeyE: 'e'
  };
  const JOY_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD'];
  const DEADZONE = 0.18;
  const SECTOR_THRESHOLD = 0.38; // sin(22.5deg)

  const CSS = `
    #mobile-touch-controls {
      display: none;
    }

    #mobile-views-toggle {
      display: none;
    }

    body.mobile-touch-active #mobile-touch-controls {
      display: flex;
      align-items: flex-end;
      gap: 12px;
      position: fixed;
      left: calc(14px + env(safe-area-inset-left, 0px));
      bottom: calc(18px + env(safe-area-inset-bottom, 0px));
      z-index: 28;
      pointer-events: none;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }

    #mobile-joystick-base {
      pointer-events: auto;
      position: relative;
      width: 118px;
      height: 118px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.78);
      background: radial-gradient(circle, rgba(16, 26, 42, 0.22) 0%, rgba(12, 20, 34, 0.42) 100%);
      box-shadow: 0 6px 22px rgba(0, 0, 0, 0.34), inset 0 0 18px rgba(255, 255, 255, 0.10);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
    }

    #mobile-joystick-knob {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 32%, rgba(255, 252, 240, 0.88), rgba(226, 214, 188, 0.62));
      border: 1.5px solid rgba(255, 255, 255, 0.92);
      box-shadow: 0 3px 12px rgba(0, 0, 0, 0.38);
      pointer-events: none;
      will-change: transform;
      transition: transform 0.14s ease-out;
    }

    #mobile-joystick-base.dragging #mobile-joystick-knob {
      transition: none;
      background: radial-gradient(circle at 35% 32%, rgba(255, 252, 236, 0.96), rgba(246, 222, 162, 0.78));
    }

    #mobile-qe-pad {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding-bottom: 4px;
      pointer-events: none;
    }

    .mobile-qe-btn {
      pointer-events: auto;
      appearance: none;
      width: 46px;
      height: 46px;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.74);
      background: rgba(14, 22, 36, 0.56);
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.32);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      cursor: pointer;
      touch-action: none;
      transition: transform 0.1s ease, background 0.12s ease, border-color 0.12s ease;
    }

    .mobile-qe-btn svg {
      width: 20px;
      height: 20px;
      pointer-events: none;
    }

    .mobile-qe-btn.active {
      transform: scale(0.93);
      background: rgba(255, 214, 118, 0.38);
      border-color: rgba(255, 238, 184, 0.96);
    }

    @media (max-width: 360px), (max-height: 440px) {
      #mobile-joystick-base {
        width: 104px;
        height: 104px;
      }
      #mobile-joystick-knob {
        width: 42px;
        height: 42px;
      }
      .mobile-qe-btn {
        width: 42px;
        height: 42px;
      }
    }

    /* Mobile views toggle pill */
    body.mobile-touch-active #mobile-views-toggle {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid rgba(255, 224, 152, 0.56);
      background: linear-gradient(135deg, rgba(22, 34, 54, 0.86), rgba(36, 56, 86, 0.90));
      color: #fff8ea;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      white-space: nowrap;
      touch-action: manipulation;
    }

    body.mobile-touch-active.mobile-panel-open #mobile-views-toggle {
      background: linear-gradient(135deg, rgba(255, 214, 108, 0.88), rgba(242, 168, 72, 0.92));
      color: #243442;
      border-color: rgba(255, 247, 220, 0.88);
    }

    /* World HUD layout worlds: prevent #uhud-br / #uhud-bl overlap with joystick */
    body.uhud.mobile-touch-active #uhud-br {
      left: auto !important;
      right: calc(12px + env(safe-area-inset-right, 0px)) !important;
      bottom: calc(18px + env(safe-area-inset-bottom, 0px)) !important;
      max-width: calc(100vw - 198px) !important;
      align-items: flex-end !important;
    }

    body.uhud.mobile-touch-active #uhud-br > .uhud-panel {
      display: none !important;
    }

    body.uhud.mobile-touch-active.mobile-panel-open #uhud-br > .uhud-panel {
      display: flex !important;
      position: fixed !important;
      left: 12px !important;
      right: 12px !important;
      bottom: calc(152px + env(safe-area-inset-bottom, 0px)) !important;
      max-width: none !important;
      justify-content: center !important;
      z-index: 36 !important;
    }

    body.uhud.mobile-touch-active #uhud-bl > .uhud-badge {
      display: none !important;
    }

    body.uhud.mobile-touch-active #uhud-bl {
      bottom: calc(152px + env(safe-area-inset-bottom, 0px)) !important;
    }

    body.uhud.mobile-touch-active .dragon-lore-card,
    body.uhud.mobile-touch-active .info-card {
      bottom: calc(152px + env(safe-area-inset-bottom, 0px)) !important;
    }

    /* Valley reference page (ghibli-valley.html): non-uhud mobile layout */
    body:not(.uhud).mobile-touch-active #mobile-views-toggle {
      position: fixed;
      right: calc(12px + env(safe-area-inset-right, 0px));
      bottom: calc(18px + env(safe-area-inset-bottom, 0px));
      z-index: 28;
      display: inline-flex;
    }

    body:not(.uhud).mobile-touch-active.hud-hidden #mobile-views-toggle {
      opacity: 0 !important;
      pointer-events: none !important;
    }

    body:not(.uhud).mobile-touch-active .hud-badge {
      display: none !important;
    }

    body:not(.uhud).mobile-touch-active .hud-controls {
      display: none !important;
    }

    body:not(.uhud).mobile-touch-active.mobile-panel-open .hud-controls {
      display: flex !important;
      position: fixed !important;
      left: 12px !important;
      right: 12px !important;
      bottom: calc(152px + env(safe-area-inset-bottom, 0px)) !important;
      max-width: none !important;
      justify-content: center !important;
      z-index: 36 !important;
    }

    body:not(.uhud).mobile-touch-active #btn-focus-hero {
      right: calc(12px + env(safe-area-inset-right, 0px)) !important;
      bottom: calc(64px + env(safe-area-inset-bottom, 0px)) !important;
    }

    body:not(.uhud).mobile-touch-active #btn-hero-closeup {
      bottom: calc(64px + env(safe-area-inset-bottom, 0px)) !important;
    }

    body:not(.uhud).mobile-touch-active #btn-bgm-toggle {
      right: calc(12px + env(safe-area-inset-right, 0px)) !important;
      bottom: calc(106px + env(safe-area-inset-bottom, 0px)) !important;
    }
  `;

  function detectLang() {
    const btn = doc.getElementById('btn-lang');
    const txt = btn ? String(btn.textContent || '').trim() : '';
    if (txt) {
      if (/[\u4e00-\u9fff]/.test(txt)) return 'en';
      if (/\b(en|english)\b/i.test(txt)) return 'zh';
    }
    const I18N = RPG.I18N;
    if (I18N && typeof I18N.getLang === 'function') {
      return I18N.getLang() === 'en' ? 'en' : 'zh';
    }
    if (doc.documentElement.lang) {
      return /^zh/i.test(doc.documentElement.lang) ? 'zh' : 'en';
    }
    return 'zh';
  }

  let built = false;
  let rootEl = null;
  let joyBase = null;
  let joyKnob = null;
  let btnUp = null;
  let btnDown = null;
  let viewsToggle = null;
  let joyPointerId = null;
  const heldKeys = new Set();

  function dispatchVirtualKey(type, code) {
    const key = KEY_CHARS[code] || code;
    let ev;
    try {
      ev = new KeyboardEvent(type, {
        code,
        key,
        bubbles: true,
        cancelable: true
      });
    } catch (_) {
      ev = doc.createEvent('Event');
      ev.initEvent(type, true, true);
      ev.code = code;
      ev.key = key;
    }
    global.dispatchEvent(ev);
  }

  function setVirtualKey(code, pressed) {
    const isHeld = heldKeys.has(code);
    if (pressed && !isHeld) {
      heldKeys.add(code);
      dispatchVirtualKey('keydown', code);
    } else if (!pressed && isHeld) {
      heldKeys.delete(code);
      dispatchVirtualKey('keyup', code);
    }
  }

  function releaseAllKeys() {
    const active = Array.from(heldKeys);
    for (let i = 0; i < active.length; i++) {
      setVirtualKey(active[i], false);
    }
  }

  function resetJoystick() {
    joyPointerId = null;
    if (joyBase) joyBase.classList.remove('dragging');
    if (joyKnob) joyKnob.style.transform = 'translate3d(0px, 0px, 0px)';
    for (let i = 0; i < JOY_KEYS.length; i++) {
      setVirtualKey(JOY_KEYS[i], false);
    }
  }

  function updateJoystickFromPoint(clientX, clientY) {
    if (!joyBase || !joyKnob) return;
    const baseRect = joyBase.getBoundingClientRect();
    const knobRect = joyKnob.getBoundingClientRect();
    const borderW = parseFloat(global.getComputedStyle(joyBase).borderLeftWidth) || 2;
    const outerInnerRadius = baseRect.width / 2 - borderW;
    const knobRadius = knobRect.width / 2;
    const maxTravel = Math.max(0, outerInnerRadius - knobRadius - 2);
    if (maxTravel <= 0) return;

    const cx = baseRect.left + baseRect.width / 2;
    const cy = baseRect.top + baseRect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxTravel && dist > 0) {
      const s = maxTravel / dist;
      dx *= s;
      dy *= s;
    }

    joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;

    const nx = dx / maxTravel;
    const ny = dy / maxTravel;
    const mag = Math.hypot(nx, ny);

    if (mag < DEADZONE) {
      setVirtualKey('KeyW', false);
      setVirtualKey('KeyS', false);
      setVirtualKey('KeyA', false);
      setVirtualKey('KeyD', false);
      return;
    }

    const ux = nx / mag;
    const uy = ny / mag;
    setVirtualKey('KeyW', uy < -SECTOR_THRESHOLD);
    setVirtualKey('KeyS', uy > SECTOR_THRESHOLD);
    setVirtualKey('KeyA', ux < -SECTOR_THRESHOLD);
    setVirtualKey('KeyD', ux > SECTOR_THRESHOLD);
  }

  function bindQeButton(btn, code) {
    let activePointerId = null;

    const release = (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      activePointerId = null;
      btn.classList.remove('active');
      setVirtualKey(code, false);
    };

    btn.addEventListener('pointerdown', (e) => {
      if (activePointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      activePointerId = e.pointerId;
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      btn.classList.add('active');
      setVirtualKey(code, true);
    });

    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);

    btn._resetMobileQe = () => {
      activePointerId = null;
      btn.classList.remove('active');
      setVirtualKey(code, false);
    };
  }

  function refreshViewsToggleLabel() {
    if (!viewsToggle) return;
    const en = detectLang() === 'en';
    const open = doc.body.classList.contains('mobile-panel-open');
    if (open) {
      viewsToggle.textContent = en ? '✕ Close' : '✕ 收起';
      viewsToggle.setAttribute('aria-expanded', 'true');
    } else {
      viewsToggle.textContent = en ? '🎛️ Views' : '🎛️ 视角';
      viewsToggle.setAttribute('aria-expanded', 'false');
    }
  }

  function resetAllControls() {
    resetJoystick();
    if (btnUp && btnUp._resetMobileQe) btnUp._resetMobileQe();
    if (btnDown && btnDown._resetMobileQe) btnDown._resetMobileQe();
    releaseAllKeys();
  }

  function build() {
    if (built || !doc.body) return;
    built = true;

    if (!doc.getElementById('mobile-controls-css')) {
      const style = doc.createElement('style');
      style.id = 'mobile-controls-css';
      style.textContent = CSS;
      doc.head.appendChild(style);
    }

    rootEl = doc.createElement('div');
    rootEl.id = 'mobile-touch-controls';
    rootEl.setAttribute('aria-label', 'Touch movement controls');

    joyBase = doc.createElement('div');
    joyBase.id = 'mobile-joystick-base';
    joyKnob = doc.createElement('div');
    joyKnob.id = 'mobile-joystick-knob';
    joyBase.appendChild(joyKnob);

    const qePad = doc.createElement('div');
    qePad.id = 'mobile-qe-pad';

    btnUp = doc.createElement('button');
    btnUp.id = 'mobile-btn-up';
    btnUp.type = 'button';
    btnUp.className = 'mobile-qe-btn';
    btnUp.setAttribute('data-key', 'KeyQ');
    btnUp.setAttribute('aria-label', 'Ascend (Q)');
    btnUp.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';

    btnDown = doc.createElement('button');
    btnDown.id = 'mobile-btn-down';
    btnDown.type = 'button';
    btnDown.className = 'mobile-qe-btn';
    btnDown.setAttribute('data-key', 'KeyE');
    btnDown.setAttribute('aria-label', 'Descend (E)');
    btnDown.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>';

    qePad.appendChild(btnUp);
    qePad.appendChild(btnDown);
    rootEl.appendChild(joyBase);
    rootEl.appendChild(qePad);
    doc.body.appendChild(rootEl);

    viewsToggle = doc.createElement('button');
    viewsToggle.id = 'mobile-views-toggle';
    viewsToggle.type = 'button';
    viewsToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      doc.body.classList.toggle('mobile-panel-open');
      refreshViewsToggleLabel();
    });
    doc.body.appendChild(viewsToggle);
    refreshViewsToggleLabel();

    // Prevent WebView scrolling or OrbitControls camera drag on touch controls
    const stopTouch = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    rootEl.addEventListener('touchstart', stopTouch, { passive: false });
    rootEl.addEventListener('touchmove', stopTouch, { passive: false });

    // Joystick pointer handling
    joyBase.addEventListener('pointerdown', (e) => {
      if (joyPointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      joyPointerId = e.pointerId;
      try { joyBase.setPointerCapture(e.pointerId); } catch (_) {}
      joyBase.classList.add('dragging');
      updateJoystickFromPoint(e.clientX, e.clientY);
    });

    joyBase.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      e.stopPropagation();
      updateJoystickFromPoint(e.clientX, e.clientY);
    });

    const onJoyEnd = (e) => {
      if (joyPointerId === null || e.pointerId !== joyPointerId) return;
      resetJoystick();
    };
    joyBase.addEventListener('pointerup', onJoyEnd);
    joyBase.addEventListener('pointercancel', onJoyEnd);
    joyBase.addEventListener('lostpointercapture', onJoyEnd);

    // Q / E buttons
    bindQeButton(btnUp, 'KeyQ');
    bindQeButton(btnDown, 'KeyE');

    // Close mobile views panel when tapping canvas
    const canvasWrap = doc.getElementById('canvas-container');
    if (canvasWrap) {
      canvasWrap.addEventListener('pointerdown', () => {
        if (doc.body.classList.contains('mobile-panel-open')) {
          doc.body.classList.remove('mobile-panel-open');
          refreshViewsToggleLabel();
        }
      });
    }

    // Mobile media query synchronization
    const mq = global.matchMedia ? global.matchMedia(MOBILE_QUERY) : null;
    const syncMobileState = (matches) => {
      doc.body.classList.toggle('mobile-touch-active', Boolean(matches));
      if (!matches) {
        doc.body.classList.remove('mobile-panel-open');
        resetAllControls();
        refreshViewsToggleLabel();
      }
    };
    if (mq) {
      syncMobileState(mq.matches);
      const onChange = (ev) => syncMobileState(ev.matches);
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
      else if (typeof mq.addListener === 'function') mq.addListener(onChange);
    }

    // Language sync
    const langBtn = doc.getElementById('btn-lang');
    if (langBtn && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => setTimeout(refreshViewsToggleLabel, 0))
        .observe(langBtn, { childList: true, characterData: true, subtree: true });
    }
    if (RPG.I18N && typeof RPG.I18N.subscribe === 'function') {
      RPG.I18N.subscribe(() => setTimeout(refreshViewsToggleLabel, 0));
    }

    // Safety cleanup on focus loss / hide
    global.addEventListener('blur', resetAllControls);
    global.addEventListener('pagehide', resetAllControls);
    doc.addEventListener('visibilitychange', () => {
      if (doc.hidden) resetAllControls();
    });
  }

  RPG.MobileControls = {
    reset: resetAllControls,
    refreshLabels: refreshViewsToggleLabel
  };

  if (doc.body) build();
  else doc.addEventListener('DOMContentLoaded', build, { once: true });
})(window);
