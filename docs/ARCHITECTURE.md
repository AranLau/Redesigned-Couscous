# V4.6 框架文件说明与定制位置

## 1. 文件分工（配置 / 内核 / 语料三层分离）

```text
assets/config.js       人类配置真源：UI 文案 (copy)、运行参数 (rules，含 maxPerTree)、声明式词库 (decks)、
                       章节 Heading (sceneHeadings)、9 张背景抽卡池与去冲突叙事模板 (chaosDeck)、Ch00 词缀表
assets/seed_data.js    纯静态语料包：12 章机器分词表 (zh_keywords)、135 词根表、7,810 条预烘焙词条
assets/compiler.js     将词条归入词根组、同词干组与短词组（动态读取 config.js 的 decks 与 sceneHeadings）
assets/gatekeeper.js   底部抽查面板（同根/形近强干扰项、自评/验证分离、静默场景收益回写）、三层读音与音效
assets/app.js          顶栏气泡、词行局部刷新、灵动岛背景抽卡、静默时间重力 + 分层防扎堆抽词与本地持久化
assets/codec.js        CET4V2: 2-bit Base64 存档码编解码（始终按规范全量词库编码，兼容 Delta 模式）
assets/styles.css      单栏/双栏样式、圆点图标、深色模式、移动端固定气泡适配与过渡动画
scripts/build_mahavivo_packs.py  离线拉取上游词表并刷新 seed_data.js（不影响 config.js 里的 Heading）
```

## 2. 常见修改位置（5 分钟改造成你的静态背词框架）

- **改界面文字、提示或状态名（Safe / Hazy / Gap / Miss）**：改 `assets/config.js` 里的 `copy`。
- **改抽词数量、默认单双栏、复测间隔或美英口音**：改 `assets/config.js` 里的 `rules`。
- **替换或增删词库、修改 Delta 排除关系**：改 `assets/config.js` 里的 `decks`（内核自动遍历，无需改 `app.js` / `compiler.js`）。
- **改章节标题、副标题或关联主题语境（Heading 配置）**：改 `assets/config.js` 里的 `sceneHeadings`（机器分词 `zh_keywords` 留在 `seed_data.js`，互不覆盖）。
- **增删背景抽卡分类或改邪修/文游剧本模板**：改 `assets/config.js` 里的 `chaosDeck.scenarios` 与 `chaosDeck.promptTemplate`。
- **改 `Ch00` 词缀表内容**：改 `assets/config.js` 里的 `CH00_AFFIX_GROUPS`。
- **调整深浅色背景和边框颜色**：改 `assets/styles.css` 顶部的 `:root` 和 `html.dark` 变量。
