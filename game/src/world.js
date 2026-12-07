// World state: inventory, puzzle flags, dialogue and the objective line.
// The puzzle chain, in order:
//   rose bush -> small brass key -> workbench drawer -> oil can
//   toolbox -> screwdriver -> birdhouse -> brass gear
//   small brass key -> attic desk drawer -> rusty winding key
//   oil can + rusty winding key -> oiled winding key
//   brass gear + Great Clock, then oiled winding key + Great Clock -> midnight, letter, win.

export const ITEMS = {
  brassKey:    { name: 'Small brass key', desc: 'A tiny key, warm from the roses.' },
  screwdriver: { name: 'Screwdriver', desc: 'Flat head, worn handle. Opens anything with a screw.' },
  oilCan:      { name: 'Oil can', desc: 'Clock oil. One drop frees a century of rust.' },
  gear:        { name: 'Brass gear', desc: 'A toothed wheel, exactly clock-sized.' },
  rustyKey:    { name: 'Rusty winding key', desc: 'Seized solid with rust. It needs oil.' },
  windingKey:  { name: 'Winding key', desc: 'Oiled and gleaming. It turns like new.' },
  letter:      { name: "Master's letter", desc: 'The last letter Anselm ever wrote.' },
};

export function freshState() {
  return {
    scene: 'workshop',
    started: false,
    won: false,
    time: 0,                 // seconds since play began (drives idle animation)
    pipX: 640, pipTargetX: 640, pipFacing: 1, pipWalking: false,
    pendingAction: null,     // hotspot id to trigger once Pip arrives
    inventory: [],           // item ids, in pickup order
    selected: null,          // selected inventory item id, or null
    flags: {
      metCat: false, catHintStage: 0,
      drawerOpen: false, birdhouseOpen: false, deskOpen: false,
      gearInstalled: false, clockWound: false,
      roseSearched: false, fountainRead: false, clockRead: false,
    },
    dialogue: { speaker: '', text: '', shown: 0 },  // shown = chars revealed (typewriter)
    objective: 'Find a way to wind the Great Clock before midnight.',
    moves: 0,
  };
}

// ---- dialogue ---------------------------------------------------------------

export function speak(state, speaker, text) {
  state.dialogue = { speaker, text, shown: 0 };
}

export function refreshObjective(state) {
  const f = state.flags;
  const inv = state.inventory;
  if (state.won) state.objective = 'The clock strikes twelve. Read the letter.';
  else if (f.gearInstalled) state.objective = 'The gear is in. Wind the Great Clock with the winding key.';
  else if (inv.includes('windingKey')) state.objective = 'Take the winding key to the Great Clock in the attic.';
  else if (inv.includes('rustyKey')) state.objective = 'The winding key is rusted shut. Oil would free it.';
  else if (inv.includes('gear')) state.objective = 'A gear for the clock. The winding key must be in the attic desk.';
  else if (inv.includes('oilCan')) state.objective = 'Oil in hand. The birdhouse in the garden looks screwed shut.';
  else if (inv.includes('brassKey')) state.objective = 'A small key. Something in the workshop is locked.';
  else state.objective = 'Find a way to wind the Great Clock before midnight.';
}

// ---- inventory --------------------------------------------------------------

export function grant(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  state.selected = itemId;
  refreshObjective(state);
}

export function remove(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
  refreshObjective(state);
}

export function owns(state, itemId) {
  return state.inventory.includes(itemId);
}

// Merge two inventory items. Returns a dialogue line, or null when they do not merge.
export function merge(state, a, b) {
  const duo = [a, b].sort().join('+');
  if (duo === 'oilCan+rustyKey') {
    remove(state, 'oilCan');
    remove(state, 'rustyKey');
    grant(state, 'windingKey');
    return 'Pip drips oil onto the rusted key and works it gently… and it turns! The winding key gleams like new.';
  }
  return null;
}

// ---- the cat: an NPC who remembers what Pip has done ------------------------

