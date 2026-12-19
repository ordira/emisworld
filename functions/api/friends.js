import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';
import {
  genInviteCode
} from '../../cloudflare/auth-lib.js';
import {
  MAX_NOTE_LEN,
  PLAYER_INVITE_MAX_USES,
  PLAYER_INVITE_REWARD_GOLD,
  PLAYER_INVITE_UNLOCK_LEVEL,
  ensureSocialChatSchema,
  filterChatText,
  genId,
  hasDefeatedFirstMapBoss,
  isMutualFriend
} from '../../cloudflare/social-chat-lib.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS
    }
  });
}

function parseHouseId(cottageJson, battleStatsJson) {
  try {
    const cot = JSON.parse(cottageJson || '{}');
    if (cot.activeHouseId) return cot.activeHouseId;
  } catch {}
  try {
    const bs = JSON.parse(battleStatsJson || '{}');
    if (bs && bs.cottage && bs.cottage.activeHouseId) return bs.cottage.activeHouseId;
  } catch {}
  return null;
}

function parseLikes(cottageJson, likeCount) {
  let cotLikes = 0;
  try {
    const cot = JSON.parse(cottageJson || '{}');
    cotLikes = Number(cot.likesReceived) || 0;
  } catch {}
  return Math.max(Number(likeCount) || 0, cotLikes);
}

function toPublicProfile(row) {
  const cottageJson = row.cottage_json !== undefined ? row.cottage_json : row.cottageJson;
  const battleStatsJson = row.battle_stats_json !== undefined ? row.battle_stats_json : row.battleStatsJson;
  const likeCount = row.likeCount !== undefined ? row.likeCount : 0;
  return {
    publicHandle: row.public_handle || row.publicHandle,
    nickname: row.nickname,
    level: Number(row.level) || 1,
    houseId: parseHouseId(cottageJson, battleStatsJson),
    likes: parseLikes(cottageJson, likeCount)
  };
}

async function resolveCaller(context, bodyPlayerId = '') {
  const { request, env } = context;
  const session = context.data && context.data.session;
  const sessionPlayerId = session && session.playerId ? String(session.playerId).trim() : '';
  const url = new URL(request.url);
  const playerId = sessionPlayerId || String(bodyPlayerId || url.searchParams.get('id') || '').trim().slice(0, 64);
  if (!playerId) return null;

  const selfRow = await env.DB.prepare(
    'SELECT player_id, unique_id, public_handle, nickname, level, room_code, battle_stats_json, defeated_beasts_json FROM players WHERE player_id = ? LIMIT 1'
  ).bind(playerId).first();
  if (!selfRow) return null;

  const roomCode = (session && sanitizeRoomCode(session.roomCode)) || sanitizeRoomCode(selfRow.room_code) || DEFAULT_ROOM_CODE;
  return {
    accountId: (session && session.accountId) ? String(session.accountId).trim() : selfRow.player_id,
    playerId: selfRow.player_id,
    // Keep internal only for secret-leak guard; NEVER serialize uniqueId in any response!
    _ownUniqueId: selfRow.unique_id || '',
    publicHandle: selfRow.public_handle || '',
    nickname: selfRow.nickname || 'WindTraveler',
    level: Number(selfRow.level) || 1,
    roomCode,
    battleStatsJson: selfRow.battle_stats_json || '{}',
    defeatedBeastsJson: selfRow.defeated_beasts_json || '{}'
  };
}

async function fetchReferralList(db, playerId) {
  const { results } = await db.prepare(`
    SELECT r.referral_id AS referralId,
           r.invitee_handle AS publicHandle,
           COALESCE(p.nickname, r.invitee_nickname) AS nickname,
           COALESCE(p.level, 1) AS level,
           r.reward_gold AS rewardGold,
           r.inviter_claimed_at AS claimedAt,
           r.created_at AS createdAt
    FROM player_invite_referrals r
    LEFT JOIN players p ON p.player_id = r.invitee_player_id
    WHERE r.inviter_player_id = ?
    ORDER BY r.created_at DESC
    LIMIT 20
  `).bind(playerId).all();
  return (results || []).map((r) => ({
    referralId: r.referralId,
    publicHandle: r.publicHandle || '',
    nickname: r.nickname || 'Traveler',
    level: Math.max(1, Number(r.level) || 1),
    rewardGold: Number(r.rewardGold) || PLAYER_INVITE_REWARD_GOLD,
    claimed: Number(r.claimedAt) > 0,
    claimedAt: Number(r.claimedAt) || 0,
    createdAt: Number(r.createdAt) || 0
  }));
}

