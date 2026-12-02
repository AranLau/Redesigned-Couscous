/* ============================================================================
   Redesigned-Couscous · V4 配置与文案中心 (assets/config.js)
   结构参考 DeepSeek Harness (DSH)：点分命名空间字典 (copy) + 校验型运行参数 (rules)

   【手工修改说明（平时只改 APP_CONFIG 花括号里的内容即可）】
   1. 改界面文字或悬停提示：在 copy 里按名称找到对应项，修改引号内的文字。
   2. 改抽词数量、口音或默认开关：在 rules 里修改冒号后的数值或布尔值（true / false）。
   3. 自动数字联动：copy 里的 {gateMin}、{gateMax}、{retestGap}、{treeBossCount} 等占位符，
      会自动填入 rules 里的当前数值，改一处即可同步全站按钮。
   4. 独立兜底保护：底部内置了一份只读默认表，即使误删某项或填错范围，也会自动回退默认值。
   ============================================================================ */

var BUILTIN_DEFAULT_COPY = {
  // A. 全局、顶栏与四态标签（app.* / status.* / header.*）
  "app.version": "V4",
  "app.pageTitle": "Redesigned-Couscous 重设过的超级古斯米",
  "status.verifiedPrefix": "已盘点",
  "status.safe": "🔘 Safe",
  "status.hazy": "🟡 Hazy",
  "status.gap": "🔴 Gap",
  "status.miss": "⚡ Miss",
  "header.brand.title": "Cybernetic Vocab Triage",
  "header.brand.versionTooltip": "当前版本 {version}：支持 config.js 集中配置、词典真人发音与穿插抽查",
  "header.deck.ariaLabel": "选择难度词库",
  "header.deck.cet4": "📗 Lv.1 四级考纲全集 (CET4_edited.txt)",
  "header.deck.cet6": "📘 Lv.2 六级考纲进阶 (CET6_edited.txt)",
  "header.deck.toefl": "📙 Lv.3 托福考纲全集 (TOEFL.txt)",
  "header.deck.toeflPure": "🔥 Lv.4 纯托福核心攻关 (TOEFL_delete_CET4+6.txt)",
  "header.delta.cet6": "✨ 仅看六级净增词",
  "header.delta.toefl": "✨ 仅看托福净增词",
  "header.source.loading": "☁️ 正在拉取词库...",
  "header.source.baked": "✅ 全量词库 · {count} 词",
  "header.source.local": "📂 本地词表 · {count} 词",
  "header.source.seed": "📦 内置词库 ({count} 词) · 点此同步全量",
  "header.scars.tooltip": "抽查答错或看过提示的词（答对后仍保留橙标提醒，点击词条橙标可手动清除）",
  "header.sound.on": "🔊 音效",
  "header.sound.off": "🔇 静音",
  "header.sound.tooltip": "开关答题音效与自动跟读（静音时点词条 🔊 仍可试听读音）",
  "header.theme.ariaLabel": "色调模式",
  "header.theme.tooltip": "切换明亮 / 黑暗 / 跟随系统主题",
  "header.theme.light": "明亮",
  "header.theme.dark": "黑暗",
  "header.theme.system": "系统",

  // B. 每日 30 分钟流程条与今日实战篮（sop.* / basket.* / affix.*）
  "sop.badge": "每日 30 分钟",
  "sop.step1.title": "① 筛选",
  "sop.step1.desc": "：认识词根直接点「🔘 整树 Safe」，拿不准点 Hazy / Gap",
  "sop.step2.title": "② 抽取",
  "sop.step2.desc": "：抽 {gateMin}–{gateMax} 个同场景生词复制去 {chatShorthand} 陪聊",
  "sop.step3.title": "③ 验证",
  "sop.step3.desc": "：60 秒盲测，一次过标 Safe、复测过记 Hazy",
  "sop.drawButton.label": "🎯 从本章盲区抽 {gateMin}–{gateMax} 词入篮",
  "sop.drawButton.tooltip": "按派生树成串抽取 {gateMin}–{gateMax} 个同场景待学词装入实战篮",
  "sop.verifyButton.label": "⚡ 开始验证",
  "sop.verifyButton.tooltip": "对当前实战篮做 60 秒穿插抽查（若篮为空则自动先抽 {gateMin}–{gateMax} 词）",
  "sop.basketButton.label": "🧺 今日实战篮",
  "sop.affixButton.label": "📖 Ch00 词缀算子表",
  "basket.drawer.title": "🧺 今日实战（抽 {gateMin}–{gateMax} 词 · 组合为场景）",
  "basket.drawer.subtitle": "先复制右侧口令去对话框或 NotebookLM 聊上 20 分钟，熟了回来点「⚡ 60 秒抽查验证」过一遍。",
  "basket.copyPrompt.label": "📋 复制 {chatShorthand} 场景陪聊包",
  "basket.gatekeeper.label": "⚡ 60 秒抽查验证",
  "basket.directSafe.label": "直接全标 Safe",
  "basket.directSafe.tooltip": "跳过抽查，把篮里的词直接全部标为 Safe",
  "basket.clear.label": "清空",
  "basket.empty.hint": "篮里还没词，点上方「🎯 从本章盲区抽 {gateMin}–{gateMax} 词入篮」就能装进来。",
  "affix.drawer.title": "📖 Chapter 00｜36 个高频词缀算子速查表（方向 / 否定 / 词性转换）",
  "affix.drawer.close": "[关闭 ×]",

  // C. 筛选工具栏与派生树看板（toolbar.* / workspace.* / card.* / focus.*）
  "toolbar.sceneAll": "总览",
  "toolbar.statusAll": "全状态",
  "toolbar.statusUnchecked": "仅未盘点",
  "toolbar.statusIssues": "仅 🟡🔴",
  "toolbar.kindAll": "全部词簇",
  "toolbar.kindRoot": "🧬 仅派生树",
  "toolbar.kindNative": "💬 仅原生簇",
  "toolbar.bossGuard.on": "🛡️ 词簇守门: 开",
  "toolbar.bossGuard.off": "🛡️ 词簇守门: 关",
  "toolbar.bossGuard.tooltip": "开启后：满 {treeBossMinWords} 词的派生树点「整树 Safe」会先抽 {treeBossCount} 个词防手滑",
  "toolbar.blindMeaning.hide": "遮罩中文自测",
  "toolbar.blindMeaning.show": "显示中文释义",
  "toolbar.viewTree": "🌳 派生树看板",
  "toolbar.viewFocus": "⚡ 单卡快刷",
  "workspace.sharedLedgerHint": "四六级与托福共用同一份进度 · 标过 Safe 的词换词库不用重刷",
  "workspace.loadMore": "展开更多词簇（剩余 {count} 组）",
  "workspace.empty.title": "当前筛选条件下没有待显示的词簇",
  "workspace.empty.subtitle": "可以切换其他场景章，或重置筛选查看全部词簇。",
  "workspace.empty.resetBtn": "重置筛选",
  "card.treeSafe.done": "✓ 整树 Safe",
  "card.treeSafe.todo": "🔘 整树 Safe ({count})",
  "card.treeSafe.tooltip": "这棵树的派生词都认识即可整树标为 Safe（再点一次可撤销）",
  "card.addBasket.label": "+ 入篮",
  "card.addBasket.tooltip": "把这棵树里的 Hazy / Gap（或未盘点词）加入今日实战篮",
  "card.word.safeTooltip": "认识且用法清楚",
  "card.word.fuzzyTooltip": "眼熟但拿不准搭配或僻义",
  "card.word.blindTooltip": "完全陌生，留入盲区重点练",
  "card.word.scarTooltip": "曾答错或看过提示（点击可清除此标记）",
  "card.word.speakTooltip": "播放真人词典发音（离线时自动切本地语音）",
  "focus.btn.safe": "[1] 🔘 Safe",
  "focus.btn.hazy": "[2] 🟡 Hazy",
  "focus.btn.gap": "[3] 🔴 Gap",

  // D. 底部进度备份与词库区（dock.*）
  "dock.header.title": "🛠️ 进度备份与词库",
  "dock.header.subtitle": "复制存档码跨设备恢复进度、导出 Markdown 记录，或手动导入词表文件",
  "dock.tab.save": "🔑 存档码",
  "dock.tab.export": "📤 导出记录 (.md)",
  "dock.tab.mahavivo": "☁️ 词表同步",
  "dock.save.label": "进度存档码（复制到其他设备粘贴即可恢复）",
  "dock.save.copyBtn": "复制存档码",
  "dock.save.importBtn": "导入恢复",
  "dock.save.resetBtn": "重置当前词包",
  "dock.save.resetConfirmBtn": "确认清空当前词包？再点一次",
  "dock.export.title": "盲区与夹生词汇总（.md）",
  "dock.export.subtitle": "可导出 `.md` 存入 NotebookLM 留档；平时对话练词直接用顶部的实战篮更顺手。",
  "dock.export.downloadBtn": "💾 下载 .md",
  "dock.export.copyBtn": "📋 复制内容",
  "dock.sync.onlineTitle": "方式 A｜在线同步 mahavivo/english-wordlists 四套词表",
  "dock.sync.onlineBtn": "☁️ 重新拉取四套词表",
  "dock.sync.localTitle": "方式 B｜导入本地词表文件（自动识别 UTF-8 / GB18030）",
  "dock.sync.localBtn": "📂 选择本地 .txt / .csv 词表文件",

  // E. 抽查验证与词簇守门弹窗（gatekeeper.* / toast.*）
  "gatekeeper.basket.title": "⚡ 今日实战抽查",
  "gatekeeper.boss.title": "🛡️ 词簇守门抽查（抽 {treeBossCount} 词）",
  "gatekeeper.quiz.subtitle": "第 {step} / {total} 题 · 答错隔 {retestGap} 词再测一次",
  "gatekeeper.debrief.subtitle": "测完啦，核对一下标记结果就能保存",
  "gatekeeper.boss.bypassBtn": "跳过抽查直接放行",
  "gatekeeper.sound.on": "🔊 音效开",
  "gatekeeper.sound.off": "🔇 静音",
  "gatekeeper.close.tooltip": "关闭 (Esc)",
  "gatekeeper.armor.legend": "一次过→🔘 Safe ｜ 复测过→🟡 Hazy ｜ 再错→🔴 Gap",
  "gatekeeper.mode.label": "题型：",
  "gatekeeper.mode.chooseMeaning": "看词选义",
  "gatekeeper.mode.chooseWord": "看义选词（同根辨析）",
  "gatekeeper.mode.clozeSpell": "⌨️ 词根骨架拼写",
  "gatekeeper.cloze.placeholder": "输入完整英文单词后按 Enter 提交...",
  "gatekeeper.cloze.hintBtn": "💡 提示字母（需复测）",
  "gatekeeper.cloze.submitBtn": "提交 ↵",
  "gatekeeper.settlement.btn": "✅ 保存结果 (Enter)",
  "toast.bossGuard.on": "🛡️ 已开启词簇守门：满 {treeBossMinWords} 词点「整树 Safe」会先抽 {treeBossCount} 词",
  "toast.bossGuard.off": "⚡ 已关闭词簇守门：点击「整树 Safe」直接整树放行",
  "toast.basket.emptyForGatekeeper": "实战篮还是空的，请先点「🎯 从本章盲区抽 {gateMin}–{gateMax} 词入篮」"
};

