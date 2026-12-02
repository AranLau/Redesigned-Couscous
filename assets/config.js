/* ============================================================================
   CYBERNETIC VOCAB TRIAGE · V3 集中配置与文案中心 (assets/config.js)
   架构参考：DeepSeek Harness (DSH) 点分命名空间字典 + 参数与展示分离 + 默认值容错兜底

   【新手手工修改指南（只改下方 APP_CONFIG 花括号里的内容即可）】
   1. 改文字/标题/悬停提示 -> 在 copy 抽屉里找到对应门牌号（如 'header.brand.title'），直接改引号里的中文。
   2. 改抽词数/难度/默认开关 -> 在 rules 抽屉里直接改冒号后面的数字或开关（true = 开，false = 关）。
   3. 自动联动魔法 -> copy 里的 {gateMin}、{gateMax}、{retestGap}、{treeBossCount} 等花括号占位词，
      会自动读取下方 rules 里的最新数字，你改一处数字，全站按钮与提示会自动跟着变！
   4. 防手滑保护 -> 保留每行末尾的引号和逗号即可；万一误删某行或填超范围，底部兜底引擎会自动回退安全默认值。
   ============================================================================ */

window.APP_CONFIG = {
  // --------------------------------------------------------------------------
  // 抽屉一：界面文案与悬停提示字典（Copy · 仅管展示，绝不影响底层存档与逻辑判断）
  // --------------------------------------------------------------------------
  copy: {
    // A. 全局与顶栏（app.* / header.*）
    "app.version": "V3",
    "app.pageTitle": "Redesigned-Couscous 重设过的超级古斯米",
    "header.brand.title": "Cybernetic Vocab Triage",
    "header.brand.versionTooltip": "当前版本 {version}：DSH 点分配置中心 (assets/config.js) + 穿插复测验收关 + 三态主题",
    "header.deck.ariaLabel": "选择难度词库",
    "header.deck.cet4": "📗 Lv.1 四级考纲全集 (CET4_edited.txt)",
    "header.deck.cet6": "📘 Lv.2 六级考纲进阶 (CET6_edited.txt)",
    "header.deck.toefl": "📙 Lv.3 托福考纲全集 (TOEFL.txt)",
    "header.deck.toeflPure": "🔥 Lv.4 纯托福核心攻关 (TOEFL_delete_CET4+6.txt)",
    "header.delta.cet6": "✨ 仅看六级净增词",
    "header.delta.toefl": "✨ 仅看托福净增词",
    "header.scars.tooltip": "验收关答错或看过提示的词（答对后仍保留橙标提醒）",
    "header.sound.on": "🔊 音效",
    "header.sound.off": "🔇 静音",
    "header.sound.tooltip": "开关 Web Audio 合成音效与英文朗读",
    "header.theme.ariaLabel": "色调模式",
    "header.theme.tooltip": "切换明亮 / 黑暗 / 跟随系统主题",
    "header.theme.light": "明亮",
    "header.theme.dark": "黑暗",
    "header.theme.system": "系统",

    // B. 每日 30 分钟 SOP 条与微批次实战篮（sop.* / basket.* / affix.*）
    "sop.badge": "每日30min使用方案",
    "sop.drawButton.label": "🎯 从本章盲区抽 {gateMin}–{gateMax} 词入篮",
    "sop.drawButton.tooltip": "按派生树成串抽取 {gateMin}–{gateMax} 个同场景盲区词装入实战篮",
    "sop.verifyButton.label": "⚡ 验收销账",
    "sop.verifyButton.tooltip": "对当前实战篮发起 60 秒穿插复测验收（若篮为空则自动先抽 {gateMin}–{gateMax} 词）",
    "sop.basketButton.label": "🧺 今日实战篮",
    "sop.affixButton.label": "📖 Ch00 词缀算子表",
    "basket.drawer.title": "🧺 今日实战（抽 {gateMin}–{gateMax} 词 · 组合为场景）",
    "basket.drawer.subtitle": "先复制右侧指令去对话框或 NotebookLM 轻松混聊 20 分钟，消化完毕后点击「⚡ 60秒穿插验收销账」盲测落账。",
    "basket.copyPrompt.label": "📋 复制 {chatShorthand} 场景陪聊包",
    "basket.gatekeeper.label": "⚡ 60秒穿插验收销账（防假熟推荐）",
    "basket.directSafe.label": "直接全转稳",
    "basket.directSafe.tooltip": "跳过验收直接全部标为稳了",
    "basket.clear.label": "清空",
    "basket.empty.hint": "篮内暂无词条，点上方「🎯 从本章盲区抽 {gateMin}–{gateMax} 词入篮」一键装填。",
    "affix.drawer.title": "📖 Chapter 00｜36 个高频词缀算子速查表（方向 / 否定 / 词性转换）",
    "affix.drawer.close": "[关闭 ×]",

    // C. 筛选工具栏与派生树看板（toolbar.* / workspace.* / card.*）
    "toolbar.sceneAll": "总览",
    "toolbar.statusAll": "全状态",
    "toolbar.kindAll": "全部词簇",
    "toolbar.kindRoot": "🧬 仅派生树",
    "toolbar.kindNative": "💬 仅原生簇",
    "toolbar.bossGuard.on": "🛡️ 词簇守门: 开",
    "toolbar.bossGuard.off": "🛡️ 词簇守门: 关",
    "toolbar.bossGuard.tooltip": "开启后：派生树 ≥ {treeBossMinWords} 词点「整树稳了」会先抽查 {treeBossCount} 个守门词防手滑放水",
    "toolbar.blindMeaning.hide": "遮罩中文自测",
    "toolbar.blindMeaning.show": "显示中文释义",
    "toolbar.viewTree": "🌳 派生树看板",
    "toolbar.viewFocus": "⚡ 单卡极速流",
    "workspace.sharedLedgerHint": "四六级与托福共享同一套单词掌握账本 · 已标「稳」的词跨考纲自动免审",
    "workspace.empty.title": "当前筛选条件下没有待显示的派生树或词条",
    "workspace.empty.subtitle": "你可以切换其他场景章，或重置状态筛选查看全部词簇。",
    "workspace.empty.resetBtn": "重置状态与类型筛选",
    "card.treeSafe.tooltip": "认识这棵树下的派生词即可一键整树放行（再次点击可撤销）",
    "card.addBasket.tooltip": "将该树的黄/红盲区词（或待学词）加入今日实战篮",
    "card.word.safeTooltip": "秒认且用法清晰",
    "card.word.fuzzyTooltip": "眼熟但拿不准搭配/僻义",
    "card.word.blindTooltip": "完全陌生，截获入桶",
    "card.word.scarTooltip": "曾答错或看提示（点击可消除橙标）",
    "card.word.speakTooltip": "系统离线发音",

    // D. 底部工程持久化与词源同步坞（dock.*）
    "dock.header.title": "🛠️ 工程持久化与词源同步坞 (Engineering Dock)",
    "dock.header.subtitle": "跨考纲共享账本 + Cookie Clicker 2-bit 存档码 + mahavivo 四级/六级/托福全量词表直连",
    "dock.tab.save": "🔑 存档码 (Save Key)",
    "dock.tab.export": "📤 全局诊断报告 (.md)",
    "dock.tab.mahavivo": "☁️ mahavivo 词表源同步",
    "dock.save.label": "当前词包 2-bit 压缩存档码（全量四级仅约 1.5 KB，支持跨设备复制恢复）",
    "dock.save.copyBtn": "复制存档码",
    "dock.save.importBtn": "导入恢复",
    "dock.save.resetBtn": "重置当前词包",
    "dock.save.resetConfirmBtn": "确认清空当前词包？再点一次",
    "dock.export.title": "十二大场景 × 盲区派生树全量归档报告",

    // E. 穿插复测验收关与大树守门弹窗（gatekeeper.* / toast.*）
    "gatekeeper.basket.title": "⚡ 实战篮穿插复测验收关",
    "gatekeeper.boss.title": "🛡️ 大树 {treeBossCount} 词守门抽查（防手滑放水）",
    "gatekeeper.quiz.subtitle": "步骤 {step} / {total} · 答错自动垫 {retestGap} 词后复测",
    "gatekeeper.debrief.subtitle": "本轮队列已清空 · 请核对三级自动分流结果并落账",
    "gatekeeper.boss.bypassBtn": "跳过抽查直接放行",
    "gatekeeper.sound.on": "🔊 音效开",
    "gatekeeper.sound.off": "🔇 静音",
    "gatekeeper.close.tooltip": "关闭 (Esc)",
    "gatekeeper.armor.legend": "一次过→🔘稳 ｜ 复测过→🟡夹 ｜ 再错→🔴留篮",
    "gatekeeper.mode.label": "验收题型（随时无损切换）：",
    "gatekeeper.mode.chooseMeaning": "看词选义（去重四选一）",
    "gatekeeper.mode.chooseWord": "看义选词（同根辨析）",
    "gatekeeper.mode.clozeSpell": "⌨️ 词根骨架拼写",
    "gatekeeper.cloze.placeholder": "输入完整英文单词后按 Enter 破甲...",
    "gatekeeper.cloze.hintBtn": "💡 提示骨架（需复测）",
    "gatekeeper.cloze.submitBtn": "开火验证 ↵",
    "gatekeeper.settlement.btn": "✅ 确认分级入账并更新 2-bit 存档码 (Enter)",
    "toast.bossGuard.on": "🛡️ 已开启大树守门抽查：派生树 ≥ {treeBossMinWords} 词点「整树稳了」将先抽查 {treeBossCount} 词防漏网",
    "toast.bossGuard.off": "⚡ 已切回极速放行：点击「整树稳了」直接整树转稳",
    "toast.basket.emptyForGatekeeper": "实战篮为空，请先点击「🎯 从本章盲区抽 {gateMin}–{gateMax} 词入篮」",
  },

  // --------------------------------------------------------------------------
  // 抽屉二：运行规则与核心参数（Rules · 修改数值即可调节节奏与触发阈值）
  // --------------------------------------------------------------------------
  rules: {
    "deck.defaultId": "cet4",                    // 首次打开默认词库: "cet4" | "cet6" | "toefl" | "toefl_pure"
    "scene.defaultId": "Ch01",                   // 首次打开默认场景章: "Ch01".."Ch12" | "ALL"
    "theme.defaultMode": "system",               // 首次打开默认外观模式: "light" | "dark" | "system"
    "workspace.treePageSize": 48,                // 看板流单页展开的派生树张数（建议 16–120）
    "compiler.microClusterSize": 8,              // 无法拆词根的原生短词每组微簇词数（建议 5–15）
    "basket.gateMin": 12,                        // 实战篮单次自动抽取的词数下限（建议 6–25）
    "basket.gateMax": 15,                        // 实战篮单次自动抽取的词数上限（建议 ≥ gateMin）
    "chat.promptShorthand": "@gmw",              // 导出陪聊指令里的唤醒口令标识
    "gatekeeper.defaultAnswerMode": "choose_meaning", // 默认验收题型: "choose_meaning" | "choose_word" | "cloze_spell"
    "gatekeeper.defaultSoundEnabled": true,      // 首次打开默认开启合成音效与朗读: true | false
    "gatekeeper.defaultTreeBossGuard": true,     // 首次打开默认开启大树守门抽查: true | false
    "gatekeeper.retestGap": 2,                   // 答错或看提示后，中间垫几个缓冲词再复测（建议 1–5）
    "gatekeeper.maxRetestsPerWord": 1,           // 单轮验收内同一个错词最多追加复测几次（建议 1–3）
    "gatekeeper.treeBossMinWords": 6,            // 派生树满多少词才触发「整树稳了」守门抽查（建议 4–20）
    "gatekeeper.treeBossCount": 3,               // 大树守门每次抽查几个高危词（建议 1–5）
    "gatekeeper.comboBurstThreshold": 4,         // 连续答对几题触发金色边框与四连爆发和弦（建议 3–8）
    "gatekeeper.autoAdvanceMs": 560,             // 答对后自动翻下一题的停顿毫秒数（建议 250–1500）
    "tts.lang": "en-US",                         // 浏览器离线发音口音: "en-US" (美音) | "en-GB" (英音)
    "tts.rate": 0.96,                            // 浏览器离线发音语速（建议 0.7–1.3）
  },
};

