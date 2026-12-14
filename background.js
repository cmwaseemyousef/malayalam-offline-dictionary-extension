const MENU_ID = 'translate-to-malayalam';
const MENU_TITLE = 'Translate selection to മലയാളം';

let dictionaryCache = null;
let dictionaryPromise = null;

/**
 * Loads and caches the offline dictionary.json inside the service worker.
 */
async function getDictionary() {
  if (dictionaryCache) {
    return dictionaryCache;
  }
  if (!dictionaryPromise) {
    dictionaryPromise = fetch(chrome.runtime.getURL('dictionary.json'))
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load dictionary.json (${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        dictionaryCache = data;
        return dictionaryCache;
      })
      .catch((err) => {
        dictionaryPromise = null;
        throw err;
      });
  }
  return dictionaryPromise;
}

/**
 * Cleans selected text by normalizing curly quotes, collapsing whitespace,
 * and stripping leading/trailing punctuation while keeping internal hyphens/apostrophes.
 */
function cleanSelection(rawText) {
  const collapsed = (rawText || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip surrounding non-alphanumeric punctuation (e.g., quotes, commas, periods, brackets)
  const stripped = collapsed.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9']+$/g, '');
  return stripped || collapsed;
}

/**
 * Generates ordered stem/root candidates for a single English word
 * when the exact lowercase form is absent from the dictionary.
 */
function generateStemCandidates(word) {
  const candidates = [];
  const seen = new Set([word]);

  const add = (candidate) => {
    if (candidate && candidate.length >= 2 && !seen.has(candidate)) {
      seen.add(candidate);
      candidates.push(candidate);
    }
  };

  // Possessives: cat's -> cat, dogs' -> dogs / dog
  if (word.endsWith("'s") && word.length > 3) {
    add(word.slice(0, -2));
  } else if (word.endsWith("s'") && word.length > 3) {
    add(word.slice(0, -1));
    add(word.slice(0, -2));
  }

  // Strip trailing apostrophe if any remained
  if (word.endsWith("'") && word.length > 2) {
    add(word.slice(0, -1));
  }

  // Plurals / 3rd-person singular: -ies, -ves, -es, -s
  if (word.endsWith('ies') && word.length > 4) {
    add(word.slice(0, -3) + 'y');
  }
  if (word.endsWith('ves') && word.length > 4) {
    add(word.slice(0, -3) + 'f');
    add(word.slice(0, -3) + 'fe');
  }
  if (word.endsWith('es') && word.length > 3) {
    const sibilantOrO = /(ches|shes|sses|xes|zes|oes)$/.test(word);
    if (sibilantOrO) {
      add(word.slice(0, -2));
      add(word.slice(0, -1));
    } else {
      add(word.slice(0, -1));
      add(word.slice(0, -2));
    }
  } else if (word.endsWith('s') && !word.endsWith('ss') && word.length > 2) {
    add(word.slice(0, -1));
  }

  // Past tense / past participle: -ied, -ed
  const isSingleCvc = (s) => /^[^aeiouy]*[aeiou][bcdfghjklmnpqrstvz]$/.test(s);

  if (word.endsWith('ied') && word.length > 4) {
    add(word.slice(0, -3) + 'y');
  }
  if (word.endsWith('ed') && word.length > 3) {
    const stem2 = word.slice(0, -2);
    const stem1 = word.slice(0, -1);

    // Handle doubled final consonant (e.g. stopped -> stop, chatted -> chat)
    if (
      word.length > 4 &&
      stem2.length >= 3 &&
      stem2[stem2.length - 1] === stem2[stem2.length - 2] &&
      !['l', 's', 'z', 'f'].includes(stem2[stem2.length - 1])
    ) {
      add(stem2.slice(0, -1));
      add(stem2);
      add(stem1);
    } else if (isSingleCvc(stem2)) {
      // e.g. hoped -> hope (before hop), mated -> mate (before mat)
      add(stem1);
      add(stem2);
    } else {
      add(stem2);
      if (stem2.length >= 3 && stem2[stem2.length - 1] === stem2[stem2.length - 2]) {
        add(stem2.slice(0, -1));
      }
      add(stem1);
    }
  }

  // Present participle / gerund: -ying, -ing
  if (word.endsWith('ying') && word.length > 4) {
    add(word.slice(0, -4) + 'ie');
    add(word.slice(0, -3));
  }
  if (word.endsWith('ing') && word.length > 4) {
    const stem = word.slice(0, -3);
    // Handle doubled final consonant (e.g. running -> run, chatting -> chat)
    if (
      stem.length >= 3 &&
      stem[stem.length - 1] === stem[stem.length - 2] &&
      !['l', 's', 'z', 'f'].includes(stem[stem.length - 1])
    ) {
      add(stem.slice(0, -1));
      add(stem);
      add(stem + 'e');
    } else if (isSingleCvc(stem)) {
      // e.g. coding -> code (before cod), hoping -> hope (before hop)
      add(stem + 'e');
      add(stem);
    } else {
      add(stem);
      add(stem + 'e');
      if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
        add(stem.slice(0, -1));
      }
    }
  }

  // Comparatives, superlatives, and adverbs: -er, -est, -ly
  if (word.endsWith('ier') && word.length > 4) {
    add(word.slice(0, -3) + 'y');
  }
  if (word.endsWith('er') && word.length > 3) {
    const stem = word.slice(0, -2);
    add(stem);
    add(stem + 'e');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      add(stem.slice(0, -1));
    }
  }
  if (word.endsWith('iest') && word.length > 5) {
    add(word.slice(0, -4) + 'y');
  }
  if (word.endsWith('est') && word.length > 4) {
    const stem = word.slice(0, -3);
    add(stem);
    add(stem + 'e');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      add(stem.slice(0, -1));
    }
  }
  if (word.endsWith('ily') && word.length > 4) {
    add(word.slice(0, -3) + 'y');
  }
  if (word.endsWith('ly') && word.length > 3) {
    add(word.slice(0, -2));
    add(word.slice(0, -2) + 'le');
  }

  return candidates;
}

