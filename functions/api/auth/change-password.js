import {
  getPlayerSession,
  hashSecret,
  jsonResponse,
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

  const accountId = String(session.accountId || session.playerId || '').trim();
  const row = await env.DB.prepare(
    'SELECT player_id, password_hash, status, must_change_password FROM player_accounts WHERE player_id = ? LIMIT 1'
  ).bind(accountId).first();

  if (!row || row.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_UNAVAILABLE', message: '账号不可用 / Account unavailable.' }, 403);
  }

  if (!row.must_change_password) {
    const currentPassword = String(body.currentPassword || '');
    if (!currentPassword || !(await verifySecret(currentPassword, row.password_hash))) {
      return jsonResponse({ ok: false, error: 'WRONG_CURRENT_PASSWORD', message: '原密码不正确 / Current password is incorrect.' }, 401);
    }
  }

  const nextHash = await hashSecret(newPassword);
  await env.DB.prepare(
    'UPDATE player_accounts SET password_hash = ?, must_change_password = 0 WHERE player_id = ?'
  ).bind(nextHash, accountId).run();

  return jsonResponse({ ok: true });
}
