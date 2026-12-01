# V2 架构与二次改造地图（Scene × Intact Derivative Tree）

## 1. 数据流向全景（一眼看懂无黑盒）

```text
[mahavivo 四套词表: CET4_edited / CET6_edited / TOEFL / TOEFL_delete_CET4+6]
           │  (支持 ① GitHub Actions 预烘焙  ② 浏览器 CDN 自动拉取+IndexedDB缓存  ③ 本地拖入 .txt)
           ▼
   parseMahavivoText()  ──► 自动兼容 UTF-8 / GB18030，清洗字母分节符与提取音标释义
           │
           ▼
compileWordsToSceneHierarchy()  ──► 两阶段形态学与场景分桶引擎 (assets/compiler.js)
   ├── Stage 1: 命中 135 核心词根 ──► 整棵树完整归入唯一主场景章 (Ch01–Ch11)，绝不跨章拆碎
   └── Stage 2: 剩余词条 ──► 同源词干折叠为「🌿同源派生族」，独立短词按释义关键词分入场景「💬原生微簇」
           │
           ▼
   appState.ledger (跨词库共享掌握字典)  ◄──►  encodeDeckSaveKey() (2-bit Base64 存档码)
           │
           ▼
   每日闭环：树头一键「🔘整树稳了」 / 「🎯抽 12–15 词实战篮」 / 聊完「✅一键批量转稳」
```

## 2. 想改哪里动哪里（最小迭代锚点）

- **想调整 12 个场景章节的标题、聊天语境或关键词权重**：直接改 `assets/seed_data.js` 顶部的 `window.SCENE_CHAPTERS_META`。
- **想把某棵词根树挪到另一个场景章**：修改 `window.ROOTS_META_135` 对应词根的 `sceneId`（如 `"Ch05"` 改为 `"Ch01"`），整棵树会自动搬家。
- **想调整每次「实战篮」抽取的词数上限（默认 12–15 词）**：打开 `assets/app.js`，搜索 `function drawSmartDailyBasket`，修改 `TARGET_MIN = 12` 与 `TARGET_MAX = 15`。
- **想改复制给 AI 的 `@gmw` 陪聊提示词**：打开 `assets/app.js`，搜索 `function buildBasketChatPrompt`。
