// Skansen Kronan, the fort of the 1690s on the hill between Haga and Linnégatan: an eight-sided tower of rubble with wide pale
// joints, two rows of deep arched embrasures, a tent roof of pale sheet and the gilded crown on its green scrolls.
// Every stone is a flat face of its own, a little tilted: the wall is cut into cells round scattered points, and each cell is
// shrunk by the width of a joint. Behind them stands the mortar. On the yard north of it: cannons, a flag and a round platform.
// Read off photos (docs/reference/skansen-kronan.md); heights are measured in them, so good to about a metre.
import { C, paint } from '../../core/landmark-kit.js';

const [X, Z] = [-681.3, 1246]; // origin; heading 0, so local = world - origin
const RING = [[-695.5, 1251.3], [-696.6, 1246], [-687.5, 1232.2], [-680.8, 1230.6], [-667, 1240.1], [-666.3, 1245.8], [-674.8, 1259.7], [-681.9, 1261.3]].map(([x, z]) => [x - X, z - Z]);
const EAVES = 16.7, TOP = 17.7, PEAK = 27.6; // corbels, roof edge, foot of the green neck
const LEAN = 0.045 / TOP; // the walls lean in by so much per metre
const ROWS = [[6.7, 2.95], [12.7, 2.95]], HALF = 1.2; // sill and height of the embrasures, half their width
const DOOR = { t: 0.79, half: 0.85, h: 2.45 };

const MORTAR = paint('#a49b8d', 'ochre'), LINING = paint('#5f574e', 'step'), LEDGE = paint('#6b655d', 'step'), DARK = paint('#1c1b1a', 0), PANE = paint('#20262b', 'pane');
const STONES = ['#857b70', '#8f8171', '#8e7467', '#7d746c', '#787670', '#64625e', '#504e4c', '#403f3f', '#9a9182', '#7f665c'].map((c) => paint(c, 'ochre'));
const SHEET = paint('#8995a0', 'copper'), HIP = paint('#76828d', 0), GREEN = paint('#6fa292', 0), GREEN_DARK = paint('#44625a', 0);
const RED = paint('#6c2b28', 'wood'), IRON = paint('#2a2b2c', 0), BARS = paint('#33322f', 0), PLAQUE = paint('#4a4335', 0), CARRIAGE = paint('#594838', 'wood'), ROCK = paint('#55514b', 'ochre');
const PLATE = paint('#4c4d4d', 0), POLE = paint('#e4e5e2', 0), FLAG = paint('#d3a52c', 0);

/** Numbers between 0 and 1, the same ones every time. */
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Convex polygon [[u, y], …] cut by the line through (mu, my) with unit normal (nu, ny): what lies behind it stays. */
function cut(poly, mu, my, nu, ny) {
  const out = [];
  for (let i = 0, n = poly.length; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], da = (a[0] - mu) * nu + (a[1] - my) * ny, db = (b[0] - mu) * nu + (b[1] - my) * ny;
    if (da <= 0) out.push(a);
    if (da * db < 0) { const k = da / (da - db); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return out;
}

/** One side of the tower: `P(u, y, d)` is the point u metres along, y up, d out of the leaning wall. */
function side(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), tu = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [tu[1], -tu[0]];
  if (n[0] * (a[0] + b[0]) + n[1] * (a[1] + b[1]) < 0) { n[0] *= -1; n[1] *= -1; }
  const P = (u, y, d = 0) => { const s = 1 - LEAN * y; return [(a[0] + tu[0] * u) * s + n[0] * d, y, (a[1] + tu[1] * u) * s + n[1] * d]; };
  return { a, b, len, tu, n, dir: [n[0], 0, n[1]], P };
}

