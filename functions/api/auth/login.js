import {
  PLAYER_COOKIE,
  PLAYER_SESSION_TTL_SEC,
  buildCookieHeader,
  isSecureRequest,
  jsonResponse,
  signToken,
  verifySecret
} from '../../../cloudflare/auth-lib.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  if (!env.SESSION_SECRET) {
    return jsonResponse({ error: 'SERVER_NOT_CONFIGURED', message: 'SESSION_SECRET is not configured on Cloudflare.' }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const nickname = String(body.nickname || '').trim();
  const password = String(body.password || '');
  if (!nickname || !password) {
    return jsonResponse({ ok: false, error: 'MISSING_CREDENTIALS', message: '请输入昵称和密码 / Please enter nickname and password.' }, 400);
  }

  const row = await env.DB.prepare(`
    SELECT a.player_id, a.nickname, a.password_hash, a.status, a.must_change_password, p.public_handle, p.unique_id
    FROM player_accounts a
    LEFT JOIN players p ON p.player_id = a.player_id
    WHERE a.nickname_lower = ?
    LIMIT 1
  `).bind(nickname.toLowerCase()).first();

  if (!row || !(await verifySecret(password, row.password_hash))) {
    return jsonResponse({ ok: false, error: 'INVALID_CREDENTIALS', message: '昵称或密码不正确 / Invalid nickname or password.' }, 401);
  }

  if (row.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_SUSPENDED', message: '该账号已被管理员暂停使用 / This account has been suspended by an administrator.' }, 403);
  }

  const now = Date.now();
  await env.DB.prepare('UPDATE player_accounts SET last_login_at = ? WHERE player_id = ?').bind(now, row.player_id).run();

  const token = await signToken(
    { role: 'player', playerId: row.player_id, nickname: row.nickname, exp: now + PLAYER_SESSION_TTL_SEC * 1000 },
    env.SESSION_SECRET
  );

  return jsonResponse(
    {
      ok: true,
      account: {
        playerId: row.player_id,
        nickname: row.nickname,
        publicHandle: row.public_handle || '',
        uniqueId: row.unique_id || '',
        status: row.status,
        mustChangePassword: Boolean(row.must_change_password)
      }
    },
    200,
    {
      'Set-Cookie': buildCookieHeader(PLAYER_COOKIE, token, {
        maxAge: PLAYER_SESSION_TTL_SEC,
        secure: isSecureRequest(request),
        sameSite: 'Lax'
      })
    }
  );
}
