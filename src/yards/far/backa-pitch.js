// The pitch of red grit between the hill and the tall slabs in the north of Backa, x 610 to 710, z -5060 to -4980, its fences for balls and the asphalt beside it (T72).
// Traced on the city's aerial photo of 2025 (CC0) to about a metre. Heights are guesses. docs/reference/brunnsbo.md
import { fence } from '../kviberg-grounds.js';

export const COURTS = [
  ['#a08c84', [[640, -5054.5], [648, -5046.5], [665, -5039], [674, -5031], [690, -5024.5], [682, -5011], [677.5, -5005], [676.5, -4997], [672, -4990], [655, -4999], [636, -5010], [620.5, -5019]]],
  ['#bb9779', [[692, -5050.5], [705, -5048.2], [707.6, -5046.4], [703.6, -5045.2], [700.4, -5038], [690, -5043.6]]], // the sand of the playground
];

export const YARDS = [
  [[[691, -5020.5], [702, -5021.5], [702.5, -5012], [708.4, -4984], [684, -4984], [677, -4989], [677.4, -4996.8], [678.4, -5003.6]]],
  [[[620.5, -5020], [636.5, -5011.4], [655.6, -5000.4], [673, -4991.6], [679, -4991], [686, -4984], [664, -4984], [650, -4993], [631, -5005], [622, -5010.5]]],
];

export const PLAY = [['tower', 694.2, -5044.4, 0.5, 0.5, 1], ['rocker', 698.6, -5047, 1, 0.5, 2], ['bar', 699.4, -5041.4, 0.5, 0.5, 0]];

export const BLOCKS = [
  ...fence([[639.6, -5055], [619.6, -5019.6]], 4, 1),
  ...fence([[691.6, -5024], [678.4, -5005.4], [676.3, -4997]], 4, 2),
  [631, -5036.6, 6, 0.3, 0.45, 60, '#c9a88a'], // a beam to sit on
];
