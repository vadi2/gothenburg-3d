// What the houses of Lorensbergs villastad share: dark red hand-made brick on red granite, steep roofs of single-lap tiles, small-paned white windows, gardens behind a high wall of the same brick.
// See docs/reference/lorensbergs-villastad.md. No house of its own: the row and the villas draw with it.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { board, DOWN, field, ledge, range, UP } from './boards.js';

export const BRICK = paint('#86645a', 'brick'), DARKER = paint('#665753', 'brick'), HEAD = paint('#6e453a', 0), TILE = paint('#ad7460', 'tile'), GRANITE = paint('#8b8580', 'rubble'), STEP = paint('#a29d97', 'step');
export const WHITE = paint('#d8d3c6', 0), CREAM = paint('#d2c9b4', 0), GREEN = paint('#7fa593', 'copper'), PIPE = paint('#5a4a42', 0), OAK = paint('#5b3d2a', 'wood'), IRON = paint('#26282a', 0);
export const SASH = { frame: WHITE, fw: 0.08, out: 0.02, bars: [2, 3], thick: 0.022, lit: 0.4 };

/** Which way a roof runs: its ridge along x, or along z. For `roof` and `lucarne`. */
export const LENGTH = (t, y, d) => [t, y, d], CROSS = (t, y, d) => [d, y, t];
/** A hipped end of a roof as a roof of its own, for dormers: `at` = the wall, s = which way it looks, k = how steep. */
export const end = (eave, at, s, k) => ({ y: (d) => eave + (at - d) * s * k, k: () => k });
/** Dormers of a roof so steep that a deep window would lie behind its tiles. */
export const FLUSH = { depth: 0.07, sill: 0.4 };
/** A garden wall of rough granite under flat stones. */
export const RUBBLE = { thick: 0.5, hex: GRANITE, cap: STEP, step: 5 };
/** A flat top over a ring without hollows. */
export const lid = (f, hex, ring, y) => { for (const i of range(ring.length - 2)) f.tri(hex, [ring[0][0], y, ring[0][1]], [ring[i + 1][0], y, ring[i + 1][1]], [ring[i + 2][0], y, ring[i + 2][1]], UP); };

/** The four walls of a rectangle as boards. `t` is x on the walls to z (south, north), and z on the others. */
export const sides = (x0, x1, z0, z1) => ({ S: board([0, z1], [1, 0], [0, 1]), N: board([0, z0], [1, 0], [0, -1]), E: board([x1, 0], [0, 1], [1, 0]), W: board([x0, 0], [0, 1], [-1, 0]) });

/** Windows for one house: each one is left out where its sill would be in the ground. Over it a flat arch of upright bricks, or a round one. */
export function windows(f, ground, base = SASH) {
  return (P, ts, y, w, h, o = {}) => {
    for (const t of [ts].flat()) {
      const [x, , z] = P(t, 0), hex = 'head' in o ? o.head : HEAD;
      if (y < ground(x + P.n[0] * 0.4, z + P.n[2] * 0.4) + 0.2) continue;
      f.window(x, z, P.n[0], P.n[2], y, w, h, { ...base, ...o });
      if (!hex) continue;
      if (o.arch === true) {
        const r = w / 2 + 0.08, c = y + h - w / 2, q = (i, k) => P(t + Math.cos((i * Math.PI) / 10) * k, c + Math.sin((i * Math.PI) / 10) * k, 0.012);
        for (const i of range(10)) f.quad(hex, q(i, r), q(i + 1, r), q(i + 1, r + 0.24), q(i, r + 0.24), P.n);
      } else field(f, P, hex, t - w / 2 - 0.14, t + w / 2 + 0.14, y + h + Math.max(0.08, o.fw ?? base.fw), y + h + 0.31, 0.012);
    }
  };
}

/**
 * A saddle or hipped roof. It runs along `t`, and `d` goes across; `P(t, y, d)` says where that is.
 * o: t0, t1, d0, d1 = the walls; y0, y1 = the eaves at d0 and d1; ridge = [d, y]; hips = [m, m] how far the ridge stops short of each end, 0 = a gable of `wall`; over = eaves, verge = at the gables.
 * Returns { y(d), k(d) }: the height of the roof at depth d, and how steep it is there.
 */
