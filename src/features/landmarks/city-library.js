// Stadsbiblioteket by Götaplatsen, 1967 (Lund & Valentin), wrapped in a new front in 2014 (Erséus): upright fins of pale yellow brick with
// glass between them, held by thin shelves and a wide edge of concrete, over a dark glass ground floor that stands further back.
// Read off two photos (the city from the south, the entrance) and the architects' elevation towards Avenyn, scaled to the outline on the
// map: where the shelves jump, the bays, the heights, balcony, stairs and doors. Guesses: the two sides towards the park, and the roof.
import { hash01 } from '../../core/geo.js';
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';
import { slidingDoors } from './glass-doors.js';
import { STROKES } from './maritime-museum.js';

const BRICK = paint('#c8b692', 'brick'), CONCRETE = paint('#aca593', 'ochre'), PALE = paint('#b9b19e', 0), PLINTH = paint('#a4977c', 'brick'), HOLE = paint('#6f6a5e', 0);
const FRAME = paint('#33363a', 0), SASH = paint('#8f938f', 0), RAIL = paint('#868b8b', 0), LETTER = paint('#eceeec', 0), FELT = paint('#6d706f', 0), PLANT = paint('#b9bcba', 0), SOFFIT = paint('#8d8779', 0);
const FLAGS = paint('#96928a', 'paving'), GLASS = paint('#35464a', 'pane'), HOME = paint('#3d4f51', 'paneRoom'), DEEP = paint('#262f31', 'pane'), DEEP_LIT = paint('#2c3638', 'paneRoom');

// The outline on the map. From the entrance end by the hotel: park side, the nook at the back, the street side, Avenyn.
const BODY = [[-24.4, -30.1], [14.4, -26.9], [14, -0.8], [24.4, 0.1], [24, 26.2], [20, 26.2], [19.85, 30], [-23.2, 29.7]];
const FLOOR = 1.32, SHELF = 4.35, LOW = 8.4, HIGH = 12.6, EAVE = 16.1, TOP = 17.1, DEEPNESS = 0.55, BAY = 1.08;
const DECK = [-30.6, -23, -30.1, -11.2]; // the landing in front of the doors, and the balcony above it

export default [{
  name: 'Stadsbiblioteket', at: [755, 1035], origin: [760.8, 1031.7], heading: 38.4, door: [-33.8, -17.6], build: library, fine: true,
  solids: [rect(...DECK)],
}];

// Where the shelf between the lower and the upper windows runs, per side of the outline: [from, to, height] in metres along the side.
const SHELVES = { 0: [[0, 24, LOW], [23.5, 99, HIGH]], 6: [[0, 25.2, LOW], [24.4, 33.6, HIGH], [32.8, 99, LOW]], 7: [[0, 22.6, LOW], [22, 99, HIGH]] };

function library(p, f, drop) {
  const fine = f.fine ?? f, glass = p.grow(BODY, -DEEPNESS), foot = p.grow(BODY, -1.6);
  f.walls(foot, -drop, FLOOR - 0.1, PLINTH);
  edges(foot).forEach((e, i) => ground(f, e, i));
  f.band(foot, SHELF - 0.05, SHELF, 1.55, SOFFIT); f.band(glass, SHELF, SHELF + 0.32, DEEPNESS + 0.12, CONCRETE);
  edges(glass).forEach((e, i) => {
    const runs = SHELVES[i] ?? [[0, 99, LOW]];
    runs.forEach(([t0, t1, y], k) => shelf(f, e, Math.max(0, t0), Math.min(e.len, t1), y, k));
    front(f, fine, e, (t) => runs.find(([a, b]) => t >= a && t <= b)[2], i);
  });
  f.band(glass, EAVE, TOP, DEEPNESS + 0.4, CONCRETE);
  for (const e of edges(p.grow(BODY, 0.405))) for (let t = 1.1; t < e.len - 0.5; t += 2.2) dot(fine, e, t, EAVE + 0.55); // the holes left by the formwork
  lid(f, p.grow(BODY, 0.1), [0, 5], TOP - 0.04, FELT);
  roof(p, f);
  entrance(p, f, fine, drop);
}

const along = (e, t, out = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * out, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * out];
const pane = (f, hex, e, t0, t1, y0, y1, out = 0) => { const a = along(e, t0, out), b = along(e, t1, out); f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [e.n[0], 0, e.n[1]]); };
const dot = (f, e, t, y) => pane(f, HOLE, e, t - 0.05, t + 0.05, y - 0.05, y + 0.05, 0.006);

