// The yard of the brick house on Karl Gustavsgatan (100,1360 in Landala, T59), after the city's aerial photo of 2025 (CC0), to about half a metre, and photos in the city's report on the house:
// asphalt from the walls to a planted bed and to the wood, a large sandpit between timbers with a slide and two things to rock on, benches. The slide's tower and where the benches stand are guesses.
import { onGround } from './skar-play.js';

const SAND = [[95.6, 1364.4], [103.2, 1361.9], [108.4, 1370.9], [100.4, 1374]];

// The map's footway along the house is no path of its own, all of it is one floor of asphalt: dm above the ground, over that path, also where the ground is uneven.
const OVER_PATH = 1.9, WAY = [[60.6, 1360.2], [97.7, 1347.3], [116.5, 1377.3], [124.6, 1400.2]];
/** The strip `half` metres to each side of a way, a piece for every stretch, lapped at the bends. */
export const strips = (way, half) => way.slice(1).map((b, i) => {
  const a = way[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, on = i + 2 < way.length ? 1.6 : 0;
  return [[a, 1, 0], [b, 1, on], [b, -1, on], [a, -1, 0]].map(([p, s, e]) => [p[0] - uz * half * s + ux * e, p[1] + ux * half * s + uz * e]);
});

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. The asphalt in three pieces, round the bed and beside the sand. */
export const KARL_GUSTAV_GROUND = [
  ['asphalt', [[60.4, 1354.3], [97.2, 1341.5], [94, 1352.4], [90.5, 1350.5], [77, 1355.1], [77.2, 1363.4], [77.2, 1365.4], [69.5, 1367.6], [65, 1367]]],
  ['asphalt', [[97.2, 1341.5], [117.5, 1374.6], [108.4, 1370.9], [103.2, 1361.9], [95.6, 1364.4], [90.6, 1361.7], [77.2, 1365.4], [77.2, 1363.4], [91.3, 1358.6], [94, 1352.4]]],
  ['asphalt', [[100.4, 1374], [108.4, 1370.9], [117.5, 1374.6], [126.4, 1400.3], [121.7, 1401.4], [116.5, 1388], [113.5, 1379], [103.5, 1381.8]]],
  ...strips(WAY, 1.5).map((ring) => ['asphalt', ring, null, OVER_PATH]),
  ['sand', SAND],
];

/** Benches as [x, z, rot, metres above the ground: two stand on the strip over the path], for doors.js. */
export const KARL_GUSTAV_BENCHES = [[106.8, 1359.1, -1.02, OVER_PATH / 10], [112, 1367.6, -1.02, OVER_PATH / 10], [80.8, 1348.3, 0.34]];

// four timbers to a side, so that they follow the ground
const TIMBERS = SAND.flatMap((a, i) => [0, 1, 2, 3].map((k) => [k / 4, (k + 1) / 4].flatMap((t) => [0, 1].map((n) => a[n] + (SAND[(i + 1) % 4][n] - a[n]) * t))));

/** The same as places for placePlay(): timbers all round the sand, as high as a step. */
export const karlGustavPlay = (ctx) => {
  const [x, z] = [102, 1368], things = onGround(ctx, [['tower', 103.4, 1366.2, 0.52, 0.4, 1], ['rocker', 99.6, 1366.4, 0.6, 0.4, 0], ['rocker', 101.6, 1371, 2, 0.6, 2]]);
  return [{ x, z, r: 11, up: 0.32, edge: TIMBERS, things }];
};
