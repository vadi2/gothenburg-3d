// Linnégatan 23 to 33: six fronts on one outline of the map, and the lower houses behind them on Nordhemsgatan.
// Read off photographs: the plan (the map has every bay), the fronts of nos. 23 to 29 and their colours, the round tower, stone foot and orange
// brick of no. 33, the pointed gable of no. 31. Heights are scaled in a straight view of no. 27 by its width on the map; the neighbours follow it.
// Heights and plots of the houses behind: the city's base map. The sheet of every roof, the fire walls between them and the round stairs in the yard: its aerial photo of 2025.
// Guesses: no. 31's ground floor and colours in detail, what trees hide of no. 33, the side towards Prinsgatan, front gardens, and the fronts
// on Nordhemsgatan, of which only the four floors and the mix of brick and plaster are known; the corner house there is given the walls of no. 23, whose roof has the same colour.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, onto } from './corner-turrets.js';
import { inset as within } from './facade.js';
import { front, spread } from './haga-corners.js';
import { corbels } from './masonry.js';
import { shrub } from './planters.js';
import { at, balcony } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), stone = (h) => paint(h, 'step'), granite = (h) => paint(h, 'granite'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const IRON = flat('#26282a'), DARK = flat('#17181b'), RED = sheet('#8c4f47'), MAUVE = sheet('#5f4a47'), RUST = sheet('#9c6a4b'), SALMON = sheet('#a27f70'), MINT = sheet('#a4b8a6'), FIRE = flat('#4f3d3a'), OAK = wood('#5a3a2a'), PIPE = flat('#6b3a35'), CHIMNEY = brick('#8d6a5e'), UP = [0, 1, 0];

const O = [-920, 1295];
const L = (x, z) => [x - O[0], z - O[1]];
/** Wall from a to b, left to right as seen from outside. */
export const edge = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], len = Math.hypot(x, z); return { a, b, len, n: [-z / len, x / len] }; };
export const off = ([x, z], n, d) => [x + n[0] * d, z + n[1] * d];

// Plots from south to north: front corners, back corners, the middle of the round stairs in the yard, the door and the gaps in the garden wall (distances along the front from the south).
const P33 = { s: L(-907.4, 1359.7), n: L(-913.5, 1330), bn: L(-928, 1332.9), bs: L(-924, 1363.7), stair: L(-926.3, 1350), door: 13.4 };
const P31 = { s: L(-913.5, 1330), n: L(-917, 1312.7), bn: L(-930, 1315), bs: L(-928, 1332.9), stair: L(-928, 1323.8), door: 7.8 };
const P29 = { s: L(-917, 1312.7), n: L(-921.2, 1294.2), bn: L(-933.9, 1296.6), bs: L(-930, 1315), stair: L(-931.4, 1305.6), door: 16.4 };
const P27 = { s: L(-921.2, 1294.2), n: L(-924.8, 1276.7), bn: L(-938, 1279.2), bs: L(-933.9, 1296.6), stair: L(-935.9, 1285.1), door: 13.5 };
const P25 = { s: L(-924.8, 1276.7), n: L(-929.1, 1255.7), bn: L(-942.4, 1256), bs: L(-938, 1279.2), door: 18.4 };
/** Low garden walls in front of each house, as pieces [a, b] that leave the door free. */
const WALLS = [[P33, 0.8, 29.6], [P31, 0.6, 17.2], [P29, 0.6, 18.4], [P27, 0.6, 17.4], [P25, 0.6, 20.6]].flatMap(([q, t0, t1]) => {
  const e = edge(q.s, q.n), P = (t) => off(at(e, t), e.n, 3.4);
  return [[t0, q.door - 1.6], [q.door + 1.6, t1]].filter(([a, b]) => b - a > 0.8).map(([a, b]) => ({ a: P(a), b: P(b), n: e.n }));
});

export default [
  { name: 'Linnégatan 23 to 33', at: [-920, 1300], origin: O, heading: 0, door: [2.2, -1], build: row, fine: true,
    solids: [...WALLS.map(({ a, b, n }) => [a, b, off(b, n, -0.9), off(a, n, -0.9)]), [L(-928.2, 1249.8), L(-927.1, 1250), L(-926.7, 1246.8), L(-927.7, 1244)]] },
];

/** The shell of one house: walls, a steep front and back slope with a flat top, brick or sheet on the party walls. */
export function shell(p, f, q, y0, eave, top, wall, roofHex, { inset = 2.2, side = wall, foot = null, footTop = 0, corner = false, over = 0.5 } = {}) {
  const ring = [q.s, q.n, q.bn, q.bs], M = edge(q.s, q.n), B = edge(q.bn, q.bs), S = edge(q.bs, q.s), N = edge(q.n, q.bn), V = ([x, z], y) => [x, y, z];
  const quad = (hex, e, a, b) => f.quad(hex, V(e.a, a), V(e.b, a), V(e.b, b), V(e.a, b), [e.n[0], 0, e.n[1]]);
  if (foot) quad(foot, M, y0, footTop);
  quad(wall, M, foot ? footTop : y0, eave); for (const e of [S, N, B]) { const cut = corner && e !== N; if (cut) quad(foot, e, y0, footTop); quad(side, e, cut ? footTop : y0, eave); }
  const o = over, a = off(q.s, M.n, o), b = off(q.n, M.n, o), a1 = off(q.s, M.n, -inset), b1 = off(q.n, M.n, -inset), c = off(q.bn, B.n, 0.3), d = off(q.bs, B.n, 0.3), c1 = off(q.bn, B.n, -inset), d1 = off(q.bs, B.n, -inset);
  f.quad(roofHex, V(a, eave), V(b, eave), V(b1, top), V(a1, top), [M.n[0], 0.6, M.n[1]]); f.quad(roofHex, V(c, eave), V(d, eave), V(d1, top), V(c1, top), [B.n[0], 0.6, B.n[1]]);
  f.quad(roofHex, V(a1, top), V(b1, top), V(c1, top), V(d1, top), UP);
  for (const [e, u, v, w, x] of [[S, q.s, a1, d1, q.bs], [N, q.n, b1, c1, q.bn]]) {
    const n = [e.n[0], 0, e.n[1]], rise = (d) => eave + ((top - eave) * d) / (d + inset); // the slopes begin outside the walls, so over the wall they are above the eave already
    f.quad(side, V(u, eave - 0.02), V(v, top), V(w, top), V(x, eave - 0.02), n); f.tri(side, V(u, eave - 0.02), V(u, rise(o)), V(v, top), n); f.tri(side, V(x, eave - 0.02), V(x, rise(0.3)), V(w, top), n);
  }
  soffit(f, side, q.bn, q.bs, c, d, eave);
  return { M, B, S, N, ring };
}
/** Closes a roof from below where it hangs out over the wall a to b, as far as c and d. */
function soffit(f, hex, a, b, c, d, y) { f.quad(hex, ...[a, b, d, c].map(([x, z]) => [x, y, z]), [0, -1, 0]); }
/** The same for the last house of a row: hipped over its free end, q.n to q.bn. */
function hipped(p, f, q, y0, eave, top, wall, roofHex, { foot, footTop }) {
  const ring = [q.s, q.n, q.bn, q.bs], by = (d) => within(ring, (i) => (i === 3 ? 0 : d)), out = by(-0.5), up = by(2.2), V = ([x, z], y) => [x, y, z];
  f.walls(ring, y0, footTop, foot); f.walls(ring, footTop, eave, wall);
  for (const i of [0, 1, 2]) { const e = edge(ring[i], ring[i + 1]); f.quad(roofHex, V(out[i], eave), V(out[i + 1], eave), V(up[i + 1], top), V(up[i], top), [e.n[0], 0.6, e.n[1]]); soffit(f, wall, ring[i], ring[i + 1], out[i], out[i + 1], eave); }
  const N = edge(q.bs, q.s).n; f.quad(roofHex, ...up.map((v) => V(v, top)), UP); for (const [c, d] of [[q.bs, up[3]], [q.s, up[0]]]) f.tri(wall, V(c, eave - 0.02), V(c, eave + ((top - eave) * 0.5) / 2.7), V(d, top), [N[0], 0, N[1]]);
  f.quad(wall, V(q.bs, eave - 0.02), V(up[3], top), V(up[0], top), V(q.s, eave - 0.02), [N[0], 0, N[1]]);
  return { M: edge(q.s, q.n), N: edge(q.n, q.bn) };
}
/** A bay in front of wall M between t0 and t1, `d` deep; `cut` slants its corners. Returns its walls and its ring. */
export function bay(f, M, t0, t1, d, cut = 0) {
  const A = at(M, t0), D = at(M, t1), B = off(at(M, t0 + cut), M.n, d), C = off(at(M, t1 - cut), M.n, d);
  return { left: edge(A, B), face: edge(B, C), right: edge(C, D), ring: [off(A, M.n, -0.4), B, C, off(D, M.n, -0.4)].flatMap((v, i) => (cut && i === 1 ? [A, v] : cut && i === 2 ? [v, D] : [v])) };
}
/** Straight ledge along a whole wall. */
export const ledge = (f, e, y0, y1, d, hex) => f.block(...at(e, e.len / 2), ...e.n, e.len, y0, y1, d, hex);

