// Tiny WebAudio sounds, made from oscillators — no audio files, so the game
// stays fully offline. A soft pop when a word is planted, a low thud for a
// rejection, a little arpeggio for a bloom, a falling tone at sunset. Every
// call is guarded: no audio context, no sound, never an error.

let ctx = null;

function audio() {
  if (ctx === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (Ctor === undefined) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, startIn, duration, type = 'sine', volume = 0.12) {
  try {
    const ac = audio();
    if (ac === null) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t0 = ac.currentTime + startIn;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  } catch {
    // Sound is garnish; a silent game still plays.
  }
}

export function plantSound() {
  tone(392, 0, 0.14);
  tone(587, 0.05, 0.18);
}

export function rejectSound() {
  tone(147, 0, 0.2, 'square', 0.06);
}

export function bloomSound() {
  tone(523, 0, 0.16);
  tone(659, 0.07, 0.16);
  tone(784, 0.14, 0.16);
  tone(1047, 0.21, 0.26);
}

export function sunsetSound() {
  tone(330, 0, 0.3);
  tone(262, 0.16, 0.34);
  tone(196, 0.34, 0.5);
}
