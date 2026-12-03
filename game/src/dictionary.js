// The Wordvine dictionary: expands the prefix-compressed word list, indexes
// every word's children (the words that grow from it by one letter), and
// answers the questions the game asks — is this a word, what letter was
// added, which letters are missing, and what is a good next word to hint at.

import { SEED_WORDS, WORD_BLOB } from './words.js';

/** Expand the prefix-compressed blob back into the full word list. */
function expandBlob(blob) {
  const words = [];
  let prev = '';
  for (const token of blob.split(' ')) {
    const first = token.charCodeAt(0);
    if (first >= 48 && first <= 57) {
      const shared = first - 48;
      prev = prev.slice(0, shared) + token.slice(1);
    } else {
      prev = token;
    }
    words.push(prev);
  }
  return words;
}

const WORD_LIST = expandBlob(WORD_BLOB);
const WORD_SET = new Set(WORD_LIST);
const SEEDS = SEED_WORDS.split(' ');

/** The sorted-letter signature of a word: two words are anagrams when these match. */
export function letterKey(word) {
  return [...word].sort().join('');
}

/** Every key made by removing one letter from the word's sorted letters. */
function minusOneKeys(word) {
  const sorted = [...word].sort();
  const keys = new Set();
  for (let i = 0; i < sorted.length; i += 1) {
    keys.add(sorted.slice(0, i).join('') + sorted.slice(i + 1).join(''));
  }
  return keys;
}

// Children index: (length, letterKey) -> the words one letter longer that
// contain the keyed word's letters. Built once from the whole list.
const CHILDREN = new Map();
for (const word of WORD_LIST) {
  if (word.length <= 3) continue;
  for (const parentKey of minusOneKeys(word)) {
    const slot = `${word.length - 1}:${parentKey}`;
    let list = CHILDREN.get(slot);
    if (list === undefined) {
      list = [];
      CHILDREN.set(slot, list);
    }
    list.push(word);
  }
}

/** Every dictionary word that grows from `word` by exactly one letter. */
export function childrenOf(word) {
  return CHILDREN.get(`${word.length}:${letterKey(word)}`) ?? [];
}

// Depth: the longest word reachable from a word, computed long words first.
// Hints prefer children with the deepest future, so a hint never walks the
// player into a dead end while a better branch exists.
const DEPTH = new Map();
for (let length = 10; length >= 3; length -= 1) {
  for (const word of WORD_LIST) {
    if (word.length !== length) continue;
    let best = length;
    for (const child of childrenOf(word)) {
      const childDepth = DEPTH.get(child) ?? child.length;
      if (childDepth > best) best = childDepth;
    }
    DEPTH.set(word, best);
  }
}

/** The longest word length reachable from `word` (its own length if it cannot grow). */
export function depthOf(word) {
  return DEPTH.get(word) ?? word.length;
}

export function isWord(word) {
  return WORD_SET.has(word);
}

export function wordCount() {
  return WORD_LIST.length;
}

/**
 * The letter `next` adds to `word`, or null when `next` is not `word` plus
 * exactly one letter (wrong length, or a letter of `word` is missing).
 */
export function addedLetter(word, next) {
  if (next.length !== word.length + 1) return null;
  const counts = new Map();
  for (const ch of word) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  let added = null;
  for (const ch of next) {
    const left = counts.get(ch) ?? 0;
    if (left > 0) {
      counts.set(ch, left - 1);
    } else if (added === null) {
      added = ch;
    } else {
      return null;
    }
  }
  for (const left of counts.values()) if (left > 0) return null;
  return added;
}

/** The letters of `word` that `next` fails to carry (for a helpful message). */
export function missingLetters(word, next) {
  const counts = new Map();
  for (const ch of next) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  const missing = [];
  for (const ch of word) {
    const left = counts.get(ch) ?? 0;
    if (left > 0) counts.set(ch, left - 1);
    else missing.push(ch.toUpperCase());
  }
  return missing;
}

/**
 * A hint for the current word: the child with the deepest future (ties broken
 * alphabetically, so the hint is stable), as { word, letter } — or null when
 * the word cannot grow.
 */
export function findHint(word) {
  const kids = childrenOf(word);
  if (kids.length === 0) return null;
  let best = null;
  for (const kid of kids) {
    if (
      best === null ||
      depthOf(kid) > depthOf(best) ||
      (depthOf(kid) === depthOf(best) && kid < best)
    ) {
      best = kid;
    }
  }
  return { word: best, letter: addedLetter(word, best) };
}

/** A random seed word whose chain can reach a long word. `rand` returns [0, 1). */
export function pickSeed(rand) {
  return SEEDS[Math.floor(rand() * SEEDS.length) % SEEDS.length];
}