/** Outline of an opening from foot to foot, grown by `g` round the arch only: the ring of flat stones there is laid by hand. */
function outline(o, g, step) {
  const spring = o.y + o.h - o.half, r = o.half + g, out = [];
  const line = (u0, y0, u1, y1) => { const k = Math.max(1, Math.round(Math.hypot(u1 - u0, y1 - y0) / step)); for (let i = 0; i < k; i++) out.push([u0 + ((u1 - u0) * (i + 0.5)) / k, y0 + ((y1 - y0) * (i + 0.5)) / k, Math.sign(y1 - y0) || 0, Math.sign(u0 - u1) || 0]); };
  line(o.u - o.half, o.y, o.u - o.half, spring); line(o.u + o.half, o.y, o.u + o.half, spring);
  const k = Math.round((Math.PI * r) / step);
  for (let i = 0; i < k; i++) { const v = (Math.PI * (i + 0.5)) / k; out.push([o.u + Math.cos(v) * r, spring + Math.sin(v) * r, Math.cos(v), Math.sin(v), true]); }
  if (o.y > 1) line(o.u - o.half, o.y, o.u + o.half, o.y);
  return out.map(([u, y, nu, ny, arch]) => (arch ? [u, y, nu, ny] : Math.abs(y - o.y) < 1e-6 ? [u, y, 0, -1] : [u, y, Math.sign(u - o.u), 0]));
}
const inside = (o, u, y, g) => { const spring = o.y + o.h - o.half; return y > spring ? Math.hypot(u - o.u, y - spring) < o.half + g : Math.abs(u - o.u) < o.half && y > (o.y > 1 ? o.y : -9); };

/** The stones of one side, laid round its openings; none below `foot(u)`. */
function stones(f, s, holes, foot, rand) {
  const FLAT = 1.45, CELL = 0.62, sites = [], grid = new Map(), key = (i, j) => i * 1000 + j;
  const put = (u, y, solid) => { const q = [u, y, solid], k = key(Math.floor(u / CELL) + 50, Math.floor(y / CELL) + 50); sites.push(q); (grid.get(k) ?? grid.set(k, []).get(k)).push(q); };
  // Pairs of points either side of an opening's edge make the cells end exactly there.
  for (const o of holes) for (const [u, y, nu, ny] of outline(o, o.ring, 0.42)) { const k = 0.16 + 0.05 * rand(); put(u + nu * k, y + ny * k, true); put(u - nu * k, y - ny * k, false); }
  const fixed = sites.slice();
  for (let y = -8, row = 0; y < EAVES; row++) { // rows of points, well shaken; large stones low down, flat small ones towards the top
    const k = 1.12 - 0.34 * Math.min(1, Math.max(0, y / EAVES)), w = 0.6 * k, h = 0.41 * k;
    for (let u = (row % 2) * w * 0.5 - 0.1; u < s.len + 0.2; u += w * (0.45 + 1.15 * rand())) {
      const x = u + (rand() - 0.5) * w * 0.5, v = y + (rand() - 0.5) * h * 1.3;
      if (v < foot(x) - 0.5 || holes.some((o) => inside(o, x, v, o.ring + 0.05)) || fixed.some((q) => (q[0] - x) ** 2 + ((q[1] - v) * FLAT) ** 2 < 0.09)) continue;
      put(x, v, true);
      if (rand() < 0.22) put(x + w * (0.42 + 0.1 * rand()), v + h * (rand() - 0.5) * 0.9, true); // a chip wedged in between
    }
    y += h;
  }
  const F = FLAT * FLAT;
  for (const [u, y, solid] of sites) {
    if (!solid || y < foot(u) - 0.35) continue;
    let poly = [[Math.max(0, u - 1), y - 0.8], [Math.min(s.len, u + 1), y - 0.8], [Math.min(s.len, u + 1), Math.min(EAVES, y + 0.8)], [Math.max(0, u - 1), Math.min(EAVES, y + 0.8)]];
    const near = [], I = Math.floor(u / CELL) + 50, J = Math.floor(y / CELL) + 50, joint = 0.014 + 0.024 * rand();
    for (let i = I - 2; i <= I + 2; i++) for (let j = J - 2; j <= J + 2; j++) for (const q of grid.get(key(i, j)) ?? []) { const du = q[0] - u, dy = q[1] - y, d = du * du + dy * dy * F; if (d > 0 && d < 2) near.push([d, du, dy]); }
    near.sort((p, q) => p[0] - q[0]);
    for (const [d, du, dy] of near) {
      if (d > 0.5) { // too far off to touch what is left?
        let reach = 0;
        for (const c of poly) reach = Math.max(reach, (c[0] - u) ** 2 + (c[1] - y) ** 2 * F);
        if (d > 4 * reach) break;
      }
      const l = Math.hypot(du, dy * F), nu = du / l, ny = (dy * F) / l;
      poly = cut(poly, u + du / 2 - nu * joint, y + dy / 2 - ny * joint, nu, ny);
      if (poly.length < 3) break;
    }
    if (poly.length < 3) continue;
    // Knock the corners off, so that no stone is a neat polygon.
    const m = poly.length, big = poly.flatMap((c, i) => { const p = poly[(i + m - 1) % m], q = poly[(i + 1) % m], j = 0.04 + 0.17 * rand(), k = 0.04 + 0.17 * rand(); return c[0] === 0 || c[0] === s.len ? [c] : [[c[0] + (p[0] - c[0]) * j, c[1] + (p[1] - c[1]) * j], [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]]; });
    const tilt = [(rand() - 0.5) * 0.22, (rand() - 0.5) * 0.3], out = 0.075 + 0.04 * rand(), hex = STONES[Math.floor(rand() ** 1.15 * STONES.length)];
    // At a corner of the tower the stones of both sides reach out until they touch.
    const pts = big.map(([a, b]) => (a < 0.01 ? s.P(-0.04, b, 0.1) : a > s.len - 0.01 ? s.P(s.len + 0.04, b, 0.1) : s.P(a, b, out + Math.max(-0.05, Math.min(0.06, (a - u) * tilt[0] + (b - y) * tilt[1])))));
    // Rough-hewn: the face rises to a blunt point somewhere off its middle.
    const c = big.reduce((q, v) => [q[0] + v[0] / big.length, q[1] + v[1] / big.length], [0, 0]), j = 0.35 * rand(), v = big[Math.floor(rand() * big.length)];
    const high = s.P(c[0] + (v[0] - c[0]) * j, c[1] + (v[1] - c[1]) * j, out + 0.02 + 0.045 * rand());
    for (let i = 0; i < pts.length; i++) f.tri(hex, high, pts[i], pts[(i + 1) % pts.length], s.dir);
  }
}

