import {
  PLAYER_COOKIE,
  SESSION_EXPIRED_MSG,
  SESSION_REPLACED_MSG,
  checkActiveSession,
  clearCookieHeader,
  ensureSessionSchema,
  getPlayerSession,
  isSecureRequest,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';
import {
  buildCooldownMessage,
  evaluateAndAdvanceAntiAddiction
} from '../../../cloudflare/anti-addiction-lib.js';

async function handleHeartbeat(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  if (!env.SESSION_SECRET) {
    return jsonResponse({ error: 'SERVER_NOT_CONFIGURED', message: 'SESSION_SECRET is not configured on Cloudflare.' }, 503);
  }

  const session = await getPlayerSession(request, env);
  if (!session) {
    return jsonResponse({ ok: false, error: 'AUTH_REQUIRED', message: '请先登录 / Please sign in first.' }, 401);
  }

  await ensureSessionSchema(env.DB);
  const accountId = String(session.accountId || session.playerId || '').trim();
  const clearCookie = clearCookieHeader(PLAYER_COOKIE, {
    secure: isSecureRequest(request),
    sameSite: 'Lax'
  });

  const accRow = await env.DB.prepare(
    'SELECT player_id, status, active_session_id FROM player_accounts WHERE player_id = ? LIMIT 1'
  ).bind(accountId).first();

  if (!accRow) {
    return jsonResponse({ ok: false, error: 'AUTH_REQUIRED', message: '账号不存在 / Account not found.' }, 401, { 'Set-Cookie': clearCookie });
  }

  if (accRow.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_SUSPENDED', message: '该账号已被暂停使用 / Account suspended.' }, 403, { 'Set-Cookie': clearCookie });
  }

  const sessCheck = checkActiveSession(session, accRow);
  if (!sessCheck.ok) {
    const isReplaced = sessCheck.reason === 'SESSION_REPLACED';
    return jsonResponse(
      {
        ok: false,
        error: sessCheck.reason,
        message: isReplaced ? SESSION_REPLACED_MSG : SESSION_EXPIRED_MSG
      },
      401,
      { 'Set-Cookie': clearCookie }
    );
  }

  const aa = await evaluateAndAdvanceAntiAddiction(env.DB, accountId, {
    mode: 'heartbeat',
    forcePersist: true
  });

  if (aa.notFound) {
    return jsonResponse({ ok: false, error: 'AUTH_REQUIRED', message: '账号不存在 / Account not found.' }, 401, { 'Set-Cookie': clearCookie });
  }

  if (aa.blocked) {
    return jsonResponse(
      {
        ok: false,
        error: 'ANTI_ADDICTION_COOLDOWN',
        cooldownUntil: aa.cooldownUntil,
        remainingCooldownMs: aa.remainingCooldownMs,
        antiAddiction: aa,
        message: buildCooldownMessage(aa.remainingCooldownMs)
      },
      403,
      { 'Set-Cookie': clearCookie }
    );
  }

  return jsonResponse({ ok: true, antiAddiction: aa });
}

export async function onRequestGet(context) {
  return handleHeartbeat(context);
}

export async function onRequestPost(context) {
  return handleHeartbeat(context);
}
