// Slottsskogsvallen, the stadium of 1922: the wooden stand on its western side with slanting white posts, the timekeepers' tower, three pavilions with a
// colonnade on the roof, and the main building at the southern end above its rows of benches.
// Measured on the city's base map and laser scan: every outline, the edges of the roofs, the ground, how far the rows reach. Read off photos in the city's study
// of the area (2013) and its photo from the air (2025): boards, windows, storeys, posts, benches. Guessed: the backs, the ridge of the stand, the rows' number.
import { paint } from '../../core/landmark-kit.js';
import { edges, wall } from './facade.js';
import { onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const CREAM = paint('#d3c4a6', 'wood'), WHITE = flat('#e6e3d8'), FELT = paint('#59646e', 'roofing'), EDGE = flat('#d8d9d4'), CONCRETE = paint('#a19f98', 'step'), DARK_CONCRETE = paint('#77766f', 'step');
const BENCH = flat('#a39c8d'), OLD_BENCH = flat('#7b6f60'), SEAT = flat('#5c6b7b'), TREAD = flat('#6f6b64'), SHADE = flat('#4b4843'), RAIL = flat('#8d9294'), BLACK = flat('#2b2d2e'), PANE = paint('#37434b', 'pane'), CAPITAL = flat('#a5bfbd'), BRASS = flat('#8d7747');

/** World metres, x east and z south, in the frame of the house at `o`; heights below are metres above the sea, and `y` turns them into its own. */
const frame = (o, foot) => ({ origin: o, foot, local: (ring) => ring.map(([x, z]) => [x - o[0], z - o[1]]), y: (sea) => sea - foot });
const centre = (ring) => [0, 1].map((k) => ring.reduce((s, v) => s + v[k], 0) / ring.length);
const scaled = (ring, [cx, cz], k) => ring.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);

/** A line of `n` even steps along the corners `pts`. */
function even(pts, n) {
  const run = [0];
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return Array.from({ length: n + 1 }, (_, k) => {
    const d = (run.at(-1) * k) / n, i = Math.max(1, run.findIndex((r) => r >= d - 1e-6)), t = (d - run[i - 1]) / (run[i] - run[i - 1]);
    return [0, 1].map((q) => pts[i - 1][q] + (pts[i][q] - pts[i - 1][q]) * t);
  });
}

/**
 * What runs along a bent stand. `a` and `b`: the same number of points along two of its lines; a place is (i, d): i along them, a part of a step or whole, d metres from `a` towards `b` and beyond.
 * Everything is drawn from step i0 to i1.
 */
function along(f, a, b) {
  const at = (i, d) => {
    const k = Math.max(0, Math.min(Math.floor(i), a.length - 2)), t = i - k, mix = (l) => [0, 1].map((q) => l[k][q] + (l[k + 1][q] - l[k][q]) * t), p = mix(a), q = mix(b);
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l];
  };
  const P = (i, d, y) => { const [x, z] = at(i, d); return [x, y, z]; };
  const wide = (i) => { const k = Math.round(i); return Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1]); };
  const out = (i) => { const [x0, z0] = at(i, 0), [x1, z1] = at(i, 1); return [x1 - x0, 0, z1 - z0]; };
  /** The strip between (d0, y0) and (d1, y1), seen from above (1), from `b` (0) or from `a` (-1); a number may be a function of i. */
  const strip = (hex, d0, y0, d1, y1, side, i0, i1, step = 1, layer = f) => {
    const v = (n, i) => (typeof n === 'function' ? n(i) : n);
    for (let i = i0; i < i1 - 1e-6; i += step) {
      const k = Math.min(i + step, i1), o = out((i + k) / 2), dir = side === 1 ? UP : side === 2 ? DOWN : side === 0 ? o : o.map((n) => -n);
      layer.quad(hex, P(i, v(d0, i), v(y0, i)), P(k, v(d0, k), v(y0, k)), P(k, v(d1, k), v(y1, k)), P(i, v(d1, i), v(y1, i)), dir);
    }
  };
  /** The end of something at step i, from d0 to d1 and y0 to y1, seen from outside; `first`: at the lower steps. */
  const end = (hex, i, first, d0, d1, y0, y1) => {
    const [x0, z0] = at(i, 0), [x1, z1] = at(i + (first ? 0.01 : -0.01), 0);
    f.quad(hex, P(i, d0, y0), P(i, d1, y0), P(i, d1, y1), P(i, d0, y1), [x0 - x1, 0, z0 - z1]);
  };
  /** Steps of `rise` down from `y` at d0, each `tread` deep, with a bench on each but in the `gaps` for the stairways, and where the ground of `lawn`, the site, lies over the step. */
  const rows = ({ n, d0, y, rise, tread, i0, i1, foot, hex, bench, back = 0, step = 1, gaps = [], lawn = null }) => {
    const fine = f.fine ?? f;
    for (let r = 0; r < n; r++) {
      const d = d0 + r * tread, h = y - r * rise;
      strip(hex, d, h, d + tread, h, 1, i0, i1, step); strip(hex, d + tread, r === n - 1 ? foot : h - rise, d + tread, h, 0, i0, i1, step);
      const cuts = [i0, ...gaps.flat(), i1], parts = [];
      for (let c = 0; c < cuts.length; c += 2) {
        if (!lawn) { parts.push([cuts[c], cuts[c + 1]]); continue; }
        for (let i = cuts[c]; i < cuts[c + 1] - 1e-6; i += 0.25) parts.push([i, Math.min(i + 0.25, cuts[c + 1])]);
      }
      for (const [from, to] of parts) {
        const s = d + 0.12, e = s + 0.34;
        if (to <= from || lawn && lawn.ground(...at((from + to) / 2, s)) > h + 0.05) continue;
        strip(bench, s, h + 0.44, e, h + 0.44, 1, from, to, step); strip(bench, e, h + 0.34, e, h + 0.44, 0, from, to, step, fine);
        strip(SHADE, s + 0.14, h, s + 0.14, h + 0.36, 0, from, to, step, fine); // the shade below it
        if (back) { strip(bench, s, h + 0.44, s, h + 0.44 + back, 0, from, to, step, fine); strip(bench, s - 0.03, h + 0.44, s - 0.03, h + 0.44 + back, -1, from, to, step, fine); }
      }
    }
    // Closed at both ends.
    for (const i of [i0, i1]) for (let r = 0; r < n; r++) end(CONCRETE, i, i === i0, d0 + r * tread, d0 + (r + 1) * tread, foot, y - r * rise);
  };
  /** Handrail of steel along d. */
  const railing = (p, d, y, i0, i1, high = 1, step = 1) => {
    for (const h of [high, high * 0.55]) strip(RAIL, d, y + h - 0.05, d, y + h, 0, i0, i1, step, f.fine ?? f);
    for (let i = i0; i <= i1 + 1e-6; i += step) p.limb(P(i, d, y), P(i, d, y + high), 0.03, 0.03, RAIL, 4);
  };
  return { at, P, wide, strip, end, rows, railing };
}

