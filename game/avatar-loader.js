(function (global) {
  'use strict';

  const AVATAR_CATALOG = {
    'casual-girl': {
      id: 'casual-girl',
      type: 'html',
      name: '休闲女孩',
      nameEn: 'Casual Girl',
      icon: '👧',
      src: './avatar/casual-girl.html?embed=1',
      globalName: 'CasualGirlAvatar'
    },
    'chinese-chef': {
      id: 'chinese-chef',
      type: 'html',
      name: '中式厨师',
      nameEn: 'Chinese Chef',
      icon: '👨‍🍳',
      src: './avatar/chinese-chef.html?embed=1',
      globalName: 'ChineseChefAvatar'
    },
    'glb_link': {
      id: 'glb_link',
      type: 'glb',
      name: '林克 · 动画 (GLB)',
      nameEn: 'Link · Animated (GLB)',
      icon: '🗡️',
      url: './assets/models/avatars/link_adult_animated.glb',
      targetHeight: 1.72,
      rotationY: 0,
      waistHeightRatio: 0.54,
      animMap: { idle: 'Idle', walk: 'Walk', run: 'Run', cast: 'Attack', attack: 'Attack' }
    },
    'glb_zelda': {
      id: 'glb_zelda',
      type: 'glb',
      name: '塞尔达 · 动画 (GLB)',
      nameEn: 'Zelda · Animated (GLB)',
      icon: '👑',
      url: './assets/models/avatars/zelda_animated.glb',
      targetHeight: 1.66,
      rotationY: 0,
      waistHeightRatio: 0.54,
      animMap: { idle: 'Idle', walk: 'Walk', run: 'Run', cast: 'Attack', attack: 'Attack' }
    },
    'glb_chun_li': {
      id: 'glb_chun_li',
      type: 'glb',
      name: '春丽 · 格斗家 (GLB)',
      nameEn: 'Chun-Li · Fighter (GLB)',
      icon: '🥋',
      url: './GLBmodels/chun-li-trimmed.glb',
      targetHeight: 1.70,
      rotationY: 0,
      waistHeightRatio: 0.54,
      animMap: {
        idle: 'static:Attack',
        walk: 'Walk',
        run: 'Run',
        fly: 'Fly',
        cast: 'Attack',
        attack: 'Attack'
      }
    },
    'glb_adventure_boy': {
      id: 'glb_adventure_boy',
      type: 'glb',
      name: '冒险男孩 (GLB)',
      nameEn: 'Adventure Boy (GLB)',
      icon: '🧭',
      url: './GLBmodels/advantureBoy.glb',
      targetHeight: 1.70,
      rotationY: 0,
      waistHeightRatio: 0.50,
      animMap: {}
    },
    'glb_chibi_girl': {
      id: 'glb_chibi_girl',
      type: 'glb',
      name: '萌系女孩 (GLB)',
      nameEn: 'Chibi Girl (GLB)',
      icon: '🎀',
      url: './GLBmodels/ChibiCharacter-girl.glb',
      targetHeight: 1.58,
      rotationY: 0,
      waistHeightRatio: 0.46,
      animMap: {}
    },
    'glb_dino_boy': {
      id: 'glb_dino_boy',
      type: 'glb',
      name: '恐龙男孩 (GLB)',
      nameEn: 'Dino Boy (GLB)',
      icon: '🦖',
      url: './GLBmodels/DinoBoy.glb',
      targetHeight: 1.65,
      rotationY: 0,
      waistHeightRatio: 0.48,
      animMap: {}
    },
    'glb_unicorn': {
      id: 'glb_unicorn',
      type: 'glb',
      name: '独角兽 (GLB)',
      nameEn: 'Unicorn (GLB)',
      icon: '🦄',
      url: './GLBmodels/unicorn.glb',
      targetHeight: 1.50,
      rotationY: 1.5708,
      waistHeightRatio: 0.52,
      animMap: {}
    }
  };

  const factoryCache = new Map();
  let manifestInitPromise = null;

  function registerGlbAvatar(spec) {
    if (!spec || !spec.id || !spec.url) return null;
    const entry = {
      id: String(spec.id),
      type: 'glb',
      name: spec.name || spec.id,
      nameEn: spec.nameEn || spec.name || spec.id,
      icon: spec.icon || '✨',
      url: spec.url,
      targetHeight: spec.targetHeight || 1.65,
      rotationY: spec.rotationY || 0,
      waistHeightRatio: spec.waistHeightRatio || 0.55,
      animMap: spec.animMap || {},
      shadowLift: spec.shadowLift,
      liftTint: spec.liftTint,
      colorScale: spec.colorScale,
      isTempPreview: Boolean(spec.isTempPreview)
    };
    AVATAR_CATALOG[entry.id] = entry;
    return entry;
  }

  function boostProceduralAvatarLighting(THREE, instance) {
    if (!instance || !instance.root) return instance;
    instance.root.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.receiveShadow = false;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
          m.envMapIntensity = Math.max(m.envMapIntensity ?? 1.0, 1.15);
          if (!m.emissiveMap && (!m.emissive || m.emissive.getHex() === 0 || (m.emissiveIntensity || 0) < 0.08)) {
            if (m.map) {
              m.emissiveMap = m.map;
              m.emissive = new THREE.Color(0xfff4e4);
              m.emissiveIntensity = 0.15;
            } else if (m.color) {
              m.emissive = m.color.clone();
              m.emissiveIntensity = 0.14;
            }
          }
          m.needsUpdate = true;
        }
      }
    });
    return instance;
  }

  async function initManifest() {
    if (manifestInitPromise) return manifestInitPromise;
    manifestInitPromise = (async () => {
      const GlbLoader = global.GHIBLI_RPG && global.GHIBLI_RPG.GlbModelLoader;
      if (!GlbLoader || typeof GlbLoader.loadManifest !== 'function') return AVATAR_CATALOG;
      const manifest = await GlbLoader.loadManifest();
      if (manifest && Array.isArray(manifest.avatars)) {
        for (const spec of manifest.avatars) {
          registerGlbAvatar(spec);
        }
      }
      return AVATAR_CATALOG;
    })();
    return manifestInitPromise;
  }

  function getAvatarIds() {
    return Object.keys(AVATAR_CATALOG);
  }

  function isValidAvatar(id) {
    return id === 'none' || Boolean(AVATAR_CATALOG[id]);
  }

  function getSelectableAvatars(lang = 'zh') {
    const isEn = String(lang || '').toLowerCase().startsWith('en');
    return Object.values(AVATAR_CATALOG).map((spec) => ({
      id: spec.id,
      icon: spec.icon || '👤',
      label: isEn ? (spec.nameEn || spec.name || spec.id) : (spec.name || spec.nameEn || spec.id),
      type: spec.type || 'html',
      spec
    }));
  }

  function loadAvatarFactory(avatarId) {
    const spec = AVATAR_CATALOG[avatarId];
    if (!spec) return Promise.reject(new Error('Unknown avatarId: ' + avatarId));
    if (factoryCache.has(avatarId)) return Promise.resolve(factoryCache.get(avatarId));

    return new Promise((resolve, reject) => {
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px;border:0;';
      iframe.setAttribute('aria-hidden', 'true');
      let settled = false;

      const cleanup = () => {
        global.removeEventListener('message', onMsg);
        clearTimeout(timer);
        setTimeout(() => { if (iframe.parentNode) iframe.parentNode.removeChild(iframe); }, 80);
      };

      const finish = (factory) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (!factory || typeof factory.create !== 'function') {
          reject(new Error('Invalid avatar factory: ' + avatarId));
          return;
        }
        factoryCache.set(avatarId, factory);
        resolve(factory);
      };

      const onMsg = (ev) => {
        const d = ev.data;
        if (!d || d.type !== 'AVATAR_FACTORY_SOURCE' || d.id !== spec.id || !d.code) return;
        try {
          const sandboxWin = { AVATAR_REGISTRY: {} };
          const runner = new Function('window', d.code);
          runner(sandboxWin);
          const factory = sandboxWin[spec.globalName] || (sandboxWin.AVATAR_REGISTRY && sandboxWin.AVATAR_REGISTRY[spec.id]);
          if (factory) finish(factory);
        } catch (err) {
          if (!settled) {
            settled = true;
            cleanup();
            reject(err);
          }
        }
      };

      global.addEventListener('message', onMsg);

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Timed out loading avatar: ' + spec.src));
      }, 15000);

      iframe.onload = () => {
        try {
          const win = iframe.contentWindow;
          const direct = (win && win[spec.globalName]) || (win && win.AVATAR_REGISTRY && win.AVATAR_REGISTRY[spec.id]);
          if (direct) {
            finish(direct);
            return;
          }
        } catch (_) {
          // file:// cross-origin sandbox fallback via postMessage
        }
        try {
          iframe.contentWindow.postMessage({ type: 'REQUEST_AVATAR_FACTORY', id: spec.id }, '*');
        } catch (_) {}
      };

      iframe.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Failed to load iframe: ' + spec.src));
      };

      iframe.src = spec.src;
      document.body.appendChild(iframe);
    });
  }

  async function loadAvatar(THREE, avatarId, opts = {}) {
    await initManifest();
    const spec = AVATAR_CATALOG[avatarId] || AVATAR_CATALOG['casual-girl'];
    if (spec.type === 'glb') {
      const GlbLoader = global.GHIBLI_RPG && global.GHIBLI_RPG.GlbModelLoader;
      if (GlbLoader && typeof GlbLoader.loadGlbAvatar === 'function') {
        try {
          return await GlbLoader.loadGlbAvatar(THREE, spec, Object.assign({
            scale: 1.0,
            pose: 'idle',
            castShadow: true,
            receiveShadow: true
          }, opts || {}));
        } catch (err) {
          console.warn('[AvatarLoader] GLB avatar failed, falling back to casual-girl:', err);
          const fbFactory = await loadAvatarFactory('casual-girl');
          return boostProceduralAvatarLighting(THREE, fbFactory.create(THREE, Object.assign({
            scale: 1.15,
            pose: 'idle',
            expression: 'smile',
            castShadow: true,
            receiveShadow: false
          }, opts || {})));
        }
      }
    }

    const factory = await loadAvatarFactory(spec.id);
    const instance = factory.create(THREE, Object.assign({
      scale: 1.15,
      pose: 'idle',
      expression: 'smile',
      castShadow: true,
      receiveShadow: false
    }, opts || {}));
    return boostProceduralAvatarLighting(THREE, instance);
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.AvatarLoader = {
    AVATAR_CATALOG,
    initManifest,
    registerGlbAvatar,
    getAvatarIds,
    getSelectableAvatars,
    isValidAvatar,
    loadAvatar
  };
})(window);
