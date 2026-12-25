// Stigbergstorget: the old cinema Kaparen of 1940 with its round front, and the two kiosks of 1964 beside it.
// Outlines from the map; the cinema's upper wall, terrace, canopy and glass hood from the air photo of 2025, heights, colours and parts from the photos in the city's
// two heritage reports for the tram tunnel, 2025 (docs/reference/stigbergstorget.md). The names on the fronts are left out.
// Guesses: heights to about half a metre, the number of windows and shops towards Karl Johansgatan, what is behind the glass, the kiosks' backs.
// Local frame of all three: x along the house to the square's east end, z towards Bangatan, y = 0 at the door.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, rect } from './facade.js';

const PLASTER = paint('#d2cfac', 0), GREY = paint('#a5a59d', 0), COPPER = paint('#8fb3a2', 'copper'), TEAL = paint('#2f7d6d', 0), FELT = paint('#6c6f6e', 'roofing');
const DARK = paint('#3a3230', 0), DOOR = paint('#43302a', 'wood'), DECK = paint('#8d7a63', 'wood'), IRON = paint('#474d4b', 0), RED = paint('#7d2f2c', 0), PLANT = paint('#5c7048', 0), NIGHT = paint('#2c3438', 0);

/** A smooth curve through all points of `line`, `n` pieces between two. */
const curve = (line, n = 4) => line.flatMap((b, i) => {
  if (i === line.length - 1) return [b];
  const a = line[Math.max(0, i - 1)], c = line[i + 1], d = line[Math.min(line.length - 1, i + 2)];
  return Array.from({ length: n }, (_, k) => { const t = k / n; return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)); });
});
/** The point of the curved front at `z`: [x, z] and which way the wall faces. */
function front(E, z) {
  const e = E.find(({ a, b, n }) => n[0] > 0.2 && a[1] <= z && z < b[1]);
  return [...at(e, ((z - e.a[1]) / (e.b[1] - e.a[1])) * e.len), ...e.n];
}
/** A rail on posts along an open line. */
function rail(p, line, y) {
  line.slice(1).forEach((b, i) => {
    const a = line[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5));
    for (const h of [0.5, 0.95]) p.limb([a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.025, 0.025, IRON, 4);
    for (let k = 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; p.limb([x, y, z], [x, y + 0.95, z], 0.025, 0.025, IRON, 4); }
  });
}

const LOW = 5, HIGH = 7.3, SOUTH = 11.8, BACK = -22.4;
const LOWER = [[BACK, -12.6], ...curve([[5.7, -12.6], [8, -12.2], [9.9, -10.9], [11.4, -9.3], [12.3, -7.2], [13.1, -2.5], [12.5, 4.6], [11.4, 7.4], [10, 9.1], [7.9, 10.7], [4.7, SOUTH]]), [BACK, SOUTH]];
const BOW = curve([[3.1, -8.5], [5.1, -2.5], [6.1, 3.5], [6, 8.5], [5, SOUTH - 0.02]], 5), UPPER = [[BACK, -8.8], [-15.4, -8.8], [-14.5, -4.4], ...BOW, [BACK, SOUTH - 0.02]];
const COLUMNS = [-8.6, -6.65, -4.7, -2.75, -0.8, 2.35].map((t) => { const [x, z, nx, nz] = front(edges(LOWER), t); return [x + nx * 0.75, z + nz * 0.75]; });
const CANOPY = { z0: -9.2, z1: 4.2, x: 16.4, folds: 18 };

