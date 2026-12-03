/* ============================================================================
   2-STAGE MORPHOLOGICAL & SCENE TREE COMPILER (BROWSER + OFFLINE UNIFIED)
   1. Parses mahavivo/english-wordlists raw TXT files (UTF-8 / GB18030 safe)
   2. Stage 1: Assigns words to intact 135 Core Root Derivative Trees in Primary Scene
   3. Stage 2: Folds remaining words into Derivational Stem Trees + Scene Micro-Clusters
   ============================================================================ */

function buildDeckSourcesMap() {
  if (typeof getConfiguredDecks === "function") {
    const map = {};
    getConfiguredDecks().forEach(d => { map[d.id] = d; });
    return map;
  }
  return {
    cet4: {
      id: "cet4",
      title: "四级 (CET4_edited.txt)",
      shortLabel: "CET-4",
      shortBadge: "CET4",
      level: "CET4",
      bitMask: 1,
      deltaExclude: [],
      filename: "CET4_edited.txt",
      urls: [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET4_edited.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET4_edited.txt"
      ]
    },
    cet6: {
      id: "cet6",
      title: "六级 (CET6_edited.txt)",
      shortLabel: "CET-6",
      shortBadge: "CET6",
      level: "CET6",
      bitMask: 2,
      deltaExclude: ["cet4"],
      filename: "CET6_edited.txt",
      urls: [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET6_edited.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET6_edited.txt"
      ]
    },
    toefl: {
      id: "toefl",
      title: "托福 (TOEFL.txt)",
      shortLabel: "TOEFL",
      shortBadge: "TOEFL",
      level: "TOEFL",
      bitMask: 4,
      deltaExclude: ["cet4", "cet6"],
      filename: "TOEFL.txt",
      urls: [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL.txt"
      ]
    },
    toefl_pure: {
      id: "toefl_pure",
      title: "托福独有 (TOEFL_delete_CET4+6.txt)",
      shortLabel: "TOEFL+",
      shortBadge: "TOEFL+",
      level: "TOEFL_PURE",
      bitMask: 8,
      deltaExclude: [],
      filename: "TOEFL_delete_CET4+6.txt",
      urls: [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL_delete_CET4%2B6.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL_delete_CET4%2B6.txt"
      ]
    }
  };
}

const MAHAVIVO_SOURCES = buildDeckSourcesMap();

function getCompilerScenesMeta() {
  if (typeof getMergedScenesMeta === "function") return getMergedScenesMeta();
  return window.SCENE_CHAPTERS_META || [];
}

const KNOWN_LATIN_PREFIXES = [
  "contra", "counter", "circum", "inter", "trans", "super", "under", "multi", "micro",
  "over", "anti", "para", "auto", "tele", "post", "fore", "with",
  "pre", "pro", "sub", "suc", "sup", "sur", "abs", "con", "com", "col", "cor",
  "per", "dis", "non", "mis", "mal", "out", "sym", "syn", "bio",
  "re", "ex", "in", "im", "il", "ir", "ad", "ac", "af", "ag", "ap", "as", "at",
  "ab", "de", "un", "co", "ob", "oc", "of", "op", "se", "di", "en", "em"
];

const UNAMBIGUOUS_LONG_STEMS = new Set([
  "tract", "struct", "ject", "press", "rupt", "strain", "strict", "string", "flict",
  "tact", "tegr", "sect", "trud", "scend", "sult", "port", "duct", "vert", "vers",
  "pend", "pens", "curs", "ceed", "cess", "grad", "gress", "flect", "flex", "plic",
  "plex", "volv", "volut", "tort", "spers", "spars", "greg", "junct", "solv", "solut",
  "clud", "clus", "claus", "frag", "fract", "spect", "spic", "audit", "sens", "phen",
  "phas", "monit", "clar", "lumin", "lustr", "cand", "path", "spir", "anim", "cept",
  "ceiv", "cogn", "gnos", "cred", "memor", "cert", "cern", "lect", "sumpt", "prehend",
  "dict", "scrib", "script", "loqu", "locu", "claim", "clam", "fess", "nounc", "quest",
  "quir", "quis", "sign", "graph", "gram", "spond", "spons", "sist", "stit", "stat",
  "tain", "tend", "tens", "sess", "cumb", "serv", "trib", "found", "fund", "form",
  "fect", "cresc", "gener", "mens", "meas", "termin", "porti", "ordin", "norm", "oper",
  "labor", "jur", "jud", "rect", "legis", "vail", "preci", "prais", "crit", "cris",
  "crim", "stinct", "stim", "mand", "mend", "domin", "polit", "soci", "tempor", "chron",
  "mort", "medi"
]);

