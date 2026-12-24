// Centrumhuset, Östra Hamngatan 52, 1936 to 1939 by Nils Einar Eriksson: the town's sharpest functionalist house. Six storeys on Kungsportsplatsen, a bow
// towards Harry Hjörnes plats one storey lower, three storeys on Kungsgatan. Sources: Lina Karlsson's essay "Centrumhuset, samspel mellan funktion och
// estetik" (2004: plans, materials, every front), the city's heritage survey of Sydöstra City (2015), the base map (heights) and the aerial photo of 2025
// (penthouse, stair towers, solar panels, the green attic on the low wing). Guesses: heights of the single floors (scaled in one photo), the shop fronts'
// division on Kungsgatan, how far the green attic runs. The painting is our own, not the artist's.
// Local frame: x along the south front from the corner of Östra Hamngatan to the east, front at z = 0, z out towards the square.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { wall } from './facade.js';

const WALL = paint('#d8d1c1', 'ochre'), BARE = paint('#c3c2bd', 'ochre'), MARBLE = paint('#bdb8ac', 0), FOOT = paint('#8d8880', 'granite'), GRANITE = paint('#9a8f86', 'granite');
const VARNISH = paint('#5a382a', 0), METAL = paint('#33302c', 0), BRONZE = paint('#6b5236', 0), RAIL = paint('#a3a7a6', 0), LIP = paint('#77756e', 0), FELT = paint('#6f7374', 0), GREEN = paint('#6b8a80', 'copper'), PANEL = paint('#20252e', 0), COPPER = paint('#7c5a43', 0);
const AWNING = paint('#1d6350', 0), RED = paint('#a53a34', 0), CREAM = paint('#d9cfb8', 0);

const TOP = 21.7, EAST = 18.3, LOW = 11.9, ATTIC = 15.2; // m, the base map's, the attic's is a guess
const ROWS = [9.55, 12.65, 15.75, 18.85], SILL2 = 5.6, HIGH2 = 2.4, SHOP = 3.95, PITCH = 2.07;
const L = 69.9, HEAD = 13.4, PASS = 52.4, B = -16.2, N = -19; // length of the south front, the head on Östra Hamngatan, where the passage begins, back of the high part, back of the east wing
const BOW = [[L, -2.6], [72.4, -2.85], [74.6, -3.45], [76.6, -4.25], [88, -8.6]];

const at = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
/** Wall from a to b; out() below turns its normal the right way. */
const run = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz); return { a, b, len, n: [dz / len, -dx / len] }; };

const office = { frame: MARBLE, bar: VARNISH, fw: 0.05, out: 0.02, thick: 0.05, bars: [1, 0], depth: 0.32, lit: 0.4 };
const shop = { frame: METAL, bar: METAL, fw: 0.06, out: 0.03, thick: 0.04, depth: 0.1, lit: 1 };

/** Sloping cloth over an opening: `w` wide, its top at `y`. */
function awning(f, x, z, n, w, y, drop, out, hex) {
  const P = (u, v, d) => [x + n[1] * u + n[0] * d, v, z - n[0] * u + n[1] * d], h = w / 2, a = [P(-h, y, 0.03), P(h, y, 0.03), P(h, y - drop, out), P(-h, y - drop, out)];
  f.quad(hex, ...a, [n[0] * drop, out, n[1] * drop]); f.quad(hex, ...a, [-n[0] * drop, -out, -n[1] * drop]);
  f.quad(hex, P(-h, y - drop, out), P(h, y - drop, out), P(h, y - drop - 0.18, out), P(-h, y - drop - 0.18, out), [n[0], 0, n[1]]);
}
/** Steel railing along a wall's top, seen from both sides. */
function railing(f, e, y, inset = 0.25) {
  const N0 = [e.n[0], 0, e.n[1]], M = N0.map((v) => -v), T = (t, h) => { const [x, z] = at(e, t, -inset); return [x, y + h, z]; }, both = (...q) => { f.quad(RAIL, ...q, N0); f.quad(RAIL, ...q, M); };
  for (const h of [0.35, 0.62, 0.95]) both(T(0, h), T(e.len, h), T(e.len, h + 0.045), T(0, h + 0.045));
  for (let i = 0, k = Math.max(1, Math.round(e.len / 1.2)); i <= k; i++) { const t = (e.len * i) / k; both(T(t - 0.02, 0), T(t + 0.02, 0), T(t + 0.02, 0.95), T(t - 0.02, 0.95)); }
}
const flat = (f, x0, x1, z0, z1, y, hex = FELT) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0]);

