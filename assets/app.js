/* ============================================================================
   Redesigned-Couscous V4 · APPLICATION CONTROLLER
   - 4 Difficulty Decks (mahavivo/english-wordlists) + Incremental Delta Filter
   - 12 Scene Chapters x Intact Root Derivative Trees + Stem Families + Micro-Clusters
   - Suite C Statuses (Safe / Hazy / Gap / Miss) + Event Delegation + Fast-Path Row Update
   ============================================================================ */

const STORAGE_LEDGER_KEY = "cet4_triage_v2_shared_ledger";
const STORAGE_BASKET_KEY = "cet4_triage_v2_daily_basket";
const STORAGE_DECK_PREF  = "cet4_triage_v2_active_deck";
const STORAGE_THEME_KEY  = "cet4_triage_v3_theme_mode";
const STORAGE_LEGACY_V01 = "cet4_cybernetic_triage_v01_savekey";

const IDB_NAME = "cet4_mahavivo_wordlists_cache_v2";
const IDB_STORE = "raw_files";
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB per file guard
const FETCH_TIMEOUT_MS = 8000;

const appState = {
  themeMode: typeof getRule === "function" ? getRule("theme.defaultMode", "system") : "system",
  activeDeckId: typeof getRule === "function" ? getRule("deck.defaultId", "cet4") : "cet4",
  deltaOnly: false,
  sourceMode: "seed",
  rawDecks: {
    cet4: [],
    cet6: [],
    toefl: [],
    toefl_pure: []
  },
  tierLookupSets: {
    cet4Set: new Set(),
    cet6Set: new Set(),
    toeflPureSet: new Set()
  },
  compiled: null,
  ledger: {},                    // { [wordLower]: 1 (Safe) | 2 (Hazy) | 3 (Gap) }
  basketWords: [],
  basketDrawerOpen: false,
  affixDrawerOpen: false,
  activeSceneId: typeof getRule === "function" ? getRule("scene.defaultId", "Ch01") : "Ch01",
  statusFilter: "ALL",           // "ALL" | "UNCHECKED" | "ISSUES" | "SCARS"
  treeKindFilter: "ALL",         // "ALL" | "ROOT_ONLY" | "NATIVE_ONLY"
  viewMode: "TREE",              // "TREE" | "FOCUS"
  blindMeaningMode: false,
  collapsedTreeIds: new Set(),
  revealedWordSet: new Set(),
  treePageLimit: typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48,
  focusQueueIndex: 0,
  focusRevealed: false,
  activeDockTab: "save",         // "save" | "export" | "mahavivo"
  resetConfirmArmed: false,
  resetTimerId: null
};

/* ============================================================================
   1. PERSISTENCE: SHARED LEDGER + INDEXEDDB WORDLIST CACHE (WITH CLEAN CLOSE)
   ============================================================================ */

function loadSharedLedger() {
  let map = {};
  try {
    const raw = localStorage.getItem(STORAGE_LEDGER_KEY);
    if (raw) {
      map = JSON.parse(raw) || {};
    }
  } catch (_) {}

  try {
    const legacyKey = localStorage.getItem(STORAGE_LEGACY_V01);
    if (legacyKey && legacyKey.startsWith("CET4V01:") && Object.keys(map).length === 0 && window.LEGACY_80_WORDS) {
      const rest = legacyKey.slice("CET4V01:".length);
      if (!rest.includes(":")) {
        let b64 = rest.replace(/-/g, "+").replace(/_/g, "/");
        while (b64.length % 4 !== 0) b64 += "=";
        const bin = atob(b64);
        if (bin.length === 21) {
          for (let i = 0; i < 80; i++) {
            const st = (bin.charCodeAt(i >> 2) >>> ((i & 3) * 2)) & 3;
            if (st > 0 && window.LEGACY_80_WORDS[i]) {
              map[window.LEGACY_80_WORDS[i]] = st;
            }
          }
        }
      }
    }
  } catch (_) {}

  appState.ledger = map;
  if (typeof loadGatekeeperPrefs === "function") loadGatekeeperPrefs();

  try {
    const savedBasket = localStorage.getItem(STORAGE_BASKET_KEY);
    if (savedBasket) {
      const arr = JSON.parse(savedBasket);
      if (Array.isArray(arr)) appState.basketWords = arr;
    }
    const defaultDeck = typeof getRule === "function" ? getRule("deck.defaultId", "cet4") : "cet4";
    const savedDeck = localStorage.getItem(STORAGE_DECK_PREF);
    if (savedDeck && MAHAVIVO_SOURCES[savedDeck]) {
      appState.activeDeckId = savedDeck;
    } else if (MAHAVIVO_SOURCES[defaultDeck]) {
      appState.activeDeckId = defaultDeck;
    }
    const defaultTheme = typeof getRule === "function" ? getRule("theme.defaultMode", "system") : "system";
    const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
    if (savedTheme && ["light", "dark", "system"].includes(savedTheme)) {
      appState.themeMode = savedTheme;
    } else {
      appState.themeMode = defaultTheme;
    }
    applyEffectiveTheme(appState.themeMode);
  } catch (_) {}
}

function saveSharedLedger() {
  try {
    localStorage.setItem(STORAGE_LEDGER_KEY, JSON.stringify(appState.ledger));
    localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(appState.basketWords));
    localStorage.setItem(STORAGE_DECK_PREF, appState.activeDeckId);
  } catch (_) {}
}

function openWordlistCacheDB() {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

async function idbGetText(key) {
  const db = await openWordlistCacheDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      tx.oncomplete = () => { try { db.close(); } catch (_) {} };
      tx.onerror = () => { try { db.close(); } catch (_) {} };
      tx.onabort = () => { try { db.close(); } catch (_) {} };
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (_) {
      try { db.close(); } catch (_e) {}
      resolve(null);
    }
  });
}

async function idbSetText(key, val) {
  const db = await openWordlistCacheDB();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.oncomplete = () => { try { db.close(); } catch (_) {} };
    tx.onerror = () => { try { db.close(); } catch (_) {} };
    tx.onabort = () => { try { db.close(); } catch (_) {} };
    tx.objectStore(IDB_STORE).put(val, key);
  } catch (_) {
    try { db.close(); } catch (_e) {}
  }
}

/* ============================================================================
   2. DATASET HYDRATION (STATIC SEED -> INDEXEDDB -> CDN WITH 8S TIMEOUT)
   ============================================================================ */

function rebuildTierLookupSets() {
  appState.tierLookupSets.cet4Set = new Set((appState.rawDecks.cet4 || []).map(x => x.wordLower || x.word.toLowerCase()));
  appState.tierLookupSets.cet6Set = new Set((appState.rawDecks.cet6 || []).map(x => x.wordLower || x.word.toLowerCase()));
  appState.tierLookupSets.toeflPureSet = new Set((appState.rawDecks.toefl_pure || []).map(x => x.wordLower || x.word.toLowerCase()));
}

function getEffectiveDeckWords(deckId) {
  const base = appState.rawDecks[deckId] || [];
  if (!appState.deltaOnly) {
    return base;
  }
  if (deckId === "cet6") {
    return base.filter(w => !appState.tierLookupSets.cet4Set.has(w.wordLower || w.word.toLowerCase()));
  }
  if (deckId === "toefl") {
    return base.filter(w => {
      const k = w.wordLower || w.word.toLowerCase();
      return !appState.tierLookupSets.cet4Set.has(k) && !appState.tierLookupSets.cet6Set.has(k);
    });
  }
  return base;
}

function recompileActiveDeck() {
  const effectiveWords = getEffectiveDeckWords(appState.activeDeckId);
  appState.compiled = compileWordsToSceneHierarchy(effectiveWords, appState.tierLookupSets);
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  syncFocusCursor();
}

function initSeedDecks() {
  if (Array.isArray(window.PREBAKED_MASTER_WORDS) && window.PREBAKED_MASTER_WORDS.length > 0) {
    const c4 = [], c6 = [], tf = [], tp = [];
    const arr = window.PREBAKED_MASTER_WORDS;
    for (let i = 0; i < arr.length; i++) {
      const row = arr[i];
      const w = row[0];
      const wLower = w.toLowerCase();
      const phon = row[1] || "";
      const mean = row[2] || "";
      const mask = row[3] || 1;
      if (mask & 1) c4.push({ word: w, wordLower: wLower, phonetic: phon, meaning: mean, level: "CET4" });
      if (mask & 2) c6.push({ word: w, wordLower: wLower, phonetic: phon, meaning: mean, level: "CET6" });
      if (mask & 4) tf.push({ word: w, wordLower: wLower, phonetic: phon, meaning: mean, level: "TOEFL" });
      if (mask & 8) tp.push({ word: w, wordLower: wLower, phonetic: phon, meaning: mean, level: "TOEFL_PURE" });
    }
    appState.rawDecks.cet4 = c4;
    appState.rawDecks.cet6 = c6;
    appState.rawDecks.toefl = tf;
    appState.rawDecks.toefl_pure = tp;
    appState.sourceMode = "mahavivo_live";
    rebuildTierLookupSets();
    recompileActiveDeck();
  }
}

