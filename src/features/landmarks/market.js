// What stands on a market square: stalls under a cloth roof with fruit, vegetables and flowers, square parasols, and dark tubs with conifers.
// Everything lies along x, with the side for the customers towards +z; the ground is taken where each thing stands.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { rod } from './on-wall.js';
import { body, leaves, shrub } from './planters.js';

const TURN = Math.PI / 3, flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const STEEL = flat('#8f9493'), POLE = flat('#d3d0c6'), CLOTH = flat('#ece8dd'), UNDER = flat('#d8d1c0'), SKIRT = flat('#4b5a45'), CRATE = paint('#b18d62', 'wood'), CRATE_IN = flat('#5e4a34'), PLATE = flat('#74777a'), TUB = flat('#2f4438'), SOIL = flat('#3d342b'), BULB = paint('#e9d9b4', 'paneLit');
const GOODS = [['#b5432e', '#c25a3a', '#9d3527'], ['#cf8a35', '#d99a45', '#bf7728'], ['#7d9446', '#8fa552', '#6c833b'], ['#d2b552', '#dcc264', '#c0a344'], ['#6e3b4c', '#7d4a58', '#5c3040'], ['#c8b79a', '#b9a688', '#d3c5aa']].map((l) => l.map(flat));
const BLOOMS = [['#c94f6d', '#dd8199', '#b23a5b'], ['#e0c24c', '#e9d272', '#cfae38'], ['#8d6aa8', '#a486bb', '#775493'], ['#e6e2d8', '#d9d3c4', '#f0ede6']].map((l) => l.map(flat)), GREEN = ['#4d6a34', '#5f7b3f', '#3e5a2c'].map(flat);

/** Cloth over a rectangle that rises from its rim to a ridge (or, with `ridge` 0, to a point), seen from above and from below. */
function canopy(f, x, z, [w, d], rim, rise, ridge, hem, hex, under) {
  const c = [[-w, -d], [w, -d], [w, d], [-w, d]], S = [[1, 0], [0.5, 0.42], [0, 1]]; // sags a little between rim and top
  const at = ([a, b], [k, h], o = 0) => [x + a * k + Math.sign(a) * ridge * (1 - k), rim + rise * h + o, z + b * k];
  for (let i = 0; i < 4; i++) {
    const p = c[i], q = c[(i + 1) % 4], n = [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], l = Math.hypot(n[0], n[2]) || 1, out = [n[0] / l, 0, n[2] / l];
    for (let j = 0; j < 2; j++) {
      f.quad(hex, at(p, S[j]), at(q, S[j]), at(q, S[j + 1]), at(p, S[j + 1]), [out[0] * 0.5, 1, out[2] * 0.5]);
      f.quad(under, at(p, S[j], -0.02), at(q, S[j], -0.02), at(q, S[j + 1], -0.02), at(p, S[j + 1], -0.02), [-out[0] * 0.5, -1, -out[2] * 0.5]);
    }
    f.quad(hex, at(p, S[0], -hem), at(q, S[0], -hem), at(q, S[0]), at(p, S[0]), out);
    f.quad(under, at(p, [0.99, 0], -hem), at(q, [0.99, 0], -hem), at(q, [0.99, 0]), at(p, [0.99, 0]), out.map((v) => -v));
  }
}

/** Heap of small round goods on a crate whose floor leans towards the customer. P(u, v) = a point on it, u and v from 0 to 1. */
function heap(f, P, nu, nv, r, hexes, seed) {
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const h = hash01(seed + i * 3.7 + j * 11.3), o = P((i + 0.5 + (j % 2 ? 0.2 : -0.2)) / nu, (j + 0.5) / nv), lift = h * 0.45, top = [o[0], o[1] + r * (1.42 + lift), o[2]], a0 = h * 3;
    const q = (k, y, s) => [o[0] + Math.cos(a0 + k * TURN) * r * s, o[1] + r * (y + lift), o[2] + Math.sin(a0 + k * TURN) * r * s];
    for (let k = 0; k < 6; k++) { const m = a0 + (k + 0.5) * TURN, n = [Math.cos(m), 0.55, Math.sin(m)], hex = hexes[(i + j * 2) % 3]; f.fine.quad(hex, q(k, 0.35, 1.05), q(k + 1, 0.35, 1.05), q(k + 1, 1.12, 0.76), q(k, 1.12, 0.76), n); f.fine.tri(hex, q(k, 1.12, 0.76), q(k + 1, 1.12, 0.76), top, [n[0] * 0.3, 1, n[2] * 0.3]); }
  }
}

