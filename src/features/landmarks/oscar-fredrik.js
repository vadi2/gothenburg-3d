// Oscar Fredriks kyrka, 1893, Helgo Zettervall: striped red brick, a gable over every bay, light green copper on the small roofs and
// a tall spire of grey-green copper, and a slim turret on the ridge in new, still brown copper. The tower stands beside the choir, at the north-east corner. Walls after the map's outline and the
// church's own plan, heights and roofs read off photographs; +x is east, y = 0 the ground at the west door.
import { C, KIND, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const GREEN = paint('#8ab3ab', 'copper'), DARK = paint('#67766f', 'copper'), BROWN = paint('#877d74', 'copper'), SLATE = paint('#4a4f53', 'slate'), PATTERN = paint('#77796f', 'slate');
const RED = paint('#98705a', KIND.brick + 160), MOULD = paint('#5f3c33', 'brick'), SAND = paint('#d2c19c', 'step'), GRANITE = paint('#a8a396', 'granite');
const DOOR = paint('#44301f', 'wood'), LOUVRE = paint('#2a2d2b', 'wood'), DIAL = paint('#dfe0d9', 'smooth'), IRON = '#4d5552';

export default [
  { name: 'Oscar Fredriks kyrka', at: [-1166, 1180], origin: [-1166, 1180], heading: 9.5, door: [-33, 0.8], hall: true, build },
];

const MID = 0.45, EAVE = 10.4, RIDGE = 22, FOOT = -2.4; // granite below FOOT, where the hill falls away
const sq = (x, z, h) => rect(x - h, x + h, z - h, z + h);
const GLASS = { frame: SAND, fw: 0.24, bars: [2, 4], bar: SAND, point: true, lit: 1 };

/** Finial of the small gables: a stem with a cross of leaves. */
function finial(p, x, y, z, k, hex = GREEN) { p.cyl(0.03 * k, 0.09 * k, 1.5 * k, 5, hex, x, y + 0.75 * k, z); p.box(0.5 * k, 0.12 * k, 0.12 * k, hex, x, y + 0.95 * k, z); p.box(0.12 * k, 0.12 * k, 0.5 * k, hex, x, y + 0.95 * k, z); }

/** Gable on a wall point: brick, a broad copper coping, and a roof running `deep` metres back into the slope behind. */
function gable(p, f, x, z, nx, nz, half, y0, y1, deep, roof = GREEN, k = 1) {
  const P = (u, y, d) => [x + nz * u + nx * d, y, z - nx * u + nz * d], e = 0.28;
  f.tri(RED, P(-half, y0, 0.04), P(half, y0, 0.04), P(0, y1, 0.04), [nx, 0, nz]);
  for (const s of [-1, 1]) {
    const a = s * (half + 0.12), side = [nz * s, 1, -nx * s];
    f.quad(GREEN, P(a, y0, 0.22), P(0, y1 + 0.2, 0.22), P(0, y1 - e, 0.22), P(a - s * e, y0, 0.22), [nx, 0, nz]);
    f.quad(GREEN, P(a, y0, 0.22), P(0, y1 + 0.2, 0.22), P(0, y1 + 0.2, -0.3), P(a, y0, -0.3), side);
    f.tri(roof, P(a, y0, -0.3), P(0, y1 + 0.16, -0.3), P(0, y1 + 0.16, -deep), side);
  }
  finial(p, ...P(0, y1, 0.1), k);
}

/** Buttress in two steps with copper weatherings; with `top`, a brick pinnacle with a green spire on it. */
function buttress(p, f, x, z, nx, nz, w, d, y1, top = 0) {
  const P = (u, y, q) => [x + nz * u + nx * q, y, z - nx * u + nz * q], h = w / 2 + 0.06, m = y1 * 0.5;
  f.block(x, z, nx, nz, w + 0.3, -9, FOOT, d + 0.2, GRANITE); f.block(x, z, nx, nz, w, FOOT, m, d, RED); f.block(x, z, nx, nz, w, m, y1, d * 0.6, RED);
  for (const [y, rise, q0, q1] of [[y1, d * 0.9, 0, d * 0.7], [m, d * 0.7, d * 0.55, d * 1.08]]) {
    f.quad(GREEN, P(-h, y, q1), P(h, y, q1), P(h, y + rise, q0), P(-h, y + rise, q0), [nx, 1, nz]);
    for (const u of [-h, h]) f.tri(RED, P(u, y, q0), P(u, y, q1), P(u, y + rise, q0), [nz * u, 0, -nx * u]);
  }
  if (top) { const c = P(0, 0, d * 0.25); f.pinnacle(c[0], c[2], y1 - 0.4, top, 2.7, w * 0.85, RED, GREEN); }
}

function build(p, f, drop) {
  const wall = (r, eave, line = true) => { f.band(r, -drop, FOOT, 0.22, GRANITE); f.walls(r, FOOT, eave, RED); f.band(r, 1.9, 2.15, 0.12, SAND); if (line) f.band(r, eave - 0.3, eave, 0.22, GREEN); };
  nave(p, f, wall); transept(p, f, wall); choir(p, f, wall, drop); tower(p, f, drop); west(p, f, drop);
  // Turret over the crossing: a flared foot, an open lantern and a needle: mint green until 2017, new and brown since 2021.
  const x = 4.2, y = RIDGE - 1.2;
  p.cyl(1.15, 1.75, 2.6, 8, BROWN, x, y + 1.3, MID); p.cyl(1.35, 1.35, 0.3, 8, BROWN, x, y + 2.7, MID); p.cyl(0.62, 0.62, 3.2, 8, C.dark, x, y + 4.4, MID); p.cyl(1.4, 1.2, 0.35, 8, BROWN, x, y + 6.1, MID);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; p.box(0.2, 3.2, 0.2, BROWN, x + Math.cos(a) * 1.08, y + 4.4, MID + Math.sin(a) * 1.08); }
  p.cyl(0.05, 1.3, 12, 8, BROWN, x, y + 12.2, MID); p.ball(0.2, C.gold, x, y + 18.2, MID); finial(p, x, y + 18.1, MID, 1, C.gold);
}

