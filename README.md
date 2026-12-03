# Redesigned-Couscous · 重设过的超级古斯米 (V4.6)

在线地址：`https://aranlau.github.io/Redesigned-Couscous/`

这是一个零后端、配置驱动的**通用静态背词与分诊框架**，默认内置四级、六级与托福合并词表（取自 [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master)，去重共 7,810 词），按 12 个主题章节与 135 组词根整理。静态网页管状态与验收，高自由度剧情语境甩给任意外部 LLM。

## 功能说明

1. **多套词库共用同一份账本**
   - 默认声明四套词表：`CET4_edited.txt`（4,531 词）、`CET6_edited.txt`（2,219 词）、`TOEFL.txt`（4,510 词）和 `TOEFL_delete_CET4+6.txt`（1,520 词）。切到六级或托福时可一键只看新增词（Delta 规则可在 `assets/config.js` 自由定义）。
   - 状态分为四种：`Safe`（认识）、`Hazy`（眼熟拿不准）、`Gap`（生词，标记后自动进底部词筐）和 `Miss`（抽查答错或看过提示留下的标记）。在低级别词库标过 `Safe` 的词，切换词库不用重看。

2. **顶栏气泡与安静单栏词页**
   - 词库、章节（含 `Ch00` 36 个常用词缀表）、筛选与排版（单栏 / 双栏 / 单卡）、存档导出都收在顶栏气泡里：鼠标移上去可预览，点击可固定，按 `Esc` 收起。
   - 鼠标停在词行上可直接按键盘 `1 / 2 / 3` 标状态，按空格听读音；触屏设备点一下词行展开状态条。

3. **底部词筐 · 🎲 随机背景抽卡 + 验收抽查**
   - 点底部「抽 12 词」按**静默时间重力 + 分层防扎堆（每词根树单批默认上限 2 词）**自动捞起逾期 `Gap / Hazy / Miss` 词与跨组新词（零红点、无“复习高利贷”）。
   - 展开生词筐，点 `🎲` 可从 `assets/config.js` 的 9 张背景卡池里随机抽卡（霸总火葬场、赛博雨夜审讯、暴风雪山庄、规则怪谈副本、大厂宫斗周报、硬核缝合怪等），点「复制故事」生成去冲突、带行文示范的中英混写小说/文游 Prompt，直接粘贴到 DeepSeek / ChatGPT / Gemini / Claude / 酒馆任意端开演。
   - 玩完回来点「测验」在底部原地展开抽查（支持选义、选词、拼写，选择题优先抽取同词根/形近强干扰项，后台静默记录各背景卡的抽查通过率），一次答对记 `Safe`，隔两题复测答对记 `Hazy`，仍未过留在 `Gap`。

4. **全框架配置化 (`assets/config.js`) 与三层读音**
   - 文案 Heading（`copy`）、运行规则（`rules`）、词库清单与 Delta 关系（`decks`）、12 章 Heading 与语境（`sceneHeadings`）、以及背景抽卡池与剧本模板（`chaosDeck`）全部集中在 `assets/config.js`，改这一份文件即可将框架改造成雅思、GRE、考研或任意领域词库。
   - 词条读音依次尝试有道词典语音、牛津词典语音和浏览器本地语音（可在 `assets/config.js` 切换美音 `us` 或英音 `uk`）。

## 部署与更新词表

仓库本身就是静态网页，`assets/seed_data.js` 已内置 7,810 个词。推送到 GitHub 后，在 **Settings -> Pages** 把来源设为 `main` 分支根目录即可直接访问。

如果上游词表有更新，可在本地运行下面的脚本刷新 `assets/seed_data.js`（仅用 Python 3 标准库，不会覆盖你在 `assets/config.js` 里改过的章节 Heading）：

```bash
python3 scripts/build_mahavivo_packs.py --fetch
```

## 致谢与协议

- 词表数据：[mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master)
- 设计与结构参考：[gityuanbao/liuxiaoyan-action](https://github.com/gityuanbao/liuxiaoyan-action)、[RealKai42/qwerty-learner](https://github.com/realkai42/qwerty-learner)、[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)
- 开源协议：[MIT License](LICENSE)