/** The mortar behind the stones, with the openings left out. */
function mortar(f, s, holes, y0) {
  const cuts = [0, s.len], N = 10;
  for (const o of holes) for (let i = 0; i <= N; i++) cuts.push(o.u + Math.cos((Math.PI * i) / N) * o.half);
  cuts.sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const [u0, u1] = [cuts[i - 1], cuts[i]];
    if (u1 - u0 < 1e-4) continue;
    const mid = (u0 + u1) / 2, top = (o, u) => o.y + o.h - o.half + Math.sqrt(Math.max(0, o.half ** 2 - (u - o.u) ** 2));
    let low = [y0, y0];
    for (const o of holes.filter((v) => Math.abs(mid - v.u) < v.half).sort((a, b) => a.y - b.y)) {
      const foot = o.y > 1 ? o.y : y0;
      if (foot > low[0]) f.quad(MORTAR, s.P(u0, low[0]), s.P(u1, low[1]), s.P(u1, foot), s.P(u0, foot), s.dir);
      low = [top(o, u0), top(o, u1)];
    }
    f.quad(MORTAR, s.P(u0, low[0]), s.P(u1, low[1]), s.P(u1, TOP), s.P(u0, TOP), s.dir);
  }
}

/** Thin flat stones on edge round an arch, long and short. */
function arch(f, s, o, rand) {
  const spring = o.y + o.h - o.half, n = Math.round((Math.PI * (o.half + 0.2)) / 0.155), lo = 0.05, end = Math.PI - 0.05;
  for (let i = 0; i < n; i++) {
    const a = lo + ((end - lo) * i) / n, b = lo + ((end - lo) * (i + 0.72)) / n, r0 = o.half + 0.01, r1 = o.half + o.ring * (0.72 + 0.26 * rand()), d = 0.09 + 0.04 * rand();
    const Q = (v, r) => s.P(o.u + Math.cos(v) * r, spring + Math.sin(v) * r, d);
    f.quad(STONES[Math.floor(rand() * STONES.length)], Q(a, r0), Q(b, r0), Q(b, r1), Q(a, r1), s.dir);
  }
}

