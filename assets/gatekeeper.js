/* ============================================================================
   CYBERNETIC TRIAGE V3 · GATEKEEPER & TREE BOSS VERIFICATION ENGINE
   Transplanted from gityuanbao/liuxiaoyan-action (study-mission / choice / boss / feedback):
   - Zero-file Web Audio API synthesizer + SpeechSynthesis word pronunciation
   - Bounded interleaved retest queue (2 intervening fillers, max 1 retry/word)
   - Root-sibling & non-overlapping meaning distractor generator
   - 3-Word Whole-Tree Boss Gate Check for trees >= 6 words
   - Dual-layer CSS armor bar trail + persistent orange scar badge (0-byte Save Key impact)
   ============================================================================ */

const STORAGE_SCAR_KEY       = "cet4_triage_v2_scar_set";
const STORAGE_SOUND_PREF_KEY = "cet4_triage_v2_sound_enabled";
const STORAGE_BOSS_PREF_KEY  = "cet4_triage_v2_boss_guard_enabled";
const STORAGE_GK_MODE_KEY    = "cet4_triage_v2_gk_answer_mode";

let synthAudioCtx = null;

const gkState = {
  open: false,
  sessionKind: "basket",        // "basket" | "tree_boss"
  targetTreeId: null,
  answerMode: "choose_meaning", // "choose_meaning" | "choose_word" | "cloze_spell"
  phase: "quiz",                // "quiz" | "debrief"
  baseWords: [],                // Array of { wordObj, tree }
  queue: [],                    // Array of { wordObj, tree, stepMode: 'initial'|'filler'|'retest' }
  cursor: 0,
  records: {},                  // { [wordLower]: { attempts, firstTryClean, assisted, retestPassed, resolved, finalTier } }
  passedCount: 0,
  combo: 0,
  maxCombo: 0,
  currentQuestion: null,        // Cached choice options or cloze state for current cursor
  answeredCurrent: false,
  lastOutcome: null,            // { ok, label, accent, selectedId, typedValue }
  animClass: "",
  advanceTimer: null
};

/* ============================================================================
   1. PERSISTENCE FOR SCARS & TACTICAL PREFERENCES
   ============================================================================ */

function loadGatekeeperPrefs() {
  appState.scarSet = new Set();
  appState.soundEnabled = typeof getRule === "function" ? getRule("gatekeeper.defaultSoundEnabled", true) : true;
  appState.treeBossGuardEnabled = typeof getRule === "function" ? getRule("gatekeeper.defaultTreeBossGuard", true) : true;
  gkState.answerMode = typeof getRule === "function" ? getRule("gatekeeper.defaultAnswerMode", "choose_meaning") : "choose_meaning";

  try {
    const rawScars = localStorage.getItem(STORAGE_SCAR_KEY);
    if (rawScars) {
      const arr = JSON.parse(rawScars);
      if (Array.isArray(arr)) {
        arr.forEach(w => { if (typeof w === "string" && w) appState.scarSet.add(w); });
      }
    }
    const rawSound = localStorage.getItem(STORAGE_SOUND_PREF_KEY);
    if (rawSound !== null) appState.soundEnabled = rawSound !== "0";

    const rawBoss = localStorage.getItem(STORAGE_BOSS_PREF_KEY);
    if (rawBoss !== null) appState.treeBossGuardEnabled = rawBoss !== "0";

    const rawMode = localStorage.getItem(STORAGE_GK_MODE_KEY);
    if (rawMode && ["choose_meaning", "choose_word", "cloze_spell"].includes(rawMode)) {
      gkState.answerMode = rawMode;
    }
  } catch (_) {}
}

function saveGatekeeperPrefs() {
  try {
    localStorage.setItem(STORAGE_SCAR_KEY, JSON.stringify(Array.from(appState.scarSet || [])));
    localStorage.setItem(STORAGE_SOUND_PREF_KEY, appState.soundEnabled ? "1" : "0");
    localStorage.setItem(STORAGE_BOSS_PREF_KEY, appState.treeBossGuardEnabled ? "1" : "0");
    localStorage.setItem(STORAGE_GK_MODE_KEY, gkState.answerMode);
  } catch (_) {}
}

function addWordScar(wordLower) {
  if (!wordLower) return;
  appState.scarSet.add(wordLower);
  saveGatekeeperPrefs();
}

function clearSingleWordScar(wordLower, event) {
  if (event && event.stopPropagation) event.stopPropagation();
  if (!appState.scarSet || !appState.scarSet.has(wordLower)) return;
  appState.scarSet.delete(wordLower);
  saveGatekeeperPrefs();
  showToast(`已移除「${wordLower}」的曾错橙标`);
  renderAll();
}

function toggleSoundEnabled() {
  appState.soundEnabled = !appState.soundEnabled;
  saveGatekeeperPrefs();
  if (appState.soundEnabled) playSynthSfx("click");
  renderAll();
  if (gkState.open) renderGatekeeperModal();
}

function toggleTreeBossGuard() {
  appState.treeBossGuardEnabled = !appState.treeBossGuardEnabled;
  saveGatekeeperPrefs();
  playSynthSfx("click");
  showToast(
    appState.treeBossGuardEnabled
      ? (typeof t === "function" ? t("toast.bossGuard.on") : "🛡️ 已开启大树守门抽查")
      : (typeof t === "function" ? t("toast.bossGuard.off") : "⚡ 已切回极速放行")
  );
  renderAll();
}

