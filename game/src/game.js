// The Wordvine round itself, with no DOM in it: the chain of words, the
// score, the sunlight timer and the rules for planting a new word. The page
// (main.js) drives it with tick() and renders what it says; the staged
// screenshot scenes drive it exactly the same way, so what a screenshot
// shows is a real position under the real rules.

import { addedLetter, childrenOf, isWord, missingLetters } from './dictionary.js';

/** Sunlight seconds for the next link: generous at the roots, tight at the top. */
export function secondsForLink(linksDone) {
  return Math.max(7, 20 - linksDone * 0.7);
}

/** Points a planted word earns before any bloom doubles it. */
export function pointsFor(word) {
  return word.length * 10;
}

export const BLOOM_EVERY = 5;
export const CROWN_BONUS = 50;
export const MISTAKE_SECONDS = 2;

/**
 * A fresh game on `seedWord`. Status flow: 'playing' until the sunlight runs
 * out ('sunset') or a planted word cannot grow any further ('grown').
 */
export function createGame(seedWord) {
  return {
    chain: [seedWord],
    score: 0,
    links: 0,
    status: 'playing',
    timeLeft: secondsForLink(0),
    linkBudget: secondsForLink(0),
    linkTime: 0,
    longest: seedWord,
    lastBloom: false,
  };
}

export function currentWord(game) {
  return game.chain[game.chain.length - 1];
}

/**
 * Try to plant `rawWord` as the next link. Returns an event describing what
 * happened; a rejection costs MISTAKE_SECONDS of sunlight and says why, in
 * words a player can act on.
 */
export function submit(game, rawWord) {
  if (game.status !== 'playing') return { type: 'ignored' };
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  const current = currentWord(game);

  if (word.length !== current.length + 1) {
    return reject(game, 'length', `Needs exactly ${current.length + 1} letters — one more than ${current.toUpperCase()}.`);
  }
  const added = addedLetter(current, word);
  if (added === null) {
    const missing = missingLetters(current, word);
    const why = missing.length > 0 ? ` — it drops the ${missing.join(', ')} from ${current.toUpperCase()}` : '';
    return reject(game, 'letters', `Every letter of ${current.toUpperCase()} must stay, plus one new one${why}.`);
  }
  if (!isWord(word)) {
    return reject(game, 'word', `${word.toUpperCase()} is not in the garden dictionary.`);
  }

  let points = pointsFor(word);
  game.links += 1;
  const bloom = game.links % BLOOM_EVERY === 0;
  if (bloom) points *= 2;
  game.score += points;
  game.chain.push(word);
  if (word.length > game.longest.length) game.longest = word;
  game.lastBloom = bloom;

  const crowned = childrenOf(word).length === 0;
  if (crowned) {
    game.score += CROWN_BONUS;
    game.status = 'grown';
  } else {
    game.linkBudget = secondsForLink(game.links);
    game.timeLeft = game.linkBudget;
    game.linkTime = 0;
  }
  return { type: 'planted', word, added, points, bloom, crowned };
}

function reject(game, reason, message) {
  game.timeLeft = Math.max(0, game.timeLeft - MISTAKE_SECONDS);
  if (game.timeLeft <= 0) game.status = 'sunset';
  return { type: 'rejected', reason, message };
}

/** Advance the sunlight timer by `dt` seconds. */
export function tick(game, dt) {
  if (game.status !== 'playing') return;
  game.timeLeft -= dt;
  game.linkTime += dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = 'sunset';
  }
}
