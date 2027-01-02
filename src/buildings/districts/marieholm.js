// The works on both banks of Göta älv and along the railway north of Gamlestaden, x 2000 to 3200, z -3450 to -5150, the shops at the foot of the hill, the old homes by the switchyard, and the burial chapel in the wood (T74).
// The houses are in public/data/far-houses.json, area "marieholm" of pipeline/far_houses.py, built by src/features/eastern-estates.js. Roofs are read off the city's aerial photo of 2025 (CC0), eaves are surveyed, but for three the map only guesses.
// Every colour of a wall is a guess: no photo of them was at hand. See docs/reference/marieholm.md.
import { CHURCH, INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { modern, works } from './gamlestaden-north.js';
import { all, nameLooks, settleHouses } from './settle.js';

/** A house of one or two floors under tiles, a chimney on its ridge. */
const home = (wall, tiles, more) => ({ style: WOOD, villa: 1, walls: [wall], roof: 'gabled', felt: tiles, pitch: 0.6, ...more });
/** A hall of white cloth over a frame. */
const tent = { style: WOOD, plain: 1, blind: 1, walls: ['#e3e4e0'], roof: 'gabled', felt: '#e6e8e4', pitch: 0.4, stack: 0 };
/** A shop: bare walls, and doors of glass under canopies towards the car park in the west. */
const store = (wall, felt, more) => ({ style: INDUSTRY, blind: 1, walls: [wall], gable: wall, roof: 'flat', felt, noPlant: 1, shop: { to: [[-1, 0]], every: 34, min: 6, h: 3.1, canopy: '#a9adac', portal: '#8f9692' }, ...more });
/** The long row of shops: roofs of several heights, one with a point, two with solar cells. */
const SHOPS = store('#b9bcbb', '#5a636b', { works: [...[[2490.3, -4133.4, 2530.5, -4133, 2530.5, -4102.3, 2491.4, -4102.3], [2525.3, -4102.3, 2530.5, -4102.3, 2530.5, -4097.4, 2525.3, -4097.4], [2531.3, -4145, 2538.9, -4145, 2537.9, -4097.4, 2530.5, -4097.4]].map((at) => ({ at, skin: 'paleBlue', walls: 0.7 })),
  ...[[-4098.5, -4087.5], [-4085.8, -4080], [-4078, -4072.5]].map(([a, b]) => ({ at: [2507.9, a, 2509.1, a, 2509.1, b, 2507.9, b], skin: 'glass', walls: 0.4 })), // roof lights
  { at: [2487, -3992, 2514, -3986, 2509, -3962.7, 2483, -3970], skin: 'zinc', walls: 0.1, rise: 4, hip: 0.5 },
  { at: [2540.6, -3974, 2552.8, -3971, 2555.6, -3962, 2541, -3946], skin: 'light', walls: 0.1 }, { at: [2514.7, -3953, 2520.6, -3952, 2508, -3904.6, 2502, -3906], skin: 'panel', walls: 0.4 }, { at: [2524, -3949, 2529.4, -3949, 2520.6, -3903, 2515, -3904], skin: 'panel', walls: 0.4 }] });

// Middle of each house (x east, z south, metres) and its look; then height in decimetres where the map only guesses it, 1 to use it whatever was measured.
export const { LOOKS, named: HOUSES } = nameLooks('marieholm', [
  [2135.7, -3646.8, works('#a7adb0', '#7d8994', { works: [{ at: [2109, -3720, 2194, -3691.5, 2168, -3616.6, 2084, -3645.5], skin: ['slate', 'zinc'], walls: 0.1, rise: 2.2, rows: 7 }, { at: [2093.5, -3641.5, 2158, -3619.5, 2141.6, -3574, 2077, -3595.6], skin: ['tarred', 'dark'], walls: 0.1, rise: 1.8, rows: 3 }] })],
  [3085.6, -3706.7, { style: CHURCH, plain: 1, walls: ['#cfc6b0'], roof: 'flat', felt: '#7f716e', cap: '#7fae9c', noPlant: 1, stack: 0, works: [{ at: [3071.2, -3708.6, 3082.2, -3691.8, 3092, -3698.2, 3081, -3715], skin: 'verdigris', walls: 0.12 }, { at: [3074.2, -3708, 3082.6, -3695.2, 3087.6, -3698.4, 3079.2, -3711.2], skin: 'verdigris', walls: 0.3, rise: 3, hip: [0.15, 0] }] }],
  [3067.6, -3726.2, { style: CHURCH, plain: 1, walls: ['#cfc6b0'], roof: 'flat', felt: '#7f716e', cap: '#7fae9c', noPlant: 1, stack: 0 }, 52, 1],
  [2382.2, -3780.4, home('#c8b48c', '#a8644c')],
  [2007.8, -3482.1, works('#b4b5af', '#9a9d9a')], [2003.9, -3468.1, works('#b4b5af', '#8b8e8c')], [2061.7, -3566.6, works('#9aa3a6', '#7a868e')], [2064.9, -3558.8, works('#9aa3a6', '#808a90')], // by the quays
  [2178.2, -3788.8, works('#c4c7c5', '#7c868c', { works: [{ at: [2180.4, -3802.3, 2172.6, -3777.6, 2213.9, -3763.9, 2221.8, -3788.3], skin: 'link', walls: 0.7, rise: 2.5, arch: 'white' }] })],
  [2422.8, -3805.6, works('#b4b7b4', '#4b545b', { works: [{ at: [2410, -3818.6, 2442, -3807, 2438, -3798, 2405.6, -3808.8], skin: 'light', walls: 0.15 }] })],
  [2197.1, -3849.3, works('#8d979e', '#59646e', { works: [{ at: [2165.4, -3890.4, 2243.6, -3867.4, 2227.4, -3810, 2150.6, -3832.4], skin: ['slate', 'dark'], walls: 0.1, rise: 2, rows: 3 }] })],
  [2493.3, -3865.8, store('#aebaae', '#a9b3aa')],
  [2222.8, -3926.7, works('#a9a59c', '#6f7274', { works: [{ at: [2204.4, -3971, 2262, -3955.6, 2243.4, -3883, 2185.6, -3900.4], skin: ['ash', 'dark'], walls: 0.1, rise: 2, rows: 4 }] })],
  [2513.8, -4024.6, SHOPS],
  [2284.9, -4146.9, works('#aeb4b6', '#5c666e', { works: [{ at: [2283, -4251.0, 2336.0, -4237.5, 2330.7, -4217.1, 2277.9, -4230.7], skin: 'slate', walls: 0.1, rise: 1.6 }, { at: [2277.9, -4230.7, 2330.7, -4217.1, 2325.4, -4196.7, 2272.7, -4210.4], skin: 'slate', walls: 0.1, rise: 1.6 }, { at: [2272.7, -4210.4, 2325.4, -4196.7, 2319.3, -4173.3, 2266.8, -4187.1], skin: 'slate', walls: 0.1, rise: 1.6 }, { at: [2266.8, -4187.1, 2319.3, -4173.3, 2314.3, -4153.9, 2261.9, -4167.8], skin: 'dark', walls: 0.1, rise: 1.6 }, { at: [2261.9, -4167.8, 2314.3, -4153.9, 2309.2, -4134.4, 2257.0, -4148.4], skin: 'dark', walls: 0.1, rise: 1.6 }, { at: [2257.0, -4148.4, 2309.2, -4134.4, 2304.7, -4116.9, 2252.6, -4131.0], skin: 'dark', walls: 0.1, rise: 1.6 }, { at: [2252.6, -4131.0, 2304.7, -4116.9, 2300.1, -4099.4, 2248.2, -4113.6], skin: 'dark', walls: 0.1, rise: 1.6 }, { at: [2248.2, -4113.6, 2300.1, -4099.4, 2295.9, -4082.9, 2244.0, -4097.2], skin: 'dark', walls: 0.1, rise: 1.6 }, { at: [2244.0, -4097.2, 2295.9, -4082.9, 2290.6, -4062.4, 2238.9, -4076.8], skin: ['ash', 'light'], walls: 0.1, rise: 1.6 }, { at: [2238.9, -4076.8, 2290.6, -4062.4, 2285.5, -4043.0, 2234, -4057.5], skin: ['ash', 'light'], walls: 0.1, rise: 1.6 }] })],
  [2511.4, -4197.3, modern('#6f7679', '#566068')],
  [2053.2, -4238.9, works('#a9acab', '#566470', { works: [{ at: [2057.5, -4279, 2069.6, -4278, 2062, -4226, 2050.6, -4228], skin: 'panel', walls: 0.3, rows: 9, fill: 0.8 }] })],
  [2308.1, -4316.8, works('#a3a9aa', '#70797f', { works: [{ at: [2289, -4352, 2314, -4350, 2312.6, -4326, 2289, -4327], skin: 'steel', walls: 1.6 }, { at: [2289, -4324, 2304, -4325, 2303, -4300, 2288, -4299], skin: 'zinc', walls: 1.2 }] })],
  [2309.3, -4435.1, works('#8b9698', '#707a7c', { works: [{ at: [2277, -4490, 2337, -4494, 2342, -4371, 2282.6, -4370], skin: ['ash', 'tarred'], walls: 0.1, rise: 1.2, rows: 4 }] })],
  [2581.4, -4439.4, home('#b5594a', '#8d6a5c')],
  [2671.3, -4455.0, home('#cbbd98', '#77736c')],
  [2601.9, -4460.4, home('#b5594a', '#8d6a5c')],
  [2572.6, -4464.7, home('#b5594a', '#a86f58', { wings: 1 })],
  [2584.9, -4467.3, home('#b5594a', '#a86f58')],
  [2609.4, -4485.4, home('#b5594a', '#8d6a5c')],
  [2587.1, -4536.8, home('#d8c896', '#c07a55')],
  [2676.8, -4539.5, home('#dcd6c6', '#7d6a5e')],
  [2070.2, -4546.2, modern('#8f6a58', '#7c8486', { brick: 1 })],
  [2594.9, -4564.5, home('#d8c896', '#c07a55')],
  [2323.6, -4581.9, modern('#c9ccc8', '#7d868c')],
  [2667.2, -4587.4, home('#cfc3a2', '#857260')],
  [2602.9, -4593.2, home('#d8c896', '#c07a55')],
  [2611.1, -4621.2, home('#d8c896', '#c07a55')],
  [2711.8, -4641.1, modern('#c8bfa8', '#6d7276')],
  [2638.2, -4676.4, modern('#d5d6cf', '#b0c0b8', { works: [{ at: [2634.9, -4688.6, 2648.9, -4684.6, 2643.3, -4663.9, 2629.7, -4667.9], skin: 'slate', walls: 0.9 }, { at: [2626, -4690.9, 2634.3, -4688.5, 2629.1, -4668, 2620.2, -4670.5], skin: 'copperPale', walls: 0.9 }] })],
  [2683.6, -4680.2, { style: WOOD, plain: 1, walls: ['#7d5b4c'], roof: 'gabled', felt: '#485868', pitch: 0.25, stack: 0 }],
  [2652.6, -4735.9, works('#7f8f98', '#7089a0', { works: [{ at: [2630.6, -4738, 2667, -4728.4, 2664, -4722.6, 2629.6, -4731], skin: 'panel', walls: 0.3, rows: 3, fill: 0.85 }] })],
  [2673.4, -4895.6, modern('#c4b592', '#66717b')],
  [2171.8, -4905.4, tent],
  [2196.2, -4912.4, tent],
  [2586.4, -4975.6, works('#8e979c', '#8b99a2', { works: [{ at: [2560, -4980, 2613, -4982, 2614, -4962, 2560, -4960], skin: 'panel', walls: 0.3, rows: 5, fill: 0.85 }] })],
  [2681.2, -4978.8, { style: LAMELLA, plain: 1, walls: ['#d5c8a4'], roof: 'hipped', tiles: 1, felt: '#a9574c', pitch: 0.7 }],
  [2766.7, -4982.2, works('#9ba1a4', '#66717b', { works: [{ at: [2757, -5008, 2777, -5008, 2777, -4955, 2757, -4954], skin: 'panel', walls: 0.3, rows: 12, fill: 0.8 }] })],
  [2139.7, -5041.9, tent],
  [2782.7, -5062.4, works('#c3c8ca', '#cfd6d6', { works: [{ at: [2746.6, -5093, 2747.4, -5034, 2818, -5034.6, 2817, -5093], skin: 'white', walls: 0.1, rise: 1.2, rows: 3 }] })],
  [2754.6, -5100.5, works('#c3c8ca', '#7f8d9b'), 67],
  [2603.8, -5130.0, works('#9aa0a2', '#5c6a71')],
  [2471.8, -5128.8, works('#c2c4bf', '#ccd4d4')],
  ...all(works('#9aa0a2', '#5c6a78'), [[2202.6, -5118.1], [2604.9, -5049.4]]),
  [3132.5, -5126.9, works('#a9aeb0', '#465463')],
  [3167.1, -5121.9, works('#cfcfc8', '#4d5c5c')],
  [3156.0, -5090.8, works('#8d979e', '#6a7178')],
  [2686.8, -5084.9, works('#a9aeb0', '#717f86')],
  [2747.8, -5126.3, works('#cfcfc8', '#948d8d')],
  [3119.3, -5080.1, works('#c2c4bf', '#3f4646')],
  [2197.0, -5053.9, works('#a9aeb0', '#63717f')],
  [2481.8, -5052.9, works('#cfcfc8', '#9ba9a9')],
  [2233.9, -5003.6, works('#a9aeb0', '#5c6a78')],
  [2474.9, -4991.9, works('#8d979e', '#46545c')],
  ...all(works('#cfcfc8', '#dce3dc'), [[2191.1, -4973.2], [2475.3, -4032.0]]),
  [2239.7, -4956.6, works('#c2c4bf', '#465463')],
  [2280.9, -4936.6, works('#8d979e', '#a2a9a9')],
  [2588.3, -4922.4, works('#cfcfc8', '#637178')],
  [2481.2, -4924.1, works('#9aa0a2', '#63717f')],
  [2262.8, -4924.2, works('#a9aeb0', '#cccccc')],
  ...all(works('#c2c4bf', '#e3e3e3'), [[2797.1, -4918.0], [2401.4, -3861.3], [2409.4, -3902.7]]),
  [2698.7, -4906.1, works('#b7ab95', '#717f86')],
  [2708.4, -4780.1, works('#cfcfc8', '#8d9ba2')],
  [2003.0, -4773.9, works('#9aa0a2', '#7f8d9b')],
  ...all(works('#9aa0a2', '#6a787f'), [[2568.3, -4768.9], [2536.9, -4682.1]]),
  [2685.3, -4753.1, works('#8d979e', '#9ba2a2')],
  [2001.1, -4746.8, works('#a9aeb0', '#637178')],
  ...all(works('#9aa0a2', '#637178'), [[2007.1, -4708.1], [2477.8, -4051.8]]),
  [2003.5, -4660.1, works('#8d979e', '#4d5c63')],
  [2241.0, -4630.9, works('#cfcfc8', '#9ba29b')],
  [2060.5, -4632.6, works('#c2c4bf', '#637178')],
  [2011.5, -4626.1, works('#9aa0a2', '#46545c')],
  [2506.7, -4615.9, works('#8d979e', '#5c6a71')],
  [2008.8, -4557.5, works('#8d979e', '#cccccc')],
  [2039.6, -4437.4, works('#c2c4bf', '#7f7f86')],
  [2080.8, -4429.2, works('#c2c4bf', '#71787f')],
  [2019.1, -4337.4, works('#c2c4bf', '#78787f')],
  [2063.2, -4327.7, works('#cfcfc8', '#787f7f')],
  ...all(works('#cfcfc8', '#7f7f86'), [[2106.4, -4318.8], [2344.8, -4384.6]]),
  [2096.6, -4225.4, works('#9aa0a2', '#7f7f7f')],
  [2395.4, -3821.9, works('#b7ab95', '#dce3e3')],
  [2452.2, -3777.3, works('#b7ab95', '#38464d')],
  [2151.5, -3774.8, works('#8d979e', '#4d545c')],
  [2144.1, -3560.1, works('#b7ab95', '#6a7878')],
  [2076.9, -3482.8, works('#8d979e', '#86949b')],
  [2010.0, -4662.9, works('#8d979e', '#636a71')],
  [2485.1, -3833.4, works('#cfcfc8', '#9b9b94')],
  [2131.5, -3724.5, works('#a9aeb0', '#949b9b')],
  [2125.6, -3761.9, works('#9aa0a2', '#d4dcd4')],
  [2822.8, -5081.1, works('#9aa0a2', '#7f8d94')],
  [2509.6, -3846.4, works('#a9aeb0', '#868d94')],
  [2512.7, -3888.9, works('#cfcfc8', '#384654')],
  [2141.1, -3717.2, works('#b7ab95', '#a2a9a9')],
  [2828.8, -5058.1, works('#c2c4bf', '#2a383f')],
  [2718.4, -5127.1, works('#a9aeb0', '#9b7171')],
]);

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
