// Frölunda Torg and the houses round it, x -3660 to -3026, z 5890 to 6420 (T57): the shopping centre of 1968 to 1970, seven slabs of twelve floors from 1962 and 1963 and the hospital's slab of seventeen, all by Hjalmar Klemming and Erik Thelaus,
// the three stepped blocks of the early 2000s on Lilla Marconigatan, bus station, parking house. Outlines and heights: the city's survey (pipeline/far/frolundatorg.json); roofs: the aerial photo of 2025.
// Walls: described and pictured in the city museum's study of Järnbrott and Frölunda Torg; which gable is painted red and which blue is a guess, and so are the small houses' walls. docs/reference/frolunda.md
import { MODERN } from '../styles.js';
import { DECKS } from '../../yards/far/frolundatorg.js';
import { PARAPET } from '../roofs.js';
import { DECK, floorsOf, pinDecks } from './backa.js';
import { lay, openRoofs, strip } from './roof-pieces.js';
import { all, flat, floors, markStores, nameLooks, settleHouses, store } from './settle.js';

const SEDUM = '#6b6340', CONCRETE = '#c3bfb3', PALE = '#d9d7cf', BRICK = '#5e4237', COPPER = '#6d5547', BROWN = '#7d6b64', ALU = '#8d969b';

/** A slab: bands of windows and drawn-in balconies up both long sides, shops at the foot, and upright bands of paint on each gable. The two in the west got one more floor under a low roof of sheet, with solar cells. */
const slab = (paint, felt, more) => flat(CONCRETE, felt, { cap: '#b9b6ab', balcony: { cols: [PALE], from: 99, to: [-1, 0] }, dress: {
  fronts: [{ min: 40, every: 12.6, parts: [{ from: 0, upto: 0.72, first: 1, bands: 1, every: 4.2, gap: 0.5, frame: ALU }, { from: 0.72, upto: 1, first: 1, loggias: '#b3afa4', n: 1 }] }],
  stacks: [1, -1].map((n) => ({ to: [0, n], min: 3, w: 0, panels: [{ from: 0.4, upto: 0.62, col: paint, win: 1.3 }] })),
}, ...more });
const RED = '#a8473c', BLUE = '#4a6b93', SHEET = '#c3cbc6';
/** Two fields of cells along a roof whose middle is (x, z), one on each side of the ridge. */
const sunny = (x, z) => [-3.6, 3.4].map((d) => ({ at: [[x + d - 2.1, z + 22], [x + d - 2.1, z - 22], [x + d + 2.1, z - 22], [x + d + 2.1, z + 22]], rows: 4, cols: 26, fill: [0.96, 0.97] }));
const raised = (paint, more) => slab(paint, undefined, { roof: 'hipped', pitch: 0.2, sheet: SHEET, cap: undefined, ...more });

// The parking house east of the centre: floors, ways in and the stretch of brick in the east from the elevations in the risk analysis of October 2024 (docs/reference/frolunda.md); the red of its brick is a guess
const DECK_BANDS = { kind: 'parked', slabs: [[-4.5, -2.25], [-0.25, 0.6], [2.6, 3.45], [5.45, 6.3], [8.3, 10.35]], hex: '#a9aca9' };
/** Where the ramp comes up through all floors, its sharp end cut off: a roof with a corner below 50 degrees gets no parapet. */
const RAMP = [[-3212.4, 6376.4], [-3191.2, 6376.4], [-3191.2, 6387.2], [-3212.4, 6377.2]];
const PARKED = { ...DECK, felt: '#8f8b86', cap: '#e6e6e2', works: [lay('white', -3210.8, 6355.6, -3206.8, 6360, 3), lay('white', -3176.6, 6312.2, -3171.6, 6321.5, 3), lay('white', -3179, 6400, -3175.4, 6405.2, 3)], art: [
  { ...DECK_BANDS, near: [-3172.75, -6357.55], ways: [[29.4, 38.3, 2.7]], brick: { hex: BRICK, from: 40.9, to: 93.3, piers: [[40.9, 42.8], [58.1, 60], [75.1, 77], [91.4, 93.3]] } },
  { ...DECK_BANDS, near: [-3219.95, -6332.5], ways: [[39, 50.5, 2.4]] },
  ...[[-3194.95, -6307.9], [-3223.25, -6357.9], [-3226.1, -6374.05], [-3210.55, -6397.95], [-3184.5, -6405.95]].map((near) => ({ ...DECK_BANDS, near })),
] };
/** The shopping centre: dark brick, shop windows below and one long band of windows above. */
const centre = (felt, more) => ({ style: MODERN, walls: [BRICK], brick: 1, plain: 1, blind: 1, gable: BRICK, sober: 1, grounded: 1, roof: 'flat', felt, cap: COPPER, board: 0.8, noPlant: 1,
  shop: { to: [[1, 0], [-1, 0], [0, 1], [0, -1]], h: 3.2, canopy: '#8a8f8f', portal: null, min: 18, row: { y: 5.6, h: 1.5, w: 4.8, step: 5 } }, ...more });
