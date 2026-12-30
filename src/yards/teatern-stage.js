// West of Stora Teatern, where an open-air stage stood until about 2024: its floor of boards and the curved benches round it. Off the city's aerial photos of 2021 and 2025 (CC0), to about half a metre;
// what the benches look like from the side is a guess (docs/reference/moat-boat-and-the-book.md). x east and z south in metres. features/teatern-stage.js builds them.
import { OVER_PATH } from './over-path.js';

export const FLOOR = [[204, 496], [211, 491], [215.3, 500.5], [208.3, 505.5]];
/** For BESIDE in features/pitches.js: the ground under the boards, which bikes and people stand on; the boards lie just on top. */
export const STAGE_GROUND = [['gravel', FLOOR, null, OVER_PATH]];
/** Each bench as the line along its middle. */
export const CURVED_BENCHES = [
  [[208.8, 487.8], [210.6, 486.9], [212.4, 486.3], [214.2, 486.1], [216, 486.2]],
  [[201.2, 499.4], [201.7, 497.8], [202.5, 496.2], [203.4, 494.9]],
  [[198.3, 508], [199.3, 506.2], [200.1, 504.3], [200.7, 502.6]],
  [[195.8, 512.6], [196.2, 510.9], [196.8, 509.3]],
];
