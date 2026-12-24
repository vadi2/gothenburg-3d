// Geese, ducks, hens and penguins on the ground or the water, and seals. Metres, front towards +z. Afloat the water is at y = 0.
import { blade, both, join, tube } from './shapes.js';

const BIRDS = { // high: top of the back; long, wide, deep: of the body; neck: height of the head above the back; leg: length of what shows
  goose: { long: 0.6, wide: 0.27, deep: 0.27, leg: 0.16, neck: 0.36, thick: 0.042, head: 0.062, bill: 0.075, colour: '#e9e6dd', back: '#8b8781', necks: '#8b8781', beak: '#d9793a' },
  duck: { long: 0.38, wide: 0.19, deep: 0.16, leg: 0.07, neck: 0.15, thick: 0.034, head: 0.048, bill: 0.06, colour: '#d9ad66', back: '#c9994f', necks: '#cf9f58', beak: '#8b8f74' },
  hen: { long: 0.3, wide: 0.17, deep: 0.17, leg: 0.13, neck: 0.15, thick: 0.045, head: 0.034, bill: 0.028, colour: '#7a4a2a', back: '#5a3520', necks: '#a86a34', beak: '#c8a25a', comb: '#b3261e' },
};

/** peck: the head at the ground. */
export function bird(THREE, name, { afloat = false, peck = false, dark = false } = {}) {
  const b = BIRDS[name], y0 = afloat ? b.deep * 0.2 : b.leg + b.deep / 2, l = b.long, parts = [];
  const body = dark ? '#2c2a29' : b.colour, back = dark ? '#201f1f' : b.back;
  parts.push(tube(THREE, [[-0.62, 0.18, 0.1, 0.16], [-0.46, 0.5, 0.45, 0.08], [-0.2, 0.92, 0.9, 0.02], [0.08, 1, 1, 0], [0.3, 0.86, 0.92, 0.02], [0.44, 0.5, 0.55, 0.1], [0.49, 0.2, 0.25, 0.14]].map(([z, w, h, up]) => [0, y0 + up * b.deep * 1.4, z * l, (b.wide / 2) * w, (b.deep / 2) * h]), (x, y, z, up) => (up > 0.25 && z < 0.3 * l ? back : body), 10));
  const r = [0, y0 + b.deep * 0.22, l * 0.38], h = peck ? [0, 0.05, l * 0.38 + b.neck * 0.9] : [0, y0 + b.deep / 2 + b.neck, l * 0.46];
  const via = peck ? [0, (r[1] + h[1]) / 2 + 0.05, r[2] + b.neck * 0.55] : [0, (r[1] + h[1]) / 2, l * (name === 'hen' ? 0.45 : 0.54)];
  parts.push(tube(THREE, [[...r, b.thick * 1.7, b.thick * 1.7], [...via, b.thick, b.thick], [...h, b.thick * 0.85, b.thick * 0.85]], () => (dark ? body : b.necks), 8));
  const fz = peck ? 0.45 : 1, fy = peck ? -0.75 : -0.12, H = b.head, on = (t) => [0, h[1] + fy * t, h[2] + fz * t];
  parts.push(tube(THREE, [[...on(-H * 0.9), H * 0.35, H * 0.4], [...on(-H * 0.3), H * 0.68, H * 0.75], [...on(H * 0.4), H * 0.6, H * 0.66], [...on(H), H * 0.32, H * 0.36]], () => (dark ? body : b.necks), 8));
  parts.push(tube(THREE, [[...on(H * 0.85), H * 0.34, H * 0.34], [...on(H * 0.9 + b.bill), H * (name === 'hen' ? 0.05 : 0.26), H * 0.1]], () => b.beak, 6));
  if (b.comb) parts.push(blade(THREE, [on(-H), [0, h[1] + H * 1.5, h[2] - H * 0.6], [0, h[1] + H * 1.6, h[2] + H * 0.3], on(H * 0.8)], b.comb), blade(THREE, [[0, y0 + 0.05, -l * 0.42], [0.02, y0 + 0.24, -l * 0.6], [-0.02, y0 + 0.2, -l * 0.85], [0, y0 + 0.02, -l * 0.6]], back));
  if (!afloat) for (const s of [-1, 1]) {
    parts.push(tube(THREE, [[s * b.wide * 0.24, y0 - b.deep * 0.3, 0, 0.016, 0.016], [s * b.wide * 0.24, 0.01, 0.01, 0.009, 0.009]], () => b.beak, 5));
    parts.push(blade(THREE, [[s * b.wide * 0.24, 0.012, -0.02], [s * b.wide * 0.24 - 0.035, 0.008, 0.07], [s * b.wide * 0.24 + 0.035, 0.008, 0.07]], b.beak));
  }
  return join(parts);
}

