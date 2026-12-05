// Drawing the vine: an SVG stem that curves up through the chain's leaves,
// the newest leaf ringed in gold, each leaf's newly grown letter picked out
// in gold, and bloom links in pink. Only the latest leaves are drawn; older
// ones are gathered into a chip so a long vine never crowds the stage.

import { addedLetter } from './dictionary.js';
import { BLOOM_EVERY } from './game.js';

const VISIBLE = 6;

/** Where each visible leaf sits, as fractions of the wrap's size. */
function leafSpots(count, wrap) {
  const spots = [];
  const baseY = wrap.height - 64;
  const stepY = Math.min(66, (wrap.height - 150) / Math.max(1, VISIBLE - 1));
  for (let j = 0; j < count; j += 1) {
    const side = j % 2 === 0 ? -1 : 1;
    const sway = 58 + (j % 3) * 16;
    spots.push({
      x: wrap.width / 2 + side * sway,
      y: baseY - j * stepY,
      side: side < 0 ? 'side-left' : 'side-right',
    });
  }
  return spots;
}

/** A smooth stem path through the leaf centres, rooted below the stage. */
function stemPath(spots, wrap) {
  if (spots.length === 0) return '';
  const root = { x: wrap.width / 2, y: wrap.height + 10 };
  const points = [root, ...spots];
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const point = points[i];
    const midY = (prev.y + point.y) / 2;
    d += ` C ${prev.x} ${midY}, ${point.x} ${midY}, ${point.x} ${point.y}`;
  }
  return d;
}

/**
 * Render the chain into the vine wrap. `chain` is the game's word list;
 * index 0 is the seed. The growth tip (dashed slots for the next word) is
 * drawn above the newest leaf unless the game is over.
 */
export function renderVine(vineEl, stemSvg, tipEl, chain, gameOver) {
  const wrap = vineEl.parentElement.getBoundingClientRect();
  const start = Math.max(0, chain.length - VISIBLE);
  const visible = chain.slice(start);
  const spots = leafSpots(visible.length, wrap);

  stemSvg.setAttribute('viewBox', `0 0 ${wrap.width} ${wrap.height}`);
  stemSvg.innerHTML =
    `<path d="${stemPath(spots, wrap)}" fill="none" stroke="#3c7a33" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="${stemPath(spots, wrap)}" fill="none" stroke="#57a047" stroke-width="2.5" stroke-linecap="round"/>`;

  vineEl.innerHTML = '';
  if (start > 0) {
    const chip = document.createElement('div');
    chip.className = 'earlier-chip';
    chip.textContent = `⋮ ${start} earlier ${start === 1 ? 'leaf' : 'leaves'}`;
    chip.style.left = `${wrap.width / 2}px`;
    chip.style.top = '18px';
    vineEl.appendChild(chip);
  }

  visible.forEach((word, j) => {
    const index = start + j;
    const leaf = document.createElement('div');
    const isSeed = index === 0;
    const isNewest = index === chain.length - 1;
    const isBloom = !isSeed && index % BLOOM_EVERY === 0;
    leaf.className = `leaf ${spots[j].side}${isSeed ? ' seed' : ''}${isNewest ? ' newest grow' : ''}${isBloom ? ' bloom' : ''}`;
    leaf.style.left = `${spots[j].x}px`;
    leaf.style.top = `${spots[j].y}px`;
    leaf.style.fontSize = word.length >= 9 ? '18px' : '22px';

    // Growth order: a small gold number on every leaf, 1 at the seed, so the
    // chain reads bottom-to-top at a glance.
    const num = document.createElement('span');
    num.className = 'leaf-num';
    num.textContent = String(index + 1);
    leaf.appendChild(num);

    const added = isSeed ? null : addedLetter(chain[index - 1], word);
    let marked = false;
    for (const ch of word) {
      const span = document.createElement('span');
      span.textContent = ch.toUpperCase();
      if (added !== null && !marked && ch === added) {
        span.className = 'added';
        marked = true;
      }
      leaf.appendChild(span);
    }
    if (isBloom) {
      const mark = document.createElement('span');
      mark.className = 'bloom-mark';
      mark.textContent = '✿ ×2';
      leaf.appendChild(mark);
    }
    vineEl.appendChild(leaf);
  });

  // The growth tip: dashed slots showing how long the next word must be.
  tipEl.innerHTML = '';
  if (!gameOver && spots.length > 0) {
    const newest = spots[spots.length - 1];
    tipEl.style.left = `${newest.x}px`;
    tipEl.style.top = `${newest.y - 58}px`;
    const slots = chain[chain.length - 1].length + 1;
    for (let i = 0; i < slots; i += 1) {
      const slot = document.createElement('div');
      slot.className = 'tip-slot';
      tipEl.appendChild(slot);
    }
  }
}
