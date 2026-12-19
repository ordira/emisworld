import {
  PLAYER_COOKIE,
  PLAYER_SESSION_TTL_MS,
  SECURITY_QUESTIONS,
  checkActiveSession,
  clearCookieHeader,
  ensureSessionSchema,
  getPlayerSession,
  isSecureRequest,
  jsonResponse,
  parseCookies
} from '../../../cloudflare/auth-lib.js';
import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  getActiveRoom,
  listAccountRoomSummaries,
  listActiveRooms,
  resolveOrCreateRoomPlayer,
  sanitizeRoomCode
} from '../../../cloudflare/room-lib.js';
import {
  ensureAntiAddictionSchema,
  evaluateAndAdvanceAntiAddiction,
  resolveAccountGender
} from '../../../cloudflare/anti-addiction-lib.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }

  await ensureRoomsSchema(env.DB);
  await ensureAntiAddictionSchema(env.DB);
  await ensureSessionSchema(env.DB);
  const configured = Boolean(env.SESSION_SECRET);
  const hadCookie = Boolean(parseCookies(request)[PLAYER_COOKIE]);
  const session = await getPlayerSession(request, env);
  if (!session) {
    const rooms = await listActiveRooms(env.DB);
    const headers = hadCookie
      ? { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
      : {};
    const url = new URL(request.url);
    const checkCooldownNick = String(url.searchParams.get('checkCooldownNick') || '').trim();
    let cooldownExtra = {};
    if (checkCooldownNick && checkCooldownNick.length <= 32) {
      const cdRow = await env.DB.prepare(
        'SELECT anti_addiction_cooldown_until FROM player_accounts WHERE nickname_lower = ? LIMIT 1'
      ).bind(checkCooldownNick.toLowerCase()).first();
      const until = Math.max(0, Number(cdRow && cdRow.anti_addiction_cooldown_until) || 0);
      const active = until > Date.now();
      cooldownExtra = {
        cooldownChecked: true,
        cooldownActive: active,
        cooldownUntil: active ? until : 0
      };
    }
    return jsonResponse(
      {
        authenticated: false,
        expired: hadCookie,
        configured,
        rooms,
        questions: SECURITY_QUESTIONS,
        ...cooldownExtra
      },
      200,
      headers
    );
  }

  const accountId = String(session.accountId || session.playerId || '').trim();
  const row = await env.DB.prepare(
    'SELECT player_id, nickname, status, must_change_password, player_gender, active_session_id FROM player_accounts WHERE player_id = ? LIMIT 1'
  ).bind(accountId).first();

  if (!row) {
    const rooms = await listActiveRooms(env.DB);
    return jsonResponse(
      { authenticated: false, configured, rooms, questions: SECURITY_QUESTIONS },
      200,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  if (row.status !== 'active') {
    const rooms = await listActiveRooms(env.DB);
    return jsonResponse(
      { authenticated: false, suspended: true, configured, rooms, questions: SECURITY_QUESTIONS },
      200,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  const sessCheck = checkActiveSession(session, row);
  if (!sessCheck.ok) {
    const rooms = await listActiveRooms(env.DB);
    return jsonResponse(
      {
        authenticated: false,
        expired: sessCheck.reason === 'SESSION_EXPIRED',
        replaced: sessCheck.reason === 'SESSION_REPLACED',
        reason: sessCheck.reason,
        configured,
        rooms,
        questions: SECURITY_QUESTIONS
      },
      200,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  const aa = await evaluateAndAdvanceAntiAddiction(env.DB, row.player_id, { mode: 'heartbeat' });
  if (aa.blocked) {
    const rooms = await listActiveRooms(env.DB);
    return jsonResponse(
      {
        authenticated: false,
        antiAddictionCooldown: true,
        cooldownUntil: aa.cooldownUntil,
        remainingCooldownMs: aa.remainingCooldownMs,
        configured,
        rooms,
        questions: SECURITY_QUESTIONS
      },
      200,
      { 'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, { secure: isSecureRequest(request), sameSite: 'Lax' }) }
    );
  }

  const requestedRoom = sanitizeRoomCode(session.roomCode) || DEFAULT_ROOM_CODE;
  let activeRoom = await getActiveRoom(env.DB, requestedRoom);
  let roomClosed = false;
  if (!activeRoom) {
    roomClosed = true;
    activeRoom = await getActiveRoom(env.DB, DEFAULT_ROOM_CODE);
  }

  const playerGender = await resolveAccountGender(env.DB, row);

  const resolved = await resolveOrCreateRoomPlayer(
    env.DB,
    { accountId: row.player_id, nickname: row.nickname, playerAge: aa.age, playerGender },
    activeRoom ? activeRoom.roomCode : DEFAULT_ROOM_CODE
  );
  const rooms = await listAccountRoomSummaries(env.DB, row.player_id);
  const loginAt = Number(session.loginAt || session.iat || Date.now());
  const sessionExpiresAt = Math.min(Number(session.exp || Infinity), loginAt + PLAYER_SESSION_TTL_MS);

  return jsonResponse({
    authenticated: true,
    configured,
    roomClosed,
    sessionExpiresAt,
    antiAddiction: aa,
    account: {
      accountId: row.player_id,
      playerId: resolved.ok ? resolved.player.playerId : row.player_id,
      nickname: row.nickname,
      playerAge: aa.age,
      ...(playerGender ? { playerGender } : {}),
      roomCode: resolved.ok ? resolved.room.roomCode : DEFAULT_ROOM_CODE,
      roomName: resolved.ok ? resolved.room.name : 'Wind Valley · Main Server',
      publicHandle: resolved.ok ? resolved.player.publicHandle : '',
      uniqueId: resolved.ok ? resolved.player.uniqueId : '',
      status: row.status,
      mustChangePassword: Boolean(row.must_change_password)
    },
    rooms,
    questions: SECURITY_QUESTIONS
  });
}
