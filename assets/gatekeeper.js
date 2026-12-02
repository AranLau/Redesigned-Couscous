/* ============================================================================
   CYBERNETIC TRIAGE V4 · GATEKEEPER, 3-TIER DICTIONARY VOICE & SYNTH SFX
   - 3-Tier Word Pronunciation: Youdao HTTPS Human Voice -> Oxford Static MP3 -> Fixed Browser TTS
   - Web Audio API Synthesizer SFX + Mute Toggle
   - Bounded Interleaved Retest Queue + Whole-Tree Guard Check + Dual-Layer Armor Bar
   ============================================================================ */

const STORAGE_SCAR_KEY       = "cet4_triage_v2_scar_set";
const STORAGE_SOUND_PREF_KEY = "cet4_triage_v2_sound_enabled";
const STORAGE_BOSS_PREF_KEY  = "cet4_triage_v2_boss_guard_enabled";
const STORAGE_GK_MODE_KEY    = "cet4_triage_v2_gk_answer_mode";

let synthAudioCtx = null;
let dictAudioPlayer = null;
let ttsSpeakTimer = null;

const gkState = {
  open: false,
  sessionKind: "basket",        // "basket" | "tree_boss"
  targetTreeId: null,
  answerMode: "choose_meaning", // "choose_meaning" | "choose_word" | "cloze_spell"
  phase: "quiz",                // "quiz" | "debrief"
  baseWords: [],                // Array of { wordObj, tree }
  queue: [],                    // Array of { wordObj, tree, stepMode: 'initial'|'filler'|'retest' }
  cursor: 0,
  records: {},                  // { [wordLower]: { attempts, testedInitial, firstTryClean, assisted, retestPassed, retries, resolved, finalTier } }
  passedCount: 0,
  combo: 0,
  maxCombo: 0,
  currentQuestion: null,
  answeredCurrent: false,
  lastOutcome: null,
  animClass: "",
  advanceTimer: null
};

