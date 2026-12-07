// Bootstrap and game loop: fixed 1280x720 canvas, requestAnimationFrame,
// Pip's walk, the dialogue typewriter, and the render call. No build step,
// no network: the page loads its modules from beside it and nothing else.

import { VIEW } from './scenes.js';
import { freshState, refreshObjective } from './world.js';
import { render } from './render.js';
import { createInput, runPending } from './input.js';
import { applyShotPreset } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
canvas.width = VIEW.W;
canvas.height = VIEW.H;
const ctx = canvas.getContext('2d');
if (!ctx) {
  statusEl.textContent = 'This game needs a browser with canvas support.';
  throw new Error('2d canvas context unavailable');
}

let state = freshState();
applyShotPreset(state);
refreshObjective(state);

const input = createInput(canvas, () => state, (action) => {
  if (action === 'restart') {
    const keepMuted = state.muted;
    state = freshState();
    state.muted = keepMuted;
    state.started = true;
    sfx.click();
  } else {
    state.scene = action;
    state.pipX = action === 'workshop' ? 1150 : 130;
    state.pipTargetX = state.pipX;
    state.pipWalking = false;
    state.pendingAction = null;
    state.selected = null;
    state.dialogue = { speaker: '', text: '', shown: 0 };
    sfx.page();
  }
});

let last = performance.now();
let lastStatus = '';

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // Dialogue typewriter: ~50 characters a second.
  const d = state.dialogue;
  if (d.text && d.shown < d.text.length) d.shown = Math.min(d.text.length, d.shown + dt * 50);

  // Pip walks toward his target, then the queued action fires.
  if (state.pipWalking) {
    const speed = 260;
    const dx = state.pipTargetX - state.pipX;
    const step = Math.sign(dx) * speed * dt;
    state.pipFacing = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) <= Math.abs(step)) {
      state.pipX = state.pipTargetX;
      state.pipWalking = false;
      runPending(state);
    } else {
      state.pipX += step;
      if (Math.random() < dt * 2.2) sfx.step();
    }
  }

  const hover = input.hover || state.demoHover || null;
  render(ctx, state, hover, input.hoverSlot);

  // Screen-reader status line, only when it changes.
  const statusText = state.won
    ? 'You won! The Great Clock strikes twelve.'
    : state.started
      ? `${state.scene}. ${state.objective}`
      : 'The Clockmaker\'s Last Letter. Press Begin to play.';
  if (statusText !== lastStatus) { statusEl.textContent = statusText; lastStatus = statusText; }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Test hook: the play-test drives the game through real clicks, but the
// state is readable so a test can assert the win without guessing pixels.
window.__game = { get state() { return state; } };
