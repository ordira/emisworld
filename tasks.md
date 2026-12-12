# 《Emi’s World · 艾米的奇幻世界》待办任务交接清单（tasks.md）

> 本文档用于在开启新对话时快速接力项目进度。  
> **完整双语剧情与设计总纲**：中文 [story-ch.md](story-ch.md) · 英文 [story.md](story.md)（两者保持同步，请改动任何设定时同步更新）  
> **详细优先级建议**：[suggestions.md](suggestions.md)

---

## 一、全站 15 界与核心系统当前状态总览

### 1. 世界地图落地状态矩阵（共 15 界）

| 章节归属 | 地图文件 | 当前实现状态 | 仍待补齐内容 |
| :--- | :--- | :--- | :--- |
| Ch.1 风之河谷 | [ghibli-valley.html](ghibli-valley.html) | ✅ **完整**：3 阶数理棋艺试炼 + 容错 + 4 项日常习惯 + 4/4 情报唤醒苍岚魔龙 + 1次3天/3次永久石拱 | 后续接入 `CG-01` 过场动画与 30/45 分钟温和收工提醒 |
| Ch.2 十里桃花谷 | [taohuagu.html](taohuagu.html) | 🟡 **RPG 已通**：3 NPC/草药/集市/山上+水里小怪/翠影妖精王 Boss | 升级 NPC 为 3 阶共情试炼；传送门绑定 Boss 封印解锁；`CG-02` |
| Ch.3 驯龙大师 | [dragon-masters-world.html](dragon-masters-world.html) | 🟡 **RPG 已通**：3 NPC/草药/集市/平地小怪/苍穹古龙 Boss | 升级 3 阶艺术韵律试炼；开启通往梵高 & 清明入口；`CG-03` |
| Ch.3 梵高星空 | [van-gogh-world.html](van-gogh-world.html) | ⚪ **仅场景+集市贩子** | 接入 `WorldRpgEngine`、向日葵金露草、文森特之影 3 阶试炼、善良画灵 Boss、`CG-04` |
| Ch.3 清明上河图 | [qingming-shanghe-tu.html](qingming-shanghe-tu.html) | ⚪ **仅场景+集市贩子** | 接入 `WorldRpgEngine`、汴河春茗芽、虹桥茶博士 3 阶作息试炼、善良「汴水青麟」Boss、`CG-04` |
| Ch.3 女童隐藏创客 | [candy-clay-world.html](candy-clay-world.html) | ⚪ **仅场景+集市贩子** | 艺术三部曲通关 + 女童角色解锁；搭建个人小屋、3D 捏塑涂鸦与双世界互通玩家挂牌集市、`CG-05` |
| Ch.3 男童隐藏创客 | [chocolate-world.html](chocolate-world.html) | ⚪ **仅场景+集市贩子** | 艺术三部曲通关 + 男童角色解锁；搭建个人小屋、3D 手作涂鸦与跨界互通集市、`CG-05` |
| Ch.4 & Ch.8 东方赛博 | [oriental-cyberpunk-world.html](oriental-cyberpunk-world.html) | 🟢 **中段主线闭环**：托利多四站递增剧情（零七&小葵 3D 随行入队共战 / Y=38m 空中花园玄微子 Box Breathing +30% 灵力 / 三巨头广播 CG / 大学街机器人店掌柜）+ 1986 密码地宫 **Harry Hinton** 全息（母性记忆）+ 红警零号机皇 5 分钟限时过门确认有效通关 & `+2` 突破 | 仅剩第 8 章地堡三巨头（**`Darry Aurt`** 等）+ AI **「曙光 Aurora」**对话 + 虫洞结局（`CG-11`、`CG-12`）与高空飞行器雷达锁定圈 |
| Ch.4 手作据点 | [hongyadong.html](hongyadong.html) | 🟢 **已接入主线**：初期隐藏入口（玄微子后显影）、零七&小葵随行、千厮门桥下墨匠（日本抗震柔性榫卯试炼 + 赠钥匙）与返回传送门 | 已完整接入（后续可补白天江雾氛围） |
| Ch.5 埃及吉萨 | [egypt-giza-world.html](egypt-giza-world.html) | ⚪ **仅场景+集市贩子** | 沙海金莲草药、**24 分钟游戏昼夜周期（显影 12m + 掩埋 12m）**沙圈、`0.618` 黄金分割测算与摩斯码解谜、「外星精神力之门」开启灵视、`CG-07` |
| Ch.5 火星红岩 | [mars-world.html](mars-world.html) | ⚪/🟡 **RPG 已通（单一物质态）** | 接入**双态切换**：未开埃及灵视门前为荒凉山地+熔岩怪；开启后显影**非物质光体火星人与灵性火星圣城** + 指向水晶通道；`CG-08` |
| Ch.5 火星私域彩蛋 1 | [fairy-cloud-castle.html](fairy-cloud-castle.html) | ⚪ **仅场景+集市贩子** | 挂载至火星半隐藏高空云层入口；天文/童话科普轻副本与趣味收藏小装备（非主线必经） |
| Ch.5 火星私域彩蛋 2 | [forest-magic-cottage.html](forest-magic-cottage.html) | ⚪ **仅场景+集市贩子** | 挂载至火星半隐藏裂隙入口；植物轻知识副本与趣味收藏小装备（非主线必经） |
| Ch.6 七彩水晶 | [rainbow-crystal-world.html](rainbow-crystal-world.html) | ⚪ **仅场景+集市贩子** | 七脉轮（海底轮→顶轮）逐层开启 + **每轮严格间隔 1 个游戏日**；七轮流光护盾、千面棱镜幻魔 Boss、`CG-09` |
| Ch.7 九霄天庭 | [celestial-palace.html](celestial-palace.html) | 🟡 **RPG 已通**：3 NPC/云海仙莲/天族 6 件套/穹霄神使 Boss | 升级冥想静心三阶剧情 + 心灯下界抉择、`CG-10` |

