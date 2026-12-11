import {
  genInviteCode,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';

export async function onRequestGet(context) {
  const { env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }

  const res = await env.DB.prepare(`
    SELECT code, label, max_uses AS maxUses, used_count AS usedCount, active, expires_at AS expiresAt, created_at AS createdAt
    FROM invite_codes
    ORDER BY created_at DESC
    LIMIT 100
  `).all();

  return jsonResponse({ ok: true, invites: res.results || [] });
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

  const action = String(body.action || '').trim();

  if (action === 'create') {
    const rawCode = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
    const code = rawCode || genInviteCode();
    if (code.length < 4) {
      return jsonResponse({ ok: false, error: 'INVALID_CODE', message: '邀请码至少需要 4 个字符 / Code must be at least 4 characters.' }, 400);
    }

    const label = String(body.label || '').trim().slice(0, 60);
    const maxUsesNum = Number(body.maxUses);
    const maxUses = Number.isFinite(maxUsesNum) && maxUsesNum >= 0 ? Math.floor(maxUsesNum) : 1;
    const daysNum = Number(body.expiresInDays);
    const now = Date.now();
    const expiresAt = Number.isFinite(daysNum) && daysNum > 0
      ? now + Math.floor(daysNum * 24 * 60 * 60 * 1000)
      : null;

    const existing = await env.DB.prepare('SELECT code FROM invite_codes WHERE code = ? LIMIT 1').bind(code).first();
    if (existing) {
      return jsonResponse({ ok: false, error: 'CODE_EXISTS', message: '该邀请码已存在 / Invite code already exists.' }, 409);
    }

    await env.DB.prepare(`
      INSERT INTO invite_codes (code, label, max_uses, used_count, active, expires_at, created_at)
      VALUES (?, ?, ?, 0, 1, ?, ?)
    `).bind(code, label, maxUses, expiresAt, now).run();

    return jsonResponse({
      ok: true,
      invite: { code, label, maxUses, usedCount: 0, active: 1, expiresAt, createdAt: now }
    });
  }

  const code = String(body.code || '').trim().toUpperCase();
  if (!code) {
    return jsonResponse({ ok: false, error: 'MISSING_CODE' }, 400);
  }

  if (action === 'toggle') {
    const active = body.active ? 1 : 0;
    await env.DB.prepare('UPDATE invite_codes SET active = ? WHERE code = ?').bind(active, code).run();
    return jsonResponse({ ok: true, code, active });
  }

  if (action === 'delete') {
    await env.DB.prepare('DELETE FROM invite_codes WHERE code = ?').bind(code).run();
    return jsonResponse({ ok: true, code });
  }

  return jsonResponse({ ok: false, error: 'UNKNOWN_ACTION' }, 400);
}
