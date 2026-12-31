// The yard of a crane firm by Minelundsvägen, and a yard with four rows of blue containers west of the creek, as they stand on the city's aerial photo of 2025 (CC0, T36).
// Places, lengths and colours are the photo's, to about half a metre; heights were told from the shadows. Drawn by features/crane-yard.js. No names, no marks. See docs/reference/crane-yard.md.
// A row is [x, z, way, length, width, height, ...]: its middle in m, and the way it lies in degrees from east to north.

/** Nothing is invented in these yards: features/terrain-yards.js, traffic/parked.js. [x, z] in m, laid flat. */
export const WORKS = [
  [[-825, -2477], [-790, -2483], [-749, -2489], [-743, -2486], [-724, -2456], [-694, -2428], [-702, -2412], [-724, -2417], [-756, -2407], [-781, -2396], [-790, -2388], [-800, -2396], [-833, -2399], [-834, -2412]],
  [[-980, -2341], [-959, -2341], [-926, -2347], [-905, -2345], [-908, -2309], [-925, -2309], [-925, -2297], [-982, -2303]],
].map((r) => r.flat());

/** What lies underfoot, as BESIDE of features/pitches.js: worn grey asphalt; and the pale stone with a strip of sand between the containers. */
export const GROUND = [
  ['craneyard', [[-823.6, -2477.6], [-808, -2481], [-790, -2484], [-764, -2487.6], [-749, -2489.4], [-745.6, -2488], [-736, -2470], [-725.6, -2455.4], [-712, -2442], [-694, -2426], [-690, -2416], [-701, -2411], [-722, -2418], [-753.6, -2408], [-778.6, -2399], [-781.4, -2396], [-778.6, -2389.4], [-788, -2386], [-790, -2380], [-797, -2380], [-801, -2394], [-833, -2399], [-830.6, -2412], [-832.6, -2413]]],
  ['containeryard', [[-979, -2341.6], [-963, -2342], [-959, -2346], [-926, -2347.6], [-905, -2345], [-908.6, -2309], [-925.4, -2308.6], [-926, -2297.4], [-958, -2300], [-982, -2302.6]]],
  ['containersand', [[-976, -2313.4], [-950, -2311.6], [-936, -2310.4], [-927, -2309.4], [-927, -2307.4], [-948, -2308.8], [-976, -2311]], null, 0.36],
];

/** Sections of masts and jibs: tubes of steel with a zigzag between them. [..., colour, how many side by side]. */
const LIME = '#8fb84a', PALE = '#a9bb8c', GREEN = '#7fa84a', GREY = '#9a9f9b';
export const LATTICE = [
  [-822.6, -2463.8, 88, 6.8, 4.2, 2, GREEN, 3], [-818.4, -2461, 78, 9, 1.1, 1.8, LIME, 1], [-814.6, -2460.8, 88, 7.8, 1.7, 1.3, PALE, 1],
  [-813, -2454.3, -7, 7.6, 3.4, 2.2, GREEN, 3], [-807.2, -2449.7, -7, 8, 4, 2.2, GREEN, 3], [-813.2, -2449.8, 80, 2.8, 1.4, 1.6, LIME, 1],
  [-824.8, -2446.8, 80, 13.6, 2, 2.4, GREEN, 1], [-822.9, -2448.8, 80, 8.6, 0.8, 1.2, LIME, 1], [-820.9, -2446.6, 79, 13.6, 1.8, 2.4, LIME, 1],
  [-816.6, -2443.9, 84, 6.4, 2.4, 2.2, GREEN, 1], [-814, -2442.2, 84, 7.2, 2.2, 2.2, LIME, 1], [-809.3, -2441.8, 84, 7.8, 5, 2.2, GREEN, 3], [-804.6, -2441.4, 84, 7.4, 1.3, 1.6, PALE, 1],
  [-813.9, -2479.3, 8, 9.8, 1, 1.4, PALE, 1], [-817.8, -2475, 4, 11.4, 0.9, 1.5, LIME, 1], [-818.1, -2470.8, 3, 10.6, 1.2, 1.5, LIME, 1], [-818.2, -2467.8, -4, 11, 1, 1.6, LIME, 1],
  [-810, -2470.6, 90, 10.4, 0.9, 1.8, LIME, 1], [-807.6, -2470.4, 90, 10.6, 0.9, 1.8, LIME, 1], [-788.8, -2471.7, 88, 11.6, 1, 1.4, GREEN, 1],
  [-804.6, -2409.6, -8, 7.6, 1.2, 1.4, PALE, 1], [-743.4, -2480.2, -62, 14.2, 1, 1.5, PALE, 1],
  [-700.8, -2425.2, -50, 9.8, 2.4, 1.6, GREY, 1], [-709.6, -2424.8, 48, 4.6, 1.8, 1.2, GREY, 1],
];
/** Jibs of tower cranes laid on wheels in the north of the yard. */
export const JIBS = [[-777.6, -2475.6, 87, 11.4, 2, 2.6, LIME], [-773.5, -2475.2, 87, 15.6, 2.2, 2.8, GREEN], [-769.5, -2475.2, 87, 15.6, 2.2, 2.8, GREEN]];

