// All painting: hand-drawn canvas scenes, the characters, the dialogue bar
// and the inventory strip. No images are loaded; every backdrop is painted
// from gradients and shapes, so the game runs from its own files alone.

import { VIEW, SCENES } from './scenes.js';
import { ITEMS } from './world.js';

const { W, H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INV_Y, INV_H } = VIEW;

// ---- small canvas helpers ---------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function woodGradient(ctx, x, y, w, h, c1, c2) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// ---- item icons (drawn, not loaded) -----------------------------------------

export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.strokeStyle = '#2b1d0e';
  switch (id) {
    case 'brassKey':
    case 'rustyKey':
    case 'windingKey': {
      const gold = id === 'rustyKey' ? '#8a5a2e' : id === 'windingKey' ? '#e8b64c' : '#c9973f';
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(-s * 0.28, 0, s * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = gold; ctx.fillRect(-s * 0.28, -s * 0.05, s * 0.62, s * 0.1);
      ctx.fillRect(s * 0.2, -s * 0.05, s * 0.08, s * 0.22);
      ctx.fillRect(s * 0.32, -s * 0.05, s * 0.08, s * 0.16);
      if (id === 'windingKey') { ctx.beginPath(); ctx.arc(-s * 0.28, 0, s * 0.1, 0, Math.PI * 2); ctx.fillStyle = '#2b1d0e'; ctx.fill(); }
      break;
    }
    case 'screwdriver': {
      ctx.fillStyle = '#b8452f'; rr(ctx, -s * 0.42, -s * 0.1, s * 0.34, s * 0.2, s * 0.08); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8ccd2'; ctx.fillRect(-s * 0.08, -s * 0.05, s * 0.5, s * 0.1);
      ctx.beginPath(); ctx.moveTo(s * 0.42, -s * 0.05); ctx.lineTo(s * 0.52, 0); ctx.lineTo(s * 0.42, s * 0.05); ctx.closePath(); ctx.fillStyle = '#9aa0a8'; ctx.fill();
      break;
    }
    case 'oilCan': {
      ctx.fillStyle = '#5d7d8c'; rr(ctx, -s * 0.3, -s * 0.2, s * 0.5, s * 0.42, s * 0.08); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.18, -s * 0.12); ctx.lineTo(s * 0.46, -s * 0.3); ctx.lineTo(s * 0.46, -s * 0.16); ctx.closePath(); ctx.fillStyle = '#48636f'; ctx.fill();
      ctx.fillStyle = '#e8b64c'; ellipse(ctx, -s * 0.05, -s * 0.26, s * 0.07, s * 0.05);
      break;
    }
    case 'gear': {
      ctx.fillStyle = '#d9a441';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.save(); ctx.translate(Math.cos(a) * s * 0.32, Math.sin(a) * s * 0.32); ctx.rotate(a);
        ctx.fillRect(-s * 0.07, -s * 0.07, s * 0.14, s * 0.14); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2); ctx.fillStyle = '#2b1d0e'; ctx.fill();
      break;
    }
    case 'letter': {
      ctx.fillStyle = '#f3ead2'; rr(ctx, -s * 0.42, -s * 0.28, s * 0.84, s * 0.56, s * 0.05); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8a2f2f'; ctx.lineWidth = Math.max(2, s * 0.05);
      ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.28); ctx.lineTo(0, s * 0.06); ctx.lineTo(s * 0.42, -s * 0.28); ctx.stroke();
      ctx.fillStyle = '#8a2f2f'; ellipse(ctx, 0, s * 0.02, s * 0.09, s * 0.07);
      break;
    }
    default:
      ctx.fillStyle = '#888'; ellipse(ctx, 0, 0, s * 0.3, s * 0.3);
  }
  ctx.restore();
}

// ---- characters ---------------------------------------------------------------

function drawPip(ctx, x, floorY, t, walking, facing) {
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 4 : Math.sin(t * 2) * 1.5;
  const legSwing = walking ? Math.sin(t * 11) * 9 : 0;
  ctx.save();
  ctx.translate(x, floorY - bob);
  ctx.scale(facing, 1);
  // legs
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -34); ctx.lineTo(5 - legSwing, 0); ctx.stroke();
  // cloak
  ctx.fillStyle = '#2f6f6a';
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.quadraticCurveTo(20, -66, 16, -30); ctx.lineTo(-16, -30); ctx.quadraticCurveTo(-20, -66, 0, -78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c98a'; ctx.fillRect(-16, -34, 32, 5); // apron hem
  // belt + pocket watch chain
  ctx.fillStyle = '#8a5a2e'; ctx.fillRect(-15, -52, 30, 5);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 8, -46, 4, 4);
  // arms
  ctx.strokeStyle = '#2f6f6a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(10, -68); ctx.lineTo(20, -48 + (walking ? legSwing * 0.5 : 0)); ctx.stroke();
  // head + hair bun
  ctx.fillStyle = '#f2c9a0'; ellipse(ctx, 0, -88, 11, 12);
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath(); ctx.arc(0, -92, 11, Math.PI, Math.PI * 2); ctx.fill();
  ellipse(ctx, 0, -102, 5, 5);
  // eye
  ctx.fillStyle = '#1d1410'; ellipse(ctx, 5, -88, 1.6, 2.2);
  ctx.restore();
}