function nave(p, f, wall) {
  const x0 = -26.5, x1 = 20.6, zn = -9.2, zs = 10.2;
  wall(rect(x0, x1, zn, zs), EAVE);
  f.hip(x0, x1, zn, zs, EAVE, RIDGE, SLATE, { over: 0.3, end: 0, wall: RED });
  const slope = (y, s) => (s < 0 ? zn - 0.3 : zs + 0.3) - (s * (y - EAVE) * 10) / (RIDGE - EAVE + 0.35); // z of the roof at height y
  for (const s of [-1, 1]) {
    const z = s < 0 ? zn : zs, line = (a, b, y, h) => f.quad(PATTERN, [a, y, slope(y, s) + s * 0.05], [b, y, slope(y, s) + s * 0.05], [b, y + h, slope(y + h, s) + s * 0.05], [a, y + h, slope(y + h, s) + s * 0.05], [0, 1, s]);
    for (const [y, h] of [[15.1, 0.12], [15.5, 0.3], [16.1, 0.12], [19.3, 0.12], [19.7, 0.3], [20.3, 0.12]]) line(x0, -2.2, y, h);
    for (let i = 0; i < 4; i++) { // bays between buttresses, each under its own gable
      const x = -20.1 + i * 4.25;
      f.window(x, z, 0, s, 2.9, 2.2, 7.9, { ...GLASS, fw: 0.3 }); gable(p, f, x, z, 0, s, 1.75, EAVE - 0.1, 14, 2.9);
      const w = 0.5, y = 17.2, o = slope(y, s); // copper vent on the slope above
      f.tri(C.dark, [x - w, y, o + s * 0.35], [x + w, y, o + s * 0.35], [x, y + 0.9, o + s * 0.35], [0, 0, s]);
      for (const e of [-1, 1]) f.quad(GREEN, [x + e * (w + 0.15), y - 0.1, o + s * 0.4], [x, y + 1.05, o + s * 0.4], [x, y + 1.05, slope(y + 1.05, s)], [x + e * (w + 0.15), y - 0.1, slope(y - 0.1, s)], [e, 1, 0]);
    }
    for (let i = 0; i < 5; i++) buttress(p, f, -22.25 + i * 4.25, z, 0, s, 0.8, 1.6, 9, 12.6);
    f.window(-24.6, z, 0, s, 3, 1.1, 3.2, { ...GLASS, bars: [1, 2] }); f.window(-24.6, z, 0, s, 7.4, 1.1, 2, { ...GLASS, bars: [1, 1] });
  }
  p.box(x1 - x0 - 0.6, 0.35, 0.3, GREEN, (x0 + x1) / 2, RIDGE + 0.05, MID); finial(p, x0 + 0.1, RIDGE + 0.2, MID, 1.7);
}

