// The refinery of Rya beyond the western edge, x -5400 to -4910, z 600 to 845: control house, halls, sheds and huts between the plants. Outlines are traced on the city's aerial photo of 2025, roofs read off it;
// heights by their shadows, the walls are a guess, docs/reference/rya.md. The plants themselves: src/features/rya-refinery.js.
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
  [-5142.4, 627.5, blind(GREY, '#5a6c7e')], [-5137.3, 663.8, blind(PALE, '#a8afb1')], [-5137.3, 677.8, blind(PALE, '#929da2')], [-5175.8, 814.8, hall(PALE, '#61707c')], [-5227.8, 815, blind(GREY, '#8b9fa6')], [-5211, 794, blind('#a08a80', '#a08883')], [-5275.3, 734, blind(PALE, '#b4c1be')],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
