// The house of three copper wings in the south of Sahlgrenska, cut in pipeline/blocks/sahlgrenska_south.py. Read off the city's aerial photos
// of 2021 to 2025: red brick shows under the dark upper floor and in the walls that lean into the picture; docs/reference/sahlgrenska-life.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const brick = (more) => ({ style: LAMELLA, walls: ['#8f5d4c'], brick: 1, plain: 1, ...more });
const low = (deck, cap) => brick({ roof: 'flat', deck: [deck], cap, board: 0.4 });

export const LOOKS = {
  ssWing: brick({ roof: 'gabled', pitch: 0.2, eaves: 0.35, sheet: '#98b8b0' }),
  ssLow: low('#8c8d90', '#a9abac'),
  ssRim: low('#e2ddd3', '#cbc7bd'), // round three sides of the hall by the street
  ssUpper: low('#5d6266', '#4b4f51'),
  ssEntrance: low('#7d6560', '#6b5650'),
};

// Middle of each part on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-178.4, 2752.7, 'ssWing'], [-168.5, 2800.8, 'ssWing'], [-199.7, 2789.3, 'ssRim'], [-197.1, 2788.1, 'ssWing'],
  [-168.3, 2769.3, 'ssLow'], [-163.8, 2772.7, 'ssUpper'], [-202.7, 2769.1, 'ssEntrance'],
];

/** Sets the look of the parts above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
