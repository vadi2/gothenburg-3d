// The three-sided bay windows of Västra Torpa (1946 to 1948, T67): white casements in three lights on a stepped corbel, under a thin cap of yellow sheet, one over the
// other on every floor. The shape is read off the photos in Chalmers' report "Case Torpa"; which windows of a wall have one is a guess (docs/reference/vastra-torpa.md).
import { MODERN, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';
import { tools } from './wall-art.js';

const HALF = 1.22, FRONT = 0.62, OUT = 0.4; // m: half its width at the wall and in front, and how far it stands out. It hides the window the shader draws there
const RISE = 0.29, FRAME = 0.07;            // half its height as a part of the storey, as the shader's windows; m, the white wood round a light
const STEPS = [0.92, 0.72, 0.5], STEP = 0.1; // the corbel: the size of each step, and m, how high one is

/** On walls longer than a gable that look south or west: two of every four windows. `skip`: the window that has the balconies. */
export function dressTorpa(t, { cap = '#c9b37a', skip = -1 }, w) {
  const { ax, ay, L, eaves, floors, bays, door, col } = w, { at, ux, uy, nx, ny, paint, flat } = tools(t, w); // ny is north
  if (L < 14 || -0.45 * nx - 0.9 * ny < 0.3) return;
  const bw = L / bays, cell = eaves / floors, mid = Math.min(1.75, cell * 0.56), high = cell * RISE, wall = `#${col.getHexString()}`;
  t.setDepth(0);
  /** An upright face from (a, p out) to (c, q out), or with a `light` the glass in it: the shader reads the three lights, 0 to 2, as panes of one window on an upper floor. */
  const face = (a, p, c, q, y0, y1, light = -1) => {
    const l = Math.hypot(c - a, q - p), s = (c - a) / l, o = (q - p) / l, glass = light >= 0, rim = glass ? FRAME : 0, off = glass ? 0.012 : 0, H = 2 * high, n = Math.max(0, light);
    const spot = (d, y, i, j) => at(a + s * d - o * off, y, p + o * d + s * off, (n + i) * 1.35, H * (1 + j), 3 * 1.35, 2 * H);
    t.setNormal(nx * s - ux * o, 0, -(ny * s - uy * o));
    spot(rim, y0 + rim, 0, 0); spot(l - rim, y0 + rim, 1, 0); spot(l - rim, y1 - rim, 1, 1); spot(rim, y1 - rim, 0, 1); t.quad();
  };
  const sides = (u, k) => [[u - HALF * k, 0, u - FRONT * k, OUT * k], [u - FRONT * k, OUT * k, u + FRONT * k, OUT * k], [u + FRONT * k, OUT * k, u + HALF * k, 0]];
  /** A slab in the plan of the bay, `k` times its size, closed above (`up` 1) or below (-1). */
  const slab = (u, k, y0, y1, up) => {
    for (const s of sides(u, k)) face(...s, y0, y1);
    const y = up > 0 ? y1 : y0, H = HALF * k, F = FRONT * k, O = OUT * k;
    t.setNormal(0, up, 0); at(u - up * F, y, O); at(u + up * F, y, O); at(u + up * H, y, 0); at(u - up * H, y, 0); t.quad();
  };
  for (let b = 0; b < bays; b++) {
    if ((b % 4 !== 1 && b % 4 !== 2) || b === skip || (door && Math.abs(b - door + 1) <= 1)) continue;
    const u = (b + 0.5) * bw;
    for (let f = 0; f < floors; f++) {
      const y0 = f * cell + mid - high, y1 = y0 + 2 * high;
      paint(wall); STEPS.forEach((k, i) => slab(u, k, y0 - STEP * (i + 1), y0 - STEP * i, -1));
      paint('#efeee9'); slab(u, 1, y0, y1, -1); flat(u - HALF, u + HALF, y0, y1, 0.01);
      paint(cap); slab(u, 1.07, y1, y1 + 0.05, 1);
      t.setColor(w.cap.set('#3a4144')); t.setFac(MODERN, Math.floor(hash01((ax + ux * u) * 1.7 + (ay + uy * u) * 3.1 + f * 7.9) * 254), 2, F_RAISED | (HOME << DOOR_SHIFT)); // a window of a home, with a lamp of its own
      sides(u, 1).forEach((s, k) => face(...s, y0, y1, k));
    }
  }
}
