// Draws square map tiles from packed city data. No DOM and no three.js: runs in the map worker,
// or on the page in browsers without OffscreenCanvas.
import { KINDS, FIRST_LINE, LAND } from './kinds.js';

export const TILE_PX = 512;
/** Tile pixels per metre, sharpest first. */
export const SCALES = [2, 1, 0.5, 0.25, 0.125];

const CELL = 256; // metres; the sharpest tile covers exactly one cell
const PALETTES = {
  day: {
    land: LAND.day, green: '#c1d5a4', plaza: '#f1e8d4', water: '#86b6d1', building: '#d2c8b8', stream: '#86b6d1',
    path: '#f8f4eb', cycleway: '#7fb79a', road: '#ffffff', main: '#f7d27c', rail: '#8a6f78',
    casing: { road: '#cfc5b3', main: '#c9a24a' },
  },
  night: {
    land: LAND.night, green: '#2b4639', plaza: '#33414e', water: '#123a57', building: '#3a4855', stream: '#123a57',
    path: '#475665', cycleway: '#3f7a62', road: '#66788a', main: '#a5843f', rail: '#7b6877',
    casing: { road: '#1b2631', main: '#3d3218' },
  },
};
// Thinnest line, in tile pixels, and the coarsest scale each kind is still drawn at.
const MIN_PX = { stream: 1, path: 0.7, cycleway: 1, road: 0.8, main: 1.8, rail: 0.9 };
const FROM_SCALE = { building: 0.25, path: 0.5, cycleway: 0.5, rail: 0.25 };

const BEYOND = [['green', [1, 2]], ['water', [4]]]; // what the picture of the ground round the city (KINDS in pipeline/build_outskirts.py) shows here: woods and meadows, water

// The part of such a square that is filled, for each choice of its corners: a corner that counts, and halfway to one that doesn't.
const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];
const OUTLINES = Array.from({ length: 16 }, (_, on) => CORNERS.flatMap((p, k) => {
  const next = (k + 1) % 4, q = CORNERS[next];
  return [...(on >> k & 1 ? [p] : []), ...((on >> k ^ on >> next) & 1 ? [[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]] : [])];
}));

/** Fills the squares of these kinds between x, z and `span` m further, as one shape with its corners cut off (fine), or as they are. */
function fillGround(g, { x0, z0, pixel, width, height, ground }, kinds, x, z, span, fine) {
  const wanted = kinds.reduce((bits, k) => bits | 1 << k, 0);
  const left = Math.max(0, Math.floor((x - x0) / pixel) - 1), right = Math.min(width - 2, Math.ceil((x + span - x0) / pixel)), top = Math.max(0, Math.floor((z - z0) / pixel) - 1), bottom = Math.min(height - 2, Math.ceil((z + span - z0) / pixel));
  const is = (i) => wanted >> (ground[i] & 7) & 1;
  if (!fine) { // a square is one pixel of the tile: a path of thousands of them takes half a second
    for (let r = top; r <= bottom; r++) for (let c = left, run = -1; c <= right + 1; c++) {
      const on = c <= right && is(r * width + c);
      if (on && run < 0) run = c;
      if (!on && run >= 0) { g.fillRect(x0 + run * pixel, z0 + r * pixel, (c - run) * pixel, pixel); run = -1; }
    }
    return;
  }
  g.beginPath();
  for (let r = top; r <= bottom; r++) {
    const v = z0 + (r + 0.5) * pixel;
    let run = -1;
    // Square by square, each between the middles of four neighbours. `on`: which of them count, clockwise from the north-west, a bit each.
    for (let c = left, i = r * width + left; c <= right + 1; c++, i++) {
      const on = c > right ? 0 : is(i) | is(i + 1) << 1 | is(i + width + 1) << 2 | is(i + width) << 3;
      if (on === 15) { if (run < 0) run = c; continue; }
      const u = x0 + (c + 0.5) * pixel;
      if (run >= 0) { g.rect(x0 + (run + 0.5) * pixel, v, (c - run) * pixel, pixel); run = -1; }
      if (!on) continue;
      let first = true;
      for (const p of OUTLINES[on]) { g[first ? 'moveTo' : 'lineTo'](u + p[0] * pixel, v + p[1] * pixel); first = false; }
      g.closePath();
    }
  }
  g.fill();
}

