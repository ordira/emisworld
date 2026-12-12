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
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

function getUtcDayKey(nowMs = Date.now()) {
  const d = new Date(nowMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  const url = new URL(request.url);
  const handle = (url.searchParams.get('visit') || '').trim();
  if (!handle) return jsonResponse({ error: 'Missing visit handle' }, 400);

  // NEVER select unique_id or expose private player IDs!
  const row = await env.DB.prepare(
    'SELECT public_handle AS publicHandle, nickname, level, backyard_json AS backyardJson FROM players WHERE public_handle = ? LIMIT 1'
  ).bind(handle).first();
  if (!row) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);

  let backyard = {};
  try { backyard = JSON.parse(row.backyardJson || '{}'); } catch {}

  return jsonResponse({
    ok: true,
    gardenView: {
      publicHandle: row.publicHandle,
      nickname: row.nickname,
      level: row.level || 1,
      crystalPlots: Math.max(0, Math.min(5, Number(backyard.crystalPlots) || 0)),
      herbPlots: Math.max(0, Math.min(5, Number(backyard.herbPlots) || 0)),
      crystalSlots: Array.isArray(backyard.crystalSlots) ? backyard.crystalSlots.slice(0, 5) : [],
      herbSlots: Array.isArray(backyard.herbSlots) ? backyard.herbSlots.slice(0, 5) : []
    }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const sessionPlayerId = context.data && context.data.session && context.data.session.playerId;
  const thiefPlayerId = sessionPlayerId || String(body.playerId || '').trim().slice(0, 64);
  const ownerHandle = String(body.ownerHandle || '').trim().slice(0, 24);
  const zone = body.zone === 'herb' ? 'herb' : (body.zone === 'crystal' ? 'crystal' : '');
  const slotIdx = Math.floor(Number(body.slotIdx));
  if (!thiefPlayerId || !ownerHandle || !zone || slotIdx < 0 || slotIdx >= 5) {
    return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);
  }

  const thief = await env.DB.prepare(
    'SELECT player_id, public_handle, nickname, room_code FROM players WHERE player_id = ? LIMIT 1'
  ).bind(thiefPlayerId).first();
  const owner = await env.DB.prepare(
    'SELECT player_id, public_handle, nickname, room_code, backyard_json FROM players WHERE public_handle = ? LIMIT 1'
  ).bind(ownerHandle).first();
  if (!thief || !owner || thief.player_id === owner.player_id) {
    return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
  }
  if ((thief.room_code || 'wind-valley') !== (owner.room_code || 'wind-valley')) {
    return jsonResponse({ ok: false, error: 'CROSS_ROOM_FORBIDDEN' }, 403);
  }

  const isFriend = await env.DB.prepare(
    'SELECT 1 FROM friendships WHERE owner_player_id = ? AND friend_player_id = ? LIMIT 1'
  ).bind(thief.player_id, owner.player_id).first();
  if (!isFriend) return jsonResponse({ ok: false, error: 'NOT_FRIENDS' }, 403);

  const now = Date.now();
  const dayKey = getUtcDayKey(now);
  const dailyUsed = await env.DB.prepare(
    'SELECT 1 FROM backyard_steals WHERE thief_handle = ? AND zone = ? AND day_key = ? LIMIT 1'
  ).bind(thief.public_handle, zone, dayKey).first();
  if (dailyUsed) return jsonResponse({ ok: false, error: 'DAILY_LIMIT_REACHED' }, 409);

  let backyard = {};
  try { backyard = JSON.parse(owner.backyard_json || '{}'); } catch {}
  const slotsKey = zone === 'crystal' ? 'crystalSlots' : 'herbSlots';
  const slots = Array.isArray(backyard[slotsKey]) ? backyard[slotsKey] : [];
  const rec = slots[slotIdx];
  if (!rec || !rec.cropId || !rec.plantedAt || !rec.durationMs) {
    return jsonResponse({ ok: false, error: 'EMPTY_PLOT' }, 400);
  }

  const elapsed = Math.max(0, now - Number(rec.plantedAt));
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

  rec.stolenCount = stolenCount + 1;
  rec.stolenBy = Array.isArray(rec.stolenBy) ? rec.stolenBy.slice(0, 9) : [];
  rec.stolenBy.push(thief.nickname);
  slots[slotIdx] = rec;
  backyard[slotsKey] = slots;

  const stealId = `st_${thief.public_handle}_${zone}_${dayKey}`;
  const insertRes = await env.DB.prepare(
    'INSERT OR IGNORE INTO backyard_steals (steal_id, thief_handle, owner_handle, zone, slot_idx, planted_at, day_key, crop_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(stealId, thief.public_handle, owner.public_handle, zone, slotIdx, Number(rec.plantedAt), dayKey, String(rec.cropId), now).run();

  if (!insertRes.meta || insertRes.meta.changes < 1) {
    return jsonResponse({ ok: false, error: 'DAILY_LIMIT_REACHED' }, 409);
  }

  await env.DB.prepare(
    'UPDATE players SET backyard_json = ?, updated_at = ? WHERE player_id = ?'
  ).bind(JSON.stringify(backyard), now, owner.player_id).run();

  return jsonResponse({
    ok: true,
    zone,
    cropId: rec.cropId,
    qty: 1,
    remainingQty: origQty - rec.stolenCount,
    reachedFiftyFloor: origQty - rec.stolenCount <= minKeep
  });
}