async function buildPersonalInvitePayload(db, caller) {
  const levelOk = caller.level >= PLAYER_INVITE_UNLOCK_LEVEL;
  const bossOk = hasDefeatedFirstMapBoss(caller.battleStatsJson, caller.defeatedBeastsJson);
  const eligible = levelOk && bossOk;

  let inviteRow = await db.prepare(
    'SELECT code, active, max_uses, used_count, created_at FROM invite_codes WHERE owner_player_id = ? LIMIT 1'
  ).bind(caller.playerId).first();

  if (!inviteRow && eligible) {
    const now = Date.now();
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = genInviteCode();
      try {
        await db.prepare(`
          INSERT INTO invite_codes (
            code, label, max_uses, used_count, active, expires_at, created_at,
            owner_account_id, owner_player_id, owner_room_code
          ) VALUES (?, ?, ?, 0, 1, NULL, ?, ?, ?, ?)
        `).bind(
          candidate,
          'Player: ' + String(caller.nickname || 'Hero').slice(0, 40),
          PLAYER_INVITE_MAX_USES,
          now,
          caller.accountId || caller.playerId,
          caller.playerId,
          caller.roomCode
        ).run();
        inviteRow = {
          code: candidate,
          active: 1,
          max_uses: PLAYER_INVITE_MAX_USES,
          used_count: 0,
          created_at: now
        };
        break;
      } catch (err) {
        const msg = String((err && err.message) || err).toLowerCase();
        if (!msg.includes('unique') && !msg.includes('constraint')) throw err;
        inviteRow = await db.prepare(
          'SELECT code, active, max_uses, used_count, created_at FROM invite_codes WHERE owner_player_id = ? LIMIT 1'
        ).bind(caller.playerId).first();
        if (inviteRow) break;
      }
    }
  }

  const referrals = inviteRow ? await fetchReferralList(db, caller.playerId) : [];
  let unclaimedCount = 0;
  let unclaimedGold = 0;
  for (const r of referrals) {
    if (!r.claimed) {
      unclaimedCount += 1;
      unclaimedGold += Number(r.rewardGold) || PLAYER_INVITE_REWARD_GOLD;
    }
  }

  return {
    unlocked: Boolean(inviteRow),
    eligible,
    unlockLevel: PLAYER_INVITE_UNLOCK_LEVEL,
    currentLevel: caller.level,
    levelOk,
    bossOk,
    code: inviteRow ? inviteRow.code : '',
    active: inviteRow ? Boolean(inviteRow.active) : false,
    maxUses: inviteRow ? Number(inviteRow.max_uses) : PLAYER_INVITE_MAX_USES,
    usedCount: inviteRow ? Number(inviteRow.used_count) : 0,
    rewardGold: PLAYER_INVITE_REWARD_GOLD,
    unclaimedCount,
    unclaimedGold,
    referrals
  };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);

  const caller = await resolveCaller(context);
  if (!caller) return jsonResponse({ error: 'Missing player id' }, 400);

  // Strict mutual friendships in the same room_code. NEVER select unique_id!
  const { results: friendRows } = await env.DB.prepare(`
    SELECT p.public_handle AS publicHandle,
           p.nickname,
           p.level,
           p.cottage_json AS cottageJson,
           p.battle_stats_json AS battleStatsJson,
           (SELECT COUNT(*) FROM cottage_likes cl WHERE cl.target_handle = p.public_handle) AS likeCount,
           f1.created_at AS addedAt
    FROM friendships f1
    JOIN friendships f2
      ON f2.owner_player_id = f1.friend_player_id
     AND f2.friend_player_id = f1.owner_player_id
    JOIN players p ON p.player_id = f1.friend_player_id
    WHERE f1.owner_player_id = ?
      AND p.room_code = ?
    ORDER BY f1.created_at DESC
  `).bind(caller.playerId, caller.roomCode).all();

  const friends = (friendRows || []).map((r) => ({
    ...toPublicProfile(r),
    addedAt: Number(r.addedAt) || 0
  }));

  const { results: incomingRows } = await env.DB.prepare(`
    SELECT r.request_id AS requestId,
           r.note,
           r.created_at AS createdAt,
           p.public_handle AS publicHandle,
           p.nickname,
           p.level,
           p.cottage_json AS cottageJson
    FROM friend_requests r
    JOIN players p ON p.player_id = r.from_player_id
    WHERE r.to_player_id = ?
      AND r.room_code = ?
      AND r.status = 'pending'
    ORDER BY r.created_at DESC
    LIMIT 50
  `).bind(caller.playerId, caller.roomCode).all();

  const incomingRequests = (incomingRows || []).map((r) => ({
    requestId: r.requestId,
    publicHandle: r.publicHandle,
    nickname: r.nickname,
    level: Number(r.level) || 1,
    houseId: parseHouseId(r.cottageJson),
    note: r.note || '',
    createdAt: Number(r.createdAt) || 0
  }));

  const { results: outgoingRows } = await env.DB.prepare(`
    SELECT r.request_id AS requestId,
           r.note,
           r.created_at AS createdAt,
           p.public_handle AS publicHandle,
           p.nickname,
           p.level,
           p.cottage_json AS cottageJson
    FROM friend_requests r
    JOIN players p ON p.player_id = r.to_player_id
    WHERE r.from_player_id = ?
      AND r.room_code = ?
      AND r.status = 'pending'
    ORDER BY r.created_at DESC
    LIMIT 50
  `).bind(caller.playerId, caller.roomCode).all();

  const outgoingRequests = (outgoingRows || []).map((r) => ({
    requestId: r.requestId,
    publicHandle: r.publicHandle,
    nickname: r.nickname,
    level: Number(r.level) || 1,
    houseId: parseHouseId(r.cottageJson),
    note: r.note || '',
    createdAt: Number(r.createdAt) || 0
  }));

  let myCottageOtherTimes = [];
  if (caller.publicHandle) {
    const { results: gbRows } = await env.DB.prepare(`
      SELECT created_at AS createdAt
      FROM cottage_messages
      WHERE target_handle = ? AND author_handle != ?
      ORDER BY created_at DESC
      LIMIT 60
    `).bind(caller.publicHandle, caller.publicHandle).all();
    myCottageOtherTimes = (gbRows || []).map((r) => Number(r.createdAt) || 0).filter((t) => t > 0);
  }

  const personalInvite = await buildPersonalInvitePayload(env.DB, caller);

  return jsonResponse({
    ok: true,
    friends,
    incomingRequests,
    outgoingRequests,
    myCottageOtherTimes,
    personalInvite
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const action = String(body.action || '').trim();
  const caller = await resolveCaller(context, body.playerId);
  if (!caller) return jsonResponse({ ok: false, error: 'Missing playerId' }, 400);

  if (action === 'lookup' || action === 'request' || action === 'add') {
    const code = String(body.uniqueId || '').trim().toUpperCase().slice(0, 24);
    if (!code) return jsonResponse({ ok: false, error: 'MISSING_UNIQUE_ID' }, 400);

    // Match exact unique_id within same room_code; NEVER select or return unique_id!
    const target = await env.DB.prepare(
      'SELECT player_id, public_handle, nickname, level, cottage_json FROM players WHERE unique_id = ? AND room_code = ? LIMIT 1'
    ).bind(code, caller.roomCode).first();
    if (!target) return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
    if (target.player_id === caller.playerId) return jsonResponse({ ok: false, error: 'CANNOT_ADD_SELF' }, 400);

    const profile = toPublicProfile(target);
    const alreadyFriend = await isMutualFriend(env.DB, caller.playerId, target.player_id);

    const outgoingRow = await env.DB.prepare(
      "SELECT request_id FROM friend_requests WHERE from_player_id = ? AND to_player_id = ? AND room_code = ? AND status = 'pending' LIMIT 1"
    ).bind(caller.playerId, target.player_id, caller.roomCode).first();

    const incomingRow = await env.DB.prepare(
      "SELECT request_id FROM friend_requests WHERE from_player_id = ? AND to_player_id = ? AND room_code = ? AND status = 'pending' LIMIT 1"
    ).bind(target.player_id, caller.playerId, caller.roomCode).first();

    if (action === 'lookup') {
      return jsonResponse({
        ok: true,
        profile,
        alreadyFriend,
        pendingOutgoing: Boolean(outgoingRow),
        pendingIncoming: Boolean(incomingRow),
        incomingRequestId: incomingRow ? incomingRow.request_id : null
      });
    }

    if (alreadyFriend) {
      return jsonResponse({ ok: false, error: 'ALREADY_FRIENDS' }, 400);
    }

    // Validate optional verification note (block secret code & severe terms)
    let cleanNote = '';
    if (body.note !== undefined && String(body.note).trim()) {
      const checked = filterChatText(body.note, {
        maxLen: MAX_NOTE_LEN,
        ownUniqueId: caller._ownUniqueId
      });
      if (!checked.ok) {
        return jsonResponse({ ok: false, error: checked.code }, 400);
      }
      cleanNote = checked.text;
    }

    const now = Date.now();

    // If the target already sent a pending request to caller, mutual verification completes automatically!
    if (incomingRow) {
      await env.DB.prepare(
        "UPDATE friend_requests SET status = 'accepted', updated_at = ? WHERE request_id = ? AND status = 'pending'"
      ).bind(now, incomingRow.request_id).run();
      await env.DB.prepare(
        'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
      ).bind(caller.playerId, target.player_id, now).run();
      await env.DB.prepare(
        'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
      ).bind(target.player_id, caller.playerId, now).run();
      return jsonResponse({
        ok: true,
        autoAccepted: true,
        friend: { ...profile, addedAt: now }
      });
    }

    if (outgoingRow) {
      return jsonResponse({
        ok: true,
        alreadyPending: true,
        request: {
          requestId: outgoingRow.request_id,
          publicHandle: profile.publicHandle,
          nickname: profile.nickname,
          level: profile.level,
          houseId: profile.houseId,
          note: cleanNote,
          createdAt: now
        }
      });
    }

    const requestId = genId('fr');
    await env.DB.prepare(`
      INSERT INTO friend_requests (request_id, room_code, from_player_id, to_player_id, note, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
    `).bind(requestId, caller.roomCode, caller.playerId, target.player_id, cleanNote, now, now).run();

    return jsonResponse({
      ok: true,
      pending: true,
      request: {
        requestId,
        publicHandle: profile.publicHandle,
        nickname: profile.nickname,
        level: profile.level,
        houseId: profile.houseId,
        note: cleanNote,
        createdAt: now
      }
    });
  }

  if (action === 'accept') {
    const requestId = String(body.requestId || '').trim().slice(0, 48);
    if (!requestId) return jsonResponse({ ok: false, error: 'MISSING_REQUEST_ID' }, 400);

    const reqRow = await env.DB.prepare(`
      SELECT r.request_id, r.from_player_id, r.to_player_id, r.status,
             p.public_handle, p.nickname, p.level, p.cottage_json
      FROM friend_requests r
      JOIN players p ON p.player_id = r.from_player_id
      WHERE r.request_id = ? AND r.to_player_id = ? AND r.room_code = ? AND r.status = 'pending'
      LIMIT 1
    `).bind(requestId, caller.playerId, caller.roomCode).first();

    if (!reqRow) return jsonResponse({ ok: false, error: 'REQUEST_NOT_FOUND' }, 404);

    const now = Date.now();
    await env.DB.prepare(`
      UPDATE friend_requests
      SET status = 'accepted', updated_at = ?
      WHERE status = 'pending'
        AND room_code = ?
        AND ((from_player_id = ? AND to_player_id = ?) OR (from_player_id = ? AND to_player_id = ?))
    `).bind(now, caller.roomCode, reqRow.from_player_id, caller.playerId, caller.playerId, reqRow.from_player_id).run();

    await env.DB.prepare(
      'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
    ).bind(caller.playerId, reqRow.from_player_id, now).run();
    await env.DB.prepare(
      'INSERT OR IGNORE INTO friendships (owner_player_id, friend_player_id, created_at) VALUES (?, ?, ?)'
    ).bind(reqRow.from_player_id, caller.playerId, now).run();

    return jsonResponse({
      ok: true,
      friend: { ...toPublicProfile(reqRow), addedAt: now }
    });
  }

  if (action === 'reject') {
    const requestId = String(body.requestId || '').trim().slice(0, 48);
    if (!requestId) return jsonResponse({ ok: false, error: 'MISSING_REQUEST_ID' }, 400);
    const res = await env.DB.prepare(`
      UPDATE friend_requests
      SET status = 'rejected', updated_at = ?
      WHERE request_id = ? AND to_player_id = ? AND room_code = ? AND status = 'pending'
    `).bind(Date.now(), requestId, caller.playerId, caller.roomCode).run();
    if (!res || !res.meta || !res.meta.changes) {
      return jsonResponse({ ok: false, error: 'REQUEST_NOT_FOUND' }, 404);
    }
    return jsonResponse({ ok: true });
  }

  if (action === 'cancel') {
    const requestId = String(body.requestId || '').trim().slice(0, 48);
    if (!requestId) return jsonResponse({ ok: false, error: 'MISSING_REQUEST_ID' }, 400);
    const res = await env.DB.prepare(`
      UPDATE friend_requests
      SET status = 'cancelled', updated_at = ?
      WHERE request_id = ? AND from_player_id = ? AND room_code = ? AND status = 'pending'
    `).bind(Date.now(), requestId, caller.playerId, caller.roomCode).run();
    if (!res || !res.meta || !res.meta.changes) {
      return jsonResponse({ ok: false, error: 'REQUEST_NOT_FOUND' }, 404);
    }
    return jsonResponse({ ok: true });
  }

  if (action === 'remove') {
    const targetHandle = String(body.publicHandle || '').trim().slice(0, 32);
    if (!targetHandle) return jsonResponse({ ok: false, error: 'Missing publicHandle' }, 400);
    const target = await env.DB.prepare(
      'SELECT player_id FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
    ).bind(targetHandle, caller.roomCode).first();
    if (target) {
      // Remove BOTH directions of friendship and cancel pending requests between them
      await env.DB.prepare(
        'DELETE FROM friendships WHERE (owner_player_id = ? AND friend_player_id = ?) OR (owner_player_id = ? AND friend_player_id = ?)'
      ).bind(caller.playerId, target.player_id, target.player_id, caller.playerId).run();
      await env.DB.prepare(`
        UPDATE friend_requests
        SET status = 'cancelled', updated_at = ?
        WHERE status = 'pending' AND room_code = ?
          AND ((from_player_id = ? AND to_player_id = ?) OR (from_player_id = ? AND to_player_id = ?))
      `).bind(Date.now(), caller.roomCode, caller.playerId, target.player_id, target.player_id, caller.playerId).run();
    }
    return jsonResponse({ ok: true });
  }

  if (action === 'claim_invite_rewards') {
    const claimTs = Date.now();
    const upd = await env.DB.prepare(
      'UPDATE player_invite_referrals SET inviter_claimed_at = ? WHERE inviter_player_id = ? AND inviter_claimed_at = 0'
    ).bind(claimTs, caller.playerId).run();
    const changed = Number(upd && upd.meta && upd.meta.changes) || 0;
    if (changed <= 0) {
      const referrals = await fetchReferralList(env.DB, caller.playerId);
      return jsonResponse({ ok: true, claimedCount: 0, claimedGold: 0, referrals });
    }
    const { results: claimedRows } = await env.DB.prepare(
      'SELECT reward_gold FROM player_invite_referrals WHERE inviter_player_id = ? AND inviter_claimed_at = ?'
    ).bind(caller.playerId, claimTs).all();
    let claimedGold = 0;
    for (const r of (claimedRows || [])) {
      claimedGold += Number(r.reward_gold) || PLAYER_INVITE_REWARD_GOLD;
    }
    const referrals = await fetchReferralList(env.DB, caller.playerId);
    return jsonResponse({
      ok: true,
      claimedCount: (claimedRows || []).length,
      claimedGold,
      referrals
    });
  }

  return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
}
