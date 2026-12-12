import {
  PLAYER_COOKIE,
  clearCookieHeader,
  getPlayerSession,
  isSecureRequest,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';
import {
  evaluateAndAdvanceAntiAddiction
} from '../../../cloudflare/anti-addiction-lib.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  let antiAddiction = null;
  try {
    if (env && env.DB && env.SESSION_SECRET) {
      const session = await getPlayerSession(request, env);
      const accountId = session ? String(session.accountId || session.playerId || '').trim() : '';
      if (accountId) {
        antiAddiction = await evaluateAndAdvanceAntiAddiction(env.DB, accountId, {
          mode: 'logout',
          forcePersist: true
        });
      }
    }
  } catch (_) {}

  return jsonResponse(
    { ok: true, ...(antiAddiction ? { antiAddiction } : {}) },
    200,
    {
      'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, {
        secure: isSecureRequest(request),
        sameSite: 'Lax'
      })
    }
  );
}