/** A deep splayed embrasure lined with rubble, with a small barred window at its back or a red shutter near the front. */
function embrasure(f, s, o, rand, shutter) {
  const D = shutter ? 0.45 : 1.45, SPLAY = shutter ? 0.96 : 0.62, spring = o.y + o.h - o.half, N = 12;
  const path = [[-o.half, o.y], [-o.half, (o.y + spring) / 2]];
  for (let i = 0; i <= N; i++) { const v = Math.PI * (1 - i / N); path.push([Math.cos(v) * o.half, spring + Math.sin(v) * o.half]); }
  path.push([o.half, (o.y + spring) / 2], [o.half, o.y]);
  const at = ([u, y], k, lift = 0) => { const w = 1 - (1 - SPLAY) * k, h = 1 - (1 - SPLAY) * 0.75 * k; return s.P(o.u + u * w * (1 - lift), o.y + (y - o.y) * h * (1 - lift * 0.6), 0.06 - (0.06 + D) * k); };
  const middle = [0, o.y + o.h * 0.45], toward = (a, b) => { const c = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0.5), m = at(middle, 0.5); return m.map((v, i) => v - c[i]); };
  const rows = shutter ? 1 : 4;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], dir = toward(a, b);
    f.quad(MORTAR, at(a, 0), at(b, 0), at(b, 1), at(a, 1), dir);
    for (let k = 0; k < rows; k++) for (const [e, g] of [[0.05, 0.46], [0.54, 0.95]]) { // stones of the lining, two to a stretch
      const mix = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], z0 = (k + (k ? 0.02 : 0.04) + 0.36 * rand()) / rows, z1 = Math.min(0.98, (k + 0.75 + 0.5 * rand()) / rows), hex = STONES[Math.floor(rand() * 9)];
      f.fine.quad(hex, at(mix(e), z0, 0.02), at(mix(g), z0, 0.02), at(mix(g), z1, 0.02), at(mix(e), z1, 0.02), dir);
    }
  }
  f.quad(LEDGE, at(path[0], 0), at(path.at(-1), 0), at(path.at(-1), 1), at(path[0], 1), [0, 1, 0]);
  const back = path.map((v) => at(v, 0.99)), heart = at(middle, 0.99);
  for (let i = 0; i < back.length; i++) f.tri(shutter ? RED : LINING, heart, back.at(i - 1), back[i], s.dir);
  const Q = (u, y, d) => s.P(o.u + u, y, -D + d);
  if (shutter) { for (const y of [0.55, 1.75]) f.fine.quad(IRON, Q(-0.95, o.y + y, 0.04), Q(0.95, o.y + y, 0.04), Q(0.95, o.y + y + 0.09, 0.04), Q(-0.95, o.y + y + 0.09, 0.04), s.dir); f.fine.quad(IRON, Q(-0.02, o.y, 0.03), Q(0.02, o.y, 0.03), Q(0.02, o.y + 2.6, 0.03), Q(-0.02, o.y + 2.6, 0.03), s.dir); return; }
  f.quad(DARK, Q(-0.5, o.y + 0.02, 0.03), Q(0.5, o.y + 0.02, 0.03), Q(0.5, o.y + 1.2, 0.03), Q(-0.5, o.y + 1.2, 0.03), s.dir);
  f.quad(PANE, Q(-0.42, o.y + 0.1, 0.05), Q(0.42, o.y + 0.1, 0.05), Q(0.42, o.y + 1.12, 0.05), Q(-0.42, o.y + 1.12, 0.05), s.dir);
  const bar = (u, y, w, h) => f.fine.quad(BARS, Q(u - w, y - h, 0.08), Q(u + w, y - h, 0.08), Q(u + w, y + h, 0.08), Q(u - w, y + h, 0.08), s.dir);
  for (const u of [-0.21, 0, 0.21]) bar(u, o.y + 0.61, 0.018, 0.51);
  for (const y of [0.4, 0.8]) bar(0, o.y + y, 0.42, 0.018);
}

