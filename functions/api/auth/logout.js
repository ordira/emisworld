import {
  PLAYER_COOKIE,
  clearCookieHeader,
  ensureSessionSchema,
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
      await ensureSessionSchema(env.DB);
      const session = await getPlayerSession(request, env);
      const accountId = session ? String(session.accountId || session.playerId || '').trim() : '';
      const sid = session ? String(session.sid || '').trim() : '';
      if (accountId && sid) {
        const res = await env.DB.prepare(
          'UPDATE player_accounts SET active_session_id = NULL WHERE player_id = ? AND active_session_id = ?'
        ).bind(accountId, sid).run();
        if (res && res.meta && res.meta.changes > 0) {
          antiAddiction = await evaluateAndAdvanceAntiAddiction(env.DB, accountId, {
            mode: 'logout',
            forcePersist: true
          });
          if (session.playerId) {
            await env.DB.prepare('DELETE FROM room_presence WHERE player_id = ?')
              .bind(String(session.playerId)).run().catch(() => {});
            await env.DB.prepare('DELETE FROM chat_presence WHERE player_id = ?')
              .bind(String(session.playerId)).run().catch(() => {});
          }
          await env.DB.prepare(
            'DELETE FROM chat_presence WHERE player_id IN (SELECT player_id FROM account_room_profiles WHERE account_id = ?)'
          ).bind(accountId).run().catch(() => {});
        }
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