function decodeSmartArrayBuffer(buf) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch (_) {
    try {
      return new TextDecoder("gb18030").decode(buf);
    } catch (e2) {
      return new TextDecoder("utf-8").decode(buf);
    }
  }
}

/**
 * Parses any mahavivo/english-wordlists TXT file or CSV/TSV wordlist into normalized entries.
 */
function parseMahavivoText(rawText, defaultLevel) {
  const lines = String(rawText || "").replace(/^\uFEFF/, "").split(/\r?\n/);
  const map = new Map();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith("#")) continue;
    // Skip single-letter alphabet headers ("A" .. "Z") and pure Chinese title lines
    if (/^[A-Z]$/.test(line) || /^[\u4e00-\u9fff]/.test(line)) continue;

    // Tab or CSV support if user uploads custom CSV
    if (line.includes("\t")) {
      const parts = line.split("\t").map(s => s.trim());
      if (parts[0] && /^[a-zA-Z][a-zA-Z'/-]{0,30}$/.test(parts[0])) {
        const w = parts[0].split("/")[0].trim();
        if (w.toLowerCase() === "word") continue;
        let phon = "";
        let mean = "";
        if (parts.length >= 3 && /^[\[/]/.test(parts[1])) {
          phon = parts[1];
          mean = parts.slice(2).join(" ");
        } else {
          mean = parts.slice(1).join(" ");
        }
        const key = w.toLowerCase();
        if (!map.has(key)) {
          map.set(key, { word: w, wordLower: key, phonetic: phon, meaning: mean || "考纲核心词", level: defaultLevel });
        }
        continue;
      }
    }

    // Standard mahavivo TXT line:
    // Pattern A: word [phonetic] definition...
    // Pattern B: word pos. definition...
    const mPhon = line.match(/^([a-zA-Z][a-zA-Z'/-]{0,28})\s+(\[[^\]]+\]|\/[^\/]+\/)\s*(.*)$/);
    if (mPhon) {
      const headword = mPhon[1].split("/")[0].trim();
      if (headword.length >= 1) {
        const key = headword.toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            word: headword,
            wordLower: key,
            phonetic: mPhon[2].trim(),
            meaning: (mPhon[3] || "").trim() || "考纲核心词",
            level: defaultLevel
          });
        }
      }
      continue;
    }

    const mPlain = line.match(/^([a-zA-Z][a-zA-Z'/-]{0,28})(?:\s+(.+))?$/);
    if (mPlain) {
      const headword = mPlain[1].split("/")[0].trim();
      const rest = (mPlain[2] || "").trim();
      // Skip single capital header or header lines like "CET4 ..."
      if (!rest && headword.length <= 1) continue;
      const key = headword.toLowerCase();
      if (key === "word" || key === "vocabulary") continue;
      if (!map.has(key)) {
        map.set(key, {
          word: headword,
          wordLower: key,
          phonetic: "",
          meaning: rest || "考纲收录词",
          level: defaultLevel
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.wordLower.localeCompare(b.wordLower));
}

/**
 * Builds fast morphological matchers from window.ROOTS_META_135.
 */
function createMorphEngine() {
  const rootsMeta = window.ROOTS_META_135 || [];
  const exactWordToRootId = new Map();
  const stemRules = [];

  rootsMeta.forEach(rm => {
    (rm.knownWords || []).forEach(w => {
      if (!exactWordToRootId.has(w)) {
        exactWordToRootId.set(w, rm.rootId);
      }
    });
    (rm.stems || []).forEach(st => {
      stemRules.push({
        stem: st,
        rootId: rm.rootId,
        isLong: UNAMBIGUOUS_LONG_STEMS.has(st) || st.length >= 5
      });
    });
  });

  stemRules.sort((a, b) => b.stem.length - a.stem.length);

  function matchRootId(wordLower) {
    if (exactWordToRootId.has(wordLower)) {
      return exactWordToRootId.get(wordLower);
    }
    if (wordLower.length <= 4) return null;

    for (let i = 0; i < stemRules.length; i++) {
      const rule = stemRules[i];
      const idx = wordLower.indexOf(rule.stem);
      if (idx === -1) continue;

      if (rule.isLong && wordLower.length >= rule.stem.length + 2) {
        return rule.rootId;
      }
      // For shorter stems (3-4 chars), require either a clean Latin prefix before the stem or stem at index 0 with valid suffix
      if (wordLower.length >= rule.stem.length + 3) {
        if (idx === 0) {
          return rule.rootId;
        }
        const prefixPart = wordLower.slice(0, idx);
        if (KNOWN_LATIN_PREFIXES.includes(prefixPart)) {
          return rule.rootId;
        }
      }
    }
    return null;
  }

  return { matchRootId, rootsById: new Map(rootsMeta.map(r => [r.rootId, r])) };
}

/**
 * Computes a normalized base stem for non-135-root English word families
 * so words like govern/government/governor or economy/economic/economical group into one tree!
 */
function computeEnglishFamilyStem(wordLower) {
  if (wordLower.length <= 4) return wordLower;
  let w = wordLower;
  const suffixes = [
    "ization", "isation", "ational", "fulness", "ousness", "iveness", "ability", "ibility",
    "atively", "ionally", "alistic", "ologies",
    "ments", "ment", "ness", "tion", "sion", "ance", "ence", "ship", "hood", "able", "ible",
    "less", "ious", "eous", "ical", "ally", "ings", "ingly", "edly",
    "ive", "ous", "ful", "ity", "ist", "ism", "ize", "ise", "ify", "ate", "ent", "ant",
    "ary", "ory", "ers", "ors", "ing", "ed", "er", "or", "al", "ic", "ly", "es", "s"
  ];
  for (let pass = 0; pass < 2; pass++) {
    let changed = false;
    for (let i = 0; i < suffixes.length; i++) {
      const suf = suffixes[i];
      if (w.length - suf.length >= 4 && w.endsWith(suf)) {
        w = w.slice(0, -suf.length);
        if (w.endsWith("i")) w = w.slice(0, -1) + "y";
        if (w.length >= 5 && w[w.length - 1] === w[w.length - 2] && !"lsz".includes(w[w.length - 1])) {
          w = w.slice(0, -1);
        }
        if (w.endsWith("e") && w.length >= 5) {
          w = w.slice(0, -1);
        }
        changed = true;
        break;
      }
    }
    if (!changed) break;
  }
  if (w.endsWith("e") && w.length >= 5) {
    w = w.slice(0, -1);
  }
  return w;
}

/**
 * Scores Chinese definition text against the 11 domain Scene Chapters (falls back to Ch12).
 */
function inferSceneFromMeaning(meaningText, explicitSceneId) {
  const scenes = getCompilerScenesMeta();
  const fallbackScene = scenes.length > 0 ? scenes[scenes.length - 1].id : "Ch12";
  if (explicitSceneId && scenes.some(sc => sc.id === explicitSceneId)) {
    return explicitSceneId;
  }
  let bestScene = fallbackScene;
  let bestScore = 0;
  const text = String(meaningText || "");
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    if (sc.id === fallbackScene && (!sc.zh_keywords || sc.zh_keywords.length === 0)) continue;
    const kws = sc.zh_keywords || [];
    let score = 0;
    for (let k = 0; k < kws.length; k++) {
      if (text.includes(kws[k])) {
        score += kws[k].length >= 2 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestScene = sc.id;
    }
  }
  return bestScene;
}

/**
 * Compiles a flat list of words into Scene Chapters x (Intact Root Trees + Stem Family Trees + Micro-Clusters).
 */
function compileWordsToSceneHierarchy(rawWords, tierLookupSets) {
  const morph = createMorphEngine();
  const scenesMeta = getCompilerScenesMeta();

  // Normalize & enrich level tags (CET4 / CET6+ / 纯TOEFL)
  const sortedWords = rawWords.slice().map((item, idx) => {
    const wLower = (item.wordLower || item.word || "").toLowerCase().trim();
    let badge = item.level || "CET4";
    if (tierLookupSets) {
      if (tierLookupSets.cet4Set && tierLookupSets.cet4Set.has(wLower)) {
        badge = "CET4";
      } else if (tierLookupSets.cet6Set && tierLookupSets.cet6Set.has(wLower)) {
        badge = "CET6+";
      } else if (tierLookupSets.toeflPureSet && tierLookupSets.toeflPureSet.has(wLower)) {
        badge = "TOEFL+";
      } else if (badge === "TOEFL_PURE") {
        badge = "TOEFL+";
      }
    } else if (badge === "TOEFL_PURE") {
      badge = "TOEFL+";
    }

    return {
      word: item.word,
      wordLower: wLower,
      phonetic: item.phonetic || "",
      meaning: item.meaning || "",
      badge: badge,
      explicitRootId: item.root_id || null,
      explicitSceneId: item.scene_id || null
    };
  }).sort((a, b) => a.wordLower.localeCompare(b.wordLower));

  // Bucket 1: 135 Intact Core Root Trees
  const rootBuckets = new Map();
  const remainingWords = [];

  sortedWords.forEach(wObj => {
    const rId = wObj.explicitRootId || morph.matchRootId(wObj.wordLower);
    if (rId && morph.rootsById.has(rId)) {
      if (!rootBuckets.has(rId)) rootBuckets.set(rId, []);
      rootBuckets.get(rId).push(wObj);
    } else {
      remainingWords.push(wObj);
    }
  });

  // Bucket 2: Group remaining words by English Derivational Family Stem
  const stemGroups = new Map();
  remainingWords.forEach(wObj => {
    const st = computeEnglishFamilyStem(wObj.wordLower);
    if (!stemGroups.has(st)) stemGroups.set(st, []);
    stemGroups.get(st).push(wObj);
  });

  const sceneTreesMap = new Map();
  scenesMeta.forEach(sc => sceneTreesMap.set(sc.id, []));

  // Add Intact Root Trees to their Primary Scene Chapter
  Array.from(rootBuckets.keys()).sort((a, b) => a - b).forEach(rId => {
    const rm = morph.rootsById.get(rId);
    const words = rootBuckets.get(rId);
    if (!words || words.length === 0) return;
    const fallbackScId = scenesMeta.length > 0 ? scenesMeta[0].id : "Ch01";
    const scId = sceneTreesMap.has(rm.sceneId) ? rm.sceneId : fallbackScId;
    if (!sceneTreesMap.has(scId)) sceneTreesMap.set(scId, []);
    sceneTreesMap.get(scId).push({
      treeId: `root_${rId}`,
      sceneId: scId,
      kind: "root_tree",
      kindBadge: `词根 #${String(rId).padStart(3, "0")}`,
      title: `${rm.label} = ${rm.zh} (${rm.en})`,
      subtitle: (rm.formulas || []).slice(0, 3).join(" ｜ "),
      hook: rm.toeflHook ? `托福延伸：${rm.toeflHook}` : "",
      words: words
    });
  });

  // Separate multi-word Stem Family Trees (>= 2 words) vs Singletons (1 word) per scene
  const sceneSingletons = new Map();
  scenesMeta.forEach(sc => sceneSingletons.set(sc.id, []));

  stemGroups.forEach((groupWords, stemKey) => {
    const combinedMeaning = groupWords.map(g => g.meaning).join(" ");
    const explicitSc = groupWords.find(g => g.explicitSceneId)?.explicitSceneId || null;
    const targetScene = inferSceneFromMeaning(combinedMeaning, explicitSc);

    if (groupWords.length >= 2) {
      // Sort shortest base word first inside the stem tree
      groupWords.sort((a, b) => a.word.length - b.word.length || a.wordLower.localeCompare(b.wordLower));
      const headWord = groupWords[0];
      sceneTreesMap.get(targetScene).push({
        treeId: `stem_${targetScene}_${stemKey}`,
        sceneId: targetScene,
        kind: "stem_tree",
        kindBadge: "同词干",
        title: `${headWord.word} = 词干 ${stemKey}-`,
        subtitle: "",
        hook: "",
        words: groupWords
      });
    } else {
      sceneSingletons.get(targetScene).push(groupWords[0]);
    }
  });

  // Pack singletons in each scene into clean 8-word Native Semantic Micro-Clusters
  const MICRO_SIZE = typeof getRule === "function" ? getRule("compiler.microClusterSize", 8) : 8;
  scenesMeta.forEach(sc => {
    const singles = sceneSingletons.get(sc.id) || [];
    singles.sort((a, b) => a.wordLower.localeCompare(b.wordLower));
    for (let i = 0; i < singles.length; i += MICRO_SIZE) {
      const slice = singles.slice(i, i + MICRO_SIZE);
      const clusterNum = Math.floor(i / MICRO_SIZE) + 1;
      const sampleWords = slice.slice(0, 3).map(w => w.word).join(" / ");
      sceneTreesMap.get(sc.id).push({
        treeId: `micro_${sc.id}_${clusterNum}`,
        sceneId: sc.id,
        kind: "micro_cluster",
        kindBadge: `词组 #${clusterNum}`,
        title: `${sc.id} 词组 #${clusterNum} = ${sampleWords}`,
        subtitle: "",
        hook: "",
        words: slice
      });
    }
  });

  // Flatten all trees in chapter order for quick lookup
  const allTrees = [];
  scenesMeta.forEach(sc => {
    const list = sceneTreesMap.get(sc.id) || [];
    list.forEach(t => allTrees.push(t));
  });

  return {
    sortedWords,
    sceneTreesMap,
    allTrees
  };
}
