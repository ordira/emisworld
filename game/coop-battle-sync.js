(function (global) {
  'use strict';

  const STORAGE_KEY = 'ghibli_coop_active_battles_v1';
  const CHANNEL_NAME = 'ghibli_coop_battle_v1';
  const STALE_MS = 28000;

  function readLocalRooms() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const now = Date.now();
      const cleaned = {};
      for (const [k, room] of Object.entries(raw || {})) {
        if (room && Number(room.updatedAt || 0) >= now - STALE_MS && room.status === 'active') {
          cleaned[k] = room;
        }
      }
      return cleaned;
    } catch (_) {
      return {};
    }
  }

  function writeLocalRooms(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function listLocalActiveBattles(roomCode, worldId) {
    const rooms = readLocalRooms();
    const out = [];
    for (const r of Object.values(rooms)) {
      const rIsBoss = Boolean(r.isBoss || String(r.instanceId || '').toLowerCase().startsWith('boss_'));
      if (!rIsBoss) continue;
      if ((!roomCode || r.roomCode === roomCode) && (!worldId || !r.worldId || r.worldId === worldId)) {
        const party = Array.isArray(r.party) ? r.party : [];
        const host = party.find((p) => p.playerId === r.hostId) || party[0];
        out.push({
          battleId: r.battleId,
          beastId: r.beastId,
          instanceId: r.instanceId,
          worldId: r.worldId || 'ghibli-valley',
          battlePage: r.battlePage || 'battles/battle-ghibli.html',
          isBoss: true,
          isFriend: true,
          hostId: r.hostId,
          hostName: host ? host.nickname : (r.hostName || '旅人'),
          hostLevel: host ? (host.level || 1) : 1,
          partyCount: party.length,
          updatedAt: r.updatedAt
        });
      }
    }
    return out.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  function create({
    roomCode,
    beastId,
    instanceId,
    worldId,
    battlePage,
    isBoss,
    battleId: requestedBattleId,
    getPlayerSnapshot,
    getInitialEnemies,
    onSyncState
  }) {
    const cleanRoom = String(roomCode || 'wind-valley').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'wind-valley';
    const cleanWorld = String(worldId || 'ghibli-valley').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48) || 'ghibli-valley';
    const cleanBattlePage = /^battles\/battle-[a-z0-9-]+\.html$/i.test(String(battlePage || ''))
      ? String(battlePage).trim()
      : 'battles/battle-ghibli.html';
    const isBossFlag = Boolean(isBoss || String(instanceId || '').toLowerCase().startsWith('boss_'));
    const isFile = typeof location !== 'undefined' && location.protocol === 'file:';
    let mode = isFile ? 'local-coop' : 'connecting';
    let battleId = requestedBattleId || '';
    let disposed = false;
    let pollTimer = null;
    const seenEventIds = new Set();
    let bc = null;
    let resolveReady = null;
    const readyPromise = new Promise((res) => {
      resolveReady = res;
    });

    try {
      if (typeof BroadcastChannel === 'function') {
        bc = new BroadcastChannel(CHANNEL_NAME);
      }
    } catch (_) {}

    function emitSynced(room) {
      if (!room || disposed) return;
      const events = Array.isArray(room.events) ? room.events : [];
      const freshEvents = [];
      for (const ev of events) {
        if (ev && ev.id && !seenEventIds.has(ev.id)) {
          seenEventIds.add(ev.id);
          freshEvents.push(ev);
        }
      }
      onSyncState?.({
        mode,
        battleId: room.battleId || battleId,
        status: room.status || 'active',
        hostId: room.hostId,
        enemies: Array.isArray(room.enemies) ? room.enemies : [],
        party: Array.isArray(room.party) ? room.party : [],
        newEvents: freshEvents
      });
    }

    function upsertLocalMember(room, snap, now) {
      const party = (Array.isArray(room.party) ? room.party : []).filter(
        (m) => m && m.playerId && Number(m.lastSeen || 0) >= now - STALE_MS
      );
      const idx = party.findIndex((m) => m.playerId === snap.playerId);
      const entry = {
        playerId: snap.playerId,
        nickname: snap.nickname,
        level: snap.level,
        hp: snap.hp,
        maxHp: snap.maxHp,
        mp: snap.mp,
        maxMp: snap.maxMp,
        avatarId: snap.avatarId,
        totalDmg: idx >= 0 ? Math.max(Number(party[idx].totalDmg || 0), Number(snap.totalDmg || 0)) : (Number(snap.totalDmg) || 0),
        lastSeen: now
      };
      if (idx >= 0) party[idx] = entry;
      else party.push(entry);
      room.party = party;
    }

    function localJoinOrCreate() {
      mode = 'local-coop';
      const now = Date.now();
      const snap = getPlayerSnapshot();
      const rooms = readLocalRooms();
      let room = battleId && rooms[battleId] ? rooms[battleId] : null;
      if (!room) {
        for (const r of Object.values(rooms)) {
          if (r.roomCode === cleanRoom && r.instanceId === instanceId && r.status === 'active') {
            room = r;
            break;
          }
        }
      }
      if (!room) {
        battleId = battleId || `local_${cleanRoom}_${instanceId}_${now.toString(36)}`;
        room = {
          battleId,
          roomCode: cleanRoom,
          worldId: cleanWorld,
          battlePage: cleanBattlePage,
          isBoss: isBossFlag,
          beastId,
          instanceId,
          hostId: snap.playerId,
          hostName: snap.nickname,
          status: 'active',
          enemies: getInitialEnemies(),
          party: [],
          events: [],
          updatedAt: now
        };
      } else {
        battleId = room.battleId;
        if ((!Array.isArray(room.enemies) || room.enemies.length === 0)) {
          room.enemies = getInitialEnemies();
        }
      }
      upsertLocalMember(room, snap, now);
      room.updatedAt = now;
      rooms[battleId] = room;
      writeLocalRooms(rooms);
      bc?.postMessage({ type: 'room_update', battleId, room });
      emitSynced(room);
      if (resolveReady) {
        resolveReady(battleId);
        resolveReady = null;
      }
    }

    function localPoll() {
      if (disposed || mode !== 'local-coop' || !battleId) return;
      const now = Date.now();
      const snap = getPlayerSnapshot();
      const rooms = readLocalRooms();
      const room = rooms[battleId];
      if (!room) return;
      upsertLocalMember(room, snap, now);
      room.updatedAt = now;
      rooms[battleId] = room;
      writeLocalRooms(rooms);
      bc?.postMessage({ type: 'room_update', battleId, room });
      emitSynced(room);
    }

    const onEviction = () => {
      disposed = true;
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('emi:tab-superseded', onEviction);
      global.addEventListener('emi:session-replaced', onEviction);
    }

    async function apiCall(payload) {
      const res = await fetch('/api/battle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        if (res.status === 401) {
          const errData = await res.json().catch(() => null);
          if (errData && errData.error === 'SESSION_REPLACED') {
            onEviction();
            const PS = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
            if (PS && typeof PS.handleSessionReplacedRedirect === 'function') {
              PS.handleSessionReplacedRedirect('kicked');
            } else if (global.location) {
              global.location.href = '/?auth=kicked';
            }
          }
        }
        throw new Error(`HTTP_${res.status}`);
      }
      return res.json();
    }

    async function init() {
      if (isFile || typeof fetch !== 'function') {
        localJoinOrCreate();
        pollTimer = setInterval(localPoll, 1500);
        return;
      }
      try {
        const snap = getPlayerSnapshot();
        const data = await apiCall({
          action: 'join_or_create',
          roomCode: cleanRoom,
          worldId: cleanWorld,
          battlePage: cleanBattlePage,
          isBoss: isBossFlag,
          beastId,
          instanceId,
          battleId: battleId || undefined,
          player: snap,
          initialEnemies: getInitialEnemies()
        });
        if (!data || !data.ok) throw new Error('BAD_RESP');
        mode = 'online';
        battleId = data.battleId;
        if (resolveReady) {
          resolveReady(battleId);
          resolveReady = null;
        }
        emitSynced(data);
        pollTimer = setInterval(async () => {
          if (disposed || mode !== 'online' || !battleId) return;
          try {
            const pData = await apiCall({
              action: 'poll',
              roomCode: cleanRoom,
              battleId,
              player: getPlayerSnapshot()
            });
            if (pData && pData.ok) emitSynced(pData);
          } catch (_) {
            // Transient network hiccup; keep polling cleanly
          }
        }, 1600);
      } catch (_) {
        localJoinOrCreate();
        pollTimer = setInterval(localPoll, 1500);
      }
    }

    if (bc) {
      bc.onmessage = (ev) => {
        if (disposed || !ev.data || ev.data.type !== 'room_update') return;
        if (ev.data.battleId && ev.data.battleId === battleId && ev.data.room) {
          emitSynced(ev.data.room);
        }
      };
    }

    async function broadcastHit({ hits, skillName, skillNameEn, myHp, myMp, partyHealPct = 0 }) {
      const snap = getPlayerSnapshot();
      if (Number.isFinite(myHp)) snap.hp = myHp;
      if (Number.isFinite(myMp)) snap.mp = myMp;
      const cleanPartyHealPct = Math.max(0, Math.min(0.6, Number(partyHealPct) || 0));
      const eventId = `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      seenEventIds.add(eventId);

      if (mode === 'online' && battleId) {
        try {
          const data = await apiCall({
            action: 'action',
            roomCode: cleanRoom,
            battleId,
            player: snap,
            hits,
            skillName,
            skillNameEn,
            eventId,
            ...(cleanPartyHealPct > 0 ? { partyHealPct: cleanPartyHealPct } : {})
          });
          if (data && data.ok) emitSynced(data);
          return;
        } catch (_) {}
      }

      if (!battleId) return;
      const now = Date.now();
      const rooms = readLocalRooms();
      const room = rooms[battleId];
      if (!room) return;
      let dealtSum = 0;
      for (const h of hits || []) {
        const t = (room.enemies || []).find((e) => e.uid === h.uid);
        if (t && t.hp > 0 && h.dmg > 0) {
          dealtSum += Math.min(t.hp, Math.round(h.dmg));
          t.hp = Math.max(0, t.hp - Math.round(h.dmg));
          t.alive = t.hp > 0;
        }
      }
      upsertLocalMember(room, snap, now);
      const m = room.party.find((x) => x.playerId === snap.playerId);
      if (m && dealtSum > 0) m.totalDmg = (m.totalDmg || 0) + dealtSum;
      if (cleanPartyHealPct > 0) {
        for (const pm of room.party) {
          if (!pm || pm.playerId === snap.playerId || !(Number(pm.hp) > 0)) continue;
          const mMax = Math.max(60, Number(pm.maxHp) || 100);
          pm.hp = Math.min(mMax, Number(pm.hp) + Math.max(35, Math.round(mMax * cleanPartyHealPct)));
        }
      }
      room.events = room.events || [];
      room.events.push({
        id: eventId,
        at: now,
        playerId: snap.playerId,
        nickname: snap.nickname,
        skillName: skillName || '攻击',
        skillNameEn: skillNameEn || skillName || 'Attack',
        totalDmg: dealtSum,
        hits,
        ...(cleanPartyHealPct > 0 ? { partyHealPct: cleanPartyHealPct } : {})
      });
      if (room.events.length > 25) room.events = room.events.slice(-25);
      if (room.enemies && room.enemies.every((e) => !e.alive || e.hp <= 0)) {
        room.status = 'victory';
      }
      room.updatedAt = now;
      rooms[battleId] = room;
      writeLocalRooms(rooms);
      bc?.postMessage({ type: 'room_update', battleId, room });
      emitSynced(room);
    }

    async function leave() {
      disposed = true;
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('emi:tab-superseded', onEviction);
        global.removeEventListener('emi:session-replaced', onEviction);
      }
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      const snap = getPlayerSnapshot();
      if (mode === 'online' && battleId) {
        try {
          await apiCall({ action: 'leave', roomCode: cleanRoom, battleId, player: snap });
        } catch (_) {}
      } else if (battleId) {
        const rooms = readLocalRooms();
        const room = rooms[battleId];
        if (room) {
          room.party = (room.party || []).filter((m) => m.playerId !== snap.playerId);
          room.updatedAt = Date.now();
          if (room.party.length === 0) delete rooms[battleId];
          else rooms[battleId] = room;
          writeLocalRooms(rooms);
          bc?.postMessage({ type: 'room_update', battleId, room });
        }
      }
      try { bc?.close(); } catch (_) {}
    }

    function getInviteUrl(lang) {
      const originHref = typeof location !== 'undefined' ? location.href.split('?')[0] : 'battles/battle-ghibli.html';
      const qs = new URLSearchParams({
        beast: beastId,
        instance: instanceId,
        room: cleanRoom,
        lang: lang || 'en'
      });
      if (typeof location !== 'undefined' && location.search) {
        const curQs = new URLSearchParams(location.search);
        const ret = curQs.get('return');
        if (ret) qs.set('return', ret);
      }
      if (battleId) qs.set('battle', battleId);
      return `${originHref}?${qs.toString()}`;
    }

    init();

    return {
      getMode: () => mode,
      getBattleId: () => battleId,
      waitForBattleId: () => readyPromise,
      getInviteUrl,
      broadcastHit,
      leave
    };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.CoopBattleSync = {
    create,
    listLocalActiveBattles
  };
})(window);
