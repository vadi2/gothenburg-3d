// Skår south of z 1700, and Kallebäck: two sheds, doors for houses that had none, and where the ground floor stands, from the city's survey, for the houses that would sink into the slope. The floors are written by pipeline/house_floors.py.
import { giveDoors } from './entrances.js';
import KALLEBACK from './floors-kalleback.js';
import SKAR from './floors-skar.js';
import { houseAt, settleHouses } from './settle.js';
import { PLAIN, WOOD } from '../styles.js';

// [x, z] on a wall, in metres. Guesses: the walls towards the turning circle before the office of three wings, where the aerial photo of 2025 has the paths end.
const DOORS = [[3155.6, 3293.4], [3156.6, 3316.7]];

// Its door hung 1.4 m above the ground: now near the east end of the south wall, where the ground is level. A guess.
const LEVEL = [2173, 1941, [2173.4, 1969.2]];
// By the same survey: annexes under 60 m2, which house_floors.py passes over, beside houses that it raises. Not the garage at (2792, 2202): cars drive in from the north, where the ground lies 1 m below its surveyed floor.
const ANNEXES = [[2652.5, 1797.3, 31.5], [2707.4, 2210.1, 63.5]];

export const LOOKS = {
  floorGarages: { style: PLAIN, walls: ['#7d3a30'], roof: 'flat', felt: '#5f6566', cap: '#4c5052', gates: [1, -0.14], noPlant: 1 }, // doors to the yard in the east, on the level of the survey's floor
  floorStable: { style: WOOD, walls: ['#8a3329'], roof: 'gabled', sheet: '#2b2e31', pitch: 0.25, hall: 1, stack: 0, noPlant: 1 }, // at the riding school: black roof and a red gable in the photo of 2025
};
const HOUSES = [[2727.8, 2544.8, 'floorGarages'], [3891.3, 3025.4, 'floorStable']];

/** Red solar panels, two on the south slope of each part of the long house, in the photo of 2025: see ../panels.js. */
export const PANELS = [
  [2434, 2271, '-4.2:-1.2,-4.9:-1.2,#8f4a42 1.2:4.2,-4.9:-1.2,#8f4a42'], [2458, 2266, '-6.5:-3.5,-4.9:-1.2,#8f4a42 4.1:7.1,-4.9:-1.2,#8f4a42'], [2484, 2268, '-4.4:-1.4,-4.9:-1.2,#8f4a42 1.2:4.2,-4.9:-1.2,#8f4a42'],
];

export const FLOORS = [...SKAR, ...KALLEBACK, ...ANNEXES];

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS); // the tables of the district dress the others
  for (const b of buildings) if (b.look === 'floorStable') b.c = 'stable'; // the map calls it garages
  for (const b of buildings) {
    if (b.mh) continue;
    const floor = houseAt(FLOORS, b.r[0]);
    const panels = houseAt(PANELS, b.r[0]);
    if (panels) b.solar = panels[2];
    if (floor) { b.floor = floor[2]; b.dips = 1; } // dips: steps by the ground at the door
    if (houseAt([LEVEL], b.r[0])) b.doors = LEVEL[2]; // too low for giveDoors
  }
  giveDoors(buildings, DOORS.flat());
  return n;
}
