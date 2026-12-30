// Norges Hus on Skånegatan, the Norwegian seamen's church (Blakstad and Munthe-Kaas, 1958): sand-coloured plaster on a plinth of dark granite, roofs of large uneven slabs of slate under copper ridges,
// a bell tower, porches and cornice of tarred wood. Outline, eaves and the heights of the lower roofs: the city's base map. Slabs, ridges, tower and chimney: its aerial photo of 2025.
// Tower, porches, windows and colours are read off four photographs, from the south-west, the west, the garden and the steps in the north-west; the ridge and the tower are measured in them, to about half a metre.
// Guesses: the tip of the spire, which no picture shows, the number of windows in the long wing, and the north gable. See docs/reference/norges-hus.md.
// Local frame: x along the church to the east, z south, from the south-west corner of its eaves. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { along, field, ledge, range, UP, DOWN } from './boards.js';
import { at, edges, rect } from './facade.js';

const PLASTER = paint('#afa390', 'ochre'), SOCLE = paint('#595c5c', 'granite'), TAR = paint('#292829', 'wood'), BEAM = paint('#252526', 0), SHINGLE = paint('#343537', 'slate'), COPPER = paint('#7a9a8c', 0);
const WHITE = paint('#e6e4dc', 0), SHEET = paint('#b9bbb4', 0), CHIMNEY = paint('#8b8781', 'step'), SLATE = paint('#3f3e3f', 0), IRON = paint('#222324', 0), BELL = paint('#6f5a35', 0), TREAD = paint('#75776f', 'step');
const SLABS = ['#68686a', '#717072', '#605e63', '#77706a', '#666b6d', '#6e6668', '#7c7065', '#5c5f62'].map((h) => paint(h, 0));
const SEA = 9, Y = (s) => s - SEA, EAVE = Y(13.55), RIDGE = Y(19), LOW = Y(12.4), IN = 0.45, W = 24.2, D = 10.4, MID = -D / 2, HIP = 4.4;
const frame = { frame: WHITE, bar: WHITE, fw: 0.09, out: 0.05 };

/** A die of its own, so that the slabs lie the same way every time. */
const dice = (n) => { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

/** A slope of slate: `a`-`b` its eaves and `d`-`c` its upper edge. The slabs lie in uneven rows, each on the one below, no two alike. */
function slope(f, a, b, c, d, roll) {
  const mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), len = (p, q) => Math.hypot(...p.map((v, i) => q[i] - v)), minus = (p, q) => p.map((v, i) => v - q[i]);
  const u = minus(b, a), v = minus(mix(d, c, 0.5), mix(a, b, 0.5)); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) * Math.sign(n[1]); n = n.map((q) => q / l);
  f.quad(SLATE, a, b, c, d, n);
  const rows = Math.max(1, Math.round(len(mix(a, b, 0.5), mix(d, c, 0.5)) / 0.5));
  for (let r = 0; r < rows; r++) {
    const [p0, p1, q0, q1] = [mix(a, d, r / rows), mix(b, c, r / rows), mix(a, d, (r + 1) / rows), mix(b, c, (r + 1) / rows)], wide = len(p0, p1), high = len(p0, q0) / 0.5;
    if (wide < 0.3) continue;
    for (let t = 0; t < wide - 0.05;) {
      const w = Math.min(wide - t, 0.36 + 0.5 * roll()), k0 = t / wide, k1 = (t + w - 0.025) / wide, m = k0 + (k1 - k0) * (0.25 + 0.5 * roll());
      const lift = (p, h) => p.map((q, i) => q + n[i] * h), on = (k, s, h) => lift(mix(mix(p0, p1, k), mix(q0, q1, k), s), h), sag = r ? 0.16 / high : 0, hex = SLABS[Math.floor(roll() * SLABS.length)];
      const A = on(k0, 0.3 * roll(), 0.05), M = on(m, -sag * roll(), 0.06), B = on(k1, 0.3 * roll(), 0.05), C = on(k1, 1, 0.012), E = on(k0, 1, 0.012);
      f.tri(hex, A, M, E, n); f.tri(hex, M, C, E, n); f.tri(hex, M, B, C, n);
      t += w;
    }
  }
}
/** Copper over a ridge or a hip. */
const cap = (p, a, b) => p.limb(a.map((v, i) => v + (i === 1 ? 0.03 : 0)), b.map((v, i) => v + (i === 1 ? 0.03 : 0)), 0.09, 0.09, COPPER, 5);
/** The dark board under the eaves with the gutter, and the boards seen from below, for the walls `E` standing IN inside the roof's edge. */
function eaves(f, E, y, high = 0.32) { for (const e of E) { const P = along(e); ledge(f, P, BEAM, -IN, e.len + IN, y - 0.13, y + 0.01, IN + 0.04, 0); ledge(f, P, TAR, 0, e.len, y - 0.13 - high, y - 0.13, 0.1); } }

