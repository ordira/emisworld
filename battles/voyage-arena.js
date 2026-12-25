window.GHIBLI_BATTLE.initVoyageArena = function (bundle) {
  'use strict';
  const { BEASTS } = window.GHIBLI_RPG.DATA;
  const requested = BEASTS[new URLSearchParams(location.search).get('beast')];
  const beast = requested?.voyage ? requested : BEASTS.atlantis_wild_1;
  const reef = beast.worldId === 'atlantis-world';
  const lava = beast.worldId === 'lava-crystal-world';
  const theme = reef
    ? { zh: '白玉神门', en: 'Jade Gate', sky: 0x08294e, horizon: 0x197794, floor: 0x246077, glow: 0x72ffff }
    : lava
      ? { zh: '黑曜王座', en: 'Obsidian Throne', sky: 0x1e112b, horizon: 0x8b312d, floor: 0x44283c, glow: 0xffab4b }
      : { zh: '世界树心', en: 'Heartwood', sky: 0x142044, horizon: 0x3b8284, floor: 0x20514b, glow: 0x98ffd4 };
  document.body.dataset.realm = beast.worldId;
  window.GHIBLI_BATTLE.initBattleScene(bundle, {
    voyage: true, sceneId: beast.worldId, defaultReturnPage: beast.returnPage, defaultBeastId: beast.id,
    titleZh: `星际远航 · ${theme.zh}`, titleEn: `Star Voyage · ${theme.en}`,
    backgroundColor: theme.sky, fogColor: theme.horizon, fogDensity: 0.025,
    hemiSky: theme.glow, hemiGround: theme.floor, fillColor: theme.glow, bloomStrength: 0.38,
    pmrem: { topColor: theme.sky, horizonColor: theme.horizon, groundColor: theme.floor },
    buildArena: ctx => buildVoyageArena(ctx, theme, reef, lava)
  });
};

function buildVoyageArena({ THREE, scene }, theme, reef, lava) {
  const H = window.GHIBLI_BATTLE.ArenaHelpers;
  const rng = H.createRng(20261222);
  const sky = H.createSkyDome(THREE, {
    topColor: theme.sky, midColor: theme.sky, horizonColor: theme.horizon,
    bottomColor: theme.floor, stars: reef || lava ? 0 : 420
  });
  const ring = H.createGlowingArenaRing(THREE, {
    radius: 9.5, primaryColor: theme.glow, secondaryColor: 0xffdb8b,
    runeCount: 24, style: reef ? 'runes' : lava ? 'hex' : 'petals'
  });
  const motes = H.createFloatingParticles(THREE, {
    count: 480, colors: [theme.glow, 0xffe9af, theme.horizon], size: 0.1, speedY: lava ? 1.25 : 0.36
  });
  scene.add(sky, ring.group, motes.points);
  function add(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }
  const stone = new THREE.MeshStandardMaterial({ color: theme.floor, roughness: 0.41, metalness: 0.38 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xffcd81, roughness: 0.24, metalness: 0.69 });
  const glow = new THREE.MeshBasicMaterial({ color: theme.glow });
  add(new THREE.CylinderGeometry(10, 11, 1.9, 64), stone, 0, -0.95, 0).receiveShadow = true;
  const flow = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: 0 }, base: { value: new THREE.Color(theme.floor) },
      hot: { value: new THREE.Color(theme.glow) }, magma: { value: lava }
    },
    vertexShader: `varying vec2 p; void main(){
      p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec2 p; uniform float t; uniform vec3 base,hot; uniform bool magma;
      void main(){
        vec2 q=p+sin(p.yx*.75+t*.43);
        float v=sin(q.x*1.6+t*.6)+cos(q.y*1.7-t*.24)+sin((q.x+q.y)*.93+t*.13);
        float edge=1.-smoothstep(.0,.38,abs(v));
        gl_FragColor=vec4(mix(base,hot,magma ? .25+.75*edge : .12+.44*edge),1.);
      }`
  });
  add(new THREE.CircleGeometry(62, 64), flow, 0, -1.5, 0).rotation.x = -Math.PI / 2;
  const animated = [];
  if (reef) {
    const jade = new THREE.MeshStandardMaterial({ color: 0xc7ffff, roughness: 0.24 });
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = side * (5 + i * 3.5);
        const z = -11 + i * 0.7;
        const h = 11 - i * 1.6;
        add(new THREE.CylinderGeometry(0.64, 0.9, h, 12), jade, x, h / 2 - 1.5, z);
        for (const y of [0.2, h - 1.8]) add(new THREE.CylinderGeometry(1, 1, 0.35, 12), gold, x, y, z);
      }
      const bell = add(new THREE.CylinderGeometry(0.45, 0.93, 1.5, 16), gold, side * 3.4, 7.2, -11);
      add(new THREE.SphereGeometry(0.26), glow, side * 3.4, 6.39, -11);
      animated.push(t => { bell.rotation.z = side * Math.sin(t * 1.7) * 0.24; });
    }
    add(new THREE.BoxGeometry(13, 0.65, 2.3), jade, 0, 9.7, -11);
    add(new THREE.TorusGeometry(4.3, 0.11, 8, 72), glow, 0, 4.5, -12);
  } else if (lava) {
    for (let i = 0; i < 42; i++) {
      const crystal = H.createCrystalSpire(THREE, {
        color: [0xff893c, 0xb17afc, 0x702858][i % 3], height: 2 + 12 * rng(), radius: 0.8 + rng()
      });
      const a = Math.PI * rng();
      crystal.position.set(19 * Math.cos(a), -1.6, -6 - 11 * Math.sin(a));
      crystal.rotation.z = 0.55 * Math.cos(a);
      scene.add(crystal);
    }
    for (let i = 0; i < 3; i++) {
      const orbit = add(new THREE.TorusGeometry(2.8 + i * 0.6, 0.11, 6, 56), gold, 0, 4.6, -11);
      animated.push(t => { orbit.rotation.set(0.3 * i, t * 0.42 + i, i * 0.48); });
    }
    const core = add(new THREE.OctahedronGeometry(1.65), glow, 0, 4.6, -11);
    animated.push(t => { core.rotation.y = t; core.position.y = 4.6 + 0.35 * Math.sin(t); });
  } else {
    for (let i = 0; i < 12; i++) {
      const tree = H.createPainterlyTree(THREE, {
        style: 'crystal', scale: 1.8 + 2 * rng(), trunkColor: 0x476f76, leafColors: [0x67b8ac, 0x89e4d2, 0xbbeedd]
      });
      tree.position.set((i - 5.5) * 4, -1.6, -12 - 10 * rng());
      scene.add(tree);
    }
    const dew = new THREE.MeshStandardMaterial({ color: 0x9ce9fb, roughness: 0.02, metalness: 0.45, transparent: true, opacity: 0.66 });
    const droplet = new THREE.SphereGeometry(1, 16, 12);
    for (let i = 0; i < 26; i++) {
      const y = rng() * 9;
      const drop = add(droplet, dew, rng() * 32 - 16, y, -10 - rng() * 5);
      drop.scale.setScalar(0.12 + rng() * 0.62);
      animated.push(t => { drop.position.y = y + 0.53 * Math.sin(t * 0.72 + i); });
    }
  }
  return { update(dt, t) {
    ring.update(dt, t);
    motes.update(dt, t);
    flow.uniforms.t.value = t;
    for (const animate of animated) animate(t);
  } };
}
