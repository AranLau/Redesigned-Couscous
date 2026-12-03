/* ============================================================================
   Redesigned-Couscous · V4.6 通用静态框架配置中心 (assets/config.js)
   融合 DSH 风格配置兜底 + V2 人类 Heading 单一真源 + Chaos 背景抽卡池

   修改说明：
   1. 改文案 / UI Heading：直接改 APP_CONFIG.copy 引号内的内容。
   2. 改运行参数：改 APP_CONFIG.rules（越界或误删会自动回退默认值）。
   3. 换词库 / 改 Delta 继承：改 APP_CONFIG.decks（内核不再硬编码考纲名）。
   4. 改章节 Heading 与语境：改 APP_CONFIG.sceneHeadings（机器分词表留在 seed_data.js）。
   5. 加减背景抽卡与叙事模板：改 APP_CONFIG.chaosDeck（直接交给任意外部 LLM）。
   ============================================================================ */

var BUILTIN_DEFAULT_COPY = {
  // A. 全局与顶栏胶囊
  "app.version": "V4.6",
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
  "sop.step1": "1. 认识词根点「整组 Safe」；单行按 1 / 2 / 3 标状态（标 Gap 自动进词筐），按空格听读音。",
  "sop.step2": "2. 点底部词筐随机抽一张背景卡，一键复制故事提示词丢给任意 LLM 当中英混写爽文看或当文游演。",
  "sop.step3": "3. 玩完回来点「测验」抽查过关，按 Esc 可随时收起。",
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
  "card.word.blindTooltip": "生词，自动加入词筐 (快捷键 3)",
  "card.word.scarTooltip": "曾答错或看过提示（点击清除）",
  "card.word.speakTooltip": "播放读音 (空格键)",
  "focus.btn.safe": "1 · Safe",
  "focus.btn.hazy": "2 · Hazy",
  "focus.btn.gap": "3 · Gap",

  // D. 底部词筐与抽查面板
  "basket.bar.empty": "词筐 0",
  "basket.bar.count": "词筐 {count}",
  "basket.draw.emptyBtn": "抽 {gateMin} 词",
  "basket.draw.moreBtn": "+ 抽词",
  "basket.verify.btn": "测验",
  "basket.tray.title": "生词筐",
  "basket.chaos.rerollTooltip": "点一下随机换一张背景卡",
  "basket.copyPrompt.label": "复制故事",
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
  "gatekeeper.basket.title": "词筐抽查",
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
  "toast.basket.emptyForGatekeeper": "词筐为空，请先抽词或标 Gap"
};

var BUILTIN_DEFAULT_DECKS = [
  {
    id: "cet4",
    copyKey: "header.deck.cet4",
    label: "四级 (4,531)",
    title: "四级 (CET4_edited.txt)",
    shortLabel: "CET-4",
    shortBadge: "CET4",
    level: "CET4",
    bitMask: 1,
    deltaExclude: [],
    deltaLabelKey: "",
    deltaLabel: "",
    filename: "CET4_edited.txt",
    urls: [
      "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET4_edited.txt",
      "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET4_edited.txt"
    ]
  },
  {
    id: "cet6",
    copyKey: "header.deck.cet6",
    label: "六级 (2,219)",
    title: "六级 (CET6_edited.txt)",
    shortLabel: "CET-6",
    shortBadge: "CET6",
    level: "CET6",
    bitMask: 2,
    deltaExclude: ["cet4"],
    deltaLabelKey: "header.delta.cet6",
    deltaLabel: "只看六级新增词",
    filename: "CET6_edited.txt",
    urls: [
      "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET6_edited.txt",
      "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET6_edited.txt"
    ]
  },
  {
    id: "toefl",
    copyKey: "header.deck.toefl",
    label: "托福 (4,510)",
    title: "托福 (TOEFL.txt)",
    shortLabel: "TOEFL",
    shortBadge: "TOEFL",
    level: "TOEFL",
    bitMask: 4,
    deltaExclude: ["cet4", "cet6"],
    deltaLabelKey: "header.delta.toefl",
    deltaLabel: "只看托福新增词",
    filename: "TOEFL.txt",
    urls: [
      "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL.txt",
      "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL.txt"
    ]
  },
  {
    id: "toefl_pure",
    copyKey: "header.deck.toeflPure",
    label: "托福独有 (1,520)",
    title: "托福独有 (TOEFL_delete_CET4+6.txt)",
    shortLabel: "TOEFL+",
    shortBadge: "TOEFL+",
    level: "TOEFL_PURE",
    bitMask: 8,
    deltaExclude: [],
    deltaLabelKey: "",
    deltaLabel: "",
    filename: "TOEFL_delete_CET4+6.txt",
    urls: [
      "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL_delete_CET4%2B6.txt",
      "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL_delete_CET4%2B6.txt"
    ]
  }
];

