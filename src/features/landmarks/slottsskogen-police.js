// The old police station in Slottsskogen, 1905, by J E Billing: a small white wooden house with a veranda, now a museum.
// Outline from the map, eaves from the city's base map, the roof's shape from the city's aerial photo of 2025, the rest from two photos of the front and the north end
// (looked at only). Guesses: the windows of the south and east sides. docs/reference/korsvagen-liseberg-orgryte.md.
// Local frame: x east, z south; the front looks west. The house is an L, its short arm (WING) towards the front.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, field, ledge, range, UP } from './boards.js';
import { edges, rect } from './facade.js';
import { chimney, corners, FIELDSTONE, wallBoard } from './old-timber.js';
import { capitals } from './stroke-letters.js';

const BOARDS = paint('#dedcd3', 'battens'), WHITE = paint('#e6e4dc', 0), SHADE = paint('#cfccc2', 0), SHUTTER = paint('#d6d3c9', 0), RED = paint('#8f4a48', 0), SHEET = paint('#7d4146', 0), TILE = paint('#ab5f41', 'tile');
const BRICK = paint('#8a5a4a', 'brick'), COVER = paint('#77423f', 0), BLACK = paint('#2a2b2c', 0), DECK = paint('#77695a', 'wood'), DARK = paint('#4a453f', 0);

const X = [-3.1, 3.4], Z = [-4.7, 4.3], WING = { x: -4.4, z: -0.6 }, MID = (X[0] + X[1]) / 2, ARM = (WING.z + Z[1]) / 2; // the two ridges: over x = MID and z = ARM
const FLOOR = 0.95, EAVE = FLOOR + 2.75, RIDGE = EAVE + 2.4, OVER = 0.45, THICK = 0.13;
const STEEP = (RIDGE - EAVE) / (X[1] - MID), low = EAVE - OVER * STEEP, reach = OVER * STEEP * ((Z[1] - ARM) / (RIDGE - EAVE)); // the arm's roof is steeper: it stands out less, so that all eaves are level
const DOOR = { z: -3.9, w: 0.92 }, BROW = { z: -1.93, w: 1.05, rise: 0.62 }, STEPS = 5;
const PORCH = { x: -4.5, z: [-4.55, WING.z] };

export default [
  { name: 'Old police station in Slottsskogen', at: [-1110, 2293], origin: [-1110, 2293], heading: 0, door: [-3.8, -6.3], fine: true, build: station, solids: [rect(PORCH.x - 0.1, X[0], -6.1, WING.z)] },
];

