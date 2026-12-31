// The yard and the hilltop of the manor Stora Katrinelund (T46), read off the city's aerial photos of 2021 and 2025 (CC0) to about half a metre: gravel round the bed between the wings, a hedge in an arc
// in it, the paved forecourt in the west, brown gravel in the eastern avenue, bark round the young trees, and on the hill a round terrace with a stone table. features/katrinelund-yard.js builds table and seat.
// Guesses: what grows in the beds, how high seat, table and hedges are, that the grey disc between the avenues is a bed (it was grass in 2021), and where the tables stand. The houses: landmarks/stora-katrinelund.js.
import { oval } from './oval.js';
import { OVER_PATH, withHoles } from './over-path.js';
import { yardSpots } from './yard-spots.js';

/** An outline round a line, `wide` m wide. */
export const strip = (line, wide) => {
  const side = (s) => line.map(([x, z], i) => {
    const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], long = Math.hypot(bx - ax, bz - az);
    return [x - ((bz - az) / long) * s * wide / 2, z + ((bx - ax) / long) * s * wide / 2];
  });
  return [...side(1), ...side(-1).reverse()];
};
/** Points on an arc round x, z: from one angle to the other, 0 east and 90 south. */
const arc = (x, z, r, from, to, n) => Array.from({ length: n }, (_, i) => { const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });

const BED = [1268.7, 366], RING = oval(...BED, 6.3);
const FORECOURT = [[1239.6, 337.2], [1250.3, 335.6], [1251.2, 345.2], [1252.1, 354.7], [1241.4, 355.8]];
const EARTH = [[1242.4, 356.8], [1251.6, 356], [1251.8, 362.8], [1243.6, 363.6]];
const ROUND = [1261.3, 305.8];
/** Middle of the terrace on the hill; its radius, of its table, of the middle of its seat; the seat is open between these angles, where the path arrives in the east (PAVED in pipeline/small_parks.py). */
export const TERRACE = { x: 1270.5, z: 396, r: 3.9, table: 1.1, seat: 3.4, open: [-25, 25] };
const TREES = [[1287.6, 308], [1293.2, 307.6], [1288.4, 313.2], [1293.6, 312.8], [1288.8, 318.4], [1293.6, 317.6], [1298.8, 316.8], [1289.2, 323.6], [1294, 322.8], [1299.2, 322], [1289.6, 328.4], [1294.4, 327.6],
  [1299.6, 327.2], [1290.4, 337.6], [1295.2, 336.4], [1299.6, 334.4], [1296.4, 341.2]];

/** The planted strips before the manor's front, on either side of its door. */
const FRONT = [[[1255.6, 344.35], [1263, 343.45]], [[1267.4, 342.9], [1274.8, 342]]];
/** Bare earth in the northern half of the bed, outside the hedge. */
const crescent = [...arc(...BED, 5, 190, 350, 15), ...arc(1268.5, 365.2, 3.4, 355, 175, 13)];
const TRACK = [[1271.6, 384.7], [1268, 385.6], [1265.4, 387.5], [1262.4, 390.2], [1260.4, 392.4], [1258.6, 397.4]];
/** For BESIDE in features/pitches.js: the later is seen. */
export const KATRINELUND_GROUND = [
  ['palestone', FORECOURT],
  ['asphalt', [[1244.4, 364.2], [1251.9, 363.6], [1253.6, 378.6], [1246.6, 379.6]]],
  ['trodden', EARTH],
  ['gravel', withHoles(RING, [oval(...BED, 5)])],
  ['trodden', crescent], ...FRONT.map((line) => ['trodden', strip(line, 0.9)]),
  ['gravel', [[1268.8, 371.9], [1271, 371.6], [1271.3, 375], [1269.3, 375.2]]],
  ['gravel', [[1274.4, 366.2], [1277.4, 365.9], [1277.5, 367.3], [1274.4, 367.7]]],
  ['avenuegravel', strip([[1270.6, 278], [1271.6, 288], [1273.6, 300], [1274.8, 314], [1275.8, 327.2]], 2.8), null, OVER_PATH],
  ['avenuegravel', strip([[1274.6, 326.6], [1262, 328.9], [1249.4, 331.2]], 2.4), null, OVER_PATH],
  ['avenuegravel', strip([[1276.6, 326.2], [1281.4, 327], [1284.2, 332], [1285.8, 339], [1284.6, 345.4]], 2.2)],
  ['stone', oval(...ROUND, 3.5)], ['trodden', oval(...ROUND, 3.1)],
  ...TREES.map(([x, z]) => ['avenuegravel', oval(x, z, 1.3)]),
  ['trodden', strip(TRACK, 1.2)],
  ['yardstone', oval(1280.4, 402, 1.5)],
  ['palestone', oval(TERRACE.x, TERRACE.z, TERRACE.r)],
];
/** Nothing is planted or set out there by chance. */
export const KATRINELUND_KEPT = [RING, FORECOURT, EARTH, oval(...ROUND, 3.5), oval(TERRACE.x, TERRACE.z, TERRACE.r), strip(TRACK, 2.6)];

const rows = (kind, line, wide, h) => line.slice(1).map(([x, z], i) => {
  const [a, b] = line[i], dx = x - a, dz = z - b;
  return { x: a + dx / 2, z: b + dz / 2, rot: Math.atan2(dx, dz), len: Math.hypot(dx, dz), kind, wide, h, luck: (i * 0.382) % 1, bedded: 1 };
});
const bushes = (points, wide, h) => points.map(([x, z], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h, luck: (i * 0.382) % 1, bedded: 1 })); // bedded: they stand in earth that is laid above
/** What features/seen-courts.js plants: the arc of hedge in the bed and lower plants outside it, clipped balls by the stair, a row on either side of the manor's door, and what grows in the other beds. */
export const KATRINELUND_SHRUBS = [
  ...rows('hedge', arc(1268.5, 365.2, 3.5, 175, 355, 10), 0.5, 0.7),
  ...bushes(arc(1268.6, 365.4, 4.5, 190, 350, 11), 0.8, 0.5),
  ...bushes([[1273.6, 372.8], [1275.4, 371.6], [1273.3, 374.2], [1275, 373.4]], 0.7, 0.65),
  ...FRONT.flatMap((line) => rows('shrubs', line, 0.7, 0.55)),
  ...bushes([[1244.6, 358.4], [1247.6, 357.8], [1250.2, 358.4], [1249.6, 361.2], [1246.8, 361.8]], 1.3, 0.9),
  ...bushes([...arc(...ROUND, 2.3, 0, 324, 10), ...arc(...ROUND, 1.1, 20, 308, 5)], 0.75, 0.5),
];

const AT = [1255.5, 349], ALONG = Math.PI + 0.122; // the yard's tables lie along the manor
/** For YARDS in features/shops/yard-cafes.js. */
export const KATRINELUND_TABLES = { at: AT, along: ALONG, size: [21, 5], planters: [], small: [], long: [[1258.6, 346.6], [1261.6, 346.2], [1271, 345], [1274, 344.6]].map(yardSpots(AT, ALONG)) };
