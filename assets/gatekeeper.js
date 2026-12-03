/* ============================================================================
   Redesigned-Couscous V4.5 · Byzantine Gatekeeper, 3-Tier Voice & Synth SFX
   ============================================================================ */

const STORAGE_SCAR_KEY       = "cet4_triage_v2_scar_set";
const STORAGE_SOUND_PREF_KEY = "cet4_triage_v2_sound_enabled";
const STORAGE_BOSS_PREF_KEY  = "cet4_triage_v2_boss_guard_enabled";
const STORAGE_GK_MODE_KEY    = "cet4_triage_v2_gk_answer_mode";

let synthAudioCtx = null;
let dictAudioPlayer = null;
let ttsSpeakTimer = null;
let speakRequestSeq = 0;

const gkState = {
  open: false,
  sessionKind: "basket",        // "basket" | "tree_boss"
  targetTreeId: null,
  answerMode: "choose_meaning", // "choose_meaning" | "choose_word" | "cloze_spell"
  phase: "quiz",                // "quiz" | "debrief"
  baseWords: [],
  queue: [],
  cursor: 0,
  records: {},
  passedCount: 0,
  combo: 0,
  maxCombo: 0,
  currentQuestion: null,
  answeredCurrent: false,
  lastOutcome: null,
  animClass: "",
  advanceTimer: null
};

function gkSpeakerSvg(cls = "w-3.5 h-3.5") {
  return `<svg class="${cls}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4.5L5.8 7.5H3.2v5h2.6l3.7 3V4.5z"/><path d="M13.2 7.2a4.2 4.2 0 010 5.6"/><path d="M15.6 5a7.3 7.3 0 010 10"/></svg>`;
}

function gkBoltSvg(cls = "w-2.5 h-2.5") {
  return `<svg class="${cls}" viewBox="0 0 12 12"><path d="M6.8 1L2.2 6.8h3.3L4.8 11l5-5.8H6.5L6.8 1z" fill="currentColor"/></svg>`;
}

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
  const missLabel = typeof t === "function" ? t("status.miss") : "Miss";
  showToast(`已清除 ${wordLower} 的 ${missLabel} 标记`);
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
      ? (typeof t === "function" ? t("toast.bossGuard.on") : "已开启整组抽查")
      : (typeof t === "function" ? t("toast.bossGuard.off") : "已关闭整组抽查")
  );
  renderAll();
}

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
      playTone(ctx, 620, 0, 0.045, "sine", 0.045);
    } else if (kind === "hit") {
      playTone(ctx, 540, 0, 0.07, "triangle", 0.08);
      playTone(ctx, 810, 0.045, 0.11, "triangle", 0.09);
    } else if (kind === "burst") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(ctx, f, idx * 0.04, 0.14, "triangle", 0.10);
      });
    } else if (kind === "miss") {
      playTone(ctx, 235, 0, 0.11, "sine", 0.085);
      playTone(ctx, 168, 0.08, 0.16, "sine", 0.075);
    } else if (kind === "victory") {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        playTone(ctx, f, idx * 0.055, 0.2, "triangle", 0.10);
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

function speakViaBrowserTtsFallback(cleanWord, accent, onDone) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      if (onDone) onDone();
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

        window._activeTtsUtterance = utter;
        utter.onend = () => {
          if (window._activeTtsUtterance === utter) window._activeTtsUtterance = null;
          if (onDone) onDone();
        };
        utter.onerror = () => {
          if (window._activeTtsUtterance === utter) window._activeTtsUtterance = null;
          if (onDone) onDone();
        };
        synth.speak(utter);
      } catch (_) {
        if (onDone) onDone();
      }
    };

    if (synth.speaking || synth.pending) {
      synth.cancel();
      ttsSpeakTimer = setTimeout(launchUtterance, 65);
    } else {
      launchUtterance();
    }
    return true;
  } catch (_) {
    if (onDone) onDone();
    return false;
  }
}

