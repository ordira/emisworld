import {
  PLAYER_COOKIE,
  PLAYER_SESSION_TTL_SEC,
  buildCookieHeader,
  ensureSessionSchema,
  genSessionId,
  isSecureRequest,
  jsonResponse,
  signToken,
  verifySecret
} from '../../../cloudflare/auth-lib.js';
import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  getActiveRoom,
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

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const nickname = String(body.nickname || '').trim();
  const password = String(body.password || '');
  if (!nickname || !password) {
    return jsonResponse({ ok: false, error: 'MISSING_CREDENTIALS', message: '请输入昵称和密码 / Please enter nickname and password.' }, 400);
  }

  await ensureRoomsSchema(env.DB);
  await ensureAntiAddictionSchema(env.DB);
  await ensureSessionSchema(env.DB);

  const hasRoomParam = body.roomCode !== undefined && body.roomCode !== null && String(body.roomCode).trim() !== '';
  const requestedRoom = hasRoomParam ? sanitizeRoomCode(body.roomCode) : DEFAULT_ROOM_CODE;
  const activeRoom = requestedRoom ? await getActiveRoom(env.DB, requestedRoom) : null;
  if (!activeRoom) {
    return jsonResponse({ ok: false, error: 'ROOM_UNAVAILABLE', message: '该房间未开放或已关闭 / This server room is not open.' }, 400);
  }

  const row = await env.DB.prepare(`
    SELECT player_id, nickname, password_hash, status, must_change_password, player_gender
    FROM player_accounts
    WHERE nickname_lower = ?
    LIMIT 1
  `).bind(nickname.toLowerCase()).first();

  if (!row || !(await verifySecret(password, row.password_hash))) {
    return jsonResponse({ ok: false, error: 'INVALID_CREDENTIALS', message: '昵称或密码不正确 / Invalid nickname or password.' }, 401);
  }

  if (row.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_SUSPENDED', message: '该账号已被管理员暂停使用 / This account has been suspended by an administrator.' }, 403);
  }

  const now = Date.now();
  const aa = await evaluateAndAdvanceAntiAddiction(env.DB, row.player_id, {
    mode: 'login',
    now
  });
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
      403
    );
  }

  const playerGender = await resolveAccountGender(env.DB, row);

  const resolved = await resolveOrCreateRoomPlayer(
    env.DB,
    { accountId: row.player_id, nickname: row.nickname, playerAge: aa.age, playerGender },
    activeRoom.roomCode
  );
  if (!resolved.ok) {
    return jsonResponse({ ok: false, error: resolved.error, message: resolved.message }, 400);
  }

  const expiresAt = now + PLAYER_SESSION_TTL_SEC * 1000;
  const sid = genSessionId();
  await env.DB.prepare('UPDATE player_accounts SET last_login_at = ?, active_session_id = ? WHERE player_id = ?').bind(now, sid, row.player_id).run();

  const token = await signToken(
    {
      role: 'player',
      sid,
      accountId: row.player_id,
      playerId: resolved.player.playerId,
      roomCode: resolved.room.roomCode,
      nickname: row.nickname,
      loginAt: now,
      exp: expiresAt
    },
    env.SESSION_SECRET
  );

  const rooms = await listAccountRoomSummaries(env.DB, row.player_id);

  return jsonResponse(
    {
      ok: true,
      isNewCharacter: Boolean(resolved.isNewCharacter),
      sessionExpiresAt: expiresAt,
      antiAddiction: aa,
      account: {
        accountId: row.player_id,
        playerId: resolved.player.playerId,
        nickname: row.nickname,
        playerAge: aa.age,
        ...(playerGender ? { playerGender } : {}),
        roomCode: resolved.room.roomCode,
        roomName: resolved.room.name,
        publicHandle: resolved.player.publicHandle,
        uniqueId: resolved.player.uniqueId,
        status: row.status,
        mustChangePassword: Boolean(row.must_change_password)
      },
      rooms
    },
    200,
    {
      'Set-Cookie': buildCookieHeader(PLAYER_COOKIE, token, {
        maxAge: PLAYER_SESSION_TTL_SEC,
        secure: isSecureRequest(request),
        sameSite: 'Lax'
      })
    }
  );
}
