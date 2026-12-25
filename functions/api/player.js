import {
  DEFAULT_ROOM_CODE,
  STARTER_OWNED_EQUIP,
  ensureRoomsSchema,
  sanitizeRoomCode
} from '../../cloudflare/room-lib.js';
import {
  PLAYER_COOKIE,
  clearCookieHeader,
  isSecureRequest
} from '../../cloudflare/auth-lib.js';
import {
  buildCooldownMessage,
  ensureAntiAddictionSchema,
  evaluateAndAdvanceAntiAddiction,
  normalizeAge,
  normalizeGender
} from '../../cloudflare/anti-addiction-lib.js';
import { ensureBazaarSchema } from './bazaar.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS, ...extraHeaders }
  });
}

function genUniqueId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `EMI-${seg()}-${seg()}`;
}

function genPublicHandle() {
  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  return 'h_' + Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env || !env.DB) {
    return jsonResponse({ error: 'D1 database binding DB is not configured' }, 503);
  }
  const url = new URL(request.url);
  await ensureRoomsSchema(env.DB);
  await ensureAntiAddictionSchema(env.DB);
  await ensureBazaarSchema(env.DB);
  const sessionPlayerId = context.data && context.data.session && context.data.session.playerId;
  const playerId = sessionPlayerId || (url.searchParams.get('id') || '').trim();
  if (!playerId) return jsonResponse({ error: 'Missing player id' }, 400);

  const row = await env.DB.prepare('SELECT * FROM players WHERE player_id = ?').bind(playerId).first();
  if (!row) return jsonResponse({ player: null });

  const battleStats = safeParseJson(row.battle_stats_json, {});
  const sessionAccountId = context.data && context.data.session && context.data.session.accountId;
  if ((battleStats.playerAge === undefined || !normalizeGender(battleStats.playerGender)) && sessionAccountId) {
    try {
      await ensureAntiAddictionSchema(env.DB);
      const accRow = await env.DB.prepare(
        'SELECT player_age, player_gender FROM player_accounts WHERE player_id = ? LIMIT 1'
      ).bind(sessionAccountId).first();
      if (battleStats.playerAge === undefined) {
        const accAge = normalizeAge(accRow && accRow.player_age);
        if (accAge !== null) {
          battleStats.playerAge = accAge;
        }
      }
      if (!normalizeGender(battleStats.playerGender)) {
        const accGender = normalizeGender(accRow && accRow.player_gender);
        if (accGender) {
          battleStats.playerGender = accGender;
          if (!battleStats.avatarId) {
            battleStats.avatarId = accGender === 'boy' ? 'adventure-boy' : 'pastoral-adventurer';
          }
        }
      }
    } catch (_) {}
  }

  return jsonResponse({
    player: {
      playerId: row.player_id,
      uniqueId: row.unique_id || undefined,
      publicHandle: row.public_handle || undefined,
      nickname: row.nickname,
      roomCode: row.room_code,
      level: row.level,
      xp: row.xp,
      hp: row.hp,
      maxHp: row.max_hp,
      mp: row.mp,
      maxMp: row.max_mp,
      gold: row.gold,
      inventory: JSON.parse(row.inventory_json || '{}'),
      clues: JSON.parse(row.clues_json || '[]'),
      completedNpcs: JSON.parse(row.completed_npcs_json || '{}'),
      defeatedBeasts: JSON.parse(row.defeated_beasts_json || '{}'),
      battleStats,
      backyard: JSON.parse(row.backyard_json || '{}'),
      cottage: JSON.parse(row.cottage_json || '{}'),
      updatedAt: row.updated_at
    }
  });
}