function drawCat(ctx, x, y, t, awake) {
  const breathe = Math.sin(t * 1.6) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // body (brass automaton cat, curled sitting)
  ctx.fillStyle = '#b98a3e';
  ellipse(ctx, 0, 0, 52, 30 + breathe * 0.3);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, -38, -22, 24, 22); // haunches
  // head
  ellipse(ctx, 42, -34, 22, 20);
  // ears
  ctx.fillStyle = '#b98a3e';
  ctx.beginPath(); ctx.moveTo(28, -50); ctx.lineTo(32, -66); ctx.lineTo(42, -50); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(48, -52); ctx.lineTo(56, -66); ctx.lineTo(60, -48); ctx.closePath(); ctx.fill();
  // tail, slowly curling
  ctx.strokeStyle = '#b98a3e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-48, 8); ctx.quadraticCurveTo(-78, 6, -72, -18 + Math.sin(t * 0.8) * 6); ctx.stroke();
  // face
  if (awake) {
    ctx.fillStyle = '#1d4a2a'; ellipse(ctx, 36, -36, 3, 4); ellipse(ctx, 50, -36, 3, 4);
    ctx.fillStyle = '#fff'; ellipse(ctx, 37, -37, 1, 1.4); ellipse(ctx, 51, -37, 1, 1.4);
  } else {
    ctx.strokeStyle = '#5a3d16'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(32, -36); ctx.quadraticCurveTo(36, -33, 40, -36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46, -36); ctx.quadraticCurveTo(50, -33, 54, -36); ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath(); ctx.moveTo(40, -28); ctx.lineTo(46, -28); ctx.lineTo(43, -24); ctx.closePath(); ctx.fill();
  // keyhole on the chest: he is a wind-up cat
  ctx.fillStyle = '#5a3d16'; ellipse(ctx, 0, -6, 5, 7);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 0, -6, 2.5, 3.5);
  // gear seams
  ctx.strokeStyle = 'rgba(90,61,22,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0.3, 1.8); ctx.stroke();
  ctx.restore();
}

// ---- scene backdrops -----------------------------------------------------------

