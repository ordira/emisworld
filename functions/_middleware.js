import {
  PLAYER_COOKIE,
  clearCookieHeader,
  getPlayerSession,
  isSecureRequest,
  jsonResponse,
  parseCookies
} from '../cloudflare/auth-lib.js';
import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  getActiveRoom,
  resolveOrCreateRoomPlayer,
  sanitizeRoomCode
} from '../cloudflare/room-lib.js';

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

  const cookies = parseCookies(request);
  const hadCookie = Boolean(cookies[PLAYER_COOKIE]);
  const session = await getPlayerSession(request, env);
  const accountId = session ? String(session.accountId || session.playerId || '').trim() : '';
  let account = null;
  if (session && accountId && env && env.DB) {
    account = await env.DB.prepare(
      'SELECT player_id, nickname, status, must_change_password FROM player_accounts WHERE player_id = ? LIMIT 1'
    ).bind(accountId).first();
  }

  const clearCookie = clearCookieHeader(PLAYER_COOKIE, {
    secure: isSecureRequest(request),
    sameSite: 'Lax'
  });

  if (!session || !account) {
    const expired = Boolean(hadCookie && !session);
    if (isApi) {
      return jsonResponse(
        {
          error: expired ? 'SESSION_EXPIRED' : 'AUTH_REQUIRED',
          message: expired
            ? '登录已超过 24 小时，请重新登录 / Your 24-hour session expired. Please sign in again.'
            : '请先登录账号 / Please sign in first.'
        },
        401,
        hadCookie ? { 'Set-Cookie': clearCookie } : {}
      );
    }
    const target = new URL(expired ? '/?auth=expired' : '/?auth=required', url.origin);
    return new Response(null, {
      status: 302,
      headers: {
        Location: target.toString(),
        ...(hadCookie ? { 'Set-Cookie': clearCookie } : {})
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

  await ensureRoomsSchema(env.DB);
  const roomCode = sanitizeRoomCode(session.roomCode) || DEFAULT_ROOM_CODE;
  const activeRoom = await getActiveRoom(env.DB, roomCode);
  if (!activeRoom) {
    if (isApi) {
      return jsonResponse(
        { error: 'ROOM_CLOSED', message: '该房间已关闭，请切换至开放的房间 / This room is closed. Please switch to an open server.' },
        403
      );
    }
    const target = new URL('/?auth=room_closed', url.origin);
    return Response.redirect(target.toString(), 302);
  }

  const resolved = await resolveOrCreateRoomPlayer(
    env.DB,
    { accountId: account.player_id, nickname: account.nickname },
    roomCode
  );
  if (!resolved.ok) {
    if (isApi) {
      return jsonResponse({ error: resolved.error || 'ROOM_UNAVAILABLE', message: resolved.message }, 403);
    }
    const target = new URL('/?auth=room_closed', url.origin);
    return Response.redirect(target.toString(), 302);
  }

  context.data = context.data || {};
  context.data.session = {
    accountId: account.player_id,
    playerId: resolved.player.playerId,
    roomCode: resolved.room.roomCode,
    nickname: account.nickname
  };

  return next();
}