/** Large windows of the two shop floors: `n` bays along a wall from t0 to t1. */
function shops(f, e, t0, t1, n, { ground = true, first = true, awn = () => null } = {}) {
  const step = (t1 - t0) / n;
  for (let i = 0; i < n; i++) {
    const p = at(e, t0 + step * (i + 0.5));
    if (ground) { f.window(...p, ...e.n, 0.42, step - 0.45, SHOP - 0.42, { ...shop, bars: [3, 0] }); const c = awn(i); if (c) awning(f, ...p, e.n, step - 0.35, SHOP + 0.1, 0.75, 1.5, c); }
    if (first) { f.window(...p, ...e.n, SILL2, step - 0.9, HIGH2, { ...shop, bars: [3, 0], lit: 0.7 }); f.block(...p, ...e.n, step - 0.8, SILL2 + HIGH2 - 0.02, SILL2 + HIGH2 + 0.18, 0.12, METAL); }
  }
}
/** Our own picture on the bare corner: a pike-perch of half discs, copper, turquoise and black, the paint running down below it. */
function painting(f, e, t, y0, y1) {
  const C = [paint('#2f8f8c', 0), paint('#b8733f', 0), paint('#22282b', 0), paint('#7cc0b4', 0), paint('#d9a05f', 0)], F = [e.n[0], 0, e.n[1]], P = (u, y, d) => { const [x, z] = at(e, t + u, d); return [x, y, z]; };
  const disc = (u, y, r, d, hex) => { for (let i = 0; i < 9; i++) { const a = (Math.PI * i) / 9, b = (Math.PI * (i + 1)) / 9; f.tri(hex, P(u, y, d), P(u + Math.cos(a) * r, y - Math.sin(a) * r, d), P(u + Math.cos(b) * r, y - Math.sin(b) * r, d), F); } };
  const rows = 9, h = (y1 - y0) * 0.62, low = y1 - h;
  for (let k = 0; k < rows; k++) {
    const y = low + (h * (k + 1)) / rows, half = 1.75 * Math.sin((Math.PI * (k + 1.3)) / (rows + 1.6)), c = Math.max(1, Math.round((half * 2) / 0.8));
    for (let i = 0; i < c; i++) { const r = half / c * 1.16, u = -half + (half * 2 * (i + 0.5)) / c, q = Math.floor(hash01(k * 17 + i * 5 + 3) * 5); disc(u, y, r, 0.02 + k * 0.006, C[q]); disc(u, y - 0.03, r * 0.55, 0.024 + k * 0.006, C[(q + 2) % 5]); }
  }
  for (let i = 0; i < 11; i++) { const u = -1.3 + i * 0.26, w = 0.035 + 0.05 * hash01(i + 40), a = low + 0.5, b = low - (low - y0) * (0.25 + 0.75 * hash01(i * 3 + 9)); f.quad(C[i % 5], P(u - w, a, 0.015), P(u + w, a, 0.015), P(u + w, b, 0.015), P(u - w, b, 0.015), F); }
}

