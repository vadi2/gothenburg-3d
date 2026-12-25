// Älvsborgs kyrka in Hagen, built as Hagens kapell in 1917 and again in 1919 after a fire (Yngve Rasmussen), and its parish hall of the 1950s (T69).
// Church: long white plastered walls under a steep roof of tiles with two broad dormers a side, a low choir, brown boards on gables and tower, a spire of copper.
// Outlines and eaves: the city's survey. Ridge, dormers and tower: the city's aerial photos of 2019 to 2025, the heights off the shadows of 2025, within a metre or two.
// The hall's front towards the church is after a photo of the parish (looked at only). Windows of the church, and all sides nobody photographed, are a guess: docs/reference/hagen.md
import { paint } from '../../core/landmark-kit.js';
import { boarded, edges, posts, rect } from './facade.js';

const PLASTER = paint('#e9e6dc', 'ochre'), WOOD = paint('#5b4433', 0), SEAM = paint('#463325', 0), TILE = paint('#c8693c', 'tile'), COPPER = paint('#93bfae', 'copper'), STONE = paint('#8f8b83', 'rubble');
const WHITE = paint('#eeece6', 0), DOOR = paint('#4c3526', 'wood'), DARK = paint('#2b2a28', 0), RED = paint('#8a3329', 0), SHADE = paint('#6f281f', 0), SHEET = paint('#a23c2a', 0), SAND = paint('#a89c90', 0), GOLD = paint('#d8ab45', 'gold');
const PANE = { frame: WHITE, bar: WHITE, fw: 0.1, out: 0.04, depth: 0.14, lit: 0.5 };

export default [
  { name: 'Älvsborgs kyrka', at: [-4900, 3517], origin: [-4900, 3517], heading: 24.6, sea: 32, door: [-18, 0.45], fine: true, open: true,
    solids: [rect(-17, -12.8, -5.7, 6.7), rect(-12.8, 14.1, -6.65, 7.57), rect(14.1, 17.5, -5.65, 6.76), rect(-2, 3.05, -9.5, -6.65), [[6.02, -5.46], [3.18, -6.94], [8.78, -17.74], [11.62, -16.26]]], build: church },
  { name: 'Älvsborgs församlingshem', at: [-4908, 3484], origin: [-4901, 3482], heading: -1.7, sea: 31, door: [-8, 12], fine: true, build: hall },
];

// The church: x along the ridge to the east, z to the south, y = 0 at 32 m above the sea.
const AXIS = 0.45, EAVE = 3.8, STEEP = 1.3, LIP = 0.35;
const PARTS = [[-17, -12.8, 6.19], [-12.8, 14.1, 7.11], [14.1, 17.5, 6.2]]; // west end, nave and choir: x from and to, half the width; the ridge follows from the slope
const DORMERS = [[-8.7, -3.1], [3.3, 8.8]], FRONT = 6.3, FLAT = 0.72; // height of their eaves, and how steep their roofs are
const TOWER = [-14.9, 2.2], SHAFT = 20, TIP = 31.5; // its middle, half its width

function church(p, f, drop) {
  const foot = -drop - 2;
  PARTS.forEach((part, i) => nave(f, part, foot, i === 1));
  for (const s of [-1, 1]) for (const d of DORMERS) dormer(f, d, s);
  tower(p, f, foot);
  porch(p, f, foot);
  p.block(11.5, 12.4, 11.5, 14.1, 0.1, 0.9, PLASTER); p.block(11.42, 12.48, 14.1, 14.22, 0.02, 0.98, DARK);
  f.window(17.5, 5, 1, 0, 1.4, 1, 2.1, { frame: WHITE, glass: DOOR, bar: DOOR, bars: [0, 0], door: true, fw: 0.12, depth: 0.12, lit: 0 }); p.steps(17.5, 5, 1, 0, 1.5, 1.4, 1);
}