function cinema(p, f, drop, ground) {
  const E = edges(LOWER), glazed = { frame: DARK, bar: DARK, fw: 0.09, out: 0.04, depth: 0.12, lit: 0.8 };
  // Lower wall and the shallow copper roof over it, which the upper wall stands in; on that a terrace behind a rail.
  f.walls(LOWER, -drop, LOW, PLASTER); f.band(LOWER, -drop, 0.25, 0.04, GREY); f.band(LOWER.slice(0, -1), LOW - 0.14, LOW + 0.03, 0.14, COPPER);
  lid(f, LOWER, [-6, 1], (x, z) => (x === -6 && z === 1 ? LOW + 1.3 : LOW), COPPER);
  f.walls(UPPER, LOW - 0.1, HIGH, PLASTER); p.prism(UPPER, HIGH - 0.1, HIGH, PLASTER, FELT); f.band(UPPER, HIGH - 0.1, HIGH + 0.06, 0.09, DARK);
  const inner = p.grow(UPPER, -0.2); rail(p, [...inner.filter((_, i) => i < 3 || (i - 3) % 3 === 0 || i > UPPER.length - 3), inner[0]], HIGH);
  for (const z of [-4, 1.5, 7]) porthole(f, front(edges(BOW), z), 6.3, 0.36);

  // Terrace: boxes of plants along the rail, closed sunshades and a low hood of green glass.
  for (const z of [-6.5, -3.5, -0.5, 2.5, 5.5, 8.5]) { const [x] = front(edges(BOW), z); p.box(0.5, 0.45, 1.5, GREY, x - 0.7, HIGH + 0.22, z); p.box(0.42, 0.45, 1.35, PLANT, x - 0.7, HIGH + 0.6, z); }
  for (const x of [-20, -16, -12, -8, -4, 0]) for (const z of x > -9 && x < -2 ? [-3.6, 8.6] : [-1.5, 3.4, 8.6]) { p.limb([x, HIGH, z], [x, HIGH + 2.4, z], 0.03, 0.03, IRON, 4); p.cyl(0.05, 0.2, 1.4, 6, (x + z) % 3 < 1 ? RED : NIGHT, x, HIGH + 1.75, z); p.box(1.2, 0.05, 0.8, DECK, x + 0.9, HIGH + 0.74, z); p.box(0.1, 0.74, 0.1, IRON, x + 0.9, HIGH + 0.37, z); }
  p.cyl(2.4, 2.6, 1, 16, COPPER, -5.2, HIGH + 0.5, 2.3); p.cyl(1.1, 2.4, 0.55, 16, COPPER, -5.2, HIGH + 1.27, 2.3);

  // Entrance: dark doors between thick green columns, under a canopy folded like a shell that rises towards the square.
  for (let i = 0; i < 6; i++) { const [x, z, nx, nz] = front(E, -7.6 + i * 1.95); f.window(x, z, nx, nz, 0.05, 1.35, 2.45, { ...glazed, door: true, glass: DOOR, bar: DOOR, panes: true, bars: [1, 2] }); }
  for (const [x, z] of COLUMNS) { const g = ground(x, z) - 0.2, top = 3.28; p.cyl(0.24, 0.24, top - g, 14, TEAL, x, (top + g) / 2, z); }
  const { z0, z1, x: tip, folds } = CANOPY, step = (z1 - z0) / folds, UP = 0.26;
  const fold = (z, up) => { const [x] = front(E, z); return [[x - 0.3, 3.05 + up * 0.4, z], [tip, 3.95 + up, z]]; }, low = ([x, y, z]) => [x, y - 0.1, z];
  for (let i = 0; i < folds; i++) for (const [q, u0, u1] of [[0, 0, UP], [0.5, UP, 0]]) {
    const a = fold(z0 + (i + q) * step, u0), b = fold(z0 + (i + q + 0.5) * step, u1), s = u0 < u1 ? -1 : 1;
    f.quad(COPPER, a[0], a[1], b[1], b[0], [-0.2, 1, 0.5 * s]); f.quad(PLASTER, low(a[0]), low(a[1]), low(b[1]), low(b[0]), [0.2, -1, -0.5 * s]); f.quad(TEAL, a[1], b[1], low(b[1]), low(a[1]), [1, 0, 0]);
  }
  for (const [z, s] of [[z0, -1], [z1, 1]]) { const [a, b] = fold(z, 0); f.quad(TEAL, a, b, low(b), low(a), [0, 0, s]); }

  // The long window round the corner towards Bangatan: panes side by side along the curve.
  for (const e of E) { const [x, z] = at(e, e.len / 2); if (e.n[0] > 0.2 && z > 4.9 && z < 10.5) f.window(x, z, ...e.n, 1.05, e.len - 0.06, 1.75, { ...glazed, fw: 0.05, bars: [0, 0] }); }

  // Towards Karl Johansgatan: shops below a row of small windows. Each stands on the ground before it.
  const N = E[0];
  for (let i = 0; i < 8; i++) {
    const [x, z] = at(N, 2 + i * 3.4), g = ground(x, z - 1) + 0.1, door = i % 3 === 1;
    if (g + 2.5 < 3.2) f.window(x, z, 0, -1, door ? g : g + 0.5, door ? 1.1 : 2.5, door ? 2.3 : 1.8, { ...glazed, bars: [1, 0], ...(door && { door: true, glass: DOOR, bar: DOOR, panes: true, bars: [0, 1] }) });
    f.window(x, z, 0, -1, 3.45, 1.3, 0.75, { ...glazed, bars: [1, 0] });
  }
  // Towards Allmänna vägen: small windows, and near the front a door under a dark red awning.
  const s = E.at(-2);
  for (let i = 0; i < 6; i++) { const [x, z] = at(s, 6 + i * 3.4); if (ground(x, z + 1) + 0.6 < 3) f.window(x, z, 0, 1, 3, 1, 1, { ...glazed, bars: [1, 0] }); }
  const [x, z] = at(s, 2.2), g = ground(x, z + 1) + 0.1;
  f.window(x, z, 0, 1, g, 1.3, 2.3, { ...glazed, door: true, glass: DOOR, bar: DOOR, panes: true, bars: [1, 1] });
  f.quad(RED, [x - 1.5, g + 3.1, z], [x + 1.5, g + 3.1, z], [x + 1.5, g + 2.55, z + 1.1], [x - 1.5, g + 2.55, z + 1.1], [0, 1, 0.5]); f.quad(RED, [x - 1.5, g + 2.3, z + 1.1], [x + 1.5, g + 2.3, z + 1.1], [x + 1.5, g + 2.55, z + 1.1], [x - 1.5, g + 2.55, z + 1.1], [0, 0, 1]);
  // Grey annex at the west end.
  const annex = rect(-28.1, BACK + 0.1, -5.9, 0.2);
  f.walls(annex, -drop, 3.4, GREY); p.prism(annex, 3.3, 3.5, GREY, FELT); f.band(annex, 3.25, 3.6, 0.08, IRON);
}

