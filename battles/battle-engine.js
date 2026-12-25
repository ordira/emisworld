(function (global) {
  'use strict';

  function initBattleScene(threeBundle, config = {}) {
    if (threeBundle && !threeBundle.THREE && typeof threeBundle === 'object') {
      config = threeBundle;
      threeBundle = global.THREE ? { THREE: global.THREE } : {};
    }
    const { THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass } = threeBundle || {};
    const applyPmremSkyEnv = global.GHIBLI_BATTLE && global.GHIBLI_BATTLE.ArenaHelpers && global.GHIBLI_BATTLE.ArenaHelpers.applyPmremSkyEnv;
  const DATA = window.GHIBLI_RPG.DATA;
  const playerStore = window.GHIBLI_RPG.PlayerStore;
  const Store = config.voyage ? global.GHIBLI_BATTLE.createVoyageStore(playerStore, config.sceneId) : playerStore;
  const I18N = window.GHIBLI_RPG.I18N;
  const AvatarLoader = window.GHIBLI_RPG.AvatarLoader;
  const GlbModelLoader = window.GHIBLI_RPG.GlbModelLoader;
  const EQUIP = window.GHIBLI_EQUIP;
  const NAV = window.GHIBLI_RPG && window.GHIBLI_RPG.NAV;
  I18N.initLang();

  const COMPACT_MEDIA_QUERY = '(pointer: coarse), (hover: none), (max-width: 1024px)';
  const compactMq = window.matchMedia ? window.matchMedia(COMPACT_MEDIA_QUERY) : null;
  let isCompactTouchUi = Boolean(compactMq && compactMq.matches);
  let coopDrawerOpen = false;
  let coopToggleBtn = null;
  let autoBattleBtn = null;
  let turnCountdownBar = null;
  let turnCountdownText = null;
  let turnCountdownFill = null;

  const MANUAL_TURN_SEC = 6.0;
  const MANUAL_COUNTDOWN_SHOW_SEC = 3.0;
  const TARGET_SWITCH_MIN_SEC = 3.0;
  const AUTO_TURN_SEC = 1.0;
  const AUTO_HEAL_ENTER_PCT = 0.40;
  const AUTO_HEAL_EXIT_PCT = 0.65;
  function getAutoBattlePrefKey() {
    try {
      const pid = (Store && typeof Store.getState === 'function' && Store.getState()?.playerId) || 'local';
      return `emi_battle_auto_pref_v1_${pid}`;
    } catch (_) {
      return 'emi_battle_auto_pref_v1_local';
    }
  }
  function loadAutoBattlePref() {
    try {
      return window.localStorage?.getItem(getAutoBattlePrefKey()) === '1';
    } catch (_) {
      return false;
    }
  }
  function saveAutoBattlePref(enabled) {
    try {
      window.localStorage?.setItem(getAutoBattlePrefKey(), enabled ? '1' : '0');
    } catch (_) {}
  }
  let autoBattleEnabled = loadAutoBattlePref();
  let autoHealLatched = false;
  let playerTurnWaiting = false;
  let turnWaitTotalSec = MANUAL_TURN_SEC;
  let turnWaitRemainingSec = MANUAL_TURN_SEC;

  function syncBgmButtonPlacement() {
    const bgmBtn = document.getElementById('btn-bgm-toggle');
    const topCenter = document.querySelector('.top-center');
    const langBtn = document.getElementById('btn-lang');
    if (bgmBtn && topCenter) {
      if (bgmBtn.parentNode !== topCenter) {
        if (langBtn && langBtn.parentNode === topCenter) {
          topCenter.insertBefore(bgmBtn, langBtn);
        } else {
          topCenter.appendChild(bgmBtn);
        }
      }
    }
    window.GHIBLI_RPG?.BgmManager?.refreshUi?.();
  }

  function setCoopDrawerOpen(nextOpen) {
    coopDrawerOpen = Boolean(nextOpen && isCompactTouchUi);
    document.getElementById('coop-panel')?.classList.toggle('mobile-open', coopDrawerOpen);
    coopToggleBtn?.classList.toggle('active', coopDrawerOpen);
  }

  function syncCompactUiClass() {
    isCompactTouchUi = Boolean(compactMq && compactMq.matches);
    document.body.classList.toggle('battle-compact-ui', isCompactTouchUi);
    if (!isCompactTouchUi) {
      setCoopDrawerOpen(false);
    }
    syncBgmButtonPlacement();
  }
  syncCompactUiClass();

  (function setupMobileCoopDrawerControls() {
    const topCenter = document.querySelector('.top-center');
    const langBtn = document.getElementById('btn-lang');
    if (topCenter && !document.getElementById('btn-coop-toggle')) {
      coopToggleBtn = document.createElement('button');
      coopToggleBtn.type = 'button';
      coopToggleBtn.id = 'btn-coop-toggle';
      coopToggleBtn.className = 'lang-pill-btn coop-toggle-btn';
      coopToggleBtn.textContent = '🤝 组队';
      coopToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setCoopDrawerOpen(!coopDrawerOpen);
      });
      if (langBtn && langBtn.parentNode === topCenter) {
        topCenter.insertBefore(coopToggleBtn, langBtn);
      } else {
        topCenter.appendChild(coopToggleBtn);
      }
    } else {
      coopToggleBtn = document.getElementById('btn-coop-toggle');
    }

    const combatBottom = document.querySelector('.combat-bottom');
    const skillBarEl = document.getElementById('skill-bar');
    if (combatBottom && !document.getElementById('turn-countdown-bar')) {
      turnCountdownBar = document.createElement('div');
      turnCountdownBar.id = 'turn-countdown-bar';
      turnCountdownBar.className = 'turn-countdown-bar';
      turnCountdownBar.innerHTML = `
        <span class="turn-countdown-text"></span>
        <div class="turn-countdown-track"><div class="turn-countdown-fill"></div></div>
      `;
      if (skillBarEl && skillBarEl.parentNode === combatBottom) {
        combatBottom.insertBefore(turnCountdownBar, skillBarEl);
      } else {
        combatBottom.appendChild(turnCountdownBar);
      }
    } else {
      turnCountdownBar = document.getElementById('turn-countdown-bar');
    }
    if (turnCountdownBar) {
      turnCountdownText = turnCountdownBar.querySelector('.turn-countdown-text');
      turnCountdownFill = turnCountdownBar.querySelector('.turn-countdown-fill');
    }

    if (combatBottom && !document.getElementById('btn-auto-battle')) {
      autoBattleBtn = document.createElement('button');
      autoBattleBtn.type = 'button';
      autoBattleBtn.id = 'btn-auto-battle';
      autoBattleBtn.className = 'skill-btn auto-battle-btn';
      autoBattleBtn.innerHTML = `<span class="skill-name"></span><span class="skill-meta"></span>`;
      autoBattleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setAutoBattleEnabled(!autoBattleEnabled);
      });
      if (skillBarEl && skillBarEl.parentNode === combatBottom) {
        combatBottom.insertBefore(autoBattleBtn, skillBarEl);
      } else {
        combatBottom.appendChild(autoBattleBtn);
      }
    } else {
      autoBattleBtn = document.getElementById('btn-auto-battle');
    }

    const coopHead = document.querySelector('#coop-panel .coop-head');
    if (coopHead && !document.getElementById('btn-coop-close')) {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.id = 'btn-coop-close';
      closeBtn.className = 'coop-close-btn';
      closeBtn.setAttribute('aria-label', 'Close');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setCoopDrawerOpen(false);
      });
      coopHead.appendChild(closeBtn);
    }
  })();

  function getSkillMetaText(sk, check, lang) {
    if (!isCompactTouchUi) {
      return check.badge || '';
    }
    const isEn = lang === 'en';
    if (sk.id === 'dragon-mend') return isEn ? 'Party Heal' : '群疗';
    if (sk.targetMode === 'all') return isEn ? 'AoE' : '群攻';
    if (sk.targetMode === 'single') return isEn ? 'Single' : '单体';
    return check.badge || '';
  }

  const SKILLS = (window.GHIBLI_SKILLS || [])
    .filter(sk => !sk.voyageSkill || Store.isVoyageSkillUnlocked?.(sk.id))
    .sort((a, b) => (a.order || 99) - (b.order || 99));

  const params = new URLSearchParams(window.location.search);
  const explicitBeast = params.get('beast');
  const beastId = (!config.voyage && explicitBeast) || config.defaultBeastId || 'boar';
  const leadDef = DATA.BEASTS[beastId] || DATA.BEASTS[config.defaultBeastId] || DATA.BEASTS.boar;
  const requestedInstance = params.get('instance');
  // An old arena URL must not award a voyage clear under a different encounter.
  if ((leadDef.voyage && !config.voyage) || (!leadDef.voyage && DATA.BEASTS[requestedInstance]?.voyage)) {
    window.location.replace(new URL('battles/battle-voyage.html' + window.location.search, document.baseURI).href);
    return;
  }
  const instanceId = leadDef.voyage && (leadDef.isMidBoss || !/^(atlantis|lava|alpha)_patrol_[1-8]$/.test(requestedInstance))
    ? beastId : requestedInstance || config.defaultInstanceId || ('preview_' + beastId);
  const reqBattleId = params.get('battle') || '';
  const isCoopAssistJoin = Boolean(reqBattleId && params.get('coop') === '1');
  const roomParam = params.get('room') || '';
  const rawReturn = leadDef.voyage ? leadDef.returnPage : params.get('return') || '';
  const cluesParam = params.get('clues') || '';
  const requiredClueIds = cluesParam ? cluesParam.split(',').map((s) => s.trim()).filter(Boolean) : null;
  const voyageBoss = Boolean(leadDef.voyage && leadDef.isMidBoss);
  const voyageLocked = voyageBoss && !Store.getBossClearRecord(instanceId).canChallenge;
  window.GHIBLI_RPG?.BgmManager?.init?.(leadDef.isMidBoss ? 'battle-boss' : 'battle-normal', { position: 'battle' });
  syncBgmButtonPlacement();

  const returnPage = /^[a-z0-9-]+\.html$/i.test(rawReturn)
    ? rawReturn
    : (explicitBeast
      ? (leadDef.returnPage || config.defaultReturnPage || 'ghibli-valley.html')
      : (config.defaultReturnPage || leadDef.returnPage || 'ghibli-valley.html'));

  const StoryOpenings = window.GHIBLI_RPG && window.GHIBLI_RPG.StoryOpenings;
  const battleSceneId = config.sceneId || returnPage.replace(/\.html$/i, '');
  const currentBattlePage = (() => {
    try {
      const pn = String((window.location && window.location.pathname) || '');
      const seg = pn.split('/').filter(Boolean).pop() || '';
      if (/^battle-[a-z0-9-]+\.html$/i.test(seg)) return `battles/${seg}`;
    } catch (_) {}
    return (NAV && typeof NAV.getBattlePage === 'function')
      ? NAV.getBattlePage(returnPage, { beastId, instanceId })
      : 'battles/battle-ghibli.html';
  })();
  let cgPlaying = false;
  let coopInviteModalOpen = false;

  function getReturnLabel(isEn) {
    const meta = NAV && NAV.WORLD_PAGES && NAV.WORLD_PAGES[returnPage];
    if (meta) {
      return isEn ? `Return to ${meta.en}` : `返回${meta.zh}`;
    }
    if (config.returnLabelZh || config.returnLabelEn) {
      return isEn ? (config.returnLabelEn || config.returnLabelZh) : (config.returnLabelZh || config.returnLabelEn);
    }
    if (returnPage === 'ghibli-valley.html') return isEn ? 'Return to Valley' : '返回风之河谷';
    if (leadDef.returnPage === returnPage && (leadDef.returnLabel || leadDef.returnLabelEn)) {
      return isEn ? (leadDef.returnLabelEn || leadDef.returnLabel) : leadDef.returnLabel;
    }
    return isEn ? 'Return to World' : '返回原世界';
  }

  const packDef = (DATA.ENCOUNTER_PACKS && DATA.ENCOUNTER_PACKS[beastId]) || {
    name: leadDef.name,
    nameEn: leadDef.nameEn,
    members: [leadDef.id]
  };
  const stageTier = packDef.stageTier || leadDef.stageTier || 1;
  const isBossBattle = Boolean(
    leadDef.isMidBoss
    || packDef.isMidBossPack
    || String(instanceId || '').toLowerCase().startsWith('boss_')
  );
  if (roomParam) {
    Store.setProfile({ roomCode: roomParam });
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(config.backgroundColor ?? 0x6ec3f4);
  scene.fog = new THREE.FogExp2(config.fogColor ?? 0x9ed8f0, config.fogDensity ?? 0.011);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.2, 320);
  const baseCamPos = new THREE.Vector3(-0.2, 6.8, 17.5);
  const baseCamLookAt = new THREE.Vector3(0.4, 1.5, 0);
  function updateBattleCameraForViewport() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.aspect = aspect;
    if (isCompactTouchUi && aspect < 1.0) {
      const portraitFov = 58;
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(portraitFov * 0.5));
      const neededDist = 7.5 / Math.max(0.22, tanHalf * aspect);
      const clampedZ = Math.min(31.0, Math.max(18.0, neededDist * 0.94));
      const frac = Math.min(1, Math.max(0, (clampedZ - 17.5) / 13.5));
      camera.fov = portraitFov;
      baseCamPos.set(0.0, 6.8 + frac * 3.2, clampedZ);
      baseCamLookAt.set(0.1, 1.5 - frac * 0.45, 0);
    } else {
      camera.fov = 48;
      baseCamPos.set(-0.2, 6.8, 17.5);
      baseCamLookAt.set(0.4, 1.5, 0);
    }
    camera.position.copy(baseCamPos);
    camera.lookAt(baseCamLookAt);
    camera.updateProjectionMatrix();
  }
  updateBattleCameraForViewport();

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = config.exposure ?? 1.12;
  document.getElementById('arena-canvas').appendChild(renderer.domElement);

  if (config.pmrem !== false && typeof applyPmremSkyEnv === 'function') {
    applyPmremSkyEnv(THREE, renderer, scene, config.pmrem || {});
  }

  let composer = null;
  let bloomPass = null;
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      config.bloomStrength ?? 0.40,
      config.bloomRadius ?? 0.52,
      config.bloomThreshold ?? 0.88
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  } catch (err) {
    composer = null;
    bloomPass = null;
  }

  const hemiLight = new THREE.HemisphereLight(
    config.hemiSky ?? 0xeef8ff,
    config.hemiGround ?? 0x7aa864,
    config.hemiIntensity ?? 1.45
  );
  scene.add(hemiLight);

  const sun = new THREE.DirectionalLight(config.sunColor ?? 0xfff1c9, config.sunIntensity ?? 2.15);
  sun.position.set(14, 22, 12);
  sun.castShadow = true;
  scene.add(sun);

  const frontFill = new THREE.DirectionalLight(config.fillColor ?? 0xfff2dc, config.fillIntensity ?? 0.90);
  frontFill.position.set(-8, 10, 15);
  scene.add(frontFill);

  function buildDefaultArena({ scene: sc }) {
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(42, 48),
      new THREE.MeshStandardMaterial({ color: 0x6ab85c, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    sc.add(ground);

    const arenaRing = new THREE.Mesh(
      new THREE.RingGeometry(9.4, 9.9, 48),
      new THREE.MeshBasicMaterial({ color: 0xfff0b3, side: THREE.DoubleSide, transparent: true, opacity: 0.4 })
    );
    arenaRing.rotation.x = -Math.PI / 2;
    arenaRing.position.y = 0.03;
    sc.add(arenaRing);
    return null;
  }

  const arenaCtrl = typeof config.buildArena === 'function'
    ? config.buildArena({
        THREE,
        scene,
        renderer,
        camera,
        hemiLight,
        sun,
        frontFill,
        bloomPass,
        beastId,
        instanceId,
        isMidBoss: Boolean(leadDef.isMidBoss),
        Store,
        DATA
      })
    : buildDefaultArena({ THREE, scene });

  const playerPos = new THREE.Vector3(-5.6, 0, 0.2);
  const playerGroup = new THREE.Group();
  const cloak = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 1.8, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b86b8, roughness: 0.65 })
  );
  cloak.position.y = 0.95;
  const pHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xfde2c8, roughness: 0.6 })
  );
  pHead.position.y = 2.05;
  const hat = new THREE.Mesh(
    new THREE.ConeGeometry(0.58, 0.52, 12),
    new THREE.MeshStandardMaterial({ color: 0xf4d27a, roughness: 0.7 })
  );
  hat.position.y = 2.45;
  playerGroup.add(cloak, pHead, hat);
  playerGroup.position.copy(playerPos);
  playerGroup.rotation.y = Math.PI / 2;
  scene.add(playerGroup);

  let battleAvatar = null;
  let battleEquipCtrl = null;
  const initAvatarId = (AvatarLoader && typeof AvatarLoader.resolvePreferredAvatarId === 'function')
    ? AvatarLoader.resolvePreferredAvatarId(Store)
    : (Store.getState().avatarId || Store.getDefaultAvatarId?.() || 'pastoral-adventurer');
  if (initAvatarId && initAvatarId !== 'none' && AvatarLoader) {
    Promise.resolve(AvatarLoader.initManifest?.()).then(() =>
      AvatarLoader.loadAvatar(THREE, initAvatarId, { scale: 1.55, pose: 'idle', store: Store })
    ).then((inst) => {
      battleAvatar = inst;
      cloak.visible = false;
      pHead.visible = false;
      hat.visible = false;
      battleEquipCtrl = EQUIP.applyToAvatar(THREE, inst, Store.getState().equipped);
      playerGroup.add(inst.root);
    }).catch(() => {});
  }

  function buildBeastMesh(def) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: def.bodyColor, roughness: 0.78 });
    const accMat = new THREE.MeshStandardMaterial({ color: def.accentColor, roughness: 0.45 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff4c38 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.3, 1.3), bodyMat);
    torso.position.y = 1.1;
    torso.castShadow = true;
    g.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), bodyMat);
    head.position.set(1.15, 1.4, 0);
    head.castShadow = true;
    g.add(head);

    for (const zSign of [-0.25, 0.25]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
      eye.position.set(1.68, 1.56, zSign);
      g.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 8), accMat);
      horn.position.set(1.4, 1.88, zSign * 1.1);
      horn.rotation.z = -0.5;
      g.add(horn);
    }

    for (const lx of [-0.72, 0.72]) {
      for (const lz of [-0.42, 0.42]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.82, 8), bodyMat);
        leg.position.set(lx, 0.41, lz);
        g.add(leg);
      }
    }
    g.scale.setScalar(def.scale || 1);
    return g;
  }

  function buildImpMesh(def) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor,
      emissive: new THREE.Color(def.bodyColor),
      emissiveIntensity: 0.28,
      roughness: 0.55
    });
    const accMat = new THREE.MeshStandardMaterial({
      color: def.accentColor,
      emissive: new THREE.Color(def.accentColor),
      emissiveIntensity: 0.65,
      side: THREE.DoubleSide
    });

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.35, 10), bodyMat);
    body.position.y = 0.85;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), bodyMat);
    head.position.y = 1.68;
    g.add(head);

    for (const zs of [-0.18, 0.18]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), accMat);
      eye.position.set(0.38, 1.72, zs);
      g.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 6), accMat);
      horn.position.set(0.05, 2.15, zs * 1.3);
      g.add(horn);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.72), accMat);
      wing.position.set(-0.25, 1.3, zs * 2.6);
      wing.rotation.y = zs > 0 ? 0.55 : -0.55;
      g.add(wing);
    }

    g.scale.setScalar(def.scale || 0.85);
    return g;
  }

  function buildPortalBossMesh(def) {
    const g = new THREE.Group();
    const armMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x3b2c68,
      emissive: new THREE.Color(def.emissiveColor || 0x6234d9),
      emissiveIntensity: 0.38,
      roughness: 0.42,
      metalness: 0.35
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffc857,
      emissive: new THREE.Color(0xff9f38),
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.62
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x9b70ff,
      emissive: new THREE.Color(0x6d3dff),
      emissiveIntensity: 0.72,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 1.35, 12), armMat);
    lower.position.y = 0.72;
    lower.castShadow = true;
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.85, 1.45, 12), armMat);
    chest.position.y = 1.95;
    chest.castShadow = true;
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 8, 20), goldMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 1.32;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), wingMat);
    core.position.set(0.86, 2.0, 0);
    g.add(lower, chest, belt, core);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), armMat);
    head.position.set(0.28, 3.0, 0);
    head.castShadow = true;
    g.add(head);

    let wingL = null, wingR = null;
    for (const zs of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd24a }));
      eye.position.set(0.84, 3.06, zs * 0.24);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.85, 8), goldMat);
      horn.position.set(0.08, 3.68, zs * 0.36);
      horn.rotation.z = 0.28;
      horn.rotation.x = -zs * 0.22;
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), goldMat);
      pauldron.position.set(0, 2.5, zs * 1.18);
      pauldron.rotation.x = zs * 0.4;
      g.add(eye, horn, pauldron);

      const wp = new THREE.Group();
      wp.position.set(-0.55, 2.25, zs * 0.45);
      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 1.95), wingMat);
      sail.position.set(-0.25, 0.28, zs * 0.95);
      sail.rotation.y = zs * 0.35;
      sail.rotation.z = -0.25;
      wp.add(sail);
      g.add(wp);
      if (zs < 0) wingL = wp;
      else wingR = wp;
    }

    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.08, 10, 32), goldMat);
    haloRing.rotation.x = Math.PI / 2 - 0.15;
    haloRing.position.set(0.15, 4.18, 0);
    g.add(haloRing);

    g.userData.wingL = wingL;
    g.userData.wingR = wingR;
    g.userData.haloRing = haloRing;
    g.userData.armMat = armMat;
    g.scale.setScalar(def.scale || 1.85);
    return g;
  }

  function buildAircraftMesh(def) {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: def.bodyColor || 0x1b2f4a, metalness: 0.65, roughness: 0.28 });
    const neonMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0x00f5d4,
      emissive: def.accentColor || 0x00f5d4,
      emissiveIntensity: 0.75,
      metalness: 0.35,
      roughness: 0.2
    });
    const fuse = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.85), hullMat);
    fuse.position.y = 1.65;
    fuse.castShadow = true;
    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), neonMat);
    cockpit.scale.set(1.3, 0.65, 0.85);
    cockpit.position.set(-0.35, 1.9, 0);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 2.75), hullMat);
    wing.position.set(0.1, 1.62, 0);
    const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.14), neonMat);
    stripL.position.set(0.1, 1.66, -1.25);
    const stripR = stripL.clone();
    stripR.position.z = 1.25;
    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.4, 12), neonMat);
    thruster.rotation.z = Math.PI / 2;
    thruster.position.set(1.1, 1.65, 0);
    g.add(fuse, cockpit, wing, stripL, stripR, thruster);
    g.scale.setScalar(def.scale || 1.15);
    return g;
  }

  const FORMATIONS = leadDef.isMidBoss
    ? {
        1: [[5.8, 0, 0]],
        2: [[5.8, 0, -1.2], [4.4, 0, 2.8]],
        3: [[5.8, 0, 0.0], [4.4, 0, -3.5], [4.4, 0, 3.5]]
      }
    : {
        1: [[5.2, 0, 0]],
        2: [[4.9, 0, -2.0], [5.8, 0, 2.0]],
        3: [[4.6, 0, -3.1], [6.2, 0, 0.1], [4.6, 0, 3.2]]
      };

  const memberIds = packDef.members || [leadDef.id];
  const isMultiBossPack = memberIds.length >= 2 && memberIds.every((id) => Boolean(DATA.BEASTS[id] && DATA.BEASTS[id].isMidBoss));
  const MULTI_BOSS_FORMATIONS = {
    2: [[4.6, 0, -2.0], [4.2, 0, 2.8]],
    3: [[4.6, 0, -1.2], [2.0, 0, -3.4], [5.4, 0, 3.2]]
  };
  const activeFormations = isMultiBossPack ? MULTI_BOSS_FORMATIONS : FORMATIONS;
  const slots = activeFormations[Math.min(3, memberIds.length)] || FORMATIONS[1];
  const startAtbs = [32, 54, 72];
  const enemies = [];
  const enemyHitMeshes = [];

  memberIds.forEach((mId, idx) => {
    const def = DATA.BEASTS[mId] || (DATA.MINIONS && DATA.MINIONS[mId]) || leadDef;
    const posArr = slots[idx % slots.length];
    const basePos = new THREE.Vector3(posArr[0], posArr[1], posArr[2]);
    const BossModels = (window.GHIBLI_RPG && window.GHIBLI_RPG.BossModels) || window.GHIBLI_BOSS_MODELS;
    const bossBuilt = (BossModels && typeof BossModels.hasBoss === 'function' && BossModels.hasBoss(def.id))
      ? BossModels.buildBoss(THREE, def, { isBoss: Boolean(def.isBoss), isMidBoss: Boolean(def.isMidBoss) })
      : null;
    const MonsterModels = (window.GHIBLI_RPG && window.GHIBLI_RPG.MonsterModels) || window.GHIBLI_MONSTER_MODELS;
    const monsterBuilt = bossBuilt || (
      (MonsterModels && typeof MonsterModels.hasMonster === 'function' && MonsterModels.hasMonster(def.id))
        ? MonsterModels.buildMonster(THREE, def, { isBoss: Boolean(def.isBoss) })
        : null
    );
    const BeastVisuals = window.GHIBLI_RPG && window.GHIBLI_RPG.BeastVisuals;
    const customBuilt = monsterBuilt || (
      (BeastVisuals && BeastVisuals.hasCustomBeast && BeastVisuals.hasCustomBeast(def.id))
        ? BeastVisuals.buildBeastVisual(THREE, def, Boolean(def.isBoss))
        : null
    );
    const meshGroup = customBuilt
      ? customBuilt.group
      : (def.meshKind === 'portal_boss'
        ? buildPortalBossMesh(def)
        : (def.meshKind === 'aircraft'
          ? buildAircraftMesh(def)
          : (def.meshKind === 'imp' ? buildImpMesh(def) : buildBeastMesh(def))));
    meshGroup.position.copy(basePos);
    // MonsterModels & BeastVisuals custom beasts are built facing +Z -> rotate -PI/2 so they face -X (toward player).
    // buildAircraftMesh has cockpit at -X and thruster at +X -> rotate 0 to face -X.
    // Default beast/imp/portal_boss builders face +X -> rotate PI to face -X.
    meshGroup.rotation.y = customBuilt
      ? -Math.PI / 2
      : (def.meshKind === 'aircraft' ? 0 : Math.PI);
    meshGroup.userData.enemyIndex = idx;
    meshGroup.traverse((ch) => { ch.userData.enemyIndex = idx; });
    scene.add(meshGroup);
    enemyHitMeshes.push(meshGroup);

    const enObj = {
      uid: leadDef.voyage ? def.id : `e_${idx}`,
      index: idx,
      def,
      isBoss: Boolean(def.isBoss),
      isMidBoss: Boolean(def.isMidBoss),
      hp: def.maxHp,
      maxHp: def.maxHp,
      atk: def.atk,
      speed: def.speed || 1.0,
      gold: def.gold || 13,
      xp: def.xp || 23,
      atb: startAtbs[idx % startAtbs.length],
      skillCds: {},
      debuffs: { confusion: 0, frenzy: 0, stun: 0 },
      turnCount: 0,
      enraged: false,
      basePos,
      group: meshGroup,
      visualCtrl: customBuilt,
      glbCtrl: null,
      hitFlash: 0,
      alive: true
    };
    enemies.push(enObj);

    if (GlbModelLoader && typeof GlbModelLoader.tryLoadBeastGlb === 'function') {
      GlbModelLoader.tryLoadBeastGlb(THREE, def).then((glbInst) => {
        if (!glbInst) return;
        for (const ch of meshGroup.children.slice()) {
          meshGroup.remove(ch);
        }
        meshGroup.scale.setScalar(1);
        meshGroup.rotation.y = Math.PI;
        glbInst.root.traverse((ch) => { ch.userData.enemyIndex = idx; });
        meshGroup.add(glbInst.root);
        enObj.glbCtrl = glbInst;
      }).catch(() => {});
    }
  });

  const trial = voyageBoss ? global.GHIBLI_BATTLE.createVoyageTrial(enemies[0]) : null;
  if (trial?.guard) SKILLS.push(trial.guard);

  const targetRing = new THREE.Mesh(
    new THREE.RingGeometry(leadDef.isMidBoss ? 2.1 : 1.35, leadDef.isMidBoss ? 2.45 : 1.62, 36),
    new THREE.MeshBasicMaterial({ color: 0xffd95a, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.position.set(enemies[0].basePos.x, 0.06, enemies[0].basePos.z);
  scene.add(targetRing);

  let selectedEnemyIdx = 0;

  function getSelectedEnemy() {
    if (enemies[selectedEnemyIdx] && enemies[selectedEnemyIdx].alive) return enemies[selectedEnemyIdx];
    const firstAlive = enemies.findIndex((e) => e.alive);
    if (firstAlive >= 0) {
      selectedEnemyIdx = firstAlive;
      return enemies[firstAlive];
    }
    return enemies[0];
  }

  function selectEnemy(idx) {
    if (!enemies[idx] || !enemies[idx].alive) return;
    selectedEnemyIdx = idx;
    if (playerTurnWaiting && !autoBattleEnabled && turnWaitRemainingSec > 0 && turnWaitRemainingSec < TARGET_SWITCH_MIN_SEC) {
      turnWaitRemainingSec = TARGET_SWITCH_MIN_SEC;
    }
    renderEnemyCards();
  }

  function cycleEnemyTarget(step = 1) {
    const aliveIndices = [];
    for (let i = 0; i < enemies.length; i++) {
      if (enemies[i] && enemies[i].alive) aliveIndices.push(i);
    }
    if (aliveIndices.length === 0) return -1;
    const curPos = aliveIndices.indexOf(selectedEnemyIdx);
    let nextIdx;
    if (curPos < 0 || aliveIndices.length === 1) {
      nextIdx = aliveIndices[0];
    } else {
      const delta = step < 0 ? -1 : 1;
      nextIdx = aliveIndices[(curPos + delta + aliveIndices.length) % aliveIndices.length];
    }
    selectEnemy(nextIdx);
    return nextIdx;
  }

  const fxRunners = [];
  function registerFx(fn) { fxRunners.push(fn); }

  function spawnBurst(origin, colorHex, count = 16) {
    const parts = [];
    const geo = new THREE.SphereGeometry(0.13, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(origin);
      scene.add(m);
      parts.push({ m, vx: (Math.random() - 0.5) * 8, vy: 1.5 + Math.random() * 5, vz: (Math.random() - 0.5) * 8 });
    }
    let t = 0;
    registerFx((dt) => {
      t += dt;
      for (const p of parts) {
        p.vy -= 12 * dt;
        p.m.position.x += p.vx * dt;
        p.m.position.y += p.vy * dt;
        p.m.position.z += p.vz * dt;
        p.m.scale.setScalar(Math.max(0.05, 1 - t * 1.6));
      }
      if (t >= 0.6) {
        parts.forEach((p) => scene.remove(p.m));
        return false;
      }
      return true;
    });
  }

  let playerAtb = 85;
  let actionBusy = false;
  let battleEnded = false;
  let outcome = null;
  let lastLvlRes = null;
  let totalPackGold = 0;
  let totalPackXp = 0;
  let bonusGold = 0;
  let droppedEquipItem = null;
  let spareDrop = false;
  let newlyUnlockedSkill = null;
  let droppedHerbsList = [];
  let droppedEssencesList = [];
  let lastBossClearRec = null;
  let xpSuppressedForEscapeRetry = false;
  let xpSuppressReason = null;
  let hadPrevBossClear = false;
  let wildCoreRoll = null;
  let localTotalDmg = 0;
  let shakeTime = 0;
  let audioCtx = null;
  let activeTurnBanner = '';
  const skillCooldowns = {};
  const skillBtnRefs = new Map();

  // Debuffs & 3D status rings around player
  const playerDebuffs = { slow: 0, stun: 0, root: 0, silence: 0, confusion: 0 };
  const playerSpeedBuff = { pct: 0, remaining: 0 };
  const shield = { hp: 0, remaining: 0 };

  function applyStilltide() {
    playerDebuffs.silence = playerDebuffs.confusion = 0;
    trial?.clearMirror(false);
    shield.hp = Math.round(EQUIP.computeStats(Store.getState()).effectiveMaxHp * 0.2);
    shield.remaining = 4;
    showFloatNumber(playerPos, `🛡️ +${shield.hp}`, '#82ffeb');
    for (const vis of allyVisuals.values()) {
      if (vis.basePos) showFloatNumber(vis.basePos, '🛡️ 20%', '#82ffeb');
    }
  }

  function damagePlayer(amount) {
    const p = Store.getState();
    const absorbed = Math.min(amount, shield.hp);
    shield.hp -= absorbed;
    const damage = amount - absorbed;
    const nextHp = Math.max(0, p.hp - damage);
    Store.setHpMp(nextHp, p.mp);
    showFloatNumber(playerPos, absorbed ? `🛡️ ${absorbed} · −${damage}` : `-${damage}`, absorbed ? '#82ffeb' : '#ff6f6f');
    return nextHp;
  }

  function checkVoyageEnrage(enemy) {
    if (trial && !enemy.enraged && enemy.hp <= enemy.maxHp * enemy.def.enrageHpPct) {
      enemy.enraged = true;
      enemy.speed *= 1.15;
      trial.signal();
    }
  }

  const slowRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.08, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x62d8ff, transparent: true, opacity: 0.85 })
  );
  slowRingMesh.rotation.x = Math.PI / 2;
  slowRingMesh.position.y = 0.14;
  slowRingMesh.visible = false;
  playerGroup.add(slowRingMesh);

  const rootRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.09, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xc78cff, transparent: true, opacity: 0.9 })
  );
  rootRingMesh.rotation.x = Math.PI / 2;
  rootRingMesh.position.y = 1.05;
  rootRingMesh.visible = false;
  playerGroup.add(rootRingMesh);

  const stunGroup = new THREE.Group();
  stunGroup.position.y = 3.05;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    star.position.set(Math.cos(a) * 0.58, 0, Math.sin(a) * 0.58);
    stunGroup.add(star);
  }
  stunGroup.visible = false;
  playerGroup.add(stunGroup);

  // Co-op Party & Valley AI Allies (auto-joins Zero-7 & Xiao Kui in Cyberpunk Party!)
  const CoopSyncMod = window.GHIBLI_RPG && window.GHIBLI_RPG.CoopBattleSync;
  let syncedParty = [];
  let coopMode = 'local-coop';
  const cyberStoryState = (Store && typeof Store.getCyberStory === 'function') ? Store.getCyberStory() : {};
  const youthDuoDone = Boolean(
    cyberStoryState.partyJoined
    || (Store && typeof Store.isNpcDone === 'function' && Store.isNpcDone('npc_cyb_youth_duo'))
    || (Store && typeof Store.getState === 'function' && Store.getState().completedNpcs && Store.getState().completedNpcs.npc_cyb_youth_duo)
  );
  const isCyberBattle = (
    battleSceneId === 'oriental-cyberpunk-world'
    || battleSceneId === 'oriental-cyberpunk-underground-bunker'
    || String(returnPage || '').includes('oriental-cyberpunk')
    || String(beastId || '').startsWith('cyber_')
  );
  const useCyberYouthAllies = Boolean(isCyberBattle && youthDuoDone);
  const celestialBossDefeated = Boolean(
    Store && (
      (typeof Store.getBossClearRecord === 'function' && Number(Store.getBossClearRecord('boss_celestial_guardian', {
        maxClears: 3,
        portalPermanentClears: 3,
        requiresClues: false,
        requiresNpcs: false
      })?.count || 0) >= 1)
      || (typeof Store.getState === 'function' && Number(Store.getState()?.bossClears?.boss_celestial_guardian?.count || 0) >= 1)
    )
  );
  const cyberYouthLv = celestialBossDefeated ? 100 : 50;
  let aiAlliesEnabled = useCyberYouthAllies;
  const aiAllies = useCyberYouthAllies
    ? [
        {
          uid: 'ally_zero7',
          name: `觉醒少年 · 零七 (Lv.${cyberYouthLv})`,
          nameEn: `Youth · Zero-7 (Lv.${cyberYouthLv})`,
          level: cyberYouthLv,
          color: 0x1d4ed8,
          hatColor: 0x22d3ee,
          atk: celestialBossDefeated ? 860 : 260,
          speed: celestialBossDefeated ? 2.35 : 1.55,
          atb: 65,
          hp: celestialBossDefeated ? 2350 : 1150,
          maxHp: celestialBossDefeated ? 2350 : 1150,
          totalDmg: 0,
          skillName: '苍岚反算法破盾斩',
          skillNameEn: 'Rift Counter-Algo Slash',
          burstChance: 0.30,
          burstMult: 1.55,
          burstSkillName: '龙魂过载星陨斩',
          burstSkillNameEn: 'Dragon Overdrive Breaker',
          fxColor: 0x22d3ee
        },
        {
          uid: 'ally_xiaokui',
          name: `觉醒少女 · 小葵 (Lv.${cyberYouthLv})`,
          nameEn: `Youth · Xiao Kui (Lv.${cyberYouthLv})`,
          level: cyberYouthLv,
          color: 0xe11d48,
          hatColor: 0xfbbf24,
          atk: celestialBossDefeated ? 780 : 235,
          speed: celestialBossDefeated ? 2.55 : 1.68,
          atb: 40,
          hp: celestialBossDefeated ? 2280 : 1100,
          maxHp: celestialBossDefeated ? 2280 : 1100,
          totalDmg: 0,
          skillName: '翠灵自由星火矢',
          skillNameEn: 'Sylvan Spark Volley',
          aoeChance: 0.36,
          aoeMult: 0.80,
          aoeSkillName: '星火连珠齐射',
          aoeSkillNameEn: 'Starfire Multi-Volley',
          supportHealChance: 0.28,
          supportHealAmt: celestialBossDefeated ? 210 : 95,
          fxColor: 0xfbbf24
        }
      ]
    : [
        {
          uid: 'ally_asha',
          name: '林风向导 · 阿夏',
          nameEn: 'Wind Guide · Asha',
          color: 0x3b86b8,
          hatColor: 0xf4d27a,
          atk: 34,
          speed: 1.08,
          atb: 45,
          hp: 360,
          maxHp: 360,
          totalDmg: 0,
          skillName: '青风连矢',
          skillNameEn: 'Gale Volley',
          fxColor: 0x72f5c4
        },
        {
          uid: 'ally_pazu',
          name: '风车工匠 · 巴鲁',
          nameEn: 'Smith · Pazu',
          color: 0xc95d3d,
          hatColor: 0x5c4738,
          atk: 42,
          speed: 0.95,
          atb: 25,
          hp: 420,
          maxHp: 420,
          totalDmg: 0,
          skillName: '炎锤爆破',
          skillNameEn: 'Forge Blast',
          fxColor: 0xffa64d
        }
      ];

  const ALLY_SLOTS = [
    new THREE.Vector3(-6.9, 0, -2.5),
    new THREE.Vector3(-6.9, 0, 2.5),
    new THREE.Vector3(-8.2, 0, 0.2)
  ];
  const allyVisuals = new Map();

  function createAllyTagSprite(label) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 56;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(18, 36, 56, 0.85)';
    ctx.beginPath();
    ctx.roundRect(6, 6, 244, 44, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 232, 255, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(label || 'Ally').slice(0, 14), 128, 28);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.position.y = 2.95;
    sp.scale.set(2.5, 0.56, 1);
    return sp;
  }

  function createAlly3dMesh(colorHex, hatHex, label) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 1.5, 12),
      new THREE.MeshStandardMaterial({ color: colorHex || 0x4ca6e8, roughness: 0.65 })
    );
    body.position.y = 0.8;
    body.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfde2c8, roughness: 0.6 })
    );
    head.position.y = 1.75;
    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: hatHex || 0xf4d27a, roughness: 0.7 })
    );
    hat.position.y = 2.1;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.88, 24),
      new THREE.MeshBasicMaterial({ color: 0x7ceeff, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    const tag = createAllyTagSprite(label);
    g.add(body, head, hat, ring, tag);
    g.rotation.y = Math.PI / 2;
    return { root: g, tag, label };
  }

  function rebuildAllyVisuals() {
    const lang = I18N.getLang();
    const meId = Store.getState().playerId;
    const desired = [];
    for (const m of syncedParty) {
      if (!m || m.playerId === meId) continue;
      desired.push({
        uid: `peer_${m.playerId}`,
        label: m.nickname || 'Teammate',
        color: 0x4ca6e8,
        hatColor: 0x9ef0ff
      });
    }
    if (aiAlliesEnabled) {
      for (const a of aiAllies) {
        desired.push({
          uid: a.uid,
          label: I18N.pick(a, 'name', lang),
          color: a.color,
          hatColor: a.hatColor
        });
      }
    }
    const capped = desired.slice(0, ALLY_SLOTS.length);
    const keepSet = new Set(capped.map((d) => d.uid));
    for (const [uid, vis] of allyVisuals.entries()) {
      if (!keepSet.has(uid)) {
        scene.remove(vis.root);
        allyVisuals.delete(uid);
      }
    }
    capped.forEach((d, idx) => {
      let vis = allyVisuals.get(d.uid);
      if (!vis) {
        vis = createAlly3dMesh(d.color, d.hatColor, d.label);
        scene.add(vis.root);
        allyVisuals.set(d.uid, vis);
      } else if (vis.label !== d.label) {
        vis.root.remove(vis.tag);
        vis.tag = createAllyTagSprite(d.label);
        vis.root.add(vis.tag);
        vis.label = d.label;
      }
      vis.basePos = ALLY_SLOTS[idx];
      if (!vis.lungeT) {
        vis.root.position.copy(vis.basePos);
      }
    });
  }

  function canUseStunCureHerb(inv) {
    const herbSk = SKILLS.find((s) => s && s.id === 'herb-heal');
    return Boolean(herbSk && typeof herbSk.canCleanseDebuff === 'function' && herbSk.canCleanseDebuff(inv, 'stun'));
  }

  function getSkillSealReason(skillId) {
    const pState = Store.getState();
    for (const [dId, rem] of Object.entries(playerDebuffs)) {
      if (rem <= 0) continue;
      if (dId === 'stun' && skillId === 'herb-heal' && canUseStunCureHerb(pState.inventory)) {
        continue;
      }
      const dDef = DATA.STATUS_EFFECTS && DATA.STATUS_EFFECTS[dId];
      if (!dDef) continue;
      if (dDef.blocksAllSkills || (Array.isArray(dDef.sealedSkills) && dDef.sealedSkills.includes(skillId))) {
        return dDef;
      }
    }
    return null;
  }

  function computeDebuffAtbMult() {
    if (playerDebuffs.stun > 0) return 0;
    let mult = 1.0;
    if (playerDebuffs.slow > 0) mult *= (DATA.STATUS_EFFECTS?.slow?.atbMult || 0.5);
    if (playerDebuffs.root > 0) mult *= (DATA.STATUS_EFFECTS?.root?.atbMult || 0.85);
    return mult;
  }

  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function showFloatNumber(worldPos, text, color) {
    const v = worldPos.clone().add(new THREE.Vector3(0, 2.2, 0)).project(camera);
    const x = (v.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-v.y * 0.5 + 0.5) * window.innerHeight;
    const el = document.createElement('div');
    el.className = 'float-dmg';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 980);
  }

  const raycaster = new THREE.Raycaster();
  const pNdc = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (isCompactTouchUi && coopDrawerOpen) {
      setCoopDrawerOpen(false);
    }
    if (battleEnded) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pNdc, camera);
    const hits = raycaster.intersectObjects(enemyHitMeshes, true);
    if (hits.length && Number.isInteger(hits[0].object.userData.enemyIndex)) {
      selectEnemy(hits[0].object.userData.enemyIndex);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' && e.code !== 'Tab') return;
    if (e.ctrlKey || e.altKey || e.metaKey || battleEnded) return;
    const resultModal = document.getElementById('result-modal');
    if (resultModal && resultModal.classList.contains('active')) return;
    const tgt = e.target;
    const tag = tgt && tgt.tagName ? tgt.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
    e.preventDefault();
    cycleEnemyTarget(e.shiftKey ? -1 : 1);
  });

  function buildSkillBarOnce() {
    const bar = document.getElementById('skill-bar');
    bar.innerHTML = '';
    skillBtnRefs.clear();

    const heroLvNow = Store.getState().level || 1;
    const activeSkills = SKILLS.filter((sk) => (!sk.unlockLevel || heroLvNow >= sk.unlockLevel)
      && (sk.voyageSkill || !sk.requiresUnlock || Store.isSkillUnlocked?.(sk.id)));
    activeSkills.forEach((sk) => {
      const btn = document.createElement('button');
      btn.className = 'skill-btn';
      btn.dataset.skillId = sk.id;
      btn.innerHTML = `
        <span class="skill-name"></span>
        <span class="skill-meta"></span>
        <div class="cd-overlay">
          <div class="cd-ring">
            <svg viewBox="0 0 36 36">
              <circle class="cd-track" cx="18" cy="18" r="15"></circle>
              <circle class="cd-arc" cx="18" cy="18" r="15"></circle>
            </svg>
            <span class="cd-sec"></span>
          </div>
        </div>
      `;
      btn.addEventListener('click', () => handleCastSkill(sk));
      bar.appendChild(btn);
      skillBtnRefs.set(sk.id, {
        skill: sk,
        btn,
        nameEl: btn.querySelector('.skill-name'),
        metaEl: btn.querySelector('.skill-meta'),
        cdOverlay: btn.querySelector('.cd-overlay'),
        cdArc: btn.querySelector('.cd-arc'),
        cdSec: btn.querySelector('.cd-sec')
      });
    });

    const flee = document.createElement('button');
    flee.className = 'skill-btn flee-btn';
    flee.id = 'btn-flee';
    flee.innerHTML = `<span class="skill-name"></span><span class="skill-meta"></span>`;
    flee.addEventListener('click', handleFlee);
    bar.appendChild(flee);
  }

  function renderEnemyCards() {
    const lang = I18N.getLang();
    const isEn = lang === 'en';
    const stack = document.getElementById('enemy-stack');
    const livingCount = enemies.filter((e) => e.alive).length;
    const packName = I18N.pick(packDef, 'name', lang);

    let html = `<div class="pack-banner">${leadDef.isMidBoss ? '👑' : '⚔'} ${packName} (${livingCount}/${enemies.length})</div>`;
    if (trial) html += `<div class="pack-banner" id="trial-signal" role="status">${trial.hint(isEn)}</div>`;
    html += enemies.map((e, idx) => {
      const eName = I18N.pick(e.def, 'name', lang);
      const pct = Math.max(0, (e.hp / e.maxHp) * 100);
      const atbPct = Math.min(100, Math.round(e.atb));
      const isSel = idx === selectedEnemyIdx && e.alive;
      const enrageTag = e.enraged ? `<span class="boss-enrage-tag">${isEn ? 'ENRAGED' : '狂暴'}</span>` : '';
      const debuffTags = [];
      if (e.alive && e.debuffs) {
        if (e.debuffs.stun > 0) debuffTags.push(`<span class="boss-enrage-tag" style="background:rgba(255,224,102,0.28);color:#ffe878;">💫 ${isEn ? `Stun ${e.debuffs.stun}T` : `眩晕 ${e.debuffs.stun}T`}</span>`);
        if (e.debuffs.frenzy > 0) debuffTags.push(`<span class="boss-enrage-tag" style="background:rgba(255,77,109,0.28);color:#ff94aa;">🔥 ${isEn ? `Frenzy ${e.debuffs.frenzy}T` : `疯魔 ${e.debuffs.frenzy}T`}</span>`);
        if (e.debuffs.confusion > 0) debuffTags.push(`<span class="boss-enrage-tag" style="background:rgba(255,156,230,0.26);color:#ffbdf0;">🌀 ${isEn ? `Confuse ${e.debuffs.confusion}T` : `混乱 ${e.debuffs.confusion}T`}</span>`);
      }
      return `
        <div class="enemy-mini-card ${isSel ? 'selected' : ''} ${!e.alive ? 'dead' : ''}" data-eidx="${idx}">
          <div class="fighter-head" style="margin-bottom:4px;font-size:13px;">
            <span>${eName}${e.isBoss ? `<span class="boss-badge">${e.isMidBoss && !e.def.voyage ? 'MID-BOSS' : 'BOSS'}</span>` : ''}${enrageTag}${debuffTags.join('')}</span>
            <span>${isCompactTouchUi ? `Lv.${e.def.level}` : `Lv.${e.def.level} · SPD ${e.speed.toFixed(1)}`}</span>
          </div>
          <div class="bar-row" style="margin-bottom:4px;">
            <div class="bar-label"><span>HP</span><span>${Math.max(0, e.hp)} / ${e.maxHp}</span></div>
            <div class="bar-track"><div class="bar-fill enemy-hp-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="bar-row" style="margin-bottom:0;">
            <div class="bar-track" style="height:5px;"><div class="bar-fill atb-fill" id="enemy-atb-${idx}" style="width:${e.alive ? atbPct : 0}%"></div></div>
          </div>
        </div>
      `;
    }).join('');

    stack.innerHTML = html;
    stack.querySelectorAll('.enemy-mini-card').forEach((card) => {
      card.addEventListener('click', () => selectEnemy(Number(card.dataset.eidx)));
    });
  }

  function renderOutcomeModal() {
    if (!outcome) return;
    const isEn = I18N.getLang() === 'en';
    const packName = I18N.pick(packDef, 'name');
    const lootDef = DATA.ITEMS[leadDef.lootItemId];
    const lootName = lootDef ? `${lootDef.icon} ${I18N.pick(lootDef, 'name')}` : leadDef.lootItemId;
    document.getElementById('btn-return-valley').textContent = getReturnLabel(isEn);
    const eqLink = document.getElementById('btn-open-equip');
    if (eqLink) {
      eqLink.textContent = isEn ? '🛡️ 3D Equipment' : '🛡️ 前往装备页';
      eqLink.href = NAV ? NAV.withReturn('equipment.html', returnPage) : I18N.withLang('equipment.html');
    }
    const bpLink = document.getElementById('btn-open-backpack');
    bpLink.textContent = isEn ? 'Open Backpack' : '打开背包页';
    bpLink.href = NAV ? NAV.withReturn('backpack.html', returnPage) : I18N.withLang('backpack.html');

    if (outcome === 'victory') {
      document.getElementById('res-title').textContent = isEn ? `🏆 Defeated ${packName}!` : `🏆 击败了 ${packName}！`;
      document.getElementById('res-sub').textContent = (lastLvlRes && lastLvlRes.leveledUp)
        ? (isEn
          ? `Awesome! You reached Lv.${lastLvlRes.level} — HP & MP fully restored!`
          : `太棒了！你升到了 Lv.${lastLvlRes.level}，气血与灵力已完全恢复！`)
        : (isEn
          ? 'All spoils from the encounter have been stored in your backpack.'
          : '群体战利品已全部自动收入你的冒险背包与装备库。');

      let extraHtml = '';
      if (droppedEquipItem) {
        let setNote = '';
        if (droppedEquipItem.setId && typeof EQUIP.getSetProgress === 'function') {
          const prog = EQUIP.getSetProgress(Store.getState()).find((x) => x.set.id === droppedEquipItem.setId);
          if (prog) {
            setNote = `<div style="font-size:12px;color:#5d389e;margin-top:2px;">${prog.set.icon} ${I18N.pick(prog.set, 'name')}: <strong>${prog.ownedCount}/${prog.set.totalPieces}</strong></div>`;
          }
        }
        extraHtml += `<div>👑 ${isEn ? 'Special 3D Gear Drop: ' : '大Boss专属装备：'}<strong>${droppedEquipItem.icon} ${I18N.pick(droppedEquipItem, 'name')}${spareDrop ? (isEn ? ' (Spare)' : '（备用）') : ''}</strong>${setNote}</div>`;
      } else if (bonusGold > 0) {
        extraHtml += `<div>👑 ${isEn ? 'All Boss Gear Owned Bonus: ' : '全图鉴额外奖励：'}<strong>+${bonusGold} ${isEn ? 'Gold' : '金币'}</strong></div>`;
      }
      if (newlyUnlockedSkill) {
        extraHtml += `<div style="color:#7c268c;font-weight:800;margin-top:3px;">✨ ${isEn ? 'New Signature Skill Unlocked: ' : '开启专属新技能：'}${newlyUnlockedSkill.icon} <strong>${I18N.pick(newlyUnlockedSkill, 'name')}</strong></div>`;
      }
      if (droppedHerbsList.length > 0) {
        const herbsStr = droppedHerbsList.map((h) => `${h.def.icon} ${I18N.pick(h.def, 'name')} ×${h.qty}`).join(' · ');
        extraHtml += `<div>🌿 ${isEn ? 'Herb Bundle: ' : '草药补给：'}<strong>${herbsStr}</strong></div>`;
      }
      if (droppedEssencesList.length > 0) {
        const essStr = droppedEssencesList.map((h) => `${h.def.icon} ${I18N.pick(h.def, 'name')} ×${h.qty}`).join(' · ');
        extraHtml += `<div>✨ ${isEn ? 'Essences & Crystals: ' : '精魄与晶石：'}<strong>${essStr}</strong></div>`;
      }
      if (wildCoreRoll && wildCoreRoll.coreId && DATA.ITEMS[wildCoreRoll.coreId]) {
        const coreDef = DATA.ITEMS[wildCoreRoll.coreId];
        const coreName = I18N.pick(coreDef, 'name');
        const coreChancePct = Math.round((Number.isFinite(wildCoreRoll.chance) ? wildCoreRoll.chance : 0.70) * 100);
        if (wildCoreRoll.droppedQty > 0) {
          const dropLabel = wildCoreRoll.pityTriggered
            ? (isEn ? `${wildCoreRoll.milestone}-Mob Pity Guaranteed Drop: ` : `满 ${wildCoreRoll.milestone} 怪保底必掉：`)
            : (isEn ? `${wildCoreRoll.milestone}-Mob Milestone Drop (${coreChancePct}%): ` : `满 ${wildCoreRoll.milestone} 怪幸运掉落（${coreChancePct}%）：`);
          extraHtml += `<div style="color:#b84514;font-weight:800;margin-top:3px;">✨ ${dropLabel}<strong>${coreDef.icon} ${coreName} ×${wildCoreRoll.droppedQty}</strong></div>`;
        } else if (wildCoreRoll.rolls > 0) {
          const missMsg = wildCoreRoll.nextGuaranteed
            ? (isEn
                ? `Realm kills reached ${wildCoreRoll.totalKills} (${wildCoreRoll.milestone}-mob ${coreChancePct}% ${coreName} missed — Pity armed: next ${wildCoreRoll.milestone}-mob milestone is 100% guaranteed!)`
                : `本域累计讨伐 ${wildCoreRoll.totalKills} 只（满 ${wildCoreRoll.milestone} 怪 ${coreChancePct}% ${coreName}未触发 — 已激活保底，下次满 ${wildCoreRoll.milestone} 怪 100% 必掉！）`)
            : (isEn
                ? `Realm kills reached ${wildCoreRoll.totalKills} (${wildCoreRoll.milestone}-mob ${coreChancePct}% ${coreName} roll missed—keep going!)`
                : `本域累计讨伐 ${wildCoreRoll.totalKills} 只（满 ${wildCoreRoll.milestone} 怪 ${coreChancePct}% ${coreName}掉落未触发，再接再厉！）`);
          extraHtml += `<div style="color:${wildCoreRoll.nextGuaranteed ? '#b84514' : '#6d5a3e'};font-size:12.5px;margin-top:2px;font-weight:${wildCoreRoll.nextGuaranteed ? '700' : '400'};">🎯 ${missMsg}</div>`;
        } else {
          const progMsg = wildCoreRoll.nextGuaranteed
            ? (isEn
                ? `Realm kill progress: ${wildCoreRoll.progressInMilestone}/${wildCoreRoll.milestone} (Pity ready: 100% guaranteed ${coreDef.icon} ${coreName} at ${wildCoreRoll.milestone})`
                : `本域讨伐进度：${wildCoreRoll.progressInMilestone}/${wildCoreRoll.milestone}（保底已就绪：满 ${wildCoreRoll.milestone} 怪 100% 必掉 ${coreDef.icon} ${coreName}）`)
            : (isEn
                ? `Realm kill progress: ${wildCoreRoll.progressInMilestone}/${wildCoreRoll.milestone} (${coreChancePct}% ${coreDef.icon} ${coreName} drop every ${wildCoreRoll.milestone}, pity guaranteed on miss)`
                : `本域讨伐进度：${wildCoreRoll.progressInMilestone}/${wildCoreRoll.milestone}（满 ${wildCoreRoll.milestone} 怪 ${coreChancePct}% 掉落 ${coreDef.icon} ${coreName}，未中下次必掉）`);
          extraHtml += `<div style="color:${wildCoreRoll.nextGuaranteed ? '#b84514' : '#6d5a3e'};font-size:12.5px;margin-top:2px;font-weight:${wildCoreRoll.nextGuaranteed ? '700' : '400'};">🐾 ${progMsg}</div>`;
        }
      }

      let clearHtml = '';
      if (leadDef.isMidBoss && lastBossClearRec) {
        const permC = lastBossClearRec.portalPermanentClears || 3;
        if (instanceId === 'boss_portal_warden') {
          const portalLinkHtml = lastBossClearRec.portalOpen
            ? `<div style="margin:6px 0 8px;"><a class="modal-btn primary" href="${I18N.withLang('taohuagu.html')}" style="display:inline-block;text-decoration:none;font-size:13px;padding:8px 14px;">❀ ${isEn ? 'Enter Time Portal · Peach Blossom Valley ↗' : '直接穿越时空隧道 · 十里桃花谷 ↗'}</a></div>`
            : '';
          clearHtml = (lastBossClearRec.permanentUnlocked
            ? `<div style="color:#5b2e9c;font-weight:800;">✨ ${isEn ? `Portal Boss Cleared (${lastBossClearRec.count}/${permC}) — Time Portal PERMANENTLY Open!` : `时空大Boss已通关 (${lastBossClearRec.count}/${permC}) — 时空隧道永久开放！`}</div>`
            : `<div style="color:#2d6d9c;font-weight:800;">⏳ ${isEn ? `Boss Cleared (${lastBossClearRec.count}/${permC}) — Time Portal Open for 3 Days!` : `挑战通关 (${lastBossClearRec.count}/${permC}) — 时空隧道已为你开放 3 天！`}</div>`) + portalLinkHtml;
        } else {
          const isPendingEscape = Boolean(lastBossClearRec.pendingEscapeCount);
          const isMarsElderPending = Boolean(lastBossClearRec.needMarsElder);
          const portalBadge = isMarsElderPending
            ? `<div style="color:#d97706;font-weight:800;margin-top:3px;">🔥 ${isEn ? 'The Abyssal Magma Overlord calls out before fading... The Time Portal to Crystal World is not open yet—return to Mars Base first!' : '地心炽焰魔君在炽焰散去前呼唤着你……通往水晶世界的时空隧道尚未开启，请先返回火星红岩基地！'}</div>`
            : (isPendingEscape
            ? `<div style="color:#d97706;font-weight:800;margin-top:3px;">🚨 ${isEn ? `Escape Window Open for ${leadDef.portalUnlockMinutes || 5} Minutes! Cross the Egypt Time Portal within ${leadDef.portalUnlockMinutes || 5} min to score 1/${permC} & keep it open for 3 days (timeout respawns Unit Zero without counting)!` : `逃生时空隧道开启 ${leadDef.portalUnlockMinutes || 5} 分钟！请在 ${leadDef.portalUnlockMinutes || 5} 分钟内穿越前往埃及（过门即计入 1/${permC} 次有效通关并开放 3 天，超时不计次并重新现身）！`}</div>`
            : (lastBossClearRec.permanentUnlocked
              ? `<div style="color:#2b6f4a;font-weight:800;margin-top:3px;">✨ ${isEn ? `Time Portal PERMANENTLY Open (${lastBossClearRec.count}/${permC} Clears)!` : `本世界时空隧道已永久开放（${lastBossClearRec.count}/${permC} 次通关）！`}</div>`
              : `<div style="color:#2d6d9c;font-weight:800;margin-top:3px;">❀ ${isEn ? `Time Portal Open for 3 Days (${lastBossClearRec.count}/${permC} toward Permanent)!` : `本世界时空隧道已开放 3 天（${lastBossClearRec.count}/${permC} 次，${permC} 次将永久开放）！`}</div>`));
          const capNote = (leadDef.unlocksUpgradeCapBonus && !hadPrevBossClear)
            ? `<div style="color:#0a7d6c;font-weight:800;margin-top:4px;">⚡ ${isPendingEscape ? (isEn ? 'Cross the Egypt Portal in 5 min to unlock +2 Refine/Skill Caps (+7 / Lv.7)!' : '在 5 分钟内穿越埃及门即可解锁全装备炼化与技能 +2 上限（+7 / Lv.7）！') : (isEn ? 'Cyber Overclock Unlocked! All Equipment Refine & Skill Max Caps +2 (+7 / Lv.7)!' : '赛博超频突破解锁！全装备炼化与技能修炼上限永久 +2（+7 / Lv.7）！')}</div>`
            : '';
          const titleLine = isPendingEscape
            ? (isEn ? `Zero Sovereign Pushed Back! Escape within ${leadDef.portalUnlockMinutes || 5}m to score 1/${permC}` : `暂退零号机皇！需在 ${leadDef.portalUnlockMinutes || 5} 分钟内过门方记入有效通关（当前 ${lastBossClearRec.count}/${permC} 次）`)
            : (lastBossClearRec.permanentUnlocked
              ? (isEn ? `World Boss Cleared! (${lastBossClearRec.count}/${permC} Clears)` : `世界大Boss讨伐成功！（${lastBossClearRec.count}/${permC} 次永久通关）`)
              : (isEn ? `World Boss Defeated! (Clears: ${lastBossClearRec.count}/${permC})` : `世界大Boss讨伐成功！（累计通关 ${lastBossClearRec.count}/${permC} 次）`));
          const celestialAlchemyNote = (instanceId === 'boss_celestial_guardian' && !(Store.isImmortalHerbUnlocked && Store.isImmortalHerbUnlocked()))
            ? `<div style="color:#be185d;font-weight:800;margin-top:4px;">🌺 ${isEn ? 'Return to Celestial Palace to hear the Celestial Guardian’s Enlightenment Dialogue & unlock Tier-11 Supreme Alchemy: Immortal Blossom!' : '返回九霄天宫后，可聆听「穹霄神使」的启迪对话，习得最高炼药心法解锁【十一阶 · 永生花】炼制！'}</div>`
            : '';
          const vanGoghMuseNote = (instanceId === 'boss_vangogh_spirit' && !(Store.getVanGoghStory && Store.getVanGoghStory().postBossDialogueDone))
            ? `<div style="color:#d97706;font-weight:800;margin-top:4px;">🌻 ${isEn ? 'The Eastern Qingming Time Portal is now permanently open! Returning to Van Gogh Starry Town will start Starlight Muse’s dialogue (even if you visit Equipment or Backpack first, it will resume when you return).' : '东侧清明上河图时空隧道已永久开放！返回梵高星空小镇将自动进行「星月画灵」战后启迪对话（也可先前往装备页或背包页整理，返回小镇时会自动继续对话）。'}</div>`
            : '';
          clearHtml = `<div style="color:#5b2e9c;font-weight:800;margin-bottom:4px;">👑 ${titleLine}</div>${portalBadge}${capNote}${celestialAlchemyNote}${vanGoghMuseNote}`;
        }
      } else if (leadDef.isMidBoss && !lastBossClearRec && isCoopAssistJoin) {
        clearHtml = `<div style="color:#2d6d9c;font-weight:800;margin-bottom:4px;">🤝 ${isEn
          ? 'Co-op Assist Victory! You helped a teammate defeat the Boss (your own portal cooldown/progress was safely preserved).'
          : '🤝 组队助战胜利！已成功协助队友击败大Boss（不消耗/不覆盖你自身的 3 天隧道状态与剧情进度，仍可获得金币、经验与战利品）。'}</div>`;
      }

      const xpLineHtml = xpSuppressedForEscapeRetry
        ? `<div>⭐ ${isEn ? 'XP Earned: ' : '获得经验：'}<strong>+0 XP</strong> <span style="font-size:12px;color:#b45309;">(${isEn ? '1/3 retry after missing the 5-min escape window: gold & herb drops granted, no duplicate XP' : '1/3 上次击败后未在 5 分钟内穿越时空隧道，重战保留金币/草药/材料掉落，不重复获得经验'})</span></div>`
        : `<div>⭐ ${isEn ? 'XP Earned: ' : '获得经验：'}<strong>+${totalPackXp} XP</strong></div>`;

      document.getElementById('res-loot').innerHTML = `
        ${clearHtml}
        ${extraHtml}
        <div>🎁 ${isEn ? 'Loot: ' : '战利品：'}<strong>${lootName} ×1</strong></div>
        <div>💰 ${isEn ? 'Gold Earned: ' : '获得金币：'}<strong>+${totalPackGold + bonusGold}</strong></div>
        ${xpLineHtml}
      `;
    } else if (outcome === 'locked') {
      const cfgPermC = leadDef.portalPermanentClears || leadDef.maxClears || 3;
      const rec = Store.getBossClearRecord
        ? Store.getBossClearRecord(instanceId, { maxClears: leadDef.maxClears || 3, portalPermanentClears: cfgPermC, requiresClues: Boolean(leadDef.requiresClues !== false || requiredClueIds), requiredClueIds })
        : { count: cfgPermC, portalPermanentClears: cfgPermC, permanentUnlocked: true, clues: { collected: 0, total: 4 }, lockReason: 'max_clears' };
      const permC = rec.portalPermanentClears || cfgPermC || 3;
      const worldCfgs = (window.GHIBLI_RPG && window.GHIBLI_RPG.WORLD_CONFIGS) ? Object.values(window.GHIBLI_RPG.WORLD_CONFIGS) : [];
      const matchedWorld = worldCfgs.find((c) => c && c.boss && c.boss.instanceId === instanceId) || null;
      const realmZh = matchedWorld ? matchedWorld.title : (config.titleZh || '风之河谷');
      const realmEn = matchedWorld ? matchedWorld.titleEn : (config.titleEn || 'Valley of the Wind');
      const nextFile = matchedWorld ? matchedWorld.nextPortalFile : 'taohuagu.html';
      const nextZh = matchedWorld ? matchedWorld.nextPortalZh : '十里桃花谷';
      const nextEn = matchedWorld ? matchedWorld.nextPortalEn : 'Peach Blossom Valley';
      if (voyageBoss && rec.lockReason === 'world_locked') {
        document.getElementById('res-title').textContent = isEn ? '🔒 Voyage route locked' : '🔒 远航路线尚未开放';
        document.getElementById('res-sub').textContent = isEn
          ? 'Complete the Aurora finale and the preceding voyage trials first.'
          : '请先完成曙光终章与前一站的守门试炼。';
        document.getElementById('res-loot').textContent = '';
      } else if (rec.lockReason === 'need_clues' || rec.lockReason === 'need_npcs') {
        const cGot = rec.clues ? rec.clues.collected : 0;
        const cTot = rec.clues ? rec.clues.total : 4;
        const nGot = rec.doneNpcsCount || 0;
        const nTot = rec.totalNpcsCount || 0;
        document.getElementById('res-title').textContent = isEn
          ? `📜 Clues & Trials Required (Clues ${cGot}/${cTot}${nTot ? `, Mentors ${nGot}/${nTot}` : ''})`
          : `📜 需先集齐情报与导师试炼 (情报 ${cGot}/${cTot}${nTot ? ` · 导师 ${nGot}/${nTot}` : ''})`;
        document.getElementById('res-sub').textContent = isEn
          ? `Collect all ${cTot} NPC clues and finish all ${nTot} mentor trials in ${realmEn} before the World Boss awakens. Until then, the Time Portal remains a dormant monument.`
          : `请先在${realmZh}集齐全部 ${cTot} 条世界情报并完成 ${nTot} 位导师试炼，本域大Boss 才会现身迎战；未激活前，时空石拱仅作摆设无法穿越。`;
        document.getElementById('res-loot').innerHTML = isEn
          ? `<div>Gather remaining clues (${cGot}/${cTot}) and mentor trials (${nGot}/${nTot}) in ${realmEn} first!</div>`
          : `<div>请返回${realmZh}继续收集情报 (${cGot}/${cTot}) 并完成导师试炼 (${nGot}/${nTot}) 后再来挑战！</div>`;
      } else if (rec.needCrystalChakras || rec.lockReason === 'need_crystal_chakras') {
        const litC = rec.crystalChakrasLit || 0;
        document.getElementById('res-title').textContent = isEn
          ? `💎 7 Chakras Awakening Required (${litC}/7)`
          : `💎 需点亮七脉轮 (${litC}/7)`;
        document.getElementById('res-sub').textContent = isEn
          ? `Speak with the Central Crystal Pillar (4, 22) in Rainbow Crystal World to learn the 7 Chakras and complete daily breathing practice (${litC}/7 lit, 1 per day). Once all 7 Chakras & 4 Mentors are complete, the Prism Illusion Weaver will appear at the Time Portal!`
          : `请前往七彩水晶世界广场中央水晶柱 (4, 22)，通过呼吸法点亮全部 7 个脉轮（当前 ${litC}/7，每日限点亮 1 轮）并完成 4 位导师试炼；圆满后水晶柱将指引你前往时空隧道挑战「千面棱镜幻魔」！`;
        document.getElementById('res-loot').innerHTML = isEn
          ? `<div>Return to the Crystal Bazaar center (4, 22) and click the Giant Crystal Pillar (${litC}/7 Chakras lit).</div>`
          : `<div>请返回七彩晶市广场中央 (4, 22)，点击或按 F 与大水晶柱对话修炼（当前 ${litC}/7）。</div>`;
      } else if (rec.needMarsElder || rec.lockReason === 'need_mars_elder') {
        document.getElementById('res-title').textContent = isEn
          ? '👁️‍🗨️ Spirit Sight & Light City Awakening Needed'
          : '👁️‍🗨️ 需先开启灵视之眼与光体圣城';
        document.getElementById('res-sub').textContent = isEn
          ? 'You have already overcome the Abyssal Magma Overlord once! Return to Mars Base and speak to Martian Light Elder · Xinglan to awaken your Spirit Sight Eye and reveal the Floating Light City & Crystal Time Portal.'
          : '你已首次击败地心炽焰魔君！请返回火星红岩基地与「火星光体长老 · 星澜」对话，开启灵视之眼、显影火星光体圣城并打开通往水晶世界的时空隧道。';
        document.getElementById('res-loot').innerHTML = isEn
          ? '<div>Return to Mars Red Rock Base and seek out Martian Light Elder · Xinglan (-10, 16).</div>'
          : '<div>请返回火星红岩基地，前往寻找「火星光体长老 · 星澜 (-10, 16)」。</div>';
      } else {
        const allowDirectPortalLink = Boolean(nextFile && !voyageBoss && !leadDef.requirePortalEscapeToCount && instanceId !== 'boss_cyber_overlord' && !rec.needMarsElder);
        const portalLinkHtml = allowDirectPortalLink
          ? `<div style="margin-top:8px;"><a class="modal-btn primary" href="${I18N.withLang(nextFile)}" style="display:inline-block;text-decoration:none;font-size:13px;padding:8px 14px;">❀ ${isEn ? `Enter Time Portal · ${nextEn} ↗` : `直接穿越时空隧道 · ${nextZh} ↗`}</a></div>`
          : '';
        document.getElementById('res-title').textContent = rec.permanentUnlocked
          ? (isEn ? `✨ Max Clears Reached (${permC}/${permC})` : `✨ 已达挑战上限 (${permC}/${permC})`)
          : (rec.pendingEscapeCount
            ? (isEn ? '🚨 Escape Window Active' : '🚨 逃生时空隧道已开启')
            : (isEn ? '⏳ Time Portal Already Open' : '⏳ 时空隧道开放期免战'));
        document.getElementById('res-sub').textContent = rec.permanentUnlocked
          ? (isEn
            ? `You have already cleared this Boss ${permC} time(s)! Your realm mastery & portal access in ${realmEn} are permanently unlocked.`
            : `你已累计击败本域大Boss 达 ${permC} 次上限，挑战已永久圆满，无需再次迎战！`)
          : (rec.pendingEscapeCount
            ? (isEn
              ? 'Your 5-minute escape window is currently active! Return to the Cyber City surface and cross the Egypt Time Portal before it expires.'
              : '你的 5 分钟逃生窗口正在进行中！请立刻返回赛博地面穿过埃及吉萨时空隧道。')
            : (isEn
              ? `Your 3-day post-clear grace period (${rec.count}/${permC}) is currently active! The Boss will not respawn until the 3-day window expires.`
              : `你当前处于击败 Boss 后的 3 天免战开放期内（${rec.count}/${permC}），3 天有效期内大Boss不会重现！`));
        document.getElementById('res-loot').innerHTML = (isEn
          ? `<div>Return to ${realmEn}${allowDirectPortalLink ? ' or click below to enter the Time Portal directly:' : '.'}</div>`
          : `<div>请返回${realmZh}${allowDirectPortalLink ? '，或点击下方直接穿越时空隧道：' : '。'}</div>`) + portalLinkHtml;
      }
    } else {
      document.getElementById('res-title').textContent = isEn ? '💫 Tactical Retreat' : '💫 体力不支，暂时撤退';
      document.getElementById('res-sub').textContent = isEn
        ? 'An inner guardian breeze carried you back safely and restored part of your HP. Forage herbs before a rematch!'
        : '守护微光护送你安全返回并恢复了部分气血，整理好补给后再战吧！';
      document.getElementById('res-loot').innerHTML = isEn
        ? '<div>Tip: Equip Boots & Flyers, bring Healing Herbs to cleanse Slow/Root, or summon Co-op Allies!</div>'
        : '<div>提示：穿戴高速度装备、备足草药解除「减速/定身」，或点击召唤伙伴组队合击！</div>';
    }
  }

  let lastCoopSignature = '';
  function renderCoopPanel() {
    const lang = I18N.getLang();
    const isEn = lang === 'en';
    const st = Store.getState();
    const eqStats = EQUIP.computeStats(st);
    const rosterEl = document.getElementById('coop-roster');
    if (!rosterEl) return;

    const rows = [];
    const meName = (st.nickname === '风谷旅人' && isEn) ? 'Wind Traveler' : st.nickname;
    rows.push({
      label: `⭐ ${meName} (Lv.${st.level})`,
      right: `❤️ ${st.hp}/${eqStats.effectiveMaxHp} · ⚔️ ${localTotalDmg}`
    });

    for (const m of syncedParty) {
      if (!m || m.playerId === st.playerId) continue;
      rows.push({
        label: `👤 ${m.nickname} (Lv.${m.level || 1})`,
        right: `❤️ ${m.hp}/${m.maxHp} · ⚔️ ${m.totalDmg || 0}`
      });
    }

    if (aiAlliesEnabled) {
      for (const a of aiAllies) {
        rows.push({
          label: `🤝 ${I18N.pick(a, 'name', lang)}`,
          right: `ATB ${Math.round(a.atb)}% · ⚔️ ${a.totalDmg}`
        });
      }
    }

    const nextHtml = rows.map((r) => `
      <div class="coop-member">
        <span>${r.label}</span>
        <span style="color:#ffe49b;font-weight:700;">${r.right}</span>
      </div>
    `).join('');
    const partyCount = rows.length;
    const sig = `${lang}|${st.roomCode}|${coopMode}|${aiAlliesEnabled}|${isCompactTouchUi}|${nextHtml}`;
    if (sig === lastCoopSignature) return;
    lastCoopSignature = sig;

    if (coopToggleBtn) {
      coopToggleBtn.textContent = partyCount > 1
        ? `🤝 ${isEn ? 'Party' : '组队'}(${partyCount})`
        : `🤝 ${isEn ? 'Party' : '组队'}`;
      coopToggleBtn.classList.toggle('has-allies', partyCount > 1);
    }

    document.getElementById('lbl-coop-title').textContent = isEn
      ? `🤝 Co-op Party (${st.roomCode})`
      : `🤝 联机组队 (${st.roomCode})`;
    document.getElementById('lbl-coop-mode').textContent = coopMode === 'online'
      ? (isEn ? '☁️ Cloudflare Online' : '☁️ 云端实时联机')
      : (isEn ? '💻 Local / Multi-Tab' : '💻 本地 / 多开同战');
    document.getElementById('btn-coop-invite').textContent = isEn
      ? '🤝 Invite Friend'
      : '🤝 邀请好友组队';
    const summonBtn = document.getElementById('btn-summon-allies');
    summonBtn.classList.toggle('active', aiAlliesEnabled);
    summonBtn.textContent = aiAlliesEnabled
      ? (useCyberYouthAllies
        ? (isEn ? '✅ Zero-7 & Xiao Kui Fighting Beside You' : '✅ 零七 & 小葵并肩作战中')
        : (isEn ? '✅ Allies Joined (Dismiss)' : '✅ 伙伴参战中 (点击解散)'))
      : (useCyberYouthAllies
        ? (isEn ? '🤝 Call Zero-7 & Xiao Kui' : '🤝 召唤零七 & 小葵助战')
        : (isEn ? '🤝 Summon Valley Allies' : '🤝 召唤河谷伙伴助战'));

    rosterEl.innerHTML = nextHtml;
  }

  function syncAutoHealLatch(pState) {
    const st = pState || Store.getState();
    const eqStats = EQUIP ? EQUIP.computeStats(st) : { effectiveMaxHp: st.maxHp || 100 };
    const maxHp = Math.max(1, Number(eqStats.effectiveMaxHp) || Number(st.maxHp) || 100);
    const ratio = (Number(st.hp) || 0) / maxHp;
    if (ratio <= AUTO_HEAL_ENTER_PCT) {
      autoHealLatched = true;
    } else if (ratio >= AUTO_HEAL_EXIT_PCT) {
      autoHealLatched = false;
    }
    return autoHealLatched;
  }

  function isSkillCurrentlyCastable(sk, pState, lang) {
    if (!sk || !skillBtnRefs.has(sk.id)) return false;
    if ((skillCooldowns[sk.id] || 0) > 0) return false;
    if (getSkillSealReason(sk.id)) return false;
    const check = sk.canUse({ playerState: pState, lang, activeDebuffs: playerDebuffs });
    return Boolean(check && check.ok);
  }

  function canHerbCleanseAnyActiveDebuff(herbSk, pState) {
    if (!herbSk || typeof herbSk.canCleanseDebuff !== 'function') return false;
    const inv = (pState && pState.inventory) || {};
    for (const [dId, rem] of Object.entries(playerDebuffs)) {
      if (rem > 0 && herbSk.canCleanseDebuff(inv, dId)) {
        return true;
      }
    }
    return false;
  }

  function pickFallbackAttackSkill(pState, lang) {
    const windSlash = SKILLS.find((s) => s && s.id === 'wind-slash');
    if (isSkillCurrentlyCastable(windSlash, pState, lang)) {
      return windSlash;
    }
    const attackCandidates = SKILLS
      .filter((s) => s && s.type === 'attack' && isSkillCurrentlyCastable(s, pState, lang))
      .sort((a, b) => ((a.mpCost || 0) - (b.mpCost || 0)) || ((a.order || 99) - (b.order || 99)));
    if (attackCandidates.length > 0) {
      return attackCandidates[0];
    }
    const herbSk = SKILLS.find((s) => s && s.id === 'herb-heal');
    if (isSkillCurrentlyCastable(herbSk, pState, lang) && canHerbCleanseAnyActiveDebuff(herbSk, pState)) {
      return herbSk;
    }
    return null;
  }

  function pickAutoSkill() {
    const lang = I18N.getLang();
    const pState = Store.getState();
    syncAutoHealLatch(pState);
    const readySkill = id => {
      const skill = skillBtnRefs.get(id)?.skill;
      return isSkillCurrentlyCastable(skill, pState, lang) ? skill : null;
    };
    if (trial?.mirror) return readySkill('stilltide-echo') || readySkill('voyage-guard');
    if (autoHealLatched) {
      const herbSk = SKILLS.find((s) => s && s.id === 'herb-heal');
      if (isSkillCurrentlyCastable(herbSk, pState, lang) && canHerbCleanseAnyActiveDebuff(herbSk, pState)) {
        return herbSk;
      }
      const dragonMend = SKILLS.find((s) => s && s.id === 'dragon-mend');
      if (isSkillCurrentlyCastable(dragonMend, pState, lang)) {
        return dragonMend;
      }
      const canRestoreHpByHerb = Boolean(herbSk && (typeof herbSk.hasHpRestoreHerb !== 'function' || herbSk.hasHpRestoreHerb(pState.inventory)));
      if (canRestoreHpByHerb && isSkillCurrentlyCastable(herbSk, pState, lang)) {
        return herbSk;
      }
    }
    if (leadDef.voyage) {
      const refraction = readySkill('core-refraction');
      if (trial?.nodes && refraction) return refraction;
      const attack = readySkill('thunder-gale') || readySkill('starfall-breaker') || refraction;
      if (attack) return attack;
    }
    return pickFallbackAttackSkill(pState, lang);
  }

  function enterPlayerTurnWait() {
    if (playerTurnWaiting || battleEnded) return;
    playerTurnWaiting = true;
    turnWaitTotalSec = autoBattleEnabled ? AUTO_TURN_SEC : MANUAL_TURN_SEC;
    turnWaitRemainingSec = turnWaitTotalSec;
    syncAutoHealLatch();
    updateDynamicBarsAndCooldowns();
  }

  function exitPlayerTurnWait() {
    playerTurnWaiting = false;
    turnWaitRemainingSec = 0;
  }

  function setAutoBattleEnabled(nextEnabled) {
    autoBattleEnabled = Boolean(nextEnabled);
    if (!autoBattleEnabled || battleEnded) {
      saveAutoBattlePref(autoBattleEnabled);
    }
    if (playerTurnWaiting) {
      if (autoBattleEnabled) {
        turnWaitTotalSec = AUTO_TURN_SEC;
        turnWaitRemainingSec = Math.min(turnWaitRemainingSec, AUTO_TURN_SEC);
      } else {
        turnWaitTotalSec = MANUAL_TURN_SEC;
        turnWaitRemainingSec = Math.max(turnWaitRemainingSec, MANUAL_TURN_SEC);
      }
    }
    updateStaticHud();
    updateDynamicBarsAndCooldowns();
  }

  function triggerAutoTurnAction() {
    if (!playerTurnWaiting || actionBusy || battleEnded) return;
    const chosen = pickAutoSkill();
    exitPlayerTurnWait();
    if (chosen) {
      handleCastSkill(chosen);
    } else {
      playerAtb = 0;
      const isEn = I18N.getLang() === 'en';
      showFloatNumber(
        playerPos.clone().add(new THREE.Vector3(0, 1.3, 0)),
        isEn ? '⏳ Turn Skipped' : '⏳ 跳过本回合',
        '#ffe066'
      );
      updateStaticHud();
      updateDynamicBarsAndCooldowns();
    }
  }

  function updateAutoBattleButton(lang) {
    if (!autoBattleBtn) return;
    const isEn = lang === 'en';
    autoBattleBtn.classList.toggle('active', autoBattleEnabled);
    const nameEl = autoBattleBtn.querySelector('.skill-name');
    const metaEl = autoBattleBtn.querySelector('.skill-meta');
    const nextName = isCompactTouchUi
      ? (isEn ? '🤖 Auto' : '🤖 自动战斗')
      : (isEn ? '🤖 Auto Battle' : '🤖 自动战斗');
    const nextMeta = autoBattleEnabled
      ? (isEn ? 'ON' : (isCompactTouchUi ? '已开' : '已开启'))
      : (isEn ? 'OFF' : (isCompactTouchUi ? '点击开' : '点击开启'));
    if (nameEl) nameEl.textContent = nextName;
    if (metaEl) metaEl.textContent = nextMeta;
    else if (!nameEl) autoBattleBtn.textContent = `${nextName} · ${nextMeta}`;
    autoBattleBtn.title = isEn
      ? 'Toggle Auto-Battle (1s override window when turn triggers)'
      : '切换自动战斗（行动条满后留1秒可随时手点覆盖）';
  }

  function updateStaticHud() {
    const lang = I18N.getLang();
    const isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'zh-CN';
    const titleEn = config.titleEn || 'Valley of the Wind · Battle Encounter';
    const titleZh = config.titleZh || '风之河谷 · 战斗遭遇';
    document.title = isEn ? titleEn : titleZh;
    document.getElementById('btn-lang').textContent = isEn ? '中文' : 'EN';
    document.getElementById('lbl-hp-title').textContent = isCompactTouchUi ? 'HP' : (isEn ? 'HP' : '气血 HP');
    document.getElementById('lbl-mp-title').textContent = isCompactTouchUi ? 'MP' : (isEn ? 'MP' : '灵力 MP');

    const p = Store.getState();
    const eqStats = EQUIP.computeStats(p);
    const dispName = (p.nickname === '风谷旅人' && isEn) ? 'Wind Traveler' : p.nickname;
    document.getElementById('lbl-player-name').textContent = dispName;
    document.getElementById('lbl-player-lv').textContent = `Lv.${p.level}` + (p.voyagePower ? ` · ⚔×${p.voyagePower}` : '');
    document.getElementById('lbl-player-hp').textContent = `${p.hp} / ${eqStats.effectiveMaxHp}`;
    document.getElementById('lbl-player-mp').textContent = `${p.mp} / ${eqStats.effectiveMaxMp}`;
    document.getElementById('bar-player-hp').style.width = `${Math.max(0, Math.min(100, (p.hp / eqStats.effectiveMaxHp) * 100))}%`;
    document.getElementById('bar-player-mp').style.width = `${Math.max(0, Math.min(100, (p.mp / eqStats.effectiveMaxMp) * 100))}%`;
    const hasteActivePct = playerSpeedBuff.remaining > 0 ? playerSpeedBuff.pct : 0;
    const totalSpeedPct = Math.round(eqStats.speedMult * (1 + hasteActivePct / 100) * 100);
    document.getElementById('lbl-atb-title').textContent = isCompactTouchUi
      ? (hasteActivePct > 0 ? `ATB +${hasteActivePct}%` : 'ATB')
      : (isEn
        ? `ATB · Speed ${totalSpeedPct}%${hasteActivePct > 0 ? ` (+${hasteActivePct}% 🌺)` : ''}`
        : `行动条 · 速度 ${totalSpeedPct}%${hasteActivePct > 0 ? ` (+${hasteActivePct}% 🌺)` : ''}`);
    const setHint = (eqStats.activeSets && eqStats.activeSets.length > 0)
      ? ' · ' + eqStats.activeSets.map((s) => `${s.set.icon} ${s.highestTier.count}${isEn ? 'pc' : '件套'}`).join(' ')
      : '';
    document.getElementById('lbl-player-equip-stats').textContent = (isEn
      ? `⚔️ +${eqStats.atkBonus} ATK · 🛡️ +${eqStats.defBonus} DEF`
      : `⚔️ +${eqStats.atkBonus} 攻击 · 🛡️ +${eqStats.defBonus} 防御`) + setHint;

    renderEnemyCards();
    renderOutcomeModal();
    renderCoopPanel();
    rebuildAllyVisuals();
    updateAutoBattleButton(lang);

    skillBtnRefs.forEach((ref) => {
      const sk = ref.skill;
      const skLv = (p.skillLevels && p.skillLevels[sk.id]) || 1;
      const lvBadge = skLv > 1 ? ` Lv.${skLv}` : '';
      const check = sk.canUse({ playerState: p, lang, activeDebuffs: playerDebuffs });
      ref.nameEl.textContent = `${sk.icon} ${I18N.pick(sk, 'name', lang)}${lvBadge}`;
      ref.metaEl.textContent = getSkillMetaText(sk, check, lang);
      ref.btn.title = check.ok ? I18N.pick(sk, 'desc', lang) : check.reason;
    });

    const fleeBtn = document.getElementById('btn-flee');
    if (fleeBtn) {
      fleeBtn.querySelector('.skill-name').textContent = isEn ? '🏃 Flee' : '🏃 撤退';
      fleeBtn.querySelector('.skill-meta').textContent = playerDebuffs.root > 0
        ? (isEn ? '⛓️ Rooted' : '⛓️ 定身')
        : '';
      fleeBtn.title = getReturnLabel(isEn);
    }
  }

  function updateDynamicBarsAndCooldowns() {
    const lang = I18N.getLang();
    const isEn = lang === 'en';
    const pState = Store.getState();

    const pAtbPct = Math.min(100, Math.round(playerAtb));
    document.getElementById('lbl-player-atb').textContent = `${pAtbPct}%`;
    const atbBar = document.getElementById('bar-player-atb');
    atbBar.style.width = `${pAtbPct}%`;
    atbBar.classList.toggle('ready', playerAtb >= 100);

    enemies.forEach((e, idx) => {
      const bar = document.getElementById(`enemy-atb-${idx}`);
      if (bar) bar.style.width = `${e.alive ? Math.min(100, Math.round(e.atb)) : 0}%`;
    });

    const debuffRow = document.getElementById('debuff-row');
    if (debuffRow) {
      const chips = [];
      for (const [dId, rem] of Object.entries(playerDebuffs)) {
        if (rem <= 0) continue;
        const dDef = DATA.STATUS_EFFECTS && DATA.STATUS_EFFECTS[dId];
        if (!dDef) continue;
        chips.push(`<span class="debuff-chip" style="color:${dDef.color};" title="${I18N.pick(dDef, 'desc', lang)}">${dDef.icon} ${I18N.pick(dDef, 'name', lang)} ${Math.ceil(rem)}s</span>`);
      }
      if (playerSpeedBuff.remaining > 0 && playerSpeedBuff.pct > 0) {
        chips.push(`<span class="debuff-chip" style="color:#67e8f9;border-color:rgba(103,232,249,0.55);">🌺 ${isEn ? 'Haste' : '加速'} +${playerSpeedBuff.pct}% ${Math.ceil(playerSpeedBuff.remaining)}s</span>`);
      }
      if (shield.hp > 0) chips.push(`<span class="debuff-chip">🛡️ ${shield.hp} · ${Math.ceil(shield.remaining)}s</span>`);
      const target = getSelectedEnemy();
      if (target?.fracture > 0) chips.push(`<span class="debuff-chip">💎 ${isEn ? 'Enemy DEF' : '敌防'} −20% · ${Math.ceil(target.fracture)}s</span>`);
      debuffRow.innerHTML = chips.join('');
    }

    const turnPill = document.getElementById('turn-pill');
    const secWait = Math.max(1, Math.ceil(turnWaitRemainingSec));
    if (isCompactTouchUi) {
      if (battleEnded) {
        if (outcome === 'locked') {
          turnPill.textContent = voyageBoss ? (isEn ? '🔒 Unavailable' : '🔒 暂不可战') : (isEn ? '✨ Unlocked' : '✨ 已开放');
        } else {
          turnPill.textContent = outcome === 'victory'
            ? (isEn ? '🏆 Victory!' : '🏆 胜利！')
            : (isEn ? '💫 Retreated' : '💫 已撤退');
        }
      } else if (playerDebuffs.stun > 0) {
        turnPill.textContent = isEn
          ? `💫 Stun ${Math.ceil(playerDebuffs.stun)}s`
          : `💫 眩晕 ${Math.ceil(playerDebuffs.stun)}s`;
      } else if (actionBusy && activeTurnBanner) {
        turnPill.textContent = activeTurnBanner;
      } else if (playerTurnWaiting && autoBattleEnabled) {
        turnPill.textContent = isEn ? '🤖 Auto...' : '🤖 自动...';
      } else if (playerTurnWaiting && turnWaitRemainingSec <= MANUAL_COUNTDOWN_SHOW_SEC) {
        turnPill.textContent = isEn ? `⚡ Pick (${secWait}s)` : `⚡ 选技 ${secWait}s`;
      } else if (playerTurnWaiting || playerAtb >= 100) {
        turnPill.textContent = isEn ? '⚡ Pick Skill' : '⚡ 选技能';
      } else {
        const shortSpd = playerDebuffs.slow > 0
          ? (isEn ? ' Slow' : ' 减速')
          : (playerSpeedBuff.remaining > 0 ? ` 🌺+${playerSpeedBuff.pct}%` : '');
        turnPill.textContent = `⏳ ${pAtbPct}%${shortSpd}`;
      }
    } else if (battleEnded) {
      if (outcome === 'locked') {
        turnPill.textContent = voyageBoss ? (isEn ? '🔒 Trial unavailable' : '🔒 暂不可战') : (isEn ? '✨ Portal Unlocked' : '✨ 时空隧道已开放');
      } else {
        turnPill.textContent = outcome === 'victory'
          ? (isEn ? '🏆 Victory!' : '🏆 战斗胜利！')
          : (isEn ? '💫 Retreated' : '💫 暂时撤退');
      }
    } else if (playerDebuffs.stun > 0) {
      const hasStunHerb = canUseStunCureHerb(pState.inventory);
      turnPill.textContent = isEn
        ? `💫 Stunned (${Math.ceil(playerDebuffs.stun)}s)${hasStunHerb ? ' · Use Herb to Cleanse!' : '!'}`
        : `💫 眩晕中 (${Math.ceil(playerDebuffs.stun)}秒)${hasStunHerb ? ' · 可点草药解控！' : '！'}`;
    } else if (actionBusy && activeTurnBanner) {
      turnPill.textContent = activeTurnBanner;
    } else if (playerTurnWaiting && autoBattleEnabled) {
      turnPill.textContent = isEn ? '🤖 Auto-acting...' : '🤖 自动出手中...';
    } else if (playerTurnWaiting && turnWaitRemainingSec <= MANUAL_COUNTDOWN_SHOW_SEC) {
      turnPill.textContent = isEn
        ? `⚡ Pick a Skill (${secWait}s)`
        : `⚡ 请选择技能 (${secWait}s)`;
    } else if (playerTurnWaiting || playerAtb >= 100) {
      turnPill.textContent = isEn
        ? '⚡ Your Turn · Pick a Skill'
        : '⚡ 轮到你了 · 请选择技能';
    } else {
      const spdTag = playerDebuffs.slow > 0
        ? (isEn ? ' · Slowed' : ' · 减速')
        : (playerSpeedBuff.remaining > 0 ? (isEn ? ` · 🌺+${playerSpeedBuff.pct}%` : ` · 🌺加速+${playerSpeedBuff.pct}%`) : '');
      turnPill.textContent = isEn
        ? `⏳ Charging ATB (${pAtbPct}%)${spdTag}...`
        : `⏳ 行动条充能中 (${pAtbPct}%)${spdTag}...`;
    }

    const plannedAuto = (!battleEnded && playerTurnWaiting) ? pickAutoSkill() : null;
    const showCountdown = !battleEnded && playerTurnWaiting && (autoBattleEnabled || turnWaitRemainingSec <= MANUAL_COUNTDOWN_SHOW_SEC);

    const skillBarEl = document.getElementById('skill-bar');
    if (skillBarEl) {
      skillBarEl.classList.toggle('turn-ready', Boolean(!battleEnded && !actionBusy && playerTurnWaiting));
    }

    if (turnCountdownBar) {
      if (showCountdown) {
        const plannedText = plannedAuto
          ? `${plannedAuto.icon} ${I18N.pick(plannedAuto, 'name', lang)}`
          : (isEn ? 'Skip Turn' : '跳过回合');
        turnCountdownBar.classList.add('visible');
        turnCountdownBar.classList.toggle('is-auto', autoBattleEnabled);
        if (autoBattleEnabled) {
          const pct = Math.max(0, Math.min(100, (turnWaitRemainingSec / AUTO_TURN_SEC) * 100));
          if (turnCountdownFill) turnCountdownFill.style.width = `${pct.toFixed(1)}%`;
          if (turnCountdownText) {
            turnCountdownText.textContent = isEn
              ? `🤖 Auto-casting ${plannedText} (tap any skill to override)`
              : `🤖 即将自动施放：${plannedText}（可点击任意技能覆盖）`;
          }
        } else {
          const pct = Math.max(0, Math.min(100, (turnWaitRemainingSec / MANUAL_COUNTDOWN_SHOW_SEC) * 100));
          if (turnCountdownFill) turnCountdownFill.style.width = `${pct.toFixed(1)}%`;
          if (turnCountdownText) {
            turnCountdownText.textContent = isEn
              ? `✨ Auto-casting ${plannedText} in ${secWait}s`
              : `✨ ${secWait}秒后自动施放：${plannedText}`;
          }
        }
      } else {
        turnCountdownBar.classList.remove('visible', 'is-auto');
      }
    }

    skillBtnRefs.forEach((ref) => {
      const sk = ref.skill;
      const totalCd = (typeof sk.getCooldown === 'function') ? sk.getCooldown(pState) : (sk.cooldownSec || 0);
      const rem = Math.max(0, skillCooldowns[sk.id] || 0);
      const check = sk.canUse({ playerState: pState, lang, activeDebuffs: playerDebuffs });
      const sealDef = getSkillSealReason(sk.id);
      const stunBreakHerb = sk.id === 'herb-heal' && playerDebuffs.stun > 0 && canUseStunCureHerb(pState.inventory);
      const readyToClick = !actionBusy && !battleEnded && (playerAtb >= 100 || stunBreakHerb) && rem <= 0 && check.ok && !sealDef;
      ref.btn.disabled = !readyToClick;
      ref.btn.classList.toggle('sealed', Boolean(sealDef));
      ref.btn.classList.toggle('is-ready', Boolean(readyToClick));
      ref.btn.classList.toggle('auto-planned', Boolean(showCountdown && plannedAuto && plannedAuto.id === sk.id));
      let nextMeta = '';
      if (sealDef) {
        nextMeta = `${sealDef.icon} ${I18N.pick(sealDef, 'name', lang)}`;
      } else if (stunBreakHerb) {
        nextMeta = isCompactTouchUi
          ? (isEn ? '💫 Cleanse!' : '💫 解晕!')
          : (isEn ? '💫 Tap to Cleanse Stun!' : '💫 点击立即解晕！');
      } else {
        nextMeta = getSkillMetaText(sk, check, lang);
      }
      if (ref.metaEl.textContent !== nextMeta) {
        ref.metaEl.textContent = nextMeta;
      }

      if (rem > 0 && totalCd > 0) {
        ref.cdOverlay.classList.add('active');
        const frac = Math.min(1, Math.max(0, rem / totalCd));
        ref.cdArc.style.strokeDashoffset = (94.25 * (1 - frac)).toFixed(2);
        ref.cdSec.textContent = `${Math.ceil(rem)}s`;
      } else {
        ref.cdOverlay.classList.remove('active');
      }
    });

    const fleeBtn = document.getElementById('btn-flee');
    if (fleeBtn) {
      const rooted = playerDebuffs.root > 0 || playerDebuffs.stun > 0;
      fleeBtn.disabled = actionBusy || battleEnded || rooted;
      const nextFleeMeta = playerDebuffs.root > 0 ? (isEn ? '⛓️ Rooted' : '⛓️ 定身') : '';
      const fleeMetaEl = fleeBtn.querySelector('.skill-meta');
      if (fleeMetaEl && fleeMetaEl.textContent !== nextFleeMeta) {
        fleeMetaEl.textContent = nextFleeMeta;
      }
    }
  }

  async function handleCastSkill(skill) {
    if (!skillBtnRefs.has(skill.id)) return;
    const pStatePre = Store.getState();
    const stunBreakHerb = skill && skill.id === 'herb-heal' && playerDebuffs.stun > 0 && canUseStunCureHerb(pStatePre.inventory);
    if (actionBusy || battleEnded || (playerAtb < 100 && !stunBreakHerb)) return;
    if ((skillCooldowns[skill.id] || 0) > 0) return;
    if (getSkillSealReason(skill.id)) return;
    const lang = I18N.getLang();
    const isEn = lang === 'en';
    const pState = Store.getState();
    const check = skill.canUse({ playerState: pState, lang, activeDebuffs: playerDebuffs });
    if (!check.ok) return;

    const livingEnemies = enemies.filter((e) => e.alive);
    if (!livingEnemies.length) return;
    const targetEnemy = getSelectedEnemy();

    exitPlayerTurnWait();
    actionBusy = true;
    const skName = I18N.pick(skill, 'name', lang);
    activeTurnBanner = isCompactTouchUi
      ? `✨ ${skName}`
      : (isEn ? `✨ Casting ${skName}...` : `✨ 正在施展「${skName}」...`);
    updateDynamicBarsAndCooldowns();

    if (skill.mpCost > 0) {
      Store.setHpMp(pState.hp, pState.mp - skill.mpCost);
    }

    battleAvatar?.playAction?.('cast');

    const result = await skill.execute({
      THREE,
      scene,
      playerPos,
      allyPositions: Array.from(allyVisuals.values()).map((v) => v && v.basePos).filter(Boolean),
      enemyPos: targetEnemy.basePos,
      targetId: targetEnemy.uid,
      targets: livingEnemies.map((e) => ({ id: e.uid, pos: e.basePos })),
      playerState: Store.getState(),
      activeDebuffs: Object.assign({}, playerDebuffs),
      store: Store,
      lang,
      audioCtx: getAudioCtx(),
      registerFx,
      spawnBurst,
      onTargetImpact: (uid) => {
        const en = enemies.find((e) => e.uid === uid);
        if (en && en.alive) {
          en.hitFlash = Math.max(en.hitFlash, 0.28);
          en.glbCtrl?.playAction?.('hit');
          en.visualCtrl?.playAction?.('hit');
          shakeTime = Math.max(shakeTime, 0.22);
        }
      }
    });

    if (battleEnded) return;
    if (result.cancelled) {
      actionBusy = false;
      activeTurnBanner = '';
      updateStaticHud();
      return;
    }

    if (playerAtb >= 100) playerAtb = 0;
    const effCd = (typeof skill.getCooldown === 'function') ? skill.getCooldown(pState) : (skill.cooldownSec || 0);
    if (effCd > 0) {
      skillCooldowns[skill.id] = effCd;
    }
    if (result.stilltide) applyStilltide();
    if (result.guard) trial?.clearMirror(true);

    const cleanseList = result.cleanseAll
      ? Object.keys(playerDebuffs).filter((k) => playerDebuffs[k] > 0)
      : (Array.isArray(result.cleansesDebuffs) ? result.cleansesDebuffs : []);
    if (cleanseList.length > 0) {
      const cleansedNames = [];
      for (const dId of cleanseList) {
        if (playerDebuffs[dId] > 0) {
          playerDebuffs[dId] = 0;
          const dDef = DATA.STATUS_EFFECTS && DATA.STATUS_EFFECTS[dId];
          cleansedNames.push(dDef ? I18N.pick(dDef, 'name', lang) : dId);
        }
      }
      if (cleansedNames.length > 0) {
        result.log += isEn ? ` (Cleansed ${cleansedNames.join(', ')}!)` : `（已解除「${cleansedNames.join(' / ')}」！）`;
      }
    }

    if (Number(result.speedBoostPct) > 0) {
      playerSpeedBuff.pct = Math.max(playerSpeedBuff.pct, Number(result.speedBoostPct) || 20);
      playerSpeedBuff.remaining = Math.max(playerSpeedBuff.remaining, Number(result.speedBoostSec) || 30);
      showFloatNumber(
        playerPos.clone().add(new THREE.Vector3(0, 1.5, 0)),
        isEn ? `🌺 SPD +${playerSpeedBuff.pct}%!` : `🌺 加速 +${playerSpeedBuff.pct}%！`,
        '#67e8f9'
      );
      result.log += isEn
        ? ` (+${playerSpeedBuff.pct}% Speed for ${Math.ceil(playerSpeedBuff.remaining)}s!)`
        : `（战斗加速 +${playerSpeedBuff.pct}% · ${Math.ceil(playerSpeedBuff.remaining)}秒！）`;
    }

    const applyEnemyStatus = (targetEn, statusId, turns) => {
      if (!targetEn || !targetEn.alive || !statusId) return;
      targetEn.debuffs = targetEn.debuffs || { confusion: 0, frenzy: 0, stun: 0 };
      targetEn.debuffs[statusId] = Math.max(targetEn.debuffs[statusId] || 0, turns || 2);
      const stDef = DATA.STATUS_EFFECTS && DATA.STATUS_EFFECTS[statusId];
      if (stDef) {
        showFloatNumber(
          targetEn.basePos.clone().add(new THREE.Vector3(0, 1.35, 0)),
          `${stDef.icon} ${I18N.pick(stDef, 'name', lang)}!`,
          stDef.color
        );
      }
    };

    const eqStats = EQUIP.computeStats(pState);
    const sentHits = [];
    let countered = false;
    function resolveHit(enemy, baseDamage) {
      let damage = baseDamage + (result.includesGear ? 0 : eqStats.atkBonus);
      // The engine has no flat enemy armor stat; a fracture amplifies incoming hits.
      if (enemy.fracture > 0) damage *= 1.2;
      if (playerDebuffs.confusion > 0) damage *= 0.7;
      if (leadDef.voyage) damage *= pState.voyagePower;
      if (trial) {
        const hit = trial.hit(damage, result.refraction);
        countered = hit.counter;
        damage = hit.damage;
      }
      if (result.refraction && !countered && enemy === targetEnemy) enemy.fracture = 6;
      return Math.round(damage);
    }
    if (result.targetMode === 'all' && Array.isArray(result.hits)) {
      result.hits.forEach((h) => {
        const en = enemies.find((e) => e.uid === h.id);
        if (!en || !en.alive) return;
        const finalDmg = resolveHit(en, h.damage);
        localTotalDmg += Math.min(en.hp, finalDmg);
        sentHits.push({ uid: en.uid, dmg: finalDmg });
        en.hp = Math.max(0, en.hp - finalDmg);
        checkVoyageEnrage(en);
        en.hitFlash = 0.32;
        if (en.hp <= 0) {
          en.alive = false;
          en.atb = 0;
          en.glbCtrl?.playAction?.('death');
          en.visualCtrl?.playAction?.('death');
        } else {
          en.glbCtrl?.playAction?.('hit');
          en.visualCtrl?.playAction?.('hit');
          if (!countered && h.inflictStatus) applyEnemyStatus(en, h.inflictStatus, h.statusTurns || 2);
        }
        showFloatNumber(en.basePos, h.isCrit ? `💥 -${finalDmg}` : `-${finalDmg}`, h.isCrit ? '#ff62c8' : '#ffd95a');
      });
      shakeTime = 0.28;
      if (eqStats.atkBonus > 0 && !result.includesGear) {
        result.log += isEn ? ` (+${eqStats.atkBonus} gear ATK)` : `（装备加成 +${eqStats.atkBonus}）`;
      }
    } else if (result.damage > 0) {
      const finalDmg = resolveHit(targetEnemy, result.damage);
      localTotalDmg += Math.min(targetEnemy.hp, finalDmg);
      sentHits.push({ uid: targetEnemy.uid, dmg: finalDmg });
      targetEnemy.hp = Math.max(0, targetEnemy.hp - finalDmg);
      checkVoyageEnrage(targetEnemy);
      targetEnemy.hitFlash = 0.32;
      if (targetEnemy.hp <= 0) {
        targetEnemy.alive = false;
        targetEnemy.atb = 0;
        targetEnemy.glbCtrl?.playAction?.('death');
        targetEnemy.visualCtrl?.playAction?.('death');
      } else {
        targetEnemy.glbCtrl?.playAction?.('hit');
        targetEnemy.visualCtrl?.playAction?.('hit');
        if (!countered && result.inflictStatus) applyEnemyStatus(targetEnemy, result.inflictStatus, result.statusTurns || 2);
      }
      shakeTime = result.isCrit ? 0.36 : 0.25;
      showFloatNumber(targetEnemy.basePos, result.isCrit ? `💥 -${finalDmg}` : `-${finalDmg}`, result.isCrit ? '#ff62c8' : '#ffd95a');
      if (eqStats.atkBonus > 0) {
        result.log += isEn ? ` (+${eqStats.atkBonus} gear ATK)` : `（装备加成 +${eqStats.atkBonus}）`;
      }
    }

    if (countered) {
      spawnBossSkillRing(0xa6faff);
      showFloatNumber(targetEnemy.basePos.clone().setY(2.6), isEn ? '◈ Counter!' : '◈ 反击！', '#9dffff');
      if (damagePlayer(Math.max(3, Math.round(targetEnemy.atk - eqStats.defBonus * 0.45))) <= 0) {
        finishDefeat();
        return;
      }
    }
    const freshSt = Store.getState();
    const partyHealPct = Math.max(0, Math.min(0.6, Number(result.partyHealPct) || 0));
    if (result.heal > 0) {
      showFloatNumber(playerPos, `+${result.heal} HP`, '#80ff9e');
    } else if (partyHealPct > 0) {
      showFloatNumber(playerPos, isEn ? '💚 Party Heal' : '💚 群体愈合', '#80ff9e');
    }
    if (partyHealPct > 0) {
      for (const m of syncedParty) {
        if (!m || m.playerId === freshSt.playerId || !(Number(m.hp) > 0)) continue;
        const mMax = Math.max(60, Number(m.maxHp) || 100);
        const healAmt = Math.max(35, Math.round(mMax * partyHealPct));
        const gained = Math.min(mMax, Number(m.hp) + healAmt) - Number(m.hp);
        m.hp = Math.min(mMax, Number(m.hp) + healAmt);
        const vis = allyVisuals.get(m.playerId);
        if (vis && vis.basePos) {
          showFloatNumber(vis.basePos, gained > 0 ? `+${gained} HP` : '💚 MAX', '#80ff9e');
        }
      }
      if (aiAlliesEnabled) {
        const pctInt = Math.round(partyHealPct * 100);
        for (const a of aiAllies) {
          const vis = allyVisuals.get(a.uid);
          if (vis && vis.basePos) {
            showFloatNumber(vis.basePos, `💚 +${pctInt}%`, '#80ff9e');
          }
        }
      }
      renderCoopPanel();
    }
    if (result.mpRestore > 0) {
      showFloatNumber(playerPos.clone().add(new THREE.Vector3(0, 0.8, 0)), `+${result.mpRestore} MP`, '#7cd4ff');
    }

    if (coopSync) {
      coopSync.broadcastHit({
        hits: sentHits,
        skillName: skill.name,
        skillNameEn: skill.nameEn,
        myHp: freshSt.hp,
        myMp: freshSt.mp,
        partyHealPct
      });
    }

    getSelectedEnemy();

    if (enemies.every((e) => !e.alive)) {
      finishVictory();
      return;
    }

    actionBusy = false;
    activeTurnBanner = '';
    updateStaticHud();
    updateDynamicBarsAndCooldowns();
  }

  function spawnBossSkillRing(colorHex) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.1, 8, 28),
      new THREE.MeshBasicMaterial({ color: colorHex || 0xff9f40, transparent: true, opacity: 0.92 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(playerPos.x, 0.9, playerPos.z);
    scene.add(ring);
    let t = 0;
    registerFx((dt) => {
      t += dt;
      const u = Math.min(1, t / 0.55);
      ring.scale.setScalar(1.8 - u * 0.9);
      ring.material.opacity = 0.92 * (1 - u * 0.65);
      if (t >= 0.55) {
        scene.remove(ring);
        return false;
      }
      return true;
    });
  }

  function runEnemyTurn(enemy) {
    if (battleEnded || actionBusy || !enemy || !enemy.alive) return;
    actionBusy = true;
    enemy.atb = 0;
    const isEn = I18N.getLang() === 'en';
    const eName = I18N.pick(enemy.def, 'name');
    enemy.debuffs = enemy.debuffs || { confusion: 0, frenzy: 0, stun: 0 };

    const completeEnemySpecialTurn = () => {
      getSelectedEnemy();
      renderEnemyCards();
      if (enemies.every((e) => !e.alive)) {
        finishVictory();
        return;
      }
      actionBusy = false;
      activeTurnBanner = '';
      updateStaticHud();
      updateDynamicBarsAndCooldowns();
    };

    const strikeRandomEnemyAlly = (mult, logZhFn, logEnFn, fxColor) => {
      const aliveList = enemies.filter((e) => e.alive);
      const target = aliveList.length ? aliveList[Math.floor(Math.random() * aliveList.length)] : enemy;
      const isSelf = target.uid === enemy.uid;
      let t = 0;
      const origX = enemy.basePos.x;
      registerFx((dt) => {
        t += dt;
        const u = Math.min(1, t / 0.38);
        enemy.group.position.x = origX + (isSelf ? Math.sin(u * Math.PI * 2) * 0.45 : Math.sin(u * Math.PI) * 1.3);
        if (u >= 1) {
          enemy.group.position.x = origX;
          const dmg = Math.max(12, Math.round(enemy.atk * mult + (Math.random() - 0.5) * 6));
          target.hp = Math.max(0, target.hp - dmg);
          checkVoyageEnrage(target);
          target.hitFlash = 0.35;
          if (target.hp <= 0) {
            target.alive = false;
            target.atb = 0;
            target.glbCtrl?.playAction?.('death');
            target.visualCtrl?.playAction?.('death');
          } else {
            target.glbCtrl?.playAction?.('hit');
            target.visualCtrl?.playAction?.('hit');
          }
          shakeTime = 0.25;
          showFloatNumber(target.basePos, `-${dmg}`, '#ff6f6f');
          spawnBurst(target.basePos.clone().add(new THREE.Vector3(0, 1.3, 0)), fxColor || 0xff4d6d, 16);
          completeEnemySpecialTurn();
          return false;
        }
        return true;
      });
    };

    if (enemy.debuffs.stun > 0) {
      enemy.debuffs.stun -= 1;
      activeTurnBanner = isCompactTouchUi
        ? (isEn ? `💫 ${eName}` : `💫 ${eName} 眩晕`)
        : (isEn ? `💫 ${eName} is STUNNED!` : `💫 ${eName} 陷入「眩晕」！`);
      updateDynamicBarsAndCooldowns();
      showFloatNumber(enemy.basePos.clone().add(new THREE.Vector3(0, 1.4, 0)), isEn ? '💫 Stunned!' : '💫 眩晕跳过', '#ffe066');
      spawnBurst(enemy.basePos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xffe066, 14);
      setTimeout(() => completeEnemySpecialTurn(), 520);
      return;
    }

    if (enemy.debuffs.frenzy > 0) {
      enemy.debuffs.frenzy -= 1;
      activeTurnBanner = isCompactTouchUi
        ? (isEn ? `🔥 ${eName}` : `🔥 ${eName} 疯魔`)
        : (isEn ? `🔥 ${eName} goes FRENZIED!` : `🔥 ${eName} 陷入「疯魔」！`);
      updateDynamicBarsAndCooldowns();
      enemy.glbCtrl?.playAction?.('attack');
      enemy.visualCtrl?.playAction?.('attack');
      strikeRandomEnemyAlly(
        0.95,
        (enNm, tgNm, self, d) => (self
          ? `🔥 「疯魔」发作！${enNm} 神智失控痛击了自己，造成 ${d} 点伤害！`
          : `🔥 「疯魔」发作！${enNm} 调转枪口猛攻友军「${tgNm}」，造成 ${d} 点伤害！`),
        (enNm, tgNm, self, d) => (self
          ? `🔥 FRENZY! ${enNm} struck ITSELF for ${d} damage!`
          : `🔥 FRENZY! ${enNm} attacked its own ally ${tgNm} for ${d} damage!`),
        0xff4d6d
      );
      return;
    }

    let confusionAttackedPlayer = false;
    if (enemy.debuffs.confusion > 0) {
      enemy.debuffs.confusion -= 1;
      const cRoll = Math.random();
      if (cRoll < 0.20) {
        showFloatNumber(enemy.basePos.clone().add(new THREE.Vector3(0, 1.4, 0)), isEn ? '🌀 Dazed!' : '🌀 幻觉发呆', '#ff9ce6');
        completeEnemySpecialTurn();
        return;
      }
      if (cRoll < 0.45) {
        activeTurnBanner = isCompactTouchUi
          ? `🌀 ${eName}`
          : (isEn ? `🌀 ${eName} (Confused)` : `🌀 ${eName}（混乱错乱中）`);
        updateDynamicBarsAndCooldowns();
        strikeRandomEnemyAlly(
          0.85,
          (enNm, tgNm, self, d) => (self
            ? `🌀 「混乱」幻觉！${enNm} 误把影子当敌人，打伤了自己 ${d} 点生命！`
            : `🌀 「混乱」幻觉！${enNm} 误攻己方「${tgNm}」，造成 ${d} 点伤害！`),
          (enNm, tgNm, self, d) => (self
            ? `🌀 CONFUSED! ${enNm} accidentally hit ITSELF for ${d} damage!`
            : `🌀 CONFUSED! ${enNm} struck its ally ${tgNm} for ${d} damage!`),
          0xff9ce6
        );
        return;
      }
      if (cRoll < 0.65) {
        const p = Store.getState();
        const eqStats = EQUIP.computeStats(p);
        const hAmt = Math.max(18, Math.round(eqStats.effectiveMaxHp * 0.12));
        Store.setHpMp(Math.min(eqStats.effectiveMaxHp, p.hp + hAmt), p.mp);
        showFloatNumber(playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), `+${hAmt} HP`, '#80ff9e');
        spawnBurst(playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x80ff9e, 12);
        completeEnemySpecialTurn();
        return;
      }
      if (cRoll < 0.80) {
        const aliveList = enemies.filter((e) => e.alive);
        const randAlly = aliveList.length ? aliveList[Math.floor(Math.random() * aliveList.length)] : enemy;
        const hAmt = Math.max(20, Math.round(randAlly.maxHp * 0.06));
        randAlly.hp = Math.min(randAlly.maxHp, randAlly.hp + hAmt);
        showFloatNumber(randAlly.basePos.clone().add(new THREE.Vector3(0, 1.2, 0)), `+${hAmt}`, '#80ff9e');
        spawnBurst(randAlly.basePos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x80ff9e, 10);
        completeEnemySpecialTurn();
        return;
      }
      confusionAttackedPlayer = true;
    }

    for (const skKey of Object.keys(enemy.skillCds)) {
      if (enemy.skillCds[skKey] > 0) enemy.skillCds[skKey] -= 1;
    }
    if (!enemy.enraged && enemy.def.enrageHpPct && enemy.hp / enemy.maxHp <= enemy.def.enrageHpPct) {
      enemy.enraged = true;
      enemy.speed *= 1.15;
    }

    let chosenSk = null;
    if (Array.isArray(enemy.def.bossSkills) && enemy.def.bossSkills.length > 0 && DATA.BOSS_SKILLS) {
      const eligible = enemy.def.bossSkills
        .map((id) => DATA.BOSS_SKILLS[id])
        .filter((sk) => sk && (sk.minStageTier || 1) <= stageTier && (enemy.skillCds[sk.id] || 0) <= 0);
      const procChance = enemy.turnCount === 0 ? 1.0 : (enemy.enraged ? 0.78 : 0.62);
      if (eligible.length > 0 && Math.random() < procChance) {
        chosenSk = eligible[enemy.turnCount % eligible.length];
        enemy.skillCds[chosenSk.id] = chosenSk.cdTurns || 2;
      }
    }
    enemy.turnCount += 1;
    const guardScale = trial?.advance() ?? 1;

    activeTurnBanner = isCompactTouchUi
      ? (chosenSk ? `${chosenSk.icon} ${I18N.pick(chosenSk, 'name')}` : `🐾 ${eName}`)
      : (chosenSk
        ? `${chosenSk.icon} ${eName}: ${I18N.pick(chosenSk, 'name')}!`
        : (isEn ? `🐾 ${eName} strikes!` : `🐾 ${eName} 发动攻击！`));
    updateDynamicBarsAndCooldowns();
    enemy.glbCtrl?.playAction?.('attack');
    enemy.visualCtrl?.playAction?.('attack');

    let t = 0;
    const origX = enemy.basePos.x;
    registerFx((dt) => {
      t += dt;
      const u = Math.min(1, t / 0.42);
      enemy.group.position.x = origX - Math.sin(u * Math.PI) * 4.8;
      if (u >= 1) {
        enemy.group.position.x = origX;
        const p = Store.getState();
        const eqStats = EQUIP.computeStats(p);
        const mult = chosenSk ? (chosenSk.dmgMult || 1.1) : 1.0;
        const rawDmg = enemy.atk * mult + (Math.random() - 0.5) * 4;
        const mitigated = Math.floor(eqStats.defBonus * 0.45);
        const dmg = Math.max(3, Math.round((rawDmg - mitigated) * guardScale));
        const nextHp = damagePlayer(dmg);
        shakeTime = chosenSk ? 0.34 : 0.24;
        spawnBurst(playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), chosenSk ? chosenSk.fxColor : 0xff6247, 14);

        if (chosenSk && chosenSk.healPct > 0 && enemy.alive) {
          const healAmt = Math.max(10, Math.round(enemy.maxHp * chosenSk.healPct));
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + healAmt);
          showFloatNumber(enemy.basePos, `+${healAmt}`, '#80ff9e');
        }

        if (chosenSk && chosenSk.status) {
          const mentalDebuffs = new Set(['stun', 'silence', 'confusion', 'frenzy', 'fear']);
          const mRes = Number(eqStats.mentalControlBonus) || 0;
          const resisted = mentalDebuffs.has(chosenSk.status) && mRes > 0 && Math.random() < mRes;
          if (resisted) {
            setTimeout(() => {
              if (!battleEnded) {
                showFloatNumber(
                  playerPos.clone().add(new THREE.Vector3(0, 1.0, 0)),
                  I18N.getLang() === 'en' ? '🧘 Breathing Resisted!' : '🧘 箱式呼吸 · 精神免疫！',
                  '#67e8f9'
                );
              }
            }, 180);
          } else {
            spawnBossSkillRing(chosenSk.fxColor);
            playerDebuffs[chosenSk.status] = Math.max(
              playerDebuffs[chosenSk.status] || 0,
              chosenSk.statusSec || 6
            );
            const stDef = DATA.STATUS_EFFECTS && DATA.STATUS_EFFECTS[chosenSk.status];
            if (stDef) {
              setTimeout(() => {
                if (!battleEnded) {
                  showFloatNumber(
                    playerPos.clone().add(new THREE.Vector3(0, 1.0, 0)),
                    `${stDef.icon} ${I18N.pick(stDef, 'name')}!`,
                    stDef.color
                  );
                }
              }, 180);
            }
          }
        }

        if (nextHp <= 0) {
          finishDefeat();
        } else {
          actionBusy = false;
          activeTurnBanner = '';
          updateStaticHud();
          updateDynamicBarsAndCooldowns();
        }
        return false;
      }
      return true;
    });
  }

  let pendingBattleSyncPromise = null;
  let leavingBattleNav = false;

  function triggerImmediateBattleSync() {
    if (typeof Store.syncToCloud !== 'function') return null;
    pendingBattleSyncPromise = Promise.resolve()
      .then(() => Store.syncToCloud())
      .catch(() => null);
    return pendingBattleSyncPromise;
  }

  async function flushBattleSyncBeforeLeave(timeoutMs = 2500) {
    const p = pendingBattleSyncPromise || (outcome ? triggerImmediateBattleSync() : null);
    if (!p) return;
    await Promise.race([
      p,
      new Promise((resolve) => setTimeout(resolve, timeoutMs))
    ]);
  }

  function finishVictory() {
    if (battleEnded) return;
    exitPlayerTurnWait();
    battleEnded = true;
    saveAutoBattlePref(autoBattleEnabled);
    actionBusy = false;
    outcome = 'victory';
    wildCoreRoll = null;
    const prevBossRec = (leadDef.isMidBoss && typeof Store.getBossClearRecord === 'function')
      ? Store.getBossClearRecord(instanceId, {
          maxClears: leadDef.maxClears || 3,
          portalPermanentClears: leadDef.portalPermanentClears || leadDef.maxClears || 3,
          requiresClues: false,
          requiresNpcs: false
        })
      : null;
    hadPrevBossClear = Boolean(prevBossRec && (prevBossRec.count || 0) >= 1);
    const isFirstEscapeCycle = Boolean(leadDef.requirePortalEscapeToCount && !hadPrevBossClear);
    xpSuppressReason = (isFirstEscapeCycle && prevBossRec && prevBossRec.pendingEscapeCount) ? 'escape_retry' : null;
    xpSuppressedForEscapeRetry = Boolean(xpSuppressReason);
    const canRecordOwnBossClear = voyageBoss || !isCoopAssistJoin || typeof Store.canChallengeBoss !== 'function' || Store.canChallengeBoss(instanceId, {
      maxClears: leadDef.maxClears || 3,
      portalPermanentClears: leadDef.portalPermanentClears || leadDef.maxClears || 3,
      requiresClues: Boolean(leadDef.requiresClues !== false || requiredClueIds),
      requiredClueIds
    });
    if (leadDef.isMidBoss && typeof Store.recordBossClear === 'function' && canRecordOwnBossClear) {
      const passDurationMs = (leadDef.portalUnlockDays || 3) * 24 * 60 * 60 * 1000;
      const unlockDurationMs = (isFirstEscapeCycle && leadDef.portalUnlockMinutes)
        ? (Number(leadDef.portalUnlockMinutes) * 60 * 1000)
        : passDurationMs;
      lastBossClearRec = Store.recordBossClear(instanceId, {
        maxClears: leadDef.maxClears || 3,
        portalPermanentClears: leadDef.portalPermanentClears || leadDef.maxClears || 3,
        deferCountUntilEscape: isFirstEscapeCycle,
        unlockDurationMs
      });
      if (voyageBoss && (!lastBossClearRec || lastBossClearRec.blocked || lastBossClearRec.ok === false)) {
        outcome = 'locked';
        coopSync?.leave();
        document.getElementById('result-modal').classList.add('active');
        updateStaticHud();
        updateDynamicBarsAndCooldowns();
        return;
      }
    } else if (!leadDef.isMidBoss) {
      Store.markBeastDefeated(instanceId);
      if (typeof Store.recordWildKillsAndRollCore === 'function') {
        wildCoreRoll = Store.recordWildKillsAndRollCore(battleSceneId, Math.max(1, enemies.length));
      }
    }
    newlyUnlockedSkill = null;
    if (leadDef.unlocksSkillId && typeof Store.unlockSkill === 'function' && canRecordOwnBossClear) {
      if (Store.unlockSkill(leadDef.unlocksSkillId)) {
        newlyUnlockedSkill = SKILLS.find((s) => s.id === leadDef.unlocksSkillId) || null;
      }
    }
    Store.addItem(leadDef.lootItemId, 1);

    droppedHerbsList = [];
    if (leadDef.herbDrops && typeof leadDef.herbDrops === 'object') {
      for (const [hId, qty] of Object.entries(leadDef.herbDrops)) {
        if (qty > 0) {
          Store.addItem(hId, qty);
          if (DATA.ITEMS[hId]) droppedHerbsList.push({ def: DATA.ITEMS[hId], qty });
        }
      }
    }

    droppedEssencesList = [];
    if (leadDef.essenceDrops && typeof leadDef.essenceDrops === 'object') {
      for (const [eId, qty] of Object.entries(leadDef.essenceDrops)) {
        if (qty > 0) {
          Store.addItem(eId, qty);
          if (DATA.ITEMS[eId]) droppedEssencesList.push({ def: DATA.ITEMS[eId], qty });
        }
      }
    }

    droppedEquipItem = null;
    bonusGold = 0;
    if (Array.isArray(leadDef.bossEquipDrops) && leadDef.bossEquipDrops.length > 0 && EQUIP) {
      const ownedSet = new Set(Store.getState().ownedEquip || []);
      const pool = leadDef.bossEquipDrops.filter((id) => !ownedSet.has(id));
      if (voyageBoss) {
        const choices = pool.length ? pool : leadDef.bossEquipDrops;
        const drop = Store.grantEquipOrSpare(choices[Math.floor(Math.random() * choices.length)]);
        if (drop.ok) {
          droppedEquipItem = EQUIP.getItem(drop.itemId);
          spareDrop = drop.isSpare;
        }
      } else if (pool.length > 0) {
        const dropId = pool[Math.floor(Math.random() * pool.length)];
        if (Store.grantEquip(dropId)) {
          droppedEquipItem = EQUIP.getItem(dropId);
        }
      } else {
        bonusGold = 167;
      }
    }

    totalPackGold = enemies.reduce((sum, e) => sum + (e.gold || 0), 0);
    totalPackXp = xpSuppressedForEscapeRetry ? 0 : enemies.reduce((sum, e) => sum + (e.xp || 0), 0);
    const prevHeroLv = playerStore.getState().level || 1;
    lastLvlRes = Store.addGoldXp(totalPackGold + bonusGold, totalPackXp);
    const nextHeroLv = playerStore.getState().level || 1;
    if (!newlyUnlockedSkill && nextHeroLv > prevHeroLv) {
      const lvSkill = SKILLS.find((s) => s.unlockLevel && prevHeroLv < s.unlockLevel && nextHeroLv >= s.unlockLevel);
      if (lvSkill) newlyUnlockedSkill = lvSkill;
    }
    coopSync?.leave();
    triggerImmediateBattleSync();
    const showVictoryModal = () => {
      window.GHIBLI_RPG?.BgmManager?.setDuck?.(0.4);
      window.GHIBLI_RPG?.BgmManager?.playCue?.('victory');
      document.getElementById('result-modal').classList.add('active');
      updateStaticHud();
      updateDynamicBarsAndCooldowns();
    };
    if (leadDef.isMidBoss && StoryOpenings && StoryOpenings.getCgUrl(battleSceneId, 'ending')) {
      const started = StoryOpenings.playCg(battleSceneId, 'ending', {
        force: false,
        getLang: () => I18N.getLang(),
        onDone: showVictoryModal
      });
      if (!started) showVictoryModal();
    } else {
      showVictoryModal();
    }
  }

  function buildBattleReturnUrl(reason) {
    const r = reason || 'victory';
    const sep = returnPage.includes('?') ? '&' : '?';
    let relUrl;
    if (r === 'flee' || r === 'defeat') {
      NAV?.clearWorldPosition?.(returnPage);
      Store.consumeReturnState?.();
      relUrl = I18N.withLang(`${returnPage}${sep}from=${encodeURIComponent(r)}`);
    } else {
      relUrl = I18N.withLang(`${returnPage}${sep}from=battle&resume=1`);
    }
    try {
      return new URL(relUrl, document.baseURI).href;
    } catch (_) {
      return relUrl;
    }
  }

  function finishDefeat() {
    if (battleEnded) return;
    exitPlayerTurnWait();
    battleEnded = true;
    saveAutoBattlePref(autoBattleEnabled);
    actionBusy = false;
    outcome = 'defeat';
    coopSync?.leave();
    window.GHIBLI_RPG?.BgmManager?.setDuck?.(0.3);
    window.GHIBLI_RPG?.BgmManager?.playCue?.('defeat');
    window.GHIBLI_RPG?.NAV?.clearWorldPosition?.(returnPage);
    Store.consumeReturnState?.();
    const p = Store.getState();
    const eq = EQUIP ? EQUIP.computeStats(p) : { effectiveMaxHp: p.maxHp, effectiveMaxMp: p.maxMp };
    Store.setHpMp(Math.max(40, Math.round(eq.effectiveMaxHp * 0.6)), eq.effectiveMaxMp);
    triggerImmediateBattleSync();
    document.getElementById('result-modal').classList.add('active');
    updateStaticHud();
    updateDynamicBarsAndCooldowns();
  }

  function handleFlee() {
    if (actionBusy || battleEnded || playerDebuffs.root > 0 || playerDebuffs.stun > 0) return;
    exitPlayerTurnWait();
    battleEnded = true;
    saveAutoBattlePref(autoBattleEnabled);
    coopSync?.leave();
    window.location.href = buildBattleReturnUrl('flee');
  }

  document.getElementById('btn-return-valley').addEventListener('click', async () => {
    if (leavingBattleNav) return;
    leavingBattleNav = true;
    coopSync?.leave();
    await flushBattleSyncBeforeLeave();
    const reason = outcome === 'defeat' ? 'defeat' : (outcome || 'victory');
    window.location.href = buildBattleReturnUrl(reason);
  });

  ['btn-open-equip', 'btn-open-backpack'].forEach((id) => {
    const link = document.getElementById(id);
    if (!link) return;
    link.addEventListener('click', async (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (leavingBattleNav) return;
      leavingBattleNav = true;
      const targetHref = link.href;
      coopSync?.leave();
      await flushBattleSyncBeforeLeave();
      window.location.href = targetHref;
    });
  });

  document.getElementById('btn-lang').addEventListener('click', () => {
    I18N.toggleLang();
    updateStaticHud();
    updateDynamicBarsAndCooldowns();
  });

  document.getElementById('btn-summon-allies').addEventListener('click', () => {
    aiAlliesEnabled = !aiAlliesEnabled;
    updateStaticHud();
  });

  document.getElementById('btn-coop-invite').addEventListener('click', () => {
    if (isCompactTouchUi && coopDrawerOpen) {
      setCoopDrawerOpen(false);
    }
    window.GHIBLI_RPG?.CoopInviteUI?.openInviteModal?.({
      mode: 'in-battle',
      battleId: coopSync?.getBattleId?.() || reqBattleId,
      waitForBattleId: coopSync?.waitForBattleId,
      beastId,
      instanceId,
      isBoss: isBossBattle,
      worldId: battleSceneId,
      battlePage: currentBattlePage,
      returnPage,
      partyIds: syncedParty.map((m) => m && m.playerId).filter(Boolean),
      onOpen: () => { coopInviteModalOpen = true; },
      onClose: () => { coopInviteModalOpen = false; }
    });
  });

  window.addEventListener('beforeunload', () => {
    coopSync?.leave();
  });

  const coopSync = CoopSyncMod && !voyageLocked
    ? CoopSyncMod.create({
        roomCode: Store.getState().roomCode || 'wind-valley',
        beastId,
        instanceId,
        isBoss: isBossBattle,
        worldId: battleSceneId,
        battlePage: currentBattlePage,
        battleId: reqBattleId,
        getPlayerSnapshot: () => {
          const st = Store.getState();
          const eq = EQUIP.computeStats(st);
          return {
            playerId: st.playerId,
            nickname: st.nickname,
            level: st.level,
            hp: st.hp,
            maxHp: eq.effectiveMaxHp,
            mp: st.mp,
            maxMp: eq.effectiveMaxMp,
            avatarId: st.avatarId,
            totalDmg: localTotalDmg
          };
        },
        getInitialEnemies: () => enemies.map((e) => ({
          uid: e.uid,
          hp: e.hp,
          maxHp: e.maxHp,
          alive: e.alive
        })),
        onSyncState: ({ mode, status, enemies: remoteEnemies, party, newEvents }) => {
          if (leadDef.voyage && remoteEnemies?.length && !remoteEnemies.some(e => e.uid === beastId)) return;
          coopMode = mode || coopMode;
          syncedParty = Array.isArray(party) ? party : [];
          const myId = Store.getState().playerId;
          let remoteDamageApplied = false;

          for (const ev of newEvents || []) {
            if (!ev || ev.playerId === myId) continue;
            if (!battleEnded && ev.skillName === DATA.SKILL_UPGRADES['stilltide-echo']?.name) {
              applyStilltide();
            }
            if (!battleEnded && ev.skillName === DATA.SKILL_UPGRADES['core-refraction']?.name && ev.hits?.[0]?.dmg > 0) {
              const main = enemies.find(e => e.uid === ev.hits[0].uid);
              if (main) main.fracture = 6;
              trial?.breakNodes(true);
            }
            if ((Number(ev.totalDmg) || 0) > 0 || (Array.isArray(ev.hits) && ev.hits.length > 0)) {
              remoteDamageApplied = true;
            }
            const evHealPct = Math.max(0, Math.min(0.6, Number(ev.partyHealPct) || 0));
            if (evHealPct > 0 && !battleEnded) {
              const stNow = Store.getState();
              if (Number(stNow.hp) > 0) {
                const eqNow = EQUIP ? EQUIP.computeStats(stNow) : { effectiveMaxHp: stNow.maxHp || 100 };
                const myMaxHp = Math.max(60, Number(eqNow.effectiveMaxHp) || Number(stNow.maxHp) || 100);
                const healAmt = Math.max(35, Math.round(myMaxHp * evHealPct));
                const nextHp = Math.min(myMaxHp, Number(stNow.hp) + healAmt);
                const gained = Math.max(0, nextHp - Number(stNow.hp));
                Store.setHpMp(nextHp, stNow.mp);
                syncAutoHealLatch(Store.getState());
                const casterName = ev.nickname || (I18N.getLang() === 'en' ? 'Ally' : '队友');
                showFloatNumber(
                  playerPos,
                  gained > 0 ? `💚 +${gained} HP (${casterName})` : `💚 ${casterName}`,
                  '#80ff9e'
                );
                spawnBurst(playerPos.clone().add(new THREE.Vector3(0, 1.15, 0)), 0x6dffb8, 16);
                for (const vis of allyVisuals.values()) {
                  if (vis && vis.basePos) {
                    spawnBurst(vis.basePos.clone().add(new THREE.Vector3(0, 1.15, 0)), 0x6dffb8, 10);
                  }
                }
              }
            }
          }

          if (Array.isArray(remoteEnemies) && remoteEnemies.length > 0 && !battleEnded) {
            for (const re of remoteEnemies) {
              const loc = enemies.find((e) => e.uid === re.uid);
              if (!loc) continue;
              if (Number.isFinite(re.hp) && re.hp < loc.hp) {
                const diff = loc.hp - Math.max(0, re.hp);
                loc.hp = Math.max(0, re.hp);
                checkVoyageEnrage(loc);
                loc.alive = loc.hp > 0;
                if (!loc.alive) loc.atb = 0;
                if (remoteDamageApplied && diff > 0) {
                  loc.hitFlash = 0.28;
                  showFloatNumber(loc.basePos, `-${diff}`, '#8cf5ff');
                  spawnBurst(loc.basePos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0x7ceeff, 10);
                }
              }
            }
            if ((!leadDef.voyage && status === 'victory') || enemies.every((e) => !e.alive)) {
              finishVictory();
              return;
            }
          }
          renderCoopPanel();
          rebuildAllyVisuals();
          renderEnemyCards();
        }
      })
    : null;

  const handleCompactMqChange = () => {
    const prev = isCompactTouchUi;
    syncCompactUiClass();
    updateBattleCameraForViewport();
    if (prev !== isCompactTouchUi) {
      updateStaticHud();
      updateDynamicBarsAndCooldowns();
    }
  };
  if (compactMq) {
    if (typeof compactMq.addEventListener === 'function') compactMq.addEventListener('change', handleCompactMqChange);
    else if (typeof compactMq.addListener === 'function') compactMq.addListener(handleCompactMqChange);
  }

  window.addEventListener('resize', () => {
    const prev = isCompactTouchUi;
    syncCompactUiClass();
    updateBattleCameraForViewport();
    if (prev !== isCompactTouchUi) {
      updateStaticHud();
      updateDynamicBarsAndCooldowns();
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer?.setSize(window.innerWidth, window.innerHeight);
  });

  window.GHIBLI_BATTLE_RUNTIME = {
    castById: (id) => {
      const sk = SKILLS.find((s) => s.id === id);
      if (sk) return handleCastSkill(sk);
    },
    selectEnemy,
    cycleEnemyTarget,
    getEnemies: () => enemies,
    getPlayerAtb: () => playerAtb,
    getDebuffs: () => Object.assign({}, playerDebuffs),
    getBuffs: () => ({
      speedBoostPct: playerSpeedBuff.remaining > 0 ? playerSpeedBuff.pct : 0,
      speedBoostSec: playerSpeedBuff.remaining,
      shieldHp: shield.hp,
      shieldSec: shield.remaining
    }),
    getCooldowns: () => Object.assign({}, skillCooldowns),
    getParty: () => ({ mode: coopMode, syncedParty, aiAlliesEnabled, aiAllies }),
    getTurnState: () => ({
      playerTurnWaiting,
      autoBattleEnabled,
      autoHealLatched,
      turnWaitTotalSec,
      turnWaitRemainingSec
    }),
    setAutoBattle: setAutoBattleEnabled
  };

  document.getElementById('combat-log')?.remove();
  buildSkillBarOnce();
  const isPreviewBattle = params.get('preview') === '1';
  const legacyLocked = !voyageBoss && !isPreviewBattle && !isCoopAssistJoin && leadDef.isMidBoss
    && typeof Store.canChallengeBoss === 'function' && !Store.canChallengeBoss(instanceId, {
      maxClears: leadDef.maxClears || 3,
      portalPermanentClears: leadDef.portalPermanentClears || leadDef.maxClears || 3,
      requiresClues: Boolean(leadDef.requiresClues !== false || requiredClueIds),
      requiredClueIds
    });
  if (voyageLocked || legacyLocked) {
    battleEnded = true;
    outcome = 'locked';
    document.getElementById('result-modal').classList.add('active');
  }
  updateStaticHud();
  updateDynamicBarsAndCooldowns();
  let isRefreshingFromStore = false;
  const unsubscribeStore = (typeof Store.subscribe === 'function')
    ? Store.subscribe(() => {
        if (isRefreshingFromStore || battleEnded) return;
        isRefreshingFromStore = true;
        try {
          updateStaticHud();
          updateDynamicBarsAndCooldowns();
        } finally {
          isRefreshingFromStore = false;
        }
      })
    : null;
  if (unsubscribeStore) {
    window.addEventListener('beforeunload', unsubscribeStore);
  }
  if (leadDef.isMidBoss && !battleEnded && StoryOpenings && StoryOpenings.getCgUrl(battleSceneId, 'battle')) {
    cgPlaying = true;
    const started = StoryOpenings.playCg(battleSceneId, 'battle', {
      force: false,
      getLang: () => I18N.getLang(),
      onDone: () => { cgPlaying = false; }
    });
    if (!started) cgPlaying = false;
  }

  function fireAiAllyAttack(ally) {
    if (battleEnded || trial?.mirror) return;
    ally.atb = 0;
    const living = enemies.filter((e) => e.alive);
    if (!living.length) return;
    const isEn = I18N.getLang() === 'en';
    const vis = allyVisuals.get(ally.uid);
    if (vis) vis.lungeT = 0.28;

    const jitter = () => 0.94 + Math.random() * 0.12;
    const broadcastHits = [];
    let usedSkillName = isEn ? ally.skillNameEn : ally.skillName;
    let totalHitDmg = 0;

    if (ally.aoeChance && living.length > 1 && Math.random() < ally.aoeChance) {
      usedSkillName = isEn ? (ally.aoeSkillNameEn || ally.skillNameEn) : (ally.aoeSkillName || ally.skillName);
      for (const target of living) {
        const dmg = Math.max(12, Math.round(ally.atk * (ally.aoeMult || 0.78) * jitter() * (target.fracture > 0 ? 1.2 : 1)));
        ally.totalDmg += Math.min(target.hp, dmg);
        totalHitDmg += dmg;
        target.hp = Math.max(0, target.hp - dmg);
        target.hitFlash = 0.25;
        if (target.hp <= 0) {
          target.alive = false;
          target.atb = 0;
          target.visualCtrl?.playAction?.('death');
        } else {
          target.visualCtrl?.playAction?.('hit');
        }
        broadcastHits.push({ uid: target.uid, dmg });
        spawnBurst(target.basePos.clone().add(new THREE.Vector3(0, 1.4, 0)), ally.fxColor, 10);
        showFloatNumber(target.basePos, `-${dmg}`, '#8cf5ff');
      }
    } else {
      const target = living[0];
      const isBurst = Boolean(ally.burstChance && Math.random() < ally.burstChance);
      const mult = isBurst ? (ally.burstMult || 1.5) : 1.0;
      if (isBurst) {
        usedSkillName = isEn ? (ally.burstSkillNameEn || ally.skillNameEn) : (ally.burstSkillName || ally.skillName);
      }
      const dmg = Math.max(12, Math.round(ally.atk * mult * jitter() * (target.fracture > 0 ? 1.2 : 1)));
      ally.totalDmg += Math.min(target.hp, dmg);
      totalHitDmg = dmg;
      target.hp = Math.max(0, target.hp - dmg);
      checkVoyageEnrage(target);
      target.hitFlash = 0.25;
      if (target.hp <= 0) {
        target.alive = false;
        target.atb = 0;
        target.visualCtrl?.playAction?.('death');
      } else {
        target.visualCtrl?.playAction?.('hit');
      }
      broadcastHits.push({ uid: target.uid, dmg });
      spawnBurst(target.basePos.clone().add(new THREE.Vector3(0, 1.4, 0)), ally.fxColor, isBurst ? 16 : 10);
      showFloatNumber(target.basePos, isBurst ? `💥 -${dmg}` : `-${dmg}`, isBurst ? '#ffd95a' : '#8cf5ff');
    }

    let healNote = '';
    if (ally.supportHealChance && ally.supportHealAmt > 0 && Math.random() < ally.supportHealChance) {
      const pSt = Store.getState();
      const eqSt = EQUIP.computeStats(pSt);
      if (pSt.hp > 0 && pSt.hp < eqSt.effectiveMaxHp) {
        const before = pSt.hp;
        Store.setHpMp(Math.min(eqSt.effectiveMaxHp, pSt.hp + ally.supportHealAmt), pSt.mp);
        const gained = Math.max(0, Store.getState().hp - before);
        if (gained > 0) {
          showFloatNumber(playerPos.clone().add(new THREE.Vector3(0, 1.3, 0)), `+${gained} HP`, '#80ff9e');
          spawnBurst(playerPos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x80ff9e, 10);
          healNote = isEn ? ` & healed you +${gained} HP!` : `，并为你恢复 +${gained} 气血！`;
          updateStaticHud();
        }
      }
    }

    coopSync?.broadcastHit({
      hits: broadcastHits,
      skillName: `${ally.name}·${usedSkillName}`,
      skillNameEn: `${ally.nameEn} · ${usedSkillName}`,
      myHp: Store.getState().hp,
      myMp: Store.getState().mp
    });
    getSelectedEnemy();
    renderEnemyCards();
    if (enemies.every((e) => !e.alive)) {
      finishVictory();
    }
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    arenaCtrl?.update?.(dt, elapsed);

    if (!battleEnded && !cgPlaying && !coopInviteModalOpen) {
      if (playerTurnWaiting) {
        turnWaitRemainingSec = Math.max(0, turnWaitRemainingSec - dt);
        if (turnWaitRemainingSec <= 0) {
          triggerAutoTurnAction();
        }
      } else {
        if (shield.remaining > 0) {
          shield.remaining = Math.max(0, shield.remaining - dt);
          if (!shield.remaining) shield.hp = 0;
        }
        for (const en of enemies) {
          if (en.fracture > 0) en.fracture = Math.max(0, en.fracture - dt);
        }
        for (const id of Object.keys(skillCooldowns)) {
          if (skillCooldowns[id] > 0) {
            skillCooldowns[id] = Math.max(0, skillCooldowns[id] - dt);
          }
        }
        for (const dId of Object.keys(playerDebuffs)) {
          if (playerDebuffs[dId] > 0) {
            playerDebuffs[dId] = Math.max(0, playerDebuffs[dId] - dt);
          }
        }
        if (playerSpeedBuff.remaining > 0) {
          playerSpeedBuff.remaining = Math.max(0, playerSpeedBuff.remaining - dt);
          if (playerSpeedBuff.remaining <= 0) {
            playerSpeedBuff.pct = 0;
          }
        }

        if (!actionBusy) {
          const pStats = EQUIP.computeStats(Store.getState());
          const hasteMult = playerSpeedBuff.remaining > 0 ? (1 + (playerSpeedBuff.pct || 20) / 100) : 1.0;
          const pSpd = Math.max(0.6, (pStats.speedMult || 1.0) * hasteMult);
          const debuffMult = computeDebuffAtbMult();
          if (playerAtb < 100 && debuffMult > 0) {
            playerAtb = Math.min(100, playerAtb + (100 / (3.2 / pSpd)) * debuffMult * dt);
          }

          if (playerAtb >= 100 && playerDebuffs.stun <= 0) {
            enterPlayerTurnWait();
          } else {
            let readyEnemy = null;
            for (const en of enemies) {
              if (!en.alive) continue;
              en.atb = Math.min(100, en.atb + (100 / (4.6 / en.speed)) * dt);
              if (en.atb >= 100 && !readyEnemy) {
                readyEnemy = en;
              }
            }
            if (readyEnemy) {
              runEnemyTurn(readyEnemy);
            }
          }
        }

        if (aiAlliesEnabled && !playerTurnWaiting) {
          for (const ally of aiAllies) {
            ally.atb = Math.min(100, ally.atb + (100 / (3.8 / ally.speed)) * dt);
            if (ally.atb >= 100 && !battleEnded) {
              fireAiAllyAttack(ally);
            }
          }
        }
      }
    }

    slowRingMesh.visible = playerDebuffs.slow > 0;
    if (slowRingMesh.visible) slowRingMesh.rotation.z += dt * 2.5;
    rootRingMesh.visible = playerDebuffs.root > 0;
    if (rootRingMesh.visible) rootRingMesh.rotation.z -= dt * 3.0;
    stunGroup.visible = playerDebuffs.stun > 0;
    if (stunGroup.visible) stunGroup.rotation.y += dt * 4.5;

    playerGroup.position.y = battleAvatar ? 0 : Math.sin(elapsed * 2.5) * 0.08;
    if (battleAvatar) {
      battleAvatar.update(dt, elapsed, { isMoving: false, isRunning: false });
    }
    if (battleEquipCtrl) {
      battleEquipCtrl.update(dt, elapsed, false);
    }

    for (const vis of allyVisuals.values()) {
      if (vis.basePos) {
        if (vis.lungeT && vis.lungeT > 0) {
          vis.lungeT = Math.max(0, vis.lungeT - dt);
          const push = Math.sin((1 - vis.lungeT / 0.28) * Math.PI) * 1.4;
          vis.root.position.set(vis.basePos.x + push, Math.sin(elapsed * 3) * 0.06, vis.basePos.z);
        } else {
          vis.root.position.set(vis.basePos.x, Math.sin(elapsed * 3 + vis.basePos.z) * 0.06, vis.basePos.z);
        }
      }
    }

    const sel = getSelectedEnemy();
    targetRing.visible = Boolean(sel && sel.alive && !battleEnded);
    if (targetRing.visible) {
      targetRing.position.set(sel.basePos.x, 0.06, sel.basePos.z);
      targetRing.scale.setScalar(1 + Math.sin(elapsed * 5) * 0.06);
    }

    enemies.forEach((en, idx) => {
      if (en.glbCtrl) {
        en.glbCtrl.update(dt, elapsed);
      } else if (en.visualCtrl && en.alive) {
        en.visualCtrl.animate(dt, elapsed);
      }
      if (en.alive) {
        const hoverY = (en.glbCtrl || en.visualCtrl)
          ? 0
          : (en.def.meshKind === 'imp' ? 0.45 + Math.sin(elapsed * 3.5 + idx) * 0.18 : Math.sin(elapsed * 2.8 + idx) * 0.08);
        en.group.position.y = hoverY;
        if (en.group.userData.wingL && en.group.userData.wingR) {
          const flap = Math.sin(elapsed * 3.8) * 0.28;
          en.group.userData.wingL.rotation.y = flap;
          en.group.userData.wingR.rotation.y = -flap;
        }
        if (en.group.userData.haloRing) {
          en.group.userData.haloRing.rotation.z += dt * (en.enraged ? 2.6 : 1.2);
        }
        if (en.enraged && en.group.userData.armMat) {
          en.group.userData.armMat.emissiveIntensity = 0.58 + Math.sin(elapsed * 6) * 0.2;
        }
        if (en.hitFlash > 0) {
          en.hitFlash -= dt;
          en.group.rotation.z = Math.sin(elapsed * 45) * 0.16;
        } else {
          en.group.rotation.z = 0;
        }
      } else {
        en.group.scale.y = Math.max(0.12, en.group.scale.y - dt * 2.4);
        en.group.visible = en.group.scale.y > 0.14;
      }
    });

    if (shakeTime > 0) {
      shakeTime -= dt;
      camera.position.set(
        baseCamPos.x + (Math.random() - 0.5) * 0.35,
        baseCamPos.y + (Math.random() - 0.5) * 0.25,
        baseCamPos.z
      );
    } else {
      camera.position.copy(baseCamPos);
    }

    for (let i = fxRunners.length - 1; i >= 0; i--) {
      const alive = fxRunners[i](dt);
      if (!alive) fxRunners.splice(i, 1);
    }

    renderCoopPanel();
    updateDynamicBarsAndCooldowns();
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

    animate();
  }

  global.GHIBLI_BATTLE = global.GHIBLI_BATTLE || {};
  global.GHIBLI_BATTLE.initBattleScene = initBattleScene;
})(window);