/** The iron-clad door: two leaves under a round arch, with straps, bolts and rings. */
function door(p, f, s, o) {
  const spring = o.y + o.h - o.half, D = 0.35, N = 10, path = [[-o.half, -0.3]];
  for (let i = 0; i <= N; i++) { const v = Math.PI * (1 - i / N); path.push([Math.cos(v) * o.half, spring + Math.sin(v) * o.half]); }
  path.push([o.half, -0.3], [-o.half, -0.3]);
  const Q = (u, y, d) => s.P(o.u + u, y, d), box = (u0, u1, y0, y1, d, hex) => f.fine.quad(hex, Q(u0, y0, d - D), Q(u1, y0, d - D), Q(u1, y1, d - D), Q(u0, y1, d - D), s.dir);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], c = Q(0, 1.2, 0), m = Q((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    f.quad(LINING, Q(...a, 0.1), Q(...b, 0.1), Q(...b, -D), Q(...a, -D), c.map((v, k) => v - m[k]));
    f.tri(IRON, Q(0, 1.2, -D), Q(...a, -D), Q(...b, -D), s.dir);
  }
  f.quad(LEDGE, Q(-o.half, 0.02, -D), Q(o.half, 0.02, -D), Q(o.half, 0.02, 0.1), Q(-o.half, 0.02, 0.1), [0, 1, 0]);
  box(-0.02, 0.02, 0, o.h, 0.03, DARK);
  for (const e of [-1, 1]) for (const y of [0.45, 1.2, 1.95]) { box(Math.min(e * 0.06, e * 0.74), Math.max(e * 0.06, e * 0.74), y, y + 0.09, 0.03, BARS); for (const u of [0.14, 0.34, 0.54, 0.7]) p.ball(0.028, BARS, ...Q(e * u, y + 0.045, 0.04 - D)); }
  for (const e of [-1, 1]) p.ball(0.06, BARS, ...Q(e * 0.16, 1.02, 0.05 - D));
}

/** An S-shaped green bracket under the crown, turned to `v`. */
function scroll(p, v, y) {
  const c = Math.cos(v), q = Math.sin(v), pts = [];
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI * 1.5; pts.push([1.28 + Math.cos(a) * 0.26, 0.42 - Math.sin(a) * 0.26 + i * 0.01]); } // the small roll at the foot
  pts.reverse();
  pts.push([1.42, 0.75], [1.22, 1.25], [1.05, 1.75], [1.12, 2.2]);
  for (let i = 0; i <= 5; i++) { const a = Math.PI - (i / 5) * Math.PI * 1.6; pts.push([1.42 + Math.cos(a) * 0.3, 2.42 + Math.sin(a) * 0.3]); }
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [d, e] = pts[i]; p.limb([c * a, y + b, q * a], [c * d, y + e, q * d], 0.13, 0.13, GREEN, 6); }
}

/** The gilded crown: a jewelled band, eight arches of pearls, orb and cross. */
function crown(p, y) {
  p.lathe([[1.28, 0], [1.42, 0.05], [1.36, 0.14], [1.42, 0.5], [1.5, 0.56], [1.46, 0.66], [1.3, 0.62], [1.26, 0.05]], 24, C.gold, 0, y, 0);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.ball(i % 2 ? 0.07 : 0.11, C.gold, Math.cos(a) * 1.42, y + 0.32, Math.sin(a) * 1.42); }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), arc = [[1.4, 0.6], [1.68, 1.05], [1.74, 1.5], [1.52, 1.92], [1.1, 2.1], [0.6, 2.0], [0.2, 1.86]];
    for (let k = 1; k < arc.length; k++) p.limb([c * arc[k - 1][0], y + arc[k - 1][1], s * arc[k - 1][0]], [c * arc[k][0], y + arc[k][1], s * arc[k][0]], 0.1, 0.1, C.gold, 6);
    for (const [r, h, big] of [[1.62, 0.92, 0.13], [1.84, 1.3, 0.17], [1.74, 1.78, 0.2], [1.3, 2.18, 0.17], [0.85, 2.18, 0.13]]) p.ball(big, C.gold, c * r, y + h, s * r);
    const b = a + Math.PI / 8, C2 = Math.cos(b), S2 = Math.sin(b); // a leaf on the band between two arches
    p.limb([C2 * 1.4, y + 0.6, S2 * 1.4], [C2 * 1.5, y + 1.0, S2 * 1.5], 0.12, 0.05, C.gold, 5); p.ball(0.12, C.gold, C2 * 1.52, y + 1.08, S2 * 1.52);
  }
  p.ball(0.34, C.gold, 0, y + 2.2, 0); p.lathe([[0.35, -0.05], [0.38, 0], [0.35, 0.05]], 12, C.gold, 0, y + 2.2, 0);
  p.box(0.13, 1.15, 0.13, C.gold, 0, y + 3.05, 0); p.box(0.72, 0.13, 0.13, C.gold, 0, y + 3.16, 0);
  for (const [x, h] of [[-0.38, 3.16], [0.38, 3.16], [0, 3.65]]) p.ball(0.1, C.gold, x, y + h, 0);
}

