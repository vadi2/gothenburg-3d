// Skånegatan 1-3 (White, 2015): four office towers of unequal height with rounded corners, clad in rust-brown panels between narrow upright windows, joined by glazed links.
// Outlines and heights: the city's base map. Roofs (solar panels, white barrel roofs, the terrace): its aerial photo of 2025. Fronts, number of floors and ground floor on Skånegatan:
// photographs by the builder and on Wikimedia Commons (docs/reference/skanegatan.md). Guesses: which panel is glass, the fronts towards the park and the links, the height of the barrels, how the shops are divided.
// Local frame: metres east and south of (1000, 120). Heights are metres above the sea.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { kerb } from './avenyn-parts.js';
import { board, field, ledge, range, DOWN, UP } from './boards.js';
import { counter } from './haga-dragonen.js';

const RUST = paint('#94705c', 0), RUST2 = paint('#a47c62', 0), BAND = paint('#54433c', 0), RIM = paint('#a27364', 0), GLASS = paint('#8b9ea6', 'paneLit'), SHOP = paint('#4d5d63', 'paneLit'), STONE = paint('#6f655f', 'granite');
const FELT = paint('#6b7379', 0), CELLS = paint('#232a36', 0), WHITE = paint('#e9ebea', 0), PALE = paint('#b9b7b0', 'paving'), STEEL = paint('#5b6165', 0), ROOFGLASS = paint('#2f5878', 'pane'), IRON = paint('#2b2e30', 0), CLOTH = paint('#e6e4dc', 0);
const SEA = 4, Y = (s) => s - SEA, LOW = 2, FOOT = 9.9; // FOOT: top of the ground floor
const R = 2.8, ARC = 5;

/** Towers: x, x, z of the northern front at its western and eastern end, the same of the southern one, top, floors above the ground floor. */
const TOWERS = [
  { x: [0.4, 27.8], n: [-0.1, -0.2], s: [27.4, 27.4], top: 35, floors: 7 },
  { x: [31, 53.1], n: [2.35, 0.6], s: [27.1, 27.1], top: 27.8, floors: 5 },
  { x: [6, 28.1], n: [36.7, 36.7], s: [69.6, 69.5], top: 31.4, floors: 6 },
  { x: [31.2, 53.3], n: [42, 41.8], s: [66.7, 69.1], top: 38.65, floors: 8 },
];
const wallAt = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return Object.assign(board(a, u, [u[1], -u[0]]), { len: l }); };
/** A tower's outline as walls, clockwise from its north-western corner seen from above: four straight ones and the arcs between them. */
function wallsOf({ x: [x0, x1], n, s }) {
  const q = [[x0, n[0]], [x1, n[1]], [x1, s[1]], [x0, s[0]]], out = [];
  const cut = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * R) / l, a[1] + ((b[1] - a[1]) * R) / l]; };
  q.forEach((a, i) => {
    const b = q[(i + 1) % 4], c = q[(i + 2) % 4], p0 = cut(b, a), p1 = cut(b, c); // the arc at b, as a curve that leaves both walls along them
    out.push(Object.assign(wallAt(cut(a, b), p0), { side: i }));
    const w = Math.SQRT1_2, at = (t) => { const k = [(1 - t) ** 2, 2 * t * (1 - t) * w, t * t], m = k[0] + k[1] + k[2]; return [0, 1].map((j) => (k[0] * p0[j] + k[1] * b[j] + k[2] * p1[j]) / m); };
    for (let j = 0; j < ARC; j++) out.push(wallAt(at(j / ARC), at((j + 1) / ARC)));
  });
  return out;
}
const WALLS = TOWERS.map(wallsOf);
const ringOf = (walls) => walls.map((P) => { const [x, , z] = P(0, 0); return [x, z]; });