### 2. 核心共享引擎与辅助文件索引
- **数据层**：[game/ghibli-rpg-data.js](game/ghibli-rpg-data.js)（风之河谷、物品、技能、三阶 NPC、工具/背包元数据）、[game/world-rpg-data.js](game/world-rpg-data.js)（天/桃/龙/火/赛五界配置）。
- **引擎与存档**：[game/player-store.js](game/player-store.js)、[game/world-rpg-engine.js](game/world-rpg-engine.js)、[game/habit-widgets.js](game/habit-widgets.js)、[game/market-merchant.js](game/market-merchant.js)。
- **战斗与装备**：[battle-ghibli.html](battle-ghibli.html)、[equipment.html](equipment.html)、[equipment/equipment-manager.js](equipment/equipment-manager.js)（含 4 族群 6 件套与习惯增益）、[backpack.html](backpack.html)。
- **界面主题（Wardrobe / 背包 / 集市）**：[ui-themes/README.md](ui-themes/README.md)——`theme-manager.js` 主题注册与 🎨 切换、`ui-base.css` 组件库与 `--ui-*` 设计令牌、`themes/` 下经典 / 创意手账 / 风之绘本（吉卜力 2D）/ 未来主机 4 套主题；页面文案集中在各文件 `STR` 双语表。新增主题：复制 `themes/_template.css` 并在 `THEMES` 登记一行。
- **世界视角选项**：[game/world-view-options.js](game/world-view-options.js) 按页面集中配置：每界最多 5 个机位预设；氛围只保留「白天 / 黄昏」两档并按本机时间自动切换（06:00–17:29 白天，其余黄昏，每分钟检查，手动切换保持到下一次时段变化）；隐藏雾气 / 水气按钮；「🎯 回到角色 (C)」左侧新增「📸 角色特写」（仅角色激活时显示，无快捷键）；机位预设只用于观景、熟悉新地图，**不会移动玩家**：第三人称下镜头飞到预设视角后停留，角色照常行走而镜头不跟随，只有「🎯 回到角色」或「📸 角色特写」才回到角色视角；第一人称下记住站立点，按移动键或「回到角色」即回到原地；观景期间雷达 / 遭遇按站立点计算，预设跳转后 4 秒内不触发野兽遭遇。各世界通过 `WorldViewOptions.setPresets(...)` 交出机位数据，角色句柄统一为 `GHIBLI_RPG.WorldHero`。
- **全世界 3D 角色系统**：[game/world-avatar-controller.js](game/world-avatar-controller.js) 的 `mountWorldAvatar({...})` 一次调用即为世界接入与风之河谷 / 十里桃花谷一致的角色切换（顶栏角色下拉、第一人称切换、提示文字随语言切换）、WASD / ←→ / Q·E / Shift / Space 操控（穿戴飞行器可 Q/E 飞行）、🎯 回到角色 (C)、装备外观；`createSurfaceIndex` 在加载后分片收集场景中朝上的静态三角面（道路、桥面、台阶、楼板），与世界自带的地面函数取高者，角色可走上桥梁与台阶，移动中的网格（船、车、风车等）自动剔除。各世界的第一人称漫游在角色激活时自动暂停（检查 `GHIBLI_RPG.WorldAvatar`），RPG 引擎雷达 / NPC / 草药 / 野兽与时空门自动入口改用角色位置。新世界接入：引入 `game/glb-model-loader.js`、`game/avatar-loader.js`、`game/world-avatar-controller.js`，并在场景构建完成后调用 `mountWorldAvatar`（参照 [van-gogh-world.html](van-gogh-world.html)）。
- **世界 HUD 统一布局**：[game/world-hud-layout.js](game/world-hud-layout.js) 把各世界页现有的标题卡、按钮与面板按 [ghibli-valley.html](ghibli-valley.html) 的位置重新归位并统一外观——左上标题卡；右上「状态 · 角色 · 装备 · 集市 · 背包 · 地图 · 故事 · 语言 · 隐藏界面」+ 下方键位提示；左下任务雷达 + 场景/帧率徽章；右下音乐 / 回到角色 + 机位与氛围面板。按 id / class 匹配，缺少的状态胶囊、装备入口、场景徽章自动补齐，后续由共享模块注入的按钮也会自动归位。除风之河谷（基准）外的 14 个世界已在 `</body>` 前引入；新世界页只需在最后一个脚本后引入该文件。
- **背包（完整页 + 场景内轻量背包）**：[game/backpack-ui.js](game/backpack-ui.js)（`GHIBLI_RPG.BackpackUI`）统一绘制物品 / 草药 / 线索 / 任务 / 习惯 / 档案；`backpack.html` 与 15 个世界的弹窗背包共用。世界页点击背包按钮或按 B 键即在场景内打开（不跳转页面），无背包按钮的世界自动在集市按钮旁添加；新世界页只需在 `market-merchant.js` 之后引入 `game/backpack-ui.js`。