/** A porch of tarred boards before a door: posts, closed sides, and a small roof of shingles on three sides. `y` = its floor. */
function porch(f, P, t, w, deep, y, eave, tip) {
  const V = (u, h, d) => P(t + u, h, d), h = w / 2, o = 0.22;
  for (const s of [-1, 1]) {
    f.quad(TAR, V(s * h, y, 0), V(s * h, y, deep), V(s * h, eave, deep), V(s * h, eave, 0), P.u.map((v) => v * s)); f.quad(TAR, V(s * (h - 0.12), y, 0), V(s * (h - 0.12), y, deep), V(s * (h - 0.12), eave, deep), V(s * (h - 0.12), eave, 0), P.u.map((v) => -v * s));
    ledge(f, P, BEAM, t + s * (h - 0.14) - 0.16, t + s * (h - 0.14) + 0.16, y, eave, deep + 0.06, deep - 0.2);
    f.quad(SHINGLE, V(s * (h + o), eave, 0), V(s * (h + o), eave, deep + o), V(0, tip, deep * 0.35), V(0, tip, 0), [P.u[0] * s, 1, P.u[2] * s]);
  }
  f.tri(SHINGLE, V(-h - o, eave, deep + o), V(h + o, eave, deep + o), V(0, tip, deep * 0.35), [P.n[0], 1, P.n[2]]);
  ledge(f, P, BEAM, t - h, t + h, eave - 0.24, eave, deep + 0.05, deep - 0.12);
  f.quad(BEAM, V(-h - o, eave - 0.02, 0), V(h + o, eave - 0.02, 0), V(h + o, eave - 0.02, deep + o), V(-h - o, eave - 0.02, deep + o), DOWN);
  ledge(f, P, COPPER, t - h - o, t + h + o, eave - 0.05, eave + 0.01, deep + o + 0.02, deep + o - 0.04);
}

