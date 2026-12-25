// Beyond the northern edge of the map, x 3200 to 3759, z -2538 to -3330: the new quarter by the tram and Kvibergs Terrasser north of the street, the houses west of the barracks, the estate of the 1940s
// round Konstapelsgatan, the pairs of homes on Fanjunkaregatan, the yard of the cemetery and the works by Säveån (T54).
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js. Where each look comes from, and what is a guess: docs/reference/kviberg-tram.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const PALE = '#e4e2da', CREAM = '#d8cfba', GOLD = '#b08a4a', VIOLET = '#705b5a', REDBRICK = '#8a5644', GREEN = '#8fc0a4', GREYBAR = '#c3c7c8', CHARCOAL = '#4c4e50', OAK = '#b0713f', FELT = '#5b656e';
const NOWHERE = 99; // no balcony of the shader's: they are in `dress`
const back = ([e, n]) => [-e, -n];

// ---- the new quarter: every house along a street or across it. The ways its walls look, [east, north]
const SOUTH = [0.43, -0.9], WEST = [-0.85, -0.52], SE = [0.56, -0.83], S = [0.3, -0.95], W = [-0.95, -0.31];
/** Five floors under a flat roof of felt; `rows`: balconies as in balcony-stacks.js. */
const block = (wall, rows, more) => ({ style: LAMELLA, walls: [wall], brick: 0, roof: 'flat', felt: FELT, cap: '#8f979c', board: 0.45, fresh: 1, stack: 0, balcony: { cols: [PALE], from: NOWHERE, to: rows[0].to }, dress: { stacks: rows }, ...more });
const balconies = (to, rail, more) => ({ to, every: 9, w: 3.8, deep: 1.7, rail, ...more });
/** A top floor that stands back on the side of the terraces: [x, z, ...] of its outline, how high its roof is above the ground, and its wall. */
const top = (ring, h, wall) => ({ noPlant: 1, tower: [{ ring: ring.map((v, i) => (i % 2 ? -v : v)), h, wall, brick: 0, cap: '#8f979c', style: LAMELLA, noPlant: 1, deck: FELT }] });
const outward = (col, ...ways) => ({ clad: { col, brick: 1, faces: ways.map((to) => ({ to, wrap: 0.1 })) } });
const cells = (...at) => ({ noPlant: 1, solar: { at } });
/** Red-brown brick up to the third or fourth floor and pale render above. */
const twoTone = (rows, more) => block(PALE, rows, { foot: [9.4, REDBRICK, 1], ...more });

// ---- Kvibergs Terrasser: white, with charcoal fields behind some balconies and orange wood behind others
const T_S = [0, -1], T_W = [-1, 0], T_E = [1, 0];
const dark = (to, more) => ({ to, every: 15, w: 6.5, deep: 1.8, rail: '#eceae4', field: CHARCOAL, ...more });
const wood = (to, more) => ({ to, every: 15, w: 4, deep: 1.6, rail: '#eceae4', field: OAK, ...more });
const terrace = (rows, more) => block('#e9e7e1', rows, more);

// ---- the estate of the forties: three floors in pale render under tiles
const ORANGE = '#c0653c', BROWN = '#6b564a', PINK = '#a8705f', SUN = [-0.17, -0.98], EAST = [0.97, -0.23];
const forties = (tile, more) => ({ style: LAMELLA, walls: ['#ded6c2'], brick: 0, roof: 'gabled', tiles: 1, felt: tile, pitch: 0.5, eaves: 0.4, lights: 0, soffit: '#e6e0d0', balcony: { cols: ['#dcd8cc'], every: 4, from: 1, min: 14, to: SUN }, ...more });
const cross = (tile, more) => forties(tile, { balcony: { cols: ['#dcd8cc'], every: 4, from: 1, min: 14, to: EAST }, ...more });

// ---- beside the barracks: brick under tiles
const brick = (tile, more) => ({ style: LAMELLA, walls: ['#874838'], brick: 1, roof: 'gabled', tiles: 1, felt: tile, pitch: 0.6, eaves: 0.5, plain: 1, ...more });
const barrack = (tile, col) => brick(tile, { span: 20, lights: 0, dormers: { col, every: 7.8 } });

