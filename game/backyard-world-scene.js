(function (global) {
  'use strict';
  if (global.GHIBLI_RPG && global.GHIBLI_RPG.BackyardWorldScene) return;

  function mount(opts) {
    const { THREE, scene, camera, renderer, worldId, getGroundY, getLang } = opts;
    const isChoco = worldId === 'chocolate-world';
    const root = new THREE.Group();
    root.name = 'BackyardWorldLandmarks';
    scene.add(root);

    const interactives = []; // { key, action, pos: THREE.Vector3, radius, labelZh, labelEn, hitMeshes: [] }
    const animators = [];
    const plotVisuals = { crystal: [], herb: [], pond: [] };
    let cottagePreviewGroup = null;
    let cottageSignSprite = null;
    let lastCottageSig = '';

    const langOf = () => (typeof getLang === 'function' ? getLang() : ((global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && global.GHIBLI_RPG.I18N.getLang()) || 'zh'));
    const gY = (x, z) => (typeof getGroundY === 'function' ? getGroundY(x, z) : 0);

    function stdMat(color, o = {}) {
      return new THREE.MeshStandardMaterial({
        color,
        roughness: o.roughness !== undefined ? o.roughness : 0.65,
        metalness: o.metalness !== undefined ? o.metalness : 0.08,
        emissive: o.emissive !== undefined ? o.emissive : 0x000000,
        emissiveIntensity: o.emissiveIntensity !== undefined ? o.emissiveIntensity : 0,
        transparent: Boolean(o.transparent),
        opacity: o.opacity !== undefined ? o.opacity : 1
      });
    }

    function makeSignSprite(text, bg = 'rgba(255,248,252,0.92)', border = '#ff85b3', textColor = '#4a2b3d') {
      const c = document.createElement('canvas');
      c.width = 384;
      c.height = 88;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(8, 8, 368, 72, 24);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(text).slice(0, 18), 192, 45);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.scale.set(4.2, 0.96, 1);
      return sp;
    }

    function addHitBox(parent, w, h, d, yOffset, key) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      m.position.y = yOffset;
      m.userData.byActionKey = key;
      parent.add(m);
      return m;
    }

    /* ---------------- 1. Spawn-Front Guide NPC ---------------- */
    const npcPos = isChoco ? [34.5, gY(34.5, 37.8), 37.8] : [6.2, gY(6.2, 17.5), 17.5];
    const npcLook = isChoco ? [38, 42] : [8, 22];
    const npcGroup = new THREE.Group();
    npcGroup.position.set(...npcPos);
    npcGroup.rotation.y = Math.atan2(npcLook[0] - npcPos[0], npcLook[1] - npcPos[2]);

    const npcPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.3, 0.16, 18),
      stdMat(isChoco ? 0xd99b52 : 0xffd2e6)
    );
    npcPedestal.position.y = 0.08;
    const npcRing = new THREE.Mesh(
      new THREE.RingGeometry(1.22, 1.38, 24),
      new THREE.MeshBasicMaterial({ color: isChoco ? 0xffd56b : 0xff7eb6, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    npcRing.rotation.x = -Math.PI / 2;
    npcRing.position.y = 0.03;

    // Stylized character mesh
    const bodyCol = isChoco ? 0x7b4322 : 0xe06c9f;
    const trimCol = isChoco ? 0xd99b52 : 0x89d6ff;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 0.95, 14), stdMat(bodyCol));
    skirt.position.y = 0.68;
    skirt.castShadow = true;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.55, 12), stdMat(trimCol));
    torso.position.y = 1.32;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), stdMat(0xffe0c8));
    head.position.y = 1.85;
    head.castShadow = true;
    // Cute eyes
    const eyeGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const eyeMat = stdMat(0x2a1c16);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.11, 1.87, 0.3);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;
    // Hat / Hair accessory
    const hat = new THREE.Mesh(
      isChoco ? new THREE.CylinderGeometry(0.26, 0.28, 0.36, 14) : new THREE.SphereGeometry(0.28, 12, 10),
      stdMat(isChoco ? 0x5c3018 : 0xfff8f2)
    );
    hat.position.y = isChoco ? 2.26 : 2.18;
    if (isChoco) {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16), stdMat(0xd99b52));
      brim.position.y = 2.08;
      npcGroup.add(brim);
    }
    const npcTag = makeSignSprite(
      isChoco ? '🍫 布朗大叔 · 后花园向导' : '🍬 蜜桃姐姐 · 后花园向导',
      isChoco ? 'rgba(56, 30, 14, 0.9)' : 'rgba(255, 246, 252, 0.94)',
      isChoco ? '#ffd56b' : '#ff85b3',
      isChoco ? '#fff6e4' : '#5e354d'
    );
    npcTag.position.y = 3.05;
    const npcHit = addHitBox(npcGroup, 1.8, 3.0, 1.8, 1.5, 'npc');
    npcGroup.add(npcPedestal, npcRing, skirt, torso, head, eyeL, eyeR, hat, npcTag);
    root.add(npcGroup);
    animators.push((t) => {
      npcTag.position.y = 3.05 + Math.sin(t * 2.2) * 0.08;
      npcRing.scale.setScalar(1 + Math.sin(t * 3.0) * 0.05);
    });
    interactives.push({
      key: 'npc',
      pos: new THREE.Vector3(...npcPos),
      radius: 5.5,
      labelZh: isChoco ? '与布朗大叔对话' : '与蜜桃姐姐对话',
      labelEn: isChoco ? 'Talk to Uncle Brown' : 'Talk to Peach',
      hitMeshes: [npcHit, head, skirt],
      onTrigger: () => openHostNpcDialog()
    });

    /* ---------------- 2. Crystal Garden (5 pedestals) ---------------- */
    const cryPos = isChoco ? [32, gY(32, 16), 16] : [-18, gY(-18, -10), -10];
    const cryGroup = new THREE.Group();
    cryGroup.position.set(...cryPos);
    const cryDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.9, 0.24, 6),
      stdMat(isChoco ? 0x562b16 : 0xf2e4ff)
    );
    cryDeck.position.y = 0.12;
    cryDeck.receiveShadow = true;
    cryGroup.add(cryDeck);

    const cryOffsets = [[-2.1, -1.2], [0, -1.8], [2.1, -1.2], [-1.3, 1.3], [1.3, 1.3]];
    cryOffsets.forEach(([ox, oz], idx) => {
      const slotGrp = new THREE.Group();
      slotGrp.position.set(ox, 0.24, oz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.26, 6), stdMat(isChoco ? 0x8b4a26 : 0xdcc4ff));
      base.position.y = 0.13;
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.36, 0),
        stdMat(0x9c72ff, { emissive: 0x7b4ce2, emissiveIntensity: 0.45 })
      );
      gem.position.y = 0.72;
      gem.visible = false;
      slotGrp.add(base, gem);
      cryGroup.add(slotGrp);
      plotVisuals.crystal.push({ base, gem, idx });
      animators.push((t) => {
        if (gem.visible) {
          gem.rotation.y = t * 1.1 + idx;
          gem.position.y = 0.72 + Math.sin(t * 2.5 + idx) * 0.08;
        }
      });
    });
    const crySign = makeSignSprite('💎 晶石园 · 24-36h', 'rgba(244, 236, 255, 0.94)', '#9c72ff', '#422773');
    crySign.position.y = 3.1;
    const cryHit = addHitBox(cryGroup, 8.8, 3.4, 8.8, 1.5, 'crystal');
    cryGroup.add(crySign);
    root.add(cryGroup);
    interactives.push({
      key: 'crystal',
      pos: new THREE.Vector3(...cryPos),
      radius: 7.2,
      labelZh: '打开晶石园',
      labelEn: 'Open Crystal Garden',
      hitMeshes: [cryHit, cryDeck],
      onTrigger: () => global.GHIBLI_RPG.BackyardUI?.open('crystal')
    });

    /* ---------------- 3. Herb Garden (5 beds) ---------------- */
    const herbPos = isChoco ? [49, gY(49, 34), 34] : [19, gY(19, 14), 14];
    const herbGroup = new THREE.Group();
    herbGroup.position.set(...herbPos);
    const herbPad = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.2, 6.2),
      stdMat(isChoco ? 0x6b3a1e : 0xcbf5db)
    );
    herbPad.position.y = 0.1;
    herbPad.receiveShadow = true;
    herbGroup.add(herbPad);

    const herbOffsets = [[-2.4, -1.3], [0, -1.3], [2.4, -1.3], [-1.3, 1.3], [1.3, 1.3]];
    herbOffsets.forEach(([ox, oz], idx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.24, 1.4), stdMat(isChoco ? 0xf3dec2 : 0x9b6b43));
      box.position.set(ox, 0.24, oz);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.08, 1.16), stdMat(0x5d3d28));
      soil.position.set(ox, 0.34, oz);
      const sprout = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.32, 0),
        stdMat(0x63d49b, { emissive: 0x3ba873, emissiveIntensity: 0.35 })
      );
      sprout.position.set(ox, 0.62, oz);
      sprout.visible = false;
      herbGroup.add(box, soil, sprout);
      plotVisuals.herb.push({ sprout, idx });
    });
    const herbSign = makeSignSprite('🌿 高阶草药园 · 8-12h', 'rgba(235, 255, 242, 0.94)', '#4b9c6e', '#1f5438');
    herbSign.position.y = 3.1;
    const herbHit = addHitBox(herbGroup, 8.4, 3.4, 6.4, 1.5, 'herb');
    herbGroup.add(herbSign);
    root.add(herbGroup);
    interactives.push({
      key: 'herb',
      pos: new THREE.Vector3(...herbPos),
      radius: 7.2,
      labelZh: '打开草药园',
      labelEn: 'Open Herb Garden',
      hitMeshes: [herbHit, herbPad],
      onTrigger: () => global.GHIBLI_RPG.BackyardUI?.open('herb')
    });

    /* ---------------- 4. Fish Pond Zone ---------------- */
    const pondPos = isChoco ? [30, gY(30, 52), 52] : [-25, gY(-25, 4), 4];
    const pondGroup = new THREE.Group();
    pondGroup.position.set(...pondPos);
    const pondSignOffset = isChoco ? [0, 3.4, 0] : [-4.5, 3.2, 4.2];

    if (isChoco) {
      // Build brand-new Chocolate Hot-Spring Pond + Mini Waffle Arch Bridge
      const rim = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.42, 10, 32), stdMat(0xd99b52));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.16;
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(5.6, 5.6, 0.12, 32),
        stdMat(0x7be0d6, { roughness: 0.2, transparent: true, opacity: 0.88 })
      );
      water.position.y = 0.08;
      pondGroup.add(rim, water);

      // Mini Arch Bridge across the pond
      for (let s = 0; s < 11; s++) {
        const t = s / 10;
        const bx = (t - 0.5) * 11.2;
        const by = 0.28 + Math.sin(t * Math.PI) * 1.25;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 2.2), stdMat(0xf4c58a));
        plank.position.set(bx, by, 0);
        plank.rotation.z = Math.cos(t * Math.PI) * 0.28;
        pondGroup.add(plank);
      }
      // Swimming choco-fish
      for (let f = 0; f < 4; f++) {
        const fish = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), stdMat(f % 2 ? 0xff9ec5 : 0xffd56b));
        fish.scale.set(1.8, 0.7, 0.7);
        pondGroup.add(fish);
        animators.push((t) => {
          const a = t * 0.7 + f * 1.5;
          fish.position.set(Math.cos(a) * 3.1, 0.2, Math.sin(a) * 3.1);
          fish.rotation.y = -a;
        });
      }
    } else {
      // Candy world: preserve existing bridged 西侧果冻湖 and add a cute fishing dock by the bridge corner
      const dock = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 2.4), stdMat(0xf5d6b3));
      dock.position.set(-4.5, 0.35, 4.4);
      pondGroup.add(dock);
    }

    // 5 fishing bobbers
    const bobberPts = isChoco
      ? [[-3.2, 3.6], [-1.6, 4.1], [0, 4.3], [1.6, 4.1], [3.2, 3.6]]
      : [[-5.6, 3.3], [-4.9, 3.7], [-4.2, 4.1], [-3.5, 4.5], [-2.8, 4.9]];
    bobberPts.forEach(([bx, bz], idx) => {
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), stdMat(0xff5a7e));
      bob.position.set(bx, 0.35, bz);
      bob.visible = false;
      pondGroup.add(bob);
      plotVisuals.pond.push({ bob, idx });
      animators.push((t) => {
        if (bob.visible) bob.position.y = 0.32 + Math.sin(t * 3.2 + idx) * 0.08;
      });
    });

    const pondSign = makeSignSprite('🎣 鱼塘垂钓 · 15m出精魄', 'rgba(228, 249, 255, 0.94)', '#38bdf8', '#0c4a6e');
    pondSign.position.set(...pondSignOffset);
    const pondHit = addHitBox(pondGroup, isChoco ? 11.5 : 8.5, 3.6, isChoco ? 11.5 : 8.5, 1.5, 'pond');
    pondGroup.add(pondSign);
    root.add(pondGroup);
    interactives.push({
      key: 'pond',
      pos: new THREE.Vector3(pondPos[0] + (isChoco ? 0 : -4), pondPos[1], pondPos[2] + (isChoco ? 0 : 4)),
      radius: 8.5,
      labelZh: '去鱼塘垂钓',
      labelEn: 'Open Fish Pond',
      hitMeshes: [pondHit],
      onTrigger: () => global.GHIBLI_RPG.BackyardUI?.open('pond')
    });

    /* ---------------- 5. Candy-Chocolate Bazaar Plaza ---------------- */
    const bzPos = isChoco ? [26, gY(26, 30), 30] : [-5.5, gY(-5.5, 5.5), 5.5];
    const bzGroup = new THREE.Group();
    bzGroup.position.set(...bzPos);

    if (isChoco) {
      // Brand new Cocoa Bazaar Mini-Plaza
      const plaza = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.1, 0.24, 24), stdMat(0xf4dcc0));
      plaza.position.y = 0.12;
      plaza.receiveShadow = true;
      bzGroup.add(plaza);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.26, 10, 24, Math.PI), stdMat(0xd99b52));
      arch.position.set(0, 0.25, -3.5);
      bzGroup.add(arch);
    }

    // Bazaar Canopy Stall
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.3), stdMat(isChoco ? 0x6b3a1e : 0xffb7d5));
    counter.position.y = 0.6;
    counter.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.1, 4), stdMat(isChoco ? 0xd99b52 : 0x89ebe2));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 2.95;
    for (const px of [-1.4, 1.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.3, 8), stdMat(0xfff4d8));
      post.position.set(px, 1.3, 0);
      bzGroup.add(post);
    }
    const bzSign = makeSignSprite('🏪 糖巧互通集市', 'rgba(255, 245, 224, 0.96)', '#e07a22', '#6b3208');
    bzSign.position.y = 4.15;
    const bzHit = addHitBox(bzGroup, 4.8, 4.2, 4.0, 1.8, 'bazaar');
    bzGroup.add(counter, roof, bzSign);
    root.add(bzGroup);
    interactives.push({
      key: 'bazaar',
      pos: new THREE.Vector3(...bzPos),
      radius: 7.0,
      labelZh: '进入糖巧集市',
      labelEn: 'Open Candy-Choco Bazaar',
      hitMeshes: [bzHit, counter, roof],
      onTrigger: () => global.GHIBLI_RPG.BazaarUI?.open('exchange')
    });

    /* ---------------- 6. My Cottage Entrance ---------------- */
    const cotPos = isChoco ? [40, gY(40, 26), 26] : [-15, gY(-15, 14), 14];
    const cotGroup = new THREE.Group();
    cotGroup.position.set(...cotPos);
    const cotPad = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.2, 18), stdMat(0xf8ecd8));
    cotPad.position.y = 0.1;
    cotPad.receiveShadow = true;
    cottagePreviewGroup = new THREE.Group();
    cotGroup.add(cotPad, cottagePreviewGroup);
    const cotHit = addHitBox(cotGroup, 5.8, 4.5, 5.8, 2.0, 'cottage');
    root.add(cotGroup);

    function openMyCottage() {
      const NAV = global.GHIBLI_RPG && global.GHIBLI_RPG.NAV;
      const lang = langOf();
      const file = isChoco ? 'chocolate-world.html' : 'candy-clay-world.html';
      global.location.href = NAV && NAV.withReturn ? NAV.withReturn('cottage.html', file, lang) : 'cottage.html';
    }

    interactives.push({
      key: 'cottage',
      pos: new THREE.Vector3(...cotPos),
      radius: 6.5,
      labelZh: '进入我的3D小屋',
      labelEn: 'Enter My 3D Cottage',
      hitMeshes: [cotHit, cotPad],
      onTrigger: openMyCottage
    });

    /* ---------------- Sync 3D visuals from PlayerStore ---------------- */
    function syncFromStore() {
      const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
      const BD = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
      if (!Store || !BD) return;
      const st = Store.getState();
      const now = Date.now();

      for (const v of plotVisuals.crystal) {
        const ps = Store.getPlotStatus('crystal', v.idx, now);
        v.base.visible = ps.status !== 'unbought' && ps.status !== 'locked';
        v.gem.visible = ps.status === 'growing' || ps.status === 'ready';
        if (v.gem.visible && ps.rec) {
          const def = BD.getCrystalCropDef(ps.rec.cropId);
          if (def) {
            v.gem.material.color.set(def.color);
            v.gem.material.emissive.set(def.color);
            v.gem.material.emissiveIntensity = ps.status === 'ready' ? 1.1 : 0.4;
          }
          v.gem.scale.setScalar(ps.status === 'ready' ? 1.25 : 0.78);
        }
      }
      for (const v of plotVisuals.herb) {
        const ps = Store.getPlotStatus('herb', v.idx, now);
        v.sprout.visible = ps.status === 'growing' || ps.status === 'ready';
        if (v.sprout.visible && ps.rec) {
          const def = BD.getHerbCropDef(ps.rec.cropId);
          if (def) {
            v.sprout.material.color.set(def.color);
            v.sprout.material.emissive.set(def.color);
            v.sprout.material.emissiveIntensity = ps.status === 'ready' ? 0.9 : 0.3;
          }
          v.sprout.scale.setScalar(ps.status === 'ready' ? 1.25 : 0.7);
        }
      }
      for (const v of plotVisuals.pond) {
        const ps = Store.getPlotStatus('pond', v.idx, now);
        v.bob.visible = ps.status === 'growing' || ps.status === 'ready';
        if (v.bob.visible) {
          v.bob.material.color.setHex(ps.status === 'ready' ? 0xffd54f : 0xff5a7e);
        }
      }

      // Update Cottage miniature + nameplate (nickname ONLY, NEVER uniqueId!)
      const activeHouseId = (st.cottage && st.cottage.activeHouseId) || null;
      const sig = `${activeHouseId || 'none'}|${st.nickname || ''}`;
      if (sig !== lastCottageSig) {
        lastCottageSig = sig;
        while (cottagePreviewGroup.children.length) cottagePreviewGroup.remove(cottagePreviewGroup.children[0]);
        const hDef = BD.getHouseDef(activeHouseId);
        if (hDef) {
          const box = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.0, 2.6), stdMat(hDef.palette.wall));
          box.position.y = 1.2;
          box.castShadow = true;
          const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.35, 4), stdMat(hDef.palette.roof));
          roof.rotation.y = Math.PI / 4;
          roof.position.y = 2.85;
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.15, 0.1), stdMat(hDef.palette.trim));
          door.position.set(0, 0.78, 1.32);
          cottagePreviewGroup.add(box, roof, door);
        } else {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.5, 8), stdMat(0x9b6b43));
          post.position.y = 0.85;
          const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.1), stdMat(0xfff4d8));
          board.position.set(0, 1.4, 0.05);
          cottagePreviewGroup.add(post, board);
        }
        cottageSignSprite = makeSignSprite(`🏠 ${st.nickname || '旅人'}的小屋`, 'rgba(255, 250, 240, 0.95)', '#4b9c6e', '#264d36');
        cottageSignSprite.position.y = 4.05;
        cottagePreviewGroup.add(cottageSignSprite);
      }

      updateDockBadges(st, Store);
    }

    /* ---------------- Host NPC Dialog Modal ---------------- */
    function openHostNpcDialog() {
      const lang = langOf();
      const isEn = lang === 'en';
      const npcId = isChoco ? 'npc_choco_host' : 'npc_candy_host';
      const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
      const hero = (Store && Store.getHeroInfo && Store.getHeroInfo()) || { zh: '旅人', en: 'Traveler' };
      const npcMgr = global.GHIBLI_RPG && global.GHIBLI_RPG.NPCManager;
      const npcData = npcMgr && npcMgr.getWorldNpcData ? npcMgr.getWorldNpcData(worldId, npcId) : null;

      let dlg = document.getElementById('by-npc-modal');
      if (!dlg) {
        dlg = document.createElement('div');
        dlg.id = 'by-npc-modal';
        dlg.className = 'ui-modal ui-scope';
        dlg.innerHTML = `
          <div class="ui-modal-card ui-sheet" style="max-width:620px;height:auto;max-height:86vh;">
            <header class="ui-sheet-head">
              <div class="ui-sheet-who">
                <img id="by-npc-img" style="width:54px;height:54px;border-radius:14px;object-fit:cover;display:none;" alt="" />
                <div class="ui-icon ui-sheet-avatar" id="by-npc-ico">🍬</div>
                <div>
                  <div class="ui-sheet-title" id="by-npc-name"></div>
                  <div class="ui-sheet-sub" id="by-npc-role"></div>
                </div>
              </div>
              <button type="button" class="ui-btn is-icon" id="by-npc-close">✕</button>
            </header>
            <div class="ui-sheet-body" id="by-npc-body" style="display:flex;flex-direction:column;gap:10px;"></div>
          </div>
        `;
        document.body.appendChild(dlg);
        dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.classList.remove('is-open'); });
        dlg.querySelector('#by-npc-close').addEventListener('click', () => dlg.classList.remove('is-open'));
      }

      const img = dlg.querySelector('#by-npc-img');
      const ico = dlg.querySelector('#by-npc-ico');
      ico.textContent = isChoco ? '🍫' : '🍬';
      ico.style.display = 'grid';
      img.style.display = 'none';
      img.onload = () => { img.style.display = 'block'; ico.style.display = 'none'; };
      img.onerror = () => { img.style.display = 'none'; ico.style.display = 'grid'; };
      img.src = isChoco ? 'assets/npcs/chocolate-world/npc_choco_host.png' : 'assets/npcs/candy-clay-world/npc_candy_host.png';

      dlg.querySelector('#by-npc-name').textContent = npcData
        ? (isEn ? npcData.nameEn : npcData.name)
        : (isChoco ? '可可齿轮匠师 · 布朗大叔' : '彩泥甜品工坊主 · 蜜桃姐姐');
      dlg.querySelector('#by-npc-role').textContent = npcData
        ? (isEn ? npcData.roleEn : npcData.role)
        : (isEn ? 'Backyard Guide' : '后花园引导员');

      const beats = (npcData && npcData.introBeats) || [];
      const fmt = (s) => (Store && Store.formatHeroText ? Store.formatHeroText(s, lang) : String(s || '').replace(/\{hero\}/g, isEn ? hero.en : hero.zh));
      const body = dlg.querySelector('#by-npc-body');
      body.innerHTML = `
        ${beats.map((b) => `
          <div class="ui-card" style="padding:10px 12px;line-height:1.55;font-size:13.5px;">
            <b>${b.speaker === 'hero' ? (isEn ? hero.en : hero.zh) : (isChoco ? (isEn ? 'Uncle Brown' : '布朗大叔') : (isEn ? 'Peach' : '蜜桃姐姐'))}:</b>
            ${fmt(isEn ? (b.textEn || b.text) : b.text)}
          </div>
        `).join('')}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:4px;">
          <button type="button" class="ui-btn is-primary" data-npcq="crystal">💎 ${isEn ? 'Crystal Garden' : '晶石园'}</button>
          <button type="button" class="ui-btn is-primary" data-npcq="herb">🌿 ${isEn ? 'Herb Garden' : '草药园'}</button>
          <button type="button" class="ui-btn is-primary" data-npcq="pond">🎣 ${isEn ? 'Fish Pond' : '鱼塘垂钓'}</button>
          <button type="button" class="ui-btn is-warm" data-npcq="bazaar">🏪 ${isEn ? 'Bazaar' : '糖巧集市'}</button>
          <button type="button" class="ui-btn" data-npcq="cottage">🏠 ${isEn ? 'My Cottage' : '我的小屋'}</button>
          <button type="button" class="ui-btn" data-npcq="friends">🤝 ${isEn ? 'Friends' : '背包好友'}</button>
        </div>
      `;
      body.querySelectorAll('[data-npcq]').forEach((btn) => {
        btn.onclick = () => {
          const act = btn.dataset.npcq;
          dlg.classList.remove('is-open');
          if (act === 'crystal' || act === 'herb' || act === 'pond') global.GHIBLI_RPG.BackyardUI?.open(act);
          else if (act === 'bazaar') global.GHIBLI_RPG.BazaarUI?.open('exchange');
          else if (act === 'cottage') openMyCottage();
          else if (act === 'friends') {
            if (global.GHIBLI_RPG.BackpackUI && typeof global.GHIBLI_RPG.BackpackUI.openLite === 'function') {
              global.GHIBLI_RPG.BackpackUI.openLite({ tab: 'friends' });
            } else {
              global.location.href = 'backpack.html?tab=friends';
            }
          }
        };
      });
      dlg.classList.add('is-open');
    }

    /* ---------------- Quick Dock + Proximity Prompt ---------------- */
    const dock = document.createElement('div');
    dock.id = 'by-quick-dock';
    dock.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:16px', 'transform:translateX(-50%)', 'z-index:75',
      'display:flex', 'flex-wrap:wrap', 'justify-content:center', 'gap:6px', 'padding:6px 10px',
      'border-radius:999px', 'background:rgba(24,20,36,0.72)', 'border:1px solid rgba(255,255,255,0.28)',
      'backdrop-filter:blur(10px)', 'box-shadow:0 8px 24px rgba(0,0,0,0.28)', 'transition:opacity 0.25s ease'
    ].join(';');
    const mkBtn = (id, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.bydock = id;
      b.textContent = label;
      b.style.cssText = [
        'appearance:none', 'border:1px solid rgba(255,255,255,0.22)', 'border-radius:999px',
        'padding:6px 11px', 'background:rgba(255,255,255,0.12)', 'color:#fffaf0',
        'font-size:12px', 'font-weight:800', 'cursor:pointer', 'white-space:nowrap'
      ].join(';');
      return b;
    };
    const btnNpc = mkBtn('npc', isChoco ? '💬 布朗大叔' : '💬 蜜桃姐姐');
    const btnCry = mkBtn('crystal', '💎 晶石园');
    const btnHerb = mkBtn('herb', '🌿 草药园');
    const btnPond = mkBtn('pond', '🎣 鱼塘');
    const btnBaz = mkBtn('bazaar', '🏪 糖巧集市');
    const btnCot = mkBtn('cottage', '🏠 我的小屋');
    dock.append(btnNpc, btnCry, btnHerb, btnPond, btnBaz, btnCot);
    document.body.appendChild(dock);

    btnNpc.onclick = () => openHostNpcDialog();
    btnCry.onclick = () => global.GHIBLI_RPG.BackyardUI?.open('crystal');
    btnHerb.onclick = () => global.GHIBLI_RPG.BackyardUI?.open('herb');
    btnPond.onclick = () => global.GHIBLI_RPG.BackyardUI?.open('pond');
    btnBaz.onclick = () => global.GHIBLI_RPG.BazaarUI?.open('exchange');
    btnCot.onclick = () => openMyCottage();

    const promptPill = document.createElement('div');
    promptPill.id = 'by-prox-prompt';
    promptPill.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:68px', 'transform:translateX(-50%)', 'z-index:76',
      'display:none', 'padding:7px 14px', 'border-radius:999px',
      'background:linear-gradient(135deg,#e06c9f,#f59e0b)', 'color:#fff',
      'font-size:12.5px', 'font-weight:800', 'cursor:pointer', 'box-shadow:0 6px 18px rgba(0,0,0,0.3)'
    ].join(';');
    document.body.appendChild(promptPill);

    let nearestTarget = null;
    promptPill.onclick = () => { if (nearestTarget) nearestTarget.onTrigger(); };

    function updateDockBadges(st, Store) {
      if (!st || !Store) return;
      const now = Date.now();
      const countReady = (z) => {
        let n = 0;
        for (let i = 0; i < 5; i++) {
          if (Store.getPlotStatus(z, i, now).status === 'ready') n++;
        }
        return n;
      };
      const cr = countReady('crystal');
      const hr = countReady('herb');
      const pr = countReady('pond');
      Store.tickSimBazaarSales(now);
      const sold = ((st.bazaar && st.bazaar.myListings) || []).filter((l) => l.status === 'sold').length;
      btnCry.textContent = cr ? `💎 晶石园 (${cr}✓)` : '💎 晶石园';
      btnHerb.textContent = hr ? `🌿 草药园 (${hr}✓)` : '🌿 草药园';
      btnPond.textContent = pr ? `🎣 鱼塘 (${pr}✓)` : '🎣 鱼塘';
      btnBaz.textContent = sold ? `🏪 糖巧集市 (${sold}💰)` : '🏪 糖巧集市';
    }

    /* ---------------- Raycasting & F-key ---------------- */
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downPt = null;
    const allHitMeshes = interactives.flatMap((x) => x.hitMeshes);

    function modalBusy() {
      return Boolean(document.querySelector('.ui-modal.is-open'));
    }

    renderer.domElement.addEventListener('pointerdown', (e) => {
      if (e.button === 0) downPt = { x: e.clientX, y: e.clientY };
    });

    renderer.domElement.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || !downPt || modalBusy()) return;
      const moved = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
      downPt = null;
      if (moved >= 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(allHitMeshes, false);
      if (hits.length > 0) {
        const key = hits[0].object.userData.byActionKey;
        const found = interactives.find((it) => it.key === key || it.hitMeshes.includes(hits[0].object));
        if (found) found.onTrigger();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (modalBusy()) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if ((e.key || '').toLowerCase() === 'f' && nearestTarget) {
        e.preventDefault();
        nearestTarget.onTrigger();
      }
    });

    if (global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore) {
      global.GHIBLI_RPG.PlayerStore.subscribe(syncFromStore);
    }
    syncFromStore();

    let badgeAccum = 0;
    function update(elapsed, dt) {
      for (const fn of animators) fn(elapsed, dt);

      const hidden = document.body.classList.contains('hud-hidden');
      dock.style.opacity = hidden ? '0' : '1';
      dock.style.pointerEvents = hidden ? 'none' : 'auto';

      badgeAccum += dt || 0.016;
      if (badgeAccum >= 2.0) {
        badgeAccum = 0;
        syncFromStore();
      }

      // Check proximity (avatar if active, otherwise camera)
      const avatarPos = global.GHIBLI_RPG?.WorldAvatarController?.getPosition?.();
      const checkPos = avatarPos || camera.position;
      let best = null;
      let bestD = Infinity;
      for (const it of interactives) {
        const d = Math.hypot(checkPos.x - it.pos.x, checkPos.z - it.pos.z);
        if (d <= it.radius && d < bestD) {
          bestD = d;
          best = it;
        }
      }
      nearestTarget = best;
      if (best && !hidden && !modalBusy()) {
        const isEn = langOf() === 'en';
        promptPill.textContent = `[F] ${isEn ? best.labelEn : best.labelZh}`;
        promptPill.style.display = 'block';
      } else {
        promptPill.style.display = 'none';
      }
    }

    return { group: root, update, syncFromStore };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BackyardWorldScene = { mount };
})(window);
