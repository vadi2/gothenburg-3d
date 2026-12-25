// Large roofs in Mölndal between the railway, the river and the mill: fields of two colours, long rooflights, plant boxes, off the city's aerial photo of 2021. docs/reference/molndal-edge.md.
// Walls are as they were in molndalsvagen.js, parkgatan.js and molndal.js.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const flat = (style, hall, wall, more) => ({ style, hall, walls: [wall], roof: 'flat', noPlant: 1, ...more });
/** A field or a box on a roof: height above the ground, colour of its top and of its sides, corners x and z in metres. */
const box = (h, deck, wall, ...at) => ({ style: INDUSTRY, ring: at.map((v, i) => (i % 2 ? -v : v)), h, deck, wall, cap: wall, blind: 1, noPlant: 1 });

const PALE = '#b3b7b6', LIGHT = '#e2e4e2', BRICK = '#8f4f3c', RUST = '#5e3a30';
// Boxes in a row along the roof of the shop by the motorway: [x, z] of their middles
const SHOP = [[2483.6, 3423.6], [2486.4, 3432.4], [2490.6, 3444], [2495.4, 3457.4], [2499.6, 3469.6]];

export const LOOKS = {
  // The car dealer: dark felt round a field of pale sheet, plant on the older half; the low hall round its corner in brown felt with two brick heads of stairs.
  topsCars: flat(MODERN, 2, '#cfd2d2', {
    seed: 60, felt: '#5f6666', cap: '#dfe1e0', board: 0.9,
    tower: [
      box(12.1, '#7f8585', '#7f8585', 2202.6, 2836.6, 2232.4, 2825.4, 2249.8, 2871.6, 2218.6, 2882.8), box(13.6, PALE, PALE, 2174.4, 2834.6, 2180.6, 2832.4, 2183.6, 2840.8, 2177.4, 2843),
      box(13.2, PALE, PALE, 2162, 2838.8, 2170.6, 2835.8, 2171.6, 2838.4, 2163, 2841.4), box(13, PALE, PALE, 2193, 2886, 2197, 2884.6, 2198.6, 2889, 2194.6, 2890.4),
    ],
  }),
  topsCarsLow: flat(MODERN, 1, '#cfd2d2', {
    seed: 60, felt: '#555a59', cap: '#8b8f8d', board: 0.5,
    tower: [box(6.8, '#6d6f6d', RUST, 2249.4, 2824.4, 2255, 2822.4, 2257.6, 2829.6, 2252, 2831.6), box(6.8, '#6d6f6d', RUST, 2252.6, 2834, 2258, 2832, 2260, 2837.6, 2254.6, 2839.6)],
  }),
  // The southern hall of the mill: one long rooflight, a shorter one behind it, a box over the yard.
  topsMill: flat(MODERN, 2, '#96543f', {
    seed: 40, brick: 1, felt: '#565c60', cap: '#6f8f82', board: 0.5,
    tower: [box(7.9, LIGHT, LIGHT, 2264, 3174.4, 2307.6, 3158.8, 2309.8, 3165, 2266.2, 3180.6), box(7.7, LIGHT, LIGHT, 2309, 3158.6, 2320, 3154.8, 2322, 3160.2, 2311, 3164), box(8.6, LIGHT, PALE, 2348.8, 3143.6, 2360, 3139, 2362, 3144.6, 2351, 3149)],
  }),
  topsShop: flat(INDUSTRY, 1, '#55575a', {
    felt: '#4b4d51', cap: '#a7a8a6', board: 0.5,
    solar: { at: [[2467.9, 3422.6, 2473.4, 3440.7, 9, -4.95], [2473.8, 3442, 2476.3, 3450.2, 9, -4.95]] }, // on the open roof beside it, 3.4 m high
    tower: SHOP.map(([x, z]) => box(8.6, PALE, PALE, x - 1.9, z - 3, x - 0.1, z - 3.6, x + 1.9, z + 3, x + 0.1, z + 3.6)),
  }),
  // Sheet of two greys, and a long low store in pale and dark salmon.
  topsSheet: { style: INDUSTRY, hall: 1, walls: ['#a5adb8'], roof: 'gabled', sheet: '#c6c8c5', sheetBy: { col: '#9da2a2', at: [[3000, 4067]] } },
  topsStore: { style: LAMELLA, brick: 1, plain: 1, hall: 1, walls: [BRICK], roof: 'gabled', pitch: 0.2, sheet: '#cfac98', sheetBy: { col: '#b06e55', at: [[3000, 4042]] } },
  // The black hall: plant in three groups, two low houses at the edge towards the yard.
  topsBlack: flat(INDUSTRY, undefined, '#3b3d3f', {
    cap: '#c5c6c4', felt: '#5d6262',
    tower: [
      box(9.2, PALE, '#a9adac', 2606, 3872.6, 2608.4, 3872.2, 2610, 3882.6, 2607.6, 3883), box(8, PALE, PALE, 2610, 3872.6, 2615.4, 3871.8, 2615.6, 3873.4, 2610.2, 3874.2),
      box(9.6, PALE, '#a9adac', 2613.6, 3885.4, 2616.2, 3885, 2617.8, 3895.6, 2615.2, 3896), box(8, PALE, PALE, 2611.4, 3884, 2617, 3883, 2617.3, 3884.6, 2611.7, 3885.6),
      box(9.6, PALE, '#a9adac', 2625.8, 3883.4, 2631, 3882.6, 2632, 3890.4, 2626.8, 3891.2), box(8.8, PALE, PALE, 2627.4, 3878.2, 2629.4, 3877.9, 2630, 3882.4, 2628, 3882.7),
      box(9.4, '#6a6e6d', PALE, 2595.6, 3909, 2598, 3908.6, 2599.2, 3916, 2596.8, 3916.4), box(8.6, '#6a6e6d', PALE, 2608.4, 3912.4, 2615.6, 3911.2, 2616, 3913.4, 2608.8, 3914.6),
    ],
  }),
};

// Middle of each house (x east, z south, metres), look, height in decimetres, 1 where the map has another height that its shadow contradicts.
const HOUSES = [
  [2195.8, 2848, 'topsCars'], [2243.9, 2838.4, 'topsCarsLow'], [2331.4, 3154.8, 'topsMill'], [2494.6, 3441.9, 'topsShop', 72], [2376.6, 4066.9, 'topsSheet', 80], [2401.1, 4042.5, 'topsStore', 60, 1], [2618.9, 3888.9, 'topsBlack'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
