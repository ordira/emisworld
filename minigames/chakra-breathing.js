(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const FALLBACK_CHAKRAS = [
    {
      idx: 0, day: 1, key: 'root', color: '#ff4757', glow: '#ff8fa3', core: '#ffd6de', bodyY: 132,
      nameZh: '第一轮 · 海底轮（赤红晶光）', nameEn: 'Root Chakra (Ruby Glow)',
      shortZh: '海底轮', shortEn: 'Root',
      bodyFocusZh: '尾椎与双脚脚底（像大树深深扎根大地）',
      bodyFocusEn: 'Base of the spine & soles of your feet (rooted deep like a strong oak)',
      lessonZh: '海底轮掌管安全感与“迈出第一步”的行动力。先稳稳地呼吸，大地会托住你！',
      lessonEn: 'The Root Chakra governs grounding, safety, and steady action.',
      breathCueZh: '吸气时想象一股暖暖的红宝石光芒顺着脊柱沉到脚底；呼气时把紧张与疲惫吐出，感受自己像大山一样稳！',
      breathCueEn: 'Breathe in warm ruby light down to your soles; breathe out tension and feel steady as bedrock!'
    },
    {
      idx: 1, day: 2, key: 'sacral', color: '#ff8c38', glow: '#ffc078', core: '#ffebd1', bodyY: 114,
      nameZh: '第二轮 · 橙光轮（琥珀橙光）', nameEn: 'Sacral Chakra (Amber Glow)',
      shortZh: '橙光轮', shortEn: 'Sacral',
      bodyFocusZh: '肚脐下方三指处小腹（像温暖跳动的橙色小水滴）',
      bodyFocusEn: 'Lower belly just below your navel (like a warm amber ripple)',
      lessonZh: '橙光轮唤醒健康的好奇心、动手创造力与情绪流动。',
      lessonEn: 'The Sacral Chakra sparks healthy curiosity, creativity, and joyful feelings.',
      breathCueZh: '吸气时把注意力轻轻放在肚脐下方，感受柔和的橙色暖流荡开；呼气时放松肩颈，允许自己温柔而自在地探索！',
      breathCueEn: 'Rest gentle attention below your navel as warm amber light ripples outward; exhale shoulder tension!'
    },
    {
      idx: 2, day: 3, key: 'solar', color: '#ffd43b', glow: '#ffec99', core: '#fff9db', bodyY: 96,
      nameZh: '第三轮 · 脐轮 / 太阳神经丛（晨曦金光）', nameEn: 'Solar Plexus (Golden Glow)',
      shortZh: '脐轮', shortEn: 'Solar',
      bodyFocusZh: '肚脐上方胃部正中（像一颗发光的小太阳）',
      bodyFocusEn: 'Upper tummy above your navel (like a bright little inner sun)',
      lessonZh: '太阳神经丛赐予自信、原则感与“跌倒后再站起来”的勇气。',
      lessonEn: 'The Solar Plexus kindles self-trust, willpower, and calm resilience.',
      breathCueZh: '吸气时感觉肚脐上方亮起一颗温暖的金黄色小太阳；呼气时向全身散发出沉稳自信的勇敢之光！',
      breathCueEn: 'Inhale and feel a bright golden sun glow above your navel; exhale calm confidence!'
    },
    {
      idx: 3, day: 4, key: 'heart', color: '#2ecc71', glow: '#8ce99a', core: '#d3f9d8', bodyY: 76,
      nameZh: '第四轮 · 心轮（翡翠绿光）', nameEn: 'Heart Chakra (Emerald Glow)',
      shortZh: '心轮', shortEn: 'Heart',
      bodyFocusZh: '胸口正中央心跳处（像春天温柔舒展的绿叶）',
      bodyFocusEn: 'Center of your chest around your heartbeat (soft like spring leaves)',
      lessonZh: '心轮教会我们温柔接纳自己，并用善意对待身边的一切生命。',
      lessonEn: 'The Heart Chakra teaches self-kindness and gentle empathy toward all beings.',
      breathCueZh: '吸气时把注意力安放在胸口心跳处，让清凉柔润的翡翠绿光包围心脏；呼气时松开烦躁，保留温柔！',
      breathCueEn: 'Focus softly on your chest as cool emerald light wraps your heart; exhale worry with kindness!'
    },
    {
      idx: 4, day: 5, key: 'throat', color: '#38bdf8', glow: '#99e9f2', core: '#e3fafc', bodyY: 57,
      nameZh: '第五轮 · 喉轮（天蓝晴光）', nameEn: 'Throat Chakra (Sky-Blue Glow)',
      shortZh: '喉轮', shortEn: 'Throat',
      bodyFocusZh: '咽喉与锁骨之间呼吸通道（清澈如山间晴空）',
      bodyFocusEn: 'Gentle hollow at your throat & collarbone (clear as mountain sky)',
      lessonZh: '喉轮代表清晰、真诚的表达与倾听的能力。',
      lessonEn: 'The Throat Chakra empowers honest communication and deep listening.',
      breathCueZh: '吸气时感觉清新的天蓝色微风顺着喉咙滑入胸膛；呼气时放松下巴与声带，让真实温暖的呼吸自由流淌！',
      breathCueEn: 'Inhale cool sky-blue air smoothly through your throat; relax your jaw on each gentle exhale!'
    },
    {
      idx: 5, day: 6, key: 'thirdEye', color: '#6366f1', glow: '#a5b4fc', core: '#e0e7ff', bodyY: 36,
      nameZh: '第六轮 · 眉心轮（靛蓝星光）', nameEn: 'Third-Eye Chakra (Indigo Glow)',
      shortZh: '眉心轮', shortEn: 'Third-Eye',
      bodyFocusZh: '两眉正中央的“专注心眼”（澄澈如夜空静湖）',
      bodyFocusEn: 'The quiet spot right between your eyebrows (calm as a starlit lake)',
      lessonZh: '眉心轮唤醒清明观察力与深度专注，把注意力收归己心。',
      lessonEn: 'The Third-Eye Chakra awakens calm observation and deep focus.',
      breathCueZh: '吸气时放松双眸，把注意力轻轻聚在两眉正中；呼气时让所有杂念散去，眉心留下一粒澄净的靛蓝星光！',
      breathCueEn: 'Gather gentle focus between your eyebrows as you inhale; exhale clutter until indigo clarity shines!'
    },
    {
      idx: 6, day: 7, key: 'crown', color: '#c084fc', glow: '#f0d9ff', core: '#ffffff', bodyY: 16,
      nameZh: '第七轮 · 顶轮（紫白圣光）', nameEn: 'Crown Chakra (Violet-White Glow)',
      shortZh: '顶轮', shortEn: 'Crown',
      bodyFocusZh: '头顶正上方一寸处（七色虹光合流为圣洁紫白光）',
      bodyFocusEn: 'Just above the crown of your head (all seven hues merge into radiant violet-white)',
      lessonZh: '当七脉轮一一平衡，智慧、定力与清明便在呼吸之间自然贯通。',
      lessonEn: 'When all seven hues harmonize, wisdom, balance, and clarity flow naturally.',
      breathCueZh: '吸气时感觉七彩光柱从脚底一路贯通到头顶；呼气时头顶绽开一朵紫白柔光莲晶，与天地轻轻共鸣！',
      breathCueEn: 'Inhale rainbow light up through your crown; exhale a soft violet-white halo in quiet harmony!'
    }
  ];

  const ORB_MIN_SCALE = 0.76;
  const ORB_MAX_SCALE = 1.30;

  const CHAKRA_FREQS = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88];
  const PHASE_PITCH_RATIOS = {
    inhale:    1.0,    // base chakra pitch
    hold:      1.25,   // major 3rd higher than inhale
    exhale:    0.75,   // perfect 4th lower than inhale
    holdEmpty: 0.667   // grounded lower 5th below inhale
  };

  const CUSTOM_STORAGE_KEY = 'emis_chakra_custom_rhythm_v1';
  const TIMBRE_STORAGE_KEY = 'emis_chakra_timbre_v1';
  const TIMBRES = [
    { id: 'bowl',    icon: '🔔', zh: '水晶钵',      en: 'Crystal Bowl' },
    { id: 'tibetan', icon: '🥣', zh: '颂钵',        en: 'Singing Bowl' },
    { id: 'pad',     icon: '🌌', zh: 'Ambient Pad', en: 'Ambient Pad' }
  ];

  const RHYTHMS = {
    classic: {
      id: 'classic',
      nameZh: '4-2-4 经典舒缓',
      nameEn: '4-2-4 Classic Calm',
      phases: [
        { key: 'inhale', dur: 4, scale: ORB_MAX_SCALE, zh: '缓缓吸气 · 聚光于脉轮', en: 'Inhale Slowly · Focus on Chakra', freq: 396 },
        { key: 'hold',   dur: 2, scale: ORB_MAX_SCALE, zh: '轻轻屏息 · 感受温暖微光', en: 'Gentle Hold · Feel the Glow', freq: 528 },
        { key: 'exhale', dur: 4, scale: ORB_MIN_SCALE, zh: '柔和呼气 · 让晶光照遍全身', en: 'Exhale Softly · Radiate Light', freq: 285 }
      ]
    },
    deep: {
      id: 'deep',
      nameZh: '4-4-6-2 深度放松',
      nameEn: '4-4-6-2 Deep Relax',
      phases: [
        { key: 'inhale',    dur: 4, scale: ORB_MAX_SCALE, zh: '深长吸气 · 充盈宁静能量', en: 'Deep Inhale · Gather Calm Energy', freq: 432 },
        { key: 'hold',      dur: 4, scale: ORB_MAX_SCALE, zh: '吸后屏息 · 心神澄明安住', en: 'Hold Full · Rest in Stillness', freq: 528 },
        { key: 'exhale',    dur: 6, scale: ORB_MIN_SCALE, zh: '绵长呼气 · 释放全部疲惫', en: 'Long Exhale · Release Tension', freq: 256 },
        { key: 'holdEmpty', dur: 2, scale: ORB_MIN_SCALE, zh: '呼后屏息 · 静守大地安稳', en: 'Hold Empty · Grounded Stillness', freq: 216 }
      ]
    }
  };

  function clampCustomDurs(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    const clamp = (v, min, max, def) => {
      const n = Math.floor(Number(v));
      if (!Number.isFinite(n)) return def;
      return Math.max(min, Math.min(max, n));
    };
    return {
      inhale: clamp(src.inhale, 1, 20, 4),
      hold: clamp(src.hold, 0, 20, 2),
      exhale: clamp(src.exhale, 1, 20, 4),
      holdEmpty: clamp(src.holdEmpty, 0, 20, 0),
      cycles: clamp(src.cycles, 1, 99, 3)
    };
  }

  function buildCustomPhases(durs) {
    const d = clampCustomDurs(durs);
    const list = [
      { key: 'inhale',    dur: d.inhale,    scale: ORB_MAX_SCALE, zh: '缓缓吸气 · 聚光于脉轮', en: 'Inhale Slowly · Focus on Chakra', freq: 396 },
      { key: 'hold',      dur: d.hold,      scale: ORB_MAX_SCALE, zh: '吸后屏息 · 感受温暖微光', en: 'Hold Full · Feel the Glow', freq: 528 },
      { key: 'exhale',    dur: d.exhale,    scale: ORB_MIN_SCALE, zh: '柔和呼气 · 释放紧张疲惫', en: 'Exhale Softly · Release Tension', freq: 285 },
      { key: 'holdEmpty', dur: d.holdEmpty, scale: ORB_MIN_SCALE, zh: '呼后屏息 · 静守大地安稳', en: 'Hold Empty · Grounded Stillness', freq: 216 }
    ];
    return list.filter((p) => p.dur > 0);
  }

  function computePhaseState(phases, cycleCount, elapsed, allSevenMode, selectedIdx, chakraCount = 7) {
    const safeCount = Math.max(1, Number(chakraCount) || 7);
    const safeCycles = Math.max(1, Number(cycleCount) || 1);
    const cycleDur = phases.reduce((s, p) => s + p.dur, 0);
    const perChakraSec = safeCycles * cycleDur;
    const totalSec = allSevenMode ? safeCount * perChakraSec : perChakraSec;
    const clamped = Math.max(0, Math.min(Number(elapsed) || 0, totalSec));
    const chakraIdx = allSevenMode
      ? Math.min(safeCount - 1, Math.floor(clamped / Math.max(1, perChakraSec)))
      : (Number(selectedIdx) || 0);

    if (clamped >= totalSec) {
      const lastP = phases[phases.length - 1];
      return {
        chakraIdx,
        phase: lastP,
        phaseElapsed: lastP ? lastP.dur : 0,
        phaseRem: 1,
        cycleNum: safeCycles,
        totalSec,
        perChakraSec
      };
    }

    const localElapsed = allSevenMode ? (clamped % Math.max(1, perChakraSec)) : clamped;
    const inCycle = localElapsed % Math.max(1, cycleDur);
    let acc = 0;
    for (let i = 0; i < phases.length; i++) {
      const p = phases[i];
      if (inCycle < acc + p.dur) {
        const phaseElapsed = inCycle - acc;
        return {
          chakraIdx,
          phase: p,
          phaseElapsed,
          phaseRem: Math.max(1, p.dur - phaseElapsed),
          cycleNum: Math.min(safeCycles, Math.floor(localElapsed / Math.max(1, cycleDur)) + 1),
          totalSec,
          perChakraSec
        };
      }
      acc += p.dur;
    }
    const lastP = phases[phases.length - 1];
    return { chakraIdx, phase: lastP, phaseElapsed: 0, phaseRem: 1, cycleNum: safeCycles, totalSec, perChakraSec };
  }

  function getChakras() {
    const cc = RPG.CrystalChakra;
    if (cc && Array.isArray(cc.CHAKRAS) && cc.CHAKRAS.length === 7) return cc.CHAKRAS;
    return FALLBACK_CHAKRAS;
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-chakra-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-chakra-styles';
    s.textContent = `
      .mg-ck-strip {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 6px;
        margin-bottom: 12px;
      }
      @media (max-width: 640px) {
        .mg-ck-strip { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      .mg-ck-pill {
        appearance: none;
        border-radius: 10px;
        padding: 7px 5px;
        border: 1.5px solid var(--mg-border);
        background: var(--mg-surface);
        color: var(--mg-text);
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        text-align: center;
        transition: transform 0.14s ease, border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .mg-ck-pill:hover { transform: translateY(-1px); }
      .mg-ck-pill.is-active {
        border-color: var(--ck-col);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--ck-col) 35%, transparent);
        background: color-mix(in srgb, var(--ck-col) 16%, var(--mg-surface));
      }
      .mg-ck-pill.is-done {
        border-color: color-mix(in srgb, var(--ck-col) 65%, var(--mg-border));
        background: color-mix(in srgb, var(--ck-col) 12%, var(--mg-surface));
        opacity: 0.92;
      }
      .mg-ck-dot {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--ck-col);
        box-shadow: 0 0 8px var(--ck-col);
        margin-bottom: 3px;
      }
      .mg-ck-stage {
        display: flex;
        flex-wrap: wrap;
        gap: 18px;
        align-items: center;
        padding: 14px 16px;
        border-radius: 14px;
        background: linear-gradient(155deg, rgba(16, 24, 58, 0.92), rgba(10, 14, 34, 0.96));
        color: #f4f7ff;
        border: 1.5px solid var(--ck-col, #8ce99a);
        box-shadow: 0 10px 28px rgba(8, 12, 32, 0.28);
      }
      @media (max-width: 600px) {
        .mg-ck-stage {
          justify-content: center;
          gap: 14px;
          padding: 12px;
        }
      }
      .mg-ck-visual-col {
        flex: 0 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      .mg-ck-body-square {
        position: relative;
        width: 176px;
        height: 176px;
        aspect-ratio: 1 / 1;
        border-radius: 18px;
        background: radial-gradient(circle at 50% 50%, rgba(18, 28, 66, 0.88), rgba(7, 11, 30, 0.94));
        border: 1px solid rgba(196, 234, 255, 0.28);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      @media (max-width: 520px) {
        .mg-ck-body-square {
          width: 158px;
          height: 158px;
        }
      }
      .mg-ck-orb-layer {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        z-index: 1;
      }
      @keyframes mgCkHoldGlow {
        0%, 100% {
          box-shadow: 0 0 16px color-mix(in srgb, var(--ck-glow, #8ce99a) 45%, transparent),
                      0 0 28px color-mix(in srgb, var(--ck-col, #2ecc71) 28%, transparent);
        }
        50% {
          box-shadow: 0 0 34px color-mix(in srgb, var(--ck-glow, #8ce99a) 95%, #ffffff),
                      0 0 60px color-mix(in srgb, var(--ck-col, #2ecc71) 70%, transparent);
        }
      }
      .mg-ck-orb {
        width: 60%;
        height: 60%;
        border-radius: 50%;
        transition: transform 0.25s ease, box-shadow 0.45s ease, background 0.6s ease;
      }
      .mg-ck-orb.is-holding {
        animation: mgCkHoldGlow 1.5s ease-in-out infinite;
      }
      .mg-ck-body-layer {
        position: relative;
        z-index: 2;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }
      .mg-ck-body-layer svg {
        height: 86%;
        width: auto;
        max-width: 86%;
        filter: drop-shadow(0 2px 6px rgba(6, 10, 28, 0.55));
      }
      .mg-ck-timer-pill {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 3;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
        background: rgba(8, 12, 34, 0.72);
        border: 1px solid color-mix(in srgb, var(--ck-col, #8ce99a) 55%, rgba(255, 255, 255, 0.25));
        color: #ffffff;
        backdrop-filter: blur(4px);
      }
      .mg-ck-track {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
        margin-top: 10px;
      }
      .mg-ck-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.35s ease;
      }
      .mg-ck-custom-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: center;
        margin-top: 8px;
        padding: 9px 12px;
        border-radius: 10px;
        background: var(--mg-surface);
        border: 1px solid var(--mg-border);
      }
      .mg-ck-custom-field {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 700;
        color: var(--mg-text);
      }
      .mg-ck-custom-input {
        width: 54px;
        padding: 4px 6px;
        border-radius: 7px;
        border: 1px solid var(--mg-border);
        background: var(--mg-bg);
        color: var(--mg-text);
        font-size: 13px;
        font-weight: 800;
        text-align: center;
      }
      .mg-ck-timbre-select {
        appearance: auto;
        padding: 6px 10px;
        border-radius: 9px;
        border: 1px solid var(--mg-btn-border);
        background: var(--mg-btn-bg);
        color: var(--mg-btn-text);
        font-size: 12.5px;
        font-weight: 800;
        font-family: inherit;
        cursor: pointer;
        outline: none;
      }
      .mg-ck-timbre-select option {
        background: var(--mg-surface);
        color: var(--mg-text);
      }
    `;
    document.head.appendChild(s);
  }

  function renderBodySvg(chakras, activeIdx) {
    const dotsHtml = chakras.slice().reverse().map((ch) => {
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
          <linearGradient id="mgCkBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#182552" stop-opacity="0.62" />
            <stop offset="100%" stop-color="#0d1433" stop-opacity="0.54" />
          </linearGradient>
        </defs>
        <circle cx="52" cy="28" r="14" fill="url(#mgCkBodyGrad)" stroke="rgba(232,248,255,0.84)" stroke-width="1.45" />
        <path d="M34 52 C34 45 70 45 70 52 L75 102 C75 112 68 122 52 122 C36 122 29 112 29 102 Z"
          fill="url(#mgCkBodyGrad)" stroke="rgba(232,248,255,0.84)" stroke-width="1.45" />
        <path d="M22 134 C28 118 76 118 82 134 C84 140 72 142 52 142 C32 142 20 140 22 134 Z"
          fill="url(#mgCkBodyGrad)" stroke="rgba(232,248,255,0.84)" stroke-width="1.45" />
        <line x1="52" y1="16" x2="52" y2="132" stroke="rgba(255,255,255,0.22)" stroke-dasharray="2 3" />
        ${dotsHtml}
      </svg>
    `;
  }

  function mount(container, ctx) {
    injectStyles();
    const isEn = ctx.isEn;
    const chakras = getChakras();

    let selectedIdx = 0;
    let rhythmKey = 'classic';
    let customDurs = (() => {
      try {
        const raw = global.localStorage && global.localStorage.getItem(CUSTOM_STORAGE_KEY);
        return clampCustomDurs(raw ? JSON.parse(raw) : null);
      } catch (_) {
        return clampCustomDurs(null);
      }
    })();
    let cycleCount = 3;
    let allSevenMode = false;
    const savedTimbreRaw = (() => {
      try {
        return global.localStorage && global.localStorage.getItem(TIMBRE_STORAGE_KEY);
      } catch (_) {
        return null;
      }
    })();
    let soundOn = savedTimbreRaw !== 'mute';
    let timbreId = TIMBRES.some((t) => t.id === savedTimbreRaw) ? savedTimbreRaw : 'bowl';
    let isRunning = false;
    let completed = false;
    let elapsedSec = 0;
    let lastPhaseSlot = null;
    let timer = null;
    let audioCtx = null;
    let noiseBuffer = null;
    let activeVoice = null;

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function getActivePhases() {
      if (rhythmKey === 'custom') return buildCustomPhases(customDurs);
      return (RHYTHMS[rhythmKey] || RHYTHMS.classic).phases;
    }

    function getTotalSeconds() {
      return computePhaseState(getActivePhases(), cycleCount, 0, allSevenMode, selectedIdx, chakras.length).totalSec;
    }

    function getPhaseState(elapsed) {
      return computePhaseState(getActivePhases(), cycleCount, elapsed, allSevenMode, selectedIdx, chakras.length);
    }

    function computeOrbScaleAt(elapsed) {
      if (completed || elapsed <= 0) return ORB_MIN_SCALE;
      const ps = getPhaseState(elapsed);
      const frac = Math.max(0, Math.min(1, ps.phaseElapsed / Math.max(1, ps.phase.dur)));
      if (ps.phase.key === 'inhale') {
        return ORB_MIN_SCALE + (ORB_MAX_SCALE - ORB_MIN_SCALE) * frac;
      }
      if (ps.phase.key === 'hold') {
        return ORB_MAX_SCALE;
      }
      if (ps.phase.key === 'holdEmpty') {
        return ORB_MIN_SCALE;
      }
      return ORB_MAX_SCALE - (ORB_MAX_SCALE - ORB_MIN_SCALE) * frac;
    }

    function triggerOrbPhaseMotion(orb, ps, durSec) {
      if (!orb || !ps || !ps.phase) return;
      const d = Math.max(0.15, Number(durSec) || ps.phase.dur);
      if (ps.phase.key === 'inhale') {
        orb.classList.remove('is-holding');
        orb.style.transition = `transform ${d}s ease-in-out, box-shadow 0.45s ease`;
        orb.style.transform = `scale(${ORB_MAX_SCALE})`;
      } else if (ps.phase.key === 'hold') {
        orb.style.transition = 'transform 0.2s ease';
        orb.style.transform = `scale(${ORB_MAX_SCALE})`;
        orb.classList.add('is-holding');
      } else if (ps.phase.key === 'holdEmpty') {
        orb.style.transition = 'transform 0.2s ease';
        orb.style.transform = `scale(${ORB_MIN_SCALE})`;
        orb.classList.add('is-holding');
      } else {
        orb.classList.remove('is-holding');
        orb.style.transition = `transform ${d}s ease-in-out, box-shadow 0.45s ease`;
        orb.style.transform = `scale(${ORB_MIN_SCALE})`;
      }
    }

    function getNoiseBuffer(ac) {
      if (noiseBuffer && Math.abs(noiseBuffer.sampleRate - ac.sampleRate) < 1) {
        return noiseBuffer;
      }
      const len = Math.max(1, Math.floor(ac.sampleRate * 1.5));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBuffer = buf;
      return buf;
    }

    function stopActiveVoice(fadeSec = 0.2) {
      const voice = activeVoice;
      activeVoice = null;
      if (!voice) return;
      try {
        voice.stop(fadeSec);
      } catch (_) {}
    }

    function startTimbreVoice(chosenTimbre, freq, durationSec, isResume = false) {
      stopActiveVoice(0.08);
      if (!soundOn || durationSec <= 0.2) return;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      try {
        if (!audioCtx || audioCtx.state === 'closed') {
          audioCtx = new AC();
          noiseBuffer = null;
        }
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

        const ac = audioCtx;
        const now = ac.currentTime;
        const dur = Math.max(0.3, Number(durationSec) || 2);
        const fadeOutLen = Math.min(1.0, dur * 0.5);
        const fadeStart = Math.max(0.10, dur - fadeOutLen);

        const masterGain = ac.createGain();
        masterGain.connect(ac.destination);
        const nodes = [];

        if (chosenTimbre === 'tibetan') {
          // Tibetan Bronze Singing Bowl: uniform lower octave so holdEmpty stays below exhale across all chakras
          const tbFreq = freq * 0.5;
          const filter = ac.createBiquadFilter();
          filter.type = 'lowpass';
          filter.Q.setValueAtTime(0.8, now);
          filter.frequency.setValueAtTime(Math.min(2200, tbFreq * 9.0), now);
          filter.frequency.exponentialRampToValueAtTime(Math.min(1250, tbFreq * 5.5), now + dur);
          filter.connect(masterGain);

          const attackEnd = isResume ? Math.min(0.25, fadeStart * 0.6) : Math.min(0.065, fadeStart * 0.4);
          const peakGain = isResume ? 0.18 : 0.21;
          masterGain.gain.setValueAtTime(0.0001, now);
          masterGain.gain.exponentialRampToValueAtTime(peakGain, now + attackEnd);
          const settleEnd = Math.min(fadeStart, attackEnd + 0.45);
          if (!isResume && settleEnd > attackEnd + 0.01) {
            masterGain.gain.exponentialRampToValueAtTime(0.18, now + settleEnd);
          }
          masterGain.gain.setValueAtTime(0.18, now + fadeStart);
          masterGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          const tbLayers = [
            { freq: tbFreq,              gain: 0.48 },
            { freq: tbFreq + 0.7,        gain: 0.30 },
            { freq: tbFreq * 2.71,       gain: 0.22, softenTo: 0.14,  softenSec: 1.5 },
            { freq: tbFreq * 2.71 + 2.1, gain: 0.14, softenTo: 0.08,  softenSec: 1.5 },
            { freq: tbFreq * 5.14,       gain: 0.055, softenTo: 0.015, softenSec: 1.1 },
            { freq: tbFreq * 0.5,        gain: 0.10 }
          ];
          for (const l of tbLayers) {
            const osc = ac.createOscillator();
            const lg = ac.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(l.freq, now);
            lg.gain.setValueAtTime(l.gain, now);
            if (l.softenTo && dur > 0.35) {
              lg.gain.exponentialRampToValueAtTime(l.softenTo, now + Math.min(l.softenSec || 1.4, dur * 0.7));
            }
            osc.connect(lg);
            lg.connect(filter);
            osc.start(now);
            osc.stop(now + dur + 0.08);
            nodes.push(osc);
          }

          if (!isResume) {
            const malletSrc = ac.createBufferSource();
            malletSrc.buffer = getNoiseBuffer(ac);
            const mbp = ac.createBiquadFilter();
            mbp.type = 'bandpass';
            mbp.frequency.setValueAtTime(Math.min(420, tbFreq * 2.2), now);
            mbp.Q.setValueAtTime(1.8, now);
            const mg = ac.createGain();
            const tapDur = Math.min(0.055, dur * 0.2);
            mg.gain.setValueAtTime(0.06, now);
            mg.gain.exponentialRampToValueAtTime(0.0001, now + tapDur);
            malletSrc.connect(mbp);
            mbp.connect(mg);
            mg.connect(filter);
            malletSrc.start(now);
            malletSrc.stop(now + tapDur + 0.03);
            nodes.push(malletSrc);
          }
        } else if (chosenTimbre === 'pad') {
          // Warm Lush Ambient Pad: detuned open-fifth + octave chorus with gentle breathing lowpass swell
          const pFreq = freq * 0.5;
          const filter = ac.createBiquadFilter();
          filter.type = 'lowpass';
          filter.Q.setValueAtTime(0.65, now);
          const lpStart = Math.min(900, pFreq * 3.8);
          const lpPeak = Math.min(1850, pFreq * 7.5);
          const lpEnd = Math.min(850, pFreq * 3.5);
          const midAt = now + Math.max(0.12, Math.min(fadeStart, dur * 0.48));
          filter.frequency.setValueAtTime(lpStart, now);
          filter.frequency.exponentialRampToValueAtTime(lpPeak, midAt);
          if (now + dur > midAt + 0.05) {
            filter.frequency.exponentialRampToValueAtTime(lpEnd, now + dur);
          }
          filter.connect(masterGain);

          const lfo = ac.createOscillator();
          const lfoGain = ac.createGain();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(0.28, now);
          lfoGain.gain.setValueAtTime(140, now);
          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);
          lfo.start(now);
          lfo.stop(now + dur + 0.08);
          nodes.push(lfo);

          const attackEnd = isResume ? Math.min(0.30, fadeStart * 0.85) : Math.min(0.65, fadeStart * 0.85);
          masterGain.gain.setValueAtTime(0.0001, now);
          masterGain.gain.exponentialRampToValueAtTime(0.19, now + attackEnd);
          masterGain.gain.setValueAtTime(0.19, now + fadeStart);
          masterGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          const padLayers = [
            { freq: pFreq,                type: 'triangle', gain: 0.26 },
            { freq: pFreq * 0.997,        type: 'triangle', gain: 0.20 },
            { freq: pFreq * 1.003,        type: 'sine',     gain: 0.22 },
            { freq: pFreq * 1.5 * 0.998,  type: 'sine',     gain: 0.14 },
            { freq: pFreq * 1.5 * 1.002,  type: 'sine',     gain: 0.14 },
            { freq: pFreq * 2.0 * 0.9985, type: 'sine',     gain: 0.12 },
            { freq: pFreq * 2.0 * 1.0015, type: 'sine',     gain: 0.12 },
            { freq: pFreq * 0.5,          type: 'sine',     gain: 0.13 }
          ];
          for (const l of padLayers) {
            const osc = ac.createOscillator();
            const lg = ac.createGain();
            osc.type = l.type;
            osc.frequency.setValueAtTime(l.freq, now);
            lg.gain.setValueAtTime(l.gain, now);
            osc.connect(lg);
            lg.connect(filter);
            osc.start(now);
            osc.stop(now + dur + 0.08);
            nodes.push(osc);
          }
        } else {
          // Ethereal Crystal Singing Bowl (default): soft bloom attack, steady hold, last-1.0s fade-out
          const filter = ac.createBiquadFilter();
          filter.type = 'lowpass';
          filter.Q.setValueAtTime(0.8, now);
          filter.frequency.setValueAtTime(Math.min(2800, freq * 5.2), now);
          filter.frequency.exponentialRampToValueAtTime(Math.min(1800, freq * 3.2), now + dur);
          filter.connect(masterGain);

          const attackEnd = isResume ? Math.min(0.25, fadeStart * 0.85) : Math.min(0.32, fadeStart * 0.85);
          masterGain.gain.setValueAtTime(0.0001, now);
          masterGain.gain.exponentialRampToValueAtTime(0.17, now + attackEnd);
          masterGain.gain.setValueAtTime(0.17, now + fadeStart);
          masterGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          const layers = [
            { freq: freq,             gain: 0.50 },
            { freq: freq + 1.4,       gain: 0.36 },
            { freq: freq * 0.5,       gain: 0.14 },
            { freq: freq * 1.5,       gain: 0.05 },
            { freq: freq * 2.0 + 0.8, gain: 0.16 },
            { freq: freq * 2.756,     gain: 0.055, softenTo: 0.025 },
            { freq: freq * 4.0,       gain: 0.022 }
          ];

          for (const l of layers) {
            const osc = ac.createOscillator();
            const lg = ac.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(l.freq, now);
            lg.gain.setValueAtTime(l.gain, now);
            if (l.softenTo && dur > 1.0) {
              lg.gain.exponentialRampToValueAtTime(l.softenTo, now + Math.min(1.6, dur * 0.7));
            }
            osc.connect(lg);
            lg.connect(filter);
            osc.start(now);
            osc.stop(now + dur + 0.08);
            nodes.push(osc);
          }
        }

        let stopped = false;
        activeVoice = {
          nodes,
          masterGain,
          stop(fadeSec = 0.2) {
            if (stopped) return;
            stopped = true;
            if (!audioCtx || audioCtx.state === 'closed') return;
            const t = audioCtx.currentTime;
            const f = Math.max(0.03, Number(fadeSec) || 0.2);
            try {
              masterGain.gain.cancelScheduledValues(t);
              const curVal = Math.max(0.0001, masterGain.gain.value || 0.12);
              masterGain.gain.setValueAtTime(curVal, t);
              masterGain.gain.exponentialRampToValueAtTime(0.0001, t + f);
            } catch (_) {}
            for (const o of nodes) {
              try { o.stop(t + f + 0.06); } catch (_) {}
            }
          }
        };
      } catch (_) {}
    }

    function startPhaseVoice(phaseKey, durSec, isResume = false) {
      const base = CHAKRA_FREQS[selectedIdx] || 261.63;
      const ratio = PHASE_PITCH_RATIOS[phaseKey] || 1.0;
      startTimbreVoice(timbreId, base * ratio, durSec, isResume);
    }

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function updateTickDom() {
      const total = getTotalSeconds();
      const rem = Math.max(0, total - elapsedSec);
      const ps = getPhaseState(elapsedSec);
      const pct = Math.min(100, Math.round((elapsedSec / Math.max(1, total)) * 100));
      const mm = String(Math.floor(rem / 60)).padStart(2, '0');
      const ss = String(rem % 60).padStart(2, '0');

      const orb = root.querySelector('#mg-ck-orb');
      const timerEl = root.querySelector('#mg-ck-timer');
      const totalBadge = root.querySelector('#mg-ck-total-badge');
      const cyc = root.querySelector('#mg-ck-cycle');
      const phaseEl = root.querySelector('#mg-ck-phase');
      const fill = root.querySelector('#mg-ck-fill');
      if (!orb || !cyc || !phaseEl || !fill) {
        render();
        return;
      }

      const chakraChanged = allSevenMode && ps.chakraIdx !== selectedIdx;
      if (chakraChanged) {
        selectedIdx = ps.chakraIdx;
      }

      const slot = `${ps.chakraIdx}:${ps.cycleNum}:${ps.phase.key}`;
      if (isRunning && slot !== lastPhaseSlot) {
        lastPhaseSlot = slot;
        startPhaseVoice(ps.phase.key, ps.phase.dur, false);
        if (!chakraChanged) {
          triggerOrbPhaseMotion(orb, ps, ps.phase.dur);
        }
      }

      if (chakraChanged) {
        render();
        return;
      }

      if (timerEl) timerEl.textContent = isRunning ? `${ps.phaseRem}s` : `${mm}:${ss}`;
      if (totalBadge) totalBadge.textContent = `${mm}:${ss}`;
      const cyclePrefix = allSevenMode
        ? (isEn ? `All 7 (${ps.chakraIdx + 1}/${chakras.length}) · ` : `全七轮 ${ps.chakraIdx + 1}/${chakras.length} · `)
        : '';
      cyc.textContent = `${cyclePrefix}${isEn ? `Cycle ${ps.cycleNum}/${cycleCount}` : `第 ${ps.cycleNum}/${cycleCount} 轮`} · ${mm}:${ss}`;
      phaseEl.textContent = completed
        ? (allSevenMode
          ? (isEn ? '✨ All Seven Chakras Complete · Balanced & Radiant' : '✨ 全七脉轮呼吸圆满完成 · 七色贯通、清明安稳')
          : (isEn ? '✨ Session Complete · Rest in Calm Awareness' : '✨ 脉轮呼吸圆满完成 · 静享清明与安稳'))
        : (isEn ? ps.phase.en : ps.phase.zh);
      fill.style.width = `${pct}%`;
    }

    function startTimer() {
      stopTimer();
      timer = setInterval(() => {
        if (!isRunning) { stopTimer(); return; }
        const total = getTotalSeconds();
        elapsedSec += 1;
        if (elapsedSec >= total) {
          elapsedSec = total;
          isRunning = false;
          completed = true;
          if (allSevenMode) selectedIdx = chakras.length - 1;
          stopTimer();
          stopActiveVoice(0.4);
          render();
          if (!ctx.freePlay) {
            ctx.onWin({
              gameId: 'chakra-breathing',
              summaryZh: allSevenMode
                ? `完成「全七脉轮」顺序静心呼吸（每轮 ${cycleCount} 组）！`
                : `完成「${chakras[selectedIdx].shortZh}」${cycleCount} 轮静心呼吸！`,
              summaryEn: allSevenMode
                ? `Completed All Seven Chakras sequentially (${cycleCount} cycles each)!`
                : `Completed ${cycleCount} cycles of ${chakras[selectedIdx].shortEn} Chakra Breathing!`
            });
          }
          return;
        }
        updateTickDom();
      }, 1000);
    }

    function resetSession() {
      stopTimer();
      stopActiveVoice(0.15);
      isRunning = false;
      completed = false;
      elapsedSec = 0;
      lastPhaseSlot = null;
      if (allSevenMode) selectedIdx = 0;
      render();
    }

    function render() {
      const ch = chakras[selectedIdx] || chakras[0];
      const total = getTotalSeconds();
      const rem = Math.max(0, total - elapsedSec);
      const ps = getPhaseState(elapsedSec);
      const pct = Math.min(100, Math.round((elapsedSec / Math.max(1, total)) * 100));
      const mm = String(Math.floor(rem / 60)).padStart(2, '0');
      const ss = String(rem % 60).padStart(2, '0');

      const pillsHtml = chakras.map((c) => {
        const isDone = allSevenMode && (completed || c.idx < selectedIdx);
        const isCur = c.idx === selectedIdx && !(allSevenMode && completed);
        return `
          <button type="button" class="mg-ck-pill ${isCur ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" style="--ck-col:${c.color}" data-ck-idx="${c.idx}">
            <div><span class="mg-ck-dot" style="--ck-col:${c.color}"></span></div>
            <div>${isEn ? c.shortEn : c.shortZh}${isDone ? ' ✓' : ''}</div>
          </button>
        `;
      }).join('');

      const phaseHeading = completed
        ? (allSevenMode
          ? (isEn ? '✨ All Seven Chakras Complete · Balanced & Radiant' : '✨ 全七脉轮呼吸圆满完成 · 七色贯通、清明安稳')
          : (isEn ? '✨ Session Complete · Rest in Calm Awareness' : '✨ 脉轮呼吸圆满完成 · 静享清明与安稳'))
        : (isRunning
          ? (isEn ? ps.phase.en : ps.phase.zh)
          : (allSevenMode
            ? (isEn ? 'All Seven mode: Root → Crown sequentially. Press Start' : '全七轮模式：将按海底轮至顶轮顺序完整引导，点击开始')
            : (isEn ? 'Focus on the glowing point & press Start' : '把注意力放在身体发光位置，点击下方开始呼吸')));

      const cyclePrefix = allSevenMode
        ? (isEn ? `All 7 (${ps.chakraIdx + 1}/${chakras.length}) · ` : `全七轮 ${ps.chakraIdx + 1}/${chakras.length} · `)
        : '';

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🧘 ${isEn ? 'Seven Chakras · Mindful Breathing' : '七脉轮 · 正念呼吸静观'}</div>
          <div class="mg-badges">
            <span class="mg-badge">${allSevenMode ? `🌈 ${selectedIdx + 1}/${chakras.length} · ` : ''}${isEn ? ch.nameEn : ch.nameZh}</span>
            <span class="mg-badge ${completed ? 'success' : ''}" id="mg-ck-total-badge">${mm}:${ss}</span>
          </div>
        </div>
        <div class="mg-mentor-tip">💎 ${isEn ? ch.lessonEn : ch.lessonZh}</div>
        <div class="mg-ck-strip">${pillsHtml}</div>
        <div class="mg-ck-stage" style="--ck-col:${ch.color};">
          <div class="mg-ck-visual-col">
            <div class="mg-ck-body-square" style="--ck-col:${ch.color};">
              <div class="mg-ck-orb-layer">
                <div class="mg-ck-orb" id="mg-ck-orb"
                  style="--ck-col:${ch.color};--ck-glow:${ch.glow};transform:scale(${computeOrbScaleAt(elapsedSec).toFixed(3)});${isRunning ? 'transition:none;' : ''}background:radial-gradient(circle at 42% 38%, ${ch.core}f2 0%, ${ch.glow}d8 48%, ${ch.color}c4 100%);box-shadow:0 0 28px ${ch.glow}88;"></div>
              </div>
              <div class="mg-ck-body-layer">${renderBodySvg(chakras, ch.idx)}</div>
              <div class="mg-ck-timer-pill" id="mg-ck-timer">${isRunning ? `${ps.phaseRem}s` : `${mm}:${ss}`}</div>
            </div>
            <div id="mg-ck-cycle" style="font-size:12px;font-weight:700;color:rgba(226,240,255,0.9);margin-top:8px;">
              ${cyclePrefix}${isEn ? `Cycle ${ps.cycleNum}/${cycleCount}` : `第 ${ps.cycleNum}/${cycleCount} 轮`} · ${mm}:${ss}
            </div>
          </div>
          <div style="flex:1;min-width:210px;">
            <div id="mg-ck-phase" style="font-size:14.5px;font-weight:800;color:#ffffff;margin-bottom:6px;">
              ${phaseHeading}
            </div>
            <div style="font-size:12px;font-weight:700;color:${ch.core};margin-bottom:6px;">
              📍 ${isEn ? 'Body Focus:' : '注意力位置：'}${isEn ? ch.bodyFocusEn : ch.bodyFocusZh}
            </div>
            <div style="font-size:12.5px;line-height:1.6;color:rgba(234,245,255,0.9);">
              🌬️ ${isEn ? ch.breathCueEn : ch.breathCueZh}
            </div>
            <div class="mg-ck-track">
              <div class="mg-ck-fill" id="mg-ck-fill" style="width:${pct}%;background:linear-gradient(90deg,${ch.color},${ch.glow});"></div>
            </div>
          </div>
        </div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn ${rhythmKey === 'classic' ? 'active' : ''}" data-ck-rhythm="classic">${isEn ? RHYTHMS.classic.nameEn : RHYTHMS.classic.nameZh}</button>
          <button type="button" class="mg-btn ${rhythmKey === 'deep' ? 'active' : ''}" data-ck-rhythm="deep">${isEn ? RHYTHMS.deep.nameEn : RHYTHMS.deep.nameZh}</button>
          <button type="button" class="mg-btn ${rhythmKey === 'custom' ? 'active' : ''}" data-ck-rhythm="custom">⚙️ ${isEn ? 'Custom' : '自定义'}</button>
          <button type="button" class="mg-btn ${cycleCount === 3 ? 'active' : ''}" data-ck-cycles="3">${isEn ? '3 Cycles' : '3 轮'}</button>
          <button type="button" class="mg-btn ${cycleCount === 5 ? 'active' : ''}" data-ck-cycles="5">${isEn ? '5 Cycles' : '5 轮'}</button>
          <button type="button" class="mg-btn ${cycleCount === 8 ? 'active' : ''}" data-ck-cycles="8">${isEn ? '8 Cycles' : '8 轮'}</button>
          <select class="mg-ck-timbre-select" id="mg-ck-timbre-select" aria-label="${isEn ? 'Sound Timbre' : '呼吸音色'}">
            ${TIMBRES.map((tb) => `
              <option value="${tb.id}" ${soundOn && timbreId === tb.id ? 'selected' : ''}>${tb.icon} ${isEn ? tb.en : tb.zh}</option>
            `).join('')}
            <option value="mute" ${!soundOn ? 'selected' : ''}>🔇 ${isEn ? 'Mute' : '静音'}</option>
          </select>
          <button type="button" class="mg-btn ${allSevenMode ? 'active' : ''}" id="mg-ck-all-seven" aria-pressed="${allSevenMode ? 'true' : 'false'}">🌈 ${isEn ? 'All Seven' : '全七轮'}</button>
        </div>
        ${rhythmKey === 'custom' ? `
          <div class="mg-ck-custom-bar">
            <label class="mg-ck-custom-field">${isEn ? 'Inhale(s)' : '吸气(秒)'}
              <input type="number" class="mg-ck-custom-input" data-ck-custom="inhale" min="1" max="20" value="${customDurs.inhale}" />
            </label>
            <label class="mg-ck-custom-field">${isEn ? 'Hold In(s)' : '吸后屏息(秒)'}
              <input type="number" class="mg-ck-custom-input" data-ck-custom="hold" min="0" max="20" value="${customDurs.hold}" />
            </label>
            <label class="mg-ck-custom-field">${isEn ? 'Exhale(s)' : '呼气(秒)'}
              <input type="number" class="mg-ck-custom-input" data-ck-custom="exhale" min="1" max="20" value="${customDurs.exhale}" />
            </label>
            <label class="mg-ck-custom-field">${isEn ? 'Hold Out(s)' : '呼后屏息(秒)'}
              <input type="number" class="mg-ck-custom-input" data-ck-custom="holdEmpty" min="0" max="20" value="${customDurs.holdEmpty}" />
            </label>
            <label class="mg-ck-custom-field">${isEn ? 'Cycles' : '轮数'}
              <input type="number" class="mg-ck-custom-input" data-ck-custom="cycles" min="1" max="99" value="${cycleCount}" />
            </label>
          </div>
        ` : ''}
        <div class="mg-toolbar">
          <button type="button" class="mg-btn primary" id="mg-ck-toggle">
            ${isRunning ? (isEn ? '⏸ Pause' : '⏸ 暂停呼吸') : (completed ? (isEn ? '▶ Breathe Again' : '▶ 再做一次') : (elapsedSec > 0 ? (isEn ? '▶ Resume' : '▶ 继续呼吸') : (isEn ? '▶ Start Breathing' : '▶ 开始脉轮呼吸')))}
          </button>
          <button type="button" class="mg-btn" id="mg-ck-reset">🔄 ${isEn ? 'Reset' : '重置'}</button>
        </div>
      `;

      root.querySelectorAll('[data-ck-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          allSevenMode = false;
          selectedIdx = Number(btn.dataset.ckIdx) || 0;
          resetSession();
        });
      });

      root.querySelector('#mg-ck-all-seven')?.addEventListener('click', () => {
        allSevenMode = !allSevenMode;
        if (allSevenMode) selectedIdx = 0;
        resetSession();
      });

      root.querySelectorAll('[data-ck-rhythm]').forEach((btn) => {
        btn.addEventListener('click', () => {
          rhythmKey = btn.dataset.ckRhythm;
          if (rhythmKey === 'custom') {
            cycleCount = customDurs.cycles;
          }
          resetSession();
        });
      });

      root.querySelectorAll('[data-ck-custom]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const field = inp.dataset.ckCustom;
          customDurs = clampCustomDurs({ ...customDurs, [field]: inp.value });
          if (field === 'cycles') {
            cycleCount = customDurs.cycles;
          }
          try {
            if (global.localStorage) global.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customDurs));
          } catch (_) {}
          resetSession();
        });
      });

      root.querySelectorAll('[data-ck-cycles]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cycleCount = Number(btn.dataset.ckCycles) || 3;
          if (rhythmKey === 'custom') {
            customDurs = clampCustomDurs({ ...customDurs, cycles: cycleCount });
            try {
              if (global.localStorage) global.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customDurs));
            } catch (_) {}
          }
          resetSession();
        });
      });

      root.querySelector('#mg-ck-timbre-select')?.addEventListener('change', (ev) => {
        const val = (ev && ev.target && ev.target.value) || root.querySelector('#mg-ck-timbre-select')?.value;
        if (val === 'mute') {
          soundOn = false;
          stopActiveVoice(0.2);
          try {
            if (global.localStorage) global.localStorage.setItem(TIMBRE_STORAGE_KEY, 'mute');
          } catch (_) {}
          render();
          return;
        }
        if (!TIMBRES.some((t) => t.id === val)) return;
        timbreId = val;
        soundOn = true;
        try {
          if (global.localStorage) global.localStorage.setItem(TIMBRE_STORAGE_KEY, timbreId);
        } catch (_) {}
        if (isRunning) {
          const ps = getPhaseState(elapsedSec);
          lastPhaseSlot = `${ps.chakraIdx}:${ps.cycleNum}:${ps.phase.key}`;
          startPhaseVoice(ps.phase.key, ps.phaseRem, true);
        }
        render();
      });

      root.querySelector('#mg-ck-toggle')?.addEventListener('click', () => {
        if (isRunning) {
          stopTimer();
          stopActiveVoice(0.25);
          isRunning = false;
          render();
        } else {
          const wasResume = !completed && elapsedSec > 0 && elapsedSec < getTotalSeconds();
          if (completed || elapsedSec >= getTotalSeconds()) {
            elapsedSec = 0;
            completed = false;
            if (allSevenMode) selectedIdx = 0;
          }
          isRunning = true;
          const ps = getPhaseState(elapsedSec);
          lastPhaseSlot = `${ps.chakraIdx}:${ps.cycleNum}:${ps.phase.key}`;
          startPhaseVoice(ps.phase.key, ps.phaseRem, wasResume);
          render();
          startTimer();
        }
      });

      root.querySelector('#mg-ck-reset')?.addEventListener('click', resetSession);

      if (isRunning) {
        const orbEl = root.querySelector('#mg-ck-orb');
        const scheduleMotion = typeof global.requestAnimationFrame === 'function'
          ? (fn) => global.requestAnimationFrame(() => global.requestAnimationFrame(fn))
          : (fn) => fn();
        scheduleMotion(() => {
          triggerOrbPhaseMotion(orbEl, ps, ps.phaseRem);
        });
      }
    }

    render();

    return {
      destroy() {
        stopTimer();
        stopActiveVoice(0.05);
        noiseBuffer = null;
        if (audioCtx && typeof audioCtx.close === 'function') {
          try { audioCtx.close(); } catch (_) {}
          audioCtx = null;
        }
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('chakra-breathing', {
      title: '七脉轮 · 正念呼吸',
      titleEn: 'Seven Chakras · Mindful Breathing',
      mount,
      _engine: { FALLBACK_CHAKRAS, ORB_MIN_SCALE, ORB_MAX_SCALE, CHAKRA_FREQS, PHASE_PITCH_RATIOS, RHYTHMS, clampCustomDurs, buildCustomPhases, computePhaseState }
    });
  }
})(window);
