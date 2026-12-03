# Redesigned-Couscous · 重设过的超级古斯米 (V4)

在线地址：`https://aranlau.github.io/Redesigned-Couscous/`

这是一个给四级、六级和托福备考用的静态背词页。词表取自 [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master)（去重合并共 7,810 个词），按 12 个主题章节与 135 组词根整理，适合每天花半小时筛生词、聊例句、做抽查。

## 功能说明

1. **四套词表共用同一份记录**
   - 包含 `CET4_edited.txt`（4,531 词）、`CET6_edited.txt`（2,219 词）、`TOEFL.txt`（4,510 词）和 `TOEFL_delete_CET4+6.txt`（1,520 词）。切到六级或托福时可只看新增词。
   - 状态分为四种：`Safe`（认识）、`Hazy`（眼熟拿不准）、`Gap`（生词，标记后自动进底部词篮）和 `Miss`（抽查答错或看过提示留下的标记）。在四级里标过 `Safe` 的词，换词库不用重看。

2. **顶栏气泡与单栏词页**
   - 词库、章节（含 `Ch00` 36 个常用词缀表）、筛选与排版（单栏 / 双栏 / 单卡）、存档导出都收在顶栏气泡里：鼠标移上去可预览，点击可固定，按 `Esc` 收起。
   - 鼠标停在词行上可直接按键盘 `1 / 2 / 3` 标状态，按空格听读音；触屏设备点一下词行展开状态条。

3. **底部词篮与抽查**
   - 点底部词篮可抽取生词、复制口令去 `@gmw` 造句聊天。
   - 点「测验」会在底部原地展开抽查面板（支持选义、选词、拼写），一次答对记 `Safe`，隔两题复测答对记 `Hazy`，仍未过留在 `Gap`。答题时按 `Esc` 可直接收起。

4. **词典读音与 `assets/config.js` 配置**
   - 词条读音依次尝试有道词典语音、牛津词典语音和浏览器本地语音（可在 `assets/config.js` 切换美音 `us` 或英音 `uk`）。
   - 界面文字、每次抽词数、复测间隔和默认外观（明亮 / 黑暗 / 系统）集中在 `assets/config.js`，直接改这一份文件即可生效。

## 部署与更新词表

仓库本身就是静态网页，`assets/seed_data.js` 已内置 7,810 个词。推送到 GitHub 后，在 **Settings -> Pages** 把来源设为 `main` 分支根目录即可直接访问。

如果上游词表有更新，可在本地运行下面的脚本刷新 `assets/seed_data.js`（仅用 Python 3 标准库）：

```bash
python3 scripts/build_mahavivo_packs.py --fetch
```

## 致谢与协议

- 词表数据：[mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master)
- 设计与结构参考：[gityuanbao/liuxiaoyan-action](https://github.com/gityuanbao/liuxiaoyan-action)、[RealKai42/qwerty-learner](https://github.com/realkai42/qwerty-learner)、[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)
- 开源协议：[MIT License](LICENSE)
