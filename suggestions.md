# 后续开发与优化建议（suggestions.md）

> 基于全站 RPG 实装、风之河谷三阶习惯试炼改造，以及 **《Emi’s World · 艾米的奇幻世界》2076 成长主线剧本（中文版 [story-ch.md](story-ch.md) · 英文版 [story.md](story.md) · 接力清单 [tasks.md](tasks.md)）** 整理：按 `P0` / `P1` / `P2` 排序列出未完成开发项与长效扩展路线。
>
> **最近更新：2026-11-29** —— 标记已完成项（✅ / 🟡 部分完成），并新增「四、新增建议」。图例：✅ 已完成 · 🟡 部分完成 · ⬜ 未开始。

---

## 一、高优先级核心玩法与主线剧本落地（P0）

### 1. 按 [story-ch.md](story-ch.md) / [story.md](story.md) 落地主线章节、三阶 NPC 试炼与全 15 界因果连线
- ✅ **三阶渐进 + 沉淀等待 + 日常习惯式 NPC 试炼引擎**：风之河谷率先实装后，已在 [game/world-rpg-engine.js](game/world-rpg-engine.js) 推广至所有接入引擎的世界（3 阶试炼、`+5` 勇气 XP、3 分钟沉淀 / 采药·安抚·切磋提前融通）。
- ✅ **东方赛博中段主线高潮与「Harry Hinton」地下图书馆**（[oriental-cyberpunk-world.html](oriental-cyberpunk-world.html) & [hongyadong.html](hongyadong.html)）：
  - ✅ 初始隐藏洪崖洞隧道与 Hinton 图书馆；实装零七 & 小葵（入队后 3D 随行并自动加入赛博全战斗）、Y=38m 空中花园玄微子（解锁 2 分钟 Box Breathing 每日习惯：**+30% 灵力上限 & +50% 精神控制抗性**）、洪崖洞千厮门桥下墨匠（日本大楼柔性抗震榫卯试炼 + 钥匙）、三巨头三幕广播 CG 与大学街机器人店主（祖父遗产铁盒）；
  - ✅ 实装原多伦多大学地下图书馆 `1986` 密码锁、**Harry Hinton 全息对话**（奥本海默式自省 + 植入 AI 底层「母性保护记忆」）、星火徽章与红警触发、零号机皇拦截及 **5 分钟限时过门确认通关**（过门方计入 `3/3`）进入埃及吉萨时空门。
  - ⬜ 后续可补：赛博高空飞行器尾部敌我雷达锁定提示圈（提升空战碰撞手感）。
- 🟡 **艺术三部曲 + 男女童专属隐藏创客世界 & 互通集市**：
  - 🟡 [van-gogh-world.html](van-gogh-world.html) 与 [qingming-shanghe-tu.html](qingming-shanghe-tu.html) 已接入 `WorldRpgEngine`（导师、情报雷达、Boss 封印按钮），仍需补齐善良守护 Boss（星月画灵、汴水青麟）的专属战斗表现与沉浸式艺术剧情；
  - ⬜ 艺术通关后按角色开启 **彩泥糖果世界（女童）** / **醇香巧克力世界（男童）**，实装个人艺术小屋建造、3D 手工/涂鸦创作与双世界互通玩家挂牌交易集市。
- ⬜ **埃及 24 分钟沙圈解码 → 双维火星 → 七彩水晶七脉轮（每日 1 轮）→ 决战 `Darry Aurt`**：
  - [egypt-giza-world.html](egypt-giza-world.html)：实装**游戏内 24 分钟昼夜周期（显影 12 分钟 + 掩埋 12 分钟）**沙海麦田圈、黄金分割点（`0.618`）与摩斯密码解密，推开「外星精神力之门」。
  - [mars-world.html](mars-world.html)：实现“未开灵视门前荒凉无人山地 ↔ 开启后浮现非物质火星人与灵性火星圣城”双态切换；[fairy-cloud-castle.html](fairy-cloud-castle.html) 与 [forest-magic-cottage.html](forest-magic-cottage.html) 作为火星半隐藏创作者私域彩蛋世界。
  - [rainbow-crystal-world.html](rainbow-crystal-world.html)：实装自海底轮至顶轮的七脉轮逐层开启机制（**每开一轮需经过游戏时间 1 日方可开启下一轮**）。
  - 终局地堡决战半 AI 半机械三巨头（**`Darry Aurt`**、`Morpheus Jin`、`Victor Krall`），触发中央 AI **「曙光 Aurora」** 三轮心灵对话、万界全开与跨越虫洞结局。

