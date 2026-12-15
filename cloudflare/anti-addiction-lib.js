// Shared age-based anti-addiction helper for Cloudflare Workers / Pages Functions (D1).

export const MIN_AGE = 10;
export const MAX_AGE = 15;
export const DEFAULT_AGE = 11;
export const WARN_BEFORE_MS = 5 * 60 * 1000;
export const COOLDOWN_MS = 6 * 60 * 60 * 1000;
export const MAX_HEARTBEAT_GAP_MS = 180 * 1000;
export const WRITE_THROTTLE_MS = 15 * 1000;
export const ANTI_ADDICTION_TIMEZONE = 'America/New_York';

let estDateFormatter = null;

/**
 * Returns the YYYY-MM-DD calendar date in Eastern Time (America/New_York),
 * falling back to fixed UTC-5 if Intl timeZone formatting is unavailable.
 */
export function getEstDayKey(tsMs = Date.now()) {
  const ts = Number(tsMs);
  const safeTs = Number.isFinite(ts) && ts > 0 ? ts : Date.now();
  try {
    if (!estDateFormatter && typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      estDateFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: ANTI_ADDICTION_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    }
    if (estDateFormatter) {
      const parts = estDateFormatter.formatToParts(new Date(safeTs));
      const y = parts.find((p) => p.type === 'year')?.value;
      const m = parts.find((p) => p.type === 'month')?.value;
      const d = parts.find((p) => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    }
  } catch (_) {}
  const fallbackDate = new Date(safeTs - (5 * 60 * 60 * 1000));
  const y = fallbackDate.getUTCFullYear();
  const m = String(fallbackDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(fallbackDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

let schemaPromise = null;
let schemaDb = null;

export function normalizeGender(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const s = String(raw).trim().toLowerCase();
  if (s === 'boy' || s === 'male' || s === 'm' || s === '男' || s === '男孩') return 'boy';
  if (s === 'girl' || s === 'female' || s === 'f' || s === '女' || s === '女孩') return 'girl';
  return null;
}

export function normalizeAge(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n) || n < MIN_AGE || n > MAX_AGE) return null;
  return n;
}

export function getLimitMsForAge(rawAge) {
  const age = normalizeAge(rawAge) ?? DEFAULT_AGE;
  if (age <= 12) return 35 * 60 * 1000;
  if (age === 13) return 45 * 60 * 1000;
  return 60 * 60 * 1000;
}

export function formatCooldownDuration(ms) {
  const totalSec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (v) => String(v).padStart(2, '0');
  const zh = hours > 0
    ? `${hours}小时${pad(minutes)}分${pad(seconds)}秒`
    : `${minutes}分${pad(seconds)}秒`;
  const en = hours > 0
    ? `${hours}h ${pad(minutes)}m ${pad(seconds)}s`
    : `${minutes}m ${pad(seconds)}s`;
  return { hours, minutes, seconds, zh, en };
}

export function buildCooldownMessage(remainingMs) {
  const fmt = formatCooldownDuration(remainingMs);
  return `已触发防沉迷休息保护（单次在线时长已达上限，需冷却 6 小时）。还需休息 ${fmt.zh} 后方可重新登录 / Anti-addiction rest cooldown active (6h freeze). Please return in ${fmt.en}.`;
}

export async function ensureAntiAddictionSchema(db) {
  if (!db) return;
  if (schemaPromise && schemaDb === db) {
    return schemaPromise;
  }
  schemaDb = db;
  schemaPromise = (async () => {
    const info = await db.prepare('PRAGMA table_info(player_accounts)').all();
    const cols = new Set(
      (Array.isArray(info && info.results) ? info.results : [])
        .map((c) => String(c && c.name ? c.name : '').toLowerCase())
    );
    const additions = [
      ['player_age', 'INTEGER'],
      ['player_gender', 'TEXT'],
      ['anti_addiction_online_ms', 'INTEGER NOT NULL DEFAULT 0'],
      ['anti_addiction_last_active_at', 'INTEGER NOT NULL DEFAULT 0'],
      ['anti_addiction_cooldown_until', 'INTEGER NOT NULL DEFAULT 0'],
      ['anti_addiction_cycle_id', 'INTEGER NOT NULL DEFAULT 0']
    ];
    for (const [col, def] of additions) {
      if (cols.has(col)) continue;
      try {
        await db.prepare(`ALTER TABLE player_accounts ADD COLUMN ${col} ${def}`).run();
      } catch (err) {
        const msg = String(err && err.message ? err.message : err).toLowerCase();
        if (!msg.includes('duplicate column')) throw err;
      }
    }
  })().catch((err) => {
    if (schemaDb === db) {
      schemaPromise = null;
      schemaDb = null;
    }
    throw err;
  });
  return schemaPromise;
}

export async function resolveAccountAge(db, accountRow) {
  if (!accountRow) return DEFAULT_AGE;
  const fromAcc = normalizeAge(accountRow.player_age);
  if (fromAcc !== null) return fromAcc;

  let resolved = null;
  try {
    const pRow = await db.prepare(
      'SELECT battle_stats_json FROM players WHERE player_id = ? LIMIT 1'
    ).bind(accountRow.player_id).first();
    if (pRow && pRow.battle_stats_json) {
      const parsed = JSON.parse(pRow.battle_stats_json);
      resolved = normalizeAge(parsed && parsed.playerAge);
    }
  } catch (_) {}

  const finalAge = resolved !== null ? resolved : DEFAULT_AGE;
  try {
    await db.prepare(
      'UPDATE player_accounts SET player_age = ? WHERE player_id = ? AND player_age IS NULL'
    ).bind(finalAge, accountRow.player_id).run();
  } catch (_) {}
  return finalAge;
}

export async function resolveAccountGender(db, accountRow) {
  if (!accountRow) return null;
  const fromAcc = normalizeGender(accountRow.player_gender);
  if (fromAcc !== null) return fromAcc;

  let resolved = null;
  try {
    if (db && accountRow.player_id) {
      const pRow = await db.prepare(
        'SELECT battle_stats_json FROM players WHERE player_id = ? LIMIT 1'
      ).bind(accountRow.player_id).first();
      if (pRow && pRow.battle_stats_json) {
        const parsed = JSON.parse(pRow.battle_stats_json);
        resolved = normalizeGender(parsed && parsed.playerGender);
      }
    }
  } catch (_) {}

  if (resolved !== null && db && accountRow.player_id) {
    try {
      await db.prepare(
        "UPDATE player_accounts SET player_gender = ? WHERE player_id = ? AND (player_gender IS NULL OR player_gender = '')"
      ).bind(resolved, accountRow.player_id).run();
    } catch (_) {}
  }
  return resolved;
}

export async function evaluateAndAdvanceAntiAddiction(db, accountId, opts = {}) {
  if (!db || !accountId) return { ok: false, notFound: true };
  await ensureAntiAddictionSchema(db);

  const row = await db.prepare(`
    SELECT
      player_id,
      player_age,
      anti_addiction_online_ms,
      anti_addiction_last_active_at,
      anti_addiction_cooldown_until,
      anti_addiction_cycle_id
    FROM player_accounts
    WHERE player_id = ?
    LIMIT 1
  `).bind(accountId).first();

  if (!row) return { ok: false, notFound: true };

  const mode = opts.mode || 'heartbeat';
  const now = Number.isFinite(Number(opts.now)) ? Math.floor(Number(opts.now)) : Date.now();
  const forcePersist = Boolean(opts.forcePersist);

  let age = await resolveAccountAge(db, row);
  let onlineMs = Math.max(0, Math.floor(Number(row.anti_addiction_online_ms) || 0));
  let lastActiveAt = Math.max(0, Math.floor(Number(row.anti_addiction_last_active_at) || 0));
  let cooldownUntil = Math.max(0, Math.floor(Number(row.anti_addiction_cooldown_until) || 0));
  let cycleId = Math.max(0, Math.floor(Number(row.anti_addiction_cycle_id) || 0));
  let dirty = false;

  const incomingAge = normalizeAge(opts.newAge);
  if (incomingAge !== null && incomingAge !== age) {
    age = incomingAge;
    dirty = true;
  }

  const limitMs = getLimitMsForAge(age);
  const currentEstDayKey = getEstDayKey(now);

  if (cooldownUntil > now) {
    return {
      ok: false,
      blocked: true,
      justLoggedOut: false,
      reason: 'ANTI_ADDICTION_COOLDOWN',
      age,
      limitMs,
      onlineMs: 0,
      remainingMs: 0,
      cooldownUntil,
      remainingCooldownMs: Math.max(0, cooldownUntil - now),
      cycleId,
      estDayKey: currentEstDayKey,
      warnBeforeMs: WARN_BEFORE_MS,
      cooldownMs: COOLDOWN_MS,
      serverNow: now
    };
  }

  if (cooldownUntil > 0 && cooldownUntil <= now) {
    cooldownUntil = 0;
    onlineMs = 0;
    cycleId = now;
    lastActiveAt = now;
    dirty = true;
  }

  const gap = lastActiveAt > 0 ? Math.max(0, now - lastActiveAt) : 0;
  const crossedEstMidnight = lastActiveAt > 0 && getEstDayKey(lastActiveAt) !== currentEstDayKey;

  if (crossedEstMidnight || (lastActiveAt > 0 && gap >= COOLDOWN_MS)) {
    onlineMs = 0;
    cycleId = now;
    lastActiveAt = now;
    dirty = true;
  } else if (mode === 'login') {
    if (!cycleId) cycleId = now;
    lastActiveAt = now;
    dirty = true;
  } else {
    if (gap > 0 && gap <= MAX_HEARTBEAT_GAP_MS) {
      onlineMs += gap;
    }
    if (!cycleId) cycleId = now;
    lastActiveAt = now;
  }

  if (onlineMs >= limitMs) {
    cooldownUntil = now + COOLDOWN_MS;
    onlineMs = 0;
    lastActiveAt = now;
    await db.prepare(`
      UPDATE player_accounts
      SET player_age = ?,
          anti_addiction_online_ms = ?,
          anti_addiction_last_active_at = ?,
          anti_addiction_cooldown_until = ?,
          anti_addiction_cycle_id = ?
      WHERE player_id = ?
    `).bind(age, onlineMs, lastActiveAt, cooldownUntil, cycleId, accountId).run();

    return {
      ok: false,
      blocked: true,
      justLoggedOut: true,
      reason: 'ANTI_ADDICTION_COOLDOWN',
      age,
      limitMs,
      onlineMs: 0,
      remainingMs: 0,
      cooldownUntil,
      remainingCooldownMs: COOLDOWN_MS,
      cycleId,
      estDayKey: currentEstDayKey,
      warnBeforeMs: WARN_BEFORE_MS,
      cooldownMs: COOLDOWN_MS,
      serverNow: now
    };
  }

  if (dirty || forcePersist || mode !== 'middleware' || gap >= WRITE_THROTTLE_MS || !row.anti_addiction_last_active_at) {
    await db.prepare(`
      UPDATE player_accounts
      SET player_age = ?,
          anti_addiction_online_ms = ?,
          anti_addiction_last_active_at = ?,
          anti_addiction_cooldown_until = ?,
          anti_addiction_cycle_id = ?
      WHERE player_id = ?
    `).bind(age, onlineMs, lastActiveAt, cooldownUntil, cycleId, accountId).run();
  }

  return {
    ok: true,
    blocked: false,
    justLoggedOut: false,
    age,
    limitMs,
    onlineMs,
    remainingMs: Math.max(0, limitMs - onlineMs),
    cooldownUntil: 0,
    remainingCooldownMs: 0,
    cycleId,
    estDayKey: currentEstDayKey,
    warnBeforeMs: WARN_BEFORE_MS,
    cooldownMs: COOLDOWN_MS,
    serverNow: now
  };
}

export async function clearAccountCooldown(db, accountId, now = Date.now()) {
  if (!db || !accountId) return false;
  await ensureAntiAddictionSchema(db);
  const ts = Number.isFinite(Number(now)) ? Math.floor(Number(now)) : Date.now();
  await db.prepare(`
    UPDATE player_accounts
    SET anti_addiction_cooldown_until = 0,
        anti_addiction_online_ms = 0,
        anti_addiction_last_active_at = 0,
        anti_addiction_cycle_id = ?
    WHERE player_id = ?
  `).bind(ts, accountId).run();
  return true;
}
