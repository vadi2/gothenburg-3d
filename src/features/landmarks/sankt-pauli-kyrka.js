// Sankt Pauli kyrka of 1880-1882 on the hill at Redbergslid (Adrian Crispin Peterson): red brick with friezes of teeth and stepped arches, green copper on every roof, four
// corner houses under low pyramids, a round apse, and before the west front a tower with clock gables, four thin turrets and an eight-sided spire over a lantern.
// Plan: the contours of the city's survey, which are symmetrical about the axis within 0.1 m, laid on the map's outline (1.3 m further south-east), where the paths are. Heights: a camera laid over a photo on the parish's page (looked at only); its
// eaves agree with the survey's. Roofs: the city's aerial photo of 2025. The photo shows the west front and the north side: the south side is taken to be the same, and the
// windows of the apse, the eastern houses and the low annex are a guess.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';

const BRICK = paint('#9c5e4c', 'brick'), RED = paint('#8f5040', 0), STONE = paint('#b9b3a6', 'granite'), SILL = paint('#cdc7ba', 0), COPPER = paint('#8dbfa9', 'copper'), EDGE = paint('#6f9f8d', 0);
const BAR = paint('#cfd3cf', 0), LEAF = paint('#a9bdb0', 'wood'), DARK = paint('#2b2e30', 0), LOUVRE = paint('#4a4f4e', 0), GOLD = paint('#c9b98a', 0), HATCH = paint('#6d5a52', 0);

// x along the church to the east, z to the south, y = 0 on the ground at the portal; the tower's west wall is x = 0.
const T = 3.47, DEEP = 7;                                             // half the tower's width, its depth
const HOUSE = { x0: 2.25, x1: 7.4, z0: 7.6, z1: 12.8, eave: 10.3, tip: 11.95 }, EAST = { ...HOUSE, x0: 27.65, x1: 32.95 };
const FRONT = 2.85, NAVE = { x0: 7.1, x1: 28.4, z: 12.2, eave: 9.35, ridge: 17.3 }, CHOIR = { x: 32.4, z: 6.45, eave: 10.2, ridge: 14.3 }, ANNEX = rect(32.4, 37.3, -10.5, -4.4);
const LOW = 6.2, CORNICE = 21.8, BAYS = 5;                            // the string course under the upper windows, the tower's cornice, the bays of a long side
const both = (s, h) => rect(h.x0, h.x1, Math.min(s * h.z0, s * h.z1), Math.max(s * h.z0, s * h.z1));
const body = rect(NAVE.x0, NAVE.x1, -NAVE.z, NAVE.z), tower = rect(0, DEEP, -T, T), front = rect(FRONT, NAVE.x0, -HOUSE.z0, HOUSE.z0), choir = rect(NAVE.x1, CHOIR.x, -HOUSE.z0, HOUSE.z0);
const round = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12 - 0.5); return [CHOIR.x + CHOIR.z * Math.cos(a), CHOIR.z * Math.sin(a)]; });

export default [
  { name: 'Sankt Pauli kyrka', at: [2184.9, -797.5], origin: [2164.57, -793.72], heading: 9.1, sea: 19.9, door: [-0.5, 0], fine: true, hall: true, open: true,
    solids: [tower, front, body, choir, round, ANNEX, ...[-1, 1].flatMap((s) => [both(s, HOUSE), both(s, EAST)])], build },
];

const PANE = { frame: RED, bar: BAR, fw: 0.06, out: 0.01, depth: 0.2, lit: 0.6, arch: true };

function build(p, f, drop) {
  const foot = -drop - 1, dress = (ring, top) => { f.walls(ring, foot, 0.45, STONE); f.walls(ring, 0.45, top, BRICK); };
  dress(front, NAVE.eave); dress(body, NAVE.eave); dress(choir, 9); dress(ANNEX, 4.2);
  for (const s of [-1, 1]) { house(p, f, s, HOUSE, dress); house(p, f, s, EAST, dress); side(f, s); westFront(f, s); }
  roofs(p, f); apse(p, f, foot); steeple(p, f, dress);
}

