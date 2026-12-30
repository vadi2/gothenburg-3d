// The granite by the moat at the end of Stora Nygatan: two blocks as they were split from the rock, one on the other, 2.47 m high. One face is sawn smooth above and left
// rough below, the other the other way round, and one opening runs through both. Place and turn: the city's aerial photos of 2021 and 2025. Size, stone and
// faces: the city's art map (docs/reference/centre-artworks.md). The opening is our own, not that of Takashi Naraha's "Mandala" of 1992.
// The setts round it are in the map: pipeline/centre_artworks.py.
import { paint } from '../../core/landmark-kit.js';
import { hash, pick } from '../../landmarks/falling-water.js';

const STONE = { x: 456.4, z: 65.6 }, W = 0.69, D = 0.35, HIGH = 2.47, JOINT = 1.24, ROWS = 28, COLS = 16;
const ROUGH = ['#a5a09a', '#a19c96', '#a9a49d', '#a49d97', '#9e9993', '#aca7a0'], SAWN = ['#b4b0a9', '#b1ada6', '#b7b3ac'], CUT = ['#a5a19b', '#a19d97'], DARK = '#4c4844', PLAQUE = paint('#70837a', 'bronze');
/** Between 0 and 1, without steps: hollows of about one unit. */
const soft = (a, b, seed) => {
  const i = Math.floor(a), j = Math.floor(b), ease = (t) => t * t * (3 - 2 * t), u = ease(a - i), v = ease(b - j), q = (x, y) => hash(x + 13 * seed, y + 5 * seed), mix = (x, y, t) => x + (y - x) * t;
  return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v);
};
const rough = (a, b) => ROUGH[Math.floor((0.75 * soft(a / 2.6, b / 2.6, 4) + 0.25 * hash(a, b)) * ROUGH.length)];
/** The opening at height y, [from, to] along x, or null: half an almond in each block, one a little to the side of the other. */
const open = (y) => {
  const up = y > JOINT, t = Math.abs(y - JOINT) / 0.86;
  if (t >= 1) return null;
  const mid = (up ? -1 : 1) * (0.1 + 0.1 * t), half = 0.24 * Math.sqrt(1 - t * t);
  return [mid - half, mid + half];
};

