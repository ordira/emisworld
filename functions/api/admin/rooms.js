import { jsonResponse } from '../../../cloudflare/auth-lib.js';
import {
  DEFAULT_ROOM_CODE,
  ensureRoomsSchema,
  listAllRoomsWithStats,
  sanitizeRoomCode
} from '../../../cloudflare/room-lib.js';

export async function onRequestGet(context) {
  const { env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  await ensureRoomsSchema(env.DB);
  const rooms = await listAllRoomsWithStats(env.DB);
  return jsonResponse({ ok: true, rooms });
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
    return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
  }

  await ensureRoomsSchema(env.DB);
  const action = String(body.action || '').trim();

  if (action === 'create') {
    const roomCode = sanitizeRoomCode(body.roomCode);
    if (!roomCode) {
      return jsonResponse(
        {
          ok: false,
          error: 'INVALID_ROOM_CODE',
          message: 'Room code must be 2-24 lowercase letters, digits, hyphens, or underscores.'
        },
        400
      );
    }

    const name = String(body.name || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
    if (name.length < 2) {
      return jsonResponse(
        { ok: false, error: 'INVALID_ROOM_NAME', message: 'Server name must be 2-40 characters.' },
        400
      );
    }

    const description = String(body.description || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    const existing = await env.DB.prepare('SELECT room_code FROM rooms WHERE room_code = ? LIMIT 1')
      .bind(roomCode)
      .first();
    if (existing) {
      return jsonResponse(
        { ok: false, error: 'ROOM_EXISTS', message: 'Room code already exists.' },
        409
      );
    }

    const now = Date.now();
    await env.DB.prepare(`
      INSERT INTO rooms (room_code, name, description, active, is_default, created_at)
      VALUES (?, ?, ?, 1, 0, ?)
    `).bind(roomCode, name, description, now).run();

    return jsonResponse({
      ok: true,
      room: {
        roomCode,
        name,
        description,
        active: true,
        isDefault: false,
        createdAt: now,
        playerCount: 0,
        onlineCount: 0
      }
    });
  }

  const roomCode = sanitizeRoomCode(body.roomCode);
  if (!roomCode) {
    return jsonResponse({ ok: false, error: 'INVALID_ROOM_CODE', message: 'Invalid room code.' }, 400);
  }

  const target = await env.DB.prepare(
    'SELECT room_code, name, description, active, is_default FROM rooms WHERE room_code = ? LIMIT 1'
  ).bind(roomCode).first();
  if (!target) {
    return jsonResponse({ ok: false, error: 'NOT_FOUND', message: 'Room not found.' }, 404);
  }

  if (action === 'toggle') {
    const nextActive = body.active ? 1 : 0;
    if (!nextActive && (target.is_default || roomCode === DEFAULT_ROOM_CODE)) {
      return jsonResponse(
        { ok: false, error: 'CANNOT_DISABLE_DEFAULT', message: 'Cannot close the default wind-valley server.' },
        400
      );
    }
    await env.DB.prepare('UPDATE rooms SET active = ? WHERE room_code = ?').bind(nextActive, roomCode).run();
    return jsonResponse({ ok: true, roomCode, active: Boolean(nextActive) });
  }

  if (action === 'rename') {
    const name = String(body.name || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
    if (name.length < 2) {
      return jsonResponse(
        { ok: false, error: 'INVALID_ROOM_NAME', message: 'Server name must be 2-40 characters.' },
        400
      );
    }
    const description = String(body.description || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    await env.DB.prepare('UPDATE rooms SET name = ?, description = ? WHERE room_code = ?')
      .bind(name, description, roomCode)
      .run();
    return jsonResponse({ ok: true, roomCode, name, description });
  }

  return jsonResponse({ ok: false, error: 'UNKNOWN_ACTION' }, 400);
}
