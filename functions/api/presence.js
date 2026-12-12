import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  getActiveRoom,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const VISUAL_EQUIP_SLOTS = ['weapon', 'top', 'pants', 'boots', 'flyer', 'accessory'];
const MAX_VISIBLE_PEERS = 12;
const MAX_VISIBLE_RADIUS_SQ = 80 * 80;

let schemaReadyPromise = null;
let schemaReadyDb = null;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

async function ensurePresenceSchema(db) {
  if (schemaReadyPromise && schemaReadyDb === db) {
    return schemaReadyPromise;
  }
  schemaReadyDb = db;
  schemaReadyPromise = (async () => {
    const info = await db.prepare('PRAGMA table_info(room_presence)').all();
    const rows = Array.isArray(info && info.results) ? info.results : [];
    if (rows.length === 0) {
      await db.prepare(`
        CREATE TABLE IF NOT EXISTS room_presence (
          player_id TEXT PRIMARY KEY,
          public_handle TEXT,
          room_code TEXT NOT NULL DEFAULT 'wind-valley',
          world_id TEXT NOT NULL DEFAULT 'ghibli-valley',
          nickname TEXT NOT NULL DEFAULT '风谷旅人',
          x REAL NOT NULL DEFAULT 42,
          y REAL NOT NULL DEFAULT 3.65,
          z REAL NOT NULL DEFAULT 18,
          yaw REAL NOT NULL DEFAULT 0,
          avatar_id TEXT NOT NULL DEFAULT 'casual-girl',
          equipped_json TEXT NOT NULL DEFAULT '{}',
          is_flying INTEGER NOT NULL DEFAULT 0,
          last_seen INTEGER NOT NULL
        )
      `).run();
    } else {
      const existingCols = new Set(rows.map((r) => String(r.name || '').toLowerCase()));
      const additions = [
        ['public_handle', 'ALTER TABLE room_presence ADD COLUMN public_handle TEXT'],
        ['world_id', "ALTER TABLE room_presence ADD COLUMN world_id TEXT NOT NULL DEFAULT 'ghibli-valley'"],
        ['avatar_id', "ALTER TABLE room_presence ADD COLUMN avatar_id TEXT NOT NULL DEFAULT 'casual-girl'"],
        ['equipped_json', "ALTER TABLE room_presence ADD COLUMN equipped_json TEXT NOT NULL DEFAULT '{}'"],
        ['is_flying', 'ALTER TABLE room_presence ADD COLUMN is_flying INTEGER NOT NULL DEFAULT 0']
      ];
      for (const [col, sql] of additions) {
        if (existingCols.has(col)) continue;
        try {
          await db.prepare(sql).run();
        } catch (err) {
          const msg = String(err && err.message ? err.message : err).toLowerCase();
          if (!msg.includes('duplicate column')) throw err;
        }
      }
    }
    await db.prepare(
      'CREATE INDEX IF NOT EXISTS idx_presence_room_world_seen ON room_presence (room_code, world_id, last_seen)'
    ).run();
  })().catch((err) => {
    if (schemaReadyDb === db) {
      schemaReadyPromise = null;
      schemaReadyDb = null;
    }
    throw err;
  });
  return schemaReadyPromise;
}

function sanitizeEquipped(raw) {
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

function parseEquippedJson(raw) {
  if (typeof raw !== 'string' || !raw) return {};
  try {
    return sanitizeEquipped(JSON.parse(raw));
  } catch {
    return {};
  }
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

  const sessionPlayerId = context.data && context.data.session && context.data.session.playerId;
  const sessionNickname = context.data && context.data.session && context.data.session.nickname;
  const playerId = String(sessionPlayerId || body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);

  await ensureRoomsSchema(env.DB);
  await ensurePresenceSchema(env.DB);

  const publicHandle = String(body.publicHandle || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24)
    || ('peer_' + playerId.slice(-8));
  const sessionRoomCode = context.data && context.data.session && context.data.session.roomCode;
  const roomCode = sessionRoomCode || sanitizeRoomCode(body.roomCode) || DEFAULT_ROOM_CODE;
  const activeRoom = await getActiveRoom(env.DB, roomCode);
  if (!activeRoom) {
    return jsonResponse({ ok: false, error: 'ROOM_CLOSED', message: '该房间已关闭 / This server room is closed.' }, 403);
  }
  const worldId = String(body.worldId || 'ghibli-valley').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48) || 'ghibli-valley';
  const nickname = String(body.nickname || sessionNickname || '风谷旅人').trim().slice(0, 24) || '风谷旅人';
  const avatarId = String(body.avatarId || 'casual-girl').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'casual-girl';
  const equippedJson = JSON.stringify(sanitizeEquipped(body.equipped));

  const numOrZero = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  const x = numOrZero(body.x);
  const y = numOrZero(body.y);
  const z = numOrZero(body.z);
  const yaw = numOrZero(body.yaw);
  const isFlying = body.isFlying ? 1 : 0;

  const now = Date.now();
  const staleBefore = now - 20000;

  await env.DB.prepare(`
    INSERT INTO room_presence (
      player_id, public_handle, room_code, world_id, nickname,
      x, y, z, yaw, avatar_id, equipped_json, is_flying, last_seen
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(player_id) DO UPDATE SET
      public_handle = excluded.public_handle,
      room_code = excluded.room_code,
      world_id = excluded.world_id,
      nickname = excluded.nickname,
      x = excluded.x,
      y = excluded.y,
      z = excluded.z,
      yaw = excluded.yaw,
      avatar_id = excluded.avatar_id,
      equipped_json = excluded.equipped_json,
      is_flying = excluded.is_flying,
      last_seen = excluded.last_seen
  `).bind(
    playerId,
    publicHandle,
    roomCode,
    worldId,
    nickname,
    x,
    y,
    z,
    yaw,
    avatarId,
    equippedJson,
    isFlying,
    now
  ).run();

  await env.DB.prepare('DELETE FROM room_presence WHERE last_seen < ?').bind(staleBefore).run();

  // Child safety: return publicHandle as peerKey + nickname ONLY; never expose player_id or unique_id!
  const { results } = await env.DB.prepare(
    `SELECT COALESCE(public_handle, player_id) AS peerKey,
            nickname,
            world_id AS worldId,
            x, y, z, yaw,
            avatar_id AS avatarId,
            equipped_json AS equippedJson,
            is_flying AS isFlying
     FROM room_presence
     WHERE room_code = ?
       AND world_id = ?
       AND last_seen >= ?
       AND player_id != ?
       AND ((x - ?) * (x - ?) + (y - ?) * (y - ?) + (z - ?) * (z - ?)) <= ?
     ORDER BY ((x - ?) * (x - ?) + (y - ?) * (y - ?) + (z - ?) * (z - ?)) ASC
     LIMIT ${MAX_VISIBLE_PEERS}`
  ).bind(
    roomCode,
    worldId,
    staleBefore,
    playerId,
    x, x, y, y, z, z,
    MAX_VISIBLE_RADIUS_SQ,
    x, x, y, y, z, z
  ).all();

  const peers = (results || []).map((row) => ({
    peerKey: row.peerKey,
    nickname: row.nickname || '同伴',
    worldId: row.worldId || worldId,
    x: Number(row.x) || 0,
    y: Number(row.y) || 0,
    z: Number(row.z) || 0,
    yaw: Number(row.yaw) || 0,
    avatarId: row.avatarId || 'casual-girl',
    equipped: parseEquippedJson(row.equippedJson),
    isFlying: Boolean(row.isFlying)
  }));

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
    worldId,
    peers,
    activeBattles
  });
}
