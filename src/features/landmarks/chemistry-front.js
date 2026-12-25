// The front of the chemistry building on Kemigården (added in the 1990s): light red brick, two bays of green glass from the ground to the eaves behind a glazed porch, broad windows with dark bars on the ground floor
// and low ones in a row under the eaves, a roof of white sheet with glass over the halls and a row of solar panels along its edge.
// Outline and heights: the city's survey. The bays from the porch to 12 m east of it: photos of the owner and the school. The roof: the aerial photo of 2025.
// Guesses: a third bay of glass where the roof has its second field of glass, the windows in the far west and east. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';
import { slidingDoors } from './glass-doors.js';

const BRICK = paint('#8e675a', 'brick'), DARK = paint('#3b4246', 0), STEEL = paint('#8d8a80', 0), BLACK = paint('#1c1f22', 0), GREEN = paint('#2f4742', 'paneRoom'), DIM = paint('#2e4641', 'pane'), WHITE = paint('#dcdfdd', 0), LINE = paint('#c9ccc8', 0), PIPE = paint('#bdbab0', 0);
const SKY = paint('#3c6f6a', 'pane'), CELL = paint('#1e2733', 0), SIGN = paint('#2f5f9e', 0), FLAG = paint('#9a9a94', 'step');
const AT = [631.1, 1820.7], local = (ring) => ring.map(([x, z]) => [x - AT[0], z - AT[1]]);
const RING = local([[601.5, 1843.9], [665.9, 1811.9], [660.8, 1797.4], [595.9, 1832.4]]), FRONT = edges(RING)[0], EAVE = 11.5, BACK = 13.7; // heights above the ground at the porch
const PORCH_T = [23.6, 28.6], DEEP = 4.4, PORCH = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => at(FRONT, PORCH_T[i], j * DEEP));
const SQUARE = at(FRONT, 26.1, DEEP + 0.6);
// Along the front, in metres from its western end: middle and width.
const HALLS = [[25.2, 8.2], [17.7, 5], [48.8, 8.2]], BROAD = [[33, 5.2], [39.7, 5.2], [57, 5.2], [63.7, 5.2], [11.3, 5.6], [4.7, 5.6]];

export default [{ name: 'Chemistry, the front', at: AT, origin: AT, heading: 0, door: SQUARE, solids: [PORCH], build }];