async function fetchWithTimeout(url, timeoutMs) {
  if (typeof AbortController === "undefined") {
    return fetch(url);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSingleMahavivoFile(deckKey, forceNetwork = false) {
  const meta = MAHAVIVO_SOURCES[deckKey];
  if (!meta) return null;

  if (!forceNetwork) {
    const cached = await idbGetText(deckKey);
    if (cached && cached.length > 1000) {
      return cached;
    }
  }

  for (let i = 0; i < meta.urls.length; i++) {
    try {
      const res = await fetchWithTimeout(meta.urls[i], FETCH_TIMEOUT_MS);
      if (res.ok) {
        const buf = await res.arrayBuffer();
        const text = decodeSmartArrayBuffer(buf);
        if (text && text.length > 1000) {
          await idbSetText(deckKey, text);
          return text;
        }
      }
    } catch (_) {
      // Try next mirror
    }
  }
  return null;
}

async function syncAllMahavivoWordlists(forceNetwork = false) {
  appState.sourceMode = "loading";
  renderSourceBadge();

  const levelMap = { cet4: "CET4", cet6: "CET6", toefl: "TOEFL", toefl_pure: "TOEFL_PURE" };
  let loadedAny = false;

  const keys = ["cet4", "cet6", "toefl", "toefl_pure"];
  const results = await Promise.all(keys.map(k => fetchSingleMahavivoFile(k, forceNetwork)));

  results.forEach((txt, idx) => {
    const k = keys[idx];
    if (txt) {
      const parsed = parseMahavivoText(txt, levelMap[k]);
      if (parsed.length > 50) {
        appState.rawDecks[k] = parsed;
        loadedAny = true;
      }
    }
  });

  if (loadedAny) {
    appState.sourceMode = "mahavivo_live";
    rebuildTierLookupSets();
    recompileActiveDeck();
    renderAll();
    if (forceNetwork) {
      showToast(`✅ 词表已更新（当前词包 ${appState.compiled.sortedWords.length} 词）`);
    }
  } else {
    appState.sourceMode = (window.PREBAKED_MASTER_WORDS && window.PREBAKED_MASTER_WORDS.length > 0) ? "mahavivo_live" : "seed";
    renderSourceBadge();
    if (forceNetwork) {
      showToast("⚠️ 网络连接超时，仍使用当前内置词库（也可在下方导入本地 .txt 词表）", "error");
    }
  }
}

/* ============================================================================
   3. STATE MUTATIONS & < 1MS FAST-PATH SINGLE-ROW UPDATE
   ============================================================================ */

function getWordState(wordLower) {
  return appState.ledger[wordLower] || 0;
}

function tryFastPatchSingleWordDom(wordLower, nextState) {
  if (typeof document === "undefined" || !document.querySelectorAll) return false;
  if (appState.viewMode !== "TREE" || appState.statusFilter !== "ALL") return false;

  const rows = document.querySelectorAll("[data-word-row]");
  let matchedRow = null;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].getAttribute("data-word-row") === wordLower) {
      matchedRow = rows[i];
      break;
    }
  }
  if (!matchedRow) return false;

  matchedRow.className = `row-state-${nextState} py-2 px-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs`;

  const btns = matchedRow.querySelectorAll("[data-action='word-state']");
  for (let b = 0; b < btns.length; b++) {
    const btn = btns[b];
    const targetSt = parseInt(btn.getAttribute("data-state") || "0", 10);
    btn.setAttribute("aria-pressed", nextState === targetSt ? "true" : "false");
    if (targetSt === 1) {
      btn.className = `btn-tactile px-2 py-1 rounded border text-[11px] ${nextState === 1 ? "bg-slate-700 text-white border-slate-700 font-semibold" : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"}`;
    } else if (targetSt === 2) {
      btn.className = `btn-tactile px-2 py-1 rounded border text-[11px] ${nextState === 2 ? "bg-amber-500 text-white border-amber-600 font-semibold" : "bg-white text-amber-800 border-slate-300 hover:bg-amber-50"}`;
    } else if (targetSt === 3) {
      btn.className = `btn-tactile px-2 py-1 rounded border text-[11px] ${nextState === 3 ? "bg-red-600 text-white border-red-700 font-semibold" : "bg-white text-red-700 border-slate-300 hover:bg-red-50"}`;
    }
  }

  // Update parent tree card status & button without rebuilding card list
  const cardEl = matchedRow.closest ? matchedRow.closest("[data-tree-card]") : null;
  if (cardEl && appState.compiled) {
    const treeId = cardEl.getAttribute("data-tree-card");
    const tree = (appState.compiled.allTrees || []).find(tr => tr.treeId === treeId);
    if (tree) {
      let safeCnt = 0, fuzzyCnt = 0, blindCnt = 0;
      tree.words.forEach(w => {
        const s = getWordState(w.wordLower);
        if (s === 1) safeCnt++; else if (s === 2) fuzzyCnt++; else if (s === 3) blindCnt++;
      });
      const totalW = tree.words.length;
      const allSafe = safeCnt === totalW && totalW > 0;
      const cardStateCls = allSafe ? "tree-card-done" : blindCnt > 0 ? "tree-card-blind" : fuzzyCnt > 0 ? "tree-card-issue" : "tree-card-normal";
      cardEl.className = `${cardStateCls} border rounded-lg p-3.5 shadow-sm flex flex-col justify-between`;

      const safeCounterEl = cardEl.querySelector("[data-tree-safe-count]");
      if (safeCounterEl) safeCounterEl.textContent = `Safe ${safeCnt}/${totalW}`;

      const wholeBtn = cardEl.querySelector("[data-action='tree-safe']");
      if (wholeBtn) {
        wholeBtn.className = `btn-tactile px-2.5 py-1 rounded text-xs font-semibold border ${allSafe ? "bg-emerald-700 text-white border-emerald-800" : "bg-slate-800 text-white border-slate-800 hover:bg-slate-700"}`;
        wholeBtn.textContent = allSafe
          ? (typeof t === "function" ? t("card.treeSafe.done") : "✓ 整树 Safe")
          : (typeof t === "function" ? t("card.treeSafe.todo", { count: totalW }) : `🔘 整树 Safe (${totalW})`);
      }
    }
  }

  const telemetry = computeTelemetry();
  renderHeaderAndScenes(telemetry);
  renderDrawersAndToolbar(telemetry);
  renderEngineeringDock(telemetry);
  return true;
}

function setSingleWordState(wordLower, newState, fromFocus = false) {
  const cur = appState.ledger[wordLower] || 0;
  const next = (!fromFocus && cur === newState) ? 0 : newState;
  if (next === 0) {
    delete appState.ledger[wordLower];
  } else {
    appState.ledger[wordLower] = next;
  }
  saveSharedLedger();

  if (next === 3) {
    const gapLabel = typeof t === "function" ? t("status.gap") : "🔴 Gap";
    showToast(`${gapLabel} 已标记「${wordLower}」，可抽入实战篮练习`, "red-buffer");
  }

  if (fromFocus) {
    stepFocusQueue(1, true);
    renderAll();
    return;
  }

  if (!tryFastPatchSingleWordDom(wordLower, next)) {
    renderAll();
  }
}

function forceMarkWholeTreeSafe(treeId) {
  const tree = (appState.compiled?.allTrees || []).find(tr => tr.treeId === treeId);
  if (!tree) return;
  tree.words.forEach(w => {
    appState.ledger[w.wordLower] = 1;
  });
  saveSharedLedger();
  const safeLabel = typeof t === "function" ? t("status.safe") : "🔘 Safe";
  showToast(`${safeLabel} 已将整簇 ${tree.words.length} 个词标为掌握`);
  renderAll();
}

function toggleWholeTreeSafe(treeId) {
  const tree = (appState.compiled?.allTrees || []).find(tr => tr.treeId === treeId);
  if (!tree) return;

  const allAlreadySafe = tree.words.every(w => getWordState(w.wordLower) === 1);
  const minBossWords = typeof getRule === "function" ? getRule("gatekeeper.treeBossMinWords", 6) : 6;
  if (!allAlreadySafe && appState.treeBossGuardEnabled && tree.words.length >= minBossWords && typeof openTreeBossCheck === "function") {
    openTreeBossCheck(tree);
    return;
  }

  tree.words.forEach(w => {
    if (allAlreadySafe) {
      delete appState.ledger[w.wordLower];
    } else {
      appState.ledger[w.wordLower] = 1;
    }
  });

  saveSharedLedger();
  const safeLabel = typeof t === "function" ? t("status.safe") : "🔘 Safe";
  showToast(
    allAlreadySafe
      ? `↩️ 已撤销「${tree.title.split("=")[0].trim()}」的整簇标记`
      : `${safeLabel} 已将整簇 ${tree.words.length} 个词标为掌握`
  );
  renderAll();
}

