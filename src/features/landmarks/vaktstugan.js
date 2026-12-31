// Vaktstugan below Skansen Kronan, drawn in 1901 by Claes Grill, the commander who had the fort made into a museum, and built in 1904 for a sergeant and the park's keeper:
// rock-faced granite in low courses, green woodwork, an eight-sided corner tower under a copper dome, and a porch on each side of the tower.
// Read off the owner's photo from the south (docs/reference/skansen-kronan.md), whose camera was found from the roof lines of the city's base map: every height, the tower, windows, porches and
// landings, within 0.1 m on the side of Linnégatan and 0.3 m on the other. The steps follow the game's ground, which is lower than the real one, so their number does too. Off the aerial photo of 2025: the colours of the roof, its chimney and roof lights. Guesses: the two walls towards
// north-west and north-east, the doors inside the porches.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { edge } from './linne-row.js';
import { arch, field } from './two-bricks.js';

const WALL = paint('#94796b', 'rubble'), ROCK = [paint('#ad9080', 0), paint('#9a7d6f', 0), paint('#b89c89', 0), paint('#a38577', 0)], FOOT = paint('#8f6a5c', 'rubble'), FOOT_ROCK = [paint('#93695b', 0), paint('#a27e6c', 0), paint('#85655b', 0)];
const PALE = paint('#c3b3a2', 0), TREAD = paint('#ad9684', 0), GREEN = paint('#465c33', 0), LEAF = paint('#3f5a30', 0), PIPE = paint('#5b3733', 0), MAROON = paint('#6a4a48', 'copper'), LILAC = paint('#777080', 'copper'), MOSS = paint('#4b6c68', 'copper');
const EDGE = paint('#9fb7a2', 'copper'), GUTTER = paint('#4a5c54', 0), BROWN = paint('#544640', 0), SOFFIT = paint('#332726', 0), DOME = paint('#8d9a8d', 'copper'), DOME2 = paint('#84857c', 'copper'), BALL = paint('#5fa391', 0), CHIM = paint('#a88d82', 0), GLASS = paint('#a9bcc0', 0), LEAD = paint('#4d4a50', 0), BOX = paint('#8d9399', 0);
const UP = [0, 1, 0], DOWN = [0, -1, 0], TAN = Math.tan(Math.PI / 8);

// The tower stands on the southern corner of the house. `a` metres from there along the wall towards Linnégatan's side (8 m), `b` along the one towards Haga (9.6 m); outside both are negative.
const O = [-782.64, 1190.91], U = [0.7285, 0.685], A = 7.95, B = 9.6, xz = (a, b) => [-U[0] * a + U[1] * b, -U[1] * a - U[0] * b], P = (a, b, y) => { const [x, z] = xz(a, b); return [x, y, z]; };
/** The two sides seen from the tower: `m` metres along the wall from its corner, `d` out of it. */
const SIDES = [(m, d, y = 0) => P(m, -d, y), (m, d, y = 0) => P(-d, m, y)], flat = ([x, , z]) => [x, z], way = (s, m, d) => { const p = SIDES[s](0, 0), q = SIDES[s](m, d); return [q[0] - p[0], 0, q[2] - p[2]]; };
const EAVE = 6.8, OVER = 0.62, RIDGE = 10.65, OUT = 1.96, HALF = OUT * TAN, TOP = 8.1, COURSE = 0.21, BAND = 0.42, FLOOR = 0.75;
const CELLAR = 0.5, WING = 2, POST = 3.2, STEPS = 4.5;

export default [{ name: 'Vaktstugan, granite house with a domed tower', at: xz(4, 4).map((v, i) => v + O[i]), origin: O, heading: 0, door: flat(SIDES[0](CELLAR, OUT + 0.6)), build: house, fine: true, solids: [0, 1].map((s) => [[3, 0], [STEPS, 0], [STEPS, OUT], [3, OUT]].map(([m, d]) => flat(SIDES[s](m, d)))) }];

