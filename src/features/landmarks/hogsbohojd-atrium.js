// The atrium houses of 1962 at the south edge of Högsbohöjd, 76 homes: 34 pairs in the shape of a T with an atrium on either side of the stem, and
// four pairs round one court. Plans, the heights along every roof edge and the porches are the city's survey (Baskarta), the dark sheet with its folds,
// the white edges and the flues the aerial photo of 2025. That the walls are white is read off a distant air photo; windows and doors are guesses.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { rect, wall } from './facade.js';

const SHEET = paint('#51595f', 'roofing'), WALL = paint('#dcd9d1', 'trim'), EDGE = paint('#dfe1e0', 0), FRAME = paint('#e4e2dc', 0), DOOR = paint('#5a4a3f', 'wood'), FLUE = paint('#24282b', 0), POST = paint('#4b4f52', 0), BOARDS = paint('#6b5f54', 'wood');
const TURN = 9.95; // degrees the rows are turned clockwise from east
const SLOPE = 0.133; // of the wings, down from the north wall; stems and cross wings end level with them, so they are a little steeper

// Every row from north to south: its north-west corner, and how high the north wall of each pair stands over the ground at the first porch.
const TEES = [
  [[-3267.8, 4016.4], [3.4, 3.5, 3.85, 4.25, 4.6]],
  [[-3237.6, 4021.6], [3.45, 3.45, 3.85, 4.2]],
  [[-3201.9, 4027.9], [3.6, 3.65, 4.05, 4.4, 4.8]],
  [[-3171.8, 4033.2], [3.4, 3.5, 3.9, 4.25, 4.7]],
  [[-3141.8, 4038.5], [3.45, 3.55, 3.95, 4.3, 4.7]],
  [[-3111.7, 4043.7], [3.7, 3.75, 4.15, 4.5, 4.9]],
  [[-3081.7, 4049], [3.8, 3.8, 4, 4.1, 4.05]],
];
// The survey has 3.4, 3.7, 4.1 and 4.4; the game's ground climbs up to 1 m higher along the east lane than the city's scan, and the doors there need their height.
const COURTS = [[-3049.1, 4056.7], [3.5, 3.9, 4.5, 4.6]];

const T = { pitch: 14.6, wide: 24.65, step: [3.85, 1.6], bar: 6.35, stem: 7.05, north: -1.2 }; // step: the ends of the north wall stand this wide and this far in front of its middle; bar: depth of the wings; stem: where the stem begins; north: the fence in front of the row
const U = { pitch: 16.7, wide: 27.1, bar: 4.7, wing: 5.5, north: -2.7 };

/** Point `a` metres along a row and `c` down it, in world metres. */
const inRow = ([x, z], a, c) => { const r = (TURN * Math.PI) / 180; return [x + a * Math.cos(r) - c * Math.sin(r), z + a * Math.sin(r) + c * Math.cos(r)]; };
/** One row; `into`: how far down its first pair the middle of the outline lies. A row of Ts is one outline on the map, the courts are four. */
function row(name, origin, tops, unit, build, into) {
  const [at, ...others] = tops.map((_, k) => inRow(origin, unit.wide / 2, k * unit.pitch + into)), lines = fences(unit, tops.length);
  return { name, at, also: unit === U ? others : undefined, origin, heading: -TURN, door: [-1, 3], trees: unit === T ? trees(tops.length, origin) : undefined,
    solids: lines.map(({ a, b }) => rect(Math.min(a[0], b[0]) - 0.06, Math.max(a[0], b[0]) + 0.06, Math.min(a[1], b[1]) - 0.06, Math.max(a[1], b[1]) + 0.06)),
    build(p, f, drop) { tops.forEach((top, k) => build(p, f, -drop - 0.5, k * unit.pitch, top, k === tops.length - 1)); for (const line of lines) planks(p, f, line); } };
}

/** The fences of a row, after the survey (which leaves four gardens in the rows 4 to 6 open in the south): they close the atriums towards the lanes, part the two gardens of a court, and one stands low in front of the first wall. */
const fences = (unit, many) => Array.from({ length: many }, (_, k) => {
  const z = k * unit.pitch, last = k === many - 1, mid = unit.wide / 2;
  if (unit === U) return [{ a: [mid, z + U.bar], b: [mid, z + U.pitch], h: 1.8 }];
  return [0.5, unit.wide - 0.5].flatMap((x) => [{ a: [x, z + T.bar], b: [x, z + (last ? 16.4 : T.pitch)], h: 1.8 }, ...(last ? [{ a: [x, z + 16.4], b: [x < mid ? T.stem : unit.wide - T.stem, z + 16.4], h: 1.8 }] : [])]);
}).flat().concat({ a: [0.2, unit.north], b: [unit.wide - 0.2, unit.north], h: 1 });

