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
    const bilingualSigns = [];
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
      c.width = 448;
      c.height = 92;
      const ctx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      if (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function') {
        tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 8);
      }
      const draw = (nextText) => {
        const label = String(nextText == null ? '' : nextText).slice(0, 34);
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = bg;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') ctx.roundRect(8, 8, 432, 76, 24);
        else ctx.rect(8, 8, 432, 76);
        ctx.fill();
        ctx.strokeStyle = border;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = textColor;
        const fontSize = label.length > 22 ? 20 : (label.length > 15 ? 23 : 27);
        ctx.font = `bold ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 224, 47);
        tex.needsUpdate = true;
      };
      draw(text);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.scale.set(4.6, 0.95, 1);
      sp.userData.redraw = draw;
      return sp;
    }

    function registerBilingualSign(sprite, zh, en) {
      bilingualSigns.push({ sprite, zh, en });
      if (sprite && sprite.userData && typeof sprite.userData.redraw === 'function') {
        sprite.userData.redraw(langOf() === 'en' ? en : zh);
      }
      return sprite;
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
    const npcPos = isChoco ? [38.5, gY(38.5, 38.5), 38.5] : [6.2, gY(6.2, 17.5), 17.5];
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
    const npcTag = registerBilingualSign(
      makeSignSprite(
        isChoco ? '🍫 布朗大叔 · 后花园向导' : '🍬 蜜桃姐姐 · 后花园向导',
        isChoco ? 'rgba(56, 30, 14, 0.9)' : 'rgba(255, 246, 252, 0.94)',
        isChoco ? '#ffd56b' : '#ff85b3',
        isChoco ? '#fff6e4' : '#5e354d'
      ),
      isChoco ? '🍫 布朗大叔 · 后花园向导' : '🍬 蜜桃姐姐 · 后花园向导',
      isChoco ? '🍫 Uncle Brown · Guide' : '🍬 Peach · Backyard Guide'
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
    const cryPos = isChoco ? [44, gY(44, 31), 31] : [-18, gY(-18, -10), -10];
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
    const crySign = registerBilingualSign(
      makeSignSprite('💎 晶石园 · 24-36h', 'rgba(244, 236, 255, 0.94)', '#9c72ff', '#422773'),
      '💎 晶石园 · 24-36h',
      '💎 Crystal Garden · 24-36h'
    );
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
    const herbPos = isChoco ? [54, gY(54, 39), 39] : [19, gY(19, 14), 14];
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
    const herbSign = registerBilingualSign(
      makeSignSprite('🌿 高阶草药园 · 8-12h', 'rgba(235, 255, 242, 0.94)', '#4b9c6e', '#1f5438'),
      '🌿 高阶草药园 · 8-12h',
      '🌿 Herb Garden · 8-12h'
    );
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
    const getRiverX = typeof opts.getRiverCenterX === 'function'
      ? opts.getRiverCenterX
      : ((z) => Math.sin(z * 0.024 + 0.35) * 16.0);
    const chocoCoveZMid = 27.5;
    const chocoCoveRxMid = getRiverX(chocoCoveZMid);
    const pondPos = isChoco ? [0, 0, 0] : [-25, gY(-25, 4), 4];
    const pondGroup = new THREE.Group();
    pondGroup.position.set(...pondPos);
    const pondSignOffset = isChoco ? [chocoCoveRxMid + 7.5, 3.6, chocoCoveZMid] : [-4.5, 3.2, 4.2];
    let pondInteractPos = new THREE.Vector3(pondPos[0] - 4, pondPos[1], pondPos[2] + 4);
    let pondHit = null;

    if (isChoco) {
      // River-fenced aquaculture cove along the east side of the Hot Chocolate River (z = 18.5..36.5)
      // Strictly east of wafer boat lanes (<= rx+4.1) and west of highway (>= rx+11.8)
      const zStart = 18.5;
      const zSpan = 18.0;
      const segs = 14;
      const arcPts = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const z = zStart + t * zSpan;
        const rx = getRiverX(z);
        const bulge = Math.sin(t * Math.PI);
        const x = rx + 10.6 - bulge * 5.6;
        arcPts.push({ x, z, rx, bulge });
      }

      const postMat = stdMat(0x7c4627);
      const boomMat = stdMat(0xd99b52);
      const lanternMat = stdMat(0xffe08a, { emissive: 0xffaa33, emissiveIntensity: 0.9 });

      for (let i = 0; i < arcPts.length; i++) {
        const p = arcPts[i];
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.55, 8), postMat);
        post.position.set(p.x, 0.48, p.z);
        post.castShadow = true;
        pondGroup.add(post);

        if (i % 3 === 0) {
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lanternMat);
          bulb.position.set(p.x, 1.38, p.z);
          pondGroup.add(bulb);
        }

        if (i < arcPts.length - 1) {
          const n = arcPts[i + 1];
          const dx = n.x - p.x;
          const dz = n.z - p.z;
          const len = Math.hypot(dx, dz);
          const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, len + 0.1, 8), boomMat);
          boom.rotation.z = Math.PI / 2;
          boom.rotation.y = -Math.atan2(dz, dx);
          boom.position.set((p.x + n.x) / 2, 0.22, (p.z + n.z) / 2);
          pondGroup.add(boom);

          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len + 0.08, 6), boomMat);
          rail.rotation.z = Math.PI / 2;
          rail.rotation.y = -Math.atan2(dz, dx);
          rail.position.set((p.x + n.x) / 2, 0.92, (p.z + n.z) / 2);
          pondGroup.add(rail);
        }
      }

      // Calm turquoise-caramel aquaculture water patch inside the fenced cove
      const coveShape = new THREE.Shape();
      coveShape.moveTo(arcPts[0].x, -arcPts[0].z);
      for (let i = 1; i < arcPts.length; i++) {
        coveShape.lineTo(arcPts[i].x, -arcPts[i].z);
      }
      for (let i = arcPts.length - 1; i >= 0; i--) {
        coveShape.lineTo(arcPts[i].rx + 10.9, -arcPts[i].z);
      }
      coveShape.closePath();
      const coveGeo = new THREE.ShapeGeometry(coveShape);
      coveGeo.rotateX(-Math.PI / 2);
      const coveWater = new THREE.Mesh(
        coveGeo,
        stdMat(0x7be0d6, { roughness: 0.22, transparent: true, opacity: 0.56 })
      );
      coveWater.position.y = 0.08;
      pondGroup.add(coveWater);

      // Wooden fishing pier on the east riverbank edge
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 5.2), stdMat(0xf4c58a));
      pier.position.set(chocoCoveRxMid + 9.4, 0.65, chocoCoveZMid);
      pier.castShadow = true;
      pondGroup.add(pier);

      // Swimming choco-fish inside the cove
      for (let f = 0; f < 4; f++) {
        const fish = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), stdMat(f % 2 ? 0xff9ec5 : 0xffd56b));
        fish.scale.set(1.8, 0.7, 0.7);
        pondGroup.add(fish);
        animators.push((t) => {
          const a = t * 0.85 + f * 1.55;
          const fz = chocoCoveZMid + Math.sin(a) * 5.2;
          const fx = getRiverX(fz) + 7.8 + Math.cos(a) * 1.5;
          fish.position.set(fx, 0.2, fz);
          fish.rotation.y = -a;
        });
      }

      pondInteractPos = new THREE.Vector3(chocoCoveRxMid + 8.5, gY(chocoCoveRxMid + 8.5, chocoCoveZMid), chocoCoveZMid);
      pondHit = addHitBox(pondGroup, 7.6, 3.6, 18.0, 1.5, 'pond');
      pondHit.position.set(chocoCoveRxMid + 7.8, 1.5, chocoCoveZMid);
    } else {
      // Candy world: preserve existing bridged 西侧果冻湖 and add a cute fishing dock by the bridge corner
      const dock = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 2.4), stdMat(0xf5d6b3));
      dock.position.set(-4.5, 0.35, 4.4);
      pondGroup.add(dock);
      pondHit = addHitBox(pondGroup, 8.5, 3.6, 8.5, 1.5, 'pond');
    }

    // 5 fishing bobbers
    const bobberPts = isChoco
      ? [-4.2, -2.1, 0, 2.1, 4.2].map((dz) => {
          const z = chocoCoveZMid + dz;
          return [getRiverX(z) + 7.2, z];
        })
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

    const pondSign = registerBilingualSign(
      makeSignSprite(
        isChoco ? '🎣 可可河湾鱼塘 · 25m出精魄' : '🎣 鱼塘垂钓 · 25m出精魄',
        'rgba(228, 249, 255, 0.94)',
        '#38bdf8',
        '#0c4a6e'
      ),
      isChoco ? '🎣 可可河湾鱼塘 · 25m出精魄' : '🎣 鱼塘垂钓 · 25m出精魄',
      isChoco ? '🎣 Cocoa Cove Pond · 25m' : '🎣 Fish Pond · 25m'
    );
    pondSign.position.set(...pondSignOffset);
    pondGroup.add(pondSign);
    root.add(pondGroup);
    interactives.push({
      key: 'pond',
      pos: pondInteractPos,
      radius: isChoco ? 10.5 : 8.5,
      labelZh: '去鱼塘垂钓',
      labelEn: 'Open Fish Pond',
      hitMeshes: [pondHit],
      onTrigger: () => global.GHIBLI_RPG.BackyardUI?.open('pond')
    });

    /* ---------------- 5. Candy-Chocolate Bazaar Plaza ---------------- */
    const bzPos = isChoco ? [46, gY(46, 48), 48] : [-5.5, gY(-5.5, 5.5), 5.5];
    const bzGroup = new THREE.Group();
    bzGroup.position.set(...bzPos);
    const bzHitMeshes = [];

    if (isChoco) {
      // Directly reuse the existing Truffle Tea House pavilion at (46, y, 48) (yaw = -0.52)
      bzGroup.rotation.y = -0.52;
      for (const sx of [-2.4, 2.4]) {
        const stall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.9), stdMat(0xd99b52));
        stall.position.set(sx, 1.05, 3.8);
        stall.castShadow = true;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.2, 8), stdMat(0x7c4627));
        post.position.set(sx, 1.8, 3.8);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), stdMat(0xffe08a, { emissive: 0xffaa33, emissiveIntensity: 0.9 }));
        lamp.position.set(sx, 3.0, 3.8);
        bzGroup.add(stall, post, lamp);
        bzHitMeshes.push(stall);
      }
      const bzHit = addHitBox(bzGroup, 8.6, 7.6, 8.6, 3.5, 'bazaar');
      bzHitMeshes.push(bzHit);
    } else {
      // Candy world: Bazaar Canopy Stall in Central Grand Plaza
      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.3), stdMat(0xffb7d5));
      counter.position.y = 0.6;
      counter.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.1, 4), stdMat(0x89ebe2));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.95;
      for (const px of [-1.4, 1.4]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.3, 8), stdMat(0xfff4d8));
        post.position.set(px, 1.3, 0);
        bzGroup.add(post);
      }
      const bzSign = registerBilingualSign(
        makeSignSprite('🏪 糖巧互通集市', 'rgba(255, 245, 224, 0.96)', '#e07a22', '#6b3208'),
        '🏪 糖巧互通集市',
        '🏪 Candy-Choco Bazaar'
      );
      bzSign.position.y = 4.15;
      const bzHit = addHitBox(bzGroup, 4.8, 4.2, 4.0, 1.8, 'bazaar');
      bzGroup.add(counter, roof, bzSign);
      bzHitMeshes.push(bzHit, counter, roof);
    }

    root.add(bzGroup);
    interactives.push({
      key: 'bazaar',
      pos: new THREE.Vector3(...bzPos),
      radius: isChoco ? 8.5 : 7.0,
      labelZh: '进入糖巧集市',
      labelEn: 'Open Candy-Choco Bazaar',
      hitMeshes: bzHitMeshes,
      onTrigger: () => global.GHIBLI_RPG.BazaarUI?.open('exchange')
    });

    /* ---------------- 6. My Cottage Entrance ---------------- */
    const cotPos = isChoco ? [43, gY(43, 59), 59] : [-15, gY(-15, 14), 14];
    const cotGroup = new THREE.Group();
    cotGroup.position.set(...cotPos);
    const cotPad = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.2, 18), stdMat(0xf8ecd8));
    cotPad.position.y = 0.1;
    cotPad.receiveShadow = true;
    cottagePreviewGroup = new THREE.Group();
    cotGroup.add(cotPad, cottagePreviewGroup);
    const cotHit = addHitBox(cotGroup, 5.8, 4.5, 5.8, 2.0, 'cottage');
    root.add(cotGroup);

    function getCurrentPlayerSnapshot() {
      const av = global.GHIBLI_RPG && global.GHIBLI_RPG.WorldAvatar;
      if (av && typeof av.isActive === 'function' && av.isActive()) {
        const p = av.getPosition();
        const yaw = typeof av.getYaw === 'function' ? av.getYaw() : 0;
        if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) {
          return {
            x: p.x,
            y: Number.isFinite(p.y) ? p.y : gY(p.x, p.z),
            z: p.z,
            tx: p.x + Math.sin(yaw) * 4,
            ty: (Number.isFinite(p.y) ? p.y : gY(p.x, p.z)) + 1.6,
            tz: p.z + Math.cos(yaw) * 4,
            yaw
          };
        }
      }
      const ctrl = opts.controls || (global.GHIBLI_RPG && global.GHIBLI_RPG.WorldHero && global.GHIBLI_RPG.WorldHero.controls);
      const t = ctrl && ctrl.target;
      const x = camera.position.x;
      const y = Math.max(gY(x, camera.position.z), camera.position.y - 2.0);
      const z = camera.position.z;
      const tx = (t && Number.isFinite(t.x)) ? t.x : x;
      const ty = (t && Number.isFinite(t.y)) ? t.y : y;
      const tz = (t && Number.isFinite(t.z)) ? t.z : (z - 4);
      const yaw = Math.atan2(tx - x, tz - z);
      return { x, y, z, tx, ty, tz, yaw };
    }

    function saveCurrentWorldPosition() {
      const NAV = global.GHIBLI_RPG && global.GHIBLI_RPG.NAV;
      const file = isChoco ? 'chocolate-world.html' : 'candy-clay-world.html';
      const snap = getCurrentPlayerSnapshot();
      if (NAV && typeof NAV.saveWorldPosition === 'function' && snap) {
        NAV.saveWorldPosition(file, snap);
      }
      return {
        px: Math.round(snap.x * 100) / 100,
        py: Math.round(snap.y * 100) / 100,
        pz: Math.round(snap.z * 100) / 100,
        pyaw: Math.round(snap.yaw * 1000) / 1000
      };
    }

    function appendPosToUrl(urlStr, snap) {
      if (!snap || !Number.isFinite(snap.px) || !Number.isFinite(snap.pz)) return urlStr;
      try {
        const hashIdx = urlStr.indexOf('#');
        const hash = hashIdx >= 0 ? urlStr.slice(hashIdx) : '';
        const base = hashIdx >= 0 ? urlStr.slice(0, hashIdx) : urlStr;
        const sepIdx = base.indexOf('?');
        const path = sepIdx >= 0 ? base.slice(0, sepIdx) : base;
        const qs = new URLSearchParams(sepIdx >= 0 ? base.slice(sepIdx + 1) : '');
        qs.set('px', String(snap.px));
        if (Number.isFinite(snap.py)) qs.set('py', String(snap.py));
        qs.set('pz', String(snap.pz));
        if (Number.isFinite(snap.pyaw)) qs.set('pyaw', String(snap.pyaw));
        return `${path}?${qs.toString()}${hash}`;
      } catch (_) {
        return urlStr;
      }
    }

    global.GHIBLI_RPG = global.GHIBLI_RPG || {};
    global.GHIBLI_RPG.saveCurrentWorldPosition = saveCurrentWorldPosition;

    document.addEventListener('click', (ev) => {
      const a = ev.target && ev.target.closest && ev.target.closest('a[href]');
      if (!a) return;
      const rawHref = a.getAttribute('href') || '';
      if (!/(cottage\.html|backpack\.html|equipment\.html)/i.test(rawHref)) return;
      const snap = saveCurrentWorldPosition();
      if (/cottage\.html/i.test(rawHref)) {
        a.setAttribute('href', appendPosToUrl(rawHref, snap));
      }
    }, true);

    function openMyCottage() {
      const NAV = global.GHIBLI_RPG && global.GHIBLI_RPG.NAV;
      const lang = langOf();
      const file = isChoco ? 'chocolate-world.html' : 'candy-clay-world.html';
      const snap = saveCurrentWorldPosition();
      const baseUrl = NAV && NAV.withReturn ? NAV.withReturn('cottage.html', file, lang) : 'cottage.html';
      global.location.href = appendPosToUrl(baseUrl, snap);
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
      const lang = langOf();
      const isEn = lang === 'en';
      const activeHouseId = (st.cottage && st.cottage.activeHouseId) || null;
      const sig = `${activeHouseId || 'none'}|${st.nickname || ''}|${lang}`;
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
        const nick = st.nickname || (isEn ? 'Traveler' : '旅人');
        cottageSignSprite = makeSignSprite(
          isEn ? `🏠 ${nick}’s Cottage` : `🏠 ${nick}的小屋`,
          'rgba(255, 250, 240, 0.95)', '#4b9c6e', '#264d36'
        );
        cottageSignSprite.position.y = 4.05;
        cottagePreviewGroup.add(cottageSignSprite);
      }

      updateDockBadges(st, Store);
    }

    /* ---------------- Host NPC Dialog Modal ---------------- */
    let npcRuleStep = 0;
    let npcClaimFeedback = '';

    function openHostNpcDialog(startStep) {
      if (typeof startStep === 'number') npcRuleStep = startStep;
      const lang = langOf();
      const isEn = lang === 'en';
      const npcId = isChoco ? 'npc_choco_host' : 'npc_candy_host';
      const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
      const BD = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
      const hero = (Store && Store.getHeroInfo && Store.getHeroInfo()) || { zh: '旅人', en: 'Traveler' };
      const npcMgr = global.GHIBLI_RPG && (global.GHIBLI_RPG.NpcManager || global.GHIBLI_RPG.NPCManager);
      const rawNpc = npcMgr && (
        (typeof npcMgr.getNpcData === 'function' && npcMgr.getNpcData(worldId, { id: npcId })) ||
        (npcMgr.WORLDS && npcMgr.WORLDS[worldId] && npcMgr.WORLDS[worldId][npcId]) ||
        (typeof npcMgr.getWorldNpcData === 'function' && npcMgr.getWorldNpcData(worldId, npcId))
      );
      const npcData = rawNpc && rawNpc.name && rawNpc.name !== 'npc_unknown' ? rawNpc : null;

      let dlg = document.getElementById('by-npc-modal');
      if (!dlg) {
        dlg = document.createElement('div');
        dlg.id = 'by-npc-modal';
        dlg.className = 'ui-modal ui-scope';
        dlg.innerHTML = `
          <div class="ui-modal-card ui-sheet" style="max-width:640px;height:auto;max-height:88vh;">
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
        : (isChoco
          ? (isEn ? 'Cocoa Atelier · Uncle Brown' : '可可齿轮匠师 · 布朗大叔')
          : (isEn ? 'Candy Clay Host · Peach' : '彩泥甜品工坊主 · 蜜桃姐姐'));
      dlg.querySelector('#by-npc-role').textContent = npcData
        ? (isEn ? npcData.roleEn : npcData.role)
        : (isEn ? 'Backyard Guide' : '后花园引导员');

      const talkRes = (Store && typeof Store.markCandyChocoNpcTalked === 'function')
        ? Store.markCandyChocoNpcTalked()
        : null;
      const chapters = (BD && Array.isArray(BD.NPC_RULE_CHAPTERS) && BD.NPC_RULE_CHAPTERS) || [];
      if (npcRuleStep < 0) npcRuleStep = 0;
      if (chapters.length && npcRuleStep >= chapters.length) npcRuleStep = chapters.length - 1;
      if (chapters.length && npcRuleStep === chapters.length - 1 && Store && Store.markBackyardRulesLearned) {
        Store.markBackyardRulesLearned();
      }

      const st = Store ? Store.getState() : { level: 1, backyard: {} };
      const by = st.backyard || {};
      const curChap = chapters[npcRuleStep] || null;
      const speakerName = isChoco ? (isEn ? 'Uncle Brown' : '布朗大叔') : (isEn ? 'Peach' : '蜜桃姐姐');
      const heroName = isEn ? hero.en : hero.zh;

      const talkUnlockHtml = (talkRes && talkRes.firstTime) ? `
        <div class="ui-card" style="padding:10px 12px;border-color:var(--ui-good);background:var(--ui-good-soft);font-size:12.8px;">
          ✨ <b>${isEn ? 'Candy-Choco Guide Met!' : '已与糖巧世界向导结识！'}</b>
          ${isEn
            ? 'The seal on Grand Dragon Overlord in Dragon Masters World is now lifted! Return via the golden Dragon Portal to challenge the Boss (free 1st plots & 1st cottage unlock at Lv.30).'
            : '驯龙大师世界大Boss「苍穹古龙」的封印已为你解开！通过金色隧道返回驯龙世界即可迎战大Boss（提示：第一块后花园地块与购置第一套小屋需达到 <b>Lv.30</b> 开启）。'}
        </div>
      ` : '';

      let giftBoxHtml = '';
      if (by.starterPlotsClaimed) {
        giftBoxHtml = `
          <div class="ui-card" style="padding:10px 12px;border-color:var(--ui-good);background:var(--ui-good-soft);font-size:13px;">
            ✅ <b>${isEn ? 'Starter Plots Claimed!' : '已领取第一块晶地、药地与钓鱼位！'}</b>
            ${isEn ? 'Expand every +20 levels (Lv.50 / 70 / 90 / 110, cap 5). Your first cottage also unlocks at Lv.30.' : '之后角色每升 20 级（Lv.50 / 70 / 90 / 110）可在园内购买新地块（5 块封顶）。'}
          </div>
        `;
      } else if (by.rulesLearned) {
        if ((st.level || 1) >= 30) {
          giftBoxHtml = `
            <div class="ui-card" style="padding:12px;border-color:var(--ui-gold);background:var(--ui-gold-soft);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
              <div style="font-size:13px;">
                🎁 <b>${isEn ? 'All 3 Rules Learned & Lv.30+ Reached!' : '太棒啦！你已学会全部 3 项规则并达到 Lv.30！'}</b><br/>
                <span>${isEn ? 'Claim your FREE 1st Crystal Plot, Herb Plot & Fishing Spot (first cottage also unlocked)!' : '点击即可免费领取你的第 1 块晶石地、第 1 块草药地和第 1 个钓鱼位（同时已可购买第一套小屋）！'}</span>
              </div>
              <button type="button" class="ui-btn is-warm" id="by-npc-claim-starter">🎁 ${isEn ? 'Claim Free Starter Plots' : '免费领取第一块地与钓位'}</button>
            </div>
          `;
        } else {
          giftBoxHtml = `
            <div class="ui-card" style="padding:10px 12px;border-color:var(--ui-gold);background:var(--ui-inset-bg);font-size:13px;">
              🌟 <b>${isEn ? 'All 3 Rules Learned! Boss Unsealed!' : '已听完 3 段规则！已解封古龙！'}</b>
              ${isEn ? `Current Lv.${st.level}. You have already lifted the seal on Grand Dragon Overlord—return to Dragon Masters World to defeat it and reach <b>Lv.30</b>, then come right back to claim your free starter plots & buy your first cottage!` : `你已经认识这里啦（当前 <b>Lv.${st.level}</b>）！现在就可以先回驯龙大师世界击败「苍穹古龙」升到 <b>Lv.30</b>，届时系统会提醒你回来免费领第一块晶地、药地与钓鱼位，并购买第一套小屋哦！`}
            </div>
          `;
        }
      } else {
        giftBoxHtml = `
          <div class="ui-card" style="padding:10px 12px;background:var(--ui-inset-bg);font-size:12.5px;">
            📖 ${isEn ? `Read all 3 garden rules (${npcRuleStep + 1}/3) to unlock your Lv.30 free starter plots gift (1st cottage also requires Lv.30)!` : `按顺序看完 3 个园子的规则介绍（当前第 ${npcRuleStep + 1}/3 段），达到 <b>Lv.30</b> 即可免费获赠第 1 块晶地、药地与钓鱼位（购买第一套小屋同样需 Lv.30）！`}
          </div>
        `;
      }

      const body = dlg.querySelector('#by-npc-body');
      body.innerHTML = `
        ${talkUnlockHtml}
        <div class="ui-tabs" style="display:flex;flex-wrap:wrap;gap:6px;">
          ${chapters.map((c, idx) => `
            <button type="button" class="ui-tab ${idx === npcRuleStep ? 'is-active' : ''}" data-npc-step="${idx}">
              ${c.icon} ${isEn ? c.titleEn : c.title}
            </button>
          `).join('')}
        </div>
        ${curChap ? `
          <div class="ui-card" style="padding:13px 14px;line-height:1.65;font-size:13.5px;">
            <div style="font-weight:800;margin-bottom:6px;">${curChap.icon} ${isEn ? curChap.titleEn : curChap.title}</div>
            <div><b>${speakerName} → ${heroName}:</b> ${isEn ? curChap.textEn : curChap.text}</div>
          </div>
        ` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <button type="button" class="ui-btn is-sm" id="by-npc-prev" ${npcRuleStep <= 0 ? 'disabled' : ''}>← ${isEn ? 'Prev Rule' : '上一段规则'}</button>
          <span style="font-size:12px;font-weight:700;opacity:0.75;">${npcRuleStep + 1} / ${chapters.length || 1}</span>
          <button type="button" class="ui-btn is-primary is-sm" id="by-npc-next" ${npcRuleStep >= chapters.length - 1 ? 'disabled' : ''}>${isEn ? 'Next Rule' : '下一段规则'} →</button>
        </div>
        ${giftBoxHtml}
        ${npcClaimFeedback ? `<div style="font-size:12.5px;font-weight:800;color:var(--ui-good);text-align:center;">${npcClaimFeedback}</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:4px;">
          <button type="button" class="ui-btn is-primary" data-npcq="crystal">💎 ${isEn ? 'Crystal Garden' : '晶石园'}</button>
          <button type="button" class="ui-btn is-primary" data-npcq="herb">🌿 ${isEn ? 'Herb Garden' : '草药园'}</button>
          <button type="button" class="ui-btn is-primary" data-npcq="pond">🎣 ${isEn ? 'Fish Pond' : '鱼塘垂钓'}</button>
          <button type="button" class="ui-btn is-warm" data-npcq="bazaar">🏪 ${isEn ? 'Bazaar' : '糖巧集市'}</button>
          <button type="button" class="ui-btn" data-npcq="cottage">🏠 ${isEn ? 'My Cottage' : '我的小屋'}</button>
          <button type="button" class="ui-btn" data-npcq="friends">🤝 ${isEn ? 'Friends' : '背包好友'}</button>
        </div>
      `;

      body.querySelectorAll('[data-npc-step]').forEach((b) => {
        b.onclick = () => { npcClaimFeedback = ''; openHostNpcDialog(Number(b.dataset.npcStep) || 0); };
      });
      const prevBtn = body.querySelector('#by-npc-prev');
      if (prevBtn) prevBtn.onclick = () => { npcClaimFeedback = ''; openHostNpcDialog(npcRuleStep - 1); };
      const nextBtn = body.querySelector('#by-npc-next');
      if (nextBtn) nextBtn.onclick = () => { npcClaimFeedback = ''; openHostNpcDialog(npcRuleStep + 1); };
      const claimBtn = body.querySelector('#by-npc-claim-starter');
      if (claimBtn && Store && Store.claimStarterBackyardPlots) {
        claimBtn.onclick = () => {
          const r = Store.claimStarterBackyardPlots();
          npcClaimFeedback = r.ok
            ? (isEn ? '🎁 Gifted 1st Crystal Plot, Herb Plot & Fishing Spot!' : '🎁 领取成功！已获得第 1 块晶地、药地与钓鱼位！')
            : r.reason;
          syncFromStore();
          openHostNpcDialog(npcRuleStep);
        };
      }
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
              const I18N = global.GHIBLI_RPG && global.GHIBLI_RPG.I18N;
              global.location.href = I18N && I18N.withLang ? I18N.withLang('backpack.html?tab=friends', lang) : 'backpack.html?tab=friends';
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
      const isEn = langOf() === 'en';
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
      btnNpc.textContent = isChoco ? (isEn ? '💬 Uncle Brown' : '💬 布朗大叔') : (isEn ? '💬 Peach' : '💬 蜜桃姐姐');
      btnCot.textContent = isEn ? '🏠 My Cottage' : '🏠 我的小屋';
      const cryBase = isEn ? '💎 Crystal' : '💎 晶石园';
      const herbBase = isEn ? '🌿 Herbs' : '🌿 草药园';
      const pondBase = isEn ? '🎣 Pond' : '🎣 鱼塘';
      const bazBase = isEn ? '🏪 Bazaar' : '🏪 糖巧集市';
      btnCry.textContent = cr ? `${cryBase} (${cr}✓)` : cryBase;
      btnHerb.textContent = hr ? `${herbBase} (${hr}✓)` : herbBase;
      btnPond.textContent = pr ? `${pondBase} (${pr}✓)` : pondBase;
      btnBaz.textContent = sold ? `${bazBase} (${sold}💰)` : bazBase;
    }

    function applyLanguage() {
      const isEn = langOf() === 'en';
      for (const s of bilingualSigns) {
        if (s.sprite && s.sprite.userData && typeof s.sprite.userData.redraw === 'function') {
          s.sprite.userData.redraw(isEn ? s.en : s.zh);
        }
      }
      if (nearestTarget && promptPill.style.display === 'block') {
        promptPill.textContent = `[F] ${isEn ? nearestTarget.labelEn : nearestTarget.labelZh}`;
      }
      const dlg = document.getElementById('by-npc-modal');
      if (dlg && dlg.classList.contains('is-open')) {
        openHostNpcDialog(npcRuleStep);
      }
      syncFromStore();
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
    if (global.GHIBLI_RPG && global.GHIBLI_RPG.I18N && typeof global.GHIBLI_RPG.I18N.subscribe === 'function') {
      global.GHIBLI_RPG.I18N.subscribe(() => applyLanguage());
    }
    applyLanguage();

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

    if (global.GHIBLI_RPG && global.GHIBLI_RPG.BackyardWorldScene) {
      global.GHIBLI_RPG.BackyardWorldScene.openHostDialog = (step = 0) => openHostNpcDialog(step);
    }

    return { group: root, update, syncFromStore, openHostNpcDialog, setLanguage: applyLanguage };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BackyardWorldScene = { mount };
})(window);
