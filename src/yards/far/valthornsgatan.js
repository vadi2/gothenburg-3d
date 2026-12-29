// The ground round the culture house, the twelve-storey slabs and the new blocks on Mandolingatan, x -3525 to -3000, z 5595 to 6015 (T57): car parks, walks, squares and play yards, traced off the city's aerial photo of 2025 (CC0) to about a metre.
// The houses are in buildings/districts/valthornsgatan.js. docs/reference/frolunda.md
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';
import { bays } from '../frolunda-shapes.js';

/** Real houses and real hedges, see pipeline/far/valthornsgatan.json. */
export const BUILT = [[-3525, 5850, -3310, 6015], [-3460, 5750, -3310, 5850], [-3310, 5595, -3024, 5915], [-3024, 5695, -3000, 5915], [-3310, 5915, -3182, 6000], [-3182, 5915, -3140, 5950]], HEDGED = BUILT;

const SLABS = '#a8a097', PALE = '#c9c1b0', SAND = '#bfa57d', RED = '#b28d79';

/** Asphalt: car parks, then walks. */
export const YARDS = [
  [[[-3458.1, 5812.5], [-3448.9, 5810.3], [-3422.5, 5810.8], [-3405.9, 5805.8], [-3395.3, 5811.4], [-3395.3, 5824.1], [-3405.9, 5825.8], [-3456.4, 5825.8]]], // The three car parks of the culture house
  [[[-3453.7, 5841.2], [-3436.7, 5841.2], [-3431.7, 5850.8], [-3442.5, 5857.5], [-3441.3, 5870], [-3425.8, 5868.7], [-3420.8, 5876.2], [-3395.3, 5877.7], [-3396.7, 5893.7], [-3418.3, 5888], [-3459.2, 5881.8], [-3458.3, 5860], [-3452.5, 5855]]],
  [[[-3503.1, 5901.9], [-3485.9, 5900.8], [-3485.3, 5909.7], [-3502, 5910.3]]],
  [[[-3415.9, 5894.1], [-3408.1, 5895.8], [-3408.1, 5937.5], [-3414.7, 5938]]],
  [[[-3503.6, 5924.1], [-3486.4, 5913.6], [-3482.5, 5919.1], [-3499.7, 5930.3]]],
  [[[-3168.3, 5871.7], [-3159.7, 5865.3], [-3143, 5895], [-3145.8, 5900.8], [-3151.7, 5903.7]]], // Before the new blocks
  [[[-3157.3, 5858], [-3135.5, 5889.5], [-3140, 5895.5], [-3162, 5862.8]]],
  [[[-3055, 5685], [-3045, 5675], [-3002.5, 5703.8], [-3006, 5715], [-3046.2, 5689.5]]],
  ...[
    [3.4, [[-3286.4, 5759.7], [-3283.6, 5790.3], [-3275.9, 5819.4], [-3280.9, 5840.3], [-3294.7, 5856.9], [-3305.9, 5879.1], [-3314.2, 5904.1], [-3319.7, 5926.4], [-3326.7, 5951.4], [-3334.2, 5973.6], [-3337.8, 5991.9]]],
    [3, [[-3228, 5779], [-3242, 5797], [-3260, 5814], [-3276, 5826]]],
    [3, [[-3326.7, 5951.9], [-3300.3, 5951.4], [-3278.1, 5951.9]]],
    [2.6, [[-3312.8, 5909.7], [-3301.7, 5923.6], [-3292.5, 5951.4]]],
    [3, [[-3334.7, 5759.7], [-3336.4, 5806.9], [-3339.7, 5848.6], [-3333.6, 5870.8], [-3322.5, 5904.1]]],
    [3.4, [[-3508.6, 6006.9], [-3483.6, 6015.8], [-3433.6, 6018.6], [-3378.1, 6020.8], [-3343.4, 6019.7]]],
    [3.4, [[-3233, 5595], [-3233.8, 5662.5], [-3235.5, 5730], [-3229.5, 5743], [-3211.2, 5752]]],
    [3, [[-3135.5, 5595], [-3135, 5652.5], [-3155, 5675], [-3177, 5707.5], [-3190, 5731.2], [-3211.2, 5752], [-3230, 5780]]],
    [3, [[-3280, 5595], [-3295, 5622.5], [-3305, 5660], [-3293, 5677.5], [-3291.2, 5710], [-3284.5, 5730], [-3283.8, 5780]]],
    [2.6, [[-3283.8, 5729.5], [-3260, 5723.8], [-3237, 5726.2]]],
    [4, [[-3088.8, 5595], [-3092, 5637.5], [-3100, 5661.2], [-3129.5, 5666.2], [-3132, 5695], [-3132, 5732.5], [-3155, 5733.5], [-3176, 5731.5], [-3177.5, 5780]]],
    [4, [[-3175.6, 5756.4], [-3177.8, 5795.3], [-3182.8, 5800.8], [-3217.5, 5802.5], [-3221.1, 5806.4], [-3221.1, 5850.8], [-3224.4, 5868], [-3260.6, 5870.3], [-3264.4, 5884.1], [-3265.6, 5950.8]]],
    [2.6, [[-3152.2, 5756.4], [-3155.6, 5806.4], [-3155, 5817.5]]],
    [2.6, [[-3199.2, 5812], [-3197.8, 5878.6]]],
    [2.6, [[-3241.3, 5883.4], [-3243.3, 5946.6]]],
  ].map(([wide, line]) => [way(wide, line)]),
];

