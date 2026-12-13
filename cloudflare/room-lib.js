import { genPlayerId, genPublicHandle, genUniqueId } from './auth-lib.js';

export const DEFAULT_ROOM_CODE = 'wind-valley';

export const STARTER_INVENTORY = Object.freeze({ herb_heal: 1 });
export const STARTER_OWNED_EQUIP = Object.freeze([
  'wp_wood_sword',
  'wp_wind_saber',
  'top_linen_vest',
  'pants_traveler',
  'boot_leather',
  'fly_glider',
  'acc_wind_cloak',
  'acc_jade_ring'
]);
export const STARTER_EQUIPPED = Object.freeze({
  weapon: 'wp_wind_saber',
  top: 'top_linen_vest',
  pants: null,
  boots: 'boot_leather',
  flyer: null,
  accessory: 'acc_wind_cloak'
});

export function buildStarterBattleStats({ playerAge, playerGender } = {}) {
  const stats = {
    ownedEquip: [...STARTER_OWNED_EQUIP],
    equipped: { ...STARTER_EQUIPPED }
  };
  if (playerAge !== undefined && playerAge !== null && playerAge !== '') {
    const n = Math.round(Number(playerAge));
    if (Number.isFinite(n) && n >= 10 && n <= 15) stats.playerAge = n;
  }
  if (playerGender === 'boy' || playerGender === 'girl') {
    stats.playerGender = playerGender;
    stats.avatarId = playerGender === 'boy' ? 'adventure-boy' : 'pastoral-adventurer';
  }
  return stats;
}

const ROOM_CODE_RE = /^[a-z0-9][a-z0-9_-]{1,23}$/;

let roomsSchemaPromise = null;
let roomsSchemaDb = null;

export function sanitizeRoomCode(raw) {
  const clean = String(raw || '').trim().toLowerCase();
  return ROOM_CODE_RE.test(clean) ? clean : '';
}

export async function ensureRoomsSchema(db) {
  if (!db) return;
  if (roomsSchemaPromise && roomsSchemaDb === db) {
    return roomsSchemaPromise;
  }
  roomsSchemaDb = db;
  roomsSchemaPromise = (async () => {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS rooms (
        room_code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        active INTEGER NOT NULL DEFAULT 1,
        is_default INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )
    `).run();

    await db.prepare(`
      INSERT OR IGNORE INTO rooms (room_code, name, description, active, is_default, created_at)
      VALUES ('wind-valley', 'Wind Valley · Main Server', 'Default main adventure server', 1, 1, 0)
    `).run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS account_room_profiles (
        account_id TEXT NOT NULL,
        room_code TEXT NOT NULL,
        player_id TEXT NOT NULL UNIQUE,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (account_id, room_code)
      )
    `).run();

    await db.prepare(
      'CREATE INDEX IF NOT EXISTS idx_account_room_profiles_acc ON account_room_profiles (account_id)'
    ).run();

    try {
      await db.prepare('DROP INDEX IF EXISTS idx_players_nickname_lower').run();
    } catch (_) {}

    try {
      await db.prepare(
        'CREATE UNIQUE INDEX IF NOT EXISTS idx_players_room_nickname_lower ON players (room_code, nickname_lower) WHERE nickname_lower IS NOT NULL'
      ).run();
    } catch (_) {}

    try {
      const bInfo = await db.prepare('PRAGMA table_info(bazaar_listings)').all();
      const bCols = Array.isArray(bInfo && bInfo.results) ? bInfo.results : [];
      if (bCols.length > 0) {
        const hasRoom = bCols.some((c) => String(c.name || '').toLowerCase() === 'room_code');
        if (!hasRoom) {
          try {
            await db.prepare(
              "ALTER TABLE bazaar_listings ADD COLUMN room_code TEXT NOT NULL DEFAULT 'wind-valley'"
            ).run();
          } catch (err) {
            const msg = String(err && err.message ? err.message : err).toLowerCase();
            if (!msg.includes('duplicate column')) throw err;
          }
        }
        await db.prepare(
          'CREATE INDEX IF NOT EXISTS idx_bazaar_room_status_created ON bazaar_listings (room_code, status, created_at DESC)'
        ).run();
      }
    } catch (_) {}
  })().catch((err) => {
    if (roomsSchemaDb === db) {
      roomsSchemaPromise = null;
      roomsSchemaDb = null;
    }
    throw err;
  });
  return roomsSchemaPromise;
}

export async function listActiveRooms(db) {
  await ensureRoomsSchema(db);
  const res = await db.prepare(`
    SELECT room_code AS roomCode, name, description, active, is_default AS isDefault, created_at AS createdAt
    FROM rooms
    WHERE active = 1
    ORDER BY is_default DESC, created_at ASC
  `).all();
  return (res.results || []).map((r) => ({
    roomCode: r.roomCode,
    name: r.name,
    description: r.description || '',
    active: Boolean(r.active),
    isDefault: Boolean(r.isDefault),
    createdAt: Number(r.createdAt || 0)
  }));
}

