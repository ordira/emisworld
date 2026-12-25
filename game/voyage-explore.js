(function (game) {
  'use strict';

  const el = id => document.getElementById(id);
  const { I18N, VoyageRpg } = game;
  const { busy, cfg } = VoyageRpg;
  const english = () => I18N.getLang()==='en';
  const local = pair => pair[english() ? 1 : 0];
  const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(pointer:coarse)').matches;
  const loading = el('loading-screen');
  const canvas = document.querySelector('body > canvas');
  const journal = el('journal');
  const caption = el('caption');
  const cams = Array.from(document.querySelectorAll('[data-cam]'));
  const keys = new Set();
  function fail(error) {
    console.error(error);
    loading.classList.remove('hidden');
    el('status').textContent=english() ? 'Scene unavailable. Check your connection and WebGL 2 support, then refresh.'
      : '场景加载失败，请检查网络和浏览器的 WebGL 2 支持后刷新。';
    loading.querySelector('a').hidden=false;
  }

  async function launch(options) {
    const [T,{ OrbitControls }]=await Promise.all([import('three'),import('three/addons/controls/OrbitControls.js')]);
    const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    if (options.train) {
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=T.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate=false;
      renderer.shadowMap.needsUpdate=true;
    }
    const world=options.create(T,mobile);
    const {scene,camera,groundAt}=world;
    const controls=new OrbitControls(camera,canvas);
    controls.enableDamping=true;
    controls.dampingFactor=.08;
    controls.maxPolarAngle=Math.PI*.9;
    controls.minDistance=.65;
    controls.maxDistance=70;
    const [limitX,limitZ,maxY]=options.bounds;
    const animals=options.animals(world);
    const presets={panorama:options.panorama};
    for(const site of world.sites) {
      if (site.view) {
        const [x,z,tx,ty,tz]=site.view;
        presets[site.id]={pos:[x,groundAt(x,z)+2.18,z],target:[tx,ty,tz]};
      } else presets[site.id]={pos:site.from,target:site.look};
    }
    const start=presets[world.sites[0].id];
    camera.position.fromArray(start.pos);
    controls.target.fromArray(start.target);
    controls.update();
    function resize() {
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt((mobile?1350000:2200000)/(innerWidth*innerHeight))));
      renderer.setSize(innerWidth,innerHeight,false);
      camera.aspect=innerWidth/innerHeight;
      camera.fov=clamp(56/camera.aspect,60,86);
      camera.updateProjectionMatrix();
    }
    resize();
    addEventListener('resize',resize);
    let flight=null, selected=null, training=false, phase=1, dusk=false, cycle=false;
    const vec = new T.Vector3();
    function animalText(id) { return options.friends[id].slice(english()?2:0); }
    function observe(actor) {
      selected=actor;
      caption.hidden=!actor;
      if(!actor) return;
      const [name,desc]=animalText(actor.id);
      const title=document.createElement('strong');
      title.textContent=name;
      caption.replaceChildren(title,desc);
      if (actor.mentor && game.WorldRpgActive) {
        const npc=cfg.npcs.find(n=>n.id===actor.mentor);
        const talk=document.createElement('button');
        talk.textContent=english() ? `Talk to ${npc.nameEn}` : `和${npc.name}交谈`;
        talk.onclick=()=>{observe(null);game.WorldRpgActive.openNpcModal(npc);};
        caption.append(talk);
      }
    }
    function inspect(ray, hit) {
      let closest=hit ? hit.distance : 20, found;
      for(const actor of animals) {
        vec.copy(actor.root.position);
        vec.y+=actor.scale*(actor.info ? .58 : actor.isPet ? .43 : .79);
        const d=camera.position.distanceTo(vec);
        const ownBadge=actor.mentor && hit?.object.userData.npcId===actor.mentor;
        if ((ownBadge || d<closest) && ray.distanceToPoint(vec)<actor.scale*(actor.info ? .89 : actor.isPet ? .55 : .78)) {
          closest=d;
          found=actor;
        }
      }
      if (found) found.react=1;
      observe(found);
      return Boolean(found);
    }
    function cancelView() {
      flight=null;
      cams.forEach(btn=>btn.classList.remove('active'));
    }
    VoyageRpg.cancelView=cancelView;
    function view(pos,target) {
      keys.clear();
      game.WorldViewOptions.beginView();
      flight={from:camera.position.clone(),to:new T.Vector3(...pos),
        start:controls.target.clone(),end:new T.Vector3(...target),at:performance.now()};
      observe(null);
    }
    function visit(id) {
      const preset=presets[id];
      view(preset.pos,preset.target);
      cams.forEach(btn=>btn.classList.toggle('active',btn.dataset.cam===id));
    }
    function focus() {
      cancelView();
      camera.position.fromArray(start.pos);
      controls.target.fromArray(start.target);
      controls.update();
    }
    game.NAV.mountFocusHeroButton({getLang:I18N.getLang,onFocus:focus});
    const updateRpg=VoyageRpg.mount({THREE:T,world,renderer,inspect,view,groundAt});
    if (game.WorldResumePos) controls.target.copy(camera.position).add(new T.Vector3(0,0,-4));
    const avatar=game.WorldAvatarController.mountWorldAvatar({
      THREE:T,scene,camera,controls,renderer,getLang:I18N.getLang,baseGroundY:groundAt,
      spawnPos:options.spawn,spawnYaw:Math.PI,spiritFlight:true,surfaceIndex:false,
      bounds:{minX:-limitX,maxX:limitX,minZ:-limitZ,maxZ:limitZ,maxY},
      walkSpeed:5.5,sprintSpeed:10,resolveCollision:world.resolveAvatar,
      isBlockedPos:world.floorAt ? (x,z)=>world.floorAt(x,z)===null : null,
      isBusy:()=>Boolean(flight || busy()),blockInput:busy,onUserMove:cancelView
    });
    game.WorldViewOptions.setPresets(Object.fromEntries(cams.map(btn=>[btn.dataset.cam,presets[btn.dataset.cam]])));
    const audio=el('score');
    audio.volume=.33;
    el('btn-audio').onclick=async()=>{
      try {
        if (audio.paused) await audio.play();
        else audio.pause();
        el('btn-audio').setAttribute('aria-pressed',String(!audio.paused));
        el('btn-audio').classList.toggle('active',!audio.paused);
      } catch(error) {
        console.error(error);
        caption.textContent=english()?'Audio unavailable.':'音乐播放失败。';
        caption.hidden=false;
      }
    };
    const toggle=()=>document.body.classList.toggle('hud-hidden');
    el('btn-hide-hud').onclick=el('hud-restore-btn').onclick=toggle;
    el('btn-lang').onclick=()=>I18N.toggleLang();
    el('btn-journal').onclick=()=>{keys.clear();journal.showModal();};
    el('close').onclick=()=>journal.close();
    cams.forEach(btn=>{btn.onclick=()=>visit(btn.dataset.cam);});
    for(const btn of document.querySelectorAll('[data-mood]')) {
      btn.onclick=()=>{
        cycle=false;
        dusk=btn.dataset.mood==='dusk';
        world.setMood?.(btn.dataset.mood);
        phase=dusk?2:1;
      };
    }
    function language() {
      const en=english();
      document.documentElement.lang=en?'en':'zh-CN';
      const name=en?cfg.titleEn:cfg.title;
      document.title=`${name} · Emi’s World`;
      el('world-name').textContent=name;
      el('subtitle').textContent=local(options.subtitle);
      el('btn-lang').textContent=en?'中':'En';
      el('hud-restore-btn').textContent=en?'Show UI (U)':'显示界面 (U)';
      el('btn-mood-day').textContent=en?'Day':'白昼';
      el('btn-mood-dusk').textContent=en?'Dusk':'暮色';
      el('btn-journal').textContent=el('book-title').textContent=local(options.guide);
      el('btn-audio').textContent=local(options.music);
      el('intro').textContent=local(options.intro);
      el('close').title=en?'Close':'关闭';
      el('hud-hints').textContent=en ? 'WASD move · Q/E up/down · C hero · F interact · K quests · J guide · B bag · N market · I gear · M music · G map'
        : 'WASD 移动 · Q/E 升降 · C 角色 · F 互动 · K 任务 · J 图鉴 · B 背包 · N 集市 · I 装备 · M 音乐 · G 地图';
      canvas.setAttribute('aria-label',`${name} · ${el('hud-hints').textContent}`);
      const back=loading.querySelector('a');
      back.href=game.I18N.withLang('index.html');
      back.textContent=en?'World map':'返回地图';
      const nav=journal.querySelector('nav'), list=journal.querySelector('section');
      nav.replaceChildren();
      list.replaceChildren();
      for(const cam of cams) cam.textContent=cam.dataset.cam==='panorama' ? (en?'Overview':'全景') : local(options.sites[cam.dataset.cam]);
      for(const [id,label] of Object.entries(options.sites)) {
        const btn=document.createElement('button');
        btn.textContent=local(label);
        btn.onclick=()=>{journal.close();visit(id);};
        nav.append(btn);
      }
      if(options.train) {
        const clock=document.createElement('button');
        clock.textContent=en?'Day cycle':'自动昼夜';
        clock.onclick=()=>{cycle=!cycle;clock.setAttribute('aria-pressed',String(cycle));};
        nav.append(clock);
      }
      for(const id of Object.keys(options.friends)) {
        if(id==='traveler') continue;
        const actor=animals.find(a=>a.id===id);
        const [name,desc]=animalText(id);
        const btn=document.createElement('button');
        if(actor.info) btn.style.setProperty('--light',`#${actor.info.color.toString(16)}`);
        btn.innerHTML=`<strong>${name}</strong><small>${desc}</small>`;
        btn.onclick=()=>{
          journal.close();
          const {pos,target}=options.closeUp(actor,camera.aspect,world);
          view(pos,target);
          observe(actor);
        };
        list.append(btn);
      }
      avatar.refreshLang(I18N.getLang());
      if (selected) observe(selected);
    }
    I18N.subscribe(language);
    language();
    const navKey=/^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|ShiftLeft|ShiftRight|Space)$/;
    addEventListener('keydown',event=>{
      if (busy() || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
      if (!event.repeat && event.code==='KeyH') toggle();
      if (!event.repeat && event.code==='KeyJ') el('btn-journal').click();
      if (navKey.test(event.code)) {
        if (!avatar.isActive()) keys.add(event.code);
        cancelView();
        if (selected) observe(null);
      }
    });
    addEventListener('keyup',event=>keys.delete(event.code));
    addEventListener('blur',()=>keys.clear());
    document.addEventListener('click',e=>{
      if(e.target.closest('#btn-focus-hero,#btn-hero-closeup')) cancelView();
    },true);
    const next=new T.Vector3(), facing=new T.Vector3(), previous=new T.Vector3();
    function move(dt) {
      if(!keys.size) return;
      const down=(a,b)=>Number(keys.has(a)||keys.has(b));
      const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
      const r=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
      const h=down('KeyQ','Space')-Number(keys.has('KeyE'));
      camera.getWorldDirection(facing);
      facing.y=0;
      facing.normalize();
      const v=(down('ShiftLeft','ShiftRight')?11:6)*dt/Math.max(1,Math.hypot(f,r,h));
      const p=camera.position;
      next.set(clamp(p.x+(f*facing.x-r*facing.z)*v,-limitX,limitX),p.y+h*v,clamp(p.z+(f*facing.z+r*facing.x)*v,-limitZ,limitZ));
      if (world.floorAt && world.floorAt(next.x,next.z)===null && p.y<=groundAt(p.x,p.z)+2.21) {
        if (world.floorAt(next.x,p.z)!==null) next.z=p.z;
        else if (world.floorAt(p.x,next.z)!==null) next.x=p.x;
        else {next.x=p.x;next.z=p.z;}
      }
      world.resolveAvatar?.(next,p);
      const floor=groundAt(next.x,next.z,p.y-2);
      next.y=clamp(next.y,floor+2,maxY);
      if (world.floorAt && !h && p.y<=groundAt(p.x,p.z)+2.21 && world.floorAt(next.x,next.z)!==null) next.y=floor+2;
      controls.target.sub(p).add(next);
      p.copy(next);
    }
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost');});
    canvas.addEventListener('webglcontextrestored',()=>location.reload());
    let last=performance.now(),elapsed=0,frames=0,stamp=last;
    previous.copy(avatar.getPlayerPos());
    function frame(now) {
      const dt=clamp((now-last)/1000,0,.1);
      last=now;
      if(!document.hidden) {
        elapsed+=dt*(reduced ? .18 : 1);
        const paused=busy();
        if(paused || avatar.isActive()) keys.clear();
        if(flight) {
          const fraction=reduced ? 1 : clamp((now-flight.at)/550,0,1);
          const mix=1-(1-fraction)**3;
          camera.position.lerpVectors(flight.from,flight.to,mix);
          controls.target.lerpVectors(flight.start,flight.end,mix);
          if(fraction===1) flight=null;
        } else if(!paused && !avatar.isActive()) move(dt);
        controls.update();
        if(cycle&&!reduced) phase=(phase+dt/135)%4;
        world.update(elapsed,dt,phase);
        const p=game.WorldViewOptions.getViewHome() || avatar.getPlayerPos();
        if(options.train && !selected && !paused) {
          const message=options.train(world,previous,p);
          if(message) {
            caption.textContent=local(message);
            caption.hidden=false;
          } else if(training) caption.hidden=true;
          training=Boolean(message);
        }
        previous.copy(p);
        updateRpg(dt,elapsed);
        renderer.render(scene,camera);
        frames++;
        if(now-stamp>=500) {
          el('fps-badge').textContent=`${Math.round(frames*1000/(now-stamp))} FPS`;
          frames=0;stamp=now;
          const mood=cycle ? (english()?['Dawn','Day','Dusk','Night']:['晨','昼','暮','夜'])[Math.round(phase)%4] : el(dusk?'btn-mood-dusk':'btn-mood-day').textContent;
          el('telemetry').textContent=`X ${Math.round(p.x)} · Y ${Math.round(p.y)} · Z ${Math.round(p.z)} · ${mood}`;
        }
      }
      requestAnimationFrame(frame);
    }
    frame(last);
    loading.classList.add('hidden');
  }
  game.exploreVoyage = options => {
    const start = () => launch(options).catch(fail);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{ once:true });
    else start();
  };
})(window.GHIBLI_RPG);
