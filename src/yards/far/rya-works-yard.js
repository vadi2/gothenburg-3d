// The contractors' yard in Rya between the wood and the ramp from the motorway, x -5535 to -5290, z -120 to 90, round the yellow hall at (-5340, 24) and the white one at (-5426, -19) (T61; what lies north of z 0 is ground of T66).
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about a metre; heights are guesses. The houses are in pipeline/works-west.json. Format as in ../far.js.
import { container, cores } from '../stacks.js';

const GRAVEL = '#7f7a70', GREY = '#807c75';
export const COURTS = [
  [GRAVEL, [[-5533, -85], [-5509, -98], [-5471, -106], [-5436, -115.5], [-5418, -120], [-5340, -120], [-5338, -100], [-5374, -76], [-5384, -56], [-5405, -54], [-5420, -42], [-5433, -38], [-5438, -24], [-5440, -20], [-5408, -7], [-5404, 13], [-5415.5, 17.5], [-5435.5, 19], [-5464.5, 5], [-5475.5, -1], [-5502, -23], [-5502, -35], [-5512, -51], [-5523, -68]]],
  [GREY, [[-5408, -7], [-5396.7, 0], [-5395.5, -9], [-5390, -15.5], [-5389, -40], [-5378, -44.5], [-5369, -42], [-5366.7, -55.5], [-5346.7, -55.5], [-5338, -67], [-5322, -31], [-5315.5, -22], [-5300, -7], [-5295.5, 4.5], [-5302, 37], [-5293, 49], [-5306.7, 64.5], [-5329, 80], [-5338, 88], [-5353, 84.5], [-5371, 80], [-5384, 53], [-5376, 36], [-5404, 13]]],
];