---

## 二、未完成开发任务清单（按推荐推进顺序）

### Epic 1：现有 RPG 五界（桃/龙/赛/火/天）向三阶试炼与核心剧本升级
- [x] **升级 `WorldRpgEngine` 支持 3 阶渐进 + 沉淀等待 + 温柔容错**：将 [game/world-rpg-engine.js](game/world-rpg-engine.js) 的通用 NPC 弹窗同步接上 [ghibli-valley.html](ghibli-valley.html) 的三阶进度条、`mistakes` 试错勇气分与轮间沉淀机制，并把各世界已有的传送门统一绑定「击败本域 Boss 才开启（1 次 3 天 / 3 次永久）」。
- [x] **十里桃花谷共情线与水陆视觉升级**（[taohuagu.html](taohuagu.html)）：实装护花花仙灼华、采药渔翁柳青、盲眼琴师听澜、百草药童青芽、白狐灵使霜华共 5 位特征鲜明 3D NPC（含手绘脸部/白绫盲带/狐耳三尾/古琴等专属外观）、山系/水系/精灵王 3D 怪兽系列与 `.glb` 模型热插槽、「万物共情」安抚分支（+20% 药疗），并完成对标风之河谷的高清画质与无重叠 HUD 升级。
- [x] **东方赛博深度剧情与「Harry Hinton」地下图书馆**（[oriental-cyberpunk-world.html](oriental-cyberpunk-world.html) & [hongyadong.html](hongyadong.html)）：
  - [x] 实装唤醒少年零七 & 小葵（入队 3D 随行与战斗协同）、空中花园玄微子（解锁每日 2 分钟 Box Breathing +30% MP 习惯）、洪崖洞千厮门桥下墨匠（日本抗震柔性榫卯试炼 + 钥匙）、三巨头广播 CG 与大学街机器人店主（祖父遗产铁盒）；
  - [x] 实装初期隐藏洪崖洞/Hinton 图书馆入口、原多伦多大学地下图书馆 `1986` 密码锁、**Harry Hinton 全息 AI 对话**（奥本海默式自省 + AI 底层「母性保护记忆」）、星火徽章与红警触发、零号机皇 **5 分钟限时过门确认通关**（过门方计入 `3/3`，超时不计次）开启埃及吉萨时空门；
  - [ ] 在赛博高空飞行器尾部增加敌我雷达锁定提示圈，优化空战撞击体验。

### Epic 2：补全其余 9 张地图与第 3/5/6/8 章主线闭环
- [ ] **艺术三部曲闭环**（[van-gogh-world.html](van-gogh-world.html) & [qingming-shanghe-tu.html](qingming-shanghe-tu.html)）：
  - [ ] 挂载向日葵金露 / 汴河春茗芽草药、文森特之影 / 虹桥茶博士三阶人文数理与作息试炼，以及善良守护 Boss（星月画灵、汴水青麟）。