var BUILTIN_DEFAULT_SCENE_HEADINGS = [
  { id: "Ch01", code: "Ch01", track: "A轨·本命高能区", title: "Ch01｜系统、架构与控制调节", subtitle: "工程框架、模块耦合、阈值边界与反馈控制", chat_context: "AI Agent 管线、二阶控制论、系统容错与架构重构" },
  { id: "Ch02", code: "Ch02", track: "A轨·本命高能区", title: "Ch02｜规则、组织与权力博弈", subtitle: "制度设立、权限委派、法规裁决与组织层级", chat_context: "组织社会学、政校企协同流程、合规风控与博弈规则" },
  { id: "Ch03", code: "Ch03", track: "A轨·本命高能区", title: "Ch03｜感知、认知与情绪缓冲", subtitle: "感官输入、注意觉察、记忆心智与情绪张力", chat_context: "认知工效学、注意力带宽管理、心理韧性与自我觉察" },
  { id: "Ch04", code: "Ch04", track: "B轨·学术论证区", title: "Ch04｜观点、言语与逻辑交锋", subtitle: "主张声称、反驳质疑、书面阐释与符号沟通", chat_context: "学术阅读立场判断、苏格拉底诘问、提案答辩与论证拆解" },
  { id: "Ch05", code: "Ch05", track: "B轨·学术论证区", title: "Ch05｜因果、演化与动态趋势", subtitle: "牵引推演、增长衰减、状态跃迁与周期波动", chat_context: "因果推断、数据波动曲线、技术演进范式与长周期复利" },
  { id: "Ch06", code: "Ch06", track: "B轨·学术论证区", title: "Ch06｜判断、度量与真伪核验", subtitle: "确信辨识、定量比率、误差校准与危机评判", chat_context: "数据治理审计、置信度评估、抽样检验与指标设计" },
  { id: "Ch07", code: "Ch07", track: "C轨·现实与学科区", title: "Ch07｜商业、价值与资源配置", subtitle: "成本收益、资产估值、供需契约与激励分配", chat_context: "六账户财务规划、商业模式闭环、补贴申报与资源杠杆" },
  { id: "Ch08", code: "Ch08", track: "C轨·现实与学科区", title: "Ch08｜工程、制造与物理作用", subtitle: "推压投射、断裂熔合、空间运载与机械形变", chat_context: "硬件装机改造、物理力学直觉、工业制造与空间传输" },
  { id: "Ch09", code: "Ch09", track: "C轨·现实与学科区", title: "Ch09｜科研、探索与技术实验", subtitle: "样本筛选、现象观测、假说验证与学术学科", chat_context: "计算社会科学研究、实验室方法、论文阅读与跨学科探索" },
  { id: "Ch10", code: "Ch10", track: "C轨·现实与学科区", title: "Ch10｜社会、关系与日常协同", subtitle: "群体聚合、契约联结、居住迁徙与人际互动", chat_context: "日常高频生活沟通、团队协作边界、家庭与社会网络" },
  { id: "Ch11", code: "Ch11", track: "C轨·现实与学科区", title: "Ch11｜时间、生命与自然生态", subtitle: "时序周期、物种演化、地理地貌与生态环境", chat_context: "托福自然科学阅读（生物/地质/生态/气象）高频场景" },
  { id: "Ch12", code: "Ch12", track: "C轨·现实与学科区", title: "Ch12｜通用核心词族与熟词僻义底座", subtitle: "跨场景高频动作、状态修饰与易混短词微簇", chat_context: "高频多义动词搭配、阅读长难句粘合剂与写作地道修饰词" }
];

