// Scene layout: where every clickable thing lives on the 1280x720 canvas.
// The scene itself is y 0..548; the dialogue bar is 548..636; the inventory
// strip is 636..720. Hotspots are rectangles in canvas pixels. Labels are
// functions of state so they can change as the story moves.

export const VIEW = { W: 1280, H: 720, SCENE_H: 548, DIALOGUE_Y: 548, DIALOGUE_H: 88, INV_Y: 636, INV_H: 84 };

export const SCENES = {
  workshop: {
    name: 'The Workshop',
    sub: 'Master Anselm’s workshop — oil, brass, and time standing still.',
    hotspots: [
      { id: 'wallClock', x: 585, y: 62, w: 120, h: 140, label: () => 'Wall clock — its hands froze at 11:47' },
      { id: 'portrait', x: 905, y: 66, w: 175, h: 190, label: () => 'Portrait of Master Anselm' },
      { id: 'cat', x: 150, y: 392, w: 150, h: 128, kind: 'npc', label: (s) => s.flags.metCat ? 'Tock, the brass cat — he knows things' : 'Tock, the brass cat — asleep?' },
      { id: 'drawer', x: 415, y: 402, w: 150, h: 66, label: (s) => s.flags.drawerOpen ? 'Workbench drawer — open' : 'Workbench drawer — locked' },
      { id: 'toolbox', x: 940, y: 428, w: 160, h: 84, label: (s) => s.inventory.includes('screwdriver') ? 'Toolbox — picked clean' : 'Toolbox' },
      { id: 'exit-garden', x: 1196, y: 238, w: 84, h: 130, kind: 'exit', to: 'garden', label: () => 'Garden door →' },
    ],
  },
  garden: {
    name: 'The Garden',
    sub: 'Rain-wet roses, a dry fountain, and something the birds hid away.',
    hotspots: [
      { id: 'roseBush', x: 110, y: 330, w: 240, h: 190, label: (s) => s.flags.roseSearched ? 'Rose bush — searched' : 'Rose bush — something shines in there' },
      { id: 'fountain', x: 480, y: 292, w: 320, h: 228, label: () => 'Dry fountain — read the carving' },
      { id: 'birdhouse', x: 950, y: 168, w: 130, h: 150, label: (s) => s.flags.birdhouseOpen ? 'Birdhouse — open' : 'Birdhouse — screwed shut' },
      { id: 'exit-workshop', x: 0, y: 238, w: 84, h: 130, kind: 'exit', to: 'workshop', label: () => '← Workshop door' },
      { id: 'exit-attic', x: 1196, y: 238, w: 84, h: 130, kind: 'exit', to: 'attic', label: () => 'Attic stairs →' },
    ],
  },
  attic: {
    name: 'The Attic',
    sub: 'The Great Clock, the Master’s desk, and one small rainy window.',
    hotspots: [
      { id: 'greatClock', x: 490, y: 58, w: 300, h: 462, label: (s) => s.won ? 'The Great Clock — striking twelve!' : s.flags.gearInstalled ? 'The Great Clock — geared, waiting to be wound' : 'The Great Clock — a gear is missing' },
      { id: 'desk', x: 130, y: 388, w: 210, h: 132, label: (s) => s.flags.deskOpen ? 'Desk drawer — open' : 'Desk drawer — locked' },
      { id: 'window', x: 950, y: 86, w: 200, h: 200, label: () => 'Rainy window' },
      { id: 'letter', x: 560, y: 470, w: 160, h: 52, label: () => 'The Master’s letter — read it', visible: (s) => s.won },
      { id: 'exit-garden', x: 0, y: 238, w: 84, h: 130, kind: 'exit', to: 'garden', label: () => '← Down to the garden' },
    ],
  },
};

// Hotspot under a point, topmost last (exits win over scenery when they overlap).
export function hotspotAt(state, x, y) {
  const list = SCENES[state.scene].hotspots;
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (h.visible && !h.visible(state)) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