function shelf(f, e, t0, t1, y, k) {
  const reach = DEEPNESS + 0.14 + 0.002 * k, a = t0 < 0.01 ? -reach : t0, b = t1 > e.len - 0.01 ? t1 + reach : t1, [x, z] = along(e, (a + b) / 2);
  f.block(x, z, ...e.n, b - a, y, y + 0.24, reach, CONCRETE);
}

/** One side above the ground floor: glass in every bay, a few closed with brick, and the fins in front. */
function front(f, fine, e, height, side) {
  const n = Math.round(e.len / BAY), step = e.len / n, rnd = (i, k) => hash01(side * 311 + i * 17 + k * 97);
  const zone = (i) => height(Math.min(e.len - 0.01, Math.max(0.01, i * step)));
  const fin = (t, y0, y1) => f.block(...along(e, t), ...e.n, 0.3, y0, y1, DEEPNESS, BRICK);
  let gone = false;
  for (let i = 0; i <= n; i++) {
    const t = i * step, y = zone(i), hall = side === 7 && i * step > e.len - 20;
    if (i < n) {
      const m = zone(i + 0.5), over = m + 0.24, two = m === LOW;
      pane(f, rnd(i >> 1, 1) < 0.75 ? HOME : GLASS, e, t, t + step, SHELF + 0.32, m);
      pane(f, rnd(i >> 2, 2) < 0.6 ? HOME : GLASS, e, t, t + step, over, EAVE);
      pane(f, PALE, e, t, t + step, EAVE - 0.62, EAVE, 0.03); // the plate over the windows
      if (two) pane(f, SASH, e, t, t + step, HIGH - 0.1, HIGH + 0.3, 0.03); else pane(f, SASH, e, t, t + step, LOW, LOW + 0.16, 0.03); // the floor behind the glass
      if (!hall && rnd(i, 3) < (two ? 0.06 : 0.2)) pane(f, BRICK, e, t + 0.1, t + step - 0.1, over, EAVE - 0.62, 0.05);
      pane(fine, FRAME, e, t + step / 2 - 0.02, t + step / 2 + 0.02, SHELF + 0.32, m, 0.02);
    }
    if (i === 0 || i === n) continue; // the corners are glass
    fin(t, y + 0.24, EAVE);
    const skip = !gone && rnd(i, 4) < 0.42; // below the shelf the fins stand further apart, and unevenly
    if (!skip) fin(t, SHELF + 0.32, y);
    gone = skip;
  }
}

/** The ground floor in the shade: dark glass between dark uprights, concrete at the corners. */
function ground(f, e, side) {
  const n = Math.round(e.len / 0.62), step = e.len / n;
  for (let i = 0; i < n; i += 2) pane(f, hash01(side * 53 + (i >> 2)) < 0.85 ? DEEP_LIT : DEEP, e, i * step, Math.min(n, i + 2) * step, FLOOR - 0.1, SHELF);
  for (let i = 1; i < n; i++) f.block(...along(e, i * step), ...e.n, 0.07, FLOOR - 0.1, SHELF, 0.16, FRAME);
  f.block(...along(e, e.len / 2), ...e.n, e.len, FLOOR - 0.22, FLOOR - 0.1, 0.2, CONCRETE);
  for (const t of [0.35, e.len - 0.35]) f.block(...along(e, t), ...e.n, 0.74, -2, SHELF, 0.03, CONCRETE);
}

function roof(p, f) {
  p.block(-12, 10, TOP - 0.1, TOP + 2, -6, 16, PLANT); p.block(-12.15, 10.15, TOP + 2, TOP + 2.14, -6.15, 16.15, FELT); // the plant room
  for (let i = 0; i < 12; i++) f.block(-12, -5 + i * 1.8, -1, 0, 0.9, TOP + 0.5, TOP + 1.6, 0.05, SASH);
  const r = rect(-16, -4, -21, -11); f.walls(r, TOP - 0.1, TOP + 0.7, PLANT); f.quad(GLASS, ...r.map(([x, z]) => [x, TOP + 0.7, z]), [0, 1, 0]);
}

// Letters beside those of the maritime museum, on the same grid four wide and six high.
const MORE = {
  D: [[0, 0, 0, 6], [0, 6, 2.5, 6], [2.5, 6, 4, 4.5], [4, 4.5, 4, 1.5], [4, 1.5, 2.5, 0], [2.5, 0, 0, 0]], B: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 3.6, 4.6], [3.6, 4.6, 3, 3.2], [3, 3.2, 0, 3.2], [3, 3.2, 4, 1.7], [4, 1.7, 3, 0], [3, 0, 0, 0]],
  I: [[0.4, 0, 0.4, 6]], L: [[0, 6, 0, 0], [0, 0, 3.6, 0]], O: [[1, 0, 3, 0], [3, 0, 4, 1.5], [4, 1.5, 4, 4.5], [4, 4.5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 4.5], [0, 4.5, 0, 1.5], [0, 1.5, 1, 0]],
  E: [[4, 6, 0, 6], [0, 6, 0, 0], [0, 0, 4, 0], [0, 3, 3, 3]], K: [[0, 0, 0, 6], [4, 6, 0, 2.4], [1.3, 3.6, 4, 0]],
};