const oval = (x, z, a, b) => Array.from({ length: 20 }, (_, k) => [x + a * Math.cos((k * Math.PI) / 10), -z + b * Math.sin((k * Math.PI) / 10)]).flat();
const roofHouse = (ring, h, wall, deck) => ({ ring, h, wall, gable: wall, blind: 1, noPlant: 1, deck, cap: deck });

// What lies on the roof of the centre, off the aerial photo of 2025; how high each part stands above the next is a guess from its shadow.
const ROOFS = [
  // The north-western part behind the round front: grey sheet in slanting pieces, cells along the curve, a raised strip with a white box
  { at: [-3321.6, 6113.4, -3319.6, 6101.4, -3290.6, 6074.6, -3290.6, 6113.4], skin: 'slate', walls: 0.1, rise: 0.9, ridge: 1 },
  { at: [-3290.4, 6090, -3290.4, 6073, -3278.2, 6058.6, -3278.2, 6090], skin: 'dark', walls: 0.1, rise: 0.9, ridge: 0 },
  lay('zinc', -3290.4, 6090, -3271, 6113.4, 0.2), lay('slate', -3278, 6058.6, -3271, 6088, 1.8), lay('light', -3274.6, 6068, -3271.8, 6077, 2.9),
  { at: [-3316.6, 6098.8, -3299, 6082.6, -3297, 6084.8, -3314.6, 6101], skin: 'panel', walls: 1.6 },
  lay('dark', -3321, 6114.6, -3271.6, 6117.2, 1), lay('dark', -3258, 6089, -3244.6, 6096.5, 0.6),
  // The middle: the raised hall under its cells, sedum and rows of coolers on both sides, a second box behind a dark court
  lay('slate', -3299.8, 6127.5, -3272.2, 6180.5, 2.6), lay('panel', -3298, 6137.5, -3274.4, 6169, 2.75, { rows: 8, fill: 0.95 }),
  ...[-3294, -3285.6].map((x) => lay('tarred', x, 6129.2, x + 4.8, 6133, 3.8)),
  lay('dark', -3309, 6180.8, -3264, 6190.8), lay('zinc', -3301.6, 6191, -3273.8, 6201.4, 2.6), lay('tarred', -3292.6, 6194.6, -3283, 6197.6, 3.5),
  lay('moss', -3307.2, 6135, -3300, 6180.6, 0.3), lay('moss', -3272, 6137, -3264.4, 6179.6, 0.3),
  lay('sheet', -3315, 6146, -3308.6, 6178.4, 1.6, { rows: 9, fill: 0.72 }), lay('sheet', -3264, 6147, -3257.8, 6180, 1.6, { rows: 9, fill: 0.72 }),
  lay('panel', -3319.2, 6147, -3316.4, 6198, 0.5), lay('panel', -3319.6, 6127, -3316.4, 6139, 0.5), lay('panel', -3318, 6199, -3297, 6201.8, 0.5), lay('panel', -3289, 6202, -3258, 6204.4, 0.5),
  lay('green', -3249.4, 6172, -3247.2, 6206, 0.4),
  // The lower grey roof between the two western parts, and the strip that runs south from it
  lay('zinc', -3328.6, 6207.4, -3292.4, 6221.4, 0.15), lay('straw', -3310.4, 6207.6, -3306.2, 6220, 0.25), lay('slate', -3303.6, 6207.6, -3292.6, 6221.2, 1), lay('steel', -3291.6, 6209.4, -3285.4, 6269.4, 0.15),
  // The south-western part and the one south of it: brown along the edges, grey inside, light wells
  lay('brown', -3329.8, 6223.4, -3293.4, 6269, 1.2), lay('zinc', -3323, 6233, -3296, 6266.6, 1.3), lay('straw', -3312.6, 6245.6, -3303.6, 6251, 1.4), lay('tarred', -3312.6, 6251, -3303.6, 6262, 1.4),
  lay('sheet', -3322.4, 6243.6, -3315, 6260, 2.4, { rows: 6, fill: 0.55 }), lay('light', -3299.6, 6251, -3297.4, 6254, 2),
  lay('brown', -3331.8, 6270.6, -3303.8, 6294, 1.2), lay('straw', -3322.6, 6273, -3314.4, 6278, 1.3), lay('tarred', -3322.6, 6278, -3314.4, 6289, 1.3),
  // The eastern part: brown, hipped, three white roof lights north of it, plant along its east side
  { at: [-3284.4, 6268.8, -3284.4, 6222, -3259, 6222, -3259, 6268.8], skin: 'brown', walls: 0.3, rise: 2, hip: 0.27 },
  ...[-3275, -3267.4, -3260].map((x) => lay('white', x, 6216.4, x + 5.2, 6219.4, 0.8)),
  lay('slate', -3257.6, 6224, -3248, 6269.4, 0.2), lay('sheet', -3252, 6236, -3249, 6259, 1.3, { rows: 9, fill: 0.7 }),
];