/* ============================================================================
   2. ZERO-FILE WEB AUDIO SYNTHESIZER & SPEECH SYNTHESIS
   ============================================================================ */

function ensureAudioContext() {
  if (!appState.soundEnabled) return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!synthAudioCtx) synthAudioCtx = new Ctx();
    if (synthAudioCtx.state === "suspended") {
      synthAudioCtx.resume().catch(() => {});
    }
    return synthAudioCtx;
  } catch (_) {
    return null;
  }
}

function playTone(ctx, freq, startOffset, duration, type, peakGain) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "triangle";
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + startOffset + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.015);
}

function playSynthSfx(kind) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    if (kind === "click") {
      playTone(ctx, 620, 0, 0.045, "sine", 0.05);
    } else if (kind === "hit") {
      playTone(ctx, 540, 0, 0.07, "triangle", 0.09);
      playTone(ctx, 810, 0.045, 0.11, "triangle", 0.10);
    } else if (kind === "burst") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(ctx, f, idx * 0.04, 0.14, "triangle", 0.11);
      });
    } else if (kind === "miss") {
      playTone(ctx, 235, 0, 0.11, "sine", 0.09);
      playTone(ctx, 168, 0.08, 0.16, "sine", 0.08);
    } else if (kind === "victory") {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        playTone(ctx, f, idx * 0.055, 0.2, "triangle", 0.11);
      });
    }
  } catch (_) {}
}

function speakEnglishWord(word, event) {
  if (event && event.stopPropagation) event.stopPropagation();
  if (!word) return;
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(word));
    utter.lang = typeof getRule === "function" ? getRule("tts.lang", "en-US") : "en-US";
    utter.rate = typeof getRule === "function" ? getRule("tts.rate", 0.96) : 0.96;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

/* ============================================================================
   3. MEANING DE-DUPLICATION & SMART ROOT-SIBLING DISTRACTOR GENERATOR
   ============================================================================ */

function compactMeaningText(meaning) {
  const raw = String(meaning || "").trim();
  if (!raw) return "考纲核心词";
  const segs = raw.split(/[;；]/).map(s => s.trim()).filter(Boolean);
  const first = segs.slice(0, 2).join("；");
  return first.length > 42 ? first.slice(0, 41) + "…" : first;
}

function tokenizeMeaningSet(wordObj) {
  const clean = String(wordObj?.meaning || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\b(?:n|v|vt|vi|adj|adv|a|prep|pron|conj|int|aux|num|det)\./g, " ");
  const tokens = clean
    .split(/[;；,，、/（）()\s]+/)
    .map(t => t.trim())
    .filter(t => t.length >= 2);
  return new Set(tokens);
}

function meaningsOverlap(a, b) {
  const setA = tokenizeMeaningSet(a);
  const setB = tokenizeMeaningSet(b);
  for (const tok of setA) {
    if (setB.has(tok)) return true;
  }
  return false;
}

