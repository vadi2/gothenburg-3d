// The old city library on Vasagatan, 1900 by Hans Hedlund, lengthened to the east in 1926 by Björner Hedlund: granite and rough limestone
// below, orange brick with bands of limestone above, huge round-arched reading-room windows, an entrance between two bowed bays under
// a terrace, a stone balustrade with acorns. Outline from the map; heights and the east end from the architects' elevation of 1924 (it has a
// scale bar), the rest from photos in the owner's care plan, the roof's colour and what stands on it from the city's aerial photo of 2025 (all
// looked at only). Guesses: the axes of the north side (from a slanting photo), the short wall in the north-west, how high things
// stand on the roof. Left out: the escape stairs in the north, where the map has a path along the wall.
// Local frame: x along Vasagatan from the south-west corner, z towards the street.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, wall } from './facade.js';

const BRICK = paint('#b07a62', 'brick'), ROUGH = paint('#a29d91', 'granite'), ROCK = paint('#a59f92', 0), ROCK2 = paint('#9a9385', 0), ROCK3 = paint('#aaa497', 0), STONE = paint('#b4ac9c', 0), STONE2 = paint('#a69e8e', 0), BAND = paint('#ada595', 0), PLINTH = paint('#8a837a', 0), JOINT = paint('#92866f', 0), MARBLE = paint('#b9ab91', 0), CARVED = paint('#a39478', 0);
const MOSS = paint('#827c6e', 0), TILE = paint('#b18d54', 0), TILE2 = paint('#7f5a35', 0), LEAD = paint('#80898c', 0), ROOF = paint('#a0afb5', 0), WOOD = paint('#7d5240', 0), DOOR = paint('#8a5a34', 'wood'), DARK = paint('#2b2a28', 0), IRON = paint('#25282a', 0), PIPE = paint('#6d5a4c', 0), COPPER = paint('#7da08f', 0), GLOBE = paint('#e6e3d8', 42), SETTS = paint('#a99a87', 0), HEDGE = ['#46582f', '#55693a', '#3a4a29'].map((h) => paint(h, 0));

const L = 51.3, D = -18.6, N1 = -20.9, X0 = 6.5, X1 = 32.3, OLD = 38; // OLD: where the house of 1900 ends on the street
const MAIN = [[0, 0], [L, 0], [L, D], [X1, D], [X1, N1], [X0, N1], [X0, D], [0, D]];
const bow = (c) => [[-2.25, 1.4], [-1.72, 2.36], [-0.77, 2.85], [0.77, 2.85], [1.72, 2.36], [2.25, 1.98]].map(([u, z]) => [c + u, z]);
const WEST = bow(14.35), EAST = bow(24.1).map(([x, z]) => [48.2 - x, z]).reverse(), PORCH = [[12.1, 0], ...WEST, ...EAST, [26.35, 0]], MIDDLE = 19.22;
const LEDGE = 2.35, SPRING = 4.95, BELT = 8.2, UP = 8.75, FRIEZE = 15.35, CORNICE = 17, RAIL = 17.8, TOP = 19;
const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
const part = (e, t0, t1) => ({ a: on(e, t0), b: on(e, t1), n: e.n, len: t1 - t0 });
const SASH = { frame: WOOD, bar: WOOD, fw: 0.07, out: 0.01, depth: 0.28, lit: 0.55 };

