(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const NOTES = {
    C4:  { id: 'C4',  freq: 261.63, midi: 60, solfege: '1 Do',  sharp: false },
    'C#4': { id: 'C#4', freq: 277.18, midi: 61, solfege: '#1', sharp: true },
    D4:  { id: 'D4',  freq: 293.66, midi: 62, solfege: '2 Re',  sharp: false },
    'D#4': { id: 'D#4', freq: 311.13, midi: 63, solfege: '#2', sharp: true },
    E4:  { id: 'E4',  freq: 329.63, midi: 64, solfege: '3 Mi',  sharp: false },
    F4:  { id: 'F4',  freq: 349.23, midi: 65, solfege: '4 Fa',  sharp: false },
    'F#4': { id: 'F#4', freq: 369.99, midi: 66, solfege: '#4', sharp: true },
    G4:  { id: 'G4',  freq: 392.00, midi: 67, solfege: '5 Sol', sharp: false },
    'G#4': { id: 'G#4', freq: 415.30, midi: 68, solfege: '#5', sharp: true },
    A4:  { id: 'A4',  freq: 440.00, midi: 69, solfege: '6 La',  sharp: false },
    'A#4': { id: 'A#4', freq: 466.16, midi: 70, solfege: '#6', sharp: true },
    B4:  { id: 'B4',  freq: 493.88, midi: 71, solfege: '7 Si',  sharp: false },
    C5:  { id: 'C5',  freq: 523.25, midi: 72, solfege: "i Do'", sharp: false }
  };

  const TIER_SPECS = {
    1: {
      titleZh: '五声琴韵听音记谱（宫商角徵羽）',
      titleEn: 'Pentatonic Guqin Ear Training',
      keys: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'],
      chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 溪水初鸣', nameEn: 'Phrase 1 · Brook Ripple', notes: ['C4', 'E4', 'G4'] },
        { nameZh: '乐句二 · 桃林回响', nameEn: 'Phrase 2 · Blossom Echo', notes: ['G4', 'E4', 'D4', 'C4'] },
        { nameZh: '乐句三 · 飞瀑清音', nameEn: 'Phrase 3 · Waterfall Song', notes: ['E4', 'G4', 'A4', 'C5', 'A4'] }
      ]
    },
    2: {
      titleZh: '七声音阶白键记谱（C 大调）',
      titleEn: 'C-Major Diatonic Ear Training',
      keys: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
      chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 乘风扶摇', nameEn: 'Phrase 1 · Skyward Ascent', notes: ['C4', 'E4', 'G4', 'C5'] },
        { nameZh: '乐句二 · 龙翼盘旋', nameEn: 'Phrase 2 · Wing Glide', notes: ['E4', 'F4', 'G4', 'E4', 'D4'] },
        { nameZh: '乐句三 · 苍穹清笛', nameEn: 'Phrase 3 · Clear Flute Song', notes: ['G4', 'A4', 'B4', 'C5', 'G4'] }
      ]
    },
    3: {
      titleZh: '星澜十二平均律记谱（含半音黑键）',
      titleEn: 'Chromatic Resonance Ear Training',
      keys: ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5'],
      chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 棱镜微光', nameEn: 'Phrase 1 · Prism Glint', notes: ['C4', 'D#4', 'G4', 'F#4', 'G4'] },
        { nameZh: '乐句二 · 星光共振', nameEn: 'Phrase 2 · Starlight Resonance', notes: ['E4', 'G#4', 'B4', 'A4', 'E4'] },
        { nameZh: '乐句三 · 虹彩和弦阶', nameEn: 'Phrase 3 · Rainbow Ascent', notes: ['C4', 'E4', 'G#4', 'A4', 'B4', 'C5'] }
      ]
    },
    4: {
      titleZh: '七彩水晶高阶半音阶记谱（大跳音程）',
      titleEn: 'Crystal Chromatic Tier 4 · Extended Intervals',
      keys: ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5'],
      chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 虹光跃迁', nameEn: 'Phrase 1 · Prism Leap', notes: ['C4', 'F#4', 'A4', 'G4', 'D#4', 'C5'] },
        { nameZh: '乐句二 · 七轮共鸣', nameEn: 'Phrase 2 · Sevenfold Chime', notes: ['D4', 'A4', 'G#4', 'E4', 'B4', 'C5'] },
        { nameZh: '乐句三 · 晶穹交响', nameEn: 'Phrase 3 · Crystal Finale', notes: ['C4', 'E4', 'A#4', 'A4', 'F#4', 'G4', 'C5'] }
      ]
    }
  };

  function injectMusicStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-music-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-music-styles';
    s.textContent = `
      .mg-mus-slots {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        justify-content: center;
        margin: 8px 0 11px;
      }
      .mg-mus-slot {
        min-width: 58px;
        padding: 6px 8px;
        border-radius: 10px;
        border: 1.5px dashed var(--mg-border);
        background: var(--mg-surface);
        text-align: center;
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.14s ease;
      }
      .mg-mus-slot.filled {
        border-style: solid;
        border-color: #3b82f6;
      }
      .mg-mus-slot.ok {
        border-color: #16a34a;
        background: rgba(16, 185, 129, 0.2);
      }
      .mg-mus-slot.low, .mg-mus-slot.high {
        border-color: #f59e0b;
        background: rgba(245, 158, 11, 0.22);
      }
      .mg-mus-slot-idx {
        font-size: 10px;
        color: var(--mg-muted);
        font-weight: 700;
      }
      .mg-mus-slot-val {
        font-size: 12.5px;
        font-weight: 800;
        margin-top: 2px;
      }
      .mg-piano-wrap {
        position: relative;
        display: inline-flex;
        justify-content: center;
        padding: 8px 10px 10px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.22);
        border: 1px solid var(--mg-border);
        max-width: 100%;
        overflow-x: auto;
      }
      .mg-piano-white-row {
        position: relative;
        display: flex;
        gap: 4px;
      }
      .mg-key-white {
        width: 44px;
        height: 118px;
        border-radius: 0 0 8px 8px;
        border: 1.5px solid #94a3b8;
        background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 85%, #e2e8f0 100%);
        color: #1e293b;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        padding-bottom: 7px;
        cursor: pointer;
        font-weight: 800;
        font-size: 11px;
        box-shadow: 0 4px 0 #cbd5e1;
        transition: transform 0.08s ease, background 0.1s ease;
      }
      .mg-key-white:active, .mg-key-white.lit {
        transform: translateY(3px);
        box-shadow: 0 1px 0 #94a3b8;
        background: linear-gradient(180deg, #fef3c7 0%, #fde68a 100%);
        border-color: #d97706;
      }
      .mg-key-white.hinted {
        background: linear-gradient(180deg, #d1fae5 0%, #6ee7b7 100%);
        border-color: #059669;
      }
      .mg-key-black {
        position: absolute;
        top: 0;
        width: 28px;
        height: 72px;
        border-radius: 0 0 6px 6px;
        border: 1px solid #09090b;
        background: linear-gradient(180deg, #334155 0%, #0f172a 100%);
        color: #f8fafc;
        font-size: 9.5px;
        font-weight: 700;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        padding-bottom: 5px;
        cursor: pointer;
        z-index: 3;
        box-shadow: 0 3px 6px rgba(0, 0, 0, 0.45);
      }
      .mg-key-black:active, .mg-key-black.lit {
        background: linear-gradient(180deg, #d97706 0%, #b45309 100%);
      }
      .mg-key-black.hinted {
        background: linear-gradient(180deg, #10b981 0%, #047857 100%);
      }
      @media (max-width: 520px) {
        .mg-key-white { width: 34px; height: 100px; font-size: 10px; }
        .mg-key-black { width: 22px; height: 60px; font-size: 8.5px; }
      }
    `;
    document.head.appendChild(s);
  }

  function mount(container, ctx) {
    injectMusicStyles();
    const isEn = ctx.isEn;
    const tier = Math.max(1, Math.min(4, Number(ctx.config.tier) || 1));
    const timbre = ctx.config.timbre || (tier === 1 ? 'guqin' : (tier === 2 ? 'piano' : 'crystal'));
    const spec = TIER_SPECS[tier] || TIER_SPECS[1];

    let phraseIdx = 0;
    let recorded = [];
    let checkStates = []; // 'ok' | 'low' | 'high' | null
    let litKeyId = null;
    let hintedKeyId = null;
    let phraseWon = false;
    let allWon = false;
    let audioCtx = null;
    const timers = new Set();
    const activeNodes = new Set();

    let tipZh = '点击「▶ 聆听乐句」仔细听音高走向，再依次弹下对应琴键记录旋律！';
    let tipEn = 'Click "▶ Play Phrase" to listen closely, then tap the matching keys in order!';

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function scheduleTimer(fn, ms) {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    }

    function clearAllPlayback() {
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
      activeNodes.forEach((node) => {
        try { node.stop(); } catch (_) {}
      });
      activeNodes.clear();
    }

    function ensureAudio() {
      if (audioCtx) {
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        return audioCtx;
      }
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      return audioCtx;
    }

    function playNote(noteId, durSec = 0.52) {
      const n = NOTES[noteId];
      if (!n) return;
      litKeyId = noteId;
      updateKeyHighlight();
      scheduleTimer(() => {
        if (litKeyId === noteId) {
          litKeyId = null;
          updateKeyHighlight();
        }
      }, Math.max(180, durSec * 700));

      const ac = ensureAudio();
      if (!ac) return;

      const now = ac.currentTime;
      const gain = ac.createGain();
      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator();

      if (timbre === 'guqin') {
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(n.freq, now);
        osc2.frequency.setValueAtTime(n.freq * 2, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.28, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 1.15);
      } else if (timbre === 'flute') {
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(n.freq, now);
        osc2.frequency.setValueAtTime(n.freq * 2, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.24, now + 0.055);
        gain.gain.exponentialRampToValueAtTime(0.18, now + durSec * 0.72);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 1.1);
      } else if (timbre === 'crystal') {
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(n.freq, now);
        osc2.frequency.setValueAtTime(n.freq * 3, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.24, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 1.25);
      } else {
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(n.freq, now);
        osc2.frequency.setValueAtTime(n.freq * 2, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durSec);
      }

      const subGain = ac.createGain();
      subGain.gain.setValueAtTime(timbre === 'crystal' ? 0.14 : 0.22, now);

      osc1.connect(gain);
      osc2.connect(subGain);
      subGain.connect(gain);
      gain.connect(ac.destination);

      const stopAt = now + durSec * 1.3;
      osc1.start(now);
      osc2.start(now);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      activeNodes.add(osc1);
      activeNodes.add(osc2);
      osc1.onended = () => activeNodes.delete(osc1);
      osc2.onended = () => activeNodes.delete(osc2);
    }

    function playSequence(notesArr, stepMs, showLight = false) {
      clearAllPlayback();
      notesArr.forEach((nid, i) => {
        scheduleTimer(() => {
          if (showLight) {
            playNote(nid, (stepMs / 1000) * 0.9);
          } else {
            // Play without lighting the answer key during blind ear training!
            const n = NOTES[nid];
            const ac = ensureAudio();
            if (n && ac) {
              const now = ac.currentTime;
              const g = ac.createGain();
              const o = ac.createOscillator();
              o.type = (timbre === 'crystal' || timbre === 'flute') ? 'sine' : 'triangle';
              o.frequency.setValueAtTime(n.freq, now);
              g.gain.setValueAtTime(0.001, now);
              g.gain.exponentialRampToValueAtTime(0.26, now + 0.015);
              g.gain.exponentialRampToValueAtTime(0.001, now + (stepMs / 1000) * 0.95);
              o.connect(g);
              g.connect(ac.destination);
              o.start(now);
              o.stop(now + (stepMs / 1000));
              activeNodes.add(o);
              o.onended = () => activeNodes.delete(o);
            }
          }
        }, i * stepMs);
      });
    }

    function updateKeyHighlight() {
      root.querySelectorAll('[data-mus-key]').forEach((el) => {
        const kid = el.dataset.musKey;
        el.classList.toggle('lit', kid === litKeyId);
        el.classList.toggle('hinted', kid === hintedKeyId);
      });
    }

    function loadPhrase(idx) {
      clearAllPlayback();
      phraseIdx = idx;
      recorded = [];
      checkStates = [];
      litKeyId = null;
      hintedKeyId = null;
      phraseWon = false;
      const ph = spec.melodies[idx];
      tipZh = `请聆听「${ph.nameZh}」（共 ${ph.notes.length} 个音），试着用下方琴键把音高记下来！`;
      tipEn = `Listen to "${ph.nameEn}" (${ph.notes.length} notes) and record the matching keys below!`;
      render();
    }

    function handleKeyTap(noteId) {
      playNote(noteId, 0.45);
      hintedKeyId = null;
      if (phraseWon) return;
      const target = spec.melodies[phraseIdx].notes;
      if (recorded.length < target.length) {
        recorded.push(noteId);
        checkStates = [];
        render();
      } else {
        tipZh = '音符槽已记满！可以点「✔ 核对音高」验证，或点「⌫ 退格」修改最后一个音。';
        tipEn = 'All slots filled! Click "✔ Check Pitch" to verify, or "⌫ Undo" to adjust the last note.';
        render();
      }
    }

    function verifyRecording() {
      const target = spec.melodies[phraseIdx].notes;
      if (recorded.length < target.length) {
        tipZh = `还需要记录 ${target.length - recorded.length} 个音才能核对哦！先再听一遍乐句吧。`;
        tipEn = `Record ${target.length - recorded.length} more note(s) before checking!`;
        render();
        return;
      }

      let allMatch = true;
      let firstErrDetailZh = '';
      let firstErrDetailEn = '';
      checkStates = recorded.map((nid, idx) => {
        const exp = target[idx];
        if (nid === exp) return 'ok';
        allMatch = false;
        const diff = NOTES[nid].midi - NOTES[exp].midi;
        if (!firstErrDetailZh) {
          firstErrDetailZh = diff < 0
            ? `第 ${idx + 1} 音「${NOTES[nid].solfege}」偏低了一点，再往高音找找看！`
            : `第 ${idx + 1} 音「${NOTES[nid].solfege}」偏高了一点，再往低音找找看！`;
          firstErrDetailEn = diff < 0
            ? `Note #${idx + 1} (${nid}) is a bit too low—try a higher key!`
            : `Note #${idx + 1} (${nid}) is a bit too high—try a lower key!`;
        }
        return diff < 0 ? 'low' : 'high';
      });

      if (allMatch) {
        phraseWon = true;
        playSequence(target, 340, true);
        if (phraseIdx + 1 < spec.melodies.length) {
          tipZh = '🎶 音准完全一致！你听出了完整的旋律走向，点击「下一段乐句 →」继续！';
          tipEn = '🎶 Exact pitch match! Click "Next Phrase →" to continue!';
          render();
        } else {
          allWon = true;
          tipZh = '🎉 妙耳识清音！全部旋律记谱试炼圆满完成！';
          tipEn = '🎉 Golden ear! All melody transcription phrases mastered!';
          render();
          if (!ctx.freePlay) {
            scheduleTimer(() => {
              ctx.onWin({
                gameId: 'pitch-melody',
                tier,
                summaryZh: '完成听音辨键与旋律音高记录试炼！',
                summaryEn: 'Mastered pitch & melody ear-training trial!'
              });
            }, 600);
          }
        }
      } else {
        tipZh = `👂 很接近了！${firstErrDetailZh}`;
        tipEn = `👂 Close! ${firstErrDetailEn}`;
        render();
      }
    }

    function renderKeyboard() {
      const whiteKeys = spec.keys.filter((k) => !NOTES[k].sharp);
      const blackKeys = spec.keys.filter((k) => NOTES[k].sharp);

      // Map each sharp note to its preceding white key index for crisp positioning
      const whiteIndexByLetter = {};
      whiteKeys.forEach((wk, idx) => { whiteIndexByLetter[wk] = idx; });
      const prevNatural = { 'C#4': 'C4', 'D#4': 'D4', 'F#4': 'F4', 'G#4': 'G4', 'A#4': 'A4' };

      const whitesHtml = whiteKeys.map((kid) => {
        const n = NOTES[kid];
        const cls = ['mg-key-white', kid === litKeyId ? 'lit' : '', kid === hintedKeyId ? 'hinted' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-mus-key="${kid}">
          <span>${n.solfege}</span>
          <span style="font-size:9.5px;opacity:0.65;">${kid}</span>
        </button>`;
      }).join('');

      // White width 44px + 4px gap = 48px pitch on desktop; use percentage for mobile responsiveness!
      const totalWhites = whiteKeys.length;
      const blacksHtml = blackKeys.map((kid) => {
        const nat = prevNatural[kid];
        const wIdx = whiteIndexByLetter[nat];
        const leftPct = ((wIdx + 0.68) / totalWhites) * 100;
        const cls = ['mg-key-black', kid === litKeyId ? 'lit' : '', kid === hintedKeyId ? 'hinted' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-mus-key="${kid}" style="left:calc(${leftPct.toFixed(2)}% - 2px);">${kid}</button>`;
      }).join('');

      return `
        <div class="mg-piano-wrap">
          <div class="mg-piano-white-row">
            ${whitesHtml}
            ${blacksHtml}
          </div>
        </div>
      `;
    }

    function render() {
      const ph = spec.melodies[phraseIdx];
      const targetLen = ph.notes.length;
      const pct = Math.round(((phraseIdx + (phraseWon ? 1 : 0)) / spec.melodies.length) * 100);

      const slotsHtml = Array.from({ length: targetLen }, (_, idx) => {
        const nid = recorded[idx] || null;
        const st = checkStates[idx] || null;
        const cls = ['mg-mus-slot', nid ? 'filled' : '', st || ''].filter(Boolean).join(' ');
        const tag = st === 'ok' ? ' ✓' : (st === 'low' ? ' ↑偏低' : (st === 'high' ? ' ↓偏高' : ''));
        return `
          <div class="${cls}" data-mus-slot="${idx}">
            <div class="mg-mus-slot-idx">#${idx + 1}${tag}</div>
            <div class="mg-mus-slot-val">${nid ? NOTES[nid].solfege : '？'}</div>
          </div>
        `;
      }).join('');

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🎵 ${isEn ? spec.titleEn : spec.titleZh}</div>
          <div class="mg-badges">
            <span class="mg-badge">${isEn ? ph.nameEn : ph.nameZh}</span>
            <span class="mg-badge">${phraseIdx + 1}/${spec.melodies.length}</span>
          </div>
        </div>
        <div class="mg-progress-bar"><div class="mg-progress-fill" style="width:${pct}%"></div></div>
        <div class="mg-mentor-tip">💬 ${isEn ? tipEn : tipZh}</div>
        <div class="mg-toolbar" style="margin-top:0;margin-bottom:6px;">
          <button type="button" class="mg-btn primary" id="mg-mus-play">▶ ${isEn ? 'Play Phrase' : '聆听乐句'}</button>
          <button type="button" class="mg-btn" id="mg-mus-slow">🐢 ${isEn ? 'Slow (0.7×)' : '慢速听音'}</button>
          <button type="button" class="mg-btn" id="mg-mus-mine" ${!recorded.length ? 'disabled' : ''}>🎧 ${isEn ? 'Play Mine' : '试听我的记录'}</button>
          <button type="button" class="mg-btn" id="mg-mus-hint" ${phraseWon ? 'disabled' : ''}>💡 ${isEn ? 'Hint Note' : '提示下一音'}</button>
        </div>
        <div class="mg-mus-slots">${slotsHtml}</div>
        <div class="mg-stage-center">${renderKeyboard()}</div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn" id="mg-mus-undo" ${!recorded.length || phraseWon ? 'disabled' : ''}>⌫ ${isEn ? 'Undo' : '退格'}</button>
          <button type="button" class="mg-btn" id="mg-mus-clear" ${!recorded.length || phraseWon ? 'disabled' : ''}>🗑 ${isEn ? 'Clear' : '清空'}</button>
          <button type="button" class="mg-btn primary" id="mg-mus-check" ${phraseWon ? 'disabled' : ''}>✔ ${isEn ? 'Check Pitch' : '核对音高'}</button>
          ${phraseWon && phraseIdx + 1 < spec.melodies.length
            ? `<button type="button" class="mg-btn primary" id="mg-mus-next">${isEn ? 'Next Phrase →' : '下一段乐句 →'}</button>`
            : ''}
          ${allWon && ctx.freePlay
            ? `<button type="button" class="mg-btn primary" id="mg-mus-replay">${isEn ? 'Play Again' : '再听一遍'}</button>`
            : ''}
        </div>
      `;

      root.querySelector('#mg-mus-play')?.addEventListener('click', () => {
        playSequence(ph.notes, 480, false);
      });

      root.querySelector('#mg-mus-slow')?.addEventListener('click', () => {
        playSequence(ph.notes, 720, false);
      });

      root.querySelector('#mg-mus-mine')?.addEventListener('click', () => {
        if (recorded.length) playSequence(recorded, 460, true);
      });

      root.querySelector('#mg-mus-hint')?.addEventListener('click', () => {
        let hintIdx = recorded.findIndex((nid, i) => nid !== ph.notes[i]);
        if (hintIdx === -1) hintIdx = recorded.length;
        if (hintIdx < ph.notes.length) {
          const targetNote = ph.notes[hintIdx];
          hintedKeyId = targetNote;
          playNote(targetNote, 0.55);
          tipZh = `💡 提示：第 ${hintIdx + 1} 个音已在琴键上用绿色标出（${NOTES[targetNote].solfege}），听听它的音高吧！`;
          tipEn = `💡 Hint: Note #${hintIdx + 1} (${NOTES[targetNote].solfege}) is highlighted in green on the keyboard!`;
          ctx.onHint(tipZh, tipEn);
          render();
        }
      });

      root.querySelectorAll('[data-mus-key]').forEach((btn) => {
        btn.addEventListener('click', () => handleKeyTap(btn.dataset.musKey));
      });

      root.querySelectorAll('[data-mus-slot]').forEach((slot) => {
        slot.addEventListener('click', () => {
          const i = Number(slot.dataset.musSlot);
          if (recorded[i]) playNote(recorded[i], 0.45);
        });
      });

      root.querySelector('#mg-mus-undo')?.addEventListener('click', () => {
        if (recorded.length && !phraseWon) {
          recorded.pop();
          checkStates = [];
          render();
        }
      });

      root.querySelector('#mg-mus-clear')?.addEventListener('click', () => {
        if (!phraseWon) {
          recorded = [];
          checkStates = [];
          render();
        }
      });

      root.querySelector('#mg-mus-check')?.addEventListener('click', verifyRecording);

      root.querySelector('#mg-mus-next')?.addEventListener('click', () => {
        if (phraseIdx + 1 < spec.melodies.length) loadPhrase(phraseIdx + 1);
      });

      root.querySelector('#mg-mus-replay')?.addEventListener('click', () => {
        allWon = false;
        loadPhrase(0);
      });
    }

    loadPhrase(0);

    return {
      destroy() {
        clearAllPlayback();
        if (audioCtx && typeof audioCtx.close === 'function') {
          try { audioCtx.close(); } catch (_) {}
        }
        audioCtx = null;
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('pitch-melody', {
      title: '听音辨键 · 旋律记谱',
      titleEn: 'Pitch & Melody Ear Training',
      mount,
      _engine: { NOTES, TIER_SPECS }
    });
  }
})(window);