/** A tall window under a point, in white bars, in the middle of a wall or `t` metres along it. */
const pointed = (f, e, y, w, h, t = e.len / 2, bars = [1, 4]) => f.window(e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n, y, w, h, { point: true, frame: WHITE, fw: 0.12, out: 0.05, bars, bar: WHITE, depth: 0.12, lit: 0.1 });
/** Glass behind crossed white slats, `n` squares one above the other. */
function lattice(f, e, seed, t0, t1, y0, y1, n) {
  const w = onWall(f, e, 0, seed), h = (y1 - y0) / n, l = Math.hypot(t1 - t0, h), s = 0.045, fine = f.fine ?? f;
  w.quad(PANE, t0, t1, y0, y1, 0.02);
  for (const t of [t0, t1]) w.quad(WHITE, t - 0.06, t + 0.06, y0 - 0.06, y1 + 0.06, 0.05);
  for (let k = 0; k <= n; k++) w.quad(WHITE, t0, t1, y0 + k * h - 0.05, y0 + k * h + 0.05, 0.05);
  for (let k = 0; k < n; k++) for (const [a, b] of [[t0, t1], [t1, t0]]) {
    const y = y0 + k * h, u = (-h / l) * s * Math.sign(b - a), v = (Math.abs(t1 - t0) / l) * s;
    fine.quad(WHITE, w.P(a - u, y - v, 0.04), w.P(b - u, y + h - v, 0.04), w.P(b + u, y + h + v, 0.04), w.P(a + u, y + v, 0.04), w.N);
  }
}
/** Railing round a flat roof. */
function railRound(p, f, ring, y, high = 0.95) {
  for (const e of edges(ring)) {
    const w = onWall(f, e, y, 1), n = Math.max(1, Math.round(e.len / 1.5));
    for (const h of [high, high * 0.66, high * 0.33]) w.quad(RAIL, 0, e.len, h - 0.035, h, 0.02), w.quad(RAIL, 0, e.len, h - 0.035, h, 0);
    for (let i = 0; i < n; i++) p.limb(w.P((e.len * i) / n, 0, 0), w.P((e.len * i) / n, high, 0), 0.025, 0.025, RAIL, 4);
  }
}

