// Shared Web Crypto, session cookie, and security-question helpers for Cloudflare Pages Functions.

export const PLAYER_COOKIE = 'emi_session';
export const ADMIN_COOKIE = 'emi_admin';
export const PLAYER_SESSION_TTL_SEC = 60 * 60 * 24; // 24 hours
export const PLAYER_SESSION_TTL_MS = PLAYER_SESSION_TTL_SEC * 1000;
export const ADMIN_SESSION_TTL_SEC = 60 * 60 * 8; // 8 hours
export const RECOVERY_MAX_FAILS = 5;
export const RECOVERY_LOCK_MS = 15 * 60 * 1000;

export const SESSION_REPLACED_MSG = '你的账号已在另一台设备登录，当前终端已自动下线 / Your account was signed in on another device. This session has been signed out.';
export const SESSION_EXPIRED_MSG = '登录已失效或已超过 24 小时，请重新登录 / Your session has expired. Please sign in again.';

let sessionSchemaPromise = null;
let sessionSchemaDb = null;

export const SECURITY_QUESTIONS = [
  { id: 'q_animal', zh: '你最喜欢的小动物是什么？', en: 'What is your favorite animal?' },
  { id: 'q_color', zh: '你最喜欢的颜色是什么？', en: 'What is your favorite color?' },
  { id: 'q_food', zh: '你最喜欢吃什么美食或零食？', en: 'What is your favorite food or snack?' },
  { id: 'q_hero', zh: '你最喜欢的动漫或故事角色是谁？', en: 'Who is your favorite cartoon or story character?' },
  { id: 'q_hobby', zh: '你课余时间最喜欢做什么？', en: 'What is your favorite hobby or activity?' },
  { id: 'q_pet', zh: '你的小宠物（或最想养的宠物）叫什么名字？', en: 'What is your pet’s name (or dream pet’s name)?' },
  { id: 'q_place', zh: '你最想去旅行或游玩的地方是哪里？', en: 'What place do you want to visit most?' },
  { id: 'q_subject', zh: '你在学校最喜欢的科目或社团是什么？', en: 'What is your favorite school subject or club?' }
];

const QUESTION_MAP = new Map(SECURITY_QUESTIONS.map((q) => [q.id, q]));

export function getQuestionById(id) {
  return QUESTION_MAP.get(String(id || '').trim()) || null;
}

export function isValidQuestionId(id) {
  return QUESTION_MAP.has(String(id || '').trim());
}

const enc = new TextEncoder();
const dec = new TextDecoder();

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64url) {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  return base64ToBytes(padded);
}