export function roof(f, P, { t0, t1, d0, d1, y0, y1 = y0, ridge: [dr, yr], hips = [0, 0], over = 0.45, verge = 0.18, tile = TILE, wall = BRICK, trim = PIPE }) {
  const across = (s) => { const a = P(0, 0, 0), b = P(0, 0, s); return [b[0] - a[0], 0, b[2] - a[2]]; }, endways = (s) => { const a = P(0, 0, 0), b = P(s, 0, 0); return [b[0] - a[0], 0, b[2] - a[2]]; };
  const k0 = (yr - y0) / (dr - d0), k1 = (yr - y1) / (d1 - dr), e0 = d0 - over, e1 = d1 + over, l0 = y0 - over * k0, l1 = y1 - over * k1;
  const a = t0 - (hips[0] ? over : verge), b = t1 + (hips[1] ? over : verge), ra = hips[0] ? t0 + hips[0] : a, rb = hips[1] ? t1 - hips[1] : b, lift = (v, k) => [v[0] * k, 1, v[2] * k];
  f.quad(tile, P(a, l0, e0), P(b, l0, e0), P(rb, yr, dr), P(ra, yr, dr), lift(across(-1), k0)); f.quad(tile, P(a, l1, e1), P(b, l1, e1), P(rb, yr, dr), P(ra, yr, dr), lift(across(1), k1));
  for (const [e, w, y, s] of [[e0, d0, l0, -1], [e1, d1, l1, 1]]) { // gutter and the underside of the eaves
    f.quad(trim, P(a, y - 0.12, e), P(b, y - 0.12, e), P(b, y + 0.03, e), P(a, y + 0.03, e), across(s)); f.quad(CREAM, P(a, y - 0.12, e), P(b, y - 0.12, e), P(b, y - 0.12, w), P(a, y - 0.12, w), DOWN);
  }
  for (const [t, edge, top, hip, s] of [[t0, a, ra, hips[0], -1], [t1, b, rb, hips[1], 1]]) {
    if (hip) {
      f.tri(tile, P(edge, l0, e0), P(edge, l1, e1), P(top, yr, dr), lift(endways(s), (yr - l0) / hip)); f.quad(trim, P(edge, l0 - 0.12, e0), P(edge, l1 - 0.12, e1), P(edge, l1 + 0.03, e1), P(edge, l0 + 0.03, e0), endways(s));
      f.quad(CREAM, P(edge, l0 - 0.12, e0), P(edge, l1 - 0.12, e1), P(t, l1 - 0.12, e1), P(t, l0 - 0.12, e0), DOWN);
    } else {
      const low = Math.min(y0, y1) - 0.6;
      if (wall) { f.tri(wall, P(t, y0, d0), P(t, y1, d1), P(t, yr - 0.02, dr), endways(s)); f.tri(wall, P(t, low, d0), P(t, low, d1), P(t, y1, d1), endways(s)); f.tri(wall, P(t, low, d0), P(t, y1, d1), P(t, y0, d0), endways(s)); }
      for (const [d, y] of [[e0, l0], [e1, l1]]) { f.quad(tile, P(edge, y - 0.12, d), P(edge, yr - 0.14, dr), P(edge, yr, dr), P(edge, y, d), endways(s)); f.quad(HEAD, P(edge, y - 0.12, d), P(edge, yr - 0.14, dr), P(t, yr - 0.14, dr), P(t, y - 0.12, d), DOWN); }
      for (const [e, w, y, v] of [[e0, d0, l0, y0], [e1, d1, l1, y1]]) f.tri(CREAM, P(t, y - 0.12, e), P(t, y - 0.12, w), P(t, v, w), endways(s)); // the end of the eaves
    }
  }
  f.quad(tile, P(ra, yr + 0.06, dr - 0.13), P(rb, yr + 0.06, dr - 0.13), P(rb, yr + 0.06, dr + 0.13), P(ra, yr + 0.06, dr + 0.13), UP); // ridge tiles
  for (const s of [-1, 1]) f.quad(tile, P(ra, yr - 0.16, dr + s * 0.13), P(rb, yr - 0.16, dr + s * 0.13), P(rb, yr + 0.06, dr + s * 0.13), P(ra, yr + 0.06, dr + s * 0.13), across(s));
  return { y: (d) => (d < dr ? y0 + (d - d0) * k0 : y1 + (d1 - d) * k1), k: (d) => (d < dr ? k0 : k1) };
}

