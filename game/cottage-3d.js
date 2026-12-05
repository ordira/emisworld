import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createCottageStage(container) {
  const width = container.clientWidth || 640;
  const height = container.clientHeight || 520;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6eef8);

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
  camera.position.set(6.4, 5.2, 7.2);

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
  controls.minDistance = 4.0;
  controls.maxDistance = 14.5;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.target.set(0, 1.45, 0);
  controls.update();

  // Ambient + Directional + Room Lamp
  const hemiLight = new THREE.HemisphereLight(0xfff8f0, 0xd8c6b8, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
  sunLight.position.set(7, 11, 8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -5.5;
  sunLight.shadow.camera.right = 5.5;
  sunLight.shadow.camera.top = 5.5;
  sunLight.shadow.camera.bottom = -5.5;
  scene.add(sunLight);

  const roomLight = new THREE.PointLight(0xffe4a0, 0.85, 11, 1.5);
  roomLight.position.set(0, 3.05, 0);
  scene.add(roomLight);

  // Garden Pedestal Base
  const gardenGroup = new THREE.Group();
  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.7, 0.36, 36),
    new THREE.MeshStandardMaterial({ color: 0xaee8ba, roughness: 0.9 })
  );
  grass.position.y = -0.22;
  grass.receiveShadow = true;
  gardenGroup.add(grass);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(4.42, 0.14, 10, 48),
    new THREE.MeshStandardMaterial({ color: 0xf4e4cb, roughness: 0.85 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.04;
  gardenGroup.add(rim);

  // Cute stepping stones
  for (let i = 0; i < 4; i++) {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.3, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xffe4b8, roughness: 0.8 })
    );
    stone.position.set(0.35 + (i % 2 ? 0.2 : -0.15), -0.02, 2.55 + i * 0.45);
    stone.receiveShadow = true;
    gardenGroup.add(stone);
  }
  scene.add(gardenGroup);

  const houseSlot = new THREE.Group();
  const lampSlot = new THREE.Group();
  const furnSlots = {
    seat: new THREE.Group(),
    table: new THREE.Group(),
    rug: new THREE.Group()
  };
  const decorSlots = {
    cornerL: new THREE.Group(),
    cornerR: new THREE.Group(),
    window: new THREE.Group()
  };
  scene.add(houseSlot, lampSlot, furnSlots.seat, furnSlots.table, furnSlots.rug, decorSlots.cornerL, decorSlots.cornerR, decorSlots.window);

  const animSpinners = [];
  let nightMode = false;
  let currentHouseId = null;
  let currentPlaced = {};

  function clearGroup(g) {
    while (g.children.length) {
      const ch = g.children[0];
      g.remove(ch);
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

  function addCutawayShell({ wallColor, floorColor, trimColor, windowFrameColor, style }) {
    const g = new THREE.Group();
    const W = 5.0, D = 4.6, H = 3.35, T = 0.22;

    // Floor slab
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.18, D), mat(floorColor, { roughness: 0.75 }));
    floor.position.set(0, 0.05, 0);
    floor.receiveShadow = true;
    floor.castShadow = true;
    g.add(floor);

    // Back wall (z = -D/2) with window cutout look
    const backLeft = new THREE.Mesh(new THREE.BoxGeometry(1.75, H, T), mat(wallColor));
    backLeft.position.set(-1.62, H / 2 + 0.08, -D / 2 + T / 2);
    backLeft.castShadow = true;
    backLeft.receiveShadow = true;

    const backRight = new THREE.Mesh(new THREE.BoxGeometry(1.75, H, T), mat(wallColor));
    backRight.position.set(1.62, H / 2 + 0.08, -D / 2 + T / 2);
    backRight.castShadow = true;
    backRight.receiveShadow = true;

    const backTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, T), mat(wallColor));
    backTop.position.set(0, H - 0.42, -D / 2 + T / 2);
    backTop.castShadow = true;

    const backBot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, T), mat(wallColor));
    backBot.position.set(0, 0.65, -D / 2 + T / 2);
    backBot.castShadow = true;
    backBot.receiveShadow = true;

    // Window glass + sill + frame
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 1.25),
      mat(nightMode ? 0x1c2b59 : 0xbbeaff, { transparent: true, opacity: 0.55, emissive: nightMode ? 0x243b78 : 0x8ad8ff, emissiveIntensity: 0.25 })
    );
    winGlass.position.set(0, 1.88, -D / 2 + T / 2);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 0.38), mat(trimColor));
    sill.position.set(0, 1.24, -D / 2 + 0.22);
    sill.receiveShadow = true;
    const winCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.25, 0.08), mat(windowFrameColor || trimColor));
    winCrossV.position.set(0, 1.88, -D / 2 + T / 2);
    const winCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 0.08), mat(windowFrameColor || trimColor));
    winCrossH.position.set(0, 1.88, -D / 2 + T / 2);
    g.add(backLeft, backRight, backTop, backBot, winGlass, sill, winCrossV, winCrossH);

    // Left wall (x = -W/2)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), mat(wallColor));
    leftWall.position.set(-W / 2 + T / 2, H / 2 + 0.08, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    g.add(leftWall);

    // Baseboard trim
    const baseB = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.16, 0.08), mat(trimColor));
    baseB.position.set(0, 0.2, -D / 2 + T + 0.02);
    const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, D - 0.1), mat(trimColor));
    baseL.position.set(-W / 2 + T + 0.02, 0.2, 0);
    g.add(baseB, baseL);

    // Corner decorative pillars on front-right & front-left (low profile so view stays wide open)
    const postMat = mat(trimColor);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, H, 12), postMat);
    p1.position.set(-W / 2 + 0.12, H / 2 + 0.08, D / 2 - 0.12);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, H, 12), postMat);
    p2.position.set(W / 2 - 0.12, H / 2 + 0.08, -D / 2 + 0.12);
    g.add(p1, p2);

    if (style === 'starry') {
      // Gold stars on cobalt wall
      for (let i = 0; i < 7; i++) {
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mat(0xffdc6b, { emissive: 0xffc83d, emissiveIntensity: 0.55 }));
        star.position.set(-1.9 + (i % 4) * 1.25, 2.4 + (i % 2) * 0.45, -D / 2 + T + 0.03);
        g.add(star);
      }
    }
    return g;
  }

  function buildHouseModel(houseId) {
    const bd = window.GHIBLI_RPG && window.GHIBLI_RPG.BACKYARD_DATA;
    const def = bd && bd.getHouseDef && bd.getHouseDef(houseId);
    if (!def) {
      // Empty starter preview plot
      const g = new THREE.Group();
      const pad = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 4.0), mat(0xf6e8d2));
      pad.position.y = 0.03;
      const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 8), mat(0x9b6b43));
      signPost.position.set(0, 0.65, 0);
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.1), mat(0xfff3d8));
      signBoard.position.set(0, 1.18, 0.04);
      g.add(pad, signPost, signBoard);
      return g;
    }

    const pal = def.palette;
    const g = addCutawayShell({
      wallColor: pal.wall,
      floorColor: pal.floor,
      trimColor: pal.trim,
      windowFrameColor: pal.trim,
      style: houseId === 'house_starry_studio' ? 'starry' : 'normal'
    });

    const roofY = 3.44;
    if (houseId === 'house_candy_dome') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(3.0, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
        mat(pal.roof, { roughness: 0.5 })
      );
      dome.scale.set(1.0, 0.68, 0.94);
      dome.position.y = roofY - 0.15;
      dome.castShadow = true;
      const frosting = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.18, 10, 32), mat(0xfff9f2));
      frosting.rotation.x = Math.PI / 2;
      frosting.position.y = roofY - 0.1;
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.95, 12), mat(0xffd2e6));
      chimney.position.set(-1.3, roofY + 1.1, -1.0);
      const berryTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), mat(0xff4f86));
      berryTop.position.set(0, roofY + 1.95, 0);
      g.add(dome, frosting, chimney, berryTop);
    } else if (houseId === 'house_choco_waffle') {
      const roofL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 3.0), mat(pal.roof));
      roofL.position.set(0, roofY + 0.65, -1.2);
      roofL.rotation.x = 0.48;
      roofL.castShadow = true;
      const roofR = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 3.0), mat(pal.roof));
      roofR.position.set(0, roofY + 0.65, 1.2);
      roofR.rotation.x = -0.48;
      roofR.castShadow = true;
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.22, 0.26), mat(pal.trim));
      ridge.position.set(0, roofY + 1.32, 0);
      const wafer = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.14), mat(0xd99b52));
      wafer.position.set(-2.52, 2.0, 0.8);
      wafer.rotation.y = Math.PI / 2;
      g.add(roofL, roofR, ridge, wafer);
    } else if (houseId === 'house_gingerbread') {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.85, 1.85, 4), mat(0xc97b42));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = roofY + 0.88;
      roof.castShadow = true;
      const icingRim = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.22, 5.05), mat(0xfff9f5));
      icingRim.position.y = roofY;
      // Candy cane stripes on front-left pillar
      for (let k = 0; k < 5; k++) {
        const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.04, 8, 16), mat(k % 2 ? 0xff4c75 : 0xffffff));
        stripe.rotation.x = Math.PI / 2;
        stripe.position.set(-2.38, 0.45 + k * 0.62, 2.18);
        g.add(stripe);
      }
      g.add(roof, icingRim);
    } else if (houseId === 'house_wind_loft') {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.75, 1.7, 4), mat(pal.roof));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = roofY + 0.8;
      roof.castShadow = true;
      // Spinning windmill attached to left wall
      const hub = new THREE.Group();
      hub.position.set(-2.65, 2.3, 0.5);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.35, 10), mat(0x8b5e3c));
      axle.rotation.z = Math.PI / 2;
      hub.add(axle);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.15, 0.26), mat(0xfff4d8));
        const wrap = new THREE.Group();
        wrap.rotation.x = (b * Math.PI) / 2;
        blade.position.y = 0.62;
        wrap.add(blade);
        hub.add(wrap);
      }
      g.add(roof, hub);
      animSpinners.push({ mesh: hub, axis: 'x', speed: 0.9 });
    } else if (houseId === 'house_peach_tea') {
      const tier1 = new THREE.Mesh(new THREE.ConeGeometry(3.9, 1.25, 4), mat(pal.roof));
      tier1.rotation.y = Math.PI / 4;
      tier1.position.y = roofY + 0.55;
      tier1.castShadow = true;
      const tier2 = new THREE.Mesh(new THREE.ConeGeometry(2.3, 0.95, 4), mat(0xe67396));
      tier2.rotation.y = Math.PI / 4;
      tier2.position.y = roofY + 1.38;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), mat(0xffd56b));
      finial.position.y = roofY + 1.92;
      // Blossom branch outside left corner
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.2, 8), mat(0x5d3b2e));
      branch.position.set(-2.9, 1.3, -1.6);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), mat(0xffb7d5));
      crown.position.set(-2.9, 2.45, -1.6);
      g.add(tier1, tier2, finial, branch, crown);
    } else if (houseId === 'house_starry_studio') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.85, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), mat(pal.roof));
      dome.scale.set(1.02, 0.65, 0.92);
      dome.position.y = roofY - 0.08;
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 10, 20, Math.PI * 1.35), mat(0xffd54f, { emissive: 0xffc107, emissiveIntensity: 0.6 }));
      moon.position.set(0, roofY + 1.95, 0);
      moon.rotation.z = 0.6;
      g.add(dome, moon);
    } else if (houseId === 'house_crystal_dome') {
      const crystalMat = mat(0x9ce2ff, { transparent: true, opacity: 0.55, emissive: 0x3ba6ff, emissiveIntensity: 0.25, roughness: 0.15 });
      const dome = new THREE.Mesh(new THREE.ConeGeometry(3.55, 2.15, 6), crystalMat);
      dome.position.y = roofY + 1.0;
      const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), mat(0xf4b8ff, { emissive: 0xd06bff, emissiveIntensity: 0.55 }));
      crown.position.y = roofY + 2.28;
      g.add(dome, crown);
      animSpinners.push({ mesh: crown, axis: 'y', speed: 0.8 });
    } else if (houseId === 'house_celestial_pavilion') {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.9, 1.45, 8), mat(pal.roof));
      roof.position.y = roofY + 0.7;
      roof.castShadow = true;
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.1, 10, 8), mat(0xffd56b, { metalness: 0.6 }));
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.position.y = roofY + 0.02;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mat(0xfff4b8, { emissive: 0xffd56b, emissiveIntensity: 0.55 }));
      pearl.position.y = roofY + 1.55;
      // Cloud puffs around base
      for (let c = 0; c < 6; c++) {
        const ang = (c / 6) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mat(0xffffff));
        puff.scale.set(1.3, 0.7, 1.0);
        puff.position.set(Math.cos(ang) * 3.15, 0.15, Math.sin(ang) * 2.85);
        g.add(puff);
      }
      g.add(roof, goldTrim, pearl);
    }
    return g;
  }

  function buildLampModel(lampId) {
    const bd = window.GHIBLI_RPG && window.GHIBLI_RPG.BACKYARD_DATA;
    const def = bd && bd.getDecorDef && bd.getDecorDef(lampId);
    if (!def) {
      roomLight.color.setHex(0xffe8b8);
      roomLight.intensity = nightMode ? 0.55 : 0.45;
      return null;
    }
    roomLight.color.setHex(def.lightColor || 0xffe4a0);
    roomLight.intensity = (def.lightIntensity || 1.5) * (nightMode ? 1.8 : 0.9);

    const g = new THREE.Group();
    g.position.set(0, 3.2, 0);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), mat(0x6b5344));
    cord.position.y = -0.21;
    g.add(cord);

    const bulbMat = mat(def.lightColor || 0xffe4a0, {
      emissive: def.lightColor || 0xffe4a0,
      emissiveIntensity: nightMode ? 1.45 : 0.75
    });

    if (lampId === 'lamp_crystal_prism') {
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
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 10, 24), bulbMat);
      halo.position.y = -0.52;
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), bulbMat);
      core.position.y = -0.52;
      g.add(halo, core);
    } else {
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.34, 14), bulbMat);
      shade.position.y = -0.5;
      g.add(shade);
    }
    return g;
  }

  function buildFurnitureModel(decorId) {
    const g = new THREE.Group();
    if (decorId === 'sofa_marshmallow' || decorId === 'sofa_truffle') {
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
      // Tabletop accent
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
    } else if (decorId.startsWith('rug_')) {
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
    return g;
  }

  function buildOrnamentModel(decorId) {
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
      animSpinners.push({ mesh: gear, axis: 'z', speed: 1.1 });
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
      animSpinners.push({ mesh: ring, axis: 'y', speed: 0.9 });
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
    }
    return g;
  }

  function applyState(cottageState = {}) {
    animSpinners.length = 0;
    currentHouseId = cottageState.activeHouseId || null;
    currentPlaced = Object.assign({}, cottageState.placed || {});

    clearGroup(houseSlot);
    houseSlot.add(buildHouseModel(currentHouseId));

    clearGroup(lampSlot);
    const lampMesh = buildLampModel(currentPlaced.lamp);
    if (lampMesh) lampSlot.add(lampMesh);

    const fPos = {
      seat: [-1.35, 0.08, -0.95],
      table: [1.3, 0.08, -0.95],
      rug: [0, 0.08, 0.45]
    };
    for (const k of ['seat', 'table', 'rug']) {
      clearGroup(furnSlots[k]);
      const id = currentPlaced[k];
      if (id) {
        const m = buildFurnitureModel(id);
        m.position.set(...fPos[k]);
        furnSlots[k].add(m);
      }
    }

    const dPos = {
      cornerL: [-1.88, 0.08, 1.35],
      cornerR: [1.75, 0.08, 1.25],
      window: [0, 1.32, -2.06]
    };
    for (const k of ['cornerL', 'cornerR', 'window']) {
      clearGroup(decorSlots[k]);
      const id = currentPlaced[k];
      if (id) {
        const m = buildOrnamentModel(id);
        m.position.set(...dPos[k]);
        decorSlots[k].add(m);
      }
    }
  }

  function setNightMode(enabled) {
    nightMode = Boolean(enabled);
    scene.background.setHex(nightMode ? 0x161b33 : 0xf6eef8);
    hemiLight.intensity = nightMode ? 0.38 : 0.95;
    sunLight.intensity = nightMode ? 0.28 : 1.35;
    applyState({ activeHouseId: currentHouseId, placed: currentPlaced });
  }

  function resetCamera() {
    camera.position.set(6.4, 5.2, 7.2);
    controls.target.set(0, 1.45, 0);
    controls.update();
  }

  const clock = new THREE.Clock();
  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    for (const sp of animSpinners) {
      if (sp.mesh) sp.mesh.rotation[sp.axis || 'y'] += (sp.speed || 1) * dt;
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
    resetCamera,
    dispose: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    }
  };
}
