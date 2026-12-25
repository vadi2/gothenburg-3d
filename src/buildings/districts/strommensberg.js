// Strömmensberg, the north-east of Bagaregården: point houses and long slabs of 1944 to 1958, plain plaster in pale and warm colours under tiled roofs,
// with some newer houses between them. Sources: docs/reference/strommensberg.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#c4683f', RED = '#a94f42', BROWN = '#8a6152', DARK = '#4b4643'; // tiles as in the city's aerial photo of 2025
const SOUTH = [0, -1], WHITE = '#e4e2da';
const slab = (wall, felt, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', tiles: 1, felt, balcony: { cols: [WHITE], every: 3, min: 17 }, ...more });
/** A square plan with the gable to the south; there the balconies stand in two stacks, or as `at` says. `hall`: floors above the slope the house stands in. */
const point = (wall, felt, hall, at, more) => slab(wall, felt, { hall, ridge: [0, 1], balcony: { cols: [WHITE], from: 1, every: 2, to: SOUTH, min: 9, ...at }, ...more });
const THREE_STACKS = { from: 0 }, MIDDLE = { every: 1, wide: 1 };
const eighties = (hall, at) => slab('#d9b56a', BROWN, { hall, ridge: [0, 1], tiles: 2, bands: { col: '#e8d7a4', from: 0, to: 0.22 }, glazed: 1, balcony: { cols: ['#e3d2a0'], to: SOUTH, ...at } });
const brick = (wall, deck, more) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'flat', deck: [deck], cap: deck, ...more });

export const LOOKS = {
  sbWhite: point('#e3e0d6', BROWN, 7, THREE_STACKS), sbRed: point('#9c4c3d', BROWN, 7, THREE_STACKS), sbCream: point('#e6dfc9', BROWN, 7), sbTan: point('#b89a6e', BROWN, 7),
  sbSheet: point('#e8e6df', RED, 7, MIDDLE, { tiles: 0, sheet: '#a5483f' }), sbCreamRed: point('#e6dabb', RED, 8, MIDDLE),
  sbPale: point('#e0d9b8', DARK, 7, { every: 9 }), sbYellow: point('#dfd6a8', '#5f534d', 8), sbOchre: point('#cf9250', ORANGE, 6), sbShopTower: point('#e0c583', ORANGE, 8),
  sbShop: { style: LAMELLA, plain: 1, walls: ['#d8d2c4'], roof: 'flat', deck: ['#44484b'], cap: '#44484b', hall: 1, shop: { to: [[-0.27, -0.96]], h: 2.5, canopy: '#44484b', portal: null, frame: '#e2ded4' } },
  // 1980s: seven floors in two yellows, balconies on the corners; the second one's south wall is stepped, and only its outer steps have them.
  sb80s: eighties(7, { from: 0, every: 4, min: 9 }), sb80sStepped: eighties(6, { from: 0, every: 4, min: 4.2, max: 6 }),
  // Two white-grey towers against the wood.
  sbGrey: { style: LAMELLA, fresh: 1, walls: ['#d4d6d3'], roof: 'hipped', pitch: 0.4, sheet: '#7b8790', balcony: { cols: ['#e8e9e7'], from: 2, every: 1, both: 1, min: 9 } },
  sbBeige: slab('#ddcb9c', BROWN), sbCreamSlab: slab('#e6dcbf', ORANGE, { roof: 'hipped' }), sbCreamLong: slab('#e8e2cf', ORANGE), sbCreamWarm: slab('#e4d5a4', ORANGE),
  sbBeigeHip: slab('#d8c7a0', BROWN, { roof: 'hipped' }), sbBeigeRow: slab('#d6c6a2', BROWN), sbOchreLong: slab('#d9b98a', ORANGE),
  sbPeach: slab('#dfb98d', BROWN, { hues: { cols: ['#dfb98d', '#e2dfd4'], every: 16 }, balcony: undefined, plain: 1 }), // peach and white by turns
  sbStripes: slab('#e6e3da', ORANGE, { hues: { cols: ['#e6e3da', '#e6e3da', '#e2d3ab', '#a8604a'], every: 14 }, balcony: { cols: [WHITE], every: 2, to: SOUTH, min: 17 } }),
  sbPaleSlab: slab('#d9dad4', ORANGE), sbWhiteSlab: slab('#e4e2da', BROWN), sbWhiteGrey: slab('#e6e5e0', RED, { balcony: { cols: ['#a9aeb0'], every: 2, min: 17 } }),
  sbCreamGrey: slab('#e6d9ae', BROWN, { gable: '#a9aaa6' }), sbOrange: slab('#b95d42', ORANGE), sbSun: slab('#d6b25c', RED),
  sbBrick: brick('#a5685a', '#45494b', { balcony: { cols: ['#d8d5cc'], every: 2, min: 20 } }), sbBrickRidge: brick('#a5685a', undefined, { roof: 'gabled', pitch: 0.13, span: 16, sheet: '#66737f', deck: undefined, stack: 0, lights: 0, balcony: { cols: ['#d8d5cc'], every: 2, min: 20 } }), sbLowBrick: brick('#7d5a48', '#4a4d4e', { plain: 1, hall: 1 }),
  sbNew: { style: LAMELLA, fresh: 1, walls: ['#cdbd9f'], brick: 1, roof: 'gabled', tiles: 1, sheet: '#c3c9cc', balcony: { cols: ['#2d2f31'], every: 2, min: 12 } }, // 2017
};

// The middle of the box round each house (metres east and south), its look, and its height in decimetres where the map is more than a metre off: the roof edge
// in the city's base map, less the 1.9 m by which the game's ground lies below that map's, and 6 for the part of the roof that extrude.js counts in.
const HOUSES = [
  [2824, -1347, 'sbCream'], [2867, -1369, 'sbTan', 196], [2906, -1402, 'sbWhite'], [2920, -1357, 'sbSheet'], [2956, -1386, 'sbRed'], [2842, -1424, 'sbCreamRed'],
  [3092, -1528, 'sbPale'], [3116, -1570, 'sbOchre', 185], [3156, -1593, 'sbYellow', 226], [3047, -1521, 'sbShopTower'], [3038, -1520, 'sbShop'],
  [2978, -1564, 'sb80s'], [3012, -1556, 'sb80sStepped'], [2787, -1624, 'sbGrey'], [2796, -1650, 'sbGrey'],
  [2833, -1735, 'sbBeige', 157], [2805, -1715, 'sbCreamSlab'], [2821, -1676, 'sbCreamSlab'], [2893, -1653, 'sbCreamLong'], [2894, -1582, 'sbBeige'], [2944, -1528, 'sbBeigeHip', 153],
  [2839, -1464, 'sbPeach', 138], [2949, -1444, 'sbStripes', 130], [3022, -1382, 'sbPaleSlab'], [3033, -1344, 'sbWhiteSlab'], [3117, -1403, 'sbCreamWarm'],
  [3213, -1516, 'sbWhiteGrey'], [3211, -1524, 'sbCreamWarm'], [3183, -1505, 'sbCreamWarm'], [3155, -1486, 'sbBeigeRow'], [3125, -1468, 'sbBeigeRow'], [3114, -1611, 'sbOchreLong'],
  [2982, -1614, 'sbBrickRidge'], [3030, -1659, 'sbBrickRidge'], [2984, -1657, 'sbBrick'], [3079, -1492, 'sbLowBrick'], [3090, -1443, 'sbNew', 114],
  [2899, -1242, 'sbCreamGrey', 112], [2896, -1275, 'sbOrange'], [2964, -1275, 'sbSun'], // Storhöjdsgatan; the last one's place is likely, not sure
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
