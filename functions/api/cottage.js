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
  const handle = (url.searchParams.get('visit') || '').trim();
  const viewerHandle = (url.searchParams.get('viewer') || '').trim();
  if (!handle) return jsonResponse({ error: 'Missing visit handle' }, 400);

  // NEVER select unique_id or player_id!
  const row = await env.DB.prepare(
    'SELECT player_id AS playerId, public_handle AS publicHandle, nickname, level, cottage_json AS cottageJson FROM players WHERE public_handle = ? LIMIT 1'
  ).bind(handle).first();
  if (!row) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);

  let cottage = {};
  try { cottage = JSON.parse(row.cottageJson || '{}'); } catch {}
  const likeRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM cottage_likes WHERE target_handle = ?').bind(handle).first();

  let messages = [];
  if (viewerHandle) {
    const msgRes = await env.DB.prepare(
      'SELECT message_id AS id, parent_id AS parentId, reply_to_nickname AS replyToNickname, author_handle AS authorHandle, author_nickname AS authorNickname, author_level AS authorLevel, content AS text, created_at AS createdAt FROM cottage_messages WHERE target_handle = ? ORDER BY created_at DESC LIMIT 120'
    ).bind(handle).all();
    const allMsgs = (msgRes && msgRes.results) || [];

    if (viewerHandle === handle) {
      const rootIds = new Set(allMsgs.filter((m) => !m.parentId).map((m) => m.id));
      messages = allMsgs.filter((m) => !m.parentId || rootIds.has(m.parentId));
    } else {
      const viewerRow = await env.DB.prepare(
        'SELECT player_id AS playerId FROM players WHERE public_handle = ? LIMIT 1'
      ).bind(viewerHandle).first();
      if (viewerRow && viewerRow.playerId) {
        const mutRes = await env.DB.prepare(`
          SELECT p.public_handle AS handle
          FROM friendships f1
          JOIN friendships f2 ON f2.owner_player_id = f1.friend_player_id AND f2.friend_player_id = f1.owner_player_id
          JOIN players p ON p.player_id = f1.friend_player_id
          WHERE f1.owner_player_id = ?
        `).bind(viewerRow.playerId).all();
        const mutualSet = new Set(((mutRes && mutRes.results) || []).map((r) => r.handle).filter(Boolean));
        if (mutualSet.has(handle)) {
          const mutualMsgs = allMsgs.filter((m) => m.authorHandle === viewerHandle || m.authorHandle === handle || mutualSet.has(m.authorHandle));
          const visibleRootIds = new Set(mutualMsgs.filter((m) => !m.parentId).map((m) => m.id));
          messages = mutualMsgs.filter((m) => !m.parentId || visibleRootIds.has(m.parentId));
        }
      }
    }
  }

  return jsonResponse({
    ok: true,
    visitorView: {
      publicHandle: row.publicHandle,
      nickname: row.nickname,
      level: row.level || 1,
      likes: Number(likeRow && likeRow.cnt) || Number(cottage.likesReceived) || 0,
      cottage: {
        activeHouseId: cottage.activeHouseId || null,
        placed: cottage.placed || {},
        placedItems: Array.isArray(cottage.placedItems) ? cottage.placedItems : undefined
      },
      messages
    }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const action = String(body.action || 'like');
  const targetHandle = String(body.targetHandle || '').trim().slice(0, 24);

  if (action === 'message') {
    const authorHandle = String(body.authorHandle || '').trim().slice(0, 24);
    const content = String(body.content || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (!targetHandle || !authorHandle || !content) {
      return jsonResponse({ ok: false, error: 'INVALID_MESSAGE_PARAMS' }, 400);
    }
    const playersRes = await env.DB.prepare(
      'SELECT player_id, public_handle, nickname, level FROM players WHERE public_handle IN (?, ?)'
    ).bind(targetHandle, authorHandle).all();
    const byHandle = new Map(((playersRes && playersRes.results) || []).map((p) => [p.public_handle, p]));
    const hostP = byHandle.get(targetHandle);
    const authorP = byHandle.get(authorHandle);
    if (!hostP || !authorP) {
      return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);
    }
    if (hostP.player_id !== authorP.player_id) {
      const fCheck = await env.DB.prepare(`
        SELECT 1 FROM friendships f1
        JOIN friendships f2 ON f2.owner_player_id = f1.friend_player_id AND f2.friend_player_id = f1.owner_player_id
        WHERE f1.owner_player_id = ? AND f1.friend_player_id = ? LIMIT 1
      `).bind(authorP.player_id, hostP.player_id).first();
      if (!fCheck) {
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
      replyToNickname = String(body.replyToNickname || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 24);
    }
    const msgId = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const now = Date.now();
    const authorNickname = String(authorP.nickname || body.authorNickname || authorHandle).slice(0, 24);
    const authorLevel = Number(authorP.level || body.authorLevel) || 1;
    await env.DB.prepare(
      'INSERT INTO cottage_messages (message_id, target_handle, parent_id, reply_to_nickname, author_handle, author_nickname, author_level, content, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(msgId, targetHandle, parentId, replyToNickname, authorHandle, authorNickname, authorLevel, content, now).run();
    return jsonResponse({
      ok: true,
      message: { id: msgId, parentId, replyToNickname, authorHandle, authorNickname, authorLevel, text: content, createdAt: now }
    });
  }

  if (action === 'delete_message') {
    const messageId = String(body.messageId || '').trim().slice(0, 48);
    const requesterHandle = String(body.requesterHandle || '').trim().slice(0, 24);
    if (!messageId || !requesterHandle) return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);
    await env.DB.prepare(
      'DELETE FROM cottage_messages WHERE (message_id = ? OR parent_id = ?) AND (target_handle = ? OR author_handle = ?)'
    ).bind(messageId, messageId, requesterHandle, requesterHandle).run();
    return jsonResponse({ ok: true });
  }

  const likerHandle = String(body.likerHandle || '').trim().slice(0, 24);
  if (!targetHandle || !likerHandle || targetHandle === likerHandle) {
    return jsonResponse({ ok: false, error: 'INVALID_HANDLES' }, 400);
  }
  const d = new Date();
  const dayKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  const res = await env.DB.prepare(
    'INSERT OR IGNORE INTO cottage_likes (target_handle, liker_handle, day_key, created_at) VALUES (?, ?, ?, ?)'
  ).bind(targetHandle, likerHandle, dayKey, Date.now()).run();

  if (!res.meta || res.meta.changes < 1) {
    return jsonResponse({ ok: false, error: 'ALREADY_LIKED_TODAY' }, 409);
  }
  return jsonResponse({ ok: true });
}
