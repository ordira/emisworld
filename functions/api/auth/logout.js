import {
  PLAYER_COOKIE,
  clearCookieHeader,
  isSecureRequest,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';

export async function onRequestPost(context) {
  const { request } = context;
  return jsonResponse(
    { ok: true },
    200,
    {
      'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, {
        secure: isSecureRequest(request),
        sameSite: 'Lax'
      })
    }
  );
}
