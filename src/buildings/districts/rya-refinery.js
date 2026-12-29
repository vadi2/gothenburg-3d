// The refinery of Rya beyond the western edge, x -5400 to -4910, z 442 to 845: offices and workshops in the north, control house, halls, sheds and huts between the plants. Outlines are traced on the city's aerial photo of 2025, roofs read off it;
// heights by their shadows, the walls are a guess, docs/reference/rya.md. The houses are in public/data/far-houses.json, as they stand beyond the height grid of the city. The plants themselves: src/features/rya-refinery.js.
import { INDUSTRY } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt, more) => hall(wall, felt, { blind: 1, gable: wall, ...more });
const PALE = '#d3d5cf', GREY = '#9aa3a6', WHITE = '#e4e6e3';

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('ryaf', [
  ...all(blind(WHITE, '#e3e8e6'), [[-5000.8, 631.9], [-4980.8, 652.2], [-5299.5, 773], [-5351, 808]]), // tents and white halls
  ...all(hall(GREY, '#54636d'), [[-5037.8, 629.8], [-5072.3, 827.5], [-5073.8, 814.8], [-5167.5, 797], [-5230.3, 794.3], [-5275.5, 788.8]]), ...all(blind(GREY, '#7f898f'), [[-4915.5, 634.5], [-4914.4, 660.5], [-5104.4, 679.3]]),
  ...all(hall(PALE, '#bcbfb6'), [[-5167.4, 623.5], [-5170.2, 662.5]]), // the control house and the one behind it
  [-5142.4, 627.5, blind(GREY, '#5a6c7e')], [-5137.3, 663.8, blind(PALE, '#a8afb1')], [-5137.3, 677.8, blind(PALE, '#929da2')], [-5175.8, 814.8, hall(PALE, '#61707c')], [-5227.8, 815, blind(GREY, '#8b9fa6')], ...all(hall(GREY, '#5d6367'), [[-5228.3, 760.3], [-5256.4, 759.5], [-5378.5, 442.8]]), [-4916.7, 837.8, blind(PALE, '#cfd0c8')], [-4931.3, 834.9, blind(WHITE, '#dfe3e2')], [-4931.9, 839.4, blind(GREY, '#87909a')], // by the plants, and beside the track
  [-5211, 794, blind('#a08a80', '#a08883')], [-5275.3, 734, blind(PALE, '#b4c1be')],
  // North of the great field of pipes: offices, workshops, stores
  ...all(hall(PALE, '#66747d'), [[-5163.8, 460.2], [-5170.5, 482.2], [-5156.7, 482], [-5142.2, 498.3], [-5152.9, 525.8]]), // the offices round their lawn
  ...all(hall(GREY, '#6d7e8b'), [[-5213.3, 465.5], [-5259.3, 463.5], [-5300.3, 520.3], [-5259.8, 522.8], [-5324.8, 568.4], [-5130, 552.1], [-5125.9, 459]]), [-5319.5, 452.5, blind(GREY, '#9aabb5')], [-5308.3, 466.3, blind(GREY, '#a3b8bd')], [-5335.3, 513.3, blind(GREY, '#628195')],
  ...all(blind(WHITE, '#e4e8e5'), [[-5243.8, 454.2], [-5334.9, 498], [-5348.6, 495.8], [-5377, 558.3], [-5283.5, 547.5], [-5122.5, 488.3], [-5204.2, 508.2], [-5107.7, 551.9], [-5124.7, 526.5], [-5102.1, 493.5]]),
  ...all(blind(GREY, '#6a7a84'), [[-5379.5, 480.4], [-5353.5, 485.5], [-5295.5, 500.5], [-5308.9, 503.9], [-5308, 539.5], [-5104.5, 511], [-5091.2, 541.2], [-5234.8, 559.2]]),
  [-5325, 552.8, blind('#8f5f4e', '#8a5a48')], [-5321.3, 541.3, blind('#8f5f4e', '#989692')], [-5171.3, 581.1, blind('#7c5a50', '#3e4e5a')],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
