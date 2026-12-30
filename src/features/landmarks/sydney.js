// Brf Sydney of 2026 between Första Långgatan and Masthamnsgatan: 127 homes in four houses round a yard one floor up, with a food shop below (architects Kanozi).
// All we know of it, and how: docs/reference/forsta-langgatan-2026.md. Seen in a photo of autumn 2026 from the west: the brown and the pale brick, the dark ribbed ground floor,
// pillars under the corner, 9 floors on the street and 7 to 8 to the west, balconies let into the brown wall in pairs and hanging outside at the corner, black window frames, the gate for deliveries.
// From the city's aerial photo of 2025, half built: the outlines, good to about 3 m, and the top floor of the north house set back. Only from the builder's pictures: planted roofs, solar panels.
// Guesses: 6 floors of the east house, how many windows and balconies a wall has, the sides to the yard, what grows there.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { front, spread } from './haga-corners.js';
import { inner } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const O = [-1131.6, 804.1], TURN = Math.atan(0.1877), COS = Math.cos(TURN), SIN = Math.sin(TURN); // x along the street from its west corner, z towards the street
const local = (list) => list.map(([x, z]) => { const e = x - O[0], s = z - O[1]; return [e * COS - s * SIN, e * SIN + s * COS]; });
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
// Every plan runs with the house on its left, from the north-west corner down the western wall: walls 0 west, 1 south, 2 east, 3 north. As in pipeline/missing_houses.json.
const LONG = 64.5, DEEP = 15;
const WEST = local([[-1139.5, 759.5], [-1134.1, 789.3], [-1120.4, 786.7], [-1126, 757]]);
const NORTH = local([[-1124.5, 747.5], [-1123, 765], [-1092.5, 763], [-1094, 745]]);
const EAST = local([[-1089.5, 753], [-1084.6, 780], [-1071.1, 777.4], [-1077, 751]]);
const YARD = local([[-1126, 762.3], [-1121, 790], [-1084, 783.5], [-1088, 760.4]]); // its deck runs in under the houses on all sides
const UNDER = [[0, -DEEP], [0, -3.4], [4, -3.4], [4, 0], [LONG, 0], [LONG, -DEEP]]; // the ground floor on the street: open under the corner, on
const PILLARS = [-3.05, -0.35].map((z) => rect(0.05, 0.65, z - 0.3, z + 0.3));

export default [
  { name: 'Brf Sydney', at: [-1100, 791], also: [[-1130, 774], [-1108, 755], [-1080, 766]], origin: O, heading: (TURN * 180) / Math.PI, door: [32, 3], build, open: true, unplanted: true, tall: 20, solids: [UNDER, YARD, ...PILLARS] },
];

const BASE = 4.6, H = 2.95, up = (k) => BASE + k * H;
// The game's brick pattern and its sun make a paint warmer: these come out near #98867b, #cabdab and #6b625e.
const BROWN = paint('#988c86', 'brick'), PALE = paint('#cdc2b5', 'brick'), FOOT = paint('#726c6b', 'brick'), RIDGE = paint('#625e5f', 'brick');
const SLAB = paint('#b5b1a8', 'smooth'), BAR = paint('#a59c8e', 0), BLACK = paint('#1d1f20', 0), WOOD = paint('#b8986e', 'wood'), FELT = paint('#6f726e', 'roofing');
const GREEN = paint('#666b46', 'roofing'), LEAF = paint('#566b3a', 0), PAVING = paint('#a8a49b', 'paving'), PANEL = paint('#1f2a3a', 'enamel');
const GLASS = { frame: BLACK, bar: BLACK, bars: [1, 0], fw: 0.06, out: 0.02, depth: 0.2, lit: 0.4 };

/** The railing of a balcony, slim upright bars between two rails, `out` metres before the wall from t0 to t1; with `sides` also back to the wall. */
function railing(f, e, t0, t1, y, out, sides) {
  const runs = [edge(off(at(e, t0), e.n, out), off(at(e, t1), e.n, out)), ...(sides ? [t0, t1].map((t) => edge(at(e, t), off(at(e, t), e.n, out))) : [])];
  for (const r of runs) {
    for (const v of [0.1, 1.05]) f.block(...at(r, r.len / 2), ...r.n, r.len, y + v, y + v + 0.05, 0.05, BAR);
    const n = Math.round(r.len / 0.22); for (let i = 0; i <= n; i++) { const [x, z] = at(r, (r.len * i) / n); f.back(x, z, ...r.n, 0.04, y + 0.1, y + 1.08, BAR); f.back(x, z, -r.n[0], -r.n[1], 0.04, y + 0.1, y + 1.08, BAR); } // flat, seen from both sides
  }
}
const hanging = (f, F, t, w, y) => { F.block(t, w, y - 0.12, y + 0.1, 1.6, SLAB); railing(f, F.e, t - w / 2 + 0.05, t + w / 2 - 0.05, y + 0.1, 1.5, true); };

