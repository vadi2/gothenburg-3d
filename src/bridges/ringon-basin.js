// The small boat harbour in the basin on Ringön that is closed to three sides: a jetty in the shape of a T, one along the west side, booms along the east quay,
// and the boats as they lie on the city's aerial photo of 2025 (CC0), to about half a metre (T36). Drawn by by-hisingsbron.js (jetties, booms, raft) and features/boats.js.
import { pointInRing } from '../core/geo.js';

/** As BY_HISINGSBRON: closed rings, decimetres east and north. */
export const BASIN_PIERS = [
  { colour: 'concrete', p: [3299, 14088, 3281, 14122, 3026, 13982, 3044, 13948, 3098, 13978, 3173, 13822, 3207, 13839, 3132, 13996, 3299, 14088] },
  { colour: 'wood', p: [2763, 13985, 2743, 13975, 3030, 13407, 2977, 13382, 2987, 13360, 3175, 13449, 3165, 13471, 3050, 13417, 2763, 13985] },
];
/** As AFLOAT_THERE: a raft with grey sheets over it. */
export const BASIN_AFLOAT = [{ ring: [[362.9, 1328.9], [367.6, 1321.2], [371.7, 1323.7], [367, 1331.4]], high: 1.3, deck: 'concrete', side: 'pier' }];

const OUT = [-0.857, -0.514], quay = (n) => [349 + 0.6 * (1365 - n), n]; // straight out from the east quay, and its edge: east and north
const from = ([e, n], [de, dn], l) => [e + de * l, n + dn * l].map((v) => Math.round(v * 10) / 10);
/** As ARMS: thin booms, from the quay or the jetty outwards. */
export const BASIN_BOOMS = [...[1365.7, 1363.1, 1360.5, 1357.9, 1355.3, 1352.7, 1343.8, 1340.6, 1338.6, 1335.4].map((n) => [from(quay(n), OUT, 0.8), from(quay(n), OUT, 8.8)]), [[295, 1360.6], [303, 1363.6]]];

const LONG = [6, 6, 6, 10]; // m, the models in features/boats.js: covered, with a windscreen, with a cabin, sailing yacht
const NNW = [-0.46, 0.89], ENE = [0.87, 0.48], IN = OUT.map((v) => -v);
/** What: 0 to 3 as in LONG; m east and north; the way the bow points; length. */
const LIE = [
  [2, 281.5, 1393.6, NNW, 11.5], [2, 286.4, 1383.2, NNW, 9.5], [1, 290.7, 1374.4, NNW, 8.5], [2, 294.9, 1366.4, NNW, 8.8], // along the jetty in the west
  [3, 303.4, 1356.2, ENE, 8.6], [3, 305.4, 1352.4, ENE, 8.8], [2, 311.2, 1347.4, ENE, 11.5],
  [2, 310.4, 1405.4, ENE, 12.5], [3, 323.8, 1402.4, ENE, 7.8], [3, 303.2, 1391.4, NNW, 7.4], [2, 317.9, 1394.2, NNW, 8], [0, 321.8, 1394.6, NNW, 8.4], [3, 319.4, 1380.6, ENE, 8], // round the T
  [2, 335.9, 1374.5, NNW, 11], [1, 339.3, 1377.6, NNW, 9], // along the east quay
  [2, 343, 1365, OUT, 9.4], [3, 354, 1348, IN, 8.4], [2, 354.8, 1344.9, IN, 9.6], [3, 357.6, 1339.2, IN, 9], [1, 362.2, 1334.8, IN, 6.4], [3, 363.6, 1324.2, NNW, 8.4], // between the booms
];
export const BASIN_BERTHS = LIE.map(([kind, e, n, [de, dn], l], i) => ({ x: e, z: -n, kind, tone: (i * 0.618) % 1, heading: Math.atan2(de, -dn), size: l / LONG[kind] }));

/** The boats that boats.data.json has in the basin give way to these. */
const BASIN = [262, -1415, 330, -1418, 380, -1322, 330, -1325, 296, -1336];
export const inBasin = (x, z) => pointInRing(x, z, BASIN);