function drawWorkshop(ctx, state, t) {
  // walls + floor
  woodGradient(ctx, 0, 0, W, 400, '#4a3220', '#33220f');
  woodGradient(ctx, 0, 400, W, SCENE_H - 400, '#5d4126', '#4a3018');
  // plank lines
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let y = 60; y < 400; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let y = 420; y < SCENE_H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // window glow, left
  const glow = ctx.createRadialGradient(150, 150, 10, 150, 150, 260);
  glow.addColorStop(0, 'rgba(242,201,121,0.5)'); glow.addColorStop(1, 'rgba(242,201,121,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 420, 360);
  // hanging lamp
  ctx.strokeStyle = '#1d1410'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 46); ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.moveTo(612, 46); ctx.lineTo(668, 46); ctx.lineTo(652, 78); ctx.lineTo(628, 78); ctx.closePath(); ctx.fill();
  const lampGlow = ctx.createRadialGradient(640, 86, 6, 640, 86, 220);
  lampGlow.addColorStop(0, 'rgba(255,214,130,0.55)'); lampGlow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = lampGlow; ctx.fillRect(400, 0, 480, 340);
  // wall clock
  ctx.fillStyle = '#2b1d0e'; ellipse(ctx, 645, 132, 64, 70);
  ctx.fillStyle = '#f3ead2'; ellipse(ctx, 645, 132, 54, 58);
  ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(645 + Math.cos(a) * 46, 132 + Math.sin(a) * 48); ctx.lineTo(645 + Math.cos(a) * 51, 132 + Math.sin(a) * 53); ctx.stroke();
  }
  // hands at 11:47
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(645, 132); ctx.lineTo(645 - 20, 132 - 34); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(645, 132); ctx.lineTo(645 + 30, 132 + 26); ctx.stroke();
  ctx.fillStyle = '#8a2f2f'; ellipse(ctx, 645, 132, 4, 4);
  text(ctx, '11:47', 645, 232, 'italic 15px Georgia', '#d9c9a8', 'center');
  // portrait of Master Anselm
  ctx.fillStyle = '#7a5a2e'; rr(ctx, 905, 66, 175, 190, 6); ctx.fill();
  ctx.fillStyle = '#2e4a66'; ctx.fillRect(917, 78, 151, 166);
  ctx.fillStyle = '#d9c9a8'; ellipse(ctx, 992, 148, 32, 36); // face
  ctx.fillStyle = '#1d1410'; ellipse(ctx, 980, 144, 2.5, 3.5); ellipse(ctx, 1004, 144, 2.5, 3.5); // eyes
  ctx.fillStyle = '#e8e0cc'; ellipse(ctx, 992, 176, 28, 18); // white beard, below the chin
  ctx.fillStyle = '#5a3d16'; ctx.fillRect(960, 108, 64, 16); // hair
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(940, 196, 104, 48); // coat
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 992, 210, 8, 8); // watch
  // shelves with gears and jars
  woodGradient(ctx, 60, 250, 300, 14, '#6a4a2a', '#4a3018');
  ctx.fillStyle = '#d9a441'; ellipse(ctx, 110, 232, 18, 18); ellipse(ctx, 170, 234, 13, 13);
  ctx.fillStyle = '#7d9bb0'; rr(ctx, 220, 208, 34, 42, 4); ctx.fill();
  ctx.fillStyle = '#c98a3f'; rr(ctx, 280, 214, 30, 36, 4); ctx.fill();
  woodGradient(ctx, 60, 330, 260, 14, '#6a4a2a', '#4a3018');
  ctx.fillStyle = '#8a6a3e'; rr(ctx, 90, 292, 60, 38, 4); ctx.fill();
  ctx.fillStyle = '#a8b8c0'; rr(ctx, 180, 296, 44, 34, 4); ctx.fill();
  // workbench
  woodGradient(ctx, 380, 380, 560, 26, '#7a5228', '#5d3d1c');
  ctx.fillStyle = '#4a3018'; ctx.fillRect(396, 406, 18, 116); ctx.fillRect(906, 406, 18, 116);
  // drawer (front)
  ctx.fillStyle = state.flags.drawerOpen ? '#2e1c0c' : '#8a5f30';
  ctx.fillRect(415, 402, 150, 66);
  ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 3; ctx.strokeRect(415, 402, 150, 66);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 490, 435, 7, 7);
  if (state.flags.drawerOpen) { ctx.fillStyle = '#120b05'; ctx.fillRect(419, 406, 142, 58); }
  // bench clutter: gears, hammer, blueprints
  ctx.fillStyle = '#d9a441'; ellipse(ctx, 640, 372, 16, 16); ellipse(ctx, 700, 374, 11, 11);
  ctx.fillStyle = '#f3ead2'; ctx.save(); ctx.translate(780, 368); ctx.rotate(-0.12); ctx.fillRect(-42, -12, 84, 24); ctx.restore();
  ctx.strokeStyle = '#5a7d8c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(748, 362); ctx.lineTo(812, 372); ctx.stroke();
  // toolbox
  ctx.fillStyle = '#8a2f2f'; rr(ctx, 940, 428, 160, 84, 8); ctx.fill();
  ctx.fillStyle = '#6a2222'; ctx.fillRect(940, 462, 160, 8);
  ctx.fillStyle = '#e8b64c'; rr(ctx, 1000, 444, 40, 12, 4); ctx.fill();
  // door to the garden (right)
  ctx.fillStyle = '#3a2a18'; rr(ctx, 1196, 238, 84, 284, 6); ctx.fill();
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(1210, 252, 56, 256);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 1252, 392, 6, 6);
  // rug
  ctx.fillStyle = '#7a2f2f'; rr(ctx, 480, 522, 320, 26, 10); ctx.fill();
  ctx.fillStyle = '#a8452f'; rr(ctx, 500, 526, 280, 18, 8); ctx.fill();
  drawCat(ctx, 225, 500, t, state.flags.metCat);
}

