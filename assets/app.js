/* ============================================================================
   Redesigned-Couscous V4.6 · Application Controller
   ============================================================================ */

const STORAGE_LEDGER_KEY      = "cet4_triage_v2_shared_ledger";
const STORAGE_OBS_KEY         = "cet4_triage_v4_obs_ledger";
const STORAGE_CHAOS_STATS_KEY = "cet4_triage_v4_chaos_stats";
const STORAGE_BASKET_KEY      = "cet4_triage_v2_daily_basket";
const STORAGE_DECK_PREF       = "cet4_triage_v2_active_deck";
const STORAGE_THEME_KEY       = "cet4_triage_v3_theme_mode";
const STORAGE_COLUMNS_KEY     = "cet4_triage_v4_columns";
const STORAGE_LEGACY_V01      = "cet4_cybernetic_triage_v01_savekey";

const IDB_NAME = "cet4_mahavivo_wordlists_cache_v2";
const IDB_STORE = "raw_files";
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 8000;

function getAppDecks() {
  if (typeof getConfiguredDecks === "function") return getConfiguredDecks();
  return Object.values(MAHAVIVO_SOURCES || {});
}

function getAppDeckMeta(deckId) {
  if (typeof getConfiguredDeckById === "function") {
    const found = getConfiguredDeckById(deckId);
    if (found) return found;
  }
  return (MAHAVIVO_SOURCES && MAHAVIVO_SOURCES[deckId]) || null;
}

function getAppScenes() {
  if (typeof getMergedScenesMeta === "function") return getMergedScenesMeta();
  return window.SCENE_CHAPTERS_META || [];
}

function getCurrentDayIndex() {
  return Math.max(0, Math.floor(Date.now() / 86400000) - 20454);
}

const appState = {
  themeMode: typeof getRule === "function" ? getRule("theme.defaultMode", "system") : "system",
  activeDeckId: typeof getRule === "function" ? getRule("deck.defaultId", "cet4") : "cet4",
  deltaOnly: false,
  sourceMode: "seed",
  rawDecks: { cet4: [], cet6: [], toefl: [], toefl_pure: [] },
  deckWordSets: {},
  tierLookupSets: { cet4Set: new Set(), cet6Set: new Set(), toeflPureSet: new Set() },
  compiled: null,
  ledger: {},
  obsLedger: {},           // Silent observation ledger: { [wordLower]: { d, s, m, v } }
  chaosStats: {},          // Silent FLTrust scenario ledger: { [scenarioId]: { shown, firstPass, retestPass, miss } }
  basketWordSourceMap: {}, // Transient wordLower -> scenarioId tag set on copyBasketPrompt
  basketWords: [],
  activeChaosId: null,     // Currently rolled background scenario id from config.js chaosDeck
  basketDrawerOpen: false, // Pinned state of Dynamic Island tray
  islandHovered: false,
  islandPulse: false,
  activeSceneId: typeof getRule === "function" ? getRule("scene.defaultId", "Ch01") : "Ch01",
  statusFilter: "ALL",     // "ALL" | "UNCHECKED" | "ISSUES" | "SCARS"
  treeKindFilter: "ALL",   // "ALL" | "ROOT_ONLY" | "NATIVE_ONLY"
  viewMode: "TREE",        // "TREE" | "FOCUS"
  columns: typeof getRule === "function" ? getRule("workspace.defaultColumns", 1) : 1,
  blindMeaningMode: false,
  revealedWordSet: new Set(),
  treePageLimit: typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48,
  focusQueueIndex: 0,
  focusRevealed: false,
  activeDockTab: "save",   // "save" | "export" | "mahavivo"
  resetConfirmArmed: false,
  resetTimerId: null,
  popover: { activeId: null, pinned: false },
  etymology: { activeTreeId: null, pinned: false },
  hoveredWordLower: null,
  hoveredWordRaw: null,
  expandedTouchWord: null
};

function recordWordObservation(wordLower, opts = {}) {
  if (!wordLower) return;
  const prev = (appState.obsLedger && appState.obsLedger[wordLower]) || { d: 0, s: 0, m: 0, v: 0 };
  const today = typeof opts.dayIndex === "number" ? opts.dayIndex : getCurrentDayIndex();
  let streak = prev.s || 0;
  let misses = prev.m || 0;
  let verified = prev.v ? 1 : 0;

  if (opts.passed === true) streak += 1;
  else if (opts.missed === true || opts.resetStreak === true) streak = 0;

  if (opts.missed === true) misses += 1;
  if (opts.verified === true) verified = 1;
  else if (opts.verified === false) verified = 0;

  appState.obsLedger[wordLower] = { d: today, s: streak, m: misses, v: verified };
}

function recordChaosScenarioOutcome(wordLower, outcome) {
  const scId = appState.basketWordSourceMap && appState.basketWordSourceMap[wordLower];
  if (!scId) return;
  if (!appState.chaosStats || typeof appState.chaosStats !== "object") appState.chaosStats = {};
  const prev = appState.chaosStats[scId] || { shown: 0, firstPass: 0, retestPass: 0, miss: 0 };
  prev.shown = (prev.shown || 0) + 1;
  if (outcome === "firstPass") prev.firstPass = (prev.firstPass || 0) + 1;
  else if (outcome === "retestPass") prev.retestPass = (prev.retestPass || 0) + 1;
  else prev.miss = (prev.miss || 0) + 1;
  appState.chaosStats[scId] = prev;
  delete appState.basketWordSourceMap[wordLower];
}

function appSpeakerSvg() {
  return `<svg class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4.5L5.8 7.5H3.2v5h2.6l3.7 3V4.5z"/><path d="M13.2 7.2a4.2 4.2 0 010 5.6"/><path d="M15.6 5a7.3 7.3 0 010 10"/></svg>`;
}

function appBoltSvg(cls = "w-2.5 h-2.5") {
  return `<svg class="${cls}" viewBox="0 0 12 12"><path d="M6.8 1L2.2 6.8h3.3L4.8 11l5-5.8H6.5L6.8 1z" fill="currentColor"/></svg>`;
}

function loadSharedLedger() {
  let map = {};
  try {
    const raw = localStorage.getItem(STORAGE_LEDGER_KEY);
    if (raw) map = JSON.parse(raw) || {};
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
  appState.obsLedger = {};
  appState.chaosStats = {};
  try {
    const rawObs = localStorage.getItem(STORAGE_OBS_KEY);
    if (rawObs) {
      const parsedObs = JSON.parse(rawObs);
      if (parsedObs && typeof parsedObs === "object" && !Array.isArray(parsedObs)) {
        appState.obsLedger = parsedObs;
      }
    }
    const rawChaos = localStorage.getItem(STORAGE_CHAOS_STATS_KEY);
    if (rawChaos) {
      const parsedChaos = JSON.parse(rawChaos);
      if (parsedChaos && typeof parsedChaos === "object" && !Array.isArray(parsedChaos)) {
        appState.chaosStats = parsedChaos;
      }
    }
  } catch (_) {}
  if (typeof loadGatekeeperPrefs === "function") loadGatekeeperPrefs();

  try {
    const savedBasket = localStorage.getItem(STORAGE_BASKET_KEY);
    if (savedBasket) {
      const arr = JSON.parse(savedBasket);
      if (Array.isArray(arr)) appState.basketWords = arr;
    }
    const decks = getAppDecks();
    const defaultDeck = typeof getRule === "function" ? getRule("deck.defaultId", decks[0]?.id || "cet4") : (decks[0]?.id || "cet4");
    const savedDeck = localStorage.getItem(STORAGE_DECK_PREF);
    if (savedDeck && getAppDeckMeta(savedDeck)) appState.activeDeckId = savedDeck;
    else if (getAppDeckMeta(defaultDeck)) appState.activeDeckId = defaultDeck;
    else if (decks[0]) appState.activeDeckId = decks[0].id;

    const defaultTheme = typeof getRule === "function" ? getRule("theme.defaultMode", "system") : "system";
    const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
    appState.themeMode = (savedTheme && ["light", "dark", "system"].includes(savedTheme)) ? savedTheme : defaultTheme;
    applyEffectiveTheme(appState.themeMode);

    const savedCols = parseInt(localStorage.getItem(STORAGE_COLUMNS_KEY) || "0", 10);
    if (savedCols === 1 || savedCols === 2) appState.columns = savedCols;
  } catch (_) {}
}

function saveSharedLedger() {
  try {
    localStorage.setItem(STORAGE_LEDGER_KEY, JSON.stringify(appState.ledger));
    localStorage.setItem(STORAGE_OBS_KEY, JSON.stringify(appState.obsLedger || {}));
    localStorage.setItem(STORAGE_CHAOS_STATS_KEY, JSON.stringify(appState.chaosStats || {}));
    localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(appState.basketWords));
    localStorage.setItem(STORAGE_DECK_PREF, appState.activeDeckId);
    localStorage.setItem(STORAGE_COLUMNS_KEY, String(appState.columns));
  } catch (_) {}
}

