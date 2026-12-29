// The small row houses of the 1940s in Tolered (Kringelgatan) and Bräcke (Londongatan, Kronotorpsgatan, Skagengatan), and double houses on Köpingsgatan: homes about 6 m wide with two
// floors, a chimney each and white gables. Every home has tiles of its own colour. Sources, and what is only assumed: docs/reference/small-rows.md.
import { LAMELLA, PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

const WALL = '#dedcd2', FRAME = '#e6e5df', DOOR = '#6d4a35';
// Tiles in the aerial photo of 2023: salmon, dull salmon, orange, red-brown, red, brown, grey-tan, dark; grey and grey-brown on Köpingsgatan. In small letters: the low part at the end of a row.
const TILES = { S: '#c98e70', T: '#b98a70', O: '#d1865a', R: '#b07c64', C: '#b0644f', B: '#8d6c5d', G: '#a08f7d', D: '#50585a', M: '#6b6e6e', N: '#7d7470' };
const THIRD = [{ win: 2, u: 7, w: 1.5, y: [0.95, 2.2] }, { win: 2, u: 7, w: 1.5, y: [3.55, 4.8] }]; // one more window on each floor of a wide home
/** `wing`: a low part stands before the ground floor on the side of the garden. */
const home = (unit, [ridge, garden, street], wing) => ({ style: LAMELLA, seed: 6, walls: [WALL], blind: 1, gable: WALL, roof: 'gabled', pitch: 0.55, tiles: 2, plain: 1, ridge, hearth: 1,
  terrace: { unit, white: FRAME, fronts: [
    { to: garden, parts: [{ win: 3, u: 0.6, w: 2.3, y: [0.85, 2.2] }, { door: DOOR, u: 4, w: 0.95 }, { win: 2, u: 0.8, w: 1.5, y: [3.55, 4.8] }, { win: 2, u: 3.7, w: 1.5, y: [3.55, 4.8] }, ...(unit > 9 ? THIRD : [])].filter((p) => !wing || p.y?.[0] > 3) },
    { to: street, parts: [{ door: DOOR, u: 0.8, w: 0.95, over: 1 }, { win: 2, u: 3.3, w: 1.5, y: [0.95, 2.2] }, { win: 1, u: 0.9, w: 0.8, y: [3.7, 4.8] }, { win: 2, u: 3.3, w: 1.5, y: [3.55, 4.8] }, ...(unit > 9 ? THIRD : [])] },
  ] } });
const LOW = { style: PLAIN, walls: [WALL], roof: 'flat', cap: WALL, board: 0.25 };
const WAYS = { // the ridge, the gardens, the street: [east, north]
  Tolered: [[0.7, -0.72], [-0.72, -0.7], [0.72, 0.7]],
  West: [[0.11, -0.99], [-0.99, -0.11], [0.99, 0.11]],
  South: [[0.86, -0.51], [-0.51, -0.86], [0.51, 0.86]],
  ...Object.fromEntries([[-17, 'A'], [-6, 'B'], [8, 'C'], [17, 'D'], [24, 'E']].map(([turn, k]) => { // Köpingsgatan bends: degrees north of east
    const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180);
    return [`Koping${k}`, [[c, s], [s, -c], [-s, c]]];
  })),
};

export const LOOKS = { ...Object.fromEntries(Object.entries(WAYS).map(([k, w]) => [`row${k}`, home(6.1, w)])), wideSouth: home(9.7, WAYS.South), wingTolered: home(6.1, WAYS.Tolered, 1), wingWest: home(6.1, WAYS.West, 1), rowLow: LOW };

