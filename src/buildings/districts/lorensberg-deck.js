// The car park beside Lorensbergsteatern: a low deck behind an open grid of dark slats, level with the park behind it and one floor above Södra Vägen, with cars on top.
// Outline off the city's base map, cars and paving off its aerial photo of 2025, the grid and the ways in off a street photo: docs/reference/lorensbergsgatan.md.
import { INDUSTRY } from '../styles.js';
import { PARAPET } from '../roofs.js';
import { settlePostwar } from '../postwar.js';

const DARK = '#1f2222', SLAT = '#4d5352', POST = '#3a3f3f', CAGE = '#7d8583', HIGH = 4.2, PARK = [-0.73, 0.69];
const grid = (more) => ({ kind: 'slatgrid', min: 1.5, dark: DARK, slat: SLAT, post: POST, top: HIGH, every: 0.38, step: 1.25, ...more });

export const LOOKS = {
  lorensDeck: { style: INDUSTRY, plain: 1, blind: 1, gable: DARK, walls: [DARK], roof: 'flat', cap: POST, board: 0.2, deck: ['#8d7a72'], noPlant: 1, paved: 1, street: 1, hall: 1, shut: 1, art: [
    grid({ min: 10 }), grid({ max: 10, slat: CAGE, post: CAGE, step: 0.4 }), // the notched corners stand behind a finer, paler grid
    // Pale paving under the rows of cars, between lanes of reddish stones. Measured from the south end of the wall on Södra Vägen.
    { kind: 'rooffields', to: [0.6827, 0.7307], min: 40, y: HIGH - PARAPET + 0.03, hex: '#a89d87', fields: [[0.6, 57.6, 1, 6.4], [7, 51.2, 12.2, 22.7], [7, 51, 28.8, 39.3], [7, 41, 44.8, 49.8]] },
    // From the forecourt: a door, the way in for cars to the lower floor and its blue board, without a name.
    { kind: 'patch', to: PARK, min: 40, at: [[2, 3.1, -0.5, 2.6, '#121414', 0.24], [19.6, 24.6, -0.5, 3, '#141616', 0.24], [19.9, 24.3, 2.35, 2.75, '#c98a3c', 0.25], [19.6, 24.6, 3, 3.75, '#2a78b4', 0.3]] },
  ] },
};

/** Rows of cars, in metres along the wall on Södra Vägen from its north end and from that wall inwards; turned into metres on the map, x east, y north. */
const A = [826.3, -929.2], ALONG = [0.7307, -0.6827], IN = [-0.6827, -0.7307];
const place = (u, v) => [A[0] + ALONG[0] * u + IN[0] * v, A[1] + ALONG[1] * u + IN[1] * v].map((c) => Math.round(c * 10) / 10);
const row = (v, us) => ({ on: [838, -967], way: IN, cars: us.map((u) => place(u, v)) }), side = (u, vs) => ({ on: [838, -967], way: ALONG, cars: vs.map((v) => place(u, v)) });
export const CARS = [
  row(3.9, [2.7, 13.2, 15.8, 18.2, 22, 27.2, 29.7, 32.1, 37, 41.9, 44.3, 46.7, 51.7, 54.2, 56.7]),
  row(14.8, [8.5, 11.4, 14, 18.8, 21.3, 26, 30.5, 35.8, 38.3, 40.8, 45.2, 49.5]), row(20.1, [9.5, 14, 16.7, 21.5, 26.2, 28.7, 31.1, 33.4, 35.8, 38.2, 43, 45.4, 47.7, 50]),
  row(31.4, [9.2, 11.7, 14.1, 19, 21.4, 23.9, 28.6, 31, 33.4, 35.8, 38.2, 43, 45.5, 50]), row(36.7, [9.3, 14, 18.9, 21.3, 23.8, 26.3, 28.7, 31.1, 35.9, 38.3, 40.7, 43.1, 45.5, 47.9, 50.3]),
  row(47.3, [18.8, 21.3, 23.7, 26.2, 30.7, 33.2, 38, 40.4, 42.8, 47.4, 49.9]), side(59.6, [8.6, 11.1, 13.6, 20.7, 23.2, 25.7, 28.2, 30.7]), side(-1.2, [11, 13.5, 18.2, 20.7, 23.2, 25.7, 28.2]),
];

export const settle = (buildings) => settlePostwar(buildings, [[838, -967, 'lorensDeck', HIGH, 2]]);
