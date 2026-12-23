// One canvas texture holding everything shops need: 24 shop interiors, 152 name signs, icons, chalk boards
// and awning stripes. A single texture means a single material, so shops cost one draw call per map tile.
import { rng } from '../../core/geo.js';
import { TYPES } from './catalog.js';
import { shaded } from './shade.js';

const W = 2048, H = 4096;
const FRONT_W = 512, FRONT_H = 256, SIGN_W = 512, SIGN_H = 57, SQ = 128;
const SIGNS_Y = FRONT_H * 6, SQ_Y = SIGNS_Y + SIGN_H * 38;
export const STRIPES = ['#a5312b', '#2c5f45', '#2a4a78', '#c98a1e', '#33343a'];
const FRONTS = ['bread', 'cafe', 'dining', 'bottles', 'clothes', 'salon', 'grocery', 'flowers', 'books', 'bikes', 'home', 'screens', 'pharmacy', 'gallery', 'office', 'lobby',
  'booths', 'kitchen', 'counter', 'shoes', 'taps', 'barber', 'gym', 'waiting'];
export const SIGN_ASPECT = SIGN_W / SIGN_H;
// Kinds common enough to stand side by side get several drawings; neighbours never share one (see shops.js).
const LOOKS = { dining: ['dining', 'booths', 'kitchen'], cafe: ['cafe', 'counter'], clothes: ['clothes', 'shoes'], bottles: ['bottles', 'taps'], salon: ['salon', 'barber'] };
/** Floors, one bit per room in FRONTS: laid with tiles, or smooth. The others have floorboards. */
const bits = (names) => names.reduce((m, n) => m | 1 << FRONTS.indexOf(n), 0);
export const TILED = bits(['bread', 'cafe', 'bottles', 'grocery', 'flowers', 'kitchen', 'barber', 'salon']);
export const SMOOTH = bits(['screens', 'pharmacy', 'gallery', 'office', 'gym', 'waiting', 'bikes']);
export const looksOf = (front) => LOOKS[front] || [front];

