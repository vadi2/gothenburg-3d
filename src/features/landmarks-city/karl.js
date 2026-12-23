// The plinth of Karl IX on horseback, "Kopparmärra" (John Börjeson, 1904), on Kungsportsplatsen: granite steps and a base of green
// bronze that sweeps out at the foot, with fluted corners, a tablet on each long side, a crowned cipher on each end and a lion's
// mask with a plume over every corner. After photos; sizes are scaled from a passer-by in one of them, not measured on the spot.
// The horse and the king are sculpted in pipeline/statues/karl.mjs. He looks west, along the block north of him.
import { C, KIND, paint } from '../../core/landmark-kit.js';

const GREEN = paint('#5f9a88', KIND.bronze), RELIEF = paint('#76ab99', KIND.bronze), DARK = paint('#447263', KIND.bronze);
const STONE = 1.25, DECK = STONE + 4.2; // m: the top of the granite, the hooves
export const KARL = { x: 169.7, z: 306.9, rot: Math.atan2(-67, 19), solid: 3.1 };
export const RIDER = { k: 1.55, y: DECK - 0.01, z: 0.38 };
export const MASKS = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => ({ k: 0.72, x: a * 0.93, y: STONE + 3.72, z: b * 1.62, yaw: Math.atan2(a, b * 1.1) }));

/** Half width (across him), half length and height above the granite of the bronze, from the foot up. */
const PROFILE = [
  [[1.45, 2.3, 0], [1.45, 2.3, 0.1]], [[1.45, 2.3, 0.1], [1.36, 2.21, 0.17], [1.25, 2.1, 0.3], [1.18, 2.03, 0.46]], [[1.23, 2.08, 0.46], [1.25, 2.1, 0.52], [1.23, 2.08, 0.58]],
  [[1.16, 2.01, 0.58], [1.15, 2.0, 0.8], [1.06, 1.86, 1.02], [0.96, 1.72, 1.36], [0.88, 1.61, 1.85], [0.83, 1.54, 2.5], [0.81, 1.51, 3.15]],
  [[0.85, 1.55, 3.15], [0.86, 1.56, 3.26]], [[0.86, 1.56, 3.26], [0.92, 1.62, 3.33], [1.02, 1.72, 3.4], [1.07, 1.77, 3.44]], [[1.09, 1.79, 3.44], [1.09, 1.79, 3.56]],
  [[0.93, 1.63, 3.6], [0.91, 1.61, 3.66], [0.9, 1.6, 3.92]], [[0.93, 1.63, 3.92], [0.96, 1.66, 3.98], [0.96, 1.66, 4.04]], [[0.9, 1.6, 4.1], [0.88, 1.58, 4.2]],
];
const TREADS = [[2.5, 3.4, 0.2], [2.12, 3.0, 0.42], [1.8, 2.66, 0.62], [1.58, 2.42, STONE]];