/** Round body over the profile [[radius, y], …]. */
function lathe(f, x, z, prof, hex, n = 10) {
  const P = (r, y, i) => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
  for (let k = 0; k + 1 < prof.length; k++) { const [r, y] = prof[k], [q, v] = prof[k + 1]; for (let i = 0; i < n; i++) { const m = ((i + 0.5) / n) * Math.PI * 2; f.quad(Array.isArray(hex) ? hex[k % hex.length] : hex, P(r, y, i), P(r, y, i + 1), P(q, v, i + 1), P(q, v, i), [Math.cos(m) * (v - y || 0.01), r - q, Math.sin(m) * (v - y || 0.01)]); } }
}
const ball = (r, y) => Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 6; return [Math.cos(a) * r, y + Math.sin(a) * r]; });
/** Arch of stone wedges round a window: inner radius r, outer radius R, its centre at height y; `foot` = where its legs stand. */
function wedges(f, e, t, y, r, R, foot, out = 0.09, n = 15) {
  const c = on(e, t), at = (u, v, d) => [c[0] + e.n[1] * u + e.n[0] * d, v, c[1] - e.n[0] * u + e.n[1] * d], P = (a, q, d) => at(Math.cos(a) * q, y + Math.sin(a) * q, d), N = [e.n[0], 0, e.n[1]];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n + 0.003, b = (Math.PI * (i + 1)) / n - 0.003, m = (a + b) / 2, key = i === (n - 1) / 2 ? 0.28 : 0, d = out + (key ? 0.08 : (i % 2) * 0.015), Q = R + key + (i % 2) * 0.05, side = [e.n[1] * Math.cos(m), Math.sin(m), -e.n[0] * Math.cos(m)];
    f.quad(i % 2 ? STONE : STONE2, P(a, r, d), P(b, r, d), P(b, Q, d), P(a, Q, d), N); f.quad(STONE2, P(a, Q, 0), P(b, Q, 0), P(b, Q, d), P(a, Q, d), side); f.quad(STONE2, P(a, r, 0), P(b, r, 0), P(b, r, d), P(a, r, d), side.map((v) => -v));
  }
  for (const s of [-1, 1]) for (let v = foot, k = 0; v < y - 0.05; v += 0.55, k++) f.block(...on(e, t - s * (r + 0.22 + (k % 2) * 0.11)), ...e.n, 0.44 + (k % 2) * 0.22, v, Math.min(y, v + 0.52), out - 0.03, k % 2 ? STONE : STONE2);
}
/** Reading-room window: `n` small round-headed lights under a rail, straight bars above. */
function great(f, e, t, w, sill, n) {
  const r = w / 2, y = SPRING - (w > 4 ? 0.25 : 0), h = y + r - sill, c = on(e, t), at = (u, v, d = -0.25) => [c[0] + e.n[1] * u + e.n[0] * d, v, c[1] - e.n[0] * u + e.n[1] * d], N = [e.n[0], 0, e.n[1]];
  f.window(...c, ...e.n, sill, w, h, { ...SASH, arch: true, depth: 0.34, bars: [n * 2 - 1, 0], thick: 0.022, lit: 0.9 });
  const bar = (u0, u1, v0, v1) => f.quad(WOOD, at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), N), top = (u) => y + Math.sqrt(Math.max(0, r * r - u * u));
  bar(-r, r, y - 0.12, y + 0.08); bar(-r, r, sill, sill + 0.14); bar(-r * 0.86, r * 0.86, y + r * 0.42, y + r * 0.42 + 0.05); bar(-r, r, sill + (y - sill) * 0.42, sill + (y - sill) * 0.42 + 0.05);
  const l = w / n; for (let i = 0; i <= n; i++) { const u = -r + l * i; if (i && i < n) bar(u - 0.075, u + 0.075, sill, top(u) - 0.02); if (i < n) for (let k = 0; k < 8; k++) { const [a, b] = [(Math.PI * k) / 8, (Math.PI * (k + 1)) / 8], q = l / 2 - 0.05, P = (x) => [u + l / 2 + Math.cos(x) * q, y - 0.12 - q + Math.sin(x) * q], [g, h2] = [P(a), P(b)]; f.quad(WOOD, at(g[0], g[1]), at(h2[0], h2[1]), at(h2[0], y - 0.1), at(g[0], y - 0.1), N); } }
  f.block(...c, ...e.n, w + 0.5, sill - 0.2, sill, 0.16, STONE);
  wedges(f, e, t, y, r + 0.03, r + 0.95, sill - 0.05);
}
/** `n` windows in three rows above each other, stone columns between them. */
function group(p, f, e, t, n, pitch = 1.86, w = 1.22) {
  const rows = [[UP + 0.12, 1.45, 0, [1, 1]], [10.6, 1.95, 0.3, [1, 2]], [13.05, 1.5, 0, [1, 1]]], half = ((n - 1) * pitch) / 2;
  for (let i = 0; i < n; i++) { const q = on(e, t - half + i * pitch); for (const [y, h, arch, bars] of rows) f.window(...q, ...e.n, y, w, h, { ...SASH, arch: arch || false, bars }); for (const y of [10.36, 12.72]) f.block(...q, ...e.n, w + 0.06, y, y + 0.18, 0.12, STONE); f.block(...q, ...e.n, w + 0.5, 14.62, 15.02, 0.07, STONE); f.block(...q, ...e.n, 0.34, 14.6, 15.12, 0.12, STONE2); }
  for (let i = 0; i < n - 1; i++) { const q = on(e, t - half + (i + 0.5) * pitch, 0.02); lathe(f, ...q, [[0.27, UP], [0.27, 9.1], [0.2, 9.2], [0.2, 10.3], [0.27, 10.36], [0.27, 10.55], [0.2, 10.65], [0.18, 12.5], [0.28, 12.7], [0.28, 12.95], [0.2, 13.05], [0.18, 14.3], [0.3, 14.55], [0.3, 14.75]], STONE, 8); }
}
const groupHalf = (n) => (n * 1.86) / 2 + 0.12;
/** Thin courses of rock-faced stone: along each a broken ridge that leans in and out; `busy` = openings [from, to] along the wall. */
function rocks(f, e, y0, y1, busy) {
  const N = [e.n[0], 0, e.n[1]], n = Math.round((y1 - y0) / 0.24), h = (y1 - y0) / n; let from = 0;
  for (const [u, v] of [...busy, [e.len, e.len]]) {
    const len = u - from; if (len > 0.1) for (let k = 0; k < n; k++) {
      const y = y0 + k * h, m = Math.max(1, Math.round(len / 0.3)), r = (i, q) => hash01(k * 41.3 + i * 7.9 + q * 23.1 + from * 5.7 + e.len * 3.1), P = (i, v2, d) => { const c = on(e, from + (len * Math.min(m, Math.max(0, i + (i > 0 && i < m ? (r(i, 1) - 0.5) * 0.7 : 0)))) / m, d); return [c[0], v2, c[1]]; };
      const row = Array.from({ length: m + 1 }, (_, i) => { const joint = i === 0 || i === m || r(i, 2) < 0.3; return [P(i, y + 0.012, 0.012), P(i, y + h * (0.3 + r(i, 3) * 0.4), joint ? 0.02 : 0.03 + r(i, 4) * 0.045), P(i, y + h - 0.012, 0.018)]; }); let hex = ROCK;
      for (let i = 0; i < m; i++) { if (r(i, 2) < 0.3) hex = [ROCK, ROCK2, ROCK3][Math.floor(r(i, 5) * 3)]; const [a, b, c] = row[i], [d, g, q] = row[i + 1]; f.fine.quad(hex, a, d, g, b, N); f.fine.quad(hex, b, g, q, c, N); }
    }
    from = Math.max(from, v);
  }
}
/** Whole wall: stone below, brick in bands above. cols: [t, n] groups; arches: [t, half width]; plain: [t, half] other openings below. */
function facade(f, e, drop, { groups = [], arches = [], plain = [], frieze = [], low: deep = [] }) {
  const mid = on(e, e.len / 2); wall(f, e, -drop, SPRING - 0.1, ROUGH); for (let y = SPRING - 0.1, k = 0; y < BELT - 0.01; y += 0.83, k++) wall(f, e, y, Math.min(BELT, y + 0.83), BRICK); wall(f, e, BELT, UP, STONE);
  const cuts = [...groups.map(([t, n]) => [t - groupHalf(n), t + groupHalf(n)])].sort((a, b) => a[0] - b[0]); let s = 0; // brick between the windows, stone behind them
  for (const [a, b] of [...cuts, [e.len, e.len]]) { if (a > s) wall(f, part(e, s, a), UP, FRIEZE, BRICK); if (b > a) wall(f, part(e, a, b), UP, FRIEZE, STONE2); s = b; }
  wall(f, e, FRIEZE, CORNICE, STONE); f.block(...mid, ...e.n, e.len, -drop, 0.85, 0.14, PLINTH); f.block(...mid, ...e.n, e.len, LEDGE, LEDGE + 0.28, 0.13, STONE); f.block(...mid, ...e.n, e.len, BELT, BELT + 0.3, 0.1, STONE); f.block(...mid, ...e.n, e.len, BELT + 0.3, UP, 0.22, STONE);
  const free = (busy, y, h, d) => { let u = 0; for (const [a, b] of [...busy, [e.len, e.len]].sort((g, h2) => g[0] - h2[0])) { if (a - u > 0.15) f.block(...on(e, (u + a) / 2), ...e.n, a - u, y, y + h, d, BAND); u = Math.max(u, b); } };
  const low = (y) => [...arches.map(([t, r]) => { const v = y - SPRING, R = r + 0.98; return v < R ? [t - Math.sqrt(R * R - v * v), t + Math.sqrt(R * R - v * v)] : [t, t]; }), ...plain.map(([t, h]) => [t - h, t + h])];
  for (const y of [4.75, 5.5, 6.25, 7, 7.7]) free(low(y), y, 0.13, 0.045); for (const y of [9.55, 10.4, 11.35, 12.15, 12.75, 13.6, 14.4]) free(cuts, y, 0.12, 0.045); free([], FRIEZE - 0.3, 0.2, 0.08);
  for (const [a, b] of frieze) { f.block(...on(e, (a + b) / 2), ...e.n, b - a, FRIEZE + 0.02, FRIEZE + 0.62, 0.03, TILE); for (let t = a + 0.2; t < b - 0.1; t += 0.36) f.block(...on(e, t), ...e.n, 0.13, FRIEZE + 0.12, FRIEZE + 0.52, 0.05, TILE2); }
  rocks(f, e, 0.86, LEDGE, deep.map((t) => [t - 0.72, t + 0.72]).sort((a, b) => a[0] - b[0])); rocks(f, e, LEDGE + 0.28, 4.75, [...arches.map(([t, q]) => [t - q - 0.65, t + q + 0.65]), ...plain.map(([t, q]) => [t - q, t + q])].sort((a, b) => a[0] - b[0]));
  f.block(...mid, ...e.n, e.len, FRIEZE + 0.66, FRIEZE + 0.8, 0.1, STONE); for (const [t, n] of groups) for (let i = 0; i < n; i++) f.block(...on(e, t + (i - (n - 1) / 2) * 1.86), ...e.n, 0.5, 16.35, 16.6, 0.02, DARK);
}
function cellar(f, e, ground, ts, w = 0.85) { for (const t of ts) if (ground(...on(e, t, 0.6)) < 0.7) { f.window(...on(e, t), ...e.n, 0.92, w, 1.1, { ...SASH, depth: 0.4, bars: [1, 1], lit: 0.4 }); f.block(...on(e, t), ...e.n, w + 0.5, 2.04, 2.3, 0.05, STONE); } }

