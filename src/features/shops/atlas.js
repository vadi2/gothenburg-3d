// Canvas textures for the shops: one with the name signs (signs.js), icons, chalk boards and awning stripes, so everything outside
// the glass is one material, and one with the rooms behind it.
import { rng } from '../../core/geo.js';
import { uploadCanvas } from '../../core/upload-canvas.js';
import { TYPES } from './catalog.js';
import { drawName, EDGE, ICONS, measureName } from './signs.js';
import { shaded } from './shade.js';

const W = 2048; // of the rooms
const FRONT_W = 512, FRONT_H = 256, SIGN_W = 512, SIGN_H = 57, SQ = 128;
const LEAST = 20, SQUARES = 160; // squares in a row, at least, and how many in all
const MOST = 4096; // px: some phones take no higher sheet (Cinematic: 8192)
export const STRIPES = ['#8a3a34', '#3b5a49', '#3a4c66', '#a98340', '#3b3c40'];
export const FRONTS = ['bread', 'cafe', 'dining', 'bottles', 'clothes', 'salon', 'grocery', 'flowers', 'books', 'bikes', 'home', 'screens', 'pharmacy', 'gallery', 'office', 'lobby',
  'booths', 'kitchen', 'counter', 'shoes', 'taps', 'barber', 'gym', 'waiting', 'toys', 'pets', 'glasses', 'music', 'interior', 'footwear', 'laundry'];
export const ROWS = Math.ceil(FRONTS.length / 4); // of rooms, four across
export const SIGN_ASPECT = SIGN_W / SIGN_H; // of a board; the sheet has only the middle of it, with the name
const PAD = 3; // px a drawing is pulled in, so that mipmaps don't bleed between cells
// Kinds common enough to stand side by side get several drawings; neighbours never share one (see shops.js).
const LOOKS = { dining: ['dining', 'booths', 'kitchen'], cafe: ['cafe', 'counter'], clothes: ['clothes', 'shoes'], bottles: ['bottles', 'taps'], salon: ['salon', 'barber'] };
/** Floors, one bit per room in FRONTS: laid with tiles, or smooth. The others have floorboards. */
const bits = (names) => names.reduce((m, n) => m | 1 << FRONTS.indexOf(n), 0);
export const TILED = bits(['bread', 'cafe', 'bottles', 'grocery', 'flowers', 'kitchen', 'barber', 'salon', 'pets', 'laundry']);
export const COOL = ['screens', 'pharmacy', 'office', 'gallery', 'gym', 'waiting', 'glasses', 'laundry']; // lit by tubes, not bulbs
export const SMOOTH = bits(['screens', 'pharmacy', 'gallery', 'office', 'gym', 'waiting', 'bikes', 'glasses']);
export const looksOf = (front) => LOOKS[front] || [front];

/**
 * Where the pieces of each name go on the sheet, one beside the other in rows, the highest first, and the squares under them, `across` in a row:
 * { width, high, across, below, pieces, at: { type: [its pieces, from the left] } }. A piece is as high (`tall`, from `top` of the board down) as its letters need.
 * Names with one look and one first word ("Butik") share the drawing of that word. A broader typeface makes the sheet wider, not higher.
 */
function placeNames(c) {
  const at = {}, pieces = [], words = new Map();
  for (const [key, t] of Object.entries(TYPES)) {
    at[key] = t.names.map((name, i) => {
      const look = t.signs[i], { foot, parts } = measureName(c, SIGN_W, SIGN_H, name, look);
      return parts.map(({ from, to, up, down }, k) => {
        const word = k === 0 && parts.length > 1 ? `${key} ${look.k} ${foot} ${name.slice(0, name.indexOf(' '))}` : null, known = words.get(word);
        if (known) return known;
        // `rect` leaves out PAD all round: the pieces overlap by it, and a little of the board stays above and below the letters.
        const left = from - (k > 0 ? PAD : 0), right = to + (k < parts.length - 1 ? PAD : 0), top = Math.max(0, Math.floor(foot - up) - PAD - 1);
        const p = { x: 0, y: 0, w: right - left, top, tall: Math.min(SIGN_H, Math.ceil(foot + down) + PAD + 1) - top, name, look, foot, from: left };
        pieces.push(p);
        if (word) words.set(word, p);
        return p;
      });
    });
  }
  pieces.sort((a, b) => b.tall - a.tall || b.w - a.w);
  for (let across = LEAST; ; across++) {
    const width = across * SQ, rows = [];
    let below = 0;
    for (const p of pieces) {
      let row = rows.find((o) => o.end + p.w <= width);
      if (!row) { rows.push(row = { y: below, end: 0, tall: p.tall }); below += p.tall; } // as high as its first piece, the highest
      p.x = row.end; p.y = row.y; p.room = row.tall; row.end += p.w;
    }
    const high = below + Math.ceil(SQUARES / across) * SQ;
    if (high <= MOST) return { width, high, across, below, pieces, at };
  }
}

/** Yields after each piece of a few milliseconds. `sharp`: everything twice as fine. */
export function* buildAtlas(THREE, renderer, sharp = false) {
  const canvas = document.createElement('canvas');
  const K = sharp ? 2 : 1;
  const { width: SHEET, high: H, across, below, pieces, at: signs } = placeNames(canvas.getContext('2d'));
  canvas.width = SHEET * K; canvas.height = H * K;
  const g = canvas.getContext('2d'); g.scale(K, K);
  g.fillStyle = '#fff'; g.fillRect(0, 0, SHEET, H);

  // UV rect [u0, v0, u1, v1] (v up).
  const rect = (x, y, w, h, pad = PAD) => [(x + pad) / SHEET, 1 - (y + h - pad) / H, (x + w - pad) / SHEET, 1 - (y + pad) / H];
  const cell = (x, y, w, h, draw) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(g, w, h); g.restore();
    return rect(x, y, w, h);
  };

  const fronts = {}, icons = {}, boards = {};
  // Each room is two layers, one above the other: the back wall, and (transparent around it) what stands in the window.
  const layers = [0, 1].map(() => { const l = document.createElement('canvas'); l.width = FRONT_W * K; l.height = FRONT_H * K; const c = shaded(l.getContext('2d')); c.scale(K, K); return c; });
  const own = document.createElement('canvas'), G = own.getContext('2d');
  own.width = W * K; own.height = FRONT_H * ROWS * K;
  // The window layer of every room again, half as big and without people, for closed shops.
  const empty = document.createElement('canvas'), eg = empty.getContext('2d');
  empty.width = W / 2; empty.height = FRONT_H / 4 * ROWS;
  for (const [i, name] of FRONTS.entries()) {
    const x = (i % 4) * FRONT_W, y = Math.floor(i / 4) * FRONT_H;
    for (const l of layers) l.clearRect(0, 0, FRONT_W, FRONT_H);
    drawRoom(...layers, name, rng(100 + i));
    layers.forEach((l, k) => G.drawImage(l.canvas, 0, 24 * K, FRONT_W * K, 192 * K, x * K, (y + k * FRONT_H / 2) * K, FRONT_W * K, FRONT_H / 2 * K));
    fronts[name] = [(x + 0.2) / W, 1 - (y + FRONT_H - 0.2) / (FRONT_H * ROWS), (x + FRONT_W - 0.2) / W, 1 - (y + 0.2) / (FRONT_H * ROWS)];
    yield;
    for (const l of layers) l.clearRect(0, 0, FRONT_W, FRONT_H);
    drawRoom(...layers, name, rng(100 + i), false);
    eg.drawImage(layers[1].canvas, 0, 24 * K, FRONT_W * K, 192 * K, x / 2, y / 4, FRONT_W / 2, FRONT_H / 4);
    yield;
  }

  const height = (px) => 1 - 2 * (px - PAD) / (SIGN_H - 2 * PAD); // on a board, from -1 at its foot to 1
  for (const [i, p] of pieces.entries()) {
    if (i % 24 === 0) yield;
    g.fillStyle = p.look.bg; g.fillRect(p.x, p.y, p.w, p.room); // down to the next row: seen from afar, what lies below runs into the sign
    p.uv = cell(p.x, p.y, p.w, p.tall, (c, w, h) => drawName(c, w, h, p.name, p.look, SIGN_W, p.from, p.foot - p.top));
    p.part = (p.w - 2 * PAD) / (SIGN_W - 2 * PAD); // how much of the width of the board this is
    p.band = [height(p.top + p.tall - PAD), height(p.top + PAD)];
  }

  let q = 0;
  const square = (draw) => { const k = q++; if (k >= SQUARES) throw new Error('shops: icon atlas is full'); return cell((k % across) * SQ, below + Math.floor(k / across) * SQ, SQ, SQ, draw); };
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
  // The hanging signs of a kind of shop: one for each of its looks, in the colours of the sign over the window.
  for (const [key, t] of Object.entries(TYPES)) for (const look of t.signs) {
    (icons[key] ??= [])[look.k] ??= square((c) => {
      c.fillStyle = look.bg; c.fillRect(0, 0, SQ, SQ);
      c.strokeStyle = c.fillStyle = look.fg; c.lineWidth = 3; c.strokeRect(8, 8, SQ - 16, SQ - 16);
      c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.translate(64, 64);
      ICONS[look.icon](c, look);
    });
  }
  // Pavement boards: only as many as fit, spread over the types.
  const spare = [];
  for (let round = 0; round < 3; round++) for (const [key, t] of Object.entries(TYPES)) if (t.board[round]) spare.push([key, t.board[round]]);
  for (const [key, text] of spare.slice(0, SQUARES - q)) {
    (boards[key] ??= []).push(square((c) => {
      c.fillStyle = '#7b5836'; c.fillRect(0, 0, SQ, SQ); c.fillStyle = '#23282a'; c.fillRect(9, 9, SQ - 18, SQ - 18);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 27px "Comic Sans MS", "Trebuchet MS", "DejaVu Sans", sans-serif';
      const lines = text.split('|');
      lines.forEach((l, i) => { c.fillStyle = i ? '#f4d58a' : '#f4f1e8'; c.fillText(l, 64, 66 + (i - (lines.length - 1) / 2) * 36, 98); });
    }));
  }

  const settings = { colorSpace: THREE.SRGBColorSpace, anisotropy: Math.min(4, renderer.capabilities.getMaxAnisotropy()),
    premultiplyAlpha: true }; // only the window displays have see-through parts
  const upload = (drawing) => uploadCanvas(THREE, renderer, drawing, settings);
  const texture = yield* upload(canvas), rooms = yield* upload(own), vacant = yield* upload(empty);
  return { texture, rooms, vacant, fronts, signs, icons, boards, stripes, cards, white: [wm[0], wm[1], wm[0], wm[1]] };
}

