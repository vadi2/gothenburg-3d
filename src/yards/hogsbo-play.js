// Painted and soft ground in the yards of Högsbohöjd, Högsbotorp and Grimmered (T57), after the city's aerial photo of 2025, to about half a metre; and what stands on it, which from above is often a guess.
import { onGround } from './skar-play.js';

const round = (x, z, r) => Array.from({ length: 20 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 10), z + r * Math.sin((k * Math.PI) / 10)]);

export const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The rectangle x0..x1, z0..z1 cut into `n` wedges round (x, z) inside it. */
function rays(x, z, [x0, z0, x1, z1], n) {
  const hit = (a) => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(((c > 0 ? x1 : x0) - x) / c, ((s > 0 ? z1 : z0) - z) / s); return [x + c * t, z + s * t]; };
  const turn = 2 * Math.PI, corners = box(x0, z0, x1, z1).map((p) => [(Math.atan2(p[1] - z, p[0] - x) + turn) % turn, p]);
  return Array.from({ length: n }, (_, i) => {
    const a = (i * turn) / n + 0.02, b = a + turn / n, on = corners.map(([c, p]) => [c < a ? c + turn : c, p]).filter(([c]) => c < b).sort((p, q) => p[0] - q[0]);
    return [[x, z], hit(a), ...on.map(([, p]) => p), hit(b)];
  });
}

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const HOGSBO_GROUND = [
  ['sea', round(-2921.5, 4416.5, 6.3)], // the preschool south of Högsbohöjd
  ['sky', round(-3861, 3231, 5.2)], // Dalaskolan
  // The play yard between the slabs on Marklandsgatan: paved, sand in the north, and a painted court.
  ...[[-1871.2, 4076.4, -1857, 4094.3], [-1857, 4079.6, -1854.6, 4094.3], [-1854.6, 4079.6, -1844, 4083.4], [-1844, 4076.4, -1824.7, 4094.3]].map((r) => ['slab', box(...r)]),
  ['sand', box(-1857, 4075.4, -1844, 4079.6)],
  ...rays(-1850.3, 4086.4, [-1854.6, 4083.4, -1844, 4095.8], 22).map((ring, i) => [i % 2 ? 'concrete' : 'sea', ring]),
];

/** What stands at the preschool, as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [['tower', -2924.6, 4414.6, 0.4, 0.6, 1], ['rocker', -2919.5, 4413.6, 1, 0.3, 0], ['rocker', -2918, 4418.2, 2.2, 0.7, 2], ['logs', -2921.8, 4420, 0.2, 0.5, 3]];

/** The play yard on Marklandsgatan: nothing is planted on it (features/pitches.js). */
export const HOGSBO_YARD = box(-1871.2, 4075.4, -1824.7, 4095.8);
// The stone ring beside the court is in the city's survey (plot-edges.json).
const YARD_THINGS = [['tower', -1841.6, 4077, 0, 0.6, 1], ['logs', -1850.7, 4077.5, 0, 0.5, 3]];

/** What stands in HOGSBO_YARD, or null in another one. inside(x, z): is that in the yard? */
export const yardThings = (ctx, inside) => (inside(-1850.3, 4086.4) ? onGround(ctx, YARD_THINGS) : null);

export const hogsboPlay = (ctx) => [{ x: -2921.5, z: 4416.5, r: 11, edge: [], things: onGround(ctx, THINGS) }];
