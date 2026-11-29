-- 风之河谷 RPG 小型数据库结构（Cloudflare D1 / SQLite）
-- 初始化命令: npx wrangler d1 execute wind_valley_rpg_db --remote --file=cloudflare/schema.sql

CREATE TABLE IF NOT EXISTS players (
  player_id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL DEFAULT '风谷旅人',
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
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS room_presence (
  player_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  nickname TEXT NOT NULL DEFAULT '风谷旅人',
  x REAL NOT NULL DEFAULT 42,
  y REAL NOT NULL DEFAULT 3.65,
  z REAL NOT NULL DEFAULT 18,
  yaw REAL NOT NULL DEFAULT 0,
  last_seen INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_presence_room_seen ON room_presence (room_code, last_seen);

CREATE TABLE IF NOT EXISTS battle_rooms (
  battle_id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL DEFAULT 'wind-valley',
  beast_id TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  host_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  enemies_json TEXT NOT NULL DEFAULT '[]',
  party_json TEXT NOT NULL DEFAULT '[]',
  events_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_battle_rooms_room_status ON battle_rooms (room_code, status, updated_at);