function nave(f, [x0, x1, half], foot, dormers) {
  const ring = rect(x0, x1, AXIS - half, AXIS + half), top = EAVE + half * STEEP, over = x0 === PARTS[0][0] ? 0.08 : 0.15, a = x0 - over, b = x1 + over, low = EAVE - LIP * STEEP + 0.1;
  f.walls(ring, foot, 0.5, STONE); f.walls(ring, 0.5, EAVE, PLASTER);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const e = x + s * (over + 0.02), near = over < 0.1 ? TOWER[1] : 0; // the boards of the west gable end at the tower
    f.tri(WOOD, [x, EAVE, AXIS - half], [x, EAVE, AXIS + half], [x, top, AXIS], [s, 0, 0]);
    for (let z = AXIS - half + 0.5; z < AXIS + half - 0.4; z += 0.32) f.block(x, z, s, 0, 0.04, EAVE, EAVE + (half - Math.abs(z - AXIS)) * STEEP - 0.1, 0.02, SEAM);
    for (const t of [-1, 1]) f.quad(WOOD, [e, low - 0.3, AXIS + t * (half + LIP)], [e, low + 0.05, AXIS + t * (half + LIP)], [e, top + 0.15 - near * STEEP, AXIS + t * near], [e, top - 0.25 - near * STEEP, AXIS + t * near], [s, 0, 0]);
  }
  for (const s of [-1, 1]) {
    const slope = (u0, u1, from) => { // from the ridge down to `from` m of the axis
      const y = EAVE + (half - from) * STEEP + 0.1, z = AXIS + s * from;
      f.quad(TILE, [u0, y, z], [u1, y, z], [u1, top + 0.1, AXIS], [u0, top + 0.1, AXIS], [0, 1, s]);
      if (from > half) { f.quad(WOOD, [u0, y - 0.12, z], [u1, y - 0.12, z], [u1, EAVE - 0.05, AXIS + s * half], [u0, EAVE - 0.05, AXIS + s * half], [0, -1, 0]); f.block((u0 + u1) / 2, z, 0, s, u1 - u0, y - 0.12, y + 0.02, 0.1, SHEET); }
    };
    let x = a;
    if (dormers) for (const [d0, d1] of DORMERS) { slope(x, d0, half + LIP); slope(d0, d1, half - (FRONT - EAVE) / (STEEP - FLAT)); x = d1; }
    slope(x, b, half + LIP);
  }
}

/** A piece of the wall that goes on up through the eaves, under a roof less steep, with one broad window. */
function dormer(f, [x0, x1], s) {
  const half = PARTS[1][2], z = AXIS + s * half, back = AXIS + s * (half - (FRONT - EAVE) / (STEEP - FLAT)), up = EAVE + ((FRONT - EAVE) / (STEEP - FLAT)) * STEEP, out = z + s * 0.4, low = FRONT - 0.4 * FLAT;
  f.quad(PLASTER, [x0, EAVE, z], [x1, EAVE, z], [x1, FRONT, z], [x0, FRONT, z], [0, 0, s]);
  for (const [x, t] of [[x0, -1], [x1, 1]]) {
    f.tri(WOOD, [x, EAVE, z], [x, FRONT, z], [x, up, back], [t, 0, 0]);
    f.quad(WOOD, [x + t * 0.14, low - 0.2, out], [x + t * 0.14, low + 0.12, out], [x + t * 0.14, up + 0.12, back], [x + t * 0.14, up - 0.2, back], [t, 0, 0]);
  }
  f.quad(TILE, [x0 - 0.15, low + 0.1, out], [x1 + 0.15, low + 0.1, out], [x1 + 0.15, up + 0.1, back], [x0 - 0.15, up + 0.1, back], [0, 1, s]);
  f.quad(WOOD, [x0 - 0.15, low, out], [x1 + 0.15, low, out], [x1 + 0.15, FRONT - 0.02, z], [x0 - 0.15, FRONT - 0.02, z], [0, -1, 0]);
  f.block((x0 + x1) / 2, out, 0, s, x1 - x0 + 0.3, low - 0.02, low + 0.12, 0.1, SHEET);
  for (const u of [-1, 1]) f.window((x0 + x1) / 2 + u * 1.1, z, 0, s, 2.7, 1.7, 2.9, { ...PANE, bars: [3, 4], thick: 0.02 });
}