function addTreeIssuesToBasket(treeId) {
  const tree = (appState.compiled?.allTrees || []).find(tr => tr.treeId === treeId);
  if (!tree) return;

  let candidates = tree.words.filter(w => {
    const st = getWordState(w.wordLower);
    return st === 2 || st === 3;
  });
  if (candidates.length === 0) {
    candidates = tree.words.filter(w => getWordState(w.wordLower) === 0);
  }
  if (candidates.length === 0) {
    showToast("这簇词已经全部是 Safe，无需入篮");
    return;
  }

  const basketSet = new Set(appState.basketWords);
  let added = 0;
  candidates.forEach(w => {
    if (!basketSet.has(w.wordLower)) {
      basketSet.add(w.wordLower);
      added++;
    }
  });
  appState.basketWords = Array.from(basketSet);
  appState.basketDrawerOpen = true;
  saveSharedLedger();
  showToast(`🧺 已把 ${added} 个同簇词加入实战篮（当前共 ${appState.basketWords.length} 词）`);
  renderAll();
}

function drawSmartDailyBasket() {
  if (!appState.compiled) return;
  const TARGET_MIN = typeof getRule === "function" ? getRule("basket.gateMin", 12) : 12;
  const rawMax = typeof getRule === "function" ? getRule("basket.gateMax", 15) : 15;
  const TARGET_MAX = Math.max(TARGET_MIN, rawMax);

  const scopeTrees = appState.activeSceneId === "ALL"
    ? appState.compiled.allTrees
    : (appState.compiled.sceneTreesMap.get(appState.activeSceneId) || []);

  const chosen = [];
  const chosenSet = new Set();

  for (let pass = 0; pass < 3; pass++) {
    const poolTrees = pass === 1 ? appState.compiled.allTrees : scopeTrees;
    for (let tIdx = 0; tIdx < poolTrees.length; tIdx++) {
      if (chosen.length >= TARGET_MIN) break;
      const tree = poolTrees[tIdx];
      const matches = tree.words.filter(w => {
        if (chosenSet.has(w.wordLower)) return false;
        const st = getWordState(w.wordLower);
        return pass < 2 ? (st === 3 || st === 2) : (st === 0);
      });
      if (matches.length === 0) continue;

      for (let m = 0; m < matches.length; m++) {
        if (chosen.length >= TARGET_MAX) break;
        chosen.push(matches[m].wordLower);
        chosenSet.add(matches[m].wordLower);
      }
    }
    if (chosen.length >= TARGET_MIN) break;
  }

  if (chosen.length === 0) {
    showToast("🎉 当前词库没有待练习的盲区词或未盘点词了！");
    return;
  }

  appState.basketWords = chosen;
  appState.basketDrawerOpen = true;
  saveSharedLedger();
  const chatTag = typeof getRule === "function" ? getRule("chat.promptShorthand", "@gmw") : "@gmw";
  showToast(`🎯 已成串抽取 ${chosen.length} 个词入篮，可复制口令去 ${chatTag} 陪聊`);
  renderAll();
}

function completeDailyBasketBatch() {
  if (appState.basketWords.length === 0) {
    showToast("当前实战篮为空，请先抽取或添加词条", "error");
    return;
  }
  const count = appState.basketWords.length;
  appState.basketWords.forEach(wLower => {
    appState.ledger[wLower] = 1;
  });
  appState.basketWords = [];
  appState.basketDrawerOpen = false;
  saveSharedLedger();
  const safeLabel = typeof t === "function" ? t("status.safe") : "🔘 Safe";
  showToast(`✅ 本篮 ${count} 个词已全部标为 ${safeLabel}`);
  renderAll();
}

function clearDailyBasket() {
  appState.basketWords = [];
  saveSharedLedger();
  renderAll();
}

function removeWordFromBasket(wordLower) {
  appState.basketWords = appState.basketWords.filter(w => w !== wordLower);
  saveSharedLedger();
  renderAll();
}

/* ============================================================================
   4. FILTERING, TELEMETRY & EXPORT PROMPTS
   ============================================================================ */

function computeTelemetry() {
  const words = appState.compiled ? appState.compiled.sortedWords : [];
  const totals = { total: words.length, unchecked: 0, safe: 0, fuzzy: 0, blind: 0, verified: 0 };
  const byScene = {};
  (window.SCENE_CHAPTERS_META || []).forEach(sc => {
    byScene[sc.id] = { total: 0, unchecked: 0, safe: 0, fuzzy: 0, blind: 0, verified: 0 };
  });

  if (appState.compiled) {
    appState.compiled.allTrees.forEach(tree => {
      const scStat = byScene[tree.sceneId];
      tree.words.forEach(w => {
        const st = getWordState(w.wordLower);
        totals.total = words.length;
        if (scStat) scStat.total++;
        if (st === 0) { totals.unchecked++; if (scStat) scStat.unchecked++; }
        else if (st === 1) { totals.safe++; totals.verified++; if (scStat) { scStat.safe++; scStat.verified++; } }
        else if (st === 2) { totals.fuzzy++; totals.verified++; if (scStat) { scStat.fuzzy++; scStat.verified++; } }
        else if (st === 3) { totals.blind++; totals.verified++; if (scStat) { scStat.blind++; scStat.verified++; } }
      });
    });
  }

  return { totals, byScene };
}

function getFilteredTrees() {
  if (!appState.compiled) return [];
  const baseTrees = appState.activeSceneId === "ALL"
    ? appState.compiled.allTrees
    : (appState.compiled.sceneTreesMap.get(appState.activeSceneId) || []);

  return baseTrees.filter(tree => {
    if (appState.treeKindFilter === "ROOT_ONLY" && tree.kind === "micro_cluster") return false;
    if (appState.treeKindFilter === "NATIVE_ONLY" && tree.kind !== "micro_cluster") return false;

    if (appState.statusFilter === "UNCHECKED") {
      return tree.words.some(w => getWordState(w.wordLower) === 0);
    }
    if (appState.statusFilter === "ISSUES") {
      return tree.words.some(w => {
        const st = getWordState(w.wordLower);
        return st === 2 || st === 3;
      });
    }
    if (appState.statusFilter === "SCARS") {
      return tree.words.some(w => appState.scarSet && appState.scarSet.has(w.wordLower));
    }
    return true;
  });
}

function getFlatFocusQueue() {
  const trees = getFilteredTrees();
  const queue = [];
  trees.forEach(tree => {
    tree.words.forEach(w => {
      const st = getWordState(w.wordLower);
      if (appState.statusFilter === "UNCHECKED" && st !== 0) return;
      if (appState.statusFilter === "ISSUES" && st !== 2 && st !== 3) return;
      if (appState.statusFilter === "SCARS" && !(appState.scarSet && appState.scarSet.has(w.wordLower))) return;
      queue.push({ wordObj: w, tree });
    });
  });
  return queue;
}

function syncFocusCursor() {
  const q = getFlatFocusQueue();
  if (q.length === 0 || appState.focusQueueIndex >= q.length) {
    appState.focusQueueIndex = 0;
  }
}

function buildBasketChatPrompt() {
  const chatTag = typeof getRule === "function" ? getRule("chat.promptShorthand", "@gmw") : "@gmw";
  if (!appState.compiled || appState.basketWords.length === 0) {
    const gMin = typeof getRule === "function" ? getRule("basket.gateMin", 12) : 12;
    const gMax = Math.max(gMin, typeof getRule === "function" ? getRule("basket.gateMax", 15) : 15);
    return `（实战篮当前为空：请先点上方「🎯 从本章盲区抽 ${gMin}–${gMax} 词入篮」，或点词簇卡片右上角的「+ 入篮」）`;
  }

  const basketSet = new Set(appState.basketWords);
  const grouped = [];
  appState.compiled.allTrees.forEach(tree => {
    const hits = tree.words.filter(w => basketSet.has(w.wordLower));
    if (hits.length > 0) grouped.push({ tree, hits });
  });

  const activeSceneMeta = (window.SCENE_CHAPTERS_META || []).find(s => s.id === appState.activeSceneId);
  const sceneTheme = activeSceneMeta
    ? `${activeSceneMeta.title}（建议语境：${activeSceneMeta.chat_context}）`
    : "跨场景综合语境（系统工程 / 组织协作 / 日常对话）";

  const treeLines = grouped.map(({ tree, hits }) => {
    const wList = hits.map(h => {
      const st = getWordState(h.wordLower);
      const tag = st === 3 ? "🔴Gap" : st === 2 ? "🟡Hazy" : "⚪New";
      return `  - [${tag}] **${h.word}** ${h.phonetic} (${h.meaning})`;
    }).join("\n");
    return `### ${tree.kindBadge}｜${tree.title}\n${wList}`;
  }).join("\n\n");

  return [
    `# 今日 ${chatTag} 实战篮词单（共 ${appState.basketWords.length} 词 · 词库：${MAHAVIVO_SOURCES[appState.activeDeckId].shortBadge}）`,
    `> **场景方向**：${sceneTheme}`,
    ``,
    treeLines,
    ``,
    `**请按下面两步带我熟悉这组词（不用出完形填空题）：**`,
    `1. **1 分钟拆词根**：如果是派生树，一句话讲清词根意思和前后缀怎么变出这串词；如果是原生微簇，直接点出容易记混的僻义或常见搭配。`,
    `2. **中英混聊（每轮带入 4–5 个词）**：围绕上面的场景聊几句短对话，帮我在语境里把它们认熟（我发 ${chatTag} 就继续下一组）。`
  ].join("\n");
}

