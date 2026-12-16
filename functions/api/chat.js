import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';
import {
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

function serializeMessage(r, selfHandle) {
  return {
    id: Number(r.message_id || r.id) || 0,
    channelType: r.channel_type || r.channelType,
    senderHandle: r.sender_handle || r.senderHandle || '',
    senderNickname: r.sender_nickname || r.senderNickname || '',
    senderLevel: Number(r.sender_level !== undefined ? r.sender_level : r.senderLevel) || 1,
    content: r.content || '',
    kind: r.kind || 'text',
    createdAt: Number(r.created_at !== undefined ? r.created_at : r.createdAt) || 0,
    isSelf: Boolean(selfHandle && (r.sender_handle || r.senderHandle) === selfHandle)
  };
}

async function upsertReadCursor(db, playerId, channelKey, msgId) {
  const id = Math.max(0, Math.floor(Number(msgId) || 0));
  if (!playerId || !channelKey || id <= 0) return;
  await db.prepare(`
    INSERT INTO chat_reads (player_id, channel_key, last_read_msg_id, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (player_id, channel_key) DO UPDATE SET
      last_read_msg_id = MAX(chat_reads.last_read_msg_id, excluded.last_read_msg_id),
      updated_at = excluded.updated_at
  `).bind(playerId, channelKey, id, Date.now()).run();
}

async function getChannelSummaryStats(db, playerId, channelKey, selfHandle) {
  const cutoff = getChatRetentionCutoff();
  const readRow = await db.prepare(
    'SELECT last_read_msg_id FROM chat_reads WHERE player_id = ? AND channel_key = ? LIMIT 1'
  ).bind(playerId, channelKey).first();
  const lastReadId = Number(readRow && readRow.last_read_msg_id) || 0;

  const lastMsgRow = await db.prepare(`
    SELECT message_id, channel_type, sender_handle, sender_nickname, sender_level, content, kind, created_at
    FROM chat_messages
    WHERE channel_key = ? AND created_at >= ?
    ORDER BY message_id DESC
    LIMIT 1
  `).bind(channelKey, cutoff).first();

  const unreadRow = await db.prepare(`
    SELECT COUNT(*) AS cnt
    FROM chat_messages
    WHERE channel_key = ?
      AND message_id > ?
      AND sender_player_id != ?
      AND kind != 'system'
      AND created_at >= ?
  `).bind(channelKey, lastReadId, playerId, cutoff).first();

  return {
    lastMessage: lastMsgRow ? serializeMessage(lastMsgRow, selfHandle) : null,
    unreadCount: Number(unreadRow && unreadRow.cnt) || 0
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

  let stats = { lastMessage: null, unreadCount: 0 };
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
        SELECT message_id, channel_type, sender_handle, sender_nickname, sender_level, content, kind, created_at
        FROM chat_messages
        WHERE channel_key = ? AND message_id > ? AND created_at >= ?
        ORDER BY message_id ASC
        LIMIT 60
      `).bind(channelKey, afterId, cutoff).all();
      rows = (res && res.results) || [];
    } else {
      const res = await env.DB.prepare(`
        SELECT message_id, channel_type, sender_handle, sender_nickname, sender_level, content, kind, created_at
        FROM chat_messages
        WHERE channel_key = ? AND created_at >= ?
        ORDER BY message_id DESC
        LIMIT 60
      `).bind(channelKey, cutoff).all();
      rows = ((res && res.results) || []).reverse();
    }

    const messages = rows.map((r) => serializeMessage(r, caller.publicHandle));
    if (markRead && messages.length > 0) {
      const maxId = messages[messages.length - 1].id;
      await upsertReadCursor(env.DB, caller.playerId, channelKey, maxId);
    }

    return jsonResponse({
      ok: true,
      messages,
      ...(groupPayload ? { group: groupPayload } : {})
    });
  }

  // mode === 'summary'
  const onlineSet = await getOnlinePlayerIdSet(env.DB, caller.roomCode);
  const { results: friendRows } = await env.DB.prepare(`
    SELECT p.player_id AS playerId, p.public_handle AS publicHandle, p.nickname, p.level
    FROM friendships f1
    JOIN friendships f2
      ON f2.owner_player_id = f1.friend_player_id
     AND f2.friend_player_id = f1.owner_player_id
    JOIN players p ON p.player_id = f1.friend_player_id
    WHERE f1.owner_player_id = ? AND p.room_code = ?
    ORDER BY p.nickname ASC
  `).bind(caller.playerId, caller.roomCode).all();

  const dms = [];
  let totalUnread = 0;
  for (const fr of (friendRows || [])) {
    const cKey = dmChannelKey(caller.playerId, fr.playerId);
    const stats = await getChannelSummaryStats(env.DB, caller.playerId, cKey, caller.publicHandle);
    totalUnread += stats.unreadCount;
    dms.push({
      publicHandle: fr.publicHandle,
      nickname: fr.nickname,
      level: Number(fr.level) || 1,
      isOnline: onlineSet.has(fr.playerId),
      lastMessage: stats.lastMessage,
      unreadCount: stats.unreadCount
    });
  }
  dms.sort((a, b) => {
    const ta = a.lastMessage ? a.lastMessage.createdAt : 0;
    const tb = b.lastMessage ? b.lastMessage.createdAt : 0;
    if (tb !== ta) return tb - ta;
    return String(a.nickname || '').localeCompare(String(b.nickname || ''));
  });

  const { results: grpRows } = await env.DB.prepare(`
    SELECT g.group_id AS groupId
    FROM chat_group_members m
    JOIN chat_groups g ON g.group_id = m.group_id
    WHERE m.player_id = ? AND g.room_code = ?
    ORDER BY g.updated_at DESC
    LIMIT 40
  `).bind(caller.playerId, caller.roomCode).all();

  const groups = [];
  for (const gRow of (grpRows || [])) {
    const g = await buildGroupPayload(env.DB, gRow.groupId, caller.playerId, caller.publicHandle, true, onlineSet);
    if (!g) continue;
    totalUnread += g.unreadCount || 0;
    groups.push(g);
  }
  groups.sort((a, b) => {
    const ta = a.lastMessage ? a.lastMessage.createdAt : a.updatedAt;
    const tb = b.lastMessage ? b.lastMessage.createdAt : b.updatedAt;
    return tb - ta;
  });

  const pendingRow = await env.DB.prepare(
    "SELECT COUNT(*) AS cnt FROM friend_requests WHERE to_player_id = ? AND room_code = ? AND status = 'pending'"
  ).bind(caller.playerId, caller.roomCode).first();
  const pendingRequestCount = Number(pendingRow && pendingRow.cnt) || 0;

  const pendingGroupInviteCount = groups.reduce((s, g) => s + (Number(g.pendingInviteCount) || 0), 0);

  return jsonResponse({
    ok: true,
    selfHandle: caller.publicHandle,
    retentionDays: CHAT_RETENTION_DAYS,
    pendingRequestCount,
    pendingGroupInviteCount,
    totalUnread,
    dms,
    groups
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

    const ins = await env.DB.prepare(`
      INSERT INTO chat_messages (room_code, channel_type, channel_key, sender_player_id, sender_handle, sender_nickname, sender_level, content, kind, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
        isSelf: true
      }
    });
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
      await env.DB.prepare('DELETE FROM chat_group_invite_requests WHERE group_id = ?').bind(groupId).run();
      await env.DB.prepare('DELETE FROM chat_messages WHERE channel_key = ?').bind(groupChannelKey(groupId)).run();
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

    await env.DB.prepare('DELETE FROM chat_group_invite_requests WHERE group_id = ?').bind(groupId).run();
    await env.DB.prepare('DELETE FROM chat_group_members WHERE group_id = ?').bind(groupId).run();
    await env.DB.prepare('DELETE FROM chat_messages WHERE channel_key = ?').bind(groupChannelKey(groupId)).run();
    await env.DB.prepare('DELETE FROM chat_groups WHERE group_id = ?').bind(groupId).run();
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
}
