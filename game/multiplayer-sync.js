(function (global) {
  'use strict';

  const VISUAL_EQUIP_SLOTS = ['weapon', 'top', 'pants', 'boots', 'flyer', 'accessory'];
  const MOVING_POLL_MS = 2000;
  const IDLE_POLL_MS = 5000;
  const AUTH_RETRY_MS = 8000;
  const MAX_BACKOFF_MS = 20000;
  const MAX_STATIC_OFFLINE_FAILS = 3;
  const LOD_FULL_DIST_SQ = 28 * 28;
  const LOD_HIDE_DIST_SQ = 80 * 80;
  const MID_ANIM_INTERVAL = 0.1;

  function detectWorldId() {
    try {
      const nav = global.GHIBLI_RPG && global.GHIBLI_RPG.NAV;
      const navFile = nav && typeof nav.getCurrentWorldFile === 'function' ? nav.getCurrentWorldFile() : null;
      if (navFile) {
        const clean = String(navFile).replace(/\.html$/i, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
        if (clean && clean !== 'index') return clean;
      }
      const pathname = (global.location && global.location.pathname) || '';
      const seg = pathname.replace(/\/+$/, '').split('/').filter(Boolean).pop() || '';
      const stripped = seg.replace(/\.html$/i, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
      if (stripped && stripped !== 'index') return stripped;
    } catch (_) {}
    return 'ghibli-valley';
  }

  function normalizeEquipped(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    for (const slot of VISUAL_EQUIP_SLOTS) {
      const val = raw[slot];
      if (typeof val !== 'string') continue;
      const clean = val.trim();
      if (/^[a-zA-Z0-9_-]{1,48}$/.test(clean)) {
        out[slot] = clean;
      }
    }
    return out;
  }

  function equippedSignature(eq) {
    const norm = normalizeEquipped(eq);
    return VISUAL_EQUIP_SLOTS.map((k) => `${k}:${norm[k] || ''}`).join('|');
  }

  function markNoWalk(obj) {
    if (!obj) return;
    obj.userData = obj.userData || {};
    obj.userData.wacAvatar = true;
    obj.userData.noWalk = true;
    if (typeof obj.traverse === 'function') {
      obj.traverse((child) => {
        child.userData = child.userData || {};
        child.userData.wacAvatar = true;
        child.userData.noWalk = true;
      });
    }
  }

  function create({
    THREE,
    scene,
    getLocalPose,
    getPlayerMeta,
    worldId,
    store,
    onPeersUpdate,
    onBattlesUpdate
  }) {
    const resolvedWorldId = String(worldId || detectWorldId()).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48) || 'ghibli-valley';
    const group = new THREE.Group();
    group.name = 'MultiplayerPeersGroup';
    markNoWalk(group);
    scene.add(group);

    const peers = new Map();
    let timer = null;
    let storeDebounceTimer = null;
    let unsubscribeStore = null;
    let status = (typeof location !== 'undefined' && location.protocol === 'file:') ? 'offline-file' : 'standby';
    let lastError = null;
    let disposed = false;
    let inFlight = false;
    let consecutiveStaticFails = 0;
    let backoffMs = 3000;
    let internalElapsed = 0;
    let lastProfileSig = '';
    let lastSentPose = null;
    let idleStreak = 0;

    function disposeNameTag(sprite) {
      if (!sprite) return;
      if (sprite.parent) sprite.parent.remove(sprite);
      const mat = sprite.material;
      if (mat) {
        if (mat.map && typeof mat.map.dispose === 'function') mat.map.dispose();
        if (typeof mat.dispose === 'function') mat.dispose();
      }
    }

    function createNameTag(name) {
      const displayName = String(name || '同伴').trim().slice(0, 16) || '同伴';
      const canvas = document.createElement('canvas');
      canvas.width = 384;
      canvas.height = 84;
      const ctx = canvas.getContext('2d');

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(14, 28, 44, 0.82)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(10, 10, 364, 64, 32);
      } else {
        ctx.rect(10, 10, 364, 64);
      }
      ctx.fill();

      ctx.strokeStyle = 'rgba(148, 232, 255, 0.9)';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      let fontSize = 30;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      while (fontSize > 18) {
        ctx.font = `700 ${fontSize}px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif`;
        if (ctx.measureText(displayName).width <= 324) break;
        fontSize -= 2;
      }

      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(displayName, canvas.width / 2, canvas.height / 2 + 1);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: true,
        depthWrite: false
      }));
      sp.position.y = 2.45;
      sp.scale.set(2.65, 0.58, 1);
      markNoWalk(sp);
      return sp;
    }

    function createPlaceholderMesh(colorHex) {
      const holder = new THREE.Group();
      const matBody = new THREE.MeshStandardMaterial({
        color: colorHex || 0x4ca6e8,
        roughness: 0.65,
        transparent: true,
        opacity: 0.72
      });
      const matHead = new THREE.MeshStandardMaterial({
        color: 0xfde2c8,
        roughness: 0.6,
        transparent: true,
        opacity: 0.72
      });
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.25, 12), matBody);
      body.position.y = 0.7;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), matHead);
      head.position.y = 1.55;
      holder.add(body, head);
      markNoWalk(holder);
      holder.userData.__disposePlaceholder = () => {
        body.geometry.dispose();
        head.geometry.dispose();
        matBody.dispose();
        matHead.dispose();
      };
      return holder;
    }

    function disposePlaceholder(entry) {
      if (!entry || !entry.placeholder) return;
      if (entry.placeholder.parent) entry.placeholder.parent.remove(entry.placeholder);
      if (typeof entry.placeholder.userData.__disposePlaceholder === 'function') {
        entry.placeholder.userData.__disposePlaceholder();
      }
      entry.placeholder = null;
    }

    function disposePeerAvatar(entry) {
      if (!entry || !entry.avatar) return;
      if (entry.avatar.root && entry.avatar.root.parent) {
        entry.avatar.root.parent.remove(entry.avatar.root);
      }
      try {
        entry.avatar.dispose?.();
      } catch (_) {}
      entry.avatar = null;
      entry.equipCtrl = null;
    }

    function updateNameTagHeight(entry) {
      if (!entry || !entry.tag) return;
      if (!entry.avatar || !entry.avatar.root) {
        entry.tag.position.y = 2.45;
        return;
      }
      try {
        entry.avatarHolder.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(entry.avatar.root);
        if (Number.isFinite(box.max.y) && Number.isFinite(box.min.y)) {
          const holderWorldY = entry.root.position.y;
          const topY = box.max.y - holderWorldY;
          entry.tag.position.y = Math.min(3.6, Math.max(1.95, topY + 0.42));
          return;
        }
      } catch (_) {}
      entry.tag.position.y = 2.45;
    }

    function boostPeerAvatarMaterials(root) {
      if (!root) return;
      root.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = false;
        obj.receiveShadow = false;
      });
    }

    async function loadPeerHero(entry, avatarId) {
      if (!entry || disposed) return;
      const Loader = global.GHIBLI_RPG && global.GHIBLI_RPG.AvatarLoader;
      if (!Loader || typeof Loader.loadAvatar !== 'function') return;

      const seq = ++entry.loadSeq;
      let resolvedId = (!avatarId || avatarId === 'none') ? 'casual-girl' : String(avatarId);
      entry.loading = true;

      try {
        if (typeof Loader.initManifest === 'function') {
          await Loader.initManifest();
        }
        if (disposed || seq !== entry.loadSeq || !peers.has(entry.peerId)) return;

        if (typeof Loader.isValidAvatar === 'function' && !Loader.isValidAvatar(resolvedId)) {
          resolvedId = 'casual-girl';
        }
        const spec = Loader.AVATAR_CATALOG && Loader.AVATAR_CATALOG[resolvedId];
        const scale = (spec && spec.type === 'glb') ? 1.0 : 1.15;

        const inst = await Loader.loadAvatar(THREE, resolvedId, {
          scale,
          pose: 'idle',
          castShadow: false,
          receiveShadow: false
        });
        if (disposed || seq !== entry.loadSeq || !peers.has(entry.peerId)) {
          try { inst?.dispose?.(); } catch (_) {}
          return;
        }

        disposePlaceholder(entry);
        disposePeerAvatar(entry);

        entry.avatar = inst;
        entry.loadedAvatarId = resolvedId;
        inst.root.position.set(0, 0, 0);
        inst.root.rotation.set(0, 0, 0);

        const EQUIP = global.GHIBLI_EQUIP;
        if (EQUIP && typeof EQUIP.applyToAvatar === 'function') {
          entry.equipCtrl = EQUIP.applyToAvatar(THREE, inst, entry.equipped);
        }
        boostPeerAvatarMaterials(inst.root);
        markNoWalk(inst.root);
        entry.avatarHolder.add(inst.root);
        updateNameTagHeight(entry);
      } catch (err) {
        console.warn('[MultiplayerSync] loadPeerHero failed:', err);
      } finally {
        if (seq === entry.loadSeq) entry.loading = false;
      }
    }

    // Remote peers sync/render ONLY their own avatar (avatarId + equipped) and nickname,
    // never local story companions such as Zero-7 or Xiao Kui.
    function createPeerEntry(peerId, peerData) {
      const root = new THREE.Group();
      root.name = 'MultiplayerPeer_' + String(peerId).slice(0, 24);

      const avatarHolder = new THREE.Group();
      root.add(avatarHolder);

      const placeholder = createPlaceholderMesh(peerData.color);
      avatarHolder.add(placeholder);

      const shadowDiscGeo = new THREE.CircleGeometry(0.55, 20);
      const shadowDiscMat = new THREE.MeshBasicMaterial({
        color: 0x0a1624,
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      });
      const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.02;
      root.add(shadowDisc);

      const ringGeo = new THREE.RingGeometry(0.52, 0.68, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x8ef0ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      root.add(ring);

      const nickname = String(peerData.nickname || '同伴');
      const tag = createNameTag(nickname);
      root.add(tag);

      markNoWalk(root);
      group.add(root);

      const initX = Number(peerData.x) || 0;
      const initY = Number(peerData.y) || 0;
      const initZ = Number(peerData.z) || 0;
      const initYaw = Number(peerData.yaw) || 0;
      root.position.set(initX, initY, initZ);
      root.rotation.y = initYaw;

      const eq = normalizeEquipped(peerData.equipped);
      const entry = {
        peerId,
        root,
        avatarHolder,
        placeholder,
        shadowDisc,
        ring,
        tag,
        nickname,
        avatarId: String(peerData.avatarId || 'casual-girl'),
        loadedAvatarId: '',
        equipped: eq,
        equipSig: equippedSignature(eq),
        isFlying: Boolean(peerData.isFlying),
        avatar: null,
        equipCtrl: null,
        loading: false,
        loadSeq: 0,
        targetPos: new THREE.Vector3(initX, initY, initZ),
        targetYaw: initYaw,
        smoothSpeed: 0,
        lodAnimAccum: 0
      };

      return entry;
    }

    function removePeerEntry(peerId, entry) {
      entry.loadSeq += 1;
      disposePlaceholder(entry);
      disposePeerAvatar(entry);
      disposeNameTag(entry.tag);
      if (entry.shadowDisc) {
        if (entry.shadowDisc.geometry) entry.shadowDisc.geometry.dispose();
        if (entry.shadowDisc.material) entry.shadowDisc.material.dispose();
      }
      if (entry.ring) {
        if (entry.ring.geometry) entry.ring.geometry.dispose();
        if (entry.ring.material) entry.ring.material.dispose();
      }
      if (entry.root && entry.root.parent) {
        entry.root.parent.remove(entry.root);
      }
      peers.delete(peerId);
    }

    function scheduleNext(delayMs) {
      if (disposed || status === 'offline-file' || status === 'offline-local') return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        poll();
      }, delayMs);
    }

    function readMetaAndPose() {
      const metaRaw = typeof getPlayerMeta === 'function' ? getPlayerMeta() : null;
      if (!metaRaw || !metaRaw.playerId) return null;
      const poseRaw = typeof getLocalPose === 'function' ? getLocalPose() : null;
      if (!poseRaw) return null;

      const st = (store && typeof store.getState === 'function') ? store.getState() : null;
      const avatarId = String(metaRaw.avatarId || (st && st.avatarId) || 'casual-girl');
      const equipped = normalizeEquipped(metaRaw.equipped !== undefined ? metaRaw.equipped : (st && st.equipped));
      const publicHandle = metaRaw.publicHandle || (st && st.publicHandle) || '';
      const isFlying = Boolean(metaRaw.isFlying !== undefined ? metaRaw.isFlying : poseRaw.isFlying);

      return {
        meta: {
          playerId: metaRaw.playerId,
          publicHandle,
          nickname: metaRaw.nickname || (st && st.nickname) || '风谷旅人',
          roomCode: metaRaw.roomCode || (st && st.roomCode) || 'wind-valley',
          worldId: resolvedWorldId,
          avatarId,
          equipped,
          isFlying
        },
        pose: poseRaw
      };
    }

    async function poll() {
      if (disposed || status === 'offline-local' || status === 'offline-file' || inFlight) return;
      if (store && typeof store.isTabSuperseded === 'function' && store.isTabSuperseded()) {
        stop();
        return;
      }
      const snapshot = readMetaAndPose();
      if (!snapshot) {
        scheduleNext(MOVING_POLL_MS);
        return;
      }

      const { meta, pose } = snapshot;
      const sentX = Number((Number(pose.x) || 0).toFixed(2));
      const sentY = Number((Number(pose.y) || 0).toFixed(2));
      const sentZ = Number((Number(pose.z) || 0).toFixed(2));
      const sentYaw = Number((Number(pose.yaw) || 0).toFixed(2));
      const sentSig = `${meta.avatarId}|${meta.nickname}|${meta.roomCode}|${meta.worldId}|${meta.isFlying ? 1 : 0}|${equippedSignature(meta.equipped)}`;
      inFlight = true;

      try {
        const res = await fetch('/api/presence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: meta.playerId,
            publicHandle: meta.publicHandle,
            nickname: meta.nickname,
            roomCode: meta.roomCode,
            worldId: meta.worldId,
            avatarId: meta.avatarId,
            equipped: meta.equipped,
            isFlying: meta.isFlying,
            x: sentX,
            y: sentY,
            z: sentZ,
            yaw: sentYaw
          })
        });

        if (disposed) return;

        if (res.status === 401 || res.status === 403) {
          const errData = await res.json().catch(() => null);
          if (res.status === 401 && errData && errData.error === 'SESSION_REPLACED') {
            stop();
            if (store && typeof store.handleSessionReplacedRedirect === 'function') {
              store.handleSessionReplacedRedirect('kicked');
            } else if (global.location) {
              global.location.href = '/?auth=kicked';
            }
            return;
          }
          if (res.status === 401 && errData && errData.error === 'SESSION_EXPIRED') {
            stop();
            if (store && typeof store.handleSessionExpiredRedirect === 'function') {
              store.handleSessionExpiredRedirect();
            } else if (global.location) {
              global.location.href = '/?auth=expired';
            }
            return;
          }
          if (res.status === 403 && errData && errData.error === 'ANTI_ADDICTION_COOLDOWN') {
            stop();
            if (store && typeof store.handleAntiAddictionRedirect === 'function') {
              store.handleAntiAddictionRedirect(errData.cooldownUntil);
            }
            return;
          }
          status = 'auth-required';
          onPeersUpdate?.([], status);
          onBattlesUpdate?.([], status);
          scheduleNext(AUTH_RETRY_MS);
          return;
        }

        if (res.status === 404 || res.status === 503) {
          consecutiveStaticFails += 1;
          if (consecutiveStaticFails >= MAX_STATIC_OFFLINE_FAILS) {
            status = 'offline-local';
            stop();
            onPeersUpdate?.([], status);
            onBattlesUpdate?.([], status);
            return;
          }
          scheduleNext(backoffMs);
          backoffMs = Math.min(MAX_BACKOFF_MS, backoffMs * 2);
          return;
        }

        if (!res.ok) {
          scheduleNext(backoffMs);
          backoffMs = Math.min(MAX_BACKOFF_MS, backoffMs * 2);
          return;
        }

        const data = await res.json();
        if (disposed) return;

        consecutiveStaticFails = 0;
        backoffMs = 3000;
        status = 'online';

        const nextBattles = Array.isArray(data.activeBattles) ? data.activeBattles : [];
        const nextInvites = Array.isArray(data.pendingBattleInvites) ? data.pendingBattleInvites : [];
        onBattlesUpdate?.(nextBattles, status);
        global.GHIBLI_RPG?.CoopInviteUI?.onPresencePayload?.({
          worldId: resolvedWorldId,
          activeBattles: nextBattles,
          pendingBattleInvites: nextInvites
        });
        const list = Array.isArray(data.peers) ? data.peers : [];
        const activeIds = new Set();

        for (const p of list) {
          const peerId = p && (p.peerKey || p.playerId);
          if (!peerId || peerId === meta.playerId || peerId === meta.publicHandle) continue;
          activeIds.add(peerId);

          const nextAvatarId = String(p.avatarId || 'casual-girl');
          const nextEquip = normalizeEquipped(p.equipped);
          const nextEquipSig = equippedSignature(nextEquip);
          const nextNick = String(p.nickname || '同伴');
          const px = Number(p.x) || 0;
          const py = Number(p.y) || 0;
          const pz = Number(p.z) || 0;
          const pyaw = Number(p.yaw) || 0;

          let entry = peers.get(peerId);
          if (!entry) {
            entry = createPeerEntry(peerId, p);
            peers.set(peerId, entry);
            loadPeerHero(entry, entry.avatarId);
          } else {
            entry.targetPos.set(px, py, pz);
            entry.targetYaw = pyaw;
            entry.isFlying = Boolean(p.isFlying);

            if (entry.nickname !== nextNick) {
              disposeNameTag(entry.tag);
              entry.tag = createNameTag(nextNick);
              entry.root.add(entry.tag);
              entry.nickname = nextNick;
              updateNameTagHeight(entry);
            }

            if (entry.avatarId !== nextAvatarId) {
              entry.avatarId = nextAvatarId;
              entry.equipped = nextEquip;
              entry.equipSig = nextEquipSig;
              loadPeerHero(entry, nextAvatarId);
            } else if (!entry.avatar && !entry.loading) {
              entry.equipped = nextEquip;
              entry.equipSig = nextEquipSig;
              loadPeerHero(entry, entry.avatarId);
            } else if (entry.equipSig !== nextEquipSig) {
              entry.equipped = nextEquip;
              entry.equipSig = nextEquipSig;
              if (entry.avatar) {
                const EQUIP = global.GHIBLI_EQUIP;
                if (EQUIP && typeof EQUIP.applyToAvatar === 'function') {
                  entry.equipCtrl = EQUIP.applyToAvatar(THREE, entry.avatar, entry.equipped);
                  boostPeerAvatarMaterials(entry.avatar.root);
                  markNoWalk(entry.avatar.root);
                  updateNameTagHeight(entry);
                }
              }
            }
          }
        }

        for (const [id, entry] of peers.entries()) {
          if (!activeIds.has(id)) {
            removePeerEntry(id, entry);
          }
        }

        if (lastSentPose && sentSig === lastSentPose.sig) {
          const moved = Math.hypot(sentX - lastSentPose.x, sentY - lastSentPose.y, sentZ - lastSentPose.z);
          const yawDiff = Math.abs(Math.atan2(Math.sin(sentYaw - lastSentPose.yaw), Math.cos(sentYaw - lastSentPose.yaw)));
          if (moved < 0.15 && yawDiff < 0.08) {
            idleStreak += 1;
          } else {
            idleStreak = 0;
          }
        } else {
          idleStreak = 0;
        }
        lastSentPose = { x: sentX, y: sentY, z: sentZ, yaw: sentYaw, sig: sentSig };

        onPeersUpdate?.(Array.from(peers.values()), status);
        scheduleNext(idleStreak >= 3 ? IDLE_POLL_MS : MOVING_POLL_MS);
      } catch (err) {
        lastError = err;
        if (!disposed) {
          scheduleNext(backoffMs);
          backoffMs = Math.min(MAX_BACKOFF_MS, backoffMs * 2);
        }
      } finally {
        inFlight = false;
      }
    }

    function triggerImmediateSync(delayMs = 300) {
      if (disposed || status === 'offline-file' || status === 'offline-local') return;
      if (storeDebounceTimer) clearTimeout(storeDebounceTimer);
      storeDebounceTimer = setTimeout(() => {
        storeDebounceTimer = null;
        if (!inFlight) poll();
      }, delayMs);
    }

    if (store && typeof store.subscribe === 'function') {
      const computeProfileSig = (st) => {
        if (!st) return '';
        return `${st.avatarId || ''}|${st.nickname || ''}|${st.roomCode || ''}|${equippedSignature(st.equipped)}`;
      };
      lastProfileSig = computeProfileSig(store.getState?.());
      unsubscribeStore = store.subscribe((nextSt) => {
        const sig = computeProfileSig(nextSt);
        if (sig && sig !== lastProfileSig) {
          lastProfileSig = sig;
          triggerImmediateSync();
        }
      });
    }

    function start() {
      if (status === 'offline-file' || status === 'offline-local') return;
      if (timer || inFlight) return;
      poll();
    }

    function stop() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (storeDebounceTimer) {
        clearTimeout(storeDebounceTimer);
        storeDebounceTimer = null;
      }
    }

    function update(dt, elapsed) {
      const dTime = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));
      internalElapsed += dTime;
      const t = Number.isFinite(elapsed) ? elapsed : internalElapsed;
      const lerpAlpha = Math.min(1, dTime * 8);
      const lp = typeof getLocalPose === 'function' ? getLocalPose() : null;

      if (idleStreak >= 3 && !inFlight && lp && lastSentPose) {
        const movedFromSent = Math.hypot(
          (Number(lp.x) || 0) - lastSentPose.x,
          (Number(lp.y) || 0) - lastSentPose.y,
          (Number(lp.z) || 0) - lastSentPose.z
        );
        if (movedFromSent > 0.35) {
          idleStreak = 0;
          triggerImmediateSync(250);
        }
      }

      const lpx = lp ? (Number(lp.x) || 0) : 0;
      const lpy = lp ? (Number(lp.y) || 0) : 0;
      const lpz = lp ? (Number(lp.z) || 0) : 0;

      for (const entry of peers.values()) {
        let distSq = 0;
        if (lp) {
          const dx = entry.root.position.x - lpx;
          const dy = entry.root.position.y - lpy;
          const dz = entry.root.position.z - lpz;
          distSq = dx * dx + dy * dy + dz * dz;
          if (distSq > LOD_HIDE_DIST_SQ) {
            entry.root.visible = false;
            continue;
          }
        }
        entry.root.visible = true;

        const prevX = entry.root.position.x;
        const prevZ = entry.root.position.z;
        const dist = entry.root.position.distanceTo(entry.targetPos);

        if (dist > 25) {
          entry.root.position.copy(entry.targetPos);
          entry.root.rotation.y = entry.targetYaw;
          entry.smoothSpeed = 0;
        } else {
          entry.root.position.lerp(entry.targetPos, lerpAlpha);
          const diff = entry.targetYaw - entry.root.rotation.y;
          const wrappedDiff = Math.atan2(Math.sin(diff), Math.cos(diff));
          entry.root.rotation.y += wrappedDiff * lerpAlpha;

          const movedXZ = Math.hypot(entry.root.position.x - prevX, entry.root.position.z - prevZ);
          const instSpeed = movedXZ / dTime;
          entry.smoothSpeed += (instSpeed - entry.smoothSpeed) * Math.min(1, dTime * 10);
        }

        let animDt = dTime;
        if (lp && distSq > LOD_FULL_DIST_SQ) {
          entry.lodAnimAccum += dTime;
          if (entry.lodAnimAccum < MID_ANIM_INTERVAL) continue;
          animDt = entry.lodAnimAccum;
          entry.lodAnimAccum = 0;
        } else {
          entry.lodAnimAccum = 0;
        }

        if (entry.avatar && typeof entry.avatar.update === 'function') {
          const isFlying = Boolean(entry.isFlying);
          const isRunning = !isFlying && entry.smoothSpeed > 4.6;
          const isMoving = !isFlying && !isRunning && entry.smoothSpeed > 0.25;
          entry.avatar.update(animDt, t, {
            isMoving,
            isRunning,
            isFlying,
            speedFactor: isRunning ? 1.2 : 1.0
          });
        }
        if (entry.equipCtrl && typeof entry.equipCtrl.update === 'function') {
          entry.equipCtrl.update(animDt, t, Boolean(entry.isFlying));
        }
      }
    }

    const onEviction = () => {
      stop();
    };
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('emi:tab-superseded', onEviction);
      global.addEventListener('emi:session-replaced', onEviction);
    }

    function dispose() {
      disposed = true;
      stop();
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('emi:tab-superseded', onEviction);
        global.removeEventListener('emi:session-replaced', onEviction);
      }
      if (unsubscribeStore) {
        try { unsubscribeStore(); } catch (_) {}
        unsubscribeStore = null;
      }
      for (const [id, entry] of Array.from(peers.entries())) {
        removePeerEntry(id, entry);
      }
      if (group.parent) {
        group.parent.remove(group);
      }
    }

    start();

    return {
      group,
      update,
      dispose,
      refreshNow: triggerImmediateSync,
      getWorldId: () => resolvedWorldId,
      getStatus: () => status,
      getPeerCount: () => peers.size,
      getLastError: () => lastError
    };
  }

  function mountForWorld({
    THREE,
    scene,
    camera,
    controller,
    store,
    worldId,
    getGroundY,
    onBattlesUpdate,
    onPeersUpdate
  }) {
    if (!THREE || !scene || !camera) return null;
    const Store = store || (global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore);
    const dirVec = new THREE.Vector3();

    return create({
      THREE,
      scene,
      worldId: worldId || detectWorldId(),
      store: Store,
      onBattlesUpdate,
      onPeersUpdate,
      getPlayerMeta: () => {
        const st = Store && typeof Store.getState === 'function' ? Store.getState() : null;
        if (!st || !st.playerId) return null;
        return {
          playerId: st.playerId,
          publicHandle: st.publicHandle,
          nickname: st.nickname,
          roomCode: st.roomCode || 'wind-valley',
          avatarId: st.avatarId || 'casual-girl',
          equipped: st.equipped || {},
          isFlying: Boolean(controller && typeof controller.isFlying === 'function' && controller.isFlying())
        };
      },
      getLocalPose: () => {
        if (controller && typeof controller.isActive === 'function' && controller.isActive()) {
          const p = controller.getPosition();
          return {
            x: p.x,
            y: p.y,
            z: p.z,
            yaw: typeof controller.getYaw === 'function' ? controller.getYaw() : 0,
            isFlying: Boolean(typeof controller.isFlying === 'function' && controller.isFlying())
          };
        }
        camera.getWorldDirection(dirVec);
        let y = Math.max(0, camera.position.y - 1.8);
        if (typeof getGroundY === 'function') {
          try {
            const gY = Number(getGroundY(camera.position.x, camera.position.z, camera.position.y));
            if (Number.isFinite(gY)) y = gY;
          } catch (_) {}
        }
        return {
          x: camera.position.x,
          y,
          z: camera.position.z,
          yaw: Math.atan2(dirVec.x, dirVec.z),
          isFlying: false
        };
      }
    });
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.MultiplayerSync = {
    create,
    mountForWorld,
    detectWorldId
  };
})(window);