const RUST = '#8a5136', BLUE = '#4f7fae', WHITE = '#d9dad6', DARK = '#34383b', YELLOW = '#d8b428', STONE = '#a7a49b';
const PAINT = [RUST, '#7a4630', RUST, BLUE, '#9a6a48'];
/** `n` skips, packs or pallets from one place to another, as GOODS, in the colours of the list by turns. */
const row = (kind, x0, z0, x1, z1, n, [long, wide], turn, colours) => Array.from({ length: n }, (_, i) => [kind, x0 + ((x1 - x0) * i) / (n - 1), z0 + ((z1 - z0) * i) / (n - 1), turn + 2 * ((i % 3) - 1), colours[(i * 3 + n) % colours.length], long, wide]);
const SKIP = [5.8, 2.3], PALLET = [1.3, 1];
export const GOODS = [
  // Skips in rows at the foot of the yard, and along its western edge
  ...row('skip', -5457.5, -3.5, -5436.5, 1.5, 8, SKIP, 68, PAINT),
  ...row('skip', -5460, 3.2, -5438.5, 8.5, 8, SKIP, 68, PAINT),
  ...row('skip', -5443.5, 13.4, -5417, 12.6, 9, SKIP, 74, PAINT),
  ...row('skip', -5477, -10.5, -5463, -3.6, 4, SKIP, 66, PAINT),
  ...row('skip', -5498.5, -29, -5485, -17.5, 4, [6.5, 2.6], 55, ['#8d8980', '#6f655a']),
  // The bays at the top, walled with blocks of concrete, and what is sorted there
  ...row('skip', -5494, -79.5, -5476, -70.5, 6, SKIP, 60, [RUST, WHITE, BLUE]),
  ...row('skip', -5438, -97, -5434, -85, 4, SKIP, 70, [RUST, DARK]),
  ...row('skip', -5444, -80, -5438, -84, 3, SKIP, 62, [BLUE, RUST]),
  // Stacks for the scaffolders and pipe layers round the loop
  ...row('timber', -5366, -50, -5363, -41, 3, [6, 2], 75, ['#a2693e']),
  ...row('skip', -5345.5, -36, -5344, -32, 2, [3, 1.6], 70, [YELLOW]),
  ...row('pallets', -5387, -34, -5387, -16, 7, PALLET, 0, [STONE, '#b08d5b', WHITE]),
  ...row('pallets', -5382, -34, -5382, -16, 7, PALLET, 0, [STONE, WHITE, '#b08d5b']),
  ...row('pallets', -5367, -18.5, -5349, -17.5, 6, PALLET, 2, ['#a5764c', '#8a5b45']),
  ...row('pallets', -5397, -9, -5391, -4, 4, PALLET, 30, [STONE]),
  ...row('pallets', -5400, 6, -5392, 9, 5, PALLET, -15, [STONE]),
  ...row('skip', -5315, -1.5, -5307, 0.5, 3, [7, 2.2], 82, [RUST, '#6a6a62']),
  // The yard south of the lane
  ...row('timber', -5368, 41, -5350, 46, 8, [6.5, 1.5], 72, ['#7ba07f', WHITE, '#8d938c', STONE]),
  ...row('skip', -5344, 45.5, -5338, 47.5, 2, [6, 2], -10, ['#8c8f8d']),
];
export const BLOCKS = [
  // The bays at the top, walled with blocks of concrete, and what is sorted there
  [-5499, -87, 9, 3, 2.6, 50, '#5b5650'],
  [-5488, -91.5, 7, 2.6, 2.2, -30, RUST],
  [-5472, -82, 15, 5.5, 3.6, -37, '#b5714f'],
  container(-5464.6, -98.5, 0, RUST),
  container(-5464.6, -94, 0, DARK),
  container(-5454.5, -99, -8, BLUE),
  container(-5526, -73.5, -10, DARK),
  container(-5463, -46, 60, '#7d6a58'),
  // Stacks for the scaffolders and pipe layers round the loop
  [-5353.6, -48, 12.5, 8, 1.8, 88, DARK],
  [-5334.8, -36.5, 12, 3.6, 1.1, -63, DARK],
  [-5360.2, -35.2, 15, 1.6, 1.3, -4, '#a03a33'],
  [-5384, -39, 9, 2.5, 2.6, 0, '#8f3e36'],
  [-5360, -5.6, 15, 6.5, 3, -3, '#9c8046'],
  [-5345.8, -5.4, 11, 5.6, 2.8, -3, '#b9bab6'],
  [-5356.5, 12.6, 6, 2.4, 2.6, -10, YELLOW],
  container(-5348, 16.2, -12, YELLOW),
  container(-5340, 17.6, -12, YELLOW),
  container(-5328.6, 7.4, 62, BLUE),
  container(-5326, 10, 62, WHITE),
  [-5301.5, -4, 9, 3, 1.4, 5, YELLOW],
  [-5307, 27, 17, 4, 2, 78, '#77736b'],
  // The yard south of the lane
  container(-5342, 51.2, -8, '#b5533a'),
  container(-5334.6, 51.8, -5, WHITE),
  container(-5320.4, 49.6, 85, BLUE),
  container(-5316.6, 49.4, 85, '#77736b'),
  container(-5311, 63.4, 35, BLUE),
  container(-5315.5, 66, 35, DARK),
  container(-5332, 80.5, -60, '#8a6a4c'),
  ...cores(GOODS),
];
export const HEAPS = [
  // Rubble and crushed rock north of the white hall
  [-5427, -56, 11, 8, 4, 30, '#8c887f'], [-5393, -66, 9, 7, 4, 10, '#6d675e'], [-5418, -87, 8, 6, 3, 60, '#857a6d'], [-5362, -96, 15, 9, 4.5, 20, '#8f9294'], [-5390, -88, 6, 5, 2.5, 0, '#7f7468'], [-5346, -108, 9, 6, 3, 40, '#9a958c'],
  [-5482, -53, 9, 4, 1.8, -30, '#857b70'], [-5450, -71, 8, 5, 2.4, 0, '#98938a'], [-5527, -85, 7, 5, 2.4, 0, '#8d8a84'],
  [-5449, -88, 6, 4, 1.8, -20, ['#cfcfc8', '#9aa4a3', '#b7a58d']], [-5358, -25, 6, 2.5, 0.9, 0, '#8a8983'],
];
export const LORRIES = [
  [-5508, -75.5, -5505.4, -65.4, '#e4e6e5', '#7b4a36'], [-5503.2, -61.6, -5497.4, -53.2, '#e4e6e5', '#8f918f'], [-5495.6, -52.8, -5487.6, -45.6, '#3d6ea8', '#dfe1df'], [-5462, -37.6, -5454.6, -27.4, '#3d6ea8', '#6d5a4c'], [-5470, -26.5, -5461, -18.5, '#3d6ea8', '#8a5136'],
  [-5376, 60.5, -5370, 74.5, '#e4e6e5', '#dcdedd'],
];
export const ROWS = [[-5422.5, -7.8, -5412.5, -3.2, 5, 55, 100]];
/** One car each: where it stands, and a point ahead of it. */
export const KERBS = [[-5436.5, -16.5, -5432.6, -14.6], [-5435, -12.6, -5431, -10.8], [-5408.6, -1.6, -5406.4, -5], [-5411, 2.4, -5408.6, -1], [-5406, 2.6, -5403.6, -0.8]].map((car) => [...car, 1, 100]);
/** Trees that would stand among the goods, where the photo has none. */
export const FELLED = [[-5456.5, -81.5], [-5439.5, -70.5], [-5333.5, -34.5], [-5361.5, 1.5], [-5346.5, 0.5]];