function house(p, f, drop) {
  // run() looks to one side; every wall here must look out of the house.
  const out = (e, c) => ((e.a[0] - c[0]) * e.n[0] + (e.a[1] - c[1]) * e.n[1] < 0 ? { ...e, n: e.n.map((v) => -v) } : e);
  const W = (a, b, y0, y1, hex = WALL, c = [30, -10]) => { const e = out(run(a, b), c); if (hex) wall(f, e, y0, y1, hex); return e; };

  // South: the shop floors, four rows of offices, the bare corner for the statue to stand against, and the long balcony on top.
  const S = W([0, 0], [PASS, 0], -drop, SILL2 - 1.4), S2 = W([0, 0], [L, 0], SILL2 - 1.4, TOP);
  f.block(...at(S, S.len / 2), ...S.n, S.len, -drop, 0.36, 0.06, FOOT);
  const bay = PASS / 9;
  shops(f, S, 0, PASS, 9, { first: false, awn: (i) => (i === 3 || i === 4 ? CREAM : i === 5 || i === 6 ? RED : null) });
  shops(f, S2, 3 * bay - 1.6, L - 0.4, 9, { ground: false });
  const first = 15.6, n = Math.round((L - 0.5 - first) / PITCH), step = (L - 0.5 - first) / n;
  for (const [k, y] of ROWS.entries()) for (let i = k === 3 ? -7 : 0; i < n; i++) {
    const q = at(S2, first + step * (i + 0.5)); if (first + step * (i + 0.5) < 1) continue;
    f.window(...q, ...S2.n, y, 1.42, 1.72, office); f.block(...q, ...S2.n, 1.5, y - 0.07, y - 0.02, 0.07, COPPER);
    if (hash01(k * 37 + i * 11 + 2) < 0.2) awning(f, ...q, S2.n, 1.4, y + 1.7, 0.75, 0.6, AWNING);
  }
  f.quad(BARE, ...[[0.05, SILL2 - 0.4], [first - 0.7, SILL2 - 0.4], [first - 0.7, ROWS[3] - 0.75], [0.05, ROWS[3] - 0.75]].map(([x, y]) => [x, y, 0.012]), [0, 0, 1]);
  painting(f, S2, 7.2, 7, 17);
  const long = { a: [0.4, 0.95], b: [27.5, 0.95], len: 27.1, n: [0, 1] };
  f.block(13.95, 0, 0, 1, 27.1, ROWS[3] - 0.72, ROWS[3] - 0.55, 1, WALL); railing(f, long, ROWS[3] - 0.55, 0.05);
  for (const x of [0.42, 27.48]) railing(f, { a: [x, 0], b: [x, 0.95], len: 0.95, n: [1, 0] }, ROWS[3] - 0.55, 0);

  // The passage: shops moved back behind three round granite columns.
  const deep = -3.4, inner = W([PASS, deep], [L, deep], -drop, SILL2 - 1.4);
  shops(f, inner, 0.3, L - PASS - 0.3, 3, { first: false });
  W([PASS, 0], [PASS, deep], -drop, SILL2 - 1.4, WALL, [40, -2]); W([L, 0], [L, deep], -drop, SILL2 - 1.4, WALL, [99, -2]);
  f.quad(CREAM, [PASS, SILL2 - 1.4, 0], [L, SILL2 - 1.4, 0], [L, SILL2 - 1.4, deep], [PASS, SILL2 - 1.4, deep], [0, -1, 0]); flat(f, PASS, L, deep, 0, 0.03, FOOT);
  for (const x of [PASS + 5.8, PASS + 11.6, L - 0.45]) p.cyl(0.36, 0.36, SILL2 - 1.4 + drop, 16, GRANITE, x, (SILL2 - 1.4 - drop) / 2, -0.4);

  // Östra Hamngatan: wide windows in three parts, the bronze door in the middle of the shops.
  const O = W([0.27, -24.1], [0, 0], -drop, TOP);
  f.block(...at(O, O.len / 2), ...O.n, O.len, -drop, 0.36, 0.06, FOOT);
  for (const y of ROWS) for (let i = 0; i < 7; i++) { const q = at(O, (O.len * (i + 0.5)) / 7); f.window(...q, ...O.n, y, 2.5, 1.72, { ...office, bars: [2, 0] }); f.block(...q, ...O.n, 2.6, y - 0.07, y - 0.02, 0.07, COPPER); }
  for (const [t, w, b] of [[3.3, 5.6, 1], [8.1, 2.9, 1], [12.05, 3.6, 2], [16, 2.9, 1], [20.8, 5.6, 1]]) {
    const q = at(O, t);
    f.window(...q, ...O.n, SILL2, w, HIGH2, { ...shop, bars: [b, 0], lit: 0.7 }); f.block(...q, ...O.n, w + 0.1, SILL2 + HIGH2 - 0.02, SILL2 + HIGH2 + 0.18, 0.12, METAL);
    if (b === 2) f.window(...q, ...O.n, 0.05, 2.5, 3.5, { ...shop, frame: BRONZE, glass: BRONZE, panes: true, fan: true, bars: [1, 1], depth: 1.4 }); else f.window(...q, ...O.n, 0.42, w, SHOP - 0.42, { ...shop, bars: [b, 0] });
  }

  // Kungsgatan: six axes of the high head, then three storeys all the way.
  const H = W([HEAD, -24], [0.27, -24.1], -drop, TOP), K = W([88, -23.46], [HEAD, -24], -drop, LOW);
  for (const y of ROWS) for (let i = 0; i < 6; i++) f.window(...at(H, (H.len * (i + 0.5)) / 6), ...H.n, y, 1.42, 1.72, office);
  shops(f, H, 0.2, H.len - 0.2, 2);
  f.row(K, 36, ROWS[0], 1.42, 1.72, { ...office, margin: 0.4 });
  shops(f, K, 18, K.len - 0.2, 10, { awn: (i) => (i % 4 === 1 ? CREAM : null) }); shops(f, K, 0.3, 18, 3, { first: false, awn: () => RED });
  for (let i = 0; i < 8; i++) f.window(...at(K, 0.4 + PITCH * (i + 0.5)), ...K.n, SILL2 + 0.6, 1.42, 1.72, office);
  for (const e of [H, K]) f.block(...at(e, e.len / 2), ...e.n, e.len, -drop, 0.36, 0.06, FOOT);

  // East: the bow, five storeys, and the end wall that steps down to three.
  const c = [78, -14];
  for (let i = 0; i + 1 < BOW.length; i++) {
    const e = W(BOW[i], BOW[i + 1], -drop, EAST, WALL, c), k = Math.max(1, Math.round(e.len / 2.1));
    f.block(...at(e, e.len / 2), ...e.n, e.len, -drop, 0.36, 0.06, FOOT);
    for (const y of [SILL2 + 0.6, ...ROWS.slice(0, 3)]) f.row(e, k, y, Math.min(1.42, e.len - 0.6), 1.72, office);
    shops(f, e, 0.1, e.len - 0.1, Math.max(1, Math.round(e.len / 5)), { first: false, awn: () => (i > 2 ? RED : null) });
    railing(f, e, EAST); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, EAST - 0.16, EAST + 0.04, 0.22, LIP);
  }
  const E = W([88, -8.6], [88, N], -drop, EAST, WALL, c), E2 = W([88, N], [88, -23.46], -drop, LOW, WALL, c);
  for (const [e, k, ys] of [[E, 4, [SILL2 + 0.6, ...ROWS.slice(0, 3)]], [E2, 2, [SILL2 + 0.6, ROWS[0]]]]) {
    for (const y of ys) f.row(e, k, y, 1.42, 1.72, office);
    shops(f, e, 0.15, e.len - 0.15, e === E ? 2 : 1, { first: false, awn: () => RED }); f.block(...at(e, e.len / 2), ...e.n, e.len, -drop, 0.36, 0.06, FOOT);
  }

  // The parts that stand up behind the lower roofs.
  const R = W([L, B], [20, B], ATTIC - 0.1, TOP), jog = W([20, N], [HEAD, N], ATTIC - 0.1, TOP), jogE = W([20, B], [20, N], ATTIC - 0.1, TOP, WALL, [15, -10]), HE = W([HEAD, N], [HEAD, -24], LOW, TOP, WALL, [6, -20]);
  for (const y of ROWS.slice(2)) f.row(R, 24, y, 1.42, 1.72, office);
  const up = W([L, 0], [L, -2.6], -drop, TOP), up2 = W([L, -2.6], [L, B], EAST, TOP), back = W([88, N], [L, N], LOW, EAST, WALL, c); W([L, N], [L, B], LOW, EAST, WALL, [75, -17]);
  f.row(back, 8, ROWS[1] + 0.3, 1.42, 1.72, office);

  // Roofs, each with its thin lip and its railing, like the decks of a ship.
  flat(f, 0, L, B, 0, TOP); flat(f, 0.1, 20, N, B, TOP); flat(f, 0.2, HEAD, -24, N, TOP);
  for (let i = 0; i + 1 < BOW.length; i++) f.quad(FELT, [BOW[i][0], EAST, BOW[i][1]], [BOW[i + 1][0], EAST, BOW[i + 1][1]], [BOW[i + 1][0], EAST, N], [BOW[i][0], EAST, N], [0, 1, 0]);
  flat(f, L, 88, -23.5, N, LOW);
  for (const e of [S2, O, H, R, jog, jogE, HE, up, up2]) { f.block(...at(e, e.len / 2), ...e.n, e.len + 0.3, TOP - 0.16, TOP + 0.04, 0.26, LIP); railing(f, e, TOP); }
  for (const [e, y] of [[E, EAST], [back, EAST], [E2, LOW]]) { f.block(...at(e, e.len / 2), ...e.n, e.len + 0.2, y - 0.16, y + 0.04, 0.22, LIP); railing(f, e, y); }
  f.block(...at(K, K.len / 2), ...K.n, K.len, LOW - 0.16, LOW + 0.04, 0.22, LIP);
  railing(f, out(run([88, -23.46], [L, -23.6]), c), LOW);
  // The attic of green sheet on the low wing, with a flat roof behind it.
  const z0 = -23.95, z1 = -20.2;
  f.quad(GREEN, [HEAD, LOW, z0], [L, LOW, z0 + 0.35], [L, ATTIC, z1], [HEAD, ATTIC, z1], [0, 1, -1]); flat(f, HEAD, L, z1, B, ATTIC);
  f.tri(GREEN, [L, LOW, z0 + 0.35], [L, LOW, z1], [L, ATTIC, z1], [1, 0, 0]); f.quad(GREEN, [L, LOW, z1], [L, LOW, B], [L, ATTIC, B], [L, ATTIC, z1], [1, 0, 0]);

  // On deck: the penthouse with its rounded corner, two stair towers and the solar panels.
  const box = (ring, y0, y1, hex = WALL) => { f.walls(ring, y0, y1, hex); f.band(ring, y1 - 0.14, y1, 0.12, LIP); for (let i = 1; i + 1 < ring.length; i++) f.tri(FELT, [ring[0][0], y1, ring[0][1]], [ring[i][0], y1, ring[i][1]], [ring[i + 1][0], y1, ring[i + 1][1]], [0, 1, 0]); };
  const pent = [[4.5, -20], [4.5, -8.4], [4.8, -7.3], [5.4, -6.8], [6.4, -6.6], [13, -6.6], [13, -20]];
  box(pent, TOP, TOP + 2.6); f.row(out(run([4.5, -19.6], [4.5, -8.6]), [9, -13]), 5, TOP + 0.9, 1.9, 1.1, { ...shop, bars: [1, 0], lit: 0.5 });
  box([[29.5, -18], [35, -18], [35, -10], [29.5, -10]], ATTIC, TOP + 2.5);
  const arc = (x, z, rx, rz, a0, a1, k) => Array.from({ length: k + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / k; return [x + Math.cos(a) * rx, z + Math.sin(a) * rz]; });
  box([[57.6, -16], ...arc(61.7, -12, 4.1, 3.8, Math.PI, 0, 10), [65.8, -16]], TOP, TOP + 1.2); box(arc(60.4, -17, 1.75, 2.2, 0, Math.PI * 2 * (15 / 16), 15), ATTIC, TOP + 2.5);
  for (const [a, b, near, far] of [[15.5, 27.5, -3, -13.4], [28.5, 37, -3, -8.6], [38, 55.5, -3, -14]]) for (let x = a; x < b; x += 1.08) { const y = TOP + 0.22; f.quad(PANEL, [x, y - 0.1, near], [x + 0.98, y + 0.08, near], [x + 0.98, y + 0.08, far], [x, y - 0.1, far], [0, 1, 0]); }
}

export default [{ name: 'Centrumhuset', at: [193, 262], origin: [155.2, 286.1], heading: 16.28, door: [-0.6, -12], build: house }];
