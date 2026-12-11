import {
  getAdminSession,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const configured = Boolean(
    env && env.SESSION_SECRET && (env.ADMIN_PASSWORD_HASH || env.ADMIN_PASSWORD)
  );
  const session = await getAdminSession(request, env);
  return jsonResponse({
    authenticated: Boolean(session),
    configured
  });
}