/** A point on a wall that looks along (nx, nz): `t` metres to the right of [x, z] as one looks at it, `d` out of it. */
const on = ([x, z, nx, nz], t, y, d = 0) => [x + nz * t + nx * d, y, z - nx * t + nz * d];
const spot = (w, t) => { const [x, , z] = on(w, t, 0); return [x, z, w[2], w[3]]; };

/** A raised ring of brick round the head of an opening, from angle `a0` to `a1`; `y` where the arch springs. */
function arch(f, w, t, y, r, wide, d = 0.1, n = 10, a0 = 0, a1 = Math.PI) {
  const P = (q, a, o) => on(w, t + q * Math.cos(a), y + q * Math.sin(a), o), N = [w[2], 0, w[3]];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, m = (a + b) / 2, up = [w[3] * Math.cos(m), Math.sin(m), -w[2] * Math.cos(m)];
    f.quad(RED, P(r, a, d), P(r, b, d), P(r + wide, b, d), P(r + wide, a, d), N); f.quad(RED, P(r + wide, a, 0), P(r + wide, b, 0), P(r + wide, b, d), P(r + wide, a, d), up);
  }
}

/** A frieze: teeth of brick from y0 to y1 under a thin course, from t0 to t1 along a wall. */
function teeth(f, w, t0, t1, y0, y1, d = 0.12) {
  const n = Math.max(2, Math.round((t1 - t0) / 0.42));
  for (let i = 0; i < n; i++) f.block(...spot(w, t0 + ((t1 - t0) * (i + 0.5)) / n), 0.2, y0, y1, d, RED);
  f.block(...spot(w, (t0 + t1) / 2), t1 - t0, y1, y1 + 0.1, d + 0.04, RED);
}

const course = (f, w, wide, y, d = 0.1, hex = SILL) => f.block(...w, wide, y, y + 0.12, d, hex);

/** Three slender lights, the middle one taller, under one wide round arch. */
function triple(f, w, sill = 1.85) {
  for (const [t, wide, h] of [[-0.68, 0.48, 2.1], [0, 0.6, 2.7], [0.68, 0.48, 2.1]]) f.window(...spot(w, t), sill, wide, h, { ...PANE, bars: [1, 4] });
  arch(f, w, 0, sill + 1.9, 1.2, 0.24); f.block(...w, 2.2, sill - 0.16, sill, 0.16, SILL);
}

/** A row of `n` small round-headed windows close together. */
function little(f, w, n, sill, h, step, wide, o = {}) {
  for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * step; f.window(...spot(w, t), sill, wide, h, { ...PANE, bars: [0, 3], ...o }); arch(f, w, t, sill + h - wide / 2, wide / 2 + 0.03, 0.1, 0.07, 5); }
  f.block(...w, n * step + 0.1, sill - 0.14, sill, 0.14, SILL);
}

/** One of the four corner houses: the stairs to the galleries. */
function house(p, f, s, h, dress) {
  const ring = both(s, h), x = (h.x0 + h.x1) / 2, z = (s * (h.z0 + h.z1)) / 2, west = h === HOUSE, end = west ? [h.x0, z, -1, 0] : [h.x1, z, 1, 0], long = [x, s * h.z1, 0, s];
  dress(ring, h.eave);
  for (const w of [end, long]) {
    const wide = w === end ? h.z1 - h.z0 : h.x1 - h.x0;
    for (const o of [-1, 1]) f.block(...spot(w, o * (wide / 2 - 0.42)), 0.84, 0.45, 9.75, 0.14, BRICK);
    teeth(f, w, -wide / 2 + 0.84, wide / 2 - 0.84, 5.75, 6.05); teeth(f, w, -wide / 2 + 0.84, wide / 2 - 0.84, 8.75, 9.05); teeth(f, w, -wide / 2, wide / 2, 9.75, 10.02, 0.22);
    little(f, w, 3, 6.4, 1.8, 0.66, 0.46);
    if (w === end) { triple(f, w); for (const o of [-1.5, 1.5]) arch(f, w, o, 5.35, 0.13, 0.09, 0.06, 6, 0, Math.PI * 2); }
    else if (west) { f.door(...w, 3.2, 1.3, { frame: RED, glass: LEAF, bar: LEAF, bars: [1, 0], door: true, fw: 0.1, out: 0.02, depth: 0.3 }); f.window(...w, 3.5, 1.3, 1.1, { ...PANE, bars: [2, 0] }); arch(f, w, 0, 3.95, 0.85, 0.24); }
    else triple(f, w);
  }
  const lip = p.grow(ring, 0.42), eave = h.eave;
  f.walls(lip, eave - 0.14, eave + 0.02, EDGE);
  for (let i = 0; i < 4; i++) { const [a, b] = [lip[i], lip[(i + 1) % 4]]; f.tri(COPPER, [a[0], eave + 0.02, a[1]], [b[0], eave + 0.02, b[1]], [x, h.tip, z], [a[0] + b[0] - 2 * x, 8, a[1] + b[1] - 2 * z]); }
  under(f, lip, ring, eave - 0.14);
  p.ball(0.2, COPPER, x, h.tip + 0.16, z); cross(p, f, x, z, h.tip + 0.3, 0.8, COPPER, 0.07);
}

