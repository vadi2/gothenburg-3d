// The office house of 2019 by Sven Hultins plats, all timber inside: four floors in bands of deep red glass, three more that step back behind planted
// terraces, and a hall of glass over three floors above the entrance. Plan and height of the front are the city's survey, the depth of the steps its
// aerial photo of 2025 and the architects' section, bays and bands photographs. Guesses: the back, and the ends below the steps.
// Frame: u along the front from the west, v into the house.
import { paint } from '../../core/landmark-kit.js';
import { LIT, LIT_HALL, ROOM, UNLIT, at, edges, wall } from './facade.js';
import { hash01 } from '../../core/geo.js';

const flat = (hex) => paint(hex, 0), RED = [paint('#8f2e1c', 'enamel'), paint('#962c1a', 'enamel'), paint('#88301f', 'enamel')], IRON = flat('#26282b'), WHITE = flat('#d8dad8');
const MOSS = paint('#665235', 'step'), DECK = paint('#a3a39d', 'paving'), PLANTS = flat('#55663a'), FELT = paint('#80878c', 'roofing'), PANEL = paint('#2c3949', 'enamel'), CONCRETE = paint('#8d8c87', 'concrete');
const SW = [653.8, 2406.8], ORIGIN = [677.3, 2379.9], ALONG = [0.917, -0.3988], L = 64.4, D = 30.6;
const P = (u, v) => [SW[0] + ALONG[0] * u + ALONG[1] * v - ORIGIN[0], SW[1] + ALONG[1] * u - ALONG[0] * v - ORIGIN[1]];
const ring = (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];

/** Stretch of a wall from `t0` to `t1` metres, moved `d` metres out. */
const part = (e, t0, t1, d = 0) => ({ ...e, a: at(e, t0, d), b: at(e, t1, d), len: t1 - t0 });

const BAY = L / 27, FLOOR = 3.66, HALL = [7.25 * BAY, 13.9 * BAY], DOOR = [9.3 * BAY, 11.9 * BAY]; // m along the front
const HALL_TOP = 13.15;
// Outline and top of each part from the ground up, [u0, u1, v0, v1, top].
const TIERS = [[0, L, 0, D, 15.2], [2.6, L - 2.6, 4.6, D, 18.8], [5, L - 5, 8.1, D - 2.3, 22.4], [7.6, L - 7.6, 12.6, D - 5.4, 25.9]];

export default [
  { name: 'Working lab', at: [677, 2380], origin: ORIGIN, heading: 0, door: P((DOOR[0] + DOOR[1]) / 2, -1), build: lab },
];

/** A strip of wall in bays: glass from `sill` to `head`, red glass from there up to `top`, thin dark joints. `skip(t)`: no window at t metres. */
function band(f, e, sill, head, top, seed, skip) {
  const n = Math.max(1, Math.round(e.len / BAY)), w = e.len / n;
  for (let i = 0; i < n; i++) {
    const bay = { ...e, a: at(e, i * w), b: at(e, (i + 1) * w) }, h = hash01(seed * 131 + i * 17);
    if (!skip?.((i + 0.5) * w)) wall(f, bay, sill, head, h < 0.45 ? ROOM : h < 0.6 ? LIT : UNLIT);
    wall(f, bay, head, top, IRON);
    f.block(...at(e, (i + 0.5) * w), ...e.n, w - 0.03, head, top, 0.09, RED[Math.floor(hash01(seed * 37 + i) * 3)]);
    f.block(...at(e, i * w), ...e.n, 0.07, sill, head, 0.1, IRON);
  }
  f.block(...at(e, e.len / 2), ...e.n, e.len, sill - 0.06, sill + 0.04, 0.12, IRON);
}

function lab(p, f, drop) {
  TIERS.forEach(([u0, u1, v0, v1, top], k) => {
    const walls = edges(ring(u0, u1, v0, v1)), foot = k ? TIERS[k - 1][4] - 0.35 : 0;
    walls.forEach((e, side) => {
      if (k) {
        wall(f, e, foot, foot + 0.8, RED[0]);
        band(f, e, foot + 0.8, foot + 2.3, top, k * 10 + side);
        return;
      }
      const hall = (t) => t > HALL[0] && t < HALL[1];
      wall(f, e, -drop, 0.1, CONCRETE);
      band(f, e, 0.1, 2.15, 4.2, side, side ? null : (t) => t > DOOR[0] && t < DOOR[1]);
      for (const n of [1, 2, 3]) {
        const sill = 0.54 + FLOOR * n;
        if (side) { band(f, e, sill, sill + 1.62, n < 3 ? sill + FLOOR : top, n * 7 + side); continue; }
        // The front: the bands stop at both sides of the hall.
        const piece = (t0, t1, s) => band(f, part(e, t0, t1), sill, sill + 1.62, n < 3 ? sill + FLOOR : top, n * 7 + s);
        piece(0, HALL[0], 0.3); piece(HALL[1], L, 0.6);
      }
      if (!side) front(f, e, top);
    });
    f.band(ring(u0, u1, v0, v1), top - 0.08, top + 0.05, 0.13, IRON);
    // What lies on it: felt on top, plants on the terraces.
    f.quad(k === 3 ? FELT : MOSS, ...ring(u0, u1, v0, v1).map(([x, z]) => [x, top - (k === 3 ? 0.1 : 0.35), z]), [0, 1, 0]);
  });
  terraces(p, f);
  roof(f);
}

