// The houses of pipeline/blocks/bjorkekarr_villas_east.py: eleven villas at the edge of Björkekärr under pitched tiles, each with a low, dark garage and passage beside it (T56).
// Roofs and the solar cells on three of them are read off the city's aerial photo of 2025 (CC0). The pale boards are a guess: from above only a white gable shows here and there.
import { WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const villa = (felt, cells) => ({ style: WOOD, walls: ['#e8e2d2'], roof: 'gabled', pitch: 0.75, felt, cells });
const annex = { style: WOOD, walls: ['#d9d4c6'], roof: 'flat', felt: '#5b656c', plain: 1, noPlant: 1 };
/** Solar cells on the slope above the eaves `p` to `q`, `s` the corner across the ridge from `p`: from where to where along the eaves and up to the other side, in parts. */
const slope = (p, q, s, [u0, u1], [v0, v1], cols) => {
  const at = (u, v) => [0, 1].map((k) => p[k] + (q[k] - p[k]) * u + (s[k] - p[k]) * v);
  return { at: [at(u1, v0), at(u0, v0), at(u0, v1), at(u1, v1)], rows: 3, cols, fill: [0.97, 0.96] };
};

// Middle of each house (x east, z south, metres) and its look, from north to south.
export const { LOOKS, named } = nameLooks('bjVillaEast', [
  [4502.4, -946.6, villa('#d2824c')], [4523.6, -952.5, villa('#d2824c')], [4538.4, -927.8, villa('#cf9c74')],
  [4509.1, -913.1, villa('#d2824c', [slope([4507.8, -905.5], [4502.7, -917.3], [4515.6, -908.9], [0.04, 0.96], [0.07, 0.44], 7)])],
  [4549.7, -909.1, villa('#b98f68')], [4522.9, -893.4, villa('#ab5a43')], [4568.4, -890.3, villa('#cf8557')],
  [4537.9, -875.1, villa('#d2824c', [slope([4536.6, -867.5], [4531.5, -879.4], [4544.4, -870.8], [0.04, 0.9], [0.14, 0.44], 7)])],
  [4562.8, -862.6, villa('#c8794a', [slope([4569, -867.2], [4564.6, -855.1], [4560.9, -870.2], [0.12, 0.95], [0.08, 0.44], 7), slope([4556.6, -858.4], [4560.9, -870.2], [4564.6, -855.1], [0.05, 0.88], [0.08, 0.44], 7)])],
  [4521.6, -852.3, villa('#b5814f')], [4551, -837, villa('#c07a50')],
  ...[[4502.8, -936.4], [4523.9, -942.2], [4530.4, -923.1], [4502.3, -918.3], [4538.8, -906.5], [4516.8, -899.5], [4556.9, -889.1], [4534.4, -883.1], [4562.7, -871.4], [4526.1, -860.8], [4554.2, -845.6]].map((at) => [...at, annex]),
]);
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
