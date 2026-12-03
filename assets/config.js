/* ============================================================================
   Redesigned-Couscous · V4 配置文件 (assets/config.js)
   结构参考 DeepSeek Harness (DSH)：文案表 (copy) + 校验参数 (rules)

   修改说明：
   1. 改文字：直接在 APP_CONFIG.copy 里改引号内的内容。
   2. 改参数：在 APP_CONFIG.rules 里改数字、布尔值或口音 ("us" / "uk")。
   3. 兜底：若误删某条配置或填错范围，运行时会自动回退到内置默认值。
   ============================================================================ */

var BUILTIN_DEFAULT_COPY = {
  // A. 全局与顶栏胶囊
  "app.version": "V4",
  "app.pageTitle": "Redesigned-Couscous 重设过的超级古斯米",
  "status.verifiedPrefix": "已看",
  "status.safe": "Safe",
  "status.hazy": "Hazy",
  "status.gap": "Gap",
  "status.miss": "Miss",
  "popover.pin": "固定",
  "popover.pinned": "已固定",

  "header.brand.title": "Redesigned-Couscous",
  "header.brand.versionTooltip": "版本 {version}",
  "header.deck.ariaLabel": "选择词库",
  "header.deck.cet4": "四级 (4,531)",
  "header.deck.cet6": "六级 (2,219)",
  "header.deck.toefl": "托福 (4,510)",
  "header.deck.toeflPure": "托福独有 (1,520)",
  "header.delta.cet6": "只看六级新增词",
  "header.delta.toefl": "只看托福新增词",
  "header.delta.hint": "隐藏低级别词库里已有的词",
  "header.source.loading": "正在更新词表...",
  "header.source.baked": "词表 {count} 词",
  "header.source.local": "本地词表 {count} 词",
  "header.source.seed": "内置词表 {count} 词",

  "header.chapter.ch00Title": "Ch00 · 常用词缀表",
  "header.chapter.ch00Sub": "36 个常用前缀与词性后缀",
  "header.chapter.allTitle": "全部章节",
  "header.view.label": "视图",
  "header.sync.label": "数据",
  "header.guide.label": "?",

  // B. 视图气泡与筛选
  "toolbar.statusLabel": "状态",
  "toolbar.statusAll": "全部",
  "toolbar.statusUnchecked": "未看",
  "toolbar.statusIssues": "Hazy · Gap",
  "toolbar.kindLabel": "分组",
  "toolbar.kindAll": "全部",
  "toolbar.kindRoot": "词根组",
  "toolbar.kindNative": "短词组",
  "toolbar.layoutLabel": "排版",
  "toolbar.layoutSingle": "单栏",
  "toolbar.layoutDouble": "双栏",
  "toolbar.layoutFocus": "单卡",
  "toolbar.blindMeaning.label": "遮住释义",
  "toolbar.bossGuard.label": "整组抽查",
  "toolbar.bossGuard.tooltip": "满 {treeBossMinWords} 词的词根组点「整组 Safe」时，先抽 {treeBossCount} 词确认",
  "toolbar.sound.label": "声音",
  "toolbar.sound.on": "开",
  "toolbar.sound.off": "关",
  "toolbar.theme.label": "外观",
  "header.theme.light": "明亮",
  "header.theme.dark": "黑暗",
  "header.theme.system": "系统",

  // C. 指南气泡与主画布
  "sop.title": "日常用法",
  "sop.step1": "1. 认识词根点「整组 Safe」；单行按 1 / 2 / 3 标状态（标 Gap 自动进词篮），按空格听读音。",
  "sop.step2": "2. 点底部词篮复制生词，发给 {chatShorthand} 造句聊天。",
  "sop.step3": "3. 聊熟后点底部「测验」抽查，按 Esc 可随时收起。",
  "workspace.kbdHint": "悬停词行按 1/2/3 标状态 · 空格听读音",
  "workspace.touchHint": "点词行标状态 · 点喇叭听读音",
  "workspace.loadMore": "加载更多（剩余 {count} 组）",
  "workspace.empty.title": "当前筛选下没有词条",
  "workspace.empty.subtitle": "可切换章节或恢复全部状态。",
  "workspace.empty.resetBtn": "恢复全部",

  "card.kind.root": "词根",
  "card.kind.cluster": "词组",
  "card.etymology.btn": "构词 ▾",
  "card.etymology.pinned": "构词 · 已固定",
  "card.treeSafe.done": "已标 Safe",
  "card.treeSafe.todo": "整组 Safe",
  "card.treeSafe.tooltip": "整组标为 Safe（再点一次撤销）",
  "card.word.safeTooltip": "掌握 (快捷键 1)",
  "card.word.fuzzyTooltip": "眼熟拿不准 (快捷键 2)",
  "card.word.blindTooltip": "生词，自动加入词篮 (快捷键 3)",
  "card.word.scarTooltip": "曾答错或看过提示（点击清除）",
  "card.word.speakTooltip": "播放读音 (空格键)",
  "focus.btn.safe": "1 · Safe",
  "focus.btn.hazy": "2 · Hazy",
  "focus.btn.gap": "3 · Gap",

  // D. 底部词篮与抽查面板
  "basket.bar.empty": "词篮 0",
  "basket.bar.count": "词篮 {count}",
  "basket.draw.emptyBtn": "抽 {gateMin} 词",
  "basket.draw.moreBtn": "+ 抽词",
  "basket.verify.btn": "测验",
  "basket.tray.title": "生词篮",
  "basket.copyPrompt.label": "复制 {chatShorthand}",
  "basket.directSafe.label": "全标 Safe",
  "basket.clear.label": "清空",

  // E. 数据气泡（存档码 / 导出 / 词表）
  "dock.tab.save": "存档码",
  "dock.tab.export": "导出",
  "dock.tab.mahavivo": "词表",
  "dock.save.label": "存档码（粘贴到其他设备可恢复进度）",
  "dock.save.copyBtn": "复制",
  "dock.save.importBtn": "恢复",
  "dock.save.resetBtn": "清空进度",
  "dock.save.resetConfirmBtn": "再点一次确认清空",
  "dock.export.title": "Hazy / Gap 词单 (.md)",
  "dock.export.downloadBtn": "下载 .md",
  "dock.export.copyBtn": "复制文本",
  "dock.sync.onlineBtn": "在线更新四套词表",
  "dock.sync.localBtn": "导入本地 .txt / .csv",

  // F. 抽查面板文案
  "gatekeeper.basket.title": "词篮抽查",
  "gatekeeper.boss.title": "整组抽查（{treeBossCount} 词）",
  "gatekeeper.quiz.subtitle": "第 {step} / {total} 题 · 答错隔 {retestGap} 题再测",
  "gatekeeper.debrief.subtitle": "抽查结束，确认后保存",
  "gatekeeper.boss.bypassBtn": "直接标 Safe",
  "gatekeeper.close.label": "收起 (Esc)",
  "gatekeeper.armor.legend": "一次过 Safe · 复测过 Hazy · 未过 Gap",
  "gatekeeper.mode.chooseMeaning": "选义",
  "gatekeeper.mode.chooseWord": "选词",
  "gatekeeper.mode.clozeSpell": "拼写",
  "gatekeeper.cloze.placeholder": "输入英文单词，回车提交",
  "gatekeeper.cloze.hintBtn": "提示字母",
  "gatekeeper.cloze.submitBtn": "提交",
  "gatekeeper.settlement.btn": "保存 (Enter)",
  "toast.bossGuard.on": "已开启整组抽查",
  "toast.bossGuard.off": "已关闭整组抽查",
  "toast.basket.emptyForGatekeeper": "词篮为空，请先抽词或标 Gap"
};