const TAU = Math.PI * 2;
const circle = (c, x, y, r, fill = true) => { c.beginPath(); c.arc(x, y, r, 0, TAU); fill ? c.fill() : c.stroke(); };
const line = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const poly = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };

// Wall colours, top and foot.
const WALLS = { bread: ['#e8d9b8', '#b79a6c'], cafe: ['#8fa08c', '#56665a'], counter: ['#dcb7a0', '#a4745c'], dining: ['#7a5130', '#3a2417'], booths: ['#4a5a50', '#26302a'], bottles: ['#7a5130', '#3a2417'],
  taps: ['#6d3a2a', '#331a12'], clothes: ['#e4ded2', '#aea290'], shoes: ['#c7cfd0', '#8b9698'], footwear: ['#d6cfc2', '#968b7c'], laundry: ['#dfe3e2', '#9ba4a6'], salon: ['#e6cfcb', '#b08f8c'], grocery: ['#e9e4d0', '#aaa283'], flowers: ['#c4d0b8', '#7f9078'],
  books: ['#5d6f66', '#35423c'], bikes: ['#d3d5d2', '#94989a'], home: ['#d9c6a4', '#a08660'], interior: ['#cdc6b8', '#8d8474'], toys: ['#cfdadb', '#93a3a6'], pets: ['#d5dcc6', '#98a288'], glasses: ['#e6e4de', '#b3b1aa'], music: ['#6e4038', '#3a201c'], kitchen: ['#d5cdb9', '#a89f8a'], barber: ['#d3d6cf', '#5f6f6e'], lobby: ['#c9a878', '#7d5a3a'] };

/**
 * One shop interior, 512x256 px for the full width of the shop from pavement to fascia; rows 24-216 are used. The shader in
 * shops.js hangs `wall` at the back of the room and stands `mid` just behind the glass, so they shift as you ride past.
 */
