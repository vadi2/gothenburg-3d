// The courtyard of the large block east of Kallebäck's building site (T54), as on the city's aerial photo of 2025. See docs/reference/kalleback-yards.md.
const COURT = [[2628.7, 3012.2], [2662.4, 3000.2], [2671.8, 3026.5], [2683.1, 3022.5], [2685.8, 3030.1], [2640.6, 3046.2]];
/** Beds with shrubs, between the paths. */
export const RING_BEDS = [
  [[2645.7, 3011.6], [2648.3, 3010.8], [2652, 3022.3], [2646.3, 3018.3]], [[2649.3, 3010.3], [2660, 3006.7], [2662.3, 3010.7], [2651, 3015]], [[2651.3, 3017], [2662.7, 3013], [2664, 3018.7], [2653, 3021.3]],
  [[2645, 3021.3], [2651.3, 3024], [2646, 3026.3]], [[2635.3, 3018.3], [2641.7, 3021], [2636.3, 3023.7]], [[2638, 3024.3], [2643, 3023], [2648.7, 3038.3], [2643, 3040.3]],
  [[2646.7, 3027], [2652, 3023.7], [2666.7, 3031.7], [2649.3, 3037.7]], [[2659.3, 3024.3], [2666, 3022.7], [2667.7, 3029]],
];
/** The round place for play in one of them: x, z, radius. No shrubs there. */
export const RING_PLAY = [2655.7, 3031, 4.6];
/** Growing boxes in rows: x, z of the first and of the last, how many. */
export const RING_BOXES = [[2646.7, 3012.3, 2648.7, 3019, 7], [2653.9, 3019.8, 2662.5, 3017, 8]];

/** For BESIDE in features/pitches.js; the later is seen. */
export const RING_GROUND = [
  ['slab', COURT], ['turf', [[2636.4, 3010.3], [2644.4, 3007.5], [2644.8, 3019.7], [2638.1, 3017]]], ...RING_BEDS.map((ring) => ['mud', ring]),
  ['rubber', Array.from({ length: 16 }, (_, k) => [RING_PLAY[0] + RING_PLAY[2] * Math.cos((k * Math.PI) / 8), RING_PLAY[1] + RING_PLAY[2] * Math.sin((k * Math.PI) / 8)])],
];
