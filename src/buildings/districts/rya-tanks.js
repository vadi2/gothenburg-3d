// The tank farm of Rya beyond the western edge, x -4910 to -4500, z 465 to 870: a workshop, a high plant and small houses between the tanks. Outlines and heights are surveyed, roofs read off the city's aerial photo of 2025; the walls
// are a guess, docs/reference/rya.md. Tanks, spheres and pipes: src/features/rya-tanks.js.
import { INDUSTRY } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt, more) => hall(wall, felt, { blind: 1, gable: wall, ...more });
const PALE = '#d3d5cf', GREY = '#9aa3a6';

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('ryat', [
  [-4795.2, 720.8, hall(PALE, '#a3a6a3')], [-4798.1, 769.5, hall(PALE, '#9b9d9d')], [-4784.3, 759.1, blind(GREY, '#9ba5a7')], // the long workshop
  ...all(blind(GREY, '#6b7a84'), [[-4600.4, 796.5], [-4596.4, 775.7]]), // the high plant
  [-4596.1, 697.8, hall(GREY, '#525f68')], [-4624.2, 716.5, hall(GREY, '#54636b')], [-4536.9, 606.5, blind(GREY, '#66757f')], [-4823.6, 819.7, blind(PALE, '#8b9aa3')],
  ...all(blind(PALE, '#bcbfb9'), [[-4870.8, 584.5], [-4884.5, 637], [-4650.1, 825], [-4845.4, 649.1]]), ...all(blind(GREY, '#66727c'), [[-4532.2, 636.6], [-4663.8, 566.9], [-4900.8, 836.4]]),
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
