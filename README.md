# Redesigned-Couscous · 重设过的超级古斯米 (V4)

在线地址：`https://aranlau.github.io/Redesigned-Couscous/`

这是一个给四级、六级和托福备考用的纯静态背词分诊台。词表来自 [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master)（去重合并共 7,810 个词），按 12 个语义场景和 135 棵词根派生树整理好，用来配合日常 30 分钟的对话练词。

## 主要功能

1. **四套考纲词库，共用一份进度**
   - 内置四套词单：`CET4_edited.txt`（4,531 词）、`CET6_edited.txt`（2,219 词，可只看六级净增词）、`TOEFL.txt`（4,510 词，可只看托福净增词）和 `TOEFL_delete_CET4+6.txt`（1,520 个纯托福词）。
   - 四种标记状态：**`🔘 Safe`**（掌握放行）、**`🟡 Hazy`**（眼熟拿不准）、**`🔴 Gap`**（陌生盲区）和 **`⚡ Miss`**（抽查答错或看过提示留下的提醒标）。在四级里标过 `Safe` 的词，切到六级或托福不用重刷。

2. **按场景看整棵派生树**
   - 同一词根的派生词集中放在同一个场景章里，不跨章拆散；认识词根可以直接点 **`🔘 整树 Safe`** 整组放行（词数较多的派生树可开启 **`🛡️ 词簇守门`** 先抽 3 个词防手滑）。
   - 无法拆词根的短词按每组 8 个归为场景原生簇，重点看搭配和熟词僻义。

3. **抽篮陪聊 + 60 秒穿插抽查**
   - **① 筛选**词簇 → **② 抽取** 12–15 个同场景生词复制去 `@gmw` 或 NotebookLM 聊熟 → **③ 验证**：回来做一轮 60 秒抽查（支持看词选义、同根辨析选词、骨架拼写三种题型）。
   - 一次答对自动标 `Safe`；答错或看提示会隔 2 个词再测一次，复测答对记为 `Hazy`，仍未过关则留在 `Gap` 下次接着练。

4. **词典真人发音与集中配置 (`assets/config.js`)**
   - 点词条前的 `🔊` 优先播放有道与牛津词典真人读音（可在 `assets/config.js` 切换美音 `us` / 英音 `uk`），断网时自动切回浏览器本地语音；答题音效可通过顶栏按钮随时静音。
   - 界面文案、抽词数量、复测间隔和默认色调（明亮 / 黑暗 / 系统）全部集中在 `assets/config.js`，直接改这一份文件就能生效。

## 部署与更新词表

仓库本身就是完整的纯静态网页，`assets/seed_data.js` 已经内置了编译好的 7,810 个词，直接推送到 GitHub 并在 **Settings → Pages** 里把来源设为 `main` 分支根目录即可访问，不需要配置任何构建工作流。

如果日后上游 [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master) 更新了词单，想在本地刷新 `assets/seed_data.js`，运行下面这条命令（仅用 Python 3 标准库，无需安装依赖）后再提交推送即可：

```bash
python3 scripts/build_mahavivo_packs.py --fetch
```

## 致谢与协议

- 词表数据：[mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master)
- 交互与架构参考：[gityuanbao/liuxiaoyan-action](https://github.com/gityuanbao/liuxiaoyan-action)、[RealKai42/qwerty-learner](https://github.com/realkai42/qwerty-learner)、[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)
- 开源协议：[MIT License](LICENSE)