/** Stairs and doors under a balcony, with the plain word "city library" on its edge. */
function entrance(p, f, fine, drop) {
  const [x0, x1, z0, z1] = DECK, S0 = -24.6, wide = z1 - S0, slab = SHELF + 0.36;
  p.block(x0, x1, -drop, FLOOR - 0.12, z0, z1, C.granite); p.block(x0 - 0.03, x1, FLOOR - 0.12, FLOOR, z0 - 0.03, z1 + 0.03, FLAGS);
  p.steps(x0, (S0 + z1) / 2, -1, 0, wide, FLOOR, 0.31);
  p.bare([x0 - 3, z0 - 0.4], [x1, z0 - 0.4], [x1, z1 + 0.4], [x0 - 3, z1 + 0.4]);
  p.block(x0, x1, SHELF - 0.06, slab, z0, z1, CONCRETE);
  for (const z of [-28.6, -21.8, -14.2]) p.cyl(0.32, 0.32, SHELF - FLOOR, 12, CONCRETE, x0 + 1.1, (SHELF + FLOOR) / 2, z);
  slidingDoors(f, p, -22.82, -15.6, -1, 0, { sets: 2, metal: FRAME, canopy: 0, out: 0.35, y: FLOOR + 0.02, base: FLOOR - 0.1 });
  const rail = (ax, az, bx, bz, y) => { // flat bars and a round handrail
    const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 0.16), dx = (bx - ax) / len, dz = (bz - az) / len;
    p.limb([ax, y + 1.05, az], [bx, y + 1.05, bz], 0.028, 0.028, RAIL, 5); p.limb([ax, y + 0.1, az], [bx, y + 0.1, bz], 0.018, 0.018, RAIL, 4);
    for (let i = 0; i <= n; i++) {
      const x = ax + (dx * len * i) / n, z = az + (dz * len * i) / n, w = i % 9 ? 0.011 : 0.028, q = (s) => [[x - dx * w, y, z - dz * w], [x + dx * w, y, z + dz * w], [x + dx * w, y + 1.04, z + dz * w], [x - dx * w, y + 1.04, z - dz * w], [dz * s, 0, -dx * s]];
      for (const s of [-1, 1]) fine.quad(RAIL, ...q(s));
    }
  };
  for (const y of [FLOOR, slab]) { rail(x0 + 0.1, z0 + 0.1, x1 - 1, z0 + 0.1, y); rail(x1 - (y > 2 ? 1 : 0), z1 - 0.1, x0 + 0.1, z1 - 0.1, y); }
  rail(x0 + 0.1, S0 - 0.1, x0 + 0.1, z0 + 0.1, FLOOR); rail(x0 + 0.1, z1 - 0.1, x0 + 0.1, z0 + 0.1, slab);
  const s = 0.1, X = x0 - 0.12;
  let z = z0 + 0.5;
  for (const l of 'STADSBIBLIOTEKET') {
    for (const [a, b, c, d] of MORE[l] ?? STROKES[l]) p.limb([X, slab - 0.16 + b * s, z + a * s], [X, slab - 0.16 + d * s, z + c * s], 0.055, 0.055, LETTER, 5);
    z += (l === 'I' ? 3.2 : 6.6) * s;
  }
  for (let i = 0; i < 5; i++) { // round tables and stools on the balcony
    const tx = x0 + 1.5 + (i % 2) * 1.7, tz = z0 + 2.6 + i * 3.4;
    p.cyl(0.36, 0.36, 0.03, 12, LETTER, tx, slab + 0.72, tz); p.cyl(0.03, 0.03, 0.7, 5, FRAME, tx, slab + 0.36, tz);
    for (const o of [-0.65, 0.65]) { p.box(0.4, 0.04, 0.4, FRAME, tx, slab + 0.45, tz + o); p.box(0.4, 0.4, 0.03, FRAME, tx, slab + 0.68, tz + o * 1.3); for (const q of [-0.17, 0.17]) p.box(0.03, 0.45, 0.36, FRAME, tx + q, slab + 0.22, tz + o); }
  }
}
