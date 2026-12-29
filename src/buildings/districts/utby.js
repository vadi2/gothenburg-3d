// Beyond the north-eastern edge of the map, x from 4500, north of the railway: the city's plant for burning waste at Sävenäs and the works west of it (T56). The villas of Utby north of the river only get their paint here.
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js. Chimney, ducts, conveyor and the pattern on the plant's southern wall: src/features/savenas-waste.js.
// Heights are surveyed, roofs and what stands on them are read off the city's aerial photo of 2025 (CC0); the walls of the plant are off photographs in the city's papers for its new plan, those of the works a guess: docs/reference/savenas-utby.md.
import { INDUSTRY, MODERN } from '../styles.js';
import { PAINT, WHITE } from './grimmered.js';
import { all, boxMiddle, nameLooks, settleHouses } from './settle.js';

const TURN = [0.994, 0.11]; // the plant's long walls run 6 degrees off the axes
/** A box on one of its roofs: middle, width along those walls, depth, height; `rows` of them behind one another. */
const box = (x, z, w, d, h, skin, more) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [x + (u * w * TURN[0] + v * d * TURN[1]) / 2, z + (v * d * TURN[0] - u * w * TURN[1]) / 2]), skin, walls: h, ...more });
const flat = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const ridged = (wall, sheet, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', tiles: 1, sheet, pitch: 0.1, span: 60, ...more });
/** The plant: sheet without a window, a pale edge. */
const plant = (wall, felt, more) => flat(wall, felt, { blind: 1, gable: wall, cap: '#d5d8d6', board: 0.5, ...more });
const office = (wall, felt, more) => ({ style: MODERN, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const PALE = '#c6cac9', GREY = '#a4aaab', SHEET = '#dcdfdd', FELT = '#626d74';

// Middle of each house (x east, z south, metres) and its look
export const { LOOKS, named: HOUSES } = nameLooks('utby', [
  // The plant, from the railway to the street: offices and workshops, the boiler house, the filters, the furnaces, the bunker under its row of fins, the hall where the lorries tip
  [5052.1, -2699.7, plant(PALE, '#747d82', { works: [box(5044, -2704, 3, 9, 1.6, 'steel'), box(5059, -2703, 6, 8, 1.2, 'slate')] })], [5119.4, -2707.1, plant(GREY, FELT)], [5179.6, -2722.6, plant(SHEET, FELT)], [5026.6, -2690.9, plant(PALE, FELT)],
  [5050.1, -2728.7, plant(PALE, '#6a757c', { works: [0, 1, 2].map((i) => box(5042.5 + i * 6.6, -2727.4, 3.6, 9, 2.4, 'white')) })],
  [5082.8, -2754.9, plant('#cfd3d2', '#6b767c', { works: [box(5074, -2762, 3, 8, 2, 'steel'), box(5085, -2763, 3, 8, 2, 'steel'), box(5072, -2757, 6, 4, 2.6, 'slate'), box(5092, -2758, 7, 4, 2.6, 'slate')] })],
  [5048.9, -2752.1, plant(GREY, FELT)], ...all(plant('#e2e3df', '#dcdbd2'), [[5076.8, -2726.7], [5093, -2728.6], [5136.5, -2748.2], [5151.1, -2731.5]]),
  [5128.7, -2763.7, plant(PALE, '#6f797e', { works: [box(5112, -2762, 3, 9, 2, 'pale'), box(5126, -2760, 4, 5, 1.6, 'pale'), box(5140, -2764, 3, 10, 2.4, 'steel')] })], [5164.9, -2767.4, plant(PALE, FELT)],
  [5114, -2783.8, plant(PALE, '#68747c', { works: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => box(5104 + i * 5.2, -2785.6 - i * 0.57, 1.1, 16.2, 1.5, i % 3 ? 'pale' : 'steel')) })],
  [5118.8, -2807.1, plant(SHEET, '#5b676e')], ...all(plant(GREY, '#7f8a8c'), [[5152.2, -2746.2], [5158.5, -2745.2]]), ...all(plant(PALE, FELT), [[5116.7, -2743.8], [5124, -2746.1], [5173.3, -2749.6], [5178, -2815.2], [5046.9, -2754.2], [5039.1, -2774.3]]),
  // ... across the street, where ash is washed, and the houses by the scales
  [5105.1, -2872.2, plant(GREY, '#5f6a70')], [5144.6, -2866.8, plant(PALE, '#5f6a70')], [5169.4, -2837.6, office(PALE, '#6a757c')], ...all(plant(GREY, FELT), [[5162.1, -2885.2], [5130.2, -2882.8], [5169.8, -2877.6], [5173.6, -2854.3], [5101.6, -2855.1]]),
  [5016.6, -2781, office(GREY, FELT)], [4995.4, -2782.8, office(GREY, '#66727a')], [5192.4, -2814.3, flat(GREY, '#6d787e')], [5193.9, -2735.5, flat('#8b9496', '#6d787e')], [5205.9, -2732, flat(PALE, '#b4b9b8')], [4974.5, -2775.4, flat(SHEET, '#c9cfca')],
  [5011.9, -2854.7, flat('#8d7a68', '#5e564e')], [4989.9, -2847.8, flat(GREY, '#4d585e')], [5052.1, -2887, flat(SHEET, '#dfe2da')], [4933.6, -2716.7, flat('#8d979c', '#717c82')], [4978.8, -2716.4, flat('#8d979c', '#717c82')],
  // Works along the street towards the city, north of it and south of it
  [4500.5, -2677.5, ridged('#8d979c', '#4d5961')], [4620.4, -2737, flat('#a9adaa', '#66727a', { cap: '#8d5a4c', board: 0.5 })], [4597.8, -2780, flat('#8d979c', '#59656d')], [4591.3, -2793.8, flat(SHEET, '#a9aeac')],
  [4687.1, -2790, ridged('#6f7a80', '#47525a')], [4659.4, -2780.7, flat('#6f7a80', '#47525a')], [4703.9, -2741.6, flat('#9da3a2', '#66727a')], [4699.6, -2765.8, flat('#8d979c', '#59656d')],
  [4775.3, -2760.7, office('#b9aa94', '#6a7579')], [4760.1, -2769.5, flat('#8d979c', '#4f5b62')], [4805.9, -2773.2, office('#a7aba8', '#66727a')],
  [4830.4, -2717.3, flat('#9a7a66', '#69757c', { brick: 1 })], [4884.5, -2723.3, ridged('#8d979c', '#57636b')], [4891.6, -2702.2, ridged(SHEET, '#e3e7e3', { pitch: 0.05 })],
  [4671.4, -2658.2, flat('#a4a8a6', '#707b81')], [4663.7, -2614.8, flat('#a4a8a6', '#707b81')], [4721.9, -2630.2, ridged('#c3c0b4', '#e2e0d2', { pitch: 0.06 })], [4606.1, -2614.1, ridged(SHEET, '#e6eae9', { pitch: 0.22 })], [4625.8, -2571, ridged(PALE, '#b4bbc0', { pitch: 0.12 })],
  ...all(flat('#8d979c', '#7f8a8e'), [[4925, -2670], [4954.7, -2673.4], [4977.6, -2675.2]]),
  // Partille, beyond the photo: walls, roofs and the 7.5 m are a guess, for what the map only has outlines of
  ...[[5252.8, -2777.3], [5307.7, -2807.5], [5333.8, -2813.5], [5364.7, -2888.1], [5376.2, -2824.2], [5402.3, -2830], [5436.8, -2898.2], [5464.4, -2897.1], [5495.1, -2899.4], [5522.4, -2904.1], [5579.9, -2845.7], [5665.8, -2895.4], [5691.4, -2706.2], [5705.7, -2659.2],
    [5733.5, -2922.1], [5739.3, -2856.4], [5798.7, -2933.2]].map(([x, z], i) => [x, z, i % 3 ? flat(['#a4a8a6', PALE, '#8d979c'][i % 4 % 3], [FELT, '#7f8a8e'][i % 2]) : ridged(SHEET, '#9aa4a8', { pitch: 0.08 }), 75]),
]);

// Utby, north of this z: on a photograph over the plant about four villas in five are white or cream, one in eight is yellow, a few are blue, grey or red. Which one has which colour is a guess.
const RIVER = -2850, WEST = 4500;
const PAINTS = [...WHITE, ...WHITE, ...WHITE, ...WHITE, ...PAINT.cream, ...PAINT.cream, ...PAINT.yellow, PAINT.yellow[1], PAINT.blue[0], PAINT.grey[0], PAINT.red[0]];

export function settle(buildings) {
  for (const b of buildings) {
    if (b.c !== 'detached' && b.c !== 'annexe') continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x > WEST && z < RIVER) b.fc ??= b.c === 'annexe' ? WHITE[0] : PAINTS[Math.round(x * 7 - z * 13) % PAINTS.length];
  }
  return settleHouses(buildings, HOUSES, LOOKS);
}