function drawGarden(ctx, state, t) {
  // dusk sky + distant rooftops
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#2e3a5c'); sky.addColorStop(0.7, '#7a5a6e'); sky.addColorStop(1, '#c98a5a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 340);
  // moon
  ctx.fillStyle = '#f3ead2'; ellipse(ctx, 1080, 90, 34, 34);
  ctx.fillStyle = '#e0d0a8'; ellipse(ctx, 1068, 82, 8, 8); ellipse(ctx, 1092, 100, 6, 6);
  // rooftops
  ctx.fillStyle = '#241a2e';
  ctx.beginPath(); ctx.moveTo(0, 340); ctx.lineTo(0, 300); ctx.lineTo(120, 300); ctx.lineTo(160, 270); ctx.lineTo(220, 300); ctx.lineTo(420, 300); ctx.lineTo(420, 340); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(760, 340); ctx.lineTo(760, 296); ctx.lineTo(900, 296); ctx.lineTo(940, 264); ctx.lineTo(1000, 296); ctx.lineTo(1280, 296); ctx.lineTo(1280, 340); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(242,201,121,0.85)';
  ctx.fillRect(60, 312, 14, 14); ctx.fillRect(830, 308, 14, 14); ctx.fillRect(980, 308, 12, 12);
  // garden ground
  woodGradient(ctx, 0, 340, W, SCENE_H - 340, '#4a5a34', '#33401f');
  ctx.fillStyle = '#5d6e42';
  for (let i = 0; i < 40; i++) { const gx = (i * 173) % W; ellipse(ctx, gx, 360 + ((i * 97) % 160), 26, 8); }
  // stone path
  ctx.fillStyle = '#8a8378';
  for (let i = 0; i < 5; i++) { rr(ctx, 560 + (i % 2) * 14, 360 + i * 36, 150, 28, 12); ctx.fill(); }
  // rose bush
  ctx.fillStyle = '#2e4a26';
  ellipse(ctx, 190, 430, 110, 90); ellipse(ctx, 260, 400, 80, 70); ellipse(ctx, 130, 400, 70, 60);
  ctx.fillStyle = '#b8452f';
  const roses = [[150, 380], [210, 360], [260, 400], [180, 440], [300, 430], [120, 420], [240, 470]];
  for (const [rx, ry] of roses) { ellipse(ctx, rx, ry, 12, 10); ellipse(ctx, rx - 4, ry - 4, 5, 5); }
  if (!state.flags.roseSearched) {
    const glint = 0.5 + Math.sin(t * 3) * 0.5;
    ctx.fillStyle = `rgba(255,230,150,${0.5 + glint * 0.5})`;
    ellipse(ctx, 232, 392, 7 + glint * 4, 7 + glint * 4);
  }
  // fountain
  ctx.fillStyle = '#6a6a72'; ellipse(ctx, 640, 500, 160, 34);
  ctx.fillStyle = '#8a8a92'; ellipse(ctx, 640, 494, 150, 28);
  ctx.fillStyle = '#3a3a42'; ellipse(ctx, 640, 492, 128, 20);
  ctx.fillStyle = '#8a8a92'; rr(ctx, 622, 380, 36, 110, 8); ctx.fill();
  ctx.fillStyle = '#6a6a72'; ellipse(ctx, 640, 372, 46, 16);
  ctx.fillStyle = '#a8a8b0'; ellipse(ctx, 640, 350, 20, 26);
  text(ctx, '“Time flows where', 640, 452, 'italic 13px Georgia', '#d9c9a8', 'center');
  text(ctx, 'kindness waters it.”', 640, 470, 'italic 13px Georgia', '#d9c9a8', 'center');
  // tree + birdhouse
  ctx.fillStyle = '#4a3018'; ctx.fillRect(1008, 300, 26, 220);
  ctx.fillStyle = '#2e4a26'; ellipse(ctx, 1021, 220, 90, 70); ellipse(ctx, 960, 260, 60, 50); ellipse(ctx, 1090, 250, 64, 52);
  ctx.fillStyle = '#8a5f30'; rr(ctx, 950, 168, 130, 110, 6); ctx.fill();
  ctx.fillStyle = '#6a4520'; ctx.beginPath(); ctx.moveTo(940, 172); ctx.lineTo(1015, 128); ctx.lineTo(1090, 172); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d1410'; ellipse(ctx, 1015, 226, 16, 18);
  if (state.flags.birdhouseOpen) { ctx.fillStyle = '#f3ead2'; ellipse(ctx, 1015, 226, 12, 14); }
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 1015, 262, 4, 4);
  // a bird, watching
  ctx.fillStyle = '#5a7d8c'; ellipse(ctx, 1140, 200, 16, 12);
  ctx.fillStyle = '#3a5a66'; ctx.beginPath(); ctx.arc(1152, 192, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.moveTo(1159, 191); ctx.lineTo(1168, 193); ctx.lineTo(1159, 195); ctx.closePath(); ctx.fill();
  // doors
  ctx.fillStyle = '#3a2a18'; rr(ctx, 0, 238, 84, 284, 6); ctx.fill();
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(14, 252, 56, 256);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 28, 392, 6, 6);
  ctx.fillStyle = '#3a2a18'; rr(ctx, 1196, 238, 84, 284, 6); ctx.fill();
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(1210, 252, 56, 256);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 1252, 392, 6, 6);
  text(ctx, 'attic ↑', 1238, 228, 'bold 15px Georgia', '#f3ead2', 'center');
}