function tower(p, f, foot) {
  const [x, r] = TOWER, z = AXIS, ring = rect(x - r, x + r, z - r, z + r), from = 4.2;
  f.walls(ring, foot, 0.5, STONE); f.walls(ring, 0.5, from, PLASTER); f.walls(ring, from, SHAFT, WOOD); f.band(ring, from - 0.1, from + 0.12, 0.08, WOOD); f.band(ring, SHAFT - 0.35, SHAFT, 0.18, WOOD);
  const louvre = { frame: SEAM, glass: DARK, bar: WOOD, bars: [0, 7], fw: 0.1, depth: 0.15, lit: 0 };
  for (const e of edges(ring)) {
    const mid = e.len / 2, m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], holes = [-0.8, 0.8].map((u) => [mid + u, 1.1, 16.4, 2, {}]);
    for (const u of [-0.8, 0.8]) f.window(m[0] + e.n[1] * u, m[1] - e.n[0] * u, ...e.n, 16.4, 1.1, 2, louvre);
    boarded(f, e, from + 0.12, SHAFT - 0.35, SEAM, holes);
    posts(f, e, from, SHAFT - 0.35, e.len - 0.24, 0.24, 0.05, WOOD);
  }
  // The spire: broad eaves that sweep up into a thin needle with eight sides
  const rings = [[2.8, SHAFT - 0.1], [1.95, SHAFT + 1.3], [1.3, SHAFT + 2.7]].map(([w, y]) => [rect(x - w, x + w, z - w, z + w), y]);
  for (let i = 0; i < 2; i++) f.slope(rings[i][0], rings[i + 1][0], rings[i][1], rings[i + 1][1], COPPER);
  f.quad(COPPER, ...rings[2][0].map(([u, v]) => [u, rings[2][1], v]), [0, 1, 0]); // round the foot of the needle
  f.band(rings[0][0], SHAFT - 0.22, SHAFT - 0.1, 0.02, COPPER);
  f.quad(WOOD, ...rings[0][0].map(([u, v]) => [u, SHAFT - 0.2, v]), [0, -1, 0]);
  p.cyl(0.95, 1.42, 1, 8, COPPER, x, SHAFT + 3, z); p.cyl(0.05, 0.95, TIP - SHAFT - 3.5, 8, COPPER, x, (TIP + SHAFT + 3.5) / 2, z);
  p.ball(0.17, GOLD, x, TIP + 0.1, z); p.limb([x, TIP, z], [x, TIP + 1.3, z], 0.035, 0.03, GOLD, 6); p.limb([x, TIP + 0.85, z - 0.32], [x, TIP + 0.85, z + 0.32], 0.03, 0.03, GOLD, 6);
  const sill = Math.max(0.55, p.ground(x - r - 1, z) + 0.2);
  f.window(x - r, z, -1, 0, sill, 1.7, 2.6, { frame: WOOD, glass: DOOR, bar: SEAM, bars: [1, 0], door: true, arch: 0.5, fw: 0.16, depth: 0.2, lit: 0 }); p.steps(x - r, z, -1, 0, 2.4, sill, 1.2);
}

/** The door on the north side, and the passage of the 1980s from there to the parish hall. */
function porch(p, f, foot) {
  gabled(f, [0.53, -9.5], [0.53, -5], 2.51, foot, 2.9, 1.1, PLASTER, WOOD);
  f.window(-0.7, -9.5, 0, -1, 0.35, 1.3, 2.2, { frame: WOOD, glass: DOOR, bar: SEAM, bars: [1, 0], door: true, fw: 0.12, depth: 0.12, lit: 0 }); p.steps(-0.7, -9.5, 0, -1, 1.6, 0.35, 0.8);
  gabled(f, [4.6, -6.2], [10.2, -17], 1.6, foot, 1.9, 0.8, RED, RED);
}

/** A house with a roof of tiles whose ridge runs from A to B: half as wide as `half`, walls `wall` up to `eave`, and `gable` above it. */
function gabled(f, A, B, half, foot, eave, steep, wall, gable) {
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], at = (q, s, y) => [A[0] + u[0] * q - u[1] * s, y, A[1] + u[1] * q + u[0] * s], top = eave + half * steep, lip = half + 0.3, low = eave - 0.3 * steep;
  for (const s of [-1, 1]) {
    const n = [-u[1] * s, 0, u[0] * s];
    f.quad(wall, at(0, s * half, foot), at(len, s * half, foot), at(len, s * half, eave), at(0, s * half, eave), n);
    f.quad(TILE, at(-0.3, s * lip, low + 0.1), at(len + 0.3, s * lip, low + 0.1), at(len + 0.3, 0, top + 0.1), at(-0.3, 0, top + 0.1), [n[0], 1, n[2]]);
    f.quad(WHITE, at(-0.3, s * lip, low - 0.05), at(len + 0.3, s * lip, low - 0.05), at(len + 0.3, 0, top - 0.05), at(-0.3, 0, top - 0.05), [-n[0], -1, -n[2]]);
    const g = at(len / 2, s * lip, 0); f.block(g[0], g[2], n[0], n[2], len + 0.6, low - 0.06, low + 0.1, 0.1, WHITE);
  }
  for (const [q, t] of [[0, -1], [len, 1]]) {
    const n = [u[0] * t, 0, u[1] * t], e = q + t * 0.32;
    f.quad(wall, at(q, -half, foot), at(q, half, foot), at(q, half, eave), at(q, -half, eave), n);
    f.tri(gable, at(q, -half, eave), at(q, half, eave), at(q, 0, top), n);
    for (const s of [-1, 1]) f.quad(WHITE, at(e, s * lip, low - 0.18), at(e, s * lip, low + 0.13), at(e, 0, top + 0.13), at(e, 0, top - 0.18), n);
  }
}