/** Bays of the ground floor on straight walls: [tower, side, bays]; the bays that open. North 0, east 1, south 2, west 3. */
const BAYS = [[1, 1, 5, [1, 3]], [3, 1, 5, [0, 2, 4]], [3, 2, 4, [1]], [2, 2, 4, [1, 3]], [2, 3, 6, []], [0, 3, 5, []], [0, 0, 5, []], [1, 0, 4, [1]], [1, 2, 4, []], [2, 0, 3, []], [0, 2, 4, []], [3, 0, 4, []]];
const bay = (P, n, i) => { const w = P.len / n, t0 = w * i + 0.35, t1 = w * (i + 1) - 0.35, v = (t1 - t0) / 4; return { t0, t1, v, at: (k) => t0 + v * (k + 0.5) }; };
const sideOf = (t, s) => WALLS[t].find((P) => P.side === s);

function build(p, f) {
  const g = f.fine ?? f, level = (P, t) => { const [x, , z] = P(t, 0, 0.6); return SEA + p.ground(x, z); };
  const flat = (hex, x0, x1, z0, z1, s) => f.quad(hex, [x0, Y(s), z0], [x1, Y(s), z0], [x1, Y(s), z1], [x0, Y(s), z1], UP);
  const wall = (P, hex, t0, t1, s0, s1, d = 0) => field(f, P, hex, t0, t1, Y(s0), Y(s1), d);

  TOWERS.forEach(({ x, n, s, top, floors }, k) => {
    const walls = WALLS[k], ring = ringOf(walls), h = (top - 0.35 - FOOT) / floors;
    walls.forEach((P, i) => {
      const L = P.len;
      wall(P, STONE, 0, L, LOW, FOOT); wall(P, RUST, 0, L, FOOT, top + 0.14);
      for (const j of range(floors + 1)) ledge(f, P, BAND, 0, L, Y(FOOT + h * j - 0.02), Y(FOOT + h * j + 0.33), 0.14);
      for (const j of range(floors)) {
        const y0 = FOOT + h * j + 0.38, y1 = FOOT + h * (j + 1) - 0.05, rnd = (q) => hash01(k * 7919 + i * 613 + j * 97 + q);
        if (P.side === undefined) { if (rnd(1) < 0.62) wall(P, GLASS, 0.05, L - 0.05, y0, y1, 0.03); continue; }
        // Glass and panels by turns, each one or two units wide, no two floors alike.
        for (let t = 0.15 + 0.6 * rnd(2), q = 3; t < L - 0.7; q += 2) {
          const w = rnd(q) < 0.45 ? 1.25 : 0.68, e = Math.min(L - 0.1, t + w); wall(P, GLASS, t, e, y0, y1, 0.03); if (w > 1) field(g, P, BAND, t + 0.59, t + 0.66, Y(y0), Y(y1), 0.04);
          const m = rnd(q + 1), gap = m < 0.35 ? 0.62 : m < 0.75 ? 1.2 : 1.8; if (gap > 1 && e + gap < L) wall(P, RUST2, e + 0.04, e + gap / 2, y0, y1, 0.02); t = e + gap;
        }
      }
      // The thin edge of sheet that stands out round the roof.
      ledge(f, P, RIM, -0.1, L + 0.1, Y(top + 0.12), Y(top + 0.24), 0.62); kerb(f, P, RIM, 0, L, Y(top - 0.15), Y(top + 0.24));
    });
    const c = [(x[0] + x[1]) / 2, (n[0] + s[0]) / 2]; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; f.tri(FELT, [c[0], Y(top - 0.12), c[1]], [a[0], Y(top - 0.12), a[1]], [b[0], Y(top - 0.12), b[1]], UP); });
  });

  // Ground floor: panes between piers of grey-brown stone.
  for (const [k, side, n, open] of BAYS) { const P = sideOf(k, side); for (const i of range(n)) {
    const { t0, t1, v, at } = bay(P, n, i), low = Math.max(level(P, t0), level(P, t1)), door = open.includes(i);
    if (FOOT - 0.7 - low < 2.4) continue;
    for (const q of range(4)) { const y = door && q === 1 ? level(P, at(q)) + 0.03 : low + 0.3, [x, , z] = P(at(q), 0, 0); f.window(x, z, P.n[0], P.n[2], Y(y), v - 0.1, FOOT - 0.6 - y, { glass: SHOP, frame: IRON, bar: IRON, fw: 0.06, out: 0.03, bars: [door && q === 1 ? 1 : 0, 1], thick: 0.05 }); }
  } }

  // Roofs. A barrel roof bulges between its western and its eastern end; solar cells lie on its back.
  const barrel = (x0, x1, z0, z1, base, rise, c0, c1) => {
    const N = 10, y = (x) => { const u = (x - x0) / (x1 - x0); return Y(base) + 0.9 + rise * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.8); }, X = range(N + 1).map((i) => x0 + ((x1 - x0) * i) / N);
    for (const i of range(N)) { const [a, b] = [X[i], X[i + 1]], up = [y(a) - y(b), b - a, 0]; f.quad(WHITE, [a, y(a), z0], [b, y(b), z0], [b, y(b), z1], [a, y(a), z1], up); for (const [z, d] of [[z0, -1], [z1, 1]]) f.quad(WHITE, [a, Y(base), z], [b, Y(base), z], [b, y(b), z], [a, y(a), z], [0, 0, d]); }
    for (const [a, d] of [[x0, -1], [x1, 1]]) f.quad(WHITE, [a, Y(base), z0], [a, Y(base), z1], [a, y(a), z1], [a, y(a), z0], [d, 0, 0]);
    const C = range(5).map((i) => c0 + ((c1 - c0) * i) / 4); for (const i of range(4)) { const [a, b] = [C[i], C[i + 1]], l = (v) => y(v) + 0.09; f.quad(CELLS, [a, l(a), z0 + 0.4], [b, l(b), z0 + 0.4], [b, l(b), z1 - 0.4], [a, l(a), z1 - 0.4], [l(a) - l(b), b - a, 0]); }
  };
  /** Rows of solar panels over the whole width, a slit between two. */
  const cells = (x0, x1, z0, z1, s) => { const n = Math.round((x1 - x0) / 1.2), w = (x1 - x0) / n; for (const i of range(n)) flat(CELLS, x0 + w * i + 0.06, x0 + w * (i + 1) - 0.06, z0, z1, s); };
  const [A, B, C, D] = TOWERS.map((t) => t.top + 0.1);
  cells(2.6, 7.4, 1.2, 10.2, A); cells(2.6, 7.4, 10.6, 26, A); cells(7.8, 25.4, 1.2, 6, A); cells(7.8, 20.6, 20.8, 26, A); cells(20.6, 25.4, 22.4, 26, A); barrel(11.2, 27.3, 9.5, 18.5, 34.9, 2.2, 16.5, 23.4);
  cells(38.6, 51.2, 3.4, 7.8, B); cells(33.6, 43, 18.4, 25.6, B); cells(43, 51.4, 17, 25.6, B); barrel(34.2, 48.2, 9.2, 15.9, 27.7, 2, 36.7, 43.4); p.box(3, 2.2, 5.8, WHITE, 32.7, Y(27.7) + 1.1, 12.6);
  cells(7.7, 15.3, 38.2, 48.9, C); cells(15.3, 17.9, 38.2, 41.5, C); cells(15.3, 17.9, 45.4, 48.9, C); cells(17.9, 25.7, 38.2, 48.9, C); barrel(11.4, 26.4, 52.2, 59.5, 31.3, 2, 16.5, 23.2);
  cells(33, 48.6, 43.8, 47.4, D); cells(48.6, 51.2, 43.8, 49.2, D); cells(36.2, 41.4, 60, 65, D); cells(41.4, 51.7, 60, 66.8, D); barrel(32.2, 48.2, 50.2, 58.9, 38.5, 2.2, 36.5, 43.3);
  // The terrace on the south-western tower, its screens of glass and parasols.
  flat(PALE, 7.4, 26.7, 59.6, 67.6, C - 0.05); for (const [a, b] of [[[7.4, 59.8], [7.4, 67.6]], [[7.4, 67.6], [26.7, 67.6]], [[26.7, 67.6], [26.7, 59.8]]]) { const P = wallAt(a, b), m = Math.round(P.len / 2.4); field(g, P, STEEL, 0, P.len, Y(C + 1.05), Y(C + 1.12)); kerb(g, P, STEEL, 0, P.len, Y(C + 1.05), Y(C + 1.12)); for (const i of range(m + 1)) p.box(0.05, 1.1, 0.05, STEEL, a[0] + ((b[0] - a[0]) * i) / m, Y(C) + 0.55, a[1] + ((b[1] - a[1]) * i) / m); }
  for (const [x, z] of [[17.6, 61], [20.2, 62], [22.6, 61.2], [24.6, 60.8], [15, 63.8], [19, 64], [22.2, 64.4], [20.6, 67]]) { const y = Y(C) + 2.3, o = range(6).map((i) => [x + 1.25 * Math.cos((i * Math.PI) / 3), z + 1.25 * Math.sin((i * Math.PI) / 3)]); o.forEach((a, i) => { const b = o[(i + 1) % 6]; f.tri(CLOTH, [x, y + 0.45, z], [a[0], y, a[1]], [b[0], y, b[1]], UP); f.tri(CLOTH, [x, y + 0.4, z], [a[0], y, a[1]], [b[0], y, b[1]], DOWN); }); p.box(0.06, 2.6, 0.06, STEEL, x, Y(C) + 1.3, z); }

  // Links. Between the western towers over the whole height, between the pairs a narrow glazed joint, in the middle a low hall under glass.
  const link = (x0, x1, z0, z1, s0, s1, faces, hex = GLASS) => {
    flat(PALE, x0, x1, z0, z1, s1); if (s0 > 5) f.quad(BAND, [x0, Y(s0), z0], [x1, Y(s0), z0], [x1, Y(s0), z1], [x0, Y(s0), z1], DOWN);
    for (const side of faces) {
      const P = [wallAt([x0, z0], [x1, z0]), wallAt([x1, z0], [x1, z1]), wallAt([x1, z1], [x0, z1]), wallAt([x0, z1], [x0, z0])][side], n = Math.max(1, Math.round((s1 - s0) / 3.55)), m = Math.max(1, Math.round(P.len / 1.5));
      wall(P, hex, 0, P.len, s0, s1); for (const j of range(n + 1)) { const y = Math.min(s1 - 0.3, s0 + ((s1 - s0) * j) / n); ledge(f, P, STEEL, 0, P.len, Y(y), Y(y + 0.42), 0.06); } for (const i of range(m + 1)) { const t = Math.min(P.len - 0.08, (P.len * i) / m); field(g, P, IRON, t, t + 0.08, Y(s0), Y(s1), 0.05); }
    }
  };
  link(9.4, 24.8, 27.2, 36.9, FOOT, 31.25, [1, 3]); link(13.9, 24.8, 27.2, 36.9, LOW, FOOT + 0.05, [1, 3], SHOP);
  link(27.6, 31.2, 5, 25, LOW, 27.6, [0, 2]); link(27.9, 31.4, 47.5, 64.1, LOW, 31.35, [0, 2]);
  link(24.8, 47.8, 27, 42.2, LOW, 13.4, [1], SHOP); flat(ROOFGLASS, 27, 41, 32.5, 39, 13.46); for (const i of range(8)) flat(STEEL, 27 + 2 * i - 0.05, 27 + 2 * i + 0.05, 32.5, 39, 13.49);
}

export default [{
  name: 'Offices, Skånegatan 1-3', at: [1015, 175], also: [[1020, 145]], origin: [1000, 120], heading: 0, sea: SEA - 0.15, build, fine: true, solids: [[[13.9, 27.2], [24.8, 27.2], [24.8, 36.9], [13.9, 36.9]]],
  shops: BAYS.flatMap(([k, side, n, open]) => open.map((i) => { const P = sideOf(k, side), { at } = bay(P, n, i), e = { a: [P(0, 0)[0], P(0, 0)[2]], b: [P(P.len, 0)[0], P(P.len, 0)[2]], len: P.len, n: [P.n[0], P.n[2]] };
    return counter(e, [0, 2, 3].map(at), at(1), Y(FOOT - 0.6), Y(FOOT), false, { y: Y(FOOT - 0.3), out: 0.1 }); })),
}];
