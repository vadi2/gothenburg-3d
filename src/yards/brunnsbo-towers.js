// The yards between the pale tower blocks in the north of Brunnsbo (T72), after the city's aerial photo of 2025, to about half a metre: two play yards of sand,
// a small green pitch by a paved place, the allotments north of it and beds. What grows in them is a guess. See docs/reference/brunnsbo.md.
/** A round or oval outline. */
export const disc = (x, z, r, deep = r) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 2 * Math.PI; return [x + r * Math.sin(a), z + deep * Math.cos(a)]; });
/** The point at `k`, 0 to 1, of the way from a to b. */
export const between = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// The southern allotment: raised beds in frames of planks on trodden ground. Its corners; where the beds lie along the short side (u) and the long one (v), 0 to 1.
const PLOT = [[286, -2686], [304.2, -2680], [298, -2661], [279, -2666]];
const inPlot = (u, v) => [0, 1].map((k) => (1 - v) * ((1 - u) * PLOT[0][k] + u * PLOT[1][k]) + v * ((1 - u) * PLOT[3][k] + u * PLOT[2][k]));
/** The beds in frames: four corners each. */
export const FRAMES = [[0.04, 0.23], [0.27, 0.45], [0.54, 0.73], [0.77, 0.96]].flatMap(([a, b]) => [[0.03, 0.23], [0.28, 0.46], [0.51, 0.67], [0.72, 0.9]]
  .map(([c, d]) => [inPlot(a, c), inPlot(b, c), inPlot(b, d), inPlot(a, d)]));

/** Part of BRUNNSBO_GROUND in brunnsbo-play.js: surface and outline in metres, east and south. */
export const TOWER_GROUND = [
  ['sand', disc(359.2, -2682.6, 7.3)],
  ['sand', disc(395.2, -2684, 7.4)],
  ['redgravel', [[278.5, -2660], [288.5, -2661.5], [289, -2651], [285, -2642], [288, -2639], [282, -2625], [275.5, -2621.5], [280, -2639], [275, -2645], [278.5, -2652]]],
  ['green', [[271.5, -2640], [280.2, -2638.5], [275.5, -2621.5], [267, -2624]]],
  ['redgravel', PLOT],
  ...FRAMES.map((f) => ['mud', f]),
  // the older plots north of the path, dug over
  ['mud', [[291.5, -2715], [297.5, -2714.5], [290.5, -2694.5], [284, -2696]]],
  ...[[303, -2725, 4, 4.5], [308, -2723.5, 4.6, 5], [306, -2716.8, 5.6, 3.2], [298, -2706.5, 4, 4], [302, -2701.8, 8, 6], [295.5, -2701, 4.2, 5], [299.5, -2695, 4.5, 4], [308, -2694, 5, 5]].map(([x, z, wide, deep]) =>
    ['mud', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [x + i * wide / 2 - k * deep / 2 * 0.26, z + i * wide / 2 * 0.26 + k * deep / 2])]),
  ['court', [[309, -2660], [311, -2650], [315.5, -2648], [315, -2639], [309, -2635], [303, -2636], [302, -2642], [306, -2650]]], // round the shed
];

/** Low shrubs: from, to and how wide. features/brunnsbo-beds.js. */
export const TOWER_BEDS = [
  ...FRAMES.filter((_, i) => i % 5 < 3).map(([a, b, c, d]) => { // what grows in the frames
    const from = between(a, b, 0.5), to = between(d, c, 0.5);
    return [between(from, to, 0.12), between(from, to, 0.88), 2.2];
  }),
  [[345.8, -2694], [346, -2684], 3], [[346.4, -2684], [349.6, -2670], 3],
  [[310, -2627], [316, -2622.5], 5], [[316, -2622.5], [313, -2611], 5],
  [[313.4, -2628.4], [321.6, -2625.8], 2], // under the tower's southern gable
  [[406, -2682], [410.6, -2663], 1.5],
  [[299.5, -2725.6], [306, -2723.6], 1.2], [[300.5, -2703], [304, -2701], 1.4], [[306, -2694.6], [309.6, -2693.4], 1.4],
];