export async function listAllRoomsWithStats(db) {
  await ensureRoomsSchema(db);
  const onlineCutoff = Date.now() - 120 * 1000;
  const [roomsRes, playerCountsRes, onlineCountsRes] = await Promise.all([
    db.prepare(`
      SELECT room_code AS roomCode, name, description, active, is_default AS isDefault, created_at AS createdAt
      FROM rooms
      ORDER BY is_default DESC, created_at ASC
    `).all(),
    db.prepare('SELECT room_code AS roomCode, COUNT(*) AS cnt FROM players GROUP BY room_code').all().catch(() => ({ results: [] })),
    db.prepare('SELECT room_code AS roomCode, COUNT(*) AS cnt FROM room_presence WHERE last_seen >= ? GROUP BY room_code')
      .bind(onlineCutoff)
      .all()
      .catch(() => ({ results: [] }))
  ]);

  const playerMap = new Map((playerCountsRes.results || []).map((r) => [r.roomCode, Number(r.cnt || 0)]));
  const onlineMap = new Map((onlineCountsRes.results || []).map((r) => [r.roomCode, Number(r.cnt || 0)]));

  return (roomsRes.results || []).map((r) => ({
    roomCode: r.roomCode,
    name: r.name,
    description: r.description || '',
    active: Boolean(r.active),
    isDefault: Boolean(r.isDefault),
    createdAt: Number(r.createdAt || 0),
    playerCount: playerMap.get(r.roomCode) || 0,
    onlineCount: onlineMap.get(r.roomCode) || 0
  }));
}

export async function getActiveRoom(db, rawRoomCode) {
  await ensureRoomsSchema(db);
  const code = sanitizeRoomCode(rawRoomCode);
  if (!code) return null;
  const r = await db.prepare(`
    SELECT room_code AS roomCode, name, description, active, is_default AS isDefault, created_at AS createdAt
    FROM rooms
    WHERE room_code = ? AND active = 1
    LIMIT 1
  `).bind(code).first();
  if (!r) return null;
  return {
    roomCode: r.roomCode,
    name: r.name,
    description: r.description || '',
    active: Boolean(r.active),
    isDefault: Boolean(r.isDefault),
    createdAt: Number(r.createdAt || 0)
  };
}

export async function listAccountRoomSummaries(db, accountId) {
  await ensureRoomsSchema(db);
  const activeRooms = await listActiveRooms(db);
  if (!accountId) {
    return activeRooms.map((r) => ({
      roomCode: r.roomCode,
      name: r.name,
      description: r.description,
      isDefault: r.isDefault,
      hasCharacter: false,
      level: 0,
      playerId: ''
    }));
  }

  const profilesRes = await db.prepare(`
    SELECT p.room_code AS roomCode, p.player_id AS playerId, p.level AS level
    FROM players p
    WHERE p.player_id = ?
       OR p.player_id IN (SELECT player_id FROM account_room_profiles WHERE account_id = ?)
  `).bind(accountId, accountId).all();

  const byRoom = new Map();
  for (const row of profilesRes.results || []) {
    if (row && row.roomCode) {
      byRoom.set(row.roomCode, row);
    }
  }

  return activeRooms.map((r) => {
    const match = byRoom.get(r.roomCode);
    return {
      roomCode: r.roomCode,
      name: r.name,
      description: r.description,
      isDefault: r.isDefault,
      hasCharacter: Boolean(match),
      level: match ? Math.max(1, Number(match.level) || 1) : 0,
      playerId: match ? match.playerId : ''
    };
  });
}

async function insertStarterPlayerRow(db, { playerId, uniqueId, publicHandle, nickname, roomCode, now, playerAge, playerGender }) {
  const invJson = JSON.stringify(STARTER_INVENTORY);
  const statsJson = JSON.stringify(buildStarterBattleStats({ playerAge, playerGender }));
  await db.prepare(`
    INSERT INTO players (
      player_id, unique_id, public_handle, nickname, nickname_lower, room_code,
      level, xp, hp, max_hp, mp, max_mp, gold,
      inventory_json, clues_json, completed_npcs_json, defeated_beasts_json,
      battle_stats_json, backyard_json, cottage_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 1, 0, 100, 100, 60, 60, 20, ?, '[]', '{}', '{}', ?, '{}', '{}', ?)
  `).bind(
    playerId,
    uniqueId,
    publicHandle,
    nickname,
    nickname.toLowerCase(),
    roomCode,
    invJson,
    statsJson,
    now
  ).run();
}

