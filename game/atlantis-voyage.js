(function (game) {
  'use strict';

  const store = game.PlayerStore;
  const i18n = game.I18N;
  const element = (id) => document.getElementById(id);
  const canvas = element('sea');
  const journal = element('log');
  const observe = element('observe');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const words = {
    zh: {
      pageTitle: '亚特兰蒂斯海沟 · 深海圣域 3D | Atlantis Trench',
      loaderTitle: '亚特兰蒂斯海沟 · 深海圣域',
      loaderSubtitle: '程序化深海体积光、水波焦散、白玉神门、荧光珊瑚花园、水母幽谷与沉星神殿',
      loaderStatus: '正在下潜至水下 750 米...',
      loaderBack: '返回世界地图',
      hudTitle: '亚特兰蒂斯海沟 · 深海圣域',
      hudTag: '星际远航',
      hudSubtitle: '白玉神门 · 荧光珊瑚花园 · 水母幽谷 · 沉星神殿 · 魔鬼鱼巡游',
      moodDay: '碧海晴光',
      moodDusk: '鎏金暮潮',
      audioOff: '🌊 深海潮音',
      audioOn: '🌊 潮音: 开',
      orbit: '自动巡航',
      eco: '流畅模式',
      hideHud: '纯净画面',
      restoreHud: '显示界面 (U)',
      langSwitch: 'En',
      camPanorama: '海沟全景',
      camGate: '白玉神门',
      camReef: '珊瑚花园',
      camJelly: '水母幽谷',
      camTemple: '沉星神殿',
      depthLabel: '水深',
      logTitle: '航海手记',
      logBtn: (n) => `📜 航海手记 ${n}/3`,
      close: '合上手记',
      hintsHtml: 'WASD 潜游 · Q/E 升降 · C 角色 · F 互动 · J 手记 · K 任务 · B 背包 · N 集市 · I 装备 · M 潮音 · G 地图',
      radarProgress: (n) => `🧭 深海回声 ${n}/3 · 靠近珊瑚花园、水母幽谷或沉星神殿按 F 记录`,
      radarDone: '✨ 深海回声 3/3 已集齐 · 前往白玉神门聆听星海回信',
      previewTag: '（试潜模式 · 完成曙光终章后可永久存档）',
      start: '穿过星海虫洞后，曙光收到一段断断续续的信号。它来自水下 750 米。她把译码器关了：“这次，你想先听听谁的声音？”',
      finish: '三段回声在白玉神门汇合。珊瑚的枝杈是航线，水母的停顿是间隔，穹顶上的星点是终点。曙光轻声读出一个名字：“阿尔法。”星图那头，一片森林正一明一暗地呼吸。',
      record: '记录回声',
      review: '重读手记',
      listen: '聆听星海回信',
      hint: '点击下方场景切换或潜游靠近地标，即可记录回声。',
      touch: '左下摇杆潜游 · 拖动环顾 · 点击底部按钮切换场景与暮色',
      error: '无法开启潜航。请检查网络与浏览器的 WebGL 支持，然后刷新页面。'
    },
    en: {
      pageTitle: 'Atlantis Trench · Sunken Sanctuary 3D | Emi’s World',
      loaderTitle: 'Atlantis Trench · Sunken Sanctuary',
      loaderSubtitle: 'Procedural volumetric ocean rays, caustics, Jade Gate, Coral Reef, Jelly Vale & Star Temple',
      loaderStatus: 'Diving to 750 m below sea level...',
      loaderBack: 'Back to World Map',
      hudTitle: 'Atlantis Trench · Sunken Sanctuary',
      hudTag: 'Star Voyage',
      hudSubtitle: 'Jade Gate · Glowing Coral Reef · Moon Jelly Vale · Star Temple · Manta Glide',
      moodDay: 'Sunlit Trench',
      moodDusk: 'Amber Dusk',
      audioOff: '🌊 Ocean Tide',
      audioOn: '🌊 Tide: On',
      orbit: 'Auto Orbit',
      eco: 'Eco Mode',
      hideHud: 'Hide UI',
      restoreHud: 'Show UI (U)',
      langSwitch: '中',
      camPanorama: 'Trench Panorama',
      camGate: 'Jade Gate',
      camReef: 'Coral Reef',
      camJelly: 'Jelly Vale',
      camTemple: 'Star Temple',
      depthLabel: 'Depth',
      logTitle: 'Dive Log',
      logBtn: (n) => `📜 Dive Log ${n}/3`,
      close: 'Close log',
      hintsHtml: 'WASD swim · Q/E up/down · C hero · F interact · J log · K quests · B bag · N market · I gear · M sound · G map',
      radarProgress: (n) => `🧭 Abyssal Echoes ${n}/3 · Approach Reef, Jelly Vale or Temple & press F`,
      radarDone: '✨ All 3/3 Echoes gathered · Return to Jade Gate to hear the star reply',
      previewTag: ' (Preview mode · Clear Aurora’s epilogue to save permanently)',
      start: 'Beyond the wormhole, Aurora picks up a broken signal from 750 metres below the sea. She switches off the decoder. “Whose voice would you like to hear first?”',
      finish: 'Three echoes meet at the Jade Gate. Coral branches trace a route, the jellies mark the pauses, and stars on the dome mark the destination. “Alpha,” whispers Aurora. A forest at the far end of the chart breathes in pulses of light.',
      record: 'Record echo',
      review: 'Read dive log',
      listen: 'Listen to the reply',
      hint: 'Switch viewpoints below or swim up close to record each echo.',
      touch: 'Left stick to swim · Drag to look · Use bottom bar for viewpoints & dusk mood',
      error: 'Dive unavailable. Check your connection and WebGL support, then reload.'
    }
  };

  const sites = [
    {
      key: 'gate', camKey: 'gate', nameKey: 'camGate',
      position: [0, 5.1, 22.1], target: [0, 6.29, -5], focus: [0, 5.32, -5], range: 26
    },
    {
      key: 'reef', camKey: 'reef', nameKey: 'camReef',
      position: [-17, 4.65, 10], target: [-18.5, 3.12, -1], focus: [-18.53, 3.48, -0.84], range: 15,
      id: 'clue_atlantis_reef', title: '逆流的枝杈', titleEn: 'Branches against the tide',
      text: '水流向右，珊瑚却在左侧伸出更多细枝。沿着最长的三枝描一遍，纸上出现了一条弯曲的航线。',
      textEn: 'The current runs right, but the coral has more branches on its left. I traced the three longest ones and a winding course appeared on my paper.'
    },
    {
      key: 'jelly', camKey: 'jelly', nameKey: 'camJelly',
      position: [16.3, 5.61, 12.8], target: [17.85, 4.57, 3.74], focus: [17.82, 5.66, 3.74], range: 14,
      id: 'clue_atlantis_jelly', title: '两次闪光之间', titleEn: 'Between two flashes',
      text: '我一直在数亮光，怎么也对不上。闭上眼，跟着伞盖一收一放地呼吸，才发现每第三拍都有一次长长的停顿。',
      textEn: 'Counting flashes got me nowhere. I breathed in time with the pulsing bells instead. Every third beat ended in a long pause.'
    },
    {
      key: 'temple', camKey: 'temple', nameKey: 'camTemple',
      position: [0, 6.7, -17.8], target: [0, 8.64, -45], focus: [0, 7.2, -38.5], range: 25,
      id: 'clue_atlantis_temple', title: '穹顶的倒影', titleEn: 'A dome in reflection',
      text: '石匠把星点刻反了？我把草图翻到背面，迎着光看。原来沉城的穹顶是一面镜子，倒过来才是从海底看见的星空。',
      textEn: 'Did the mason carve the stars backwards? I held my sketch up to the light from behind. The dome is a mirror of the sky as seen from the seabed.'
    }
  ];

  const CAMERA_PRESETS = {
    panorama: { pos: [19.5, 12.6, 27.5], target: [0, 4.6, -6] },
    gate:     { pos: sites[0].position,  target: sites[0].target },
    reef:     { pos: sites[1].position,  target: sites[1].target },
    jelly:    { pos: sites[2].position,  target: sites[2].target },
    temple:   { pos: sites[3].position,  target: sites[3].target }
  };

  const training = new Set();
  let savedClues = new Set();
  let lang = i18n && typeof i18n.getLang === 'function' ? i18n.getLang() : 'zh';
  let text = words[lang] || words.zh;
  let unlocked = false;
  let currentMood = 'day';
  let activeCamKey = 'panorama';
  let nearby = -1;
  let autoOrbit = false;
  let ecoMode = false;
  let diveAudio = null, volume = null;
  let world = null, renderer = null, camera = null, controls = null, worldAvatar = null;
  let camLerp = null;
  const keys = new Set();
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function hasEcho(id) {
    return savedClues.has(id) || training.has(id);
  }
  function echoCount() {
    return sites.slice(1).filter((s) => hasEcho(s.id)).length;
  }
  function completed() {
    return echoCount() === sites.length - 1;
  }
  function isModalBusy() {
    return game.VoyageRpg.busy();
  }

  /* ----------------------- 深海潮音合成与回声泛音 ----------------------- */
  function chime(frequency) {
    if (!diveAudio || diveAudio.state !== 'running') return;
    const clock = diveAudio.currentTime;
    const source = diveAudio.createOscillator();
    const gain = diveAudio.createGain();
    source.frequency.setValueAtTime(frequency, clock);
    source.frequency.exponentialRampToValueAtTime(frequency * 1.012, clock + 0.6);
    gain.gain.setValueAtTime(0.001, clock);
    gain.gain.exponentialRampToValueAtTime(0.058, clock + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, clock + 2.4);
    source.connect(gain).connect(volume);
    source.start();
    source.stop(clock + 2.5);
  }

  function startAmbience() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    diveAudio = new AudioCtx();
    volume = diveAudio.createGain();
    volume.gain.value = 0.62;
    volume.connect(diveAudio.destination);
    const buffer = diveAudio.createBuffer(1, diveAudio.sampleRate * 5, diveAudio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const tide = diveAudio.createBufferSource();
    tide.buffer = buffer;
    tide.loop = true;
    const filter = diveAudio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 188;
    const swell = diveAudio.createOscillator();
    const amount = diveAudio.createGain();
    amount.gain.value = 74;
    swell.frequency.value = 0.084;
    swell.connect(amount).connect(filter.frequency);
    swell.start();
    tide.connect(filter).connect(volume);
    tide.start();
  }

  function refreshAudioBtn() {
    const btn = element('btn-audio');
    if (!btn) return;
    const on = btn.getAttribute('aria-pressed') === 'true';
    btn.textContent = on ? text.audioOn : text.audioOff;
    btn.classList.toggle('active', on);
  }

  /* ----------------------- 航海手记、回声采集与雷达 ----------------------- */
  function refreshLog() {
    element('log-title').textContent = text.logTitle;
    element('story').textContent = completed() ? text.finish : text.start;
    const records = element('records');
    records.replaceChildren();
    sites.slice(1).forEach((site) => {
      const saved = hasEcho(site.id);
      const row = document.createElement('button');
      row.type = 'button';
      row.classList.toggle('found', saved);
      const title = saved ? (lang === 'zh' ? site.title : site.titleEn) : text[site.nameKey];
      const entry = saved ? (lang === 'zh' ? site.text : site.textEn) : text.record;
      row.innerHTML = `<svg><use href="#${site.key}"/></svg><span><strong>${title}</strong><small>${entry}</small></span><svg viewBox="0 0 20 20"><path d="M7 4l6 6-6 6"/></svg>`;
      row.onclick = () => {
        journal.close();
        const camBtn = element(`cam-${site.camKey}`);
        if (camBtn) camBtn.click();
        else flyToPreset(site.camKey);
      };
      records.append(row);
    });
    const advice = matchMedia('(pointer:coarse)').matches ? text.touch : text.hint;
    element('note').textContent = unlocked ? advice : `${advice}${text.previewTag}`;
  }

  function showJournal() {
    keys.clear();
    refreshLog();
    if (!journal.open) journal.showModal();
  }

  function updatePrompt() {
    observe.hidden = nearby < 0 || (nearby === 0 && !completed()) || !element('voyage-enter').hidden;
    if (observe.hidden) return;
    const site = sites[nearby];
    const label = nearby === 0
      ? `${text.listen} (F)`
      : hasEcho(site.id)
        ? `${text.review} · ${text[site.nameKey]} (F)`
        : `${text.record} · ${text[site.nameKey]} (F)`;
    observe.querySelector('span').textContent = label;
  }

  function refreshHud() {
    const cnt = echoCount();
    const journalBtn = element('btn-journal');
    if (journalBtn) journalBtn.textContent = text.logBtn(cnt);

    const radar = element('rpg-radar');
    if (radar) {
      const base = completed() ? text.radarDone : text.radarProgress(cnt);
      radar.textContent = unlocked ? base : `${base}${text.previewTag}`;
    }

    sites.forEach((site) => {
      const btn = element(`cam-${site.camKey}`);
      if (btn && site.id) btn.classList.toggle('found', hasEcho(site.id));
    });

    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cam === activeCamKey);
    });
    document.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mood === currentMood);
    });

    refreshAudioBtn();
    updatePrompt();
    if (journal.open) refreshLog();
  }

  function recordEcho() {
    if (nearby < 0) return;
    const site = sites[nearby];
    if (site.id && !hasEcho(site.id)) {
      if (store && store.isWorldUnlocked('atlantis-world')) {
        store.addClue({ ...site, source: words.zh.hudTitle, sourceEn: words.en.hudTitle });
        savedClues.add(site.id);
      } else {
        training.add(site.id);
      }
      chime(completed() ? 784 : 523.25);
      refreshHud();
    }
    showJournal();
  }

  function syncProgress(state) {
    unlocked = Boolean(store && store.isWorldUnlocked('atlantis-world'));
    const clues = (state && Array.isArray(state.clues)) ? state.clues : [];
    const known = new Set(clues.map((c) => c.id));
    savedClues = new Set(sites.slice(1).filter((s) => known.has(s.id)).map((s) => s.id));
    refreshHud();
  }

  /* ----------------------- 暮色切换、视角预设与多语言 ----------------------- */
  function setMood(moodKey, instant = false) {
    currentMood = (moodKey === 'dusk' || moodKey === 'sunset') ? 'dusk' : 'day';
    if (world) world.setMood(currentMood, instant);
    document.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mood === currentMood);
    });
  }

  function setEcoMode(enabled) {
    ecoMode = Boolean(enabled);
    const ecoBtn = element('btn-eco');
    if (ecoBtn) ecoBtn.classList.toggle('active', ecoMode);
    if (renderer && camera) resize();
  }

  function flyToPreset(camKey, instant = false) {
    const preset = CAMERA_PRESETS[camKey];
    if (!preset || !camera || !controls) return;
    activeCamKey = camKey;
    const siteIdx = sites.findIndex((s) => s.camKey === camKey);
    if (siteIdx >= 0) {
      chime([293.66, 392, 493.88, 587.33][siteIdx]);
    }
    if (instant || reducedMotion) {
      camLerp = null;
      camera.position.fromArray(preset.pos);
      controls.target.fromArray(preset.target);
      controls.update();
    } else {
      camLerp = {
        startPos: camera.position.clone(),
        endPos: camera.position.clone().fromArray(preset.pos),
        startTarget: controls.target.clone(),
        endTarget: controls.target.clone().fromArray(preset.target),
        progress: 0
      };
    }
    refreshHud();
  }

  function applyLanguage(next) {
    lang = next === 'en' ? 'en' : 'zh';
    text = words[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = text.pageTitle;
    element('loader-title').textContent = text.loaderTitle;
    element('loader-subtitle').textContent = text.loaderSubtitle;
    element('loader-status').textContent = text.loaderStatus;
    element('loader-back').textContent = text.loaderBack;
    element('loader-back').href = i18n ? i18n.withLang('index.html', lang) : 'index.html';
    element('hud-title-text').textContent = text.hudTitle;
    element('hud-tag').textContent = text.hudTag;
    element('hud-subtitle').textContent = text.hudSubtitle;
    element('btn-mood-day').textContent = text.moodDay;
    element('btn-mood-dusk').textContent = text.moodDusk;
    element('btn-orbit').textContent = text.orbit;
    element('btn-eco').textContent = text.eco;
    element('btn-hide-hud').textContent = text.hideHud;
    element('hud-restore-btn').textContent = text.restoreHud;
    element('btn-lang').textContent = text.langSwitch;
    element('cam-panorama').textContent = text.camPanorama;
    element('cam-gate').textContent = text.camGate;
    element('cam-reef').textContent = text.camReef;
    element('cam-jelly').textContent = text.camJelly;
    element('cam-temple').textContent = text.camTemple;
    element('hud-hints').innerHTML = text.hintsHtml;
    element('close').setAttribute('aria-label', text.close);
    element('close').title = text.close;
    worldAvatar?.refreshLang?.(lang);
    refreshHud();
  }

  /* ----------------------- UI 绑定与键鼠交互 ----------------------- */
  function bindUI() {
    document.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.addEventListener('click', () => setMood(btn.dataset.mood));
    });

    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => flyToPreset(btn.dataset.cam));
    });

    element('btn-audio').addEventListener('click', async () => {
      const next = element('btn-audio').getAttribute('aria-pressed') === 'false';
      if (!diveAudio) startAmbience();
      if (diveAudio) {
        if (next) { await diveAudio.resume(); chime(392); }
        else await diveAudio.suspend();
      }
      element('btn-audio').setAttribute('aria-pressed', String(next));
      refreshAudioBtn();
    });

    element('btn-journal').addEventListener('click', showJournal);
    element('close').addEventListener('click', () => journal.close());
    journal.addEventListener('click', (event) => {
      if (event.target !== journal) return;
      const box = journal.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
        journal.close();
      }
    });
    observe.addEventListener('click', recordEcho);

    element('btn-orbit').addEventListener('click', (e) => {
      autoOrbit = !autoOrbit;
      if (controls) controls.autoRotate = autoOrbit;
      e.currentTarget.classList.toggle('active', autoOrbit);
    });

    element('btn-eco').addEventListener('click', () => setEcoMode(!ecoMode));

    element('btn-lang').addEventListener('click', () => {
      const next = lang === 'zh' ? 'en' : 'zh';
      if (i18n && typeof i18n.setLang === 'function') i18n.setLang(next);
      else applyLanguage(next);
    });

    const toggleHud = () => document.body.classList.toggle('hud-hidden');
    element('btn-hide-hud').addEventListener('click', toggleHud);
    element('hud-restore-btn').addEventListener('click', toggleHud);

    const navCodes = new Set([
      'KeyW', 'KeyA', 'KeyS', 'KeyD',
      'KeyQ', 'KeyE', 'KeyZ', 'KeyC',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'ShiftLeft', 'ShiftRight', 'Space'
    ]);

    window.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target && event.target.closest && event.target.closest('textarea,input,select,[contenteditable=true]')) return;
      if (isModalBusy()) return;

      if (event.code === 'KeyH' && !event.repeat) {
        toggleHud();
        return;
      }
      if (!event.repeat && event.code === 'KeyJ') {
        showJournal();
        return;
      }
      if (!event.repeat && event.code === 'KeyF' && !observe.hidden) {
        event.preventDefault();
        recordEcho();
        return;
      }
      if (navCodes.has(event.code)) {
        keys.add(event.code);
        camLerp = null;
      }
    });

    window.addEventListener('keyup', (event) => keys.delete(event.code));
    window.addEventListener('blur', () => keys.clear());
    document.addEventListener('visibilitychange', () => {
      keys.clear();
      if (!diveAudio || element('btn-audio').getAttribute('aria-pressed') !== 'true') return;
      if (document.hidden) diveAudio.suspend();
      else diveAudio.resume();
    });
  }

  function resize() {
    if (!renderer || !camera) return;
    const w = innerWidth;
    const h = innerHeight;
    const aspect = w / Math.max(1, h);
    const maxDpr = ecoMode ? 1.0 : Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(2300000 / Math.max(1, w * h)));
    renderer.setPixelRatio(maxDpr);
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.fov = clamp((360 / Math.PI) * Math.atan(0.365 / aspect), 54, 80);
    camera.updateProjectionMatrix();
  }

  function fail(error) {
    console.error(error);
    const screen = element('loading-screen');
    screen.classList.remove('hidden');
    element('loader-status').textContent = text.error;
    element('loader-back').hidden = false;
  }

  /* ----------------------- 启动 Three.js 场景与漫游循环 ----------------------- */
  async function launch() {
    const progressBar = element('progress-bar');
    if (progressBar) progressBar.style.width = '35%';

    const [THREE, { OrbitControls }] = await Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js')
    ]);
    if (progressBar) progressBar.style.width = '70%';

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    world = game.createAtlantisScene(THREE, renderer);
    world.setMood(currentMood, true);
    camera = world.camera;

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.68;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.72;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.minDistance = 0.85;
    controls.maxDistance = 64;
    controls.autoRotate = autoOrbit;
    controls.autoRotateSpeed = 0.42;

    camera.position.fromArray(CAMERA_PRESETS.panorama.pos);
    controls.target.fromArray(CAMERA_PRESETS.panorama.target);
    controls.update();
    resize();
    window.addEventListener('resize', resize);

    game.NAV.mountFocusHeroButton({ getLang: () => lang, onFocus: () => flyToPreset('gate', true) });
    game.VoyageRpg.cancelView = () => { camLerp=null; };
    const updateRpg = game.VoyageRpg.mount({
      THREE, world, renderer, groundAt: world.groundAt,
      view(pos, target) {
        game.WorldViewOptions.beginView();
        camLerp = null;
        camera.position.fromArray(pos);
        controls.target.fromArray(target);
        controls.update();
      }
    });
    if (game.WorldResumePos) controls.target.copy(camera.position).add(new THREE.Vector3(0,0,-4));

    // 挂载 3D 主角与第一人称切换（支持穿戴衣橱装备、飞行翼与多人同屏）
    worldAvatar = game.WorldAvatarController?.mountWorldAvatar({
      THREE,
      scene: world.scene,
      camera,
      controls,
      renderer,
      getLang: () => lang,
      baseGroundY: (x, z) => world.groundAt(x, z),
      surfaceIndex: false,
      spiritFlight: true,
      spawnPos: [0, world.groundAt(0, 14.5), 14.5],
      spawnYaw: Math.PI,
      bounds: { minX: -25.5, maxX: 25.5, minZ: -49, maxZ: 33, maxY: 22 },
      walkSpeed: 4.4,
      sprintSpeed: 9.8,
      resolveCollision: (pos) => world.resolveAvatar(pos),
      collisionEyeHeight: 1.6,
      isBusy: () => Boolean(camLerp || isModalBusy()),
      blockInput: isModalBusy,
      onUserMove: () => { camLerp = null; }
    }) || null;

    game.WorldViewOptions?.setPresets?.(CAMERA_PRESETS);

    // 单击 3D 场景中的回声焦点也可直接记录回声
    const screenPoint = new THREE.Vector3();
    let pointerStart = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button === 0) pointerStart = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || e.defaultPrevented || !pointerStart || isModalBusy() || nearby < 0) return;
      const moved = Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y);
      pointerStart = null;
      if (moved > 6) return;
      screenPoint.fromArray(sites[nearby].focus).project(camera);
      const px = (screenPoint.x + 1) * innerWidth * 0.5;
      const py = (1 - screenPoint.y) * innerHeight * 0.5;
      if (screenPoint.z <= 1 && Math.hypot(px - e.clientX, py - e.clientY) < Math.max(52, innerHeight * 0.18)) {
        recordEcho();
      }
    });

    const fwd = new THREE.Vector3();
    const right = new THREE.Vector3();
    const moveVel = new THREE.Vector3();
    const targetVel = new THREE.Vector3();
    const lookDir = new THREE.Vector3();
    const probeVec = new THREE.Vector3();
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

    function updateFirstPersonSwim(delta) {
      if (worldAvatar && worldAvatar.isActive()) {
        moveVel.set(0, 0, 0);
        return;
      }
      const boost = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 2.1 : 1.0;
      const fwdIn = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const rightIn = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const upIn = (keys.has('KeyQ') || keys.has('Space') ? 1 : 0) - (keys.has('KeyE') ? 1 : 0);

      targetVel.set(0, 0, 0);
      if (fwdIn !== 0 || rightIn !== 0 || upIn !== 0) {
        camera.getWorldDirection(fwd);
        fwd.y = 0;
        if (fwd.lengthSq() > 1e-5) fwd.normalize();
        else fwd.set(0, 0, -1);
        right.crossVectors(fwd, THREE.Object3D.DEFAULT_UP).normalize();
        targetVel.addScaledVector(fwd, fwdIn);
        targetVel.addScaledVector(right, rightIn);
        targetVel.y += upIn * 0.85;
        if (targetVel.lengthSq() > 1e-5) {
          targetVel.normalize().multiplyScalar(8.5 * boost);
        }
      }
      const damp = 1 - Math.exp(-9 * delta);
      moveVel.lerp(targetVel, damp);
      if (moveVel.lengthSq() > 0.001) {
        const step = probeVec.copy(moveVel).multiplyScalar(delta);
        const beforeX = camera.position.x, beforeY = camera.position.y, beforeZ = camera.position.z;
        camera.position.add(step);
        world.constrain(camera.position);
        controls.target.x += camera.position.x - beforeX;
        controls.target.y += camera.position.y - beforeY;
        controls.target.z += camera.position.z - beforeZ;
      }

      const yawDir = (keys.has('KeyZ') ? 1 : 0) - (keys.has('KeyC') ? 1 : 0);
      if (yawDir !== 0) {
        probeVec.copy(controls.target).sub(camera.position);
        probeVec.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yawDir * 1.45 * delta);
        controls.target.copy(camera.position).add(probeVec);
      }
    }

    function updateEchoProximity() {
      camera.getWorldDirection(lookDir);
      const avatarOn = Boolean(worldAvatar && worldAvatar.isActive() && !game.WorldAvatar?.controller?.isCameraDetached?.());
      const refPos = avatarOn ? worldAvatar.getPosition() : camera.position;

      let nearest = -1, bestScore = Infinity;
      sites.forEach((site, idx) => {
        // 检查相机观察距离与角色站立距离（取更近者，兼顾预设观景与角色漫步）
        const camDist = probeVec.fromArray(site.focus).sub(camera.position).length();
        const facing = lookDir.dot(probeVec.normalize());
        let score = Infinity;
        if (camDist <= site.range && facing > 0.58) {
          score = camDist * (2 - facing);
        }
        if (avatarOn) {
          const avDist = Math.hypot(site.focus[0] - refPos.x, site.focus[2] - refPos.z);
          if (avDist <= 10.5) score = Math.min(score, avDist);
        }
        if (score < bestScore) {
          bestScore = score;
          nearest = idx;
        }
      });

      if (nearest !== nearby || (!element('voyage-enter').hidden && !observe.hidden) ||
          (element('voyage-enter').hidden && observe.hidden && nearest >= 0 && (nearest || completed()))) {
        nearby = nearest;
        updatePrompt();
      }
    }

    if (progressBar) progressBar.style.width = '100%';
    setTimeout(() => element('loading-screen').classList.add('hidden'), 180);

    let previous = performance.now(), seconds = 0;
    let fpsFrames = 0, fpsLast = previous, telemLast = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      const delta = clamp((now - previous) / 1000, 0, 0.1);
      previous = now;
      if (document.hidden) return;

      seconds += delta * (reducedMotion ? 0.22 : 1);

      if (camLerp) {
        camLerp.progress = Math.min(1, camLerp.progress + delta * 1.45);
        const t = 1 - Math.pow(1 - camLerp.progress, 3);
        camera.position.lerpVectors(camLerp.startPos, camLerp.endPos, t);
        controls.target.lerpVectors(camLerp.startTarget, camLerp.endTarget, t);
        if (camLerp.progress >= 1) camLerp = null;
      } else if (!isModalBusy() && !game.WorldViewOptions?.getViewHome()) {
        updateFirstPersonSwim(delta);
      } else {
        keys.clear();
        moveVel.set(0,0,0);
      }

      controls.update();
      updateRpg(delta,seconds);
      updateEchoProximity();
      world.render(seconds, completed());

      fpsFrames++;
      if (now - fpsLast >= 500) {
        const fps = Math.round((fpsFrames * 1000) / (now - fpsLast));
        fpsFrames = 0;
        fpsLast = now;
        const badge = element('fps-badge');
        if (badge) badge.textContent = `${fps} FPS`;
      }

      if (now - telemLast >= 180) {
        telemLast = now;
        camera.getWorldDirection(lookDir);
        const bearing = (Math.round((Math.atan2(lookDir.x, -lookDir.z) * 180) / Math.PI) + 360) % 360;
        const cardinal = dirs[Math.round(bearing / 45) % 8];
        const refY = (worldAvatar && worldAvatar.isActive()) ? worldAvatar.getPosition().y : camera.position.y;
        const depthM = Math.round(755.1 - refY);
        const moodText = currentMood === 'dusk' ? text.moodDusk : text.moodDay;
        const telem = element('hud-telemetry');
        if (telem) telem.textContent = `${cardinal} ${bearing}° · ${text.depthLabel} −${depthM}m · ${moodText}`;
      }
    }

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('WebGL context lost'); });
    canvas.addEventListener('webglcontextrestored', () => location.reload());
    requestAnimationFrame(animate);
  }

  /* ----------------------- 初始化全局集市按钮与状态订阅 ----------------------- */
  bindUI();
  applyLanguage(lang);
  i18n?.subscribe?.(applyLanguage);
  if (store) {
    store.subscribe(syncProgress);
    syncProgress(store.getState());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => launch().catch(fail), { once:true });
  else launch().catch(fail);
})(window.GHIBLI_RPG = window.GHIBLI_RPG || {});