/** A small round window in a pale ring, its middle at height `y`. */
function porthole(f, [x, z, nx, nz], y, r) {
  const P = (a, q, d) => [x + nz * Math.cos(a) * q + nx * d, y + Math.sin(a) * q, z - nx * Math.cos(a) * q + nz * d], N = [nx, 0, nz], n = 16;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n, b = (2 * Math.PI * (i + 1)) / n;
    f.tri(NIGHT, P(0, 0, 0.05), P(a, r, 0.05), P(b, r, 0.05), N); f.quad(PLASTER, P(a, r, 0.1), P(b, r, 0.1), P(b, r + 0.1, 0.1), P(a, r + 0.1, 0.1), N); f.quad(PLASTER, P(a, r + 0.1, 0.1), P(b, r + 0.1, 0.1), P(b, r + 0.1, 0), P(a, r + 0.1, 0), [nz * Math.cos(a), Math.sin(a), -nx * Math.cos(a)]);
  }
}

/** A wall of upright boards from y0 to y1, a thin shade line at every joint, with `holes` [distance, width, sill, height, options]. */
function boarded(f, e, y0, y1, shade, holes = []) {
  for (let t = 0.3; t < e.len; t += 0.3) {
    const hole = holes.find(([m, w]) => Math.abs(t - m) < w / 2 + 0.09);
    for (const [a, b] of hole ? [[y0, hole[2] - 0.08], [hole[2] + hole[3] + 0.08, y1]] : [[y0, y1]]) if (b > a) f.block(...at(e, t), ...e.n, 0.035, a, b, 0.02, shade);
  }
  for (const [m, w, y, h, o] of holes) f.window(...at(e, m), ...e.n, y, w, h, { fw: 0.07, out: 0.05, depth: 0.09, bars: [0, 0], lit: 1, ...o });
}