function build(p, f, drop) {
  const zero = p.ground(...SQUARE), foot = -drop - 0.5, e = FRONT, n = e.n, Y = (v) => zero + v, up = [0, 1, 0];
  p.bare(...RING); p.bare(...PORCH);
  const top = (i) => Y(i < 2 ? EAVE : BACK); // of a corner of the ring
  edges(RING).forEach((w, i) => { const [a, b] = [w.a, w.b]; f.quad(BRICK, [a[0], foot, a[1]], [b[0], foot, b[1]], [b[0], top((i + 1) % 4), b[1]], [a[0], top(i), a[1]], [w.n[0], 0, w.n[1]]); });
  const pane = (i) => ({ frame: DARK, fw: 0.09, out: 0.05, depth: 0.16, thick: 0.03, glass: i % 3 ? GREEN : DIM });
  HALLS.forEach(([t, w], i) => {
    const [x, z] = at(e, t); f.window(x, z, ...n, Y(0.12), w, 10.3, { ...pane(1), bars: [w > 6 ? 3 : 2, 9] });
    for (const v of [3.95, 7.4]) f.block(x, z, ...n, w - 0.1, Y(v), Y(v + 0.22), 0.04, DARK);
    if (i !== 1) f.drain(e, t + w / 2 + 0.5, zero - 0.2, Y(EAVE), { out: 0.03, hex: PIPE });
  });
  BROAD.forEach(([t, w], i) => {
    f.window(...at(e, t), ...n, Y(0.42), w, 3.78, { ...pane(i + 1), bars: [2, 3] });
    f.window(...at(e, t), ...n, Y(8), w, 0.75, { ...pane(i), bars: [3, 0] }); f.block(...at(e, t), ...n, w + 0.2, Y(7.82), Y(7.9), 0.08, LINE);
  });
  f.block(...at(e, e.len / 2), ...n, e.len + 0.2, Y(EAVE - 0.18), Y(EAVE + 0.12), 0.22, WHITE);
  { const w = edges(RING)[1]; for (const t of [4, 10]) f.window(...at(w, t), ...w.n, Y(8), 3.2, 0.75, { ...pane(t), bars: [1, 0] }); }
  f.block(...at(e, 36.35), ...n, 0.95, Y(2.55), Y(3.25), 0.05, SIGN);

  slidingDoors(f, p, ...at(e, 46.4), ...n, { metal: DARK, canopy: 0, y: p.ground(...at(e, 46.4, 0.4)) + 0.03, out: 0.22, base: foot }); // the door the map has in the eastern bay

  // The roof rises to the back. R: a point on it, `t` along the front and the part `v` of the way back, `h` above the sheet.
  const [A, B, C, D] = RING, R = (t, v, h = 0) => { const u = t / e.len, mix = (a, b, k) => a + (b - a) * k; return [mix(mix(A[0], B[0], u), mix(D[0], C[0], u), v), Y(mix(EAVE, BACK, v) + 0.02 + h), mix(mix(A[1], B[1], u), mix(D[1], C[1], u), v)]; };
  const field = (hex, t0, t1, v0, v1, h, k = h) => f.quad(hex, R(t0, v0, h), R(t1, v0, h), R(t1, v1, k), R(t0, v1, k), up);
  field(WHITE, 0, e.len, 0, 1, 0);
  const strips = (t0, t1, v0, v1) => { field(SKY, t0, t1, v0, v1, 0.12); const m = Math.round((t1 - t0) / 1.25); for (let k = 0; k <= m; k++) { const t = t0 + ((t1 - t0) * k) / m; p.limb(R(t, v0, 0.12), R(t, v1, 0.12), 0.06, 0.06, WHITE, 4); } };
  for (const [t] of [HALLS[0], HALLS[2]]) strips(t - 4.4, t + 4.4, 0.27, 0.97);
  for (const [t0, t1] of [[3, 10], [12, 19.5], [31.5, 42.5], [55, 69]]) strips(t0, t1, 0.78, 0.95);
  for (let t = 5; t < e.len - 2; t += 2.05) { field(CELL, t, t + 1.95, 0.03, 0.2, 0.15, 0.55); f.quad(LINE, R(t, 0.2, 0), R(t + 1.95, 0.2, 0), R(t + 1.95, 0.2, 0.55), R(t, 0.2, 0.55), [-n[0], 0, -n[1]]); }
  for (const [t, v] of [[14, 0.5], [36, 0.55], [59, 0.5]]) { const [x, y, z] = R(t, v); p.cyl(0.55, 0.55, 1.1, 12, STEEL, x, y + 0.5, z); }

  // The porch: panes between steel posts under a black fascia with structures of molecules in white, a pane of glass held out over the doors.
  const roof = Y(3.75), under = Y(2.65);
  edges(PORCH).forEach((w, i) => {
    if (i === 0) return; // the house itself
    const panes = i === 2 ? 4 : 3, step = w.len / panes;
    f.quad(GREEN, [w.a[0], Y(0), w.a[1]], [w.b[0], Y(0), w.b[1]], [w.b[0], under, w.b[1]], [w.a[0], under, w.a[1]], [w.n[0], 0, w.n[1]]);
    f.block(...at(w, w.len / 2), ...w.n, w.len, foot, Y(0.1), 0.06, STEEL); f.block(...at(w, w.len / 2), ...w.n, w.len + 0.16, under, roof, 0.08, BLACK);
    for (let k = 0; k <= panes; k++) f.block(...at(w, k * step), ...w.n, 0.12, Y(0), under, 0.07, STEEL);
    if (i === 2) { f.block(...at(w, w.len / 2), ...w.n, 2 * step, Y(2.2), Y(2.3), 0.07, STEEL); for (const s of [-1, 1]) f.block(...at(w, w.len / 2 + s * 0.16), ...w.n, 0.04, Y(0.9), Y(1.4), 0.14, WHITE); }
    for (let k = 0, t = 0.75; t < w.len - 0.6; t += 0.52, k++) if (k % 4 < 2) hexagon(w, t, Y(3.2), 0.3); else if (k % 4 === 2) stroke(w, [t - 0.22, Y(3.35)], [t + 0.16, Y(3.12)]);
  });
  function stroke(w, [t0, y0], [t1, y1]) {
    const l = Math.hypot(t1 - t0, y1 - y0), a = (-(y1 - y0) / l) * 0.013, b = ((t1 - t0) / l) * 0.013, q = (t, y) => { const [x, z] = at(w, t, 0.09); return [x, y, z]; };
    f.quad(WHITE, q(t0 + a, y0 + b), q(t1 + a, y1 + b), q(t1 - a, y1 - b), q(t0 - a, y0 - b), [w.n[0], 0, w.n[1]]);
  }
  function hexagon(w, t, y, r) { const c = (k) => [t + Math.sin((k * Math.PI) / 3) * r, y + Math.cos((k * Math.PI) / 3) * r]; for (let k = 0; k < 6; k++) stroke(w, c(k), c(k + 1)); }
  f.quad(DARK, ...PORCH.map(([x, z]) => [x, roof + 0.01, z]), up);
  const end = edges(PORCH)[2]; f.block(...at(end, end.len / 2), ...end.n, end.len - 0.6, Y(2.72), Y(2.77), 1.3, LINE); f.block(...at(end, end.len / 2), ...end.n, 3, zero - 0.3, zero + 0.03, 1.2, FLAG);
}