/* ============================================================================
   1. PERSISTENCE FOR MISS SCARS & PREFERENCES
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
  const missLabel = typeof t === "function" ? t("status.miss") : "⚡ Miss";
  showToast(`已移除「${wordLower}」的 ${missLabel} 标记`);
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
      ? (typeof t === "function" ? t("toast.bossGuard.on") : "🛡️ 已开启词簇守门")
      : (typeof t === "function" ? t("toast.bossGuard.off") : "⚡ 已关闭词簇守门")
  );
  renderAll();
}

/* ============================================================================
   2. SYNTH SFX + 3-TIER HUMAN DICTIONARY PRONUNCIATION ENGINE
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

function buildDictionaryAudioUrls(cleanWord, accent) {
  const enc = encodeURIComponent(cleanWord);
  const lowerEnc = encodeURIComponent(cleanWord.toLowerCase());
  const ydType = accent === "uk" ? 1 : 2;
  const oxSuffix = accent === "uk" ? "gb" : "us";
  return [
    `https://dict.youdao.com/dictvoice?audio=${enc}&type=${ydType}`,
    `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${lowerEnc}--_${oxSuffix}_1.mp3`
  ];
}

function speakViaBrowserTtsFallback(cleanWord, accent) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      return false;
    }
    const synth = window.speechSynthesis;
    clearTimeout(ttsSpeakTimer);

    const launchUtterance = () => {
      try {
        const utter = new SpeechSynthesisUtterance(cleanWord);
        const targetLang = accent === "uk" ? "en-GB" : "en-US";
        utter.lang = targetLang;
        utter.rate = typeof getRule === "function" ? getRule("tts.rate", 0.96) : 0.96;

        const voices = synth.getVoices ? synth.getVoices() : [];
        if (voices && voices.length > 0) {
          const exact = voices.find(v => v.lang && v.lang.toLowerCase() === targetLang.toLowerCase());
          const anyEn = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en"));
          if (exact || anyEn) utter.voice = exact || anyEn;
        }

        // Hold global reference to prevent V8 garbage collection mid-utterance
        window._activeTtsUtterance = utter;
        utter.onend = () => { if (window._activeTtsUtterance === utter) window._activeTtsUtterance = null; };
        utter.onerror = () => { if (window._activeTtsUtterance === utter) window._activeTtsUtterance = null; };
        synth.speak(utter);
      } catch (_) {}
    };

    // Avoid Chromium synchronous cancel() + speak() swallow bug
    if (synth.speaking || synth.pending) {
      synth.cancel();
      ttsSpeakTimer = setTimeout(launchUtterance, 65);
    } else {
      launchUtterance();
    }
    return true;
  } catch (_) {
    return false;
  }
}

function speakEnglishWord(word, event) {
  if (event && event.stopPropagation) event.stopPropagation();
  const cleanWord = String(word || "").trim();
  if (!cleanWord) return;

  const accent = typeof getRule === "function" ? getRule("tts.accent", "us") : "us";
  const urls = buildDictionaryAudioUrls(cleanWord, accent);

  // Stop any in-flight dictionary stream or pending TTS
  clearTimeout(ttsSpeakTimer);
  try {
    if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
  } catch (_) {}

  if (typeof Audio === "undefined") {
    speakViaBrowserTtsFallback(cleanWord, accent);
    return;
  }

  try {
    if (!dictAudioPlayer) {
      dictAudioPlayer = new Audio();
      dictAudioPlayer.preload = "auto";
    } else {
      dictAudioPlayer.pause();
    }
  } catch (_) {
    speakViaBrowserTtsFallback(cleanWord, accent);
    return;
  }

  let urlIndex = 0;
  const tryPlayNextUrl = () => {
    if (urlIndex >= urls.length) {
      speakViaBrowserTtsFallback(cleanWord, accent);
      return;
    }
    const currentUrl = urls[urlIndex++];
    dictAudioPlayer.onerror = () => {
      tryPlayNextUrl();
    };
    dictAudioPlayer.src = currentUrl;
    const playPromise = dictAudioPlayer.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        tryPlayNextUrl();
      });
    }
  };

  tryPlayNextUrl();
}

/* ============================================================================
   3. MEANING DE-DUPLICATION & ROOT-SIBLING DISTRACTOR GENERATOR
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
    .map(tok => tok.trim())
    .filter(tok => tok.length >= 2);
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

  if (tree && Array.isArray(tree.words)) {
    tryPool(tree.words);
  }
  if (distractors.length < 3 && appState.compiled && tree) {
    const sceneTrees = appState.compiled.sceneTreesMap.get(tree.sceneId) || [];
    const sceneWords = [];
    for (let idx = 0; idx < sceneTrees.length && sceneWords.length < 180; idx++) {
      sceneWords.push(...sceneTrees[idx].words);
    }
    tryPool(sceneWords);
  }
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
      ? `${wordObj.phonetic || ""} · ${tree.sceneId} ${tree.kindBadge}`
      : `词簇提示：${tree.sceneId} · ${tree.title}`,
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
   4. SESSION INITIALIZATION (IN-BASKET GATEKEEPER & TREE BOSS GUARD)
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
      testedInitial: false,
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
    showToast(typeof t === "function" ? t("toast.basket.emptyForGatekeeper") : "实战篮还是空的，请先抽词入篮", "error");
    return;
  }
  const items = [];
  appState.basketWords.forEach(wLower => {
    const found = lookupWordWithTree(wLower);
    if (found) items.push(found);
  });
  if (items.length === 0) {
    showToast("当前词包未找到篮内词条，请重新抽取", "error");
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
   5. INTERLEAVED RETEST QUEUE & ANSWER EVALUATION (Fixes Audit P2-6)
   ============================================================================ */

