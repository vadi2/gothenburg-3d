// Stora Teatern, 1859 (architect Bror Carl Malmberg): pale plaster in three rows of round-arched windows, a front that stands
// forward under an attic with a gilded lyre, and a second storey with corner pavilions and a glazed gable set back above it.
// The plan follows the map. Heights, window rows and mouldings are measured in the elevations of the building's conservation
// report (Higab, 2013), scaled to the width on the map; colours, canopy and lyre are read off two photos of the city's guides.
// Assumed: the second statue on the front (the photos show one), and the colour of the roofs.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const WALL = paint('#d9d8d3', 'ochre'), LOW = paint('#cbc9c2', 'ochre'), JOINT = paint('#85827a', 'ochre'), SHADE = paint('#b3b1a9', 'ochre'), PLINTH = paint('#b4b1a9', 'ochre'), TRIM = paint('#e2e0da', 'ochre');
const SASH = paint('#4a2a24', 0), DOOR = paint('#47261d', 'wood'), SHEET = paint('#6f7674', 'copper'), FLAT = paint('#6b6d6c', 'roofing'), GLASS = paint('#46565c', 'pane');
const WHITE = paint('#eceae5', 0), INK = paint('#2b2c30', 0), POSTER = [paint('#4d6f69', 0), paint('#5d4652', 0), paint('#3d4650', 0), paint('#8b8272', 0)], FIGURE = paint('#cfccc3', 'step');

// Pale posts with a blue band along the street, in the photo of May 2025; how many and where is read off roughly.
const BOLLARDS = Array.from({ length: 9 }, (_, i) => [44.4 - i * 0.12, -12 + i * 3]), POST = paint('#c9c8c2', 'step'), BLUE = paint('#4f7f9c', 0);

export default [{ name: 'Stora Teatern', at: [228.9, 519.1], origin: [228.9, 519.1], heading: 39.8, door: [31.5, 0], solids: [...BOLLARDS.map(([x, z]) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15))], build: theatre }];

const EAVE = 14.1, ATTIC = 15.1, FOOT = 15.3, DECK = 18.05, TOP = 19.3;
// The body; what stands forward at the front and at the back; the storey above; the low annex of 1944 round the back.
const BODY = rect(-10.9, 23.5, -15.6, 15.2), FRONT = rect(23.5, 30, -10.2, 10.9), BACK = rect(-17.7, -10.9, -10.2, 10.6), UPPER = rect(-11, 23.4, -10.7, 10.9);
const ANNEX = rect(-23.8, -10.9, -15.6, 15.2), DOCK = rect(-27.9, -23.8, -10.5, 10.6);
const MID = 0.35, BAY = 2.83, SIDE = [20.3, 16.4, 12.9, 9.4, 6.15, 2.85, -0.75, -4.2, -7.9];

// Capitals of straight strokes on a grid four wide and six high.
const STROKES = {
  S: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 4], [0, 4, 4, 2], [4, 2, 4, 1], [4, 1, 3, 0], [3, 0, 1, 0], [1, 0, 0, 1]], T: [[0, 6, 4, 6], [2, 6, 2, 0]],
  O: [[1, 0, 3, 0], [3, 0, 4, 1.5], [4, 1.5, 4, 4.5], [4, 4.5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 4.5], [0, 4.5, 0, 1.5], [0, 1.5, 1, 0]],
  R: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 4], [4, 4, 3, 3], [3, 3, 0, 3], [2, 3, 4, 0]], A: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2, 3.2, 2]],
  E: [[4, 0, 0, 0], [0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3]], N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]],
};

