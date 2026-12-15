/*
 * Wind Valley New-Player Onboarding (game/valley-onboarding.js)
 * Picture-rich, ultra-concise guide & milestone reward system for ages 10-11.
 */
(function (global) {
  'use strict';

  const doc = global.document;
  if (!doc) return;
  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});

  const VALLEY_NPC_IDS = ['npc_guide', 'npc_herbalist', 'npc_scholar', 'npc_engineer'];

  const ICONS = {
    npc: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#e6f7ff" stroke="#53a8e2" stroke-width="2"/>
      <path d="M9 28c0-5 5-8 11-8s11 3 11 8v3H9v-3z" fill="#4f9cd6"/>
      <circle cx="20" cy="15" r="6.5" fill="#ffe2c6"/>
      <path d="M12 13c2-5 14-5 16 0l-8-4-8 4z" fill="#f5cf6b"/>
      <circle cx="31" cy="10" r="5" fill="#ffbe3b"/>
      <path d="M31 7.2v3.2M31 12.2v.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    bag: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#fff5de" stroke="#e5a94c" stroke-width="2"/>
      <path d="M15 12a5 5 0 0 1 10 0" fill="none" stroke="#8b5528" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="10" y="13" width="20" height="19" rx="5" fill="#c78344" stroke="#7d4a21" stroke-width="1.8"/>
      <path d="M10 19h20v4a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4v-4z" fill="#df9b56"/>
      <rect x="17.5" y="20" width="5" height="5" rx="1.2" fill="#ffd966" stroke="#8b5528" stroke-width="1.2"/>
      <path d="M27 12c3-2 6 0 4 4-2 2-5 1-4-4z" fill="#68c46a"/>
    </svg>`,
    equip: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#e8f6ff" stroke="#5bb1e8" stroke-width="2"/>
      <path d="M20 8l9 3.6v7.4c0 6-3.9 10.6-9 12.6-5.1-2-9-6.6-9-12.6v-7.4L20 8z" fill="#5da9e9" stroke="#2c6da6" stroke-width="1.8"/>
      <path d="M20 11l5.5 2.2v5.4c0 4.2-2.4 7.4-5.5 9-3.1-1.6-5.5-4.8-5.5-9v-5.4L20 11z" fill="#bfe6ff"/>
      <path d="M14 27l13-13M24.5 11.5l4 4" stroke="#ffd859" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,
    market: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#fff0e8" stroke="#e57a4c" stroke-width="2"/>
      <path d="M8 17l3-7h18l3 7H8z" fill="#e05646"/>
      <path d="M14 10l-1 7M20 10v7M26 10l1 7" stroke="#fff6db" stroke-width="3"/>
      <rect x="10" y="17" width="20" height="14" rx="2" fill="#fce8c8" stroke="#8a562d" stroke-width="1.6"/>
      <rect x="13" y="23" width="14" height="8" fill="#b87640"/>
      <circle cx="29" cy="21" r="3" fill="#ffcf4a" stroke="#c93e2b" stroke-width="1.2"/>
    </svg>`,
    map: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#eef9f1" stroke="#5bb880" stroke-width="2"/>
      <path d="M9 13l7-3 8 3 7-3v17l-7 3-8-3-7 3V13z" fill="#f7e8c4" stroke="#9e743c" stroke-width="1.7"/>
      <path d="M16 10v17M24 13v17" stroke="#caa165" stroke-width="1.3"/>
      <path d="M13 22c3-4 6 2 10-4" fill="none" stroke="#e05a47" stroke-width="2" stroke-dasharray="2.5 2"/>
      <circle cx="26" cy="17" r="2.6" fill="#e05a47"/>
    </svg>`,
    herb: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#eafbe9" stroke="#59be68" stroke-width="2"/>
      <path d="M20 30V15" stroke="#3c8a47" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M20 22c-6 0-9-5-8-10 5 1 8 4 8 10z" fill="#70d669" stroke="#3b8c47" stroke-width="1.4"/>
      <path d="M20 19c6 0 9-5 8-10-5 1-8 4-8 10z" fill="#52b85b" stroke="#3b8c47" stroke-width="1.4"/>
      <circle cx="26" cy="12" r="2.2" fill="#b7f7ff"/>
    </svg>`,
    potion: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#eafcf5" stroke="#45b88c" stroke-width="2"/>
      <rect x="16" y="9" width="8" height="4" rx="1.5" fill="#c9935b"/>
      <path d="M17 13h6l5 8a7 7 0 0 1-6 10h-4a7 7 0 0 1-6-10l5-8z" fill="#5ee0a4" stroke="#2d8a64" stroke-width="1.8"/>
      <path d="M17 22h6M20 19v6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    fly: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#eaf5ff" stroke="#53a4e8" stroke-width="2"/>
      <path d="M7 22c5-8 12-9 13-5 1-4 8-3 13 5-5-2-9-1-13 2-4-3-8-4-13-2z" fill="#fffaf0" stroke="#4a8bc4" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M12 28c4 2 12 2 16 0" fill="none" stroke="#6ec5ff" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    levelup: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#fff7d9" stroke="#f2b830" stroke-width="2"/>
      <path d="M20 7l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L20 25.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2L20 7z" fill="#ffd24c" stroke="#c77f16" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`,
    beast: `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#fff1df" stroke="#eb8334" stroke-width="2"/>
      <path d="M20 8l12 21H8L20 8z" fill="#ffb84d" stroke="#b85414" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M20 15v6M20 24.5v.8" stroke="#5c2105" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    gift: `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#fff5d6" stroke="#f2b830" stroke-width="2.2"/>
      <rect x="11" y="21" width="26" height="17" rx="3" fill="#ff8f4c" stroke="#994215" stroke-width="1.8"/>
      <rect x="9" y="16" width="30" height="6.5" rx="2.2" fill="#ffb067" stroke="#994215" stroke-width="1.8"/>
      <rect x="21.5" y="16" width="5" height="22" fill="#ffe478" stroke="#994215" stroke-width="1.2"/>
      <path d="M24 16c-4-5.5-10-4-9 0 .8 2.5 5 1.5 9 0zM24 16c4-5.5 10-4 9 0-.8 2.5-5 1.5-9 0z" fill="#ffe478" stroke="#994215" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="38" cy="11" r="2.2" fill="#ffd24c"/>
      <circle cx="10" cy="12" r="1.7" fill="#7ce39c"/>
    </svg>`
  };

  function injectStyles() {
    if (doc.getElementById('valley-onboarding-css')) return;
    const st = doc.createElement('style');
    st.id = 'valley-onboarding-css';
    st.textContent = `
      .vo-btn-pulse {
        position: relative !important;
        box-shadow: 0 0 0 2px #ffe066, 0 0 18px rgba(255, 214, 70, 0.95) !important;
        animation: voPulseGlow 1.35s ease-in-out infinite !important;
      }
      .vo-btn-pulse::after {
        content: '';
        position: absolute;
        top: -4px;
        right: -4px;
        width: 11px;
        height: 11px;
        border-radius: 50%;
        background: #ff4d4f;
        border: 2px solid #fff8dc;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
        animation: voDotBounce 1.1s ease-in-out infinite;
        pointer-events: none;
      }
      @keyframes voPulseGlow {
        0%, 100% { transform: translateY(0) scale(1); filter: brightness(1); }
        50% { transform: translateY(-1px) scale(1.04); filter: brightness(1.14); }
      }
      @keyframes voDotBounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.25); }
      }

      #vo-checklist {
        position: fixed;
        left: 16px;
        top: 108px;
        z-index: 41;
        width: 222px;
        border-radius: 14px;
        background: rgba(20, 42, 62, 0.78);
        border: 1px solid rgba(255, 236, 178, 0.36);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        box-shadow: 0 10px 26px rgba(8, 22, 38, 0.34);
        color: #fffaf0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        overflow: hidden;
        transition: width 0.2s ease, opacity 0.25s ease;
      }
      #vo-checklist.is-collapsed {
        width: auto;
      }
      .vo-cl-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        cursor: pointer;
        user-select: none;
        background: linear-gradient(135deg, rgba(255, 214, 108, 0.22), rgba(112, 214, 134, 0.16));
      }
      .vo-cl-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12.5px;
        font-weight: 700;
        white-space: nowrap;
      }
      .vo-cl-badge {
        font-size: 11px;
        font-weight: 800;
        padding: 1px 7px;
        border-radius: 999px;
        background: rgba(255, 224, 118, 0.24);
        color: #ffe78f;
      }
      .vo-cl-toggle {
        font-size: 11px;
        opacity: 0.85;
      }
      .vo-cl-body {
        padding: 5px 7px 7px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 310px;
        overflow-y: auto;
      }
      #vo-checklist.is-collapsed .vo-cl-body,
      #vo-checklist.is-collapsed .vo-cl-bonus {
        display: none;
      }
      .vo-cl-row {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 4px 6px;
        border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.06);
        color: #fffaf0;
        cursor: pointer;
        font-size: 11.5px;
        text-align: left;
        transition: background 0.16s ease, transform 0.14s ease;
      }
      .vo-cl-row:hover {
        background: rgba(255, 232, 168, 0.18);
        transform: translateX(2px);
      }
      .vo-cl-row.is-done {
        opacity: 0.56;
        background: rgba(94, 214, 132, 0.10);
      }
      .vo-cl-ico {
        width: 22px;
        height: 22px;
        flex: 0 0 22px;
      }
      .vo-cl-txt {
        flex: 1;
        min-width: 0;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .vo-cl-row.is-done .vo-cl-txt {
        text-decoration: line-through;
      }
      .vo-cl-rew {
        font-size: 10px;
        font-weight: 700;
        padding: 1px 5px;
        border-radius: 6px;
        background: rgba(255, 214, 102, 0.22);
        color: #ffe382;
        white-space: nowrap;
      }
      .vo-cl-row.is-done .vo-cl-rew {
        background: rgba(110, 230, 145, 0.24);
        color: #9df7b6;
      }
      .vo-cl-bonus {
        margin: 0 7px 7px;
        padding: 4px 7px;
        border-radius: 8px;
        background: rgba(96, 186, 255, 0.16);
        border: 1px dashed rgba(145, 214, 255, 0.4);
        font-size: 10.5px;
        color: #d9f1ff;
        display: flex;
        align-items: center;
        gap: 5px;
      }

      #vo-tip-card {
        position: fixed;
        top: 66px;
        right: 16px;
        z-index: 65;
        max-width: 288px;
        padding: 10px 12px;
        border-radius: 16px;
        background: linear-gradient(135deg, rgba(22, 46, 68, 0.94), rgba(32, 64, 88, 0.94));
        border: 1.5px solid rgba(255, 224, 130, 0.78);
        box-shadow: 0 14px 34px rgba(8, 20, 36, 0.45);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: #fffaf0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        display: none;
        align-items: center;
        gap: 10px;
        animation: voPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vo-tip-card.is-open { display: flex; }
      @keyframes voPopIn {
        from { opacity: 0; transform: translateY(-8px) scale(0.95); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .vo-tip-pic {
        width: 44px;
        height: 44px;
        flex: 0 0 44px;
      }
      .vo-tip-main {
        flex: 1;
        min-width: 0;
      }
      .vo-tip-title {
        font-size: 13px;
        font-weight: 800;
        color: #ffe89e;
        line-height: 1.3;
        margin-bottom: 3px;
      }
      .vo-tip-sub {
        font-size: 11.5px;
        color: rgba(255, 250, 238, 0.92);
        line-height: 1.35;
        margin-bottom: 6px;
      }
      .vo-tip-foot {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .vo-tip-go {
        border: 0;
        border-radius: 999px;
        padding: 4px 10px;
        background: linear-gradient(135deg, #ffe07d, #f5a638);
        color: #2b1a04;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .vo-tip-pill {
        font-size: 10.5px;
        font-weight: 700;
        color: #9df7b6;
        white-space: nowrap;
      }
      .vo-tip-hint {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(255, 224, 125, 0.16);
        border: 1px solid rgba(255, 224, 125, 0.45);
        color: #ffe894;
        font-size: 11px;
        font-weight: 800;
        white-space: nowrap;
      }
      .vo-tip-close {
        align-self: flex-start;
        background: transparent;
        border: 0;
        color: rgba(255, 248, 224, 0.7);
        font-size: 14px;
        cursor: pointer;
        padding: 0 2px;
      }

      #vo-reward-pop {
        position: fixed;
        left: 50%;
        top: 66px;
        transform: translateX(-50%) translateY(-10px);
        z-index: 160;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 7px 15px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(24, 52, 42, 0.94), rgba(34, 74, 56, 0.94));
        border: 1.5px solid rgba(154, 247, 178, 0.78);
        box-shadow: 0 10px 26px rgba(10, 28, 20, 0.42);
        color: #fffef4;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 13px;
        font-weight: 800;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.24s ease, transform 0.24s ease;
        white-space: nowrap;
      }
      #vo-reward-pop.is-show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      .vo-pop-ico { width: 24px; height: 24px; flex: 0 0 24px; }

      #vo-levelup-banner {
        position: fixed;
        left: 50%;
        top: 112px;
        transform: translateX(-50%) scale(0.9);
        z-index: 162;
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 18px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(96, 56, 12, 0.94), rgba(168, 102, 22, 0.94));
        border: 1.5px solid #ffe47a;
        box-shadow: 0 12px 32px rgba(255, 198, 66, 0.42);
        color: #fffbe6;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 14px;
        font-weight: 800;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.25s ease, transform 0.25s ease;
        white-space: nowrap;
      }
      #vo-levelup-banner.is-show {
        opacity: 1;
        transform: translateX(-50%) scale(1);
      }

      #vo-beast-warn {
        position: fixed;
        left: 50%;
        bottom: 138px;
        transform: translateX(-50%);
        z-index: 155;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 999px;
        background: rgba(88, 36, 14, 0.92);
        border: 1.5px solid rgba(255, 190, 92, 0.85);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
        color: #fff6e0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 12.5px;
        font-weight: 700;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.24s ease;
        white-space: nowrap;
      }
      #vo-beast-warn.is-show { opacity: 1; }

      #vo-retro-backdrop {
        position: fixed;
        inset: 0;
        z-index: 185;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(8, 20, 34, 0.56);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      #vo-retro-backdrop.is-open { display: flex; }
      .vo-retro-card {
        position: relative;
        width: min(392px, calc(100vw - 28px));
        border-radius: 22px;
        padding: 20px 18px 18px;
        background: linear-gradient(155deg, rgba(22, 46, 68, 0.96), rgba(28, 60, 58, 0.96));
        border: 2px solid rgba(255, 224, 128, 0.85);
        box-shadow: 0 22px 54px rgba(4, 12, 24, 0.6);
        color: #fffaf0;
        text-align: center;
        animation: voPopIn 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .vo-retro-x {
        position: absolute;
        top: 10px;
        right: 12px;
        background: transparent;
        border: 0;
        color: rgba(255, 248, 224, 0.72);
        font-size: 17px;
        cursor: pointer;
        padding: 4px 6px;
      }
      .vo-retro-emblem {
        width: 66px;
        height: 66px;
        margin: 0 auto 8px;
      }
      .vo-retro-title {
        font-size: 18px;
        font-weight: 900;
        color: #ffe894;
        margin-bottom: 4px;
      }
      .vo-retro-sub {
        font-size: 12.5px;
        color: rgba(255, 250, 236, 0.88);
        margin-bottom: 12px;
      }
      .vo-retro-rewards {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      .vo-retro-pill {
        padding: 6px 14px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(255, 214, 96, 0.25), rgba(114, 232, 152, 0.22));
        border: 1.5px solid rgba(255, 224, 128, 0.72);
        font-size: 15px;
        font-weight: 900;
        color: #fff8cc;
      }
      .vo-retro-lv {
        padding: 6px 12px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(255, 174, 54, 0.34), rgba(255, 222, 112, 0.26));
        border: 1.5px solid #ffd866;
        font-size: 13.5px;
        font-weight: 900;
        color: #fff2a6;
      }
      .vo-retro-chips {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
        margin-bottom: 12px;
      }
      .vo-retro-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.10);
        border: 1px solid rgba(255, 255, 255, 0.16);
        font-size: 11.5px;
        font-weight: 700;
        color: #f6fff8;
      }
      .vo-retro-chip-ico {
        width: 18px;
        height: 18px;
        flex: 0 0 18px;
      }
      .vo-retro-teaser {
        font-size: 11.5px;
        color: #bfefff;
        margin-bottom: 13px;
      }
      .vo-retro-btn {
        width: 100%;
        border: 0;
        border-radius: 999px;
        padding: 10px 18px;
        background: linear-gradient(135deg, #ffe27a, #f5a638);
        color: #2b1903;
        font-size: 14.5px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(245, 166, 56, 0.38);
      }
      .vo-retro-btn:hover { filter: brightness(1.06); }

      body.hud-hidden #vo-checklist,
      body.hud-hidden #vo-tip-card {
        opacity: 0 !important;
        pointer-events: none !important;
      }

      @media (max-width: 780px) {
        #vo-checklist {
          left: 10px;
          top: 148px;
          width: 204px;
        }
        #vo-checklist .vo-cl-body {
          max-height: calc(100vh - 280px);
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
        }
        #vo-tip-card {
          right: 10px;
          top: 62px;
          max-width: 256px;
        }
      }
    `;
    (doc.head || doc.documentElement).appendChild(st);
  }

  function mount(opts = {}) {
    const {
      store,
      getLang = () => 'zh',
      npcs = [],
      onOpenBag = null,
      onOpenMarket = null,
      onFocusPos = null,
      onShowToast = null
    } = opts;

    if (!store) return null;
    injectStyles();

    const isEn = () => String(getLang() || '').toLowerCase().startsWith('en');
    let activePulseBtnId = null;
    let tipTimer = null;
    let rewardTimer = null;
    let levelTimer = null;
    let warnTimer = null;
    let lastBeastWarnAt = 0;
    let prevTrackedLevel = (store.getState().level || 1);
    let activeTipSpec = null;
    let activeRetroSummary = null;
    let retroWaitTimer = null;
    let welcomeWaitTimer = null;
    let welcomeCheckTriggered = false;

    const isEligibleValleyPlayer = () => (
      typeof store.isHighestWorldValley === 'function' ? store.isHighestWorldValley() : true
    );

    const checklistEl = doc.createElement('div');
    checklistEl.id = 'vo-checklist';
    checklistEl.className = 'hud-layer';

    const tipEl = doc.createElement('div');
    tipEl.id = 'vo-tip-card';
    tipEl.className = 'hud-layer';

    const popEl = doc.createElement('div');
    popEl.id = 'vo-reward-pop';

    const lvEl = doc.createElement('div');
    lvEl.id = 'vo-levelup-banner';

    const warnEl = doc.createElement('div');
    warnEl.id = 'vo-beast-warn';

    const retroEl = doc.createElement('div');
    retroEl.id = 'vo-retro-backdrop';

    doc.body.append(checklistEl, tipEl, popEl, lvEl, warnEl, retroEl);

    const isMobileViewport = () => (Number(global.innerWidth) || 0) > 0 && global.innerWidth <= 780;
    const isTouchControlDevice = () => {
      try {
        if (doc.body && doc.body.classList && doc.body.classList.contains('mobile-touch-active')) return true;
        if (global.matchMedia && global.matchMedia('(pointer: coarse), (hover: none)').matches) return true;
        const ua = (global.navigator && global.navigator.userAgent) || '';
        if (/iPad|iPhone|iPod|Android|Tablet|Mobile/i.test(ua)) return true;
        if (/Macintosh/i.test(ua) && Number(global.navigator && global.navigator.maxTouchPoints) > 1) return true;
      } catch (_) {}
      return (Number(global.innerWidth) || 0) > 0 && global.innerWidth <= 820;
    };
    const hasFlyerEquipped = () => Boolean(
      RPG.EQUIP && typeof RPG.EQUIP.computeStats === 'function' && store.getState && RPG.EQUIP.computeStats(store.getState()).canFly
    );

    // Position checklist cleanly below header & mobile top action rows so it never covers Bag/Equip/Map buttons
    const alignChecklistTop = () => {
      const mobile = isMobileViewport();
      let minTop = mobile ? 148 : 108;
      const hdr = doc.querySelector('.hud-header');
      if (hdr && hdr.getBoundingClientRect) {
        const r = hdr.getBoundingClientRect();
        if (r && r.height > 0 && r.bottom > 20) {
          minTop = Math.max(minTop, Math.round(r.bottom + 8));
        }
      }
      const checklistLeft = mobile ? 10 : 16;
      const checklistW = isCollapsed ? 150 : (mobile ? 204 : 222);
      const checklistRight = checklistLeft + checklistW;
      const checkRect = (el) => {
        if (!el || !el.getBoundingClientRect) return;
        const r = el.getBoundingClientRect();
        if (!r || r.height <= 0 || r.bottom <= 20) return;
        if ((Number(global.innerWidth) || 0) <= 960 || r.left < checklistRight + 16) {
          minTop = Math.max(minTop, Math.round(r.bottom + 10));
        }
      };
      checkRect(doc.querySelector('.hud-top-actions'));
      ['rpg-stats-pill', 'avatar-mode-select', 'btn-equip', 'btn-merchant', 'btn-backpack', 'btn-map', 'btn-story', 'btn-lang', 'btn-hud-toggle'].forEach((id) => {
        checkRect(doc.getElementById(id));
      });
      checklistEl.style.top = `${minTop}px`;
    };
    setTimeout(alignChecklistTop, 120);
    setTimeout(alignChecklistTop, 500);
    const onViewportResize = () => {
      renderChecklist();
      if (activeTipSpec) showTipCard(activeTipSpec);
    };
    global.addEventListener('resize', onViewportResize);
    global.addEventListener('orientationchange', onViewportResize);

    const VO_COLLAPSED_SESSION_KEY = 'emi_vo_collapsed_session_v1';
    const readSessionCollapsed = () => {
      try {
        const v = global.sessionStorage ? global.sessionStorage.getItem(VO_COLLAPSED_SESSION_KEY) : null;
        return (v === '1' || v === '0') ? v : null;
      } catch (_) {
        return null;
      }
    };
    const writeSessionCollapsed = (collapsed) => {
      try {
        if (global.sessionStorage) global.sessionStorage.setItem(VO_COLLAPSED_SESSION_KEY, collapsed ? '1' : '0');
      } catch (_) {}
    };

    const getClaimedSafe = () => {
      const ob = store.getOnboardingState ? store.getOnboardingState() : null;
      return (ob && ob.claimed) || {};
    };
    let userToggledInSession = readSessionCollapsed() !== null;
    let isCollapsed = userToggledInSession
      ? (readSessionCollapsed() === '1')
      : (countRemainingMilestones(getClaimedSafe()) === 0);

    function clearButtonPulse() {
      if (activePulseBtnId) {
        const el = doc.getElementById(activePulseBtnId);
        if (el) el.classList.remove('vo-btn-pulse');
        activePulseBtnId = null;
      }
      ['btn-backpack', 'btn-equip', 'btn-merchant', 'btn-map'].forEach((id) => {
        const el = doc.getElementById(id);
        if (el) {
          el.classList.remove('vo-btn-pulse');
          if (id === 'btn-backpack' && el.dataset) delete el.dataset.voBagTab;
          if (id === 'btn-equip' && el.dataset) delete el.dataset.voEquipSlot;
        }
      });
    }

    function setButtonPulse(btnId) {
      clearButtonPulse();
      if (!btnId) return;
      const el = doc.getElementById(btnId);
      if (el) {
        el.classList.add('vo-btn-pulse');
        activePulseBtnId = btnId;
      }
    }

    function showRewardPop(iconKey, label, xp, gold) {
      const ico = ICONS[iconKey] || ICONS.levelup;
      const parts = [];
      if (xp > 0) parts.push(`+${xp}✨`);
      if (gold > 0) parts.push(`+${gold}💰`);
      popEl.innerHTML = `<span class="vo-pop-ico">${ico}</span><span>${label} ${parts.join(' ')}</span>`;
      popEl.classList.add('is-show');
      clearTimeout(rewardTimer);
      rewardTimer = setTimeout(() => popEl.classList.remove('is-show'), 2600);
    }

    function showLevelUp(newLevel) {
      const en = isEn();
      lvEl.innerHTML = `<span class="vo-pop-ico">${ICONS.levelup}</span><span>🎉 ${en ? `Level Up! Lv.${newLevel}` : `升级啦！Lv.${newLevel}`} · ❤️+15 💧+10</span>`;
      lvEl.classList.add('is-show');
      clearTimeout(levelTimer);
      levelTimer = setTimeout(() => lvEl.classList.remove('is-show'), 3000);
    }

    function alignTipTop() {
      let maxBottom = 56;
      const topActions = doc.querySelector('.hud-top-actions');
      if (topActions) {
        const r = topActions.getBoundingClientRect();
        if (r && r.bottom > 20) maxBottom = Math.max(maxBottom, r.bottom);
      }
      ['rpg-stats-pill', 'avatar-mode-select', 'btn-equip', 'btn-merchant', 'btn-backpack', 'btn-map', 'btn-story', 'btn-lang', 'btn-hud-toggle'].forEach((id) => {
        const el = doc.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r && r.bottom > 20) maxBottom = Math.max(maxBottom, r.bottom);
      });
      tipEl.style.top = `${Math.max(66, Math.round(maxBottom + 10))}px`;
    }

    function showTipCard(spec) {
      if (!spec) {
        tipEl.classList.remove('is-open');
        activeTipSpec = null;
        return;
      }
      activeTipSpec = spec;
      const en = isEn();
      const title = en ? spec.titleEn : spec.titleZh;
      const sub = en ? spec.subEn : spec.subZh;
      const pill = spec.rewardText || '+50✨ +50💰';
      const hasHudBtn = Boolean(spec.btnId);
      const footHtml = hasHudBtn
        ? `<span class="vo-tip-hint">👆 ${en ? 'Tap glowing button above' : '点上方高亮按钮'}</span><span class="vo-tip-pill">${pill}</span>`
        : `<button type="button" class="vo-tip-go">${en ? spec.goEn : spec.goZh}</button><span class="vo-tip-pill">${pill}</span>`;
      tipEl.innerHTML = `
        <div class="vo-tip-pic">${ICONS[spec.icon] || ICONS.npc}</div>
        <div class="vo-tip-main">
          <div class="vo-tip-title">${title}</div>
          <div class="vo-tip-sub">${sub}</div>
          <div class="vo-tip-foot">${footHtml}</div>
        </div>
        <button type="button" class="vo-tip-close" aria-label="Close">✕</button>
      `;
      if (hasHudBtn) {
        alignTipTop();
        setButtonPulse(spec.btnId);
        if (spec.btnId === 'btn-backpack') {
          const bagEl = doc.getElementById('btn-backpack');
          if (bagEl && bagEl.dataset) {
            if (spec.bagTab) bagEl.dataset.voBagTab = spec.bagTab;
            else delete bagEl.dataset.voBagTab;
          }
        }
        if (spec.btnId === 'btn-equip') {
          const eqEl = doc.getElementById('btn-equip');
          if (eqEl && eqEl.dataset) {
            if (spec.equipSlot) eqEl.dataset.voEquipSlot = spec.equipSlot;
            else delete eqEl.dataset.voEquipSlot;
          }
        }
      } else {
        tipEl.style.top = '';
      }
      tipEl.classList.add('is-open');
      tipEl.querySelector('.vo-tip-close').onclick = () => {
        tipEl.classList.remove('is-open');
        activeTipSpec = null;
      };
      const goBtn = tipEl.querySelector('.vo-tip-go');
      if (goBtn) {
        goBtn.onclick = () => {
          tipEl.classList.remove('is-open');
          activeTipSpec = null;
          if (typeof spec.onGo === 'function') spec.onGo();
        };
      }
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => {
        tipEl.classList.remove('is-open');
        activeTipSpec = null;
      }, 11000);
    }

    function getClaimedMap() {
      const ob = store.getOnboardingState ? store.getOnboardingState() : null;
      return (ob && ob.claimed) || {};
    }

    function getVisitedNpcCount(claimed) {
      return VALLEY_NPC_IDS.filter((id) => Boolean(claimed['npc_talk:' + id])).length;
    }

    function findNextUnvisitedNpc(claimed) {
      const targetId = VALLEY_NPC_IDS.find((id) => !claimed['npc_talk:' + id]) || VALLEY_NPC_IDS[0];
      return npcs.find((n) => n.id === targetId) || npcs[0] || null;
    }

    function buildNpcTipSpec(npcId) {
      const claimed = getClaimedMap();
      if (npcId === 'npc_guide') {
        if (!claimed.first_click_bag) {
          return {
            icon: 'bag',
            btnId: 'btn-backpack',
            titleZh: '看看右上角「🎒 背包」',
            titleEn: 'Open「🎒 Bag」Top-Right!',
            subZh: '里面有疗伤草药与冒险用品～',
            subEn: 'Check your starter herbs & gear!',
            rewardText: '+50✨ +50💰'
          };
        }
        if (!claimed.first_use_herb) {
          return {
            icon: 'potion',
            btnId: 'btn-backpack',
            bagTab: 'herbs',
            titleZh: '试试使用草药！',
            titleEn: 'Try Using a Herb!',
            subZh: '点上方背包将自动打开草药栏，点击「使用」即可',
            subEn: 'Open Bag (opens Herbs tab) & tap "Use"',
            rewardText: '+100✨ +50💰'
          };
        }
      }
      if (npcId === 'npc_herbalist') {
        if (!claimed.first_click_market) {
          return {
            icon: 'market',
            btnId: 'btn-merchant',
            titleZh: '去逛逛「🏮 集市贩子」吧',
            titleEn: 'Visit「🏮 Market」!',
            subZh: '能买卖道具，河边还能采草药～',
            subEn: 'Buy items & pick riverside herbs!',
            rewardText: '+50✨ +50💰'
          };
        }
      }
      if (npcId === 'npc_scholar') {
        if (!claimed.first_click_map) {
          return {
            icon: 'map',
            btnId: 'btn-map',
            titleZh: '点右上角「🌍 地图」',
            titleEn: 'Check「🌍 World Map」!',
            subZh: '看看整片奇幻世界与更多地图～',
            subEn: 'Explore all worlds on the Atlas!',
            rewardText: '+50✨ +50💰'
          };
        }
      }
      if (npcId === 'npc_engineer') {
        const touch = isTouchControlDevice();
        if (!claimed.first_click_equip || !claimed.first_equip_item) {
          return {
            icon: 'equip',
            btnId: 'btn-equip',
            titleZh: '点「🛡️ 装备」换装变强',
            titleEn: 'Open「🛡️ Equip」& Gear Up!',
            subZh: touch ? '可买中级装备，装飞翼后按上下键(↑/↓)起飞！' : '可买中级装备，装上滑翔翼按 Q 飞！',
            subEn: touch ? 'Buy gear & equip glider (↑/↓ to fly)!' : 'Buy gear & equip glider (Q to fly)!',
            rewardText: claimed.first_click_equip ? '+100✨ +50💰' : '+50✨ +50💰'
          };
        }
      }

      // Fallback: pick first uncompleted button tip so each NPC remains helpful
      if (!claimed.first_click_bag) return buildNpcTipSpec('npc_guide');
      if (!claimed.first_click_market) return buildNpcTipSpec('npc_herbalist');
      if (!claimed.first_click_equip) return buildNpcTipSpec('npc_engineer');
      if (!claimed.first_click_map) return buildNpcTipSpec('npc_scholar');
      return null;
    }

    function buildFlyTipSpec() {
      const touch = isTouchControlDevice();
      if (!hasFlyerEquipped()) {
        return {
          icon: 'fly',
          btnId: 'btn-equip',
          equipSlot: 'flyer',
          titleZh: '点右上角「🛡️ 装备」穿戴飞翼',
          titleEn: 'Click「🛡️ Equip」& Wear Glider',
          subZh: touch
            ? '点上方装备将自动打开飞翼栏，穿戴后返回按 ↑ 向上键起飞领经验'
            : '点上方装备将自动打开飞翼栏，穿戴后返回按 Q 键起飞领经验',
          subEn: touch
            ? 'Opens Flyers tab directly — wear Glider, then tap ↑ Up to earn XP!'
            : 'Opens Flyers tab directly — wear Glider, then press Q to earn XP!',
          rewardText: '+30✨ +20💰'
        };
      }
      return {
        icon: 'fly',
        titleZh: touch ? '已装飞翼！按 ↑ 向上键起飞' : '已装飞翼！按 Q 键起飞',
        titleEn: touch ? 'Glider Ready! Tap ↑ Up Button' : 'Glider Ready! Press Q to Fly',
        subZh: touch
          ? '按左下角上下键（↑ 上升 / ↓ 下降），起飞后即可领取经验！'
          : '按 Q 上升、E 下降，起飞后即可领取经验！',
        subEn: touch
          ? 'Tap bottom-left ↑/↓ buttons (↑ rise / ↓ descend) to earn flight XP!'
          : 'Press Q to rise & E to descend to earn flight XP!',
        goZh: '知道了',
        goEn: 'Got it',
        rewardText: '+30✨ +20💰'
      };
    }

    function buildNextUnclaimedTipSpec() {
      const claimed = getClaimedMap();
      if (!claimed.first_click_bag) return buildNpcTipSpec('npc_guide');
      if (!claimed.first_click_market) return buildNpcTipSpec('npc_herbalist');
      if (!claimed.first_click_equip || !claimed.first_equip_item) return buildNpcTipSpec('npc_engineer');
      if (!claimed.first_click_map) return buildNpcTipSpec('npc_scholar');
      if (!claimed.first_fly) return buildFlyTipSpec();
      if (!claimed.first_use_herb) {
        return {
          icon: 'potion',
          btnId: 'btn-backpack',
          bagTab: 'herbs',
          titleZh: '试试使用草药！',
          titleEn: 'Try Using a Herb!',
          subZh: '点上方背包将自动打开草药栏，点击「使用」即可',
          subEn: 'Open Bag (opens Herbs tab) & tap "Use"',
          rewardText: '+100✨ +50💰'
        };
      }
      if (!claimed.first_click_herb) {
        const spots = (RPG.DATA && RPG.DATA.HERB_SPOTS) || [];
        return {
          icon: 'herb',
          titleZh: '采集 1 株河边草药',
          titleEn: 'Pick 1 Riverside Herb',
          subZh: '靠近发光草药按 F 采摘！',
          subEn: 'Walk near glowing herbs & press F!',
          goZh: '找草药',
          goEn: 'Find Herb',
          rewardText: '+50✨ +50💰',
          onGo: () => {
            if (spots.length && typeof onFocusPos === 'function') {
              onFocusPos(spots[0].x, spots[0].z);
            }
          }
        };
      }
      if (getVisitedNpcCount(claimed) < VALLEY_NPC_IDS.length) {
        const nxt = findNextUnvisitedNpc(claimed);
        const en = isEn();
        const name = nxt ? (en ? (nxt.nameEn || nxt.name) : nxt.name) : '';
        return {
          icon: 'npc',
          titleZh: `找导师「${name || '阿夏'}」聊一聊`,
          titleEn: `Talk to ${name || 'Asha'}`,
          subZh: '首次对话就能升经验领金币！',
          subEn: 'First chat grants XP & Gold!',
          goZh: '指路导师',
          goEn: 'Find Mentor',
          rewardText: '+100✨ +50💰',
          onGo: () => {
            if (nxt && typeof onFocusPos === 'function') {
              onFocusPos(nxt.x, nxt.z);
            }
          }
        };
      }
      return null;
    }

    function isBlockingSceneOverlayOpen() {
      const loadingEl = doc.getElementById('loading-screen');
      if (loadingEl && !loadingEl.classList.contains('hidden') && !doc.documentElement.classList.contains('amys-skip-loader')) {
        const cs = global.getComputedStyle ? global.getComputedStyle(loadingEl) : null;
        if (!cs || (cs.display !== 'none' && parseFloat(cs.opacity || '1') > 0.05)) return true;
      }
      if (doc.getElementById('amys-cg-overlay') || doc.querySelector('.amys-story-overlay')) return true;
      return false;
    }

    function countRemainingMilestones(claimed) {
      let rem = 0;
      VALLEY_NPC_IDS.forEach((id) => { if (!claimed['npc_talk:' + id]) rem += 1; });
      ['first_click_bag', 'first_use_herb', 'first_click_herb', 'first_click_market', 'first_click_equip', 'first_equip_item', 'first_click_map', 'first_fly'].forEach((k) => {
        if (!claimed[k]) rem += 1;
      });
      return rem;
    }

    function buildRetroChipsHtml(items) {
      const en = isEn();
      const list = Array.isArray(items) ? items : [];
      const npcCount = list.filter((k) => String(k).startsWith('npc_talk:')).length;
      const chips = [];
      if (npcCount > 0) {
        chips.push({ icon: 'npc', label: en ? `Mentors ×${npcCount}` : `导师 ×${npcCount}` });
      }
      const keyMeta = {
        first_click_bag: { icon: 'bag', zh: '背包', en: 'Bag' },
        first_use_herb: { icon: 'potion', zh: '用药', en: 'Use Herb' },
        first_click_herb: { icon: 'herb', zh: '采药', en: 'Pick Herb' },
        first_click_market: { icon: 'market', zh: '集市', en: 'Market' },
        first_click_equip: { icon: 'equip', zh: '看装备', en: 'Equip UI' },
        first_equip_item: { icon: 'equip', zh: '穿装备', en: 'Geared' },
        first_click_map: { icon: 'map', zh: '地图', en: 'Map' }
      };
      for (const k of list) {
        if (keyMeta[k]) {
          chips.push({ icon: keyMeta[k].icon, label: en ? keyMeta[k].en : keyMeta[k].zh });
        }
      }
      return chips.map((c) => `
        <span class="vo-retro-chip">
          <span class="vo-retro-chip-ico">${ICONS[c.icon] || ICONS.levelup}</span>
          <span>✓ ${c.label}</span>
        </span>
      `).join('');
    }

    function closeRetroModal() {
      clearTimeout(retroWaitTimer);
      retroEl.classList.remove('is-open');
      activeRetroSummary = null;
      store.clearPendingOnboardingRetro?.();
      store.markOnboardingWelcomeShown?.();
      if (countRemainingMilestones(getClaimedMap()) > 0) {
        isCollapsed = false;
        writeSessionCollapsed(false);
        store.setOnboardingChecklistCollapsed?.(false);
      }
      renderChecklist();
      const nextTip = buildNextUnclaimedTipSpec();
      if (nextTip) showTipCard(nextTip);
    }

    function renderRetroModalContent(summary) {
      if (!summary) return;
      const en = isEn();
      const claimed = getClaimedMap();
      const rem = countRemainingMilestones(claimed);
      const leveled = (summary.newLevel || 1) > (summary.prevLevel || 1);
      const teaser = rem > 0
        ? (en ? `👇 ${rem} more starter gifts await on your left card!` : `👇 左侧新手卡还有 ${rem} 项好礼等你点亮！`)
        : (en ? '🌟 All Wind Valley starter milestones complete!' : '🌟 风之河谷全部新手里程碑已达成！');

      retroEl.innerHTML = `
        <div class="vo-retro-card" role="dialog" aria-modal="true">
          <button type="button" class="vo-retro-x" aria-label="Close">✕</button>
          <div class="vo-retro-emblem">${ICONS.gift}</div>
          <div class="vo-retro-title">${en ? 'Wind Valley Starter Bonus!' : '风之河谷·新手补给已送达！'}</div>
          <div class="vo-retro-sub">${en ? 'Credited for your earlier Valley progress:' : '已按你的历史足迹补发奖励：'}</div>
          <div class="vo-retro-rewards">
            <span class="vo-retro-pill">+${summary.xp || 0} ✨  +${summary.gold || 0} 💰</span>
            ${leveled ? `<span class="vo-retro-lv">🎉 Lv.${summary.prevLevel} → Lv.${summary.newLevel}</span>` : ''}
          </div>
          <div class="vo-retro-chips">${buildRetroChipsHtml(summary.items)}</div>
          <div class="vo-retro-teaser">${teaser}</div>
          <button type="button" class="vo-retro-btn">${en ? 'Claim & Explore →' : '收下好礼 · 继续指引 →'}</button>
        </div>
      `;
      const xBtn = retroEl.querySelector('.vo-retro-x');
      const goBtn = retroEl.querySelector('.vo-retro-btn');
      if (xBtn) xBtn.onclick = closeRetroModal;
      if (goBtn) goBtn.onclick = closeRetroModal;
      retroEl.onclick = (ev) => {
        if (ev.target === retroEl) closeRetroModal();
      };
    }

    function openRetroModal(summary) {
      if (!summary || !isEligibleValleyPlayer()) return;
      if (retroEl.classList.contains('is-open') && activeRetroSummary && activeRetroSummary.createdAt === summary.createdAt) {
        return;
      }
      activeRetroSummary = summary;
      clearTimeout(welcomeWaitTimer);
      clearTimeout(retroWaitTimer);

      const tryDisplay = (attempt = 0) => {
        if (!activeRetroSummary || !isEligibleValleyPlayer()) return;
        if (isBlockingSceneOverlayOpen() && attempt < 40) {
          retroWaitTimer = setTimeout(() => tryDisplay(attempt + 1), 350);
          return;
        }
        renderRetroModalContent(activeRetroSummary);
        retroEl.classList.add('is-open');
      };
      tryDisplay(0);
    }

    function renderChecklist() {
      if (!isEligibleValleyPlayer()) {
        checklistEl.style.display = 'none';
        tipEl.classList.remove('is-open');
        clearButtonPulse();
        return;
      }
      checklistEl.style.display = '';
      const en = isEn();
      const claimed = getClaimedMap();
      const npcDone = getVisitedNpcCount(claimed);

      const mobile = isMobileViewport();
      const rows = [
        {
          id: 'npcs',
          done: npcDone >= VALLEY_NPC_IDS.length,
          icon: 'npc',
          label: en
            ? (mobile ? `Mentors (${npcDone}/4)` : `Talk Mentors (${npcDone}/4)`)
            : `拜访导师 (${npcDone}/4)`,
          rew: '+100✨',
          onClick: () => {
            const nxt = findNextUnvisitedNpc(claimed);
            if (nxt && typeof onFocusPos === 'function') {
              const name = en ? (nxt.nameEn || nxt.name) : nxt.name;
              const hint = en ? (nxt.locationHintEn || '') : (nxt.locationHint || '');
              onFocusPos(nxt.x, nxt.z);
              onShowToast?.(en ? `🧭 Looking toward ${name}${hint ? ' · ' + hint : ''}` : `🧭 已朝向「${name}」${hint ? ' · ' + hint : ''}`);
            }
          }
        },
        {
          id: 'first_click_bag',
          done: Boolean(claimed.first_click_bag),
          icon: 'bag',
          label: en ? 'Open Bag' : '点开背包',
          rew: '+50✨',
          onClick: () => showTipCard({
            icon: 'bag',
            btnId: 'btn-backpack',
            bagTab: 'items',
            titleZh: '点右上角「🎒 背包」',
            titleEn: 'Click「🎒 Bag」Top-Right',
            subZh: '查看初始草药与冒险用品～',
            subEn: 'Check starter herbs & items!',
            rewardText: '+50✨ +50💰'
          })
        },
        {
          id: 'first_use_herb',
          done: Boolean(claimed.first_use_herb),
          icon: 'potion',
          label: en ? 'Use 1 Herb' : '使用草药',
          rew: '+100✨',
          onClick: () => showTipCard({
            icon: 'potion',
            btnId: 'btn-backpack',
            bagTab: 'herbs',
            titleZh: '点「🎒 背包」使用草药',
            titleEn: 'Open「🎒 Bag」& Use Herb',
            subZh: '点上方背包将自动打开草药栏，点击「使用」即可',
            subEn: 'Open Bag (opens Herbs tab) & tap "Use"!',
            rewardText: '+100✨ +50💰'
          })
        },
        {
          id: 'first_click_herb',
          done: Boolean(claimed.first_click_herb),
          icon: 'herb',
          label: en ? 'Pick 1 Herb' : '采1株草药',
          rew: '+50✨',
          onClick: () => {
            const spots = (RPG.DATA && RPG.DATA.HERB_SPOTS) || [];
            if (spots.length && typeof onFocusPos === 'function') {
              onFocusPos(spots[0].x, spots[0].z);
              onShowToast?.(en ? '🌿 Look ahead for glowing herbs (press F)' : '🌿 镜头已转向草药，靠近按 F 采摘！');
            }
          }
        },
        {
          id: 'first_click_market',
          done: Boolean(claimed.first_click_market),
          icon: 'market',
          label: en ? 'Visit Market' : '逛逛集市',
          rew: '+50✨',
          onClick: () => showTipCard({
            icon: 'market',
            btnId: 'btn-merchant',
            titleZh: '点右上角「🏮 集市贩子」',
            titleEn: 'Click「🏮 Market」Top-Right',
            subZh: '能买卖道具、补给冒险物品～',
            subEn: 'Buy & sell adventure supplies!',
            rewardText: '+50✨ +50💰'
          })
        },
        {
          id: 'first_click_equip',
          done: Boolean(claimed.first_click_equip),
          icon: 'equip',
          label: en ? 'Check Equip' : '查看装备',
          rew: '+50✨',
          onClick: () => showTipCard({
            icon: 'equip',
            btnId: 'btn-equip',
            titleZh: '点右上角「🛡️ 装备」',
            titleEn: 'Click「🛡️ Equip」Top-Right',
            subZh: '浏览武器、防具与滑翔翼！',
            subEn: 'Browse weapons, armor & gliders!',
            rewardText: '+50✨ +50💰'
          })
        },
        {
          id: 'first_equip_item',
          done: Boolean(claimed.first_equip_item),
          icon: 'equip',
          label: en ? 'Equip Gear' : '穿上装备',
          rew: '+100✨',
          onClick: () => showTipCard({
            icon: 'equip',
            btnId: 'btn-equip',
            titleZh: '在「🛡️ 装备」穿戴装备',
            titleEn: 'Put on Gear in「🛡️ Equip」',
            subZh: '试穿武器/防具/鞋饰变强～',
            subEn: 'Equip weapons, armor or accessories!',
            rewardText: '+100✨ +50💰'
          })
        },
        {
          id: 'first_click_map',
          done: Boolean(claimed.first_click_map),
          icon: 'map',
          label: en ? 'Check Map' : '点击地图',
          rew: '+50✨',
          onClick: () => showTipCard({
            icon: 'map',
            btnId: 'btn-map',
            titleZh: '点右上角「🌍 地图」',
            titleEn: 'Click「🌍 Map」Top-Right',
            subZh: '看看整片奇幻世界！',
            subEn: 'View the whole World Atlas!',
            rewardText: '+50✨ +50💰'
          })
        },
        {
          id: 'first_fly',
          done: Boolean(claimed.first_fly),
          icon: 'fly',
          label: isTouchControlDevice()
            ? (en ? (mobile ? 'Glider + ↑' : 'Glider + ↑ to Fly') : (mobile ? '飞翼按↑起飞' : '装飞翼按向上键起飞'))
            : (en ? 'Glider + Q to Fly' : '装飞翼按 Q 起飞'),
          rew: '+30✨',
          onClick: () => showTipCard(buildFlyTipSpec())
        }
      ];

      const doneCount = rows.filter((r) => r.done).length;
      checklistEl.classList.toggle('is-collapsed', isCollapsed);
      checklistEl.innerHTML = `
        <div class="vo-cl-head" title="${en ? 'Toggle starter card' : '展开/收起新手卡'}">
          <div class="vo-cl-title">
            <span>🌱 ${en ? 'Starter' : '新手引导'}</span>
            <span class="vo-cl-badge">${doneCount}/${rows.length}</span>
          </div>
          <span class="vo-cl-toggle">${isCollapsed ? '▸' : '▾'}</span>
        </div>
        <div class="vo-cl-body">
          ${rows.map((r) => `
            <button type="button" class="vo-cl-row ${r.done ? 'is-done' : ''}" data-vo-row="${r.id}">
              <span class="vo-cl-ico">${ICONS[r.icon]}</span>
              <span class="vo-cl-txt">${r.label}</span>
              <span class="vo-cl-rew">${r.done ? '✓' : r.rew}</span>
            </button>
          `).join('')}
        </div>
      `;

      checklistEl.querySelector('.vo-cl-head').onclick = () => {
        isCollapsed = !isCollapsed;
        userToggledInSession = true;
        writeSessionCollapsed(isCollapsed);
        store.setOnboardingChecklistCollapsed?.(isCollapsed);
        renderChecklist();
      };
      rows.forEach((r) => {
        const btn = checklistEl.querySelector(`[data-vo-row="${r.id}"]`);
        if (btn) btn.onclick = r.onClick;
      });
      alignChecklistTop();
    }

    function rewardMetaForKey(key) {
      const en = isEn();
      if (String(key).startsWith('npc_talk:')) {
        return { icon: 'npc', label: en ? 'Mentor Met!' : '结识导师！' };
      }
      const map = {
        first_click_bag: { icon: 'bag', label: en ? 'Opened Bag!' : '查看背包！' },
        first_click_equip: { icon: 'equip', label: en ? 'Checked Equip!' : '查看装备！' },
        first_click_market: { icon: 'market', label: en ? 'Visited Market!' : '初逛集市！' },
        first_click_map: { icon: 'map', label: en ? 'Checked Map!' : '查看地图！' },
        first_click_herb: { icon: 'herb', label: en ? 'First Herb!' : '首次采药！' },
        first_equip_item: { icon: 'equip', label: en ? 'Geared Up!' : '首次穿装！' },
        first_use_herb: { icon: 'potion', label: en ? 'Herb Used!' : '使用草药！' },
        first_fly: { icon: 'fly', label: en ? 'First Flight!' : '首次起飞！' }
      };
      return map[key] || { icon: 'levelup', label: en ? 'Bonus!' : '新手奖励！' };
    }

    const onRewardEvent = (ev) => {
      const d = ev && ev.detail;
      if (!d || !d.claimed) return;
      const meta = rewardMetaForKey(d.key);
      showRewardPop(meta.icon, meta.label, d.xp, d.gold);
      if (d.key === 'first_click_bag') clearPulseIfMatches('btn-backpack');
      if (d.key === 'first_click_equip') clearPulseIfMatches('btn-equip');
      if (d.key === 'first_click_market') clearPulseIfMatches('btn-merchant');
      if (d.key === 'first_click_map') clearPulseIfMatches('btn-map');
      renderChecklist();
    };
    function clearPulseIfMatches(btnId) {
      if (activePulseBtnId === btnId) clearButtonPulse();
      const el = doc.getElementById(btnId);
      if (el) el.classList.remove('vo-btn-pulse');
      if (activeTipSpec && activeTipSpec.btnId === btnId) {
        tipEl.classList.remove('is-open');
        activeTipSpec = null;
      }
    }
    global.addEventListener('emi:onboarding-reward', onRewardEvent);

    ['btn-backpack', 'btn-equip', 'btn-merchant', 'btn-map'].forEach((btnId) => {
      const el = doc.getElementById(btnId);
      if (el) {
        el.addEventListener('click', () => {
          el.classList.remove('vo-btn-pulse');
          if (activePulseBtnId === btnId) activePulseBtnId = null;
          setTimeout(() => clearPulseIfMatches(btnId), 0);
        });
      }
    });
    global.addEventListener('emi:bag-opened', () => clearPulseIfMatches('btn-backpack'));

    const onRetroEvent = (ev) => {
      const summary = ev && ev.detail;
      if (summary) openRetroModal(summary);
      renderChecklist();
    };
    global.addEventListener('emi:onboarding-retro', onRetroEvent);

    function scheduleWelcomePrompt() {
      clearTimeout(welcomeWaitTimer);
      const tryShow = (attempt = 0) => {
        if (!isEligibleValleyPlayer()) return;
        if (activeRetroSummary || retroEl.classList.contains('is-open')) return;
        const obNow = store.getOnboardingState ? store.getOnboardingState() : null;
        if (obNow && obNow.pendingRetroSummary) {
          openRetroModal(obNow.pendingRetroSummary);
          return;
        }
        if (isBlockingSceneOverlayOpen() && attempt < 40) {
          welcomeWaitTimer = setTimeout(() => tryShow(attempt + 1), 400);
          return;
        }
        const claimed = getClaimedMap();
        let spec = null;
        if (getVisitedNpcCount(claimed) === 0 && countRemainingMilestones(claimed) > 0) {
          const nxt = findNextUnvisitedNpc(claimed);
          const en = isEn();
          const name = nxt ? (en ? (nxt.nameEn || nxt.name) : nxt.name) : '';
          spec = {
            icon: 'npc',
            titleZh: `先找导师「${name || '阿夏'}」聊聊天！`,
            titleEn: `Say Hi to ${name || 'Asha'}!`,
            subZh: '首次对话 +100✨ +50💰，还能拿指引卡～',
            subEn: '+100✨ +50💰 on your first mentor chat!',
            goZh: '指路导师',
            goEn: 'Find Mentor',
            rewardText: '+100✨ +50💰',
            onGo: () => {
              if (nxt && typeof onFocusPos === 'function') {
                onFocusPos(nxt.x, nxt.z);
              }
            }
          };
        } else {
          spec = buildNextUnclaimedTipSpec();
        }
        if (spec) {
          showTipCard(spec);
          store.markOnboardingWelcomeShown?.();
        }
      };
      tryShow(0);
    }

    function checkRetroAndWelcomePrompt() {
      if (!isEligibleValleyPlayer()) {
        renderChecklist();
        return;
      }
      if (typeof store.getCloudStatus === 'function' && store.getCloudStatus() === 'syncing') {
        return;
      }
      store.reconcileValleyOnboardingRetroactive?.();
      const ob = store.getOnboardingState ? store.getOnboardingState() : null;
      if (ob && ob.pendingRetroSummary) {
        openRetroModal(ob.pendingRetroSummary);
        renderChecklist();
        return;
      }
      if (ob && !ob.welcomePromptShown && !welcomeCheckTriggered) {
        welcomeCheckTriggered = true;
        scheduleWelcomePrompt();
      }
    }

    store.subscribe((nextSt) => {
      const curLv = (nextSt && nextSt.level) || 1;
      if (curLv > prevTrackedLevel) {
        prevTrackedLevel = curLv;
        showLevelUp(curLv);
      } else {
        prevTrackedLevel = curLv;
      }
      if (!userToggledInSession) {
        isCollapsed = (countRemainingMilestones(getClaimedMap()) === 0);
      }
      renderChecklist();
      checkRetroAndWelcomePrompt();
    });

    function onNpcTalkOpen(npcId) {
      if (!npcId || !VALLEY_NPC_IDS.includes(npcId)) return null;
      return store.claimOnboarding?.('npc_talk:' + npcId, { xp: 100, gold: 50, meta: { npcId } }) || null;
    }

    function onNpcTalkClose(npcId) {
      if (!npcId) return;
      const spec = buildNpcTipSpec(npcId);
      if (spec) showTipCard(spec);
    }

    function onAction(actionKey) {
      const rewards = {
        first_click_bag: { xp: 50, gold: 50 },
        first_click_equip: { xp: 50, gold: 50 },
        first_click_market: { xp: 50, gold: 50 },
        first_click_map: { xp: 50, gold: 50 },
        first_click_herb: { xp: 50, gold: 50 },
        first_fly: { xp: 30, gold: 20 }
      };
      const r = rewards[actionKey];
      if (!r || typeof store.claimOnboarding !== 'function') return null;
      return store.claimOnboarding(actionKey, r);
    }

    function checkBeastWarning(playerPos, beasts) {
      if (!playerPos || !Array.isArray(beasts) || beasts.length === 0) return;
      const st = store.getState();
      if ((st.level || 1) >= 4) return;
      const now = Date.now();
      if (now - lastBeastWarnAt < 18000) return;

      for (let i = 0; i < beasts.length; i++) {
        const b = beasts[i];
        if (!b || !b.mesh || !b.mesh.visible || b.isMidBoss) continue;
        const d = Math.hypot(playerPos.x - b.mesh.position.x, playerPos.z - b.mesh.position.z);
        const aggroR = (b.spawn && b.spawn.aggroRadius) || 7.2;
        if (d > aggroR + 2.0 && d <= aggroR + 13.5) {
          lastBeastWarnAt = now;
          const en = isEn();
          warnEl.innerHTML = `<span class="vo-pop-ico">${ICONS.beast}</span><span>⚠️ ${en ? 'Wild beast ahead! Reach Lv.4 & gear up first' : '前方有野兽！先找导师升到 Lv.4 买装备更安全'}</span>`;
          warnEl.classList.add('is-show');
          clearTimeout(warnTimer);
          warnTimer = setTimeout(() => warnEl.classList.remove('is-show'), 3800);
          return;
        }
      }
    }

    renderChecklist();
    checkRetroAndWelcomePrompt();

    return {
      onNpcTalkOpen,
      onNpcTalkClose,
      onAction,
      checkBeastWarning,
      setLang: () => {
        renderChecklist();
        if (activeTipSpec) showTipCard(activeTipSpec);
        if (activeRetroSummary && retroEl.classList.contains('is-open')) {
          renderRetroModalContent(activeRetroSummary);
        }
      },
      refresh: renderChecklist
    };
  }

  RPG.ValleyOnboarding = { mount, ICONS };
})(window);
