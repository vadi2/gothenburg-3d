// One canvas texture holding everything shops need: 16 shop windows, 168 name signs, icons, chalk boards
// and awning stripes. A single texture means a single material, so shops cost one draw call per map tile.
import { rng } from '../../core/geo.js';
import { TYPES } from './catalog.js';

const W = 2048, H = 4096;
const FRONT_W = 512, FRONT_H = 256, SIGN_W = 512, SIGN_H = 64, SQ = 128;
const SIGNS_Y = FRONT_H * 4, SQ_Y = SIGNS_Y + SIGN_H * 42;
export const STRIPES = ['#a5312b', '#2c5f45', '#2a4a78', '#c98a1e', '#33343a'];
const FRONTS = ['bread', 'cafe', 'dining', 'bottles', 'clothes', 'salon', 'grocery', 'flowers', 'books', 'bikes', 'home', 'screens', 'pharmacy', 'gallery', 'office', 'lobby'];

export function buildAtlas(THREE, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);

  // UV rect [u0, v0, u1, v1] (v up), pulled in a little so mipmaps don't bleed between cells.
  const rect = (x, y, w, h, pad = 3) => [(x + pad) / W, 1 - (y + h - pad) / H, (x + w - pad) / W, 1 - (y + pad) / H];
  const cell = (x, y, w, h, draw) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(g, w, h); g.restore();
    return rect(x, y, w, h);
  };

  const fronts = {}, signs = {}, icons = {}, boards = {};
  FRONTS.forEach((name, i) => {
    fronts[name] = cell((i % 4) * FRONT_W, Math.floor(i / 4) * FRONT_H, FRONT_W, FRONT_H, (c) => drawFront(c, name, rng(100 + i)));
  });

  let n = 0;
  const FONTS = ['700 40px Georgia, "DejaVu Serif", serif', '700 38px "Trebuchet MS", "DejaVu Sans", sans-serif', 'italic 700 40px Georgia, "Liberation Serif", serif', '600 38px "Gill Sans", "Liberation Sans", Arial, sans-serif'];
  for (const [key, t] of Object.entries(TYPES)) {
    signs[key] = t.names.map((name, i) => {
      if (n >= 168) throw new Error('shops: sign atlas is full');
      const k = n++;
      return cell((k % 4) * SIGN_W, SIGNS_Y + Math.floor(k / 4) * SIGN_H, SIGN_W, SIGN_H, (c, w, h) => {
        c.fillStyle = t.bg; c.fillRect(0, 0, w, h);
        c.fillStyle = t.fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONTS[(k + i) % FONTS.length];
        c.fillText(name, w / 2, h / 2 + 2, w - 36);
      });
    });
  }

  let q = 0;
  const square = (draw) => { const k = q++; if (k >= 48) throw new Error('shops: icon atlas is full'); return cell((k % 16) * SQ, SQ_Y + Math.floor(k / 16) * SQ, SQ, SQ, draw); };
  const white = square(() => {});
  const wm = [(white[0] + white[2]) / 2, (white[1] + white[3]) / 2];
  const stripes = STRIPES.map((col) => square((c) => { c.fillStyle = col; for (let x = 0; x < SQ; x += 32) c.fillRect(x, 0, 16, SQ); }));
  // Icons take their colours from the first type that uses them.
  for (const t of Object.values(TYPES)) {
    icons[t.icon] ??= square((c) => {
      c.fillStyle = t.bg; c.fillRect(0, 0, SQ, SQ);
      c.strokeStyle = c.fillStyle = t.fg; c.lineWidth = 3; c.strokeRect(8, 8, SQ - 16, SQ - 16);
      c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.translate(64, 64);
      ICONS[t.icon](c, t);
    });
  }
  // Pavement boards: only as many as fit, spread over the types.
  const spare = [];
  for (let round = 0; round < 2; round++) for (const [key, t] of Object.entries(TYPES)) if (t.board[round]) spare.push([key, t.board[round]]);
  for (const [key, text] of spare.slice(0, 48 - q)) {
    (boards[key] ??= []).push(square((c) => {
      c.fillStyle = '#7b5836'; c.fillRect(0, 0, SQ, SQ); c.fillStyle = '#23282a'; c.fillRect(9, 9, SQ - 18, SQ - 18);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 27px "Comic Sans MS", "Trebuchet MS", "DejaVu Sans", sans-serif';
      const lines = text.split('|');
      lines.forEach((l, i) => { c.fillStyle = i ? '#f4d58a' : '#f4f1e8'; c.fillText(l, 64, 66 + (i - (lines.length - 1) / 2) * 36, 98); });
    }));
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return { texture, fronts, signs, icons, boards, stripes, white: [wm[0], wm[1], wm[0], wm[1]] };
}

