// Gamlestaden north of the old edge of the map, x 2290 to 2990, z north of -2538: the quarters of about 1915 to 1930 round Lars Kaggsgatan, the slabs of the 1940s below the hills, the cottages of 1916, two schools and the works by the railway (T74).
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js; the spire of the church is in the look of its nave.
// Roofs, dormers and solar cells are read off the city's aerial photo of 2025 (CC0), heights are surveyed; which walls a photo or a text shows and which are a guess: docs/reference/gamlestaden-north.md.
import { CHURCH, INDUSTRY, LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { all, chimneys, houseAt, nameLooks, settleHouses } from './settle.js';

const ORANGE = '#c98a62', CLAY = '#bf8466', STACK = '#8f5546', PINK = '#a9715f', BROWN = '#7d6153';
const WHITE = '#dcd9cf', CREAM = '#ddd0ae', IVORY = '#d8d1bd', YELLOW = '#cfb678';
const EAST = [0.95, 0.3], WEST = [-0.95, -0.3], SOUTH = [-0.3, -0.95];
/** A house of flats under tiles; `to`: the side of its balconies, none without it. */
const slab = (wall, tiles, to, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', tiles: 1, felt: tiles, ...(to ? { balcony: { cols: ['#d6d5cf'], every: 3, from: 1, min: 14, to } } : { plain: 1 }), ...more });
/** A row of chimneys along the ridge, one about every so many metres. */
const stacks = (every, col) => ({ stacks: { every, col, size: [0.8, 0.5], high: 1.5, to: 0 }, lights: 0 });
/** The quarters round yards, most of them clad anew in the 1980s: smooth walls, tiles all round. */
const quarter = (wall, tiles, more) => slab(wall, tiles, undefined, more);
/** Måns Bryntessonsgatan, clad in ribbed sheet: ochre with glazed balconies on the gables to the street, or nearly white with red chimneys. */
const ochre = slab('#b99148', '#6f5a4e', [-0.95, 0.28], { glazed: 1, balcony: { cols: ['#dcdcd6'], every: 1, from: 0, min: 8, max: 14, to: [-0.95, 0.28] }, ...stacks(11, '#4b4744') });
const pale = slab('#d6d4c9', ORANGE, [0.98, -0.18], stacks(10, STACK));
/** Wide dormers in sheet on both slopes, one every `bay` metres. */
const dormers = (col, bay) => ({ tiles: 0, pitch: 0.42, boxes: { col, bay, wide: 3, sill: 0.6 } });
export const newFlats = (wall, felt, cap, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'flat', felt, cap, balcony: { cols: ['#dfe2e2'], every: 3, from: 0, min: 12, to: [0.36, -0.93] }, ...more });
const yellowSchool = (more) => ({ style: LAMELLA, plain: 1, walls: ['#c9ab70'], brick: 1, hall: 3, roof: 'flat', felt: '#d5dad8', cap: '#e4e4de', stack: 0, noPlant: 1, ...more });
/** The cottages of Emily Dickson's foundation: yellow boards, white trim, clay tiles, a chimney in the middle. */
const cottage = (more) => ({ style: WOOD, villa: 1, walls: ['#d8c795'], roof: 'gabled', felt: '#c07a55', pitch: 0.7, ...more });
export const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
export const modern = (wall, felt, more) => ({ style: MODERN, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
/** The factory for calculating machines of 1920 to 1961: wide windows between piers, the older half in the south white, the newer one grey. */
const bright = (near, wall, pier, min = 10) => ({ kind: 'grid', near, wall, min, every: 5.4, w: 4.3, h: 2.35, frame: '#454b4e', bars: 5, only: [0, 5], ...(pier && { pier }) });
const calculators = {
  style: LAMELLA, plain: 1, walls: ['#c9c5b8'], roof: 'flat', felt: '#8793a0', hall: 5, noPlant: 1, stack: 0,
  art: [bright([2387.9, 2762.7], '#e4e2da', '#eceae3'), bright([2384.1, 2823.4], '#bab5a7'), bright([2365.7, 2822.2], '#bab5a7'), bright([2374.2, 2852.7], '#bab5a7')],
  works: [{ at: [2376, -2788.5, 2382.5, -2788, 2385.6, -2733, 2379, -2732.6], skin: 'zinc', walls: 0.9 }, { at: [2371.5, -2789, 2378, -2788.7, 2378.4, -2795, 2372, -2795.4], skin: 'steel', walls: 2.6 }, { at: [2369.6, -2779, 2372.4, -2778.8, 2373, -2767, 2370.2, -2766.8], skin: 'steel', walls: 1.7 },
    { at: [2371.5, -2846, 2380, -2845.5, 2382.6, -2799, 2374.5, -2799.5], skin: 'zinc', walls: 0.9 }],
};
const RED = '#8b5244';

// Middle of each house (x east, z south, metres) and its look; then height in decimetres where the map only guesses it, 1 to use it whatever was measured.
export const { LOOKS, named: HOUSES } = nameLooks('gamNorth', [
  // The quarters of about 1915 to 1930 along Brahegatan and Lars Kaggsgatan, round yards
  [2594.7, -2669.8, quarter(CREAM, ORANGE)], [2636.6, -2612.7, quarter(WHITE, CLAY)],
  [2455, -2595.2, { style: LANDSHOVDING, walls: [IVORY], seed: 217, roof: 'gabled', tiles: 1, felt: CLAY }],
  // The slabs of the 1930s and 1940s west of them
  [2521.1, -2810.1, quarter(CREAM, ORANGE)], [2441.8, -2806.2, quarter(YELLOW, CLAY)], [2486.9, -2754.1, quarter(WHITE, ORANGE)], [2578.3, -2750.5, quarter(CREAM, ORANGE)], [2436, -2710.8, quarter(YELLOW, CLAY), 106], ...all(quarter(IVORY, ORANGE, stacks(12, STACK)), [[2503.3, -2685.7], [2530.3, -2668]]),
  // Måns Bryntessonsgatan, ochre in the east and pale in the west, and round the park south of it
  [2441.8, -3165.8, { ...ochre, balcony: { ...ochre.balcony, to: [0.32, -0.95] } }], ...all(ochre, [[2472.6, -3127.7], [2480.9, -3091.4], [2480.9, -3055.2], [2483.3, -3017.9], [2508.3, -2977.9], [2577.2, -2960.5], [2508.3, -2943]]), [2428.2, -3111.5, pale], [2424, -3040.2, pale],
  ...all(slab(WHITE, CLAY, SOUTH, stacks(11, STACK)), [[2628.3, -2946.9], [2611.6, -2917], [2580.8, -2827.2]]), ...all(slab(CREAM, ORANGE, SOUTH, stacks(11, STACK)), [[2560, -2931.8], [2690.5, -2923.8], [2539.2, -2904.7], [2660.2, -2899.2]]),
  [2565.2, -2873.2, slab(WHITE, PINK, EAST)],
  ...all(slab(CREAM, '#8f5a4c', undefined, { lights: 1, stack: 0, chimneys: chimneys(0, 0.85) }), [[2625.2, -2817.4], [2636.2, -2829.7], [2646.6, -2841.6], [2656.8, -2854.1], [2667.4, -2866.3]]), // five houses in steps up the street, each under a ridge of its own, a chimney at its northern end
  // New since 2022, four and five storeys under a red roof with solar cells
  [2391.7, -3112.7, { style: LAMELLA, fresh: 1, walls: ['#d9d6cc'], roof: 'gabled', tiles: 1, felt: '#7e4642', pitch: 0.42, cells: [[[2388.4, -3131.1], [2396.4, -3132.8], [2395.6, -3136.3], [2387.6, -3134.6], 4, 8], [[2400.2, -3133.7], [2407.2, -3135.2], [2406.4, -3138.6], [2399.4, -3137.1], 3, 8], [[2388.6, -3117], [2386.9, -3125.5], [2384.7, -3125.1], [2386.4, -3116.6], 3, 8], [[2392, -3100.4], [2389.6, -3112], [2387.4, -3111.6], [2389.8, -3100], 3, 11]].map(([a, b, c, d, rows, cols]) => ({ at: [a, b, c, d], rows, cols, fill: [0.92, 0.95] })), balcony: { cols: ['#e3e2dc'], every: 3, from: 1, min: 7, to: [0.97, -0.2] } }],
  // The slabs of the 1940s and 1950 between the school and the hill, two and three storeys; large dormers on some
  [2828.3, -2926.8, slab(CREAM, ORANGE)], [2900.7, -2907.7, slab(WHITE, CLAY, undefined, { wings: 1, pitch: 0.42 })], [2852.5, -2884, slab(IVORY, ORANGE)], [2835.2, -2841.4, slab(CREAM, ORANGE)],
  [2827.9, -2785.6, slab(WHITE, CLAY, undefined, { wings: 1, pitch: 0.42 })], [2818.6, -2744.9, slab(CREAM, ORANGE)], [2852.5, -2720, slab(IVORY, '#bd6b3c')], [2810.8, -2704.2, slab(WHITE, ORANGE)], [2817.3, -2640.8, slab(CREAM, '#c06f3b')],
  [2783, -2866.8, slab(IVORY, BROWN, EAST)], [2879.6, -2787.1, slab('#d2c8b4', '#83705f', EAST)], [2886.8, -2731.8, slab('#d2c8b4', '#83695f', WEST)], [2898.7, -2839.8, slab(WHITE, '#b5695a', [0.83, -0.56])], [2903.9, -2676.4, slab(YELLOW, '#c06f3b', undefined, stacks(8, '#8e4a3c'))],
  [2773.7, -2784, slab(CREAM, '#96584d', undefined, dormers('#94564b', 8))], [2769.2, -2724.9, slab(CREAM, '#a5614f', undefined, dormers('#9a5a4e', 9))],
  [2840.6, -2675, slab(IVORY, PINK)], [2872.6, -2668.3, slab(IVORY, '#7a625a')], [2855.8, -2623.2, slab(IVORY, '#96706a')], [2882.4, -2603.2, slab(CREAM, '#b3705f', undefined, stacks(13, '#8e4a3c'))],
  // The block of the 2010s by Artillerigatan, under pale sheet and solar cells
  ...all(newFlats('#dfdeda', '#a4b3bd', '#8d9aa3'), [[2926.7, -2583.4], [2984.2, -2597.6]]),
  [2950.8, -2551.9, newFlats('#8e9aa3', '#6d8597', '#dfe3e2', { works: [{ at: [2925.6, -2541.5, 2975.5, -2561.2, 2977.4, -2556.6, 2927.5, -2537], skin: 'panel', walls: 0.4 }] })],
  // Shops, offices and a deck for cars across the street
  [2784.1, -2588.3, modern('#9a9d9c', '#a7a29a', { paved: 1, works: [{ at: [2750.4, -2605.6, 2758.6, -2602.4, 2780.2, -2555.8, 2772, -2552.6], skin: 'copper', walls: 0.5 }] })], [2751.9, -2575.6, modern('#8c4f42', '#56626b', { brick: 1, works: [{ at: [2745, -2603.8, 2749.4, -2605.6, 2771, -2552, 2766.6, -2550.3], skin: 'blueglass', walls: 0.3 }] })],
  // The people's house of 1959: red brick, and two houses in render
  [2709.2, -2665.9, modern(RED, '#4b5359', { brick: 1 })], [2755, -2649.7, modern('#d6cfbd', '#4f575c')], [2720.2, -2628.8, modern(RED, '#4b5359', { brick: 1 }), 38],
  // The school of 1919: boards over a high foot of brick, hipped tiles. North of it that of 1950 in red brick, three storeys along the street; the new wing in the yard and the gate between them
  [2689.1, -2738.5, { style: LANDSHOVDING, plain: 1, walls: ['#d8bf80'], foot: [3.8, '#9c7664', 1], roof: 'hipped', tiles: 1, felt: ORANGE, ...stacks(12, '#7d5043') }],
  [2710.8, -2832.2, { style: LAMELLA, plain: 1, walls: ['#8f5443'], brick: 1, roof: 'gabled', tiles: 1, felt: ORANGE, ...stacks(16, '#9cc0ad') }],
  [2712.2, -2800.3, { style: MODERN, walls: ['#a8644c'], brick: 1, roof: 'hipped', tiles: 1, sheet: '#66737d', pitch: 0.12 }], [2674.9, -2787.8, { style: MODERN, walls: ['#d8cfb8'], roof: 'flat', felt: '#565d66', noPlant: 1, cap: '#a9c8b9' }, 45, 1],
  // The school of 1940, yellow brick under white felt, solar cells along the long house
  ...all(yellowSchool(), [[2687.5, -3082], [2806.2, -3095.8]]),
  [2707.7, -3083.7, yellowSchool({ works: [{ at: [2705, -3099.5, 2710, -3100.5, 2714.5, -3074, 2709, -3073], skin: 'panel', walls: 0.3, rows: 3, fill: 0.7 }] })],
  [2757.5, -3087.6, yellowSchool({ works: [{ at: [2719, -3079.5, 2793.5, -3095.2, 2792.9, -3098, 2718.4, -3082.2], skin: 'panel', walls: 0.3 }] })],
  // A nursery in timber, in building when the photo was taken: its roof was trusses then
  [2879.4, -3092.4, { style: WOOD, walls: ['#b9a184'], brick: 1, plain: 1, roof: 'gabled', tiles: 1, sheet: '#7c868c', pitch: 0.25, fresh: 1 }, 80, 1],
  [2438.2, -2968.9, modern('#b98f62', '#4d565d', { solar: { at: [[2429.3, -2998, 2432.3, -2982, 5, 0.45], [2437, -2998, 2439.4, -2985.5, 5.4, 0.45], [2441.8, -2971.6, 2446, -2942, 5, 0.45]] } })], // a nursery; no parapet on a house this low, so its panels lie higher
  // Cottages of 1916 to 1925, three of them from 1988, and the one of two storeys
  ...all(cottage(), [[2400.2, -3017.1], [2404.9, -2992.6], [2413.8, -2968.9], [2413.8, -2949.3], [2421.8, -2931.1], [2444.8, -2911.2], [2424.1, -2909.6], [2475.9, -2909.3], [2472.8, -2888.9], [2427.8, -2887.6], [2449.6, -2871.4]]), [2475.8, -2864.5, cottage({ felt: '#8d5f52' })], [2394.3, -3048.9, cottage({ pitch: 0.6 })],
  // Nylöse kyrka: walls hung with grey-brown slate, tall white windows, a steep roof of dark slate and a thin spire on its ridge. Its hall behind it
  [2407.8, -3180.9, { style: CHURCH, walls: ['#8d8474'], roof: 'hipped', felt: '#474c50', pitch: 1.1, steep: 1, eaves: 0.5, stack: 0, lights: 0,
    tower: { ring: [2405.6, 3180.5, 2407.4, 3180.8, 2407.1, 3182.6, 2405.3, 3182.3], h: 15.4, wall: '#4b5054', gable: '#4b5054', blind: 1, noPlant: 1, cap: '#43484c', steeple: 'spire' } }], [2401.6, -3196.8, works('#cfc9b8', '#7f93a1')],
  // Works by the railway
  [2376.8, -2791.6, calculators], [2366.3, -2724.9, { style: LAMELLA, plain: 1, walls: ['#54585b'], roof: 'flat', felt: '#a9d2c5', cap: '#a9d2c5', stack: 0, noPlant: 1 }], [2369.8, -2715.9, { style: MODERN, walls: ['#8fb0b8'], seed: 255, roof: 'flat', felt: '#7898a4' }],
  [2360.6, -2795.9, works('#d6d0c0', '#6b7780', { works: [{ at: [2352, -2850.8, 2363.8, -2851.6, 2360.9, -2798.6, 2354.9, -2798.3], skin: ['red', 'zinc'], rise: 2, ridge: 0.08, rows: 10 }, { at: [2354.9, -2795.5, 2357.6, -2741, 2369, -2741.6, 2366, -2796], skin: 'red', rise: 2.2, hip: 0.1 }] })],
  [2347.2, -2840.2, works('#d6d0c0', '#66757f')], [2334.2, -2993.8, works('#c8b48c', '#56636d')], [2303.6, -3151.1, works('#a9b0b0', '#5d6b75')], [2321.9, -3164.9, works('#b9b6aa', '#5a6470')],
  [2302.8, -3258, works('#d4d8d6', '#dfe3e0')], [2303.3, -3204.7, works('#c9cdca', '#d9dcd3')],
  [2605.8, -3124.9, works('#a8564a', '#6f8392', { works: [{ at: [2557.4, -3126.2, 2561.9, -3105.9, 2605, -3115.2, 2600.7, -3135.5], skin: 'slate', walls: 0.7, rise: 4.6, arch: 'white' }, { at: [2608.2, -3136.4, 2650, -3144.3, 2654.2, -3125.7, 2610, -3116.2], skin: 'gullBlue', walls: 0.7, rise: 4.6, arch: 'zinc' }] })], // the hall for sport and the vault beside it, both round; how high is a guess
  [2907.2, -2970.5, works('#d6d0c0', '#5d6a74')],
  // Garages in rows under tiles, and what stands in the yards
  [2516.7, -2850.1, { style: WOOD, plain: 1, walls: ['#dcd6c6'], roof: 'gabled', felt: '#b07050', pitch: 0.35, gates: [0.25, 0.97] }],
  ...all({ style: WOOD, plain: 1, walls: ['#a8564a'], roof: 'hipped', tiles: 1, felt: '#b85f4f', pitch: 0.5, stack: 0 }, [[2507.3, -2562.2], [2492.4, -2549.7]]),
  ...all({ style: WOOD, plain: 1, walls: ['#7d6a55'], roof: 'flat', deck: ['#6f6d45'], planted: 1 }, [[2942.1, -2569.9], [2907.4, -2557.1]]),
  ...all(works('#6b7378', '#3f4a54'), [[2802.3, -2777.6], [2798.9, -2679.2]]),
]);

/** Wide dormers in sheet on the houses round a corner, as `perched` in read-off.js. */
const DORMERS = [
  [2900.7, -2907.7, ...[[2890, -2938.6], [2900, -2937.8], [2910, -2937], [2885, -2932], [2895, -2931.2], [2905, -2930.4]].map((p) => [...p, 3, '#a8483f']),
    ...[[2915.6, -2909], [2915, -2901.4], [2914.6, -2896.4], [2914, -2889], [2921.6, -2921], [2921, -2914.6], [2919, -2886]].map((p) => [...p, 3, '#b9685a'])],
  [2827.9, -2785.6, ...[[2806, -2806.4], [2816, -2805.4], [2822.6, -2804.8], [2829.4, -2804]].map((p) => [...p, 3, '#a9573f'])],
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (!b.mh) b.perched ??= houseAt(DORMERS, b.r[0])?.slice(2);
  return found;
}
