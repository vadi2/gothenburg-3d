// The playgrounds between the slabs of Kärralund (T66), after the city's aerial photo of 2025, to about half a metre: gravel, sand, low timbers, and what stands on them.
// Where each thing stands is seen; from above it is often a guess which sort it is. See docs/reference/karralund.md.
import { OVER_PATH } from './over-path.js';
import { SCHOOLS_HOUSE, SCHOOLS_PLACES } from './biskopsgarden-schools.js';
import { COURT_PLACES } from './biskopsgarden-west-play.js';
import { LOTS_PLACES } from './karralund-lots.js';
import { playPlaces } from './kalltorp-play.js';

// The turning place south of the first one and the path past it belong to the same gravel; pipeline/asphalt_yards.py has the outline too, which keeps the wood out.
const NORTH = [[3249.7, -74.5], [3258.5, -74.5], [3258.7, -77.5], [3260.3, -80.2], [3250, -79.2], [3250, -81], [3264, -82.8], [3276, -83], [3276, -82], [3265.5, -81], [3261.3, -79], [3260.3, -76.5], [3260.3, -73.9], [3263.2, -71.9],
  [3264.9, -67.4], [3264.3, -62.9], [3261.7, -57.7], [3262.8, -54], [3266.5, -51.7], [3267.7, -48.7], [3267.7, -34], [3237, -34], [3237.4, -36.8], [3239.7, -44.2], [3244.1, -49.5], [3248.6, -51.3], [3249, -63.6]];

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. They lie on one another, and the later is seen. */
export const PLAY_GROUND = [
  ['gravel', NORTH],
  ['sand', [[3249.7, -72], [3259.8, -73], [3262.9, -68], [3263, -63], [3260.4, -58], [3259.3, -54.1], [3251, -54], [3250.8, -60]]],
  ['gravel', [[3221.5, 733.8], [3222.6, 733.8], [3230.2, 735.4], [3230.9, 735.4], [3231, 748.4], [3226.6, 751.1], [3223, 744.4], [3220.2, 737.8], [3220.1, 734.9]]],
  ['paved', [[3222.4, 732.4], [3230.4, 731.8], [3230.2, 735.4], [3226, 735], [3222.7, 734.2]]],
  ['gravel', [[3349.1, 963.5], [3359.5, 959.5], [3363.8, 969.7], [3358, 972], [3357.2, 972.7], [3357.1, 976.2], [3355.4, 978.3], [3352.7, 978.2], [3345.1, 969.4], [3344.7, 968.3], [3344.9, 966.6], [3345.6, 965.4]]],
  ['sand', [[3357, 961.5], [3360.2, 960.9], [3362, 965.6], [3358.4, 967.6], [3357.2, 966]]],
  ['gravel', [[3464.5, 480.4], [3469.9, 482.1], [3473.5, 480.8], [3475.9, 481.3], [3482.4, 483], [3480.4, 494], [3474.2, 492.6], [3472, 502.4], [3471.1, 502.4], [3465.2, 497], [3459, 489.9]]],
  ['sand', [[3464.6, 483.2], [3467, 483.6], [3468.4, 486.4], [3467.4, 488.9], [3464.2, 488.6], [3462.4, 486.6]]],
  ['sand', [[3467, 489.2], [3472.4, 492.5], [3469.3, 498], [3463.8, 494.4]]],
  ['sand', [[3473, 483.6], [3482.1, 485.6], [3480.7, 492.2], [3471.6, 489.8]]],
];

const PLACES = [
  { // between the northern slabs and the wood
    things: [['tower', 3254.6, -69.6, -1.3, 0.4, 1], ['tower', 3258.3, -70.2, 0.05, 0.7, 3], ['logs', 3254.4, -61.6, 1.45, 0.5, 3], ['logs', 3254.8, -57.6, 1.5, 0.3, 3], ['rocker', 3260.1, -63, 0.6, 0.4, 3]],
    edge: [[3249.7, -72, 3254.5, -72.5], [3254.5, -72.5, 3259.8, -73], [3259.8, -73, 3262.9, -68], [3257, -67, 3253.9, -65], [3251, -54, 3259.3, -54.1]],
  },
  { // west of the long slab at 3240, 740
    things: [['tower', 3226.8, 742.4, -0.4, 0.4, 1], ['logs', 3225.4, 737.4, 1.45, 0.5, 3], ['rocker', 3221.4, 735.4, 0.5, 0.4, 0], ['rocker', 3223, 741.6, 1.2, 0.7, 1]],
    edge: [[3230.9, 735.4, 3231, 742], [3231, 742, 3231, 748.4], [3231, 748.4, 3226.6, 751.1], [3226.6, 751.1, 3223, 744.4], [3223, 744.4, 3220.2, 737.8]],
  },
  { // by the lane at 3354, 968
    things: [['tower', 3353.6, 969.8, 0.1, 0.6, 3], ['swings', 3350.8, 965.3, -1.25, 0.3, 3], ['logs', 3355.2, 962.6, 0.25, 0.5, 3], ['rocker', 3359.4, 963.4, 0.4, 0.4, 2]],
    edge: [[3349.1, 963.5, 3354.3, 961.5], [3354.3, 961.5, 3359.5, 959.5]],
  },
  { // between the slabs at 3476, 443 and 3447, 532; the swings stand 2 m east of where the photo has them, clear of the bin that the map has there
    things: [['tower', 3468.2, 494, 0.6, 0.4, 2], ['swings', 3478.6, 488.4, 1.5, 0.3, 2], ['rocker', 3465.9, 484, 0.3, 0.4, 0], ['rocker', 3466.6, 487, -0.6, 0.7, 1], ['rocker', 3467.8, 490.9, 0.2, 0.6, 2]],
    edge: [[3463.8, 494.4, 3467, 489.2], [3467, 489.2, 3472.4, 492.5], [3473, 483.6, 3482.1, 485.6]],
  },
  { // round the play barn of the camping ground (its ground and hedges: karralund-camp.js)
    things: [['tower', 3753.3, 453.2, -0.4, 0.4, 0], ['rocker', 3759.4, 455.4, 0.3, 0.7, 2], ['swings', 3755, 456.6, 1.5, 0.3, 3], ['tower', 3725.2, 457.6, 0.5, 0.5, 1], ['rocker', 3730.6, 459.6, 0.4, 0.4, 2], ['rocker', 3736, 461, 1.1, 0.6, 0], ['logs', 3736.4, 463, 3.2, 0.5, 3]],
    edge: [],
  },
  { // the yard of Kärralundsskolan, and the gravel west of it
    things: [['tower', 3265.8, 429.8, 0.9, 0.4, 1], ['rocker', 3260.9, 435.3, 0.5, 0.4, 0], ['swings', 3237, 450.4, 1.45, 0.3, 3], ['logs', 3240, 455.6, 1.2, 0.5, 3], ['logs', 3244, 462, 0.9, 0.3, 3], ['logs', 3266.4, 449, 0.3, 0.6, 3]],
    edge: [],
  },
];

const UP = 0.16; // m: the timbers show above the sand, which lies on the lawn
const HIGH = OVER_PATH / 10; // m: how high the ground lies that covers a path
export const karralundPlay = (ctx) => [
  ...playPlaces(ctx, [...PLACES, ...COURT_PLACES, ...SCHOOLS_PLACES]).map((place) => ({ ...place, up: UP })),
  ...playPlaces(ctx, [...LOTS_PLACES, ...SCHOOLS_HOUSE]).map((place) => ({ ...place, up: UP + HIGH, things: place.things.map((t) => ({ ...t, y: t.y + HIGH })) })),
];
