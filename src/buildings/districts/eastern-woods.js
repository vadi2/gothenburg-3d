// East of Kallebäck and Mölndal, in the woods: two clubhouses by the football pitches, the smaller houses of a works beside them, and a cottage. Outlines and heights from the map, roofs off the
// city's aerial photos of 2021 and 2025. Every wall is a guess, nobody can see them from the air.
import { LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#a5443f';
const tin = (walls, sheet, more) => ({ style: LAMELLA, walls, roof: 'gabled', sheet, pitch: 0.12, plain: 1, stack: 0, grounded: 1, ...more });

export const LOOKS = {
  woodsClub: tin(['#d8d5cb'], '#8d6a60'),
  woodsKiosk: tin(['#d8d5cb'], undefined, { roof: 'flat', felt: '#d9dad8', cap: '#d9dad8', noPlant: 1 }),
  woodsRed: tin(['#d5cdb4'], RED),
  woodsTank: tin(['#d5cdb4'], RED, { roof: 'flat', felt: RED, cap: RED, blind: 1, gable: '#d5cdb4', noPlant: 1 }), // round at both ends
  woodsCottage: { style: WOOD, walls: ['#8b857a'], roof: 'flat', felt: '#a59b93', cap: '#a59b93', noPlant: 1, stack: 0 },
};

// Middle of each house on the map, x east and z south in metres, its look; the cottage's height in decimetres is a guess: at 2.9 m, as in the data, the slope reached its eaves.
const HOUSES = [
  [3640.4, 3589.6, 'woodsClub'], [3649.2, 3632.7, 'woodsClub'], [3630.8, 3610.1, 'woodsKiosk'],
  [3686.9, 3671.7, 'woodsRed'], [3687.2, 3656.9, 'woodsRed'], [3676.3, 3716.5, 'woodsTank'],
  [3489.1, 2554.9, 'woodsCottage', 52, 1],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
