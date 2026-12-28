// Änggården's rows of the 1920s and 1930s: every house has its own strip of garden behind it, with a shed or a greenhouse 11 m from the house in some. The hedges and
// fences between them are the surveyed ones (surveyed-edges.js); the city's aerial photo of 2025 shows sheds, but which strips have one is invented, always the same.
import { Grid } from '../core/spatial.js';

const AREA = [-1290, 2830, -920, 3290];                     // m, x and z
const HOMES = new Set(['house', 'semidetached_house', 'terrace', 'detached']);
const AWAY = 11, ASIDE = 2.6, SAME = 0.6, TO_STREET = 11;   // m: a shed from the wall and from the border, corners this near are one, on a street's side there is no garden
// The kitchen garden at (-1190, 3385), see far/anggarden-things.js: what grows, the middle of the row, beds of 3 m in it, how it is turned. The rows are off the photo, what grows there is invented
const LONG = 0.07, ACROSS = 1.64, APART = 3.25; // rad, rad, m from one bed of a row to the next
const BEDS = [
  ['greens', -1190.5, 3382.8, 3, LONG], ['potatoes', -1189.4, 3387.4, 3, LONG], ['beans', -1189.4, 3389.4, 3, LONG],
  ...['greens', 'blooms', 'potatoes'].map((sort, i) => [sort, -1184.6 + i * 1.9, 3381.5 - i * 0.15, 1, ACROSS]), ...['potatoes', 'greens', 'beans'].map((sort, i) => [sort, -1183.6 + i * 1.8, 3387.4 - i * 0.12, 1, ACROSS]),
  ...['blooms', 'greens'].map((sort, i) => [sort, -1200 + i * 2, 3383.2 - i * 0.14, 1, ACROSS]),
];
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses now and then. free, crowded: what placeRows (place.js) knows; `gardens`: the lists of placeGardens, which get the sheds. */
export function* placeRowGardens(ctx, { crowded, free }, gardens) {
  for (const [sort, x, z, n, rot] of BEDS) for (let i = 0; i < n; i++) (gardens[sort] ??= []).push({ x: x + Math.cos(rot) * (i - (n - 1) / 2) * APART, z: z - Math.sin(rot) * (i - (n - 1) / 2) * APART, rot, luck: hash(x + i, z, 5) });
  const houses = [];
  for (const b of ctx.buildings.data) {
    const r = b.r[0], x = r[0] / 10, z = -r[1] / 10;
    if (x > AREA[0] && x < AREA[2] && z > AREA[1] && z < AREA[3] && HOMES.has(b.c)) houses.push(Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, -r[2 * i + 1] / 10]));
  }
  yield;
  const near = ([ax, az], [bx, bz]) => Math.hypot(ax - bx, az - bz) < SAME, shares = (h, a) => corners.near(a[0], a[1], SAME).filter((c) => c.h > h && near(c.p, a)).map((c) => c.h);
  const corners = new Grid(4);
  for (const [h, ring] of houses.entries()) for (const p of ring) corners.insert({ h, p }, p[0], p[1], p[0], p[1]);
  for (const [h, ring] of houses.entries()) for (const [i, a] of ring.entries()) {
    if (!i) yield;
    const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // A wall that two houses share points to the border between their gardens.
    if (L < 6 || !shares(h, a).some((o) => shares(h, b).includes(o))) continue;
    for (const [[x, z], [fx, fz]] of [[a, b], [b, a]]) {
      const luck = hash(x, z, 4), sort = luck < 0.3 ? 'shed' : luck < 0.42 ? 'greenhouse' : null;
      if (!sort) continue;
      const dx = (x - fx) / L, dz = (z - fz) / L, u = x + dx * AWAY - dz * ASIDE, v = z + dz * AWAY + dx * ASIDE;
      if (ctx.nearestRoad(x + dx * 4, z + dz * 4, TO_STREET, (s) => s.cls !== 'footway' && s.cls !== 'path')) continue;
      if (free(u, v, 1.5) && !crowded(u, v, 2)) gardens[sort].push({ x: u, z: v, rot: Math.atan2(dx, dz), luck: hash(x, z, 5) });
    }
  }
}