function speakEnglishWord(word, event) {
  if (event && event.stopPropagation) event.stopPropagation();
  const cleanWord = String(word || "").trim();
  if (!cleanWord) return;

  const reqId = ++speakRequestSeq;

  const btnEl = event && event.target && event.target.closest ? event.target.closest(".speaker-btn") : null;
  if (typeof document !== "undefined" && document.querySelectorAll) {
    const activeBtns = document.querySelectorAll('.speaker-btn[data-speaking="true"]');
    for (let i = 0; i < activeBtns.length; i++) activeBtns[i].removeAttribute("data-speaking");
  }
  if (btnEl) btnEl.setAttribute("data-speaking", "true");
  const clearSpeakerAnim = () => {
    if (reqId !== speakRequestSeq) return;
    if (btnEl) btnEl.removeAttribute("data-speaking");
  };

  const accent = typeof getRule === "function" ? getRule("tts.accent", "us") : "us";
  const urls = buildDictionaryAudioUrls(cleanWord, accent);

  clearTimeout(ttsSpeakTimer);
  try {
    if ("speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
      window.speechSynthesis.cancel();
    }
  } catch (_) {}

  if (typeof Audio === "undefined") {
    speakViaBrowserTtsFallback(cleanWord, accent, clearSpeakerAnim);
    return;
  }

  try {
    if (!dictAudioPlayer) {
      dictAudioPlayer = new Audio();
      dictAudioPlayer.preload = "auto";
    } else {
      dictAudioPlayer.onended = null;
      dictAudioPlayer.onerror = null;
      dictAudioPlayer.pause();
    }
  } catch (_) {
    speakViaBrowserTtsFallback(cleanWord, accent, clearSpeakerAnim);
    return;
  }

  let urlIndex = 0;
  const tryPlayNextUrl = () => {
    if (reqId !== speakRequestSeq) return;
    if (urlIndex >= urls.length) {
      speakViaBrowserTtsFallback(cleanWord, accent, clearSpeakerAnim);
      return;
    }
    const currentUrl = urls[urlIndex++];
    let advanced = false;
    const advanceOnError = () => {
      if (advanced || reqId !== speakRequestSeq) return;
      advanced = true;
      tryPlayNextUrl();
    };
    dictAudioPlayer.onended = () => {
      if (reqId !== speakRequestSeq) return;
      clearSpeakerAnim();
    };
    dictAudioPlayer.onerror = advanceOnError;
    dictAudioPlayer.src = currentUrl;
    const playPromise = dictAudioPlayer.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(advanceOnError);
    }
  };

  tryPlayNextUrl();
}