/** Parapet along a wall from t0 to t1: open stone work, or closed panels. Posts stand at the ends. */
function parapet(p, e, t0, t1, open) {
  const X = Math.abs(e.n[1]) > 0.5, box = (t, w, y0, y1, d, hex = STONE) => { const q = on(e, t, -0.18); p.box(X ? w : d, y1 - y0, X ? d : w, hex, q[0], (y0 + y1) / 2, q[1]); }, len = t1 - t0, m = (t0 + t1) / 2, n = Math.max(1, Math.round(len / 1.9)), s = len / n;
  box(m, len, RAIL, RAIL + 0.3, 0.42); box(m, len, TOP - 0.22, TOP, 0.46, STONE2);
  for (let i = 0; i <= n; i++) box(t0 + s * i, 0.42, RAIL + 0.3, TOP - 0.22, 0.38);
  if (!open) { box(m, len, RAIL + 0.3, TOP - 0.22, 0.24, STONE2); return; }
  box(m, len, RAIL + 0.6, RAIL + 0.7, 0.24); for (let i = 0; i < n; i++) for (const k of [0.33, 0.5, 0.67]) box(t0 + s * (i + k), 0.13, RAIL + 0.3, TOP - 0.22, 0.24);
}
const acorn = (f, x, z) => lathe(f, x, z, [[0.05, 14.7], [0.3, 15], [0.42, 15.3], [0.5, 15.5], [0.5, 16.9], [0.62, 17.1], [0.72, 17.6], [0.72, 17.85], [0.5, 17.95], [0.5, 19.05], [0.62, 19.15], [0.62, 19.3], [0.4, 19.4], [0.48, 19.7], [0.44, 20.1], [0.28, 20.55], [0.04, 20.9]], [STONE, STONE, STONE, STONE, STONE2, STONE2, STONE2, MOSS, MOSS, STONE2, STONE2, MOSS, MOSS], 10);
const knob = (f, x, z) => { lathe(f, x, z, [[0.34, 18.9], [0.34, 19.25], [0.44, 19.3], [0.44, 19.42], [0.14, 19.5]], STONE, 8); lathe(f, x, z, ball(0.32, 19.8), MOSS, 8); };