/** The underside of eaves, from the ring `lip` in to the wall. */
function under(f, lip, ring, y) { lip.forEach((a, i) => { const k = (i + 1) % lip.length, [b, c, d] = [lip[k], ring[k], ring[i]]; f.quad(EDGE, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], [0, -1, 0]); }); }

/** A cross that shows its broad side to the west. */
function cross(p, f, x, z, y, h, hex, w) { p.box(w, h, w, hex, x, y + h / 2, z); p.box(w, w, h * 0.62, hex, x, y + h * 0.66, z); }

/** A long side: five bays between pilasters, one broad window below, four small ones for the gallery above. */
function side(f, s) {
  const x0 = HOUSE.x1, bay = (EAST.x0 - x0) / BAYS, w = (x) => [x, s * NAVE.z, 0, s];
  for (let i = 0; i < BAYS; i++) {
    const m = w(x0 + (i + 0.5) * bay);
    f.window(...m, 1.9, 1.3, 2.75, { ...PANE, bars: [2, 4] }); arch(f, m, 0, 4, 0.8, 0.24); f.block(...m, 1.7, 1.74, 1.9, 0.14, SILL);
    little(f, m, 4, 6.4, 1.7, 0.62, 0.42); teeth(f, m, -bay / 2 + 0.25, bay / 2 - 0.25, 8.5, 8.78);
    if (i) { f.block(...w(x0 + i * bay), 0.5, 0.45, 8.5, 0.16, BRICK); f.block(...w(x0 + i * bay), 0.5, 8.5, 8.88, 0.16, RED); }
  }
  course(f, w((x0 + EAST.x0) / 2), EAST.x0 - x0, LOW - 0.08);
}

/** The west front between a corner house and the tower. */
function westFront(f, s) {
  const m = [FRONT, s * 5.75, -1, 0], half = (HOUSE.z0 - T) / 2, w = [FRONT, s * (T + half), -1, 0];
  triple(f, m); little(f, w, 5, 6.4, 1.8, 0.74, 0.48); teeth(f, w, -half, half, 5.75, 6.05); teeth(f, w, -half, half, 8.6, 8.95);
  for (const o of [-1.65, 1.65]) arch(f, m, o, 5.3, 0.13, 0.09, 0.06, 6, 0, Math.PI * 2);
  f.quad(COPPER, [FRONT - 0.35, NAVE.eave, s * T], [FRONT - 0.35, NAVE.eave, s * HOUSE.z0], [NAVE.x0, 10.7, s * HOUSE.z0], [NAVE.x0, 10.7, s * T], [-0.3, 1, 0]);
  f.block(FRONT, w[1], -1, 0, 2 * half, NAVE.eave - 0.14, NAVE.eave + 0.01, 0.35, EDGE);
}