export function createTileRenderer(city) {
  const { xz, ringAt, shapeAt, kind, width, ground } = city;
  const cells = new Map();
  const key = (i, j) => (i + 512) * 1024 + (j + 512);
  for (let s = 0; s < kind.length; s++) {
    // The first ring is the outline, so it bounds the shape.
    let minx = Infinity, minz = Infinity, maxx = -Infinity, maxz = -Infinity;
    for (let p = ringAt[shapeAt[s]], e = ringAt[shapeAt[s] + 1]; p < e; p += 2) {
      const x = xz[p], z = xz[p + 1];
      if (x < minx) minx = x; if (x > maxx) maxx = x;
      if (z < minz) minz = z; if (z > maxz) maxz = z;
    }
    const pad = width[s] / 2 + 4;
    for (let i = Math.floor((minx - pad) / CELL); i <= Math.floor((maxx + pad) / CELL); i++)
      for (let j = Math.floor((minz - pad) / CELL); j <= Math.floor((maxz + pad) / CELL); j++) {
        const k = key(i, j), c = cells.get(k);
        if (c) c.push(s); else cells.set(k, [s]);
      }
  }
  const stamp = new Uint32Array(kind.length);
  let tick = 0;

  return function render(canvas, scale, i, j, theme = 'day') {
    const COLOR = PALETTES[theme], CASING = COLOR.casing;
    canvas.width = canvas.height = TILE_PX;
    const g = canvas.getContext('2d', { alpha: false });
    g.fillStyle = COLOR.land;
    g.fillRect(0, 0, TILE_PX, TILE_PX);

    const span = TILE_PX / scale;
    g.setTransform(scale, 0, 0, scale, -i * TILE_PX, -j * TILE_PX);
    if (ground) for (const [name, kinds] of BEYOND) { g.fillStyle = COLOR[name]; fillGround(g, ground, kinds, i * span, j * span, span, scale * ground.pixel > 1); }
    const lists = KINDS.map(() => []);
    const n = span / CELL;
    tick++;
    for (let a = i * n; a < (i + 1) * n; a++)
      for (let b = j * n; b < (j + 1) * n; b++)
        for (const s of cells.get(key(a, b)) ?? []) if (stamp[s] !== tick) { stamp[s] = tick; lists[kind[s]].push(s); }

    g.lineCap = g.lineJoin = 'round';
    const trace = (r) => {
      let p = ringAt[r];
      const e = ringAt[r + 1];
      g.moveTo(xz[p], xz[p + 1]);
      for (p += 2; p < e; p += 2) g.lineTo(xz[p], xz[p + 1]);
    };
    const stroke = (list, color, minPx, extraPx = 0) => {
      const byWidth = new Map();
      for (const s of list) {
        const w = Math.max(width[s], minPx / scale), same = byWidth.get(w);
        if (same) same.push(s); else byWidth.set(w, [s]);
      }
      g.strokeStyle = color;
      for (const [w, same] of byWidth) {
        g.lineWidth = w + extraPx / scale;
        g.beginPath();
        for (const s of same) trace(shapeAt[s]);
        g.stroke();
      }
    };
    const shown = (k) => scale >= (FROM_SCALE[KINDS[k]] ?? 0);
    for (let k = 0; k < FIRST_LINE; k++) {
      if (!shown(k)) continue;
      g.fillStyle = COLOR[KINDS[k]];
      for (const s of lists[k]) {
        g.beginPath();
        for (let r = shapeAt[s]; r < shapeAt[s + 1]; r++) { trace(r); g.closePath(); }
        g.fill('evenodd');
      }
    }
    if (scale >= 0.5) KINDS.forEach((name, k) => { if (CASING[name]) stroke(lists[k], CASING[name], MIN_PX[name], 1.5); });
    for (let k = FIRST_LINE; k < KINDS.length; k++) if (shown(k)) stroke(lists[k], COLOR[KINDS[k]], MIN_PX[KINDS[k]]);
  };
}
