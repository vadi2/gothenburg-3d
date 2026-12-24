// A restaurant's terrace on a square, after a photo of Kvillebäcken's market square in 2023: green-blue troughs full of mixed plants with a rope
// net between them, cream parasols folded shut, black poles with a string of bulbs; and the florist's trolley. Ground is taken where each thing stands.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { rod } from './on-wall.js';
import { body, leaves } from './planters.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
const TEAL = flat('#33705f'), LIP = flat('#2c5f52'), SOIL = flat('#3d342b'), ROPE = flat('#94826c'), BLACK = flat('#222426'), CLOTH = flat('#d9d0bf'), FOLD = flat('#bdb29e'), POLE = flat('#d3d0c6'), PLATE = flat('#74777a');
const STEEL = flat('#9a9e9e'), POT = flat('#33302d'), BULB = paint('#e9d9b4', 'paneLit'), TAG = flat('#e8e6df');
const GREENS = [['#5f7b3f', '#4d6a34', '#7d8f45'], ['#8f9444', '#a39b4c', '#77813a'], ['#3e5a2c', '#4d6a34', '#5a7340']].map((l) => l.map(flat));
const HEATHS = [['#8e3f7d', '#a5548f', '#7a3269'], ['#c79aa2', '#b98792', '#d3adb2'], ['#a9b4a4', '#bcc5b6', '#97a392'], ['#b5b04a', '#c5bf5c', '#9c9a3c']].map((l) => l.map(flat));

/** Trough from a to b ([x, z]), 0.56 m wide. */
export function trough(p, f, a, b, tall, seed) {
  const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])], [z0, z1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(long / 0.42));
  const g = Math.min(p.ground(...a), p.ground(...b)), side = x1 - x0 > z1 - z0 ? [0, 0.28] : [0.28, 0], [X0, X1, Z0, Z1] = [x0 - side[0], x1 + side[0], z0 - side[1], z1 + side[1]];
  p.block(X0, X1, g - 0.1, g + tall - 0.06, Z0, Z1, TEAL); p.block(X0 - 0.02, X1 + 0.02, g + tall - 0.06, g + tall, Z0 - 0.02, Z1 + 0.02, LIP); p.block(X0 + 0.04, X1 - 0.04, g + tall, g + tall + 0.012, Z0 + 0.04, Z1 - 0.04, SOIL);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, h = hash01(seed + i * 7.3), o = [a[0] + (b[0] - a[0]) * t, g + tall, a[1] + (b[1] - a[1]) * t], hexes = GREENS[Math.floor(h * 3)], high = 0.3 + 0.4 * hash01(seed + i * 3.1);
    body(f, o, high * 0.6, (k) => 0.17 * Math.sqrt(1 - 0.9 * k * k), [0, 0.5, 0.97], GREENS[2][0]);
    leaves(f, 120, o, high, (k) => 0.13 + 0.17 * k, 0.085, hexes, seed + i * 13);
    if (h > 0.62) leaves(f, 26, [o[0], o[1] + high * 0.7, o[2]], 0.15, () => 0.24, 0.045, HEATHS[i % 2], seed + i * 17);
  }
}

/** Rope net between two points on the ground, knee-high, sagging a little. */
export function net(p, f, a, b, high = 0.62) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(long / 0.17)), rows = 5;
  const at = (i, j) => { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, p.ground(x, z) + 0.06 + (j / rows) * (high - 0.09 * 4 * t * (1 - t)), z]; };
  rod(f, at(0, rows), at(n / 2, rows), 0.011, ROPE); rod(f, at(n / 2, rows), at(n, rows), 0.011, ROPE);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) rod(f.fine, at(i + ((j + i) % 2), j), at(i + ((j + i + 1) % 2), j + 1), 0.005, ROPE);
}