/** Shaped gable on a wall at distance t: `prof` = [height, half width] from below; a raised rim follows the edge, a small roof runs back behind it. */
export function gable(f, e, t, y, prof, wall, trim, roofHex, back = 3) {
  const [x, z] = at(e, t), P = onto(x, z, e.n), N = [e.n[0], 0, e.n[1]], B = [-e.n[0], 0, -e.n[1]], D = 0.42;
  for (let i = 0; i + 1 < prof.length; i++) {
    const [v0, w0] = prof[i], [v1, w1] = prof[i + 1], r = 0.24, a = y + v0, b = y + v1;
    if (v1 - v0 > 1e-3) {
      f.quad(wall, P(-w0, a, 0.02), P(w0, a, 0.02), P(w1, b, 0.02), P(-w1, b, 0.02), N); f.quad(wall, P(-w0, a, -D), P(w0, a, -D), P(w1, b, -D), P(-w1, b, -D), B);
      if (i + 2 < prof.length) for (const s of [-1, 1]) f.quad(trim, P(s * w0, a, 0.13), P(s * w1, b, 0.13), P(s * Math.max(0, w1 - r), b, 0.13), P(s * Math.max(0, w0 - r), a, 0.13), N);
    }
    for (const s of [-1, 1]) {
      const n = [e.n[1] * s * (v1 - v0), Math.abs(w0 - w1), -e.n[0] * s * (v1 - v0)]; if (w1 > w0) n[1] *= -1;
      f.quad(trim, P(s * w0, a, 0.16), P(s * w1, b, 0.16), P(s * w1, b, -D - 0.05), P(s * w0, a, -D - 0.05), n);
    }
  }
  const h = prof.at(-1)[0] * 0.5, w = prof[0][1]; // the saddle behind it
  for (const s of [-1, 1]) f.quad(roofHex, P(s * w, y - 0.1, -D), P(0, y + h, -D), P(0, y + h, -back - 2), P(s * w, y - 0.1, -back), [e.n[1] * s, 1.2, -e.n[0] * s]);
}
/** Curves for a gable's outline: quarter of an ellipse from (v0, w0) to (v1, w1), bulging out (1) or in (-1). */
export const curve = (v0, w0, v1, w1, out, n = 5) => Array.from({ length: n }, (_, i) => { const a = ((i + 1) / n) * Math.PI / 2; return out > 0 ? [v0 + (v1 - v0) * Math.sin(a), w1 + (w0 - w1) * Math.cos(a)] : [v0 + (v1 - v0) * (1 - Math.cos(a)), w0 + (w1 - w0) * Math.sin(a)]; });
/** Oval or round plate of `n` corners on a wall point. */
export function plate(f, P, N, u, y, a, b, d, hex, n = 14) { for (let i = 0; i < n; i++) { const q = (k) => { const c = (k / n) * Math.PI * 2; return P(u + Math.cos(c) * a, y + Math.sin(c) * b, d); }; f.tri(hex, P(u, y, d), q(i), q(i + 1), N); } }
/** Small stone vase or ball on a post. */
function finial(p, f, x, z, y, hex, ball = true) { f.walls([[x - 0.24, z - 0.24], [x + 0.24, z - 0.24], [x + 0.24, z + 0.24], [x - 0.24, z + 0.24]], y - 0.2, y + 0.55, hex); p.box(0.62, 0.1, 0.62, hex, x, y + 0.6, z); if (ball) p.ball(0.27, hex, x, y + 0.9, z); else p.lathe([[0.18, 0], [0.24, 0.3], [0.1, 0.55], [0.13, 0.7], [0.02, 1.05]], 8, hex, x, y + 0.64, z); }

/** Iron balcony with a dark slab, a cloth behind the bars where people hung one. */
export function rail(f, e, t, y, half, deep, cloth) {
  const [x, z] = at(e, t); balcony(f, x, z, e.n, y, half, deep, IRON, IRON);
  if (cloth) { f.block(x, z, ...e.n, 2 * half - 0.16, y + 0.1, y + 0.94, deep - 0.09, cloth); }
}
/** Front gardens: a granite kerb with stone posts and an iron fence, stepping with the ground, and loose shrubs behind it. */
function garden(p, f) {
  const CAP = stone('#8f8b84'), WALL = granite('#837d76'), N3 = (n) => [n[0], 0, n[1]];
  WALLS.forEach(({ a, b, n }, w) => {
    const e = edge(a, b), k = Math.max(1, Math.round(e.len / 2.3)), mid = off([0, 0], n, -0.15), M = (t) => { const [x, z] = at(e, t); return [x + mid[0], z + mid[1]]; };
    const post = (t, y) => { const [x, z] = M(t), q = (r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]; f.walls(q(0.17), y - 1, y + 1.2, WALL); f.slope(q(0.21), q(0.02), y + 1.2, y + 1.42, CAP); };
    for (let i = 0; i < k; i++) {
      const t0 = (e.len * i) / k, t1 = (e.len * (i + 1)) / k, A = at(e, t0), B = at(e, t1), g = [p.ground(...A), p.ground(...B)], lo = Math.min(...g), hi = Math.max(...g), top = hi + 0.16, r = [A, B, off(B, n, -0.3), off(A, n, -0.3)];
      f.walls(r, lo - 0.7, top, WALL); f.quad(CAP, ...r.map(([x, z]) => [x, top, z]), UP); post(t0, hi); if (i === k - 1) post(t1, hi);
      const P = onto(...M((t0 + t1) / 2), n), half = (t1 - t0) / 2 - 0.17, bar = (u0, u1, y0, y1) => { for (const d of [1, -1]) f.fine.quad(IRON, P(u0, y0, 0.012 * d), P(u1, y0, 0.012 * d), P(u1, y1, 0.012 * d), P(u0, y1, 0.012 * d), N3([n[0] * d, n[1] * d])); };
      for (const y of [0.14, 0.92]) bar(-half, half, top + y, top + y + 0.035);
      for (let u = -half + 0.12; u < half; u += 0.17) bar(u - 0.01, u + 0.01, top + 0.05, top + 1.02);
      for (let j = 0; j < 2; j++) {
        const v = Math.abs(Math.sin(w * 31 + i * 7.3 + j * 12.9)), [x, z] = off(at(e, t0 + (t1 - t0) * ((j + 0.3 + v * 0.4) / 2)), n, -1.05 - v * 0.6);
        if (v > 0.2) shrub(f, [x, p.ground(x, z) - 0.05, z], 0.6 + v * 0.8, 0.42 + v * 0.25, [0, 3, 2, 0][(w + i + j) % 4], w * 100 + i * 10 + j);
      }
    }
  });
}
/** Solid steps from a door at height y down to the garden path. */
const stoop = (p, e, t, y, w = 1.9) => { const [x, z] = at(e, t); if (y - p.ground(...off([x, z], e.n, 1)) > 0.12) p.steps(x, z, ...e.n, w, y, 1.0); };

