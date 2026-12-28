// The lorry stop by the roundabout of Rya, x -5722 to -5636, z 0 to 80 (T61): lanes between pumps, lorries that fill up, huts and heaps at the edges. Its asphalt is in rya-rest-ground.js, the houses in pipeline/far/rya-rest.json.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south; heights are guesses. Format as in ../far.js.
export const STRIPS = [[[[-5722, 11], [-5664, 11], [-5664, 63], [-5703, 63], [-5722, 44]]]]; // under the lines, which would float over the asphalt of the yard

const PAINT = '#d9dbd4', WIDE = 0.075, STEP = 0.93; // m: half a line, from one bar of the crossing to the next
const line = (x0, z0, x1, z1) => [PAINT, [[x0, z0 - WIDE], [x1, z1 - WIDE], [x1, z1 + WIDE], [x0, z0 + WIDE]]];
export const LINES = [
  ...[[-5696, 16.5, -5669, 13.8], [-5690, 27, -5666, 24], [-5688, 32.5, -5669, 31], [-5692, 39, -5671, 36.8], [-5695, 42.5, -5669, 41.6], [-5697, 57, -5674, 54.5], [-5697, 60.3, -5674, 58]].map((ends) => line(...ends)),
  ...Array.from({ length: 28 }, (_, i) => -5720.5 + i * STEP).map((x) => [PAINT, [[x, 37.3], [x + 0.45, 37.3], [x + 0.75, 38.7], [x + 0.3, 38.7]]]), // the crossing from the shop
];

const RED = '#a8382f', PUMPS = [
  [-5685, 18], [-5683.5, 18], [-5676, 17.5], [-5678.5, 26.5], [-5688.5, 36.5], [-5686.5, 36], [-5681.8, 36], [-5679.5, 35.5], [-5678, 35.5],
  [-5689.5, 45], [-5685.5, 45], [-5683, 45.5], [-5680.5, 44.5], [-5691, 54.3], [-5689, 54], [-5686, 54], [-5681, 53.5], [-5680, 53.3],
];
export const BLOCKS = [
  ...PUMPS.flatMap(([x, z], i) => [[x, z, 0.9, 0.5, 1.7, 4, i % 3 === 1 ? '#dfe0dc' : RED], [x, z, 1, 0.6, 0.25, 4, '#3b3f42', 1.7]]),
  ...[[-5686, 36.1, 9], [-5685.5, 45.1, 11], [-5685.5, 53.9, 12.5]].map(([x, z, long]) => [x, z, long, 1.2, 0.2, 2, '#9b9a94']), // the islands the pumps stand on
  [-5691, 4.6, 5.6, 4.6, 2.8, 0, '#6f7476'], [-5684.8, 4, 3, 5, 2.4, 0, '#7e8284'], [-5675.5, 4, 5.8, 5, 3, 2, '#e3e4e0'], [-5718, 7, 3.4, 4.6, 2.8, 0, '#4d565c'], // huts inside the fence, and the booth at the gate
];
export const LORRIES = [
  [-5699, 25, -5683, 24, '#e4e6e5', '#e9ebe8'], [-5700, 35, -5684, 34, '#2f5d86', '#e9ebe8'], [-5667, 27, -5683, 30, '#e4e6e5', '#4f8a5c'], [-5670, 45, -5686, 48, '#e4e6e5', '#3f6b9c'], [-5702, 52.3, -5686, 51.5, '#e4e6e5', '#c0614a'],
  [-5679, 20.5, -5689, 21.5, '#a8382f'],
];
export const HEAPS = [[-5656, 4.6, 1.9, 2, 1.1, 0, '#a08562'], [-5652, 5.6, 2, 2.2, 1.4, 20, '#7d7f80'], [-5649.4, 10, 2.4, 1.6, 1.2, 0, '#85878a'], [-5647.5, 17, 2.3, 2.2, 1.4, 0, '#77797b']]; // sand and grit
export const GOODS = [['skip', -5641, 65.5, 2, '#3f7a4a', 6, 2.4]];
