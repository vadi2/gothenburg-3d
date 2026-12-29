// The two car parks in storeys by the railway in Krokslätt: three levels on Almedalsvägen and six by Grafiska vägen, open on all sides, with the cars on the roof where they stood on the
// city's aerial photo of 2025. Outlines and heights off its base map, levels and the lane through the second from OpenStreetMap; what the fronts look like is a guess: docs/reference/krokslatt-car-parks.md.
// Own frame: the outline's north-eastern corner, z south along the railway, x towards it, y = 0 at the ground outside the way in.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import * as PLACE from '../../landmarks/krokslatt-car-parks.js';
import { at, edges } from './facade.js';
import { car } from './kville-car-park.js';
import { onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const PALE = paint('#b9b6ad', 'step'), FOOT = paint('#8f8c85', 'step'), POST = paint('#a3a097', 'step'), COPING = flat('#c9c9c4'), STEEL = flat('#9da3a3'), WHITE = flat('#dcdad2');
const CEIL = flat('#b4b2aa'), VOID = flat('#292a29'), LAMP = paint('#e2dfd1', 'paneLit'), DOOR = flat('#5d686b'), HUT = flat('#5f6466'), INSIDE = flat('#6f6e69');
const { RIM, SLAB } = PLACE, IN = 5.4, BAY = 2.5; // m: how far in one sees, a parking bay

/** The cars behind front `i`, `L` long, on floor `k`: [m along it, seed]. On the ground none stand in the ways in, nor in the stretches `clear`, where a lane runs along the wall. */
function parked(L, i, k, { ways = [], clear = [] }) {
  const bays = Math.max(1, Math.round(L / 5)), step = L / bays, out = [];
  for (let j = 0; j < bays; j++) for (const o of [-1.2, 1.2]) {
    const m = (j + 0.5) * step, t = m + o, seed = i * 131 + j * 17 + k * 7 + o;
    if (m > IN && m < L - IN && hash01(seed) < 0.55 && !(k === 0 && [...ways, ...clear].some(([a, b]) => t > a - 1 && t < b + 1))) out.push([t, seed]);
  }
  return out;
}

const STOP = 0.95; // m from the face of a wall with `stops` to the back of the concrete step the wheels stop at: there bays outside would else reach through the wall (traffic/parked.js tests points 1.25 m apart)

/** What stops the bike on the ground floor: the low walls between the ways in with the step behind some of them, the cars and the posts. */
function solids(ring, fronts, posts, first) {
  const out = posts.map(([x, z]) => [[x - 0.25, z - 0.25], [x + 0.25, z - 0.25], [x + 0.25, z + 0.25], [x - 0.25, z + 0.25]]);
  edges(ring).forEach((e, i) => {
    const slab = (t0, t1, d0, d1) => out.push([at(e, t0, d0), at(e, t1, d0), at(e, t1, d1), at(e, t0, d1)]);
    let t0 = 0;
    for (const [a, b] of [...(fronts[i].ways ?? []), [e.len, e.len]]) { slab(t0, a, 0, fronts[i].stops ? -STOP : -0.4); t0 = b; }
    if (e.len >= 4) for (const [t] of parked(e.len, first + i, 0, fronts[i])) slab(t - 0.9, t + 0.9, -0.7, -5.1);
  });
  return out;
}

/** One front: a low wall at the ground, a parapet for each floor and posts between, with parked cars behind the lowest ones.
 * `n` floors `s` m apart; `o`: its `ways` in, [from, to] along it, what is `clear` of cars, and if wheels stop at a step (`stops`); `shut`: from this height up it is closed; `rim(t)`: where its top edge is, if not level. */
function front(f, e, i, o, { n, s, foot, ground, shut = Infinity, rim = () => n * s + RIM }) {
  const { ways = [] } = o;
  const w = onWall(f, e, 0, 5301 + i), L = w.len, bays = Math.max(1, Math.round(L / 5)), step = L / bays, inside = [-e.n[0], 0, -e.n[1]];
  if (L < 4) { w.quad(PALE, 0, L, foot, rim(0)); return; }
  const isWay = (t) => ways.some(([a, b]) => t > a && t < b);
  const back = (a, b, y, d) => f.quad(FOOT, w.P(a, foot, d), w.P(b, foot, d), w.P(b, y, d), w.P(a, y, d), inside);
  const wheelStop = (a, b) => { // in pieces, as the ground slopes
    const m = Math.max(1, Math.round((b - a) / 3)), l = (b - a) / m;
    for (let j = 0; j < m; j++) { const u = a + j * l, [x, , z] = w.P(u + l / 2, 0, -STOP), y = ground(x, z) + 0.14; w.box(FOOT, u, u + l, foot, y, -STOP, -0.25); back(u, u + l, y, -STOP); }
  };
  let t0 = 0;
  for (const [a, b] of [...ways, [L, L]]) { w.box(FOOT, t0, a, foot, 0.7, -0.25, 0.02); back(t0, a, 0.7, -0.25); if (o.stops) wheelStop(t0, a); t0 = b; }
  for (let k = 1; k <= n; k++) {
    const y = k * s, top = k === n ? rim : () => y + RIM;
    if (y > shut) { f.quad(PALE, w.P(0, y - s + RIM, 0), w.P(L, y - s + RIM, 0), w.P(L, top(L), 0), w.P(0, top(0), 0), w.N); continue; }
    w.quad(PALE, 0, L, y - SLAB, y + RIM); w.ledge(PALE, 0, L, y - SLAB, -0.2, 0, DOWN); w.quad(INSIDE, 0, L, y - SLAB - 0.02, y - SLAB + 0.02, 0.012); // the joint under the floor
    if (k < n) w.ledge(PALE, 0, L, y + RIM, -0.2, 0);
  }
  for (const [d, hex, dir] of [[-0.2, PALE, inside], [0.03, COPING, w.N]]) f.quad(hex, w.P(0, rim(0) - (d < 0 ? RIM : 0.09), d), w.P(L, rim(L) - (d < 0 ? RIM : 0.09), d), w.P(L, rim(L), d), w.P(0, rim(0), d), dir);
  f.quad(COPING, w.P(0, rim(0), -0.24), w.P(L, rim(L), -0.24), w.P(L, rim(L), 0.03), w.P(0, rim(0), 0.03), UP);
  for (let j = 0; j <= bays; j++) if (!isWay(j * step)) w.box(POST, Math.max(0, j * step - 0.17), Math.min(L, j * step + 0.17), foot, Math.min(n * s, shut) - SLAB, -0.4, -0.04);
  for (let j = 0; j < bays; j++) for (let k = 0; k < n && (k + 1) * s <= shut; k++) {
    const m = (j + 0.5) * step, y = k * s;
    w.quad(LAMP, m - 0.6, m + 0.6, y + s - SLAB - 0.12, y + s - SLAB - 0.06, -3);
  }
  for (let k = 0; k < Math.min(n, 3) && (k + 1) * s <= shut; k++) for (const [t, seed] of parked(L, i, k, o)) car(f, (u, h, v) => w.P(t + u, k * s + 0.03 + h, -2.9 - v), seed); // higher up nobody looks over the parapet
}

/** Floor of concrete over x0..x1, z0..z1, with its underside. */
function floor(p, f, hex, x0, x1, z0, z1, y) {
  p.box(x1 - x0, 0.03, z1 - z0, hex, (x0 + x1) / 2, y - 0.015, (z0 + z1) / 2);
  f.quad(CEIL, [x0, y - SLAB, z0], [x1, y - SLAB, z0], [x1, y - SLAB, z1], [x0, y - SLAB, z1], DOWN);
}

/** Lamps under the ceiling at `y`, in rows along z. */
export function lamps(f, y, xs, z0, z1) {
  for (const x of xs) for (let z = z0; z < z1; z += 6) f.quad(LAMP, [x - 0.08, y - 0.03, z - 0.7], [x + 0.08, y - 0.03, z - 0.7], [x + 0.08, y - 0.03, z + 0.7], [x - 0.08, y - 0.03, z + 0.7], DOWN);
}

/** Bays on the roof along z, driven into along x: `x` their middle, `cars` where one stands. */
export function row(f, y, x, z0, z1, cars) {
  for (let z = z0; z < z1 + 0.1; z += BAY) f.fine.quad(WHITE, [x - 2.45, y + 0.015, z - 0.05], [x + 2.45, y + 0.015, z - 0.05], [x + 2.45, y + 0.015, z + 0.05], [x - 2.45, y + 0.015, z + 0.05], UP);
  cars.forEach((z) => { const seed = x * 3.1 + z * 7.7, way = hash01(seed) < 0.6 ? 1 : -1; car(f, (u, h, v) => [x + v * way, y + 0.02 + h, z + u], seed); });
}

/** Ramp down the strip x0..x1 from the roof at z0 to the floor below at z1, with a wall beside the roof. */
function ramp(p, f, hex, x0, x1, z0, z1, y, s) {
  f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y - s, z1], [x0, y - s, z1], UP);
  f.quad(CEIL, [x0, y - SLAB, z0], [x1, y - SLAB, z0], [x1, y - s - SLAB, z1], [x0, y - s - SLAB, z1], DOWN);
  f.quad(INSIDE, [x1, y, z0], [x1, y - s, z1], [x1, y, z1], [x1, y, z1], [-1, 0, 0]);
}