/** Slabs along the shops and on the squares. */
export const PAVED = [
  [SLABS, [[-3355.3, 5954.7], [-3343.4, 5953.6], [-3339.2, 5973.6], [-3340.6, 5993.6], [-3354.7, 5992.5]]],
  [PALE, [[-3277.5, 5952.5], [-3260.9, 5951.9], [-3242, 5955.5], [-3234.2, 5966.6], [-3255.9, 5989.7], [-3267, 6004.1], [-3278.1, 6006.4]]],
];

/** Play yards and what else is neither asphalt nor lawn. */
export const COURTS = [
  [SAND, [[-3461.4, 5925.8], [-3448.9, 5920.3], [-3436.4, 5924.1], [-3422.5, 5929.7], [-3425.9, 5940.8], [-3444.7, 5951.9], [-3459.2, 5951.4]]],
  [RED, disc(-3310.9, 5929.7, 9)],
  [SLABS, [[-3319.7, 5973.6], [-3280.9, 5974.1], [-3281.4, 5985.3], [-3305.9, 5984.1], [-3307.2, 5981.9], [-3319.7, 5981.4]]],
  [SAND, disc(-3164.2, 5603.8, 9)],
  [SAND, [[-3233, 5663], [-3197.5, 5663], [-3197.5, 5684], [-3215, 5684.5], [-3233, 5683]]],
  [RED, disc(-3208.8, 5718, 20)],
  [SLABS, disc(-3208.8, 5718, 8)],
  [SAND, disc(-3100, 5640, 5)],
  [SLABS, [[-3045, 5713], [-3032.5, 5718], [-3045, 5750], [-3055, 5765], [-3062.5, 5760], [-3067.5, 5750], [-3064, 5741], [-3059, 5730], [-3053, 5721]]],
  [SLABS, [[-3123.9, 5832.8], [-3116.1, 5823.6], [-3095, 5836.9], [-3107.8, 5849.4], [-3130, 5866.1], [-3137.8, 5854.1]]],
  [SLABS, [[-3174.4, 5904.1], [-3161.7, 5906.9], [-3180, 5931.4], [-3191.1, 5929.1]]],
];