/** Cut flowers in a bucket: stems and leaves that spread from o, and a dome of round blooms on top. */
function bunch(f, o, tall, hexes, seed) {
  body(f, o, tall, (h) => 0.09 + 0.09 * h, [0, 0.6, 1], GREEN[2]); leaves(f, 34, o, tall, (h) => 0.12 + 0.08 * h, 0.1, GREEN, seed);
  for (let i = 0; i < 17; i++) { // sunflower order over the dome
    const e = Math.sqrt((i + 0.5) / 17), t = i * 2.4 + seed, n = [Math.cos(t) * e * 0.95, 1.05 - e * 0.75, Math.sin(t) * e * 0.95], l = Math.hypot(...n), N = n.map((v) => v / l);
    const c = [o[0] + N[0] * 0.2, o[1] + tall - 0.1 + N[1] * 0.17 + 0.03 * hash01(seed + i), o[2] + N[2] * 0.2], s = 0.045 + 0.02 * hash01(seed + i * 5), k = Math.hypot(N[0], N[2]) || 1, A = [-N[2] / k, 0, N[0] / k], B = [N[1] * A[2], N[2] * A[0] - N[0] * A[2], -N[1] * A[0]];
    const at = (j) => c.map((v, m) => v + (A[m] * Math.cos(j * TURN) + B[m] * Math.sin(j * TURN)) * s), tip = c.map((v, m) => v + N[m] * s * 0.5);
    for (let j = 0; j < 6; j++) f.fine.tri(hexes[i % 3], at(j), at(j + 1), tip, N.map((v, m) => v + (at(j)[m] - c[m]) * 9));
  }
}

