// Beyond the north-eastern edge of the map, x 3759 to 4500 (the railway's building: to 4563), z -3950 to -2360: the works at Sävenäs with the heating plant, the new estate at Kviberg, the barracks, the arena and the first villas of Utby (T68). North of it: kortedala.js.
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js. Chimney, conveyors and pipes of the plant: src/features/savenas-heat.js.
// Roofs, their colours and what stands on them are read off the city's aerial photo of 2025 (CC0), heights are surveyed; what is known of the walls and what is a guess: docs/reference/kviberg.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, houseAt, nameLooks, settleHouses } from './settle.js';
import { ROW_HOUSES, ROW_TOPS } from './kviberg-rows.js';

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
const low = (wall) => ({ style: LAMELLA, walls: [wall], roof: 'flat', felt: '#4e595f', fresh: 1, plain: 1, noPlant: 1 });
const shop = (wall, felt) => ({ style: MODERN, walls: [wall], roof: 'flat', felt });

/** A house of boards, two storeys, with its own roof. */
const villa = (wall, felt, roof = 'gabled') => ({ style: WOOD, walls: [wall], roof, tiles: 1, felt, pitch: 0.45, plain: 1 });

/** The small houses of the barracks: red brick, sheet or tiles. The large ones are models: src/features/kviberg-barracks.js. */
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
  [4314.4, -2692, ridged('#a5aaa8', '#66727a', { pitch: 0.1 })], [4319.6, -2615.8, hip('#cfd3d0', '#8b98a1', { pitch: 0.14, steep: 1, works: [{ at: [4304.5, -2618.6, 4327.7, -2626.8, 4331.3, -2615.6, 4307.6, -2607.3], skin: 'glass', walls: 2.8, rise: 2.4, hip: 0.18 }] })], [4389.1, -2649.4, hip('#b5b9b5', '#69757c', { pitch: 0.1, steep: 1 })],
  [4391.3, -2695.3, ridged('#c9cdca', '#dfe4e2', { pitch: 0.14 })], [4390.4, -2684.9, flat('#c9cdca', '#5b7a8c')], [4433.1, -2730.4, ridged('#7e96a3', '#71828e', { pitch: 0.08 })], [4423.3, -2717.8, flat('#a5aaa8', '#a8b0b0')], [4427.9, -2707.8, flat('#7d8589', '#56626b')],
  [4465.6, -2584.7, flat('#8d979c', '#56626b')], [4465.2, -2754.5, flat('#5a86a6', '#5f8fb0')], [4440.3, -2750.2, flat('#a39c8e', '#b5ad97')],
  [4411.9, -2751.4, flat('#a9adab', '#98a0a0', { footing: 1 })], // on a slope: no door high above the ground
  [4420.4, -2727.3, flat('#8f938c', '#87867a'), 32, 1], [4451.8, -2729.3, flat('#6b7478', '#39434a'), 45, 1], [4451.2, -2707.3, flat('#c3c2ba', '#6f7a80'), 36, 1],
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
  ...ROW_HOUSES, // ... its rows of homes
  // ... and its shops and nursery
  [3856.2, -2852.5, shop('#8a8f90', '#5d6a72')], [3871.6, -2814.9, shop('#a9a59a', '#5b6f7a')], [3927.2, -2834.7, slab('#c9a45a', SUN, { style: MODERN, balcony: undefined, sheet: '#5b6f80', pitch: 0.2, solar: { to: SUN } })],
  // The barracks, and what was added for sport and school
  ...all(barracks({ roof: 'gabled', pitch: 0.6 }), [[3785.4, -3295.1], [3907.5, -3301.2]]),
  ...all({ ...barracks({ pitch: 0.8 }), sheet: undefined, felt: '#b4674b' }, [[3981.2, -3140.6]]), [3989.4, -3102.1, { style: WOOD, walls: ['#9c4b3c'], roof: 'gabled', tiles: 1, felt: '#b4674b', pitch: 0.6 }], [3975.8, -3090.4, { style: WOOD, walls: ['#9c4b3c'], roof: 'gabled', tiles: 1, sheet: '#5a5f60', pitch: 0.35 }],
  [4000.7, -3273.7, flat('#8d8f88', '#6b6144', { works: [{ at: [3982.7, -3270.3, 3979.7, -3307.3, 4015.9, -3310.4, 4017.9, -3272.4], skin: 'panel', walls: 0.25, rows: 4, fill: 0.96 }] })], [4054.6, -3132.8, { style: MODERN, walls: ['#b98a5a'], roof: 'flat', felt: '#69757c', noPlant: 1 }], [4214.6, -3144.7, { style: MODERN, walls: ['#d5d6d2'], roof: 'flat', felt: '#b9c2c8', noPlant: 1 }],
  [4334.6, -3184.8, { style: MODERN, walls: ['#8f5c4a'], brick: 1, roof: 'flat', felt: '#59656d', noPlant: 1 }], [4341.4, -3253.6, flat('#8f5c4a', '#515a66')],
  // The landeri at Kvibergsnäs, of about 1800: boards under old tiles, the main house towards the river with its two wings before it, and its store
  [4416.8, -2830.3, { ...villa('#e6dcb8', '#b5583f', 'hipped'), pitch: 0.55 }, 72, 1], [4425.7, -2835.4, flat('#e6dcb8', '#a8654a', { style: WOOD })], [4398.8, -2850.2, villa('#e6dcb8', '#a8654a')], [4420.9, -2855.8, villa('#e6dcb8', '#8b5a45')], [4441.4, -2846.9, villa('#9c4b3c', '#a8683f')],
  // The first villas of Utby, each under the roof of the photo
  [4442.3, -3018.8, villa('#e3e2dc', '#454a4f')], [4488.8, -3020.4, villa('#dcd3bb', '#c4754c')], [4442.8, -2992.1, villa('#d8cba8', '#87604f')], [4488.6, -2998.3, villa('#e3e2dc', '#7a695e')],
  [4490.6, -2976.3, villa('#e3e2dc', '#cbd6d6')], [4443.8, -2966.2, villa('#dcd3bb', '#6f8a94')], [4491.7, -2954.7, villa('#d8cba8', '#605b57')], [4448.1, -2940.8, villa('#e3e2dc', '#7b7068')],
  [4493.4, -2932.1, villa('#e3e2dc', '#3f4447')], [4459.4, -2913.6, villa('#c9a45a', '#57534f')], [4478.1, -2883.3, villa('#dcd3bb', '#5f5b55')], [4499.3, -2858.7, villa('#d8cba8', '#a88b78', 'hipped')],
  [4486.6, -2736.3, flat('#8d979c', '#8b9294')], [4144.3, -2643.8, flat('#dfe2e0', '#e2e5e3')],
  // A house and sheds south of the railway that no map had
  [4464.6, -2241.6, villa('#8c7a68', '#5b5a5c')], [4466.4, -2205.7, villa('#d8d3c6', '#77736e')], [3868.1, -1969.2, flat('#a9b2aa', '#b5bfb5')], [4087.2, -2066.0, flat('#a5694f', '#b8735a', { roof: 'gabled', tiles: 1, pitch: 0.5, brick: 1 })], [4123.5, -1969.8, flat('#a5694f', '#b8735a', { roof: 'gabled', tiles: 1, pitch: 0.5 })],
  // Huts in the wood north of the stables
  ...all(flat('#6b6f70', '#5d5f5c'), [[4114.7, -3892.5], [4340.2, -3687.2], [4379, -3928.5]]),
  // Sheds of the estate, for bicycles and bins, with plants on their roofs
  ...all(flat('#6b5a4c', '#6e6046'), [[4067.4, -3004.3], [4096.5, -2942.1], [4087.8, -2985.3], [4102.5, -2909.2], [3997.4, -2890.7], [3954.5, -2814.6], [3897.3, -2901.5], [3923.5, -2884.3], [3997.6, -2970.9], [3973.6, -3011.8], [4032.7, -2956.1], [4040.6, -2921.2], [4015.3, -2920.3], [4045.1, -2888.8], [3855.7, -2930.4], [3916.3, -2815.4], [3904.6, -2881.8], [3879.2, -2937.9], [3884.3, -2939.3], [4257.2, -2919.3]]),
  ...['gabled', 'hipped'].map((roof, i) => [...[[4368.4, -2880.6], [4379.4, -2894]][i], { style: WOOD, walls: ['#9c4b3c'], roof, tiles: 1, sheet: '#5e5e58', pitch: 0.4 }]),
  // The stables north of them, brick like the barracks: a high middle between two low sides, and what is built against two of them
  ...all(barracks({ roof: 'gabled', pitch: 0.6 }), [[3777.4, -3376.2], [3843.1, -3378.1], [3908.1, -3380]]).map((h) => [...h, 52, 1]),
  ...all(barracks({ roof: 'flat', felt: '#5a656c' }), [[3768.8, -3375.6], [3786.4, -3376.1], [3834.3, -3377.9], [3851.9, -3378.4], [3899.2, -3379.7], [3916.9, -3380.1]]),
  [3792.1, -3364, flat('#5f666a', '#48555c')], [3854.7, -3408, flat('#5f666a', '#4f5a60')],
  // For sport: a hall, the arena with its stepped front, the long hall behind it whose roof carries solar cells, and three naves with lights to the north
  [3840, -3457.2, ridged('#8f9a9c', '#74808a', { pitch: 0.08 }), 50, 1],
  [3966.3, -3480.9, plant('#5d6163', '#7f7e7d', { style: MODERN, blind: undefined, cap: '#6a6d6e', works: [
    { at: [3975, -3527.2, 3996.5, -3525.4, 3988.6, -3436, 3967.5, -3437.8], skin: 'steel', walls: 1.6 }, { at: [3942.8, -3529, 3974.6, -3526.3, 3972.4, -3499.6, 3941.2, -3502.2], skin: 'steel', walls: 0.9 },
    { at: [3950, -3519.6, 3977, -3517.4, 3976.2, -3508.8, 3949.2, -3511], skin: 'pale', walls: 1.3, rows: 2, fill: 0.4 }] }), 125, 1],
  [4049, -3475.7, plant('#5d6163', '#7f7e7d', { style: MODERN, blind: undefined, cap: '#6a6d6e', works: [
    { at: [3996.4, -3525, 4108.8, -3515.4, 4105.4, -3470, 3993, -3479.6], skin: 'gullSlate', rise: 2.2, ridge: 1 }, { at: [3993, -3479.6, 4105.4, -3470, 4101.8, -3426.6, 3989.6, -3436], skin: 'gullSlate', rise: 2.2, ridge: 0 },
    { at: [3995, -3471.5, 4100.9, -3462.2, 4099.7, -3447.6, 3993.6, -3456.8], skin: 'panel', walls: 1.25, rise: 0.75, ridge: 0 }] })],
  [4141.9, -3470.7, plant('#a9b6b8', '#aebabb', { style: MODERN, blind: undefined, works: [
    { at: [4109.8, -3498.4, 4180, -3492.4, 4175.9, -3445, 4105.8, -3448.6], skin: ['slate', 'sheet'], walls: 0.3, rise: 1.9, ridge: 0.14, rows: 2 },
    { at: [4105.8, -3448, 4151.6, -3444.2, 4149.8, -3423, 4104, -3426.8], skin: ['slate', 'sheet'], walls: 0.3, rise: 1.9, ridge: 0.14 }, { at: [4158.2, -3518.4, 4181.6, -3516.4, 4179.9, -3494, 4156.4, -3496], skin: ['slate', 'sheet'], walls: 0.3, rise: 1.9, ridge: 0.14 }] })],
  [3950.8, -3447.4, flat('#4d5254', '#5b6970')], [3934.9, -3487.6, shop('#a9b6b8', '#b5c0c2')],
  // The club house by the pitches, a pavilion, two long sheds by the field, and what stands in the wood
  [4281.8, -3418.1, { style: WOOD, walls: ['#8f4a3a'], roof: 'hipped', tiles: 1, sheet: '#3f464b', pitch: 0.35 }], [4318.6, -3449.7, { style: WOOD, walls: ['#6b5344'], roof: 'hipped', tiles: 1, sheet: '#444b50', pitch: 0.35 }],
  ...all({ style: WOOD, walls: ['#8a4a3a'], roof: 'gabled', tiles: 1, sheet: '#66727a', pitch: 0.4 }, [[4376.9, -3562.4], [4400.6, -3619.2]]),
  ...all({ style: WOOD, walls: ['#8a4a3a'], roof: 'gabled', tiles: 1, sheet: '#55595c', pitch: 0.4 }, [[4302.6, -3617.8], [4293.8, -3709.8], [4320.7, -3767.5], [4346.3, -3821.6]]),
  [3876.9, -3554.7, flat('#6b6f70', '#7b8a93')], [4226, -3557.1, flat('#6b6f70', '#b0a0a0')], [4022.8, -3763.8, flat('#a5795c', '#8fa2ae', { brick: 1 })], [4087.8, -3829.8, { style: LAMELLA, walls: ['#d8d3c6'], roof: 'flat', felt: '#56636b', cap: '#dfe3e2', noPlant: 1, plain: 1 }],
  [4171.9, -3907.1, { style: MODERN, walls: ['#9a6a55'], brick: 1, roof: 'flat', felt: '#65727a', noPlant: 1 }],
  // The railway's building south of the marshalling yard: a house of one storey under grey sheet with a wide dormer to the tracks, a low wing, and a taller part with green copper on its roof. The walls are a guess
  [4516.7, -2386, { style: LAMELLA, walls: ['#d3cdbf'], roof: 'gabled', tiles: 1, sheet: '#87949c', pitch: 0.28, ridge: [0.74, 0.67], stack: 0, lights: 0, plain: 1, boxes: { sill: 0.5, at: [0.62], wide: 6, to: [-0.67, 0.74] } }],
  ...all({ style: MODERN, walls: ['#a98a72'], brick: 1, roof: 'flat', felt: '#a5806f', bleached: 1, noPlant: 1 }, [[4532.4, -2403.4], [4553.8, -2409.1]]),
  [4545.6, -2412.5, { style: MODERN, walls: ['#cbbfa8'], roof: 'flat', deck: ['#b3b48c'], cap: '#6f7f7c', noPlant: 1 }],
]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS), rows = new Set(ROW_HOUSES.map(([x, z]) => houseAt(HOUSES, [x * 10, -z * 10])[2]));
  for (const b of buildings) if (rows.has(b.look)) b.tops = houseAt(ROW_TOPS, b.r[0])?.[2];
  return found;
}