// ---- the wooden stand
const S = frame([-1687, 3278], 19.7);
const N = 28, BAY = 2; // steps along it; from one post to the next
const BACK = even(S.local([[-1688.8, 3237.3], [-1689.6, 3240.4], [-1690.6, 3244.7], [-1691.6, 3249.2], [-1692.6, 3254.5], [-1693.7, 3260.4], [-1694.2, 3265.5], [-1694.7, 3273.6], [-1694.5, 3286], [-1692.8, 3299], [-1690.2, 3310.5], [-1687.5, 3320.2]]), N);
const FRONT = even(S.local([[-1680.7, 3239.6], [-1682, 3244.4], [-1683, 3248.3], [-1684, 3253.7], [-1685.1, 3260.3], [-1685.8, 3266.2], [-1686.1, 3272.2], [-1686, 3285.5], [-1685.4, 3291], [-1684.5, 3297.6], [-1683.2, 3304.7], [-1681.5, 3311], [-1679.4, 3317.7]]), N);
const WAY = [13, 16]; // steps between which one walks in under the stand
const TERRACE = { n: 6, tread: 0.82, rise: 0.3, top: 20.8 }; // rows in the open before it; m above the sea
const reach = (list, other, i, d) => { const [x0, z0] = list[i], [x1, z1] = other[i], l = Math.hypot(x1 - x0, z1 - z0); return [x0 + ((x1 - x0) * d) / l, z0 + ((z1 - z0) * d) / l]; };
/** Outline of the stand and its terraces from step i0 to i1, for the bike. */
const block = (i0, i1) => {
  const steps = Array.from({ length: i1 - i0 + 1 }, (_, k) => i0 + k), deep = (i) => Math.hypot(BACK[i][0] - FRONT[i][0], BACK[i][1] - FRONT[i][1]) + 1.2 + (TERRACE.n - 1) * TERRACE.tread; // the lowest one lies in the lawn
  return [...steps.map((i) => reach(BACK, FRONT, i, 0.3)), ...steps.reverse().map((i) => reach(BACK, FRONT, i, deep(i)))];
};
function stand(p, f) {
  const s = along(f, BACK, FRONT), { at, P, strip } = s, y = S.y, W = (i) => s.wide(i);
  const eaves = y(25.8), ridge = y(27.2), front = y(25.45), RIDGE = 3, FLOOR = y(22), rows = 8, low = y(19.2);
  // Roof: two slopes of felt, boards below, a white edge.
  strip(FELT, 0, eaves, RIDGE, ridge, 1, 0, N); strip(FELT, RIDGE, ridge, W, front, 1, 0, N);
  strip(CREAM, 0.05, eaves - 0.2, W, front - 0.2, 2, 0, N);
  strip(WHITE, W, front - 0.24, W, front + 0.02, 0, 0, N); strip(WHITE, 0, eaves - 0.24, 0, eaves + 0.02, -1, 0, N);
  // Back wall of upright boards on a concrete foot, with a few doors.
  for (const [i0, i1, foot] of [[0, WAY[0], y(20.5)], [...WAY, y(22.2)], [WAY[1], N, y(20.5)]]) {
    strip(CREAM, 0.3, foot, 0.3, eaves - 0.15, -1, i0, i1); strip(CREAM, 0.42, foot, 0.42, eaves - 0.15, 0, i0, i1);
  }
  strip(DARK_CONCRETE, 0.27, low - 0.8, 0.27, y(20.5), -1, 0, WAY[0]); strip(DARK_CONCRETE, 0.27, low - 0.8, 0.27, y(20.5), -1, WAY[1], N);
  for (const i of [3.4, 8.4, 19.4, 24.4]) { strip(BLACK, 0.25, y(20.3), 0.25, y(22.5), -1, i, i + 0.4, 0.4); strip(WHITE, 0.26, y(20.2), 0.26, y(22.6), -1, i - 0.04, i + 0.44, 0.48); }
  for (const [i0, i1] of [[0, WAY[0]], WAY, [WAY[1], N]]) {
    const way = i0 === WAY[0], d0 = 1.1, tread = (W(14) - 0.35 - d0) / rows, top = FLOOR + (rows - 1) * 0.27;
    if (way) strip(CREAM, 0.3, y(22.2), W, y(22.2), 2, i0, i1); // where one walks in, the rows stand on a lintel
    s.rows({ n: rows, d0, y: top, rise: 0.27, tread, i0, i1, foot: way ? y(22.2) - 0.1 : low - 0.8, hex: TREAD, bench: OLD_BENCH, gaps: way ? [] : [[i0 + 4, i0 + 4.4], [i0 + 8, i0 + 8.4]] });
    strip(TREAD, 0.42, top, d0, top, 1, i0, i1);
    s.railing(p, W(14) - 0.28, FLOOR, i0, i1);
  }
  // Slanting posts, uprights farther in, and flat arches from post to post.
  for (let i = 0; i <= N; i += BAY) {
    const w = W(i), over = i > WAY[0] && i < WAY[1] ? y(22) : FLOOR;
    p.limb(P(i, w - 0.95, over), P(i, w - 0.22, front - 0.2), 0.13, 0.13, WHITE, 4);
    p.limb(P(i, 3.1, over + 1), P(i, 3.1, ridge - 0.3), 0.08, 0.08, WHITE, 4);
    if (i === N) continue;
    const m = 8, high = (k) => front - 1.05 + 0.78 * (1 - (2 * k / m - 1) ** 2) ** 0.6, out = (k) => w - 0.45 + 0.2 * (high(k) - front + 1.05);
    for (let k = 0; k < m; k++) {
      const a = i + (BAY * k) / m, b = i + (BAY * (k + 1)) / m, [A, B] = [P(a, out(k), high(k)), P(b, out(k + 1), high(k + 1))];
      p.limb(A, B, 0.08, 0.08, WHITE, 4);
    }
  }
  // Gables, closed down to the rows.
  for (const [i, far] of [[0, 0.02], [N, -0.02]]) {
    const w = W(i), [x0, z0] = at(i, 1), [x1, z1] = at(i + far, 1), dir = [x0 - x1, 0, z0 - z1], g = i - far / 2; // its boards stand 3 cm outside the ends of the rows
    for (const n of [dir, dir.map((v) => -v)]) {
      f.quad(CREAM, P(g, 0.3, eaves - 0.2), P(g, w, front - 0.2), P(g, RIDGE, ridge - 0.03), P(g, 0.3, eaves - 0.02), n);
      f.quad(CREAM, P(g, 0.3, y(20.2)), P(g, w - 1, y(20.2)), P(g, w - 1, FLOOR + 1.1), P(g, 0.3, eaves - 0.2), n);
    }
    f.quad(WHITE, P(i, 0, eaves - 0.22), P(i, 0, eaves + 0.03), P(i, RIDGE, ridge + 0.03), P(i, RIDGE, ridge - 0.22), dir);
    f.quad(WHITE, P(i, w, front - 0.22), P(i, w, front + 0.03), P(i, RIDGE, ridge + 0.03), P(i, RIDGE, ridge - 0.22), dir);
  }
  // The way in: its walls, and the flat roof that reaches out over the terraces.
  for (const [i, far] of [[WAY[0], 1], [WAY[1], -1]]) {
    const [x0, z0] = at(i, 1), [x1, z1] = at(i + 0.02 * far, 1);
    const g = i + 0.01 * far; // 3 cm before the ends of the rows
    f.quad(CREAM, P(g, 0.3, low - 0.8), P(g, W(14), low - 0.8), P(g, W(14), y(22.3)), P(g, 0.3, y(22.3)), [x1 - x0, 0, z1 - z0]);
  }
  const roof = S.local([[-1686.3, 3275.3], [-1680.2, 3275.7], [-1680.1, 3284.6], [-1686.3, 3286.4]]);
  p.prism(roof, front - 0.12, front + 0.12, WHITE, FELT);
  for (const [x, z] of S.local([[-1680.6, 3276.1], [-1680.5, 3284.2]])) p.limb([x, p.ground(x, z) - 0.2, z], [x, front - 0.1, z], 0.1, 0.1, WHITE, 6);
  // Terraces of cast concrete.
  for (const [i0, i1] of [[0, WAY[0]], [WAY[1], N]]) {
    const w = W(14);
    strip(CONCRETE, w - 0.35, y(TERRACE.top) + 0.02, w + 1.2, y(TERRACE.top) + 0.02, 1, i0, i1);
    for (const i of [i0, i1]) s.end(CONCRETE, i, i === i0, w - 0.35, w + 1.2, y(18), y(TERRACE.top) + 0.02);
    s.rows({ n: TERRACE.n, lawn: p, d0: w + 1.2, y: y(TERRACE.top), rise: TERRACE.rise, tread: TERRACE.tread, i0, i1, foot: y(18), hex: CONCRETE, bench: BENCH, gaps: [[i0 + 4, i0 + 4.4], [i0 + 8, i0 + 8.4]] });
  }
}

