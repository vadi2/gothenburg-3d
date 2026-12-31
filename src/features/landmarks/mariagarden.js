// Mariagården by Fattighusån: the city's poorhouse, rebuilt in 1767 to drawings by Bengt Wilhelm Carlberg. A timber house of two floors in an L, red boards with battens between white
// pilasters, a steep hipped roof of tiles, and a lower wing of two floors with a low entrance in the east.
// After docs/reference/poorhouse-and-workhouse.md: the measured drawings of all four sides in the owner's care plan of 2020 and photographs, only looked at.
// Guesses: the pattern cut into the railings is simplified, the width of the low entrance in the corner. Left out: the ladders and the gangway of the fire escape, vents and small hatches on the roof.
// Local frame: x along the long side to the east, z towards the yard and the canal; the corner by Lilla Stampgatan at 0, 0. y = 0 lies 3.7 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, sheet, skylight, wallTo } from './lilla-torget.js';
import { face } from './wernerska-villan.js';

const RED = paint('#8e463f', 'battens'), BOARD = paint('#88443d', 0), WHITE = paint('#d6d3c8', 0), CAP = paint('#c3bfb2', 0), FOOT = paint('#96928a', 'ochre'), TILE = paint('#a35a40', 'tile'), RIDGE_TILE = paint('#96523b', 0), YELLOW = paint('#a8935a', 'brick'), CLAY = paint('#8f4a38', 'brick'), LID = paint('#8b7a60', 0), METAL = paint('#874640', 0), PLANK = paint('#8f897c', 'wood'), RAIL = paint('#b9b3a3', 0), HOLE = paint('#3b2422', 0), LEAF = paint('#cfccc0', 'wood');
const L = 47.8, T = 11, S = 22.2, F = 0.75, EAVE = F + 6.7, TOP = F + 11.6, OVER = 0.45, END = 5.4, K = (TOP - EAVE) / (T / 2 + OVER);
const RING = [[0, 0], [L, 0], [L, T], [T, T], [T, S], [0, S]], X1 = 54.9, Z1 = 5.9, LOW = F + 4.1, PEAK = F + 6.25;

