// Flats in southern Krokslätt whose outlines pipeline/krokslatt_survey.py put on the roofs of the city's base map, and the long angled house by the parking deck: walls, roofs, balconies.
// Balconies hang where that map has the small roof over the top one, the others and the colours are read by eye off the aerial photos of 2017 to 2025. See docs/reference/krokslatt-survey.md.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const PALE = '#e8e3d6', RED = '#d3a496', SAND = '#cdc0a8', SLATE = '#8b888a', STEEL = '#d9dbda', WHITE = '#e4e3dd', BROWN = '#8f7b6b', CONCRETE = '#a9a79f';
/** Balconies one above the other at these places, x east and z south, on the walls that face `to`, [east, north]. */
const stacks = (to, w, places, rail = STEEL) => ({ to, at: places.map(([x, z]) => [x, -z]), w, deep: 1.5, rail, top: rail });
/** Fields of red brick up the wall, their middles as parts of its length: where the photo has them, moved by up to 2 m to stand between two windows. */
const brick = (to, middles) => ({ to, panels: middles.map((m) => ({ from: m - 0.016, upto: m + 0.016, col: RED })) });
// Four houses round a garden, 2021 to 2024.
const court = (felt, rows) => ({ style: LAMELLA, fresh: 1, plain: 1, walls: [PALE], roof: 'gabled', pitch: 0.14, felt, dress: { stacks: rows } });
// The high houses by Fridkullagatan: pale walls, brown felt.
const HIGH = { style: LAMELLA, plain: 1, walls: ['#dcd5cb'], roof: 'flat', felt: BROWN };

const HOUSES = [
  [2030, 3314, court(SAND, [
    stacks([-0.94, -0.34], 3, [[2017.2, 3300.7], [2019.9, 3307.8], [2022.4, 3314.6], [2024.9, 3321.4]]), stacks([0.94, 0.34], 3, [[2033, 3300.2], [2035.5, 3307.1], [2037.7, 3313]]), brick([0.34, -0.94], [1 / 4, 2 / 4]),
  ])],
  [2055, 3290, court(SAND, [
    brick([0.35, -0.94], [1 / 12, 2 / 12, 6 / 12, 8 / 12, 10 / 12]), stacks([0.35, -0.94], 3.2, [[2047.2, 3300.7], [2052.7, 3298.7], [2060, 3296], [2065.3, 3294], [2069.8, 3292.4], [2074.7, 3290.6]]), stacks([-0.35, 0.94], 3, [[2057.7, 3281.2], [2050.6, 3283.9]]),
  ])],
  [2069, 3328, court(SAND, [
    brick([0.25, -0.97], [1 / 12, 2 / 12, 6 / 12, 8 / 12, 10 / 12]), stacks([0.25, -0.97], 3.2, [[2061, 3336.5], [2065.4, 3335.4], [2073.2, 3333.4], [2081, 3331.4], [2087.6, 3329.8]]), stacks([-0.25, 0.97], 3, [[2073.6, 3319.2], [2081, 3317.3]]),
  ])],
  [2093, 3299, court(SLATE, [
    stacks([-0.94, -0.34], 3, [[2079.3, 3283.5], [2082.5, 3292.7], [2086.2, 3302.5], [2089.3, 3311], [2092.7, 3320.2]]), stacks([-0.34, 0.94], 3, [[2083.1, 3271.9]]),
  ])],
  ...all(HIGH, [[1441, 2619], [1432, 2618], [1449, 2618], [1437, 2607], [1443, 2628]]),
  [1473, 2624, { ...HIGH, walls: ['#e6dcb9'] }], // pale yellow; its roof slopes in the real street
  [1437, 2603, { ...HIGH, hall: 1 }], [1445, 2635, { ...HIGH, hall: 1 }], // a low floor round the northern end of the first, and the link to the second
  [1498, 2897, { style: LAMELLA, plain: 1, walls: ['#e3e2dc'], roof: 'flat', dress: { stacks: [
    stacks([0.25, -0.97], 3, [[1428.6, 2912.8], [1440.9, 2915.2], [1452.3, 2918.6], [1466.7, 2922], [1473.8, 2923.9], [1482.4, 2926.2], [1492.7, 2928.1], [1503.9, 2931.4], [1511.2, 2933.1], [1519.8, 2935.4], [1527.1, 2937.2], [1535.6, 2939.4], [1542.9, 2941.2],
      [1551.5, 2943.3], [1558.8, 2945.1], [1564.4, 2946.5], [1574.6, 2948.9]], WHITE),
    stacks([-0.99, -0.14], 3, [[1416, 2852.3], [1418.5, 2864], [1420.3, 2878.6], [1421.2, 2884.4], [1422.2, 2892], [1423.6, 2900.7]], WHITE),
  ] } }],
  // The parking deck south of the high houses, one floor over the street. What its sides look like is a guess.
  [1472, 2663, { style: INDUSTRY, plain: 1, blind: 1, walls: [CONCRETE], gable: CONCRETE, cap: CONCRETE, roof: 'flat', board: 1.1, deck: ['#bfb8a8'], noPlant: 1, paved: 1, street: 1 }],
];

/** The cars on that deck, for ../../features/roof-cars.js: x east and y north of each middle, `way` as they stand. */
export const CARS = [{ on: [1472, -2663], way: [-0.22, 0.98], cars: [[1451.9, -2669.4], [1456.7, -2668.4], [1459.2, -2667.6], [1468.8, -2666.2], [1471.3, -2665.8], [1476.4, -2664.5], [1483.6, -2663.1], [1493.2, -2660.8]] }];

export const { LOOKS, named } = nameLooks('krokSurvey', HOUSES);
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
