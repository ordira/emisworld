# 后续开发与优化建议（suggestions.md）

> 基于本对话全站五大世界 RPG 实装、风之河谷三阶习惯试炼改造，以及最新定稿的 **《Amy’s World · 艾米的奇幻世界》2076 成长主线剧本（中文版 [story-ch.md](story-ch.md) · 英文版 [story.md](story.md) · 接力清单 [tasks.md](tasks.md)）** 整理：按 `P0` / `P1` / `P2` 排序列出未完成开发项与长效扩展路线。

---

## 一、高优先级核心玩法与主线剧本落地（P0）

### 1. 按 [story-ch.md](story-ch.md) / [story.md](story.md) 落地主线章节、三阶 NPC 试炼与全 15 界因果连线
- **三阶渐进 + 沉淀等待 + 日常习惯式 NPC 试炼引擎（风之河谷已率先实装，待推广至其余 14 界）**：把“一轮答对即发全奖”的模式升级为三轮递进问答（观察数理 → 推演试错与温和容错鼓励 → 全局心法）+ 轮间冷却沉淀（支持散步等待或动手完成日常习惯实践提前融通）。
- **东方赛博深度剧情与「Harry Hinton」地下迷宫**：
  - 实装手作匠人墨匠、觉醒青少年思辨社、都市隐士玄微子；
  - 实装“多伦多大学 AI 展览馆地下层”与数理迷宫解谜（收集 `H·H` 线索 + **15 岁以下认证**），触发致敬哈里·谢顿“心智史学”与奥本海默自省的 **Harry Hinton 全息 AI 对话**，传递合理利用 AI、保持 Critical Thinking、拒绝 AI 完美主义的理念。
- **艺术三部曲 + 男女童专属隐藏创客世界 & 互通集市**：
  - 为 [van-gogh-world.html](van-gogh-world.html) 与 [qingming-shanghe-tu.html](qingming-shanghe-tu.html) 接入善良守护 Boss（星月画灵、汴水青麟）与沉浸式艺术剧情；
  - 艺术通关后按角色开启 **彩泥糖果世界（女童）** / **醇香巧克力世界（男童）**，实装个人艺术小屋建造、3D 手工/涂鸦创作与双世界互通玩家挂牌交易集市。
- **埃及 24 分钟沙圈解码 → 双维火星 → 七彩水晶七脉轮（每日 1 轮）→ 决战 `Darry Aurt`**：
  - [egypt-giza-world.html](egypt-giza-world.html)：实装**游戏内 24 分钟昼夜周期（显影 12 分钟 + 掩埋 12 分钟）**沙海麦田圈、黄金分割点（`0.618`）与摩斯密码解密，推开「外星精神力之门」。
  - [mars-world.html](mars-world.html)：实现“未开灵视门前荒凉无人山地 ↔ 开启后浮现非物质火星人与灵性火星圣城”双态切换；[fairy-cloud-castle.html](fairy-cloud-castle.html) 与 [forest-magic-cottage.html](forest-magic-cottage.html) 作为火星半隐藏创作者私域彩蛋世界。
  - [rainbow-crystal-world.html](rainbow-crystal-world.html)：实装自海底轮至顶轮的七脉轮逐层开启机制（**每开一轮需经过游戏时间 1 日方可开启下一轮**）。
  - 终局地堡决战半 AI 半机械三巨头（**`Darry Aurt`**、`Morpheus Jin`、`Victor Krall`），触发中央 AI **「曙光 Aurora」** 三轮心灵对话、万界全开与跨越虫洞结局。