// Capitals as strokes in a box one unit wide and high.
const arc = (x, y, r, q, a0, a1, n = 6) => Array.from({ length: n }, (_, i) => [i, i + 1].flatMap((k) => { const a = a0 + ((a1 - a0) * k) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * q]; })), PI = Math.PI;
const CAPS = { S: [...arc(0.5, 0.74, 0.42, 0.26, 0.3, PI * 1.5, 7), ...arc(0.5, 0.25, 0.45, 0.25, PI / 2, -PI * 0.85, 7)], T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], A: [[0, 0, 0.5, 1], [1, 0, 0.5, 1], [0.2, 0.35, 0.8, 0.35]], D: [[0, 0, 0, 1], ...arc(0.1, 0.5, 0.85, 0.5, -PI / 2, PI / 2)], B: [[0, 0, 0, 1], ...arc(0.1, 0.75, 0.7, 0.25, -PI / 2, PI / 2), ...arc(0.1, 0.25, 0.85, 0.25, -PI / 2, PI / 2)], I: [[0.5, 0, 0.5, 1]], L: [[0, 0, 0, 1], [0, 0, 1, 0]], O: arc(0.5, 0.5, 0.52, 0.5, 0, PI * 2, 10), E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]], K: [[0, 0, 0, 1], [0, 0.4, 1, 1], [0.3, 0.6, 1, 0]] };
function carve(p, text, x, y, z, h, pitch) { [...text].forEach((l, i) => { const x0 = x + (i - text.length / 2) * pitch, w = l === 'I' ? 0.1 : h * 0.62; for (const [a, b, c, d] of CAPS[l]) p.limb([x0 + a * w, y + b * h, z], [x0 + c * w, y + d * h, z], 0.045, 0.045, JOINT, 4); }); }