// The parish hall: two wings with one roof that turns a corner. x to the east, z to the south, y = 0 at 31 m above the sea; the ridge from the north-western end over the corner to the eastern.
const RIDGE = [[-17.42, -14.63], [0.88, 12.6], [22.87, 12.6]], HALF = 5.7, HALL_EAVE = 3.4, HALL_STEEP = 0.6, HALL_TOP = HALL_EAVE + HALF * HALL_STEEP;
const GLASS = paint('#36454e', 'paneRoom');

/** The line beside the ridge, `d` m to its right (towards the church and the forecourt; negative: to the garden), past both ends by `more`. */
function beside(d, more = 0) {
  const [A, C, B] = RIDGE, unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, u = unit(A, C), v = unit(C, B);
  const k = d / (1 + u[0] * v[0] + u[1] * v[1]); // to the point where both lines meet
  return [[A[0] - u[1] * d - u[0] * more, A[1] + u[0] * d - u[1] * more], [C[0] - (u[1] + v[1]) * k, C[1] + (u[0] + v[0]) * k], [B[0] - v[1] * d + v[0] * more, B[1] + v[0] * d + v[1] * more]];
}

function hall(p, f, drop) {
  const foot = -drop - 2, right = beside(HALF), left = beside(-HALF), ring = [...left, ...right.reverse()], walls = edges(ring); // [garden west, garden east, east end, south, forecourt, north-western end]
  f.walls(ring, foot, 0.35, STONE); f.walls(ring, 0.35, HALL_EAVE, PLASTER);
  const lip = 0.5, low = HALL_EAVE - lip * HALL_STEEP, ridge = beside(0, 0.35);
  for (const s of [-1, 1]) {
    const eave = beside(s * (HALF + lip), 0.35);
    for (const i of [0, 1]) {
      const [a, b, c, d] = [eave[i], eave[i + 1], ridge[i + 1], ridge[i]], n = [a[0] - d[0], a[1] - d[1]], l = Math.hypot(...n) || 1, P = (q, y) => [q[0], y, q[1]];
      f.quad(TILE, P(a, low + 0.12), P(b, low + 0.12), P(c, HALL_TOP + 0.12), P(d, HALL_TOP + 0.12), [0, 1, 0]);
      f.quad(WHITE, P(a, low - 0.05), P(b, low - 0.05), P(c, HALL_TOP - 0.05), P(d, HALL_TOP - 0.05), [0, -1, 0]);
      f.quad(WHITE, P(a, low - 0.12), P(b, low - 0.12), P(b, low + 0.12), P(a, low + 0.12), [n[0] / l, 0, n[1] / l]);
    }
    for (const [i, w] of [[0, walls[5]], [2, walls[2]]]) f.quad(WHITE, [eave[i][0], low - 0.2, eave[i][1]], [eave[i][0], low + 0.14, eave[i][1]], [ridge[i][0], HALL_TOP + 0.14, ridge[i][1]], [ridge[i][0], HALL_TOP - 0.2, ridge[i][1]], [w.n[0], 0, w.n[1]]);
  }
  for (const [i, e] of [[0, walls[5]], [2, walls[2]]]) f.tri(PLASTER, [e.a[0], HALL_EAVE, e.a[1]], [e.b[0], HALL_EAVE, e.b[1]], [RIDGE[i][0], HALL_TOP, RIDGE[i][1]], [e.n[0], 0, e.n[1]]);
  const spot = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
  const red = (e, t, w, y1) => f.block(...spot(e, t), ...e.n, w, 0.35, y1, 0.05, RED), seams = (e, t, w, y1) => { for (let u = -w / 2 + 0.15; u < w / 2; u += 0.22) f.block(...spot(e, t + u, 0.05), ...e.n, 0.04, 0.35, y1, 0.012, SHADE); };
  const pane = (e, t, w, y, h, o) => f.window(...spot(e, t), ...e.n, y, w, h, { ...PANE, ...o });
  /** A pointed window: glass up to the tip of a small gable that stands out of the roof, over red boards. */
  const pointed = (e, t, w = 2.6) => {
    const n = [e.n[0], 0, e.n[1]], tip = HALL_EAVE + 1.05, at = (u, y, d) => { const q = spot(e, t + u, d); return [q[0], y, q[1]]; }, foot0 = HALL_EAVE - 0.75, h = w / 2, back = -(tip - HALL_EAVE) / HALL_STEEP;
    red(e, t, w, 1.3); seams(e, t, w, 1.3); f.block(...spot(e, t), ...e.n, w, 1.3, 1.42, 0.09, WHITE);
    f.quad(GLASS, at(-h + 0.1, 1.42, 0.06), at(h - 0.1, 1.42, 0.06), at(h - 0.1, foot0, 0.06), at(-h + 0.1, foot0, 0.06), n);
    f.tri(GLASS, at(-h, foot0, lip + 0.04), at(h, foot0, lip + 0.04), at(0, tip - 0.1, lip + 0.04), n);
    f.block(...spot(e, t, lip + 0.04), ...e.n, 0.09, foot0, tip - 0.2, 0.04, WHITE); f.block(...spot(e, t, 0.06), ...e.n, 0.09, 1.42, foot0, 0.04, WHITE); f.block(...spot(e, t), ...e.n, w, foot0 - 0.1, foot0 + 0.06, lip + 0.1, WHITE);
    for (const s of [-1, 1]) {
      f.quad(WHITE, at(s * (h + 0.12), foot0 - 0.05, lip + 0.12), at(s * (h - 0.16), foot0 - 0.05, lip + 0.12), at(0, tip - 0.2, lip + 0.12), at(0, tip + 0.12, lip + 0.12), n);
      f.quad(TILE, at(s * (h + 0.12), foot0, lip + 0.14), at(0, tip + 0.1, lip + 0.14), at(0, tip + 0.1, back), at(s * (h + 0.12), foot0, 0), [0, 1, 0]);
    }
  };
  const [gardenWest, gardenEast, east, south, court, northWest] = walls;
  // The forecourt, from the corner by the church to the north-west: pointed windows, the door, a glazed front over red boards with awnings.
  for (const t of [2, 4.75]) pointed(court, t);
  pane(court, 8, 1, 1.1, 1.3, { bars: [0, 0] });
  pane(court, 10.2, 1.1, 0.35, 2.2, { glass: DOOR, bar: DOOR, bars: [0, 0], door: true, lit: 0 }); p.steps(...spot(court, 10.2), ...court.n, 1.6, 0.35, 1.4);
  for (let t = 12.8; t < 25; t += 2.6) {
    red(court, t, 2.3, 1.25); seams(court, t, 2.3, 1.25); pane(court, t, 2.1, 1.35, 1.25, { bars: [2, 0] });
    const [q, r] = [spot(court, t, 0.08), spot(court, t, 0.75)], c = court.n, P = (o, s, y) => [o[0] + c[1] * s, y, o[1] - c[0] * s];
    f.quad(SAND, P(q, -1.15, 2.75), P(q, 1.15, 2.75), P(r, 1.15, 2.3), P(r, -1.15, 2.3), [c[0], 1, c[1]]); f.quad(SAND, P(q, -1.15, 2.73), P(q, 1.15, 2.73), P(r, 1.15, 2.28), P(r, -1.15, 2.28), [-c[0], -1, -c[1]]);
  }
  for (const t of [4.2, 7.5]) pointed(south, t);
  f.row({ ...south, a: spot(south, 9.5), len: 9 , b: spot(south, 18.5) }, 3, 1.1, 1.5, 1.3, { ...PANE, bars: [1, 0] });
  for (const t of [7, 10.4, 13.8]) pointed(gardenEast, t, 2.2);
  f.row(gardenWest, 8, 1.1, 1.4, 1.3, { ...PANE, bars: [1, 0], margin: 1.5 });
  for (const e of [east, northWest]) { f.row(e, 3, 1.1, 1.3, 1.3, { ...PANE, bars: [1, 0], margin: 1.2 }); pane(e, e.len / 2, 1.1, 4.1, 1, { bars: [1, 0] }); }
  p.block(-5.1, -3.6, HALL_TOP - 1.4, HALL_TOP + 1, 4.5, 5.9, SHEET); p.block(-5.2, -3.5, HALL_TOP + 1, HALL_TOP + 1.12, 4.4, 6, SHADE); // the air comes out here
}