/** Railing or wall along the ramp, x fixed. */
export function rail(p, x, z0, z1, y, hex) { p.box(0.2, 0.95, z1 - z0, hex, x, y + 0.475, (z0 + z1) / 2); p.box(0.26, 0.07, z1 - z0, COPING, x, y + 0.98, (z0 + z1) / 2); }

export const lamp = (p, x, y, z) => { p.cyl(0.05, 0.07, 5, 8, STEEL, x, y + 2.5, z); p.box(0.9, 0.09, 0.25, HUT, x + 0.35, y + 5, z); };
const footOf = (p, ring) => Math.min(0, ...ring.map((v) => p.ground(...v))) - 0.6;

// Almedalsvägen: the strip along the west side is the ramp from the roof, so the wall there sinks a storey towards the south.
const A = PLACE.A.ring, SA = PLACE.A.storey, ROOF_A = 2 * SA, SAND = flat('#8d8679');
const LOW = ROOF_A - SA + RIM, sink = (z) => ROOF_A + RIM - SA * Math.min(1, Math.max(0, (z - 6) / 42)); // the top of the wall beside the ramp
// The ways in are where the lanes of OpenStreetMap meet the walls; one more runs along the inside of the northern wall and round its corners. In the order of the ring; the western side is measured from the south.
const FRONTS_A = [{ ways: [[22, 28.5], [40, 46.5]], clear: [[0, 13]] }, { stops: true }, {}, {}, { ways: [[2.5, 8.5], [23.5, 36.5]], clear: [[33, 53]] }, { clear: [[0, 40.5]] }], POSTS_A = [6, 11, 34, 39, 52].map((z) => [-15.6, z]);
function almedal(p, f) {
  const foot = footOf(p, A), sides = edges(A), o = { n: 2, s: SA, foot, ground: p.ground };
  FRONTS_A.forEach((side, i) => front(f, sides[i], i, side, i === 3 || i === 4 ? { ...o, n: 1 } : o));
  // West, over the one open storey: the wall beside the ramp
  const cut = [0, 6, 48, 53];
  for (let k = 1; k < cut.length; k++) {
    const a = cut[k - 1], b = cut[k], q = (x, n) => f.quad(PALE, [x, LOW - 0.1, a], [x, LOW - 0.1, b], [x, sink(b), b], [x, sink(a), a], n);
    q(-40.5, [-1, 0, 0]); q(-40.26, [1, 0, 0]); f.quad(COPING, [-40.54, sink(a) + 0.01, a], [-40.54, sink(b) + 0.01, b], [-40.24, sink(b) + 0.01, b], [-40.24, sink(a) + 0.01, a], UP);
  }
  p.prism([[-IN, IN], [-IN, 50], [-32.7, 50], [-32.7, IN]], SA - 0.1, ROOF_A - 0.1, VOID, VOID); // the ground floor is open from side to side: lanes cross it
  for (const [x, z] of POSTS_A) p.box(0.4, SA - SLAB, 0.4, POST, x, (SA - SLAB) / 2, z);
  floor(p, f, SAND, -40.4, -0.1, 0.1, 53, SA); floor(p, f, SAND, -32.95, -0.1, 53, 55.4, SA);
  floor(p, f, SAND, -32.95, -0.1, 0.1, 55.4, ROOF_A); floor(p, f, SAND, -40.4, -32.95, 0.1, 6, ROOF_A);
  lamps(f, SA - SLAB, [-9, -22, -33], 8, 50);
  ramp(p, f, SAND, -40.4, -32.95, 6, 48, ROOF_A, SA);
  rail(p, -32.85, 6, 55.4, ROOF_A, PALE);
  row(f, ROOF_A, -30, 7, 52, [9.5, 12.8, 17.3, 22.2, 24.9, 27.6, 30.2, 37, 39.8, 42.4, 48.2, 51.4]);
  row(f, ROOF_A, -18.2, 4.3, 49.3, [5.3, 7.9, 10.5, 18, 20.6, 24.7, 28.1, 30.7, 34.6, 37.3, 43.3, 45.9, 48.4]);
  row(f, ROOF_A, -13, 4.3, 49.3, [13.4, 20.3, 25, 30.4, 33, 37.6, 40.3, 43, 45.6, 48.3]);
  row(f, ROOF_A, -2.6, 1.5, 54, [2.8, 5.3, 10.1, 15.4, 18, 22.9, 27.8, 32.7, 37.6, 42.7, 45.4, 48, 50.6, 53.2]);
  lamp(p, -30, ROOF_A, 3); lamp(p, -14.5, ROOF_A, 2);
  for (const [x0, x1] of [[-17, -11.5], [-31, -25.5]]) p.box(x1 - x0, 0.12, 1.3, COPING, (x0 + x1) / 2, SA - 0.5, 56.1); // white canopies on the south wall
}

