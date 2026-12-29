// Planters of rusty steel with what grows in them, as in front of the offices along Gullbergs Strandgata.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges } from './facade.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
export const CORTEN = paint('#a9713f', 'step'), RUST = flat('#86512b');
const SOIL = flat('#3d342b'), GRAVEL = flat('#8a857a'), GREENS = ['#5f7040', '#77824b', '#8b8a5c', '#4f6339'].map(flat);
const SHRUBS = [['#4c5f34', '#64763f'], ['#5b4233', '#7a5440'], ['#6d7a3e', '#8a9150'], ['#3f5233', '#55693e']].map((l) => l.map(flat)), THUJA = ['#35482b', '#465b34', '#2c3d26'].map(flat);

/** Tuft of grass. `r(k)`: random numbers of its own. */
function tuft(f, i, [x, y, z], r, hex) {
  const tall = 0.25 + r(3) * 0.45;
  for (let k = 0; k < 7; k++) {
    const q = k * 0.9 + r(4) * 6, l = 0.12 + 0.28 * hash01(i * 5 + k), c = Math.cos(q), d = Math.sin(q);
    f.fine.tri(hex, [x - d * 0.035, y, z + c * 0.035], [x + d * 0.035, y, z - c * 0.035], [x + c * l, y + tall * (0.7 + 0.4 * hash01(i + k * 3)), z + d * l], [c * 0.4, 1, d * 0.4]);
  }
}

/** Leaves on the skin of a round body: radius `at(h)` at the height h (0 to 1) of `tall` metres. */
export function leaves(f, n, [x, y, z], tall, at, size, hexes, seed) {
  for (let i = 0; i < n; i++) {
    const h = hash01(seed + i * 3.1), q = hash01(seed + i * 7.7) * 6.283, r = at(h) * (0.75 + 0.35 * hash01(seed + i * 1.9)), c = Math.cos(q), s = Math.sin(q), t = hash01(seed + i * 5.3) * 6.283, w = size * (0.6 + 0.8 * hash01(seed + i * 2.3));
    const o = [x + c * r, y + h * tall, z + s * r], e = [-s * Math.cos(t), Math.sin(t), c * Math.cos(t)], u = [-c * 0.35, 1, -s * 0.35], p = (a, b) => o.map((v, k) => v + e[k] * a * w + (u[k] * Math.cos(t) - (k === 1 ? 0 : e[k])) * b * w);
    f.fine.tri(hexes[i % hexes.length], p(-0.5, 0), p(0.5, 0), p(0, 1), [c, 0.5, s]);
  }
}

/** The dark inside of a round plant, so that one does not see through it. */
export function body(f, [x, y, z], tall, at, rows, hex) {
  const ring = (h) => Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * 1.0472) * at(h) * 0.85, y + h * tall * 0.95, z + Math.sin(k * 1.0472) * at(h) * 0.85]);
  for (let i = 0; i + 1 < rows.length; i++) { const a = ring(rows[i]), b = ring(rows[i + 1]); for (let k = 0; k < 6; k++) { const j = (k + 1) % 6, m = (k + 0.5) * 1.0472; f.fine.quad(hex, a[k], a[j], b[j], b[k], [Math.cos(m), 0.6, Math.sin(m)]); } }
}

/** One round garden shrub, `w` its radius, `kind` 0 to 3 its colour. */
export function shrub(f, o, tall, w, kind, seed) {
  const at = (h) => w * Math.sqrt(Math.max(0, 1 - (h * 1.25 - 0.25) ** 2));
  body(f, o, tall, at, [0, 0.35, 0.7, 0.97], SHRUBS[kind][0]); leaves(f, Math.round(260 * w * (w + tall)), o, tall, at, 0.12, SHRUBS[kind], seed);
}

/** Narrow conifer, `w` its radius, `size` that of its sprays. */
export function conifer(f, o, tall, w, size, seed) {
  const at = (h) => w * Math.min(1, (h + 0.08) * 6) * (1 - h) ** 0.7;
  body(f, o, tall, at, [0, 0.15, 0.6, 1], THUJA[2]); leaves(f, 420, o, tall, at, size, THUJA, seed);
}

/** Planter over `ring` [a, b, c, d] = left and right at the back, right and left in front; h0 and h1 = its height at the left and right end.
 *  grow: 'grass', or 'shrubs' in gravel with a narrow conifer at the ends listed in `trees` (0 to 1 along the planter). */
export function planter(p, f, ring, h0, h1, { grow = 'grass', trees = [], seed = 1 } = {}) {
  const [A, B, C, D] = ring, g = Math.min(...ring.map(([x, z]) => p.ground(x, z))), len = Math.hypot(B[0] - A[0], B[1] - A[1]), wide = Math.hypot(D[0] - A[0], D[1] - A[1]);
  const P = (s, t, up = 0) => { const q = (k) => A[k] + (B[k] - A[k]) * s + (D[k] - A[k]) * t; return [q(0), g + h0 + (h1 - h0) * s + up, q(1)]; }, grass = grow === 'grass';
  const high = (v) => g + (v === A || v === D ? h0 : h1), rim = 0.08, i0 = rim / len, j0 = rim / wide;
  for (const { a, b, n } of edges(ring)) f.quad(CORTEN, [a[0], g - 0.6, a[1]], [b[0], g - 0.6, b[1]], [b[0], high(b), b[1]], [a[0], high(a), a[1]], [n[0], 0, n[1]]);
  f.quad(RUST, P(0, 0), P(1, 0), P(1, 1), P(0, 1), UP); f.quad(grass ? SOIL : GRAVEL, P(i0, j0, 0.01), P(1 - i0, j0, 0.01), P(1 - i0, 1 - j0, 0.01), P(i0, 1 - j0, 0.01), UP);
  const spot = (r) => P((0.25 + r(1) * (len - 0.5)) / len, (0.25 + r(2) * (wide - 0.5)) / wide);
  for (let i = 0, n = Math.round(len * wide * (grass ? 5 : 1.5)); i < n; i++) {
    const r = (k) => hash01(i * 13.7 + k * 91.3 + seed), o = spot(r);
    if (grass) { tuft(f, i, o, r, GREENS[Math.floor(hash01(Math.floor(o[0]) * 7 + Math.floor(o[2] * 1.5) * 3) * 4)]); continue; }
    const tall = 0.22 + r(3) * 0.33, w = 0.24 + r(4) * 0.2, hexes = SHRUBS[Math.floor(r(5) * 4)], at = (h) => w * Math.sqrt(Math.max(0, 1 - h * h));
    body(f, o, tall, at, [0, 0.55, 0.97], hexes[0]); leaves(f, 110, o, tall, at, 0.075, hexes, seed + i * 17);
  }
  trees.forEach((s, i) => {
    const o = P(s, 0.5), tall = 1.7 + 0.5 * hash01(seed + i);
    conifer(f, o, tall, 0.27, 0.11, seed + i * 31);
  });
  return g;
}