function porch(p, f, drop, ground) {
  const E = edges(PORCH), mid = E.find((e) => e.len > 3 && Math.abs((e.a[0] + e.b[0]) / 2 - MIDDLE) < 0.5);
  for (const e of E) { wall(f, e, -drop, LEDGE, ROUGH); wall(f, e, LEDGE, SPRING - 0.1, e === mid ? MARBLE : ROUGH); wall(f, e, SPRING - 0.1, UP, STONE); }
  f.band(PORCH, -drop, 0.85, 0.12, PLINTH); f.band(PORCH, 5.75, 5.95, 0.08, STONE); f.band(PORCH, 7.75, 7.95, 0.12, STONE); f.band(PORCH, 8.25, 8.5, 0.3, STONE); f.band(PORCH, 8.5, UP, 0.42, STONE2);
  for (const e of E) if (e !== mid) { f.block(...on(e, e.len / 2), ...e.n, e.len, LEDGE, LEDGE + 0.28, 0.13, STONE); }
  for (const e of E) for (let t = 0.2; t < e.len; t += 0.36) f.block(...on(e, t), ...e.n, 0.17, 8, 8.25, 0.2, STONE2); // dentils
  lid(f, PORCH, [MIDDLE, 0.6], UP, SETTS); { const g = p.grow(PORCH, 0.12), i = p.grow(PORCH, -0.2), k = g.length, q = (a, b, y0, y1, n) => f.quad(STONE, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], n); // parapet of the terrace
    for (let j = 0; j < k - 1; j++) { const e = E[j]; q(g[j], g[j + 1], UP, 9.75, [e.n[0], 0, e.n[1]]); q(i[j], i[j + 1], UP, 9.75, [-e.n[0], 0, -e.n[1]]); f.quad(STONE, [g[j][0], 9.75, g[j][1]], [g[j + 1][0], 9.75, g[j + 1][1]], [i[j + 1][0], 9.75, i[j + 1][1]], [i[j][0], 9.75, i[j][1]], [0, 1, 0]); if (e.len > 0.8) f.block(...on(e, e.len / 2, 0.12), ...e.n, e.len - 0.35, 8.98, 9.52, 0.05, STONE2); } }
  for (const c of [14.35, 24.1]) { const near = E.filter((e) => e !== mid && e.n[1] > 0.3 && Math.abs((e.a[0] + e.b[0]) / 2 - c) < 1.5); // bowed bays
    for (const e of near) { const q = on(e, e.len / 2); f.window(...q, ...e.n, 6.35, 0.66, 0.95, { ...SASH, bars: [1, 1], fw: 0.06 }); if (e.len > 1.4) { f.window(...q, ...e.n, 2.85, 0.95, 1.7, { ...SASH, arch: true, bars: [1, 2] }); wedges(f, e, e.len / 2, 4.08, 0.5, 0.74, 2.8, 0.05, 9); f.window(...q, ...e.n, 0.95, 0.6, 1.05, { ...SASH, bars: [1, 1] }); } }
    for (const e of near) for (const t of [0.08, e.len - 0.08]) lathe(f, ...on(e, t, 0.03), [[0.14, 6.1], [0.14, 6.3], [0.1, 6.4], [0.1, 7.2], [0.17, 7.4], [0.17, 7.7]], STONE, 6); }
  for (const e of E) if (e !== mid && e.len > 0.6) { const w = e.len > 1.4 && e.n[1] > 0.9; rocks(f, e, 0.86, LEDGE, (w ? [[e.len / 2 - 0.45, e.len / 2 + 0.45]] : [])); rocks(f, e, LEDGE + 0.28, SPRING - 0.1, (w ? [[e.len / 2 - 0.85, e.len / 2 + 0.85]] : [])); }
  // Arcade over the door.
  const M = mid.len / 2, P = (u, v, d) => { const q = on(mid, M + u, d); return [q[0], v, q[1]]; };
  for (let i = 0; i < 4; i++) f.window(...on(mid, M + (i - 1.5) * 1.24), ...mid.n, 6, 0.88, 1.65, { ...SASH, arch: true, bars: [1, 2] }); for (let i = 0; i < 5; i++) { const q = on(mid, M + (i - 2) * 1.24, 0.08); lathe(f, ...q, [[0.2, 5.95], [0.2, 6.5], [0.12, 6.6], [0.12, 7.15], [0.21, 7.35], [0.21, 7.5]], STONE, 7); }
  // Portal: a deep niche in a ring of carved leaves, the double door at its back.
  const r = 1.15, y0 = 0.6, spring = 2.55, N = [mid.n[0], 0, mid.n[1]];
  f.window(...on(mid, M), ...mid.n, y0, r * 2, spring + r - y0, { frame: MARBLE, fw: 0.1, out: 0.12, glass: DOOR, bar: TILE2, bars: [1, 2], arch: true, depth: 1.1, panes: true });
  wedges(f, mid, M, spring, r + 0.1, r + 0.35, y0, 0.16, 11);
  for (let i = 0; i < 16; i++) { const a = (PI * i) / 16, b = (PI * (i + 1)) / 16, q = (x, R, d) => P(-Math.cos(x) * R, spring + Math.sin(x) * R, d); f.quad(CARVED, q(a, 1.52, 0.12), q(b, 1.52, 0.12), q(b, 2.05, 0.12), q(a, 2.05, 0.12), N); f.quad(MARBLE, q(a, 2.05, 0.24), q(b, 2.05, 0.24), q(b, 2.2, 0.24), q(a, 2.2, 0.24), N); f.quad(MARBLE, q(a, 2.05, 0.12), q(b, 2.05, 0.12), q(b, 2.05, 0.24), q(a, 2.05, 0.24), [0, -1, 0]); f.quad(MARBLE, q(a, 2.2, 0), q(b, 2.2, 0), q(b, 2.2, 0.24), q(a, 2.2, 0.24), [0, 1, 0]);
    for (const [R, s, o] of [[1.64, 0.1, 0], [1.88, 0.12, 0.5]]) { const x = (PI * (i + 0.25 + o / 2)) / 16, c = q(x, R, 0.16); p.limb(c, q(x + 0.05, R + 0.1, 0.24), s, s * 0.35, MARBLE, 5); } }
  for (const s of [-1, 1]) { f.block(...on(mid, M + s * 1.85), ...mid.n, 0.75, spring - 0.45, spring, 0.26, MARBLE); f.block(...on(mid, M + s * 1.85), ...mid.n, 0.62, 1.05, spring - 0.45, 0.14, MARBLE); }
  p.limb(P(0, spring + 2.1, 0.2), P(0, spring + 2.9, 0.3), 0.2, 0.08, CARVED, 6);
  // Steps with a handrail, and the two lamp stands with globes.
  const g = Math.min(ground(MIDDLE, 4), 0); for (let i = 0; i < 4; i++) { const w = 3.6 + i * 0.5, z1 = 2.2 + 0.36 * (i + 1), top = 0.6 - i * 0.16; p.box(w, top - g + 0.4, z1 - 1.95, SETTS, MIDDLE, (top + g - 0.4) / 2, (z1 + 1.95) / 2); }
  { const x = MIDDLE - 1.5; p.limb([x, 1.45, 2.3], [x, 0.98, 3.7], 0.03, 0.03, IRON, 6); for (const [z, a, b] of [[2.4, 0.5, 1.42], [3.6, 0, 1]]) p.limb([x, a, z], [x, b, z], 0.025, 0.025, IRON, 6); }
  for (const [x, z] of LAMPS) { const h = ground(x, z); p.box(0.85, 1.15, 0.85, STONE2, x, h + 0.45, z); p.box(0.98, 0.14, 0.98, STONE, x, h + 1.06, z); lathe(f, x, z, [[0.3, h + 1.12], [0.3, h + 1.4], [0.14, h + 1.7], [0.1, h + 2.8], [0.16, h + 2.9], [0.07, h + 3.05], [0.06, h + 3.7]], LEAD, 8);
    lathe(f, x, z, ball(0.23, h + 3.95), GLOBE, 10); for (let k = 0; k < 4; k++) { const a = PI / 4 + (k * PI) / 2, X = x + Math.cos(a) * 0.62, Z = z + Math.sin(a) * 0.62; p.limb([x, h + 2.9, z], [X, h + 3.1, Z], 0.035, 0.03, LEAD, 5); lathe(f, X, Z, ball(0.2, h + 3.32), GLOBE, 9); } }
}

