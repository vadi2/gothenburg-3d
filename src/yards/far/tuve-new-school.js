// The ground round the school that is being built at Grinnekullegatan in Tuve, traced off the city's aerial photo of 2025 (CC0, T73): gravel driven hard, a concrete wall along the preschool, the builders' cabins and containers in the south.
// East of it the worn bare patch in the grass where a gravel pitch was. docs/reference/grinnekullen.md. Format: ../far.js. x east, z south, m.
const SITE = [[-2740, -4754.8], [-2733, -4751.4], [-2725, -4753.6], [-2720, -4777], [-2715.7, -4780], [-2701.4, -4777.9], [-2657, -4772.2], [-2649, -4771], [-2646.4, -4765], [-2650.4, -4735], [-2653.4, -4718], [-2656.6, -4692], [-2658.6, -4672],
  [-2659.6, -4652], [-2663, -4648.4], [-2700, -4655.6], [-2726, -4661.6], [-2753, -4668.4], [-2754.8, -4680], [-2755, -4691]];
export const COURTS = [
  ['#827e76', SITE],
  ['#806a55', [[-2645.6, -4720], [-2638, -4723.4], [-2631, -4724], [-2622.6, -4720.4], [-2621.8, -4713], [-2623, -4704.6], [-2629.4, -4702.4], [-2633.4, -4697.6], [-2633.2, -4689], [-2632.4, -4682.6], [-2638, -4683.8], [-2642, -4688.6], [-2646, -4691.4], [-2647, -4702], [-2646.4, -4712]]],
];

/** `n` in a row from the first middle to the last. */
const row = (n, [ax, az], [bx, bz], piece) => Array.from({ length: n }, (_, i) => piece(ax + ((bx - ax) * i) / (n - 1), az + ((bz - az) * i) / (n - 1), i));
export const BLOCKS = row(17, [-2740.7, -4752.8], [-2754.5, -4693], (x, z) => [x, z, 3.84, 0.3, 1.8, 77, '#b7b4aa']);
const PAINT = ['#2f6f9f', '#dfe1de', '#dfe1de', '#5b88a6', '#8d979c', '#5b88a6', '#a8555a', '#c9cfce'];
export const GOODS = [
  ...row(14, [-2697.6, -4661], [-2664.9, -4653.7], (x, z) => ['container', x, z, 77.5, '#a9adab', 8.6, 2.5]),
  ...row(8, [-2723.4, -4665.4], [-2705.4, -4661.4], (x, z, i) => ['container', x, z, 77.5, PAINT[i], 6, 2.45]),
  ['skip', -2733.4, -4746, -62, '#b39a74', 5.6, 2.2], ['skip', -2730.6, -4747.4, -62, '#8f4a3c', 5.6, 2.2], ['skip', -2737.6, -4741.6, -50, '#39658c'], ['skip', -2739.4, -4735.4, -40, '#d8d8d2'],
];
/** A tree of the maps where the builders drive now. */
export const FELLED = [[-2660, -4669]];
export const PATHLESS = [SITE], WALKLESS = [SITE];