function roofs(p, f) {
  const { x0, x1, z, eave, ridge } = NAVE, pitch = (ridge - eave) / z, out = 0.4;
  for (const [x, n] of [[x0, -1], [x1, 1]]) { // gables, a little higher than the roof, with a coping of copper
    const top = ridge + 0.25;
    f.tri(BRICK, [x, eave, -z - 0.1], [x, eave, z + 0.1], [x, top, 0], [n, 0, 0]);
    for (const s of [-1, 1]) {
      const P = (o, u, t) => [x + n * o, (t ? top : eave) + u, t ? 0 : s * (z + 0.1)];
      f.quad(COPPER, P(0.1, 0, 0), P(0.1, 0, 1), P(-0.5, 0, 1), P(-0.5, 0, 0), [0, 1, s * pitch]); f.quad(EDGE, P(0.1, 0, 0), P(0.1, 0, 1), P(0.1, -0.16, 1), P(0.1, -0.16, 0), [n, 0, 0]);
      f.quad(EDGE, P(-0.5, 0, 0), P(-0.5, 0, 1), P(-0.5, -0.4, 1), P(-0.5, -0.4, 0), [-n, 0, 0]);
    }
  }
  for (const s of [-1, 1]) {
    f.quad(COPPER, [x0, eave - out * pitch, s * (z + out)], [x1, eave - out * pitch, s * (z + out)], [x1, ridge, 0], [x0, ridge, 0], [0, 1, s * pitch]);
    const m = (HOUSE.x1 + EAST.x0) / 2; f.block(m, s * z, 0, s, EAST.x0 - HOUSE.x1, eave - out * pitch - 0.16, eave - out * pitch + 0.01, out, EDGE);
    // over the walls beside the choir, and the choir itself
    f.quad(COPPER, [x1, 9.6, s * CHOIR.z], [CHOIR.x + 0.3, 9.6, s * CHOIR.z], [CHOIR.x + 0.3, 9, s * HOUSE.z0], [x1, 9, s * HOUSE.z0], [0, 1, 0.3 * s]);
    f.quad(COPPER, [x1, CHOIR.eave, s * (CHOIR.z + 0.35)], [CHOIR.x, CHOIR.eave, s * (CHOIR.z + 0.35)], [CHOIR.x, CHOIR.ridge, 0], [x1, CHOIR.ridge, 0], [0, 1, 0.6 * s]);
    f.quad(BRICK, [x1, 9, s * CHOIR.z], [CHOIR.x, 9, s * CHOIR.z], [CHOIR.x, CHOIR.eave, s * CHOIR.z], [x1, CHOIR.eave, s * CHOIR.z], [0, 0, s]);
  }
  p.limb([x0, ridge, 0], [x1, ridge, 0], 0.1, 0.1, EDGE, 5);
  // The hatch in the southern slope, the chimney by the eastern gable
  const P = (x, t, u) => [x, ridge - t * pitch + u, t];
  f.quad(HATCH, P(13.2, 1.4, 0.12), P(15.8, 1.4, 0.12), P(15.8, 4.6, 0.12), P(13.2, 4.6, 0.12), [0, 1, pitch]); f.quad(HATCH, P(13.2, 4.6, 0), P(15.8, 4.6, 0), P(15.8, 4.6, 0.12), P(13.2, 4.6, 0.12), [0, 0, 1]);
  for (const [x, n] of [[13.2, -1], [15.8, 1]]) f.quad(HATCH, P(x, 1.4, 0), P(x, 1.4, 0.12), P(x, 4.6, 0.12), P(x, 4.6, 0), [n, 0, 0]);
  p.block(27, 28.1, 15, 18.9, 0.5, 1.7, BRICK); p.block(26.92, 28.18, 18.9, 19.05, 0.42, 1.78, SILL);
}