function drawRoom(wall, mid, kind, rand, people = true) {
  const W = 512, H = 256, R = (a, b) => a + rand() * (b - a), pick = (a) => a[Math.floor(rand() * a.length)];
  const SILL = 208; // where the window display stands
  const cool = COOL.includes(kind);
  const dark = ['bottles', 'dining', 'booths', 'taps'].includes(kind);
  let c = wall; // the layer being drawn on
  const back = c.createLinearGradient(0, 0, 0, H);
  const [top, foot] = WALLS[kind] ?? (cool ? ['#dfe3de', '#a9b2b2'] : ['#e6c48c', '#a87a4c']);
  back.addColorStop(0, top); back.addColorStop(1, foot);
  c.fillStyle = back; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(40,24,14,.45)'; c.fillRect(0, 200, W, 16); // skirting
  // The door to the back room.
  c.fillStyle = cool ? '#8f9a9a' : '#3f2a1c'; c.fillRect(408, 36, 76, 180); c.fillStyle = cool ? '#c3cbc9' : '#6a4a30'; c.fillRect(414, 42, 64, 174);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(423, 52, 46, 58); c.fillRect(423, 124, 46, 72); c.fillStyle = '#d6b25a'; c.fillRect(418, 115, 7, 4);
  const pictures = (xs) => { for (const x of xs) { c.fillStyle = '#c9a45e'; c.fillRect(x - 3, 74, 48, 36); c.fillStyle = pick(BRIGHT); c.fillRect(x, 77, 42, 30); c.fillStyle = 'rgba(255,240,210,.5)'; c.fillRect(x + 6, 84, R(12, 28), 10); } };
  const shelves = (ys, item) => { for (const y of ys) { for (let x = 16; x < 372;) x += item(x, y); c.fillStyle = 'rgba(50,30,18,.9)'; c.fillRect(10, y, 370, 5); } };
  // One metre is about 91 px, with the floor at SILL. Hips are at STAND or SEAT, a table top at TABLE, a counter at DESK.
  const STAND = 127, SEAT = 166, TABLE = 140, DESK = 112;
  const limb = (k, w, ...p) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = k; c.lineWidth = w; line(c, ...p); c.strokeStyle = 'rgba(20,10,8,.16)'; c.lineWidth = w * 0.3; line(c, ...p.map((v, i) => i % 2 ? v + w * 0.3 : v)); c.lineCap = 'butt'; };
  const chair = (x, dir, k = '#4a2f1d') => { limb(k, 3, x - dir * 14, SILL - 2, x - dir * 14, SEAT + 4, x - dir * 18, SEAT - 42); limb(k, 3, x + dir * 15, SILL - 2, x + dir * 15, SEAT + 5); c.fillStyle = k; c.fillRect(x - 17, SEAT + 3, 34, 5); };
  // Hips at (x, y). pose: 'stand', 'sit' in profile on a chair facing `dir`, 'back' turned away from us, or nothing for people behind a counter.
  // Lettering anywhere in a room uses A, H, M, O... only: half of the shops are mirrored.
  const person = (x, y, s, col, pose, dir = 1) => {
    const skin = pick(['#dcae8c', '#c99572', '#e2bd9e', '#7d5037', '#b57f5b']), hair = pick(['#2a1c14', '#50341f', '#a5824e', '#85807a', '#1a1716']), long = rand() < 0.45, trousers = pick(['#2b2f38', '#3a3a3c', '#33415a', '#4a4036']);
    if (pose === 'sit') chair(x, dir);
    if (!people) return; // after the dice are rolled, so the rest of the room stays the same
    if (pose === 'sit') {
      limb('#1c1715', 6 * s, x + dir * 21 * s, 204, x + dir * 29 * s, 205);
      limb(trousers, 9 * s, x, y - 2, x + dir * 23 * s, y - 2); limb(trousers, 7.5 * s, x + dir * 23 * s, y, x + dir * 21 * s, 201);
      c.fillStyle = col; c.beginPath(); c.moveTo(x - dir * 9 * s, y + 3); c.quadraticCurveTo(x - dir * 13 * s, y - 24 * s, x - dir * 7 * s, y - 38 * s); c.quadraticCurveTo(x, y - 45 * s, x + dir * 7 * s, y - 37 * s); c.quadraticCurveTo(x + dir * 12 * s, y - 20 * s, x + dir * 9 * s, y + 3); c.closePath(); c.fill();
      const hx = x + dir * 3 * s, hy = y - 54 * s;
      c.fillStyle = skin; c.fillRect(hx - 4 * s, y - 48 * s, 7 * s, 8 * s);
      if (long) { c.fillStyle = hair; c.beginPath(); c.ellipse(hx - dir * 5 * s, hy + 5 * s, 5.5 * s, 12 * s, dir * 0.15, 0, TAU); c.fill(); c.fillStyle = skin; }
      c.beginPath(); c.ellipse(hx, hy, 7.2 * s, 9 * s, 0, 0, TAU); c.fill(); poly(c, hx + dir * 6 * s, hy - 2 * s, hx + dir * 9.2 * s, hy + 2 * s, hx + dir * 6 * s, hy + 3 * s);
      c.fillStyle = hair; c.beginPath(); c.moveTo(hx + dir * 6.5 * s, hy - 5 * s); c.quadraticCurveTo(hx + dir * 4 * s, hy - 12 * s, hx - dir * 3 * s, hy - 11 * s); c.quadraticCurveTo(hx - dir * 10.5 * s, hy - 9 * s, hx - dir * 8.5 * s, hy + 3 * s); c.quadraticCurveTo(hx - dir * 6 * s, hy + 6 * s, hx - dir * 3 * s, hy + 3 * s); c.quadraticCurveTo(hx - dir * 1 * s, hy - 4 * s, hx + dir * 6.5 * s, hy - 5 * s); c.fill();
      c.fillStyle = 'rgba(40,20,14,.5)'; circle(c, hx + dir * 4.2 * s, hy - 1 * s, 0.9 * s);
      limb(col, 7 * s, x + dir * 1 * s, y - 34 * s, x + dir * 7 * s, y - 17 * s, x + dir * 21 * s, y - 24 * s); c.fillStyle = skin; circle(c, x + dir * 23.5 * s, y - 25 * s, 3 * s);
      return;
    }
    if (pose) {
      limb(trousers, 10 * s, x - 5.5 * s, y, x - 6.5 * s, 201); limb(trousers, 10 * s, x + 5.5 * s, y, x + 6.5 * s, 201);
      c.fillStyle = '#1c1715'; for (const e of [-1, 1]) { c.beginPath(); c.ellipse(x + e * 7.5 * s, 205, 6 * s, 3, 0, 0, TAU); c.fill(); }
    }
    const hy = y - 55 * s, turn = pose === 'back' ? 0 : R(-1.6, 1.6) * s, bend = R(0, 1) < 0.5;
    if (long) { c.fillStyle = hair; c.beginPath(); c.ellipse(x, hy + 4 * s, 9 * s, 13 * s, 0, 0, TAU); c.fill(); }
    c.fillStyle = skin; c.fillRect(x - 3.6 * s, y - 49 * s, 7.2 * s, 9 * s);
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 4.5 * s, y - 43 * s); c.quadraticCurveTo(x - 15 * s, y - 41 * s, x - 15.5 * s, y - 34 * s); c.lineTo(x - 11 * s, y - 14 * s); c.lineTo(x - 12 * s, y + 5 * s); c.lineTo(x + 12 * s, y + 5 * s); c.lineTo(x + 11 * s, y - 14 * s); c.lineTo(x + 15.5 * s, y - 34 * s); c.quadraticCurveTo(x + 15 * s, y - 41 * s, x + 4.5 * s, y - 43 * s); c.closePath(); c.fill();
    limb(col, 6.6 * s, x - 13.5 * s, y - 35 * s, x - 16 * s, y - 17 * s, x - 13.5 * s, y - 1 * s); c.fillStyle = skin; circle(c, x - 13 * s, y + 2.5 * s, 2.9 * s);
    if (bend) { limb(col, 6.6 * s, x + 13.5 * s, y - 35 * s, x + 16 * s, y - 18 * s, x + 6 * s, y - 14 * s); c.fillStyle = skin; circle(c, x + 3 * s, y - 14 * s, 2.9 * s); } else { limb(col, 6.6 * s, x + 13.5 * s, y - 35 * s, x + 16 * s, y - 17 * s, x + 13.5 * s, y - 1 * s); c.fillStyle = skin; circle(c, x + 13 * s, y + 2.5 * s, 2.9 * s); }
    if (pose === 'back') { c.fillStyle = hair; c.beginPath(); c.ellipse(x, hy - 1 * s, 7.8 * s, 9.6 * s, 0, 0, TAU); c.fill(); return; }
    c.fillStyle = 'rgba(245,240,228,.85)'; poly(c, x - 4 * s, y - 43.5 * s, x + 4 * s, y - 43.5 * s, x, y - 35 * s); c.fillStyle = skin; poly(c, x - 2.6 * s, y - 44 * s, x + 2.6 * s, y - 44 * s, x, y - 38.5 * s);
    c.beginPath(); c.ellipse(x + turn, hy, 6.9 * s, 9.2 * s, 0, 0, TAU); c.fill(); for (const e of [-1, 1]) circle(c, x + turn * 0.5 + e * 6.9 * s, hy + 0.5 * s, 1.6 * s);
    c.fillStyle = 'rgba(40,20,14,.5)'; for (const e of [-2.6, 2.6]) circle(c, x + turn * 1.6 + e * s, hy - 0.8 * s, 0.85 * s); c.fillStyle = 'rgba(110,50,36,.35)'; c.fillRect(x + turn * 1.6 - 1.8 * s, hy + 4.6 * s, 3.6 * s, 0.9 * s); c.fillRect(x + turn * 1.8 - 0.6 * s, hy + 0.4 * s, 1.3 * s, 2.2 * s);
    c.fillStyle = hair; c.beginPath(); c.moveTo(x - 7.6 * s, hy + 1 * s); c.quadraticCurveTo(x - 9 * s, hy - 11.5 * s, x, hy - 11.5 * s); c.quadraticCurveTo(x + 9 * s, hy - 11.5 * s, x + 7.6 * s, hy + 1 * s); c.quadraticCurveTo(x + 6.4 * s, hy - 5 * s, x + 2 * s, hy - 6 * s); c.quadraticCurveTo(x - 5 * s, hy - 6.5 * s, x - 7.6 * s, hy + 1 * s); c.fill();
  };
  // Pot plant: arching stems with narrow leaves, dark inside and light outside.
  const plant = (x, h, k = '#c9c2b2') => {
    const foot = SILL - 26;
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 7; i++) {
      const a = (i - 3) / 3 * R(0.75, 1), len = h * R(0.72, 1) * (1 - 0.3 * Math.abs(a)), ex = x + a * h * 0.46, ey = foot - len;
      c.strokeStyle = '#4b5a34'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, foot); c.quadraticCurveTo(x + a * h * 0.12, foot - len * 0.75, ex, ey); c.stroke();
      c.fillStyle = [['#2c4a2a', '#30502c'], ['#3b6135', '#44693a'], ['#527a45', '#5f854c']][layer][i % 2];
      for (let q = 0.3; q <= 1; q += 0.14) { // leaves in pairs along the stem
        const u = 1 - q, px = u * u * x + 2 * u * q * (x + a * h * 0.12) + q * q * ex, py = u * u * foot + 2 * u * q * (foot - len * 0.75) + q * q * ey;
        for (const e of [-1, 1]) { const b = e * R(0.5, 1) + (e > 0 ? 0 : Math.PI), l = R(7, 11); c.beginPath(); c.ellipse(px + Math.cos(b) * l * 0.8, py + Math.sin(b) * l * 0.5, l, 2.7, b * 0.7, 0, TAU); c.fill(); }
      }
    }
    c.fillStyle = k; poly(c, x - 15, SILL - 28, x + 15, SILL - 28, x + 11, SILL, x - 11, SILL); c.fillStyle = 'rgba(30,18,10,.35)'; c.fillRect(x - 15, SILL - 28, 30, 3);
  };
  const cup = (x, y) => { c.fillStyle = '#efece4'; c.fillRect(x - 6, y - 2, 12, 2); c.fillRect(x - 3.5, y - 8, 7, 6); };
  const wine = (x, y) => { c.fillStyle = 'rgba(232,236,232,.7)'; c.fillRect(x - 0.6, y - 9, 1.2, 8); c.fillRect(x - 3, y - 1.4, 6, 1.4); c.beginPath(); c.ellipse(x, y - 13, 3.6, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#6d2430'; c.beginPath(); c.arc(x, y - 13, 3.2, 0, Math.PI); c.fill(); };
  const stool = (x, y) => { c.fillStyle = '#2a211c'; c.fillRect(x - 13, y, 26, 6); limb('#55504a', 3, x, y + 6, x, SILL - 3); c.fillStyle = '#55504a'; c.fillRect(x - 11, SILL - 4, 22, 3); c.fillRect(x - 8, y + 38, 16, 2); };
  // Hairdresser's chair seen from behind, facing the mirror; the guest wears a cape.
  const barberChair = (x, k, cape) => {
    c.fillStyle = '#8f9493'; c.beginPath(); c.ellipse(x, SILL - 3, 22, 5, 0, 0, TAU); c.fill(); c.fillRect(x - 4, 172, 8, 32);
    if (cape) { person(x, 158, 1.15, cape, 'back'); }
    c.fillStyle = k; c.beginPath(); c.moveTo(x - 23, 172); c.quadraticCurveTo(x - 25, 120, x - 14, 117); c.quadraticCurveTo(x, 113, x + 14, 117); c.quadraticCurveTo(x + 25, 120, x + 23, 172); c.quadraticCurveTo(x, 180, x - 23, 172); c.fill();
    limb('#b9bdbb', 4, x - 29, 170, x - 29, 146); limb('#b9bdbb', 4, x + 29, 170, x + 29, 146); limb('#26221f', 6, x - 30, 145, x - 26, 145); limb('#26221f', 6, x + 26, 145, x + 30, 145);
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
  const BRIGHT = ['#a8483b', '#c69a45', '#4d7355', '#41607f', '#e0d9ca', '#7a4a65', '#bd7848'];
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
    cafe() { // two tables with guests over coffee, menu and pictures on the wall
      c.fillStyle = '#25302c'; c.fillRect(30, 40, 170, 62); c.fillStyle = '#e9e2cf'; for (let y = 50; y < 96; y += 11) { c.fillRect(44, y, R(50, 86), 3.4); c.fillRect(162, y, 24, 3.4); } pictures([238, 318]); c = mid;
      for (const x of [98, 292]) {
        person(x - 47, SEAT, 1.2, pick(['#3a4a5c', '#74423a', '#4d5a3a']), 'sit', 1); person(x + 47, SEAT, 1.16, pick(['#35353d', '#94754c', '#574661']), 'sit', -1);
        c.fillStyle = '#6b4a2c'; c.fillRect(x - 30, TABLE, 60, 5); limb('#2a211c', 4, x, TABLE + 5, x, SILL - 3); c.fillStyle = '#2a211c'; c.fillRect(x - 15, SILL - 4, 30, 3); cup(x - 14, TABLE); cup(x + 13, TABLE);
      }
      plant(195, 92); },
    dining() { // laid tables with white cloths, wine and candles
      pictures([40, 130, 220, 310]); c = mid;
      for (const x of [98, 288]) {
        person(x - 50, SEAT, 1.2, pick(['#262326', '#2d3a4a', '#4a2f28']), 'sit', 1); person(x + 50, SEAT, 1.16, pick(['#4a353a', '#2f3f37', '#57482f']), 'sit', -1);
        c.fillStyle = '#c9c3b4'; poly(c, x - 34, TABLE, x + 34, TABLE, x + 31, 184, x - 31, 184); c.strokeStyle = 'rgba(60,50,40,.18)'; c.lineWidth = 2; for (const e of [-22, -8, 7, 21]) line(c, x + e, TABLE + 4, x + e * 0.95, 183);
        c.fillStyle = '#ddd8ca'; c.fillRect(x - 35, TABLE - 2, 70, 5); c.fillStyle = '#f3efe4'; c.fillRect(x - 27, TABLE - 4, 17, 2.4); c.fillRect(x + 10, TABLE - 4, 17, 2.4); wine(x - 9, TABLE - 2); wine(x + 9, TABLE - 2);
        c.fillStyle = '#ece4cf'; c.fillRect(x - 1.6, TABLE - 16, 3.2, 14); c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(x, TABLE - 20, 2.2, 4.4, 0, 0, TAU); c.fill(); limb('#2a211c', 4, x - 26, 184, x - 26, SILL - 2); limb('#2a211c', 4, x + 26, 184, x + 26, SILL - 2);
      } },
    booths() { // sofas along the wall under pictures and low pendant lamps
      for (const [x, k] of [[36, '#74493c'], [104, '#46584f'], [262, '#836c40'], [330, '#4d4256']]) { c.fillStyle = '#a5894f'; c.fillRect(x - 3, 54, 40, 32); c.fillStyle = k; c.fillRect(x, 57, 34, 26); }
      c = mid;
      for (const x of [82, 304]) {
        c.fillStyle = '#4a2029'; c.fillRect(x - 74, 112, 148, 92); c.fillStyle = '#5f2d38'; for (let i = 0; i < 6; i++) c.fillRect(x - 72 + i * 24.4, 115, 22, 42); c.fillStyle = '#5f2d38'; c.fillRect(x - 74, SEAT + 2, 148, 12);
        person(x - 44, SEAT, 1.18, pick(['#a8926f', '#43566c']), 'sit', 1); if (rand() < 0.8) person(x + 44, SEAT, 1.14, pick(['#7a5140', '#34423a']), 'sit', -1);
        c.fillStyle = '#6b4a2c'; c.fillRect(x - 28, TABLE, 56, 6); limb('#2a211c', 5, x, TABLE + 6, x, SILL - 3); c.fillStyle = '#f3efe4'; c.fillRect(x - 21, TABLE - 3, 15, 2.4); wine(x + 6, TABLE); wine(x - 2, TABLE);
        c.strokeStyle = '#181210'; c.lineWidth = 2; line(c, x, 24, x, 64); c.fillStyle = '#a9713c'; poly(c, x - 8, 64, x + 8, 64, x + 21, 82, x - 21, 82); c.fillStyle = '#ffe9b0'; c.fillRect(x - 19, 82, 38, 3);
      }
      plant(193, 104, '#8a5a3c'); },
    kitchen() { // open kitchen: white tiles, hanging pans, cooks, stools at the counter
      c.fillStyle = '#d5cdb9'; c.fillRect(0, 24, 400, 150); c.strokeStyle = 'rgba(90,80,65,.35)'; c.lineWidth = 1.5; for (let y = 28; y < 160; y += 12) line(c, 10, y, 380, y); for (let x = 22; x < 380; x += 20) line(c, x, 24, x, 160);
      c.fillStyle = '#33383a'; c.fillRect(24, 42, 330, 4); for (let x = 40; x < 345; x += R(24, 36)) { c.fillStyle = pick(['#955a33', '#3a3f42', '#8d9396']); c.fillRect(x - 1, 46, 3, 12); circle(c, x, 67, R(8, 11)); }
      c = mid;
      for (const x of [104, 270]) { person(x, STAND, 1.2, '#e6e3da'); if (people) { c.fillStyle = '#f0ede4'; c.beginPath(); c.moveTo(x - 9, 53); c.lineTo(x - 10, 41); c.quadraticCurveTo(x, 32, x + 10, 41); c.lineTo(x + 9, 53); c.closePath(); c.fill(); } }
      c.fillStyle = '#5a3f2a'; c.fillRect(10, DESK, 370, 96); c.strokeStyle = 'rgba(20,10,6,.3)'; c.lineWidth = 1.6; for (let x = 40; x < 380; x += 34) line(c, x, DESK + 8, x, SILL); c.fillStyle = '#86633f'; c.fillRect(8, DESK - 5, 374, 9);
      for (let x = 34; x < 370; x += 56) { c.fillStyle = '#efece4'; c.fillRect(x, DESK - 8, 24, 3); c.fillStyle = pick(['#a8483b', '#64804f', '#c69a45']); c.beginPath(); c.ellipse(x + 12, DESK - 9, 8, 3.4, 0, Math.PI, 0); c.fill(); }
      for (const x of [58, 146, 234, 322]) stool(x, 140); },
    counter() { // cake counter with a menu on the wall
      c.fillStyle = '#25302c'; c.fillRect(30, 36, 160, 58); c.fillStyle = '#e9e2cf'; for (let y = 46; y < 88; y += 10) { c.fillRect(42, y, R(50, 82), 3.4); c.fillRect(154, y, 22, 3.4); }
      pictures([240, 330]); c = mid;
      person(238, STAND, 1.2, '#3c5a50'); person(338, STAND, 1.25, pick(['#74423a', '#3a4c62']), 'stand');
      c.fillStyle = '#6b4a30'; c.fillRect(16, DESK, 276, 96); c.strokeStyle = 'rgba(20,10,6,.3)'; c.lineWidth = 1.6; for (let x = 196; x < 290; x += 16) line(c, x, DESK + 8, x, SILL - 6); c.fillStyle = '#8a8f8f'; c.fillRect(176, DESK - 28, 34, 28); c.fillStyle = '#2b3033'; c.fillRect(180, DESK - 24, 26, 12);
      c.fillStyle = '#e3d9c0'; c.fillRect(24, DESK + 4, 150, 78);
      for (const y of [DESK + 28, DESK + 54, DESK + 80]) { for (let x = 30; x < 166; x += R(19, 25)) { // cakes, buns and tarts
        const k = pick(['#b07a3c', '#74404a', '#dcc8a2', '#50331f', '#8aa066']), what = rand();
        if (what < 0.4) { c.fillStyle = k; c.fillRect(x, y - 13, 16, 12); c.fillStyle = '#efe6d2'; c.fillRect(x, y - 9, 16, 2.4); c.fillStyle = '#9a3a34'; circle(c, x + 8, y - 15, 2.4); }
        else if (what < 0.75) { c.fillStyle = '#a8713a'; c.beginPath(); c.ellipse(x + 8, y - 5, 9, 6, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(70,36,14,.7)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x + 8, y - 5, 3.4, 0, 5); c.stroke(); }
        else { c.fillStyle = '#b98a52'; poly(c, x, y - 6, x + 17, y - 6, x + 14, y, x + 3, y); c.fillStyle = k; c.beginPath(); c.arc(x + 8.5, y - 6, 7, Math.PI, 0); c.fill(); } }
        c.fillStyle = '#9b8a6a'; c.fillRect(24, y, 150, 2.4); }
      c.fillStyle = '#8a6844'; c.fillRect(12, DESK - 5, 284, 8); },
    taps() { // long bar with beer taps, barrels on the wall and guests on stools with their backs to us
      for (const x of [52, 128, 264, 340]) { c.fillStyle = '#6f4a2a'; circle(c, x, 66, 27); c.fillStyle = '#8f6539'; circle(c, x, 66, 21); c.strokeStyle = '#4a2c14'; c.lineWidth = 2; for (let k = -14; k <= 14; k += 7) line(c, x + k, 50, x + k, 82); c.fillStyle = '#b3934d'; circle(c, x, 74, 4); }
      c = mid;
      person(200, STAND, 1.2, '#cfc8b8');
      c.fillStyle = '#4a2f1c'; c.fillRect(10, DESK, 370, 96); c.strokeStyle = 'rgba(10,6,4,.4)'; c.lineWidth = 2; for (let x = 50; x < 370; x += 46) c.strokeRect(x - 32, DESK + 14, 38, 66); c.fillStyle = '#86603a'; c.fillRect(8, DESK - 6, 374, 10); c.fillStyle = '#b3934d'; c.fillRect(10, SILL - 14, 370, 3);
      c.fillStyle = '#b3934d'; c.fillRect(122, DESK - 34, 56, 5); for (const x of [128, 147, 166]) { c.fillStyle = '#b3934d'; c.fillRect(x, DESK - 30, 5, 24); c.fillStyle = pick(BRIGHT); c.fillRect(x - 1, DESK - 50, 7, 17); }
      for (const x of [62, 252, 326]) { c.fillStyle = '#c08c34'; c.fillRect(x + 23, DESK - 21, 9, 15); c.fillStyle = '#f3ead6'; c.fillRect(x + 23, DESK - 25, 9, 5); stool(x, 140); person(x, 137, 1.18, pick(['#3b4c63', '#6a423a', '#4f5d3c', '#5b4a3a']), 'back'); } },
    barber() { // barber chairs in front of framed mirrors, shelf of bottles, striped pole
      c.fillStyle = '#d3d6cf'; c.fillRect(0, 24, 400, 116); c.fillStyle = '#34494a'; c.fillRect(0, 140, 400, 76); c.fillStyle = '#59453a'; c.fillRect(0, 137, 400, 5);
      for (const x of [84, 292]) { c.fillStyle = '#6b4c31'; c.fillRect(x - 42, 42, 84, 76); c.fillStyle = '#a9bbbe'; c.fillRect(x - 36, 48, 72, 64); c.fillStyle = 'rgba(255,255,255,.22)'; poly(c, x - 20, 48, x - 4, 48, x - 24, 112, x - 36, 112, x - 36, 98); c.fillStyle = '#6b4c31'; c.fillRect(x - 46, 118, 92, 6); }
      for (let x = 146; x < 232; x += 11) { const k = pick(BRIGHT.concat('#5f8593', '#4d7355')); c.fillStyle = k; c.fillRect(x, 78, 8, 18); c.fillStyle = '#2b2b2b'; c.fillRect(x + 2, 72, 4, 6); c.fillStyle = '#efe9da'; c.fillRect(x + 1, 84, 6, 6); } c.fillStyle = '#6b4c31'; c.fillRect(140, 96, 100, 5); c = mid;
      barberChair(84, '#4a2622', '#c9ccc8'); person(140, STAND, 1.22, '#4a5058', 'stand'); barberChair(292, '#4a2622');
      c.save(); c.beginPath(); c.rect(356, 60, 14, 70); c.clip(); c.fillStyle = '#efece6'; c.fillRect(356, 60, 14, 70); for (let y = 46; y < 150; y += 24) { c.fillStyle = '#a33a34'; poly(c, 356, y + 12, 370, y, 370, y + 8, 356, y + 20); c.fillStyle = '#38537c'; poly(c, 356, y + 24, 370, y + 12, 370, y + 20, 356, y + 32); } c.restore(); c.fillStyle = '#b9bdbb'; c.fillRect(353, 54, 20, 7); c.fillRect(353, 129, 20, 7); },
    gym() { // mirror wall, treadmills with runners, rack of weights
      c.fillStyle = '#4b5660'; c.fillRect(0, 24, 512, 192); c.fillStyle = '#a5b45c'; c.fillRect(0, 40, 512, 6); c.fillStyle = '#5d6b74'; c.fillRect(204, 56, 166, 96); c = mid;
      for (const [x, k] of [[66, '#a8544a'], [156, '#4b8196']]) {
        const skin = pick(['#dcae8c', '#c99572', '#7d5037']);
        c.fillStyle = '#17191c'; c.fillRect(x - 40, 194, 84, 11); limb('#99a1a5', 5, x + 36, 194, x + 30, 104, x + 16, 106); c.fillStyle = '#17191c'; c.fillRect(x + 20, 88, 16, 13);
        if (!people) continue;
        limb(skin, 8, x - 4, 112, x - 14, 148, x - 34, 158); limb('#e6e2da', 7, x - 34, 158, x - 40, 164); limb('#22262b', 12, x - 2, 110, x + 13, 138); limb(skin, 8, x + 14, 140, x + 5, 180); limb('#e6e2da', 7, x + 5, 189, x + 15, 190); limb('#22262b', 12, x - 3, 110, x - 9, 132);
        c.fillStyle = k; c.beginPath(); c.moveTo(x - 11, 114); c.quadraticCurveTo(x - 14, 84, x - 6, 66); c.quadraticCurveTo(x + 2, 60, x + 9, 67); c.quadraticCurveTo(x + 13, 88, x + 7, 114); c.closePath(); c.fill();
        limb(skin, 6, x + 1, 72, x - 6, 92, x + 12, 96); c.fillStyle = skin; c.fillRect(x - 1, 54, 7, 10); c.beginPath(); c.ellipse(x + 4, 46, 8, 10.5, 0, 0, TAU); c.fill(); c.fillStyle = '#2a1c14'; c.beginPath(); c.ellipse(x + 1, 41, 8.5, 7, -0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - 10, 46, 7, 3, 0.5, 0, TAU); c.fill();
      }
      c.fillStyle = '#17191c'; for (const x of [206, 364]) c.fillRect(x, 124, 6, 82); for (const y of [138, 166, 194]) { c.fillStyle = '#17191c'; c.fillRect(204, y, 168, 5); for (let x = 224; x < 358; x += 27) { c.fillStyle = pick(['#26282b', '#26282b', '#8f9d54', '#a8544a']); c.beginPath(); c.ellipse(x - 7, y - 8, 3.6, 8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 7, y - 8, 3.6, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#aab2b6'; c.fillRect(x - 5, y - 9.5, 10, 3); } } },
    waiting() { // waiting room: pale wall, chairs, a poster, a plant and the reception desk
      c.fillStyle = '#d6dfdc'; c.fillRect(0, 24, 400, 192); c.fillStyle = '#b3c2bf'; c.fillRect(0, 150, 400, 66);
      c.fillStyle = '#efeee9'; c.fillRect(52, 44, 52, 66); c.fillStyle = '#7f9f98'; c.fillRect(57, 49, 42, 38); c.fillStyle = '#5f7f78'; c.beginPath(); c.ellipse(78, 72, 9, 14, 0.3, 0, TAU); c.fill(); c.fillStyle = '#aab6b6'; for (const y of [92, 99]) c.fillRect(57, y, 36, 3);
      pictures([240, 320]); c = mid;
      chair(30, 1, '#5d7f80'); person(80, SEAT, 1.18, '#6a5060', 'sit', 1); chair(134, 1, '#5d7f80');
      person(300, STAND, 1.2, '#e6e9e6'); c.fillStyle = '#a58a66'; c.fillRect(230, DESK, 142, 96); c.strokeStyle = 'rgba(40,24,12,.22)'; c.lineWidth = 1.6; for (let x = 246; x < 370; x += 16) line(c, x, DESK + 6, x, SILL); c.fillStyle = '#e4e1d8'; c.fillRect(224, DESK - 6, 154, 9); c.fillStyle = '#2a3034'; c.fillRect(246, DESK - 30, 32, 21); c.fillRect(259, DESK - 10, 6, 5);
      plant(190, 96); },
    shoes() { // shelves of shoes and bags beside one mannequin
      for (const y of [92, 134, 176]) { for (let x = 24; x < 190; x += 33) { c.fillStyle = pick(WOOL.concat('#6b4a2e')); if (rand() < 0.3) { c.fillRect(x, y - 20, 22, 20); c.strokeStyle = c.fillStyle; c.lineWidth = 3; c.beginPath(); c.arc(x + 11, y - 20, 7, Math.PI, 0); c.stroke(); } else { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 14); c.lineTo(x + 9, y - 12); c.quadraticCurveTo(x + 14, y - 5, x + 25, y - 5); c.lineTo(x + 25, y); c.fill(); } } c.fillStyle = '#8b6138'; c.fillRect(14, y, 180, 4); }
      c = mid;
      mannequin(336, pick(WOOL), false);
      c.fillStyle = '#33343a'; c.fillRect(210, 88, 94, 4); for (let i = 0; i < 9; i++) { c.fillStyle = pick(WOOL); c.fillRect(214 + i * 10, 92, 8, R(56, 84)); } },
    bottles() { // wine and spirits on the wall, guests standing at high tables
      shelves([66, 102, 138], (x, y) => { const h = R(17, 23); c.fillStyle = pick(['#3d5f45', '#7d5330', '#b5a878', '#5c2c2a', '#56727c']); c.fillRect(x, y - h, 8, h); c.fillRect(x + 2.6, y - h - 7, 3, 8); c.fillStyle = 'rgba(236,228,206,.85)'; c.fillRect(x + 0.8, y - h * 0.7, 6.4, h * 0.36); return 11; }); c = mid;
      for (const x of [100, 290]) {
        person(x - 42, STAND, 1.24, pick(['#332c2b', '#3a4656', '#5b463a']), 'stand'); person(x + 42, STAND, 1.2, pick(['#6a423a', '#47523c', '#5a4a5c']), 'stand');
        c.fillStyle = '#5a3f28'; c.fillRect(x - 25, DESK, 50, 5); limb('#2a211c', 5, x, DESK + 5, x, SILL - 3); c.fillStyle = '#2a211c'; c.fillRect(x - 16, SILL - 4, 32, 3); wine(x - 12, DESK); wine(x + 11, DESK);
      } },
    clothes() { for (const r of [30, 230]) { c.fillStyle = '#4a3a2c'; c.fillRect(r, 92, 130, 4); for (let i = 0; i < 15; i++) { c.fillStyle = pick(WOOL); c.fillRect(r + 3 + i * 8, 96, 7, R(56, 78)); } } c = mid; for (const x of [55, 135, 250, 330]) mannequin(x, pick(WOOL), rand() < 0.5); },
    salon() { // round mirrors over a shelf, shell chairs in front of them
      for (const x of [65, 185, 305]) { c.fillStyle = '#e4ddd0'; c.beginPath(); c.ellipse(x, 78, 33, 40, 0, 0, TAU); c.fill(); c.fillStyle = '#aebfc3'; c.beginPath(); c.ellipse(x, 78, 28, 35, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; poly(c, x - 14, 50, x, 46, x - 14, 108, x - 23, 96); }
      c.fillStyle = '#b89a78'; c.fillRect(14, 126, 350, 6); for (let x = 24; x < 356; x += R(9, 22)) { const h = R(9, 17); c.fillStyle = pick(['#d9cfc0', '#8d6a72', '#56727c', '#b98a52', '#3a3a3c']); c.fillRect(x, 126 - h, 6.5, h); }
      c = mid; barberChair(65, '#69343a'); barberChair(185, '#69343a', '#3b3b42'); barberChair(305, '#69343a'); person(243, STAND, 1.2, '#37373d', 'stand'); },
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
    home() { // tools on a pegboard, pots and tins on shelves; paint, a ladder and a toolbox in the window
      c.fillStyle = '#b08a5a'; c.fillRect(16, 52, 160, 104); c.fillStyle = 'rgba(60,36,16,.4)'; for (let x = 24; x < 172; x += 9) for (let y = 60; y < 152; y += 9) c.fillRect(x, y, 1.6, 1.6);
      const steel = '#8d9599', grip = ['#9c3b30', '#2f3a40', '#b98a35'];
      for (let i = 0; i < 4; i++) { const x = 30 + i * 13, h = 26 + i * 3; c.fillStyle = steel; c.fillRect(x, 62, 3, h); c.fillStyle = grip[i % 3]; c.fillRect(x - 2, 62 + h, 7, 14); } // screwdrivers
      for (const x of [92, 114]) { c.fillStyle = '#8a5f35'; c.fillRect(x, 66, 5, 36); c.fillStyle = '#4b5256'; c.fillRect(x - 7, 60, 19, 8); } // hammers
      for (const x of [134, 150]) { c.strokeStyle = steel; c.lineWidth = 4; line(c, x + 4, 72, x + 4, 100); c.lineWidth = 3; c.beginPath(); c.arc(x + 4, 66, 5, 2.2, 7.2); c.stroke(); c.beginPath(); c.arc(x + 4, 105, 4, 0, TAU); c.stroke(); } // spanners
      for (const [x, y] of [[26, 116], [96, 116]]) { c.fillStyle = '#a7aeb1'; poly(c, x + 18, y, x + 66, y + 6, x + 66, y + 13, x + 18, y + 24); c.fillStyle = '#8a5f35'; c.beginPath(); c.ellipse(x + 11, y + 12, 11, 13, 0, 0, TAU); c.fill(); c.fillStyle = '#b08a5a'; c.beginPath(); c.ellipse(x + 11, y + 12, 4, 6, 0, 0, TAU); c.fill(); } // saws
      const pot = (x, y) => {
        const w = R(18, 28), h = R(13, 20), k = pick(['#8e3a30', '#3d5a55', '#b5b8b6', '#39424a', '#a9622f']);
        c.fillStyle = k; c.fillRect(x + 3, y - h, w, h); c.fillRect(x, y - h + 4, w + 6, 3); c.fillStyle = '#d8d4c8'; c.fillRect(x + 2, y - h - 3, w + 2, 3); c.fillStyle = '#24211f'; c.fillRect(x + w / 2, y - h - 7, 6, 4); return w + 12;
      };
      for (const y of [92, 134, 176]) { for (let x = 200; x < 366;) x += pot(x, y); c.fillStyle = '#6b4a2c'; c.fillRect(192, y, 188, 5); }
      c = mid;
      const tin = (x, y) => { c.fillStyle = '#b9bdbb'; c.fillRect(x, y - 26, 27, 26); c.fillStyle = pick(BRIGHT); c.fillRect(x, y - 21, 27, 16); c.fillStyle = '#efeadd'; c.fillRect(x + 7, y - 18, 13, 9); c.fillStyle = '#8d9390'; c.fillRect(x - 1, y - 27, 29, 3); };
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) tin(16 + row * 14.5 + i * 29, SILL - row * 27);
      c.strokeStyle = '#a57b48'; c.lineWidth = 5; line(c, 176, SILL, 196, 76, 216, SILL); c.lineWidth = 4; for (let y = 100; y < 200; y += 21) line(c, 196 - (y - 76) * 0.15, y, 196 + (y - 76) * 0.15, y);
      c.fillStyle = '#8e3a30'; c.fillRect(244, 178, 60, 30); c.fillStyle = '#6d2a23'; c.fillRect(242, 172, 64, 9); c.strokeStyle = '#2b2b2b'; c.lineWidth = 4; line(c, 262, 172, 262, 163, 288, 163, 288, 172); c.fillStyle = '#c9ccc8'; for (const x of [252, 290]) c.fillRect(x, 178, 7, 6);
      c.fillStyle = '#56707a'; c.fillRect(326, 172, 32, 36); c.strokeStyle = '#56707a'; c.lineWidth = 4; line(c, 326, 196, 306, 168); c.beginPath(); c.arc(342, 172, 13, Math.PI, 0); c.stroke(); c.fillStyle = '#6d8791'; circle(c, 306, 168, 5); },
    footwear() { draw.shoes(); },
    laundry() { draw.clothes(); },
    interior() { // a hung rug, a mirror and shelves with vases; an armchair, a sideboard with a lamp, and rolled rugs in the window
      const WOOL = ['#9c4a34', '#33475a', '#6d7a5c', '#b9793a', '#d9cdb4'], woven = (x, y, w, h, ground) => { c.fillStyle = ground; c.fillRect(x, y, w, h); for (let k = y + 5; k < y + h - 3; k += 11) { c.fillStyle = pick(WOOL); c.fillRect(x, k, w, R(2, 6)); } };
      woven(20, 50, 84, 128, WOOL[0]);
      c.fillStyle = '#a8823c'; c.fillRect(140, 60, 44, 70); c.fillStyle = '#c3ced2'; c.fillRect(144, 64, 36, 62);
      const vase = (x, y, s) => { c.fillStyle = pick(['#e6e1d6', '#c08a5c', '#8fa3a8', '#45625f']); c.beginPath(); c.ellipse(x, y - 9 * s, 7 * s, 9 * s, 0, 0, TAU); c.fill(); c.fillRect(x - 3 * s, y - 24 * s, 6 * s, 10 * s); };
      for (const y of [98, 138, 178]) { for (let x = 222; x < 366; x += R(20, 32)) vase(x, y, R(0.8, 1.1)); c.fillStyle = '#6b4a2c'; c.fillRect(208, y, 172, 5); }
      c = mid;
      c.fillStyle = '#2b2c2e'; c.fillRect(56, 196, 5, 12); c.fillRect(34, 205, 50, 3); c.fillStyle = '#6b3a28'; poly(c, 22, 126, 74, 122, 88, 180, 34, 184); c.fillStyle = '#8a5f35'; poly(c, 14, 166, 104, 164, 88, 198, 34, 198); // the armchair
      c.fillStyle = '#5a3a26'; c.fillRect(138, 158, 112, 38); c.fillStyle = '#d3cab6'; for (const x of [142, 178, 214]) c.fillRect(x, 162, 32, 30); c.fillStyle = '#2b2c2e'; for (const x of [146, 238]) c.fillRect(x, 196, 4, 12);
      vase(214, 158, 1.1); vase(236, 158, 0.8); c.fillStyle = '#45625f'; poly(c, 158, 158, 176, 158, 169, 138, 165, 138); c.fillStyle = '#f4e2bb'; poly(c, 150, 138, 184, 138, 177, 114, 157, 114);
      for (const [x, y, k] of [[286, 96, 1], [306, 116, 2], [326, 134, 4]]) woven(x, y, 18, SILL - y, WOOL[k]); },
    toys() { // bears, balls, cars, games and building blocks; a big bear, a train and a castle in the window
      const FUR = ['#8a5c34', '#b78a58', '#6b4630', '#cdb491'];
      const bear = (x, y, s) => {
        const k = pick(FUR), pale = '#dcc8a6';
        c.fillStyle = k; for (const e of [-1, 1]) { circle(c, x + e * 8 * s, y - 39 * s, 4.2 * s); c.beginPath(); c.ellipse(x + e * 12 * s, y - 17 * s, 4 * s, 8.5 * s, e * -0.6, 0, TAU); c.fill(); }
        c.beginPath(); c.ellipse(x, y - 13 * s, 11 * s, 13 * s, 0, 0, TAU); c.fill(); circle(c, x, y - 32 * s, 10 * s);
        for (const e of [-1, 1]) { c.fillStyle = k; circle(c, x + e * 9 * s, y - 5 * s, 5.6 * s); c.fillStyle = pale; circle(c, x + e * 9.5 * s, y - 5 * s, 3 * s); }
        c.fillStyle = pale; c.beginPath(); c.ellipse(x, y - 28.5 * s, 4.8 * s, 3.8 * s, 0, 0, TAU); c.fill();
        c.fillStyle = '#1d1512'; for (const e of [-1, 1]) circle(c, x + e * 3.6 * s, y - 34 * s, 1.3 * s); c.beginPath(); c.ellipse(x, y - 30 * s, 1.8 * s, 1.3 * s, 0, 0, TAU); c.fill();
        c.fillStyle = pick(BRIGHT); poly(c, x, y - 22 * s, x - 6 * s, y - 25 * s, x - 6 * s, y - 19 * s); poly(c, x, y - 22 * s, x + 6 * s, y - 25 * s, x + 6 * s, y - 19 * s);
      };
      const ball = (x, y, q) => { c.fillStyle = pick(BRIGHT); circle(c, x, y - q, q); c.strokeStyle = 'rgba(245,238,220,.85)'; c.lineWidth = q * 0.28; c.beginPath(); c.arc(x - q * 0.9, y - q, q, -0.95, 0.95); c.stroke(); c.beginPath(); c.arc(x + q * 0.9, y - q, q, 2.2, 4.1); c.stroke(); };
      const car = (x, y, s) => {
        c.fillStyle = pick(BRIGHT); c.beginPath(); c.moveTo(x, y - 4 * s); c.lineTo(x + 1 * s, y - 11 * s); c.lineTo(x + 8 * s, y - 12 * s); c.quadraticCurveTo(x + 11 * s, y - 20 * s, x + 16 * s, y - 20 * s); c.lineTo(x + 22 * s, y - 20 * s); c.quadraticCurveTo(x + 26 * s, y - 19 * s, x + 28 * s, y - 12 * s); c.lineTo(x + 34 * s, y - 10 * s); c.lineTo(x + 34 * s, y - 4 * s); c.closePath(); c.fill();
        c.fillStyle = '#b9ccd2'; poly(c, x + 11 * s, y - 12 * s, x + 14 * s, y - 17.5 * s, x + 18 * s, y - 17.5 * s, x + 18 * s, y - 12 * s); poly(c, x + 19.5 * s, y - 12 * s, x + 19.5 * s, y - 17.5 * s, x + 22 * s, y - 17.5 * s, x + 25 * s, y - 12 * s);
        for (const w of [8, 26]) { c.fillStyle = '#1e1c1c'; circle(c, x + w * s, y - 4 * s, 4 * s); c.fillStyle = '#c4c0b6'; circle(c, x + w * s, y - 4 * s, 1.7 * s); }
      };
      const block = (x, y, w) => { c.fillStyle = pick(BRIGHT); c.fillRect(x, y - w, w, w); c.fillStyle = '#e9dcc0'; c.fillRect(x + w * 0.16, y - w * 0.84, w * 0.68, w * 0.68); c.fillStyle = '#4a3324'; c.font = `700 ${w * 0.62}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(pick([...'AHIMOTUVXYÅÄÖ']), x + w / 2, y - w * 0.48); };
      const game = (x, y) => { const w = R(26, 36), n = 2 + (rand() < 0.5); for (let i = 0; i < n; i++) { const top = y - (i + 1) * 9; c.fillStyle = pick(BRIGHT); c.fillRect(x, top, w, 8.4); c.fillStyle = 'rgba(245,236,214,.9)'; c.fillRect(x + 4, top + 2.6, w * R(0.35, 0.6), 3); c.fillStyle = 'rgba(30,20,14,.35)'; c.fillRect(x + w - 7, top + 2, 4, 4); } return w; };
      shelves([90, 132, 176], (x, y) => {
        const what = rand();
        if (what < 0.3) { bear(x + 14, y, 0.72); return 32; }
        if (what < 0.45) { const q = R(8, 12); ball(x + q, y, q); return q * 2 + 6; }
        if (what < 0.65) { car(x, y, 0.95); return 40; }
        if (what < 0.8) { block(x, y, 12); block(x + 13, y, 12); block(x + 6, y - 12, 12); return 32; }
        return game(x, y) + 7;
      });
      c = mid;
      bear(56, SILL, 1.75);
      c.fillStyle = '#9a4338'; c.fillRect(110, 176, 40, 20); c.fillRect(110, 158, 17, 20); c.fillStyle = '#2f3a40'; c.fillRect(107, 153, 23, 6); c.fillRect(138, 164, 7, 13); c.fillStyle = '#b9ccd2'; c.fillRect(114, 163, 9, 9); // engine
      for (const [x, k] of [[160, '#c69a45'], [200, '#4d7355']]) { c.fillStyle = k; c.fillRect(x, 180, 33, 16); c.fillStyle = '#2f3a40'; c.fillRect(x - 10, 191, 10, 3); }
      for (let i = 0; i < 3; i++) { block(161 + i * 10, 180, 10); ball(207 + i * 9.5, 181, 5); }
      for (const x of [118, 142, 168, 186, 208, 226]) { c.fillStyle = '#6b4a2c'; circle(c, x, 199, 7); c.fillStyle = '#d6b25a'; circle(c, x, 199, 2.4); } c.fillStyle = '#7a5a38'; c.fillRect(102, 205, 138, 3);
      const wall3 = (x, w, h, k) => { c.fillStyle = k; c.fillRect(x, SILL - h, w, h); for (let i = 0; i + 5 <= w; i += 9) c.fillRect(x + i, SILL - h - 6, 5.5, 7); c.fillStyle = 'rgba(40,24,14,.28)'; for (let y = SILL - h + 8; y < SILL; y += 8) c.fillRect(x, y, w, 1.2); };
      wall3(262, 23, 74, '#b59c74'); wall3(337, 23, 74, '#b59c74'); wall3(284, 54, 44, '#c7ae85'); c.fillStyle = '#4a3020'; c.beginPath(); c.moveTo(302, SILL); c.lineTo(302, 188); c.arc(311, 188, 9, Math.PI, 0); c.lineTo(320, SILL); c.fill();
      for (const x of [273, 348]) { c.fillStyle = '#4a3020'; c.fillRect(x - 3, 150, 6, 11); c.fillRect(x - 0.8, 104, 1.6, 26); c.fillStyle = '#9a4338'; poly(c, x, 104, x + 15, 109, x, 114); } },
    pets() { // fish tanks and tins along the wall; dog bed with a dog, food sacks and a bird cage in the window
      for (const x of [18, 136]) {
        c.fillStyle = '#23292b'; c.fillRect(x, 58, 108, 64); c.fillStyle = '#4f8f9a'; c.fillRect(x + 4, 64, 100, 54); c.fillStyle = '#b79d6e'; c.fillRect(x + 4, 110, 100, 8);
        c.strokeStyle = '#3f6e48'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const u = x + R(10, 98); c.beginPath(); c.moveTo(u, 111); c.quadraticCurveTo(u + R(-8, 8), 98, u + R(-5, 5), R(78, 92)); c.stroke(); }
        for (let i = 0; i < 6; i++) { const u = x + R(14, 92), v = R(72, 102), e = rand() < 0.5 ? 1 : -1; c.fillStyle = pick(['#d0772f', '#d9b23c', '#e3ded0', '#b24a3a']); c.beginPath(); c.ellipse(u, v, 5.5, 3, 0, 0, TAU); c.fill(); poly(c, u - e * 4, v, u - e * 9, v - 3.5, u - e * 9, v + 3.5); }
      }
      const tin = (x, y) => { const w = 14, h = 15 + (rand() < 0.4 ? 9 : 0); c.fillStyle = pick(BRIGHT); c.fillRect(x, y - h, w, h); c.fillStyle = '#efe6cf'; c.fillRect(x + 2, y - h + 4, w - 4, h - 8); c.fillStyle = '#4a3324'; circle(c, x + 7, y - h / 2, 2); return w + 2; };
      for (const y of [92, 122]) { for (let x = 262; x < 362;) x += tin(x, y); c.fillStyle = '#6b4a2c'; c.fillRect(256, y, 118, 5); } shelves([164], tin);
      c = mid;
      const paw = (x, y, s) => { circle(c, x, y + 2 * s, 4.4 * s); for (const [u, v] of [[-5.5, -3], [-2, -6.5], [2, -6.5], [5.5, -3]]) circle(c, x + u * s, y + v * s, 1.9 * s); };
      c.fillStyle = '#5b4a4c'; c.beginPath(); c.ellipse(74, 197, 56, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#b8a58a'; c.beginPath(); c.ellipse(74, 193, 45, 7, 0, 0, TAU); c.fill();
      c.fillStyle = '#8a5a30'; c.beginPath(); c.ellipse(82, 181, 32, 14, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(110, 188, 11, 4, 0.5, 0, TAU); c.fill(); c.fillStyle = '#9a683a'; circle(c, 47, 173, 13); c.beginPath(); c.ellipse(36, 179, 9, 6, 0.2, 0, TAU); c.fill();
      c.fillStyle = '#5d3a1e'; c.beginPath(); c.ellipse(55, 176, 5, 12, -0.25, 0, TAU); c.fill(); c.fillStyle = '#1d1512'; circle(c, 29, 177, 2.6); circle(c, 42, 170, 1.7);
      for (const [x, k] of [[150, '#41607f'], [188, '#a8483b'], [169, '#c69a45']]) { const y = k === '#c69a45' ? 168 : SILL; c.fillStyle = k; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 3, y - 22, x + 1, y - 44); c.lineTo(x + 33, y - 44); c.quadraticCurveTo(x + 37, y - 22, x + 34, y); c.closePath(); c.fill(); c.fillStyle = '#efe6cf'; c.fillRect(x + 5, y - 34, 24, 22); c.fillStyle = '#5d3a1e'; paw(x + 17, y - 22, 1.1); }
      c.strokeStyle = '#a58a45'; c.lineWidth = 1.8; c.beginPath(); c.arc(290, 124, 28, Math.PI, 0); c.stroke(); for (let x = 262; x <= 318; x += 7) line(c, x, 124 - Math.sqrt(Math.max(0, 784 - (x - 290) ** 2)), x, 172); line(c, 262, 146, 318, 146); c.fillStyle = '#7a6434'; c.fillRect(258, 170, 64, 6); c.fillRect(287, 176, 6, 30); c.fillRect(272, 203, 36, 5);
      for (const [x, k] of [[280, '#c9b23f'], [300, '#5f8f9f']]) { c.fillStyle = k; c.beginPath(); c.ellipse(x, 139, 4.5, 8, 0.25, 0, TAU); c.fill(); circle(c, x + 1, 130, 4); c.fillStyle = '#b5642c'; poly(c, x + 4, 129, x + 8, 131, x + 4, 132); }
      c.fillStyle = '#a8483b'; poly(c, 334, SILL, 340, 194, 366, 194, 372, SILL); c.fillStyle = '#6b4630'; c.beginPath(); c.ellipse(353, 194, 13, 3.5, 0, 0, TAU); c.fill(); },
    glasses() { // spectacles on lit shelves, a reading chart; bigger frames on stands and an optician at a desk
      const pair = (x, y, s, k) => { c.strokeStyle = k; c.lineWidth = 1.9 * s; for (const e of [-1, 1]) { c.fillStyle = 'rgba(170,196,204,.45)'; c.beginPath(); c.ellipse(x + e * 6.6 * s, y, 5.2 * s, 4.4 * s, 0, 0, TAU); c.fill(); c.stroke(); line(c, x + e * 11.8 * s, y - 1.4 * s, x + e * 14 * s, y - 2.2 * s); } line(c, x - 1.6 * s, y - 0.8 * s, x + 1.6 * s, y - 0.8 * s); };
      const RIMS = ['#1f1d1d', '#6b4022', '#8a2f2c', '#34506a', '#a58a45', '#5a5f63'];
      for (const x of [20, 128]) { c.fillStyle = '#f6f3ea'; c.fillRect(x, 56, 98, 112); for (let y = 74; y < 166; y += 18) { for (let i = 0; i < 3; i++) pair(x + 18 + i * 31, y - 5, 0.86, pick(RIMS)); c.fillStyle = '#b9b2a2'; c.fillRect(x + 3, y + 1, 92, 2); } }
      c.fillStyle = '#fbfaf5'; c.fillRect(268, 58, 58, 92); c.strokeStyle = '#5a5f63'; c.lineWidth = 2; c.strokeRect(268, 58, 58, 92); c.fillStyle = '#1f1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle';
      [['H', 24], ['TO', 17], ['VAX', 13], ['UMTO', 10], ['HOVAT', 7]].reduce((y, [w, z]) => { c.font = `700 ${z}px "Liberation Sans", Arial, sans-serif`; c.fillText(w, 297, y + z / 2); return y + z + 3; }, 63);
      c = mid;
      for (const [x, h] of [[40, 52], [88, 34], [136, 60], [184, 40]]) { c.fillStyle = '#d9d4c8'; c.fillRect(x - 19, SILL - h, 38, h); c.fillStyle = '#efece4'; c.fillRect(x - 21, SILL - h - 4, 42, 5); pair(x, SILL - h - 12, 1.35, pick(RIMS)); }
      person(312, SEAT - 2, 1.2, '#e6e9e6'); c.fillStyle = '#a58a66'; c.fillRect(246, TABLE, 122, 68); c.fillStyle = '#c0a984'; c.fillRect(242, TABLE - 5, 130, 7); c.fillStyle = '#b4c0c2'; c.beginPath(); c.ellipse(262, TABLE - 24, 9, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#5a5f63'; c.fillRect(260, TABLE - 13, 4, 8); },
    music() { // guitars and violins on the wall; drums, a keyboard and a cello in the window
      const strings = (x, y, s, k) => { // hangs from the wall at y
        c.fillStyle = '#2a1a12'; c.fillRect(x - 2 * s, y, 4 * s, 36 * s); c.fillRect(x - 3.4 * s, y - 7 * s, 6.8 * s, 9 * s);
        c.fillStyle = k; circle(c, x, y + 41 * s, 9 * s); circle(c, x, y + 56 * s, 12.5 * s); c.fillStyle = '#24150e'; circle(c, x, y + 45 * s, 3.4 * s); c.fillRect(x - 5 * s, y + 58 * s, 10 * s, 2.4 * s);
        c.strokeStyle = 'rgba(240,230,205,.75)'; c.lineWidth = 0.7 * s; for (const e of [-1, 0, 1]) line(c, x + e * s, y - 4 * s, x + e * s, y + 58 * s);
      };
      for (let i = 0; i < 9; i++) strings(34 + i * 41, i % 2 ? 62 : 54, i % 3 === 2 ? 0.95 : 1.25, ['#a8642c', '#5a2a1c', '#c79a5a', '#7a2f26', '#2f2a2a'][(i * 2 + 1) % 5]);
      c = mid;
      const drum = (x, y, w, h) => { c.fillStyle = '#7d2f2b'; c.fillRect(x - w, y - h, w * 2, h); c.fillStyle = '#b9bdbb'; c.fillRect(x - w - 1, y - h, w * 2 + 2, 3); c.fillRect(x - w - 1, y - 3, w * 2 + 2, 3); c.fillStyle = '#ece7da'; c.beginPath(); c.ellipse(x, y - h, w, w * 0.22, 0, 0, TAU); c.fill(); };
      c.strokeStyle = '#a5a9a8'; c.lineWidth = 2.4; line(c, 20, SILL, 26, 126); line(c, 132, SILL, 126, 120); c.fillStyle = '#c2a044'; c.beginPath(); c.ellipse(27, 126, 21, 3.4, -0.14, 0, TAU); c.fill(); c.beginPath(); c.ellipse(125, 120, 23, 3.6, 0.14, 0, TAU); c.fill();
      drum(38, 200, 17, 30); drum(114, 200, 17, 34); drum(60, 156, 14, 18); drum(92, 156, 14, 18); c.fillStyle = '#7d2f2b'; circle(c, 76, 183, 25); c.fillStyle = '#ece7da'; circle(c, 76, 183, 21);
      c.strokeStyle = '#26262a'; c.lineWidth = 4; line(c, 176, SILL, 262, 166); line(c, 262, SILL, 176, 166); c.fillStyle = '#26262a'; c.fillRect(160, 148, 120, 18); c.fillStyle = '#f2eee2'; c.fillRect(166, 157, 108, 8); c.fillStyle = '#1b1b1d'; for (let i = 0; i < 25; i++) if (![2, 6].includes(i % 7)) c.fillRect(168.6 + i * 4.3, 157, 2.2, 4.8);
      strings(330, 74, 1.95, '#8a4520'); },
    screens() { // televisions showing landscapes; laptops, phones and headphones in the window
      const scene = (x, y, w, h) => {
        c.fillStyle = '#141519'; c.fillRect(x - 3, y - 3, w + 6, h + 6); const s = c.createLinearGradient(0, y, 0, y + h), [a, b, land] = pick([['#6f9fc0', '#dbe3dc', '#4d6b4c'], ['#c9805a', '#efd3a0', '#4a3a42'], ['#33496b', '#8fa6b8', '#1f2c3a'], ['#8fb6bd', '#e8e6d5', '#8a7a52']]);
        s.addColorStop(0, a); s.addColorStop(0.7, b); c.fillStyle = s; c.fillRect(x, y, w, h);
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = 'rgba(255,250,225,.8)'; c.beginPath(); c.arc(x + w * R(0.2, 0.8), y + h * 0.36, h * 0.09, 0, TAU); c.fill();
        c.fillStyle = land; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.62); c.quadraticCurveTo(x + w * 0.3, y + h * R(0.3, 0.5), x + w * 0.55, y + h * 0.66); c.quadraticCurveTo(x + w * 0.8, y + h * 0.42, x + w, y + h * 0.6); c.lineTo(x + w, y + h); c.fill();
        c.globalAlpha = 1; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.82); c.quadraticCurveTo(x + w * 0.5, y + h * R(0.62, 0.78), x + w, y + h * 0.86); c.lineTo(x + w, y + h); c.fill(); c.restore();
      };
      for (const [x, w, h] of [[24, 104, 60], [146, 104, 60], [268, 92, 54]]) scene(x, 60, w, h);
      shelves([158], (x, y) => { const w = R(20, 32), h = R(14, 24); c.fillStyle = pick(['#c9b795', '#e6e2d8', '#3b4148', '#5f7482']); c.fillRect(x, y - h, w, h); c.fillStyle = 'rgba(30,30,34,.55)'; c.fillRect(x + w * 0.25, y - h + 4, w * 0.5, h * 0.4); return w + 4; });
      c = mid; c.fillStyle = '#d8d6d0'; c.fillRect(10, 178, 362, 30); c.fillStyle = '#f0eee8'; c.fillRect(8, 172, 366, 7);
      for (const x of [26, 214]) { scene(x, 134, 54, 33); c.fillStyle = '#9ea3a6'; poly(c, x - 4, 170, x + 58, 170, x + 64, 174, x - 10, 174); }
      for (const x of [106, 128, 150]) { scene(x, 146, 12, 23); c.fillStyle = '#7c8084'; c.fillRect(x + 2, 171, 8, 2); }
      for (const [x, k] of [[188, '#26262a'], [308, '#a8483b'], [346, '#e6e2d8']]) { c.strokeStyle = k; c.lineWidth = 4; c.beginPath(); c.arc(x, 152, 12, Math.PI, 0); c.stroke(); c.fillStyle = k; for (const e of [-1, 1]) { c.beginPath(); c.ellipse(x + e * 12, 158, 4.5, 8, 0, 0, TAU); c.fill(); } } },
    pharmacy() { // rows of cartons and bottles, several of a kind side by side
      let left = 0, k, w, h, bottle, band;
      const item = (x, y) => {
        if (--left < 1) { left = 2 + Math.floor(rand() * 4); k = pick(['#f1f0ea', '#e4ebe6', '#dbe4ea', '#eee3da']); band = pick(['#4f8a6c', '#5d86a3', '#b46a5c', '#c0a04e', '#6d6a8c']); w = R(9, 17); h = R(15, 27); bottle = rand() < 0.35; }
        if (bottle) { const b = Math.min(w, 11); c.fillStyle = band; c.fillRect(x, y - h, b, h); c.fillStyle = '#f1f0ea'; c.fillRect(x + 1, y - h * 0.7, b - 2, h * 0.4); c.fillRect(x + b / 2 - 2.5, y - h - 5, 5, 5); return b + 2; }
        c.fillStyle = k; c.fillRect(x, y - h, w, h); c.fillStyle = band; c.fillRect(x, y - h * 0.42, w, h * 0.22); c.fillStyle = 'rgba(50,60,66,.55)'; c.fillRect(x + 2, y - h + 4, w * 0.6, 1.6); c.fillRect(x + 2, y - h + 7, w * 0.4, 1.2); return w + 1.5;
      };
      shelves([84, 122, 160], item); c = mid; shelves([SILL], item);
      c.fillStyle = '#f4f3ee'; c.fillRect(150, 104, 70, 70); c.fillStyle = '#4f8a6c'; c.fillRect(177, 112, 16, 54); c.fillRect(158, 131, 54, 16); },
    gallery() { // framed landscapes and a still life on white walls, a sculpture and a visitor
      c.fillStyle = '#eceae3'; c.fillRect(0, 24, 512, 192);
      const canvas = (x, y, w, h, paint) => { c.fillStyle = '#3a2c20'; c.fillRect(x - 5, y - 5, w + 10, h + 10); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); paint(x, y, w, h); c.restore(); };
      const hills = (cols) => (x, y, w, h) => { c.fillStyle = cols[0]; c.fillRect(x, y, w, h); cols.slice(1).forEach((k, i, a) => { c.fillStyle = k; const v = y + h * (0.32 + 0.6 * i / a.length); c.beginPath(); c.moveTo(x - 9, y + h + 9); c.lineTo(x - 9, v); c.quadraticCurveTo(x + w * R(0.2, 0.4), v - h * R(0.05, 0.2), x + w * 0.55, v); c.quadraticCurveTo(x + w * 0.8, v + h * R(0.02, 0.12), x + w + 9, v - h * 0.06); c.lineTo(x + w + 9, y + h + 9); c.fill(); }); };
      canvas(34, 70, 84, 94, hills(['#d8c7a0', '#8a9a94', '#5f7466', '#a8834a', '#5d4630']));
      canvas(144, 82, 108, 68, hills(['#b9c8cc', '#6f8a99', '#41607f', '#2f4358']));
      canvas(282, 66, 78, 104, (x, y, w, h) => { c.fillStyle = '#6a5546'; c.fillRect(x, y, w, h); c.fillStyle = '#a58460'; c.fillRect(x, y + h * 0.72, w, h * 0.3); c.fillStyle = '#41607f'; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.62, 13, 20, 0, 0, TAU); c.fill(); c.fillStyle = '#5c6f48'; for (let i = 0; i < 9; i++) leaf(x + w / 2 + R(-18, 18), y + R(22, 48), 9); for (let i = 0; i < 9; i++) { c.fillStyle = pick(['#d8cfbf', '#b5604a', '#c69a45']); circle(c, x + w / 2 + R(-20, 20), y + R(16, 46), R(4, 6)); } });
      c = mid; c.fillStyle = '#dedbd2'; c.fillRect(182, 124, 38, 84); c.fillStyle = '#6a5a48'; c.beginPath(); c.moveTo(192, 124); c.quadraticCurveTo(186, 100, 200, 94); c.quadraticCurveTo(210, 88, 203, 74); c.quadraticCurveTo(222, 86, 213, 104); c.quadraticCurveTo(208, 114, 212, 124); c.closePath(); c.fill(); person(96, STAND, 1.24, '#37404c', 'back'); },
    office() { // binders, two desks with people at their screens, blinds and plants
      shelves([62, 100], (x, y) => { c.fillStyle = pick(['#4b6070', '#7f4a44', '#d6d2c8', '#566a54']); c.fillRect(x, y - 27, 10, 27); c.fillStyle = 'rgba(245,242,232,.8)'; c.fillRect(x + 2.5, y - 21, 5, 9); return 11.5; }); c = mid;
      for (const x of [112, 268]) {
        person(x + 16, SEAT - 2, 1.2, pick(['#4a525c', '#8a9299', '#5c4a48'])); c.fillStyle = '#b39a78'; c.fillRect(x - 58, TABLE, 116, 6); c.fillStyle = '#d3cfc4'; c.fillRect(x - 52, TABLE + 6, 104, 40); limb('#7c8286', 4, x - 52, TABLE + 6, x - 52, SILL - 2); limb('#7c8286', 4, x + 52, TABLE + 6, x + 52, SILL - 2);
        c.fillStyle = '#26292c'; c.fillRect(x - 46, TABLE - 36, 44, 28); c.fillRect(x - 27, TABLE - 9, 6, 7); c.fillRect(x - 34, TABLE - 3, 20, 3); cup(x + 44, TABLE);
      }
      plant(28, 104); plant(356, 96); },
    lobby() { // reception desk with keys on the wall, curtains and a plant
      pictures([70, 290]); c.fillStyle = '#4a3222'; c.fillRect(138, 50, 116, 52); for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) { c.fillStyle = '#2c1c12'; c.fillRect(143 + x * 15.6, 55 + y * 15.5, 12, 12); c.fillStyle = '#b3934d'; c.fillRect(148 + x * 15.6, 57 + y * 15.5, 2.4, 7); } c = mid;
      for (const x of [10, 330]) { c.fillStyle = '#6b3338'; c.fillRect(x, 26, 50, 182); c.strokeStyle = 'rgba(20,6,8,.35)'; c.lineWidth = 3; for (let u = 8; u < 50; u += 11) line(c, x + u, 26, x + u + 1, 207); }
      person(196, STAND, 1.2, '#2b3a50'); c.fillStyle = '#4a3222'; c.fillRect(118, DESK, 156, 96); c.strokeStyle = 'rgba(200,160,90,.35)'; c.lineWidth = 1.6; for (const x of [126, 176, 226]) c.strokeRect(x, DESK + 14, 40, 68); c.fillStyle = '#6d5034'; c.fillRect(112, DESK - 6, 168, 9); c.fillStyle = '#b3934d'; c.beginPath(); c.arc(146, DESK - 6, 6, Math.PI, 0); c.fill();
      plant(302, 100, '#a08a50'); },
  };
  draw[kind]();
}