// Grafiska vägen: a narrow half in the north and a broad one in the south, whose western strip is the ramp from the roof. The lane goes through the ground floor from end to end.
const B = PLACE.B.ring, SB = PLACE.B.storey, ROOF_B = 5 * SB, GREY = flat('#66676a');
const FRONTS_B = [{}, { ways: [[8, 15]] }, { clear: [[0, 60]], stops: true }, {}, {}, { ways: [[3.2, 10.3]] }]; // the ramp down inside runs along the third
const POSTS_B = Array.from({ length: 13 }, (_, k) => 6 + k * 7.5).flatMap((z) => (z > 58 ? [[-5.2, z], [-17.4, z]] : [[-5.2, z]]));
function grafiska(p, f) {
  const foot = footOf(p, B), sides = edges(B), o = { n: 5, s: SB, foot, ground: p.ground }, closed = { ...o, shut: 4 * SB + 0.1 };
  FRONTS_B.forEach((side, i) => front(f, sides[i], 10 + i, side, i === 2 || i === 3 ? closed : o));
  for (const [x0, x1, z0, z1, top] of [[-12, -IN, IN, 101.2, ROOF_B], [-21.3, -12, 61.1, 101.2, ROOF_B - SB]]) p.prism([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], SB - 0.1, top - 0.1, VOID, VOID); // as above; the second stays under the ramp
  for (let k = 1; k <= 5; k++) { floor(p, f, GREY, -17.35, -0.1, 0.1, 106.55, k * SB); if (k < 5) floor(p, f, GREY, -26.6, -17.35, 55.8, 106.55, k * SB); }
  floor(p, f, GREY, -26.6, -17.35, 55.8, 61, ROOF_B);
  for (const [x, z] of POSTS_B) p.box(0.4, SB - SLAB, 0.4, POST, x, (SB - SLAB) / 2, z);
  lamps(f, SB - SLAB, [-8, -14], 8, 102); lamps(f, SB - SLAB, [-22], 62, 102);
  ramp(p, f, GREY, -26.6, -17.45, 61, 98, ROOF_B, SB);
  rail(p, -17.35, 61, 106.5, ROOF_B, PALE);
  row(f, ROOF_B, -14.7, 4, 46.5, [25.9, 31.1, 35.9, 41]);
  row(f, ROOF_B, -14.6, 63, 105.5, [64.4, 70.5]);
  row(f, ROOF_B, -2.7, 2, 104.5, [65.6]);
  for (const [z, way] of [[28, 1], [80, 1], [30, -1], [82, -1]]) { // arrows on the lanes
    const x = way > 0 ? -7.2 : -10, y = ROOF_B + 0.015, q = (hx, z0, z1) => f.fine.quad(WHITE, [x - hx, y, z0], [x + hx, y, z0], [x + hx, y, z1], [x - hx, y, z1], UP);
    q(0.08, z - 1.4, z + 1.4); f.fine.quad(WHITE, [x - 0.35, y, z + way * 0.9], [x + 0.35, y, z + way * 0.9], [x, y, z + way * 2.1], [x, y, z + way * 2.1], UP);
  }
  // The stair house, with its door to the south
  const hut = [[-17.4, 47.7], [-11.9, 47.7], [-11.9, 54.7], [-17.4, 54.7]], high = ROOF_B + 2.9;
  p.prism(hut, ROOF_B, high, PALE, HUT); f.band(hut, high - 0.1, high + 0.12, 0.08, COPING);
  f.quad(DOOR, [-15.2, ROOF_B, 54.73], [-14.2, ROOF_B, 54.73], [-14.2, ROOF_B + 2.1, 54.73], [-15.2, ROOF_B + 2.1, 54.73], [0, 0, 1]);
  p.box(0.7, 0.5, 0.7, STEEL, -13.6, high + 0.25, 49.6);
  const e = edges(B)[0], w = onWall(f, e, 0, 1); // the railing on the parapet towards the railway
  for (let t = 0.2; t < e.len; t += 2.1) rod(f.fine, w.P(t, ROOF_B + RIM, -0.1), w.P(t, ROOF_B + RIM + 0.35, -0.1), 0.02, STEEL);
  rod(f.fine, w.P(0, ROOF_B + RIM + 0.35, -0.1), w.P(e.len, ROOF_B + RIM + 0.35, -0.1), 0.03, STEEL);
}

const site = ({ origin, heading, door }) => ({ origin, heading, door, fine: true, open: true, unplanted: true }); // open: one can ride through the ground floor
export default [
  { name: 'Car park, Almedalsvägen', at: [2085, 2415], ...site(PLACE.A), solids: solids(A, FRONTS_A, POSTS_A, 0), build: almedal },
  { name: 'Car park, Grafiska vägen', at: [2200, 2660], ...site(PLACE.B), solids: solids(B, FRONTS_B, POSTS_B, 10), build: grafiska },
];
