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

let bazaarSchemaPromise = null;
let bazaarSchemaDb = null;

export async function ensureBazaarSchema(db) {
  if (!db) return;
  if (bazaarSchemaPromise && bazaarSchemaDb === db) {
    return bazaarSchemaPromise;
  }
  bazaarSchemaDb = db;
  bazaarSchemaPromise = (async () => {
    const info = await db.prepare('PRAGMA table_info(bazaar_listings)').all();
    const cols = new Set(
      (Array.isArray(info && info.results) ? info.results : [])
        .map((c) => String(c && c.name ? c.name : '').toLowerCase())
    );
    const additions = [
      ['buyer_nickname', 'TEXT'],
      ['claimed_at', 'INTEGER']
    ];
    for (const [col, def] of additions) {
      if (cols.has(col)) continue;
      try {
        await db.prepare(`ALTER TABLE bazaar_listings ADD COLUMN ${col} ${def}`).run();
      } catch (err) {
        const msg = String(err && err.message ? err.message : err).toLowerCase();
        if (!msg.includes('duplicate column')) throw err;
      }
    }
  })().catch((err) => {
    if (bazaarSchemaDb === db) {
      bazaarSchemaPromise = null;
      bazaarSchemaDb = null;
    }
    throw err;
  });
  return bazaarSchemaPromise;
}

