import {
  PLAYER_COOKIE,
  PLAYER_SESSION_TTL_SEC,
  buildCookieHeader,
  ensureSessionSchema,
  genPlayerId,
  genSessionId,
  hashSecret,
  isSecureRequest,
  isValidQuestionId,
  jsonResponse,
  normalizeAnswer,
  signToken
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
  DEFAULT_AGE,
  ensureAntiAddictionSchema,
  evaluateAndAdvanceAntiAddiction,
  normalizeAge,
  normalizeGender
} from '../../../cloudflare/anti-addiction-lib.js';
import {
  PLAYER_INVITE_REWARD_GOLD,
  ensureSocialChatSchema,
  genId
} from '../../../cloudflare/social-chat-lib.js';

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

  const nickname = String(body.nickname || '').replace(/[\x00-\x1f]/g, '').trim();
  if (!/^[A-Za-z0-9]{2,16}$/.test(nickname)) {
    return jsonResponse({
      ok: false,
      error: 'INVALID_NICKNAME',
      message: '昵称只能包含英文字母和数字（2-16位），不允许特殊符号或其他文字 / Nickname must be 2-16 letters and numbers only (no symbols or other characters).'
    }, 400);
  }
  const nicknameLower = nickname.toLowerCase();

  const password = String(body.password || '');
  if (password.length < 6 || password.length > 64) {
    return jsonResponse({ ok: false, error: 'INVALID_PASSWORD', message: '密码需为 6-64 个字符 / Password must be 6-64 characters.' }, 400);
  }

  const inviteCode = String(body.inviteCode || '').trim().toUpperCase().slice(0, 32);
  if (!inviteCode) {
    return jsonResponse({ ok: false, error: 'MISSING_INVITE', message: '请输入邀请码 / Please enter an invitation code.' }, 400);
  }

  const secQ1 = String(body.secQ1 || '').trim();
  const secQ2 = String(body.secQ2 || '').trim();
  if (!isValidQuestionId(secQ1) || !isValidQuestionId(secQ2) || secQ1 === secQ2) {
    return jsonResponse({ ok: false, error: 'INVALID_QUESTIONS', message: '请选择两个不同的密保问题 / Please pick two different security questions.' }, 400);
  }

  const secA1 = normalizeAnswer(body.secA1);
  const secA2 = normalizeAnswer(body.secA2);
  if (secA1.length < 1 || secA1.length > 80 || secA2.length < 1 || secA2.length > 80) {
    return jsonResponse({ ok: false, error: 'INVALID_ANSWERS', message: '请填写两个密保问题的答案 / Please answer both security questions.' }, 400);
  }

  await ensureRoomsSchema(env.DB);
  await ensureAntiAddictionSchema(env.DB);
  await ensureSessionSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  const playerAge = normalizeAge(body.playerAge) ?? DEFAULT_AGE;
  const playerGender = normalizeGender(body.playerGender) || 'girl';

  const hasRoomParam = body.roomCode !== undefined && body.roomCode !== null && String(body.roomCode).trim() !== '';
  const requestedRoom = hasRoomParam ? sanitizeRoomCode(body.roomCode) : DEFAULT_ROOM_CODE;
  const activeRoom = requestedRoom ? await getActiveRoom(env.DB, requestedRoom) : null;
  if (!activeRoom) {
    return jsonResponse({ ok: false, error: 'ROOM_UNAVAILABLE', message: '该房间未开放或已关闭 / This server room is not open.' }, 400);
  }

  const dupAcc = await env.DB.prepare(
    'SELECT player_id FROM player_accounts WHERE nickname_lower = ? LIMIT 1'
  ).bind(nicknameLower).first();
  const dupPlayer = await env.DB.prepare(
    'SELECT player_id FROM players WHERE room_code = ? AND nickname_lower = ? LIMIT 1'
  ).bind(activeRoom.roomCode, nicknameLower).first();
  if (dupAcc || dupPlayer) {
    return jsonResponse({ ok: false, error: 'NICKNAME_TAKEN', message: '这个昵称已被使用，请换一个 / This nickname is already taken.' }, 409);
  }

  const now = Date.now();
  const inviteUpdate = await env.DB.prepare(`
    UPDATE invite_codes
    SET used_count = used_count + 1
    WHERE code = ?
      AND active = 1
      AND (expires_at IS NULL OR expires_at > ?)
      AND (max_uses = 0 OR used_count < max_uses)
  `).bind(inviteCode, now).run();

  if (!inviteUpdate || !inviteUpdate.meta || inviteUpdate.meta.changes !== 1) {
    const existingInvite = await env.DB.prepare(
      'SELECT code, active, max_uses, used_count, expires_at FROM invite_codes WHERE code = ? LIMIT 1'
    ).bind(inviteCode).first();
    let msg = '邀请码无效 / Invalid invitation code.';
    if (existingInvite) {
      if (!existingInvite.active) msg = '该邀请码已被停用 / This invitation code has been disabled.';
      else if (existingInvite.expires_at && existingInvite.expires_at <= now) msg = '该邀请码已过期 / This invitation code has expired.';
      else if (existingInvite.max_uses > 0 && existingInvite.used_count >= existingInvite.max_uses) msg = '该邀请码使用次数已用完 / This invitation code has reached its usage limit.';
    }
    return jsonResponse({ ok: false, error: 'INVALID_INVITE', message: msg }, 400);
  }

  const inviteRow = await env.DB.prepare(
    'SELECT code, owner_account_id, owner_player_id, owner_room_code FROM invite_codes WHERE code = ? LIMIT 1'
  ).bind(inviteCode).first();

  const accountId = genPlayerId();
  let createdPlayerId = '';
  let inviteBonus = null;

  try {
    const [passwordHash, secA1Hash, secA2Hash] = await Promise.all([
      hashSecret(password),
      hashSecret(secA1),
      hashSecret(secA2)
    ]);

    const sid = genSessionId();
    await env.DB.prepare(`
      INSERT INTO player_accounts (
        player_id, nickname, nickname_lower, password_hash, status, must_change_password,
        sec_q1, sec_a1_hash, sec_q2, sec_a2_hash,
        failed_recovery_count, recovery_locked_until, invite_code_used,
        player_age, player_gender, anti_addiction_online_ms, anti_addiction_last_active_at, anti_addiction_cooldown_until, anti_addiction_cycle_id,
        active_session_id, created_at, last_login_at
      ) VALUES (?, ?, ?, ?, 'active', 0, ?, ?, ?, ?, 0, 0, ?, ?, ?, 0, ?, 0, ?, ?, ?, ?)
    `).bind(
      accountId,
      nickname,
      nicknameLower,
      passwordHash,
      secQ1,
      secA1Hash,
      secQ2,
      secA2Hash,
      inviteCode,
      playerAge,
      playerGender,
      now,
      now,
      sid,
      now,
      now
    ).run();

    const resolved = await resolveOrCreateRoomPlayer(
      env.DB,
      { accountId, nickname, playerAge, playerGender },
      activeRoom.roomCode
    );
    if (!resolved.ok) {
      throw new Error(resolved.message || 'ROOM_UNAVAILABLE');
    }
    createdPlayerId = resolved.player.playerId;

    const ownerPlayerId = String((inviteRow && inviteRow.owner_player_id) || '').trim();
    if (ownerPlayerId) {
      const inviter = await env.DB.prepare(
        'SELECT player_id, nickname, room_code FROM players WHERE player_id = ? LIMIT 1'
      ).bind(ownerPlayerId).first();

      await env.DB.prepare('UPDATE players SET gold = gold + ? WHERE player_id = ?')
        .bind(PLAYER_INVITE_REWARD_GOLD, createdPlayerId).run();

      let autoFriended = false;
      if (inviter && inviter.player_id && inviter.player_id !== createdPlayerId && String(inviter.room_code || '') === String(activeRoom.roomCode || '')) {
        await env.DB.prepare(
          'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
        ).bind(inviter.player_id, createdPlayerId, now).run();
        await env.DB.prepare(
          'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
        ).bind(createdPlayerId, inviter.player_id, now).run();
        autoFriended = true;
      }

      const referralId = genId('ref');
      await env.DB.prepare(`
        INSERT INTO player_invite_referrals (
          referral_id, invite_code, room_code,
          inviter_account_id, inviter_player_id,
          invitee_account_id, invitee_player_id, invitee_handle, invitee_nickname,
          reward_gold, inviter_claimed_at, invitee_rewarded, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?)
      `).bind(
        referralId,
        inviteCode,
        activeRoom.roomCode,
        String((inviteRow && inviteRow.owner_account_id) || ownerPlayerId),
        ownerPlayerId,
        accountId,
        createdPlayerId,
        resolved.player.publicHandle || '',
        nickname,
        PLAYER_INVITE_REWARD_GOLD,
        now
      ).run();

      inviteBonus = {
        rewarded: true,
        rewardGold: PLAYER_INVITE_REWARD_GOLD,
        inviterNickname: inviter ? inviter.nickname : '',
        autoFriended
      };
    }

    const aa = await evaluateAndAdvanceAntiAddiction(env.DB, accountId, {
      mode: 'login',
      newAge: playerAge,
      now
    });

    const expiresAt = now + PLAYER_SESSION_TTL_SEC * 1000;
    const token = await signToken(
      {
        role: 'player',
        sid,
        accountId,
        playerId: resolved.player.playerId,
        roomCode: activeRoom.roomCode,
        nickname,
        loginAt: now,
        exp: expiresAt
      },
      env.SESSION_SECRET
    );

    const rooms = await listAccountRoomSummaries(env.DB, accountId);

    return jsonResponse(
      {
        ok: true,
        sessionExpiresAt: expiresAt,
        antiAddiction: aa,
        account: {
          accountId,
          playerId: resolved.player.playerId,
          nickname,
          playerAge,
          playerGender,
          roomCode: activeRoom.roomCode,
          roomName: activeRoom.name,
          publicHandle: resolved.player.publicHandle,
          uniqueId: resolved.player.uniqueId,
          status: 'active',
          mustChangePassword: false
        },
        rooms,
        ...(inviteBonus ? { inviteBonus } : {})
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
  } catch (err) {
    await env.DB.prepare('DELETE FROM player_accounts WHERE player_id = ?').bind(accountId).run().catch(() => {});
    await env.DB.prepare('DELETE FROM account_room_profiles WHERE account_id = ?').bind(accountId).run().catch(() => {});
    if (createdPlayerId) {
      await env.DB.prepare('DELETE FROM player_invite_referrals WHERE invitee_player_id = ?').bind(createdPlayerId).run().catch(() => {});
      await env.DB.prepare('DELETE FROM friendships WHERE owner_player_id = ? OR friend_player_id = ?').bind(createdPlayerId, createdPlayerId).run().catch(() => {});
      await env.DB.prepare('DELETE FROM players WHERE player_id = ?').bind(createdPlayerId).run().catch(() => {});
    }
    await env.DB.prepare('DELETE FROM players WHERE player_id = ?').bind(accountId).run().catch(() => {});
    await env.DB.prepare('UPDATE invite_codes SET used_count = MAX(0, used_count - 1) WHERE code = ?').bind(inviteCode).run().catch(() => {});
    const msg = String(err && err.message || '');
    if (msg.toLowerCase().includes('unique')) {
      return jsonResponse({ ok: false, error: 'NICKNAME_TAKEN', message: '这个昵称已被使用，请换一个 / This nickname is already taken.' }, 409);
    }
    return jsonResponse({ ok: false, error: 'REGISTER_FAILED', message: '注册失败，请重试 / Registration failed.' }, 500);
  }
}