function openWordlistCacheDB() {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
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

function rebuildTierLookupSets() {
  const sets = {};
  const decks = getAppDecks();
  decks.forEach(d => {
    sets[d.id] = new Set((appState.rawDecks[d.id] || []).map(x => (x.wordLower || x.word || "").toLowerCase().trim()));
  });
  Object.keys(appState.rawDecks || {}).forEach(id => {
    if (!sets[id]) {
      sets[id] = new Set((appState.rawDecks[id] || []).map(x => (x.wordLower || x.word || "").toLowerCase().trim()));
    }
  });
  appState.deckWordSets = sets;
  appState.tierLookupSets.cet4Set = sets.cet4 || new Set();
  appState.tierLookupSets.cet6Set = sets.cet6 || new Set();
  appState.tierLookupSets.toeflPureSet = sets.toefl_pure || new Set();
}

function normalizeAndSortDeckWords(rawWords) {
  return (rawWords || []).map(item => ({
    word: item.word,
    wordLower: (item.wordLower || item.word || "").toLowerCase().trim()
  })).sort((a, b) => a.wordLower.localeCompare(b.wordLower));
}

function getCanonicalDeckSortedWords(deckId) {
  return normalizeAndSortDeckWords(appState.rawDecks[deckId] || []);
}

function getDeltaDeckRawWords(deckId) {
  const base = appState.rawDecks[deckId] || [];
  const meta = getAppDeckMeta(deckId);
  const excludes = (meta && Array.isArray(meta.deltaExclude)) ? meta.deltaExclude : [];
  if (excludes.length === 0) return base;
  const excludeSets = excludes.map(exId => {
    if (appState.deckWordSets && appState.deckWordSets[exId]) return appState.deckWordSets[exId];
    return new Set((appState.rawDecks[exId] || []).map(x => (x.wordLower || x.word || "").toLowerCase().trim()));
  });
  return base.filter(w => {
    const k = (w.wordLower || w.word || "").toLowerCase().trim();
    for (let i = 0; i < excludeSets.length; i++) {
      if (excludeSets[i].has(k)) return false;
    }
    return true;
  });
}

function getEffectiveDeckWords(deckId) {
  if (!appState.deltaOnly) return appState.rawDecks[deckId] || [];
  return getDeltaDeckRawWords(deckId);
}

function recompileActiveDeck() {
  const effectiveWords = getEffectiveDeckWords(appState.activeDeckId);
  appState.compiled = compileWordsToSceneHierarchy(effectiveWords, appState.tierLookupSets);
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  syncFocusCursor();
}

function initSeedDecks() {
  if (Array.isArray(window.PREBAKED_MASTER_WORDS) && window.PREBAKED_MASTER_WORDS.length > 0) {
    const decks = getAppDecks();
    const buckets = {};
    decks.forEach(d => { buckets[d.id] = []; });
    const arr = window.PREBAKED_MASTER_WORDS;
    for (let i = 0; i < arr.length; i++) {
      const row = arr[i];
      const w = row[0];
      const wLower = w.toLowerCase();
      const phon = row[1] || "";
      const mean = row[2] || "";
      const mask = row[3] || 1;
      for (let dIdx = 0; dIdx < decks.length; dIdx++) {
        const d = decks[dIdx];
        if (mask & d.bitMask) {
          buckets[d.id].push({ word: w, wordLower: wLower, phonetic: phon, meaning: mean, level: d.level });
        }
      }
    }
    decks.forEach(d => { appState.rawDecks[d.id] = buckets[d.id]; });
    appState.sourceMode = "mahavivo_live";
    rebuildTierLookupSets();
    recompileActiveDeck();
  }
}

async function fetchWithTimeout(url, timeoutMs) {
  if (typeof AbortController === "undefined") return fetch(url);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSingleMahavivoFile(deckKey, forceNetwork = false) {
  const meta = getAppDeckMeta(deckKey);
  if (!meta) return null;

  if (!forceNetwork) {
    const cached = await idbGetText(deckKey);
    if (cached && cached.length > 1000) return cached;
  }

  const urls = Array.isArray(meta.urls) ? meta.urls : [];
  for (let i = 0; i < urls.length; i++) {
    try {
      const res = await fetchWithTimeout(urls[i], FETCH_TIMEOUT_MS);
      if (res.ok) {
        const buf = await res.arrayBuffer();
        const text = decodeSmartArrayBuffer(buf);
        if (text && text.length > 1000) {
          await idbSetText(deckKey, text);
          return text;
        }
      }
    } catch (_) {}
  }
  return null;
}

async function syncAllMahavivoWordlists(forceNetwork = false) {
  appState.sourceMode = "loading";
  renderSourceBadge();

  const decks = getAppDecks();
  let loadedAny = false;
  const results = await Promise.all(decks.map(d => fetchSingleMahavivoFile(d.id, forceNetwork)));

  results.forEach((txt, idx) => {
    const deck = decks[idx];
    if (txt) {
      const parsed = parseMahavivoText(txt, deck.level);
      if (parsed.length > 50) {
        appState.rawDecks[deck.id] = parsed;
        loadedAny = true;
      }
    }
  });

  if (loadedAny) {
    appState.sourceMode = "mahavivo_live";
    rebuildTierLookupSets();
    recompileActiveDeck();
    renderAll();
    if (forceNetwork) showToast(`词表已更新（${appState.compiled.sortedWords.length} 词）`);
  } else {
    appState.sourceMode = (window.PREBAKED_MASTER_WORDS && window.PREBAKED_MASTER_WORDS.length > 0) ? "mahavivo_live" : "seed";
    renderSourceBadge();
    if (forceNetwork) showToast("拉取超时，仍使用当前词表", "error");
  }
}

/* ============================================================================
   STATE MUTATIONS & < 1MS FAST-PATH SINGLE-ROW PATCH
   ============================================================================ */

function getWordState(wordLower) {
  return appState.ledger[wordLower] || 0;
}

function pulseDynamicIsland() {
  appState.islandPulse = true;
  syncDynamicIslandLayout();
  setTimeout(() => {
    appState.islandPulse = false;
    const el = document.getElementById("dynamic-island");
    if (el) el.setAttribute("data-pulse", "false");
  }, 260);
}

function buildRestingIndicatorHtml(st) {
  const safeLabel = escapeHtml(typeof t === "function" ? t("status.safe") : "Safe");
  const hazyLabel = escapeHtml(typeof t === "function" ? t("status.hazy") : "Hazy");
  const gapLabel  = escapeHtml(typeof t === "function" ? t("status.gap")  : "Gap");
  if (st === 1) return `<span class="geo-dot geo-dot-safe"></span><span style="color: var(--text-mute);">${safeLabel}</span>`;
  if (st === 2) return `<span class="geo-dot geo-dot-hazy"></span><span class="text-amber-500 font-medium">${hazyLabel}</span>`;
  if (st === 3) return `<span class="geo-dot geo-dot-gap"></span><span class="text-rose-500 font-medium">${gapLabel}</span>`;
  return `<span class="geo-dot geo-dot-idle"></span>`;
}

function tryFastPatchSingleWordDom(wordLower, nextState) {
  if (typeof document === "undefined" || !document.querySelectorAll) return false;
  if (appState.viewMode !== "TREE" || appState.activeSceneId === "Ch00" || appState.statusFilter !== "ALL") return false;

  const rows = document.querySelectorAll("[data-word-row]");
  let matchedRow = null;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].getAttribute("data-word-row") === wordLower) {
      matchedRow = rows[i];
      break;
    }
  }
  if (!matchedRow) return false;

  appState.expandedTouchWord = null;
  matchedRow.setAttribute("data-row-expanded", "false");
  const wordTextEl = matchedRow.querySelector("[data-word-title]");
  if (wordTextEl) wordTextEl.style.opacity = nextState === 1 ? "0.56" : "1";

  const basketCueEl = matchedRow.querySelector("[data-basket-cue]");
  if (basketCueEl) {
    basketCueEl.classList.toggle("hidden", !appState.basketWords.includes(wordLower));
  }

  const restingEl = matchedRow.querySelector(".resting-indicator");
  if (restingEl) restingEl.innerHTML = buildRestingIndicatorHtml(nextState);

  const btns = matchedRow.querySelectorAll("[data-action='word-state']");
  for (let b = 0; b < btns.length; b++) {
    const btn = btns[b];
    const targetSt = parseInt(btn.getAttribute("data-state") || "0", 10);
    btn.setAttribute("aria-pressed", nextState === targetSt ? "true" : "false");
    let actAttr = "";
    if (nextState === targetSt) {
      actAttr = targetSt === 1 ? "safe" : targetSt === 2 ? "hazy" : "gap";
    }
    btn.setAttribute("data-active", actAttr);
  }

  const cardEl = matchedRow.closest ? matchedRow.closest("[data-tree-card]") : null;
  if (cardEl && appState.compiled) {
    const treeId = cardEl.getAttribute("data-tree-card");
    const tree = (appState.compiled.allTrees || []).find(tr => tr.treeId === treeId);
    if (tree) {
      let safeCnt = 0;
      tree.words.forEach(w => { if (getWordState(w.wordLower) === 1) safeCnt++; });
      const totalW = tree.words.length;
      const allSafe = safeCnt === totalW && totalW > 0;
      cardEl.classList.toggle("root-sheet-done", allSafe);

      const safeCounterEl = cardEl.querySelector("[data-tree-safe-count]");
      if (safeCounterEl) safeCounterEl.textContent = `${safeCnt}/${totalW}`;

      const wholeBtn = cardEl.querySelector("[data-action='tree-safe']");
      if (wholeBtn) {
        wholeBtn.setAttribute("data-selected", allSafe ? "true" : "false");
        const txtSpan = wholeBtn.querySelector("[data-tree-safe-text]");
        if (txtSpan) {
          txtSpan.textContent = allSafe
            ? (typeof t === "function" ? t("card.treeSafe.done") : "已标 Safe")
            : (typeof t === "function" ? t("card.treeSafe.todo") : "整组 Safe");
        }
      }
    }
  }

  const telemetry = computeTelemetry();
  renderHeaderAndScenes(telemetry);
  syncDynamicIslandLayout();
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
    // Manual triage is a self-report (v: 0) until verified by Gatekeeper / Tree Boss
    recordWordObservation(wordLower, {
      verified: false,
      resetStreak: next !== 1
    });
  }

  // Approved rule: Gap auto-adds to basket; Safe removes from basket
  if (next === 3 && !appState.basketWords.includes(wordLower)) {
    appState.basketWords.push(wordLower);
    pulseDynamicIsland();
  } else if (next === 1 && appState.basketWords.includes(wordLower)) {
    appState.basketWords = appState.basketWords.filter(k => k !== wordLower);
  }

  saveSharedLedger();
  if (typeof playSynthSfx === "function") playSynthSfx("click");

  if (fromFocus) {
    stepFocusQueue(1, true);
    renderAll();
    return;
  }

  appState.expandedTouchWord = null;
  if (!tryFastPatchSingleWordDom(wordLower, next)) {
    renderAll();
  }
}

function forceMarkWholeTreeSafe(treeId) {
  const tree = (appState.compiled?.allTrees || []).find(tr => tr.treeId === treeId);
  if (!tree) return;
  const treeKeys = new Set();
  tree.words.forEach(w => {
    appState.ledger[w.wordLower] = 1;
    recordWordObservation(w.wordLower, { verified: false });
    treeKeys.add(w.wordLower);
  });
  appState.basketWords = appState.basketWords.filter(k => !treeKeys.has(k));
  saveSharedLedger();
  showToast(`已标整组 ${tree.words.length} 词为 Safe`);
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

  const treeKeys = new Set();
  tree.words.forEach(w => {
    treeKeys.add(w.wordLower);
    if (allAlreadySafe) delete appState.ledger[w.wordLower];
    else {
      appState.ledger[w.wordLower] = 1;
      recordWordObservation(w.wordLower, { verified: false });
    }
  });
  if (!allAlreadySafe) {
    appState.basketWords = appState.basketWords.filter(k => !treeKeys.has(k));
  }

  saveSharedLedger();
  const rootName = tree.title.split("=")[0].trim();
  showToast(allAlreadySafe ? `已撤销 ${rootName} 的整组标记` : `已标整组 ${tree.words.length} 词为 Safe`);
  renderAll();
}

function computeSilentGravity(wordLower, state, todayIdx) {
  const obs = (appState.obsLedger && appState.obsLedger[wordLower]) || null;
  const ageDays = obs ? Math.max(0, todayIdx - (obs.d || 0)) : 3;
  const missCount = obs ? (obs.m || 0) : 0;
  const hasScar = appState.scarSet && appState.scarSet.has(wordLower) ? 1 : 0;

  // Same-day verified Hazy words rest in cooldown to prevent nagging repetition
  if (state === 2 && obs && obs.v === 1 && obs.d === todayIdx) return -1;

  if (state === 3) {
    return 100 + Math.min(30, ageDays) * 2 + missCount * 4 + hasScar * 20;
  }
  if (state === 2) {
    return 60 + Math.min(30, ageDays) * 2.5 + missCount * 3 + hasScar * 20;
  }
  return 0;
}

