// The plank fences between the gardens of Hallstenshagen (buildings/districts/hallstenshagen.js). That they are of planks: the city museum's survey of modern Gothenburg. Their paint: read off the city's aerial photo of 2025, white or as yellow as some of the houses.
/** Where the yellow ones begin in the city's survey, x and z in metres. */
const YELLOW = [
  [-4888.4, 6419.1], [-4908.1, 6416.7], [-4885.6, 6434.4], [-4939.8, 6431.5], [-4898.3, 6432], [-4878.5, 6434.3], [-4875.5, 6524.7], [-4840, 6543.8],
  [-4937.9, 6427.5], [-4873.3, 6510.8], [-4878.3, 6514.2], [-4855.3, 6540.4], [-4834.5, 6430.4], [-4921.6, 6461.7], [-4884.1, 6470.1], [-4864.2, 6511.9],
  [-4905.9, 6626.2], [-4934.5, 6602.6], [-4984.5, 6468.1], [-4979.6, 6513.8], [-4875.1, 6538], [-4829.8, 6446], [-4885.1, 6523.5], [-4923.7, 6465.7],
];
const PAINT = { white: [0.86, 0.85, 0.81], yellow: [0.8, 0.64, 0.33] }; // linear

/** The paint of the fence whose line begins at (x, z). */
export const plankPaint = (x, z) => (YELLOW.some(([a, b]) => Math.hypot(x - a, z - b) < 0.2) ? PAINT.yellow : PAINT.white);