/** The bell tower that rides on the ridge: an open storey on four posts with crosses in the long sides, a gabled roof, a shaft and a spire of shingles. */
function tower(p, f, x, z) {
  const beam = (P, ...q) => { ledge(f, P, ...q); f.quad(q[0], P(q[1], q[3], q[6]), P(q[2], q[3], q[6]), P(q[2], q[4], q[6]), P(q[1], q[4], q[6]), P.n.map((v) => -v)); }; // seen from inside too, through the opening opposite
  const a = 1.15, b = 1.35, foot = Y(17), sill = Y(19.9), eave = Y(21.2), top = Y(23.4), V = (u, h, w) => [x + u, h, z + w];
  for (const s of [-1, 1]) for (const k of [-1, 1]) f.walls(rect(x + s * a - 0.15, x + s * a + 0.15, z + k * b - 0.15, z + k * b + 0.15), foot, eave - 0.2, BEAM);
  const E = edges(rect(x - a, x + a, z - b, z + b));
  for (const e of E) {
    const P = along(e), m = e.len / 2; beam(P, TAR, 0, e.len, sill - 0.28, sill, 0.08, -0.08); beam(P, TAR, 0, e.len, eave - 0.45, eave - 0.18, 0.08, -0.08);
    if (Math.abs(e.n[0]) > 0.9) { beam(P, TAR, m - 0.17, m + 0.17, sill, eave, 0.09, -0.09); continue; }
    for (const [t0, t1] of [[0.15, e.len - 0.15], [e.len - 0.15, 0.15]]) p.limb(P(t0, Y(18.9), 0), P(t1, eave - 0.2, 0), 0.09, 0.09, BEAM, 4);
    beam(P, TAR, 0, e.len, Y(18.7), Y(18.95), 0.08, -0.08);
  }
  p.ball(0.42, BELL, x, sill + 0.55, z);
  f.quad(BEAM, V(-a, eave - 0.02, -b), V(a, eave - 0.02, -b), V(a, eave - 0.02, b), V(-a, eave - 0.02, b), DOWN);
  const o = 0.55, q = 0.5, k = (top - eave) / b, low = eave - q * k;
  for (const s of [-1, 1]) {
    f.tri(TAR, V(s * a, eave, -b), V(s * a, eave, b), V(s * a, top, 0), [s, 0, 0]);
    f.quad(SHINGLE, V(-a - o, low, s * (b + q)), V(a + o, low, s * (b + q)), V(a + o, top, 0), V(-a - o, top, 0), [0, 1, s]);
    f.quad(BEAM, V(-a - o, low - 0.05, s * (b + q)), V(a + o, low - 0.05, s * (b + q)), V(a + o, top - 0.05, 0), V(-a - o, top - 0.05, 0), [0, -1, -s]);
    for (const g of [-1, 1]) f.quad(BEAM, V(g * (a + o), low - 0.2, s * (b + q)), V(g * (a + o), low + 0.06, s * (b + q)), V(g * (a + o), top + 0.08, 0), V(g * (a + o), top - 0.2, 0), [g, 0, 0]);
  }
  const box = (r) => rect(x - r, x + r, z - r, z + r), up = Y(24);
  f.walls(box(0.88), eave + 0.6, up, SHINGLE); f.band(box(0.88), up - 0.16, up, 0.2, BEAM); f.slope(box(1.1), box(0.05), up, Y(26.6), SHINGLE); p.limb([x, Y(26.5), z], [x, Y(27.1), z], 0.03, 0.02, IRON, 4);
}

