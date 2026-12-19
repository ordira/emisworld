import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';
import {
  ensureSocialChatSchema,
  genId,
  isMutualFriend
} from '../../cloudflare/social-chat-lib.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const INVITE_TTL_MS = 180000;
const PRESENCE_ONLINE_MS = 35000;
const BATTLE_ACTIVE_WINDOW_MS = 30000;
const INVITE_BATTLE_FRESH_MS = 45000;
const INVITE_GRACE_MS = 25000;

let battleSchemaPromise = null;
let battleSchemaDb = null;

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

function safeJsonParse(txt, fallback) {
  try {
    return txt ? JSON.parse(txt) : fallback;
  } catch {
    return fallback;
  }
}

function sanitizeWorldId(v) {
  const clean = String(v || 'ghibli-valley')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 48);
  return clean || 'ghibli-valley';
}

function sanitizeBattlePage(v) {
  const s = String(v || '').trim();
  if (/^battles\/battle-[a-z0-9-]+\.html$/i.test(s)) {
    return s;
  }
  return 'battles/battle-ghibli.html';
}

function sanitizeReturnPage(v) {
  const s = String(v || '').trim();
  if (/^[a-z0-9-]+\.html$/i.test(s)) {
    return s;
  }
  return 'ghibli-valley.html';
}