/** The stepped blocks: pale concrete, balconies of glass in yellow frames. */
const step = (to) => flat(PALE, '#77838c', { fresh: 1, glazed: 1, cap: '#b9bcb9', balcony: { cols: ['#d3bb5c'], every: 1, from: 1, to, both: 1, min: 9 } });
const pavilion = (x, z, h) => roofHouse([x - 3.3, -z - 2.6, x + 2.2, -z - 3.6, x + 3.4, -z + 2.2, x - 2.2, -z + 3.4], h, '#e4e4df', '#e6e7e3');
/** What grows on the northernmost of these garages: lawns, the path that winds through them, beds and bushes, and pergolas of glass by the towers. */
const PLANTED = (() => {
  const walk = [[-3128, 5976], [-3125.6, 5965], [-3126.6, 5953], [-3124, 5946], [-3124.5, 5937], [-3118, 5929.5], [-3108, 5920], [-3103, 5911.5]];
  const north = [{ at: [-3130.4, 5934, -3100.4, 5906, -3101.4, 5933.8, -3121.8, 5952.8], skin: 'lawn', walls: 0.08 }, { at: [-3124.4, 5927.4, -3119, 5922.4, -3115.2, 5926.4, -3120.6, 5931.4], skin: 'floor', walls: 0.16 },
    lay('hedge', -3129.8, 5936, -3127.6, 5943.5, 0.9), lay('hedge', -3114.4, 5932.6, -3108.4, 5935, 0.8), lay('hedge', -3109, 5914.4, -3105.6, 5917, 0.8), lay('moss', -3113, 5939.4, -3110, 5941.6, 0.4), lay('green', -3103.6, 5918.6, -3101.2, 5924.4, 2.4), lay('green', -3105.4, 5929.4, -3101.6, 5932, 2.4)];
  const south = [{ at: [-3130.4, 5934, -3121.8, 5952.8, -3122.4, 5971.4, -3132.4, 5980.6], skin: 'lawn', walls: 0.08 },
    lay('hedge', -3131, 5948, -3129, 5957, 0.9), lay('hedge', -3124, 5957.6, -3122.6, 5963.6, 0.7), lay('moss', -3131.4, 5961, -3128.2, 5969.4, 0.4)];
  return { north: [...north, ...strip('floor', walk.slice(2), 1.7, 0.16)], south: [...south, ...strip('floor', walk.slice(0, 3), 1.7, 0.16)] };
})();
/** The same on another one, `east` and `down` metres from it. */
const moved = (works, east, down) => works.map((piece) => ({ ...piece, at: piece.at.map((v, i) => v + (i % 2 ? down : east)) }));
/** The garden on the garage at the foot of each block, with its white pavilion. These roofs have no parapet, so the works begin that much under them. */
const garden = (x, z, h, works) => flat('#b9b6ac', '#a5a094', { shut: 1, board: 0.9, cap: '#c9c7be', works: works.map((piece) => ({ ...piece, walls: piece.walls + PARAPET })), tower: [pavilion(x, z, h)] });
const EAST = [1, 0], SOUTH_EAST = [0.7, -0.7], WHITE = '#e6e5df';

