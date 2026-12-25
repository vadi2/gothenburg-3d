// The old brewery at Almedal: the malthouse of 1891 beside the river, the older malthouse, brewhouse and fermenting cellar of 1881 in one row,
// the brewhouse of 1951 before it, and the long store of 1895 beside the railway. Walls, windows, floors and gables are read off a published
// study of the houses with photos of every side, outlines off the city's base map (pipeline/brewery_outlines.py puts them into the data) and roofs off the aerial photo; docs/reference/lyckholms.md says what is a guess.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { at } from './school-jarntorget.js';

const RED = paint('#a07c70', 'brick'), DEEP = paint('#96705f', 'brick'), YELLOW = paint('#b5a588', 'brick'), PALE = paint('#b3a68e', 'ochre'), FOOT = paint('#a89d88', 'granite'), GREY = paint('#9a958a', 'step');
const SHEET = paint('#8f5f5a', 0), BROWN = paint('#8f5a45', 0), DARK = paint('#7d4a46', 0), RUST = paint('#98877b', 0), ZINC = paint('#5d656b', 'slate'), TAR = paint('#3a3230', 0), WOOD = paint('#5b3d30', 'wood'), PLASTER = paint('#a9857a', 'ochre'), DOOR = paint('#74808a', 0), HOLE = paint('#1d1a19', 0), BLIND = paint('#a08c79', 0);
const STREET_OFF = 1.1; // m: so far west of the real opening ends the one the street on the map cuts; 0 when the street is moved (issue #1217)
const ROW = { origin: [1888.9, 2173.4], heading: 14.05 }; // the row's own grid: x along the street, z towards it

export default [
  { name: 'Brewery, malthouse', at: [1868, 2158], origin: [1849.7, 2146.8], heading: 27.4, door: [22, 43], build: malthouse },
  { ...ROW, name: 'Brewery, old row', at: [1912, 2176], also: [[1931, 2182], [1900, 2166], [1926, 2160], [1945, 2167]], door: [58, 14], build: row },
  { ...ROW, name: 'Brewery, store', at: [1966, 2133], door: [85, 26], build: store },
];

const iron = { frame: TAR, bar: TAR, fw: 0.07, out: 0.02, depth: 0.22, bars: [2, 3], lit: 0.12, thick: 0.025 };
const slit = { frame: PALE, bar: WOOD, fw: 0.13, out: 0.03, depth: 0.24, bars: [1, 1], lit: 0.15 };

