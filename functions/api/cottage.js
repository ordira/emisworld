import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';
import {
  MAX_NOTE_LEN,
  ensureSocialChatSchema,
  filterChatText,
  isMutualFriend
} from '../../cloudflare/social-chat-lib.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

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

function extractCottage(row) {
  const cot = safeParseJson(row && row.cottage_json, {});
  if (cot.activeHouseId || (Array.isArray(cot.ownedHouses) && cot.ownedHouses.length > 0)) {
    return cot;
  }
  const bs = safeParseJson(row && row.battle_stats_json, {});
  if (bs && bs.cottage && typeof bs.cottage === 'object') {
    return bs.cottage;
  }
  return cot;
}

function resolvePlacedItems(cottage) {
  const activeHouseId = cottage.activeHouseId || null;
  if (activeHouseId && cottage.houseLayouts && typeof cottage.houseLayouts === 'object' && Array.isArray(cottage.houseLayouts[activeHouseId])) {
    return cottage.houseLayouts[activeHouseId];
  }
  if (Array.isArray(cottage.placedItems)) {
    return cottage.placedItems;
  }
  return undefined;
}

async function ensureCottageTables(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS cottage_likes (
      target_handle TEXT NOT NULL,
      liker_handle TEXT NOT NULL,
      day_key TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (target_handle, liker_handle, day_key)
    )
  `).run();

  await db.prepare(`
    CREATE TABLE IF NOT EXISTS cottage_messages (
      message_id TEXT PRIMARY KEY,
      target_handle TEXT NOT NULL,
      parent_id TEXT NOT NULL DEFAULT '',
      reply_to_nickname TEXT NOT NULL DEFAULT '',
      author_handle TEXT NOT NULL,
      author_nickname TEXT NOT NULL,
      author_level INTEGER NOT NULL DEFAULT 1,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )
  `).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_cottage_msg_target ON cottage_messages (target_handle, created_at DESC)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_cottage_msg_parent ON cottage_messages (target_handle, parent_id, created_at ASC)').run();
}

async function resolveSessionCaller(context, fallbackHandle = '') {
  const { env } = context;
  const session = context.data && context.data.session;
  const sessionPlayerId = session && session.playerId ? String(session.playerId).trim() : '';
  if (sessionPlayerId) {
    const row = await env.DB.prepare(
      'SELECT player_id, unique_id, public_handle, nickname, level, room_code FROM players WHERE player_id = ? LIMIT 1'
    ).bind(sessionPlayerId).first();
    if (row) {
      return {
        playerId: row.player_id,
        _ownUniqueId: row.unique_id || '',
        publicHandle: row.public_handle || '',
        nickname: row.nickname || 'WindTraveler',
        level: Number(row.level) || 1,
        roomCode: sanitizeRoomCode(session.roomCode) || sanitizeRoomCode(row.room_code) || DEFAULT_ROOM_CODE
      };
    }
  }
  const cleanFallback = String(fallbackHandle || '').trim().slice(0, 32);
  if (cleanFallback) {
    const row = await env.DB.prepare(
      'SELECT player_id, unique_id, public_handle, nickname, level, room_code FROM players WHERE public_handle = ? LIMIT 1'
    ).bind(cleanFallback).first();
    if (row) {
      return {
        playerId: row.player_id,
        _ownUniqueId: row.unique_id || '',
        publicHandle: row.public_handle || '',
        nickname: row.nickname || 'WindTraveler',
        level: Number(row.level) || 1,
        roomCode: sanitizeRoomCode(row.room_code) || DEFAULT_ROOM_CODE
      };
    }
  }
  return null;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await ensureCottageTables(env.DB);

  const url = new URL(request.url);
  const handle = (url.searchParams.get('visit') || '').trim().slice(0, 32);
  const queryViewer = (url.searchParams.get('viewer') || '').trim().slice(0, 32);
  if (!handle) return jsonResponse({ error: 'Missing visit handle' }, 400);

  const caller = await resolveSessionCaller(context, queryViewer);
  const viewerHandle = (caller && caller.publicHandle) || queryViewer;

  // NEVER select unique_id!
  const row = caller && caller.roomCode
    ? await env.DB.prepare(
        'SELECT player_id AS playerId, public_handle AS publicHandle, nickname, level, room_code AS roomCode, cottage_json AS cottageJson, battle_stats_json AS battleStatsJson FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
      ).bind(handle, caller.roomCode).first()
    : await env.DB.prepare(
        'SELECT player_id AS playerId, public_handle AS publicHandle, nickname, level, room_code AS roomCode, cottage_json AS cottageJson, battle_stats_json AS battleStatsJson FROM players WHERE public_handle = ? LIMIT 1'
      ).bind(handle).first();
  if (!row) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);

  const cottage = extractCottage({ cottage_json: row.cottageJson, battle_stats_json: row.battleStatsJson });
  const likeRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM cottage_likes WHERE target_handle = ?').bind(handle).first();
  const dayKey = getUtcDayKey();

  let likedToday = false;
  if (viewerHandle && viewerHandle !== handle) {
    const likedRow = await env.DB.prepare(
      'SELECT 1 FROM cottage_likes WHERE target_handle = ? AND liker_handle = ? AND day_key = ? LIMIT 1'
    ).bind(handle, viewerHandle, dayKey).first();
    likedToday = Boolean(likedRow);
  }

  let isFriendWithHost = false;
  let messages = [];
  if (viewerHandle) {
    const msgRes = await env.DB.prepare(
      'SELECT message_id AS id, parent_id AS parentId, reply_to_nickname AS replyToNickname, author_handle AS authorHandle, author_nickname AS authorNickname, author_level AS authorLevel, content AS text, created_at AS createdAt FROM cottage_messages WHERE target_handle = ? ORDER BY created_at DESC LIMIT 120'
    ).bind(handle).all();
    const allMsgs = (msgRes && msgRes.results) || [];

    if (viewerHandle === handle) {
      isFriendWithHost = true;
      const rootIds = new Set(allMsgs.filter((m) => !m.parentId).map((m) => m.id));
      messages = allMsgs.filter((m) => !m.parentId || rootIds.has(m.parentId));
    } else if (caller && caller.playerId) {
      const mutRes = await env.DB.prepare(`
        SELECT p.public_handle AS handle
        FROM friendships f1
        JOIN friendships f2 ON f2.owner_player_id = f1.friend_player_id AND f2.friend_player_id = f1.owner_player_id
        JOIN players p ON p.player_id = f1.friend_player_id
        WHERE f1.owner_player_id = ?
      `).bind(caller.playerId).all();
      const mutualSet = new Set(((mutRes && mutRes.results) || []).map((r) => r.handle).filter(Boolean));
      if (mutualSet.has(handle)) {
        isFriendWithHost = true;
        const mutualMsgs = allMsgs.filter((m) => m.authorHandle === viewerHandle || m.authorHandle === handle || mutualSet.has(m.authorHandle));
        const visibleRootIds = new Set(mutualMsgs.filter((m) => !m.parentId).map((m) => m.id));
        messages = mutualMsgs.filter((m) => !m.parentId || visibleRootIds.has(m.parentId));
      }
    }
  }

  const placedItems = resolvePlacedItems(cottage);
  const likes = Math.max(Number(likeRow && likeRow.cnt) || 0, Number(cottage.likesReceived) || 0);

  return jsonResponse({
    ok: true,
    visitorView: {
      publicHandle: row.publicHandle,
      nickname: row.nickname,
      level: Number(row.level) || 1,
      likes,
      likedToday,
      isFriendWithHost,
      cottage: {
        activeHouseId: cottage.activeHouseId || null,
        placed: cottage.placed || {},
        ...(Array.isArray(placedItems) ? { placedItems } : {})
      },
      messages
    }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await ensureCottageTables(env.DB);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const action = String(body.action || 'like').trim();
  const targetHandle = String(body.targetHandle || '').trim().slice(0, 32);

  if (action === 'message') {
    const caller = await resolveSessionCaller(context, body.authorHandle);
    const authorHandle = (caller && caller.publicHandle) || String(body.authorHandle || '').trim().slice(0, 32);
    if (!targetHandle || !authorHandle) {
      return jsonResponse({ ok: false, error: 'INVALID_MESSAGE_PARAMS' }, 400);
    }

    const checked = filterChatText(body.content, {
      maxLen: 120,
      ownUniqueId: (caller && caller._ownUniqueId) || ''
    });
    if (!checked.ok) {
      return jsonResponse({ ok: false, error: checked.code }, 400);
    }

    const playersRes = await env.DB.prepare(
      'SELECT player_id, public_handle, nickname, level, room_code FROM players WHERE public_handle IN (?, ?)'
    ).bind(targetHandle, authorHandle).all();
    const byHandle = new Map(((playersRes && playersRes.results) || []).map((p) => [p.public_handle, p]));
    const hostP = byHandle.get(targetHandle);
    const authorP = byHandle.get(authorHandle);
    if (!hostP || !authorP) {
      return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);
    }
    if ((hostP.room_code || DEFAULT_ROOM_CODE) !== (authorP.room_code || DEFAULT_ROOM_CODE)) {
      return jsonResponse({ ok: false, error: 'CROSS_ROOM_FORBIDDEN' }, 403);
    }
    if (hostP.player_id !== authorP.player_id) {
      const mutual = await isMutualFriend(env.DB, authorP.player_id, hostP.player_id);
      if (!mutual) {
        return jsonResponse({ ok: false, error: 'MUTUAL_FRIENDS_ONLY' }, 403);
      }
    }

    let parentId = String(body.parentId || '').trim().slice(0, 48);
    let replyToNickname = '';
    if (parentId) {
      const parentRow = await env.DB.prepare(
        'SELECT message_id, parent_id FROM cottage_messages WHERE message_id = ? AND target_handle = ? LIMIT 1'
      ).bind(parentId, targetHandle).first();
      if (!parentRow) {
        return jsonResponse({ ok: false, error: 'PARENT_NOT_FOUND' }, 404);
      }
      if (parentRow.parent_id) parentId = String(parentRow.parent_id);
      const replyNickCheck = filterChatText(body.replyToNickname, { maxLen: 24, ownUniqueId: (caller && caller._ownUniqueId) || '' });
      replyToNickname = replyNickCheck.ok ? replyNickCheck.text : '';
    }

    const msgId = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const now = Date.now();
    const authorNickname = String(authorP.nickname || body.authorNickname || authorHandle).slice(0, 24);
    const authorLevel = Number(authorP.level || body.authorLevel) || 1;
    await env.DB.prepare(
      'INSERT INTO cottage_messages (message_id, target_handle, parent_id, reply_to_nickname, author_handle, author_nickname, author_level, content, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(msgId, targetHandle, parentId, replyToNickname, authorHandle, authorNickname, authorLevel, checked.text, now).run();

    return jsonResponse({
      ok: true,
      wasFiltered: checked.filtered,
      message: { id: msgId, parentId, replyToNickname, authorHandle, authorNickname, authorLevel, text: checked.text, createdAt: now }
    });
  }

  if (action === 'delete_message') {
    const caller = await resolveSessionCaller(context, body.requesterHandle);
    const messageId = String(body.messageId || '').trim().slice(0, 48);
    const requesterHandle = (caller && caller.publicHandle) || String(body.requesterHandle || '').trim().slice(0, 32);
    if (!messageId || !requesterHandle) return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);
    await env.DB.prepare(
      'DELETE FROM cottage_messages WHERE (message_id = ? OR parent_id = ?) AND (target_handle = ? OR author_handle = ?)'
    ).bind(messageId, messageId, requesterHandle, requesterHandle).run();
    return jsonResponse({ ok: true });
  }

  // action === 'like'
  const caller = await resolveSessionCaller(context, body.likerHandle);
  const likerHandle = (caller && caller.publicHandle) || String(body.likerHandle || '').trim().slice(0, 32);
  if (!targetHandle || !likerHandle || targetHandle === likerHandle) {
    return jsonResponse({ ok: false, error: 'INVALID_HANDLES' }, 400);
  }

  const hostRow = await env.DB.prepare(
    'SELECT player_id, room_code FROM players WHERE public_handle = ? LIMIT 1'
  ).bind(targetHandle).first();
  if (!hostRow) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
  if (caller && caller.roomCode && (hostRow.room_code || DEFAULT_ROOM_CODE) !== caller.roomCode) {
    return jsonResponse({ ok: false, error: 'CROSS_ROOM_FORBIDDEN' }, 403);
  }

  const dayKey = getUtcDayKey();
  const res = await env.DB.prepare(
    'INSERT OR IGNORE INTO cottage_likes (target_handle, liker_handle, day_key, created_at) VALUES (?, ?, ?, ?)'
  ).bind(targetHandle, likerHandle, dayKey, Date.now()).run();

  if (!res.meta || res.meta.changes < 1) {
    return jsonResponse({ ok: false, error: 'ALREADY_LIKED_TODAY' }, 409);
  }
  const likeRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM cottage_likes WHERE target_handle = ?').bind(targetHandle).first();
  return jsonResponse({ ok: true, likes: Number(likeRow && likeRow.cnt) || 1 });
}
