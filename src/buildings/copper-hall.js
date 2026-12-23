// Chalmers' high-voltage hall: a closed hexagon wrapped in green copper, with thick ribs that climb the corners and meet on the roof.
import { insetRing } from './shapes.js';
import { PLAIN, ROOF_METAL, F_RAISED } from './styles.js';

const STRIP = 0.55, LEAN = 0.9; // m: width of a copper strip; how far a rib stands out from the wall at its foot
const SHEETS = ['#5b7164', '#607669', '#677a6d', '#5d7266', '#6a7969', '#586d60', '#647465'];
const RISE = [[1, 0], [0.72, 0.5], [0.4, 0.86], [0, 1]]; // the dome: how far from the middle, how much of its height

/** `outer`: the outline, corners anticlockwise in metres east/north. Walls from `y0` to `yE`, the roof's middle at `yT`. */
export function copperHall(t, outer, y0, yE, yT, seed, col) {
  const r = insetRing(outer, LEAN) ?? outer, n = r.length;
  let cx = 0, cy = 0;
  for (let i = 0; i < n; i += 2) { cx += (r[i] * 2) / n; cy += (r[i + 1] * 2) / n; }
  const quad = (a, b, c, d) => { // seen from the side where the corners run anticlockwise
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
    t.setNormal(x / l, y / l, z / l);
    for (const p of [a, b, c, d]) t.vert(p[0], p[1], p[2], 0, 4, 0, 5);
    t.quad();
  };
  t.setFac(PLAIN, seed, 1, F_RAISED);
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], count = Math.max(1, Math.round(Math.hypot(dx, dy) / STRIP));
    for (let q = 0; q < count; q++) {
      const at = (m, y) => [r[i] + dx * m, y, -r[i + 1] - dy * m], u = (Math.sin((i * 57 + q) * 91.7) * 4375.5) % 1;
      t.setColor(col.set(SHEETS[Math.floor(Math.abs(u) * SHEETS.length)]));
      quad(at(q / count, y0), at((q + 1) / count, y0), at((q + 1) / count, yE - 0.5), at(q / count, yE - 0.5));
    }
    // A row of vents under the roof, dark.
    t.setColor(col.set('#3a4540'));
    quad([r[i], yE - 0.5, -r[i + 1]], [r[k], yE - 0.5, -r[k + 1]], [r[k], yE - 0.2, -r[k + 1]], [r[i], yE - 0.2, -r[i + 1]]);
  }
  // ---- the dome
  t.setColor(col.set('#93a59d')); t.setFac(ROOF_METAL, seed, 0, 0);
  const o = insetRing(r, -0.35) ?? r, y = (h) => yE - 0.2 + (yT - yE) * h;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, L = Math.hypot(o[k] - o[i], o[k + 1] - o[i + 1]);
    const at = (j, [s, h]) => [cx + (o[j] - cx) * s, y(h), -cy - (o[j + 1] - cy) * s];
    for (let q = 0; q + 1 < RISE.length; q++) {
      const [a, b] = [RISE[q], RISE[q + 1]], P = [at(i, a), at(k, a), at(k, b), at(i, b)], run = Math.hypot(P[3][0] - P[0][0], P[3][2] - P[0][2]) || 1, up = P[3][1] - P[0][1], l = Math.hypot(run, up);
      const nx = (o[k + 1] - o[i + 1]) / L, nz = (o[k] - o[i]) / L;
      t.setNormal(nx * up / l, run / l, nz * up / l);
      const half = [a[0], a[0], b[0], b[0]].map((s, v) => L / 2 + (v === 1 || v === 2 ? 1 : -1) * s * L / 2);
      P.forEach((p, v) => t.vert(p[0], p[1], p[2], half[v], v < 2 ? q * 4 : q * 4 + l, 0, 0));
      t.quad();
    }
  }
  // ---- the ribs: a leaning fin at each corner, carried on over the roof to the middle
  t.setFac(PLAIN, seed, 1, F_RAISED);
  for (let i = 0; i < n; i += 2) {
    const ex = r[i] - cx, ey = r[i + 1] - cy, R = Math.hypot(ex, ey), ux = ex / R, uy = ey / R;
    t.setColor(col.set('#6d8478'));
    // Outside of the rib from the foot to the middle of the roof: [distance from the middle, height]; the inside is hidden in wall and roof.
    const line = [[R + 1.3, y0], [R + 0.5, yE + 0.5], ...RISE.slice(1).map(([s, h]) => [R * s, y(h) + 0.55])], depth = [[R - 0.4, y0], [R - 0.4, yE - 0.4], ...RISE.slice(1).map(([s, h]) => [R * s, y(h) - 0.1])];
    const at = ([d, h], side) => [cx + ux * d - uy * side, h, -cy - uy * d - ux * side], w = 0.45;
    for (let q = 0; q + 1 < line.length; q++) {
      quad(at(line[q], -w), at(line[q], w), at(line[q + 1], w), at(line[q + 1], -w));
      quad(at(line[q], w), at(depth[q], w), at(depth[q + 1], w), at(line[q + 1], w));
      quad(at(depth[q], -w), at(line[q], -w), at(line[q + 1], -w), at(depth[q + 1], -w));
    }
  }
}
