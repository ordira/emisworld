import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';
import {
  CHAT_REACTION_EMOJIS,
  CHAT_RECALL_WINDOW_MS,
  CHAT_RETENTION_DAYS,
  MAX_GROUP_MEMBERS,
  MAX_GROUP_NAME_LEN,
  MAX_MESSAGE_LEN,
  dmChannelKey,
  ensureSocialChatSchema,
  filterChatText,
  genId,
  getChatRetentionCutoff,
  getMutualFriendPlayerIds,
  getOnlinePlayerIdSet,
  groupChannelKey,
  isMutualFriend,
  purgeExpiredChatMessages,
  touchChatPresence
} from '../../cloudflare/social-chat-lib.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const SEND_COOLDOWN_MS = 800;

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

async function resolveCaller(context, bodyPlayerId = '') {
  const { request, env } = context;
  const session = context.data && context.data.session;
  const sessionPlayerId = session && session.playerId ? String(session.playerId).trim() : '';
  const url = new URL(request.url);
  const playerId = sessionPlayerId || String(bodyPlayerId || url.searchParams.get('id') || '').trim().slice(0, 64);
  if (!playerId) return null;

  const selfRow = await env.DB.prepare(
    'SELECT player_id, unique_id, public_handle, nickname, level, room_code FROM players WHERE player_id = ? LIMIT 1'
  ).bind(playerId).first();
  if (!selfRow) return null;

  const roomCode = (session && sanitizeRoomCode(session.roomCode)) || sanitizeRoomCode(selfRow.room_code) || DEFAULT_ROOM_CODE;
  return {
    playerId: selfRow.player_id,
    // Internal only for secret-code leak check; NEVER expose in responses!
    _ownUniqueId: selfRow.unique_id || '',
    publicHandle: selfRow.public_handle || '',
    nickname: selfRow.nickname || 'WindTraveler',
    level: Number(selfRow.level) || 1,
    roomCode
  };
}

function parseMentionsJson(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== 'string') return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((m) => m && typeof m === 'object' && m.handle)
      .map((m) => ({
        handle: String(m.handle || '').slice(0, 32),
        nickname: String(m.nickname || '').slice(0, 32)
      }));
  } catch (_) {
    return [];
  }
}

function serializeMessage(r, selfHandle, reactions = []) {
  const recalledAt = Number(r.recalled_at !== undefined ? r.recalled_at : r.recalledAt) || 0;
  const recalled = recalledAt > 0;
  const replyId = Number(r.reply_to_msg_id || (r.replyTo && r.replyTo.id)) || 0;
  return {
    id: Number(r.message_id || r.id) || 0,
    channelType: r.channel_type || r.channelType,
    senderHandle: r.sender_handle || r.senderHandle || '',
    senderNickname: r.sender_nickname || r.senderNickname || '',
    senderLevel: Number(r.sender_level !== undefined ? r.sender_level : r.senderLevel) || 1,
    content: recalled ? '' : (r.content || ''),
    kind: r.kind || 'text',
    createdAt: Number(r.created_at !== undefined ? r.created_at : r.createdAt) || 0,
    isSelf: Boolean(selfHandle && (r.sender_handle || r.senderHandle) === selfHandle),
    recalled,
    recalledAt,
    replyTo: (!recalled && replyId > 0) ? {
      id: replyId,
      senderNickname: String(r.reply_to_sender || (r.replyTo && r.replyTo.senderNickname) || ''),
      excerpt: String(r.reply_to_excerpt || (r.replyTo && r.replyTo.excerpt) || '')
    } : null,
    mentions: recalled ? [] : parseMentionsJson(r.mentions_json !== undefined ? r.mentions_json : r.mentions),
    reactions: recalled ? [] : (Array.isArray(reactions) ? reactions : [])
  };
}