/** The round end of the choir with its half cone, and the low annex in the corner north of it. */
function apse(p, f, foot) {
  const { x, z, eave, ridge } = CHOIR, k = (z + 0.35) / z, far = (q) => [x + (q[0] - x) * k, q[1] * k];
  for (let i = 0; i < 12; i++) {
    const [a, b] = [round[i], round[i + 1]], [c, d] = [far(a), far(b)], n = [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2], l = Math.hypot(n[0], n[2]), w = [x + n[0], n[2], n[0] / l, n[2] / l];
    f.quad(STONE, [a[0], foot, a[1]], [b[0], foot, b[1]], [b[0], 0.45, b[1]], [a[0], 0.45, a[1]], n); f.quad(BRICK, [a[0], 0.45, a[1]], [b[0], 0.45, b[1]], [b[0], eave, b[1]], [a[0], eave, a[1]], n);
    f.tri(COPPER, [c[0], eave, c[1]], [d[0], eave, d[1]], [x, ridge, 0], [n[0], 8, n[2]]);
    f.quad(EDGE, [c[0], eave - 0.16, c[1]], [d[0], eave - 0.16, d[1]], [d[0], eave, d[1]], [c[0], eave, c[1]], n); f.quad(EDGE, [c[0], eave - 0.16, c[1]], [d[0], eave - 0.16, d[1]], [b[0], eave - 0.16, b[1]], [a[0], eave - 0.16, a[1]], [0, -1, 0]);
    teeth(f, w, -0.84, 0.84, 9.4, 9.7); course(f, w, 1.7, LOW - 0.08);
    if (i % 2 && i > 2) { f.window(...w, 6.6, 0.8, 2.2, { ...PANE, bars: [1, 3] }); arch(f, w, 0, 8.4, 0.45, 0.2, 0.08); }
  }
  const lid = p.grow(ANNEX, 0.25); f.walls(lid, 4.2, 4.36, EDGE); p.prism(lid, 4.3, 4.38, EDGE, COPPER); under(f, lid, ANNEX, 4.2);
  f.window(34.4, -10.5, 0, -1, 1.7, 0.9, 1.6, { ...PANE, arch: false, bars: [1, 2] }); f.window(37.3, -8.6, 1, 0, 1.7, 0.9, 1.6, { ...PANE, arch: false, bars: [1, 2] });
}

function steeple(p, f, dress) {
  dress(tower, CORNICE + 1.05);
  const west = [0, 0, -1, 0], walls = [west, [DEEP / 2, -T, 0, -1], [DEEP / 2, T, 0, 1], [DEEP, 0, 1, 0]], louvre = { frame: RED, glass: LOUVRE, bar: DARK, fw: 0.05, out: 0.01, depth: 0.3, arch: true, lit: 0 };
  for (const w of walls) {
    const free = w !== walls[3], y0 = free ? 0.45 : NAVE.ridge; // the eastern wall stands behind the nave's gable
    for (const o of [-1, 1]) f.block(...spot(w, o * (T - 0.5)), 1, y0, CORNICE - 0.1, 0.14, BRICK);
    if (free) {
      little(f, w, 5, 10.7, 2.25, 0.72, 0.46); teeth(f, w, -T + 1, T - 1, 10, 10.3); teeth(f, w, -T + 1, T - 1, 13.45, 13.75); teeth(f, w, -1.9, 1.9, 15, 15.3);
      for (const [y, d] of [[10.45, 0.22], [13.95, 0.24]]) course(f, w, 2 * T + 0.3, y, d);
      for (const [t, wide, h] of [[-1.25, 0.66, 2.7], [0, 1.05, 4], [1.25, 0.66, 2.7]]) { f.window(...spot(w, t), 15.6, wide, h, { ...louvre, bars: [0, Math.round(h * 3.2)] }); arch(f, w, t, 15.6 + h - wide / 2, wide / 2 + 0.04, 0.2, 0.12); }
      f.block(...w, 3.7, 15.42, 15.6, 0.18, SILL);
    } else { f.window(...w, 17.9, 1.05, 1.7, { ...louvre, bars: [0, 5] }); arch(f, w, 0, 19.08, 0.57, 0.2, 0.12); }
    for (const o of [-1.75, 1.75]) arch(f, w, o, 20.3, 0.16, 0.1, 0.07, 6, 0, Math.PI * 2);
    teeth(f, w, -T, T, 21.2, 21.5, 0.24);
    clockGable(p, f, w);
  }
  f.band(tower, CORNICE - 0.1, CORNICE + 0.16, 0.34, RED);
  portal(p, f, west);
  // The rose: twelve petals in a round window
  const Q = (r, a, d) => on(west, r * Math.cos(a), 8 + r * Math.sin(a), d);
  arch(f, west, 0, 8, 1.1, 0.26, 0.16, 20, 0, Math.PI * 2); p.disc(1.1, paint('#51636c', 'pane'), 0, 8, 0, -1, 0, 0.03);
  for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 6; p.limb(Q(0.24, a, 0.06), Q(0.8, a, 0.06), 0.035, 0.035, BAR, 4); arch2(p, Q, a + Math.PI / 12); }
  p.disc(0.26, BAR, 0, 8, 0, -1, 0, 0.08);
  // Four turrets on the corners
  for (const [x, z] of [[0.35, -T + 0.35], [0.35, T - 0.35], [DEEP - 0.35, T - 0.35], [DEEP - 0.35, -T + 0.35]]) {
    p.lathe([[0.72, CORNICE], [0.72, 23.4], [0.62, 23.6]], 8, BRICK, x, 0, z);
    p.lathe([[0.74, 23.45], [0.5, 23.75], [0.48, 25.85], [0.66, 26.05], [0.66, 26.25], [0.5, 26.35], [0.07, 29.8]], 8, COPPER, x, 0, z); p.ball(0.13, COPPER, x, 29.95, z); p.limb([x, 30, z], [x, 30.5, z], 0.04, 0.01, COPPER, 4);
  }
  spire(p, f);
}