/** Yields after each piece of a few milliseconds. `sharp`: the rooms get a texture of their own, twice as fine. */
export function* buildAtlas(THREE, renderer, sharp = false) {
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
  const K = sharp ? 2 : 1;
  // Each room is two layers, one above the other: the back wall, and (transparent around it) what stands in the window.
  const layers = [0, 1].map(() => { const l = document.createElement('canvas'); l.width = FRONT_W * K; l.height = FRONT_H * K; const c = shaded(l.getContext('2d')); c.scale(K, K); return c; });
  const own = sharp ? document.createElement('canvas') : null, G = sharp ? own.getContext('2d') : g;
  if (own) { own.width = W * K; own.height = FRONT_H * 6 * K; }
  // The window layer of every room again, half as big and without people, for closed shops.
  const empty = document.createElement('canvas'), eg = empty.getContext('2d');
  empty.width = W / 2; empty.height = FRONT_H / 4 * 6;
  for (const [i, name] of FRONTS.entries()) {
    const x = (i % 4) * FRONT_W, y = Math.floor(i / 4) * FRONT_H;
    for (const l of layers) l.clearRect(0, 0, FRONT_W, FRONT_H);
    drawRoom(...layers, name, rng(100 + i));
    if (!sharp) g.clearRect(x, y, FRONT_W, FRONT_H);
    layers.forEach((l, k) => G.drawImage(l.canvas, 0, 24 * K, FRONT_W * K, 192 * K, x * K, (y + k * FRONT_H / 2) * K, FRONT_W * K, FRONT_H / 2 * K));
    fronts[name] = rect(x, y, FRONT_W, FRONT_H, 0.2);
    yield;
    for (const l of layers) l.clearRect(0, 0, FRONT_W, FRONT_H);
    drawRoom(...layers, name, rng(100 + i), false);
    eg.drawImage(layers[1].canvas, 0, 24 * K, FRONT_W * K, 192 * K, x / 2, y / 4, FRONT_W / 2, FRONT_H / 4);
    yield;
  }

  let n = 0;
  const FONTS = ['700 40px Georgia, "DejaVu Serif", serif', '700 38px "Trebuchet MS", "DejaVu Sans", sans-serif', 'italic 700 40px Georgia, "Liberation Serif", serif', '600 38px "Gill Sans", "Liberation Sans", Arial, sans-serif'];
  for (const [key, t] of Object.entries(TYPES)) {
    yield;
    signs[key] = t.names.map((name, i) => {
      if (n >= 152) throw new Error('shops: sign atlas is full');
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
  // The card on the door: the upper half while open, the lower half after closing.
  const card = square((c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 33px Georgia, "DejaVu Serif", serif';
    for (const [y, col, word] of [[0, '#23563a', 'Öppet'], [64, '#8f231d', 'Stängt']]) {
      c.fillStyle = '#f5f1e6'; c.fillRect(0, y, SQ, 64); c.strokeStyle = c.fillStyle = col; c.lineWidth = 3; c.strokeRect(7, y + 7, SQ - 14, 50); c.fillText(word, 64, y + 33, 104);
    }
  });
  const half = (card[1] + card[3]) / 2, cards = [[card[0], half + 2 / H, card[2], card[3]], [card[0], card[1], card[2], half - 2 / H]];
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

  const upload = (canvas) => {
    const x = new THREE.CanvasTexture(canvas);
    x.colorSpace = THREE.SRGBColorSpace;
    x.premultiplyAlpha = true; // only the window displays have see-through parts
    x.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return x;
  };
  const texture = upload(canvas), rooms = own ? upload(own) : null, vacant = upload(empty);
  return { texture, rooms, vacant, fronts, signs, icons, boards, stripes, cards, white: [wm[0], wm[1], wm[0], wm[1]] };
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

// Wall colours, top and foot.
const WALLS = { bread: ['#e8d9b8', '#b79a6c'], cafe: ['#8fa08c', '#56665a'], counter: ['#dcb7a0', '#a4745c'], dining: ['#7a5130', '#3a2417'], booths: ['#4a5a50', '#26302a'], bottles: ['#7a5130', '#3a2417'],
  taps: ['#6d3a2a', '#331a12'], clothes: ['#e4ded2', '#aea290'], shoes: ['#c7cfd0', '#8b9698'], salon: ['#e6cfcb', '#b08f8c'], grocery: ['#e9e4d0', '#aaa283'], flowers: ['#c4d0b8', '#7f9078'],
  books: ['#5d6f66', '#35423c'], bikes: ['#d3d5d2', '#94989a'], home: ['#d9c6a4', '#a08660'], lobby: ['#c9a878', '#7d5a3a'] };

/**
 * One shop interior, 512x256 px for the full width of the shop from pavement to fascia; rows 24-216 are used. The shader in
 * shops.js hangs `wall` at the back of the room and stands `mid` just behind the glass, so they shift as you ride past.
 */
function drawRoom(wall, mid, kind, rand, people = true) {
  const W = 512, H = 256, R = (a, b) => a + rand() * (b - a), pick = (a) => a[Math.floor(rand() * a.length)];
  const SILL = 208; // where the window display stands
  const cool = ['screens', 'pharmacy', 'office', 'gallery', 'gym', 'waiting'].includes(kind);
  const dark = ['bottles', 'dining', 'booths', 'taps'].includes(kind);
  let c = wall; // the layer being drawn on
  const back = c.createLinearGradient(0, 0, 0, H);
  const [top, foot] = WALLS[kind] ?? (cool ? ['#dfe3de', '#a9b2b2'] : ['#e6c48c', '#a87a4c']);
  back.addColorStop(0, top); back.addColorStop(1, foot);
  c.fillStyle = back; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(40,24,14,.45)'; c.fillRect(0, 200, W, 16); // skirting
  // The door to the back room.
  c.fillStyle = cool ? '#8f9a9a' : '#3f2a1c'; c.fillRect(412, 84, 64, 132); c.fillStyle = cool ? '#c3cbc9' : '#6a4a30'; c.fillRect(418, 90, 52, 126);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(425, 98, 38, 44); c.fillRect(425, 152, 38, 48); c.fillStyle = '#d6b25a'; c.fillRect(422, 146, 6, 4);
  const pictures = (xs) => { for (const x of xs) { c.fillStyle = '#c9a45e'; c.fillRect(x - 3, 74, 48, 36); c.fillStyle = pick(BRIGHT); c.fillRect(x, 77, 42, 30); c.fillStyle = 'rgba(255,240,210,.5)'; c.fillRect(x + 6, 84, R(12, 28), 10); } };
  const shelves = (ys, item) => { for (const y of ys) { for (let x = 16; x < 372;) x += item(x, y); c.fillStyle = 'rgba(50,30,18,.9)'; c.fillRect(10, y, 370, 5); } };
  // A guest or shopkeeper from the hips up: shoulders, arms, neck, face and hair.
  const person = (x, y, s, col) => {
    const skin = pick(['#e8b995', '#d9a07a', '#f0c8a8', '#8d5a3c', '#c98d66']), hair = pick(['#2a1c14', '#5a3a22', '#b98a4a', '#8a8580', '#1a1716']), long = rand() < 0.4, turn = R(-2.5, 2.5) * s;
    if (!people) return; // after the dice are rolled, so the rest of the room stays the same
    if (long) { c.fillStyle = hair; c.beginPath(); c.ellipse(x, y - 50 * s, 10.5 * s, 15 * s, 0, 0, TAU); c.fill(); }
    c.fillStyle = skin; c.fillRect(x - 3.5 * s, y - 48 * s, 7 * s, 10 * s);
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 5 * s, y - 41 * s); c.quadraticCurveTo(x - 17 * s, y - 39 * s, x - 18 * s, y - 28 * s); c.lineTo(x - 19 * s, y - 4 * s); c.lineTo(x - 13 * s, y + 8 * s);
    c.lineTo(x + 13 * s, y + 8 * s); c.lineTo(x + 19 * s, y - 4 * s); c.lineTo(x + 18 * s, y - 28 * s); c.quadraticCurveTo(x + 17 * s, y - 39 * s, x + 5 * s, y - 41 * s); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.6 * s; line(c, x - 12 * s, y - 28 * s, x - 11 * s, y + 4 * s); line(c, x + 12 * s, y - 28 * s, x + 11 * s, y + 4 * s);
    c.fillStyle = skin; circle(c, x - 15 * s, y - 2 * s, 3.4 * s); circle(c, x + 15 * s, y - 2 * s, 3.4 * s);
    c.beginPath(); c.ellipse(x + turn, y - 54 * s, 7.6 * s, 9.6 * s, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(50,24,16,.4)'; for (const e of [-2.7, 2.7]) circle(c, x + turn * 1.5 + e * s, y - 54.5 * s, 1.1 * s); // eyes, too small to have an expression
    c.fillStyle = hair; c.beginPath(); c.ellipse(x - turn * 0.4, y - 58 * s, 8.8 * s, 7.4 * s, 0, Math.PI * 0.94, Math.PI * 2.06); c.fill();
  };
  // Shop dummy on a stand, in a dress or in a coat and trousers.
  const mannequin = (x, k, dress) => {
    c.fillStyle = '#8d8a84'; c.fillRect(x - 1.5, 186, 3, 20); c.beginPath(); c.ellipse(x, 206, 13, 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#e2d6c4'; c.beginPath(); c.ellipse(x, 70, 7, 9.5, 0, 0, TAU); c.fill(); c.fillRect(x - 3, 77, 6, 11);
    c.strokeStyle = dress ? '#e2d6c4' : k; c.lineWidth = 7; c.lineCap = 'round'; line(c, x - 15, 93, x - 21, 116, x - 17, 138); line(c, x + 15, 93, x + 20, 116, x + 23, 137);
    if (!dress) { c.fillStyle = '#2b3242'; poly(c, x - 13, 136, x + 13, 136, x + 11, 196, x + 2, 196, x, 150, x - 2, 196, x - 11, 196); }
    c.fillStyle = k; c.beginPath(); c.moveTo(x - 7, 86); c.quadraticCurveTo(x - 18, 87, x - 18, 96); c.quadraticCurveTo(x - 10, 112, x - 11, 122);
    if (dress) { c.quadraticCurveTo(x - 17, 150, x - 24, 182); c.quadraticCurveTo(x, 190, x + 24, 182); c.quadraticCurveTo(x + 17, 150, x + 11, 122); } else { c.lineTo(x - 15, 148); c.lineTo(x + 15, 148); c.lineTo(x + 11, 122); }
    c.quadraticCurveTo(x + 10, 112, x + 18, 96); c.quadraticCurveTo(x + 18, 87, x + 7, 86); c.quadraticCurveTo(x, 94, x - 7, 86); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1.5; if (dress) { line(c, x - 11, 122, x + 11, 122); line(c, x - 5, 126, x - 9, 184); line(c, x + 6, 126, x + 10, 184); } else { line(c, x, 92, x, 148); for (const y of [104, 118, 132]) { c.fillStyle = '#f4ead2'; circle(c, x + 4, y, 1.6); } }
  };
  const BRIGHT = ['#c8402f', '#e0a52b', '#3d7c4a', '#2f5f95', '#e8e0cf', '#8a3f6a', '#e27a3a'];
  const WOOL = ['#7c2f2c', '#b98a52', '#3f5240', '#2f3f58', '#d9cfba', '#5c3448', '#8c8a84', '#a65a38', '#26282e'], SPINES = ['#7a2f2a', '#c2a35c', '#35543f', '#2f4a6b', '#dcd2bb', '#5a3350', '#b56a3a', '#26344a', '#6b4a2e'];
  const leaf = (x, y, r) => { const a = R(-0.6, 0.6); for (const s of [-0.9, 0.7]) { c.beginPath(); c.ellipse(x, y, r * 1.35, r * 0.42, a + s, 0, TAU); c.fill(); } };
  const draw = {
    bread() { // round loaves, long loaves and buns, scored across the top
      const loaf = (x, y) => {
        const long = rand() < 0.35, w = long ? R(34, 46) : R(17, 27), h = long ? R(9, 12) : R(11, 17), k = pick(['#b9793a', '#94591f', '#c98f4c', '#6f421d', '#a8652a']);
        c.fillStyle = k; c.beginPath(); c.moveTo(x, y - 1); c.quadraticCurveTo(x - 1, y - h, x + w * 0.3, y - h); c.lineTo(x + w * 0.7, y - h); c.quadraticCurveTo(x + w + 1, y - h, x + w, y - 1); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(246,222,178,.6)'; c.lineWidth = 1.6; for (let i = 6; i < w - 5; i += 7) line(c, x + i, y - h * 0.45, x + i + 4, y - h + 1.5);
        return w + R(1, 5);
      };
      shelves([88, 128, 168], loaf); c = mid; shelves([174, SILL], loaf); },
    cafe() { c.fillStyle = '#25302c'; c.fillRect(30, 58, 170, 70); c.fillStyle = '#e9e2cf'; for (let y = 70; y < 122; y += 12) { c.fillRect(44, y, R(50, 86), 4); c.fillRect(162, y, 24, 4); } pictures([238, 318]); c = mid; for (const x of [60, 175, 300]) { person(x - 28, SILL, 1, pick(['#3a4a5c', '#7b3b33', '#4d5a3a'])); person(x + 34, SILL, 0.95, pick(['#2c2c34', '#a37b46', '#5b4166'])); c.fillStyle = '#3b2618'; c.fillRect(x - 24, 168, 50, 6); c.fillRect(x - 2, 170, 6, 40); c.fillStyle = '#fff'; c.fillRect(x - 12, 158, 10, 9); c.fillRect(x + 8, 158, 10, 9); } },
    dining() { pictures([40, 130, 220, 310]); c = mid; for (const x of [70, 190, 310]) { person(x - 36, SILL, 1.05, pick(['#1e1a1c', '#2d3a4a', '#4a2a22'])); person(x + 38, SILL, 1, pick(['#38262a', '#27382f', '#57432c'])); c.fillStyle = '#a89878'; poly(c, x - 27, 172, x + 27, 172, x + 23, SILL, x - 23, SILL); c.fillStyle = '#cdbf9f'; c.fillRect(x - 28, 168, 56, 6); c.fillStyle = '#f3ecdc'; c.fillRect(x - 20, 165, 13, 3); c.fillRect(x + 8, 165, 13, 3); c.fillStyle = '#ffd36b'; circle(c, x, 155, 5); c.fillRect(x - 2, 157, 4, 11); } },
    booths() { // sofas along the wall under pictures and low pendant lamps
      for (const [x, k] of [[36, '#7d3b2c'], [104, '#3f5a55'], [262, '#8a6a34'], [330, '#4b3a5a']]) { c.fillStyle = '#c9a45e'; c.fillRect(x - 3, 74, 40, 32); c.fillStyle = k; c.fillRect(x, 77, 34, 26); }
      c = mid;
      for (const x of [62, 292]) { c.fillStyle = '#5d2230'; c.fillRect(x - 56, 142, 112, 66); c.fillStyle = '#7a3040'; for (let i = 0; i < 4; i++) c.fillRect(x - 54 + i * 28, 145, 25, 34); person(x - 32, SILL - 2, 0.95, pick(['#d0b48a', '#3c5470'])); if (rand() < 0.8) person(x + 32, SILL - 2, 0.95, pick(['#87523c', '#2c3a30'])); c.fillStyle = '#4a2f1b'; c.fillRect(x - 24, 176, 48, 6); c.fillRect(x - 3, 180, 6, 28); c.fillStyle = '#f3ecdc'; c.fillRect(x - 16, 173, 12, 3); }
      c.fillStyle = '#9a5a34'; poly(c, 162, SILL, 168, 176, 196, 176, 190, SILL); c.fillStyle = '#4c7a3e'; for (let i = 0; i < 16; i++) leaf(179 + R(-22, 22), R(112, 174), R(7, 12));
      for (const x of [62, 292]) { c.strokeStyle = '#181210'; c.lineWidth = 3; line(c, x, 40, x, 108); c.fillStyle = '#d98a3a'; poly(c, x - 9, 108, x + 9, 108, x + 22, 126, x - 22, 126); c.fillStyle = '#ffe9b0'; c.fillRect(x - 20, 126, 40, 4); } },
    kitchen() { // open kitchen: white tiles, hanging pans, cooks, stools at the counter
      c.fillStyle = '#d5cdb9'; c.fillRect(0, 24, 400, 150); c.strokeStyle = 'rgba(90,80,65,.35)'; c.lineWidth = 1.5; for (let y = 52; y < 160; y += 12) line(c, 10, y, 380, y); for (let x = 22; x < 380; x += 20) line(c, x, 40, x, 160);
      c.fillStyle = '#33383a'; c.fillRect(24, 72, 330, 4); for (let x = 40; x < 345; x += R(24, 36)) { c.fillStyle = pick(['#a9622f', '#3a3f42', '#8d9396']); c.fillRect(x - 1, 76, 3, 12); circle(c, x, 96, R(8, 11)); }
      for (const x of [96, 258]) { person(x, 172, 1, '#f1efe8'); c.fillStyle = '#fbfaf5'; c.fillRect(x - 10, 98, 20, 14); }
      c = mid;
      c.fillStyle = '#5a3a22'; c.fillRect(10, 156, 370, 52); c.fillStyle = '#8b6138'; c.fillRect(10, 152, 370, 8); for (let x = 34; x < 370; x += 42) { c.fillStyle = pick(['#f3ecdc', '#c8402f', '#5f8a4a']); c.fillRect(x, 146, 16, 6); }
      for (const x of [58, 146, 234, 322]) { c.fillStyle = '#1d1a18'; c.fillRect(x - 15, 178, 30, 6); c.fillRect(x - 2, 184, 4, 24); } },
    counter() { // cake counter with a menu on the wall
      c.fillStyle = '#25302c'; c.fillRect(40, 58, 150, 62); c.fillStyle = '#e9e2cf'; for (let y = 68; y < 114; y += 11) { c.fillRect(52, y, R(50, 78), 4); c.fillRect(156, y, 22, 4); }
      pictures([240, 330]); c = mid;
      person(250, 176, 1, '#3c5a50'); person(330, SILL, 1.1, pick(['#7b3b33', '#2f4664'])); c.fillStyle = '#8d9396'; c.fillRect(186, 112, 38, 38); c.fillStyle = '#c8402f'; c.fillRect(190, 118, 30, 6);
      c.fillStyle = '#6b4327'; c.fillRect(22, 150, 270, 58); c.fillStyle = '#f7ecd0'; c.fillRect(30, 154, 148, 44); for (const y of [174, 196]) { for (let x = 38; x < 170; x += 22) { c.fillStyle = pick(['#c98a3f', '#8a3f4a', '#f0d9b0', '#5a3420', '#7fa05a']); c.beginPath(); c.arc(x + 8, y - 2, 8, Math.PI, 0); c.fill(); } c.fillStyle = '#9b8a6a'; c.fillRect(30, y, 148, 3); } },
    taps() { // long bar with beer taps, barrels on the wall and guests on stools
      for (const x of [52, 128, 264, 340]) { c.fillStyle = '#8a5a2e'; circle(c, x, 88, 27); c.fillStyle = '#b07a42'; circle(c, x, 88, 21); c.strokeStyle = '#4a2c14'; c.lineWidth = 2; for (let k = -14; k <= 14; k += 7) line(c, x + k, 72, x + k, 104); c.fillStyle = '#d6b25a'; circle(c, x, 96, 4); }
      c = mid;
      person(196, 172, 1, '#d8d0bf');
      c.fillStyle = '#4a2a16'; c.fillRect(10, 156, 370, 52); c.fillStyle = '#9a6a38'; c.fillRect(10, 150, 370, 8);
      c.fillStyle = '#d6b25a'; c.fillRect(120, 124, 60, 6); for (const x of [126, 146, 166]) { c.fillRect(x, 128, 6, 22); c.fillStyle = pick(BRIGHT); c.fillRect(x - 1, 108, 8, 18); c.fillStyle = '#d6b25a'; }
      for (const x of [60, 236, 306]) { c.fillStyle = '#e0a02c'; c.fillRect(x + 22, 134, 10, 16); c.fillStyle = '#fff6e0'; c.fillRect(x + 22, 130, 10, 5); person(x, 196, 1.05, pick(['#3b4c63', '#6e3a30', '#4f5d3c'])); c.fillStyle = '#1d1410'; c.fillRect(x - 13, 190, 26, 5); c.fillRect(x - 2, 195, 4, 13); } },
    barber() { // barber chairs in front of a tiled wall, shelf of bottles, striped pole
      c.fillStyle = '#dfe3dc'; c.fillRect(0, 24, 400, 116); c.fillStyle = '#2f4a4a'; c.fillRect(0, 140, 400, 76);
      for (const x of [84, 292]) { c = wall; c.fillStyle = '#7a5230'; c.fillRect(x - 42, 56, 84, 62); c.fillStyle = '#b4c8cc'; c.fillRect(x - 37, 61, 74, 52); c = mid; c.fillStyle = '#1f1c1b'; c.fillRect(x - 20, 128, 40, 36); c.fillStyle = '#8f2f2c'; c.fillRect(x - 24, 160, 48, 14); c.fillStyle = '#c9ccc8'; c.fillRect(x - 4, 174, 8, 26); c.fillRect(x - 18, 200, 36, 6); }
      person(84, 168, 0.85, '#efece4'); person(128, 200, 1.1, '#2b2f38'); c = wall;
      for (let x = 146; x < 232; x += 11) { c.fillStyle = pick(BRIGHT.concat('#5f8fa3', '#3f7a4e')); c.fillRect(x, 96, 7, 18); } c.fillStyle = '#7a5230'; c.fillRect(140, 114, 100, 5); c = mid;
      c.save(); c.beginPath(); c.rect(352, 74, 16, 80); c.clip(); c.fillStyle = '#fff'; c.fillRect(352, 74, 16, 80); for (let y = 60; y < 170; y += 24) { c.fillStyle = '#b8322c'; poly(c, 352, y + 12, 368, y, 368, y + 8, 352, y + 20); c.fillStyle = '#2c4f8c'; poly(c, 352, y + 24, 368, y + 12, 368, y + 20, 352, y + 32); } c.restore(); c.fillStyle = '#c9ccc8'; c.fillRect(349, 68, 22, 7); c.fillRect(349, 153, 22, 7); },
    gym() { // mirror wall, treadmills with runners, rack of weights
      c.fillStyle = '#4b5660'; c.fillRect(0, 24, 512, 192); c.fillStyle = '#c8e650'; c.fillRect(0, 58, 512, 7); c.fillStyle = '#5d6b74'; c.fillRect(204, 78, 166, 74); c = mid;
      for (const [x, k] of [[62, '#d8573a'], [148, '#3f9ac2']]) { c.fillStyle = '#17191c'; c.fillRect(x - 36, 194, 74, 10); c.strokeStyle = '#aab2b6'; c.lineWidth = 5; line(c, x + 32, 194, x + 26, 130, x + 12, 132); c.strokeStyle = '#22262b'; c.lineWidth = 9; line(c, x - 6, 162, x + 10, 178, x + 2, 194); line(c, x - 6, 162, x - 14, 180, x - 30, 184); c.fillStyle = k; c.fillRect(x - 15, 122, 19, 42); c.strokeStyle = '#d9a77f'; c.lineWidth = 6; line(c, x - 6, 130, x + 4, 146, x + 16, 138); c.fillStyle = '#d9a77f'; circle(c, x - 3, 110, 10); }
      c.fillStyle = '#17191c'; for (const y of [166, 192]) { c.fillRect(204, y, 166, 5); } for (let x = 216; x < 362; x += 25) for (const y of [159, 185]) { c.fillStyle = pick(['#16181b', '#16181b', '#c8e650', '#d8573a']); c.fillRect(x - 9, y - 7, 6, 14); c.fillRect(x + 5, y - 7, 6, 14); c.fillStyle = '#aab2b6'; c.fillRect(x - 3, y - 2, 8, 4); } },
    waiting() { // waiting room: pale wall, chairs, a poster, a plant and the reception desk
      c.fillStyle = '#dce6e4'; c.fillRect(0, 24, 400, 192); c.fillStyle = '#b9cbc8'; c.fillRect(0, 176, 400, 40);
      c.fillStyle = '#fff'; c.fillRect(52, 66, 52, 64); c.fillStyle = '#7fb0a6'; c.fillRect(57, 71, 42, 36); c.fillStyle = '#aab6b6'; for (const y of [112, 119]) c.fillRect(57, y, 36, 3);
      pictures([240, 320]); c = mid;
      for (const [x, k] of [[36, '#3f7f86'], [82, '#d08a4a'], [128, '#3f7f86']]) { c.fillStyle = k; c.fillRect(x - 17, 146, 34, 24); c.fillRect(x - 19, 172, 38, 8); c.fillStyle = '#6f7a7a'; c.fillRect(x - 17, 180, 4, 26); c.fillRect(x + 13, 180, 4, 26); }
      person(82, 184, 0.95, '#6a4a5c'); person(306, 172, 0.95, '#f4f7f6'); c.fillStyle = '#c7a77c'; c.fillRect(236, 156, 134, 52); c.fillStyle = '#f3f1ea'; c.fillRect(230, 150, 146, 8); c.fillStyle = '#2a3034'; c.fillRect(256, 128, 30, 20);
      c.fillStyle = '#e7e2d6'; c.fillRect(170, 180, 26, 28); c.fillStyle = '#4c7f4a'; for (let i = 0; i < 16; i++) leaf(183 + R(-20, 20), R(118, 180), R(7, 12)); },
    shoes() { // shelves of shoes and bags beside one mannequin
      for (const y of [92, 134, 176]) { for (let x = 24; x < 190; x += 33) { c.fillStyle = pick(WOOL.concat('#6b4a2e')); if (rand() < 0.3) { c.fillRect(x, y - 20, 22, 20); c.strokeStyle = c.fillStyle; c.lineWidth = 3; c.beginPath(); c.arc(x + 11, y - 20, 7, Math.PI, 0); c.stroke(); } else { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 14); c.lineTo(x + 9, y - 12); c.quadraticCurveTo(x + 14, y - 5, x + 25, y - 5); c.lineTo(x + 25, y); c.fill(); } } c.fillStyle = '#8b6138'; c.fillRect(14, y, 180, 4); }
      c = mid;
      mannequin(336, pick(WOOL), false);
      c.fillStyle = '#33343a'; c.fillRect(210, 88, 94, 4); for (let i = 0; i < 9; i++) { c.fillStyle = pick(WOOL); c.fillRect(214 + i * 10, 92, 8, R(56, 84)); } },
    bottles() { shelves([92, 142], (x, y) => { const h = R(24, 38); c.fillStyle = pick(['#3f7a4e', '#a5662a', '#d9c98a', '#7a2e2a', '#5f8fa3']); c.fillRect(x, y - h, 9, h); c.fillRect(x + 3, y - h - 8, 3, 8); return 14; }); c = mid; for (const x of [70, 160, 290]) person(x, SILL + 8, 1.1, '#17120f'); c.fillStyle = '#2b1a10'; c.fillRect(10, 188, 370, 20); },
    clothes() { for (const r of [30, 230]) { c.fillStyle = '#4a3a2c'; c.fillRect(r, 92, 130, 4); for (let i = 0; i < 15; i++) { c.fillStyle = pick(WOOL); c.fillRect(r + 3 + i * 8, 96, 7, R(56, 78)); } } c = mid; for (const x of [55, 135, 250, 330]) mannequin(x, pick(WOOL), rand() < 0.5); },
    salon() { for (const x of [65, 185, 305]) { c = wall; c.fillStyle = '#f7f3ea'; c.beginPath(); c.ellipse(x, 92, 30, 40, 0, 0, TAU); c.fill(); c.fillStyle = '#b9cdd2'; c.beginPath(); c.ellipse(x, 92, 25, 35, 0, 0, TAU); c.fill(); c = mid; c.fillStyle = '#7b2b33'; c.fillRect(x - 22, 138, 44, 46); c.fillStyle = '#ccc'; c.fillRect(x - 3, 184, 6, 24); } person(185, 178, 0.8, '#33333b'); },
    grocery() { // jars and packets with labels on the wall, crates of fruit and vegetables in the window
      const TINS = ['#7d2f28', '#c9a14a', '#3f6147', '#33506e', '#d9d0bb', '#8a5a34', '#a9553a'];
      let left = 0, k, w, h;
      shelves([84, 122, 160], (x, y) => {
        if (--left < 1) { left = 2 + Math.floor(rand() * 4); k = pick(TINS); w = R(8, 15); h = R(17, 29); } // a few of the same in a row
        c.fillStyle = k; c.fillRect(x, y - h, w, h); c.fillStyle = '#efe6cf'; c.fillRect(x + 1, y - h * 0.68, w - 2, h * 0.34); return w + 1.5;
      });
      c = mid;
      for (const y of [172, SILL]) for (let x = 14; x < 370; x += 45) {
        const k = pick(['#a8322a', '#6f8f3a', '#d0782a', '#d9b23c', '#4a2f4c', '#b5803c', '#3f6b35']), r = R(4.2, 6);
        for (let row = 2; row >= 0; row--) for (let i = r + row * 2; i < 41 - row * 2; i += r * 1.75) { c.fillStyle = k; circle(c, x + i, y - 10 - row * r * 1.1 + R(-1, 1), r); }
        c.fillStyle = '#8f6b42'; c.fillRect(x, y - 13, 42, 6.5); c.fillRect(x, y - 6, 42, 6);
        c.fillStyle = '#23282a'; c.fillRect(x + 13, y - 12, 16, 9); c.fillStyle = 'rgba(240,236,224,.9)'; c.fillRect(x + 16, y - 9, 10, 2);
      } },
    flowers() { // zinc buckets, each with one kind of flower
      const bunch = (x, y, s) => {
        const k = pick(['#c23a5c', '#e0a42c', '#f4ecec', '#8a4a96', '#d5652f', '#e79ab0', '#b3262e']), heads = [];
        c.strokeStyle = '#3c6233'; c.lineWidth = 1.8 * s;
        for (let i = 0; i < 17; i++) { const a = R(-1, 1), hx = x + a * 23 * s, hy = y - R(38, 66) * s + a * a * 12 * s; heads.push(hx, hy); line(c, x + a * 9 * s, y - 14 * s, hx, hy); }
        for (let i = 0; i < 12; i++) { c.fillStyle = pick(['#4a7a3c', '#3a6331', '#5c8a48']); c.beginPath(); c.ellipse(x + R(-19, 19) * s, y - R(26, 52) * s, 8 * s, 2.8 * s, R(-1.2, 1.2) + Math.PI / 2, 0, TAU); c.fill(); }
        for (let i = 0; i < heads.length; i += 2) {
          const [hx, hy, r, a] = [heads[i], heads[i + 1], R(4, 6) * s, R(0, TAU)];
          c.fillStyle = k; for (let n = 0; n < 6; n++) { c.beginPath(); c.ellipse(hx + Math.cos(a + n * TAU / 6) * r * 0.62, hy + Math.sin(a + n * TAU / 6) * r * 0.62, r * 0.6, r * 0.34, a + n * TAU / 6, 0, TAU); c.fill(); }
          c.strokeStyle = 'rgba(40,10,20,.22)'; c.lineWidth = 0.8; for (let n = 0; n < 3; n++) line(c, hx, hy, hx + Math.cos(a + (n + 0.5) * TAU / 3) * r, hy + Math.sin(a + (n + 0.5) * TAU / 3) * r);
          c.fillStyle = k === '#e0a42c' ? '#5a3418' : '#d9b040'; circle(c, hx, hy, r * 0.26);
        }
        c.fillStyle = '#8b9495'; poly(c, x - 14 * s, y - 24 * s, x + 14 * s, y - 24 * s, x + 11 * s, y, x - 11 * s, y); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x - 14 * s, y - 24 * s, 28 * s, 2 * s);
      };
      for (let x = 34; x < 372; x += 42) bunch(x, 134, 0.8);
      c.fillStyle = '#6b4a2c'; c.fillRect(10, 134, 370, 5);
      for (let x = 34; x < 372; x += 42) bunch(x, 200, 0.8);
      c = mid; for (let x = 36; x < 372; x += 52) bunch(x, SILL, 1.15); },
    books() { const book = (x, y) => { const w = R(6, 13), h = R(22, 34); c.fillStyle = pick(SPINES); c.fillRect(x, y - h, w, h); c.fillStyle = 'rgba(240,222,170,.65)'; c.fillRect(x + 1, y - h + 4, w - 2, 1.5); c.fillRect(x + 1, y - 7, w - 2, 1.5); return w + 1; }; shelves([68, 104, 140, 176], book); c = mid; shelves([SILL], book); for (const x of [60, 150, 240, 320]) { c.fillStyle = pick(SPINES); c.fillRect(x, 138, 26, 36); c.fillStyle = '#f4ead2'; c.fillRect(x + 5, 146, 16, 5); } },
    bikes() { c.strokeStyle = '#2a2a2a'; c.lineWidth = 5; for (const x of [50, 130, 255, 340]) circle(c, x, 78, 24, false); c = mid; for (const [x, k] of [[70, '#c8402f'], [195, '#2f5f95'], [315, '#3d7c4a']]) { c.strokeStyle = '#1c1c1e'; c.lineWidth = 5; circle(c, x - 34, 178, 27, false); circle(c, x + 34, 178, 27, false); c.strokeStyle = k; line(c, x - 34, 178, x - 14, 134, x + 24, 134, x, 178, x - 34, 178); line(c, x, 178, x - 19, 122); line(c, x + 34, 178, x + 20, 118, x + 32, 114); } },
    home() { shelves([96, 150], (x, y) => { const w = R(16, 34); c.fillStyle = pick(BRIGHT); c.fillRect(x, y - R(16, 36), w, 36); return w + 7; }); c = mid; for (const x of [70, 190, 310]) { c.fillStyle = pick(BRIGHT); c.fillRect(x - 34, 172, 68, 28); c.fillRect(x - 34, 156, 10, 44); c.fillRect(x + 24, 156, 10, 44); } },
    screens() { for (const y of [66, 140]) { c = y > 100 ? mid : wall; for (let x = 22; x < 340; x += 90) { c.fillStyle = '#121418'; c.fillRect(x, y, 80, 54); const s = c.createLinearGradient(x, y, x + 80, y + 54); s.addColorStop(0, pick(['#3fa0d8', '#e0a52b', '#8a4fc0'])); s.addColorStop(1, '#12324a'); c.fillStyle = s; c.fillRect(x + 4, y + 4, 72, 46); } } },
    pharmacy() { const box = (x, y) => { const w = R(9, 18); c.fillStyle = pick(['#ffffff', '#cfe6da', '#7fb89a', '#dfe9f2', '#e9c9c0']); c.fillRect(x, y - R(14, 26), w, 26); return w + 3; }; shelves([84, 122, 160], box); c = mid; shelves([SILL], box); c.fillStyle = '#2f8a5a'; c.fillRect(176, 110, 18, 58); c.fillRect(156, 130, 58, 18); },
    gallery() { c.fillStyle = '#f0eee8'; c.fillRect(0, 24, 512, 192); for (const [x, y, w, h] of [[34, 66, 80, 100], [140, 78, 110, 72], [276, 60, 82, 112]]) { c.fillStyle = '#26262a'; c.fillRect(x - 4, y - 4, w + 8, h + 8); c.fillStyle = pick(BRIGHT); c.fillRect(x, y, w, h); for (let i = 0; i < 7; i++) { c.fillStyle = pick(BRIGHT); c.globalAlpha = 0.8; c.fillRect(x + R(0, w - 20), y + R(0, h - 20), R(8, 20), R(8, 20)); } c.globalAlpha = 1; } c = mid; c.fillStyle = '#e4e1d8'; c.fillRect(106, 164, 40, 44); c.fillStyle = '#6a5a48'; c.beginPath(); c.ellipse(126, 144, 11, 21, 0.4, 0, TAU); c.fill(); person(300, 212, 1.15, '#2c3340'); },
    office() { shelves([92, 130], (x, y) => { c.fillStyle = pick(['#3f5f7a', '#8a3a34', '#e6e2d8', '#4d6a50']); c.fillRect(x, y - 28, 10, 28); return 12; }); c = mid; c.fillStyle = 'rgba(235,240,238,.75)'; c.fillRect(10, 120, 370, 60); for (const x of [40, 345]) { c.fillStyle = '#d9d2c4'; c.fillRect(x - 12, 180, 24, 28); c.fillStyle = '#3d6b3c'; for (let i = 0; i < 9; i++) leaf(x + R(-20, 20), R(130, 178), R(8, 14)); } for (let y = 36; y < 92; y += 7) { c.fillStyle = 'rgba(245,245,240,.85)'; c.fillRect(10, y, 370, 4); } person(190, 200, 1, '#39404a'); },
    lobby() { pictures([90, 180, 270]); c = mid; c.fillStyle = '#7d2f35'; for (const x of [10, 330]) c.fillRect(x, 30, 50, 178); c.fillStyle = '#4a2f1d'; c.fillRect(120, 150, 150, 58); c.fillStyle = '#6d4a2e'; c.fillRect(114, 144, 162, 9); person(195, 150, 0.9, '#22314a'); c.fillStyle = '#3d6b3c'; for (let i = 0; i < 14; i++) leaf(300 + R(-18, 18), R(110, 170), 11); c.fillStyle = '#c9a24a'; c.fillRect(288, 172, 24, 36); },
  };
  draw[kind]();
}