/** Clipped hedge with leaves on its skin. */
function hedge(p, f, ground, x0, x1, z0, z1) {
  const n = Math.round((x1 - x0) / 2.2), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w, g = ground(a + w / 2, (z0 + z1) / 2); p.box(w + 0.02, 1.35, z1 - z0, HEDGE[2], a + w / 2, g + 0.3, (z0 + z1) / 2);
    for (let k = 0; k < 170; k++) { const r = (s) => hash01(i * 31.7 + k * 5.3 + s * 17.9 + x0), top = r(1) < 0.4, x = a + r(2) * w, y = top ? g + 0.98 : g + r(3) * 0.98, z = top ? z0 + r(4) * (z1 - z0) : z1 + 0.01, s = 0.09 + r(5) * 0.07, t = r(6) * 6.28, c = Math.cos(t) * s, d = Math.sin(t) * s; if (top) f.fine.tri(HEDGE[k % 2], [x - c, y, z - d], [x + c, y + 0.03, z + d], [x - d, y + 0.08, z + c], [0, 1, 0]); else f.fine.tri(HEDGE[k % 2], [x - c, y - d, z], [x + c, y + d, z + 0.03], [x - d, y + c, z + 0.07], [0, 0.3, 1]); } }
}

function library(p, f, drop, ground) {
  const [S, E, NE, step, NO, , NW, W] = edges(MAIN), at = (e, v) => { const k = Math.abs(e.n[1]) > 0.5 ? 0 : 1; return ((v - e.a[k]) / (e.b[k] - e.a[k])) * e.len; }, span = (e, a, b) => [at(e, a), at(e, b)].sort((u, v) => u - v), list = (e, l) => l.map(([v, ...r]) => [at(e, v), ...r]);
  // Vasagatan.
  const SG = [[3.6, 3], [9.4, 2], [14.2, 2], [MIDDLE, 3], [24.25, 2], [29.05, 2], [34.85, 3], [40.5, 2], [45.4, 2]], SA = [[3.7, 1.65], [9.45, 1.65], [29.05, 1.65], [34.85, 1.65], [40.55, 1.65]], SP = [[45.4, 0.8], [48.8, 0.8]], xs = (e, l) => l.map((v) => at(e, v)), SC = xs(S, [2, 5.2, 8.2, 11, 28, 31, 34, 37, 40.5, 43.5]);
  facade(f, S, drop, { groups: list(S, SG), arches: list(S, SA), plain: [...list(S, SP), [at(S, MIDDLE), 7.2]], low: SC, frieze: [span(S, 0.7, 12.4), span(S, 26.4, OLD)] }); for (const [x, n] of SG) group(p, f, S, at(S, x), n); for (const [x, r] of SA) great(f, S, at(S, x), r * 2, 2.8, 3);
  const pairs = (e, v) => { for (const [y, h, k] of [[2.8, 1.95, 1], [5.9, 1.25, 0]]) { f.window(...on(e, at(e, v)), ...e.n, y, 1.2, h, { ...SASH, bars: [1, 2 - (k ? 0 : 1)] }); f.block(...on(e, at(e, v)), ...e.n, 1.55, y + h + 0.06, y + h + 0.34, 0.07, STONE); f.block(...on(e, at(e, v)), ...e.n, 1.5, y - 0.2, y - 0.02, 0.12, STONE); } };
  for (const [x] of SP) pairs(S, x); cellar(f, S, ground, SC); carve(p, 'STADSBIBLIOTEK', MIDDLE + 0.2, FRIEZE + 0.05, 0.05, 0.5, 0.88);
  porch(p, f, drop, ground);
  // Haga Kyrkogata: the east end of 1926, with a door under a round window.
  facade(f, E, drop, { groups: list(E, [[-4, 2], [-8.8, 1], [-13.5, 2]]), plain: list(E, [[-4, 0.8], [-8.8, 0.8], [-13.5, 0.8]]), low: [at(E, -8.8)] }); for (const [z, n] of [[-4, 2], [-8.8, 1], [-13.5, 2]]) group(p, f, E, at(E, z), n); pairs(E, -4); pairs(E, -13.5);
  { const t = at(E, -8.8), q = on(E, t), g = ground(...on(E, t, 0.6)); f.window(...q, ...E.n, 5.9, 1.2, 1.25, { ...SASH, bars: [1, 1] }); f.window(...q, ...E.n, 3.55, 1, 1, { ...SASH, arch: 0.5, bars: [2, 2] }); f.window(...q, ...E.n, g + 0.05, 1.25, 2.25, { frame: STONE, fw: 0.18, out: 0.18, glass: DOOR, bar: TILE2, bars: [1, 2], depth: 0.35 }); f.block(...q, ...E.n, 2, g + 2.5, g + 2.72, 0.35, STONE); }
  // North: the part of 1900 stands forward, with three great windows and an iron balcony over them.
  const NC = [34, 36.5, 39, 41.5, 44, 46.5]; facade(f, NE, drop, { groups: list(NE, [[34.9, 2], [40.2, 2], [45, 2]]), arches: list(NE, [[34.95, 1.55], [40.2, 1.55], [45, 1.55]]), low: xs(NE, NC) }); for (const x of [34.9, 40.2, 45]) { group(p, f, NE, at(NE, x), 2); great(f, NE, at(NE, x === 34.9 ? 34.95 : x), 3.1, 2.8, 3); } cellar(f, NE, ground, xs(NE, NC), 0.6);
  const B = [12.5, 19.4, 26.3], BC = [10, 12.5, 15.5, 18.2, 21.5, 24.5, 28, 30.9]; facade(f, NO, drop, { groups: list(NO, [[7.9, 1], [12.5, 3], [19.4, 3], [26.3, 3], [30.9, 1]]), arches: list(NO, B.map((x) => [x, 2.3])), plain: list(NO, [[7.9, 0.75], [30.9, 0.75]]), low: xs(NO, BC), frieze: [span(NO, 9, 29.8)] });
  for (const x of B) { group(p, f, NO, at(NO, x), 3); great(f, NO, at(NO, x), 4.6, 2.8, 6); } for (const x of [7.9, 30.9]) { group(p, f, NO, at(NO, x), 1); pairs(NO, x); } cellar(f, NO, ground, xs(NO, BC), 0.6);
  { const z = N1 - 1.05, x0 = 9.1, x1 = 29.7, y = 8.55; p.box(x1 - x0, 0.1, 1.05, IRON, (x0 + x1) / 2, y, N1 - 0.52); const run = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.16); for (const h of [0.12, 0.78, 1.02]) p.limb([a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.022, 0.022, IRON, 4); for (let i = 0; i <= n; i++) { const u = i / n, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], k = i % 8 === 0; p.limb([q[0], y, q[1]], [q[0], y + (k ? 1.15 : 0.78), q[1]], k ? 0.03 : 0.012, k ? 0.03 : 0.012, IRON, k ? 5 : 3); if (i % 2) p.limb([q[0], y + 0.8, q[1]], [q[0] + 0.05, y + 1, q[1]], 0.05, 0.02, IRON, 4); } }; run([x0, z], [x1, z]); run([x0, N1], [x0, z]); run([x1, N1], [x1, z]);
    for (const x of [9.3, 15.95, 22.85, 29.5]) { p.limb([x, y - 1.35, N1 - 0.06], [x, y - 0.05, N1 - 0.95], 0.05, 0.05, IRON, 5); p.limb([x, y - 1.6, N1 - 0.08], [x, y, N1 - 0.08], 0.05, 0.05, IRON, 5); } }
  const side = edges(MAIN)[5]; for (const e of [step, side]) facade(f, e, drop, {});
  facade(f, NW, drop, { groups: [[NW.len / 2, 2]], plain: [[NW.len / 2, 0.8]] }); group(p, f, NW, NW.len / 2, 2); pairs(NW, 3.25);
  // West: one great window, stone roses in the brick.
  const wm = W.len / 2, WC = [wm - 5, wm - 0.85, wm + 0.85, wm + 5]; facade(f, W, drop, { groups: [[wm, 2]], arches: [[wm, 1.65]], low: WC, frieze: [[0.7, W.len - 0.7]] }); group(p, f, W, wm, 2); great(f, W, wm, 3.3, 2.8, 3); cellar(f, W, ground, WC);
  for (const s of [-1, 1]) { const c = on(W, wm + s * 5.1), P = (u, v, d) => [c[0] + W.n[1] * u + W.n[0] * d, 12.2 + v, c[1] - W.n[0] * u + W.n[1] * d], rh = (r, d, h) => f.quad(h, P(-r, 0, d), P(0, -r, d), P(r, 0, d), P(0, r, d), [W.n[0], 0, W.n[1]]); for (let k = -2; k < 3; k++) f.block(...c, ...W.n, (3 - Math.abs(k)) * 0.95, 12 + k * 0.42, 12.42 + k * 0.42, 0.06, STONE2); rh(1.15, 0.08, STONE); rh(0.95, 0.09, JOINT); for (let i = 0; i < 9; i++) { const a = i * 0.785, r = i < 8 ? 0.42 : 0; p.limb(P(Math.cos(a) * r, Math.sin(a) * r, 0.08), P(Math.cos(a) * r, Math.sin(a) * r, 0.2), 0.2, 0.1, STONE, 6); } }

  // Cornice, flat roof, balustrade: open on the old part, closed on the new.
  f.band(MAIN, CORNICE - 0.15, CORNICE + 0.12, 0.16, STONE); f.band(MAIN, CORNICE + 0.12, CORNICE + 0.42, 0.36, STONE2); f.band(MAIN, CORNICE + 0.42, RAIL - 0.08, 0.62, STONE); f.band(MAIN, RAIL - 0.08, RAIL + 0.06, 0.7, LEAD); lid(f, [[0, 0], [L, 0], [L, D], [0, D]], [L / 2, D / 2], RAIL + 0.05, ROOF); lid(f, [[X0, D], [X1, D], [X1, N1], [X0, N1]], [19, -19.8], RAIL + 0.05, ROOF);
  const rail = (e, a, b, open) => parapet(p, e, ...span(e, a, b), open); for (const [a, b] of [[0.6, 6.9], [7.7, 12.6], [13.4, 25], [25.8, 30.8], [31.6, OLD - 0.4]]) rail(S, a, b, true); rail(S, OLD + 0.4, L - 0.6, false); rail(E, -0.6, D + 0.6, false); rail(NE, X1, L - 0.6, false); for (const [a, b] of [[X0 + 0.6, 8.9], [9.7, 15.5], [16.3, 22.5], [23.3, 29.1], [29.9, X1 - 0.6]]) rail(NO, a, b, true); rail(NW, 0.6, X0, false); rail(W, -0.6, D + 0.6, true); parapet(p, step, 0.2, step.len, false); parapet(p, side, 0.2, side.len, false);
  for (const [x, z] of [[0, 0], [L, 0], [L, D], [0, D], [X0, N1], [X1, N1]]) acorn(f, x, z); for (const [x, z] of [[7.3, -0.18], [13, -0.18], [25.4, -0.18], [31.2, -0.18], [OLD, -0.18], [9.3, N1 + 0.18], [15.9, N1 + 0.18], [22.9, N1 + 0.18], [29.5, N1 + 0.18]]) knob(f, x, z);
  for (const [x, z, w, h, d, hex] of ON_ROOF) p.box(w, h, d, hex, x, RAIL + 0.05 + h / 2, z);
  for (const [e, x] of [[S, 12.2], [S, 26.45], [NO, 15.95], [NO, 22.85], [W, -0.9], [W, D + 0.9]]) { const t = at(e, x); f.drain(e, t, e === S ? UP + 0.1 : 0, CORNICE - 0.3, { out: 0.14, hex: PIPE }); f.block(...on(e, t), ...e.n, 0.42, CORNICE - 0.75, CORNICE + 0.1, 0.5, COPPER); }
  for (const h of HEDGES) hedge(p, f, ground, ...h);
}
// What stands on the roof: [x, z, width, height, depth, colour]. A stack, vents, a hatch, the housings and pipes of the plant.
const PALE = paint('#c3c8c4', 0), ON_ROOF = [[7.3, -11.7, 1.4, 3, 1.4, PALE], [9.3, -9.5, 1.3, 1.3, 1, LEAD], [7.3, -7.8, 1.1, 0.8, 1, PALE], [18.3, -16, 1.5, 1.5, 1.4, LEAD], [18.3, -12.4, 1.5, 1.3, 1.5, LEAD],
  [32, -13.4, 1.7, 1.8, 2.4, PALE], [34, -13.4, 1.5, 1.8, 2.4, PALE], [36, -13.2, 1.6, 2.2, 3, LEAD], [38, -12.8, 1.5, 2.2, 2.8, PALE], [34, -9, 2.8, 1.2, 1.6, PALE], [30.7, -8.8, 1.3, 1.6, 1.4, LEAD],
  ...[32.9, 33.4, 33.9, 34.4].map((x) => [x, -4.8, 0.3, 0.35, 6.4, LEAD]), [41, -12, 4, 0.2, 5.6, LEAD], [44.2, -12, 1.4, 2.4, 1.3, PALE]];
const LAMPS = [[14.35, 4.1], [24.1, 4.1]], HEDGES = [[0.4, 11, 1.4, 2.4], [27.6, 50.6, 1.4, 2.4]], box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export default [{ name: 'Old city library', at: [-293, 1031], origin: [-318.9, 1039.4], heading: -3.7, door: [MIDDLE, 4], build: library, fine: true, solids: [box(MIDDLE - 2.5, MIDDLE + 2.5, 2, 3.7), ...LAMPS.map(([x, z]) => box(x - 0.45, x + 0.45, z - 0.45, z + 0.45)), ...HEDGES.map(([a, b, c, d]) => box(a, b, c, d))] }];
