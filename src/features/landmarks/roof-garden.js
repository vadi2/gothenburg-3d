// Roofs that are used: sedum and grass in patches, on gravel. As on the offices by Hisingsbron.
import { paint } from '../../core/landmark-kit.js';
import { hash01, pointInRing } from '../../core/geo.js';

const flat = (hex) => paint(hex, 0), rough = (hex) => paint(hex, 'step'), UP = [0, 1, 0];
export const GRAVEL = rough('#8f8a80');
// Sixteen shades from green over dry yellow to the red of sedum in the sun, close enough that no patch has an edge
export const SEDUM = Array.from({ length: 16 }, (_, i) => {
  const at = (i / 15) * 3, k = Math.min(2, Math.floor(at)), t = at - k, [a, b] = [[88, 95, 68], [106, 106, 78], [118, 110, 86], [112, 93, 80]].slice(k, k + 2);
  return rough('#' + a.map((v, c) => Math.round(v + (b[c] - v) * t).toString(16).padStart(2, '0')).join(''));
});
export const RIM = flat('#8b7a64'), TREE = ['#4f6335', '#62773f', '#718448'].map(flat);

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
