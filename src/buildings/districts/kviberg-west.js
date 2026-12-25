// Either side of northern Gamlestaden, z north of -2538: the flats of the 1940s below the cemetery of Kviberg (x 2990 to 3200) with the crematorium, and the depots and works between the river and the railway (x 2000 to 2290) (T74).
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js. What is read off the aerial photo of 2025, what a text says and what is a guess: docs/reference/kviberg-west.md.
import { CHURCH, INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { all, houseAt, nameLooks, settleHouses } from './settle.js';

const BROWN = '#7a5f55', ORANGE = '#c98a62', RED = '#8b5244', COPPER = '#9cc8b4', GOLD = '#bf9f63';
const WEST = [-0.99, -0.16];
const slab = (wall, tiles, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'gabled', tiles: 1, pitch: 0.42, felt: tiles, ...more });
/** The six houses round their yards on three sides: two wings under ridges of their own. */
const corner = (tiles) => slab('#d9d5c8', tiles, { wings: 1 });
/** Slabs that step sideways down the slope. */
const stepped = (tiles, more) => slab('#ddd6c4', tiles, { stacks: { every: 14, col: '#6f5a52', size: [0.8, 0.6], high: 1.2, to: 0 }, lights: 0, ...more });
const balconies = (to) => ({ plain: 0, balcony: { cols: ['#d6d5cf'], every: 3, from: 1, min: 14, to } });
const dormers = (col, bay, wide) => ({ tiles: 0, boxes: { col, bay, wide, sill: 0.6 } });
const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const modern = (wall, felt, more) => ({ style: MODERN, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
/** Square windows here and there in a bare wall; `near`: a point on it, x east and y north. */
const squares = (near) => ({ kind: 'grid', near, wall: '#b4b2ab', min: 9, every: 6.4, w: 2.8, h: 2.6, frame: '#3f4548', bars: 1, only: [0, 5] });

// Middle of each house (x east, z south, metres) and its look; then height in decimetres, 1 to use it whatever was measured.
export const { LOOKS, named: HOUSES } = nameLooks('kvibWest', [
  // Round their yards, brown in the west and orange in the east, and two slabs beside them
  ...all(corner(BROWN), [[3049.9, -3004.1], [3119.1, -2991.4], [3042.6, -2956.3], [3112.4, -2945]]), ...all(corner(ORANGE), [[3189.4, -2979.9], [3181.9, -2933.8]]),
  ...all(stepped(BROWN), [[3003.2, -3011.1], [2995.5, -2964.3], [3061, -2885.8]]),
  ...all(stepped(ORANGE, balconies(WEST)), [[3102.4, -2877.2], [3142, -2856.3], [3184.4, -2841.7]]),
  // By the wood: the steepest roofs have rooms in them
  [3159.2, -2792.8, slab('#d9d5c8', '#bd8168', balconies([-0.87, -0.49]))],
  [3198.7, -2779.3, slab('#d9d5c8', '#a5594b', { ...dormers('#a5564a', 5.6, 2), pitch: 0.7 })], [3199.9, -2720.6, slab('#d4cdbb', '#6d5a53', { roof: 'hipped', ...dormers('#5f5450', 5.2, 1), pitch: 0.7 }), 96],
  [2995.2, -2920.3, slab('#ddd3b8', '#8a675a')], // the nursery
  // Along Artillerigatan: the long house of the 2010s, blue sheet to the hill and white to the street
  [3022.9, -2581.9, { style: LAMELLA, fresh: 1, walls: ['#dfdeda'], roof: 'flat', felt: '#dfe3e2', cap: '#8d9aa3', balcony: { cols: ['#dfe2e2'], every: 3, from: 0, min: 12, to: [0.36, -0.93] }, works: [{ at: [2984.3, -2573, 3057.3, -2602, 3059.6, -2596.4, 2986.6, -2567.4], skin: 'zinc', walls: 0.3 }] }],
  // Helga Korset, burial chapel of 1935 by R O Swensson, a crematorium since 1999: yellow brick under green copper, a hall with a dome, a chimney of its own beside it
  [3150.2, -3285.6, { style: CHURCH, plain: 1, walls: [GOLD], brick: 1, roof: 'flat', deck: [COPPER], cap: COPPER, noPlant: 1, stack: 0,
    towers: [[3149, 3304.4, 3.9, 'shell', 4, 9, COPPER, COPPER]],
    works: [{ at: [3138.6, -3264.4, 3151.6, -3294, 3160.6, -3292.2, 3149, -3259.6], skin: 'copper', walls: 0.1, rise: 1.5 }],
    tower: [
      { ring: [3141.8, 3312.4, 3138.4, 3304.4, 3157.8, 3295.9, 3161.3, 3304], h: 9, wall: GOLD, brick: 1, gable: GOLD, cap: COPPER, top: COPPER, blind: 1, noPlant: 1 },
      { ring: [3131.6, 3296, 3134.6, 3296, 3134.6, 3299.2, 3131.6, 3299.2], ground: 1, h: 11, wall: GOLD, brick: 1, gable: GOLD, cap: COPPER, blind: 1, noPlant: 1 }] }],
  // The crematorium of 2017 by Peter Erséus: folded grey concrete, square windows here and there, sedum and skylights on the roof, two glazed ways to the old one
  [3182.3, -3258.8, { style: MODERN, walls: ['#b4b2ab'], art: [[3197.8, 3273.1], [3179.3, 3281.2], [3168.2, 3275.7], [3160.3, 3257.5], [3200.2, 3250.7]].map(squares), roof: 'flat', deck: ['#6f6440'], planted: 1, cap: '#d2d1cb', noPlant: 1,
    works: [{ at: [3178.6, -3277, 3188.6, -3273.4, 3186.6, -3268.6, 3176.8, -3272.2], skin: ['glass', 'sheet'], walls: 0.5, rise: 1.2 }, { at: [3195, -3269.6, 3187.2, -3250, 3189.6, -3249, 3197.6, -3268.6], skin: 'glass', walls: 0.7 },
      { at: [3168.4, -3257, 3181, -3252, 3180.2, -3249.6, 3167.6, -3254.6], skin: 'sheet', walls: 1.2 }, { at: [3183.6, -3246.8, 3195, -3242, 3191, -3234, 3179.6, -3238.6], skin: 'dark', walls: 0.6 }],
    tower: [{ ring: [3159.6, 3291, 3161.6, 3292, 3168.6, 3281.6, 3166.6, 3280.4], ground: 1, h: 3.6, wall: '#9fb0b4', style: MODERN, seed: 255, cap: '#a9b0b3', noPlant: 1 },
      { ring: [3153, 3272.6, 3154.8, 3276.6, 3164.8, 3272, 3163.6, 3268.4], ground: 1, h: 3.8, wall: '#9fb0b4', style: MODERN, seed: 255, cap: '#a9b0b3', noPlant: 1 }] }],
  [2994.6, -3384.9, works('#cfc9b8', '#4f575f')],

  // The depot by Marieholmsleden: offices of three and four storeys, workshops, stores
  [2049.6, -2651.1, modern('#8f6a58', '#6a6c70', { brick: 1 })], [2075.8, -2663, modern('#8f6a58', '#75777a', { brick: 1 })], [2095.5, -2661.8, works('#a9aaa6', '#8f8c85')],
  [2045.2, -2686.3, works('#9aa0a2', '#5d666b')], [2115.2, -2691.1, works('#aab0b1', '#59646a')], [2040.8, -2773.7, works('#a4aaac', '#5e6b72')],
  [2188.6, -2745.4, { style: INDUSTRY, walls: ['#8b9297'], roof: 'gabled', sheet: '#5d6a75', pitch: 0.12 }], [2178.8, -2697.6, works('#6b7378', '#363c42')], [2151.6, -2657.8, works('#7a8184', '#474e54')],
  ...all(works('#5e6468', '#33383d'), [[2079.7, -2708.3]]), [2080.7, -2633.1, works('#b7b8b4', '#b3b3ae')],
  [2121.8, -2582.8, slab('#cdbd98', '#96664e', { roof: 'hipped' })],
  // Slakthusgatan and north of it: the brick works, stores round their yard, the factory with its brown sheet along the road
  [2015.7, -3285.2, works(RED, '#8a6a60', { brick: 1, works: [{ at: [2052.6, -3290.2, 1989.4, -3311.4, 1978.8, -3280.4, 2042, -3259], skin: 'rose', walls: 0.1, rise: 3, rows: 3 }] })],
  [2091.2, -3242.8, works('#9fb0b0', '#a9bbbb')], [2087.7, -3224.6, works(RED, '#3f474e', { brick: 1 })],
  [2005.8, -3213, works('#a04a42', '#e2e3df')], [2093.5, -3193.7, works('#4e5459', '#3c444c')], [2073.7, -3176.2, works('#565c61', '#343a42')], [2008.7, -3124.4, works('#c9cac5', '#e0e2dd')],
  [2043.2, -3092.7, works('#b9a78c', '#a5a6a4', { works: [
    { at: [2077.6, -3128.4, 2064.8, -3090.4, 2073.6, -3087.4, 2086.4, -3126], skin: 'johannebergRose', walls: 0.1, rise: 0.8 },
    { at: [2038.2, -3144, 2067.4, -3134.2, 2064.4, -3125.6, 2035, -3135.2], skin: 'ash', walls: 0.1, rise: 1.8 }, { at: [2014.6, -3064, 2025.6, -3097.4, 2033.4, -3094.8, 2022.4, -3061.4], skin: 'zinc', walls: 0.1, rise: 1.6 },
    { at: [2028, -3059.6, 2039, -3093, 2048.6, -3089.8, 2037.6, -3056.4], skin: 'zinc', walls: 0.1, rise: 1.6 }, { at: [2050, -3066, 2057.6, -3084, 2060.8, -3082.8, 2053.4, -3064.6], skin: 'white', walls: 1.4 }] }), 62, 1],
  [2088.1, -3147.9, slab('#c4b08a', '#96664e')], [2076.9, -3156.5, works('#d6d7d3', '#d9dbd7')],
  [2001.5, -3014.2, modern('#d8d8d3', '#dfe1dc')],
  // The tall works north of the brick works, a deck for cars at its foot
  [2118.7, -3348.4, works('#8d979e', '#9ba1a8', { works: [[2114.6, -3366.2, 2139, -3358.6, 2137, -3352.4, 2112.6, -3360], [2109, -3350, 2133.4, -3342.4, 2131.4, -3336.2, 2107, -3343.8], [2103.4, -3332.8, 2127.8, -3325.2, 2125.8, -3319, 2101.4, -3326.6]].map((at) => ({ at, skin: ['glass', 'pale'], walls: 0.3, rise: 1.6 })) })],
  [2108.8, -3285.2, works('#a9a8a2', '#a39f97', { paved: 1 })], ...all(works('#8d979e', '#9ba1a8'), [[2130.8, -3293], [2123.2, -3298.1]]), [2063.5, -2632, modern('#8f6a58', '#6a6c70', { brick: 1 })], [2142.8, -3395, works('#4a78a6', '#3d6d9c')],
  ...all(works('#9aa1a5', '#6f777d'), [[2140.4, -3426], [2118.2, -3426.8]]), [2068.4, -3370.7, works('#dcdcd6', '#e6e6e0')], [2183.4, -3072.4, works('#8f8a80', '#70665f')],
]);

// Chimneys on the ridges of the houses round their yards, from the middle of each, metres east and south: where the photo has them
const RIDGE = [[-24, -17.8], [-15, -16.4], [-4, -14.6], [6, -13], [15, -11.5], [22.6, 1], [20.8, 12]];
const YARDS = HOUSES.slice(0, 6);
const CHIMNEYS = YARDS.map(([x, z]) => [x, z, { kind: 'stack', w: 0.9, d: 0.6, up: 1.2, at: RIDGE.flatMap(([u, v]) => [x + u, z + v]) }]);

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (!b.mh) b.tops ??= houseAt(CHIMNEYS, b.r[0])?.slice(2);
  return found;
}