- [ ] **男女童隐藏创客世界 + 跨界互通集市**（[candy-clay-world.html](candy-clay-world.html) & [chocolate-world.html](chocolate-world.html)）：
  - [ ] 在 [game/avatar-loader.js](game/avatar-loader.js) 明确角色性别/风格注册表并扩充第 3/4 角色（同时微调 `equipment.html` 中式厨师帽顶边距）；
  - [ ] 艺术三部曲通关后按角色解锁对应糖果/巧克力世界，实装艺术小屋建造、3D 捏塑/涂鸦签名作品，以及双世界互通玩家挂牌交易集市（基于 Cloudflare D1 API）。
- [ ] **埃及吉萨 24 分钟沙圈解码**（[egypt-giza-world.html](egypt-giza-world.html)）：
  - [ ] 实装**游戏内 24 分钟昼夜周期（显影 12 分钟 + 掩埋 12 分钟）**沙海麦田圈、金字塔 `0.618` 黄金分割点测算、摩斯密码破译与「外星精神力之门」（解锁「高维灵视」）。
- [ ] **双维火星与半隐藏创作者私域**（[mars-world.html](mars-world.html)、[fairy-cloud-castle.html](fairy-cloud-castle.html)、[forest-magic-cottage.html](forest-magic-cottage.html)）：
  - [ ] 实现火星**物质态（荒凉山地） ↔ 灵视态（非物质光体火星人与水晶圣城）**动态切换，打通水晶世界直连；
  - [ ] 在火星岩石缝隙与高空云层挂载两处半隐藏私域彩蛋世界（趣味轻副本与不破坏数值平衡的收藏装备）。
- [ ] **七彩水晶七脉轮 7 日修习**（[rainbow-crystal-world.html](rainbow-crystal-world.html)）：
  - [ ] 实现海底轮→顶轮七层顺序解锁与**每轮严格 1 个游戏日冷却**（单日体验 12–15 分钟，引导剩余时间联动创客建造/装备炼化），解锁「七轮流光·心流护盾」与 Boss「千面棱镜幻魔」。
- [ ] **第 8 章终局：地堡 `Darry Aurt` 三巨头 + AI「曙光 Aurora」心灵对话 + 虫洞大结局**：
  - [ ] 实装市民集体唤醒事件、末日方舟地堡三巨头多阶段 Boss 战（`Darry Aurt`、`Morpheus Jin`、`Victor Krall`）；
  - [ ] 实装中央 AI **「曙光 Aurora」**三轮灵魂问答、15 界和谐传送花门全开及人类迈向星际文明的虫洞终局。

### Epic 3：日常防沉迷节奏系统、12 幕 CG、UI 打磨与云端上线回归
- [ ] **30/45 分钟年龄分层防沉迷与「温和收工缓冲」系统**：
  - [ ] 新手引导或档案页选择年龄段（**11–12 岁 30 分钟/天**；**13–14 岁 45 分钟/天**）；
  - [ ] 实装剩余 5 分钟阿夏提醒、Boss 战/答题宽限完成后再自动存档锁屏、以及按时下线 `+5 金币 / 规律作息积分` 奖励。
- [ ] **全流程 12 幕过场动画（`CG-01 ~ CG-12`）**：按 [story-ch.md](story-ch.md) 第五部分规格逐幕制作高水准 CG 或 Three.js 导演级过场运镜。
- [ ] **`equipment.html` 与背包/脚本技术债**（对应 [suggestions.md](suggestions.md) P1/P2）：
  - [ ] 左侧 6 部位图标槽补齐手机端/触屏点击预览弹窗；
  - [ ] 四大套装下拉卡片增加 6 部位完成状态图标与「一键穿戴套装」按钮；
  - [ ] 为东方赛博突破后的 `+6/+7` 炼化档位增加专属徽章与数值梯度测试；
  - [ ] 在 [backpack.html](backpack.html) 增加草药用途筛选与直接炼化/买药跳转；
  - [x] 统一全站所有 HTML 页面将 `equipment/*.js` 置于 `game/player-store.js` 之前加载（核查 `dragon-masters-world.html`、`oriental-cyberpunk-world.html` 等）。
