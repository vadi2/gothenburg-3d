// The university on Medicinareberget and at Guldhedsgatan: what the tables of Änggården and Sahlgrenska leave out. Roofs, and the colour of the walls that
// lean into the picture, are read off the city's aerial photos of 2021 and 2025. See docs/reference/medicinareberget.md.
import { LAMELLA, MODERN } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const COPPER = '#8db5a6', FELT = '#5b605f';
const brick = (wall, deck, cap, more) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, sober: 1, roof: 'flat', deck: [deck], cap, board: 0.4, ...more });
const later = (wall, seed, deck, cap, more) => ({ style: MODERN, walls: [wall], seed, fresh: 1, roof: 'flat', deck: [deck], cap, ...more });
/** A box on the roof; `corners` as [x, z] clockwise on the map, turned round here: walls face out when a ring runs the other way. */
const box = (corners, h, wall, cap, more) => ({ ring: [...corners].reverse().flatMap(([x, z]) => [x, -z]), h, wall, cap, deck: cap, ...more });

export const LOOKS = {
  // Microbiology: yellow brick under dark felt, a lift house in copper where the wings meet, a terrace and a low copper roof on a white house below it.
  mbYellow: brick('#bfa77c', FELT, '#c9c5b8'),
  mbYellowMain: brick('#bfa77c', FELT, '#c9c5b8', { tower: box([[-119.5, 2472], [-111.5, 2476.5], [-116.5, 2486], [-124.5, 2482]], 26.5, COPPER, COPPER) }),
  mbNorth: brick('#bfa77c', '#5f6562', COPPER, { board: 0.9 }),
  mbLow: { style: LAMELLA, walls: ['#dcdad2'], plain: 1, sober: 1, roof: 'flat', deck: ['#93baab'], cap: '#dcdad2', board: 0.4 },
  mbSheds: brick('#a9926c', '#596067', '#4b5055'),
  // Natrium, 2023: seven floors behind a pale screen with a pattern of slanting lines, a dark floor for the machines set in from the edge, a glass roof over the court.
  mbNatrium: later('#cfc9b9', 80, '#5a5f64', '#d8d3c5', {
    tower: [box([[-379.3, 2306], [-339.8, 2344], [-376.2, 2382.7], [-414.8, 2344]], 31.5, '#4d5257', '#50565b'), box([[-375.7, 2326.3], [-360.7, 2340.7], [-382, 2363.3], [-397, 2348.5]], 33.2, '#9fb5b8', '#8fb0b4')],
  }),
  // The conference centre of 1994 in red brick under pale blue sheet, Academicum of 2004 under pale green.
  mbLyktan: brick('#9a5f4a', '#8796a4', '#a9b4bd'),
  mbAcademicum: later('#6f756f', 80, '#a8b9b5', '#646b64'),
  // The laboratories of the 1990s on the slope (the glass roof along their northern side is not built); the low houses of the administration; machines.
  mbLab: later('#d6cfbf', 60, '#e3e4e0', '#b7bdbd'),
  mbOffice: { style: LAMELLA, walls: ['#7b6a5b'], plain: 1, sober: 1, roof: 'flat', deck: ['#6b5a50'], cap: '#4b423c', board: 0.4 },
  mbCooling: later('#56666e', 80, '#3d4f59', '#7d8c93', { blind: 1, gable: '#56666e' }),
  mbHut: { style: LAMELLA, walls: ['#6a6f70'], plain: 1, sober: 1, roof: 'flat', deck: ['#3d4144'], cap: '#c9cbc8', board: 0.3 },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-88, 2417, 'mbNorth'], [-112, 2464, 'mbYellowMain'], [-100, 2494, 'mbYellow'], [-131, 2494, 'mbLow'], [-61, 2452, 'mbSheds'], [-66, 2426, 'mbSheds'], [-59, 2476, 'mbSheds'],
  [-379, 2350, 'mbNatrium'], [-414, 2142, 'mbLyktan'], [-404, 2156, 'mbLyktan'], [-376, 2127, 'mbAcademicum'], [-530, 2284, 'mbLab'], [-572, 2228, 'mbOffice'],
  [-393, 2282, 'mbCooling'], [-517, 2170, 'mbHut'], [-422, 2056, 'mbHut'], [-411, 2068, 'mbHut'],
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