function drawAttic(ctx, state, t) {
  // deep blue night + candlelight
  woodGradient(ctx, 0, 0, W, 400, '#1d2438', '#141826');
  woodGradient(ctx, 0, 400, W, SCENE_H - 400, '#2e2620', '#241c14');
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let y = 60; y < 400; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // roof beams
  ctx.fillStyle = '#0e1120';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(420, 0); ctx.lineTo(0, 190); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 420, 0); ctx.lineTo(W, 190); ctx.closePath(); ctx.fill();
  // window with rain
  ctx.fillStyle = '#7a5a6e'; rr(ctx, 950, 86, 200, 200, 8); ctx.fill();
  const winGlow = ctx.createLinearGradient(950, 86, 1150, 286);
  winGlow.addColorStop(0, '#3a4a6e'); winGlow.addColorStop(1, '#8a6a7e');
  ctx.fillStyle = winGlow; ctx.fillRect(962, 98, 176, 176);
  ctx.strokeStyle = 'rgba(243,234,210,0.5)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    const rx = 970 + ((i * 53) % 160);
    const ry = 100 + ((i * 37 + t * 40) % 160);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 14); ctx.stroke();
  }
  ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1050, 98); ctx.lineTo(1050, 274); ctx.moveTo(962, 186); ctx.lineTo(1138, 186); ctx.stroke();
  // the Great Clock
  const cx = 640;
  ctx.fillStyle = '#2b1d0e'; rr(ctx, cx - 150, 58, 300, 462, 14); ctx.fill();
  ctx.fillStyle = '#5d3d1c'; rr(ctx, cx - 138, 70, 276, 438, 10); ctx.fill();
  ctx.fillStyle = '#3a2a18'; rr(ctx, cx - 118, 90, 236, 200, 8); ctx.fill();
  // clock face
  ctx.fillStyle = '#f3ead2'; ellipse(ctx, cx, 190, 100, 100);
  ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 84, 190 + Math.sin(a) * 84); ctx.lineTo(cx + Math.cos(a) * 94, 190 + Math.sin(a) * 94); ctx.stroke();
  }
  const hourA = state.won ? -Math.PI / 2 : (-Math.PI / 2) + ((11 + 47 / 60) / 12) * Math.PI * 2;
  const minA = state.won ? -Math.PI / 2 : (-Math.PI / 2) + (47 / 60) * Math.PI * 2;
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, 190); ctx.lineTo(cx + Math.cos(hourA) * 52, 190 + Math.sin(hourA) * 52); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, 190); ctx.lineTo(cx + Math.cos(minA) * 78, 190 + Math.sin(minA) * 78); ctx.stroke();
  ctx.fillStyle = '#8a2f2f'; ellipse(ctx, cx, 190, 7, 7);
  // pendulum + works (visible through open lower door)
  ctx.fillStyle = '#1d1410'; rr(ctx, cx - 96, 310, 192, 180, 8); ctx.fill();
  const swing = state.won ? Math.sin(t * 2.2) * 0.22 : 0;
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, 320); ctx.lineTo(cx + Math.sin(swing) * 60, 430); ctx.stroke();
  ctx.fillStyle = '#d9a441'; ellipse(ctx, cx + Math.sin(swing) * 60, 440, 22, 26);
  // gears
  ctx.fillStyle = state.flags.gearInstalled ? '#e8b64c' : '#5a4a3a';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (state.won ? t * 0.5 : 0);
    ctx.save(); ctx.translate(cx - 56 + Math.cos(a) * 26, 356 + Math.sin(a) * 26); ctx.rotate(a); ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(cx - 56, 356, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b1d0e'; ellipse(ctx, cx - 56, 356, 8, 8);
  if (!state.flags.gearInstalled) {
    ctx.strokeStyle = '#c98a3f'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(cx + 52, 356, 26, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, '?', cx + 52, 366, 'bold 28px Georgia', '#c98a3f', 'center');
  } else {
    ctx.fillStyle = '#e8b64c';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - (state.won ? t * 0.5 : 0);
      ctx.save(); ctx.translate(cx + 52 + Math.cos(a) * 26, 356 + Math.sin(a) * 26); ctx.rotate(a); ctx.fillRect(-6, -6, 12, 12); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(cx + 52, 356, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // keyhole for the winding key
  ctx.fillStyle = '#2b1d0e'; ellipse(ctx, cx, 500, 10, 12);
  ctx.fillStyle = state.won ? '#e8b64c' : '#8a6a3e'; ellipse(ctx, cx, 500, 5, 6);
  // hidden drawer with the letter (springs open when won)
  if (state.won) {
    ctx.fillStyle = '#f3ead2'; rr(ctx, 560, 470, 160, 52, 6); ctx.fill();
    ctx.strokeStyle = '#8a2f2f'; ctx.lineWidth = 2; ctx.strokeRect(560, 470, 160, 52);
    drawItemIcon(ctx, 'letter', 600, 496, 44);
    text(ctx, 'A sealed letter!', 706, 500, 'bold 16px Georgia', '#8a2f2f');
  }
  // desk
  woodGradient(ctx, 110, 388, 250, 20, '#7a5228', '#5d3d1c');
  ctx.fillStyle = '#4a3018'; ctx.fillRect(126, 408, 16, 112); ctx.fillRect(328, 408, 16, 112);
  ctx.fillStyle = state.flags.deskOpen ? '#2e1c0c' : '#8a5f30';
  ctx.fillRect(130, 420, 210, 62);
  ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 3; ctx.strokeRect(130, 420, 210, 62);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 235, 451, 7, 7);
  if (state.flags.deskOpen) { ctx.fillStyle = '#120b05'; ctx.fillRect(134, 424, 202, 54); }
  // desk clutter: inkwell, quill, books
  ctx.fillStyle = '#2e2a4a'; rr(ctx, 150, 360, 26, 28, 4); ctx.fill();
  ctx.strokeStyle = '#f3ead2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(176, 362); ctx.quadraticCurveTo(200, 340, 216, 348); ctx.stroke();
  ctx.fillStyle = '#7a2f2f'; ctx.save(); ctx.translate(300, 372); ctx.rotate(0.06); ctx.fillRect(-26, -10, 52, 20); ctx.restore();
  ctx.fillStyle = '#2f6f6a'; ctx.save(); ctx.translate(302, 352); ctx.rotate(-0.05); ctx.fillRect(-24, -9, 48, 18); ctx.restore();
  // candle
  const flick = Math.sin(t * 9) * 2 + Math.sin(t * 23) * 1.5;
  ctx.fillStyle = '#f3ead2'; rr(ctx, 880, 430, 18, 60, 4); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.ellipse(889, 420 + flick * 0.4, 6, 11 + flick, 0, 0, Math.PI * 2); ctx.fill();
  const candleGlow = ctx.createRadialGradient(889, 420, 4, 889, 420, 150);
  candleGlow.addColorStop(0, 'rgba(255,214,130,0.4)'); candleGlow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = candleGlow; ctx.fillRect(730, 280, 320, 260);
  // door back to garden
  ctx.fillStyle = '#3a2a18'; rr(ctx, 0, 238, 84, 284, 6); ctx.fill();
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(14, 252, 56, 256);
  ctx.fillStyle = '#e8b64c'; ellipse(ctx, 28, 392, 6, 6);
}

// ---- chrome: top bar, dialogue, inventory ------------------------------------

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(12,8,4,0.72)';
  ctx.fillRect(0, 0, W, 40);
  text(ctx, '⏰  ' + state.objective, 16, 26, '15px Georgia', '#f3ead2');
  // mute + restart buttons (top-right)
  ctx.fillStyle = 'rgba(243,234,210,0.14)';
  rr(ctx, W - 116, 6, 48, 28, 6); ctx.fill();
  rr(ctx, W - 60, 6, 48, 28, 6); ctx.fill();
  text(ctx, state.muted ? '🔇' : '🔊', W - 92, 26, '15px sans-serif', '#f3ead2', 'center');
  text(ctx, '↺', W - 36, 26, '16px sans-serif', '#f3ead2', 'center');
  // scene title
  const scene = SCENES[state.scene];
  text(ctx, scene.name, 16, 74, 'bold 26px Georgia', '#f3ead2');
  text(ctx, scene.sub, 16, 96, 'italic 14px Georgia', '#d9c9a8');
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = '#1d1410';
  ctx.fillRect(0, DIALOGUE_Y, W, DIALOGUE_H);
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(0, DIALOGUE_Y, W, 3);
  const d = state.dialogue;
  if (!d.text) {
    text(ctx, 'Click something that glows — or ask Tock the cat. He knows this house.', 24, DIALOGUE_Y + 54, 'italic 17px Georgia', '#8a7a5e');
    return;
  }
  const shown = d.text.slice(0, Math.floor(d.shown));
  text(ctx, d.speaker, 24, DIALOGUE_Y + 28, 'bold 16px Georgia', '#e8b64c');
  // wrap the line to two rows
  const words = shown.split(' ');
  let line = '';
  let y = DIALOGUE_Y + 56;
  ctx.font = '17px Georgia';
  for (const word of words) {
    if (ctx.measureText(line + word).width > W - 60 && line) {
      ctx.fillStyle = '#f3ead2'; ctx.textAlign = 'left'; ctx.fillText(line.trim(), 24, y);
      line = ''; y += 24;
    }
    line += word + ' ';
  }
  ctx.fillStyle = '#f3ead2'; ctx.textAlign = 'left'; ctx.fillText(line.trim(), 24, y);
  if (Math.floor(d.shown) < d.text.length) text(ctx, '▸', W - 30, DIALOGUE_Y + 62, '16px sans-serif', '#e8b64c', 'center');
}

