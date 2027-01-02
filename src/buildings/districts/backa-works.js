// The shops by the motorway north of Brunnsbo, the works behind them down to the river, and Marieholm's works on the other bank, z below -2538, x 1000 to 2000 (T57).
// Outlines and heights: pipeline/beyond_edge.py and pipeline/blocks/backa_works.py. Roofs, solar cells and what stands on the roofs are read off the city's aerial photo of
// 2025. No photo from the street was found: the walls are the colour of their upper edge in that photo where it shows, else a guess. docs/reference/backa-works.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const WHITE = '#dfe0dc', PALE = '#c3c8c8', GREY = '#a4acb0', BLUE = '#8a969d', DARK = '#66727a', BRICK = '#8a5a48', SAND = '#c9bda3', CLOTH = '#e8ebe9';
const SLATE = '#5f6a73', TAR = '#454f57';

/** A hall of corrugated sheet under a flat roof. [x, z]: the middle of the house. */
export const hall = (x, z, wall, more, top) => [x, z, { style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', hall: 1, ...more }, 0, 0, top];
/** The same under a low ridge, up to `span` metres to either side of it. */
export const ridged = (x, z, wall, sheet, more) => hall(x, z, wall, { roof: 'gabled', pitch: 0.12, span: 26, noPlant: 1, sheet, ...more }, sheet);
/** Of brick, with a ridge, and storeys as in an ordinary house: not one high hall. */
export const brick = (x, z, sheet, more) => ridged(x, z, BRICK, sheet, { brick: 1, pitch: 0.3, hall: undefined, ...more });
/** A tent of white cloth over a frame. */
export const tent = (x, z) => ridged(x, z, CLOTH, CLOTH, { pitch: 0.28, eaves: 0.05 });
export const office = (x, z, wall, top, floors, more) => [x, z, { style: MODERN, walls: [wall], brick: 0, roof: 'flat', cap: WHITE, ...more }, 0, 0, top, floors];

// The streets run a little askew here: metres along ALONG and ACROSS from a point.
const ALONG = [0.966, 0.259], ACROSS = [-0.259, 0.966];
/** Four corners of a piece on a roof, `long` metres ACROSS and `wide` ALONG, from its northern corner in the west. */
const piece = (x, z, long, wide) => [[0, 0], [long, 0], [long, wide], [0, wide]].flatMap(([a, b]) => [x + ACROSS[0] * a + ALONG[0] * b, z + ACROSS[1] * a + ALONG[1] * b]).map((v) => Math.round(v * 10) / 10);

const { LOOKS, named: HOUSES } = nameLooks('backaWorks', [
  // By the motorway: a house of offices still being finished in 2025, shops, one of them under solar cells, the second with cells on its northern half
  office(1126, -2750, '#a59f94', '#8f9aa1', 4, { noPlant: 1 }), hall(1125.5, -2744, '#a59f94', { shut: 1 }),
  hall(1141, -2891, PALE), hall(1134, -2835, PALE, {}, '#6c7a84'),
  hall(1155, -2958, WHITE, { cap: WHITE, noPlant: 1, solar: { at: [[1155, -2996, 1138, -2917, 14], [1172, -2992, 1155.5, -2914, 14]] } }, '#6c7a86'),
  hall(1251, -2955, WHITE, { cap: WHITE }), hall(1232, -2746, BLUE, { noPlant: 1, solar: { at: [[1228.5, -2765, 1216.5, -2723, 17], [1250, -2759, 1240, -2719, 15]] } }), hall(1221.5, -2703, BLUE, {}, '#6c7882'),
  // The builders' merchant: the hall in the north, a deck, the hall in the south with its plant in a box of sheet
  hall(1339, -2914, GREY, { cap: GREY, noPlant: 1 }), hall(1341, -2889, '#8f918f', { noPlant: 1, plain: 1 }),
  hall(1324, -2842, GREY, { works: [{ at: piece(1314, -2852, 14, 21), skin: 'zinc', walls: 3 }, { at: piece(1315, -2843.5, 3, 5), skin: 'pale', walls: 4.2 }, { at: piece(1330.5, -2842, 4, 5), skin: 'pale', walls: 4.2 }] }),
  hall(1316, -2740, PALE), hall(1366, -2741, PALE), hall(1419, -2904, DARK, {}, SLATE),
  // The long hall under three roofs, and the haulier's with the long skylight
  hall(1286, -3002, SAND), hall(1346, -2986, SAND), hall(1395, -2972, PALE), hall(1430, -2962, PALE),
  hall(1288, -3112, PALE, { works: [{ at: piece(1295, -3154, 84, 3.4), skin: 'slate', walls: 0.6, rise: 0.7 }, { at: piece(1293, -3117, 11, 8), skin: 'white', walls: 2.6 }] }), hall(1271, -3114, PALE),
  hall(1306, -3108, WHITE), hall(1327, -3107, WHITE),
  // A works that has grown roof by roof: two rows of skylights in the south, the pale part with its pipes in the north
  hall(1408, -3071, SAND, { works: [
    { at: piece(1377, -3055.5, 13, 78), skin: 'white', walls: 0.7, rise: 0.8, rows: 8, fill: 0.29 },
    { at: piece(1365, -3036, 21, 43.4), skin: 'white', walls: 0.7, rise: 0.8, rows: 5, fill: 0.32 },
    { at: piece(1370.5, -3142, 27, 23), skin: 'dark', walls: 2.6 }, { at: piece(1397, -3135, 15, 42), skin: 'cream', walls: 4.6, rise: 0.9 }, { at: piece(1405.5, -3118, 9.5, 24), skin: 'cream', walls: 2.8, rise: 0.4 },
    { at: piece(1447, -3118, 38, 26), skin: 'zinc', walls: 2.2 }] }),
  // The old works by the boatyard, brick and sheet round small yards; which part is which is a guess
  hall(1509, -3048, BRICK, { brick: 1 }), brick(1504, -3031, '#7f888d'), brick(1501, -3020, '#a9a596'), hall(1532, -3049, BRICK, { brick: 1 }), ridged(1528, -3029, BLUE, '#737d7f', { pitch: 0.25 }),
  hall(1549, -3022, BLUE), brick(1535, -3009, '#79828a'), hall(1569, -3035, '#9fb0ae', {}, '#9fb0ae'),
  hall(1551, -3080, BLUE), hall(1618, -3064, GREY),
  hall(1608, -3005, WHITE, { cap: WHITE, noPlant: 1 }, '#ccd4d6'), // new in 2025: a frame of steel with a third of its roof on
  hall(1616, -3131, WHITE), hall(1668, -3118, WHITE, {}, '#ddd5c2'),
  // The boatyard: a long hall, a low strip by the water, sheds with the ridge across the quay
  ridged(1522, -2979, BLUE, '#77848c', { pitch: 0.06 }), hall(1518, -2963, BLUE), hall(1573, -2964, BLUE), ridged(1589, -2960, DARK, '#6c7a84', { pitch: 0.1 }), ridged(1608, -2954, DARK, '#6c7a84', { pitch: 0.1 }), hall(1624, -2950, DARK),
  ridged(1519.3, -3297.3, PALE, '#8d9ca6', { pitch: 0.3, plain: 1 }), // a long shed beside the street
  ridged(1480, -2774, '#8f9596', TAR, { pitch: 0.2 }), ridged(1553, -2739, '#8f9596', '#49535c', { pitch: 0.14, span: 32 }),

  // Marieholm: six sheds with ridges side by side along the river, the hall behind them, and the offices, white on top
  ...[[1919, -3047], [1915, -3036], [1906, -3022], [1897, -3008], [1886, -2994], [1875, -2978]].map(([x, z]) => ridged(x, z, BRICK, '#6f7a83', { brick: 1, pitch: 0.2 })),
  hall(1969, -3020, BRICK, { brick: 1 }, '#65727c'), office(2001, -3014, '#6d6660', '#dddcd4', 5),
  tent(1908, -2969), tent(1947, -2973), hall(1982, -2955, GREY), hall(1942, -2943, GREY),
  hall(1879, -2923, PALE), hall(1895, -2910, PALE, { works: [{ at: [1904.5, -2917.5, 1914, -2922.5, 1916.6, -2917.5, 1907, -2911.5], skin: 'white', walls: 2.5, rise: 0.8 }] }),
  [1862, -2892, { style: MODERN, walls: ['#d5d8c4'], brick: 0, roof: 'hipped', pitch: 0.36, sheet: '#dcdddb', eaves: 0.3, soffit: WHITE }, 0, 0, '#dcdddb', 5], // a tower of 17 m under a white pyramid
  hall(1981, -2912, BRICK, { brick: 1 }), hall(1983, -2884, PALE), hall(1918, -2898, BRICK, { brick: 1 }),
  ridged(1939, -2887, BRICK, '#66737c', { brick: 1 }), ridged(1840, -2832, BRICK, '#6d7a83', { brick: 1, pitch: 0.2 }), ridged(1880, -2854, BRICK, '#46525b', { brick: 1, pitch: 0.2 }), hall(1905, -2867, BRICK, { brick: 1 }, '#59636a'),
  [1917, -2874, { style: INDUSTRY, walls: [BRICK], brick: 1, roof: 'hipped', pitch: 0.35, sheet: '#59656e', noPlant: 1 }, 0, 0, '#59656e'],
  [1960, -2862, { style: LAMELLA, walls: ['#cfc6b4'], brick: 0, plain: 1, roof: 'hipped', pitch: 0.4, sheet: '#b0a69d', eaves: 0.4 }, 0, 0, '#b0a69d'], ridged(1954, -2853, DARK, TAR, { pitch: 0.2 }),
  // The timber merchant's two dark halls, then the two great ones: solar cells on the dark one, goods gates along the pale one
  ridged(1863, -2781, DARK, '#39444d', { pitch: 0.17 }), ridged(1923, -2814, DARK, '#39444d', { pitch: 0.17 }), hall(1820, -2749, DARK),
  hall(1862, -2746, BLUE, { noPlant: 1, solar: { at: [[1802, -2722.5, 1863, -2756, 13], [1866, -2763, 1905, -2785, 12.5]] } }, '#63717b'), hall(1925, -2781, BLUE, {}, '#515e68'), hall(1855, -2694, GREY, { cap: PALE }), hall(1799, -2710, PALE), hall(1798, -2686, BLUE),
  // The gas works' own small houses
  ridged(1915, -3089, PALE, '#6f7c86', { pitch: 0.14 }), hall(1945, -3104, WHITE), hall(1948, -3070, WHITE), hall(1986, -3075, GREY),
  // Down by the bridge
  hall(1760, -2606, DARK), ridged(1747, -2579, DARK, TAR), hall(1849, -2616, GREY, { noPlant: 1 }), office(1879, -2611, '#8c8d8a', '#56626a', 4), office(1853, -2595, '#8c8d8a', '#56626a', 3),
  hall(1811, -2585, GREY), hall(1851, -2587, GREY, { noPlant: 1 }), hall(1838, -2582, BRICK, { brick: 1 }), hall(1826, -2568, PALE), office(1865, -2574, '#8c8d8a', '#7e8a92', 3), brick(1853, -2558, '#8b7f78'), hall(1867, -2563, GREY, { noPlant: 1 }), hall(1973, -2582, GREY),
]);
export { HOUSES, LOOKS };

export function settle(buildings) {
  return settleHouses(buildings, HOUSES, LOOKS);
}