/** A box between a0 and a1 along side `s`, d0 and d1 out of the wall: four sides, a top, and what can be seen from below. */
function solid(f, s, m0, m1, d0, d1, y0, y1, hex, top = hex) {
  const S = SIDES[s], q = [S(m0, d0), S(m1, d0), S(m1, d1), S(m0, d1)];
  f.walls(q.map(flat), y0, y1, hex); f.quad(top, ...q.map(([x, , z]) => [x, y1, z]), UP); if (y0 > 0.9) f.quad(hex, ...q.map(([x, , z]) => [x, y0, z]), DOWN);
}
/** Split blocks in courses from y0 to y1, each about 0.4 m long with a rough back of its own that stands out to 5 cm; `busy` = openings [from, to] along the wall. */
function blocks(f, e, y0, y1, busy, shades) {
  const n = Math.round((y1 - y0) / COURSE), h = (y1 - y0) / n, N = [e.n[0], 0, e.n[1]], g = 0.012, q = (t, y, d) => { const [x, z] = at(e, t, d); return [x, y, z]; }; let from = 0;
  for (const [u, v] of [...busy, [e.len, e.len]]) {
    const len = u - from, m = Math.max(1, Math.round(len / 0.42)); if (len > 0.08) for (let k = 0; k < n; k++) {
      const row = Math.round((y0 + k * h) / COURSE), r = (i, c) => hash01(row * 41.3 + i * 7.9 + c * 23.1 + from * 5.7 + e.len * 3.1 + e.n[0] * 13.7), y = y0 + k * h, joint = (i) => from + (len * (i <= 0 ? 0 : i >= m ? m : i + (row % 2 ? 0.25 : -0.25) + (r(i, 1) - 0.5) * 0.3)) / m;
      for (let i = 0; i < m; i++) {
        const a = joint(i) + g, b = joint(i + 1) - g, w = b - a, hex = shades[Math.floor(r(i, 2) * shades.length)], lo = y + g, hi = y + h - g, back = (c) => q(a + w * (c ? 0.68 + r(i, 3) * 0.2 : 0.12 + r(i, 4) * 0.2), lo + (hi - lo) * (0.35 + r(i, 5 + c) * 0.35), 0.03 + r(i, 7 + c) * 0.022), [p0, p1, p2, p3] = [q(a, lo, 0.001), q(b, lo, 0.001), q(b, hi, 0.001), q(a, hi, 0.001)], s0 = back(0), s1 = back(1);
        f.fine.quad(hex, p0, p1, s1, s0, N); f.fine.quad(hex, s0, s1, p2, p3, N); f.fine.tri(hex, p0, s0, p3, N); f.fine.tri(hex, p1, p2, s1, N);
      }
    }
    from = Math.max(from, v);
  }
}
/** Rock-faced courses from the foot to `top`, clear of the openings [middle, half width, from, to]. */
function stones(f, e, top, holes, drop, low = BAND + COURSE) {
  if (!f.fine) return;
  const snap = holes.map(([t, w, y0, y1]) => [t - w, t + w, low + Math.floor((y0 - low) / COURSE) * COURSE, low + Math.ceil((y1 - low) / COURSE - 0.2) * COURSE]), end = low + Math.floor((top - low) / COURSE) * COURSE;
  const cuts = [...new Set([low, end, ...snap.flatMap((h) => [h[2], h[3]])].map((y) => Math.min(end, Math.max(low, y)).toFixed(3)))].map(Number).sort((a, b) => a - b), busy = (y) => snap.filter((h) => y > h[2] && y < h[3]).map((h) => [Math.max(0, h[0]), Math.min(e.len, h[1])]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + 1 < cuts.length; i++) blocks(f, e, cuts[i], cuts[i + 1], busy((cuts[i] + cuts[i + 1]) / 2), ROCK);
  if (low < 1) blocks(f, e, BAND - 0.42, BAND, holes.filter((h) => h[2] < BAND).map(([t, w]) => [Math.max(0, t - w), Math.min(e.len, t + w)]), FOOT_ROCK);
}
/** Bare wall: courses, a pale band over a darker foot. */
function wall(f, e, top, drop, holes = [], foot = true) {
  field(f, e, WALL, 0, e.len, foot ? BAND : -drop, top); if (!foot) return stones(f, e, top, holes, drop, FLOOR);
  field(f, e, FOOT, 0, e.len, -drop, BAND); let u = 0; for (const [t, w, y0] of [...holes.filter((h) => h[2] < BAND + 0.1).sort((a, b) => a[0] - b[0]), [e.len, 0, 0]]) { if (t - w > u) f.block(...at(e, (u + t - w) / 2), ...e.n, t - w - u - 0.01, BAND, BAND + COURSE - 0.03, 0.05, PALE); u = t + w; }
  stones(f, e, top, holes, drop);
}
/** The big windows: two lights by two under a flat arch of pale stones, with a keystone. */
const BIG = 0.95;
function big(f, F, t, y, h) {
  F.window(t, y, BIG, h, { frame: GREEN, bar: GREEN, fw: 0.06, out: 0.02, depth: 0.16, bars: [1, 1], arch: 0.14, lit: 0.5 }); lintel(f, F, t, y + h - 0.14, BIG, 0.14); F.block(t, BIG + 0.24, y - 0.13, y - 0.01, 0.12, PALE);
  return [[t, BIG / 2 + 0.01, y - 0.13, y + h], [t, BIG / 2 + 0.3, y + h - 0.32, y + h + 0.32]]; // the opening, and its lintel
}
/** Stones of a flat arch over an opening `w` wide whose sides end at `y`; the outer ones reach down beside it. */
function lintel(f, F, t, y, w, rise) {
  const d = 0.06; arch(f, F.e, t, y, w, rise, 0.3, PALE, d); F.block(t, 0.24, y + rise, y + rise + 0.4, d + 0.02, PALE);
  for (const s of [-1, 1]) F.block(t + s * (w / 2 + 0.14), 0.26, y - 0.18, y + 0.26, d - 0.005, PALE);
}
/** The narrow windows of the tower. `flatTop` = a beam of stone over it, else a wedge. */
function slit(f, F, t, y, w, h, lit = 0.4) {
  F.window(t, y, w, h, { frame: GREEN, bar: GREEN, fw: 0.05, out: 0.02, depth: 0.16, bars: [0, h < 1 ? 1 : 0], lit }); F.block(t, w + 0.24, y + h + 0.05, y + h + 0.26, 0.06, PALE); F.block(t, w + 0.14, y - 0.13, y - 0.02, 0.1, PALE);
  return [[t, w / 2 + 0.01, y - 0.13, y + h], [t, w / 2 + 0.12, y + h, y + h + 0.26]];
}

