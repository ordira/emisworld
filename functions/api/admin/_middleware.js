import {
  getAdminSession,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';

const OPEN_ADMIN_ROUTES = new Set([
  '/api/admin/login',
  '/api/admin/logout',
  '/api/admin/me'
]);

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  if (OPEN_ADMIN_ROUTES.has(url.pathname)) {
    return next();
  }

  const session = await getAdminSession(request, env);
  if (!session) {
    return jsonResponse({ ok: false, error: 'ADMIN_AUTH_REQUIRED', message: 'Admin authentication required.' }, 401);
  }

  context.data = context.data || {};
  context.data.adminSession = session;
  return next();
}
