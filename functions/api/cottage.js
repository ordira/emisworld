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
  if (!handle) return jsonResponse({ error: 'Missing visit handle' }, 400);

  // NEVER select unique_id or player_id!
  const row = await env.DB.prepare(
    'SELECT public_handle AS publicHandle, nickname, level, cottage_json AS cottageJson FROM players WHERE public_handle = ? LIMIT 1'
  ).bind(handle).first();
  if (!row) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);

  let cottage = {};
  try { cottage = JSON.parse(row.cottageJson || '{}'); } catch {}
  const likeRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM cottage_likes WHERE target_handle = ?').bind(handle).first();
  return jsonResponse({
    ok: true,
    visitorView: {
      publicHandle: row.publicHandle,
      nickname: row.nickname,
      level: row.level || 1,
      likes: Number(likeRow && likeRow.cnt) || Number(cottage.likesReceived) || 0,
      cottage: {
        activeHouseId: cottage.activeHouseId || null,
        placed: cottage.placed || {}
      }
    }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const targetHandle = String(body.targetHandle || '').trim().slice(0, 24);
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