/** A piece standing on a wall, `u0` to `u1` along it, from `d0` behind to `d1` before its face. */
export function piece(p, e, u0, u1, y0, y1, d0, d1, hex) {
  const q = (u, d) => at(e, u).map((v, i) => v + e.n[i] * d);
  p.prism([q(u0, d1), q(u1, d1), q(u1, -d0), q(u0, -d0)], y0, y1, hex, hex);
}
/** Gable in steps round `m`: `n` steps, each `rise` high, with a cap of sheet on every one. */
function steps(p, e, m, half, y0, n, rise, hex, { deep = 0.5, out = 0.12, cap = SHEET, tip = 0.35 } = {}) {
  for (let k = 0; k < n; k++) {
    const w = half * (tip + ((1 - tip) * (n - 1 - k)) / (n - 1)), y = y0 + k * rise;
    piece(p, e, m - w, m + w, y, y + rise, deep, out, hex);
    const next = k + 1 < n ? half * (tip + ((1 - tip) * (n - 2 - k)) / (n - 1)) : 0;
    for (const s of [-1, 1]) piece(p, e, ...[m + s * next, m + s * (w + 0.08)].sort((a, b) => a - b), y + rise, y + rise + 0.09, deep + 0.05, out + 0.07, cap);
  }
}
/** Toothed course under the eaves. */
export const teeth = (f, e, y, hex, h = 0.45, pitch = 0.62) => { const n = Math.round(e.len / pitch); for (let i = 0; i < n; i++) f.block(...at(e, ((i + 0.5) * e.len) / n), ...e.n, pitch * 0.5, y - h, y, 0.16, hex); };
/** Courses of another colour along one wall. */
export const course = (f, e, y, h, hex, out = 0.05) => f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + h, out, hex);
const pilasters = (f, e, n, y0, y1, hex, w = 0.55) => { for (let i = 0; i <= n; i++) f.block(...at(e, Math.min(e.len - w / 2, Math.max(w / 2, (i * e.len) / n))), ...e.n, w, y0, y1, 0.1, hex); };
/** Slopes over a rectangle whose ridge runs along x or z, with standing seams; open at the ends. */
export function slopes(f, p, x0, x1, z0, z1, y0, y1, along, hex, over = 0.4) {
  const X = along === 'x', [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (v0 + v1) / 2, P = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
  for (const [v, s] of [[v0 - over, -1], [v1 + over, 1]]) {
    f.quad(hex, P(u0, y0, v), P(u1, y0, v), P(u1, y1, m), P(u0, y1, m), [0, 1, 0]);
    for (let u = u0 + 0.9; u < u1; u += 1.8) p.limb(P(u, y0 + 0.02, v), P(u, y1 + 0.02, m), 0.025, 0.025, hex, 3);
    f.quad(hex, P(u0, y0 - 0.12, v), P(u1, y0 - 0.12, v), P(u1, y0, v), P(u0, y0, v), P(0, 0, s));
    f.quad(hex, P(u0, y0 - 0.12, v), P(u1, y0 - 0.12, v), P(u1, y0 - 0.12, v - s * over), P(u0, y0 - 0.12, v - s * over), [0, -1, 0]);
  }
}

/** 1891: a foot of rough blocks, red brick with five rows of windows, small arched windows, a stepped gable in zinc where the kiln stood, the gateway with its clock. */
function malthouse(p, f, drop) {
  const EAVE = 16, RIDGE = 21.6, ring = [[0, 0], [21.5, 0], [21.3, 29.1], [31.3, 31.5], [28.5, 43.1], [0, 36.2]], E = edges(ring), [north, east, bend, yard, south, west] = E;
  const SEEN = 23.2, OPEN = 3.7; // the street wall ends at the old row, and the opening of the gateway right there
  f.walls(ring, -drop, 3.1, FOOT); f.walls(ring, 3.1, EAVE, RED); f.band(ring, 3, 3.3, 0.14, PALE);
  for (const y of [3.75, 4.2, 4.65, 5.1, 5.55]) f.band(ring, y, y + 0.1, 0.012, PALE);
  for (const y of [5.95, 8.75, 11.15]) f.band(ring, y, y + 0.14, 0.07, TAR);
  f.band(ring, 13.4, 13.65, 0.06, PALE); f.band(ring, EAVE - 0.3, EAVE, 0.36, RED);
  // One window in every bay; two side by side near the corners, under a flat arch, and in the row below the frieze.
  const bays = (e, n) => Array.from({ length: n }, (_, i) => ((i + 0.5) * e.len) / n);
  const side = (e, at0, pair, high = () => [-0.5, 0.5]) => {
    at0.forEach((u, i) => {
      const one = (du, y, w, h, o = slit) => f.window(...at(e, u + du), ...e.n, y, w, h, { ...o, arch: w * 0.4 }), gate = e === south && u === at0[0];
      if (!gate && e !== bend) one(0, 1.1, 1.5, 1.1, { ...slit, bars: [2, 0] });
      if (!gate && e !== bend) for (const du of e === south ? [-0.45, 0.45] : [0]) one(du, 4, 0.75, 1.6);
      for (const [y, h] of [[6.7, 1.45], [9.3, 1.3]]) if (!gate || y > 9) for (const du of pair(i) ? [-0.55, 0.55] : [0]) one(du, y, 0.72, h);
      for (const du of high(i)) one(du, 11.7, 0.62, 1.35, { ...slit, lit: 0 });
      for (const du of [-1, 0, 1]) f.window(...at(e, u + du), ...e.n, 14.35, 0.3, 0.6, { ...slit, fw: 0, bars: [0, 0], glass: HOLE, door: false, depth: 0.15 });
    });
    teeth(f, e, EAVE - 0.3, RED);
  };
  side(west, bays(west, 11), (i) => i < 2 || i > 8); side(east, bays(east, 8), (i) => i === 0 || i === 7); side(north, bays(north, 6), (i) => i === 0 || i === 5); side(bend, bays(bend, 3), () => false);
  // The street wall: five bays, every other one wide; the first is over the gateway.
  side(south, [0.1, 0.3, 0.485, 0.655, 0.82].map((t) => south.len - SEEN * (1 - t)), (i) => i % 2 === 0, (i) => (i % 2 ? [0] : [-1.05, 0, 1.05]));

  // Roofs of red sheet: the long wing with its gables, and the short arm along the street.
  slopes(f, p, 0, 21.4, 0, 36.2, EAVE, RIDGE, 'z', BROWN);
  f.tri(RED, [0, EAVE, 0], [21.5, EAVE, 0], [10.7, RIDGE, 0], [0, 0, -1]);
  f.tri(BROWN, [0, EAVE, 36.2], [21.4, EAVE, 36.2], [10.7, RIDGE, 36.2], [0, 0, 1]); // over the arm
  const arm = (u, d, y) => { const q = at(south, u); return [q[0] - south.n[0] * d, y, q[1] - south.n[1] * d]; }, len = south.len;
  f.quad(BROWN, arm(-0.1, -0.4, EAVE), arm(len, -0.4, EAVE), arm(len - 11.5, 6, EAVE + 3.9), arm(-0.1, 6, EAVE + 3.9), [0, 1, 0]);
  f.quad(BROWN, arm(-0.1, 12.4, EAVE), arm(len - 6, 12.4, EAVE), arm(len - 8, 6, EAVE + 3.9), arm(-0.1, 6, EAVE + 3.9), [0, 1, 0]);
  f.tri(BROWN, arm(len, -0.4, EAVE), arm(len, 9, EAVE), arm(len - 11.5, 6, EAVE + 3.9), [0, 1, 0]);
  f.tri(RED, arm(0, 0, EAVE), arm(0, 12, EAVE), arm(0, 6, EAVE + 3.8), [yard.n[0], 0, yard.n[1]]);
  // The corner of the kiln: its upper floors stand out, and above them the stepped gable clad in zinc.
  const corner = (e, m, clad) => {
    piece(p, e, m - 4.3, m + 4.3, 11.1, 13.4, 0, 0.35, RED); piece(p, e, m - 4.5, m + 4.5, 13.3, 13.7, 0, 0.5, PALE); piece(p, e, m - 4.3, m + 4.3, 13.7, EAVE + 0.3, 0.2, 0.38, RED);
    for (const du of [-3, -1.9, -0.55, 0.55, 1.9, 3]) f.window(...at(e, m + du), ...e.n, 11.6, 0.62, 1.4, { ...slit, arch: 0.3, proud: 0.36, depth: 0.02 });
    if (clad) steps(p, e, m, 4.3, EAVE + 0.3, 7, 1.02, ZINC, { deep: 0.5, out: 0.42, tip: 0.14 });
    else steps(p, e, m, 3.6, EAVE + 0.3, 5, 0.85, RED, { deep: 0.5, out: 0.42, tip: 0.2 });
    const back = clad ? 8 : 6.5, h = clad ? 5.6 : 3.7, q = (u, d, y) => { const c = at(e, m + u); return [c[0] - e.n[0] * d, y, c[1] - e.n[1] * d]; };
    for (const s of [-1, 1]) f.quad(BROWN, q(s * 4.4, 0, EAVE + 0.1), q(s * 4.4, 1, EAVE + 0.1), q(0, back, EAVE + h), q(0, 0, EAVE + h), [0, 1, 0]);
    for (const du of [-0.6, 0.6]) f.window(...at(e, m + du), ...e.n, EAVE + 1.4, 0.7, 1.7, { ...slit, arch: true, proud: 0.43, depth: 0.02 });
    piece(p, e, m - 0.42, m + 0.42, EAVE + h + 1.2, EAVE + h + 2.4, 0.4, 0.3, clad ? ZINC : RED);
  };
  corner(west, 5.6, true); corner(west, west.len - 4.6, false); corner(east, 4.6, false);
  // Dormers over the river and the street, and the shed of the hoist on the ridge.
  for (const z of [9.6, 13.8, 18, 22.2]) f.dormer(0.9, z, -1, 0, EAVE + 0.6, 1.5, 1.5, 3, BROWN, BROWN, { rise: 0.8, frame: BROWN, bar: BROWN });
  for (const t of [0.09, 0.475, 0.81]) { const c = arm(len - SEEN * (1 - t), 1.2, 0); f.dormer(c[0], c[2], ...south.n, EAVE + 0.7, 1.7, 1.5, 3, BROWN, BROWN, { rise: 0.9, frame: BROWN, bar: BROWN }); }
  const shed = rect(7.4, 14, 14, 19); f.walls(shed, RIDGE - 2.8, RIDGE + 1.6, BROWN); f.hip(7.4, 14, 14, 19, RIDGE + 1.6, RIDGE + 2.6, BROWN, { over: 0.25 });
  for (const z of [4, 27]) p.cyl(0.3, 0.3, 1.6, 8, BROWN, 10.7, RIDGE + 0.6, z);
  steps(p, south, len - 2.4, 1.9, EAVE, 4, 0.8, RED, { tip: 0.2 });

  // The gateway to the yard: grey plaster with one pier, against the old row on the other side, and slopes that climb to the clock and the
  // small house of the bell. The street decides where the opening is cut, so the pier keeps clear of it.
  {
    const n = south.n, [x, z] = at(south, south.len - SEEN), D = 0.5, P = (a, y, b = D) => [x - n[1] * a + n[0] * b, y, z + n[0] * a + n[1] * b]; // a: along the wall from the old row
    const slab = (a0, a1, y0, y1) => p.prism([[a0, D], [a1, D], [a1, 0], [a0, 0]].map(([a, b]) => { const q = P(a, 0, b); return [q[0], q[2]]; }), y0, y1, GREY, GREY);
    const pier = OPEN + STREET_OFF, end = pier + 1, m = end / 2, up = [0, 1, 0], out = [n[0], 0, n[1]];
    slab(pier, end, -drop, 3.8); slab(0, end, 3.8, 4.8);
    f.quad(GREY, P(0, 4.8), P(end, 4.8), P(m + 0.9, 6.1), P(m - 0.9, 6.1), out);
    for (const [a, b] of [[end + 0.1, m + 0.85], [-0.02, m - 0.85]]) f.quad(BROWN, P(a, 4.8, D + 0.1), P(b, 6.15, D + 0.1), P(b, 6.15, 0), P(a, 4.8, 0), up);
    slab(m - 0.9, m + 0.9, 4.8, 7.7); slab(m - 0.7, m + 0.7, 7.7, 8.7); f.tri(GREY, P(m - 0.8, 8.7), P(m + 0.8, 8.7), P(m, 9.4), out);
    for (const e of [-0.85, 0.85]) f.quad(GREY, P(m + e, 8.7, D + 0.08), P(m, 9.45, D + 0.08), P(m, 9.45, 0), P(m + e, 8.7, 0), up);
    const c = P(m, 0); f.clock(c[0], c[2], ...n, 6.5, 0.7);
    const b = P(m, 0, D + 0.01); f.window(b[0], b[2], ...n, 7.75, 0.5, 0.8, { ...slit, glass: HOLE, door: false, bars: [0, 0], arch: true, depth: 0.02 });
  }
}

/** 1881: yellow brick to the street and red to the yard. The old malthouse with its gable, the tall brewhouse, the fermenting cellar, and before them 1951. */
function row(p, f, drop) {
  const malt = rect(0, 22.6, 0, 12.7), brew = rect(22.6, 45.7, 0, 12.7), cellar = rect(45.7, 68.7, 0, 12), M = edges(malt), B = edges(brew), K = edges(cellar), LOW = 11.8, HIGH = 15.4, CELLAR = 9.9;
  const two = (e, y0, y1) => f.quad(RED, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]), yellow = (e, y0, y1) => f.quad(YELLOW, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]);
  for (const [E, top] of [[M, LOW], [B, HIGH], [K, CELLAR]]) { two(E[0], -drop, top); yellow(E[2], -drop, top); for (const i of [1, 3]) yellow(E[i], -drop, top); for (const e of [E[0], E[2]]) { teeth(f, e, top - 0.2, YELLOW, 0.4); course(f, e, top - 0.2, 0.25, YELLOW, 0.28); course(f, e, -drop, drop + 0.5, GREY, 0.06); } }
  const old = { ...iron, frame: PALE, bar: WOOD, fw: 0.08 };
  // The old malthouse: eight bays to the street, blank panes below, small arched windows above, and the western gable.
  pilasters(f, M[2], 8, 0.5, LOW - 0.6, YELLOW); pilasters(f, M[0], 8, 0.5, LOW - 0.6, YELLOW); pilasters(f, M[3], 4, 0.5, LOW, YELLOW);
  f.row(M[2], 8, 1.1, 1.3, 1.6, { ...old, bars: [1, 0] }); f.row(M[2], 8, 4.1, 0.95, 1.5, { ...old, bars: [1, 1] });
  for (const y of [6.8, 9.4]) for (const [e, n] of [[M[2], 8], [M[0], 8], [M[3], 4]]) f.row(e, n, y, 0.8, 1.35, { ...old, arch: 0.3 });
  f.row(M[3], 4, 1.1, 1.2, 1.5, { ...old, bars: [1, 0] }); f.row(M[3], 4, 4.1, 0.9, 1.5, { ...old, bars: [1, 1] });
  f.tri(YELLOW, [0, LOW, -0.1], [0, LOW, 12.8], [0, LOW + 3.6, 6.35], [-1, 0, 0]); f.window(0, 6.35, -1, 0, LOW + 0.7, 0.8, 1.4, { ...old, arch: 0.3 });
  for (const y of [3.4, 6.1, 8.7]) for (const u of [1.5, 4.6, 7.7, 10.8]) f.block(...at(M[3], u), ...M[3].n, 0.12, y - 0.35, y + 0.35, 0.05, TAR); // wall anchors
  slopes(f, p, 0, 22.6, 0, 12.7, LOW + 0.05, LOW + 3.6, 'x', DARK);
  steps(p, M[3], 6.35, 0.9, LOW + 3.3, 2, 0.7, YELLOW, { tip: 0.6 });
  // The brewhouse, four metres higher, with two round flues under folded hoods.
  pilasters(f, B[0], 6, 0.5, HIGH - 0.6, YELLOW, 0.7); pilasters(f, B[2], 6, 0.5, HIGH - 0.6, YELLOW, 0.7);
  for (const y of [9, 12]) for (const e of [B[0], B[2]]) for (let i = 0; i < 6; i++) for (const du of [-0.55, 0.55]) f.window(...at(e, ((i + 0.5) * e.len) / 6 + du), ...e.n, y, 0.8, 1.6, { ...old, arch: 0.25 });
  for (const y of [1.2, 4.6]) f.row(B[2], 6, y, 1.1, 1.8, { ...iron, skip: (i) => i < 4 }); // those are behind the house of 1951
  for (const [x, s] of [[22.6, -1], [45.7, 1]]) f.tri(YELLOW, [x, HIGH, -0.1], [x, HIGH, 12.8], [x, HIGH + 2.2, 6.35], [s, 0, 0]);
  slopes(f, p, 22.6, 45.7, 0, 12.7, HIGH + 0.05, HIGH + 2.2, 'x', DARK);
  for (const x of [32, 36.5]) { p.cyl(0.75, 0.75, 3, 12, DARK, x, HIGH + 2.6, 5); p.cyl(1.25, 0.8, 0.5, 12, DARK, x, HIGH + 4.3, 5); p.cyl(0.15, 1.35, 0.8, 12, DARK, x, HIGH + 4.95, 5); }
  for (const x of [26, 28, 41, 44]) p.cyl(0.22, 0.22, 1.7, 8, DARK, x, HIGH + 2.2, 6.35);
  // The fermenting cellar: iron windows in two rows, a hoist with a small roof over the yard, vents along the eaves.
  pilasters(f, K[0], 6, 0.5, CELLAR - 0.6, YELLOW); pilasters(f, K[2], 7, 0.5, CELLAR - 0.6, YELLOW);
  const open = { ...iron, skip: (i) => at(K[2], ((i + 0.5) * K[2].len) / 7)[0] < 48.4 }; // the first is behind the house of 1951
  f.row(K[2], 7, 4.4, 1.35, 1.7, { ...open, arch: 0.3 }); f.row(K[2], 7, 7.4, 0.85, 1.3, { ...open, arch: 0.25 }); f.row(K[2], 7, 1.4, 0.55, 1.5, { ...open, glass: BLIND, bars: [0, 0], door: false });
  f.row(K[0], 6, 4.4, 1.2, 1.6, { ...iron, arch: 0.3 }); f.row(K[0], 6, 7.4, 0.85, 1.3, { ...iron, arch: 0.25, skip: (i) => i === 4 });
  slopes(f, p, 45.7, 68.7, 0, 12, CELLAR + 0.05, CELLAR + 2.8, 'x', DARK);
  f.tri(YELLOW, [68.7, CELLAR, -0.1], [68.7, CELLAR, 12.1], [68.7, CELLAR + 2.8, 6], [1, 0, 0]);
  { const [x] = at(K[0], K[0].len * 0.75); f.block(x, 0, 0, -1, 2.3, 7, 10.6, 0.25, WOOD); f.dormer(x, -0.9, 0, -1, 10.4, 2.8, 0.4, 4, WOOD, DARK, { rise: 1.3, sill: 0, trim: 2.4, bars: [0, 0], fw: 0 }); }
  f.window(...at(K[0], 16), 0, -1, 0, 2.2, 2.7, { ...iron, glass: DOOR, door: true, arch: 0.3 });
  for (const z of [1.3, 10.7]) for (let x = 47.7; x < 68; x += 3.4) { p.box(0.55, 1.1, 0.55, DARK, x, CELLAR + 0.9, z); p.box(0.75, 0.12, 0.75, DARK, x, CELLAR + 1.5, z); }

  // 1951: a plain cube of yellow brick with tall iron windows and a deep flat eaves.
  const late = [[32.3, 12], [47.4, 12], [47.4, 21.6], [32.3, 19.7]], L = edges(late), T = 11.4; f.walls(late, -drop, T, YELLOW); f.band(late, -drop, 0.4, 0.05, GREY); f.band(late, T, T + 0.16, 0.55, GREY); p.prism(p.grow(late, 0.55), T + 0.1, T + 0.2, GREY, ZINC);
  L.forEach((e) => { if (e.n[1] < -0.5) return; const wide = Math.abs(e.n[1]) > 0.5, n = wide ? 5 : 2; f.row(e, n, 3.1, 1.5, 4.7, { ...iron, bars: [2, 6], margin: 0.9 }); f.row(e, n, 9.2, 1.2, 1.2, { ...iron, bars: [1, 1], margin: 0.9 }); f.row(e, n, 1, 1.4, 0.9, { ...iron, bars: [1, 0], glass: PALE, door: false, margin: 0.9 }); });

  // The yard: the boiler house, the foot of its chimney, the transformer, and the engine room like a small basilica.
  const boiler = rect(6, 20.2, -11.9, 0), W = edges(boiler), BT = 4.6; f.walls(boiler, -drop, BT, DEEP); teeth(f, W[0], BT, DEEP, 0.35); slopes(f, p, 6, 20.2, -11.9, 0, BT + 0.05, BT + 1.6, 'x', DARK); for (const [x, s] of [[6, -1], [20.2, 1]]) f.tri(DEEP, [x, BT, -11.9], [x, BT, 0], [x, BT + 1.6, -5.95], [s, 0, 0]);
  for (const u of [2.7, 11]) f.window(...at(W[0], u), 0, -1, 0, 2.7, 3, { ...iron, glass: DOOR, door: false, bars: [1, 0], bar: ZINC }); for (const u of [5.8, 8]) f.window(...at(W[0], u), 0, -1, 1.1, 1.1, 1.8, { ...iron, arch: 0.3 });
  const stack = rect(20.2, 25, -8, -1), CT = 6.4; f.walls(stack, -drop, CT, YELLOW); f.band(stack, 4.9, 5.15, 0.1, YELLOW); f.band(stack, CT - 0.4, CT, 0.25, YELLOW); p.roof(p.grow(stack, 0.3), CT, CT + 1.3, DARK, 0.35); f.walls(rect(20.2, 25, -1, 0), -drop, CT, YELLOW);
  const small = rect(27.8, 32.1, -7, 0); f.walls(small, -drop, 3.4, DEEP); f.band(small, 3.3, 3.5, 0.15, DARK); p.prism(small, 3.4, 3.5, DARK, ZINC);
  const x0 = 32.1, x1 = 45.7, m = 38.9, z = -13.1, SIDE = 4.7, MID = 8.4; // three aisles, the middle one raised
  f.walls(rect(x0, x1, z, 0), -drop, SIDE, DEEP); f.walls(rect(m - 2.7, m + 2.7, z, 0), SIDE - 0.1, MID, DEEP);
  for (const [a, b, s] of [[x0, m - 2.7, -1], [x1, m + 2.7, 1]]) { f.tri(DEEP, [a, SIDE, z], [b, SIDE, z], [b, SIDE + 1.5, z], [0, 0, -1]); f.quad(DARK, [a + s * 0.3, SIDE - 0.1, z - 0.3], [a + s * 0.3, SIDE - 0.1, 0], [b, SIDE + 1.5, 0], [b, SIDE + 1.5, z - 0.3], [0, 1, 0]); for (let i = 0; i < 7; i++) f.block(a + ((b - a) * (i + 0.5)) / 7, z, 0, -1, 0.3, SIDE - 0.55 + (1.5 * (i + 0.5)) / 7, SIDE - 0.15 + (1.5 * (i + 0.5)) / 7, 0.14, YELLOW); }
  f.tri(DEEP, [m - 2.7, MID, z], [m + 2.7, MID, z], [m, MID + 1, z], [0, 0, -1]); slopes(f, p, m - 2.7, m + 2.7, z - 0.2, 0, MID + 0.05, MID + 1, 'z', DARK, 0.3); p.box(0.7, 1.1, 0.7, YELLOW, m, MID + 1.5, z + 0.35);
  for (const x of [x0 + 0.35, m - 2.5, m + 2.5, x1 - 0.35]) f.block(x, z, 0, -1, 0.6, 0, Math.abs(x - m) > 3 ? SIDE - 0.1 : MID - 0.2, 0.14, YELLOW);
  f.window(m, z, 0, -1, 4.6, 2.5, 3, { ...iron, frame: PALE, bar: PALE, bars: [4, 5], fw: 0.12, lit: 0.5 }); f.window(m, z, 0, -1, 0.9, 1.3, 2.3, { ...iron, arch: 0.25 }); for (const s of [-1, 1]) f.window(m + s * 4.7, z, 0, -1, 0.9, 1.2, 1.7, { ...iron, arch: 0.25 });
}