function revealClozeAssist() {
  if (!gkState.open || gkState.phase !== "quiz" || gkState.answeredCurrent) return;
  const item = gkState.queue[gkState.cursor];
  if (!item || !gkState.currentQuestion) return;
  const rec = gkState.records[item.wordObj.wordLower];
  rec.assisted = true;
  if (item.stepMode !== "filler" || rec.testedInitial) {
    addWordScar(item.wordObj.wordLower);
  }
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

  const configuredGap = typeof getRule === "function" ? getRule("gatekeeper.retestGap", 2) : 2;
  const targetGap = Math.min(configuredGap, Math.max(0, gkState.baseWords.length - 1));
  const upcomingDistinct = new Set(
    gkState.queue
      .slice(gkState.cursor + 1)
      .filter(x => x.wordObj.wordLower !== wKey)
      .map(x => x.wordObj.wordLower)
  );

  // Prefer already-seen base words as fillers first so untested words aren't prematurely spoiled
  const seenFirst = gkState.baseWords.slice().sort((a, b) => {
    const ra = gkState.records[a.wordObj.wordLower]?.testedInitial ? 0 : 1;
    const rb = gkState.records[b.wordObj.wordLower]?.testedInitial ? 0 : 1;
    return ra - rb;
  });

  for (let i = 0; i < seenFirst.length; i++) {
    if (upcomingDistinct.size >= targetGap) break;
    const candidate = seenFirst[i];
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
  if (item.stepMode === "initial") rec.testedInitial = true;
  gkState.answeredCurrent = true;

  const isFiller = item.stepMode === "filler";
  const usedHintThisStep = Boolean(rec.assisted);
  rec.assisted = false; // Reset per-step flag after consuming it
  const cleanUnassisted = isCorrect && !usedHintThisStep;

  const safeLabel = typeof t === "function" ? t("status.safe") : "🔘 Safe";
  const hazyLabel = typeof t === "function" ? t("status.hazy") : "🟡 Hazy";
  const gapLabel  = typeof t === "function" ? t("status.gap")  : "🔴 Gap";
  const missLabel = typeof t === "function" ? t("status.miss") : "⚡ Miss";

  if (isCorrect) {
    gkState.combo++;
    if (gkState.combo > gkState.maxCombo) gkState.maxCombo = gkState.combo;

    let receiptLabel = "";
    let failedRetestByHint = false;

    if (item.stepMode === "initial" && cleanUnassisted) {
      rec.firstTryClean = true;
      rec.resolved = true;
      rec.finalTier = 1; // Safe
      gkState.passedCount++;
      receiptLabel = `一次答对 −1 护甲（记 ${safeLabel}）`;
    } else if (item.stepMode === "initial" && usedHintThisStep) {
      rec.firstTryClean = false;
      enqueueInterleavedRetest(item);
      receiptLabel = "用了提示通过 · 稍后无提示复测一次";
    } else if (item.stepMode === "retest" && cleanUnassisted) {
      rec.retestPassed = true;
      rec.resolved = true;
      rec.finalTier = 2; // Hazy
      gkState.passedCount++;
      receiptLabel = `复测救回 −1 护甲（记 ${hazyLabel}）`;
    } else if (item.stepMode === "retest" && usedHintThisStep) {
      // Fixes Audit P2-6(1): using hint on retest does NOT count as passing!
      rec.retestPassed = false;
      rec.resolved = false;
      rec.finalTier = 3; // Gap
      failedRetestByHint = true;
      receiptLabel = `⚠️ 复测仍依赖提示 · 留入 ${gapLabel} 继续练`;
    } else if (isFiller) {
      receiptLabel = `缓冲题答对 · 连击 x${gkState.combo}`;
    }

    const burstThreshold = typeof getRule === "function" ? getRule("gatekeeper.comboBurstThreshold", 4) : 4;
    const isBurst = !failedRetestByHint && gkState.combo >= burstThreshold;
    if (isBurst && item.stepMode === "initial" && cleanUnassisted) {
      receiptLabel = `🔥 连击 x${gkState.combo} −1 护甲（记 ${safeLabel}）`;
    }

    playSynthSfx(failedRetestByHint ? "miss" : (isBurst ? "burst" : "hit"));
    if (appState.soundEnabled) speakEnglishWord(item.wordObj.word);

    gkState.lastOutcome = {
      ok: !failedRetestByHint,
      label: receiptLabel,
      accent: failedRetestByHint ? "red" : (isBurst ? "amber" : "emerald"),
      ...detail
    };
    gkState.animClass = failedRetestByHint ? "gk-anim-miss" : "gk-anim-hit";
    renderGatekeeperModal();

    if (!failedRetestByHint) {
      const advanceMs = typeof getRule === "function" ? getRule("gatekeeper.autoAdvanceMs", 560) : 560;
      clearTimeout(gkState.advanceTimer);
      gkState.advanceTimer = setTimeout(() => {
        stepGatekeeperNext();
      }, advanceMs);
    }
  } else {
    gkState.combo = 0;
    // Fixes Audit P2-6(2): only stamp Miss scar if this word was actually tested (not an untested filler)
    if (!isFiller || rec.testedInitial) {
      addWordScar(wKey);
    }
    if (isFiller && rec.resolved && rec.finalTier === 1) {
      // If an already-passed word slipped on a filler check, downgrade Safe -> Hazy
      rec.finalTier = 2;
    }

    playSynthSfx("miss");
    if (appState.soundEnabled) speakEnglishWord(item.wordObj.word);

    if (item.stepMode === "initial") {
      rec.firstTryClean = false;
      enqueueInterleavedRetest(item);
    } else if (item.stepMode === "retest") {
      rec.retestPassed = false;
      rec.resolved = false;
      rec.finalTier = 3; // Gap
    }

    const gapCount = typeof getRule === "function" ? getRule("gatekeeper.retestGap", 2) : 2;
    gkState.lastOutcome = {
      ok: false,
      label: item.stepMode === "retest"
        ? `⚠️ 复测未过 · 留入 ${gapLabel} 继续练`
        : isFiller
          ? "⚠️ 缓冲题答错 · 记一下正确释义继续"
          : `⚠️ 答错了 · 已标 ${missLabel}，隔 ${gapCount} 词再测一次`,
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

  const safeLabel = typeof t === "function" ? t("status.safe") : "🔘 Safe";
  const hazyLabel = typeof t === "function" ? t("status.hazy") : "🟡 Hazy";
  const gapLabel  = typeof t === "function" ? t("status.gap")  : "🔴 Gap";

  // Fixes Audit P3-6: tree_boss always returns cleanly and never falls through into basket branch
  if (gkState.sessionKind === "tree_boss") {
    const tree = (appState.compiled?.allTrees || []).find(tr => tr.treeId === gkState.targetTreeId);
    if (!tree) {
      closeGatekeeperModal();
      return;
    }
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
        ? `🛡️ 守门全过！整簇 ${safeAdded} 个词已标为 ${safeLabel}`
        : `🛡️ 守门完成：${safeAdded} 词标 ${safeLabel}，截留 ${intercepted} 个生词`
    );
    return;
  }

  let cntSafe = 0, cntFuzzy = 0, cntBlind = 0;
  const remainingBlindWords = [];

  gkState.baseWords.forEach(({ wordObj }) => {
    const wKey = wordObj.wordLower;
    const finalTier = gkState.records[wKey]?.finalTier || 3;
    appState.ledger[wKey] = finalTier;
    if (finalTier === 1) cntSafe++;
    else if (finalTier === 2) cntFuzzy++;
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
    `⚡ 结果已保存：${safeLabel} ${cntSafe} · ${hazyLabel} ${cntFuzzy} · ${gapLabel} ${cntBlind}`
  );
}

/* ============================================================================
   6. MODAL UI RENDERING & DELEGATED EVENTS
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

  const titleEl = document.getElementById("gk-header-title");
  const subEl   = document.getElementById("gk-header-sub");
  const comboEl = document.getElementById("gk-combo-pill");
  const frontBar = document.getElementById("gk-armor-front");
  const trailBar = document.getElementById("gk-armor-trail");
  const plateLabel = document.getElementById("gk-armor-label");
  const cardShell = document.getElementById("gk-card-shell");
  const bodyEl = document.getElementById("gk-body");

  const safeLabel = typeof t === "function" ? t("status.safe") : "🔘 Safe";
  const hazyLabel = typeof t === "function" ? t("status.hazy") : "🟡 Hazy";
  const gapLabel  = typeof t === "function" ? t("status.gap")  : "🔴 Gap";
  const missLabel = typeof t === "function" ? t("status.miss") : "⚡ Miss";

  if (cardShell) {
    cardShell.classList.toggle("gk-burst-frame", isBurst && gkState.phase === "quiz");
  }

  if (titleEl) {
    titleEl.textContent = gkState.sessionKind === "tree_boss"
      ? (typeof t === "function" ? t("gatekeeper.boss.title") : "🛡️ 词簇守门抽查")
      : (typeof t === "function" ? t("gatekeeper.basket.title") : "⚡ 今日实战抽查");
  }
  if (subEl) {
    subEl.textContent = gkState.phase === "debrief"
      ? (typeof t === "function" ? t("gatekeeper.debrief.subtitle") : "测完啦，核对一下标记结果就能保存")
      : (typeof t === "function"
          ? t("gatekeeper.quiz.subtitle", { step: gkState.cursor + 1, total: gkState.queue.length })
          : `第 ${gkState.cursor + 1} / ${gkState.queue.length} 题`);
  }
  if (comboEl) {
    if (gkState.combo >= 2 && gkState.phase === "quiz") {
      comboEl.classList.remove("hidden");
      comboEl.className = isBurst
        ? "font-mono-tech text-xs px-2.5 py-0.5 rounded font-bold bg-amber-500 text-slate-950"
        : "font-mono-tech text-xs px-2.5 py-0.5 rounded font-bold bg-emerald-600 text-white";
      comboEl.textContent = isBurst ? `🔥 连击 x${gkState.combo}` : `连击 x${gkState.combo}`;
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
      ? `已过关 ${gkState.passedCount} / ${totalPlates}`
      : `待破盲区护甲 ${remainingPlates} / ${totalPlates} 块`;
  }

  ["choose_meaning", "choose_word", "cloze_spell"].forEach(m => {
    const btn = document.getElementById(`gk-mode-${m}`);
    if (!btn) return;
    const active = gkState.answerMode === m;
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.className = active
      ? "btn-tactile px-2.5 py-1 rounded text-xs font-semibold bg-slate-800 text-white border border-slate-700"
      : "btn-tactile px-2.5 py-1 rounded text-xs font-medium bg-white text-slate-600 border border-slate-300 hover:bg-slate-100";
  });

  const soundBtn = document.getElementById("gk-sound-btn");
  if (soundBtn) {
    soundBtn.setAttribute("aria-pressed", appState.soundEnabled ? "true" : "false");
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
      const tier = rec.finalTier; // Fixes Audit P3-2: no longer shadows window.t!
      const hasScar = appState.scarSet && appState.scarSet.has(wKey);
      const b1 = tier === 1 ? "bg-emerald-700 text-white border-emerald-800 font-semibold" : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100";
      const b2 = tier === 2 ? "bg-amber-500 text-white border-amber-600 font-semibold" : "bg-white text-amber-800 border-slate-300 hover:bg-amber-50";
      const b3 = tier === 3 ? "bg-red-600 text-white border-red-700 font-semibold" : "bg-white text-red-700 border-slate-300 hover:bg-red-50";
      const reason = rec.firstTryClean
        ? "一次过关"
        : rec.retestPassed
          ? "复测救回"
          : "待重练";

      return `
        <div class="py-2.5 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-white">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <button type="button" data-gk-action="speak" data-word="${escapeHtml(wordObj.word)}" aria-label="朗读 ${escapeHtml(wordObj.word)}" class="text-slate-400 hover:text-slate-800" title="播放单词发音">🔊</button>
              <span class="text-sm font-bold text-slate-900">${escapeHtml(wordObj.word)}</span>
              ${wordObj.phonetic ? `<span class="font-mono-tech text-[11px] text-slate-500">${escapeHtml(wordObj.phonetic)}</span>` : ""}
              ${hasScar ? `<span class="font-mono-tech text-[10px] px-1.5 py-0.2 rounded bg-orange-100 text-orange-800 border border-orange-300">${escapeHtml(missLabel)}</span>` : ""}
              <span class="font-mono-tech text-[10px] text-slate-400">· ${escapeHtml(reason)}</span>
            </div>
            <div class="text-slate-600 mt-0.5 truncate">${escapeHtml(wordObj.meaning)} <span class="text-slate-400">(${escapeHtml(tree.title)})</span></div>
          </div>
          <div class="flex items-center gap-1 shrink-0 font-mono-tech">
            <button type="button" data-gk-action="tier" data-word="${escapeHtml(wKey)}" data-tier="1" class="btn-tactile px-2 py-1 rounded border text-[11px] ${b1}">${escapeHtml(safeLabel)}</button>
            <button type="button" data-gk-action="tier" data-word="${escapeHtml(wKey)}" data-tier="2" class="btn-tactile px-2 py-1 rounded border text-[11px] ${b2}">${escapeHtml(hazyLabel)}</button>
            <button type="button" data-gk-action="tier" data-word="${escapeHtml(wKey)}" data-tier="3" class="btn-tactile px-2 py-1 rounded border text-[11px] ${b3}">${escapeHtml(gapLabel)}</button>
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
            <div>${escapeHtml(safeLabel)} · 一次过</div>
          </div>
          <div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
            <div class="text-lg font-bold">${c2}</div>
            <div>${escapeHtml(hazyLabel)} · 复测过</div>
          </div>
          <div class="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-900">
            <div class="text-lg font-bold">${c3}</div>
            <div>${escapeHtml(gapLabel)} · 留篮重练</div>
          </div>
        </div>

        <div class="max-h-64 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg">
          ${rowsHtml}
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2">
          <span class="text-[11px] text-slate-500 font-mono-tech">最高连击 x${gkState.maxCombo} · 答错词已标 ${escapeHtml(missLabel)}</span>
          <button
            type="button"
            data-gk-action="settle"
            class="btn-tactile w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-600 text-white shadow-sm"
          >
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.settlement.btn") : "✅ 保存结果 (Enter)")}
          </button>
        </div>
      </div>
    `;
    return;
  }

  const item = gkState.queue[gkState.cursor];
  const q = gkState.currentQuestion;
  if (!item || !q) return;

  const stepBadge = item.stepMode === "retest"
    ? `<span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-semibold">🔄 错词复测</span>`
    : item.stepMode === "filler"
      ? `<span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">🛡️ 间隔缓冲</span>`
      : `<span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">🎯 首轮抽查</span>`;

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
        <button type="button" data-gk-action="next" class="btn-tactile px-2.5 py-1 rounded bg-slate-900 text-white font-semibold shrink-0">
          下一题 (Space) →
        </button>
      ` : ""}
    </div>
  ` : "";

  const answerExplainHtml = (gkState.answeredCurrent && !gkState.lastOutcome?.ok) ? `
    <div class="mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs space-y-1">
      <div class="flex items-center gap-2">
        <button type="button" data-gk-action="speak" data-word="${escapeHtml(item.wordObj.word)}" aria-label="朗读 ${escapeHtml(item.wordObj.word)}" class="text-slate-600 hover:text-slate-900">🔊</button>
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
          placeholder="${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.placeholder") : "输入完整英文单词后按 Enter 提交...")}"
          class="flex-1 font-mono-tech text-sm px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-slate-800"
        />
        ${!gkState.answeredCurrent ? `
          <button type="button" data-gk-action="assist" class="btn-tactile px-3 py-2 rounded-lg text-xs font-medium border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 whitespace-nowrap">
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.hintBtn") : "💡 提示字母（需复测）")}
          </button>
          <button type="submit" class="btn-tactile px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 whitespace-nowrap">
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.submitBtn") : "提交 ↵")}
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
          data-gk-action="choice"
          data-opt-id="${escapeHtml(opt.optId)}"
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
            <button type="button" data-gk-action="speak" data-word="${escapeHtml(item.wordObj.word)}" aria-label="朗读 ${escapeHtml(item.wordObj.word)}" class="text-slate-500 hover:text-slate-900 text-base" title="播放单词发音">🔊</button>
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
          ${q.mode === "cloze_spell" ? "快捷键：Enter 提交 · Esc 关闭" : "快捷键：1–4 选择 · Space 下一题 · Esc 关闭"}
        </span>
      </div>
      ${interactionHtml}
      ${receiptHtml}
      ${answerExplainHtml}
    </div>
  `;
}

// Event delegation for #gk-body (eliminates single-quote inline onclick issues)
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest("[data-gk-action]") : null;
    if (!btn) return;
    const action = btn.getAttribute("data-gk-action");
    if (action === "speak") {
      speakEnglishWord(btn.getAttribute("data-word") || "", e);
    } else if (action === "choice") {
      submitGatekeeperChoice(btn.getAttribute("data-opt-id") || "");
    } else if (action === "assist") {
      revealClozeAssist();
    } else if (action === "next") {
      stepGatekeeperNext();
    } else if (action === "tier") {
      adjustDebriefWordTier(btn.getAttribute("data-word") || "", parseInt(btn.getAttribute("data-tier") || "3", 10));
    } else if (action === "settle") {
      applyGatekeeperSettlement();
    }
  });
}

// Keyboard shortcuts (Esc keeps instant 1-key close per user preference)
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