/** A Humboldt penguin, some 65 cm: black back, white front with one black band, pink skin round the bill. */
export function penguin(THREE) {
  const front = (x, y, z) => z > 0.03 && Math.abs(x) < 0.085, look = (x, y, z) => (front(x, y, z) && !(y > 0.4 && y < 0.445) ? '#e8e6df' : '#232425'), parts = [];
  parts.push(tube(THREE, [[0, 0.03, -0.03, 0.06, 0.05], [0, 0.09, 0, 0.1, 0.095], [0, 0.2, 0.012, 0.112, 0.108], [0, 0.32, 0.01, 0.1, 0.095], [0, 0.42, 0, 0.078, 0.074], [0, 0.49, 0, 0.055, 0.054], [0, 0.55, 0.004, 0.05, 0.052], [0, 0.6, 0.008, 0.047, 0.052], [0, 0.635, 0.004, 0.024, 0.026]], look, 12));
  parts.push(tube(THREE, [[0, 0.572, 0.045, 0.024, 0.024], [0, 0.565, 0.08, 0.014, 0.017], [0, 0.553, 0.115, 0.004, 0.007]], (x, y, z) => (z < 0.06 ? '#c98f86' : '#2b2827'), 6));
  for (const s of [-1, 1]) {
    parts.push(blade(THREE, [[s * 0.082, 0.42, 0.015], [s * 0.125, 0.32, 0.03], [s * 0.15, 0.2, 0.0], [s * 0.118, 0.28, -0.03]], '#1f2021'));
    parts.push(blade(THREE, [[s * 0.045, 0.012, -0.02], [s * 0.02, 0.01, 0.09], [s * 0.08, 0.01, 0.09]], '#4a3d3a'));
  }
  return join(parts);
}

/** A harbour seal, 1.5 m. `afloat`: only the head and a little of the back above the water; else it lies on a stone like a banana. */
export function seal(THREE, afloat = false) {
  const coat = (x, y, z, up) => (Math.sin(x * 41 + z * 23) * Math.sin(z * 37 + y * 19) > 0.45 ? '#3d3c39' : up < -0.2 ? '#a5a096' : '#77736b'), parts = [];
  const path = afloat
    ? [[0, -0.34, -0.72, 0.05, 0.03], [0, -0.26, -0.5, 0.14, 0.12], [0, -0.18, -0.15, 0.22, 0.19], [0, -0.12, 0.12, 0.19, 0.18], [0, 0.0, 0.32, 0.125, 0.13], [0, 0.08, 0.42, 0.1, 0.1], [0, 0.1, 0.52, 0.075, 0.07], [0, 0.085, 0.59, 0.03, 0.03]]
    : [[0, 0.3, -0.8, 0.06, 0.025], [0, 0.2, -0.62, 0.1, 0.09], [0, 0.17, -0.3, 0.2, 0.17], [0, 0.19, 0.05, 0.23, 0.19], [0, 0.23, 0.35, 0.18, 0.165], [0, 0.33, 0.55, 0.115, 0.12], [0, 0.4, 0.65, 0.1, 0.1], [0, 0.42, 0.76, 0.072, 0.066], [0, 0.4, 0.83, 0.03, 0.03]];
  parts.push(tube(THREE, path, coat, 12));
  const [, y, z] = path[path.length - 3];
  for (const s of [-1, 1]) {
    parts.push(tube(THREE, [[s * 0.062, y + 0.035, z + 0.055, 0.015, 0.015], [s * 0.066, y + 0.035, z + 0.075, 0.012, 0.012]], () => '#0b0a0a', 6));
    if (!afloat) parts.push(blade(THREE, [[s * 0.18, 0.12, 0.3], [s * 0.34, 0.03, 0.22], [s * 0.33, 0.02, 0.1], [s * 0.2, 0.08, 0.14]], '#55524c'), blade(THREE, [[s * 0.02, 0.3, -0.76], [s * 0.14, 0.36, -0.98], [s * 0.03, 0.33, -1.0]], '#55524c'));
  }
  return join(parts);
}
