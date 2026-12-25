# Emi's World · 3D 新世界界面规范与 Agent 开发指南

本文档面向后续开发新 3D 世界页面的 AI Agent 与开发者，定义了在 **保持高水准程序化 3D / GLSL 视觉质量** 的同时，**100% 接入全站统一 HUD、集市、背包、装备、世界地图、故事卡、3D 主角、场景预设切换与日/暮色氛围切换** 的标准架构。

参考标杆实现：
- 页面与 HUD 壳层：[atlantis-world.html](./atlantis-world.html)
- 纯 3D 场景与着色器：[game/atlantis-scene.js](./game/atlantis-scene.js)
- 漫游控制与业务联动：[game/atlantis-voyage.js](./game/atlantis-voyage.js)

### 星际远航三站（亚特兰蒂斯 → 熔岩晶洞 → 阿尔法）

- 三站共用 [voyage-maps.js](./game/voyage-maps.js) 的地标、药材、巡逻及传送门配置，[voyage-trials.js](./game/voyage-trials.js) 提供每站四位导师。先加载 `world-rpg-data.js` 与 `voyage-trials.js`，再加载 `voyage-maps.js`。战斗数据 `voyage-combat.js` 紧跟基础数据，`voyage-models.js` 在 `beast-visuals.js` 之后加载。
- [voyage-rpg.js](./game/voyage-rpg.js) 连接任务手记、世界 RPG 引擎和时空隧道。曙光终章后从地图进入亚特兰蒂斯，依次首胜解锁后续剧情。直接打开未解锁的页面可以看景和点生物，不发试炼及战斗奖励。每站完成 4/4 导师后挑战 Boss；前两次胜利各开门 72 小时，第三次永久开放。
- 晶洞与阿尔法共用 [voyage-explore.js](./game/voyage-explore.js)。底栏保留五个观景机位，图鉴内提供全部地标与生物特写。观景不传送角色。晶洞的发光导师使用原生生物模型，点身体看图鉴并可继续交谈，点标牌直接交谈。海沟的三段回声和四位导师分别计数。
- **快捷键**：`WASD` 移动，`Shift` 加速，`Q/E` 上升/下降，`C` 回到角色，`F` 互动，`K` 任务，`J` 手记/图鉴，`B` 背包，`N` 集市，`I` 装备，`G` 地图，`M` 音乐/潮音，`H/U` 隐藏或恢复界面。触屏端从「视角」展开手记和任务。

---

## 1. 推荐「三文件拆分」架构（兼顾高画质生成与统一 UI）

新增世界 `<world-id>`（如 `atlantis-world`）时，**不要**把数千行 CSS、UI 逻辑和 Three.js 代码塞进单个 HTML 文件，而应拆成职责纯粹的 3 个文件：

| 文件路径 | 职责边界 | 核心禁忌 |
| --- | --- | --- |
| `<world-id>.html` | 加载遮罩、`<canvas>`、标准 HUD 占位 DOM、`<script type="importmap">`、底部公共脚本链 | 不写内联大段 3D 逻辑，不硬编码与 `world-hud-layout.js` 冲突的绝对定位按钮栏 |
| `game/<world-id>-scene.js` | **纯图形学与 3D 场景构建**：几何体、程序化噪声贴图、GLSL `ShaderMaterial` / PBR 材质、`InstancedMesh` 批处理、角色补光灯、碰撞与地面高度函数 | **零 DOM 读写**，把全部 Token 与推理预算留给曲面建模、焦散/体积光/大气散射与日暮色过渡 |
| `game/<world-id>-voyage.js` | `OrbitControls`、第一人称漫游、`WorldAvatarController` 3D 角色挂载、5 个机位预设飞行、日/暮切换、中英双语、音效及本世界专属玩法（如手记/线索） | 不重复造背包/集市/装备轮子，直接调用 `GHIBLI_RPG` 公共模块 |

### `game/<world-id>-scene.js` 标准返回契约

```js
(function (game) {
  'use strict';

  game.createMyWorldScene = function (THREE, renderer) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 300);

    // 重要：若全场景采用自定义 ShaderMaterial，仍需放置一组 HemisphereLight + DirectionalLight，
    // 用于照亮 WorldAvatarController 加载的 3D 玩家角色与穿戴装备（自定义 ShaderMaterial 不受其影响）。
    const hemiLight = new THREE.HemisphereLight(0x8ae8ff, 0x1e3f58, 1.35);
    const dirLight = new THREE.DirectionalLight(0xfff4dc, 1.5);
    dirLight.position.set(20, 45, -15);
    scene.add(hemiLight, dirLight);

    // ... 构建程序化地形、建筑、植被、水体与自定义着色器 ...

    return {
      scene,
      camera,
      groundAt(x, z) { /* 返回 (x, z) 处可供 3D 角色站立的地面/台阶高度 y */ },
      constrain(pos) { /* 限制第一人称相机边界与防穿模 */ },
      resolveAvatar(pos) { /* 限制第三人称角色水平碰撞边界并返回 pos */ },
      setMood(moodKey, instant) { /* 'day' | 'dusk'：切换或平滑插值着色器与角色补光色温 */ },
      render(seconds, extraState) {
        // 更新时间 uniform、生物/粒子动画并执行 renderer.render(scene, camera)
      }
    };
  };
})(window.GHIBLI_RPG = window.GHIBLI_RPG || {});
```

