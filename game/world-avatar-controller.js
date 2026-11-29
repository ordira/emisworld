(function (global) {
  'use strict';

  function createController(opts = {}) {
    const {
      THREE,
      scene,
      camera,
      controls,
      spawnPos = [0, 0, 0],
      spawnYaw = 0,
      bounds = { minX: -115, maxX: 115, minZ: -115, maxZ: 115, maxY: 95 },
      getGroundY = () => 0,
      isBlockedPos = null,
      colliders = [],
      getEquipStats = () => ({ speedMult: 1.0, canFly: false }),
      getMaxAnisotropy = () => 8,
      onFlyBlocked = null,
      onFlyStart = null,
      onUserMove = null
    } = opts;

    const Loader = global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader;
    const EQUIP = global.GHIBLI_EQUIP;
    const PHYSICS = global.GHIBLI_RPG && global.GHIBLI_RPG.PHYSICS;

    function enhanceAvatarDetails(root) {
      if (!root) return;
      const maxAniso = Math.max(1, getMaxAnisotropy() || 8);
      const texProps = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap'];
      root.traverse((obj) => {
        if (!obj.isMesh) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        let isTransparentOverlay = false;
        for (const m of mats) {
          if (!m) continue;
          if (m.transparent && m.opacity < 0.85) isTransparentOverlay = true;
          for (const p of texProps) {
            const tex = m[p];
            if (tex && tex.isTexture && tex.generateMipmaps !== false) {
              tex.anisotropy = maxAniso;
              tex.needsUpdate = true;
            }
          }
          if (m.isMeshPhysicalMaterial || (m.metalness && m.metalness > 0.25)) {
            m.envMapIntensity = Math.max(m.envMapIntensity ?? 1.0, 1.25);
          }
        }
        obj.castShadow = !isTransparentOverlay;
        obj.receiveShadow = false;
      });
    }

    const avatarFillLight = new THREE.PointLight(0xfff5e4, 1.45, 7.5, 1.5);
    const avatarRimLight = new THREE.PointLight(0xdceeff, 0.75, 6.5, 1.5);
    avatarFillLight.visible = false;
    avatarRimLight.visible = false;
    scene.add(avatarFillLight, avatarRimLight);

    function clampXZ(x, z) {
      return {
        x: THREE.MathUtils.clamp(x, bounds.minX ?? -115, bounds.maxX ?? 115),
        z: THREE.MathUtils.clamp(z, bounds.minZ ?? -115, bounds.maxZ ?? 115)
      };
    }

    function pushOutOfObstacles(x, z, footY = null) {
      if (PHYSICS && typeof PHYSICS.resolveHorizontal === 'function') {
        const res = PHYSICS.resolveHorizontal(x, z, colliders, {
          radius: 0.65,
          y: footY,
          height: 1.85,
          bounds: {
            minX: bounds.minX ?? -115,
            maxX: bounds.maxX ?? 115,
            minZ: bounds.minZ ?? -115,
            maxZ: bounds.maxZ ?? 115
          }
        });
        return { x: res.x, z: res.z };
      }
      let cPos = clampXZ(x, z);
      let px = cPos.x;
      let pz = cPos.z;
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < colliders.length; i++) {
          const c = colliders[i];
          const minR = (c.radius || 1.2) + 0.65;
          const dx = px - c.x;
          const dz = pz - c.z;
          const dSq = dx * dx + dz * dz;
          if (dSq < minR * minR) {
            const d = Math.sqrt(dSq);
            if (d < 1e-4) {
              px = c.x + minR;
            } else {
              const scale = minR / d;
              px = c.x + dx * scale;
              pz = c.z + dz * scale;
            }
          }
        }
        cPos = clampXZ(px, pz);
        px = cPos.x;
        pz = cPos.z;
      }
      return { x: px, z: pz };
    }

    function checkBlocked(x, z, footY) {
      return typeof isBlockedPos === 'function' ? Boolean(isBlockedPos(x, z, footY)) : false;
    }

    function resolveSafeGroundPos(x, z, footYHint) {
      const refY = Number.isFinite(footYHint) ? footYHint : 2.0;
      let pt = pushOutOfObstacles(x, z, refY);
      if (checkBlocked(pt.x, pt.z, refY)) {
        const dirs = [
          [1, 0], [-1, 0], [0, 1], [0, -1],
          [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]
        ];
        let found = null;
        for (let rad = 2; rad <= 18 && !found; rad += 2) {
          for (const [dx, dz] of dirs) {
            const tx = pt.x + dx * rad;
            const tz = pt.z + dz * rad;
            const pushed = pushOutOfObstacles(tx, tz, refY);
            if (!checkBlocked(pushed.x, pushed.z, refY)) {
              found = pushed;
              break;
            }
          }
        }
        if (found) pt = found;
      }
      return { x: pt.x, y: getGroundY(pt.x, pt.z, refY), z: pt.z };
    }

    function resolveSlideMove(nx, nz, prevX, prevZ, flying, footY) {
      if (flying) return pushOutOfObstacles(nx, nz, footY);
      const cand = pushOutOfObstacles(nx, nz, footY);
      if (!checkBlocked(cand.x, cand.z, footY)) return cand;
      const slideX = pushOutOfObstacles(nx, prevZ, footY);
      if (!checkBlocked(slideX.x, slideX.z, footY)) return slideX;
      const slideZ = pushOutOfObstacles(prevX, nz, footY);
      if (!checkBlocked(slideZ.x, slideZ.z, footY)) return slideZ;
      return pushOutOfObstacles(prevX, prevZ, footY);
    }

    const sx = Array.isArray(spawnPos) ? (spawnPos[0] || 0) : (spawnPos.x || 0);
    const sz = Array.isArray(spawnPos) ? (spawnPos[2] || 0) : (spawnPos.z || 0);
    const syHint = Array.isArray(spawnPos) ? (spawnPos[1] || 2) : (spawnPos.y || 2);
    const initSafe = resolveSafeGroundPos(sx, sz, syHint);
    const playerPos = new THREE.Vector3(initSafe.x, initSafe.y, initSafe.z);
    const prevPos = playerPos.clone();

    let playerYaw = Number.isFinite(spawnYaw) ? spawnYaw : 0;
    let activeAvatar = null;
    let activeId = 'none';
    let equipCtrl = null;
    let loadSeq = 0;

    let velY = 0;
    let isJumping = false;
    let isFlying = false;
    let flyHintShown = false;
    let lastTeleportAt = 0;
    const keys = new Set();
    const camOffset = new THREE.Vector3(0, 2.25, 4.4);
    const fwd = new THREE.Vector3();
    const right = new THREE.Vector3();
    const moveVec = new THREE.Vector3();
    const followDelta = new THREE.Vector3();
    const lightDirVec = new THREE.Vector3();

    function isEditable(t) {
      if (!t) return false;
      const tag = t.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || t.isContentEditable;
    }

    const MOVE_KEY_CODES = new Set([
      'KeyW', 'KeyA', 'KeyS', 'KeyD',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'Comma', 'Period', 'KeyQ', 'KeyE', 'KeyT',
      'ShiftLeft', 'ShiftRight', 'Space'
    ]);

    window.addEventListener('keydown', (e) => {
      if (!activeAvatar || activeId === 'none' || isEditable(e.target)) return;
      const k = e.code;
      const isComma = k === 'Comma' || e.key === '<' || e.key === ',';
      const isPeriod = k === 'Period' || e.key === '>' || e.key === '.';
      const isNav = MOVE_KEY_CODES.has(k) || isComma || isPeriod;
      if (!isNav) return;

      const ae = document.activeElement;
      if (ae && (ae.tagName === 'SELECT' || ae.tagName === 'BUTTON')) {
        ae.blur();
      }
      if (k === 'Space' || k.startsWith('Arrow')) {
        e.preventDefault();
      }
      if (k === 'Space' && !e.repeat && !isJumping) {
        const groundY = getGroundY(playerPos.x, playerPos.z, playerPos.y);
        if (playerPos.y <= groundY + 0.45 || isFlying) {
          isFlying = false;
          velY = 10.8;
          isJumping = true;
        }
      }
      keys.add(k);
      if (isComma) keys.add('Comma');
      if (isPeriod) keys.add('Period');
    });

    window.addEventListener('keyup', (e) => {
      keys.delete(e.code);
      if (e.code === 'Comma' || e.key === '<' || e.key === ',') keys.delete('Comma');
      if (e.code === 'Period' || e.key === '>' || e.key === '.') keys.delete('Period');
    });

    window.addEventListener('blur', () => keys.clear());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) keys.clear();
    });

    function keepCameraClearOfObstacles() {
      if (!PHYSICS || typeof PHYSICS.resolveHorizontal !== 'function' || !colliders.length) return;
      const res = PHYSICS.resolveHorizontal(camera.position.x, camera.position.z, colliders, {
        radius: 0.45,
        y: camera.position.y - 0.5,
        height: 1.0,
        bounds: {
          minX: bounds.minX ?? -115,
          maxX: bounds.maxX ?? 115,
          minZ: bounds.minZ ?? -115,
          maxZ: bounds.maxZ ?? 115
        }
      });
      camera.position.x = res.x;
      camera.position.z = res.z;
    }

    function syncCameraBehind(snap = false) {
      if (!activeAvatar) return;
      const target = new THREE.Vector3(playerPos.x, playerPos.y + 1.38, playerPos.z);
      if (snap) {
        const backX = -Math.sin(playerYaw);
        const backZ = -Math.cos(playerYaw);
        const cPos = clampXZ(playerPos.x + backX * 4.4, playerPos.z + backZ * 4.4);
        camera.position.set(
          cPos.x,
          Math.max(playerPos.y + 2.25, getGroundY(cPos.x, cPos.z, playerPos.y) + 1.0),
          cPos.z
        );
        keepCameraClearOfObstacles();
        controls.target.copy(target);
        controls.update();
        camOffset.copy(camera.position).sub(controls.target);
      } else {
        camOffset.copy(camera.position).sub(controls.target);
        controls.target.copy(target);
        camera.position.copy(target).add(camOffset);
        const camFloor = getGroundY(camera.position.x, camera.position.z, camera.position.y) + 0.85;
        if (camera.position.y < camFloor) camera.position.y = camFloor;
        keepCameraClearOfObstacles();
      }
    }

    async function setAvatar(avatarId, equippedMap, snapCamera = false) {
      await Loader?.initManifest?.();
      const isAllowed = (avatarId && avatarId !== 'none')
        && (Loader && typeof Loader.isValidAvatar === 'function'
          ? Loader.isValidAvatar(avatarId)
          : (avatarId === 'casual-girl' || avatarId === 'chinese-chef'));
      const nextId = isAllowed ? avatarId : 'none';
      const seq = ++loadSeq;
      if (nextId === 'none') {
        activeId = 'none';
        keys.clear();
        if (activeAvatar) {
          activeAvatar.root.visible = false;
        }
        avatarFillLight.visible = false;
        avatarRimLight.visible = false;
        isFlying = false;
        return;
      }

      const safe = resolveSafeGroundPos(playerPos.x, playerPos.z, playerPos.y);
      if (!isFlying) {
        playerPos.set(safe.x, safe.y, safe.z);
      }

      const spec = Loader?.AVATAR_CATALOG?.[nextId];
      const inst = await Loader.loadAvatar(THREE, nextId, { scale: (spec && spec.type === 'glb') ? 1.0 : 1.15, pose: 'idle' });
      if (seq !== loadSeq) {
        inst.dispose?.();
        return;
      }
      if (activeAvatar && activeAvatar !== inst) {
        scene.remove(activeAvatar.root);
        activeAvatar.dispose?.();
      }
      activeId = nextId;
      activeAvatar = inst;
      activeAvatar.root.visible = true;
      activeAvatar.root.position.copy(playerPos);
      activeAvatar.root.rotation.y = playerYaw;
      if (EQUIP && typeof EQUIP.applyToAvatar === 'function') {
        equipCtrl = EQUIP.applyToAvatar(THREE, activeAvatar, equippedMap);
      }
      enhanceAvatarDetails(activeAvatar.root);
      avatarFillLight.visible = true;
      avatarRimLight.visible = true;
      scene.add(activeAvatar.root);
      if (snapCamera) syncCameraBehind(true);
    }

    function applyEquipped(equippedMap) {
      if (!activeAvatar || !EQUIP || typeof EQUIP.applyToAvatar !== 'function') return;
      equipCtrl = EQUIP.applyToAvatar(THREE, activeAvatar, equippedMap);
      enhanceAvatarDetails(activeAvatar.root);
    }

    function setPosition(x, y, z, yawOpt) {
      const safe = resolveSafeGroundPos(x, z, y);
      playerPos.set(safe.x, Math.max(safe.y, Number.isFinite(y) ? y : safe.y), safe.z);
      if (Number.isFinite(yawOpt)) playerYaw = yawOpt;
      isJumping = false;
      velY = 0;
      if (activeAvatar) {
        activeAvatar.root.position.copy(playerPos);
        activeAvatar.root.rotation.y = playerYaw;
      }
      syncCameraBehind(true);
    }

    function updateAvatarPortraitLights() {
      lightDirVec.set(camera.position.x - playerPos.x, 0, camera.position.z - playerPos.z);
      if (lightDirVec.lengthSq() < 1e-4) lightDirVec.set(Math.sin(playerYaw), 0, Math.cos(playerYaw));
      lightDirVec.normalize();
      const sideX = -lightDirVec.z;
      const sideZ = lightDirVec.x;
      avatarFillLight.visible = true;
      avatarFillLight.position.set(
        playerPos.x + lightDirVec.x * 1.45 + sideX * 0.55,
        playerPos.y + 1.85,
        playerPos.z + lightDirVec.z * 1.45 + sideZ * 0.55
      );
      avatarRimLight.visible = true;
      avatarRimLight.position.set(
        playerPos.x - lightDirVec.x * 1.35 - sideX * 0.65,
        playerPos.y + 2.05,
        playerPos.z - lightDirVec.z * 1.35 - sideZ * 0.65
      );
    }

    function update(dt, elapsed, suspended) {
      if (!activeAvatar || activeId === 'none') {
        avatarFillLight.visible = false;
        avatarRimLight.visible = false;
        return;
      }
      const eqStats = getEquipStats() || { speedMult: 1.0, canFly: false };

      if (suspended) {
        keys.clear();
        activeAvatar.update(dt, elapsed, { isMoving: false, isRunning: false });
        equipCtrl?.update(dt, elapsed, isFlying);
        updateAvatarPortraitLights();
        return;
      }

      const dTime = Math.min(dt, 0.05);
      const turnIn = (keys.has('Comma') || keys.has('ArrowLeft') ? 1 : 0) -
                     (keys.has('Period') || keys.has('ArrowRight') ? 1 : 0);
      if (turnIn !== 0) {
        const deltaYaw = turnIn * 2.1 * dTime;
        playerYaw += deltaYaw;
        camOffset.copy(camera.position).sub(controls.target);
        camOffset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, deltaYaw);
        camera.position.copy(controls.target).add(camOffset);
        onUserMove?.();
      }

      camera.getWorldDirection(fwd);
      fwd.y = 0;
      if (fwd.lengthSq() < 1e-5) fwd.set(0, 0, -1);
      fwd.normalize();
      right.crossVectors(fwd, THREE.Object3D.DEFAULT_UP).normalize();

      const fwdIn = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
                    (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const rightIn = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);

      moveVec.set(0, 0, 0);
      if (fwdIn !== 0) moveVec.addScaledVector(fwd, fwdIn);
      if (rightIn !== 0) moveVec.addScaledVector(right, rightIn);

      const isMoving = moveVec.lengthSq() > 1e-4;
      const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
      const elevIn = (keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyE') ? 1 : 0);

      if (elevIn > 0) {
        if (eqStats.canFly) {
          if (!isFlying) {
            isFlying = true;
            onFlyStart?.();
          }
          isJumping = false;
          velY = 0;
          playerPos.y = Math.min(bounds.maxY ?? 95, playerPos.y + 12 * (sprinting ? 1.5 : 1) * dTime);
          flyHintShown = false;
        } else if (!flyHintShown) {
          flyHintShown = true;
          onFlyBlocked?.();
        }
      } else {
        flyHintShown = false;
        if (elevIn < 0 && isFlying) {
          playerPos.y -= 13 * (sprinting ? 1.5 : 1) * dTime;
        }
      }

      prevPos.copy(playerPos);
      if (isMoving) {
        onUserMove?.();
        moveVec.normalize();
        playerYaw = Math.atan2(moveVec.x, moveVec.z);
        const baseSpd = (sprinting ? 17.5 : 9.2) * (eqStats.speedMult || 1.0) * (isFlying ? 1.35 : 1.0);
        const nextPt = resolveSlideMove(
          playerPos.x + moveVec.x * baseSpd * dTime,
          playerPos.z + moveVec.z * baseSpd * dTime,
          playerPos.x,
          playerPos.z,
          isFlying,
          playerPos.y
        );
        playerPos.x = nextPt.x;
        playerPos.z = nextPt.z;
      } else {
        const safeNow = pushOutOfObstacles(playerPos.x, playerPos.z, playerPos.y);
        playerPos.x = safeNow.x;
        playerPos.z = safeNow.z;
      }

      if (eqStats.canTeleport && keys.has('KeyT')) {
        keys.delete('KeyT');
        const nowMs = Date.now();
        if (nowMs - lastTeleportAt >= 1800) {
          lastTeleportAt = nowMs;
          onUserMove?.();
          const blinkDir = fwd.clone().normalize();
          playerYaw = Math.atan2(blinkDir.x, blinkDir.z);
          let curX = playerPos.x;
          let curZ = playerPos.z;
          const stepDist = 2.0;
          for (let s = 0; s < 8; s++) {
            const stepPt = resolveSlideMove(
              curX + blinkDir.x * stepDist,
              curZ + blinkDir.z * stepDist,
              curX,
              curZ,
              isFlying,
              playerPos.y
            );
            curX = stepPt.x;
            curZ = stepPt.z;
          }
          playerPos.x = curX;
          playerPos.z = curZ;
        }
      }

      const groundY = getGroundY(playerPos.x, playerPos.z, playerPos.y);
      if (isJumping) {
        velY -= 26 * dTime;
        playerPos.y += velY * dTime;
        if (playerPos.y <= groundY) {
          playerPos.y = groundY;
          velY = 0;
          isJumping = false;
        }
      } else if (isFlying) {
        if (playerPos.y <= groundY + 0.08) {
          const safeLand = resolveSafeGroundPos(playerPos.x, playerPos.z, groundY);
          playerPos.set(safeLand.x, safeLand.y, safeLand.z);
          isFlying = false;
        }
      } else {
        playerPos.y = groundY;
      }

      followDelta.copy(playerPos).sub(prevPos);
      if (followDelta.lengthSq() > 1e-8) {
        camera.position.add(followDelta);
        controls.target.add(followDelta);
      }
      const tTarget = new THREE.Vector3(playerPos.x, playerPos.y + 1.38, playerPos.z);
      controls.target.lerp(tTarget, Math.min(1, dTime * 12));
      const camMinY = getGroundY(camera.position.x, camera.position.z, camera.position.y) + 0.85;
      if (camera.position.y < camMinY) {
        camera.position.y = camMinY;
      }
      keepCameraClearOfObstacles();

      activeAvatar.root.position.copy(playerPos);
      activeAvatar.root.rotation.y = playerYaw;
      activeAvatar.update(dTime, elapsed, {
        isMoving: isMoving && !sprinting && !isFlying,
        isRunning: isMoving && (sprinting || isFlying),
        isFlying,
        speedFactor: eqStats.speedMult || 1.0
      });
      equipCtrl?.update(dTime, elapsed, isFlying);
      updateAvatarPortraitLights();
    }

    function dispose() {
      scene.remove(avatarFillLight, avatarRimLight);
      if (activeAvatar) {
        scene.remove(activeAvatar.root);
        activeAvatar.dispose?.();
      }
    }

    return {
      setAvatar,
      applyEquipped,
      setPosition,
      syncCameraBehind,
      update,
      isActive: () => Boolean(activeAvatar && activeId !== 'none'),
      isFlying: () => isFlying,
      getPosition: () => playerPos,
      getYaw: () => playerYaw,
      getAvatarId: () => activeId,
      dispose
    };
  }

  function bindAvatarSelect(opts = {}) {
    const {
      selectEl,
      controller,
      store,
      controls,
      getGroundY = () => 0,
      getLang = () => 'zh',
      onToast = null,
      onModeChanged = null
    } = opts;

    const Loader = global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader;

    function warnGlbIfFileProtocol(avatarId, lang) {
      if (!global.location || global.location.protocol !== 'file:') return;
      const spec = Loader?.AVATAR_CATALOG?.[avatarId];
      if (spec && spec.type === 'glb') {
        const isEn = lang === 'en';
        onToast?.(isEn
          ? 'file:// blocks .glb loading — run start.bat (http://localhost) to view GLB characters!'
          : '直接打开 file:// 受浏览器限制无法加载 .glb，请通过 start.bat 本地服务器访问即可显示 3D 模型！');
      }
    }

    function refreshOptions(langOpt) {
      if (!selectEl || !Loader) return;
      const lang = langOpt || getLang() || 'zh';
      const isEn = lang === 'en';
      const storedId = store?.getState?.().avatarId || 'casual-girl';
      const prevVal = selectEl.value || storedId || 'casual-girl';
      const list = typeof Loader.getSelectableAvatars === 'function'
        ? Loader.getSelectableAvatars(lang)
        : Object.values(Loader.AVATAR_CATALOG || {}).map((spec) => ({
            id: spec.id,
            icon: spec.icon || '👤',
            label: isEn ? (spec.nameEn || spec.name) : (spec.name || spec.nameEn)
          }));
      selectEl.innerHTML = list.map((av) => `<option value="${av.id}">${av.icon} ${av.label}</option>`).join('') +
        `<option value="none">${isEn ? '👁 1st Person' : '👁 第一人称'}</option>`;
      if (Array.from(selectEl.options).some((o) => o.value === prevVal)) {
        selectEl.value = prevVal;
      } else if (Array.from(selectEl.options).some((o) => o.value === storedId)) {
        selectEl.value = storedId;
      }
    }

    const initSt = store?.getState?.() || { avatarId: 'casual-girl', equipped: {} };
    const initAv = initSt.avatarId || 'casual-girl';
    refreshOptions(getLang());
    if (selectEl && Array.from(selectEl.options).some((o) => o.value === initAv)) {
      selectEl.value = initAv;
    }
    if (controls) {
      controls.minDistance = initAv === 'none' ? 0.1 : 0.85;
    }

    Loader?.initManifest?.().then(() => {
      refreshOptions(getLang());
      const curSt = store?.getState?.();
      const targetAv = (curSt && curSt.avatarId) || initAv || 'casual-girl';
      if (selectEl && Array.from(selectEl.options).some((o) => o.value === targetAv)) {
        selectEl.value = targetAv;
      }
    }).catch(() => {});

    if (initAv !== 'none' && controller) {
      controller.setAvatar(initAv, initSt.equipped, true).catch(() => {});
    }

    if (selectEl) {
      selectEl.addEventListener('change', async (e) => {
        const nextAv = e.target.value;
        const lang = getLang() || 'zh';
        const isEn = lang === 'en';
        selectEl.blur();
        const wasActive = controller.isActive();
        store?.setAvatarId?.(nextAv);
        warnGlbIfFileProtocol(nextAv, lang);
        if (controls) {
          controls.minDistance = nextAv === 'none' ? 0.1 : 0.85;
        }
        if (nextAv === 'none') {
          const p = controller.getPosition();
          const yaw = controller.getYaw();
          await controller.setAvatar('none', store?.getState?.().equipped, false);
          if (controls && controls.object) {
            const cam = controls.object;
            cam.position.set(p.x, getGroundY(p.x, p.z, p.y) + 2.0, p.z);
            controls.target.set(p.x + Math.sin(yaw) * 0.35, cam.position.y, p.z + Math.cos(yaw) * 0.35);
            controls.update();
          }
          onToast?.(isEn ? '👁 Switched to 1st-Person View' : '👁 已切换为第一人称漫游视角');
        } else {
          await controller.setAvatar(nextAv, store?.getState?.().equipped, !wasActive);
          const avMeta = Loader?.AVATAR_CATALOG?.[nextAv];
          const avName = avMeta ? (isEn ? (avMeta.nameEn || avMeta.name) : (avMeta.name || avMeta.nameEn)) : nextAv;
          onToast?.(isEn ? `👤 Switched Character: ${avName}` : `👤 已切换 3D 角色：${avName}`);
        }
        onModeChanged?.(nextAv);
      });
    }

    if (store && typeof store.subscribe === 'function') {
      let lastEquipSig = '';
      store.subscribe((nextSt) => {
        const sig = JSON.stringify(nextSt.equipped || {});
        if (sig !== lastEquipSig) {
          lastEquipSig = sig;
          controller?.applyEquipped?.(nextSt.equipped);
        }
      });
    }

    return {
      refreshOptions,
      getCurrentId: () => (selectEl ? selectEl.value : initAv)
    };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.WorldAvatarController = {
    createController,
    bindAvatarSelect
  };
})(window);