function house(p, f, drop, ground) {
  const corner = (a, b) => xz(a, b), sw = edge(corner(A, 0), corner(0, 0)), se = edge(corner(0, 0), corner(0, B)), ne = edge(corner(0, B), corner(A, B)), nw = edge(corner(A, B), corner(A, 0));
  // Four walls. Upper windows: two each; below, one beside each porch.
  for (const [e, up, low] of [[sw, [A - 5.68, A - 2.45], [A - 5.68]], [se, [4.1, 7.05], [7]], [ne, [2.2, 5.8], [2.2, 5.8]], [nw, [2.1, 4.8, 7.5], [2.1, 4.8, 7.5]]]) {
    const F = front(f, e), holes = [...up.flatMap((t) => big(f, F, t, 4.48, 1.72)), ...low.flatMap((t) => big(f, F, t, 1.22, 1.72))], porch = e === sw ? [A - WING, 9] : e === se ? [-9, WING] : null;
    wall(f, e, EAVE - 0.15, drop, porch ? [...holes, [(porch[0] + porch[1]) / 2, (porch[1] - porch[0]) / 2, -9, 3.5]] : holes);
  }
  roof(f); tower(p, f, drop); for (const s of [0, 1]) porch(p, f, s, drop, ground);
}

/** Hipped roof of seamed sheet: green with age towards the north, violet towards the south, pale green along its edges. */
function roof(f) {
  const [a0, a1, b0, b1] = [-OVER, A + OVER, -OVER, B + OVER], w = (a1 - a0) / 2, m = A / 2, r = [P(m, b0 + w, RIDGE), P(m, b1 - w, RIDGE)], c = [P(a1, b0, EAVE), P(a0, b0, EAVE), P(a0, b1, EAVE), P(a1, b1, EAVE)], mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
  for (const [i, j, ri, rj, hex, n] of [[0, 1, 0, 0, LILAC, [0, -1]], [1, 2, 0, 1, LILAC, [-1, 0]], [2, 3, 1, 1, MOSS, [0, 1]], [3, 0, 1, 0, MOSS, [1, 0]]]) {
    const k = 0.09, p = mix(c[i], r[ri], k), q = mix(c[j], r[rj], k), d = P(...n, 0); d[1] = 0.8;
    f.quad(EDGE, c[i], c[j], q, p, d); if (ri === rj) f.tri(hex, p, q, r[ri], d); else f.quad(hex, p, q, r[rj], r[ri], d);
    const low = (v) => [v[0], EAVE - 0.17, v[2]], side = P(...n, 0); f.quad(GUTTER, low(c[i]), low(c[j]), c[j], c[i], side);
  }
  const under = EAVE - 0.17, ring = (o) => [[A + o, -o], [-o, -o], [-o, B + o], [A + o, B + o]].map(([a, b]) => P(a, b, under)), o = ring(OVER), q = ring(0); for (let i = 0; i < 4; i++) f.quad(SOFFIT, o[i], o[(i + 1) % 4], q[(i + 1) % 4], q[i], DOWN);
  f.chimney(...xz(m, B / 2), RIDGE - 0.5, RIDGE + 0.95, 1, 1, CHIM);
  const rise = (RIDGE - EAVE) / w, light = (a, b, dir, size, hex, frame) => { // a pane that lies on the slope `dir`
    const S = (u, v, h) => { const [x, y] = dir[0] ? [a + v * dir[0], b + u] : [a + u, b + v * dir[1]]; return P(x, y, EAVE + (dir[0] ? (dir[0] < 0 ? x - a0 : a1 - x) : dir[1] < 0 ? y - b0 : b1 - y) * rise + h); }, sq = (g, h) => [[-g, -g], [g, -g], [g, g], [-g, g]].map(([u, v]) => S(u, v, h));
    f.quad(frame, ...sq(size + 0.07, 0.07), UP); f.quad(hex, ...sq(size, 0.09), UP);
  };
  light(m + 2, B / 2 + 0.9, [1, 0], 0.32, GLASS, LEAD); light(m - 0.4, B - 1.7, [0, 1], 0.32, GLASS, LEAD); light(m + 0.4, 1.5, [0, -1], 0.2, LEAD, LILAC); light(1.5, B / 2 + 0.4, [-1, 0], 0.2, LEAD, LILAC);
}

