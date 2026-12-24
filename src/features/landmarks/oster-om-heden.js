// The yard side of Öster om Heden, 1989 to 1991, by Bo Cederlöf: from the ranges round the yard wings come down into the garden floor by floor, with
// low parts and their terraces between them. Edges and heights after the city's base map, the steps after its aerial photo of 2025, brick and sheet after
// the housing company's description. Guesses: windows, railings, and the terraces' depth. The ranges themselves are ordinary houses: pipeline/blocks/oster_om_heden.py.
// Local frame: x along the south range to the north-east, z out of it to the street, y = 0 at the ground in the yard, 4.6 m above the sea.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const BRICK = paint('#aca593', 'brick'), SHEET = paint('#d5d9d8', 0), LIP = paint('#aeb3b2', 0), RAIL = paint('#c9cdcc', 0), FLOOR = paint('#a5a29a', 'paving'), FRAME = paint('#e4e4de', 0);
const SEA = 4.6, FLOOR_H = 2.85, FIRST = 8.1; // m: the yard above the sea, a storey, the roof of the lowest one
const pane = { frame: FRAME, fw: 0.07, out: 0.03, bars: [1, 0], thick: 0.04, depth: 0.12 };

// Which way a row of wings runs: [wall of the range, direction away from it], along x or along z.
const SOUTH = { z: 0, d: -1 }, EAST = { x: 119.8, d: -1 }, NORTH = { z: -132.4, d: 1 }, WEST = { z: -72, d: 1 };
// [side, from, to, how far out, height of the top step above the sea]
const WINGS = [
  [SOUTH, 24.8, 32.9, 5.9, 28.1, 15.3], [SOUTH, 46.4, 54.6, 14.8, 28.1], [SOUTH, 67.8, 76.1, 14.7, 33.4], [SOUTH, 89.5, 97.6, 14.7, 33.2],
  [EAST, -27.1, -19.1, 14.6, 33.3], [EAST, -48.7, -40.6, 14.7, 28.1], [EAST, -70.3, -62.2, 14.6, 27.9], [EAST, -91.8, -83.7, 14.5, 27.9], [EAST, -113.4, -105.3, 14.6, 22.8],
  [WEST, 47.4, 55.6, 14.7, 22.6], [WEST, 68.8, 77.1, 14.7, 22.6], [NORTH, 89.7, 97.9, 14.7, 22.9],
];
const LOWS = [
  [SOUTH, 21, 24.8, 6], [SOUTH, 33, 46.4, 8.3], [SOUTH, 54.6, 67.8, 8.4], [SOUTH, 76.1, 79.6, 8.3], [SOUTH, 85.8, 89.5, 8.4], [SOUTH, 97.6, 104.4, 8.2],
  [EAST, -40.6, -27.1, 8.2], [EAST, -62.2, -48.7, 8.2], [EAST, -83.7, -70.3, 8.3], [EAST, -105.3, -99.8, 8.1], [EAST, -95.4, -91.8, 8.1], // between these two the cycle path comes out of its gateway
  [EAST, -120.5, -113.5, 5.1],
  [WEST, 40.6, 47.4, 8.4], [WEST, 55.6, 68.8, 8.4], [WEST, 77.1, 84, 8.3], [NORTH, 82.8, 89.7, 8.3], [NORTH, 97.9, 104.9, 8.4],
];

/** The ground between `a` and `b` along a side, from `near` to `far` metres out of its wall. */
const plot = (s, a, b, near, far) => (s.x === undefined ? rect(a, b, ...[s.z + s.d * near, s.z + s.d * far].sort((p, q) => p - q)) : rect(...[s.x + s.d * near, s.x + s.d * far].sort((p, q) => p - q), a, b));
/** The wall of a plot that looks away from the range, and the two beside it. */
function faces(s, ring) {
  const way = s.x === undefined ? [0, s.d] : [s.d, 0], all = edges(ring), dot = (e) => e.n[0] * way[0] + e.n[1] * way[1];
  return { front: all.find((e) => dot(e) > 0.9), sides: all.filter((e) => Math.abs(dot(e)) < 0.1) };
}

