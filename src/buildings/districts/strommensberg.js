// Strömmensberg, the north-east of Bagaregården: point houses and long slabs of 1944 to 1958, plain plaster in pale and warm colours under tiled roofs,
// with some newer houses between them. Sources: docs/reference/strommensberg.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#c4683f', RED = '#a94f42', BROWN = '#8a6152', DARK = '#4b4643'; // tiles as in the city's aerial photo of 2025
const SOUTH = [0, -1], WHITE = '#e4e2da';
const slab = (wall, felt, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', tiles: 1, felt, balcony: { cols: [WHITE], every: 3, min: 17 }, ...more });
/** Eight floors on a square plan, the gable to the south with a stack of balconies up its middle. */
const point = (wall, felt, rail = WHITE, more) => slab(wall, felt, { ridge: [0, 1], balcony: { cols: [rail], from: 2, every: 1, to: SOUTH, min: 9 }, ...more });
const brick = (wall, deck, more) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'flat', deck: [deck], cap: deck, ...more });

export const LOOKS = {
  sbWhite: point('#e3e0d6', BROWN), sbCream: point('#e6dfc9', BROWN), sbCreamRed: point('#e6dabb', RED), sbTan: point('#b89a6e', BROWN),
  sbRed: point('#9c4c3d', BROWN), sbSheet: point('#e8e6df', RED, WHITE, { tiles: 0, sheet: '#a5483f', balcony: { cols: [WHITE], from: 1, every: 1, to: SOUTH, min: 9, wide: 1 } }),
  sbPale: point('#e0d9b8', DARK), sbYellow: point('#dfd6a8', '#5f534d'), sbOchre: point('#cf9250', ORANGE), sbShopTower: point('#e0c583', ORANGE),
  sbShop: { style: LAMELLA, plain: 1, walls: ['#d8d2c4'], roof: 'flat', deck: ['#44484b'], cap: '#44484b', hall: 1, shop: { to: [[-0.27, -0.96]], h: 2.5, canopy: '#44484b', portal: null, frame: '#e2ded4' } },
  // 1980s: seven floors in two yellows, balconies on the corners.
  sb80s: slab('#d9b56a', BROWN, { ridge: [0, 1], tiles: 2, bands: { col: '#e8d7a4', from: 0, to: 0.22 }, glazed: 1, balcony: { cols: ['#e3d2a0'], from: 0, every: 4, to: SOUTH, min: 9 } }),
  // Two white-grey towers against the wood.
  sbGrey: { style: LAMELLA, fresh: 1, walls: ['#d4d6d3'], roof: 'hipped', pitch: 0.4, sheet: '#7b8790', balcony: { cols: ['#e8e9e7'], from: 2, every: 1, both: 1, min: 9 } },
  sbBeige: slab('#ddcb9c', BROWN), sbCreamSlab: slab('#e6dcbf', ORANGE, { roof: 'hipped' }), sbCreamLong: slab('#e8e2cf', ORANGE), sbCreamWarm: slab('#e4d5a4', ORANGE),
  sbBeigeHip: slab('#d8c7a0', BROWN, { roof: 'hipped' }), sbBeigeRow: slab('#d6c6a2', BROWN), sbOchreLong: slab('#d9b98a', ORANGE),
  sbPeach: slab('#dfb98d', BROWN, { hues: { cols: ['#dfb98d', '#e2dfd4'], every: 16 }, plain: 1 }), // peach and white by turns
  sbStripes: slab('#e6e3da', ORANGE, { hues: { cols: ['#e6e3da', '#e6e3da', '#e2d3ab', '#a8604a'], every: 14 }, balcony: { cols: [WHITE], every: 2, to: SOUTH, min: 17 } }),
  sbPaleSlab: slab('#d9dad4', ORANGE), sbWhiteSlab: slab('#e4e2da', BROWN), sbWhiteGrey: slab('#e6e5e0', RED, { balcony: { cols: ['#a9aeb0'], every: 2, min: 17 } }),
  sbCreamGrey: slab('#e6d9ae', BROWN, { gable: '#a9aaa6' }), sbOrange: slab('#b95d42', ORANGE), sbSun: slab('#d6b25c', RED),
  sbBrick: brick('#a5685a', '#45494b', { balcony: { cols: ['#d8d5cc'], every: 2, min: 20 } }), sbLowBrick: brick('#7d5a48', '#4a4d4e', { plain: 1, hall: 1 }),
  sbNew: { style: LAMELLA, fresh: 1, walls: ['#cdbd9f'], brick: 1, roof: 'gabled', tiles: 1, sheet: '#c3c9cc', balcony: { cols: ['#2d2f31'], every: 2, min: 12 } }, // 2017
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [2824, -1347, 'sbCream'], [2867, -1369, 'sbTan'], [2906, -1402, 'sbWhite'], [2920, -1357, 'sbSheet'], [2956, -1386, 'sbRed'], [2842, -1424, 'sbCreamRed'],
  [3092, -1528, 'sbPale'], [3116, -1570, 'sbOchre'], [3156, -1593, 'sbYellow'], [3047, -1521, 'sbShopTower'], [3038, -1520, 'sbShop'],
  [2978, -1564, 'sb80s'], [3012, -1556, 'sb80s'], [2787, -1624, 'sbGrey'], [2796, -1650, 'sbGrey'],
  [2833, -1735, 'sbBeige'], [2805, -1715, 'sbCreamSlab'], [2821, -1676, 'sbCreamSlab'], [2893, -1653, 'sbCreamLong'], [2894, -1582, 'sbBeige'], [2944, -1528, 'sbBeigeHip'],
  [2839, -1464, 'sbPeach'], [2949, -1444, 'sbStripes'], [3022, -1382, 'sbPaleSlab'], [3033, -1344, 'sbWhiteSlab'], [3117, -1403, 'sbCreamWarm'],
  [3213, -1516, 'sbWhiteGrey'], [3211, -1524, 'sbCreamWarm'], [3183, -1505, 'sbCreamWarm'], [3155, -1486, 'sbBeigeRow'], [3125, -1468, 'sbBeigeRow'], [3114, -1611, 'sbOchreLong'],
  [2982, -1614, 'sbBrick'], [3030, -1659, 'sbBrick'], [2984, -1657, 'sbBrick'], [3079, -1492, 'sbLowBrick'], [3090, -1443, 'sbNew'],
  [2899, -1242, 'sbCreamGrey'], [2896, -1275, 'sbOrange'], [2964, -1275, 'sbSun'], // Storhöjdsgatan; the last one's place is likely, not sure
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