function roof(f) {
  const n = Z[0] - 0.4, w = WING.x - 0.4, e = X[1] + OVER, i = X[0] - OVER, s = Z[1] + reach, c = WING.z - reach, cut = 1.25, high = RIDGE - cut * STEEP, back = n + 1.35;
  const faces = [
    [[[e, low, n], [e, low, s], [MID, RIDGE, ARM], [MID, RIDGE, back], [MID + cut, high, n]], [1, 1, 0]],
    // Towards the front the eaves reach out only at the corner: the small gable and the arch take the rest
    [[[X[0], EAVE, n], [MID - cut, high, n], [MID, RIDGE, back], [MID, RIDGE, ARM], [X[0], EAVE, WING.z]], [-1, 1, 0]],
    [[[i, low, n], [X[0], EAVE, n], [X[0], EAVE, DOOR.z - DOOR.w], [i, low, DOOR.z - DOOR.w]], [-1, 1, 0]],
    [[[MID - cut, high, n], [MID + cut, high, n], [MID, RIDGE, back]], [0, 1, -1]], // the gable's clipped top
    [[[w, low, c], [i, low, c], [MID, RIDGE, ARM], [w, RIDGE, ARM]], [0, 1, -1]],
    [[[w, low, s], [e, low, s], [MID, RIDGE, ARM], [w, RIDGE, ARM]], [0, 1, 1]],
  ];
  for (const [ring, d] of faces) for (let k = 1; k + 1 < ring.length; k++) for (const [lift, hex, side] of [[THICK, TILE, d], [0, WHITE, [-d[0], -1, -d[2]]]]) f.tri(hex, ...[ring[0], ring[k], ring[k + 1]].map(([x, y, z]) => [x, y + lift, z]), side);
  const edge = (a, b, d, deep = 0.06) => { const at = (p, y) => [p[0], p[1] + y, p[2]]; for (const n of [d, d.map((v) => -v)]) f.quad(WHITE, at(a, -deep), at(b, -deep), at(b, THICK + 0.02), at(a, THICK + 0.02), n); };
  const [N, S, E, W] = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0]];
  edge([e, low, n], [e, low, s], E); edge([w, low, s], [e, low, s], S); edge([w, low, c], [i, low, c], N); edge([i, low, n], [i, low, DOOR.z - DOOR.w], W); edge([i, low, DOOR.z - DOOR.w], [X[0], EAVE, DOOR.z - DOOR.w], S); edge([X[0], EAVE, BROW.z + BROW.w - 0.05], [X[0], EAVE, WING.z], W);
  // Broad boards along the gables
  edge([e, low, n], [MID + cut, high, n], N, 0.24); edge([i, low, n], [MID - cut, high, n], N, 0.24); edge([MID - cut, high, n], [MID + cut, high, n], N, 0.16);
  edge([w, low, s], [w, RIDGE, ARM], W, 0.24); edge([w, low, c], [w, RIDGE, ARM], W, 0.24);
  // Red sheet in the valley, ridge tiles
  const strip = (a, b, r, hex, dy) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), u = (-(b[2] - a[2]) / l) * r, v = ((b[0] - a[0]) / l) * r, y = THICK + dy; f.quad(hex, [a[0] - u, a[1] + y, a[2] - v], [a[0] + u, a[1] + y, a[2] + v], [b[0] + u, b[1] + y, b[2] + v], [b[0] - u, b[1] + y, b[2] - v], UP); };
  { const k = 0.93, to = (a, b) => a + (b - a) * k; strip([X[0], EAVE, WING.z], [to(X[0], MID), to(EAVE, RIDGE), to(WING.z, ARM)], 0.16, SHEET, 0.09); } // stops short of the ridge tiles
  for (const [a, b] of [[[MID, RIDGE, back], [MID, RIDGE, ARM]], [[w, RIDGE, ARM], [MID, RIDGE, ARM]], [[e, low, s], [MID, RIDGE, ARM]], [[MID - cut, high, n], [MID, RIDGE, back]], [[MID + cut, high, n], [MID, RIDGE, back]]]) strip(a, b, 0.11, TILE, 0.025);
  // Gable walls
  const y0 = EAVE - 0.02, half = MID - X[0], at = (d) => RIDGE - d * STEEP;
  f.quad(BOARDS, [X[0], y0, Z[0]], [X[1], y0, Z[0]], [MID + cut, at(cut), Z[0]], [MID - cut, at(cut), Z[0]], N); f.tri(BOARDS, [WING.x, y0, WING.z], [WING.x, y0, Z[1]], [WING.x, RIDGE, ARM], W);
  const bracket = (P, r, y) => { ledge(f, P, WHITE, -r, r, y, y + 0.16, 0.3); f.quad(WHITE, P(-r, y, 0), P(r, y, 0), P(r, y + 0.16, 0), P(-r, y + 0.16, 0), P.n.map((v) => -v)); }; // they end the eaves and reach round the corner
  for (const d of [-1, 1]) bracket(wallBoard(MID + d * (half - 0.05), Z[0], 0, -1), 0.34, EAVE - 0.56);
  for (const z of [WING.z + 0.1, Z[1] - 0.1]) bracket(wallBoard(WING.x, z, -1, 0), 0.3, EAVE - 0.44);
}