/** The hall's wall of glass and the entrance under it. */
function front(f, e, top) {
  const [h0, h1] = HALL, n = 7, w = (h1 - h0) / n;
  for (let i = 0; i < n; i++) {
    const bay = part(e, h0 + i * w, h0 + (i + 1) * w);
    wall(f, bay, 4.2, HALL_TOP, LIT_HALL); wall(f, bay, HALL_TOP, top, IRON);
    f.block(...at(e, h0 + (i + 0.5) * w), ...e.n, w - 0.03, HALL_TOP, top, 0.09, RED[i % 3]);
  }
  for (let i = 0; i <= n; i++) f.block(...at(e, h0 + i * w), ...e.n, 0.07, 4.2, HALL_TOP, 0.1, IRON);
  for (const y of [4.2, 5.82, 7.86, 9.48, 11.52, HALL_TOP]) f.block(...at(e, (h0 + h1) / 2), ...e.n, h1 - h0, y - 0.04, y + 0.04, 0.09, IRON);
  // Three metres in: the doors, between glass sides.
  const [d0, d1] = DOOR, back = part(e, d0, d1, -2.2), H = 2.15, Q = (t, d, y) => { const [x, z] = at(e, t, d); return [x, y, z]; };
  wall(f, back, 0, H, LIT_HALL);
  for (let i = 0; i <= 5; i++) f.block(...at(back, (back.len * i) / 5), ...e.n, 0.09, 0, H, 0.1, IRON);
  f.quad(CONCRETE, Q(d0, 0, 0.03), Q(d1, 0, 0.03), Q(d1, -2.2, 0.03), Q(d0, -2.2, 0.03), [0, 1, 0]);
  f.quad(IRON, Q(d0, 0, H), Q(d1, 0, H), Q(d1, -2.2, H), Q(d0, -2.2, H), [0, -1, 0]);
  for (const [t, s] of [[d0, 1], [d1, -1]]) f.quad(LIT_HALL, Q(t, 0, 0), Q(t, -2.2, 0), Q(t, -2.2, H), Q(t, 0, H), [ALONG[0] * s, 0, ALONG[1] * s]);
  f.block(...at(e, (d0 + d1) / 2), ...e.n, d1 - d0 + 0.6, 3.95, 4.12, 1.7, IRON);
}

/** On the two lower terraces a paved part over the hall, with beds and a pale rail. */
function terraces(p, f) {
  for (const k of [0, 1]) {
    const [, , v0, , top] = TIERS[k], v1 = TIERS[k + 1][2], y = top - 0.3, [a, b] = [HALL[0] + k * 1.2, HALL[1] + 0.4];
    f.quad(DECK, ...ring(a, b, v0 + 0.15, v1).map(([x, z]) => [x, y, z]), [0, 1, 0]);
    const rail = [P(a, v0 + 0.25), P(b, v0 + 0.25)];
    p.limb([rail[0][0], top + 0.75, rail[0][1]], [rail[1][0], top + 0.75, rail[1][1]], 0.04, 0.04, WHITE, 5);
    for (let u = a; u <= b + 0.01; u += (b - a) / 8) { const [x, z] = P(u, v0 + 0.25); p.limb([x, y, z], [x, top + 0.75, z], 0.025, 0.025, WHITE, 4); }
    for (let i = 0; i < 4; i++) { const u = a + 1.5 + i * 4, bed = ring(u, u + 2.2, v1 - 1.6, v1 - 0.7); f.walls(bed, y, y + 0.45, IRON); f.quad(PLANTS, ...bed.map(([x, z]) => [x, y + 0.6, z]), [0, 1, 0]); f.walls(bed, y + 0.45, y + 0.6, PLANTS); }
  }
}

/** Solar panels in rows from end to end, and three roof lights over the stairs. */
function roof(f) {
  const [u0, u1, v0, v1, top] = TIERS[3], lights = [[25.4, 6.4, 16.2, 5, 2.6], [36, 4, 15.4, 5, 0.35], [42.2, 5.6, 15.6, 5, 2.6]]; // middle, width, middle, depth, height
  const free = (a, b, c, d) => lights.every(([u, w, v, q]) => b < u - w / 2 - 0.5 || a > u + w / 2 + 0.5 || d < v - q / 2 - 0.5 || c > v + q / 2 + 2);
  const ROW = 1.5, up = (list, y) => list.map(([x, z], i) => [x, y[i], z]);
  for (let v = v0 + 0.7; v + ROW < v1 - 0.3; v += ROW) for (let u = u0 + 0.8; u + 3 < u1 - 0.5; u += 3.1) {
    if (free(u, u + 3, v, v + ROW)) f.quad(PANEL, ...up(ring(u, u + 3, v, v + ROW - 0.25), [top + 0.12, top + 0.12, top + 0.38, top + 0.38]), [0, 1, 0]);
  }
  for (const [u, w, v, q, h] of lights) {
    const r = ring(u - w / 2, u + w / 2, v - q / 2, v + q / 2), y0 = top - 0.1, low = top + 0.25, high = top + h, T = up(r, [low, low, high, high]), base = r.map(([x, z]) => [x, y0, z]);
    f.quad(FELT, ...T, [0, 1, 0]);
    edges(r).forEach((e, i) => { const j = (i + 1) % 4; f.quad(i === 2 ? UNLIT : IRON, base[i], base[j], T[j], T[i], [e.n[0], 0, e.n[1]]); });
  }
}
