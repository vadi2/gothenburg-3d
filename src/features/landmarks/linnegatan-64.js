// The block of 1984 between Linnégatan and Sveagatan (Linnégatan 64 to 66, Olivedalsgatan 1 to 15): orange-brown brick over a base with white bands, a steep storey of red sheet,
// blunt gables at the corners and along Olivedalsgatan, stacks of balconies in pink-red steel with crossed bars, partly glazed.
// Plan: the map's own outlines. Eaves and gable tops: the open base map (metres over the sea, less 2). Roofs: the city's aerial photo of 2025. Both fronts at the corner of Linnégatan and Olivedalsgatan
// are read off an estate agent's photograph from the crossing (docs/reference/linnegatan.md).
// Guesses: the fronts to the north and to Sveagatan, which no photograph shows (Sveagatan's repeats the canted bays seen at the far end of Olivedalsgatan), and the yard.
import { paint } from '../../core/landmark-kit.js';
import { at, UNLIT } from './facade.js';
import { front, spread } from './haga-corners.js';
import { slab, upright } from './haga-kanonen.js';
import { door } from './linne-east.js';
import { bay, edge, off } from './linne-row.js';

const flat = (h) => paint(h, 0), sheet = (h) => paint(h, 'copper'), V = ([x, z], y) => [x, y, z];
const BRICK = paint('#b98f74', 'brick'), RED = sheet('#a85654'), RIM = flat('#8b3b3f'), PINK = flat('#a0616c'), PANEL = flat('#b3a5a6'), CREAM = flat('#cfbd9f'), BAND = flat('#cfd3cd'), CLARET = flat('#6a2831'), PIPE = flat('#3a2a27'), BROWN = flat('#493a33'), PALE = flat('#c9b9a5'), DARK = flat('#4a4243');
const O = [-776, 1664], L = (x, z) => [x - O[0], z - O[1]];
const FLOOR = 2.72, TALL = 33.5, SHORT = 31.9, EAST = 35.1, BASE = { [TALL]: TALL - 6 * FLOOR, [SHORT]: SHORT - 6 * FLOOR, [EAST]: EAST - 7 * FLOOR };

// Street walls, left to right seen from outside.
const NW = L(-822.2, 1633.7), SW = L(-828.9, 1693), S = edge(SW, L(-729.4, 1694.8)), SE = edge(S.b, L(-726.2, 1690.9)), E = edge(SE.b, L(-736.7, 1637.6)), NE = edge(E.b, L(-739.2, 1635.5)), N = edge(NE.b, NW);
const WN = edge(NW, L(-822.4, 1642.8)), W = edge(L(-820.2, 1642.8), L(-824.4, 1683.2)), WS = edge(L(-827, 1682.8), SW);
const HALL = [L(-824.6, 1657.2), L(-825.9, 1666.8), L(-808.2, 1668.7), L(-807.2, 1659.6)]; // the part across the western wing, one floor higher
// Yard walls, each with the eaves of the wing it carries; the piece inside the western part (0) is not built.
const YARD = [[-807, 1648.5, TALL], [-796.5, 1648.7, EAST], [-794.8, 1648.7, EAST], [-794.9, 1651.6, EAST], [-785.8, 1651.8, EAST], [-785.8, 1648.9, EAST], [-750.6, 1649.7, EAST], [-748.8, 1651.1, EAST], [-747.3, 1659.4, EAST], [-749.5, 1659.9, EAST], [-747.8, 1669.3, EAST], [-745, 1669, EAST], [-742.5, 1680, EAST], [-742.2, 1682.1, EAST],
  [-743.71, 1682.04, SHORT], [-751.5, 1681.8, SHORT], [-751.5, 1679.6, SHORT], [-755, 1679.6, SHORT], [-755, 1681.8, SHORT], [-760, 1681.7, SHORT], [-810.5, 1681.2, TALL], [-809.1, 1668.6, 0], [-808.1, 1659.5, TALL]].map(([x, z, y]) => [...L(x, z), y]);
// Along Olivedalsgatan the eaves step down behind the first balconies; the last part belongs to the corner of Sveagatan. The northern front rises by a step as well (from the base map).
const STEP = 17.3, LAST = 91, NORTH = 57;