### 2. 全流程 12 幕 CG 过场动画（`CG-01 ~ CG-12`）与精彩剧情演绎
- 按 [story-ch.md](story-ch.md) / [story.md](story.md) 第五部分清单，制作或程序化渲染全 12 幕关键剧情 CG（如 `CG-01` 古老石拱苏醒、`CG-06` 多伦多地宫 `Harry Hinton` 谢顿式全息、`CG-08` 火星光体圣城显影、`CG-11` 赛博万界繁花盛开、`CG-12` 跨越星海虫洞迈向星际文明），配套独立高水准运镜与音效/旁白字幕。
### 3. Cloudflare Pages + D1 线上联机与组队战斗真机回归
- 本地静态服务器（`python -m http.server`）下 `/api/player`、`/api/presence` 与 `/api/battle` 会返回 404/501，当前跨地图、Boss 与存档功能均已通过离线单机存储与 Node VM 测试。
- 部署至 Cloudflare Pages + D1 后（参见 [DEPLOY-CLOUDFLARE.md](DEPLOY-CLOUDFLARE.md) 与 [wrangler.toml](wrangler.toml)），需实际联调 [functions/api/player.js](functions/api/player.js)、[functions/api/presence.js](functions/api/presence.js) 与 [functions/api/battle.js](functions/api/battle.js)：
  - 在 Cloudflare D1 中为 `skillLevels`（支持突破到 `Lv.7`）、`equipRefines`（支持突破到 `+7`）、`bossClears` 及新增跨界道具建立独立列或做好完整迁移回归。
  - 在 [battle-ghibli.html](battle-ghibli.html) 组队战中渲染联机好友的 3D 化身与实时施法特效，并完善组队邀请弹窗与全队战利品播报。

### 4. 其余 9 张世界地图的 3D RPG 玩法闭环
截至目前，**风之河谷、九霄天宫、十里桃花谷、驯龙大师世界、火星红岩基地、东方赛博世界** 这 **6 大核心世界**已全面实装 3D NPC 问答情报、可采摘草药、3D 市集摊位、地形巡游小怪/高空飞行器交战、区域大Boss 及其对应机制。其余 **9 张探索地图** 目前仍只有「集市贩子」弹窗，待结合 [story-ch.md](story-ch.md) / [story.md](story.md) 剧本逐步接入 `WorldRpgEngine`、独家 Boss 与创客/解码互动：

- [hongyadong.html](hongyadong.html)（洪崖洞 · 秘密手作匠人据点）
- [qingming-shanghe-tu.html](qingming-shanghe-tu.html)（清明上河图 · 艺术天人合一与瑞兽 Boss）
- [candy-clay-world.html](candy-clay-world.html)（彩泥糖果世界 · 女童隐藏创客家园与跨界集市）
- [chocolate-world.html](chocolate-world.html)（巧克力工坊 · 男童隐藏创客家园与跨界集市）
- [egypt-giza-world.html](egypt-giza-world.html)（吉萨金字塔 · 半日沙圈、0.618 黄金分割与摩斯码精神门）
- [fairy-cloud-castle.html](fairy-cloud-castle.html)（云端仙堡 · 火星半隐藏创作者私域）
- [forest-magic-cottage.html](forest-magic-cottage.html)（魔法森林小屋 · 火星半隐藏创作者私域）
- [rainbow-crystal-world.html](rainbow-crystal-world.html)（虹彩水晶秘境 · 七脉轮每日 1 轮专注觉醒）
- [van-gogh-world.html](van-gogh-world.html)（梵高星空小镇 · 沉浸艺术与画灵 Boss）

### 5. 通关后长效扩展：现实户外寻宝（类 Pokémon GO）与每日成长打卡小程序
- 在主线通关迈入星际文明后，按 [story-ch.md](story-ch.md) / [story.md](story.md) 第六章设计扩展：
  - **现实灵气户外寻宝（Reality Fieldwalk）**：基于运动步数 / 户外 GPS 探索解锁限定盲盒趣味装备、宠物皮肤与小屋家具；
  - **艾米七境每日打卡小程序**：包含每日数理棋艺、AI 挑错与脑力训练、七脉轮番茄专注计时、情绪天气冥想、阳光运动打卡五大长效伴学模块。

---

## 二、中优先级扩展与体验完善（P1）

### 6. 年龄分层防沉迷时长守护（30/45 分钟）与三大单局节奏衔接机制
按已定稿并同步至 [story-ch.md](story-ch.md) 与 [story.md](story.md) 第六部分第 2 节的设计方案，后续需实装：
- **年龄分层每日时长上限**：`11–12 岁` 每日限时 **30 分钟**，`13–14 岁` 每日限时 **45 分钟**（主线预计分别约 36–42 天与 21–24 天通关；全收集约 48–56 天与 32–38 天）。
- **「温和收工缓冲（Graceful Wind-Down）」计时器**：
  - 剩余 **5 分钟** 时由向导阿夏发出柔和晚风收工提醒；
  - **战斗/答题宽限保护**：若到点时正处于 Boss 战或数理答题进行中，允许完成当前这一场后再触发自动存档与休眠锁屏，避免强行断线挫败；
  - **按时收工激励**：顺畅下线自动奖励 `+5 金币 / 规律作息积分`，与风之河谷「工具归位 / 规律作息」习惯打通。
