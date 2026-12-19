(function (global) {
  'use strict';

  function getRefs() {
    const RPG = global.GHIBLI_RPG || {};
    return {
      RPG,
      Store: RPG.PlayerStore || null,
      I18N: RPG.I18N || null,
      DATA: RPG.DATA || null
    };
  }

  let customGetLang = null;
  let mountedOpts = null;

  function isEnLang() {
    if (typeof customGetLang === 'function') {
      return customGetLang() === 'en';
    }
    const { I18N } = getRefs();
    if (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) {
      const dl = document.documentElement.lang.toLowerCase();
      if (dl.startsWith('zh')) return false;
      if (dl.startsWith('en')) return true;
    }
    return Boolean(I18N && I18N.getLang && I18N.getLang() === 'en');
  }

  function getHeroName() {
    const { Store } = getRefs();
    if (!Store || !Store.getState) return 'Emi';
    const st = Store.getState();
    return (st && (st.playerGender === 'boy' || st.avatarId === 'casual-boy')) ? 'Fred' : 'Emi';
  }

  function hasBeatenVanGoghBoss() {
    const { Store } = getRefs();
    if (!Store || !Store.getState) return false;
    const st = Store.getState();
    const rec = st && st.bossClears && st.bossClears.boss_vangogh_spirit;
    if (rec && (Number(rec.count) || 0) >= 1) return true;
    const bossRec = typeof Store.getBossClearRecord === 'function'
      ? Store.getBossClearRecord('boss_vangogh_spirit', { maxClears: 3, portalPermanentClears: 3 })
      : null;
    return Boolean(bossRec && (bossRec.count || 0) >= 1);
  }

  function getVanGoghState() {
    const { Store } = getRefs();
    if (Store && typeof Store.getVanGoghStory === 'function') {
      return Store.getVanGoghStory();
    }
    return { postBossDialogueDone: false, candyPortalOpened: false };
  }

  function isCandyPortalOpened() {
    const { Store } = getRefs();
    if (Store && typeof Store.hasTalkedCandyChocoNpc === 'function' && Store.hasTalkedCandyChocoNpc()) {
      return true;
    }
    return Boolean(getVanGoghState().candyPortalOpened);
  }

  function isOpen() {
    const root = typeof document !== 'undefined' ? document.getElementById('vg-story-modal-bg') : null;
    return Boolean(root && root.classList.contains('active'));
  }

  function injectStyles() {
    if (document.getElementById('vangogh-story-styles')) return;
    const style = document.createElement('style');
    style.id = 'vangogh-story-styles';
    style.textContent = `
      .vg-story-modal-bg {
        position: fixed;
        inset: 0;
        z-index: 168;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at center, rgba(22, 34, 78, 0.85), rgba(8, 12, 30, 0.94));
        backdrop-filter: blur(10px);
      }
      .vg-story-modal-bg.active { display: flex; }
      .vg-story-card {
        width: min(760px, 95vw);
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 20px;
        padding: 22px 24px;
        background: linear-gradient(155deg, rgba(21, 34, 74, 0.98), rgba(11, 18, 42, 0.98));
        color: #f8fafc;
        border: 1.5px solid rgba(250, 204, 21, 0.62);
        box-shadow: 0 24px 72px rgba(0, 0, 0, 0.72), inset 0 0 38px rgba(250, 204, 21, 0.12);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .vg-story-layout {
        display: flex;
        gap: 18px;
        align-items: stretch;
        margin-bottom: 14px;
      }
      .vg-story-portrait {
        flex: 0 0 212px;
        width: 212px;
        height: 296px;
        min-height: 296px;
        border-radius: 16px;
        overflow: hidden;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid rgba(250, 204, 21, 0.78);
        box-shadow: 0 0 28px rgba(250, 204, 21, 0.25);
        background: radial-gradient(circle at 50% 42%, #294c96 0%, #111f48 64%, #080f28 100%);
      }
      .vg-story-portrait::after {
        content: '';
        position: absolute;
        inset: auto 0 0 0;
        height: 32%;
        background: linear-gradient(180deg, rgba(8, 16, 40, 0) 0%, rgba(8, 16, 40, 0.78) 100%);
        pointer-events: none;
        z-index: 1;
      }
      .vg-story-portrait-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center center;
        display: block;
      }
      .vg-story-cap {
        position: absolute;
        left: 8px;
        right: 8px;
        bottom: 8px;
        z-index: 2;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(8, 16, 40, 0.88);
        border: 1px solid rgba(250, 204, 21, 0.58);
        color: #fde68a;
        font-size: 11.5px;
        font-weight: 800;
        text-align: center;
      }
      @media (max-width: 640px) {
        .vg-story-layout { flex-direction: column; }
        .vg-story-portrait { flex: 0 0 auto; width: 196px; height: 274px; min-height: 274px; margin: 0 auto; }
      }
      .vg-story-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        background: rgba(250, 204, 21, 0.16);
        border: 1px solid rgba(250, 204, 21, 0.48);
        color: #fef08a;
        margin-bottom: 10px;
      }
      .vg-story-turn-dots {
        display: flex;
        gap: 6px;
        margin-bottom: 10px;
      }
      .vg-story-dot {
        height: 4px;
        flex: 1;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
      }
      .vg-story-dot.is-on {
        background: linear-gradient(90deg, #facc15, #f472b6);
      }
      .vg-story-hero-reply {
        padding: 10px 14px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.08);
        border-left: 3px solid #f472b6;
        font-size: 13px;
        color: #fce7f3;
        line-height: 1.55;
      }
      .vg-story-bubble {
        padding: 13px 15px;
        border-radius: 14px;
        background: rgba(30, 48, 96, 0.78);
        border: 1px solid rgba(147, 197, 253, 0.32);
        font-size: 13.8px;
        line-height: 1.7;
        color: #f8fafc;
      }
      .vg-story-speaker {
        font-size: 12px;
        font-weight: 800;
        color: #fde047;
        margin-bottom: 5px;
      }
      .vg-story-highlights {
        margin-top: 10px;
        padding: 10px 13px;
        border-radius: 12px;
        background: rgba(244, 114, 182, 0.11);
        border: 1px solid rgba(249, 168, 212, 0.36);
        font-size: 12.6px;
        line-height: 1.62;
        color: #fff1f2;
      }
      .vg-story-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .vg-story-btn {
        appearance: none;
        width: 100%;
        text-align: left;
        border-radius: 12px;
        padding: 11px 14px;
        font-size: 13.2px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid rgba(250, 204, 21, 0.42);
        background: rgba(250, 204, 21, 0.14);
        color: #fef9c3;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        transition: transform .12s ease, background .15s ease;
      }
      .vg-story-btn:hover {
        transform: translateY(-1px);
        background: rgba(250, 204, 21, 0.24);
      }
      .vg-story-btn.primary {
        justify-content: center;
        background: linear-gradient(135deg, #ec4899, #f59e0b);
        color: #fffdf8;
        border: none;
        font-weight: 800;
        box-shadow: 0 8px 24px rgba(236, 72, 153, 0.34);
      }
      .vg-story-btn.secondary {
        justify-content: center;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #e2e8f0;
      }
      #vangogh-muse-trigger-btn {
        position: fixed;
        right: 132px;
        bottom: 134px;
        z-index: 90;
        appearance: none;
        white-space: nowrap;
        border: 1.5px solid rgba(250, 204, 21, 0.72);
        background: linear-gradient(135deg, rgba(24, 42, 92, 0.94), rgba(131, 24, 67, 0.90));
        color: #fef08a;
        border-radius: 999px;
        padding: 8px 14px;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
        backdrop-filter: blur(8px);
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModalRoot() {
    injectStyles();
    let root = document.getElementById('vg-story-modal-bg');
    if (!root) {
      root = document.createElement('div');
      root.id = 'vg-story-modal-bg';
      root.className = 'vg-story-modal-bg';
      root.innerHTML = `<div class="vg-story-card" id="vg-story-card"></div>`;
      document.body.appendChild(root);
    }
    return root;
  }

  function closeModal() {
    const root = document.getElementById('vg-story-modal-bg');
    if (root) root.classList.remove('active');
  }

  const MUSE_PORTRAIT_SRC = 'assets/npcs/van-gogh-world/StarlightMuse.jpg';

  function buildMuseArtSvg() {
    return `
      <svg viewBox="0 0 180 210" width="160" height="190" aria-hidden="true">
        <defs>
          <radialGradient id="vgHalo" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stop-color="#fde047" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="90" cy="96" r="76" fill="url(#vgHalo)"/>
        <path d="M22 52 Q58 26 92 48 T158 46" fill="none" stroke="#93c5fd" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
        <path d="M24 148 Q64 128 96 146 T160 134" fill="none" stroke="#f9a8d4" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>
        <g transform="translate(90,94)">
          <circle r="36" fill="#92400e" stroke="#fde047" stroke-width="3"/>
          <circle r="24" fill="#facc15"/>
          <circle r="15" fill="#78350f"/>
          <circle cx="-18" cy="-42" r="5" fill="#fef08a"/>
          <circle cx="38" cy="-26" r="4" fill="#fbcfe8"/>
          <circle cx="-40" cy="24" r="4" fill="#bae6fd"/>
          <circle cx="32" cy="40" r="5" fill="#fde047"/>
        </g>
        <text x="90" y="168" text-anchor="middle" font-size="22">🌻✨</text>
      </svg>
    `;
  }

  function openPostBossDialogue(opts = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    if (typeof opts.getLang === 'function') customGetLang = opts.getLang;
    if (!opts.force && !hasBeatenVanGoghBoss()) return;

    const root = ensureModalRoot();
    const card = document.getElementById('vg-story-card');
    const hero = getHeroName();
    let step = 0;
    let choice1 = '';
    let choice2 = '';

    const render = () => {
      const isEn = isEnLang();
      const dotsHtml = [0, 1, 2, 3].map((idx) => (
        `<span class="vg-story-dot ${idx <= step ? 'is-on' : ''}"></span>`
      )).join('');

      const tagText = isEn
        ? '🌻 Starlight Muse · Art Awakening & The Maker Sanctuary'
        : '🌻 星月画灵 · 艺术启迪与创客心灵归处';

      let bodyHtml = '';
      let actionsHtml = '';

      if (step === 0) {
        bodyHtml = `
          <div class="vg-story-bubble">
            <div class="vg-story-speaker">🌻 ${isEn ? 'Starlight Muse' : '星月画灵'}</div>
            ${isEn
              ? `“Bravo, ${hero}! Your courage and brushwork resonated across this starry town. Yet remember: <strong>art is never meant to stay locked behind gallery frames.</strong> It breathes wherever a heart dares to shape warmth with its own hands.”`
              : `「了不起，${hero}！你用真诚的笔意与勇气点亮了这座星月小镇。但请记住：<strong>真正的艺术从来不是悬在美术馆玻璃里的标本</strong>，它属于每一个愿意用双手为生活添彩的灵魂。」`}
          </div>
        `;
        actionsHtml = `
          <button type="button" class="vg-story-btn" data-vg-step="1" data-choice="a">
            <span>🎨 ${isEn ? '“Is there a place where I can create something warm of my own?”' : '「画框之外……我也想亲手创造属于自己的温暖角落，该去哪里呢？」'}</span>
            <span>→</span>
          </button>
          <button type="button" class="vg-story-btn" data-vg-step="1" data-choice="b">
            <span>✨ ${isEn ? '“Why do honest, handmade strokes matter so much ahead?”' : '「为什么你和导师们一再说，真诚的巧思比完美的计算更重要？」'}</span>
            <span>→</span>
          </button>
        `;
      } else if (step === 1) {
        const reply = choice1 === 'b'
          ? (isEn ? '“Why do honest, handmade strokes matter so much ahead?”' : '「为什么你和导师们一再说，真诚的巧思比完美的计算更重要？」')
          : (isEn ? '“Is there a place where I can create something warm of my own?”' : '「画框之外……我也想亲手创造属于自己的温暖角落，该去哪里呢？」');
        bodyHtml = `
          <div class="vg-story-hero-reply"><strong>🧭 ${hero}：</strong>${reply}</div>
          <div class="vg-story-bubble" style="margin-top:10px;">
            <div class="vg-story-speaker">🌻 ${isEn ? 'Starlight Muse' : '星月画灵'}</div>
            ${isEn
              ? `“You have already stepped into the <strong>Candy-Choco World</strong> Maker Sanctuary back in Dragon Masters World! Every bit of warmth you build there is art living outside the frame:”`
              : `「在驯龙大师世界开启的创客秘境 <strong>【糖巧世界】</strong> 里，你早已亲身体验了创造的快乐——那些在柔和芬芳里一点点筑起的温暖，正是画框之外活生生的艺术：」`}
          </div>
          <div class="vg-story-highlights">
            <div>🏠 <strong>${isEn ? 'Design Your Own 3D Cottage:' : '亲手布置专属小屋：'}</strong> ${isEn ? 'Furnish rooms with chandeliers, sofas, rugs & art pieces in your own style.' : '用灯饰、沙发、地毯与奇趣摆设，按你的心意装扮一间独一无二的小屋。'}</div>
            <div>💌 <strong>${isEn ? 'Visit Friends & Share Encouragement:' : '串访挚友、彼此鼓励：'}</strong> ${isEn ? 'Drop by trusted friends’ cottages & backyards and leave warm guestbook messages.' : '推开朋友的小屋与后花园，留下鼓励的留言与点赞，结成温暖同温层。'}</div>
            <div>🌱 <strong>${isEn ? 'Joy of Hand-Raised Harvests:' : '享受亲手耕耘的喜悦：'}</strong> ${isEn ? 'Plant crystals, cultivate herbs & cast lines to harvest fruits of patience.' : '亲手种下晶石与灵草、临水垂钓，静候一砖一瓦与一花一叶的丰收。'}</div>
            <div>⚒️ <strong>${isEn ? 'Trade Self-Forged Relics & Rods:' : '交易自锻神兵与巧器：'}</strong> ${isEn ? 'Refine gear and trade masterworks at the Candy-Choco Bazaar.' : '在糖巧集市将自己悉心炼化打造的神兵利器与渔具交换分享给同好。'}</div>
          </div>
        `;
        actionsHtml = `
          <button type="button" class="vg-story-btn" data-vg-step="2" data-choice="a">
            <span>💖 ${isEn ? '“A warm home, homegrown harvests, and friends encouraging each other… that sounds wonderful!”' : '「亲手布置的家、慢慢长大的作物，还有彼此打气的朋友……原来这就是艺术的温度！」'}</span>
            <span>→</span>
          </button>
        `;
      } else if (step === 2) {
        bodyHtml = `
          <div class="vg-story-hero-reply"><strong>🧭 ${hero}：</strong>${isEn ? '“A warm home, homegrown harvests, and friends encouraging each other… that sounds wonderful!”' : '「亲手布置的家、慢慢长大的作物，还有彼此打气的朋友……原来这就是艺术的温度！」'}</div>
          <div class="vg-story-bubble" style="margin-top:10px;">
            <div class="vg-story-speaker">🌻 ${isEn ? 'Starlight Muse · True Awakening' : '星月画灵 · 时代的底气'}</div>
            ${isEn
              ? `“Remember this well, ${hero}: in the journey ahead—even when you step into a <strong>cold, algorithmic, steel-and-neon tech world</strong>—it is precisely <strong>these sparks of artistic craft, the joy of nurturing things by hand, and the mutual encouragement of kindred friends</strong> that give you the unshakable strength not to lose your soul to cold machines.”`
              : `「请把这一刻牢记在心，${hero}：未来的旅途上，当你走过画卷、一步步踏入那个<strong>冰冷精密、只讲算力与效率的科技世界</strong>时——真正能让你挺直脊梁、不被冷冰冰的算法吞没的底气，正是你在生活里沉淀下来的<strong>艺术巧思、亲手耕耘的踏实温度，以及朋友同温层之间相互鼓励的微光</strong>。」`}
          </div>
        `;
        actionsHtml = `
          <button type="button" class="vg-story-btn" data-vg-step="3" data-choice="a">
            <span>🌟 ${isEn ? '“I understand! Warmth and creativity are our strongest armor against the cold future.”' : '「我明白了！热爱、巧思与同温层的羁绊，才是走向冰冷科技世界最强的底气！」'}</span>
            <span>→</span>
          </button>
        `;
      } else {
        const postDone = Boolean(getVanGoghState().postBossDialogueDone);
        bodyHtml = `
          <div class="vg-story-hero-reply"><strong>🧭 ${hero}：</strong>${isEn ? '“I understand! Warmth and creativity are our strongest armor against the cold future.”' : '「我明白了！热爱、巧思与同温层的羁绊，才是走向冰冷科技世界最强的底气！」'}</div>
          <div class="vg-story-bubble" style="margin-top:10px;">
            <div class="vg-story-speaker">🎨✨ ${isEn ? 'East Portal Unsealed · Qingming Ink Scroll' : '东侧隧道开启 · 清明上河图之约'}</div>
            ${isEn
              ? `“Carry that spark of handmade warmth forward, ${hero}! The eastern <strong>Qingming Ink Scroll Time Tunnel</strong> at the end of Market Street is now wide open for you—step into Song Dynasty living brushwork whenever you’re ready!”`
              : `「带着这份创造与热爱继续前行吧，${hero}！<br/>商业街东端通往 <strong>【清明上河图】</strong> 的时空隧道已经正式为你放行——去宋韵长卷的烟火人间里，继续感受人类笔墨的温度吧！」`}
          </div>
        `;
        actionsHtml = `
          <button type="button" class="vg-story-btn primary" id="vg-story-open-portal-btn">
            ${postDone
              ? (isEn ? '✨ Return to Van Gogh Town (Qingming Portal Open)' : '✨ 铭记于心（东侧清明上河图隧道已开启）')
              : (isEn ? '🎨✨ Take Heart · Head for the East Qingming Portal!' : '🎨✨ 铭记于心 · 前往东侧「清明上河图」时空隧道！')}
          </button>
        `;
      }

      const finishMuseDialogue = () => {
        Store.updateVanGoghStory?.({
          postBossDialogueDone: true
        });
        updateTriggerButtonLabel();
        closeModal();
        global.GHIBLI_RPG?.WorldRpgActive?.showToast?.(
          isEn
            ? '✨ The Eastern Time Tunnel to Qingming Ink Scroll is now open!'
            : '✨ 东侧通往「清明上河图」的时空隧道已为你开启！'
        );
      };

      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <div class="vg-story-tag" style="margin-bottom:0;">${tagText}</div>
          <button type="button" id="vg-story-close-x" aria-label="Close" style="appearance:none;width:30px;height:30px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.08);color:#fde68a;font-size:16px;font-weight:800;cursor:pointer;display:grid;place-items:center;">✕</button>
        </div>
        <div class="vg-story-turn-dots">${dotsHtml}</div>
        <div class="vg-story-layout">
          <div class="vg-story-portrait" id="vg-story-portrait">
            <img class="vg-story-portrait-img" id="vg-story-portrait-img" src="${MUSE_PORTRAIT_SRC}" alt="${isEn ? 'Starlight Muse' : '星月画灵'}" />
            <div class="vg-story-cap">🌻 ${isEn ? 'Starlight Muse' : '星月画灵'}</div>
          </div>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;">
            ${bodyHtml}
          </div>
        </div>
        <div class="vg-story-actions">${actionsHtml}</div>
      `;

      const portraitImg = card.querySelector('#vg-story-portrait-img');
      if (portraitImg) {
        portraitImg.onerror = () => {
          const wrap = card.querySelector('#vg-story-portrait');
          if (wrap) {
            wrap.innerHTML = `${buildMuseArtSvg()}<div class="vg-story-cap">🌻 ${isEn ? 'Starlight Muse' : '星月画灵'}</div>`;
          }
        };
      }

      card.querySelectorAll('[data-vg-step]').forEach((btn) => {
        btn.onclick = () => {
          const next = Number(btn.dataset.vgStep) || 0;
          if (next === 1) choice1 = btn.dataset.choice || 'a';
          if (next === 2) choice2 = btn.dataset.choice || 'a';
          step = next;
          render();
        };
      });

      const closeXBtn = card.querySelector('#vg-story-close-x');
      if (closeXBtn) {
        closeXBtn.onclick = () => {
          if (step >= 3) finishMuseDialogue();
          else closeModal();
        };
      }

      const confirmBtn = card.querySelector('#vg-story-open-portal-btn');
      if (confirmBtn) {
        confirmBtn.onclick = finishMuseDialogue;
      }
    };

    render();
    root.classList.add('active');
  }

  function updateTriggerButtonLabel() {
    const btn = document.getElementById('vangogh-muse-trigger-btn');
    if (!btn) return;
    const isEn = isEnLang();
    const done = Boolean(getVanGoghState().postBossDialogueDone);
    btn.textContent = done
      ? (isEn ? '🌻 Starlight Muse · Art Awakening' : '🌻 星月画灵 · 艺术启迪')
      : (isEn ? '🌻 Starlight Muse · Enlightenment!' : '🌻 星月画灵 · 战后启迪对话');
  }

  let autoTriggeredOnce = false;
  let autoTimer = null;
  let storeSubscribed = false;
  let pageshowBound = false;
  let pendingAutoOpen = false;

  function isPendingAutoOpen() {
    return Boolean(pendingAutoOpen);
  }

  function scheduleAutoOpen() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
    const startedAt = Date.now();
    const waitAndOpen = () => {
      autoTimer = null;
      const loadingEl = typeof document !== 'undefined' ? document.getElementById('loading-screen') : null;
      const stillLoading = Boolean(loadingEl && !loadingEl.classList.contains('hidden'));
      if (stillLoading && (Date.now() - startedAt) < 1200) {
        autoTimer = setTimeout(waitAndOpen, 120);
        return;
      }
      autoTimer = setTimeout(() => {
        autoTimer = null;
        pendingAutoOpen = false;
        if (!isOpen() && !getVanGoghState().postBossDialogueDone) {
          openPostBossDialogue();
        }
      }, 250);
    };
    waitAndOpen();
  }

  function syncMountState() {
    if (!hasBeatenVanGoghBoss()) return;
    injectStyles();
    let btn = document.getElementById('vangogh-muse-trigger-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'vangogh-muse-trigger-btn';
      btn.type = 'button';
      btn.onclick = () => openPostBossDialogue({ replay: true });
      document.body.appendChild(btn);
    }
    updateTriggerButtonLabel();

    const vg = getVanGoghState();
    if (!autoTriggeredOnce && !vg.postBossDialogueDone) {
      autoTriggeredOnce = true;
      pendingAutoOpen = true;
      scheduleAutoOpen();
    }
  }

  function mountVanGoghWorld(opts = {}) {
    mountedOpts = opts || {};
    if (opts && typeof opts.getLang === 'function') {
      customGetLang = opts.getLang;
    }
    const { Store } = getRefs();
    if (!storeSubscribed && Store && typeof Store.subscribe === 'function') {
      storeSubscribed = true;
      Store.subscribe(() => syncMountState());
    }
    if (!pageshowBound && typeof global.addEventListener === 'function') {
      pageshowBound = true;
      global.addEventListener('pageshow', (e) => {
        if (e && e.persisted) {
          autoTriggeredOnce = false;
        }
        syncMountState();
      });
    }
    syncMountState();
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.VanGoghStory = {
    hasBeatenVanGoghBoss,
    isCandyPortalOpened,
    isOpen,
    isPendingAutoOpen,
    openPostBossDialogue,
    mountVanGoghWorld,
    updateTriggerButtonLabel
  };
})(window);