const SUNK = 0.1; // m: bare ground is drawn that much lower than it is
/** An old cannon on a low four-wheeled carriage; its mouth points to `v` (0 = east, turning towards north). */
function cannon(p, f, x, z, v) {
  const c = Math.cos(v), q = -Math.sin(v), soil = (a, b) => p.ground(a, b) - SUNK, g = soil(x, z), T = (a, b, h) => [x + c * a - q * b, h, z + q * a + c * b];
  const y0 = soil(x - c * 0.8, z - q * 0.8), y1 = soil(x + c * 0.8, z + q * 0.8), L = (a, b, h) => T(a, b, h + (Math.abs(y1 - y0) < 0.6 ? y0 + ((y1 - y0) * (a + 0.8)) / 1.6 : g));
  const tube = [[-1.18, 0.1], [-1.05, 0.2], [-0.98, 0.235], [-0.4, 0.215], [-0.38, 0.19], [0.5, 0.165], [0.52, 0.18], [1.32, 0.13], [1.42, 0.17], [1.52, 0.165]], up = (a) => 0.88 + (a + 0.3) * 0.05;
  for (let i = 1; i < tube.length; i++) p.limb(L(tube[i - 1][0], 0, up(tube[i - 1][0])), L(tube[i][0], 0, up(tube[i][0])), tube[i - 1][1], tube[i][1], IRON, 10);
  p.limb(L(1.515, 0, up(1.5)), L(1.525, 0, up(1.5)), 0.075, 0.075, DARK, 8);
  p.ball(0.085, IRON, ...L(-1.3, 0, up(-1.3)));
  p.limb(L(0.12, -0.36, up(0)), L(0.12, 0.36, up(0)), 0.06, 0.06, IRON, 6);
  for (const s of [-1, 1]) {
    const cheek = [[-1.05, 0.22], [0.72, 0.22], [0.72, 0.7], [0.4, 0.88], [-0.1, 0.88], [-0.1, 0.72], [-0.5, 0.72], [-0.5, 0.55], [-1.05, 0.55]], A = (b) => cheek.map(([a, h]) => L(a, s * b, h));
    const inn = A(0.21), out = A(0.33), way = [-q * s, 0, c * s];
    for (const [i, j, k] of [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 6], [0, 6, 7], [0, 7, 8]]) { f.tri(CARRIAGE, out[i], out[j], out[k], way); f.tri(CARRIAGE, inn[i], inn[j], inn[k], way.map((t) => -t)); }
    cheek.forEach((_, i) => { const j = (i + 1) % cheek.length, m = [0, 1, 2].map((t) => (out[i][t] + out[j][t]) / 2), h = L(-0.2, s * 0.27, 0.45); f.quad(CARRIAGE, inn[i], inn[j], out[j], out[i], m.map((t, k) => t - h[k])); });
    for (const a of [-0.75, 0.42]) p.limb(L(a, s * 0.35, 0.2), L(a, s * 0.46, 0.2), 0.2, 0.2, CARRIAGE, 12);
  }
  for (const a of [-0.75, 0.42]) p.limb(L(a, -0.45, 0.2), L(a, 0.45, 0.2), 0.06, 0.06, CARRIAGE, 6);
}