function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function normalizeAnswer(str) {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function hashSecret(plain) {
  const text = String(plain || '');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 100000;
  const key = await crypto.subtle.importKey('raw', enc.encode(text), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(bits))}`;
}

export async function verifySecret(plain, stored) {
  if (typeof stored !== 'string' || !stored.startsWith('pbkdf2$')) return false;
  const parts = stored.split('$');
  if (parts.length !== 4) return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 1000 || iterations > 500000) return false;
  let salt;
  let expected;
  try {
    salt = base64ToBytes(parts[2]);
    expected = base64ToBytes(parts[3]);
  } catch {
    return false;
  }
  const key = await crypto.subtle.importKey('raw', enc.encode(String(plain || '')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    expected.length * 8
  );
  return timingSafeEqualBytes(new Uint8Array(bits), expected);
}

export async function verifyAdminPassword(plain, env) {
  if (!env) return { ok: false, configured: false };
  const candidate = String(plain || '');
  if (env.ADMIN_PASSWORD_HASH) {
    const ok = await verifySecret(candidate, String(env.ADMIN_PASSWORD_HASH).trim());
    return { ok, configured: true };
  }
  if (env.ADMIN_PASSWORD) {
    const [a, b] = await Promise.all([
      crypto.subtle.digest('SHA-256', enc.encode(candidate)),
      crypto.subtle.digest('SHA-256', enc.encode(String(env.ADMIN_PASSWORD)))
    ]);
    return { ok: timingSafeEqualBytes(new Uint8Array(a), new Uint8Array(b)), configured: true };
  }
  return { ok: false, configured: false };
}

function randomReadableChars(len, alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ') {
  const buf = crypto.getRandomValues(new Uint8Array(len));
  let out = '';
  for (let i = 0; i < len; i++) {
    out += alphabet[buf[i] % alphabet.length];
  }
  return out;
}

export function genTempPassword() {
  return `TMP-${randomReadableChars(4)}-${randomReadableChars(4)}`;
}

export function genInviteCode() {
  return `INV-${randomReadableChars(4)}-${randomReadableChars(4)}`;
}

export function genPlayerId() {
  if (typeof crypto.randomUUID === 'function') {
    return 'p_' + crypto.randomUUID().slice(0, 12);
  }
  return 'p_' + randomReadableChars(12, '0123456789abcdef');
}

export function genUniqueId() {
  return `EMI-${randomReadableChars(4)}-${randomReadableChars(4)}`;
}

export function genPublicHandle() {
  return 'h_' + randomReadableChars(8, '23456789abcdefghjkmnpqrstuvwxyz');
}

export function genSessionId() {
  if (typeof crypto.randomUUID === 'function') {
    return 'sid_' + crypto.randomUUID().replace(/-/g, '');
  }
  return 'sid_' + randomReadableChars(24, '0123456789abcdef');
}

export async function ensureSessionSchema(db) {
  if (!db) return;
  if (sessionSchemaPromise && sessionSchemaDb === db) {
    return sessionSchemaPromise;
  }
  sessionSchemaDb = db;
  sessionSchemaPromise = (async () => {
    const info = await db.prepare('PRAGMA table_info(player_accounts)').all();
    const cols = new Set(
      (Array.isArray(info && info.results) ? info.results : [])
        .map((c) => String(c && c.name ? c.name : '').toLowerCase())
    );
    if (!cols.has('active_session_id')) {
      try {
        await db.prepare('ALTER TABLE player_accounts ADD COLUMN active_session_id TEXT').run();
      } catch (err) {
        const msg = String(err && err.message ? err.message : err).toLowerCase();
        if (!msg.includes('duplicate column')) throw err;
      }
    }
  })().catch((err) => {
    if (sessionSchemaDb === db) {
      sessionSchemaPromise = null;
      sessionSchemaDb = null;
    }
    throw err;
  });
  return sessionSchemaPromise;
}

export function checkActiveSession(session, accountRow) {
  const tokSid = String((session && session.sid) || '').trim();
  const dbSid = String((accountRow && accountRow.active_session_id) || '').trim();
  if (dbSid && tokSid !== dbSid) {
    return { ok: false, reason: 'SESSION_REPLACED' };
  }
  if (!tokSid || !dbSid) {
    return { ok: false, reason: 'SESSION_EXPIRED' };
  }
  return { ok: true, reason: null };
}

async function importHmacKey(secret, usage) {
  return crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

export async function signToken(payload, secret) {
  if (!secret) throw new Error('SESSION_SECRET is missing');
  const body = { ...payload };
  if (!body.iat) body.iat = Date.now();
  const bodyB64 = bytesToBase64Url(enc.encode(JSON.stringify(body)));
  const key = await importHmacKey(secret, 'sign');
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(bodyB64));
  return `${bodyB64}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

export async function verifyToken(token, secret) {
  if (!token || !secret || typeof token !== 'string') return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const bodyB64 = token.slice(0, dot);
  const sigB64 = token.slice(dot + 1);
  if (!bodyB64 || !sigB64) return null;
  try {
    const key = await importHmacKey(secret, 'verify');
    const sigBytes = base64UrlToBytes(sigB64);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(bodyB64));
    if (!valid) return null;
    const data = JSON.parse(dec.decode(base64UrlToBytes(bodyB64)));
    if (!data || typeof data !== 'object') return null;
    if (data.exp && Date.now() > Number(data.exp)) return null;
    return data;
  } catch {
    return null;
  }
}

export function parseCookies(request) {
  const header = request?.headers?.get('Cookie') || '';
  const map = {};
  if (!header) return map;
  const parts = header.split(';');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (!k) continue;
    try {
      map[k] = decodeURIComponent(v);
    } catch {
      map[k] = v;
    }
  }
  return map;
}

export function isSecureRequest(request) {
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return true;
  }
}

export function buildCookieHeader(name, value, { maxAge = PLAYER_SESSION_TTL_SEC, secure = true, sameSite = 'Lax', path = '/' } = {}) {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${path}`,
    `Max-Age=${Math.max(0, Math.floor(maxAge))}`,
    'HttpOnly',
    `SameSite=${sameSite}`
  ];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export function clearCookieHeader(name, { secure = true, sameSite = 'Lax', path = '/' } = {}) {
  const attrs = [
    `${name}=`,
    `Path=${path}`,
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    'HttpOnly',
    `SameSite=${sameSite}`
  ];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export async function getPlayerSession(request, env) {
  if (!env || !env.SESSION_SECRET) return null;
  const cookies = parseCookies(request);
  const raw = cookies[PLAYER_COOKIE];
  const payload = await verifyToken(raw, env.SESSION_SECRET);
  if (!payload || payload.role !== 'player' || !payload.playerId) return null;
  const loginAt = Number(payload.loginAt || payload.iat || 0);
  if (!loginAt || (Date.now() - loginAt) > PLAYER_SESSION_TTL_MS) return null;
  return payload;
}

export async function getAdminSession(request, env) {
  if (!env || !env.SESSION_SECRET) return null;
  const cookies = parseCookies(request);
  const raw = cookies[ADMIN_COOKIE];
  const payload = await verifyToken(raw, env.SESSION_SECRET);
  if (!payload || payload.role !== 'admin') return null;
  return payload;
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  for (const [k, v] of Object.entries(extraHeaders || {})) {
    if (v !== undefined && v !== null) headers.set(k, String(v));
  }
  return new Response(JSON.stringify(data), { status, headers });
}
