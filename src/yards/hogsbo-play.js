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

/** The ring from r to R round (x, z), in quarters. */
const ringOf = (x, z, r, R) => [0, 1, 2, 3].map((q) => { const arc = (d) => Array.from({ length: 7 }, (_, k) => { const a = ((q + k / 6) * Math.PI) / 2; return [x + d * Math.cos(a), z + d * Math.sin(a)]; }); return [...arc(r), ...arc(R).reverse()]; });

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const HOGSBO_GROUND = [
  ['sea', round(-2921.5, 4416.5, 6.3)], // the preschool south of Högsbohöjd
  ['sky', round(-3861, 3231, 5.2)], // Dalaskolan
  // The play yard between the slabs on Marklandsgatan: paved, sand in the north, and a painted court.
  ...[[-1871.2, 4076.4, -1857, 4094.3], [-1857, 4079.6, -1854.6, 4094.3], [-1854.6, 4079.6, -1844, 4083.4], [-1844, 4076.4, -1824.7, 4094.3]].map((r) => ['slab', box(...r)]),
  ['sand', box(-1857, 4075.4, -1844, 4079.6)],
  ...rays(-1850.3, 4086.4, [-1854.6, 4083.4, -1844, 4095.8], 22).map((ring, i) => [i % 2 ? 'concrete' : 'sea', ring]),
  // The preschool on Axel Dahlströms torg: a paved court with a pitch of sand and a sand pit in it
  ...[[-1866, 3970.5, -1851, 3979.5], [-1866, 3979.5, -1864.5, 3990.5], [-1853.5, 3979.5, -1850.5, 3990.5], [-1866, 3990.5, -1850.5, 3996], [-1866, 3996, -1861, 4010.5], [-1856, 3996, -1850.5, 4010.5], [-1861, 4006, -1856, 4010.5]].map((r) => ['slab', box(...r)]),
  ['sand', box(-1864.5, 3979.5, -1853.5, 3990.5)], ['sand', box(-1861, 3996, -1856, 4006)],
  // Between the four white houses: a round play place of sand in the bend of the red house, and a ring of paving round both, with a way to the garages
  ['sand', [[-2931.5, 4137.5], [-2930, 4134.5], [-2927, 4133.5], [-2924, 4134.5], [-2922.2, 4137.5], [-2920.5, 4141], [-2921.5, 4146], [-2924.5, 4148.5], [-2929.5, 4148.5], [-2932.5, 4146], [-2933.5, 4141]]],
  // The hospital's forecourt, paved from wall to wall, up to the slabs along the new building (landmarks/hogsbo-hospital.js). The round beds in it: far-yards-south.js
  ['concrete', [[-2099.5, 4402], [-2096, 4402], [-2096, 4424], [-2098.5, 4424], [-2098.5, 4478], [-2110, 4478], [-2110, 4480], [-2119.5, 4480], [-2119.5, 4461], [-2116, 4444], [-2112, 4440], [-2107, 4434], [-2104, 4434], [-2100, 4440]]],
  ...ringOf(-2927, 4139.5, 10.4, 15).map((ring) => ['slab', ring]), ['slab', [[-2936, 4121], [-2916.5, 4122], [-2917.5, 4127.7], [-2922.4, 4125.3], [-2927, 4124.5], [-2931.6, 4125.3], [-2935.5, 4127.1]]],
];

/** What stands at the preschool, as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [['tower', -2924.6, 4414.6, 0.4, 0.6, 1], ['rocker', -2919.5, 4413.6, 1, 0.3, 0], ['rocker', -2918, 4418.2, 2.2, 0.7, 2], ['logs', -2921.8, 4420, 0.2, 0.5, 3]];

/** The play yard on Marklandsgatan: nothing is planted on it (features/pitches.js), */
export const HOGSBO_YARD = box(-1871.2, 4075.4, -1824.7, 4095.8);
/** nor on the court of the preschool and the round play place on Högsbohöjd. */
export const HOGSBO_PLACES = [box(-1866, 3970.5, -1850.5, 4010.5), round(-2927, 4139.5, 15)];
// The stone ring beside the court is in the city's survey (plot-edges.json).
const YARD_THINGS = [['tower', -1841.6, 4077, 0, 0.6, 1], ['logs', -1850.7, 4077.5, 0, 0.5, 3]];
const PRESCHOOL_THINGS = [['tower', -1858.5, 4001.5, 0, 0.4, 1], ['nest', -1851, 3956, 0.3, 0.5, 1], ['rocker', -1863, 3999.5, 0.5, 0.3, 0], ['rocker', -1863, 4003, 2, 0.8, 2], ['logs', -1859, 3974, 0.1, 0.5, 3]];
const ROUND_THINGS = [['sandpit', -2926.8, 4138.5, 0.2, 0.5, 1], ['rocker', -2930.5, 4143.5, 0.8, 0.3, 0], ['rocker', -2923.8, 4143.8, 2.6, 0.7, 2], ['logs', -2927, 4146.4, 0.1, 0.5, 3]];

/** What stands in the play yard and in that of the preschool, or null in another one. inside(x, z): is that in the yard? */
export const yardThings = (ctx, inside) => (inside(-1850.3, 4086.4) ? onGround(ctx, YARD_THINGS) : inside(-1858.5, 4001.5) ? onGround(ctx, PRESCHOOL_THINGS) : null);

export const hogsboPlay = (ctx) => [[-2921.5, 4416.5, THINGS], [-2927, 4142, ROUND_THINGS]].map(([x, z, things]) => ({ x, z, r: 11, edge: [], things: onGround(ctx, things) }));
