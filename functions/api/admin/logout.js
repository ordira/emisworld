import {
  ADMIN_COOKIE,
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
      'Set-Cookie': clearCookieHeader(ADMIN_COOKIE, {
        secure: isSecureRequest(request),
        sameSite: 'Strict'
      })
    }
  );
}