function aggregateReactionRows(rows, callerHandle) {
  const byEmoji = new Map();
  for (const r of (rows || [])) {
    if (!r || !r.emoji) continue;
    let entry = byEmoji.get(r.emoji);
    if (!entry) {
      entry = { emoji: r.emoji, count: 0, reactedByMe: false, names: [] };
      byEmoji.set(r.emoji, entry);
    }
    entry.count += 1;
    if (callerHandle && r.player_handle === callerHandle) {
      entry.reactedByMe = true;
    }
    if (r.player_nickname && entry.names.length < 12) {
      entry.names.push(r.player_nickname);
    }
  }
  const arr = Array.from(byEmoji.values());
  arr.sort((a, b) => {
    const ia = CHAT_REACTION_EMOJIS.indexOf(a.emoji);
    const ib = CHAT_REACTION_EMOJIS.indexOf(b.emoji);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  return arr;
}

async function buildReactionsMap(db, channelKey, minId, maxId, callerHandle) {
  const map = new Map();
  if (!db || !channelKey || !minId || !maxId || maxId < minId) return map;
  const { results } = await db.prepare(`
    SELECT message_id, emoji, player_handle, player_nickname
    FROM chat_message_reactions
    WHERE channel_key = ? AND message_id >= ? AND message_id <= ?
    ORDER BY created_at ASC
  `).bind(channelKey, minId, maxId).all();
  const groupedRows = new Map();
  for (const r of (results || [])) {
    const mid = Number(r.message_id) || 0;
    if (!mid) continue;
    if (!groupedRows.has(mid)) groupedRows.set(mid, []);
    groupedRows.get(mid).push(r);
  }
  for (const [mid, list] of groupedRows.entries()) {
    map.set(mid, aggregateReactionRows(list, callerHandle));
  }
  return map;
}

async function getMessageReactions(db, messageId, callerHandle) {
  const { results } = await db.prepare(`
    SELECT emoji, player_handle, player_nickname
    FROM chat_message_reactions
    WHERE message_id = ?
    ORDER BY created_at ASC
  `).bind(messageId).all();
  return aggregateReactionRows(results || [], callerHandle);
}

async function verifyChannelAccessForMessage(db, caller, msg) {
  if (!msg) return { ok: false, status: 404, error: 'MESSAGE_NOT_FOUND' };
  if (msg.channel_type === 'dm') {
    const parts = String(msg.channel_key || '').split(':');
    if (parts[0] !== 'dm' || parts.length !== 3) {
      return { ok: false, status: 400, error: 'INVALID_CHANNEL_TYPE' };
    }
    const otherId = parts[1] === caller.playerId ? parts[2] : (parts[2] === caller.playerId ? parts[1] : '');
    if (!otherId) return { ok: false, status: 403, error: 'MUTUAL_FRIENDS_ONLY' };
    const mutual = await isMutualFriend(db, caller.playerId, otherId);
    if (!mutual) return { ok: false, status: 403, error: 'MUTUAL_FRIENDS_ONLY' };
    return { ok: true };
  }
  if (msg.channel_type === 'group') {
    const groupId = String(msg.channel_key || '').startsWith('grp:') ? String(msg.channel_key).slice(4) : '';
    if (!groupId) return { ok: false, status: 404, error: 'GROUP_NOT_FOUND' };
    const mem = await db.prepare(
      'SELECT 1 FROM chat_group_members WHERE group_id = ? AND player_id = ? LIMIT 1'
    ).bind(groupId, caller.playerId).first();
    if (!mem) return { ok: false, status: 403, error: 'NOT_GROUP_MEMBER' };
    return { ok: true };
  }
  return { ok: false, status: 400, error: 'INVALID_CHANNEL_TYPE' };
}

async function upsertReadCursor(db, playerId, channelKey, msgId = 0, reactionId = 0) {
  const mId = Math.max(0, Math.floor(Number(msgId) || 0));
  const rId = Math.max(0, Math.floor(Number(reactionId) || 0));
  if (!playerId || !channelKey || (mId <= 0 && rId <= 0)) return;
  await db.prepare(`
    INSERT INTO chat_reads (player_id, channel_key, last_read_msg_id, last_read_reaction_id, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT (player_id, channel_key) DO UPDATE SET
      last_read_msg_id = MAX(chat_reads.last_read_msg_id, excluded.last_read_msg_id),
      last_read_reaction_id = MAX(chat_reads.last_read_reaction_id, excluded.last_read_reaction_id),
      updated_at = excluded.updated_at
  `).bind(playerId, channelKey, mId, rId, Date.now()).run();
}

async function getChannelSummaryStats(db, playerId, channelKey, selfHandle) {
  const cutoff = getChatRetentionCutoff();
  const readRow = await db.prepare(
    'SELECT last_read_msg_id, last_read_reaction_id FROM chat_reads WHERE player_id = ? AND channel_key = ? LIMIT 1'
  ).bind(playerId, channelKey).first();
  const lastReadId = Number(readRow && readRow.last_read_msg_id) || 0;
  const lastReadReactionId = Number(readRow && readRow.last_read_reaction_id) || 0;

  const lastMsgRow = await db.prepare(`
    SELECT message_id, channel_type, sender_handle, sender_nickname, sender_level, content, kind, recalled_at, mentions_json, created_at
    FROM chat_messages
    WHERE channel_key = ? AND created_at >= ?
      AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
    ORDER BY message_id DESC
    LIMIT 1
  `).bind(channelKey, cutoff, playerId, channelKey).first();

  const unreadRow = await db.prepare(`
    SELECT COUNT(*) AS cnt
    FROM chat_messages
    WHERE channel_key = ?
      AND message_id > ?
      AND sender_player_id != ?
      AND kind != 'system'
      AND recalled_at = 0
      AND created_at >= ?
      AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
  `).bind(channelKey, lastReadId, playerId, cutoff, playerId, channelKey).first();

  const unreadReactionRow = await db.prepare(`
    SELECT COUNT(*) AS cnt
    FROM chat_message_reactions r
    JOIN chat_messages m ON m.message_id = r.message_id
    WHERE r.channel_key = ?
      AND COALESCE(NULLIF(r.reaction_id, 0), r.rowid) > ?
      AND r.player_id != ?
      AND r.created_at >= ?
      AND m.recalled_at = 0
      AND r.message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
  `).bind(channelKey, lastReadReactionId, playerId, cutoff, playerId, channelKey).first();

  const lastReactionRow = await db.prepare(`
    SELECT COALESCE(NULLIF(r.reaction_id, 0), r.rowid) AS reaction_id, r.message_id, r.emoji, r.player_handle, r.player_nickname, r.created_at
    FROM chat_message_reactions r
    JOIN chat_messages m ON m.message_id = r.message_id
    WHERE r.channel_key = ?
      AND r.created_at >= ?
      AND m.recalled_at = 0
      AND r.message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
    ORDER BY COALESCE(NULLIF(r.reaction_id, 0), r.rowid) DESC
    LIMIT 1
  `).bind(channelKey, cutoff, playerId, channelKey).first();

  let unreadMentionCount = 0;
  if (selfHandle) {
    const { results: mentionRows } = await db.prepare(`
      SELECT mentions_json
      FROM chat_messages
      WHERE channel_key = ?
        AND message_id > ?
        AND sender_player_id != ?
        AND kind != 'system'
        AND recalled_at = 0
        AND mentions_json != '[]'
        AND created_at >= ?
        AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
      ORDER BY message_id DESC
      LIMIT 50
    `).bind(channelKey, lastReadId, playerId, cutoff, playerId, channelKey).all();
    for (const mr of (mentionRows || [])) {
      const mList = parseMentionsJson(mr.mentions_json);
      if (mList.some((m) => m.handle === selfHandle)) {
        unreadMentionCount += 1;
      }
    }
  }

  const unreadMsgCount = Number(unreadRow && unreadRow.cnt) || 0;
  const unreadReactionCount = Number(unreadReactionRow && unreadReactionRow.cnt) || 0;
  const lastReaction = lastReactionRow ? {
    id: Number(lastReactionRow.reaction_id) || 0,
    messageId: Number(lastReactionRow.message_id) || 0,
    emoji: lastReactionRow.emoji,
    actorHandle: lastReactionRow.player_handle || '',
    actorNickname: lastReactionRow.player_nickname || '',
    createdAt: Number(lastReactionRow.created_at) || 0,
    isSelf: Boolean(selfHandle && lastReactionRow.player_handle === selfHandle)
  } : null;

  return {
    lastMessage: lastMsgRow ? serializeMessage(lastMsgRow, selfHandle) : null,
    lastReaction,
    unreadCount: unreadMsgCount + unreadReactionCount,
    unreadReactionCount,
    unreadMentionCount
  };
}

async function buildGroupPayload(db, groupId, callerPlayerId, callerHandle, includeStats = false, onlineSetOpt = null) {
  const grp = await db.prepare(`
    SELECT g.group_id, g.room_code, g.name, g.owner_player_id, g.max_members, g.created_at, g.updated_at,
           op.public_handle AS owner_handle
    FROM chat_groups g
    LEFT JOIN players op ON op.player_id = g.owner_player_id
    WHERE g.group_id = ?
    LIMIT 1
  `).bind(groupId).first();
  if (!grp) return null;

  const onlineSet = onlineSetOpt || await getOnlinePlayerIdSet(db, grp.room_code);

  const { results: memberRows } = await db.prepare(`
    SELECT m.player_id AS playerId, m.role, m.joined_at, p.public_handle AS publicHandle, p.nickname, p.level
    FROM chat_group_members m
    JOIN players p ON p.player_id = m.player_id
    WHERE m.group_id = ?
    ORDER BY CASE WHEN m.role = 'owner' THEN 0 ELSE 1 END, m.joined_at ASC
  `).bind(groupId).all();

  const members = (memberRows || []).map((m) => ({
    publicHandle: m.publicHandle,
    nickname: m.nickname,
    level: Number(m.level) || 1,
    role: m.role === 'owner' ? 'owner' : 'member',
    isOnline: Boolean(onlineSet && onlineSet.has(m.playerId))
  }));

  const isOwner = grp.owner_player_id === callerPlayerId;
  let pendingInvites = [];
  if (isOwner) {
    const { results: reqRows } = await db.prepare(`
      SELECT r.request_id AS requestId, r.created_at AS createdAt,
             inv.public_handle AS inviterHandle, inv.nickname AS inviterNickname,
             tar.public_handle AS inviteeHandle, tar.nickname AS inviteeNickname, tar.level AS inviteeLevel
      FROM chat_group_invite_requests r
      JOIN players inv ON inv.player_id = r.inviter_player_id
      JOIN players tar ON tar.player_id = r.invitee_player_id
      WHERE r.group_id = ? AND r.status = 'pending'
      ORDER BY r.created_at DESC
      LIMIT 40
    `).bind(groupId).all();
    pendingInvites = (reqRows || []).map((r) => ({
      requestId: r.requestId,
      inviterHandle: r.inviterHandle,
      inviterNickname: r.inviterNickname,
      inviteeHandle: r.inviteeHandle,
      inviteeNickname: r.inviteeNickname,
      inviteeLevel: Number(r.inviteeLevel) || 1,
      createdAt: Number(r.createdAt) || 0
    }));
  } else {
    const { results: reqRows } = await db.prepare(`
      SELECT r.request_id AS requestId, r.created_at AS createdAt,
             inv.public_handle AS inviterHandle, inv.nickname AS inviterNickname,
             tar.public_handle AS inviteeHandle, tar.nickname AS inviteeNickname, tar.level AS inviteeLevel
      FROM chat_group_invite_requests r
      JOIN players inv ON inv.player_id = r.inviter_player_id
      JOIN players tar ON tar.player_id = r.invitee_player_id
      WHERE r.group_id = ? AND r.inviter_player_id = ? AND r.status = 'pending'
      ORDER BY r.created_at DESC
      LIMIT 40
    `).bind(groupId, callerPlayerId).all();
    pendingInvites = (reqRows || []).map((r) => ({
      requestId: r.requestId,
      inviterHandle: r.inviterHandle,
      inviterNickname: r.inviterNickname,
      inviteeHandle: r.inviteeHandle,
      inviteeNickname: r.inviteeNickname,
      inviteeLevel: Number(r.inviteeLevel) || 1,
      createdAt: Number(r.createdAt) || 0
    }));
  }

  let stats = { lastMessage: null, lastReaction: null, unreadCount: 0, unreadReactionCount: 0, unreadMentionCount: 0 };
  if (includeStats) {
    stats = await getChannelSummaryStats(db, callerPlayerId, groupChannelKey(groupId), callerHandle);
  }

  return {
    groupId: grp.group_id,
    name: grp.name,
    ownerHandle: grp.owner_handle || '',
    isOwner,
    memberCount: members.length,
    maxMembers: Number(grp.max_members) || MAX_GROUP_MEMBERS,
    members,
    pendingInvites,
    pendingInviteCount: isOwner ? pendingInvites.length : 0,
    updatedAt: Number(grp.updated_at) || Number(grp.created_at) || 0,
    ...(includeStats ? stats : {})
  };
}

async function runDbBatch(db, stmts) {
  if (!stmts || !stmts.length) return [];
  const CHUNK_SIZE = 45;
  const out = [];
  if (typeof db.batch === 'function') {
    for (let i = 0; i < stmts.length; i += CHUNK_SIZE) {
      const chunk = stmts.slice(i, i + CHUNK_SIZE);
      const res = await db.batch(chunk);
      if (Array.isArray(res)) {
        for (const r of res) out.push(r);
      }
    }
    return out;
  }
  for (const s of stmts) {
    out.push(await s.all());
  }
  return out;
}

function buildStatsObject(lastMsgRow, lastReactionRow, unreadMsgCount, unreadReactionCount, unreadMentionCount, selfHandle) {
  const lastReaction = lastReactionRow ? {
    id: Number(lastReactionRow.reaction_id) || 0,
    messageId: Number(lastReactionRow.message_id) || 0,
    emoji: lastReactionRow.emoji,
    actorHandle: lastReactionRow.player_handle || '',
    actorNickname: lastReactionRow.player_nickname || '',
    createdAt: Number(lastReactionRow.created_at) || 0,
    isSelf: Boolean(selfHandle && lastReactionRow.player_handle === selfHandle)
  } : null;
  return {
    lastMessage: lastMsgRow ? serializeMessage(lastMsgRow, selfHandle) : null,
    lastReaction,
    unreadCount: (Number(unreadMsgCount) || 0) + (Number(unreadReactionCount) || 0),
    unreadReactionCount: Number(unreadReactionCount) || 0,
    unreadMentionCount: Number(unreadMentionCount) || 0
  };
}

async function getChannelsSummaryStatsBatch(db, channels, playerId, selfHandle) {
  const statsMap = new Map();
  if (!db || !Array.isArray(channels) || !channels.length) return statsMap;

  const cutoff = getChatRetentionCutoff();
  const readMap = new Map();
  const keys = channels.map((c) => c.channelKey);
  const READ_CHUNK = 40;
  const readStmts = [];
  for (let i = 0; i < keys.length; i += READ_CHUNK) {
    const slice = keys.slice(i, i + READ_CHUNK);
    const placeholders = slice.map(() => '?').join(', ');
    readStmts.push(
      db.prepare(`
        SELECT channel_key, last_read_msg_id, last_read_reaction_id
        FROM chat_reads
        WHERE player_id = ? AND channel_key IN (${placeholders})
      `).bind(playerId, ...slice)
    );
  }
  const readResults = await runDbBatch(db, readStmts);
  for (const res of readResults) {
    for (const r of ((res && res.results) || [])) {
      if (r && r.channel_key) {
        readMap.set(r.channel_key, {
          lastReadId: Number(r.last_read_msg_id) || 0,
          lastReadReactionId: Number(r.last_read_reaction_id) || 0
        });
      }
    }
  }

  const stmts = [];
  const meta = [];
  for (const ch of channels) {
    const channelKey = ch.channelKey;
    const includeMentions = Boolean(ch.includeMentions && selfHandle);
    const readInfo = readMap.get(channelKey) || { lastReadId: 0, lastReadReactionId: 0 };
    const startIdx = stmts.length;

    stmts.push(
      db.prepare(`
        SELECT message_id, channel_type, sender_handle, sender_nickname, sender_level, content, kind, recalled_at, mentions_json, created_at
        FROM chat_messages
        WHERE channel_key = ? AND created_at >= ?
          AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
        ORDER BY message_id DESC
        LIMIT 1
      `).bind(channelKey, cutoff, playerId, channelKey),
      db.prepare(`
        SELECT COUNT(*) AS cnt
        FROM chat_messages
        WHERE channel_key = ?
          AND message_id > ?
          AND sender_player_id != ?
          AND kind != 'system'
          AND recalled_at = 0
          AND created_at >= ?
          AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
      `).bind(channelKey, readInfo.lastReadId, playerId, cutoff, playerId, channelKey),
      db.prepare(`
        SELECT COUNT(*) AS cnt
        FROM chat_message_reactions r
        JOIN chat_messages m ON m.message_id = r.message_id
        WHERE r.channel_key = ?
          AND COALESCE(NULLIF(r.reaction_id, 0), r.rowid) > ?
          AND r.player_id != ?
          AND r.created_at >= ?
          AND m.recalled_at = 0
          AND r.message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
      `).bind(channelKey, readInfo.lastReadReactionId, playerId, cutoff, playerId, channelKey),
      db.prepare(`
        SELECT COALESCE(NULLIF(r.reaction_id, 0), r.rowid) AS reaction_id, r.message_id, r.emoji, r.player_handle, r.player_nickname, r.created_at
        FROM chat_message_reactions r
        JOIN chat_messages m ON m.message_id = r.message_id
        WHERE r.channel_key = ?
          AND r.created_at >= ?
          AND m.recalled_at = 0
          AND r.message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
        ORDER BY COALESCE(NULLIF(r.reaction_id, 0), r.rowid) DESC
        LIMIT 1
      `).bind(channelKey, cutoff, playerId, channelKey)
    );

    if (includeMentions) {
      stmts.push(
        db.prepare(`
          SELECT mentions_json
          FROM chat_messages
          WHERE channel_key = ?
            AND message_id > ?
            AND sender_player_id != ?
            AND kind != 'system'
            AND recalled_at = 0
            AND mentions_json != '[]'
            AND created_at >= ?
            AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
          ORDER BY message_id DESC
          LIMIT 50
        `).bind(channelKey, readInfo.lastReadId, playerId, cutoff, playerId, channelKey)
      );
    }

    meta.push({ channelKey, startIdx, includeMentions });
  }

  const batchResults = await runDbBatch(db, stmts);
  const firstRow = (res) => {
    const arr = (res && res.results) || [];
    return arr.length > 0 ? arr[0] : null;
  };

  for (const m of meta) {
    const lastMsgRow = firstRow(batchResults[m.startIdx]);
    const unreadRow = firstRow(batchResults[m.startIdx + 1]);
    const unreadReactionRow = firstRow(batchResults[m.startIdx + 2]);
    const lastReactionRow = firstRow(batchResults[m.startIdx + 3]);

    let unreadMentionCount = 0;
    if (m.includeMentions) {
      const mentionRows = (batchResults[m.startIdx + 4] && batchResults[m.startIdx + 4].results) || [];
      for (const mr of mentionRows) {
        const mList = parseMentionsJson(mr.mentions_json);
        if (mList.some((x) => x.handle === selfHandle)) {
          unreadMentionCount += 1;
        }
      }
    }

    statsMap.set(
      m.channelKey,
      buildStatsObject(
        lastMsgRow,
        lastReactionRow,
        Number(unreadRow && unreadRow.cnt) || 0,
        Number(unreadReactionRow && unreadReactionRow.cnt) || 0,
        unreadMentionCount,
        selfHandle
      )
    );
  }

  return statsMap;
}

async function buildGroupsSummaryBatch(db, groupIds, callerPlayerId, callerHandle, onlineSet, statsMap) {
  if (!db || !Array.isArray(groupIds) || !groupIds.length) return [];

  const CHUNK = 40;
  const stmts = [];
  const chunkCount = Math.ceil(groupIds.length / CHUNK);
  for (let i = 0; i < groupIds.length; i += CHUNK) {
    const slice = groupIds.slice(i, i + CHUNK);
    const placeholders = slice.map(() => '?').join(', ');
    stmts.push(
      db.prepare(`
        SELECT g.group_id, g.room_code, g.name, g.owner_player_id, g.max_members, g.created_at, g.updated_at,
               op.public_handle AS owner_handle
        FROM chat_groups g
        LEFT JOIN players op ON op.player_id = g.owner_player_id
        WHERE g.group_id IN (${placeholders})
      `).bind(...slice),
      db.prepare(`
        SELECT m.group_id, m.player_id AS playerId, m.role, m.joined_at, p.public_handle AS publicHandle, p.nickname, p.level
        FROM chat_group_members m
        JOIN players p ON p.player_id = m.player_id
        WHERE m.group_id IN (${placeholders})
        ORDER BY CASE WHEN m.role = 'owner' THEN 0 ELSE 1 END, m.joined_at ASC
      `).bind(...slice),
      db.prepare(`
        SELECT r.group_id, r.request_id AS requestId, r.inviter_player_id AS inviterPlayerId, r.created_at AS createdAt,
               inv.public_handle AS inviterHandle, inv.nickname AS inviterNickname,
               tar.public_handle AS inviteeHandle, tar.nickname AS inviteeNickname, tar.level AS inviteeLevel
        FROM chat_group_invite_requests r
        JOIN players inv ON inv.player_id = r.inviter_player_id
        JOIN players tar ON tar.player_id = r.invitee_player_id
        WHERE r.group_id IN (${placeholders}) AND r.status = 'pending'
        ORDER BY r.created_at DESC
      `).bind(...slice)
    );
  }

  const results = await runDbBatch(db, stmts);
  const groupRowMap = new Map();
  const membersMap = new Map();
  const invitesMap = new Map();

  for (let c = 0; c < chunkCount; c++) {
    const gRes = results[c * 3];
    const mRes = results[c * 3 + 1];
    const rRes = results[c * 3 + 2];

    for (const g of ((gRes && gRes.results) || [])) {
      if (g && g.group_id) groupRowMap.set(g.group_id, g);
    }
    for (const m of ((mRes && mRes.results) || [])) {
      if (!m || !m.group_id) continue;
      if (!membersMap.has(m.group_id)) membersMap.set(m.group_id, []);
      membersMap.get(m.group_id).push({
        publicHandle: m.publicHandle,
        nickname: m.nickname,
        level: Number(m.level) || 1,
        role: m.role === 'owner' ? 'owner' : 'member',
        isOnline: Boolean(onlineSet && onlineSet.has(m.playerId))
      });
    }
    for (const r of ((rRes && rRes.results) || [])) {
      if (!r || !r.group_id) continue;
      if (!invitesMap.has(r.group_id)) invitesMap.set(r.group_id, []);
      invitesMap.get(r.group_id).push(r);
    }
  }

  const emptyStats = { lastMessage: null, lastReaction: null, unreadCount: 0, unreadReactionCount: 0, unreadMentionCount: 0 };
  const groups = [];
  for (const groupId of groupIds) {
    const grp = groupRowMap.get(groupId);
    if (!grp) continue;
    const members = membersMap.get(groupId) || [];
    const isOwner = grp.owner_player_id === callerPlayerId;
    const rawInvites = invitesMap.get(groupId) || [];
    const pendingInvites = rawInvites
      .filter((r) => isOwner || r.inviterPlayerId === callerPlayerId)
      .slice(0, 40)
      .map((r) => ({
        requestId: r.requestId,
        inviterHandle: r.inviterHandle,
        inviterNickname: r.inviterNickname,
        inviteeHandle: r.inviteeHandle,
        inviteeNickname: r.inviteeNickname,
        inviteeLevel: Number(r.inviteeLevel) || 1,
        createdAt: Number(r.createdAt) || 0
      }));
    const stats = (statsMap && statsMap.get(groupChannelKey(groupId))) || emptyStats;
    groups.push({
      groupId: grp.group_id,
      name: grp.name,
      ownerHandle: grp.owner_handle || '',
      isOwner,
      memberCount: members.length,
      maxMembers: Number(grp.max_members) || MAX_GROUP_MEMBERS,
      members,
      pendingInvites,
      pendingInviteCount: isOwner ? pendingInvites.length : 0,
      updatedAt: Number(grp.updated_at) || Number(grp.created_at) || 0,
      ...stats
    });
  }
  return groups;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await purgeExpiredChatMessages(env.DB);

  const caller = await resolveCaller(context);
  if (!caller) return jsonResponse({ ok: false, error: 'Missing player id' }, 400);
  await touchChatPresence(env.DB, caller.playerId, caller.roomCode);

  const url = new URL(request.url);
  const mode = (url.searchParams.get('mode') || 'summary').trim();

  if (mode === 'messages') {
    const channelType = (url.searchParams.get('channelType') || '').trim();
    const afterId = Math.max(0, Math.floor(Number(url.searchParams.get('afterId')) || 0));
    const markRead = url.searchParams.get('markRead') !== '0';

    let channelKey = '';
    let groupPayload = null;

    if (channelType === 'dm') {
      const targetHandle = (url.searchParams.get('targetHandle') || '').trim().slice(0, 32);
      if (!targetHandle) return jsonResponse({ ok: false, error: 'MISSING_TARGET' }, 400);
      const target = await env.DB.prepare(
        'SELECT player_id, public_handle, nickname, level FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
      ).bind(targetHandle, caller.roomCode).first();
      if (!target) return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);
      const mutual = await isMutualFriend(env.DB, caller.playerId, target.player_id);
      if (!mutual) return jsonResponse({ ok: false, error: 'MUTUAL_FRIENDS_ONLY' }, 403);
      channelKey = dmChannelKey(caller.playerId, target.player_id);
    } else if (channelType === 'group') {
      const groupId = (url.searchParams.get('groupId') || '').trim().slice(0, 48);
      if (!groupId) return jsonResponse({ ok: false, error: 'MISSING_GROUP_ID' }, 400);
      const mem = await env.DB.prepare(
        'SELECT 1 FROM chat_group_members WHERE group_id = ? AND player_id = ? LIMIT 1'
      ).bind(groupId, caller.playerId).first();
      if (!mem) return jsonResponse({ ok: false, error: 'NOT_GROUP_MEMBER' }, 403);
      channelKey = groupChannelKey(groupId);
      groupPayload = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, false);
      if (!groupPayload) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);
    } else {
      return jsonResponse({ ok: false, error: 'INVALID_CHANNEL_TYPE' }, 400);
    }

    const cutoff = getChatRetentionCutoff();
    let rows;
    if (afterId > 0) {
      const res = await env.DB.prepare(`
        SELECT message_id, channel_type, sender_handle, sender_nickname, sender_level, content, kind,
               reply_to_msg_id, reply_to_sender, reply_to_excerpt, recalled_at, mentions_json, created_at
        FROM chat_messages
        WHERE channel_key = ? AND message_id > ? AND created_at >= ?
          AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
        ORDER BY message_id ASC
        LIMIT 60
      `).bind(channelKey, afterId, cutoff, caller.playerId, channelKey).all();
      rows = (res && res.results) || [];
    } else {
      const res = await env.DB.prepare(`
        SELECT message_id, channel_type, sender_handle, sender_nickname, sender_level, content, kind,
               reply_to_msg_id, reply_to_sender, reply_to_excerpt, recalled_at, mentions_json, created_at
        FROM chat_messages
        WHERE channel_key = ? AND created_at >= ?
          AND message_id NOT IN (SELECT message_id FROM chat_hidden_messages WHERE player_id = ? AND channel_key = ?)
        ORDER BY message_id DESC
        LIMIT 60
      `).bind(channelKey, cutoff, caller.playerId, channelKey).all();
      rows = ((res && res.results) || []).reverse();
    }

    let reactionsMap = new Map();
    if (rows.length > 0) {
      const minId = Number(rows[0].message_id) || 0;
      const maxId = Number(rows[rows.length - 1].message_id) || 0;
      reactionsMap = await buildReactionsMap(env.DB, channelKey, minId, maxId, caller.publicHandle);
    }

    const messages = rows.map((r) => serializeMessage(r, caller.publicHandle, reactionsMap.get(Number(r.message_id)) || []));
    if (markRead) {
      const maxMsgId = messages.length > 0 ? messages[messages.length - 1].id : 0;
      const rxMaxRow = await env.DB.prepare(
        'SELECT COALESCE(MAX(COALESCE(NULLIF(reaction_id, 0), rowid)), 0) AS maxId FROM chat_message_reactions WHERE channel_key = ?'
      ).bind(channelKey).first();
      const maxReactionId = Number(rxMaxRow && rxMaxRow.maxId) || 0;
      if (maxMsgId > 0 || maxReactionId > 0) {
        await upsertReadCursor(env.DB, caller.playerId, channelKey, maxMsgId, maxReactionId);
      }
    }

    return jsonResponse({
      ok: true,
      messages,
      ...(groupPayload ? { group: groupPayload } : {})
    });
  }

  // mode === 'summary'
  const [onlineSet, friendRes, grpRes, pendingRow] = await Promise.all([
    getOnlinePlayerIdSet(env.DB, caller.roomCode),
    env.DB.prepare(`
      SELECT p.player_id AS playerId, p.public_handle AS publicHandle, p.nickname, p.level
      FROM friendships f1
      JOIN friendships f2
        ON f2.owner_player_id = f1.friend_player_id
       AND f2.friend_player_id = f1.owner_player_id
      JOIN players p ON p.player_id = f1.friend_player_id
      WHERE f1.owner_player_id = ? AND p.room_code = ?
      ORDER BY p.nickname ASC
    `).bind(caller.playerId, caller.roomCode).all(),
    env.DB.prepare(`
      SELECT g.group_id AS groupId
      FROM chat_group_members m
      JOIN chat_groups g ON g.group_id = m.group_id
      WHERE m.player_id = ? AND g.room_code = ?
      ORDER BY g.updated_at DESC
      LIMIT 40
    `).bind(caller.playerId, caller.roomCode).all(),
    env.DB.prepare(
      "SELECT COUNT(*) AS cnt FROM friend_requests WHERE to_player_id = ? AND room_code = ? AND status = 'pending'"
    ).bind(caller.playerId, caller.roomCode).first()
  ]);

  const friendRows = (friendRes && friendRes.results) || [];
  const grpRows = (grpRes && grpRes.results) || [];
  const groupIds = grpRows.map((r) => r.groupId).filter(Boolean);

  const channelDefs = [
    ...friendRows.map((fr) => ({ channelKey: dmChannelKey(caller.playerId, fr.playerId), includeMentions: false })),
    ...groupIds.map((gid) => ({ channelKey: groupChannelKey(gid), includeMentions: Boolean(caller.publicHandle) }))
  ];

  const emptyStats = { lastMessage: null, lastReaction: null, unreadCount: 0, unreadReactionCount: 0, unreadMentionCount: 0 };
  const statsMap = await getChannelsSummaryStatsBatch(env.DB, channelDefs, caller.playerId, caller.publicHandle);
  const builtGroups = await buildGroupsSummaryBatch(env.DB, groupIds, caller.playerId, caller.publicHandle, onlineSet, statsMap);

  const dms = [];
  let totalUnread = 0;
  for (const fr of friendRows) {
    const cKey = dmChannelKey(caller.playerId, fr.playerId);
    const stats = statsMap.get(cKey) || emptyStats;
    totalUnread += stats.unreadCount;
    dms.push({
      publicHandle: fr.publicHandle,
      nickname: fr.nickname,
      level: Number(fr.level) || 1,
      isOnline: onlineSet.has(fr.playerId),
      lastMessage: stats.lastMessage,
      lastReaction: stats.lastReaction,
      unreadCount: stats.unreadCount,
      unreadReactionCount: stats.unreadReactionCount
    });
  }
  dms.sort((a, b) => {
    const ta = Math.max((a.lastMessage && a.lastMessage.createdAt) || 0, (a.lastReaction && a.lastReaction.createdAt) || 0);
    const tb = Math.max((b.lastMessage && b.lastMessage.createdAt) || 0, (b.lastReaction && b.lastReaction.createdAt) || 0);
    if (tb !== ta) return tb - ta;
    return String(a.nickname || '').localeCompare(String(b.nickname || ''));
  });

  for (const g of builtGroups) {
    totalUnread += g.unreadCount || 0;
  }
  builtGroups.sort((a, b) => {
    const ta = Math.max((a.lastMessage && a.lastMessage.createdAt) || 0, (a.lastReaction && a.lastReaction.createdAt) || 0, a.updatedAt || 0);
    const tb = Math.max((b.lastMessage && b.lastMessage.createdAt) || 0, (b.lastReaction && b.lastReaction.createdAt) || 0, b.updatedAt || 0);
    return tb - ta;
  });

  const pendingRequestCount = Number(pendingRow && pendingRow.cnt) || 0;
  const pendingGroupInviteCount = builtGroups.reduce((s, g) => s + (Number(g.pendingInviteCount) || 0), 0);
  const totalUnreadMentions = builtGroups.reduce((s, g) => s + (Number(g.unreadMentionCount) || 0), 0);

  return jsonResponse({
    ok: true,
    selfHandle: caller.publicHandle,
    retentionDays: CHAT_RETENTION_DAYS,
    pendingRequestCount,
    pendingGroupInviteCount,
    totalUnread,
    totalUnreadMentions,
    dms,
    groups: builtGroups
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);

  await ensureRoomsSchema(env.DB);
  await ensureSocialChatSchema(env.DB);
  await purgeExpiredChatMessages(env.DB);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const action = String(body.action || '').trim();
  const caller = await resolveCaller(context, body.playerId);
  if (!caller) return jsonResponse({ ok: false, error: 'Missing playerId' }, 400);
  await touchChatPresence(env.DB, caller.playerId, caller.roomCode);

  if (action === 'send') {
    const channelType = body.channelType === 'group' ? 'group' : (body.channelType === 'dm' ? 'dm' : '');
    const kind = body.kind === 'quick' ? 'quick' : 'text';
    if (!channelType) return jsonResponse({ ok: false, error: 'INVALID_CHANNEL_TYPE' }, 400);

    // Rate limit (skip for automated tests if not triggered within 800ms)
    const lastSent = await env.DB.prepare(
      "SELECT created_at FROM chat_messages WHERE sender_player_id = ? AND kind != 'system' ORDER BY message_id DESC LIMIT 1"
    ).bind(caller.playerId).first();
    const now = Date.now();
    if (lastSent && (now - Number(lastSent.created_at)) < SEND_COOLDOWN_MS) {
      return jsonResponse({ ok: false, error: 'RATE_LIMITED' }, 429);
    }

    const checked = filterChatText(body.content, {
      maxLen: MAX_MESSAGE_LEN,
      ownUniqueId: caller._ownUniqueId
    });
    if (!checked.ok) {
      return jsonResponse({ ok: false, error: checked.code }, 400);
    }

    let channelKey = '';
    let groupId = '';
    if (channelType === 'dm') {
      const targetHandle = String(body.targetHandle || '').trim().slice(0, 32);
      if (!targetHandle) return jsonResponse({ ok: false, error: 'MISSING_TARGET' }, 400);
      const target = await env.DB.prepare(
        'SELECT player_id FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
      ).bind(targetHandle, caller.roomCode).first();
      if (!target) return jsonResponse({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);
      const mutual = await isMutualFriend(env.DB, caller.playerId, target.player_id);
      if (!mutual) return jsonResponse({ ok: false, error: 'MUTUAL_FRIENDS_ONLY' }, 403);
      channelKey = dmChannelKey(caller.playerId, target.player_id);
    } else {
      groupId = String(body.groupId || '').trim().slice(0, 48);
      if (!groupId) return jsonResponse({ ok: false, error: 'MISSING_GROUP_ID' }, 400);
      const mem = await env.DB.prepare(
        'SELECT 1 FROM chat_group_members WHERE group_id = ? AND player_id = ? LIMIT 1'
      ).bind(groupId, caller.playerId).first();
      if (!mem) return jsonResponse({ ok: false, error: 'NOT_GROUP_MEMBER' }, 403);
      channelKey = groupChannelKey(groupId);
    }

    let replyToMsgId = 0;
    let replyToSender = '';
    let replyToExcerpt = '';
    const reqReplyId = Math.max(0, Math.floor(Number(body.replyToMsgId) || 0));
    if (reqReplyId > 0) {
      const ref = await env.DB.prepare(
        'SELECT message_id, sender_nickname, content, kind, recalled_at FROM chat_messages WHERE message_id = ? AND channel_key = ? LIMIT 1'
      ).bind(reqReplyId, channelKey).first();
      if (!ref || ref.kind === 'system' || Number(ref.recalled_at) > 0) {
        return jsonResponse({ ok: false, error: 'INVALID_REPLY_TARGET' }, 400);
      }
      replyToMsgId = Number(ref.message_id) || 0;
      replyToSender = String(ref.sender_nickname || '').slice(0, 32);
      replyToExcerpt = String(ref.content || '').slice(0, 64);
    }

    let mentions = [];
    if (channelType === 'group') {
      const reqHandles = new Set(
        (Array.isArray(body.mentionHandles) ? body.mentionHandles : [])
          .map((h) => String(h || '').trim().slice(0, 32))
          .filter(Boolean)
      );
      const { results: mRows } = await env.DB.prepare(`
        SELECT m.player_id, p.public_handle, p.nickname
        FROM chat_group_members m
        JOIN players p ON p.player_id = m.player_id
        WHERE m.group_id = ?
      `).bind(groupId).all();
      const textLower = checked.text.toLowerCase();
      for (const mr of (mRows || [])) {
        if (!mr || mr.player_id === caller.playerId || !mr.public_handle) continue;
        const nickLower = String(mr.nickname || '').trim().toLowerCase();
        const byText = nickLower && textLower.includes('@' + nickLower);
        if (reqHandles.has(mr.public_handle) || byText) {
          mentions.push({ handle: mr.public_handle, nickname: mr.nickname || '' });
          if (mentions.length >= 10) break;
        }
      }
    }
    const mentionsJson = JSON.stringify(mentions);

    const ins = await env.DB.prepare(`
      INSERT INTO chat_messages (
        room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level,
        content, kind, reply_to_msg_id, reply_to_sender, reply_to_excerpt, recalled_at, mentions_json, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).bind(
      caller.roomCode,
      channelType,
      channelKey,
      caller.playerId,
      caller.publicHandle,
      caller.nickname,
      caller.level,
      checked.text,
      kind,
      replyToMsgId,
      replyToSender,
      replyToExcerpt,
      mentionsJson,
      now
    ).run();

    const messageId = Number(ins && ins.meta && ins.meta.last_row_id) || 0;
    if (messageId > 0) {
      await upsertReadCursor(env.DB, caller.playerId, channelKey, messageId);
    }
    if (groupId) {
      await env.DB.prepare('UPDATE chat_groups SET updated_at = ? WHERE group_id = ?').bind(now, groupId).run();
    }

    return jsonResponse({
      ok: true,
      wasFiltered: checked.filtered,
      message: {
        id: messageId,
        channelType,
        senderHandle: caller.publicHandle,
        senderNickname: caller.nickname,
        senderLevel: caller.level,
        content: checked.text,
        kind,
        createdAt: now,
        isSelf: true,
        recalled: false,
        recalledAt: 0,
        replyTo: replyToMsgId > 0 ? { id: replyToMsgId, senderNickname: replyToSender, excerpt: replyToExcerpt } : null,
        mentions,
        reactions: []
      }
    });
  }

  if (action === 'toggle_reaction') {
    const messageId = Math.max(0, Math.floor(Number(body.messageId) || 0));
    const emoji = String(body.emoji || '').trim();
    if (!messageId || !CHAT_REACTION_EMOJIS.includes(emoji)) {
      return jsonResponse({ ok: false, error: 'INVALID_REACTION' }, 400);
    }
    const msg = await env.DB.prepare(
      'SELECT message_id, channel_type, channel_key, kind, recalled_at FROM chat_messages WHERE message_id = ? AND room_code = ? LIMIT 1'
    ).bind(messageId, caller.roomCode).first();
    if (!msg) return jsonResponse({ ok: false, error: 'MESSAGE_NOT_FOUND' }, 404);
    if (msg.kind === 'system' || Number(msg.recalled_at) > 0) {
      return jsonResponse({ ok: false, error: 'CANNOT_REACT_MESSAGE' }, 400);
    }
    const access = await verifyChannelAccessForMessage(env.DB, caller, msg);
    if (!access.ok) return jsonResponse({ ok: false, error: access.error }, access.status);

    const existing = await env.DB.prepare(
      'SELECT 1 FROM chat_message_reactions WHERE message_id = ? AND player_id = ? AND emoji = ? LIMIT 1'
    ).bind(messageId, caller.playerId, emoji).first();
    let active = false;
    if (existing) {
      await env.DB.prepare(
        'DELETE FROM chat_message_reactions WHERE message_id = ? AND player_id = ? AND emoji = ?'
      ).bind(messageId, caller.playerId, emoji).run();
      active = false;
    } else {
      const now = Date.now();
      const maxRxRow = await env.DB.prepare(
        'SELECT COALESCE(MAX(reaction_id), 0) AS maxRx, COALESCE(MAX(rowid), 0) AS maxRow FROM chat_message_reactions WHERE channel_key = ?'
      ).bind(msg.channel_key).first();
      const maxReadRow = await env.DB.prepare(
        'SELECT COALESCE(MAX(last_read_reaction_id), 0) AS maxRead FROM chat_reads WHERE channel_key = ?'
      ).bind(msg.channel_key).first();
      const nextReactionId = Math.max(
        Number(maxRxRow && maxRxRow.maxRx) || 0,
        Number(maxRxRow && maxRxRow.maxRow) || 0,
        Number(maxReadRow && maxReadRow.maxRead) || 0
      ) + 1;
      await env.DB.prepare(`
        INSERT INTO chat_message_reactions (message_id, channel_key, player_id, player_handle, player_nickname, emoji, reaction_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(messageId, msg.channel_key, caller.playerId, caller.publicHandle, caller.nickname, emoji, nextReactionId, now).run();
      await upsertReadCursor(env.DB, caller.playerId, msg.channel_key, 0, nextReactionId);
      if (msg.channel_type === 'group' && String(msg.channel_key || '').startsWith('grp:')) {
        await env.DB.prepare('UPDATE chat_groups SET updated_at = ? WHERE group_id = ?')
          .bind(now, String(msg.channel_key).slice(4)).run();
      }
      active = true;
    }
    const reactions = await getMessageReactions(env.DB, messageId, caller.publicHandle);
    return jsonResponse({ ok: true, messageId, emoji, active, reactions });
  }

  if (action === 'recall_message') {
    const messageId = Math.max(0, Math.floor(Number(body.messageId) || 0));
    if (!messageId) return jsonResponse({ ok: false, error: 'MESSAGE_NOT_FOUND' }, 404);
    const msg = await env.DB.prepare(
      'SELECT message_id, channel_type, channel_key, sender_player_id, kind, recalled_at, created_at FROM chat_messages WHERE message_id = ? AND room_code = ? LIMIT 1'
    ).bind(messageId, caller.roomCode).first();
    if (!msg) return jsonResponse({ ok: false, error: 'MESSAGE_NOT_FOUND' }, 404);
    if (msg.sender_player_id !== caller.playerId) {
      return jsonResponse({ ok: false, error: 'CANNOT_RECALL_OTHERS' }, 403);
    }
    if (msg.kind === 'system') {
      return jsonResponse({ ok: false, error: 'CANNOT_RECALL_SYSTEM' }, 400);
    }
    const access = await verifyChannelAccessForMessage(env.DB, caller, msg);
    if (!access.ok) return jsonResponse({ ok: false, error: access.error }, access.status);
    if (Number(msg.recalled_at) > 0) {
      return jsonResponse({ ok: true, messageId, alreadyRecalled: true, recalledAt: Number(msg.recalled_at) });
    }
    const now = Date.now();
    if ((now - Number(msg.created_at)) > CHAT_RECALL_WINDOW_MS) {
      return jsonResponse({ ok: false, error: 'RECALL_WINDOW_EXPIRED' }, 400);
    }
    await env.DB.prepare(`
      UPDATE chat_messages
      SET recalled_at = ?, content = '', reply_to_msg_id = 0, reply_to_sender = '', reply_to_excerpt = '', mentions_json = '[]'
      WHERE message_id = ?
    `).bind(now, messageId).run();
    await env.DB.prepare('DELETE FROM chat_message_reactions WHERE message_id = ?').bind(messageId).run();
    await env.DB.prepare(
      "UPDATE chat_messages SET reply_to_excerpt = '[Recalled]' WHERE reply_to_msg_id = ? AND channel_key = ?"
    ).bind(messageId, msg.channel_key).run();
    return jsonResponse({ ok: true, messageId, recalledAt: now });
  }

  if (action === 'delete_message') {
    const messageId = Math.max(0, Math.floor(Number(body.messageId) || 0));
    if (!messageId) return jsonResponse({ ok: false, error: 'MESSAGE_NOT_FOUND' }, 404);
    const msg = await env.DB.prepare(
      'SELECT message_id, channel_type, channel_key, kind FROM chat_messages WHERE message_id = ? AND room_code = ? LIMIT 1'
    ).bind(messageId, caller.roomCode).first();
    if (!msg) return jsonResponse({ ok: false, error: 'MESSAGE_NOT_FOUND' }, 404);
    const access = await verifyChannelAccessForMessage(env.DB, caller, msg);
    if (!access.ok) return jsonResponse({ ok: false, error: access.error }, access.status);

    await env.DB.prepare(`
      INSERT OR IGNORE INTO chat_hidden_messages (player_id, message_id, channel_key, created_at)
      VALUES (?, ?, ?, ?)
    `).bind(caller.playerId, messageId, msg.channel_key, Date.now()).run();
    return jsonResponse({ ok: true, messageId });
  }

  if (action === 'mark_read') {
    const channelType = body.channelType === 'group' ? 'group' : (body.channelType === 'dm' ? 'dm' : '');
    const lastMessageId = Math.max(0, Math.floor(Number(body.lastMessageId) || 0));
    if (!channelType || lastMessageId <= 0) return jsonResponse({ ok: true });

    let channelKey = '';
    if (channelType === 'dm') {
      const targetHandle = String(body.targetHandle || '').trim().slice(0, 32);
      const target = await env.DB.prepare(
        'SELECT player_id FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
      ).bind(targetHandle, caller.roomCode).first();
      if (target) channelKey = dmChannelKey(caller.playerId, target.player_id);
    } else {
      const groupId = String(body.groupId || '').trim().slice(0, 48);
      if (groupId) channelKey = groupChannelKey(groupId);
    }
    if (channelKey) {
      await upsertReadCursor(env.DB, caller.playerId, channelKey, lastMessageId);
    }
    return jsonResponse({ ok: true });
  }

  if (action === 'create_group') {
    const checkedName = filterChatText(body.name, {
      maxLen: MAX_GROUP_NAME_LEN,
      ownUniqueId: caller._ownUniqueId
    });
    if (!checkedName.ok) {
      return jsonResponse({ ok: false, error: checkedName.code }, 400);
    }
    if (checkedName.text.length < 2) {
      return jsonResponse({ ok: false, error: 'GROUP_NAME_TOO_SHORT' }, 400);
    }

    const rawHandles = Array.isArray(body.memberHandles) ? body.memberHandles : [];
    const requestedHandles = Array.from(new Set(
      rawHandles.map((h) => String(h || '').trim().slice(0, 32)).filter((h) => h && h !== caller.publicHandle)
    ));

    if (1 + requestedHandles.length > MAX_GROUP_MEMBERS) {
      return jsonResponse({ ok: false, error: 'GROUP_FULL', maxMembers: MAX_GROUP_MEMBERS }, 400);
    }

    const mutualSet = await getMutualFriendPlayerIds(env.DB, caller.playerId, caller.roomCode);
    const invitedPlayers = [];
    for (const h of requestedHandles) {
      const row = await env.DB.prepare(
        'SELECT player_id, public_handle, nickname, level FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
      ).bind(h, caller.roomCode).first();
      if (!row || !mutualSet.has(row.player_id)) {
        return jsonResponse({ ok: false, error: 'FRIENDS_ONLY_INVITE' }, 403);
      }
      invitedPlayers.push(row);
    }

    const groupId = genId('grp');
    const now = Date.now();
    await env.DB.prepare(`
      INSERT INTO chat_groups (group_id, room_code, name, owner_player_id, max_members, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(groupId, caller.roomCode, checkedName.text, caller.playerId, MAX_GROUP_MEMBERS, now, now).run();

    await env.DB.prepare(`
      INSERT INTO chat_group_members (group_id, player_id, role, invited_by, joined_at)
      VALUES (?, ?, 'owner', ?, ?)
    `).bind(groupId, caller.playerId, caller.playerId, now).run();

    for (let i = 0; i < invitedPlayers.length; i++) {
      const p = invitedPlayers[i];
      await env.DB.prepare(`
        INSERT OR IGNORE INTO chat_group_members (group_id, player_id, role, invited_by, joined_at)
        VALUES (?, ?, 'member', ?, ?)
      `).bind(groupId, p.player_id, caller.playerId, now + i + 1).run();
    }

    const cKey = groupChannelKey(groupId);
    const sysText = `${caller.nickname} created group "${checkedName.text}"`;
    const ins = await env.DB.prepare(`
      INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
      VALUES (?, 'group', ?, ?, ?, ?, ?, ?, 'system', ?)
    `).bind(caller.roomCode, cKey, caller.playerId, caller.publicHandle, caller.nickname, caller.level, sysText, now).run();
    const sysId = Number(ins && ins.meta && ins.meta.last_row_id) || 0;
    if (sysId > 0) await upsertReadCursor(env.DB, caller.playerId, cKey, sysId);

    const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
    return jsonResponse({ ok: true, group });
  }

  if (action === 'invite_members') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    if (!groupId) return jsonResponse({ ok: false, error: 'MISSING_GROUP_ID' }, 400);

    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id, max_members FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);

    const isMember = await env.DB.prepare(
      'SELECT 1 FROM chat_group_members WHERE group_id = ? AND player_id = ? LIMIT 1'
    ).bind(groupId, caller.playerId).first();
    if (!isMember) return jsonResponse({ ok: false, error: 'NOT_GROUP_MEMBER' }, 403);

    const { results: curMemRows } = await env.DB.prepare(
      'SELECT player_id FROM chat_group_members WHERE group_id = ?'
    ).bind(groupId).all();
    const existingIds = new Set((curMemRows || []).map((r) => r.player_id));
    const maxMembers = Math.min(MAX_GROUP_MEMBERS, Number(grp.max_members) || MAX_GROUP_MEMBERS);

    const rawHandles = Array.isArray(body.memberHandles) ? body.memberHandles : [];
    const uniqueHandles = Array.from(new Set(
      rawHandles.map((h) => String(h || '').trim().slice(0, 32)).filter((h) => h && h !== caller.publicHandle)
    ));

    const mutualSet = await getMutualFriendPlayerIds(env.DB, caller.playerId, caller.roomCode);
    const toAdd = [];
    for (const h of uniqueHandles) {
      const row = await env.DB.prepare(
        'SELECT player_id, public_handle, nickname FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
      ).bind(h, caller.roomCode).first();
      if (!row || !mutualSet.has(row.player_id)) {
        return jsonResponse({ ok: false, error: 'FRIENDS_ONLY_INVITE' }, 403);
      }
      if (!existingIds.has(row.player_id)) {
        existingIds.add(row.player_id);
        toAdd.push(row);
      }
    }

    if ((curMemRows ? curMemRows.length : 0) + toAdd.length > maxMembers) {
      return jsonResponse({ ok: false, error: 'GROUP_FULL', maxMembers }, 400);
    }

    const now = Date.now();
    const isOwner = grp.owner_player_id === caller.playerId;

    if (isOwner) {
      for (let i = 0; i < toAdd.length; i++) {
        const p = toAdd[i];
        await env.DB.prepare(`
          INSERT OR IGNORE INTO chat_group_members (group_id, player_id, role, invited_by, joined_at)
          VALUES (?, ?, 'member', ?, ?)
        `).bind(groupId, p.player_id, caller.playerId, now + i).run();
        await env.DB.prepare(
          "UPDATE chat_group_invite_requests SET status = 'approved', updated_at = ? WHERE group_id = ? AND invitee_player_id = ? AND status = 'pending'"
        ).bind(now, groupId, p.player_id).run();
      }

      if (toAdd.length > 0) {
        const names = toAdd.map((p) => p.nickname).join(', ');
        await env.DB.prepare('UPDATE chat_groups SET updated_at = ? WHERE group_id = ?').bind(now, groupId).run();
        await env.DB.prepare(`
          INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
          VALUES (?, 'group', ?, ?, ?, ?, ?, ?, 'system', ?)
        `).bind(
          caller.roomCode,
          groupChannelKey(groupId),
          caller.playerId,
          caller.publicHandle,
          caller.nickname,
          caller.level,
          `${caller.nickname} invited ${names}`,
          now
        ).run();
      }

      const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
      return jsonResponse({ ok: true, mode: 'direct', addedCount: toAdd.length, group });
    }

    // Non-owner member: create pending invite requests for owner approval
    const { results: pendingRows } = await env.DB.prepare(
      "SELECT invitee_player_id FROM chat_group_invite_requests WHERE group_id = ? AND status = 'pending'"
    ).bind(groupId).all();
    const alreadyPendingSet = new Set((pendingRows || []).map((r) => r.invitee_player_id));
    let requestedCount = 0;
    for (let i = 0; i < toAdd.length; i++) {
      const p = toAdd[i];
      if (alreadyPendingSet.has(p.player_id)) continue;
      alreadyPendingSet.add(p.player_id);
      await env.DB.prepare(`
        INSERT INTO chat_group_invite_requests (request_id, group_id, room_code, inviter_player_id, invitee_player_id, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
      `).bind(genId('gir'), groupId, caller.roomCode, caller.playerId, p.player_id, now + i, now + i).run();
      requestedCount++;
    }
    if (requestedCount > 0) {
      await env.DB.prepare('UPDATE chat_groups SET updated_at = ? WHERE group_id = ?').bind(now, groupId).run();
    }
    const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
    return jsonResponse({ ok: true, mode: 'pending_approval', requestedCount, group });
  }

  if (action === 'review_group_invite') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    const requestId = String(body.requestId || '').trim().slice(0, 48);
    const decision = body.decision === 'reject' ? 'reject' : 'approve';
    if (!groupId || !requestId) return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);

    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id, max_members FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);
    if (grp.owner_player_id !== caller.playerId) return jsonResponse({ ok: false, error: 'OWNER_ONLY' }, 403);

    const reqRow = await env.DB.prepare(`
      SELECT r.request_id, r.inviter_player_id, r.invitee_player_id,
             inv.nickname AS inviterNickname,
             tar.nickname AS inviteeNickname
      FROM chat_group_invite_requests r
      JOIN players inv ON inv.player_id = r.inviter_player_id
      JOIN players tar ON tar.player_id = r.invitee_player_id
      WHERE r.request_id = ? AND r.group_id = ? AND r.status = 'pending'
      LIMIT 1
    `).bind(requestId, groupId).first();
    if (!reqRow) return jsonResponse({ ok: false, error: 'REQUEST_NOT_FOUND' }, 404);

    const now = Date.now();
    if (decision === 'reject') {
      await env.DB.prepare(
        "UPDATE chat_group_invite_requests SET status = 'rejected', updated_at = ? WHERE request_id = ? AND status = 'pending'"
      ).bind(now, requestId).run();
      const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
      return jsonResponse({ ok: true, decision: 'reject', group });
    }

    const existingMem = await env.DB.prepare(
      'SELECT 1 FROM chat_group_members WHERE group_id = ? AND player_id = ? LIMIT 1'
    ).bind(groupId, reqRow.invitee_player_id).first();
    if (!existingMem) {
      const cntRow = await env.DB.prepare(
        'SELECT COUNT(*) AS cnt FROM chat_group_members WHERE group_id = ?'
      ).bind(groupId).first();
      const maxMembers = Math.min(MAX_GROUP_MEMBERS, Number(grp.max_members) || MAX_GROUP_MEMBERS);
      if ((Number(cntRow && cntRow.cnt) || 0) >= maxMembers) {
        return jsonResponse({ ok: false, error: 'GROUP_FULL', maxMembers }, 400);
      }
      await env.DB.prepare(`
        INSERT OR IGNORE INTO chat_group_members (group_id, player_id, role, invited_by, joined_at)
        VALUES (?, ?, 'member', ?, ?)
      `).bind(groupId, reqRow.invitee_player_id, reqRow.inviter_player_id, now).run();

      await env.DB.prepare('UPDATE chat_groups SET updated_at = ? WHERE group_id = ?').bind(now, groupId).run();
      await env.DB.prepare(`
        INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
        VALUES (?, 'group', ?, ?, ?, ?, ?, ?, 'system', ?)
      `).bind(
        caller.roomCode,
        groupChannelKey(groupId),
        caller.playerId,
        caller.publicHandle,
        caller.nickname,
        caller.level,
        `${reqRow.inviterNickname} invited ${reqRow.inviteeNickname} (approved by ${caller.nickname})`,
        now
      ).run();
    }

    await env.DB.prepare(
      "UPDATE chat_group_invite_requests SET status = 'approved', updated_at = ? WHERE group_id = ? AND invitee_player_id = ? AND status = 'pending'"
    ).bind(now, groupId, reqRow.invitee_player_id).run();

    const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
    return jsonResponse({ ok: true, decision: 'approve', group });
  }

  if (action === 'cancel_group_invite') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    const requestId = String(body.requestId || '').trim().slice(0, 48);
    if (!groupId || !requestId) return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);

    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);

    const res = await env.DB.prepare(`
      UPDATE chat_group_invite_requests
      SET status = 'cancelled', updated_at = ?
      WHERE request_id = ? AND group_id = ? AND status = 'pending' AND (inviter_player_id = ? OR ? = ?)
    `).bind(Date.now(), requestId, groupId, caller.playerId, caller.playerId, grp.owner_player_id).run();
    if (!res || !res.meta || !res.meta.changes) {
      return jsonResponse({ ok: false, error: 'REQUEST_NOT_FOUND' }, 404);
    }
    const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
    return jsonResponse({ ok: true, group });
  }

  if (action === 'rename_group') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    if (!groupId) return jsonResponse({ ok: false, error: 'MISSING_GROUP_ID' }, 400);
    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);
    if (grp.owner_player_id !== caller.playerId) return jsonResponse({ ok: false, error: 'OWNER_ONLY' }, 403);

    const checkedName = filterChatText(body.name, {
      maxLen: MAX_GROUP_NAME_LEN,
      ownUniqueId: caller._ownUniqueId
    });
    if (!checkedName.ok) return jsonResponse({ ok: false, error: checkedName.code }, 400);
    if (checkedName.text.length < 2) return jsonResponse({ ok: false, error: 'GROUP_NAME_TOO_SHORT' }, 400);

    const now = Date.now();
    await env.DB.prepare('UPDATE chat_groups SET name = ?, updated_at = ? WHERE group_id = ?')
      .bind(checkedName.text, now, groupId).run();
    await env.DB.prepare(`
      INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
      VALUES (?, 'group', ?, ?, ?, ?, ?, ?, 'system', ?)
    `).bind(
      caller.roomCode,
      groupChannelKey(groupId),
      caller.playerId,
      caller.publicHandle,
      caller.nickname,
      caller.level,
      `${caller.nickname} renamed group to "${checkedName.text}"`,
      now
    ).run();

    const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
    return jsonResponse({ ok: true, group });
  }

  if (action === 'kick_member') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    const targetHandle = String(body.targetHandle || '').trim().slice(0, 32);
    if (!groupId || !targetHandle) return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);

    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);
    if (grp.owner_player_id !== caller.playerId) return jsonResponse({ ok: false, error: 'OWNER_ONLY' }, 403);

    const target = await env.DB.prepare(
      'SELECT player_id, nickname FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
    ).bind(targetHandle, caller.roomCode).first();
    if (!target || target.player_id === caller.playerId) {
      return jsonResponse({ ok: false, error: 'CANNOT_KICK_TARGET' }, 400);
    }

    const res = await env.DB.prepare(
      'DELETE FROM chat_group_members WHERE group_id = ? AND player_id = ?'
    ).bind(groupId, target.player_id).run();
    if (res && res.meta && res.meta.changes) {
      const now = Date.now();
      await env.DB.prepare('UPDATE chat_groups SET updated_at = ? WHERE group_id = ?').bind(now, groupId).run();
      await env.DB.prepare(`
        INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
        VALUES (?, 'group', ?, ?, ?, ?, ?, ?, 'system', ?)
      `).bind(
        caller.roomCode,
        groupChannelKey(groupId),
        caller.playerId,
        caller.publicHandle,
        caller.nickname,
        caller.level,
        `${target.nickname} left the group`,
        now
      ).run();
    }
    const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
    return jsonResponse({ ok: true, group });
  }

  if (action === 'transfer_owner') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    const targetHandle = String(body.targetHandle || '').trim().slice(0, 32);
    if (!groupId || !targetHandle) return jsonResponse({ ok: false, error: 'INVALID_PARAMS' }, 400);

    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);
    if (grp.owner_player_id !== caller.playerId) return jsonResponse({ ok: false, error: 'OWNER_ONLY' }, 403);

    const target = await env.DB.prepare(
      'SELECT player_id, nickname FROM players WHERE public_handle = ? AND room_code = ? LIMIT 1'
    ).bind(targetHandle, caller.roomCode).first();
    if (!target || target.player_id === caller.playerId) {
      return jsonResponse({ ok: false, error: 'INVALID_TRANSFER_TARGET' }, 400);
    }

    const memberRow = await env.DB.prepare(
      'SELECT player_id FROM chat_group_members WHERE group_id = ? AND player_id = ? LIMIT 1'
    ).bind(groupId, target.player_id).first();
    if (!memberRow) return jsonResponse({ ok: false, error: 'INVALID_TRANSFER_TARGET' }, 400);

    const now = Date.now();
    await env.DB.prepare('UPDATE chat_groups SET owner_player_id = ?, updated_at = ? WHERE group_id = ?')
      .bind(target.player_id, now, groupId).run();
    await env.DB.prepare("UPDATE chat_group_members SET role = 'member' WHERE group_id = ? AND player_id = ?")
      .bind(groupId, caller.playerId).run();
    await env.DB.prepare("UPDATE chat_group_members SET role = 'owner' WHERE group_id = ? AND player_id = ?")
      .bind(groupId, target.player_id).run();

    await env.DB.prepare(`
      INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
      VALUES (?, 'group', ?, ?, ?, ?, ?, ?, 'system', ?)
    `).bind(
      caller.roomCode,
      groupChannelKey(groupId),
      caller.playerId,
      caller.publicHandle,
      caller.nickname,
      caller.level,
      `${caller.nickname} transferred group ownership to ${target.nickname}`,
      now
    ).run();

    const group = await buildGroupPayload(env.DB, groupId, caller.playerId, caller.publicHandle, true);
    return jsonResponse({ ok: true, group });
  }

  if (action === 'leave_group') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    if (!groupId) return jsonResponse({ ok: false, error: 'MISSING_GROUP_ID' }, 400);

    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);
    if (grp.owner_player_id === caller.playerId) return jsonResponse({ ok: false, error: 'OWNER_MUST_TRANSFER' }, 400);

    await env.DB.prepare('DELETE FROM chat_group_members WHERE group_id = ? AND player_id = ?')
      .bind(groupId, caller.playerId).run();

    const { results: rem } = await env.DB.prepare(
      'SELECT player_id FROM chat_group_members WHERE group_id = ? ORDER BY joined_at ASC'
    ).bind(groupId).all();

    if (!rem || rem.length === 0) {
      const chKey = groupChannelKey(groupId);
      await env.DB.prepare('DELETE FROM chat_group_invite_requests WHERE group_id = ?').bind(groupId).run();
      await env.DB.prepare('DELETE FROM chat_hidden_messages WHERE channel_key = ?').bind(chKey).run();
      await env.DB.prepare('DELETE FROM chat_message_reactions WHERE channel_key = ?').bind(chKey).run();
      await env.DB.prepare('DELETE FROM chat_messages WHERE channel_key = ?').bind(chKey).run();
      await env.DB.prepare('DELETE FROM chat_groups WHERE group_id = ?').bind(groupId).run();
      return jsonResponse({ ok: true, dissolved: true });
    }

    const now = Date.now();
    await env.DB.prepare('UPDATE chat_groups SET updated_at = ? WHERE group_id = ?').bind(now, groupId).run();

    await env.DB.prepare(`
      INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
      VALUES (?, 'group', ?, ?, ?, ?, ?, ?, 'system', ?)
    `).bind(
      caller.roomCode,
      groupChannelKey(groupId),
      caller.playerId,
      caller.publicHandle,
      caller.nickname,
      caller.level,
      `${caller.nickname} left the group`,
      now
    ).run();

    return jsonResponse({ ok: true });
  }

  if (action === 'dissolve_group') {
    const groupId = String(body.groupId || '').trim().slice(0, 48);
    if (!groupId) return jsonResponse({ ok: false, error: 'MISSING_GROUP_ID' }, 400);
    const grp = await env.DB.prepare(
      'SELECT group_id, owner_player_id FROM chat_groups WHERE group_id = ? AND room_code = ? LIMIT 1'
    ).bind(groupId, caller.roomCode).first();
    if (!grp) return jsonResponse({ ok: false, error: 'GROUP_NOT_FOUND' }, 404);
    if (grp.owner_player_id !== caller.playerId) return jsonResponse({ ok: false, error: 'OWNER_ONLY' }, 403);

    const chKey = groupChannelKey(groupId);
    await env.DB.prepare('DELETE FROM chat_group_invite_requests WHERE group_id = ?').bind(groupId).run();
    await env.DB.prepare('DELETE FROM chat_group_members WHERE group_id = ?').bind(groupId).run();
    await env.DB.prepare('DELETE FROM chat_hidden_messages WHERE channel_key = ?').bind(chKey).run();
    await env.DB.prepare('DELETE FROM chat_message_reactions WHERE channel_key = ?').bind(chKey).run();
    await env.DB.prepare('DELETE FROM chat_messages WHERE channel_key = ?').bind(chKey).run();
    await env.DB.prepare('DELETE FROM chat_groups WHERE group_id = ?').bind(groupId).run();
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
}