/** A window of two leaves: `cols` panes across, `rows` down, a post in the middle and a crossbar `above` rows from the top. */
export function light(f, w, u, y, wide, h, { trim, cols = 4, rows = 5, above = 2, fw = 0.12, out = 0.06, thin = 0.017, post = 0.1, lit = 0.4, depth = 0.1 }) {
  f.window(...w.P(u), ...w.n, y, wide, h, { frame: trim, bar: trim, fw, out, depth, bars: [cols - 1, rows - 1], thick: thin, lit });
  const v = y + (h * (rows - above)) / rows, bar = (size, y0, y1, d) => f.fine.block(...w.P(u, -depth), ...w.n, size, y0, y1, d, trim); if (post) bar(post, y, y + h, 0.05); if (above) bar(wide, v - 0.045, v + 0.045, 0.06);
}
const UP2 = F + 4.02, ONE = F + 0.86;
/** The window of the house, with its ledge above and below. */
function window(f, w, u, y) { light(f, w, u, y, 1.24, 1.62, { trim: WHITE }); w.bl(u, 1.62, y + 1.74, y + 1.81, 0.12, CAP); w.fi(u, 1.56, y - 0.19, y - 0.12, 0.11, WHITE); }
/** One side: `lights` where windows of both floors stand, `upper` those of the upper floor only, `piers` the pilasters between them. */
function side(f, w, lights, piers, { upper = [], ends = [1, 1] } = {}) {
  for (const u of lights) window(f, w, u, ONE), window(f, w, u, UP2); for (const u of upper) window(f, w, u, UP2);
  for (const [u, wide] of [...piers.map((v) => [v, 0.36]), ...(ends[0] ? [[0.24, 0.48]] : []), ...(ends[1] ? [[w.len - 0.24, 0.48]] : [])]) { w.bl(u, wide, F, EAVE - 0.5, 0.11, WHITE); w.bl(u, wide + 0.14, EAVE - 0.62, EAVE - 0.5, 0.17, WHITE); w.fi(u, wide + 0.06, EAVE - 0.72, EAVE - 0.68, 0.13, CAP); }
}
/** A railing of red boards with a pattern cut into them, between pale posts; from [x, z, foot] to the other end. */
function railing(f, a, b, h = 0.85) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [t[1], -t[0]], P = (u, y, d) => [a[0] + t[0] * u + n[0] * d, a[2] + ((b[2] - a[2]) * u) / len + y, a[1] + t[1] * u + n[1] * d], k = Math.max(1, Math.round(len / 1.6));
  for (const s of [-1, 1]) {
    const N = [n[0] * s, 0, n[1] * s], q = (u0, u1, y0, y1, d, hex, to = f) => to.quad(hex, P(u0, y0, d * s), P(u1, y0, d * s), P(u1, y1, d * s), P(u0, y1, d * s), N);
    q(0, len, 0.12, h - 0.06, 0.015, BOARD); q(0, len, h - 0.07, h, 0.05, RAIL); q(0, len, 0.06, 0.13, 0.04, RAIL);
    for (let i = 0, m = Math.round(len / 0.2); i < m; i++) { const u = ((i + 0.5) * len) / m, y = h * 0.5; f.fine.quad(HOLE, P(u, y - 0.22, 0.02 * s), P(u + 0.045, y, 0.02 * s), P(u, y + 0.22, 0.02 * s), P(u - 0.045, y, 0.02 * s), N); }
  }
  f.quad(RAIL, P(0, h, -0.05), P(len, h, -0.05), P(len, h, 0.05), P(0, h, 0.05), [0, 1, 0]);
  for (let i = 0; i <= k; i++) { const [x, y, z] = P((len * i) / k, 0, 0); f.walls([[x - 0.045, z - 0.045], [x + 0.045, z - 0.045], [x + 0.045, z + 0.045], [x - 0.045, z + 0.045]], y - 0.35, y + h + 0.03, RAIL); }
}
/** Double door with glass above, white like its frame. */
const door = (f, w, u, y, wide, h) => f.window(...w.P(u), ...w.n, y, wide, h, { frame: WHITE, bar: LEAF, fw: 0.13, out: 0.07, glass: LEAF, bars: [1, 1], panes: true, fan: false, depth: 0.12 });
/** Small roof of sheet over a door on two carved brackets. */
function canopy(f, w, u, wide, y, d) {
  f.quad(METAL, w.at(u - wide / 2, y + 0.45), w.at(u + wide / 2, y + 0.45), w.at(u + wide / 2, y, d), w.at(u - wide / 2, y, d), [0, 1, 0]); f.quad(WHITE, w.at(u - wide / 2, y + 0.38), w.at(u + wide / 2, y + 0.38), w.at(u + wide / 2, y - 0.07, d), w.at(u - wide / 2, y - 0.07, d), DOWN); f.quad(METAL, w.at(u - wide / 2, y - 0.08, d), w.at(u + wide / 2, y - 0.08, d), w.at(u + wide / 2, y, d), w.at(u - wide / 2, y, d), w.N3);
  for (const s of [-1, 1]) { const v = u + s * (wide / 2 - 0.16); for (const e of [-1, 1]) sheet(f, WHITE, [w.at(v + e * 0.04, y - 0.75), w.at(v + e * 0.04, y + 0.36), w.at(v + e * 0.04, y - 0.06, d - 0.12), w.at(v + e * 0.04, y - 0.2, d - 0.16)], [-w.n[1] * e, 0, w.n[0] * e]); f.quad(WHITE, w.at(v - 0.04, y - 0.75), w.at(v + 0.04, y - 0.75), w.at(v + 0.04, y - 0.2, d - 0.16), w.at(v - 0.04, y - 0.2, d - 0.16), [w.n[0], -1, w.n[1]]); }
}
/** Platform of planks before a door, `wide` by `deep`, with as many steps at its front as the ground asks for; how many. */
function landing(f, w, u, wide, deep, y, drop) { const steps = Math.max(1, Math.ceil((y - f.threshold(...w.P(u, deep + 0.5), ...w.n, wide)) / 0.18) - 1); w.bl(u, wide, -drop, y, deep, PLANK); for (let i = 1; i <= steps; i++) f.block(...w.P(u, deep), ...w.n, wide - 0.3, -drop, y - i * 0.17, i * 0.32, PLANK); return steps; }

