// Roofs that are used: sedum and grass in patches with a strip of gravel along the edge, and a terrace of pale planks with trees in boxes,
// tables, a pergola of dark steel and a hut. As on the offices by Hisingsbron.
import { paint } from '../../core/landmark-kit.js';
import { hash01, pointInRing } from '../../core/geo.js';
import { body, leaves } from './planters.js';

const flat = (hex) => paint(hex, 0), rough = (hex) => paint(hex, 'step'), UP = [0, 1, 0];
export const GRAVEL = rough('#8f8a80');
// Sixteen shades from green over dry yellow to the red of sedum in the sun, close enough that no patch has an edge
export const SEDUM = Array.from({ length: 16 }, (_, i) => {
  const at = (i / 15) * 3, k = Math.min(2, Math.floor(at)), t = at - k, [a, b] = [[88, 95, 68], [106, 106, 78], [118, 110, 86], [112, 93, 80]].slice(k, k + 2);
  return rough('#' + a.map((v, c) => Math.round(v + (b[c] - v) * t).toString(16).padStart(2, '0')).join(''));
});
const PLANKS = paint('#b5a48d', 'wood'), IRON = flat('#33373a'), PINK = flat('#c46f86'), TOP = flat('#d9d6cd'), CLADDING = paint('#5f5143', 'wood'), DARK = paint('#1f2a30', 'paneRoom');
export const RIM = flat('#8b7a64'), TREE = ['#4f6335', '#62773f', '#718448'].map(flat);
const BARK = flat('#5d5145');

/** Smooth random hills, 0 to 1, `size` metres apart. */
export function hills(x, z, size, seed) {
  const u = x / size, v = z / size, i = Math.floor(u), k = Math.floor(v), s = (t) => t * t * (3 - 2 * t), at = (a, b) => hash01(seed + a * 57.3 + b * 131.9), p = s(u - i), q = s(v - k);
  return (at(i, k) * (1 - p) + at(i + 1, k) * p) * (1 - q) + (at(i, k + 1) * (1 - p) + at(i + 1, k + 1) * p) * q;
}

/** Plants over the box x0..x1, z0..z1 of a flat roof at `floor`, but for the rings in `free`. */
export function sedum(f, [x0, x1, z0, z1], floor, { free = [], seed = 1, cell = 1.15 } = {}) {
  const n = Math.max(1, Math.round((x1 - x0) / cell)), m = Math.max(1, Math.round((z1 - z0) / cell));
  const P = (i, k) => {
    const rim = !i || !k || i === n || k === m, j = (a) => (rim ? 0 : (hash01(seed + i * 7.1 + k * 13.7 + a) - 0.5) * 0.8);
    return [x0 + ((x1 - x0) * (i + j(1))) / n, floor + (rim ? 0.03 : 0.07 + 0.14 * hash01(seed + i * 3.3 + k * 5.9)), z0 + ((z1 - z0) * (k + j(2))) / m];
  };
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n, z = z0 + ((z1 - z0) * (k + 0.5)) / m;
    if (free.some((r) => pointInRing(x, z, r))) continue;
    const h = 0.5 * hills(x, z, 8, seed) + 0.25 * hills(x, z, 2.6, seed + 3) + 0.25 * hash01(seed + i * 11.3 + k * 17.9);
    f.quad(SEDUM[Math.min(15, Math.floor(Math.max(0, h * 1.5 - 0.25) * 16))], P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1), UP);
  }
}

/** Box without an underside, among the details that only show from near. */
function crate(f, hex, x, y, z, w, h, d) {
  const [a, b, c, e, t] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + h];
  f.quad(hex, [a, t, c], [b, t, c], [b, t, e], [a, t, e], UP);
  for (const [s, v] of [[-1, c], [1, e]]) f.quad(hex, [a, y, v], [b, y, v], [b, t, v], [a, t, v], [0, 0, s]);
  for (const [s, u] of [[-1, a], [1, b]]) f.quad(hex, [u, y, c], [u, y, e], [u, t, e], [u, t, c], [s, 0, 0]);
}

