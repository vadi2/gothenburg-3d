// The nursery by Burgården (1205, 315) and the strip of play ground along the long school (1208, 636) (T28), after the city's aerial photo of 2025 (CC0), to about half a metre. What a toy is, how high things
// are and what grows in a bed is a guess, as is the ground in the houses' shadow. Metres, x east and z south.
import { bedRows } from './bed-rows.js';
import { disc } from './brunnsbo-towers.js';
import { OVER_PATH } from './over-path.js';
import { placesOf } from './skar-play.js';
import { soft } from './slottsskogen-ground.js';

// The nursery: pale sand round three round beds under trees, a ring of stumps between tunnels of willow, rubber and a small court of artificial grass.
const SAND = [[1203, 299.6], [1211, 298], [1215, 301], [1217.2, 307], [1218.4, 312], [1222, 312.6], [1224.6, 319.8], [1220, 321], [1220.4, 324.2], [1215, 326.4], [1214.8, 334.8], [1213.2, 332], [1209.6, 323.4], [1202.4, 322.6], [1195, 325.6], [1190, 312.4], [1194, 304], [1197.5, 301.4]];
const ROUNDS = [disc(1201, 304, 1.9, 2), disc(1208.2, 304, 1.8, 2), disc(1204.3, 314.4, 2.8)];
const COURT = [[1224.4, 320.8], [1229.8, 333], [1219.9, 335.8], [1219.9, 329.8], [1215.2, 329.8], [1215, 326.4], [1220.8, 324.4]];

// The strip: slabs from the house to the car park, with rounds of rubber and beds of shrubs in a row.
const STRIP = [[1200, 629.2], [1236, 624.4], [1236, 638.6], [1220, 639.8], [1205, 641.6], [1194, 643.4], [1185, 644], [1184.6, 631.4]];
const BLUE = soft([[1204.4, 636.6], [1202.6, 635.8], [1199.8, 635.8], [1197.6, 636.6], [1196.6, 637.8], [1197.4, 639], [1199.4, 639.6], [1202, 639.7], [1204.4, 639.5]]); // 1.5 m further north than on the photo and flatter: the map's parking bays begin there
const GREEN = [[1207.6, 634.2], [1218.4, 632.6], [1218, 635], [1216.6, 637], [1214.4, 638.3], [1211.8, 638.6], [1209.4, 637.4], [1208, 635.8]];
const STRIP_BEDS = [[[1194, 632.9], [1199.8, 632.2], [1199.8, 634.2], [1194, 635]], [[1204.4, 632.4], [1209, 631.8], [1209, 633.4], [1204.4, 634.2]], [[1212, 631], [1220.8, 630], [1220.8, 632], [1212, 632.8]], [[1184.8, 635], [1191.4, 634.6], [1191.4, 636.2], [1184.8, 636.9]]];

/** For BESIDE in features/pitches.js; the later is seen. Every ring begins east of 1200, where that file starts a new square. */
export const BURGARDEN_GROUND = [
  ['beachsand', SAND], ...ROUNDS.map((ring) => ['trodden', ring]), ...[[1213.3, 314.5, 2.8], [1217.9, 321.4, 2.4], [1215.1, 324.6, 4]].map(([x, z, r]) => ['trodden', disc(x, z, r, 0.9)]), ['playsage', COURT],
  ['playstone', STRIP],
  ...[['blue', BLUE], ['white', [[1204.4, 637.6], [1204.4, 638.3], [1200, 638.4], [1197, 638.2], [1197, 637.5], [1200, 637.7]]], ['playsage', GREEN], ['playsage', [[1220.2, 635.8], [1231.4, 634.2], [1231.4, 638], [1220.2, 639.2]]], ['playcoral', [[1225.2, 626], [1232.4, 625.1], [1232.4, 630.2], [1225.2, 631]]],
    ...STRIP_BEDS.map((ring) => ['mud', ring])].map(([kind, ring]) => [kind, ring, null, OVER_PATH, [1210, 636]]), // over the map's path between the house and the car park
];
/** Nothing is planted there by chance. */
export const BURGARDEN_KEPT = [[[1187, 305], [1203, 298.6], [1212, 297], [1216, 300], [1231, 333], [1219.6, 337], [1214, 336], [1208, 324], [1195, 326.6]], [[1184, 630.6], [1236.4, 624], [1236.6, 639.4], [1205, 642.4], [1184.6, 645]]];

const row = ([[ax, az], [bx, bz], wide, h, kind = 'shrubs'], i) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: (i * 0.382) % 1, bedded: 1 });
export const BURGARDEN_SHRUBS = [
  ...[[[1211, 315.4], [1215.6, 313.6], 1.6, 1.8], [[1216, 321.6], [1219.8, 321.2], 1.5, 1.6], [[1211.6, 325], [1218.6, 324.2], 1.2, 1.3], [[1205.4, 639.9], [1219.6, 638.9], 0.9, 1.1, 'hedge'], [[1220.6, 639], [1231, 638.2], 0.7, 1.1, 'hedge']].map(row), // willow by the ring of stumps; along the car park
  ...[[1200.6, 303.4], [1202, 304.8], [1207.6, 303.6], [1208.8, 304.8]].map(([x, z], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide: 2.2 + 0.4 * (i % 2), h: 1.5 + 0.3 * (i % 3), luck: (i * 0.382) % 1, bedded: 1 })), // in the round beds
  ...bedRows(STRIP_BEDS).map(([x, z, dx, dz, len], i) => ({ x, z, rot: Math.atan2(dx, dz), len, wide: 1.2, h: 0.8 + 0.2 * ((i * 0.618) % 1), kind: 'shrubs', luck: (i * 0.382) % 1, bedded: 1 })),
];

/** For placePlay(). */
export const burgardenPlay = (ctx) => placesOf(ctx, [
  [1207, 315, 28, [['tower', 1222.8, 324.8, 0.3, 0.5, 1], ['swings', 1217.4, 328, 1.2, 0.4, 0], ['rocker', 1212.4, 306.4, 0.2, 0.5, 2], ['rocker', 1211.8, 311, 0.4, 0.3, 1], ['bar', 1194.6, 314.6, 0.6, 0.6, 0], ['rocker', 1193.6, 320.6, 1.3, 0.7, 3], ['nest', 1202.4, 308, 0.4, 0.4, 0], ['logs', 1212, 319.4, 0.2, 0.5, 0], ['greenBench', 1198.6, 308.2, 0.7, 0.6, 0]]],
  [1210, 635, 28, [['rocker', 1199.8, 636.8, 0.4, 0.5, 1], ['rocker', 1202, 639, 1.2, 0.3, 2], ['bar', 1213.4, 635.4, 1.4, 0.6, 0], ['greenTable', 1227.2, 633, 1.5, 0.4, 0], ['greenBench', 1207, 636.6, 1.4, 0.7, 0], ['nest', 1228.8, 628, 1.4, 0.5, 0]]],
]);