// Middle of each home (x east, z south, metres) and its tiles, a row on each line.
const HOMES = {
  Tolered: [
    [-2863, -2510, 'S'], [-2859, -2505, 'T'], [-2855, -2501, 'S'], [-2851, -2496, 'S'], [-2847, -2492, 'S'], [-2844, -2488, 's'],
    [-2837, -2531, 'S'], [-2833, -2527, 'S'], [-2829, -2523, 'S'], [-2825, -2519, 'S'], [-2820, -2514, 'C'], [-2817, -2511, 's'],
    [-2972, -2532, 'S'], [-2968, -2527, 'S'], [-2963, -2522, 'S'], [-2959, -2518, 'T'],
    [-2949, -2503, 'S'], [-2945, -2499, 'S'], [-2940, -2494, 'S'], [-2936, -2490, 'B'], [-2931, -2486, 'b'], [-2940, -2486, 's'],
    [-2976, -2487, 'S'], [-2972, -2482, 'T'], [-2968, -2478, 'S'], [-2963, -2473, 'D'],
    [-2957, -2449, 'D'], [-2953, -2445, 'D'], [-2949, -2440, 'D'], [-2944, -2436, 'D'],
    [-2931, -2465, 'S'], [-2927, -2460, 'S'], [-2922, -2456, 'D'], [-2918, -2451, 'D'],
    [-2948, -2413, 'D'], [-2943, -2408, 'D'], [-2939, -2404, 'D'], [-2934, -2399, 'S'],
    [-2921, -2429, 'S'], [-2917, -2424, 'S'], [-2912, -2420, 'S'], [-2908, -2415, 'S'],
    [-2984, -2433, 'S'], [-2980, -2428, 'S'], [-2976, -2424, 'S'], [-2971, -2419, 'S'],
    [-3003, -2470, 'S'], [-2999, -2466, 'S'], [-2994, -2461, 'S'], [-2990, -2457, 'C'],
    [-3000, -2514, 'T'], [-2996, -2510, 'S'], [-2991, -2506, 'S'], [-2987, -2501, 'S'],
    [-2895, -2535, 'S'], [-2890, -2530, 'T'], [-2886, -2525, 'S'], [-2882, -2521, 'T'], [-2877, -2516, 'S'],
  ],
  West: [
    [-3819, 435, 'd'], [-3818, 439, 'D'], [-3817, 446, 'D'], [-3816, 452, 'D'], [-3815, 459, 'D'],
    [-3842, 508, 'd'], [-3842, 513, 'S'], [-3841, 519, 'T'], [-3841, 526, 'O'], [-3840, 532, 'O'], [-3839, 536, 'c'],
    [-3849, 446, 'O'], [-3848, 453, 'O'], [-3848, 459, 'G'], [-3847, 465, 'G'],
    [-3845, 476, 'd'], [-3845, 480, 'D'], [-3845, 486, 'D'], [-3844, 493, 'G'], [-3843, 499, 'G'],
    [-3810, 510, 'G'], [-3809, 517, 'C'], [-3808, 523, 'O'], [-3807, 529, 'O'],
    [-3814, 477, 'S'], [-3813, 483, 'O'], [-3813, 489, 'O'], [-3812, 495, 'O'], [-3811, 501, 'o'], [-3821, 478, 'c'],
  ],
  South: [
    [-3789, 475, 'O'], [-3784, 478, 'G'], [-3779, 482, 'O'], [-3774, 485, 'S'], [-3767, 489, 'T'],
    [-3785, 519, 'O'], [-3780, 522, 'O'], [-3774, 525, 'O'], [-3769, 528, 'G'], [-3763, 531, 'S'],
    [-3778, 560, 'R'], [-3773, 563, 'O'], [-3767, 567, 'C'], [-3762, 570, 'R'],
    [-3760, 493, 'd'], [-3756, 495, 'G'], [-3751, 499, 'O'], [-3746, 502, 'S'], [-3740, 505, 'S'],
    [-3773, 602, 'R'], [-3768, 605, 'R'], [-3763, 608, 'T'], [-3758, 611, 'S'], [-3753, 614, 'S'], [-3749, 618, 'S'],
    [-3772, 643, 'g'], [-3768, 645, 'S'], [-3763, 648, 'S'], [-3758, 651, 'S'], [-3753, 654, 'S'], [-3747, 657, 'S'], [-3744, 661, 'g'],
    [-3762, 687, 'G'], [-3756, 690, 'O'], [-3751, 693, 'O'], [-3746, 696, 'C'], [-3741, 699, 'C'],
    [-3774, 444, ''], [-3784, 437, ''], [-3779, 440, ''], [-3790, 434, ''], [-3795, 431, ''],
    [-3760, 451, ''], [-3756, 455, ''], [-3751, 458, ''], [-3745, 460, ''], [-3739, 465, ''], [-3723, 475, ''], [-3728, 471, ''], [-3717, 477, ''], [-3712, 481, ''],
  ],
  // Köpingsgatan, two homes in each
  KopingA: [[-3257, -1183, 'M']], KopingB: [[-3239, -1180, 'M']], KopingC: [[-3220, -1180, 'M']], KopingD: [[-3202, -1185, 'M'], [-3160, -1203, 'N'], [-3144, -1208, 'M']], KopingE: [[-3177, -1196, 'O']],
  KopingLow: [[-3229, -1180, 'c'], [-3211, -1182, 'm'], [-3195, -1188, 'm']],
};
const WIDE = new Set(['-3767,489', '-3739,465']); // one home, one chimney, 9 to 10 m
const WINGED = { '-2936,-2490': 'wingTolered', '-3814,477': 'wingWest' }; // behind the low parts at (-2940,-2486) and (-3821,478)

export const settle = (buildings) => settleHouses(buildings, Object.entries(HOMES).flatMap(([k, list]) => list.map(([x, z, t]) => {
  const look = WINGED[`${x},${z}`] ?? (WIDE.has(`${x},${z}`) ? 'wideSouth' : t && t === t.toLowerCase() ? 'rowLow' : `row${k}`);
  return [x, z, look, 0, 0, TILES[t.toUpperCase()]]; // without a letter: the colour of the layer 'roofs'
})), LOOKS);