export default [
  { name: 'Linnégatan 64 to 66, block of 1984', at: [-811, 1664], also: [[-783, 1646], [-738, 1665]], origin: O, heading: 0, sea: 2, door: [-47, 34], fine: true, build },
];

/** Where the line `d` metres behind wall e meets the one `c` metres behind wall g. */
export function cross(e, d, g, c) {
  const k = e.n[0] * g.n[1] - e.n[1] * g.n[0], u = e.a[0] * e.n[0] + e.a[1] * e.n[1] - d, v = g.a[0] * g.n[0] + g.a[1] * g.n[1] - c;
  return [(u * g.n[1] - v * e.n[1]) / k, (v * e.n[0] - u * g.n[0]) / k];
}

// The roof in section: edge over the street, top of the steep storey, ridge, edge over the yard, where the wall is a floor higher.
const RISE = [0, 2.7, 4.3, 2.9], depths = (ridge, yard) => [-0.25, 1.6, ridge, yard];
const DS = depths(5.7, 13), DW = depths(6.4, 14.4), DWS = depths(9, 17), DWN = depths(8.5, 16.5), DN = depths(6.5, 14.9), DE = depths(6.8, 15.8);
const cut = (e, t, D) => D.map((d) => off(at(e, t), e.n, -d)), meet = (e, D, g, C) => D.map((d, i) => cross(e, d, g, C[i]));
/** The same at a corner that is cut off by the wall `c`: up to the top of the steep storey the roof follows that wall. */
const blunt = (e, D, c, g, C) => D.map((d, i) => (i < 2 ? cross(e, d, c, d) : cross(e, d, g, C[i])));

function wing(f, e, y, A, B) {
  for (let i = 0; i < 3; i++) slab(f, RED, V(A[i], y + RISE[i]), V(B[i], y + RISE[i]), V(B[i + 1], y + RISE[i + 1]), V(A[i + 1], y + RISE[i + 1]));
  const n = [e.n[0], 0, e.n[1]], m = [-e.n[0], 0, -e.n[1]], h = y + RISE[3], down = [0, -1, 0], back = (q, d) => off(q, e.n, d);
  f.quad(RIM, V(A[0], y - 0.3), V(B[0], y - 0.3), V(B[0], y), V(A[0], y), n); f.quad(RIM, V(A[0], y - 0.3), V(B[0], y - 0.3), V(back(B[0], -0.3), y - 0.3), V(back(A[0], -0.3), y - 0.3), down);
  f.quad(RIM, V(A[3], h - 0.25), V(B[3], h - 0.25), V(B[3], h), V(A[3], h), m); f.quad(RIM, V(A[3], h - 0.25), V(B[3], h - 0.25), V(back(B[3], 1.6), h - 0.25), V(back(A[3], 1.6), h - 0.25), down);
}
/** End of a wing that stands free above its neighbour: below the eaves it stops at the walls. */
const cap = (f, n, y, A) => { const inward = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), w = inward(A[0], A[1], 0.135), z = A[3] && inward(A[3], A[2], 0.055); upright(f, BRICK, n, V(A[0], y), V(w, y), V(A[1], y + RISE[1])); upright(f, BRICK, n, V(w, y - 3), V(w, y), V(A[1], y + RISE[1]), V(A[2], y + RISE[2]), ...(z ? [V(A[3], y + RISE[3]), V(z, y + 2.6), V(z, y - 3)] : [V(A[2], y - 3)])); };

/** Brick above the eaves, `prof` = [distance, height above the eaves] along the wall from its highest side, with an edge of red sheet; the roof behind runs to `to`, given for every point.
 * `first` and `last` are the walls round the corner at its two ends, where the edges meet. */
