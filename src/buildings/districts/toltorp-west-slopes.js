// The slopes in the western half of Toltorp: houses that the lawn above them would cover up to the eaves.
import { WOOD } from '../styles.js';
import { houseAt } from './settle.js';

// Only for the smallest: without a look its height would be a cottage's, see settleHeights() in ../classify.js. The others keep the look they have.
export const LOOKS = { toltorpSlopeCottage: { style: WOOD, walls: ['#e4e2da'] } };

// The map guesses one floor or little more for these. Where the ground falls by three metres and more under a house, that left less than 2.2 m of its wall above the lawn on the upper side, at the worst
// nothing up to the eaves. From the air each shows a full floor there. Middle of the house (x east, z south, metres) and a height in decimetres that leaves about 2.5 m of wall on the upper side.
const HIGHER = [
  [88, 3769, 41], [124, 3875, 46], [171, 3353, 66], [197, 3365, 64], [208, 3697, 50], [209, 3659, 51], [214, 3775, 56], [218, 3640, 70], [222, 3677, 61], [242, 3749, 59],
  [243, 3559, 70], [245, 3390, 53], [249, 3585, 57], [272, 3520, 46], [284, 3626, 47], [293, 3669, 44], [299, 3642, 47], [320, 3698, 48], [347, 3898, 46], [359, 3702, 47],
  [366, 3360, 49, 'toltorpSlopeCottage'], [387, 3393, 52], [390, 3826, 51], [414, 3429, 55], [447, 3784, 48], [458, 3897, 61], [510, 3478, 54], [554, 4051, 50], [560, 3934, 43], [563, 3975, 55],
  [575, 3454, 50], [621, 3358, 50], [661, 3383, 42], [683, 4086, 43], [685, 4121, 53], [705, 3675, 45], [721, 3695, 45], [818, 3388, 44], [821, 3402, 41], [826, 3744, 45],
  [848, 3369, 48], [853, 3817, 43], [853, 3850, 45], [862, 3737, 46], [901, 3399, 65], [908, 3459, 48], [963, 3961, 49], [999, 3972, 47],
];

export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (b.mh || x < -200 || x > 10200 || y > -32900 || y < -41600) continue; // western Toltorp, dm
    const house = houseAt(HIGHER, b.r[0]);
    if (house) { b.h = house[2]; b.g = 1; b.look ??= house[3]; } // g: a height from floors, up to the eaves, see planRoof() in ../extrude.js
  }
  return 0; // counted where they got their look
}