- [ ] **Cloudflare Pages + D1 实机部署与联调回归**：
  - [ ] 迁移 D1 schema 以覆盖 `skillLevels`（至 `Lv.7`）、`equipRefines`（至 `+7`）、`bossClears`、`npcStages` 与 `habitState`；
  - [ ] 在 [functions/api/player.js](functions/api/player.js)、[functions/api/presence.js](functions/api/presence.js)、[functions/api/battle.js](functions/api/battle.js) 上完成组队战斗 3D 化身渲染与实时施法特效联调。

### Epic 4：通关后长效真实世界成长扩展
- [ ] **模块 A ·「现实灵气寻宝」（Pokémon GO 式户外步数/GPS 联动）**：本地隐私计算步数/距离解锁限定盲盒趣味装备、非战斗小宠物与创客小屋家具图纸。
- [ ] **模块 B ·「艾米七境每日打卡小程序（Emi’s Companion）」**：实装每日数理棋艺、AI 回答挑错小侦探、七脉轮番茄专注计时、情绪天气与 4-7-8 呼吸冥想、户外运动换创客材料 5 个微工具。

---

## 三、开发约定与环境踩坑备忘（新对话必看）

1. **PowerShell 5.1 语法限制**：当前 Windows 环境为 PowerShell 5.1，**不支持 `&&`**，且双引号内 `&` 会触发解析错误；运行多行测试请统一使用单引号 Here-String 管道 `@' ... '@ | node -`，命令串联请用 `;`。
2. **脚本提取与语法校验**：对 HTML 内嵌脚本做 `node --check` 时，须跳过带 `src=` 或 `type="importmap"` 的 `<script>` 标签，并将 `type="module"` 存为 `.mjs` 临时文件校验。
3. **Windows NTFS 文件名大小写不敏感**：若需调整大小写文件名（如已完成的 `STORY.md` -> `story-ch.md` + `story.md`），切勿直接原地覆盖大小写别名，务必先重命名为过渡名或异名。
4. **`player-store.js` 的跨文件依赖与 D1 镜像**：
   - `player-store.js` 通过 `global.GHIBLI_RPG && global.GHIBLI_RPG.DATA` 访问数据；`addClue(clueObj)` 传入完整线索对象，`equipItem(slot, itemId)` 须传双参；
   - 新增持久化字段（如 `npcStages`、`habitState`、`bossClears`）需同步在 `syncToCloud()` 写入 `battleStats` 镜像并在 `normalizeState()` 读取回退，确保 D1 兼容；
   - 新页面请确保 `<script src="equipment/*.js">` 加载在 `game/player-store.js` 之前，否则初始化时 `computeStats` 对装备总上限无效。
5. **双语剧本同步约定**：项目同时维护中文版 [story-ch.md](story-ch.md) 与英文版 [story.md](story.md)，后续新增或调整世界观/数值规则时需同步修改两份文件。
6. **真机浏览器测试注意**：本机 `8788` 端口可能被外部站点占用，启动临时本地服务器验证时建议改用空闲端口（如 `python -m http.server 8791 --bind 127.0.0.1`），测试完毕务必关闭守护进程；注意内置 `browser` 子代理无法执行 `page.evaluate`，状态分支逻辑请配合 Node `vm` 单元测试全覆盖。

---

## 四、已圆满完成里程碑归档（截至交接时）