export function catSays(state) {
  const f = state.flags;
  const inv = state.inventory;
  if (state.won) return 'Tock curls around the letter, purring. "He knew you would come, Pip. He always knew."';
  if (f.gearInstalled) return '"The gear sings now," Tock purrs. "One turn of the key, and midnight will answer."';
  if (inv.includes('windingKey')) return '"Oil and patience," Tock says, licking a paw. "The Master taught you well. Go on — the attic."';
  if (inv.includes('rustyKey')) return '"Rust is only time, dried out," Tock mews. "The oil can on the workbench knows what to do."';
  if (inv.includes('gear')) return '"A gear without a key is a song without a voice," Tock says. "The desk upstairs keeps the Master\'s keys."';
  if (f.birdhouseOpen) return '"The birds left years ago," Tock sighs. "But they always hid the shiny things."';
  if (inv.includes('oilCan')) return '"Oil!" Tock sneezes. "The birdhouse in the garden is screwed shut, little locksmith."';
  if (inv.includes('brassKey')) return '"A key, a key," Tock purrs. "The workbench drawer has waited ten years for one."';
  if (f.metCat) return '"The clock stopped at 11:47, the night he left," Tock says. "Look in the roses, Pip. He always hid things in the roses."';
  return '"Mrrp?" The brass cat blinks awake. "Pip. You came. The Great Clock is stopped, and the Master is gone — but his letter is still here, somewhere."';
}

// ---- examining and using ----------------------------------------------------
// examine(state, hotspotId) runs when Pip reaches a hotspot with no item
// selected. applyItem(state, itemId, hotspotId) runs when an item is selected.
// Both return { sound, done } and set dialogue through speak().

export function examine(state, id) {
  const f = state.flags;
  state.moves++;
  switch (id) {
    case 'cat':
      f.metCat = true;
      f.catHintStage++; // Tock remembers how often Pip has come to ask
      speak(state, 'Tock, the brass cat', catSays(state));
      return { sound: 'meow' };

    case 'wallClock': {
      if (!f.clockRead) {
        f.clockRead = true;
        speak(state, 'Pip', 'The wall clock stopped at 11:47 — the exact minute Master Anselm vanished. Its hands will not move.');
      } else {
        speak(state, 'Pip', 'Still 11:47. Time itself is holding its breath in this house.');
      }
      return { sound: 'tick' };
    }

    case 'drawer': {
      if (f.drawerOpen) {
        speak(state, 'Pip', 'The drawer is open and empty now. Just dust, and the smell of clock oil.');
        return { sound: 'click' };
      }
      if (owns(state, 'brassKey')) {
        f.drawerOpen = true;
        grant(state, 'oilCan');
        speak(state, 'Pip', 'The little key turns! Inside: a can of clock oil, and a note — "For the key that forgot how to turn."');
        return { sound: 'use' };
      }
      speak(state, 'Pip', 'Locked. The keyhole is tiny — a small brass key would fit.');
      return { sound: 'locked' };
    }

    case 'toolbox': {
      if (owns(state, 'screwdriver')) {
        speak(state, 'Pip', 'The toolbox is picked clean. Just spare springs and a bent nail.');
        return { sound: 'click' };
      }
      grant(state, 'screwdriver');
      speak(state, 'Pip', 'A screwdriver! Flat head, worn handle — the Master\'s favourite. This opens anything with a screw.');
      return { sound: 'pickup' };
    }

    case 'roseBush': {
      if (f.roseSearched) {
        speak(state, 'Pip', 'Only roses now, red as sealing wax. The key is already in my pocket.');
        return { sound: 'click' };
      }
      f.roseSearched = true;
      grant(state, 'brassKey');
      speak(state, 'Pip', 'Something glints between the thorns — a small brass key! The Master always did hide things in the roses.');
      return { sound: 'pickup' };
    }

    case 'fountain': {
      if (!f.fountainRead) {
        f.fountainRead = true;
        speak(state, 'Pip', 'The fountain has been dry for years. Carved on its rim: "Time flows where kindness waters it."');
      } else {
        speak(state, 'Pip', 'Dry stone, patient roses. Nothing here but the carving — and the key it already gave up.');
      }
      return { sound: 'click' };
    }

    case 'birdhouse': {
      if (f.birdhouseOpen) {
        speak(state, 'Pip', 'The birdhouse is empty. The birds took the seeds; they left me a gear. Fair trade.');
        return { sound: 'click' };
      }
      if (owns(state, 'screwdriver')) {
        f.birdhouseOpen = true;
        grant(state, 'gear');
        speak(state, 'Pip', 'Four screws, and the little door swings open — a brass gear, polished and perfect. The birds were hoarding clock parts!');
        return { sound: 'gear' };
      }
      speak(state, 'Pip', 'Screwed shut. The birds nailed it down from inside, somehow. I need a screwdriver.');
      return { sound: 'locked' };
    }

    case 'desk': {
      if (f.deskOpen) {
        speak(state, 'Pip', 'The desk drawer gapes open. A faded ink blot, shaped almost like a heart.');
        return { sound: 'click' };
      }
      if (owns(state, 'brassKey')) {
        f.deskOpen = true;
        grant(state, 'rustyKey');
        speak(state, 'Pip', 'The key fits the desk too! Inside, wrapped in cloth: a winding key — rusted solid. It has not turned in years.');
        return { sound: 'use' };
      }
      speak(state, 'Pip', 'The desk drawer is locked. Same tiny keyhole as the workbench — one key, two locks. Clever Master.');
      return { sound: 'locked' };
    }

    case 'greatClock': {
      if (state.won) {
        speak(state, 'Pip', 'Midnight. The clock sings, the letter waits, and the house feels warm again.');
        return { sound: 'tick' };
      }
      if (!f.gearInstalled) {
        if (owns(state, 'gear')) {
          speak(state, 'Pip', 'The clockwork gapes open, one gear short — and the gear is right here in my pocket. I should fit it in.');
        } else {
          speak(state, 'Pip', 'The Great Clock stands silent, its face open like a wound. A gear is missing from its heart.');
        }
        return { sound: 'tick' };
      }
      if (owns(state, 'windingKey')) {
        f.clockWound = true;
        state.won = true;
        remove(state, 'windingKey');
        grant(state, 'letter');
        refreshObjective(state);
        speak(state, 'The Great Clock', 'Click… click… CLICK. The gears catch. The hands sweep to twelve — and a hidden drawer springs open, holding a sealed letter.');
        return { sound: 'chime' };
      }
      speak(state, 'Pip', 'The gear is in place, but the clock needs winding — and only the Master\'s winding key will do.');
      return { sound: 'locked' };
    }

    case 'portrait': {
      speak(state, 'Pip', 'Master Anselm, painted the year he built the Great Clock. His eyes follow me, half proud, half worried.');
      return { sound: 'page' };
    }

    case 'window': {
      speak(state, 'Pip', 'Rain on the glass, and the town asleep below. Somewhere out there, midnight is coming whether I am ready or not.');
      return { sound: 'page' };
    }

    case 'letter': {
      speak(state, 'Pip', '"My dear Pip — if you are reading this, you wound the clock, and so you are ready. The shop is yours now. Keep time kindly. — A."');
      return { sound: 'page' };
    }

    default:
      speak(state, 'Pip', 'Nothing more here.');
      return { sound: 'click' };
  }
}