/** What breaks the eaves over the veranda: a small gable over the door, a flat arch over the windows. */
function eyebrows(f) {
  const x = X[0], out = x - OVER - 0.1, slope = (y) => x + (y - EAVE) / STEEP, W = [-1, 0, 0];
  { // gable
    const { w } = DOOR, y = EAVE - 0.12, top = EAVE + 0.95, P = (s, h, u) => [u, h, DOOR.z + s];
    f.tri(BOARDS, P(-w, y, x - 0.01), P(w, y, x - 0.01), P(0, top, x - 0.01), W);
    for (const s of [-1, 1]) {
      const n = [0, w, s * (top - y)];
      f.quad(SHEET, P(s * w, y + 0.12, out), P(0, top + 0.12, out), P(0, top + 0.12, slope(top) + 0.3), P(s * w, y + 0.12, slope(y) + 0.3), n);
      f.quad(WHITE, P(s * w, y, out), P(0, top, out), P(0, top, x + 0.4), P(s * w, y, x + 0.1), n.map((v) => -v));
      f.quad(WHITE, P(s * w, y, out), P(s * w, y, x + 0.1), P(s * w, y + 0.12, slope(y) + 0.3), P(s * w, y + 0.12, out), [0, 0, s]);
      for (const [u, d] of [[out, W], [out + 0.05, [1, 0, 0]]]) f.quad(WHITE, P(s * w, y - 0.12, u), P(0, top - 0.16, u), P(0, top + 0.14, u), P(s * w, y + 0.14, u), d);
    }
  }
  const { z, w, rise } = BROW, n = 14, y = EAVE - 0.1, at = range(n + 1).map((i) => { const q = (Math.PI * i) / n; return [z - Math.cos(q) * w, y + Math.sin(q) * rise]; });
  for (let i = 0; i < n; i++) {
    const [a, ya] = at[i], [b, yb] = at[i + 1], up = [0, (ya + yb) / 2 - y + 0.1, (a + b) / 2 - z];
    f.tri(BOARDS, [x - 0.01, y, z], [x - 0.01, ya, a], [x - 0.01, yb, b], W);
    f.quad(TILE, [out, ya + 0.14, a], [out, yb + 0.14, b], [slope(yb) + 0.3, yb + 0.14, b], [slope(ya) + 0.3, ya + 0.14, a], up);
    f.quad(WHITE, [out, ya, a], [out, yb, b], [x + 0.1, yb, b], [x + 0.1, ya, a], up.map((v) => -v));
    f.quad(WHITE, [out, ya - 0.08, a], [out, yb - 0.08, b], [out, yb + 0.15, b], [out, ya + 0.15, a], W);
  }
}

/** The board under a window whose opening starts at y. */
const board = (f, P, t0, t1, y) => ledge(f.fine, P, WHITE, t0, t1, y - 0.2, y - 0.1, 0.16);
/** A window in red bars with a white frame; a shutter on each side named in `open` (-1 = left as seen from outside). */
function pane(f, x, z, nx, nz, y, w, h, bars, { open = [], arch = false } = {}) {
  f.fine.window(x, z, nx, nz, y, w, h, { frame: WHITE, bar: RED, fw: 0.09, out: 0.07, depth: 0.09, bars, thick: 0.022, arch, lit: 0.6 });
  const P = wallBoard(x, z, nx, nz); board(f, P, -w / 2 - 0.2, w / 2 + 0.2, y);
  for (const s of open) shutter(f, P, s * (w / 2 + 0.09 + w * 0.26), y, w * 0.5, h - (arch ? w * 0.3 : 0));
}
/** Two battens and a dark gap round a shutter; `t` = its middle on the board P. */
function shutter(f, P, t, y, w, h) {
  ledge(f.fine, P, SHUTTER, t - w / 2, t + w / 2, y, y + h, 0.12, 0.08);
  for (const v of [0.18, h - 0.28]) ledge(f.fine, P, SHADE, t - w / 2 + 0.03, t + w / 2 - 0.03, y + v, y + v + 0.09, 0.14, 0.12);
}

