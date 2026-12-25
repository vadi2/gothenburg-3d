// The playgrounds on the hills north of Brunnsbo (T72), after the city's aerial photo of 2025, to about half a metre. Where each thing stands is seen; which sort it is was guessed from its shadow.
// Drawn by features/far-yards.js, as the height grid of the city ends south of them. x east, z south, in metres. See docs/reference/brunnsbo.md.
const SAND = '#a98f7a', PAVED = '#8a837a', GREEN = '#4d7a3c', TROD = '#8a705a';

/** Colour and outline; a later one lies beside the others or in a hole of theirs. */
export const HILLS_COURTS = [
  [PAVED, [[340, -2878], [357, -2878], [357, -2848], [340, -2848]], [[342.8, -2875.4], [352.2, -2875.4], [352.2, -2867.2], [342.8, -2867.2]], [[343, -2864], [349.4, -2864], [349.4, -2856], [343, -2856]]], // between the two northern slabs
  [GREEN, [[342.8, -2875.4], [352.2, -2875.4], [352.2, -2867.2], [342.8, -2867.2]]],
  [SAND, [[343, -2864], [349.4, -2864], [349.4, -2856], [343, -2856]]],
  [SAND, [[259.5, -2820], [274, -2816], [270.5, -2803], [262, -2805], [259, -2808]]], // the nursery school
  [GREEN, [[263, -2803.5], [271, -2801.5], [269, -2795.5], [261.5, -2797.5]]],
  [GREEN, [[294.5, -2797.5], [302, -2796.5], [303.5, -2789.5], [295.5, -2788.5]]], // by the tower east of it
  [TROD, [[311, -2764], [322, -2767], [333, -2766], [334, -2757], [324, -2748], [315, -2746], [310, -2753]]],
];

/** What one plays on: sort, x, z, turn, luck and paint, see play-models.js. */
export const HILLS_PLAY = [
  ['logs', 347.5, -2871.4, 0.4, 0.4, 2], ['tower', 346.4, -2860.4, 0.2, 0.5, 1],
  ['tower', 266.2, -2811.5, 0.4, 0.4, 0], ['rocker', 264.5, -2816.4, 0.6, 0.5, 2], ['nest', 266.4, -2799.6, 0.3, 0.6, 1],
  ['swings', 298.8, -2793, 0.5, 0.5, 3],
  ['swings', 325, -2760.6, 0.3, 0.7, 1], ['rocker', 317.4, -2752.6, 0.5, 0.4, 0],
];