/** Corners of an eight-sided ring round the tower, `h` from its middle to each side; side 0 looks along -b, then on past the front. */
const eight = (h) => { const k = h * TAN; return [[k, -h], [-k, -h], [-h, -k], [-h, k], [-k, h], [k, h], [h, k], [h, -k]]; };
function tower(p, f, drop) {
  const ring = eight(OUT).map(([a, b]) => xz(a, b)), E = ring.map((q, i) => edge(q, ring[(i + 1) % 8])), W = 2 * HALF, m = W / 2;
  E.forEach((e, i) => {
    const F = front(f, e), holes = [];
    if (i < 3) holes.push(...slit(f, F, m, 6.93, 0.44, 0.76));
    if (i === 0) { // the stairs' window, and the cellar's double door under a flat arch
      holes.push(...slit(f, F, m, 2.98, 0.4, 1.2)); const t = HALF - CELLAR; F.window(t, 0.02, 1.02, 1.7, { frame: LEAF, glass: LEAF, bar: LEAF, fw: 0.03, out: 0.02, bars: [1, 0], door: false, depth: 0.14, arch: 0.1, lit: 0 }); { const q = (u, y) => { const [x, z] = at(e, t + u, -0.09); return [x, y, z]; }; f.quad(SOFFIT, q(-0.012, 0.06), q(0.012, 0.06), q(0.012, 1.68), q(-0.012, 1.68), [e.n[0], 0, e.n[1]]); } lintel(f, F, t, 1.62, 1.08, 0.1); holes.push([t, 0.53, -9, 1.5], [t, 0.8, 1.44, 2.05]);
    }
    if (i === 1) holes.push(...slit(f, F, m, 2.1, 0.46, 1.17));
    if (i < 3) wall(f, e, TOP, drop, holes); else { field(f, e, WALL, 0, W, i !== 5 ? 3.5 : EAVE - 1, TOP); stones(f, e, TOP, [], drop, i !== 5 ? 3.78 : 6.84); }
  });
  // Flat eaves with a brown edge, the dome in eight folds, a neck and a ball.
  const lip = eight(OUT + 0.38), hang = eight(OUT), Q = (list, y) => list.map(([a, b]) => P(a, b, y)), wide = Q(lip, TOP), high = Q(lip, TOP + 0.16), inner = Q(hang, TOP);
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, n = [E[i].n[0], 0, E[i].n[1]]; f.quad(SOFFIT, wide[i], wide[j], inner[j], inner[i], DOWN); f.quad(BROWN, wide[i], wide[j], high[j], high[i], n); }
  const DOMED = [[OUT + 0.38, TOP + 0.16], [2.02, TOP + 0.24], [1.84, 8.6], [1.75, 9], [1.7, 9.45], [1.55, 9.9], [1.28, 10.22], [0.92, 10.46], [0.48, 10.75], [0.2, 11.05], [0.09, 11.32], [0.08, 11.52]].map(([h, y]) => Q(eight(h), y));
  for (let k = 0; k + 1 < DOMED.length; k++) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; f.quad(k < 1 ? BROWN : k > 9 ? BALL : k > 3 ? DOME : DOME2, DOMED[k][i], DOMED[k][j], DOMED[k + 1][j], DOMED[k + 1][i], [E[i].n[0], k > 4 && k < 9 ? 0.9 : 0.2, E[i].n[1]]); }
  p.ball(0.19, BALL, 0, 11.67, 0);
}

