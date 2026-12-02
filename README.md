# Redesigned-Couscous · 四六级 & 托福「12大场景 × 派生树」控制论快筛台 (V3)

> **在线试玩地址（开启 Pages 后生效）**：`https://aranlau.github.io/Redesigned-Couscous/`

> **数据源对齐 [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master) · 12 大场景分章 · 135 棵完整词根派生树 · 12–15 词微批次实战篮 · 跨考纲共享账本**

一套把「全量考纲主数据对账」与「每日 30 分钟 `@gmw` 场景语境消化」彻底闭环的零后端静态 Web 工具。

## 核心架构升级（V2）

1. **四级梯度词库 + 跨考纲共享掌握账本**
   - 直接对接 [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master) 四套核心词单：
     - `Lv.1`：`CET4_edited.txt`（四级考纲全集）
     - `Lv.2`：`CET6_edited.txt`（六级考纲全集，支持一键开启**「仅看六级净增词」**自动过滤四级重叠词）
     - `Lv.3`：`TOEFL.txt`（托福考纲全集，支持一键开启**「仅看托福净增词」**）
     - `Lv.4`：`TOEFL_delete_CET4+6.txt`（作者原版剔除四六级重叠词后的**纯托福核心攻关词单**）
   - **一次确权，终身免审**：底层掌握状态按单词小写键入跨词库共享账本——在四级里点过 `🔘稳了` 的词，切到六级或托福时自动标为已掌握。
2. **12 大场景分章 × 完整派生树（拒绝两张皮，拒绝碎裂词根）**
   - **L1 场景大章（Ch01–Ch12）**：前 3 章先排本命高共鸣场景（系统与控制调节 / 规则与权力博弈 / 感知与情绪缓冲），后 9 章覆盖学术论证、因果趋势、度量核验、商业配置、工程物理、科研实验、社会协同、自然生态与高频熟词僻义底座。
   - **L2 保派生树完整**：135 个拉丁/希腊核心词根各自完整归入唯一主场景章（同时自动折叠常规英语同源词族，如 `govern / government / governor`），认识词根即可点树头 **`🔘 整树稳了`** 一键放行整串同根词；无法拆词根的原生短词自动聚为每组 8 词的**场景微簇**。
3. **内置每日 30 分钟三步使用方案（SOP 焊死在顶栏）**
   - **① 扫树快筛（5 分钟）** → **② 点「🎯 从本章盲区抽 12–15 词入篮」复制场景陪聊指令（20 分钟 `@gmw` 对话）** → **③ 回看板点「✅ 本篮已消化 · 一键批量转稳」（10 秒销账）**。

## V3 配置解耦升级（DSH 点分命名 `assets/config.js` · 文案与规则一处掌控）

借鉴 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 的点分命名空间字典与运行参数分层设计，新增零构建集中配置中心 `assets/config.js`：

- **🗂️ 双抽屉点分结构（`copy` + `rules`）**：所有顶栏标题、按钮文案、`title` 悬停提示统一归入 `copy`（如 `'header.theme.tooltip'`、`'gatekeeper.boss.title'`），而实战篮词数上下限（`12–15`）、穿插复测间隔词数（`2`）、大树守门触发阈值（`≥ 6 词抽 3 词`）、默认外观（`system`）与离线发音语速统一归入 `rules`。
- **🔗 规则与文案自动联动**：改完 `rules` 里的阈值（如把实战篮改成 `8–10` 词），全站带 `{gateMin}` / `{gateMax}` / `{treeBossCount}` 的按钮与说明自动同步刷新，无需二次搜改 HTML。
- **🛡️ 内置容错兜底底座 + 离线直通**：采用同步脚本首棒加载，线上 GitHub Pages 与本地双击 `index.html` 表现 100% 一致；支持随意写中文注释，哪怕误删字段或填超范围也会自动回退安全默认值，零白屏风险。

## V3 轻量游戏化验收升级（0 KB 媒体膨胀 · 兼容原 2-bit 存档码）

在保持零后端与 `CET4V2:` 压缩存档码完全兼容的前提下，新增 `assets/gatekeeper.js` 验收引擎：

- **⚡ 实战篮 60 秒穿插复测关**：支持「看词选义（近义分词去重）」「看义选词（优先用同根派生树兄弟词做干扰项）」「词根骨架拼写」三种题型；答错或点提示自动插入 2 个同篮间隔词后做单次复测，结算按**一次破甲→`🔘稳`、复测救回→`🟡夹`、复测未过→`🔴盲`留篮**自动三级分流。
- **🛡️ 大树 3 词守门微抽查**：开启后，词数 ≥ 6 的派生树点击「整树稳了」时自动抽取 3 个高危/进阶派生词快速核验，防止手滑漏掉熟词僻义。
- **🌓 明亮 / 黑暗 / 系统三态主题（默认跟随系统）**：顶栏支持一键切换「明亮 / 黑暗 / 系统」，首屏防白屏闪烁（Zero-FOUC）并实时响应系统外观切换。
- **双层掉血残影护甲条 + 零文件合成音效 + `⚡曾错`橙标**：纯 CSS 双层过渡护甲条、Web Audio API 振荡器合成命中/四连爆发和弦、系统 `speechSynthesis` 离线发音，以及 `localStorage` 独立记录的 `⚡曾错` 闪电橙标。

## 推送到 GitHub（自动烘焙全量词库上线）

解压后在终端执行：

```bash
cd Redesigned-Couscous
git init
git add .
git commit -m "feat: v2 scene x intact derivative trees + mahavivo 4-tier decks"
git branch -M main
git remote add origin https://github.com/AranLau/Redesigned-Couscous.git
git push -u origin main
```

接着在 GitHub 仓库进入 **Settings → Pages**，在 **Build and deployment → Source** 选择 **Deploy from a branch**，分支选 **`main`**、目录选 **`/ (root)`**，点 **Save**。全量词库已在构建时静态烘焙进 `assets/seed_data.js`（7,810 个去重考纲词，零后端、零 XHR），所以半分钟内 `https://aranlau.github.io/Redesigned-Couscous/` 即可直接访问，无需任何 Actions 工作流。

如果你在本地电脑想把词表刷新到 mahavivo 上游最新版本，只需运行（零 `pip` 依赖）：

```bash
python3 scripts/build_mahavivo_packs.py --fetch
```

## 致谢与协议

- 词表数据源参考：[mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master)
- 代码开源协议：MIT License
