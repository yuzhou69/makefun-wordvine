// Staged scenes for the entry's screenshots, behind ?shot=title|play|bloom|end.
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
 * Build the named scene: { screen, game, inputText, banner } — screen is
 * 'title', 'play' or 'over'; banner asks main.js to show the bloom banner.
 */
export function buildScene(name) {
  if (name === 'play') {
    // Mid-round: CAT grew to CART and TRACK, the player is halfway through
    // typing TRACKS, the hint has woken up and the sun is past halfway.
    const game = playChain('cat', ['cart', 'track']);
    game.linkTime = 8;
    game.timeLeft = game.linkBudget * 0.62;
    return { screen: 'play', game, inputText: 'trac', banner: false };
  }
  if (name === 'bloom') {
    // The fifth link has just bloomed: SUN grew through RUNS, TURNS, TUNERS
    // and SNOUTER into COUNTERS, which scores double.
    const game = playChain('sun', ['runs', 'turns', 'tuners', 'snouter', 'counters']);
    game.timeLeft = game.linkBudget * 0.85;
    return { screen: 'play', game, inputText: '', banner: true };
  }
  if (name === 'end') {
    // A finished vine: the SUN chain grown all the way to INTRODUCES, a
    // 10-letter word that cannot grow — so the vine crowns it.
    const game = playChain('sun', ['runs', 'turns', 'tuners', 'snouter', 'counters', 'countries', 'introduces']);
    return { screen: 'over', game, inputText: '', banner: false };
  }
  return { screen: 'title', game: null, inputText: '', banner: false };
}