function buildFullDiagnosticMarkdown(telemetry, saveKey) {
  const { totals, byScene } = telemetry;
  const deckMeta = MAHAVIVO_SOURCES[appState.activeDeckId];

  const sceneLines = (window.SCENE_CHAPTERS_META || []).map(sc => {
    const st = byScene[sc.id] || { verified: 0, total: 0, safe: 0, fuzzy: 0, blind: 0 };
    const issues = st.fuzzy + st.blind;
    const rate = st.verified > 0 ? `${Math.round((issues / st.verified) * 100)}%` : "未盘点";
    return `- **${sc.title}**：已盘点 ${st.verified}/${st.total} ｜ 🔘 Safe ${st.safe} · 🟡 Hazy ${st.fuzzy} · 🔴 Gap ${st.blind}（待攻克率 ${rate}）`;
  }).join("\n");

  const issueTrees = [];
  if (appState.compiled) {
    appState.compiled.allTrees.forEach(tree => {
      const hits = tree.words.filter(w => {
        const s = getWordState(w.wordLower);
        return s === 2 || s === 3;
      });
      if (hits.length > 0) {
        const items = hits.map(h => `${getWordState(h.wordLower) === 3 ? "🔴" : "🟡"}${h.word}(${h.meaning.slice(0, 24)})`).join("、");
        issueTrees.push(`- [${tree.sceneId}][${tree.kindBadge}] **${tree.title}**：${items}`);
      }
    });
  }

  return [
    `# Redesigned-Couscous 词库进度快照`,
    `> 当前词库：**${deckMeta.title}**${appState.deltaOnly ? "（仅看净增词）" : ""}`,
    `> 总进度：已盘点 **${totals.verified} / ${totals.total}**（🔘 Safe ${totals.safe} · 🟡 Hazy ${totals.fuzzy} · 🔴 Gap ${totals.blind}）`,
    `> 进度存档码：\`${saveKey}\``,
    ``,
    `## 1. 各场景章节进度`,
    sceneLines,
    ``,
    `## 2. 当前 Hazy / Gap 词簇汇总（共 ${issueTrees.length} 组）`,
    issueTrees.length > 0 ? issueTrees.slice(0, 80).join("\n") : "- （当前没有标记为 Hazy 或 Gap 的词条）",
    issueTrees.length > 80 ? `\n- …其余 ${issueTrees.length - 80} 组已省略` : ""
  ].join("\n");
}