function safeParseRefine(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return {
      level: Math.max(0, Math.floor(Number(raw.level) || 0)),
      bonusPct: Math.max(0, Math.round(Number(raw.bonusPct) || 0)),
      ...(raw.crystalId ? { crystalId: String(raw.crystalId) } : {}),
      ...(Number(raw.totalCostGold) > 0 ? { totalCostGold: Math.round(Number(raw.totalCostGold)) } : {})
    };
  }
  if (typeof raw !== 'string' || !raw) return { level: 0, bonusPct: 0 };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { level: 0, bonusPct: 0 };
    }
    return {
      level: Math.max(0, Math.floor(Number(parsed.level) || 0)),
      bonusPct: Math.max(0, Math.round(Number(parsed.bonusPct) || 0)),
      ...(parsed.crystalId ? { crystalId: String(parsed.crystalId) } : {}),
      ...(Number(parsed.totalCostGold) > 0 ? { totalCostGold: Math.round(Number(parsed.totalCostGold)) } : {})
    };
  } catch {
    return { level: 0, bonusPct: 0 };
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS_HEADERS }
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  await ensureRoomsSchema(env.DB);
  await ensureBazaarSchema(env.DB);
  const url = new URL(request.url);
  const session = context.data && context.data.session;
  const sessionPlayerId = (session && session.playerId) ? String(session.playerId).trim() : '';
  const roomCode = (session && session.roomCode) || sanitizeRoomCode(url.searchParams.get('roomCode')) || DEFAULT_ROOM_CODE;
  const sellerQuery = (url.searchParams.get('sellerId') || '').trim();

  if (sellerQuery) {
    const sellerId = sessionPlayerId || sellerQuery;
    const { results } = await env.DB.prepare(
      `SELECT listing_id AS listingId,
              seller_handle AS sellerHandle,
              seller_nickname AS sellerNickname,
              kind,
              item_id AS itemId,
              refine_json AS refineJson,
              market_price AS marketPrice,
              discount_pct AS discountPct,
              ask_price AS askPrice,
              status,
              buyer_nickname AS buyerNickname,
              created_at AS createdAt,
              sold_at AS soldAt
       FROM bazaar_listings
       WHERE seller_player_id = ? AND room_code = ? AND status IN ('active', 'sold')
       ORDER BY created_at DESC
       LIMIT 40`
    ).bind(sellerId, roomCode).all();
    const listings = (results || []).map((r) => ({
      listingId: r.listingId,
      sellerHandle: r.sellerHandle,
      sellerNickname: r.sellerNickname,
      kind: r.kind === 'rod' ? 'rod' : 'equip',
      itemId: r.itemId,
      ...(r.kind === 'rod' ? { rodId: r.itemId } : {}),
      refine: safeParseRefine(r.refineJson),
      refineJson: r.refineJson,
      marketPrice: Number(r.marketPrice) || 0,
      discountPct: Number(r.discountPct) || 75,
      askPrice: Number(r.askPrice) || 0,
      status: r.status,
      buyerNickname: r.buyerNickname || '',
      createdAt: Number(r.createdAt) || 0,
      soldAt: r.soldAt ? Number(r.soldAt) : 0
    }));
    return jsonResponse({ ok: true, listings });
  }

  const { results } = await env.DB.prepare(
    `SELECT b.listing_id AS listingId,
            b.seller_player_id AS _sellerPlayerId,
            b.seller_handle AS sellerHandle,
            b.seller_nickname AS sellerNickname,
            COALESCE(p.level, 1) AS sellerLevel,
            b.kind,
            b.item_id AS itemId,
            b.refine_json AS refineJson,
            b.market_price AS marketPrice,
            b.discount_pct AS discountPct,
            b.ask_price AS askPrice,
            b.created_at AS createdAt
     FROM bazaar_listings b
     LEFT JOIN players p ON p.player_id = b.seller_player_id
     WHERE b.room_code = ? AND b.status = 'active'
     ORDER BY b.created_at DESC
     LIMIT 60`
  ).bind(roomCode).all();

  const listings = (results || []).map((r) => ({
    listingId: r.listingId,
    isMine: Boolean(sessionPlayerId && r._sellerPlayerId === sessionPlayerId),
    sellerHandle: r.sellerHandle,
    sellerNickname: r.sellerNickname,
    sellerLevel: Math.max(1, Number(r.sellerLevel) || 1),
    kind: r.kind === 'rod' ? 'rod' : 'equip',
    itemId: r.itemId,
    ...(r.kind === 'rod' ? { rodId: r.itemId } : {}),
    refine: safeParseRefine(r.refineJson),
    refineJson: r.refineJson,
    marketPrice: Number(r.marketPrice) || 0,
    discountPct: Number(r.discountPct) || 75,
    askPrice: Number(r.askPrice) || 0,
    createdAt: Number(r.createdAt) || 0
  }));
  return jsonResponse({ ok: true, listings });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  await ensureRoomsSchema(env.DB);
  await ensureBazaarSchema(env.DB);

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
    if (pct <= 60) {
      return jsonResponse(
        {
          ok: false,
          error: 'AUTO_SELL_TIER',
          message: '60% 及以下由集市自动收购，无需上架玩家货架 / Listings at 60% or below auto-sell to the Bazaar.'
        },
        400
      );
    }
    const kind = body.kind === 'rod' ? 'rod' : 'equip';
    const itemId = String(body.itemId || body.rodId || '').trim().slice(0, 64);
    if (!itemId) {
      return jsonResponse({ ok: false, error: 'MISSING_ITEM_ID', message: '缺少物品 ID / Missing item ID.' }, 400);
    }
    const marketPrice = Math.max(1, Math.min(50000, Math.round(Number(body.marketPrice) || 100)));
    const askPrice = Math.max(1, Math.round(marketPrice * pct / 100));
    const refine = safeParseRefine(body.refine);
    const playerRow = await env.DB.prepare(
      'SELECT public_handle, nickname FROM players WHERE player_id = ? LIMIT 1'
    ).bind(playerId).first().catch(() => null);
    const sellerHandle = String((playerRow && playerRow.public_handle) || body.sellerHandle || ('h_' + playerId.slice(-8))).slice(0, 24);
    const sellerNickname = String((playerRow && playerRow.nickname) || (session && session.nickname) || body.sellerNickname || '旅人').slice(0, 24);
    const listingId = 'lst_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6);

    await env.DB.prepare(`
      INSERT INTO bazaar_listings (
        listing_id, room_code, seller_player_id, seller_handle, seller_nickname, kind, item_id, refine_json, market_price, discount_pct, ask_price, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
    `).bind(
      listingId,
      roomCode,
      playerId,
      sellerHandle,
      sellerNickname,
      kind,
      itemId,
      JSON.stringify(refine),
      marketPrice,
      pct,
      askPrice,
      now
    ).run();

    return jsonResponse({
      ok: true,
      listingId,
      askPrice,
      listing: {
        listingId,
        kind,
        itemId,
        ...(kind === 'rod' ? { rodId: itemId } : {}),
        refine,
        marketPrice,
        discountPct: pct,
        askPrice,
        status: 'active',
        createdAt: now
      }
    });
  }

  if (action === 'buy') {
    const listingId = String(body.listingId || '').trim();
    if (!listingId) {
      return jsonResponse({ ok: false, error: 'MISSING_LISTING_ID' }, 400);
    }
    const buyerRow = await env.DB.prepare(
      'SELECT nickname FROM players WHERE player_id = ? LIMIT 1'
    ).bind(playerId).first().catch(() => null);
    const buyerNickname = String((buyerRow && buyerRow.nickname) || (session && session.nickname) || '旅人').slice(0, 24);

    const res = await env.DB.prepare(
      "UPDATE bazaar_listings SET status = 'sold', buyer_player_id = ?, buyer_nickname = ?, sold_at = ? WHERE listing_id = ? AND room_code = ? AND status = 'active' AND seller_player_id != ?"
    ).bind(playerId, buyerNickname, now, listingId, roomCode, playerId).run();

    if (!res.meta || res.meta.changes < 1) {
      return jsonResponse(
        {
          ok: false,
          error: 'ALREADY_SOLD_OR_INVALID',
          message: '该商品已被其他玩家抢先买走或已下架 / Item already sold or no longer available.'
        },
        409
      );
    }
    const row = await env.DB.prepare(
      'SELECT listing_id AS listingId, kind, item_id AS itemId, refine_json AS refineJson, market_price AS marketPrice, discount_pct AS discountPct, ask_price AS askPrice, seller_nickname AS sellerNickname FROM bazaar_listings WHERE listing_id = ?'
    ).bind(listingId).first();
    const refine = safeParseRefine(row && row.refineJson);
    return jsonResponse({
      ok: true,
      item: {
        listingId: row.listingId,
        kind: row.kind === 'rod' ? 'rod' : 'equip',
        itemId: row.itemId,
        ...(row.kind === 'rod' ? { rodId: row.itemId } : {}),
        refine,
        refineJson: row.refineJson,
        marketPrice: Number(row.marketPrice) || 0,
        discountPct: Number(row.discountPct) || 75,
        askPrice: Number(row.askPrice) || 0,
        sellerNickname: row.sellerNickname || '旅人'
      }
    });
  }

  if (action === 'cancel') {
    const listingId = String(body.listingId || '').trim();
    const res = await env.DB.prepare(
      "UPDATE bazaar_listings SET status = 'cancelled' WHERE listing_id = ? AND room_code = ? AND seller_player_id = ? AND status = 'active'"
    ).bind(listingId, roomCode, playerId).run();
    if (!res.meta || res.meta.changes < 1) {
      const cur = await env.DB.prepare(
        'SELECT status, sold_at, buyer_nickname FROM bazaar_listings WHERE listing_id = ? AND room_code = ? AND seller_player_id = ? LIMIT 1'
      ).bind(listingId, roomCode, playerId).first().catch(() => null);
      if (cur && cur.status === 'sold') {
        return jsonResponse(
          {
            ok: false,
            error: 'ALREADY_SOLD',
            status: 'sold',
            soldAt: Number(cur.sold_at) || now,
            buyerNickname: cur.buyer_nickname || '',
            message: '商品刚刚已被其他玩家买走，快去领取金币吧！ / Just sold to another player — claim your gold!'
          },
          409
        );
      }
      return jsonResponse(
        {
          ok: false,
          error: 'NOT_ACTIVE',
          message: '该挂牌已关闭 / Listing is no longer active.'
        },
        409
      );
    }
    return jsonResponse({ ok: true, listingId });
  }

  if (action === 'claim') {
    const listingId = String(body.listingId || '').trim();
    const res = await env.DB.prepare(
      "UPDATE bazaar_listings SET status = 'claimed', claimed_at = ? WHERE listing_id = ? AND room_code = ? AND seller_player_id = ? AND status = 'sold'"
    ).bind(now, listingId, roomCode, playerId).run();
    if (!res.meta || res.meta.changes < 1) {
      return jsonResponse(
        {
          ok: false,
          error: 'NOT_CLAIMABLE',
          message: '该收益已领取或尚未售出 / Already claimed or not sold yet.'
        },
        409
      );
    }
    const row = await env.DB.prepare('SELECT ask_price FROM bazaar_listings WHERE listing_id = ?').bind(listingId).first();
    return jsonResponse({ ok: true, listingId, askPrice: Number(row && row.ask_price) || 0 });
  }

  return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
}