/** A terrace over the box x0..x1, z0..z1: hut at the far end (+x), pergola at the near one, tables between them, trees along the inner side (-z). */
export function terrace(p, f, [x0, x1, z0, z1], floor, seed = 1) {
  const y = floor + 0.16, near = f.fine ?? f;
  crate(f, RIM, (x0 + x1) / 2, floor, (z0 + z1) / 2, x1 - x0, 0.14, z1 - z0);
  f.quad(PLANKS, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP);
  const hut = [x1 - 8, x1 - 0.5, z0 + 0.4, z0 + 5.6], tall = 3.1;
  crate(f, CLADDING, (hut[0] + hut[1]) / 2, y, (hut[2] + hut[3]) / 2, hut[1] - hut[0], tall, hut[3] - hut[2]);
  f.quad(DARK, [hut[0] + 0.8, y, hut[3] + 0.03], [hut[1] - 0.8, y, hut[3] + 0.03], [hut[1] - 0.8, y + 2.5, hut[3] + 0.03], [hut[0] + 0.8, y + 2.5, hut[3] + 0.03], [0, 0, 1]);
  sedum(f, [hut[0] + 0.2, hut[1] - 0.2, hut[2] + 0.2, hut[3] - 0.2], y + tall, { seed: seed + 9, cell: 0.9 });
  const g = [x0 + 1.5, x0 + 13.5, z0 + 1.2, z0 + 6.2], h = y + 2.8;
  for (let i = 0; i <= 3; i++) for (const z of [g[2], g[3]]) p.box(0.12, 2.8, 0.12, IRON, g[0] + ((g[1] - g[0]) * i) / 3, y + 1.4, z);
  for (const z of [g[2], g[3]]) p.box(g[1] - g[0] + 0.3, 0.2, 0.1, IRON, (g[0] + g[1]) / 2, h, z);
  for (let i = 0; i <= 12; i++) crate(near, IRON, g[0] + ((g[1] - g[0]) * i) / 12, h + 0.1, (g[2] + g[3]) / 2, 0.07, 0.16, g[3] - g[2] + 0.6);
  for (let i = 0, n = Math.floor((x1 - x0 - 3) / 3.4); i < n; i++) for (const [k, z] of [[0, z1 - 1.9], [1, z0 + 4.2]]) { // a table and four chairs each
    const x = x0 + 2.6 + i * 3.4 + k * 0.6, h1 = hash01(seed + i * 9.7 + k * 31), turn = h1 * 0.5;
    if (k && x > hut[0] - 2 || h1 < 0.14) continue;
    crate(near, TOP, x, y + 0.7, z, 0.8, 0.04, 0.8); crate(near, IRON, x, y, z, 0.08, 0.7, 0.08);
    for (let q = 0; q < 4; q++) {
      const a = turn + (q * Math.PI) / 2, r = 0.72 + 0.2 * hash01(seed + i + q * 3.1), c = Math.cos(a), s = Math.sin(a), hex = PINK;
      crate(near, hex, x + c * r, y + 0.42, z + s * r, 0.42, 0.05, 0.42); crate(near, IRON, x + c * r, y, z + s * r, 0.3, 0.42, 0.04);
      crate(near, hex, x + c * (r + 0.2), y + 0.47, z + s * (r + 0.2), 0.06 + 0.36 * Math.abs(s), 0.36, 0.06 + 0.36 * Math.abs(c));
    }
  }
  for (let x = g[1] + 2.5, i = 0; x < hut[0] - 1.5; x += 4.1, i++) { // small trees in boxes
    const z = z0 + 1.2, size = 1.1 + 0.4 * hash01(seed + i * 3.7), o = [x, y + 1.7, z], round = (h) => size * Math.sqrt(Math.max(0, 1 - (h * 2 - 1) ** 2));
    crate(f, CLADDING, x, y, z, 1.5, 0.75, 1.5); p.box(0.1, 1.5, 0.1, BARK, x, y + 1.3, z);
    body(f, o, size * 2, round, [0.02, 0.3, 0.7, 0.98], TREE[0]); leaves(f, 420, o, size * 2, round, 0.3, TREE, seed + i * 41);
  }
}
