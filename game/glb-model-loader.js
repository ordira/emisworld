(function (global) {
  'use strict';

  const DRACO_DECODER_PATH = 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/libs/draco/';

  const BUILTIN_BEAST_MODELS = {
    portal_warden: {
      url: './GLBmodels/dragon.glb',
      targetHeight: 4.4,
      rotationY: 1.5708
    },
    rift_wisp: {
      url: './GLBmodels/rdr2_heron-trimmed.glb',
      targetHeight: 2.1,
      rotationY: -1.5708,
      animMap: {
        idle: 'Idle',
        attack: 'Attack',
        hit: 'Hit',
        death: 'Death'
      }
    },
    sylvan_guardian: {
      url: './GLBmodels/limuny-trimmed.glb',
      targetHeight: 4.1,
      rotationY: 1.5708,
      animMap: {
        idle: 'Motion',
        attack: 'Motion',
        hit: 'Motion',
        death: 'Motion'
      }
    },
    dragon_master_boss: {
      url: './GLBmodels/dragon_dragonMaster.glb',
      targetHeight: 4.5,
      rotationY: 1.5708
    }
  };

  let manifestCache = null;
  let manifestPromise = null;
  let loaderBundlePromise = null;
  const gltfCache = new Map();

  async function getLoaderBundle() {
    if (loaderBundlePromise) return loaderBundlePromise;
    loaderBundlePromise = (async () => {
      const [{ GLTFLoader }, { DRACOLoader }, skeletonUtils] = await Promise.all([
        import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/loaders/DRACOLoader.js'),
        import('three/addons/utils/SkeletonUtils.js')
      ]);
      const loader = new GLTFLoader();
      try {
        const draco = new DRACOLoader();
        draco.setDecoderPath(DRACO_DECODER_PATH);
        loader.setDRACOLoader(draco);
      } catch (_) {}
      return {
        loader,
        cloneScene: skeletonUtils.clone
      };
    })();
    return loaderBundlePromise;
  }

  async function loadGltfCached(url) {
    const { loader, cloneScene } = await getLoaderBundle();
    const useCache = typeof url === 'string' && !url.startsWith('blob:');
    let gltfPromise = useCache ? gltfCache.get(url) : null;
    if (!gltfPromise) {
      gltfPromise = loader.loadAsync(url).catch((err) => {
        if (useCache) gltfCache.delete(url);
        throw err;
      });
      if (useCache) gltfCache.set(url, gltfPromise);
    }
    const gltf = await gltfPromise;
    const clonedScene = cloneScene(gltf.scene);
    return {
      scene: clonedScene,
      animations: gltf.animations || []
    };
  }

  async function loadManifest() {
    if (manifestCache) return manifestCache;
    if (manifestPromise) return manifestPromise;
    manifestPromise = (async () => {
      const empty = { avatars: [], beasts: {} };
      try {
        if (global.location && global.location.protocol === 'file:') {
          manifestCache = empty;
          return empty;
        }
        const res = await fetch('./assets/models/manifest.json?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) {
          manifestCache = empty;
          return empty;
        }
        const data = await res.json();
        manifestCache = {
          avatars: Array.isArray(data && data.avatars) ? data.avatars : [],
          beasts: (data && data.beasts && typeof data.beasts === 'object') ? data.beasts : {},
          npcs: (data && data.npcs && typeof data.npcs === 'object') ? data.npcs : {}
        };
        return manifestCache;
      } catch (_) {
        manifestCache = { avatars: [], beasts: {}, npcs: {} };
        return manifestCache;
      }
    })();
    return manifestPromise;
  }

  function harmonizeGlbMaterials(THREE, root, opts = {}) {
    const isAvatar = Boolean(opts.isAvatar);
    const liftVal = Number.isFinite(opts.shadowLift) ? opts.shadowLift : (isAvatar ? 0.22 : 0.18);
    const liftColorHex = opts.liftTint || 0xfff4e4;
    const metalRe = /eye|glass|gem|metal|sword|blade|armor|gold|silver|jewel|buckle|crown|ring/i;

    root.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = opts.castShadow !== false;
      obj.receiveShadow = isAvatar ? false : (opts.receiveShadow !== false);

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        if (m.userData && m.userData.__glbHarmonized) continue;
        m.userData = Object.assign({}, m.userData, { __glbHarmonized: true });
        if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
          const isMetallic = (m.metalness >= 0.35) || metalRe.test(m.name || '') || metalRe.test(obj.name || '');
          if (isMetallic) {
            m.roughness = Math.max(0.22, Number.isFinite(m.roughness) ? m.roughness : 0.35);
            m.metalness = Math.min(Number.isFinite(m.metalness) ? m.metalness : 0.4, 0.68);
            m.envMapIntensity = Math.max(m.envMapIntensity ?? 1.0, 1.35);
          } else {
            const curR = Number.isFinite(m.roughness) ? m.roughness : 0.68;
            m.roughness = THREE.MathUtils.clamp(curR < 0.08 ? 0.68 : curR, 0.48, 0.85);
            m.metalness = Math.min(Number.isFinite(m.metalness) ? m.metalness : 0, 0.12);
            m.envMapIntensity = Math.max(m.envMapIntensity ?? 1.0, 1.15);
          }

          if (!m.emissiveMap && (!m.emissive || m.emissive.getHex() === 0)) {
            if (m.map) {
              m.emissiveMap = m.map;
              m.emissive = new THREE.Color(liftColorHex);
              m.emissiveIntensity = liftVal;
            } else if (m.color) {
              m.emissive = m.color.clone();
              m.emissiveIntensity = liftVal * 0.75;
            }
          }
          if (Number.isFinite(opts.colorScale) && opts.colorScale !== 1 && m.color) {
            m.color.multiplyScalar(opts.colorScale);
          }
          m.needsUpdate = true;
        }
      }
    });
  }

  function findAvatarAnchorBone(root) {
    let hipsBone = null;
    let hipBone = null;
    let spineBone = null;
    const skipRe = /(?:left|right|_l\b|_r\b|\bl_|\br_|^ph_|skirt|cloth|cape|belt|sword|shield|weapon|finger|eye|hair|hat)/i;

    root.traverse((obj) => {
      if (!obj.isBone || !obj.name) return;
      if (skipRe.test(obj.name)) return;
      if (!hipsBone && /hips|pelvis/i.test(obj.name)) {
        hipsBone = obj;
      } else if (!hipBone && /(?:^|[_\-:.])hip(?:$|[_\-:.0-9]|_j\d)/i.test(obj.name)) {
        hipBone = obj;
      } else if (!spineBone && /(?:^|mixamorig|[_\-:.])(?:spine|waist)(?:$|[_\-:.0-9]|_j\d)/i.test(obj.name)) {
        spineBone = obj;
      }
    });

    return hipsBone || hipBone || spineBone || null;
  }

  function normalizeModel(THREE, gltfScene, opts = {}) {
    const holder = new THREE.Group();
    const inner = gltfScene;
    if (Number.isFinite(opts.rotationY) && opts.rotationY !== 0) {
      inner.rotation.y = opts.rotationY;
    }

    harmonizeGlbMaterials(THREE, inner, opts);

    inner.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(inner);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    let anchorX = center.x;
    let anchorZ = center.z;
    if (opts.isAvatar) {
      const anchorBone = findAvatarAnchorBone(inner);
      if (anchorBone) {
        const anchorPos = new THREE.Vector3();
        anchorBone.getWorldPosition(anchorPos);
        if (
          Number.isFinite(anchorPos.x) &&
          Number.isFinite(anchorPos.z) &&
          anchorPos.x >= box.min.x - 0.01 &&
          anchorPos.x <= box.max.x + 0.01 &&
          anchorPos.z >= box.min.z - 0.01 &&
          anchorPos.z <= box.max.z + 0.01
        ) {
          anchorX = anchorPos.x;
          anchorZ = anchorPos.z;
        }
      }
    }

    const targetHeight = Number.isFinite(opts.targetHeight) && opts.targetHeight > 0 ? opts.targetHeight : 1.65;
    const rawHeight = Math.max(0.001, size.y);
    const normScale = targetHeight / rawHeight;
    const offsetX = Number.isFinite(opts.offsetX) ? opts.offsetX : 0;
    const offsetY = Number.isFinite(opts.offsetY) ? opts.offsetY : 0;
    const offsetZ = Number.isFinite(opts.offsetZ) ? opts.offsetZ : 0;

    inner.scale.multiplyScalar(normScale);
    inner.position.set(
      -anchorX * normScale + offsetX,
      -box.min.y * normScale + offsetY,
      -anchorZ * normScale + offsetZ
    );

    holder.add(inner);
    return { holder, targetHeight, normScale };
  }

  function matchClip(animations, customName, patterns) {
    if (!Array.isArray(animations) || !animations.length) return null;
    if (customName) {
      const lower = String(customName).toLowerCase();
      const exact = animations.find((c) => c.name && c.name.toLowerCase() === lower);
      if (exact) return exact;
      const partial = animations.find((c) => c.name && c.name.toLowerCase().includes(lower));
      if (partial) return partial;
    }
    for (const pat of patterns) {
      const found = animations.find((c) => c.name && pat.test(c.name.toLowerCase()));
      if (found) return found;
    }
    return null;
  }

  function createAnimationController(THREE, rootObj, animations, animMap = {}) {
    const hasAnims = Array.isArray(animations) && animations.length > 0;
    const mixer = hasAnims ? new THREE.AnimationMixer(rootObj) : null;
    const clips = {};
    const actions = {};
    let staticIdle = false;

    if (hasAnims && mixer) {
      if (typeof animMap.idle === 'string' && animMap.idle.startsWith('static:')) {
        const srcName = animMap.idle.slice(7);
        const srcClip = THREE.AnimationClip.findByName(animations, srcName) || animations[0];
        if (srcClip) {
          const idleClone = srcClip.clone();
          idleClone.name = '_StaticIdle';
          clips.idle = idleClone;
          staticIdle = true;
        }
      } else {
        clips.idle = matchClip(animations, animMap.idle, [/idle/, /stand/, /breath/, /wait/]) || animations[0];
      }
      clips.walk = matchClip(animations, animMap.walk, [/walk/, /wander/, /stride/]) || clips.idle;
      clips.run = matchClip(animations, animMap.run, [/run/, /sprint/, /dash/, /fly/]) || clips.walk;
      clips.fly = matchClip(animations, animMap.fly, [/fly/, /glide/, /float/, /hover/]) || clips.idle;
      clips.cast = matchClip(animations, animMap.cast || animMap.attack, [/cast/, /spell/, /magic/, /attack/, /slash/, /strike/, /roar/, /fly_enter/]);
      clips.attack = matchClip(animations, animMap.attack || animMap.cast, [/attack/, /strike/, /bite/, /roar/, /cast/, /fly_enter/]);
      clips.hit = matchClip(animations, animMap.hit, [/hit/, /hurt/, /damage/, /flinch/, /quick_exit/]);
      clips.death = matchClip(animations, animMap.death, [/die/, /death/, /defeat/, /fall/, /fly_exit/]);

      for (const [k, clip] of Object.entries(clips)) {
        if (clip) actions[k] = mixer.clipAction(clip);
      }
    }

    let currentLoopKey = null;
    let activeAction = null;
    let oneShotBusy = false;

    if (mixer) {
      mixer.addEventListener('finished', () => {
        if (!oneShotBusy) return;
        oneShotBusy = false;
        if (currentLoopKey && actions[currentLoopKey]) {
          const next = actions[currentLoopKey];
          if (activeAction && activeAction !== next) {
            activeAction.fadeOut(0.18);
          }
          const ts = (currentLoopKey === 'idle' && staticIdle) ? 0 : 1;
          next.reset().setEffectiveTimeScale(ts).setEffectiveWeight(1).fadeIn(0.18).play();
          activeAction = next;
        }
      });
    }

    function playState(key) {
      if (!mixer) return;
      const targetKey = actions[key] ? key : (actions.idle ? 'idle' : null);
      if (!targetKey || (currentLoopKey === targetKey && !oneShotBusy)) return;
      currentLoopKey = targetKey;
      if (oneShotBusy) return;
      const next = actions[targetKey];
      if (!next || activeAction === next) return;
      if (activeAction) {
        activeAction.fadeOut(0.2);
      }
      const ts = (targetKey === 'idle' && staticIdle) ? 0 : 1;
      next.reset().setLoop(THREE.LoopRepeat).setEffectiveTimeScale(ts).setEffectiveWeight(1).fadeIn(0.2).play();
      activeAction = next;
    }

    function playAction(key) {
      if (!mixer || !actions[key]) return false;
      const act = actions[key];
      oneShotBusy = true;
      if (activeAction && activeAction !== act) {
        activeAction.fadeOut(0.12);
      }
      act.reset();
      act.setLoop(THREE.LoopOnce, 1);
      act.clampWhenFinished = (key === 'death');
      act.setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(0.12).play();
      activeAction = act;
      return true;
    }

    if (actions.idle) playState('idle');

    return {
      mixer,
      clips,
      hasAnims: Boolean(mixer && Object.keys(actions).length > 0),
      playState,
      playAction,
      update(dt) {
        if (mixer) mixer.update(dt);
      },
      dispose() {
        if (mixer) {
          mixer.stopAllAction();
          mixer.uncacheRoot(rootObj);
        }
      }
    };
  }

  function buildNormalizedAvatarRig(THREE, rootHolder, targetHeight, waistRatio) {
    const bodyPivot = new THREE.Group();
    bodyPivot.name = 'glbBodyPivot';
    rootHolder.add(bodyPivot);

    const waistPivot = new THREE.Group();
    waistPivot.name = 'glbWaistPivot';
    waistPivot.position.set(0, targetHeight * (Number.isFinite(waistRatio) ? waistRatio : 0.55), 0);
    bodyPivot.add(waistPivot);

    const headPivot = new THREE.Group();
    headPivot.name = 'glbHeadPivot';
    headPivot.position.set(0, targetHeight * 0.88, 0);
    bodyPivot.add(headPivot);

    const boneRefs = {};
    rootHolder.traverse((obj) => {
      if (!obj.isBone || !obj.name) return;
      const n = obj.name.toLowerCase();
      if (!boneRefs.hips && /hips|pelvis/.test(n)) boneRefs.hips = obj;
      if (!boneRefs.spine && /spine2|chest|upperchest|spine/.test(n)) boneRefs.spine = obj;
      if (!boneRefs.head && /head/.test(n)) boneRefs.head = obj;
      if (!boneRefs.leftHand && /lefthand|hand_l|l_hand/.test(n)) boneRefs.leftHand = obj;
      if (!boneRefs.rightHand && /righthand|hand_r|r_hand/.test(n)) boneRefs.rightHand = obj;
    });
    if (!boneRefs.hips) {
      boneRefs.hips = findAvatarAnchorBone(rootHolder);
    }

    return {
      bodyPivot,
      waistPivot,
      headPivot,
      bones: boneRefs
    };
  }

  function disposeObject3D(root) {
    if (!root) return;
    root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && typeof m.dispose === 'function') m.dispose();
        }
      }
    });
  }

  async function loadGlbAvatar(THREE, spec, opts = {}) {
    const isCached = typeof spec.url === 'string' && !spec.url.startsWith('blob:');
    const gltf = await loadGltfCached(spec.url);
    const root = new THREE.Group();
    root.name = `GlbAvatar_${spec.id || 'custom'}`;

    const scaleOpt = Number.isFinite(opts.scale) ? opts.scale : 1.0;
    const baseHeight = Number.isFinite(spec.targetHeight) ? spec.targetHeight : 1.65;
    const { holder, targetHeight } = normalizeModel(THREE, gltf.scene, {
      targetHeight: baseHeight,
      rotationY: spec.rotationY || 0,
      castShadow: opts.castShadow !== false,
      receiveShadow: opts.receiveShadow !== false,
      isAvatar: true,
      shadowLift: spec.shadowLift,
      liftTint: spec.liftTint,
      colorScale: spec.colorScale,
      offsetX: spec.offsetX,
      offsetY: spec.offsetY,
      offsetZ: spec.offsetZ
    });

    root.add(holder);
    root.scale.setScalar(scaleOpt);

    const rig = buildNormalizedAvatarRig(THREE, holder, targetHeight, spec.waistHeightRatio);
    const animCtrl = createAnimationController(THREE, gltf.scene, gltf.animations || [], spec.animMap || {});
    let currentPose = opts.pose || 'idle';
    let castTimer = 0;
    let flyBlend = 0;

    return {
      id: spec.id,
      root,
      rig,
      isGlb: true,
      mixer: animCtrl.mixer,
      clips: animCtrl.clips,
      setPose(poseName) {
        currentPose = poseName || 'idle';
        animCtrl.playState(currentPose);
      },
      playAction(actionName) {
        if (animCtrl.playAction(actionName)) return true;
        if (actionName === 'cast' || actionName === 'attack') {
          castTimer = 0.45;
          return true;
        }
        return false;
      },
      update(dt, elapsed, motionState = {}) {
        const delta = Math.min(dt || 0.016, 0.05);
        const isFlying = Boolean(motionState.isFlying || currentPose === 'fly');
        const isRunning = !isFlying && Boolean(motionState.isRunning);
        const isMoving = !isFlying && !isRunning && Boolean(motionState.isMoving);
        const desiredState = isFlying
          ? 'fly'
          : (isRunning ? 'run' : (isMoving ? 'walk' : (currentPose || 'idle')));
        animCtrl.playState(desiredState);

        flyBlend += ((isFlying ? 1 : 0) - flyBlend) * (1 - Math.exp(-delta * 9.0));
        const pivotH = targetHeight * 0.52;
        const flyPitchTarget = 0.52 + Math.sin(elapsed * 2.4) * 0.035;
        const flyRollTarget = (motionState.turnRate || 0) * 0.24 + Math.sin(elapsed * 2.8) * 0.05;
        const flyBobY = Math.sin(elapsed * 2.6) * 0.035 * flyBlend;

        if (animCtrl.hasAnims) {
          animCtrl.update(dt);
          const animFlyPitch = flyPitchTarget * flyBlend;
          const animPivotCompY = pivotH * (1 - Math.cos(animFlyPitch));
          const animPivotCompZ = -pivotH * Math.sin(animFlyPitch);
          holder.position.set(0, flyBobY + animPivotCompY, animPivotCompZ);
          holder.rotation.set(animFlyPitch, 0, flyRollTarget * flyBlend);
          return;
        }

        // Lively procedural squash-and-stretch locomotion for static GLBs
        let posY = 0;
        let rotX = 0;
        let rotY = 0;
        let rotZ = 0;
        let scaleY = 1;
        let scaleXZ = 1;

        if (isRunning || desiredState === 'run') {
          const phase = elapsed * 12.5;
          const hop = Math.abs(Math.sin(phase));
          posY = hop * 0.16;
          rotX = 0.22 + hop * 0.05;
          rotZ = Math.sin(phase) * 0.14;
          rotY = Math.cos(phase) * 0.10;
          const stretch = (hop - 0.5) * 0.07;
          scaleY = 1 + stretch;
          scaleXZ = 1 - stretch * 0.5;
        } else if (isMoving || desiredState === 'walk') {
          const phase = elapsed * 7.5;
          const hop = Math.abs(Math.sin(phase));
          posY = hop * 0.085;
          rotX = 0.07;
          rotZ = Math.sin(phase) * 0.09;
          rotY = Math.cos(phase) * 0.07;
          const stretch = (hop - 0.5) * 0.035;
          scaleY = 1 + stretch;
          scaleXZ = 1 - stretch * 0.5;
        } else {
          const breath = Math.sin(elapsed * 2.4);
          posY = Math.max(0, breath) * 0.015;
          rotZ = Math.sin(elapsed * 1.4) * 0.025;
          scaleY = 1 + breath * 0.018;
          scaleXZ = 1 - breath * 0.01;
        }

        if (castTimer > 0) {
          castTimer = Math.max(0, castTimer - delta);
          const cu = Math.sin((1 - castTimer / 0.45) * Math.PI);
          posY += cu * 0.22;
          rotX += cu * 0.18;
          scaleY += cu * 0.06;
          scaleXZ -= cu * 0.03;
        }

        const blendedRotX = THREE.MathUtils.lerp(rotX, flyPitchTarget, flyBlend);
        const flyAngleWeight = flyPitchTarget * flyBlend;
        const pivotCompY = pivotH * (1 - Math.cos(flyAngleWeight));
        const pivotCompZ = -pivotH * Math.sin(flyAngleWeight);
        holder.position.set(
          0,
          THREE.MathUtils.lerp(posY, flyBobY, flyBlend) + pivotCompY,
          pivotCompZ
        );
        holder.rotation.set(
          blendedRotX,
          rotY * (1 - flyBlend),
          THREE.MathUtils.lerp(rotZ, flyRollTarget, flyBlend)
        );
        holder.scale.set(
          THREE.MathUtils.lerp(scaleXZ, 1, flyBlend),
          THREE.MathUtils.lerp(scaleY, 1, flyBlend),
          THREE.MathUtils.lerp(scaleXZ, 1, flyBlend)
        );
      },
      dispose() {
        animCtrl.dispose();
        if (isCached) {
          // Cached GLB shares geometries/materials with other instances; only dispose equipment mounts.
          const equipRoots = [];
          root.traverse((obj) => {
            if (obj.userData && obj.userData.__ghibliEquipMount) equipRoots.push(obj);
          });
          for (const eqRoot of equipRoots) {
            disposeObject3D(eqRoot);
          }
        } else {
          disposeObject3D(root);
        }
      }
    };
  }

  async function tryLoadBeastGlb(THREE, def) {
    if (!def) return null;
    const manifest = await loadManifest();
    const spec = (manifest.beasts && manifest.beasts[def.id])
      || (def.glbUrl ? { url: def.glbUrl } : null)
      || BUILTIN_BEAST_MODELS[def.id]
      || null;
    if (!spec || !spec.url || !String(spec.url).trim()) return null;

    try {
      const gltf = await loadGltfCached(spec.url);
      const defaultHeight = def.isMidBoss ? 4.2 : (def.meshKind === 'imp' ? 1.55 : 2.0);
      const { holder } = normalizeModel(THREE, gltf.scene, {
        targetHeight: spec.targetHeight || defaultHeight,
        rotationY: Number.isFinite(spec.rotationY) ? spec.rotationY : 0,
        castShadow: true,
        receiveShadow: true,
        isAvatar: false,
        shadowLift: Number.isFinite(spec.shadowLift) ? spec.shadowLift : 0.18,
        liftTint: spec.liftTint
      });
      const animCtrl = createAnimationController(THREE, gltf.scene, gltf.animations || [], spec.animMap || {});
      let actionKind = null;
      let actionTimer = 0;
      let isDead = false;

      return {
        root: holder,
        mixer: animCtrl.mixer,
        clips: animCtrl.clips,
        playAction(name) {
          if (animCtrl.playAction(name)) return true;
          if (name === 'death') {
            isDead = true;
            actionKind = 'death';
            actionTimer = 0.5;
            return true;
          }
          if (name === 'attack' || name === 'hit') {
            actionKind = name;
            actionTimer = name === 'attack' ? 0.52 : 0.34;
            return true;
          }
          return false;
        },
        update(dt, elapsed) {
          if (animCtrl.hasAnims) {
            animCtrl.update(dt);
            return;
          }
          if (isDead) {
            holder.rotation.z = THREE.MathUtils.lerp(holder.rotation.z, 0.55, Math.min(1, dt * 8));
            return;
          }
          const breath = Math.sin(elapsed * 2.5);
          let posY = Math.max(0, breath) * 0.06;
          let rotZ = 0;
          let scaleY = 1 + breath * 0.02;
          if (actionTimer > 0) {
            actionTimer = Math.max(0, actionTimer - dt);
            const dur = actionKind === 'attack' ? 0.52 : 0.34;
            const u = Math.sin((1 - actionTimer / dur) * Math.PI);
            if (actionKind === 'attack') {
              posY += u * 0.32;
              rotZ = u * 0.18;
              scaleY += u * 0.07;
            } else if (actionKind === 'hit') {
              rotZ = -u * 0.22;
            }
          }
          holder.position.y = posY;
          holder.rotation.z = rotZ;
          holder.scale.set(1, scaleY, 1);
        },
        dispose() {
          animCtrl.dispose();
          disposeObject3D(holder);
        }
      };
    } catch (err) {
      console.warn('[GlbModelLoader] Failed to load beast GLB:', def.id, err);
      return null;
    }
  }

  async function tryLoadNpcGlb(THREE, npcDef) {
    if (!npcDef) return null;
    const manifest = await loadManifest();
    const spec = (manifest.npcs && manifest.npcs[npcDef.id])
      || (npcDef.glbUrl ? { url: npcDef.glbUrl } : null)
      || null;
    if (!spec || !spec.url || !String(spec.url).trim()) return null;

    try {
      const gltf = await loadGltfCached(spec.url);
      const { holder } = normalizeModel(THREE, gltf.scene, {
        targetHeight: spec.targetHeight || 1.72,
        rotationY: Number.isFinite(spec.rotationY) ? spec.rotationY : 0,
        castShadow: true,
        receiveShadow: true,
        isAvatar: false,
        shadowLift: Number.isFinite(spec.shadowLift) ? spec.shadowLift : 0.2,
        liftTint: spec.liftTint
      });
      const animCtrl = createAnimationController(THREE, gltf.scene, gltf.animations || [], spec.animMap || {});
      return {
        root: holder,
        mixer: animCtrl.mixer,
        clips: animCtrl.clips,
        update(dt, elapsed) {
          if (animCtrl.hasAnims) {
            animCtrl.update(dt);
          } else {
            holder.position.y = Math.max(0, Math.sin(elapsed * 2.2)) * 0.015;
          }
        },
        dispose() {
          animCtrl.dispose();
          disposeObject3D(holder);
        }
      };
    } catch (err) {
      console.warn('[GlbModelLoader] Failed to load NPC GLB:', npcDef.id, err);
      return null;
    }
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.GlbModelLoader = {
    loadManifest,
    loadGlbAvatar,
    tryLoadBeastGlb,
    tryLoadNpcGlb
  };
})(window);