/** Trailers without a lorry: [..., colour of the frame, what lies on it: [m ahead of the middle, length, height, colour, lugs?] ...]. */
const FRAME = '#4d545a', BLUE = '#2f6796', WEIGHT = '#b4bd4c', SAND = '#a79a7c', BOARD = '#8d8068';
export const TRAILERS = [
  [-822.8, -2432.8, -8, 12.2, 2.3, 1.1, FRAME, [-1, 4, 1.1, WEIGHT, 1], [3.9, 4, 1.1, WEIGHT, 1]],
  [-823, -2429.2, -9, 12.8, 1.9, 1.1, BLUE],
  [-825.4, -2426.4, -8, 8.4, 2.2, 0.9, WEIGHT, [0, 8, 0.12, BOARD]], [-818.6, -2425.3, -8, 4.2, 2.2, 0.9, WEIGHT, [0, 4, 0.12, BOARD]],
  [-828, -2423.4, -7, 6.4, 2.2, 1, BLUE, [0.2, 1, 0.8, WEIGHT], [2.6, 0.9, 0.8, WEIGHT]],
  [-810, -2419.8, -8, 12.6, 2.3, 1.1, FRAME, [-1.8, 3.7, 1.1, WEIGHT, 1], [3.5, 3.8, 1, SAND]],
  [-809.6, -2416.5, -8, 12, 2.3, 1.1, FRAME, [2.2, 3.7, 1, WEIGHT, 1], [-4.8, 2.6, 0.8, '#3a3d40'], [-1.6, 2.7, 0.8, '#3a3f38']],
  [-810.4, -2430.8, -7, 9, 2.3, 1, FRAME, [-3.5, 1.7, 0.9, SAND], [-0.9, 2.8, 0.3, BOARD], [2.4, 3.7, 1.1, WEIGHT, 1]],
  [-800.8, -2479.6, 6, 13.6, 2, 1.1, BLUE, [-5.4, 2.4, 1, WEIGHT], [0, 4, 0.5, LIME], [4.8, 3.2, 1, LIME]],
  [-812.6, -2409.4, -5, 6.2, 1, 0.8, WEIGHT],
  [-768.9, -2448.3, 33, 8.2, 2.3, 1, FRAME, [0, 8, 0.4, BOARD]], [-767.4, -2445, 33, 8.4, 2.4, 1, WEIGHT, [0, 8, 0.4, BOARD]], [-765.4, -2442, 38, 13, 1.7, 1, BLUE],
  [-782.4, -2433.2, 33, 4.2, 2.4, 1, FRAME, [0, 4, 0.4, BOARD]], [-777.2, -2436.6, 34, 7.8, 2.4, 1, WEIGHT, [-1.2, 5.2, 0.4, BOARD], [2.7, 2, 0.9, WEIGHT, 1]], [-776.3, -2433, 37, 13.2, 1.8, 1, BLUE],
  [-714.5, -2428.1, 30, 4, 2.6, 0.9, WEIGHT, [0, 3.8, 0.9, SAND]], [-709.9, -2429.9, 30, 4.8, 2.1, 0.9, WEIGHT, [0, 4.6, 0.4, WEIGHT]],
  // before the containers: a lorry's two flat trailers
  [-967, -2330.3, -2, 6.6, 2.4, 1, FRAME, [0, 6.4, 0.5, '#b48f7f']], [-957.4, -2329.6, -2, 7.4, 2.4, 1, FRAME, [0, 7.2, 0.6, '#b48f7f']],
];
/** Closed boxes: containers of the firm's own green, sheds, and the row of dark ones two high in the south. [..., colour]. */
export const BOXES = [
  [-803.4, -2429.2, -6, 3, 2.6, 3, '#9cc49a'], [-805.3, -2453.4, -4, 4.9, 2.4, 2, WEIGHT], [-821.3, -2422, -7, 6.06, 2.44, 2.6, '#a4583f'], [-824.3, -2409.2, 87, 4.6, 2.3, 2.5, '#c9c5ad'],
  [-752.6, -2476.9, 90, 6.06, 2.6, 2.8, '#9cc04e'], [-755.2, -2476.6, 90, 6.4, 1.3, 0.9, '#74797c'], [-720.6, -2446.5, -43, 5.6, 2.5, 2.7, '#9cc04e'], [-715.7, -2439.9, 28, 5.4, 2.4, 2.6, '#6d7478'],
  [-824.2, -2458.4, 0, 2.6, 2, 2.2, '#a08d80'], [-822.6, -2455.8, 90, 2.2, 1, 1.8, '#b9b9b2'], [-801.7, -2445.4, 86, 4, 1.8, 1.7, WEIGHT], [-762.2, -2435, 35, 6.8, 2.5, 2.8, '#cfd0ca'],
  [-741.2, -2461.4, 10, 2.1, 2, 1.7, '#90b04c'], [-738.5, -2463.4, 40, 1.7, 1.6, 1.6, '#86a24a'], [-736.7, -2455.9, 30, 2.2, 1.5, 1.4, '#a34a43'], [-737.1, -2451.6, -40, 3.2, 0.9, 1, WEIGHT],
  [-732.4, -2450.6, 42, 4.6, 1.8, 1.2, '#4e5a35'], [-730.6, -2458.4, -43, 4.2, 2, 1.5, '#8a6440'], [-727.4, -2455.4, -43, 2.8, 2, 1.2, '#7b6552'], [-740.6, -2468.6, 25, 4.8, 1.8, 1, BOARD], [-782.8, -2393.8, 110, 5, 2.2, 2.6, '#7b8389'],
  [-977.8, -2309.8, 88, 3.2, 2.8, 2.4, '#59636b'], // the hut by the gate
];
export const ROW = [-817.7, -2413.9, -9, 30.6, 2.5, 5.2]; // the dark row: ribbed containers side to side, two high
/** Rust-brown beams and low frames. */
export const IRON = [[-813.4, -2411.4, -9, 9, 0.7, 0.8], [-752.6, -2484.4, -14, 6.4, 2.6, 0.9], [-786.2, -2391.8, 105, 5.4, 2.6, 1]];
export const TANK = [-735.4, -2464.4, 1.3, 1.6, '#2f7ea6']; // x, z, half its width, height, colour

