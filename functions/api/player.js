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

function genUniqueId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `AMY-${seg()}-${seg()}`;
}

function genPublicHandle() {
  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  return 'h_' + Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  const url = new URL(request.url);
  const sessionPlayerId = context.data && context.data.session && context.data.session.playerId;
  const playerId = sessionPlayerId || (url.searchParams.get('id') || '').trim();
  if (!playerId) return jsonResponse({ error: 'Missing player id' }, 400);

  const row = await env.DB.prepare('SELECT * FROM players WHERE player_id = ?').bind(playerId).first();
  if (!row) return jsonResponse({ player: null });

  return jsonResponse({
    player: {
      playerId: row.player_id,
      uniqueId: row.unique_id || undefined,
      publicHandle: row.public_handle || undefined,
      nickname: row.nickname,
      roomCode: row.room_code,
      level: row.level,
      xp: row.xp,
      hp: row.hp,
      maxHp: row.max_hp,
      mp: row.mp,
      maxMp: row.max_mp,
      gold: row.gold,
      inventory: JSON.parse(row.inventory_json || '{}'),
      clues: JSON.parse(row.clues_json || '[]'),
      completedNpcs: JSON.parse(row.completed_npcs_json || '{}'),
      defeatedBeasts: JSON.parse(row.defeated_beasts_json || '{}'),
      battleStats: JSON.parse(row.battle_stats_json || '{}'),
      backyard: JSON.parse(row.backyard_json || '{}'),
      cottage: JSON.parse(row.cottage_json || '{}'),
      updatedAt: row.updated_at
    }
  });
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

  const sessionPlayerId = context.data && context.data.session && context.data.session.playerId;
  const playerId = sessionPlayerId || String(body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);

  const nickname = String(body.nickname || '风谷旅人').trim().slice(0, 16) || '风谷旅人';
  const nicknameLower = nickname.toLowerCase();
  const roomCode = String(body.roomCode || 'wind-valley').slice(0, 24);
  const now = Date.now();

  // Enforce global nickname uniqueness across players & player_accounts
  const dup = await env.DB.prepare(
    'SELECT player_id FROM players WHERE nickname_lower = ? AND player_id != ? LIMIT 1'
  ).bind(nicknameLower, playerId).first();
  const dupAcc = await env.DB.prepare(
    'SELECT player_id FROM player_accounts WHERE nickname_lower = ? AND player_id != ? LIMIT 1'
  ).bind(nicknameLower, playerId).first();
  if (dup || dupAcc) {
    return jsonResponse({ ok: false, error: 'NICKNAME_TAKEN', message: '这个昵称已被其他玩家使用，请换一个！' }, 409);
  }

  const existing = await env.DB.prepare(
    'SELECT unique_id, public_handle FROM players WHERE player_id = ?'
  ).bind(playerId).first();
  const uniqueId = (existing && existing.unique_id) || String(body.uniqueId || genUniqueId()).toUpperCase().slice(0, 24);
  const publicHandle = (existing && existing.public_handle) || String(body.publicHandle || genPublicHandle()).slice(0, 24);

  await env.DB.prepare(`
    INSERT INTO players (
      player_id, unique_id, public_handle, nickname, nickname_lower, room_code, level, xp, hp, max_hp, mp, max_mp, gold,
      inventory_json, clues_json, completed_npcs_json, defeated_beasts_json, battle_stats_json, backyard_json, cottage_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(player_id) DO UPDATE SET
      unique_id = COALESCE(players.unique_id, excluded.unique_id),
      public_handle = COALESCE(players.public_handle, excluded.public_handle),
      nickname = excluded.nickname,
      nickname_lower = excluded.nickname_lower,
      room_code = excluded.room_code,
      level = excluded.level,
      xp = excluded.xp,
      hp = excluded.hp,
      max_hp = excluded.max_hp,
      mp = excluded.mp,
      max_mp = excluded.max_mp,
      gold = excluded.gold,
      inventory_json = excluded.inventory_json,
      clues_json = excluded.clues_json,
      completed_npcs_json = excluded.completed_npcs_json,
      defeated_beasts_json = excluded.defeated_beasts_json,
      battle_stats_json = excluded.battle_stats_json,
      backyard_json = excluded.backyard_json,
      cottage_json = excluded.cottage_json,
      updated_at = excluded.updated_at
  `).bind(
    playerId,
    uniqueId,
    publicHandle,
    nickname,
    nicknameLower,
    roomCode,
    Number(body.level) || 1,
    Number(body.xp) || 0,
    Number(body.hp) || 100,
    Number(body.maxHp) || 100,
    Number(body.mp) || 60,
    Number(body.maxMp) || 60,
    Number(body.gold) || 0,
    JSON.stringify(body.inventory || {}),
    JSON.stringify(body.clues || []),
    JSON.stringify(body.completedNpcs || {}),
    JSON.stringify(body.defeatedBeasts || {}),
    JSON.stringify(body.battleStats || {}),
    JSON.stringify(body.backyard || {}),
    JSON.stringify(body.cottage || {}),
    Number(body.updatedAt) || now
  ).run();

  await env.DB.prepare(
    'UPDATE player_accounts SET nickname = ?, nickname_lower = ? WHERE player_id = ?'
  ).bind(nickname, nicknameLower, playerId).run();

  return jsonResponse({ ok: true, uniqueId, publicHandle, updatedAt: now });
}