/* ============================================================================
   5. UI RENDERING (FULL QUOTE ESCAPE + NON-STACKING TOAST)
   ============================================================================ */

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message, variant = "neutral") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  // Fixes Audit P3-9: cap active toasts at 2 so rapid clicks never stack endlessly
  if (container.children && container.children.length >= 2) {
    try { container.firstElementChild.remove(); } catch (_) {}
  }

  const toast = document.createElement("div");
  let cls = "bg-slate-900 text-white border-slate-700";
  if (variant === "red-buffer") cls = "bg-slate-800 text-slate-100 border-l-4 border-l-red-500 border-slate-600";
  else if (variant === "error") cls = "bg-red-900 text-red-50 border-red-700";

  toast.className = `pointer-events-auto px-3.5 py-2.5 rounded border shadow-sm text-xs font-mono-tech transition-opacity duration-200 ${cls}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => { try { toast.remove(); } catch (_) {} }, 220);
  }, 2400);
}

function copyTextSafe(text, successMsg) {
  const fallback = document.getElementById("clipboard-fallback");
  fallback.value = text;
  fallback.select();
  fallback.setSelectionRange(0, text.length);

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (_) {}

  if (!copied && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMsg))
      .catch(() => showToast("复制受限，请手动全选文本框复制", "error"));
    return;
  }
  showToast(copied ? successMsg : "复制受限，请手动全选文本框复制", copied ? "neutral" : "error");
}

function renderSourceBadge() {
  const el = document.getElementById("source-status-badge");
  if (!el) return;
  const count = appState.compiled ? appState.compiled.sortedWords.length : 0;
  if (appState.sourceMode === "loading") {
    el.className = "btn-tactile font-mono-tech text-xs px-2.5 py-1 rounded bg-amber-50 border border-amber-300 text-amber-800";
    el.textContent = typeof t === "function" ? t("header.source.loading") : "☁️ 正在拉取词库...";
  } else if (appState.sourceMode === "mahavivo_live") {
    el.className = "btn-tactile font-mono-tech text-xs px-2.5 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800";
    el.textContent = typeof t === "function" ? t("header.source.baked", { count }) : `✅ 全量词库 · ${count} 词`;
  } else if (appState.sourceMode === "local_upload") {
    el.className = "btn-tactile font-mono-tech text-xs px-2.5 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800";
    el.textContent = typeof t === "function" ? t("header.source.local", { count }) : `📂 本地词表 · ${count} 词`;
  } else {
    el.className = "btn-tactile font-mono-tech text-xs px-2.5 py-1 rounded bg-slate-100 border border-slate-300 text-slate-700 hover:bg-slate-200";
    el.textContent = typeof t === "function" ? t("header.source.seed", { count }) : `📦 内置词库 (${count} 词)`;
  }
}

function renderHeaderAndScenes(telemetry) {
  const { totals, byScene } = telemetry;

  const deckSelect = document.getElementById("deck-selector");
  if (deckSelect && deckSelect.value !== appState.activeDeckId) {
    deckSelect.value = appState.activeDeckId;
  }

  const deltaBtn = document.getElementById("btn-delta-toggle");
  if (deltaBtn) {
    if (appState.activeDeckId === "cet6" || appState.activeDeckId === "toefl") {
      deltaBtn.classList.remove("hidden");
      deltaBtn.setAttribute("aria-pressed", appState.deltaOnly ? "true" : "false");
      deltaBtn.textContent = appState.activeDeckId === "cet6"
        ? (typeof t === "function" ? t("header.delta.cet6") : "✨ 仅看六级净增词")
        : (typeof t === "function" ? t("header.delta.toefl") : "✨ 仅看托福净增词");
      deltaBtn.className = appState.deltaOnly
        ? "btn-tactile text-xs px-2.5 py-1 rounded font-semibold bg-slate-800 text-white border border-slate-800"
        : "btn-tactile text-xs px-2.5 py-1 rounded font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-100";
    } else {
      deltaBtn.classList.add("hidden");
    }
  }

  renderSourceBadge();

  document.getElementById("stat-verified").textContent = totals.verified;
  document.getElementById("stat-total").textContent = totals.total;
  document.getElementById("stat-safe").textContent = totals.safe;
  document.getElementById("stat-fuzzy").textContent = totals.fuzzy;
  document.getElementById("stat-blind").textContent = totals.blind;

  const activeWordSet = new Set((appState.compiled?.sortedWords || []).map(w => w.wordLower));
  let scarInDeck = 0;
  if (appState.scarSet) {
    appState.scarSet.forEach(w => { if (activeWordSet.has(w)) scarInDeck++; });
  }
  const statScarsEl = document.getElementById("stat-scars");
  if (statScarsEl) statScarsEl.textContent = scarInDeck;
  const countScarsPill = document.getElementById("count-scars-pill");
  if (countScarsPill) countScarsPill.textContent = scarInDeck;

  const soundBtnTop = document.getElementById("btn-sound-toggle");
  if (soundBtnTop) {
    soundBtnTop.setAttribute("aria-pressed", appState.soundEnabled ? "true" : "false");
    soundBtnTop.textContent = appState.soundEnabled
      ? (typeof t === "function" ? t("header.sound.on") : "🔊 音效")
      : (typeof t === "function" ? t("header.sound.off") : "🔇 静音");
  }
  const themeSelect = document.getElementById("theme-mode-selector");
  if (themeSelect && themeSelect.value !== appState.themeMode) {
    themeSelect.value = appState.themeMode;
  }
  document.getElementById("basket-count-badge").textContent = appState.basketWords.length;

  const sceneGrid = document.getElementById("scene-chapters-grid");
  const scenes = window.SCENE_CHAPTERS_META || [];
  sceneGrid.innerHTML = scenes.map(sc => {
    const st = byScene[sc.id] || { total: 0, verified: 0, safe: 0, fuzzy: 0, blind: 0 };
    const denom = Math.max(st.total, 1);
    const safePct = (st.safe / denom) * 100;
    const fuzzyPct = (st.fuzzy / denom) * 100;
    const blindPct = (st.blind / denom) * 100;
    const issues = st.fuzzy + st.blind;
    const isActive = appState.activeSceneId === sc.id;

    const cardCls = isActive
      ? "bg-slate-800 text-white border-slate-800 shadow-sm"
      : "bg-slate-50 hover:bg-slate-100 text-slate-900 border-slate-300";
    const subCls = isActive ? "text-slate-300" : "text-slate-500";
    const shortTitle = sc.title.replace(/^Ch\d+｜/, "");

    return `
      <button
        type="button"
        data-action="select-scene"
        data-scene-id="${escapeHtml(sc.id)}"
        aria-pressed="${isActive ? "true" : "false"}"
        class="btn-tactile text-left rounded-md p-2 border ${cardCls}"
        title="${escapeHtml(sc.subtitle)}"
      >
        <div class="flex items-center justify-between gap-1">
          <span class="font-mono-tech text-[11px] font-bold">${escapeHtml(sc.code)}</span>
          <span class="font-mono-tech text-[10px] ${issues > 0 && !isActive ? "text-red-600 font-semibold" : subCls}">
            ${issues > 0 ? `🟡🔴${issues}` : `${st.verified}/${st.total}`}
          </span>
        </div>
        <div class="text-xs font-semibold truncate mt-0.5">${escapeHtml(shortTitle)}</div>
        <div class="w-full h-1 rounded-full bg-slate-200 overflow-hidden flex mt-1.5">
          <div style="width:${safePct}%" class="bg-emerald-500 h-full"></div>
          <div style="width:${fuzzyPct}%" class="bg-amber-400 h-full"></div>
          <div style="width:${blindPct}%" class="bg-red-500 h-full"></div>
        </div>
      </button>
    `;
  }).join("");
}

function renderDrawersAndToolbar(telemetry) {
  const { totals } = telemetry;
  const basketDrawer = document.getElementById("daily-basket-drawer");
  basketDrawer.classList.toggle("hidden", !appState.basketDrawerOpen);
  const basketBtn = document.getElementById("btn-basket-drawer");
  if (basketBtn) basketBtn.setAttribute("aria-expanded", appState.basketDrawerOpen ? "true" : "false");

  if (appState.basketDrawerOpen) {
    document.getElementById("basket-prompt-textarea").value = buildBasketChatPrompt();
    const chipsBox = document.getElementById("basket-word-chips");
    if (appState.basketWords.length === 0) {
      chipsBox.innerHTML = `<span class="text-xs text-slate-500">${escapeHtml(typeof t === "function" ? t("basket.empty.hint") : "篮里还没词，点上方按钮就能装进来。")}</span>`;
    } else {
      chipsBox.innerHTML = appState.basketWords.map(wLower => {
        const st = getWordState(wLower);
        const dot = st === 3 ? "🔴" : st === 2 ? "🟡" : "⚪";
        const scar = (appState.scarSet && appState.scarSet.has(wLower)) ? "⚡" : "";
        return `
          <span class="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-300 text-xs font-mono-tech text-slate-800">
            <span>${dot}${scar} ${escapeHtml(wLower)}</span>
            <button type="button" data-action="basket-remove" data-word="${escapeHtml(wLower)}" aria-label="从实战篮移除 ${escapeHtml(wLower)}" class="text-slate-400 hover:text-red-600 ml-0.5" title="移出实战篮">×</button>
          </span>
        `;
      }).join("");
    }
  }

  const affixDrawer = document.getElementById("affix-cheat-drawer");
  affixDrawer.classList.toggle("hidden", !appState.affixDrawerOpen);

  const pill = (id, active) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.setAttribute("aria-pressed", active ? "true" : "false");
    el.className = active
      ? "btn-tactile px-2.5 py-1.5 rounded text-xs font-semibold border bg-slate-800 text-white border-slate-800"
      : "btn-tactile px-2.5 py-1.5 rounded text-xs font-medium border bg-white text-slate-700 border-slate-300 hover:bg-slate-100";
  };

  pill("btn-scene-all", appState.activeSceneId === "ALL");
  pill("btn-status-all", appState.statusFilter === "ALL");
  pill("btn-status-unchecked", appState.statusFilter === "UNCHECKED");
  pill("btn-status-issues", appState.statusFilter === "ISSUES");
  pill("btn-status-scars", appState.statusFilter === "SCARS");
  pill("btn-kind-all", appState.treeKindFilter === "ALL");
  pill("btn-kind-root", appState.treeKindFilter === "ROOT_ONLY");
  pill("btn-kind-native", appState.treeKindFilter === "NATIVE_ONLY");

  const bossBtn = document.getElementById("btn-boss-guard-toggle");
  if (bossBtn) {
    bossBtn.setAttribute("aria-pressed", appState.treeBossGuardEnabled ? "true" : "false");
    bossBtn.className = appState.treeBossGuardEnabled
      ? "btn-tactile px-2.5 py-1.5 rounded text-xs font-semibold bg-slate-800 text-white border border-slate-800"
      : "btn-tactile px-2.5 py-1.5 rounded text-xs font-medium bg-white text-slate-600 border border-slate-300 hover:bg-slate-100";
    bossBtn.textContent = appState.treeBossGuardEnabled
      ? (typeof t === "function" ? t("toolbar.bossGuard.on") : "🛡️ 词簇守门: 开")
      : (typeof t === "function" ? t("toolbar.bossGuard.off") : "🛡️ 词簇守门: 关");
    if (typeof t === "function") bossBtn.setAttribute("title", t("toolbar.bossGuard.tooltip"));
  }

  document.getElementById("count-unchecked-pill").textContent = totals.unchecked;
  document.getElementById("count-issues-pill").textContent = totals.fuzzy + totals.blind;

  const blindBtn = document.getElementById("btn-blind-meaning");
  if (blindBtn) blindBtn.setAttribute("aria-pressed", appState.blindMeaningMode ? "true" : "false");
  document.getElementById("label-blind-meaning").textContent = appState.blindMeaningMode
    ? (typeof t === "function" ? t("toolbar.blindMeaning.show") : "显示中文释义")
    : (typeof t === "function" ? t("toolbar.blindMeaning.hide") : "遮罩中文自测");

  const treeModeBtn = document.getElementById("btn-mode-tree");
  const focusModeBtn = document.getElementById("btn-mode-focus");
  if (treeModeBtn) {
    treeModeBtn.setAttribute("aria-pressed", appState.viewMode === "TREE" ? "true" : "false");
    treeModeBtn.className = appState.viewMode === "TREE"
      ? "btn-tactile px-3 py-1 rounded text-xs font-semibold bg-slate-800 text-white"
      : "btn-tactile px-3 py-1 rounded text-xs font-medium text-slate-600 hover:bg-slate-100";
  }
  if (focusModeBtn) {
    focusModeBtn.setAttribute("aria-pressed", appState.viewMode === "FOCUS" ? "true" : "false");
    focusModeBtn.className = appState.viewMode === "FOCUS"
      ? "btn-tactile px-3 py-1 rounded text-xs font-semibold bg-slate-800 text-white"
      : "btn-tactile px-3 py-1 rounded text-xs font-medium text-slate-600 hover:bg-slate-100";
  }
}

function renderTreeCardsView(filteredTrees) {
  const container = document.getElementById("view-tree-container");
  const loadMoreBox = document.getElementById("tree-load-more-box");

  const visibleTrees = filteredTrees.slice(0, appState.treePageLimit);
  const remainingCount = filteredTrees.length - visibleTrees.length;

  const safeLabel = typeof t === "function" ? t("status.safe") : "🔘 Safe";
  const hazyLabel = typeof t === "function" ? t("status.hazy") : "🟡 Hazy";
  const gapLabel  = typeof t === "function" ? t("status.gap")  : "🔴 Gap";
  const missLabel = typeof t === "function" ? t("status.miss") : "⚡ Miss";

  const tipSpeak    = escapeHtml(typeof t === "function" ? t("card.word.speakTooltip") : "播放真人词典发音");
  const tipScar     = escapeHtml(typeof t === "function" ? t("card.word.scarTooltip")  : "曾答错或看过提示（点击可清除）");
  const tipSafe     = escapeHtml(typeof t === "function" ? t("card.word.safeTooltip")  : "认识且用法清楚");
  const tipFuzzy    = escapeHtml(typeof t === "function" ? t("card.word.fuzzyTooltip") : "眼熟但拿不准");
  const tipBlind    = escapeHtml(typeof t === "function" ? t("card.word.blindTooltip") : "完全陌生");
  const tipTreeSafe = escapeHtml(typeof t === "function" ? t("card.treeSafe.tooltip")  : "整树标为 Safe（再点可撤销）");
  const tipAddBsk   = escapeHtml(typeof t === "function" ? t("card.addBasket.tooltip") : "加入今日实战篮");
  const lblAddBsk   = escapeHtml(typeof t === "function" ? t("card.addBasket.label")   : "+ 入篮");

  container.innerHTML = visibleTrees.map(tree => {
    const totalW = tree.words.length;
    let safeCnt = 0, fuzzyCnt = 0, blindCnt = 0;
    tree.words.forEach(w => {
      const s = getWordState(w.wordLower);
      if (s === 1) safeCnt++;
      else if (s === 2) fuzzyCnt++;
      else if (s === 3) blindCnt++;
    });

    const allSafe = safeCnt === totalW && totalW > 0;
    const cardStateCls = allSafe
      ? "tree-card-done"
      : blindCnt > 0
        ? "tree-card-blind"
        : fuzzyCnt > 0
          ? "tree-card-issue"
          : "tree-card-normal";

    const isCollapsed = appState.collapsedTreeIds.has(tree.treeId);

    const wordsToShow = tree.words.filter(w => {
      const st = getWordState(w.wordLower);
      if (appState.statusFilter === "UNCHECKED") return st === 0;
      if (appState.statusFilter === "ISSUES") return st === 2 || st === 3;
      if (appState.statusFilter === "SCARS") return appState.scarSet && appState.scarSet.has(w.wordLower);
      return true;
    });

    const rowsHtml = isCollapsed ? "" : `
      <div class="divide-y divide-slate-200/80 border-t border-slate-200 mt-3">
        ${wordsToShow.map(w => {
          const st = getWordState(w.wordLower);
          const showMeaning = !appState.blindMeaningMode || appState.revealedWordSet.has(w.wordLower);
          const badgeColor = w.badge === "纯TOEFL"
            ? "bg-purple-50 text-purple-800 border-purple-200"
            : w.badge === "CET6+"
              ? "bg-blue-50 text-blue-800 border-blue-200"
              : "bg-slate-100 text-slate-600 border-slate-200";

          const bSafe = st === 1 ? "bg-slate-700 text-white border-slate-700 font-semibold" : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100";
          const bFuzzy = st === 2 ? "bg-amber-500 text-white border-amber-600 font-semibold" : "bg-white text-amber-800 border-slate-300 hover:bg-amber-50";
          const bBlind = st === 3 ? "bg-red-600 text-white border-red-700 font-semibold" : "bg-white text-red-700 border-slate-300 hover:bg-red-50";

          return `
            <div data-word-row="${escapeHtml(w.wordLower)}" class="row-state-${st} py-2 px-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <button type="button" data-action="speak-word" data-word="${escapeHtml(w.word)}" aria-label="朗读 ${escapeHtml(w.word)}" class="text-slate-400 hover:text-slate-800 text-xs" title="${tipSpeak}">🔊</button>
                  <span class="text-sm font-bold text-slate-900">${escapeHtml(w.word)}</span>
                  ${w.phonetic ? `<span class="font-mono-tech text-[11px] text-slate-500">${escapeHtml(w.phonetic)}</span>` : ""}
                  <span class="font-mono-tech text-[10px] px-1.5 py-0.2 rounded border ${badgeColor}">${escapeHtml(w.badge)}</span>
                  ${(appState.scarSet && appState.scarSet.has(w.wordLower)) ? `<button type="button" data-action="clear-scar" data-word="${escapeHtml(w.wordLower)}" class="font-mono-tech text-[10px] px-1.5 py-0.2 rounded bg-orange-100 text-orange-800 border border-orange-300 hover:bg-orange-200" title="${tipScar}">${escapeHtml(missLabel)}</button>` : ""}
                </div>
                ${showMeaning ? `
                  <div data-action="peek-word" data-word="${escapeHtml(w.wordLower)}" class="text-slate-600 mt-0.5 leading-snug cursor-pointer">
                    ${escapeHtml(w.meaning)}
                  </div>
                ` : `
                  <button type="button" data-action="peek-word" data-word="${escapeHtml(w.wordLower)}" class="mt-0.5 text-[11px] font-mono-tech text-slate-400 hover:text-slate-700">
                    [点击翻看释义]
                  </button>
                `}
              </div>
              <div class="flex items-center gap-1 shrink-0 font-mono-tech">
                <button type="button" data-action="word-state" data-word="${escapeHtml(w.wordLower)}" data-state="1" aria-pressed="${st === 1 ? "true" : "false"}" class="btn-tactile px-2 py-1 rounded border text-[11px] ${bSafe}" title="${tipSafe}">${escapeHtml(safeLabel)}</button>
                <button type="button" data-action="word-state" data-word="${escapeHtml(w.wordLower)}" data-state="2" aria-pressed="${st === 2 ? "true" : "false"}" class="btn-tactile px-2 py-1 rounded border text-[11px] ${bFuzzy}" title="${tipFuzzy}">${escapeHtml(hazyLabel)}</button>
                <button type="button" data-action="word-state" data-word="${escapeHtml(w.wordLower)}" data-state="3" aria-pressed="${st === 3 ? "true" : "false"}" class="btn-tactile px-2 py-1 rounded border text-[11px] ${bBlind}" title="${tipBlind}">${escapeHtml(gapLabel)}</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    const wholeBtnText = allSafe
      ? (typeof t === "function" ? t("card.treeSafe.done") : "✓ 整树 Safe")
      : (typeof t === "function" ? t("card.treeSafe.todo", { count: totalW }) : `🔘 整树 Safe (${totalW})`);

    return `
      <article data-tree-card="${escapeHtml(tree.treeId)}" class="${cardStateCls} border rounded-lg p-3.5 shadow-sm flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-semibold">${escapeHtml(tree.sceneId)}</span>
              <span class="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700">${escapeHtml(tree.kindBadge)}</span>
              <span data-tree-safe-count class="font-mono-tech text-[11px] text-slate-500">Safe ${safeCnt}/${totalW}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                data-action="tree-safe"
                data-tree-id="${escapeHtml(tree.treeId)}"
                class="btn-tactile px-2.5 py-1 rounded text-xs font-semibold border ${allSafe ? "bg-emerald-700 text-white border-emerald-800" : "bg-slate-800 text-white border-slate-800 hover:bg-slate-700"}"
                title="${tipTreeSafe}"
              >
                ${escapeHtml(wholeBtnText)}
              </button>
              <button
                type="button"
                data-action="tree-basket"
                data-tree-id="${escapeHtml(tree.treeId)}"
                class="btn-tactile px-2 py-1 rounded text-xs font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                title="${tipAddBsk}"
              >
                ${lblAddBsk}
              </button>
              <button
                type="button"
                data-action="tree-collapse"
                data-tree-id="${escapeHtml(tree.treeId)}"
                class="btn-tactile px-2 py-1 rounded text-xs font-mono-tech bg-white border border-slate-300 text-slate-600 hover:bg-slate-100"
              >
                ${isCollapsed ? `展开(${wordsToShow.length})` : "收起"}
              </button>
            </div>
          </div>

          <h3 class="text-sm sm:text-base font-bold text-slate-900 mt-2">${escapeHtml(tree.title)}</h3>
          ${tree.subtitle ? `<p class="text-xs text-slate-600 mt-0.5">${escapeHtml(tree.subtitle)}</p>` : ""}
          ${tree.hook ? `<p class="text-[11px] font-mono-tech text-slate-500 mt-0.5">${escapeHtml(tree.hook)}</p>` : ""}
        </div>

        ${rowsHtml}
      </article>
    `;
  }).join("");

  if (remainingCount > 0) {
    loadMoreBox.classList.remove("hidden");
    document.getElementById("btn-load-more-trees").textContent =
      typeof t === "function" ? t("workspace.loadMore", { count: remainingCount }) : `展开更多词簇（剩余 ${remainingCount} 组）`;
  } else {
    loadMoreBox.classList.add("hidden");
  }
}

function renderFocusCardView() {
  const focusContainer = document.getElementById("view-focus-container");
  const queue = getFlatFocusQueue();
  if (queue.length === 0) {
    focusContainer.innerHTML = "";
    return;
  }
  syncFocusCursor();
  const { wordObj, tree } = queue[appState.focusQueueIndex];
  const isRevealed = appState.focusRevealed || !appState.blindMeaningMode;

  const focusSafe = escapeHtml(typeof t === "function" ? t("focus.btn.safe") : "[1] 🔘 Safe");
  const focusHazy = escapeHtml(typeof t === "function" ? t("focus.btn.hazy") : "[2] 🟡 Hazy");
  const focusGap  = escapeHtml(typeof t === "function" ? t("focus.btn.gap")  : "[3] 🔴 Gap");

  focusContainer.innerHTML = `
    <div class="bg-white border border-slate-300 rounded-xl p-6 sm:p-8 shadow-sm">
      <div class="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 text-xs font-mono-tech text-slate-500 flex-wrap">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-semibold">${escapeHtml(tree.sceneId)}</span>
          <span>${escapeHtml(tree.kindBadge)} · ${escapeHtml(tree.title)}</span>
        </div>
        <span>单卡进度 ${appState.focusQueueIndex + 1} / ${queue.length}</span>
      </div>

      <div data-action="focus-reveal" class="cursor-pointer py-8 text-center select-none">
        <div class="flex items-center justify-center gap-2.5">
          <button type="button" data-action="speak-word" data-word="${escapeHtml(wordObj.word)}" aria-label="朗读 ${escapeHtml(wordObj.word)}" class="text-slate-500 hover:text-slate-900 text-lg" title="播放单词发音">🔊</button>
          <span class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">${escapeHtml(wordObj.word)}</span>
          <span class="font-mono-tech text-xs px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700">${escapeHtml(wordObj.badge)}</span>
        </div>
        ${wordObj.phonetic ? `<div class="font-mono-tech text-sm text-slate-500 mt-2">${escapeHtml(wordObj.phonetic)}</div>` : ""}

        ${isRevealed ? `
          <div class="mt-6 text-left bg-slate-50 border border-slate-300 rounded-lg p-4 space-y-2 max-w-xl mx-auto">
            <div class="text-sm font-semibold text-slate-900">${escapeHtml(wordObj.meaning)}</div>
            <div class="text-xs text-slate-600 pt-2 border-t border-slate-200">
              所属词簇：<strong>${escapeHtml(tree.title)}</strong>
              ${tree.subtitle ? `<br/>${escapeHtml(tree.subtitle)}` : ""}
            </div>
          </div>
        ` : `
          <div class="mt-6 max-w-md mx-auto py-4 px-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs font-mono-tech text-slate-500">
            [点击卡片 或 按 Space 翻看释义]
          </div>
        `}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-4 border-t border-slate-200 font-mono-tech">
        <button type="button" data-action="focus-state" data-word="${escapeHtml(wordObj.wordLower)}" data-state="1" class="btn-tactile py-3 px-4 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-semibold">
          ${focusSafe}
        </button>
        <button type="button" data-action="focus-state" data-word="${escapeHtml(wordObj.wordLower)}" data-state="2" class="btn-tactile py-3 px-4 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-semibold">
          ${focusHazy}
        </button>
        <button type="button" data-action="focus-state" data-word="${escapeHtml(wordObj.wordLower)}" data-state="3" class="btn-tactile py-3 px-4 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-900 text-xs sm:text-sm font-semibold">
          ${focusGap}
        </button>
      </div>

      <div class="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-xs font-mono-tech text-slate-500">
        <button type="button" onclick="stepFocusQueue(-1, false)" class="btn-tactile px-3 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700">← 上一词</button>
        <span>快捷键：Space 翻牌 · 1/2/3 标记 · ←/→ 切换</span>
        <button type="button" onclick="stepFocusQueue(1, false)" class="btn-tactile px-3 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700">下一词 →</button>
      </div>
    </div>
  `;
}

function renderEngineeringDock(telemetry) {
  const sortedWords = appState.compiled ? appState.compiled.sortedWords : [];
  const saveKey = encodeDeckSaveKey(appState.activeDeckId, sortedWords, appState.ledger);
  const byteLen = Math.ceil(sortedWords.length / 4);

  const saveInput = document.getElementById("save-key-input");
  if (document.activeElement !== saveInput) {
    saveInput.value = saveKey;
  }
  const sharedCount = Object.keys(appState.ledger).length;
  document.getElementById("save-key-meta").textContent =
    `跨词库已盘点: ${sharedCount} 词 ｜ 编码长度: ${byteLen + 1} Bytes (${saveKey.length} chars)`;

  document.getElementById("export-markdown-box").value = buildFullDiagnosticMarkdown(telemetry, saveKey);

  ["save", "export", "mahavivo"].forEach(tab => {
    const btn = document.getElementById(`dock-tab-${tab}`);
    const panel = document.getElementById(`dock-panel-${tab}`);
    const active = appState.activeDockTab === tab;
    if (btn) {
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.className = active
        ? "btn-tactile px-3 py-1.5 rounded text-xs font-semibold border bg-slate-800 text-white border-slate-800"
        : "btn-tactile px-3 py-1.5 rounded text-xs font-medium border bg-white text-slate-700 border-slate-300 hover:bg-slate-100";
    }
    if (panel) panel.classList.toggle("hidden", !active);
  });
}

function renderAll() {
  const telemetry = computeTelemetry();
  renderHeaderAndScenes(telemetry);
  renderDrawersAndToolbar(telemetry);

  const filteredTrees = getFilteredTrees();
  const activeSceneMeta = (window.SCENE_CHAPTERS_META || []).find(s => s.id === appState.activeSceneId);
  const sceneText = activeSceneMeta
    ? `${activeSceneMeta.title}（${activeSceneMeta.subtitle}）`
    : "全部 12 个场景章节";

  const wordCountInFiltered = filteredTrees.reduce((acc, tr) => acc + tr.words.length, 0);
  document.getElementById("filter-summary-line").textContent =
    `${sceneText} · 共 ${filteredTrees.length} 组词簇（${wordCountInFiltered} 词）`;

  const treeBox = document.getElementById("view-tree-wrapper");
  const focusBox = document.getElementById("view-focus-container");
  const emptyBox = document.getElementById("empty-state-box");

  if (filteredTrees.length === 0) {
    treeBox.classList.add("hidden");
    focusBox.classList.add("hidden");
    emptyBox.classList.remove("hidden");
  } else {
    emptyBox.classList.add("hidden");
    if (appState.viewMode === "TREE") {
      focusBox.classList.add("hidden");
      treeBox.classList.remove("hidden");
      renderTreeCardsView(filteredTrees);
    } else {
      treeBox.classList.add("hidden");
      focusBox.classList.remove("hidden");
      renderFocusCardView();
    }
  }

  renderEngineeringDock(telemetry);
}

/* ============================================================================
   6. EVENT HANDLERS & DELEGATED LISTENERS
   ============================================================================ */

function resolveIsDarkTheme(mode) {
  if (mode === "dark") return true;
  if (mode === "light") return false;
  try {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  } catch (_) {
    return false;
  }
}

function applyEffectiveTheme(mode) {
  const isDark = resolveIsDarkTheme(mode);
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.classList.toggle("dark", isDark);
    if (document.documentElement.style) {
      document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    }
  }
}

function handleThemeModeChange(event) {
  const val = event && event.target ? event.target.value : "system";
  if (!["light", "dark", "system"].includes(val)) return;
  appState.themeMode = val;
  try {
    localStorage.setItem(STORAGE_THEME_KEY, val);
  } catch (_) {}
  applyEffectiveTheme(val);
  if (typeof playSynthSfx === "function") playSynthSfx("click");
  const labelMap = {
    light: typeof t === "function" ? t("header.theme.light") : "明亮",
    dark: typeof t === "function" ? t("header.theme.dark") : "黑暗",
    system: typeof t === "function" ? t("header.theme.system") : "系统"
  };
  showToast(`🌓 色调已切为：${labelMap[val]}`);
  renderAll();
}

function handleDeckSelectChange(event) {
  appState.activeDeckId = event.target.value;
  appState.deltaOnly = false;
  saveSharedLedger();
  recompileActiveDeck();
  renderAll();
}

function toggleDeltaOnly() {
  appState.deltaOnly = !appState.deltaOnly;
  recompileActiveDeck();
  renderAll();
}

function setActiveScene(sceneId) {
  appState.activeSceneId = sceneId;
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  syncFocusCursor();
  renderAll();
}

function setStatusFilter(st) {
  appState.statusFilter = st;
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  syncFocusCursor();
  renderAll();
}

function setTreeKindFilter(kind) {
  appState.treeKindFilter = kind;
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  syncFocusCursor();
  renderAll();
}

function resetFilters() {
  appState.statusFilter = "ALL";
  appState.treeKindFilter = "ALL";
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  renderAll();
}

function setViewMode(mode) {
  appState.viewMode = mode;
  syncFocusCursor();
  renderAll();
}

function toggleBlindMeaningMode() {
  appState.blindMeaningMode = !appState.blindMeaningMode;
  appState.revealedWordSet.clear();
  renderAll();
}

function toggleWordPeek(wordLower) {
  if (!appState.blindMeaningMode) return;
  if (appState.revealedWordSet.has(wordLower)) appState.revealedWordSet.delete(wordLower);
  else appState.revealedWordSet.add(wordLower);
  renderAll();
}

function toggleTreeCollapse(treeId) {
  if (appState.collapsedTreeIds.has(treeId)) appState.collapsedTreeIds.delete(treeId);
  else appState.collapsedTreeIds.add(treeId);
  renderAll();
}

function loadMoreTrees() {
  const step = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  appState.treePageLimit += step;
  renderAll();
}

function toggleBasketDrawer() {
  appState.basketDrawerOpen = !appState.basketDrawerOpen;
  renderAll();
}

function toggleAffixDrawer() {
  appState.affixDrawerOpen = !appState.affixDrawerOpen;
  renderAll();
}

function copyBasketPrompt() {
  const gMin = typeof getRule === "function" ? getRule("basket.gateMin", 12) : 12;
  const gMax = Math.max(gMin, typeof getRule === "function" ? getRule("basket.gateMax", 15) : 15);
  const chatTag = typeof getRule === "function" ? getRule("chat.promptShorthand", "@gmw") : "@gmw";
  copyTextSafe(buildBasketChatPrompt(), `📋 已复制 ${gMin}–${gMax} 词 ${chatTag} 陪聊口令`);
}

function toggleFocusReveal() {
  appState.focusRevealed = !appState.focusRevealed;
  renderAll();
}

function stepFocusQueue(delta, skipRender = false) {
  const q = getFlatFocusQueue();
  if (q.length === 0) return;
  appState.focusQueueIndex = (appState.focusQueueIndex + delta + q.length) % q.length;
  appState.focusRevealed = false;
  if (!skipRender) renderAll();
}

function setActiveDockTab(tab) {
  appState.activeDockTab = tab;
  renderAll();
}

function scrollToMahavivoDock() {
  appState.activeDockTab = "mahavivo";
  renderAll();
  document.getElementById("engineering-dock").scrollIntoView({ behavior: "smooth" });
}

function copySaveKey() {
  const sortedWords = appState.compiled ? appState.compiled.sortedWords : [];
  const key = encodeDeckSaveKey(appState.activeDeckId, sortedWords, appState.ledger);
  copyTextSafe(key, "🔑 存档码已复制");
}

function importSaveKeyFromInput() {
  const raw = document.getElementById("save-key-input").value;
  try {
    const { deckId, count, states } = decodeDeckSaveKey(raw);
    if (MAHAVIVO_SOURCES[deckId] && deckId !== appState.activeDeckId) {
      appState.activeDeckId = deckId;
      appState.deltaOnly = false;
      recompileActiveDeck();
    }
    const words = appState.compiled ? appState.compiled.sortedWords : [];
    if (words.length !== count) {
      throw new Error(`存档码包含 ${count} 词，而当前词库为 ${words.length} 词（请先切换或同步对应词表）`);
    }
    for (let i = 0; i < count; i++) {
      const wKey = words[i].wordLower;
      if (states[i] === 0) delete appState.ledger[wKey];
      else appState.ledger[wKey] = states[i];
    }
    saveSharedLedger();
    renderAll();
    showToast("✅ 存档码已恢复");
  } catch (err) {
    showToast(`❌ 导入失败：${err.message}`, "error");
  }
}

function handleResetProgressClick() {
  const btn = document.getElementById("btn-reset-progress");
  const idleLabel = typeof t === "function" ? t("dock.save.resetBtn") : "重置当前词包";
  const confirmLabel = typeof t === "function" ? t("dock.save.resetConfirmBtn") : "确认清空当前词包？再点一次";
  if (!appState.resetConfirmArmed) {
    appState.resetConfirmArmed = true;
    btn.textContent = confirmLabel;
    btn.className = "btn-tactile px-3.5 py-2 rounded text-xs font-semibold bg-red-600 text-white border border-red-700 whitespace-nowrap";
    clearTimeout(appState.resetTimerId);
    appState.resetTimerId = setTimeout(() => {
      appState.resetConfirmArmed = false;
      btn.textContent = idleLabel;
      btn.className = "btn-tactile px-3.5 py-2 rounded text-xs font-medium bg-white border border-red-300 text-red-700 hover:bg-red-50 whitespace-nowrap";
    }, 3000);
    return;
  }
  clearTimeout(appState.resetTimerId);
  appState.resetConfirmArmed = false;
  btn.textContent = idleLabel;
  btn.className = "btn-tactile px-3.5 py-2 rounded text-xs font-medium bg-white border border-red-300 text-red-700 hover:bg-red-50 whitespace-nowrap";

  (appState.compiled?.sortedWords || []).forEach(w => {
    delete appState.ledger[w.wordLower];
  });
  saveSharedLedger();
  renderAll();
  showToast("当前词包进度已清空");
}

function copyDiagnosticPayload() {
  const telemetry = computeTelemetry();
  const saveKey = encodeDeckSaveKey(appState.activeDeckId, appState.compiled?.sortedWords || [], appState.ledger);
  copyTextSafe(buildFullDiagnosticMarkdown(telemetry, saveKey), "📋 Markdown 汇总已复制");
}

function downloadDiagnosticMarkdown() {
  const telemetry = computeTelemetry();
  const saveKey = encodeDeckSaveKey(appState.activeDeckId, appState.compiled?.sortedWords || [], appState.ledger);
  const md = buildFullDiagnosticMarkdown(telemetry, saveKey);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `triage_${appState.activeDeckId}_report.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("💾 Markdown 文件已下载");
}

async function handleMahavivoFilesUpload(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  let importedSummary = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    if (f.size > MAX_UPLOAD_BYTES) {
      showToast(`❌ 文件「${f.name}」超过 10 MB 上限，已跳过`, "error");
      continue;
    }
    const buf = await f.arrayBuffer();
    const text = decodeSmartArrayBuffer(buf);
    const fname = f.name.toLowerCase();

    let targetKey = appState.activeDeckId;
    if (fname.includes("delete") || fname.includes("pure")) targetKey = "toefl_pure";
    else if (fname.includes("cet6") || fname.includes("cet-6")) targetKey = "cet6";
    else if (fname.includes("cet4") || fname.includes("cet-4")) targetKey = "cet4";
    else if (fname.includes("toefl")) targetKey = "toefl";

    const levelLabel = targetKey === "toefl_pure" ? "TOEFL_PURE" : targetKey.toUpperCase();
    const parsed = parseMahavivoText(text, levelLabel);
    if (parsed.length > 0) {
      appState.rawDecks[targetKey] = parsed;
      await idbSetText(targetKey, text);
      appState.activeDeckId = targetKey;
      importedSummary.push(`${targetKey.toUpperCase()}(${parsed.length}词)`);
    }
  }

  event.target.value = "";
  if (importedSummary.length > 0) {
    appState.sourceMode = "local_upload";
    rebuildTierLookupSets();
    recompileActiveDeck();
    saveSharedLedger();
    renderAll();
    showToast(`📂 已导入词表：${importedSummary.join("、")}`);
  } else if (files.every(f => f.size <= MAX_UPLOAD_BYTES)) {
    showToast("❌ 未从所选文件中识别出有效英文词条", "error");
  }
}

// Unified workspace event delegation (handles o'clock & apostrophe stems safely!)
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const actionEl = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
    if (!actionEl) return;
    const action = actionEl.getAttribute("data-action");

    if (action === "speak-word") {
      speakEnglishWord(actionEl.getAttribute("data-word") || "", e);
    } else if (action === "word-state") {
      setSingleWordState(
        actionEl.getAttribute("data-word") || "",
        parseInt(actionEl.getAttribute("data-state") || "1", 10),
        false
      );
    } else if (action === "focus-state") {
      setSingleWordState(
        actionEl.getAttribute("data-word") || "",
        parseInt(actionEl.getAttribute("data-state") || "1", 10),
        true
      );
    } else if (action === "clear-scar") {
      clearSingleWordScar(actionEl.getAttribute("data-word") || "", e);
    } else if (action === "peek-word") {
      toggleWordPeek(actionEl.getAttribute("data-word") || "");
    } else if (action === "tree-safe") {
      toggleWholeTreeSafe(actionEl.getAttribute("data-tree-id") || "");
    } else if (action === "tree-basket") {
      addTreeIssuesToBasket(actionEl.getAttribute("data-tree-id") || "");
    } else if (action === "tree-collapse") {
      toggleTreeCollapse(actionEl.getAttribute("data-tree-id") || "");
    } else if (action === "basket-remove") {
      removeWordFromBasket(actionEl.getAttribute("data-word") || "");
    } else if (action === "select-scene") {
      setActiveScene(actionEl.getAttribute("data-scene-id") || "Ch01");
    } else if (action === "focus-reveal") {
      // Ignore clicks directly on the speaker button inside focus-reveal
      if (e.target && e.target.closest && e.target.closest("[data-action='speak-word']")) return;
      toggleFocusReveal();
    }
  });
}

