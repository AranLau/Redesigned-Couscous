# V4 结构说明与手工修改指南

## 1. 目录与数据流向

```text
assets/config.js       ──► 集中管理全站文案 (copy) 与规则参数 (rules)，内置独立默认表兜底
assets/seed_data.js    ──► 预置 12 个场景定义、135 个核心词根表与 7,810 条合并考纲词
assets/compiler.js     ──► 把词条按「核心词根树 -> 同源词干族 -> 场景原生微簇」分入 12 章
assets/gatekeeper.js   ──► 60 秒穿插抽查、词簇守门、三级词典发音与答题合成音效
assets/app.js          ──► 页面状态、事件委托、单行快速刷新与本地存储同步
assets/codec.js        ──► CET4V2: 2-bit Base64 进度存档码编解码（带 1 字节校验和）
assets/styles.css      ──► 基础排版、掉血护甲过渡动画与黑暗模式配色
scripts/build_mahavivo_packs.py ──► 可选离线工具：拉取上游词表并更新 seed_data.js
```

## 2. 日常改哪里最快

- **改标题、按钮文字、悬停提示或状态名（Safe / Hazy / Gap / Miss）**：打开 `assets/config.js`，改 `copy` 对应键的字符串。
- **改实战篮每次抽几个词、复测隔几题、守门抽几题、美音或英音**：打开 `assets/config.js`，改 `rules` 对应键的数值或选项。
- **改 12 个场景章节的名称或推荐聊天话题**：打开 `assets/seed_data.js` 顶部的 `window.SCENE_CHAPTERS_META`。
- **把某个词根挪去别的章节**：改 `assets/seed_data.js` 里 `window.ROOTS_META_135` 对应词根的 `sceneId`。
- **调黑暗模式颜色**：打开 `assets/styles.css` 下半部分的 `html.dark` 区块。
