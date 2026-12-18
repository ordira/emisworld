(function (global) {
  'use strict';

  function injectStyles() {
    if (document.getElementById('world-rpg-styles')) return;
    const style = document.createElement('style');
    style.id = 'world-rpg-styles';
    style.textContent = `
      .wrpg-hud-bar {
        position: fixed;
        top: 12px;
        right: 12px;
        z-index: 42;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .wrpg-pill {
        appearance: none;
        border: 1px solid rgba(255, 244, 214, 0.34);
        background: rgba(16, 30, 44, 0.8);
        color: #fffaf0;
        padding: 6px 11px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        text-decoration: none;
        backdrop-filter: blur(8px);
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .wrpg-pill:hover { background: rgba(34, 56, 78, 0.92); }
      .wrpg-pill.merchant {
        background: linear-gradient(135deg, #c94b32, #d9822b);
        border-color: rgba(255, 232, 185, 0.55);
      }
      .wrpg-radar {
        position: fixed;
        left: 14px;
        bottom: 14px;
        z-index: 42;
        min-width: 220px;
        max-width: 305px;
        padding: 10px 13px;
        border-radius: 14px;
        background: rgba(14, 26, 40, 0.84);
        border: 1px solid rgba(255, 240, 200, 0.28);
        color: #fffaf0;
        font-size: 12px;
        line-height: 1.55;
        backdrop-filter: blur(10px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        pointer-events: auto;
      }
      .wrpg-boss-btn {
        margin-top: 6px;
        width: 100%;
        appearance: none;
        border: 1px solid rgba(255, 216, 108, 0.6);
        border-radius: 9px;
        padding: 5px 9px;
        font-size: 11.5px;
        font-weight: 800;
        background: linear-gradient(135deg, #5d32a8, #8c4be0);
        color: #fff8e6;
        cursor: pointer;
      }
      .wrpg-boss-btn:hover { filter: brightness(1.1); }
      .wrpg-boss-btn.locked {
        background: rgba(90, 96, 112, 0.55);
        border-color: rgba(255, 255, 255, 0.22);
        color: #d7dce4;
      }
      .wrpg-toast {
        position: fixed;
        left: 50%;
        top: 66px;
        transform: translateX(-50%) translateY(-10px);
        z-index: 95;
        padding: 9px 16px;
        border-radius: 12px;
        background: rgba(18, 36, 48, 0.94);
        border: 1px solid rgba(255, 224, 140, 0.55);
        color: #fffaf0;
        font-size: 13px;
        font-weight: 700;
        opacity: 0;
        pointer-events: none;
        transition: all 0.22s ease;
        max-width: 90vw;
        text-align: center;
      }
      .wrpg-toast.visible { opacity: 1; transform: translateX(-50%) translateY(0); }
      .wrpg-modal-bg {
        position: fixed;
        inset: 0;
        z-index: 120;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(10, 18, 28, 0.62);
        backdrop-filter: blur(5px);
      }
      .wrpg-modal-bg.active { display: flex; }
      .wrpg-modal-card {
        width: min(520px, 95vw);
        max-height: 88vh;
        overflow-y: auto;
        border-radius: 18px;
        background: linear-gradient(160deg, #fffdf7, #f4ead2);
        color: #2f2213;
        border: 1.5px solid rgba(154, 118, 66, 0.42);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.42);
        padding: 20px 22px;
      }
      .wrpg-stepper {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .wrpg-step-pill {
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        border: 1px solid rgba(154, 118, 66, 0.28);
        background: #f5ebd4;
        color: #786044;
      }
      .wrpg-step-pill.done {
        background: #dff5e6;
        border-color: rgba(45, 138, 86, 0.42);
        color: #1e6e42;
      }
      .wrpg-step-pill.current {
        background: linear-gradient(135deg, #f3a64b, #d46b27);
        border-color: transparent;
        color: #fffdf8;
      }
      .wrpg-opt-btn {
        display: block;
        width: 100%;
        text-align: left;
        margin-top: 8px;
        padding: 10px 12px;
        border-radius: 11px;
        border: 1px solid rgba(154, 118, 66, 0.32);
        background: #fff9eb;
        color: #362716;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .wrpg-opt-btn:hover:not(:disabled) { background: #f3e0b5; }
      .wrpg-opt-btn:disabled { opacity: 0.58; cursor: default; }
      .wrpg-opt-btn.wrong {
        background: #fdecec;
        border-color: rgba(186, 62, 50, 0.45);
        color: #8c2e24;
      }
      .wrpg-opt-btn.correct {
        background: #e2f6e9;
        border-color: rgba(46, 140, 86, 0.5);
        color: #1c633b;
      }
      .wrpg-action-btn {
        appearance: none;
        border: 1px solid rgba(154, 118, 66, 0.38);
        background: #f5ebd4;
        color: #362716;
        border-radius: 10px;
        padding: 8px 14px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }
      .wrpg-action-btn.primary {
        border: none;
        background: linear-gradient(135deg, #2d8a56, #3ca86a);
        color: #fffdf8;
      }
    `;
    document.head.appendChild(style);
  }

  function makeSpriteLabel(THREE, text, bgColor, borderColor, textColor) {
    const c = document.createElement('canvas');
    c.width = 340;
    c.height = 68;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgColor || 'rgba(18, 34, 52, 0.86)';
    ctx.beginPath();
    ctx.roundRect(8, 8, 324, 52, 24);
    ctx.fill();
    ctx.strokeStyle = borderColor || 'rgba(255, 224, 140, 0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = textColor || '#fffaf0';
    ctx.font = 'bold 21px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(text || '').slice(0, 18), 170, 35);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }));
    sp.scale.set(4.35, 0.9, 1);
    return { sprite: sp, tex };
  }

  function formatRemaining(ms, isEn) {
    if (ms < 3600000) {
      const totalSec = Math.max(1, Math.ceil(ms / 1000));
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      return isEn ? `${m}m ${String(s).padStart(2, '0')}s` : `${m}分${String(s).padStart(2, '0')}秒`;
    }
    const hrs = Math.max(1, Math.ceil(ms / 3600000));
    const d = Math.floor(hrs / 24);
    const h = hrs % 24;
    if (d > 0) return isEn ? `${d}d ${h}h` : `${d}天${h}小时`;
    return isEn ? `${hrs}h` : `${hrs}小时`;
  }

  function mount(opts) {
    const THREE = opts && opts.THREE;
    const scene = opts && opts.scene;
    const camera = opts && opts.camera;
    const renderer = opts && opts.renderer;
    const mapId = opts && opts.mapId;
    const RPG = global.GHIBLI_RPG || {};
    const DATA = RPG.DATA || {};
    const I18N = RPG.I18N;
    const Store = RPG.PlayerStore;
    const EQUIP = global.GHIBLI_EQUIP;
    const cfg = RPG.WORLD_CONFIGS && RPG.WORLD_CONFIGS[mapId];

    if (!THREE || !scene || !camera || !Store || !cfg) {
      return null;
    }

    injectStyles();
    if (Store && typeof Store.markWorldVisited === 'function') {
      Store.markWorldVisited(mapId);
    }
    // Repair saves (older versions / imported JSON) where a mentor is recorded as complete but the
    // clue their final stage awards is missing — otherwise the world boss can stay sealed forever.
    if (Store && typeof Store.addClue === 'function' && typeof Store.getNpcProgress === 'function') {
      for (const npc of (cfg.npcs || [])) {
        if (!npc || !npc.id) continue;
        const stages = (Array.isArray(npc.stages) && npc.stages.length) ? npc.stages : [npc];
        if (!Store.getNpcProgress(npc.id, stages.length, mapId).done) continue;
        for (const st of stages.concat([npc])) {
          const clue = st && st.rewards && st.rewards.clue;
          if (clue && clue.id) Store.addClue(clue);
        }
      }
    }
    let currentLang = (opts.getLang && opts.getLang()) || (I18N && I18N.getLang()) || 'en';
    const rootGroup = new THREE.Group();
    rootGroup.name = 'WorldRpgEngine_' + mapId;
    scene.add(rootGroup);

    const getGroundY = typeof opts.getGroundY === 'function'
      ? opts.getGroundY
      : ((x, z) => 0);

    function getPlayerPoint() {
      // 1st person viewing a camera preset (game/world-view-options.js): the player has not moved.
      const viewHome = RPG.WorldViewOptions && typeof RPG.WorldViewOptions.getViewHome === 'function'
        ? RPG.WorldViewOptions.getViewHome() : null;
      if (viewHome) return viewHome;
      if (typeof opts.getPlayerPos === 'function') {
        const p = opts.getPlayerPos();
        if (p) return p;
      }
      // Worlds using WorldAvatarController.mountWorldAvatar expose the active character here.
      const wa = global.GHIBLI_RPG && global.GHIBLI_RPG.WorldAvatar;
      if (wa && typeof wa.isActive === 'function' && wa.isActive()) return wa.getPosition();
      return camera.position;
    }

    const NAV = RPG.NAV;
    const urlParams = new URLSearchParams(global.location ? global.location.search : '');
    const fromParam = urlParams.get('from') || '';
    const fromBattle = fromParam === 'battle';
    const fromDefeatOrFlee = fromParam === 'defeat' || fromParam === 'flee';
    const curPageFile = (NAV && NAV.getCurrentWorldFile && NAV.getCurrentWorldFile()) || cfg.pageFile;
    if (fromDefeatOrFlee) {
      NAV?.clearWorldPosition?.(curPageFile);
    } else if (NAV && NAV.shouldSkipLoadingScreen && NAV.shouldSkipLoadingScreen(curPageFile)) {
      const savedPos = NAV.consumeWorldPosition(curPageFile);
      if (savedPos && Number.isFinite(savedPos.x) && Number.isFinite(savedPos.z)) {
        camera.position.set(savedPos.x, savedPos.y, savedPos.z);
        // Lets WorldAvatarController.mountWorldAvatar put the character back on this spot.
        RPG.WorldResumePos = { x: savedPos.x, y: savedPos.y, z: savedPos.z, at: Date.now() };
      }
    }
    const spawnSafePos = (cfg.spawnPos && Number.isFinite(cfg.spawnPos.x) && Number.isFinite(cfg.spawnPos.z))
      ? cfg.spawnPos
      : null;
    const SPAWN_SAFE_RADIUS = Number.isFinite(Number(cfg.spawnSafeRadius)) ? Number(cfg.spawnSafeRadius) : 16;
    let battleGraceUntil = Date.now() + (fromDefeatOrFlee ? 9000 : (fromBattle ? 5500 : 3500));
    let isEnteringBattle = false;
    let npcCooldownTimer = null;

    function clearNpcTimer() {
      if (npcCooldownTimer) {
        clearInterval(npcCooldownTimer);
        npcCooldownTimer = null;
      }
    }

    const rayTargets = [];
    const worldColliders = Array.isArray(opts.colliders) ? opts.colliders : [];
    const dynamicCollidersOut = Array.isArray(opts.dynamicCollidersOut) ? opts.dynamicCollidersOut : null;
    const PHYSICS = global.GHIBLI_RPG && global.GHIBLI_RPG.PHYSICS;

    function resolveEntitySpot(x, z, radius = 0.85) {
      const gy0 = getGroundY(x, z);
      if (PHYSICS && typeof PHYSICS.resolveHorizontal === 'function' && worldColliders.length) {
        const res = PHYSICS.resolveHorizontal(x, z, worldColliders, { radius, y: gy0, height: 2.0 });
        return { x: res.x, y: getGroundY(res.x, res.z), z: res.z, moved: res.moved };
      }
      return { x, y: gy0, z, moved: false };
    }

    // 1) 3D Market Merchant Stall
    const merCfg = cfg.merchant;
    let merchantObj = null;
    if (merCfg) {
      const mGroup = new THREE.Group();
      const merSpot = resolveEntitySpot(merCfg.x, merCfg.z, 1.6);
      mGroup.position.set(merSpot.x, merSpot.y, merSpot.z);
      if (dynamicCollidersOut) {
        dynamicCollidersOut.push({
          shape: 'circle',
          x: merSpot.x,
          z: merSpot.z,
          radius: 1.35,
          minY: merSpot.y - 0.5,
          maxY: merSpot.y + 3.2
        });
      }

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.1, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x6e4a2e, roughness: 0.8 })
      );
      base.position.y = 0.55;
      base.castShadow = true;
      const awning = new THREE.Mesh(
        new THREE.ConeGeometry(2.5, 1.1, 4),
        new THREE.MeshStandardMaterial({ color: merCfg.roofColor || 0xc94b32, roughness: 0.6 })
      );
      awning.rotation.y = Math.PI / 4;
      awning.position.y = 2.9;
      const merBodyRoot = new THREE.Group();
      mGroup.add(merBodyRoot);
      let merchantVisualCtrl = null;
      const BeastVis = global.GHIBLI_RPG && global.GHIBLI_RPG.BeastVisuals;
      if (BeastVis && typeof BeastVis.buildNpcVisual === 'function') {
        const builtMer = BeastVis.buildNpcVisual(THREE, { appearance: merCfg.appearance || 'peach_merchant', coatColor: merCfg.accentColor, hatColor: merCfg.roofColor });
        merBodyRoot.add(builtMer.group);
        merchantVisualCtrl = builtMer;
      } else {
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.42, 1.25, 10),
          new THREE.MeshStandardMaterial({ color: merCfg.accentColor || 0xffd166, roughness: 0.5 })
        );
        body.position.set(0, 1.35, -0.2);
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0xffe0c4, roughness: 0.6 })
        );
        head.position.set(0, 2.15, -0.2);
        merBodyRoot.add(body, head);
      }
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(2.2, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 1.5;
      hitMesh.userData.wrpgType = 'merchant';

      const lbZh = makeSpriteLabel(THREE, `🏮 ${merCfg.name}`, 'rgba(130,42,24,0.88)', '#ffd875');
      const lbEn = makeSpriteLabel(THREE, `🏮 ${merCfg.nameEn}`, 'rgba(130,42,24,0.88)', '#ffd875');
      const labelSp = lbZh.sprite;
      labelSp.position.y = 3.9;
      mGroup.add(base, awning, hitMesh, labelSp);
      rootGroup.add(mGroup);
      rayTargets.push(hitMesh);
      merchantObj = { group: mGroup, labelSp, texZh: lbZh.tex, texEn: lbEn.tex, visualCtrl: merchantVisualCtrl };
    }

    // 2) 3D Quest NPCs with cached 3-stage label textures
    const npcInstances = [];
    const npcLabelCache = new Map();
    function getNpcBadgeTex(npc, statusKey, isEn) {
      const cacheKey = `${npc.id}|${statusKey}|${isEn ? 'en' : 'zh'}`;
      if (npcLabelCache.has(cacheKey)) return npcLabelCache.get(cacheKey);
      const nm = isEn ? (npc.nameEn || npc.name) : npc.name;
      let prefix = '💬';
      let bg = 'rgba(20,44,62,0.88)';
      let border = '#7ceeff';
      if (statusKey === 'quest_eye') {
        prefix = '👁️✨';
        bg = 'rgba(66,34,124,0.92)';
        border = '#a8e6ff';
      } else if (statusKey === 'quest_secret') {
        prefix = '🔮';
        bg = 'rgba(42,36,112,0.92)';
        border = '#d8b4fe';
      } else if (statusKey === 'done') {
        prefix = '✅';
        bg = 'rgba(24,68,44,0.88)';
        border = '#8cf5b8';
      } else if (statusKey.startsWith('cd_')) {
        prefix = `⏳ ${statusKey.slice(3)}`;
        bg = 'rgba(74,52,22,0.9)';
        border = '#ffd875';
      } else if (statusKey.startsWith('st_')) {
        prefix = `💬 ${statusKey.slice(3)}`;
      }
      const res = makeSpriteLabel(THREE, `${prefix} ${nm}`, bg, border);
      npcLabelCache.set(cacheKey, res.tex);
      return res.tex;
    }

    const GlbLoader = global.GHIBLI_RPG && global.GHIBLI_RPG.GlbModelLoader;
    const BeastVisuals = global.GHIBLI_RPG && global.GHIBLI_RPG.BeastVisuals;

    for (const npc of (cfg.npcs || [])) {
      const g = new THREE.Group();
      const npcSpot = resolveEntitySpot(npc.x, npc.z, 0.95);
      if (npcSpot.moved) {
        npc.x = Number(npcSpot.x.toFixed(2));
        npc.z = Number(npcSpot.z.toFixed(2));
      }
      const npcY = Number.isFinite(npc.fixedY) ? npc.fixedY : npcSpot.y;
      g.position.set(npcSpot.x, npcY, npcSpot.z);
      if (dynamicCollidersOut) {
        dynamicCollidersOut.push({
          shape: 'circle',
          x: npcSpot.x,
          z: npcSpot.z,
          radius: 0.52,
          minY: npcY - 0.5,
          maxY: npcY + 2.3
        });
      }

      const visualRoot = new THREE.Group();
      if (Number.isFinite(npc.yaw)) visualRoot.rotation.y = npc.yaw;
      g.add(visualRoot);
      let visualCtrl = null;
      if (BeastVisuals && typeof BeastVisuals.buildNpcVisual === 'function') {
        const built = BeastVisuals.buildNpcVisual(THREE, npc);
        visualRoot.add(built.group);
        visualCtrl = built;
      } else {
        const cloak = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 1.5, 12),
          new THREE.MeshStandardMaterial({ color: npc.coatColor || 0x4b9c6e, roughness: 0.65 })
        );
        cloak.position.y = 0.78;
        cloak.castShadow = true;
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 12, 10),
          new THREE.MeshStandardMaterial({ color: 0xfee0c6, roughness: 0.55 })
        );
        head.position.y = 1.72;
        const hat = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, 0.35, 10),
          new THREE.MeshStandardMaterial({ color: npc.hatColor || 0xffe484, roughness: 0.5 })
        );
        hat.position.y = 2.08;
        visualRoot.add(cloak, head, hat);
      }

      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(1.5, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = 1.25;
      hit.userData.wrpgType = 'npc';
      hit.userData.npcId = npc.id;

      const initTex = getNpcBadgeTex(npc, 'init', currentLang === 'en');
      const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: initTex, transparent: true, depthTest: true }));
      tag.scale.set(4.35, 0.9, 1);
      tag.position.y = 2.92;
      g.add(hit, tag);
      rootGroup.add(g);
      rayTargets.push(hit);

      const npcRec = { def: npc, group: g, tag, visualRoot, visualCtrl, glbCtrl: null };
      npcInstances.push(npcRec);

      if (GlbLoader && typeof GlbLoader.tryLoadNpcGlb === 'function') {
        GlbLoader.tryLoadNpcGlb(THREE, npc).then((glbInst) => {
          if (!glbInst) return;
          for (const ch of visualRoot.children.slice()) {
            visualRoot.remove(ch);
          }
          visualRoot.add(glbInst.root);
          npcRec.glbCtrl = glbInst;
        }).catch(() => {});
      }
    }

    // 3) 3D Collectible Herbs
    const herbInstances = [];
    const herbLastGathered = {};
    function getHerbSpotKey(spot) {
      return `${mapId}:${spot.id}`;
    }
    function getHerbCooldownMs(spot) {
      return Math.max(1000, Number(spot && spot.cooldownMs) || 45000);
    }
    function isHerbCooling(spot, now = Date.now()) {
      if (Store && typeof Store.isHerbOnCooldown === 'function') {
        return Store.isHerbOnCooldown(getHerbSpotKey(spot));
      }
      return (now - (herbLastGathered[spot.id] || 0)) < getHerbCooldownMs(spot);
    }
    for (const spot of (cfg.herbs || [])) {
      const itemDef = (DATA.ITEMS && DATA.ITEMS[spot.itemId]) || { id: spot.itemId, name: spot.itemId, nameEn: spot.itemId, icon: '🌿' };
      const g = new THREE.Group();
      const hSpot = resolveEntitySpot(spot.x, spot.z, 0.75);
      g.position.set(hSpot.x, hSpot.y, hSpot.z);
      const glow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.65, 0.14, 16),
        new THREE.MeshBasicMaterial({ color: 0x7effb2, transparent: true, opacity: 0.45 })
      );
      glow.position.y = 0.08;
      const stem = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.68, 7),
        new THREE.MeshStandardMaterial({ color: 0x3ec478, emissive: 0x1e6b42, emissiveIntensity: 0.45 })
      );
      stem.position.y = 0.45;
      const bloom = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({ color: cfg.accentColor || 0xffe484, emissive: cfg.accentColor || 0xffe484, emissiveIntensity: 0.65 })
      );
      bloom.position.y = 0.92;
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = 0.6;
      hit.userData.wrpgType = 'herb';
      hit.userData.herbId = spot.id;
      g.add(glow, stem, bloom, hit);
      g.visible = !isHerbCooling(spot);
      rootGroup.add(g);
      rayTargets.push(hit);
      herbInstances.push({ spot, itemDef, group: g, bloom });
    }

    // 4) 3D Regional Normal Monsters & World Boss
    const beastInstances = [];
    function spawnBeastVisual(spawnCfg, isBoss) {
      const def = (DATA.BEASTS && DATA.BEASTS[spawnCfg.beastId]) || { id: spawnCfg.beastId, name: spawnCfg.beastId, nameEn: spawnCfg.beastId, maxHp: 150, scale: 1.0, bodyColor: 0x8b4433, accentColor: 0xffd56b };
      const g = new THREE.Group();
      const visualRoot = new THREE.Group();
      g.add(visualRoot);

      let visualCtrl = null;
      if (BeastVisuals && typeof BeastVisuals.buildBeastVisual === 'function') {
        visualCtrl = BeastVisuals.buildBeastVisual(THREE, def, isBoss);
        visualRoot.add(visualCtrl.group);
      } else {
        const matBody = new THREE.MeshStandardMaterial({
          color: def.bodyColor || 0x7a4b38,
          emissive: def.emissiveColor ? new THREE.Color(def.emissiveColor) : new THREE.Color(0x000000),
          emissiveIntensity: def.emissiveColor ? 0.38 : 0.0,
          roughness: 0.48
        });
        const body = new THREE.Mesh(new THREE.DodecahedronGeometry(isBoss ? 1.1 : 0.72, 0), matBody);
        body.position.y = isBoss ? 1.65 : 0.9;
        body.castShadow = true;
        visualRoot.add(body);
      }

      const isCelestialPatrol = !isBoss && (def.id === 'cloud_guard' || def.id === 'jade_crane');
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(
          isBoss ? 1.9 : (isCelestialPatrol ? 1.45 : 1.1),
          isBoss ? 2.2 : (isCelestialPatrol ? 1.85 : 1.35),
          24
        ),
        new THREE.MeshBasicMaterial({
          color: isBoss ? 0xb978ff : (isCelestialPatrol ? 0xff3b2f : 0xff6247),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: isCelestialPatrol ? 0.8 : 0.55
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(isBoss ? 2.5 : (isCelestialPatrol ? 2.1 : 1.6), 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = isBoss ? 1.7 : (isCelestialPatrol ? 1.65 : 1.05);
      hit.userData.wrpgType = isBoss ? 'boss' : 'beast';
      hit.userData.instanceId = spawnCfg.instanceId;

      const lblZh = makeSpriteLabel(THREE, `${isBoss ? '👑 ' : '⚔️ '}${def.name}`, isBoss ? 'rgba(66,26,112,0.9)' : 'rgba(92,24,24,0.88)', isBoss ? '#ffd86b' : '#ff9c82');
      const lblEn = makeSpriteLabel(THREE, `${isBoss ? '👑 ' : '⚔️ '}${def.nameEn}`, isBoss ? 'rgba(66,26,112,0.9)' : 'rgba(92,24,24,0.88)', isBoss ? '#ffd86b' : '#ff9c82');
      const tag = lblZh.sprite;
      tag.position.y = isBoss ? 4.35 : (isCelestialPatrol ? 4.05 : 2.75);
      if (isCelestialPatrol) tag.scale.multiplyScalar(1.18);
      g.add(ring, hit, tag);
      rootGroup.add(g);
      rayTargets.push(hit);

      const rec = {
        spawn: spawnCfg,
        def,
        isBoss,
        group: g,
        visualRoot,
        visualCtrl,
        glbCtrl: null,
        ring,
        tag,
        texZh: lblZh.tex,
        texEn: lblEn.tex,
        angle: Math.random() * Math.PI * 2
      };

      if (GlbLoader && typeof GlbLoader.tryLoadBeastGlb === 'function') {
        GlbLoader.tryLoadBeastGlb(THREE, def).then((glbInst) => {
          if (!glbInst) return;
          for (const ch of visualRoot.children.slice()) {
            visualRoot.remove(ch);
          }
          visualRoot.add(glbInst.root);
          rec.glbCtrl = glbInst;
        }).catch(() => {});
      }

      return rec;
    }

    for (const sp of (cfg.beasts || [])) {
      beastInstances.push(spawnBeastVisual(sp, false));
    }
    // The world boss guards the Time Portal it seals: with opts.bossPortal = { x, z, yaw, y?, scale? }
    // it stands just in front of the arch (on the side you walk up from) instead of a fixed map spot.
    function bossSpawnAtPortal(bossCfg, portal) {
      if (!bossCfg || !portal || !Number.isFinite(portal.x) || !Number.isFinite(portal.z)) return bossCfg;
      const yaw = Number(portal.yaw) || 0;
      const nx = Math.sin(yaw);
      const nz = Math.cos(yaw);
      const maxDist = 4 + 4 * (Number(portal.scale) || 1);
      const baseY = Number.isFinite(portal.y) ? portal.y : getGroundY(portal.x, portal.z);
      let best = null;
      for (const side of [1, -1]) {
        // Step in from maxDist until the ground is level with the arch, so the boss stands on the
        // portal's own terrace / plinth rather than down a slope beside it.
        for (let d = maxDist; d >= 3; d -= 0.5) {
          const x = portal.x + nx * d * side;
          const z = portal.z + nz * d * side;
          const drop = Math.abs(getGroundY(x, z, baseY) - baseY);
          // Level ground first, then the farther (more visible) spot, then the side facing the map centre.
          const score = (drop > 0.8 ? 100 + drop * 4 : 0) - d * 0.5 + Math.hypot(x, z) * 0.01;
          if (!best || score < best.score) best = { x, z, score };
        }
      }
      return Object.assign({}, bossCfg, {
        x: best.x,
        z: best.z,
        fixedY: Number.isFinite(portal.y) ? portal.y : undefined,
        patrolRadius: Math.min(bossCfg.patrolRadius || 3, 1.4),
        facePortalYaw: Math.atan2(portal.x - best.x, portal.z - best.z),
        locationHint: '时空隧道前',
        locationHintEn: 'In front of the Time Portal'
      });
    }
    const bossCfg = bossSpawnAtPortal(cfg.boss, opts.bossPortal);
    const bossInstance = bossCfg ? spawnBeastVisual(bossCfg, true) : null;
    if (bossInstance) {
      bossInstance.group.visible = false;
    }
    const useBunkerFinalePortal = Boolean(cfg.finaleBoss && cfg.finaleBoss.useBunkerPortal);
    const finaleBossInstance = (cfg.finaleBoss && !useBunkerFinalePortal) ? spawnBeastVisual(cfg.finaleBoss, true) : null;
    if (finaleBossInstance) {
      finaleBossInstance.group.visible = false;
    }

    // 5) HUD DOM Elements (skip top bar if host scene supplies unified customHudBar)
    if (!opts.customHudBar) {
      const hudBar = document.createElement('div');
      hudBar.className = 'wrpg-hud-bar hud-layer';
      hudBar.innerHTML = `
        <a class="wrpg-pill" id="wrpg-lnk-equip" href="equipment.html">🛡️ Equip</a>
        <button type="button" class="wrpg-pill merchant" id="wrpg-btn-merchant">🏮 Market</button>
        <a class="wrpg-pill" id="wrpg-lnk-bag" href="backpack.html">🎒 Bag</a>
        <a class="wrpg-pill" id="wrpg-lnk-map" href="index.html">🌍 Map</a>
        <button type="button" class="wrpg-pill" id="wrpg-btn-story">📖 Story</button>
      `;
      document.body.appendChild(hudBar);
      const saveEngPos = () => {
        const p = getPlayerPoint();
        if (NAV && typeof NAV.saveWorldPosition === 'function' && p) {
          NAV.saveWorldPosition(curPageFile, { x: p.x, y: p.y, z: p.z, tx: p.x, ty: p.y + 1.4, tz: p.z, graceMs: 0 });
        }
      };
      hudBar.querySelector('#wrpg-lnk-equip')?.addEventListener('click', saveEngPos);
      hudBar.querySelector('#wrpg-lnk-bag')?.addEventListener('click', saveEngPos);
      hudBar.querySelector('#wrpg-lnk-map')?.addEventListener('click', saveEngPos);
    }

    const radarEl = document.createElement('div');
    radarEl.className = 'wrpg-radar hud-layer';
    if (Number.isFinite(opts.radarBottomOffset)) {
      radarEl.style.bottom = `${opts.radarBottomOffset}px`;
    }
    document.body.appendChild(radarEl);

    const toastEl = document.createElement('div');
    toastEl.className = 'wrpg-toast';
    document.body.appendChild(toastEl);

    const modalBg = document.createElement('div');
    modalBg.className = 'wrpg-modal-bg';
    modalBg.innerHTML = `<div class="wrpg-modal-card" id="wrpg-modal-card"></div>`;
    document.body.appendChild(modalBg);

    let activeWrpgMiniGame = null;
    function destroyWrpgMiniGame() {
      if (activeWrpgMiniGame && typeof activeWrpgMiniGame.destroy === 'function') {
        try { activeWrpgMiniGame.destroy(); } catch (_) {}
      }
      activeWrpgMiniGame = null;
    }

    function closeModal() {
      clearNpcTimer();
      destroyWrpgMiniGame();
      modalBg.classList.remove('active');
    }

    modalBg.addEventListener('click', (e) => {
      if (e.target === modalBg) closeModal();
    });

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('visible');
      clearTimeout(toastEl._t);
      toastEl._t = setTimeout(() => toastEl.classList.remove('visible'), 3200);
    }

    // 6) Unified Portal Boss-Seal Rules (1 clear = 3 days / 3 clears = permanent, or 1/1 for Van Gogh / Unit Zero)
    function getNpcTrialProgress() {
      const npcList = Array.isArray(cfg.npcs) ? cfg.npcs : [];
      const extraIds = mapId === 'oriental-cyberpunk-world' ? ['npc_hyd_mo'] : [];
      const seenIds = new Set();
      let doneCount = 0;
      let totalCount = 0;
      for (let i = 0; i < npcList.length; i++) {
        const n = npcList[i];
        if (!n || !n.id || seenIds.has(n.id)) continue;
        seenIds.add(n.id);
        totalCount++;
        // Same stage count and store API as the NPC dialog and the bag's mentor list
        // (this used to call a non-existent Store.getNpcStageProgress, so it always counted 0).
        const total = getNpcStages(n).length;
        const prog = typeof Store.getNpcProgress === 'function'
          ? Store.getNpcProgress(n.id, total, mapId)
          : { done: Boolean(Store.getState().completedNpcs?.[n.id]) };
        if (prog.done) doneCount++;
      }
      for (const extraId of extraIds) {
        if (!extraId || seenIds.has(extraId)) continue;
        seenIds.add(extraId);
        totalCount++;
        const done = typeof Store.isNpcDone === 'function'
          ? Store.isNpcDone(extraId)
          : Boolean(Store.getState().completedNpcs?.[extraId]);
        if (done) doneCount++;
      }
      return { doneCount, totalCount, allDone: totalCount === 0 || doneCount >= totalCount, allNpcIds: Array.from(seenIds) };
    }

    function getPortalRecord() {
      const npcProg = getNpcTrialProgress();
      if (!cfg.boss) {
        return {
          count: 0, portalPermanentClears: 3, portalOpen: true, permanentUnlocked: true, remainingMs: Infinity,
          cluesReady: true, clues: { collected: 0, total: 0, allCollected: true },
          npcsReady: true, doneNpcsCount: npcProg.doneCount, totalNpcsCount: npcProg.totalCount,
          canChallenge: false
        };
      }
      const bDef = (DATA.BEASTS && cfg.boss.beastId) ? DATA.BEASTS[cfg.boss.beastId] : null;
      const maxC = (bDef && bDef.maxClears) || 3;
      const permC = (bDef && bDef.portalPermanentClears) || maxC || 3;
      const reqClues = cfg.boss.requiresClues !== undefined
        ? Boolean(cfg.boss.requiresClues)
        : (Array.isArray(cfg.clueIds) && cfg.clueIds.length > 0);
      const reqNpcs = Boolean(cfg.boss.requiresAllNpcs || npcProg.totalCount > 0);
      const base = (typeof Store.getBossClearRecord === 'function')
        ? Store.getBossClearRecord(cfg.boss.instanceId, {
            maxClears: maxC,
            portalPermanentClears: permC,
            requiresClues: reqClues,
            requiredClueIds: cfg.clueIds || [],
            requiresNpcs: reqNpcs,
            requiredNpcIds: npcProg.allNpcIds
          })
        : { count: 0, maxClears: maxC, portalPermanentClears: permC, portalOpen: false, permanentUnlocked: false, remainingMs: 0, cluesReady: !reqClues, clues: { collected: 0, total: (cfg.clueIds || []).length, allCollected: !reqClues }, canChallenge: !reqClues };
      const npcsReady = !reqNpcs || npcProg.allDone;
      let customReady = true;
      if (cfg.boss.requiresCustomCheck === 'cyberAlarmTriggered') {
        const cs = Store.getCyberStory ? Store.getCyberStory() : {};
        customReady = Boolean(cs.alarmTriggered);
      } else if (cfg.boss.requiresCustomCheck === 'crystalChakrasLit') {
        const crs = Store.getCrystalStory ? Store.getCrystalStory() : {};
        customReady = Boolean(crs.allChakrasLit || (crs.litChakras || 0) >= 7);
      }
      const prereqsReady = Boolean(base.cluesReady && npcsReady && customReady && !base.needDragonCandyExplore && !base.needCrystalChakras);
      return Object.assign({}, base, {
        npcsReady,
        customReady,
        prereqsReady,
        doneNpcsCount: npcProg.doneCount,
        totalNpcsCount: npcProg.totalCount,
        portalOpen: Boolean(base.portalOpen && prereqsReady),
        permanentUnlocked: Boolean(base.permanentUnlocked && prereqsReady),
        remainingMs: prereqsReady ? base.remainingMs : 0,
        canChallenge: Boolean(base.canChallenge && prereqsReady)
      });
    }

    function getFinaleRecord() {
      if (!cfg.finaleBoss) return null;
      const reqId = cfg.finaleBoss.requiresBossClear;
      const prereqRec = (reqId && typeof Store.getBossClearRecord === 'function')
        ? Store.getBossClearRecord(reqId, { maxClears: 99, portalPermanentClears: 3, requiresClues: false })
        : { count: 1 };
      const unlocked = !reqId || (prereqRec.count || 0) >= 1;
      const fRec = typeof Store.getBossClearRecord === 'function'
        ? Store.getBossClearRecord(cfg.finaleBoss.instanceId, { maxClears: 99, portalPermanentClears: 3, requiresClues: false })
        : { count: 0, portalPermanentClears: 3, portalOpen: false, permanentUnlocked: false, remainingMs: 0, canChallenge: true };
      return Object.assign({}, fRec, {
        unlocked,
        canChallenge: unlocked && Boolean(fRec.canChallenge)
      });
    }

    function isPortalUnlocked() {
      return Boolean(getPortalRecord().portalOpen);
    }

    function getPortalTooltipText(openLabelZh, openLabelEn) {
      const isEn = currentLang === 'en';
      const rec = getPortalRecord();
      if (!cfg.boss) {
        return isEn ? (openLabelEn || '❀ Click to Enter Time Portal') : (openLabelZh || '❀ 单击穿越时空隧道');
      }
      const permC = rec.portalPermanentClears || 3;
      const bossName = bossInstance ? (isEn ? bossInstance.def.nameEn : bossInstance.def.name) : 'Boss';
      if (!rec.cluesReady || !rec.npcsReady) {
        return isEn
          ? `🪨 Dormant Arch · Clues ${rec.clues.collected}/${rec.clues.total} · Mentors ${rec.doneNpcsCount}/${rec.totalNpcsCount}`
          : `🪨 石门未激活 · 情报 ${rec.clues.collected}/${rec.clues.total} · 导师试炼 ${rec.doneNpcsCount}/${rec.totalNpcsCount}`;
      }
      if (rec.needCrystalChakras || rec.lockReason === 'need_crystal_chakras') {
        return isEn
          ? `💎 Light All 7 Chakras at Central Crystal Pillar (${rec.crystalChakrasLit || 0}/7) to Awaken Boss`
          : `💎 需点亮中央水晶柱 7 脉轮 (${rec.crystalChakrasLit || 0}/7) 方可唤醒大Boss`;
      }
      if (rec.needMarsElder || rec.lockReason === 'need_mars_elder') {
        return isEn
          ? '👁️‍🗨️ Speak with Martian Light Elder · Xinglan to open Spirit Sight & the Crystal Portal'
          : '👁️‍🗨️ 请找「火星光体长老 · 星澜」开启灵视之眼与水晶隧道';
      }
      if (rec.needDragonCandyExplore || rec.lockReason === 'need_dragon_candy_explore') {
        return isEn
          ? '🍬 Enter the golden Candy-Choco portal left of the Castle & talk with its NPC to unseal Grand Dragon Overlord!'
          : '🍬 请先穿过城堡左侧金色「糖巧世界」隧道与向导 NPC 对话，方可解封驯龙大Boss！';
      }
      if (rec.needVanGoghMuseDialogue || rec.lockReason === 'need_vangogh_muse_dialogue') {
        return isEn
          ? '🌻 Listen to Starlight Muse’s post-battle awakening dialogue to unseal Qingming Scroll!'
          : '🌻 请先查看「星月画灵」战后启迪对话，即可开启清明上河图时空隧道！';
      }
      if (rec.permanentUnlocked) {
        return isEn
          ? `${openLabelEn || '❀ Enter Time Portal'} (✨ Permanent ${permC}/${permC})`
          : `${openLabelZh || '❀ 单击穿越时空隧道'}（✨ 已永久开放 ${permC}/${permC}）`;
      }
      if (rec.portalOpen) {
        const rem = formatRemaining(rec.remainingMs, isEn);
        return isEn
          ? `${openLabelEn || '❀ Enter Time Portal'} (${rec.count}/${permC} · ${rem} left)`
          : `${openLabelZh || '❀ 单击穿越时空隧道'}（${rec.count}/${permC} · 剩余${rem}）`;
      }
      return isEn
        ? `🔒 Portal Sealed (${rec.count}/${permC}) · Defeat ${bossName} (${permC === 1 ? '1 clear = permanent' : `1 clear = 3 days, ${permC} clears = permanent`})`
        : `🔒 时空隧道已封印 (${rec.count}/${permC}) · 击败「${bossName}」${permC === 1 ? '1 次即永久开放' : `开放3天（${permC}次永久开放）`}`;
    }

    let lastPortalWarnAt = 0;
    function tryWarpPortal(warpFn) {
      if (isPortalUnlocked()) {
        if (typeof warpFn === 'function') warpFn();
        return true;
      }
      const now = Date.now();
      if (now - lastPortalWarnAt > 2200) {
        lastPortalWarnAt = now;
        const isEn = currentLang === 'en';
        const rec = getPortalRecord();
        const permC = rec.portalPermanentClears || 3;
        const bossName = bossInstance ? (isEn ? bossInstance.def.nameEn : bossInstance.def.name) : 'Boss';
        if (!rec.cluesReady || !rec.npcsReady) {
          showToast(isEn
            ? `🪨 Portal Dormant (Clues ${rec.clues.collected}/${rec.clues.total}, Mentors ${rec.doneNpcsCount}/${rec.totalNpcsCount})! Complete all clues & mentor trials first.`
            : `🪨 时空隧道未激活（情报 ${rec.clues.collected}/${rec.clues.total} · 导师试炼 ${rec.doneNpcsCount}/${rec.totalNpcsCount}）！请先集齐本世界所有情报并完成全部导师试炼。`);
        } else if (rec.needCrystalChakras || rec.lockReason === 'need_crystal_chakras') {
          showToast(isEn
            ? `💎 Light all 7 Chakras at the Central Crystal Pillar (4, 22) first (${rec.crystalChakrasLit || 0}/7 · 1 chakra per day)!`
            : `💎 请先点击广场中央水晶柱 (4, 22) 用呼吸法点亮全部 7 个脉轮（当前 ${rec.crystalChakrasLit || 0}/7 · 每日 1 轮）！`);
        } else if (rec.needMarsElder || rec.lockReason === 'need_mars_elder') {
          showToast(isEn
            ? '👁️‍🗨️ Speak with Martian Light Elder · Xinglan (-10, 16) to open Spirit Sight & the Crystal Time Portal!'
            : '👁️‍🗨️ 请先寻找「火星光体长老 · 星澜 (-10, 16)」开启灵视之眼与七彩水晶时空隧道！');
        } else if (rec.needDragonCandyExplore || rec.lockReason === 'need_dragon_candy_explore') {
          showToast(isEn
            ? '🍬 Enter the golden Candy-Choco tunnel between Quartermaster & Ignis and speak with its NPC first to awaken Grand Dragon Overlord!'
            : '🍬 请先穿过军需官与炎翼教官之间的金色「糖巧世界」隧道并与向导 NPC 对话，即可唤醒驯龙大Boss！');
        } else if (rec.needVanGoghMuseDialogue || rec.lockReason === 'need_vangogh_muse_dialogue') {
          showToast(isEn
            ? '🌻 Open Starlight Muse’s post-battle enlightenment dialogue (bottom-right button) to open Qingming Scroll!'
            : '🌻 请先点击右下角「星月画灵 · 战后启迪对话」完成启迪，即可开启清明上河图隧道！');
        } else {
          showToast(isEn
            ? `🔒 Portal Sealed (${rec.count}/${permC})! Defeat ${bossName} (${permC === 1 ? '1 clear = permanent' : `${permC} clears = permanent`}).`
            : `🔒 时空隧道已封印 (${rec.count}/${permC})！击败「${bossName}」${permC === 1 ? '1 次即永久开放。' : `开放 3 天（通关 ${permC} 次永久开放）。`}`);
        }
      }
      return false;
    }

    function launchBattle(beastId, instanceId, isBoss, forcedBattleId) {
      if (isEnteringBattle) return;
      const isFinaleTarget = Boolean(cfg.finaleBoss && instanceId === cfg.finaleBoss.instanceId);
      if (isBoss) {
        const pRec = isFinaleTarget ? getFinaleRecord() : getPortalRecord();
        if (isFinaleTarget && pRec && !pRec.unlocked) {
          const isEn = currentLang === 'en';
          showToast(isEn
            ? '☁️ Clear Celestial Palace Guardian (Lv.100) first to unlock the Bunker Trio Finale!'
            : '☁️ 需先通关「九霄天庭 · 穹霄神使 (Lv.100)」，方可开启重返赛博终局三巨头之战！');
          return;
        }
        if (pRec && !pRec.canChallenge) {
          const isEn = currentLang === 'en';
          if (pRec.lockReason === 'pass_active') {
            const remStr = formatRemaining(pRec.remainingMs, isEn);
            showToast(isEn
              ? `⏳ Time Portal open (${remStr} left) — World Boss will respawn after the 3-day pass expires.`
              : `⏳ 时空隧道开放期免战中（剩余 ${remStr}），3 天有效期内大Boss不会重现。`);
          } else if (pRec.lockReason === 'max_clears') {
            showToast(isEn
              ? `✨ All ${pRec.portalPermanentClears}/${pRec.portalPermanentClears} clears achieved! The Time Portal is permanently open.`
              : `✨ 已圆满通关 (${pRec.count}/${pRec.portalPermanentClears})，时空隧道永久开放，无需再次挑战大Boss。`);
          } else if (pRec.lockReason === 'need_crystal_chakras') {
            showToast(isEn
              ? `💎 Central Crystal Pillar Chakras: ${pRec.crystalChakrasLit || 0}/7 lit. Complete 1 chakra per day to summon ${bossName}!`
              : `💎 广场中央水晶柱七脉轮仅点亮 ${pRec.crystalChakrasLit || 0}/7！需点亮全部 7 轮并完成 4 位导师试炼，大Boss 才会现身！`);
          } else if (pRec.lockReason === 'need_dragon_candy_explore') {
            showToast(isEn
              ? '🍬 Visit the golden Candy-Choco World tunnel between Quartermaster & Ignis and speak with its NPC first!'
              : '🍬 请先进入军需官与炎翼教官之间的金色「糖巧世界」隧道，与向导 NPC 对话后再返回迎战大Boss！');
          } else {
            const clueProg = Store.getClueProgress ? Store.getClueProgress(cfg.clueIds) : { collected: 0, total: (cfg.clueIds || []).length };
            showToast(isEn
              ? `📜 Clues Required (${clueProg.collected}/${clueProg.total})! Complete all ${clueProg.total} mentor trials first.`
              : `📜 需先集齐本世界情报 (${clueProg.collected}/${clueProg.total})！请先找导师完成试炼。`);
          }
          return;
        }
      }
      isEnteringBattle = true;
      const pPos = getPlayerPoint();
      if (NAV && typeof NAV.saveWorldPosition === 'function' && pPos) {
        NAV.saveWorldPosition(curPageFile, { x: pPos.x, y: pPos.y, z: pPos.z, tx: pPos.x, ty: pPos.y + 1.4, tz: pPos.z, graceMs: 7000 });
      }
      const room = (Store.getState().roomCode || 'wind-valley');
      const qs = new URLSearchParams({
        beast: beastId,
        instance: instanceId,
        return: cfg.pageFile,
        room,
        lang: currentLang
      });
      if (isBoss && !isFinaleTarget && cfg.clueIds && cfg.clueIds.length) {
        qs.set('clues', cfg.clueIds.join(','));
      }
      if (isBoss) qs.set('coop', '1');
      if (forcedBattleId) qs.set('battle', String(forcedBattleId));
      const battlePage = (NAV && typeof NAV.getBattlePage === 'function')
        ? NAV.getBattlePage(cfg.pageFile || mapId, { beastId, instanceId, isBoss, isFinale: isFinaleTarget })
        : 'battles/battle-ghibli.html';
      global.location.href = battlePage + '?' + qs.toString();
    }

    function getNpcStages(npc) {
      if (Array.isArray(npc.stages) && npc.stages.length > 0) return npc.stages;
      return [{
        title: '试炼',
        titleEn: 'Trial',
        q: npc.question,
        qEn: npc.questionEn,
        options: npc.options || [],
        correctIndex: npc.correctIndex || 0,
        explain: npc.explain,
        explainEn: npc.explainEn,
        cooldownMs: 0,
        stageReward: { gold: 0, xp: 0 }
      }];
    }

    function openNpcModal(npc, practiceModeOpt = false, reviewIdxOpt = 0, optsExtra = {}) {
      clearNpcTimer();
      destroyWrpgMiniGame();
      const NPCM = global.GHIBLI_RPG && global.GHIBLI_RPG.NpcManager;
      if (NPCM && typeof NPCM.isWorldEnabled === 'function' && NPCM.isWorldEnabled(mapId)) {
        NPCM.openWorldNpcDialogue({
          mapId,
          npc,
          cfg,
          bossCfg: bossCfg || null,
          bossInstance,
          practiceMode: Boolean(practiceModeOpt),
          reviewIdx: reviewIdxOpt,
          getLang: () => currentLang,
          refreshHud,
          showToast,
          launchBattle
        });
        return;
      }
      const stagesList = getNpcStages(npc);
      const totalStages = stagesList.length;
      const prog = Store.getNpcProgress
        ? Store.getNpcProgress(npc.id, totalStages, mapId)
        : { stage: 0, totalStages, done: Boolean(Store.getState().completedNpcs?.[npc.id]), onCooldown: false, remainingCooldownMs: 0, mistakes: 0 };

      let practiceMode = Boolean(practiceModeOpt);
      let reviewIdx = Math.max(0, Math.min(totalStages - 1, Number(reviewIdxOpt) || 0));
      const isEn = currentLang === 'en';
      const card = document.getElementById('wrpg-modal-card');
      const npcName = isEn ? (npc.nameEn || npc.name) : npc.name;
      const npcRole = isEn ? (npc.roleEn || npc.role) : npc.role;

      const stepperHtml = `
        <div class="wrpg-stepper">
          ${stagesList.map((stObj, i) => {
            const cleared = prog.done || i < prog.stage;
            const isCurr = !prog.done && i === prog.stage && !prog.onCooldown;
            const label = (isEn ? stObj.titleEn : stObj.title) || (isEn ? `Stage ${i + 1}` : `第 ${i + 1} 阶`);
            const cls = cleared ? 'done' : (isCurr ? 'current' : '');
            return `<span class="wrpg-step-pill ${cls}">${cleared ? '✅ ' : (isCurr ? '✦ ' : '')}${label}</span>`;
          }).join('')}
        </div>
      `;

      const headerHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <strong style="font-size:16px;">💬 ${npcName}</strong>
          <button type="button" id="wrpg-modal-close" style="border:0;background:#e8d8b8;padding:4px 10px;border-radius:8px;cursor:pointer;font-weight:700;">✕</button>
        </div>
        <div style="font-size:12px;color:#786044;margin-bottom:8px;">${npcRole}</div>
        ${stepperHtml}
      `;

      modalBg.classList.add('active');

      const GUIDE = global.GHIBLI_RPG && global.GHIBLI_RPG.GUIDE;
      const bossDefObj = (cfg.boss && DATA.BEASTS) ? DATA.BEASTS[cfg.boss.beastId] : null;
      const getNextGuideHtml = (fromNpc) => {
        if (!GUIDE || typeof GUIDE.resolveNextGuide !== 'function') return '';
        const info = GUIDE.resolveNextGuide({
          mapId,
          npcs: cfg.npcs || [],
          spawnPos: cfg.spawnPos,
          currentNpc: fromNpc,
          fromPos: fromNpc,
          store: Store,
          boss: bossCfg || null,
          bossDef: bossDefObj
        });
        return GUIDE.renderGuideCardHtml(info, isEn);
      };

      // Case 1: Completed and not reviewing
      if (prog.done && !practiceMode) {
        const nextGuideHtml = getNextGuideHtml(npc);
        const CS = global.GHIBLI_RPG && global.GHIBLI_RPG.CyberStory;
        const csActionHtml = (CS && typeof CS.renderNpcDoneExtraHtml === 'function')
          ? CS.renderNpcDoneExtraHtml(npc, currentLang)
          : '';
        const MG = global.GHIBLI_RPG && global.GHIBLI_RPG.MiniGames;
        const npcMgSpec = (MG && typeof MG.getNpcMinigame === 'function') ? MG.getNpcMinigame(npc.id) : null;
        card.innerHTML = `
          ${headerHtml}
          <div style="padding:12px 14px;border-radius:12px;background:#e6f6ec;border:1px solid rgba(46,140,86,0.38);color:#1d643c;font-weight:700;font-size:13.5px;line-height:1.55;">
            ✅ ${isEn
              ? `All ${totalStages} trial stages completed! Your Clue is safely logged in your Backpack.`
              : `已完成全部 ${totalStages} 阶渐进试炼！本位导师的世界情报已收入背包。`}
          </div>
          ${csActionHtml}
          ${nextGuideHtml}
          <div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end;flex-wrap:wrap;">
            ${npcMgSpec ? `<button type="button" class="wrpg-action-btn" id="wrpg-mg-replay">${npcMgSpec.icon || '🎮'} ${isEn ? 'Play Mini-Game' : '再玩益智挑战'}</button>` : ''}
            <button type="button" class="wrpg-action-btn primary" id="wrpg-review-btn">${isEn ? '🔄 Review Stages' : '🔄 重温试炼'}</button>
          </div>
        `;
        card.querySelector('#wrpg-modal-close').onclick = closeModal;
        card.querySelector('#wrpg-review-btn').onclick = () => openNpcModal(npc, true, 0);
        const mgReplayBtn = card.querySelector('#wrpg-mg-replay');
        if (mgReplayBtn && npcMgSpec) {
          mgReplayBtn.onclick = () => openNpcModal(npc, true, npcMgSpec.stageIndex);
        }
        if (CS && typeof CS.bindNpcDoneExtra === 'function') {
          CS.bindNpcDoneExtra(card, npc, { lang: currentLang, closeModal, showToast, refreshHud, launchBattle });
        }
        return;
      }

      // Case 2: On cooldown between stages (3 min reflection) or after wrong answer (6 min freeze)
      if (prog.onCooldown && !practiceMode) {
        const isMistakeCd = prog.cooldownReason === 'mistake';
        const cdStageIdx = Math.min(totalStages - 1, prog.stage);
        const rawCdStage = stagesList[cdStageIdx] || stagesList[0] || {};
        const cdAge = Store?.getPlayerAge?.() ?? 11;
        const activeCooldownQObj = (global.GHIBLI_RPG?.AgeQuizBank?.getStageQuestion)
          ? global.GHIBLI_RPG.AgeQuizBank.getStageQuestion(npc.id, cdStageIdx, cdAge, rawCdStage, 'wrpg')
          : rawCdStage;
        const prevStage = stagesList[Math.max(0, prog.stage - 1)] || {};
        const promptTxt = isMistakeCd
          ? (isEn
            ? 'Take a moment to rethink this question carefully or explore nearby herbs and mentors—once the 6-minute freeze ends, you can try again!'
            : '答错没关系！先结合下方提示好好想一想，或去周围采药、找其他导师逛逛，6 分钟思考冷冻结束后即可重新作答！')
          : ((isEn ? prevStage.reflectionPromptEn : prevStage.reflectionPrompt)
            || (isEn
              ? 'Take a 3-minute stroll to let this insight settle—or complete any activity below to unlock the next stage early!'
              : '先绕场景散步沉淀 3 分钟，或完成以下任一实践即可提前解锁下一阶试炼！'));

        const formatCd = (ms) => {
          const s = Math.max(0, Math.ceil(ms / 1000));
          const m = Math.floor(s / 60);
          const sec = s % 60;
          return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
        };

        const renderActionBadges = (pObj) => {
          const ca = (pObj && pObj.cooldownActions) || { herbs: 0, calms: 0, battles: 0 };
          const tgt = (pObj && pObj.reflectionTargets)
            || (Store.getReflectionTargetsForWorld ? Store.getReflectionTargetsForWorld(mapId) : { herbs: 3, calms: 2, battles: 1 });
          const items = [
            isEn ? `🌿 Herbs ${Math.min(ca.herbs, tgt.herbs)}/${tgt.herbs}` : `🌿 采药 ${Math.min(ca.herbs, tgt.herbs)}/${tgt.herbs}`
          ];
          if (cfg.empathyEncounter) {
            items.push(isEn ? `💗 Soothe ${Math.min(ca.calms, tgt.calms)}/${tgt.calms}` : `💗 安抚生灵 ${Math.min(ca.calms, tgt.calms)}/${tgt.calms}`);
          }
          items.push(isEn ? `⚔️ Win Battle ${Math.min(ca.battles, tgt.battles)}/${tgt.battles}` : `⚔️ 切磋获胜 ${Math.min(ca.battles, tgt.battles)}/${tgt.battles}`);
          return items.map((lbl) => `<span style="padding:3px 8px;border-radius:999px;background:#fffdf6;border:1px solid rgba(43,111,74,0.32);font-size:11.5px;color:#205c3b;font-weight:700;">${lbl}</span>`).join('');
        };

        const resolvedHint = isMistakeCd
          ? ((I18N && typeof I18N.resolveMistakeHint === 'function')
            ? I18N.resolveMistakeHint(prog, activeCooldownQObj, isEn, stagesList)
            : (isEn ? (prog.lastMistakeHintEn || '') : (prog.lastMistakeHintZh || prog.lastMistakeHint || '')))
          : '';
        const hintSection = (isMistakeCd && resolvedHint)
          ? `<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#fff1ef;border:1px solid rgba(186,62,50,0.3);color:#913127;font-weight:700;">💡 ${resolvedHint}</div>`
          : '';
        const earlySection = isMistakeCd
          ? ''
          : `<div style="margin-top:8px;font-size:12px;color:#2b6f4a;font-weight:700;">✨ ${isEn
              ? 'Early unlock — complete ANY ONE below:'
              : '提前解锁（完成任意一项即可继续）：'}</div>
            <div id="wrpg-cd-actions" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">${renderActionBadges(prog)}</div>`;

        card.innerHTML = `
          ${headerHtml}
          <div style="padding:13px 14px;border-radius:12px;background:${isMistakeCd ? '#fdf0ef' : '#fff6e2'};border:1px solid ${isMistakeCd ? 'rgba(196,74,62,0.42)' : 'rgba(206,152,58,0.42)'};color:${isMistakeCd ? '#6b221a' : '#5c3d12'};font-size:13.5px;line-height:1.6;">
            <div style="font-weight:800;margin-bottom:6px;">${isMistakeCd
              ? (isEn ? '❄️ Wrong-Answer Freeze (6 min)' : '❄️ 答错冷静思考冷冻中 (6 分钟)')
              : (isEn ? '⏳ Reflection Pause (3 min)' : '⏳ 沉淀思考时间 (3 分钟)')} · <span id="wrpg-cd-clock">${formatCd(prog.remainingCooldownMs)}</span></div>
            <div>${promptTxt}</div>
            ${hintSection}
            ${earlySection}
          </div>
          <div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end;">
            <button type="button" class="wrpg-action-btn" id="wrpg-cd-close">${isEn
              ? (isMistakeCd ? 'Step Back & Think' : 'Go Explore & Practice')
              : (isMistakeCd ? '先去逛逛思考' : '去采药 / 共情体验')}</button>
          </div>
        `;
        card.querySelector('#wrpg-modal-close').onclick = closeModal;
        card.querySelector('#wrpg-cd-close').onclick = closeModal;

        npcCooldownTimer = setInterval(() => {
          const pNow = Store.getNpcProgress ? Store.getNpcProgress(npc.id, totalStages, mapId) : { onCooldown: false, remainingCooldownMs: 0 };
          const clk = document.getElementById('wrpg-cd-clock');
          const actEl = document.getElementById('wrpg-cd-actions');
          if (!modalBg.classList.contains('active')) {
            clearNpcTimer();
            return;
          }
          if (!pNow.onCooldown) {
            clearNpcTimer();
            openNpcModal(npc, false, 0);
          } else {
            if (clk) clk.textContent = formatCd(pNow.remainingCooldownMs);
            if (actEl) actEl.innerHTML = renderActionBadges(pNow);
          }
        }, 500);
        return;
      }

      // Case 3: Active Stage Question or Mini-Game (Normal or Review)
      const stageIdx = practiceMode ? reviewIdx : Math.min(totalStages - 1, prog.stage);
      const rawQObj = stagesList[stageIdx] || stagesList[0];
      const playerAge = Store?.getPlayerAge?.() ?? 11;
      const qObj = (global.GHIBLI_RPG?.AgeQuizBank?.getStageQuestion)
        ? global.GHIBLI_RPG.AgeQuizBank.getStageQuestion(npc.id, stageIdx, playerAge, rawQObj, 'wrpg')
        : rawQObj;
      const MG = global.GHIBLI_RPG && global.GHIBLI_RPG.MiniGames;
      const mgSpec = (MG && typeof MG.getStageMinigame === 'function') ? MG.getStageMinigame(npc.id, stageIdx) : null;
      const useMinigame = Boolean(mgSpec && !optsExtra.preferTextQuiz);
      const fmtH = (txt) => (Store && typeof Store.formatHeroText === 'function' ? Store.formatHeroText(txt, currentLang) : txt);
      const stageTitle = useMinigame
        ? (isEn ? mgSpec.titleEn : mgSpec.title)
        : ((isEn ? qObj.titleEn : qObj.title) || (isEn ? `Stage ${stageIdx + 1}` : `第 ${stageIdx + 1} 阶`));
      const ageBadgeHtml = (!useMinigame && qObj?.targetAge)
        ? `<span style="display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;background:rgba(59,130,246,0.14);border:1px solid rgba(59,130,246,0.35);color:#1d4ed8;font-size:11px;font-weight:800;vertical-align:middle;">🎓 ${isEn ? `Age ${qObj.targetAge}` : `适配 ${qObj.targetAge}岁`}</span>`
        : '';
      const modeSwitchHtml = mgSpec
        ? `<button type="button" class="wrpg-action-btn" id="wrpg-mode-switch" style="padding:3px 9px;font-size:11.5px;">${useMinigame ? (isEn ? '📝 Classic Quiz' : '📝 原文字题') : (`${mgSpec.icon || '🎮'} ${isEn ? 'Interactive Game' : '切回小游戏'}`)}</button>`
        : '';

      if (useMinigame) {
        card.innerHTML = `
          ${headerHtml}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
            <div style="font-size:12.5px;font-weight:800;color:#8a561e;">${stageTitle}${practiceMode ? (isEn ? ' · Review' : ' · 重温') : ''}</div>
            ${modeSwitchHtml}
          </div>
          <div id="wrpg-mg-mount"></div>
          <div id="wrpg-npc-fb" style="margin-top:10px;font-size:13px;line-height:1.55;"></div>
          <div id="wrpg-next-wrap" style="margin-top:12px;display:none;justify-content:flex-end;">
            <button type="button" class="wrpg-action-btn primary" id="wrpg-next-btn"></button>
          </div>
        `;
      } else {
        const qText = fmtH(isEn ? (qObj.qEn || qObj.q) : qObj.q);
        const optsList = qObj.options || [];
        const optsHtml = optsList.map((o, idx) => `
          <button type="button" class="wrpg-opt-btn" data-wrpg-opt="${idx}">${fmtH(isEn ? (o.textEn || o.text) : o.text)}</button>
        `).join('');

        card.innerHTML = `
          ${headerHtml}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
            <div style="font-size:12px;font-weight:800;color:#8a561e;">${stageTitle}${practiceMode ? (isEn ? ' · Review' : ' · 重温') : ''}${ageBadgeHtml}</div>
            ${modeSwitchHtml}
          </div>
          <div style="font-size:14.5px;font-weight:800;line-height:1.5;margin-bottom:10px;">${qText}</div>
          <div id="wrpg-opts-wrap">${optsHtml}</div>
          <div id="wrpg-npc-fb" style="margin-top:10px;font-size:13px;line-height:1.55;"></div>
          <div id="wrpg-next-wrap" style="margin-top:12px;display:none;justify-content:flex-end;">
            <button type="button" class="wrpg-action-btn primary" id="wrpg-next-btn"></button>
          </div>
        `;
      }

      card.querySelector('#wrpg-modal-close').onclick = closeModal;
      const modeSwitchBtn = card.querySelector('#wrpg-mode-switch');
      if (modeSwitchBtn) {
        modeSwitchBtn.onclick = () => openNpcModal(npc, practiceMode, stageIdx, { preferTextQuiz: useMinigame });
      }

      const completeWrpgStage = (explainOverride) => {
        const fb = document.getElementById('wrpg-npc-fb');
        const explainTxt = explainOverride || fmtH(isEn ? (qObj.explainEn || qObj.explain || '') : (qObj.explain || ''));
        let bonusLine = '';
        let stageRes = null;
        let triggerBossUnlockAfterClose = false;
        let triggerDragonBroadcastAfterClose = false;

        if (!practiceMode && Store.completeNpcStage) {
          const prevReady = Store.getClueProgress ? Store.getClueProgress(cfg.clueIds).allCollected : false;
          const prevNpcsReady = getNpcTrialProgress().allDone;
          const prevPrereqsReady = Boolean(Store.getWorldPrereqStatus && Store.getWorldPrereqStatus(mapId).prereqsReady);
          stageRes = Store.completeNpcStage(npc.id, {
            totalStages,
            stageIndex: stageIdx,
            cooldownMs: qObj.cooldownMs !== undefined ? qObj.cooldownMs : 180000,
            stageReward: qObj.stageReward || { gold: 0, xp: 0 },
            finalRewards: npc.rewards
          });
          const parts = [];
          if (stageRes.goldEarned > 0) parts.push(`+${stageRes.goldEarned} ${isEn ? 'Gold' : '金币'}`);
          if (stageRes.xpEarned > 0) parts.push(`+${stageRes.xpEarned} XP`);
          if (stageRes.courageBonusXp > 0) {
            parts.push(isEn ? `🌱 Courage +${stageRes.courageBonusXp} XP` : `🌱 试错勇气 +${stageRes.courageBonusXp} XP`);
          }
          if (parts.length) {
            bonusLine = `<div style="margin-top:6px;font-size:12.5px;color:#8a561e;font-weight:800;">🎁 ${parts.join(' · ')}</div>`;
          }
          const clueProg = Store.getClueProgress ? Store.getClueProgress(cfg.clueIds) : { collected: 1, total: 3, allCollected: false };
          const nowNpcProg = getNpcTrialProgress();
          const nowWorldPrereqs = Store.getWorldPrereqStatus ? Store.getWorldPrereqStatus(mapId) : null;
          const isDragonAwaitingCandy = Boolean(
            mapId === 'dragon-masters-world' &&
            nowNpcProg.allDone &&
            clueProg.allCollected &&
            !(Store.hasTalkedCandyChocoNpc && Store.hasTalkedCandyChocoNpc()) &&
            !(nowWorldPrereqs && nowWorldPrereqs.bossCleared)
          );
          if (isDragonAwaitingCandy && !prevNpcsReady) {
            triggerDragonBroadcastAfterClose = true;
          } else if (mapId !== 'oriental-cyberpunk-world' && !prevPrereqsReady && nowWorldPrereqs && nowWorldPrereqs.prereqsReady && !nowWorldPrereqs.bossCleared) {
            triggerBossUnlockAfterClose = true;
          }
          if (cfg.boss && cfg.boss.requiresAllNpcs) {
            if (!prevNpcsReady && nowNpcProg.allDone) {
              if (isDragonAwaitingCandy) {
                showToast(isEn
                  ? `✨ All ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} mentor trials complete! Castle Starlight Broadcast: Maker Sanctuary unlocked!`
                  : `✨ 全部 ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} 位导师试炼完成！城堡星光广播：创客秘境即将开启！`);
              } else {
                showToast(isEn
                  ? `👑 All ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} mentor trials complete! The World Boss has appeared before the Time Portal!`
                  : `👑 全部 ${nowNpcProg.totalCount}/${nowNpcProg.totalCount} 位导师三阶试炼通过！大Boss已现身于时空隧道正前方！`);
              }
            } else if (stageRes.completedAllStages) {
              showToast(isEn
                ? `🎉 Mentor trial cleared (${nowNpcProg.doneCount}/${nowNpcProg.totalCount})! Complete all mentors to unlock the next chapter.`
                : `🎉 已完成本位导师三阶试炼 (${nowNpcProg.doneCount}/${nowNpcProg.totalCount})！全员通过后将开启下一阶段！`);
            }
          } else if (!prevReady && clueProg.allCollected) {
            showToast(isEn
              ? `👑 All ${clueProg.total}/${clueProg.total} clues gathered! World Boss awakened!`
              : `👑 ${clueProg.total}/${clueProg.total} 情报全部集齐！本世界大Boss已苏醒，可前往挑战！`);
          } else if (stageRes.clueAdded) {
            showToast(isEn
              ? `🎉 Earned World Clue (${clueProg.collected}/${clueProg.total})!`
              : `🎉 获得本域世界情报 (${clueProg.collected}/${clueProg.total})！`);
          }
        }

        const stageDoneNow = !practiceMode && stageRes && stageRes.progress && stageRes.progress.done;
        const nextGuideCard = stageDoneNow ? getNextGuideHtml(npc) : '';

        if (fb) {
          fb.innerHTML = `
            <div style="padding:9px 11px;border-radius:10px;background:#e6f6ec;border:1px solid rgba(46,140,86,0.36);color:#1e6e42;font-weight:700;">
              ✨ ${explainTxt}
              ${bonusLine}
            </div>
            ${nextGuideCard}
          `;
        }

        const nextWrap = document.getElementById('wrpg-next-wrap');
        const nextBtn = document.getElementById('wrpg-next-btn');
        nextWrap.style.display = 'flex';
        if (practiceMode) {
          if (reviewIdx + 1 < totalStages) {
            nextBtn.textContent = isEn ? 'Next Review Stage →' : '重温下一阶 →';
            nextBtn.onclick = () => openNpcModal(npc, true, reviewIdx + 1);
          } else {
            nextBtn.textContent = isEn ? 'Finish Review' : '完成重温';
            nextBtn.onclick = closeModal;
          }
        } else if (stageRes && stageRes.progress && !stageRes.progress.done) {
          nextBtn.textContent = stageRes.progress.onCooldown
            ? (isEn ? 'Enter Reflection Pause ⏳' : '进入沉淀时间 ⏳')
            : (isEn ? 'Next Stage →' : '继续下一阶 →');
          nextBtn.onclick = () => openNpcModal(npc, false, 0);
        } else {
          const CSNow = global.GHIBLI_RPG && global.GHIBLI_RPG.CyberStory;
          if (!practiceMode && CSNow && typeof CSNow.syncNpcCompletionState === 'function') {
            CSNow.syncNpcCompletionState(npc);
          }
          nextBtn.textContent = isEn ? 'Awesome! Close' : '太棒了！收下奖励';
          nextBtn.onclick = () => {
            closeModal();
            if (triggerDragonBroadcastAfterClose) {
              global.GHIBLI_RPG?.DragonStory?.openMakerUnlockBroadcast?.({
                lang: currentLang
              });
            } else if (triggerBossUnlockAfterClose) {
              global.GHIBLI_RPG?.NpcManager?.showBossUnlockModal?.(mapId, {
                lang: currentLang,
                launchBattle
              });
            }
            const CS = global.GHIBLI_RPG && global.GHIBLI_RPG.CyberStory;
            if (CS && typeof CS.onNpcCompleted === 'function') {
              CS.onNpcCompleted(npc, stageRes, {
                lang: currentLang,
                closeModal,
                showToast,
                launchBattle,
                refreshHud
              });
            }
          };
        }
        refreshHud();
      };

      if (useMinigame) {
        let mgSolved = false;
        activeWrpgMiniGame = MG.mount(document.getElementById('wrpg-mg-mount'), mgSpec.gameId, {
          lang: currentLang,
          theme: 'light',
          age: playerAge,
          config: mgSpec.config,
          npcId: npc.id,
          npcName,
          freePlay: false,
          onToast: showToast,
          onWin: (res) => {
            if (mgSolved) return;
            mgSolved = true;
            completeWrpgStage(res ? (isEn ? res.summaryEn : res.summaryZh) : '');
          }
        });
        return;
      }

      let stageSolved = false;
      card.querySelectorAll('[data-wrpg-opt]').forEach((btn) => {
        btn.onclick = () => {
          if (stageSolved) return;
          const picked = Number(btn.dataset.wrpgOpt);
          const fb = document.getElementById('wrpg-npc-fb');
          if (picked !== (qObj.correctIndex || 0)) {
            btn.classList.add('wrong');
            const hintZh = fmtH((qObj.wrongHints || [])[picked] || '勇敢试错很棒！先别急着找答案，结合提示换个思路再想想吧！');
            const hintEn = fmtH((qObj.wrongHintsEn || [])[picked] || 'Good try—making guesses is how your brain learns! Check the clue again and try another option.');
            const hintMsg = isEn ? hintEn : hintZh;
            if (!practiceMode) {
              card.querySelectorAll('[data-wrpg-opt]').forEach((b) => { b.disabled = true; });
              const mRes = Store.recordNpcMistake
                ? Store.recordNpcMistake(npc.id, { cooldownMs: 360000, hint: hintMsg, hintZh, hintEn, pickedIndex: picked })
                : { remainingCooldownMs: 360000 };
              const fmtCd = (ms) => {
                const s = Math.max(0, Math.ceil(ms / 1000));
                return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
              };
              fb.innerHTML = `
                <div style="padding:8px 10px;border-radius:10px;background:#fff1ef;border:1px solid rgba(186,62,50,0.3);color:#913127;font-weight:700;">💡 ${hintMsg}</div>
                <div style="margin-top:6px;padding:7px 10px;border-radius:10px;background:#fdf6e8;border:1px solid rgba(196,122,42,0.38);color:#7a4412;font-size:12.5px;font-weight:800;">❄️ ${isEn ? 'Retry locked for 6 min' : '已进入 6 分钟冷静思考冷冻期'} · <span id="wrpg-mistake-clock">${fmtCd(mRes.remainingCooldownMs || 360000)}</span></div>
              `;
              clearNpcTimer();
              npcCooldownTimer = setInterval(() => {
                const pNow = Store.getNpcProgress ? Store.getNpcProgress(npc.id, totalStages) : { onCooldown: false, remainingCooldownMs: 0 };
                if (!modalBg.classList.contains('active')) {
                  clearNpcTimer();
                  return;
                }
                if (!pNow.onCooldown) {
                  clearNpcTimer();
                  openNpcModal(npc, false, 0);
                } else {
                  const clk = document.getElementById('wrpg-mistake-clock');
                  if (clk) clk.textContent = fmtCd(pNow.remainingCooldownMs);
                }
              }, 500);
              refreshHud();
            } else {
              btn.disabled = true;
              fb.innerHTML = `<div style="padding:8px 10px;border-radius:10px;background:#fff1ef;border:1px solid rgba(186,62,50,0.3);color:#913127;font-weight:700;">💡 ${hintMsg}</div>`;
            }
            return;
          }

          stageSolved = true;
          btn.classList.add('correct');
          card.querySelectorAll('[data-wrpg-opt]').forEach((b) => { b.disabled = true; });
          completeWrpgStage();
        };
      });
    }

    function gatherHerb(herbInst) {
      const now = Date.now();
      if (isHerbCooling(herbInst.spot, now)) return false;
      herbLastGathered[herbInst.spot.id] = now;
      if (Store && typeof Store.markHerbGathered === 'function') {
        Store.markHerbGathered(getHerbSpotKey(herbInst.spot), getHerbCooldownMs(herbInst.spot));
      }
      herbInst.group.visible = false;
      Store.addItem(herbInst.spot.itemId, 1);
      const isEn = currentLang === 'en';
      const nm = isEn ? (herbInst.itemDef.nameEn || herbInst.itemDef.name) : herbInst.itemDef.name;
      const npcIds = (cfg.npcs || []).map((n) => n.id);
      const fallbackTargets = Store.getReflectionTargetsForWorld ? Store.getReflectionTargetsForWorld(mapId) : { herbs: 3, calms: 2, battles: 1 };
      const refRes = Store.recordReflectionProgress
        ? Store.recordReflectionProgress(npcIds, 'herb', 1, mapId)
        : { unlocked: [], activeCount: 0, bestProgress: { herbs: 0, targets: fallbackTargets } };
      const tgtH = (refRes.bestProgress && refRes.bestProgress.targets && refRes.bestProgress.targets.herbs) || fallbackTargets.herbs || 3;
      if (refRes.unlocked.length > 0) {
        showToast(isEn
          ? `🌿 Gathered ${nm} ×1! ${tgtH}/${tgtH} Herbs complete — a mentor’s next stage is ready!`
          : `🌿 采摘到「${nm}」×1！已采满 ${tgtH} 株草药，导师的下一阶试炼已可继续！`);
      } else if (refRes.activeCount > 0) {
        const curH = Math.min(refRes.bestProgress.herbs, tgtH);
        showToast(isEn
          ? `🌿 Gathered ${nm} ×1 (Reflection Herbs ${curH}/${tgtH})`
          : `🌿 采摘到「${nm}」×1！（沉淀采药 ${curH}/${tgtH}）`);
      } else {
        showToast(isEn ? `🌿 Gathered ${nm} ×1!` : `🌿 采摘到「${nm}」×1！`);
      }
      refreshHud();
      return true;
    }

    function refreshHud() {
      const isEn = currentLang === 'en';
      const st = Store.getState();
      const eqStats = EQUIP ? EQUIP.computeStats(st) : { effectiveMaxHp: st.maxHp };
      const eqEl = document.getElementById('wrpg-lnk-equip');
      const bagEl = document.getElementById('wrpg-lnk-bag');
      const mapEl = document.getElementById('wrpg-lnk-map');
      const merEl = document.getElementById('wrpg-btn-merchant');
      const storyEl = document.getElementById('wrpg-btn-story');
      const NAV = global.GHIBLI_RPG && global.GHIBLI_RPG.NAV;
      const curWorld = (NAV && NAV.getCurrentWorldFile()) || (config && config.returnPage) || 'ghibli-valley.html';
      if (eqEl) {
        // The unified world HUD (game/world-hud-layout.js) shows Lv/HP/Gold in its own stats pill.
        const hasStatsPill = Boolean(global.GHIBLI_RPG && global.GHIBLI_RPG.WorldHudLayout);
        eqEl.textContent = hasStatsPill
          ? `🛡️ ${isEn ? 'Equip' : '装备'}`
          : `🛡️ ${isEn ? 'Equip' : '装备'} (Lv.${st.level} · ❤️${st.hp}/${eqStats.effectiveMaxHp})`;
        eqEl.href = NAV ? NAV.withReturn('equipment.html', curWorld, currentLang) : (I18N ? I18N.withLang('equipment.html', currentLang) : 'equipment.html');
      }
      if (bagEl) {
        bagEl.textContent = isEn ? '🎒 Bag' : '🎒 背包';
        bagEl.href = NAV ? NAV.withReturn('backpack.html', curWorld, currentLang) : (I18N ? I18N.withLang('backpack.html', currentLang) : 'backpack.html');
      }
      if (mapEl) {
        mapEl.textContent = isEn ? '🌍 Map' : '🌍 地图';
        mapEl.href = I18N ? I18N.withLang('index.html', currentLang) : 'index.html';
      }
      if (merEl) merEl.textContent = isEn ? '🏮 Market' : '🏮 集市';
      if (storyEl) storyEl.textContent = isEn ? '📖 Story' : '📖 故事';

      for (const n of npcInstances) {
        const total = getNpcStages(n.def).length;
        const prog = Store.getNpcProgress
          ? Store.getNpcProgress(n.def.id, total, mapId)
          : { stage: 0, totalStages: total, done: Boolean(st.completedNpcs?.[n.def.id]), onCooldown: false };
        let statusKey = 'init';
        const msHook = (mapId === 'mars-world' && n.def.id === 'npc_mrs_elder' && global.GHIBLI_RPG?.MarsStory?.shouldInterceptElderTalk)
          ? global.GHIBLI_RPG.MarsStory.shouldInterceptElderTalk()
          : null;
        if (msHook === 'awaken_light_city') statusKey = 'quest_eye';
        else if (msHook === 'secret_portals_hint') statusKey = 'quest_secret';
        else if (prog.done) statusKey = 'done';
        else if (prog.onCooldown) statusKey = `cd_${prog.stage}/${prog.totalStages}`;
        else if (prog.stage > 0) statusKey = `st_${prog.stage}/${prog.totalStages}`;
        n.tag.material.map = getNpcBadgeTex(n.def, statusKey, isEn);
        n.tag.material.needsUpdate = true;
      }
      for (const b of beastInstances) {
        b.tag.material.map = isEn ? b.texEn : b.texZh;
        b.tag.material.needsUpdate = true;
      }
      if (bossInstance) {
        bossInstance.tag.material.map = isEn ? bossInstance.texEn : bossInstance.texZh;
        bossInstance.tag.material.needsUpdate = true;
      }
      if (merchantObj) {
        merchantObj.labelSp.material.map = isEn ? merchantObj.texEn : merchantObj.texZh;
        merchantObj.labelSp.material.needsUpdate = true;
      }
    }

    const merBtnEl = document.getElementById('wrpg-btn-merchant');
    if (merBtnEl) {
      merBtnEl.onclick = () => global.GHIBLI_RPG?.MarketMerchant?.open(mapId);
    }
    const storyBtnEl = document.getElementById('wrpg-btn-story');
    if (storyBtnEl) {
      storyBtnEl.onclick = () => global.GHIBLI_RPG?.StoryOpenings?.showSceneOpening(mapId, { force: true, getLang: () => currentLang });
    }

    function openBeastEncounterModal(beastInst) {
      if (!beastInst || modalBg.classList.contains('active')) return;
      clearNpcTimer();
      const isEn = currentLang === 'en';
      const def = beastInst.def || {};
      const sp = beastInst.spawn || {};
      const st = Store.getState();
      const herbCount = (st.inventory && st.inventory.herb_peach_dew) || 0;
      const card = document.getElementById('wrpg-modal-card');
      const fmtB = (txt) => (Store && typeof Store.formatHeroText === 'function' ? Store.formatHeroText(txt, currentLang) : txt);
      const bName = isEn ? (def.nameEn || def.name) : def.name;
      const habText = isEn ? (sp.habitatEn || 'Valley Creature') : (sp.habitatZh || '桃花谷生灵');
      const whisper = fmtB(isEn
        ? (sp.whisperEn || 'Its breath trembles—not from malice, but from uneasiness in the valley.')
        : (sp.whisperZh || '它的呼吸有些急促，并不是出于恶意，而是感应到了灵气失衡的不安。'));

      function applyEmpathySuccess(replyMsg) {
        const res = Store.recordEmpathyCalm
          ? Store.recordEmpathyCalm(def.id, sp.instanceId, {
              gold: Math.round((def.gold || 45) * 0.8),
              xp: Math.round((def.xp || 105) * 0.85),
              items: def.essenceDrops || { petal_essence: 1 }
            })
          : { ok: true, goldEarned: 35, xpEarned: 90 };
        const empFallback = Store.getReflectionTargetsForWorld ? Store.getReflectionTargetsForWorld(mapId) : { herbs: 3, calms: 2, battles: 1 };
        const empRefRes = Store.recordReflectionProgress
          ? Store.recordReflectionProgress((cfg.npcs || []).map((n) => n.id), 'calm', 1, mapId)
          : { unlocked: [], activeCount: 0, bestProgress: { calms: 0, targets: empFallback } };
        const tgtC = (empRefRes.bestProgress && empRefRes.bestProgress.targets && empRefRes.bestProgress.targets.calms) || empFallback.calms || 2;
        const refNote = empRefRes.unlocked.length > 0
          ? (isEn ? '<br/>✨ Empathy reflection complete — mentor’s next stage unlocked!' : '<br/>✨ 共情沉淀达标，导师的下一阶试炼已可继续！')
          : (empRefRes.activeCount > 0
            ? (isEn ? `<br/>⏳ Empathy Reflection: ${Math.min(empRefRes.bestProgress.calms, tgtC)}/${tgtC} soothed` : `<br/>⏳ 沉淀进度：安抚生灵 ${Math.min(empRefRes.bestProgress.calms, tgtC)}/${tgtC}`)
            : '');
        beastInst.group.visible = false;
        battleGraceUntil = Date.now() + 2500;
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:16px;">💗 ${isEn ? 'Empathy Soothed' : '万物共情 · 安抚成功'}</strong>
            <button type="button" id="wrpg-modal-close" style="border:0;background:#e8d8b8;padding:4px 10px;border-radius:8px;cursor:pointer;font-weight:700;">✕</button>
          </div>
          <div style="padding:12px 14px;border-radius:12px;background:#e6f6ec;border:1px solid rgba(46,140,86,0.38);color:#1d643c;font-size:13.5px;line-height:1.6;">
            ✨ ${replyMsg}<br/>
            <strong>🎁 +${res.goldEarned || 0} ${isEn ? 'Gold' : '金币'} · +${res.xpEarned || 0} XP · +20% ${isEn ? 'Herb Healing unlocked!' : '万物共情草药疗效解锁！'}</strong>
            ${refNote}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:12px;">
            <button type="button" class="wrpg-action-btn primary" id="wrpg-emp-done">${isEn ? 'Continue Exploring' : '继续漫游'}</button>
          </div>
        `;
        card.querySelector('#wrpg-modal-close').onclick = closeModal;
        card.querySelector('#wrpg-emp-done').onclick = closeModal;
        showToast(empRefRes.unlocked.length > 0
          ? (isEn ? `💗 Soothed ${bName}! Mentor’s next stage ready!` : `💗 已温柔安抚「${bName}」！导师的下一阶试炼已可继续！`)
          : (isEn ? `💗 Soothed ${bName}! (+20% Herb Heal)` : `💗 已温柔安抚「${bName}」！草药疗效 +20%`));
        refreshHud();
      }

      modalBg.classList.add('active');
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <strong style="font-size:16px;">🌸 ${bName}</strong>
          <button type="button" id="wrpg-modal-close" style="border:0;background:#e8d8b8;padding:4px 10px;border-radius:8px;cursor:pointer;font-weight:700;">✕</button>
        </div>
        <div style="font-size:12px;color:#8a561e;font-weight:700;margin-bottom:8px;">${habText} · Lv.${def.level || 4}</div>
        <div style="padding:11px 13px;border-radius:12px;background:#fff7ea;border:1px solid rgba(196,152,78,0.35);font-size:13.5px;line-height:1.58;margin-bottom:12px;">
          “${whisper}”
        </div>
        <div id="wrpg-emp-area" style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="wrpg-action-btn primary" id="wrpg-btn-soothe-herb">
            🌿 ${herbCount > 0
              ? (isEn ? `Soothe with Peach Dew Herb (Have ×${herbCount})` : `递上「桃花灵露草」温柔安抚（背包 ×${herbCount}）`)
              : (isEn ? 'Listen & Soothe with Empathy' : '静心倾听 · 用共情安抚它')}
          </button>
          <button type="button" class="wrpg-action-btn" id="wrpg-btn-battle-beast">⚔️ ${isEn ? 'Friendly Spar (3D Battle)' : '切磋迎战（进入 3D 战斗）'}</button>
          <button type="button" class="wrpg-action-btn" id="wrpg-btn-step-back">🚶 ${isEn ? 'Step Back Gently' : '轻轻退后绕行'}</button>
        </div>
      `;

      card.querySelector('#wrpg-modal-close').onclick = () => {
        battleGraceUntil = Date.now() + 4500;
        closeModal();
      };
      card.querySelector('#wrpg-btn-step-back').onclick = () => {
        battleGraceUntil = Date.now() + 4500;
        closeModal();
      };
      card.querySelector('#wrpg-btn-battle-beast').onclick = () => {
        closeModal();
        launchBattle(sp.beastId, sp.instanceId, false);
      };
      card.querySelector('#wrpg-btn-soothe-herb').onclick = () => {
        if (herbCount > 0 && Store.removeItem('herb_peach_dew', 1)) {
          const reply = fmtB(isEn
            ? (sp.empathyPrompt?.sootheReplyEn || `${bName} sipped the Peach Dew calmly and bowed gently to you.`)
            : (sp.empathyPrompt?.sootheReply || `「${bName}」接过桃花灵露草，焦躁渐渐平息，朝你温柔地点头致谢！`));
          applyEmpathySuccess(reply);
          return;
        }
        const ep = sp.empathyPrompt || {
          q: '它此刻心里害怕不安，哪种方式更能让它平静下来？',
          qEn: 'It feels anxious right now. What calms its heart best?',
          options: [
            { text: '放低声音耐心倾听，轻声回应它的担忧', textEn: 'Speak softly, listen first, and acknowledge its worry' },
            { text: '举起木剑大喊吓唬它', textEn: 'Wave a sword and shout loudly' },
            { text: '假装没看见转身走开', textEn: 'Ignore it completely' }
          ],
          correctIndex: 0,
          sootheReply: `听完你温柔的回应，「${def.name}」安下心来，把一颗灵魄留在你的掌心。`,
          sootheReplyEn: `Hearing your gentle voice, ${bName} calms down and gifts you a luminous spirit essence.`
        };
        const area = document.getElementById('wrpg-emp-area');
        area.innerHTML = `
          <div style="font-size:13.5px;font-weight:800;margin-bottom:4px;">💗 ${fmtB(isEn ? (ep.qEn || ep.q) : ep.q)}</div>
          ${(ep.options || []).map((o, idx) => `<button type="button" class="wrpg-opt-btn" data-emp-opt="${idx}">${fmtB(isEn ? (o.textEn || o.text) : o.text)}</button>`).join('')}
          <div id="wrpg-emp-fb" style="font-size:12.5px;margin-top:4px;"></div>
        `;
        area.querySelectorAll('[data-emp-opt]').forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.dataset.empOpt);
            if (idx !== (ep.correctIndex || 0)) {
              btn.disabled = true;
              btn.classList.add('wrong');
              document.getElementById('wrpg-emp-fb').innerHTML = `<span style="color:#913127;font-weight:700;">💡 ${isEn ? 'Think gently from its point of view and try again!' : '试着站在小生灵的立场想一想，再选一次！'}</span>`;
              return;
            }
            applyEmpathySuccess(fmtB(isEn ? (ep.sootheReplyEn || ep.sootheReply) : ep.sootheReply));
          };
        });
      };
    }

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let pDown = null;
    const domEl = (renderer && renderer.domElement) || window;

    domEl.addEventListener('pointerdown', (e) => {
      pDown = { x: e.clientX, y: e.clientY };
    });
    domEl.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || !pDown) return;
      const moved = Math.hypot(e.clientX - pDown.x, e.clientY - pDown.y);
      pDown = null;
      if (moved >= 7) return;
      const rect = domEl.getBoundingClientRect ? domEl.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(rayTargets, false);
      const valid = hits.find((h) => h.object.visible && (!h.object.parent || h.object.parent.visible));
      if (!valid) return;
      const ud = valid.object.userData || {};
      if (ud.wrpgType === 'merchant') {
        global.GHIBLI_RPG?.MarketMerchant?.open(mapId);
      } else if (ud.wrpgType === 'npc') {
        const inst = npcInstances.find((n) => n.def.id === ud.npcId);
        if (inst) openNpcModal(inst.def);
      } else if (ud.wrpgType === 'herb') {
        const inst = herbInstances.find((h) => h.spot.id === ud.herbId);
        if (inst) gatherHerb(inst);
      } else if (ud.wrpgType === 'beast') {
        const inst = beastInstances.find((b) => b.spawn.instanceId === ud.instanceId);
        if (inst) {
          if (cfg.empathyEncounter) openBeastEncounterModal(inst);
          else launchBattle(inst.spawn.beastId, inst.spawn.instanceId, false);
        }
      } else if (ud.wrpgType === 'boss') {
        if (finaleBossInstance && ud.instanceId === finaleBossInstance.spawn.instanceId) {
          launchBattle(finaleBossInstance.spawn.beastId, finaleBossInstance.spawn.instanceId, true);
        } else if (bossInstance) {
          launchBattle(bossInstance.spawn.beastId, bossInstance.spawn.instanceId, true);
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      const NPCM = global.GHIBLI_RPG && global.GHIBLI_RPG.NpcManager;
      const npcOpen = Boolean(NPCM && typeof NPCM.isOpen === 'function' && NPCM.isOpen());
      const CC = global.GHIBLI_RPG && global.GHIBLI_RPG.CrystalChakra;
      const crystalOpen = Boolean(CC && typeof CC.isOpen === 'function' && CC.isOpen());
      if (e.code === 'KeyF') {
        if (modalBg.classList.contains('active') || npcOpen || crystalOpen) return;
        const p = getPlayerPoint();
        let best = null;
        let bestD = 7.5;
        for (const h of herbInstances) {
          if (!h.group.visible) continue;
          const d = Math.hypot(p.x - h.group.position.x, p.z - h.group.position.z);
          if (d < bestD) { bestD = d; best = h; }
        }
        let bestNpc = null;
        let bestNpcD = 9.0;
        for (const n of npcInstances) {
          const d = Math.hypot(p.x - n.group.position.x, p.z - n.group.position.z);
          if (d < bestNpcD) { bestNpcD = d; bestNpc = n; }
        }
        const pillarDist = (mapId === 'rainbow-crystal-world' && CC) ? Math.hypot(p.x - 4, p.z - 22) : Infinity;
        if (pillarDist < 9.2 && (!best || pillarDist <= bestD) && (!bestNpc || pillarDist <= bestNpcD)) {
          CC.open({ getLang: () => currentLang, refreshHud });
          return;
        }
        if (best) {
          gatherHerb(best);
          return;
        }
        if (bestNpc) openNpcModal(bestNpc.def);
      } else if (e.code === 'Escape' && crystalOpen) {
        CC.close();
      } else if (e.code === 'Escape' && modalBg.classList.contains('active')) {
        closeModal();
      } else if (e.code === 'Escape' && npcOpen) {
        if (typeof NPCM.isBossUnlockOpen === 'function' && NPCM.isBossUnlockOpen()) {
          NPCM.closeBossUnlockModal?.();
        } else {
          NPCM.close();
        }
      }
    });

    if (bossInstance) {
      bossInstance.group.visible = Boolean(getPortalRecord().canChallenge);
    }
    if (finaleBossInstance) {
      const fInit = getFinaleRecord();
      finaleBossInstance.group.visible = Boolean(fInit && fInit.canChallenge);
    }
    let radarTimer = 0.35;
    Store.subscribe(() => {
      radarTimer = 0.35;
      refreshHud();
    });
    refreshHud();

    function update(dt, elapsed) {
      const pPos = getPlayerPoint();
      const now = Date.now();
      const NPCM = global.GHIBLI_RPG && global.GHIBLI_RPG.NpcManager;
      const npcDialogOpen = Boolean(NPCM && typeof NPCM.isOpen === 'function' && NPCM.isOpen());
      const marsStoryOpen = Boolean(global.GHIBLI_RPG?.MarsStory?.isOpen?.());
      const vanGoghStoryOpen = Boolean(global.GHIBLI_RPG?.VanGoghStory?.isOpen?.());
      const dragonStoryOpen = Boolean(global.GHIBLI_RPG?.DragonStory?.isOpen?.());
      const crystalChakraOpen = Boolean(global.GHIBLI_RPG?.CrystalChakra?.isOpen?.());
      const lv30CongratsOpen = Boolean(document.getElementById('lv30-congrats-bg')?.classList.contains('active'));
      // RPG.EncounterGraceUntil: set by game/world-view-options.js after a camera-preset jump.
      const inSpawnSafeZone = Boolean(
        spawnSafePos &&
        Math.hypot(pPos.x - spawnSafePos.x, pPos.z - spawnSafePos.z) < SPAWN_SAFE_RADIUS
      );
      const aggroReady = !isEnteringBattle && !inSpawnSafeZone && now >= battleGraceUntil && now >= (Number(RPG.EncounterGraceUntil) || 0) && !modalBg.classList.contains('active') && !npcDialogOpen && !marsStoryOpen && !vanGoghStoryOpen && !dragonStoryOpen && !crystalChakraOpen && !lv30CongratsOpen;
      const clueProg = Store.getClueProgress ? Store.getClueProgress(cfg.clueIds) : { collected: 0, total: 3, allCollected: false };

      // 1) Herb respawn & gentle hover
      for (const h of herbInstances) {
        const onCd = isHerbCooling(h.spot, now);
        h.group.visible = !onCd;
        if (!onCd) {
          h.bloom.rotation.y += dt * 1.6;
          h.bloom.position.y = 0.92 + Math.sin(elapsed * 2.5 + h.spot.x) * 0.08;
        }
      }

      // 1.5) NPC & Merchant idle animation tick
      if (merchantObj && merchantObj.visualCtrl && typeof merchantObj.visualCtrl.animate === 'function') {
        merchantObj.visualCtrl.animate(dt, elapsed);
      }
      for (const n of npcInstances) {
        if (n.glbCtrl) n.glbCtrl.update(dt, elapsed);
        else if (n.visualCtrl && typeof n.visualCtrl.animate === 'function') n.visualCtrl.animate(dt, elapsed);
      }

      // 2) Beasts patrol + proximity aggro
      for (const b of beastInstances) {
        const onCd = Store.isBeastOnCooldown ? Store.isBeastOnCooldown(b.spawn.instanceId, 60000) : false;
        b.group.visible = !onCd;
        if (onCd) continue;
        b.angle += dt * (b.spawn.speed || 0.5);
        const rx = Number.isFinite(b.spawn.patrolRadiusX) ? b.spawn.patrolRadiusX : (b.spawn.patrolRadius || 6);
        const rz = Number.isFinite(b.spawn.patrolRadiusZ) ? b.spawn.patrolRadiusZ : (b.spawn.patrolRadius || 6);
        let bx = b.spawn.x + Math.cos(b.angle) * rx;
        let bz = b.spawn.z + Math.sin(b.angle) * rz;
        if (spawnSafePos) {
          const minSafeDist = SPAWN_SAFE_RADIUS + (b.spawn.aggroRadius || 8.5);
          const sdx = bx - spawnSafePos.x;
          const sdz = bz - spawnSafePos.z;
          const sDist = Math.hypot(sdx, sdz);
          if (sDist < minSafeDist) {
            if (sDist > 1e-4) {
              bx = spawnSafePos.x + (sdx / sDist) * minSafeDist;
              bz = spawnSafePos.z + (sdz / sDist) * minSafeDist;
            } else {
              bx = spawnSafePos.x + minSafeDist;
            }
          }
        }
        let by = b.spawn.placement === 'water'
          ? ((b.spawn.waterY !== undefined ? b.spawn.waterY : 0.15) + Math.sin(elapsed * 2.2 + b.angle) * 0.12)
          : getGroundY(bx, bz);
        if (b.spawn.placement !== 'water' && !b.spawn.flyOffsetY && PHYSICS && typeof PHYSICS.resolveHorizontal === 'function' && worldColliders.length) {
          const bRes = PHYSICS.resolveHorizontal(bx, bz, worldColliders, { radius: 0.95, y: by, height: 1.8 });
          if (bRes.moved) {
            bx = bRes.x;
            bz = bRes.z;
            by = getGroundY(bx, bz);
          }
        }
        b.group.position.set(bx, by, bz);
        b.group.rotation.y = Math.atan2(Math.cos(b.angle) * rz, Math.sin(b.angle) * rx);
        if (b.glbCtrl) b.glbCtrl.update(dt, elapsed);
        else if (b.visualCtrl && typeof b.visualCtrl.animate === 'function') b.visualCtrl.animate(dt, elapsed);
        if (aggroReady) {
          const distXZ = Math.hypot(pPos.x - bx, pPos.z - bz);
          const distY = Math.abs(pPos.y - by);
          if (distXZ < (b.spawn.aggroRadius || 8.5) && distY < 9.5) {
            if (cfg.empathyEncounter) openBeastEncounterModal(b);
            else launchBattle(b.spawn.beastId, b.spawn.instanceId, false);
            return;
          }
        }
      }

      // 3) Sky Aircraft Collision for Oriental Cyberpunk World
      let nearestCraftD = Infinity;
      const groundAtPlayer = getGroundY(pPos.x, pPos.z, pPos.y);
      const altitude = pPos.y - groundAtPlayer;
      if (cfg.skyAircraftEncounter && typeof opts.getSkyAircraft === 'function') {
        const ships = opts.getSkyAircraft() || [];
        for (let i = 0; i < ships.length; i++) {
          const s = ships[i];
          const pos = (s && s.mesh && s.mesh.position) || (s && s.position);
          if (!pos) continue;
          const d = Math.hypot(pPos.x - pos.x, pPos.y - pos.y, pPos.z - pos.z);
          if (d < nearestCraftD) nearestCraftD = d;
          if (aggroReady && altitude >= (cfg.skyEncounterAltitude || 4.5) && d < (cfg.skyEncounterRadius || 9.2)) {
            const bId = (i % 2 === 0) ? 'cyber_drone_interceptor' : 'cyber_gunship';
            launchBattle(bId, `skycraft_${mapId}_${i}`, false);
            return;
          }
        }
      }

      // 4) World Mid-Boss & Cyberpunk Return Finale Boss (hidden while 3-day pass is active or 3/3 cleared)
      const pRec = getPortalRecord();
      const fRec = getFinaleRecord();
      for (const [instObj, canFight] of [[bossInstance, Boolean(pRec.canChallenge)], [finaleBossInstance, Boolean(fRec && fRec.canChallenge)]]) {
        if (!instObj) continue;
        instObj.group.visible = canFight;
        if (!instObj.group.visible) continue;
        instObj.angle += dt * (instObj.spawn.speed || 0.4);
        const bx = instObj.spawn.x + Math.cos(instObj.angle) * (instObj.spawn.patrolRadius || 3.0);
        const bz = instObj.spawn.z + Math.sin(instObj.angle) * (instObj.spawn.patrolRadius || 3.0);
        const groundY = Number.isFinite(instObj.spawn.fixedY) ? instObj.spawn.fixedY : getGroundY(bx, bz);
        const by = groundY + (instObj.spawn.flyOffsetY || 0) + (instObj.spawn.flyOffsetY ? Math.sin(elapsed * 2.0) * 0.6 : 0);
        instObj.group.position.set(bx, by, bz);
        // A portal guardian faces away from the arch, toward whoever approaches; others circle.
        instObj.group.rotation.y = Number.isFinite(instObj.spawn.facePortalYaw)
          ? instObj.spawn.facePortalYaw + Math.PI + Math.sin(instObj.angle) * 0.35
          : -instObj.angle + Math.PI * 0.5;
        if (instObj.glbCtrl) instObj.glbCtrl.update(dt, elapsed);
        else if (instObj.visualCtrl && typeof instObj.visualCtrl.animate === 'function') instObj.visualCtrl.animate(dt, elapsed);
        const bossD = Math.hypot(pPos.x - bx, pPos.z - bz);
        if (aggroReady && bossD < (instObj.spawn.aggroRadius || 10.5) && Math.abs(pPos.y - by) < 12) {
          launchBattle(instObj.spawn.beastId, instObj.spawn.instanceId, true);
          return;
        }
      }

      // 5) Periodic Radar UI & NPC Cooldown Label Refresh (~0.35s)
      radarTimer += dt;
      if (radarTimer >= 0.35) {
        radarTimer = 0;
        refreshHud();
        const isEn = currentLang === 'en';
        let nearNpc = null, nearNpcD = Infinity, nearNpcY = 0;
        for (const n of npcInstances) {
          const d = Math.hypot(
            pPos.x - n.group.position.x,
            pPos.y - n.group.position.y,
            pPos.z - n.group.position.z
          );
          if (d < nearNpcD) { nearNpcD = d; nearNpc = n.def; nearNpcY = n.group.position.y; }
        }
        let nearHerb = null, nearHerbD = Infinity;
        for (const h of herbInstances) {
          if (!h.group.visible) continue;
          const d = Math.hypot(pPos.x - h.group.position.x, pPos.z - h.group.position.z);
          if (d < nearHerbD) { nearHerbD = d; nearHerb = h.itemDef; }
        }
        let nearBeast = null, nearBeastD = Infinity;
        for (const b of beastInstances) {
          if (!b.group.visible) continue;
          const d = Math.hypot(pPos.x - b.group.position.x, pPos.z - b.group.position.z);
          if (d < nearBeastD) { nearBeastD = d; nearBeast = b.def; }
        }

        let enemyLine = '';
        if (cfg.skyAircraftEncounter) {
          const airborne = altitude >= (cfg.skyEncounterAltitude || 4.5);
          enemyLine = isEn
            ? `<div style="color:${airborne ? '#7effd4' : '#cfd6e0'};">🛸 Sky Craft: <strong>${airborne ? 'Airborne Combat Ready' : 'Fly Up to Intercept'}</strong> (${Number.isFinite(nearestCraftD) ? Math.round(nearestCraftD) + 'm' : '-'})</div>`
            : `<div style="color:${airborne ? '#7effd4' : '#cfd6e0'};">🛸 空中拦截：<strong>${airborne ? '高空交战就绪' : '无地面怪(需升空)'}</strong> (${Number.isFinite(nearestCraftD) ? Math.round(nearestCraftD) + 'm' : '-'})</div>`;
        } else if (beastInstances.length > 0) {
          const bName = nearBeast ? (isEn ? nearBeast.nameEn : nearBeast.name) : (isEn ? 'Respawning' : '巡游冷却');
          enemyLine = isEn
            ? `<div>⚔️ Nearest Beast: <strong>${bName}</strong> (${nearBeast ? Math.round(nearBeastD) + 'm' : '-'})</div>`
            : `<div>⚔️ 最近野兽：<strong>${bName}</strong> (${nearBeast ? Math.round(nearBeastD) + 'm' : '-'})</div>`;
        }

        let portalLine = '';
        if (cfg.boss) {
          const permC = pRec.portalPermanentClears || 3;
          if (!pRec.cluesReady || !pRec.npcsReady) {
            portalLine = isEn
              ? `<div style="color:#cfd6e0;">🪨 Portal: <strong>Dormant</strong> (Clues ${pRec.clues.collected}/${pRec.clues.total} · Mentors ${pRec.doneNpcsCount}/${pRec.totalNpcsCount})</div>`
              : `<div style="color:#cfd6e0;">🪨 时空隧道：<strong>未激活</strong> (情报 ${pRec.clues.collected}/${pRec.clues.total} · 导师 ${pRec.doneNpcsCount}/${pRec.totalNpcsCount})</div>`;
          } else if (pRec.needCrystalChakras || pRec.lockReason === 'need_crystal_chakras') {
            portalLine = isEn
              ? `<div style="color:#f5d0fe;">💎 Central Crystal Pillar: <strong>Chakras ${pRec.crystalChakrasLit || 0}/7</strong></div>`
              : `<div style="color:#f5d0fe;">💎 中央水晶柱七脉轮：<strong>${pRec.crystalChakrasLit || 0}/7 已点亮</strong></div>`;
          } else if (pRec.needMarsElder || pRec.lockReason === 'need_mars_elder') {
            portalLine = isEn
              ? `<div style="color:#c4b5fd;">👁️‍🗨️ Spirit Sight: <strong>Seek Light Elder Xinglan</strong></div>`
              : `<div style="color:#c4b5fd;">👁️‍🗨️ 光体觉醒：<strong>请找光体长老开启灵视之眼</strong></div>`;
          } else if (pRec.needDragonCandyExplore || pRec.lockReason === 'need_dragon_candy_explore') {
            portalLine = isEn
              ? `<div style="color:#fde68a;">🍬 Maker Sanctuary: <strong>Enter Golden Tunnel & Talk to Guide</strong></div>`
              : `<div style="color:#fde68a;">🍬 创客秘境：<strong>请先穿过金色隧道与糖巧向导对话</strong></div>`;
          } else if (pRec.needVanGoghMuseDialogue || pRec.lockReason === 'need_vangogh_muse_dialogue') {
            portalLine = isEn
              ? `<div style="color:#fde68a;">🌻 Next: <strong>Read Starlight Muse Dialogue</strong></div>`
              : `<div style="color:#fde68a;">🌻 启迪指引：<strong>请先阅读星月画灵战后对话</strong></div>`;
          } else if (pRec.permanentUnlocked) {
            portalLine = isEn
              ? `<div style="color:#8cf5b8;">✨ Portal: <strong>Permanently Open (${permC}/${permC})</strong></div>`
              : `<div style="color:#8cf5b8;">✨ 时空隧道：<strong>已永久开放 (${permC}/${permC})</strong></div>`;
          } else if (pRec.portalOpen) {
            const remStr = formatRemaining(pRec.remainingMs, isEn);
            portalLine = isEn
              ? `<div style="color:#9ee8ff;">❀ Portal Open: <strong>${remStr} left</strong> (${pRec.count}/${permC})</div>`
              : `<div style="color:#9ee8ff;">❀ 时空隧道：<strong>开放中 · 剩${remStr}</strong> (${pRec.count}/${permC})</div>`;
          } else {
            portalLine = isEn
              ? `<div style="color:#ffd85c;">🔒 Portal: <strong>Boss-Sealed</strong> (${pRec.count}/${permC})</div>`
              : `<div style="color:#ffd85c;">🔒 时空隧道：<strong>Boss封印中</strong> (${pRec.count}/${permC})</div>`;
          }
        }

        const bossName = bossInstance ? (isEn ? bossInstance.def.nameEn : bossInstance.def.name) : '';
        const bossLv = bossInstance && bossInstance.def ? `Lv.${bossInstance.def.level || 5}` : '';
        const bossIcon = bossInstance && bossInstance.def && bossInstance.def.isBenevolentBoss ? '🌸' : '👑';
        let bossBtnHtml = '';
        if (pRec.needMarsElder || pRec.lockReason === 'need_mars_elder') {
          bossBtnHtml = `<button type="button" class="wrpg-boss-btn" id="wrpg-mars-elder-guide" style="background:linear-gradient(135deg,#4f46e5,#7c3aed);">${isEn ? '👁️‍🗨️ Guide: Light Elder Xinglan (-10, 16)' : '👁️‍🗨️ 指引：火星光体长老 · 星澜 (-10, 16)'}</button>`;
        } else if (pRec.needDragonCandyExplore || pRec.lockReason === 'need_dragon_candy_explore') {
          bossBtnHtml = `<button type="button" class="wrpg-boss-btn" id="wrpg-dragon-maker-guide" style="background:linear-gradient(135deg,#d97706,#ec4899);color:#fffdf8;">${isEn ? '🍬 Go to Golden Candy-Choco Tunnel to Unseal Boss' : '🍬 前往城堡左侧金色「糖巧隧道」解封古龙'}</button>`;
        } else if (pRec.needVanGoghMuseDialogue || pRec.lockReason === 'need_vangogh_muse_dialogue') {
          bossBtnHtml = `<button type="button" class="wrpg-boss-btn" id="wrpg-vangogh-muse-guide" style="background:linear-gradient(135deg,#2563eb,#f59e0b);color:#fffdf8;">${isEn ? '🌻 Open Starlight Muse Enlightenment Dialogue' : '🌻 打开「星月画灵 · 战后启迪对话」'}</button>`;
        } else if (bossInstance && !pRec.portalOpen) {
          const lockedLabel = (pRec.needCrystalChakras || pRec.lockReason === 'need_crystal_chakras')
            ? (isEn
              ? `💎 Locked (Mentors ${pRec.doneNpcsCount}/${pRec.totalNpcsCount} · Chakras ${pRec.crystalChakrasLit || 0}/7)`
              : `💎 Boss 未苏醒 (导师 ${pRec.doneNpcsCount}/${pRec.totalNpcsCount} · 七脉轮 ${pRec.crystalChakrasLit || 0}/7)`)
            : ((cfg.boss && cfg.boss.requiresAllNpcs && !pRec.npcsReady)
              ? (isEn ? `🔒 Boss Sealed (${pRec.doneNpcsCount}/${pRec.totalNpcsCount} Mentors)` : `🔒 Boss 未苏醒 (${pRec.doneNpcsCount}/${pRec.totalNpcsCount} 导师试炼)`)
              : (!pRec.cluesReady
                ? (isEn ? `🔒 Boss Sealed (${clueProg.collected}/${clueProg.total} Clues)` : `🔒 Boss 未苏醒 (${clueProg.collected}/${clueProg.total} 情报)`)
                : (mapId === 'oriental-cyberpunk-world'
                  ? (isEn ? '🔒 Unlock Underground Library & HH Vault First' : '🔒 需先开启密盒并破译 U of T 地下图书馆')
                  : (isEn ? '🔒 Complete World Story Step to Awaken Boss' : '🔒 需完成当前剧情指引以唤醒大Boss'))));
          bossBtnHtml = `<button type="button" class="wrpg-boss-btn ${pRec.canChallenge ? '' : 'locked'}" id="wrpg-boss-trigger">${pRec.canChallenge ? (isEn ? `${bossIcon} Challenge ${bossName} (${bossLv})` : `${bossIcon} 挑战 ${bossName} (${bossLv})`) : lockedLabel}</button>`
            + (pRec.canChallenge
              ? `<button type="button" class="wrpg-boss-btn" id="wrpg-boss-coop-trigger" style="margin-top:5px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fffdf8;">🤝 ${isEn ? 'Invite Friend (Co-op Boss)' : '邀好友组队打Boss'}</button>`
              : '');
        }

        let finaleLine = '';
        let finaleBtnHtml = '';
        if (useBunkerFinalePortal && cfg.finaleBoss) {
          const csFinale = (Store.getCyberStory ? Store.getCyberStory() : {});
          const prereqId = cfg.finaleBoss.requiresBossClear;
          const prereqDone = !prereqId || (typeof Store.getBossClearRecord === 'function' && (Store.getBossClearRecord(prereqId, { maxClears: 99, portalPermanentClears: 3, requiresClues: false }).count || 0) >= 1);
          if (prereqDone) {
            const CSNow = global.GHIBLI_RPG && global.GHIBLI_RPG.CyberStory;
            CSNow?.syncBunkerProgressFromStore?.();
            const csLatest = (Store.getCyberStory ? Store.getCyberStory() : csFinale);
            if (csLatest.auroraEndingSeen) {
              finaleLine = isEn
                ? '<div style="color:#ffe28a;">🌟 Finale Harmony: <strong>Dawn Era Open (3/3 Oligarchs + Aurora)</strong></div>'
                : '<div style="color:#ffe28a;">🌟 终局已圆满：<strong>曙光纪元开启（三巨头 & 曙光 AI）</strong></div>';
              finaleBtnHtml = `<button type="button" class="wrpg-boss-btn" id="wrpg-finale-bunker-btn" style="background:linear-gradient(135deg,#0ea5e9,#eab308);color:#0f172a;">${isEn ? '🕳️ Revisit Ark Bunker (0, 22)' : '🕳️ 前往云顶塔前地堡入口 (0, 22)'}</button>`;
            } else if (csLatest.finaleIntroSeen) {
              const dTag = csLatest.bunkerDarryDefeated ? '✅' : '⚔️';
              const duoTag = csLatest.bunkerDuoDefeated ? '✅' : '⚔️';
              finaleLine = isEn
                ? `<div style="color:#ffe28a;">🕳️ Bunker Portal: <strong>Cloudtop Plaza (0, 22)</strong> · Darry ${dTag} · Duo ${duoTag}</div>`
                : `<div style="color:#ffe28a;">🕳️ 地堡入口：<strong>云顶宝塔正前方 (0, 22)</strong> · 达里 ${dTag} · 双巨头 ${duoTag}</div>`;
              finaleBtnHtml = `<button type="button" class="wrpg-boss-btn" id="wrpg-finale-bunker-btn" style="background:linear-gradient(135deg,#b5334a,#e29b29);">${isEn ? '🕳️ Locate Dawn Convergence & Bunker (0, 22)' : '🕳️ 查看三曙光交汇与地堡入口 (0, 22)'}</button>`;
            } else {
              finaleLine = isEn
                ? '<div style="color:#ffe28a;">📡 Return Finale Unlocked: <strong>Tolito Awakening Broadcast</strong></div>'
                : '<div style="color:#ffe28a;">📡 重返赛博终局已开启：<strong>托利托觉醒播报</strong></div>';
              finaleBtnHtml = `<button type="button" class="wrpg-boss-btn" id="wrpg-finale-intro-btn" style="background:linear-gradient(135deg,#2563eb,#ec4899);">${isEn ? '📡 Start Tolito Awakening Finale Story' : '📡 开启重返赛博终局觉醒剧情'}</button>`;
            }
          }
        } else if (finaleBossInstance && fRec && fRec.unlocked) {
          if (fRec.portalOpen) {
            const fRem = formatRemaining(fRec.remainingMs, isEn);
            finaleLine = fRec.permanentUnlocked
              ? (isEn ? `<div style="color:#ffe28a;">🌟 Finale Trio: <strong>Cleared (${fRec.count}/3)</strong></div>` : `<div style="color:#ffe28a;">🌟 终局三巨头：<strong>已圆满 (${fRec.count}/3)</strong></div>`)
              : (isEn ? `<div style="color:#ffe28a;">🌟 Finale Harmony: <strong>${fRem} left</strong> (${fRec.count}/3)</div>` : `<div style="color:#ffe28a;">🌟 终局共鸣期：<strong>剩${fRem}</strong> (${fRec.count}/3)</div>`);
          } else {
            finaleBtnHtml = `<button type="button" class="wrpg-boss-btn" id="wrpg-finale-trigger" style="background:linear-gradient(135deg,#b5334a,#e29b29);">${isEn ? '⚡ Challenge Finale Trio · Darry Aurt (Lv.110 ×3)' : '⚡ 决战终局三巨头 · 达里·奥尔特等 (Lv.110 ×3)'}</button>`
              + `<button type="button" class="wrpg-boss-btn" id="wrpg-finale-coop-trigger" style="margin-top:5px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fffdf8;">🤝 ${isEn ? 'Invite Friend (Co-op Finale)' : '邀好友组队打终局Boss'}</button>`;
          }
        }

        const empSummary = (cfg.empathyEncounter && Store.getEmpathySummary) ? Store.getEmpathySummary() : null;
        const empLine = empSummary
          ? (isEn
            ? `<div style="color:#ffb6d9;">💗 Empathy: <strong>${empSummary.totalCalms} Soothed</strong>${empSummary.herbBonusPct ? ` (+${empSummary.herbBonusPct}% Herb Heal)` : ''}</div>`
            : `<div style="color:#ffb6d9;">💗 万物共情：<strong>已安抚 ${empSummary.totalCalms} 只</strong>${empSummary.herbBonusPct ? ` (+${empSummary.herbBonusPct}% 药疗)` : ''}</div>`)
          : '';

        const GUIDE = global.GHIBLI_RPG && global.GHIBLI_RPG.GUIDE;
        const nextGuideInfo = (npcInstances.length > 0 && GUIDE && typeof GUIDE.resolveNextGuide === 'function')
          ? GUIDE.resolveNextGuide({
              mapId,
              npcs: cfg.npcs || [],
              spawnPos: cfg.spawnPos,
              fromPos: pPos,
              store: Store,
              boss: bossCfg || null,
              bossDef: bossInstance ? bossInstance.def : null
            })
          : null;
        const nextTrialLine = (GUIDE && typeof GUIDE.renderRadarNextHtml === 'function')
          ? GUIDE.renderRadarNextHtml(nextGuideInfo, isEn)
          : '';

        const hasClues = Array.isArray(cfg.clueIds) && cfg.clueIds.length > 0;
        const cluesLine = hasClues
          ? (isEn ? `<div>📜 World Clues: <strong>${clueProg.collected}/${clueProg.total}</strong></div>` : `<div>📜 本域情报：<strong>${clueProg.collected}/${clueProg.total}</strong></div>`)
          : '';
        const npcElevHint = (nearNpc && Math.abs(nearNpcY - pPos.y) >= 4.0)
          ? (isEn
            ? (nearNpcY > pPos.y ? ` · ↑${Math.round(nearNpcY)}m` : ` · ↓${Math.round(nearNpcY)}m`)
            : (nearNpcY > pPos.y ? ` · ↑高处 ${Math.round(nearNpcY)}m` : ` · ↓低处 ${Math.round(nearNpcY)}m`))
          : '';
        const npcLine = npcInstances.length > 0
          ? (isEn ? `<div>💬 Nearest NPC (F/Click): <strong>${nearNpc ? nearNpc.nameEn : '-'}</strong> (${nearNpc ? Math.round(nearNpcD) + 'm' + npcElevHint : '-'})</div>` : `<div>💬 最近NPC(F/点击)：<strong>${nearNpc ? nearNpc.name : '-'}</strong> (${nearNpc ? Math.round(nearNpcD) + 'm' + npcElevHint : '-'})</div>`)
          : '';
        const herbLine = herbInstances.length > 0
          ? (isEn ? `<div>🌿 Nearest Herb (F): <strong>${nearHerb ? nearHerb.nameEn : 'Respawning'}</strong> (${nearHerb ? Math.round(nearHerbD) + 'm' : '-'})</div>` : `<div>🌿 最近草药(F)：<strong>${nearHerb ? nearHerb.name : '再生中'}</strong> (${nearHerb ? Math.round(nearHerbD) + 'm' : '-'})</div>`)
          : '';

        const CC = global.GHIBLI_RPG && global.GHIBLI_RPG.CrystalChakra;
        const crystalLine = (mapId === 'rainbow-crystal-world' && CC && typeof CC.getPillarStatus === 'function')
          ? (() => {
              const stC = CC.getPillarStatus(currentLang);
              const dP = Math.round(Math.hypot(pPos.x - 4, pPos.z - 22));
              const colHex = stC.chakra ? stC.chakra.glow : '#9cf8ff';
              return isEn
                ? `<div style="color:${colHex};">💎 Central Pillar (4, 22 · ${dP}m): <strong>${stC.shortText}</strong></div>`
                : `<div style="color:${colHex};">💎 中央水晶柱 (4, 22 · ${dP}m)：<strong>${stC.shortText}</strong></div>`;
            })()
          : '';

        const isEscapeOrderWorld = mapId === 'oriental-cyberpunk-world' || mapId === 'hongyadong';
        radarEl.innerHTML =
          cluesLine +
          crystalLine +
          (isEscapeOrderWorld ? (nextTrialLine + npcLine) : (npcLine + nextTrialLine)) +
          herbLine +
          enemyLine +
          empLine +
          portalLine +
          bossBtnHtml +
          finaleLine +
          finaleBtnHtml;

        const bBtn = document.getElementById('wrpg-boss-trigger');
        if (bBtn && bossInstance) {
          bBtn.onclick = () => launchBattle(bossInstance.spawn.beastId, bossInstance.spawn.instanceId, true);
        }
        const bCoopBtn = document.getElementById('wrpg-boss-coop-trigger');
        if (bCoopBtn && bossInstance) {
          bCoopBtn.onclick = () => {
            const bPage = (NAV && typeof NAV.getBattlePage === 'function')
              ? NAV.getBattlePage(cfg.pageFile || mapId, { beastId: bossInstance.spawn.beastId, instanceId: bossInstance.spawn.instanceId, isBoss: true })
              : 'battles/battle-ghibli.html';
            global.GHIBLI_RPG?.CoopInviteUI?.openInviteModal?.({
              mode: 'pre-battle',
              beastId: bossInstance.spawn.beastId,
              instanceId: bossInstance.spawn.instanceId,
              isBoss: true,
              worldId: mapId,
              battlePage: bPage,
              returnPage: cfg.pageFile,
              onLaunchBattle: (bid) => launchBattle(bossInstance.spawn.beastId, bossInstance.spawn.instanceId, true, bid)
            });
          };
        }
        const dMakerBtn = document.getElementById('wrpg-dragon-maker-guide');
        if (dMakerBtn) {
          dMakerBtn.onclick = () => {
            const ds = global.GHIBLI_RPG?.DragonStory;
            if (ds && !ds.isCandyPortalOpened?.()) {
              ds.openMakerUnlockBroadcast?.({ lang: currentLang });
            } else {
              global.DRAGON_MASTERS_WORLD?.focusMakerPortal?.();
              showToast(isEn
                ? '🍬 Walk into the golden Candy-Choco portal between Quartermaster & Ignis, and speak with Peach / Uncle Brown!'
                : '🍬 请走近军需官与炎翼教官之间的金色「糖巧世界」隧道进入探索，与向导对话即可唤醒大Boss！');
            }
          };
        }
        const vgMuseBtn = document.getElementById('wrpg-vangogh-muse-guide');
        if (vgMuseBtn) {
          vgMuseBtn.onclick = () => {
            global.GHIBLI_RPG?.VanGoghStory?.openPostBossDialogue?.({ replay: true });
          };
        }
        const mElderBtn = document.getElementById('wrpg-mars-elder-guide');
        if (mElderBtn) {
          mElderBtn.onclick = () => {
            global.MARS_WORLD?.focusLightElder?.();
            showToast(isEn
              ? '✨ Walk to Martian Light Elder · Xinglan (-10, 16) and press F or click to open Spirit Sight!'
              : '✨ 请走近「火星光体长老 · 星澜 (-10, 16)」，按 F 或点击对话开启灵视之眼！');
          };
        }
        const fBtn = document.getElementById('wrpg-finale-trigger');
        if (fBtn && finaleBossInstance) {
          fBtn.onclick = () => launchBattle(finaleBossInstance.spawn.beastId, finaleBossInstance.spawn.instanceId, true);
        }
        const fCoopBtn = document.getElementById('wrpg-finale-coop-trigger');
        if (fCoopBtn && finaleBossInstance) {
          fCoopBtn.onclick = () => {
            const fPage = (NAV && typeof NAV.getBattlePage === 'function')
              ? NAV.getBattlePage(cfg.pageFile || mapId, { beastId: finaleBossInstance.spawn.beastId, instanceId: finaleBossInstance.spawn.instanceId, isBoss: true, isFinale: true })
              : 'battles/battle-cyberpunk-bunker.html';
            global.GHIBLI_RPG?.CoopInviteUI?.openInviteModal?.({
              mode: 'pre-battle',
              beastId: finaleBossInstance.spawn.beastId,
              instanceId: finaleBossInstance.spawn.instanceId,
              isBoss: true,
              worldId: mapId,
              battlePage: fPage,
              returnPage: cfg.pageFile,
              onLaunchBattle: (bid) => launchBattle(finaleBossInstance.spawn.beastId, finaleBossInstance.spawn.instanceId, true, bid)
            });
          };
        }
        const fBunkerBtn = document.getElementById('wrpg-finale-bunker-btn');
        if (fBunkerBtn) {
          fBunkerBtn.onclick = () => {
            global.__CYBER_WORLD__?.focusBunkerEntrance?.();
            showToast(isEn
              ? '🕳️ Walk onto or click the glowing ground tunnel in front of Cloudtop Pagoda (0, 22) to enter the Bunker!'
              : '🕳️ 走近或点击云顶宝塔正前方空地 (0, 22) 的发光地面隧道，即可进入末日地堡！');
          };
        }
        const fIntroBtn = document.getElementById('wrpg-finale-intro-btn');
        if (fIntroBtn) {
          fIntroBtn.onclick = () => {
            global.GHIBLI_RPG?.CyberStory?.openReturnFinaleIntro?.(currentLang);
          };
        }
      }
    }

    function setLang(lang) {
      currentLang = String(lang || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
      refreshHud();
      if (modalBg.classList.contains('active')) closeModal();
      global.GHIBLI_RPG?.NpcManager?.setLang?.(currentLang);
    }

    const api = {
      group: rootGroup,
      // Where this world's boss stands (in front of its Time Portal when opts.bossPortal is given).
      getBossSpawn: () => (bossCfg ? {
        x: bossCfg.x, z: bossCfg.z, y: bossCfg.fixedY, groundY: getGroundY(bossCfg.x, bossCfg.z),
        portal: opts.bossPortal ? { x: opts.bossPortal.x, z: opts.bossPortal.z, groundY: Number.isFinite(opts.bossPortal.y) ? opts.bossPortal.y : getGroundY(opts.bossPortal.x, opts.bossPortal.z) } : null
      } : null),
      update,
      setLang,
      refreshHud,
      getPortalRecord,
      isPortalUnlocked,
      getPortalTooltipText,
      tryWarpPortal,
      launchBattle,
      showToast,
      openNpcModal
    };
    RPG.WorldRpgActive = api; // debug / tooling handle for the mounted world
    return api;
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.WorldRpgEngine = { mount };
})(window);