function sanitizeHandle(v) {
  return String(v || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
}

function resolveIsBoss(rawIsBoss, instanceId) {
  if (rawIsBoss === true || rawIsBoss === 1 || rawIsBoss === '1') return 1;
  if (String(instanceId || '').toLowerCase().startsWith('boss_')) return 1;
  return 0;
}

function sanitizePlayer(p, now) {
  return {
    playerId: String(p.playerId || '').trim().slice(0, 64),
    nickname: String(p.nickname || '风谷旅人').slice(0, 24),
    level: Math.max(1, Number(p.level) || 1),
    hp: Math.max(0, Number(p.hp) || 100),
    maxHp: Math.max(60, Number(p.maxHp) || 100),
    mp: Math.max(0, Number(p.mp) || 60),
    maxMp: Math.max(40, Number(p.maxMp) || 60),
    avatarId: String(p.avatarId || 'casual-girl').slice(0, 24),
    totalDmg: Math.max(0, Number(p.totalDmg) || 0),
    lastSeen: now
  };
}

function pruneParty(party, now) {
  const cutoff = now - 25000;
  return (Array.isArray(party) ? party : []).filter((m) => m && m.playerId && Number(m.lastSeen || 0) >= cutoff);
}

function upsertMember(party, incoming, now) {
  const clean = pruneParty(party, now);
  const idx = clean.findIndex((m) => m.playerId === incoming.playerId);
  if (idx >= 0) {
    const prevDmg = Number(clean[idx].totalDmg || 0);
    clean[idx] = {
      ...clean[idx],
      ...sanitizePlayer(incoming, now),
      totalDmg: Math.max(prevDmg, Number(incoming.totalDmg) || prevDmg)
    };
  } else {
    clean.push(sanitizePlayer(incoming, now));
  }
  return clean.slice(0, 8);
}

/**
 * Lazily ensures `battle_rooms` columns (`world_id`, `battle_page`) and `battle_invites` exist.
 */
export async function ensureBattleSchema(db) {
  if (!db) return;
  if (battleSchemaPromise && battleSchemaDb === db) {
    return battleSchemaPromise;
  }
  battleSchemaDb = db;
  battleSchemaPromise = (async () => {
    const info = await db.prepare('PRAGMA table_info(battle_rooms)').all();
    const cols = Array.isArray(info && info.results) ? info.results : [];
    if (cols.length === 0) {
      await db.prepare(`
        CREATE TABLE IF NOT EXISTS battle_rooms (
          battle_id TEXT PRIMARY KEY,
          room_code TEXT NOT NULL DEFAULT 'wind-valley',
          beast_id TEXT NOT NULL,
          instance_id TEXT NOT NULL,
          world_id TEXT NOT NULL DEFAULT 'ghibli-valley',
          battle_page TEXT NOT NULL DEFAULT 'battles/battle-ghibli.html',
          is_boss INTEGER NOT NULL DEFAULT 0,
          host_id TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'active',
          enemies_json TEXT NOT NULL DEFAULT '[]',
          party_json TEXT NOT NULL DEFAULT '[]',
          events_json TEXT NOT NULL DEFAULT '[]',
          updated_at INTEGER NOT NULL
        )
      `).run();
    } else {
      const existing = new Set(cols.map((c) => String(c.name || '').toLowerCase()));
      const additions = [
        ['world_id', "ALTER TABLE battle_rooms ADD COLUMN world_id TEXT NOT NULL DEFAULT 'ghibli-valley'"],
        ['battle_page', "ALTER TABLE battle_rooms ADD COLUMN battle_page TEXT NOT NULL DEFAULT 'battles/battle-ghibli.html'"],
        ['is_boss', 'ALTER TABLE battle_rooms ADD COLUMN is_boss INTEGER NOT NULL DEFAULT 0']
      ];
      for (const [col, sql] of additions) {
        if (existing.has(col)) continue;
        try {
          await db.prepare(sql).run();
        } catch (err) {
          const msg = String(err && err.message ? err.message : err).toLowerCase();
          if (!msg.includes('duplicate column')) throw err;
        }
      }
    }
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_battle_rooms_room_status ON battle_rooms (room_code, status, updated_at)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_battle_rooms_room_world ON battle_rooms (room_code, world_id, status, updated_at)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS battle_invites (
        invite_id TEXT PRIMARY KEY,
        room_code TEXT NOT NULL DEFAULT 'wind-valley',
        battle_id TEXT NOT NULL,
        beast_id TEXT NOT NULL,
        instance_id TEXT NOT NULL,
        world_id TEXT NOT NULL DEFAULT 'ghibli-valley',
        battle_page TEXT NOT NULL DEFAULT 'battles/battle-ghibli.html',
        return_page TEXT NOT NULL DEFAULT 'ghibli-valley.html',
        host_player_id TEXT NOT NULL,
        host_handle TEXT NOT NULL,
        host_nickname TEXT NOT NULL,
        host_level INTEGER NOT NULL DEFAULT 1,
        target_player_id TEXT NOT NULL,
        target_handle TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        responded_at INTEGER
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_battle_invites_target ON battle_invites (target_player_id, status, expires_at DESC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_battle_invites_battle ON battle_invites (battle_id, target_player_id)').run();
  })().catch((err) => {
    if (battleSchemaDb === db) {
      battleSchemaPromise = null;
      battleSchemaDb = null;
    }
    throw err;
  });
  return battleSchemaPromise;
}

async function resolveCaller(db, context, bodyPlayerId = '') {
  const { request } = context;
  const session = context.data && context.data.session;
  const url = new URL(request.url);
  const playerId = String(
    (session && session.playerId) || bodyPlayerId || url.searchParams.get('playerId') || ''
  ).trim().slice(0, 64);
  if (!playerId) return null;

  // Never select unique_id!
  const selfRow = await db.prepare(
    'SELECT player_id, public_handle, nickname, level, room_code FROM players WHERE player_id = ? LIMIT 1'
  ).bind(playerId).first();
  if (!selfRow) return null;

  const roomCode = (session && sanitizeRoomCode(session.roomCode))
    || sanitizeRoomCode(selfRow.room_code)
    || DEFAULT_ROOM_CODE;

  return {
    playerId: selfRow.player_id,
    publicHandle: sanitizeHandle(selfRow.public_handle) || ('peer_' + selfRow.player_id.slice(-8)),
    nickname: String(selfRow.nickname || '风谷旅人').trim().slice(0, 24) || '风谷旅人',
    level: Math.max(1, Number(selfRow.level) || 1),
    roomCode
  };
}

/**
 * Fetches active Boss battles visible to `playerId`:
 * - Mutual friends' Boss battles across ANY world in the same server room (`is_boss = 1`).
 * - Same-world Boss battles by non-friends in the same `worldId` (`is_boss = 1`).
 * Wild mobs (`is_boss = 0`) are never auto-broadcast; they use direct friend invites (`pendingInvites`).
 * Never leaks unique_id.
 */
export async function queryFriendCoopFeed(db, { playerId, roomCode, worldId = '', now = Date.now(), limit = 8 }) {
  const battleCutoff = now - BATTLE_ACTIVE_WINDOW_MS;
  const roomFreshCutoff = now - INVITE_BATTLE_FRESH_MS;
  const inviteGraceCutoff = now - INVITE_GRACE_MS;
  const cleanWorld = worldId ? sanitizeWorldId(worldId) : '';

  const bRes = await db.prepare(`
    SELECT br.battle_id AS battleId,
           br.beast_id AS beastId,
           br.instance_id AS instanceId,
           br.world_id AS worldId,
           br.battle_page AS battlePage,
           br.host_id AS hostId,
           br.is_boss AS isBoss,
           br.party_json AS partyJson,
           br.updated_at AS updatedAt,
           hp.public_handle AS hostHandle,
           hp.nickname AS hostNickname,
           hp.level AS hostLevel,
           CASE
             WHEN EXISTS (
               SELECT 1 FROM friendships f1
               JOIN friendships f2
                 ON f2.owner_player_id = f1.friend_player_id
                AND f2.friend_player_id = f1.owner_player_id
               WHERE f1.owner_player_id = ? AND f1.friend_player_id = br.host_id
             ) THEN 1 ELSE 0
           END AS isFriend
    FROM battle_rooms br
    LEFT JOIN players hp ON hp.player_id = br.host_id
    WHERE br.room_code = ?
      AND br.status = 'active'
      AND br.is_boss = 1
      AND br.updated_at >= ?
      AND br.host_id != ?
      AND (
        EXISTS (
          SELECT 1 FROM friendships f1
          JOIN friendships f2
            ON f2.owner_player_id = f1.friend_player_id
           AND f2.friend_player_id = f1.owner_player_id
          WHERE f1.owner_player_id = ? AND f1.friend_player_id = br.host_id
        )
        OR (? != '' AND br.world_id = ?)
      )
    ORDER BY isFriend DESC, (br.world_id = ?) DESC, br.updated_at DESC
    LIMIT ?
  `).bind(playerId, roomCode, battleCutoff, playerId, playerId, cleanWorld, cleanWorld, cleanWorld, limit).all();

  const activeBattles = (bRes.results || [])
    .map((b) => {
      const party = safeJsonParse(b.partyJson, []);
      const alreadyInParty = Array.isArray(party) && party.some((m) => m && m.playerId === playerId);
      if (alreadyInParty) return null;
      const fallbackHost = (Array.isArray(party) && party.find((p) => p && p.playerId === b.hostId)) || (Array.isArray(party) ? party[0] : null);
      return {
        battleId: b.battleId,
        beastId: b.beastId,
        instanceId: b.instanceId,
        worldId: b.worldId || cleanWorld || 'ghibli-valley',
        battlePage: sanitizeBattlePage(b.battlePage),
        isBoss: true,
        isFriend: Boolean(Number(b.isFriend)),
        hostHandle: b.hostHandle || ('peer_' + String(b.hostId || '').slice(-8)),
        hostName: b.hostNickname || (fallbackHost && fallbackHost.nickname) || '旅人',
        hostLevel: Math.max(1, Number(b.hostLevel) || Number(fallbackHost && fallbackHost.level) || 1),
        partyCount: Math.max(1, Array.isArray(party) ? party.length : 1),
        updatedAt: Number(b.updatedAt) || now
      };
    })
    .filter(Boolean);

  const iRes = await db.prepare(`
    SELECT bi.invite_id AS inviteId,
           bi.battle_id AS battleId,
           bi.beast_id AS beastId,
           bi.instance_id AS instanceId,
           bi.world_id AS worldId,
           bi.battle_page AS battlePage,
           bi.return_page AS returnPage,
           bi.host_handle AS hostHandle,
           bi.host_nickname AS hostNickname,
           bi.host_level AS hostLevel,
           bi.created_at AS createdAt,
           bi.expires_at AS expiresAt,
           br.is_boss AS isBoss,
           br.party_json AS partyJson
    FROM battle_invites bi
    JOIN battle_rooms br ON br.battle_id = bi.battle_id
    WHERE bi.target_player_id = ?
      AND bi.room_code = ?
      AND bi.status = 'pending'
      AND bi.expires_at > ?
      AND br.status = 'active'
      AND (br.updated_at >= ? OR bi.created_at >= ?)
    ORDER BY bi.created_at DESC
    LIMIT 6
  `).bind(playerId, roomCode, now, roomFreshCutoff, inviteGraceCutoff).all();

  const pendingInvites = (iRes.results || []).map((r) => {
    const party = safeJsonParse(r.partyJson, []);
    return {
      inviteId: r.inviteId,
      battleId: r.battleId,
      beastId: r.beastId,
      instanceId: r.instanceId,
      worldId: r.worldId || 'ghibli-valley',
      battlePage: sanitizeBattlePage(r.battlePage),
      returnPage: sanitizeReturnPage(r.returnPage),
      isBoss: Boolean(Number(r.isBoss) || resolveIsBoss(false, r.instanceId)),
      hostHandle: r.hostHandle,
      hostNickname: r.hostNickname || '好友',
      hostLevel: Math.max(1, Number(r.hostLevel) || 1),
      partyCount: Math.max(1, Array.isArray(party) ? party.length : 1),
      createdAt: Number(r.createdAt) || now,
      expiresAt: Number(r.expiresAt) || (now + INVITE_TTL_MS)
    };
  });

  return { activeBattles, pendingInvites };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await ensureBattleSchema(env.DB);

  const caller = await resolveCaller(env.DB, context);
  if (!caller) return jsonResponse({ ok: false, error: 'Missing playerId' }, 400);

  const url = new URL(request.url);
  const worldIdParam = url.searchParams.get('worldId');
  const worldId = worldIdParam ? sanitizeWorldId(worldIdParam) : '';
  const battleId = String(url.searchParams.get('battleId') || '').trim().slice(0, 64);
  const now = Date.now();

  const feed = await queryFriendCoopFeed(env.DB, {
    playerId: caller.playerId,
    roomCode: caller.roomCode,
    worldId,
    now
  });

  let outgoing = [];
  if (battleId) {
    const outRes = await env.DB.prepare(`
      SELECT invite_id AS inviteId, target_handle AS targetHandle, status, responded_at AS respondedAt
      FROM battle_invites
      WHERE battle_id = ? AND host_player_id = ? AND expires_at > ?
    `).bind(battleId, caller.playerId, now).all();
    outgoing = (outRes.results || []).map((r) => ({
      inviteId: r.inviteId,
      targetHandle: r.targetHandle,
      status: r.status,
      respondedAt: Number(r.respondedAt) || 0
    }));
  }

  return jsonResponse({
    ok: true,
    incoming: feed.pendingInvites,
    friendBattles: feed.activeBattles,
    outgoing
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await ensureBattleSchema(env.DB);

  const session = context.data && context.data.session;
  const action = String(body.action || 'poll').trim();
  const roomCode = (session && sanitizeRoomCode(session.roomCode)) || sanitizeRoomCode(body.roomCode) || DEFAULT_ROOM_CODE;
  const beastId = String(body.beastId || 'portal_warden').slice(0, 48);
  const instanceId = String(body.instanceId || 'boss_portal_warden').slice(0, 64);
  const worldId = body.worldId ? sanitizeWorldId(body.worldId) : '';
  const battlePage = body.battlePage ? sanitizeBattlePage(body.battlePage) : '';
  const returnPage = body.returnPage ? sanitizeReturnPage(body.returnPage) : '';
  const reqBattleId = String(body.battleId || '').trim().slice(0, 64);
  const player = body.player || {};
  const playerId = String((session && session.playerId) || player.playerId || body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);

  const now = Date.now();
  const activeCutoff = now - BATTLE_ACTIVE_WINDOW_MS;

  if (action === 'list_invites') {
    const caller = await resolveCaller(env.DB, context, playerId);
    if (!caller) return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);
    const feed = await queryFriendCoopFeed(env.DB, {
      playerId: caller.playerId,
      roomCode: caller.roomCode,
      worldId,
      now
    });
    let outgoing = [];
    if (reqBattleId) {
      const outRes = await env.DB.prepare(`
        SELECT invite_id AS inviteId, target_handle AS targetHandle, status, responded_at AS respondedAt
        FROM battle_invites
        WHERE battle_id = ? AND host_player_id = ? AND expires_at > ?
      `).bind(reqBattleId, caller.playerId, now).all();
      outgoing = (outRes.results || []).map((r) => ({
        inviteId: r.inviteId,
        targetHandle: r.targetHandle,
        status: r.status,
        respondedAt: Number(r.respondedAt) || 0
      }));
    }
    return jsonResponse({
      ok: true,
      incoming: feed.pendingInvites,
      friendBattles: feed.activeBattles,
      outgoing
    });
  }

  if (action === 'list_invite_candidates') {
    const caller = await resolveCaller(env.DB, context, playerId);
    if (!caller) return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);

    const onlineCutoff = now - PRESENCE_ONLINE_MS;
    const { results: friendRows } = await env.DB.prepare(`
      SELECT p.player_id AS friendPlayerId,
             p.public_handle AS publicHandle,
             p.nickname AS nickname,
             p.level AS level,
             rp.world_id AS onlineWorldId,
             rp.last_seen AS lastSeen
      FROM friendships f1
      JOIN friendships f2
        ON f2.owner_player_id = f1.friend_player_id
       AND f2.friend_player_id = f1.owner_player_id
      JOIN players p ON p.player_id = f1.friend_player_id
      LEFT JOIN room_presence rp
        ON rp.player_id = p.player_id
       AND rp.room_code = ?
       AND rp.last_seen >= ?
      WHERE f1.owner_player_id = ?
        AND p.room_code = ?
      ORDER BY p.level DESC, f1.created_at DESC
    `).bind(caller.roomCode, onlineCutoff, caller.playerId, caller.roomCode).all();

    const partyPlayerIds = new Set();
    const inviteStatusByTargetId = new Map();
    if (reqBattleId) {
      const bRow = await env.DB.prepare(
        'SELECT party_json FROM battle_rooms WHERE battle_id = ? AND room_code = ? LIMIT 1'
      ).bind(reqBattleId, caller.roomCode).first();
      if (bRow) {
        const party = safeJsonParse(bRow.party_json, []);
        for (const m of party) {
          if (m && m.playerId) partyPlayerIds.add(m.playerId);
        }
      }
      const invRes = await env.DB.prepare(`
        SELECT target_player_id AS targetPlayerId, status, expires_at AS expiresAt
        FROM battle_invites
        WHERE battle_id = ? AND host_player_id = ?
      `).bind(reqBattleId, caller.playerId).all();
      for (const r of invRes.results || []) {
        if (r.status === 'pending' && Number(r.expiresAt) <= now) continue;
        inviteStatusByTargetId.set(r.targetPlayerId, r.status);
      }
    }

    const candidates = (friendRows || []).map((r) => {
      const online = Boolean(r.lastSeen && Number(r.lastSeen) >= onlineCutoff);
      return {
        publicHandle: r.publicHandle || ('peer_' + String(r.friendPlayerId || '').slice(-8)),
        nickname: r.nickname || '好友',
        level: Math.max(1, Number(r.level) || 1),
        online,
        worldId: online ? (r.onlineWorldId || 'ghibli-valley') : '',
        inParty: partyPlayerIds.has(r.friendPlayerId),
        inviteStatus: inviteStatusByTargetId.get(r.friendPlayerId) || null
      };
    });

    candidates.sort((a, b) => {
      if (a.inParty !== b.inParty) return a.inParty ? -1 : 1;
      const aSameWorld = a.online && worldId && a.worldId === worldId;
      const bSameWorld = b.online && worldId && b.worldId === worldId;
      if (aSameWorld !== bSameWorld) return aSameWorld ? -1 : 1;
      if (a.online !== b.online) return a.online ? -1 : 1;
      return b.level - a.level;
    });

    return jsonResponse({ ok: true, candidates });
  }

  if (action === 'invite_friend') {
    const caller = await resolveCaller(env.DB, context, playerId);
    if (!caller) return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);

    const rawTargets = Array.isArray(body.targetHandles)
      ? body.targetHandles
      : (body.targetHandle ? [body.targetHandle] : []);
    const targetHandles = Array.from(new Set(rawTargets.map(sanitizeHandle).filter(Boolean))).slice(0, 8);
    if (targetHandles.length === 0) {
      return jsonResponse({ ok: false, error: 'MISSING_TARGET_HANDLE' }, 400);
    }

    const resolvedWorldId = worldId || 'ghibli-valley';
    const resolvedBattlePage = battlePage || 'battles/battle-ghibli.html';
    const resolvedReturnPage = returnPage || `${resolvedWorldId}.html`;
    const isBoss = resolveIsBoss(body.isBoss, instanceId);

    const validTargets = [];
    const errors = [];
    for (const handle of targetHandles) {
      const target = await env.DB.prepare(
        'SELECT player_id, public_handle, nickname, level FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
      ).bind(handle, caller.roomCode).first();
      if (!target) {
        errors.push({ targetHandle: handle, error: 'NOT_FOUND' });
        continue;
      }
      if (target.player_id === caller.playerId) {
        errors.push({ targetHandle: handle, error: 'CANNOT_INVITE_SELF' });
        continue;
      }
      const mutual = await isMutualFriend(env.DB, caller.playerId, target.player_id);
      if (!mutual) {
        errors.push({ targetHandle: handle, error: 'FRIENDS_ONLY' });
        continue;
      }
      validTargets.push({ handle, target });
    }

    if (validTargets.length === 0) {
      const errCode = (errors[0] && errors[0].error) || 'INVALID_TARGETS';
      return jsonResponse({
        ok: false,
        error: errCode,
        battleId: reqBattleId || '',
        invited: [],
        errors
      }, errCode === 'FRIENDS_ONLY' ? 403 : 400);
    }

    let battleId = reqBattleId;
    if (battleId) {
      const existing = await env.DB.prepare(
        'SELECT * FROM battle_rooms WHERE battle_id = ? AND room_code = ? LIMIT 1'
      ).bind(battleId, caller.roomCode).first();
      if (!existing) {
        return jsonResponse({ ok: false, error: 'BATTLE_NOT_FOUND' }, 404);
      }
      if (existing.status !== 'active') {
        return jsonResponse({ ok: false, error: 'BATTLE_ENDED' }, 409);
      }
      await env.DB.prepare(
        'UPDATE battle_rooms SET world_id = COALESCE(NULLIF(world_id, \'\'), ?), battle_page = COALESCE(NULLIF(battle_page, \'\'), ?), is_boss = CASE WHEN COALESCE(is_boss, 0) > ? THEN COALESCE(is_boss, 0) ELSE ? END, updated_at = ? WHERE battle_id = ?'
      ).bind(resolvedWorldId, resolvedBattlePage, isBoss, isBoss, now, battleId).run();
    } else {
      battleId = `b_${caller.roomCode}_${instanceId}_${now.toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
      const initialEnemies = Array.isArray(body.initialEnemies) ? body.initialEnemies : [];
      const party = [sanitizePlayer({
        ...player,
        playerId: caller.playerId,
        nickname: caller.nickname,
        level: caller.level
      }, now)];
      await env.DB.prepare(`
        INSERT INTO battle_rooms (
          battle_id, room_code, beast_id, instance_id, world_id, battle_page, is_boss,
          host_id, status, enemies_json, party_json, events_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, '[]', ?)
      `).bind(
        battleId,
        caller.roomCode,
        beastId,
        instanceId,
        resolvedWorldId,
        resolvedBattlePage,
        isBoss,
        caller.playerId,
        JSON.stringify(initialEnemies),
        JSON.stringify(party),
        now
      ).run();
    }

    const invited = [];
    const expiresAt = now + INVITE_TTL_MS;

    for (const { handle, target } of validTargets) {

      const existingInv = await env.DB.prepare(
        "SELECT invite_id FROM battle_invites WHERE battle_id = ? AND target_player_id = ? AND status = 'pending' LIMIT 1"
      ).bind(battleId, target.player_id).first();

      let inviteId;
      if (existingInv && existingInv.invite_id) {
        inviteId = existingInv.invite_id;
        await env.DB.prepare(`
          UPDATE battle_invites
          SET beast_id = ?, instance_id = ?, world_id = ?, battle_page = ?, return_page = ?,
              host_handle = ?, host_nickname = ?, host_level = ?, created_at = ?, expires_at = ?
          WHERE invite_id = ?
        `).bind(
          beastId, instanceId, resolvedWorldId, resolvedBattlePage, resolvedReturnPage,
          caller.publicHandle, caller.nickname, caller.level, now, expiresAt, inviteId
        ).run();
      } else {
        inviteId = genId('bi_');
        await env.DB.prepare(`
          INSERT INTO battle_invites (
            invite_id, room_code, battle_id, beast_id, instance_id, world_id, battle_page, return_page,
            host_player_id, host_handle, host_nickname, host_level,
            target_player_id, target_handle, status, created_at, expires_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
        `).bind(
          inviteId, caller.roomCode, battleId, beastId, instanceId,
          resolvedWorldId, resolvedBattlePage, resolvedReturnPage,
          caller.playerId, caller.publicHandle, caller.nickname, caller.level,
          target.player_id, target.public_handle || handle, now, expiresAt
        ).run();
      }

      invited.push({
        inviteId,
        targetHandle: target.public_handle || handle,
        targetNickname: target.nickname || handle,
        expiresAt
      });
    }

    if (invited.length === 0 && errors.length > 0) {
      return jsonResponse({
        ok: false,
        error: errors[0].error,
        battleId,
        invited,
        errors
      }, errors[0].error === 'FRIENDS_ONLY' ? 403 : 400);
    }

    return jsonResponse({
      ok: true,
      battleId,
      invited,
      errors
    });
  }

  if (action === 'respond_invite') {
    const caller = await resolveCaller(env.DB, context, playerId);
    if (!caller) return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);

    const inviteId = String(body.inviteId || '').trim().slice(0, 64);
    const response = String(body.response || 'accept').trim().toLowerCase();
    if (!inviteId) return jsonResponse({ ok: false, error: 'MISSING_INVITE_ID' }, 400);

    const inv = await env.DB.prepare(
      'SELECT * FROM battle_invites WHERE invite_id = ? AND target_player_id = ? AND room_code = ? LIMIT 1'
    ).bind(inviteId, caller.playerId, caller.roomCode).first();
    if (!inv) {
      return jsonResponse({ ok: false, error: 'INVITE_NOT_FOUND' }, 404);
    }

    if (response === 'decline' || response === 'reject') {
      await env.DB.prepare(
        "UPDATE battle_invites SET status = 'declined', responded_at = ? WHERE invite_id = ? AND status = 'pending'"
      ).bind(now, inviteId).run();
      return jsonResponse({ ok: true, status: 'declined', inviteId });
    }

    const room = await env.DB.prepare(
      'SELECT * FROM battle_rooms WHERE battle_id = ? AND room_code = ? LIMIT 1'
    ).bind(inv.battle_id, caller.roomCode).first();
    const roomFresh = room
      && room.status === 'active'
      && (Number(room.updated_at || 0) >= now - INVITE_BATTLE_FRESH_MS || Number(inv.created_at || 0) >= now - INVITE_GRACE_MS);

    if (!roomFresh || Number(inv.expires_at || 0) <= now) {
      await env.DB.prepare(
        "UPDATE battle_invites SET status = 'expired', responded_at = ? WHERE invite_id = ? AND status = 'pending'"
      ).bind(now, inviteId).run();
      return jsonResponse({ ok: false, error: 'BATTLE_ENDED' }, 410);
    }

    await env.DB.prepare(
      "UPDATE battle_invites SET status = 'accepted', responded_at = ? WHERE invite_id = ?"
    ).bind(now, inviteId).run();
    await env.DB.prepare(
      'UPDATE battle_rooms SET updated_at = ? WHERE battle_id = ?'
    ).bind(now, room.battle_id).run();

    return jsonResponse({
      ok: true,
      status: 'accepted',
      inviteId,
      battle: {
        battleId: room.battle_id,
        beastId: inv.beast_id || room.beast_id,
        instanceId: inv.instance_id || room.instance_id,
        worldId: inv.world_id || room.world_id || 'ghibli-valley',
        battlePage: sanitizeBattlePage(inv.battle_page || room.battle_page),
        returnPage: sanitizeReturnPage(inv.return_page),
        roomCode: caller.roomCode
      }
    });
  }

  if (action === 'join_or_create') {
    const resolvedWorldId = worldId || 'ghibli-valley';
    const resolvedBattlePage = battlePage || 'battles/battle-ghibli.html';
    const isBoss = resolveIsBoss(body.isBoss, instanceId);
    let row = null;
    if (reqBattleId) {
      row = await env.DB.prepare(
        'SELECT * FROM battle_rooms WHERE battle_id = ? AND room_code = ? LIMIT 1'
      ).bind(reqBattleId, roomCode).first();
      if (row && row.status !== 'active') {
        return jsonResponse({ ok: false, error: 'BATTLE_ENDED' }, 409);
      }
    }

    if (!row) {
      const battleId = reqBattleId || `b_${roomCode}_${instanceId}_${now.toString(36)}`;
      const initialEnemies = Array.isArray(body.initialEnemies) ? body.initialEnemies : [];
      const party = [sanitizePlayer({ ...player, playerId }, now)];
      await env.DB.prepare(`
        INSERT INTO battle_rooms (
          battle_id, room_code, beast_id, instance_id, world_id, battle_page, is_boss,
          host_id, status, enemies_json, party_json, events_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, '[]', ?)
      `).bind(
        battleId,
        roomCode,
        beastId,
        instanceId,
        resolvedWorldId,
        resolvedBattlePage,
        isBoss,
        playerId,
        JSON.stringify(initialEnemies),
        JSON.stringify(party),
        now
      ).run();

      return jsonResponse({
        ok: true,
        battleId,
        roomCode,
        worldId: resolvedWorldId,
        battlePage: resolvedBattlePage,
        isBoss: Boolean(isBoss),
        hostId: playerId,
        status: 'active',
        enemies: initialEnemies,
        party,
        events: []
      });
    }

    let enemies = safeJsonParse(row.enemies_json, []);
    const incomingEnemies = Array.isArray(body.initialEnemies) ? body.initialEnemies : [];
    const shouldBackfillEnemies = (!Array.isArray(enemies) || enemies.length === 0) && incomingEnemies.length > 0;
    if (shouldBackfillEnemies) {
      enemies = incomingEnemies;
    }
    const nextIsBoss = Math.max(Number(row.is_boss) || 0, isBoss);
    const party = upsertMember(safeJsonParse(row.party_json, []), { ...player, playerId }, now);
    const events = safeJsonParse(row.events_json, []);
    await env.DB.prepare(
      'UPDATE battle_rooms SET enemies_json = ?, party_json = ?, world_id = COALESCE(NULLIF(world_id, \'\'), ?), battle_page = COALESCE(NULLIF(battle_page, \'\'), ?), is_boss = ?, updated_at = ? WHERE battle_id = ?'
    ).bind(JSON.stringify(enemies), JSON.stringify(party), resolvedWorldId, resolvedBattlePage, nextIsBoss, now, row.battle_id).run();

    return jsonResponse({
      ok: true,
      battleId: row.battle_id,
      roomCode: row.room_code,
      worldId: row.world_id || resolvedWorldId,
      battlePage: row.battle_page || resolvedBattlePage,
      isBoss: Boolean(nextIsBoss),
      hostId: row.host_id,
      status: row.status,
      enemies,
      party,
      events
    });
  }

  if (!reqBattleId) {
    return jsonResponse({ error: 'Missing battleId' }, 400);
  }

  const row = await env.DB.prepare('SELECT * FROM battle_rooms WHERE battle_id = ?').bind(reqBattleId).first();
  if (!row) {
    return jsonResponse({ error: 'Battle room not found' }, 404);
  }

  let enemies = safeJsonParse(row.enemies_json, []);
  let party = safeJsonParse(row.party_json, []);
  let events = safeJsonParse(row.events_json, []);
  let status = row.status || 'active';

  if (action === 'leave') {
    party = pruneParty(party, now).filter((m) => m.playerId !== playerId);
    const nextStatus = (party.length === 0 && status === 'active') ? 'abandoned' : status;
    await env.DB.prepare(
      'UPDATE battle_rooms SET status = ?, party_json = ?, updated_at = ? WHERE battle_id = ?'
    ).bind(nextStatus, JSON.stringify(party), now, row.battle_id).run();
    if (party.length === 0) {
      await env.DB.prepare(
        "UPDATE battle_invites SET status = 'expired', responded_at = ? WHERE battle_id = ? AND status = 'pending'"
      ).bind(now, row.battle_id).run();
    }
    return jsonResponse({ ok: true, battleId: row.battle_id, status: nextStatus, enemies, party, events });
  }

  if (action === 'action') {
    const hits = Array.isArray(body.hits) ? body.hits : [];
    const partyHealPct = Math.max(0, Math.min(0.6, Number(body.partyHealPct) || 0));
    let dealtSum = 0;
    for (const h of hits) {
      const uid = String(h.uid || '');
      const dmg = Math.max(0, Math.round(Number(h.dmg) || 0));
      const target = enemies.find((e) => e.uid === uid);
      if (target && target.alive !== false && target.hp > 0 && dmg > 0) {
        const applied = Math.min(target.hp, dmg);
        target.hp = Math.max(0, target.hp - dmg);
        target.alive = target.hp > 0;
        dealtSum += applied;
      }
    }

    party = upsertMember(party, { ...player, playerId }, now);
    const member = party.find((m) => m.playerId === playerId);
    if (member && dealtSum > 0) {
      member.totalDmg = Math.max(0, Number(member.totalDmg || 0) + dealtSum);
    }
    if (partyHealPct > 0) {
      for (const m of party) {
        if (!m || m.playerId === playerId || !(Number(m.hp) > 0)) continue;
        const mMax = Math.max(60, Number(m.maxHp) || 100);
        const healAmt = Math.max(35, Math.round(mMax * partyHealPct));
        m.hp = Math.min(mMax, Number(m.hp) + healAmt);
      }
    }

    if (dealtSum > 0 || partyHealPct > 0 || body.skillName) {
      events.push({
        id: String(body.eventId || `ev_${now}_${Math.random().toString(36).slice(2, 7)}`),
        at: now,
        playerId,
        nickname: String(player.nickname || '同伴').slice(0, 24),
        skillName: String(body.skillName || '攻击').slice(0, 40),
        skillNameEn: String(body.skillNameEn || body.skillName || 'Attack').slice(0, 40),
        totalDmg: dealtSum,
        hits,
        ...(partyHealPct > 0 ? { partyHealPct } : {})
      });
      if (events.length > 25) events = events.slice(-25);
    }

    if (enemies.length > 0 && enemies.every((e) => !e.alive || e.hp <= 0)) {
      status = 'victory';
      await env.DB.prepare(
        "UPDATE battle_invites SET status = 'expired', responded_at = ? WHERE battle_id = ? AND status = 'pending'"
      ).bind(now, row.battle_id).run();
    }

    await env.DB.prepare(
      'UPDATE battle_rooms SET status = ?, enemies_json = ?, party_json = ?, events_json = ?, updated_at = ? WHERE battle_id = ?'
    ).bind(
      status,
      JSON.stringify(enemies),
      JSON.stringify(party),
      JSON.stringify(events),
      now,
      row.battle_id
    ).run();

    return jsonResponse({
      ok: true,
      battleId: row.battle_id,
      roomCode: row.room_code,
      hostId: row.host_id,
      status,
      enemies,
      party,
      events
    });
  }

  // Default: poll
  party = upsertMember(party, { ...player, playerId }, now);
  await env.DB.prepare(
    'UPDATE battle_rooms SET party_json = ?, updated_at = ? WHERE battle_id = ?'
  ).bind(JSON.stringify(party), now, row.battle_id).run();

  return jsonResponse({
    ok: true,
    battleId: row.battle_id,
    roomCode: row.room_code,
    hostId: row.host_id,
    status,
    enemies,
    party,
    events
  });
}
