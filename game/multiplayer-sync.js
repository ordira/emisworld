(function (global) {
  'use strict';

  function create({ THREE, scene, getLocalPose, getPlayerMeta, onPeersUpdate, onBattlesUpdate }) {
    const group = new THREE.Group();
    group.name = 'MultiplayerPeersGroup';
    scene.add(group);

    const peers = new Map();
    let timer = null;
    let status = (typeof location !== 'undefined' && location.protocol === 'file:') ? 'offline-file' : 'standby';
    let lastError = null;
    let disposed = false;

    function createNameTag(name) {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'rgba(18, 34, 52, 0.78)';
      ctx.beginPath();
      ctx.roundRect(8, 8, 240, 48, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 232, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(name || '旅人').slice(0, 12), 128, 33);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.position.y = 2.95;
      sp.scale.set(2.8, 0.7, 1);
      return sp;
    }

    function createPeerAvatar(peerData) {
      const root = new THREE.Group();
      const cloakColor = peerData.color || 0x4ca6e8;

      const body = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 1.35, 12),
        new THREE.MeshStandardMaterial({ color: cloakColor, roughness: 0.65 })
      );
      body.position.y = 0.75;
      body.castShadow = true;
      root.add(body);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xfde2c8, roughness: 0.6 })
      );
      head.position.y = 1.65;
      head.castShadow = true;
      root.add(head);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 24),
        new THREE.MeshBasicMaterial({ color: 0x8ef0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      root.add(ring);

      const tag = createNameTag(peerData.nickname || '同伴');
      root.add(tag);

      group.add(root);
      return {
        root,
        tag,
        nickname: peerData.nickname || '同伴',
        targetPos: new THREE.Vector3(peerData.x || 0, peerData.y || 2, peerData.z || 0),
        targetYaw: peerData.yaw || 0
      };
    }

    async function poll() {
      if (disposed || status === 'offline-local' || status === 'offline-file') return;
      const meta = typeof getPlayerMeta === 'function' ? getPlayerMeta() : null;
      const pose = typeof getLocalPose === 'function' ? getLocalPose() : null;
      if (!meta || !pose) return;

      try {
        const res = await fetch('/api/presence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: meta.playerId,
            publicHandle: meta.publicHandle,
            nickname: meta.nickname,
            roomCode: meta.roomCode || 'wind-valley',
            x: Number(pose.x.toFixed(2)),
            y: Number(pose.y.toFixed(2)),
            z: Number(pose.z.toFixed(2)),
            yaw: Number((pose.yaw || 0).toFixed(2))
          })
        });
        if (!res.ok) {
          status = 'offline-local';
          stop();
          onPeersUpdate?.([], status);
          onBattlesUpdate?.([], status);
          return;
        }
        const data = await res.json();
        status = 'online';
        onBattlesUpdate?.(Array.isArray(data.activeBattles) ? data.activeBattles : [], status);
        const list = Array.isArray(data.peers) ? data.peers : [];
        const activeIds = new Set();

        for (const p of list) {
          const peerId = p.peerKey || p.playerId;
          if (!peerId || peerId === meta.playerId || peerId === meta.publicHandle) continue;
          activeIds.add(peerId);
          let entry = peers.get(peerId);
          if (!entry) {
            entry = createPeerAvatar(p);
            entry.root.position.set(p.x, p.y, p.z);
            peers.set(peerId, entry);
          }
          entry.targetPos.set(p.x, p.y, p.z);
          entry.targetYaw = p.yaw || 0;
          if (entry.nickname !== p.nickname) {
            entry.root.remove(entry.tag);
            entry.tag = createNameTag(p.nickname);
            entry.root.add(entry.tag);
            entry.nickname = p.nickname;
          }
        }

        for (const [id, entry] of peers.entries()) {
          if (!activeIds.has(id)) {
            group.remove(entry.root);
            peers.delete(id);
          }
        }

        onPeersUpdate?.(Array.from(peers.values()), status);
      } catch (err) {
        lastError = err;
        status = 'offline-local';
        stop();
        onPeersUpdate?.([], status);
        onBattlesUpdate?.([], status);
      }
    }

    function start() {
      if (status === 'offline-file' || status === 'offline-local') return;
      if (timer) return;
      poll();
      timer = setInterval(poll, 1800);
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function update(dt) {
      const lerpAlpha = Math.min(1, dt * 8);
      for (const entry of peers.values()) {
        entry.root.position.lerp(entry.targetPos, lerpAlpha);
        entry.root.rotation.y += (entry.targetYaw - entry.root.rotation.y) * lerpAlpha;
      }
    }

    function dispose() {
      disposed = true;
      stop();
    }

    start();

    return {
      group,
      update,
      dispose,
      getStatus: () => status,
      getPeerCount: () => peers.size,
      getLastError: () => lastError
    };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.MultiplayerSync = { create };
})(window);
