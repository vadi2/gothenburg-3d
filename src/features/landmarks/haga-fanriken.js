// Block 7 in Haga, Fänriken: four houses that the Dickson foundation built in 1859 and 1860, two long ones with their gables to Haga Nygata and two short ones between them.
// Known from the city museum's programme: years, two floors, red brick with details in yellow, saddle roofs.
// Read off a photo taken in Haga Nygata: the southern gable of the eastern house and, seen at a slant, the front and one gable of the southern one: red fields between piers of yellow-brown
// brick, the climbing row of teeth, the upright windows, the foot with its sloping top. See docs/reference/haga-nygata.md.
// Read off the city's aerial photo: fire walls, chimneys, the raised middles. Off its base map: the eaves and the steps in the yard, one at each door.
// Guesses: that every front goes on like those two, the slope of the roofs, how high the raised middles are, the doors themselves.
import { paint } from '../../core/landmark-kit.js';
import { front } from './haga-corners.js';
import { edge } from './linne-row.js';
import { at } from './school-jarntorget.js';

const RED = paint('#9c6d57', 'brick'), YELLOW = paint('#9c886a', 'brick'), SLOPE = paint('#8f7c5f', 'brick'), ROUGH = paint('#7d7870', 'rubble'), SHEET = paint('#666b70', 'copper'), RIM = paint('#4e5357', 'copper');
const SASH = paint('#6a3b31', 0), OAK = paint('#4d3a2e', 'wood'), DARK = paint('#25282b', 0), PIPE = paint('#2c2e30', 0), ZINC = paint('#868b8e', 0);
const UP = [0, 1, 0], DOWN = [0, -1, 0];
const FOOT = 1.2, EAVE = 8.05, RISE = 3.5, SILLS = [2.1, 5.25], TALL = 1.95, PROUD = 0.1, BAND = 1.2; // BAND: the yellow brick between the teeth and the roof, measured upright
const TOOTH = 0.26, HEAD = EAVE - 0.45, OUT = 0.35, TOP = EAVE + RISE;

// Corners in turn, against the clock on the map, from the north-west or, for the long houses, from the south-west, `doors` as in the base map, [x, z]. A long house has its raised middle to the street alone.
const HOUSES = [
  { name: 'west', ring: [[-745.8, 932.1], [-733.7, 934.8], [-720.8, 878.7], [-732.8, 875.9]], n: 20, middle: [3], doors: [[-730.6, 921.2], [-726.3, 902.6], [-723, 888.6]] },
  { name: 'east', ring: [[-700.3, 942.8], [-688.3, 945.7], [-674.9, 889.8], [-686.8, 886.9]], n: 20, middle: [1], doors: [[-698.4, 934.9], [-693.8, 915.5], [-689.2, 896.2]] },
  { name: 'south', ring: [[-723.6, 924.7], [-726.5, 936.7], [-707.5, 941.1], [-704.8, 929.2]], n: 8, middle: [1, 3], doors: [[-714.1, 927]], blank: true },
  { name: 'north', ring: [[-713.2, 880.5], [-716, 892.5], [-697.3, 896.9], [-694.4, 884.8]], n: 8, middle: [1, 3], doors: [[-704, 895.3]], blank: true },
];
export default HOUSES.map(({ name, ring, ...h }) => {
  const O = ring[0], from = ([x, z]) => [x - O[0], z - O[1]], R = ring.map(from), doors = h.doors.map(from);
  return { name: `Haga, brick house of 1860, ${name}`, at: [0, 1].map((k) => ring.reduce((s, c) => s + c[k], 0) / 4), origin: O, heading: 0, door: doors[0], build: (p, f, drop) => house(p, f, drop, R, { ...h, doors }) };
});