function transept(p, f, wall) {
  const c = 4.2, half = 6;
  for (const s of [-1, 1]) {
    const z = s < 0 ? -14 : 14.3, inn = s < 0 ? -8 : 9, low = rect(-4.4, 12.6, Math.min(z - s * 0.9, inn), Math.max(z - s * 0.9, inn));
    wall(low, 8.4); f.quad(GREEN, [-4.7, 8.4, z - s * 0.7], [12.9, 8.4, z - s * 0.7], [12.9, 11.6, inn], [-4.7, 11.6, inn], [0, 1, 0]);
    const arm = rect(c - half, c + half, Math.min(z, 0), Math.max(z, 0));
    wall(arm, EAVE, false); f.hip(c - half, c + half, arm[0][1], arm[2][1], EAVE, RIDGE - 0.3, SLATE, { over: 0.25, end: 0, wall: RED });
    gable(p, f, c, z, 0, s, half - 0.2, EAVE, RIDGE - 0.2, 1, SLATE, 1.6);
    // The great window: five lights with a wheel of tracery in its head.
    f.window(c, z, 0, s, 3.2, 6.6, 13.2, { ...GLASS, fw: 0.42, bars: [4, 1], out: 0.2 });
    const o = z + s * 0.12, y = 11.4, R = 2.75, ring = (r0, r1, n) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2), P = (r, q) => [c + Math.cos(q) * r, y + Math.sin(q) * r, o]; f.quad(SAND, P(r0, a), P(r1, a), P(r1, b), P(r0, b), [0, 0, s]); } };
    ring(R - 0.22, R, 24); ring(0.55, 0.75, 12);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, [u, v] = [Math.cos(a), Math.sin(a)], P = (r, w) => [c + u * r - v * w, y + v * r + u * w, o]; f.quad(SAND, P(0.7, -0.07), P(R - 0.2, -0.07), P(R - 0.2, 0.07), P(0.7, 0.07), [0, 0, s]); }
    f.window(c, z, 0, s, 17.6, 0.9, 1.9, { ...GLASS, bars: [1, 1] });
    for (const x of [c - half, c + half]) { f.pinnacle(x, z - s * 0.4, -9, 14.6, 4, 1.5, RED, GREEN); f.band(sq(x, z - s * 0.4, 0.75), 14.1, 14.6, 0.12, SAND); }
    for (const x of [-3.2]) f.window(x, z - s * 0.9, 0, s, 3, 1.3, 4.2, { ...GLASS, bars: [1, 2] });
  }
  // Stair house on the south side, opposite the tower.
  const r = rect(12.2, 17.9, 9, 19); wall(r, 8.6); f.hip(12.2, 17.9, 9, 19, 8.6, 12.6, GREEN, { over: 0.25, end: 0, wall: RED }); gable(p, f, 15.05, 19, 0, 1, 2.75, 8.6, 12.6, 1);
  f.window(15.05, 19, 0, 1, 0.9, 1.9, 3.6, { point: true, glass: DOOR, frame: SAND, fw: 0.4, out: 0.2, bars: [1, 0] }); f.window(15.05, 19, 0, 1, 6, 1.1, 2.6, { ...GLASS, bars: [1, 1] });
  for (const z of [12.5, 16]) f.window(17.9, z, 1, 0, 3, 0.9, 3, { ...GLASS, bars: [1, 1] });
  p.steps(15.05, 19.1, 0, 1, 3, 0.9, 0.9);
}

