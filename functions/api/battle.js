const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

function safeJsonParse(txt, fallback) {
  try {
    return txt ? JSON.parse(txt) : fallback;
  } catch {
    return fallback;
  }
}

function sanitizeRoomCode(v) {
  return String(v || 'wind-valley').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'wind-valley';
}

function sanitizePlayer(p, now) {
  return {
    playerId: String(p.playerId || '').trim().slice(0, 64),
    nickname: String(p.nickname || '风谷旅人').slice(0, 24),
    level: Math.max(1, Number(p.level) || 1),
    hp: Math.max(0, Number(p.hp) || 100),
    maxHp: Math.max(60, Number(p.maxHp) || 100),
    mp: Math.max(0, Number(p.mp) || 60),
    maxMp: Math.max(40, Number(p.maxMp) || 60),
    avatarId: String(p.avatarId || 'casual-girl').slice(0, 24),
    totalDmg: Math.max(0, Number(p.totalDmg) || 0),
    lastSeen: now
  };
}

function pruneParty(party, now) {
  const cutoff = now - 25000;
  return (Array.isArray(party) ? party : []).filter((m) => m && m.playerId && Number(m.lastSeen || 0) >= cutoff);
}

function upsertMember(party, incoming, now) {
  const clean = pruneParty(party, now);
  const idx = clean.findIndex((m) => m.playerId === incoming.playerId);
  if (idx >= 0) {
    const prevDmg = Number(clean[idx].totalDmg || 0);
    clean[idx] = {
      ...clean[idx],
      ...sanitizePlayer(incoming, now),
      totalDmg: Math.max(prevDmg, Number(incoming.totalDmg) || prevDmg)
    };
  } else {
    clean.push(sanitizePlayer(incoming, now));
  }
  return clean.slice(0, 8);
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const session = context.data && context.data.session;
  const action = String(body.action || 'poll');
  const roomCode = (session && session.roomCode) || sanitizeRoomCode(body.roomCode);
  const beastId = String(body.beastId || 'portal_warden').slice(0, 48);
  const instanceId = String(body.instanceId || 'boss_portal_warden').slice(0, 64);
  const reqBattleId = String(body.battleId || '').trim().slice(0, 64);
  const player = body.player || {};
  const playerId = (session && session.playerId) || String(player.playerId || body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);

  const now = Date.now();
  const activeCutoff = now - 30000;

  if (action === 'join_or_create') {
    let row = null;
    if (reqBattleId) {
      row = await env.DB.prepare('SELECT * FROM battle_rooms WHERE battle_id = ?').bind(reqBattleId).first();
    }
    if (!row) {
      row = await env.DB.prepare(
        "SELECT * FROM battle_rooms WHERE room_code = ? AND instance_id = ? AND status = 'active' AND updated_at >= ? ORDER BY updated_at DESC LIMIT 1"
      ).bind(roomCode, instanceId, activeCutoff).first();
    }

    if (!row) {
      const battleId = reqBattleId || `b_${roomCode}_${instanceId}_${now.toString(36)}`;
      const initialEnemies = Array.isArray(body.initialEnemies) ? body.initialEnemies : [];
      const party = [sanitizePlayer({ ...player, playerId }, now)];
      await env.DB.prepare(`
        INSERT INTO battle_rooms (
          battle_id, room_code, beast_id, instance_id, host_id, status,
          enemies_json, party_json, events_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, 'active', ?, ?, '[]', ?)
      `).bind(
        battleId,
        roomCode,
        beastId,
        instanceId,
        playerId,
        JSON.stringify(initialEnemies),
        JSON.stringify(party),
        now
      ).run();

      return jsonResponse({
        ok: true,
        battleId,
        roomCode,
        hostId: playerId,
        status: 'active',
        enemies: initialEnemies,
        party,
        events: []
      });
    }

    const enemies = safeJsonParse(row.enemies_json, []);
    const party = upsertMember(safeJsonParse(row.party_json, []), { ...player, playerId }, now);
    const events = safeJsonParse(row.events_json, []);
    await env.DB.prepare(
      'UPDATE battle_rooms SET party_json = ?, updated_at = ? WHERE battle_id = ?'
    ).bind(JSON.stringify(party), now, row.battle_id).run();

    return jsonResponse({
      ok: true,
      battleId: row.battle_id,
      roomCode: row.room_code,
      hostId: row.host_id,
      status: row.status,
      enemies,
      party,
      events
    });
  }

  if (!reqBattleId) {
    return jsonResponse({ error: 'Missing battleId' }, 400);
  }

  const row = await env.DB.prepare('SELECT * FROM battle_rooms WHERE battle_id = ?').bind(reqBattleId).first();
  if (!row) {
    return jsonResponse({ error: 'Battle room not found' }, 404);
  }

  let enemies = safeJsonParse(row.enemies_json, []);
  let party = safeJsonParse(row.party_json, []);
  let events = safeJsonParse(row.events_json, []);
  let status = row.status || 'active';

  if (action === 'leave') {
    party = pruneParty(party, now).filter((m) => m.playerId !== playerId);
    await env.DB.prepare(
      'UPDATE battle_rooms SET party_json = ?, updated_at = ? WHERE battle_id = ?'
    ).bind(JSON.stringify(party), now, row.battle_id).run();
    return jsonResponse({ ok: true, battleId: row.battle_id, status, enemies, party, events });
  }

  if (action === 'action') {
    const hits = Array.isArray(body.hits) ? body.hits : [];
    let dealtSum = 0;
    for (const h of hits) {
      const uid = String(h.uid || '');
      const dmg = Math.max(0, Math.round(Number(h.dmg) || 0));
      const target = enemies.find((e) => e.uid === uid);
      if (target && target.alive !== false && target.hp > 0 && dmg > 0) {
        const applied = Math.min(target.hp, dmg);
        target.hp = Math.max(0, target.hp - dmg);
        target.alive = target.hp > 0;
        dealtSum += applied;
      }
    }

    party = upsertMember(party, { ...player, playerId }, now);
    const member = party.find((m) => m.playerId === playerId);
    if (member && dealtSum > 0) {
      member.totalDmg = Math.max(0, Number(member.totalDmg || 0) + dealtSum);
    }

    if (dealtSum > 0 || body.skillName) {
      events.push({
        id: String(body.eventId || `ev_${now}_${Math.random().toString(36).slice(2, 7)}`),
        at: now,
        playerId,
        nickname: String(player.nickname || '同伴').slice(0, 24),
        skillName: String(body.skillName || '攻击').slice(0, 40),
        skillNameEn: String(body.skillNameEn || body.skillName || 'Attack').slice(0, 40),
        totalDmg: dealtSum,
        hits
      });
      if (events.length > 25) events = events.slice(-25);
    }

    if (enemies.length > 0 && enemies.every((e) => !e.alive || e.hp <= 0)) {
      status = 'victory';
    }

    await env.DB.prepare(
      'UPDATE battle_rooms SET status = ?, enemies_json = ?, party_json = ?, events_json = ?, updated_at = ? WHERE battle_id = ?'
    ).bind(
      status,
      JSON.stringify(enemies),
      JSON.stringify(party),
      JSON.stringify(events),
      now,
      row.battle_id
    ).run();

    return jsonResponse({
      ok: true,
      battleId: row.battle_id,
      roomCode: row.room_code,
      hostId: row.host_id,
      status,
      enemies,
      party,
      events
    });
  }

  // Default: poll
  party = upsertMember(party, { ...player, playerId }, now);
  await env.DB.prepare(
    'UPDATE battle_rooms SET party_json = ?, updated_at = ? WHERE battle_id = ?'
  ).bind(JSON.stringify(party), now, row.battle_id).run();

  return jsonResponse({
    ok: true,
    battleId: row.battle_id,
    roomCode: row.room_code,
    hostId: row.host_id,
    status,
    enemies,
    party,
    events
  });
}