### 2. ⬜ 全流程 12 幕 CG 过场动画（`CG-01 ~ CG-12`）与精彩剧情演绎
- 按 [story-ch.md](story-ch.md) / [story.md](story.md) 第五部分清单，制作或程序化渲染全 12 幕关键剧情 CG（如 `CG-01` 古老石拱苏醒、`CG-06` 多伦多地宫 `Harry Hinton` 谢顿式全息、`CG-08` 火星光体圣城显影、`CG-11` 赛博万界繁花盛开、`CG-12` 跨越星海虫洞迈向星际文明），配套独立高水准运镜与音效/旁白字幕。（`CG/index/` 下已有开篇视频素材，可作为第一幕的接入试点。）

### 3. ⬜ Cloudflare Pages + D1 线上联机与组队战斗真机回归
- 本地静态服务器（`python -m http.server`）下 `/api/player`、`/api/presence` 与 `/api/battle` 会返回 404/501，当前跨地图、Boss 与存档功能均已通过离线单机存储与 Node VM 测试。
- 部署至 Cloudflare Pages + D1 后（参见 [DEPLOY-CLOUDFLARE.md](DEPLOY-CLOUDFLARE.md) 与 [wrangler.toml](wrangler.toml)），需实际联调 [functions/api/player.js](functions/api/player.js)、[functions/api/presence.js](functions/api/presence.js) 与 [functions/api/battle.js](functions/api/battle.js)：
  - 在 Cloudflare D1 中为 `skillLevels`（支持突破到 `Lv.7`）、`equipRefines`（支持突破到 `+7`）、`bossClears`、`npcStages`、`habitState` 及新增跨界道具建立独立列或做好完整迁移回归。
  - 在 [battle-ghibli.html](battle-ghibli.html) 组队战中渲染联机好友的 3D 化身与实时施法特效，并完善组队邀请弹窗与全队战利品播报。

### 4. 🟡 其余世界地图的 3D RPG 玩法闭环
已接入 `WorldRpgEngine`（导师试炼、情报、草药、巡游野兽、Boss 封印与时空门）的世界：**风之河谷（自带引擎）、十里桃花谷、驯龙大师、梵高星空、清明上河图、东方赛博、埃及吉萨、火星红岩、七彩水晶、九霄天宫**。其中梵高 / 清明 / 吉萨 / 七彩水晶的导师与 Boss 仍以通用配置为主，需按剧本补齐专属解谜（见第 1 条）。

仍只有「集市贩子」弹窗、尚未接入引擎的 **4 张地图**：
- [candy-clay-world.html](candy-clay-world.html)（彩泥糖果世界 · 女童隐藏创客家园与跨界集市）
- [chocolate-world.html](chocolate-world.html)（巧克力工坊 · 男童隐藏创客家园与跨界集市）
- [fairy-cloud-castle.html](fairy-cloud-castle.html)（云端仙堡 · 火星半隐藏创作者私域）
- [forest-magic-cottage.html](forest-magic-cottage.html)（魔法森林小屋 · 火星半隐藏创作者私域）

### 5. ⬜ 通关后长效扩展：现实户外寻宝（类 Pokémon GO）与每日成长打卡小程序
- 在主线通关迈入星际文明后，按 [story-ch.md](story-ch.md) / [story.md](story.md) 第六章设计扩展：
  - **现实灵气户外寻宝（Reality Fieldwalk）**：基于运动步数 / 户外 GPS 探索解锁限定盲盒趣味装备、宠物皮肤与小屋家具；
  - **艾米七境每日打卡小程序**：包含每日数理棋艺、AI 挑错与脑力训练、七脉轮番茄专注计时、情绪天气冥想、阳光运动打卡五大长效伴学模块。

