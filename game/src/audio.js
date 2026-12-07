// Sound effects, synthesized live with WebAudio: no audio files, no network.
// Each effect is a short envelope over one or two oscillators, so the game
// stays silent until the player first clicks (browsers require a gesture).

let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function note(freq, start, dur, type = 'sine', vol = 0.12, slideTo = null) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + dur);
  gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

export const sfx = {
  unlock() { audio(); },
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },

  click() { note(660, 0, 0.07, 'triangle', 0.08); },
  hover() { note(920, 0, 0.04, 'sine', 0.03); },
  pickup() { note(520, 0, 0.09, 'sine', 0.12); note(780, 0.07, 0.12, 'sine', 0.12); },
  use() { note(392, 0, 0.08, 'triangle', 0.1); note(523, 0.06, 0.1, 'triangle', 0.1); },
  locked() { note(140, 0, 0.12, 'square', 0.07); note(110, 0.09, 0.14, 'square', 0.07); },
  error() { note(220, 0, 0.15, 'sawtooth', 0.05, 160); },
  page() { note(1200, 0, 0.05, 'sine', 0.05, 500); note(900, 0.05, 0.06, 'sine', 0.04, 420); },
  step() { note(180, 0, 0.05, 'sine', 0.05, 120); },
  meow() { note(620, 0, 0.16, 'sine', 0.09, 880); note(880, 0.14, 0.18, 'sine', 0.08, 540); },
  gear() { note(300, 0, 0.06, 'square', 0.06); note(420, 0.05, 0.06, 'square', 0.06); note(560, 0.1, 0.09, 'square', 0.06); },
  tick() { note(980, 0, 0.03, 'square', 0.035); },

  // The Great Clock strikes twelve: twelve low bell tones, then a bright arpeggio.
  midnightChime() {
    const ac = audio();
    if (!ac || muted) return;
    for (let i = 0; i < 12; i++) {
      note(196, i * 0.55, 0.5, 'sine', 0.14);
      note(392, i * 0.55, 0.4, 'sine', 0.05);
    }
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => note(n, 12 * 0.55 + i * 0.16, 0.5, 'triangle', 0.1));
  },
};