function yard(p, f, drop) {
  const roof = (ring, y, hex) => f.quad(hex, ...ring.map(([x, z]) => [x, y, z]), [0, 1, 0]);
  const wall = (e, y0, y1, hex) => f.quad(hex, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]);
  const middle = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  const railing = (e, y) => { const [x, z] = middle(e), n = Math.round(e.len / 1.6); f.block(x, z, ...e.n, e.len, y + 0.92, y + 0.98, 0.05, RAIL); f.block(x, z, ...e.n, e.len, y + 0.12, y + 0.78, 0.03, RAIL); for (let i = 0; i <= n; i++) f.block(e.a[0] + ((e.b[0] - e.a[0]) * i) / n, e.a[1] + ((e.b[1] - e.a[1]) * i) / n, ...e.n, 0.05, y, y + 0.95, 0.05, RAIL); };

  for (const [s, a, b, deep, top, end = FIRST] of WINGS) {
    const n = Math.max(1, Math.round((top - end) / FLOOR_H)), rise = (top - end) / n, tread = deep / (n + 1);
    for (let k = 0; k <= n; k++) {
      const y = top - k * rise - SEA, low = k === n ? -drop : y - rise, { front, sides } = faces(s, plot(s, a, b, k * tread, (k + 1) * tread));
      roof(plot(s, a, b, k * tread, (k + 1) * tread + 0.12), y, SHEET);
      wall(front, low, y, k === n ? BRICK : SHEET);
      f.block(...middle(front), ...front.n, front.len + 0.1, y - 0.16, y + 0.03, 0.14, LIP);
      for (const e of sides) { wall(e, -drop, y, BRICK); f.block(...middle(e), ...e.n, e.len, y - 0.16, y + 0.03, 0.06, LIP); }
      for (let w = y - 2.15; w > (k === n ? 0.5 : y - rise); w -= FLOOR_H) f.row(front, 3, w, 1.7, 1.5, { ...pane, margin: 0.35 });
    }
    // One window a floor in each side, where the wing is deep enough and stands clear of the low parts beside it.
    for (const e of faces(s, plot(s, a, b, 0, deep)).sides) for (let y = 14.5; y < top - 1; y += FLOOR_H) {
      const out = Math.min(deep, (Math.floor((top - y - 2.4) / rise + 1e-6) + 1) * tread); if (out < 2.2) continue;
      const u = out / 2, x = s.x === undefined ? e.a[0] : s.x + s.d * u, z = s.x === undefined ? s.z + s.d * u : e.a[1];
      f.window(x, z, ...e.n, y + 0.9 - SEA, 1.2, 1.3, pane);
    }
  }
  for (const [s, a, b, deep] of LOWS) {
    const top = 14.4, n = deep < 6.5 ? 1 : 2, rise = (top - FIRST) / n, tread = deep / (n + 1), bays = Math.max(1, Math.round((b - a) / 3.4));
    for (let k = 0; k <= n; k++) {
      const y = top - k * rise - SEA, ring = plot(s, a, b, k * tread, (k + 1) * tread), { front, sides } = faces(s, ring);
      roof(ring, y, FLOOR); wall(front, k === n ? -drop : y - rise, y, BRICK); railing(front, y);
      for (const e of sides) wall(e, -drop, y, BRICK);
      for (let w = k === n ? y - 2.88 : y - rise + 0.12; w > (k === n ? 0.4 : y - rise); w -= FLOOR_H) f.row(front, bays, w, 2, 2.1, pane);
    }
  }
  // The corner in the east: one low block with a roof of sheet, cut off towards the garden.
  const corner = [[104.4, 0], [104.4, -8.3], [111.6, -15.6], [119.8, -15.6], [119.8, 0]], y = 11.3 - SEA;
  f.walls(corner, -drop, y, BRICK); f.band(corner, y - 0.2, y + 0.05, 0.1, LIP);
  for (let i = 1; i + 1 < corner.length; i++) f.tri(SHEET, ...[0, i, i + 1].map((k) => [corner[k][0], y, corner[k][1]]), [0, 1, 0]);
  for (const e of edges(corner).slice(1, 3)) f.row(e, Math.max(1, Math.round(e.len / 3)), y - 2.7, 1.6, 1.5, pane);
}

const solids = [...WINGS, ...LOWS].map(([s, a, b, deep]) => plot(s, a, b, 0, deep));
export default [{ name: 'Öster om Heden, the yard', at: [1046.5, 543.7], origin: [963.3, 619.1], heading: 38.0643, door: [100, -22], gates: false, solids, tall: 14, build: yard }];