- [x] 第三人称物理移动与实时停转/防卡墙修复。
- [x] 风之河谷 `4/4` 情报门槛、未解锁石拱摆设化、`1 次 3 天 / 3 次永久` 时空门规则与龙核提炼锻造。
- [x] 四大族群 6 件套（`2/4/6` 属性加成）与 `equipment.html`（`Equip Wardrobe / 装备试衣间`）重设计（顶条 `(1)`、左3右3悬停纯图标 `(2)`、左侧角色下拉框、折叠套装面板）。
- [x] 天宫、十里桃花谷、驯龙大师、火星红岩、东方赛博五大世界全套 RPG 实装（含各地专属巡游小怪 / 赛博无地面怪须高空撞飞行器触发空战，以及击败零号机皇开启全装备/技能 `+2` 上限至 `+7 / Lv.7`）。
- [x] 全站跨页血蓝装备总上限与 `localStorage` 实时刷新同步。
- [x] 双语故事总纲（[story-ch.md](story-ch.md) & [story.md](story.md)）定稿，纳入 `2076` 年线、`Harry Hinton` `<15` 地下室、`0.618` 沙圈 24 分钟周期、七脉轮每日 1 轮、`Darry Aurt` + `Aurora`、`CG-01~12` 与 30/45 分钟限时节奏设计。
- [x] 风之河谷升级为 **三阶渐进数理棋艺 + 温柔试错（`+5` 勇气 XP）+ 90s 沉淀/动手解锁**，并实装 [game/habit-widgets.js](game/habit-widgets.js) 四大日常习惯养成系统（工具归位 `+4 ATK`、背包四象限整理 `+5% SPD`、24 小时时间表 `+15 MP`、晨昏作息 `+20 HP`），已通过全套 Node VM 测试与 0 报错真机浏览器验证。
- [x] 风之河谷视觉画质升级合并：融合 `better visual/` 高精度人物脸部贴图、材质与环境细节，同时完整保留既有 RPG 与日常习惯系统。
- [x] **Epic 1.1 通用引擎底座升级与全站开篇剧情上线**：
  - [game/world-rpg-engine.js](game/world-rpg-engine.js)、[game/world-rpg-data.js](game/world-rpg-data.js)、[game/player-store.js](game/player-store.js)、[battle-ghibli.html](battle-ghibli.html) 及 5 个 RPG 世界（`taohuagu.html`、`dragon-masters-world.html`、`oriental-cyberpunk-world.html`、`mars-world.html`、`celestial-palace.html`）已接入 3 阶试炼、`+5` 勇气 XP、草药/元素加速 60s 沉淀与 Boss 封印时空传送门（1 次 3 天 / 3 次永久）。
  - 全站 15 个世界 HTML 已统一先加载 `equipment/*.js` 再加载 `game/player-store.js`，并接入 [game/story-openings.js](game/story-openings.js)（含 11–12 岁短篇首入开篇预告 + `📖 故事` 回看按钮）。
  - [index.html](index.html) 3D 羊皮卷严格按 [story.md](story.md) 重排 13 站顺序（首站风之河谷），并增加开卷前 3 幕总序开篇。
- [x] **Epic 1.2 十里桃花谷怪兽系列、GLB 模型插槽、5 NPC 与画质/HUD 升级**：
  - 新增 [game/beast-visuals.js](game/beast-visuals.js) 为桃山灵猿、花影妖狐、桃溪水魅、红莲锦鲤妖与古林圣灵守卫打造专属 3D 模型与动作，同时绘制 5 位形态各异 NPC 的专属外观与手绘脸部/白绫贴图；[game/glb-model-loader.js](game/glb-model-loader.js) 与 [assets/models/manifest.json](assets/models/manifest.json) 已就绪对应怪兽与 NPC 的 `.glb` 热替换插槽。
  - [taohuagu.html](taohuagu.html) 升级对标 [ghibli-valley.html](ghibli-valley.html) 的高配画质（`high` / `ultra` / `balanced`、`4x MSAA`、`PCFSoftShadowMap`、`PMREMGenerator` IBL、`8x` 各向异性过滤与 64×64 桃溪水面着色器）和统一无重叠顶部 HUD；接入「万物共情」安抚/战斗双分支与 `+20%` 战斗草药加成。
- [x] **桃花谷路由修正、3 分钟多维沉淀与全角色第三人称控制器**：
  - 修正 [taohuagu.html](taohuagu.html) 传送门与 [game/story-openings.js](game/story-openings.js) 预告指向第 3 站 **驯龙大师世界（`dragon-masters-world.html`）**。
  - 将 [game/player-store.js](game/player-store.js)、[game/ghibli-rpg-data.js](game/ghibli-rpg-data.js)、[game/world-rpg-data.js](game/world-rpg-data.js)、[game/world-rpg-engine.js](game/world-rpg-engine.js) 与 [ghibli-valley.html](ghibli-valley.html) 的三阶试炼轮间沉淀从 60s/90s 延长至 **3 分钟（`180000ms`）**，支持 **采摘 3 株草药 / 安抚 2 只生灵 / 赢 1 场切磋**（及风谷习惯打卡）多维提前解锁。
  - 新增共享第三人称控制器与全角色切换底座 [game/world-avatar-controller.js](game/world-avatar-controller.js)，并在 [taohuagu.html](taohuagu.html) 率先上线全部可选角色（含 GLB 角色）与第一/第三人称切换（`#avatar-mode-select`）。