/** White railing with turned balusters from a to b, both [x, z]; foot at the heights y0 and y1. */
function railing(f, a, b, y0, y1) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len, at = (t) => [a[0] + dx * t, y0 + ((y1 - y0) * t) / len, a[1] + dz * t], n = Math.max(2, Math.round(len / 0.24));
  const bar = (lo, hi, r, g) => { const P = (t, s, h) => { const q = at(t); return [q[0] - dz * s, q[1] + h, q[2] + dx * s]; }; for (const s of [-r, r]) g.quad(WHITE, P(0, s, lo), P(len, s, lo), P(len, s, hi), P(0, s, hi), [-dz * s, 0, dx * s]); g.quad(WHITE, P(0, -r, hi), P(len, -r, hi), P(len, r, hi), P(0, r, hi), UP); g.quad(WHITE, P(0, -r, lo), P(len, -r, lo), P(len, r, lo), P(0, r, lo), DOWN); };
  bar(0.8, 0.88, 0.09, f); bar(0.08, 0.15, 0.05, f);
  for (let i = 1; i < n; i++) {
    const [x, y, z] = at((len * i) / n), rows = [[0.15, 0.035], [0.3, 0.06], [0.42, 0.045], [0.6, 0.03], [0.8, 0.045]];
    for (let k = 0; k + 1 < rows.length; k++) { const [h, r] = rows[k], [g, q] = rows[k + 1]; [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([c, d]) => { const V = (r, s, h) => [x + c * r - d * s * r, y + h, z + d * r + c * s * r]; f.fine.quad(WHITE, V(r, -1, h), V(r, 1, h), V(q, 1, g), V(q, -1, g), [c, 0, d]); }); }
  }
}

function veranda(f, ground) {
  const [z0, z1] = PORCH.z, x0 = PORCH.x, x1 = X[0], post = (x, z, y0, y1, r = 0.08) => { f.walls(rect(x - r, x + r, z - r, z + r), y0, y1, WHITE); f.quad(WHITE, [x - r, y1, z - r], [x + r, y1, z - r], [x + r, y1, z + r], [x - r, y1, z + r], UP); };
  const y = FLOOR - 0.05;
  { const x = x1 - 0.05, z = z1 - 0.05; f.quad(DECK, [x0, y, z0], [x, y, z0], [x, y, z], [x0, y, z], UP); } // up to the white band round the house f.quad(DARK, [x0, y - 0.3, z0], [x1, y - 0.3, z0], [x1, y - 0.3, z1], [x0, y - 0.3, z1], DOWN);
  f.quad(WHITE, [x0, y - 0.3, z0], [x0, y - 0.3, z1], [x0, y + 0.02, z1], [x0, y + 0.02, z0], [-1, 0, 0]); f.quad(WHITE, [x0, y - 0.3, z0], [x1, y - 0.3, z0], [x1, y, z0], [x0, y, z0], [0, 0, -1]);
  for (const z of [z0 + 0.1, (z0 + z1) / 2, z1 - 0.1]) post(x0 + 0.09, z, ground(x0, z) - 0.3, y - 0.3);
  const rail = [x0 + 0.09, z0 + 0.09];
  for (const z of [rail[1], (z0 + z1) / 2]) post(rail[0], z, y, y + 0.98);
  railing(f, rail, [rail[0], (z0 + z1) / 2], y, y); railing(f, [rail[0], (z0 + z1) / 2], [rail[0], z1], y, y);
  // Steps to the north, a railing on their outer side
  const rise = y / STEPS, run = 0.29, end = z0 - STEPS * run;
  for (const i of range(STEPS - 1)) { const h = y - (i + 1) * rise, a = z0 - (i + 1) * run; f.quad(DECK, [x0 + 0.1, h, a - 0.04], [x1, h, a - 0.04], [x1, h, a + run], [x0 + 0.1, h, a + run], UP); f.quad(DARK, [x0 + 0.1, h - 0.06, a - 0.04], [x1, h - 0.06, a - 0.04], [x1, h, a - 0.04], [x0 + 0.1, h, a - 0.04], [0, 0, -1]); }
  for (const x of [x0 + 0.12, x1 - 0.06]) for (const s of [-1, 1]) f.quad(DARK, [x + s * 0.03, y - 0.35, z0], [x + s * 0.03, -0.3, end], [x + s * 0.03, 0.1, end], [x + s * 0.03, y - 0.05, z0], [s, 0, 0]);
  const foot = ground(rail[0], end); post(rail[0], end, foot - 0.3, foot + 0.95); railing(f, [rail[0], end], rail, foot + 0.02, y);
}