function compactMeaningText(meaning) {
  const raw = String(meaning || "").trim();
  if (!raw) return "常用词";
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

function isOrthographicLookalike(baseLower, candLower) {
  if (!baseLower || !candLower || baseLower === candLower) return false;
  if (Math.abs(baseLower.length - candLower.length) > 2) return false;
  if (baseLower.length >= 3 && candLower.length >= 3 && baseLower.slice(0, 3) === candLower.slice(0, 3)) return true;
  if (baseLower.length >= 4 && candLower.length >= 4 && baseLower.slice(-3) === candLower.slice(-3)) return true;
  return false;
}

function buildSmartQuestion(item, mode) {
  const { wordObj, tree } = item;
  const cleanRoot = String(tree.title || "").split(" = ")[0].trim();
  if (mode === "cloze_spell") {
    const w = wordObj.word;
    return {
      mode: "cloze_spell",
      wordLower: wordObj.wordLower,
      promptMeaning: compactMeaningText(wordObj.meaning),
      treeHint: `${tree.sceneId} · ${cleanRoot}`,
      revealExtra: false,
      skeleton: formatClozeSkeleton(w, false)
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

  // Tier 1: Same root/stem family siblings (strongest anti-confusion probe)
  if (tree && Array.isArray(tree.words)) {
    const siblingLookalikes = tree.words.filter(w => isOrthographicLookalike(wordObj.wordLower, w.wordLower));
    if (siblingLookalikes.length > 0) tryPool(siblingLookalikes);
    if (distractors.length < 3) tryPool(tree.words);
  }

  // Tier 2: Orthographic lookalikes & historical Miss scars in the same scene / deck
  if (distractors.length < 3 && appState.compiled && tree) {
    const sceneTrees = appState.compiled.sceneTreesMap.get(tree.sceneId) || [];
    const sceneWords = [];
    for (let idx = 0; idx < sceneTrees.length && sceneWords.length < 240; idx++) {
      sceneWords.push(...sceneTrees[idx].words);
    }
    const hardScenePool = sceneWords.filter(w =>
      isOrthographicLookalike(wordObj.wordLower, w.wordLower) ||
      (appState.scarSet && appState.scarSet.has(w.wordLower))
    );
    if (hardScenePool.length > 0) tryPool(hardScenePool);
    if (distractors.length < 3) tryPool(sceneWords);
  }

  // Tier 3: Deck-wide lookalikes & Miss scars, then uniform sample fallback
  if (distractors.length < 3 && appState.compiled) {
    const allW = appState.compiled.sortedWords || [];
    const globalHard = [];
    for (let idx = 0; idx < allW.length && globalHard.length < 60; idx++) {
      const w = allW[idx];
      if (isOrthographicLookalike(wordObj.wordLower, w.wordLower) || (appState.scarSet && appState.scarSet.has(w.wordLower))) {
        globalHard.push(w);
      }
    }
    if (globalHard.length > 0) tryPool(globalHard);
    if (distractors.length < 3) {
      const sample = [];
      const step = Math.max(1, Math.floor(allW.length / 120));
      for (let idx = 0; idx < allW.length; idx += step) sample.push(allW[idx]);
      tryPool(sample);
    }
  }

  const options = shuffleCopy([wordObj, ...distractors]).map((cand, idx) => ({
    optId: `opt_${idx}`,
    wordLower: cand.wordLower,
    label: mode === "choose_meaning" ? compactMeaningText(cand.meaning) : cand.word,
    subLabel: mode === "choose_meaning" ? "" : (cand.phonetic || ""),
    isCorrect: cand.wordLower === wordObj.wordLower
  }));

  return {
    mode,
    wordLower: wordObj.wordLower,
    promptTitle: mode === "choose_meaning" ? wordObj.word : compactMeaningText(wordObj.meaning),
    promptSub: mode === "choose_meaning"
      ? `${wordObj.phonetic || ""} · ${tree.sceneId}`
      : `${tree.sceneId} · ${cleanRoot}`,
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

  if (typeof syncDynamicIslandLayout === "function") syncDynamicIslandLayout();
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
    showToast(typeof t === "function" ? t("toast.basket.emptyForGatekeeper") : "词筐为空，请先抽词", "error");
    return;
  }
  const items = [];
  appState.basketWords.forEach(wLower => {
    const found = lookupWordWithTree(wLower);
    if (found) items.push(found);
  });
  if (items.length === 0) {
    showToast("当前词库不包含筐内词条，请重新抽词", "error");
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
    const obs = appState.obsLedger && appState.obsLedger[w.wordLower];
    // Byzantine probe priority: prefer unverified self-reports (v !== 1) over verified words
    const unverifiedPri = (obs && obs.v === 1) ? 1 : 0;
    const tierPri = w.badge === "TOEFL+" ? 0 : w.badge === "CET6+" ? 1 : 2;
    return hasScar * 2000 + stPri * 200 + unverifiedPri * 50 + tierPri * 10 - Math.min(9, w.word.length);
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
  if (typeof renderAll === "function") renderAll();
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
  if (!rec || rec.retries >= maxRetests || failedItem.stepMode === "filler") {
    return { scheduled: false, gap: 0 };
  }
  rec.retries++;

  const configuredGap = typeof getRule === "function" ? getRule("gatekeeper.retestGap", 2) : 2;
  const targetGap = Math.min(configuredGap, Math.max(0, gkState.baseWords.length - 1));
  const upcomingDistinct = new Set(
    gkState.queue
      .slice(gkState.cursor + 1)
      .filter(x => x.wordObj.wordLower !== wKey)
      .map(x => x.wordObj.wordLower)
  );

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
  return { scheduled: true, gap: targetGap };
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
  rec.assisted = false;
  const cleanUnassisted = isCorrect && !usedHintThisStep;

  const safeLabel = typeof t === "function" ? t("status.safe") : "Safe";
  const hazyLabel = typeof t === "function" ? t("status.hazy") : "Hazy";
  const gapLabel  = typeof t === "function" ? t("status.gap")  : "Gap";
  const missLabel = typeof t === "function" ? t("status.miss") : "Miss";

  if (isCorrect) {
    gkState.combo++;
    if (gkState.combo > gkState.maxCombo) gkState.maxCombo = gkState.combo;

    let receiptLabel = "";
    let failedRetestByHint = false;

    if (item.stepMode === "initial" && cleanUnassisted) {
      rec.firstTryClean = true;
      rec.resolved = true;
      rec.finalTier = 1;
      gkState.passedCount++;
      receiptLabel = `答对 → ${safeLabel}`;
    } else if (item.stepMode === "initial" && usedHintThisStep) {
      rec.firstTryClean = false;
      const hintRetest = enqueueInterleavedRetest(item);
      receiptLabel = !hintRetest.scheduled
        ? `用了提示 → 留入 ${gapLabel}`
        : hintRetest.gap === 0
          ? "用了提示，下题复测"
          : "用了提示，稍后再测一次";
    } else if (item.stepMode === "retest" && cleanUnassisted) {
      rec.retestPassed = true;
      rec.resolved = true;
      rec.finalTier = 2;
      gkState.passedCount++;
      receiptLabel = `复测答对 → ${hazyLabel}`;
    } else if (item.stepMode === "retest" && usedHintThisStep) {
      rec.retestPassed = false;
      rec.resolved = false;
      rec.finalTier = 3;
      failedRetestByHint = true;
      receiptLabel = `复测仍用提示 → 留入 ${gapLabel}`;
    } else if (isFiller) {
      receiptLabel = `答对`;
    }

    const burstThreshold = typeof getRule === "function" ? getRule("gatekeeper.comboBurstThreshold", 4) : 4;
    const isBurst = !failedRetestByHint && gkState.combo >= burstThreshold;
    if (isBurst && item.stepMode === "initial" && cleanUnassisted) {
      receiptLabel = `连续答对 ${gkState.combo} → ${safeLabel}`;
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
      const advanceMs = typeof getRule === "function" ? getRule("gatekeeper.autoAdvanceMs", 520) : 520;
      clearTimeout(gkState.advanceTimer);
      gkState.advanceTimer = setTimeout(() => {
        stepGatekeeperNext();
      }, advanceMs);
    }
  } else {
    gkState.combo = 0;
    if (!isFiller || rec.testedInitial) {
      addWordScar(wKey);
    }
    if (isFiller && rec.resolved && rec.finalTier === 1) {
      rec.finalTier = 2;
    }

    playSynthSfx("miss");
    if (appState.soundEnabled) speakEnglishWord(item.wordObj.word);

    let retestInfo = { scheduled: false, gap: 0 };
    if (item.stepMode === "initial") {
      rec.firstTryClean = false;
      retestInfo = enqueueInterleavedRetest(item);
    } else if (item.stepMode === "retest") {
      rec.retestPassed = false;
      rec.resolved = false;
      rec.finalTier = 3;
    }

    const initialMissLabel = !retestInfo.scheduled
      ? `答错 · 记 ${missLabel}，留入 ${gapLabel}`
      : retestInfo.gap === 0
        ? `答错 · 记 ${missLabel}，下题复测`
        : `答错 · 记 ${missLabel}，隔 ${retestInfo.gap} 题再测`;

    gkState.lastOutcome = {
      ok: false,
      label: item.stepMode === "retest"
        ? `复测未过 → 留入 ${gapLabel}`
        : isFiller
          ? "答错，看一眼释义继续"
          : initialMissLabel,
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

  const safeLabel = typeof t === "function" ? t("status.safe") : "Safe";
  const hazyLabel = typeof t === "function" ? t("status.hazy") : "Hazy";
  const gapLabel  = typeof t === "function" ? t("status.gap")  : "Gap";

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
        if (typeof recordWordObservation === "function") {
          recordWordObservation(w.wordLower, {
            missed: rec.finalTier === 3,
            passed: rec.finalTier === 2,
            verified: rec.finalTier === 2,
            resetStreak: rec.finalTier === 3
          });
        }
        if (rec.finalTier === 3 && !appState.basketWords.includes(w.wordLower)) {
          appState.basketWords.push(w.wordLower);
        }
        intercepted++;
      } else {
        appState.ledger[w.wordLower] = 1;
        if (typeof recordWordObservation === "function") {
          // Directly probed words become verified (v: 1); co-marked siblings stay unverified (v: 0)
          recordWordObservation(w.wordLower, rec ? { passed: true, verified: true } : { verified: false });
        }
        appState.basketWords = appState.basketWords.filter(k => k !== w.wordLower);
        safeAdded++;
      }
    });
    saveSharedLedger();
    closeGatekeeperModal();
    showToast(
      intercepted === 0
        ? `整组 ${safeAdded} 词已标 ${safeLabel}`
        : `${safeAdded} 词标 ${safeLabel}，留下 ${intercepted} 词继续练`
    );
    return;
  }

  let cntSafe = 0, cntFuzzy = 0, cntBlind = 0;
  const remainingBlindWords = [];

  gkState.baseWords.forEach(({ wordObj }) => {
    const wKey = wordObj.wordLower;
    const rec = gkState.records[wKey];
    const finalTier = rec?.finalTier || 3;
    appState.ledger[wKey] = finalTier;
    if (typeof recordWordObservation === "function") {
      if (finalTier === 1 || finalTier === 2) {
        recordWordObservation(wKey, { passed: true, verified: true });
      } else {
        recordWordObservation(wKey, { missed: true, verified: false, resetStreak: true });
      }
    }
    if (typeof recordChaosScenarioOutcome === "function") {
      const outcome = rec?.firstTryClean ? "firstPass" : (rec?.retestPassed ? "retestPass" : "miss");
      recordChaosScenarioOutcome(wKey, outcome);
    }
    if (finalTier === 1) cntSafe++;
    else if (finalTier === 2) cntFuzzy++;
    else {
      cntBlind++;
      remainingBlindWords.push(wKey);
    }
  });

  const testedWordSet = new Set(gkState.baseWords.map(x => x.wordObj.wordLower));
  const preservedOtherDeckWords = appState.basketWords.filter(w => !testedWordSet.has(w));
  appState.basketWords = preservedOtherDeckWords.concat(remainingBlindWords);
  if (appState.basketWords.length === 0) {
    appState.basketDrawerOpen = false;
  }
  saveSharedLedger();
  closeGatekeeperModal();
  showToast(`已保存：${safeLabel} ${cntSafe} · ${hazyLabel} ${cntFuzzy} · ${gapLabel} ${cntBlind}`);
}

function focusClozeInputIfNeeded() {
  if (!gkState.open || gkState.phase !== "quiz" || gkState.answerMode !== "cloze_spell" || gkState.answeredCurrent) return;
  setTimeout(() => {
    const inp = document.getElementById("gk-cloze-input");
    if (inp) inp.focus();
  }, 25);
}

function renderGatekeeperModal() {
  const modal = document.getElementById("gatekeeper-modal");
  const island = document.getElementById("dynamic-island");
  const bar = document.getElementById("island-bar");
  const tray = document.getElementById("daily-basket-drawer");
  if (!modal) return;

  if (!gkState.open) {
    modal.classList.add("hidden");
    if (island) island.classList.remove("gk-burst-frame");
    return;
  }

  // Morph the bottom Dynamic Island directly upward into the Gatekeeper sheet
  modal.classList.remove("hidden");
  if (bar) bar.classList.add("hidden");
  if (tray) tray.classList.add("hidden");
  if (island) {
    island.style.width = "min(548px, calc(100vw - 20px))";
    island.setAttribute("data-pinned", "true");
  }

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
  const bodyEl = document.getElementById("gk-body");

  const safeLabel = typeof t === "function" ? t("status.safe") : "Safe";
  const hazyLabel = typeof t === "function" ? t("status.hazy") : "Hazy";
  const gapLabel  = typeof t === "function" ? t("status.gap")  : "Gap";
  const missLabel = typeof t === "function" ? t("status.miss") : "Miss";

  if (island) {
    island.classList.toggle("gk-burst-frame", isBurst && gkState.phase === "quiz");
  }

  if (titleEl) {
    titleEl.textContent = gkState.sessionKind === "tree_boss"
      ? (typeof t === "function" ? t("gatekeeper.boss.title") : "整组抽查")
      : (typeof t === "function" ? t("gatekeeper.basket.title") : "词筐抽查");
  }
  if (subEl) {
    subEl.textContent = gkState.phase === "debrief"
      ? (typeof t === "function" ? t("gatekeeper.debrief.subtitle") : "抽查结束，确认后保存")
      : (typeof t === "function"
          ? t("gatekeeper.quiz.subtitle", { step: gkState.cursor + 1, total: gkState.queue.length })
          : `第 ${gkState.cursor + 1} / ${gkState.queue.length} 题`);
  }
  if (comboEl) {
    if (gkState.combo >= 2 && gkState.phase === "quiz") {
      comboEl.classList.remove("hidden");
      comboEl.className = isBurst
        ? "shrink-0 font-mono-tech text-[11px] px-2 py-0.5 rounded-full font-semibold bg-amber-400 text-slate-950"
        : "shrink-0 font-mono-tech text-[11px] px-2 py-0.5 rounded-full font-medium bg-emerald-500/25 text-emerald-300";
      comboEl.textContent = `x${gkState.combo}`;
    } else {
      comboEl.classList.add("hidden");
    }
  }

  const displayPct = gkState.phase === "debrief" ? 0 : armorPct;
  if (frontBar) {
    frontBar.style.width = `${displayPct}%`;
    frontBar.className = `gk-armor-front relative h-full rounded-full ${isBurst ? "bg-amber-400" : "bg-emerald-400"}`;
  }
  if (trailBar) {
    trailBar.style.width = `${displayPct}%`;
  }
  if (plateLabel) {
    plateLabel.textContent = gkState.phase === "debrief"
      ? `通过 ${gkState.passedCount} / ${totalPlates}`
      : `剩余 ${remainingPlates} / ${totalPlates}`;
  }

  ["choose_meaning", "choose_word", "cloze_spell"].forEach(m => {
    const btn = document.getElementById(`gk-mode-${m}`);
    if (!btn) return;
    const active = gkState.answerMode === m;
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.className = `px-2.5 py-0.5 rounded-full transition ${active ? "bg-white text-slate-950 font-medium" : "text-slate-300 hover:text-white"}`;
  });

  const soundBtn = document.getElementById("gk-sound-btn");
  if (soundBtn) {
    soundBtn.setAttribute("aria-pressed", appState.soundEnabled ? "true" : "false");
    soundBtn.textContent = appState.soundEnabled ? "音: 开" : "静音";
  }

  const bypassBtn = document.getElementById("gk-boss-bypass-btn");
  if (bypassBtn) {
    bypassBtn.classList.toggle("hidden", !(gkState.sessionKind === "tree_boss" && gkState.phase === "quiz"));
  }

  if (!bodyEl) return;

  if (gkState.phase === "debrief") {
    const rowsHtml = gkState.baseWords.map(({ wordObj }) => {
      const wKey = wordObj.wordLower;
      const rec = gkState.records[wKey] || { finalTier: 3 };
      const tier = rec.finalTier;
      const hasScar = appState.scarSet && appState.scarSet.has(wKey);
      const cls1 = tier === 1 ? "bg-white text-slate-950 font-semibold" : "text-slate-300 hover:text-white";
      const cls2 = tier === 2 ? "bg-amber-400 text-slate-950 font-semibold" : "text-slate-300 hover:text-white";
      const cls3 = tier === 3 ? "bg-rose-500 text-white font-semibold" : "text-slate-300 hover:text-white";

      return `
        <div class="py-2 px-3 flex items-center justify-between gap-2 text-xs border-b last:border-b-0" style="border-color: rgba(255,255,255,0.08);">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <button type="button" data-gk-action="speak" data-word="${escapeHtml(wordObj.word)}" aria-label="朗读 ${escapeHtml(wordObj.word)}" class="text-slate-400 hover:text-white inline-flex items-center">${gkSpeakerSvg()}</button>
              <span class="font-semibold text-white">${escapeHtml(wordObj.word)}</span>
              ${hasScar ? `<span class="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.2 rounded-full bg-orange-500/20 text-orange-300">${gkBoltSvg()}${escapeHtml(missLabel)}</span>` : ""}
            </div>
            <div class="text-slate-400 truncate mt-0.5">${escapeHtml(wordObj.meaning)}</div>
          </div>
          <div class="inline-flex items-center p-0.5 rounded-full bg-white/10 shrink-0 gap-0.5">
            <button type="button" data-gk-action="tier" data-word="${escapeHtml(wKey)}" data-tier="1" class="px-2 py-0.5 rounded-full text-[11px] whitespace-nowrap transition ${cls1}">${escapeHtml(safeLabel)}</button>
            <button type="button" data-gk-action="tier" data-word="${escapeHtml(wKey)}" data-tier="2" class="px-2 py-0.5 rounded-full text-[11px] whitespace-nowrap transition ${cls2}">${escapeHtml(hazyLabel)}</button>
            <button type="button" data-gk-action="tier" data-word="${escapeHtml(wKey)}" data-tier="3" class="px-2 py-0.5 rounded-full text-[11px] whitespace-nowrap transition ${cls3}">${escapeHtml(gapLabel)}</button>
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
        <div class="grid grid-cols-3 gap-1.5 text-center text-xs">
          <div class="py-2 rounded-xl bg-white/5">
            <div class="text-base font-semibold text-white font-mono-tech">${c1}</div>
            <div class="text-[11px] text-slate-400">${escapeHtml(safeLabel)}</div>
          </div>
          <div class="py-2 rounded-xl bg-white/5">
            <div class="text-base font-semibold text-amber-300 font-mono-tech">${c2}</div>
            <div class="text-[11px] text-slate-400">${escapeHtml(hazyLabel)}</div>
          </div>
          <div class="py-2 rounded-xl bg-white/5">
            <div class="text-base font-semibold text-rose-400 font-mono-tech">${c3}</div>
            <div class="text-[11px] text-slate-400">${escapeHtml(gapLabel)}</div>
          </div>
        </div>

        <div class="max-h-52 overflow-y-auto rounded-xl border" style="border-color: rgba(255,255,255,0.1); background: rgba(255,255,255,0.03);">
          ${rowsHtml}
        </div>

        <div class="flex items-center justify-end pt-0.5">
          <button type="button" data-gk-action="settle" class="h-8 px-5 rounded-full text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition">
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.settlement.btn") : "保存 (Enter)")}
          </button>
        </div>
      </div>
    `;
    return;
  }

  const item = gkState.queue[gkState.cursor];
  const q = gkState.currentQuestion;
  if (!item || !q) return;

  const stepLabel = item.stepMode === "retest" ? "复测" : (item.stepMode === "filler" ? "间隔题" : "首测");

  const receiptHtml = gkState.lastOutcome ? `
    <div class="mt-2.5 px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 ${
      gkState.lastOutcome.ok ? "bg-emerald-500/15 text-emerald-200" : "bg-rose-500/20 text-rose-200"
    }">
      <span>${escapeHtml(gkState.lastOutcome.label)}</span>
      ${!gkState.lastOutcome.ok ? `
        <button type="button" data-gk-action="next" class="px-2.5 py-1 rounded-full bg-white text-slate-950 text-[11px] font-semibold shrink-0">
          下一题 (Space)
        </button>
      ` : ""}
    </div>
  ` : "";

  const answerExplainHtml = (gkState.answeredCurrent && !gkState.lastOutcome?.ok) ? `
    <div class="mt-2 px-3 py-2 rounded-xl text-xs space-y-0.5" style="background: rgba(255,255,255,0.06);">
      <div class="flex items-center gap-2">
        <button type="button" data-gk-action="speak" data-word="${escapeHtml(item.wordObj.word)}" class="text-slate-300 hover:text-white inline-flex items-center">${gkSpeakerSvg()}</button>
        <span class="font-semibold text-white">${escapeHtml(item.wordObj.word)}</span>
        <span class="font-mono-tech text-slate-400 text-[11px]">${escapeHtml(item.wordObj.phonetic || "")}</span>
      </div>
      <div class="text-slate-200">${escapeHtml(item.wordObj.meaning)}</div>
    </div>
  ` : "";

  let interactionHtml = "";
  if (q.mode === "cloze_spell") {
    interactionHtml = `
      <div class="py-1.5 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-medium text-slate-100">${escapeHtml(q.promptMeaning)}</span>
          <span class="text-[11px] font-mono-tech text-slate-400 shrink-0">${escapeHtml(stepLabel)}</span>
        </div>
        <div class="font-mono-tech text-lg font-semibold tracking-widest text-emerald-300 select-none">
          ${escapeHtml(q.skeleton)}
        </div>
      </div>
      <form data-gk-form="cloze" class="flex items-center gap-2 mt-1.5">
        <input
          id="gk-cloze-input"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          ${gkState.answeredCurrent ? "disabled" : ""}
          value="${gkState.answeredCurrent ? escapeHtml(gkState.lastOutcome?.typedValue || item.wordObj.word) : ""}"
          placeholder="${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.placeholder") : "输入英文单词，回车提交")}"
          class="flex-1 h-9 px-3 rounded-xl border border-white/15 bg-white/10 text-sm text-white font-mono-tech outline-none focus:border-emerald-400"
        />
        ${!gkState.answeredCurrent ? `
          <button type="button" data-gk-action="assist" class="h-9 px-3 rounded-xl text-xs bg-white/10 hover:bg-white/20 text-amber-200 whitespace-nowrap">
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.hintBtn") : "提示字母")}
          </button>
          <button type="submit" class="h-9 px-3.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 whitespace-nowrap">
            ${escapeHtml(typeof t === "function" ? t("gatekeeper.cloze.submitBtn") : "提交")}
          </button>
        ` : ""}
      </form>
    `;
  } else {
    const optionsGrid = (q.options || []).map((opt, idx) => {
      let cls = "border-white/10 text-slate-100 hover:bg-white/15";
      let bgStyle = "background: rgba(255,255,255,0.06);";
      if (gkState.answeredCurrent) {
        if (opt.isCorrect) {
          cls = "border-emerald-400 text-emerald-200 font-semibold";
          bgStyle = "background: rgba(16,185,129,0.22);";
        } else if (gkState.lastOutcome?.selectedId === opt.optId) {
          cls = "border-rose-400/60 text-rose-200 line-through";
          bgStyle = "background: rgba(244,63,94,0.2);";
        } else {
          cls = "border-white/5 text-slate-500 opacity-65";
        }
      }
      return `
        <button
          type="button"
          ${gkState.answeredCurrent ? "disabled" : ""}
          data-gk-action="choice"
          data-opt-id="${escapeHtml(opt.optId)}"
          class="w-full text-left px-3.5 py-2 rounded-xl border ${cls} flex items-center gap-2.5 text-xs transition"
          style="${bgStyle}"
        >
          <span class="font-mono-tech text-[11px] text-slate-400 shrink-0">${idx + 1}</span>
          <span class="truncate flex-1">${escapeHtml(opt.label)}</span>
          ${opt.subLabel ? `<span class="font-mono-tech text-[11px] text-slate-400 shrink-0">${escapeHtml(opt.subLabel)}</span>` : ""}
        </button>
      `;
    }).join("");

    interactionHtml = `
      <div class="py-1 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            ${q.mode === "choose_meaning" ? `
              <button type="button" data-gk-action="speak" data-word="${escapeHtml(item.wordObj.word)}" aria-label="朗读 ${escapeHtml(item.wordObj.word)}" class="text-slate-300 hover:text-white inline-flex items-center">${gkSpeakerSvg("w-4 h-4")}</button>
            ` : ""}
            <span class="${q.mode === "choose_meaning" ? "text-xl font-bold text-white" : "text-sm font-medium text-slate-100"} truncate">${escapeHtml(q.promptTitle)}</span>
          </div>
          <div class="font-mono-tech text-[11px] text-slate-400 mt-0.5">${escapeHtml(q.promptSub)}</div>
        </div>
        <span class="text-[11px] font-mono-tech px-2 py-0.5 rounded-full bg-white/10 text-slate-300 shrink-0">${escapeHtml(stepLabel)}</span>
      </div>
      <div class="grid grid-cols-1 gap-1.5 mt-2">
        ${optionsGrid}
      </div>
    `;
  }

  bodyEl.innerHTML = `
    <div class="${gkState.animClass}">
      ${interactionHtml}
      ${receiptHtml}
      ${answerExplainHtml}
    </div>
  `;
}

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
    } else if (action === "mode") {
      setGatekeeperAnswerMode(btn.getAttribute("data-mode") || "choose_meaning");
    } else if (action === "bypass") {
      bypassTreeBossAndMarkSafe();
    } else if (action === "sound") {
      toggleSoundEnabled();
    } else if (action === "close") {
      closeGatekeeperModal();
    }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target && e.target.closest ? e.target.closest("[data-gk-form]") : null;
    if (!form) return;
    if (form.getAttribute("data-gk-form") === "cloze") {
      submitGatekeeperCloze(e);
    }
  });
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