var BUILTIN_DEFAULT_CHAOS_DECK = {
  scenarios: [
    {
      id: "ceo",
      label: "霸总火葬场",
      vibe: "高定西装、红酒泼身、追妻火葬场、强情绪拉扯与反杀张力",
      hook: "像热门中英混写霸总爽文一样推进戏剧冲突，拒绝温吞水"
    },
    {
      id: "cyber",
      label: "赛博雨夜审讯",
      vibe: "酸雨霓虹、义体过载、黑市走私、海关审讯室的真假口供博弈",
      hook: "冷硬赛博黑色电影质感，每句对话都藏着试探与反转"
    },
    {
      id: "mystery",
      label: "暴风雪山庄",
      vibe: "孤岛庄园、遗产宣读、停电密室、全员各有秘密的古典推理对峙",
      hook: "阿加莎式密集线索与心理攻防，每个细节都可能是不在场证明破绽"
    },
    {
      id: "rules",
      label: "规则怪谈副本",
      vibe: "深夜怪谈副本、墙上血字守则、倒计时压迫、一步踏错即触发异变",
      hook: "把目标词藏进诡异规则和求生推演里，氛围阴冷克制但信息密度高"
    },
    {
      id: "office",
      label: "大厂宫斗周报",
      vibe: "晋升答辩、OKR 甩锅、茶水间密谋、裁员风声与向上管理极限拉扯",
      hook: "精准辛辣的职场黑色幽默，表面客气实则刀刀见血"
    },
    {
      id: "scifi",
      label: "深空飞船叛变",
      vibe: "休眠舱提前苏醒、氧气配额告警、船载 AI 逻辑悖论与舰桥夺权",
      hook: "硬科幻封闭空间压迫感，人物在理性推演与求生本能间抉择"
    },
    {
      id: "xianxia",
      label: "宗门退婚逆袭",
      vibe: "退婚当众打脸、秘境残魂觉醒、炸炉炼丹、长老暗算与越级反杀",
      hook: "节奏干脆利落的网文爽感，用现代英文词精确扎进古典修仙名场面"
    },
    {
      id: "essay",
      label: "外刊冷静特写",
      vibe: "经济学人 / 纽约客式微型非虚构特写，克制、锋利、信息密度高",
      hook: "围绕真实社会/科技切面写一段有观点的短特写，拒绝鸡汤与套话"
    },
    {
      id: "crossover",
      label: "硬核缝合怪",
      vibe: "故意把现代硬核工程/社会学概念和狗血修仙/霸总冲突撞在一起，一本正经地荒诞",
      hook: "把极客冷幽默和网文爽感焊死，反差越离谱越严肃越好笑",
      injectSceneTheme: true
    }
  ],
  promptTemplate: [
    "# 中英混写小说片段 · {scenarioLabel}（{wordCount} 词 · {deckBadge}）",
    "风格设定：{scenarioVibe}。",
    "叙事要求：{scenarioHook}。",
    "{sceneThemeLine}## 目标词（共 {wordCount} 词，自然揉进正文）",
    "{wordLines}",
    "",
    "## 行文示范（照此语感直接开写，不用打招呼）",
    "> 他骤然 overturn（掀翻）茶几，水晶杯重重 smash（砸碎）在地面。她没有 grovel（卑躬屈膝），只是冷静地提出分期 compensate（赔偿）。",
    "",
    "## 写作规则",
    "1. 直接输出一段 300–450 字的连贯网文小说段落（中英混写），自然嵌入上面全部 {wordCount} 个英文词且首次出现时紧跟括号简注中文；严禁讲课、人物设定表、舞台指示或末尾词汇核对表。",
    "2. 结尾停在一个具体悬念上，给 2 个短选项让我接戏；我回「继续」你就顺着往下写。"
  ].join("\n")
};