---

## 二、中优先级扩展与体验完善（P1）

### 6. ⬜ 年龄分层防沉迷时长守护（30/45 分钟）与三大单局节奏衔接机制
按已定稿并同步至 [story-ch.md](story-ch.md) 与 [story.md](story.md) 第六部分第 2 节的设计方案，后续需实装：
- **年龄分层每日时长上限**：`11–12 岁` 每日限时 **30 分钟**，`13–14 岁` 每日限时 **45 分钟**（存档已有 `playerAge` 字段可直接使用）。
- **「温和收工缓冲（Graceful Wind-Down）」计时器**：
  - 剩余 **5 分钟** 时由向导阿夏发出柔和晚风收工提醒；
  - **战斗/答题宽限保护**：若到点时正处于 Boss 战或数理答题进行中，允许完成当前这一场后再触发自动存档与休眠锁屏，避免强行断线挫败；
  - **按时收工激励**：顺畅下线自动奖励 `+5 金币 / 规律作息积分`，与风之河谷「工具归位 / 规律作息」习惯打通。
- **埃及吉萨 24 分钟游戏昼夜周期**：实装 [egypt-giza-world.html](egypt-giza-world.html) 时，将半日沙海麦田圈设为 **24 分钟游戏周期（显影 12 分钟 + 风沙掩埋 12 分钟）**，不绑定现实 12 小时。（注意：各世界的「白天 / 黄昏」氛围现已跟随本机时间切换，见 [game/world-view-options.js](game/world-view-options.js)；吉萨沙圈应使用独立的游戏内周期，避免两者互相干扰。）
- **七彩水晶世界与创客/炼化互补节奏**：第 6 章每日开启 1 枚脉轮（约 12–15 分钟）后，主动引导利用当日剩余 15–30 分钟额度前往糖果/巧克力小屋创作或备战第 8 章装备炼化。

### 7. 各世界时空门联动与 3D 模型精细化
- ✅ **各世界时空门「击败本域大Boss才点亮」联动推广**：引擎已统一「1 次 3 天 / 3 次永久」Boss 封印时空门；2026-11-29 修复了导师完成数永远计为 0 导致 Boss 永不苏醒的问题，并在世界加载时为缺失的导师情报自动补回。
- ⬜ **专属 3D 敌人与桃花谷水陆动态视觉强化**：
  - [battle-ghibli.html](battle-ghibli.html) 中已为东方赛博飞行器增加 `buildAircraftMesh`，但天界守卫、精灵花灵王、苍穹古龙、火焰魔君及零号机皇目前共用 `portal_boss` 通用高阶骨骼；后续可为每个族群 Boss、桃溪锦鲤水怪、火星熔岩傀儡绘制更高辨识度的专属 3D 实体造型或引入独立 `.glb` 模型（[game/glb-model-loader.js](game/glb-model-loader.js) 与 [assets/models/manifest.json](assets/models/manifest.json) 已有热替换插槽）。
  - ⬜ [oriental-cyberpunk-world.html](oriental-cyberpunk-world.html) 玩家飞升后撞击高空飞行器可触发空战；若能在主场景飞行器尾部额外叠加敌我雷达扫描圈，高空追逐锁定感会更直观。

### 8. 多角色扩展与相机构图微调
- ✅ **共享角色注册表与第 3 位以上角色**：[game/avatar-loader.js](game/avatar-loader.js) 已统一角色目录（休闲女孩、中式厨师 + 林克 / 塞尔达 / 春丽 GLB 角色），15 个世界顶栏共用同一角色下拉（[game/world-avatar-controller.js](game/world-avatar-controller.js)）；冒险男孩 / 萌系女孩 / 恐龙男孩 / 独角兽 4 个 GLB 已下架（旧存档回落为休闲女孩）。
- ⬜ 为男女童创客隐藏世界的解锁判定补充明确的角色性别 / 风格标签（目前以存档 `playerGender` 为准，角色本身无标签）。
- ⬜ 微调 [equipment.html](equipment.html) 切换为中式厨师时高厨师帽顶部与「角色切换：」胶囊之间的留白距离。

