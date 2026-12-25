// Beyond the north-eastern edge of the map, x 3759 to 4500, z north of -2360: the works at Sävenäs with the heating plant, the new estate at Kviberg, the barracks and the first villas of Utby (T68).
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js. Chimney, conveyors and pipes of the plant: src/features/savenas-heat.js.
// Roofs, their colours and what stands on them are read off the city's aerial photo of 2025 (CC0), heights are surveyed; what is known of the walls and what is a guess: docs/reference/kviberg.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

/** Works: `flat` under felt; `ridged` with one ridge, `hip` with slopes all round, both under sheet; `plant`: walls of sheet without a window. */
const flat = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const ridged = (wall, sheet, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', tiles: 1, sheet, pitch: 0.16, span: 30, ...more });
const hip = (wall, sheet, more) => ridged(wall, sheet, { roof: 'hipped', ...more });
const plant = (wall, felt, more) => flat(wall, felt, { blind: 1, gable: wall, cap: '#c9cecf', board: 0.5, ...more });
/** A box on a roof of the plant, whose walls all run 25 degrees off the axes: middle, width along them, depth, height. */
const box = (x, z, w, d, h, skin) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [x + (u * w * 0.904 + v * d * 0.427) / 2, z + (v * d * 0.904 - u * w * 0.427) / 2]), skin, walls: h });
/** A row of `n` roof lights from a to b. */
const lights = ([ax, az], [bx, bz], n) => { const l = Math.hypot(bx - ax, bz - az), u = ((bz - az) / l) * 0.6, v = ((bx - ax) / l) * 0.6; return { at: [ax + u, az - v, ax - u, az + v, bx - u, bz + v, bx + u, bz - v], skin: 'pale', walls: 0.35, rows: n, fill: 0.3 }; };
const PALE = '#c3c9ca', GREY = '#8d979c', DARK = '#59636a', FELT = '#5d666c';