/** A dormer in roof `R`, `w` wide and `h` high, whose front stands at depth `d` of the roof; n = the way it looks (unit vector in the ground plane). */
export function lucarne(f, R, P, t, d, n, w, h, hex, lid, o = {}) {
  const y = R.y(d), [x, , z] = P(t, 0, d), rise = o.rise ?? 0;
  f.dormer(x, z, ...n, y - 0.1, w, h, (h - 0.1) / R.k(d) + 0.3, hex, lid, { ...SASH, fw: 0.06, trim: 0.26, sill: 0.28, bars: [1, 1], rise, ...o });
  if (o.round) for (const i of range(8)) { // a round hood of sheet
    const q = (j, m) => { const a = (j / 8) * Math.PI, u = Math.cos(a) * (w / 2 + 0.1), v = y - 0.1 + h - 0.04 + Math.sin(a) * o.round; return [x + n[1] * u - n[0] * m, v, z - n[0] * u - n[1] * m]; }, back = (h + o.round) / R.k(d) + 0.4;
    const m = ((i + 0.5) / 8) * Math.PI, N = [n[1] * Math.cos(m), Math.sin(m), -n[0] * Math.cos(m)]; f.quad(lid, q(i, -0.14), q(i + 1, -0.14), q(i + 1, back), q(i, back), N); f.quad(hex, q(i, -0.14), q(i + 1, -0.14), q(i + 1, 0), q(i, 0), N.map((v) => -v));
    const c = [x + n[0] * 0.02, y + h - 0.16, z + n[1] * 0.02], a = q(i, -0.02), b = q(i + 1, -0.02); f.tri(hex, a, b, c, [n[0], 0, n[1]]);
  }
}