function drawSmartDailyBasket() {
  if (!appState.compiled) return;
  const TARGET_MIN = typeof getRule === "function" ? getRule("basket.gateMin", 12) : 12;
  const rawMax = typeof getRule === "function" ? getRule("basket.gateMax", 15) : 15;
  const TARGET_MAX = Math.max(TARGET_MIN, rawMax);
  const MAX_PER_TREE = typeof getRule === "function" ? getRule("basket.maxPerTree", 2) : 2;

  const scenes = getAppScenes();
  const fallbackScope = scenes.length > 0 ? scenes[0].id : "Ch01";
  const scopeScene = appState.activeSceneId === "Ch00" ? fallbackScope : appState.activeSceneId;
  const scopeTrees = scopeScene === "ALL"
    ? appState.compiled.allTrees
    : (appState.compiled.sceneTreesMap.get(scopeScene) || []);

  const chosen = appState.basketWords.slice();
  const chosenSet = new Set(chosen);
  const treeBatchCounts = new Map();
  let addedNow = 0;
  const todayIdx = getCurrentDayIndex();

  const tryAddWord = (wordLower, treeId, enforceCap) => {
    if (chosenSet.has(wordLower)) return false;
    const usedInTree = treeBatchCounts.get(treeId) || 0;
    if (enforceCap && usedInTree >= MAX_PER_TREE) return false;
    chosen.push(wordLower);
    chosenSet.add(wordLower);
    treeBatchCounts.set(treeId, usedInTree + 1);
    addedNow++;
    return true;
  };

  // Pass 0 & 1: Silent decay gravity picks overdue Gap/Hazy/Miss words with per-tree stratified cap first
  const reviewPools = [scopeTrees, appState.compiled.allTrees];
  for (let p = 0; p < reviewPools.length && addedNow < TARGET_MIN; p++) {
    const candidates = [];
    const poolTrees = reviewPools[p];
    for (let tIdx = 0; tIdx < poolTrees.length; tIdx++) {
      const tree = poolTrees[tIdx];
      const words = tree.words;
      for (let wIdx = 0; wIdx < words.length; wIdx++) {
        const w = words[wIdx];
        if (chosenSet.has(w.wordLower)) continue;
        const st = getWordState(w.wordLower);
        if (st !== 3 && st !== 2) continue;
        const score = computeSilentGravity(w.wordLower, st, todayIdx);
        if (score < 0) continue;
        candidates.push({ wordLower: w.wordLower, treeId: tree.treeId, score, order: tIdx * 1000 + wIdx });
      }
    }
    candidates.sort((a, b) => b.score - a.score || a.order - b.order);
    for (let i = 0; i < candidates.length && addedNow < TARGET_MIN; i++) {
      tryAddWord(candidates[i].wordLower, candidates[i].treeId, true);
    }
    for (let i = 0; i < candidates.length && addedNow < TARGET_MIN; i++) {
      tryAddWord(candidates[i].wordLower, candidates[i].treeId, false);
    }
  }

  // Pass 2: Stratified top-up from unseen words (maxPerTree per tree first, relaxed pass only if scene is tiny)
  const unseenPools = [scopeTrees, appState.compiled.allTrees];
  for (let p = 0; p < unseenPools.length && addedNow < TARGET_MIN; p++) {
    const poolTrees = unseenPools[p];
    for (let tIdx = 0; tIdx < poolTrees.length && addedNow < TARGET_MIN; tIdx++) {
      const tree = poolTrees[tIdx];
      const matches = tree.words.filter(w => !chosenSet.has(w.wordLower) && getWordState(w.wordLower) === 0);
      for (let m = 0; m < matches.length && addedNow < TARGET_MAX; m++) {
        if (!tryAddWord(matches[m].wordLower, tree.treeId, true)) break;
        if (addedNow >= TARGET_MIN) break;
      }
    }
    for (let tIdx = 0; tIdx < poolTrees.length && addedNow < TARGET_MIN; tIdx++) {
      const tree = poolTrees[tIdx];
      const matches = tree.words.filter(w => !chosenSet.has(w.wordLower) && getWordState(w.wordLower) === 0);
      for (let m = 0; m < matches.length && addedNow < TARGET_MAX; m++) {
        tryAddWord(matches[m].wordLower, tree.treeId, false);
        if (addedNow >= TARGET_MIN) break;
      }
    }
  }

  if (addedNow === 0) {
    showToast("没有可抽的未掌握词了");
    return;
  }

  appState.basketWords = chosen;
  if (!appState.activeChaosId) getActiveChaosScenario();
  pulseDynamicIsland();
  saveSharedLedger();
  showToast(`已抽 ${addedNow} 词进词筐`);
  renderAll();
}

function completeDailyBasketBatch() {
  if (appState.basketWords.length === 0) return;
  const count = appState.basketWords.length;
  appState.basketWords.forEach(wLower => {
    appState.ledger[wLower] = 1;
    recordWordObservation(wLower, { verified: false });
  });
  appState.basketWords = [];
  appState.basketDrawerOpen = false;
  appState.islandHovered = false;
  saveSharedLedger();
  showToast(`已将 ${count} 词标为 Safe`);
  renderAll();
}

function clearDailyBasket() {
  appState.basketWords = [];
  appState.basketDrawerOpen = false;
  appState.islandHovered = false;
  saveSharedLedger();
  renderAll();
}

function removeWordFromBasket(wordLower) {
  appState.basketWords = appState.basketWords.filter(w => w !== wordLower);
  if (appState.basketWords.length === 0) {
    appState.basketDrawerOpen = false;
    appState.islandHovered = false;
  }
  saveSharedLedger();
  renderAll();
}

/* ============================================================================
   TELEMETRY, FILTERS & EXPORT PAYLOADS
   ============================================================================ */