window.APP_CONFIG = {
  copy: Object.assign({}, BUILTIN_DEFAULT_COPY),

  rules: {
    "deck.defaultId": "cet4",                    // 默认词库（对应 decks[].id）
    "scene.defaultId": "Ch01",                   // 默认章节: "Ch00" | "ALL" | sceneHeadings[].id
    "theme.defaultMode": "system",               // 默认外观: "light" | "dark" | "system"
    "workspace.defaultColumns": 1,               // 默认列数: 1 (单栏) | 2 (双栏)
    "workspace.treePageSize": 48,                // 单次加载词组数（8-300）
    "compiler.microClusterSize": 8,              // 短词每组词数（3-30）
    "basket.gateMin": 12,                        // 每次抽词下限（1-60）
    "basket.gateMax": 15,                        // 每次抽词上限（1-80）
    "basket.maxPerTree": 2,                      // 单批同词根/词组最多抽几词（1-10，防同根扎堆）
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
  },

  decks: BUILTIN_DEFAULT_DECKS.map(function (d) {
    return Object.assign({}, d, {
      deltaExclude: d.deltaExclude.slice(),
      urls: d.urls.slice()
    });
  }),

  sceneHeadings: BUILTIN_DEFAULT_SCENE_HEADINGS.map(function (s) {
    return Object.assign({}, s);
  }),

  chaosDeck: {
    scenarios: BUILTIN_DEFAULT_CHAOS_DECK.scenarios.map(function (sc) {
      return Object.assign({}, sc);
    }),
    promptTemplate: BUILTIN_DEFAULT_CHAOS_DECK.promptTemplate
  }
};