window.APP_CONFIG = {
  copy: Object.assign({}, BUILTIN_DEFAULT_COPY),

  rules: {
    "deck.defaultId": "cet4",                    // 默认词库: "cet4" | "cet6" | "toefl" | "toefl_pure"
    "scene.defaultId": "Ch01",                   // 默认章节: "Ch00" | "Ch01".."Ch12" | "ALL"
    "theme.defaultMode": "system",               // 默认外观: "light" | "dark" | "system"
    "workspace.defaultColumns": 1,               // 默认列数: 1 (单栏) | 2 (双栏)
    "workspace.treePageSize": 48,                // 单次加载词组数（8-300）
    "compiler.microClusterSize": 8,              // 短词每组词数（3-30）
    "basket.gateMin": 12,                        // 每次抽词下限（1-60）
    "basket.gateMax": 15,                        // 每次抽词上限（1-80）
    "chat.promptShorthand": "@gmw",              // 导出词单前缀口令
    "gatekeeper.defaultAnswerMode": "choose_meaning", // 默认题型: "choose_meaning" | "choose_word" | "cloze_spell"
    "gatekeeper.defaultSoundEnabled": true,      // 默认开启声音: true | false
    "gatekeeper.defaultTreeBossGuard": true,     // 默认开启整组抽查: true | false
    "gatekeeper.retestGap": 2,                   // 答错后隔几题复测（0-10）
    "gatekeeper.maxRetestsPerWord": 1,           // 同一错词单轮最多复测次数（0-5）
    "gatekeeper.treeBossMinWords": 6,            // 词根组满几词触发抽查（2-50）
    "gatekeeper.treeBossCount": 3,               // 整组抽查词数（1-10）
    "gatekeeper.comboBurstThreshold": 4,         // 连续答对几题高亮提示（2-20）
    "gatekeeper.autoAdvanceMs": 520,             // 答对后自动下一题延迟毫秒数（120-5000）
    "tts.accent": "us",                          // 词典读音: "us" (美音) | "uk" (英音)
    "tts.rate": 0.96                             // 离线语音语速（0.4-2.0）
  }
};