export async function resolveOrCreateRoomPlayer(db, { accountId, nickname, playerAge, playerGender }, rawRoomCode) {
  await ensureRoomsSchema(db);
  const requested = sanitizeRoomCode(rawRoomCode);
  if (rawRoomCode !== undefined && rawRoomCode !== null && String(rawRoomCode).trim() !== '' && !requested) {
    return { ok: false, error: 'ROOM_UNAVAILABLE', message: '该房间号格式无效 / Invalid server room code.' };
  }
  const roomCode = requested || DEFAULT_ROOM_CODE;
  const room = await getActiveRoom(db, roomCode);
  if (!room) {
    return { ok: false, error: 'ROOM_UNAVAILABLE', message: '该房间未开放或已关闭 / This server room is not open.' };
  }

  const cleanNick = String(nickname || '风谷旅人').trim().slice(0, 16) || '风谷旅人';
  const now = Date.now();

  if (roomCode === DEFAULT_ROOM_CODE) {
    const playerId = accountId;
    await db.prepare(
      'INSERT OR IGNORE INTO account_room_profiles (account_id, room_code, player_id, created_at) VALUES (?, ?, ?, ?)'
    ).bind(accountId, roomCode, playerId, now).run();

    let pRow = await db.prepare(
      'SELECT player_id, unique_id, public_handle, nickname, room_code, level FROM players WHERE player_id = ? LIMIT 1'
    ).bind(playerId).first();

    let isNewCharacter = false;
    if (!pRow) {
      const uniqueId = genUniqueId();
      const publicHandle = genPublicHandle();
      await insertStarterPlayerRow(db, {
        playerId,
        uniqueId,
        publicHandle,
        nickname: cleanNick,
        roomCode,
        now,
        playerAge,
        playerGender
      });
      isNewCharacter = true;
      pRow = {
        player_id: playerId,
        unique_id: uniqueId,
        public_handle: publicHandle,
        nickname: cleanNick,
        room_code: roomCode,
        level: 1
      };
    }

    return {
      ok: true,
      isNewCharacter,
      room,
      player: {
        playerId: pRow.player_id,
        uniqueId: pRow.unique_id || '',
        publicHandle: pRow.public_handle || '',
        nickname: pRow.nickname || cleanNick,
        roomCode,
        level: Math.max(1, Number(pRow.level) || 1)
      }
    };
  }

  // Non-default room: each room gets its own isolated player_id + fresh Lv.1 character
  let mapRow = await db.prepare(
    'SELECT player_id AS playerId FROM account_room_profiles WHERE account_id = ? AND room_code = ? LIMIT 1'
  ).bind(accountId, roomCode).first();

  if (mapRow && mapRow.playerId) {
    let pRow = await db.prepare(
      'SELECT player_id, unique_id, public_handle, nickname, room_code, level FROM players WHERE player_id = ? LIMIT 1'
    ).bind(mapRow.playerId).first();

    if (!pRow) {
      const uniqueId = genUniqueId();
      const publicHandle = genPublicHandle();
      await insertStarterPlayerRow(db, {
        playerId: mapRow.playerId,
        uniqueId,
        publicHandle,
        nickname: cleanNick,
        roomCode,
        now,
        playerAge,
        playerGender
      });
      return {
        ok: true,
        isNewCharacter: true,
        room,
        player: {
          playerId: mapRow.playerId,
          uniqueId,
          publicHandle,
          nickname: cleanNick,
          roomCode,
          level: 1
        }
      };
    }

    return {
      ok: true,
      isNewCharacter: false,
      room,
      player: {
        playerId: pRow.player_id,
        uniqueId: pRow.unique_id || '',
        publicHandle: pRow.public_handle || '',
        nickname: pRow.nickname || cleanNick,
        roomCode,
        level: Math.max(1, Number(pRow.level) || 1)
      }
    };
  }

  const newPlayerId = genPlayerId();
  const uniqueId = genUniqueId();
  const publicHandle = genPublicHandle();

  try {
    await db.prepare(
      'INSERT INTO account_room_profiles (account_id, room_code, player_id, created_at) VALUES (?, ?, ?, ?)'
    ).bind(accountId, roomCode, newPlayerId, now).run();
  } catch (err) {
    // Handle concurrent creation race cleanly by re-reading the winning row
    const raceRow = await db.prepare(
      'SELECT player_id AS playerId FROM account_room_profiles WHERE account_id = ? AND room_code = ? LIMIT 1'
    ).bind(accountId, roomCode).first();
    if (raceRow && raceRow.playerId) {
      const existingP = await db.prepare(
        'SELECT player_id, unique_id, public_handle, nickname, room_code, level FROM players WHERE player_id = ? LIMIT 1'
      ).bind(raceRow.playerId).first();
      if (existingP) {
        return {
          ok: true,
          isNewCharacter: false,
          room,
          player: {
            playerId: existingP.player_id,
            uniqueId: existingP.unique_id || '',
            publicHandle: existingP.public_handle || '',
            nickname: existingP.nickname || cleanNick,
            roomCode,
            level: Math.max(1, Number(existingP.level) || 1)
          }
        };
      }
    }
    throw err;
  }

  await insertStarterPlayerRow(db, {
    playerId: newPlayerId,
    uniqueId,
    publicHandle,
    nickname: cleanNick,
    roomCode,
    now,
    playerAge,
    playerGender
  });

  return {
    ok: true,
    isNewCharacter: true,
    room,
    player: {
      playerId: newPlayerId,
      uniqueId,
      publicHandle,
      nickname: cleanNick,
      roomCode,
      level: 1
    }
  };
}
