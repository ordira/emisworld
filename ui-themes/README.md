# UI themes · 界面主题

Themes for the "menu" screens: **equipment.html** (Wardrobe / 装备试衣间), **backpack.html** (Backpack / 背包), the **in-scene lite bag** (`game/backpack-ui.js`) and the **Market** modal (`game/market-merchant.js`). The lite bag and Market are on all 15 worlds.

| id | Name | Look |
| --- | --- | --- |
| `classic` | Classic · 经典 | The original parchment style (default) |
| `notebook` | Creative Notes · 创意手账 | A hand-drawn planner: grid paper, ink outlines, highlighter, washi tape, doodles. Fonts: Patrick Hand / Gochi Hand, ZCOOL KuaiLe for Chinese |
| `ghibli` | Meadow Tale · 风之绘本 | Ghibli-style 2D storybook game UI: painted sky, drifting clouds, meadows, parchment in wooden frames, chunky buttons. Fonts: Fredoka / Nunito |
| `console` | Neo Console · 未来主机 | Futuristic console HUD: navy glass, neon lines, corner brackets, chamfered buttons, segmented bars, hex slots. Fonts: Orbitron / Exo 2 |

Players switch with the **🎨** button (top bar, and inside the Market). The choice is saved in `localStorage` (`amys_world_ui_theme_v1`) and shared by every page. You can also add `?theme=console` to any URL.

## How it fits together

```
ui-themes/
  theme-manager.js   registry + switching + 🎨 picker   (GHIBLI_RPG.UITheme)
  ui-base.css        the component library + the TOKEN CONTRACT (= Classic defaults)
  themes/
    classic.css      tiny — Classic is the defaults
    notebook.css     tokens + decorations
    ghibli.css
    console.css
    _template.css    copy this to start a new theme
  _original-ui-backup/   the three files before the theme refactor
```

0. **One backpack, two places.** `game/backpack-ui.js` (`GHIBLI_RPG.BackpackUI`) draws every backpack view: stats, items, herbs, clues, quests, habits and profile. backpack.html uses it for the full page, and every world uses it for the pop-up lite bag. On a world page it opens instead of leaving the scene when the Bag button is clicked or **B** is pressed (Esc closes). Worlds without a Bag button get one next to Market. "↗ Full page" still opens backpack.html, and the world saves where the player stood first.
1. **Pages never hard-code colours.** All markup uses shared, namespaced classes: `.ui-btn`, `.ui-tab`, `.ui-card`, `.ui-tile`, `.ui-chip`, `.ui-bar`, `.ui-acc`, `.ui-step`, `.ui-toast`, `.ui-modal`… Page `<style>` blocks only do layout.
2. **Components only read tokens** (`--ui-primary-bg`, `--ui-card-radius`, `--ui-font`, …). The full list is at the top of `ui-base.css`.
3. **A theme is one CSS file** that overrides tokens under `:root[data-ui-theme="id"]` and may add decoration (washi tape, clouds, scanlines…).
4. **The 3D stage follows the theme.** `equipment.html` reads `--ui-stage-pedestal` and `--ui-stage-ring` and recolours the Three.js pedestal on every `ui-theme-change` event.
5. **Words live in one place per file.** `STR = { en: {…}, zh: {…} }` tables: `BackpackUI.STR` (full backpack + lite bag), `MarketMerchant.STR`, and the one at the top of equipment.html. Edit wording there, in both languages.
6. **Pop-ups share one shell.** Market and the lite bag both use `.ui-sheet` (head / nav / scrolling body / toast) from `ui-base.css`. A theme styles `.ui-sheet-head`, `.ui-sheet-title` and `.ui-sheet-avatar` once, and both pop-ups get it.

## Add a theme

1. Copy `themes/_template.css` to `themes/<id>.css`, replace `my-theme` with your id, change tokens.
2. Add one entry to `THEMES` in `theme-manager.js` (`id`, `name`, `nameEn`, `icon`, `css`, optional `fonts` URL, `swatch` colours).
3. Open `backpack.html?theme=<id>` to preview.

## Use on another page

```html
<link rel="stylesheet" id="ui-base-css" href="ui-themes/ui-base.css" />
<script src="ui-themes/theme-manager.js"></script>   <!-- in <head>, before content -->
...
<body class="ui-page">
<span id="theme-picker"></span>
<script>GHIBLI_RPG.UITheme.mountPicker(document.getElementById('theme-picker'));</script>
```

World pages don't need this: `market-merchant.js` and `backpack-ui.js` load the theme manager themselves. A world page only needs

```html
<script src="game/market-merchant.js"></script>
<script src="game/backpack-ui.js"></script>
```

The bag loads `world-rpg-data.js` and `habit-widgets.js` on demand if a world doesn't include them. Optional hooks: `BackpackUI.configure({ beforeLeave, onMoodSelect })` (the Valley uses both), `BackpackUI.openLite({ tab: 'herbs' })`. Any element with `data-bag-lite` opens the bag.

## Notes

- Web fonts come from Google Fonts. If they can't load (offline, or blocked in some regions), each theme falls back to system fonts: KaiTi (楷体) for Creative Notes, PingFang / Microsoft YaHei elsewhere. To self-host, change the `fonts` URL in `theme-manager.js`.
- The Habits tab is drawn by `game/habit-widgets.js` with inline colours. `console.css` ends with a small adapter that re-skins those for the dark theme.
- Motion (drifting clouds, scrolling holo grid, blinking step) switches off under `prefers-reduced-motion`.