/** The yellow kiosk: a door in the middle of the end towards Karl Johansgatan (-z), a square window on each side of it, a thick dark roof edge out over it, benches along two walls. */
function yellow(p, f, drop, ground) {
  const YELLOW = paint('#e0b429', 0), SHADE = paint('#c39a20', 0), FOOT = paint('#8a3a30', 0), ring = rect(-2.5, 2.5, -3.7, 3.7), top = 2.72, dark = { frame: DARK, bar: DARK };
  const door = { ...dark, door: true, glass: DARK, panes: true, bars: [0, 1] }, holes = [[[2.5, 1, 0.02, 2.15, door], ...[0.9, 4.1].map((t) => [t, 1.15, 0.95, 1.2, dark])], [[1.8, 1.5, 0.95, 1.2, dark]]];
  f.walls(ring, -drop, 0.25, FOOT); f.walls(ring, 0.25, top, YELLOW); edges(ring).forEach((e, i) => boarded(f, e, 0.25, top, SHADE, holes[i]));
  const roof = rect(-2.8, 2.8, -4.7, 3.95); p.prism(roof, top, top + 0.36, DARK, FELT); f.quad(DARK, ...roof.map(([x, z]) => [x, top, z]), [0, -1, 0]);
  for (const [x, z, w, d] of [[-2.8, 0.8, 0.42, 4], [0, 4, 3.6, 0.42]]) { const g = ground(x, z); p.box(w, 0.07, d, DECK, x, g + 0.45, z); for (const q of [-0.42, 0.42]) p.box(0.1, 0.45, 0.1, IRON, x + (w > d ? q * w : 0), g + 0.2, z + (d > w ? q * d : 0)); }
}
/** The green kiosk: a closed box to the west and a glazed counter to the east, with a wooden deck and a rail before it. */
function green(p, f, drop, ground) {
  const GREEN = paint('#36513f', 0), SHADE = paint('#2a4132', 0), ring = [[-2.2, -2], [-2.2, -4.1], [3.7, -3.9], [3.5, 3.6], [-4.5, 3.4], [-4.4, -2]], top = 2.45, dark = { frame: SHADE, bar: SHADE };
  const holes = { 1: [0.85, 2.25, 3.65, 5.05].map((t) => [t, 1.2, 0.95, 1.15, dark]), 2: [[1.2, 1.4, 0.95, 1.15, dark]], 5: [[1.1, 0.9, 0.02, 2.05, { ...dark, door: true, glass: SHADE, bars: [0, 1] }]] };
  f.walls(ring, -drop, top, GREEN); edges(ring).forEach((e, i) => boarded(f, e, 0, top, SHADE, holes[i]));
  const roof = p.grow(ring, 0.3); p.prism(roof, top, top + 0.28, DARK, FELT); f.quad(DARK, ...roof.slice(1, 5).map(([x, z]) => [x, top, z]), [0, -1, 0]);
  const g = Math.max(ground(-2, -5.6), ground(3.6, -5.6), ground(0.7, -4.2)) + 0.08;
  p.box(6.2, 0.7, 1.7, DECK, 0.7, g - 0.35, -4.85); rail(p, [[-2.3, -4.2], [-2.3, -5.6], [1.6, -5.6]], g);
}

const heading = 28.3;
export default [
  { name: 'Kaparen', at: [-2010, 966], origin: [-2010, 966], heading, door: [13.4, -3.6], build: cinema, solids: COLUMNS.map(([x, z]) => rect(x - 0.24, x + 0.24, z - 0.24, z + 0.24)) },
  { name: 'Gula kiosken', at: [-1987, 942.1], origin: [-1987, 942.1], heading, door: [0, -4], build: yellow },
  { name: 'Gröna kiosken', at: [-1977.1, 937.4], origin: [-1977.1, 937.4], heading, door: [0.7, -4.4], build: green, solids: [rect(-2.4, 3.8, -5.7, -4)] },
];
