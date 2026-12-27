// The yard between the two long brick houses on Karl Gustavsgatan (190,1470 in Landala, T59), after the city's aerial photo of 2025 (CC0), to about half a metre: asphalt from the western
// house to the beds and lawns, half a disc of paler paving with something dark to climb on, a paved square in the north between hedges. What it is that children climb on is a guess.
import { onGround } from './skar-play.js';
import { strips } from './karl-gustavsgatan-yard.js';

const FLOOR = 0.9, UPPER = 1, OVER_PATH = 1.9; // dm above the ground: over the asphalt of the landuse layer, what lies in that, and over the map's footways
const HUB = [167, 1461], R = 8.7;
const DISC = Array.from({ length: 13 }, (_, i) => -1.99 + (i * (1.17 + 1.99)) / 12).map((a) => [HUB[0] + R * Math.cos(a), HUB[1] + R * Math.sin(a)]);
// a lawn of the landuse layer
const LAWN = [[184.5, 1493], [190.5, 1494.2], [198.5, 1492], [202.5, 1494.5], [208.5, 1500.8], [203, 1506], [191.5, 1510.5], [185.5, 1503.5]];
// The map's footways here are no paths of their own, all of it is one floor of asphalt; they end at the wide one along the eastern house.
const WAYS = [[[171, 1439], [157.2, 1443.6], [161.2, 1455.6], [170.5, 1481.2], [176.8, 1492], [193.4, 1516.4], [212.8, 1503.4]], [[184, 1472.9], [170.5, 1481.2]]];

/** For BESIDE in features/pitches.js: surface, outline in metres, east and south, and height. */
export const KARL_GUSTAV_COURT = [
  // along the western house, up to the beds and the disc, and across between the square and the northern bed
  ['asphalt', [[150.2, 1433.2], [155.5, 1431], [157.2, 1439.2], [165.5, 1437.3], [168.5, 1436.5], [170.4, 1439.1], [171.4, 1442], [168, 1441], [163, 1442.6], [160, 1445.3], DISC[0], DISC[12], [171.5, 1474.5], [173, 1479.7], [167.2, 1482.3]], null, FLOOR],
  // round its northern gable
  ['asphalt', [[152.5, 1412.5], [156.3, 1411], [157.2, 1420.2], [162.5, 1418.4], [164.3, 1421.3], [157.9, 1424], [157.9, 1428.8], [153.4, 1416.3]], null, FLOOR],
  // round the lawn in the south
  ['asphalt', [[177, 1493.2], LAWN[0], ...LAWN.slice(4).reverse(), [212.5, 1502.5], [193.4, 1516.2]], null, FLOOR],
  ['paved', DISC, null, UPPER],
  ['paved', [[158.3, 1429.6], [165, 1426.8], [166.5, 1433.2], [158.6, 1434.2]], null, UPPER],
  ['gravel', Array.from({ length: 12 }, (_, i) => [177.6 + 1.9 * Math.cos((i * Math.PI) / 6), 1467.3 + 1.9 * Math.sin((i * Math.PI) / 6)])],
  ...WAYS.flatMap((way) => strips(way, 1.5)).map((ring) => ['asphalt', ring, null, OVER_PATH]),
];

/** Shrubs in the beds, for features/landala-yards.js: from, to and how wide. The narrow one stands between a low wall and the way. */
export const KARL_GUSTAV_ROWS = [
  [[161.5, 1445.6], [163.6, 1451.2], 1.3], [[163.6, 1444.5], [168.1, 1442.9], 1.3], [[169.4, 1443.4], [171.6, 1449.4], 1.3], [[172.8, 1451.4], [175.6, 1457.6], 1.3], [[176.8, 1460.4], [176, 1463.8], 1.3],
  [[166.75, 1428.9], [167.93, 1432.4], 0.6], [[160.6, 1436.2], [164.2, 1435.9], 1.2], [[159.1, 1425.95], [164.5, 1424.05], 1.3],
];

/** For placePlay(): on the disc. */
export const karlGustavCourtPlay = (ctx) => [{ x: HUB[0], z: HUB[1], r: 11, edge: [], things: onGround(ctx, [['pyramid', 169.4, 1459.4, 0.4, 0.5, 0]]) }];
