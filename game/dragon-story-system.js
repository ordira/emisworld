(function (global) {
  'use strict';

  const DRAGON_CLUES = ['clue_drg_1', 'clue_drg_2', 'clue_drg_3', 'clue_drg_4'];
  const DRAGON_NPCS = ['npc_drg_trainer', 'npc_drg_keeper', 'npc_drg_scholar', 'npc_drg_flute'];

  function getRefs() {
    const RPG = global.GHIBLI_RPG || {};
    return {
      RPG,
      Store: RPG.PlayerStore || null,
      I18N: RPG.I18N || null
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

  function hasBeatenDragonBoss() {
    const { Store } = getRefs();
    if (!Store || !Store.getState) return false;
    const st = Store.getState();
    const rec = st && st.bossClears && st.bossClears.boss_dragon_master;
    if (rec && (Number(rec.count) || 0) >= 1) return true;
    const bossRec = typeof Store.getBossClearRecord === 'function'
      ? Store.getBossClearRecord('boss_dragon_master', { maxClears: 3, portalPermanentClears: 3 })
      : null;
    return Boolean(bossRec && (bossRec.count || 0) >= 1);
  }

  function isAllDragonMentorsDone() {
    const { Store } = getRefs();
    if (!Store || !Store.getState) return false;
    const st = Store.getState();
    const cluesDone = typeof Store.getClueProgress === 'function'
      ? Boolean(Store.getClueProgress(DRAGON_CLUES).allCollected)
      : (() => {
          const clueSet = new Set((Array.isArray(st.clues) ? st.clues : []).map((c) => (typeof c === 'string' ? c : (c && c.id))).filter(Boolean));
          return DRAGON_CLUES.every((c) => clueSet.has(c));
        })();
    const npcsDone = DRAGON_NPCS.every((nid) => {
      if (typeof Store.isNpcDone === 'function') return Store.isNpcDone(nid);
      if (st.completedNpcs && st.completedNpcs[nid]) return true;
      const rec = st.npcStages && st.npcStages[nid];
      return Boolean(rec && Number(rec.stage) >= 3);
    });
    return Boolean(cluesDone && npcsDone);
  }

  function getDragonState() {
    const { Store } = getRefs();
    if (Store && typeof Store.getDragonStory === 'function') {
      return Store.getDragonStory();
    }
    return { makerIntroDone: false, candyPortalOpened: false, bossAwakenNotified: false };
  }

  function isCandyPortalOpened() {
    const { Store } = getRefs();
    if (Store && typeof Store.hasTalkedCandyChocoNpc === 'function' && Store.hasTalkedCandyChocoNpc()) {
      return true;
    }
    if (hasBeatenDragonBoss()) return true;
    const ds = getDragonState();
    if (ds.candyPortalOpened) return true;
    if (Store && typeof Store.getVanGoghStory === 'function' && Store.getVanGoghStory().candyPortalOpened) {
      return true;
    }
    return false;
  }

  function isOpen() {
    const root = typeof document !== 'undefined' ? document.getElementById('drg-story-modal-bg') : null;
    return Boolean(root && root.classList.contains('active'));
  }

  function injectStyles() {
    if (document.getElementById('dragon-story-styles')) return;
    const style = document.createElement('style');
    style.id = 'dragon-story-styles';
    style.textContent = `
      .drg-story-modal-bg {
        position: fixed;
        inset: 0;
        z-index: 168;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at center, rgba(44, 30, 74, 0.85), rgba(12, 14, 34, 0.94));
        backdrop-filter: blur(10px);
      }
      .drg-story-modal-bg.active { display: flex; }
      .drg-story-card {
        width: min(700px, 95vw);
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 22px;
        padding: 22px 24px;
        background: linear-gradient(155deg, rgba(38, 28, 72, 0.98), rgba(16, 18, 46, 0.98));
        color: #f8fafc;
        border: 1.5px solid rgba(250, 204, 21, 0.72);
        box-shadow: 0 24px 72px rgba(0, 0, 0, 0.74), inset 0 0 38px rgba(250, 204, 21, 0.14);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .drg-story-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        background: rgba(250, 204, 21, 0.18);
        border: 1px solid rgba(250, 204, 21, 0.55);
        color: #fef08a;
        margin-bottom: 10px;
      }
      .drg-story-title {
        font-size: 20px;
        font-weight: 900;
        color: #fde68a;
        margin-bottom: 10px;
      }
      .drg-story-bubble {
        padding: 14px 16px;
        border-radius: 14px;
        background: rgba(32, 42, 86, 0.78);
        border: 1px solid rgba(147, 197, 253, 0.34);
        font-size: 14px;
        line-height: 1.72;
        color: #f8fafc;
        margin-bottom: 12px;
      }
      .drg-story-highlights {
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(244, 114, 182, 0.12);
        border: 1px solid rgba(249, 168, 212, 0.38);
        font-size: 13px;
        line-height: 1.66;
        color: #fff1f2;
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 14px;
      }
      .drg-story-note {
        padding: 10px 13px;
        border-radius: 12px;
        background: rgba(250, 204, 21, 0.12);
        border: 1px solid rgba(250, 204, 21, 0.38);
        font-size: 12.8px;
        line-height: 1.6;
        color: #fef3c7;
        margin-bottom: 14px;
      }
      .drg-story-btn {
        appearance: none;
        width: 100%;
        border-radius: 12px;
        padding: 12px 16px;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        border: none;
        background: linear-gradient(135deg, #f59e0b, #ec4899);
        color: #fffdf8;
        box-shadow: 0 8px 24px rgba(245, 158, 11, 0.34);
        transition: transform .12s ease, filter .15s ease;
      }
      .drg-story-btn:hover { transform: translateY(-1px); filter: brightness(1.06); }
      #dragon-maker-trigger-btn {
        position: fixed;
        right: 132px;
        bottom: 134px;
        z-index: 90;
        appearance: none;
        white-space: nowrap;
        border: 1.5px solid rgba(250, 204, 21, 0.78);
        background: linear-gradient(135deg, rgba(60, 32, 92, 0.94), rgba(160, 62, 16, 0.90));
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
    let root = document.getElementById('drg-story-modal-bg');
    if (!root) {
      root = document.createElement('div');
      root.id = 'drg-story-modal-bg';
      root.className = 'drg-story-modal-bg';
      root.innerHTML = `<div class="drg-story-card" id="drg-story-card"></div>`;
      document.body.appendChild(root);
    }
    return root;
  }

  function closeModal() {
    const root = document.getElementById('drg-story-modal-bg');
    if (root) root.classList.remove('active');
  }

  function openMakerUnlockBroadcast(opts = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    if (typeof opts.getLang === 'function') customGetLang = opts.getLang;
    if (!opts.force && !isAllDragonMentorsDone()) return;

    const root = ensureModalRoot();
    const card = document.getElementById('drg-story-card');
    const hero = getHeroName();
    const isEn = isEnLang();
    const st = Store.getState ? Store.getState() : { level: 1, playerGender: 'girl' };
    const lv = Math.max(1, Number(st.level) || 1);
    const alreadyOpened = isCandyPortalOpened();
    const talkDone = Boolean(typeof Store.hasTalkedCandyChocoNpc === 'function' && Store.hasTalkedCandyChocoNpc());

    const worldName = (st.playerGender === 'boy')
      ? (isEn ? 'Candy-Choco Sanctuary · Rich Chocolate World' : '创客秘境【糖巧世界 · 巧克力王国】')
      : (isEn ? 'Candy-Choco Sanctuary · Candy Clay World' : '创客秘境【糖巧世界 · 彩泥糖果】');

    const lvNote = lv >= 30
      ? (isEn
          ? `🎉 You are already <strong>Lv.${lv}</strong>! After speaking with the Candy-Choco guide, you can immediately claim your FREE starter garden plots & buy your first 3D cottage!`
          : `🎉 你已经达到 <strong>Lv.${lv}</strong>！进入糖巧世界听完向导规则后，即可立刻免费领取第一块晶地/药地/钓位，并购买第一套 3D 小屋！`)
      : (isEn
          ? `🌟 You are currently <strong>Lv.${lv}</strong>. Step inside Candy-Choco World now to meet the guide—this will unseal the <strong>Grand Dragon Overlord</strong> back here! Once you reach <strong>Lv.30</strong>, come back to claim your free starter plots & buy your first cottage!`
          : `🌟 你当前是 <strong>Lv.${lv}</strong>：现在就可以先进入糖巧世界结识向导，从而解封<strong>苍穹古龙大Boss</strong>；等你冒险升级到 <strong>Lv.30</strong> 时，系统会自动提醒你回来免费领取第一块地并购买第一套小屋哦！`);

    card.innerHTML = `
      <div class="drg-story-tag">✨ ${isEn ? 'Castle Starlight Broadcast · System Celebration' : '城堡星光广播 · 系统祝贺'}</div>
      <div class="drg-story-title">🏰 ${isEn ? `Congratulations, Little Hero ${hero}!` : `恭喜小英雄 ${hero}，全员导师试炼圆满达成！`}</div>
      <div class="drg-story-bubble">
        ${isEn
          ? `Bravo, <strong>${hero}</strong>! You have completed all 4 Dragon Masters mentors' trials and gathered the rhythm of wind, color, and story.<br/>Now you can unlock your very own <strong>Maker Sanctuary — ${worldName}</strong> to further elevate your <strong>artistic perception & hands-on creativity</strong>!`
          : `太棒了，<strong>${hero}</strong>！你已经完成全部 4 位驯龙导师的试炼，收获了风、色彩与韵律的力量。<br/>现在，你可以开启属于自己的 <strong>${worldName}</strong>，在亲手创造与温暖陪伴中进一步提升<strong>艺术感知力与创造力</strong>！`}
      </div>
      <div class="drg-story-highlights">
        <div>🏠 <strong>${isEn ? 'Decorate Your 3D Cottage:' : '亲手装扮专属 3D 小屋：'}</strong> ${isEn ? 'Arrange cozy lamps, sofas, rugs & art pieces in your own style.' : '自由摆放灯饰、沙发、地毯与奇趣摆设，打造你的梦中天地。'}</div>
        <div>🌱 <strong>${isEn ? 'Cultivate & Fish by Hand:' : '享受亲手耕耘的乐趣：'}</strong> ${isEn ? 'Grow Clan Crystals & high-tier Herbs, and fish for Five-Element Essences.' : '培育部族晶石、种植灵草并在桥边垂钓，收获耐心的果实。'}</div>
        <div>🤝 <strong>${isEn ? 'Visit Friends & Share Encouragement:' : '好友串门彼此加油：'}</strong> ${isEn ? 'Drop by trusted friends’ cottages & gardens and leave warm notes.' : '拜访好朋友的小屋与后花园、互相串门采摘与留言点赞。'}</div>
      </div>
      <div class="drg-story-note">
        ${lvNote}
        ${talkDone ? `<div style="margin-top:6px;color:#86efac;font-weight:800;">✅ ${isEn ? 'You have already met the Candy-Choco guide — Grand Dragon Overlord is ready!' : '你已结识糖巧向导，驯龙大Boss「苍穹古龙」已随时准备迎战！'}</div>` : ''}
      </div>
      <button type="button" class="drg-story-btn" id="drg-story-open-portal-btn">
        ${alreadyOpened
          ? (isEn ? '✨ Got It · Look at the Golden Tunnel!' : '✨ 铭记于心 · 前往城堡左侧金色隧道')
          : (isEn ? '🍬✨ Reveal the Golden Candy-Choco Tunnel!' : '🍬✨ 开启城堡左侧「糖巧世界」金色隧道！')}
      </button>
    `;

    const confirmBtn = card.querySelector('#drg-story-open-portal-btn');
    if (confirmBtn) {
      confirmBtn.onclick = () => {
        const wasOpened = isCandyPortalOpened();
        Store.updateDragonStory?.({
          makerIntroDone: true,
          candyPortalOpened: true
        });
        ensureTriggerButton();
        updateTriggerButtonLabel();
        closeModal();
        if (mountedOpts && typeof mountedOpts.onRevealCandyPortal === 'function') {
          mountedOpts.onRevealCandyPortal(wasOpened);
        } else {
          global.DRAGON_MASTERS_WORLD?.revealCandyPortal?.(wasOpened);
        }
      };
    }

    root.classList.add('active');
  }

  function ensureTriggerButton() {
    injectStyles();
    let btn = document.getElementById('dragon-maker-trigger-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'dragon-maker-trigger-btn';
      btn.type = 'button';
      btn.onclick = () => openMakerUnlockBroadcast({ replay: true });
      document.body.appendChild(btn);
    }
    return btn;
  }

  function updateTriggerButtonLabel() {
    const btn = document.getElementById('dragon-maker-trigger-btn');
    if (!btn) return;
    const isEn = isEnLang();
    const opened = isCandyPortalOpened();
    btn.textContent = opened
      ? (isEn ? '🍬✨ Candy-Choco Golden Tunnel' : '🍬✨ 创客秘境 · 糖巧金色隧道')
      : (isEn ? '✨ Castle Broadcast · Open Sanctuary' : '✨ 城堡星光广播 · 开启创客秘境');
  }

  let autoTriggeredOnce = false;
  let autoTimer = null;
  function syncState() {
    const { Store } = getRefs();
    if (!Store || !isAllDragonMentorsDone()) return;

    ensureTriggerButton();
    updateTriggerButtonLabel();

    const ds = getDragonState();
    const talkedCandy = Boolean(typeof Store.hasTalkedCandyChocoNpc === 'function' && Store.hasTalkedCandyChocoNpc());

    if (!autoTriggeredOnce) {
      autoTriggeredOnce = true;
      if (!talkedCandy && !ds.makerIntroDone) {
        if (autoTimer) clearTimeout(autoTimer);
        autoTimer = setTimeout(() => {
          autoTimer = null;
          if (!isOpen()) openMakerUnlockBroadcast();
        }, 750);
      } else if (talkedCandy && !hasBeatenDragonBoss() && !ds.bossAwakenNotified) {
        if (autoTimer) clearTimeout(autoTimer);
        autoTimer = setTimeout(() => {
          autoTimer = null;
          const NPCM = global.GHIBLI_RPG && global.GHIBLI_RPG.NpcManager;
          if (NPCM && typeof NPCM.showBossUnlockModal === 'function' && !NPCM.isOpen?.()) {
            Store.updateDragonStory?.({ bossAwakenNotified: true });
            NPCM.showBossUnlockModal('dragon-masters-world', {
              lang: isEnLang() ? 'en' : 'zh',
              launchBattle: mountedOpts && typeof mountedOpts.launchBossBattle === 'function'
                ? mountedOpts.launchBossBattle
                : null
            });
          }
        }, 800);
      }
    }
  }

  function mountDragonWorld(opts = {}) {
    if (opts && Object.keys(opts).length) {
      mountedOpts = opts;
      if (typeof opts.getLang === 'function') {
        customGetLang = opts.getLang;
      }
    }
    syncState();
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.DragonStory = {
    isAllDragonMentorsDone,
    hasBeatenDragonBoss,
    isCandyPortalOpened,
    isOpen,
    openMakerUnlockBroadcast,
    mountDragonWorld,
    syncState,
    updateTriggerButtonLabel
  };
})(window);
