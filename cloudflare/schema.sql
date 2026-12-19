-- 风之河谷 RPG 小型数据库结构（Cloudflare D1 / SQLite）
-- 初始化命令: npx wrangler d1 execute wind_valley_rpg_db --remote --file=cloudflare/schema.sql

CREATE TABLE IF NOT EXISTS players (
  player_id TEXT PRIMARY KEY,
  unique_id TEXT,
  public_handle TEXT,
  nickname TEXT NOT NULL DEFAULT '风谷旅人',
  nickname_lower TEXT,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  level INTEGER NOT NULL DEFAULT 1,
  xp INTEGER NOT NULL DEFAULT 0,
  hp INTEGER NOT NULL DEFAULT 100,
  max_hp INTEGER NOT NULL DEFAULT 100,
  mp INTEGER NOT NULL DEFAULT 60,
  max_mp INTEGER NOT NULL DEFAULT 60,
  gold INTEGER NOT NULL DEFAULT 20,
  inventory_json TEXT NOT NULL DEFAULT '{}',
  clues_json TEXT NOT NULL DEFAULT '[]',
  completed_npcs_json TEXT NOT NULL DEFAULT '{}',
  defeated_beasts_json TEXT NOT NULL DEFAULT '{}',
  battle_stats_json TEXT NOT NULL DEFAULT '{}',
  backyard_json TEXT NOT NULL DEFAULT '{}',
  cottage_json TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_players_unique_id ON players (unique_id) WHERE unique_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_players_public_handle ON players (public_handle) WHERE public_handle IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_players_room_nickname_lower ON players (room_code, nickname_lower) WHERE nickname_lower IS NOT NULL;

CREATE TABLE IF NOT EXISTS room_presence (
  player_id TEXT PRIMARY KEY,
  public_handle TEXT,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  world_id TEXT NOT NULL DEFAULT 'ghibli-valley',
  nickname TEXT NOT NULL DEFAULT '风谷旅人',
  x REAL NOT NULL DEFAULT 42,
  y REAL NOT NULL DEFAULT 3.65,
  z REAL NOT NULL DEFAULT 18,
  yaw REAL NOT NULL DEFAULT 0,
  avatar_id TEXT NOT NULL DEFAULT 'casual-girl',
  equipped_json TEXT NOT NULL DEFAULT '{}',
  is_flying INTEGER NOT NULL DEFAULT 0,
  last_seen INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_presence_room_seen ON room_presence (room_code, last_seen);
CREATE INDEX IF NOT EXISTS idx_presence_room_world_seen ON room_presence (room_code, world_id, last_seen);

CREATE TABLE IF NOT EXISTS battle_rooms (
  battle_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  beast_id TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  world_id TEXT NOT NULL DEFAULT 'ghibli-valley',
  battle_page TEXT NOT NULL DEFAULT 'battles/battle-ghibli.html',
  is_boss INTEGER NOT NULL DEFAULT 0,
  host_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  enemies_json TEXT NOT NULL DEFAULT '[]',
  party_json TEXT NOT NULL DEFAULT '[]',
  events_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_battle_rooms_room_status ON battle_rooms (room_code, status, updated_at);
CREATE INDEX IF NOT EXISTS idx_battle_rooms_room_world ON battle_rooms (room_code, world_id, status, updated_at);

-- 好友组队打 Boss 实时直邀记录（仅限同区互为好友，绝不存储或暴露 unique_id）
CREATE TABLE IF NOT EXISTS battle_invites (
  invite_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  battle_id TEXT NOT NULL,
  beast_id TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  world_id TEXT NOT NULL DEFAULT 'ghibli-valley',
  battle_page TEXT NOT NULL DEFAULT 'battles/battle-ghibli.html',
  return_page TEXT NOT NULL DEFAULT 'ghibli-valley.html',
  host_player_id TEXT NOT NULL,
  host_handle TEXT NOT NULL,
  host_nickname TEXT NOT NULL,
  host_level INTEGER NOT NULL DEFAULT 1,
  target_player_id TEXT NOT NULL,
  target_handle TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  responded_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_battle_invites_target ON battle_invites (target_player_id, status, expires_at DESC);
CREATE INDEX IF NOT EXISTS idx_battle_invites_battle ON battle_invites (battle_id, target_player_id);

-- 好友关系（仅联表读取 public_handle 与 nickname，严禁对外暴露 unique_id）
CREATE TABLE IF NOT EXISTS friendships (
  owner_player_id TEXT NOT NULL,
  friend_player_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (owner_player_id, friend_player_id)
);

-- 糖果巧克力互通集市挂牌表（支持装备与渔具）
CREATE TABLE IF NOT EXISTS bazaar_listings (
  listing_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  seller_player_id TEXT NOT NULL,
  seller_handle TEXT NOT NULL,
  seller_nickname TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'equip',
  item_id TEXT NOT NULL,
  refine_json TEXT NOT NULL DEFAULT '{}',
  market_price INTEGER NOT NULL,
  discount_pct INTEGER NOT NULL,
  ask_price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  buyer_player_id TEXT,
  buyer_nickname TEXT,
  created_at INTEGER NOT NULL,
  sold_at INTEGER,
  claimed_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_bazaar_status_created ON bazaar_listings (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bazaar_room_status_created ON bazaar_listings (room_code, status, created_at DESC);

-- 小屋点赞记录（每人每日对同一好友限赞 1 次）
CREATE TABLE IF NOT EXISTS cottage_likes (
  target_handle TEXT NOT NULL,
  liker_handle TEXT NOT NULL,
  day_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (target_handle, liker_handle, day_key)
);

-- 好友后花园串门采摘记录（每块晶石地与药地每天可串门采摘 1 次，仅记录 public_handle，绝不存储或暴露 unique_id）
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
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_steal_daily_plot ON backyard_steals (thief_handle, owner_handle, zone, slot_idx, day_key);
CREATE INDEX IF NOT EXISTS idx_steal_owner_slot ON backyard_steals (owner_handle, zone, slot_idx, planted_at);

-- 小屋留言板（互为好友可见，非好友之间彼此隐藏，绝不暴露 unique_id；支持在原留言框内嵌套回复）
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
);

CREATE INDEX IF NOT EXISTS idx_cottage_msg_target ON cottage_messages (target_handle, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cottage_msg_parent ON cottage_messages (target_handle, parent_id, created_at ASC);

-- 玩家登录账号与安全找回表（独立于 players 表，严禁通过 /api/player 暴露任何密码或密保哈希）
CREATE TABLE IF NOT EXISTS player_accounts (
  player_id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL,
  nickname_lower TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  must_change_password INTEGER NOT NULL DEFAULT 0,
  sec_q1 TEXT NOT NULL,
  sec_a1_hash TEXT NOT NULL,
  sec_q2 TEXT NOT NULL,
  sec_a2_hash TEXT NOT NULL,
  failed_recovery_count INTEGER NOT NULL DEFAULT 0,
  recovery_locked_until INTEGER NOT NULL DEFAULT 0,
  invite_code_used TEXT,
  player_age INTEGER,
  anti_addiction_online_ms INTEGER NOT NULL DEFAULT 0,
  anti_addiction_last_active_at INTEGER NOT NULL DEFAULT 0,
  anti_addiction_cooldown_until INTEGER NOT NULL DEFAULT 0,
  anti_addiction_cycle_id INTEGER NOT NULL DEFAULT 0,
  active_session_id TEXT,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_player_accounts_nick ON player_accounts (nickname_lower);
CREATE INDEX IF NOT EXISTS idx_player_accounts_status ON player_accounts (status);

-- 邀请码表（由管理员后台生成，或玩家达到 Lv.15 并击败第一地图大 Boss 后自动生成个人邀请码）
CREATE TABLE IF NOT EXISTS invite_codes (
  code TEXT PRIMARY KEY,
  label TEXT NOT NULL DEFAULT '',
  max_uses INTEGER NOT NULL DEFAULT 1,
  used_count INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  expires_at INTEGER,
  created_at INTEGER NOT NULL,
  owner_account_id TEXT NOT NULL DEFAULT '',
  owner_player_id TEXT NOT NULL DEFAULT '',
  owner_room_code TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_invite_codes_active ON invite_codes (active, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invite_codes_owner_player ON invite_codes (owner_player_id);

-- 玩家个人邀请码使用与奖励记录表（绝不存储或暴露 unique_id）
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
);

CREATE INDEX IF NOT EXISTS idx_pir_inviter ON player_invite_referrals (inviter_player_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pir_inviter_unclaimed ON player_invite_referrals (inviter_player_id, inviter_claimed_at);

-- 管理员开启的游戏房间/区服表（默认仅 wind-valley，开启新房间相当于新服）
CREATE TABLE IF NOT EXISTS rooms (
  room_code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  is_default INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO rooms (room_code, name, description, active, is_default, created_at)
VALUES ('wind-valley', 'Wind Valley · Main Server', 'Default main adventure server', 1, 1, 0);

-- 账号在不同房间/区服的独立角色映射（一个账号在不同房间拥有独立存档，从零开始）
CREATE TABLE IF NOT EXISTS account_room_profiles (
  account_id TEXT NOT NULL,
  room_code TEXT NOT NULL,
  player_id TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (account_id, room_code)
);

CREATE INDEX IF NOT EXISTS idx_account_room_profiles_acc ON account_room_profiles (account_id);

-- 好友验证申请表（双向同意后才写入 friendships，绝不对外暴露 unique_id）
CREATE TABLE IF NOT EXISTS friend_requests (
  request_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  from_player_id TEXT NOT NULL,
  to_player_id TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_fr_to_status ON friend_requests (to_player_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fr_from_status ON friend_requests (from_player_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fr_pair ON friend_requests (from_player_id, to_player_id, status);

-- 好友群组表（上限 20 人，仅限邀请互为好友，绝不暴露 unique_id）
CREATE TABLE IF NOT EXISTS chat_groups (
  group_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  name TEXT NOT NULL,
  owner_player_id TEXT NOT NULL,
  max_members INTEGER NOT NULL DEFAULT 20,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_groups_room ON chat_groups (room_code, updated_at DESC);

CREATE TABLE IF NOT EXISTS chat_group_members (
  group_id TEXT NOT NULL,
  player_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  invited_by TEXT NOT NULL DEFAULT '',
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (group_id, player_id)
);

CREATE INDEX IF NOT EXISTS idx_cgm_player ON chat_group_members (player_id, joined_at DESC);

-- 好友私聊与群聊消息表（保留 90 天，超过自动删除；绝不存储或暴露 unique_id）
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
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_msg_channel ON chat_messages (channel_key, message_id DESC);
CREATE INDEX IF NOT EXISTS idx_chat_msg_room_time ON chat_messages (room_code, sender_player_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_msg_created_at ON chat_messages (created_at);

CREATE TABLE IF NOT EXISTS chat_reads (
  player_id TEXT NOT NULL,
  channel_key TEXT NOT NULL,
  last_read_msg_id INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (player_id, channel_key)
);

-- 聊天在线心跳表（用于好友/群成员实时在线状态判断）
CREATE TABLE IF NOT EXISTS chat_presence (
  player_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  last_seen INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_presence_room_seen ON chat_presence (room_code, last_seen);

-- 群友拉好友入群待群主审批表（绝不暴露 unique_id）
CREATE TABLE IF NOT EXISTS chat_group_invite_requests (
  request_id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  inviter_player_id TEXT NOT NULL,
  invitee_player_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cgir_group_status ON chat_group_invite_requests (group_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cgir_pair ON chat_group_invite_requests (group_id, invitee_player_id, status);