- **埃及吉萨 24 分钟游戏昼夜周期**：实装 [egypt-giza-world.html](egypt-giza-world.html) 时，将半日沙海麦田圈设为 **24 分钟游戏周期（显影 12 分钟 + 风沙掩埋 12 分钟）**，不绑定现实 12 小时，确保固定晚间游玩 30 分钟的孩童必能观测与破译摩斯密码。
- **七彩水晶世界与创客/炼化互补节奏**：第 6 章每日开启 1 枚脉轮（约 12–15 分钟）后，主动引导利用当日剩余 15–30 分钟额度前往糖果/巧克力小屋创作或备战第 8 章装备炼化。

### 7. 五大新增世界的时空门联动与 3D 模型精细化
- **各世界时空门 3 次封印/3 天免战联动推广**：目前 [ghibli-valley.html](ghibli-valley.html) 的时空石拱严格绑定了 `boss_portal_warden`（未激活为摆设、通关 1 次开放 3 天、3 次永久开放）。其余 5 张新地图的 Boss 已接入 **本域 3/3 情报前置解锁** 才能挑战与现身，但地图内既有的时空传送门尚未同步改成「击败本域大Boss才点亮穿越」的封印态。
- **专属 3D 敌人与桃花谷水陆动态视觉强化**：
  - [battle-ghibli.html](battle-ghibli.html) 中已为东方赛博飞行器增加 `buildAircraftMesh`，但天界守卫、精灵花灵王、苍穹古龙、火焰魔君及零号机皇目前共用 `portal_boss` 通用高阶骨骼；后续可为每个族群 Boss、桃溪锦鲤水怪、火星熔岩傀儡绘制更高辨识度的专属 3D 实体造型或引入独立 `.glb` 模型。
  - [oriental-cyberpunk-world.html](oriental-cyberpunk-world.html) 玩家飞升后撞击高空飞行器可触发空战；若能在主场景飞行器尾部额外叠加敌我雷达扫描圈，高空追逐锁定感会更直观。

### 8. 多角色扩展与相机构图微调
- 目前 [avatar/](avatar/) 仅包含 `casual-girl.html` 与 `chinese-chef.html` 两个角色。建议在 [game/avatar-loader.js](game/avatar-loader.js) 中抽离共享角色注册表并扩充第 3/第 4 个角色，自动同步至 [ghibli-valley.html](ghibli-valley.html) 与 [equipment.html](equipment.html) 的下拉菜单（并为男女童创客隐藏世界选择提供明确角色性别/风格标签）。
- 微调 [equipment.html](equipment.html) 切换为中式厨师时高厨师帽顶部与「角色切换：」胶囊之间的留白距离。

### 9. 背包与草药炼化体验细化
- 在 [backpack.html](backpack.html) 物品栏补充草药按使用场合的分类筛选及直接购买/炼化快捷跳转。
- 将独立 [backpack.html](backpack.html) 的四象限分类整理拓展为可选分区折叠视图（当前已在 [backpack.html](backpack.html) 与 [ghibli-valley.html](ghibli-valley.html) 弹窗实现一键四象限排序、`+5% 移速` 增益及日常习惯手账）。

---

## 三、细节打磨与技术债优化（P2）

### 10. `equipment.html` 与五芒星面板细化
- 左侧「左 3 右 3」装备图标槽增加移动端/触屏的点击预览弹窗，不再仅依赖桌面端 `mouseenter` 悬停。
- 在折叠展开的四大种族套装卡片中直接显示 6 部位完成状态图标与「一键穿戴套装」按钮。
- 东方赛博通关解锁 `+2` 突破（`+7` 炼化、`Lv.7` 技能）后，可为 `+6/+7` 档位补充专属流光徽章与更高一档的材料消耗/升阶数值梯度测试。