/** The dark rock the west corner stands on. */
function rock(p, f, x, z, rx, rz, h, rand) {
  const N = 11, ring = (k, lift) => Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, r = k * (0.82 + 0.36 * rand()), u = x + Math.cos(a) * rx * r, v = z + Math.sin(a) * rz * r; return [u, (lift ? p.ground(x, z) + h * lift * (0.75 + 0.5 * rand()) : p.ground(u, v) - 0.4), v]; });
  const rings = [ring(1, 0), ring(0.86, 0.42), ring(0.55, 0.85)], top = [x, p.ground(x, z) + h, z];
  for (let k = 1; k < 3; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = (2 * Math.PI * (i + 0.5)) / N, dir = [Math.cos(a), 0.5, Math.sin(a)]; f.tri(ROCK, rings[k - 1][i], rings[k - 1][j], rings[k][j], dir); f.tri(ROCK, rings[k - 1][i], rings[k][j], rings[k][i], dir); }
  for (let i = 0; i < N; i++) f.tri(ROCK, rings[2][i], rings[2][(i + 1) % N], top, [0, 1, 0]);
}

// All as on the aerial photo of 2025: the cannons stand behind the ramparts, mouths outwards.
const BATTERY = [[-701.5, 1187.2, 2.72], [-702.4, 1192.2, 2.72], [-703.3, 1198.6, 2.72], [-714.1, 1208.7, 2.22], [-716.9, 1210.2, 2.22], [-719.6, 1214.2, 2.22]].map(([x, z, v]) => [x - X, z - Z, v]);
const MAST = [-693.4 - X, 1187.9 - Z], DISH = [-694.4 - X, 1208.5 - Z, 2.2], BOULDER = [-697.3 - X, 1249.2 - Z, 1.7, 2.6];
const round = (x, z, rx, rz = rx, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * rx, z + Math.sin((i / n) * Math.PI * 2) * rz]);
const long = ([x, z, v]) => [[-1.2, -0.45], [1.4, -0.45], [1.4, 0.45], [-1.2, 0.45]].map(([a, b]) => [x + Math.cos(v) * a + Math.sin(v) * b, z - Math.sin(v) * a + Math.cos(v) * b]);

