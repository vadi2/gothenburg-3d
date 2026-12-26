// The western part of the refinery of Rya beyond the edge of the map, x -5760 to -5398: filter houses by the basins, halls, stores and sheds. Outlines are traced on the city's aerial photo of 2025, roofs read off it;
// heights of the white halls by their shadows; the other heights and the walls are a guess, docs/reference/rya.md. The houses are in public/data/far-houses.json; the tanks, basins and pipes: src/features/rya-west.js.
import { INDUSTRY } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt, more) => hall(wall, felt, { blind: 1, gable: wall, ...more });
const PALE = '#d3d5cf', GREY = '#9aa3a6', WHITE = '#e4e6e3';

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('ryaWest', [
  ...all(blind(WHITE, '#e9edeb'), [[-5488, 803.5], [-5427.3, 665], [-5728, 762.3], [-5416.3, 723.9]]), // the white halls and the tent
  ...all(hall(PALE, '#c5d1ce'), [[-5650.2, 792.8], [-5601.8, 794]]), [-5548.2, 799.8, hall(PALE, '#b5b8b4')], // between the basins
  [-5553.8, 718.3, blind(PALE, '#bac5bd')], ...all(hall(GREY, '#4b5a65'), [[-5570.5, 735.9], [-5569.4, 751.5]]),
  [-5521.3, 798.5, blind('#a5a49c', '#7795a3')], // a basin under a lid
  ...all(blind(GREY, '#6d7e8a'), [[-5403.3, 673.5], [-5503.3, 801.3], [-5393.4, 714.3]]), ...all(blind(GREY, '#4f5f6c'), [[-5414.9, 709.9], [-5427, 723.2], [-5440.8, 813.3]]),
  [-5471.8, 648.5, blind(PALE, '#d9ddd7')], [-5440.1, 733.7, blind('#5b87a0', '#4884a1')], [-5604.6, 755, blind('#1f7a62', '#23977a')],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