/** A bay from t0 to t1 before wall `P`, `out` metres deep, in `n` flat sides (more make it round), with a window [sill, height] in each side, and a lid of sheet with a pale edge. */
export function bay(f, P, t0, t1, out, n, foot, top, rows, { wall = BRICK, lid = GREEN, edge = CREAM, slim = 0.3, sash = SASH } = {}) {
  const m = (t0 + t1) / 2, hw = (t1 - t0) / 2, pts = n === 3 ? [[t0, 0], [t0 + out * 0.75, out], [t1 - out * 0.75, out], [t1, 0]] : range(n + 1).map((i) => { const a = (i / n) * Math.PI; return [m - Math.cos(a) * hw, Math.sin(a) ** 0.8 * out]; });
  const at = (i, y, d = 0) => { const [t, o] = pts[i], v = [t - m, o]; const l = Math.hypot(...v) || 1; return P(t + (v[0] / l) * d, y, o + (v[1] / l) * d); };
  for (const i of range(pts.length - 1)) {
    const [a, b] = [pts[i], pts[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), nt = -(b[1] - a[1]) / len, no = (b[0] - a[0]) / len, N = [P.u[0] * nt + P.n[0] * no, 0, P.u[2] * nt + P.n[2] * no];
    f.quad(wall, at(i, foot), at(i + 1, foot), at(i + 1, top), at(i, top), N);
    const q = P((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
    if (len > 0.75) for (const [y, h] of rows) f.window(q[0], q[2], N[0], N[2], y, Math.min(len - slim, 1.7), h, { ...sash, bars: [len > 1.5 ? 2 : 1, 2] });
    f.quad(edge, at(i, top - 0.18, 0.14), at(i + 1, top - 0.18, 0.14), at(i + 1, top + 0.04, 0.14), at(i, top + 0.04, 0.14), N); f.quad(edge, at(i, top - 0.18, 0.14), at(i + 1, top - 0.18, 0.14), at(i + 1, top - 0.18), at(i, top - 0.18), DOWN);
    f.tri(lid, at(i, top + 0.04, 0.14), at(i + 1, top + 0.04, 0.14), P(m, top + 0.32, 0), [N[0], 3, N[2]]);
  }
}

/** A chimney stack of brick with a corbelled head and a lid of sheet. */
export function stack(f, x, z, y0, y1, w = 1.3, d = 0.8, hex = BRICK) {
  const r = (e) => [[x - w / 2 - e, z - d / 2 - e], [x + w / 2 + e, z - d / 2 - e], [x + w / 2 + e, z + d / 2 + e], [x - w / 2 - e, z + d / 2 + e]];
  f.walls(r(0), y0, y1, hex); f.band(r(0), y1 - 0.42, y1 - 0.16, 0.08, hex); f.quad(PIPE, ...r(0.03).map(([a, b]) => [a, y1 + 0.02, b]), UP); f.walls(r(0.03), y1 - 0.05, y1 + 0.02, PIPE);
}

/**
 * The garden wall from a to b: brick on a foot of granite under a small roof of tiles. Its top is level over stretches of about 6 m and steps with the ground. `gates` = [metres from a, width].
 */
export function gardenWall(f, ground, a, b, { high = 2.1, thick = 0.36, gates = [], hex = BRICK, step = 6, cap = TILE } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [u[1], -u[0]], P = board(a, u, n), at = (t) => ground(a[0] + u[0] * t, a[1] + u[1] * t), h = thick / 2;
  const box = (t0, t1, y0, y1, e, tone) => { ledge(f, P, tone, t0, t1, y0, y1, e, -e); f.quad(tone, P(t0, y0, -e), P(t1, y0, -e), P(t1, y1, -e), P(t0, y1, -e), n.map((v) => -v).toSpliced(1, 0, 0)); };
  const cuts = [0, ...gates.flatMap(([t, w]) => [t - w / 2, t + w / 2]), len];
  for (let i = 0; i < cuts.length; i += 2) {
    const [s0, s1] = [cuts[i], cuts[i + 1]], m = Math.max(1, Math.round((s1 - s0) / step));
    for (const j of range(m)) {
      const t0 = s0 + ((s1 - s0) * j) / m, t1 = s0 + ((s1 - s0) * (j + 1)) / m, gs = [t0, (t0 + t1) / 2, t1].map(at), top = Math.max(...gs) + high, foot = Math.min(...gs) - 0.4;
      box(t0, t1, foot, top, h, hex); box(t0, t1, foot, Math.min(...gs) + 0.35, h + 0.04, GRANITE);
      for (const s of [-1, 1]) f.quad(cap, P(t0 - 0.04, top - 0.05, s * (h + 0.14)), P(t1 + 0.04, top - 0.05, s * (h + 0.14)), P(t1 + 0.04, top + 0.2, 0), P(t0 - 0.04, top + 0.2, 0), [n[0] * s, 1.6, n[1] * s]), f.quad(cap, P(t0 - 0.04, top - 0.05, s * (h + 0.14)), P(t1 + 0.04, top - 0.05, s * (h + 0.14)), P(t1 + 0.04, top - 0.05, s * h), P(t0 - 0.04, top - 0.05, s * h), DOWN);
      for (const [t, s] of [[t0 - 0.04, -1], [t1 + 0.04, 1]]) f.tri(cap, P(t, top - 0.05, h + 0.14), P(t, top - 0.05, -h - 0.14), P(t, top + 0.2, 0), [u[0] * s, 0, u[1] * s]);
    }
  }
  for (const [t, w, kind = 'boards'] of gates) {
    const y = at(t), top = y + high + 0.25;
    for (const s of [-1, 1]) { const c = t + s * (w / 2 + 0.2); box(c - 0.28, c + 0.28, y - 0.5, top, h + 0.1, hex); box(c - 0.36, c + 0.36, top, top + 0.14, h + 0.18, STEP); }
    if (kind === 'boards') box(t - w / 2 + 0.08, t + w / 2 - 0.08, y + 0.08, y + 1.85, 0.04, OAK);
    else { for (const v of [0.12, 1.45]) box(t - w / 2 + 0.08, t + w / 2 - 0.08, y + v, y + v + 0.05, 0.025, IRON); const k = Math.round(w / 0.14); for (const i of range(k)) { const s = t - w / 2 + 0.12 + ((w - 0.24) * i) / (k - 1); box(s - 0.012, s + 0.012, y + 0.1, y + 1.65, 0.012, IRON); } }
  }
}

/** A plinth of rough red granite along `P` from t0 to t1, which follows the ground. */
export function plinth(f, ground, P, t0, t1, high = 0.55, out = 0.05) {
  const n = Math.ceil((t1 - t0) / 4), at = (t) => { const [x, , z] = P(t, 0, 0.2); return ground(x, z); };
  for (const i of range(n)) { const a = t0 + ((t1 - t0) * i) / n, b = t0 + ((t1 - t0) * (i + 1)) / n; ledge(f, P, GRANITE, a, b, Math.min(at(a), at(b)) - 0.6, Math.max(at(a), at(b)) + high, out); }
}

/** An oak door under a round arch of bricks, three steps over the ground. Returns the height of its sill. */
export function door(f, P, t, w = 1.15, h = 2.5, head = HEAD) {
  const [x, , z] = P(t, 0), y = f.threshold(x, z, P.n[0], P.n[2], w + 0.5);
  for (const i of range(3)) ledge(f, P, STEP, t - w / 2 - 0.35, t + w / 2 + 0.35, y - 0.4, y + 0.15 * (i + 1), 1.05 - i * 0.35);
  f.window(x, z, P.n[0], P.n[2], y + 0.45, w, h, { glass: OAK, frame: head, fw: 0.2, out: 0.03, arch: true, depth: 0.35 });
  return y + 0.45;
}

/** The lowest ground along a ring, felt every metre or so, and a little deeper: where its walls begin. */
export const footing = (ground, ring) => Math.min(...ring.flatMap(([x, z], i) => { const [a, b] = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(a - x, b - z)) || 1; return range(n).map((k) => ground(x + ((a - x) * k) / n, z + ((b - z) * k) / n)); })) - 0.6;

/** A terrace of masonry before a house: `line` = its outer edge, [x, z] from left to right seen from the garden, starting and ending at the house. */
export function terrace(f, ground, line, y, { wall = GRANITE, floor = STEP, rim = STEP, rail = null, post = null } = {}) {
  const foot = footing(ground, line);
  for (const i of range(line.length - 1)) {
    const [a, b] = [line[i], line[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], P = board(a, u, [-u[1], u[0]]);
    ledge(f, P, wall, 0, len, foot, y, 0); ledge(f, P, rim, -0.05, len + 0.05, y - 0.02, y + 0.12, 0.06, -0.3); f.quad(rim, P(0, y - 0.02, -0.3), P(len, y - 0.02, -0.3), P(len, y + 0.12, -0.3), P(0, y + 0.12, -0.3), P.n.map((v) => -v));
    if (rail) {
      ledge(f, P, rail, 0, len, y + 0.98, y + 1.03, -0.09, -0.14); const n = Math.max(2, Math.round(len / 0.16)); for (const j of range(n)) { const t = (len * (j + 0.5)) / n; f.quad(rail, P(t - 0.012, y + 0.12, -0.11), P(t + 0.012, y + 0.12, -0.11), P(t + 0.012, y + 0.98, -0.11), P(t - 0.012, y + 0.98, -0.11), P.n); f.quad(rail, P(t - 0.012, y + 0.12, -0.112), P(t + 0.012, y + 0.12, -0.112), P(t + 0.012, y + 0.98, -0.112), P(t - 0.012, y + 0.98, -0.112), P.n.map((v) => -v)); }
    }
    if (post) for (const t of i ? [0] : []) { const [x, , z] = P(t, 0, -0.18), r = [[x - 0.24, z - 0.24], [x + 0.24, z - 0.24], [x + 0.24, z + 0.24], [x - 0.24, z + 0.24]]; f.walls(r, y, y + 1.08, post); f.band(r, y + 1.02, y + 1.14, 0.06, rim); f.quad(rim, ...r.map(([p, q]) => [p, y + 1.14, q]), UP); }
  }
  const m = [(line[0][0] + line.at(-1)[0]) / 2, line[0][1]]; for (const i of range(line.length - 1)) f.tri(floor, [m[0], y, m[1]], [line[i][0], y, line[i][1]], [line[i + 1][0], y, line[i + 1][1]], UP);
}

/** The steep lower part of a broken roof over a rectangle, `ix` and `iz` = how far it leans in from the sides and from the fronts (0 = upright, a gable), from `y0` up to `y1`, with a low wall of `rise` on it. Returns the rectangle for the upper roof. */
export function skirt(f, [x0, x1, z0, z1], y0, y1, ix, iz, { over = 0.5, rise = 0.4, hex = BRICK, tile = TILE } = {}) {
  const kx = ix ? (y1 - y0) / ix : 0, kz = (y1 - y0) / iz, ex = ix ? over : 0.18, low = y0 - over * kz, a = rect(x0 - ex, x1 + ex, z0 - over, z1 + over), b = rect(x0 + ix - (ix ? 0 : ex), x1 - ix + (ix ? 0 : ex), z0 + iz, z1 - iz), inner = [x0 + ix, x1 - ix, z0 + iz, z1 - iz];
  const n = [[0, -1], [1, 0], [0, 1], [-1, 0]], w = rect(x0, x1, z0, z1);
  for (const i of range(4)) {
    const j = (i + 1) % 4, at = (v, y) => [v[0], y, v[1]];
    if (i % 2 && !ix) { f.quad(hex, at(w[i], y0 - 1.2), at(w[j], y0 - 1.2), at(w[j], y0), at(w[i], y0), [n[i][0], 0, 0]); const g = i === 1 ? x1 : x0; f.quad(hex, [g, y0, z0], [g, y0, z1], [g, y1, z1 - iz], [g, y1, z0 + iz], [n[i][0], 0, 0]); continue; }
    f.quad(tile, at(a[i], low), at(a[j], low), at(b[j], y1), at(b[i], y1), [n[i][0] * kx, 1, n[i][1] * kz]);
    if (!ix) for (const x of [x0, x1]) f.tri(CREAM, [x, low - 0.13, a[i][1]], [x, low - 0.13, w[i][1]], [x, y0, w[i][1]], [x - (x0 + x1) / 2, 0, 0]); // the end of the eaves
    f.quad(PIPE, at(a[i], low - 0.13), at(a[j], low - 0.13), at(a[j], low + 0.02), at(a[i], low + 0.02), [n[i][0], 0, n[i][1]]); f.quad(CREAM, at(a[i], low - 0.13), at(a[j], low - 0.13), at(w[j], low - 0.13), at(w[i], low - 0.13), [0, -1, 0]);
    if (!ix) for (const s of [0, 1]) { const [u, v] = s ? [a[j], b[j]] : [a[i], b[i]]; f.quad(tile, [u[0], low - 0.13, u[1]], [v[0], y1 - 0.14, v[1]], [v[0], y1, v[1]], [u[0], low, u[1]], [Math.sign(u[0] - (x0 + x1) / 2), 0, 0]); const g = u[0] < (x0 + x1) / 2 ? x0 : x1; f.quad(HEAD, [u[0], low - 0.13, u[1]], [v[0], y1 - 0.14, v[1]], [g, y1 - 0.14, v[1]], [g, low - 0.13, u[1]], DOWN); }
  }
  f.walls(rect(...inner), y1 - 0.05, y1 + rise, hex);
  return inner;
}

/** A balcony on wall `P` from t0 to t1, its floor at `y`, with an iron rail on three sides. */
export function balcony(f, P, t0, t1, y, out, { slab = STEP, rail = IRON, high = 0.95 } = {}) {
  ledge(f, P, slab, t0, t1, y - 0.18, y, out);
  ledge(f, P, rail, t0, t1, y + high, y + high + 0.05, out - 0.02, out - 0.07); const n = Math.round((t1 - t0) / 0.13);
  for (const i of range(n + 1)) { const t = t0 + 0.02 + ((t1 - t0 - 0.04) * i) / n; ledge(f, P, rail, t - 0.012, t + 0.012, y, y + high, out - 0.03, out - 0.055); }
  for (const t of [t0, t1 - 0.05]) { ledge(f, P, rail, t, t + 0.05, y + high, y + high + 0.05, out - 0.07); for (const i of range(Math.round(out / 0.13))) ledge(f, P, rail, t + 0.012, t + 0.036, y, y + high, 0.13 * i + 0.09, 0.13 * i + 0.065); }
}
