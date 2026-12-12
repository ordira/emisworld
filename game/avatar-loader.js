(function (global) {
  'use strict';

  const AVATAR_CATALOG = {
    'casual-girl': {
      id: 'casual-girl',
      type: 'html',
      name: '休闲女孩',
      nameEn: 'Casual Girl',
      icon: '👧',
      src: './avatar/casual-girl.html?embed=1&v=20261212-fly1',
      globalName: 'CasualGirlAvatar'
    },
    'casual-boy': {
      id: 'casual-boy',
      type: 'html',
      name: '休闲男孩',
      nameEn: 'Casual Boy',
      icon: '👦',
      src: './avatar/casual-boy.html?embed=1&v=20261212-fly1',
      globalName: 'CasualBoyAvatar'
    },
    'pastoral-adventurer': {
      id: 'pastoral-adventurer',
      type: 'html',
      name: '田园冒险少女',
      nameEn: 'Pastoral Adventurer',
      icon: '🌿',
      src: './avatar/pastoral-adventurer.html?embed=1',
      globalName: 'PastoralAdventurerAvatar'
    },
    'adventure-boy': {
      id: 'adventure-boy',
      type: 'html',
      name: '田园冒险男孩',
      nameEn: 'Adventure Boy',
      icon: '🧭',
      src: './avatar/adventure-boy.html?embed=1&v=20261212-advboy2',
      globalName: 'AdventureBoyAvatar'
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
      offsetX: spec.offsetX,
      offsetY: spec.offsetY,
      offsetZ: spec.offsetZ,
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

  // Retired characters (removed from the picker); old saves fall back to the default character.
  const RETIRED_AVATARS = new Set(['glb_adventure_boy', 'glb_chibi_girl', 'glb_dino_boy', 'glb_unicorn', 'glb_chun_li', 'chinese-chef']);

  async function initManifest() {
    if (manifestInitPromise) return manifestInitPromise;
    manifestInitPromise = (async () => {
      const GlbLoader = global.GHIBLI_RPG && global.GHIBLI_RPG.GlbModelLoader;
      if (!GlbLoader || typeof GlbLoader.loadManifest !== 'function') return AVATAR_CATALOG;
      const manifest = await GlbLoader.loadManifest();
      if (manifest && Array.isArray(manifest.avatars)) {
        for (const spec of manifest.avatars) {
          if (spec && RETIRED_AVATARS.has(spec.id)) continue;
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