/** Rows of windows on a wall from floor k0 up to k1. `hang` picks the bays with a balcony outside. Panes: one, two or three by turns. */
function windows(f, e, k0, k1, { step = 3.3, hang = () => false } = {}) {
  if (e.len < 2.2) return;
  const F = front(f, e), ts = spread(0.7, e.len - 0.7, Math.max(1, Math.round((e.len - 1) / step)));
  for (let k = k0; k < k1; k++) ts.forEach((t, i) => {
    const y = up(k), n = 1 + ((i * 2 + 1) % 3);
    if (hang(i, ts.length)) { F.window(t, y + 0.12, 2, 2.2, GLASS); if (k > 0) hanging(f, F, t, 3, y); } else F.window(t, y + 0.75, 0.7 + n * 0.42, 1.55, { ...GLASS, bars: [n - 1, 0] });
  });
}

/** Balconies let into a wall of brick in pairs, floor above floor: the walls of the recess belong to the outline, see notched(). */
function recess(f, e, [t0, t1], k0, k1, hex) {
  const mid = (t0 + t1) / 2, back = { ...e, a: off(e.a, e.n, -IN), b: off(e.b, e.n, -IN) }, F = front(f, back);
  F.block(mid, t1 - t0, up(k1) - 0.15, up(k1) + 0.55, IN, hex); // its roof, as high as the parapet beside it
  for (let k = k0; k < k1; k++) {
    const y = up(k); F.block(mid, t1 - t0, y - 0.15, y + 0.06, IN, SLAB); F.block(mid, 0.24, y, y + H - 0.1, IN - 0.05, hex); railing(f, e, t0 + 0.03, t1 - 0.03, y + 0.06, -0.09, false);
    for (const s of [-1, 1]) { const t = mid + (s * (t1 - t0)) / 4; F.window(t - s * 0.35, y + 0.1, 1.9, 2.2, GLASS); }
  }
}
const IN = 1.6;
/** An outline with recesses in its wall number `w`, between the distances `cuts` along it. */
const notched = (ring, w, cuts) => { const e = round(ring)[w]; return ring.flatMap((v, i) => (i === w ? [v, ...cuts.flatMap(([a, b]) => [at(e, a), off(at(e, a), e.n, -IN), off(at(e, b), e.n, -IN), at(e, b)])] : [v])); };

/** Parapet and roof: a rim of the brick, planted or of felt inside it. */
const lid = (p, ring, y, hex, cover) => { p.prism(ring, y - 0.02, y + 0.55, hex, FELT); const e = round(ring); p.prism(inner(e, e.map(() => 0.4)), y + 0.5, y + 0.6, cover, cover); };
const body = (f, p, ring, y0, y1, hex, cover = FELT) => { f.walls(ring, y0, y1, hex); lid(p, ring, y1, hex, cover); };

function build(p, f, drop) {
  south(p, f, drop); west(p, f, drop); north(p, f, drop); east(p, f, drop); yard(p, f, drop);
}

/** Ground floor of dark brick, every other course out as a ridge. */
function foot(f, ring, drop, bare = []) {
  f.walls(ring, -drop, BASE, FOOT);
  round(ring).forEach((e, i) => { if (!bare.includes(i) && e.len > 1) for (let y = 0.5; y < BASE - 0.3; y += 0.6) f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + 0.12, 0.04, RIDGE); });
}