function build(p, f, drop) {
  const foot = -drop, roll = dice(1958), S = (...q) => slope(f, ...q, roll), plinth = Y(9.4);
  /** Walls of plaster on their plinth. */
  const walls = (ring, top, base = plinth) => { f.walls(ring, foot, top, PLASTER); f.band(ring, foot, base, 0.03, SOCLE); return edges(ring); };
  const face = (E, x, z) => E.reduce((m, e) => (e.n[0] * x + e.n[1] * z > m.n[0] * x + m.n[1] * z ? e : m));
  /** A window in wall `e` at the local x or z of its middle. */
  const win = (e, q, s, w, h, o = {}) => { const k = Math.abs(e.n[0]) > 0.5 ? 1 : 0, t = Math.abs(q - e.a[k]); f.window(...at(e, t), ...e.n, Y(s), w, h, { ...frame, ...o }); };

  // The church: a hipped roof, steeper than the rest.
  const main = walls(rect(IN, W - IN, -D + IN, -IN), EAVE), [west, south] = [face(main, -1, 0), face(main, 0, 1)];
  eaves(f, main, EAVE);
  const A = [0, EAVE, 0], B = [W, EAVE, 0], C = [W, EAVE, -D], E0 = [0, EAVE, -D], R0 = [HIP, RIDGE, MID], R1 = [W - HIP, RIDGE, MID];
  S(A, B, R1, R0); S(C, E0, R0, R1); S(E0, A, R0, R0); S(B, C, R1, R1);
  for (const [a, b] of [[R0, R1], [A, R0], [E0, R0], [B, R1], [C, R1]]) cap(p, a, b);
  for (const z of [MID - 2.75, MID + 2.75]) win(west, z, 10.5, 0.36, 1);
  win(south, 2.6, 10.5, 0.36, 1.1); win(south, 7.4, 10.2, 2.3, 2.35, { bars: [2, 1], thick: 0.05, fw: 0.1 }); win(south, 19, 10.3, 1.2, 1.6, { bars: [1, 1] });
  f.drain(south, 0.25, foot, EAVE - 0.2, { hex: IRON }); f.drain(south, 11.6, foot, EAVE - 0.2, { hex: IRON });
  for (const [e, t, w, deep, floor, eave, tip] of [[west, Math.abs(MID - west.a[1]), 3, 1.15, Y(9.4), Y(11.8), Y(13)], [south, Math.abs(14.35 - south.a[0]), 3, 1.65, Y(9.55), Y(12.1), Y(13.4)]]) {
    const P = along(e); ledge(f, P, SOCLE, t - w / 2 - 0.1, t + w / 2 + 0.1, foot, floor, deep + 0.1); porch(f, P, t, w, deep, floor, eave, tip);
    f.window(...at(e, t), ...e.n, floor, 1.75, 2.1, { glass: TAR, bar: TAR, door: true, planks: true, frame: WHITE, fw: 0.07, out: 0.05, bars: [1, 0] });
    p.steps(...at(e, t, deep + 0.1), ...e.n, w, floor - 0.02, 0.05);
  }
  tower(p, f, 7.5, MID);
  // The ground rises towards the street in the east: from the porch on the plinth is a step higher there.
  const rise = (e, a, b, top) => { const k = Math.abs(e.n[0]) > 0.5 ? 1 : 0, [t0, t1] = [Math.abs(a - e.a[k]), Math.abs(b - e.a[k])].sort((q, w) => q - w); ledge(f, along(e), SOCLE, t0, t1, foot, top, 0.04); };
  rise(south, 15.8, W - IN + 0.04, Y(9.95)); rise(face(main, 1, 0), -2, -IN + 0.04, Y(9.95));
  { const x = 15.6, z = -D + 0.1, r = rect(x - 0.65, x + 0.65, z - 0.45, z + 0.45); f.walls(r, Y(12.6), Y(18.7), CHIMNEY); f.band(r, Y(18.6), Y(18.75), 0.06, CHIMNEY); f.quad(BEAM, ...r.map(([a, b]) => [a, Y(18.72), b]), UP); f.band(r, Y(13.5), Y(13.75), 0.05, COPPER); }

  // The lower rooms north-east of it, under one flatter slope round the corner, and the small hipped wing in the east.
  const X1 = 28.4, Z1 = -14.6, garden = walls(rect(17, X1 - IN, Z1 + IN, -8), LOW, Y(9.95)); eaves(f, garden.filter((e) => e.n[0] > 0.9 || e.n[1] < -0.9), LOW, 0.2);
  S([X1, LOW, Z1], [17.9, LOW, Z1], [17.9, EAVE, -D], [W, EAVE, -D]); S([X1, LOW, -8.4], [X1, LOW, Z1], [W, EAVE, -D], [W, EAVE, -8.4]); cap(p, [X1, LOW, Z1], [W, EAVE, -D]);
  f.tri(PLASTER, [17.95, LOW - 0.1, Z1 + 0.05], [17.95, LOW - 0.1, -D], [17.95, EAVE - 0.05, -D], [-1, 0, 0]); // its western end, over the eaves of the long wing
  const north = face(garden, 0, -1), east = face(garden, 1, 0);
  for (const x of [26, 22.6]) win(north, x, 10.3, 1.35, 1.3, { bars: [1, 1] });
  win(north, 19.3, 9.77, 1.1, 2.1, { bars: [1, 1] }); win(east, -11.5, 10.3, 1.35, 1.3, { bars: [1, 1] });
  f.block(22.65, Z1 + IN, 0, -1, 10, foot, Y(9.72), 2.7, TREAD);
  { const q = rect(17.9, 27.4, -16.8, Z1 + 0.1), y = Y(12.05); f.walls(q, y - 0.16, y, WHITE); f.quad(SHEET, ...q.map(([a, b]) => [a, y, b]), UP); f.quad(WHITE, ...q.map(([a, b]) => [a, y - 0.16, b]), DOWN); for (const x of [18.6, 21.5, 24.4, 27.2]) f.walls(rect(x - 0.05, x + 0.05, -16.7, -16.6), Y(9.72), y - 0.16, WHITE); }
  const e0 = -8.45, e1 = -2, X2 = 29.2, m = (e0 + e1) / 2, up = Y(16.9), side = walls(rect(22, X2 - IN, e0 + IN, e1 - IN), EAVE, Y(10.05)); eaves(f, side.filter((e) => e.n[0] > -0.9), EAVE);
  S([21, EAVE, e1], [X2, EAVE, e1], [X2 - 3.3, up, m], [21, up, m]); S([X2, EAVE, e0], [21, EAVE, e0], [21, up, m], [X2 - 3.3, up, m]); S([X2, EAVE, e1], [X2, EAVE, e0], [X2 - 3.3, up, m], [X2 - 3.3, up, m]);
  for (const [a, b] of [[[21, up, m], [X2 - 3.3, up, m]], [[X2, EAVE, e1], [X2 - 3.3, up, m]], [[X2, EAVE, e0], [X2 - 3.3, up, m]]]) cap(p, a, b);
  win(face(side, 1, 0), m, 10.3, 1.35, 1.3, { bars: [1, 1] });
  { const y = Y(12.23), q = rect(23.2, 28.3, -2.2, 0.95), box = walls(rect(24.1, 28, -2.6, 0.6), y - 0.1, Y(10.05)); f.walls(q, y - 0.12, y, BEAM); f.quad(SHEET, ...q.map(([a, b]) => [a, y, b]), UP); f.quad(BEAM, ...q.map(([a, b]) => [a, y - 0.12, b]), DOWN); win(face(box, 0, 1), 26.6, 10.5, 0.8, 1.1, { bars: [1, 0] }); }

  // The long wing to the north, and the taller house at its end.
  const L0 = 3.4, L1 = 17.9, TOP = Y(15.25), M = 10.65, Z2 = -29.5, Z3 = -39.5, T0 = 5.4, T1 = 20.1, MT = 11.1, HIGH = Y(17.35), Z4 = -43.4, Z5 = -38.2;
  const wing = walls(rect(L0 + IN, L1 - IN, Z3, -D + 1), LOW, Y(9.2)), street = face(wing, -1, 0), yard = face(wing, 1, 0);
  eaves(f, [street, yard], LOW, 0.12);
  S([L0, LOW, Z2], [L0, LOW, -8], [M, TOP, -8], [M, TOP, Z2]); S([L1, LOW, -8], [L1, LOW, Z2], [M, TOP, Z2], [M, TOP, -8]); cap(p, [M, TOP, -8.6], [M, TOP, Z2]);
  { const k = (TOP - LOW) / (M - L0), y = LOW + (T0 + IN - L0) * k; S([L0, LOW, Z3], [L0, LOW, Z2], [T0 + IN, y, Z2], [T0 + IN, y, Z3]);
    f.quad(PLASTER, [L0 + IN, LOW - 0.02, Z3], [T0 + IN, LOW - 0.02, Z3], [T0 + IN, y - 0.03, Z3], [L0 + IN, LOW + IN * k - 0.03, Z3], [0, 0, -1]); } // its northern end
  for (const i of range(6)) win(street, -11.6 - i * 0.72, 9.75, 0.52, 2, { bars: [0, 2] });
  for (const z of [-18.6, -21.8, -25, -28.2, -31.4]) {
    win(street, z, 9.75, 0.75, 2.1, { bars: [1, 2] }); win(street, z, z > -20 ? 8.86 : 8.72, 0.7, 0.3, { bars: [1, 0], fw: 0.05 });
    const P = along(street), t = Math.abs(z - street.a[1]); for (const h of [0.35, 0.7]) p.limb(P(t - 0.45, Y(9.75) + h, 0.14), P(t + 0.45, Y(9.75) + h, 0.14), 0.015, 0.015, IRON, 4);
  }
  { const t = Math.abs(-37.6 - street.a[1]), P = along(street), y = Y(9.7); f.window(...at(street, t), ...street.n, y, 1.1, 2.1, { ...frame, glass: TAR, bar: TAR, door: true, bars: [1, 1] }); ledge(f, P, TREAD, t - 0.9, t + 0.9, foot, y, 1.3); p.steps(...at(street, t, 1.3), ...street.n, 1.8, y - 0.02, 0.1); }
  const tall = walls(rect(T0 + IN, L1 - IN, Z4 + IN, Z2 - 0.05), Y(14.67), Y(9.2)), end = walls(rect(L1 - 1, T1 - IN, Z4 + IN, Z5 - IN), Y(13.95), Y(9.2)), W0 = Y(15.07), slant = (HIGH - Y(14.27)) / (T1 - MT);
  for (const [z, n, top] of [[Z4 + IN, -1, T1], [Z2 - 0.05, 1, L1]]) { // gables, up to just under the slabs
    const lo = Y(13.9), r = top - IN, y = HIGH - (r - MT) * slant - 0.06, l = HIGH - (MT - T0 - IN) * 0.4 - 0.06; f.quad(PLASTER, [T0 + IN, lo, z + n * 0.01], [MT, lo, z + n * 0.01], [MT, HIGH - 0.06, z + n * 0.01], [T0 + IN, l, z + n * 0.01], [0, 0, n]); f.quad(PLASTER, [MT, lo, z + n * 0.01], [r, lo, z + n * 0.01], [r, y, z + n * 0.01], [MT, HIGH - 0.06, z + n * 0.01], [0, 0, n]);
  }
  const E = (x) => HIGH - (x - MT) * slant, Z6 = Z2 + 0.2;
  { const z = Z5 - IN + 0.01, a = L1 - IN, b = T1 - IN; f.quad(PLASTER, [a, Y(13.9), z], [b, Y(13.9), z], [b, E(b) - 0.04, z], [a, E(a) - 0.04, z], [0, 0, 1]); }
  S([T0, W0, Z4], [T0, W0, Z6], [MT, HIGH, Z6], [MT, HIGH, Z4]); S([L1, E(L1), Z6], [L1, E(L1), Z5], [MT, HIGH, Z5], [MT, HIGH, Z6]); S([T1, E(T1), Z5], [T1, E(T1), Z4], [MT, HIGH, Z4], [MT, HIGH, Z5]); cap(p, [MT, HIGH, Z6], [MT, HIGH, Z4]);
  const tw = face(tall, -1, 0), te = face(tall, 1, 0), tn = face(tall, 0, -1);
  { const P = along(tw); field(f, P, PLASTER, 0, tw.len, Y(14.6), W0, 0); ledge(f, P, TAR, 0, tw.len, W0 - 0.14, W0, IN); for (const e of [te]) { const Q = along(e), y = E(L1) - 0.02; field(f, Q, PLASTER, 0, e.len, Y(14.6), y, 0); ledge(f, Q, TAR, 0, e.len, y - 0.14, y, IN); } const e = face(end, 1, 0), Q = along(e), y = E(T1) - 0.02; field(f, Q, PLASTER, 0, e.len, Y(13.9), y, 0); ledge(f, Q, TAR, 0, e.len, y - 0.14, y, IN); }
  for (const z of [-32, -35.5, -39]) win(tw, z, 13.7, 0.8, 0.85, { bars: [1, 0] });
  rise(yard, -39.5, -8, Y(9.5));
  for (const z of [-17.4, -20.8, -24.2, -27.6]) win(yard, z, 10.3, 1.35, 1.3, { bars: [1, 1] });
  for (const z of [-31.4, -34.8]) for (const y of [10.1, 12.8]) win(te, z, y, 1.35, 1.25, { bars: [1, 1] });
  for (const x of [8, 12, 16]) for (const y of [10.1, 12.8]) win(tn, x, y, 1.35, 1.25, { bars: [1, 1] });
}

export default [{ name: 'Norges Hus', at: [1155, 500], also: [[1148, 480]], origin: [1140.8, 508.9], heading: 7.13, sea: SEA, door: [0, MID], hall: true, solids: [rect(-0.8, IN, MID - 1.5, MID + 1.5), rect(2.5, 3.9, -38.5, -36.7)], build }];
