// The block of 1984 between Linnégatan and Sveagatan (Linnégatan 64 to 66, Olivedalsgatan 1 to 15): orange-brown brick over a base with white bands, a steep storey of red sheet,
// blunt gables at the corners and along Olivedalsgatan, stacks of balconies in pink-red steel with crossed bars, partly glazed.
// Plan: the map's own outlines; in the yard they follow the fronts of the balconies, so the walls there are the open base map's, two metres further in. Eaves, gable tops and the bays of
// Sveagatan: the base map (metres over the sea, less 2). Roofs, their two steps and the balconies' own roofs: the city's aerial photo of 2025. Both fronts at the corner of Linnégatan and Olivedalsgatan
// are read off an estate agent's photograph from the crossing; the fronts to Sveagatan and to the north, the yard's southern wall and most of its western one off the picture from the air on the
// housing association's page (docs/reference/linnegatan.md).
// Guesses: the yard's walls to the north and east (only their roofs are seen), its doors, and the ground floors to Sveagatan and the north.
import { paint } from '../../core/landmark-kit.js';
import { at, UNLIT } from './facade.js';
import { front, spread } from './haga-corners.js';
import { slab, upright } from './haga-kanonen.js';
import { door } from './linne-east.js';
import { bay, edge, off } from './linne-row.js';

const flat = (h) => paint(h, 0), sheet = (h) => paint(h, 'copper'), V = ([x, z], y) => [x, y, z];
const BRICK = paint('#b98f74', 'brick'), RED = sheet('#a85654'), RIM = flat('#8b3b3f'), RAIL = flat('#a0616c'), INFILL = flat('#b3a5a6'), CREAM = flat('#cfbd9f'), BAND = flat('#cfd3cd'), CLARET = flat('#6a2831'), PIPE = flat('#3a2a27'), BROWN = flat('#493a33'), PALE = flat('#c9b9a5'), DARK = flat('#4a4243'), GREEN = flat('#3d6a5c'), TAN = flat('#a08a78'), GLASSY = flat('#aebbc0');
const O = [-776, 1664], L = (x, z) => [x - O[0], z - O[1]];
const FLOOR = 2.72, TALL = 33.5, SHORT = 31.9, EAST = 35.1, BASE = { [TALL]: TALL - 6 * FLOOR, [SHORT]: SHORT - 6 * FLOOR, [EAST]: EAST - 7 * FLOOR };

// Street walls, left to right seen from outside.
const NW = L(-822.2, 1633.7), SW = L(-828.9, 1693), S = edge(SW, L(-729.4, 1694.8)), SE = edge(S.b, L(-726.2, 1690.9)), E = edge(SE.b, L(-736.7, 1637.6)), NE = edge(E.b, L(-739.2, 1635.5)), N = edge(NE.b, NW);
const WN = edge(NW, L(-822.4, 1642.8)), W = edge(L(-820.2, 1642.8), L(-824.4, 1683.2)), WS = edge(L(-827, 1682.8), SW);
const HALL = [L(-824.6, 1657.2), L(-825.9, 1666.8), L(-808.2, 1668.7), L(-807.2, 1659.6)]; // the part across the western wing, one floor higher
// Yard walls, each with the eaves of the wing it carries; the piece inside the western part (0) is not built.
const YARD = [[-808.3, 1647, TALL], [-802.2, 1647.2, EAST], [-794.9, 1647.3, EAST], [-794.9, 1651.6, EAST], [-785.8, 1651.8, EAST], [-785.8, 1647.5, EAST], [-774.1, 1647.7, EAST], [-774.1, 1649.4, EAST], [-770.4, 1649.4, EAST], [-770.4, 1647.8, EAST],
  [-759.4, 1647.9, EAST], [-759.4, 1649.6, EAST], [-756, 1649.6, EAST], [-756, 1647.9, EAST], [-747.2, 1648, EAST], [-745.05, 1659, EAST], [-749.5, 1659.9, EAST], [-747.8, 1669.3, EAST], [-742.9, 1668.4, EAST],
  [-740.4, 1682.05, EAST], [-751.5, 1681.8, EAST], [-751.5, 1679.6, EAST], [-755, 1679.6, EAST], [-755, 1681.8, EAST], [-760.8, 1681.7, SHORT], [-811.35, 1681.2, TALL], [-812.2, 1681.2, TALL], [-810.5, 1668.4, 0], [-809.6, 1659.3, TALL]].map(([x, z, y]) => [...L(x, z), y]);