### 9. ⬜ 背包与草药炼化体验细化
- 在 [backpack.html](backpack.html) 物品栏补充草药按使用场合的分类筛选及直接购买/炼化快捷跳转。
- 将独立 [backpack.html](backpack.html) 的四象限分类整理拓展为可选分区折叠视图（当前已在 [backpack.html](backpack.html) 与场景内轻量背包 [game/backpack-ui.js](game/backpack-ui.js) 实现一键四象限排序、`+5% 移速` 增益及日常习惯手账）。

---

## 三、细节打磨与技术债优化（P2）

### 10. ⬜ `equipment.html` 与五芒星面板细化
- 左侧「左 3 右 3」装备图标槽增加移动端/触屏的点击预览弹窗，不再仅依赖桌面端 `mouseenter` 悬停。
- 在折叠展开的四大种族套装卡片中直接显示 6 部位完成状态图标与「一键穿戴套装」按钮。
- 东方赛博通关解锁 `+2` 突破（`+7` 炼化、`Lv.7` 技能）后，可为 `+6/+7` 档位补充专属流光徽章与更高一档的材料消耗/升阶数值梯度测试。

### 11. ✅ 脚本加载顺序全面统一
- 全站世界页已统一将 `equipment/*.js` 前置到 `game/player-store.js` 之前加载。

---

## 四、新增建议（2026-11-29）

> 来自本轮 HUD 统一、全世界 3D 角色、Boss 封印修复、视角选项精简与小怪补充过程中的观察。

### P0 · 稳定性与回归保障
- **12. 引擎 ↔ 存档接口的静态自检**：Boss 永远封印的根因是引擎调用了 `PlayerStore` 上不存在的 `getNpcStageProgress`，且外层有 `&&` 保护所以静默失败。建议加一个 Node 小脚本：扫描 `game/*.js` 与各世界 HTML 中所有 `Store.xxx(` / `PlayerStore.xxx(` 调用，比对 [game/player-store.js](game/player-store.js) 实际导出的方法名，不存在即报错；并纳入每次改动后的检查。
- **13. 提交一个开发用的世界巡检页**：本轮测试用的临时页面（以定时器替代 `requestAnimationFrame`，让世界在后台标签页也能加载完成，再逐项检查 HUD 布局、角色行走、机位与氛围）非常有效，测完已删除。建议整理为 `dev/world-check.html`（不随正式版发布），一键巡检 15 个世界：顶栏 / 面板无重叠、角色可选可走、机位 ≤ 5、氛围切换生效、控制台无报错。
- **14. 存档导入报告**：导入 JSON 后弹出一张「导入摘要」卡片（等级、金币、各世界情报 x/y、导师完成 x/y、Boss 通关次数、当前角色），让玩家与开发者一眼看出存档实际状态，避免误以为导入丢了数据；同时在游戏内提供「导出存档」按钮。

