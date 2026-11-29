# Cloudflare 部署指南（Pages + D1 小型数据库 + 小范围熟人联机）

本目录已经内置完整的 Cloudflare Pages 前后端骨架：
- 静态世界与战斗页面：`index.html`、`ghibli-valley.html`、`battle-ghibli.html`、`backpack.html`、`game/*.js`、`skills/*.js`
- 后端 API（Pages Functions）：
  - `functions/api/player.js`：玩家档案、背包物品、线索与任务进度同步（存入 Cloudflare D1）
  - `functions/api/presence.js`：小范围熟人房间实时坐标同步与当前房间的组队 Boss 战广播（同一房间号的朋友会出现在风之河谷中）
  - `functions/api/battle.js`：多人联机实时组队打 Boss 房间状态与共享伤害同步（`battle_rooms` 表）
- 数据库建表语句：`cloudflare/schema.sql`

---

## 三步上线 Cloudflare

> 前置条件：已安装 Node.js，并拥有免费 Cloudflare 账号。

### 第一步：登录并创建免费 D1 小型数据库
在项目根目录运行：
```bash
npx wrangler login
npx wrangler d1 create wind_valley_rpg_db
```
控制台会输出一段配置，把其中的 `database_id` 复制并填入 [`wrangler.toml`](./wrangler.toml) 的 `database_id = "..."` 字段。

### 第二步：初始化数据库表结构
```bash
npx wrangler d1 execute wind_valley_rpg_db --remote --file=cloudflare/schema.sql
```

### 第三步：一键发布到 Cloudflare Pages
```bash
npx wrangler pages deploy . --project-name=hongyadong-3d-worlds
```
发布完成后，Cloudflare 会返回一个 `https://xxx.pages.dev` 网址：
1. 发给朋友即可在线试玩，所有玩家的等级、金币、草药、答题线索都会保存到 D1 数据库。
2. 点击右上角 **「🎒 背包 (B) → 档案与云端联机」**，只要你和朋友填写相同的**联机房间号**（默认 `wind-valley`），就能在风之河谷里互相看到对方的 3D 化身与昵称！

---

## 本地试玩
- **直接双击**：`ghibli-valley.html` 即可离线试玩（数据自动保存在浏览器 `localStorage`）。
- **本地 HTTP 服务**：双击 `start.bat`（打开 `http://localhost:8788/ghibli-valley.html`）。
- **本地模拟 D1 全栈调试**：
  ```bash
  npx wrangler pages dev . --d1=DB=wind_valley_rpg_db
  ```