const YE = YARD.map((a, i) => edge(a, YARD[(i + 1) % YARD.length]));
// Along Olivedalsgatan the eaves step down behind the first balconies and up again for the last part, which belongs to the corner of Sveagatan. The northern front rises by a step as well.
const STEP = 17.3, LAST = 67.9, NORTH = 62.7;
// Where the highest part meets the lower ones, sheet covers one more storey: from here up, between these places on the two fronts.
const MID = EAST - FLOOR, SHEET = [[N, 11.5, NORTH], [S, LAST, 84]];
// Flat bays of brick with one storey of air under them: wall, from, to, floors, windows in front, whether one looks out sideways to the left or right.
const JUTS = [[E, 8.05, 14.5, 7, [1.3], 'right'], [E, 25.7, 29.2, 7, [], 'left'], [E, 40.2, 47.2, 7, [0.9, 5.4]], [N, 16.7, 20.8, 6, [], 'left'], [N, 31.9, 35.6, 6, [], 'left'], [N, 52.7, 56.4, 6, [], 'left']];
const POSTS = JUTS.filter(([e, a, b]) => e === E && b - a > 5).flatMap(([e, a, b]) => [a + 1.6, b - 1.6].map((t) => { const [x, z] = off(at(e, t), e.n, 0.75); return [[x - 0.18, z - 0.18], [x + 0.18, z - 0.18], [x + 0.18, z + 0.18], [x - 0.18, z + 0.18]]; }));

export default [
  { name: 'Linnégatan 64 to 66, block of 1984', at: [-811, 1664], also: [[-783, 1646], [-738, 1665]], origin: O, heading: 0, sea: 2, door: [-47, 34], fine: true, solids: POSTS, build },
];

/** Where the line `d` metres behind wall e meets the one `c` metres behind wall g. */
export function cross(e, d, g, c) {
  const k = e.n[0] * g.n[1] - e.n[1] * g.n[0], u = e.a[0] * e.n[0] + e.a[1] * e.n[1] - d, v = g.a[0] * g.n[0] + g.a[1] * g.n[1] - c;
  return [(u * g.n[1] - v * e.n[1]) / k, (v * e.n[0] - u * g.n[0]) / k];
}

// The roof in section: edge over the street, top of the steep storey, ridge, edge over the yard, where the wall is a floor higher.
const RISE = [0, 2.7, 4.3, 2.9], depths = (ridge, yard) => [-0.25, 1.6, ridge, yard];
const DS = depths(5.7, 13), DW = depths(6.4, 12.5), DWS = depths(9, 14.8), DWN = depths(8.5, 14.3), DN = depths(6.5, 13.45), DE = depths(6.8, 12.6);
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
const cap = (f, n, y, A) => { const inward = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), w = inward(A[0], A[1], 0.135), z = inward(A[3], A[2], 0.055); upright(f, BRICK, n, V(A[0], y), V(w, y), V(A[1], y + RISE[1])); upright(f, BRICK, n, V(w, y - 3), V(w, y), V(A[1], y + RISE[1]), V(A[2], y + RISE[2]), V(A[3], y + RISE[3]), V(z, y + 2.6), V(z, y - 3)); };

/** Brick above the eaves, `prof` = [distance, height above the eaves] along the wall from its highest side, with an edge of red sheet; the roof behind runs to `to`, given for every point.
 * `first` and `last` are the walls round the corner at its two ends, where the edges meet. */
