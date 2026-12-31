// The yard for steel beams between the railway and Ringön's halls, and the yard for old iron south-west of it, as they stand on the city's aerial photo of 2025 (CC0, T36).
// Places, lengths and colours are the photo's; heights were told from the shadows (a stack throws one two thirds as long as the shed beside it). Drawn by features/steel-yards.js, the
// containers by features/terrain-yards.js. No names, no marks. See docs/reference/goods-yard.md.

import * as CRANE from './crane-yard.js';

// WORKS, GROUND, VANS and GOODS here also hold those of crane-yard.js, so that both go to the shared lists (terrain-yards.js, parked.js, inner-depots.js, pitches.js) by one name.
/** Nothing is invented in these yards: features/terrain-yards.js, traffic/parked.js. [x, z] in m, laid flat. */
export const WORKS = [
  ...CRANE.WORKS,
  [[598, -2034], [636, -2034], [704, -2055], [712, -2046], [752, -2032], [749, -1996], [738, -1980], [700, -1988], [684, -1992], [664, -2016], [600, -2010]],
  [[646, -2014], [668, -2016], [682, -1994], [660, -1990], [646, -1996]],
  [[691, -1778], [735, -1761], [752, -1738], [744, -1728], [715, -1712], [702, -1700], [680, -1700], [668, -1734], [680, -1757]],
].map((r) => r.flat());

/** What lies underfoot, as BESIDE of features/pitches.js: pale grey gravel pressed flat by lorries, and the brown grit among the old iron. */
export const GROUND = [
  ...CRANE.GROUND,
  ['yardgravel', [[598, -2032], [620, -2034.6], [641, -2034], [662, -2041.6], [684, -2048.8], [703.5, -2054.4], [710.5, -2054.4], [712.4, -2046], [734, -2040], [750, -2034.6], [753.6, -2028], [749, -1995], [738, -1981], [706, -1986], [684, -1991], [664, -1989.4], [646, -1994], [646, -2009], [620, -2008], [600, -2012]]],
  ['yardgrit', [[670, -2012.6], [686, -2009.4], [702, -2009.6], [707, -2004], [699, -1998], [690, -1996.6], [685.6, -1994.6], [677.6, -2003]], null, 0.36], // it is greyer here, away from the lorries' lanes
  ['yardgrit', [[731.6, -2037], [744, -2034.8], [750.6, -2031.6], [752, -2024.6], [745, -2023.6], [736, -2024.4], [728.4, -2027.4], [727.6, -2031]], null, 0.36],
  ['ironyard', [[692, -1777.6], [704, -1773], [735, -1761], [752, -1738], [744, -1731], [716, -1709], [704, -1699], [681, -1699], [680.6, -1716], [668.4, -1733.4], [680.4, -1756]]],
];