### P1 · 角色与场景体验
- **15. 城镇世界的角色墙体碰撞**：目前只有仙云古堡与森林小屋的角色会被墙挡住（沿用第一人称墙体碰撞）；其余世界角色与第一人称一样可以穿过建筑。可在各世界现有的建筑碰撞体（如驯龙大师 `castle.colliders`）基础上，为主要建筑补充圆形 / 矩形碰撞体传入 `mountWorldAvatar({ colliders })`。
- **16. 机位观景提示**：机位预设只用于观景（不移动玩家）。第三人称观景时角色可能走出画面，建议在屏幕边缘显示指向角色的小箭头，或在观景视角下给出「按 C 回到角色」的轻提示。
- **17. 森林小屋的角色比例**：小屋按较矮的第一人称视高（1.25）建造，3D 角色在室内显得偏大；可为该世界传入角色缩放参数，或为室内场景单独下调相机距离。
- **18. 洪崖洞补一套白天氛围**：洪崖洞是纯夜景，没有可切换的氛围，是唯一不跟随本机时间的世界；可补一套「江雾白昼」灯光，让 15 界体验一致。
- **19. 触屏 / 平板操作**：所有移动都依赖键盘（WASD / Q·E / Space），11–14 岁玩家常用平板。建议在 [game/world-avatar-controller.js](game/world-avatar-controller.js) 增加虚拟摇杆 + 跳跃 / 升降按钮，第一人称与角色模式共用。
- **20. 背景音乐补齐**：埃及吉萨、火星、仙云古堡、森林小屋、七彩水晶、九霄天庭、巧克力、洪崖洞尚无 BGM 曲目（[game/bgm-manager.js](game/bgm-manager.js) 只为 6 个世界配置了曲目），右下角音乐按钮在这些世界不出现。森林小屋自带的「♪ 配乐」可迁移为统一的音乐按钮。
- **21. 语言一致性**：仙云古堡与森林小屋打开时总是中文，不读取 URL 的 `?lang=`；糖果粘土世界没有语言切换。建议这三界与其他世界一样读取 `?lang=` 并接入共享 `I18N`。

### P2 · 技术债与性能
- **22. 抽取重复的第一人称漫游代码**：`installFirstPersonExplorer`（约 450 行）与 `createPortalAutoEntry` 在 15 个世界各有一份几乎相同的拷贝（本轮为它们统一打了同一处补丁）。建议抽到 `game/first-person-explorer.js` 与 `game/portal-auto-entry.js`，各世界只保留配置。
- **23. 清理遗留代码**：东方赛博旧版 `ThirdPersonAvatarController` 与隐藏的「出生角色」行、梵高世界未被调用的 `updateKeyboardNavigation`、`game/bgm-manager - Copy.js` 等可安全删除；`GLBmodels/` 中已下架的 4 个 GLB 文件也可移出发布目录以减小体积。
- **24. 本地联机接口降噪**：本地 `start.bat` 下云同步每隔几秒 `POST /api/*` 返回 501，控制台满屏报错会掩盖真正的问题。可在检测到本地静态服务器时暂停云同步，或在 `start.bat` 中改用支持 `/api` 的本地模拟服务（如 `wrangler pages dev`）。
- **25. 可行走表面索引的动态刷新**：角色可行走表面索引在世界加载后建一次，并自动剔除运动中的网格（船、车、风车等）。之后才显示出来的场景（如火星灵视态的圣城）不会被收录，需要在状态切换时调用重建；也可以让运动中的平台（船、云轨）作为可乘坐的载具。
- **26. 检查两只原有野兽的落点**：本轮巡检发现七彩水晶 `rc_sea_nw`（棱镜海蛇，`x -64, z -44`）的巡游圈大部分落在岸上，按水面高度 `waterY 0` 游动时会埋进地面；埃及吉萨 `egy_oasis_out`（`x 185, z -75`）的巡游圈压在开罗绿洲建筑上（地面高差约 11 m）。按要求本轮未改动原有野兽，建议把海蛇移到海里（如 `x -78, z -60`），绿洲蝎子移到绿洲外的空地。
- **27. 每界增加第三种小怪**：每界现在有 8 只巡游小怪，但只有 2 个品种（如驯龙的平原幼龙 / 翼龙潜行者）。可为每界补一种与地形呼应的新怪（如梵高「星夜萤火精」、清明「虹桥纸鸢妖」、吉萨「圣甲虫群」），让 8 个巡游点不那么重复。
- **28. 天庭云海上的飞行小怪**：天庭除了 6 座云台都是云海，小怪放在云海高度会被云团遮住，所以本轮新增的 4 只都放在云台上，每座外围云台各有 2 只。引擎里的普通野兽目前不支持悬浮高度（只有 Boss 读取 `flyOffsetY`）；若给普通野兽也加上 `flyOffsetY`，就可以让玉鹤在云台之间的云海上空盘旋。
- **29. 十里桃花谷补到 8 只**：本轮按要求只调整驯龙大师及之后的地图。十里桃花谷目前只有 5 只巡游小怪，若希望全线一致，可再补 3 只（东侧桃林外围、溪流下游、北侧山麓）。