function shuffleCopy(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function buildSmartQuestion(item, mode) {
  const { wordObj, tree } = item;
  if (mode === "cloze_spell") {
    const w = wordObj.word;
    const revealTwo = false;
    return {
      mode: "cloze_spell",
      wordLower: wordObj.wordLower,
      promptMeaning: compactMeaningText(wordObj.meaning),
      treeHint: `${tree.kindBadge} · ${tree.title}`,
      revealExtra: revealTwo,
      skeleton: formatClozeSkeleton(w, revealTwo)
    };
  }

  const usedWords = new Set([wordObj.wordLower]);
  const usedLabels = new Set([
    mode === "choose_meaning" ? compactMeaningText(wordObj.meaning) : wordObj.wordLower
  ]);
  const distractors = [];

  const tryPool = (candidates) => {
    const shuffled = shuffleCopy(candidates);
    for (let i = 0; i < shuffled.length; i++) {
      if (distractors.length >= 3) break;
      const cand = shuffled[i];
      if (!cand || usedWords.has(cand.wordLower)) continue;
      const lbl = mode === "choose_meaning" ? compactMeaningText(cand.meaning) : cand.wordLower;
      if (!lbl || usedLabels.has(lbl)) continue;
      if (meaningsOverlap(wordObj, cand)) continue;
      if (distractors.some(d => meaningsOverlap(d, cand))) continue;
      usedWords.add(cand.wordLower);
      usedLabels.add(lbl);
      distractors.push(cand);
    }
  };

  // Priority 1: Same derivative tree siblings (tests prefix/suffix precision!)
  if (tree && Array.isArray(tree.words)) {
    tryPool(tree.words);
  }
  // Priority 2: Same scene chapter words
  if (distractors.length < 3 && appState.compiled && tree) {
    const sceneTrees = appState.compiled.sceneTreesMap.get(tree.sceneId) || [];
    const sceneWords = [];
    for (let t = 0; t < sceneTrees.length && sceneWords.length < 180; t++) {
      sceneWords.push(...sceneTrees[t].words);
    }
    tryPool(sceneWords);
  }
  // Priority 3: Global active deck fallback
  if (distractors.length < 3 && appState.compiled) {
    const allW = appState.compiled.sortedWords || [];
    const sample = [];
    const step = Math.max(1, Math.floor(allW.length / 120));
    for (let idx = 0; idx < allW.length; idx += step) sample.push(allW[idx]);
    tryPool(sample);
  }

  const options = shuffleCopy([wordObj, ...distractors]).map((cand, idx) => ({
    optId: `opt_${idx}`,
    wordLower: cand.wordLower,
    label: mode === "choose_meaning" ? compactMeaningText(cand.meaning) : cand.word,
    subLabel: mode === "choose_meaning" ? "" : (cand.phonetic || cand.badge || ""),
    isCorrect: cand.wordLower === wordObj.wordLower
  }));

  return {
    mode,
    wordLower: wordObj.wordLower,
    promptTitle: mode === "choose_meaning" ? wordObj.word : compactMeaningText(wordObj.meaning),
    promptSub: mode === "choose_meaning"
      ? `${wordObj.phonetic || ""} · 所属簇：${tree.sceneId} ${tree.kindBadge}`
      : `场景簇提示：${tree.sceneId} · ${tree.title}`,
    options
  };
}

function formatClozeSkeleton(word, revealExtra) {
  const chars = String(word || "").split("");
  if (chars.length <= 2) return chars[0] + " _";
  return chars.map((ch, idx) => {
    if (!/[a-zA-Z]/.test(ch)) return ch;
    if (idx === 0) return ch;
    if (idx === chars.length - 1 && chars.length >= 4) return ch;
    if (revealExtra && (idx === 1 || idx === chars.length - 2)) return ch;
    return "_";
  }).join(" ");
}

/* ============================================================================
   4. SESSION INITIALIZATION (IN-BASKET GATEKEEPER & 3-WORD TREE BOSS)
   ============================================================================ */

function lookupWordWithTree(wordLower) {
  if (!appState.compiled) return null;
  const trees = appState.compiled.allTrees || [];
  for (let i = 0; i < trees.length; i++) {
    const hit = trees[i].words.find(w => w.wordLower === wordLower);
    if (hit) return { wordObj: hit, tree: trees[i] };
  }
  return null;
}

function startGatekeeperSession(sessionKind, items, targetTreeId = null) {
  clearTimeout(gkState.advanceTimer);
  gkState.open = true;
  gkState.sessionKind = sessionKind;
  gkState.targetTreeId = targetTreeId;
  gkState.phase = "quiz";
  gkState.baseWords = items.slice();
  gkState.queue = items.map(it => ({
    wordObj: it.wordObj,
    tree: it.tree,
    stepMode: "initial"
  }));
  gkState.cursor = 0;
  gkState.records = {};
  items.forEach(it => {
    gkState.records[it.wordObj.wordLower] = {
      attempts: 0,
      firstTryClean: false,
      assisted: false,
      retestPassed: false,
      retries: 0,
      resolved: false,
      finalTier: 3
    };
  });
  gkState.passedCount = 0;
  gkState.combo = 0;
  gkState.maxCombo = 0;
  gkState.answeredCurrent = false;
  gkState.lastOutcome = null;
  gkState.animClass = "";
  gkState.currentQuestion = buildSmartQuestion(gkState.queue[0], gkState.answerMode);

  renderGatekeeperModal();
  focusClozeInputIfNeeded();
}

function quickLaunchBasketGatekeeper() {
  if (appState.basketWords.length === 0) {
    drawSmartDailyBasket();
  }
  if (appState.basketWords.length > 0) {
    openBasketGatekeeper();
  }
}

function openBasketGatekeeper() {
  if (!appState.compiled) return;
  if (appState.basketWords.length === 0) {
    showToast(typeof t === "function" ? t("toast.basket.emptyForGatekeeper") : "实战篮为空，请先抽取词条入篮", "error");
    return;
  }
  const items = [];
  appState.basketWords.forEach(wLower => {
    const found = lookupWordWithTree(wLower);
    if (found) items.push(found);
  });
  if (items.length === 0) {
    showToast("当前词包未找到篮内词条，请重新抽篮", "error");
    return;
  }
  playSynthSfx("click");
  startGatekeeperSession("basket", items, null);
}

function pickTreeBossWords(tree) {
  const rankWord = (w) => {
    const hasScar = appState.scarSet && appState.scarSet.has(w.wordLower) ? 0 : 1;
    const st = getWordState(w.wordLower);
    const stPri = st === 3 ? 0 : st === 2 ? 1 : st === 0 ? 2 : 3;
    const tierPri = w.badge === "纯TOEFL" ? 0 : w.badge === "CET6+" ? 1 : 2;
    return hasScar * 1000 + stPri * 100 + tierPri * 10 - Math.min(9, w.word.length);
  };
  const bossCount = typeof getRule === "function" ? getRule("gatekeeper.treeBossCount", 3) : 3;
  const sorted = tree.words.slice().sort((a, b) => rankWord(a) - rankWord(b));
  const topPool = sorted.slice(0, Math.min(Math.max(6, bossCount * 2), sorted.length));
  return shuffleCopy(topPool).slice(0, Math.min(bossCount, topPool.length)).map(wordObj => ({ wordObj, tree }));
}

function openTreeBossCheck(tree) {
  const guardItems = pickTreeBossWords(tree);
  playSynthSfx("click");
  startGatekeeperSession("tree_boss", guardItems, tree.treeId);
}

function bypassTreeBossAndMarkSafe() {
  const treeId = gkState.targetTreeId;
  closeGatekeeperModal();
  if (treeId) {
    forceMarkWholeTreeSafe(treeId);
  }
}

function closeGatekeeperModal() {
  clearTimeout(gkState.advanceTimer);
  gkState.open = false;
  const modal = document.getElementById("gatekeeper-modal");
  if (modal) modal.classList.add("hidden");
  renderAll();
}

function setGatekeeperAnswerMode(mode) {
  if (!["choose_meaning", "choose_word", "cloze_spell"].includes(mode)) return;
  clearTimeout(gkState.advanceTimer);
  gkState.answerMode = mode;
  saveGatekeeperPrefs();
  if (gkState.phase === "quiz" && gkState.queue[gkState.cursor] && !gkState.answeredCurrent) {
    gkState.currentQuestion = buildSmartQuestion(gkState.queue[gkState.cursor], mode);
  }
  playSynthSfx("click");
  renderGatekeeperModal();
  focusClozeInputIfNeeded();
}

/* ============================================================================
   5. INTERLEAVED RETEST QUEUE & ANSWER EVALUATION (StudyMission Transplant)
   ============================================================================ */

function revealClozeAssist() {
  if (!gkState.open || gkState.phase !== "quiz" || gkState.answeredCurrent) return;
  const item = gkState.queue[gkState.cursor];
  if (!item || !gkState.currentQuestion) return;
  const rec = gkState.records[item.wordObj.wordLower];
  rec.assisted = true;
  addWordScar(item.wordObj.wordLower);
  gkState.currentQuestion.revealExtra = true;
  gkState.currentQuestion.skeleton = formatClozeSkeleton(item.wordObj.word, true);
  playSynthSfx("click");
  renderGatekeeperModal();
  focusClozeInputIfNeeded();
}

function enqueueInterleavedRetest(failedItem) {
  const wKey = failedItem.wordObj.wordLower;
  const rec = gkState.records[wKey];
  const maxRetests = typeof getRule === "function" ? getRule("gatekeeper.maxRetestsPerWord", 1) : 1;
  if (!rec || rec.retries >= maxRetests || failedItem.stepMode === "filler") return;
  rec.retries++;

  // Ensure configured distinct intervening words before retesting (prevents rote echo)
  const configuredGap = typeof getRule === "function" ? getRule("gatekeeper.retestGap", 2) : 2;
  const targetGap = Math.min(configuredGap, Math.max(0, gkState.baseWords.length - 1));
  const upcomingDistinct = new Set(
    gkState.queue
      .slice(gkState.cursor + 1)
      .filter(x => x.wordObj.wordLower !== wKey)
      .map(x => x.wordObj.wordLower)
  );

  for (let i = 0; i < gkState.baseWords.length; i++) {
    if (upcomingDistinct.size >= targetGap) break;
    const candidate = gkState.baseWords[i];
    const cKey = candidate.wordObj.wordLower;
    if (cKey !== wKey && !upcomingDistinct.has(cKey)) {
      gkState.queue.push({
        wordObj: candidate.wordObj,
        tree: candidate.tree,
        stepMode: "filler"
      });
      upcomingDistinct.add(cKey);
    }
  }

  gkState.queue.push({
    wordObj: failedItem.wordObj,
    tree: failedItem.tree,
    stepMode: "retest"
  });
}

function evaluateCurrentAnswer(isCorrect, detail = {}) {
  if (!gkState.open || gkState.phase !== "quiz" || gkState.answeredCurrent) return;
  const item = gkState.queue[gkState.cursor];
  if (!item) return;

  const wKey = item.wordObj.wordLower;
  const rec = gkState.records[wKey];
  rec.attempts++;
  gkState.answeredCurrent = true;

  const isFiller = item.stepMode === "filler";
  const cleanUnassisted = isCorrect && !rec.assisted;

  if (isCorrect) {
    gkState.combo++;
    if (gkState.combo > gkState.maxCombo) gkState.maxCombo = gkState.combo;

    if (item.stepMode === "initial" && cleanUnassisted) {
      rec.firstTryClean = true;
      rec.resolved = true;
      rec.finalTier = 1; // 🔘 稳
      gkState.passedCount++;
    } else if (item.stepMode === "initial" && rec.assisted) {
      // Used hint on initial attempt -> schedule interleaved retest without assistance
      rec.assisted = false; // Clear flag for upcoming unassisted retest, scar stays
      rec.firstTryClean = false;
      enqueueInterleavedRetest(item);
    } else if (item.stepMode === "retest") {
      rec.retestPassed = true;
      rec.resolved = true;
      rec.finalTier = 2; // 🟡 夹 (rescued on retest -> avoid false safe!)
      gkState.passedCount++;
    }

    const burstThreshold = typeof getRule === "function" ? getRule("gatekeeper.comboBurstThreshold", 4) : 4;
    const isBurst = gkState.combo >= burstThreshold;
    playSynthSfx(isBurst ? "burst" : "hit");
    if (appState.soundEnabled) speakEnglishWord(item.wordObj.word);

    const receiptLabel = isFiller
      ? `穿插缓冲命中 · 连击 x${gkState.combo}`
      : item.stepMode === "retest"
        ? "复测救回 −1 甲（记为🟡夹生留存）"
        : rec.retries > 0
          ? "提示辅助通过 · 稍后穿插无提示复测"
          : isBurst
            ? `🔥 四连爆发 −1 甲（Combo x${gkState.combo}）`
            : "确认破甲 −1（直通🔘稳态）";

    gkState.lastOutcome = {
      ok: true,
      label: receiptLabel,
      accent: isBurst ? "amber" : "emerald",
      ...detail
    };
    gkState.animClass = "gk-anim-hit";

    renderGatekeeperModal();

    const advanceMs = typeof getRule === "function" ? getRule("gatekeeper.autoAdvanceMs", 560) : 560;
    clearTimeout(gkState.advanceTimer);
    gkState.advanceTimer = setTimeout(() => {
      stepGatekeeperNext();
    }, advanceMs);
  } else {
    gkState.combo = 0;
    addWordScar(wKey);
    playSynthSfx("miss");
    if (appState.soundEnabled) speakEnglishWord(item.wordObj.word);

    if (item.stepMode === "initial") {
      rec.firstTryClean = false;
      enqueueInterleavedRetest(item);
    } else if (item.stepMode === "retest") {
      rec.retestPassed = false;
      rec.resolved = false;
      rec.finalTier = 3; // 🔴 盲
    }

    const gapCount = typeof getRule === "function" ? getRule("gatekeeper.retestGap", 2) : 2;
    gkState.lastOutcome = {
      ok: false,
      label: item.stepMode === "retest"
        ? "⚠️ 复测仍未破甲 · 本词将锁入 🔴盲区 留篮重练"
        : `⚠️ 护甲未破 · 已记 ⚡曾错 并插入 ${gapCount} 词后复测`,
      accent: "red",
      ...detail
    };
    gkState.animClass = "gk-anim-miss";
    renderGatekeeperModal();
  }
}

function submitGatekeeperChoice(optId) {
  if (!gkState.currentQuestion || gkState.answeredCurrent) return;
  const opt = (gkState.currentQuestion.options || []).find(o => o.optId === optId);
  if (!opt) return;
  evaluateCurrentAnswer(opt.isCorrect, { selectedId: optId });
}

function submitGatekeeperCloze(event) {
  if (event && event.preventDefault) event.preventDefault();
  if (!gkState.currentQuestion || gkState.answeredCurrent) {
    if (gkState.answeredCurrent) stepGatekeeperNext();
    return;
  }
  const inp = document.getElementById("gk-cloze-input");
  const typed = String(inp ? inp.value : "").trim().toLowerCase();
  if (!typed) return;
  const target = gkState.queue[gkState.cursor]?.wordObj?.wordLower || "";
  evaluateCurrentAnswer(typed === target, { typedValue: typed });
}

function stepGatekeeperNext() {
  clearTimeout(gkState.advanceTimer);
  if (!gkState.open || gkState.phase !== "quiz") return;

  if (gkState.cursor + 1 < gkState.queue.length) {
    gkState.cursor++;
    gkState.answeredCurrent = false;
    gkState.lastOutcome = null;
    gkState.animClass = "";
    gkState.currentQuestion = buildSmartQuestion(gkState.queue[gkState.cursor], gkState.answerMode);
    renderGatekeeperModal();
    focusClozeInputIfNeeded();
  } else {
    gkState.phase = "debrief";
    gkState.animClass = "";
    playSynthSfx("victory");
    renderGatekeeperModal();
  }
}

function adjustDebriefWordTier(wordLower, newTier) {
  const rec = gkState.records[wordLower];
  if (!rec) return;
  rec.finalTier = newTier;
  playSynthSfx("click");
  renderGatekeeperModal();
}

function applyGatekeeperSettlement() {
  if (!gkState.open) return;

  if (gkState.sessionKind === "tree_boss") {
    const tree = (appState.compiled?.allTrees || []).find(t => t.treeId === gkState.targetTreeId);
    if (tree) {
      let safeAdded = 0;
      let intercepted = 0;
      tree.words.forEach(w => {
        const rec = gkState.records[w.wordLower];
        if (rec && rec.finalTier !== 1) {
          appState.ledger[w.wordLower] = rec.finalTier;
          intercepted++;
        } else {
          appState.ledger[w.wordLower] = 1;
          safeAdded++;
        }
      });
      saveSharedLedger();
      closeGatekeeperModal();
      showToast(
        intercepted === 0
          ? `🛡️ 守门三连全破！整棵树 ${safeAdded} 个词已全部确权为「🔘稳了」`
          : `🛡️ 守门完成：已放行 ${safeAdded} 词转稳，精准截留 ${intercepted} 个漏网词标黄/红`
      );
      return;
    }
  }

  // Basket settlement
  let cntSafe = 0, cntFuzzy = 0, cntBlind = 0;
  const remainingBlindWords = [];

  gkState.baseWords.forEach(({ wordObj }) => {
    const wKey = wordObj.wordLower;
    const tier = gkState.records[wKey]?.finalTier || 3;
    appState.ledger[wKey] = tier;
    if (tier === 1) cntSafe++;
    else if (tier === 2) cntFuzzy++;
    else {
      cntBlind++;
      remainingBlindWords.push(wKey);
    }
  });

  appState.basketWords = remainingBlindWords;
  if (remainingBlindWords.length === 0) {
    appState.basketDrawerOpen = false;
  }
  saveSharedLedger();
  closeGatekeeperModal();
  showToast(
    `⚡ 验收落账：🔘稳 ${cntSafe} · 🟡夹 ${cntFuzzy} · 🔴留篮 ${cntBlind}（2-bit 存档码已同步）`
  );
}

/* ============================================================================
   6. MODAL UI RENDERING
   ============================================================================ */

function focusClozeInputIfNeeded() {
  if (!gkState.open || gkState.phase !== "quiz" || gkState.answerMode !== "cloze_spell" || gkState.answeredCurrent) return;
  setTimeout(() => {
    const inp = document.getElementById("gk-cloze-input");
    if (inp) inp.focus();
  }, 30);
}

function renderGatekeeperModal() {
  const modal = document.getElementById("gatekeeper-modal");
  if (!modal) return;
  if (!gkState.open) {
    modal.classList.add("hidden");
    return;
  }
  modal.classList.remove("hidden");

  const totalPlates = Math.max(1, gkState.baseWords.length);
  const remainingPlates = Math.max(0, totalPlates - gkState.passedCount);
  const armorPct = Math.round((remainingPlates / totalPlates) * 100);
  const burstThreshold = typeof getRule === "function" ? getRule("gatekeeper.comboBurstThreshold", 4) : 4;
  const isBurst = gkState.combo >= burstThreshold;

  // Update persistent dual-layer armor bar DOM nodes so CSS transitions animate smoothly!
  const titleEl = document.getElementById("gk-header-title");
  const subEl   = document.getElementById("gk-header-sub");
  const comboEl = document.getElementById("gk-combo-pill");
  const frontBar = document.getElementById("gk-armor-front");
  const trailBar = document.getElementById("gk-armor-trail");
  const plateLabel = document.getElementById("gk-armor-label");
  const cardShell = document.getElementById("gk-card-shell");
  const bodyEl = document.getElementById("gk-body");

  if (cardShell) {
    cardShell.classList.toggle("gk-burst-frame", isBurst && gkState.phase === "quiz");
  }

  if (titleEl) {
    titleEl.textContent = gkState.sessionKind === "tree_boss"
      ? (typeof t === "function" ? t("gatekeeper.boss.title") : "🛡️ 大树 3 词守门抽查（防手滑放水）")
      : (typeof t === "function" ? t("gatekeeper.basket.title") : "⚡ 实战篮穿插复测验收关");
  }
  if (subEl) {
    subEl.textContent = gkState.phase === "debrief"
      ? (typeof t === "function" ? t("gatekeeper.debrief.subtitle") : "本轮队列已清空 · 请核对三级自动分流结果并落账")
      : (typeof t === "function"
          ? t("gatekeeper.quiz.subtitle", { step: gkState.cursor + 1, total: gkState.queue.length })
          : `步骤 ${gkState.cursor + 1} / ${gkState.queue.length} · 答错自动垫 2 词后复测`);
  }
  if (comboEl) {
    if (gkState.combo >= 2 && gkState.phase === "quiz") {
      comboEl.classList.remove("hidden");
      comboEl.className = isBurst
        ? "font-mono-tech text-xs px-2.5 py-0.5 rounded font-bold bg-amber-500 text-slate-950"
        : "font-mono-tech text-xs px-2.5 py-0.5 rounded font-bold bg-emerald-600 text-white";
      comboEl.textContent = isBurst ? `🔥 四连爆发 x${gkState.combo}` : `连击 x${gkState.combo}`;
    } else {
      comboEl.classList.add("hidden");
    }
  }

  const displayPct = gkState.phase === "debrief" ? 0 : armorPct;
  if (frontBar) {
    frontBar.style.width = `${displayPct}%`;
    frontBar.className = `gk-armor-front h-full rounded-full ${isBurst ? "bg-amber-400" : "bg-emerald-400"}`;
  }
  if (trailBar) {
    trailBar.style.width = `${displayPct}%`;
  }
  if (plateLabel) {
    plateLabel.textContent = gkState.phase === "debrief"
      ? `护甲已击破 ${gkState.passedCount}/${totalPlates}`
      : `待破盲区护甲 ${remainingPlates} / ${totalPlates} 块`;
  }

  // Mode switcher buttons
  ["choose_meaning", "choose_word", "cloze_spell"].forEach(m => {
    const btn = document.getElementById(`gk-mode-${m}`);
    if (!btn) return;
    const active = gkState.answerMode === m;
    btn.className = active
      ? "btn-tactile px-2.5 py-1 rounded text-xs font-semibold bg-slate-800 text-white border border-slate-700"
      : "btn-tactile px-2.5 py-1 rounded text-xs font-medium bg-white text-slate-600 border border-slate-300 hover:bg-slate-100";
  });

  const soundBtn = document.getElementById("gk-sound-btn");
  if (soundBtn) {
    soundBtn.textContent = appState.soundEnabled
      ? (typeof t === "function" ? t("gatekeeper.sound.on") : "🔊 音效开")
      : (typeof t === "function" ? t("gatekeeper.sound.off") : "🔇 静音");
  }

  const bypassBtn = document.getElementById("gk-boss-bypass-btn");
  if (bypassBtn) {
    bypassBtn.classList.toggle("hidden", !(gkState.sessionKind === "tree_boss" && gkState.phase === "quiz"));
  }

  if (!bodyEl) return;

  if (gkState.phase === "debrief") {
    const rowsHtml = gkState.baseWords.map(({ wordObj, tree }) => {
      const wKey = wordObj.wordLower;
      const rec = gkState.records[wKey] || { finalTier: 3 };
      const t = rec.finalTier;
      const hasScar = appState.scarSet && appState.scarSet.has(wKey);
      const b1 = t === 1 ? "bg-emerald-700 text-white border-emerald-800 font-semibold" : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100";
      const b2 = t === 2 ? "bg-amber-500 text-white border-amber-600 font-semibold" : "bg-white text-amber-800 border-slate-300 hover:bg-amber-50";
      const b3 = t === 3 ? "bg-red-600 text-white border-red-700 font-semibold" : "bg-white text-red-700 border-slate-300 hover:bg-red-50";
      const reason = rec.firstTryClean
        ? "一次盲答破甲"
        : rec.retestPassed
          ? "穿插复测救回（防假熟记夹）"
          : "复测未过（锁盲重练）";

      return `
        <div class="py-2.5 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-white">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <button onclick="speakEnglishWord('${escapeHtml(wordObj.word)}', event)" class="text-slate-400 hover:text-slate-800" title="朗读单词">🔊</button>
              <span class="text-sm font-bold text-slate-900">${escapeHtml(wordObj.word)}</span>
              ${wordObj.phonetic ? `<span class="font-mono-tech text-[11px] text-slate-500">${escapeHtml(wordObj.phonetic)}</span>` : ""}
              ${hasScar ? `<span class="font-mono-tech text-[10px] px-1.5 py-0.2 rounded bg-orange-100 text-orange-800 border border-orange-300">⚡曾错</span>` : ""}
              <span class="font-mono-tech text-[10px] text-slate-400">· ${escapeHtml(reason)}</span>
            </div>
            <div class="text-slate-600 mt-0.5 truncate">${escapeHtml(wordObj.meaning)} <span class="text-slate-400">(${escapeHtml(tree.title)})</span></div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button onclick="adjustDebriefWordTier('${escapeHtml(wKey)}', 1)" class="btn-tactile px-2 py-1 rounded border text-[11px] ${b1}">🔘稳</button>
            <button onclick="adjustDebriefWordTier('${escapeHtml(wKey)}', 2)" class="btn-tactile px-2 py-1 rounded border text-[11px] ${b2}">🟡夹</button>
            <button onclick="adjustDebriefWordTier('${escapeHtml(wKey)}', 3)" class="btn-tactile px-2 py-1 rounded border text-[11px] ${b3}">🔴盲</button>
          </div>
        </div>
      `;
    }).join("");

    let c1 = 0, c2 = 0, c3 = 0;
    gkState.baseWords.forEach(({ wordObj }) => {
      const tier = gkState.records[wordObj.wordLower]?.finalTier || 3;
      if (tier === 1) c1++; else if (tier === 2) c2++; else c3++;
    });

    bodyEl.innerHTML = `
      <div class="space-y-3">
        <div class="grid grid-cols-3 gap-2 text-center font-mono-tech text-xs">
          <div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
            <div class="text-lg font-bold">${c1}</div>
            <div>🔘 一次破甲转稳</div>
          </div>
          <div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
            <div class="text-lg font-bold">${c2}</div>
            <div>🟡 复测救回记夹</div>
          </div>
          <div class="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-900">
            <div class="text-lg font-bold">${c3}</div>
            <div>🔴 未破甲留盲区</div>
          </div>
        </div>

        <div class="max-h-64 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg">
          ${rowsHtml}
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2">
          <span class="text-[11px] text-slate-500 font-mono-tech">最高连击 x${gkState.maxCombo} · 曾错词已自动保留橙色闪电标记</span>
          <button
            onclick="applyGatekeeperSettlement()"
            class="btn-tactile w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-600 text-white shadow-sm"
          >
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.settlement.btn") : "✅ 确认分级入账并更新 2-bit 存档码 (Enter)")}
          </button>
        </div>
      </div>
    `;
    return;
  }

  // Active Quiz Step
  const item = gkState.queue[gkState.cursor];
  const q = gkState.currentQuestion;
  if (!item || !q) return;

  const stepBadge = item.stepMode === "retest"
    ? `<span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-semibold">🔄 薄弱词复测</span>`
    : item.stepMode === "filler"
      ? `<span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">🛡️ 穿插间隔词</span>`
      : `<span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">🎯 首轮盲测</span>`;

  const receiptHtml = gkState.lastOutcome ? `
    <div class="gk-receipt-badge mt-3 px-3 py-2 rounded-lg border text-xs font-mono-tech flex items-center justify-between gap-2 ${
      gkState.lastOutcome.accent === "amber"
        ? "bg-amber-50 border-amber-300 text-amber-900"
        : gkState.lastOutcome.accent === "emerald"
          ? "bg-emerald-50 border-emerald-300 text-emerald-900"
          : "bg-red-50 border-red-300 text-red-900"
    }">
      <span>${escapeHtml(gkState.lastOutcome.label)}</span>
      ${!gkState.lastOutcome.ok ? `
        <button onclick="stepGatekeeperNext()" class="btn-tactile px-2.5 py-1 rounded bg-slate-900 text-white font-semibold shrink-0">
          记住了，下一题 (Space) →
        </button>
      ` : ""}
    </div>
  ` : "";

  const answerExplainHtml = (gkState.answeredCurrent && !gkState.lastOutcome?.ok) ? `
    <div class="mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs space-y-1">
      <div class="flex items-center gap-2">
        <button onclick="speakEnglishWord('${escapeHtml(item.wordObj.word)}', event)" class="text-slate-600 hover:text-slate-900">🔊</button>
        <span class="text-sm font-bold text-slate-900">${escapeHtml(item.wordObj.word)}</span>
        <span class="font-mono-tech text-slate-500">${escapeHtml(item.wordObj.phonetic || "")}</span>
      </div>
      <div class="text-slate-800 font-medium">${escapeHtml(item.wordObj.meaning)}</div>
      <div class="text-[11px] text-slate-500">所属词簇：<strong>${escapeHtml(item.tree.title)}</strong> ${item.tree.subtitle ? `· ${escapeHtml(item.tree.subtitle)}` : ""}</div>
    </div>
  ` : "";

  let interactionHtml = "";
  if (q.mode === "cloze_spell") {
    interactionHtml = `
      <div class="text-center py-3">
        <div class="text-base sm:text-lg font-bold text-slate-900">${escapeHtml(q.promptMeaning)}</div>
        <div class="text-xs text-slate-500 mt-1">${escapeHtml(q.treeHint)}</div>
        <div class="font-mono-tech text-xl sm:text-2xl font-bold tracking-widest text-slate-800 mt-3 select-none">
          ${escapeHtml(q.skeleton)}
        </div>
      </div>
      <form onsubmit="submitGatekeeperCloze(event)" class="flex flex-col sm:flex-row gap-2 mt-2">
        <input
          id="gk-cloze-input"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          ${gkState.answeredCurrent ? "disabled" : ""}
          value="${gkState.answeredCurrent ? escapeHtml(gkState.lastOutcome?.typedValue || item.wordObj.word) : ""}"
          placeholder="${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.placeholder") : "输入完整英文单词后按 Enter 破甲...")}"
          class="flex-1 font-mono-tech text-sm px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-slate-800"
        />
        ${!gkState.answeredCurrent ? `
          <button type="button" onclick="revealClozeAssist()" class="btn-tactile px-3 py-2 rounded-lg text-xs font-medium border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 whitespace-nowrap">
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.hintBtn") : "💡 提示骨架（需复测）")}
          </button>
          <button type="submit" class="btn-tactile px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 whitespace-nowrap">
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.submitBtn") : "开火验证 ↵")}
          </button>
        ` : ""}
      </form>
    `;
  } else {
    const optionsGrid = (q.options || []).map((opt, idx) => {
      let cls = "bg-white hover:bg-slate-50 border-slate-300 text-slate-800";
      if (gkState.answeredCurrent) {
        if (opt.isCorrect) {
          cls = "bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold ring-1 ring-emerald-500";
        } else if (gkState.lastOutcome?.selectedId === opt.optId) {
          cls = "bg-red-50 border-red-400 text-red-900 line-through";
        } else {
          cls = "bg-slate-50 border-slate-200 text-slate-400 opacity-75";
        }
      }
      return `
        <button
          type="button"
          ${gkState.answeredCurrent ? "disabled" : ""}
          onclick="submitGatekeeperChoice('${opt.optId}')"
          class="btn-tactile text-left p-3 rounded-lg border ${cls} flex items-start gap-2.5 text-xs sm:text-sm"
        >
          <span class="font-mono-tech text-[11px] px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-600 shrink-0">${idx + 1}</span>
          <span class="flex-1 leading-snug">
            <span class="block font-medium">${escapeHtml(opt.label)}</span>
            ${opt.subLabel ? `<span class="block font-mono-tech text-[11px] text-slate-400 mt-0.5">${escapeHtml(opt.subLabel)}</span>` : ""}
          </span>
        </button>
      `;
    }).join("");

    interactionHtml = `
      <div class="py-3 text-center">
        <div class="flex items-center justify-center gap-2">
          ${q.mode === "choose_meaning" ? `
            <button onclick="speakEnglishWord('${escapeHtml(item.wordObj.word)}', event)" class="text-slate-500 hover:text-slate-900 text-base" title="朗读单词">🔊</button>
          ` : ""}
          <span class="text-xl sm:text-2xl font-bold text-slate-900">${escapeHtml(q.promptTitle)}</span>
        </div>
        <div class="font-mono-tech text-xs text-slate-500 mt-1">${escapeHtml(q.promptSub)}</div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
        ${optionsGrid}
      </div>
    `;
  }

  bodyEl.innerHTML = `
    <div class="${gkState.animClass}">
      <div class="flex items-center justify-between gap-2 mb-1">
        ${stepBadge}
        <span class="font-mono-tech text-[11px] text-slate-400">
          ${q.mode === "cloze_spell" ? "快捷键：Enter 提交" : "快捷键：数字 1–4 秒选 · Space 继续"}
        </span>
      </div>
      ${interactionHtml}
      ${receiptHtml}
      ${answerExplainHtml}
    </div>
  `;
}

window.addEventListener("keydown", (e) => {
  if (!gkState.open) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeGatekeeperModal();
    return;
  }
  if (gkState.phase === "debrief") {
    if (e.key === "Enter") {
      e.preventDefault();
      applyGatekeeperSettlement();
    }
    return;
  }
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
  if (gkState.answeredCurrent) {
    if (e.code === "Space" || e.key === "Enter") {
      e.preventDefault();
      stepGatekeeperNext();
    }
    return;
  }
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (gkState.answerMode !== "cloze_spell" && ["1", "2", "3", "4"].includes(e.key)) {
    const idx = parseInt(e.key, 10) - 1;
    const opt = gkState.currentQuestion?.options?.[idx];
    if (opt) {
      e.preventDefault();
      submitGatekeeperChoice(opt.optId);
    }
  }
});