export const ROWS = [
  bays(-3450.9, 5821.4, -3405.9, 5821.4, 65),
  bays(-3452, 5843.9, -3437.5, 5843.9, 75),
  bays(-3442.5, 5881.1, -3427, 5881.1, 60),
  bays(-3413.1, 5883, -3402.5, 5883, 70),
  bays(-3501.4, 5926.9, -3485.9, 5917.5, 85),
  bays(-3500.3, 5905.3, -3488.1, 5904.4, 75),
  bays(-3158.2, 5862.5, -3148.7, 5876.5, 80),
  bays(-3163, 5873.8, -3150.5, 5897.3, 65),
];

export const PLAY = [
  ['tower', -3444.7, 5933.3, 0.2, 0.5, 0],
  ['swings', -3432.2, 5934.7, 0.6, 0.5, 1],
  ['pyramid', -3310.9, 5926.4, 0.1, 0.5, 0],
  ['logs', -3310, 5934.1, 0.4, 0.5, 3],
  ['tower', -3208.8, 5710, 0.3, 0.5, 1],
  ['swings', -3220, 5715, 1.1, 0.5, 2],
  ['tower', -3197.5, 5721.2, 0.7, 0.5, 0],
  ['rocker', -3208.8, 5730, 0.2, 0.5, 2],
  ['sandpit', -3100, 5640, 0.1, 0.5, 0],
  ['tower', -3298.9, 5979.1, 0.1, 0.5, 2],
];

/** Trees of far-trees.bin that would stand in a house or a hedge here. */
export const FELLED = [[-3075.5, 5604.5], [-3118.5, 5678.5], [-3088.5, 5843.5]];

/** The stairs of pale concrete before the culture house: from the square up to the terrace before its glass, in the corner of the library (the city museum's Moderna Göteborg, volume 3, part 5, p. 53). Their width and the
 * number of steps are read off the photo, about right. */
const CONCRETE = '#c4c0b6', TERRACE = 29.45, RISE = 0.16, TREAD = 0.34, STAIR = [-3351.2, 11.4]; // m: the height of the terrace, which the floor of the glass has too; a step; the middle of the flight and how wide it is
const TOP = 5954.6, groundAt = (z) => 25.98 - 0.018 * (z - 5954); // where the flight begins, going south, and the ground under its middle, with the 0.12 m that BLOCKS are lifted
const STEPS = Math.ceil((TERRACE - groundAt(TOP + 8)) / RISE);
const slab = (from, to, high) => { const z = (from + to) / 2; return [STAIR[0], z, STAIR[1], to - from, high - groundAt(z), 0, CONCRETE]; };
/** Step `i` from the top, sunk a metre into the ground, which slopes across the flight. */
const tread = (i) => { const [x, z, long, wide, tall, turn, colour] = slab(TOP + TREAD * i, TOP + TREAD * (i + 1), TERRACE - RISE * (i + 1)); return [x, z, long, wide, tall + 1, turn, colour, -1]; };
/** Over step `i` a piece of the three railings, and a post at every sixth. */
const railing = (i) => [-0.5, 0, 0.5].flatMap((side) => {
  const x = STAIR[0] + side * (STAIR[1] - 0.3), z = TOP + TREAD * (i + 0.5), low = TERRACE - RISE * (i + 1) - groundAt(z), post = [x, z, 0.05, 0.05, 0.9, 0, '#8b8f90', low];
  return [...[0, 1, 2].map((n) => [x, z + TREAD * (n - 1) / 3, 0.05, TREAD / 3, 0.09, 0, '#8b8f90', low + 0.99 - (RISE * n) / 3]), ...(i % 6 ? [] : [post])];
});
export const BLOCKS = [
  slab(5951, TOP, TERRACE), // the terrace, and under the steps a core: nobody rides through either
  slab(TOP, TOP + TREAD * (STEPS - 6), groundAt(TOP) + 0.6),
  ...Array.from({ length: STEPS - 1 }, (_, i) => [tread(i), ...railing(i)]).flat(),
];
