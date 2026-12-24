// The yard of Skårsskolan (T54), after the city's aerial photo of 2025, to about half a metre: green rubber and artificial grass, and what stands on them.
// Where each thing stands is seen; from above it is often a guess which sort it is. See docs/reference/skar.md.

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const SCHOOL_GROUND = [
  ['rubber', [[2353.9, 1874.3], [2370.3, 1860.3], [2375.3, 1860.8], [2382.7, 1870.9], [2366.4, 1883.6], [2362.1, 1883.9]]], // by the crossing
  ['rubber', [[2406.4, 1841], [2417.5, 1835.8], [2418.9, 1840.1], [2418.1, 1841.6], [2410.5, 1845.4]]], // under the trees
  ['rubber', [[2395.9, 1870.2], [2396.5, 1868.8], [2400, 1866.7], [2402.9, 1867.3], [2405.6, 1872.5], [2405, 1874.4], [2400.9, 1877.2], [2399.8, 1876.8]]], // two in the middle of the asphalt
  ['rubber', [[2407.5, 1883.9], [2410.3, 1880.6], [2413.1, 1883], [2414.2, 1887.7], [2413.1, 1888.8], [2410.5, 1887.9], [2407.9, 1886]]],
  ['turf', [[2434.4, 1843.3], [2440.8, 1836.3], [2444.9, 1839.8], [2451.3, 1853], [2441.4, 1850.6], [2435, 1845.1]]], // behind the northern wing
  ['turf', [[2443.2, 1853.5], [2448.1, 1854.1], [2450.2, 1857.1], [2448.4, 1860.3]]],
  ['turf', [[2448.8, 1860.8], [2451.9, 1857.6], [2458.1, 1866.9], [2455.8, 1869.6]]],
  ['rubber', [[2455.8, 1869.9], [2458.3, 1867.3], [2463.9, 1873.9], [2457.2, 1878.9], [2455.5, 1877.8]]],
];

/** [sort, x, z, rot, luck, paint]: see play-models.js */
const THINGS = [
  ['tower', 2361.5, 1873.7, 0.75, 0.6, 1], ['swings', 2368.6, 1866.1, 0.745, 0.2, 2], ['swings', 2372.3, 1862.7, 0.745, 0.7, 2],
  ['swings', 2410.6, 1842.2, 0.56, 0.3, 2], ['swings', 2415, 1839.4, 0.56, 0.8, 2],
  ['pyramid', 2400.6, 1871.5, 0.3, 0.1, 2], ['logs', 2410.7, 1885, 1.1, 0.5, 3],
  ['rocker', 2438.2, 1842.2, 0.4, 0.3, 0], ['rocker', 2437.6, 1844.8, 1.3, 0.8, 1], ['nest', 2453.6, 1863.7, -0.98, 0.4, 3], ['nest', 2459.3, 1873.4, -0.98, 0.7, 3],
];

export const skarsSchool = (ctx) => ({
  x: 2408, z: 1862, r: 62, edge: [],
  things: THINGS.map(([sort, x, z, rot, luck, paint]) => ({ sort, x, z, y: ctx.heightAt(x, z), rot, luck, paint })),
});