window.addEventListener("keydown", (e) => {
  if (typeof gkState !== "undefined" && gkState.open) return;
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.metaKey || e.ctrlKey || e.altKey) return;
  if (appState.viewMode !== "FOCUS") return;

  const q = getFlatFocusQueue();
  if (q.length === 0) return;
  const curWord = q[appState.focusQueueIndex]?.wordObj;
  if (!curWord) return;

  if (e.code === "Space") {
    e.preventDefault();
    toggleFocusReveal();
  } else if (e.key === "1") {
    e.preventDefault();
    setSingleWordState(curWord.wordLower, 1, true);
  } else if (e.key === "2") {
    e.preventDefault();
    setSingleWordState(curWord.wordLower, 2, true);
  } else if (e.key === "3") {
    e.preventDefault();
    setSingleWordState(curWord.wordLower, 3, true);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    stepFocusQueue(-1, false);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    stepFocusQueue(1, false);
  }
});

window.addEventListener("DOMContentLoaded", () => {
  loadSharedLedger();
  try {
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onSchemeChange = () => {
        if (appState.themeMode === "system") applyEffectiveTheme("system");
      };
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", onSchemeChange);
      else if (typeof mq.addListener === "function") mq.addListener(onSchemeChange);
    }
  } catch (_) {}
  if (typeof applyDeclarativeCopy === "function") applyDeclarativeCopy();
  initSeedDecks();
  renderAll();
  if (!window.PREBAKED_MASTER_WORDS) { syncAllMahavivoWordlists(false); }
});