/** Three houses side by side on the street: pale, brown with its top floor set back, pale. */
function south(p, f, drop) {
  const A = 14, B = 50.5, cuts = [[6.2, 13], [23.5, 30.3]], box = (x0, x1) => [[x0, -DEEP], [x0, 0], [x1, 0], [x1, -DEEP]];
  foot(f, UNDER, drop, [5]);
  for (const i of [0, 4]) { const e = round(UNDER)[i], F = front(f, e); for (const t of spread(0.6, e.len - 0.6, 3)) F.window(t, 0.45, 2.6, 3.3, { ...GLASS, bars: [1, 0], lit: 0.9, depth: 0.3 }); }
  p.prism([[0, 0], [4, 0], [4, -3.4], [0, -3.4]], BASE - 0.05, BASE, SLAB, SLAB); // the ceiling over the open corner
  for (const ring of PILLARS) f.walls(ring, -drop, BASE, PALE);
  const street = round(UNDER)[3], F = front(f, street), doors = [2, 9]; // the food shop and the ways up
  spread(0.4, street.len - 0.4, 12).forEach((t, i) => {
    if (doors.includes(i)) { F.window(t, 0.12, 2.2, 2.6, { ...GLASS, lit: 1, bars: [1, 0], depth: 0.4, shop: i === doors[0] }); F.block(t, 3, 2.95, 3.1, 1.2, BLACK); } else F.window(t, 0.45, 3.9, 3.3, { ...GLASS, bars: [2, 0], lit: 0.9, depth: 0.3 });
  });
  for (const [ring, free] of [[box(0, A), 7], [box(B, LONG), 5]]) { // from floor `free` up the back is clear of the house behind it
    const k = 8; body(f, p, ring, BASE, up(k) + 0.35, PALE); const E = round(ring);
    windows(f, E[1], 0, k, { step: 3.4, hang: (i, n) => i === 0 || i === n - 1 });
    windows(f, E[3], free, k);
    const end = ring[0][0] === 0 ? 0 : 2; windows(f, E[end], 0, k, { hang: (i) => i === 2 });
  }
  const M = box(A, B), E = round(M); body(f, p, notched(M, 1, cuts), BASE, up(7), BROWN);
  const s = E[1], solid = [[0, cuts[0][0]], [cuts[0][1], cuts[1][0]], [cuts[1][1], s.len]].map(([a, b]) => edge(at(s, a), at(s, b)));
  for (const e of solid) windows(f, e, 0, 7, { step: 3 });
  for (const c of cuts) recess(f, s, c, 0, 7, BROWN);
  windows(f, E[3], 0, 7, { hang: (i) => i % 3 === 1 });
  const top = inner(E, [0, 2.2, 0, 1.6]); f.walls(top, up(7), up(8) - 0.1, BROWN); lid(p, top, up(8) - 0.1, BROWN, FELT);
  for (const i of [1, 3]) windows(f, round(top)[i], 7, 8, { step: 3.6 });
  railing(f, s, 0.3, s.len - 0.3, up(7) + 0.5, -0.25, false);
  for (const [x0, x1, y] of [[2, 12, up(8) + 0.95], [17, 48, up(8) + 0.5], [53, 62.5, up(8) + 0.95]]) for (const z of [-4.6, -7.6, -10.6]) p.put(tilted(x0, x1, y, z), PANEL);
}
/** A row of solar panels from x0 to x1, tilted to the south. */
const tilted = (x0, x1, y, z) => ({ pos: [x0, y, z + 0.8, x1, y, z + 0.8, x1, y + 0.45, z - 0.8, x0, y + 0.45, z - 0.8], nor: [0, 1, 2, 3].flatMap(() => [0, 0.963, 0.271]), index: [0, 1, 2, 0, 2, 3] });