function theatre(p, f, drop) {
  /** Points of a wall face: `u` to the right as seen from outside, `v` up, `d` out. */
  const face = (x, z, nx, nz, y = 0) => (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d];
  const on = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n];
  /** Moulding round an arch: a ring from r0 to r1 in `n` stones, `gap` apart, `out` thick. */
  const arch = (w, y, r0, r1, out, hex, n, gap = 0, from = 0) => {
    const P = face(...w, y), N = [w[2], 0, w[3]], at = (a, r, d) => P(Math.cos(a) * r, Math.sin(a) * r, d), span = (Math.PI - 2 * from) / n;
    for (let i = 0; i < n; i++) {
      const a = from + span * i + gap / 2, b = from + span * (i + 1) - gap / 2, m = (a + b) / 2, c = Math.cos(m), s = Math.sin(m);
      f.quad(hex, at(a, r0, out), at(a, r1, out), at(b, r1, out), at(b, r0, out), N);
      f.quad(hex, at(a, r1, 0), at(b, r1, 0), at(b, r1, out), at(a, r1, out), [w[3] * c, s, -w[2] * c]);
    }
  };
  /** Raised frame round a sunk panel; a thin one is drawn without its edges. */
  const panel = (w, half, y0, y1, hex = TRIM, t = 0.14, d = 0.07) => {
    const [x, z, nx, nz] = w;
    if (d <= 0.06) {
      const P = face(...w), bar = (u0, u1, v0, v1) => f.quad(hex, P(u0, v0, d), P(u1, v0, d), P(u1, v1, d), P(u0, v1, d), [nx, 0, nz]);
      bar(-half, half, y0, y0 + t); bar(-half, half, y1 - t, y1); bar(-half, t - half, y0 + t, y1 - t); bar(half - t, half, y0 + t, y1 - t);
      return;
    }
    for (const v of [y0, y1 - t]) f.block(x, z, nx, nz, half * 2, v, v + t, d, hex);
    for (const s of [-1, 1]) f.block(x + nz * s * (half - t / 2), z - nx * s * (half - t / 2), nx, nz, t, y0 + t, y1 - t, d, hex);
  };
  const text = (P, words, size, d, hex) => {
    const u0 = -((words.length * 5.6 - 1.6) * size) / 2, h = size * 0.42, a = P(0, 0, 0), b = P(0, 0, 1), N = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    [...words].forEach((c, i) => {
      for (const [x0, y0, x1, y1] of STROKES[c] ?? []) {
        const l = Math.hypot(x1 - x0, y1 - y0), ex = ((x1 - x0) / l) * h, ey = ((y1 - y0) / l) * h, X = u0 + i * 5.6 * size, q = (u, v, s) => P(X + u * size - ey * s, v * size + ex * s, d);
        f.quad(hex, q(x0, y0, -1), q(x1, y1, -1), q(x1, y1, 1), q(x0, y0, 1), N);
      }
    });
  };

  /** Ground floor of dressed plaster: pale courses with dark joints between them, on a plinth. */
  const ground = (r) => {
    f.band(r, -drop, 0.6, 0.12, PLINTH); f.walls(r, 0.6, 4.5, JOINT);
    const out = p.grow(r, 0.05); // 5 cm: too thin to need an upper and a lower edge
    for (let i = 0; i < 9; i++) f.walls(out, 0.63 + i * 0.43, 1.02 + i * 0.43, LOW);
    f.band(r, 4.5, 4.72, 0.12, TRIM); f.walls(r, 4.72, 5.15, LOW); f.band(r, 5.15, 5.4, 0.24, TRIM);
  };
  /** Cornice on brackets, all round. */
  const cornice = (r, skip) => edges(r).forEach((e, i) => {
    if (skip === i) return;
    const n = Math.round(e.len / 0.66);
    for (let k = 0; k < n; k++) { // seen from below and from both sides, never from above
      const P = face(...on(e, (e.len * (k + 0.5)) / n)), q = (a, b, c, d, dir) => f.quad(TRIM, P(...a), P(...b), P(...c), P(...d), dir), h = 0.12, y0 = 13.22, y1 = 13.72, o = 0.34, [nx, nz] = e.n;
      q([-h, y0, o], [h, y0, o], [h, y1, o], [-h, y1, o], [nx, 0, nz]); q([-h, y0, 0], [h, y0, 0], [h, y0, o], [-h, y0, o], [0, -1, 0]);
      for (const s of [-1, 1]) q([s * h, y0, 0], [s * h, y0, o], [s * h, y1, o], [s * h, y1, 0], [nz * s, 0, -nx * s]);
    }
  });
  const storeys = (r, skip) => { ground(r); f.walls(r, 5.4, EAVE, WALL); f.band(r, 13.05, 13.2, 0.1, TRIM); f.band(r, 13.72, 13.92, 0.45, TRIM); f.band(r, 13.92, EAVE, 0.6, TRIM); cornice(r, skip); };

  const LAMP = { bar: SASH, frame: TRIM };
  const lowWindow = (w) => { f.window(...w, 0.85, 1.4, 2.8, { ...LAMP, arch: true, fw: 0.12, out: 0.07, bars: [1, 2] }); arch(w, 2.95, 0.86, 1.38, 0.06, JOINT, 9); arch(w, 2.95, 0.86, 1.4, 0.1, LOW, 9, 0.04); };
  const doorway = (w) => { f.window(...w, 0.02, 1.7, 3.75, { arch: true, glass: DOOR, panes: true, fan: true, frame: TRIM, fw: 0.12, out: 0.07, bars: [1, 1] }); arch(w, 2.92, 1, 1.4, 0.06, JOINT, 9); arch(w, 2.92, 1, 1.42, 0.1, LOW, 9, 0.04); };
  /** Tall window of the main floor, between flat strips under a straight ledge, and the smaller one with a drip moulding over it. */
  const midWindow = (w) => {
    const [x, z, nx, nz] = w;
    f.window(...w, 5.62, 1.42, 2.9, { ...LAMP, arch: true, fw: 0.13, out: 0.07, bars: [1, 3], lit: 0.6 });
    for (const s of [-1, 1]) f.block(x + nz * s * 0.98, z - nx * s * 0.98, nx, nz, 0.2, 5.4, 8.72, 0.07, TRIM);
    f.block(x, z, nx, nz, 2.16, 8.72, 8.84, 0.12, TRIM); f.block(x, z, nx, nz, 2.36, 8.84, 8.97, 0.3, TRIM);
  };
  const topWindow = (w) => {
    const [x, z, nx, nz] = w;
    f.window(...w, 10.3, 1.12, 2, { ...LAMP, arch: true, fw: 0.12, out: 0.07, bars: [1, 2], lit: 0.45 });
    f.block(x, z, nx, nz, 1.62, 10.02, 10.16, 0.24, TRIM); for (const s of [-1, 1]) f.block(x + nz * s * 0.5, z - nx * s * 0.5, nx, nz, 0.16, 9.82, 10.02, 0.15, TRIM);
    arch(w, 11.66, 1.04, 1.24, 0.15, TRIM, 8, 0, 0.12);
  };
  /** Corner strip with two sunk panels and a ring between them. */
  const strip = (e, t) => {
    const w = on(e, t), [x, z, nx, nz] = w;
    f.block(x, z, nx, nz, 0.76, 5.4, 13.05, 0.09, WALL);
    const o = [x + nx * 0.09, z + nz * 0.09, nx, nz];
    panel(o, 0.27, 5.65, 8.75, SHADE, 0.05, 0.03); panel(o, 0.27, 9.65, 12.8, SHADE, 0.05, 0.03);
    p.disc(0.27, TRIM, x, 9.2, z, nx, nz, 0.12); p.disc(0.17, SHADE, x, 9.2, z, nx, nz, 0.13);
  };
  /** Blind wall beside the front and the back: a tall framed field with a medallion. */
  const field = (e) => {
    const w = on(e, e.len / 2), [x, z, nx, nz] = w;
    panel(w, 1.95, 5.75, 12.75, TRIM, 0.18, 0.09); panel(w, 1.68, 6.02, 12.48, SHADE, 0.06, 0.05);
    p.disc(0.66, TRIM, x, 9.2, z, nx, nz, 0.12); p.disc(0.46, SHADE, x, 9.2, z, nx, nz, 0.14); p.ball(0.24, TRIM, x + nx * 0.12, 9.25, z + nz * 0.12);
    for (const [u, v] of [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) f.block(x + nz * u, z - nx * u, nx, nz, 0.16, 9.12 + v, 9.28 + v, 0.1, TRIM);
    strip(e, 0.5); strip(e, e.len - 0.5);
  };

  storeys(BODY); storeys(FRONT, 3); storeys(BACK, 1);
  const [north, east, south, west] = edges(BODY), [fn, front, fs] = edges(FRONT), [bn, , bs, back] = edges(BACK);
  for (const e of [north, south]) {
    const z = e.a[1];
    SIDE.forEach((x, i) => { const w = [x, z, ...e.n]; (i === 4 || i === 5 ? doorway : lowWindow)(w); midWindow(w); topWindow(w); });
    strip(e, 0.5); strip(e, e.len - 0.5);
    for (const x of [14.7, -2.5]) f.drain(e, Math.abs(x - e.a[0]), -drop, 13.72, { out: 0.26, hex: TRIM });
  }
  for (const e of [fn, fs, bn, bs]) field(e);
  // The narrow bays beside the front, and beside the back above the annex.
  for (const s of [-1, 1]) {
    const w = [23.5, MID - 0.3 + s * 13, 1, 0], v = [-10.9, -0.2 + s * 13, -1, 0];
    doorway(w); midWindow(w); topWindow(w); midWindow(v); topWindow(v);
    for (const e of [east, west]) strip(e, s < 0 ? 0.5 : e.len - 0.5);
  }

  // The front: five doors between two windows, and seven bays above.
  for (let i = -3; i <= 3; i++) { const w = [30, MID + i * BAY, 1, 0]; (Math.abs(i) === 3 ? lowWindow : doorway)(w); midWindow(w); topWindow(w); }
  strip(front, 0.5); strip(front, front.len - 0.5);
  for (const [i, z] of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].entries()) { // show-cases between the doors, without writing
    f.block(30, MID + z * BAY, 1, 0, 0.78, 1, 2.35, 0.2, INK); f.block(30.2, MID + z * BAY, 1, 0, 0.64, 1.08, 2.27, 0.012, POSTER[(i * 3) % 4]); f.block(30.21, MID + z * BAY, 1, 0, 0.36, 1.5 + (i % 3) * 0.2, 1.75 + (i % 3) * 0.2, 0.01, WHITE);
  }
  for (const [x, z] of BOLLARDS) { const y = p.ground(x, z); p.cyl(0.13, 0.14, 1.2, 10, POST, x, y + 0.45, z); p.cyl(0.134, 0.134, 0.09, 10, BLUE, x, y + 0.88, z); p.cyl(0.05, 0.13, 0.05, 10, POST, x, y + 1.07, z); }
  // White canopy hanging over the doors, rising a little outwards.
  const lip = [30, 33.7], half = 7.3, rise = (x) => (x - 30) * 0.05, Q = (x, y, z) => [x, y + rise(x), MID + z];
  f.quad(FLAT, Q(30, 5, -half), Q(lip[1], 5, -half), Q(lip[1], 5, half), Q(30, 5, half), [0, 1, 0]); f.quad(SHADE, Q(30, 4.35, -half), Q(lip[1], 4.35, -half), Q(lip[1], 4.35, half), Q(30, 4.35, half), [0, -1, 0]);
  f.quad(WHITE, Q(lip[1], 4.35, -half), Q(lip[1], 5, -half), Q(lip[1], 5, half), Q(lip[1], 4.35, half), [1, 0, 0]);
  for (const s of [-1, 1]) f.quad(WHITE, Q(30, 4.35, s * half), Q(lip[1], 4.35, s * half), Q(lip[1], 5, s * half), Q(30, 5, s * half), [0, 0, s]);
  for (let i = -5; i <= 5; i++) p.limb(Q(30.1, 4.3, i * 1.4), Q(33.5, 4.3, i * 1.4), 0.04, 0.04, WHITE, 4);
  for (const s of [-1, 1]) p.limb([33.2, 5.1, MID + s * 5], [30.05, 8.2, MID + s * 5], 0.025, 0.025, INK, 4);
  text(face(lip[1], MID, 1, 0, 4.35 + rise(lip[1]) + 0.17), 'STORA TEATERN', 0.055, 0.02, INK);

  // Attic over the front, with the name in gold, the lyre between scrolls and a statue on each corner.
  const inner = rect(23.5, 29.45, -9.65, 10.35), attic = edges(FRONT).slice(0, 3);
  for (const e of attic) wallOf(e, EAVE, ATTIC); f.walls(inner, EAVE, ATTIC, SHADE, true); f.band(inner, ATTIC - 0.14, ATTIC, 0.68, TRIM); f.quad(FLAT, ...inner.map(([x, z]) => [x, EAVE + 0.05, z]), [0, 1, 0]);
  function wallOf(e, y0, y1) { f.quad(WALL, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]); }
  for (const s of [-1, 1]) { panel([30, MID + s * 6.2, 1, 0], 3, 14.25, 14.88, SHADE, 0.06, 0.05); panel([26.7, s < 0 ? -10.2 : 10.9, 0, s], 2.7, 14.25, 14.88, SHADE, 0.06, 0.05); }
  f.block(29.5, MID, 1, 0, 5.4, EAVE, 15.35, 0.72, WALL); f.back(29.5, MID, 1, 0, 5.4, EAVE, 15.35, WALL); f.block(29.4, MID, 1, 0, 5.7, 15.35, 15.5, 0.95, TRIM); panel([30.22, MID, 1, 0], 2.35, 14.3, 15.2, TRIM, 0.08, 0.05);
  text(face(30.22, MID, 1, 0, 14.6), 'STORA TEATERN', 0.052, 0.03, C.gold);
  const L = (u, v) => [29.8, 15.5 + v, MID + u];
  for (const s of [-1, 1]) {
    const arm = [[0.22, 0.28], [0.5, 0.55], [0.55, 0.9], [0.36, 1.25], [0.34, 1.5], [0.52, 1.72]];
    for (let i = 1; i < arm.length; i++) p.limb(L(s * arm[i - 1][0], arm[i - 1][1]), L(s * arm[i][0], arm[i][1]), 0.075, 0.07, C.gold, 6);
    const scroll = [[0.5, 0.12], [1, 0.5], [1.5, 0.34], [2, 0.12], [2.5, 0.2]];
    for (let i = 1; i < scroll.length; i++) p.limb(L(s * scroll[i - 1][0], scroll[i - 1][1]), L(s * scroll[i][0], scroll[i][1]), 0.13, 0.12, TRIM, 6);
    p.ball(0.2, TRIM, ...L(s * 1.02, 0.44)); p.ball(0.17, TRIM, ...L(s * 2.5, 0.24)); p.ball(0.12, C.gold, ...L(s * 0.54, 1.76));
    // A draped figure with one arm raised to the shoulder.
    const z = MID + s * 9.95, F = (u, v, d = 0) => [29.55 + d, ATTIC + v, z + u * s];
    p.box(0.8, 0.45, 0.8, TRIM, 29.55, ATTIC + 0.22, z);
    p.lathe([[0.3, 0.45], [0.31, 0.6], [0.24, 1.1], [0.25, 1.4], [0.18, 1.6], [0.23, 1.85], [0.2, 2.02], [0.07, 2.1], [0.07, 2.18]], 10, FIGURE, 29.55, ATTIC, z);
    p.ball(0.135, FIGURE, ...F(0, 2.3)); p.ball(0.08, FIGURE, ...F(0, 2.38, -0.12));
    p.limb(F(0.2, 1.96), F(0.34, 1.62, 0.06), 0.075, 0.06, FIGURE, 6); p.limb(F(0.34, 1.62, 0.06), F(0.12, 1.5, 0.27), 0.06, 0.045, FIGURE, 6);
    p.limb(F(-0.2, 1.96), F(-0.33, 1.6), 0.075, 0.06, FIGURE, 6); p.limb(F(-0.33, 1.6), F(-0.3, 1.24, 0.08), 0.06, 0.045, FIGURE, 6);
    p.limb(F(-0.2, 1.9, 0.12), F(0.16, 0.7, 0.24), 0.06, 0.09, FIGURE, 6);
  }
  p.box(0.5, 0.3, 0.8, C.gold, ...L(0, 0.15)); p.limb(L(-0.5, 1.42), L(0.5, 1.42), 0.05, 0.05, C.gold, 6);
  for (const u of [-0.16, -0.05, 0.05, 0.16]) p.limb(L(u, 0.3), L(u, 1.42), 0.018, 0.018, C.gold, 4);
  p.limb([28.6, EAVE, MID], [28.6, 22.5, MID], 0.07, 0.04, WHITE, 6); p.ball(0.1, C.gold, 28.6, 22.55, MID);

  // Low roofs round the storey above.
  const lipOf = (r) => p.grow(r, 0.62);
  f.slope(lipOf(BODY), rect(-6.6, 19, -10.6, 10.8), EAVE + 0.02, FOOT + 0.05, SHEET); f.slope(lipOf(BACK), rect(-12, -10.8, -4.6, 5), EAVE + 0.02, FOOT + 0.2, SHEET);
  for (const [x, z, h] of [[17, -13, 15.6], [12, 13.2, 15.7], [-4, -13, 15.7], [-8, 13, 15.6]]) { p.cyl(0.2, 0.2, h - 14.4, 8, SHEET, x, (h + 14.4) / 2, z); p.cyl(0.05, 0.32, 0.2, 8, SHEET, x, h + 0.1, z); }

  // The storey above: closed pavilions at the corners, and rows of small arches between them.
  f.walls(UPPER, EAVE, DECK, WALL); f.band(UPPER, 16.95, 17.05, 0.08, TRIM); f.band(UPPER, 17.45, 17.7, 0.28, TRIM); f.band(UPPER, 17.7, 17.95, 0.45, TRIM);
  f.quad(FLAT, ...UPPER.map(([x, z]) => [x, DECK, z]), [0, 1, 0]);
  const [un, ue, us, uw] = edges(UPPER);
  for (const [e, margin, n] of [[un, 9.6, 6], [us, 9.6, 6], [ue, 4.15, 5], [uw, 4.15, 5]]) {
    const step = (e.len - 2 * margin) / n;
    for (let i = 0; i <= n; i++) f.block(...on(e, margin + step * i), 0.36, FOOT, 17.45, 0.12, TRIM);
    for (let i = 0; i < 2 * n; i++) f.window(...on(e, margin + step * (i / 2 + 0.25) + (i % 2 ? -0.1 : 0.1)), 15.55, step * 0.34, 1.3, { ...LAMP, arch: true, fw: 0.09, out: 0.06, bars: [1, 1], lit: 0.3 });
    for (const t of [margin / 2, e.len - margin / 2]) panel(on(e, t), margin / 2 - 0.55, 15.55, 16.75, SHADE, 0.08, 0.06);
  }
  for (const x of [[-11, -1.4], [13.8, 23.4]]) for (const z of [[-10.7, -6.55], [6.75, 10.9]]) {
    const r = rect(...x, ...z);
    f.walls(r, DECK, TOP, WALL); f.band(r, TOP - 0.16, TOP, 0.14, TRIM); f.quad(SHEET, ...r.map(([a, b]) => [a, TOP, b]), [0, 1, 0]);
    for (const e of edges(r)) panel(on(e, e.len / 2), e.len / 2 - 0.5, 18.3, 18.98, SHADE, 0.07, 0.05);
  }
  // Under a wide saddle roof: parapets along the sides, and a glazed gable at each end over four small windows.
  const hall = rect(-6, 18.2, -7.9, 8.1), RIDGE = 22.7;
  f.walls(hall, DECK, TOP, WALL);
  for (const z of [-10.2, 10.4]) { const r = rect(-1.4, 13.8, z - 0.15, z + 0.15); f.walls(r, DECK, TOP - 0.15, WALL); f.band(r, TOP - 0.25, TOP - 0.12, 0.1, TRIM); f.quad(TRIM, ...r.map(([a, b]) => [a, TOP - 0.15, b]), [0, 1, 0]); }
  f.hip(-6, 18.2, -7.9, 8.1, TOP, RIDGE, SHEET, { over: 0.45, end: 0, wall: WALL });
  for (const [x, s] of [[18.2, 1], [-6, -1]]) {
    const G = face(x, 0.1, s, 0), c = 5.6, y0 = 20.15, y1 = 22.35, N = [s, 0, 0], h = (u) => y0 + (y1 - y0) * (1 - Math.abs(u) / c), bar = (u, v, u1, v1, t = 0.07) => { const l = Math.hypot(u1 - u, v1 - v), a = (-(v1 - v) / l) * t, b = ((u1 - u) / l) * t; f.quad(TRIM, G(u - a, v - b, 0.09), G(u + a, v + b, 0.09), G(u1 + a, v1 + b, 0.09), G(u1 - a, v1 - b, 0.09), N); };
    f.tri(GLASS, G(-c, y0, 0.04), G(c, y0, 0.04), G(0, y1, 0.04), N);
    bar(-c, y0, c, y0, 0.1); bar(-c, y0, 0, y1, 0.1); bar(0, y1, c, y0, 0.1); bar(-2.9, 21.15, 2.9, 21.15, 0.05);
    for (const u of [-3.9, -2.8, -1.7, -0.9, 0.9, 1.7, 2.8, 3.9]) bar(u, y0, u, h(u));
    for (const u of [-2.2, -0.55, 0.55, 2.2]) f.window(x, 0.1 - s * u, s, 0, 18.95, 0.86, 0.75, { ...LAMP, arch: 0.15, fw: 0.08, bars: [0, 0], lit: 0.3 });
  }
  const lantern = rect(4.2, 8.1, -1.95, 2.15);
  f.walls(lantern, 21.3, 23.05, SHEET); f.band(lantern, 22.85, 23.05, 0.16, SHEET); for (const e of edges(lantern)) f.grid(e, 22.2, 22.75, 0.35, 3, JOINT, 0.05);
  f.hip(4.2, 8.1, -1.95, 2.15, 23.05, 23.9, SHEET, { over: 0.2 }); p.cyl(0.25, 0.4, 0.2, 8, SHEET, 6.15, 23.95, 0.1); p.ball(0.24, C.gold, 6.15, 24.3, 0.1);
  for (const x of [0.5, -4]) p.box(0.9, 0.8, 0.5, SHEET, x, RIDGE + 0.1, 0.1);

  // Back: twin windows above the annex, which has one floor, a flat roof, small windows high up and the gate for the scenery.
  for (const z of [-7.1, -1.9, 0, 1.9, 7.1]) midWindow([-17.7, 0.2 + z, -1, 0]);
  for (const z of [-7.1, 0, 7.1]) for (const k of [-1, 0, 1]) f.window(-17.7, 0.2 + z + k * 1.36, -1, 0, 10.3, 0.95, 1.9, { ...LAMP, arch: true, fw: 0.11, bars: [1, 2] });
  strip(back, 0.5); strip(back, back.len - 0.5);
  for (const r of [ANNEX, DOCK]) { ground(r); f.quad(FLAT, ...p.grow(r, 0.2).map(([x, z]) => [x, 5.41, z]), [0, 1, 0]); }
  const [an, , as] = edges(ANNEX), dock = edges(DOCK)[3];
  for (const e of [an, as]) {
    for (const t of [2, 5, 8, 11]) f.window(...on(e, t), 3.4, 1, 0.4, { ...LAMP, fw: 0.06, bars: [1, 0] });
    f.window(...on(e, 3.4), 0.02, 1.1, 2.2, { glass: DOOR, frame: LOW, fw: 0.08, bars: [1, 1] });
  }
  for (const z of [-7.4, -5.1, -3.1, 3.1, 5.1, 7.4]) f.window(-27.9, z, -1, 0, 1.9, 1.25, 1.8, { ...LAMP, fw: 0.08, bars: [1, 2] });
  f.window(...on(dock, dock.len / 2), 0.05, 3.3, 3.8, { glass: DOOR, frame: LOW, fw: 0.12, bars: [3, 1] });
  p.block(-16.6, -13.4, EAVE + 0.6, 17.6, -4.4, -0.9, SHEET); p.block(-16, -13.8, EAVE + 0.6, 16.4, 1.2, 3.6, SHEET);
}
