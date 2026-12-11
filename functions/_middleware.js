import {
  PLAYER_COOKIE,
  clearCookieHeader,
  getPlayerSession,
  isSecureRequest,
  jsonResponse
} from '../cloudflare/auth-lib.js';

const STATIC_EXT_RE = /\.(?:js|mjs|css|png|jpe?g|gif|svg|webp|ico|glb|gltf|bin|mp3|wav|ogg|mp4|json|woff2?|ttf|map|txt|md|pptx)$/i;

const PUBLIC_PATHS = new Set([
  '/',
  '/index',
  '/index/',
  '/index.html',
  '/admin',
  '/admin/',
  '/admin.html'
]);

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  if (
    STATIC_EXT_RE.test(path) ||
    PUBLIC_PATHS.has(path) ||
    path.startsWith('/api/auth/') ||
    path.startsWith('/api/admin/')
  ) {
    return next();
  }

  const isApi = path.startsWith('/api/');
  if (isApi && request.method === 'OPTIONS') {
    return next();
  }

  const session = await getPlayerSession(request, env);
  let account = null;
  if (session && env && env.DB) {
    account = await env.DB.prepare(
      'SELECT player_id, nickname, status, must_change_password FROM player_accounts WHERE player_id = ? LIMIT 1'
    ).bind(session.playerId).first();
  }

  const clearCookie = clearCookieHeader(PLAYER_COOKIE, {
    secure: isSecureRequest(request),
    sameSite: 'Lax'
  });

  if (!session || !account) {
    if (isApi) {
      return jsonResponse(
        { error: 'AUTH_REQUIRED', message: '请先登录账号 / Please sign in first.' },
        401,
        session ? { 'Set-Cookie': clearCookie } : {}
      );
    }
    const target = new URL('/?auth=required', url.origin);
    return new Response(null, {
      status: 302,
      headers: {
        Location: target.toString(),
        ...(session ? { 'Set-Cookie': clearCookie } : {})
      }
    });
  }

  if (account.status !== 'active') {
    if (isApi) {
      return jsonResponse(
        { error: 'ACCOUNT_SUSPENDED', message: '该账号已被暂停使用 / Account suspended.' },
        403,
        { 'Set-Cookie': clearCookie }
      );
    }
    const target = new URL('/?auth=suspended', url.origin);
    return new Response(null, {
      status: 302,
      headers: { Location: target.toString(), 'Set-Cookie': clearCookie }
    });
  }

  if (account.must_change_password) {
    if (isApi) {
      return jsonResponse(
        { error: 'PASSWORD_CHANGE_REQUIRED', message: '请先修改临时密码 / Please set a new password first.' },
        403
      );
    }
    const target = new URL('/?auth=change_password', url.origin);
    return Response.redirect(target.toString(), 302);
  }

  context.data = context.data || {};
  context.data.session = {
    playerId: account.player_id,
    nickname: account.nickname
  };

  return next();
}
