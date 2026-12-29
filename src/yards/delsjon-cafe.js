// The café in the wood south of the camping ground, at (3885, 1860): the tables on its three terraces, for features/shops/yard-cafes.js, read off the city's aerial photo of 2025 (CC0), x east and z south.
// The photo shows about thirty, 26 are placed here, some under branches: their places are right to about a metre, how they look is a guess. The gravel they stand on: delsjon-ground.js.
const EAST = [[3901.5, 1866.6], [3903.5, 1867.4], [3905.4, 1866.8], [3907.3, 1867.6], [3902.2, 1868.9], [3904.1, 1869.4], [3906, 1869.1], [3907.9, 1869.9]];
const MIDDLE = [[3877.9, 1857.4], [3879.8, 1859.3], [3882.2, 1859.3], [3878.2, 1861.4], [3881.6, 1861.6], [3881, 1863.7]];
const WEST = [[3854.5, 1865.1], [3856.4, 1866.3], [3853.4, 1867.7], [3854.7, 1868.4], [3852.7, 1869.9], [3854.7, 1870.5], [3857.1, 1871.2], [3860.2, 1872.9], [3862.5, 1874.1], [3862.8, 1872], [3861.2, 1868.6], [3863.7, 1870.4]];

/** In the measure of yard-cafes.js, along its northern edge: u to the west, v to the south. */
const yard = (east, north, size, tables, tones) => ({ at: [east, north], along: 0, size, long: [], small: [], planters: [], four: tables.map(([x, z]) => [east - x, z - north]), tones });
export const DELSJON_CAFE = [
  yard(3909, 1865, [9, 6.5], EAST, ['teak', 'white']),
  yard(3883.4, 1856.5, [6.5, 8.5], MIDDLE, ['white', 'teak']),
  yard(3865, 1864, [13.5, 11.5], WEST, ['white', 'teak']),
];