/** One porch: the stone lobby beside the tower with the door to a flat, a landing with a green post and rails, steps down, and a hipped roof of brown sheet against the house. */
function porch(p, f, s, drop, ground) {
  const S = SIDES[s], along = way(s, 1, 0), out = way(s, 0, 1), away = along.map((v) => -v), outer = s ? edge(flat(S(HALF, OUT)), flat(S(WING, OUT))) : edge(flat(S(WING, OUT)), flat(S(HALF, OUT))), end = s ? edge(flat(S(WING, OUT)), flat(S(WING, 0))) : edge(flat(S(WING, 0)), flat(S(WING, OUT)));
  wall(f, outer, 3.45, drop, s ? [] : [[WING - CELLAR, 0.53, -9, 1.5], [WING - CELLAR, 0.8, 1.44, 2.05]]); const D = front(f, end), t = end.len / 2; field(f, end, WALL, 0, end.len, -drop, 3.45);
  f.window(...at(end, t), ...end.n, FLOOR + 0.02, 0.95, 2.1, { frame: GREEN, glass: LEAF, bar: GREEN, fw: 0.08, out: 0.03, bars: [0, 1], door: true, panes: true, depth: 0.1 }); stones(f, end, 3.4, [[t, 0.58, 0, 2.95]], drop, FLOOR);
  D.keep(0, end.len, -9, 9);
  // Landing, and steps down to the ground of this side, which is higher towards Haga; 0.1 m for the path that lies on it.
  const foot = Math.max(...[0.6, 1.2, 1.9].map((d) => ground(...flat(S(STEPS, d))))) + 0.1, rise = FLOOR - foot, n = Math.max(2, Math.round(rise / 0.135) - 1);
  solid(f, s, WING, POST, 0, OUT, -drop, FLOOR - 0.13, WALL); solid(f, s, WING, POST + 0.03, 0, OUT + 0.04, FLOOR - 0.13, FLOOR, TREAD);
  const run = (STEPS - POST) / n, wide = 0.5; for (let i = 0; i < n; i++) { const y = FLOOR - (rise * (i + 1)) / (n + 1), m = POST + run * i; solid(f, s, m, m + run, wide, OUT, -drop, y - 0.1, WALL); solid(f, s, m, m + run + 0.03, wide, OUT + 0.03, y - 0.1, y, TREAD); }
  // Green wood: a post, thin and turned in its middle, rails with upright bars, a low post at the foot of the steps.
  const edgeAt = OUT - 0.1, stick = (m, w, y0, y1, d = edgeAt) => solid(f, s, m - w / 2, m + w / 2, d - w / 2, d + w / 2, y0, y1, GREEN), bar = (m0, y0, m1, y1, h, w = 0.07) => {
    const q = (m, d, y) => S(m, edgeAt + d, y), c = w / 2; for (const d of [-c, c]) f.quad(GREEN, q(m0, d, y0), q(m1, d, y1), q(m1, d, y1 + h), q(m0, d, y0 + h), out.map((v) => v * Math.sign(d)));
    f.quad(GREEN, q(m0, -c, y0 + h), q(m1, -c, y1 + h), q(m1, c, y1 + h), q(m0, c, y0 + h), UP); f.quad(GREEN, q(m0, -c, y0), q(m1, -c, y1), q(m1, c, y1), q(m0, c, y0), DOWN);
  };
  const post = POST - 0.12; stick(post, 0.18, FLOOR, 1.95); for (const [y0, y1, w] of [[1.95, 2.06, 0.13], [2.06, 2.62, 0.1], [2.62, 2.8, 0.14]]) stick(post, w, y0, y1); stick(post, 0.18, 2.8, 3.5); stick(STEPS - 0.08, 0.13, -drop, foot + 0.95);
  bar(WING, FLOOR + 0.12, post, FLOOR + 0.12, 0.07); bar(WING, FLOOR + 0.78, post, FLOOR + 0.78, 0.08); for (let m = WING + 0.12; m < post - 0.1; m += 0.13) stick(m, 0.035, FLOOR + 0.19, FLOOR + 0.78);
  bar(post, FLOOR + 0.72, STEPS - 0.08, foot + 0.78, 0.08); bar(post, FLOOR + 0.1, STEPS - 0.08, foot + 0.18, 0.06); for (let i = 1; i < 10; i++) { const k = i / 10; stick(post + (STEPS - 0.08 - post) * k, 0.035, FLOOR + 0.13 + (foot + 0.21 - FLOOR - 0.13) * k, FLOOR + 0.75 + (foot + 0.8 - FLOOR - 0.75) * k); }
  // The beam over the opening, cut to a flat arch below.
  const mid = (WING + post) / 2, half = (post - WING) / 2, bow = (i) => { const c = Math.PI * (1 - i / 8); return [mid + Math.cos(c) * half, 2.95 + Math.sin(c) * 0.33]; };
  for (const [d, dir] of [[edgeAt + 0.05, out], [edgeAt - 0.05, out.map((v) => -v)]]) for (let i = 0; i < 8; i++) { const [m0, y0] = bow(i), [m1, y1] = bow(i + 1); f.quad(GREEN, S(m0, d, y0), S(m1, d, y1), S(m1, d, 3.5), S(m0, d, 3.5), dir); if (d > edgeAt) f.quad(GREEN, S(m0, d, y0), S(m1, d, y1), S(m1, d - 0.1, y1), S(m0, d - 0.1, y0), DOWN); }
  // Roof: from the wall down to the front, hipped at its free end.
  const lip = OUT + 0.35, far = POST + 0.5, y0 = 3.62, y1 = 4.32, turn = far - 1.7, near = HALF, low = 3.47;
  f.quad(MAROON, S(near, lip, y0), S(far, lip, y0), S(turn, 0, y1), S(near, 0, y1), [out[0], 1, out[2]]); f.tri(MAROON, S(far, lip, y0), S(far, 0, y0), S(turn, 0, y1), [along[0], 1, along[2]]);
  f.quad(PIPE, S(near, lip, low), S(far, lip, low), S(far, lip, y0), S(near, lip, y0), out); f.quad(PIPE, S(far, lip, low), S(far, 0, low), S(far, 0, y0), S(far, lip, y0), along); f.quad(PIPE, S(near, lip, low), S(near, OUT, low), S(near, OUT, y0 + (0.35 * (y1 - y0)) / lip), S(near, lip, y0), away); f.quad(SOFFIT, S(near, lip, low), S(far, lip, low), S(far, 0, low), S(near, 0, low), DOWN);
  f.drain(outer, s ? outer.len - 0.16 : 0.16, -drop, low, { out: 0.06, hex: PIPE });
  { const [x, , z] = S(post - 0.45, edgeAt + 0.05); f.block(x, z, out[0], out[2], 0.3, FLOOR + 0.35, FLOOR + 0.8, 0.14, BOX); } // the letter box
}
