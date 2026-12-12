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
      src: './avatar/pastoral-adventurer.html?embed=1&v=20261212-fight1',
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
    },
    'glb_belle': {
      id: 'glb_belle',
      type: 'glb',
      name: '铃 · 动画 (GLB)',
      nameEn: 'Belle · Animated (GLB)',
      icon: '🎧',
      url: './assets/models/avatars/belle_hero.glb',
      targetHeight: 1.62,
      rotationY: 0,
      waistHeightRatio: 0.54,
      animMap: { idle: 'static:Walk', walk: 'Walk', run: 'Run' }
    },
    'glb_malon': {
      id: 'glb_malon',
      type: 'glb',
      name: '玛隆 · 动画 (GLB)',
      nameEn: 'Malon · Animated (GLB)',
      icon: '🌾',
      url: './assets/models/avatars/malon_hero.glb',
      targetHeight: 1.64,
      rotationY: 0,
      waistHeightRatio: 0.54,
      animMap: { idle: 'static:Walk', walk: 'Walk', run: 'Run' }
    },
    'glb_saria': {
      id: 'glb_saria',
      type: 'glb',
      name: '萨莉亚 · 动画 (GLB)',
      nameEn: 'Saria · Animated (GLB)',
      icon: '🍃',
      url: './assets/models/avatars/saria_hero.glb',
      targetHeight: 1.44,
      rotationY: 0,
      waistHeightRatio: 0.50,
      animMap: { idle: 'static:Walk', walk: 'Walk', run: 'Run' }
    },
    'glb_young_rena': {
      id: 'glb_young_rena',
      type: 'glb',
      name: '小蕾娜 · 动画 (GLB)',
      nameEn: 'Young Rena · Animated (GLB)',
      icon: '🎀',
      url: './assets/models/avatars/young_rena_hero.glb',
      targetHeight: 1.48,
      rotationY: 0,
      waistHeightRatio: 0.48,
      shadowLift: 0.14,
      animMap: { idle: 'static:Walk', walk: 'Walk', run: 'Run' }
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

  function detectDeviceProfile() {
    const nav = global.navigator || {};
    const ua = String(nav.userAgent || '');
    const platform = String(nav.platform || '');
    const maxTouch = Number(nav.maxTouchPoints || 0);
    const isIpad = /iPad/i.test(ua) || (/MacIntel/i.test(platform) && maxTouch > 1);
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || isIpad;
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || isIpad;
    const deviceMemory = Number(nav.deviceMemory || 0);
    const hardwareConcurrency = Number(nav.hardwareConcurrency || 0);
    const isLowMem = Boolean(
      isIOS ||
      isIpad ||
      (deviceMemory > 0 && deviceMemory <= 4) ||
      (isMobile && hardwareConcurrency > 0 && hardwareConcurrency <= 4)
    );
    return { isIpad, isIOS, isMobile, deviceMemory, hardwareConcurrency, isLowMem };
  }

  function getDefaultAvatarId(storeOverride) {
    const store = storeOverride || (global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore);
    const gender = (store && typeof store.getPlayerGender === 'function')
      ? store.getPlayerGender()
      : (store && typeof store.getState === 'function' ? store.getState().playerGender : 'girl');
    return String(gender || '').toLowerCase() === 'boy' ? 'adventure-boy' : 'pastoral-adventurer';
  }

  function resolvePreferredAvatarId(storeOverride) {
    const store = storeOverride || (global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore);
    const st = (store && typeof store.getState === 'function') ? store.getState() : null;
    const rawId = st && st.avatarId;
    if (rawId === 'none') return 'none';
    if (rawId && (AVATAR_CATALOG[rawId] || /^glb_[a-zA-Z0-9_-]+$/.test(String(rawId)))) {
      return rawId;
    }
    return getDefaultAvatarId(store);
  }

  function getAvatarIds() {
    return Object.keys(AVATAR_CATALOG);
  }

  function isValidAvatar(id) {
    return id === 'none' || Boolean(AVATAR_CATALOG[id]);
  }

  function getSelectableAvatars(lang = 'zh', storeOverride) {
    const isEn = String(lang || '').toLowerCase().startsWith('en');
    const store = storeOverride || (global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore);
    const gender = (store && typeof store.getPlayerGender === 'function') ? store.getPlayerGender() : 'girl';
    const order = gender === 'boy'
      ? ['adventure-boy', 'pastoral-adventurer', 'casual-boy', 'casual-girl']
      : ['pastoral-adventurer', 'adventure-boy', 'casual-girl', 'casual-boy'];
    const rank = new Map(order.map((id, i) => [id, i]));
    const sorted = Object.values(AVATAR_CATALOG).slice().sort((a, b) => {
      const ra = rank.has(a.id) ? rank.get(a.id) : 100;
      const rb = rank.has(b.id) ? rank.get(b.id) : 100;
      return ra - rb;
    });
    return sorted.map((spec) => ({
      id: spec.id,
      icon: spec.icon || '👤',
      label: isEn ? (spec.nameEn || spec.name || spec.id) : (spec.name || spec.nameEn || spec.id),
      type: spec.type || 'html',
      spec
    }));
  }

  function loadAvatarFactory(avatarId, timeoutMs) {
    const spec = AVATAR_CATALOG[avatarId];
    if (!spec) return Promise.reject(new Error('Unknown avatarId: ' + avatarId));
    if (factoryCache.has(avatarId)) return Promise.resolve(factoryCache.get(avatarId));
    const effTimeout = Number.isFinite(timeoutMs) && timeoutMs > 0
      ? timeoutMs
      : (detectDeviceProfile().isLowMem ? 9000 : 14000);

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
      }, effTimeout);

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

  function withTimeout(promise, ms, label) {
    return new Promise((resolve, reject) => {
      let done = false;
      const t = setTimeout(() => {
        if (done) return;
        done = true;
        reject(new Error('Timed out: ' + label));
      }, ms);
      Promise.resolve(promise).then((val) => {
        if (done) return;
        done = true;
        clearTimeout(t);
        resolve(val);
      }, (err) => {
        if (done) return;
        done = true;
        clearTimeout(t);
        reject(err);
      });
    });
  }

  async function loadSingleAvatar(THREE, spec, opts = {}, timeoutMs = 12000) {
    if (!spec) throw new Error('Missing avatar spec');
    if (spec.type === 'glb') {
      const GlbLoader = global.GHIBLI_RPG && global.GHIBLI_RPG.GlbModelLoader;
      if (!GlbLoader || typeof GlbLoader.loadGlbAvatar !== 'function') {
        throw new Error('GlbModelLoader unavailable');
      }
      return await withTimeout(
        GlbLoader.loadGlbAvatar(THREE, spec, Object.assign({
          scale: 1.0,
          pose: 'idle',
          castShadow: true,
          receiveShadow: true
        }, opts || {})),
        timeoutMs,
        spec.id
      );
    }

    const factory = await loadAvatarFactory(spec.id, timeoutMs);
    const instance = factory.create(THREE, Object.assign({
      scale: 1.15,
      pose: 'idle',
      expression: 'smile',
      castShadow: true,
      receiveShadow: false
    }, opts || {}));
    return boostProceduralAvatarLighting(THREE, instance);
  }

  async function loadAvatarWithFallback(THREE, avatarId, opts = {}) {
    await initManifest();
    const profile = detectDeviceProfile();
    const genderDefault = getDefaultAvatarId(opts.store);
    const requestedId = (avatarId && AVATAR_CATALOG[avatarId]) ? avatarId : genderDefault;
    const timeoutMs = Number.isFinite(opts.timeoutMs) && opts.timeoutMs > 0
      ? opts.timeoutMs
      : (profile.isLowMem ? 8500 : 13000);

    try {
      const spec = AVATAR_CATALOG[requestedId];
      const reqScale = (spec && spec.type === 'glb' && opts.scale === undefined) ? 1.0 : opts.scale;
      const instance = await loadSingleAvatar(THREE, spec, Object.assign({}, opts, reqScale !== undefined ? { scale: reqScale } : {}), timeoutMs);
      return {
        instance,
        resolvedId: requestedId,
        requestedId,
        fellBackToDefault: false,
        fellBackToFirstPerson: false
      };
    } catch (primaryErr) {
      console.warn('[AvatarLoader] Failed to load avatar "' + requestedId + '":', primaryErr);
      if (requestedId !== genderDefault && AVATAR_CATALOG[genderDefault]) {
        try {
          const defSpec = AVATAR_CATALOG[genderDefault];
          const defScale = (defSpec.type !== 'glb' && opts.scale === 1.0) ? 1.15 : opts.scale;
          const defOpts = Object.assign({}, opts, defScale !== undefined ? { scale: defScale } : {});
          const instance = await loadSingleAvatar(THREE, defSpec, defOpts, timeoutMs);
          return {
            instance,
            resolvedId: genderDefault,
            requestedId,
            fellBackToDefault: true,
            fellBackToFirstPerson: false
          };
        } catch (fallbackErr) {
          console.warn('[AvatarLoader] Default hero "' + genderDefault + '" also failed, falling back to 1st person:', fallbackErr);
        }
      }
      return {
        instance: null,
        resolvedId: 'none',
        requestedId,
        fellBackToDefault: false,
        fellBackToFirstPerson: true
      };
    }
  }

  async function loadAvatar(THREE, avatarId, opts = {}) {
    const res = await loadAvatarWithFallback(THREE, avatarId, opts);
    if (!res.instance) {
      throw new Error('Failed to load avatar and default fallback: ' + res.requestedId);
    }
    return res.instance;
  }

  function shouldPreferFirstPersonOnEntry({ bootMs = 0, firstFrameMs = 0, renderer = null, contextLost = false } = {}) {
    const profile = detectDeviceProfile();
    if (contextLost) return { preferFirstPerson: true, reason: 'webgl-context-lost' };
    if (renderer && renderer.capabilities) {
      const caps = renderer.capabilities;
      if ((caps.maxTextureSize && caps.maxTextureSize < 4096) || caps.isWebGL2 === false) {
        return { preferFirstPerson: true, reason: 'legacy-gpu' };
      }
    }
    // Always prioritize 3rd-person hero on desktop; only fall back pre-emptively on struggling mobile/low-memory devices
    if (profile.isMobile || profile.isLowMem) {
      if (profile.deviceMemory > 0 && profile.deviceMemory <= 2) {
        return { preferFirstPerson: true, reason: 'low-device-memory' };
      }
      if (firstFrameMs > 1800) {
        return { preferFirstPerson: true, reason: 'slow-first-frame' };
      }
      if (bootMs > 18000) {
        return { preferFirstPerson: true, reason: 'slow-scene-boot' };
      }
    }
    return { preferFirstPerson: false, reason: '' };
  }

  function createOverloadWatchdog(opts = {}) {
    const {
      onOverload = null,
      windowMs = 12000,
      graceMs = 2600,
      fpsThreshold = 13,
      maxSlowFrames = 6,
      slowFrameMs = 320,
      consecutiveLowChecks = 2
    } = opts;
    const startMs = performance.now();
    let lastCheckMs = startMs;
    let frames = 0;
    let slowFrames = 0;
    let lowFpsStreak = 0;
    let cancelled = false;
    let triggered = false;

    function fire(reason) {
      if (cancelled || triggered) return;
      triggered = true;
      if (typeof onOverload === 'function') onOverload(reason);
    }

    return {
      tick(nowMs = performance.now(), rawFrameMs = 0) {
        if (cancelled || triggered) return false;
        const elapsed = nowMs - startMs;
        if (elapsed > windowMs) {
          cancelled = true;
          return false;
        }
        if (elapsed < graceMs) {
          lastCheckMs = nowMs;
          frames = 0;
          return false;
        }
        if (rawFrameMs > slowFrameMs) {
          slowFrames++;
          if (slowFrames >= maxSlowFrames) {
            fire('slow-frames');
            return true;
          }
        }
        frames++;
        const bucketMs = nowMs - lastCheckMs;
        if (bucketMs >= 1500) {
          const fps = (frames * 1000) / bucketMs;
          frames = 0;
          lastCheckMs = nowMs;
          if (fps < fpsThreshold) {
            lowFpsStreak++;
            if (lowFpsStreak >= consecutiveLowChecks) {
              fire('low-fps');
              return true;
            }
          } else {
            lowFpsStreak = 0;
          }
        }
        return false;
      },
      cancel() { cancelled = true; },
      isTriggered() { return triggered; }
    };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.AvatarLoader = {
    AVATAR_CATALOG,
    initManifest,
    registerGlbAvatar,
    detectDeviceProfile,
    getDefaultAvatarId,
    resolvePreferredAvatarId,
    getAvatarIds,
    getSelectableAvatars,
    isValidAvatar,
    loadAvatar,
    loadAvatarWithFallback,
    shouldPreferFirstPersonOnEntry,
    createOverloadWatchdog
  };
})(window);
