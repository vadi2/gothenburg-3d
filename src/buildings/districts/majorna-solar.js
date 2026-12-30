// Roofs in Majorna, Kungsladugård and Sandarna as the city's aerial photo of 2025 has them (CC0), most of them full of solar cells (T39). The three houses in FLAT keep the walls the game gives them.
import { LAMELLA, WOOD } from '../styles.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';

/** A field of solar cells on a flat roof, by its four corners; the rows run along the first two. */
const cells = (rows, ...at) => ({ at, skin: 'soot', walls: 0.14, rows, fill: 0.86 });
const field = (rows, cols, ...at) => ({ at, rows, cols, fill: [0.94, 0.96] });

/** Middle of the box round a house without a look (x east, z south, metres), the colour of its roof, what lies on it, its outline (dm, x east, y north) where the map's is wrong. */
const FLAT = [
  // the preschool behind Kungsladugårdsgatan's end
  [-2356, 3085.9, '#5d6f7d', [cells(4, -2368.4, 3066, -2367, 3091, -2361.9, 3091.8, -2362, 3066), cells(4, -2359.8, 3066, -2359, 3091, -2352.4, 3088.6, -2353.6, 3066), cells(4, -2366, 3094.4, -2358, 3107.8, -2353.8, 3105.6, -2359.6, 3094)]],
  // Sandarna's care home: dark felt, cells on all its wings
  [-3552.2, 2372.6, '#858a90', [
    cells(4, -3549, 2358.5, -3525.3, 2379, -3521.5, 2375.6, -3545, 2354.6), cells(4, -3561.5, 2349.4, -3554, 2356, -3549.5, 2351.4, -3556.4, 2345.4),
    cells(7, -3577.3, 2378, -3583.2, 2395, -3571.8, 2399.2, -3564.8, 2381), cells(2, -3567, 2353.5, -3569.6, 2367.5, -3564.2, 2368, -3562.8, 2353.5),
  ]],
  // the flats above Röda Sten: grey sheet under cells, and straight sides, without the corner that the map gives it in the west
  [-3723.2, 2058.4, '#7d838a', [
    cells(4, -3723.4, 2037.7, -3728.2, 2057.7, -3723.4, 2058.6, -3718.7, 2038.6), cells(4, -3717.4, 2038.9, -3722.4, 2059, -3717.6, 2060, -3712.8, 2039.9),
    cells(2, -3727, 2066.2, -3723.2, 2078.7, -3721, 2078, -3724.6, 2065.4), cells(4, -3724.4, 2065.3, -3721, 2078, -3717.4, 2073.4, -3720.2, 2064.2),
    { at: [-3728.6, 2063.4, -3727.4, 2063, -3727, 2064.4, -3728.2, 2064.8], skin: 'white', walls: 0.9 }, { at: [-3727, 2062.4, -3725.8, 2062, -3725.4, 2063.4, -3726.6, 2063.8], skin: 'white', walls: 0.9 },
  ], [-37235, -20350, -37105, -20375, -37165, -20610, -37153, -20790, -37235, -20822, -37320, -20595, -37297, -20585]],
  // by the filling station: the north-eastern half is dark felt
  [-3043.2, 1663.8, null, [
    { at: [-3031.6, 1642.5, -3028, 1639, -3017.6, 1649, -3020.8, 1652.2], skin: 'zinc', walls: 0.5 }, { at: [-3038.6, 1649.8, -3031.6, 1642.6, -3024.6, 1649.6, -3031.4, 1656.7], skin: 'zinc', walls: 0.3 },
    { at: [-3046, 1657.5, -3038.7, 1649.9, -3027.8, 1661.7, -3036.8, 1671.2], skin: 'zinc', walls: 0.4 },
  ]],
];

