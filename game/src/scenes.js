// Staged scenes for the entry's screenshots, behind ?shot=title|play|bloom|oops|end.
// Each scene is a real position reached by playing the real rules (game.js
// submit calls on real dictionary words), with the clock set by hand, so a
// screenshot shows the game exactly as a player would meet it — the same
// seed always stages the same frame.

import { createGame, submit } from './game.js';

/** Play `words` onto a fresh game on `seed`, asserting each one plants. */
function playChain(seed, words) {
  const game = createGame(seed);
  for (const word of words) {
    const event = submit(game, word);
    if (event.type !== 'planted') {
      throw new Error(`scene chain broke at ${word}: ${event.type} ${event.message ?? ''}`);
    }
  }
  return game;
}

/**
 * Build the named scene: { screen, game, inputText, banner, message,
 * messageKind } — screen is 'title', 'play' or 'over'; banner asks main.js
 * to show the bloom banner; message, when present, is the line main.js
 * puts over the tiles (the bloom line, or a refusal and its reason).
 */
export function buildScene(name) {
  if (name === 'play') {
    // The cover frame: the SUN vine at full stretch — five links grown,
    // COUNTERS still pink from its bloom, the player halfway through
    // typing COUNTRI- toward COUNTRIES, the free letter hint awake and
    // the sun sunk to 40% and reddening.
    const game = playChain('sun', ['runs', 'turns', 'tuners', 'snouter', 'counters']);
    game.linkTime = 8;
    game.timeLeft = game.linkBudget * 0.40;
    return { screen: 'play', game, inputText: 'countr', banner: false };
  }
  if (name === 'bloom') {
    // The fifth link has just bloomed: SUN grew through RUNS, TURNS, TUNERS
    // and SNOUTER into COUNTERS, which scores double.
    const game = playChain('sun', ['runs', 'turns', 'tuners', 'snouter', 'counters']);
    game.timeLeft = game.linkBudget * 0.7;
    return { screen: 'play', game, inputText: '', banner: true };
  }
  if (name === 'oops') {
    // A refusal, staged by really submitting the wrong word: TRUSTS is
    // the right length for TURNS but drops its N, so the game refuses it
    // and says exactly why, in words a player can act on.
    const game = playChain('sun', ['runs', 'turns']);
    const event = submit(game, 'trusts');
    if (event.type !== 'rejected') {
      throw new Error(`oops scene: TRUSTS was not rejected (${event.type})`);
    }
    game.linkTime = 3;
    game.timeLeft = game.linkBudget * 0.55;
    return { screen: 'play', game, inputText: 'trusts', banner: false, message: event.message, messageKind: 'bad' };
  }
  if (name === 'end') {
    // A finished vine: the SUN chain grown all the way to INTRODUCES, a
    // 10-letter word that cannot grow — so the vine crowns it.
    const game = playChain('sun', ['runs', 'turns', 'tuners', 'snouter', 'counters', 'countries', 'introduces']);
    return { screen: 'over', game, inputText: '', banner: false };
  }
  return { screen: 'title', game: null, inputText: '', banner: false };
}
