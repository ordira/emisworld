(function (global) {
  'use strict';

  const CHAKRAS = [
    {
      idx: 0,
      day: 1,
      key: 'root',
      color: '#ff4757',
      glow: '#ff8fa3',
      core: '#ffd6de',
      bodyY: 132,
      nameZh: '第一轮 · 海底轮（赤红晶光）',
      nameEn: 'Day 1 · Root Chakra (Ruby Glow)',
      shortZh: '海底轮',
      shortEn: 'Root',
      pillarNameZh: '赤曜海底之晶',
      pillarNameEn: 'Crimson Root Prism',
      bodyFocusZh: '尾椎与双脚脚底（像大树深深扎根大地）',
      bodyFocusEn: 'Base of the spine & soles of your feet (rooted deep like a strong oak)',
      lessonZh: '海底轮掌管安全感与“迈出第一步”的行动力。遇到难题别急着逃进屏幕，先专心做 10 分钟，大地会稳稳托住你！',
      lessonEn: 'The Root Chakra governs grounding, safety, and starting action. Take one steady 10-minute step instead of hiding behind screens!',
      breathCueZh: '吸气时想象一股暖暖的红宝石光芒顺着脊柱沉到脚底；呼气时把懒散和害怕吐出，感受自己像大山一样稳！',
      breathCueEn: 'Breathe in warm ruby light down to your soles; breathe out hesitation and feel steady as bedrock!'
    },
    {
      idx: 1,
      day: 2,
      key: 'sacral',
      color: '#ff8c38',
      glow: '#ffc078',
      core: '#ffebd1',
      bodyY: 114,
      nameZh: '第二轮 · 生殖轮 / 橙轮（琥珀橙光）',
      nameEn: 'Day 2 · Sacral Chakra (Amber Glow)',
      shortZh: '橙光轮',
      shortEn: 'Sacral',
      pillarNameZh: '蜜珀创想之晶',
      pillarNameEn: 'Amber Sacral Prism',
      bodyFocusZh: '肚脐下方三指处小腹（像温暖跳动的橙色小水滴）',
      bodyFocusEn: 'Lower belly just below your navel (like a warm amber ripple)',
      lessonZh: '橙光轮唤醒健康的好奇心、动手创造力与情绪流动。画画、搭积木、写故事或观察小动物，都能让快乐从心里涌出来！',
      lessonEn: 'The Sacral Chakra sparks healthy curiosity, hands-on creativity, and joyful feelings through art, making, and real-world play!',
      breathCueZh: '吸气时把注意力轻轻放在肚脐下方，感受柔和的橙色暖流荡开；呼气时放松肩颈，允许自己好奇去探索！',
      breathCueEn: 'Rest gentle attention below your navel as warm amber light ripples outward; exhale tension and welcome curiosity!'
    },
    {
      idx: 2,
      day: 3,
      key: 'solar',
      color: '#ffd43b',
      glow: '#ffec99',
      core: '#fff9db',
      bodyY: 96,
      nameZh: '第三轮 · 太阳神经丛 / 脐轮（晨曦金光）',
      nameEn: 'Day 3 · Solar Plexus (Golden Glow)',
      shortZh: '脐轮',
      shortEn: 'Solar',
      pillarNameZh: '晨曦耀日之晶',
      pillarNameEn: 'Golden Solar Prism',
      bodyFocusZh: '肚脐上方胃部正中（像一颗发光的小太阳）',
      bodyFocusEn: 'Upper tummy above your navel (like a bright little inner sun)',
      lessonZh: '太阳神经丛赐予自信、原则感与“不随波逐流”的勇气。哪怕跌倒或答错题，也能拍拍灰重新再来！',
      lessonEn: 'The Solar Plexus kindles self-trust, willpower, and resilience—helping you bounce back calmly from mistakes!',
      breathCueZh: '吸气时感觉肚脐上方亮起一颗温暖的金黄色小太阳；呼气时向全身散发出“我能做到、我不放弃”的勇敢之光！',
      breathCueEn: 'Inhale and feel a bright golden sun glow above your navel; exhale calm confidence through every breath!'
    },
    {
      idx: 3,
      day: 4,
      key: 'heart',
      color: '#2ecc71',
      glow: '#8ce99a',
      core: '#d3f9d8',
      bodyY: 76,
      nameZh: '第四轮 · 心轮（翡翠绿光）',
      nameEn: 'Day 4 · Heart Chakra (Emerald Glow)',
      shortZh: '心轮',
      shortEn: 'Heart',
      pillarNameZh: '翠心共鸣之晶',
      pillarNameEn: 'Emerald Heart Prism',
      bodyFocusZh: '胸口正中央心跳处（像春天温柔舒展的绿叶）',
      bodyFocusEn: 'Center of your chest around your heartbeat (soft like spring leaves)',
      lessonZh: '心轮教会我们两件珍贵的事：温柔接纳自己的不完美，并用同理心善待同伴、动物与自然万物。',
      lessonEn: 'The Heart Chakra teaches self-kindness for our imperfections and gentle empathy toward friends and living creatures.',
      breathCueZh: '吸气时把注意力安放在胸口心跳处，让清凉柔润的翡翠绿光包围心脏；呼气时原谅自己今天的小失误！',
      breathCueEn: 'Focus softly on your chest as cool emerald light wraps your heart; exhale self-criticism with kindness!'
    },
    {
      idx: 4,
      day: 5,
      key: 'throat',
      color: '#38bdf8',
      glow: '#99e9f2',
      core: '#e3fafc',
      bodyY: 57,
      nameZh: '第五轮 · 喉轮（天蓝晴光）',
      nameEn: 'Day 5 · Throat Chakra (Sky-Blue Glow)',
      shortZh: '喉轮',
      shortEn: 'Throat',
      pillarNameZh: '晴空真言之晶',
      pillarNameEn: 'Sky Throat Prism',
      bodyFocusZh: '咽喉与锁骨之间呼吸通道（清澈如山间晴空）',
      bodyFocusEn: 'Gentle hollow at your throat & collarbone (clear as mountain sky)',
      lessonZh: '喉轮代表清晰、真诚且不抄袭的表达。先认真听懂别人，再用自己的话勇敢说出真实想法！',
      lessonEn: 'The Throat Chakra empowers honest, thoughtful communication—listening deeply and speaking in your own real voice!',
      breathCueZh: '吸气时感觉清新的天蓝色微风顺着喉咙滑入胸膛；呼气时放松下巴与声带，让真实温暖的声音准备好开口！',
      breathCueEn: 'Inhale cool sky-blue air smoothly through your throat; relax your jaw on each exhale to honor your true voice!'
    },
    {
      idx: 5,
      day: 6,
      key: 'thirdEye',
      color: '#6366f1',
      glow: '#a5b4fc',
      core: '#e0e7ff',
      bodyY: 36,
      nameZh: '第六轮 · 眉心轮（靛蓝星光）',
      nameEn: 'Day 6 · Third-Eye Chakra (Indigo Glow)',
      shortZh: '眉心轮',
      shortEn: 'Third-Eye',
      pillarNameZh: '澄眸洞见之晶',
      pillarNameEn: 'Indigo Insight Prism',
      bodyFocusZh: '两眉正中央的“专注心眼”（澄澈如夜空静湖）',
      bodyFocusEn: 'The quiet spot right between your eyebrows (calm as a starlit lake)',
      lessonZh: '眉心轮是洞察真相的“专注心眼”——它能帮你一眼看破弹窗红点与无限连播，把注意力夺回自己手中！',
      lessonEn: 'The Third-Eye Chakra awakens calm observation—spotting algorithmic hooks and protecting deep focus!',
      breathCueZh: '吸气时合上或放松双眸，把注意力轻轻聚在两眉正中；呼气时让所有电子杂音散去，眉心留下一粒靛蓝星光！',
      breathCueEn: 'Gather gentle focus between your eyebrows as you inhale; exhale digital clutter until indigo clarity shines!'
    },
    {
      idx: 6,
      day: 7,
      key: 'crown',
      color: '#c084fc',
      glow: '#f0d9ff',
      core: '#ffffff',
      bodyY: 16,
      nameZh: '第七轮 · 顶轮（紫白圣光）',
      nameEn: 'Day 7 · Crown Chakra (Violet-White Glow)',
      shortZh: '顶轮',
      shortEn: 'Crown',
      pillarNameZh: '七华圣冠之晶',
      pillarNameEn: 'Violet Crown Prism',
      bodyFocusZh: '头顶正上方一寸处（赤橙黄绿青蓝紫七光合流为圣洁紫白光）',
      bodyFocusEn: 'Just above the crown of your head (where all seven hues merge into radiant violet-white)',
      lessonZh: '当海底轮到眉心轮一一稳固，第七日的顶轮将七色虹光融为一体——行动力、好奇心、自信、爱心、真诚、定力与智慧全部贯通！',
      lessonEn: 'With Root through Third-Eye balanced, the Crown merges all seven hues into luminous wisdom, balance, and clarity!',
      breathCueZh: '吸气时感觉七彩光柱从脚底一路贯通到头顶；呼气时头顶绽开一朵紫白柔光莲晶，与整座水晶世界轻轻共鸣！',
      breathCueEn: 'Inhale all seven rainbow rays up through your crown; exhale a soft violet-white halo in harmony with the realm!'
    }
  ];

  const BREATH_CYCLES = 3;
  const PHASE_DEFS = [
    { key: 'inhale', dur: 4, scale: 1.24, zh: '缓缓吸气 · 聚光于脉轮', en: 'Inhale Slowly · Focus on Chakra' },
    { key: 'hold',   dur: 2, scale: 1.28, zh: '轻轻屏息 · 感受温暖微光', en: 'Gentle Hold · Feel the Soft Glow' },
    { key: 'exhale', dur: 4, scale: 0.90, zh: '柔和呼气 · 让晶光照遍全身', en: 'Exhale Softly · Radiate Calm Light' }
  ];
  const TOTAL_SECONDS = BREATH_CYCLES * PHASE_DEFS.reduce((s, p) => s + p.dur, 0); // 30s

  let overlayEl = null;
  let breathTimer = null;
  let currentOpts = null;
  let cameraDetachedByPillar = false;
  let activeActions = null;

  function stopBreathTimer() {
    if (breathTimer) {
      clearInterval(breathTimer);
      breathTimer = null;
    }
  }

  function injectStyles() {
    if (document.getElementById('crystal-chakra-styles')) return;
    const style = document.createElement('style');
    style.id = 'crystal-chakra-styles';
    style.textContent = `
      .cc-overlay {
        position: fixed;
        inset: 0;
        z-index: 265;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at 50% 42%, rgba(28, 22, 68, 0.72), rgba(7, 10, 28, 0.88));
        backdrop-filter: blur(7px);
        -webkit-backdrop-filter: blur(7px);
      }
      .cc-overlay.active { display: flex; }
      .cc-card {
        width: min(760px, 95vw);
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 22px;
        padding: 20px 24px;
        background: linear-gradient(155deg, rgba(16, 22, 60, 0.96), rgba(11, 14, 36, 0.97));
        color: #f4f7ff;
        border: 1.5px solid var(--cc-accent, rgba(160, 232, 255, 0.65));
        box-shadow: 0 24px 72px rgba(4, 6, 22, 0.78), 0 0 42px var(--cc-glow, rgba(118, 228, 255, 0.28)), inset 0 0 28px rgba(176, 234, 255, 0.08);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      }
      .cc-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .cc-title-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .cc-gem-badge {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        background: linear-gradient(135deg, rgba(255,255,255,0.16), rgba(120,232,255,0.22));
        border: 1px solid rgba(255,255,255,0.45);
        box-shadow: 0 0 18px var(--cc-glow, rgba(140,235,255,0.38));
        flex-shrink: 0;
      }
      .cc-title {
        font-size: 16.5px;
        font-weight: 800;
        color: #ffffff;
        letter-spacing: 0.4px;
      }
      .cc-sub {
        font-size: 12px;
        color: rgba(218, 236, 255, 0.82);
        margin-top: 2px;
      }
      .cc-close {
        appearance: none;
        border: 1px solid rgba(210, 236, 255, 0.36);
        background: rgba(255, 255, 255, 0.08);
        color: #ffffff;
        width: 32px;
        height: 32px;
        border-radius: 9px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 700;
        position: relative;
        z-index: 2;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .cc-close:hover { background: rgba(255, 118, 168, 0.38); }
      .cc-strip {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 6px;
        margin-bottom: 14px;
      }
      @media (max-width: 640px) {
        .cc-strip { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      .cc-node {
        appearance: none;
        border-radius: 11px;
        padding: 7px 5px;
        border: 1px solid rgba(206, 234, 255, 0.22);
        background: rgba(255, 255, 255, 0.04);
        color: rgba(226, 236, 255, 0.72);
        font-size: 11px;
        font-weight: 700;
        cursor: default;
        text-align: center;
        transition: transform 0.16s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        font-family: inherit;
      }
      .cc-node.lit {
        cursor: pointer;
        color: #ffffff;
        border-color: var(--node-col);
        background: linear-gradient(155deg, color-mix(in srgb, var(--node-col) 28%, rgba(20, 26, 68, 0.92)), rgba(12, 16, 44, 0.95));
        box-shadow: 0 0 14px color-mix(in srgb, var(--node-col) 40%, transparent);
      }
      .cc-node.lit:hover { transform: translateY(-2px); }
      .cc-node.next {
        cursor: pointer;
        color: #ffffff;
        border-color: var(--node-col);
        background: rgba(255, 255, 255, 0.10);
        box-shadow: 0 0 16px color-mix(in srgb, var(--node-col) 36%, transparent);
      }
      .cc-node.selected {
        outline: 2px solid #ffffff;
        outline-offset: 1px;
      }
      .cc-dot {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        margin-bottom: 3px;
        background: var(--node-col);
        box-shadow: 0 0 8px var(--node-col);
      }
      .cc-node.locked .cc-dot {
        opacity: 0.34;
        box-shadow: none;
      }
      .cc-status-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        justify-content: space-between;
        padding: 10px 13px;
        border-radius: 13px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(196, 232, 255, 0.24);
        font-size: 12.5px;
        margin-bottom: 14px;
      }
      .cc-panel {
        border-radius: 15px;
        padding: 14px 16px;
        background: rgba(255, 255, 255, 0.055);
        border: 1px solid rgba(208, 236, 255, 0.22);
        margin-bottom: 12px;
      }
      .cc-breath-grid {
        display: flex;
        gap: 18px;
        align-items: center;
        flex-wrap: wrap;
      }
      .cc-body-svg {
        flex: 0 0 104px;
        width: 104px;
        height: 156px;
        border-radius: 14px;
        background: rgba(8, 12, 34, 0.72);
        border: 1px solid rgba(196, 234, 255, 0.26);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .cc-orb-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-width: 130px;
      }
      .cc-orb {
        width: 96px;
        height: 96px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        font-weight: 800;
        color: #0b1128;
        transition: transform 0.9s ease, box-shadow 0.6s ease, background 0.6s ease;
      }
      .cc-progress-track {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
        margin-top: 8px;
      }
      .cc-progress-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        transition: width 0.35s ease;
      }
      .cc-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: flex-end;
        margin-top: 12px;
      }
      .cc-btn {
        appearance: none;
        border-radius: 11px;
        padding: 9px 16px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid rgba(206, 236, 255, 0.34);
        background: rgba(255, 255, 255, 0.10);
        color: #ffffff;
        font-family: inherit;
        transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease;
      }
      .cc-btn:hover:not(:disabled) {
        transform: translateY(-1px);
        background: rgba(132, 224, 255, 0.22);
      }
      .cc-btn.primary {
        border-color: rgba(255, 255, 255, 0.55);
        background: linear-gradient(135deg, var(--cc-accent, #5cd8ff), #7c5cff);
        box-shadow: 0 6px 22px var(--cc-glow, rgba(108, 220, 255, 0.42));
      }
      .cc-btn:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .cc-banner {
        padding: 12px 14px;
        border-radius: 13px;
        font-size: 13px;
        line-height: 1.6;
        margin-bottom: 12px;
      }
      .cc-banner.boss {
        background: linear-gradient(135deg, rgba(168, 85, 247, 0.26), rgba(56, 189, 248, 0.20));
        border: 1.5px solid rgba(226, 178, 255, 0.72);
        color: #fdf4ff;
      }
      .cc-banner.wait {
        background: rgba(250, 204, 21, 0.14);
        border: 1px solid rgba(253, 224, 71, 0.48);
        color: #fef3c7;
      }
      .cc-banner.done {
        background: rgba(34, 197, 94, 0.16);
        border: 1px solid rgba(134, 239, 172, 0.55);
        color: #dcfce7;
      }
    `;
    document.head.appendChild(style);
  }

  function formatHero(txt, lang) {
    const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (Store && typeof Store.formatHeroText === 'function') {
      return Store.formatHeroText(txt, lang);
    }
    return String(txt || '').replace(/\{hero\}/gi, lang === 'en' ? 'Traveler' : '小旅人');
  }

  function ensureOverlay() {
    injectStyles();
    if (!overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.id = 'crystal-chakra-overlay';
      overlayEl.className = 'cc-overlay';
      overlayEl.addEventListener('click', (e) => {
        if (e.target === overlayEl) {
          close();
          return;
        }
        const btn = e.target && typeof e.target.closest === 'function' ? e.target.closest('button') : null;
        if (!btn || btn.disabled) return;
        e.stopPropagation();
        if (btn.id === 'cc-x-btn' || btn.id === 'cc-close-btn') {
          close();
        } else if (btn.id === 'cc-focus-portal') {
          activeActions?.focusPortal?.();
        } else if (btn.dataset && btn.dataset.ccNode !== undefined) {
          activeActions?.selectNode?.(Number(btn.dataset.ccNode));
        } else if (btn.id === 'cc-start-light') {
          activeActions?.startLight?.();
        } else if (btn.id === 'cc-start-review') {
          activeActions?.startReview?.();
        } else if (btn.id === 'cc-breath-back') {
          activeActions?.breathBack?.();
        } else if (btn.id === 'cc-breath-toggle') {
          activeActions?.breathToggle?.();
        }
      });
      document.body.appendChild(overlayEl);
    }
    return overlayEl;
  }

  function close(opts = {}) {
    stopBreathTimer();
    activeActions = null;
    if (overlayEl) {
      if (document.activeElement && overlayEl.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      overlayEl.classList.remove('active', 'amys-story-backdrop');
    }
    global.CrystalWorldApp?.cameraCtrl?.keys?.clear?.();
    if (cameraDetachedByPillar && !(opts && opts.keepCamera)) {
      cameraDetachedByPillar = false;
      if (global.CrystalWorldApp?.cameraCtrl) {
        global.CrystalWorldApp.cameraCtrl.fly = null;
      }
      global.GHIBLI_RPG?.WorldAvatar?.controller?.syncCameraBehind?.(true);
    } else if (opts && opts.keepCamera) {
      cameraDetachedByPillar = false;
    }
  }

  function isOpen() {
    return Boolean(overlayEl && overlayEl.classList.contains('active'));
  }

  function getPillarStatus(lang = 'zh') {
    const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    const cs = (Store && Store.getCrystalStory) ? Store.getCrystalStory() : {
      litChakras: 0, activeChakraIdx: -1, litToday: false, canLightToday: true, allChakrasLit: false
    };
    const isEn = lang === 'en';
    const curChakra = cs.activeChakraIdx >= 0 ? CHAKRAS[cs.activeChakraIdx] : null;
    return {
      story: cs,
      chakra: curChakra,
      shortText: cs.allChakrasLit
        ? (isEn ? '7/7 Chakras Lit ✨' : '7/7 脉轮已点亮 ✨')
        : (isEn
          ? `Chakras ${cs.litChakras}/7 · ${cs.canLightToday ? 'Today Ready' : 'Lit Today'}`
          : `七脉轮 ${cs.litChakras}/7 · ${cs.canLightToday ? '今日可点亮' : '今日已完成'}`)
    };
  }

  function renderBodySvg(activeIdx) {
    const dotsHtml = CHAKRAS.slice().reverse().map((ch) => {
      const active = ch.idx === activeIdx;
      return `
        <circle cx="52" cy="${ch.bodyY}" r="${active ? 7.5 : 4.2}"
          fill="${ch.color}"
          fill-opacity="${active ? 1 : 0.35}"
          stroke="${active ? '#ffffff' : ch.glow}"
          stroke-width="${active ? 2.2 : 0.8}">
          ${active ? '<animate attributeName="r" values="6.2;9.2;6.2" dur="2.2s" repeatCount="indefinite" />' : ''}
        </circle>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 104 156" width="104" height="156" aria-hidden="true">
        <defs>
          <linearGradient id="ccBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c4f1ff" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.22" />
          </linearGradient>
        </defs>
        <!-- Meditating silhouette -->
        <circle cx="52" cy="28" r="14" fill="url(#ccBodyGrad)" stroke="rgba(210,242,255,0.55)" stroke-width="1.3" />
        <path d="M34 52 C34 45 70 45 70 52 L75 102 C75 112 68 122 52 122 C36 122 29 112 29 102 Z"
          fill="url(#ccBodyGrad)" stroke="rgba(210,242,255,0.55)" stroke-width="1.3" />
        <path d="M22 134 C28 118 76 118 82 134 C84 140 72 142 52 142 C32 142 20 140 22 134 Z"
          fill="url(#ccBodyGrad)" stroke="rgba(210,242,255,0.55)" stroke-width="1.3" />
        <line x1="52" y1="16" x2="52" y2="132" stroke="rgba(255,255,255,0.22)" stroke-dasharray="2 3" />
        ${dotsHtml}
      </svg>
    `;
  }

  function open(opts = {}) {
    currentOpts = opts || {};
    const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (!Store) return;
    const getLang = typeof currentOpts.getLang === 'function' ? currentOpts.getLang : () => 'zh';
    const lang = getLang() === 'en' ? 'en' : 'zh';
    const isEn = lang === 'en';
    const overlay = ensureOverlay();

    let cs = Store.getCrystalStory();
    if (!cs.pillarMet) {
      cs = Store.updateCrystalStory({ pillarMet: true });
    }

    let prereq = Store.getWorldPrereqStatus ? Store.getWorldPrereqStatus('rainbow-crystal-world') : {
      doneNpcsCount: 0, totalNpcsCount: 4, npcsReady: false, cluesReady: false
    };

    const defaultIdx = cs.allChakrasLit ? 6 : (cs.canLightToday ? cs.litChakras : Math.max(0, cs.litChakras - 1));
    let selectedIdx = Number.isInteger(currentOpts.focusIdx) ? currentOpts.focusIdx : defaultIdx;
    let mode = 'overview'; // 'overview' | 'breathing' | 'celebrate'
    let reviewMode = false;
    let justLitResult = null;
    let remainingSec = TOTAL_SECONDS;
    let isRunning = false;

    const getPhaseState = (elapsedSec) => {
      const cycleDur = PHASE_DEFS.reduce((s, p) => s + p.dur, 0);
      const inCycle = elapsedSec % cycleDur;
      let acc = 0;
      for (let i = 0; i < PHASE_DEFS.length; i++) {
        const p = PHASE_DEFS[i];
        if (inCycle < acc + p.dur) {
          return { phase: p, phaseRem: Math.max(1, p.dur - (inCycle - acc)), cycleNum: Math.floor(elapsedSec / cycleDur) + 1 };
        }
        acc += p.dur;
      }
      return { phase: PHASE_DEFS[2], phaseRem: 1, cycleNum: BREATH_CYCLES };
    };

    const finishBreathing = () => {
      stopBreathTimer();
      isRunning = false;
      let triggerBossUnlockModal = false;
      if (!reviewMode && Store.getCrystalStory().canLightToday) {
        const prevStatus = Store.getWorldPrereqStatus ? Store.getWorldPrereqStatus('rainbow-crystal-world') : null;
        const wasBossReady = Boolean(prevStatus && prevStatus.prereqsReady);
        const res = Store.lightNextCrystalChakra();
        cs = Store.getCrystalStory();
        prereq = Store.getWorldPrereqStatus ? Store.getWorldPrereqStatus('rainbow-crystal-world') : prereq;
        justLitResult = res;
        selectedIdx = res.chakraIndex;
        mode = 'celebrate';
        if (cs.allChakrasLit && prereq.npcsReady && prereq.cluesReady) {
          Store.updateCrystalStory({ bossGuided: true });
          cs = Store.getCrystalStory();
        }
        const nowBossReady = Boolean(prereq && prereq.prereqsReady && !prereq.bossCleared);
        if (!wasBossReady && nowBossReady) {
          triggerBossUnlockModal = true;
        }
        try {
          cameraDetachedByPillar = true;
          global.CrystalWorldApp?.applyChakraPillarState?.(true);
        } catch (_) {}
        currentOpts.refreshHud?.();
      } else {
        mode = 'celebrate';
        justLitResult = { ok: true, review: true, chakraIndex: selectedIdx, litChakras: cs.litChakras };
      }
      render();
      if (triggerBossUnlockModal) {
        global.GHIBLI_RPG?.NpcManager?.showBossUnlockModal?.('rainbow-crystal-world', {
          lang,
          launchBattle: global.GHIBLI_RPG?.WorldRpgActive?.launchBattle
        });
      }
    };

    const render = () => {
      cs = Store.getCrystalStory();
      const ch = CHAKRAS[Math.max(0, Math.min(6, selectedIdx))];
      const mentorsDone = prereq.doneNpcsCount || 0;
      const mentorsTotal = prereq.totalNpcsCount || 4;
      const bossReady = Boolean(cs.allChakrasLit && prereq.npcsReady && prereq.cluesReady);

      const stripHtml = CHAKRAS.map((item) => {
        const isLit = item.idx < cs.litChakras;
        const isNext = !cs.allChakrasLit && cs.canLightToday && item.idx === cs.litChakras;
        const cls = isLit ? 'lit' : (isNext ? 'next' : 'locked');
        const sel = item.idx === selectedIdx ? ' selected' : '';
        const clickable = isLit || isNext;
        return `
          <button type="button"
            class="cc-node ${cls}${sel}"
            data-cc-node="${item.idx}"
            style="--node-col:${item.color};"
            ${clickable ? '' : 'disabled'}>
            <div class="cc-dot"></div>
            <div>${isEn ? `D${item.day}` : `第${item.day}天`}</div>
            <div>${isEn ? item.shortEn : item.shortZh}</div>
            <div style="font-size:10px;opacity:0.86;">${isLit ? '✨' : (isNext ? '🌟' : '🔒')}</div>
          </button>
        `;
      }).join('');

      let topBannerHtml = '';
      if (mode === 'celebrate' && justLitResult) {
        const litCh = CHAKRAS[justLitResult.chakraIndex] || ch;
        if (justLitResult.review) {
          topBannerHtml = `
            <div class="cc-banner done">
              ✨ ${isEn
                ? `Mindful breathing complete! You harmonized with <strong>${litCh.nameEn}</strong>.`
                : `呼吸静观完成！你再次感受了 <strong>${litCh.nameZh}</strong> 的柔和晶光。`}
            </div>
          `;
        } else {
          topBannerHtml = `
            <div class="cc-banner done">
              🌈 <strong>${isEn ? `${litCh.nameEn} LIT!` : `${litCh.nameZh} 点亮成功！`}</strong>
              ${isEn
                ? `The Central Crystal Pillar now radiates ${litCh.pillarNameEn} (+${justLitResult.reward.gold} Gold, +${justLitResult.reward.xp} XP)!`
                : `广场中央水晶柱已转化为「${litCh.pillarNameZh}」，散发柔和治愈辉光！（+${justLitResult.reward.gold} 金币 · +${justLitResult.reward.xp} XP）`}
            </div>
          `;
        }
      }

      if (bossReady) {
        topBannerHtml += `
          <div class="cc-banner boss">
            <div style="font-weight:800;font-size:14px;margin-bottom:4px;">
              👑 ${isEn ? 'All 7 Chakras & 4 Mentors Harmonized · Boss Awakened!' : '✨ 七脉轮圆满点亮 · 四位导师试炼全通 · 守关大Boss已现身！'}
            </div>
            <div>
              ${formatHero(isEn
                ? '{hero}, all 7 rainbow chakras shine through the Crystal Pillar and the 4 Crystal Mentors have acknowledged you! Head to the <strong>Time Portal beside the Cathedral (x: 22, z: -14)</strong> to confront the <strong>Prism Illusion Weaver</strong> and open the path to Celestial Palace!'
                : '{hero}，七色脉轮已与天地晶柱共鸣归一，四位导师的试炼也已圆满完成！现在请前往<strong>水晶圣殿右侧的时空隧道前（坐标 22, -14）</strong>，迎战现身的守关大Boss「<strong>千面棱镜幻魔</strong>」，打败它即可开启通往九霄天庭的虹光之门！', lang)}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <button type="button" class="cc-btn primary" id="cc-focus-portal">🔭 ${isEn ? 'Look Toward Time Portal & Boss' : '望向时光隧道与大Boss'}</button>
            </div>
          </div>
        `;
      } else if (cs.allChakrasLit) {
        topBannerHtml += `
          <div class="cc-banner wait">
            🌟 ${isEn
              ? `All 7 Chakras are lit (7/7)! Complete the remaining Crystal World Mentor trials (${mentorsDone}/${mentorsTotal}) so the Prism Illusion Weaver appears at the Time Portal.`
              : `七大脉轮已全部点亮（7/7）！还需完成本图全部 4 位水晶导师试炼（当前 ${mentorsDone}/${mentorsTotal} 位），大Boss「千面棱镜幻魔」才会现身于时空隧道前。`}
          </div>
        `;
      } else if (cs.litToday && mode !== 'celebrate') {
        const nextDayNum = cs.litChakras + 1;
        topBannerHtml += `
          <div class="cc-banner wait">
            🌙 ${formatHero(isEn
              ? `Today's chakra is already lit (${cs.litChakras}/7)! {hero}, true focus grows step by step—return tomorrow to awaken Day ${nextDayNum}. Meanwhile you can talk to the 4 Crystal Mentors (${mentorsDone}/${mentorsTotal}) or re-practice breathing below.`
              : `今日脉轮已点亮完毕（${cs.litChakras}/7）！{hero}，心流修习讲究“一日一轮、稳步沉淀”，请明天再来点亮第 ${nextDayNum} 轮吧！今天可以先去完成 4 位水晶导师试炼（当前 ${mentorsDone}/${mentorsTotal}），或点击下方重温呼吸静观。`, lang)}
          </div>
        `;
      }

      const canLightThisChakra = !cs.allChakrasLit && cs.canLightToday && selectedIdx === cs.litChakras;
      const isLitSelected = selectedIdx < cs.litChakras;

      let mainBodyHtml = '';
      if (mode === 'breathing') {
        const elapsed = TOTAL_SECONDS - remainingSec;
        const ps = getPhaseState(elapsed);
        const pct = Math.min(100, Math.round((elapsed / TOTAL_SECONDS) * 100));
        const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
        const ss = String(remainingSec % 60).padStart(2, '0');
        mainBodyHtml = `
          <div class="cc-panel" style="border-color:${ch.color}88;background:linear-gradient(155deg,${ch.color}18,rgba(12,18,50,0.92));">
            <div style="font-size:14px;font-weight:800;color:${ch.glow};margin-bottom:8px;">
              🧘 ${isEn ? `Breathing & Attention Practice · ${ch.nameEn}` : `脉轮呼吸静观法 · ${ch.nameZh}`}
            </div>
            <div class="cc-breath-grid">
              <div class="cc-body-svg">${renderBodySvg(ch.idx)}</div>
              <div class="cc-orb-col">
                <div class="cc-orb" id="cc-orb"
                  style="background:radial-gradient(circle,#ffffff 12%,${ch.color} 82%);box-shadow:0 0 28px ${ch.glow};transform:scale(${isRunning ? ps.phase.scale : 1});">
                  ${isRunning ? `${ps.phaseRem}s` : `${mm}:${ss}`}
                </div>
                <div id="cc-breath-cycle" style="font-size:11.5px;color:rgba(226,240,255,0.85);margin-top:10px;font-weight:700;">
                  ${isEn ? `Cycle ${Math.min(BREATH_CYCLES, ps.cycleNum)} / ${BREATH_CYCLES}` : `第 ${Math.min(BREATH_CYCLES, ps.cycleNum)} / ${BREATH_CYCLES} 轮呼吸`} · ${mm}:${ss}
                </div>
              </div>
              <div style="flex:1;min-width:210px;">
                <div id="cc-breath-phase" style="font-size:13.5px;font-weight:800;color:#ffffff;margin-bottom:4px;">
                  ${isRunning ? (isEn ? ps.phase.en : ps.phase.zh) : (isEn ? 'Follow the glowing dot on your body & press Start' : '请将注意力轻轻放在身体发光位置，点击下方开始呼吸')}
                </div>
                <div style="font-size:12px;color:${ch.core};font-weight:700;margin-bottom:6px;">
                  📍 ${isEn ? 'Attention Spot:' : '注意力聚焦处：'} ${isEn ? ch.bodyFocusEn : ch.bodyFocusZh}
                </div>
                <div style="font-size:12px;color:rgba(232,244,255,0.88);line-height:1.58;">
                  ${isEn ? ch.breathCueEn : ch.breathCueZh}
                </div>
                <div class="cc-progress-track">
                  <div class="cc-progress-fill" id="cc-progress-fill" style="width:${pct}%;background:linear-gradient(90deg,${ch.color},${ch.glow});"></div>
                </div>
              </div>
            </div>
            <div class="cc-actions">
              <button type="button" class="cc-btn" id="cc-breath-back">← ${isEn ? 'Back' : '返回讲解'}</button>
              <button type="button" class="cc-btn primary" id="cc-breath-toggle">
                ${isRunning ? (isEn ? '⏸ Pause Breathing' : '⏸ 暂停呼吸') : (elapsed > 0 ? (isEn ? '▶ Resume' : '▶ 继续呼吸') : (isEn ? '▶ Start 3-Cycle Breathing (30s)' : '▶ 开始三轮呼吸点亮（30秒）'))}
              </button>
            </div>
          </div>
        `;
      } else {
        mainBodyHtml = `
          <div class="cc-panel" style="border-color:${ch.color}66;">
            <div class="cc-breath-grid">
              <div class="cc-body-svg">${renderBodySvg(ch.idx)}</div>
              <div style="flex:1;min-width:230px;">
                <div style="font-size:15px;font-weight:800;color:${ch.glow};margin-bottom:6px;">
                  💎 ${isEn ? ch.nameEn : ch.nameZh}
                </div>
                <div style="font-size:12px;color:${ch.core};font-weight:700;margin-bottom:6px;">
                  📍 ${isEn ? 'Body Attention:' : '注意力位置：'}${isEn ? ch.bodyFocusEn : ch.bodyFocusZh}
                </div>
                <div style="font-size:13px;color:rgba(240,246,255,0.92);line-height:1.62;margin-bottom:8px;">
                  ${isEn ? ch.lessonEn : ch.lessonZh}
                </div>
                <div style="font-size:12px;color:rgba(210,234,255,0.82);line-height:1.55;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.04);border-left:3px solid ${ch.color};">
                  🌬️ ${isEn ? ch.breathCueEn : ch.breathCueZh}
                </div>
              </div>
            </div>
            <div class="cc-actions">
              <button type="button" class="cc-btn" id="cc-close-btn">${isEn ? 'Continue Exploring' : '继续探索水晶世界'}</button>
              ${canLightThisChakra ? `<button type="button" class="cc-btn primary" id="cc-start-light">✨ ${isEn ? `Breathe & Light Day ${ch.day} Chakra` : `跟随呼吸法点亮第 ${ch.day} 轮`}</button>` : ''}
              ${isLitSelected ? `<button type="button" class="cc-btn primary" id="cc-start-review">🧘 ${isEn ? 'Practice Chakra Breathing Again' : '再做一次脉轮呼吸静观'}</button>` : ''}
            </div>
          </div>
        `;
      }

      overlay.innerHTML = `
        <div class="cc-card" style="--cc-accent:${ch.color};--cc-glow:${ch.glow}66;">
          <div class="cc-head">
            <div class="cc-title-wrap">
              <div class="cc-gem-badge">💎</div>
              <div>
                <div class="cc-title">${isEn ? 'Central Crystal Pillar · Spirit of the Seven Chakras' : '广场中央水晶柱 · 七脉轮心晶之灵'}</div>
                <div class="cc-sub">${isEn ? 'Learn the 7 Chakras · Focus awareness with breath · Light 1 Crystal Layer per Day' : '认识人体七脉轮 · 呼吸并专注身体光点 · 每日点亮一轮彩晶'}</div>
              </div>
            </div>
            <button type="button" class="cc-close" id="cc-x-btn" aria-label="Close">✕</button>
          </div>

          <div class="cc-strip">${stripHtml}</div>

          <div class="cc-status-bar">
            <span>💎 ${isEn ? `Chakras Lit: <strong>${cs.litChakras}/7</strong>` : `已点亮脉轮：<strong>${cs.litChakras}/7</strong>`}</span>
            <span>💬 ${isEn ? `Crystal Mentors: <strong>${mentorsDone}/${mentorsTotal}</strong>` : `水晶导师试炼：<strong>${mentorsDone}/${mentorsTotal}</strong>`}</span>
            <span>👑 ${bossReady
              ? (isEn ? '<strong style="color:#a7f3d0;">Boss Appeared at Portal!</strong>' : '<strong style="color:#a7f3d0;">千面棱镜幻魔已现身隧道前！</strong>')
              : (isEn ? '<strong style="color:#fde68a;">Requires 4 Mentors + 7 Chakras</strong>' : '<strong style="color:#fde68a;">需 4 位导师 + 7 脉轮全亮方现 Boss</strong>')}</span>
          </div>

          ${topBannerHtml}
          ${mainBodyHtml}
        </div>
      `;
    };

    const updateBreathingTickDom = () => {
      if (!overlayEl) return;
      const elapsed = TOTAL_SECONDS - remainingSec;
      const ps = getPhaseState(elapsed);
      const pct = Math.min(100, Math.round((elapsed / TOTAL_SECONDS) * 100));
      const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
      const ss = String(remainingSec % 60).padStart(2, '0');
      const orb = overlayEl.querySelector('#cc-orb');
      const cycEl = overlayEl.querySelector('#cc-breath-cycle');
      const phaseEl = overlayEl.querySelector('#cc-breath-phase');
      const fillEl = overlayEl.querySelector('#cc-progress-fill');
      if (!orb || !cycEl || !phaseEl || !fillEl) {
        render();
        return;
      }
      orb.style.transform = `scale(${isRunning ? ps.phase.scale : 1})`;
      orb.textContent = isRunning ? `${ps.phaseRem}s` : `${mm}:${ss}`;
      cycEl.textContent = `${isEn ? `Cycle ${Math.min(BREATH_CYCLES, ps.cycleNum)} / ${BREATH_CYCLES}` : `第 ${Math.min(BREATH_CYCLES, ps.cycleNum)} / ${BREATH_CYCLES} 轮呼吸`} · ${mm}:${ss}`;
      phaseEl.textContent = isEn ? ps.phase.en : ps.phase.zh;
      fillEl.style.width = `${pct}%`;
    };

    const startTick = () => {
      stopBreathTimer();
      breathTimer = setInterval(() => {
        if (!isOpen() || mode !== 'breathing' || !isRunning) {
          stopBreathTimer();
          return;
        }
        remainingSec -= 1;
        if (remainingSec <= 0) {
          finishBreathing();
        } else {
          updateBreathingTickDom();
        }
      }, 1000);
    };

    activeActions = {
      focusPortal() {
        close({ keepCamera: true });
        global.CrystalWorldApp?.focusTimePortal?.();
      },
      selectNode(nodeIdx) {
        stopBreathTimer();
        isRunning = false;
        remainingSec = TOTAL_SECONDS;
        mode = 'overview';
        selectedIdx = Number(nodeIdx);
        render();
      },
      startLight() {
        stopBreathTimer();
        reviewMode = false;
        remainingSec = TOTAL_SECONDS;
        isRunning = true;
        mode = 'breathing';
        render();
        startTick();
      },
      startReview() {
        stopBreathTimer();
        reviewMode = true;
        remainingSec = TOTAL_SECONDS;
        isRunning = true;
        mode = 'breathing';
        render();
        startTick();
      },
      breathBack() {
        stopBreathTimer();
        isRunning = false;
        mode = 'overview';
        render();
      },
      breathToggle() {
        if (isRunning) {
          stopBreathTimer();
          isRunning = false;
          render();
        } else {
          if (remainingSec <= 0) remainingSec = TOTAL_SECONDS;
          isRunning = true;
          render();
          startTick();
        }
      }
    };

    render();
    overlay.classList.add('active');
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.CrystalChakra = {
    CHAKRAS,
    open,
    close,
    isOpen,
    getPillarStatus
  };
})(window);
