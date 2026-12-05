// Wordvine's page: wires the round (game.js) to the screen — the HUD, the
// sunlight bar, the vine, the letter tiles and the two overlay screens — and
// runs the live loop. With ?shot=<scene> it instead stages one fixed scene
// from scenes.js and sets window.__shotReady for the screenshot.

import { findHint, pickSeed } from './dictionary.js';
import { createGame, currentWord, submit, tick } from './game.js';
import { LetterInput } from './input.js';
import { buildScene } from './scenes.js';
import { bloomSound, plantSound, rejectSound, sunsetSound } from './sound.js';
import { renderVine } from './vine.js';

const els = {
  score: document.getElementById('score'),
  links: document.getElementById('links'),
  longest: document.getElementById('longest'),
  sunbar: document.getElementById('sunbar'),
  sunfill: document.getElementById('sunfill'),
  vine: document.getElementById('vine'),
  stem: document.getElementById('stem'),
  tip: document.getElementById('tip'),
  message: document.getElementById('message'),
  tiles: document.getElementById('tiles'),
  hint: document.getElementById('hint'),
  banner: document.getElementById('bloom-banner'),
  titleScreen: document.getElementById('title-screen'),
  overScreen: document.getElementById('over-screen'),
  overTitle: document.getElementById('over-title'),
  overLine: document.getElementById('over-line'),
  overScore: document.getElementById('over-score'),
  overLinks: document.getElementById('over-links'),
  overLongest: document.getElementById('over-longest'),
  overChain: document.getElementById('over-chain'),
  startButton: document.getElementById('start-button'),
  againButton: document.getElementById('again-button'),
};

let game = null;
let hintCache = { word: '', level: 0, html: '' };
let bannerTimer = null;

const input = new LetterInput(
  els.tiles,
  () => {},
  (text) => plant(text),
);

function setMessage(html, kind = '') {
  els.message.innerHTML = html;
  els.message.className = kind;
}

function growPrompt() {
  return `Grow from <b>${currentWord(game).toUpperCase()}</b> — one more letter.`;
}

function renderHud() {
  els.score.textContent = String(game.score);
  els.links.textContent = String(game.links);
  els.longest.textContent = game.longest.toUpperCase();
}

function renderSun() {
  const fraction = Math.max(0, game.timeLeft / game.linkBudget);
  els.sunfill.style.width = `${fraction * 100}%`;
  els.sunbar.classList.toggle('low', fraction < 0.3);
}

function renderHint() {
  if (game.status !== 'playing') {
    els.hint.innerHTML = '&nbsp;';
    return;
  }
  const level = game.linkTime >= 12 ? 2 : game.linkTime >= 6 ? 1 : 0;
  const word = currentWord(game);
  if (level === 0) {
    els.hint.innerHTML = '&nbsp;';
    hintCache = { word, level, html: '' };
    return;
  }
  if (hintCache.word === word && hintCache.level === level) {
    els.hint.innerHTML = hintCache.html;
    return;
  }
  const hint = findHint(word);
  let html = '&nbsp;';
  if (hint !== null) {
    // Hints are free, and short: the letter first, then the whole word.
    html =
      level === 1
        ? `The vine whispers: try adding <b>${hint.letter.toUpperCase()}</b>.`
        : `The vine whispers: <b>${hint.word.toUpperCase()}</b> grows from here.`;
  }
  hintCache = { word, level, html };
  els.hint.innerHTML = html;
}

function renderAll() {
  renderHud();
  renderSun();
  renderHint();
  renderVine(els.vine, els.stem, els.tip, game.chain, game.status !== 'playing');
}

function showBanner() {
  els.banner.style.display = 'block';
  if (bannerTimer !== null) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    els.banner.style.display = 'none';
  }, 1700);
}

