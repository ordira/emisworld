import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';
import {
  ensureSocialChatSchema,
  isMutualFriend
} from '../../cloudflare/social-chat-lib.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const HOUR_MS = 60 * 60 * 1000;
const DELAY_AFTER_MATURE_MS = 2 * HOUR_MS;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS
    }
  });
}

function getUtcDayKey(nowMs = Date.now()) {
  const d = new Date(nowMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function safeParseJson(raw, fallback = {}) {
  try {
    const parsed = JSON.parse(raw || '{}');
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function extractBackyard(row) {
  const by = safeParseJson(row && row.backyard_json, {});
  if (Number(by.crystalPlots) > 0 || Number(by.herbPlots) > 0 || (Array.isArray(by.crystalSlots) && by.crystalSlots.some(Boolean)) || (Array.isArray(by.herbSlots) && by.herbSlots.some(Boolean))) {
    return by;
  }
  const bs = safeParseJson(row && row.battle_stats_json, {});
  if (bs && bs.backyard && typeof bs.backyard === 'object') {
    return bs.backyard;
  }
  return by;
}

let stealsTablePromise = null;
let stealsTableDb = null;

async function ensureBackyardStealsTable(db) {
  if (!db) return;
  if (stealsTablePromise && stealsTableDb === db) {
    return stealsTablePromise;
  }
  stealsTableDb = db;
  stealsTablePromise = (async () => {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS backyard_steals (
        steal_id TEXT PRIMARY KEY,
        thief_handle TEXT NOT NULL,
        owner_handle TEXT NOT NULL,
        zone TEXT NOT NULL,
        slot_idx INTEGER NOT NULL,
        planted_at INTEGER NOT NULL,
        day_key TEXT NOT NULL,
        crop_id TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    `).run();
    await db.prepare('DROP INDEX IF EXISTS idx_steal_daily_zone').run();
    await db.prepare('DROP INDEX IF EXISTS idx_steal_daily_plot').run();
    await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_steal_batch_plot ON backyard_steals (thief_handle, owner_handle, zone, slot_idx, planted_at)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_steal_owner_slot ON backyard_steals (owner_handle, zone, slot_idx, planted_at)').run();
  })().catch((err) => {
    if (stealsTableDb === db) {
      stealsTablePromise = null;
      stealsTableDb = null;
    }
    throw err;
  });
  return stealsTablePromise;
}

async function resolveCaller(context, bodyPlayerId = '') {
  const { request, env } = context;
  const session = context.data && context.data.session;
  const sessionPlayerId = session && session.playerId ? String(session.playerId).trim() : '';
  const url = new URL(request.url);
  const playerId = sessionPlayerId || String(bodyPlayerId || url.searchParams.get('id') || '').trim().slice(0, 64);
  if (!playerId) return null;

  const row = await env.DB.prepare(
    'SELECT player_id, public_handle, nickname, room_code FROM players WHERE player_id = ? LIMIT 1'
  ).bind(playerId).first();
  if (!row) return null;

  return {
    playerId: row.player_id,
    publicHandle: row.public_handle || '',
    nickname: row.nickname || 'WindTraveler',
    roomCode: (session && sanitizeRoomCode(session.roomCode)) || sanitizeRoomCode(row.room_code) || DEFAULT_ROOM_CODE
  };
}

async function getDailyQuotaAndSteals(db, thiefHandle, ownerHandle, dayKey, nowMs = Date.now()) {
  const { results: usedRows } = await db.prepare(
    'SELECT zone, slot_idx, planted_at FROM backyard_steals WHERE thief_handle = ? AND day_key = ?'
  ).bind(thiefHandle, dayKey).all();
  const rows = usedRows || [];
  const crystalUsed = rows.filter((r) => r.zone === 'crystal').length;
  const herbUsed = rows.filter((r) => r.zone === 'herb').length;

  const lookbackSince = nowMs - 7 * 24 * HOUR_MS;
  const { results: ownerRows } = await db.prepare(
    'SELECT zone, slot_idx, planted_at FROM backyard_steals WHERE thief_handle = ? AND owner_handle = ? AND created_at >= ?'
  ).bind(thiefHandle, ownerHandle, lookbackSince).all();

  return {
    quota: {
      date: dayKey,
      perPlotBatchLimit: 1,
      perPlotDailyLimit: 1,
      crystalUsed,
      crystalLimit: 1,
      crystalRemaining: 1,
      herbUsed,
      herbLimit: 1,
      herbRemaining: 1
    },
    mySteals: (ownerRows || []).map((r) => ({
      zone: r.zone,
      slotIdx: Number(r.slot_idx),
      plantedAt: Number(r.planted_at) || 0
    }))
  };
}

function buildGardenView(ownerRow, backyard) {
  return {
    publicHandle: ownerRow.public_handle,
    nickname: ownerRow.nickname,
    level: Number(ownerRow.level) || 1,
    crystalPlots: Math.max(0, Math.min(5, Number(backyard.crystalPlots) || 0)),
    herbPlots: Math.max(0, Math.min(5, Number(backyard.herbPlots) || 0)),
    crystalSlots: Array.isArray(backyard.crystalSlots) ? backyard.crystalSlots.slice(0, 5) : [],
    herbSlots: Array.isArray(backyard.herbSlots) ? backyard.herbSlots.slice(0, 5) : []
  };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await ensureBackyardStealsTable(env.DB);

  const url = new URL(request.url);
  const handle = (url.searchParams.get('visit') || '').trim().slice(0, 32);
  if (!handle) return jsonResponse({ ok: false, error: 'Missing visit handle' }, 400);

  const caller = await resolveCaller(context);
  if (!caller) return jsonResponse({ ok: false, error: 'AUTH_REQUIRED' }, 401);

  // NEVER select unique_id!
  const owner = await env.DB.prepare(
    'SELECT player_id, public_handle, nickname, level, room_code, backyard_json, battle_stats_json FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
  ).bind(handle, caller.roomCode).first();
  if (!owner) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);

  if (caller.playerId !== owner.player_id) {
    const mutual = await isMutualFriend(env.DB, caller.playerId, owner.player_id);
    if (!mutual) return jsonResponse({ ok: false, error: 'MUTUAL_FRIENDS_ONLY' }, 403);
  }

  const backyard = extractBackyard(owner);
  const now = Date.now();
  const dayKey = getUtcDayKey(now);
  const { quota, mySteals } = await getDailyQuotaAndSteals(env.DB, caller.publicHandle, owner.public_handle, dayKey, now);

  return jsonResponse({
    ok: true,
    gardenView: buildGardenView(owner, backyard),
    quota,
    mySteals
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await ensureBackyardStealsTable(env.DB);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const thief = await resolveCaller(context, body.playerId);
  const ownerHandle = String(body.ownerHandle || '').trim().slice(0, 32);
  const zone = body.zone === 'herb' ? 'herb' : (body.zone === 'crystal' ? 'crystal' : '');
  const slotIdx = Math.floor(Number(body.slotIdx));
  if (!thief || !ownerHandle || !zone || slotIdx < 0 || slotIdx >= 5) {
    return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);
  }

  const owner = await env.DB.prepare(
    'SELECT player_id, public_handle, nickname, level, room_code, backyard_json, battle_stats_json FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
  ).bind(ownerHandle, thief.roomCode).first();
  if (!owner || thief.playerId === owner.player_id) {
    return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
  }

  const mutual = await isMutualFriend(env.DB, thief.playerId, owner.player_id);
  if (!mutual) return jsonResponse({ ok: false, error: 'MUTUAL_FRIENDS_ONLY' }, 403);

  const now = Date.now();
  const dayKey = getUtcDayKey(now);

  const backyard = extractBackyard(owner);
  const slotsKey = zone === 'crystal' ? 'crystalSlots' : 'herbSlots';
  const slots = Array.isArray(backyard[slotsKey]) ? backyard[slotsKey].slice(0, 5) : [];
  const rec = slots[slotIdx];
  const plantedAt = Math.floor(Number(rec && rec.plantedAt) || 0);
  if (!rec || !rec.cropId || !plantedAt || !rec.durationMs) {
    return jsonResponse({ ok: false, error: 'EMPTY_PLOT' }, 400);
  }

  const elapsed = Math.max(0, now - plantedAt);
  const dur = Math.max(60000, Number(rec.durationMs));
  if (elapsed < dur) return jsonResponse({ ok: false, error: 'STILL_GROWING' }, 409);
  if (elapsed < dur + DELAY_AFTER_MATURE_MS) return jsonResponse({ ok: false, error: 'PROTECT_2H' }, 409);
  if (elapsed > dur * 2) return jsonResponse({ ok: false, error: 'SPOILED' }, 409);

  const origQty = Math.max(1, Math.floor(Number(rec.qty) || 1));
  const stolenCount = Math.max(0, Math.floor(Number(rec.stolenCount) || 0));
  const minKeep = Math.ceil(origQty * 0.5);
  if (origQty - stolenCount <= minKeep) {
    return jsonResponse({ ok: false, error: 'PROTECTED_50_PERCENT' }, 409);
  }

  const plotUsed = await env.DB.prepare(
    'SELECT 1 FROM backyard_steals WHERE thief_handle = ? AND owner_handle = ? AND zone = ? AND slot_idx = ? AND planted_at = ? LIMIT 1'
  ).bind(thief.publicHandle, owner.public_handle, zone, slotIdx, plantedAt).first();
  if (plotUsed) return jsonResponse({ ok: false, error: 'ALREADY_STOLE_PLOT' }, 409);

  rec.stolenCount = stolenCount + 1;
  rec.stolenBy = Array.isArray(rec.stolenBy) ? rec.stolenBy.slice(0, 9) : [];
  rec.stolenBy.push(thief.nickname);
  slots[slotIdx] = rec;
  backyard[slotsKey] = slots;

  const stealId = `st_${thief.publicHandle}_${owner.public_handle}_${zone}_${slotIdx}_${plantedAt}`;
  const insertRes = await env.DB.prepare(
    'INSERT OR IGNORE INTO backyard_steals (steal_id, thief_handle, owner_handle, zone, slot_idx, planted_at, day_key, crop_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(stealId, thief.publicHandle, owner.public_handle, zone, slotIdx, plantedAt, dayKey, String(rec.cropId), now).run();

  if (!insertRes.meta || insertRes.meta.changes < 1) {
    return jsonResponse({ ok: false, error: 'ALREADY_STOLE_PLOT' }, 409);
  }

  const bs = safeParseJson(owner.battle_stats_json, {});
  if (bs && typeof bs === 'object' && bs.backyard && typeof bs.backyard === 'object') {
    bs.backyard = backyard;
    await env.DB.prepare(
      'UPDATE players SET backyard_json = ?, battle_stats_json = ?, updated_at = ? WHERE player_id = ?'
    ).bind(JSON.stringify(backyard), JSON.stringify(bs), now, owner.player_id).run();
  } else {
    await env.DB.prepare(
      'UPDATE players SET backyard_json = ?, updated_at = ? WHERE player_id = ?'
    ).bind(JSON.stringify(backyard), now, owner.player_id).run();
  }

  const { quota, mySteals } = await getDailyQuotaAndSteals(env.DB, thief.publicHandle, owner.public_handle, dayKey, now);

  return jsonResponse({
    ok: true,
    zone,
    cropId: rec.cropId,
    qty: 1,
    remainingQty: origQty - rec.stolenCount,
    reachedFiftyFloor: origQty - rec.stolenCount <= minKeep,
    gardenView: buildGardenView(owner, backyard),
    quota,
    mySteals
  });
}
