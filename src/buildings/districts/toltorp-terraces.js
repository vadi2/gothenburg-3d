// Five rows of terraced houses round (1840,3260) in Toltorp, cut home by home in pipeline/blocks/toltorp_terraces.py. Roofs, roof windows and dormers after the
// city's aerial photos (CC0) of 2015 to 2021. No street photo shows them: the walls are a guess. docs/reference/toltorp-terraces.md
import { LAMELLA, PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

/** A home whose ridge runs on along the row, [east, north], with roof windows on the slopes that face `panes`. `fresh`: large plain windows and no brick chimneys.
 * `garden`: [east, north], the side with the front garden and its shed: the door is a quarter of the way along that wall, at the same end in every home of a row. */
const home = (ridge, panes, more) => ({ style: LAMELLA, walls: ['#d3cdbf'], roof: 'gabled', pitch: 0.45, steep: 1, ridge, panes, plain: 1, fresh: 1, ...more });
const slope = home([0.69, -0.73], 'NE'), west = home([0.05, 1], 'EW', { garden: [1, 0] }), north = home([1, 0.05], 'NS', { garden: [0, -1] }), south = home([1, 0.05], 'S', { garden: [0, 1] });
/** On the edge of the wood: two box dormers with flat grey tops side by side on both slopes. */
const edge = home([0.05, 1], '', { garden: [-1, 0], boxes: { col: '#6b6259', lid: '#8b9095', sill: 0.8, at: [0.36, 0.7], wide: 1 } });
/** The sheds in the front gardens, all alike: a flat grey roof. */
const shed = { style: PLAIN, roof: 'flat', walls: ['#c4beb0'], felt: '#7f8280' };

// Each row: its look, the colour of its roof (0: the look's), and the middle of every house (x east, z south, metres); the heights are in the data.
const ROWS = [
  [slope, '#b07e69', [[1724, 3251], [1729, 3256], [1735, 3260], [1739, 3264], [1746, 3268], [1751, 3273], [1757, 3278], [1761, 3282]]],
  [slope, '#c98a6b', [[1768, 3286], [1773, 3291]]], // laid anew
  [west, '#95816f', [[1805, 3235], [1805, 3229], [1803, 3247], [1803, 3241], [1802, 3259], [1802, 3253], [1801, 3271], [1800, 3265], [1803, 3283], [1803, 3277]]],
  [north, '#9d8a79', [[1829, 3230], [1835, 3230], [1841, 3232], [1848, 3232], [1853, 3234], [1860, 3234], [1866, 3237], [1872, 3237], [1878, 3240], [1884, 3239], [1890, 3242], [1896, 3241]]],
  [south, '#a08d7c', [[1836, 3289], [1842, 3289], [1848, 3287], [1854, 3286], [1860, 3284], [1866, 3283], [1871, 3281], [1878, 3280]]],
  [edge, '#85786a', [[1920, 3264], [1919, 3258], [1929, 3275], [1928, 3269], [1938, 3287], [1938, 3281], [1947, 3299], [1947, 3293]]],
  [shed, 0, [[1738, 3243], [1749, 3252], [1759, 3261], [1770, 3271], [1780, 3281]]], // by the lane behind the terrace at 1749,3271
  [shed, 0, [[1812, 3264], [1812, 3270], [1813, 3252], [1814, 3240], [1814, 3258], [1814, 3276], [1815, 3246], [1815, 3282], [1816, 3228], [1816, 3234]]],
  [shed, 0, [[1831, 3243], [1837, 3243], [1843, 3246], [1849, 3246], [1855, 3248], [1861, 3248], [1867, 3250], [1873, 3250], [1880, 3253], [1886, 3252], [1892, 3255], [1898, 3254]]],
  [shed, 0, [[1835, 3278], [1840, 3278], [1847, 3275], [1853, 3275], [1858, 3273], [1864, 3272], [1871, 3270], [1876, 3270]]],
  [shed, 0, [[1907, 3260], [1907, 3266], [1916, 3272], [1917, 3278], [1925, 3283], [1926, 3289], [1934, 3295], [1935, 3301]]],
];
const { LOOKS, named } = nameLooks('toltorpTerraces', ROWS.flatMap(([look, roof, homes]) => homes.map(([x, z]) => [x, z, look, 0, 0, roof || undefined])));

/** A point, [x, z] in metres, on the wall of the ring `r` that lies furthest towards [east, north]: a quarter of the way along it, in the middle of the first
 * of its two window bays. Its middle is the line between the bays: rounding would choose one. */
export function doorOf(r, [ex, ey]) {
  let best = -Infinity, at;
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, x = (r[i] + r[k]) / 20, y = (r[i + 1] + r[k + 1]) / 20, far = x * ex + y * ey;
    if (far > best) { best = far; at = [(r[i] * 3 + r[k]) / 40, -(r[i + 1] * 3 + r[k + 1]) / 40]; }
  }
  return at;
}

export { LOOKS };
export function settle(buildings) {
  const n = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('toltorpTerraces')) {
    b.panes = LOOKS[b.look].panes;
    if (LOOKS[b.look].garden) b.doors = doorOf(b.r[0], LOOKS[b.look].garden);
  }
  return n;
}
