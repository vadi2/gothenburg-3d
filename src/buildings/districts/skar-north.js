// Odd ones in Skår: the terrace of homes that step back one by one behind Sankt Sigfridsgatan, the brick house by the old churchyard, the porches
// and dormers of the terraces round paved courts, and the roofs of Skårsskolan.
// Roofs after the city's aerial photo of 2025; the walls of the terrace are a guess. See docs/reference/skar.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const school = (felt, more) => ({ style: LAMELLA, walls: ['#8a5a4a'], brick: 1, hall: 2, plain: 1, tiles: 1, roof: 'gabled', pitch: 0.36, felt, ...more });

const brick = (deck) => ({ style: LAMELLA, walls: ['#80503f'], brick: 1, roof: 'flat', deck: [deck], cap: '#a87a66', plain: 1 });
const porch = (x) => ({ style: LAMELLA, walls: ['#6f4a3c'], brick: 1, plain: 1, roof: 'skillion', pitch: 0.2, sheet: '#7fa89a', falls: [x, -1080] });
export const LOOKS = {
  // Six homes under flat roofs of beige sheet, cut apart in pipeline/blocks/skar_steps.py.
  skarSteps: { style: LAMELLA, walls: ['#ddd5c6'], roof: 'flat', deck: ['#cdbea8'], cap: '#e8dfd0', plain: 1, fresh: 1 },
  // Red-brown brick with an edge of brick round a flat grey roof. Cut into its parts in pipeline/blocks/skar_kalleback_levels.py.
  skarBrickBlocks: brick('#80888b'),
  skarBrickLow: brick('#8f8580'), // the low part, under a paler, redder felt
  // The porches in the courts between the terraces, each for two homes: a roof of green copper that falls away from the houses behind it.
  skarPorchWest: porch(4000), skarPorchEast: porch(1000),
  // The rows behind them: two small dormers of green copper for every home on both slopes.
  skarCourtRow: { style: LAMELLA, walls: ['#e3e0d7'], tiles: 1, plain: 1, roof: 'gabled', pitch: 0.78, boxes: { col: '#7fa89a', every: 5.5, sill: 0.4 } },
  schoolSolar: school('#b06a49', { solar: { to: [-0.8, -0.6] } }),
  schoolOrange: school('#c77a54', { roof: 'hipped' }),
  schoolBrown: school('#8a7566', { roof: 'hipped' }),
};

const HOUSES = [
  ...[[2112, 1289], [2117, 1298], [2124, 1309], [2129, 1320], [2136, 1331], [2142, 1343]].map(([x, z]) => [x, z, 'skarSteps']),
  [1868, 1095, 'skarBrickBlocks'], [1880, 1111, 'skarBrickBlocks'], [1896, 1116, 'skarBrickLow'], [1890, 1116, 'skarBrickLow'],
  [2394, 1903, 'schoolSolar'], [2444, 1908, 'schoolOrange'], [2467, 1891, 'schoolOrange'], [2436, 1869, 'schoolBrown'],
  ...[[2365, 1105], [2365, 1090], [2368, 1116], [2375, 1128], [2408, 1036], [2408, 1052], [2410, 1062], [2418, 1076], [2418, 1092], [2421, 1102], [2428, 1115]].map(([x, z]) => [x, z, 'skarPorchWest']),
  ...[[2374, 1087], [2382, 1101], [2384, 1112], [2384, 1126], [2417, 1033], [2427, 1058], [2427, 1074], [2435, 1087], [2437, 1098], [2437, 1112]].map(([x, z]) => [x, z, 'skarPorchEast']),
  ...[
    [2359, 1105], [2360, 1110], [2361, 1115], [2362, 1121], [2377, 1058], [2378, 1063], [2380, 1068], [2381, 1074], [2387, 1098], [2389, 1103], [2390, 1108], [2391, 1114], [2401, 1052], [2403, 1057], [2404, 1062], [2405, 1067],
    [2412, 1092], [2413, 1097], [2414, 1102], [2416, 1108], [2421, 1009], [2422, 1014], [2424, 1020], [2430, 1044], [2431, 1049], [2433, 1054], [2434, 1060], [2440, 1084], [2442, 1089], [2443, 1095], [2445, 1100],
  ].map(([x, z]) => [x, z, 'skarCourtRow']),
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
