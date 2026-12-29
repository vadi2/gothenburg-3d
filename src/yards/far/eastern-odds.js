// Small things in the east seen on the city's aerial photo of 2025 (CC0) and traced from it to about half a metre (T56): the mesh fence and the goals of the pitch by the park at (4928,-843), the clipped beech hedge round a garden at (5670,-1153),
// and the garden courts between the wings of the home for the old at (4622,-798): slabs, round beds, a deck, the drive into the eastern one. Guesses: how high fence and goals are.
import { disc } from '../brunnsbo-towers.js';
import { fence, goals } from '../kviberg-grounds.js';

const SLABS = '#8d837b', BED = '#665544', DECK = '#86705a', PALE = '#c4aa78';
const PITCH = [[4910.3, -843.2], [4937.1, -859.6], [4946.6, -844.4], [4919.8, -827.6]];

export const YARDS = [[[[4633.9, -800.3], [4641.4, -803], [4643.9, -798.3], [4648.3, -789.4], [4652.8, -782.8], [4654.4, -777.2], [4651.7, -775], [4646.1, -785], [4642.8, -791.7], [4637.2, -797.2]]]]; // the drive into the eastern court
export const COURTS = [
  [SLABS, [[4608.3, -784.4], [4617.8, -790.3], [4622.8, -779.4], [4626.7, -771.7], [4628.3, -767.2], [4629.4, -762.2], [4630.9, -759.7], [4628.3, -758.9], [4623.9, -756.1], [4622.2, -757.2], [4618.9, -763.9], [4615, -772.8], [4611.7, -780.6]], [[4615, -778.3], [4619.4, -779.4], [4622.2, -774.8], [4619.4, -772.8], [4617.8, -770.6], [4616.1, -774.4]], [[4620.6, -767.6], [4623.3, -766.3], [4625.6, -767.8], [4627, -763.9], [4627, -761.7], [4623.9, -760.6], [4621.7, -763.3]]], // the southern court with its two lawns
  [SLABS, [[4588.9, -818.3], [4591.7, -820], [4595.6, -818.9], [4597.8, -817.2], [4601.1, -815], [4603.9, -810.6], [4607.2, -806.1], [4609.2, -803.9], [4600.6, -802.2], [4596.7, -807.2], [4593.3, -812.2], [4590.6, -814.4]], [[4596.9, -811.7], [4600, -813.1], [4603.1, -809.4], [4603.1, -806.3], [4600, -805.6], [4598, -807.8]]], // the one in the north-west
  [DECK, [[4621.1, -826.7], [4625.6, -828.9], [4628.3, -824.4], [4623.3, -822.2]]], [BED, [[4623.4, -821.4], [4628.6, -823.9], [4631.7, -817.2], [4626.7, -814.4]]], // the northern one: a deck, shrubs behind it
  [PALE, [[4644.4, -799.2], [4646.1, -798.3], [4650.6, -792.8], [4656.7, -794.8], [4657.8, -791.7], [4651.7, -787.8], [4648.9, -790.6], [4646.1, -796.1]]], // the eastern one
];
export const LINES = [[BED, disc(4622.6, -769.9, 1.4)], [BED, disc(4594.1, -815.9, 2.1)]];
/** The goals stand 2 m inside the fence, at the short ends. */
export const BLOCKS = [...fence(PITCH, 3), ...goals([, , [[4912.0, -844.2], [4935.4, -858.6], [4921.5, -828.6]]])];
export const HEDGES = [[[5669.5, -1161], [5677.6, -1155.4], [5672.5, -1147]], [[5662.5, -1147.5], [5668, -1145.5], [5670.6, -1149]]];
export const GONE = [[5670, -1151, 4]]; // a plain box in the garden inside that hedge: lawn on the photo