---

## 2. 全站统一四象限 HUD 布局契约（`game/world-hud-layout.js`）

所有世界页面（除基准页 `ghibli-valley.html` 外）均在 `<body>` 末尾加载 `game/world-hud-layout.js`。该模块会自动创建四个固定容器（`#uhud-tl`、`#uhud-tr`、`#uhud-bl`、`#uhud-br`），并将页面元素与公共模块注入的按钮统一归位为「风之河谷」标准布局：

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [左上 #uhud-tl]                              [右上 #uhud-tr -> #uhud-top]    │
│  .hud-header 标题卡片                         Lv.X·❤️·💰 | 🧍角色/第一人称 | │
│  • h1 标题 + .hud-tag 章节标签                🛡️装备 | 🏮集市 | 🎒背包 |     │
│  • p 场景看点副标题                           🌍地图 | 📖故事 | En/中 | 隐藏 │
│  • .telemetry-bar 方位/高度(水深)/当前氛围    [键鼠操作提示条 #hud-hints]    │
│                                                                              │
│                                                                              │
│                          ( 3D 场景中央交互区 )                               │
│                  靠近交互点浮窗：bottom: calc(24px + var(--uhud-br-h, 96px)) │
│                                                                              │
│ [左下 #uhud-bl]                              [右下 #uhud-br]                 │
│  • #rpg-radar 任务/线索进度雷达               • 📸角色特写 + 🎯聚焦角色(C)   │
│  • .uhud-badge 世界名·程序化说明 + #fps-badge • .uhud-panel 底部控制面板：   │
│    (触屏端此角自动显示虚拟摇杆与 Q/E 升降键)    [5个场景切换] | [氛围:日/暮] │
│                                                 + 专属手记/音效/巡航/流畅模式│
└──────────────────────────────────────────────────────────────────────────────┘
```

### 页面 HTML 必须提供的标准选择器与不变量

1. **`<head>` 中必须包含 `importmap`**（`game/glb-model-loader.js` 内部通过裸模块名 `'three/addons/...'` 加载 GLB 角色与装备）：
   ```html
   <script type="importmap">
     {
       "imports": {
         "three": "https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js",
         "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/"
       }
     }
   </script>
   ```
2. **左上标题卡**：直接作为 `body > .hud-header` 放置，内部包含 `<h1>`、`<p>` 及可选 `.telemetry-bar`。
3. **右上与氛围源容器**：直接作为 `body > .hud-top-right` 放置，内部包含：
   - 日/暮氛围按钮：`<button class="hud-btn active" data-mood="day" id="btn-mood-day">...</button>` 与 `<button class="hud-btn" data-mood="dusk" id="btn-mood-dusk">...</button>`
   - 页面辅助按钮（如手记 `#btn-journal`、环境音 `#btn-audio`、自动巡航 `#btn-orbit`、流畅模式 `#btn-eco`）：`world-hud-layout.js` 会自动将它们移入右下 `.uhud-panel` 面板中，紧跟在场景预设与暮色切换之后。
   - 隐藏界面源按钮：`id="btn-hide-hud"`（点击切换 `document.body.classList.toggle('hud-hidden')`；右上角统一按钮 `#uhud-btn-hide` 与快捷键 `U` / `H` 会自动联动）。
   - **语言切换按钮（关键不变量！）**：必须使用 `id="btn-lang"`，且 **中文状态下按钮文字必须为 `'En'`**（不含汉字），**英文状态下按钮文字必须为 `'中'`**（含汉字）。`world-hud-layout.js` 与 `world-view-options.js` 会通过监听 `#btn-lang` 的文本内容自动判断当前页面语言并同步集市/背包/地图/氛围按钮文案。
   - 帧率徽章：`id="fps-badge"`（自动归入左下 `.uhud-badge`）。
4. **左下雷达**：`<div id="rpg-radar" class="hud-layer">...</div>`。
5. **底部机位预设与键位提示**：直接作为 `body > .hud-bottom` 放置：
   - `.hud-controls` 内放 **最多 5 个** `data-cam="..."` 机位切换按钮（由 `world-hud-layout.js` 归入右下 `.uhud-panel` 左侧主区）。
   - `#hud-hints.hud-hints` 放键位提示（自动归入右上功能栏正下方，窄屏自动隐藏）。
6. **世界专属居中浮窗防遮挡**：若有拾取/回声提示（如 `#observe`），使用 `bottom: calc(24px + var(--uhud-br-h, 96px)); left: 50%; transform: translateX(-50%);`，借助 `world-hud-layout.js` 实时维护的 CSS 变量 `--uhud-br-h` 永远避开底部面板。

---

## 3. 底部场景切换与暮色切换规范（`game/world-view-options.js`）

全站遵循统一的观景与光影规则（见 `game/world-view-options.js`）：

1. **最多 5 个精选场景切换预设（`data-cam`）**：
   - 第 1 个固定为全景俯瞰（`panorama` 或 `overview`），其余 3～4 个对应本世界核心地标。
   - 在 `WorldViewOptions.setPresets(CAMERA_PRESETS)` 中传入 `{ [camKey]: { pos: [x, y, z], target: [tx, ty, tz] } }`。
   - 预设仅用于观景巡礼：第三人称下相机飞往地标而角色留在原地，按 `C`（聚焦角色）或点击 `📸 角色特写` 即可回到主角身后/正面肖像机位。
2. **双态日/暮色切换（Daylight ↔ Sunset/Dusk）**：
   - 页面提供两个 `data-mood` 按钮（如 `#btn-mood-day` 白昼晴光、`#btn-mood-dusk` 暮色/黄昏），并在 `game/world-view-options.js` 的 `CONFIG` 中注册：
     ```js
     '<world-id>.html': {
       keep: ['panorama', 'spotA', 'spotB', 'spotC', 'spotD'],
       mood: { type: 'buttons', day: '#btn-mood-day', sunset: '#btn-mood-dusk', all: '[data-mood]' }
     }
     ```
   - `world-view-options.js` 会自动根据玩家本地时间（`06:00–17:29` 白昼，其余时段暮色）初始化氛围，并在底部面板生成统一的 `氛围: <当前名称>` 切换按钮，支持随时手动一键切换日/暮光影。
   - 3D 场景中的 `setMood(moodKey)` 应同时更新天空/水体/雾效着色器色温、直射光角度与发光材质强度，避免只改 UI 文字而画面无变化。

---

## 4. 集市、背包、装备、地图、故事与角色脚本加载顺序

在 `<world-id>.html` 的 `</body>` 前，严格按以下顺序引入脚本：

```html
<!-- 1. 核心数据、衣橱六部位装备库与玩家存档 -->
<script src="game/ghibli-rpg-data.js?v=20261222-atlantis"></script>
<script src="equipment/weapons.js?v=20261212-canglan1"></script>
<script src="equipment/tops.js?v=20261212-canglan1"></script>
<script src="equipment/pants.js?v=20261212-canglan1"></script>
<script src="equipment/boots.js?v=20261212-canglan1"></script>
<script src="equipment/flyers.js?v=20261212-canglan1"></script>
<script src="equipment/accessories.js?v=20261212-canglan1"></script>
<script src="equipment/equipment-manager.js?v=20261213-heroesfit2"></script>
<script src="game/player-store.js?v=20261222-atlantis"></script>
<script src="game/age-quiz-bank.js?v=20261211-quiz-en1"></script>

<!-- 2. 嵌入式集市弹窗、场景内轻量背包(含地图/故事按钮自动挂载)与章节开场卡 -->
<script src="game/market-merchant.js?v=20261222-atlantis"></script>
<script src="game/backpack-ui.js?v=20261220-batch1"></script>
<script src="game/story-openings.js?v=20261222-atlantis"></script>

<!-- 3. 3D 角色加载器、第三人称/第一人称控制器与多人同屏 -->
<script src="game/glb-model-loader.js?v=20261212-advboy1"></script>
<script src="game/avatar-loader.js?v=20261212-opt1"></script>
<script src="game/world-avatar-controller.js?v=20261212-opt1"></script>
<script src="game/multiplayer-sync.js?v=20261218-coop1"></script>
<script src="game/beast-visuals.js"></script>

<!-- 4. 本世界专属纯 3D 场景与漫游交互模块 -->
<script src="game/<world-id>-scene.js"></script>
<script src="game/<world-id>-voyage.js"></script>

<!-- 5. 统一四象限 HUD 布局、五机位/日暮规则与移动端触屏摇杆（必须放在最后） -->
<script src="game/world-hud-layout.js?v=20261217-lv30a"></script>
<script src="game/world-view-options.js?v=20261222-atlantis"></script>
<script src="game/mobile-controls.js"></script>
```

> **提示**：若该世界还需要完整的野外草药采集、导师三阶答题与巡逻野兽遭遇战，可在第 2 组之后额外引入 `game/bgm-manager.js`、`game/world-rpg-data.js`、`minigames/minigame-host.js`、`game/npc-manager.js` 与 `game/world-rpg-engine.js`（参考 `celestial-palace.html`）。若该世界为纯探索/解谜秘境且自带环境音合成（如 `atlantis-world.html`），按上方精简链引入并在 `<world-id>-voyage.js` 中调用 `GHIBLI_RPG.MarketMerchant.mountHudButton({ mapId: '<world-id>' })` 即可自动集齐 `Lv状态 · 角色切换 · 🛡️装备 · 🏮集市 · 🎒背包 · 🌍地图 · 📖故事 · 语言 · 隐藏界面`。

---

## 5. 新增世界必改公共注册表 Checklist（共 5 处）

每次新增 `<world-id>.html` 时，Agent **必须同步检查并补充以下 5 个公共注册点**，否则背包弹窗、装备页返回链接或日暮切换将无法识别新页面：

1. **[game/ghibli-rpg-data.js](./game/ghibli-rpg-data.js)**
   - 在 `WORLD_PAGES` 中注册 `'<world-id>.html': { zh: '中文名', en: 'English Name', sceneId: '<world-id>' }`（**关键**：`NAV.getCurrentWorldFile()` 依赖此表校验合法性；未注册时 `backpack-ui.js` 不会挂载 `🎒背包` / `🌍地图` 按钮，`equipment.html?return=...` 也无法跳回本世界）。
   - 在 `BATTLE_PAGES` 中补充 `'<world-id>'` 与 `'<world-id>.html'` 对应的战斗页路径（无专属战斗场时指向相近主题战斗页作为安全兜底）。
2. **[game/market-merchant.js](./game/market-merchant.js)**
   - 在 `MAP_MERCHANTS` 中添加 `'<world-id>'` 专属集市掌柜图标、中英文店名与欢迎词。
   - 在 `WORLD_ORIGIN_LABELS` 中添加 `'<world-id>'` 产地标签，并在世界脚本中调用 `MarketMerchant.mountHudButton({ mapId: '<world-id>' })`。
3. **[game/story-openings.js](./game/story-openings.js)**
   - 在 `SCENES` 与 `CG_CATALOG` 中添加 `'<world-id>'` 章节卡片配置（注册后 `backpack-ui.js` 会自动在右上角生成 `📖 故事` 按钮）。
4. **[game/world-view-options.js](./game/world-view-options.js)**
   - 在 `CONFIG` 中添加 `'<world-id>.html'` 的 `keep`（最多 5 个 `data-cam` 键名）与 `mood`（日/暮按钮选择器）。
5. **[game/player-store.js](./game/player-store.js) 与 [index.html](./index.html)**
   - 在 `isWorldUnlocked(worldId, activeMapId)` 中定义解锁条件，并在 `index.html` 世界地图锚点列表中添加入口与中英文简介。

---

## 6. 交互防冲突与验收清单

开发完成后，请逐项自检：
- [ ] **弹窗按键隔离**：当集市（`#ghibli-merchant-modal.is-open`）、轻量背包（`#bag-lite-modal.is-open`）、故事卡（`#amys-scene-opening-modal`）或原生 `<dialog>` 打开时，暂停 `WASD / Q / E / F / H` 等漫游快捷键。
- [ ] **右上角 9 槽齐全**：确认右上角依次显示 `Lv状态`、`角色/第一人称下拉框`、`🛡️ 装备`、`🏮 集市`、`🎒 背包`、`🌍 地图`、`📖 故事`、`En/中`、`隐藏界面 (U)`。
- [ ] **场景内弹窗与跨页返回**：点击 `🏮 集市` 与 `🎒 背包`（或按 `B`）均在当前 3D 画面上直接弹出主题面板；点击 `🛡️ 装备` 跳转 `equipment.html?return=<world-id>.html` 后点返回能回到本世界并跳过加载遮罩（`html.amys-skip-loader`）。
- [ ] **底部场景与暮色切换**：确认右下 `.uhud-panel` 面板中 5 个场景按钮均可平滑飞往目标地标，`氛围: ...` 按钮可在白昼与暮色两套 3D 光影间实时切换。
- [ ] **中英双语同步**：点击 `#btn-lang` 时，左上标题、遥测栏、右上全部按钮、左下雷达与徽章、右下预设与氛围文案同步切换且无残留错位。