/** Stall of 2 `w` by 2.2 m under an orange roof, round (x, z). `sells`: 'fruit' or 'flowers'. Returns what it covers, for the rider. */
export function stall(p, f, x, z, { w = 1.6, hex = '#c97f4e', under = '#d99a68', sells = 'fruit', seed = 1 } = {}) {
  const d = 1.1, g = p.ground(x, z), rim = g + 2.2, cloth = flat(hex), below = flat(under), foot = (a, b) => p.ground(a, b);
  canopy(f, x, z, [w + 0.15, d + 0.2], rim, 0.62, w * 0.85, 0.2, cloth, below);
  for (const a of [-w, w]) {
    for (const b of [-d, d]) { rod(f, [x + a, foot(x + a, z + b) - 0.05, z + b], [x + a, rim, z + b], 0.028, STEEL); p.box(0.2, 0.05, 0.2, PLATE, x + a, foot(x + a, z + b) + 0.02, z + b); }
    rod(f, [x + a, rim - 0.03, z - d], [x + a, rim - 0.03, z + d], 0.02, STEEL); rod(f.fine, [x + a, rim - 0.03, z], [x + a * 0.87, rim + 0.58, z], 0.016, STEEL);
  }
  for (const b of [-d, d]) rod(f, [x - w, rim - 0.03, z + b], [x + w, rim - 0.03, z + b], 0.02, STEEL);
  for (const o of [-0.8, 0.8]) p.box(0.1, 0.14, 0.1, BULB, x + o, rim + 0.05, z);
  // The cloth on the wind side hangs down to the ground
  for (const s of [1, -1]) f.quad(s > 0 ? below : cloth, [x - w, g + 0.12, z - d - 0.005 * s], [x + w, g + 0.12, z - d - 0.005 * s], [x + w, rim, z - d - 0.005 * s], [x - w, rim, z - d - 0.005 * s], [0, 0, s]);
  if (sells === 'flowers') { // steps of buckets
    for (const [k, b, h] of [[0, 0.95, 0], [1, 0.5, 0.38], [2, 0.05, 0.74]]) {
      if (k) p.block(x - w + 0.15, x + w - 0.15, g - 0.05, g + h, z + b - 0.22, z + b + 0.22, CRATE);
      for (let i = 0; i < 7; i++) {
        const u = x - w + 0.36 + i * ((2 * w - 0.72) / 6), r = 0.13, y = g + h, q = BLOOMS[Math.floor(hash01(seed + i * 5.1 + k * 17) * 4)], tall = 0.34 + 0.16 * hash01(seed + i * 9 + k);
        p.cyl(r, r * 0.8, 0.26, 7, PLATE, u, y + 0.13, z + b);
        bunch(f, [u, y + 0.24, z + b], tall, q, seed + i * 3 + k * 7);
      }
    }
  } else { // two leaning rows of crates on a table with a skirt
    const front = z + d - 0.05, y0 = g + 0.72, back = front - 1.15;
    p.block(x - w + 0.1, x + w - 0.1, g + 0.05, y0, back, front, SKIRT);
    for (let row = 0; row < 2; row++) for (let i = 0, n = 5; i < n; i++) {
      const wide = (2 * w - 0.24) / n, a = x - w + 0.12 + i * wide + 0.02, b = a + wide - 0.04, far = back + (1 - row) * 0.58, near = far + 0.54, lift = y0 + 0.02 + (1 - row) * 0.2, lean = 0.16, rimH = 0.11;
      const P = (u, v, o = 0) => [a + (b - a) * u, lift + lean * (1 - v) + o, far + (near - far) * v];
      f.quad(CRATE_IN, P(0, 0, 0.02), P(1, 0, 0.02), P(1, 1, 0.02), P(0, 1, 0.02), UP);
      f.quad(CRATE, P(0, 1, -0.2), P(1, 1, -0.2), P(1, 1, rimH), P(0, 1, rimH), [0, 0, 1]); f.quad(CRATE, P(0, 0, rimH), P(1, 0, rimH), P(1, 0, -0.3), P(0, 0, -0.3), [0, 0, -1]);
      for (const [u, s] of [[0, -1], [1, 1]]) for (const m of [1, -1]) f.quad(CRATE, P(u, 0, -0.1), P(u, 1, -0.1), P(u, 1, rimH), P(u, 0, rimH), [s * m, 0, 0]);
      const what = Math.floor(hash01(seed + i * 4.3 + row * 19) * 7);
      if (what < 6) heap(f, (u, v) => P(0.05 + u * 0.9, 0.06 + v * 0.88, 0.05), 6, 5, 0.052, GOODS[what], seed + i * 31 + row * 77);
      else leaves(f, 90, P(0.5, 0.5, 0.03), 0.16, () => 0.2, 0.11, GREEN, seed + i * 13);
      f.quad(GOODS[Math.min(5, what)][0], P(0.06, 0.06, 0.055), P(0.94, 0.06, 0.055), P(0.94, 0.94, 0.055), P(0.06, 0.94, 0.055), UP); // what one sees of the heap from afar
      f.fine.quad(CLOTH, P(0.38, 0.99, rimH), P(0.62, 0.99, rimH), P(0.62, 0.99, rimH + 0.13), P(0.38, 0.99, rimH + 0.13), [0, 0.2, 1]); // price tag
    }
  }
}

/** Square parasol of white cloth, `r` = half its width, on a steel plate. */
export function parasol(p, f, x, z, r = 1.45) {
  const g = p.ground(x, z), rim = g + 2.3, rise = r * 0.4;
  canopy(f, x, z, [r, r], rim, rise, 0, 0.14, CLOTH, UNDER);
  p.cyl(0.03, 0.03, 2.3 + rise, 7, POLE, x, g + (2.3 + rise) / 2, z); p.box(0.62, 0.08, 0.62, PLATE, x, g + 0.03, z);
  for (const a of [-1, 1]) for (const b of [-1, 1]) rod(f.fine, [x + a * r * 0.97, rim - 0.03, z + b * r * 0.97], [x, rim + rise - 0.06, z], 0.012, POLE);
}

/** Dark green tub, 2 `w` long, with low box in it and a narrow conifer in the middle. */
export function tub(p, f, x, z, w = 0.6, seed = 1) {
  const g = p.ground(x, z), d = 0.28, h = 0.52;
  p.block(x - w, x + w, g - 0.1, g + h, z - d, z + d, TUB); p.block(x - w + 0.05, x + w - 0.05, g + h, g + h + 0.01, z - d + 0.05, z + d - 0.05, SOIL);
  shrub(f, [x, g + h, z], 1.25, 0.24, 0, seed); for (const o of [-0.62, 0.62]) shrub(f, [x + o * w, g + h, z], 0.36, 0.22, 3, seed + o * 9);
}
