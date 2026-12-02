# V3 架构与二次改造地图（Scene × Intact Derivative Tree × Tactical Gatekeeper）

## 1. 数据流向全景（一眼看懂无黑盒）

```text
[mahavivo 四套词表: CET4_edited / CET6_edited / TOEFL / TOEFL_delete_CET4+6]
           │  (支持 ① 静态预烘焙 7,810 词  ② 浏览器 CDN 自动拉取+IndexedDB缓存  ③ 本地拖入 .txt/.csv)
           ▼
   parseMahavivoText()  ──► 自动兼容 UTF-8 / GB18030，清洗字母分节符与提取音标释义
           │
           ▼
compileWordsToSceneHierarchy()  ──► 两阶段形态学与场景分桶引擎 (assets/compiler.js)
   ├── Stage 1: 命中 135 核心词根 ──► 整棵树完整归入唯一主场景章 (Ch01–Ch11)，绝不跨章拆碎
   └── Stage 2: 剩余词条 ──► 同源词干折叠为「🌿同源派生族」，独立短词按释义关键词分入场景「💬原生微簇」
           │
           ▼
   V3 穿插验收与守门引擎 (assets/gatekeeper.js · 0 KB 外部媒体体积)
   ├── 实战篮 60 秒穿插验收关：答错/看提示自动垫 2 个同篮间隔词后单次复测（防短时回声假熟）
   │    ├── 一次盲答破甲 ──► 记入 🔘稳 (1)
   │    ├── 复测救回破甲 ──► 降级记入 🟡夹 (2) 留待后续巩固
   │    └── 复测仍未破甲 ──► 锁入 🔴盲 (3) 并保留在实战篮内
   ├── 大树 3 词守门微抽查：词数 ≥ 6 的派生树点「整树稳了」时先抽 3 个高危/进阶派生词核验
   ├── 独立曾错印记账本：localStorage 持久保留「⚡曾错」闪电橙标，完全不增加 2-bit 存档码体积
   └── 三态外观与无文件反馈：顶栏「明亮 / 黑暗 / 系统（默认）」防闪白切换 + 双层掉血残影条 + Web Audio 合成音效
           │
           ▼
   appState.ledger (跨词库共享掌握字典)  ◄──►  encodeDeckSaveKey() (CET4V2: 2-bit Base64 存档码)
```

## 2. 想改哪里动哪里（最小迭代锚点）

- **想调整 12 个场景章节的标题、聊天语境或关键词权重**：直接改 `assets/seed_data.js` 顶部的 `window.SCENE_CHAPTERS_META`。
- **想把某棵词根树挪到另一个场景章**：修改 `window.ROOTS_META_135` 对应词根的 `sceneId`（如 `"Ch05"` 改为 `"Ch01"`），整棵树会自动搬家。
- **想调整每次「实战篮」抽取的词数上限（默认 12–15 词）**：打开 `assets/app.js`，搜索 `function drawSmartDailyBasket`，修改 `TARGET_MIN = 12` 与 `TARGET_MAX = 15`。
- **想调整穿插复测间隔词数或大树守门触发阈值（默认 ≥ 6 词抽 3 词）**：打开 `assets/gatekeeper.js` 搜索 `enqueueInterleavedRetest` 或 `pickTreeBossWords`。
- **想微调黑暗模式配色变量**：打开 `assets/styles.css` 底部的 `html.dark` 规则块。