window.APP_CONFIG = {
  // --------------------------------------------------------------------------
  // 抽屉一：界面文案字典（可直接修改引号内文字；若误删某行，会自动回退上方内置默认值）
  // --------------------------------------------------------------------------
  copy: Object.assign({}, BUILTIN_DEFAULT_COPY),

  // --------------------------------------------------------------------------
  // 抽屉二：运行规则与核心参数（修改数值即可调节抽词量、复测节奏与发音源）
  // --------------------------------------------------------------------------
  rules: {
    "deck.defaultId": "cet4",                    // 默认词库: "cet4" | "cet6" | "toefl" | "toefl_pure"
    "scene.defaultId": "Ch01",                   // 默认章节: "Ch01".."Ch12" | "ALL"
    "theme.defaultMode": "system",               // 默认色调: "light" | "dark" | "system"
    "workspace.treePageSize": 48,                // 看板单次渲染词簇卡片数（8–300）
    "compiler.microClusterSize": 8,              // 原生短词每组微簇词数（3–30）
    "basket.gateMin": 12,                        // 实战篮单次自动抽取下限（1–60）
    "basket.gateMax": 15,                        // 实战篮单次自动抽取上限（1–80，自动保证 ≥ gateMin）
    "chat.promptShorthand": "@gmw",              // 导出陪聊口令的唤醒词
    "gatekeeper.defaultAnswerMode": "choose_meaning", // 默认题型: "choose_meaning" | "choose_word" | "cloze_spell"
    "gatekeeper.defaultSoundEnabled": true,      // 默认开启答题音效与自动跟读: true | false
    "gatekeeper.defaultTreeBossGuard": true,     // 默认开启词簇守门抽查: true | false
    "gatekeeper.retestGap": 2,                   // 答错后隔几个缓冲词再次复测（0–10）
    "gatekeeper.maxRetestsPerWord": 1,           // 单轮内同一错词最多复测次数（0–5）
    "gatekeeper.treeBossMinWords": 6,            // 派生树满多少词触发守门抽查（2–50）
    "gatekeeper.treeBossCount": 3,               // 词簇守门每次抽查词数（1–10）
    "gatekeeper.comboBurstThreshold": 4,         // 连续答对几题触发连击高亮与和弦（2–20）
    "gatekeeper.autoAdvanceMs": 560,             // 答对后自动切下一题的毫秒数（120–5000）
    "tts.accent": "us",                          // 真人词典发音口音: "us" (美音) | "uk" (英音)
    "tts.rate": 0.96                             // 断网回退本地语音时的语速（0.4–2.0）
  }
};

