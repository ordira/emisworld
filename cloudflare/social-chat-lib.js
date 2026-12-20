// Shared social verification, group chat, and kid-safe content filtering helpers
// for Cloudflare Workers / Pages Functions (D1 / SQLite).

export const MAX_GROUP_MEMBERS = 20;
export const MAX_MESSAGE_LEN = 160;
export const MAX_NOTE_LEN = 60;
export const MAX_GROUP_NAME_LEN = 24;
export const CHAT_RETENTION_DAYS = 90;
export const CHAT_RETENTION_MS = CHAT_RETENTION_DAYS * 24 * 60 * 60 * 1000;
export const ONLINE_WINDOW_MS = 45 * 1000;
export const CHAT_REACTION_EMOJIS = ['👍', '❤️', '😂', '🎉', '🔥', '💯'];
export const CHAT_RECALL_WINDOW_MS = 5 * 60 * 1000;
export const PLAYER_INVITE_UNLOCK_LEVEL = 5;
export const PLAYER_INVITE_MAX_USES = 10;
export const PLAYER_INVITE_REWARD_GOLD = 500;
export const FIRST_MAP_BIG_BOSS_ID = 'boss_portal_warden';

function safeParseObj(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

export function hasDefeatedFirstMapBoss(battleStatsRaw, defeatedBeastsRaw) {
  const bs = safeParseObj(battleStatsRaw);
  const db = safeParseObj(defeatedBeastsRaw);
  const bc = (bs.bossClears && typeof bs.bossClears === 'object') ? bs.bossClears : {};
  const rec = bc[FIRST_MAP_BIG_BOSS_ID];
  if (rec && typeof rec === 'object') {
    if (Number(rec.count) >= 1 || Number(rec.lastClearedAt) > 0 || Boolean(rec.permanentUnlocked)) {
      return true;
    }
  }
  if (Number(db[FIRST_MAP_BIG_BOSS_ID]) > 0 || Number(db.portal_warden) > 0) {
    return true;
  }
  return false;
}

const PURGE_THROTTLE_MS = 10 * 60 * 1000;
const lastPurgeAtByDb = new WeakMap();
let lastPurgeAtGlobal = 0;

let socialSchemaPromise = null;
let socialSchemaDb = null;

export async function ensureSocialChatSchema(db) {
  if (!db) return;
  if (socialSchemaPromise && socialSchemaDb === db) {
    return socialSchemaPromise;
  }
  socialSchemaDb = db;
  socialSchemaPromise = (async () => {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS friend_requests (
        request_id TEXT PRIMARY KEY,
        room_code TEXT NOT NULL DEFAULT 'wind-valley',
        from_player_id TEXT NOT NULL,
        to_player_id TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_fr_to_status ON friend_requests (to_player_id, status, created_at DESC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_fr_from_status ON friend_requests (from_player_id, status, created_at DESC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_fr_pair ON friend_requests (from_player_id, to_player_id, status)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_groups (
        group_id TEXT PRIMARY KEY,
        room_code TEXT NOT NULL DEFAULT 'wind-valley',
        name TEXT NOT NULL,
        owner_player_id TEXT NOT NULL,
        max_members INTEGER NOT NULL DEFAULT 20,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chat_groups_room ON chat_groups (room_code, updated_at DESC)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_group_members (
        group_id TEXT NOT NULL,
        player_id TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'member',
        invited_by TEXT NOT NULL DEFAULT '',
        joined_at INTEGER NOT NULL,
        PRIMARY KEY (group_id, player_id)
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_cgm_player ON chat_group_members (player_id, joined_at DESC)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        message_id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_code TEXT NOT NULL DEFAULT 'wind-valley',
        channel_type TEXT NOT NULL,
        channel_key TEXT NOT NULL,
        sender_player_id TEXT NOT NULL,
        sender_handle TEXT NOT NULL,
        sender_nickname TEXT NOT NULL,
        sender_level INTEGER NOT NULL DEFAULT 1,
        content TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'text',
        reply_to_msg_id INTEGER NOT NULL DEFAULT 0,
        reply_to_sender TEXT NOT NULL DEFAULT '',
        reply_to_excerpt TEXT NOT NULL DEFAULT '',
        recalled_at INTEGER NOT NULL DEFAULT 0,
        mentions_json TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL
      )
    `).run();
    for (const alterSql of [
      'ALTER TABLE chat_messages ADD COLUMN reply_to_msg_id INTEGER NOT NULL DEFAULT 0',
      "ALTER TABLE chat_messages ADD COLUMN reply_to_sender TEXT NOT NULL DEFAULT ''",
      "ALTER TABLE chat_messages ADD COLUMN reply_to_excerpt TEXT NOT NULL DEFAULT ''",
      'ALTER TABLE chat_messages ADD COLUMN recalled_at INTEGER NOT NULL DEFAULT 0',
      "ALTER TABLE chat_messages ADD COLUMN mentions_json TEXT NOT NULL DEFAULT '[]'"
    ]) {
      try {
        await db.prepare(alterSql).run();
      } catch (_) {}
    }
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chat_msg_channel ON chat_messages (channel_key, message_id DESC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chat_msg_room_time ON chat_messages (room_code, sender_player_id, created_at DESC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chat_msg_created_at ON chat_messages (created_at)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_message_reactions (
        message_id INTEGER NOT NULL,
        channel_key TEXT NOT NULL,
        player_id TEXT NOT NULL,
        player_handle TEXT NOT NULL,
        player_nickname TEXT NOT NULL,
        emoji TEXT NOT NULL,
        reaction_id INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (message_id, player_id, emoji)
      )
    `).run();
    try {
      await db.prepare('ALTER TABLE chat_message_reactions ADD COLUMN reaction_id INTEGER NOT NULL DEFAULT 0').run();
    } catch (_) {}
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_cmr_channel ON chat_message_reactions (channel_key, message_id)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_cmr_created_at ON chat_message_reactions (created_at)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_hidden_messages (
        player_id TEXT NOT NULL,
        message_id INTEGER NOT NULL,
        channel_key TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (player_id, message_id)
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chm_player_channel ON chat_hidden_messages (player_id, channel_key, message_id)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_reads (
        player_id TEXT NOT NULL,
        channel_key TEXT NOT NULL,
        last_read_msg_id INTEGER NOT NULL DEFAULT 0,
        last_read_reaction_id INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (player_id, channel_key)
      )
    `).run();
    try {
      await db.prepare('ALTER TABLE chat_reads ADD COLUMN last_read_reaction_id INTEGER NOT NULL DEFAULT 0').run();
    } catch (_) {}

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS cottage_likes (
        target_handle TEXT NOT NULL,
        liker_handle TEXT NOT NULL,
        day_key TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (target_handle, liker_handle, day_key)
      )
    `).run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS cottage_messages (
        message_id TEXT PRIMARY KEY,
        target_handle TEXT NOT NULL,
        parent_id TEXT NOT NULL DEFAULT '',
        reply_to_nickname TEXT NOT NULL DEFAULT '',
        author_handle TEXT NOT NULL,
        author_nickname TEXT NOT NULL,
        author_level INTEGER NOT NULL DEFAULT 1,
        content TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    `).run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS backyard_steals (
        steal_id TEXT PRIMARY KEY,
        thief_handle TEXT NOT NULL,
        owner_handle TEXT NOT NULL,
        zone TEXT NOT NULL,
        slot_idx INTEGER NOT NULL,
        planted_at INTEGER NOT NULL,
        day_key TEXT NOT NULL,
        crop_id TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    `).run();
    await db.prepare('DROP INDEX IF EXISTS idx_steal_daily_zone').run();
    await db.prepare('DROP INDEX IF EXISTS idx_steal_daily_plot').run();
    await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_steal_batch_plot ON backyard_steals (thief_handle, owner_handle, zone, slot_idx, planted_at)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_steal_owner_slot ON backyard_steals (owner_handle, zone, slot_idx, planted_at)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_presence (
        player_id TEXT PRIMARY KEY,
        room_code TEXT NOT NULL DEFAULT 'wind-valley',
        last_seen INTEGER NOT NULL
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chat_presence_room_seen ON chat_presence (room_code, last_seen)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS chat_group_invite_requests (
        request_id TEXT PRIMARY KEY,
        group_id TEXT NOT NULL,
        room_code TEXT NOT NULL DEFAULT 'wind-valley',
        inviter_player_id TEXT NOT NULL,
        invitee_player_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_cgir_group_status ON chat_group_invite_requests (group_id, status, created_at DESC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_cgir_pair ON chat_group_invite_requests (group_id, invitee_player_id, status)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS invite_codes (
        code TEXT PRIMARY KEY,
        label TEXT NOT NULL DEFAULT '',
        max_uses INTEGER NOT NULL DEFAULT 1,
        used_count INTEGER NOT NULL DEFAULT 0,
        active INTEGER NOT NULL DEFAULT 1,
        expires_at INTEGER,
        created_at INTEGER NOT NULL
      )
    `).run();
    for (const alterSql of [
      "ALTER TABLE invite_codes ADD COLUMN owner_account_id TEXT NOT NULL DEFAULT ''",
      "ALTER TABLE invite_codes ADD COLUMN owner_player_id TEXT NOT NULL DEFAULT ''",
      "ALTER TABLE invite_codes ADD COLUMN owner_room_code TEXT NOT NULL DEFAULT ''"
    ]) {
      try {
        await db.prepare(alterSql).run();
      } catch (_) {}
    }
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_invite_codes_owner_player ON invite_codes (owner_player_id)').run();

    await db.prepare(`
      CREATE TABLE IF NOT EXISTS player_invite_referrals (
        referral_id TEXT PRIMARY KEY,
        invite_code TEXT NOT NULL,
        room_code TEXT NOT NULL DEFAULT 'wind-valley',
        inviter_account_id TEXT NOT NULL,
        inviter_player_id TEXT NOT NULL,
        invitee_account_id TEXT NOT NULL,
        invitee_player_id TEXT NOT NULL,
        invitee_handle TEXT NOT NULL DEFAULT '',
        invitee_nickname TEXT NOT NULL DEFAULT '',
        reward_gold INTEGER NOT NULL DEFAULT 500,
        inviter_claimed_at INTEGER NOT NULL DEFAULT 0,
        invitee_rewarded INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL
      )
    `).run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_pir_inviter ON player_invite_referrals (inviter_player_id, created_at DESC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_pir_inviter_unclaimed ON player_invite_referrals (inviter_player_id, inviter_claimed_at)').run();
  })().catch((err) => {
    if (socialSchemaDb === db) {
      socialSchemaPromise = null;
      socialSchemaDb = null;
    }
    throw err;
  });
  return socialSchemaPromise;
}

export function getChatRetentionCutoff(nowMs = Date.now()) {
  const ts = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  return ts - CHAT_RETENTION_MS;
}

export async function purgeExpiredChatMessages(db, nowMs = Date.now(), { force = false } = {}) {
  if (!db) return { ran: false, deletedMessages: 0, cutoff: getChatRetentionCutoff(nowMs) };
  const now = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const cutoff = getChatRetentionCutoff(now);
  const lastRun = Math.max(lastPurgeAtByDb.get(db) || 0, lastPurgeAtGlobal);
  if (!force && (now - lastRun) < PURGE_THROTTLE_MS) {
    return { ran: false, deletedMessages: 0, cutoff };
  }
  lastPurgeAtByDb.set(db, now);
  lastPurgeAtGlobal = now;
  const msgDel = await db.prepare('DELETE FROM chat_messages WHERE created_at < ?').bind(cutoff).run();
  await db.prepare('DELETE FROM chat_reads WHERE updated_at < ?').bind(cutoff).run();
  await db.prepare('DELETE FROM chat_message_reactions WHERE created_at < ?').bind(cutoff).run();
  await db.prepare('DELETE FROM chat_message_reactions WHERE message_id NOT IN (SELECT message_id FROM chat_messages)').run();
  await db.prepare('DELETE FROM chat_hidden_messages WHERE created_at < ?').bind(cutoff).run();
  await db.prepare('DELETE FROM chat_hidden_messages WHERE message_id NOT IN (SELECT message_id FROM chat_messages)').run();
  return {
    ran: true,
    deletedMessages: Number(msgDel && msgDel.meta && msgDel.meta.changes) || 0,
    cutoff
  };
}

export async function touchChatPresence(db, playerId, roomCode, nowMs = Date.now()) {
  if (!db || !playerId) return;
  const now = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  try {
    await db.prepare(`
      INSERT INTO chat_presence (player_id, room_code, last_seen)
      VALUES (?, ?, ?)
      ON CONFLICT (player_id) DO UPDATE SET
        room_code = excluded.room_code,
        last_seen = excluded.last_seen
    `).bind(String(playerId), String(roomCode || 'wind-valley'), now).run();
  } catch (_) {}
}

export async function getOnlinePlayerIdSet(db, roomCode, nowMs = Date.now()) {
  const online = new Set();
  if (!db) return online;
  const now = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const since = now - ONLINE_WINDOW_MS;
  const rc = String(roomCode || 'wind-valley');
  try {
    const { results } = await db.prepare(
      'SELECT player_id FROM chat_presence WHERE room_code = ? AND last_seen >= ?'
    ).bind(rc, since).all();
    for (const r of (results || [])) {
      if (r && r.player_id) online.add(r.player_id);
    }
  } catch (_) {}
  try {
    const { results } = await db.prepare(
      'SELECT player_id FROM room_presence WHERE room_code = ? AND last_seen >= ?'
    ).bind(rc, since).all();
    for (const r of (results || [])) {
      if (r && r.player_id) online.add(r.player_id);
    }
  } catch (_) {}
  return online;
}

export function genId(prefix = 'id') {
  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  const buf = crypto.getRandomValues(new Uint8Array(12));
  let out = '';
  for (let i = 0; i < buf.length; i++) {
    out += chars[buf[i] % chars.length];
  }
  return `${prefix}_${out}`;
}

export function dmChannelKey(playerIdA, playerIdB) {
  const a = String(playerIdA || '').trim();
  const b = String(playerIdB || '').trim();
  return a < b ? `dm:${a}:${b}` : `dm:${b}:${a}`;
}

export function groupChannelKey(groupId) {
  return `grp:${String(groupId || '').trim()}`;
}

export async function isMutualFriend(db, playerIdA, playerIdB) {
  if (!db || !playerIdA || !playerIdB || playerIdA === playerIdB) return false;
  const row = await db.prepare(`
    SELECT 1
    FROM friendships f1
    JOIN friendships f2
      ON f2.owner_player_id = f1.friend_player_id
     AND f2.friend_player_id = f1.owner_player_id
    WHERE f1.owner_player_id = ? AND f1.friend_player_id = ?
    LIMIT 1
  `).bind(playerIdA, playerIdB).first();
  return Boolean(row);
}

export async function getMutualFriendPlayerIds(db, playerId, roomCode) {
  if (!db || !playerId) return new Set();
  const { results } = await db.prepare(`
    SELECT p.player_id AS playerId
    FROM friendships f1
    JOIN friendships f2
      ON f2.owner_player_id = f1.friend_player_id
     AND f2.friend_player_id = f1.owner_player_id
    JOIN players p ON p.player_id = f1.friend_player_id
    WHERE f1.owner_player_id = ? AND p.room_code = ?
  `).bind(playerId, roomCode).all();
  return new Set((results || []).map((r) => r.playerId).filter(Boolean));
}

// ---------------- Secret code & profanity filtering (EN + ZH) ----------------

const SECRET_WITH_SEP_RE = /\bemi[-_\s.:/\\|]+[a-z0-9]{4}[-_\s.:/\\|]+[a-z0-9]{4}\b/i;
const SECRET_COMPACT_DIGIT_RE = /emi(?=[a-z0-9]*\d)[a-z0-9]{8}/i;
const SECRET_TEST_RE = /\bemi[-_\s]?test[-_\s]?[a-z0-9]{4}\b/i;

export function containsSecretCode(text, ownUniqueId = '') {
  const s = String(text || '');
  if (!s) return false;
  if (SECRET_WITH_SEP_RE.test(s) || SECRET_TEST_RE.test(s)) return true;

  const compact = s.replace(/[\s\-_.:/\\|*]+/g, '');
  if (SECRET_COMPACT_DIGIT_RE.test(compact)) return true;

  const ownNorm = String(ownUniqueId || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  if (ownNorm.length >= 6 && compact.toUpperCase().includes(ownNorm)) {
    return true;
  }
  return false;
}

const SEVERE_EN_PHRASES = [
  /\bkys\b/i,
  /\bkill\s+(?:your\s*self|urself|ur\s*self)\b/i,
  /\bgo\s+die\b/i,
  /\b(?:send\s+)?nudes\b/i,
  /\bnude\s+pics?\b/i,
  /\bporn(?:hub|o)?\b/i,
  /\bhentai\b/i,
  /\bpedophile\b/i,
  /\brap(?:e|ist|ing)\b/i,
  /\bsuicide\b/i
];

const SEVERE_ZH_TERMS = ['色情', '黄片', '裸照', '约炮', '去死', '自杀'];

const EN_PROFANITY_EXACT = new Set([
  'fuck', 'fucker', 'fuckers', 'fucking', 'fucked', 'fucks', 'motherfucker', 'motherfucking', 'mofo',
  'shit', 'shits', 'shitty', 'shitting', 'bullshit', 'dipshit', 'horseshit', 'shithead',
  'bitch', 'bitches', 'bitching', 'bitchy', 'sonofabitch',
  'ass', 'asshole', 'assholes', 'dumbass', 'jackass', 'fatass', 'smartass',
  'bastard', 'bastards', 'cunt', 'cunts',
  'dick', 'dicks', 'dickhead', 'cock', 'cocks', 'cocksucker',
  'pussy', 'pussies', 'whore', 'whores', 'slut', 'sluts', 'slutty',
  'fag', 'fags', 'faggot', 'faggots',
  'nigger', 'niggers', 'nigga', 'niggas',
  'retard', 'retards', 'retarded',
  'wanker', 'wankers', 'twat', 'bollocks', 'prick', 'pricks',
  'stfu', 'gtfo', 'wtf', 'lmfao', 'omfg',
  'penis', 'vagina', 'boobs', 'tits', 'titties',
  'nazi', 'nazis', 'hitler',
  'idiot', 'idiots', 'moron', 'morons', 'imbecile'
]);

const EN_PROFANITY_COLLAPSED = new Set([
  'fuk', 'fuker', 'fuking', 'fuked', 'fuks', 'motherfuker', 'motherfuking', 'mofo',
  'shit', 'shits', 'shity', 'shiting', 'bulshit', 'dipshit', 'shithead',
  'bich', 'biches', 'biching', 'bichy', 'bitch', 'bitches',
  'ashole', 'asholes', 'dumbas', 'jackas',
  'bastard', 'cunt', 'dik', 'dikhead', 'cok', 'coksucker',
  'pusy', 'pusies', 'whore', 'slut',
  'fagot', 'niger', 'niga', 'retard', 'retarded',
  'wanker', 'twat', 'boloks', 'prik',
  'stfu', 'gtfo', 'wtf', 'lmfao', 'omfg',
  'penis', 'vagina', 'bobs', 'tities', 'nazi', 'hitler', 'idiot', 'moron'
]);

const EN_WILDCARD_PATTERNS = [
  /^f+[u*@#$!0-9._-]{1,3}c+k+(?:e?r?s?|ing|ed|s)?$/i,
  /^s+h+[i1!*@#$0-9._-]{1,2}t+(?:s|ty|ting|head)?$/i,
  /^b+[i1!*@#$0-9._-]{1,2}t+c+h+(?:es|ing|y)?$/i,
  /^a+[*$s5]{2,}h+[o0*]?l+e+s?$/i,
  /^d+[i1!*@#$]{1,2}c+k+(?:s|head)?$/i,
  /^c+[*u@#$]{1,2}n+t+s?$/i,
  /^p+[*u@#$]{1,2}s+s+y+$/i
];

const EN_BAD_PHRASES = [
  /\bshut\s+(?:the\s+f+u*c*k*\s+)?up\b/gi,
  /\bfuck\s+you\b/gi,
  /\bfuck\s+off\b/gi,
  /\bpiece\s+of\s+shit\b/gi,
  /\bson\s+of\s+a\s+bitch\b/gi
];

const ZH_BAD_TERMS = [
  '操你妈', '草泥马', '妈逼', '傻逼', '沙比', '煞笔', '牛逼', '装逼', '滚蛋',
  '废物', '白痴', '智障', '贱人', '婊子', '畜生', '狗娘', '王八蛋', '混蛋',
  '杂种', '他妈的', '你妈的', '我操', '卧槽', '妈的', '日你', '干你', '操你'
];

const LEET_MAP = {
  '@': 'a',
  '4': 'a',
  '3': 'e',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '0': 'o',
  '$': 's',
  '5': 's',
  '7': 't',
  '+': 't',
  '8': 'b'
};

function decodeLeet(s) {
  let out = '';
  const lower = String(s || '').toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    out += LEET_MAP[ch] || ch;
  }
  return out;
}

function isEnglishProfaneToken(rawCore) {
  if (!rawCore) return false;
  if (EN_WILDCARD_PATTERNS.some((re) => re.test(rawCore))) return true;

  // Strip internal obfuscation separators like f.u.c.k or f-u-c-k
  const stripped = rawCore.replace(/[.\-_/*'`~]+/g, '');
  if (!stripped || stripped.length < 3) return false;
  // Pure digits like "100" or "50" are never profanity
  if (/^\d+$/.test(stripped)) return false;

  const decoded = decodeLeet(stripped).replace(/[^a-z]/g, '');
  if (decoded.length < 3) return false;

  if (EN_PROFANITY_EXACT.has(decoded)) return true;

  const collapsed = decoded.replace(/([a-z])\1+/g, '$1');
  if (EN_PROFANITY_EXACT.has(collapsed) || EN_PROFANITY_COLLAPSED.has(collapsed)) return true;

  // Also check 3+ repetitions collapsed to 2 (e.g., assshole -> asshole)
  const collapsed3 = decoded.replace(/([a-z])\1{2,}/g, '$1$1');
  if (EN_PROFANITY_EXACT.has(collapsed3)) return true;

  return false;
}

export function filterChatText(rawText, { maxLen = MAX_MESSAGE_LEN, ownUniqueId = '' } = {}) {
  const cleaned = String(rawText || '')
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);

  if (!cleaned) {
    return { ok: false, blocked: true, code: 'EMPTY_TEXT', filtered: false, text: '' };
  }

  if (containsSecretCode(cleaned, ownUniqueId)) {
    return { ok: false, blocked: true, code: 'SECRET_CODE_BLOCKED', filtered: false, text: '' };
  }

  const normalizedForSevere = decodeLeet(cleaned).replace(/[.\-_/*'`~]+/g, ' ');
  for (const re of SEVERE_EN_PHRASES) {
    if (re.test(cleaned) || re.test(normalizedForSevere)) {
      return { ok: false, blocked: true, code: 'SEVERE_CONTENT_BLOCKED', filtered: false, text: '' };
    }
  }
  for (const term of SEVERE_ZH_TERMS) {
    if (cleaned.includes(term)) {
      return { ok: false, blocked: true, code: 'SEVERE_CONTENT_BLOCKED', filtered: false, text: '' };
    }
  }

  let out = cleaned;
  let filtered = false;

  // 1) Multi-word English abusive phrases
  for (const re of EN_BAD_PHRASES) {
    out = out.replace(re, () => {
      filtered = true;
      return '***';
    });
  }

  // 2) Spaced-out single-letter obfuscation like "f u c k" or "s h i t"
  out = out.replace(/\b([a-zA-Z@$!103457])(?:[\s.\-_]+([a-zA-Z@$!103457])){2,10}\b/g, (m) => {
    const joined = decodeLeet(m).replace(/[^a-z]/g, '');
    if (EN_PROFANITY_EXACT.has(joined) || EN_PROFANITY_COLLAPSED.has(joined.replace(/([a-z])\1+/g, '$1'))) {
      filtered = true;
      return '***';
    }
    return m;
  });

  // 3) Token-by-token English profanity check (word-boundary safe)
  const parts = out.split(/(\s+)/);
  for (let i = 0; i < parts.length; i++) {
    const tok = parts[i];
    if (!tok || /^\s+$/.test(tok)) continue;
    const leadMatch = tok.match(/^([("'\[{<]+)?([\s\S]*?)([)"'\]}>,?;:!.~]+)?$/);
    if (!leadMatch) continue;
    const lead = leadMatch[1] || '';
    const core = leadMatch[2] || '';
    const trail = leadMatch[3] || '';
    if (isEnglishProfaneToken(core)) {
      parts[i] = `${lead}***${trail}`;
      filtered = true;
    }
  }
  out = parts.join('');

  // 4) Chinese bad words
  for (const term of ZH_BAD_TERMS) {
    if (out.includes(term)) {
      out = out.split(term).join('***');
      filtered = true;
    }
  }

  return {
    ok: true,
    blocked: false,
    filtered,
    text: out.slice(0, maxLen)
  };
}