function raised(f, e, t0, dir, y, prof, to, first, last) {
  const n = e.n, end = prof.length - 1, q = (i, d = 0) => { const g = i === 0 ? first : i === end && last; return d && g ? cross(e, -d, g, -d) : off(at(e, t0 + dir * prof[i][0]), n, d); };
  upright(f, BRICK, n, V(q(0), y - 0.35), ...prof.map(([, h], i) => V(q(i), y + h)), V(q(end), y - 0.35));
  for (let i = 0; i < end; i++) {
    const a = y + prof[i][1], b = y + prof[i + 1][1];
    f.quad(RIM, V(q(i, 0.14), a - 0.3), V(q(i + 1, 0.14), b - 0.3), V(q(i + 1, 0.14), b + 0.06), V(q(i, 0.14), a + 0.06), [n[0], 0, n[1]]);
    f.quad(RIM, V(q(i, 0.14), a - 0.3), V(q(i + 1, 0.14), b - 0.3), V(q(i + 1), b - 0.3), V(q(i), a - 0.3), [0, -1, 0]);
    slab(f, RED, V(q(i, 0.14), a + 0.06), V(q(i + 1, 0.14), b + 0.06), to(i + 1), to(i));
  }
}

const o = { frame: CREAM, bar: CREAM, bars: [0, 0], fw: 0.07, out: 0.02, depth: 0.14, lit: 0.42 }, red = { ...o, frame: CLARET, bar: CLARET };
const level = (y, k) => BASE[y] + k * FLOOR;
/** A column of upright windows; those of the middle floors reach lower, with a cream rail across. */
function column(F, y, t, ks, w = 0.85) {
  const top = ks.at(-1);
  for (const k of ks) { const tall = k && k < 5, s = level(y, k) + (tall ? 0.45 : 0.95); F.window(t, s, w, tall ? 1.95 : 1.45, k > 5 && k === top && y === TALL ? { ...o, bars: [2, 0] } : o); if (tall) F.block(t, w, s + 0.6, s + 0.7, 0.01, CREAM); }
}
const upTo = (n, from = 0) => Array.from({ length: n - from }, (_, i) => i + from);

/** Stack of balconies: `ks` the floors, `glass` those with panes up to the next one. */
function stack(f, e, y, t, w, d, ks, glass) {
  const B = bay(f, e, t - w / 2, t + w / 2, d), F = front(f, e), sides = [[B.left, 1], [B.face, 2], [B.right, 1]];
  for (const k of ks) {
    const s = level(y, k); F.block(t, w, s - 0.12, s + 0.16, d, PINK); F.window(t, s + 0.18, Math.min(2, w - 0.6), 2.15, { ...o, bars: [1, 0], frame: DARK, bar: DARK });
    if (glass.includes(k) && !ks.includes(k + 1)) F.block(t, w, s + 2.54, s + 2.66, d, PINK);
    for (const [b, n] of sides) {
      const P = (u, v, q) => V(off(at(b, u), b.n, q), v), N = [b.n[0], 0, b.n[1]], lo = s + 0.24, hi = s + 1.12, bar = (u0, v0, u1, v1, h) => f.quad(PINK, P(u0, v0, 0.02), P(u1, v1, 0.02), P(u1, v1 + h, 0.02), P(u0, v0 + h, 0.02), N);
      f.quad(PANEL, P(0, lo, 0), P(b.len, lo, 0), P(b.len, hi, 0), P(0, hi, 0), N); f.quad(PANEL, P(0, lo, -0.03), P(b.len, lo, -0.03), P(b.len, hi, -0.03), P(0, hi, -0.03), N.map((v) => -v));
      bar(0, hi - 0.03, b.len, hi - 0.03, 0.08);
      for (let i = 0; i < n; i++) { const u0 = (b.len * i) / n, u1 = (b.len * (i + 1)) / n; bar(u0, lo, u1, hi - 0.06, 0.06); bar(u0, hi - 0.06, u1, lo, 0.06); f.quad(PINK, P(u0, lo, 0.02), P(u0 + 0.07, lo, 0.02), P(u0 + 0.07, hi, 0.02), P(u0, hi, 0.02), N); }
      if (glass.includes(k)) front(f, b).window(b.len / 2, hi + 0.1, b.len - 0.14, FLOOR - 1.4, { ...o, bars: [n, 0], frame: PINK, bar: PINK, depth: 0.02, out: 0.01 });
    }
  }
}

