// The tennis court in the wood west of the villas at x 5700 and the playground below it, x 5640 to 5705, z -900 to -838 (T67), traced on the city's aerial photo of 2021 (CC0) to about half a metre.
// The photo shows the lines and no net, and what looks like one thing to climb on and a row of swings; which sorts they are is a guess. The map has its path 2 m further in than the photo, across the sand's edge: the sand ends at it here, and the way up to the court where the next one begins.
import { way } from '../far-yards-plan.js';

const FROM = [5688, -888.2], [E, S] = [-0.4054, 0.9142]; // the northern corner of the court's lines, and which way its long sides run
/** A spot of the court, metres along and across it from that corner. */
const at = (s, t) => [FROM[0] + E * s + S * t, FROM[1] + S * s - E * t];
const [L, W, SIDE, BOX] = [23.77, 10.97, 1.37, 5.49]; // m, as every tennis court has them

export const YARDS = [[[[5641.5, -852], [5643, -857.5], [5648, -860.5], [5655, -861], [5661.5, -858], [5666, -852], [5667.5, -846], [5664.5, -842], [5659, -839.8], [5653, -839.5], [5647, -842], [5643, -846.5]]]];
export const COURTS = [
  ['#55554f', [[5686, -898], [5703.5, -890], [5690.5, -860.5], [5672.5, -869]]],
  ['#9b8f83', [[5645.7, -853.9], [5644.7, -851.8], [5644.4, -849.6], [5644.7, -847.4], [5645.7, -845.3], [5647.2, -843.5], [5649.2, -842.2], [5651.5, -841.3], [5654.0, -841.0], [5656.5, -841.3], [5658.8, -842.2], [5660.8, -843.5], [5662.1, -845.0], [5660.6, -850.4], [5656.3, -855.4], [5650.4, -855.8], [5646.7, -855.0]]],
];
export const LINES = [
  ...[0, SIDE, W - SIDE, W].map((t) => [[0, t], [L, t]]), ...[0, L].map((s) => [[s, 0], [s, W]]), ...[BOX, L - BOX].map((s) => [[s, SIDE], [s, W - SIDE]]), [[BOX, W / 2], [L - BOX, W / 2]],
].map((line) => ['#a9aaa2', way(0.1, line.map((p) => at(...p)))]);
export const PAVED = [['#a59f94', [[5660.6, -858.6], [5664.9, -862.8], [5666.3, -861.4], [5662, -857.2]]]]; // a straight way of boards or slabs
export const PLAY = [['tower', 5650.5, -854, 0.4, 0.3, 1], ['swings', 5656.5, -845.5, 0.6, 0.6, 2]];