/** Brown brick on the way to the yard: seven floors, eight at the south end, the top one set back in parts. */
function west(p, f, drop) {
  const E = round(WEST), w = E[0], L = w.len, high = L - 9.5, cuts = [[3.4, 9.8], [13.2, 19.6]];
  const lowPart = [WEST[0], at(w, high), at(E[2], E[2].len - high), WEST[3]], highPart = [at(w, high), WEST[1], WEST[2], at(E[2], E[2].len - high)];
  foot(f, WEST, drop, [1, 2]);
  const F = front(f, w);
  F.window(6.6, 0.1, 5.2, 3.6, { ...GLASS, frame: WOOD, bar: WOOD, bars: [3, 0], fw: 0.5, out: 0.12, lit: 0.9, depth: 0.5 }); // the wide opening lined with pale wood
  F.block(17.4, 4.6, 0.05, 3.9, 0.05, BLACK); for (let y = 0.4; y < 3.8; y += 0.4) F.block(17.4, 4.4, y, y + 0.05, 0.08, FOOT); // the gate for deliveries
  for (const t of [23.6, 27.4]) F.window(t, 0.9, 2, 2.4, GLASS);
  body(f, p, notched(lowPart, 0, cuts), BASE, up(5), BROWN); body(f, p, highPart, BASE, up(7), BROWN);
  for (const [a, b] of [[0, cuts[0][0]], [cuts[0][1], cuts[1][0]], [cuts[1][1], high]]) windows(f, edge(at(w, a), at(w, b)), 0, 5, { step: 2.4 });
  for (const c of cuts) recess(f, w, c, 0, 5, BROWN);
  const P = round(lowPart), Q = round(highPart), set = inner(P, [2, 0, 0, 1.4]), T = round(set); // the seventh floor stands back on the way and at the north end
  windows(f, P[2], 0, 5, { hang: (i) => i % 3 === 1 }); windows(f, P[3], 0, 5, { hang: (i) => i === 1 });
  body(f, p, set, up(5), up(6), BROWN, GREEN); for (const i of [0, 2, 3]) windows(f, T[i], 5, 6);
  railing(f, w, 0.3, high - 0.3, up(5) + 0.5, -0.25, false);
  windows(f, Q[0], 0, 7, { step: 3 }); windows(f, Q[2], 0, 7);
}

/** Pale brick: seven floors and one more, set back on all sides. */
function north(p, f, drop) {
  const top = inner(round(NORTH), [3, 3, 4.5, 2.4]); foot(f, NORTH, drop, [1]);
  const S = round(NORTH)[3], F = front(f, S); // small shops and a stairway on Masthamnsgatan
  spread(0.8, S.len - 0.8, 7).forEach((t, i) => (i === 3 ? F.window(t, 0.12, 1.8, 2.6, { ...GLASS, depth: 0.4, lit: 1, shop: false }) : F.window(t, 0.6, 2.8, 2.9, { ...GLASS, bars: [2, 0], lit: 0.7 })));
  body(f, p, NORTH, BASE, up(6), PALE, PAVING); body(f, p, top, up(6), up(7), PALE, GREEN);
  round(NORTH).forEach((e, i) => {
    windows(f, e, 0, 6, { step: i === 3 ? 4.6 : 3.4, hang: (j, n) => (i === 1 ? j % 3 === 1 : i === 2 && j === n - 2) }); // to the west there is no room between the houses
    railing(f, e, 0.25, e.len - 0.25, up(6) + 0.5, -0.25, false);
  });
  for (const e of round(top)) windows(f, e, 6, 7);
}

function east(p, f, drop) {
  const E = round(EAST), F = front(f, E[2]); foot(f, EAST, drop, [0, 1]);
  body(f, p, EAST, BASE, up(5), PALE, GREEN);
  spread(0.8, E[2].len - 0.8, 6).forEach((t, i) => (i === 3 ? F.window(t, 0.12, 1.8, 2.6, { ...GLASS, depth: 0.4, lit: 1, shop: false }) : F.window(t, 0.7, 2.6, 2.7, { ...GLASS, bars: [2, 0], lit: 0.6 })));
  for (const i of [0, 2]) windows(f, E[i], 0, 5, { hang: (j) => j % 3 === 1 });
  windows(f, E[3], 0, 5);
}

/** The yard on the roof of the ground floor. */
function yard(p, f, drop) {
  f.walls(YARD, -drop, BASE - 0.35, FOOT); p.prism(YARD, BASE - 0.4, BASE - 0.3, FOOT, PAVING);
  const back = round(YARD)[3]; railing(f, back, 0.1, 5, BASE - 0.3, -0.1, false); railing(f, back, back.len - 3.4, back.len, BASE - 0.3, -0.1, false); // in the gaps on both sides of the north house
  const [cx, cz] = local([[-1104, 774]])[0];
  for (const [x, z, w, d] of [[-9, -3, 9, 5], [6, -3.4, 10, 4.6], [-8, 5, 11, 3.4], [7, 5, 9, 3.6]]) {
    p.box(w, 0.5, d, SLAB, cx + x, BASE - 0.05, cz + z); p.box(w - 0.4, 0.3, d - 0.4, GREEN, cx + x, BASE + 0.2, cz + z);
    for (let i = 0; i < 5; i++) p.ball(0.55 + ((i * 7) % 5) * 0.08, LEAF, cx + x + (i - 2) * (w / 5.4), BASE + 0.6, cz + z + ((i % 3) - 1) * d * 0.22);
  }
}
