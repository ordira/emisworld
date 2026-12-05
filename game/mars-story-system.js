(function (global) {
  'use strict';

  function injectStyles() {
    if (document.getElementById('mars-story-styles')) return;
    const style = document.createElement('style');
    style.id = 'mars-story-styles';
    style.textContent = `
      .ms-overlay {
        position: fixed;
        inset: 0;
        z-index: 165;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: radial-gradient(circle at 50% 42%, rgba(28, 16, 48, 0.72), rgba(6, 8, 18, 0.86));
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: background 0.45s ease;
      }
      .ms-overlay.active {
        display: flex;
      }
      .ms-overlay.docked {
        align-items: flex-end;
        padding-bottom: 18px;
        background: linear-gradient(to top, rgba(6, 10, 26, 0.74) 0%, rgba(8, 12, 30, 0.24) 36%, rgba(0, 0, 0, 0) 65%);
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
      }
      .ms-card {
        width: min(740px, 95vw);
        max-height: 86vh;
        overflow-y: auto;
        border-radius: 20px;
        padding: 20px 24px;
        background: linear-gradient(155deg, rgba(20, 16, 42, 0.96), rgba(11, 14, 30, 0.96));
        color: #f3f6ff;
        border: 1.5px solid rgba(159, 216, 255, 0.52);
        box-shadow: 0 24px 68px rgba(0, 0, 0, 0.72), 0 0 36px rgba(138, 164, 255, 0.24), inset 0 0 26px rgba(159, 216, 255, 0.08);
        transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease;
      }
      .ms-overlay.docked .ms-card {
        width: min(820px, 95vw);
        max-height: 33vh;
        padding: 15px 20px;
        background: linear-gradient(160deg, rgba(16, 18, 44, 0.90), rgba(10, 12, 28, 0.92));
        border-color: rgba(185, 224, 255, 0.74);
        box-shadow: 0 18px 52px rgba(0, 0, 0, 0.72), 0 0 38px rgba(159, 216, 255, 0.32);
      }
      .ms-card.theme-pyro {
        border-color: rgba(255, 142, 74, 0.68);
        box-shadow: 0 24px 68px rgba(0, 0, 0, 0.75), 0 0 34px rgba(255, 108, 48, 0.26);
      }
      .ms-layout {
        display: flex;
        gap: 18px;
        align-items: stretch;
      }
      .ms-portrait-box {
        flex: 0 0 142px;
        width: 142px;
        min-height: 162px;
        border-radius: 16px;
        overflow: hidden;
        border: 1.5px solid rgba(176, 220, 255, 0.55);
        background: radial-gradient(circle at 50% 35%, rgba(114, 146, 255, 0.28), rgba(10, 14, 30, 0.94));
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ms-overlay.docked .ms-portrait-box {
        flex: 0 0 112px;
        width: 112px;
        min-height: 118px;
      }
      .ms-card.theme-pyro .ms-portrait-box {
        border-color: rgba(255, 146, 84, 0.65);
        background: radial-gradient(circle at 50% 35%, rgba(255, 102, 46, 0.25), rgba(22, 10, 12, 0.95));
      }
      .ms-portrait-box img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 18%;
        display: block;
      }
      .ms-portrait-svg {
        width: 100%;
        height: 100%;
        padding: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ms-body {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
      }
      .ms-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ms-speaker-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ms-speaker-name {
        font-size: 16px;
        font-weight: 800;
        letter-spacing: 0.4px;
        color: #f8fbff;
      }
      .ms-role-pill {
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        background: rgba(159, 216, 255, 0.16);
        border: 1px solid rgba(159, 216, 255, 0.36);
        color: #bfe6ff;
      }
      .ms-card.theme-pyro .ms-role-pill {
        background: rgba(255, 134, 68, 0.18);
        border-color: rgba(255, 146, 84, 0.42);
        color: #ffd3b0;
      }
      .ms-close-btn {
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(255, 255, 255, 0.08);
        color: #e6efff;
        padding: 4px 10px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 700;
      }
      .ms-close-btn:hover {
        background: rgba(255, 255, 255, 0.18);
      }
      .ms-speech {
        font-size: 15px;
        line-height: 1.72;
        color: #f2f6ff;
        min-height: 76px;
        cursor: pointer;
        padding: 6px 2px;
      }
      .ms-overlay.docked .ms-speech {
        min-height: 52px;
        font-size: 14.5px;
        line-height: 1.6;
      }
      .ms-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        border-top: 1px solid rgba(176, 216, 255, 0.18);
        padding-top: 10px;
      }
      .ms-hint {
        font-size: 12px;
        color: rgba(208, 224, 255, 0.72);
      }
      .ms-btn {
        appearance: none;
        border: 1px solid rgba(159, 216, 255, 0.46);
        background: rgba(30, 44, 88, 0.86);
        color: #eef6ff;
        border-radius: 11px;
        padding: 8px 16px;
        font-size: 13.5px;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.18s ease;
      }
      .ms-btn:hover {
        transform: translateY(-1px);
        background: rgba(48, 68, 128, 0.96);
      }
      .ms-btn.primary {
        border: none;
        background: linear-gradient(135deg, #60a5fa, #a78bfa 55%, #38bdf8);
        color: #071024;
        box-shadow: 0 0 22px rgba(136, 178, 255, 0.48);
      }
      .ms-btn.pyro {
        border: none;
        background: linear-gradient(135deg, #fb923c, #f59e0b);
        color: #1c0c04;
        box-shadow: 0 0 20px rgba(251, 146, 60, 0.42);
      }
      .ms-spirit-flash {
        position: fixed;
        inset: 0;
        z-index: 162;
        pointer-events: none;
        opacity: 0;
        background: radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.94) 0%, rgba(168, 228, 255, 0.72) 28%, rgba(167, 139, 250, 0.42) 58%, rgba(14, 18, 48, 0) 100%);
        transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ms-spirit-flash.active {
        opacity: 1;
      }
      @media (max-width: 620px) {
        .ms-layout { flex-direction: column; }
        .ms-portrait-box { flex: 0 0 auto; width: 100%; height: 140px; min-height: 140px; }
        .ms-overlay.docked .ms-portrait-box { display: none; }
        .ms-overlay.docked .ms-card { max-height: 46vh; }
      }
    `;
    document.head.appendChild(style);
  }

  function getRefs() {
    const RPG = global.GHIBLI_RPG || {};
    return { RPG, Store: RPG.PlayerStore, I18N: RPG.I18N };
  }

  function getMarsState() {
    const { Store } = getRefs();
    if (Store && typeof Store.getMarsStory === 'function') {
      return Store.getMarsStory();
    }
    return {
      pyroPostBattleSeen: false,
      spiritEyeOpened: false,
      crystalPortalOpened: false,
      secretPortalsHinted: false
    };
  }

  function updateMarsState(patch) {
    const { Store } = getRefs();
    if (Store && typeof Store.updateMarsStory === 'function') {
      return Store.updateMarsStory(patch);
    }
    return getMarsState();
  }

  function hasBeatenPyroOnce() {
    const { Store } = getRefs();
    if (!Store || typeof Store.getBossClearRecord !== 'function') return false;
    const rec = Store.getBossClearRecord('boss_pyro_overlord', {
      maxClears: 3,
      portalPermanentClears: 3,
      requiresClues: false,
      requiresNpcs: false
    });
    return Number(rec.count || 0) >= 1;
  }

  function shouldInterceptElderTalk() {
    const ms = getMarsState();
    if (hasBeatenPyroOnce() && !ms.crystalPortalOpened) {
      return 'awaken_light_city';
    }
    if (ms.crystalPortalOpened && !ms.secretPortalsHinted) {
      return 'secret_portals_hint';
    }
    return null;
  }

  function resolveHeroMeta(lang) {
    const { Store } = getRefs();
    const isBoy = Boolean(Store && typeof Store.getPlayerGender === 'function' && Store.getPlayerGender() === 'boy');
    if (isBoy) {
      return {
        portrait: 'assets/npcs/heroes/fred.png',
        name: lang === 'en' ? 'Fred' : '弗雷德 · Fred',
        role: lang === 'en' ? 'Wind Valley Explorer' : '风之河谷少年旅人'
      };
    }
    return {
      portrait: 'assets/npcs/heroes/emi.png',
      name: lang === 'en' ? 'Emi' : '艾米 · Emi',
      role: lang === 'en' ? 'Wind Valley Traveler' : '风之河谷少女旅人'
    };
  }

  function formatHero(text, lang) {
    const { Store } = getRefs();
    const raw = String(text || '');
    const hero = resolveHeroMeta(lang);
    const shortName = lang === 'en' ? hero.name : hero.name.split(' · ')[0];
    const replaced = raw.replace(/\{hero\}/g, shortName);
    if (Store && typeof Store.formatHeroText === 'function') {
      return Store.formatHeroText(replaced, lang);
    }
    return replaced;
  }

  const PYRO_BOSS_SVG = `
    <div class="ms-portrait-svg" aria-hidden="true">
      <svg viewBox="0 0 120 120" width="104" height="104">
        <defs>
          <radialGradient id="pyroCoreGrad" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stop-color="#fff4b8" />
            <stop offset="45%" stop-color="#ff7a29" />
            <stop offset="100%" stop-color="#7c1d10" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="52" fill="rgba(255,96,36,0.18)" stroke="rgba(255,168,94,0.65)" stroke-width="2" />
        <path d="M28 84 L38 42 L26 24 L48 36 L60 14 L72 36 L94 24 L82 42 L92 84 L60 98 Z" fill="#2a1112" stroke="#ff944d" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="60" cy="62" r="18" fill="url(#pyroCoreGrad)" />
        <path d="M44 52 L55 58 L46 62 Z" fill="#fff099" />
        <path d="M76 52 L65 58 L74 62 Z" fill="#fff099" />
        <path d="M48 76 Q60 84 72 76" fill="none" stroke="#ffba6a" stroke-width="3" stroke-linecap="round" />
      </svg>
    </div>
  `;

  function ensureOverlay() {
    injectStyles();
    let flash = document.getElementById('ms-spirit-flash');
    if (!flash) {
      flash = document.createElement('div');
      flash.id = 'ms-spirit-flash';
      flash.className = 'ms-spirit-flash';
      document.body.appendChild(flash);
    }
    let bg = document.getElementById('ms-overlay');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'ms-overlay';
      bg.className = 'ms-overlay';
      bg.innerHTML = '<div class="ms-card" id="ms-card"></div>';
      document.body.appendChild(bg);
    }
    return { bg, card: document.getElementById('ms-card'), flash };
  }

  function playSpiritFlash() {
    const { flash } = ensureOverlay();
    flash.classList.add('active');
    setTimeout(() => flash.classList.remove('active'), 900);
  }

  let activeSession = null;
  let typeTimer = null;
  let mountedWorldOpts = null;
  let postBossTimer = null;

  function clearTypeTimer() {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }

  function isOpen() {
    const bg = document.getElementById('ms-overlay');
    return Boolean(bg && bg.classList.contains('active'));
  }

  function close() {
    clearTypeTimer();
    const bg = document.getElementById('ms-overlay');
    if (bg) bg.classList.remove('active', 'docked');
    activeSession = null;
  }

  function runBeatSequence(opts) {
    const {
      theme = 'light',
      beats = [],
      lang = 'zh',
      onBeatEnter = null,
      onComplete = null
    } = opts || {};

    if (!Array.isArray(beats) || beats.length === 0) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    const { bg, card } = ensureOverlay();
    bg.classList.add('active');
    bg.classList.remove('docked');
    card.className = 'ms-card' + (theme === 'pyro' ? ' theme-pyro' : '');

    activeSession = {
      idx: 0,
      beats,
      lang,
      onBeatEnter,
      onComplete,
      advance: null
    };

    const renderBeat = () => {
      if (!activeSession) return;
      clearTypeTimer();
      const idx = activeSession.idx;
      const b = activeSession.beats[idx];
      const isEn = activeSession.lang === 'en';
      const isLast = idx >= activeSession.beats.length - 1;

      if (b.docked) bg.classList.add('docked');
      else bg.classList.remove('docked');

      if (typeof activeSession.onBeatEnter === 'function') {
        activeSession.onBeatEnter(idx, b);
      }

      const hero = resolveHeroMeta(activeSession.lang);
      let speakerName = '';
      let roleText = '';
      let portraitHtml = '';
      if (b.speaker === 'hero') {
        speakerName = hero.name;
        roleText = hero.role;
        portraitHtml = `<img src="${hero.portrait}" alt="${speakerName}" />`;
      } else if (b.speaker === 'pyro') {
        speakerName = isEn ? 'Abyssal Magma Overlord' : '地心炽焰魔君 · 炎狱霸主';
        roleText = isEn ? 'Mars 3D Crust Guardian' : '火星物质层守护者';
        portraitHtml = PYRO_BOSS_SVG;
      } else {
        speakerName = isEn ? 'Martian Light Elder · Xinglan' : '火星光体长老 · 星澜';
        roleText = isEn ? '4D Light-Body Mentor' : '四维光体城引路人';
        portraitHtml = `<img src="assets/npcs/mars-world/npc_mrs_elder.png" alt="${speakerName}" />`;
      }

      const line = formatHero(isEn ? (b.textEn || b.text) : (b.text || b.textEn), activeSession.lang);
      const btnText = b.ctaText
        ? formatHero(isEn ? (b.ctaTextEn || b.ctaText) : b.ctaText, activeSession.lang)
        : (isLast
          ? (isEn ? 'Continue ✨' : '明白 ✨')
          : (isEn ? 'Next ▶' : '继续 ▶'));
      const btnCls = b.ctaPrimary ? (theme === 'pyro' ? 'ms-btn pyro' : 'ms-btn primary') : 'ms-btn primary';

      card.innerHTML = `
        <div class="ms-layout">
          <div class="ms-portrait-box">${portraitHtml}</div>
          <div class="ms-body">
            <div class="ms-head">
              <div class="ms-speaker-wrap">
                <span class="ms-speaker-name">${speakerName}</span>
                <span class="ms-role-pill">${roleText}</span>
              </div>
              <button type="button" class="ms-close-btn" id="ms-close-btn" aria-label="Close">✕</button>
            </div>
            <div class="ms-speech" id="ms-speech"><span id="ms-type-text"></span></div>
            <div class="ms-foot">
              <span class="ms-hint">${idx + 1} / ${activeSession.beats.length} · ${isEn ? 'Click text or press Space' : '点击文字或按 Space 继续'}</span>
              <button type="button" class="${btnCls}" id="ms-next-btn">${btnText}</button>
            </div>
          </div>
        </div>
      `;

      const textEl = document.getElementById('ms-type-text');
      let pos = 0;
      let doneTyping = false;
      const finishTyping = () => {
        clearTypeTimer();
        doneTyping = true;
        if (textEl) textEl.textContent = line;
      };
      typeTimer = setInterval(() => {
        pos += 2;
        if (pos >= line.length) {
          finishTyping();
        } else if (textEl) {
          textEl.textContent = line.slice(0, pos);
        }
      }, 18);

      const advance = () => {
        if (!doneTyping) {
          finishTyping();
          return;
        }
        if (typeof b.onNext === 'function') {
          b.onNext();
        }
        if (!isLast) {
          activeSession.idx += 1;
          renderBeat();
          return;
        }
        const cb = activeSession.onComplete;
        close();
        if (typeof cb === 'function') cb();
      };

      activeSession.advance = advance;
      document.getElementById('ms-close-btn')?.addEventListener('click', close);
      document.getElementById('ms-speech')?.addEventListener('click', advance);
      document.getElementById('ms-next-btn')?.addEventListener('click', advance);
    };

    renderBeat();
  }

  function resolveLang(opts) {
    if (opts && opts.lang) return opts.lang;
    if (mountedWorldOpts && typeof mountedWorldOpts.getLang === 'function') return mountedWorldOpts.getLang();
    const { I18N } = getRefs();
    return (I18N && typeof I18N.getLang === 'function' && I18N.getLang()) || 'zh';
  }

  function notifyHudAndToast(opts, msgZh, msgEn) {
    const lang = resolveLang(opts);
    const msg = formatHero(lang === 'en' ? msgEn : msgZh, lang);
    const wrpg = (mountedWorldOpts && typeof mountedWorldOpts.getWorldRpg === 'function' && mountedWorldOpts.getWorldRpg())
      || global.GHIBLI_RPG?.WorldRpgActive;
    if (opts && typeof opts.refreshHud === 'function') opts.refreshHud();
    else if (wrpg && typeof wrpg.refreshHud === 'function') wrpg.refreshHud();

    if (opts && typeof opts.showToast === 'function') opts.showToast(msg);
    else if (wrpg && typeof wrpg.showToast === 'function') wrpg.showToast(msg);
  }

  function openPyroPostBattleDialogue(opts = {}) {
    const lang = resolveLang(opts);
    const beats = [
      {
        speaker: 'pyro',
        text: '等等，勇敢的小旅人 {hero}……你虽然凭借智慧与定力击败了我，但别急着寻找离开火星的出口——现在你还不能穿过通往水晶世界的时空隧道！',
        textEn: 'Hold on, brave {hero}... You overcame my magma flames with calm wisdom, yet you cannot step through the Time Portal to Crystal World just yet!'
      },
      {
        speaker: 'hero',
        text: '咦？为什么呢，地心炽焰魔君？以前每当打败守护者，时空隧道不是都会立刻敞开吗？',
        textEn: 'Huh? Why not, Abyssal Magma Overlord? In every earlier realm, defeating the guardian opened the Time Portal right away!'
      },
      {
        speaker: 'pyro',
        text: '哈哈！我只守护火星的三维物质外壳——赤红的沙丘、古老的岩石和地下沸腾的熔岩。真正的火星奇迹，光靠拳脚可看不见！',
        textEn: 'Haha! I guard only Mars’s 3D material crust—red dunes, basalt ridges, and molten magma beneath. The true wonder of Mars cannot be unlocked by battle alone!'
      },
      {
        speaker: 'pyro',
        text: '去重新找「火星光体长老 · 星澜」对话吧。既然你已通过烈焰试炼，长老会亲手为你开启「灵视之眼」，带你看见火星真正的高维光体圣城，并为你打开通往水晶世界的时空隧道！',
        textEn: 'Go speak again with Martian Light Elder · Xinglan. Now that you passed my fiery trial, the Elder will open your Spirit Sight Eye, reveal the Floating Light City above Mars, and open the Time Portal to Crystal World!'
      },
      {
        speaker: 'hero',
        text: '原来如此！谢谢你的指引——我这就去找火星光体长老 · 星澜！',
        textEn: 'So that’s the secret! Thank you—I’ll go speak with Martian Light Elder · Xinglan right away!',
        ctaText: '前往寻找光体长老 ✨',
        ctaTextEn: 'Seek Light Elder Xinglan ✨',
        ctaPrimary: true
      }
    ];

    runBeatSequence({
      theme: 'pyro',
      lang,
      beats,
      onComplete: () => {
        updateMarsState({ pyroPostBattleSeen: true });
        if (mountedWorldOpts && typeof mountedWorldOpts.onFocusElder === 'function') {
          mountedWorldOpts.onFocusElder();
        } else {
          global.MARS_WORLD?.focusLightElder?.();
        }
        notifyHudAndToast(
          opts,
          '✨ 请前往寻找「火星光体长老 · 星澜 (-10, 16)」开启灵视之眼！',
          '✨ Seek out Martian Light Elder · Xinglan (-10, 16) to open Spirit Sight!'
        );
      }
    });
  }

  function openLightCityAwakeningDialogue(opts = {}) {
    const lang = resolveLang(opts);
    const revealCity = () => {
      playSpiritFlash();
      updateMarsState({ pyroPostBattleSeen: true, spiritEyeOpened: true });
      if (mountedWorldOpts && typeof mountedWorldOpts.onRevealLightCity === 'function') {
        mountedWorldOpts.onRevealLightCity(false);
      } else {
        global.MARS_WORLD?.revealLightCity?.(false);
      }
    };

    const beats = [
      {
        speaker: 'elder',
        text: '欢迎回来，{hero}。地心炽焰魔君已把你的勇气与定力传音于我——你心里不再被燥热与表象蒙尘，终于到了真正「看见」火星的时刻。',
        textEn: 'Welcome back, {hero}. The Magma Overlord’s ember-echo told me you passed his trial—your mind is clear of surface illusions, ready to truly see Mars.'
      },
      {
        speaker: 'hero',
        text: '长老，我站在赤红沙漠里四处张望，可除了金字塔、探测车和岩石以外，真正的高维火星到底藏在哪里呀？',
        textEn: 'Elder, I’ve looked across the red desert—beyond the pyramid, rovers, and ridges, where is the true higher-dimensional Mars?'
      },
      {
        speaker: 'elder',
        text: '闭上急切的双眼，静心感受这束星澜灵光……现在，让我帮助你开启「灵视之眼」——仰望火星的穹顶之上吧！',
        textEn: 'Quiet your eager eyes and breathe with the starlight... Now, let me help open your Spirit Sight Eye—and gaze above the Martian sky!',
        ctaText: '👁️‍🗨️ 开启灵视之眼 · 仰望火星上空',
        ctaTextEn: '👁️‍🗨️ Open Spirit Sight Eye · Gaze Skyward',
        ctaPrimary: true,
        onNext: revealCity
      },
      {
        speaker: 'hero',
        docked: true,
        text: '哇……快看火星上空！整座半透明的宏伟光城凭空漂浮在星尘与柔光之中！里面有层层高楼、殿宇建筑、发光的梯田田野、宁静的村落、蜿蜒流淌的光河与光桥道路……还有好多像长老一样发光的身影在城间穿梭！',
        textEn: 'Whoa... look up above Mars! A vast translucent city of living light is floating amid soft glow and twinkling stars—with tall towers, grand halls, luminous terraced fields, peaceful villages, a flowing River of Light, bright roads, and so many glowing Elders moving gracefully through it!'
      },
      {
        speaker: 'elder',
        docked: true,
        text: '这便是悬浮于四维灵光中的「火星光体城」。正如你所见，它如火星光之长老一般半透明地漂浮着，周身环绕着温柔的星辉与点点流光，不沾染一粒尘埃，也不破坏地面一丝山川。',
        textEn: 'This is our Martian Floating Light City. Like us Light Elders, it floats translucently in gentle luminescence and scattered starlight—leaving the red canyons below unspoiled.'
      },
      {
        speaker: 'elder',
        docked: true,
        text: '很久以前，火星光体人在与「七彩水晶世界」共振、获得了纯净的水晶灵力以后，便一步步蜕变为四维度的光体生命，并在火星上空筑起了这座光体城。',
        textEn: 'Long ago, after the Martian Light People resonated with the Rainbow Crystal World and obtained its pure Crystal Spiritual Power, we ascended into 4th-dimensional Light-Body beings—and built this Floating Light City above Mars.'
      },
      {
        speaker: 'hero',
        docked: true,
        text: '在获得了水晶世界的水晶灵力之后，成为四维度的光体生命……难怪只看三维物质表象时完全看不见，开启灵视之眼才能看见整座光体之城！',
        textEn: 'Obtaining Crystal Spiritual Power from the Crystal World and ascending into 4D Light-Body beings... No wonder mortal 3D eyes saw only desert—only the Spirit Sight Eye reveals this living Light City!'
      },
      {
        speaker: 'elder',
        docked: true,
        text: '你已经洞见了四维光体与水晶灵力的真谛。现在，我便为你正式开启通往「七彩水晶世界」的时空隧道——去迎接七脉轮的专注试炼吧！',
        textEn: 'You have truly grasped the harmony of 4D light and Crystal Energy. Now, I shall open the Time Portal leading directly to the Rainbow Crystal World for you!',
        ctaText: '🌈 开启通往七彩水晶世界的时空隧道',
        ctaTextEn: '🌈 Open Time Portal to Rainbow Crystal World',
        ctaPrimary: true
      }
    ];

    runBeatSequence({
      theme: 'light',
      lang,
      beats,
      onComplete: () => {
        updateMarsState({
          pyroPostBattleSeen: true,
          spiritEyeOpened: true,
          crystalPortalOpened: true
        });
        if (mountedWorldOpts && typeof mountedWorldOpts.onRevealCrystalPortal === 'function') {
          mountedWorldOpts.onRevealCrystalPortal(false);
        } else {
          global.MARS_WORLD?.revealCrystalPortal?.(false);
        }
        notifyHudAndToast(
          opts,
          '🌈 通往七彩水晶世界的时空隧道已显现！随时可再找火星光体长老对话，聆听火星上隐藏的秘密通道。',
          '🌈 The Time Portal to Rainbow Crystal World is now open! Speak with Light Elder Xinglan again to learn more Martian secrets.'
        );
      }
    });
  }

  function openSecretPortalsHintDialogue(opts = {}) {
    const lang = resolveLang(opts);
    const beats = [
      {
        speaker: 'elder',
        text: '通往七彩水晶世界的时空隧道已经为你打开，{hero}。不过在踏上水晶之旅前，你既已开启灵视之眼，我还要告诉你火星上另一个鲜为人知的秘密——',
        textEn: 'The Time Portal to Rainbow Crystal World now awaits you, {hero}. Yet before you step through, since your Spirit Sight Eye is awake, let me share one more Martian secret—'
      },
      {
        speaker: 'hero',
        text: '还有秘密？难道火星上除了光体城和水晶隧道，还藏着别的地方吗？',
        textEn: 'Another secret? Besides the Light City and the Crystal Portal, is something else hidden on Mars?'
      },
      {
        speaker: 'elder',
        text: '正是如此。在火星辽阔红岩的不同角落里，还隐匿着「两处通往异世界的秘密通道」。它们近乎半透明地融入火星的风沙与星光之中，不主动现身，也不会强求任何人进入。',
        textEn: 'Indeed. Tucked in quiet corners across Mars lie two secret passages leading to other worlds. Nearly transparent, they blend softly into Martian wind and starlight without calling out loudly.'
      },
      {
        speaker: 'elder',
        text: '其中一处静静浮现在西南方赤岩峡谷边缘的荒原中，隐约飘着青草与魔法林屋的气息；另一处则藏在东北方高原云影外的孤寂高处，回响着粉蓝云海城堡的星语微光。',
        textEn: 'One rests quietly out on the southwest red-canyon outskirts, carrying a faint scent of enchanted forest herbs; the other hides past the northeast highland ridges, humming softly with pastel sky-castle starlight.'
      },
      {
        speaker: 'hero',
        text: '两处近乎透明的异世界秘密通道……我会放慢脚步、用灵视之心认真去感应寻找它们的！谢谢长老！',
        textEn: 'Two nearly transparent secret passages to other worlds... I’ll slow down and sense carefully with Spirit Sight to find them! Thank you, Elder!',
        ctaText: '🔮 铭记于心 · 认真感应探索',
        ctaTextEn: '🔮 Keep in Heart · Sense & Explore',
        ctaPrimary: true
      }
    ];

    runBeatSequence({
      theme: 'light',
      lang,
      beats,
      onComplete: () => {
        updateMarsState({ secretPortalsHinted: true });
        notifyHudAndToast(
          opts,
          '🔮 长老提示：火星外围西南角与东北角藏有两处近透明异世界秘密通道，请认真感应寻找！',
          '🔮 Elder Hint: Two near-transparent secret otherworld passages hide near Mars’s SW & NE corners—sense carefully to find them!'
        );
      }
    });
  }

  function openElderStorySequence(opts = {}) {
    const mode = shouldInterceptElderTalk();
    if (mode === 'awaken_light_city') {
      openLightCityAwakeningDialogue(opts);
      return true;
    }
    if (mode === 'secret_portals_hint') {
      openSecretPortalsHintDialogue(opts);
      return true;
    }
    return false;
  }

  function checkPostBossTrigger() {
    if (isOpen()) return false;
    const ms = getMarsState();
    if (hasBeatenPyroOnce() && !ms.pyroPostBattleSeen && !ms.crystalPortalOpened) {
      openPyroPostBattleDialogue({});
      return true;
    }
    return false;
  }

  function mountMarsWorld(opts = {}) {
    mountedWorldOpts = opts;
    if (postBossTimer) {
      clearTimeout(postBossTimer);
      postBossTimer = null;
    }
    postBossTimer = setTimeout(() => {
      postBossTimer = null;
      checkPostBossTrigger();
    }, 650);
  }

  function renderNpcDoneExtraHtml(npc, lang) {
    if (!npc || npc.id !== 'npc_mrs_elder') return '';
    const isEn = lang === 'en';
    const ms = getMarsState();
    if (hasBeatenPyroOnce() && !ms.crystalPortalOpened) {
      return `
        <div style="margin:8px 0 4px;padding:10px 12px;border-radius:12px;background:rgba(124,58,237,0.12);border:1px solid rgba(167,139,250,0.45);">
          <button type="button" class="npcm-choice-btn primary" id="ms-hub-awaken-btn" style="width:100%;">
            👁️‍🗨️ ${isEn ? 'Open Spirit Sight Eye · Reveal Floating Light City' : '开启灵视之眼 · 显现火星光体城与水晶隧道'}
          </button>
        </div>
      `;
    }
    if (ms.crystalPortalOpened) {
      return `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 4px;">
          <button type="button" class="npcm-choice-btn gentle" id="ms-hub-replay-city-btn" style="flex:1 1 210px;">
            ✨ ${isEn ? 'Replay Light City Awakening' : '重温「火星光体城」灵视显影'}
          </button>
          <button type="button" class="npcm-choice-btn gentle" id="ms-hub-secrets-btn" style="flex:1 1 210px;">
            🔮 ${isEn ? 'Ask About the 2 Secret Passages' : '询问火星两处异世界秘密通道'}
          </button>
        </div>
      `;
    }
    return '';
  }

  function bindNpcDoneExtra(container, npc, ctx = {}) {
    if (!container || !npc || npc.id !== 'npc_mrs_elder') return;
    const awakenBtn = container.querySelector('#ms-hub-awaken-btn');
    if (awakenBtn) {
      awakenBtn.addEventListener('click', () => {
        if (typeof ctx.closeModal === 'function') ctx.closeModal();
        openLightCityAwakeningDialogue(ctx);
      });
    }
    const replayBtn = container.querySelector('#ms-hub-replay-city-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        if (typeof ctx.closeModal === 'function') ctx.closeModal();
        openLightCityAwakeningDialogue(ctx);
      });
    }
    const secretsBtn = container.querySelector('#ms-hub-secrets-btn');
    if (secretsBtn) {
      secretsBtn.addEventListener('click', () => {
        if (typeof ctx.closeModal === 'function') ctx.closeModal();
        openSecretPortalsHintDialogue(ctx);
      });
    }
  }

  window.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      close();
    } else if ((e.code === 'Space' || e.code === 'Enter') && activeSession && typeof activeSession.advance === 'function') {
      e.preventDefault();
      activeSession.advance();
    }
  });

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.MarsStory = {
    getMarsState,
    hasBeatenPyroOnce,
    shouldInterceptElderTalk,
    isOpen,
    close,
    openPyroPostBattleDialogue,
    openLightCityAwakeningDialogue,
    openSecretPortalsHintDialogue,
    openElderStorySequence,
    checkPostBossTrigger,
    mountMarsWorld,
    renderNpcDoneExtraHtml,
    bindNpcDoneExtra
  };
})(window);
