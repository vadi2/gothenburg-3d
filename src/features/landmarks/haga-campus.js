// The university by Sprängkullsgatan: Dragonen, with its hollow front of red brick over two floors of glass between concrete piers, and the
// long lower wing down to Pilgatan with the lecture halls behind it. Storeys, windows, piers and colours are read off the owner's photo of
// the front (docs/reference/haga-campus.md), heights measured in it against a passer-by; the roofs are read off the city's aerial photo of 2025.
// Guesses: the walls towards the yards, the wing's front beyond its first bay, and how high the halls are.
// Its own frame: x east, z south, less the origin of each part.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, edges } from './facade.js';
import { onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
const BRICK = paint('#8a6a5e', 'brick'), STONE = paint('#9b9c99', 'step'), PALE = flat('#d3cec1'), SHEET = paint('#8a544a', 'copper'), TILES = paint('#97695a', 'copper');
const FRAME = flat('#55737f'), DARK = flat('#2c3234'), PIPE = flat('#a5703c'), GLASS_BAR = flat('#b7bdbd');
const LIFT = 3.05; // from floor to floor

const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const from = (o) => (x, z) => [x - o[0], z - o[1]];
/** The wall from a to b that looks away from `inner`. */
const side = (a, b, inner) => edges([a, b, inner])[0];

/** `n` + 1 points along the circle through three points. */
function arc(a, m, b, n) {
  const d = 2 * (a[0] * (m[1] - b[1]) + m[0] * (b[1] - a[1]) + b[0] * (a[1] - m[1])), q = [a, m, b].map((v) => v[0] ** 2 + v[1] ** 2);
  const x = (q[0] * (m[1] - b[1]) + q[1] * (b[1] - a[1]) + q[2] * (a[1] - m[1])) / d, z = (q[0] * (b[0] - m[0]) + q[1] * (a[0] - b[0]) + q[2] * (m[0] - a[0])) / d;
  const r = Math.hypot(a[0] - x, a[1] - z), t0 = Math.atan2(a[1] - z, a[0] - x);
  let t1 = Math.atan2(b[1] - z, b[0] - x);
  if (t1 - t0 > Math.PI) t1 -= 2 * Math.PI; else if (t1 - t0 < -Math.PI) t1 += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / n; return [x + Math.cos(t) * r, z + Math.sin(t) * r]; });
}

/** Roof over the strip between two lines of as many points: `profile` = [metres in from the first line, height], and [null, height] on the second. */
function strip(f, front, back, profile, hexes) {
  const at = (i, [d, y]) => { const a = front[i], b = back[i], [x, z] = d === null ? b : lerp(a, b, d / Math.hypot(b[0] - a[0], b[1] - a[1])); return [x, y, z]; };
  for (let i = 0; i + 1 < front.length; i++) for (let k = 0; k + 1 < profile.length; k++) {
    const out = [front[i][0] - back[i][0], front[i][1] - back[i][1]], l = Math.hypot(...out), rise = profile[k + 1][1] - profile[k][1], s = rise > 0 ? 1 : -1;
    f.quad(hexes[k], at(i, profile[k]), at(i + 1, profile[k]), at(i + 1, profile[k + 1]), at(i, profile[k + 1]), [(out[0] / l) * s * Math.abs(rise), 0.5, (out[1] / l) * s * Math.abs(rise)]);
  }
}
/** The end of such a roof: brick from `y0` up to the profile, across from a to b. */
function gable(f, a, b, profile, y0, n) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), P = profile.map(([d, y]) => { const [x, z] = lerp(a, b, d === null ? 1 : Math.max(0, d) / L); return [x, y, z]; });
  for (let i = 0; i + 1 < P.length; i++) f.quad(BRICK, [P[i][0], y0, P[i][2]], [P[i + 1][0], y0, P[i + 1][2]], P[i + 1], P[i], n);
}

const window2 = (w, reveal = BRICK) => (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { depth: 0.14, n: t1 - t0 > 2 ? 3 : t1 - t0 > 1.2 ? 2 : 1, frame: FRAME, bar: 0.09, reveal, blinds: 0.5 });