// ---- the timekeepers' tower
const T = frame([-1677.8, 3327.9], 20.2);
const LOWER = T.local([[-1677.2, 3333.6], [-1681.6, 3332.3], [-1682.7, 3331], [-1683.5, 3326.8], [-1682.9, 3325.1], [-1679.7, 3322.3], [-1677.9, 3322.2], [-1674, 3323.3], [-1672.9, 3324.5], [-1672.1, 3328.7], [-1672.7, 3330.7], [-1675.8, 3333.6]]);
function tower(p, f) {
  const y = T.y, base = p.grow(LOWER, -0.35), c = centre(LOWER), foot = Math.min(...base.map((v) => p.ground(...v))) - 0.8;
  const TOP = y(25.5), second = scaled(base, c, 0.66), third = scaled(base, c, 0.43);
  f.walls(base, y(20.8), TOP - 0.1, CREAM); f.band(base, foot, y(20.8), 0.12, DARK_CONCRETE);
  p.prism(LOWER, TOP - 0.16, TOP, WHITE, FELT); railRound(p, f, p.grow(LOWER, -0.12), TOP);
  edges(base).forEach((e, i) => {
    if (e.len < 3) return; // the narrow walls between the six wide ones
    const track = e.n[0] > 0.9, w = onWall(f, e, 0, 300 + i), m = e.len / 2;
    if (!track) {
      const flip = e.n[0] > 0 && e.n[1] < 0; // the tall one stands away from the front on both sides of it
      pointed(f, e, y(21.3), 1.15, 3.6, m + (flip ? -1.1 : 1.1) * (e.n[0] > -0.3 ? 1 : 0)); if (e.n[0] > -0.3) pointed(f, e, y(23.4), 0.8, 1.5, m + (flip ? 1.1 : -1.1), [1, 1]);
      return;
    }
    // Towards the track: a door, a small window standing on its corner, and a balcony under the storey of the timekeepers.
    w.quad(BLACK, m - 0.8, m + 0.8, foot, y(20.6), 0.14);
    const D = (u, v) => w.P(m + u, y(21.7) + v, 0.05), G = (u, v) => w.P(m + u, y(21.7) + v, 0.07);
    f.quad(WHITE, D(0, -0.55), D(0.55, 0), D(0, 0.55), D(-0.55, 0), w.N); f.quad(PANE, G(0, -0.36), G(0.36, 0), G(0, 0.36), G(-0.36, 0), w.N);
    const B = y(22.7);
    w.box(WHITE, m - 1.4, m + 1.4, B - 0.12, B, 0, 1.1); lattice(f, e, 310, m - 0.42, m + 0.42, B + 0.05, B + 1.95, 2);
    for (const h of [0.95, 0.5]) { w.box(RAIL, m - 1.4, m + 1.4, B + h - 0.05, B + h, 1.05, 1.1); for (const t of [m - 1.38, m + 1.38]) p.limb(w.P(t, B + h, 0), w.P(t, B + h, 1.08), 0.025, 0.025, RAIL, 4); }
    for (let k = 0; k <= 9; k++) p.limb(w.P(m - 1.38 + k * 0.307, B, 1.08), w.P(m - 1.38 + k * 0.307, B + 0.95, 1.08), 0.018, 0.018, RAIL, 4);
    for (const t of [m - 1.3, m + 1.3]) { p.limb(w.P(t, B - 0.1, 1), w.P(t * 0.7 + m * 0.3, y(20), 0.1), 0.05, 0.05, RAIL, 4); p.limb(w.P(t, B, 1), w.P(t, TOP, 1), 0.04, 0.04, RAIL, 4); }
    w.box(WHITE, m - 1.8, m + 1.8, TOP - 0.12, TOP, 0, 1.2);
    for (const h of [0.95, 0.5]) w.box(RAIL, m - 1.8, m + 1.8, TOP + h - 0.05, TOP + h, 1.12, 1.17);
  });
  const Y2 = y(29.2), Y3 = y(31.9);
  f.walls(second, TOP - 0.05, Y2, CREAM); p.prism(p.grow(second, 0.3), Y2 - 0.02, Y2 + 0.14, WHITE, FELT); railRound(p, f, p.grow(second, 0.2), Y2 + 0.14, 0.85);
  edges(second).forEach((e, i) => {
    if (e.len < 2) return;
    const m = e.len / 2; for (const s of [-1, 1]) lattice(f, e, 320 + 2 * i + s, m + s * 0.66 - 0.5, m + s * 0.66 + 0.5, TOP + 0.25, Y2 - 0.35, 3);
    if (e.n[0] > -0.3) onWall(f, e, 0, 1).box(EDGE, -0.2, e.len + 0.2, TOP + 2.38, TOP + 2.44, 0, 0.95); // a thin shade over the windows to the track
  });
  f.walls(third, Y2 + 0.1, Y3, CREAM); p.prism(p.grow(third, 0.28), Y3 - 0.02, Y3 + 0.12, WHITE, FELT); p.roof(p.grow(third, 0.28), Y3 + 0.12, Y3 + 0.7, FELT, 0.06);
  edges(third).forEach((e, i) => { if (e.len > 1.4) lattice(f, e, 340 + i, e.len / 2 - 0.55, e.len / 2 + 0.55, Y2 + 0.4, Y3 - 0.3, 2); });
  p.cyl(0.05, 0.14, 0.6, 8, BRASS, c[0], Y3 + 0.95, c[1]); p.ball(0.13, BRASS, c[0], Y3 + 1.3, c[1]); p.limb([c[0], Y3 + 1.3, c[1]], [c[0], Y3 + 1.95, c[1]], 0.03, 0.01, BRASS, 5);
  // The bridge from its roof to the stand.
  const [a, b] = T.local([[-1678.9, 3322.8], [-1682.2, 3318.9]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], side = (q, o) => [q[0] + n[0] * o, q[1] + n[1] * o];
  p.prism([side(a, 0.8), side(b, 0.8), side(b, -0.8), side(a, -0.8)], TOP - 0.16, TOP, WHITE, FELT);
  for (const o of [-0.78, 0.78]) { const [q, r] = [side(a, o), side(b, o)]; for (const h of [0.95, 0.5]) p.limb([q[0], TOP + h, q[1]], [r[0], TOP + h, r[1]], 0.03, 0.03, RAIL, 4); p.limb([r[0], p.ground(...r) - 0.3, r[1]], [r[0], TOP + 0.95, r[1]], 0.05, 0.05, RAIL, 5); }
}

// ---- the pavilions: six walls of boards, and on their flat roof a colonnade under a roof of eight corners
const PAVILIONS = [
  // name, middle of the outline on the map, ring of the roof's edge, y = 0 above the sea, the way its door faces
  ['north-western', [-1678, 3230], [[-1675.5, 3231.9], [-1678.2, 3233.7], [-1681.5, 3233.2], [-1683.6, 3230.5], [-1683, 3227.1], [-1679.9, 3225.1], [-1677, 3225.6], [-1674.8, 3228.4]], 19.9, [0.6, 0.8]],
  ['north-eastern', [-1567, 3229], [[-1571.3, 3230.6], [-1571.8, 3227.5], [-1570, 3224.6], [-1566.5, 3224], [-1563.7, 3226], [-1563.2, 3229.1], [-1565, 3231.8], [-1568.3, 3232.6]], 19.2, [-0.6, 0.8]],
  ['south-eastern', [-1565, 3321], [[-1568.2, 3329.4], [-1570.2, 3326.6], [-1569.7, 3323.2], [-1567, 3321.1], [-1563.5, 3321.7], [-1561.5, 3324.5], [-1562.1, 3328], [-1564.9, 3329.9]], 19.4, [-0.6, -0.8]],
];
const HEXAGON = 4.55; // m from its middle to a corner
const sixOf = (c) => Array.from({ length: 6 }, (_, k) => { const a = (k * Math.PI) / 3 + 0.12; return [c[0] + Math.cos(a) * HEXAGON, c[1] + Math.sin(a) * HEXAGON]; });
const pavilion = ([name, at, ring, foot, door]) => {
  const F = frame(centre(ring), foot);
  return { name: `Pavilion of Slottsskogsvallen, ${name}`, at, origin: F.origin, sea: foot, heading: 0, door: [0, 0], gates: false, open: true, tall: 8, fine: true, solids: [sixOf([0, 0])], build(p, f) {
    const walls = sixOf([0, 0]), roof = F.local(ring), y = F.y, low = Math.min(...walls.map((v) => p.ground(...v))) - 0.8, FLOOR = y(24.7), BEAM = y(28.6), TOP = y(29);
    f.walls(walls, y(20.9), FLOOR - 0.1, CREAM); f.band(walls, low, y(20.9), 0.1, DARK_CONCRETE); p.prism(p.grow(walls, 0.22), FLOOR - 0.14, FLOOR, WHITE, FELT);
    const sides = edges(walls), front = sides.reduce((a, b) => (a.n[0] * door[0] + a.n[1] * door[1] > b.n[0] * door[0] + b.n[1] * door[1] ? a : b));
    sides.forEach((e, i) => {
      if (e !== front) { pointed(f, e, y(21.2), 1.2, 3); return; }
      const w = onWall(f, e, 0, 360 + i), m = e.len / 2;
      w.box(WHITE, m - 0.95, m + 0.95, y(20.9), y(23.1), 0, 0.05); for (const s of [-1, 1]) w.quad(CREAM, m + s * 0.44 - 0.42, m + s * 0.44 + 0.42, y(20.95), y(23), 0.07);
      const [A, B, G, H] = [w.P(m - 1.7, y(23.9), 0), w.P(m + 1.7, y(23.9), 0), w.P(m + 1.7, y(23.35), 1), w.P(m - 1.7, y(23.35), 1)];
      f.quad(FELT, A, B, G, H, UP); f.quad(CREAM, A, B, G, H, DOWN); w.box(WHITE, m - 1.7, m + 1.7, y(23.27), y(23.37), 0.95, 1.02);
      w.box(CONCRETE, m - 1.2, m + 1.2, low, y(20.9), 0, 1.1); // the landing before it
      pointed(f, e, y(21.9), 0.55, 1.5, 0.75, [0, 1]);
    });
    railRound(p, f, p.grow(walls, -0.1), FLOOR, 0.9);
    const posts = scaled(roof, [0, 0], 0.88);
    for (const [x, z] of posts) { p.cyl(0.15, 0.19, BEAM - FLOOR - 0.3, 10, WHITE, x, (FLOOR + BEAM - 0.3) / 2, z); p.cyl(0.24, 0.17, 0.3, 8, CAPITAL, x, BEAM - 0.15, z); }
    p.prism(p.grow(posts, 0.16), BEAM, TOP - 0.1, WHITE, WHITE); p.prism(roof, TOP - 0.12, TOP, CAPITAL, FELT); p.roof(roof, TOP, TOP + 0.95, FELT, 0.12);
    p.cyl(0.35, 0.45, 0.35, 8, BRASS, 0, TOP + 1.1, 0); p.cyl(0.12, 0.5, 0.2, 8, BRASS, 0, TOP + 1.36, 0);
    for (const s of [-1, 1]) { p.limb([0, TOP + 1.4, 0], [s * 0.3, TOP + 1.85, 0], 0.04, 0.04, BRASS, 5); p.limb([s * 0.3, TOP + 1.85, 0], [s * 0.18, TOP + 2.25, 0], 0.04, 0.03, BRASS, 5); } // a lyre
  } };
};

// ---- the main building, and the rows before it
const M = frame([-1622.5, 3380], 21.3), MIDDLE = [-1624.3, -1620.2]; // between which one walks through the rows
const EDGE_LINE = [[-1651.4, 3359.3], [-1636.4, 3367.6], [-1607.1, 3367.4], [-1593, 3358.9]]; // of the lowest row
const mitred = (d) => EDGE_LINE.map((v, i) => { // the same line d metres farther back
  const n = [[-0.484, 0.875], [-0.253, 1.001], [0.26, 0.998], [0.517, 0.856]][i];
  return [v[0] + n[0] * d, v[1] + n[1] * d];
});
const ROWS = { deep: 14, n: 10, tread: 0.8, low: 18.9, rise: 0.29 };
const half = (line, west) => { // the part of a line on one side of the way through the middle
  const x = MIDDLE[west ? 0 : 1], t = (x - line[1][0]) / (line[2][0] - line[1][0]), cut = [x, line[1][1] + (line[2][1] - line[1][1]) * t];
  return M.local(west ? [line[0], line[1], cut] : [cut, line[2], line[3]]);
};
const HALVES = [true, false].map((west) => [half(EDGE_LINE, west), half(mitred(ROWS.deep), west)]);
const ENDS = [[[-1662.9, 3370.7], [-1657.3, 3367.4], [-1651.9, 3370.6], [-1651.9, 3377], [-1657.3, 3380.3], [-1662.9, 3377.1]], [[-1594.2, 3370.8], [-1588.8, 3367.2], [-1583, 3370.4], [-1583, 3376.8], [-1588.5, 3380.3], [-1594.2, 3377]]].map(M.local);
const ROOF = M.local([[-1651.9, 3370.3], [-1645.2, 3373], [-1638.5, 3377], [-1605.8, 3376.5], [-1599, 3372.2], [-1594.2, 3370.8], [-1594.2, 3377], [-1588.8, 3380.1], [-1602.2, 3388.4], [-1641.7, 3389.2], [-1657, 3380.1], [-1651.9, 3377]]);
const HALL = M.local([[-1645.6, 3387], [-1641.7, 3389.2], [-1605.7, 3388.4], [-1605, 3418.7], [-1610, 3418.8], [-1609.7, 3431.5], [-1635.5, 3432.1], [-1635.8, 3419.1], [-1645.6, 3419.3]]);
const SEATS = 9.4; // m from the lowest row to where the seats under the roof begin
function main(p, f) {
  const y = M.y, low = y(18), under = y(26.1), low2 = Math.min(...HALL.map((v) => p.ground(...v)), ...ROOF.map((v) => p.ground(...v))) - 0.8;
  const top = y(ROWS.low + ROWS.n * ROWS.rise), up = { n: 5, tread: 0.85, rise: 0.36 }, last = SEATS + up.n * up.tread, high = top + 0.5 + up.n * up.rise;
  for (const [near, far] of HALVES) {
    const s = along(f, far, near), n = near.length - 1, d = (q) => ROWS.deep - q; // rows() counts from the back
    s.rows({ n: ROWS.n, lawn: p, step: 0.25, d0: d(ROWS.n * ROWS.tread), y: top, rise: ROWS.rise, tread: ROWS.tread, i0: 0, i1: n, foot: low, hex: DARK_CONCRETE, bench: OLD_BENCH });
    for (const i of [0, n]) s.end(CONCRETE, i, i === 0, d(SEATS), d(ROWS.n * ROWS.tread), low, top);
    s.strip(DARK_CONCRETE, d(SEATS), top, d(ROWS.n * ROWS.tread), top, 1, 0, n);
    s.railing(p, d(ROWS.n * ROWS.tread) , top, 0, n, 0.9, 0.25);
    s.rows({ n: up.n, d0: d(last), y: high, rise: up.rise, tread: up.tread, i0: 0, i1: n, foot: low, hex: DARK_CONCRETE, bench: SEAT, back: 0.36 });
    s.strip(CREAM, d(last), high, d(last), under + 0.1, 0, 0, n); // the wall behind them
    for (let i = 0; i <= n; i += n / 8) p.limb(s.P(i, d(last) + 0.1, high), s.P(i, d(last) + 0.1, under), 0.06, 0.06, BLACK, 4);
  }
  // Between the two halves: white walls beside the way in, and the rows go on above it.
  const [w, e] = M.local(MIDDLE.map((x) => [x, 3367.5])), z0 = w[1], step = (q) => z0 + q;
  for (const [x, dir] of [[w[0], 1], [e[0], -1]]) p.prism(dir > 0 ? [[x - 0.12, step(0.3)], [x + 0.13, step(0.3)], [x + 0.13, step(SEATS)], [x - 0.12, step(SEATS)]] : [[x - 0.13, step(0.3)], [x + 0.12, step(0.3)], [x + 0.12, step(SEATS)], [x - 0.13, step(SEATS)]], low, top + 0.9, WHITE, WHITE);
  for (let k = 0; k < 5; k++) p.block(w[0], e[0], low, y(20.9 + 0.18 * (k + 1)), step(8 + k * 0.32), step(SEATS + 0.2), CONCRETE);
  p.block(w[0], e[0], low, high, step(last), step(last + 0.3), CREAM); p.block(w[0], e[0], high, under + 0.1, step(last), step(last + 0.3), CREAM);
  p.block(w[0], e[0], low, top + 0.02, step(SEATS), step(last), DARK_CONCRETE);
  // One thin roof over all of it, a little higher at the back.
  p.prism(ROOF, under, y(26.35), EDGE, FELT);
  for (const [x, z, a, b] of [[-14, 3.6, 2.4, 1.2], [-6, 5, 1.6, 0.9], [9, 4.2, 2, 1.4], [15, 3.4, 1.2, 1]]) p.block(x, x + a, y(26.3), y(27), z, z + b, FELT);
  // The backs, and rooms for the clubs below: two rows of windows in dark frames.
  const backs = [[ROOF[9], ROOF[10]], [ROOF[7], ROOF[8]], [ROOF[8], ROOF[9]]];
  backs.forEach(([a, b], k) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], s = n[1] < 0 ? -1 : 1, e1 = { a: [a[0] - n[0] * s * 0.5, a[1] - n[1] * s * 0.5], b: [b[0] - n[0] * s * 0.5, b[1] - n[1] * s * 0.5], n: [n[0] * s, n[1] * s], len: l };
    wall(f, e1, low2, under + 0.05, CREAM);
    if (k === 2) return; // the hall stands against it
    const W = onWall(f, e1, 0, 380 + k); W.box(DARK_CONCRETE, 0, l, low2, y(20.3), -0.1, 0.05);
    for (let t = 1.6; t < l - 1.8; t += 2.6) for (const v of [21, 24]) f.window(...[0, 1].map((q) => e1.a[q] + ((e1.b[q] - e1.a[q]) * t) / l), ...e1.n, y(v), 0.95, 1.35, { frame: WHITE, fw: 0.1, out: 0.04, bars: [0, 0], depth: 0.1, lit: 0.3 });
  });
  // The blocks at both ends: a row of five small windows towards the track.
  for (const ring of ENDS) {
    const body = p.grow(ring, -0.12), foot = Math.min(...body.map((v) => p.ground(...v))) - 0.8, roof = y(26.95);
    f.walls(body, foot, roof - 0.1, CREAM); f.band(body, foot, y(20.6), 0.06, DARK_CONCRETE); p.prism(ring, roof - 0.22, roof, EDGE, FELT);
    edges(body).forEach((e, i) => {
      if (e.n[1] > 0.3) return;
      const W = onWall(f, e, 0, 400 + i); W.quad(WHITE, e.len / 2 - 2.35, e.len / 2 + 2.35, y(24.2), y(24.28), 0.05);
      for (let k = -2; k <= 2; k++) f.window(...[0, 1].map((q) => e.a[q] + (e.b[q] - e.a[q]) * (0.5 + (k * 0.95) / e.len)), ...e.n, y(24.3), 0.56, 0.8, { frame: WHITE, fw: 0.07, out: 0.03, bars: [0, 0], depth: 0.1, lit: 0.2 });
    });
  }
  // The training hall behind: low, with roof lights.
  const lid0 = y(23.75);
  for (const e of edges(HALL)) wall(f, e, low2, lid0, CREAM);
  f.band(HALL, lid0 - 0.25, lid0 + 0.02, 0.1, EDGE); p.prism(HALL, lid0 - 0.1, lid0, EDGE, FELT);
  const domes = [...[-1613.5, -1611.5, -1609.5].flatMap((x) => [3405, 3407, 3409].map((z) => [x, z])), ...[-1636.5, -1630.5, -1619.8, -1614.2].flatMap((x) => (x < -1625 ? [3400.7, 3406.5] : [3398.8]).map((z) => [x, z]))];
  for (const [x, z] of M.local(domes)) { p.box(1.1, 0.35, 1.1, EDGE, x, lid0 + 0.17, z); p.cyl(0.35, 0.72, 0.18, 4, WHITE, x, lid0 + 0.43, z); }
}