/** Small trees in less than half of the gardens beside a stem (which ones is a guess: the photo shows trees and shrubs in many). */
const trees = (many, [seed]) => Array.from({ length: 2 * many }, (_, i) => [i % 2 ? T.wide - 3.4 : 3.4, Math.floor(i / 2) * T.pitch + 12.4, 0.2 + 0.1 * hash01(seed + i * 7)]).filter((_, i) => hash01(seed * 3 + i * 31) < 0.35);

export default [
  ...TEES.map(([o, tops], i) => row(`Atrium houses, row ${i + 1}`, o, tops, T, tee, 10)),
  row('Atrium houses, courts', ...COURTS, U, court, 2.5),
];

const V = ([x, z], y) => [x, y, z];

/** A piece of roof over a convex ring, `y` its height at (x, z). */
const slab = (f, ring, y) => { for (let i = 2; i < ring.length; i++) f.tri(SHEET, ...[ring[0], ring[i - 1], ring[i]].map((v) => V(v, y(...v))), [0, 1, 0]); };

/** Wall from `a` to `b` facing `n` up to the roof, under a white board. */
function side(f, a, b, n, foot, y) {
  wall(f, { a, b, n }, foot, y, WALL);
  const o = ([x, z]) => [x + n[0] * 0.08, z + n[1] * 0.08];
  wall(f, { a: o(a), b: o(b), n }, (x, z) => y(x, z) - 0.2, (x, z) => y(x, z) + 0.05, EDGE);
  f.quad(EDGE, V(a, y(...a) + 0.05), V(b, y(...b) + 0.05), V(o(b), y(...b) + 0.05), V(o(a), y(...a) + 0.05), [0, 1, 0]);
}
/** The high north wall: it ends in a strip of white sheet that stands clear of both roofs. */
function crest(f, a, b, foot, top) {
  wall(f, { a, b, n: [0, -1] }, foot, top, WALL);
  const r = rect(a[0], b[0], a[1] - 0.06, a[1] + 0.2);
  f.walls(r, top - 0.12, top + 0.14, EDGE); f.quad(EDGE, ...r.map((v) => V(v, top + 0.14)), [0, 1, 0]);
}

/** Upright boards with a lath on top, seen from both sides; how high and what colour is a guess. */
function planks(p, f, { a, b, h }) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), many = Math.ceil(L / 2.5), n = [(b[1] - a[1]) / L, (a[0] - b[0]) / L], at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i < many; i++) {
    const [x, z] = at((i + 0.5) / many), y = p.ground(x, z);
    for (const s of [1, -1]) f.block(x, z, n[0] * s, n[1] * s, L / many - 0.04, y - 0.2, y + h, 0.03, BOARDS);
    f.quad(BOARDS, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const [px, pz] = at((i + 0.5 + u * 0.49) / many); return [px + n[0] * v * 0.05, y + h + 0.01, pz + n[1] * v * 0.05]; }), [0, 1, 0]);
  }
}

/** Front door on the lane under its small roof, and a narrow window high up. `s`: -1 on the west side, 1 on the east; `top`: of the wall. */
function entrance(p, f, x, z, s, top) {
  const y = p.ground(x + s, z + 2.7), roof = Math.min(y + 2.5, top - 0.12);
  f.window(x, z + 2.75, s, 0, y + 0.05, 0.95, 2.05, { glass: DOOR, frame: FRAME, fw: 0.08, bars: [0, 0], out: 0.03 });
  p.box(1.05, 0.14, 1.95, EDGE, x + s * 0.52, roof, z + 2.7);
  p.box(0.06, roof - y, 0.06, POST, x + s * 0.95, (y + roof) / 2, z + 1.85);
  glass(f, x, z + 5, s, 0, y + 1.6, 1.1, 0.5);
}
const glass = (f, x, z, nx, nz, y, w, h, bars = [1, 0]) => f.window(x, z, nx, nz, y, w, h, { frame: FRAME, fw: 0.07, out: 0.03, bars });

