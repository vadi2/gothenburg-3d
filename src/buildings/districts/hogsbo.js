// Högsbo, 1958 to 1965: nine-floor slabs in yellow brick with green copper on Marklandsgatan, and Pennygången, a low wall of houses along
// the hilltop in level bands of pale concrete and ochre sheet. From the city museum's book, see docs/reference/suburbs.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const COPPER = '#8ba494';

export const LOOKS = {
  marklands: { style: LAMELLA, walls: ['#a38f69'], brick: 1, roof: 'flat', cap: COPPER, felt: '#5f7468', board: 0.7, balcony: { cols: [COPPER], every: 2, long: 1 } },
  // Partly clad anew since: the same brick, plainer fronts.
  marklandsNew: { style: LAMELLA, walls: ['#ab9875', '#a08d6c'], brick: 1, roof: 'flat', cap: '#6f7f7a', felt: '#4a4e52', board: 0.5, balcony: { cols: ['#c9ccc6'], every: 2, long: 1 } },
  pennygangen: { style: LAMELLA, walls: ['#b3b1a9'], roof: 'flat', cap: '#35383b', felt: '#3b3e42', board: 0.22, bands: { col: '#9d825f', from: 0.2, to: 0.76 }, plain: 1,
    penny: { frame: '#b0803f', white: '#e6e5e0', sheet: '#c3c3bd', hatch: '#937a5a', seam: '#7d6748', pipe: '#26292b' } },
  hogsboSchool: { style: LAMELLA, walls: ['#a8946c'], brick: 1, roof: 'flat', cap: COPPER, board: 0.4, plain: 1 },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-1926, 3722, 'marklands'], [-2020, 3759, 'marklands'],
  [-1902, 3819, 'marklandsNew'], [-1849, 3902, 'marklandsNew'], [-1809, 3987, 'marklandsNew'], [-1775, 4082, 'marklandsNew'],
  [-1924, 4045, 'hogsboSchool'],
  [-3138, 3717, 'pennygangen'], [-3058, 3732, 'pennygangen'], [-2977, 3746, 'pennygangen'], [-2897, 3760, 'pennygangen'],
  [-3013, 3623, 'pennygangen'], [-3043, 3572, 'pennygangen'], [-3083, 3579, 'pennygangen'], [-2871, 3631, 'pennygangen'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