function computeTelemetry() {
  const words = appState.compiled ? appState.compiled.sortedWords : [];
  const totals = { total: words.length, unchecked: 0, safe: 0, fuzzy: 0, blind: 0, verified: 0 };
  const byScene = {};
  getAppScenes().forEach(sc => {
    byScene[sc.id] = { total: 0, unchecked: 0, safe: 0, fuzzy: 0, blind: 0, verified: 0 };
  });

  if (appState.compiled) {
    appState.compiled.allTrees.forEach(tree => {
      const scStat = byScene[tree.sceneId];
      tree.words.forEach(w => {
        const st = getWordState(w.wordLower);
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
  if (!appState.compiled || appState.activeSceneId === "Ch00") return [];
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

function getActiveChaosScenario() {
  const scenarios = typeof getChaosScenarios === "function" ? getChaosScenarios() : [{ id: "ceo", label: "霸总火葬场", vibe: "高张力中英混写爽剧", hook: "直接开演" }];
  if (!scenarios || scenarios.length === 0) return { id: "default", label: "随机剧本", vibe: "自由发挥", hook: "自然嵌入全部词" };
  let cur = scenarios.find(sc => sc.id === appState.activeChaosId);
  if (!cur) {
    cur = scenarios[Math.floor(Math.random() * scenarios.length)];
    appState.activeChaosId = cur.id;
  }
  return cur;
}

function rerollChaosScenario(silent = false) {
  const scenarios = typeof getChaosScenarios === "function" ? getChaosScenarios() : [];
  if (scenarios.length === 0) return null;
  const pool = scenarios.length > 1
    ? scenarios.filter(sc => sc.id !== appState.activeChaosId)
    : scenarios;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  appState.activeChaosId = picked.id;
  if (!silent) {
    if (typeof playSynthSfx === "function") playSynthSfx("click");
    showToast(`背景卡：🎲 ${picked.label}`);
  }
  syncDynamicIslandLayout();
  return picked;
}

function buildBasketChatPrompt() {
  if (!appState.compiled || appState.basketWords.length === 0) return "";

  const wordObjMap = new Map();
  appState.compiled.allTrees.forEach(tree => {
    tree.words.forEach(w => {
      if (!wordObjMap.has(w.wordLower)) wordObjMap.set(w.wordLower, w);
    });
  });

  const activeSceneMeta = getAppScenes().find(s => s.id === appState.activeSceneId);
  const sceneTheme = activeSceneMeta
    ? `${activeSceneMeta.title}（${activeSceneMeta.chat_context}）`
    : "跨场景综合语境";

  // Compact flat list prevents models from mimicking root-tree headers or writing stage scripts
  const flatLines = appState.basketWords.map(wLower => {
    const h = wordObjMap.get(wLower);
    if (!h) return `- **${wLower}**`;
    const shortMean = typeof compactMeaningText === "function" ? compactMeaningText(h.meaning) : h.meaning;
    return `- **${h.word}**（${shortMean}）`;
  }).join("\n");

  const scenario = getActiveChaosScenario();
  const deckMeta = getAppDeckMeta(appState.activeDeckId);
  const deckBadge = deckMeta ? deckMeta.shortBadge : appState.activeDeckId.toUpperCase();

  if (typeof renderChaosPrompt === "function") {
    return renderChaosPrompt(scenario, {
      sceneTheme,
      deckBadge,
      wordCount: appState.basketWords.length,
      wordLines: flatLines
    });
  }

  return `# 中英混写小说片段 · ${scenario.label}（${appState.basketWords.length} 词 · ${deckBadge}）\n\n${flatLines}`;
}

function buildFullDiagnosticMarkdown(telemetry, saveKey) {
  const { totals, byScene } = telemetry;
  const deckMeta = getAppDeckMeta(appState.activeDeckId);
  const deckBadge = deckMeta ? deckMeta.shortBadge : appState.activeDeckId.toUpperCase();

  const sceneLines = getAppScenes().map(sc => {
    const st = byScene[sc.id] || { verified: 0, total: 0, safe: 0, fuzzy: 0, blind: 0 };
    return `- **${sc.title}**：已看 ${st.verified}/${st.total}（Safe ${st.safe} · Hazy ${st.fuzzy} · Gap ${st.blind}）`;
  }).join("\n");

  const issueTrees = [];
  if (appState.compiled) {
    appState.compiled.allTrees.forEach(tree => {
      const hits = tree.words.filter(w => {
        const s = getWordState(w.wordLower);
        return s === 2 || s === 3;
      });
      if (hits.length > 0) {
        const items = hits.map(h => `${getWordState(h.wordLower) === 3 ? "[Gap]" : "[Hazy]"} ${h.word} (${h.meaning.slice(0, 22)})`).join("、");
        issueTrees.push(`- [${tree.sceneId}] **${tree.title.split(" = ")[0]}**：${items}`);
      }
    });
  }

  return [
    `# Redesigned-Couscous 词单记录`,
    `- 词库：${deckBadge}${appState.deltaOnly ? "（仅新增词）" : ""}`,
    `- 进度：已看 ${totals.verified} / ${totals.total}（Safe ${totals.safe} · Hazy ${totals.fuzzy} · Gap ${totals.blind}）`,
    `- 存档码：\`${saveKey}\``,
    ``,
    `## 章节进度`,
    sceneLines,
    ``,
    `## Hazy / Gap 汇总（${issueTrees.length} 组）`,
    issueTrees.length > 0 ? issueTrees.slice(0, 80).join("\n") : "- 暂无 Hazy 或 Gap 词条",
    issueTrees.length > 80 ? `\n- 其余 ${issueTrees.length - 80} 组略` : ""
  ].join("\n");
}

/* ============================================================================
   UI RENDERING & HOVER-PIN POPOVER CONTROLLER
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

  if (container.children && container.children.length >= 2) {
    try { container.firstElementChild.remove(); } catch (_) {}
  }

  const toast = document.createElement("div");
  const borderCol = variant === "error" ? "rgba(244, 63, 94, 0.55)" : "var(--island-border)";
  toast.className = "pointer-events-auto px-3.5 py-2 rounded-full border shadow-lg text-xs font-medium transition-opacity duration-200";
  toast.style.background = "var(--island-bg)";
  toast.style.color = "var(--island-text)";
  toast.style.borderColor = borderCol;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => { try { toast.remove(); } catch (_) {} }, 200);
  }, 2000);
}

function copyTextSafe(text, successMsg) {
  const fallback = document.getElementById("clipboard-fallback");
  if (fallback) {
    fallback.value = text;
    fallback.select();
    fallback.setSelectionRange(0, text.length);
  }

  let copied = false;
  try { copied = document.execCommand("copy"); } catch (_) {}

  if (!copied && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMsg))
      .catch(() => showToast("复制受限，请手动复制", "error"));
    return;
  }
  showToast(copied ? successMsg : "复制受限，请手动复制", copied ? "neutral" : "error");
}

const POP_IDS = ["deck", "chapter", "filter", "sync", "guide"];
const popTimers = { open: null, close: null };

function clampFloatingPanelToViewport(panel) {
  if (!panel || typeof window === "undefined" || !panel.getBoundingClientRect) return;
  if ((window.innerWidth || 1024) < 640) {
    panel.style.marginLeft = "";
    return;
  }
  panel.style.marginLeft = "0px";
  const rect = panel.getBoundingClientRect();
  const vw = window.innerWidth || 1024;
  if (rect.right > vw - 12) {
    panel.style.marginLeft = `${Math.round((vw - 12) - rect.right)}px`;
  } else if (rect.left < 12) {
    panel.style.marginLeft = `${Math.round(12 - rect.left)}px`;
  }
}

function syncPopoverDom() {
  if (typeof document === "undefined") return;
  const pinTxt = typeof t === "function" ? t("popover.pin") : "固定";
  const pinnedTxt = typeof t === "function" ? t("popover.pinned") : "已固定";

  POP_IDS.forEach(id => {
    const btn = document.getElementById(`btn-pop-${id}`);
    const panel = document.getElementById(`panel-pop-${id}`);
    const pinIcon = document.getElementById(`pin-icon-${id}`);
    const badge = document.getElementById(`pin-badge-${id}`);
    const isOpen = appState.popover.activeId === id;
    const isPinned = isOpen && appState.popover.pinned;

    if (btn) {
      btn.setAttribute("data-open", isOpen ? "true" : "false");
      btn.setAttribute("data-pinned", isPinned ? "true" : "false");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }
    if (panel) {
      panel.setAttribute("data-visible", isOpen ? "true" : "false");
      if (isOpen) clampFloatingPanelToViewport(panel);
      else panel.style.marginLeft = "";
    }
    if (pinIcon) pinIcon.classList.toggle("hidden", !isPinned);
    if (badge) badge.textContent = isPinned ? pinnedTxt : pinTxt;
  });
}

function setupHoverPinPopovers() {
  if (typeof document === "undefined" || !document.getElementById) return;
  POP_IDS.forEach(id => {
    const wrap = document.getElementById(`wrap-pop-${id}`);
    const btn = document.getElementById(`btn-pop-${id}`);
    if (!wrap || !btn || !wrap.addEventListener) return;

    wrap.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      clearTimeout(popTimers.close);
      if (appState.popover.pinned && appState.popover.activeId && appState.popover.activeId !== id) return;
      clearTimeout(popTimers.open);
      popTimers.open = setTimeout(() => {
        if (!appState.popover.pinned) {
          appState.popover.activeId = id;
          syncPopoverDom();
        }
      }, 90);
    });

    wrap.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      clearTimeout(popTimers.open);
      if (appState.popover.pinned && appState.popover.activeId === id) return;
      clearTimeout(popTimers.close);
      popTimers.close = setTimeout(() => {
        if (!appState.popover.pinned && appState.popover.activeId === id) {
          appState.popover.activeId = null;
          syncPopoverDom();
        }
      }, 210);
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      clearTimeout(popTimers.open);
      clearTimeout(popTimers.close);
      if (appState.popover.activeId === id && appState.popover.pinned) {
        appState.popover.activeId = null;
        appState.popover.pinned = false;
      } else {
        appState.popover.activeId = id;
        appState.popover.pinned = true;
      }
      if (typeof playSynthSfx === "function") playSynthSfx("click");
      syncPopoverDom();
    });
  });

  if (document.querySelectorAll) {
    const pinBtns = document.querySelectorAll("[data-pin-toggle]");
    for (let i = 0; i < pinBtns.length; i++) {
      pinBtns[i].addEventListener("click", (e) => {
        e.stopPropagation();
        const id = pinBtns[i].getAttribute("data-pin-toggle");
        if (appState.popover.activeId === id) {
          appState.popover.pinned = !appState.popover.pinned;
          if (typeof playSynthSfx === "function") playSynthSfx("click");
          syncPopoverDom();
        }
      });
    }
  }
}

let islandLeaveTimer = null;
function setupDynamicIslandEvents() {
  if (typeof document === "undefined" || !document.getElementById) return;
  const wrap = document.getElementById("island-wrap");
  const bar = document.getElementById("island-bar");
  const pinBtn = document.getElementById("btn-island-pin-toggle");

  if (wrap && wrap.addEventListener) {
    wrap.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      clearTimeout(islandLeaveTimer);
      if (!(typeof gkState !== "undefined" && gkState.open) && appState.basketWords.length > 0 && !appState.basketDrawerOpen) {
        appState.islandHovered = true;
        syncDynamicIslandLayout();
      }
    });

    wrap.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      clearTimeout(islandLeaveTimer);
      islandLeaveTimer = setTimeout(() => {
        if (!(typeof gkState !== "undefined" && gkState.open) && !appState.basketDrawerOpen && appState.islandHovered) {
          appState.islandHovered = false;
          syncDynamicIslandLayout();
        }
      }, 210);
    });
  }

  if (bar && bar.addEventListener) {
    bar.addEventListener("click", (e) => {
      if (e.target && e.target.closest && e.target.closest("button")) return;
      if (appState.basketWords.length === 0) {
        drawSmartDailyBasket();
        return;
      }
      appState.basketDrawerOpen = !appState.basketDrawerOpen;
      if (!appState.basketDrawerOpen) appState.islandHovered = false;
      if (typeof playSynthSfx === "function") playSynthSfx("click");
      syncDynamicIslandLayout();
    });
  }

  if (pinBtn && pinBtn.addEventListener) {
    pinBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      appState.basketDrawerOpen = !appState.basketDrawerOpen;
      if (!appState.basketDrawerOpen) appState.islandHovered = false;
      if (typeof playSynthSfx === "function") playSynthSfx("click");
      syncDynamicIslandLayout();
    });
  }
}

function syncDynamicIslandLayout() {
  const island = document.getElementById("dynamic-island");
  const bar = document.getElementById("island-bar");
  const tray = document.getElementById("daily-basket-drawer");
  const gkModal = document.getElementById("gatekeeper-modal");
  const dot = document.getElementById("island-dot");
  const countBadge = document.getElementById("basket-count-badge");
  const preview = document.getElementById("island-preview-words");
  const btnDraw = document.getElementById("btn-island-draw");
  const btnVerify = document.getElementById("btn-island-verify");
  const pinBtn = document.getElementById("btn-island-pin-toggle");
  const chipsBox = document.getElementById("basket-word-chips");
  const promptArea = document.getElementById("basket-prompt-textarea");

  if (!island || !bar || !tray) return;

  if (typeof gkState !== "undefined" && gkState.open) {
    if (gkModal) gkModal.classList.remove("hidden");
    bar.classList.add("hidden");
    tray.classList.add("hidden");
    island.style.width = "min(548px, calc(100vw - 20px))";
    island.setAttribute("data-pinned", "true");
    return;
  }

  if (gkModal) gkModal.classList.add("hidden");
  bar.classList.remove("hidden");

  const count = appState.basketWords.length;
  const showTray = count > 0 && (appState.islandHovered || appState.basketDrawerOpen);

  island.setAttribute("data-pulse", appState.islandPulse ? "true" : "false");
  island.setAttribute("data-pinned", appState.basketDrawerOpen ? "true" : "false");

  const gMin = typeof getRule === "function" ? getRule("basket.gateMin", 12) : 12;

  if (count === 0) {
    appState.basketDrawerOpen = false;
    appState.islandHovered = false;
    island.style.width = "248px";
    tray.classList.add("hidden");
    if (dot) dot.style.background = "#64748b";
    if (countBadge) countBadge.textContent = typeof t === "function" ? t("basket.bar.empty") : "词筐 0";
    if (preview) { preview.textContent = ""; preview.classList.add("hidden"); }
    if (btnDraw) btnDraw.textContent = typeof t === "function" ? t("basket.draw.emptyBtn", { gateMin: gMin }) : `抽 ${gMin} 词`;
    if (btnVerify) btnVerify.classList.add("hidden");
    return;
  }

  island.style.width = showTray ? "min(524px, calc(100vw - 20px))" : "min(396px, calc(100vw - 20px))";
  tray.classList.toggle("hidden", !showTray);

  if (dot) dot.style.background = "#10b981";
  if (countBadge) countBadge.textContent = typeof t === "function" ? t("basket.bar.count", { count }) : `词筐 ${count}`;
  if (preview) {
    const sample = appState.basketWords.slice(0, 2).join(", ");
    preview.textContent = count > 2 ? `(${sample}…)` : `(${sample})`;
    preview.classList.toggle("hidden", showTray);
  }
  if (btnDraw) btnDraw.textContent = typeof t === "function" ? t("basket.draw.moreBtn") : "+ 抽词";
  if (btnVerify) btnVerify.classList.remove("hidden");
  if (pinBtn) {
    pinBtn.textContent = appState.basketDrawerOpen
      ? (typeof t === "function" ? t("popover.pinned") : "已固定")
      : (typeof t === "function" ? t("popover.pin") : "固定");
  }

  const chaosLbl = document.getElementById("lbl-chaos-scenario");
  if (chaosLbl) {
    const sc = getActiveChaosScenario();
    chaosLbl.textContent = sc.label;
  }

  if (showTray) {
    if (promptArea) promptArea.value = buildBasketChatPrompt();
    if (chipsBox) {
      chipsBox.innerHTML = appState.basketWords.map(wLower => {
        const st = getWordState(wLower);
        const dotCls = st === 3 ? "geo-dot-gap" : st === 2 ? "geo-dot-hazy" : "geo-dot-idle";
        return `
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-white/10 text-slate-100 whitespace-nowrap">
            <span class="geo-dot ${dotCls}"></span>
            <button type="button" data-action="speak-word" data-word="${escapeHtml(wLower)}" class="opacity-70 hover:opacity-100 inline-flex items-center" title="读音">${appSpeakerSvg()}</button>
            <span>${escapeHtml(wLower)}</span>
            <button type="button" data-action="basket-remove" data-word="${escapeHtml(wLower)}" aria-label="移出 ${escapeHtml(wLower)}" class="ml-0.5 opacity-60 hover:opacity-100 hover:text-rose-300">×</button>
          </span>
        `;
      }).join("");
    }
  }
}

function renderSourceBadge() {
  const el = document.getElementById("source-status-badge");
  if (!el) return;
  const count = appState.compiled ? appState.compiled.sortedWords.length : 0;
  if (appState.sourceMode === "loading") {
    el.textContent = typeof t === "function" ? t("header.source.loading") : "正在更新词表...";
  } else if (appState.sourceMode === "mahavivo_live") {
    el.textContent = typeof t === "function" ? t("header.source.baked", { count }) : `词表 ${count} 词`;
  } else if (appState.sourceMode === "local_upload") {
    el.textContent = typeof t === "function" ? t("header.source.local", { count }) : `本地词表 ${count} 词`;
  } else {
    el.textContent = typeof t === "function" ? t("header.source.seed", { count }) : `内置词表 ${count} 词`;
  }
}

function renderHeaderAndScenes(telemetry) {
  const { totals, byScene } = telemetry;

  const decks = getAppDecks();
  const activeMeta = getAppDeckMeta(appState.activeDeckId) || decks[0];
  const lblDeck = document.getElementById("lbl-active-deck");
  if (lblDeck && activeMeta) lblDeck.textContent = activeMeta.shortLabel || activeMeta.shortBadge || activeMeta.id;

  const deltaDot = document.getElementById("badge-delta-dot");
  if (deltaDot) deltaDot.classList.toggle("hidden", !appState.deltaOnly);

  const deckListEl = document.getElementById("deck-options-list");
  if (deckListEl) {
    deckListEl.innerHTML = decks.map(d => {
      const isCur = d.id === appState.activeDeckId;
      const label = (d.copyKey && typeof t === "function") ? t(d.copyKey) : d.label;
      const shortLbl = d.shortLabel || d.shortBadge || d.id;
      return `
        <button type="button" data-action="select-deck" data-deck-id="${escapeHtml(d.id)}"
          class="w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-xs font-medium transition border"
          style="background: ${isCur ? 'var(--bg-subtle)' : 'transparent'}; border-color: ${isCur ? 'var(--ring-pin)' : 'transparent'};">
          <span>${escapeHtml(label)}</span>
          <span class="font-mono-tech text-[11px]" style="color: var(--text-mute);">${escapeHtml(shortLbl)}</span>
        </button>
      `;
    }).join("");
  }

  const deltaRow = document.getElementById("delta-toggle-row");
  const deltaBtn = document.getElementById("btn-delta-toggle");
  const deltaTitle = document.getElementById("lbl-delta-title");
  if (deltaRow && deltaBtn) {
    const hasDelta = Boolean(activeMeta && Array.isArray(activeMeta.deltaExclude) && activeMeta.deltaExclude.length > 0);
    if (hasDelta) {
      deltaRow.classList.remove("hidden");
      if (deltaTitle) {
        deltaTitle.textContent = (activeMeta.deltaLabelKey && typeof t === "function")
          ? t(activeMeta.deltaLabelKey)
          : (activeMeta.deltaLabel || "只看新增词");
      }
      deltaBtn.setAttribute("aria-pressed", appState.deltaOnly ? "true" : "false");
      deltaBtn.setAttribute("data-selected", appState.deltaOnly ? "true" : "false");
      deltaBtn.textContent = appState.deltaOnly ? "开" : "关";
    } else {
      deltaRow.classList.add("hidden");
    }
  }

  renderSourceBadge();

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt("stat-verified", totals.verified);
  setTxt("stat-total", totals.total);
  setTxt("stat-safe", totals.safe);
  setTxt("stat-fuzzy", totals.fuzzy);
  setTxt("stat-blind", totals.blind);
  setTxt("hdr-stat-safe", totals.safe);
  setTxt("hdr-stat-fuzzy", totals.fuzzy);
  setTxt("hdr-stat-blind", totals.blind);
  const mobIssueDot = document.getElementById("hdr-mobile-issue-dot");
  if (mobIssueDot) {
    const hasIssues = (totals.fuzzy + totals.blind) > 0;
    mobIssueDot.classList.toggle("hidden", !hasIssues);
    mobIssueDot.className = `sm:hidden ${hasIssues ? "" : "hidden "}geo-dot ${totals.blind > 0 ? "geo-dot-gap" : "geo-dot-hazy"}`;
  }

  const activeWordSet = new Set((appState.compiled?.sortedWords || []).map(w => w.wordLower));
  let scarInDeck = 0;
  if (appState.scarSet) {
    appState.scarSet.forEach(w => { if (activeWordSet.has(w)) scarInDeck++; });
  }
  setTxt("stat-scars", scarInDeck);
  setTxt("count-scars-pill", scarInDeck);
  setTxt("count-unchecked-pill", totals.unchecked);
  setTxt("count-issues-pill", totals.fuzzy + totals.blind);

  // Chapter Capsule Label & Grid
  const scenes = getAppScenes();
  const lblCh = document.getElementById("lbl-active-chapter");
  const lblRatio = document.getElementById("lbl-chapter-ratio");

  if (appState.activeSceneId === "Ch00") {
    if (lblCh) lblCh.textContent = typeof t === "function" ? t("header.chapter.ch00Title") : "Ch00 · 常用词缀表";
    if (lblRatio) lblRatio.textContent = "36";
  } else if (appState.activeSceneId === "ALL") {
    if (lblCh) lblCh.textContent = typeof t === "function" ? t("header.chapter.allTitle") : "全部章节";
    if (lblRatio) lblRatio.textContent = `${totals.verified}/${totals.total}`;
  } else {
    const curMeta = scenes.find(s => s.id === appState.activeSceneId) || scenes[0];
    const st = curMeta ? (byScene[curMeta.id] || { verified: 0, total: 0 }) : { verified: 0, total: 0 };
    if (lblCh && curMeta) lblCh.textContent = curMeta.title.replace("｜", " · ");
    if (lblRatio) lblRatio.textContent = `${st.verified}/${st.total}`;
  }

  const btnAll = document.getElementById("btn-scene-all");
  if (btnAll) {
    btnAll.setAttribute("aria-pressed", appState.activeSceneId === "ALL" ? "true" : "false");
    btnAll.setAttribute("data-selected", appState.activeSceneId === "ALL" ? "true" : "false");
  }
  const btnCh00 = document.getElementById("btn-scene-ch00");
  if (btnCh00) {
    btnCh00.setAttribute("aria-pressed", appState.activeSceneId === "Ch00" ? "true" : "false");
    btnCh00.setAttribute("data-selected", appState.activeSceneId === "Ch00" ? "true" : "false");
  }

  const sceneGrid = document.getElementById("scene-chapters-grid");
  if (sceneGrid) {
    sceneGrid.innerHTML = scenes.map(sc => {
      const st = byScene[sc.id] || { total: 0, verified: 0, safe: 0, fuzzy: 0, blind: 0 };
      const denom = Math.max(st.total, 1);
      const safePct = (st.safe / denom) * 100;
      const fuzzyPct = (st.fuzzy / denom) * 100;
      const blindPct = (st.blind / denom) * 100;
      const isActive = appState.activeSceneId === sc.id;
      const shortTitle = sc.title.replace(/^Ch\d+｜/, "");

      return `
        <button
          type="button"
          data-action="select-scene"
          data-scene-id="${escapeHtml(sc.id)}"
          aria-pressed="${isActive ? "true" : "false"}"
          class="text-left rounded-xl p-2.5 border transition"
          style="background: ${isActive ? 'var(--bg-subtle)' : 'transparent'}; border-color: ${isActive ? 'var(--ring-pin)' : 'var(--border-hair)'};"
          title="${escapeHtml(sc.subtitle)}"
        >
          <div class="flex items-center justify-between gap-1 font-mono-tech text-[11px]" style="color: var(--text-mute);">
            <span>${escapeHtml(sc.code)}</span>
            <span>${st.verified}/${st.total}</span>
          </div>
          <div class="text-xs font-medium truncate mt-0.5">${escapeHtml(shortTitle)}</div>
          <div class="w-full h-1 rounded-full overflow-hidden flex mt-2" style="background: var(--border-hair);">
            <div style="width:${safePct}%" class="bg-emerald-500 h-full"></div>
            <div style="width:${fuzzyPct}%" class="bg-amber-400 h-full"></div>
            <div style="width:${blindPct}%" class="bg-rose-500 h-full"></div>
          </div>
        </button>
      `;
    }).join("");
  }
}

function renderFilterPopoverControls() {
  const chipSel = (id, active) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.setAttribute("aria-pressed", active ? "true" : "false");
    el.setAttribute("data-selected", active ? "true" : "false");
  };

  chipSel("btn-status-all", appState.statusFilter === "ALL");
  chipSel("btn-status-unchecked", appState.statusFilter === "UNCHECKED");
  chipSel("btn-status-issues", appState.statusFilter === "ISSUES");
  chipSel("btn-status-scars", appState.statusFilter === "SCARS");

  chipSel("btn-kind-all", appState.treeKindFilter === "ALL");
  chipSel("btn-kind-root", appState.treeKindFilter === "ROOT_ONLY");
  chipSel("btn-kind-native", appState.treeKindFilter === "NATIVE_ONLY");

  const activeLayout = appState.viewMode === "FOCUS" ? "FOCUS" : (appState.columns === 2 ? "DOUBLE" : "SINGLE");
  ["single", "double", "focus"].forEach(k => {
    const btn = document.getElementById(`btn-layout-${k}`);
    if (!btn) return;
    const isAct = activeLayout === k.toUpperCase();
    btn.style.background = isAct ? "var(--bg-sheet)" : "transparent";
    btn.style.color = isAct ? "var(--text-main)" : "var(--text-sec)";
  });

  const blindBtn = document.getElementById("btn-blind-meaning");
  if (blindBtn) {
    blindBtn.setAttribute("aria-pressed", appState.blindMeaningMode ? "true" : "false");
    blindBtn.setAttribute("data-selected", appState.blindMeaningMode ? "true" : "false");
    blindBtn.textContent = appState.blindMeaningMode ? "开" : "关";
  }

  const bossBtn = document.getElementById("btn-boss-guard-toggle");
  if (bossBtn) {
    bossBtn.setAttribute("aria-pressed", appState.treeBossGuardEnabled ? "true" : "false");
    bossBtn.setAttribute("data-selected", appState.treeBossGuardEnabled ? "true" : "false");
    bossBtn.textContent = appState.treeBossGuardEnabled ? "开" : "关";
  }

  const soundBtn = document.getElementById("btn-sound-toggle");
  if (soundBtn) {
    soundBtn.setAttribute("aria-pressed", appState.soundEnabled ? "true" : "false");
    soundBtn.setAttribute("data-selected", appState.soundEnabled ? "true" : "false");
    soundBtn.textContent = appState.soundEnabled
      ? (typeof t === "function" ? t("toolbar.sound.on") : "开")
      : (typeof t === "function" ? t("toolbar.sound.off") : "关");
  }

  if (typeof document !== "undefined" && document.querySelectorAll) {
    const themeBtns = document.querySelectorAll("[data-action='set-theme']");
    for (let i = 0; i < themeBtns.length; i++) {
      const b = themeBtns[i];
      const act = b.getAttribute("data-theme-val") === appState.themeMode;
      b.style.background = act ? "var(--bg-sheet)" : "transparent";
      b.style.color = act ? "var(--text-main)" : "var(--text-sec)";
    }
  }

  const lblView = document.getElementById("lbl-view-summary");
  if (lblView) {
    if (appState.statusFilter === "UNCHECKED") lblView.textContent = typeof t === "function" ? t("toolbar.statusUnchecked") : "未看";
    else if (appState.statusFilter === "ISSUES") lblView.textContent = "Hazy·Gap";
    else if (appState.statusFilter === "SCARS") lblView.textContent = "Miss";
    else if (appState.viewMode === "FOCUS") lblView.textContent = typeof t === "function" ? t("toolbar.layoutFocus") : "单卡";
    else lblView.textContent = typeof t === "function" ? t("header.view.label") : "视图";
  }
}

function renderCh00AffixView() {
  const box = document.getElementById("view-ch00-container");
  if (!box) return;
  const groups = window.CH00_AFFIX_GROUPS || [];
  box.innerHTML = groups.map(g => `
    <section class="root-sheet overflow-hidden">
      <div class="px-5 py-3 border-b text-xs font-semibold" style="border-color: var(--border-hair); color: var(--text-sec);">
        ${escapeHtml(g.cat)}
      </div>
      <div>
        ${g.items.map(row => `
          <div class="px-5 py-2.5 border-t first:border-t-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4" style="border-color: var(--border-hair);">
            <div class="flex items-baseline gap-2.5 shrink-0">
              <span class="font-mono-tech font-semibold text-sm">${escapeHtml(row[0])}</span>
              <span class="text-xs" style="color: var(--text-sec);">${escapeHtml(row[1])}</span>
            </div>
            <div class="text-xs font-mono-tech truncate" style="color: var(--text-mute);">${escapeHtml(row[2])}</div>
          </div>
        `).join("")}
      </div>
    </section>
  `).join("");
}

function renderTreeCardsView(filteredTrees) {
  appState.hoveredWordLower = null;
  appState.hoveredWordRaw = null;
  const container = document.getElementById("view-tree-container");
  const loadMoreBox = document.getElementById("tree-load-more-box");
  if (!container) return;

  container.className = appState.columns === 2
    ? "grid grid-cols-1 lg:grid-cols-2 gap-4"
    : "grid grid-cols-1 gap-4";

  const visibleTrees = filteredTrees.slice(0, appState.treePageLimit);
  const remainingCount = filteredTrees.length - visibleTrees.length;

  const safeLabel = escapeHtml(typeof t === "function" ? t("status.safe") : "Safe");
  const hazyLabel = escapeHtml(typeof t === "function" ? t("status.hazy") : "Hazy");
  const gapLabel  = escapeHtml(typeof t === "function" ? t("status.gap")  : "Gap");
  const missLabel = escapeHtml(typeof t === "function" ? t("status.miss") : "Miss");

  const tipSpeak    = escapeHtml(typeof t === "function" ? t("card.word.speakTooltip") : "播放读音");
  const tipScar     = escapeHtml(typeof t === "function" ? t("card.word.scarTooltip")  : "点击清除标记");
  const tipSafe     = escapeHtml(typeof t === "function" ? t("card.word.safeTooltip")  : "Safe (1)");
  const tipFuzzy    = escapeHtml(typeof t === "function" ? t("card.word.fuzzyTooltip") : "Hazy (2)");
  const tipBlind    = escapeHtml(typeof t === "function" ? t("card.word.blindTooltip") : "Gap (3)");
  const tipTreeSafe = escapeHtml(typeof t === "function" ? t("card.treeSafe.tooltip")  : "整组标为 Safe");
  const rootTag     = escapeHtml(typeof t === "function" ? t("card.kind.root")         : "词根");
  const clusterTag  = escapeHtml(typeof t === "function" ? t("card.kind.cluster")      : "词组");
  const etyBtnLbl   = escapeHtml(typeof t === "function" ? t("card.etymology.btn")     : "构词 ▾");
  const etyPinLbl   = escapeHtml(typeof t === "function" ? t("card.etymology.pinned")  : "构词 · 已固定");

  const basketSet = new Set(appState.basketWords);

  container.innerHTML = visibleTrees.map(tree => {
    const totalW = tree.words.length;
    let safeCnt = 0;
    tree.words.forEach(w => { if (getWordState(w.wordLower) === 1) safeCnt++; });
    const allSafe = safeCnt === totalW && totalW > 0;

    const rawTitle = tree.title || "";
    const eqIdx = rawTitle.indexOf(" = ");
    const shortTitle = eqIdx > 0 ? rawTitle.slice(0, eqIdx).trim() : rawTitle;
    const shortMeaning = eqIdx > 0 ? rawTitle.slice(eqIdx + 3).trim() : "";
    const hasEty = Boolean((tree.kind === "root_tree" && tree.subtitle) || tree.hook);
    const etyOpen = appState.etymology.activeTreeId === tree.treeId;
    const etyPinned = etyOpen && appState.etymology.pinned;

    const wordsToShow = tree.words.filter(w => {
      const st = getWordState(w.wordLower);
      if (appState.statusFilter === "UNCHECKED") return st === 0;
      if (appState.statusFilter === "ISSUES") return st === 2 || st === 3;
      if (appState.statusFilter === "SCARS") return appState.scarSet && appState.scarSet.has(w.wordLower);
      return true;
    });

    const rowsHtml = wordsToShow.map(w => {
      const st = getWordState(w.wordLower);
      const inBasket = basketSet.has(w.wordLower);
      const hasScar = appState.scarSet && appState.scarSet.has(w.wordLower);
      const isExpanded = appState.expandedTouchWord === w.wordLower;
      const isPeeked = appState.revealedWordSet.has(w.wordLower);
      const actSafe = st === 1 ? "safe" : "";
      const actHazy = st === 2 ? "hazy" : "";
      const actGap  = st === 3 ? "gap"  : "";

      return `
        <div
          data-word-row="${escapeHtml(w.wordLower)}"
          data-raw-word="${escapeHtml(w.word)}"
          data-row-expanded="${isExpanded ? "true" : "false"}"
          data-meaning-peeked="${isPeeked ? "true" : "false"}"
          class="word-row"
        >
          <div class="flex items-start sm:items-center gap-2 min-w-0 flex-1">
            <button type="button" class="speaker-btn mt-0.5 sm:mt-0" data-action="speak-word" data-word="${escapeHtml(w.word)}" aria-label="朗读 ${escapeHtml(w.word)}" title="${tipSpeak}">
              ${appSpeakerSvg()}
            </button>
            <div class="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2">
              <div class="flex items-baseline gap-1.5 flex-wrap min-w-0 shrink-0 max-w-full">
                <span class="inline-flex items-center gap-1.5 max-w-full">
                  <span data-word-title class="font-semibold text-[15px] tracking-tight break-all sm:break-normal" style="${st === 1 ? "opacity:0.56;" : ""}">${escapeHtml(w.word)}</span>
                  <span data-basket-cue class="geo-dot-basket ${inBasket ? "" : "hidden"}" title="已在词筐中"></span>
                </span>
                ${w.phonetic ? `<span class="text-xs font-mono-tech truncate max-w-[180px]" style="color: var(--text-mute);">${escapeHtml(w.phonetic)}</span>` : ""}
                ${w.badge && w.badge !== "CET4" ? `<span class="text-[10px] font-mono-tech px-1.5 py-0.2 rounded shrink-0" style="background: var(--bg-subtle); color: var(--text-sec);">${escapeHtml(w.badge)}</span>` : ""}
                ${hasScar ? `<button type="button" data-action="clear-scar" data-word="${escapeHtml(w.wordLower)}" class="inline-flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded-full bg-orange-500/15 text-orange-500 font-medium shrink-0" title="${tipScar}">${appBoltSvg()}${missLabel}</button>` : ""}
              </div>
              <span data-action="peek-word" data-word="${escapeHtml(w.wordLower)}" class="text-xs sm:text-[13px] truncate min-w-0 ${appState.blindMeaningMode ? "meaning-masked cursor-pointer" : ""}" style="color: var(--text-sec);">${escapeHtml(w.meaning)}</span>
            </div>
          </div>

          <div class="status-slot">
            <div class="resting-indicator">
              ${buildRestingIndicatorHtml(st)}
            </div>
            <div class="morph-track" role="group" aria-label="${escapeHtml(w.word)} 状态">
              <button type="button" class="seg-item" data-action="word-state" data-word="${escapeHtml(w.wordLower)}" data-state="1" aria-pressed="${st === 1 ? "true" : "false"}" data-active="${actSafe}" title="${tipSafe}">
                <span class="geo-dot geo-dot-safe"></span><span>${safeLabel}</span>
              </button>
              <button type="button" class="seg-item" data-action="word-state" data-word="${escapeHtml(w.wordLower)}" data-state="2" aria-pressed="${st === 2 ? "true" : "false"}" data-active="${actHazy}" title="${tipFuzzy}">
                <span class="geo-dot geo-dot-hazy"></span><span>${hazyLabel}</span>
              </button>
              <button type="button" class="seg-item" data-action="word-state" data-word="${escapeHtml(w.wordLower)}" data-state="3" aria-pressed="${st === 3 ? "true" : "false"}" data-active="${actGap}" title="${tipBlind}">
                <span class="geo-dot geo-dot-gap"></span><span>${gapLabel}</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const wholeBtnText = allSafe
      ? (typeof t === "function" ? t("card.treeSafe.done") : "已标 Safe")
      : (typeof t === "function" ? t("card.treeSafe.todo") : "整组 Safe");

    return `
      <article data-tree-card="${escapeHtml(tree.treeId)}" class="root-sheet ${allSafe ? "root-sheet-done" : ""}">
        <div class="px-3.5 sm:px-5 py-3 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0 flex-1">
              <span class="text-[11px] font-medium px-2 py-0.5 rounded-md shrink-0" style="background: var(--bg-subtle); color: var(--text-sec);">
                ${tree.kind === "root_tree" ? rootTag : clusterTag}
              </span>
              <h3 class="font-semibold text-[15px] tracking-tight break-words min-w-0">${escapeHtml(shortTitle)}</h3>
              ${shortMeaning ? `<span class="hidden sm:inline text-xs truncate min-w-0" style="color: var(--text-sec);">${escapeHtml(shortMeaning)}</span>` : ""}
              ${hasEty ? `
                <div class="hidden sm:inline-block relative shrink-0" data-ety-wrap="${escapeHtml(tree.treeId)}">
                  <button type="button" data-action="ety-pin" data-tree-id="${escapeHtml(tree.treeId)}"
                    class="text-[11px] px-2 py-0.5 rounded-full border transition whitespace-nowrap"
                    style="background: ${etyPinned ? 'var(--bg-subtle)' : 'transparent'}; border-color: ${etyPinned ? 'var(--ring-pin)' : 'var(--border-hair)'}; color: var(--text-sec);">
                    ${etyPinned ? etyPinLbl : etyBtnLbl}
                  </button>
                  <div class="etymology-pop" data-ety-pop="${escapeHtml(tree.treeId)}" data-visible="${etyOpen ? 'true' : 'false'}">
                    ${tree.subtitle ? `<p class="text-xs leading-relaxed" style="color: var(--text-main);">${escapeHtml(tree.subtitle)}</p>` : ""}
                    ${tree.hook ? `<p class="text-[11px] mt-1.5 pt-1.5 border-t" style="border-color: var(--border-hair); color: var(--text-sec);">${escapeHtml(tree.hook)}</p>` : ""}
                  </div>
                </div>
              ` : ""}
            </div>

            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span data-tree-safe-count class="text-[11px] font-mono-tech whitespace-nowrap" style="color: var(--text-mute);">${safeCnt}/${totalW}</span>
              <div class="root-head-actions flex items-center gap-1">
                <button type="button" data-action="tree-safe" data-tree-id="${escapeHtml(tree.treeId)}" data-selected="${allSafe ? "true" : "false"}" class="soft-chip" title="${tipTreeSafe}">
                  <span class="geo-dot geo-dot-safe"></span><span data-tree-safe-text>${escapeHtml(wholeBtnText)}</span>
                </button>
              </div>
            </div>
          </div>

          ${(shortMeaning || hasEty) ? `
            <div class="sm:hidden flex items-center justify-between gap-2 pt-0.5">
              <span class="text-xs leading-snug min-w-0 flex-1" style="color: var(--text-sec);">${escapeHtml(shortMeaning)}</span>
              ${hasEty ? `
                <div class="relative shrink-0" data-ety-wrap="${escapeHtml(tree.treeId)}">
                  <button type="button" data-action="ety-pin" data-tree-id="${escapeHtml(tree.treeId)}"
                    class="text-[11px] px-2 py-0.5 rounded-full border transition whitespace-nowrap"
                    style="background: ${etyPinned ? 'var(--bg-subtle)' : 'transparent'}; border-color: ${etyPinned ? 'var(--ring-pin)' : 'var(--border-hair)'}; color: var(--text-sec);">
                    ${etyPinned ? etyPinLbl : etyBtnLbl}
                  </button>
                  <div class="etymology-pop" data-ety-pop="${escapeHtml(tree.treeId)}" data-visible="${etyOpen ? 'true' : 'false'}">
                    <div class="flex items-center justify-between pb-1.5 mb-1.5 border-b" style="border-color: var(--border-hair);">
                      <span class="text-[11px] font-semibold">${escapeHtml(shortTitle)}</span>
                      <button type="button" data-action="ety-close" class="text-xs px-1.5 py-0.5 rounded" style="color: var(--text-sec);">收起 ×</button>
                    </div>
                    ${tree.subtitle ? `<p class="text-xs leading-relaxed" style="color: var(--text-main);">${escapeHtml(tree.subtitle)}</p>` : ""}
                    ${tree.hook ? `<p class="text-[11px] mt-1.5 pt-1.5 border-t" style="border-color: var(--border-hair); color: var(--text-sec);">${escapeHtml(tree.hook)}</p>` : ""}
                  </div>
                </div>
              ` : ""}
            </div>
          ` : ""}
        </div>

        <div>${rowsHtml}</div>
      </article>
    `;
  }).join("");

  if (loadMoreBox) {
    if (remainingCount > 0) {
      loadMoreBox.classList.remove("hidden");
      const btnMore = document.getElementById("btn-load-more-trees");
      if (btnMore) {
        btnMore.textContent = typeof t === "function"
          ? t("workspace.loadMore", { count: remainingCount })
          : `加载更多（剩余 ${remainingCount} 组）`;
      }
    } else {
      loadMoreBox.classList.add("hidden");
    }
  }
}

function renderFocusCardView() {
  const focusContainer = document.getElementById("view-focus-container");
  if (!focusContainer) return;
  const queue = getFlatFocusQueue();
  if (queue.length === 0) {
    focusContainer.innerHTML = "";
    return;
  }
  syncFocusCursor();
  const { wordObj, tree } = queue[appState.focusQueueIndex];
  const isRevealed = appState.focusRevealed || !appState.blindMeaningMode;
  const st = getWordState(wordObj.wordLower);
  const inBasket = appState.basketWords.includes(wordObj.wordLower);

  const focusSafe = escapeHtml(typeof t === "function" ? t("focus.btn.safe") : "1 · Safe");
  const focusHazy = escapeHtml(typeof t === "function" ? t("focus.btn.hazy") : "2 · Hazy");
  const focusGap  = escapeHtml(typeof t === "function" ? t("focus.btn.gap")  : "3 · Gap");

  focusContainer.innerHTML = `
    <div class="root-sheet p-7 sm:p-9 space-y-6">
      <div class="flex items-center justify-between gap-2 text-xs font-mono-tech" style="color: var(--text-mute);">
        <span class="truncate">${escapeHtml(tree.sceneId)} · ${escapeHtml(tree.title.split(" = ")[0])}</span>
        <span>${appState.focusQueueIndex + 1} / ${queue.length}</span>
      </div>

      <div data-action="focus-reveal" class="cursor-pointer py-6 space-y-2 select-none">
        <div class="flex items-center gap-2.5">
          <h2 class="text-3xl font-bold tracking-tight">${escapeHtml(wordObj.word)}</h2>
          ${inBasket ? `<span class="geo-dot-basket" title="已在词筐中"></span>` : ""}
          <button type="button" class="speaker-btn !opacity-90" data-action="speak-word" data-word="${escapeHtml(wordObj.word)}" aria-label="朗读 ${escapeHtml(wordObj.word)}">
            ${appSpeakerSvg()}
          </button>
        </div>
        ${wordObj.phonetic ? `<div class="font-mono-tech text-sm" style="color: var(--text-mute);">${escapeHtml(wordObj.phonetic)}</div>` : ""}

        <div class="pt-4">
          ${isRevealed ? `
            <div class="space-y-1.5">
              <div class="text-base font-medium">${escapeHtml(wordObj.meaning)}</div>
              ${tree.subtitle ? `<div class="text-xs pt-2 border-t" style="border-color: var(--border-hair); color: var(--text-sec);">${escapeHtml(tree.subtitle)}</div>` : ""}
            </div>
          ` : `
            <span class="soft-chip">点击或按空格查看释义</span>
          `}
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 flex-wrap pt-4 border-t" style="border-color: var(--border-hair);">
        <div class="inline-flex items-center p-1 rounded-full gap-1" style="background: var(--track-bg);">
          <button type="button" data-action="focus-state" data-word="${escapeHtml(wordObj.wordLower)}" data-state="1" class="seg-item" data-active="${st === 1 ? 'safe' : ''}"><span class="geo-dot geo-dot-safe"></span><span>${focusSafe}</span></button>
          <button type="button" data-action="focus-state" data-word="${escapeHtml(wordObj.wordLower)}" data-state="2" class="seg-item" data-active="${st === 2 ? 'hazy' : ''}"><span class="geo-dot geo-dot-hazy"></span><span>${focusHazy}</span></button>
          <button type="button" data-action="focus-state" data-word="${escapeHtml(wordObj.wordLower)}" data-state="3" class="seg-item" data-active="${st === 3 ? 'gap' : ''}"><span class="geo-dot geo-dot-gap"></span><span>${focusGap}</span></button>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" data-action="focus-prev" class="soft-chip">上一词</button>
          <button type="button" data-action="focus-next" class="soft-chip">下一词</button>
        </div>
      </div>
    </div>
  `;
}

function renderEngineeringDock(telemetry) {
  const sortedWords = getCanonicalDeckSortedWords(appState.activeDeckId);
  const saveKey = encodeDeckSaveKey(appState.activeDeckId, sortedWords, appState.ledger);
  const byteLen = Math.ceil(sortedWords.length / 4);

  const saveInput = document.getElementById("save-key-input");
  if (saveInput && document.activeElement !== saveInput) {
    saveInput.value = saveKey;
  }
  const sharedCount = Object.keys(appState.ledger).length;
  const metaEl = document.getElementById("save-key-meta");
  if (metaEl) {
    metaEl.textContent = `已记录 ${sharedCount} 词 · ${byteLen + 1} Bytes`;
  }

  const mdBox = document.getElementById("export-markdown-box");
  if (mdBox) {
    mdBox.value = buildFullDiagnosticMarkdown(telemetry, saveKey);
  }

  ["save", "export", "mahavivo"].forEach(tab => {
    const btn = document.getElementById(`dock-tab-${tab}`);
    const panel = document.getElementById(`dock-panel-${tab}`);
    const active = appState.activeDockTab === tab;
    if (btn) {
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.style.background = active ? "var(--bg-sheet)" : "transparent";
      btn.style.color = active ? "var(--text-main)" : "var(--text-sec)";
    }
    if (panel) panel.classList.toggle("hidden", !active);
  });
}

function renderAll() {
  appState.hoveredWordLower = null;
  appState.hoveredWordRaw = null;
  const telemetry = computeTelemetry();
  renderHeaderAndScenes(telemetry);
  renderFilterPopoverControls();

  const mainWs = document.getElementById("main-workspace");
  if (mainWs) {
    mainWs.className = (appState.viewMode === "TREE" && appState.columns === 2 && appState.activeSceneId !== "Ch00")
      ? "max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 transition-all duration-200"
      : "max-w-3xl w-full mx-auto px-4 sm:px-6 pt-6 transition-all duration-200";
  }

  const ch00Box = document.getElementById("view-ch00-container");
  const treeBox = document.getElementById("view-tree-wrapper");
  const focusBox = document.getElementById("view-focus-container");
  const emptyBox = document.getElementById("empty-state-box");
  const summaryEl = document.getElementById("filter-summary-line");
  const headingEl = document.getElementById("canvas-scene-heading");

  if (appState.activeSceneId === "Ch00") {
    if (summaryEl) summaryEl.textContent = "Ch00 · 36 个常用词缀";
    if (headingEl) headingEl.textContent = typeof t === "function" ? t("header.chapter.ch00Sub") : "36 个常用前缀与词性后缀";
    if (ch00Box) ch00Box.classList.remove("hidden");
    if (treeBox) treeBox.classList.add("hidden");
    if (focusBox) focusBox.classList.add("hidden");
    if (emptyBox) emptyBox.classList.add("hidden");
    renderCh00AffixView();
    syncDynamicIslandLayout();
    renderEngineeringDock(telemetry);
    syncPopoverDom();
    return;
  }

  if (ch00Box) ch00Box.classList.add("hidden");

  const filteredTrees = getFilteredTrees();
  const scenes = getAppScenes();
  const activeSceneMeta = scenes.find(s => s.id === appState.activeSceneId);
  const wordCountInFiltered = filteredTrees.reduce((acc, tr) => acc + tr.words.length, 0);

  if (activeSceneMeta) {
    const cleanSceneName = activeSceneMeta.title.replace(/^Ch\d+｜/, "");
    if (headingEl) headingEl.textContent = cleanSceneName;
    if (summaryEl) summaryEl.textContent = `${activeSceneMeta.code} · ${filteredTrees.length} 组 · ${wordCountInFiltered} 词`;
  } else {
    if (headingEl) headingEl.textContent = typeof t === "function" ? t("header.chapter.allTitle") : "全部章节";
    if (summaryEl) summaryEl.textContent = `${scenes.length} 章合计 · ${filteredTrees.length} 组 · ${wordCountInFiltered} 词`;
  }

  if (filteredTrees.length === 0) {
    if (treeBox) treeBox.classList.add("hidden");
    if (focusBox) focusBox.classList.add("hidden");
    if (emptyBox) emptyBox.classList.remove("hidden");
  } else {
    if (emptyBox) emptyBox.classList.add("hidden");
    if (appState.viewMode === "TREE") {
      if (focusBox) focusBox.classList.add("hidden");
      if (treeBox) treeBox.classList.remove("hidden");
      renderTreeCardsView(filteredTrees);
    } else {
      if (treeBox) treeBox.classList.add("hidden");
      if (focusBox) focusBox.classList.remove("hidden");
      renderFocusCardView();
    }
  }

  syncDynamicIslandLayout();
  renderEngineeringDock(telemetry);
  syncPopoverDom();
}

/* ============================================================================
   EVENT HANDLERS & DELEGATED WORKSPACE / KEYBOARD LISTENERS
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

function setThemeMode(val) {
  if (!["light", "dark", "system"].includes(val)) return;
  appState.themeMode = val;
  try { localStorage.setItem(STORAGE_THEME_KEY, val); } catch (_) {}
  applyEffectiveTheme(val);
  if (typeof playSynthSfx === "function") playSynthSfx("click");
  renderAll();
}

function selectDeckById(deckId) {
  if (!getAppDeckMeta(deckId)) return;
  appState.activeDeckId = deckId;
  appState.deltaOnly = false;
  if (!appState.popover.pinned) appState.popover.activeId = null;
  saveSharedLedger();
  recompileActiveDeck();
  if (typeof playSynthSfx === "function") playSynthSfx("click");
  renderAll();
}

function toggleDeltaOnly() {
  appState.deltaOnly = !appState.deltaOnly;
  recompileActiveDeck();
  if (typeof playSynthSfx === "function") playSynthSfx("click");
  renderAll();
}

function setActiveScene(sceneId) {
  appState.activeSceneId = sceneId;
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  if (!appState.popover.pinned) appState.popover.activeId = null;
  syncFocusCursor();
  if (typeof playSynthSfx === "function") playSynthSfx("click");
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

function setWorkspaceLayout(layoutKey) {
  if (layoutKey === "FOCUS") {
    if (appState.activeSceneId === "Ch00") appState.activeSceneId = "Ch01";
    appState.viewMode = "FOCUS";
    syncFocusCursor();
  } else {
    appState.viewMode = "TREE";
    appState.columns = layoutKey === "DOUBLE" ? 2 : 1;
    saveSharedLedger();
  }
  if (typeof playSynthSfx === "function") playSynthSfx("click");
  renderAll();
}

function resetFilters() {
  appState.statusFilter = "ALL";
  appState.treeKindFilter = "ALL";
  appState.treePageLimit = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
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

function loadMoreTrees() {
  const step = typeof getRule === "function" ? getRule("workspace.treePageSize", 48) : 48;
  appState.treePageLimit += step;
  renderAll();
}

function copyBasketPrompt() {
  const scenario = getActiveChaosScenario();
  const promptText = buildBasketChatPrompt();
  if (!promptText) {
    showToast("词筐为空，请先抽词", "error");
    return;
  }
  if (!appState.basketWordSourceMap) appState.basketWordSourceMap = {};
  appState.basketWords.forEach(wLower => {
    appState.basketWordSourceMap[wLower] = scenario.id;
  });
  copyTextSafe(promptText, `已复制「${scenario.label}」故事提示词（${appState.basketWords.length} 词）`);
}

function toggleFocusReveal() {
  appState.focusRevealed = !appState.focusRevealed;
  if (appState.focusRevealed && appState.soundEnabled) {
    const q = getFlatFocusQueue();
    const cur = q[appState.focusQueueIndex]?.wordObj;
    if (cur) speakEnglishWord(cur.word);
  }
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

function copySaveKey() {
  const sortedWords = getCanonicalDeckSortedWords(appState.activeDeckId);
  const key = encodeDeckSaveKey(appState.activeDeckId, sortedWords, appState.ledger);
  copyTextSafe(key, "存档码已复制");
}

function importSaveKeyFromInput() {
  const raw = document.getElementById("save-key-input")?.value || "";
  try {
    const { deckId, count, states } = decodeDeckSaveKey(raw);
    const matchedMeta = getAppDeckMeta(deckId);
    const targetDeckId = matchedMeta ? deckId : appState.activeDeckId;
    if (matchedMeta && deckId !== appState.activeDeckId) {
      appState.activeDeckId = deckId;
      appState.deltaOnly = false;
      recompileActiveDeck();
    }
    const targetMeta = getAppDeckMeta(targetDeckId);
    const fullWords = getCanonicalDeckSortedWords(targetDeckId);
    let words = fullWords;
    if (count !== fullWords.length && targetMeta && Array.isArray(targetMeta.deltaExclude) && targetMeta.deltaExclude.length > 0) {
      const deltaWords = normalizeAndSortDeckWords(getDeltaDeckRawWords(targetDeckId));
      if (count === deltaWords.length) {
        words = deltaWords;
      }
    }
    if (words.length !== count) {
      throw new Error(`存档码为 ${count} 词，当前词库为 ${fullWords.length} 词`);
    }
    for (let i = 0; i < count; i++) {
      const wKey = words[i].wordLower;
      if (states[i] === 0) delete appState.ledger[wKey];
      else appState.ledger[wKey] = states[i];
    }
    saveSharedLedger();
    renderAll();
    showToast("进度已恢复");
  } catch (err) {
    showToast(`恢复失败：${err.message}`, "error");
  }
}

function handleResetProgressClick() {
  const btn = document.getElementById("btn-reset-progress");
  const idleLabel = typeof t === "function" ? t("dock.save.resetBtn") : "清空进度";
  const confirmLabel = typeof t === "function" ? t("dock.save.resetConfirmBtn") : "再点一次确认清空";
  if (!appState.resetConfirmArmed) {
    appState.resetConfirmArmed = true;
    if (btn) btn.textContent = confirmLabel;
    clearTimeout(appState.resetTimerId);
    appState.resetTimerId = setTimeout(() => {
      appState.resetConfirmArmed = false;
      if (btn) btn.textContent = idleLabel;
    }, 3000);
    return;
  }
  clearTimeout(appState.resetTimerId);
  appState.resetConfirmArmed = false;
  if (btn) btn.textContent = idleLabel;

  (appState.compiled?.sortedWords || []).forEach(w => {
    delete appState.ledger[w.wordLower];
  });
  saveSharedLedger();
  renderAll();
  showToast("当前词库进度已清空");
}

function copyDiagnosticPayload() {
  const telemetry = computeTelemetry();
  const saveKey = encodeDeckSaveKey(appState.activeDeckId, getCanonicalDeckSortedWords(appState.activeDeckId), appState.ledger);
  copyTextSafe(buildFullDiagnosticMarkdown(telemetry, saveKey), "已复制词单文本");
}

function downloadDiagnosticMarkdown() {
  const telemetry = computeTelemetry();
  const saveKey = encodeDeckSaveKey(appState.activeDeckId, getCanonicalDeckSortedWords(appState.activeDeckId), appState.ledger);
  const md = buildFullDiagnosticMarkdown(telemetry, saveKey);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `couscous_${appState.activeDeckId}_notes.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("已下载 .md 文件");
}

async function handleMahavivoFilesUpload(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  let importedSummary = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    if (f.size > MAX_UPLOAD_BYTES) {
      showToast(`${f.name} 超过 10 MB，已跳过`, "error");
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
      importedSummary.push(`${targetKey.toUpperCase()}(${parsed.length})`);
    }
  }

  event.target.value = "";
  if (importedSummary.length > 0) {
    appState.sourceMode = "local_upload";
    rebuildTierLookupSets();
    recompileActiveDeck();
    saveSharedLedger();
    renderAll();
    showToast(`已导入：${importedSummary.join("、")}`);
  } else if (files.every(f => f.size <= MAX_UPLOAD_BYTES)) {
    showToast("未识别出有效词条", "error");
  }
}

/* ============================================================================
   UNIFIED EVENT DELEGATION & HOVER / KEYBOARD LISTENERS
   ============================================================================ */

if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const actionEl = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
    if (actionEl) {
      const action = actionEl.getAttribute("data-action");
      if (action === "speak-word") {
        e.stopPropagation();
        speakEnglishWord(actionEl.getAttribute("data-word") || "", e);
      } else if (action === "word-state") {
        e.stopPropagation();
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
      } else if (action === "focus-prev") {
        stepFocusQueue(-1, false);
      } else if (action === "focus-next") {
        stepFocusQueue(1, false);
      } else if (action === "focus-reveal") {
        if (e.target && e.target.closest && e.target.closest("[data-action='speak-word']")) return;
        toggleFocusReveal();
      } else if (action === "clear-scar") {
        clearSingleWordScar(actionEl.getAttribute("data-word") || "", e);
      } else if (action === "peek-word") {
        if (!appState.blindMeaningMode) return;
        e.stopPropagation();
        toggleWordPeek(actionEl.getAttribute("data-word") || "");
      } else if (action === "tree-safe") {
        toggleWholeTreeSafe(actionEl.getAttribute("data-tree-id") || "");
      } else if (action === "ety-close") {
        e.stopPropagation();
        appState.etymology.activeTreeId = null;
        appState.etymology.pinned = false;
        renderAll();
      } else if (action === "ety-pin") {
        e.stopPropagation();
        const tId = actionEl.getAttribute("data-tree-id") || "";
        if (appState.etymology.activeTreeId === tId && appState.etymology.pinned) {
          appState.etymology.activeTreeId = null;
          appState.etymology.pinned = false;
        } else {
          appState.etymology.activeTreeId = tId;
          appState.etymology.pinned = true;
        }
        if (typeof playSynthSfx === "function") playSynthSfx("click");
        renderAll();
        if (appState.etymology.activeTreeId && document.querySelectorAll) {
          const visPops = document.querySelectorAll('[data-ety-pop][data-visible="true"]');
          for (let i = 0; i < visPops.length; i++) clampFloatingPanelToViewport(visPops[i]);
        }
      } else if (action === "select-deck") {
        selectDeckById(actionEl.getAttribute("data-deck-id") || "cet4");
      } else if (action === "select-scene") {
        setActiveScene(actionEl.getAttribute("data-scene-id") || "Ch01");
      } else if (action === "set-status-filter") {
        setStatusFilter(actionEl.getAttribute("data-filter") || "ALL");
      } else if (action === "set-kind-filter") {
        setTreeKindFilter(actionEl.getAttribute("data-kind") || "ALL");
      } else if (action === "set-layout") {
        setWorkspaceLayout(actionEl.getAttribute("data-layout") || "SINGLE");
      } else if (action === "toggle-blind") {
        toggleBlindMeaningMode();
      } else if (action === "toggle-boss") {
        toggleTreeBossGuard();
      } else if (action === "toggle-sound") {
        toggleSoundEnabled();
      } else if (action === "set-theme") {
        setThemeMode(actionEl.getAttribute("data-theme-val") || "system");
      } else if (action === "dock-tab") {
        setActiveDockTab(actionEl.getAttribute("data-tab") || "save");
      } else if (action === "copy-save-key") {
        copySaveKey();
      } else if (action === "import-save-key") {
        importSaveKeyFromInput();
      } else if (action === "reset-progress") {
        handleResetProgressClick();
      } else if (action === "download-md") {
        downloadDiagnosticMarkdown();
      } else if (action === "copy-md") {
        copyDiagnosticPayload();
      } else if (action === "sync-online") {
        syncAllMahavivoWordlists(true);
      } else if (action === "load-more-trees") {
        loadMoreTrees();
      } else if (action === "reset-filters") {
        resetFilters();
      } else if (action === "draw-basket") {
        e.stopPropagation();
        drawSmartDailyBasket();
      } else if (action === "verify-basket") {
        e.stopPropagation();
        quickLaunchBasketGatekeeper();
      } else if (action === "reroll-chaos") {
        e.stopPropagation();
        rerollChaosScenario(false);
      } else if (action === "copy-basket-prompt") {
        e.stopPropagation();
        copyBasketPrompt();
      } else if (action === "basket-all-safe") {
        e.stopPropagation();
        completeDailyBasketBatch();
      } else if (action === "basket-clear") {
        e.stopPropagation();
        clearDailyBasket();
      } else if (action === "basket-remove") {
        e.stopPropagation();
        removeWordFromBasket(actionEl.getAttribute("data-word") || "");
      }
      return;
    }

    // Touch tap on word row toggles seamless 3-state micro-capsule
    const rowEl = e.target && e.target.closest ? e.target.closest("[data-word-row]") : null;
    if (rowEl) {
      const wKey = rowEl.getAttribute("data-word-row");
      appState.expandedTouchWord = appState.expandedTouchWord === wKey ? null : wKey;
      const allExpanded = document.querySelectorAll('[data-word-row][data-row-expanded="true"]');
      for (let i = 0; i < allExpanded.length; i++) {
        if (allExpanded[i] !== rowEl) allExpanded[i].setAttribute("data-row-expanded", "false");
      }
      rowEl.setAttribute("data-row-expanded", appState.expandedTouchWord === wKey ? "true" : "false");
      return;
    }

    // Outside click dismisses pinned popovers / etymology / island tray
    if (appState.popover.activeId) {
      const wrap = document.getElementById(`wrap-pop-${appState.popover.activeId}`);
      if (wrap && wrap.contains && !wrap.contains(e.target)) {
        appState.popover.activeId = null;
        appState.popover.pinned = false;
        syncPopoverDom();
      }
    }
    if (appState.etymology.pinned && !(e.target && e.target.closest && e.target.closest("[data-ety-wrap]"))) {
      appState.etymology.activeTreeId = null;
      appState.etymology.pinned = false;
      renderAll();
    }
    if (!(typeof gkState !== "undefined" && gkState.open) && appState.basketDrawerOpen && !(e.target && e.target.closest && e.target.closest("#island-wrap"))) {
      appState.basketDrawerOpen = false;
      appState.islandHovered = false;
      syncDynamicIslandLayout();
    }
  });

  // Delegated pointer hover tracking for word rows & etymology cards (zero per-row listeners!)
  if (document.addEventListener) {
    document.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const row = e.target && e.target.closest ? e.target.closest("[data-word-row]") : null;
      if (row) {
        appState.hoveredWordLower = row.getAttribute("data-word-row");
        appState.hoveredWordRaw = row.getAttribute("data-raw-word") || appState.hoveredWordLower;
      }
      const etyWrap = e.target && e.target.closest ? e.target.closest("[data-ety-wrap]") : null;
      if (etyWrap && !appState.etymology.pinned) {
        const tId = etyWrap.getAttribute("data-ety-wrap");
        if (appState.etymology.activeTreeId !== tId) {
          if (appState.etymology.activeTreeId && document.querySelectorAll) {
            const prevPops = document.querySelectorAll('[data-ety-pop][data-visible="true"]');
            for (let i = 0; i < prevPops.length; i++) prevPops[i].setAttribute("data-visible", "false");
          }
          appState.etymology.activeTreeId = tId;
          const pop = etyWrap.querySelector("[data-ety-pop]");
          if (pop) {
            pop.setAttribute("data-visible", "true");
            clampFloatingPanelToViewport(pop);
          }
        }
      }
    });

    document.addEventListener("pointerout", (e) => {
      if (e.pointerType === "touch") return;
      const row = e.target && e.target.closest ? e.target.closest("[data-word-row]") : null;
      if (row && (!e.relatedTarget || !row.contains(e.relatedTarget))) {
        if (appState.hoveredWordLower === row.getAttribute("data-word-row")) {
          appState.hoveredWordLower = null;
          appState.hoveredWordRaw = null;
        }
      }
      const etyWrap = e.target && e.target.closest ? e.target.closest("[data-ety-wrap]") : null;
      if (etyWrap && !appState.etymology.pinned && (!e.relatedTarget || !etyWrap.contains(e.relatedTarget))) {
        const tId = etyWrap.getAttribute("data-ety-wrap");
        if (appState.etymology.activeTreeId === tId) {
          appState.etymology.activeTreeId = null;
          const pop = etyWrap.querySelector("[data-ety-pop]");
          if (pop) pop.setAttribute("data-visible", "false");
        }
      }
    });
  }
}

window.addEventListener("keydown", (e) => {
  if (typeof gkState !== "undefined" && gkState.open) return;

  if (e.key === "Escape") {
    let closed = false;
    if (appState.popover.activeId) {
      appState.popover.activeId = null;
      appState.popover.pinned = false;
      syncPopoverDom();
      closed = true;
    }
    if (appState.etymology.activeTreeId) {
      appState.etymology.activeTreeId = null;
      appState.etymology.pinned = false;
      renderAll();
      closed = true;
    }
    if (appState.basketDrawerOpen || appState.islandHovered) {
      appState.basketDrawerOpen = false;
      appState.islandHovered = false;
      syncDynamicIslandLayout();
      closed = true;
    }
    if (closed && typeof playSynthSfx === "function") playSynthSfx("click");
    return;
  }

  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.metaKey || e.ctrlKey || e.altKey) return;

  if (appState.viewMode === "FOCUS" && appState.activeSceneId !== "Ch00") {
    const q = getFlatFocusQueue();
    if (q.length === 0) return;
    const curWord = q[appState.focusQueueIndex]?.wordObj;
    if (!curWord) return;

    if (e.code === "Space") {
      e.preventDefault();
      toggleFocusReveal();
    } else if (e.key === "1" || e.key === "2" || e.key === "3") {
      e.preventDefault();
      setSingleWordState(curWord.wordLower, parseInt(e.key, 10), true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepFocusQueue(-1, false);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepFocusQueue(1, false);
    }
    return;
  }

  // Hovered Word Row Shortcuts: 1 (Safe) / 2 (Hazy) / 3 (Gap + auto-basket) / Space (human pronunciation)
  if (appState.viewMode === "TREE" && appState.hoveredWordLower) {
    if (e.key === "1" || e.key === "2" || e.key === "3") {
      e.preventDefault();
      setSingleWordState(appState.hoveredWordLower, parseInt(e.key, 10), false);
    } else if (e.code === "Space") {
      e.preventDefault();
      speakEnglishWord(appState.hoveredWordRaw || appState.hoveredWordLower);
    }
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

  const deltaBtn = document.getElementById("btn-delta-toggle");
  if (deltaBtn && deltaBtn.addEventListener) {
    deltaBtn.addEventListener("click", toggleDeltaOnly);
  }
  const uploadInp = document.getElementById("inp-mahavivo-upload");
  if (uploadInp && uploadInp.addEventListener) {
    uploadInp.addEventListener("change", handleMahavivoFilesUpload);
  }

  setupHoverPinPopovers();
  setupDynamicIslandEvents();
  if (typeof applyDeclarativeCopy === "function") applyDeclarativeCopy();
  initSeedDecks();
  renderAll();
  if (!window.PREBAKED_MASTER_WORDS) { syncAllMahavivoWordlists(false); }
});
