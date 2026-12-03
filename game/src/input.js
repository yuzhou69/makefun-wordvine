// The letter tiles the player types into. Keyboard input only (desktop
// Chrome, per the game's controls): letters fill the tiles, Backspace plucks
// the last one, Enter plants the word. The tile holding the one new letter —
// the letter that is not in the current word — glows gold once the word is
// full length, so the player can see the twist land before planting.

import { addedLetter } from './dictionary.js';

export class LetterInput {
  /**
   * @param tilesEl the element that holds the tiles
   * @param onChange called with the current text after every edit
   * @param onSubmit called when Enter is pressed
   */
  constructor(tilesEl, onChange, onSubmit) {
    this.tilesEl = tilesEl;
    this.onChange = onChange;
    this.onSubmit = onSubmit;
    this.text = '';
    this.targetWord = '';
    this.active = false;
    this.boundKeyDown = (event) => this.handleKey(event);
  }

  /** Start listening, aiming at words one letter longer than `currentWord`. */
  begin(currentWord) {
    this.targetWord = currentWord;
    this.text = '';
    this.active = true;
    document.addEventListener('keydown', this.boundKeyDown);
    this.render();
  }

  /** Aim at a new current word after a successful plant. */
  retarget(currentWord) {
    this.targetWord = currentWord;
    this.text = '';
    this.render();
    this.onChange(this.text);
  }

  /** Stop listening (title and game-over screens own the keyboard then). */
  stop() {
    this.active = false;
    document.removeEventListener('keydown', this.boundKeyDown);
  }

  /** Set the text directly (the screenshot scenes stage a half-typed word). */
  setText(text) {
    this.text = text.slice(0, this.maxLength());
    this.render();
  }

  maxLength() {
    return this.targetWord.length + 1;
  }

  handleKey(event) {
    if (!this.active) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.onSubmit(this.text);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      if (this.text.length > 0) {
        this.text = this.text.slice(0, -1);
        this.render();
        this.onChange(this.text);
      }
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (this.text.length < this.maxLength()) {
        this.text += event.key.toLowerCase();
        this.render();
        this.onChange(this.text);
      }
    }
  }

  shake() {
    this.tilesEl.classList.remove('shake');
    void this.tilesEl.offsetWidth;
    this.tilesEl.classList.add('shake');
  }

  render() {
    const max = this.maxLength();
    const added = this.text.length === max ? addedLetter(this.targetWord, this.text) : null;
    this.tilesEl.innerHTML = '';
    let marked = false;
    for (let i = 0; i < max; i += 1) {
      const tile = document.createElement('div');
      const ch = this.text[i];
      if (ch === undefined) {
        tile.className = 'tile empty';
        tile.textContent = '·';
      } else {
        tile.className = 'tile';
        tile.textContent = ch.toUpperCase();
        if (added !== null && !marked && ch === added) {
          tile.classList.add('new-letter');
          marked = true;
        }
      }
      this.tilesEl.appendChild(tile);
    }
  }
}