const TAU = Math.PI * 2;
const circle = (c, x, y, r, fill = true) => { c.beginPath(); c.arc(x, y, r, 0, TAU); fill ? c.fill() : c.stroke(); };
const line = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const poly = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };

// Hanging-sign symbols, drawn around (0,0) within about +-42 px.
const ICONS = {
  pretzel(c) { circle(c, -16, -6, 18, false); circle(c, 16, -6, 18, false); line(c, -22, 32, 0, 6, 22, 32); },
  cup(c) { c.fillRect(-28, -8, 44, 34); c.beginPath(); c.arc(18, 8, 12, -1.4, 1.4); c.stroke(); line(c, -34, 36, 26, 36); line(c, -16, -20, -12, -34); line(c, 4, -20, 8, -34); },
  cutlery(c) { line(c, -18, -36, -18, 38); line(c, -30, -36, -30, -14, -6, -14, -6, -36); line(c, 18, 38, 18, -36, 32, -18, 32, 4, 18, 4); },
  pizza(c, t) { poly(c, -34, -26, 34, -26, 0, 40); c.fillStyle = t.bg; circle(c, -10, -10, 6); circle(c, 12, -12, 6); circle(c, 0, 10, 6); },
  glass(c) { c.fillRect(-24, -20, 36, 54); c.beginPath(); c.arc(14, 8, 16, -1.5, 1.5); c.stroke(); for (const x of [-20, -6, 8]) circle(c, x, -22, 11); },
  shirt(c) { poly(c, -14, -32, 14, -32, 42, -12, 30, 6, 20, -2, 20, 36, -20, 36, -20, -2, -30, 6, -42, -12); },
  scissors(c) { circle(c, -18, 26, 11, false); circle(c, 18, 26, 11, false); line(c, -12, 16, 16, -36); line(c, 12, 16, -16, -36); },
  leaf(c) { c.beginPath(); c.moveTo(-28, 28); c.quadraticCurveTo(-32, -30, 32, -34); c.quadraticCurveTo(32, 28, -28, 28); c.fill(); line(c, -38, 38, -26, 26); },
  apple(c) { circle(c, -11, 10, 22); circle(c, 11, 10, 22); line(c, 0, -10, 6, -34); },
  flower(c, t) { for (let i = 0; i < 6; i++) circle(c, Math.cos(i * TAU / 6) * 22, Math.sin(i * TAU / 6) * 22, 14); c.fillStyle = '#e2b13c'; circle(c, 0, 0, 13); },
  book(c) { line(c, 0, -22, 0, 30); line(c, 0, -22, -36, -30, -36, 22, 0, 30, 36, 22, 36, -30, 0, -22); },
  bike(c) { c.lineWidth = 5; circle(c, -24, 14, 17, false); circle(c, 24, 14, 17, false); line(c, -24, 14, -10, -14, 16, -14, 0, 14, -24, 14); line(c, 0, 14, -13, -22, -20, -22); line(c, 24, 14, 13, -24, 22, -26); },
  hammer(c) { c.save(); c.rotate(0.6); c.fillRect(-6, -20, 12, 60); c.fillRect(-26, -36, 52, 20); c.restore(); },
  bolt(c) { poly(c, 8, -40, -24, 8, -2, 8, -8, 40, 24, -8, 2, -8); },
  cross(c) { c.fillRect(-12, -36, 24, 72); c.fillRect(-36, -12, 72, 24); },
  glasses(c) { circle(c, -21, 4, 16, false); circle(c, 21, 4, 16, false); line(c, -5, 2, 5, 2); },
  coin(c, t) { circle(c, 0, 0, 34); c.fillStyle = t.bg; c.font = '700 44px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('kr', 0, 2); },
  palette(c, t) { c.beginPath(); c.ellipse(0, 0, 38, 30, 0, 0, TAU); c.fill(); ['#c33', '#36a', '#da2', '#383'].forEach((k, i) => { c.fillStyle = k; circle(c, -22 + i * 14, i % 3 ? -14 : -4, 6); }); c.fillStyle = t.bg; circle(c, 12, 12, 8); },
  ball(c, t) { circle(c, 0, 0, 34); c.strokeStyle = t.bg; line(c, -34, 0, 34, 0); c.beginPath(); c.ellipse(0, 0, 14, 34, 0, 0, TAU); c.stroke(); },
  bed(c) { line(c, -38, -22, -38, 28); line(c, -38, 14, 38, 14, 38, 28); c.fillRect(-14, -8, 50, 18); circle(c, -25, 0, 8); },
  dumbbell(c) { line(c, -20, 0, 20, 0); c.fillRect(-32, -24, 12, 48); c.fillRect(20, -24, 12, 48); c.fillRect(-42, -13, 8, 26); c.fillRect(34, -13, 8, 26); },
  paw(c) { circle(c, 0, 16, 19); for (const [x, y] of [[-28, -4], [-11, -22], [11, -22], [28, -4]]) circle(c, x, y, 9); },
  key(c) { circle(c, -20, 0, 15, false); line(c, -4, 0, 38, 0, 38, 14); line(c, 24, 0, 24, 12); },
  tooth(c) { c.beginPath(); c.moveTo(-28, -26); c.quadraticCurveTo(0, -14, 28, -26); c.quadraticCurveTo(38, 0, 18, 38); c.quadraticCurveTo(8, 38, 0, 8); c.quadraticCurveTo(-8, 38, -18, 38); c.quadraticCurveTo(-38, 0, -28, -26); c.fill(); },
  compass(c) { circle(c, 0, 0, 36, false); poly(c, 14, -22, 8, 6, -14, 22, -8, -6); },
  note(c) { circle(c, -18, 26, 11); circle(c, 20, 20, 11); line(c, -8, 26, -8, -28, 30, -34, 30, 20); },
};

/** Shop window: 512x256 px covering the full width of a shop from pavement to fascia. Door on the right. */
function drawFront(c, kind, rand) {
  const W = 512, H = 256, R = (a, b) => a + rand() * (b - a), pick = (a) => a[Math.floor(rand() * a.length)];
  const DOOR = 392, SILL = 208; // window x: 10..380, sill at y 208
  const cool = ['screens', 'pharmacy', 'office', 'gallery'].includes(kind);
  const dark = ['bottles', 'dining'].includes(kind);
  const back = c.createLinearGradient(0, 0, 0, H);
  back.addColorStop(0, cool ? '#dfe3de' : dark ? '#6b4527' : '#e3bb7c');
  back.addColorStop(1, cool ? '#7f8a8c' : dark ? '#24170f' : '#6b4a2e');
  c.fillStyle = back; c.fillRect(0, 0, W, H);
  // Ceiling lamps, seen through the glass.
  for (let x = 45; x < 380; x += 82) {
    const y = R(22, 44), lamp = c.createRadialGradient(x, y, 2, x, y, 40);
    lamp.addColorStop(0, 'rgba(255,240,200,.95)'); lamp.addColorStop(1, 'rgba(255,230,170,0)');
    c.fillStyle = lamp; c.fillRect(x - 40, y - 40, 80, 80);
  }
  const shelves = (ys, item) => { for (const y of ys) { for (let x = 16; x < 372;) x += item(x, y); c.fillStyle = 'rgba(50,30,18,.9)'; c.fillRect(10, y, 370, 5); } };
  const person = (x, y, s, col) => { c.fillStyle = col; circle(c, x, y - 52 * s, 11 * s); c.beginPath(); c.ellipse(x, y - 14 * s, 18 * s, 30 * s, 0, 0, TAU); c.fill(); };
  const BRIGHT = ['#c8402f', '#e0a52b', '#3d7c4a', '#2f5f95', '#e8e0cf', '#8a3f6a', '#e27a3a'];
  const draw = {
    bread() { shelves([98, 152, SILL], (x, y) => { const w = R(20, 34); c.fillStyle = pick(['#c98a3f', '#a9682c', '#dba95e', '#8a5226']); c.beginPath(); c.ellipse(x + w / 2, y - 8, w / 2, R(8, 13), 0, 0, TAU); c.fill(); return w + 3; }); },
    cafe() { for (const x of [60, 175, 300]) { person(x - 28, SILL, 1, pick(['#3a4a5c', '#7b3b33', '#4d5a3a'])); person(x + 34, SILL, 0.95, pick(['#2c2c34', '#a37b46', '#5b4166'])); c.fillStyle = '#3b2618'; c.fillRect(x - 24, 168, 50, 6); c.fillRect(x - 2, 170, 6, 40); c.fillStyle = '#fff'; c.fillRect(x - 12, 158, 10, 9); c.fillRect(x + 8, 158, 10, 9); } },
    dining() { for (const x of [70, 190, 310]) { person(x - 34, SILL, 1.05, '#1e1a1c'); person(x + 36, SILL, 1, '#38262a'); c.fillStyle = '#efe7d8'; poly(c, x - 34, 166, x + 34, 166, x + 28, SILL, x - 28, SILL); c.fillStyle = '#ffd36b'; circle(c, x, 154, 6); c.fillRect(x - 2, 156, 4, 10); } },
    bottles() { shelves([92, 142], (x, y) => { const h = R(24, 38); c.fillStyle = pick(['#3f7a4e', '#a5662a', '#d9c98a', '#7a2e2a', '#5f8fa3']); c.fillRect(x, y - h, 9, h); c.fillRect(x + 3, y - h - 8, 3, 8); return 14; }); for (const x of [70, 160, 290]) person(x, SILL + 8, 1.1, '#17120f'); c.fillStyle = '#2b1a10'; c.fillRect(10, 188, 370, 20); },
    clothes() { for (const x of [55, 135, 250, 330]) { const k = pick(BRIGHT); c.fillStyle = '#d9cbb8'; circle(c, x, 72, 11); c.fillStyle = k; poly(c, x - 24, 90, x + 24, 90, x + 17, 140, x + 28, 186, x - 28, 186, x - 17, 140); c.fillStyle = '#2b2b2b'; c.fillRect(x - 2, 186, 4, 22); } c.fillStyle = '#4a3a2c'; c.fillRect(176, 96, 42, 3); for (let i = 0; i < 6; i++) { c.fillStyle = pick(BRIGHT); c.fillRect(177 + i * 7, 99, 6, 46); } },
    salon() { for (const x of [65, 185, 305]) { c.fillStyle = '#f7f3ea'; c.beginPath(); c.ellipse(x, 92, 30, 40, 0, 0, TAU); c.fill(); c.fillStyle = '#b9cdd2'; c.beginPath(); c.ellipse(x, 92, 25, 35, 0, 0, TAU); c.fill(); c.fillStyle = '#7b2b33'; c.fillRect(x - 22, 138, 44, 46); c.fillStyle = '#ccc'; c.fillRect(x - 3, 184, 6, 24); } person(185, 178, 0.8, '#33333b'); },
    grocery() { shelves([84, 126, 168, SILL], (x, y) => { const w = R(10, 22); c.fillStyle = pick(BRIGHT); if (y > 160) { circle(c, x + 8, y - 8, 9); return 17; } c.fillRect(x, y - R(18, 30), w, 30); return w + 2; }); },
    flowers() { for (let i = 0; i < 90; i++) { const x = R(18, 372), y = R(90, 185); c.strokeStyle = '#3c6b34'; c.lineWidth = 3; line(c, x, y, x + R(-6, 6), SILL); } for (let i = 0; i < 150; i++) { c.fillStyle = pick(['#d8436a', '#f0b429', '#fff2f2', '#a24fa8', '#e8703a', '#5a8f45', '#5a8f45']); circle(c, R(18, 372), R(84, 180), R(5, 11)); } },
    books() { shelves([86, 128, 170, SILL], (x, y) => { const w = R(6, 13), h = R(22, 34); c.fillStyle = pick(BRIGHT.concat('#26344a', '#6b4a2e')); c.fillRect(x, y - h, w, h); return w + 1; }); },
    bikes() { for (const [x, k] of [[70, '#c8402f'], [195, '#2f5f95'], [315, '#3d7c4a']]) { c.strokeStyle = '#1c1c1e'; c.lineWidth = 5; circle(c, x - 34, 178, 27, false); circle(c, x + 34, 178, 27, false); c.strokeStyle = k; line(c, x - 34, 178, x - 14, 134, x + 24, 134, x, 178, x - 34, 178); line(c, x, 178, x - 19, 122); line(c, x + 34, 178, x + 20, 118, x + 32, 114); } c.strokeStyle = '#2a2a2a'; for (const x of [130, 255]) circle(c, x, 78, 24, false); },
    home() { shelves([96, 150], (x, y) => { const w = R(16, 34); c.fillStyle = pick(BRIGHT); c.fillRect(x, y - R(16, 36), w, 36); return w + 7; }); for (const x of [70, 190, 310]) { c.fillStyle = pick(BRIGHT); c.fillRect(x - 34, 172, 68, 28); c.fillRect(x - 34, 156, 10, 44); c.fillRect(x + 24, 156, 10, 44); } },
    screens() { for (const y of [66, 134]) for (let x = 22; x < 340; x += 90) { c.fillStyle = '#121418'; c.fillRect(x, y, 80, 54); const s = c.createLinearGradient(x, y, x + 80, y + 54); s.addColorStop(0, pick(['#3fa0d8', '#e0a52b', '#8a4fc0'])); s.addColorStop(1, '#12324a'); c.fillStyle = s; c.fillRect(x + 4, y + 4, 72, 46); } },
    pharmacy() { shelves([84, 126, 168, SILL], (x, y) => { const w = R(9, 18); c.fillStyle = pick(['#ffffff', '#cfe6da', '#7fb89a', '#dfe9f2', '#e9c9c0']); c.fillRect(x, y - R(14, 26), w, 26); return w + 3; }); },
    gallery() { c.fillStyle = '#f0eee8'; c.fillRect(10, 40, 370, 168); for (const [x, y, w, h] of [[34, 66, 80, 100], [140, 78, 110, 72], [276, 60, 82, 112]]) { c.fillStyle = '#26262a'; c.fillRect(x - 4, y - 4, w + 8, h + 8); c.fillStyle = pick(BRIGHT); c.fillRect(x, y, w, h); for (let i = 0; i < 7; i++) { c.fillStyle = pick(BRIGHT); c.globalAlpha = 0.8; c.fillRect(x + R(0, w - 20), y + R(0, h - 20), R(8, 20), R(8, 20)); } c.globalAlpha = 1; } },
    office() { c.fillStyle = 'rgba(235,240,238,.75)'; c.fillRect(10, 120, 370, 60); for (const x of [40, 345]) { c.fillStyle = '#d9d2c4'; c.fillRect(x - 12, 180, 24, 28); c.fillStyle = '#3d6b3c'; for (let i = 0; i < 9; i++) circle(c, x + R(-20, 20), R(130, 178), R(8, 14)); } for (let y = 36; y < 92; y += 7) { c.fillStyle = 'rgba(245,245,240,.85)'; c.fillRect(10, y, 370, 4); } person(190, 200, 1, '#39404a'); },
    lobby() { c.fillStyle = '#7d2f35'; for (const x of [10, 330]) c.fillRect(x, 30, 50, 178); c.fillStyle = '#4a2f1d'; c.fillRect(120, 150, 150, 58); c.fillStyle = '#6d4a2e'; c.fillRect(114, 144, 162, 9); person(195, 150, 0.9, '#22314a'); c.fillStyle = '#3d6b3c'; for (let i = 0; i < 14; i++) circle(c, 300 + R(-18, 18), R(110, 170), 11); c.fillStyle = '#c9a24a'; c.fillRect(288, 172, 24, 36); },
  };
  draw[kind]();
  // Door: glass with whatever the background shows, a frame, a handle and a small "ÖPPET" sign.
  c.fillStyle = 'rgba(30,24,20,.35)'; c.fillRect(DOOR, 40, 110, H - 40);
  // Stone below the window.
  c.fillStyle = '#77716a'; c.fillRect(0, SILL + 6, DOOR - 6, H - SILL - 6);
  c.fillStyle = '#8c867e'; c.fillRect(0, SILL + 6, DOOR - 6, 6);
  // Sky reflections on the glass.
  c.fillStyle = 'rgba(205,225,240,.16)';
  poly(c, 40, 0, 130, 0, 30, 210, -60, 210); poly(c, 230, 0, 262, 0, 162, 210, 130, 210); poly(c, 300, 0, 380, 0, 280, 210, 200, 210); poly(c, 470, 0, 512, 0, 440, 240, 396, 240);
  // Frames.
  c.strokeStyle = '#2a2623'; c.lineWidth = 9;
  c.strokeRect(5, 5, W - 10, 34); c.strokeRect(5, 39, DOOR - 16, SILL - 36); line(c, 196, 5, 196, SILL);
  c.lineWidth = 12; c.strokeRect(DOOR, 40, 112, H - 36);
  c.fillStyle = '#4a4039'; c.fillRect(DOOR, 218, 112, 38);
  c.fillStyle = '#d6b25a'; c.fillRect(DOOR + 14, 128, 6, 34);
  c.fillStyle = '#f5f1e6'; c.fillRect(DOOR + 36, 90, 50, 24); c.fillStyle = '#2c6b3c'; circle(c, DOOR + 61, 102, 8); // no lettering: fronts are also used mirrored
}
