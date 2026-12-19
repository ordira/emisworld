(function (global) {
  'use strict';

  const ENABLED_KEY = 'amys_world_bgm_enabled_v1';
  const VOLUME_KEY = 'amys_world_bgm_vol_v1';

  const NOTE_HZ = {
    C2: 65.41, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, D6: 1174.66
  };

  function hz(n) {
    return NOTE_HZ[n] || 0;
  }

  // Five distinct, handcrafted procedural multi-voice loops:
  // audioSrc = daylight music; optional moodAudioSrc[mood] uses canonical mood keys ('sunset', 'night'), falling back to audioSrc (daylight music).
  // - atlas: Magical Storybook Waltz (3/4, D Major, celesta + harp + warm strings)
  // - ghibli-valley: Pastoral Wind Breeze (4/4, F Major, wooden flute + harp/piano + soft bass)
  // - taohuagu: Xianxia Pentatonic Elegance (4/4, G Pentatonic, guzheng + dizi flute + airy pad)
  // - battle-normal: Adventurer Clash (4/4, 136 BPM, A Minor/Dorian, rhythmic bass + heroic lead + groove drums)
  // - battle-boss: Epic Boss Crusade (4/4, 148 BPM, D Minor/Phrygian, taiko drums + dark strings + heroic horn lead)

  // Canonical BGM moods: 'daylight' | 'sunset' | 'night'. Scene-specific mood keys map here.
  const MOOD_ALIASES = {
    daylight: 'daylight', day: 'daylight', summer: 'daylight', morning: 'daylight', sunflower: 'daylight', dawn: 'daylight',
    noon: 'daylight', sunset: 'sunset', golden: 'sunset', twilight: 'sunset', dusk: 'sunset',
    night: 'night', starry: 'night'
  };
  function normalizeMood(m) {
    const k = typeof m === 'string' ? m.trim().toLowerCase() : '';
    return MOOD_ALIASES[k] || (k || 'daylight');
  }

  const TRACKS = {
    atlas: {
      id: 'atlas',
      nameZh: '奇幻卷轴 · 魔法圆舞曲',
      nameEn: 'Atlas · Storybook Waltz',
      audioSrc: 'assets/bgm/parchmentScroll.mp3',
      bpm: 96,
      subdiv: 2, // 8th notes -> 24 steps = 4 bars of 3/4 waltz
      steps: 24,
      leadVoice: 'bell',
      arpVoice: 'pluck',
      padVoice: 'pad',
      // 4 bars of 3/4 (6 eighths per bar): D -> A/C# -> Bm -> G
      melody: [
        'Fs5', null, 'A5', 'D6', 'A5', null,
        'E5', null, 'Cs5', 'A4', null, 'E5',
        'D5', null, 'Fs5', 'B5', 'A5', 'Fs5',
        'G5', null, 'E5', 'D5', null, null
      ],
      arp: [
        'D3', 'A3', 'D4', 'Fs4', 'A3', 'D4',
        'Cs3', 'A3', 'E4', 'A3', 'Cs4', 'E4',
        'B2', 'Fs3', 'D4', 'Fs3', 'B3', 'D4',
        'G2', 'D3', 'B3', 'D4', 'G3', 'B3'
      ],
      bass: [
        'D2', null, null, null, null, null,
        'Cs3', null, null, null, null, null,
        'B2', null, null, null, null, null,
        'G2', null, null, null, null, null
      ],
      pads: {
        0:  ['D4', 'Fs4', 'A4'],
        6:  ['Cs4', 'E4', 'A4'],
        12: ['B3', 'D4', 'Fs4'],
        18: ['G3', 'B3', 'D4']
      },
      drums: [
        'hat', null, 'hat', null, 'hat', null,
        'hat', null, 'hat', null, 'hat', null,
        'hat', null, 'hat', null, 'hat', null,
        'hat', null, 'hat', null, 'hat', null
      ]
    },
    'ghibli-valley': {
      id: 'ghibli-valley',
      nameZh: '风之河谷 · 牧笛微风',
      nameEn: 'Wind Valley · Pastoral Breeze',
      audioSrc: 'assets/bgm/Valley of the Wind -trimmed.mp3',
      bpm: 104,
      subdiv: 2, // 8th notes -> 32 steps = 4 bars of 4/4
      steps: 32,
      leadVoice: 'flute',
      arpVoice: 'pluck',
      padVoice: 'pad',
      // F -> C -> Dm -> Bb lyrical Ghibli-inspired pastoral air
      melody: [
        'C5', null, 'F5', 'G5', 'A5', null, 'G5', 'F5',
        'E5', null, 'C5', 'D5', 'E5', null, null, null,
        'D5', null, 'F5', 'A5', 'G5', null, 'F5', 'D5',
        'Bb4', null, 'D5', 'F5', 'G5', null, 'E5', null
      ],
      arp: [
        'F3', 'C4', 'A4', 'C4', 'F3', 'C4', 'A4', 'C4',
        'C3', 'G3', 'E4', 'G3', 'C3', 'G3', 'E4', 'G3',
        'D3', 'A3', 'F4', 'A3', 'D3', 'A3', 'F4', 'A3',
        'Bb2', 'F3', 'D4', 'C3', 'G3', 'E4', 'C4', 'G3'
      ],
      bass: [
        'F2', null, null, null, 'C3', null, null, null,
        'C2', null, null, null, 'G2', null, null, null,
        'D2', null, null, null, 'A2', null, null, null,
        'Bb2', null, null, null, 'C3', null, null, null
      ],
      pads: {
        0:  ['F3', 'A3', 'C4'],
        8:  ['E3', 'G3', 'C4'],
        16: ['D3', 'F3', 'A3'],
        24: ['D3', 'F3', 'Bb3']
      },
      drums: [
        'kick', null, null, null, 'hat', null, null, null,
        'kick', null, null, null, 'hat', null, 'hat', null,
        'kick', null, null, null, 'hat', null, null, null,
        'kick', null, null, null, 'hat', null, 'hat', null
      ]
    },
    taohuagu: {
      id: 'taohuagu',
      nameZh: '十里桃花 · 古筝笛韵',
      nameEn: 'Peach Valley · Guzheng & Dizi',
      audioSrc: 'assets/bgm/Peach Blossom Valley.mp3',
      moodAudioSrc: { sunset: 'assets/bgm/Peach Valley-sunset.mp3' },
      bpm: 86,
      subdiv: 2, // 8th notes -> 32 steps = 4 bars of 4/4 in G Major Pentatonic (G A B D E)
      steps: 32,
      leadVoice: 'dizi',
      arpVoice: 'guzheng',
      padVoice: 'pad',
      melody: [
        'D5', null, 'E5', 'G5', 'A5', null, 'G5', 'E5',
        'D5', null, 'B4', 'D5', 'E5', null, null, null,
        'B4', null, 'D5', 'E5', 'G5', null, 'A5', 'B5',
        'A5', 'G5', 'E5', 'D5', 'G5', null, null, null
      ],
      arp: [
        'G3', 'B3', 'D4', 'G4', 'A4', 'D4', 'B3', 'D4',
        'E3', 'B3', 'E4', 'G4', 'B4', 'G4', 'E4', 'B3',
        'C3', 'G3', 'D4', 'E4', 'G4', 'E4', 'D4', 'G3',
        'D3', 'A3', 'D4', 'G4', 'D4', 'A3', 'G3', 'D3'
      ],
      bass: [
        'G2', null, null, null, null, null, 'D3', null,
        'E2', null, null, null, null, null, 'B2', null,
        'C3', null, null, null, null, null, 'G2', null,
        'D2', null, null, null, 'G2', null, null, null
      ],
      pads: {
        0:  ['G3', 'B3', 'D4'],
        8:  ['E3', 'G3', 'B3'],
        16: ['C4', 'E4', 'G4'],
        24: ['D4', 'G4', 'A4']
      },
      drums: [
        null, null, null, 'rim', null, null, 'rim', null,
        null, null, null, null, 'rim', null, null, null,
        null, null, null, 'rim', null, null, 'rim', null,
        null, null, null, null, 'rim', null, 'rim', null
      ]
    },
    'dragon-masters-world': {
      id: 'dragon-masters-world',
      nameZh: '驯龙大师 · 虹瀑晨曦',
      nameEn: 'Dragon Masters · Rainbow Waterfall',
      audioSrc: 'assets/bgm/DragonMaster-Sunlight on the Rainbow Waterfall.mp3',
      moodAudioSrc: { sunset: 'assets/bgm/DragonMaster-Twilight Over the Valley-sunset.mp3' },
      bpm: 108,
      subdiv: 2,
      steps: 32,
      leadVoice: 'flute',
      arpVoice: 'pluck',
      padVoice: 'pad',
      melody: [
        'D5', null, 'Fs5', 'A5', 'B5', null, 'A5', 'Fs5',
        'G5', null, 'E5', 'Fs5', 'D5', null, null, null,
        'D5', null, 'G5', 'B5', 'A5', null, 'Fs5', 'E5',
        'Fs5', null, 'A5', 'D6', 'A5', null, null, null
      ],
      arp: [
        'D3', 'A3', 'Fs4', 'A3', 'D3', 'A3', 'Fs4', 'A3',
        'G3', 'D4', 'B4', 'D4', 'A3', 'E4', 'A4', 'E4',
        'B2', 'Fs3', 'D4', 'Fs3', 'G2', 'D3', 'B3', 'D3',
        'A2', 'E3', 'Cs4', 'E3', 'D3', 'A3', 'Fs4', 'A3'
      ],
      bass: [
        'D2', null, null, null, 'A2', null, null, null,
        'G2', null, null, null, 'A2', null, null, null,
        'B2', null, null, null, 'G2', null, null, null,
        'A2', null, null, null, 'D2', null, null, null
      ],
      pads: {
        0:  ['D3', 'Fs3', 'A3'],
        8:  ['G3', 'B3', 'D4'],
        16: ['B3', 'D4', 'Fs4'],
        24: ['A3', 'Cs4', 'E4']
      },
      drums: [
        'kick', null, null, null, 'hat', null, 'hat', null,
        'kick', null, null, null, 'hat', null, 'rim', null,
        'kick', null, null, null, 'hat', null, 'hat', null,
        'kick', null, null, null, 'hat', null, 'rim', null
      ]
    },
    'van-gogh-world': {
      id: 'van-gogh-world',
      nameZh: '梵高星空 · 星夜圆舞曲',
      nameEn: 'Van Gogh Town · Starry Waltz',
      audioSrc: 'assets/bgm/VangoghTown.mp3',
      moodAudioSrc: { sunset: 'assets/bgm/VangoghTown-sunset.mp3' },
      bpm: 92,
      subdiv: 2,
      steps: 24,
      leadVoice: 'bell',
      arpVoice: 'pluck',
      padVoice: 'pad',
      melody: [
        'E5', null, 'G5', 'B5', 'A5', null,
        'G5', null, 'E5', 'D5', null, 'E5',
        'C5', null, 'E5', 'G5', 'Fs5', 'D5',
        'E5', null, 'B4', 'E5', null, null
      ],
      arp: [
        'E3', 'B3', 'G4', 'B3', 'E4', 'B3',
        'D3', 'A3', 'Fs4', 'A3', 'D4', 'A3',
        'C3', 'G3', 'E4', 'G3', 'B2', 'Fs3',
        'E3', 'B3', 'E4', 'B3', 'G3', 'B3'
      ],
      bass: [
        'E2', null, null, null, null, null,
        'D2', null, null, null, null, null,
        'C2', null, null, null, 'B2', null,
        'E2', null, null, null, null, null
      ],
      pads: {
        0:  ['E3', 'G3', 'B3'],
        6:  ['D3', 'Fs3', 'A3'],
        12: ['C3', 'E3', 'G3'],
        18: ['E3', 'G3', 'B3']
      },
      drums: [
        'hat', null, 'hat', null, 'hat', null,
        'hat', null, 'hat', null, 'hat', null,
        'hat', null, 'hat', null, 'hat', null,
        'hat', null, 'hat', null, 'hat', null
      ]
    },
    'qingming-shanghe-tu': {
      id: 'qingming-shanghe-tu',
      nameZh: '清明上河图 · 汴京虹桥集市',
      nameEn: 'Qingming Scroll · River Market',
      audioSrc: 'assets/bgm/SongDynastyRiverMarket.mp3',
      moodAudioSrc: { sunset: 'assets/bgm/SongDynasty Lantern Light on the River - sunset.mp3' },
      bpm: 88,
      subdiv: 2,
      steps: 32,
      leadVoice: 'dizi',
      arpVoice: 'guzheng',
      padVoice: 'pad',
      melody: [
        'D5', null, 'F5', 'G5', 'A5', null, 'G5', 'F5',
        'D5', null, 'C5', 'D5', 'F5', null, null, null,
        'A5', null, 'C6', 'A5', 'G5', null, 'F5', 'D5',
        'C5', null, 'D5', 'F5', 'D5', null, null, null
      ],
      arp: [
        'D3', 'A3', 'D4', 'F4', 'A4', 'F4', 'D4', 'A3',
        'C3', 'G3', 'C4', 'F4', 'G4', 'F4', 'C4', 'G3',
        'Bb2', 'F3', 'Bb3', 'D4', 'F4', 'D4', 'Bb3', 'F3',
        'A2', 'E3', 'A3', 'D4', 'A3', 'F3', 'D3', 'A2'
      ],
      bass: [
        'D2', null, null, null, null, null, 'A2', null,
        'C2', null, null, null, null, null, 'G2', null,
        'Bb2', null, null, null, null, null, 'F2', null,
        'A2', null, null, null, 'D2', null, null, null
      ],
      pads: {
        0:  ['D3', 'F3', 'A3'],
        8:  ['C3', 'F3', 'G3'],
        16: ['Bb3', 'D4', 'F4'],
        24: ['A3', 'D4', 'E4']
      },
      drums: [
        null, null, null, 'rim', null, null, 'rim', null,
        null, null, null, null, 'rim', null, null, null,
        null, null, null, 'rim', null, null, 'rim', null,
        null, null, null, null, 'rim', null, 'rim', null
      ]
    },
    'candy-clay-world': {
      id: 'candy-clay-world',
      nameZh: '彩泥糖果 · 马卡龙乐园',
      nameEn: 'Candy Clay · Macaron Waltz',
      audioSrc: 'assets/bgm/MacaronCandy.mp3',
      bpm: 112,
      subdiv: 2,
      steps: 32,
      leadVoice: 'bell',
      arpVoice: 'pluck',
      padVoice: 'pad',
      melody: [
        'C5', null, 'E5', 'G5', 'A5', null, 'G5', 'E5',
        'F5', null, 'D5', 'B4', 'C5', null, null, null,
        'G5', null, 'E5', 'C5', 'D5', null, 'F5', 'A5',
        'G5', null, 'D5', 'E5', 'C5', null, null, null
      ],
      arp: [
        'C3', 'G3', 'E4', 'G3', 'C3', 'G3', 'E4', 'G3',
        'F3', 'C4', 'A4', 'C4', 'G3', 'D4', 'B4', 'D4',
        'A3', 'E4', 'C5', 'E4', 'F3', 'C4', 'A4', 'C4',
        'G3', 'D4', 'B4', 'D4', 'C3', 'G3', 'E4', 'G3'
      ],
      bass: [
        'C2', null, null, null, 'G2', null, null, null,
        'F2', null, null, null, 'G2', null, null, null,
        'A2', null, null, null, 'F2', null, null, null,
        'G2', null, null, null, 'C2', null, null, null
      ],
      pads: {
        0:  ['C4', 'E4', 'G4'],
        8:  ['F3', 'A3', 'C4'],
        16: ['A3', 'C4', 'E4'],
        24: ['G3', 'B3', 'D4']
      },
      drums: [
        'hat', null, 'rim', null, 'hat', null, 'rim', null,
        'hat', null, 'rim', null, 'hat', null, 'hat', null,
        'hat', null, 'rim', null, 'hat', null, 'rim', null,
        'hat', null, 'rim', null, 'hat', null, 'hat', null
      ]
    },
    'oriental-cyberpunk-world': {
      id: 'oriental-cyberpunk-world',
      nameZh: '东方赛博 · 霓虹夜城',
      nameEn: 'Oriental Cyberpunk · Neon City',
      audioSrc: 'assets/bgm/OrientalCyberCity.mp3',
      bpm: 118,
      subdiv: 2,
      steps: 32,
      leadVoice: 'brass',
      arpVoice: 'pluck',
      padVoice: 'pad',
      melody: [
        'E5', null, 'G5', 'A5', 'B5', null, 'A5', 'G5',
        'E5', null, 'D5', 'B4', 'D5', null, null, null,
        'E5', null, 'G5', 'B5', 'D6', null, 'B5', 'A5',
        'G5', null, 'E5', 'D5', 'E5', null, null, null,
      ],
      arp: [
        'E3', 'B3', 'E4', 'B3', 'E3', 'B3', 'E4', 'B3',
        'D3', 'A3', 'D4', 'A3', 'B2', 'G3', 'B3', 'G3',
        'E3', 'B3', 'E4', 'B3', 'G3', 'D4', 'G4', 'D4',
        'A3', 'E4', 'A4', 'E4', 'E3', 'B3', 'E4', 'B3'
      ],
      bass: [
        'E2', 'E2', null, 'E2', 'E2', null, 'B1', null,
        'D2', 'D2', null, 'D2', 'B1', null, 'D2', null,
        'E2', 'E2', null, 'E2', 'G2', null, 'A2', null,
        'B2', null, 'D2', null, 'E2', 'E2', null, null,
      ],
      pads: {
        0:  ['E3', 'G3', 'B3'],
        8:  ['D3', 'G3', 'A3'],
        16: ['E3', 'G3', 'B3'],
        24: ['A3', 'D4', 'E4']
      },
      drums: [
        'kick', 'hat', 'snare', 'hat', 'kick', null, 'snare', 'hat',
        'kick', 'hat', 'snare', 'hat', 'kick', 'hat', 'snare', 'rim',
        'kick', 'hat', 'snare', 'hat', 'kick', null, 'snare', 'hat',
        'kick', 'hat', 'snare', 'hat', 'kick', 'hat', 'snare', 'hat'
      ]
    },
    'battle-normal': {
      id: 'battle-normal',
      nameZh: '冒险战场 · 勇者交锋',
      nameEn: 'Battle · Adventurer Clash',
      audioSrc: 'assets/bgm/Battle Theme.mp3',
      bpm: 136,
      subdiv: 2, // 8th notes -> 32 steps = 4 bars in A Minor / Dorian
      steps: 32,
      leadVoice: 'brass',
      arpVoice: 'pluck',
      padVoice: 'pad',
      melody: [
        'A4', null, 'C5', 'E5', 'A5', null, 'G5', 'E5',
        'D5', null, 'E5', 'C5', 'D5', 'B4', 'G4', null,
        'A4', null, 'C5', 'E5', 'G5', 'E5', 'A5', null,
        'B5', null, 'G5', 'E5', 'A5', null, null, null
      ],
      arp: [
        'A3', 'E4', 'C4', 'E4', 'A3', 'E4', 'C4', 'E4',
        'G3', 'D4', 'B3', 'D4', 'F3', 'C4', 'G3', 'D4',
        'A3', 'E4', 'C4', 'E4', 'C4', 'G4', 'E4', 'G4',
        'D4', 'A4', 'E4', 'B4', 'A3', 'E4', 'A4', null
      ],
      bass: [
        'A2', 'A2', null, 'A2', 'A2', null, 'E2', 'G2',
        'G2', 'G2', null, 'G2', 'F2', 'F2', 'G2', null,
        'A2', 'A2', null, 'A2', 'C3', null, 'G2', null,
        'D3', null, 'E3', null, 'A2', 'A2', null, null
      ],
      pads: {
        0:  ['A3', 'C4', 'E4'],
        8:  ['G3', 'B3', 'D4'],
        16: ['A3', 'C4', 'E4'],
        24: ['D3', 'F3', 'A3']
      },
      drums: [
        'kick', 'hat', 'snare', 'hat', 'kick', 'kick', 'snare', 'hat',
        'kick', 'hat', 'snare', 'hat', 'kick', 'hat', 'snare', 'rim',
        'kick', 'hat', 'snare', 'hat', 'kick', 'kick', 'snare', 'hat',
        'kick', 'hat', 'snare', 'snare', 'kick', 'hat', 'kick', null
      ]
    },
    'battle-boss': {
      id: 'battle-boss',
      nameZh: '首领决战 · 史诗讨伐',
      nameEn: 'Boss Battle · Epic Clash',
      audioSrc: 'assets/bgm/Battle Theme.mp3',
      bpm: 148,
      subdiv: 2, // 8th notes -> 32 steps = 4 bars in D Minor / Phrygian dramatic drive
      steps: 32,
      leadVoice: 'bossLead',
      arpVoice: 'strings',
      padVoice: 'pad',
      melody: [
        'D5', null, 'F5', 'E5', 'D5', 'A4', 'Bb4', 'C5',
        'D5', null, 'G5', 'F5', 'E5', null, 'Cs5', null,
        'D5', null, 'A5', 'G5', 'F5', 'E5', 'D5', 'C5',
        'Bb4', null, 'G4', 'A4', 'D5', null, null, null
      ],
      arp: [
        'D3', 'A3', 'D4', 'A3', 'D3', 'A3', 'D4', 'A3',
        'Eb3', 'Bb3', 'Eb4', 'Bb3', 'C3', 'G3', 'E4', 'A3',
        'D3', 'A3', 'D4', 'F4', 'Bb2', 'F3', 'Bb3', 'D4',
        'G2', 'D3', 'G3', 'Bb3', 'A2', 'E3', 'A3', 'Cs4'
      ],
      bass: [
        'D2', 'D2', 'D2', null, 'D2', 'D2', 'A2', 'D2',
        'Eb2', 'Eb2', 'Eb2', null, 'C2', null, 'A2', null,
        'D2', 'D2', 'D2', 'F2', 'Bb2', 'Bb2', 'G2', null,
        'G2', 'G2', 'A2', 'A2', 'D2', 'D2', 'A2', null
      ],
      pads: {
        0:  ['D3', 'F3', 'A3'],
        8:  ['Eb3', 'G3', 'Bb3'],
        16: ['D3', 'F3', 'A3'],
        24: ['G3', 'Bb3', 'D4']
      },
      drums: [
        'taiko', 'hat', 'snare', 'taiko', 'taiko', 'hat', 'snare', 'rim',
        'taiko', 'hat', 'snare', 'taiko', 'taiko', 'snare', 'snare', 'rim',
        'taiko', 'hat', 'snare', 'taiko', 'taiko', 'hat', 'snare', 'hat',
        'taiko', 'taiko', 'snare', 'snare', 'taiko', 'rim', 'taiko', 'snare'
      ]
    }
  };

  // New worlds: MP3-first; procedural pattern borrowed from a similar track only as an offline fallback.
  [
    ['egypt-giza-world', '埃及吉萨 · 沙海探星', 'Giza · Sands & Stars', 'assets/bgm/Giza-Sunbeams over Giza.mp3', { sunset: 'assets/bgm/Giza-Secrets of the Sands-sunset.mp3' }, 'oriental-cyberpunk-world'],
    ['mars-world', '火星红岩 · 赤尘', 'Mars · Crimson Dust', 'assets/bgm/Mars Crimson Dust.mp3', null, 'van-gogh-world'],
    ['rainbow-crystal-world', '七彩水晶 · 清澈回响', 'Crystal World · Clear Resonance', 'assets/bgm/CrystalWorld.mp3', null, 'candy-clay-world'],
    ['celestial-palace', '九霄天庭 · 云海仙音', 'Celestial Palace · Cloud Sea', 'assets/bgm/Celestial.mp3', null, 'taohuagu'],
    ['chocolate-world', '巧克力狂想 · 可可宇航', 'Chocolate World · Cocoa Spaceport', 'assets/bgm/CocoaSpaceportExpress.mp3', null, 'candy-clay-world'],
    ['hongyadong', '洪崖洞 · 山城夜渡', 'Hongyadong · Nocturnal River', 'assets/bgm/Hongyadong-NocturnalRiver.mp3', null, 'qingming-shanghe-tu']
  ].forEach(([id, zh, en, src, moods, base]) => {
    const tr = Object.assign({}, TRACKS[base], { id, nameZh: zh, nameEn: en, audioSrc: src });
    if (moods) tr.moodAudioSrc = moods; else delete tr.moodAudioSrc;
    TRACKS[id] = tr;
  });
  function readBoolStorage(key, fallback) {
    try {
      const v = global.localStorage ? global.localStorage.getItem(key) : null;
      if (v === '0' || v === 'false') return false;
      if (v === '1' || v === 'true') return true;
    } catch (_) {}
    return fallback;
  }

  function writeBoolStorage(key, val) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, val ? '1' : '0');
    } catch (_) {}
  }

  function readNumStorage(key, fallback) {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(key) : null;
      if (raw === null || raw === '') return fallback;
      const v = Number(raw);
      if (Number.isFinite(v) && v > 0.01 && v <= 1) return v;
    } catch (_) {}
    return fallback;
  }

  let audioCtx = null;
  let masterGain = null;
  let dryGain = null;
  let wetGain = null;
  let noiseBuf = null;
  let schedTimer = null;
  let nextNoteTime = 0;
  let stepIndex = 0;

  let currentTrackId = 'atlas';
  let currentMood = 'daylight';
  let currentRawMood = 'daylight';
  let enabled = readBoolStorage(ENABLED_KEY, true);
  let volume = readNumStorage(VOLUME_KEY, 0.65);
  let duckMult = 1.0;
  let getLangFn = null;
  let btnEl = null;
  let positionMode = 'world';
  let uiInjected = false;
  let gestureBound = false;
  let initialized = false;

  let audioEl = null;
  let currentMp3Src = '';
  let mp3PausedByHidden = false;
  let mp3PausedByDuck = false;
  const failedMp3Urls = new Set();

  function isFailedSrc(raw) {
    return failedMp3Urls.has(raw) || failedMp3Urls.has(encodeURI(raw));
  }

  function getTrackAudioSrc(trackId, mood) {
    const tr = TRACKS[trackId || currentTrackId] || TRACKS.atlas;
    if (!tr) return null;
    const m = mood || currentMood;
    if (m && m !== 'daylight' && tr.moodAudioSrc && typeof tr.moodAudioSrc[m] === 'string') {
      const moodRaw = tr.moodAudioSrc[m].trim();
      if (moodRaw && !isFailedSrc(moodRaw)) return moodRaw;
    }
    const raw = typeof tr.audioSrc === 'string' ? tr.audioSrc.trim() : '';
    if (!raw || isFailedSrc(raw)) return null;
    return raw;
  }

  function isMp3Mode(trackId) {
    return Boolean(getTrackAudioSrc(trackId));
  }

  function stopScheduler() {
    if (schedTimer) {
      global.clearInterval(schedTimer);
      schedTimer = null;
    }
  }

  function ensureAudioElement(rawSrc) {
    if (!rawSrc) return null;
    const hasAudioCtor = typeof global.Audio === 'function';
    const hasDocCreate = Boolean(global.document && typeof global.document.createElement === 'function');
    if (!hasAudioCtor && !hasDocCreate) return null;

    if (!audioEl) {
      try {
        audioEl = hasAudioCtor ? new global.Audio() : global.document.createElement('audio');
      } catch (_) {
        audioEl = null;
        return null;
      }
      if (!audioEl) return null;
      audioEl.loop = true;
      audioEl.preload = 'auto';
      if (typeof audioEl.addEventListener === 'function') {
        ['play', 'playing', 'pause', 'ended'].forEach((ev) => {
          audioEl.addEventListener(ev, () => updateButtonUi());
        });
        audioEl.addEventListener('error', () => {
          if (currentMp3Src) failedMp3Urls.add(currentMp3Src);
          currentMp3Src = '';
          try {
            if (typeof audioEl.pause === 'function') audioEl.pause();
          } catch (_) {}
          if (enabled) ensureRunning();
          else updateButtonUi();
        });
      }
    }

    const encoded = encodeURI(rawSrc);
    if (currentMp3Src !== encoded) {
      currentMp3Src = encoded;
      audioEl.src = encoded;
    }
    return audioEl;
  }

  function tryPlayAudioEl() {
    if (!audioEl || !enabled) return;
    const isHidden = typeof global.document !== 'undefined' && global.document.hidden;
    if (isHidden || duckMult <= 0.001) return;
    audioEl.volume = Math.max(0, Math.min(1, volume * duckMult));
    if (!audioEl.paused) return;
    try {
      const p = typeof audioEl.play === 'function' ? audioEl.play() : null;
      if (p && typeof p.then === 'function') {
        p.then(() => updateButtonUi()).catch(() => updateButtonUi());
      }
    } catch (_) {
      updateButtonUi();
    }
  }

  function resolveLang(override) {
    if (override) return String(override).toLowerCase().startsWith('en') ? 'en' : 'zh';
    if (typeof getLangFn === 'function') {
      const v = getLangFn();
      if (v) return String(v).toLowerCase().startsWith('en') ? 'en' : 'zh';
    }
    const I18N = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
    if (I18N && typeof I18N.getLang === 'function') {
      return String(I18N.getLang()).toLowerCase().startsWith('en') ? 'en' : 'zh';
    }
    return 'zh';
  }

  function ensureAudioContext() {
    if (audioCtx) return audioCtx;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.01;
      comp.release.value = 0.2;

      masterGain = audioCtx.createGain();
      masterGain.gain.value = enabled ? volume * duckMult : 0;

      dryGain = audioCtx.createGain();
      dryGain.gain.value = 1.0;

      wetGain = audioCtx.createGain();
      wetGain.gain.value = 0.24;

      const delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = 0.24;
      const fb = audioCtx.createGain();
      fb.gain.value = 0.24;
      const wetFilter = audioCtx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 2100;

      dryGain.connect(comp);
      wetGain.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(comp);
      wetFilter.connect(fb);
      fb.connect(delay);

      comp.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      const sr = audioCtx.sampleRate || 44100;
      noiseBuf = audioCtx.createBuffer(1, Math.floor(sr * 0.4), sr);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return audioCtx;
    } catch (_) {
      audioCtx = null;
      return null;
    }
  }

  function syncMasterGain(smoothSec = 0.08) {
    const isHidden = typeof global.document !== 'undefined' && global.document.hidden;
    const target = (enabled && !isHidden)
      ? Math.max(0, Math.min(1, volume * duckMult))
      : 0;

    if (audioEl) {
      try {
        audioEl.volume = target;
        if (isMp3Mode()) {
          if (!enabled) {
            if (typeof audioEl.pause === 'function') audioEl.pause();
          } else if (isHidden) {
            if (!audioEl.paused && typeof audioEl.pause === 'function') {
              mp3PausedByHidden = true;
              audioEl.pause();
            }
          } else if (duckMult <= 0.001) {
            if (!audioEl.paused && typeof audioEl.pause === 'function') {
              mp3PausedByDuck = true;
              audioEl.pause();
            }
          } else if ((mp3PausedByHidden || mp3PausedByDuck) && audioEl.paused) {
            mp3PausedByHidden = false;
            mp3PausedByDuck = false;
            tryPlayAudioEl();
          }
        }
      } catch (_) {}
    }

    if (!audioCtx || !masterGain) return;
    try {
      const synthTarget = isMp3Mode() ? 0 : target;
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(synthTarget, now, smoothSec);
    } catch (_) {}
  }

  function playPluck(freq, t, dur, gain, bright = 1700) {
    if (!audioCtx || !freq) return;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const env = audioCtx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(bright * 1.4, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, bright * 0.45), t + dur);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const mix2 = audioCtx.createGain();
    mix2.gain.value = 0.25;

    osc1.connect(filter);
    osc2.connect(mix2);
    mix2.connect(filter);
    filter.connect(env);
    env.connect(dryGain);
    env.connect(wetGain);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.04);
    osc2.stop(t + dur + 0.04);
  }

  function playFlute(freq, t, dur, gain, vibratoHz = 4.8) {
    if (!audioCtx || !freq) return;
    const osc = audioCtx.createOscillator();
    const sub = audioCtx.createOscillator();
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    const env = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq, t);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(vibratoHz, t);
    lfoGain.gain.setValueAtTime(freq * 0.009, t);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(sub.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, t);

    const subGain = audioCtx.createGain();
    subGain.gain.value = 0.26;

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.065);
    env.gain.setValueAtTime(gain * 0.85, t + Math.max(0.08, dur - 0.08));
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);

    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(dryGain);
    env.connect(wetGain);

    osc.start(t);
    sub.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.08);
    sub.stop(t + dur + 0.08);
    lfo.stop(t + dur + 0.08);
  }

  function playBell(freq, t, dur, gain) {
    if (!audioCtx || !freq) return;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const g2 = audioCtx.createGain();
    const env = audioCtx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, t);
    g2.gain.value = 0.28;

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.16);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);
    env.connect(dryGain);
    env.connect(wetGain);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.2);
    osc2.stop(t + dur + 0.2);
  }

  function playPad(notes, t, dur, gain) {
    if (!audioCtx || !Array.isArray(notes) || !notes.length) return;
    const perGain = gain / notes.length;
    for (const note of notes) {
      const f = hz(note);
      if (!f) continue;
      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const env = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(perGain, t + 0.24);
      env.gain.setValueAtTime(perGain * 0.88, t + Math.max(0.28, dur - 0.28));
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);

      osc.connect(filter);
      filter.connect(env);
      env.connect(dryGain);
      env.connect(wetGain);
      osc.start(t);
      osc.stop(t + dur + 0.2);
    }
  }

  function playBrass(freq, t, dur, gain, cutoff = 2300) {
    if (!audioCtx || !freq) return;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const env = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(freq * 0.997, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, t);
    filter.frequency.linearRampToValueAtTime(cutoff, t + 0.06);
    filter.frequency.exponentialRampToValueAtTime(900, t + dur);

    const g2 = audioCtx.createGain();
    g2.gain.value = 0.24;

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);

    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(env);
    env.connect(dryGain);
    env.connect(wetGain);

    osc.start(t);
    osc2.start(t);
    osc.stop(t + dur + 0.08);
    osc2.stop(t + dur + 0.08);
  }

  function playBass(freq, t, dur, gain) {
    if (!audioCtx || !freq) return;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const env = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, t);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dryGain);

    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  function playDrum(kind, t, gain) {
    if (!audioCtx || !kind) return;
    if (kind === 'kick' || kind === 'taiko') {
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = 'sine';
      const startF = kind === 'taiko' ? 128 : 112;
      const endF = kind === 'taiko' ? 42 : 48;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(endF, t + 0.14);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gain * (kind === 'taiko' ? 0.34 : 0.26), t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'taiko' ? 0.24 : 0.17));
      osc.connect(env);
      env.connect(dryGain);
      osc.start(t);
      osc.stop(t + 0.28);
      return;
    }
    if (!noiseBuf) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = audioCtx.createBiquadFilter();
    const env = audioCtx.createGain();

    if (kind === 'snare' || kind === 'rim') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(kind === 'rim' ? 1600 : 1200, t);
      filter.Q.value = kind === 'rim' ? 2.4 : 0.9;
      const dur = kind === 'rim' ? 0.05 : 0.12;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gain * 0.14, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(env);
      env.connect(dryGain);
      src.start(t);
      src.stop(t + dur + 0.02);
    } else if (kind === 'hat') {
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(5200, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gain * 0.06, t + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      src.connect(filter);
      filter.connect(env);
      env.connect(dryGain);
      src.start(t);
      src.stop(t + 0.06);
    }
  }

  function scheduleStep(track, idx, t, stepSec) {
    const melNote = track.melody[idx];
    if (melNote) {
      let spanSteps = 1;
      for (let k = idx + 1; k < track.steps && !track.melody[k]; k++) spanSteps++;
      const dur = Math.min(stepSec * Math.min(spanSteps, 3.2), 1.4);
      const f = hz(melNote);
      if (track.leadVoice === 'bell') playBell(f, t, dur * 0.9, 0.30);
      else if (track.leadVoice === 'flute') playFlute(f, t, dur, 0.28, 4.4);
      else if (track.leadVoice === 'dizi') playFlute(f, t, dur, 0.30, 5.4);
      else if (track.leadVoice === 'brass') playBrass(f, t, dur * 0.92, 0.26, 2200);
      else if (track.leadVoice === 'bossLead') playBrass(f, t, dur * 0.94, 0.30, 2600);
    }

    const arpNote = track.arp[idx];
    if (arpNote) {
      const f = hz(arpNote);
      if (track.arpVoice === 'guzheng') playPluck(f, t, stepSec * 2.1, 0.20, 2400);
      else if (track.arpVoice === 'strings') playPluck(f, t, stepSec * 1.15, 0.18, 1850);
      else playPluck(f, t, stepSec * 1.7, 0.17, 1650);
    }

    const bassNote = track.bass[idx];
    if (bassNote) {
      playBass(hz(bassNote), t, stepSec * 2.2, 0.32);
    }

    const padChord = track.pads && track.pads[idx];
    if (padChord) {
      const barLenSec = stepSec * 8;
      playPad(padChord, t, barLenSec, 0.18);
    }

    const drum = track.drums && track.drums[idx];
    if (drum) {
      playDrum(drum, t, 1.0);
    }
  }

  function runSchedulerTick() {
    if (!audioCtx || audioCtx.state !== 'running' || !enabled) return;
    if (typeof global.document !== 'undefined' && global.document.hidden) return;
    const track = TRACKS[currentTrackId] || TRACKS.atlas;
    const stepSec = 60 / track.bpm / (track.subdiv || 2);
    if (nextNoteTime < audioCtx.currentTime - 0.25) {
      nextNoteTime = audioCtx.currentTime + 0.04;
    }
    while (nextNoteTime < audioCtx.currentTime + 0.22) {
      scheduleStep(track, stepIndex, nextNoteTime, stepSec);
      nextNoteTime += stepSec;
      stepIndex = (stepIndex + 1) % track.steps;
    }
  }

  function startScheduler() {
    if (schedTimer) return;
    schedTimer = global.setInterval(runSchedulerTick, 75);
  }

  function ensureRunning() {
    const mp3Src = getTrackAudioSrc();
    if (mp3Src) {
      stopScheduler();
      syncMasterGain(0.03);
      const el = ensureAudioElement(mp3Src);
      if (el) {
        mp3PausedByHidden = false;
        if (duckMult > 0.001) mp3PausedByDuck = false;
        if (enabled) tryPlayAudioEl();
        updateButtonUi();
        return;
      }
    } else if (audioEl && !audioEl.paused && typeof audioEl.pause === 'function') {
      audioEl.pause();
    }

    const ctx = ensureAudioContext();
    if (!ctx) return;
    syncMasterGain(0.03);
    if (enabled && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        const res = ctx.resume();
        if (res && typeof res.then === 'function') {
          res.then(() => {
            nextNoteTime = ctx.currentTime + 0.02;
            syncMasterGain(0.03);
            runSchedulerTick();
            updateButtonUi();
          }).catch(() => {});
        }
      } catch (_) {}
    }
    if (enabled) {
      startScheduler();
      if (ctx.state === 'running') {
        runSchedulerTick();
      }
    }
    updateButtonUi();
  }

  function updateButtonUi() {
    if (!btnEl) return;
    const isEn = resolveLang() === 'en';
    const track = TRACKS[currentTrackId] || TRACKS.atlas;
    const trackName = isEn ? track.nameEn : track.nameZh;
    const running = isMp3Mode()
      ? Boolean(audioEl && !audioEl.paused)
      : Boolean(audioCtx && audioCtx.state === 'running');
    const compactBattle = Boolean(global.document && global.document.body && global.document.body.classList.contains('battle-compact-ui'));
    if (compactBattle) {
      if (!enabled) {
        btnEl.textContent = '🔇';
        btnEl.classList.add('muted');
      } else {
        btnEl.textContent = '🎵';
        btnEl.classList.remove('muted');
      }
    } else if (!enabled) {
      btnEl.textContent = isEn ? '🔇 BGM: Off' : '🔇 音乐: 关';
      btnEl.classList.add('muted');
    } else if (running) {
      btnEl.textContent = isEn ? '🎵 BGM: On' : '🎵 音乐: 开';
      btnEl.classList.remove('muted');
    } else {
      btnEl.textContent = isEn ? '🎵 Play BGM' : '🎵 开启音乐';
      btnEl.classList.remove('muted');
    }
    btnEl.title = `${trackName} (M)`;
    btnEl.setAttribute('data-track', track.id);
    btnEl.setAttribute('data-enabled', enabled ? '1' : '0');
  }

  function mountUi(posMode) {
    if (typeof global.document === 'undefined') return;
    const doc = global.document;
    positionMode = posMode || positionMode || 'world';

    if (!uiInjected && doc.head) {
      uiInjected = true;
      const st = doc.createElement('style');
      st.id = 'amys-bgm-css';
      st.textContent = `
        #btn-bgm-toggle {
          position: fixed;
          right: 18px;
          bottom: 136px;
          z-index: 44;
          appearance: none;
          border: 1px solid rgba(154, 232, 255, 0.52);
          background: linear-gradient(135deg, rgba(18, 32, 52, 0.86), rgba(34, 52, 82, 0.90));
          color: #f3fbff;
          border-radius: 999px;
          padding: 7px 14px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          transition: transform 0.16s ease, opacity 0.25s ease, filter 0.16s ease;
        }
        #btn-bgm-toggle.pos-atlas {
          right: 18px;
          top: 112px;
          bottom: auto;
        }
        #btn-bgm-toggle.pos-atlas.in-hud-flow {
          position: static;
          right: auto;
          top: auto;
          bottom: auto;
          align-self: flex-end;
        }
        #btn-bgm-toggle.pos-battle {
          left: 50%;
          right: auto;
          top: 52px;
          bottom: auto;
          transform: translateX(-50%);
        }
        #btn-bgm-toggle.pos-battle:hover {
          transform: translateX(-50%) translateY(-2px);
          filter: brightness(1.1);
        }
        #btn-bgm-toggle.muted {
          opacity: 0.72;
          border-color: rgba(180, 190, 206, 0.38);
          background: rgba(24, 28, 36, 0.78);
          color: #cfd8e3;
        }
        #btn-bgm-toggle:hover {
          transform: translateY(-2px);
          filter: brightness(1.1);
        }
        body.hud-hidden #btn-bgm-toggle {
          opacity: 0 !important;
          pointer-events: none !important;
        }
        @media (max-width: 720px) {
          #btn-bgm-toggle {
            right: 12px;
            bottom: 126px;
            padding: 6px 11px;
            font-size: 12px;
          }
          #btn-bgm-toggle.pos-atlas {
            top: 108px;
            bottom: auto;
          }
          #btn-bgm-toggle.pos-battle {
            top: 48px;
            bottom: auto;
          }
        }
      `;
      doc.head.appendChild(st);
    }

    const ensureBtn = () => {
      let existing = doc.getElementById('btn-bgm-toggle');
      if (!existing && doc.body) {
        existing = doc.createElement('button');
        existing.type = 'button';
        existing.id = 'btn-bgm-toggle';
        existing.className = 'hud-layer';
        existing.addEventListener('click', () => {
          toggle();
          existing.blur();
        });
        doc.body.appendChild(existing);
      }
      if (existing) {
        btnEl = existing;
        btnEl.classList.remove('pos-atlas', 'pos-battle', 'pos-world', 'in-hud-flow');
        btnEl.classList.add(`pos-${positionMode}`);
        if (positionMode === 'atlas') {
          const topRight = doc.querySelector('.hud-top-right');
          if (topRight) {
            if (btnEl.parentNode !== topRight) topRight.appendChild(btnEl);
            btnEl.classList.add('in-hud-flow');
          }
        }
        updateButtonUi();
      }
    };

    if (doc.body) ensureBtn();
    else doc.addEventListener('DOMContentLoaded', ensureBtn, { once: true });

    if (!gestureBound) {
      gestureBound = true;
      const onFirstGesture = (e) => {
        if (e && e.target && e.target.id === 'btn-bgm-toggle') return;
        if (enabled) ensureRunning();
      };
      global.addEventListener('pointerdown', onFirstGesture, { passive: true });
      global.addEventListener('click', onFirstGesture, { passive: true });
      global.addEventListener('touchstart', onFirstGesture, { passive: true });
      global.addEventListener('keydown', (e) => {
        if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const t = e.target;
          if (!t || (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA' && !t.isContentEditable)) {
            e.preventDefault();
            toggle();
            return;
          }
        }
        if (enabled) ensureRunning();
      });
      doc.addEventListener('visibilitychange', () => {
        syncMasterGain(0.05);
      });
      const I18N = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
      if (I18N && typeof I18N.subscribe === 'function') {
        I18N.subscribe(() => updateButtonUi());
      }
    }
  }

  function registerTrackAudio(trackId, audioSrc) {
    const tr = TRACKS[trackId];
    if (!tr) return false;
    const nextSrc = typeof audioSrc === 'string' && audioSrc.trim() ? audioSrc.trim() : null;
    if (nextSrc) {
      failedMp3Urls.delete(nextSrc);
      failedMp3Urls.delete(encodeURI(nextSrc));
      tr.audioSrc = nextSrc;
    } else {
      delete tr.audioSrc;
    }
    if (currentTrackId === trackId && enabled) {
      ensureRunning();
    } else {
      updateButtonUi();
    }
    return true;
  }

  function setMood(mood) {
    currentRawMood = typeof mood === 'string' && mood.trim() ? mood.trim() : 'daylight';
    const next = normalizeMood(mood);
    if (next === currentMood) return currentMood;
    const prevSrc = getTrackAudioSrc();
    currentMood = next;
    const nextSrc = getTrackAudioSrc();
    if (prevSrc !== nextSrc) {
      if (enabled) ensureRunning();
      else updateButtonUi();
    }
    return currentMood;
  }

  function setTrack(trackId) {
    const id = TRACKS[trackId] ? trackId : 'atlas';
    if (currentTrackId !== id) {
      currentTrackId = id;
      stepIndex = 0;
      if (isMp3Mode(id)) {
        stopScheduler();
        syncMasterGain(0.05);
        if (enabled) ensureRunning();
        else if (audioEl && typeof audioEl.pause === 'function') audioEl.pause();
      } else {
        if (audioEl && !audioEl.paused && typeof audioEl.pause === 'function') audioEl.pause();
        if (audioCtx) nextNoteTime = audioCtx.currentTime + 0.04;
        if (enabled) ensureRunning();
      }
    }
    updateButtonUi();
  }

  function setEnabled(nextVal) {
    enabled = Boolean(nextVal);
    writeBoolStorage(ENABLED_KEY, enabled);
    if (enabled) {
      ensureRunning();
    } else {
      syncMasterGain(0.05);
      updateButtonUi();
    }
    return enabled;
  }

  function toggle() {
    if (!enabled) {
      return setEnabled(true);
    }
    if (isMp3Mode()) {
      if (!audioEl || audioEl.paused) {
        ensureRunning();
        return true;
      }
      return setEnabled(false);
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      ensureRunning();
      return true;
    }
    return setEnabled(false);
  }

  function setVolume(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return volume;
    volume = Math.max(0, Math.min(1, n));
    try {
      if (global.localStorage) global.localStorage.setItem(VOLUME_KEY, String(volume));
    } catch (_) {}
    syncMasterGain();
    return volume;
  }

  function setDuck(mult) {
    const n = Number(mult);
    duckMult = Number.isFinite(n) ? Math.max(0, Math.min(1.5, n)) : 1.0;
    syncMasterGain(0.12);
  }

  function setLang(lang) {
    updateButtonUi();
    return resolveLang(lang);
  }

  function playCue(cueName) {
    if (!enabled) return false;
    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return false;
    const now = ctx.currentTime + 0.03;
    if (cueName === 'victory') {
      const notes = ['C5', 'E5', 'G5', 'C6'];
      notes.forEach((n, idx) => {
        const f = hz(n);
        playBell(f, now + idx * 0.11, 0.35 + idx * 0.12, 0.25);
        playBrass(f * 0.5, now + idx * 0.11, 0.28 + idx * 0.1, 0.14, 2400);
      });
      return true;
    }
    if (cueName === 'defeat') {
      const notes = ['D4', 'C4', 'A3'];
      notes.forEach((n, idx) => {
        playFlute(hz(n), now + idx * 0.22, 0.45, 0.18, 3.2);
      });
      return true;
    }
    return false;
  }

  function init(trackId, opts = {}) {
    initialized = true;
    if (typeof opts.getLang === 'function') getLangFn = opts.getLang;
    if (typeof opts.mood === 'string') {
      currentMood = normalizeMood(opts.mood);
      currentRawMood = opts.mood;
    }
    setTrack(trackId);
    mountUi(opts.position || 'world');
    if (enabled) ensureRunning();
    return getState();
  }

  function autoDetectTrack() {
    const p = ((global.location && global.location.pathname) || '').toLowerCase().replace(/\/+$/, '');
    const raw = p.split('/').pop() || '';
    const file = raw && !raw.endsWith('.html') ? (raw + '.html') : raw;
    if (file === 'ghibli-valley.html') return { id: 'ghibli-valley', position: 'world' };
    if (file === 'taohuagu.html') return { id: 'taohuagu', position: 'world' };
    if (file === 'dragon-masters-world.html') return { id: 'dragon-masters-world', position: 'world' };
    if (file === 'van-gogh-world.html') return { id: 'van-gogh-world', position: 'world' };
    if (file === 'qingming-shanghe-tu.html') return { id: 'qingming-shanghe-tu', position: 'world' };
    if (file === 'candy-clay-world.html') return { id: 'candy-clay-world', position: 'world' };
    if (file === 'chocolate-world.html') return { id: 'chocolate-world', position: 'world' };
    if (file === 'oriental-cyberpunk-world.html') return { id: 'oriental-cyberpunk-world', position: 'world' };
    if (file === 'hongyadong.html') return { id: 'hongyadong', position: 'world' };
    if (file === 'egypt-giza-world.html') return { id: 'egypt-giza-world', position: 'world' };
    if (file === 'mars-world.html') return { id: 'mars-world', position: 'world' };
    if (file === 'rainbow-crystal-world.html') return { id: 'rainbow-crystal-world', position: 'world' };
    if (file === 'celestial-palace.html') return { id: 'celestial-palace', position: 'world' };
    if (/^battle-[a-z0-9-]+\.html$/i.test(file)) return { id: 'battle-normal', position: 'battle' };
    if (file === 'index.html' || file === '') return { id: 'atlas', position: 'atlas' };
    return null;
  }

  if (typeof global.document !== 'undefined') {
    const autoBoot = () => {
      if (initialized) return;
      const det = autoDetectTrack();
      if (det) init(det.id, { position: det.position });
    };
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', autoBoot, { once: true });
    } else {
      autoBoot();
    }
  }

  function getState() {
    const mp3 = isMp3Mode();
    return {
      trackId: currentTrackId,
      mood: currentMood,
      rawMood: currentRawMood,
      track: TRACKS[currentTrackId],
      mode: mp3 ? 'mp3' : 'synth',
      audioSrc: getTrackAudioSrc(),
      enabled,
      volume,
      duckMult,
      audioState: mp3
        ? (audioEl && !audioEl.paused ? 'running' : 'suspended')
        : (audioCtx ? audioCtx.state : 'uninitialized')
    };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BgmManager = {
    TRACKS,
    init,
    setTrack,
    setMood,
    normalizeMood,
    registerTrackAudio,
    setEnabled,
    toggle,
    setVolume,
    setDuck,
    setLang,
    playCue,
    refreshUi: updateButtonUi,
    getState
  };
})(window);