// ---- two homes under one roof
const pair = { style: WOOD, walls: ['#e9e6dc'], roof: 'gabled', tiles: 1, felt: '#85888b', pitch: 0.42, eaves: 0.4, soffit: '#eceae4' };
const barn = (tile, more) => ({ style: LAMELLA, walls: ['#e3dcc9'], brick: 0, roof: 'gabled', tiles: 1, felt: tile, pitch: 0.5, eaves: 0.4, lights: 0, plain: 1, stack: 0, ...more });

// ---- works
const flat = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const ridged = (wall, sheet, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', tiles: 1, sheet, pitch: 0.16, span: 30, ...more });

// Middle of each house (x east, z south, metres) and its look; then height in decimetres, 1 to set it whatever was measured, colour of the roof, floors.
export const { LOOKS, named: HOUSES } = nameLooks('kvibergTram', [
  // Rustmästaregatan by the roundabout: pale grey with balconies of green glass, and the tower
  [3407.7, -2745.7, block('#cfd0cc', [balconies(SE, GREEN)], cells([3399, -2739.1, 3411.2, -2747.9, 9], [3413.4, -2750.4, 3423, -2756.8, 8])), 0, 0, FELT, 5],
  [3422, -2699.6, block('#cfd0cc', [balconies(WEST, GREEN), balconies(back(WEST), GREEN)], cells([3414.7, -2713, 3426.7, -2695.4, 8], [3431.4, -2685.8, 3438, -2676, 8])), 0, 0, FELT, 5],
  [3444.1, -2721.8, block('#cfd0cc', [{ to: SE, u: 0.5, n: 2, w: 4, gap: 5, deep: 1.7, rail: GREEN }, { to: [-0.83, -0.56], u: 0.5, n: 1, w: 4, deep: 1.7, rail: GREEN }]), 0, 0, FELT, 9],
  // ... dark brick towards the streets and pale towards the yard
  [3444.6, -2776.4, block('#cfd0cc', [balconies(SOUTH, GREYBAR)], outward(VIOLET, back(SOUTH), [0.9, 0.43])), 0, 0, FELT, 5],
  [3472.9, -2753.3, block('#cfd0cc', [balconies(WEST, GREYBAR, { every: undefined, at: [[3459.9, 2765.6], [3466, 2753.2], [3468.5, 2748.1], [3474.3, 2735.5]] })], outward(VIOLET, back(WEST))), 0, 0, FELT, 4],
  // The two round the yard at Kadettgatan: balconies of golden mesh, and a golden top floor behind terraces
  [3487.4, -2805.8, block(CREAM, [balconies(SOUTH, GOLD, { every: undefined, w: 5.5, at: [[3481.8, 2793.4], [3490, 2800.8], [3500.8, 2802.6]] })], { ...outward(VIOLET, back(SOUTH)), ...top([3465.9, -2802, 3504.2, -2820.1, 3507.6, -2813, 3469.3, -2794.8], 16.1, GOLD) }), 132, 1, FELT, 4],
  [3518.8, -2779.6, block(CREAM, [balconies(WEST, GOLD, { every: 8, w: 5.5 })], { ...outward(VIOLET, back(WEST)), ...top([3536.1, -2762.9, 3521.6, -2784.2, 3512.6, -2802.8, 3505.1, -2799.2, 3514.3, -2779.8, 3529, -2758.2], 16, GOLD) }), 131, 1, FELT, 4],
  // Ordonnansgatan
  [3531.7, -2832.7, block(PALE, [balconies(SOUTH, GREYBAR)], { ...outward('#8d6a58', back(SOUTH)), ...cells([3513.6, -2824.2, 3525.6, -2829.8, 5], [3541, -2837.6, 3547, -2840.5, 6]) }), 0, 0, FELT, 5],
  [3564, -2801.2, block(PALE, [balconies(WEST, GREYBAR)], { ...outward('#8d6a58', back(WEST)), ...cells([3552.8, -2822.6, 3562.4, -2803.4, 7], [3565.6, -2797, 3576, -2776.2, 7]) }), 0, 0, FELT, 5],
  [3574.3, -2860.7, block(PALE, [balconies(SOUTH, GREYBAR)], { ...outward('#8d6a58', back(SOUTH)), ...cells([3558.8, -2853.5, 3582.8, -2865, 6]) }), 0, 0, FELT, 5],
  [3613.5, -2819.4, block(PALE, [balconies(WEST, GREYBAR)], { ...outward('#8d6a58', back(WEST)), ...cells([3594.5, -2850, 3601.5, -2836, 5], [3604.5, -2829, 3612, -2814.5, 6], [3616.5, -2806, 3627, -2790, 6]) }), 0, 0, FELT, 5],
  // Two with a roof of two slopes of sheet, a strip of roof terraces along the south
  ...[[3641.1, -2850.1, S], [3656.8, -2817.6, SE]].map(([x, z, to]) => [x, z, block('#d9d3c6', [balconies(to, GREYBAR)], { roof: 'gabled', tiles: 1, felt: undefined, sheet: '#56616b', pitch: 0.12, eaves: 0.2, span: 20 }), 0, 0, '#56616b', 5]),
  // Soldathemsgatan: two yards of red-brown brick, pale above
  [3689.4, -2911.8, twoTone([balconies(S, GREYBAR), balconies(back(S), GREYBAR, { every: 14 })], cells([3697.7, -2913.8, 3705.2, -2916.3, 5], [3678, -2907.3, 3684.9, -2909.6, 5], [3662.4, -2902.2, 3668, -2904, 5])), 0, 0, FELT, 5],
  [3676.1, -2870.9, twoTone([balconies(W, GREYBAR), balconies(back(W), GREYBAR)], cells([3672.4, -2886.6, 3681.2, -2857.8, 5])), 0, 0, FELT, 5],
  [3728.3, -2888.9, twoTone([balconies(W, GREYBAR), balconies(back(W), GREYBAR, { every: 14 })], { noPlant: 0 }), 0, 0, FELT, 5],
  [3702.8, -2847.9, twoTone([balconies(SE, GREYBAR), balconies(back(SE), GREYBAR, { every: 14 })], cells([3690.2, -2837.5, 3716.2, -2854.7, 5])), 0, 0, FELT, 5],
  [3746.6, -2834.6, twoTone([balconies(W, GREYBAR), balconies(back(W), GREYBAR, { every: 14 })], cells([3737.5, -2861.5, 3754.5, -2809, 6])), 0, 0, FELT, 5],
  [3724.9, -2800.1, twoTone([balconies(S, GREYBAR), balconies(back(S), GREYBAR, { every: 14 })], cells([3713.5, -2796, 3737.5, -2804, 6])), 0, 0, FELT, 5],
  // The soldiers' home between them
  [3628.3, -2886.7, { style: LAMELLA, walls: ['#e6dcc4'], brick: 0, roof: 'hipped', wings: 1, tiles: 1, felt: ORANGE, pitch: 0.55, eaves: 0.5, plain: 1, soffit: '#e9e2d2' }],
  // The shop by the roundabout
  [3376.1, -2707.8, { style: MODERN, walls: ['#b9b7af'], brick: 0, roof: 'flat', felt: '#59626a', cap: '#d9d6cc', noPlant: 1 }, 45, 1],

  // Kvibergs Terrasser: the long one in the north with a top floor of wood behind its terraces, those along the tram and the street, five by themselves
  [3609.4, -3114.2, terrace([dark(T_S, { every: 14, w: 7 }), wood(T_S, { every: 35, w: 5, field: undefined })], { ...top([3574.4, -3122.6, 3644.8, -3120.3, 3644.5, -3109.9, 3574, -3112.2], 15.2, OAK), solar: { at: [[3576.5, -3117, 3642.5, -3114.9, 6, 2.9]] } }), 123, 1, FELT, 4],
  [3571.6, -3064.1, terrace([dark(T_W), wood(T_E)], cells([3571, -3090, 3574.5, -3040, 6])), 0, 0, FELT, 5],
  [3580.1, -2979.9, terrace([dark(T_W), wood(T_E)]), 0, 0, FELT, 5],
  [3661.2, -3083.7, terrace([wood([-0.95, -0.3]), dark([0.95, 0.3])], cells([3656.5, -3098, 3667, -3066, 5])), 0, 0, FELT, 5],
  [3679, -3034.2, terrace([wood([-0.95, -0.31]), dark([0.95, 0.31])]), 0, 0, FELT, 5],
  ...[[3638.9, -3036.2], [3608.3, -3023.2]].map(([x, z]) => [x, z, terrace([dark([0.39, -0.92], { u: 0.5, every: undefined, w: 9 }), wood([-0.92, -0.39], { u: 0.5, every: undefined })]), 0, 0, FELT, 5]),
  ...[[3657.1, -3004.9], [3634.1, -2990.1], [3610.8, -2974.4]].map(([x, z]) => [x, z, terrace([dark([-0.99, -0.1], { u: 0.45, every: undefined, w: 9 }), wood([0.99, 0.1], { u: 0.8, every: undefined })]), 0, 0, FELT, 5]),
  // ... the nursery school, and sheds under stonecrop
  [3571.8, -3160.1, { style: MODERN, walls: ['#c9c2b2'], brick: 0, roof: 'flat', felt: '#5b656e', cap: '#e2e0d8', ...cells([3565.3, -3178, 3580, -3177.3, 8], [3564.7, -3160, 3578.7, -3160, 8], [3563.8, -3146, 3569.5, -3145.7, 8]) }],
  [3691.7, -3042.5, { style: INDUSTRY, walls: ['#6d6257'], roof: 'flat', felt: '#665c3f', cap: '#8f979c', noPlant: 1 }], [3592.1, -3138.2, flat('#6d6257', '#4f585e')],
  [3727.2, -3073.6, { style: LAMELLA, walls: ['#d9cdb2'], brick: 0, roof: 'flat', felt: '#8a7466', plain: 1, noPlant: 1 }],

  // West of the barracks: three barracks of 1945, the northern one with red dormers, the hospital of 1921, and a taller one between them
  ...all(barrack('#bd6a44', '#3b4044'), [[3730.2, -3191.8], [3727.4, -3238.7]]), [3724.6, -3285.3, barrack('#bd6a4c', '#a5543f')],
  [3672.5, -3212.4, brick('#b9603f', { roof: 'hipped', pitch: 0.75, dormers: 1, walls: ['#8a4335'] })],
  [3695.6, -3257.4, brick('#b9583a', { span: 20, pitch: 0.42, walls: ['#9a5440'], solar: { parts: [[0.98, 0.2, 0.08, 0.86, 0.12, 0.45], [-0.98, -0.2, 0.05, 0.3, 0.2, 0.8], [-0.98, -0.2, 0.55, 0.85, 0.2, 0.8]] } }), 0, 0, 0, 4],
  [3694, -3293, brick('#b9705c', { roof: 'hipped', pitch: 0.4 })], [3728.5, -3304.6, { style: WOOD, walls: ['#8f3f33'], roof: 'flat', felt: '#7b6a5e', noPlant: 1 }],

  // The estate of the forties, south of its street
  [3240.2, -2767, cross(BROWN)], [3225.9, -2732.4, cross(BROWN)], [3225.1, -2828.5, cross('#8d6a5a', { walls: ['#e6e1d3'] })], [3234.7, -2839.4, { style: LAMELLA, walls: ['#e6e1d3'], brick: 0, roof: 'flat', felt: '#b56a62', plain: 1, noPlant: 1 }],
  ...all(cross(ORANGE), [[3271.1, -2824.3], [3264.7, -2802.9]]), [3372.3, -2835.3, forties('#86776a', { wings: 1, pitch: 0.3 })],
  // ... north of it: pink, orange, pink
  [3210.9, -2887.8, forties(PINK)], [3242.9, -2878.7, forties(ORANGE)], [3274.8, -2869.8, forties(PINK)],
  // ... the block at Konstapelsgatan, with its shops
  [3254, -2982.2, forties(PINK)], [3299.4, -2963.1, forties(ORANGE, { roof: 'hipped', wings: 1, walls: ['#e2d9bd'] })], [3311.3, -2936, cross(BROWN)], ...all(cross(BROWN), [[3301.4, -2911.9], [3269.7, -2917], [3236.8, -2920.1]]),
  ...all({ style: MODERN, walls: ['#cfc6b0'], brick: 0, roof: 'flat', felt: '#5a646b', cap: '#dcd6c6', noPlant: 1 }, [[3251.5, -2908.5], [3283.4, -2902.9]]).map((h) => [...h, 41, 1]),
  ...all(cross(BROWN), [[3375.4, -2971.9], [3363.1, -2936], [3359.1, -2897.4]]), [3400.4, -2944.9, cross('#ad7355')], [3461.3, -2930.2, cross(PINK)],
  [3438.7, -2971.4, forties(PINK, { walls: ['#e9e5d8'], boxes: { col: '#b0625c', sill: 0.5, at: [0.86, 0.96], wide: 2 } })],
  [3492.6, -2918.7, cross(ORANGE, { roof: 'hipped', solar: { parts: [[0.97, -0.23, 0.04, 0.3, 0.15, 0.7], [0.97, -0.23, 0.36, 0.64, 0.15, 0.7], [0.97, -0.23, 0.7, 0.95, 0.15, 0.7]] } })],
  [3489.9, -2992.8, forties(ORANGE, { roof: 'hipped', walls: ['#e9e5d8'], solar: { parts: [[-0.24, -0.97, 0.12, 0.62, 0.15, 0.75], [-0.24, -0.97, 0.7, 0.88, 0.15, 0.75]] } }), 104, 1], // by the length of its shadow beside the next one's
  ...all(forties(ORANGE, { roof: 'hipped', wings: 1 }), [[3429.2, -2886.8], [3405.9, -2857.8]]),

  // Fanjunkaregatan: pairs of homes; two that nobody measured are as high as their neighbours
  ...all(pair, [[3470.4, -3165.7], [3506.4, -3155.8], [3453.6, -3115.4], [3437.6, -3068.6], [3421.5, -3025.7]]), ...all(pair, [[3497.6, -3103.9], [3490.1, -3054.2]]).map((h) => [...h, 66, 1]),
  [3520.7, -3187.8, { style: WOOD, walls: ['#d8d2c2'], roof: 'gabled', tiles: 1, felt: '#3f474e', pitch: 0.3, eaves: 0.3 }],
  // The home for the old in the bend north of the street, and the flats in front of it
  [3480.9, -3317.1, { style: LAMELLA, walls: ['#e8e5db'], brick: 0, roof: 'hipped', wings: 1, tiles: 1, felt: '#8f5a46', pitch: 0.45, eaves: 0.5, plain: 1, stack: 0, fresh: 1 }],
  [3484.3, -3263.9, block('#d9d4c6', [balconies([0, -1], GREYBAR)], { roof: 'gabled', felt: undefined, sheet: '#41484e', tiles: 1, pitch: 0.14, eaves: 0.2, span: 20 }), 0, 0, '#41484e', 3],
  [3614.7, -3317.1, block(PALE, [balconies([0.94, -0.34], GREYBAR)], { cap: '#4c5358' }), 0, 0, '#4f5a63', 5],

  // The yard of the cemetery: one long house with cross wings, three sheds
  [3246.8, -3178.5, barn('#83705a', { wings: 1 })], [3301.7, -3209.4, barn('#9a6a4e')], [3297.4, -3176.1, barn('#b8714f')], [3298.4, -3152.1, barn('#a86c50')],

  // Works by Säveån
  [3292.4, -2662.2, { style: LAMELLA, walls: ['#d9c8a6'], brick: 0, roof: 'gabled', tiles: 1, felt: '#a9644a', pitch: 0.4, eaves: 0.4, plain: 1, stack: 0 }, 0, 0, 0, 4],
  [3201.2, -2566, flat('#c9ccc8', '#e2e4de', { cap: '#e9e9e4' })], [3245.2, -2535.2, flat('#a9aca6', '#8d9296')],
  [3346.6, -2552.1, flat('#8f5c4a', '#4d565e', { brick: 1 })], [3312, -2610.1, flat('#a87a5e', '#5b656d', { brick: 1 })], [3328.8, -2585.7, ridged('#8d9a94', '#7b827f')], [3420.1, -2575.4, flat('#9aa0a2', '#626b72')],
  [3394.7, -2642.1, flat('#9c5f4c', '#4f5960', { brick: 1 })], [3372.6, -2626.2, ridged('#8a9094', '#7d858a', { pitch: 0.08 })], [3350.7, -2620.8, flat('#7c5a45', '#7a4f3a')], [3331.4, -2617.8, flat('#8d9296', '#7f8588')],
  [3348.9, -2671.4, flat('#cfd2cc', '#cfd6cb')], [3345.8, -2658.7, flat('#a58f78', '#c0a88c')], [3302.4, -2645.4, flat('#b3aa98', '#69776c')], [3433.5, -2612.6, ridged('#b46a58', '#b8695a', { pitch: 0.1 })],
  // The house in the wood
  [3599.8, -2630, { style: WOOD, walls: ['#d9c79a'], roof: 'gabled', tiles: 1, felt: '#7f8588', pitch: 0.4, eaves: 0.5 }], [3714.8, -2608.1, flat('#6d6257', '#41484c')],
]);

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