function raised(f, e, t0, dir, y, prof, to, first, last, hex = BRICK) {
  const n = e.n, end = prof.length - 1, q = (i, d = 0) => { const g = i === 0 ? first : i === end && last; return d && g ? cross(e, -d, g, -d) : off(at(e, t0 + dir * prof[i][0]), n, d); };
  upright(f, hex, n, V(q(0), y - 0.35), ...prof.map(([, h], i) => V(q(i), y + h)), V(q(end), y - 0.35));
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

/** Stack of balconies: `ks` the floors, `glass` those with panes up to the next one. In the yard they have plain parapets of one colour (`plain`) and a roof of their own, `roof` = [height in front, at the wall]. */
function stack(f, e, y, t, w, d, ks, glass, { plain, roof, sheet: cover = GLASSY } = {}) {
  const [PINK, PANEL] = plain ? [plain, plain] : [RAIL, INFILL];
  const B = bay(f, e, t - w / 2, t + w / 2, d), F = front(f, e), sides = [[B.left, 1], [B.face, 2], [B.right, 1]];
  for (const k of ks) {
    const s = level(y, k); F.block(t, w, s - 0.12, s + 0.16, d, PINK); for (const v of spread(t - w / 2, t + w / 2, Math.max(1, Math.round(w / 3.4)))) F.window(v, s + 0.18, Math.min(2, w - 0.6), 2.15, { ...o, bars: [1, 0], frame: DARK, bar: DARK });
    if (glass.includes(k) && !ks.includes(k + 1) && !roof) F.block(t, w, s + 2.54, s + 2.66, d, PINK);
    for (const [b, n] of sides) {
      const P = (u, v, q) => V(off(at(b, u), b.n, q), v), N = [b.n[0], 0, b.n[1]], lo = s + (plain ? 0.1 : 0.24), hi = s + 1.12, bar = (u0, v0, u1, v1, h) => f.quad(PINK, P(u0, v0, 0.02), P(u1, v1, 0.02), P(u1, v1 + h, 0.02), P(u0, v0 + h, 0.02), N);
      f.quad(PANEL, P(0, lo, 0), P(b.len, lo, 0), P(b.len, hi, 0), P(0, hi, 0), N); f.quad(PANEL, P(0, lo, -0.03), P(b.len, lo, -0.03), P(b.len, hi, -0.03), P(0, hi, -0.03), N.map((v) => -v));
      bar(0, hi - 0.03, b.len, hi - 0.03, 0.08);
      for (let i = 0; i < n; i++) { const u0 = (b.len * i) / n, u1 = (b.len * (i + 1)) / n; if (!plain) { bar(u0, lo, u1, hi - 0.06, 0.06); bar(u0, hi - 0.06, u1, lo, 0.06); } f.quad(PINK, P(u0, lo, 0.02), P(u0 + 0.07, lo, 0.02), P(u0 + 0.07, hi, 0.02), P(u0, hi, 0.02), N); }
      if (glass.includes(k)) front(f, b).window(b.len / 2, hi + 0.1, b.len - 0.14, FLOOR - 1.4, { ...o, bars: [n, 0], frame: PINK, bar: PINK, depth: 0.02, out: 0.01 });
    }
  }
  if (roof) {
    const [u0, u1] = [t - w / 2 - 0.1, t + w / 2 + 0.1], Q = (u, d1, v) => V(off(at(e, u), e.n, d1), v), [lo, hi] = roof, n = [e.n[0], 0, e.n[1]], m = Math.max(2, Math.round(w / 1.1));
    slab(f, cover, Q(u0, d + 0.15, lo), Q(u1, d + 0.15, lo), Q(u1, 0, hi), Q(u0, 0, hi)); f.quad(cover, Q(u0, d + 0.15, lo - 0.14), Q(u1, d + 0.15, lo - 0.14), Q(u1, d + 0.15, lo), Q(u0, d + 0.15, lo), n); f.quad(cover, Q(u0, d + 0.15, lo - 0.14), Q(u1, d + 0.15, lo - 0.14), Q(u1, 0, lo - 0.14), Q(u0, 0, lo - 0.14), [0, -1, 0]);
    for (const [u, s] of [[u0, -1], [u1, 1]]) upright(f, cover, [e.n[1] * s, -e.n[0] * s], Q(u, d + 0.15, lo - 0.14), Q(u, d + 0.15, lo), Q(u, 0, hi), Q(u, 0, lo - 0.14));
    if (cover === GLASSY) for (let i = 0; i <= m; i++) { const u = u0 + ((u1 - u0 - 0.07) * i) / m; slab(f, BAND, Q(u, d + 0.16, lo + 0.03), Q(u + 0.07, d + 0.16, lo + 0.03), Q(u + 0.07, 0, hi + 0.03), Q(u, 0, hi + 0.03)); }
    // Posts at the two corners carry it.
    for (const u of [t - w / 2 + 0.06, t + w / 2 - 0.06]) f.block(...off(at(e, u), e.n, d - 0.12), ...e.n, 0.12, level(y, ks[0]), lo - 0.14, 0.12, PINK);
  }
}

/** A flat bay of brick on the front, from the first floor up; under it a white ledge over a pale panel. */
function jut(p, f, [e, t0, t1, floors, ts, side]) {
  const B = bay(f, e, t0, t1, 1), b = BASE[EAST], top = b + floors * FLOOR - (floors > 6 ? 0.35 : 0), G = front(f, B.face), q = side && front(f, B[side]);
  f.walls(B.ring, b, top, BRICK); const beam = [0, B.face.len].map((t) => at(B.face, t)); f.walls([...beam, ...[...beam].reverse().map((q) => off(q, e.n, -0.25))], b - 1, b, PALE); f.quad(PALE, ...[beam[0], beam[1], off(beam[1], e.n, -0.25), off(beam[0], e.n, -0.25)].map((q) => V(q, b - 1)), [0, -1, 0]); p.prism(p.grow(B.ring, 0.1), b - 0.08, b + 0.16, BAND, BAND);
  if (floors > 6) { p.prism(p.grow(B.ring, 0.18), top, top + 0.22, TAN, RIM); } else { f.walls(p.grow(B.ring, 0.06), top, EAST - 0.1, RED); p.prism(p.grow(B.ring, 0.16), top - 0.2, top, RIM, RIM); p.prism(p.grow(B.ring, 0.2), EAST - 0.1, EAST + 0.08, TAN, RIM); }
  const six = upTo(6);
  for (const t of ts) { column(G, EAST, t, six); if (floors > 6) G.window(t, level(EAST, 6) + 0.95, 0.85, 1.2, o); } if (q) for (let k = 0; k < floors; k++) { q.window(0.5, level(EAST, k) + 0.8, 0.72, k === 6 ? 1.35 : 1.5, o); q.block(0.5, 0.96, level(EAST, k) + 0.6, level(EAST, k) + 0.7, 0.12, CREAM); }
}
/** Tower of glazed rooms: green steel in the corners beside the bays of Sveagatan, one of cream panels on the northern front. */
function tower(p, f, e, t0, t1, d, hex, cut = 0) {
  const B = bay(f, e, t0, t1, d, cut), b = BASE[EAST], top = EAST - 0.7; f.walls(B.ring, b - 0.1, top, hex); p.prism(p.grow(B.ring, 0.06), b - 0.2, b - 0.1, hex, hex); p.prism(p.grow(B.ring, 0.08), top, top + 0.12, GLASSY, hex);
  for (const q of [B.left, B.face, B.right]) { const G = front(f, q); if (q.len > 0.6) for (let k = 0; k < 7; k++) G.window(q.len / 2, level(EAST, k) + (hex === GREEN ? 0.12 : 0.95), q.len - (hex === GREEN ? 0.16 : 0.5), k === 6 ? (hex === GREEN ? 1.8 : 1) : hex === GREEN ? FLOOR - 0.3 : 1.4, { ...o, frame: hex, bar: hex, bars: [q === B.face ? 2 : 0, hex === GREEN ? 1 : 0], depth: 0.05, fw: 0.05 }); }
}
/** Hipped roof over a block that stands out into the yard, its corners a, b in front and c, d at the wall behind; it runs back into the wing's own roof. */
function hipped(f, y, a, b, c, d) {
  const h = y + RISE[3] - 0.2, E1 = edge(a, b), n = E1.n, A = off(at(E1, -0.25), n, 0.25), B = off(at(E1, E1.len + 0.25), n, 0.25), m = (k) => V(off(at(E1, E1.len / 2), n, -k), y + 3.92), r1 = m(3.7), r2 = m(8.6);
  const C = off(B, n, -(0.25 + Math.hypot(b[0] - c[0], b[1] - c[1]))), D = off(A, n, -(0.25 + Math.hypot(a[0] - d[0], a[1] - d[1])));
  slab(f, RED, V(A, h), V(B, h), r1); slab(f, RED, V(B, h), V(C, h), r2, r1); slab(f, RED, V(D, h), V(A, h), r1, r2);
  for (const [u, v] of [[A, B], [B, C], [D, A]]) { const g = edge(u, v); f.quad(RIM, V(u, h - 0.25), V(v, h - 0.25), V(v, h), V(u, h), [g.n[0], 0, g.n[1]]); f.quad(RIM, V(u, h - 0.25), V(v, h - 0.25), V(off(v, g.n, -0.3), h - 0.25), V(off(u, g.n, -0.3), h - 0.25), [0, -1, 0]); }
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
  cap(f, [-1, 0], EAST, s2); wing(f, S, EAST, s2, blunt(S, DS, SE, E, DE));
  wing(f, E, EAST, blunt(E, DE, SE, S, DS), blunt(E, DE, NE, N, DN)); wing(f, N, EAST, blunt(N, DN, NE, E, DE), n1); cap(f, [-1, 0], EAST, n1); wing(f, N, TALL, n1, nw);
  for (const [c, a, b, K] of [[SE, blunt(S, DS, SE, E, DE), blunt(E, DE, SE, S, DS)], [NE, blunt(E, DE, NE, N, DN), blunt(N, DN, NE, E, DE)]]) {
    slab(f, RED, V(a[0], EAST), V(b[0], EAST), V(b[1], EAST + RISE[1]), V(a[1], EAST + RISE[1])); slab(f, RED, V(a[1], EAST + RISE[1]), V(b[1], EAST + RISE[1]), V(a[2], EAST + RISE[2]));
    f.quad(RIM, V(a[0], EAST - 0.3), V(b[0], EAST - 0.3), V(b[0], EAST), V(a[0], EAST), [c.n[0], 0, c.n[1]]); f.quad(RIM, V(a[0], EAST - 0.3), V(b[0], EAST - 0.3), V(c.b, EAST - 0.3), V(c.a, EAST - 0.3), [0, -1, 0]);
  }
  // Tall gables at three corners, falling to both sides: brick towards Linnégatan, sheet at Sveagatan.
  const HIGH = [[0, 5.1], [2.3, 4.1], [4.6, 0.75], [5.6, 0]], K = (q, y) => () => V(q[2], y + RISE[2]);
  raised(f, WS, WS.len, -1, TALL, HIGH, K(sw, TALL), S); raised(f, S, 0, 1, TALL, HIGH, K(sw, TALL), WS); raised(f, N, N.len, -1, TALL, HIGH, K(nw, TALL), WN); raised(f, WN, 0, 1, TALL, HIGH, K(nw, TALL), N);
  { const k = K(blunt(S, DS, SE, E, DE), EAST), P = [[0, 5.4], [2.4, 4.5], [4.6, 0.75], [5.6, 0]]; raised(f, S, S.len, -1, EAST, P, k, SE, null, RED); raised(f, SE, 0, 1, EAST, [[0, 5.4], [SE.len, 5.4]], k, S, E, RED); raised(f, E, 0, 1, EAST, P, k, SE, null, RED); }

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

  yard(p, f, wall);

  // ---- the fronts ----
  const six = upTo(6), seven = upTo(7), F = { WN: front(f, WN), W: front(f, W), WS: front(f, WS), S: front(f, S), H: front(f, H[0]), E: front(f, E), N: front(f, N), SE: front(f, SE) };
  const pipes = [], pipe = (e, t, y) => { pipes.push([e, t]); for (const s of [-0.13, 0.13]) f.drain(e, t + s, g(e, t), y - 0.2, { out: 0.07, hex: PIPE }); };
  column(F.WS, TALL, WS.len - 1.5, seven); for (const s of [5.9, 7.2]) column(F.WS, TALL, WS.len - s, six);
  const M = 24.1; for (const t of [2, 3.4, 6.2, 8.5, 10.9, 12.5]) column(F.W, TALL, M + t, six); pipe(W, M + 7.35, TALL); stack(f, W, TALL, M + 14.7, 2.6, 1.7, upTo(6), [4, 5, 2]);
  for (const t of [1.6, 5.2, 8.2, 9.7]) column(F.W, TALL, 14.4 - t, six); pipe(W, 11, TALL); stack(f, W, TALL, 1.9, 2.8, 1.7, upTo(6), [3]);
  for (const t of [1.3, 2.7, 8.9]) column(F.H, TALL, H[0].len - t, seven); stack(f, H[0], TALL, H[0].len - 6, 3.6, 1.5, upTo(7, 1), [1, 2, 3, 4, 5]); F.H.window(H[0].len - 5.3, level(TALL, 0) + 0.95, 0.85, 1.45, o); F.H.window(H[0].len - 6.7, level(TALL, 0) + 0.95, 0.85, 1.45, o);
  column(F.WN, TALL, 1.5, seven); for (const t of [5.6, 6.9]) column(F.WN, TALL, t, six);

  column(F.S, TALL, 1.5, seven); for (const t of [4.9, 6, 9.2]) column(F.S, TALL, t, six); pipe(S, 8.2, TALL); stack(f, S, TALL, 14.9, 3.4, 1.5, upTo(6, 1), [1, 2, 3, 4]); F.S.window(12.3, level(TALL, 0) + 0.95, 0.85, 1.45, o); F.S.window(14.9, level(TALL, 0) + 0.95, 1.5, 1.45, { ...o, bars: [1, 0] });
  for (const t of [18.4, 19.5, 21.6, 37.2, 39.6, 40.7, 44.4, 46.5, 47.6, 62.6, 65.2, 66.3]) column(F.S, SHORT, t, six);
  for (const B of bays) { const G = front(f, B.face); for (const t of [1.5, 2.8]) column(G, SHORT, t, six); G.window(1.7, level(SHORT, 6) + 0.6, 0.85, 1.5, o); }
  stack(f, S, SHORT, 31.4, 4.4, 1.5, six, [1, 2, 4]); stack(f, S, SHORT, 57.2, 4.4, 1.5, six, [0, 2, 3, 4]); pipe(S, 42.85, SHORT); pipe(S, 67.6, SHORT); pipe(S, 83.85, EAST);
  canted(p, f, S, EAST, 75.6, 6); canted(p, f, S, EAST, 90.7, 7); for (const t of [71.6, 80.2, 81.6]) column(F.S, EAST, t, six); for (const t of [86, 87, 94.4, 96.6]) column(F.S, EAST, t, seven);
  column(F.SE, EAST, SE.len / 2, seven, 1.5);
  F.SE.window(SE.len / 2, EAST + 1.3, 1.5, 1.5, { ...o, bars: [2, 0] }); F.S.window(S.len - 1.4, EAST + 1.3, 0.85, 1.5, o); F.E.window(1.4, EAST + 1.3, 0.85, 1.5, o);
  // To the yard: a pale oriel from the first floor up, windows and the door beside it.
  { const e = H[2], G = front(f, e), B = bay(f, e, 3.2, 6.8, 1.2), y1 = TALL + 2.35; f.walls(B.ring, BASE[TALL] - 0.1, y1, CREAM); p.prism(p.grow(B.ring, 0.08), y1, y1 + 0.14, BAND, BAND); p.prism(B.ring, BASE[TALL] - 0.2, BASE[TALL] - 0.1, CREAM, CREAM);
    for (let k = 0; k < 7; k++) { front(f, B.face).window(1.8, level(TALL, k) + 0.95, 1.6, k === 6 ? 1.2 : 1.4, { ...o, bars: [1, 0], depth: 0.05 }); for (const t of [1.6, 8]) G.window(t, level(TALL, k) + 0.85, 0.9, 1.4, { ...o, depth: 0 }); }
    const s = p.ground(...at(e, 5, 0.6)); door(p, G, 5, 1.5, s + 2.3, { frame: CLARET, bar: CLARET, glass: UNLIT }); }
  // Sveagatan and the northern front: bays, towers, and between them windows and pipes.
  for (const J of JUTS) jut(p, f, J); for (const [a, b] of [[5.3, 8.03], [29.22, 32.4], [47.22, 50.4]]) tower(p, f, E, a, b, 0.96, GREEN, 0.3); tower(p, f, N, 4.6, 8.6, 0.8, CREAM);
  for (const [t, w] of [[2.6], [17.3, 1.5], [19.3], [23.4], [34.3], [37.8], [51.9]]) column(F.E, EAST, t, seven, w); for (const t of [21, 35.9]) pipe(E, t, EAST);
  column(F.N, EAST, 1.2, seven, 1.5); for (const t of [3.4, 9.5]) column(F.N, EAST, t, seven);
  for (const [t, w] of [[13.2], [15.1, 1.5], [22.9, 1.5], [24.8], [28.1], [30, 1.5], [37.8], [39.5], [42.8, 1.5], [44.7], [48.5, 1.5], [50.8], [57.4], [59.2]]) column(F.N, EAST, t, six, w); for (const t of [10.7, 26.5, 41, 61.2]) pipe(N, t, EAST);
  for (const t of [63.6, 64.8, 66.7, 69.5, 70.7, 73.4, 76, 77.2]) column(F.N, TALL, t, six); pipe(N, 74.6, TALL); column(F.N, TALL, N.len - 1.5, seven);
  for (const [e, a, b] of SHEET) { const G = front(f, e); f.quad(RED, V(off(at(e, a), e.n, 0.06), MID), V(off(at(e, b), e.n, 0.06), MID), V(off(at(e, b), e.n, 0.06), EAST - 0.3), V(off(at(e, a), e.n, 0.06), EAST - 0.3), [e.n[0], 0, e.n[1]]); G.block((a + b) / 2, b - a, MID - 0.22, MID, 0.2, RIM); G.block((a + b) / 2, b - a, EAST - 0.32, EAST + 0.02, 0.29, TAN); }
  for (const [G, ts] of [[F.N, [13.6, 15.3, 22.8, 24.4, 28.6, 30.2, 38, 39.6, 43.2, 44.8, 48.6, 50.6, 57.6, 59.4]], [F.S, [69.4, 71.2, 79.4, 81.4]]]) for (const t of ts) G.window(t, MID + 0.75, 0.8, 1.25, { ...o, frame: RIM, bar: RIM, proud: 0.06 });
  // White edge under the roof round the corner.
  for (const [G, a, b] of [[F.E, 5, E.len], [front(f, NE), 0, NE.len], [F.N, 0, 11.5]]) G.block((a + b) / 2, b - a, EAST - 0.36, EAST + 0.03, 0.3, BAND);

  for (const [e, y, ts] of [[W, TALL, [M + 1.9, M + 10.6, 4.4, 12.6]], [S, SHORT, [21, 38.6, 44.2, 64.4]], [S, EAST, [74, 82]], [S, TALL, [9.6]], [E, EAST, [18.9, 25.5, 39.8]], [N, EAST, [3, 23, 48.5, 57.7]]]) for (const t of ts) box(f, e, y, t);
  for (const [e, y, ts] of [[W, TALL, [M + 5, M + 7.3, 7.2, 9.6]], [S, SHORT, [34.6, 41.4, 47, 61, 66.6]], [S, EAST, [70, 78, 87]], [S, TALL, [12.2, 14]], [WS, TALL, [2, 3.6]], [E, EAST, [11.7, 32.4, 34.5, 49]], [N, EAST, [7.6, 9.4, 13.6, 15.2, 27, 28.8, 37, 43, 45]], [N, TALL, [69.6, 70.9, 73.6, 76.2, 77.4]]]) for (const t of ts) skylight(f, e, y, t);

  // Foot of the house: two floors with claret frames between white bands at Linnégatan, one floor under a white band along Olivedalsgatan and Sveagatan.
  const two = (G, t0, t1, ts, doors = []) => {
    const b = BASE[TALL], c = (t0 + t1) / 2, w = t1 - t0; G.block(c, w, b - 0.5, b - 0.06, 0.14, BAND); G.block(c, w, b - 0.06, b + 0.04, 0.24, BAND); G.block(c, w, b - 3.5, b - 3.14, 0.12, BAND); G.block(c, w, b - 3.14, b - 3.06, 0.2, BAND);
    for (const [t, v] of ts) { G.window(t, b - 2.55, v, 1.45, { ...red, bars: [v > 1.5 ? 2 : 0, 0] }); if (!doors.some((d) => Math.abs(d - t) < 1.6)) { const s = Math.max(b - 5.55, g(G.e, t) + 0.55); if (b - 4 - s > 0.7) G.window(t, s, v, b - 4 - s, { ...red, bars: [v > 1.5 ? 2 : 0, 0] }); } }
    for (const d of doors) door(p, G, d, 1.3, b - 3.75, { frame: CLARET, bar: CLARET, glass: CLARET });
  };
  two(F.WS, 0, WS.len, [[WS.len - 1.5, 0.9], [WS.len - 6.5, 2.2]]); two(F.WN, 0, WN.len, [[1.5, 0.9], [6.2, 2.2]]); two(F.H, 0, H[0].len, [[1.4, 0.9], [4, 1.6], [7.6, 1.6]]);
  two(F.W, 0, 14.4, [[3, 1.6], [6.4, 1.6], [9.8, 0.9], [12.8, 0.9]], [8]); two(F.W, M, W.len, [[M + 2.7, 1.6], [M + 6.2, 0.9], [M + 11.6, 1.6]], [M + 4.6, M + 9]);
  two(F.S, 0, STEP, [[1.5, 0.9], [5.5, 1.7], [9.4, 1.6], [15.4, 0.9]], [12.4]); two(F.N, NORTH, N.len, [[65.2, 1.6], [68.8, 1.6], [73, 1.6], [77, 1.6], [N.len - 1.5, 0.9]]);
  const one = (G, y, t0, t1, n, every) => {
    const b = BASE[y], c = (t0 + t1) / 2, w = t1 - t0; G.block(c, w, b - 0.75, b - 0.1, 0.12, BAND); G.block(c, w, b - 0.1, b, 0.22, BAND);
    spread(t0 + 0.3, t1 - 0.3, n).forEach((t, i) => { const s = g(G.e, t), top = b - 0.95; if (i % every === 1) door(p, G, t, 1.4, top, { frame: CLARET, bar: CLARET, glass: CLARET }); else if (top - s > 1.5) {
      let a = t - 1, b1 = t + 1; for (const [e, u] of pipes) if (e === G.e && u > a - 0.35 && u < b1 + 0.35) { if (u < t) a = u + 0.35; else b1 = u - 0.35; } // narrower beside a pipe
      G.window((a + b1) / 2, s + 0.7, b1 - a, top - s - 0.7, { ...red, bars: [b1 - a > 1.4 ? 1 : 0, 0], lit: 0.7 });
    } });
  };
  one(F.S, SHORT, STEP, 23.1, 2, 9); one(F.S, SHORT, 28.1, 48.9, 7, 4); one(F.S, SHORT, 53.9, LAST, 5, 4); one(F.S, EAST, LAST, S.len, 10, 4); one(F.SE, EAST, 0, SE.len, 1, 9); one(F.E, EAST, 0, E.len, 17, 4); one(F.N, EAST, 0, NORTH, 19, 4);
  for (const q of POSTS) f.walls(q, -drop, BASE[EAST] - 0.9, PALE);
  for (const B of bays) one(front(f, B.face), SHORT, 0, B.face.len, 1, 9);
  // Chimneys and vents along the ridge.
  for (const [e, t, y, d] of [[W, 5, TALL, 6.4], [W, 33, TALL, 6.4], [S, 12, TALL, 5.7], [S, 36, SHORT, 5.7], [S, 60, SHORT, 5.7], [S, 80, EAST, 5.7], [E, 14, EAST, 6.8], [E, 40, EAST, 6.8], [N, 14, EAST, 6.5], [N, 40, EAST, 6.5], [N, 70, TALL, 6.5]]) f.chimney(...at(e, t, -d), y + 3.8, y + 5.6, 1, 0.8, RED);
}

/** The yard: brick blocks with the stairs standing out between recesses full of balconies, wine-red ones in the south, pale ones in the west; doors under small roofs. */
function yard(p, f, wall) {
  const G = YE.map((e) => front(f, e)), g = (e, t) => p.ground(...at(e, t, 0.6)), top = (i) => YARD[i][2] + RISE[3] - 0.2;
  YE.forEach((e, i) => { if (YARD[i][2]) wall(e, top(i)); });
  /** Upright windows in a column, from the ground floor up to floor `to`. */
  const slits = (i, t, w, to, h = 1.3) => { const y = YARD[i][2]; for (let k = -1; k <= to; k++) { const s = level(y, k) + 0.95; if (s > g(YE[i], t) + 0.6) G[i].window(t, s, w, h, { ...o, bars: [w > 1.2 ? 1 : 0, 0], fw: 0.05, depth: 0 }); } };
  /** Sheet instead of brick on the top storey, with windows in it. */
  const attic = (i, t0, t1, ts) => { const e = YE[i], n = [e.n[0], 0, e.n[1]], y = YARD[i][2], q = (t, v) => V(off(at(e, t), e.n, 0.05), v); f.quad(RED, q(t0, y), q(t1, y), q(t1, top(i)), q(t0, top(i)), n); G[i].block((t0 + t1) / 2, t1 - t0, y - 0.15, y, 0.12, RIM); for (const t of ts) G[i].window(t, y + 0.85, 0.7, 1.2, { ...o, proud: 0.05, depth: 0 }); };
  /** Door to a staircase: glass in a claret frame, a step, a flat roof over it. */
  const way = (i, t, w = 1.5) => { const s = g(YE[i], t); door(p, G[i], t, w, s + 2.45, { frame: CLARET, bar: CLARET, glass: UNLIT }); G[i].block(t, w + 1.5, s + 2.75, s + 2.9, 1.3, BAND); };
  /** Balconies side by side in a recess, `n` stacks, up to floor `to`; `from` and `end` leave room for those round the corner. */
  const rows = (i, n, to, d, plain, roof, covers, from = 0, end = 0) => { const w = (YE[i].len - from - end) / n; for (let j = 0; j < n; j++) stack(f, YE[i], YARD[i][2], from + w * (j + 0.5), w - 0.12, d, upTo(to + 1, -1), upTo(to + 1).filter((k) => (k * 5 + j * 3 + i) % 4 === 0 || k === to), { plain, roof, sheet: covers[j] }); };

  // North, from the corner of the western wing: recess, stairs, recess, narrow stairs, recess, narrow stairs, recess.
  const high = [EAST + 0.2, EAST + 0.9], low = [TALL + 0.3, TALL + 0.7];
  rows(0, 1, 5, 1.6, CREAM, low, [GLASSY], 1.75); rows(1, 1, 6, 1.6, CREAM, high, [BAND]); rows(5, 2, 6, 1.5, CREAM, high, [GLASSY, BAND]); rows(9, 2, 6, 1.5, CREAM, high, [BAND, GLASSY]); rows(13, 1, 6, 1.4, CREAM, high, [BAND], 0, 1.65);
  // East: two recesses beside the stairs.
  rows(14, 2, 6, 1.4, CLARET, high, [GLASSY, GLASSY]); rows(18, 3, 6, 1.4, CLARET, high, [GLASSY, GLASSY, GLASSY]);
  for (const i of [1, 5, 9, 13, 14, 18]) attic(i, 0.1, YE[i].len - 0.1, []);
  for (const i of [3, 16]) { const c = YE[i].len / 2; for (const t of [c - 2.9, c + 2.9]) slits(i, t, 1.2, 7); for (let k = 0; k < 7; k++) G[i].window(c, level(EAST, k) + 2.1, 1.1, 1.3, { ...o, bars: [1, 0], depth: 0 }); way(i, c); }
  for (const i of [7, 11]) { const c = YE[i].len / 2; for (let k = 0; k < 7; k++) G[i].window(c, level(EAST, k) + 2.1, 0.9, 1.3, { ...o, bars: [0, 0], depth: 0 }); way(i, c, 1.3); }
  // West: pale balconies beside the part that runs across, which has a tall narrow oriel of its own.
  rows(28, 2, 5, 1.6, CREAM, low, [BAND, GLASSY]); attic(28, 0.1, YE[28].len - 0.1, [4, 5.4, 8]); rows(26, 2, 6, 1.6, CREAM, [TALL + 1.9, TALL + 2.5], [BAND, GLASSY]);
  // South, from the corner of the eastern wing (a), then the lower wing (t = metres from its eastern end).
  for (const t of [7, 9.2]) slits(19, t, 1.3, 7); for (const t of [1.6, 4.3]) slits(23, t, 1.1, 7); slits(21, 1.75, 0.7, 6);
  const s = 24, wine = { plain: CLARET, roof: [SHORT + 0.8, SHORT + 2.5], sheet: GLASSY }; stack(f, YE[s], SHORT, 2.1, 3.3, 1.7, upTo(6), [2, 5], wine); stack(f, YE[s], SHORT, 25.7, 6.5, 2, upTo(6), [0, 3, 5], wine); stack(f, YE[s], SHORT, 47.6, 2.4, 1.6, upTo(6), [1], { ...wine, plain: CREAM });
  for (const t of [6.7, 19.6, 31, 43.7]) slits(s, t, 0.5, 6, 1.5); for (const t of [9.3, 10.9, 14.8, 16.9, 32.8, 35.6, 39, 41]) slits(s, t, 0.8, 5);
  attic(s, 7.2, 18.5, [8.6, 10, 15, 17]); attic(s, 31.7, 43, [33.3, 34.9, 39.6, 41.4]); for (const t of [15.8, 40]) f.drain(YE[s], t, g(YE[s], t), SHORT + 2.4, { out: 0.07, hex: PIPE });
  for (const t of [7.9, 18.3, 34.2, 42.4]) way(s, t, 1.3);

  // Roofs of what stands out.
  hipped(f, EAST, YARD[3], YARD[4], YARD[5], YARD[2]); hipped(f, EAST, YARD[16], YARD[17], YARD[18], YARD[15]);
  for (const i of [7, 11, 21]) { const h = top(i), q = [i, i + 1, i + 2, i - 1].map((k) => YARD[k]), m = YE[i].n, lip = [q[0], q[1]].map((a) => off(a, m, 0.2)); f.quad(RIM, V(lip[0], h - 0.22), V(lip[1], h - 0.22), V(lip[1], h), V(lip[0], h), [m[0], 0, m[1]]); f.quad(RIM, V(lip[0], h - 0.22), V(lip[1], h - 0.22), V(q[1], h - 0.22), V(q[0], h - 0.22), [0, -1, 0]); slab(f, RED, V(off(q[0], m, 0.2), h), V(off(q[1], m, 0.2), h), V(off(q[2], m, -2.5), h + 0.5), V(off(q[3], m, -2.5), h + 0.5));
    for (const [a, k, away] of [[q[0], q[3], q[1]], [q[1], q[2], q[0]]]) { const D = (a[0] - k[0]) * m[0] + (a[1] - k[1]) * m[1]; upright(f, BRICK, [a[0] - away[0], a[1] - away[1]], V(a, h), V(a, h + 0.1 / (D + 2.7)), V(k, h + (0.5 * (D + 0.2)) / (D + 2.7)), V(k, h)); } }
}