const SILL = [4.95, 8.55, 11.9, 15.4, 18.9], HIGH = [2.05, 1.95, 2.05, 2, 1.85];
/** Nos. 31, 29 and 27: yellow brick in the same order of windows, straight and round heads by turns, with a bay under a gable in the middle. */
function sister(p, f, drop, q, Y, o) {
  const EAVE = Y + 23.1, { wall, trim, line, sash, roof = RED, b0, b1, deep, base, bayWall = wall } = o;
  const { M } = shell(p, f, q, -drop, EAVE, EAVE + 3.1, wall, roof, { foot: base, footTop: Y + 4.35 }), W = bay(f, M, b0, b1, deep), F = front(f, M), G = front(f, W.face), w2 = b1 - b0;
  f.walls(W.ring, -drop, Y + 4.35, base); f.walls(W.ring, Y + 4.35, EAVE + 1.9, bayWall);
  for (const [y0, y1, d] of [[4.35, 4.5, 0.12], [4.5, 4.72, 0.24]]) { ledge(f, M, Y + y0, Y + y1, d, trim); f.band(W.ring, Y + y0, Y + y1, d, trim); }
  for (const [y0, y1, d] of [[21.7, 21.85, 0.1], [22.35, 22.55, 0.2], [22.55, 22.85, 0.36], [22.85, 23.1, 0.52]]) ledge(f, M, Y + y0, Y + y1, d, trim);
  ledge(f, M, Y + 21.85, Y + 22.35, 0.05, trim);
  const pane = { frame: trim, bar: sash, bars: [1, 1], fw: 0.15, out: 0.07, depth: 0.22, lit: 0.42 };
  const win = (H, t, k, door) => {
    const y = Y + SILL[k], h = HIGH[k], arch = k === 1 || k === 3, y1 = door ? y - 0.42 : y;
    H.window(t, y1, 1.12, h + y - y1, { ...pane, arch, bars: [1, door ? 2 : 1] });
    if (!door) H.block(t, 1.7, y - 0.3, y - 0.15, 0.17, trim);
    if (arch) { // face over the arch between two small spires, a carved panel below the sill
      H.block(t, 0.34, y + h + 0.1, y + h + 0.46, 0.15, trim); for (const s of [-0.74, 0.74]) { H.block(t + s, 0.2, y + h - 0.75, y + h + 0.2, 0.12, trim); H.block(t + s, 0.1, y + h + 0.2, y + h + 0.52, 0.08, trim); }
      if (!door) { H.block(t, 1.56, y - 1.28, y - 0.3, 0.05, trim); H.block(t, 0.5, y - 1.1, y - 0.55, 0.11, trim); for (const s of [-0.45, 0.45]) H.block(t + s, 0.26, y - 0.92, y - 0.66, 0.09, trim); }
    } else { H.block(t, 0.3, y + h + 0.12, y + h + 0.42, 0.13, trim); if (k === 4) H.block(t, 1.6, y + h + 0.15, y + h + 0.27, 0.12, trim); }
  };
  for (let k = 0; k < 5; k++) {
    for (const t of o.plain) win(F, t, k); for (const t of o.doors) win(F, t, k, k > 0);
    if (k) o.balconies.forEach(([t, half], i) => rail(f, M, t, Y + SILL[k] - 0.5, half, 1.15, o.cloth?.[i]?.[k - 1]));
    if (k < 4 || !o.triple) for (const t of o.bay) win(G, t, k);
  }
  const TOP = EAVE + 1.9;
  if (o.triple) { // three small arches under a big one that is filled with leaves
    const t = w2 / 2, y = Y + 19.5; for (const s of [-1.05, 0, 1.05]) G.window(t + s, y, 0.66, 1.75, { ...pane, arch: true, bars: [0, 1], fw: 0.17 }); G.block(t, w2 - 1.1, y - 0.42, y - 0.18, 0.3, trim); corbels(f, W.face, y - 0.42, trim, { pitch: 0.5, w: 0.2, h: 0.26, d: 0.2 });
    const P = onto(...at(W.face, t), W.face.n), N = [W.face.n[0], 0, W.face.n[1]], R = 2.05, c = y + 1.95;
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 12, b = ((i + 1) * Math.PI) / 12, Q = (r, v, d) => P(Math.cos(v) * r, c + Math.sin(v) * r, d); f.quad(trim, Q(R, a, 0.16), Q(R, b, 0.16), Q(R - 0.28, b, 0.16), Q(R - 0.28, a, 0.16), N); f.quad(trim, Q(R, a, 0.16), Q(R, b, 0.16), Q(R, b, 0), Q(R, a, 0), [0, 1, 0]); f.tri(trim, Q(R - 0.28, a, 0.05), Q(R - 0.28, b, 0.05), P(0, c, 0.05), N); }
    for (const [u, v, a, b] of [[0, 0.75, 0.3, 0.38], [-0.75, 0.55, 0.42, 0.24], [0.75, 0.55, 0.42, 0.24], [-1.25, 0.28, 0.2, 0.2], [1.25, 0.28, 0.2, 0.2], [0, 1.35, 0.42, 0.16]]) { plate(f, P, N, u, c + v, a, b, 0.12, trim, 8); plate(f, P, N, u, c + v, a * 0.55, b * 0.55, 0.17, line, 8); }
  } else { ledge(f, W.face, TOP - 1.5, TOP - 0.55, 0.06, trim); for (let i = 0; i < 7; i++) G.block((w2 * (i + 0.5)) / 7, 0.42, TOP - 1.25, TOP - 0.8, 0.12, trim); }
  // Corner strips of the bay in blocks, courses of pale brick on the wall.
  const at0 = o.quoins ?? Y + 14.6;
  for (const t of [0.42, w2 - 0.42]) { if (o.triple) for (let y = at0, i = 0; y < TOP - 0.5; y += 0.5, i++) G.block(t, i % 2 ? 0.8 : 0.66, y, y + 0.4, 0.09, trim); else G.block(t, 0.6, at0, TOP - 0.5, 0.1, trim); G.block(t, 0.7, at0 - 0.7, at0, 0.16, trim); }
  for (const e of [W.left, W.right]) { const H = front(f, e); H.lines(o.courses.map((v) => Y + v), 0.13, line); }
  const cs = o.courses.map((v) => Y + v); F.keep(b0, b1, 0, 99); F.lines(cs, 0.13, line); G.lines(cs.filter((y) => !o.triple || y < at0), 0.13, line);
  F.block(M.len / 2, M.len, Y + 11.6, Y + 11.72, 0.1, trim); f.band(W.ring, Y + 11.6, Y + 11.72, 0.1, trim);
  f.band(W.ring, TOP - 0.5, TOP - 0.3, 0.14, trim); f.band(W.ring, TOP - 0.3, TOP, 0.32, trim);
  o.gable(W.face, w2 / 2, TOP);
  { const [x, z] = at(W.face, w2 / 2), P = onto(x, z, W.face.n); f.quad(roof, P(-w2 / 2, TOP, 0), P(w2 / 2, TOP, 0), P(w2 / 2, TOP, -deep - 2.6), P(-w2 / 2, TOP, -deep - 2.6), UP); }
  for (const t of o.dormers) dormer(p, f, M, t, EAVE, roof, sash);
  for (const t of [0.22, M.len - 0.22]) F.drain(t, p.ground(...at(M, t)), EAVE - 0.5, PIPE, 0.12);
  for (const [t, back] of [[1.2, 5], [M.len - 1.2, 7], [M.len / 2, 9]]) { const [x, z] = off(at(M, t), M.n, -back); f.chimney(x, z, EAVE + 2.8, EAVE + 5, 1.3, 0.8, CHIMNEY); }
  yard(f, q, Y, SILL, sash, trim);
  return { M, F, W, G, EAVE, TOP };
}
/** Round-headed roof window standing in the front slope. */
export function dormer(p, f, M, t, eave, hex, sash, w = 1.05, h = 1.55) {
  const [x, z] = off(at(M, t), M.n, -0.15), P = onto(x, z, M.n), N = [M.n[0], 0, M.n[1]], y = eave + 0.5, r = w / 2, K = 6, arc = Array.from({ length: K + 1 }, (_, i) => { const a = (i * Math.PI) / K; return [Math.cos(a) * r, y + h - r + Math.sin(a) * r]; });
  const line = [[r, y - 0.3], ...arc, [-r, y - 0.3]];
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], u = a[0] + b[0]; f.quad(hex, P(...a, 0.1), P(...b, 0.1), P(...b, -2), P(...a, -2), [M.n[1] * u, i && i + 2 < line.length ? 1 : 0, -M.n[0] * u]); f.tri(hex, P(...a, 0), P(...b, 0), P(0, y, 0), N); }
  f.window(x, z, ...M.n, y, w - 0.3, h - 0.2, { frame: hex, bar: sash, bars: [1, 1], arch: true, fw: 0.1, out: 0.06, depth: 0.1, lit: 0.35 });
}
/** Fire wall that shows over the roof of a shell() with its eave at `eave`, along the wall from `s` in the street to `b` in the yard. On the flat part it reaches 0.5 m down, past the roof of a neighbour that is only a little lower. */
function fire(f, s, b, eave, top, inset = 2.2) {
  const e = edge(s, b), line = [[-0.45, eave], [inset, top], [e.len - inset, top], [e.len + 0.25, eave]], P = ([t, y], d, up) => { const [x, z] = off(at(e, t), e.n, d); return [x, y + up, z]; };
  const down = [-0.1, -0.5, -0.5, -0.1], along = [(b[0] - s[0]) / e.len, 0, (b[1] - s[1]) / e.len];
  for (let i = 0; i < 3; i++) {
    const [u, v] = [line[i], line[i + 1]], [du, dv] = [down[i], down[i + 1]];
    f.quad(FIRE, P(u, -0.17, 0.4), P(v, -0.17, 0.4), P(v, 0.17, 0.4), P(u, 0.17, 0.4), UP); f.quad(FIRE, P(u, -0.17, du), P(v, -0.17, dv), P(v, 0.17, dv), P(u, 0.17, du), [0, -1, 0]);
    for (const k of [-1, 1]) f.quad(FIRE, P(u, k * 0.17, du), P(v, k * 0.17, dv), P(v, k * 0.17, 0.4), P(u, k * 0.17, 0.4), [e.n[0] * k, 0, e.n[1] * k]);
  }
  for (const [i, k] of [[0, -1], [3, 1]]) f.quad(FIRE, P(line[i], -0.17, down[i]), P(line[i], 0.17, down[i]), P(line[i], 0.17, 0.4), P(line[i], -0.17, 0.4), along.map((v) => v * k));
}
/** Round stairs at the back of a house, under a roof of their own. `n` = away from the house. */
function stairs(p, f, [x, z], n, y0, eave, wall, hex, sash) {
  const A = around(p, { x, z, n }, 16), r = 1.75; f.walls(A.ring(r), y0, eave, wall); f.band(A.ring(r), eave - 0.15, eave, 0.2, hex); A.stack([[r + 0.2, eave], [0.02, eave + 1.3]], hex);
  A.faces(r, 0.98, (e) => { const low = p.ground(...at(e, e.len / 2)) + 0.6; for (let y = eave - 3; y > low; y -= 3.4) f.window(...at(e, e.len / 2), ...e.n, y, 0.5, 1.5, { frame: wall, bar: sash, fw: 0.04, out: 0.02, bars: [0, 1], lit: 0.5, depth: 0 }); });
}
/** Back of a house: plain rows of windows, none behind its round stairs. */
export function yard(f, q, Y, sills, sash, trim, h = 1.7) { const e = edge(q.bn, q.bs), n = Math.max(2, Math.round(e.len / 2.9)), skip = (i) => { const [x, z] = at(e, ((i + 0.5) * e.len) / n); return q.stair && Math.hypot(x - q.stair[0], z - q.stair[1]) < 2.75; }; for (const y of sills) f.row(e, n, Y + y, 1.05, h, { frame: trim, bar: sash, fw: 0.06, out: 0.02, bars: [1, 1], lit: 0.4, depth: 0, skip }); }