function choir(p, f, wall, drop) {
  const x = 20.4, corner = (r, i) => { const a = -Math.PI / 2 + (i / 7) * Math.PI; return [x + Math.cos(a) * r, MID + Math.sin(a) * r]; }, ring = (r) => Array.from({ length: 14 }, (_, i) => corner(r, i));
  const low = ring(9.5), high = ring(7.1), HIGH = 12, PEAK = 26.5, up = ([a, b], y) => [a, y, b];
  f.band(low, -drop, FOOT, 0.22, GRANITE); f.walls(low, FOOT, 6.6, RED); f.band(low, 1.9, 2.15, 0.12, SAND); f.band(low, 6.3, 6.6, 0.25, GREEN);
  f.walls(high, 6, HIGH, RED); f.band(high, HIGH - 0.3, HIGH, 0.2, GREEN);
  const eave = ring(7.45), out = ring(9.8);
  for (let i = 0; i < 14; i++) {
    const k = (i + 1) % 14, m = [(eave[i][0] + eave[k][0]) / 2 - x, 1, (eave[i][1] + eave[k][1]) / 2 - MID];
    f.tri(SLATE, up(eave[i], HIGH), up(eave[k], HIGH), [x, PEAK, MID], m);
    const at = (t, r) => { const q = eave[r]; return [q[0] + (x - q[0]) * t, HIGH + (PEAK - HIGH) * t + 0.06, q[1] + (MID - q[1]) * t]; };
    for (const [a, b] of [[0.3, 0.33], [0.36, 0.38], [0.6, 0.63]]) f.quad(PATTERN, at(a, i), at(a, k), at(b, k), at(b, i), m);
    p.limb(up(eave[i], HIGH), [x, PEAK, MID], 0.09, 0.06, IRON, 5);
    if (i < 7) f.quad(GREEN, up(out[i], 6.6), up(out[k], 6.6), up(high[k], 8), up(high[i], 8), m);
  }
  p.ball(0.25, IRON, x, PEAK, MID); finial(p, x, PEAK, MID, 1.7, IRON);
  edges(high).slice(0, 7).forEach((e) => {
    const [a, b] = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
    f.window(a, b, ...e.n, 8.2, 1.9, 4.6, { ...GLASS, bars: [2, 2] }); gable(p, f, a, b, ...e.n, 1.5, HIGH - 0.1, 15, 1.7);
  });
  edges(low).slice(0, 7).forEach((e, i, all) => {
    f.row(e, 1, 2.6, 1.6, 3.2, { ...GLASS, bars: [1, 2] });
    if (!i) return;
    const n = all[i - 1].n, l = Math.hypot(n[0] + e.n[0], n[1] + e.n[1]), d = [(n[0] + e.n[0]) / l, (n[1] + e.n[1]) / l], q = corner(7.1, i);
    buttress(p, f, ...e.a, ...d, 0.8, 1.3, 5.6); f.pinnacle(q[0] + d[0] * 0.3, q[1] + d[1] * 0.3, 6.6, 13, 2.7, 0.75, RED, GREEN);
  });
}

