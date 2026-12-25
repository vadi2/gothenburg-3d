// The playgrounds on the hills north of Brunnsbo (T72), after the city's aerial photo of 2025, to about half a metre. Where each thing stands is seen; which sort it is was guessed from its shadow.
// Both lists are parts of those in brunnsbo-play.js. See docs/reference/brunnsbo.md.

/** Surface and outline in metres, east and south. */
export const HILLS_GROUND = [
  ['court', [[340, -2878], [357, -2878], [357, -2848], [340, -2848]]], // between the two northern slabs
  ['green', [[342.8, -2875.4], [352.2, -2875.4], [352.2, -2867.2], [342.8, -2867.2]]],
  ['sand', [[343, -2864], [349.4, -2864], [349.4, -2856], [343, -2856]]],
  ['sand', [[259.5, -2820], [274, -2816], [270, -2801], [262, -2803], [259, -2808]]], // the nursery school
  ['green', [[263, -2803.5], [271, -2801.5], [269, -2795.5], [261.5, -2797.5]]],
  ['green', [[294.5, -2797.5], [302, -2796.5], [303.5, -2789.5], [295.5, -2788.5]]], // by the tower west of it
  ['redgravel', [[311, -2764], [322, -2767], [333, -2766], [334, -2757], [324, -2748], [315, -2746], [310, -2753]]],
];

/** Middle, how far they reach, their things. */
export const HILLS_PLACES = [
  [348, -2865, 20, [['logs', 347.5, -2871.4, 0.4, 0.4, 2], ['tower', 346.4, -2860.4, 0.2, 0.5, 1]]],
  [266, -2807, 20, [['tower', 266.2, -2811.5, 0.4, 0.4, 0], ['rocker', 264.5, -2816.4, 0.6, 0.5, 2], ['nest', 266.4, -2799.6, 0.3, 0.6, 1]]],
  [298.6, -2793, 10, [['swings', 298.8, -2793, 0.5, 0.5, 3]]],
  [322, -2757, 16, [['swings', 325, -2760.6, 0.3, 0.7, 1], ['rocker', 317.4, -2752.6, 0.5, 0.4, 0]]],
];