function safeParseJson(raw, fallback) {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function asPlainObject(val) {
  return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

const FALLBACK_ITEM_SELL_CAP = 350;

// Half-price sell values (Math.max(1, Math.floor(buyPrice / 2))) matching game/ghibli-rpg-data.js ITEMS.
const ITEM_SELL_PRICES = Object.freeze({
  herb_heal: 10,
  herb_mint: 11,
  herb_bell: 19,
  herb_peach_dew: 29,
  herb_dragon_grass: 41,
  herb_star_sunflower: 56,
  herb_bianhe_tea: 74,
  herb_cyber_cell: 95,
  herb_giza_lotus: 120,
  herb_magma_flower: 150,
  herb_prism_dew: 185,
  herb_cloud_lotus: 230,
  herb_immortal_blossom: 340,
  herb_moonwake: 425,
  herb_emberheart: 525,
  herb_starbreath: 675,
  cyber_core: 140,
  cloud_feather: 32,
  petal_essence: 30,
  drake_scale: 39,
  mars_shard: 44,
  cyber_chip: 49,
  beast_crystal: 23,
  wolf_pelt: 16,
  bear_amber: 45,
  stag_antler: 36,
  rift_core: 117,
  celestial_core: 123,
  sylvan_core: 123,
  pyro_core: 130,
  crystal_core: 160,
  crystal_energy: 320,
  vangogh_brush_relic: 140,
  qingming_jade_relic: 147,
  egypt_cipher_core: 160,
  crystal_prism_core: 46,
  aurora_spark_core: 210,
  dream_shatter_core: 200,
  iron_freedom_core: 200,
  essence_metal: 23,
  essence_wood: 23,
  essence_water: 23,
  essence_fire: 23,
  essence_earth: 23,
  crystal_arcane: 45,
  crystal_star: 90,
  crystal_dragon: 234,
  crystal_celestial: 247,
  crystal_elf: 247,
  crystal_pyro: 247
});

function computeSoldGoldAllowance({
  prevInv,
  nextInv,
  prevOwnedEquip,
  nextOwnedEquip,
  prevSpareEquips,
  nextSpareEquips,
  prevBackyard,
  nextBackyard,
  prevCottage,
  nextCottage
}) {
  let allowance = 0;

  const pInv = asPlainObject(prevInv);
  const nInv = asPlainObject(nextInv);
  for (const [itemId, prevRaw] of Object.entries(pInv)) {
    const prevQty = Math.max(0, Math.floor(Number(prevRaw) || 0));
    const nextQty = Math.max(0, Math.floor(Number(nInv[itemId]) || 0));
    if (prevQty > nextQty) {
      const unitPrice = Object.prototype.hasOwnProperty.call(ITEM_SELL_PRICES, itemId)
        ? ITEM_SELL_PRICES[itemId]
        : FALLBACK_ITEM_SELL_CAP;
      allowance += (prevQty - nextQty) * unitPrice;
    }
  }

  const nextEqSet = new Set(Array.isArray(nextOwnedEquip) ? nextOwnedEquip : []);
  let removedEquip = 0;
  for (const eqId of (prevOwnedEquip instanceof Set ? prevOwnedEquip : [])) {
    if (!nextEqSet.has(eqId)) removedEquip += 1;
  }
  allowance += removedEquip * 200;

  const pSpares = asPlainObject(prevSpareEquips);
  const nSpares = asPlainObject(nextSpareEquips);
  let removedSpares = 0;
  for (const [eqId, prevCntRaw] of Object.entries(pSpares)) {
    const prevCnt = Math.max(0, Math.floor(Number(prevCntRaw) || 0));
    const nextCnt = Math.max(0, Math.floor(Number(nSpares[eqId]) || 0));
    if (prevCnt > nextCnt) removedSpares += (prevCnt - nextCnt);
  }
  allowance += removedSpares * 600;

  const pRods = Array.isArray(prevBackyard && prevBackyard.ownedRods) ? prevBackyard.ownedRods : [];
  const nRods = new Set(Array.isArray(nextBackyard && nextBackyard.ownedRods) ? nextBackyard.ownedRods : []);
  let removedRods = 0;
  for (const rodId of pRods) {
    if (!nRods.has(rodId)) removedRods += 1;
  }
  allowance += removedRods * 3500;

  const pDecor = asPlainObject(prevCottage && prevCottage.ownedDecorCounts);
  const nDecor = asPlainObject(nextCottage && nextCottage.ownedDecorCounts);
  let removedDecor = 0;
  for (const [decorId, prevCntRaw] of Object.entries(pDecor)) {
    const prevCnt = Math.max(0, Math.floor(Number(prevCntRaw) || 0));
    const nextCnt = Math.max(0, Math.floor(Number(nDecor[decorId]) || 0));
    if (prevCnt > nextCnt) removedDecor += (prevCnt - nextCnt);
  }
  allowance += removedDecor * 400;

  return allowance;
}

function validateInventory(nextInvRaw, prevInvRaw, isNew) {
  if (nextInvRaw !== undefined && nextInvRaw !== null && (typeof nextInvRaw !== 'object' || Array.isArray(nextInvRaw))) {
    return 'Invalid inventory shape';
  }
  const nextInv = asPlainObject(nextInvRaw);
  const prevInv = asPlainObject(prevInvRaw);
  let totalCount = 0;
  let positiveDeltaSum = 0;

  for (const [k, v] of Object.entries(nextInv)) {
    const qty = Number(v);
    if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty < 0 || qty > 999) {
      return `Invalid item quantity for ${k}`;
    }
    totalCount += qty;
    const prevQty = Math.max(0, Math.floor(Number(prevInv[k]) || 0));
    if (isNew && qty > 20) return `Starter item quantity too large for ${k}`;
    if (qty > prevQty) positiveDeltaSum += (qty - prevQty);
  }

  if (isNew && totalCount > 25) return 'Starter inventory count exceeds limit';
  if (!isNew && positiveDeltaSum > 100) return 'Single sync item gain exceeds limit';
  return null;
}

function validateAndSanitizePlayerWrite(body, existing, now, bazaarCtx = {}) {
  const levelRaw = body.level === undefined ? 1 : Number(body.level);
  const xpRaw = body.xp === undefined ? 0 : Number(body.xp);
  const goldRaw = body.gold === undefined ? 0 : Number(body.gold);

  if (!Number.isFinite(levelRaw) || !Number.isInteger(levelRaw) || levelRaw < 1 || levelRaw > 150) {
    return { error: 'Invalid player level' };
  }
  if (!Number.isFinite(xpRaw) || xpRaw < 0) {
    return { error: 'Invalid player xp' };
  }
  if (!Number.isFinite(goldRaw) || goldRaw < 0 || goldRaw > 2000000) {
    return { error: 'Invalid player gold' };
  }

  const level = levelRaw;
  const xp = Math.floor(xpRaw);
  const gold = Math.floor(goldRaw);
  const maxHp = 100 + (level - 1) * 15;
  const maxMp = 60 + (level - 1) * 10;

  const hpRaw = body.hp === undefined ? maxHp : Number(body.hp);
  const mpRaw = body.mp === undefined ? maxMp : Number(body.mp);
  const hp = Number.isFinite(hpRaw) ? Math.max(0, Math.min(maxHp + 4500, Math.round(hpRaw))) : maxHp;
  const mp = Number.isFinite(mpRaw) ? Math.max(0, Math.min(maxMp + 2500, Math.round(mpRaw))) : maxMp;

  const inventory = asPlainObject(body.inventory);
  const clues = Array.isArray(body.clues) ? body.clues : [];
  const completedNpcs = asPlainObject(body.completedNpcs);
  const defeatedBeasts = asPlainObject(body.defeatedBeasts);
  const battleStats = asPlainObject(body.battleStats);
  const backyard = asPlainObject(body.backyard);
  const cottage = asPlainObject(body.cottage);

  const ownedEquip = Array.isArray(battleStats.ownedEquip) ? battleStats.ownedEquip : [];
  const bossClears = asPlainObject(battleStats.bossClears);
  const equipRefines = asPlainObject(battleStats.equipRefines);
  const skillLevels = asPlainObject(battleStats.skillLevels);

  if (!existing) {
    if (level > 5) return { error: 'Starter level exceeds limit' };
    if (xp > level * 80 + 500) return { error: 'Starter xp exceeds limit' };
    if (gold > 600) return { error: 'Starter gold exceeds limit' };
    const invErr = validateInventory(body.inventory, {}, true);
    if (invErr) return { error: invErr };
    if (ownedEquip.length > 10) return { error: 'Starter equipment count exceeds limit' };
    if (Object.keys(bossClears).length > 0) return { error: 'Starter boss clears not allowed' };
    return { level, xp, hp, maxHp, mp, maxMp, gold, inventory, clues, completedNpcs, defeatedBeasts, battleStats, backyard, cottage };
  }

  const prevLevel = Math.max(1, Number(existing.level) || 1);
  const prevXp = Math.max(0, Number(existing.xp) || 0);
  const prevGold = Math.max(0, Number(existing.gold) || 0);
  const prevUpdatedAt = Number(existing.updated_at) || 0;
  const prevInv = safeParseJson(existing.inventory_json, {});
  const prevClues = safeParseJson(existing.clues_json, []);
  const prevCompletedNpcs = safeParseJson(existing.completed_npcs_json, {});
  const prevStats = safeParseJson(existing.battle_stats_json, {});
  const prevOwnedEquip = new Set(
    Array.isArray(prevStats.ownedEquip) ? prevStats.ownedEquip : STARTER_OWNED_EQUIP
  );
  const prevBossClears = asPlainObject(prevStats.bossClears);
  const prevRefines = asPlainObject(prevStats.equipRefines);
  const prevSkills = asPlainObject(prevStats.skillLevels);
  const prevBackyard = safeParseJson(existing.backyard_json, {});
  const prevCottage = safeParseJson(existing.cottage_json, {});

  const claimedBonus = Math.max(0, Number(bazaarCtx && bazaarCtx.bazaarClaimedGold) || 0);
  const boughtRefines = asPlainObject(bazaarCtx && bazaarCtx.bazaarBoughtRefines);
  const soldAllowance = computeSoldGoldAllowance({
    prevInv,
    nextInv: inventory,
    prevOwnedEquip,
    nextOwnedEquip: ownedEquip,
    prevSpareEquips: prevStats.spareEquipCounts,
    nextSpareEquips: battleStats.spareEquipCounts,
    prevBackyard,
    nextBackyard: backyard,
    prevCottage,
    nextCottage: cottage
  });

  const hasFreshBossClear = Object.entries(bossClears).some(([bossId, rec]) => {
    if (!rec || typeof rec !== 'object') return false;
    const prevRec = prevBossClears[bossId];
    const nextCount = Math.max(0, Math.floor(Number(rec.count) || 0));
    const prevCount = Math.max(0, Math.floor(Number(prevRec && prevRec.count) || 0));
    const nextClearedAt = Number(rec.lastClearedAt) || 0;
    const prevClearedAt = Number(prevRec && prevRec.lastClearedAt) || 0;
    const tsSane = nextClearedAt > 0 && nextClearedAt >= (now - 60 * 60 * 1000) && nextClearedAt <= (now + 10 * 60 * 1000);
    return (nextCount > prevCount) || (tsSane && nextClearedAt > prevClearedAt);
  });
  const maxLevelDelta = hasFreshBossClear ? 12 : 5;
  const burstLevelLimit = hasFreshBossClear ? 12 : 2;
  const burstGoldLimit = (hasFreshBossClear ? 2200 : 1800) + claimedBonus + soldAllowance;

  if (level < prevLevel || (level - prevLevel) > maxLevelDelta) {
    return { error: 'Level delta exceeds limit' };
  }
  if (xp >= level * 80 + 1000) {
    return { error: 'XP exceeds current level cap' };
  }
  if (level === prevLevel && (xp - prevXp) > 22000) {
    return { error: 'Single sync XP gain exceeds limit' };
  }
  if ((gold - prevGold) > (4500 + claimedBonus + soldAllowance)) {
    return { error: 'Single sync gold gain exceeds limit' };
  }
  if ((now - prevUpdatedAt) < 1500 && ((gold - prevGold) > burstGoldLimit || (level - prevLevel) > burstLevelLimit)) {
    return { error: 'Burst state change rejected' };
  }

  const invErr = validateInventory(body.inventory, prevInv, false);
  if (invErr) return { error: invErr };

  let addedEquip = 0;
  for (const eqId of ownedEquip) {
    if (!prevOwnedEquip.has(eqId)) addedEquip += 1;
  }
  if (addedEquip > 6) return { error: 'Equipment gain delta exceeds limit' };

  for (const [bossId, rec] of Object.entries(bossClears)) {
    const nextCount = Math.max(0, Math.floor(Number(rec && rec.count) || 0));
    const prevCount = Math.max(0, Math.floor(Number(prevBossClears[bossId] && prevBossClears[bossId].count) || 0));
    if ((nextCount - prevCount) > 2) return { error: `Boss clear delta exceeds limit for ${bossId}` };
  }

  let addedNpcs = 0;
  for (const npcId of Object.keys(completedNpcs)) {
    if (!Object.prototype.hasOwnProperty.call(prevCompletedNpcs, npcId)) addedNpcs += 1;
  }
  if (addedNpcs > 4) return { error: 'Completed NPC delta exceeds limit' };

  const prevClueIds = new Set(Array.isArray(prevClues) ? prevClues.map((c) => c && c.id).filter(Boolean) : []);
  let addedClues = 0;
  for (const c of clues) {
    const cid = c && c.id;
    if (!cid || !prevClueIds.has(cid)) addedClues += 1;
  }
  if (addedClues > 4) return { error: 'Clue delta exceeds limit' };

  for (const [eqId, refObj] of Object.entries(equipRefines)) {
    const lv = Number(refObj && typeof refObj === 'object' ? refObj.level : refObj);
    if (!Number.isFinite(lv) || !Number.isInteger(lv) || lv < 0 || lv > 20) {
      return { error: `Invalid refine level for ${eqId}` };
    }
    const prevObj = prevRefines[eqId];
    const prevLv = Math.max(0, Math.floor(Number(prevObj && typeof prevObj === 'object' ? prevObj.level : prevObj) || 0));
    const boughtLv = Math.max(0, Math.floor(Number(boughtRefines[eqId]) || 0));
    if (lv > Math.max(prevLv + 3, boughtLv)) return { error: `Refine delta exceeds limit for ${eqId}` };
  }

  for (const [skId, skVal] of Object.entries(skillLevels)) {
    const lv = Number(skVal);
    if (!Number.isFinite(lv) || !Number.isInteger(lv) || lv < 0 || lv > 20) {
      return { error: `Invalid skill level for ${skId}` };
    }
    const prevLv = Math.max(1, Math.floor(Number(prevSkills[skId]) || 1));
    if ((lv - prevLv) > 6) return { error: `Skill level delta exceeds limit for ${skId}` };
  }

  return { level, xp, hp, maxHp, mp, maxMp, gold, inventory, clues, completedNpcs, defeatedBeasts, battleStats, backyard, cottage };
}

function mergeServerBackyardSteals(incomingBackyard, existingRow) {
  const out = asPlainObject(incomingBackyard);
  if (!existingRow) return out;

  const rawServerBy = safeParseJson(existingRow.backyard_json, {});
  const hasTopSlots = (Array.isArray(rawServerBy.crystalSlots) && rawServerBy.crystalSlots.some(Boolean))
    || (Array.isArray(rawServerBy.herbSlots) && rawServerBy.herbSlots.some(Boolean));
  const serverBs = safeParseJson(existingRow.battle_stats_json, {});
  const serverBy = hasTopSlots
    ? rawServerBy
    : (serverBs && serverBs.backyard && typeof serverBs.backyard === 'object' ? serverBs.backyard : rawServerBy);

  for (const slotsKey of ['crystalSlots', 'herbSlots']) {
    const incSlots = Array.isArray(out[slotsKey]) ? out[slotsKey] : null;
    const srvSlots = Array.isArray(serverBy[slotsKey]) ? serverBy[slotsKey] : null;
    if (!incSlots || !srvSlots) continue;

    const mergedSlots = incSlots.slice();
    for (let i = 0; i < Math.min(5, mergedSlots.length, srvSlots.length); i++) {
      const inc = mergedSlots[i];
      const srv = srvSlots[i];
      if (!inc || typeof inc !== 'object' || !srv || typeof srv !== 'object') continue;
      const incPlantedAt = Number(inc.plantedAt) || 0;
      const srvPlantedAt = Number(srv.plantedAt) || 0;
      if (incPlantedAt <= 0 || incPlantedAt !== srvPlantedAt) continue;
      if (!inc.cropId || inc.cropId !== srv.cropId) continue;

      const srvStolen = Math.max(0, Math.floor(Number(srv.stolenCount) || 0));
      const incStolen = Math.max(0, Math.floor(Number(inc.stolenCount) || 0));
      const nextStolen = Math.max(srvStolen, incStolen);
      if (nextStolen === incStolen && srvStolen === 0) continue;

      const srvBy = Array.isArray(srv.stolenBy) ? srv.stolenBy.map((x) => String(x || '').trim()).filter(Boolean) : [];
      const incBy = Array.isArray(inc.stolenBy) ? inc.stolenBy.map((x) => String(x || '').trim()).filter(Boolean) : [];
      let nextBy;
      if (srvBy.length >= incBy.length) {
        nextBy = srvBy.slice(0, 10);
      } else {
        const seen = new Set(incBy);
        nextBy = incBy.slice(0, 10);
        for (const name of srvBy) {
          if (nextBy.length >= 10) break;
          if (!seen.has(name)) {
            seen.add(name);
            nextBy.push(name);
          }
        }
      }
      mergedSlots[i] = { ...inc, stolenCount: nextStolen, stolenBy: nextBy };
    }
    out[slotsKey] = mergedSlots;
  }

  return out;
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

  await ensureRoomsSchema(env.DB);
  await ensureAntiAddictionSchema(env.DB);
  await ensureBazaarSchema(env.DB);
  const session = context.data && context.data.session;
  const sessionPlayerId = session && session.playerId;
  const playerId = sessionPlayerId || String(body.playerId || '').trim().slice(0, 64);
  if (!playerId) return jsonResponse({ error: 'Missing playerId' }, 400);
  const accountId = (session && session.accountId) || playerId;

  const roomCode = (session && session.roomCode) || sanitizeRoomCode(body.roomCode) || DEFAULT_ROOM_CODE;
  const now = Date.now();

  const existing = await env.DB.prepare(
    'SELECT * FROM players WHERE player_id = ?'
  ).bind(playerId).first();

  const rawNickname = body.nickname !== undefined && body.nickname !== null
    ? String(body.nickname).replace(/[\x00-\x1f]/g, '').trim()
    : '';
  let nickname = '';
  if (existing && (!rawNickname || rawNickname === String(existing.nickname || ''))) {
    nickname = String(existing.nickname || 'WindTraveler');
  } else {
    if (!/^[A-Za-z0-9]{2,16}$/.test(rawNickname)) {
      return jsonResponse({
        ok: false,
        error: 'INVALID_NICKNAME',
        message: '昵称只能包含英文字母和数字（2-16位），不允许特殊符号或其他文字 / Nickname must be 2-16 letters and numbers only (no symbols or other characters).'
      }, 400);
    }
    nickname = rawNickname;
  }
  const nicknameLower = nickname.toLowerCase();

  // Enforce nickname uniqueness within room & globally across accounts
  const dup = await env.DB.prepare(
    'SELECT player_id FROM players WHERE room_code = ? AND nickname_lower = ? AND player_id != ? LIMIT 1'
  ).bind(roomCode, nicknameLower, playerId).first();
  const dupAcc = await env.DB.prepare(
    'SELECT player_id FROM player_accounts WHERE nickname_lower = ? AND player_id != ? LIMIT 1'
  ).bind(nicknameLower, accountId).first();
  if (dup || dupAcc) {
    return jsonResponse({ ok: false, error: 'NICKNAME_TAKEN', message: '这个昵称已被其他玩家使用，请换一个！' }, 409);
  }

  let bazaarClaimedGold = 0;
  const bazaarBoughtRefines = {};
  if (existing) {
    const recentCutoff = now - 10 * 60 * 1000;
    try {
      const claimRow = await env.DB.prepare(
        "SELECT COALESCE(SUM(ask_price), 0) AS totalClaimed FROM bazaar_listings WHERE seller_player_id = ? AND status = 'claimed' AND claimed_at >= ?"
      ).bind(playerId, recentCutoff).first();
      bazaarClaimedGold = Math.max(0, Number(claimRow && claimRow.totalClaimed) || 0);
    } catch (_) {}
    try {
      const invClaimRow = await env.DB.prepare(
        'SELECT COALESCE(SUM(reward_gold), 0) AS totalClaimed FROM player_invite_referrals WHERE inviter_player_id = ? AND inviter_claimed_at >= ?'
      ).bind(playerId, recentCutoff).first();
      bazaarClaimedGold += Math.max(0, Number(invClaimRow && invClaimRow.totalClaimed) || 0);
    } catch (_) {}
    try {
      const boughtRes = await env.DB.prepare(
        "SELECT item_id, refine_json FROM bazaar_listings WHERE buyer_player_id = ? AND status = 'sold' AND sold_at >= ? AND kind = 'equip'"
      ).bind(playerId, recentCutoff).all();
      for (const r of (boughtRes && boughtRes.results) || []) {
        if (!r || !r.item_id) continue;
        const parsedRef = safeParseJson(r.refine_json, {});
        const refLv = Math.max(0, Math.floor(Number(parsedRef.level) || 0));
        bazaarBoughtRefines[r.item_id] = Math.max(bazaarBoughtRefines[r.item_id] || 0, refLv);
      }
    } catch (_) {}
  }

  const checked = validateAndSanitizePlayerWrite(body, existing, now, { bazaarClaimedGold, bazaarBoughtRefines });
  if (checked.error) {
    return jsonResponse({ ok: false, error: 'INVALID_STATE_DELTA', reason: checked.error }, 422);
  }

  if (existing) {
    checked.backyard = mergeServerBackyardSteals(checked.backyard, existing);
    if (checked.battleStats && checked.battleStats.backyard && typeof checked.battleStats.backyard === 'object') {
      checked.battleStats.backyard = checked.backyard;
    }
  }

  const prevStats = existing ? safeParseJson(existing.battle_stats_json, {}) : {};
  let accGenderRow = null;
  try {
    accGenderRow = await env.DB.prepare(
      'SELECT player_gender FROM player_accounts WHERE player_id = ? LIMIT 1'
    ).bind(accountId).first();
  } catch (_) {}
  const lockedGender = normalizeGender(accGenderRow && accGenderRow.player_gender) || normalizeGender(prevStats && prevStats.playerGender);
  if (lockedGender) {
    checked.battleStats.playerGender = lockedGender;
  } else {
    const incomingGender = normalizeGender(checked.battleStats.playerGender);
    if (incomingGender) {
      checked.battleStats.playerGender = incomingGender;
      await env.DB.prepare(
        "UPDATE player_accounts SET player_gender = ? WHERE player_id = ? AND (player_gender IS NULL OR player_gender = '')"
      ).bind(incomingGender, accountId).run().catch(() => {});
    }
  }

  const uniqueId = (existing && existing.unique_id) || String(body.uniqueId || genUniqueId()).toUpperCase().slice(0, 24);
  const publicHandle = (existing && existing.public_handle) || String(body.publicHandle || genPublicHandle()).slice(0, 24);

  await env.DB.prepare(`
    INSERT INTO players (
      player_id, unique_id, public_handle, nickname, nickname_lower, room_code, level, xp, hp, max_hp, mp, max_mp, gold,
      inventory_json, clues_json, completed_npcs_json, defeated_beasts_json, battle_stats_json, backyard_json, cottage_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(player_id) DO UPDATE SET
      unique_id = COALESCE(players.unique_id, excluded.unique_id),
      public_handle = COALESCE(players.public_handle, excluded.public_handle),
      nickname = excluded.nickname,
      nickname_lower = excluded.nickname_lower,
      room_code = excluded.room_code,
      level = excluded.level,
      xp = excluded.xp,
      hp = excluded.hp,
      max_hp = excluded.max_hp,
      mp = excluded.mp,
      max_mp = excluded.max_mp,
      gold = excluded.gold,
      inventory_json = excluded.inventory_json,
      clues_json = excluded.clues_json,
      completed_npcs_json = excluded.completed_npcs_json,
      defeated_beasts_json = excluded.defeated_beasts_json,
      battle_stats_json = excluded.battle_stats_json,
      backyard_json = excluded.backyard_json,
      cottage_json = excluded.cottage_json,
      updated_at = excluded.updated_at
  `).bind(
    playerId,
    uniqueId,
    publicHandle,
    nickname,
    nicknameLower,
    roomCode,
    checked.level,
    checked.xp,
    checked.hp,
    checked.maxHp,
    checked.mp,
    checked.maxMp,
    checked.gold,
    JSON.stringify(checked.inventory),
    JSON.stringify(checked.clues),
    JSON.stringify(checked.completedNpcs),
    JSON.stringify(checked.defeatedBeasts),
    JSON.stringify(checked.battleStats),
    JSON.stringify(checked.backyard),
    JSON.stringify(checked.cottage),
    now
  ).run();

  await env.DB.prepare(
    'UPDATE player_accounts SET nickname = ?, nickname_lower = ? WHERE player_id = ?'
  ).bind(nickname, nicknameLower, accountId).run();

  await env.DB.prepare(
    'UPDATE players SET nickname = ?, nickname_lower = ? WHERE player_id = ? OR player_id IN (SELECT player_id FROM account_room_profiles WHERE account_id = ?)'
  ).bind(nickname, nicknameLower, accountId, accountId).run().catch(() => {});

  let antiAddiction = null;
  if (session && session.accountId) {
    const nextAge = normalizeAge(
      checked.battleStats.playerAge !== undefined ? checked.battleStats.playerAge : body.playerAge
    );
    antiAddiction = await evaluateAndAdvanceAntiAddiction(env.DB, accountId, {
      mode: nextAge !== null ? 'age_update' : 'heartbeat',
      newAge: nextAge !== null ? nextAge : undefined,
      forcePersist: nextAge !== null,
      now
    });
    if (antiAddiction && antiAddiction.blocked) {
      return jsonResponse(
        {
          ok: false,
          error: 'ANTI_ADDICTION_COOLDOWN',
          cooldownUntil: antiAddiction.cooldownUntil,
          remainingCooldownMs: antiAddiction.remainingCooldownMs,
          antiAddiction,
          message: buildCooldownMessage(antiAddiction.remainingCooldownMs)
        },
        403,
        {
          'Set-Cookie': clearCookieHeader(PLAYER_COOKIE, {
            secure: isSecureRequest(request),
            sameSite: 'Lax'
          })
        }
      );
    }
  }

  return jsonResponse({
    ok: true,
    uniqueId,
    publicHandle,
    roomCode,
    updatedAt: now,
    ...(antiAddiction ? { antiAddiction } : {})
  });
}

export { ITEM_SELL_PRICES, computeSoldGoldAllowance, mergeServerBackyardSteals, validateAndSanitizePlayerWrite };
