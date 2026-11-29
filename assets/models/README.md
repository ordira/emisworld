# 3D `.glb` Model Assets Directory / 精细 3D 模型资源目录

Drop your high-detail `.glb` models (from **Tripo3D**, **Meshy**, **Tencent Hunyuan 3D**, **VRoid Studio**, **Mixamo**, or **Blender**) into this directory and register them in `manifest.json` so they load automatically across:
- **Valley of the Wind (`ghibli-valley.html`)**
- **3D Equipment & Dressing Room (`equipment.html`)**
- **Battle Arena (`battle-ghibli.html`)**

请将导出的精细 `.glb` 模型放入本目录并在 `manifest.json` 中登记，场景页、装备试衣间与战斗页即可自动加载。

---

## Folder Structure / 目录结构

```text
assets/models/
├── manifest.json          # Model registry / 模型配置清单
├── README.md              # This guide / 说明文档
├── avatars/               # Player character .glb files / 玩家角色模型
│   └── hero_girl.glb
└── beasts/                # Boss & monster .glb files / 大Boss与怪兽模型
    └── portal_warden.glb
```

---

## `manifest.json` Schema / 配置格式示例

```json
{
  "avatars": [
    {
      "id": "glb_wind_mage",
      "name": "风谷魔导士",
      "nameEn": "Wind Mage",
      "icon": "🧙",
      "url": "./assets/models/avatars/wind_mage.glb",
      "targetHeight": 1.68,
      "rotationY": 0,
      "waistHeightRatio": 0.55,
      "animMap": {
        "idle": "Idle",
        "walk": "Walk",
        "run": "Run",
        "cast": "Attack"
      }
    }
  ],
  "beasts": {
    "portal_warden": {
      "url": "./assets/models/beasts/zephyr_wyrm.glb",
      "targetHeight": 4.4,
      "rotationY": 1.5708,
      "animMap": {
        "idle": "Idle",
        "attack": "Roar",
        "hit": "Hit",
        "death": "Death"
      }
    },
    "boar": {
      "url": "./assets/models/beasts/wild_boar.glb",
      "targetHeight": 1.7,
      "rotationY": 1.5708
    }
  }
}
```

### Field Notes / 字段说明
- `url`: Relative path from project root (e.g. `./assets/models/beasts/zephyr_wyrm.glb`).
- `targetHeight`: Desired normalized height in Three.js meters (avatars ~`1.65`, regular beasts ~`1.7–2.3`, mid-boss ~`4.2–4.8`). The loader auto-centers X/Z and places feet on `y = 0`.
- `rotationY`: Optional yaw offset in radians if your `.glb` faces `-Z` or `+X` instead of `+Z`. (Note: in `battle-ghibli.html`, enemies face `-X` via `rotation.y = Math.PI`, so a `+Z`-facing beast `.glb` usually needs `rotationY: 1.5708` (`Math.PI/2`) or `-1.5708` depending on export orientation.)
- `waistHeightRatio`: Vertical height ratio (`0.55` default) where waist-sheathed swords/staffs attach.
- `animMap`: Optional explicit clip name overrides. If omitted, clips are auto-matched by keywords (`idle`, `walk`, `run`, `fly`, `cast`/`attack`, `hit`, `death`).

---

## Export Recommendations for Smooth WebGL Performance (Intel Iris Xe Friendly)
1. **Triangle Budget**: `10,000 – 45,000` triangles per character/boss (`<= 60k` max).
2. **Textures**: `1024×1024` or `2048×2048` embedded PNG/JPEG/WebP inside `.glb`.
3. **Draco Compression**: Supported automatically via Three.js `DRACOLoader`.
4. **Animations**: Export standard Mixamo / Blender NLA clips named `Idle`, `Walk`, `Run`, `Attack` (or `Cast`), `Hit`, `Death`.
5. **Instant Local Preview**: Open `equipment.html` via local HTTP server (`start.bat`) and click **`📂 .GLB`** in the top character bar to preview any `.glb` file from disk immediately before editing `manifest.json`!