function tower(p, f, drop) {
  const x = 14.65, z = -15.4, h = 3.35, SILL = 19, WAIST = 27, TOP = 33.6;
  const T = sq(x, z, h), U = sq(x, z, h - 0.35);
  f.band(T, -drop, FOOT, 0.25, GRANITE); f.walls(T, FOOT, WAIST, RED); f.walls(U, WAIST, TOP, RED); f.band(U, WAIST - 0.2, WAIST + 0.05, 0.4, RED);
  for (const y of [2, 12.6]) f.band(T, y, y + 0.25, 0.14, SAND);
  f.band(T, SILL - 0.25, SILL, 0.2, SAND); f.band(U, WAIST + 0.05, WAIST + 0.3, 0.12, SAND);
  f.band(U, TOP - 0.45, TOP - 0.1, 0.42, SAND); f.band(U, TOP - 0.1, TOP + 0.25, 0.62, GREEN);
  for (const e of edges(T)) {
    const [a, b] = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], [nx, nz] = e.n, P = (u, y, d) => [a + nz * u + nx * d, y, b - nx * u + nz * d];
    for (const s of [-1, 1]) { // the corners' buttresses, up to the bells, with broad green weatherings
      const c = P(s * (h - 0.62), 0, 0); buttress(p, f, c[0], c[2], nx, nz, 1.25, 1.5, 11.5); buttress(p, f, c[0], c[2], nx, nz, 1.2, 0.95, WAIST - 1.4);
      f.window(...[0, 2].map((i) => P(s * 0.72, 0, 0)[i]), nx, nz, SILL + 0.35, 0.95, 6.6, { point: true, glass: LOUVRE, frame: SAND, fw: 0.2, bars: [0, 12], bar: LOUVRE });
    }
    f.quad(GREEN, P(-2, SILL, 0.75), P(2, SILL, 0.75), P(2, SILL + 0.5, 0), P(-2, SILL + 0.5, 0), [nx, 1, nz]);
    // A square window set on its corner, in a ring of small round ones.
    f.quad(MOULD, P(0, 14.6, 0.05), P(1.5, 16.1, 0.05), P(0, 17.6, 0.05), P(-1.5, 16.1, 0.05), [nx, 0, nz]); f.quad(C.dark, P(0, 15.3, 0.08), P(0.8, 16.1, 0.08), P(0, 16.9, 0.08), P(-0.8, 16.1, 0.08), [nx, 0, nz]);
    for (const [u, v] of [[-0.95, 0.95], [0.95, 0.95], [-0.95, -0.95], [0.95, -0.95]]) p.disc(0.27, C.dark, a + nz * u, 16.1 + v, b - nx * u, nx, nz, 0.08);
    // Clock in a sunk panel, and a row of little arches under the spire.
    const o = -0.35, y = 30.2, D = (r, hex, d) => p.disc(r, hex, a + nx * o, y, b + nz * o, nx, nz, d);
    D(1.45, MOULD, 0.05); D(1.28, IRON, 0.08); D(1.16, DIAL, 0.11);
    for (let i = 0; i < 12; i++) { const q = (i / 12) * Math.PI * 2, [u, v] = [Math.sin(q), Math.cos(q)], R = (r, w) => P(u * r + v * w, y + v * r - u * w, o + 0.14); f.quad(C.gold, R(0.78, -0.06), R(0.78, 0.06), R(1.08, 0.06), R(1.08, -0.06), [nx, 0, nz]); }
    for (const [q, r] of [[1.15, 0.98], [4.0, 0.62]]) { const [u, v] = [Math.sin(q), Math.cos(q)], R = (d, w) => P(u * d + v * w, y + v * d - u * w, o + 0.17); f.quad(C.gold, R(-0.2, -0.07), R(-0.2, 0.07), R(r, 0.03), R(r, -0.03), [nx, 0, nz]); }
    for (let i = 0; i < 9; i++) { const u = -2.6 + i * 0.65; f.block(...[0, 2].map((k) => P(u, 0, o)[k]), nx, nz, 0.2, TOP - 1.5, TOP - 0.45, 0.24, SAND); }
    f.block(...[0, 2].map((k) => P(0, 0, o)[k]), nx, nz, 5.9, TOP - 0.85, TOP - 0.45, 0.3, SAND);
  }
  // North door at the tower's foot, under a gable, with a long flight of steps down to the street.
  f.window(x, z - h, 0, -1, 0.9, 2.2, 4, { point: true, glass: DOOR, frame: SAND, fw: 0.45, out: 0.3, bars: [1, 0] }); gable(p, f, x, z - h - 0.3, 0, -1, 2, 5.4, 8.6, 0.6); f.window(x, z - h, 0, -1, 9.2, 0.7, 2.2, { ...GLASS, bars: [0, 1] });
  p.steps(x, z - h - 0.1, 0, -1, 3.4, 0.9, 0.9);

  // The spire: eight-sided, steep, almost black; a spirelet on every corner and a hooded niche on every side.
  const r0 = 3.3, at = (t) => (t < 12 ? r0 - (t * (r0 - 2)) / 12 : 2 - ((t - 12) * 1.72) / 17), H = [0, 12, 29];
  p.cyl(r0, r0 + 0.55, 0.7, 8, DARK, x, TOP + 0.55, z);
  for (let i = 0; i < 2; i++) p.cyl(at(H[i + 1]), at(H[i]), H[i + 1] - H[i], 8, DARK, x, TOP + 0.9 + (H[i] + H[i + 1]) / 2, z);
  for (const t of [12, 20]) p.cyl(at(t) + 0.06, at(t) + 0.06, 0.14, 8, IRON, x, TOP + 0.9 + t, z);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, Q = (t) => [x + Math.cos(a) * at(t), TOP + 0.9 + t, z + Math.sin(a) * at(t)]; p.limb(Q(0), Q(12), 0.08, 0.07, IRON, 4); p.limb(Q(12), Q(29), 0.07, 0.05, IRON, 4); }
  const tip = TOP + 29.9;
  p.cyl(0.14, 0.28, 2.6, 8, DARK, x, tip + 1.2, z); p.cyl(0.03, 0.09, 4.6, 6, IRON, x, tip + 4.6, z);
  for (const [y, s] of [[-1.6, 0.62], [-0.6, 0.55], [0.4, 0.5], [1.4, 0.42], [3.4, 0.55], [4.6, 0.4]]) { p.box(2 * s, 0.09, 0.09, IRON, x, tip + y, z); p.box(0.09, 0.09, 2 * s, IRON, x, tip + y, z); }
  p.ball(0.17, C.gold, x, tip + 5.5, z); p.box(1.5, 0.07, 0.07, IRON, x, tip + 6.4, z); p.box(0.07, 0.07, 1.5, IRON, x, tip + 6.4, z); p.box(0.07, 1.3, 0.07, IRON, x, tip + 6.5, z);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const u = x + a * 2.45, v = z + b * 2.45;
    p.cyl(0.05, 0.98, 13, 4, DARK, u - a * 0.15, TOP + 6.9, v - b * 0.15); p.cyl(0.02, 0.05, 1.3, 4, IRON, u - a * 0.15, TOP + 13.9, v - b * 0.15); p.box(0.6, 0.06, 0.06, IRON, u - a * 0.15, TOP + 13.9, v - b * 0.15);
  }
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const d = 2.72, X = x + nx * d, Z = z + nz * d, P = (u, y, q) => [X + nz * u + nx * q, y, Z - nx * u + nz * q], y = TOP + 3.4;
    f.block(X, Z, nx, nz, 0.95, y - 0.25, y + 2.6, 0.42, DARK); f.quad(C.dark, P(-0.28, y, 0.44), P(0.28, y, 0.44), P(0.28, y + 2.1, 0.44), P(-0.28, y + 2.1, 0.44), [nx, 0, nz]);
    f.tri(DARK, P(-0.7, y + 2.4, 0.5), P(0.7, y + 2.4, 0.5), P(0, y + 4.4, 0.5), [nx, 0, nz]);
    for (const s of [-1, 1]) f.quad(DARK, P(s * 0.7, y + 2.4, 0.5), P(0, y + 4.4, 0.5), P(0, y + 4.4, -0.8), P(s * 0.7, y + 2.4, -0.4), [nz * s, 1, -nx * s]);
  }
}

