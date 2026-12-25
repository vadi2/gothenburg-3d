// Painted and soft ground in the yards of Högsbohöjd, Högsbotorp and Grimmered (T57), after the city's aerial photo of 2025, to about half a metre; and what stands on it, which from above is often a guess.
import { onGround } from './skar-play.js';

const round = (x, z, r) => Array.from({ length: 20 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 10), z + r * Math.sin((k * Math.PI) / 10)]);

/** The rectangle x0..x1, z0..z1 cut into `n` wedges round (x, z) inside it. */
function rays(x, z, [x0, z0, x1, z1], n) {
  const hit = (a) => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(((c > 0 ? x1 : x0) - x) / c, ((s > 0 ? z1 : z0) - z) / s); return [x + c * t, z + s * t]; };
  const turn = 2 * Math.PI, corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((p) => [(Math.atan2(p[1] - z, p[0] - x) + turn) % turn, p]);
  return Array.from({ length: n }, (_, i) => {
    const a = (i * turn) / n + 0.02, b = a + turn / n, on = corners.map(([c, p]) => [c < a ? c + turn : c, p]).filter(([c]) => c < b).sort((p, q) => p[0] - q[0]);
    return [[x, z], hit(a), ...on.map(([, p]) => p), hit(b)];
  });
}

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const HOGSBO_GROUND = [
  ['sea', round(-2921.5, 4416.5, 6.3)], // the preschool in Högsbohöjd
  ['sky', round(-3861, 3231, 5.2)], // Dalaskolan
  ...[[-1871, 4078.5, -1854.6, 4094.2], [-1854.6, 4078.5, -1844, 4083.4], [-1844, 4078.5, -1839, 4094.2]].map(([x0, z0, x1, z1]) => ['asphalt', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]]), // round a painted court
  ...rays(-1850.3, 4086.4, [-1854.6, 4083.4, -1844, 4095.8], 22).map((ring, i) => [i % 2 ? 'concrete' : 'sea', ring]), // the court, between the slabs on Marklandsgatan
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [['tower', -2924.6, 4414.6, 0.4, 0.6, 1], ['rocker', -2919.5, 4413.6, 1, 0.3, 0], ['rocker', -2918, 4418.2, 2.2, 0.7, 2], ['logs', -2921.8, 4420, 0.2, 0.5, 3]];

export const hogsboPlay = (ctx) => [{ x: -2921.5, z: 4416.5, r: 11, edge: [], things: onGround(ctx, THINGS) }];
