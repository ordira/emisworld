(function (game) {
  'use strict';

  const { I18N, PlayerStore: store, NAV } = game;
  const el = id => document.getElementById(id);
  const en = () => I18N.getLang() === 'en';
  const local = pair => pair[en() ? 1 : 0];
  const busy = () => Boolean(game.NpcManager?.isOpen() || document.querySelector(
    'dialog[open], .wrpg-modal-bg.active, #amys-scene-opening-modal, .rpg-modal-backdrop.active, #bag-lite-modal.is-open, #ghibli-merchant-modal.is-open, .amys-story-backdrop, #lv30-congrats-bg.active'
  ));
  const file = NAV.getCurrentWorldFile();
  const mapId = file.replace(/\.html$/, '');
  const cfg = game.WORLD_CONFIGS[mapId];
  game.MarketMerchant.mountHudButton({ mapId });

  // Capture before avatar, focus and view hotkeys, but leave dialog navigation and Escape alone.
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
    if (busy()) {
      if (event.code==='KeyU' || event.code==='KeyC' || (event.code==='KeyB' && !game.BackpackUI.isLiteOpen())) event.stopImmediatePropagation();
      return;
    }
    const shortcut = {
      KeyM: 'btn-audio', KeyG: 'ghibli-map-btn', KeyI: 'uhud-btn-equip',
      KeyN: 'ghibli-merchant-btn', KeyK: 'btn-voyage'
    }[event.code];
    if (!event.repeat && shortcut) el(shortcut)?.click();
  }, true);

  function mount({ THREE, world, renderer, inspect, view, groundAt }) {
    const { scene, camera } = world;
    const panel = el('voyage-log');
    const point = new THREE.Vector3(...cfg.portal);
    const ring = new THREE.Group();
    ring.position.copy(point);
    const gold = new THREE.MeshBasicMaterial({ color: 0xffdd95 });
    const edge = new THREE.MeshBasicMaterial({ color: cfg.accentColor });
    const aperture = new THREE.Mesh(new THREE.CircleGeometry(2.28, 64), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { clock: { value: 0 }, tint: { value: new THREE.Color(cfg.accentColor) }, open: { value: 0 } },
      vertexShader: `varying vec2 v;
        void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 v; uniform float clock,open; uniform vec3 tint;
        void main(){
          float r=length(v),a=atan(v.y,v.x);
          float band=pow(.5+.5*sin(32.*r+4.*a-clock*3.),4.);
          vec3 color=mix(vec3(.35,.32,.48),tint,open)+band*.39;
          gl_FragColor=vec4(color, (.12+open*.44)*(.5+band*.4)+pow(r,8.)*.58);
        }`
    }));
    ring.add(aperture);
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(2.28,.08,8,64), edge));
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(2.52,.035,6,64), gold));
    const rune = new THREE.OctahedronGeometry(.13);
    for (let i=0; i<16; i++) {
      const a=i*Math.PI/8;
      const star=new THREE.Mesh(rune, i%4 ? edge : gold);
      star.position.set(2.52*Math.cos(a),2.52*Math.sin(a),0);
      star.rotation.z=a;
      star.scale.x=i%4 ? 1.4 : 3;
      ring.add(star);
    }
    scene.add(ring);
    const button = el('btn-voyage');
    const status = el('rpg-radar');
    const player = () => game.WorldViewOptions?.getViewHome() || game.WorldAvatar?.getPlayerPos() || camera.position;
    let engine, lastCheck = -1, lastCount = -1;
    const endingKey = `voyage_ending_${mapId}`;
    const isAlpha = mapId === 'alpha-world';
    const starGate = isAlpha ? game.createStarGate(THREE, scene, {
      center: [0,46,-10], radius: 3.5, lang: I18N.getLang(),
      zh: '星际之门 · 选择航线', en: 'Star Gate · Choose a route'
    }) : null;
    const focusStar = el('btn-star-gate');
    if (starGate) {
      starGate.group.visible = false;
      focusStar.onclick = () => {
        if (engine?.isPortalUnlocked()) view([0,47.5,3],starGate.group.position.toArray());
      };
    }
    const hasReturn = () => mapId === 'lava-crystal-world' && game.StoryOpenings.hasSeen('voyage_ending_alpha-world');

    function savePosition() {
      const p = player();
      NAV.saveWorldPosition(file, { x:p.x, y:p.y, z:p.z, yaw:game.WorldAvatar?.getYaw() });
    }
    game.BackpackUI.configure({ beforeLeave: savePosition });
    document.addEventListener('click', event => {
      const link=event.target.closest('#uhud-btn-equip,#ghibli-map-btn');
      if (!link) return;
      savePosition();
      link.href=link.id==='uhud-btn-equip' ? NAV.withReturn('equipment.html',file,I18N.getLang()) : I18N.withLang('index.html');
    }, true);

    function action(label, fn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.onclick = fn;
      panel.append(btn);
      return btn;
    }
    function message(tag, value) {
      const node = document.createElement(tag);
      node.textContent = value;
      panel.append(node);
    }
    function warp(destination = cfg.nextPortalFile) {
      engine.tryWarpPortal(() => {
        savePosition();
        location.href=I18N.withLang(destination);
      });
    }
    function showEnding(ready = false) {
      panel.replaceChildren();
      message('h2', local(cfg.ending));
      if (isAlpha && !ready) {
        message('p', en() ? 'The tree opens its ears. The transmitter is ready.' : '星冠古树张开了耳朵。传声叶亮了。');
        const reply = action(en() ? 'Send' : '发送', () => {
          reply.textContent = en() ? 'Only your own voice comes back…' : '只有你自己的声音传回来……';
        });
        action(en() ? 'Listen first' : '先听', () => showEnding(true));
      } else {
        game.StoryOpenings.markSeen(endingKey);
        message('p', local(cfg.ending.slice(2)));
        if (engine.isPortalUnlocked()) {
          if (starGate) message('h2', en() ? 'Star Gate · Choose a route' : '星际之门 · 选择航线');
          action(portalName(), () => warp());
          if (starGate) {
            action(en() ? 'Return home → Valley of the Wind' : '回到故乡 → 风之河谷', () => warp('ghibli-valley.html'));
            action(en() ? 'Uncharted planet · Coming soon' : '未知星球 · 敬请期待', null).disabled=true;
          }
        }
      }
      action(en() ? 'Close' : '合上手记', () => panel.close());
      if (!panel.open) panel.showModal();
    }
    const portalName = () => en() ? `Portal → ${cfg.nextPortalEn}` : `时空隧道 → ${cfg.nextPortalZh}`;
    const gateName = () => en() ? 'Star Gate · Choose a route' : '星际之门 · 选择航线';
    function portal() {
      if (!engine) return log();
      if (engine.isPortalUnlocked()) return showEnding(game.StoryOpenings.hasSeen(endingKey));
      engine.tryWarpPortal();
    }
    function log() {
      panel.replaceChildren();
      const rec = engine?.getPortalRecord();
      message('h2', en() ? 'Star Voyage · After the Third Beat' : '星际远航 · 第三拍之后');
      message('p', rec
        ? (en() ? 'Choose a mentor to talk. Click a landmark to look around; C returns to your hero.' : '选择导师交谈。点击地标可观景，按 C 回到角色。')
        : local(cfg.locked));
      for (const npc of cfg.npcs) {
        const progress = store.getNpcProgress(npc.id, npc.stages.length, mapId);
        const row = document.createElement('div');
        const talk = action(`${progress.done ? '✓' : `${progress.stage}/3`}  ${en() ? npc.nameEn : npc.name}`, () => {
          panel.close();
          engine.openNpcModal(npc);
        });
        talk.disabled = !rec;
        const locate = action(en() ? 'Locate' : '定位', () => {
          panel.close();
          const y = npc.fixedY ?? groundAt(npc.x,npc.z);
          view([npc.x, y+2.2, npc.z+5], [npc.x, y+1.3, npc.z]);
        });
        row.append(talk,locate);
        panel.append(row);
      }
      if (rec) {
        const boss = cfg.boss;
        message('p', engine.getPortalTooltipText(cfg.nextPortalZh,cfg.nextPortalEn));
        if (rec.canChallenge) {
          const def=game.DATA.BEASTS[boss.beastId];
          action(`⚔ ${en() ? def.nameEn : def.name} · Lv.${def.level}`, () => {
            panel.close();
            engine.launchBattle(boss.beastId,boss.instanceId,true);
          });
        }
        if (rec.count) action(local(cfg.ending), () => showEnding(game.StoryOpenings.hasSeen(endingKey)));
        action(starGate && rec.portalOpen ? gateName() : portalName(), () => { panel.close(); portal(); });
        if (hasReturn()) {
          message('p', en() ? 'You unfold a paper fan. Slowhill raises two feelers into the breeze. “Again.”' : '你折了一把纸扇。慢山的两根触角在风里弯下去。“还要。”');
        }
      }
      action(en() ? 'Close' : '关闭', () => panel.close());
      if (!panel.open) panel.showModal();
    }
    button.onclick = log;
    const nearStar = () => starGate?.group.visible && player().distanceTo(starGate.group.position)<4;
    const nearby = () => {
      const p = player();
      return nearStar() || (Math.hypot(p.x-point.x,p.z-point.z)<3 && Math.abs(p.y-point.y)<4);
    };
    const enter = el('voyage-enter');
    enter.onclick = portal;
    window.addEventListener('keydown', event => {
      if (event.code!=='KeyF' || event.repeat || busy() || event.defaultPrevented || !nearby() ||
          event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      portal();
    }, true);

    function interact(raycaster, hit) {
      const targets = starGate?.group.visible ? [aperture,starGate.hitTarget] : [aperture];
      const gate = raycaster.intersectObjects(targets,false)[0];
      const first = gate && (!hit || gate.distance < hit.distance) ? gate : hit;
      if (inspect?.(raycaster.ray,first)) return true;
      if (gate && first===gate) {
        portal();
        return true;
      }
      return false;
    }
    function connect() {
      if (engine || !store.isWorldUnlocked(mapId)) return;
      engine = game.WorldRpgEngine.mount({
        THREE, scene, camera, renderer, mapId, customHudBar: true, getLang: I18N.getLang,
        getGroundY: groundAt, isBusy: busy, inspect: interact,
        getNpcResident: npc => world.animals.find(a => a.mentor === npc.id)?.root
      });
      if (!engine) throw new Error(`Cannot mount ${mapId}`);
      if (game.WorldResumePos && !game.WorldAvatar) {
        const p = game.WorldResumePos;
        camera.position.set(p.x,p.y+1.8,p.z);
      }
    }
    connect();
    // Locked links still offer a read-only wildlife tour while the save is loading.
    if (!engine) {
      const ray = new THREE.Raycaster();
      let start;
      renderer.domElement.addEventListener('pointerdown', e => { start = [e.clientX,e.clientY]; });
      renderer.domElement.addEventListener('pointerup', e => {
        if (engine || !start || busy() || Math.hypot(e.clientX-start[0],e.clientY-start[1])>=7) return;
        ray.setFromCamera({ x:2*e.clientX/innerWidth-1, y:1-2*e.clientY/innerHeight },camera);
        interact(ray);
      });
    }
    I18N.subscribe(lang => {
      engine?.setLang(lang);
      starGate?.setLang(lang);
      lastCheck=-1;
      if (panel.open) log();
    });
    return function update(dt, elapsed) {
      engine?.update(dt,elapsed);
      if (starGate?.group.visible) starGate.update(elapsed);
      aperture.material.uniforms.clock.value=elapsed;
      ring.rotation.z=elapsed*.11;
      if (elapsed-lastCheck<.25) return;
      lastCheck=elapsed;
      connect();
      const rec=engine?.getPortalRecord();
      if (starGate) {
        starGate.group.visible=Boolean(rec?.portalOpen);
        focusStar.hidden=!starGate.group.visible;
        focusStar.textContent=en() ? '✦ Locate Star Gate' : '✦ 定位星际之门';
      }
      const label=rec ? `${rec.doneNpcsCount}/4` : (en() ? 'Preview' : '预览');
      button.textContent=`✦ ${en() ? 'Quests' : '任务'} ${label}`;
      edge.color.set(rec?.portalOpen ? cfg.accentColor : '#998da8');
      aperture.material.uniforms.open.value=rec?.portalOpen ? 1 : 0;
      enter.textContent=`${rec?.portalOpen ? '✦' : '🔒'} ${nearStar() ? gateName() : portalName()} (F)`;
      enter.hidden=!nearby() || busy();
      if (status && mapId!=='atlantis-world') {
        status.hidden=!!rec;
        if (!rec) status.textContent=local(cfg.locked);
      }
      if (rec?.count && rec.count!==lastCount && !busy() && !game.StoryOpenings.hasSeen(endingKey)) {
        lastCount=rec.count;
        showEnding();
      }
    };
  }
  game.VoyageRpg = { mount, busy, cfg };
})(window.GHIBLI_RPG);