- [x] **装备试衣间 / 背包 / 集市界面主题化重构（2026-11-28）**：三个界面改用共享 `.ui-*` 组件与设计令牌（去除内联配色），精简冗长文案（双语 `STR` 表），新增「创意手账」「风之绘本」「未来主机」三套主题并保留「经典」；集市弹窗在 15 个世界页自动加载主题；修复超频后炼化按钮在 +5 后仍被禁用的问题。原文件备份于 `ui-themes/_original-ui-backup/`。
- [x] **场景内轻量背包推广至全部 15 界（2026-11-28）**：原风之河谷内置背包弹窗（约 450 行）改为共享模块 `game/backpack-ui.js`，跟随界面主题；桃花谷 / 驯龙（自带按钮）、赛博 / 火星 / 天庭（引擎按钮）点击不再跳转，其余 9 界新增背包按钮；「↗ 完整背包」仍先保存角色位置再打开 `backpack.html`。
- [x] **每张 RPG 地图至少 8 只巡游小怪（2026-11-29）**：[game/world-rpg-data.js](game/world-rpg-data.js) 为驯龙大师 / 火星 / 梵高 / 清明 / 埃及吉萨 / 七彩水晶 / 九霄天庭 7 界各补 4 只（均由 4 只增至 8 只，沿用各界原有两种小怪，原有 4 只位置不变）。新点位按实际场景地形挑选：避开导师、Boss、时空隧道与建筑，水怪只放在河 / 海面上，地面怪放在开阔平地（驯龙冰龙坡 / 月亮龙坡 / 南岸祭坛两侧、火星四面平原、梵高罗讷河中段与东段 + 北麓麦田 + 西郊、清明汴河两端 + 南郊田野、吉萨高原四周沙漠、水晶南海 / 东海 + 北岸 / 西岸）。天庭云海上的怪会被云团遮住，故 4 只新怪放在西 / 东 / 西北云台外侧与西侧云道上。东方赛博本无地面小怪，高空有 14 架巡逻飞行器，无需补；糖果、巧克力、洪崖洞、仙云古堡、森林小屋无小怪与 Boss，不在范围内。逐界浏览器验证 8 只全部生成、贴地 / 贴水。
- [x] **全站 NPC 与行人手绘脸、导师身份服饰、U 键隐藏界面（2026-11-29）**：
  - [game/beast-visuals.js](game/beast-visuals.js) 新增共享 `makeFaceMaterial` / `applyFace`（`villager` / `child` / `elder` / `fairy` 四种脸型，方块头只在正面贴脸）与 `NPC_OUTFITS`：驯龙 / 火星 / 赛博 / 天庭 / 梵高 / 清明 / 吉萨 / 七彩水晶共 31 位导师按身份配帽饰、手持道具与服饰（如邮差帽+邮包、斗笠+船桨、幞头+画卷、角盔+长枪、宇航头盔+平板、法老头巾+星盘、光环/冠冕+水晶杖等），头巾 / 兜帽前方开口不遮脸。
  - 行人手绘脸：梵高小镇行人与咖啡馆客人、清明上河图全部市民 / 船夫 / 摊贩（孩童、文人长者分型）、赛博 146 名实例化市民（6 种肤色，护目镜推到额头）、吉萨 82 名游客与驼队向导（加白头巾）、驯龙训练场巫师与 4 名学徒、糖果人（含秋千 / 跷跷板）、仙云古堡村民 / 侍者 / 小仙子 / 华尔兹舞者、森林小屋 8 位小矮人、七彩水晶居民与孩童、天庭行走 / 御剑仙人。巧克力世界、火星、洪崖洞场景内没有行人（仅导师 NPC，已有脸）。缺少共享模块时各页回落原头部。
  - 新增快捷键 **U** 显示 / 隐藏界面，按钮显示 `Hide UI (U)` / `Show UI (U)`（中文「隐藏界面 (U)」）；风之河谷保留原 H 键。逐页浏览器验证通过。