/** Stacks of beams, layer on layer: middle, the way they lie (degrees, from east to north), length, width, height in m, colours. */
const RUST = ['#715744', '#614a3c', '#7c604a', '#695141', '#86694f'], OLD = ['#665844', '#6f5f48', '#5d513f', '#75664e'], GREY = ['#83898b', '#747b7e', '#969b9c'];
export const SCRAP_COLOURS = ['#655045', '#735b4c', '#554942', '#565b5e', '#4a5c6b', '#7f8281', '#473f3b'];
export const STACKS = [
  [609.6, -2027.6, 10, 18.4, 6.2, 2.5, RUST], [651, -2031.4, 16, 19.5, 5.6, 2.5, OLD], [672.6, -2038.2, 19, 20, 5, 2.4, OLD], [694.2, -2045.3, 19, 19.6, 4.4, 2.4, RUST],
  [740, -2017.6, -8, 19, 3, 1.1, RUST], [741.4, -2021.4, -8, 13, 1.1, 0.7, RUST], [679.6, -2000.6, -55, 12, 1.1, 0.7, RUST], [746.9, -2027.6, 84, 5.5, 2.2, 0.8, GREY],
  // the yard for old iron
  [689, -1771, 62, 8, 2.6, 1, RUST], [684.6, -1758.9, 59, 14.5, 3, 1.1, RUST], [695.6, -1774, -20, 7.5, 1.2, 0.6, RUST], [693, -1758.4, 76, 11, 0.7, 0.4, RUST], [690.8, -1731.4, 87, 12.5, 3, 1.5, RUST],
  [677.2, -1741.6, 60, 6, 3.6, 1.2, ['#8b8578', '#79746b', '#97907f', '#6e5a4a']], [673.4, -1732.2, -40, 6.4, 4, 1.3, ['#6d6a66', '#5c5955', '#7d7a74']], [735.2, -1745.4, 32, 8, 2, 0.9, GREY],
];
/** Steel pipes side by side on the ground: middle, the way they lie, length, how broad the field is, m. */
export const PIPES = [[743.6, -2010.7, -3, 9.6, 7.4], [738.6, -2002, -3, 9.6, 8], [735.6, -1994.4, -3, 8.6, 2.4]];
/** Low frames of steel to lay beams on: middle, way, length, width. */
export const TRESTLES = [[694, -2040.4, 19, 16.5, 1.3], [686, -2034.6, 17, 8.4, 1.8], [714.2, -2006.8, 90, 11.4, 2], [719.6, -2007.3, 0, 6.2, 2], [727.6, -2019.4, 86, 8.6, 1.5], [692, -2010.8, -2, 5.6, 1], [698, -2009.4, -62, 6, 1.6], [701.8, -1994.4, -12, 7.8, 1.1], [684.6, -2012, 0, 5.4, 1.6]];
/** Blocks of concrete, about 2 m square: columns [x, the northernmost one's z, how many, whether the last ones lie one on another]. */
export const BLOCKS = [[710.9, -2041.4, 6], [713.9, -2041.4, 6], [716.9, -2040.9, 5], [719.9, -2040.2, 5], [723, -2039.2, 4], [726, -2038.6, 4], [729, -2037.7, 4], [732, -2036.8, 3], [735.2, -2035.2, 1], [738.1, -2034.4, 1], [741, -2033.7, 1], [672.6, -2013.6, 1], [669.6, -2014.8, 1]];
export const BLOCK = 2.05, STEP = 2.55; // m: how large they are, and from one to the next in a column
/** Dark sheds without windows: middle, way, length, width, height. */
export const SHEDS = [[706.9, -2042.2, 85, 24.6, 5.4, 4.2], [689.2, -1719.8, 87, 9, 3.4, 2.8], [690.6, -1711.4, 87, 6, 3.2, 2.8], [738.2, -1740.2, 32, 5.6, 3.2, 2.7]];
/** Old iron in heaps along the fence, as `scrap` of heaps.js: middle, half the length and width, height, way. */
export const SCRAP = [[717.2, -1762, 3.4, 2, 1.5, -25], [723.8, -1760.8, 2.4, 1.6, 1.1, -25], [732.2, -1756.8, 2, 1.6, 1.1, -40], [700.2, -1767.4, 2.4, 1.6, 1.3, 70], [707.4, -1768.6, 1.8, 1.5, 1.2, 0], [681.4, -1748.8, 2.4, 1.7, 1.3, 40]];
/** Barrels. */
export const BARRELS = [[725.4, -1756], [726.3, -1756.4], [725.7, -1757], [726.8, -1757.3], [724.9, -1757.6], [747.4, -2018.6], [748.3, -2018.7], [747.8, -2019.4]];
/** The arm of an old crane that lies on the ground: from, to, how thick. */
export const JIBS = [[[694, -1731.4], [695.6, -1722.4], 1.1]];
/** [kind, x, z, way it looks, colour]: made by yards/machines.js. */
export const MACHINES = [['excavator', 719.6, -1756.4, 200, '#5d6f7c'], ['loader', 681.3, -1727.6, 80], ['tractor', 699.6, -1756.4, 130, '#3565a8']];

const TEAL = '#2f6b78', BED = '#b9b2a2';
export const LORRIES = [[666.5, -2012.3, 651.5, -2003.6, TEAL, BED], [668, -2008.7, 654.2, -2000.8, TEAL, BED], [670, -2005, 655.4, -1997.5, TEAL, BED]]; // rear end, cab, their colours
/** As INNER_CARS and INNER_VANS of traffic/inner-depots.js: the way they were driven in, the middle of each. */
export const VANS = [...CRANE.VANS, [[0.42, -0.91], [[703.3, -1744.2], [711.4, -1762.6]]], [[0.98, -0.18], [[713.6, -1749.3]]]];
export const CARS = [[[0.93, -0.37], [[742.7, -1735]]], [[0.5, 0.87], [[744.4, -1742.4], [719.4, -1716.3]]]];

/** As GOODS in brunnsbo-works.js. */
export const GOODS = [
  ...CRANE.GOODS,
  ['container', 1.74, ['orange'], 1, [1, 1, 0.88], [637.3, -2026.6]],
  ['container', 0.06, ['blue'], 1, [1.1, 1, 0.66], [731.6, -1984.2], [735.2, -1983.6]],
  ['container', 0.52, ['rust', 'rust'], 1, null, [728.6, -1722], [731.4, -1723.6]],
  ['container', 0.52, ['white'], 1, [1.7, 1, 1], [735.2, -1726]],
  ['skip', 0.5, ['green', 'blue'], 1, null, [704.7, -1754], [712.6, -1768]],
  ['pallets', 1.4, null, 1, null, [679, -2013.6], [604.2, -2020.6], [606, -2020.9], [607.8, -2021.2], [700.6, -2013]],
];
