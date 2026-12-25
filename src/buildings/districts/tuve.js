// Tuve, as far as the map goes: a hall in a yard of old iron and machines, two houses by the football pitch, and the shelters for trolleys in the building market's car park.
// Heights at the eaves: the city's base map. Roofs: its aerial photos of 2023 and 2025. No photo of the walls was found: they are plain on purpose.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const PLAIN_ROOF = { hearth: 0, stack: 0, lights: 0 };

export const LOOKS = {
  // Blue sheet on the slope to the north, white on the one to the south.
  tuveIronHall: { style: INDUSTRY, walls: ['#b9bdbb'], roof: 'gabled', tiles: 1, pitch: 0.24, sheet: ['#d9dbd7'], sheetBy: { col: '#3f6a8c', at: [[-1270, -2540]] }, ...PLAIN_ROOF },
  tuveClub: { style: LAMELLA, hall: 1, plain: 1, walls: ['#cfc9ba'], roof: 'gabled', tiles: 1, pitch: 0.16, sheet: ['#4b545c'], ...PLAIN_ROOF },
  // Dark felt to the north, paler and browner to the south.
  tuveLowHouse: { style: LAMELLA, hall: 1, plain: 1, walls: ['#c3b7a2'], roof: 'gabled', tiles: 1, pitch: 0.28, sheet: ['#8d7d74'], sheetBy: { col: '#55524f', at: [[-990, -2560]] }, ...PLAIN_ROOF },
  tuveShelter: { style: MODERN, hall: 1, walls: ['#c9cdcb'], seed: 60, blind: 1, shut: 1, roof: 'flat', cap: '#4d565b', board: 0.25, deck: ['#5a666c'], noPlant: 1 },
};

// A point inside each house (metres east and north) and its look.
const HOUSES = [
  [-1276, 2483, 'tuveIronHall'], [-897, 2541, 'tuveClub'], [-989, 2511, 'tuveLowHouse'],
  [-1186, 2549, 'tuveShelter'], [-1142, 2550, 'tuveShelter'],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