// applyItem(state, itemId, hotspotId): the player clicked a hotspot while
// holding an item. Returns { sound, used } — used is false when the item
// does nothing there, so the game falls back to plain examine text.
export function applyItem(state, itemId, hotspotId) {
  const f = state.flags;
  state.moves++;
  if (hotspotId === 'drawer' && itemId === 'brassKey' && !f.drawerOpen) return { ...examine(state, 'drawer'), used: true };
  if (hotspotId === 'birdhouse' && itemId === 'screwdriver' && !f.birdhouseOpen) return { ...examine(state, 'birdhouse'), used: true };
  if (hotspotId === 'desk' && itemId === 'brassKey' && !f.deskOpen) return { ...examine(state, 'desk'), used: true };
  if (hotspotId === 'greatClock' && itemId === 'gear' && !f.gearInstalled) {
    f.gearInstalled = true;
    remove(state, 'gear');
    refreshObjective(state);
    speak(state, 'Pip', 'The gear slots into the clockwork with a satisfying clunk. The teeth mesh. It only needs winding now.');
    return { sound: 'gear', used: true };
  }
  if (hotspotId === 'greatClock' && itemId === 'windingKey' && f.gearInstalled && !state.won) {
    return { ...examine(state, 'greatClock'), used: true };
  }
  if (hotspotId === 'greatClock' && itemId === 'gear' && f.gearInstalled) {
    speak(state, 'Pip', 'The gear is already in. One gear is exactly enough.');
    return { sound: 'click', used: true };
  }
  return { sound: 'error', used: false };
}
