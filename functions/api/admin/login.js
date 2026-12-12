import {
  ADMIN_COOKIE,
  ADMIN_SESSION_TTL_SEC,
  buildCookieHeader,
  isSecureRequest,
  jsonResponse,
  signToken,
  verifyAdminPassword
} from '../../../cloudflare/auth-lib.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.SESSION_SECRET) {
    return jsonResponse(
      {
        ok: false,
        error: 'ADMIN_NOT_CONFIGURED',
        message: 'SESSION_SECRET is not configured in Cloudflare Workers Runtime Secrets.'
      },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
  }

  const check = await verifyAdminPassword(body.password, env);
  if (!check.configured) {
    return jsonResponse(
      {
        ok: false,
        error: 'ADMIN_NOT_CONFIGURED',
        message: 'ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) is not configured in Cloudflare Workers Runtime Secrets.'
      },
      503
    );
  }

  if (!check.ok) {
    return jsonResponse({ ok: false, error: 'INVALID_ADMIN_PASSWORD', message: 'Invalid admin password.' }, 401);
  }

  const now = Date.now();
  const token = await signToken(
    { role: 'admin', exp: now + ADMIN_SESSION_TTL_SEC * 1000 },
    env.SESSION_SECRET
  );

  return jsonResponse(
    { ok: true },
    200,
    {
      'Set-Cookie': buildCookieHeader(ADMIN_COOKIE, token, {
        maxAge: ADMIN_SESSION_TTL_SEC,
        secure: isSecureRequest(request),
        sameSite: 'Strict'
      })
    }
  );
}