/** One block, from y0 to y1; `sawn`: the side (z) that is smooth, 1 or -1. */
function block(p, y0, y1, sawn) {
  const ys = Array.from({ length: ROWS + 1 }, (_, j) => y0 + ((y1 - y0) * j) / ROWS);
  const quad = (q, flip, hex) => { const [a, b, c, d] = flip ? [q[1], q[0], q[3], q[2]] : q; p.tris([...a, ...b, ...c, ...a, ...c, ...d], hex); };
  const tip = Math.sign(y0) * -0.2, gap = (k) => open(ys[k]); // the opening ends at x = tip
  const mouth = (k) => gap(k) ?? [tip, tip], beside = (k) => [k - 1, k, k + 1].some((n) => n >= 0 && n <= ROWS && gap(n));
  const chip = (j, sx, sz) => (j === 0 || j === ROWS ? 0.014 : 0) + (sz === sawn ? 0.01 : 0.045) * (0.8 * soft(j / 4.3, 0.5, 3 + sx + 2 * sz) + 0.2 * hash(j + 40 * sx, sz + 5));
  const corner = (sx, sz, j) => [sx * (W - chip(j, sx, sz)), ys[j], sz * (D - chip(j, sx, sz) * (sz === sawn ? 0.15 : 1))];
  const bump = (i, j, seed) => 0.5 * soft(i / 4.1, j / 3.7, seed) + 0.28 * soft(i / 1.9, j / 1.6, seed + 1) + 0.22 * hash(i + seed, j + 9); // broad hollows, small ones in them
  const flat = (e, x, k) => { const l = corner(-1, e, k), r = corner(1, e, k); return l[2] + ((r[2] - l[2]) * (x - l[0])) / (r[0] - l[0]); }; // z of a side without its bulges
  // The two broad sides, on either side of the opening and of the line above or below it: one grid, so that every piece shares its corners with the next
  for (const e of [-1, 1]) for (let j = 0; j < ROWS; j++) for (const right of [0, 1]) for (let i = 0; i < COLS; i++) {
    const first = right * COLS, smooth = e === sawn;
    const at = (c, k) => { // the rough side bulges between its edges
      const from = right ? mouth(k)[1] : corner(-1, e, k)[0], to = right ? corner(1, e, k)[0] : mouth(k)[0], x = from + ((to - from) * c) / COLS, n = first + c;
      const edge = smooth || k === 0 || k === ROWS || n === 0 || n === 2 * COLS || (n === COLS && beside(k));
      return [x, ys[k], flat(e, x, k) - (edge ? 0 : e * 0.05 * (1 - bump(n, k, 5 + e + 4 * Math.round(y0))) - e * 0.02)];
    };
    quad([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], e < 0, smooth ? pick(SAWN, Math.floor((first + i) / 3), Math.floor(j / 5)) : rough(first + i, j + e));
  }
  // The ends, rough from top to bottom, with the halves of the drill holes along one edge
  for (const sx of [-1, 1]) for (let j = 0; j < ROWS; j++) for (let i = 0; i < 9; i++) {
    const P = (c, k) => {
      const a = corner(sx, -1, k), b = corner(sx, 1, k), t = c / 9, inside = c > 0 && c < 9 && k > 0 && k < ROWS, drilled = c === 8 && k % 4 === 2;
      return [a[0] + (b[0] - a[0]) * t + (inside ? sx * (0.055 * bump(c, k, 17 + sx + Math.round(y0)) - 0.015 - (drilled ? 0.022 : 0)) : 0), ys[k], a[2] + (b[2] - a[2]) * t];
    };
    const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], hex = rough(i + 30 * sx, j + 7);
    quad(q, sx > 0, hex);
  }
  // Inside the opening, sawn; its rims lie where the sides end
  for (let j = 0; j < ROWS; j++) if (gap(j) || gap(j + 1)) for (const s of [0, 1]) {
    const P = (e, k) => { const x = mouth(k)[s]; return [x, ys[k], flat(e, x, k)]; };
    quad([P(1, j), P(-1, j), P(-1, j + 1), P(1, j + 1)], s === 1, CUT[s]);
  }
  // Its top and its underside, out to the edges of the sides, on either side of the opening; the top of the stone is as rough as its ends
  for (const k of [0, ROWS]) for (const right of [0, 1]) for (let i = 0; i < COLS; i++) for (let j = 0; j < 9; j++) {
    const crown = ys[k] === HIGH;
    const P = (c, v) => {
      const X = (e) => { const from = right ? mouth(k)[1] : corner(-1, e, k)[0], to = right ? corner(1, e, k)[0] : mouth(k)[0]; return from + ((to - from) * c) / COLS; };
      const [x0, x1] = [X(-1), X(1)], z0 = flat(-1, x0, k), n = right * COLS + c, inside = n > 0 && n < 2 * COLS && v > 0 && v < 9;
      return [x0 + ((x1 - x0) * v) / 9, ys[k] + (crown && inside ? 0.03 * hash(n + 3, v) : 0), z0 + ((flat(1, x1, k) - z0) * v) / 9];
    };
    quad([P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], k === 0, crown ? rough(right * COLS + i, j + 70) : CUT[right]);
  }
}

function buildSplitGranite(p) {
  block(p, -0.12, JOINT - 0.006, -1); block(p, JOINT + 0.006, HIGH, 1);
  const a = open(JOINT + 1e-6)[0], d = open(JOINT - 1e-6)[1], z = D - 0.06;
  for (const [x0, x1] of [[-W + 0.06, a - 0.01], [d + 0.01, W - 0.06]]) p.block(x0, x1, JOINT - 0.02, JOINT + 0.02, -z, z, DARK); // the joint
  p.block(-W - 0.05, -W + 0.03, 0.2, 0.32, -0.02, 0.18, PLAQUE);
}

/** `sites`: what createSites() returned, without floodlights. */
export function addSplitGranite(ctx, { site }) {
  const { THREE, materials } = ctx, { x, z } = STONE, ring = Float64Array.from([x - W, z - D, x + W, z - D, x + W, z + D, x - W, z + D]);
  ctx.addCollider(ring, 'landmark');
  site('Stora Nygatan, split granite', x, z, 0, ring, buildSplitGranite).material = materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 0.6 });
}
