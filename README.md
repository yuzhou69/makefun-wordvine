[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yuzhou69/makefun-wordvine/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yuzhou69/makefun-wordvine/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordvine

Grow a vine of words. Every new word must carry **all the letters** of the word before it — **plus one new letter**. Rearrange them however you like.

Its 12,026-word dictionary is pruned so every seed can climb — and a vine can always end in glory on a **crowning word** that cannot grow any further.

![Wordvine in full stretch: a six-leaf vine with its bloom still pink, a long word half-typed, the sun sunk low and reddening](screenshots/1-cover.png)

![The fifth link blooms for double points](screenshots/2-bloom.png)

![A refused word says exactly why: TRUSTS drops the N from TURNS](screenshots/3-oops.png)

![A crowned vine, fully grown, with the whole vine still in view](screenshots/4-end.png)

Wordvine is a small, complete browser word game built for make.fun's "Build a Word Game People Want to Play" bounty. It runs in desktop Chrome from plain static files: no install, no build step, no network.

## How to play

1. **Plant.** You start from a seed word (say TEA). Type a word one letter longer that uses every letter of the last word and exactly one new one: TEA → TEAR (+R) → TRADE (+D) → CRATED (+C) → …
2. **Beat the sun.** Each link has a sunlight timer, and it drains faster the taller your vine grows. A wrong word costs 2 seconds of sun, and the game tells you exactly why it refused (wrong length, a dropped letter, or not a word).
3. **Bloom.** Every 5th link blooms and scores double. Stuck? Wait a few seconds and the vine whispers a hint — first the letter to add, which is free, then a word that grows, which costs 30 points.
4. **Crown.** Grow a word that cannot grow any further and the vine crowns it: the game ends in glory with a +50 crown bonus. Run out of sunlight and the game ends the ordinary way.

Scoring: a planted word earns 10 points per letter, doubled on a bloom. Controls: type letters, **Enter** plants the word, **Backspace** plucks a letter. Keyboard and mouse (the Start and Play Again buttons), sound effects from WebAudio oscillators — no audio files.

## Run it

Serve the `game/` folder with any static file server and open `index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Hand the entry in the way the grader does (copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only).
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged from the competition kit.
- `game/index.html` — the page: HUD, sunlight bar, the vine stage, the letter tiles, and the title and game-over screens (which carry the rules and controls).
- `game/style.css` — the whole look: a deep-green garden at dusk, cream paper cards, gold for every newly grown letter.
- `game/src/main.js` — page wiring and the live game loop.
- `game/src/game.js` — the round itself, free of DOM: chain, score, sunlight, planting rules.
- `game/src/dictionary.js` — word lookup, chain validation, hints.
- `game/src/words.js` — the dictionary data (see below).
- `game/src/vine.js` — draws the growing vine: an SVG stem, a leaf per word, the new letter in gold, blooms in pink.
- `game/src/input.js` — the letter tiles and keyboard handling.
- `game/src/sound.js` — tiny WebAudio sounds, no audio files.
- `game/src/scenes.js` — the staged scenes behind `?shot=title|play|bloom|oops|end` that the screenshots in `screenshots/` were taken from; each scene is a real position reached under the real rules.
- `screenshots/` — four captures of the game itself, 1280×480: a vine in full stretch on the cover frame, a bloom, a refusal that explains itself, and a crowned vine.

## The dictionary

`game/src/words.js` holds 12,026 English words of 3–10 letters, prefix-compressed into one string that `dictionary.js` expands. It was generated from two public word lists — the google-10000-english frequency list and the dwyl/english-words list — by keeping every common word, adding uncommon "bridge" words that connect common words into chains, and pruning anything that cannot be reached from a 3-letter seed. A word with no children is not a bug: it is a crowning word, and the game ends in glory when you grow one. The seed words dealt at the start are common 3-letter words whose chains can reach an 8-letter word, so a fresh vine always has room to grow.

## License

MIT — see `LICENSE`.