/** A pair of homes back to back: wings to both lanes, a stem between the atriums that runs up to the next pair. */
function tee(p, f, foot, z0, top, last) {
  const mid = T.wide / 2, [w, d] = T.step, half = mid - T.stem, end = last ? 16.5 : T.pitch + d;
  const wing = (x, z) => top - SLOPE * (z - z0), stem = (x, z) => top - SLOPE * (Math.abs(x - mid) / half) * T.bar;
  crest(f, [w, z0 + d], [T.wide - w, z0 + d], foot, top - 0.1);
  for (const s of [-1, 1]) {
    const P = (u, v) => [mid + s * (mid - u), z0 + v]; // u metres in from the lane
    crest(f, P(0, 0), P(w, 0), foot, top);
    wall(f, { a: P(w, 0), b: P(w, d), n: [-s, 0] }, foot, top + 0.1, WALL);
    slab(f, [P(0, 0), P(w, 0), P(w, T.bar), P(0, T.bar)], wing);
    const fold = mid - (half * d) / T.bar; // where the valley between wing and stem meets the north wall
    slab(f, [P(w, d), P(fold, d), P(T.stem, T.bar), P(w, T.bar)], wing);
    slab(f, [P(mid, d), P(fold, d), P(T.stem, T.bar), P(T.stem, end), P(mid, end)], stem);
    side(f, P(0, 0), P(0, T.bar), [s, 0], foot, wing);
    side(f, P(0, T.bar), P(T.stem, T.bar), [0, 1], foot, wing);
    side(f, P(T.stem, T.bar), P(T.stem, end), [s, 0], foot, stem);
    if (last) side(f, P(T.stem, end), P(mid, end), [0, 1], foot, stem);
    // Towards the atrium: a glass door from the living room and a window in the wing, three windows in the stem.
    const y = p.ground(...P(3.5, 9)) + 0.1;
    glass(f, ...P(2.3, T.bar), 0, 1, y, 2.6, 2.1, [2, 0]); glass(f, ...P(5.4, T.bar), 0, 1, y + 0.8, 1.4, 1.3);
    for (const v of [8.2, 11, 13.6]) glass(f, ...P(T.stem, v), s, 0, y + 0.8, 1.5, 1.3);
    entrance(p, f, P(0, 0)[0], z0, s, top - SLOPE * 3.7);
    const [cx, cz] = P(2.3, 1.1);
    f.chimney(cx, cz, top - 0.6, top + 0.55, 0.8, 0.8, FLUE);
  }
  for (const [x, z] of [[-0.3, 2.3], [0.3, 2.3], [0, 2.8]]) p.cyl(0.09, 0.09, 0.7, 6, FLUE, mid + x, top + 0.15, z0 + z);
}

/** A pair of homes round a court, closed in the south by the next pair, the last one open. */
function court(p, f, foot, z0, top, last) {
  const west = 0, east = U.wide, zc = z0 + U.bar, zs = z0 + U.pitch, y0 = (d) => top - SLOPE * d;
  crest(f, [west, z0], [east, z0], foot, top);
  slab(f, [[west, z0], [east, z0], [east - U.wing, zc], [U.wing, zc]], (x, z) => y0(((z - z0) / U.bar) * U.wing));
  side(f, [U.wing, zc], [east - U.wing, zc], [0, 1], foot, () => y0(U.wing));
  for (const s of [-1, 1]) {
    const out = s < 0 ? west : east, inn = out - s * U.wing, y = p.ground(out - s * 8, z0 + 10) + 0.1;
    slab(f, [[out, z0], [inn, zc], [inn, zs], [out, zs]], (x) => y0(Math.abs(x - out)));
    side(f, [out, z0], [out, zs], [s, 0], foot, () => top);
    side(f, [inn, zc], [inn, zs], [-s, 0], foot, () => y0(U.wing));
    if (last) side(f, [out, zs], [inn, zs], [0, 1], foot, (x) => y0(Math.abs(x - out)));
    for (const v of [6.6, 10, 13.6]) glass(f, inn, z0 + v, -s, 0, y + 0.8, 1.6, 1.3);
    glass(f, out - s * 8, zc, 0, 1, y, 2.6, 2.1, [2, 0]); glass(f, out - s * 11.5, zc, 0, 1, y + 0.8, 1.6, 1.3);
    entrance(p, f, out, z0 + 0.9, s, top);
    glass(f, out, z0 + 11, s, 0, p.ground(out + s, z0 + 11) + 1.6, 1.4, 0.5);
    f.chimney(out - s * 0.9, z0 + 3.6, top - 0.8, top + 0.45, 0.5, 0.5, FLUE);
  }
}