/** A narrow piece of wall by the stairs: stone to the first floor, then brick with a window in every storey. */
function stair(f, e, foot, top, seed) {
  const w = onWall(f, e, 0, seed), L = e.len, wide = L > 3.4 ? 2.2 : L > 2.2 ? 1.1 : 0;
  w.quad(STONE, 0, L, foot, 2.75);
  const rows = [0, 1, 2, 3].map((k) => (wide > 2 ? [3.85 + LIFT * k, 5.4 + LIFT * k] : [3.4 + LIFT * k, 5.4 + LIFT * k]));
  w.grid(BRICK, 2.75, top, wide ? w.cols(1, wide) : [], rows, window2(w));
  w.box(PALE, 0, L, top - 0.45, top, 0, 0.3);
}

const D = [-377, 1058], W = [-386, 1108];
const EAVE = 16.4, FOOT = 6.8;

function dragonen(p, f, drop) {
  const q = from(D), low = -drop, inner = q(-386, 1056), A = q(-371.2, 1041.3), B = q(-376.6, 1074.4), bow = arc(A, q(-377.1, 1058.3), B, 14);
  const NW = q(-389.9, 1032.4), NE = q(-373.2, 1032.7), FOLD = q(-373.9, 1038.3), SW = q(-397.4, 1077.1), SE = q(-379.1, 1081.8);
  // The hollow front: fourteen windows a storey, two to every bay of the glass below
  for (let i = 0; i < 14; i++) {
    const e = side(bow[i], bow[i + 1], inner), w = onWall(f, e, 0, 40 + i), L = e.len, first = i % 2 === 0, l = first ? 0.38 : 0, r = first ? L : L - 0.38, door = i === 6 || i === 7;
    w.quad(STONE, 0, L, low, 0.12); w.quad(STONE, first ? 0 : r, first ? l : L, 0.12, 6.15); w.quad(STONE, 0, L, 6.15, FOOT); w.quad(PALE, l, r, 2.8, 4.05, -0.1);
    w.pane(l, r, 0.12, 2.8, { shop: true, n: 2, depth: 0.35, frame: DARK, rails: door ? [2.2] : [] }); w.pane(l, r, 4.05, 6.15, { shop: true, n: 2, depth: 0.35, frame: DARK });
    w.box(STONE, first ? 0 : r, first ? l : L, 0.12, 6.15, -0.35, 0.02);
    w.grid(BRICK, FOOT, EAVE - 0.5, w.cols(1, 1.6), [0, 1, 2].map((k) => [7.75 + LIFT * k, 9.2 + LIFT * k]), window2(w));
    w.box(PALE, 0, L, EAVE - 0.5, EAVE, 0, 0.35, false);
    if (i === 4 || i === 10) w.box(PIPE, -0.05, 0.05, 0.1, EAVE - 0.5, 0.02, 0.13);
    if (door) w.box(DARK, 0, L, 2.72, 2.95, 0, 1.7);
  }
  // The stairs at both ends, in a fold of the wall. The brick wall from the northern fold to the plaster is lower: sprangkullsgatan-17.js has it, and this house looks over its roof.
  const north = [FOLD, q(-373.7, 1039.7), A], south = [B, q(-379.5, 1075), q(-379.2, 1077.5), q(-378, 1077.9), SE];
  edges([...north, ...south, SW, NW]).forEach((e, i) => { if (i !== north.length - 1 && i < north.length + south.length - 1) stair(f, e, low, EAVE, 70 + i); });
  { const w = onWall(f, side(NE, FOLD, inner), 0, 75); w.quad(BRICK, 0, w.len, 11, EAVE); w.box(PALE, 0, w.len, EAVE - 0.45, EAVE, 0, 0.3); }
  // Towards the yards, and both ends
  for (const [a, b, seed] of [[NW, NE, 1], [SW, NW, 2], [SE, SW, 3]]) {
    const e = side(a, b, inner), w = onWall(f, e, 0, seed, seed > 1);
    w.quad(STONE, 0, e.len, low, 0.8);
    w.grid(BRICK, 0.8, EAVE, seed === 1 ? w.cols(2, 1.6, 0, 5.1) : w.cols(Math.round(e.len / 3.2), 1.6), /* no. 17 stands before the rest of the northern wall */ [0, 1, 2, 3, 4].map((k) => [1.6 + LIFT * k, 3.05 + LIFT * k]), window2(w));
  }
  // Roof: a skirt of sheet, the wall of the attic behind it along the hollow front, and tiles down to the yard
  const plain = [[-0.45, EAVE], [4, 17], [8, 17.9], [null, EAVE]], high = [[-0.45, EAVE], [3.6, 16.9], [3.7, 18.6], [11, 19], [11.1, 17.6], [null, EAVE]];
  const back = (n, k0, k1) => Array.from({ length: n + 1 }, (_, i) => lerp(NW, SW, k0 + ((k1 - k0) * i) / n)), n = back(2, 0, 0.18), s = back(1, 0.86, 1);
  strip(f, bow, back(14, 0.18, 0.86), high, [SHEET, SHEET, SHEET, SHEET, TILES]);
  strip(f, [NE, FOLD, A], n, plain, [SHEET, TILES, TILES]); strip(f, [B, SE], s, plain, [SHEET, TILES, TILES]);
  gable(f, NE, NW, plain, EAVE - 0.1, [0, 0, -1]); gable(f, SE, SW, plain, EAVE - 0.1, [0, 0, 1]);
  for (const [a, b, z] of [[A, n[2], -1], [B, s[0], 1]]) gable(f, a, b, high.slice(2, 4), 16.4, [0, 0, z]);
  // Portholes in the attic, three of them
  for (const i of [3, 7, 11]) { const b = back(14, 0.18, 0.86)[i], a = bow[i], l = Math.hypot(a[0] - b[0], a[1] - b[1]), [x, z] = lerp(a, b, 3.6 / l); p.disc(0.42, GLASS_BAR, x, 17.8, z, (a[0] - b[0]) / l, (a[1] - b[1]) / l, 0.1); p.disc(0.32, UNLIT, x, 17.8, z, (a[0] - b[0]) / l, (a[1] - b[1]) / l, 0.14); }
}