function house(p, f, drop, R, { n, middle, doors, blank }) {
  const E = R.map((a, i) => edge(a, R[(i + 1) % 4])), V = ([x, z], y) => [x, y, z], N = (e, s = 1) => [e.n[0] * s, 0, e.n[1] * s], along = (e, s) => [-e.n[1] * s, 0, e.n[0] * s];
  const on = (e) => (t, y, d = 0) => { const [x, z] = at(e, t); return [x + e.n[0] * d, y, z + e.n[1] * d]; };
  const glass = (F, t, y, w = 1.02, h = TALL, more) => { F.window(t, y, w, h, { frame: SASH, bar: SASH, fw: 0.05, out: 0.01, bars: [1, 2], lit: 0.4, depth: 0.2, ...more }); F.block(t, w + 0.34, y - 0.24, y - 0.05, 0.15, SLOPE); };
  const cellar = (e, t) => { const P = on(e), y = Math.max(0.42, p.ground(...at(e, t)) + 0.25); if (y < 0.7) f.quad(DARK, P(t - 0.17, y, 0.145), P(t + 0.17, y, 0.145), P(t + 0.17, y + 0.5, 0.145), P(t - 0.17, y + 0.5, 0.145), N(e)); };
  /** Teeth hanging from the yellow band between a and b, whose lower edge has the height `line(t)`. */
  const teeth = (F, a, b, line) => { const k = Math.round((b - a) / 0.32), w = (b - a) / k; for (let i = 0; i < k; i++) { const t = a + w * (i + 0.5), y = line(t); F.block(t, 0.15, y - TOOTH, y + 0.12, PROUD, YELLOW); } };
  /** Yellow brick in front of the wall, between the lines `low` and `high`, from a to b. */
  const band = (e, a, b, low, high) => { const P = on(e); f.quad(YELLOW, P(a, low(a), PROUD), P(b, low(b), PROUD), P(b, high(b), PROUD), P(a, high(a), PROUD), N(e)); f.quad(YELLOW, P(a, low(a), PROUD), P(b, low(b), PROUD), P(b, low(b)), P(a, low(a)), DOWN); };

  f.band(R, -drop, 0.25, 0.18, ROUGH); f.band(R, 0.25, FOOT, 0.14, YELLOW); f.slope(p.grow(R, 0.14), R, FOOT, FOOT + 0.2, SLOPE); f.walls(R, 0.2, EAVE, RED);

  // The two gables: a pier in the middle, one at each corner, two windows to a field on both floors. The short houses have a single red field without windows there.
  const roofAt = (e) => (t) => TOP - (RISE * Math.abs(t - e.len / 2)) / (e.len / 2);
  for (const e of [E[0], E[2]]) {
    const F = front(f, e), L = e.len, m = L / 2, P = on(e), roof = roofAt(e), low = (t) => roof(t) - BAND, side = blank ? 3.4 : 1.25, mid = blank ? 0 : 0.45;
    f.tri(RED, P(0, EAVE), P(L, EAVE), P(m, TOP), N(e));
    for (const [s, a, b] of [[-1, side, m - mid], [1, m + mid, L - side]]) {
      band(e, a, b, low, roof); teeth(F, a, b, low);
      const c = s < 0 ? (side - PROUD) / 2 : L - (side - PROUD) / 2, o = s < 0 ? -PROUD : L + PROUD, i = s < 0 ? side : L - side, q = [[o, FOOT], [i, FOOT], [i, roof(i)], [s < 0 ? 0 : L, EAVE], [o, EAVE]].map(([t, y]) => P(t, y, PROUD));
      for (let k = 1; k < 4; k++) f.tri(YELLOW, q[0], q[k], q[k + 1], N(e)); // the corner pier, up to the slope
      f.quad(YELLOW, P(i, FOOT), P(i, FOOT, PROUD), P(i, low(i), PROUD), P(i, low(i)), along(e, s < 0 ? -1 : 1)); if (blank) continue;
      for (const k of [0.29, 0.73]) { const t = a + (b - a) * k; for (const y of SILLS) glass(F, t, y); cellar(e, t); }
      glass(F, m + s * 1.05, 9.95, 0.46, 0.66, { bars: [0, 0], lit: 0.2, proud: PROUD }); cellar(e, c);
    }
    if (mid) F.block(m, 2 * mid, FOOT, TOP - 0.4, PROUD + 0.03, YELLOW);
    // Stepped courses under the edge of the roof.
    for (const [y0, y1, d] of [[0.42, 0.2, 0.16], [0.24, 0, 0.23]]) for (const [a, b] of [[-0.1, m], [m, L + 0.1]]) { f.quad(SLOPE, P(a, roof(a) - y0, d), P(b, roof(b) - y0, d), P(b, roof(b) - y1, d), P(a, roof(a) - y1, d), N(e)); f.quad(SLOPE, P(a, roof(a) - y0, d), P(b, roof(b) - y0, d), P(b, roof(b) - y0, 0), P(a, roof(a) - y0, 0), DOWN); }
  }

  // The long fronts: one window to a field, teeth across the top of each, and over two fields a raised part with a gable of its own.
  const cross = [];
  for (const i of [1, 3]) {
    const e = E[i], F = front(f, e), L = e.len, end = 0.9, w = (L - 2 * end) / n, x = (k) => end + w * k, tall = middle.includes(i), m = n / 2, inMid = (k) => tall && (k === m - 1 || k === m);
    const way = new Map(doors.map((d) => [d, (d[0] - e.a[0]) * e.n[0] + (d[1] - e.a[1]) * e.n[1]]).filter(([, out]) => out > -2.5).map(([d]) => [Math.min(n - 1, Math.max(0, Math.floor((((d[0] - e.a[0]) * (e.b[0] - e.a[0]) + (d[1] - e.a[1]) * (e.b[1] - e.a[1])) / L - end) / w))), d]));
    for (const s of [0, 1]) F.block(s ? L - (end - PROUD) / 2 : (end - PROUD) / 2, end + PROUD, FOOT, EAVE, PROUD, YELLOW);
    for (let k = 1; k < n; k++) F.block(x(k), 0.46, FOOT, tall && Math.abs(k - m) < 2 ? EAVE + 1 : EAVE - 0.2, PROUD, YELLOW);
    for (let k = 0; k < n; k++) {
      const c = x(k + 0.5), a = x(k) + 0.23, b = x(k + 1) - 0.23, head = inMid(k) ? EAVE + 0.7 : HEAD; teeth(F, a, b, () => head);
      if (!inMid(k)) band(e, a, b, () => head, () => EAVE);
      glass(F, c, SILLS[1]);
      if (!way.has(k)) { glass(F, c, SILLS[0]); cellar(e, c); continue; }
      const sill = Math.max(0.3, p.ground(...on(e)(c, 0, 1.2).filter((_, j) => j !== 1)) + 0.45); // three steps up, as in the base map
      F.block(c, 1.66, -drop, 3.15, 0.15, YELLOW); F.window(c, sill, 1.1, 2.95 - sill, { frame: SASH, fw: 0.06, out: 0.02, glass: OAK, bar: OAK, bars: [1, 2], door: true, panes: true, depth: 0.12, proud: 0.15 });
      const [sx, sz] = at(e, c); p.steps(sx + e.n[0] * 0.15, sz + e.n[1] * 0.15, ...e.n, 1.7, sill, 0.8);
    }
    const bits = tall ? [[0, x(m - 1) - 0.23], [x(m + 1) + 0.23, L]] : [[0, L]];
    for (const [a, b] of bits) { F.block((a + b) / 2, b - a, EAVE - 0.26, EAVE - 0.12, 0.17, SLOPE); F.block((a + b) / 2, b - a, EAVE - 0.12, EAVE + 0.02, 0.25, SLOPE); }
    for (const t of [0.35, L - 0.35, ...(n > 10 ? [L * 0.335, L * 0.665] : [])]) { F.drain(t, 1.9, EAVE - 0.1, PIPE, PROUD + 0.02); F.drain(t, -drop, 1.9, ZINC, PROUD + 0.05); }
    if (tall) cross.push([e, F, x(m - 1) - 0.23, x(m + 1) + 0.23]);
  }

  // Roof: two slopes of grey sheet, a rim round them.
  const D = 0.3, half = E[0].len / 2, k = RISE / half, ends = [at(E[0], half), at(E[2], half)], ridge = [E[0], E[2]].map((e, i) => V([ends[i][0] + e.n[0] * D, ends[i][1] + e.n[1] * D], TOP + 0.08));
  for (const [e, q0, q1] of [[E[1], ridge[0], ridge[1]], [E[3], ridge[1], ridge[0]]]) {
    const P = on(e), y = EAVE + 0.08 - OUT * k, a = P(-D, y, OUT), b = P(e.len + D, y, OUT), lower = (q) => [q[0], q[1] - 0.14, q[2]];
    f.quad(SHEET, a, b, q1, q0, UP); f.quad(RIM, lower(a), lower(b), b, a, N(e)); f.quad(RIM, lower(a), lower(b), P(e.len + D, EAVE - 0.06), P(-D, EAVE - 0.06), DOWN);
    for (const [c, q, s] of [[a, q0, 1], [b, q1, -1]]) { f.quad(RIM, lower(c), lower(q), q, c, along(e, s)); const g = (v) => { const u = along(e, s); return [v[0] - u[0] * (D + 0.02), v[1] - 0.14, v[2] - u[2] * (D + 0.02)]; }; f.quad(RIM, lower(c), lower(q), g(q), g(c), DOWN); }
  }
  const spot = (t, d = 0) => { const [x, z] = [0, 1].map((j) => ends[0][j] + (ends[1][j] - ends[0][j]) * t); return [x + E[1].n[0] * d, z + E[1].n[1] * d]; };
  const long = E[1].len, axis = [(ends[1][0] - ends[0][0]) / long, (ends[1][1] - ends[0][1]) / long];
  for (const t of n > 10 ? [0.115, 0.205, 0.44, 0.545, 0.775, 0.855] : [0.44, 0.56]) { const [x, z] = spot(t, 0.4); f.chimney(x, z, TOP - 0.6, TOP + 1, 0.6, 0.85, YELLOW); }
  if (n > 10) for (const t of [0.333, 0.667]) for (const s of [-1, 1]) { // fire walls across the roof
    const Q = (d, up, j) => { const [x, z] = spot(t, s * d); return [x + axis[0] * j, TOP + 0.08 - d * k + up, z + axis[1] * j]; }, far = half + OUT, dir = (j) => [axis[0] * j, 0, axis[1] * j];
    f.quad(RIM, Q(0, 0.3, -0.18), Q(far, 0.3, -0.18), Q(far, 0.3, 0.18), Q(0, 0.3, 0.18), UP); for (const j of [-1, 1]) f.quad(RIM, Q(0, 0, 0.18 * j), Q(far, 0, 0.18 * j), Q(far, 0.3, 0.18 * j), Q(0, 0.3, 0.18 * j), dir(j)); f.quad(RIM, Q(far, -0.14, -0.18), Q(far, -0.14, 0.18), Q(far, 0.3, 0.18), Q(far, 0.3, -0.18), [E[1].n[0] * s, 0, E[1].n[1] * s]);
  }
  for (const [e, F, a, b] of cross) { // the raised middles
    const P = on(e), c = (a + b) / 2, Y = EAVE + 1.5, T = Y + 0.8, into = (y) => -(y - EAVE - 0.08) / k, h = (b - a) / 2, roof = (t) => T - (0.8 * Math.abs(t - c)) / h;
    f.quad(RED, P(a, EAVE - 0.3), P(b, EAVE - 0.3), P(b, EAVE + 0.8), P(a, EAVE + 0.8), N(e)); band(e, a, b, () => EAVE + 0.7, () => Y); f.tri(YELLOW, P(a, Y, PROUD), P(b, Y, PROUD), P(c, T, PROUD), N(e));
    for (const [t, s] of [[a, -1], [b, 1]]) {
      f.tri(YELLOW, P(t, EAVE - 0.3, PROUD), P(t, Y, PROUD), P(t, Y, into(Y)), along(e, -s)); f.tri(YELLOW, P(t, EAVE - 0.3, PROUD), P(t, Y, into(Y)), P(t, EAVE - 0.3, 0), along(e, -s));
      const o = t + s * 0.25, y = roof(o) + 0.08, H = T + 0.08, lip = 0.4;
      f.quad(SHEET, P(o, y, lip), P(c, H, lip), P(c, H, into(H)), P(o, y, into(y)), UP); f.quad(RIM, P(o, y - 0.14, lip), P(c, H - 0.14, lip), P(c, H, lip), P(o, y, lip), N(e)); f.quad(RIM, P(o, y - 0.14, lip), P(o, y - 0.14, into(y)), P(o, y, into(y)), P(o, y, lip), along(e, -s));
      f.quad(RIM, P(o, y - 0.14, lip), P(c, H - 0.14, lip), P(c, H - 0.14, 0), P(o, y - 0.14, 0), DOWN); f.quad(RIM, P(t, y - 0.14, 0), P(o, y - 0.14, 0), P(o, y - 0.14, into(y)), P(t, y - 0.14, into(y)), DOWN);
      for (const [y0, y1, d] of [[0.42, 0.2, 0.17], [0.24, 0, 0.26]]) { f.quad(SLOPE, P(t, roof(t) - y0, d), P(c, T - y0, d), P(c, T - y1, d), P(t, roof(t) - y1, d), N(e)); f.quad(SLOPE, P(t, roof(t) - y0, d), P(c, T - y0, d), P(c, T - y0, 0), P(t, roof(t) - y0, 0), DOWN); }
    }
  }
}