function build(p, f, drop, ground) {
  const rand = dice(1698), at = (k) => RING.map(([x, z]) => [x * k, z * k]), shrink = 1 - LEAN * TOP;
  RING.forEach((a, i) => {
    const s = side(a, RING[(i + 1) % RING.length]), long = s.len > 10, west = i === 1, holes = [];
    for (const [y, h] of ROWS) for (const t of long ? [0.21, 0.49, 0.77] : [0.5]) holes.push({ u: s.len * t, y, h, half: HALF, ring: 0.62 });
    // The side with the door runs from the west corner to the north; seen from outside the door is near its right end.
    const gate = west && { u: s.len * (1 - DOOR.t), y: 0, h: DOOR.h, half: DOOR.half, ring: 0.5 }, all = gate ? [...holes, gate] : holes;
    if (west) for (const o of holes) o.u = s.len - o.u;
    const foot = Array.from({ length: 13 }, (_, k) => { const q = s.P((s.len * k) / 12, 0, 0.3); return ground(q[0], q[2]); });
    mortar(f, s, all, -drop);
    stones(f.fine, s, all, (u) => { const t = Math.max(0, Math.min(11.999, (u / s.len) * 12)), k = Math.floor(t); return Math.min(foot[k], foot[k + 1]); }, rand);
    holes.forEach((o, k) => { arch(f.fine, s, o, rand); embrasure(f, s, o, rand, i === 3 && (k === 0 || k === 4)); });
    if (gate) {
      arch(f.fine, s, gate, rand); door(p, f, s, gate);
      const u = gate.u + 0.4, Q = (a, b, d) => s.P(u + a, b, d); // a bronze tablet beside the arch, its writing too small to read
      f.fine.quad(PLAQUE, Q(-0.8, 3.7, 0.18), Q(0.8, 3.7, 0.18), Q(0.8, 4.2, 0.18), Q(-0.8, 4.2, 0.18), s.dir);
    }
    // Under the roof: a thin projecting course, stone brackets with dark gaps between them, and the slab the roof rests on.
    const n = Math.round(s.len / 1.08);
    for (let k = 0; k < n; k++) { const u = (s.len * (k + 0.5)) / n, m = s.P(u, EAVES + 0.45), w = 0.4 + 0.12 * rand(); f.block(m[0], m[2], ...s.n, w, EAVES + 0.12, EAVES + 0.72, 0.42, STONES[4 + Math.floor(rand() * 5)]); }
  });
  f.band(at(1 - LEAN * EAVES), EAVES, EAVES + 0.14, 0.26, LEDGE);
  f.band(at(shrink), EAVES + 0.16, EAVES + 0.7, 0.03, DARK);
  f.band(at(shrink), TOP - 0.28, TOP - 0.1, 0.5, LEDGE);
  // Tent roof of pale sheet, a little flatter at its foot.
  const lip = p.grow(at(shrink), 0.62), knee = lip.map(([x, z]) => [x * 0.93, z * 0.93]), peak = lip.map(([x, z]) => { const l = Math.hypot(x, z); return [(x / l) * 1.2, (z / l) * 1.2]; });
  f.band(at(shrink), TOP - 0.1, TOP, 0.62, HIP);
  f.slope(lip, knee, TOP, TOP + 0.55, SHEET); f.slope(knee, peak, TOP + 0.55, PEAK, SHEET);
  lip.forEach((a, i) => { const k = knee[i], t = peak[i]; p.limb([a[0], TOP + 0.02, a[1]], [k[0], TOP + 0.57, k[1]], 0.06, 0.06, HIP, 5); p.limb([k[0], TOP + 0.57, k[1]], [t[0], PEAK + 0.02, t[1]], 0.06, 0.05, HIP, 5); });
  // Neck: a dark post between four green scrolls, carrying the crown.
  p.cyl(1.25, 1.35, 0.5, 8, GREEN_DARK, 0, PEAK + 0.15, 0); p.cyl(0.62, 0.8, 2.6, 6, GREEN_DARK, 0, PEAK + 1.6, 0); p.cyl(1.3, 1.1, 0.2, 12, GREEN_DARK, 0, PEAK + 3.05, 0);
  for (let i = 0; i < 6; i++) scroll(p, (i / 6) * Math.PI * 2 + 0.3, PEAK + 0.35);
  crown(p, PEAK + 3.1);

  rock(p, f, BOULDER[0], BOULDER[1], BOULDER[2], BOULDER[3], 1.5, rand);
  for (const c of BATTERY) cannon(p, f, ...c);
  { const [x, z, r] = DISH, hi = Math.max(...round(x, z, r).map((v) => ground(...v))); p.lathe([[r, -1.4], [r, 0.04], [r - 0.06, 0.1], [r - 0.3, 0.1], [r - 0.34, 0.05], [0, 0.08]], 28, PLATE, x, hi, z); }
  { // Flagpole with a yellow flag hanging in light air.
    const [x, z] = MAST, y = ground(x, z), H = 15, cols = 9;
    p.limb([x, y - 0.5, z], [x, y + H, z], 0.1, 0.05, POLE, 8); p.ball(0.12, C.gold, x, y + H + 0.08, z); p.cyl(0.3, 0.34, 0.5, 8, LEDGE, x, y + 0.1, z);
    const F = (i, k) => { const t = i / cols; return [x + 0.07 + t * 1.55, y + H - 0.35 - k * 2.1 - t * 1.35 - 0.25 * t * t * k, z + Math.sin(t * 9 + k * 0.8) * 0.2 * t ** 0.5]; };
    for (let i = 0; i < cols; i++) for (const s of [-1, 1]) f.quad(FLAG, F(i, 0), F(i + 1, 0), F(i + 1, 1), F(i, 1), [0, 0, s]);
  }
}

export default [{
  name: 'Skansen Kronan', at: [-681, 1246], origin: [X, Z], heading: 0, door: [-695 - X, 1243.6 - Z], fine: true,
  solids: [...BATTERY.map(long), round(MAST[0], MAST[1], 0.35, 0.35, 6), round(...DISH.slice(0, 3)), round(...BOULDER, 9)], build,
}];