---

## 附：已完成事项汇总

- [x] **物理移动修复**：修复第三人称卡墙角与 WASD/方向键松手无法实时停下/反向的问题。
- [x] **风之河谷大Boss与前置闭环**：实装 `4/4` 情报收集解锁Boss、未解锁时空石拱摆设化、3 次通关上限、1 次 3 天免战期、3 次永久开启与龙核提炼/锻造。
- [x] **四大族群 6 件套与 `equipment.html` 重构**：补齐龙族 6 部位与天/精/焰全 6 件套（2/4/6 加成），属性条 `(1)` 与左 3 右 3 纯图标悬停槽 `(2)` 移至左侧 3D 舞台，角色切换改为左侧顶部下拉框，四大套装改用默认收起的下拉面板，「Equip Wardrobe / 装备试衣间」命名同步更新。
- [x] **五大新增世界完整 RPG 实装**（[game/world-rpg-data.js](game/world-rpg-data.js)、[game/world-rpg-engine.js](game/world-rpg-engine.js)）：九霄天宫、十里桃花谷、驯龙大师、火星红岩基地、东方赛博世界（零号机皇随机神器并开启 `+7 / Lv.7` 突破）。
- [x] **跨页血蓝上限同步修复**：统一 `ghibli-valley.html`、`backpack.html`、`equipment.html` 与 `battle-ghibli.html` 的装备加成总上限显示与实时刷新。
- [x] **双语故事总纲与风之河谷三阶数理+习惯养成实装**（[story-ch.md](story-ch.md) / [story.md](story.md)、[game/habit-widgets.js](game/habit-widgets.js)）。
- [x] **14 个世界 HUD 统一为风之河谷布局（2026-11-29）**：[game/world-hud-layout.js](game/world-hud-layout.js)；左上标题卡、右上状态 / 角色 / 装备 / 集市 / 背包 / 地图 / 故事 / 语言 / 隐藏界面 + 键位提示、左下雷达与场景徽章、右下音乐 / 回到角色 + 机位氛围面板；页内切换语言同步共享 `I18N`。
- [x] **语言按钮统一为 En / 中（2026-11-29）**：15 个世界与首页地图。
- [x] **3D 角色推广至全部 15 个世界（2026-11-29）**：`mountWorldAvatar` + 可行走表面索引（道路、桥面、台阶、楼板），统一 WASD / ←→ / Q·E / Shift / Space 操控与回到角色；修复角色下拉悬停提示不随语言切换。
- [x] **修复世界 Boss 永远封印（2026-11-29）**：导师完成数恒为 0 的引擎错误，以及缺失导师情报的自动补回。
- [x] **视角与角色体验精简（2026-11-29）**：[game/world-view-options.js](game/world-view-options.js)；下架 4 个 GLB 角色、每界机位 ≤ 5、氛围改为白天 / 黄昏随本机时间切换、隐藏雾气按钮、新增「📸 角色特写」、机位预设只观景不移动玩家（第三人称镜头停留在预设视角、第一人称可回到站立点）、机位跳转后 4 秒内不触发野兽遭遇。
- [x] **全站 NPC 与行人手绘脸、导师身份服饰、U 键隐藏界面（2026-11-29）**：[game/beast-visuals.js](game/beast-visuals.js) 共享脸部贴图与 31 位导师服饰配件；10 个有行人的世界全部换上手绘脸；`U` 键显示 / 隐藏界面（`Hide UI (U)`）。
- [x] **每张 RPG 地图至少 8 只巡游小怪（2026-11-29）**：驯龙大师、火星、梵高、清明、埃及吉萨、七彩水晶、九霄天庭各由 4 只补到 8 只（东方赛博为高空 14 架巡逻飞行器，无需补）。