/**
 * Looks up a word or phrase in the offline dictionary with normalization fallback.
 */
function lookupTranslation(rawSelection, dictionary) {
  const displayWord = cleanSelection(rawSelection);
  const lower = displayWord.toLowerCase();

  if (!lower) {
    return {
      query: rawSelection.trim(),
      matchedWord: null,
      entries: null,
      found: false
    };
  }

  // 1. Exact case-insensitive match
  if (Object.prototype.hasOwnProperty.call(dictionary, lower)) {
    return {
      query: displayWord,
      matchedWord: lower,
      entries: dictionary[lower],
      found: true
    };
  }

  // 2. Try suffix/inflection normalization for single words (and possessive phrases)
  const candidates = lower.includes(' ')
    ? (lower.endsWith("'s") ? [lower.slice(0, -2)] : [])
    : generateStemCandidates(lower);

  for (const candidate of candidates) {
    if (Object.prototype.hasOwnProperty.call(dictionary, candidate)) {
      return {
        query: displayWord,
        matchedWord: candidate,
        entries: dictionary[candidate],
        found: true
      };
    }
  }

  return {
    query: displayWord,
    matchedWord: null,
    entries: null,
    found: false
  };
}

/**
 * Sends a message to the tab's content script, injecting it first if the tab
 * was already open prior to extension installation/reload.
 */
async function deliverTranslation(tabId, payload) {
  const message = { type: 'SHOW_TRANSLATION', payload };
  try {
    await chrome.tabs.sendMessage(tabId, message);
  } catch (_err) {
    await chrome.scripting.insertCSS({
      target: { tabId },
      files: ['styles.css']
    });
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
    await chrome.tabs.sendMessage(tabId, message);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: MENU_TITLE,
      contexts: ['selection']
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab || typeof tab.id !== 'number') {
    return;
  }

  const selectionText = info.selectionText || '';
  if (!selectionText.trim()) {
    return;
  }

  try {
    const dictionary = await getDictionary();
    const payload = lookupTranslation(selectionText, dictionary);
    await deliverTranslation(tab.id, payload);
  } catch (err) {
    console.error('Malayalam Offline Translator error:', err);
  }
});