function west(p, f, drop) {
  const x = -26.5;
  for (const z of [-6.2, 7.6]) { // two many-sided stair houses with slate caps
    p.cyl(2.75, 2.75, FOOT + drop, 8, GRANITE, -28.6, (FOOT - drop) / 2, z); p.cyl(2.55, 2.6, 13.4 - FOOT, 8, RED, -28.6, (13.4 + FOOT) / 2, z); p.cyl(2.75, 2.75, 0.4, 8, SAND, -28.6, 13.2, z);
    p.cyl(0.06, 2.85, 7.4, 8, SLATE, -28.6, 17.1, z); finial(p, -28.6, 20.7, z, 1.2);
    for (const y of [3, 7.4, 10.6]) f.window(-31, z, -1, 0, y, 0.6, 1.7, { ...GLASS, bars: [0, 0], fw: 0.14, out: 0.12 });
  }
  f.window(x, MID, -1, 0, 0.9, 2.8, 4.6, { point: true, glass: DOOR, frame: SAND, fw: 0.6, out: 0.5, bars: [1, 1] });
  // Rose window over the west door.
  const y = 12.4, R = 2.7, P = (r, a, d) => [x - d, y + Math.sin(a) * r, MID + Math.cos(a) * r];
  p.disc(R + 0.35, MOULD, x, y, MID, -1, 0, 0.05); p.disc(R, C.glass, x, y, MID, -1, 0, 0.08);
  for (let i = 0; i < 24; i++) { const [a, b] = [i, i + 1].map((k) => (k / 24) * Math.PI * 2); f.quad(SAND, P(R - 0.05, a, 0.14), P(R + 0.2, a, 0.14), P(R + 0.2, b, 0.14), P(R - 0.05, b, 0.14), [-1, 0, 0]); f.quad(SAND, P(0.7, a, 0.12), P(0.9, a, 0.12), P(0.9, b, 0.12), P(0.7, b, 0.12), [-1, 0, 0]); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, w = 0.07; f.quad(SAND, P(0.85, a - w / 0.85, 0.12), P(0.85, a + w / 0.85, 0.12), P(R, a + w / R, 0.12), P(R, a - w / R, 0.12), [-1, 0, 0]); }
  gable(p, f, x, MID, -1, 0, 9.4, EAVE, RIDGE, 0.6, SLATE, 0.1);
  p.steps(x - 0.6, MID, -1, 0, 5, 0.9, 1);
}