/** The outer end of a petal: a small bow between two spokes. */
function arch2(p, Q, a) { const n = 4, d = Math.PI / 12; for (let i = 0; i < n; i++) { const at = (k) => { const u = (k / n) * 2 - 1; return Q(0.8 + 0.2 * Math.sqrt(1 - u * u), a + u * d, 0.06); }; p.limb(at(i), at(i + 1), 0.035, 0.035, BAR, 4); } }

/** The way in: three steps of brick round a broad door with a flat arch, a small window over it. */
function portal(p, f, w) {
  for (const [r, d] of [[1.72, 0.1], [1.96, 0.2]]) { arch(f, w, 0, 3.85, r, 0.24, d, 14); for (const o of [-1, 1]) f.block(...spot(w, o * (r + 0.12)), 0.24, 0, 3.85, d, RED); }
  f.door(...w, 3.5, 2.9, { frame: RED, glass: LEAF, bar: LEAF, bars: [1, 0], door: true, arch: 0.35, fw: 0.12, out: 0.03, depth: 0.45 });
  f.window(...w, 4, 0.7, 0.95, { ...PANE, bars: [1, 1] }); f.block(...w, 3.3, 3.62, 3.76, 0.1, SILL);
}

/** A pointed gable with a white clock over the cornice. */
function clockGable(p, f, w) {
  const y = CORNICE + 0.16, eave = 23.5, tip = 25.1, half = 1.6, back = -0.55, N = [w[2], 0, w[3]], P = (t, h, d) => on(w, t, h, d), out = 0.06;
  f.quad(BRICK, P(-half, y, out), P(half, y, out), P(half, eave, out), P(-half, eave, out), N); f.tri(BRICK, P(-half, eave, out), P(half, eave, out), P(0, tip, out), N);
  for (const s of [-1, 1]) {
    f.quad(BRICK, P(s * half, y, out), P(s * half, eave, out), P(s * half, eave, back), P(s * half, y, back), [w[3] * s, 0, -w[2] * s]);
    f.quad(COPPER, P(s * (half + 0.12), eave - 0.1, out + 0.14), P(0, tip + 0.04, out + 0.14), P(0, tip + 0.04, -1.6), P(s * (half + 0.12), eave - 0.1, -0.9), [w[3] * s, 1.2, -w[2] * s]);
    f.quad(EDGE, P(s * (half + 0.12), eave - 0.1, out + 0.14), P(0, tip + 0.04, out + 0.14), P(0, tip - 0.14, out + 0.14), P(s * (half + 0.12), eave - 0.28, out + 0.14), N);
    for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.38; f.block(...spot([w[0] + w[2] * out, w[1] + w[3] * out, w[2], w[3]], s * t), 0.16, tip - 0.62 - t, tip - 0.32 - t, 0.08, RED); }
  }
  f.clock(w[0] + w[2] * out, w[1] + w[3] * out, w[2], w[3], 23.05, 0.6); arch(f, [w[0] + w[2] * out, w[1] + w[3] * out, w[2], w[3]], 0, 23.05, 0.64, 0.16, 0.1, 16, 0, Math.PI * 2);
  const [a, b, c] = P(0, tip + 0.2, 0); p.ball(0.17, COPPER, a, b, c);
}