/** Cranes on wheels: where the cab's end and the rear end stand, the colour, and the boom from its foot to its tip as [m from the rear, height] and [x, height, z]. */
export const CRANES = [
  { from: [-795.6, -2460.4], to: [-806.4, -2461], colour: '#c99a1c', foot: [6, 3.2], tip: [-797, 31, -2461.8] }, // it stands on its legs, the boom up: its shadow is 30 m long
  { from: [-724.4, -2426.7], to: [-711, -2434.4], colour: '#9cc03c', foot: [3.4, 3.2], tip: [-724.2, 2.9, -2426.8] },
];
/** Small machines for lifting: [x, z, way, length, width, height of the folded arm, colour of the frame, of the arm]. */
export const LIFTS = [[-760.9, -2476, 88, 6.6, 2.4, 3.6, '#2d5f8c', LIME], [-761.3, -2469.2, 5, 5.8, 2.3, 2.4, '#3a7a9c', LIME], [-741.8, -2473, -50, 5, 2.4, 2.6, '#394750', LIME], [-807, -2405.6, -58, 5, 1.7, 2.2, '#35597a', '#4a6f90'], [-750.8, -2413.6, 100, 4.8, 2.3, 3.2, '#5c6a34', LIME]];

/** Short lorries with a box: rear end, front end, height, the box, the cab. */
export const LORRIES = [[[-774.8, -2451.6], [-781.8, -2447.2], 3.6, '#d9dad5', '#9cc04e'], [[-766, -2432.4], [-770, -2429.4], 2.6, '#d9dad5', '#9cc04e'], [[-970.8, -2330.2], [-974.6, -2330], 2.2, '#5a3b46', '#b3202c']];

const [CX, CZ] = [Math.cos(4.4 * Math.PI / 180), Math.sin(4.4 * Math.PI / 180)];
/** Rows of containers side by side: `n` of them from the first one's middle to the east, 2.44 m each. */
const row = (n, x, z) => Array.from({ length: n }, (_, i) => [+(x + i * 2.46 * CX).toFixed(2), +(z + i * 2.46 * CZ).toFixed(2)]);
/** As GOODS in brunnsbo-works.js. */
export const GOODS = [
  ['container', -0.077, ['blue', 'blue', 'works', 'blue', 'sky'], 1, [1, 1.1, 1], ...row(13, -957.3, -2335.2)],
  ['container', -0.077, ['sky', 'teal', 'sky', 'blue', 'sky', 'works'], 1, [1, 1.1, 1], ...row(13, -968.8, -2322.7), ...row(13, -971.6, -2316.5)],
  ['container', -0.077, ['sky', 'blue', 'teal', 'sky', 'sky'], 1, [1, 1.1, 1], ...row(19, -974, -2304.2)],
  ['skip', -0.05, ['works'], 1, [1.25, 1.3, 1.5], [-972, -2323.2]],
  ['skip', 0.31, ['rust', 'slate', 'red'], 1, [1.15, 1.3, 1.25], [-789.7, -2399.7], [-787.1, -2401.4], [-784.4, -2401.2]],
];
/** As INNER_VANS of traffic/inner-depots.js. */
export const VANS = [[[-0.27, -0.96], [[-772.4, -2407.7]]], [[-0.3, -0.95], [[-729.6, -2416]]]];