(function initAppConfigRuntime() {
  var FALLBACK_COPY = Object.freeze(Object.assign({}, BUILTIN_DEFAULT_COPY));
  var VALID_SCENES = ["ALL", "Ch00", "Ch01", "Ch02", "Ch03", "Ch04", "Ch05", "Ch06", "Ch07", "Ch08", "Ch09", "Ch10", "Ch11", "Ch12"];

  var RULE_SCHEMAS = {
    "deck.defaultId":                 { type: "enum", values: ["cet4", "cet6", "toefl", "toefl_pure"], fallback: "cet4" },
    "scene.defaultId":                { type: "enum", values: VALID_SCENES, fallback: "Ch01" },
    "theme.defaultMode":              { type: "enum", values: ["light", "dark", "system"], fallback: "system" },
    "workspace.defaultColumns":       { type: "enum", values: [1, 2], fallback: 1 },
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
    "gatekeeper.autoAdvanceMs":       { type: "int", min: 120, max: 5000, fallback: 520 },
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
        console.warn("[config.js] 规则 " + key + " 超出范围 [" + schema.min + ", " + schema.max + "]，已回退默认值:", fallback);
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

  window.CH00_AFFIX_GROUPS = [{"cat": "A. 方向与位置前缀", "items": [["re-", "向后；再次 (back, again)", "retract (撤回), rebuild (重建), reflect (反射)"], ["pre-", "在前；预先 (before)", "predict (预测), preliminary (初步的), prevent (预防)"], ["pro-", "向前；赞成 (forward)", "promote (促进), prospect (前景), propel (推进)"], ["sub- (suc-/sup-)", "在下；次级 (under)", "submit (提交), subtract (减去), suppress (压制)"], ["super- / sur-", "在上；超出 (above, over)", "supervise (监督), surpass (超越), surplus (盈余)"], ["trans-", "跨越；转换 (across)", "transform (转换), transmit (传输), transcend (超越)"], ["inter-", "相互；在中间 (between)", "interfere (干扰), interact (交互), interval (间隔)"], ["ex- / e-", "向外；前任 (out)", "extract (提取), exclude (排除), emit (散发)"], ["in- / im-", "向内；进入 (in, into)", "inspect (检查), import (进口), impose (强加)"], ["ad- (ac-/ap-/at-)", "朝向；加强 (to, toward)", "attract (吸引), approach (接近), adjust (调整)"], ["ab- / abs-", "离开；偏离 (away from)", "abstract (抽象的), abnormal (异常的), absent (缺席的)"], ["con- / com- / col-", "共同；全部 (together)", "contract (合同/收缩), compile (汇编), collapse (倒塌)"], ["de-", "向下；去除 (down, away)", "derive (源于), depress (压抑), decode (解码)"], ["per-", "贯穿；始终 (through)", "persist (持续), penetrate (穿透), permanent (永久的)"], ["circum-", "环绕；周围 (around)", "circumstance (境况), circuit (回路), circulate (循环)"], ["para-", "在旁；平行 (beside)", "parallel (平行的), parameter (参数), paradox (悖论)"]]}, {"cat": "B. 否定、相反与程度前缀", "items": [["un-", "不；解开动作 (not, reverse)", "uncertain (不确定的), unlock (解锁), unprecedented (空前的)"], ["dis-", "分开；否定 (apart, not)", "distract (分心), dismiss (解散/驳回), disclose (公开)"], ["in- / im- / il- / ir-", "不；无 (not)", "inevitable (必然的), irregular (不规则的), illiterate (不识字的)"], ["non-", "非；无 (absence of)", "nonsense (废话), nonprofit (非营利的), nonverbal (非语言的)"], ["contra- / counter-", "反对；逆向 (against)", "contradict (反驳), counteract (抵消), counterpart (对应方)"], ["anti-", "抗；防；反 (against)", "anticipate (预期), antibiotic (抗生素), antonym (反义词)"], ["mis-", "错误；不当 (wrongly)", "mislead (误导), misinterpret (误解), misfortune (不幸)"], ["mal-", "坏；失调 (bad, ill)", "malfunction (故障), malnutrition (营养不良), malicious (恶意的)"], ["over-", "过度；越过 (excessive, above)", "override (覆盖), overwhelm (压倒), overlook (忽略/俯瞰)"], ["under-", "不足；在下 (insufficient)", "underestimate (低估), undergo (经历), underlying (底层的)"]]}, {"cat": "C. 常用词性后缀", "items": [["-tion / -sion", "名词：过程或结果", "extraction (提取), regulation (规定), tension (紧张)"], ["-ity / -ty", "名词：性质或状态", "stability (稳定), ambiguity (含糊), capacity (容量)"], ["-ment", "名词：结果或手段", "adjustment (调整), commitment (投入), fragment (碎片)"], ["-ance / -ence", "名词：状态或持续行为", "persistence (坚持), reluctance (勉强), accordance (一致)"], ["-ive", "形容词/名词：有…倾向的", "compulsive (强迫的), incentive (诱因), perspective (视角)"], ["-able / -ible", "形容词：可…的", "sensible (明智的), vulnerable (易受损的), inevitable (必然的)"], ["-ous / -ious", "形容词：有…特征的", "ambiguous (含糊的), tedious (乏味的), rigorous (严密的)"], ["-al / -ial", "形容词/名词：…的；过程", "structural (结构的), manual (手册/手动的), proposal (提议)"], ["-ate", "动词/形容词：使成为…", "regulate (调节), fluctuate (波动), deliberate (故意的/深思的)"], ["-ize / -ise", "动词：使…化", "normalize (标准化), synchronize (同步), prioritize (排先后)"]]}];
  window.getRule = getRule;
  window.t = t;
  window.applyDeclarativeCopy = applyDeclarativeCopy;
})();