/** Two or three narrow panes in a box in the steep storey, and pairs of skylights beside it. */
function box(f, e, y, t) {
  const P = (u, v, d) => V(off(at(e, t + u), e.n, -d), y + v), N = [e.n[0], 0, e.n[1]], r = 0.95, S3 = [e.n[1], 0, -e.n[0]], D = 0.45;
  f.quad(RED, P(-r, 0.4, D), P(r, 0.4, D), P(r, 2.5, D), P(-r, 2.5, D), N); slab(f, RED, P(-r - 0.08, 2.5, D - 0.1), P(r + 0.08, 2.5, D - 0.1), P(r + 0.08, 2.65, 1.7), P(-r - 0.08, 2.65, 1.7));
  for (const s of [-1, 1]) f.quad(RED, P(s * r, 0.4, D), P(s * r, 2.5, D), P(s * r, 2.5, 1.6), P(s * r, 0.4, 0.2), S3.map((v) => v * s));
  f.window(...off(at(e, t), e.n, -D), ...e.n, y + 0.75, 1.5, 1.5, { ...o, frame: RIM, bar: RIM, bars: [2, 0], depth: 0.05 });
}
function skylight(f, e, y, t) { const P = (u, v) => V(off(at(e, t + u), e.n, 0.29 - (v * 1.85) / 2.7), y + v); for (const [u, h, v, hex] of [[0.48, 0.75, 2.15, BAND], [0.4, 0.83, 2.07, UNLIT]]) { const l = hex === UNLIT ? 0.03 : 0, Q = (a, b) => { const q = P(a, b); return [q[0], q[1] + l, q[2]]; }; slab(f, hex, Q(-u, h), Q(u, h), Q(u, v), Q(-u, v)); } }

/** Canted bay of brick with brown windows over pale panels, as at the corner of Sveagatan. */
function canted(p, f, e, y, t, floors) {
  const B = bay(f, e, t - 2.3, t + 2.3, 1, 1), b = BASE[y], top = b + floors * FLOOR + 0.2;
  f.walls(B.ring, b - 0.1, top, BRICK); p.prism(B.ring, b - 0.14, b - 0.08, BAND, BAND); f.band(B.ring, b - 0.1, b + 0.25, 0.08, BAND); f.band(B.ring, top - 0.2, top + 0.1, 0.15, RIM); p.prism(p.grow(B.ring, 0.15), top + 0.1, top + 0.2, RED, RED);
  for (const q of [B.left, B.face, B.right]) { const F = front(f, q); for (let k = 0; k < floors; k++) { F.window(q.len / 2, b + k * FLOOR + 0.95, q.len - 0.5, 1.45, { ...o, frame: BROWN, bar: BROWN, bars: [q === B.face ? 2 : 0, 0] }); F.block(q.len / 2, q.len - 0.4, b + k * FLOOR + 0.3, b + k * FLOOR + 0.85, 0.03, PALE); } }
}

