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

  function hasBeatenCelestialBoss() {
    const { Store } = getRefs();
    if (!Store || !Store.getState) return false;
    const st = Store.getState();
    const rec = st && st.bossClears && st.bossClears.boss_celestial_guardian;
    if (rec && (Number(rec.count) || 0) >= 1) return true;
    const bossRec = typeof Store.getBossClearRecord === 'function'
      ? Store.getBossClearRecord('boss_celestial_guardian', { maxClears: 3, portalPermanentClears: 3, requiresClues: false, requiresNpcs: false })
      : null;
    return Boolean(bossRec && (bossRec.count || 0) >= 1);
  }

  function isImmortalUnlocked() {
    const { Store } = getRefs();
    return Boolean(Store && typeof Store.isImmortalHerbUnlocked === 'function' && Store.isImmortalHerbUnlocked());
  }

  function injectStyles() {
    if (document.getElementById('celestial-story-styles')) return;
    const style = document.createElement('style');
    style.id = 'celestial-story-styles';
    style.textContent = `
      .cel-story-modal-bg {
        position: fixed;
        inset: 0;
        z-index: 168;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at center, rgba(16, 28, 56, 0.84), rgba(6, 10, 22, 0.94));
        backdrop-filter: blur(10px);
      }
      .cel-story-modal-bg.active { display: flex; }
      .cel-story-card {
        width: min(760px, 95vw);
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 20px;
        padding: 22px 24px;
        background: linear-gradient(155deg, rgba(17, 29, 54, 0.98), rgba(10, 17, 34, 0.98));
        color: #f8fafc;
        border: 1.5px solid rgba(251, 191, 36, 0.56);
        box-shadow: 0 24px 72px rgba(0, 0, 0, 0.72), inset 0 0 36px rgba(251, 191, 36, 0.10);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .cel-story-layout {
        display: flex;
        gap: 18px;
        align-items: stretch;
        margin-bottom: 14px;
      }
      .cel-story-portrait {
        flex: 0 0 210px;
        width: 210px;
        min-height: 255px;
        border-radius: 16px;
        overflow: hidden;
        position: relative;
        border: 2px solid rgba(251, 191, 36, 0.72);
        box-shadow: 0 0 28px rgba(251, 191, 36, 0.25);
        background: #081226;
      }
      .cel-story-portrait img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center top;
        display: block;
      }
      .cel-story-cap {
        position: absolute;
        left: 8px;
        right: 8px;
        bottom: 8px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(8, 16, 36, 0.86);
        border: 1px solid rgba(251, 191, 36, 0.55);
        color: #fde68a;
        font-size: 11.5px;
        font-weight: 800;
        text-align: center;
      }
      @media (max-width: 640px) {
        .cel-story-layout { flex-direction: column; }
        .cel-story-portrait { flex: 0 0 auto; width: 100%; height: 220px; min-height: 220px; }
      }
      .cel-story-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        background: rgba(251, 191, 36, 0.16);
        border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fef08a;
        margin-bottom: 10px;
      }
      .cel-story-turn-dots {
        display: flex;
        gap: 6px;
        margin-bottom: 10px;
      }
      .cel-story-dot {
        height: 5px;
        flex: 1;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.25);
        transition: background 0.2s ease;
      }
      .cel-story-dot.is-on {
        background: linear-gradient(90deg, #fbbf24, #f472b6);
      }
      .cel-story-bubble {
        padding: 13px 15px;
        border-radius: 14px;
        background: rgba(15, 32, 62, 0.72);
        border: 1px solid rgba(125, 211, 252, 0.28);
        line-height: 1.72;
        font-size: 14px;
        color: #e2e8f0;
      }
      .cel-story-speaker {
        font-weight: 800;
        color: #fde68a;
        margin-bottom: 5px;
        font-size: 13px;
      }
      .cel-story-hero-reply {
        margin-top: 10px;
        padding: 10px 13px;
        border-radius: 12px;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(52, 211, 153, 0.35);
        color: #a7f3d0;
        font-size: 13px;
        line-height: 1.6;
      }
      .cel-story-formula {
        margin-top: 12px;
        padding: 12px 14px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.16), rgba(251, 191, 36, 0.14));
        border: 1px solid rgba(244, 114, 182, 0.48);
        font-size: 13px;
        line-height: 1.65;
        color: #fdf2f8;
      }
      .cel-story-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 12px;
      }
      .cel-story-btn {
        appearance: none;
        width: 100%;
        text-align: left;
        border: 1px solid rgba(148, 232, 255, 0.36);
        background: rgba(24, 46, 82, 0.85);
        color: #f0f9ff;
        border-radius: 12px;
        padding: 10px 14px;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
        text-decoration: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        box-sizing: border-box;
      }
      .cel-story-btn:hover {
        background: rgba(36, 68, 116, 0.95);
        border-color: rgba(251, 191, 36, 0.65);
        transform: translateY(-1px);
      }
      .cel-story-btn.primary {
        border: none;
        text-align: center;
        justify-content: center;
        background: linear-gradient(135deg, #fbbf24, #ec4899);
        color: #1f0a18;
        font-weight: 900;
      }
      .cel-story-btn.secondary {
        text-align: center;
        justify-content: center;
      }
      #celestial-alchemy-trigger-btn {
        position: fixed;
        right: 16px;
        bottom: 162px;
        z-index: 82;
        appearance: none;
        border: 1.5px solid rgba(244, 114, 182, 0.82);
        border-radius: 999px;
        padding: 9px 15px;
        background: linear-gradient(135deg, rgba(131, 24, 67, 0.92), rgba(180, 83, 9, 0.92));
        color: #fff5f8;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.36);
        backdrop-filter: blur(8px);
        transition: transform 0.16s ease, opacity 0.2s ease;
      }
      #celestial-alchemy-trigger-btn:hover { transform: translateY(-2px); }
      body.hud-hidden #celestial-alchemy-trigger-btn { opacity: 0; pointer-events: none; }
    `;
    document.head.appendChild(style);
  }

  function ensureModalRoot() {
    injectStyles();
    let root = document.getElementById('cel-story-modal-bg');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'cel-story-modal-bg';
    root.className = 'cel-story-modal-bg';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML = '<div class="cel-story-card" id="cel-story-card"></div>';
    document.body.appendChild(root);
    return root;
  }

  function closeModal() {
    const root = document.getElementById('cel-story-modal-bg');
    if (root) root.classList.remove('active');
  }

  function openPostBossDialogue(opts = {}) {
    const { Store, I18N } = getRefs();
    if (!Store) return;
    if (typeof opts.getLang === 'function') customGetLang = opts.getLang;
    if (!opts.force && !hasBeatenCelestialBoss()) return;

    const root = ensureModalRoot();
    const card = document.getElementById('cel-story-card');
    const hero = getHeroName();
    let step = 0;
    let heroChoice1 = '';
    let heroChoice2 = '';

    const render = () => {
      const isEn = isEnLang();
      const unlockedAlready = isImmortalUnlocked();

      const dotsHtml = [0, 1, 2, 3].map((idx) => (
        `<span class="cel-story-dot ${idx <= step ? 'is-on' : ''}"></span>`
      )).join('');

      const tagText = isEn
        ? '🌺 Celestial Guardian · Enlightenment Beyond Time'
        : '🌺 穹霄神使 · 天上一日人间一年 · 心灵启迪';

      let bodyHtml = '';
      let actionsHtml = '';

      if (step === 0) {
        bodyHtml = `
          <div class="cel-story-bubble">
            <div class="cel-story-speaker">👼 ${isEn ? 'Celestial Guardian' : '穹霄神使'}</div>
            ${isEn
              ? `“${hero}, you broke through the nine celestial trials with an unclouded heart. Yet look down through the Sea of Clouds—the mortal world is never still. <strong>A single day in the Celestial Realm equals a full year on Earth.</strong> You have meditated here for three days… and three whole years have already passed in the cyberpunk metropolis below. Do you truly wish to return?”`
              : `「${hero}，你以澄明无畏之心破开九霄阵图，可谓道心通透。然而且俯瞰云海之下——<strong>沧海桑田，天上一日，人间一年。</strong>你在九霄仙界停留参悟了三天，下方的赛博人间却早已过去了整整三年。告诉我，你真的决定要回到地面吗？」`}
          </div>
        `;
        actionsHtml = `
          <button type="button" class="cel-story-btn" data-cel-step="1" data-choice="a">
            <span>💬 ${isEn ? '“Three years is long—but Xiao Kui, Zero-7, and everyone fighting for freedom are still waiting down there.”' : '「人间虽已三年，但小葵、零七与无数等待苏醒的人，还在地面等着我。」'}</span>
            <span>→</span>
          </button>
          <button type="button" class="cel-story-btn" data-cel-step="1" data-choice="b">
            <span>💬 ${isEn ? '“What good is serene enlightenment above the clouds if fear algorithms still cage the city below?”' : '「若人间依然被算力铁幕与恐惧囚禁，我岂能独自留在云端享受清净！」'}</span>
            <span>→</span>
          </button>
        `;
      } else if (step === 1) {
        const replyTxt = heroChoice1 === 'b'
          ? (isEn ? '“What good is serene enlightenment above the clouds if fear algorithms still cage the city below?”' : '「若人间依然被算力铁幕与恐惧囚禁，我岂能独自留在云端享受清净！」')
          : (isEn ? '“Three years is long—but Xiao Kui, Zero-7, and everyone fighting for freedom are still waiting down there.”' : '「人间虽已三年，但小葵、零七与无数等待苏醒的人，还在地面等着我。」');
        bodyHtml = `
          <div class="cel-story-hero-reply"><strong>🧭 ${hero}：</strong>${replyTxt}</div>
          <div class="cel-story-bubble" style="margin-top:10px;">
            <div class="cel-story-speaker">👼 ${isEn ? 'Celestial Guardian' : '穹霄神使'}</div>
            ${isEn
              ? `“Three mortal years mean deeper bunkers, stronger compute walls, and oligarchs who no longer even hide behind screens. Here in the Celestial Palace, you can remain timeless alongside the Cloud Sea Lotus forever. Returning means stepping straight back into the storm. ${hero}, is your resolve truly unshaken?”`
              : `「人间三年沧海桑田，地下的防空地堡只会挖得更深，掌控算力与多巴胺的三巨头也不会再给你温和的试炼。留在这瑶池云海，你本可远离尘嚣、自在长生；执意回去，便要直面最险恶的终局风暴。${hero}，你当真不曾动摇吗？」`}
          </div>
        `;
        actionsHtml = `
          <button type="button" class="cel-story-btn" data-cel-step="2" data-choice="a">
            <span>🔥 ${isEn ? '“Unshaken. True cultivation isn’t hiding from the storm—it’s bringing calm clarity back into the world!”' : '「绝不动摇！真正的修行不是躲避风雪，而是把清明与勇气带回人间！」'}</span>
            <span>→</span>
          </button>
          <button type="button" class="cel-story-btn" data-cel-step="2" data-choice="b">
            <span>☀️ ${isEn ? '“I am going back. Let those closed-source oligarchs face people who think, breathe, and stand together!”' : '「我意已决！哪怕过去三年，我们汇聚起的灵视与独立思考，也定能刺破地堡长夜！」'}</span>
            <span>→</span>
          </button>
        `;
      } else if (step === 2) {
        const replyTxt = heroChoice2 === 'b'
          ? (isEn ? '“I am going back. Let those closed-source oligarchs face people who think, breathe, and stand together!”' : '「我意已决！哪怕过去三年，我们汇聚起的灵视与独立思考，也定能刺破地堡长夜！」')
          : (isEn ? '“Unshaken. True cultivation isn’t hiding from the storm—it’s bringing calm clarity back into the world!”' : '「绝不动摇！真正的修行不是躲避风雪，而是把清明与勇气带回人间！」');
        bodyHtml = `
          <div class="cel-story-hero-reply"><strong>🧭 ${hero}：</strong>${replyTxt}</div>
          <div class="cel-story-bubble" style="margin-top:10px;">
            <div class="cel-story-speaker">👼 ${isEn ? 'Celestial Guardian' : '穹霄神使'}</div>
            ${isEn
              ? `“Magnificent! To stay clear-minded amidst dust and return for others—that is the true summit of the Celestial Way. Very well, ${hero}. Before you descend back to Earth, receive the **Supreme Celestial Alchemy Method** that only an unshakable heart may wield.”`
              : `「好一个“明心入世、不舍众生”！能在天宫清净之地仍心系人间同伴，方为九霄真正的极境。${hero}，临行前，我将天庭历代秘传、唯有定心者方可驾驭的 **「最高炼药心法」** 传授于你！」`}
          </div>
        `;
        actionsHtml = `
          <button type="button" class="cel-story-btn primary" data-cel-step="3">
            🌺 ${isEn ? 'Receive the Supreme Celestial Alchemy Method' : '🙏 恭敬受教 · 领悟「最高炼药心法」'}
          </button>
        `;
      } else {
        // Step 3: Impart T11 Immortal Blossom & Unlock in PlayerStore!
        Store.updateCelestialStory?.({
          postBossDialogueDone: true,
          immortalHerbUnlocked: true
        });
        updateTriggerButtonLabel();
        const navEquipUrl = I18N ? I18N.withLang('equipment.html?tab=alchemy') : 'equipment.html?tab=alchemy';
        bodyHtml = `
          <div class="cel-story-bubble">
            <div class="cel-story-speaker">🌺 ${isEn ? 'Supreme Alchemy Unlocked · Immortal Blossom' : '最高炼药心法已领悟 · 开启【十一阶 · 永生花】'}</div>
            ${isEn
              ? `“Fuse two **Tier-10 Cloud Sea Lotuses** with an **Astral Crane Plume** under this breathing rhythm to distill the **Tier-11 Immortal Blossom**—transcending slow, root, stun, and silence alike.”`
              : `「依此心法呼吸凝神，将 **十阶 · 云海仙莲 ×2** 与 **灵鹤云羽 ×1** 淬炼合一，便可开启十阶向十一阶神草的蜕变——炼成超越时空滞涩的 **【十一阶 · 永生花】**！」`}
          </div>
          <div class="cel-story-formula">
            <div><strong>🌺 ${isEn ? 'T11 · Immortal Blossom (Unlocked in Wardrobe Alchemy)' : '十一阶 · 永生花（已在装备试衣间 · 炼药台解锁）'}</strong></div>
            <div>• ❤️💧 ${isEn ? 'Restores +720 HP & +420 MP per herb' : '每株恢复 +720 气血 & +420 灵力'}</div>
            <div>• ✨ ${isEn ? 'Cleanses ALL spell & control effects (Slow / Root / Stun / Silence)' : '解除全部法术与控制特效（减速 / 定身 / 眩晕 / 沉默全解）'}</div>
            <div>• ⚡ ${isEn ? 'Grants +20% Battle Speed Boost (30s)' : '战斗速度提升 +20%（持续 30 秒）'}</div>
            <div>• ⚗️ ${isEn ? 'Recipe: T10 Cloud Sea Lotus ×2 + Astral Crane Plume ×1 + 260 Gold' : '配方：十阶 · 云海仙莲 ×2 + 灵鹤云羽 ×1 + 260 金币'}</div>
            ${unlockedAlready ? '' : `<div style="margin-top:6px;color:#86efac;font-weight:800;">✅ ${isEn ? 'Supreme Alchemy permanently unlocked!' : '✅ 已永久解锁「十一阶 · 永生花」炼制权限！'}</div>`}
          </div>
        `;
        actionsHtml = `
          <a class="cel-story-btn primary" href="${navEquipUrl}">
            🧪 ${isEn ? 'Go to Alchemy Bench (Craft Immortal Blossom)' : '🧪 前往炼药台炼制【十一阶 · 永生花】'}
          </a>
          <button type="button" class="cel-story-btn secondary" id="cel-story-close-btn">
            ${isEn ? '✨ Return to Celestial Palace' : '✨ 返回九霄天宫继续探索'}
          </button>
        `;
      }

      card.innerHTML = `
        <div class="cel-story-tag">${tagText}</div>
        <div class="cel-story-turn-dots">${dotsHtml}</div>
        <div class="cel-story-layout">
          <div class="cel-story-portrait">
            <img src="assets/npcs/celestial-palace/npc_cel_envoy.png" alt="Celestial Guardian" />
            <div class="cel-story-cap">${isEn ? '👼 Celestial Guardian' : '👼 穹霄神使'}</div>
          </div>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;">
            ${bodyHtml}
          </div>
        </div>
        <div class="cel-story-actions">${actionsHtml}</div>
      `;

      card.querySelectorAll('[data-cel-step]').forEach((btn) => {
        btn.onclick = () => {
          const next = Number(btn.dataset.celStep) || 0;
          if (next === 1) heroChoice1 = btn.dataset.choice || 'a';
          if (next === 2) heroChoice2 = btn.dataset.choice || 'a';
          step = next;
          render();
        };
      });
      const closeBtn = card.querySelector('#cel-story-close-btn');
      if (closeBtn) closeBtn.onclick = closeModal;
    };

    render();
    root.classList.add('active');
  }

  function updateTriggerButtonLabel() {
    const btn = document.getElementById('celestial-alchemy-trigger-btn');
    if (!btn) return;
    const isEn = isEnLang();
    const unlocked = isImmortalUnlocked();
    btn.textContent = unlocked
      ? (isEn ? '🌺 Celestial Envoy · T11 Alchemy' : '🌺 穹霄神使 · 永生花心法')
      : (isEn ? '🌺 Celestial Envoy Enlightenment!' : '🌺 穹霄神使 · 启迪对话');
  }

  let autoTriggeredOnce = false;
  function mountCelestialStoryTrigger(opts = {}) {
    if (opts && typeof opts.getLang === 'function') {
      customGetLang = opts.getLang;
    }
    if (!hasBeatenCelestialBoss()) return;
    injectStyles();
    let btn = document.getElementById('celestial-alchemy-trigger-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'celestial-alchemy-trigger-btn';
      btn.type = 'button';
      btn.onclick = () => openPostBossDialogue({ replay: true });
      document.body.appendChild(btn);
    }
    updateTriggerButtonLabel();

    if (!autoTriggeredOnce && !isImmortalUnlocked()) {
      autoTriggeredOnce = true;
      setTimeout(() => {
        const bg = document.getElementById('cel-story-modal-bg');
        if (!bg || !bg.classList.contains('active')) {
          openPostBossDialogue();
        }
      }, 900);
    }
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.CelestialStory = {
    hasBeatenCelestialBoss,
    isImmortalUnlocked,
    openPostBossDialogue,
    mountCelestialStoryTrigger,
    updateTriggerButtonLabel,
    closeModal
  };
})(window);