/** Large parasol folded shut and tied: cloth in deep folds round its pole. */
export function shutParasol(p, f, x, z, seed) {
  const g = p.ground(x, z), rows = [[1.05, 0.2], [1.5, 0.25], [2.05, 0.2], [2.3, 0.13], [2.42, 0.17], [2.9, 0.1], [3.15, 0.03]], n = 14;
  const at = (i, [y, r]) => { const k = i % n, a = (k / n) * Math.PI * 2 + seed, w = r * (k % 2 ? 0.62 : 1) * (0.9 + 0.2 * hash01(seed + k)); return [x + Math.cos(a) * w, g + y + (y < 1.1 ? 0.16 * hash01(seed + k * 3) : 0), z + Math.sin(a) * w]; };
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2 + seed + (i % 2 ? -0.5 : 0.5);
    f.quad(i % 2 ? CLOTH : FOLD, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1]), [Math.cos(a), 0.12, Math.sin(a)]);
  }
  p.cyl(0.03, 0.03, 3.2, 7, POLE, x, g + 1.6, z); p.box(0.8, 0.09, 0.8, PLATE, x, g + 0.035, z);
}

/** Black poles at the given points with a string of bulbs from one to the next. */
export function bulbs(p, f, points) {
  const top = points.map(([x, z]) => [x, p.ground(x, z) + 2.7, z]);
  for (const t of top) rod(f, [t[0], t[1] - 2.75, t[2]], t, 0.025, BLACK);
  for (let k = 0; k + 1 < top.length; k++) {
    const [a, b] = [top[k], top[k + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.6), at = (i) => a.map((v, m) => v + ((b[m] - v) * i) / n - (m === 1 ? 0.35 * 4 * (i / n) * (1 - i / n) + 0.04 : 0));
    for (let i = 0; i < n; i++) { rod(f.fine, at(i), at(i + 1), 0.006, BLACK); if (i) { const o = at(i); p.box(0.055, 0.08, 0.055, BULB, o[0], o[1] - 0.05, o[2]); } }
  }
}

/** The florist's trolley: two shelves of potted heather and herbs on wheels, 2 `w` long along x, the lower shelf towards +z. */
export function trolley(p, f, x, z, w = 0.95, seed = 1) {
  const g = p.ground(x, z);
  for (const [k, [y, b]] of [[0.36, 0.2], [0.8, -0.2]].entries()) {
    p.block(x - w, x + w, g + y - 0.03, g + y, z + b - 0.2, z + b + 0.2, STEEL);
    for (const s of [-0.2, 0.2]) rod(f, [x - w, g + y + 0.04, z + b + s], [x + w, g + y + 0.04, z + b + s], 0.01, STEEL);
    for (let i = 0; i < 7; i++) {
      const u = x - w + 0.14 + (i * (2 * w - 0.28)) / 6, h = hash01(seed + i * 5.7 + k * 23), hexes = h < 0.6 ? HEATHS[Math.floor((h / 0.6) * 4)] : GREENS[Math.floor(((h - 0.6) / 0.4) * 3)];
      p.cyl(0.1, 0.08, 0.14, 7, POT, u, g + y + 0.07, z + b);
      body(f, [u, g + y + 0.12, z + b], 0.13, (v) => 0.11 * Math.sqrt(1 - 0.8 * v * v), [0, 0.55, 1], GREENS[2][0]);
      leaves(f, 80, [u, g + y + 0.12, z + b], 0.19, (v) => 0.15 * Math.sqrt(1 - 0.7 * v * v), 0.045, hexes, seed + i * 11 + k * 5);
      if (i % 2) f.fine.quad(TAG, [u - 0.04, g + y + 0.02, z + b + 0.215], [u + 0.04, g + y + 0.02, z + b + 0.215], [u + 0.04, g + y + 0.08, z + b + 0.215], [u - 0.04, g + y + 0.08, z + b + 0.215], [0, 0, 1]);
    }
  }
  for (const a of [-w, w]) {
    rod(f, [x + a, g + 0.1, z - 0.4], [x + a, g + 0.95, z - 0.4], 0.014, STEEL); rod(f, [x + a, g + 0.1, z + 0.4], [x + a, g + 0.5, z + 0.4], 0.014, STEEL); rod(f, [x + a, g + 0.12, z - 0.4], [x + a, g + 0.12, z + 0.4], 0.014, STEEL);
    for (const b of [-0.36, 0.36]) p.box(0.04, 0.1, 0.1, BLACK, x + a, g + 0.05, z + b);
  }
}
