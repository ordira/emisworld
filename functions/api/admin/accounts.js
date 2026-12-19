import {
  ensureSessionSchema,
  genInviteCode,
  genTempPassword,
  getQuestionById,
  hashSecret,
  jsonResponse
} from '../../../cloudflare/auth-lib.js';
import {
  COOLDOWN_MS,
  DEFAULT_AGE,
  clearAccountCooldown,
  ensureAntiAddictionSchema,
  getEstDayKey,
  getLimitMsForAge,
  normalizeAge
} from '../../../cloudflare/anti-addiction-lib.js';
import {
  PLAYER_INVITE_MAX_USES,
  PLAYER_INVITE_UNLOCK_LEVEL,
  ensureSocialChatSchema
} from '../../../cloudflare/social-chat-lib.js';

function safeJsonCount(jsonText, fallbackType = 'obj') {
  try {
    const parsed = JSON.parse(jsonText || (fallbackType === 'arr' ? '[]' : '{}'));
    if (Array.isArray(parsed)) return parsed.length;
    if (parsed && typeof parsed === 'object') return Object.keys(parsed).length;
  } catch {}
  return 0;
}

function safeJsonParse(jsonText, fallback) {
  if (typeof jsonText !== 'string' || !jsonText) return fallback;
  try {
    const parsed = JSON.parse(jsonText);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

const HOMEPAGE_MAPS = [
  { index: 1, order: '01', id: 'ghibli-valley', name: 'Wind Valley', nameZh: '风之河谷' },
  { index: 2, order: '02', id: 'taohuagu', name: 'Peach Valley', nameZh: '十里桃花谷' },
  { index: 3, order: '03', id: 'dragon-masters-world', name: 'Dragon Masters', nameZh: '驯龙大师' },
  { index: 4, order: '04', id: 'van-gogh-world', name: 'Van Gogh', nameZh: '梵高星夜' },
  { index: 5, order: '05', id: 'qingming-shanghe-tu', name: 'Qingming', nameZh: '清明上河图' },
  { index: 6, order: '06', id: 'candy-clay-world', name: 'Candy Clay', nameZh: '彩泥糖果' },
  { index: 7, order: '07', id: 'chocolate-world', name: 'Chocolate', nameZh: '巧克力世界' },
  { index: 8, order: '08', id: 'oriental-cyberpunk-world', name: 'Cyber Orient', nameZh: '东方赛博' },
  { index: 9, order: '09', id: 'hongyadong', name: 'Hongyadong', nameZh: '洪崖洞' },
  { index: 10, order: '10', id: 'egypt-giza-world', name: 'Egypt Giza', nameZh: '埃及吉萨' },
  { index: 11, order: '11', id: 'mars-world', name: 'Mars World', nameZh: '火星秘境' },
  { index: 12, order: '12', id: 'rainbow-crystal-world', name: 'Rainbow Crystal', nameZh: '七彩水晶' },
  { index: 13, order: '13', id: 'celestial-palace', name: 'Celestial', nameZh: '九霄天宫' }
];

const WORLD_KEY_TO_ORDER = {
  ghibli: 1,
  'ghibli-valley': 1,
  'ghibli-valley-en': 1,
  taohuagu: 2,
  dragon: 3,
  'dragon-masters-world': 3,
  vangogh: 4,
  'van-gogh-world': 4,
  qingming: 5,
  'qingming-shanghe-tu': 5,
  candyclay: 6,
  'candy-clay-world': 6,
  chocolate: 7,
  'chocolate-world': 7,
  cyberpunk: 8,
  'oriental-cyberpunk-world': 8,
  'oriental-cyberpunk-underground-library': 8,
  'oriental-cyberpunk-underground-bunker': 8,
  hongyadong: 9,
  egypt: 10,
  'egypt-giza-world': 10,
  mars: 11,
  'mars-world': 11,
  'fairy-cloud-castle': 11,
  'forest-magic-cottage': 11,
  crystal: 12,
  'rainbow-crystal-world': 12,
  celestial: 13,
  'celestial-palace': 13
};

const BOSS_TO_ORDER = {
  boss_portal_warden: 1,
  boss_sylvan_guardian: 2,
  boss_dragon_master: 3,
  boss_vangogh_spirit: 4,
  boss_qingming_qilin: 5,
  boss_cyber_overlord: 8,
  boss_egypt_guardian: 10,
  boss_pyro_overlord: 11,
  boss_crystal_guardian: 12,
  boss_celestial_guardian: 13
};

const WORLD_CLEAR_REQUIREMENTS = {
  'ghibli-valley': {
    clues: ['clue_portal', 'clue_herbs', 'clue_beasts', 'clue_windmill'],
    npcs: ['npc_guide', 'npc_herbalist', 'npc_scholar', 'npc_engineer'],
    bossId: 'boss_portal_warden'
  },
  taohuagu: {
    clues: ['clue_thg_1', 'clue_thg_2', 'clue_thg_3', 'clue_thg_4', 'clue_thg_5'],
    npcs: ['npc_thg_fairy', 'npc_thg_herbalist', 'npc_thg_angler', 'npc_thg_bard', 'npc_thg_fox_envoy'],
    bossId: 'boss_sylvan_guardian'
  },
  'dragon-masters-world': {
    clues: ['clue_drg_1', 'clue_drg_2', 'clue_drg_3', 'clue_drg_4'],
    npcs: ['npc_drg_trainer', 'npc_drg_keeper', 'npc_drg_scholar', 'npc_drg_flute'],
    bossId: 'boss_dragon_master'
  },
  'van-gogh-world': {
    clues: ['clue_vg_1', 'clue_vg_2', 'clue_vg_3', 'clue_vg_4'],
    npcs: ['npc_vg_vincent', 'npc_vg_gleaner', 'npc_vg_colorist', 'npc_vg_postman'],
    bossId: 'boss_vangogh_spirit'
  },
  'qingming-shanghe-tu': {
    clues: ['clue_qm_1', 'clue_qm_2', 'clue_qm_3', 'clue_qm_4'],
    npcs: ['npc_qm_teamaster', 'npc_qm_boatman', 'npc_qm_painter', 'npc_qm_apothecary'],
    bossId: 'boss_qingming_qilin'
  },
  'oriental-cyberpunk-world': {
    clues: ['clue_cyb_1', 'clue_cyb_2', 'clue_cyb_3', 'clue_cyb_4'],
    npcs: ['npc_cyb_youth_duo', 'npc_cyb_xuanweizi', 'npc_cyb_roboshop', 'npc_hyd_mo'],
    bossId: 'boss_cyber_overlord'
  },
  'egypt-giza-world': {
    clues: ['clue_egy_1', 'clue_egy_2', 'clue_egy_3', 'clue_egy_4'],
    npcs: ['npc_egy_archaeologist', 'npc_egy_astronomer', 'npc_egy_mason', 'npc_egy_cipher'],
    bossId: 'boss_egypt_guardian'
  },
  'mars-world': {
    clues: ['clue_mrs_1', 'clue_mrs_2', 'clue_mrs_3', 'clue_mrs_4'],
    npcs: ['npc_mrs_captain', 'npc_mrs_botanist', 'npc_mrs_observer', 'npc_mrs_elder'],
    bossId: 'boss_pyro_overlord'
  },
  'rainbow-crystal-world': {
    clues: ['clue_rc_1', 'clue_rc_2', 'clue_rc_3', 'clue_rc_4'],
    npcs: ['npc_rc_root', 'npc_rc_heart', 'npc_rc_focus', 'npc_rc_crown'],
    bossId: 'boss_crystal_guardian'
  }
};

function orderFromNpcId(npcId) {
  const id = String(npcId || '').trim();
  if (!id) return 0;
  if (id.startsWith('npc_thg_')) return 2;
  if (id.startsWith('npc_drg_')) return 3;
  if (id.startsWith('npc_vg_') || id.startsWith('npc_vangogh_')) return 4;
  if (id.startsWith('npc_qm_') || id.startsWith('npc_qingming_')) return 5;
  if (id.startsWith('npc_candy_')) return 6;
  if (id.startsWith('npc_choco_')) return 7;
  if (id.startsWith('npc_cyb_')) return 8;
  if (id.startsWith('npc_hyd_')) return 9;
  if (id.startsWith('npc_egy_') || id.startsWith('npc_egypt_')) return 10;
  if (id.startsWith('npc_mrs_')) return 11;
  if (id.startsWith('npc_rc_') || id.startsWith('npc_cry_') || id.startsWith('npc_crystal_')) return 12;
  if (id.startsWith('npc_cel_')) return 13;
  return 0;
}

function orderFromClueId(clueId) {
  const id = String(clueId || '').trim();
  if (!id) return 0;
  if (id.startsWith('clue_thg_')) return 2;
  if (id.startsWith('clue_drg_')) return 3;
  if (id.startsWith('clue_vg_')) return 4;
  if (id.startsWith('clue_qm_')) return 5;
  if (id.startsWith('clue_cyb_')) return 8;
  if (id.startsWith('clue_egy_')) return 10;
  if (id.startsWith('clue_mrs_')) return 11;
  if (id.startsWith('clue_rc_')) return 12;
  if (id.startsWith('clue_cel_')) return 13;
  return 0;
}

function computeHighestMap(row) {
  const cluesArr = safeJsonParse(row.clues_json, []);
  const completedNpcs = safeJsonParse(row.completed_npcs_json, {});
  const battleStats = safeJsonParse(row.battle_stats_json, {});
  const backyard = safeJsonParse(row.backyard_json, {});
  const level = Math.max(1, Number(row.level) || 1);

  const visitedWorlds = (battleStats.visitedWorlds && typeof battleStats.visitedWorlds === 'object') ? battleStats.visitedWorlds : {};
  const seenOpenings = (battleStats.seenOpenings && typeof battleStats.seenOpenings === 'object') ? battleStats.seenOpenings : {};
  const npcStages = (battleStats.npcStages && typeof battleStats.npcStages === 'object') ? battleStats.npcStages : {};
  const bossClears = (battleStats.bossClears && typeof battleStats.bossClears === 'object') ? battleStats.bossClears : {};
  const cyberStory = (battleStats.cyberStory && typeof battleStats.cyberStory === 'object') ? battleStats.cyberStory : {};
  const marsStory = (battleStats.marsStory && typeof battleStats.marsStory === 'object') ? battleStats.marsStory : {};
  const vanGoghStory = (battleStats.vanGoghStory && typeof battleStats.vanGoghStory === 'object') ? battleStats.vanGoghStory : {};
  const dragonStory = (battleStats.dragonStory && typeof battleStats.dragonStory === 'object') ? battleStats.dragonStory : {};
  const crystalStory = (battleStats.crystalStory && typeof battleStats.crystalStory === 'object') ? battleStats.crystalStory : {};

  let highestOrder = 1;

  for (const [k, v] of Object.entries(visitedWorlds)) {
    if (v && WORLD_KEY_TO_ORDER[k]) highestOrder = Math.max(highestOrder, WORLD_KEY_TO_ORDER[k]);
  }
  for (const [k, v] of Object.entries(seenOpenings)) {
    if (v && WORLD_KEY_TO_ORDER[k]) highestOrder = Math.max(highestOrder, WORLD_KEY_TO_ORDER[k]);
  }

  const clueIdSet = new Set();
  if (Array.isArray(cluesArr)) {
    for (const c of cluesArr) {
      const cid = typeof c === 'string' ? c : (c && c.id);
      if (cid) {
        clueIdSet.add(String(cid));
        highestOrder = Math.max(highestOrder, orderFromClueId(cid));
      }
    }
  }

  let hasChocoActivity = Boolean(visitedWorlds['chocolate-world'] || seenOpenings['chocolate-world']);
  for (const [npcId, v] of Object.entries(completedNpcs)) {
    if (!v) continue;
    const ord = orderFromNpcId(npcId);
    if (ord === 7) hasChocoActivity = true;
    highestOrder = Math.max(highestOrder, ord);
  }
  for (const [npcId, rec] of Object.entries(npcStages)) {
    if (!rec || Number(rec.stage) < 1) continue;
    const ord = orderFromNpcId(npcId);
    if (ord === 7) hasChocoActivity = true;
    highestOrder = Math.max(highestOrder, ord);
  }

  for (const [bossId, rec] of Object.entries(bossClears)) {
    if (rec && Number(rec.count) >= 1 && BOSS_TO_ORDER[bossId]) {
      highestOrder = Math.max(highestOrder, BOSS_TO_ORDER[bossId]);
    }
  }

  const isNpcDone = (npcId) => Boolean(
    (completedNpcs && completedNpcs[npcId]) ||
    (npcStages[npcId] && Number(npcStages[npcId].stage) >= 3)
  );
  const hasTalkedCandy = Boolean(backyard.npcTalked || backyard.rulesLearned || backyard.starterPlotsClaimed);

  const passedVanGoghLegacy = Boolean(visitedWorlds['qingming-shanghe-tu'] || (bossClears.boss_qingming_qilin && Number(bossClears.boss_qingming_qilin.count) >= 1));

  const isWorldCleared = (worldId) => {
    const req = WORLD_CLEAR_REQUIREMENTS[worldId];
    if (!req) return false;
    const cluesReady = req.clues.every((cid) => clueIdSet.has(cid));
    const npcsReady = req.npcs.every((nid) => isNpcDone(nid));
    const bossRec = bossClears[req.bossId];
    const bossCleared = Boolean(bossRec && Number(bossRec.count) >= 1);
    const crystalChakrasReady = worldId !== 'rainbow-crystal-world' || (Math.floor(Number(crystalStory.litChakras) || 0) >= 7);
    const marsStoryReady = worldId !== 'mars-world' || Boolean(marsStory.crystalPortalOpened);
    const dragonCandyReady = worldId !== 'dragon-masters-world' || hasTalkedCandy || bossCleared;
    const vanGoghMuseReady = worldId !== 'van-gogh-world' || Boolean(vanGoghStory.postBossDialogueDone) || passedVanGoghLegacy;
    return Boolean(cluesReady && npcsReady && bossCleared && crystalChakrasReady && marsStoryReady && dragonCandyReady && vanGoghMuseReady);
  };

  if (isWorldCleared('ghibli-valley')) highestOrder = Math.max(highestOrder, 2);
  if (isWorldCleared('taohuagu')) highestOrder = Math.max(highestOrder, 3);
  if (isWorldCleared('dragon-masters-world')) highestOrder = Math.max(highestOrder, 4);
  if (isWorldCleared('van-gogh-world')) highestOrder = Math.max(highestOrder, 5);
  if (
    hasTalkedCandy ||
    Boolean(dragonStory.candyPortalOpened) ||
    Boolean(vanGoghStory.candyPortalOpened) ||
    Boolean(bossClears.boss_dragon_master && Number(bossClears.boss_dragon_master.count) >= 1) ||
    Boolean(bossClears.boss_vangogh_spirit && Number(bossClears.boss_vangogh_spirit.count) >= 1) ||
    (level >= 30 && hasTalkedCandy)
  ) {
    highestOrder = Math.max(highestOrder, hasChocoActivity ? 7 : 6);
  }
  if (isWorldCleared('qingming-shanghe-tu')) highestOrder = Math.max(highestOrder, 8);
  if (isWorldCleared('qingming-shanghe-tu') && (cyberStory.hongyadongUnlocked || isNpcDone('npc_cyb_xuanweizi'))) {
    highestOrder = Math.max(highestOrder, 9);
  }
  if (isWorldCleared('oriental-cyberpunk-world')) highestOrder = Math.max(highestOrder, 10);
  if (isWorldCleared('egypt-giza-world')) highestOrder = Math.max(highestOrder, 11);
  if (isWorldCleared('mars-world')) highestOrder = Math.max(highestOrder, 12);
  if (isWorldCleared('rainbow-crystal-world')) highestOrder = Math.max(highestOrder, 13);

  return HOMEPAGE_MAPS[Math.max(0, Math.min(HOMEPAGE_MAPS.length - 1, highestOrder - 1))];
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  await ensureAntiAddictionSchema(env.DB);
  await ensureSocialChatSchema(env.DB);

  const url = new URL(request.url);
  const q = String(url.searchParams.get('q') || '').trim().toLowerCase();
  const statusFilter = String(url.searchParams.get('status') || '').trim().toLowerCase();
  const now = Date.now();

  const where = [];
  const params = [];
  if (q) {
    where.push('(a.nickname_lower LIKE ? OR LOWER(COALESCE(p.public_handle, \'\')) LIKE ? OR LOWER(COALESCE(p.unique_id, \'\')) LIKE ? OR LOWER(COALESCE(a.invite_code_used, \'\')) LIKE ? OR LOWER(COALESCE(ic.code, \'\')) LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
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
      p.battle_stats_json,
      p.backyard_json,
      p.updated_at,
      ic.code AS personal_invite_code,
      ic.used_count AS personal_invite_used,
      ic.max_uses AS personal_invite_max,
      ic.active AS personal_invite_active
    FROM player_accounts a
    LEFT JOIN players p ON p.player_id = a.player_id
    LEFT JOIN invite_codes ic ON ic.owner_player_id = a.player_id
    ${whereSql}
    ORDER BY a.last_login_at DESC, a.created_at DESC
    LIMIT 200
  `;

  const res = await env.DB.prepare(sql).bind(...params).all();
  const rows = res.results || [];
  for (const r of rows) {
    if (Number(r.level || 1) >= PLAYER_INVITE_UNLOCK_LEVEL && !r.personal_invite_code) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidate = genInviteCode();
        try {
          await env.DB.prepare(`
            INSERT INTO invite_codes (
              code, label, max_uses, used_count, active, expires_at, created_at,
              owner_account_id, owner_player_id, owner_room_code
            ) VALUES (?, ?, ?, 0, 1, NULL, ?, ?, ?, ?)
          `).bind(
            candidate,
            'Player: ' + String(r.nickname || 'Hero').slice(0, 40),
            PLAYER_INVITE_MAX_USES,
            now,
            r.player_id,
            r.player_id,
            r.room_code || 'wind-valley'
          ).run();
          r.personal_invite_code = candidate;
          r.personal_invite_used = 0;
          r.personal_invite_max = PLAYER_INVITE_MAX_USES;
          r.personal_invite_active = 1;
          break;
        } catch (err) {
          const msg = String((err && err.message) || err).toLowerCase();
          if (!msg.includes('unique') && !msg.includes('constraint')) break;
          const existingInv = await env.DB.prepare(
            'SELECT code, used_count, max_uses, active FROM invite_codes WHERE owner_player_id = ? LIMIT 1'
          ).bind(r.player_id).first();
          if (existingInv) {
            r.personal_invite_code = existingInv.code;
            r.personal_invite_used = existingInv.used_count;
            r.personal_invite_max = existingInv.max_uses;
            r.personal_invite_active = existingInv.active;
            break;
          }
        }
      }
    }
  }
  const nowEstDayKey = getEstDayKey(now);
  const accounts = rows.map((r) => {
    const q1 = getQuestionById(r.sec_q1);
    const q2 = getQuestionById(r.sec_q2);
    const playerAge = normalizeAge(r.player_age) ?? DEFAULT_AGE;
    const antiAddictionLimitMs = getLimitMsForAge(playerAge);
    const antiAddictionCooldownUntil = Math.max(0, Number(r.anti_addiction_cooldown_until || 0));
    const antiAddictionLocked = antiAddictionCooldownUntil > now;
    const rawOnlineMs = Math.max(0, Number(r.anti_addiction_online_ms || 0));
    const lastActiveAt = Math.max(0, Number(r.anti_addiction_last_active_at || 0));
    const shouldDailyOrCooldownReset = !antiAddictionLocked && lastActiveAt > 0 && (
      (now - lastActiveAt >= COOLDOWN_MS) ||
      getEstDayKey(lastActiveAt) !== nowEstDayKey
    );
    const highestMap = computeHighestMap(r);
    return {
      playerId: r.player_id,
      nickname: r.nickname,
      publicHandle: r.public_handle || '',
      uniqueId: r.unique_id || '',
      roomCode: r.room_code || 'wind-valley',
      status: r.status,
      mustChangePassword: Boolean(r.must_change_password),
      playerAge,
      antiAddictionOnlineMs: (antiAddictionLocked || shouldDailyOrCooldownReset) ? 0 : rawOnlineMs,
      antiAddictionLastActiveAt: lastActiveAt,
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
      personalInviteCode: r.personal_invite_code || '',
      personalInviteUsed: Number(r.personal_invite_used || 0),
      personalInviteMax: r.personal_invite_code ? Number(r.personal_invite_max || PLAYER_INVITE_MAX_USES) : PLAYER_INVITE_MAX_USES,
      personalInviteActive: Boolean(r.personal_invite_code && r.personal_invite_active),
      level: Number(r.level || 1),
      xp: Number(r.xp || 0),
      gold: Number(r.gold || 0),
      clueCount: safeJsonCount(r.clues_json, 'arr'),
      npcCount: safeJsonCount(r.completed_npcs_json, 'obj'),
      beastCount: safeJsonCount(r.defeated_beasts_json, 'obj'),
      highestMapIndex: highestMap.index,
      highestMapOrder: highestMap.order,
      highestMapId: highestMap.id,
      highestMapName: highestMap.name,
      highestMapNameZh: highestMap.nameZh,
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