/** 1895: a store without windows to speak of, plastered towards the yard, brick with stepped gables towards the railway and the street. */
function store(p, f, drop) {
  const x0 = 68.7, x1 = 100.5, z0 = -65.6, z1 = 24.4, S = 11.9, E1 = 7.3, TOP = 14.6, ring = rect(x0, x1, z0, z1), [north, east, south, west] = edges(ring), side = (e, y0, y1, hex) => f.quad(hex, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]);
  side(north, -drop, E1, PLASTER); side(west, -drop, E1, PLASTER); side(east, -drop, E1, RED); side(south, -drop, E1, RED);
  for (const e of [north, east, south, west]) course(f, e, -drop, drop + (e === south ? 1.6 : 0.4), e === south ? PALE : GREY, 0.07);
  const m = (x0 + x1) / 2;
  // The long roof, and at the south end the fermenting cellar of 1895 lying across it under rusty sheet.
  slopes(f, p, x0, x1, z0, S + 2, E1 + 0.05, TOP, 'z', SHEET); f.tri(SHEET, [x0, E1, S + 2], [x1, E1, S + 2], [m, TOP, S + 2], [0, 0, 1]); f.tri(PLASTER, [x0, E1, z0], [x1, E1, z0], [m, TOP, z0], [0, 0, -1]);
  slopes(f, p, x0, x1, S, z1, E1 + 0.1, TOP - 1.2, 'x', RUST, 0.35);
  for (const [z, x] of [[-55, 5], [-40, 9], [-24, 4], [-8, 8], [-48, -8], [-20, -6]]) { const y = TOP - (Math.abs(x) * (TOP - E1)) / 16.2, dy = (0.7 * (TOP - E1)) / 16.2; f.quad(ZINC, ...[[-0.9, -1.2], [0.9, -1.2], [0.9, 1.2], [-0.9, 1.2]].map(([a, b]) => [m + x + a, y - Math.sign(x) * a * (dy / 0.7) + 0.12, z + b]), [0, 1, 0]); }
  for (let z = z0 + 4; z < S - 3; z += 5.2) { p.cyl(0.3, 0.3, 1.8, 8, SHEET, x0 + 1.4, E1 + 1.2, z); p.box(0.75, 0.15, 0.75, SHEET, x0 + 1.4, E1 + 2.15, z); }

  // Brick to the street: pairs of small windows under the eaves, blind ones below, black courses, and a loft door under a stepped gable.
  const niche = { ...iron, frame: PALE, fw: 0.16, glass: BLIND, bars: [0, 0], door: false, depth: 0.12 }, half = 4.6;
  for (const e of [south, east]) { for (const y of [1.6, 4.05, 5.95]) course(f, e, y, 0.13, TAR); teeth(f, e, E1 - 0.05, RED, 0.35); }
  for (let i = 0; i < 9; i++) { const u = ((i + 0.5) * south.len) / 9; if (i === 4) continue; for (const du of [-0.45, 0.45]) f.window(...at(south, u + du), 0, 1, 6.15, 0.5, 0.6, { ...slit, bars: [0, 0] }); f.window(...at(south, u), 0, 1, 2.2, 1.05, 1.4, niche); f.window(...at(south, u), 0, 1, 4.35, 0.95, 1.05, { ...niche, arch: 0.2 }); }
  piece(p, south, south.len / 2 - half, south.len / 2 + half, -drop, E1 + 0.4, 0, 0.3, RED); course(f, south, E1, 0.18, TAR);
  steps(p, south, south.len / 2, half, E1 + 0.4, 6, 0.92, RED, { deep: 0.7, out: 0.3, tip: 0.18, cap: RUST });
  f.window(...at(south, south.len / 2), 0, 1, 5.7, 2.3, 3.1, { ...iron, glass: WOOD, door: true, planks: true, arch: 0.5, proud: 0.31, depth: 0.02, frame: DEEP, fw: 0.18 });
  { const [x] = at(south, south.len / 2), z = z1 - 0.4, y = E1 + 5.4; for (const s of [-1, 1]) f.quad(RUST, [x + s * half, E1 + 0.4, z], [x, y, z], [x, y, z - 5.6], [x + s * half, E1 + 0.4, z - 0.6], [0, 1, 0]); }

  // The gables at both ends of the cellar, in steps; the eastern one has five iron windows and a round one.
  const g = east.len - (z1 - S) / 2, gable = (e, u, w, y, n, rise, hex = RED) => steps(p, e, u, w, y, n, rise, hex, { deep: 0.6, out: 0.18, tip: 0.13 });
  const eastAt = (z) => Math.abs(z - east.a[1]), westAt = (z) => Math.abs(z - west.a[1]), mid = (S + z1) / 2, wide = (z1 - S) / 2 + 0.3;
  gable(east, eastAt(mid), wide, E1, 8, 0.98); gable(west, westAt(mid), wide, E1, 8, 0.98);
  for (const y of [E1 + 0.1, E1 + 2.95, E1 + 4.9]) piece(p, east, eastAt(mid) - wide * (1.02 - (y - E1) / 9), eastAt(mid) + wide * (1.02 - (y - E1) / 9), y, y + 0.13, 0, 0.24, TAR);
  for (let i = -2; i <= 2; i++) f.window(x1, mid + i * 1.9, 1, 0, E1 + 0.75, 1.15, 1.7 + (i ? 0 : 0.15), { ...iron, frame: PALE, arch: 0.25, proud: 0.19, depth: 0.02 });
  p.disc(0.5, HOLE, x1, E1 + 5.8, mid, 1, 0, 0.26);
  for (const y of [2.2, 4.35]) for (let i = -2; i <= 2; i++) f.window(x1, mid + i * 2.3, 1, 0, y, 0.95, 1.2, { ...niche, arch: 0.2 });
  // Along the railway: a middle part with a stepped top, a turret at the northern corner, blind windows between.
  const long = S - z0;
  for (let i = 0; i < 19; i++) { const z = z0 + ((i + 0.5) * long) / 19; for (const s of [-0.42, 0.42]) f.window(x1, z + s, 1, 0, 6.15, 0.45, 0.6, { ...slit, bars: [0, 0] }); if (i % 2) f.window(x1, z, 1, 0, 4.35, 0.95, 1.1, { ...niche, arch: 0.2 }); }
  for (const [z, w, n] of [[-30, 6, 5]]) { piece(p, east, eastAt(z) - w, eastAt(z) + w, -drop, E1 + 0.6, 0, 0.35, RED); steps(p, east, eastAt(z), w, E1 + 0.6, n, 0.62, RED, { deep: 0.6, out: 0.35, tip: 0.35 }); for (const s of [-1.6, 0, 1.6]) f.window(x1, z + s, 1, 0, E1 + 0.9, 0.7, 1.2, { ...slit, arch: true, proud: 0.36, depth: 0.02 }); }
  const turret = rect(x1 - 5.4, x1 + 0.4, z0 - 0.4, z0 + 5.4), T = edges(turret), HT = 11.2; f.walls(turret, -drop, HT, RED); for (const y of [4.05, 8, 10.2]) f.band(turret, y, y + 0.14, 0.06, TAR); p.prism(turret, HT - 0.05, HT, RED, ZINC);
  T.forEach((e) => { steps(p, e, e.len / 2, e.len / 2, HT, 3, 0.55, RED, { deep: 0.4, out: 0.06, tip: 0.35 }); teeth(f, e, HT - 0.1, RED, 0.35); for (const s of [-1.2, 0, 1.2]) f.window(...at(e, e.len / 2 + s), ...e.n, 8.5, 0.6, 1.4, { ...slit, arch: 0.25 }); });
  // The hoist in the northern gable, under a small roof of its own.
  const EDGE = TOP - 1.1; f.block(m, z0, 0, -1, 4.2, 6.3, EDGE + 0.1, 0.4, DEEP); f.tri(DEEP, [m - 2.1, EDGE, z0 - 0.4], [m + 2.1, EDGE, z0 - 0.4], [m, EDGE + 1.4, z0 - 0.4], [0, 0, -1]);
  f.window(m, z0 - 0.4, 0, -1, 9.9, 2.1, 2.7, { ...iron, glass: WOOD, door: true, planks: true, depth: 0.02 }); slopes(f, p, m - 2.1, m + 2.1, z0 - 1.1, z0 + 2.2, EDGE, EDGE + 1.5, 'z', SHEET, 0.3);
  for (const x of [m - 9, m + 7.5]) f.window(x, z0, 0, -1, 7.5, 1.3, 0.9, { ...slit, bars: [1, 0] });
}
