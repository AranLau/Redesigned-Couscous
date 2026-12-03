# V4 文件说明与修改位置

## 1. 文件分工

```text
assets/config.js       页面文字 (copy)、36 个常用词缀表与运行参数 (rules)
assets/seed_data.js    12 个章节信息、135 个词根表与 7,810 条合并考纲词
assets/compiler.js     将词条归入词根组、同词干组与短词组
assets/gatekeeper.js   底部抽查面板、词典读音与按键音效
assets/app.js          顶栏气泡、词行状态更新、快捷键与本地存储
assets/codec.js        CET4V2: 2-bit Base64 存档码编解码
assets/styles.css      单栏/双栏样式、圆点图标、深色模式与过渡动画
scripts/build_mahavivo_packs.py  离线拉取上游词表并生成 seed_data.js
```

## 2. 常见修改位置

- **改界面文字、提示或状态名（Safe / Hazy / Gap / Miss）**：改 `assets/config.js` 里的 `copy`。
- **改抽词数量、默认单双栏、复测间隔或美英口音**：改 `assets/config.js` 里的 `rules`。
- **改 `Ch00` 词缀表内容**：改 `assets/config.js` 里的 `CH00_AFFIX_GROUPS`。
- **改 12 个章节标题或聊天话题**：改 `assets/seed_data.js` 顶部的 `window.SCENE_CHAPTERS_META`。
- **调整深浅色背景和边框颜色**：改 `assets/styles.css` 顶部的 `:root` 和 `html.dark` 变量。
