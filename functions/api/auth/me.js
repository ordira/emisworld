import {
  PLAYER_COOKIE,
  SECURITY_QUESTIONS,
  clearCookieHeader,
  getPlayerSession,
  isSecureRequest,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }

  const configured = Boolean(env.SESSION_SECRET);
  const session = await getPlayerSession(request, env);
  if (!session) {
    return jsonResponse({
      authenticated: false,
      configured,
      questions: SECURITY_QUESTIONS
    });
  }

  const row = await env.DB.prepare(`
    SELECT a.player_id, a.nickname, a.status, a.must_change_password, p.public_handle, p.unique_id
    FROM player_accounts a
    LEFT JOIN players p ON p.player_id = a.player_id
    WHERE a.player_id = ?
    LIMIT 1
  `).bind(session.playerId).first();

  if (!row) {
    return jsonResponse(
      { authenticated: false, configured, questions: SECURITY_QUESTIONS },
      200,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  if (row.status !== 'active') {
    return jsonResponse(
      { authenticated: false, suspended: true, configured, questions: SECURITY_QUESTIONS },
      200,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  return jsonResponse({
    authenticated: true,
    configured,
    account: {
      playerId: row.player_id,
      nickname: row.nickname,
      publicHandle: row.public_handle || '',
      uniqueId: row.unique_id || '',
      status: row.status,
      mustChangePassword: Boolean(row.must_change_password)
    },
    questions: SECURITY_QUESTIONS
  });
}
