// Five rows of terraced houses round (1840,3260) in Toltorp, cut home by home in pipeline/blocks/toltorp_terraces.py. Roofs, roof windows and dormers after the
// city's aerial photos (CC0) of 2015 to 2021. No street photo shows them: the walls are a guess. docs/reference/toltorp-terraces.md
import { LAMELLA } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

/** A home whose ridge runs on along the row, [east, north]. */
const home = (ridge, more) => ({ style: LAMELLA, walls: ['#d3cdbf'], roof: 'gabled', pitch: 0.45, steep: 1, ridge, plain: 1, lights: 1, ...more });
const slope = home([0.69, -0.73]), west = home([0.05, 1]), across = home([1, 0.05]);
/** On the edge of the wood: two dormers side by side on the slope towards it. */
const edge = home([0.05, 1], { boxes: { col: '#6b6259', sill: 1.2, at: [0.27, 0.73], wide: 1, to: [1, 0] } });

// Each row: its look, the colour of its roof, and the middle of every home (x east, z south, metres); the heights are in the data.
const ROWS = [
  [slope, '#b07e69', [[1724, 3256], [1728, 3251], [1735, 3265], [1739, 3260], [1747, 3273], [1750, 3268], [1757, 3282], [1761, 3278]]],
  [slope, '#c98a6b', [[1769, 3291], [1772, 3286]]], // laid anew
  [west, '#95816f', [[1805, 3235], [1805, 3229], [1803, 3247], [1803, 3241], [1802, 3259], [1802, 3253], [1801, 3271], [1800, 3265], [1803, 3283], [1803, 3277]]],
  [across, '#9d8a79', [[1829, 3230], [1835, 3230], [1841, 3232], [1848, 3232], [1854, 3234], [1860, 3234], [1866, 3237], [1872, 3237], [1878, 3240], [1884, 3239], [1890, 3242], [1896, 3241]]],
  [across, '#a08d7c', [[1836, 3289], [1842, 3289], [1848, 3287], [1854, 3286], [1860, 3284], [1866, 3283], [1872, 3281], [1878, 3280]]],
  [edge, '#85786a', [[1920, 3264], [1919, 3258], [1929, 3276], [1928, 3270], [1938, 3287], [1938, 3281], [1947, 3299], [1947, 3293]]],
];
const { LOOKS, named } = nameLooks('toltorpTerraces', ROWS.flatMap(([look, roof, homes]) => homes.map(([x, z]) => [x, z, look, 0, 0, roof])));

export { LOOKS };
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