function row(p, f, drop) {
  const g = (v) => p.ground(...v), lift = (q) => g(off(q.s, [1, 0], 0.3)) - 0.3;
  no33(p, f, drop, P33, lift(P33)); no31(p, f, drop, P31, lift(P31)); no29(p, f, drop, P29, lift(P29)); no27(p, f, drop, P27, lift(P27)); no25(p, f, drop, P25, lift(P25)); no23(p, f, drop, g(L(-926, 1255)) - 0.3);
  for (const [q, wall, hex, sash] of [[P27, '#b79e80', RED, '#4b2423'], [P29, '#b39b7e', RUST, '#7a2a27'], [P31, '#ad947a', RED, '#2f4038'], [P33, '#ae8b77', MINT, '#4a2f2c']]) stairs(p, f, q.stair, edge(q.bn, q.bs).n, -drop, lift(q) + 23.6, brick(wall), hex, flat(sash));
  for (const [a, b] of [[P25, P27], [P27, P29], [P29, P31], [P31, P33]]) { const high = lift(a) > lift(b) ? a : b, last = high === P33, y = lift(high) + (last ? 23 : 23.1); fire(f, b.n, b.bn, y, y + (last ? 3 : 3.1)); }
  behind(p, f, drop); garden(p, f);
}

const COURSES = [5.6, 6.5, 8.35, 9.3, 12.4, 13.4, 15.2, 16.2, 18.65, 19.6];
/** No. 27, 1901: cream stone in yellow brick, a gable with the year in a shield, dark granite round the shops. */
function no27(p, f, drop, q, Y) {
  const TRIM = plaster('#d3c5a6'), LINE = brick('#d2c2a3'), SASH = flat('#4b2423'), WALL = brick('#b79e80'), BASE = brick('#b59c7d'), STONE = granite('#5f5e5d'), CLOTH = flat('#3a3836'), RUDDY = brick('#a07b65');
  const s = sister(p, f, drop, q, Y, {
    wall: WALL, trim: TRIM, line: LINE, sash: SASH, base: BASE, b0: 5.85, b1: 12.0, deep: 0.95, plain: [1.75, 16.1], doors: [4.3, 13.6], bay: [1.75, 4.4], balconies: [[4.35, 1.4], [13.55, 1.4]], triple: true, courses: COURSES, dormers: [2.2, 4.3, 13.8, 15.9],
    gable(e, t, y) {
      gable(f, e, t, y, [[0, 3.05], [0.35, 3.05], [0.4, 2.85], ...curve(0.4, 2.85, 2.5, 1.62, -1), [3.1, 1.6], [3.3, 1.95], [3.9, 2.0], ...curve(3.9, 2.0, 5.55, 0.75, 1, 6), [5.6, 0.62], [6.4, 0.5], [6.75, 0.36], [7, 0]], WALL, TRIM, RED);
      const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]];
      for (const u of [-2.75, 2.75]) { const [x, , z] = P(u, 0, -0.1); finial(p, f, x, z, y + 0.5, TRIM); }
      for (const u of [-2.55, 2.55]) { plate(f, P, N, u, y + 0.5, 0.42, 0.42, 0.18, TRIM); plate(f, P, N, u, y + 0.5, 0.18, 0.18, 0.22, LINE, 8); } for (const u of [-1.8, 1.8]) plate(f, P, N, u, y + 3.55, 0.32, 0.32, 0.18, TRIM);
      f.quad(RUDDY, P(-1.5, y + 2.2, 0.05), P(1.5, y + 2.2, 0.05), P(1.35, y + 3.0, 0.05), P(-1.35, y + 3.0, 0.05), N); f.block(...at(e, t), ...e.n, 3.4, y + 3.1, y + 3.28, 0.16, TRIM);
      f.quad(TRIM, P(-0.62, y + 0.5, 0.16), P(0.62, y + 0.5, 0.16), P(0.86, y + 1.75, 0.16), P(-0.86, y + 1.75, 0.16), N); f.tri(TRIM, P(-0.62, y + 0.5, 0.16), P(0.62, y + 0.5, 0.16), P(0, y + 0.15, 0.16), N); plate(f, P, N, 0, y + 2.1, 0.42, 0.34, 0.18, TRIM, 8); for (const u of [-1.15, 1.15]) plate(f, P, N, u, y + 1.55, 0.4, 0.2, 0.14, TRIM, 8);
      for (const [u, v, a, b] of [[0, 4.35, 0.12, 0.85], [-0.6, 4.65, 0.45, 0.13], [0.6, 4.65, 0.45, 0.13]]) plate(f, P, N, u, y + v, a, b, 0.12, TRIM, 8);
      const dig = (u, bars) => bars.forEach(([x0, y0, x1, y1]) => f.quad(DARK, P(u + x0, y + y0, 0.18), P(u + x1, y + y0, 0.18), P(u + x1, y + y1, 0.18), P(u + x0, y + y1, 0.18), N)); // 1901
      const one = [[-0.03, 0.88, 0.05, 1.42]], box = [[-0.13, 0.88, 0.13, 0.95], [-0.13, 1.35, 0.13, 1.42], [-0.13, 0.88, -0.06, 1.42], [0.06, 0.88, 0.13, 1.42]];
      dig(-0.48, one); dig(-0.18, [[-0.13, 1.35, 0.13, 1.42], [-0.13, 1.12, 0.13, 1.18], [-0.13, 1.12, -0.06, 1.42], [0.06, 0.88, 0.13, 1.42]]); dig(0.16, box); dig(0.47, one);
    },
  });
  const { F, G, W, M } = s, dark = { frame: STONE, bar: SASH, bars: [1, 0], fw: 0.34, out: 0.16, lit: 0.9, depth: 0.3 }, low = Math.max(Y + 0.35, p.ground(...at(M, 1.9)) + 0.3);
  F.window(1.9, low, 2.2, Y + 3.2 - low, dark); F.door(4.4, Y + 3.2, 1.15, { ...dark, glass: OAK, bar: OAK, door: true, panes: true });
  for (const t of [1.65, 4.5]) G.window(t, Y + 0.5, 1.9, 3, { ...dark, arch: 0.35, bars: [2, 1] });
  awning(f, at(W.face, 3.1), W.face.n, 5.9, Y + 2.35, Y + 2.95, 1.25, CLOTH);
  const up = Math.max(Y, ...[12.9, 14.1, 14.9, 17].map((t) => p.ground(...off(at(M, t), M.n, 0.4)) + 0.03)); // the two shop doors begin above the pavement, which climbs here
  F.window(13.5, up, 1.15, Y + 3 - up, { ...dark, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2] }); F.window(15.9, up, 2.1, Y + 3 - up, { ...dark, glass: OAK, bar: OAK, door: true, bars: [1, 1] }); F.block(14.8, 5.2, Y + 3.35, Y + 3.65, 0.24, STONE);
  f.band(W.ring, Y - 3, Y + 0.45, 0.1, STONE); stoop(p, M, 14.7, up, 4.4);
  for (const t of [0.3, 17.5]) { const [x, z] = off(at(M, t), M.n, 0.05); finial(p, f, x, z, s.EAVE + 0.1, TRIM, false); }
  for (const t of [0.4, 5.4, 12.5, 17.4]) { const [x, z] = at(M, t); f.block(x, z, ...M.n, 0.5, -drop, Y + 3.5, 0.12, STONE); }
}
/** No. 29: the same with grey-white stone and bright red sashes; the gable is broader and carries an oval shield. */
function no29(p, f, drop, q, Y) {
  const TRIM = plaster('#cbc9c1'), LINE = brick('#cdc9bd'), SASH = flat('#7a2a27'), WALL = brick('#b39b7e'), STONE = stone('#a9a8a3'), BLUE = flat('#27365e'), GREY = flat('#3c3f42');
  const { F, G, W, M } = sister(p, f, drop, q, Y, {
    wall: WALL, roof: RUST, trim: TRIM, line: LINE, sash: SASH, base: STONE, b0: 5.95, b1: 12.7, deep: 1.25, plain: [1.75, 17.3], doors: [4.3, 14.9], bay: [2, 4.75], balconies: [[4.2, 1.6], [14.75, 1.6]], cloth: [[BLUE, BLUE, null, GREY], [BLUE, BLUE, BLUE, GREY]], courses: COURSES, quoins: Y + 16.6, dormers: [3, 15.8],
    gable(e, t, y) {
      gable(f, e, t, y, [[0, 3.35], [0.75, 3.35], [0.8, 2.95], ...curve(0.8, 2.95, 3.1, 1.75, 1, 6), [3.15, 1.6], [4.6, 1.35], [5.1, 1.5], [5.4, 1.4], [5.5, 0.95], ...curve(5.5, 0.95, 6.1, 0.5, -1, 3), [7, 0.36], [7.25, 0]], WALL, TRIM, RUST);
      const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]];
      plate(f, P, N, 0, y + 2.4, 0.75, 1.05, 0.14, TRIM); plate(f, P, N, 0, y + 2.4, 0.5, 0.78, 0.17, LINE); plate(f, P, N, 0, y + 3.6, 0.5, 0.22, 0.18, TRIM, 8); plate(f, P, N, 0, y + 1.2, 0.62, 0.24, 0.16, TRIM, 8); plate(f, P, N, 0, y + 5.7, 0.3, 0.55, 0.2, TRIM, 8);
      for (const u of [-1.5, 1.5]) { plate(f, P, N, u, y + 3.3, 0.38, 0.38, 0.2, TRIM); f.block(...((v) => [v[0], v[2]])(P(u * 0.98, 0)), ...e.n, 0.26, y + 1.9, y + 3.1, 0.2, TRIM); f.block(...((v) => [v[0], v[2]])(P(u * 0.8, 0)), ...e.n, 0.24, y + 4.1, y + 5.1, 0.2, TRIM); }
    },
  });
  const shop = { frame: TRIM, bar: SASH, bars: [1, 0], fw: 0.24, out: 0.1, arch: 0.5, lit: 0.9, depth: 0.3 }; for (const t of [1.85, 4.9]) G.window(t, Y + 0.7, 2.1, 2.9, shop);
  for (const t of [2.9]) { const y = Math.max(Y + 0.7, p.ground(...at(M, t)) + 0.4); F.window(t, y, 2.4, Y + 3.6 - y, shop); }
  F.window(15.6, Y, 2, 3.4, { ...shop, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2] }); stoop(p, M, 15.6, Y, 2.4); for (const H of [F, G]) H.lines([0.6, 1.1, 1.6, 2.1, 2.6, 3.1, 3.6, 4.1].map((v) => Y + v), 0.035, flat('#7d7c78'));
}
/** No. 31: a pale bay under a pointed gable with a window in it and a spike on top, a white porch at its foot. */
function no31(p, f, drop, q, Y) {
  const TRIM = plaster('#d2cfc6'), LINE = brick('#d0c9ba'), SASH = flat('#2f4038'), WALL = brick('#ad947a'), BASE = stone('#b1ada3'), PALE = plaster('#c9c5ba'), RAIL = flat('#5f2c2a');
  const { F, G, W, M } = sister(p, f, drop, q, Y, {
    wall: WALL, trim: TRIM, line: LINE, sash: SASH, base: BASE, bayWall: PALE, b0: 5.7, b1: 12.1, deep: 1.3, plain: [1.6, 16.2], doors: [4.25, 13.6], bay: [1.8, 4.6], balconies: [[4.2, 1.45], [13.55, 1.4]], cloth: [[null, null, null, null], [RAIL, null, RAIL, null]], courses: COURSES, dormers: [2.4, 15.2],
    gable(e, t, y) {
      gable(f, e, t, y, [[0, 3.1], [0.2, 3.1], [3.3, 1.5], [3.35, 1.62], [6.2, 0.18], [6.4, 0]], PALE, TRIM, RED); const F = front(f, e);
      for (const s of [-0.62, 0.62]) F.window(t + s, y + 0.75, 0.85, 1.6, { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.14, out: 0.09 }); F.hood(t, y + 2.6, 2.4, TRIM, 'arc', 0.3); F.block(t, 2.6, y + 0.45, y + 0.6, 0.2, TRIM);
      const [x, z] = at(e, t); p.limb([x, y + 6.2, z], [x, y + 8, z], 0.07, 0.02, IRON, 5); p.ball(0.16, IRON, x, y + 6.8, z);
    },
  });
  for (const t of [1.7, 4.2]) { const y = Math.max(Y + 0.7, p.ground(...at(M, t)) + 0.4); F.window(t, y, 1.5, Y + 3.4 - y, { frame: TRIM, bar: SASH, arch: true, bars: [1, 1], fw: 0.2, out: 0.1 }); } for (const [H, t] of [[F, 14.9], [G, 5.1]]) H.window(t, Y + 0.7, 1.6, 2.7, { frame: TRIM, bar: SASH, arch: true, bars: [1, 1], fw: 0.2, out: 0.1 });
  const c = 2.1, WHITE = plaster('#e0ddd4'); G.door(c, Y + 2.9, 1.7, { frame: WHITE, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2], arch: 0.4, fw: 0.2, out: 0.1 });
  for (const s of [-1.45, 1.45]) { const [x, z] = off(at(W.face, c + s), W.face.n, 0.45); p.cyl(0.19, 0.22, 2.9, 12, WHITE, x, Y + 1.45, z); p.box(0.6, 0.2, 0.6, WHITE, x, Y + 3, z); p.box(0.6, 2.2, 0.6, WHITE, x, Y - 1.1, z); }
  G.block(c, 3.8, Y + 3.1, Y + 3.45, 0.8, WHITE); G.block(c, 4.1, Y + 3.45, Y + 3.6, 0.95, WHITE); stoop(p, W.face, c, Y, 2.2);
}
/** No. 33, the corner to Övre Djupedalsgatan: orange brick over cut grey stone, a round tower with a lantern, deep balconies and a small crest. */
function no33(p, f, drop, q, Y) {
  const WALL = brick('#ae8b77'), LINE = stone('#b9ad98'), STONE = stone('#9f9b90'), JOINT = flat('#76726a'), SASH = flat('#4a2f2c'), PALE = plaster('#cfc4ac'), CAP = sheet('#5d5450'), RAILS = flat('#6a4743');
  const EAVE = Y + 23, { M, S } = shell(p, f, q, -drop, EAVE, EAVE + 3, WALL, MINT, { foot: STONE, footTop: Y + 4.6, corner: true }), W = bay(f, M, 4.7, 9.8, 1.0, 0.7), V = bay(f, M, 20.6, 24.9, 1.2);
  const F = front(f, M), G = front(f, W.face), K = front(f, V.face), D = front(f, S), o = { frame: LINE, bar: SASH, bars: [1, 1], fw: 0.13, out: 0.05, depth: 0.22, lit: 0.42 };
  for (const B of [W, V]) { f.walls(B.ring, -drop, Y + 4.6, STONE); f.walls(B.ring, Y + 4.6, EAVE + 0.02, WALL); f.quad(MINT, ...[0, 1, 2, 3].map((i) => { const c = [B.left.a, B.face.a, B.face.b, B.right.b][i], v = off(c, M.n, i % 3 ? 0.5 : -0.4); return [v[0], EAVE + (i % 3 ? 0.02 : 1.2), v[1]]; }), UP); }
  for (const [y0, y1, d, h] of [[4.6, 4.75, 0.12, STONE], [4.75, 4.95, 0.22, STONE], [18.35, 18.5, 0.1, LINE], [18.5, 18.7, 0.22, LINE], [22.3, 22.6, 0.3, LINE], [22.6, 23, 0.5, MINT]]) { for (const e of [M, S]) ledge(f, e, Y + y0, Y + y1, d, h); for (const B of [W, V]) f.band(B.ring, Y + y0, Y + y1, d, h); }
  for (const e of [M, S, W.face, V.face]) { corbels(f, e, Y + 22.3, LINE, { pitch: 0.5, w: 0.2, h: 0.75, d: 0.18 }); ledge(f, e, Y + 21.2, Y + 21.34, 0.08, LINE); }
  const wide = (H, t, k) => { const y = Y + SILL[k]; H.window(t, y, 2.05, HIGH[k], { ...o, bars: [2, 1] }); H.block(t, 2.5, y - 0.28, y - 0.13, 0.15, LINE); H.block(t, 0.36, y + HIGH[k] + 0.1, y + HIGH[k] + 0.4, 0.11, LINE); };
  const one = (H, t, k) => { const y = Y + SILL[k]; H.window(t, y, 1.05, HIGH[k], o); H.block(t, 1.5, y - 0.28, y - 0.13, 0.15, LINE); H.block(t, 1.4, y + HIGH[k] + 0.13, y + HIGH[k] + 0.3, 0.07, LINE); };
  for (let k = 0; k < 5; k++) {
    one(F, 1.4, k); one(F, 3.4, k); wide(G, W.face.len / 2, k); wide(K, 2.4, k); one(F, 27.4, k); one(F, 10.9, k);
    F.window(14.2, Y + SILL[k] - 0.5, 2.8, HIGH[k] + 0.55, { ...o, frame: WALL, bars: [2, 1], arch: k % 2 ? 0.5 : false, depth: 0.7 }); rail(f, M, 14.1, Y + SILL[k] - 0.5, 2.1, 1.25, k % 2 ? null : RAILS);
    for (const t of spread(0.8, S.len - 0.6, 6)) one(D, t, k);
  }
  const cut = { frame: LINE, bar: PALE, arch: true, bars: [1, 1], fw: 0.17, out: 0.08, depth: 0.3, lit: 0.42 }, gl = (e, t) => Math.max(Y + 0.9, p.ground(...at(e, t)) + 0.45);
  for (const t of [2.4, 10.9, 27.4]) F.window(t, gl(M, t), 0.95, Y + 3.7 - gl(M, t), cut); for (const [H, t] of [[G, W.face.len / 2], [K, 2.4]]) H.window(t, Y + 0.9, 1.9, 2.8, { ...cut, bars: [2, 1], arch: 0.6 }); for (const t of spread(1.6, S.len - 0.9, 5)) { const y = gl(S, t); if (Y + 3.7 - y > 1) D.window(t, y, 1, Y + 3.7 - y, cut); }
  F.window(14.1, Y + 0.25, 1.7, 3.1, { ...cut, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2], fw: 0.34, out: 0.16 }); stoop(p, M, 14.1, Y + 0.25, 2.3);
  F.keep(4.7, 9.8, 0, 99); F.keep(16.5, 24.9, 0, 99);
  const joints = Array.from({ length: 13 }, (_, i) => Y + 0.3 + i * 0.33); for (const H of [F, G, K, D]) { H.lines(joints, 0.03, JOINT); H.lines(SILL.flatMap((v, k) => [Y + v + 0.35, Y + v + HIGH[k] - 0.4]), 0.16, LINE); }
  // The crest over the last window: a small shaped top with a ball at each side.
  gable(f, M, 27.4, EAVE, [[0, 1.9], [0.7, 1.9], [0.75, 1.4], [1.6, 1.3], ...curve(1.6, 1.3, 2.9, 0.4, 1, 4), [3.5, 0.3], [3.7, 0]], PALE, LINE, MINT, 2.4);
  { const P = onto(...at(M, 27.4), M.n); for (const u of [-1.65, 1.65]) { const [x, , z] = P(u, 0, -0.2); finial(p, f, x, z, EAVE + 0.7, LINE); } plate(f, P, [M.n[0], 0, M.n[1]], 0, EAVE + 1.7, 0.5, 0.65, 0.12, LINE); }
  // The tower beside the balconies.
  const [x, z] = off(at(M, 18.6), M.n, 0.15), A = around(p, { x, z, n: M.n }, 16), r = 2.3, H = EAVE + 3.3;
  f.walls(A.ring(r), -drop, Y + 4.6, STONE); f.walls(A.ring(r), Y + 4.6, H, WALL);
  for (const [y0, y1, d, h] of [[4.6, 4.95, 0.2, STONE], [18.35, 18.7, 0.2, LINE], [23, 23.35, 0.22, LINE]]) f.band(A.ring(r), Y + y0, Y + y1, d, h); f.band(A.ring(r), H - 0.4, H - 0.2, 0.2, LINE); f.band(A.ring(r), H - 0.2, H, 0.42, CAP);
  for (const v of SILL.flatMap((s, k) => [s + 0.35, s + HIGH[k] - 0.4])) f.band(A.ring(r), Y + v, Y + v + 0.16, 0.012, LINE);
  A.faces(r, -0.4, (e, d) => {
    if (d < 0.97 && (d < 0.65 || d > 0.75)) return; const T = front(f, e), t = e.len / 2;
    for (let k = 0; k < 5; k++) { T.window(t, Y + SILL[k], 0.66, HIGH[k], { ...o, bars: [0, 1], fw: 0.1 }); T.block(t, 0.88, Y + SILL[k] - 0.28, Y + SILL[k] - 0.13, 0.13, LINE); }
    T.window(t, Y + 1.1, 0.62, 2.4, { ...cut, bars: [0, 1], fw: 0.11 });
  });
  A.faces(r, -2, (e, d, m) => { const P = onto(...m, e.n), N = [e.n[0], 0, e.n[1]]; if (Math.round(Math.acos(Math.max(-1, Math.min(1, d))) / (Math.PI / 8)) % 2) { plate(f, P, N, 0, EAVE + 1.55, 0.42, 0.42, 0.04, LINE, 12); plate(f, P, N, 0, EAVE + 1.55, 0.31, 0.31, 0.06, DARK, 12); } });
  A.stack([[r + 0.45, H], [r + 0.3, H + 0.45], [r - 0.15, H + 1.05], [1.6, H + 1.55], [0.9, H + 1.9], [0.68, H + 2.0]], CAP);
  p.lathe([[0.62, 0], [0.56, 0.2], [0.52, 1.7], [0.82, 1.8], [0.84, 1.95], [0.6, 2.05], [0.7, 2.4], [0.55, 2.8], [0.22, 3.2], [0.14, 3.6], [0.24, 3.75], [0.05, 3.95], [0.02, 5.6]], 12, sheet('#8f9a90'), x, H + 1.9, z);
  A.faces(0.56, -2, (e, d, m) => { const P = onto(...m, e.n); f.quad(DARK, P(-0.07, H + 2.35, 0.02), P(0.07, H + 2.35, 0.02), P(0.07, H + 3.4, 0.02), P(-0.07, H + 3.4, 0.02), [e.n[0], 0, e.n[1]]); });
  // Roof windows on the flat middle, read off the aerial photo.
  for (const [x, z] of [[-923, 1332.5], [-920.7, 1332], [-922.5, 1334.7], [-920.1, 1334.5], [-916.8, 1333.5], [-916.3, 1336], [-916.1, 1337.5], [-919.8, 1336.7], [-914, 1346.5]]) f.block(...L(x, z), ...M.n, 1.15, EAVE + 2.9, EAVE + 3.12, 0.95, DARK);
  for (const t of [2.4, 12, 14.6]) dormer(p, f, M, t, EAVE, MINT, SASH); for (const t of [0.25, M.len - 0.2]) F.drain(t, p.ground(...at(M, t)), EAVE - 0.8, PIPE, 0.16);
  for (const [t, b] of [[2, 6], [14, 7], [26, 6]]) { const c = off(at(M, t), M.n, -b); f.chimney(...c, EAVE + 2.7, EAVE + 5, 1.3, 0.8, CHIMNEY); }
  yard(f, q, Y, SILL, SASH, LINE);
}
/** No. 25, built in 1986: six low floors of brown-yellow brick on a plastered foot with arches, a slanted bay with wide windows, a red mansard. */
function no25(p, f, drop, q, Y) {
  const WALL = brick('#a08a6e'), DARKER = brick('#96694f'), FOOT = plaster('#a39d92'), SASH = flat('#6e3430'), PANEL = flat('#8c4d49'), EAVE = Y + 21.4, S = [5.2, 7.95, 10.7, 13.45, 16.2, 18.95];
  const { M } = shell(p, f, q, -drop, EAVE, EAVE + 3.6, WALL, RED, { foot: FOOT, footTop: Y + 4.45, inset: 1.5, over: 0.27 }), W = bay(f, M, 6.0, 12.4, 1.5, 1.2), F = front(f, M), G = front(f, W.face), K = [W.left, W.right].map((e) => front(f, e));
  f.walls(W.ring, -drop, Y + 4.45, FOOT); f.walls(W.ring, Y + 4.45, EAVE, WALL);
  for (const [y0, y1, d, h] of [[4.45, 4.7, 0.16, FOOT], [20.9, 21.05, 0.1, WALL], [21.05, 21.4, 0.28, WALL]]) { ledge(f, M, Y + y0, Y + y1, d, h); f.band(W.ring, Y + y0, Y + y1, d, h); }
  const o = { frame: SASH, bar: SASH, bars: [0, 0], fw: 0.06, out: 0.01, depth: 0.16, lit: 0.42 };
  S.forEach((v, k) => {
    const y = Y + v; for (const t of [1.35, 2.75, 18.4, 19.8]) { F.window(t, y, 0.95, 1.4, o); F.block(t, 1.02, y - 0.24, y - 0.04, 0.03, DARKER); }
    F.block(2.05, 0.3, y, y + 1.4, 0.02, DARKER);
    if (k === 5) G.window(2, y, 2, 1.55, { ...o, arch: 0.8, bars: [2, 0] }); else G.window(2, y, 2, 1.4, { ...o, bars: [2, 0] }); for (const H of K) H.window(H.e.len / 2, y, 0.8, 1.4, o);
    F.window(4.75, y - 0.55, 0.95, 2, { ...o, bars: [0, 1] }); F.window(14.4, y - 0.55, 1.5, 2, { ...o, bars: [1, 1] }); for (const t of [4.65, 14.3]) rail(f, M, t, y - 0.6, 1.35, 1.35);
    F.window(16.6, y, 0.6, 1.4, o);
  });
  const arch = { frame: FOOT, bar: SASH, arch: 0.5, bars: [1, 1], fw: 0.14, out: 0.06, lit: 0.6 }, lo = (t) => Math.max(Y + 0.35, p.ground(...at(M, t)) + 0.35);
  for (const t of [2, 4.6, 14.3]) { F.window(t, Y + 2.35, 1.5, 1.75, arch); F.block(t, 1.6, Y + 1.95, Y + 2.25, 0.04, PANEL); if (Y + 1.8 - lo(t) > 0.7) F.window(t, lo(t), 1.7, Y + 1.8 - lo(t), { ...arch, arch: false, lit: 0.9 }); }
  G.window(2, Y + 2.35, 2.3, 1.75, { ...arch, bars: [2, 1] }); G.window(2, Y + 0.3, 2.3, 1.5, { ...arch, arch: false, bars: [1, 0], lit: 0.9 });
  F.window(18.4, Y, 2, 3.3, { ...arch, arch: true, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2], fw: 0.45, out: 0.16, frame: stone('#8d8a83') }); stoop(p, M, 18.4, Y, 2.6);
  // The mansard follows the bay; wide roof windows with a flat lid.
  { const a = p.grow(W.ring, 0.42), b = p.grow(W.ring, -0.7); f.slope(a, b, EAVE, EAVE + 3.3, RED); p.prism(b, EAVE + 3.2, EAVE + 3.3, RED, RED); }
  { const [x, z] = off(at(W.face, 2), W.face.n, 0.15); f.dormer(x, z, ...W.face.n, EAVE + 0.35, 1.7, 1.9, 1.2, RED, RED, { frame: RED, bar: SASH, rise: 0, bars: [1, 0], sill: 0.3 }); }
  for (const t of [2.4, 17.6]) { const [x, z] = at(M, t); f.dormer(x, z, ...M.n, EAVE + 0.35, 2.7, 1.8, 1.6, RED, RED, { frame: FOOT, bar: FOOT, rise: 0, bars: [2, 0], sill: 0.35, trim: 0.5 }); }
  for (const t of [0.25, M.len - 0.25]) F.drain(t, p.ground(...at(M, t)), EAVE - 0.4, PIPE, 0.2);
  yard(f, q, Y, S, SASH, WALL, 1.4);
}
/** No. 23, the corner to Prinsgatan: dark red brick over pink-grey plaster, pale hoods over every window, a deep pale cornice and a low dark roof. */
function no23(p, f, drop, Y) {
  const WALL = brick('#6e504b'), TRIM = plaster('#d9d0bc'), BASE = plaster('#a8968b'), SASH = flat('#3b2f2c'), ROOF = MAUVE, GREEN = granite('#7f867c'), EAVE = Y + 20.7, TOP = EAVE + 2.8, S = [6.1, 9.7, 13.15, 16.6], H = [2.1, 2.1, 2.05, 1.9];
  const ring = [L(-926.4, 1255.2), L(-929.2, 1237.4), L(-930.4, 1236.5), L(-946.5, 1232.5), L(-949.4, 1244.8), L(-941.6, 1246.7), L(-942.4, 1256)], E = edge(ring[0], ring[1]), C = edge(ring[1], ring[2]), N = edge(ring[2], ring[3]), W = bay(f, E, 5, 11.6, 1.05, 1.5);
  f.walls(ring, -drop, Y + 5.3, BASE); f.walls(ring, Y + 5.3, EAVE, WALL); f.walls(W.ring, -drop, Y + 5.3, BASE); f.walls(W.ring, Y + 5.3, EAVE, WALL);
  for (const [y0, y1, d, h] of [[0, 0, 0, BASE], [5.3, 5.62, 0.16, TRIM], [7.55, 7.72, 0.06, TRIM], [16.2, 16.36, 0.1, TRIM], [19, 19.15, 0.12, TRIM], [19.15, 20.05, 0.05, TRIM], [20.05, 20.3, 0.26, TRIM], [20.3, 20.7, 0.5, TRIM]]) if (y1 > y0) for (const r of [ring, W.ring]) f.band(r, Y + y0, Y + y1, d, h);
  const o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.14, out: 0.07, depth: 0.22, lit: 0.42 };
  const col = (F, t, w = 1.05, bal = false) => S.forEach((v, k) => {
    const y = Y + v; F.window(t, bal && k ? y - 0.4 : y, w, H[k] + (bal && k ? 0.4 : 0), { ...o, arch: k === 0 }); if (!k) F.hood(t, y + H[0] + 0.14, w + 0.6, TRIM, 'arc', 0.34); else if (k < 3) F.hood(t, y + H[k] + 0.2, w + 0.55, TRIM, 'arc', 0.42); else F.block(t, 0.3, y + H[k] + 0.1, y + H[k] + 0.4, 0.13, TRIM);
    if (!bal || !k) { F.block(t, w + 0.5, y - 0.3, y - 0.14, 0.16, TRIM); if (k) for (const s of [-0.5, 0.5]) F.block(t + s, 0.14, y - 0.52, y - 0.3, 0.12, TRIM); }
  });
  const lower = (F, t, w = 1.1) => { const g = p.ground(...at(F.e, t)), y = Math.max(Y + 0.5, g + 0.4); F.window(t, Y + 2.85, w, 1.9, { ...o, frame: BASE, fw: 0.1, out: 0.03 }); if (Y + 2.3 - y > 0.8) F.window(t, y, w + 0.5, Y + 2.3 - y, { ...o, frame: SASH, bars: [1, 0], fw: 0.08, out: 0.03, lit: 0.85 }); };
  const F = front(f, E), G = front(f, W.face), Q = front(f, N);
  for (const t of [1.6, 3.4]) { col(F, t, 0.95); lower(F, t, 0.95); } for (const t of [13, 14.4, 16.6]) { col(F, t, 0.95, t < 15); if (t < 14 || t > 17) lower(F, t, 0.95); }
  col(G, 1.8, 1.25); lower(G, 1.8, 1.3); for (const e of [W.left, W.right]) { const K = front(f, e); col(K, e.len / 2, 0.85); lower(K, e.len / 2, 0.85); }
  for (const k of [1, 2, 3]) rail(f, E, 13.7, Y + S[k] - 0.45, 1.45, 1.05);
  spread(0.7, N.len - 0.5, 7).forEach((t, i) => { col(Q, t, 1.0, i === 1 || i === 5); lower(Q, t); if (i === 1 || i === 5) for (const k of [1, 2, 3]) rail(f, N, t, Y + S[k] - 0.45, 1.05, 1.05); });
  for (const e of [E, N, W.face]) { const n = Math.round(e.len / 1.1); for (let i = 0; i < n; i++) { const t = (e.len * (i + 0.5)) / n; if (e !== E || t < 4.8 || t > 11.8) plate(f, onto(...at(e, t), e.n), [e.n[0], 0, e.n[1]], 0, Y + 19.6, 0.24, 0.24, 0.1, WALL, 10); } corbels(f, e, Y + 20.05, TRIM, { pitch: 0.55, w: 0.2, h: 0.24, d: 0.2 }); }
  for (const H of [F, G, Q]) { if (H === F) F.keep(14, 16.8, 0, 99); H.lines([0.9, 1.7, 2.5, 4.9].map((v) => Y + v), 0.04, flat('#85756c')); }
  // The door with its carved arch of green-grey stone and a head on the keystone.
  { const t = 15.4, y = Math.max(Y - 1.2, p.ground(...at(E, t)) + 0.15), [x, z] = at(E, t), P = onto(x, z, E.n), NN = [E.n[0], 0, E.n[1]];
    F.window(t, y, 1.75, 3.5, { frame: GREEN, bar: OAK, glass: OAK, door: true, panes: true, arch: true, fw: 0.42, out: 0.16, bars: [1, 2] }); for (const s of [-1.55, 1.55]) { F.block(t + s, 0.56, y - 1.5, y + 2.5, 0.3, GREEN); F.block(t + s, 0.7, y + 2.5, y + 2.75, 0.42, GREEN); F.block(t + s, 0.5, y + 2.75, y + 4.2, 0.28, GREEN); const [vx, , vz] = P(s, 0, 0.22); p.lathe([[0.22, 0], [0.26, 0.2], [0.14, 0.4], [0.24, 0.75], [0.1, 1.0], [0.16, 1.15], [0.02, 1.3]], 8, GREEN, vx, y + 4.55, vz); }
    F.block(t, 3.9, y + 4.2, y + 4.55, 0.4, GREEN); F.block(t, 0.36, y + 3.25, y + 4.1, 0.3, GREEN); plate(f, P, NN, 0, y + 3.8, 0.2, 0.27, 0.34, GREEN, 10); stoop(p, E, t, y, 2.2); }
  // Low roof: a slope all round, a flat top, round-topped windows, the drum of the bay.
  { const top = p.grow(ring, -2); f.slope(p.grow(ring, 0.48), top, EAVE, TOP, ROOF); p.prism(top, TOP - 0.05, TOP, ROOF, ROOF); const b = p.grow(W.ring, -0.55); f.slope(p.grow(W.ring, 0.48), b, EAVE, EAVE + 2.3, ROOF); p.prism(b, EAVE + 2.2, EAVE + 2.3, ROOF, ROOF); }
  for (const t of [2.4, 13.7, 16.6]) dormer(p, f, E, t, EAVE - 0.1, ROOF, SASH); for (const t of [2.4, 7, 11.6]) dormer(p, f, N, t, EAVE - 0.1, ROOF, SASH, 1.3);
  F.drain(0.25, p.ground(...at(E, 0.2)), EAVE - 1.8, SASH, 0.16); for (const [x, z] of [[-934, 1250], [-938, 1240], [-945, 1238]]) f.chimney(...L(x, z), TOP - 0.3, TOP + 1.9, 1.3, 0.8, CHIMNEY);
  void C; for (const e of [edge(ring[4], ring[5]), edge(ring[5], ring[6])]) f.row(e, Math.max(2, Math.round(e.len / 2.8)), Y + S[0], 1.05, 1.8, { ...o, fw: 0.06, out: 0.02, depth: 0 }); for (const y of S.slice(1)) for (const e of [edge(ring[4], ring[5]), edge(ring[5], ring[6])]) f.row(e, Math.max(2, Math.round(e.len / 2.8)), Y + y, 1.05, 1.8, { ...o, fw: 0.06, out: 0.02, depth: 0 });
}
/** The houses behind, on Nordhemsgatan: four floors over a foot that grows down the slope, each with its eave (`EAVES`, by the base map) above the last; the corner house has a floor more. */
function behind(p, f, drop) {
  const W = [[-963.3, 1231.3], [-958.9, 1264], [-955.3, 1281.5], [-951.4, 1300.6], [-948, 1318.6], [-945.8, 1336.2], [-945.7, 1350.5], [-945.6, 1363.7]].map((v) => L(...v)), I = [[-949.3, 1244.9], [-948.8, 1262.4], [-945.2, 1280], [-941, 1298.4], [-937.2, 1317.4], [-934.6, 1336.2], [-934.5, 1350.5], [-933.6, 1364.3]].map((v) => L(...v));
  const LOOK = [[brick('#6e504b'), plaster('#d9d0bc'), MAUVE], [plaster('#c8b48c'), plaster('#ddd3bd'), RED], [brick('#b5966c'), plaster('#cbbd9f'), SALMON], [plaster('#b9a88f'), plaster('#d6ccb8'), RUST], [brick('#8f6656'), plaster('#c9bba0'), RED], [plaster('#cfc3a8'), plaster('#e0d8c6'), RED], [brick('#9c5f4d'), plaster('#cdbfa3'), RED]];
  const EAVES = [20, 20.4, 21.8, 24.5, 25, 26.4, 27.5]; // over the ground at the model's door, which is 9.9 m above the sea
  const SASH = flat('#4a3a33'), FOOT = granite('#8a847c'), Z = [1.9, 5.1, 8.3, 11.4];
  for (let i = 0; i < 7; i++) {
    const q = i ? { s: W[i], n: W[i + 1], bn: I[i + 1], bs: I[i] } : null, [wall, trim, roof] = LOOK[i], EAVE = EAVES[i], Y = EAVE - 14.4, footTop = Y + (i ? 1.1 : -2.2), o = { frame: trim, bar: SASH, bars: [1, 1], fw: 0.13, out: 0.05, depth: 0.2, lit: 0.42 };
    const fronts = [];
    if (q) { const s = (i === 6 ? hipped : shell)(p, f, q, -drop, EAVE, EAVE + 2.9, wall, roof, { foot: FOOT, footTop }); fronts.push(s.M); yard(f, q, Y, Z, SASH, trim); if (i === 6) fronts.push(s.N); if (i > 1) fire(f, W[i], I[i], EAVE, EAVE + 2.9); } else { // the corner to Prinsgatan
      const r = [L(-946.5, 1232.5), L(-960.9, 1228.9), ...W.slice(0, 2), I[1], I[0]]; f.walls(r, -drop, footTop, FOOT); f.walls(r, footTop, EAVE, wall); const top = p.grow(r, -2), out = p.grow(r, 0.5); f.slope(out, top, EAVE, EAVE + 2.9, roof); for (const k of [4, 5]) soffit(f, wall, r[k], r[(k + 1) % 6], out[k], out[(k + 1) % 6], EAVE); p.prism(top, EAVE + 2.85, EAVE + 2.9, roof, roof); fronts.push(edge(r[0], r[1]), edge(r[2], r[3]));
      for (const y of Z) f.row(edge(r[4], r[5]), 6, Y + y, 1.05, 1.7, { frame: trim, bar: SASH, fw: 0.06, out: 0.02, bars: [1, 1], lit: 0.4, depth: 0 }); stairs(p, f, L(-949.6, 1255.1), edge(r[4], r[5]).n, -drop, EAVE + 0.4, wall, roof, SASH); }
    fronts.forEach((e, j) => {
      const F = front(f, e), n = Math.max(3, Math.round(e.len / 2.7)), ts = spread(0.5, e.len - 0.5, n), gate = j ? -1 : Math.floor(n / 2);
      ts.forEach((t, c) => (i ? Z : [-1.4, ...Z]).forEach((v, k) => {
        const y = Y + v, g = p.ground(...at(e, t));
        if (!k && c === gate) { F.window(t, g + 0.1, 1.5, Math.min(3.4, Math.max(2.6, y + 1.9 - g)), { ...o, arch: true, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2], fw: 0.22, out: 0.12 }); return; }
        if (y > g + 0.3) { F.window(t, y, 1.05, 1.8, { ...o, arch: k === 2 && i % 2 ? 0.25 : false }); F.block(t, 1.5, y - 0.26, y - 0.13, 0.13, trim); }
        if (!k && y - g > 3.4) F.window(t, y - 2.6, 0.95, 1.3, { ...o, frame: FOOT }); // a floor more where the street lies low
      }));
      for (const [a, b] of gate < 0 || !i ? [[0, e.len]] : [[0, ts[gate] - 1], [ts[gate] + 1, e.len]]) F.block((a + b) / 2, b - a, footTop, footTop + 0.15, 0.08, trim);
      for (const [y0, y1, d] of [[4.35, 4.55, 0.12], [13.7, 13.95, 0.14], [13.95, 14.4, 0.4]]) ledge(f, e, Y + y0, Y + y1, d, trim);
      ts.forEach((t, c) => { if (c % 2) dormer(p, f, e, t, EAVE, roof, SASH, 1); }); F.drain(0.25, p.ground(...at(e, 0.3)), EAVE - 0.6, SASH, 0.16);
    });
    const a = W[i], b = I[i + 1]; for (const k of [0.35, 0.65]) f.chimney(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, EAVE + 2.5, EAVE + 4.8, 1.2, 0.8, CHIMNEY);
  }
}