/* ============================================================================
   以下为 DSH 风格自动解析、范围校验与 DOM 声明式绑定底座（日常改配置无需改动下方代码）
   ============================================================================ */
(function initAppConfigRuntime() {
  var RULE_SCHEMAS = {
    "deck.defaultId":                 { type: "enum", values: ["cet4", "cet6", "toefl", "toefl_pure"], fallback: "cet4" },
    "scene.defaultId":                { type: "string", fallback: "Ch01" },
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
    "tts.lang":                       { type: "string", fallback: "en-US" },
    "tts.rate":                       { type: "number", min: 0.4, max: 2.0, fallback: 0.96 }
  };

  var DEFAULT_COPY = Object.assign({}, (window.APP_CONFIG && window.APP_CONFIG.copy) || {});

  function getRule(key, customFallback) {
    var schema = RULE_SCHEMAS[key];
    var fallback = schema ? schema.fallback : customFallback;
    var raw = window.APP_CONFIG && window.APP_CONFIG.rules ? window.APP_CONFIG.rules[key] : undefined;
    if (raw === undefined || raw === null) return fallback;
    if (!schema) return raw;

    if (schema.type === "boolean") {
      if (typeof raw === "boolean") return raw;
      console.warn("[config.js] 规则 " + key + " 应为 true/false，已自动回退默认值:", fallback);
      return fallback;
    }
    if (schema.type === "enum") {
      if (schema.values.indexOf(raw) !== -1) return raw;
      console.warn("[config.js] 规则 " + key + " 取值不在允许列表 " + schema.values.join("/") + " 中，已回退默认值:", fallback);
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
      version: copySrc["app.version"] || DEFAULT_COPY["app.version"] || "V3",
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
    var raw = Object.prototype.hasOwnProperty.call(userCopy, key) && userCopy[key] !== undefined && userCopy[key] !== null
      ? String(userCopy[key])
      : (Object.prototype.hasOwnProperty.call(DEFAULT_COPY, key) ? String(DEFAULT_COPY[key]) : "[" + key + "]");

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
