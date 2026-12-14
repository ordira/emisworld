import {
  PLAYER_COOKIE,
  PLAYER_SESSION_TTL_SEC,
  SESSION_EXPIRED_MSG,
  SESSION_REPLACED_MSG,
  buildCookieHeader,
  checkActiveSession,
  clearCookieHeader,
  ensureSessionSchema,
  genSessionId,
  getPlayerSession,
  hashSecret,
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
  const session = await getPlayerSession(request, env);
  if (!session) {
    return jsonResponse({ ok: false, error: 'AUTH_REQUIRED', message: '请先登录 / Please sign in first.' }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const newPassword = String(body.newPassword || '');
  if (newPassword.length < 6 || newPassword.length > 64) {
    return jsonResponse({ ok: false, error: 'INVALID_PASSWORD', message: '新密码需为 6-64 个字符 / New password must be 6-64 characters.' }, 400);
  }

  await ensureSessionSchema(env.DB);
  const accountId = String(session.accountId || session.playerId || '').trim();
  const row = await env.DB.prepare(
    'SELECT player_id, password_hash, status, must_change_password, active_session_id FROM player_accounts WHERE player_id = ? LIMIT 1'
  ).bind(accountId).first();

  if (!row || row.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_UNAVAILABLE', message: '账号不可用 / Account unavailable.' }, 403);
  }

  const sessCheck = checkActiveSession(session, row);
  if (!sessCheck.ok) {
    const isReplaced = sessCheck.reason === 'SESSION_REPLACED';
    return jsonResponse(
      {
        ok: false,
        error: sessCheck.reason,
        message: isReplaced ? SESSION_REPLACED_MSG : SESSION_EXPIRED_MSG
      },
      401,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  if (!row.must_change_password) {
    const currentPassword = String(body.currentPassword || '');
    if (!currentPassword || !(await verifySecret(currentPassword, row.password_hash))) {
      return jsonResponse({ ok: false, error: 'WRONG_CURRENT_PASSWORD', message: '原密码不正确 / Current password is incorrect.' }, 401);
    }
  }

  const nextHash = await hashSecret(newPassword);
  const nextSid = genSessionId();
  await env.DB.prepare(
    'UPDATE player_accounts SET password_hash = ?, must_change_password = 0, active_session_id = ? WHERE player_id = ?'
  ).bind(nextHash, nextSid, accountId).run();

  const extraHeaders = {};
  if (env.SESSION_SECRET) {
    const now = Date.now();
    const loginAt = Number(session.loginAt || session.iat || now);
    const expiresAt = Number(session.exp || (loginAt + PLAYER_SESSION_TTL_SEC * 1000));
    const remainingSec = Math.max(1, Math.floor((expiresAt - now) / 1000));
    const token = await signToken(
      {
        role: 'player',
        sid: nextSid,
        accountId,
        playerId: session.playerId,
        roomCode: session.roomCode,
        nickname: session.nickname,
        loginAt,
        exp: expiresAt
      },
      env.SESSION_SECRET
    );
    extraHeaders['Set-Cookie'] = buildCookieHeader(PLAYER_COOKIE, token, {
      maxAge: remainingSec,
      secure: isSecureRequest(request),
      sameSite: 'Lax'
    });
  }

  return jsonResponse({ ok: true }, 200, extraHeaders);
}