function station(p, f, drop, ground) {
  const foot = -drop - 0.4, ring = [[X[0], Z[0]], [X[1], Z[0]], [X[1], Z[1]], [WING.x, Z[1]], [WING.x, WING.z], [X[0], WING.z]], sill = FLOOR + 0.8;
  f.walls(ring, foot, EAVE, BOARDS); f.band(ring, foot, FLOOR - 0.28, 0.03, FIELDSTONE); f.band(ring, FLOOR - 0.28, FLOOR - 0.05, 0.05, WHITE);
  corners(f, ring.slice(0, 5), FLOOR - 0.05, EAVE - 0.1, 0.17, WHITE); // not on the inner corner
  roof(f); eyebrows(f); veranda(f, ground);
  f.walls(rect(MID - 0.34, MID + 0.34, -2.84, -2.16), RIDGE - 0.3, RIDGE + 0.42, COVER); chimney(f, MID, -2.5, RIDGE + 0.4, RIDGE + 0.95, [0.33, 0.33], [0.33, 0.33], BRICK, COVER);
  // North end: a window with its shutters shut, one with them open, the sign
  const north = wallBoard(MID, Z[0], 0, -1); // t to the right as seen from outside: west
  pane(f, MID - 0.85, Z[0], 0, -1, sill, 0.95, 1.25, [3, 3], { open: [-1, 1] });
  for (const s of [-1, 1]) shutter(f, north, -0.74 + s * 0.24, sill, 0.47, 1.25);
  board(f, north, -1.3, -0.22, sill); ledge(f.fine, north, WHITE, -1.3, -0.22, sill + 1.26, sill + 1.36, 0.1);
  ledge(f, north, SHADE, -1.25, 1.25, EAVE + 0.02, EAVE + 0.42, 0.06); capitals(f.fine, (u, v, d) => north(u, EAVE + 0.09 + v, d), 'POLIS-STATION', 0.032, 0.07, BLACK);
  // Under the gable the door, under the arch two narrow windows with a shutter between them
  const door = wallBoard(X[0], DOOR.z, -1, 0);
  for (const s of [-1, 1]) ledge(f.fine, door, WHITE, s * 0.51 - 0.07, s * 0.51 + 0.07, FLOOR - 0.05, FLOOR + 2.2, 0.09);
  ledge(f.fine, door, WHITE, -0.58, 0.58, FLOOR + 2.08, FLOOR + 2.22, 0.11);
  ledge(f.fine, door, WHITE, -0.44, 0.44, FLOOR - 0.04, FLOOR + 0.95, 0.05); // the leaf: red lines round its panels
  for (const [a, b, y, h] of [[-0.36, 0.36, 0.74, 0.14], [-0.36, -0.03, 0.08, 0.58], [0.03, 0.36, 0.08, 0.58]]) { field(f.fine, door, RED, a, b, FLOOR + y, FLOOR + y + h, 0.056); field(f.fine, door, WHITE, a + 0.025, b - 0.025, FLOOR + y + 0.025, FLOOR + y + h - 0.025, 0.062); }
  f.fine.window(X[0], DOOR.z, -1, 0, FLOOR + 1, 0.76, 1.02, { frame: RED, bar: RED, fw: 0.06, out: 0.055, depth: 0.05, bars: [2, 3], thick: 0.03, lit: 0.6 });
  const front = wallBoard(X[0], BROW.z, -1, 0);
  for (const s of [-1, 1]) f.fine.window(X[0], BROW.z + s * 0.58, -1, 0, sill, 0.5, 1.75, { frame: WHITE, bar: RED, fw: 0.07, out: 0.06, depth: 0.09, bars: [2, 5], thick: 0.02, lit: 0.6 });
  shutter(f, front, 0, sill, 0.56, 2.1); board(f, front, -0.95, 0.95, sill);
  // The arm's gable: one arched window with open shutters
  pane(f, WING.x, ARM, -1, 0, sill, 1.05, 1.75, [2, 4], { open: [-1, 1], arch: 0.4 });
  for (const x of [-2.4, 1.4]) pane(f, x, Z[1], 0, 1, sill, 0.8, 1.25, [1, 3]);
  for (const z of [-2.8, 1.9]) pane(f, X[1], z, 1, 0, sill + 0.35, 0.8, 0.9, [1, 2]);
  const e = edges(ring); f.drain(e[5], 0.12, ground(...ring[5]), low, { hex: WHITE, out: 0.06 }); f.drain(e[1], e[1].len - 0.3, ground(X[1], Z[1]), low, { hex: WHITE, out: 0.06 });
}
