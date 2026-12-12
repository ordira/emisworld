const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  const url = new URL(request.url);
  const sessionPlayerId = context.data && context.data.session && context.data.session.playerId;
  const playerId = sessionPlayerId || (url.searchParams.get('id') || '').trim();
  if (!playerId) return jsonResponse({ error: 'Missing player id' }, 400);

  // NEVER select unique_id! Only public_handle, nickname, level, cottage_json.
  const { results } = await env.DB.prepare(`
    SELECT p.public_handle AS publicHandle, p.nickname, p.level, p.cottage_json AS cottageJson, f.created_at AS addedAt
    FROM friendships f
    JOIN players p ON p.player_id = f.friend_player_id
    WHERE f.owner_player_id = ?
    ORDER BY f.created_at DESC
  `).bind(playerId).all();

  const friends = (results || []).map((r) => {
    let cot = {};
    try { cot = JSON.parse(r.cottageJson || '{}'); } catch {}
    return {
      publicHandle: r.publicHandle,
      nickname: r.nickname,
      level: r.level || 1,
      houseId: cot.activeHouseId || null,
      likes: Number(cot.likesReceived) || 0,
      addedAt: r.addedAt
    };
  });
  return jsonResponse({ ok: true, friends });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const action = String(body.action || '');
  const sessionPlayerId = context.data && context.data.session && context.data.session.playerId;
  const playerId = sessionPlayerId || String(body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);

  if (action === 'lookup' || action === 'add') {
    const code = String(body.uniqueId || '').trim().toUpperCase().slice(0, 24);
    if (!code) return jsonResponse({ ok: false, error: 'Missing uniqueId' }, 400);
    let roomCode = context.data && context.data.session && context.data.session.roomCode;
    if (!roomCode) {
      const selfRow = await env.DB.prepare('SELECT room_code FROM players WHERE player_id = ? LIMIT 1').bind(playerId).first();
      roomCode = (selfRow && selfRow.room_code) || 'wind-valley';
    }
    const target = await env.DB.prepare(
      'SELECT player_id, public_handle, nickname, level, cottage_json FROM players WHERE unique_id = ? AND room_code = ? LIMIT 1'
    ).bind(code, roomCode).first();
    if (!target) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
    if (target.player_id === playerId) return jsonResponse({ ok: false, error: 'CANNOT_ADD_SELF' }, 400);

    let cot = {};
    try { cot = JSON.parse(target.cottage_json || '{}'); } catch {}
    const profile = {
      publicHandle: target.public_handle,
      nickname: target.nickname,
      level: target.level || 1,
      houseId: cot.activeHouseId || null
    };

    if (action === 'lookup') {
      const existing = await env.DB.prepare(
        'SELECT 1 FROM friendships WHERE owner_player_id = ? AND friend_player_id = ? LIMIT 1'
      ).bind(playerId, target.player_id).first();
      return jsonResponse({ ok: true, profile, alreadyFriend: Boolean(existing) });
    }

    const now = Date.now();
    await env.DB.prepare(
      'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
    ).bind(playerId, target.player_id, now).run();
    await env.DB.prepare(
      'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
    ).bind(target.player_id, playerId, now).run();
    return jsonResponse({ ok: true, friend: { ...profile, addedAt: now } });
  }

  if (action === 'remove') {
    const targetHandle = String(body.publicHandle || '').trim();
    if (!targetHandle) return jsonResponse({ ok: false, error: 'Missing publicHandle' }, 400);
    const target = await env.DB.prepare('SELECT player_id FROM players WHERE public_handle = ? LIMIT 1').bind(targetHandle).first();
    if (target) {
      await env.DB.prepare('DELETE FROM friendships WHERE owner_player_id = ? AND friend_player_id = ?').bind(playerId, target.player_id).run();
    }
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
}