### 11. 脚本加载顺序全面统一
- 部分地图页（如 [dragon-masters-world.html](dragon-masters-world.html)、[oriental-cyberpunk-world.html](oriental-cyberpunk-world.html)）仍将 `game/player-store.js` 放在 `equipment/*.js` 之前加载，建议全站统一将 `equipment/*.js` 前置到 `player-store.js` 之前。

---

## 附：本对话已完成事项汇总

- [x] **物理移动修复**：修复第三人称卡墙角与 WASD/方向键松手无法实时停下/反向的问题。
- [x] **风之河谷大Boss与前置闭环**：实装 `4/4` 情报收集解锁Boss、未解锁时空石拱摆设化、3 次通关上限、1 次 3 天免战期、3 次永久开启与龙核提炼/锻造。
- [x] **四大族群 6 件套与 `equipment.html` 重构**：补齐龙族 6 部位与天/精/焰全 6 件套（2/4/6 加成），属性条 `(1)` 与左 3 右 3 纯图标悬停槽 `(2)` 移至左侧 3D 舞台，角色切换改为左侧顶部下拉框，四大套装改用默认收起的下拉面板，「Equip Wardrobe / 装备试衣间」命名同步更新。
- [x] **五大新增世界完整 RPG 实装**（[game/world-rpg-data.js](game/world-rpg-data.js)、[game/world-rpg-engine.js](game/world-rpg-engine.js)）：
  - **九霄天宫**（[celestial-palace.html](celestial-palace.html)）：3 位天庭 NPC 情报、云海仙莲草药、3D 云霄仙商摊位、云海天兵/灵鹤巡逻怪、天族大Boss「天界圣殿守卫」。
  - **十里桃花谷**（[taohuagu.html](taohuagu.html)）：3 位桃林 NPC 情报、桃花灵露草、3D 桃花溪灵商摊位、**周边山上小怪**（桃山灵猿/花影妖狐）+ **水里水怪**（桃溪水魅/红莲锦鲤妖）、精灵大Boss「古林圣灵守卫」。
  - **驯龙大师**（[dragon-masters-world.html](dragon-masters-world.html)）：3 位训龙 NPC 情报、龙息炽草、3D 军需官摊位、**周边平地小怪**（原野幼地龙/旷野棘翼龙）、龙族大Boss「驯龙大统领 · 苍穹古龙」。
  - **火星红岩基地**（[mars-world.html](mars-world.html)）：3 位勘探 NPC 情报、火星炎晶花、3D 赤岩补给官摊位、**周边山区小怪**（赤岩铁蝎/峡谷熔岩傀儡）、炽焰大Boss「地心炽焰魔君」。
  - **东方赛博世界**（[oriental-cyberpunk-world.html](oriental-cyberpunk-world.html)）：3 位骇客 NPC 情报、纳米修复液、3D 霓虹黑市商摊位、**无地面小怪，必须飞起触碰高空巡逻飞行器触发空战**（[battle-ghibli.html](battle-ghibli.html) 含 3D 飞行器敌人造型）；高空大Boss「天枢赛博统帅 · 零号机皇」**无独立套装、随机掉落四大族群任意未拥有神器，并在通关后永久开启全装备炼化与技能修炼 `+2` 上限（最高 `+7 / Lv.7`）**。
- [x] **跨页血蓝上限同步修复**：统一 `ghibli-valley.html`、`backpack.html`、`equipment.html` 与 `battle-ghibli.html` 的装备加成总上限显示与实时刷新。
- [x] **双语故事总纲与风之河谷三阶数理+习惯养成实装**：将中文总纲更名为 [story-ch.md](story-ch.md) 并翻译地道英文版 [story.md](story.md)；升级风之河谷 4 位导师为「观察数理 → 沉淀/动手生活习惯 → 全局心法」三阶温和容错试炼，实装 [game/habit-widgets.js](game/habit-widgets.js) 四大日常秩序养成系统（每日工具归位 +4 攻、背包四象限整理 +5% 移速、24 小时时间表罗盘 +15 灵力、晨昏规律作息钟 +20 气血）。