export function buildKarl(THREE, p, drop) {
  /** Outline of a block with cut corners and slightly bowed ends, as four sides, four corners: lists of [x, z]. */
  const outline = (w, l, cut, bow) => {
    const end = Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [-u * (w - cut), l + bow * (1 - u * u)]; }), back = end.map(([x, z]) => [-x, -z]);
    return [[[w, -(l - cut)], [w, l - cut]], [[w, l - cut], [w - cut, l]], end, [[cut - w, l], [-w, l - cut]], [[-w, l - cut], [-w, cut - l]], [[-w, cut - l], [cut - w, -l]], back, [[w - cut, -l], [w, cut - l]]];
  };
  const skin = (rows, cut, bow, hex, y0 = 0) => { // smooth from row to row and round the bow, a hard edge at every corner
    const rings = rows.map(([w, l]) => outline(w, l, cut, bow));
    for (let k = 0; k < 8; k++) {
      const n = rings[0][k].length, pos = [], index = [];
      rings.forEach((r, j) => r[k].forEach(([x, z]) => pos.push(x, y0 + rows[j][2], z)));
      for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i; index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
      p.add(g, hex);
    }
  };
  const lid = (w, l, y, cut, bow, hex) => { // the flat top
    const flat = outline(w, l, cut, bow).flatMap((s) => s.slice(0, -1)), g = new THREE.ShapeGeometry(new THREE.Shape(flat.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, y, 0);
    p.add(g, hex);
  };
  TREADS.forEach(([w, l, y], i) => {
    const under = i ? TREADS[i - 1][2] - 0.02 : -drop - 0.4;
    skin([[w, l, under], [w, l, y - 0.02]], 0.3, 0.14, i === 3 ? C.granite : C.step); skin([[w, l, y - 0.02], [w - 0.02, l - 0.02, y]], 0.3, 0.14, C.step); lid(w - 0.02, l - 0.02, y, 0.3, 0.14, C.step);
  });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { // piers of granite at the corners, down to the second step
    const g = new THREE.BoxGeometry(0.8, STONE - 0.4, 0.8); p.add(g, C.granite, new THREE.Matrix4().makeTranslation(a * 1.29, STONE / 2 + 0.2, b * 2.13));
  }
  PROFILE.forEach((rows, i) => skin(rows, 0.2, 0.07, i === 4 || i === 6 ? RELIEF : GREEN, STONE));
  for (const [i, j] of [[0, 1], [2, 0], [5, 3], [7, 0], [9, 1]]) { const [w, l, y] = PROFILE[i][j]; if (i !== 0) lid(w, l, STONE + y, 0.2, 0.07, i === 2 ? DARK : GREEN); }

  /** The bronze's half width or half length (k = 0, 1) at a height above the granite. */
  const shaft = PROFILE[3], at = (y, k) => { let i = 0; while (i + 2 < shaft.length && shaft[i + 1][2] < y) i++; const [a, b] = [shaft[i], shaft[i + 1]], t = Math.min(1, Math.max(0, (y - a[2]) / (b[2] - a[2]))); return a[k] + (b[k] - a[k]) * t; };
  // Corners: three rods between two scrolls
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const point = (y, o, out) => { const w = at(y, 0) - 0.1 + out * 0.7, l = at(y, 1) - 0.1 + out * 0.7; return [a * (w + o * 0.7), STONE + y, b * (l - o * 0.7)]; };
    const ys = [1.0, 1.18, 1.36, 1.6, 1.85, 2.2, 2.6, 2.95];
    for (const o of [-0.1, 0, 0.1]) for (let i = 0; i + 1 < ys.length; i++) p.limb(point(ys[i], o, 0.02), point(ys[i + 1], o, 0.02), 0.05, 0.05, RELIEF, 7);
    for (const o of [-0.13, 0.13]) for (const [y, r] of [[2.98, 0.07], [0.92, 0.11]]) { const [x, h, z] = point(y, o, 0.05); p.ball(r, RELIEF, x, h, z); }
    p.limb(point(3.02, -0.15, 0.04), point(3.02, 0.15, 0.04), 0.05, 0.05, RELIEF, 8); p.limb(point(0.82, -0.17, 0.05), point(0.82, 0.17, 0.05), 0.09, 0.09, RELIEF, 10);
  }
  // Relief on the sides. u runs along a side, y above the granite.
  const tube = (pts, r, hex = RELIEF) => p.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), pts.length * 2, r, 5), hex);
  for (const s of [-1, 1]) {
    const side = (u, y, out = 0) => [s * (at(y, 0) + out), STONE + y, -s * u], end = (u, y, out = 0) => { const w = at(y, 0) - 0.2; return [s * u, STONE + y, s * (at(y, 1) + 0.07 * (1 - (u / w) ** 2) + out)]; };
    const curl = (on, u, y, r, turns, dir, thick = 0.02) => tube(Array.from({ length: 14 }, (_, i) => { const t = i / 13, q = r * (1 - 0.85 * t), g = dir * (t * turns * 6.283) + (dir > 0 ? Math.PI : 0); return on(u + Math.cos(g) * q, y + Math.sin(g) * q, 0.008); }), thick);
    // The tablet: a raised frame with lines of writing, too small to read
    const [w, y0, y1] = [0.62, 1.95, 2.95], frame = [[-w, y0 + 0.1], [-w, y1], [w, y1], [w, y0 + 0.1], [0.3, y0 + 0.1], [0.2, y0], [-0.2, y0], [-0.3, y0 + 0.1], [-w, y0 + 0.1]];
    for (let i = 0; i + 1 < frame.length; i++) p.limb(side(...frame[i], 0.01), side(...frame[i + 1], 0.01), 0.03, 0.03, RELIEF, 6);
    for (let r = 0; r < 9; r++) for (let u = -w + 0.09, k = 0; u < w - 0.1; k++) { const len = 0.05 + 0.13 * (Math.abs(Math.sin(r * 7.3 + k * 3.1 + s)) % 1), y = y1 - 0.11 - r * 0.09, to = Math.min(w - 0.08, u + len); if (r < 8 || Math.abs(u) < 0.3) p.limb(side(u, y, 0.002), side(to, y, 0.002), 0.016, 0.016, RELIEF, 4); u = to + 0.045; }
    p.ball(0.09, RELIEF, ...side(0, 1.62, 0.0)); p.limb(side(0, 1.82), side(0, 1.32), 0.05, 0.03, RELIEF, 7); p.limb(side(-0.13, 1.7), side(0.13, 1.7), 0.035, 0.035, RELIEF, 6); // a head among leaves
    for (const e of [-1, 1]) {
      for (const [u, y, r, n, d] of [[0.95, 2.7, 0.19, 1.6, 1], [1.0, 2.2, 0.2, 1.7, -1], [0.5, 1.55, 0.21, 1.7, 1], [1.02, 1.62, 0.21, 1.6, -1], [0.82, 1.18, 0.15, 1.5, 1], [0.28, 1.2, 0.12, 1.4, -1]]) { curl(side, e * u, y, r, n, d * e, 0.022); }
      tube([[0.8, 3.02], [1.12, 2.5], [0.8, 2.0], [1.2, 1.8], [0.72, 1.4], [1.1, 1.1]].map(([u, y]) => side(e * u, y, 0.004)), 0.018);
    }
    // The ends: a crowned cipher in a wreath, over leaf scrolls
    for (const [r, t] of [[0.33, 0.032], [0.27, 0.016]]) tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.283; return end(Math.sin(a) * r, 2.2 + Math.cos(a) * r * 1.12, 0.012); }), t);
    p.limb(end(-0.1, 2.38, 0.02), end(-0.1, 2.02, 0.02), 0.026, 0.026, RELIEF, 6); p.limb(end(-0.1, 2.18, 0.02), end(0.11, 2.38, 0.02), 0.024, 0.024, RELIEF, 6); p.limb(end(-0.06, 2.22, 0.02), end(0.13, 2.02, 0.02), 0.026, 0.026, RELIEF, 6);
    p.limb(end(-0.2, 2.68, 0.02), end(0.2, 2.68, 0.02), 0.04, 0.04, RELIEF, 7);
    for (const u of [-0.24, -0.12, 0, 0.12, 0.24]) { p.limb(end(u * 0.75, 2.7, 0.02), end(u, 2.88, 0.02), 0.022, 0.018, RELIEF, 5); p.ball(0.035, RELIEF, ...end(u, 2.91, 0.02)); }
    for (const e of [-1, 1]) for (const [u, y, r, n, d] of [[0.46, 2.72, 0.1, 1.5, 1], [0.28, 1.55, 0.18, 1.7, -1], [0.55, 1.25, 0.15, 1.6, 1], [0.2, 1.15, 0.11, 1.5, 1]]) curl(end, e * u, y, r, n, d * e, 0.02);
  }
}