/* ============================================================================
   以下为自动解析、范围校验与 DOM 声明式绑定底座（日常改配置无需改动下方代码）
   ============================================================================ */
(function initAppConfigRuntime() {
  var FALLBACK_COPY = Object.freeze(Object.assign({}, BUILTIN_DEFAULT_COPY));
  var VALID_SCENES = ["ALL", "Ch01", "Ch02", "Ch03", "Ch04", "Ch05", "Ch06", "Ch07", "Ch08", "Ch09", "Ch10", "Ch11", "Ch12"];

  var RULE_SCHEMAS = {
    "deck.defaultId":                 { type: "enum", values: ["cet4", "cet6", "toefl", "toefl_pure"], fallback: "cet4" },
    "scene.defaultId":                { type: "enum", values: VALID_SCENES, fallback: "Ch01" },
    "theme.defaultMode":              { type: "enum", values: ["light", "dark", "system"], fallback: "system" },
    "workspace.treePageSize":         { type: "int", min: 8, max: 300, fallback: 48 },
    "compiler.microClusterSize":      { type: "int", min: 3, max: 30, fallback: 8 },
    "basket.gateMin":                 { type: "int", min: 1, max: 60, fallback: 12 },
    "basket.gateMax":                 { type: "int", min: 1, max: 80, fallback: 15 },
    "chat.promptShorthand":           { type: "string", fallback: "@gmw" },
    "gatekeeper.defaultAnswerMode":   { type: "enum", values: ["choose_meaning", "choose_word", "cloze_spell"], fallback: "choose_meaning" },
    "gatekeeper.defaultSoundEnabled": { type: "boolean", fallback: true },
    "gatekeeper.defaultTreeBossGuard":{ type: "boolean", fallback: true },
    "gatekeeper.retestGap":           { type: "int", min: 0, max: 10, fallback: 2 },
    "gatekeeper.maxRetestsPerWord":   { type: "int", min: 0, max: 5, fallback: 1 },
    "gatekeeper.treeBossMinWords":    { type: "int", min: 2, max: 50, fallback: 6 },
    "gatekeeper.treeBossCount":       { type: "int", min: 1, max: 10, fallback: 3 },
    "gatekeeper.comboBurstThreshold": { type: "int", min: 2, max: 20, fallback: 4 },
    "gatekeeper.autoAdvanceMs":       { type: "int", min: 120, max: 5000, fallback: 560 },
    "tts.accent":                     { type: "enum", values: ["us", "uk"], fallback: "us" },
    "tts.rate":                       { type: "number", min: 0.4, max: 2.0, fallback: 0.96 }
  };

  function getRule(key, customFallback) {
    var schema = RULE_SCHEMAS[key];
    var fallback = schema ? schema.fallback : customFallback;
    var raw = window.APP_CONFIG && window.APP_CONFIG.rules ? window.APP_CONFIG.rules[key] : undefined;
    if (raw === undefined || raw === null) return fallback;
    if (!schema) return raw;

    if (schema.type === "boolean") {
      if (typeof raw === "boolean") return raw;
      console.warn("[config.js] 规则 " + key + " 应为 true/false，已回退默认值:", fallback);
      return fallback;
    }
    if (schema.type === "enum") {
      if (schema.values.indexOf(raw) !== -1) return raw;
      console.warn("[config.js] 规则 " + key + " 不在允许范围 (" + schema.values.join("/") + ") 内，已回退默认值:", fallback);
      return fallback;
    }
    if (schema.type === "int" || schema.type === "number") {
      var num = Number(raw);
      if (!Number.isFinite(num)) {
        console.warn("[config.js] 规则 " + key + " 不是有效数字，已回退默认值:", fallback);
        return fallback;
      }
      if (schema.type === "int") num = Math.round(num);
      if (num < schema.min || num > schema.max) {
        console.warn("[config.js] 规则 " + key + " 超出安全范围 [" + schema.min + ", " + schema.max + "]，已回退默认值:", fallback);
        return fallback;
      }
      return num;
    }
    if (schema.type === "string") {
      var str = String(raw).trim();
      return str ? str : fallback;
    }
    return raw;
  }

  function buildDefaultTemplateVars() {
    var gMin = getRule("basket.gateMin");
    var gMax = Math.max(gMin, getRule("basket.gateMax"));
    var copySrc = (window.APP_CONFIG && window.APP_CONFIG.copy) || {};
    return {
      version: copySrc["app.version"] || FALLBACK_COPY["app.version"],
      gateMin: gMin,
      gateMax: gMax,
      retestGap: getRule("gatekeeper.retestGap"),
      treeBossMinWords: getRule("gatekeeper.treeBossMinWords"),
      treeBossCount: getRule("gatekeeper.treeBossCount"),
      comboBurstThreshold: getRule("gatekeeper.comboBurstThreshold"),
      chatShorthand: getRule("chat.promptShorthand")
    };
  }

  function t(key, vars) {
    var userCopy = (window.APP_CONFIG && window.APP_CONFIG.copy) || {};
    var raw;
    if (Object.prototype.hasOwnProperty.call(userCopy, key) && userCopy[key] !== undefined && userCopy[key] !== null && String(userCopy[key]) !== "") {
      raw = String(userCopy[key]);
    } else if (Object.prototype.hasOwnProperty.call(FALLBACK_COPY, key)) {
      raw = String(FALLBACK_COPY[key]);
    } else {
      raw = "[" + key + "]";
    }

    var mergedVars = Object.assign(buildDefaultTemplateVars(), vars || {});
    return raw.replace(/\{([a-zA-Z0-9_]+)\}/g, function (match, varName) {
      return Object.prototype.hasOwnProperty.call(mergedVars, varName) && mergedVars[varName] !== undefined
        ? String(mergedVars[varName])
        : match;
    });
  }

  function applyDeclarativeCopy(rootNode) {
    if (typeof document === "undefined") return;
    var scope = rootNode || document;
    if (!rootNode && document.title !== undefined) {
      document.title = t("app.pageTitle");
    }
    if (!scope.querySelectorAll) return;

    var textNodes = scope.querySelectorAll("[data-i18n]");
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      var k = el.getAttribute("data-i18n");
      if (k) el.textContent = t(k);
    }
    var titleNodes = scope.querySelectorAll("[data-i18n-title]");
    for (var j = 0; j < titleNodes.length; j++) {
      var tel = titleNodes[j];
      var tk = tel.getAttribute("data-i18n-title");
      if (tk) tel.setAttribute("title", t(tk));
    }
    var ariaNodes = scope.querySelectorAll("[data-i18n-aria]");
    for (var m = 0; m < ariaNodes.length; m++) {
      var ael = ariaNodes[m];
      var ak = ael.getAttribute("data-i18n-aria");
      if (ak) ael.setAttribute("aria-label", t(ak));
    }
    var phNodes = scope.querySelectorAll("[data-i18n-placeholder]");
    for (var n = 0; n < phNodes.length; n++) {
      var pel = phNodes[n];
      var pk = pel.getAttribute("data-i18n-placeholder");
      if (pk) pel.setAttribute("placeholder", t(pk));
    }
  }

  window.getRule = getRule;
  window.t = t;
  window.applyDeclarativeCopy = applyDeclarativeCopy;
})();
