import {
  PLAYER_COOKIE,
  PLAYER_SESSION_TTL_SEC,
  SESSION_EXPIRED_MSG,
  SESSION_REPLACED_MSG,
  buildCookieHeader,
  checkActiveSession,
  clearCookieHeader,
  ensureSessionSchema,
  getPlayerSession,
  isSecureRequest,
  jsonResponse,
  signToken
} from '../../../cloudflare/auth-lib.js';
import {
  ensureRoomsSchema,
  listAccountRoomSummaries,
  resolveOrCreateRoomPlayer,
  sanitizeRoomCode
} from '../../../cloudflare/room-lib.js';
import {
  buildCooldownMessage,
  ensureAntiAddictionSchema,
  evaluateAndAdvanceAntiAddiction,
  resolveAccountGender
} from '../../../cloudflare/anti-addiction-lib.js';

export async function onRequestPost(context) {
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

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
  }

  const accountId = String(session.accountId || session.playerId || '').trim();
  const roomCode = sanitizeRoomCode(body.roomCode);
  if (!roomCode) {
    return jsonResponse({ ok: false, error: 'ROOM_UNAVAILABLE', message: '无效的房间号 / Invalid room code.' }, 400);
  }

  await ensureRoomsSchema(env.DB);
  await ensureAntiAddictionSchema(env.DB);
  await ensureSessionSchema(env.DB);
  const acc = await env.DB.prepare(
    'SELECT player_id, nickname, status, must_change_password, player_gender, active_session_id FROM player_accounts WHERE player_id = ? LIMIT 1'
  ).bind(accountId).first();

  if (!acc || acc.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_UNAVAILABLE', message: '账号不可用 / Account unavailable.' }, 403);
  }

  const sessCheck = checkActiveSession(session, acc);
  if (!sessCheck.ok) {
    const isReplaced = sessCheck.reason === 'SESSION_REPLACED';
    return jsonResponse(
      {
        ok: false,
        error: sessCheck.reason,
        message: isReplaced ? SESSION_REPLACED_MSG : SESSION_EXPIRED_MSG
      },
      401,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  const aa = await evaluateAndAdvanceAntiAddiction(env.DB, acc.player_id, { mode: 'heartbeat' });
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
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  const playerGender = await resolveAccountGender(env.DB, acc);

  const resolved = await resolveOrCreateRoomPlayer(
    env.DB,
    { accountId: acc.player_id, nickname: acc.nickname, playerAge: aa.age, playerGender },
    roomCode
  );
  if (!resolved.ok) {
    return jsonResponse({ ok: false, error: resolved.error, message: resolved.message }, 400);
  }

  const now = Date.now();
  const loginAt = Number(session.loginAt || session.iat || now);
  const expiresAt = loginAt + PLAYER_SESSION_TTL_SEC * 1000;
  const remainingMs = expiresAt - now;
  if (remainingMs <= 0) {
    return jsonResponse(
      {
        ok: false,
        error: 'SESSION_EXPIRED',
        message: '登录已超过 24 小时，请重新登录 / Your 24-hour session expired. Please sign in again.'
      },
      401,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  const token = await signToken(
    {
      role: 'player',
      sid: session.sid,
      accountId: acc.player_id,
      playerId: resolved.player.playerId,
      roomCode: resolved.room.roomCode,
      nickname: acc.nickname,
      loginAt,
      exp: expiresAt
    },
    env.SESSION_SECRET
  );

  const rooms = await listAccountRoomSummaries(env.DB, acc.player_id);

  return jsonResponse(
    {
      ok: true,
      isNewCharacter: Boolean(resolved.isNewCharacter),
      sessionExpiresAt: expiresAt,
      antiAddiction: aa,
      account: {
        accountId: acc.player_id,
        playerId: resolved.player.playerId,
        nickname: acc.nickname,
        playerAge: aa.age,
        ...(playerGender ? { playerGender } : {}),
        roomCode: resolved.room.roomCode,
        roomName: resolved.room.name,
        publicHandle: resolved.player.publicHandle,
        uniqueId: resolved.player.uniqueId,
        status: acc.status,
        mustChangePassword: Boolean(acc.must_change_password)
      },
      rooms
    },
    200,
    {
      'Set-Cookie': buildCookieHeader(PLAYER_COOKIE, token, {
        maxAge: Math.max(1, Math.floor(remainingMs / 1000)),
        secure: isSecureRequest(request),
        sameSite: 'Lax'
      })
    }
  );
}
