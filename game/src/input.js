// Mouse input: hover tracking, click dispatch, and Pip's walk-to.
// The canvas is always 1280x720 internally; CSS stretches it, so pointer
// coordinates are scaled back through getBoundingClientRect.

import { VIEW, hotspotAt } from './scenes.js';
import { examine, applyItem, merge, speak, ITEMS } from './world.js';
import { sfx } from './audio.js';

const { W, INV_Y } = VIEW;
const slotBox = { x0: 150, size: 56, gap: 10, count: 8 };

export function createInput(canvas, getState, onSceneChange) {
  const input = {
    mouseX: -1, mouseY: -1,
    hover: null,       // hotspot object under the cursor, or null
    hoverSlot: -1,     // inventory slot index under the cursor, or -1
    hoverButton: null, // 'mute' | 'restart' | null
  };

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * VIEW.H };
  }

  function slotAt(x, y) {
    if (y < INV_Y + 14 || y > INV_Y + 14 + slotBox.size) return -1;
    for (let i = 0; i < slotBox.count; i++) {
      const sx = slotBox.x0 + i * (slotBox.size + slotBox.gap);
      if (x >= sx && x <= sx + slotBox.size) return i;
    }
    return -1;
  }

  function buttonAt(x, y) {
    if (y >= 6 && y <= 34) {
      if (x >= W - 116 && x <= W - 68) return 'mute';
      if (x >= W - 60 && x <= W - 12) return 'restart';
    }
    return null;
  }

  function updateHover(p) {
    const state = getState();
    input.mouseX = p.x; input.mouseY = p.y;
    input.hoverButton = state.started ? buttonAt(p.x, p.y) : null;
    input.hoverSlot = state.started ? slotAt(p.x, p.y) : -1;
    input.hover = state.started && !state.won && p.y < VIEW.SCENE_H
      ? hotspotAt(state, p.x, p.y)
      : null;
    canvas.style.cursor = input.hoverButton ? 'pointer'
      : input.hoverSlot >= 0 ? 'pointer'
      : input.hover ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (e) => updateHover(toGame(e)));
  canvas.addEventListener('pointerleave', () => {
    input.mouseX = -1; input.mouseY = -1; input.hover = null; input.hoverSlot = -1; input.hoverButton = null;
    canvas.style.cursor = 'default';
  });

  // Escape puts down whatever Pip is holding.
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { getState().selected = null; sfx.click(); }
  });

  canvas.addEventListener('pointerdown', (e) => {
    const state = getState();
    const p = toGame(e);
    updateHover(p);
    sfx.unlock();

    // Title screen: the BEGIN button.
    if (!state.started) {
      if (p.x >= 490 && p.x <= 790 && p.y >= 508 && p.y <= 572) {
        state.started = true;
        speak(state, 'Pip', 'Master Anselm is gone. The Great Clock stopped at 11:47 — and his last letter is hidden somewhere in this house. Wind the clock before midnight.');
        sfx.page();
      }
      return;
    }

    // Ending overlay: the Play again button.
    if (state.won) {
      if (p.x >= 540 && p.x <= 740 && p.y >= 540 && p.y <= 594) {
        onSceneChange('restart');
      }
      return;
    }

    // Top-right buttons.
    if (input.hoverButton === 'mute') { state.muted = sfx.toggleMute(); sfx.click(); return; }
    if (input.hoverButton === 'restart') { onSceneChange('restart'); return; }

    // Dialogue bar: click to finish the typewriter line at once.
    if (p.y >= VIEW.DIALOGUE_Y && p.y < VIEW.INV_Y) {
      if (state.dialogue.text) state.dialogue.shown = state.dialogue.text.length;
      return;
    }

    // Inventory strip.
    if (input.hoverSlot >= 0) {
      const itemId = state.inventory[input.hoverSlot];
      if (!itemId) return;
      if (state.selected && state.selected !== itemId) {
        const line = merge(state, state.selected, itemId);
        if (line) { speak(state, 'Pip', line); sfx.use(); }
        else { speak(state, 'Pip', `The ${ITEMS[state.selected].name} and the ${ITEMS[itemId].name} don't fit together. Not like that, anyway.`); sfx.error(); }
        state.selected = null;
      } else {
        state.selected = state.selected === itemId ? null : itemId;
        sfx.click();
      }
      return;
    }

    // Scene hotspots: Pip walks over, then the action fires.
    if (input.hover) {
      const h = input.hover;
      if (h.kind === 'exit') {
        sfx.click();
        onSceneChange(h.to);
        return;
      }
      const targetX = Math.max(90, Math.min(W - 90, h.x + h.w / 2));
      state.pipTargetX = targetX;
      state.pendingAction = { hotspot: h.id, item: state.selected };
      if (Math.abs(state.pipX - targetX) < 24) {
        runPending(state);
      } else {
        state.pipWalking = true;
      }
      return;
    }

    // Clicked empty floor: Pip walks there, nothing else happens.
    if (p.y < VIEW.SCENE_H) {
      state.pipTargetX = Math.max(60, Math.min(W - 60, p.x));
      state.pendingAction = null;
      state.pipWalking = true;
      state.selected = null;
    }
  });

  return input;
}

// Run the action Pip walked to: use the selected item, or examine.
export function runPending(state) {
  const pending = state.pendingAction;
  if (!pending) return;
  state.pendingAction = null;
  state.pipWalking = false;
  let result;
  if (pending.item) {
    result = applyItem(state, pending.item, pending.hotspot);
    if (!result.used) {
      state.selected = null;
      speak(state, 'Pip', 'That doesn\'t work here.');
    } else if (result.sound !== 'chime') {
      state.selected = null;
    }
  } else {
    result = examine(state, pending.hotspot);
  }
  if (result && result.sound) playSound(result.sound);
  if (state.won && result && result.sound === 'chime') sfx.midnightChime();
}

function playSound(name) {
  if (name === 'chime') return; // handled by midnightChime above
  const fn = sfx[name];
  if (typeof fn === 'function') fn();
}
