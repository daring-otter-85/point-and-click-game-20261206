// Screenshot presets (?shot=start|play|end), the same idea as the kit's
// shots.json: a URL query stages the game so a screenshot shows a real
// moment of play — a painted scene, the character, hotspots, a dialogue
// line and two objects in the inventory strip. Nothing here changes how
// the game plays; it only sets up state before the first frame.

import { SCENES } from './scenes.js';
import { speak } from './world.js';

export function applyShotPreset(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;
  state.started = true;
  state.demoHover = null;
  if (shot === 'start') {
    state.scene = 'workshop';
    state.pipX = 560; state.pipTargetX = 560;
    state.inventory = ['brassKey', 'screwdriver'];
    state.selected = null;
    speak(state, 'Pip', 'Master Anselm is gone. The Great Clock stopped at 11:47 — and his last letter is hidden somewhere in this house. Wind the clock before midnight.');
    state.dialogue.shown = state.dialogue.text.length;
    state.demoHover = SCENES.workshop.hotspots.find((h) => h.id === 'drawer');
  } else if (shot === 'play') {
    state.scene = 'garden';
    state.pipX = 700; state.pipTargetX = 700;
    state.flags.roseSearched = true;
    state.flags.drawerOpen = true;
    state.flags.birdhouseOpen = true; // the gear in hand came out of it
    state.inventory = ['brassKey', 'gear'];
    state.selected = 'gear';
    speak(state, 'Tock, the brass cat', '"A gear without a key is a song without a voice," Tock says. "The desk upstairs keeps the Master\'s keys."');
    state.dialogue.shown = state.dialogue.text.length;
    state.demoHover = SCENES.garden.hotspots.find((h) => h.id === 'birdhouse');
  } else if (shot === 'end') {
    state.scene = 'attic';
    state.pipX = 640; state.pipTargetX = 640;
    state.flags.gearInstalled = true;
    state.flags.clockWound = true;
    state.flags.deskOpen = true;
    state.flags.drawerOpen = true;
    state.flags.birdhouseOpen = true;
    state.won = true;
    state.inventory = ['letter'];
    state.moves = 14;
    speak(state, 'The Great Clock', 'Click… click… CLICK. The gears catch. The hands sweep to twelve — and a hidden drawer springs open, holding a sealed letter.');
    state.dialogue.shown = state.dialogue.text.length;
  }
}
