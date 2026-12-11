# Cloudflare 部署指南（Cloudflare Workers + Static Assets + D1 数据库）

本目录已经内置完整的 Cloudflare Workers + Static Assets 前后端骨架（Worker 名称：`emisworld`）：
- Worker 入口：`cloudflare/worker.js`（负责路由 `/api/*`、登录门禁中间件、以及静态资源回退 `env.ASSETS.fetch`）
- 配置文件：`wrangler.toml`、`/.assetsignore`
- 静态世界与战斗页面：`index.html`、`admin.html`、`ghibli-valley.html`、`backpack.html`、`game/*.js`、`skills/*.js`
- 后端 API（由 `cloudflare/worker.js` 分发）：
  - `functions/_middleware.js`：全站云端登录门禁（未登录访问世界页面或 `/api/*` 时拦截并跳转 `/`）
  - `functions/api/auth/*.js`：玩家登录、邀请码注册、密保找回临时密码、改密与退出
  - `functions/api/admin/*.js`：管理员统计、账号停用/启用、重置临时密码、邀请码生成与管理
  - `functions/api/player.js`：玩家档案、背包物品、线索与任务进度同步（存入 Cloudflare D1）
  - `functions/api/presence.js`：小范围熟人房间实时坐标同步与当前房间的组队 Boss 战广播
  - `functions/api/battle.js`：多人联机实时组队打 Boss 房间状态与共享伤害同步
- 数据库建表语句：`cloudflare/schema.sql`

---

## 一、配置安全密钥（Secrets — 切勿写入 Git）

在 **Cloudflare Dashboard → Workers & Pages → `emisworld` → Settings → Variables and Secrets → Add** 中添加以下两个 **Secret（Encrypt）** 变量：

1. `ADMIN_PASSWORD`：你的管理员登录密码（也可替换为 PBKDF2 哈希 `ADMIN_PASSWORD_HASH`）。
2. `SESSION_SECRET`：用于签名玩家与管理员 HttpOnly Cookie 的随机密钥（建议 32 位以上随机字符串，可在 PowerShell 运行 `[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))` 生成）。

> 本地用 `npx wrangler dev` 调试时，请在项目根目录创建 `.dev.vars`（已在 `.gitignore` 与 `.assetsignore` 中忽略）：
> ```env
> ADMIN_PASSWORD=your-local-admin-password
> SESSION_SECRET=your-local-random-session-secret-at-least-32-chars
> ```

---

## 二、创建并初始化 D1 数据库

1. `wrangler.toml` 已配置好数据库绑定 `DB`（`wind_valley_rpg_db`）。
2. 若尚未创建数据库，可运行：
   ```bash
   npx wrangler login
   npx wrangler d1 create wind_valley_rpg_db
   npx wrangler d1 execute wind_valley_rpg_db --remote --file=cloudflare/schema.sql
   ```

---

## 三、部署到 Cloudflare Workers 与生成首个邀请码

1. **GitHub 自动同步部署**：每次 `git push origin main` 后，Cloudflare Workers Builds 会自动运行 `npx wrangler deploy` 部署 `emisworld`。
2. **手动本地发布**：
   ```bash
   npx wrangler deploy
   ```
3. **登录管理后台**：部署完成后访问 `https://<你的Worker域名>/admin.html`，输入你配置的 `ADMIN_PASSWORD`。
4. **生成首个邀请码**：进入 **「🎟️ 邀请码管理」** 标签页生成一个邀请码发给朋友，朋友即可在游戏入口页通过 **邀请码 + 昵称 + 密码 + 2 个密保问题** 完成注册并进入游戏。

---

## 本地试玩（无需登录）
- **直接双击**：`index.html` 或 `ghibli-valley.html`（`file://` 协议）即可离线试玩，数据自动保存在浏览器 `localStorage`。
- **本地静态服务**：双击 `start.bat`（打开 `http://localhost:8790/index.html`），同样自动保持离线本地模式。
- **本地全栈模拟 Workers + D1 + Auth + Admin**：
  ```bash
  npx wrangler dev
  ```