/** The new estate: roofs of two slopes under sheet or tiles, balconies on the sunny side. */
const SUN = [0, -1], SHEET = '#929ea5', TILES = '#c4714f';
const slab = (wall, to = SUN, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', tiles: 1, sheet: SHEET, pitch: 0.32, fresh: 1, balcony: { cols: ['#d9dcda'], every: 3, from: 0, min: 14, to }, ...more });
const tiled = (wall, more) => slab(wall, SUN, { sheet: undefined, felt: TILES, ...more });
/** Clad in slate, with pale balconies: the developer's description of the houses towards Säveån. */
const slate = (to) => slab('#5d5f60', to, { pitch: 0.4, balcony: { cols: ['#c9ccca'], every: 2, from: 0, min: 14, to } });
/** Two storeys of upright or level boards under tiles. */
const row = (wall, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', tiles: 1, felt: TILES, pitch: 0.5, fresh: 1, ...more });
const low = (wall) => ({ style: LAMELLA, walls: [wall], roof: 'flat', felt: '#4e595f', fresh: 1, plain: 1, noPlant: 1 });
const shop = (wall, felt) => ({ style: MODERN, walls: [wall], roof: 'flat', felt });

/** The barracks of 1895. The large ones are drawn by src/features/kviberg-barracks.js; these are their looks on the map and the small ones. */
const barracks = (more) => ({ style: LAMELLA, walls: ['#7f4637'], brick: 1, roof: 'hipped', tiles: 1, sheet: '#3d4347', pitch: 0.7, plain: 1, ...more });

// Middle of each house (x east, z south, metres) and its look; then height in decimetres, 1 to set it whatever was measured.
export const { LOOKS, named: HOUSES } = nameLooks('kviberg', [
  // The works nearest the city: a dark hall with two rows of roof lights and a pale one along it, whose gates look onto the yard in the south
  [3893.9, -2592.6, flat('#9aa3a6', '#5f6b72', { works: [lights([3851.4, -2585.4], [3932, -2611.4], 14), lights([3853.2, -2578.8], [3934, -2605.2], 14)] })], [3903.8, -2561.7, flat('#c9cdca', '#bcc3c2', { works: [{ at: [3868.6, -2559.4, 3880.8, -2563.5, 3879.8, -2566.6, 3867.6, -2562.5], skin: 'light', walls: 0.8 }] })],
  // The heating plant: offices, the long low part with a planted roof, the boiler houses, and the newer one across the yard
  [4021.6, -2610.2, { style: MODERN, walls: [GREY], roof: 'flat', felt: '#66727a', cap: '#dfe3e2', board: 0.7, noPlant: 1, works: [box(4009.8, -2608.6, 2, 2, 1, 'steel'), box(4016, -2604, 7, 2.2, 1.6, 'steel')] }],
  [4047.8, -2590.9, flat(GREY, '#7d7f5c')], [4039.1, -2597.2, plant(GREY, FELT)], [4065, -2614.7, flat(PALE, '#aeb8b9')], [4047.6, -2570.8, plant(DARK, '#46535c')],
  [4068.5, -2561.9, plant('#a7b0b3', '#646e75', { works: [box(4078.5, -2579, 11, 8, 2.4, 'steel'), box(4071, -2592, 2, 4, 1.2, 'white'), box(4074, -2594, 1.4, 1.8, 0.9, 'white'), box(4070, -2581, 2.6, 1.6, 1.2, 'steel')] })],
  ...all(plant('#9ba5a9', '#59636a'), [[4037.3, -2526.9], [4071, -2530.4]]), ...all(plant(PALE, '#aeb5b3'), [[4030.1, -2519.8], [4058.4, -2513.4], [4049, -2511.8], [4065.6, -2514.8]]),
  ...all(plant(PALE, '#8c9699'), [[4085.3, -2544.1], [4083.6, -2522.2], [4103.7, -2521.6]]), [4052.4, -2579.8, plant('#dde0dd', '#dde0dd', { cap: undefined })],
  [4118.2, -2584.9, plant('#b4bcbe', '#69747a', { cap: '#e2e5e3', works: [box(4107, -2591, 5, 3.4, 1.4, 'slate'), box(4111, -2580, 1.6, 6, 0.9, 'steel')] })], [4102.4, -2595.9, plant(PALE, '#aeb5b3')],
  [4131.6, -2542.7, ridged(GREY, '#808a90', { pitch: 0.06 })], [4092.4, -2629.5, plant('#79858a', '#66727a')], [4098.2, -2617.3, plant('#79858a', '#66727a')],
  // ... its pumps by the river, and the hall of the electricity works
  [3996, -2683.2, { style: MODERN, walls: ['#b9c0c0'], roof: 'flat', felt: '#aebcbd', noPlant: 1 }], [4032.6, -2689, plant('#e1e4e1', '#c9d2d4')], [4034.3, -2695.2, plant(GREY, FELT)], [4085.4, -2659.3, flat('#9a6a55', '#6c777d', { brick: 1 })],
  // The fuel: two round stores (their roofs are in savenas-heat.js), the dark hall where lorries tip, a low one north of it
  ...all(plant('#d9dcd8', '#c9d2d6', { cap: undefined }), [[4228.9, -2510.8], [4255.7, -2521.1]]), [4283.9, -2516.2, plant('#66889f', '#59636a')], [4275.8, -2539.2, plant('#66889f', '#687278')], [4148, -2450.6, plant('#7d8a90', '#99a2a4')],
  // Works along the road in the north: saw teeth behind a flat front, and what stands round them
  [4196.1, -2598.6, flat('#8f6a57', '#69747a', { brick: 1, works: [{ at: [4159, -2591.5, 4213, -2615.6, 4227.5, -2583, 4173.5, -2558.5], skin: ['slate', 'zinc'], rise: 2.2, ridge: 0.12, rows: 6 }, { at: [4173.5, -2558.5, 4227.5, -2583, 4233.6, -2571.3, 4178.6, -2546.8], skin: 'slate', walls: 4.6 }] })], [4177.9, -2615, flat('#8f6a57', '#4f5a60', { brick: 1 })],
  [4206.4, -2556.4, flat('#d5d8d4', '#9aa3a5')],
  [4122.6, -2691.1, ridged('#a39c8e', '#7f868a', { pitch: 0.12 })], [4217.1, -2689.2, hip('#a9aca6', '#59646c', { pitch: 0.3, wings: 1 })],
  [4235.4, -2651.8, ridged('#5a6166', '#454e55', { pitch: 0.06 })], [4248.1, -2610.8, ridged('#7a868d', '#556069', { pitch: 0.1 })], [4263.9, -2580.2, ridged('#7d8a92', '#56626b', { pitch: 0.2 })],
  [4314.4, -2692, ridged('#a5aaa8', '#66727a', { pitch: 0.1 })], [4319.6, -2615.8, hip('#cfd3d0', '#8b98a1', { pitch: 0.14, steep: 1 })], [4389.1, -2649.4, hip('#b5b9b5', '#69757c', { pitch: 0.1, steep: 1 })],
  [4391.3, -2695.3, ridged('#c9cdca', '#dfe4e2', { pitch: 0.14 })], [4390.4, -2684.9, flat('#c9cdca', '#5b7a8c')], [4433.1, -2730.4, ridged('#7e96a3', '#71828e', { pitch: 0.08 })], [4423.3, -2717.8, flat('#a5aaa8', '#a8b0b0')], [4427.9, -2707.8, flat('#7d8589', '#56626b')],
  [4465.6, -2584.7, flat('#8d979c', '#56626b')], [4465.2, -2754.5, flat('#5a86a6', '#5f8fb0')], [4440.3, -2750.2, flat('#a39c8e', '#b5ad97')],
  // Small ones at the crossing by the works
  [3828.3, -2617.8, flat('#8d979c', '#6c767b')], [3835.9, -2586.9, plant(PALE, '#aeb5b3')], [3985.1, -2499.2, ridged('#8d979c', '#8f9ba1', { pitch: 0.06 }), 60, 1],
  // The new estate south of the barracks: sheet, some of it under solar cells, or tiles
  [3862.3, -2961.6, slab('#d8d3c6')], [3907.6, -2925.9, slab('#b9583f', SUN, { brick: 1 })], [3838.6, -2909.8, slab('#d8d3c6', [-1, 0], { solar: { to: [-1, 0] } })], [3910.6, -2866.1, slab('#c9bfae')], [3877.8, -2916.8, slab('#6b5a50', [1, 0], { brick: 1, sheet: '#57636b', roof: 'hipped' })],
  [4083.4, -3025.7, slab('#d5d6d2')], [4071.5, -2972.1, slab('#8c5a4a', SUN, { brick: 1 })], [4082.2, -2916.4, slab('#d5d6d2')], [4112.7, -2877.8, slab('#a7674f', SUN, { brick: 1, solar: { to: SUN } })], [4156.6, -2888.5, slab('#d8d3c6')],
  [4236.6, -2889.6, slate([0, -1])], [4289.6, -2894.9, slate([0, -1])], [4309.6, -2944.9, slate([1, 0])],
  [4004.2, -3006.7, tiled('#d9c9a4')], [3980, -2877.5, tiled('#dccfb4', { roof: 'hipped' })], [4039.3, -2864.9, tiled('#d9c9a4')],
  [4003.2, -2954.8, tiled('#b0644b', { brick: 1, roof: 'hipped', pitch: 0.3, balcony: { cols: ['#d9dcda'], every: 2, from: 1, min: 8 } })],
  [4105.6, -2979.3, slab('#c9ccc8', SUN, { roof: 'flat', sheet: undefined, tiles: undefined, felt: '#a9b7be', balcony: { cols: ['#eceeec'], every: 2, from: 1, min: 8 } })],
  ...all(low('#7a5648'), [[4145.9, -3007.4], [4152.2, -2974.6], [4158.6, -2941.8], [4115.4, -2927.2]]),
  // ... its rows of homes, of boards
  ...all(row('#a8584a'), [[3948.6, -2962.8], [3955.9, -2930.2], [4014.3, -2903.6]]), ...all(row('#d9d2be'), [[4029.2, -2974.7], [4037.1, -2940.8], [4045.1, -2905.7]]),
  [4221.1, -3014.2, row('#dcdcd6')], [4221.2, -2980.8, row('#8d9aa5')], [4221.4, -2947.2, row('#dcdcd6')], [4275, -2938, row('#8d9aa5')],
  // ... and its shops and nursery
  [3856.2, -2852.5, shop('#8a8f90', '#5d6a72')], [3871.6, -2814.9, shop('#a9a59a', '#5b6f7a')], [3927.2, -2834.7, slab('#c9a45a', SUN, { style: MODERN, balcony: undefined, sheet: '#5b6f80', pitch: 0.2, solar: { to: SUN } })],
  // The barracks, and what was added for sport and school
  [3852.7, -3090.1, barracks({ roof: 'hipped' })], ...all(barracks({ wings: 1 }), [[3804.7, -3116.7], [3898.5, -3121.2], [3913.3, -3220.1]]), ...all(barracks({ roof: 'gabled', pitch: 0.5 }), [[3784.2, -3214.2], [3803.8, -3263.7]]),
  ...all({ ...barracks({ pitch: 0.8 }), sheet: undefined, felt: '#b4674b' }, [[3981.2, -3140.6]]), [3989.4, -3102.1, { style: WOOD, walls: ['#9c4b3c'], roof: 'gabled', tiles: 1, felt: '#b4674b', pitch: 0.6 }], [3975.8, -3090.4, { style: WOOD, walls: ['#9c4b3c'], roof: 'gabled', tiles: 1, sheet: '#5a5f60', pitch: 0.35 }],
  [4000.7, -3273.7, flat('#8d8f88', '#6b6144')], [4054.6, -3132.8, { style: MODERN, walls: ['#b98a5a'], roof: 'flat', felt: '#69757c', noPlant: 1 }], [4214.6, -3144.7, { style: MODERN, walls: ['#d5d6d2'], roof: 'flat', felt: '#b9c2c8', noPlant: 1 }],
  [4334.6, -3184.8, { style: MODERN, walls: ['#8f5c4a'], brick: 1, roof: 'flat', felt: '#59656d', noPlant: 1 }], [4341.4, -3253.6, flat('#8f5c4a', '#515a66')],
  ...['gabled', 'hipped'].map((roof, i) => [...[[4368.4, -2880.6], [4379.4, -2894]][i], { style: WOOD, walls: ['#9c4b3c'], roof, tiles: 1, sheet: '#5e5e58', pitch: 0.4 }]),
]);

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
