import { jsonResponse } from '../../../cloudflare/auth-lib.js';
import { ensureAntiAddictionSchema } from '../../../cloudflare/anti-addiction-lib.js';

export async function onRequestGet(context) {
  const { env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  await ensureAntiAddictionSchema(env.DB);

  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const onlineCutoff = now - 120 * 1000;

  const [
    accAgg,
    playerAgg,
    onlineAgg,
    battleAgg,
    bazaarAgg,
    inviteAgg,
    topPlayersRes,
    recentSignupsRes
  ] = await Promise.all([
    env.DB.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status != 'active' THEN 1 ELSE 0 END) AS suspended,
        SUM(CASE WHEN must_change_password = 1 THEN 1 ELSE 0 END) AS must_change_password,
        SUM(CASE WHEN last_login_at >= ? THEN 1 ELSE 0 END) AS logged_in_24h,
        SUM(CASE WHEN anti_addiction_cooldown_until > ? THEN 1 ELSE 0 END) AS anti_addiction_frozen
      FROM player_accounts
    `).bind(dayAgo, now).first(),
    env.DB.prepare(`
      SELECT
        COUNT(*) AS total,
        ROUND(COALESCE(AVG(level), 0), 1) AS avg_level,
        COALESCE(MAX(level), 0) AS max_level,
        COALESCE(SUM(gold), 0) AS total_gold
      FROM players
    `).first(),
    env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM room_presence WHERE last_seen >= ?'
    ).bind(onlineCutoff).first(),
    env.DB.prepare(
      "SELECT COUNT(*) AS cnt FROM battle_rooms WHERE status = 'active' AND updated_at >= ?"
    ).bind(onlineCutoff).first(),
    env.DB.prepare(`
      SELECT
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_cnt,
        SUM(CASE WHEN status = 'sold' OR status = 'claimed' THEN 1 ELSE 0 END) AS sold_cnt
      FROM bazaar_listings
    `).first(),
    env.DB.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN active = 1 THEN 1 ELSE 0 END) AS active_cnt,
        COALESCE(SUM(used_count), 0) AS total_uses
      FROM invite_codes
    `).first(),
    env.DB.prepare(`
      SELECT p.nickname, p.public_handle AS publicHandle, p.level, p.xp, p.gold,
             COALESCE(a.status, 'legacy') AS status, a.last_login_at AS lastLoginAt
      FROM players p
      LEFT JOIN player_accounts a ON a.player_id = p.player_id
      ORDER BY p.level DESC, p.xp DESC
      LIMIT 5
    `).all(),
    env.DB.prepare(`
      SELECT nickname, status, invite_code_used AS inviteCodeUsed, created_at AS createdAt
      FROM player_accounts
      ORDER BY created_at DESC
      LIMIT 5
    `).all()
  ]);

  return jsonResponse({
    ok: true,
    generatedAt: now,
    accounts: {
      total: Number(accAgg?.total || 0),
      active: Number(accAgg?.active || 0),
      suspended: Number(accAgg?.suspended || 0),
      mustChangePassword: Number(accAgg?.must_change_password || 0),
      loggedInLast24h: Number(accAgg?.logged_in_24h || 0),
      antiAddictionFrozen: Number(accAgg?.anti_addiction_frozen || 0)
    },
    players: {
      total: Number(playerAgg?.total || 0),
      avgLevel: Number(playerAgg?.avg_level || 0),
      maxLevel: Number(playerAgg?.max_level || 0),
      totalGold: Number(playerAgg?.total_gold || 0)
    },
    live: {
      onlineNow: Number(onlineAgg?.cnt || 0),
      activeBattles: Number(battleAgg?.cnt || 0),
      activeBazaarListings: Number(bazaarAgg?.active_cnt || 0),
      soldBazaarListings: Number(bazaarAgg?.sold_cnt || 0)
    },
    invites: {
      total: Number(inviteAgg?.total || 0),
      active: Number(inviteAgg?.active_cnt || 0),
      totalUses: Number(inviteAgg?.total_uses || 0)
    },
    topPlayers: topPlayersRes?.results || [],
    recentSignups: recentSignupsRes?.results || []
  });
}
