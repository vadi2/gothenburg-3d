// The cafés' tables before the house of 1968 on Linnégatan, for features/shops/yard-cafes.js: an open field of them, and south of it two places behind iron railings with a hedge towards the street
// (the hedges: features/landmarks/linnegatan-1968.js; the railings: public/data/plot-edges.json, from the city's survey). Where the rows stand, and the white tops, is seen on the city's aerial photo of 2025 (CC0); the chairs are a guess.
// In the measure of yard-cafes.js: u along the wall to the north, v away from it towards the street.
const ALONG = Math.atan2(-0.9794, 0.2018);
const yard = (at, size, tables) => ({ at, along: ALONG, size, long: [], small: [], planters: [], four: tables, tones: ['white', 'white', 'white', 'teak'] });
const rows = (us, vs) => us.flatMap((u) => vs.map((v) => [u, v]));
export const LINNEGATAN_CAFES = [
  yard([-868.4, 1318.2], [12.5, 9.5], rows([1.6, 3.8, 6, 8.2, 10.4], [2.9, 5.1, 7.3])),
  yard([-865.3, 1333.6], [12.5, 9], rows([1.5, 3.7, 5.9, 8.1, 10.3], [3, 5.9])),
  yard([-862.6, 1346.6], [9, 8], rows([1.8, 4, 6.2], [2.6, 5.2])),
];