- [x] **世界 Boss 守在时空隧道前（2026-11-29）**：[game/world-rpg-engine.js](game/world-rpg-engine.js) 新增 `bossPortal` 参数，Boss 站在其封印的前进时空隧道正前方（自动选择与拱门同高的一侧，约 6–7.5 m，面朝来者小范围踱步），雷达指引同步；已接入桃花谷 / 驯龙 / 梵高 / 清明 / 赛博（高台 y=14）/ 火星 / 七彩水晶 / 天庭 8 界并逐一核对。埃及吉萨暂无时空隧道（外星精神力之门待实装），Boss 仍在原位。
- [x] **十里桃花谷桥梁通行修整（2026-11-29）**：移除听澜琴坪东侧高架廊桥桥头的山石、清除三座高架廊桥桥面上的桃花树（其余树木与山石位置不变）；花仙灼华旁的溪流木拱桥加长至 16 m，两端搭在两岸坡顶、中间缓拱跨溪（桥面与行走高度共用 `STREAM_BRIDGE.deckY`），青石板小径改接新桥头；东侧高架廊桥起点外移至听澜琴坪边缘 `(16.08, 15.14, -1.88)`、北侧廊桥起点抬高至 `18.71`，桥面不再被山体穿插（可视桥面、行走高度与树石避让同步）。
- [x] **视角与角色体验精简（2026-11-29）**：移除冒险男孩 / 萌系女孩 / 恐龙男孩 / 独角兽 4 个 GLB 角色（旧存档自动回落为休闲女孩）；15 界机位精简至 5 个、氛围改为白天 / 黄昏随本地时间自动切换（洪崖洞为纯夜景无氛围切换，巧克力世界黄昏档为其唯一的「夜色」氛围）、隐藏雾气按钮、新增「📸 角色特写」；机位预设只观景不移动玩家（第三人称镜头停在预设视角、角色可继续行走，第一人称可回到站立点）。逐页验证通过。
- [x] **修复世界 Boss 永远封印（2026-11-29）**：[game/world-rpg-engine.js](game/world-rpg-engine.js) 统计导师试炼完成数时误调用不存在的 `Store.getNpcStageProgress`，导致 9 个 RPG 世界（桃花谷 / 驯龙 / 梵高 / 清明 / 赛博 / 吉萨 / 火星 / 水晶 / 天庭）始终显示「Boss 未苏醒 (0/N 导师试炼)」、Boss 不出现；改为与 NPC 弹窗、背包一致的 `getNpcProgress`。另在世界加载时为「导师已完成但缺少其奖励情报」的存档（旧版本或导入的 JSON）自动补回情报。已用玩家存档 `ghibli-rpg-save-p_53948e5b-a10.json` 验证：导入后正确显示 3/5，补齐 5 位导师后出现「挑战翠影妖精王」。
- [x] **3D 角色切换推广至全部世界（2026-11-29）**：梵高 / 清明 / 糖果 / 巧克力 / 赛博 / 洪崖洞 / 吉萨 / 火星 / 仙云古堡 / 森林小屋 / 七彩水晶 / 天庭 12 界接入 `mountWorldAvatar`，沿用各自第一人称的地面函数（虹桥、引桥、高架、沙丘、金字塔台阶、云阶、城堡螺旋梯等）并叠加场景三角面索引；仙云古堡与森林小屋沿用墙体碰撞，七彩水晶镜湖不可涉水，赛博沿用电梯与移动平台（旧版「出生角色」下拉已由统一角色下拉取代，`?avatar=` 深链改为选择统一角色）。修复十里桃花谷 / 驯龙 / 风之河谷角色下拉的悬停提示不随语言切换（风之河谷下拉选项也随语言刷新）。逐页验证：角色可选、W 前进正常、贴地无穿模，首次进入的剧情卡打开时角色暂停。
- [x] **14 个世界 HUD 统一为风之河谷布局（2026-11-29）**：新增 [game/world-hud-layout.js](game/world-hud-layout.js)，十里桃花谷 / 梵高 / 清明 / 驯龙 / 糖果 / 巧克力 / 赛博 / 洪崖洞 / 吉萨 / 火星 / 仙云古堡 / 森林小屋 / 七彩水晶 / 天庭统一为同一套位置与外观（装备 / 集市 / 背包 / 角色下拉的配色覆盖页面内联样式，与风之河谷完全一致）；「隐藏界面」与风之河谷一致（顶栏保留，其余淡出）；页内切换语言时同步共享 I18N，集市 / 背包 / 地图 / 故事按钮随页面切换语言；[game/world-rpg-engine.js](game/world-rpg-engine.js) 在统一 HUD 下装备按钮不再重复显示等级血量。已在 1900 / 1280 / 1024 / 800 宽度下逐页核对无重叠。
- [x] **首页 3D 羊皮卷渐进式解锁与遮罩守卫（[index.html](index.html)）**：
  - 开篇故事未读完前隐藏底部路线栏与入口跳转按钮（`body.atlas-awaiting-opening`），阅读完后展开羊皮卷并仅解锁第 1 站 **风之河谷** 与入口时空隧道。
  - 未解锁站点的 3D 岛屿材质变暗降饱和度、隐藏对应时空隧道、底部导航与 3D 铭牌统一显示 `🔒 ？？？`，且拦截 `enterWorld()` 跳转；前站击败 Boss **1 次即可**（无需 `3/3` 全收集）或按序探访前站后依次解锁下一站及 3D 航线。