// For the bike: each half from where its rows come out of the lawn, the stairs between them from the first step.
const LAWN = [[0.9, 2.2, 2.4], [1.3, 0, 0]], out = ([x, z], [x1, z1], d) => [x + ((x1 - x) * d) / Math.hypot(x1 - x, z1 - z), z + ((z1 - z) * d) / Math.hypot(x1 - x, z1 - z)];
const seats = [...HALVES.map(([near, far], h) => [...near.map((v, i) => out(v, far[i], LAWN[h][i])), ...[...far].reverse()]), M.local([[MIDDLE[0], 3375.4], [MIDDLE[1], 3375.4], [MIDDLE[1], 3381], [MIDDLE[0], 3381]])];
export default [
  { name: 'Stand of Slottsskogsvallen', at: [-1687, 3278], origin: S.origin, sea: S.foot, heading: 0, door: [-3, 0], gates: false, open: true, tall: 6, fine: true, solids: [block(0, WAY[0]), block(WAY[1], N)], build: stand },
  { name: "Timekeepers' tower", at: [-1676, 3329], origin: T.origin, sea: T.foot, heading: 0, door: [1.8, 1.1], gates: false, open: true, tall: 12, fine: true, solids: [LOWER], build: tower },
  ...PAVILIONS.map(pavilion),
  { name: 'Slottsskogsvallen, main building', at: [-1623, 3379], also: [[-1633, 3405]], origin: M.origin, sea: M.foot, heading: 0, door: [0.5, 0], gates: false, fine: true, solids: seats, build: main },
];
