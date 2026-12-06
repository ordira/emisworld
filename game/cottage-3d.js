(function (global) {
  'use strict';

  function createCottageStage(THREE, OrbitControls, container) {
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf6eef8);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(9.8, 7.6, 11.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5.0;
    controls.maxDistance = 22.0;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 2.9, 0);
    controls.update();

    const hemiLight = new THREE.HemisphereLight(0xfff8f0, 0xd8c6b8, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
    sunLight.position.set(8, 13, 9);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -7.5;
    sunLight.shadow.camera.right = 7.5;
    sunLight.shadow.camera.top = 7.5;
    sunLight.shadow.camera.bottom = -7.5;
    scene.add(sunLight);

    const roomLight = new THREE.PointLight(0xffe4a0, 0.85, 11, 1.5);
    roomLight.position.set(1.45, 2.45, 0.1);
    scene.add(roomLight);

    const roomLight2F = new THREE.PointLight(0xffe4a0, 0.72, 10, 1.5);
    roomLight2F.position.set(1.55, 5.25, -0.1);
    scene.add(roomLight2F);

    // Garden Pedestal Base (sized for 2-story cottages)
    const gardenGroup = new THREE.Group();
    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.9, 0.36, 40),
      new THREE.MeshStandardMaterial({ color: 0xaee8ba, roughness: 0.9 })
    );
    grass.position.y = -0.22;
    grass.receiveShadow = true;
    gardenGroup.add(grass);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(5.52, 0.14, 10, 56),
      new THREE.MeshStandardMaterial({ color: 0xf4e4cb, roughness: 0.85 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.04;
    gardenGroup.add(rim);

    for (let i = 0; i < 4; i++) {
      const stone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.32, 0.08, 12),
        new THREE.MeshStandardMaterial({ color: 0xffe4b8, roughness: 0.8 })
      );
      stone.position.set(0.55 + (i % 2 ? 0.24 : -0.18), -0.02, 2.95 + i * 0.44);
      stone.receiveShadow = true;
      gardenGroup.add(stone);
    }
    scene.add(gardenGroup);

    const houseSlot = new THREE.Group();
    const itemsGroup = new THREE.Group();
    scene.add(houseSlot, itemsGroup);

    // Selection ring gizmo for highlighting the active / previewed item
    const gizmoMat = new THREE.MeshBasicMaterial({ color: 0xff9f43, transparent: true, opacity: 0.9 });
    const gizmoRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.032, 8, 32), gizmoMat);
    gizmoRing.rotation.x = Math.PI / 2;
    const selectionGizmo = new THREE.Group();
    selectionGizmo.visible = false;
    selectionGizmo.add(gizmoRing);
    scene.add(selectionGizmo);

    const mountedItems = new Map();
    let selectedInstanceId = null;
    let interactive = true;
    const callbacks = {
      onSelectInstance: null,
      onTransformChange: null,
      onSelectSlot: null
    };

    let nightMode = false;
    let currentHouseId = null;
    let mountedHouseId = undefined;
    let activeHouseInstance = null;
    let houseLoadSeq = 0;
    let currentItems = [];

    function clearGroup(g) {
      while (g.children.length) {
        g.remove(g.children[0]);
      }
    }

    function mat(color, opts = {}) {
      return new THREE.MeshStandardMaterial({
        color,
        roughness: opts.roughness !== undefined ? opts.roughness : 0.65,
        metalness: opts.metalness !== undefined ? opts.metalness : 0.08,
        emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
        emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0,
        transparent: Boolean(opts.transparent),
        opacity: opts.opacity !== undefined ? opts.opacity : 1
      });
    }

    function buildEmptyPlot() {
      const g = new THREE.Group();
      const pad = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.16, 4.6), mat(0xf6e8d2));
      pad.position.y = 0.03;
      const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 8), mat(0x9b6b43));
      signPost.position.set(0, 0.65, 0);
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.1), mat(0xfff3d8));
      signBoard.position.set(0, 1.18, 0.04);
      g.add(pad, signPost, signBoard);
      return g;
    }

    function buildFallbackHouse(houseId) {
      const bd = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
      const def = bd && bd.getHouseDef && bd.getHouseDef(houseId);
      if (!def) return buildEmptyPlot();
      const pal = def.palette;
      const g = new THREE.Group();
      const floor = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, 5.0), mat(pal.floor, { roughness: 0.75 }));
      floor.position.set(0, 0.06, 0);
      const floor2 = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.2, 4.9), mat(pal.floor, { roughness: 0.75 }));
      floor2.position.set(0, 2.91, 0);
      const backW = new THREE.Mesh(new THREE.BoxGeometry(6.2, 5.65, 0.22), mat(pal.wall));
      backW.position.set(0, 2.83, -2.39);
      const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.65, 5.0), mat(pal.wall));
      leftW.position.set(-2.99, 2.83, 0);
      const ceiling = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.22, 5.35), mat(pal.trim || pal.roof));
      ceiling.position.set(0, 5.77, 0);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 1.85, 4), mat(pal.roof));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 6.72;
      g.add(floor, floor2, backW, leftW, ceiling, roof);
      return g;
    }

    const rugTexCache = {};
    function makePatternedRugTexture(decorId) {
      if (rugTexCache[decorId]) return rugTexCache[decorId];
      if (typeof document === 'undefined' || typeof THREE.CanvasTexture !== 'function') return null;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 256;
      const ctx = c.getContext('2d');
      if (!ctx) return null;

      if (decorId === 'rug_streamline_sunset') {
        ctx.fillStyle = '#d96b43';
        ctx.fillRect(0, 0, 512, 256);
        const layers = [
          { y0: 40, y1: 110, y2: 18, y3: 75, col: '#f6a87b' },
          { y0: 95, y1: 155, y2: 65, y3: 135, col: '#fdf4e3' },
          { y0: 148, y1: 85, y2: 205, y3: 155, col: '#7fb09d' },
          { y0: 198, y1: 238, y2: 168, y3: 218, col: '#e8b85b' }
        ];
        for (const l of layers) {
          ctx.fillStyle = l.col;
          ctx.beginPath();
          ctx.moveTo(0, l.y0);
          ctx.bezierCurveTo(170, l.y1, 340, l.y2, 512, l.y3);
          ctx.lineTo(512, 256);
          ctx.lineTo(0, 256);
          ctx.closePath();
          ctx.fill();
        }
      } else if (decorId === 'rug_streamline_ocean') {
        ctx.fillStyle = '#234c8a';
        ctx.fillRect(0, 0, 512, 256);
        const layers = [
          { y0: 50, y1: 120, y2: 20, y3: 88, col: '#3898b0' },
          { y0: 108, y1: 42, y2: 176, y3: 112, col: '#8ad8e8' },
          { y0: 154, y1: 210, y2: 125, y3: 175, col: '#f8fbff' },
          { y0: 202, y1: 170, y2: 238, y3: 212, col: '#f0cf88' }
        ];
        for (const l of layers) {
          ctx.fillStyle = l.col;
          ctx.beginPath();
          ctx.moveTo(0, l.y0);
          ctx.bezierCurveTo(165, l.y1, 345, l.y2, 512, l.y3);
          ctx.lineTo(512, 256);
          ctx.lineTo(0, 256);
          ctx.closePath();
          ctx.fill();
        }
      } else if (decorId === 'rug_stripe_rainbow') {
        const stripes = [
          [28, '#fbf5e8'], [24, '#e87a5d'], [20, '#f0bf52'],
          [24, '#5aa99b'], [18, '#fbf5e8'], [26, '#f5a7be'],
          [24, '#385a8c'], [22, '#f0bf52'], [28, '#e87a5d'], [42, '#fbf5e8']
        ];
        let y = 0;
        for (const [h, col] of stripes) {
          ctx.fillStyle = col;
          ctx.fillRect(0, y, 512, h);
          y += h;
        }
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        for (let sx = 8; sx < 512; sx += 16) ctx.fillRect(sx, 0, 2, 256);
      } else if (decorId === 'rug_hui_geometric') {
        ctx.fillStyle = '#f6ebd8';
        ctx.fillRect(0, 0, 512, 256);
        ctx.strokeStyle = '#c85838';
        ctx.lineWidth = 10;
        ctx.strokeRect(12, 12, 488, 232);
        ctx.strokeStyle = '#233b6e';
        ctx.lineWidth = 5;
        ctx.strokeRect(28, 28, 456, 200);
        // Repeating Hui meander blocks around the perimeter
        ctx.strokeStyle = '#233b6e';
        ctx.lineWidth = 3;
        const step = 32;
        for (let x = 44; x <= 440; x += step) {
          for (const by of [38, 198]) {
            ctx.strokeRect(x, by, 20, 18);
            ctx.strokeRect(x + 5, by + 5, 10, 8);
          }
        }
        for (let y = 62; y <= 170; y += step) {
          for (const bx of [40, 452]) {
            ctx.strokeRect(bx, y, 20, 18);
            ctx.strokeRect(bx + 5, y + 5, 10, 8);
          }
        }
        ctx.fillStyle = '#e5b34f';
        ctx.fillRect(104, 82, 304, 92);
        ctx.strokeStyle = '#c85838';
        ctx.lineWidth = 4;
        ctx.strokeRect(114, 90, 284, 76);
      }

      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      rugTexCache[decorId] = tex;
      return tex;
    }

    function buildLampModel(lampId) {
      const bd = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
      const def = bd && bd.getDecorDef && bd.getDecorDef(lampId);
      if (!def) return null;

      const g = new THREE.Group();
      const lightCol = def.lightColor || 0xffe4a0;
      g.userData.lightColor = lightCol;
      g.userData.lightIntensity = def.lightIntensity || 1.5;
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), mat(0x6b5344));
      cord.position.y = -0.21;

      const bulbMat = mat(lightCol, {
        emissive: lightCol,
        emissiveIntensity: nightMode ? 1.45 : 0.75
      });

      if (lampId === 'lamp_crystal_prism') {
        g.add(cord);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 20), mat(0xdceeff, { metalness: 0.7 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.45;
        g.add(ring);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), bulbMat);
          shard.scale.set(0.6, 1.5, 0.6);
          shard.position.set(Math.cos(a) * 0.38, -0.58, Math.sin(a) * 0.38);
          g.add(shard);
        }
      } else if (lampId === 'lamp_cloud_moon' || lampId === 'lamp_starry_halo') {
        g.add(cord);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 10, 24), bulbMat);
        halo.position.y = -0.52;
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), bulbMat);
        core.position.y = -0.52;
        g.add(halo, core);
      } else if (lampId === 'lamp_bamboo_trio') {
        const woodCanopy = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 18), mat(0x8d5524));
        woodCanopy.position.y = -0.025;
        g.add(woodCanopy);
        const specs = [
          { x: -0.04, z: -0.08, len: 0.32, rTop: 0.12, rBot: 0.22, h: 0.26 },
          { x: 0.24, z: 0.14, len: 0.56, rTop: 0.14, rBot: 0.25, h: 0.28 },
          { x: -0.22, z: 0.16, len: 0.80, rTop: 0.16, rBot: 0.32, h: 0.24 }
        ];
        const caneMat = mat(0xd89f4e, { roughness: 0.78, transparent: true, opacity: 0.88 });
        const rimMat = mat(0x7c481c, { roughness: 0.7 });
        for (const sp of specs) {
          const cWire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, sp.len, 6), mat(0x5b3a22));
          cWire.position.set(sp.x, -sp.len / 2, sp.z);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 10), rimMat);
          cap.position.set(sp.x, -sp.len - 0.02, sp.z);
          const shade = new THREE.Mesh(new THREE.CylinderGeometry(sp.rTop, sp.rBot, sp.h, 14, 1, true), caneMat);
          shade.position.set(sp.x, -sp.len - sp.h / 2, sp.z);
          const botRim = new THREE.Mesh(new THREE.TorusGeometry(sp.rBot, 0.018, 6, 18), rimMat);
          botRim.rotation.x = Math.PI / 2;
          botRim.position.set(sp.x, -sp.len - sp.h, sp.z);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bulbMat);
          bulb.position.set(sp.x, -sp.len - sp.h * 0.45, sp.z);
          g.add(cWire, cap, shade, botRim, bulb);
        }
      } else if (lampId === 'lamp_sputnik_halo') {
        const brass = mat(0xd8a846, { metalness: 0.78, roughness: 0.25 });
        const darkArm = mat(0x252830, { metalness: 0.6, roughness: 0.35 });
        const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 16), brass);
        canopy.position.y = -0.025;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8), darkArm);
        stem.position.y = -0.22;
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 20), brass);
        hub.position.y = -0.45;
        const hubGlow = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 8, 22), bulbMat);
        hubGlow.rotation.x = Math.PI / 2;
        hubGlow.position.y = -0.45;
        g.add(canopy, stem, hub, hubGlow);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const r = i % 2 === 0 ? 0.62 : 0.44;
          const yOff = -0.43 + (i % 3 === 0 ? 0.08 : (i % 3 === 1 ? -0.04 : 0.02));
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, r, 6), darkArm);
          arm.rotation.z = Math.PI / 2;
          arm.rotation.y = -a;
          arm.position.set(Math.cos(a) * (r / 2), (yOff - 0.45) / 2, Math.sin(a) * (r / 2));
          g.add(arm);
          if (i % 2 === 0) {
            const rRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 20), brass);
            rRing.rotation.x = Math.PI / 2;
            rRing.position.set(Math.cos(a) * (r + 0.08), yOff, Math.sin(a) * (r + 0.08));
            const rGlow = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.014, 6, 18), bulbMat);
            rGlow.rotation.x = Math.PI / 2;
            rGlow.position.copy(rRing.position);
            g.add(rRing, rGlow);
          } else {
            const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bulbMat);
            globe.position.set(Math.cos(a) * (r + 0.05), yOff, Math.sin(a) * (r + 0.05));
            g.add(globe);
          }
        }
      } else if (lampId === 'lamp_linear_ring_bar') {
        const brass = mat(0xd8ac52, { metalness: 0.72, roughness: 0.25 });
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.14), brass);
        canopy.position.set(-0.32, -0.02, 0);
        const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 8), brass);
        rodL.position.set(-0.46, -0.24, 0);
        const rodR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.48, 8), brass);
        rodR.position.set(0.55, -0.24, 0);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.48, 10), brass);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(0.08, -0.48, 0);
        const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 26), bulbMat);
        ringOuter.position.set(-0.28, -0.48, 0);
        const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 24), bulbMat);
        ringInner.position.set(-0.48, -0.48, 0.04);
        g.add(canopy, rodL, rodR, bar, ringOuter, ringInner);
        for (const [bx, by, bz] of [[0.02, -0.42, 0.05], [0.24, -0.52, -0.04], [0.46, -0.42, 0.04], [0.68, -0.53, -0.02]]) {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), bulbMat);
          orb.position.set(bx, by, bz);
          g.add(orb);
        }
      } else if (lampId === 'lamp_triple_black_rings') {
        const blk = mat(0x1f242c, { metalness: 0.45, roughness: 0.35 });
        const crystal = mat(0xdff4ff, { emissive: 0xffffff, emissiveIntensity: nightMode ? 1.1 : 0.5 });
        const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), blk);
        canopy.position.y = -0.03;
        g.add(canopy);
        const tiers = [
          { r: 0.56, y: -0.42 },
          { r: 0.40, y: -0.66 },
          { r: 0.25, y: -0.88 }
        ];
        for (const t of tiers) {
          const outer = new THREE.Mesh(new THREE.TorusGeometry(t.r, 0.028, 8, 28), blk);
          outer.rotation.x = Math.PI / 2;
          outer.position.y = t.y;
          const inner = new THREE.Mesh(new THREE.TorusGeometry(t.r - 0.02, 0.015, 6, 28), bulbMat);
          inner.rotation.x = Math.PI / 2;
          inner.position.y = t.y - 0.01;
          const joint = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), crystal);
          joint.position.set(0, t.y, t.r);
          const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, Math.abs(t.y), 6), blk);
          wire.position.set(t.r * 0.4, t.y / 2, -t.r * 0.4);
          g.add(outer, inner, joint, wire);
        }
      } else if (lampId === 'lamp_brass_six_island') {
        const brass = mat(0xd2a85a, { metalness: 0.72, roughness: 0.28 });
        const glassMat = mat(0xf6fcff, { transparent: true, opacity: 0.65, emissive: lightCol, emissiveIntensity: nightMode ? 0.85 : 0.35 });
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.16), brass);
        plate.position.y = -0.022;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.56, 10), brass);
        bar.rotation.z = Math.PI / 2;
        bar.position.y = -0.44;
        g.add(plate, bar);
        for (const rx of [-0.24, 0.24]) {
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 8), brass);
          rod.position.set(rx, -0.22, 0);
          g.add(rod);
        }
        for (let i = 0; i < 6; i++) {
          const lx = -0.65 + i * 0.26;
          const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.05, 8), brass);
          collar.position.set(lx, -0.49, 0);
          const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.18, 8), glassMat);
          bell.position.set(lx, -0.60, 0);
          const bCore = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), bulbMat);
          bCore.position.set(lx, -0.59, 0);
          g.add(collar, bell, bCore);
        }
      } else if (lampId === 'lamp_geometric_frames') {
        const blk = mat(0x232730, { metalness: 0.4, roughness: 0.4 });
        const hub = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.36), blk);
        hub.position.y = -0.035;
        g.add(hub);
        const addRectFrame = (w, d, cx, cy, cz, ry) => {
          const grp = new THREE.Group();
          grp.position.set(cx, cy, cz);
          grp.rotation.y = ry || 0;
          const t = 0.04;
          const h = 0.045;
          const bF = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), blk); bF.position.z = d / 2;
          const bB = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), blk); bB.position.z = -d / 2;
          const bL = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), blk); bL.position.x = -w / 2;
          const bR = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), blk); bR.position.x = w / 2;
          const gF = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.02, 0.025), bulbMat); gF.position.set(0, -0.02, d / 2 - 0.025);
          const gB = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.02, 0.025), bulbMat); gB.position.set(0, -0.02, -d / 2 + 0.025);
          const gL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, d - 0.04), bulbMat); gL.position.set(-w / 2 + 0.025, -0.02, 0);
          const gR = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, d - 0.04), bulbMat); gR.position.set(w / 2 - 0.025, -0.02, 0);
          grp.add(bF, bB, bL, bR, gF, gB, gL, gR);
          g.add(grp);
        };
        addRectFrame(0.86, 0.56, 0.24, -0.10, -0.06, 0.08);
        addRectFrame(0.82, 0.52, -0.26, -0.11, 0.08, 0.06);
        addRectFrame(0.62, 0.44, -0.12, -0.18, -0.10, -0.05);
        addRectFrame(0.56, 0.42, 0.20, -0.19, 0.14, 0.04);
      } else if (lampId === 'lamp_crystal_rain_tubes') {
        const brass = mat(0xd4ae62, { metalness: 0.72, roughness: 0.28 });
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.045, 0.56), brass);
        canopy.position.y = -0.022;
        g.add(canopy);
        for (let i = 0; i < 11; i++) {
          const ang = i * 1.15;
          const rad = 0.06 + (i % 3) * 0.085;
          const x = Math.cos(ang) * rad;
          const z = Math.sin(ang) * rad;
          const drop = 0.24 + (i / 10) * 0.62;
          const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, drop, 6), brass);
          wire.position.set(x, -drop / 2, z);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 8), brass);
          cap.position.set(x, -drop - 0.03, z);
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8), bulbMat);
          tube.position.set(x, -drop - 0.18, z);
          g.add(wire, cap, tube);
        }
      } else {
        g.add(cord);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.34, 14), bulbMat);
        shade.position.y = -0.5;
        g.add(shade);
      }
      return g;
    }

    function buildLuxurySofaUnit(styleKey, seats) {
      const u = new THREE.Group();
      const pal = {
        cream: { shell: 0xf6efe4, cush: 0xfbf7f0, trim: 0x3b2419, gold: 0xd9b363, pillow1: 0xc29e7a, pillow2: 0xebe0cf },
        navy:  { shell: 0x15356e, cush: 0x1b4287, trim: 0x102854, gold: 0xe3bd5e, pillow1: 0x204d9c, pillow2: 0xd8b45c },
        grey:  { shell: 0xbec4cc, cush: 0xd2d7de, trim: 0x9ea5af, gold: 0xd9b66c, pillow1: 0xe8d5d0, pillow2: 0xf7f3ee }
      }[styleKey] || { shell: 0xf6efe4, cush: 0xfbf7f0, trim: 0x3b2419, gold: 0xd9b363, pillow1: 0xc29e7a, pillow2: 0xebe0cf };

      const W = seats === 1 ? 0.94 : 1.68;
      const D = 0.84;
      const innerW = W - 0.34;
      const goldMat = mat(pal.gold, { metalness: 0.78, roughness: 0.22 });
      const shellMat = mat(pal.shell, { roughness: styleKey === 'navy' || styleKey === 'grey' ? 0.72 : 0.82 });
      const cushMat = mat(pal.cush, { roughness: 0.8 });

      // Legs / Gold Plinth
      if (styleKey === 'grey') {
        for (const [lx, lz] of [[-W / 2 + 0.12, -D / 2 + 0.12], [W / 2 - 0.12, -D / 2 + 0.12], [-W / 2 + 0.12, D / 2 - 0.12], [W / 2 - 0.12, D / 2 - 0.12]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 0.16, 8), goldMat);
          leg.position.set(lx, 0.08, lz);
          u.add(leg);
        }
      } else {
        for (const [lx, lz] of [[-W / 2 + 0.12, -D / 2 + 0.12], [W / 2 - 0.12, -D / 2 + 0.12], [-W / 2 + 0.12, D / 2 - 0.12], [W / 2 - 0.12, D / 2 - 0.12]]) {
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.11), goldMat);
          foot.position.set(lx, 0.035, lz);
          u.add(foot);
        }
      }

      const baseY = styleKey === 'grey' ? 0.14 : 0.06;
      const base = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.24, D - 0.04), shellMat);
      base.position.set(0, baseY + 0.12, 0);
      base.castShadow = true;
      u.add(base);

      // Backrest & arms
      const back = new THREE.Mesh(new THREE.BoxGeometry(W, 0.56, 0.20), shellMat);
      back.position.set(0, baseY + 0.42, -D / 2 + 0.10);
      back.castShadow = true;
      u.add(back);

      for (const sx of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, D), shellMat);
        arm.position.set(sx * (W / 2 - 0.09), baseY + 0.36, 0);
        arm.castShadow = true;
        u.add(arm);

        const armCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, D, 12), shellMat);
        armCap.rotation.x = Math.PI / 2;
        armCap.position.set(sx * (W / 2 - 0.09), baseY + 0.60, 0);
        u.add(armCap);

        if (styleKey === 'cream') {
          const woodPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.045), mat(pal.trim, { roughness: 0.42 }));
          woodPanel.position.set(sx * (W / 2 - 0.09), baseY + 0.31, D / 2 - 0.01);
          const goldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.02), goldMat);
          goldFrame.position.set(sx * (W / 2 - 0.09), baseY + 0.31, D / 2 - 0.025);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 16), goldMat);
          ring.position.set(sx * (W / 2 - 0.09), baseY + 0.46, D / 2 + 0.016);
          u.add(goldFrame, woodPanel, ring);
        } else if (styleKey === 'navy') {
          const gVert = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.50, 0.05), goldMat);
          gVert.position.set(sx * (W / 2 - 0.04), baseY + 0.31, D / 2 - 0.01);
          const gSide = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, D * 0.72), goldMat);
          gSide.position.set(sx * (W / 2 + 0.004), baseY + 0.56, 0.05);
          u.add(gVert, gSide);
        } else if (styleKey === 'grey') {
          const gBand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 0.04), goldMat);
          gBand.position.set(sx * (W / 2 - 0.03), baseY + 0.28, D / 2 - 0.01);
          u.add(gBand);
        }
      }

      if (styleKey === 'navy' || styleKey === 'grey') {
        const frontBar = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, 0.055, 0.03), goldMat);
        frontBar.position.set(0, baseY + 0.03, D / 2 - 0.01);
        u.add(frontBar);
      }

      // Channeled vertical ribs (cream & grey) or Chesterfield tufts (navy)
      if (styleKey === 'cream' || styleKey === 'grey') {
        const ribCount = seats === 1 ? 5 : 9;
        for (let r = 0; r < ribCount; r++) {
          const rx = -innerW * 0.44 + (r / Math.max(1, ribCount - 1)) * (innerW * 0.88);
          const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 10), shellMat);
          rib.position.set(rx, baseY + 0.48, -D / 2 + 0.21);
          u.add(rib);
        }
      } else {
        const tuftCols = seats === 1 ? 4 : 7;
        for (let row = 0; row < 2; row++) {
          for (let c = 0; c < tuftCols; c++) {
            const tx = -innerW * 0.42 + (c / Math.max(1, tuftCols - 1)) * (innerW * 0.84) + (row % 2 ? 0.04 : -0.02);
            const ty = baseY + 0.36 + row * 0.16;
            const btn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mat(pal.trim));
            btn.position.set(tx, ty, -D / 2 + 0.21);
            u.add(btn);
          }
        }
      }

      // Seat cushion(s)
      const cCount = seats === 1 ? 1 : 2;
      const cGap = 0.03;
      const cW = (innerW - (cCount - 1) * cGap) / cCount;
      for (let i = 0; i < cCount; i++) {
        const cx = cCount === 1 ? 0 : (-innerW / 2 + cW / 2 + i * (cW + cGap));
        const cush = new THREE.Mesh(new THREE.BoxGeometry(cW, 0.14, D - 0.20), cushMat);
        cush.position.set(cx, baseY + 0.29, 0.06);
        u.add(cush);
      }

      // Accent Throw Pillows
      const pillOffsets = seats === 1 ? [[0.14, pal.pillow1, 0.12]] : [[-0.42, pal.pillow1, 0.14], [0.40, pal.pillow2, -0.16]];
      for (const [px, pCol, rz] of pillOffsets) {
        const pill = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.11), mat(pCol, { roughness: 0.85 }));
        pill.position.set(px, baseY + 0.48, -D / 2 + 0.29);
        pill.rotation.x = -0.18;
        pill.rotation.z = rz;
        u.add(pill);
      }

      return u;
    }

    function buildFurnitureModel(decorId) {
      const g = new THREE.Group();
      if (decorId === 'sofa_lux_cream_1' || decorId === 'sofa_lux_cream_2'
        || decorId === 'sofa_lux_navy_1' || decorId === 'sofa_lux_navy_2'
        || decorId === 'sofa_lux_grey_1' || decorId === 'sofa_lux_grey_2') {
        const parts = decorId.split('_');
        const styleKey = parts[2];
        const seats = parts[3] === '1' ? 1 : 2;
        g.add(buildLuxurySofaUnit(styleKey, seats));
      } else if (decorId === 'sofa_set_cream' || decorId === 'sofa_set_navy' || decorId === 'sofa_set_grey') {
        const styleKey = decorId.replace('sofa_set_', '');
        const dbl = buildLuxurySofaUnit(styleKey, 2);
        dbl.position.set(-0.35, 0, -0.25);
        const sgl = buildLuxurySofaUnit(styleKey, 1);
        sgl.position.set(0.95, 0, 0.35);
        sgl.rotation.y = -Math.PI * 0.32;
        g.add(dbl, sgl);
      } else if (decorId === 'sofa_l_teal_cloud') {
        const white = mat(0xf6f9fc, { roughness: 0.55 });
        const teal = mat(0x1f8fa3, { roughness: 0.78 });
        const aqua = mat(0x74ccd9, { roughness: 0.82 });
        const chrome = mat(0xd2d8e0, { metalness: 0.78, roughness: 0.22 });
        for (const [lx, lz] of [[-0.92, -0.34], [0.92, -0.34], [-0.92, 0.32], [0.28, 0.32], [0.28, 0.96], [0.92, 0.96]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 0.15, 8), chrome);
          leg.position.set(lx, 0.075, lz);
          g.add(leg);
        }
        const mainBase = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.18, 0.82), white);
        mainBase.position.set(0, 0.22, -0.02);
        const chaiseBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.70), white);
        chaiseBase.position.set(0.61, 0.22, 0.68);
        const backFrame = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.44, 0.18), white);
        backFrame.position.set(0, 0.50, -0.34);
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.82), white);
        armL.position.set(-0.90, 0.42, -0.02);
        const armR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 1.38), white);
        armR.position.set(0.90, 0.40, 0.30);
        g.add(mainBase, chaiseBase, backFrame, armL, armR);
        // Quilted Two-Tone Cushions + Adjustable Headrests
        for (const cx of [-0.56, 0.0]) {
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.64), teal);
          c.position.set(cx, 0.37, 0.04);
          const bk = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.15), aqua);
          bk.position.set(cx, 0.58, -0.20);
          bk.rotation.x = -0.14;
          const hr = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.13), teal);
          hr.position.set(cx, 0.80, -0.24);
          hr.rotation.x = 0.22;
          g.add(c, bk, hr);
        }
        const chCush = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 1.24), teal);
        chCush.position.set(0.56, 0.37, 0.34);
        const chBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.15), aqua);
        chBack.position.set(0.56, 0.58, -0.20);
        chBack.rotation.x = -0.14;
        const chHr = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.13), teal);
        chHr.position.set(0.56, 0.80, -0.24);
        g.add(chCush, chBack, chHr);
        for (const [px, pz, pCol] of [[-0.64, -0.06, 0xe86b52], [0.06, -0.06, 0xfaf1e6], [0.56, -0.06, 0xe86b52]]) {
          const pill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.10), mat(pCol));
          pill.position.set(px, 0.54, pz);
          pill.rotation.x = -0.2;
          g.add(pill);
        }
      } else if (decorId === 'sofa_l_cream_gold') {
        const cream = mat(0xf6eee0, { roughness: 0.82 });
        const gold = mat(0xd8b15e, { metalness: 0.78, roughness: 0.22 });
        const mainBase = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.26, 0.82), cream);
        mainBase.position.set(0, 0.18, -0.02);
        const chaiseBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.72), cream);
        chaiseBase.position.set(-0.63, 0.18, 0.72);
        const goldFront = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.07, 0.85), gold);
        goldFront.position.set(0.38, 0.04, -0.02);
        const goldChaise = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.07, 1.48), gold);
        goldChaise.position.set(-0.63, 0.04, 0.34);
        const back = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.52, 0.20), cream);
        back.position.set(0, 0.52, -0.34);
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 1.48), cream);
        armL.position.set(-0.90, 0.42, 0.34);
        const armR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.82), cream);
        armR.position.set(0.90, 0.42, -0.02);
        const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.03), gold);
        trimL.position.set(-0.90, 0.36, 1.09);
        const trimR = trimL.clone();
        trimR.position.set(0.90, 0.36, 0.40);
        g.add(mainBase, chaiseBase, goldFront, goldChaise, back, armL, armR, trimL, trimR);
        for (const [cx, cw, cd, cz] of [[-0.56, 0.52, 1.24, 0.34], [0.04, 0.64, 0.66, 0.06], [0.60, 0.44, 0.66, 0.06]]) {
          const cush = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.15, cd), mat(0xfcf7ee));
          cush.position.set(cx, 0.36, cz);
          g.add(cush);
        }
        for (const [px, pCol] of [[-0.58, 0xb87038], [0.02, 0x2c593c], [0.60, 0xc88a48]]) {
          const pill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.11), mat(pCol));
          pill.position.set(px, 0.54, -0.14);
          pill.rotation.x = -0.18;
          g.add(pill);
        }
      } else if (decorId === 'sofa_l_pearl_palace') {
        const pearl = mat(0xfbf8f2, { roughness: 0.78 });
        const gold = mat(0xe3bd5e, { metalness: 0.8, roughness: 0.2 });
        const plinthM = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.10, 0.82), gold);
        plinthM.position.set(0, 0.07, -0.02);
        const plinthC = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.10, 0.76), gold);
        plinthC.position.set(0.62, 0.07, 0.68);
        const plinthRound = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.10, 20), gold);
        plinthRound.position.set(0.62, 0.07, 1.04);
        const bodyM = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.26, 0.78), pearl);
        bodyM.position.set(0, 0.24, -0.02);
        const bodyC = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.26, 0.72), pearl);
        bodyC.position.set(0.62, 0.24, 0.68);
        const bodyRound = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20), pearl);
        bodyRound.position.set(0.62, 0.24, 1.04);
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.54, 0.22), pearl);
        back.position.set(0, 0.52, -0.32);
        const rollL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.78, 12), pearl);
        rollL.rotation.x = Math.PI / 2;
        rollL.position.set(-0.90, 0.54, -0.02);
        const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.78), pearl);
        sideL.position.set(-0.90, 0.36, -0.02);
        g.add(plinthM, plinthC, plinthRound, bodyM, bodyC, bodyRound, back, rollL, sideL);
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 6; c++) {
            const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mat(0xe6dcc8));
            btn.position.set(-0.68 + c * 0.27, 0.42 + r * 0.16, -0.20);
            g.add(btn);
          }
        }
        const roundPill = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 16), mat(0xf3dfd6));
        roundPill.rotation.x = Math.PI / 2;
        roundPill.position.set(-0.56, 0.48, -0.08);
        const sqPill = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.10), mat(0xe6c88a));
        sqPill.position.set(0.42, 0.48, -0.08);
        g.add(roundPill, sqPill);
      } else if (decorId === 'sofa_l_plum_velvet') {
        const plum = mat(0x4e2152, { roughness: 0.7 });
        const plumLight = mat(0x632d69, { roughness: 0.72 });
        const gold = mat(0xd8b15e, { metalness: 0.78, roughness: 0.22 });
        for (const [lx, lz] of [[-0.92, -0.34], [0.92, -0.34], [-0.92, 0.32], [0.24, 0.32], [0.24, 1.00], [0.92, 1.00]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.018, 0.16, 10), gold);
          leg.position.set(lx, 0.08, lz);
          g.add(leg);
        }
        const mainBase = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.22, 0.80), plum);
        mainBase.position.set(0, 0.25, -0.02);
        const chaiseBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.74), plum);
        chaiseBase.position.set(0.60, 0.25, 0.70);
        const back = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.56, 0.22), plum);
        back.position.set(0, 0.56, -0.33);
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.44, 0.80), plum);
        armL.position.set(-0.90, 0.46, -0.02);
        const armR = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.44, 1.46), plum);
        armR.position.set(0.90, 0.46, 0.32);
        g.add(mainBase, chaiseBase, back, armL, armR);
        const cushMain = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 0.64), plumLight);
        cushMain.position.set(-0.28, 0.41, 0.04);
        const cushChaise = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 1.28), plumLight);
        cushChaise.position.set(0.56, 0.41, 0.34);
        g.add(cushMain, cushChaise);
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 6; c++) {
            const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), gold);
            btn.position.set(-0.68 + c * 0.27, 0.46 + r * 0.16, -0.21);
            g.add(btn);
          }
        }
        for (const [px, pCol] of [[-0.58, 0xd8b15e], [-0.04, 0x77397d], [0.56, 0xd8b15e]]) {
          const pill = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.23, 0.10), mat(pCol));
          pill.position.set(px, 0.56, -0.14);
          pill.rotation.x = -0.18;
          g.add(pill);
        }
      } else if (decorId === 'sofa_marshmallow' || decorId === 'sofa_truffle') {
        const isCandy = decorId === 'sofa_marshmallow';
        const baseCol = isCandy ? 0xffb7d5 : 0x6b3a1e;
        const cushCol = isCandy ? 0xfff7fa : 0xf7e1c6;
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.78), mat(baseCol));
        base.position.y = 0.25;
        base.castShadow = true;
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.2), mat(baseCol));
        back.position.set(0, 0.62, -0.29);
        back.castShadow = true;
        const cush = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.64), mat(cushCol));
        cush.position.set(0, 0.45, 0.04);
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.76), mat(baseCol));
        armL.position.set(-0.7, 0.45, 0);
        const armR = armL.clone();
        armR.position.x = 0.7;
        g.add(base, back, cush, armL, armR);
      } else if (decorId === 'bed_cloud_fluff') {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, 1.1), mat(0xe8f3ff));
        frame.position.y = 0.22;
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.2, 0.98), mat(0xffffff));
        mattress.position.y = 0.42;
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.22, 0.58), mat(0x9fd8ff));
        blanket.position.set(0, 0.44, 0.2);
        const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat(0xffe0ee));
        pillow.scale.set(1.5, 0.55, 0.9);
        pillow.position.set(0, 0.56, -0.28);
        g.add(frame, mattress, blanket, pillow);
      } else if (decorId === 'swing_waffle') {
        const stand = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.05, 8, 24, Math.PI * 1.25), mat(0x8d522c));
        stand.position.set(0, 0.95, -0.15);
        const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16), mat(0x8d522c));
        baseDisc.position.y = 0.12;
        const egg = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 12), mat(0xd99b52));
        egg.scale.set(1.0, 1.25, 0.85);
        egg.position.y = 0.95;
        const cush = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), mat(0xfff2dc));
        cush.position.set(0, 0.85, 0.12);
        g.add(stand, baseDisc, egg, cush);
      } else if (decorId === 'desk_candy_craft' || decorId === 'desk_cocoa_clock' || decorId === 'desk_tea_low' || decorId === 'desk_starry_easel') {
        const colTop = decorId === 'desk_candy_craft' ? 0xffd2e6 : (decorId === 'desk_tea_low' ? 0x9b5a3a : 0x7c4627);
        const legH = decorId === 'desk_tea_low' ? 0.34 : 0.62;
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.78), mat(colTop));
        top.position.y = legH;
        top.castShadow = true;
        for (const [lx, lz] of [[-0.54, -0.3], [0.54, -0.3], [-0.54, 0.3], [0.54, 0.3]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, legH, 8), mat(0x5c3824));
          leg.position.set(lx, legH / 2 + 0.05, lz);
          g.add(leg);
        }
        g.add(top);
        if (decorId === 'desk_tea_low') {
          const pot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mat(0x58a678));
          pot.position.set(0, legH + 0.15, 0);
          g.add(pot);
        } else if (decorId === 'desk_starry_easel') {
          const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.05), mat(0x284b8e));
          canvas.position.set(0.1, legH + 0.32, -0.15);
          canvas.rotation.x = -0.2;
          g.add(canvas);
        } else {
          const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.36, 12), mat(0xfff0c2));
          stool.position.set(0, 0.25, 0.58);
          g.add(stool);
        }
      } else if (decorId.startsWith('bed_') && decorId !== 'bed_cloud_fluff') {
        const bedPal = {
          bed_macaron_dream: { frame: 0xffd7e6, headboard: 0xffb6d2, mattress: 0xfffdf9, blanket: 0xffe6f0, cuff: 0xffffff, pillow: 0xfff8fb, accent: 0x9fe6d0 },
          bed_walnut_nordic: { frame: 0x6f4428, headboard: 0x7b4c2d, mattress: 0xfbf7f0, blanket: 0xe8d9c5, cuff: 0xfffdf8, pillow: 0xf7f2ea, accent: 0xc97349 },
          bed_starry_canopy: { frame: 0x263963, headboard: 0x1e2f54, mattress: 0xf4f8ff, blanket: 0x6b93d6, cuff: 0xe6f0ff, pillow: 0xf8fbff, accent: 0xf5c84c },
          bed_mint_forest: { frame: 0x8dbda6, headboard: 0x9ed1b8, mattress: 0xffffff, blanket: 0xcdf0df, cuff: 0xffffff, pillow: 0xf7fffb, accent: 0xffc699 }
        }[decorId] || { frame: 0x8d522c, headboard: 0xa66b43, mattress: 0xffffff, blanket: 0xffc8dd, cuff: 0xffffff, pillow: 0xffffff, accent: 0xffd56b };

        for (const [lx, lz] of [[-0.68, -0.62], [0.68, -0.62], [-0.68, 0.62], [0.68, 0.62]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 8), mat(0x7a4e32));
          leg.position.set(lx, 0.07, lz);
          g.add(leg);
        }
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 1.44), mat(bedPal.frame));
        frame.position.set(0, 0.22, 0);
        frame.castShadow = true;
        const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.66, 0.14), mat(bedPal.headboard));
        headboard.position.set(0, 0.56, -0.68);
        headboard.castShadow = true;
        g.add(frame, headboard);
        if (decorId === 'bed_macaron_dream') {
          for (let i = -2; i <= 2; i++) {
            const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat(bedPal.headboard));
            lobe.position.set(i * 0.30, 0.88, -0.68);
            g.add(lobe);
          }
        } else if (decorId === 'bed_starry_canopy') {
          const goldRim = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.06, 0.16), mat(bedPal.accent, { metalness: 0.65 }));
          goldRim.position.set(0, 0.89, -0.68);
          g.add(goldRim);
        }
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.18, 1.32), mat(bedPal.mattress));
        mattress.position.set(0, 0.41, 0.02);
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.20, 0.90), mat(bedPal.blanket));
        blanket.position.set(0, 0.44, 0.24);
        blanket.castShadow = true;
        const cuff = new THREE.Mesh(new THREE.BoxGeometry(1.53, 0.07, 0.16), mat(bedPal.cuff));
        cuff.position.set(0, 0.52, -0.14);
        g.add(mattress, blanket, cuff);

        for (const px of [-0.36, 0.36]) {
          const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), mat(bedPal.pillow, { roughness: 0.85 }));
          pillow.scale.set(1.22, 0.52, 0.86);
          pillow.position.set(px, 0.58, -0.44);
          pillow.rotation.x = 0.22;
          g.add(pillow);
        }
        const throwCush = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(bedPal.accent, { roughness: 0.85 }));
        throwCush.scale.set(1.15, 0.62, 0.85);
        throwCush.position.set(0, 0.61, -0.29);
        throwCush.rotation.x = 0.32;
        g.add(throwCush);
      } else if (decorId === 'chair_lounger_cream') {
        for (const rx of [-0.34, 0.34]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.56), mat(0xa8764c));
          rail.position.set(rx, 0.12, 0.05);
          const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), mat(0xa8764c));
          legF.position.set(rx, 0.08, 0.68);
          const legB = legF.clone();
          legB.position.z = -0.62;
          g.add(rail, legF, legB);
        }
        const creamMat = mat(0xfaf4ea, { roughness: 0.88 });
        const seatSlab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.68), creamMat);
        seatSlab.position.set(0, 0.25, -0.02);
        const footSlab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.60), creamMat);
        footSlab.position.set(0, 0.28, 0.54);
        footSlab.rotation.x = -0.14;
        const backSlab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.20), creamMat);
        backSlab.position.set(0, 0.52, -0.46);
        backSlab.rotation.x = -0.48;
        const neckPillow = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.54, 12), mat(0xffc9d9, { roughness: 0.85 }));
        neckPillow.rotation.z = Math.PI / 2;
        neckPillow.position.set(0, 0.68, -0.49);
        g.add(seatSlab, footSlab, backSlab, neckPillow);
      } else if (decorId === 'chair_lounger_caramel') {
        const walnut = mat(0x5c3419, { roughness: 0.55 });
        const leather = mat(0xc46b31, { roughness: 0.52 });
        const chrome = mat(0xd8dde6, { metalness: 0.78, roughness: 0.2 });
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.24, 10), chrome);
        post.position.set(0, 0.14, -0.14);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.4;
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.52), chrome);
          spoke.rotation.y = a;
          spoke.position.set(Math.sin(a) * 0.18, 0.04, -0.14 + Math.cos(a) * 0.18);
          g.add(spoke);
        }
        const shellSeat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.66), walnut);
        shellSeat.position.set(0, 0.28, -0.10);
        shellSeat.rotation.x = -0.18;
        const seatCush = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.15, 0.58), leather);
        seatCush.position.set(0, 0.37, -0.08);
        seatCush.rotation.x = -0.18;
        const shellBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.64, 0.08), walnut);
        shellBack.position.set(0, 0.62, -0.45);
        shellBack.rotation.x = -0.35;
        const backCush = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.14), leather);
        backCush.position.set(0, 0.64, -0.40);
        backCush.rotation.x = -0.35;
        for (const ax of [-0.42, 0.42]) {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 0.52), leather);
          arm.position.set(ax, 0.52, -0.14);
          g.add(arm);
        }
        const ottPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.22, 8), chrome);
        ottPost.position.set(0, 0.11, 0.58);
        const ottBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.44), walnut);
        ottBase.position.set(0, 0.24, 0.58);
        const ottCush = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.40), leather);
        ottCush.position.set(0, 0.32, 0.58);
        g.add(post, shellSeat, seatCush, shellBack, backCush, ottPost, ottBase, ottCush);
      } else if (decorId === 'chair_armchair_sage') {
        const oak = mat(0x9b6d46);
        const sage = mat(0x7ca68f, { roughness: 0.85 });
        for (const [lx, lz] of [[-0.36, -0.32], [0.36, -0.32], [-0.36, 0.32], [0.36, 0.32]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.20, 8), oak);
          leg.position.set(lx, 0.10, lz);
          g.add(leg);
        }
        const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.82), sage);
        seatBase.position.y = 0.26;
        const seatCush = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.68), sage);
        seatCush.position.set(0, 0.39, 0.05);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.18), sage);
        back.position.set(0, 0.62, -0.33);
        back.rotation.x = -0.10;
        for (const ax of [-0.37, 0.37]) {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.78), sage);
          arm.position.set(ax, 0.48, 0);
          g.add(arm);
        }
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.10), mat(0xefc050, { roughness: 0.85 }));
        pillow.position.set(0, 0.58, -0.16);
        pillow.rotation.x = -0.18;
        g.add(seatBase, seatCush, back, pillow);
      } else if (decorId === 'chair_armchair_terracotta') {
        const brass = mat(0xd8b05a, { metalness: 0.7 });
        const terra = mat(0xdf7b54, { roughness: 0.82 });
        for (const [lx, lz] of [[-0.30, -0.26], [0.30, -0.26], [-0.30, 0.28], [0.30, 0.28]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.22, 8), brass);
          leg.position.set(lx, 0.11, lz);
          g.add(leg);
        }
        const baseDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.40, 0.16, 18), terra);
        baseDrum.position.y = 0.28;
        const roundCush = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.38, 0.14, 18), terra);
        roundCush.position.y = 0.41;
        g.add(baseDrum, roundCush);
        for (let i = -3; i <= 3; i++) {
          const ang = i * 0.34;
          const petal = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.38, 6, 8), terra);
          petal.position.set(Math.sin(ang) * 0.38, 0.62, -Math.cos(ang) * 0.34);
          g.add(petal);
        }
        const miniPillow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mat(0xfaf3e6, { roughness: 0.85 }));
        miniPillow.scale.set(1.3, 0.7, 0.7);
        miniPillow.position.set(0, 0.55, -0.16);
        g.add(miniPillow);
      } else if (decorId === 'chair_swivel_light') {
        const chrome = mat(0xdce2ea, { metalness: 0.72, roughness: 0.25 });
        const wheelMat = mat(0x5b6068, { roughness: 0.65 });
        const fabric = mat(0xf6f1e7, { roughness: 0.86 });
        const trimCream = mat(0xe6dccb, { roughness: 0.7 });
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.34), chrome);
          spoke.position.set(Math.sin(a) * 0.16, 0.075, Math.cos(a) * 0.16);
          spoke.rotation.y = a;
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10), wheelMat);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(Math.sin(a) * 0.30, 0.032, Math.cos(a) * 0.30);
          g.add(spoke, wheel);
        }
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.34, 12), chrome);
        piston.position.y = 0.25;
        const mech = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.22), trimCream);
        mech.position.y = 0.42;
        const seatShell = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.54), fabric);
        seatShell.position.set(0, 0.48, 0.02);
        seatShell.castShadow = true;
        const backFrame = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.68, 0.08), trimCream);
        backFrame.position.set(0, 0.86, -0.24);
        backFrame.rotation.x = -0.10;
        const backCush = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.07), fabric);
        backCush.position.set(0, 0.86, -0.21);
        backCush.rotation.x = -0.10;
        const lumbar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.07), mat(0xfff9f0, { roughness: 0.9 }));
        lumbar.position.set(0, 0.68, -0.16);
        lumbar.rotation.x = -0.08;
        const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.09), fabric);
        headrest.position.set(0, 1.28, -0.25);
        headrest.rotation.x = -0.06;
        for (const ax of [-0.30, 0.30]) {
          const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 8), trimCream);
          armPost.position.set(ax, 0.58, 0.0);
          const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.32), trimCream);
          armPad.position.set(ax, 0.69, 0.04);
          g.add(armPost, armPad);
        }
        g.add(piston, mech, seatShell, backFrame, backCush, lumbar, headrest);
      } else if (decorId === 'wardrobe_starter_classic') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.92, 0.56), mat(0xb97a95));
        body.position.y = 0.96;
        body.castShadow = true;
        const trimStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.72, 0.04), mat(0xe8dfd5));
        trimStrip.position.set(0, 0.96, 0.29);
        const topRim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.58), mat(0xe8dfd5));
        topRim.position.y = 1.93;
        g.add(body, trimStrip, topRim);
      } else if (decorId.startsWith('wardrobe_1d_')) {
        const w1 = {
          wardrobe_1d_cream: { body: 0xf6efe2, door: 0xfffaf0, trim: 0xe2d4ba, handle: 0xd4aa52, leg: 0xc2a278, hasLegs: false, louver: false, hasDrawer: false },
          wardrobe_1d_oak: { body: 0xc69363, door: 0xd6a575, trim: 0xa47143, handle: 0x7a4e2b, leg: 0x9b6b42, hasLegs: true, louver: true, hasDrawer: false },
          wardrobe_1d_mint: { body: 0x9fc8b6, door: 0xb7dccb, trim: 0x85b09d, handle: 0xf4e3b2, leg: 0x9b704a, hasLegs: true, louver: false, hasDrawer: true },
          wardrobe_1d_navy: { body: 0x243b6b, door: 0x2d4880, trim: 0xe6be5c, handle: 0xf2cf72, leg: 0x1a2c52, hasLegs: false, louver: false, hasDrawer: false }
        }[decorId];
        if (w1.hasLegs) {
          for (const [lx, lz] of [[-0.31, -0.21], [0.31, -0.21], [-0.31, 0.21], [0.31, 0.21]]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.022, 0.16, 8), mat(w1.leg));
            leg.position.set(lx, 0.08, lz);
            g.add(leg);
          }
        }
        const baseY = w1.hasLegs ? 0.16 : 0.0;
        const cabH = w1.hasLegs ? 1.76 : 1.90;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.80, cabH, 0.56), mat(w1.body));
        cab.position.y = baseY + cabH / 2;
        cab.castShadow = true;
        const crown = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.60), mat(w1.trim));
        crown.position.y = baseY + cabH + 0.03;
        g.add(cab, crown);
        const doorH = w1.hasDrawer ? cabH - 0.38 : cabH - 0.14;
        const doorY = w1.hasDrawer ? baseY + 0.32 + doorH / 2 : baseY + cabH / 2;
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.70, doorH, 0.04), mat(w1.door));
        door.position.set(0, doorY, 0.285);
        g.add(door);
        if (w1.louver) {
          for (let s = 0; s < 9; s++) {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.025), mat(w1.trim));
            slat.position.set(0, doorY - doorH * 0.36 + s * 0.14, 0.308);
            g.add(slat);
          }
        } else {
          const inset = new THREE.Mesh(new THREE.BoxGeometry(0.56, doorH - 0.16, 0.02), mat(w1.trim));
          inset.position.set(0, doorY, 0.30);
          g.add(inset);
        }
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 8), mat(w1.handle, { metalness: 0.72 }));
        handle.position.set(0.24, doorY, 0.328);
        g.add(handle);
        if (w1.hasDrawer) {
          const dr = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.24, 0.04), mat(w1.door));
          dr.position.set(0, baseY + 0.16, 0.285);
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mat(w1.handle, { metalness: 0.7 }));
          knob.position.set(0, baseY + 0.16, 0.32);
          g.add(dr, knob);
        }
      } else if (decorId.startsWith('nightstand_')) {
        if (decorId === 'nightstand_starter_classic') {
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.48), mat(0xb97a95));
          body.position.y = 0.28;
          body.castShadow = true;
          const front = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.20, 0.03), mat(0xc789a4));
          front.position.set(0, 0.40, 0.245);
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mat(0xe8dfd5));
          knob.position.set(0, 0.40, 0.27);
          g.add(body, front, knob);
        } else {
          const np = {
            nightstand_cream_1d_legs: { body: 0xf7f0e2, drawer: 0xfffaf0, top: 0xe6dac4, pull: 0xd4aa52, leg: 0xc29e74, drawers: 1, legged: true, arched: false },
            nightstand_walnut_2d_legs: { body: 0x6b3e24, drawer: 0x7d4c2f, top: 0x56301a, pull: 0xe2bc62, leg: 0x4d2a16, drawers: 2, legged: true, arched: false },
            nightstand_sage_2d_floor: { body: 0x97bca8, drawer: 0xb1d3c0, top: 0xf3ecde, pull: 0xd9b366, leg: 0x7ca28d, drawers: 2, legged: false, arched: false },
            nightstand_blush_1d_floor: { body: 0xf3cad8, drawer: 0xffe4ee, top: 0xfff9fc, pull: 0xf0c966, leg: 0xdba5b7, drawers: 1, legged: false, arched: false },
            nightstand_oak_2d_legs: { body: 0xc89564, drawer: 0xd8a878, top: 0xbd8755, pull: 0x6b4125, leg: 0xa47143, drawers: 2, legged: true, arched: true },
            nightstand_cloud_1d_floor: { body: 0xfafbfd, drawer: 0xffffff, top: 0xe7ecf4, pull: 0xb8c4d6, leg: 0xd6dde8, drawers: 1, legged: false, arched: false }
          }[decorId];
          const legH = np.legged ? 0.16 : 0.05;
          if (np.legged) {
            for (const [lx, lz] of [[-0.20, -0.17], [0.20, -0.17], [-0.20, 0.17], [0.20, 0.17]]) {
              const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, legH, 8), mat(np.leg));
              leg.position.set(lx, legH / 2, lz);
              g.add(leg);
            }
          } else {
            const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, legH, 0.42), mat(np.leg));
            plinth.position.y = legH / 2;
            g.add(plinth);
          }
          const cabH = np.legged ? 0.38 : 0.49;
          const cabCenterY = legH + cabH / 2;
          if (np.drawers === 2) {
            const cab = new THREE.Mesh(new THREE.BoxGeometry(0.52, cabH, 0.46), mat(np.body));
            cab.position.y = cabCenterY;
            cab.castShadow = true;
            g.add(cab);
            for (const dy of [legH + cabH * 0.28, legH + cabH * 0.72]) {
              const dr = new THREE.Mesh(new THREE.BoxGeometry(0.44, cabH * 0.38, 0.03), mat(np.drawer));
              dr.position.set(0, dy, 0.235);
              g.add(dr);
              if (np.arched) {
                const slot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 10, 1, false, 0, Math.PI), mat(np.pull));
                slot.rotation.x = Math.PI / 2;
                slot.position.set(0, dy + 0.02, 0.252);
                g.add(slot);
              } else {
                const pull = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.025), mat(np.pull, { metalness: 0.7 }));
                pull.position.set(0, dy, 0.26);
                g.add(pull);
              }
            }
          } else {
            // Top drawer + open lower cubby with a mini bedside book
            const topShelf = new THREE.Mesh(new THREE.BoxGeometry(0.52, cabH * 0.44, 0.46), mat(np.body));
            topShelf.position.y = legH + cabH * 0.78;
            topShelf.castShadow = true;
            const botDeck = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.46), mat(np.body));
            botDeck.position.y = legH + 0.02;
            const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, cabH * 0.56, 0.46), mat(np.body));
            sideL.position.set(-0.24, legH + cabH * 0.28, 0);
            const sideR = sideL.clone();
            sideR.position.x = 0.24;
            const backCubby = new THREE.Mesh(new THREE.BoxGeometry(0.48, cabH * 0.56, 0.03), mat(np.body));
            backCubby.position.set(0, legH + cabH * 0.28, -0.215);
            const dr = new THREE.Mesh(new THREE.BoxGeometry(0.44, cabH * 0.34, 0.03), mat(np.drawer));
            dr.position.set(0, legH + cabH * 0.78, 0.235);
            const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mat(np.pull, { metalness: 0.7 }));
            knob.position.set(0, legH + cabH * 0.78, 0.262);
            const miniBook = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.16), mat(0x7ca6d8));
            miniBook.position.set(-0.04, legH + 0.06, 0.04);
            g.add(topShelf, botDeck, sideL, sideR, backCubby, dr, knob, miniBook);
          }
          const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.49), mat(np.top));
          topCap.position.y = legH + cabH + 0.015;
          g.add(topCap);
        }
      } else if (decorId.startsWith('bookcase_')) {
        const bp = {
          bookcase_glass_walnut: { body: 0x6b3e24, back: 0x512d18, trim: 0x8a5435, glassDoors: true, staggered: false, glassTint: 0xdff4ff },
          bookcase_glass_cream: { body: 0xf6efe2, back: 0xe8decb, trim: 0xfffaf0, glassDoors: true, staggered: false, glassTint: 0xeef8ff },
          bookcase_open_oak: { body: 0xc99664, back: 0xb07c4c, trim: 0xdba978, glassDoors: false, staggered: false },
          bookcase_open_sage: { body: 0x99bea9, back: 0x80a691, trim: 0xb2d4c0, glassDoors: false, staggered: true }
        }[decorId];
        const W = 1.12, H = 1.90, D = 0.40;
        const back = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, H - 0.06, 0.04), mat(bp.back));
        back.position.set(0, H / 2 + 0.04, -D / 2 + 0.02);
        const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.055, H, D), mat(bp.body));
        sideL.position.set(-W / 2 + 0.0275, H / 2 + 0.04, 0);
        sideL.castShadow = true;
        const sideR = sideL.clone();
        sideR.position.x = W / 2 - 0.0275;
        const topPanel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.07, D + 0.04), mat(bp.trim));
        topPanel.position.set(0, H + 0.04, 0);
        const botPanel = new THREE.Mesh(new THREE.BoxGeometry(W, 0.09, D), mat(bp.body));
        botPanel.position.set(0, 0.045, 0);
        g.add(back, sideL, sideR, topPanel, botPanel);

        const shelfYs = [0.10, 0.56, 1.02, 1.48];
        const bookPalette = [0xe86b6b, 0x5c8ed6, 0xf2bf52, 0x62b58f, 0xa876d4, 0xf08c55, 0xe8b4cb, 0x3b608c];
        for (let sIdx = 0; sIdx < shelfYs.length; sIdx++) {
          const sy = shelfYs[sIdx];
          if (sIdx > 0) {
            const shelf = new THREE.Mesh(new THREE.BoxGeometry(W - 0.08, 0.04, D - 0.04), mat(bp.trim));
            shelf.position.set(0, sy, 0);
            g.add(shelf);
          }
          // Add 6-7 books per shelf (varying height/color + occasional flat stack)
          let bx = -W / 2 + 0.14;
          for (let k = 0; k < 7; k++) {
            const seed = (sIdx * 7 + k) % bookPalette.length;
            const bCol = bookPalette[seed];
            if ((sIdx === 1 && k === 5) || (sIdx === 3 && k === 2)) {
              for (let st = 0; st < 2; st++) {
                const flatB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.22), mat(bookPalette[(seed + st) % bookPalette.length]));
                flatB.position.set(bx + 0.04, sy + 0.042 + st * 0.048, -0.02);
                g.add(flatB);
              }
              bx += 0.21;
            } else {
              const bh = 0.24 + ((sIdx + k) % 3) * 0.04;
              const bw = 0.052 + ((k % 2) * 0.015);
              const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.22), mat(bCol));
              book.position.set(bx, sy + 0.02 + bh / 2, -0.02);
              if (k === 6 && sIdx % 2 === 1) book.rotation.z = -0.18;
              g.add(book);
              bx += bw + 0.032;
            }
            if (bx > W / 2 - 0.14) break;
          }
          if (bp.staggered) {
            const divider = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, D - 0.05), mat(bp.trim));
            divider.position.set(sIdx % 2 === 0 ? -0.14 : 0.16, sy + 0.23, 0);
            g.add(divider);
          }
        }
        if (bp.staggered) {
          const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.09, 10), mat(0xf6efe2));
          pot.position.set(0.36, 1.54, 0.02);
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mat(0x52a66e));
          leaf.position.set(0.36, 1.62, 0.02);
          g.add(pot, leaf);
        }
        if (bp.glassDoors) {
          const glassMat = mat(bp.glassTint, { transparent: true, opacity: 0.26, roughness: 0.10, metalness: 0.12 });
          const doorH = H - 0.12;
          const doorY = H / 2 + 0.04;
          for (const dx of [-W * 0.245, W * 0.245]) {
            const dw = W * 0.46;
            const pane = new THREE.Mesh(new THREE.BoxGeometry(dw - 0.08, doorH - 0.10, 0.016), glassMat);
            pane.position.set(dx, doorY, D / 2 + 0.01);
            const stileL = new THREE.Mesh(new THREE.BoxGeometry(0.045, doorH, 0.032), mat(bp.trim));
            stileL.position.set(dx - dw / 2 + 0.022, doorY, D / 2 + 0.01);
            const stileR = stileL.clone();
            stileR.position.x = dx + dw / 2 - 0.022;
            const railTop = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.05, 0.032), mat(bp.trim));
            railTop.position.set(dx, doorY + doorH / 2 - 0.025, D / 2 + 0.01);
            const railBot = railTop.clone();
            railBot.position.y = doorY - doorH / 2 + 0.025;
            const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mat(0xd8b058, { metalness: 0.75 }));
            knob.position.set(dx < 0 ? dx + dw / 2 - 0.06 : dx - dw / 2 + 0.06, doorY - 0.04, D / 2 + 0.04);
            g.add(pane, stileL, stileR, railTop, railBot, knob);
          }
        }
      } else if (decorId.startsWith('wardrobe_')) {
        const wp = {
          wardrobe_cream_white: { body: 0xf6efe2, door: 0xfffaf0, trim: 0xe6dac4, handle: 0xd4aa52, leg: 0xc2a278 },
          wardrobe_sakura_pink: { body: 0xffd5e3, door: 0xffe8f0, trim: 0xf4b6cb, handle: 0xf0c966, leg: 0xd9a0b8 },
          wardrobe_sage_mint: { body: 0x9fc2b0, door: 0xb7d6c6, trim: 0x85ab97, handle: 0xd6b064, leg: 0x9b704a },
          wardrobe_walnut_gold: { body: 0x6b3e24, door: 0x7c4a2d, trim: 0x56301a, handle: 0xe5be62, leg: 0x452512 }
        }[decorId] || { body: 0xf6efe2, door: 0xfffaf0, trim: 0xe6dac4, handle: 0xd4aa52, leg: 0xc2a278 };

        for (const [lx, lz] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.22], [0.48, 0.22]]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.025, 0.14, 8), mat(wp.leg));
          leg.position.set(lx, 0.07, lz);
          g.add(leg);
        }
        const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.56, 0.56), mat(wp.body));
        cabinet.position.y = 0.92;
        cabinet.castShadow = true;
        const crown = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.09, 0.62), mat(wp.trim));
        crown.position.y = 1.72;
        g.add(cabinet, crown);
        for (const dx of [-0.265, 0.265]) {
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.50, 1.16, 0.04), mat(wp.door));
          door.position.set(dx, 1.08, 0.285);
          const inset = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.00, 0.02), mat(wp.trim));
          inset.position.set(dx, 1.08, 0.30);
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8), mat(wp.handle, { metalness: 0.75 }));
          handle.position.set(dx > 0 ? dx - 0.18 : dx + 0.18, 1.06, 0.325);
          g.add(door, inset, handle);
        }
        const drawer = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.28, 0.04), mat(wp.door));
        drawer.position.set(0, 0.32, 0.285);
        for (const kx of [-0.24, 0.24]) {
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), mat(wp.handle, { metalness: 0.75 }));
          knob.position.set(kx, 0.32, 0.325);
          g.add(knob);
        }
        g.add(drawer);
      } else if (decorId.startsWith('rug_')) {
        if (decorId === 'rug_streamline_sunset' || decorId === 'rug_streamline_ocean' || decorId === 'rug_stripe_rainbow' || decorId === 'rug_hui_geometric') {
          const tex = makePatternedRugTexture(decorId);
          const fallbackCols = {
            rug_streamline_sunset: 0xe6845e,
            rug_streamline_ocean: 0x3898b0,
            rug_stripe_rainbow: 0xf0bf52,
            rug_hui_geometric: 0xd6aa62
          };
          const topMat = tex
            ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02 })
            : mat(fallbackCols[decorId], { roughness: 0.92 });
          const body = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.036, 1.16), topMat);
          body.position.y = 0.038;
          body.receiveShadow = true;
          g.add(body);
          for (const fx of [-1.10, 1.10]) {
            const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.022, 1.12), mat(0xf6ebd8, { roughness: 0.95 }));
            fringe.position.set(fx, 0.028, 0);
            g.add(fringe);
          }
        } else {
          const colors = {
            rug_macaron: [0xffb8d6, 0xaeeed4],
            rug_choco_grid: [0xc68246, 0x6b3a1e],
            rug_windmill: [0x82c991, 0xfff0b8],
            rug_crystal_star: [0x88c8ff, 0xe8b8ff]
          }[decorId] || [0xffe0b2, 0xffffff];
          const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.035, 28), mat(colors[0], { roughness: 0.92 }));
          outer.position.y = 0.04;
          outer.receiveShadow = true;
          const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 24), mat(colors[1], { roughness: 0.9 }));
          inner.position.y = 0.042;
          g.add(outer, inner);
        }
      }
      return g;
    }

    function buildOrnamentModel(decorId, spinnerOut) {
      const g = new THREE.Group();
      if (decorId === 'decor_clay_bunny') {
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat(0xfff0f5));
        body.position.y = 0.3;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat(0xfff0f5));
        head.position.y = 0.6;
        const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 4, 8), mat(0xffb7d5));
        earL.position.set(-0.08, 0.85, 0);
        earL.rotation.z = 0.12;
        const earR = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), mat(0xffb7d5));
        earR.position.set(0.09, 0.78, 0.02);
        earR.rotation.z = -0.35;
        g.add(body, head, earL, earR);
      } else if (decorId === 'decor_choco_gear') {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 14), mat(0x5c3018));
        base.position.y = 0.14;
        const gear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 12), mat(0xd99b52, { metalness: 0.55 }));
        gear.position.y = 0.52;
        g.add(base, gear);
        if (spinnerOut) spinnerOut.push({ mesh: gear, axis: 'z', speed: 1.1 });
      } else if (decorId === 'decor_mini_dragon') {
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 8), mat(0x7c52d9));
        body.position.y = 0.36;
        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.04), mat(0xffd56b));
        wingL.position.set(-0.22, 0.45, -0.05);
        wingL.rotation.z = 0.4;
        const wingR = wingL.clone();
        wingR.position.x = 0.22;
        wingR.rotation.z = -0.4;
        g.add(body, wingL, wingR);
      } else if (decorId === 'decor_crystal_tree') {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.26, 10), mat(0xfff4e0));
        pot.position.y = 0.2;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.48, 8), mat(0x7a5436));
        trunk.position.y = 0.5;
        const cols = [0xff8cc8, 0xffd56b, 0x70e4b4, 0x80d4ff, 0xc99eff];
        for (let i = 0; i < 5; i++) {
          const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mat(cols[i], { emissive: cols[i], emissiveIntensity: 0.4 }));
          const a = (i / 5) * Math.PI * 2;
          cr.position.set(Math.cos(a) * 0.2, 0.8 + (i % 2) * 0.12, Math.sin(a) * 0.2);
          g.add(cr);
        }
        g.add(pot, trunk);
      } else if (decorId === 'decor_potted_peach' || decorId === 'decor_sunflower_vase') {
        const isPeach = decorId === 'decor_potted_peach';
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 12), mat(isPeach ? 0xd99b66 : 0x2854a8));
        pot.position.y = 0.24;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.45, 8), mat(isPeach ? 0x693f2e : 0x4ca65a));
        stem.position.y = 0.56;
        const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), mat(isPeach ? 0xffb7d5 : 0xffcc33));
        bloom.position.y = 0.85;
        g.add(pot, stem, bloom);
      } else if (decorId === 'decor_cyber_gramophone') {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.36), mat(0x334155));
        box.position.y = 0.22;
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 14), mat(0xf6c945, { metalness: 0.6 }));
        horn.position.set(0, 0.52, -0.05);
        horn.rotation.x = 0.55;
        g.add(box, horn);
      } else if (decorId === 'decor_celestial_globe') {
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.32, 12), mat(0xf0f4ff));
        ped.position.y = 0.22;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 22), mat(0xffd56b, { metalness: 0.65 }));
        ring.position.y = 0.62;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(0x7cd4ff, { emissive: 0x3ba6ff, emissiveIntensity: 0.5 }));
        orb.position.y = 0.62;
        g.add(ped, ring, orb);
        if (spinnerOut) spinnerOut.push({ mesh: ring, axis: 'y', speed: 0.9 });
      } else if (decorId === 'decor_cookie_jar' || decorId === 'decor_cocoa_mug') {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 12), mat(decorId === 'decor_cookie_jar' ? 0xffe4b8 : 0x7c4627));
        jar.position.y = 0.18;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat(decorId === 'decor_cookie_jar' ? 0xff8ab8 : 0xfff8f5));
        cap.position.y = 0.34;
        g.add(jar, cap);
      } else if (decorId === 'decor_wind_chime') {
        const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), mat(0x8d5e3c));
        arch.position.y = 0.3;
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 12), mat(0x8be0ff, { transparent: true, opacity: 0.8 }));
        bell.position.y = 0.44;
        g.add(arch, bell);
      } else if (decorId === 'decor_mini_pyramid') {
        const pyr = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 4), mat(0xffd56b, { emissive: 0xd99b26, emissiveIntensity: 0.45 }));
        pyr.rotation.y = Math.PI / 4;
        pyr.position.y = 0.22;
        g.add(pyr);
      } else if (decorId === 'decor_wood_coat_rack') {
        const oak = mat(0xd2a874, { roughness: 0.72 });
        const oakDark = mat(0xbd8f58, { roughness: 0.75 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.38), oakDark);
        base.position.y = 0.022;
        base.castShadow = true;
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.28, 10), oakDark);
        collar.position.y = 0.16;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.56, 12), oak);
        pole.position.y = 0.80;
        pole.castShadow = true;
        g.add(base, collar, pole);

        const pegs = [
          { y: 1.46, a: 0.4 },
          { y: 1.36, a: 2.5 },
          { y: 1.24, a: 4.5 },
          { y: 1.12, a: 1.4 },
          { y: 1.00, a: 3.6 },
          { y: 0.88, a: 5.5 }
        ];
        for (const p of pegs) {
          const pegGrp = new THREE.Group();
          pegGrp.position.y = p.y;
          pegGrp.rotation.y = p.a;
          const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.16, 8), oak);
          twig.position.set(0, 0.04, 0.065);
          twig.rotation.x = 0.85;
          pegGrp.add(twig);
          g.add(pegGrp);
        }

        const beret = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(0xf6ede0, { roughness: 0.9 }));
        beret.scale.set(1.15, 0.48, 1.0);
        beret.position.set(-0.09, 1.46, 0.09);
        beret.rotation.z = 0.55;
        const coatTop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mat(0xe8dece, { roughness: 0.92 }));
        coatTop.position.set(0.09, 1.33, -0.05);
        const coatDrape = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.11, 0.62, 10), mat(0xe8dece, { roughness: 0.92 }));
        coatDrape.scale.set(0.7, 1, 1.25);
        coatDrape.position.set(0.095, 1.02, -0.055);
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.008, 6, 16), mat(0xcfd6e0, { metalness: 0.8 }));
        strap.position.set(-0.09, 1.02, -0.04);
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.07), mat(0xfbf6ee, { roughness: 0.65 }));
        bag.position.set(-0.09, 0.91, -0.04);
        g.add(beret, coatTop, coatDrape, strap, bag);
      } else if (decorId.startsWith('bedlamp_')) {
        const bd = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
        const lDef = bd && bd.getDecorDef && bd.getDecorDef(decorId);
        const lCol = (lDef && lDef.lightColor) || 0xffe49c;
        const glowInt = nightMode ? 1.55 : 0.45;
        const shadeGlow = mat(lCol, { emissive: lCol, emissiveIntensity: glowInt, roughness: 0.35 });
        if (decorId === 'bedlamp_classic_cone') {
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.035, 14), mat(0xd8b058, { metalness: 0.68 }));
          base.position.y = 0.018;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.18, 10), mat(0xd8b058, { metalness: 0.68 }));
          stem.position.y = 0.11;
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.20, 14), shadeGlow);
          cone.position.y = 0.25;
          g.add(base, stem, cone);
        } else if (decorId === 'bedlamp_mushroom_amber') {
          const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.10, 0.20, 14), mat(0xf6efe2, { roughness: 0.4 }));
          stalk.position.y = 0.10;
          const capMat = mat(0xffaa44, { emissive: 0xff8c24, emissiveIntensity: glowInt * 0.9, transparent: true, opacity: 0.92, roughness: 0.2 });
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
          cap.scale.set(1.0, 0.85, 1.0);
          cap.position.y = 0.19;
          g.add(stalk, cap);
        } else if (decorId === 'bedlamp_pleated_cream') {
          const potBase = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 10), mat(0xf0e4d0, { roughness: 0.35 }));
          potBase.scale.set(1.0, 0.85, 1.0);
          potBase.position.y = 0.085;
          const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.10, 8), mat(0xd4aa52, { metalness: 0.7 }));
          neck.position.y = 0.18;
          const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.17, 0.18, 16), shadeGlow);
          skirt.position.y = 0.26;
          for (let r = 0; r < 10; r++) {
            const a = (r / 10) * Math.PI * 2;
            const rib = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.17, 0.015), mat(0xe8d9be));
            rib.position.set(Math.cos(a) * 0.13, 0.26, Math.sin(a) * 0.13);
            g.add(rib);
          }
          g.add(potBase, neck, skirt);
        } else {
          // bedlamp_moon_orb
          const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 14), mat(0xd8b25a, { metalness: 0.7 }));
          standBase.position.y = 0.015;
          const arc = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 20, Math.PI * 1.15), mat(0xd8b25a, { metalness: 0.72 }));
          arc.position.set(-0.02, 0.19, 0);
          arc.rotation.z = -Math.PI * 0.35;
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), shadeGlow);
          orb.position.set(0.04, 0.21, 0);
          g.add(standBase, arc, orb);
        }
        if (typeof THREE.PointLight === 'function') {
          const pl = new THREE.PointLight(lCol, nightMode ? 0.9 : 0.25, 4.2, 2);
          pl.position.set(0, 0.28, 0);
          g.add(pl);
        }
      }
      return g;
    }

    function getDefaultTransform(slotKey, decorId) {
      if (slotKey === 'lamp') return { x: 1.45, y: 2.81, z: 0.10, scale: 1.0, rotY: 0 };
      if (slotKey === 'seat') {
        return String(decorId || '').startsWith('bed_')
          ? { x: 1.55, y: 3.01, z: -1.15, scale: 1.0, rotY: 0 }
          : { x: 1.05, y: 0.16, z: -0.25, scale: 1.0, rotY: 0 };
      }
      if (slotKey === 'wardrobe') {
        const id = String(decorId || '');
        const isSlim = id === 'wardrobe_starter_classic' || id.startsWith('wardrobe_1d_');
        return isSlim
          ? { x: 0.58, y: 3.01, z: -1.96, scale: 1.0, rotY: 0 }
          : { x: 2.55, y: 3.01, z: -1.85, scale: 1.0, rotY: 0 };
      }
      if (slotKey === 'nightstand') return { x: 2.58, y: 3.01, z: -1.72, scale: 1.0, rotY: 0 };
      if (slotKey === 'bookcase') return { x: 2.52, y: 0.16, z: -0.45, scale: 1.0, rotY: -1.57 };
      if (slotKey === 'bedlamp') return { x: 2.58, y: 3.57, z: -1.72, scale: 1.0, rotY: 0 };
      if (slotKey === 'table') {
        if (decorId === 'chair_swivel_light') return { x: 2.05, y: 0.16, z: -1.05, scale: 1.0, rotY: 0 };
        return { x: 2.18, y: 0.16, z: -1.78, scale: 1.0, rotY: 0 };
      }
      if (slotKey === 'rug') {
        const isRunner = decorId === 'rug_streamline_sunset' || decorId === 'rug_streamline_ocean' || decorId === 'rug_stripe_rainbow' || decorId === 'rug_hui_geometric';
        return { x: 1.45, y: 0.16, z: 1.08, scale: isRunner ? 0.92 : 0.84, rotY: 0 };
      }
      if (slotKey === 'cornerL') return { x: -2.15, y: 0.16, z: 1.68, scale: 1.0, rotY: 0 };
      if (slotKey === 'cornerR') return { x: 2.52, y: 0.16, z: 1.72, scale: 1.0, rotY: 0 };
      if (slotKey === 'window') return { x: 1.45, y: 1.08, z: -2.18, scale: 1.0, rotY: 0 };
      return { x: 0, y: 0.16, z: 0, scale: 1.0, rotY: 0 };
    }

    function clampTransform(raw, fallback) {
      const base = fallback || { x: 0, y: 0.16, z: 0, scale: 1.0, rotY: 0 };
      const src = raw && typeof raw === 'object' ? raw : base;
      const num = (v, fb) => (Number.isFinite(Number(v)) ? Number(v) : fb);
      const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
      return {
        x: Math.round(clamp(num(src.x, base.x), -2.85, 2.85) * 100) / 100,
        y: Math.round(clamp(num(src.y, base.y), 0.0, 5.75) * 100) / 100,
        z: Math.round(clamp(num(src.z, base.z), -2.25, 2.25) * 100) / 100,
        scale: Math.round(clamp(num(src.scale, base.scale), 0.4, 2.2) * 100) / 100,
        rotY: Math.round(clamp(num(src.rotY, base.rotY), -Math.PI * 2, Math.PI * 2) * 1000) / 1000
      };
    }

    function tagInstanceTree(rootNode, instanceId, slotKey) {
      if (!rootNode) return;
      rootNode.userData = rootNode.userData || {};
      rootNode.userData.cottageInstanceId = instanceId;
      rootNode.userData.cottageSlot = slotKey;
      if (typeof rootNode.traverse === 'function') {
        rootNode.traverse((ch) => {
          ch.userData = ch.userData || {};
          ch.userData.cottageInstanceId = instanceId;
          ch.userData.cottageSlot = slotKey;
        });
      }
    }

    function updateSelectionGizmo() {
      const rec = selectedInstanceId ? mountedItems.get(selectedInstanceId) : null;
      if (!interactive || !rec || !rec.mesh || !rec.transform) {
        selectionGizmo.visible = false;
        return;
      }
      const t = rec.transform;
      if (gizmoMat && gizmoMat.color && typeof gizmoMat.color.setHex === 'function') {
        gizmoMat.color.setHex(rec.isPreview ? 0xff9f43 : 0x45c486);
      }
      const gy = rec.slot === 'lamp' ? Math.max(0.18, t.y - 0.52 * t.scale) : t.y + 0.04;
      const gScale = Math.max(0.55, t.scale * (rec.slot === 'seat' || rec.slot === 'rug' ? 1.35 : 0.85));
      selectionGizmo.position.set(t.x, gy, t.z);
      selectionGizmo.scale.set(gScale, 1, gScale);
      selectionGizmo.visible = true;
    }

    function updateRoomLights() {
      let lamp1F = null;
      let lamp2F = null;
      for (const rec of mountedItems.values()) {
        if (rec.kind !== 'lamp' || !rec.transform) continue;
        if (rec.transform.y < 3.0) lamp1F = rec;
        else lamp2F = rec;
      }

      if (lamp1F) {
        const t = lamp1F.transform;
        roomLight.color.setHex(lamp1F.lightColor || 0xffe4a0);
        roomLight.intensity = (lamp1F.lightIntensity || 1.5) * (nightMode ? 1.8 : 0.9);
        roomLight.position.set(t.x, Math.max(0.4, t.y - 0.45 * t.scale), t.z);
      } else if (lamp2F) {
        roomLight.color.setHex(lamp2F.lightColor || 0xffe8b8);
        roomLight.intensity = nightMode ? 0.65 : 0.5;
        roomLight.position.set(1.45, 2.45, 0.1);
      } else {
        roomLight.color.setHex(0xffe8b8);
        roomLight.intensity = nightMode ? 0.58 : 0.48;
        roomLight.position.set(1.45, 2.45, 0.1);
      }

      if (lamp2F) {
        const t2 = lamp2F.transform;
        roomLight2F.color.setHex(lamp2F.lightColor || 0xffe4a0);
        roomLight2F.intensity = (lamp2F.lightIntensity || 1.5) * (nightMode ? 1.7 : 0.85);
        roomLight2F.position.set(t2.x, Math.max(3.1, t2.y - 0.45 * t2.scale), t2.z);
      } else if (lamp1F) {
        roomLight2F.color.setHex(lamp1F.lightColor || 0xffe8b8);
        roomLight2F.intensity = ((lamp1F.lightIntensity || 1.5) * (nightMode ? 1.8 : 0.9)) * 0.65;
        roomLight2F.position.set(1.55, 5.25, -0.1);
      } else {
        roomLight2F.color.setHex(0xffe8b8);
        roomLight2F.intensity = (nightMode ? 0.58 : 0.48) * 0.85;
        roomLight2F.position.set(1.55, 5.25, -0.1);
      }
    }

    function updateBuiltInBedVisibilityFromItems() {
      if (!activeHouseInstance || typeof activeHouseInstance.setBuiltInBedVisible !== 'function') return;
      let hasCloudBedOn2F = false;
      for (const rec of mountedItems.values()) {
        if (String(rec.decorId || '').startsWith('bed_') && rec.transform && rec.transform.y >= 2.4) {
          hasCloudBedOn2F = true;
          break;
        }
      }
      activeHouseInstance.setBuiltInBedVisible(!hasCloudBedOn2F);
    }

    function applyRecordTransformInternal(rec, rawTransform) {
      const defT = getDefaultTransform(rec.slot, rec.decorId);
      const t = clampTransform(rawTransform, defT);
      rec.transform = t;
      const m = rec.mesh;
      if (m) {
        m.position.set(t.x, t.y, t.z);
        if (m.scale && typeof m.scale.setScalar === 'function') {
          m.scale.setScalar(t.scale);
        } else if (m.scale) {
          m.scale.set(t.scale, t.scale, t.scale);
        }
        m.rotation.y = t.rotY;
      }
      return t;
    }

    function refreshItems(itemsList, forceRebuild) {
      const bd = global.GHIBLI_RPG && global.GHIBLI_RPG.BACKYARD_DATA;
      const seenIds = new Set();
      for (const entry of itemsList) {
        if (!entry || !entry.instanceId || !entry.decorId) continue;
        seenIds.add(entry.instanceId);
      }
      for (const [id, rec] of Array.from(mountedItems.entries())) {
        if (!seenIds.has(id)) {
          if (rec.mesh) itemsGroup.remove(rec.mesh);
          mountedItems.delete(id);
        }
      }

      for (const entry of itemsList) {
        if (!entry || !entry.instanceId || !entry.decorId) continue;
        const id = String(entry.instanceId);
        const decorId = String(entry.decorId);
        const def = bd && bd.getDecorDef && bd.getDecorDef(decorId);
        const kind = (def && def.kind) || (decorId.startsWith('lamp_') ? 'lamp' : (decorId.startsWith('decor_') ? 'ornament' : 'furniture'));
        const slot = (def && def.slot) || (kind === 'lamp' ? 'lamp' : (kind === 'furniture' ? 'seat' : 'cornerL'));

        let rec = mountedItems.get(id);
        if (!rec || rec.decorId !== decorId || forceRebuild) {
          if (rec && rec.mesh) itemsGroup.remove(rec.mesh);
          const spinners = [];
          let m = null;
          if (kind === 'lamp') {
            m = buildLampModel(decorId);
          } else if (kind === 'furniture') {
            m = buildFurnitureModel(decorId);
          } else {
            m = buildOrnamentModel(decorId, spinners);
          }
          if (!m) continue;
          tagInstanceTree(m, id, slot);
          itemsGroup.add(m);
          rec = {
            instanceId: id,
            decorId,
            kind,
            slot,
            mesh: m,
            spinners,
            transform: null,
            isPreview: Boolean(entry.isPreview),
            lightColor: (def && def.lightColor) || (m.userData && m.userData.lightColor) || 0xffe4a0,
            lightIntensity: (def && def.lightIntensity) || (m.userData && m.userData.lightIntensity) || 1.5
          };
          mountedItems.set(id, rec);
        } else {
          rec.isPreview = Boolean(entry.isPreview);
        }
        applyRecordTransformInternal(rec, entry);
      }

      if (selectedInstanceId && !mountedItems.has(selectedInstanceId)) {
        selectedInstanceId = null;
      }
      updateBuiltInBedVisibilityFromItems();
      updateRoomLights();
      updateSelectionGizmo();
    }

    function normalizeInputItems(cottageState) {
      if (Array.isArray(cottageState.items)) {
        return cottageState.items.filter((x) => x && x.instanceId && x.decorId);
      }
      if (Array.isArray(cottageState.placedItems)) {
        return cottageState.placedItems.filter((x) => x && x.instanceId && x.decorId);
      }
      const placed = (cottageState && cottageState.placed) || {};
      const transforms = (cottageState && cottageState.transforms) || {};
      const previewSet = new Set(Array.isArray(cottageState.previewSlots) ? cottageState.previewSlots : []);
      const out = [];
      for (const [slotKey, decorId] of Object.entries(placed)) {
        if (!decorId) continue;
        const base = transforms[slotKey] || getDefaultTransform(slotKey, decorId);
        out.push(Object.assign({
          instanceId: `legacy_${slotKey}`,
          decorId,
          isPreview: previewSet.has(slotKey)
        }, base));
      }
      return out;
    }

    function applyState(cottageState = {}) {
      currentHouseId = cottageState.activeHouseId || null;
      currentItems = normalizeInputItems(cottageState);
      if (Object.prototype.hasOwnProperty.call(cottageState, 'selectedInstanceId')) {
        selectedInstanceId = cottageState.selectedInstanceId || null;
      } else if (Object.prototype.hasOwnProperty.call(cottageState, 'selectedSlot')) {
        selectedInstanceId = cottageState.selectedSlot ? `legacy_${cottageState.selectedSlot}` : null;
      }

      if (currentHouseId !== mountedHouseId) {
        const targetId = currentHouseId;
        const seq = ++houseLoadSeq;
        if (!targetId) {
          mountedHouseId = null;
          activeHouseInstance = null;
          clearGroup(houseSlot);
          houseSlot.add(buildEmptyPlot());
        } else {
          const loader = global.GHIBLI_RPG && global.GHIBLI_RPG.CottageLoader;
          if (loader && typeof loader.loadHouse === 'function') {
            loader.loadHouse(THREE, targetId, { nightMode }).then((inst) => {
              if (seq !== houseLoadSeq) return;
              mountedHouseId = targetId;
              activeHouseInstance = inst;
              clearGroup(houseSlot);
              houseSlot.add(inst.root);
              if (typeof inst.setNightMode === 'function') inst.setNightMode(nightMode);
              updateBuiltInBedVisibilityFromItems();
            }).catch((err) => {
              if (seq !== houseLoadSeq) return;
              console.warn('[CottageStage] CottageLoader fallback:', err);
              mountedHouseId = targetId;
              activeHouseInstance = null;
              clearGroup(houseSlot);
              houseSlot.add(buildFallbackHouse(targetId));
            });
          } else {
            mountedHouseId = targetId;
            activeHouseInstance = null;
            clearGroup(houseSlot);
            houseSlot.add(buildFallbackHouse(targetId));
          }
        }
      }

      refreshItems(currentItems, false);
    }

    function setNightMode(enabled) {
      nightMode = Boolean(enabled);
      scene.background.setHex(nightMode ? 0x161b33 : 0xf6eef8);
      hemiLight.intensity = nightMode ? 0.38 : 0.95;
      sunLight.intensity = nightMode ? 0.28 : 1.35;
      if (activeHouseInstance && typeof activeHouseInstance.setNightMode === 'function') {
        activeHouseInstance.setNightMode(nightMode);
      }
      refreshItems(currentItems, true);
    }

    function setInteractive(enabled) {
      interactive = Boolean(enabled);
      if (!interactive) selectedInstanceId = null;
      updateSelectionGizmo();
    }

    function setCallbacks(nextCallbacks = {}) {
      callbacks.onSelectInstance = typeof nextCallbacks.onSelectInstance === 'function' ? nextCallbacks.onSelectInstance : null;
      callbacks.onSelectSlot = typeof nextCallbacks.onSelectSlot === 'function' ? nextCallbacks.onSelectSlot : null;
      callbacks.onTransformChange = typeof nextCallbacks.onTransformChange === 'function' ? nextCallbacks.onTransformChange : null;
    }

    function selectInstance(instanceId) {
      selectedInstanceId = (instanceId && mountedItems.has(instanceId)) ? instanceId : null;
      updateSelectionGizmo();
      const rec = selectedInstanceId ? mountedItems.get(selectedInstanceId) : null;
      return (rec && rec.transform) ? Object.assign({}, rec.transform) : null;
    }

    function setInstanceTransform(instanceId, rawTransform) {
      const rec = instanceId ? mountedItems.get(instanceId) : null;
      if (!rec) return null;
      const t = applyRecordTransformInternal(rec, rawTransform);
      const entry = currentItems.find((it) => it && it.instanceId === instanceId);
      if (entry) Object.assign(entry, t);
      if (rec.kind === 'lamp') updateRoomLights();
      if (rec.decorId.startsWith('bed_')) updateBuiltInBedVisibilityFromItems();
      updateSelectionGizmo();
      return Object.assign({}, t);
    }

    function getInstanceTransform(instanceId) {
      const rec = instanceId ? mountedItems.get(instanceId) : null;
      return (rec && rec.transform) ? Object.assign({}, rec.transform) : null;
    }

    function resolveSlotAlias(idOrSlot) {
      if (mountedItems.has(idOrSlot)) return idOrSlot;
      if (mountedItems.has(`legacy_${idOrSlot}`)) return `legacy_${idOrSlot}`;
      for (const rec of mountedItems.values()) {
        if (rec.slot === idOrSlot) return rec.instanceId;
      }
      return null;
    }
    function selectSlot(slotKey) { return selectInstance(resolveSlotAlias(slotKey)); }
    function setSlotTransform(slotKey, rawTransform) { return setInstanceTransform(resolveSlotAlias(slotKey), rawTransform); }
    function getSlotTransform(slotKey) { return getInstanceTransform(resolveSlotAlias(slotKey)); }

    const FLOOR_VIEWS = {
      all: { pos: [9.8, 7.6, 11.2], target: [0, 2.9, 0] },
      '1f': { pos: [6.8, 3.0, 8.2], target: [0.2, 1.3, 0] },
      '2f': { pos: [6.6, 6.4, 7.8], target: [0.2, 4.1, 0] }
    };

    function setFloorView(mode) {
      const v = FLOOR_VIEWS[mode] || FLOOR_VIEWS.all;
      camera.position.set(...v.pos);
      controls.target.set(...v.target);
      controls.update();
    }

    function resetCamera() {
      setFloorView('all');
    }

    // Direct 3D pointer pick & drag on decor items
    let cleanupPointerListeners = null;
    if (
      typeof THREE.Raycaster === 'function' &&
      typeof THREE.Vector2 === 'function' &&
      typeof THREE.Plane === 'function' &&
      renderer.domElement &&
      typeof renderer.domElement.addEventListener === 'function'
    ) {
      const domEl = renderer.domElement;
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hitPoint = new THREE.Vector3();
      const dragOffset = new THREE.Vector3();
      let draggingId = null;
      let dragStartY = 0;
      let dragStartClientY = 0;
      let prevShiftKey = false;

      const updateRay = (ev) => {
        const rect = domEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        return true;
      };

      const findHitInstanceId = (ev) => {
        if (!updateRay(ev)) return null;
        const targets = [];
        for (const rec of mountedItems.values()) {
          if (rec.mesh) targets.push(rec.mesh);
        }
        if (!targets.length) return null;
        const hits = raycaster.intersectObjects(targets, true);
        if (!hits.length) return null;
        let obj = hits[0].object;
        while (obj) {
          if (obj.userData && obj.userData.cottageInstanceId) return obj.userData.cottageInstanceId;
          obj = obj.parent;
        }
        return null;
      };

      const onPointerDown = (ev) => {
        if (!interactive || ev.button !== 0) return;
        const hitId = findHitInstanceId(ev);
        const rec = hitId ? mountedItems.get(hitId) : null;
        if (!rec || !rec.transform) return;
        selectedInstanceId = hitId;
        draggingId = hitId;
        controls.enabled = false;
        if (domEl.style) domEl.style.cursor = 'grabbing';

        const cur = rec.transform;
        dragStartY = cur.y;
        dragStartClientY = ev.clientY;
        prevShiftKey = Boolean(ev.shiftKey);
        dragPlane.constant = -cur.y;
        if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
          dragOffset.set(cur.x - hitPoint.x, 0, cur.z - hitPoint.z);
        } else {
          dragOffset.set(0, 0, 0);
        }
        updateSelectionGizmo();
        const tCopy = Object.assign({}, rec.transform);
        if (callbacks.onSelectInstance) callbacks.onSelectInstance(hitId, tCopy);
        else if (callbacks.onSelectSlot) callbacks.onSelectSlot(hitId, tCopy);
      };

      const onPointerMove = (ev) => {
        if (!interactive) return;
        if (!draggingId) {
          if (domEl.style) {
            domEl.style.cursor = findHitInstanceId(ev) ? 'grab' : '';
          }
          return;
        }
        const rec = mountedItems.get(draggingId);
        if (!rec || !rec.transform) return;
        const cur = rec.transform;
        const isShift = Boolean(ev.shiftKey);
        if (isShift !== prevShiftKey) {
          prevShiftKey = isShift;
          dragStartY = cur.y;
          dragStartClientY = ev.clientY;
          dragPlane.constant = -cur.y;
          if (updateRay(ev) && raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
            dragOffset.set(cur.x - hitPoint.x, 0, cur.z - hitPoint.z);
          }
        }

        const nextT = Object.assign({}, cur);
        if (isShift) {
          nextT.y = Math.max(0.16, Math.min(5.7, dragStartY + (dragStartClientY - ev.clientY) * 0.015));
        } else if (updateRay(ev)) {
          dragPlane.constant = -cur.y;
          if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
            nextT.x = Math.max(-2.8, Math.min(2.8, hitPoint.x + dragOffset.x));
            nextT.z = Math.max(-2.2, Math.min(2.2, hitPoint.z + dragOffset.z));
          }
        }
        const applied = applyRecordTransformInternal(rec, nextT);
        const entry = currentItems.find((it) => it && it.instanceId === draggingId);
        if (entry) Object.assign(entry, applied);
        if (rec.kind === 'lamp') updateRoomLights();
        if (rec.decorId.startsWith('bed_')) updateBuiltInBedVisibilityFromItems();
        updateSelectionGizmo();
        if (callbacks.onTransformChange) {
          callbacks.onTransformChange(draggingId, Object.assign({}, applied), false);
        }
      };

      const onPointerUp = () => {
        if (!draggingId) return;
        const doneId = draggingId;
        draggingId = null;
        controls.enabled = true;
        if (domEl.style) domEl.style.cursor = '';
        const rec = mountedItems.get(doneId);
        if (callbacks.onTransformChange && rec && rec.transform) {
          callbacks.onTransformChange(doneId, Object.assign({}, rec.transform), true);
        }
      };

      domEl.addEventListener('pointerdown', onPointerDown);
      domEl.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
      cleanupPointerListeners = () => {
        domEl.removeEventListener('pointerdown', onPointerDown);
        domEl.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
      };
    }

    const clock = new THREE.Clock();
    let rafId = 0;
    function animate() {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      if (activeHouseInstance && typeof activeHouseInstance.update === 'function') {
        activeHouseInstance.update(dt, elapsed);
      }
      for (const rec of mountedItems.values()) {
        if (!rec.spinners) continue;
        for (const sp of rec.spinners) {
          if (sp.mesh) sp.mesh.rotation[sp.axis || 'y'] += (sp.speed || 1) * dt;
        }
      }
      if (selectionGizmo.visible && gizmoMat) {
        gizmoMat.opacity = 0.72 + Math.sin(elapsed * 4.5) * 0.18;
      }
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function handleResize() {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', handleResize);

    return {
      applyState,
      setNightMode,
      setFloorView,
      resetCamera,
      setInteractive,
      setCallbacks,
      selectInstance,
      setInstanceTransform,
      getInstanceTransform,
      selectSlot,
      setSlotTransform,
      getSlotTransform,
      getDefaultTransform,
      dispose: () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
        if (cleanupPointerListeners) cleanupPointerListeners();
        renderer.dispose();
      }
    };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.CottageStage = {
    createCottageStage
  };
})(window);