/** The wing along the street, 54 m, with the halls behind it. */
function wing(p, f, drop) {
  const q = from(W), low = -drop, TOP = 12.8, HALL = 10.6, YARD = 7.6, N = q(-379.1, 1081.8), S = q(-394.5, 1134.1), n = q(-390.7, 1078.8), s = q(-406.2, 1131.4), inner = q(-405, 1105);
  { const e = side(N, S, inner), w = onWall(f, e, 0, 90), bays = 16, step = e.len / bays;
    w.quad(STONE, 0, e.len, low, 0.15);
    w.grid(STONE, 0.15, 2.95, w.cols(bays, step - 0.9), [[0.15, 2.5]], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { shop: true, n: 2, depth: 0.25, frame: DARK, reveal: STONE, rails: [2.1] }));
    w.grid(BRICK, 2.95, TOP - 0.45, w.cols(bays, 2.1), [0, 1, 2].map((k) => [3.95 + LIFT * k, 5.45 + LIFT * k]), window2(w));
    w.box(PALE, 0, e.len, TOP - 0.45, TOP, 0, 0.35);
    for (let k = 4; k < bays; k += 4) w.box(PIPE, k * step - 0.05, k * step + 0.05, 0.1, TOP - 0.45, 0.02, 0.13); }
  { const e = side(S, s, inner), w = onWall(f, e, 0, 91);
    w.quad(STONE, 0, e.len, low, 0.9); w.grid(STONE, 0.9, 2.95, w.cols(3, 2.1), [[1.1, 2.5]], window2(w, STONE)); w.grid(BRICK, 2.95, TOP, w.cols(3, 2.1), [0, 1, 2].map((k) => [3.95 + LIFT * k, 5.45 + LIFT * k]), window2(w)); }
  const roof = [[-0.45, TOP], [6.2, 15.8], [null, 13]];
  strip(f, [N, S], [n, s], roof, [SHEET, TILES]);
  gable(f, S, s, roof, TOP - 0.1, [0, 0, 1]); gable(f, N, n, roof, TOP - 0.1, [0, 0, -1]);
  for (const e of [side(n, s, N)]) f.quad(BRICK, [e.a[0], YARD, e.a[1]], [e.b[0], YARD, e.b[1]], [e.b[0], 13, e.b[1]], [e.a[0], 13, e.a[1]], [e.n[0], 0, e.n[1]]);
  // Everything behind it stands on the map's outline; the halls rise out of that
  const rear = [s, q(-423.9, 1127.3), q(-425, 1131), q(-429.6, 1129.9), q(-426.7, 1118.7), q(-436.1, 1116.8), q(-435.6, 1114.8), q(-441.8, 1113.5), q(-441.2, 1110.5), q(-439, 1111.1), q(-438.6, 1108.9), q(-425.5, 1112.2), q(-424.5, 1108.7), q(-429, 1107.3), q(-427.1, 1101.1), q(-422.6, 1102.4), q(-420, 1093.9), q(-426.8, 1092), q(-425.9, 1088.7), q(-427.5, 1088.2), q(-426.4, 1084.4), q(-424.8, 1084.7), q(-423.8, 1081.3), q(-417, 1083.2), q(-411.8, 1063.2), q(-395.7, 1066.6), q(-397.4, 1077.1), n];
  p.prism(rear, 6.8, YARD, BRICK, SHEET);
  edges(rear).forEach((e, i) => {
    if (i === rear.length - 1) return;
    const w = onWall(f, e, 0, 100 + i, i > 0);
    w.quad(STONE, 0, e.len, low, 0.8);
    w.grid(BRICK, 0.8, 6.9, e.len > 3 ? w.cols(Math.round(e.len / 3.6), 1.6) : [], [[1.7, 3.15], [4.75, 6.2]], window2(w));
  });
  const hall = [q(-413.5, 1083), n, s, q(-423.6, 1127.2)], skirt = hall.map((v, i) => (i === 0 || i === 3 ? [v[0] - (i ? 0.2 : 2.6), v[1]] : v));
  f.walls(hall, 6.9, HALL, BRICK); f.quad(SHEET, ...hall.map(([x, z]) => [x, HALL, z]), UP);
  f.quad(TILES, [skirt[0][0], YARD, skirt[0][1]], [skirt[3][0], YARD, skirt[3][1]], [hall[3][0], HALL + 0.05, hall[3][1]], [hall[0][0], HALL + 0.05, hall[0][1]], [-1, 0.6, 0]);
  // The glass roof over the light yard
  { const [cx, cz] = q(-396.5, 1111), r = 3.4, T = 14.6, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + a * r * 0.96 - b * r * 0.28, cz + a * r * 0.28 + b * r * 0.96]), tip = [cx, T + 2.1, cz];
    f.walls(c, HALL, T, BRICK);
    for (const e of edges(c)) { f.tri(UNLIT, [e.a[0], T, e.a[1]], [e.b[0], T, e.b[1]], tip, [e.n[0], 1, e.n[1]]);
      for (let k = 0; k < 4; k++) { const m = lerp(e.a, e.b, k / 4), m2 = lerp(e.a, e.b, k / 4 + 0.018), up = (v) => { const h = lerp(v, [cx, cz], 1); return [h[0], tip[1] + 0.05, h[1]]; }; f.tri(GLASS_BAR, [m[0], T + 0.05, m[1]], [m2[0], T + 0.05, m2[1]], up(m), [e.n[0], 1, e.n[1]]); } } }
}

export default [
  { name: 'Dragonen', at: [-385, 1056], origin: D, heading: 0, door: [2, 0], gates: false, fine: true, build: dragonen },
  { name: 'Dragonen, the wing by Pilgatan', at: [-395, 1100], origin: W, heading: 0, door: [2.5, 0], gates: false, fine: true, build: wing },
];