function build(p, f, drop) {
  const wall = (e, y1, t0 = 0, t1 = e.len) => f.quad(BRICK, V(at(e, t0), -drop), V(at(e, t1), -drop), V(at(e, t1), y1), V(at(e, t0), y1), [e.n[0], 0, e.n[1]]);
  const g = (e, t) => p.ground(...at(e, t, 0.4));
  for (const e of [WN, W, WS]) wall(e, TALL); wall(S, TALL, 0, STEP); wall(S, SHORT, STEP, LAST); for (const e of [SE, E, NE]) wall(e, EAST); wall(S, EAST, LAST); wall(N, EAST, 0, NORTH); wall(N, TALL, NORTH);
  // Returns beside the two corner blocks.
  for (const [a, b] of [[WN.b, W.a], [W.b, WS.a]]) wall(edge(a, b), TALL);

  // Roofs.
  const nw = meet(N, DN, WN, DWN), sw = meet(WS, DWS, S, DS);
  wing(f, WN, TALL, nw, cut(WN, WN.len, DWN)); wing(f, W, TALL, cut(W, -1, DW), cut(W, W.len + 1, DW)); wing(f, WS, TALL, cut(WS, 0, DWS), sw);
  cap(f, [0, 1], TALL, cut(WN, WN.len, DWN)); cap(f, [0, -1], TALL, cut(WS, 0, DWS));
  const s1 = cut(S, STEP, DS), s2 = cut(S, LAST, DS), n1 = cut(N, NORTH, DN);
  wing(f, S, TALL, sw, s1); cap(f, [1, 0], TALL, s1); wing(f, S, SHORT, s1, s2);
  // Over the yard the western wing's roof reaches a little past that step: brick under its edge, down to the lower roof.
  { const a = L(-811.4, 1685.7), b = L(-810.6, 1685.7), c = L(-810.5, 1681.2); for (const [n, g, h] of [[[0, 1], a, b], [[1, 0], b, c]]) upright(f, BRICK, n, V(g, TALL - 3), V(g, TALL + 2.68), V(h, TALL + 2.68), V(h, TALL - 3)); }
  // The high corner begins over the street at LAST, but over the yard not before the eastern wing: its roof ends there in a point.
  { const k = blunt(S, DS, SE, E, DE), a = s2.slice(0, 3), [q, m] = [a[2], k[3]], c = L(-743.71, 1682.04); // c: on the wall under the point
    cap(f, [-1, 0], EAST, a); wing(f, S, EAST, [...a, m], k); upright(f, BRICK, [m[1] - q[1], q[0] - m[0]], V(q, EAST - 3), V(q, EAST + RISE[2]), V(m, EAST + RISE[3]), V(c, EAST + 2.6), V(c, EAST - 3)); }

  wing(f, E, EAST, blunt(E, DE, SE, S, DS), blunt(E, DE, NE, N, DN)); wing(f, N, EAST, blunt(N, DN, NE, E, DE), n1); cap(f, [-1, 0], EAST, n1); wing(f, N, TALL, n1, nw);
  for (const [c, a, b, K] of [[SE, blunt(S, DS, SE, E, DE), blunt(E, DE, SE, S, DS)], [NE, blunt(E, DE, NE, N, DN), blunt(N, DN, NE, E, DE)]]) {
    slab(f, RED, V(a[0], EAST), V(b[0], EAST), V(b[1], EAST + RISE[1]), V(a[1], EAST + RISE[1])); slab(f, RED, V(a[1], EAST + RISE[1]), V(b[1], EAST + RISE[1]), V(a[2], EAST + RISE[2]));
    f.quad(RIM, V(a[0], EAST - 0.3), V(b[0], EAST - 0.3), V(b[0], EAST), V(a[0], EAST), [c.n[0], 0, c.n[1]]); f.quad(RIM, V(a[0], EAST - 0.3), V(b[0], EAST - 0.3), V(c.b, EAST - 0.3), V(c.a, EAST - 0.3), [0, -1, 0]);
  }
  // Tall gables at three corners, falling to both sides.
  const HIGH = [[0, 5.1], [2.3, 4.1], [4.6, 0.75], [5.6, 0]], K = (q, y) => () => V(q[2], y + RISE[2]);
  raised(f, WS, WS.len, -1, TALL, HIGH, K(sw, TALL), S); raised(f, S, 0, 1, TALL, HIGH, K(sw, TALL), WS); raised(f, N, N.len, -1, TALL, HIGH, K(nw, TALL), WN); raised(f, WN, 0, 1, TALL, HIGH, K(nw, TALL), N);
  { const k = K(blunt(S, DS, SE, E, DE), EAST), P = [[0, 5.4], [2.4, 4.5], [4.6, 0.75], [5.6, 0]]; raised(f, S, S.len, -1, EAST, P, k, SE); raised(f, SE, 0, 1, EAST, [[0, 5.4], [SE.len, 5.4]], k, S, E); raised(f, E, 0, 1, EAST, P, k, SE); }

  // The part across the western wing, under a hipped roof of its own.
  const HY = TALL + FLOOR, H = HALL.map((a, i) => edge(a, HALL[(i + 1) % 4])), ringAt = (d) => H.map((e, i) => cross(H[(i + 3) % 4], d, e, d)), r0 = ringAt(-0.25), r1 = ringAt(1.5), r2 = ringAt(4);
  H.forEach((e, i) => {
    const j = (i + 1) % 4; wall(e, HY); slab(f, RED, V(r0[i], HY), V(r0[j], HY), V(r1[j], HY + 2.3), V(r1[i], HY + 2.3)); slab(f, RED, V(r1[i], HY + 2.3), V(r1[j], HY + 2.3), V(r2[j], HY + 3), V(r2[i], HY + 3));
    f.quad(RIM, V(r0[i], HY - 0.3), V(r0[j], HY - 0.3), V(r0[j], HY), V(r0[i], HY), [e.n[0], 0, e.n[1]]); f.quad(RIM, V(r0[i], HY - 0.3), V(r0[j], HY - 0.3), V(e.b, HY - 0.3), V(e.a, HY - 0.3), [0, -1, 0]);
  });
  slab(f, RED, ...r2.map((q) => V(q, HY + 3)));

  // Olivedalsgatan's two blunt gables: a flat bay that rises a floor above the eaves on its western side and falls to them on the other.
  const BLUNT = [23.2, 49], bays = BLUNT.map((t) => bay(f, S, t, t + 4.8, 0.7));
  bays.forEach((B, i) => {
    const e = B.face, prof = [[0, 3.1], [2.6, 2.8], [3.4, 2.1], [4.3, 0.35], [4.8, 0]]; for (const q of [B.left, e, B.right]) wall(q, SHORT);
    raised(f, e, 0, 1, SHORT, prof, (k) => V(off(at(e, prof[k][0]), e.n, -4.8), SHORT + Math.max(prof[k][1], 0) + 0.3));
    const l = at(S, BLUNT[i]); f.quad(BRICK, V(e.a, SHORT - 0.3), V(e.a, SHORT + 3.1), V(off(l, S.n, -3.4), SHORT + 3.4), V(off(l, S.n, -3.4), SHORT - 0.3), [-1, 0, 0]);
  });

  // Yard: plain walls a floor higher than to the street, and what stands out from them under the roof.
  YARD.forEach((a, i) => {
    const e = edge(a, YARD[(i + 1) % YARD.length]), y = a[2], h = y + RISE[3] - 0.2; if (!y) return; wall(e, h);
    const ground = Math.max(p.ground(...at(e, 0, 0.5)), p.ground(...at(e, e.len, 0.5))) + 0.7;
    if (e.len > 2.6) for (const t of spread(0.2, e.len - 0.2, Math.max(1, Math.round(e.len / 2.9)))) for (let k = -2; k < 8; k++) { const s = level(y, k) + 0.85; if (s > ground && s + 1.6 < h) f.window(...at(e, t), ...e.n, s, 1.05, 1.45, { ...o, bars: [1, 0], depth: 0 }); }
  });
  for (const [a, b, c, d] of [[3, 4, 5, 2], [9, 10, 11, 8], [16, 17, 18, 15]]) { const h = YARD[a][2] + RISE[3] - 0.2, q = [a, b, c, d].map((i) => YARD[i]), m = edge(q[0], q[1]).n; slab(f, RED, V(off(q[0], m, 0.2), h), V(off(q[1], m, 0.2), h), V(off(q[2], m, -2.5), h + 0.5), V(off(q[3], m, -2.5), h + 0.5));
    for (const [g, k, away] of [[q[0], q[3], q[1]], [q[1], q[2], q[0]]]) { const D = (g[0] - k[0]) * m[0] + (g[1] - k[1]) * m[1]; upright(f, BRICK, [g[0] - away[0], g[1] - away[1]], V(g, h), V(g, h + 0.1 / (D + 2.7)), V(k, h + (0.5 * (D + 0.2)) / (D + 2.7)), V(k, h)); } }

  // ---- the fronts ----
  const six = upTo(6), seven = upTo(7), F = { WN: front(f, WN), W: front(f, W), WS: front(f, WS), S: front(f, S), H: front(f, H[0]), E: front(f, E), N: front(f, N), SE: front(f, SE) };
  const pipe = (e, t, y) => { for (const s of [-0.13, 0.13]) f.drain(e, t + s, g(e, t), y - 0.2, { out: 0.07, hex: PIPE }); };
  column(F.WS, TALL, WS.len - 1.5, seven); for (const s of [5.9, 7.2]) column(F.WS, TALL, WS.len - s, six);
  const M = 24.1; for (const t of [2, 3.4, 6.2, 8.5, 10.9, 12.5]) column(F.W, TALL, M + t, six); pipe(W, M + 7.35, TALL); stack(f, W, TALL, M + 14.7, 2.6, 1.7, upTo(6), [4, 5, 2]);
  for (const t of [1.6, 5.2, 8.2, 9.7]) column(F.W, TALL, 14.4 - t, six); pipe(W, 11, TALL); stack(f, W, TALL, 1.9, 2.8, 1.7, upTo(6), [3]);
  for (const t of [1.3, 2.7, 8.9]) column(F.H, TALL, H[0].len - t, seven); stack(f, H[0], TALL, H[0].len - 6, 3.6, 1.5, upTo(7, 1), [1, 2, 3, 4, 5]); F.H.window(H[0].len - 5.3, level(TALL, 0) + 0.95, 0.85, 1.45, o); F.H.window(H[0].len - 6.7, level(TALL, 0) + 0.95, 0.85, 1.45, o);
  column(F.WN, TALL, 1.5, seven); for (const t of [5.6, 6.9]) column(F.WN, TALL, t, six);

  column(F.S, TALL, 1.5, seven); for (const t of [4.9, 6, 9.2]) column(F.S, TALL, t, six); pipe(S, 8.2, TALL); stack(f, S, TALL, 14.9, 3.4, 1.5, upTo(6, 1), [1, 2, 3, 4]); F.S.window(12.3, level(TALL, 0) + 0.95, 0.85, 1.45, o); F.S.window(14.9, level(TALL, 0) + 0.95, 1.5, 1.45, { ...o, bars: [1, 0] });
  for (const t of [18.4, 19.5, 21.6, 37.2, 39.6, 40.7, 44.4, 46.5, 47.6, 62.6, 65.2, 66.3]) column(F.S, SHORT, t, six);
  for (const B of bays) { const G = front(f, B.face); for (const t of [1.5, 2.8]) column(G, SHORT, t, six); G.window(1.7, level(SHORT, 6) + 0.6, 0.85, 1.5, o); }
  stack(f, S, SHORT, 31.4, 4.4, 1.5, six, [1, 2, 4]); stack(f, S, SHORT, 57.2, 4.4, 1.5, six, [0, 2, 3, 4]); pipe(S, 42.85, SHORT); pipe(S, 69.4, SHORT);
  for (const t of [76, 86]) canted(p, f, S, SHORT, t, 6); for (const t of [71.6, 80.2, 81.6]) column(F.S, SHORT, t, six); for (const t of [94, 96.6]) column(F.S, EAST, t, seven);
  column(F.SE, EAST, SE.len / 2, seven, 1.5);
  F.SE.window(SE.len / 2, EAST + 1.3, 1.5, 1.5, { ...o, bars: [2, 0] }); F.S.window(S.len - 1.4, EAST + 1.3, 0.85, 1.5, o); F.E.window(1.4, EAST + 1.3, 0.85, 1.5, o);
  for (const t of [1.6, 4.6, 7.6]) for (let k = -1; k < 7; k++) f.window(...at(H[2], t), ...H[2].n, level(TALL, k) + 0.85, 1.05, 1.45, { ...o, bars: [1, 0], depth: 0 });
  for (const t of [11, 23, 35, 46]) canted(p, f, E, EAST, t, 7); for (const t of [3, 6.4, 15.4, 18.6, 27.4, 30.6, 39, 42, 51.6]) column(F.E, EAST, t, seven);
  for (const [i, t] of spread(3, NORTH - 1, 20).entries()) column(F.N, EAST, t + (i % 2 ? -0.7 : 0.7), seven); for (const t of [60.2, 61.4, 65.2, 68.2, 69.4, 73, 76.4]) column(F.N, TALL, t, six); column(F.N, TALL, N.len - 1.5, seven);

  for (const [e, y, ts] of [[W, TALL, [M + 1.9, M + 10.6, 4.4, 12.6]], [S, SHORT, [21, 38.6, 44.2, 64.4]], [S, TALL, [9.6]], [E, EAST, [8, 20, 32, 44]], [N, EAST, [8, 20, 32, 44]], [N, TALL, [64, 72]]]) for (const t of ts) box(f, e, y, t);
  for (const [e, y, ts] of [[W, TALL, [M + 5, M + 7.3, 7.2, 9.6]], [S, SHORT, [34.6, 41.4, 47, 61, 67]], [S, TALL, [12.2, 14]], [WS, TALL, [2, 3.6]], [E, EAST, [13.4, 26, 38]], [N, EAST, [13, 26, 38, 50]]]) for (const t of ts) skylight(f, e, y, t);

  // Foot of the house: two floors with claret frames between white bands at Linnégatan, one floor under a white band along Olivedalsgatan and Sveagatan.
  const two = (G, t0, t1, ts, doors = []) => {
    const b = BASE[TALL], c = (t0 + t1) / 2, w = t1 - t0; G.block(c, w, b - 0.5, b - 0.06, 0.14, BAND); G.block(c, w, b - 0.06, b + 0.04, 0.24, BAND); G.block(c, w, b - 3.5, b - 3.14, 0.12, BAND); G.block(c, w, b - 3.14, b - 3.06, 0.2, BAND);
    for (const [t, v] of ts) { G.window(t, b - 2.55, v, 1.45, { ...red, bars: [v > 1.5 ? 2 : 0, 0] }); if (!doors.some((d) => Math.abs(d - t) < 1.6)) { const s = Math.max(b - 5.55, g(G.e, t) + 0.55); if (b - 4 - s > 0.7) G.window(t, s, v, b - 4 - s, { ...red, bars: [v > 1.5 ? 2 : 0, 0] }); } }
    for (const d of doors) door(p, G, d, 1.3, b - 3.75, { frame: CLARET, bar: CLARET, glass: CLARET });
  };
  two(F.WS, 0, WS.len, [[WS.len - 1.5, 0.9], [WS.len - 6.5, 2.2]]); two(F.WN, 0, WN.len, [[1.5, 0.9], [6.2, 2.2]]); two(F.H, 0, H[0].len, [[1.4, 0.9], [4, 1.6], [7.6, 1.6]]);
  two(F.W, 0, 14.4, [[3, 1.6], [6.4, 1.6], [9.8, 0.9], [12.8, 0.9]], [8]); two(F.W, M, W.len, [[M + 2.7, 1.6], [M + 6.2, 0.9], [M + 11.6, 1.6]], [M + 4.6, M + 9]);
  two(F.S, 0, STEP, [[1.5, 0.9], [5.5, 1.7], [9.4, 1.6], [15.4, 0.9]], [12.4]); two(F.N, NORTH, N.len, [[60.8, 1.6], [65.2, 0.9], [68.8, 1.6], [73, 1.6], [N.len - 1.5, 0.9]]);
  const one = (G, y, t0, t1, n, every) => {
    const b = BASE[y], c = (t0 + t1) / 2, w = t1 - t0; G.block(c, w, b - 0.75, b - 0.1, 0.12, BAND); G.block(c, w, b - 0.1, b, 0.22, BAND);
    spread(t0 + 0.3, t1 - 0.3, n).forEach((t, i) => { const s = g(G.e, t), top = b - 0.95; if (i % every === 1) door(p, G, t, 1.4, top, { frame: CLARET, bar: CLARET, glass: CLARET }); else if (top - s > 1.5) G.window(t, s + 0.7, 2, top - s - 0.7, { ...red, bars: [1, 0], lit: 0.7 }); });
  };
  one(F.S, SHORT, STEP, 23.1, 2, 9); one(F.S, SHORT, 28.1, 48.9, 7, 4); one(F.S, SHORT, 53.9, LAST, 12, 4); one(F.S, EAST, LAST, S.len, 2, 9); one(F.SE, EAST, 0, SE.len, 1, 9); one(F.E, EAST, 0, E.len, 17, 4); one(F.N, EAST, 0, NORTH, 17, 4);
  for (const B of bays) one(front(f, B.face), SHORT, 0, B.face.len, 1, 9);
  // Chimneys and vents along the ridge.
  for (const [e, t, y, d] of [[W, 5, TALL, 6.4], [W, 33, TALL, 6.4], [S, 12, TALL, 5.7], [S, 36, SHORT, 5.7], [S, 60, SHORT, 5.7], [S, 80, SHORT, 5.7], [E, 14, EAST, 6.8], [E, 40, EAST, 6.8], [N, 14, EAST, 6.5], [N, 40, EAST, 6.5], [N, 66, TALL, 6.5]]) f.chimney(...at(e, t, -d), y + 3.8, y + 5.6, 1, 0.8, RED);
}