export const LOOKS = {
  slottsskogenTiles: { style: LAMELLA, walls: ['#e8e4d9'], brick: 0, balcony: { cols: ['#e4e2da'], every: 3 }, roof: 'hipped', tiles: 1, felt: '#b8694a', cells: [
    field(4, 14, [-2627, 2206.2], [-2606, 2208.6], [-2605.6, 2204.4], [-2624.6, 2202.2]), field(4, 13, [-2604.6, 2208.8], [-2584.6, 2211], [-2586.8, 2206.6], [-2604.2, 2204.6]),
  ] },
  kungsladugardHip: { style: LAMELLA, walls: ['#bd8064'], brick: 1, plain: 1, roof: 'hipped', pitch: 0.16, sheet: '#c6c9c0', cells: [
    field(3, 27, [-2127.8, 2565.6], [-2126, 2519.5], [-2129.8, 2519.7], [-2132, 2565.4]), field(3, 13, [-2137.2, 2535], [-2137.9, 2556.5], [-2134.2, 2556.6], [-2133.2, 2535.2]),
    field(2, 4, [-2138.5, 2559.7], [-2138.8, 2566], [-2136, 2566], [-2135.8, 2559.7]),
  ] },
  kungsladugardShop: { style: WOOD, street: 1, art: [{ kind: 'shoprow', to: [-0.6, -0.8], min: 20, clear: 2 }], walls: ['#dcc37c'], brick: 0, foot: [2.9, '#d6d1c3'], balcony: { cols: ['#eceae4'], every: 3, to: [-0.6, -0.8] }, roof: 'flat', cap: '#dcdad3', deck: ['#75828a'], noPlant: 1, stack: 0, works: [
    cells(2, -2108, 3051.4, -2091.8, 3063.4, -2090.2, 3061.4, -2106.6, 3049.4), cells(1, -2102.4, 3052, -2094, 3058.2, -2093.2, 3057, -2101.6, 3050.9), cells(2, -2099.6, 3048.2, -2087.6, 3057.1, -2086.2, 3055.4, -2098.3, 3046.6),
    cells(2, -2087.4, 3066, -2074.8, 3075.2, -2073.2, 3073.2, -2085.8, 3064.2),
  ] },
  // After a plan of 2008: docs/reference/kungsladugard-south.md
  kungsladugardEnd: { style: LAMELLA, fresh: 1, walls: ['#e6d8ac'], brick: 0, foot: [1.4, '#8d8e8b'], balcony: { cols: ['#e6e5df'], every: 3, to: [0.5, -0.87] }, roof: 'flat', cap: '#d9dad6', deck: ['#cdd2d3'], noPlant: 1, works: [
    cells(4, -2154.6, 3115.6, -2148, 3112.7, -2147.2, 3115.8, -2153.3, 3119), cells(4, -2144.5, 3111, -2130.6, 3103.7, -2129.3, 3106.4, -2142.9, 3113.6), cells(4, -2126.8, 3101.8, -2114.5, 3094.8, -2113, 3097.8, -2125.3, 3104.4),
    cells(4, -2103.7, 3098.7, -2095, 3104.4, -2097, 3107.4, -2105.5, 3101.8), cells(2, -2110.6, 3100.6, -2099.5, 3108.2, -2100.4, 3109.7, -2111.4, 3102.1),
    cells(2, -2122, 3105.3, -2114.4, 3101.2, -2113.8, 3102.7, -2121.2, 3106.8), cells(2, -2139.3, 3114.7, -2131.2, 3110.2, -2130.4, 3111.8, -2138.5, 3116.3),
  ] },
};

const HOUSES = [[-2605.4, 2203.7, 'slottsskogenTiles'], [-2132.5, 2544.2, 'kungsladugardHip'], [-2124.7, 3107.3, 'kungsladugardEnd'], [-2086.4, 3060.2, 'kungsladugardShop']];

export function settle(buildings) {
  settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  for (const b of buildings) {
    const flat = houseAt(FLAT, b.r[0]);
    if (flat) { b.rc = flat[2] ?? b.rc; b.works = flat[3]; if (flat[4]) b.r = [flat[4]]; }
  }
}