function drawInventory(ctx, state, hoverSlot) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, INV_Y, W, INV_H);
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(0, INV_Y, W, 3);
  text(ctx, 'INVENTORY', 16, INV_Y + 28, 'bold 13px Georgia', '#a8895a');
  const slots = 8;
  const slotSize = 56, gap = 10, x0 = 150;
  for (let i = 0; i < slots; i++) {
    const x = x0 + i * (slotSize + gap);
    const y = INV_Y + 14;
    const itemId = state.inventory[i];
    const selected = itemId && state.selected === itemId;
    ctx.fillStyle = selected ? '#5d4a26' : hoverSlot === i ? '#3a2e1c' : '#2e2114';
    rr(ctx, x, y, slotSize, slotSize, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#e8b64c' : '#6a5228'; ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, x, y, slotSize, slotSize, 8); ctx.stroke();
    if (itemId) drawItemIcon(ctx, itemId, x + slotSize / 2, y + slotSize / 2, 44);
  }
  const sel = state.selected;
  if (sel) {
    text(ctx, `${ITEMS[sel].name} — ${ITEMS[sel].desc}`, x0 + slots * (slotSize + gap) + 8, INV_Y + 36, 'italic 15px Georgia', '#d9c9a8');
    text(ctx, 'Click another item to combine · click a hotspot to use it', x0 + slots * (slotSize + gap) + 8, INV_Y + 60, '13px Georgia', '#8a7a5e');
  } else if (state.inventory.length === 0) {
    text(ctx, 'Empty pockets. Click glowing things to pick them up.', x0 + 8, INV_Y + 48, 'italic 15px Georgia', '#8a7a5e');
  } else {
    text(ctx, 'Click an item to hold it, then click where to use it.', x0 + slots * (slotSize + gap) + 8, INV_Y + 48, 'italic 15px Georgia', '#8a7a5e');
  }
}

