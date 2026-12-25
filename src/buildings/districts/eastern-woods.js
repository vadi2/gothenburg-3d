// East of Kallebäck and Mölndal, in the woods: two clubhouses by the football pitches, a works beside them, and a cottage. Outlines and heights from the map, roofs off the
// city's aerial photos of 2021 and 2025. Every wall is a guess, nobody can see them from the air.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#7d3a35', CLUB = '#7c5b50';
const tin = (walls, sheet, more) => ({ style: LAMELLA, walls, roof: 'gabled', sheet, pitch: 0.12, plain: 1, stack: 0, grounded: 1, ...more });

export const LOOKS = {
  woodsClub: tin(['#d8d5cb'], CLUB),
  woodsKiosk: tin(['#d8d5cb'], undefined, { roof: 'flat', felt: '#d9dad8', cap: '#d9dad8', noPlant: 1 }),
  woodsRed: tin(['#d5cdb4'], RED),
  woodsTank: tin(['#d5cdb4'], RED, { roof: 'flat', felt: RED, cap: RED, blind: 1, gable: '#d5cdb4', noPlant: 1 }), // round at both ends
  // A pale hall whose northern end is a little higher, under red sheet; a low brown part along its southern side.
  woodsWorks: {
    style: INDUSTRY, walls: ['#d5cdb4'], roof: 'flat', felt: '#b9aca4', cap: '#c9bfae', noPlant: 1,
    tower: [{ ring: [3695.6, -3635.1, 3717.9, -3636.6, 3716.8, -3654.6, 3694.4, -3653.2], h: 7.6, wall: '#d5cdb4', gable: '#d5cdb4', blind: 1, cap: RED, top: RED, noPlant: 1 }],
    works: [{ at: [3702.6, 3674.6, 3732.6, 3676.6, 3731.9, 3685.9, 3702, 3682], skin: 'brown', walls: 0.3 }],
  },
  woodsCottage: { style: WOOD, walls: ['#8b857a'], roof: 'flat', felt: '#a59b93', cap: '#a59b93', noPlant: 1, stack: 0 },
};

// Middle of each house on the map, x east and z south in metres, its look, height in decimetres and colour of the roof; the cottage's height is a guess: at 2.9 m, as in the data, the slope reached its eaves.
const HOUSES = [
  [3640.4, 3589.6, 'woodsClub', 54, 0, CLUB], [3649.2, 3632.7, 'woodsClub', 70, 0, CLUB], [3630.8, 3610.1, 'woodsKiosk'],
  [3714.2, 3661.6, 'woodsWorks'], [3686.9, 3671.7, 'woodsRed', 45, 0, RED], [3687.2, 3656.9, 'woodsRed', 26, 0, RED], [3676.3, 3716.5, 'woodsTank', 56, 0, RED],
  [3489.1, 2554.9, 'woodsCottage', 52, 1],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
