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

  const playerId = String(body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);

  const publicHandle = String(body.publicHandle || '').trim().slice(0, 24) || ('peer_' + playerId.slice(-8));
  const roomCode = String(body.roomCode || 'wind-valley').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'wind-valley';
  const nickname = String(body.nickname || '风谷旅人').slice(0, 24);
  const x = Number(body.x) || 42;
  const y = Number(body.y) || 3.65;
  const z = Number(body.z) || 18;
  const yaw = Number(body.yaw) || 0;
  const now = Date.now();
  const staleBefore = now - 20000;

  await env.DB.prepare(`
    INSERT INTO room_presence (player_id, public_handle, room_code, nickname, x, y, z, yaw, last_seen)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(player_id) DO UPDATE SET
      public_handle = excluded.public_handle,
      room_code = excluded.room_code,
      nickname = excluded.nickname,
      x = excluded.x,
      y = excluded.y,
      z = excluded.z,
      yaw = excluded.yaw,
      last_seen = excluded.last_seen
  `).bind(playerId, publicHandle, roomCode, nickname, x, y, z, yaw, now).run();

  await env.DB.prepare('DELETE FROM room_presence WHERE last_seen < ?').bind(staleBefore).run();

  // Child safety: return publicHandle as peerKey + nickname ONLY; never expose player_id or unique_id!
  const { results } = await env.DB.prepare(
    'SELECT COALESCE(public_handle, player_id) AS peerKey, nickname, x, y, z, yaw FROM room_presence WHERE room_code = ? AND last_seen >= ? AND player_id != ? LIMIT 24'
  ).bind(roomCode, staleBefore, playerId).all();

  let activeBattles = [];
  try {
    const bRes = await env.DB.prepare(
      "SELECT battle_id AS battleId, beast_id AS beastId, instance_id AS instanceId, host_id AS hostId, party_json AS partyJson, updated_at AS updatedAt FROM battle_rooms WHERE room_code = ? AND status = 'active' AND updated_at >= ? ORDER BY updated_at DESC LIMIT 8"
    ).bind(roomCode, staleBefore).all();
    activeBattles = (bRes.results || []).map((b) => {
      let party = [];
      try { party = JSON.parse(b.partyJson || '[]'); } catch {}
      const host = party.find((p) => p.playerId === b.hostId) || party[0];
      return {
        battleId: b.battleId,
        beastId: b.beastId,
        instanceId: b.instanceId,
        hostName: host ? host.nickname : '旅人',
        partyCount: party.length,
        updatedAt: b.updatedAt
      };
    });
  } catch {
    activeBattles = [];
  }

  return jsonResponse({
    ok: true,
    roomCode,
    peers: results || [],
    activeBattles
  });
}
