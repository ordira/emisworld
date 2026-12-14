import {
  RECOVERY_LOCK_MS,
  RECOVERY_MAX_FAILS,
  ensureSessionSchema,
  genTempPassword,
  getQuestionById,
  hashSecret,
  jsonResponse,
  normalizeAnswer,
  verifySecret
} from '../../../cloudflare/auth-lib.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }

  const url = new URL(request.url);
  const nickname = String(url.searchParams.get('nickname') || '').trim();
  if (!nickname) {
    return jsonResponse({ ok: false, error: 'MISSING_NICKNAME', message: '请输入昵称 / Please enter your nickname.' }, 400);
  }

  const row = await env.DB.prepare(
    'SELECT nickname, status, sec_q1, sec_q2, recovery_locked_until FROM player_accounts WHERE nickname_lower = ? LIMIT 1'
  ).bind(nickname.toLowerCase()).first();

  if (!row) {
    return jsonResponse({ ok: false, error: 'NOT_FOUND', message: '未找到该昵称对应的账号 / Account not found.' }, 404);
  }
  if (row.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_SUSPENDED', message: '该账号已被管理员暂停使用 / This account is suspended.' }, 403);
  }

  const q1 = getQuestionById(row.sec_q1);
  const q2 = getQuestionById(row.sec_q2);
  if (!q1 || !q2) {
    return jsonResponse({ ok: false, error: 'NO_QUESTIONS', message: '该账号未设置密保问题，请联系管理员重置密码 / Please ask the admin to reset your password.' }, 400);
  }

  return jsonResponse({
    ok: true,
    nickname: row.nickname,
    lockedUntil: row.recovery_locked_until && row.recovery_locked_until > Date.now() ? row.recovery_locked_until : 0,
    questions: [q1, q2]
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

  const nickname = String(body.nickname || '').trim();
  const answer1 = normalizeAnswer(body.answer1);
  const answer2 = normalizeAnswer(body.answer2);
  if (!nickname || !answer1 || !answer2) {
    return jsonResponse({ ok: false, error: 'MISSING_FIELDS', message: '请填写昵称和两个密保答案 / Please enter nickname and both answers.' }, 400);
  }

  const row = await env.DB.prepare(`
    SELECT player_id, nickname, status, sec_a1_hash, sec_a2_hash, failed_recovery_count, recovery_locked_until
    FROM player_accounts
    WHERE nickname_lower = ?
    LIMIT 1
  `).bind(nickname.toLowerCase()).first();

  if (!row) {
    return jsonResponse({ ok: false, error: 'NOT_FOUND', message: '未找到该昵称对应的账号 / Account not found.' }, 404);
  }
  if (row.status !== 'active') {
    return jsonResponse({ ok: false, error: 'ACCOUNT_SUSPENDED', message: '该账号已被管理员暂停使用 / This account is suspended.' }, 403);
  }

  const now = Date.now();
  if (row.recovery_locked_until && row.recovery_locked_until > now) {
    const minutesLeft = Math.max(1, Math.ceil((row.recovery_locked_until - now) / 60000));
    return jsonResponse(
      {
        ok: false,
        error: 'RECOVERY_LOCKED',
        minutesLeft,
        message: `密保验证失败次数过多，请 ${minutesLeft} 分钟后再试或联系管理员 / Too many failed attempts. Try again in ${minutesLeft} min.`
      },
      429
    );
  }

  const [ok1, ok2] = await Promise.all([
    verifySecret(answer1, row.sec_a1_hash),
    verifySecret(answer2, row.sec_a2_hash)
  ]);

  if (!ok1 || !ok2) {
    const nextFails = (row.failed_recovery_count || 0) + 1;
    const lockUntil = nextFails >= RECOVERY_MAX_FAILS ? now + RECOVERY_LOCK_MS : 0;
    await env.DB.prepare(
      'UPDATE player_accounts SET failed_recovery_count = ?, recovery_locked_until = ? WHERE player_id = ?'
    ).bind(lockUntil ? 0 : nextFails, lockUntil, row.player_id).run();

    if (lockUntil) {
      return jsonResponse(
        {
          ok: false,
          error: 'RECOVERY_LOCKED',
          minutesLeft: 15,
          message: '密保答案连续错误 5 次，已锁定 15 分钟 / Locked for 15 minutes after 5 wrong attempts.'
        },
        429
      );
    }
    const left = RECOVERY_MAX_FAILS - nextFails;
    return jsonResponse(
      {
        ok: false,
        error: 'WRONG_ANSWERS',
        attemptsLeft: left,
        message: `密保答案不正确（还剩 ${left} 次机会）/ Security answers do not match (${left} attempts left).`
      },
      401
    );
  }

  const tempPassword = genTempPassword();
  const tempHash = await hashSecret(tempPassword);
  await ensureSessionSchema(env.DB);
  await env.DB.prepare(`
    UPDATE player_accounts
    SET password_hash = ?, must_change_password = 1, active_session_id = NULL, failed_recovery_count = 0, recovery_locked_until = 0
    WHERE player_id = ?
  `).bind(tempHash, row.player_id).run();

  return jsonResponse({
    ok: true,
    nickname: row.nickname,
    tempPassword
  });
}
