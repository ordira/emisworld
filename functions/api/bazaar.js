import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';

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
  await ensureRoomsSchema(env.DB);
  const url = new URL(request.url);
  const session = context.data && context.data.session;
  const roomCode = (session && session.roomCode) || sanitizeRoomCode(url.searchParams.get('roomCode')) || DEFAULT_ROOM_CODE;
  const sellerId = (session && session.playerId && url.searchParams.get('sellerId'))
    ? session.playerId
    : (url.searchParams.get('sellerId') || '').trim();

  if (sellerId) {
    const { results } = await env.DB.prepare(
      "SELECT listing_id AS listingId, seller_handle AS sellerHandle, seller_nickname AS sellerNickname, kind, item_id AS itemId, refine_json AS refineJson, market_price AS marketPrice, discount_pct AS discountPct, ask_price AS askPrice, status, created_at AS createdAt, sold_at AS soldAt FROM bazaar_listings WHERE seller_player_id = ? AND room_code = ? AND status IN ('active', 'sold') ORDER BY created_at DESC LIMIT 40"
    ).bind(sellerId, roomCode).all();
    return jsonResponse({ ok: true, listings: results || [] });
  }

  const { results } = await env.DB.prepare(
    "SELECT listing_id AS listingId, seller_handle AS sellerHandle, seller_nickname AS sellerNickname, kind, item_id AS itemId, refine_json AS refineJson, market_price AS marketPrice, discount_pct AS discountPct, ask_price AS askPrice, created_at AS createdAt FROM bazaar_listings WHERE room_code = ? AND status = 'active' ORDER BY created_at DESC LIMIT 60"
  ).bind(roomCode).all();
  return jsonResponse({ ok: true, listings: results || [] });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  await ensureRoomsSchema(env.DB);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const session = context.data && context.data.session;
  const action = String(body.action || '');
  const playerId = (session && session.playerId) || String(body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);
  const roomCode = (session && session.roomCode) || sanitizeRoomCode(body.roomCode) || DEFAULT_ROOM_CODE;
  const now = Date.now();

  if (action === 'list') {
    const pct = Math.max(50, Math.min(95, Math.round((Number(body.discountPct) || 75) / 5) * 5));
    const marketPrice = Math.max(1, Math.round(Number(body.marketPrice) || 100));
    const askPrice = Math.max(1, Math.round(marketPrice * pct / 100));
    const listingId = 'lst_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    await env.DB.prepare(`
      INSERT INTO bazaar_listings (
        listing_id, room_code, seller_player_id, seller_handle, seller_nickname, kind, item_id, refine_json, market_price, discount_pct, ask_price, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
    `).bind(
      listingId,
      roomCode,
      playerId,
      String(body.sellerHandle || '').slice(0, 24),
      String(body.sellerNickname || '旅人').slice(0, 24),
      body.kind === 'rod' ? 'rod' : 'equip',
      String(body.itemId || '').slice(0, 64),
      JSON.stringify(body.refine || {}),
      marketPrice,
      pct,
      askPrice,
      now
    ).run();
    return jsonResponse({ ok: true, listingId, askPrice });
  }

  if (action === 'buy') {
    const listingId = String(body.listingId || '').trim();
    const res = await env.DB.prepare(
      "UPDATE bazaar_listings SET status = 'sold', buyer_player_id = ?, sold_at = ? WHERE listing_id = ? AND room_code = ? AND status = 'active' AND seller_player_id != ?"
    ).bind(playerId, now, listingId, roomCode, playerId).run();
    if (!res.meta || res.meta.changes < 1) {
      return jsonResponse({ ok: false, error: 'ALREADY_SOLD_OR_INVALID' }, 409);
    }
    const row = await env.DB.prepare('SELECT kind, item_id AS itemId, refine_json AS refineJson, ask_price AS askPrice FROM bazaar_listings WHERE listing_id = ?').bind(listingId).first();
    return jsonResponse({ ok: true, item: row });
  }

  if (action === 'cancel') {
    const listingId = String(body.listingId || '').trim();
    const res = await env.DB.prepare(
      "UPDATE bazaar_listings SET status = 'cancelled' WHERE listing_id = ? AND room_code = ? AND seller_player_id = ? AND status = 'active'"
    ).bind(listingId, roomCode, playerId).run();
    return jsonResponse({ ok: Boolean(res.meta && res.meta.changes > 0) });
  }

  if (action === 'claim') {
    const listingId = String(body.listingId || '').trim();
    const res = await env.DB.prepare(
      "UPDATE bazaar_listings SET status = 'claimed' WHERE listing_id = ? AND room_code = ? AND seller_player_id = ? AND status = 'sold'"
    ).bind(listingId, roomCode, playerId).run();
    return jsonResponse({ ok: Boolean(res.meta && res.meta.changes > 0) });
  }

  return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
}