(function initAppConfigRuntime() {
  var FALLBACK_COPY = Object.freeze(Object.assign({}, BUILTIN_DEFAULT_COPY));

  function getConfiguredDecks() {
    var list = (window.APP_CONFIG && Array.isArray(window.APP_CONFIG.decks) && window.APP_CONFIG.decks.length > 0)
      ? window.APP_CONFIG.decks
      : BUILTIN_DEFAULT_DECKS;
    var normalized = [];
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (!d || !d.id) continue;
      normalized.push({
        id: String(d.id),
        copyKey: d.copyKey || "",
        label: d.label || String(d.id),
        title: d.title || d.label || String(d.id),
        shortLabel: d.shortLabel || d.shortBadge || String(d.id).toUpperCase(),
        shortBadge: d.shortBadge || d.shortLabel || String(d.id).toUpperCase(),
        level: d.level || String(d.id).toUpperCase(),
        bitMask: Number.isInteger(d.bitMask) ? d.bitMask : (1 << i),
        deltaExclude: Array.isArray(d.deltaExclude) ? d.deltaExclude.slice() : [],
        deltaLabelKey: d.deltaLabelKey || "",
        deltaLabel: d.deltaLabel || "",
        filename: d.filename || (String(d.id) + ".txt"),
        urls: Array.isArray(d.urls) ? d.urls.slice() : []
      });
    }
    return normalized.length > 0 ? normalized : BUILTIN_DEFAULT_DECKS;
  }

  function getConfiguredDeckById(deckId) {
    var decks = getConfiguredDecks();
    for (var i = 0; i < decks.length; i++) {
      if (decks[i].id === deckId) return decks[i];
    }
    return null;
  }

  function getMergedScenesMeta() {
    var headings = (window.APP_CONFIG && Array.isArray(window.APP_CONFIG.sceneHeadings) && window.APP_CONFIG.sceneHeadings.length > 0)
      ? window.APP_CONFIG.sceneHeadings
      : BUILTIN_DEFAULT_SCENE_HEADINGS;
    var rawSeed = Array.isArray(window.SCENE_CHAPTERS_META) ? window.SCENE_CHAPTERS_META : [];
    var seedById = {};
    for (var i = 0; i < rawSeed.length; i++) {
      if (rawSeed[i] && rawSeed[i].id) seedById[rawSeed[i].id] = rawSeed[i];
    }

    var merged = [];
    var seen = {};
    for (var j = 0; j < headings.length; j++) {
      var h = headings[j];
      if (!h || !h.id) continue;
      var s = seedById[h.id] || {};
      seen[h.id] = true;
      merged.push({
        id: h.id,
        code: h.code || s.code || h.id,
        track: h.track || s.track || "",
        title: h.title || s.title || h.id,
        subtitle: h.subtitle || s.subtitle || "",
        chat_context: h.chat_context || s.chat_context || "",
        zh_keywords: Array.isArray(h.zh_keywords) ? h.zh_keywords : (Array.isArray(s.zh_keywords) ? s.zh_keywords : [])
      });
    }
    for (var k = 0; k < rawSeed.length; k++) {
      var extra = rawSeed[k];
      if (extra && extra.id && !seen[extra.id]) {
        merged.push(extra);
      }
    }
    return merged;
  }

  function getChaosScenarios() {
    var cfgDeck = window.APP_CONFIG && window.APP_CONFIG.chaosDeck;
    var list = (cfgDeck && Array.isArray(cfgDeck.scenarios) && cfgDeck.scenarios.length > 0)
      ? cfgDeck.scenarios
      : BUILTIN_DEFAULT_CHAOS_DECK.scenarios;
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var sc = list[i];
      if (!sc || !sc.id || !sc.label) continue;
      out.push({
        id: String(sc.id),
        label: String(sc.label),
        vibe: String(sc.vibe || sc.label),
        hook: String(sc.hook || "自然推进高张力剧情"),
        injectSceneTheme: Boolean(sc.injectSceneTheme)
      });
    }
    return out.length > 0 ? out : BUILTIN_DEFAULT_CHAOS_DECK.scenarios;
  }

  function renderChaosPrompt(scenario, vars) {
    var cfgDeck = window.APP_CONFIG && window.APP_CONFIG.chaosDeck;
    var tpl = (cfgDeck && typeof cfgDeck.promptTemplate === "string" && cfgDeck.promptTemplate.trim())
      ? cfgDeck.promptTemplate
      : BUILTIN_DEFAULT_CHAOS_DECK.promptTemplate;
    var sc = scenario || getChaosScenarios()[0];
    var rawTheme = vars && vars.sceneTheme ? String(vars.sceneTheme).trim() : "";
    var sceneThemeLine = (sc.injectSceneTheme && rawTheme)
      ? ("强行缝合的硬核线索：" + rawTheme + "。\n\n")
      : "\n";
    var merged = Object.assign({
      scenarioId: sc.id,
      scenarioLabel: sc.label,
      scenarioVibe: sc.vibe,
      scenarioHook: sc.hook,
      sceneTheme: rawTheme,
      sceneThemeLine: sceneThemeLine,
      deckBadge: "",
      wordCount: 0,
      wordLines: ""
    }, vars || {});
    return tpl.replace(/\{([a-zA-Z0-9_]+)\}/g, function (match, varName) {
      return Object.prototype.hasOwnProperty.call(merged, varName) && merged[varName] !== undefined
        ? String(merged[varName])
        : match;
    });
  }

  function getValidDeckIds() {
    return getConfiguredDecks().map(function (d) { return d.id; });
  }

  function getValidSceneIds() {
    var ids = ["ALL", "Ch00"];
    var scenes = getMergedScenesMeta();
    for (var i = 0; i < scenes.length; i++) {
      if (ids.indexOf(scenes[i].id) === -1) ids.push(scenes[i].id);
    }
    return ids;
  }

  var RULE_SCHEMAS = {
    "deck.defaultId":                 { type: "enum", valuesFn: getValidDeckIds, fallback: "cet4" },
    "scene.defaultId":                { type: "enum", valuesFn: getValidSceneIds, fallback: "Ch01" },
    "theme.defaultMode":              { type: "enum", values: ["light", "dark", "system"], fallback: "system" },
    "workspace.defaultColumns":       { type: "enum", values: [1, 2], fallback: 1 },
    "workspace.treePageSize":         { type: "int", min: 8, max: 300, fallback: 48 },
    "compiler.microClusterSize":      { type: "int", min: 3, max: 30, fallback: 8 },
    "basket.gateMin":                 { type: "int", min: 1, max: 60, fallback: 12 },
    "basket.gateMax":                 { type: "int", min: 1, max: 80, fallback: 15 },
    "basket.maxPerTree":              { type: "int", min: 1, max: 10, fallback: 2 },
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
      var allowed = typeof schema.valuesFn === "function" ? schema.valuesFn() : schema.values;
      if (allowed.indexOf(raw) !== -1) return raw;
      var effectiveFallback = allowed.indexOf(fallback) !== -1 ? fallback : (allowed[0] !== undefined ? allowed[0] : fallback);
      console.warn("[config.js] 规则 " + key + " 不在允许范围 (" + allowed.join("/") + ") 内，已回退默认值:", effectiveFallback);
      return effectiveFallback;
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
      comboBurstThreshold: getRule("gatekeeper.comboBurstThreshold")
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
  window.getConfiguredDecks = getConfiguredDecks;
  window.getConfiguredDeckById = getConfiguredDeckById;
  window.getMergedScenesMeta = getMergedScenesMeta;
  window.getChaosScenarios = getChaosScenarios;
  window.renderChaosPrompt = renderChaosPrompt;
  window.getRule = getRule;
  window.t = t;
  window.applyDeclarativeCopy = applyDeclarativeCopy;
})();
