// The playground at the north end of Näckrosdammen (T46), off the city's aerial photos of 2021 and 2025 (CC0), to about half a metre: a round floor of green rubber, pale gravel round it between
// boulders, and a beach of sand down to the pond. A frame with swings, something to climb, a tower, boulders and stones on the sand are seen; which sort each is was guessed from its shadow.
// Its beds are in the landuse layer (GROUND in pipeline/small_parks.py), which has lawn under all this.
import { pointInRing } from '../core/geo.js';
import { playPlaces } from './kalltorp-play.js';
import { OVER_PATH } from './over-path.js';

const oval = (x, z, a, b, n = 24) => Array.from({ length: n }, (_, i) => [x + a * Math.cos((i / n) * 2 * Math.PI), z + b * Math.sin((i / n) * 2 * Math.PI)]);
/** The sand, down to the water. No reeds grow along it. */
export const NACKROS_BEACH = [[958.8, 1307.4], [962, 1307], [968, 1308.4], [974, 1307.6], [976.4, 1311], [977, 1322], [974.6, 1322.6], [969.2, 1319.1], [963, 1316.1], [958.8, 1315.5]];

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. The map's path along the pond runs through under it:
 *  on the photos no line shows on the sand. */
export const NACKROS_GROUND = [
  ['gravel', [[949, 1309.4], [949.6, 1306.6], [954.5, 1306.2], [956.8, 1302.5], [956.6, 1297.5], [958.2, 1293.4], [961.5, 1291.2], [966, 1290], [969, 1286.5], [970.6, 1282], [971.2, 1276.5], [972.2, 1270.5], [976.5, 1270.5], [975, 1276.5],
    [976, 1281], [981.4, 1284.2], [985, 1288.4], [986, 1292.6], [984.4, 1297.4], [981.5, 1302.4], [977.8, 1305], [976.4, 1311], [957, 1311.5]], null, OVER_PATH],
  ['beachsand', NACKROS_BEACH, null, OVER_PATH],
  ['courtgreen', oval(965.6, 1299.3, 7, 6.5), null, OVER_PATH],
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const PLACES = [{
  things: [
    ['swings', 961.2, 1297.4, 0, 0.3, 1], ['swings', 965, 1297.4, 0, 0.6, 1], ['pyramid', 969, 1302.2, 0.3, 0.5, 1], ['rocker', 969.4, 1295.8, 0.8, 0.4, 1], ['tower', 979.8, 1292.6, 0.6, 0.5, 1],
    ['boulders', 957, 1296.4, 1.35, 0.2, 0], ['boulders', 959.4, 1292, 0.75, 0.6, 0], ['boulders', 968.4, 1286, 1.1, 0.4, 0], ['boulders', 955, 1304.8, 0.7, 0.8, 0], ['boulders', 982.4, 1285, -0.65, 0.3, 0], ['boulders', 985.6, 1289.6, -1.2, 0.7, 0],
    ['boulders', 971, 1307.8, 0.15, 0.9, 0], ['boulders', 962.6, 1310.8, -0.2, 0.5, 0], ['boulders', 966.8, 1312.6, -0.5, 0.1, 0],
  ],
  edge: [],
}];
/** What stands on the ground laid above stands as high as that, the boulders beside it on the lawn. */
export const nackrosPlay = (ctx) => playPlaces(ctx, PLACES).map((place) => ({
  ...place, things: place.things.map((t) => (NACKROS_GROUND.some(([, ring]) => pointInRing(t.x, t.z, ring.flat())) ? { ...t, y: t.y + OVER_PATH / 10 } : t)),
}));
