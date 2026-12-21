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
    },
    5: {
      titleZh: '大师级 · 复杂半音阶长乐句记谱',
      titleEn: 'Master Tier 5 · Extended Chromatic Phrases',
      keys: ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5'],
      chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 秘境织音', nameEn: 'Phrase 1 · Arcane Weave', notes: ['C4', 'G#4', 'F#4', 'A4', 'D#4', 'E4', 'B4'] },
        { nameZh: '乐句二 · 星穹变奏', nameEn: 'Phrase 2 · Astral Variation', notes: ['D4', 'A#4', 'G4', 'C#4', 'F4', 'B4', 'C5'] },
        { nameZh: '乐句三 · 宗师回响', nameEn: 'Phrase 3 · Grand Echo', notes: ['E4', 'B4', 'G#4', 'D#4', 'F#4', 'A#4', 'G4', 'C5'] }
      ]
    }
  };

  const PENTATONIC_KEYS = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'];
  const DIATONIC_KEYS = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
  const CHROMATIC_KEYS = ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5'];

  const LEVELS_30 = [
    // ===== EASY 1-10 =====
    {
      level: 1, diff: 'easy',
      titleZh: '听音 · 低级 Lv.1 · 五声初鸣', titleEn: 'Ear Training · Easy Lv.1 · Pentatonic Intro',
      keys: PENTATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 上行三音', nameEn: 'Phrase 1 · Rising Trio', notes: ['C4', 'D4', 'E4'] },
        { nameZh: '乐句二 · 大三和弦', nameEn: 'Phrase 2 · Major Triad', notes: ['C4', 'E4', 'G4'] }
      ]
    },
    {
      level: 2, diff: 'easy',
      titleZh: '听音 · 低级 Lv.2 · 泉水叮咚', titleEn: 'Ear Training · Easy Lv.2 · Spring Ripple',
      keys: PENTATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 折返清音', nameEn: 'Phrase 1 · Gentle Arch', notes: ['E4', 'G4', 'E4'] },
        { nameZh: '乐句二 · 归巢三音', nameEn: 'Phrase 2 · Homeward Three', notes: ['G4', 'E4', 'C4'] }
      ]
    },
    {
      level: 3, diff: 'easy',
      titleZh: '听音 · 低级 Lv.3 · 高山流云', titleEn: 'Ear Training · Easy Lv.3 · Drifting Cloud',
      keys: PENTATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 羽音高翔', nameEn: 'Phrase 1 · High Sol-La-Do', notes: ['G4', 'A4', 'C5'] },
        { nameZh: '乐句二 · 五度跳进', nameEn: 'Phrase 2 · Fifth Leap', notes: ['C4', 'G4', 'A4'] }
      ]
    },
    {
      level: 4, diff: 'easy',
      titleZh: '听音 · 低级 Lv.4 · 四音竹韵', titleEn: 'Ear Training · Easy Lv.4 · Bamboo Four',
      keys: PENTATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 级进四音', nameEn: 'Phrase 1 · Stepwise Four', notes: ['C4', 'D4', 'E4', 'G4'] },
        { nameZh: '乐句二 · 桃溪回响', nameEn: 'Phrase 2 · Creek Echo', notes: ['A4', 'G4', 'E4', 'D4'] }
      ]
    },
    {
      level: 5, diff: 'easy',
      titleZh: '听音 · 低级 Lv.5 · 松风抚琴', titleEn: 'Ear Training · Easy Lv.5 · Pine Breeze',
      keys: PENTATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 云巅四音', nameEn: 'Phrase 1 · Cloud Crest', notes: ['E4', 'G4', 'A4', 'C5'] },
        { nameZh: '乐句二 · 八度遥望', nameEn: 'Phrase 2 · Octave Gaze', notes: ['C4', 'E4', 'C5', 'G4'] }
      ]
    },
    {
      level: 6, diff: 'easy',
      titleZh: '听音 · 低级 Lv.6 · 五声织锦', titleEn: 'Ear Training · Easy Lv.6 · Pentatonic Weave',
      keys: PENTATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 跃迁小曲', nameEn: 'Phrase 1 · Skipping Tune', notes: ['D4', 'G4', 'E4', 'A4'] },
        { nameZh: '乐句二 · 暮鼓归音', nameEn: 'Phrase 2 · Dusk Return', notes: ['C5', 'A4', 'E4', 'C4'] }
      ]
    },
    {
      level: 7, diff: 'easy',
      titleZh: '听音 · 低级 Lv.7 · 初识 Fa 音', titleEn: 'Ear Training · Easy Lv.7 · Meet Fa',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 四度微光', nameEn: 'Phrase 1 · Fourth Glow', notes: ['C4', 'E4', 'F4', 'G4'] },
        { nameZh: '乐句二 · 柔美下行', nameEn: 'Phrase 2 · Soft Descent', notes: ['G4', 'F4', 'E4', 'D4'] }
      ]
    },
    {
      level: 8, diff: 'easy',
      titleZh: '听音 · 低级 Lv.8 · 初识 Si 音', titleEn: 'Ear Training · Easy Lv.8 · Meet Si',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 导音上扬', nameEn: 'Phrase 1 · Leading Tone', notes: ['G4', 'A4', 'B4', 'C5'] },
        { nameZh: '乐句二 · 星梯倒影', nameEn: 'Phrase 2 · Star Ladder', notes: ['C5', 'B4', 'G4', 'E4'] }
      ]
    },
    {
      level: 9, diff: 'easy',
      titleZh: '听音 · 低级 Lv.9 · 七声白键', titleEn: 'Ear Training · Easy Lv.9 · Diatonic Four',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 明朗小调风', nameEn: 'Phrase 1 · Bright Cadence', notes: ['D4', 'F4', 'A4', 'G4'] },
        { nameZh: '乐句二 · 钟声四拍', nameEn: 'Phrase 2 · Bell Chime', notes: ['E4', 'F4', 'B4', 'C5'] }
      ]
    },
    {
      level: 10, diff: 'easy',
      titleZh: '听音 · 低级 Lv.10 · 低级结业', titleEn: 'Ear Training · Easy Lv.10 · Easy Finale',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 大跳初试', nameEn: 'Phrase 1 · Wide Step', notes: ['C4', 'F4', 'B4', 'C5'] },
        { nameZh: '乐句二 · 澄明和弦', nameEn: 'Phrase 2 · Clear Chord', notes: ['F4', 'A4', 'G4', 'C4'] }
      ]
    },

    // ===== MEDIUM 11-20 =====
    {
      level: 11, diff: 'medium',
      titleZh: '听音 · 中级 Lv.11 · 五音长句', titleEn: 'Ear Training · Medium Lv.11 · Five-Note Flow',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 晨光五步', nameEn: 'Phrase 1 · Morning Five', notes: ['C4', 'D4', 'F4', 'G4', 'E4'] },
        { nameZh: '乐句二 · 风铃转调', nameEn: 'Phrase 2 · Wind Chime', notes: ['A4', 'F4', 'E4', 'G4', 'C4'] }
      ]
    },
    {
      level: 12, diff: 'medium',
      titleZh: '听音 · 中级 Lv.12 · 六度跨越', titleEn: 'Ear Training · Medium Lv.12 · Sixth Intervals',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 飞雁六度', nameEn: 'Phrase 1 · Soaring Sixth', notes: ['C4', 'A4', 'G4', 'F4', 'E4'] },
        { nameZh: '乐句二 · 拱桥旋律', nameEn: 'Phrase 2 · Arch Melody', notes: ['D4', 'B4', 'A4', 'F4', 'G4'] }
      ]
    },
    {
      level: 13, diff: 'medium',
      titleZh: '听音 · 中级 Lv.13 · 属七色彩', titleEn: 'Ear Training · Medium Lv.13 · Dominant Color',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 四音分解', nameEn: 'Phrase 1 · Arpeggio Run', notes: ['G4', 'B4', 'D4', 'F4', 'E4'] },
        { nameZh: '乐句二 · 阶梯跃动', nameEn: 'Phrase 2 · Stepped Leap', notes: ['E4', 'C5', 'A4', 'F4', 'D4'] }
      ]
    },
    {
      level: 14, diff: 'medium',
      titleZh: '听音 · 中级 Lv.14 · 白键大师线', titleEn: 'Ear Training · Medium Lv.14 · White-Key Mastery',
      keys: DIATONIC_KEYS, chromatic: false,
      melodies: [
        { nameZh: '乐句一 · 交错七声', nameEn: 'Phrase 1 · Woven Diatonic', notes: ['B4', 'G4', 'F4', 'A4', 'C5'] },
        { nameZh: '乐句二 · 对称回旋', nameEn: 'Phrase 2 · Mirror Turn', notes: ['C4', 'G4', 'B4', 'D4', 'C5'] }
      ]
    },
    {
      level: 15, diff: 'medium',
      titleZh: '听音 · 中级 Lv.15 · 初遇 #Fa 黑键', titleEn: 'Ear Training · Medium Lv.15 · Enter F#4',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 利底亚微光', nameEn: 'Phrase 1 · Lydian Spark', notes: ['C4', 'E4', 'F#4', 'G4'] },
        { nameZh: '乐句二 · 属音半音倾', nameEn: 'Phrase 2 · Chromatic Tilt', notes: ['D4', 'F#4', 'A4', 'G4'] }
      ]
    },
    {
      level: 16, diff: 'medium',
      titleZh: '听音 · 中级 Lv.16 · 蓝调 #Re 韵', titleEn: 'Ear Training · Medium Lv.16 · Enter D#4',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 梦幻小三度', nameEn: 'Phrase 1 · Minor Third Shade', notes: ['C4', 'D#4', 'G4', 'F4'] },
        { nameZh: '乐句二 · 弦月转折', nameEn: 'Phrase 2 · Crescent Bend', notes: ['G4', 'F#4', 'D#4', 'C4'] }
      ]
    },
    {
      level: 17, diff: 'medium',
      titleZh: '听音 · 中级 Lv.17 · 降七 #La 色', titleEn: 'Ear Training · Medium Lv.17 · Enter A#4',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 混合利底亚', nameEn: 'Phrase 1 · Mixolydian Hue', notes: ['C4', 'E4', 'G4', 'A#4', 'A4'] },
        { nameZh: '乐句二 · 星澜回荡', nameEn: 'Phrase 2 · Starlit Swing', notes: ['F4', 'A#4', 'G4', 'D#4', 'C4'] }
      ]
    },
    {
      level: 18, diff: 'medium',
      titleZh: '听音 · 中级 Lv.18 · 增五 #Sol 声', titleEn: 'Ear Training · Medium Lv.18 · Enter G#4',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 异域大三和弦', nameEn: 'Phrase 1 · Radiant E Major', notes: ['E4', 'G#4', 'B4', 'A4', 'E4'] },
        { nameZh: '乐句二 · 棱镜折射', nameEn: 'Phrase 2 · Prism Refraction', notes: ['C4', 'E4', 'G#4', 'A4', 'C5'] }
      ]
    },
    {
      level: 19, diff: 'medium',
      titleZh: '听音 · 中级 Lv.19 · 极光 #Do 音', titleEn: 'Ear Training · Medium Lv.19 · Enter C#4',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 半音上潜', nameEn: 'Phrase 1 · Half-Step Rise', notes: ['C#4', 'E4', 'G#4', 'A4', 'C#4'] },
        { nameZh: '乐句二 · 暮色五音', nameEn: 'Phrase 2 · Twilight Five', notes: ['D4', 'C#4', 'F#4', 'A4', 'G4'] }
      ]
    },
    {
      level: 20, diff: 'medium',
      titleZh: '听音 · 中级 Lv.20 · 中级结业', titleEn: 'Ear Training · Medium Lv.20 · Medium Finale',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 双黑键交错', nameEn: 'Phrase 1 · Twin Sharps', notes: ['C4', 'D#4', 'F#4', 'A4', 'G4'] },
        { nameZh: '乐句二 · 五彩织音', nameEn: 'Phrase 2 · Polychrome Five', notes: ['C#4', 'F4', 'G#4', 'B4', 'C5'] }
      ]
    },

    // ===== HARD 21-30 =====
    {
      level: 21, diff: 'hard',
      titleZh: '听音 · 高级 Lv.21 · 六音半音阶', titleEn: 'Ear Training · Hard Lv.21 · Six-Note Chromatic',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 三全音飞跃', nameEn: 'Phrase 1 · Tritone Leap', notes: ['C4', 'F#4', 'A4', 'G4', 'D#4', 'C5'] },
        { nameZh: '乐句二 · 银汉波纹', nameEn: 'Phrase 2 · Galaxy Ripple', notes: ['D4', 'A4', 'G#4', 'E4', 'B4', 'C5'] }
      ]
    },
    {
      level: 22, diff: 'hard',
      titleZh: '听音 · 高级 Lv.22 · 减七和弦阵', titleEn: 'Ear Training · Hard Lv.22 · Diminished Arc',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 晶簇对称', nameEn: 'Phrase 1 · Crystal Symmetry', notes: ['C4', 'D#4', 'F#4', 'A4', 'C5', 'G#4'] },
        { nameZh: '乐句二 · 暗夜钟摆', nameEn: 'Phrase 2 · Midnight Pendulum', notes: ['C#4', 'G4', 'E4', 'A#4', 'G#4', 'D4'] }
      ]
    },
    {
      level: 23, diff: 'hard',
      titleZh: '听音 · 高级 Lv.23 · 大七度张力', titleEn: 'Ear Training · Hard Lv.23 · Major Seventh',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 悬月七度', nameEn: 'Phrase 1 · Moonlit Seventh', notes: ['C4', 'B4', 'G#4', 'F4', 'C#4', 'E4'] },
        { nameZh: '乐句二 · 虹桥交响', nameEn: 'Phrase 2 · Rainbow Bridge', notes: ['D#4', 'A#4', 'F#4', 'B4', 'G4', 'C5'] }
      ]
    },
    {
      level: 24, diff: 'hard',
      titleZh: '听音 · 高级 Lv.24 · 全音阶迷宫', titleEn: 'Ear Training · Hard Lv.24 · Whole-Tone Maze',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 漂浮全音阶', nameEn: 'Phrase 1 · Whole-Tone Drift', notes: ['C4', 'D4', 'E4', 'F#4', 'G#4', 'A#4'] },
        { nameZh: '乐句二 · 幻影半音梯', nameEn: 'Phrase 2 · Mirage Steps', notes: ['C#4', 'D#4', 'F4', 'G4', 'A4', 'B4'] }
      ]
    },
    {
      level: 25, diff: 'hard',
      titleZh: '听音 · 高级 Lv.25 · 七音星穹曲', titleEn: 'Ear Training · Hard Lv.25 · Seven-Note Astral',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 晶穹交响', nameEn: 'Phrase 1 · Crystal Finale', notes: ['C4', 'E4', 'A#4', 'A4', 'F#4', 'G4', 'C5'] },
        { nameZh: '乐句二 · 秘境织音', nameEn: 'Phrase 2 · Arcane Weave', notes: ['C4', 'G#4', 'F#4', 'A4', 'D#4', 'E4', 'B4'] }
      ]
    },
    {
      level: 26, diff: 'hard',
      titleZh: '听音 · 高级 Lv.26 · 远距音程跳', titleEn: 'Ear Training · Hard Lv.26 · Wide Chromatic Jumps',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 苍穹折翼', nameEn: 'Phrase 1 · Skyward Zigzag', notes: ['D4', 'A#4', 'G4', 'C#4', 'F4', 'B4', 'C5'] },
        { nameZh: '乐句二 · 双子星脉冲', nameEn: 'Phrase 2 · Binary Pulse', notes: ['C#4', 'B4', 'D#4', 'A4', 'F#4', 'C5', 'G4'] }
      ]
    },
    {
      level: 27, diff: 'hard',
      titleZh: '听音 · 高级 Lv.27 · 十二律流转', titleEn: 'Ear Training · Hard Lv.27 · Chromatic Spiral',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 螺旋上升', nameEn: 'Phrase 1 · Chromatic Helix', notes: ['C4', 'C#4', 'F4', 'F#4', 'A#4', 'B4', 'G4'] },
        { nameZh: '乐句二 · 极昼回响', nameEn: 'Phrase 2 · Solstice Echo', notes: ['C5', 'G#4', 'E4', 'D#4', 'A4', 'C#4', 'D4'] }
      ]
    },
    {
      level: 28, diff: 'hard',
      titleZh: '听音 · 高级 Lv.28 · 霓虹协奏曲', titleEn: 'Ear Training · Hard Lv.28 · Neon Concerto',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 赛博夜曲', nameEn: 'Phrase 1 · Cyber Nocturne', notes: ['E4', 'A#4', 'D#4', 'G#4', 'C#4', 'F#4', 'B4'] },
        { nameZh: '乐句二 · 逆光变奏', nameEn: 'Phrase 2 · Backlit Theme', notes: ['F#4', 'C4', 'G#4', 'D4', 'A#4', 'E4', 'C5'] }
      ]
    },
    {
      level: 29, diff: 'hard',
      titleZh: '听音 · 高级 Lv.29 · 八音交响段', titleEn: 'Ear Training · Hard Lv.29 · Eight-Note Symphony',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 宗师长卷', nameEn: 'Phrase 1 · Master Scroll', notes: ['E4', 'B4', 'G#4', 'D#4', 'F#4', 'A#4', 'G4', 'C5'] },
        { nameZh: '乐句二 · 星海潮汐', nameEn: 'Phrase 2 · Astral Tide', notes: ['C4', 'G4', 'F#4', 'D#4', 'A#4', 'A4', 'C#4', 'E4'] }
      ]
    },
    {
      level: 30, diff: 'hard',
      titleZh: '听音 · 高级 Lv.30 · 绝对音感大考', titleEn: 'Ear Training · Hard Lv.30 · Grand Finale',
      keys: CHROMATIC_KEYS, chromatic: true,
      melodies: [
        { nameZh: '乐句一 · 七彩华章', nameEn: 'Phrase 1 · Prismatic Cadenza', notes: ['C#4', 'A4', 'D#4', 'B4', 'F4', 'G#4', 'F#4', 'C5'] },
        { nameZh: '乐句二 · 天籁终曲', nameEn: 'Phrase 2 · Celestial Finale', notes: ['C5', 'D#4', 'A#4', 'E4', 'G#4', 'C#4', 'F#4', 'C4'] }
      ]
    }
  ];

  function createNoiseBuffer(ac) {
    const sampleRate = ac.sampleRate || 44100;
    const len = Math.max(1, Math.floor(sampleRate * 1.0));
    const buf = ac.createBuffer(1, len, sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function synthesizeInstrumentNote(ac, timbre, freq, durSec, activeNodes, getNoiseBuf) {
    const now = ac.currentTime;
    const dur = Math.max(0.22, Number(durSec) || 0.5);
    const registerNode = (node) => {
      if (!activeNodes) return;
      activeNodes.add(node);
      node.onended = () => activeNodes.delete(node);
    };

    if (timbre === 'guqin') {
      // Plucked silk string + woody body resonance + subtle onset slide & vibrato
      const master = ac.createGain();
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(1.8, now);
      filter.frequency.setValueAtTime(Math.min(2600, freq * 5), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), now + dur * 1.1);

      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.30, now + 0.010);
      master.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.45);

      filter.connect(master);
      master.connect(ac.destination);

      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(4.4, now);
      lfoGain.gain.setValueAtTime(2.2, now);
      lfo.connect(lfoGain);

      const layers = [
        { type: 'triangle', ratio: 1, gain: 0.65, slide: true, vibrato: true },
        { type: 'sine',     ratio: 2, gain: 0.32, slide: false, vibrato: false },
        { type: 'sine',     ratio: 3, gain: 0.11, slide: false, vibrato: false }
      ];
      const stopAt = now + dur * 1.5;
      for (const l of layers) {
        const osc = ac.createOscillator();
        const lg = ac.createGain();
        osc.type = l.type;
        if (l.slide) {
          osc.frequency.setValueAtTime(freq * 0.982, now);
          osc.frequency.exponentialRampToValueAtTime(freq, now + 0.038);
        } else {
          osc.frequency.setValueAtTime(freq * l.ratio, now);
        }
        if (l.vibrato) lfoGain.connect(osc.frequency);
        lg.gain.setValueAtTime(l.gain, now);
        osc.connect(lg);
        lg.connect(filter);
        osc.start(now);
        osc.stop(stopAt);
        registerNode(osc);
      }
      lfo.start(now);
      lfo.stop(stopAt);
      registerNode(lfo);
      return;
    }

    if (timbre === 'flute') {
      // Airy bamboo flute: soft wind swell, sustained body, delayed vibrato, bandpass breath chiff
      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.24, now + 0.075);
      master.gain.setValueAtTime(0.21, now + Math.min(0.14, dur * 0.35));
      master.gain.setValueAtTime(0.20, now + dur * 0.82);
      master.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.05);
      master.connect(ac.destination);

      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.6, now);
      lfoGain.gain.setValueAtTime(0.0001, now);
      lfoGain.gain.setValueAtTime(0.0001, now + 0.08);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.009, now + Math.min(0.22, dur * 0.6));
      lfo.connect(lfoGain);

      const stopAt = now + dur * 1.1;
      for (const l of [
        { ratio: 1, gain: 0.78, vib: true },
        { ratio: 2, gain: 0.16, vib: false },
        { ratio: 3, gain: 0.04, vib: false }
      ]) {
        const osc = ac.createOscillator();
        const lg = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * l.ratio, now);
        if (l.vib) lfoGain.connect(osc.frequency);
        lg.gain.setValueAtTime(l.gain, now);
        osc.connect(lg);
        lg.connect(master);
        osc.start(now);
        osc.stop(stopAt);
        registerNode(osc);
      }
      lfo.start(now);
      lfo.stop(stopAt);
      registerNode(lfo);

      // Breath air noise layer
      const nBuf = getNoiseBuf ? getNoiseBuf() : null;
      if (nBuf && typeof ac.createBufferSource === 'function') {
        const src = ac.createBufferSource();
        src.buffer = nBuf;
        src.loop = true;
        const bp = ac.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(freq * 2.1, now);
        bp.Q.setValueAtTime(3.2, now);
        const ng = ac.createGain();
        ng.gain.setValueAtTime(0.06, now);
        ng.gain.exponentialRampToValueAtTime(0.028, now + 0.12);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(master);
        src.start(now);
        src.stop(stopAt);
        registerNode(src);
      }
      return;
    }

    if (timbre === 'crystal') {
      // Shimmering glass bell / celesta: crisp tap, inharmonic overtones, highshelf sparkle, long ring
      const master = ac.createGain();
      const shelf = ac.createBiquadFilter();
      shelf.type = 'highshelf';
      shelf.frequency.setValueAtTime(1800, now);
      shelf.gain.setValueAtTime(4.0, now);

      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.26, now + 0.003);
      master.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.75);

      shelf.connect(master);
      master.connect(ac.destination);

      const stopAt = now + dur * 1.8;
      for (const l of [
        { ratio: 1.0,   gain: 0.58 },
        { ratio: 2.0,   gain: 0.26 },
        { ratio: 3.015, gain: 0.20 },
        { ratio: 5.04,  gain: 0.11 },
        { ratio: 6.98,  gain: 0.05 }
      ]) {
        const osc = ac.createOscillator();
        const lg = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * l.ratio, now);
        lg.gain.setValueAtTime(l.gain, now);
        osc.connect(lg);
        lg.connect(shelf);
        osc.start(now);
        osc.stop(stopAt);
        registerNode(osc);
      }
      return;
    }

    // 'piano' (default): Hammered grand piano (hammer noise burst + bright unison harmonics + ADSR)
    const master = ac.createGain();
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(5200, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + dur * 0.85);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.32, now + 0.004);
    master.gain.exponentialRampToValueAtTime(0.16, now + Math.min(0.11, dur * 0.4));
    master.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.2);

    filter.connect(master);
    master.connect(ac.destination);

    const stopAt = now + dur * 1.25;
    for (const l of [
      { type: 'sawtooth', ratio: 1, detune: 0,   gain: 0.22 },
      { type: 'triangle', ratio: 1, detune: 1.6, gain: 0.48 },
      { type: 'sine',     ratio: 2, detune: 0,   gain: 0.38 },
      { type: 'sine',     ratio: 3, detune: 0,   gain: 0.18 },
      { type: 'sine',     ratio: 4, detune: 0,   gain: 0.08 }
    ]) {
      const osc = ac.createOscillator();
      const lg = ac.createGain();
      osc.type = l.type;
      osc.frequency.setValueAtTime(freq * l.ratio, now);
      if (l.detune && osc.detune) osc.detune.setValueAtTime(l.detune, now);
      lg.gain.setValueAtTime(l.gain, now);
      osc.connect(lg);
      lg.connect(filter);
      osc.start(now);
      osc.stop(stopAt);
      registerNode(osc);
    }

    const nBuf = getNoiseBuf ? getNoiseBuf() : null;
    if (nBuf && typeof ac.createBufferSource === 'function') {
      const hSrc = ac.createBufferSource();
      hSrc.buffer = nBuf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200, now);
      bp.Q.setValueAtTime(1.2, now);
      const hg = ac.createGain();
      hg.gain.setValueAtTime(0.14, now);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      hSrc.connect(bp);
      bp.connect(hg);
      hg.connect(ac.destination);
      hSrc.start(now);
      hSrc.stop(now + 0.03);
      registerNode(hSrc);
    }
  }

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
        white-space: nowrap;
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
    const reqLevel = Math.max(0, Math.min(LEVELS_30.length, Math.floor(Number(ctx.config.level) || 0)));
    const tier = Math.max(1, Math.min(5, Number(ctx.config.tier) || 1));
    const timbre = ctx.config.timbre || (tier === 1 ? 'guqin' : (tier === 2 ? 'piano' : 'crystal'));
    const spec = reqLevel > 0 ? LEVELS_30[reqLevel - 1] : (TIER_SPECS[tier] || TIER_SPECS[1]);

    let phraseIdx = 0;
    let recorded = [];
    let checkStates = []; // 'ok' | 'low' | 'high' | null
    let litKeyId = null;
    let hintedKeyId = null;
    let phraseWon = false;
    let allWon = false;
    let audioCtx = null;
    let noiseBuffer = null;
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

    function getNoiseBuffer(ac) {
      if (!noiseBuffer && ac && typeof ac.createBuffer === 'function') {
        noiseBuffer = createNoiseBuffer(ac);
      }
      return noiseBuffer;
    }

    function playNote(noteId, durSec = 0.52, lightKey = true) {
      const n = NOTES[noteId];
      if (!n) return;
      if (lightKey) {
        litKeyId = noteId;
        updateKeyHighlight();
        scheduleTimer(() => {
          if (litKeyId === noteId) {
            litKeyId = null;
            updateKeyHighlight();
          }
        }, Math.max(180, durSec * 700));
      }

      const ac = ensureAudio();
      if (!ac) return;
      synthesizeInstrumentNote(ac, timbre, n.freq, durSec, activeNodes, () => getNoiseBuffer(ac));
    }

    function playSequence(notesArr, stepMs, showLight = false) {
      clearAllPlayback();
      notesArr.forEach((nid, i) => {
        scheduleTimer(() => {
          playNote(nid, (stepMs / 1000) * 0.9, showLight);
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
                level: reqLevel || undefined,
                summaryZh: `完成${reqLevel ? `第 ${reqLevel} 关` : ''}听音辨键与旋律音高记录试炼！`,
                summaryEn: `Mastered ${reqLevel ? `Lv.${reqLevel} ` : ''}pitch & melody ear-training trial!`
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
        const tag = st === 'ok'
          ? ' ✓'
          : (st === 'low'
            ? (isEn ? ' ↑Too Low' : ' ↑偏低')
            : (st === 'high' ? (isEn ? ' ↓Too High' : ' ↓偏高') : ''));
        return `
          <div class="${cls}" data-mus-slot="${idx}">
            <div class="mg-mus-slot-idx">#${idx + 1}${tag}</div>
            <div class="mg-mus-slot-val">${nid ? NOTES[nid].solfege : (isEn ? '?' : '？')}</div>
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
      _engine: { NOTES, TIER_SPECS, LEVELS_30, createNoiseBuffer, synthesizeInstrumentNote }
    });
  }
})(window);
