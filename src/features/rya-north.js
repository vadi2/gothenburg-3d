// The two northern ones of the four great tanks at the eastern side of the refinery of Rya, one dark grey, one rusty (T66). Places are traced on the city's aerial photo of 2025 (CC0), the height of the walls comes from their shadows: docs/reference/rya.md.
import { worksBeyond } from '../landmarks/works-beyond.js';

/** x, z, radius, height of the wall, m, colour. */
const TANKS = [[-5051.4, 481.9, 27.3, 16.8, '#6b6f70'], [-4985.5, 484.7, 27.3, 16.8, '#ab8264']];

/** Pipes on the ground between them and the two in the south, see works-beyond.js. */
const PIPES = [{ n: 6, apart: 0.8, at: [[-5021, 517, 0.8], [-5019.5, 596, 0.8]] }];

export default {
  name: 'rya-north',
  order: 13, // as rya-harbour.js
  init: (ctx) => worksBeyond(ctx, 'rya-north', { tanks: TANKS, racks: PIPES, stand() {}, draw() {} }),
};
