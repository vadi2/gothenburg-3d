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

/** Fills the squares of these kinds between x, z and `span` m further, as one shape with its corners cut off. */
function fillGround(g, { x0, z0, pixel, width, height, ground }, kinds, x, z, span) {
  const is = (c, r) => c >= 0 && r >= 0 && c < width && r < height && kinds.includes(ground[r * width + c] & 7);
  const left = Math.max(-1, Math.floor((x - x0) / pixel) - 1), right = Math.min(width - 1, Math.ceil((x + span - x0) / pixel)), top = Math.max(-1, Math.floor((z - z0) / pixel) - 1), bottom = Math.min(height - 1, Math.ceil((z + span - z0) / pixel));
  g.beginPath();
  for (let r = top; r <= bottom; r++) {
    const v = z0 + (r + 0.5) * pixel;
    let from = null;
    for (let c = left; c <= right + 1; c++) {
      // The square between the middles of four neighbours.
      const corners = c > right ? [false, false, false, false] : [is(c, r), is(c + 1, r), is(c + 1, r + 1), is(c, r + 1)], u = x0 + (c + 0.5) * pixel;
      if (corners.every(Boolean)) { from ??= u; continue; }
      if (from !== null) { g.rect(from, v, u - from, pixel); from = null; }
      if (!corners.some(Boolean)) continue;
      const at = [[u, v], [u + pixel, v], [u + pixel, v + pixel], [u, v + pixel]], shape = [];
      corners.forEach((on, k) => {
        const next = (k + 1) % 4;
        if (on) shape.push(at[k]);
        if (on !== corners[next]) shape.push([(at[k][0] + at[next][0]) / 2, (at[k][1] + at[next][1]) / 2]);
      });
      shape.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p)));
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

    if (ground) for (const [name, kinds] of BEYOND) { g.fillStyle = COLOR[name]; g.setTransform(scale, 0, 0, scale, -i * TILE_PX, -j * TILE_PX); fillGround(g, ground, kinds, i * TILE_PX / scale, j * TILE_PX / scale, TILE_PX / scale); }
    const lists = KINDS.map(() => []);
    const n = TILE_PX / scale / CELL;
    tick++;
    for (let a = i * n; a < (i + 1) * n; a++)
      for (let b = j * n; b < (j + 1) * n; b++)
        for (const s of cells.get(key(a, b)) ?? []) if (stamp[s] !== tick) { stamp[s] = tick; lists[kind[s]].push(s); }

    g.setTransform(scale, 0, 0, scale, -i * TILE_PX, -j * TILE_PX);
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