function drawHotspotGlow(ctx, state, hover, t) {
  if (!hover || hover.kind === 'exit') return;
  const pulse = 0.35 + Math.sin(t * 4) * 0.15;
  ctx.save();
  ctx.strokeStyle = `rgba(232,182,76,${pulse + 0.3})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -t * 30;
  rr(ctx, hover.x - 4, hover.y - 4, hover.w + 8, hover.h + 8, 12);
  ctx.stroke();
  ctx.restore();
  // label tooltip near the hotspot
  const label = hover.label(state);
  ctx.font = 'bold 15px Georgia';
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(W - tw - 28, hover.x + hover.w / 2 - tw / 2 - 10));
  const ly = Math.max(46, hover.y - 34);
  ctx.fillStyle = 'rgba(12,8,4,0.85)';
  rr(ctx, lx, ly, tw + 20, 28, 8); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.5;
  rr(ctx, lx, ly, tw + 20, 28, 8); ctx.stroke();
  text(ctx, label, lx + 10, ly + 20, 'bold 15px Georgia', '#f3ead2');
  // cursor hint
  text(ctx, '✦', hover.x + hover.w / 2, hover.y - 8, '18px sans-serif', '#e8b64c', 'center');
}

function drawExitArrows(ctx, state, hover, t) {
  for (const h of SCENES[state.scene].hotspots) {
    if (h.kind !== 'exit') continue;
    const isHover = hover === h;
    const slide = isHover ? Math.sin(t * 5) * 4 : 0;
    const cx = h.x + h.w / 2 + (h.x === 0 ? -slide : slide);
    const cy = h.y + h.h / 2;
    ctx.fillStyle = isHover ? 'rgba(232,182,76,0.95)' : 'rgba(232,182,76,0.55)';
    ctx.beginPath();
    if (h.x === 0) { ctx.moveTo(cx - 18, cy); ctx.lineTo(cx + 14, cy - 20); ctx.lineTo(cx + 14, cy + 20); }
    else { ctx.moveTo(cx + 18, cy); ctx.lineTo(cx - 14, cy - 20); ctx.lineTo(cx - 14, cy + 20); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 2; ctx.stroke();
    if (isHover) text(ctx, h.label(state), cx, h.y - 12, 'bold 15px Georgia', '#f3ead2', 'center');
  }
}

// ---- title + ending -----------------------------------------------------------

function drawTitle(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d2438'); g.addColorStop(0.6, '#4a3220'); g.addColorStop(1, '#14100c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // a big clock face behind the title
  ctx.fillStyle = 'rgba(243,234,210,0.08)';
  ellipse(ctx, 640, 330, 260, 260);
  ctx.strokeStyle = 'rgba(232,182,76,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(640, 330, 240, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(640 + Math.cos(a) * 218, 330 + Math.sin(a) * 218); ctx.lineTo(640 + Math.cos(a) * 232, 330 + Math.sin(a) * 232); ctx.stroke();
  }
  const minA = (-Math.PI / 2) + (47 / 60) * Math.PI * 2 + Math.sin(t * 0.5) * 0.02;
  ctx.beginPath(); ctx.moveTo(640, 330); ctx.lineTo(640 + Math.cos(minA) * 190, 330 + Math.sin(minA) * 190); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 330); ctx.lineTo(640 - 60, 330 - 110); ctx.stroke();
  text(ctx, 'THE CLOCKMAKER’S', 640, 190, 'bold 54px Georgia', '#f3ead2', 'center');
  text(ctx, 'LAST LETTER', 640, 252, 'bold 54px Georgia', '#e8b64c', 'center');
  text(ctx, 'A point & click mystery in three rooms', 640, 300, 'italic 20px Georgia', '#d9c9a8', 'center');
  text(ctx, 'Master Anselm has vanished. His Great Clock stopped at 11:47.', 640, 430, '18px Georgia', '#f3ead2', 'center');
  text(ctx, 'Wind it before midnight — and find the letter he left behind.', 640, 458, '18px Georgia', '#f3ead2', 'center');
  // start button, gently pulsing
  const pulse = 1 + Math.sin(t * 3) * 0.03;
  ctx.save(); ctx.translate(640, 540); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#8a2f2f'; rr(ctx, -150, -32, 300, 64, 12); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; rr(ctx, -150, -32, 300, 64, 12); ctx.stroke();
  text(ctx, '▶  BEGIN', 0, 10, 'bold 24px Georgia', '#f3ead2', 'center');
  ctx.restore();
  text(ctx, 'Click glowing things to look, take and use · Click an item, then a hotspot, to use it', 640, 620, '15px Georgia', '#a8895a', 'center');
  text(ctx, 'An original game — art, story and sounds made for this bounty', 640, 648, '13px Georgia', '#8a7a5e', 'center');
  drawCat(ctx, 180, 600, t, true);
}

function drawEnding(ctx, state, t) {
  ctx.fillStyle = 'rgba(10,6,2,0.82)';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(640, 300, 10, 640, 300, 420);
  g.addColorStop(0, 'rgba(232,182,76,0.25)'); g.addColorStop(1, 'rgba(232,182,76,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  text(ctx, 'MIDNIGHT', 640, 170, 'bold 64px Georgia', '#e8b64c', 'center');
  text(ctx, 'The Great Clock strikes twelve — and keeps going.', 640, 220, 'italic 20px Georgia', '#f3ead2', 'center');
  text(ctx, '“My dear Pip — if you are reading this, you wound the clock,', 640, 300, '19px Georgia', '#f3ead2', 'center');
  text(ctx, 'and so you are ready. The shop is yours now. Keep time kindly. — A.”', 640, 330, '19px Georgia', '#f3ead2', 'center');
  drawItemIcon(ctx, 'letter', 640, 400, 90);
  text(ctx, `Solved in ${state.moves} moves · Thank you for playing`, 640, 500, '16px Georgia', '#d9c9a8', 'center');
  ctx.fillStyle = '#8a2f2f'; rr(ctx, 540, 540, 200, 54, 10); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 2; rr(ctx, 540, 540, 200, 54, 10); ctx.stroke();
  text(ctx, '↺  Play again', 640, 575, 'bold 20px Georgia', '#f3ead2', 'center');
  drawCat(ctx, 1130, 605, t, true);
}

// ---- main entry -----------------------------------------------------------------

export function render(ctx, state, hover, hoverSlot) {
  const t = state.time;
  ctx.clearRect(0, 0, W, H);
  if (!state.started) { drawTitle(ctx, t); return; }
  if (state.scene === 'workshop') drawWorkshop(ctx, state, t);
  else if (state.scene === 'garden') drawGarden(ctx, state, t);
  else drawAttic(ctx, state, t);
  drawExitArrows(ctx, state, hover, t);
  drawHotspotGlow(ctx, state, hover, t);
  // Pip, standing on the floor line of the current scene
  const floorY = state.scene === 'attic' ? 520 : 522;
  drawPip(ctx, state.pipX, floorY, t, state.pipWalking, state.pipFacing);
  drawTopBar(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state, hoverSlot);
  // Subtle vignette so the painted scenes read like a storybook page.
  const vg = ctx.createRadialGradient(W / 2, SCENE_H / 2, SCENE_H * 0.55, W / 2, SCENE_H / 2, W * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10,6,2,0.22)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, SCENE_H);
  if (state.won) drawEnding(ctx, state, t);
}