function walls(p, f, drop) {
  f.walls(RING, F, EAVE, RED); f.band(RING, -drop, F, 0.05, FOOT); f.band(RING, F, F + 0.14, 0.08, BOARD); f.band(RING, EAVE - 0.5, EAVE - 0.3, 0.1, WHITE); f.band(RING, EAVE - 0.3, EAVE - 0.14, 0.2, CAP); f.band(RING, EAVE - 0.14, EAVE, OVER + 0.02, WHITE);
  const north = face(f, [0, 0], [L, 0]), west = face(f, [0, S], [0, 0]), south = face(f, [T, S], [0, S]), yard = face(f, [L, T], [T, T]), inner = face(f, [T, T], [T, S]), east = face(f, [L, 0], [L, T]);
  // To the north: nine axes, one of them a door with a balcony over it.
  side(f, north, [4, 13.8, 19.1, 24.2, 29.3, 34.1, 39.2, 44.5], [5.6, 10.6, 17.4, 22.3, 27.1, 31.5, 36.2, 41.1]);
  door(f, north, 8.9, F + 0.02, 1.3, 2.45); door(f, north, 8.9, F + 3.25, 1.3, 2.3); north.bl(8.9, 1.7, F + 5.68, F + 5.76, 0.14, CAP);
  const steps = landing(f, north, 8.9, 1.7, 0.9, F, drop), zs = -0.85 - steps * 0.32, ys = F + 0.8 - steps * 0.17; for (const s of [-1, 1]) railing(f, [8.9 + s * 0.85, -0.05, F], [8.9 + s * 0.85, -0.88, F]), p.limb([8.9 + s * 0.8, F + 0.85, -0.9], [8.9 + s * 0.8, ys, zs], 0.035, 0.035, RAIL, 4), p.limb([8.9 + s * 0.8, ys + 0.02, zs], [8.9 + s * 0.8, -drop, zs], 0.045, 0.045, RAIL, 4);
  north.out(8.9, 1.9, F + 3.02, F + 3.22, 0, 1.1, WHITE); for (const s of [-1, 1]) { p.limb([8.9 + s * 0.8, F + 2.05, -0.06], [8.9 + s * 0.8, F + 3.04, -0.95], 0.05, 0.05, WHITE, 4); railing(f, [8.9 + s * 0.9, -0.03, F + 3.22], [8.9 + s * 0.9, -1.05, F + 3.22], 0.95); } railing(f, [8, -1.05, F + 3.22], [9.8, -1.05, F + 3.22], 0.95);
  // To the street in the west seven axes, a pilaster between every two; the south gable is blind. (u runs from the south.)
  side(f, west, [1.8, 4.9, 8, 11.1, 14.45, 17.6, 20.5], [3.4, 6.4, 9.55, 12.8, 16, 19]); side(f, south, [], [T / 2]);
  // The yard: ten axes and the door under its little roof. (u runs from the east.)
  const e = (x) => L - x; side(f, yard, [12.4, 15.5, 18.6, 21.9, 25.2, 33, 36.1, 39.3, 42.5, 45.9].map(e), [14, 17.2, 20.5, 23.8, 27.2, 31.3, 34.5, 37.6, 40.9].map(e), { upper: [e(29.3)], ends: [1, 0] });
  door(f, yard, e(29.3), F + 0.02, 1.35, 2.35); for (const s of [-1, 1]) light(f, yard, e(29.3) + s * 1.2, F + 1.05, 0.55, 1.2, { trim: WHITE, cols: 2, rows: 3, above: 0, post: 0 }); canopy(f, yard, e(29.3), 3.5, F + 2.7, 1.2);
  landing(f, yard, e(29.45), 2.7, 1.5, F, drop); railing(f, [28.1, T + 0.05, F], [28.1, T + 1.45, F]); ramp(f, [30.8, T + 0.15], [35.4, T + 0.15], 1.3, drop, p);
  // The side of the west wing towards the yard: three axes and the door.
  side(f, inner, [1.1, 7, 9.3], [5.15], { upper: [3.9], ends: [0, 1] }); door(f, inner, 3.9, F + 0.02, 1.35, 2.35); canopy(f, inner, 3.9, 2.4, F + 2.65, 1);
  landing(f, inner, 3.75, 2.1, 1.7, F, drop); railing(f, [T + 0.05, T + 2.7, F], [T + 1.65, T + 2.7, F]); ramp(f, [T + 0.3, T + 4.8], [T + 0.3, T + 9.4], 1.3, drop, p);
  side(f, east, [], [], { ends: [0, 1] }); east.bl(0.24, 0.48, LOW + 0.3, EAVE - 0.5, 0.11, WHITE); // the corner over the low wing's roof
  for (const [w, u] of [[north, 0.62], [north, L - 0.62], [north, 31.95], [west, 0.62], [west, S - 0.62], [yard, L - T - 0.12], [yard, L - 23.4], [inner, 11.2 - 0.62]]) f.drain(w, u, F + 0.2, EAVE - 0.1, { hex: WHITE, out: 0.1 });
}
/** A ramp along a wall, falling from `a` to `b`, `wide` metres to the left of that way, with a railing on its open side. */
function ramp(f, a, b, wide, drop, p) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = t[0] ? [0, 1] : [1, 0], q = (u, d, y) => [a[0] + t[0] * u + n[0] * d, y, a[1] + t[1] * u + n[1] * d], end = p.ground(b[0] + n[0] * wide / 2, b[1] + n[1] * wide / 2) + 0.05;
  f.quad(PLANK, q(0, 0, F), q(len, 0, end), q(len, wide, end), q(0, wide, F), [0, 1, 0]); f.quad(PLANK, q(0, 0, -drop), q(len, 0, -drop), q(len, 0, end), q(0, 0, F), [-n[0], 0, -n[1]]); f.quad(PLANK, q(0, wide, -drop), q(len, wide, -drop), q(len, wide, end), q(0, wide, F), [n[0], 0, n[1]]); f.quad(PLANK, q(len, 0, -drop), q(len, wide, -drop), q(len, wide, end), q(len, 0, end), [t[0], 0, t[1]]);
  const A = q(0, wide - 0.06, F), B = q(len, wide - 0.06, end); railing(f, [A[0], A[2], A[1]], [B[0], B[2], B[1]]);
}

