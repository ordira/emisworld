(function (global) {
  'use strict';

  const AVATAR_SELECT_TITLE = {
    en: 'Switch 3D character / 1st-person view',
    zh: '切换 3D 角色 / 第一人称视角'
  };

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
      // Optional world wall resolver (same signature as the first-person explorer's):
      // resolveCollision(pos, prevPos) mutates `pos`, both at eye height.
      resolveCollision = null,
      collisionEyeHeight = 1.8,
      // Optional moving-platform carrier: getCarrier(x, z, footY) -> { dx, dy, dz, dYaw } | null.
      getCarrier = null,
      getEquipStats = () => ({ speedMult: 1.0, canFly: false }),
      getMaxAnisotropy = () => 8,
      walkSpeed = 3.6,
      sprintSpeed = 9.0,
      onFlyBlocked = null,
      onFlyStart = null,
      onUserMove = null
    } = opts;
    const colPos = new THREE.Vector3();
    const colPrev = new THREE.Vector3();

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

    function applyWorldCollision(pt, prevX, prevZ, footY) {
      if (typeof resolveCollision !== 'function') return pt;
      const y = (Number.isFinite(footY) ? footY : 0) + collisionEyeHeight;
      colPos.set(pt.x, y, pt.z);
      colPrev.set(prevX, y, prevZ);
      try { resolveCollision(colPos, colPrev); } catch (_) { return pt; }
      return (Number.isFinite(colPos.x) && Number.isFinite(colPos.z)) ? { x: colPos.x, z: colPos.z } : pt;
    }

    function resolveStep(nx, nz, prevX, prevZ, footY) {
      let pt = pushOutOfObstacles(nx, nz, footY);
      if (typeof resolveCollision === 'function') {
        pt = applyWorldCollision(pt, prevX, prevZ, footY);
        pt = pushOutOfObstacles(pt.x, pt.z, footY);
      }
      return pt;
    }

    function resolveSlideMove(nx, nz, prevX, prevZ, flying, footY) {
      if (flying) return resolveStep(nx, nz, prevX, prevZ, footY);
      const cand = resolveStep(nx, nz, prevX, prevZ, footY);
      if (!checkBlocked(cand.x, cand.z, footY)) return cand;
      const slideX = resolveStep(nx, prevZ, prevX, prevZ, footY);
      if (!checkBlocked(slideX.x, slideX.z, footY)) return slideX;
      const slideZ = resolveStep(prevX, nz, prevX, prevZ, footY);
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
    // While a camera preset is being viewed the camera stays put; the character still walks.
    let cameraDetached = false;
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
      if (!activeAvatar || activeId === 'none' || isEditable(e.target) || opts.blockInput?.()) return;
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
      if (snap) cameraDetached = false;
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
          : (avatarId === 'casual-girl' || avatarId === 'casual-boy' || avatarId === 'pastoral-adventurer' || avatarId === 'adventure-boy'));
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
        return { resolvedId: 'none', fellBackToDefault: false, fellBackToFirstPerson: false };
      }

      const safe = resolveSafeGroundPos(playerPos.x, playerPos.z, playerPos.y);
      if (!isFlying) {
        playerPos.set(safe.x, safe.y, safe.z);
      }

      const spec = Loader?.AVATAR_CATALOG?.[nextId];
      let res;
      if (Loader && typeof Loader.loadAvatarWithFallback === 'function') {
        res = await Loader.loadAvatarWithFallback(THREE, nextId, {
          scale: (spec && spec.type === 'glb') ? 1.0 : 1.15,
          pose: 'idle'
        });
      } else {
        try {
          const instFallback = await Loader.loadAvatar(THREE, nextId, { scale: (spec && spec.type === 'glb') ? 1.0 : 1.15, pose: 'idle' });
          res = { instance: instFallback, resolvedId: nextId, fellBackToDefault: false, fellBackToFirstPerson: false };
        } catch (_) {
          res = { instance: null, resolvedId: 'none', fellBackToDefault: false, fellBackToFirstPerson: true };
        }
      }
      if (seq !== loadSeq) {
        res.instance?.dispose?.();
        return { resolvedId: activeId, fellBackToDefault: false, fellBackToFirstPerson: false, cancelled: true };
      }
      if (!res.instance || res.resolvedId === 'none' || res.fellBackToFirstPerson) {
        activeId = 'none';
        keys.clear();
        if (activeAvatar) {
          scene.remove(activeAvatar.root);
          activeAvatar.dispose?.();
          activeAvatar = null;
        }
        avatarFillLight.visible = false;
        avatarRimLight.visible = false;
        isFlying = false;
        return { resolvedId: 'none', fellBackToDefault: false, fellBackToFirstPerson: true };
      }

      const inst = res.instance;
      if (activeAvatar && activeAvatar !== inst) {
        scene.remove(activeAvatar.root);
        activeAvatar.dispose?.();
      }
      activeId = res.resolvedId;
      activeAvatar = inst;
      activeAvatar.root.userData.wacAvatar = true; // never indexed as a walkable surface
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
      return {
        resolvedId: res.resolvedId,
        fellBackToDefault: Boolean(res.fellBackToDefault),
        fellBackToFirstPerson: false
      };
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
        const baseSpd = (sprinting ? sprintSpeed : walkSpeed) * (eqStats.speedMult || 1.0) * (isFlying ? 1.35 : 1.0);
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
        if (!checkBlocked(safeNow.x, safeNow.z, playerPos.y)) {
          playerPos.x = safeNow.x;
          playerPos.z = safeNow.z;
        }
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

      if (!isFlying && !isJumping && typeof getCarrier === 'function') {
        const carrier = getCarrier(playerPos.x, playerPos.z, playerPos.y);
        if (carrier) {
          playerPos.x += carrier.dx || 0;
          playerPos.y += carrier.dy || 0;
          playerPos.z += carrier.dz || 0;
          if (carrier.dYaw) playerYaw += carrier.dYaw;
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

      if (!cameraDetached) {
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
      }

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

    // Same framing as Valley of the Wind's "Character Close-Up": slightly off-axis, in front of the face.
    function getPortraitCameraPose() {
      const viewYaw = playerYaw + 0.34;
      const c = clampXZ(playerPos.x + Math.sin(viewYaw) * 2.25, playerPos.z + Math.cos(viewYaw) * 2.25);
      return {
        pos: new THREE.Vector3(c.x, Math.max(playerPos.y + 1.5, getGroundY(c.x, c.z, playerPos.y) + 0.65), c.z),
        target: new THREE.Vector3(playerPos.x, playerPos.y + 1.36, playerPos.z)
      };
    }

    function closeUp() {
      if (!activeAvatar || activeId === 'none') return false;
      cameraDetached = false;
      const pose = getPortraitCameraPose();
      camera.position.copy(pose.pos);
      controls.target.copy(pose.target);
      controls.update();
      return true;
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
      getPortraitCameraPose,
      closeUp,
      setCameraDetached: (v) => { cameraDetached = Boolean(v); },
      isCameraDetached: () => cameraDetached,
      update,
      isActive: () => Boolean(activeAvatar && activeId !== 'none'),
      isFlying: () => isFlying,
      getPosition: () => playerPos,
      getYaw: () => playerYaw,
      getAvatarId: () => activeId,
      dispose
    };
  }

  const MODULE_BOOT_START_MS = performance.now();

  function bindAvatarSelect(opts = {}) {
    const {
      selectEl,
      controller,
      store,
      controls,
      renderer = null,
      bootStartMs = null,
      getGroundY = () => 0,
      getLang = () => 'zh',
      onToast = null,
      onModeChanged = null,
      // Like Valley of the Wind: leaving 1st-person drops the character where the camera stands.
      placeAtCamera = true
    } = opts;

    const Loader = global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader;
    const getFallbackDefaultId = () => (
      Loader?.resolvePreferredAvatarId?.(store) ||
      store?.getDefaultAvatarId?.() ||
      'pastoral-adventurer'
    );
    const getAvatarLabel = (avId, lang) => {
      const isEn = lang === 'en';
      const avMeta = Loader?.AVATAR_CATALOG?.[avId];
      return avMeta ? (isEn ? (avMeta.nameEn || avMeta.name) : (avMeta.name || avMeta.nameEn)) : avId;
    };

    let userManuallyPicked = false;
    let entryOverloadActive = false;
    let overloadWatchdog = null;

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

    async function switchToFirstPersonView(reasonToast) {
      const wasActive = Boolean(controller && controller.isActive());
      const p = controller?.getPosition?.();
      const yaw = controller?.getYaw?.() || 0;
      if (controller) {
        await controller.setAvatar('none', store?.getState?.().equipped, false);
      }
      if (selectEl) selectEl.value = 'none';
      if (controls) controls.minDistance = 0.1;
      if (wasActive && p && controls && controls.object) {
        const cam = controls.object;
        cam.position.set(p.x, Math.max(getGroundY(p.x, p.z, p.y), p.y) + 2.0, p.z);
        controls.target.set(p.x + Math.sin(yaw) * 0.35, cam.position.y, p.z + Math.cos(yaw) * 0.35);
        controls.update();
      }
      if (reasonToast) onToast?.(reasonToast);
      onModeChanged?.('none');
    }

    function refreshOptions(langOpt) {
      if (!selectEl) return;
      const lang = langOpt || getLang() || 'zh';
      const isEn = lang === 'en';
      selectEl.title = isEn ? AVATAR_SELECT_TITLE.en : AVATAR_SELECT_TITLE.zh;
      if (!Loader) return;
      const storedId = getFallbackDefaultId();
      const prevVal = entryOverloadActive ? 'none' : (selectEl.value || storedId);
      const list = typeof Loader.getSelectableAvatars === 'function'
        ? Loader.getSelectableAvatars(lang, store)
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

    const initSt = store?.getState?.() || { avatarId: getFallbackDefaultId(), equipped: {} };
    const initAv = getFallbackDefaultId();
    const entryCheck = Loader?.shouldPreferFirstPersonOnEntry?.({
      bootMs: performance.now() - (Number.isFinite(bootStartMs) ? bootStartMs : MODULE_BOOT_START_MS),
      renderer
    });
    entryOverloadActive = Boolean(entryCheck && entryCheck.preferFirstPerson && initAv !== 'none');

    refreshOptions(getLang());
    const effectiveInitAv = entryOverloadActive ? 'none' : initAv;
    if (selectEl && Array.from(selectEl.options).some((o) => o.value === effectiveInitAv)) {
      selectEl.value = effectiveInitAv;
    }
    if (controls) {
      controls.minDistance = effectiveInitAv === 'none' ? 0.1 : 0.85;
    }

    Loader?.initManifest?.().then(() => {
      refreshOptions(getLang());
      const targetAv = entryOverloadActive ? 'none' : getFallbackDefaultId();
      if (selectEl && Array.from(selectEl.options).some((o) => o.value === targetAv)) {
        selectEl.value = targetAv;
      }
    }).catch(() => {});

    if (entryOverloadActive) {
      const isEn = getLang() === 'en';
      setTimeout(() => {
        onToast?.(isEn
          ? '⚡ High device load detected — starting in 1st-Person View for smooth performance'
          : '⚡ 检测到当前设备负载较高，已优先启用第一人称视角保障流畅体验');
      }, 450);
    } else if (initAv !== 'none' && controller) {
      controller.setAvatar(initAv, initSt.equipped, true).then((res) => {
        if (!res || res.cancelled) return;
        const lang = getLang() || 'zh';
        const isEn = lang === 'en';
        if (res.fellBackToFirstPerson) {
          switchToFirstPersonView(isEn
            ? '⚡ 3D character load restricted — switched to 1st-Person View'
            : '⚡ 3D 角色加载受限，已自动切换为第一人称视角');
        } else if (res.fellBackToDefault) {
          if (selectEl) selectEl.value = res.resolvedId;
          const avName = getAvatarLabel(res.resolvedId, lang);
          onToast?.(isEn
            ? `👤 Switched to default hero (${avName}) due to character load issue`
            : `👤 原角色加载较慢，已自动切换为默认英雄：${avName}`);
        }
      }).catch(() => {
        const isEn = getLang() === 'en';
        switchToFirstPersonView(isEn
          ? '⚡ 3D character load restricted — switched to 1st-Person View'
          : '⚡ 3D 角色加载受限，已自动切换为第一人称视角');
      });

      if (Loader && typeof Loader.createOverloadWatchdog === 'function') {
        overloadWatchdog = Loader.createOverloadWatchdog({
          onOverload: () => {
            if (userManuallyPicked || !controller.isActive()) return;
            entryOverloadActive = true;
            const isEn = getLang() === 'en';
            switchToFirstPersonView(isEn
              ? '⚡ Scene load is heavy — switched to 1st-Person View for smoother play'
              : '⚡ 场景负载过高，已自动切换为第一人称视角提升流畅度');
          }
        });
      }
    }

    if (selectEl) {
      selectEl.addEventListener('change', async (e) => {
        const nextAv = e.target.value;
        const lang = getLang() || 'zh';
        const isEn = lang === 'en';
        userManuallyPicked = true;
        entryOverloadActive = false;
        overloadWatchdog?.cancel?.();
        selectEl.blur();
        const wasActive = controller.isActive();
        store?.setAvatarId?.(nextAv);
        warnGlbIfFileProtocol(nextAv, lang);
        if (controls) {
          controls.minDistance = nextAv === 'none' ? 0.1 : 0.85;
        }
        if (nextAv === 'none') {
          await switchToFirstPersonView(isEn ? '👁 Switched to 1st-Person View' : '👁 已切换为第一人称漫游视角');
          return;
        }
        if (!wasActive && placeAtCamera && controls && controls.object) {
          const cam = controls.object;
          const t = controls.target;
          const dx = t.x - cam.position.x;
          const dz = t.z - cam.position.z;
          const yaw = (dx * dx + dz * dz > 1e-6) ? Math.atan2(dx, dz) : controller.getYaw();
          controller.setPosition(cam.position.x, cam.position.y - 2.0, cam.position.z, yaw);
        }
        const res = await controller.setAvatar(nextAv, store?.getState?.().equipped, !wasActive);
        if (!res || res.cancelled) return;
        if (res.fellBackToFirstPerson) {
          await switchToFirstPersonView(isEn
            ? '⚡ 3D character load failed — switched to 1st-Person View'
            : '⚡ 3D 角色加载受限，已自动切换为第一人称视角');
          return;
        }
        if (res.fellBackToDefault) {
          selectEl.value = res.resolvedId;
          const avName = getAvatarLabel(res.resolvedId, lang);
          onToast?.(isEn
            ? `👤 Character load failed — switched to default hero: ${avName}`
            : `👤 所选角色加载失败，已自动切换为默认英雄：${avName}`);
        } else {
          const avName = getAvatarLabel(res.resolvedId || nextAv, lang);
          onToast?.(isEn ? `👤 Switched Character: ${avName}` : `👤 已切换 3D 角色：${avName}`);
        }
        onModeChanged?.(res.resolvedId || nextAv);
      });
    }

    if (store && typeof store.subscribe === 'function') {
      let lastEquipSig = '';
      let lastGender = initSt.playerGender || 'girl';
      let lastAvatarId = initSt.avatarId || initAv;
      store.subscribe((nextSt) => {
        const sig = JSON.stringify(nextSt.equipped || {});
        if (sig !== lastEquipSig) {
          lastEquipSig = sig;
          controller?.applyEquipped?.(nextSt.equipped);
        }
        const nextGender = nextSt.playerGender || 'girl';
        const nextAvatarId = nextSt.avatarId || getFallbackDefaultId();
        if (nextGender !== lastGender) {
          lastGender = nextGender;
          refreshOptions(getLang());
        }
        if (nextAvatarId !== lastAvatarId) {
          lastAvatarId = nextAvatarId;
          if (!entryOverloadActive && controller && controller.getAvatarId() !== nextAvatarId) {
            if (selectEl && Array.from(selectEl.options).some((o) => o.value === nextAvatarId)) {
              selectEl.value = nextAvatarId;
            }
            if (controls) controls.minDistance = nextAvatarId === 'none' ? 0.1 : 0.85;
            controller.setAvatar(nextAvatarId, nextSt.equipped, false).catch(() => {});
          }
        }
      });
    }

    let lastWatchdogNow = 0;
    return {
      refreshOptions,
      getCurrentId: () => (selectEl ? selectEl.value : effectiveInitAv),
      tickWatchdog: (nowMs = performance.now()) => {
        if (!overloadWatchdog) return;
        const rawMs = lastWatchdogNow ? (nowMs - lastWatchdogNow) : 16;
        lastWatchdogNow = nowMs;
        overloadWatchdog.tick(nowMs, rawMs);
      }
    };
  }

  /* ------------------------------------------------------------------------
   * Walkable-surface index
   *
   * Collects the upward-facing triangles of the world's static meshes (roads,
   * bridges, stairs, plazas, decks, floors) into a 2D grid so a character can
   * stand on whatever is really under its feet, on top of the world's own
   * analytic ground function. Built in small time slices after the world loads;
   * meshes that move (boats, trains, windmill sails...) are dropped automatically.
   * ---------------------------------------------------------------------- */
  const SKIP_NAME = /water|river|lake|ocean|pond|wave|sky|cloud|fog|mist|haze|glow|beam|halo|aura|particle|spark|rain|snow|smoke|flame|portal|label|ripple/i;

  function createSurfaceIndex(THREE, root, opts = {}) {
    const CELL = opts.cellSize || 2;
    const MAX_MESH_TRIS = opts.maxMeshTris || 60000;
    const MAX_INSTANCED_TRIS = opts.maxInstancedTris || 24000;
    const MAX_TOTAL_TRIS = opts.maxTotalTris || 450000;
    const MIN_NORMAL_Y = opts.minNormalY || 0.55;
    const HUGE_SPAN = opts.hugeSpan || 60;
    const isExcluded = typeof opts.isExcluded === 'function' ? opts.isExcluded : () => false;

    let cap = 4096 * 9;
    let P = new Float32Array(cap);
    let triMesh = new Int32Array(cap / 9);
    let triCount = 0;
    const grid = new Map();
    const meshes = [];      // { obj, matrix: Float32Array(16), imVersion }
    const deadMesh = [];
    let ready = false;

    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();
    const tmpM = new THREE.Matrix4();

    const key = (ix, iz) => (ix + 32768) * 65536 + (iz + 32768);

    function grow() {
      cap *= 2;
      const np = new Float32Array(cap);
      np.set(P);
      P = np;
      const nm = new Int32Array(cap / 9);
      nm.set(triMesh);
      triMesh = nm;
    }

    // normalSign: +1 normally, -1 for mirrored transforms; twoSided accepts faces pointing either way.
    function addTri(a, b, c, meshIdx, normalSign, twoSided) {
      const e1x = b.x - a.x, e1y = b.y - a.y, e1z = b.z - a.z;
      const e2x = c.x - a.x, e2y = c.y - a.y, e2z = c.z - a.z;
      const nx = e1y * e2z - e1z * e2y;
      const ny = (e1z * e2x - e1x * e2z) * normalSign;
      const nz = e1x * e2y - e1y * e2x;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (len < 1e-9) return;
      const up = (twoSided ? Math.abs(ny) : ny) / len;
      if (up < MIN_NORMAL_Y) return; // walls and ceilings are not walkable
      const minX = Math.min(a.x, b.x, c.x), maxX = Math.max(a.x, b.x, c.x);
      const minZ = Math.min(a.z, b.z, c.z), maxZ = Math.max(a.z, b.z, c.z);
      if (maxX - minX > HUGE_SPAN && maxZ - minZ > HUGE_SPAN) return; // giant ground planes: the world function covers them
      if ((triCount + 1) * 9 > cap) grow();
      const o = triCount * 9;
      P[o] = a.x; P[o + 1] = a.y; P[o + 2] = a.z;
      P[o + 3] = b.x; P[o + 4] = b.y; P[o + 5] = b.z;
      P[o + 6] = c.x; P[o + 7] = c.y; P[o + 8] = c.z;
      triMesh[triCount] = meshIdx;
      const ix0 = Math.floor(minX / CELL), ix1 = Math.floor(maxX / CELL);
      const iz0 = Math.floor(minZ / CELL), iz1 = Math.floor(maxZ / CELL);
      for (let ix = ix0; ix <= ix1; ix++) {
        for (let iz = iz0; iz <= iz1; iz++) {
          const k = key(ix, iz);
          let list = grid.get(k);
          if (!list) { list = []; grid.set(k, list); }
          list.push(triCount);
        }
      }
      triCount++;
    }

    function materialOk(mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      for (const m of mats) {
        if (!m) return false;
        if (m.visible === false || m.wireframe || m.isShaderMaterial) return false;
        if (m.transparent && (m.opacity < 0.6 || m.depthWrite === false)) return false;
      }
      return true;
    }

    function nameSkipped(obj) {
      let o = obj;
      for (let d = 0; o && d < 4; d++, o = o.parent) {
        if (o.name && SKIP_NAME.test(o.name)) return true;
      }
      return false;
    }

    // Gather candidate meshes (visible, static-looking, opaque, not excluded).
    function collect() {
      const out = [];
      const stack = [root];
      while (stack.length) {
        const o = stack.pop();
        if (!o || o.visible === false) continue;
        if (o.userData && (o.userData.wacAvatar || o.userData.noWalk)) continue;
        if (o !== root && isExcluded(o)) continue;
        if (o.isMesh && !o.isSkinnedMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position) {
          if (materialOk(o.material) && !nameSkipped(o)) out.push(o);
        }
        if (o.children) for (let i = 0; i < o.children.length; i++) stack.push(o.children[i]);
      }
      return out;
    }

    function indexMesh(obj) {
      const geom = obj.geometry;
      const pos = geom.attributes.position;
      const idx = geom.index;
      const tris = idx ? idx.count / 3 : pos.count / 3;
      const instances = obj.isInstancedMesh ? obj.count : 1;
      if (obj.isInstancedMesh ? tris * instances > MAX_INSTANCED_TRIS : tris > MAX_MESH_TRIS) return;
      if (triCount + tris * instances > MAX_TOTAL_TRIS) return;
      obj.updateWorldMatrix(true, false);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const twoSided = mats.some((m) => m && m.side === THREE.DoubleSide);
      const meshIdx = meshes.length;
      meshes.push({
        obj,
        matrix: Float32Array.from(obj.matrixWorld.elements),
        imVersion: obj.isInstancedMesh ? obj.instanceMatrix.version : 0
      });
      for (let inst = 0; inst < instances; inst++) {
        if (obj.isInstancedMesh) {
          obj.getMatrixAt(inst, tmpM);
          tmpM.premultiply(obj.matrixWorld);
        } else {
          tmpM.copy(obj.matrixWorld);
        }
        const normalSign = tmpM.determinant() < 0 ? -1 : 1;
        for (let t = 0; t < tris; t++) {
          const i0 = idx ? idx.getX(t * 3) : t * 3;
          const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
          const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          vA.fromBufferAttribute(pos, i0).applyMatrix4(tmpM);
          vB.fromBufferAttribute(pos, i1).applyMatrix4(tmpM);
          vC.fromBufferAttribute(pos, i2).applyMatrix4(tmpM);
          addTri(vA, vB, vC, meshIdx, normalSign, twoSided);
        }
      }
    }

    function matrixMoved(rec) {
      const e = rec.obj.matrixWorld.elements;
      for (let i = 0; i < 16; i++) {
        if (Math.abs(e[i] - rec.matrix[i]) > 1e-4) return true;
      }
      return rec.obj.isInstancedMesh && rec.obj.instanceMatrix.version !== rec.imVersion;
    }

    function pruneMoving() {
      for (let i = 0; i < meshes.length; i++) {
        if (!deadMesh[i] && matrixMoved(meshes[i])) deadMesh[i] = true;
      }
    }

    function build() {
      return new Promise((resolve) => {
        const list = collect();
        let i = 0;
        const slice = () => {
          const t0 = performance.now();
          while (i < list.length && performance.now() - t0 < 10) {
            try { indexMesh(list[i]); } catch (_) {}
            i++;
          }
          if (i < list.length) {
            setTimeout(slice, 0);
            return;
          }
          pruneMoving();
          ready = true;
          // Anything animated shows up as moved a little later too.
          setTimeout(pruneMoving, 2000);
          setTimeout(pruneMoving, 6000);
          resolve();
        };
        slice();
      });
    }

    /** Highest indexed surface under (x, z) at or below maxY, or -Infinity. */
    function heightAt(x, z, maxY) {
      if (!ready) return -Infinity;
      const list = grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
      if (!list) return -Infinity;
      let best = -Infinity;
      for (let n = 0; n < list.length; n++) {
        const t = list[n];
        if (deadMesh[triMesh[t]]) continue;
        const o = t * 9;
        const ax = P[o], ay = P[o + 1], az = P[o + 2];
        const v0x = P[o + 6] - ax, v0z = P[o + 8] - az; // c - a
        const v1x = P[o + 3] - ax, v1z = P[o + 5] - az; // b - a
        const den = v0x * v1z - v1x * v0z;
        if (Math.abs(den) < 1e-9) continue;
        const v2x = x - ax, v2z = z - az;
        const u = (v2x * v1z - v1x * v2z) / den;
        const v = (v0x * v2z - v2x * v0z) / den;
        if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
        const y = ay + u * (P[o + 7] - ay) + v * (P[o + 4] - ay);
        if (y <= maxY && y > best) best = y;
      }
      return best;
    }

    return {
      build,
      heightAt,
      isReady: () => ready,
      stats: () => ({ meshes: meshes.length, dropped: deadMesh.filter(Boolean).length, triangles: triCount, cells: grid.size }),
      // Debug helper: the meshes that were dropped because they moved.
      droppedMeshes: () => meshes.filter((_, i) => deadMesh[i]).map((r) => r.obj)
    };
  }

  /* ------------------------------------------------------------------------
   * mountWorldAvatar: one call that gives a world the Valley of the Wind /
   * Peach Blossom character system — the 🧍 picker in the top bar, WASD / ←→ /
   * Q·E / Shift / Space controls (Q/E fly with a flyer equipped), Focus Hero (C),
   * equipment on the model, and walking on the world's roads, bridges and floors.
   *
   * The world keeps its own first-person explorer; it pauses itself while a
   * character is active (it checks GHIBLI_RPG.WorldAvatar). The engine, portals
   * and radar read the character's position through the same global.
   * ---------------------------------------------------------------------- */
  const MODAL_SEL = '.wrpg-modal-bg.active, #amys-scene-opening-modal, .rpg-modal-backdrop.active, #bag-lite-modal.is-open, #ghibli-merchant-modal.is-open, .amys-story-backdrop, #crystal-chakra-overlay.active';

  function mountWorldAvatar(opts = {}) {
    const {
      THREE,
      scene,
      camera,
      controls,
      renderer = null,
      getLang = () => 'zh',
      baseGroundY = () => 0,
      spawnPos = [0, 0, 0],
      spawnYaw = 0,
      bounds = { minX: -115, maxX: 115, minZ: -115, maxZ: 115, maxY: 95 },
      stepUp = 0.6,
      surfaceIndex = true,
      spiritFlight = false,
      colliders = [],
      isBlockedPos = null,
      resolveCollision = null,
      collisionEyeHeight = 1.8,
      getCarrier = null,
      walkSpeed = 3.6,
      sprintSpeed = 9.0,
      isBusy = null,
      onUserMove = null,
      onToast = null,
      autoLoop = true
    } = opts;
    const RPG = global.GHIBLI_RPG || {};
    const doc = global.document;
    if (!THREE || !scene || !camera || !controls || !RPG.AvatarLoader || !doc) return null;
    if (RPG.WorldAvatar) return RPG.WorldAvatar;
    const Store = RPG.PlayerStore;
    const EQUIP = global.GHIBLI_EQUIP;

    // Small toast, styled like Valley's #rpg-toast, for fly / switch hints.
    let toastEl = null;
    const toast = typeof onToast === 'function' ? onToast : (msg) => {
      if (!toastEl) {
        toastEl = doc.createElement('div');
        toastEl.id = 'wac-toast';
        toastEl.style.cssText = 'position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:150;padding:8px 16px;border-radius:999px;background:rgba(24,46,34,0.9);border:1px solid rgba(186,245,198,0.55);color:#fffef5;font:600 13px -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;opacity:0;pointer-events:none;transition:opacity .25s ease;white-space:nowrap;';
        doc.body.appendChild(toastEl);
      }
      toastEl.textContent = msg;
      toastEl.style.opacity = '1';
      clearTimeout(toastEl._t);
      toastEl._t = setTimeout(() => { toastEl.style.opacity = '0'; }, 2600);
    };
    const isEn = () => getLang() === 'en';

    // Walkable surfaces: the world's own ground plus the indexed meshes under the feet.
    const index = surfaceIndex ? createSurfaceIndex(THREE, scene, {
      isExcluded: (o) => Boolean(o.name && /^WorldRpgEngine_/.test(o.name))
    }) : null;
    const groundY = (x, z, footY) => {
      const raw = Number(baseGroundY(x, z, footY));
      const base = Number.isFinite(raw) ? raw : 0;
      if (!index || !Number.isFinite(footY)) return base;
      const hit = index.heightAt(x, z, footY + stepUp);
      return hit > base ? hit : base;
    };

    // Stop auto-orbit / auto-tour through the world's own toggle when the player takes control.
    const stopTours = () => {
      controls.autoRotate = false;
      for (const id of ['btn-orbit', 'btn-tour']) {
        const b = doc.getElementById(id);
        if (b && b.classList.contains('active')) b.click();
      }
    };

    const maxAniso = renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy
      ? Math.min(16, renderer.capabilities.getMaxAnisotropy())
      : 8;
    // Coming back from a battle / the bag: the RPG engine saved the character's feet here.
    const resume = RPG.WorldResumePos;
    const useResume = Boolean(resume && Date.now() - resume.at < 30000 && Number.isFinite(resume.x));
    const controller = createController({
      THREE,
      scene,
      camera,
      controls,
      spawnPos: useResume ? [resume.x, resume.y, resume.z] : spawnPos,
      spawnYaw: (useResume && Number.isFinite(resume.yaw)) ? resume.yaw : spawnYaw,
      bounds,
      getGroundY: groundY,
      isBlockedPos,
      colliders,
      resolveCollision,
      collisionEyeHeight,
      blockInput: opts.blockInput,
      getCarrier,
      walkSpeed,
      sprintSpeed,
      getEquipStats: () => {
        const stats = EQUIP && Store ? EQUIP.computeStats(Store.getState()) : { speedMult: 1.0, canFly: false };
        return spiritFlight ? { ...stats, canFly: true } : stats;
      },
      getMaxAnisotropy: () => maxAniso,
      onFlyBlocked: () => {
        const touch = (() => {
          try {
            if (doc.body?.classList?.contains('mobile-touch-active')) return true;
            if (global.matchMedia?.('(pointer: coarse), (hover: none)')?.matches) return true;
            const ua = (global.navigator && global.navigator.userAgent) || '';
            if (/iPad|iPhone|iPod|Android|Tablet|Mobile/i.test(ua)) return true;
            if (/Macintosh/i.test(ua) && Number(global.navigator && global.navigator.maxTouchPoints) > 1) return true;
          } catch (_) {}
          return (Number(global.innerWidth) || 0) > 0 && global.innerWidth <= 820;
        })();
        toast(isEn()
          ? (touch ? 'Equip a Flyer (e.g. Valley Wind Glider) in 🛡️ Equip to fly with ↑/↓!' : 'Equip a Flyer (e.g. Valley Wind Glider) in 🛡️ Equip to fly with Q/E!')
          : (touch ? '请先点击右上角「🛡️ 装备」穿戴飞行器，即可按上下键(↑/↓)升空飞行！' : '请先点击右上角「🛡️ 装备」穿戴飞行器，即可按 Q/E 升空飞行！'));
      },
      onFlyStart: () => {
        const touch = (() => {
          try {
            if (doc.body?.classList?.contains('mobile-touch-active')) return true;
            if (global.matchMedia?.('(pointer: coarse), (hover: none)')?.matches) return true;
            const ua = (global.navigator && global.navigator.userAgent) || '';
            if (/iPad|iPhone|iPod|Android|Tablet|Mobile/i.test(ua)) return true;
            if (/Macintosh/i.test(ua) && Number(global.navigator && global.navigator.maxTouchPoints) > 1) return true;
          } catch (_) {}
          return (Number(global.innerWidth) || 0) > 0 && global.innerWidth <= 820;
        })();
        toast(isEn()
          ? (touch ? '🪽 Taking flight! Use ↑/↓ & joystick' : '🪽 Taking flight! Use Q/E & WASD')
          : (touch ? '🪽 振翼起飞！按上下键(↑/↓)升降、摇杆飞行' : '🪽 振翼起飞！按 Q/E 升降、WASD 飞行'));
      },
      onUserMove: () => {
        if (typeof onUserMove === 'function') onUserMove(); // world's own stop first, then any toggle still on
        stopTours();
      }
    });

    // 🧍 picker: the unified HUD docks it into the top bar next to the stats pill.
    let selectEl = doc.getElementById('avatar-mode-select');
    if (!selectEl) {
      selectEl = doc.createElement('select');
      selectEl.id = 'avatar-mode-select';
      doc.body.appendChild(selectEl);
    }
    const binding = bindAvatarSelect({
      selectEl,
      controller,
      store: Store,
      controls,
      renderer,
      getGroundY: groundY,
      getLang,
      onToast: toast,
      placeAtCamera: true
    });

    // Follow the world's language toggle.
    const langBtn = doc.getElementById('btn-lang');
    if (langBtn && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => setTimeout(() => binding.refreshOptions(getLang()), 0))
        .observe(langBtn, { childList: true, characterData: true, subtree: true });
    }
    RPG.I18N?.subscribe?.(() => setTimeout(() => binding.refreshOptions(getLang()), 0));

    // 🎯 Focus Hero (C): snap behind the character, else keep the world's 1st-person behaviour.
    const focusState = global.__AMYS_FOCUS_HERO_STATE__;
    const worldFocus = focusState && focusState.onFocus;
    RPG.NAV?.mountFocusHeroButton?.({
      getLang,
      onFocus: () => {
        if (controller.isActive()) {
          if (typeof onUserMove === 'function') onUserMove(); // cancels a camera fly-to still running
          stopTours();
          controller.syncCameraBehind(true);
        } else if (typeof worldFocus === 'function') {
          worldFocus();
        }
      }
    });

    // A movement key ends camera fly-tos and auto-tours first (capture phase, before the
    // controller sees the key), so isBusy() can pause the character while they run.
    const NAV_KEYS = /^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Space|Comma|Period)$/;
    global.addEventListener('keydown', (e) => {
      if (!controller.isActive() || !NAV_KEYS.test(e.code || '') || opts.blockInput?.()) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (typeof onUserMove === 'function') onUserMove();
      stopTours();
    }, true);

    const isSuspended = () => Boolean((typeof isBusy === 'function' && isBusy()) || doc.querySelector(MODAL_SEL));
    const multiplayer = RPG.MultiplayerSync?.mountForWorld?.({
      THREE,
      scene,
      camera,
      controller,
      store: Store,
      getGroundY: groundY
    }) || null;
    const api = {
      controller,
      binding,
      multiplayer,
      surfaceIndex: index,
      groundY,
      isActive: () => controller.isActive(),
      getPosition: () => controller.getPosition(),
      getPlayerPos: () => (controller.isActive() ? controller.getPosition() : camera.position),
      getYaw: () => controller.getYaw(),
      refreshLang: (lang) => binding.refreshOptions(lang || getLang()),
      update: (dt, elapsed) => {
        binding?.tickWatchdog?.(performance.now());
        controller.update(dt, elapsed, isSuspended());
        multiplayer?.update(dt, elapsed);
      }
    };
    RPG.WorldAvatar = api;
    RPG.Multiplayer = multiplayer;
    // Common handle used by game/world-view-options.js (presets & Hero Close-Up) in every world.
    RPG.WorldHero = {
      isActive: () => controller.isActive(),
      setPosition: (x, y, z, yaw) => controller.setPosition(x, y, z, yaw),
      closeUp: () => controller.closeUp(),
      setCameraDetached: (v) => controller.setCameraDetached(v),
      getPosition: () => controller.getPosition(),
      groundY,
      camera,
      controls
    };

    if (autoLoop) {
      let last = performance.now();
      let elapsed = 0;
      const tick = () => {
        global.requestAnimationFrame(tick);
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        elapsed += dt;
        api.update(dt, elapsed);
      };
      global.requestAnimationFrame(tick);
    } else if (multiplayer) {
      let last = performance.now();
      let elapsed = 0;
      const tickMp = () => {
        global.requestAnimationFrame(tickMp);
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        elapsed += dt;
        multiplayer.update(dt, elapsed);
      };
      global.requestAnimationFrame(tickMp);
    }

    if (index) {
      const sp = useResume ? [resume.x, resume.y, resume.z] : (Array.isArray(spawnPos) ? spawnPos : [spawnPos.x, spawnPos.y, spawnPos.z]);
      const startPos = controller.getPosition().clone();
      setTimeout(() => {
        index.build().then(() => {
          // The spawn / resume point may be on a bridge or an upper floor that only the index knows:
          // re-seat the character if the player has not moved yet.
          const p = controller.getPosition();
          if (!controller.isActive() || Math.hypot(p.x - startPos.x, p.z - startPos.z) > 0.5) return;
          const y = groundY(sp[0], sp[2], Number.isFinite(sp[1]) ? sp[1] : p.y);
          if (Math.abs(y - p.y) > 0.05) controller.setPosition(sp[0], y, sp[2], controller.getYaw());
        }).catch(() => {});
      }, 700);
    }
    return api;
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.WorldAvatarController = {
    createController,
    bindAvatarSelect,
    createSurfaceIndex,
    mountWorldAvatar
  };
})(window);
