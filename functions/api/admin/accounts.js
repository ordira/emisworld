import {
  ensureSessionSchema,
  genTempPassword,
  getQuestionById,
  hashSecret,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';
import {
  DEFAULT_AGE,
  clearAccountCooldown,
  ensureAntiAddictionSchema,
  getLimitMsForAge,
  normalizeAge
} from '../../../cloudflare/anti-addiction-lib.js';

function safeJsonCount(jsonText, fallbackType = 'obj') {
  try {
    const parsed = JSON.parse(jsonText || (fallbackType === 'arr' ? '[]' : '{}'));
    if (Array.isArray(parsed)) return parsed.length;
    if (parsed && typeof parsed === 'object') return Object.keys(parsed).length;
  } catch {}
  return 0;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  await ensureAntiAddictionSchema(env.DB);

  const url = new URL(request.url);
  const q = String(url.searchParams.get('q') || '').trim().toLowerCase();
  const statusFilter = String(url.searchParams.get('status') || '').trim().toLowerCase();
  const now = Date.now();

  const where = [];
  const params = [];
  if (q) {
    where.push('(a.nickname_lower LIKE ? OR LOWER(COALESCE(p.public_handle, \'\')) LIKE ? OR LOWER(COALESCE(p.unique_id, \'\')) LIKE ? OR LOWER(COALESCE(a.invite_code_used, \'\')) LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  if (statusFilter === 'active' || statusFilter === 'suspended') {
    where.push('a.status = ?');
    params.push(statusFilter);
  } else if (statusFilter === 'temp') {
    where.push('a.must_change_password = 1');
  } else if (statusFilter === 'cooldown' || statusFilter === 'frozen') {
    where.push('a.anti_addiction_cooldown_until > ?');
    params.push(now);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sql = `
    SELECT
      a.player_id,
      a.nickname,
      a.status,
      a.must_change_password,
      a.sec_q1,
      a.sec_q2,
      a.failed_recovery_count,
      a.recovery_locked_until,
      a.invite_code_used,
      a.player_age,
      a.anti_addiction_online_ms,
      a.anti_addiction_last_active_at,
      a.anti_addiction_cooldown_until,
      a.created_at,
      a.last_login_at,
      p.public_handle,
      p.unique_id,
      p.room_code,
      p.level,
      p.xp,
      p.gold,
      p.clues_json,
      p.completed_npcs_json,
      p.defeated_beasts_json,
      p.updated_at
    FROM player_accounts a
    LEFT JOIN players p ON p.player_id = a.player_id
    ${whereSql}
    ORDER BY a.last_login_at DESC, a.created_at DESC
    LIMIT 200
  `;

  const res = await env.DB.prepare(sql).bind(...params).all();
  const accounts = (res.results || []).map((r) => {
    const q1 = getQuestionById(r.sec_q1);
    const q2 = getQuestionById(r.sec_q2);
    const playerAge = normalizeAge(r.player_age) ?? DEFAULT_AGE;
    const antiAddictionLimitMs = getLimitMsForAge(playerAge);
    const antiAddictionCooldownUntil = Math.max(0, Number(r.anti_addiction_cooldown_until || 0));
    const antiAddictionLocked = antiAddictionCooldownUntil > now;
    return {
      playerId: r.player_id,
      nickname: r.nickname,
      publicHandle: r.public_handle || '',
      uniqueId: r.unique_id || '',
      roomCode: r.room_code || 'wind-valley',
      status: r.status,
      mustChangePassword: Boolean(r.must_change_password),
      playerAge,
      antiAddictionOnlineMs: Math.max(0, Number(r.anti_addiction_online_ms || 0)),
      antiAddictionLastActiveAt: Math.max(0, Number(r.anti_addiction_last_active_at || 0)),
      antiAddictionLimitMs,
      antiAddictionCooldownUntil,
      antiAddictionRemainingCooldownMs: antiAddictionLocked ? Math.max(0, antiAddictionCooldownUntil - now) : 0,
      antiAddictionLocked,
      secQ1Label: q1 ? q1.en : r.sec_q1,
      secQ2Label: q2 ? q2.en : r.sec_q2,
      failedRecoveryCount: Number(r.failed_recovery_count || 0),
      recoveryLocked: Boolean(r.recovery_locked_until && r.recovery_locked_until > now),
      recoveryLockedUntil: Number(r.recovery_locked_until || 0),
      inviteCodeUsed: r.invite_code_used || '',
      level: Number(r.level || 1),
      xp: Number(r.xp || 0),
      gold: Number(r.gold || 0),
      clueCount: safeJsonCount(r.clues_json, 'arr'),
      npcCount: safeJsonCount(r.completed_npcs_json, 'obj'),
      beastCount: safeJsonCount(r.defeated_beasts_json, 'obj'),
      createdAt: Number(r.created_at || 0),
      lastLoginAt: Number(r.last_login_at || 0),
      updatedAt: Number(r.updated_at || 0)
    };
  });

  return jsonResponse({ ok: true, accounts });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  await ensureAntiAddictionSchema(env.DB);
  await ensureSessionSchema(env.DB);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
  }

  const action = String(body.action || '').trim();
  const playerId = String(body.playerId || '').trim();
  if (!playerId) {
    return jsonResponse({ ok: false, error: 'MISSING_PLAYER_ID', message: 'Missing playerId' }, 400);
  }

  const existing = await env.DB.prepare(
    'SELECT player_id, nickname, status FROM player_accounts WHERE player_id = ? LIMIT 1'
  ).bind(playerId).first();
  if (!existing) {
    return jsonResponse({ ok: false, error: 'NOT_FOUND', message: 'Account not found' }, 404);
  }

  if (action === 'set_status') {
    const nextStatus = body.status === 'suspended' ? 'suspended' : 'active';
    if (nextStatus === 'suspended') {
      await env.DB.prepare('UPDATE player_accounts SET status = ?, active_session_id = NULL WHERE player_id = ?')
        .bind(nextStatus, playerId).run();
    } else {
      await env.DB.prepare('UPDATE player_accounts SET status = ? WHERE player_id = ?')
        .bind(nextStatus, playerId).run();
    }
    return jsonResponse({ ok: true, playerId, status: nextStatus });
  }

  if (action === 'regenerate_password') {
    const tempPassword = genTempPassword();
    const passwordHash = await hashSecret(tempPassword);
    await env.DB.prepare(`
      UPDATE player_accounts
      SET password_hash = ?, must_change_password = 1, active_session_id = NULL, failed_recovery_count = 0, recovery_locked_until = 0
      WHERE player_id = ?
    `).bind(passwordHash, playerId).run();

    return jsonResponse({
      ok: true,
      playerId,
      nickname: existing.nickname,
      tempPassword
    });
  }

  if (action === 'unlock_recovery') {
    await env.DB.prepare(
      'UPDATE player_accounts SET failed_recovery_count = 0, recovery_locked_until = 0 WHERE player_id = ?'
    ).bind(playerId).run();
    return jsonResponse({ ok: true, playerId });
  }

  if (action === 'clear_anti_addiction') {
    await clearAccountCooldown(env.DB, playerId);
    return jsonResponse({ ok: true, playerId, nickname: existing.nickname, clearedCooldown: true });
  }

  return jsonResponse({ ok: false, error: 'UNKNOWN_ACTION', message: 'Unknown action' }, 400);
}
