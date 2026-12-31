// The railway's store by Malmsjögatan (2850, -1990) (T28), after the city's aerial photo of 2025 (CC0): bundles of rails along its edges and in two rows in the middle, parts of switches painted green,
// sleepers, a few white huts. Where things lie, how long they are and their colour is seen, to about half a metre; how high they are, and what the smaller parts are, is a guess. Metres, x east and z south.
// features/rail-store.js draws the rails, the sleepers and the parts, terrain-yards.js the huts, containers and the skip.

const YARD = [[2796, -1991], [2803, -1999.4], [2812, -2008.6], [2821, -2016], [2833, -2018.2], [2852, -2018.8], [2869, -2021.4], [2888.6, -2021], [2897.4, -2006], [2901.4, -1984], [2895, -1976.4], [2797, -1951.9]];
/** features/terrain-yards.js invents nothing here. */
export const STORE_WORKS = [YARD.flat()];

/** For BESIDE in features/pitches.js: grey gravel, and the rough verge along the street. */
export const STORE_GROUND = [
  ['grass', [[2806.4, -2010], [2813, -2017.6], [2820.6, -2025.6], [2826.6, -2028], [2850, -2026.6], [2874, -2027.6], [2886.4, -2028.6], [2888, -2020], [2852, -2017.6], [2820, -2014], [2803.4, -1998.4], [2799.4, -1997.4]]],
  ['storegravel', YARD],
];
export const STORE_KEPT = [[[2794, -1991], [2800, -1999.6], [2820, -2026.6], [2827, -2029], [2887.4, -2029.6], [2890, -2021], [2899, -2005], [2903, -1983], [2895, -1975.6], [2797, -1951]]];

/** Bundles of rails: the middles of both ends, how wide, how many layers. */
export const RAILS = [
  // in the west and north-west
  [[2803.7, -1993], [2805.3, -1974], 1.9, 2], [[2801, -1992.6], [2802.6, -1974.6], 0.7, 1], [[2804.6, -1996.2], [2810.6, -2001.4], 2, 2], [[2811.2, -2003.4], [2816.4, -2007.6], 1.7, 2],
  [[2822.8, -2008], [2831, -2009.4], 0.7, 1], [[2833.4, -2009.2], [2839.2, -2009.5], 1.6, 3],
  // along the northern fence
  [[2856.6, -2013.4], [2867.6, -2014.3], 1, 1], [[2857.4, -2016.4], [2863.8, -2016.3], 0.9, 2], [[2863.6, -2018.4], [2872, -2019.2], 0.7, 1], [[2874.4, -2018.9], [2883.2, -2019.7], 1.1, 2],
  [[2872.2, -2012.7], [2884, -2012.7], 2.3, 2], [[2872.2, -2008.5], [2884, -2008.5], 2.4, 3], [[2875, -2015.4], [2880.6, -2015.4], 0.5, 1],
  // the two rows in the middle
  [[2825.4, -1998.7], [2836.8, -1999.8], 0.9, 2], [[2838.2, -2000.4], [2849.2, -2000.5], 2, 3], [[2839.6, -1995.9], [2852, -1996], 0.7, 1], [[2838, -1991.1], [2850.8, -1991.9], 0.5, 1], [[2837.2, -1988.2], [2849.6, -1989.8], 1.4, 2], [[2837, -1986], [2843.6, -1986.7], 0.9, 2],
  // along the tracks
  [[2847.4, -1976.4], [2858, -1978.4], 3, 2], [[2837.4, -1972.6], [2846.4, -1974.2], 2.2, 2], [[2817, -1967.6], [2827.6, -1970.4], 3.2, 2], [[2805.6, -1963.6], [2812.4, -1965.8], 1.7, 1], [[2797.4, -1969.4], [2809, -1971.6], 0.5, 1],
  [[2877, -1982.1], [2884, -1984], 1.6, 2], [[2885.6, -1984.6], [2895.4, -1987.2], 1.9, 1],
];
/** Sleepers of concrete, on each other: x, z, how they lie, how many side by side, layers. */
export const SLEEPERS = [[2797.8, -1986.4, 0.1, 5, 4], [2800.4, -1986, 0.1, 5, 3], [2798.8, -1981.6, 0.1, 4, 2], [2800, -1978, -0.2, 6, 2], [2801.6, -1970.6, -0.25, 5, 1]];
/** Parts of switches and small iron, loose: x, z, half its length and width, turn, how many, colours. */
const GREEN = ['#5b7a64', '#4d6a58', '#728c79', '#6a4d3b'], BROWN = ['#5f4637', '#6a4d3b', '#7a6350', '#54504b'], CLOTH = ['#d9cdb8', '#cbbda6', '#e2dacb'];
export const PARTS = [
  [2843, -2012.8, 2.3, 1.6, 0, 26, GREEN], [2833.4, -1995.8, 1.9, 0.9, 0.1, 16, GREEN], [2833, -1992, 2.2, 1.2, 0.1, 22, GREEN], [2832.6, -1987.8, 2.1, 1.6, 0.1, 28, GREEN], [2872.6, -1981.8, 1.9, 1, 0.1, 18, GREEN], [2806.4, -1980, 0.8, 2, 0, 12, GREEN],
  [2820.4, -2010, 0.9, 1.7, 0.4, 14, BROWN], [2828.4, -1997, 1.1, 0.7, 0, 9, BROWN], [2855.6, -2015, 0.8, 0.8, 0, 9, GREEN], [2889.6, -1984, 0.9, 0.7, 0.2, 9, BROWN], [2896.2, -1990.6, 0.7, 1.4, 0, 11, BROWN],
  [2826.2, -2013.6, 2, 1.2, 0.5, 20, CLOTH], [2836.6, -2013, 2, 1, 0.1, 18, CLOTH],
];
/** As in brunnsbo-works.js. */
export const STORE_GOODS = [
  ['hut', 1.39, ['white'], 1, [1, 0.95, 0.46], [2860.9, -1975.3], [2864.1, -1975.9], [2867.2, -1976.5]], // in one row
  ['hut', 0.1, ['pale'], 1, [1, 0.95, 0.5], [2871.4, -1977.4]],
  ['container', -0.18, ['white'], 1, [1, 1, 1.15], [2830.9, -1971]], ['container', -0.18, ['pale'], 1, [1, 1, 0.7], [2834.8, -1972]],
  ['skip', 1.5, ['slate'], 1, null, [2881.6, -2002.8]],
  ['container', 0.02, ['white', 'lime'], 1, [0.72, 0.6, 0.6], [2855.1, -1997], [2857.4, -1997]], // two low chests
  ['hut', 0.12, ['grey'], 1, [0.7, 0.9, 0.45], [2899, -1987.6]],
];
/** For TRACED in traced-fences.js: mesh along the streets and the tracks, open where the lane comes in from the north. dm, y north. How high it is, is a guess. */
const mesh = (...line) => line.flatMap(([x, z]) => [Math.round(x * 10), Math.round(-z * 10)]);
export const STORE_EDGES = {
  area: [27900, 20350, 29100, 20350, 29100, 19450, 27900, 19450], look: { tall: 0.8, luck: 0.2 },
  steel: [mesh([2795.4, -1991.4], [2802.6, -1999.8], [2811.6, -2009], [2820.8, -2016.5], [2833, -2018.7], [2852, -2019.3], [2869, -2021.9], [2886.4, -2021.8], [2886.8, -2011.6]), mesh([2897.6, -2006], [2901.8, -1983.8], [2895.2, -1976.8], [2850, -1965.7], [2797, -1952.4])],
};