/** All copper: a skirt from the square to eight sides, a lantern with a gable and a louvred window on every side, the spire with a band, ball and cross. */
function spire(p, f) {
  const X = DEEP / 2, ring = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = (Math.PI * (i + 0.5)) / 4; return [X + r * Math.cos(a), y, r * Math.sin(a)]; }), dir = (i) => { const a = (Math.PI * (i + 1)) / 4; return [Math.cos(a), Math.sin(a)]; };
  const eight = (r0, y0, r1, y1, up = 0, hex = COPPER) => { const [a, b] = [ring(r0, y0), ring(r1, y1)]; for (let i = 0; i < 8; i++) { const k = (i + 1) % 8, [c, s] = dir(i); f.quad(hex, a[i], a[k], b[k], b[i], [c, up, s]); } };
  const base = ring(2.95, 26.7), S = T - 0.1, corner = (i) => [X + S * Math.sign(Math.cos(dir(i)[0] ? Math.atan2(dir(i)[1], dir(i)[0]) : Math.PI / 2)), CORNICE + 1, S * Math.sign(dir(i)[1])];
  for (let i = 0; i < 8; i++) {
    const k = (i + 1) % 8, [c, s] = dir(i);
    if (i % 2 === 0) f.tri(COPPER, base[i], base[k], corner(i), [c, 0.6, s]); // towards a corner of the tower
    else f.quad(COPPER, corner((i + 7) % 8), corner((i + 1) % 8), base[k], base[i], [c, 0.6, s]);
  }
  eight(3.05, 26.6, 3.05, 26.8, 0, EDGE); eight(2.95, 26.7, 2.95, 29.6);
  const flat = 2.95 * Math.cos(Math.PI / 8), half = 2.95 * Math.sin(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const [c, s] = dir(i), w = [X + c * flat, s * flat, c, s], tip = 31.9, back = on(w, 0, tip, -1.05);
    f.window(...w, 27.3, 1.05, 2.2, { frame: EDGE, glass: LOUVRE, bar: COPPER, bars: [1, 6], arch: true, fw: 0.1, out: 0.05, depth: 0.2, lit: 0 });
    f.tri(COPPER, on(w, -half, 29.6), on(w, half, 29.6), on(w, 0, tip), [c, 0, s]);
    for (const o of [-1, 1]) { f.tri(COPPER, on(w, o * (half + 0.08), 29.5, 0.14), on(w, 0, tip + 0.05, 0.14), back, [s * o, 0.6, -c * o]); f.quad(EDGE, on(w, o * (half + 0.08), 29.5, 0.14), on(w, 0, tip + 0.05, 0.14), on(w, 0, tip - 0.13, 0.14), on(w, o * (half + 0.08), 29.32, 0.14), [c, 0, s]); }
    const [a, b, d] = on(w, 0, tip + 0.15, 0.1); p.ball(0.14, COPPER, a, b, d);
  }
  eight(2.75, 29.6, 1.62, 34.3, 0.2); eight(1.76, 34.3, 1.76, 34.75, 0, EDGE); eight(1.62, 34.3, 1.76, 34.3, -5, EDGE); eight(1.76, 34.75, 1.5, 34.9, 5); eight(1.5, 34.9, 0.15, 43.4, 0.2);
  p.ball(0.3, COPPER, X, 43.65, 0); cross(p, f, X, 0, 43.9, 2.1, GOLD, 0.14);
}