function plant(text) {
  if (game === null || game.status !== 'playing') return;
  const event = submit(game, text);
  if (event.type === 'planted') {
    if (event.bloom) {
      bloomSound();
      showBanner();
      setMessage(`<b>${event.word.toUpperCase()}</b> blooms! +${event.points} points.`, 'good');
    } else if (event.crowned) {
      bloomSound();
      setMessage(`<b>${event.word.toUpperCase()}</b> cannot grow any further — the vine crowns it! +50 crown bonus.`, 'good');
    } else {
      plantSound();
      setMessage(`+${event.points} — <b>${event.word.toUpperCase()}</b> planted. ${growPrompt()}`, 'good');
    }
    if (game.status === 'playing') {
      input.retarget(currentWord(game));
    } else {
      input.stop();
      renderAll();
      setTimeout(showOver, 1100);
      return;
    }
  } else if (event.type === 'rejected') {
    rejectSound();
    input.shake();
    setMessage(event.message, 'bad');
    if (game.status !== 'playing') {
      input.stop();
      renderAll();
      setTimeout(showOver, 700);
      return;
    }
  }
  renderAll();
}

function showOver() {
  const grown = game.status === 'grown';
  els.overTitle.textContent = grown ? 'Fully grown!' : 'The sun has set';
  els.overLine.innerHTML = grown
    ? `<b>${game.longest.toUpperCase()}</b> cannot grow any further — the vine crowns it. What a way to finish.`
    : `Your vine ran out of sunlight under <b>${currentWord(game).toUpperCase()}</b>.`;
  els.overScore.textContent = String(game.score);
  els.overLinks.textContent = String(game.links);
  els.overLongest.textContent = game.longest.toUpperCase();
  els.overChain.innerHTML = '';
  game.chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      els.overChain.appendChild(arrow);
    }
    const leaf = document.createElement('span');
    leaf.className = 'mini-leaf';
    leaf.textContent = word.toUpperCase();
    els.overChain.appendChild(leaf);
  });
  els.overScreen.classList.remove('hidden');
}

let loopRunning = false;
let lastStamp = 0;

function loop(stamp) {
  if (!loopRunning) return;
  const dt = Math.min(0.1, (stamp - lastStamp) / 1000 || 0);
  lastStamp = stamp;
  if (game !== null && game.status === 'playing') {
    tick(game, dt);
    renderSun();
    renderHint();
    if (game.status !== 'playing') {
      sunsetSound();
      input.stop();
      renderAll();
      setTimeout(showOver, 700);
    }
  }
  if (loopRunning) requestAnimationFrame(loop);
}

function startGame() {
  els.titleScreen.classList.add('hidden');
  els.overScreen.classList.add('hidden');
  els.banner.style.display = 'none';
  game = createGame(pickSeed(Math.random));
  hintCache = { word: '', level: 0, html: '' };
  setMessage(`Your seed is <b>${currentWord(game).toUpperCase()}</b>. ${growPrompt()}`);
  input.begin(currentWord(game));
  renderAll();
  if (!loopRunning) {
    loopRunning = true;
    lastStamp = performance.now();
    requestAnimationFrame(loop);
  }
}

els.startButton.addEventListener('click', startGame);
els.againButton.addEventListener('click', startGame);
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  const titleUp = !els.titleScreen.classList.contains('hidden');
  const overUp = !els.overScreen.classList.contains('hidden');
  if (titleUp || overUp) startGame();
});
window.addEventListener('resize', () => {
  if (game !== null) renderAll();
});

// ---- staged screenshot scenes (?shot=title|play|bloom|end) ----

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot !== null) {
  document.body.classList.add('shot');
  const scene = buildScene(shot);
  loopRunning = false;
  if (scene.screen === 'title') {
    // The title screen is the page's default state; nothing to stage.
  } else {
    els.titleScreen.classList.add('hidden');
    game = scene.game;
    input.begin(currentWord(game));
    if (scene.inputText !== '') input.setText(scene.inputText);
    input.stop();
    if (scene.banner) els.banner.style.display = 'block';
    if (scene.screen === 'play') {
      setMessage(
        scene.inputText !== ''
          ? growPrompt()
          : `<b>${currentWord(game).toUpperCase()}</b> blooms! Double points. ${growPrompt()}`,
        scene.inputText !== '' ? '' : 'good',
      );
    }
    renderAll();
    if (scene.screen === 'over') showOver();
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}
