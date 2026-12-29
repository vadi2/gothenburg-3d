// The narrow jetties of the boat club by Säveån at Bellevue, which the map does not have. Read off the city's aerial photo of 2025 (docs/reference/bellevue.md).
// How high they stand is a guess. No three.js or ctx here.
const HALF = 0.6; // m, half their width

/** On the bank and at the tip: [x, z, x, z] in metres. */
const JETTIES = [
  [3505.3, -2547, 3507.5, -2538], [3511.5, -2549, 3513, -2539.5], [3516, -2547.5, 3518, -2540.5],
  [3521, -2548.5, 3523, -2541.3], [3525.5, -2549, 3527.5, -2542], [3531, -2547, 3532, -2541],
  [3534.3, -2550, 3536.3, -2543.2], [3539.7, -2551, 3541.2, -2543.2], [3556.4, -2550, 3557.6, -2543.2],
  [3560.5, -2550.2, 3561.8, -2543.8], [3565.2, -2550.5, 3566.5, -2542],
];

/** As the piers of harbour-mouth.js: closed outlines in decimetres, east and north. */
export const BELLEVUE_JETTIES = JETTIES.map(([x0, z0, x1, z1]) => {
  const l = Math.hypot(x1 - x0, z1 - z0), u = (-(z1 - z0) / l) * HALF, v = ((x1 - x0) / l) * HALF;
  return { c: 'pier', colour: 'wood', p: [x0 + u, z0 + v, x1 + u, z1 + v, x1 - u, z1 - v, x0 - u, z0 - v, x0 + u, z0 + v].map((n, i) => (i % 2 ? -10 : 10) * n) };
});