const { LOOKS, named } = nameLooks('frtorg', [
  ...floors(13, [[-3503.35, 6057.8, raised(RED, { cells: sunny(-3503.4, 6057.8) })], [-3449.15, 6059.95, raised(BLUE, { cells: sunny(-3449.2, 6060) })]]), [-3507.95, 6088.05, flat(CONCRETE)], [-3505.7, 6027.4, flat(CONCRETE)],
  ...floors(12, [[-3394.85, 6061.95, raised(RED)], [-3340.65, 6064.2, slab(BLUE, '#c0c8c0')],
    [-3208.6, 6166.6, slab(RED, '#b9585b')], [-3148.75, 6168.85, slab(BLUE, '#b9585b')], [-3089.25, 6171.15, slab(RED, '#b9585b')]]),
  [-3207.2, 6136.05, flat(CONCRETE)],
  // The stepped blocks, each from its northern tip to its south-western end
  ...floors(10, all(step(EAST), [[-3092.6, 5897.95], [-3138.05, 5940.15], [-3093.2, 5914.05], [-3138.65, 5956.25], [-3184, 5998.45]])), ...floors(11, [[-3183.45, 5982.35, step(EAST)]]), ...floors(9, all(step(EAST), [[-3093.75, 5931.65], [-3139.2, 5973.85], [-3184.55, 6016.05]])),
  ...floors(8, all(step(SOUTH_EAST), [[-3098.8, 5943.5], [-3144.35, 5985.7], [-3189.65, 6027.95]])), ...floors(7, all(step(SOUTH_EAST), [[-3110, 5952.55], [-3155.5, 5994.85], [-3201.95, 6038.3]])), ...floors(6, all(step(SOUTH_EAST), [[-3116.2, 5962.05], [-3161.5, 6004.35]])), ...floors(6, [[-3213.55, 6043.8, step([0, -1])]]),
  ...floors(2, [[-3116.25, 5942.85, garden(-3117, 5926.5, 9.5, [...PLANTED.north, ...PLANTED.south])], [-3161.7, 5985, garden(-3160.5, 5966.5, 11.3, moved([...PLANTED.north, ...PLANTED.south], -45.4, 42.2))], [-3207.1, 6018.1, garden(-3207.5, 6010.5, 12.6, moved(PLANTED.north, -91.4, 85))]]),
  // The shopping centre
  ...floors(2, [[-3216.65, 6175.85, centre(BROWN, { works: ROOFS, tower: [roofHouse([-3259, -6078, -3244, -6078.6, -3244.4, -6088.5, -3259.4, -6088], 13.5, '#6d5d57', '#c9c6bc')] })],
    [-3176.75, 6078, centre('#76848e', { solar: { at: [[-3169, 6064.5, -3142.5, 6064.5, 6], [-3174, 6072, -3138.5, 6073, 7.5], [-3178.5, 6080, -3139, 6081, 6.5], [-3183, 6087, -3139.5, 6088, 6.5], [-3187, 6094.5, -3140, 6096, 7]] },
      tower: [roofHouse([-3188.8, -6049.7, -3171, -6058.6, -3195.2, -6104.6, -3212.4, -6097], 11.6, '#7d8890', '#6d7c86')] })],
    [-3107.7, 6084.7, centre('#808f98')], [-3308.05, 6092.45, centre('#6a7982')],
    [-3207.35, 6259.15, centre('#e2e6e4', { walls: [WHITE], gable: WHITE, brick: 0, cap: '#d5d8d5', solar: { at: [[-3222.5, 6233.5, -3173.5, 6233.5, 7], [-3222.5, 6241.5, -3173.5, 6241.5, 7], [-3184.5, 6247, -3184.5, 6270, 16], [-3203, 6278, -3180, 6278, 12]] },
      tower: [roofHouse(oval(-3209, 6263, 13.4, 7.6), 11.4, '#c9c9c3', '#c2c1bb')] })]]),
  ...floors(1, [...all(flat('#8d9292', '#5f6a70', { shut: 1 }), [[-3166.45, 6108.7], [-3094.35, 6098.15]]), [-3176.95, 6300.45, flat('#cfd4d1', '#d8e0d8', { shut: 1 })], [-3271.85, 6281.85, flat(BRICK, '#a89888', { brick: 1, shut: 1 })]]),
  // The hospital
  ...floors(17, [[-3251, 6312.9, flat(WHITE, '#75828b', { cap: '#c9cbc7' })]]), ...floors(7, [[-3260.95, 6315.1, flat(CONCRETE, '#889090', { shut: 1 })]]), ...floors(2, [[-3275.4, 6314.2, flat(WHITE, '#e8e8e4')]]), ...floors(1, all(flat(WHITE, '#888f90'), [[-3238.2, 6305.45], [-3261.9, 6340.95]])),
  ...all(store('#b9bbb6', '#c0c8c8'), [[-3262.65, 6352.05], [-3255.3, 6348.2]]),
  [-3198.8, 6356.65, PARKED], [-3200.55, 6400.4, store('#a9aca9', '#c9cfcd')],
  // Bus station under sedum, low houses along Näverlursgatan and carports
  ...floors(2, [[-3400.75, 6114.6, centre(SEDUM, { walls: ['#a9aba6'], brick: 0, gable: '#a9aba6', cap: '#c9cbc6', shop: { to: [[0, 1], [0, -1]], h: 4.2, canopy: '#8a8f8f', portal: null, min: 18 } })]]),
  ...floors(1, [...all(flat('#a89f92', '#8b9aa2', { shut: 1 }), [[-3482.2, 6088.55], [-3478.75, 6084], [-3373.65, 6092.85]]), [-3428.05, 6090.75, flat('#a89f92', '#586878', { shut: 1 })], [-3610.25, 6065.15, flat('#8a6a55', '#788892')], [-3611.15, 6115.45, flat('#b9b3a4', '#707f88')]]),
  ...all(store('#8a7a68', SEDUM), [[-3469.2, 6035.05], [-3635, 6059.2]]), ...all(store('#8a7a68', '#788490'), [[-3482, 6075.25], [-3471.8, 6075.7], [-3472.8, 6154.65], [-3144.6, 6417.55]]),
  [-3312.2, 6065.4, { ...store('#b9bbb6', '#c0c0c0'), doors: [[-0.7, -0.7]] }], // the lift down to the trams under the square, beside the opening over the platforms; its walls are a guess
  // Sheds in the front gardens of the long row in the east, under one slope of tile-red
  ...all(store('#8a6a50', '#b87a52'), [[-3008.35, 5931.1], [-3011.7, 5985], [-3011, 5964.85], [-3010.65, 5957.9], [-3012.05, 5992.05], [-3013.15, 6019.35], [-3012.8, 6012.3], [-3015.25, 6073.85], [-3014.9, 6066.7], [-3012.7, 6039.9], [-3016.3, 6100.95], [-3016.0, 6093.85], [-3018.05, 6149.85], [-3018.4, 6126.65], [-3019.45, 6182.7], [-3019.1, 6175.6], [-3021.3, 6230.1], [-3020.55, 6209.9], [-3020.2, 6202.8], [-3021.6, 6237.2], [-3021.15, 6257.7], [-3024.5, 6311.7], [-3023.7, 6291.65], [-3023.4, 6284.55], [-3024.75, 6318.8], [-3024.1, 6336.6]]),
  [-3119.4, 6359.45, store('#c9ccc8', '#d9d8cc')], // beside the petrol pumps
  ...all(store('#8d8f8c', '#5a666f'), [[-3042.25, 5947.05], [-3041.4, 5926.95], [-3043.8, 6080.55], [-3046.2, 6156.35], [-3046.85, 6172.2]]),
]);
export { LOOKS };

/** Looks for the houses round Frölunda Torg. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  openRoofs(buildings, [[-3198.8, 6356.65, RAMP]]);
  pinDecks(buildings, floorsOf(DECKS)); // its cars stand on its roof: far-yards.js
  markStores(buildings, LOOKS);
  return found;
}