function roofs(p, f) {
  const o = OVER, m = T / 2, y = EAVE, t = TOP, q = (x, h, z) => [x, h, z], NW = q(-o, y, -o), NE = q(L + o, y, -o), SE = q(L + o, y, T + o), V = q(T + o, y, T + o), WE = q(T + o, y, S + o), WS = q(-o, y, S + o), A = q(m, t, m), B = q(L - END, t, m), C = q(m, t, S - END);
  f.quad(TILE, NW, NE, B, A, [0, 1, -1]); f.tri(TILE, NE, SE, B, [1, 1, 0]); f.quad(TILE, SE, V, A, B, [0, 1, 1]); f.quad(TILE, V, WE, C, A, [1, 1, 0]); f.tri(TILE, WE, WS, C, [0, 1, 1]); f.quad(TILE, WS, NW, A, C, [-1, 1, 0]);
  for (const [a, b] of [[A, B], [A, C], [A, NW], [B, NE], [B, SE], [C, WE], [C, WS]]) p.limb([a[0], a[1] + 0.02, a[2]], [b[0], b[1] + 0.02, b[2]], 0.13, 0.13, RIDGE_TILE, 5);
  p.limb([V[0], V[1] + 0.05, V[2]], [A[0], A[1] - 0.02, A[2]], 0.07, 0.07, METAL, 4);
  const at = (d) => y + K * (d + o); // height of the slope `d` metres in from the wall
  for (const [x, z, w, d, h, hex] of [[41.3, m, 0.95, 0.75, 1.35, YELLOW], [27.6, m, 0.55, 0.55, 1.35, YELLOW], [26, m, 0.55, 0.55, 1.35, YELLOW], [15.8, m, 1.2, 0.8, 1.35, YELLOW], [m, 6.2, 0.75, 0.85, 1.05, YELLOW], [m, 15.4, 0.75, 0.95, 1.05, YELLOW], [7.35, 16.6, 1.1, 0.75, 1.35, CLAY], [9.8, m, 0.6, 0.6, 0.9, METAL]]) {
    const y0 = at(Math.min(m, x > m && z > T ? T - x : m)) - 0.8, y1 = TOP + h; f.chimney(x, z, y0, y1, w, d, hex); if (hex !== CLAY) f.band([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], y0, y0 + 0.95, 0.05, METAL);
  }
  // Two dormers with bent heads towards the yard, roof lights on the other slopes.
  for (const z of [13.7, 18.1]) {
    const x = 11.05, b = at(T - x), w = 1.45, h = 0.7, bow = 0.42, n = 8, arc = Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * 2 - 1; return [u * (w / 2 + 0.12), h + bow * (1 - u * u)]; }), Q = (u, v, d) => [x + d, b + v, z - u];
    for (let i = 0; i < n; i++) { const [u, v] = arc[i], [u2, v2] = arc[i + 1], r = (k) => -k / K; f.quad(METAL, Q(u, v, 0.15), Q(u2, v2, 0.15), Q(u2, v2, r(v2) - 0.3), Q(u, v, r(v) - 0.3), [0, 1, 0]); f.quad(BOARD, Q(u, 0, 0), Q(u2, 0, 0), Q(u2, v2, 0), Q(u, v, 0), [1, 0, 0]); f.quad(BOARD, Q(u, v - 0.1, 0.14), Q(u2, v2 - 0.1, 0.14), Q(u2, v2, 0.15), Q(u, v, 0.15), [1, 0, 0]); }
    for (const s of [-1, 1]) sheet(f, BOARD, [Q(s * w / 2, 0, 0), Q(s * w / 2, h, 0), Q(s * w / 2, h, -h / K)], [0, 0, -s]);
    f.window(x, z, 1, 0, b + 0.07, 1, 0.92, { frame: WHITE, bar: WHITE, fw: 0.1, out: 0.05, bars: [1, 1], arch: 0.27, lit: 0.4, depth: 0.1 });
  }
  for (const [x, z, d] of [[3.4, 9.2, [1, 0]], [1.9, 5.6, [1, 0]], [2.2, 17.4, [1, 0]], [32, 7.9, [0, -1]], [36.5, 7.9, [0, -1]], [9.2, 2.6, [0, 1]], [20, 7.7, [0, -1]]]) skylight(f, x, at(d[0] ? x : d[1] > 0 ? z : T - z), z, d, K, 0.55, 0.75, METAL);
}
/** The low wing in the east: two low floors under a gable, a door in the corner to the yard. */
function lowWing(p, f, drop) {
  const ring = [[L, 0], [X1, 0], [X1, Z1], [L, Z1]], n = face(f, [L, 0], [X1, 0]), g = face(f, [X1, 0], [X1, Z1]), s = face(f, [X1, Z1], [L, Z1]), W = (w, u, y, wide = 1.15) => light(f, w, u, y, wide, 0.8, { trim: WHITE, cols: 4, rows: 2, above: 0, fw: 0.1 });
  for (const w of [n, g, s]) { wallTo(f, RED, w.a, w.b, F, LOW, w.n); w.bl(w.len / 2, w.len, -drop, F - 0.1, 0.05, FOOT); w.bl(w.len / 2, w.len, F - 0.1, F + 0.04, 0.08, BOARD); } f.tri(RED, [X1, LOW, 0], [X1, LOW, Z1], [X1, PEAK, Z1 / 2], [1, 0, 0]);
  for (const u of [1.55, 2.95, 4.3, 5.7]) W(n, u, F + 0.92), W(n, u, F + 3.0); for (const u of [1.5, 2.9, 4.25]) W(s, u, F + 0.92), W(s, u, F + 3.0); W(g, 1.6, F + 2.8); W(g, 4.3, F + 2.8); W(g, 4.3, F + 0.92);
  f.window(...g.P(Z1 / 2), ...g.n, F + 4.35, 0.5, 0.75, { frame: WHITE, bar: WHITE, fw: 0.09, out: 0.05, bars: [1, 1], arch: true, lit: 0.3, depth: 0.1 });
  const h = Z1 / 2, k = (PEAK - LOW) / h, o = 0.35, E = X1 + 0.3; for (const t of [-1, 1]) {
    const z = (d) => h + t * d; f.quad(TILE, [L, LOW - o * k, z(h + o)], [E, LOW - o * k, z(h + o)], [E, PEAK, h], [L, PEAK, h], [0, 1, t]); f.quad(BOARD, [L, LOW - o * k - 0.05, z(h + o)], [E, LOW - o * k - 0.05, z(h + o)], [E, PEAK - 0.12, h], [L, PEAK - 0.12, h], DOWN);
    f.quad(WHITE, [E + 0.02, LOW - o * k - 0.14, z(h + o)], [E + 0.02, LOW - o * k + 0.05, z(h + o)], [E + 0.02, PEAK + 0.05, h], [E + 0.02, PEAK - 0.16, h], [1, 0, 0]); f.quad(WHITE, [L, LOW - o * k - 0.12, z(h + o)], [E, LOW - o * k - 0.12, z(h + o)], [E, LOW - o * k + 0.03, z(h + o)], [L, LOW - o * k + 0.03, z(h + o)], [0, 0, t]);
  }
  p.limb([L, PEAK + 0.02, h], [E, PEAK + 0.02, h], 0.11, 0.11, RIDGE_TILE, 5); porch(p, f, drop);
}
/** The low entrance in the corner between the house and the low wing: boards under a sloping roof of sheet, two small windows, the door to the yard. */
function porch(p, f, drop) {
  const X = L + 1.9, Z = 10.1, hi = F + 2.95, lo = F + 2.55, k = (hi - lo) / 1.9, o = 0.4, a = [L, hi], b = [X + o, lo - k * o], e = face(f, [X, Z1], [X, Z]), s = face(f, [X, Z], [L, Z]);
  wallTo(f, RED, e.a, e.b, F, lo, e.n); f.quad(RED, [L, F, Z], [X, F, Z], [X, lo, Z], [L, hi, Z], [0, 0, 1]); for (const w of [e, s]) { w.bl(w.len / 2, w.len, -drop, F - 0.1, 0.05, FOOT); w.bl(w.len / 2, w.len, F - 0.1, F + 0.04, 0.08, BOARD); }
  for (const [d, dir] of [[0.05, 1], [-0.08, -1]]) f.quad(dir > 0 ? METAL : WHITE, [L, a[1] + d, Z1], [b[0], b[1] + d, Z1], [b[0], b[1] + d, Z + 0.3], [L, a[1] + d, Z + 0.3], [0, dir, 0]);
  f.quad(METAL, [L, a[1] - 0.08, Z + 0.3], [b[0], b[1] - 0.08, Z + 0.3], [b[0], b[1] + 0.05, Z + 0.3], [L, a[1] + 0.05, Z + 0.3], [0, 0, 1]); f.quad(METAL, [b[0], b[1] - 0.08, Z1], [b[0], b[1] - 0.08, Z + 0.3], [b[0], b[1] + 0.05, Z + 0.3], [b[0], b[1] + 0.05, Z1], [1, 0, 0]);
  for (const z of [8.2, 9.4]) light(f, e, z - Z1, F + 1.15, 0.55, 0.9, { trim: WHITE, cols: 2, rows: 2, above: 0, fw: 0.09, post: 0 });
  f.window(...s.P(1.15), ...s.n, F + 0.02, 1.1, 2.1, { frame: WHITE, bar: LEAF, fw: 0.1, out: 0.06, glass: LEAF, bars: [0, 1], depth: 0.1 }); landing(f, s, 1, 1.9, 1.1, F, drop); railing(f, [X - 0.1, Z + 0.05, F], [X - 0.1, Z + 1.05, F]);
}
export default [{
  name: 'Mariagården', at: [1160.4, -79.4], origin: [1154.1, -86.1], heading: -1.46, sea: 3.7, fine: true, open: true, build(p, f, drop) { walls(p, f, drop); roofs(p, f); lowWing(p, f, drop); },
  solids: [RING, [[L, 0], [X1, 0], [X1, Z1], [L, Z1]], [[28, T], [35.4, T], [35.4, T + 1.5], [30.8, T + 1.5], [30.8, T + 2.5], [28, T + 2.5]], [[T, T + 2.6], [T + 2.7, T + 2.6], [T + 2.7, T + 4.8], [T + 1.7, T + 4.8], [T + 1.7, T + 9.4], [T, T + 9.4]], [[8, -2.25], [9.8, -2.25], [9.8, 0], [8, 0]], [[L, Z1], [L + 1.95, Z1], [L + 1.95, 12.5], [L, 12.5]]],
}];
