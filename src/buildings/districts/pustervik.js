// Pustervik: the three blocks between the canal and Norra Allégatan, from Järntorgsgatan to Pusterviksplatsen.
// What is known and what is assumed about each house: docs/reference/pustervik.md.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#8f4f45', COPPER = '#a9cbb8', LEAD = '#6b7278', WHITE = '#dcdcd6', CONCRETE = '#8f877d';
/** Plaster houses of about 1860 and 1870, three floors over a high cellar. */
const plaster = (wall, more) => ({ style: STONE, walls: [wall], hall: 4, sheet: RED, ...more });

/** Offices of the years after the war: yellow brick, copper roofs. */
const office = { style: LAMELLA, plain: 1, walls: ['#a79d80'], brick: 1, foot: [3.2, '#9a948a'], roof: 'gabled', sheet: COPPER, pitch: 0.3 };

export const LOOKS = {
  // Block 1, Kapponieren.
  puPlaster: plaster('#e0dfda'),
  puBrown: plaster('#d6cfbf', { sheet: '#75574c' }),
  // Block 2, Regeringen: the cinema's corner of 1921, the glass front of 1963, the offices and the church of 1966.
  puCinema: { style: STONE, walls: ['#d2c8b2'], hall: 6, seed: 91, sheet: RED },
  puHall: { style: LAMELLA, plain: 1, walls: ['#cfc6b4'], hall: 2, roof: 'hipped', sheet: '#74463d' },
  puGlass: { style: MODERN, homes: 0, walls: ['#8a979b'], seed: 80, roof: 'flat', felt: '#5b5f63', cap: '#6f777b', set: [9, 4.5, '#8f979a', 1] },
  // The church shares its outline on Norra Allégatan with the offices beside it: its end stands over theirs as a block, with the glass on the corner.
  puOffice: { ...office, roof: 'hipped', eaves: 0, tower: [
    { ring: [-648.9, -773.3, -646.6, -771.9, -643.9, -760, -671, -753.9, -676.2, -753.1, -678.6, -768.8], h: 20.6, ground: 1, style: MODERN, seed: 140, wall: CONCRETE, cap: CONCRETE },
    { ring: [-646.3, -773.8, -645.6, -770.7, -648.8, -770.2, -649.5, -773.3], h: 20.1, ground: 1, style: MODERN, seed: 230, wall: '#4a5260', cap: '#4b443e' },
  ] },
  puOfficeNorth: office,
  puYard: { style: LAMELLA, plain: 1, walls: ['#b9b4a8'], roof: 'flat', felt: '#8fa79b' },
  puChurch: { style: MODERN, homes: 0, walls: [CONCRETE], seed: 140, roof: 'gabled', sheet: COPPER, pitch: 0.3, dress: { panel: WHITE, sill: 0.8, awning: '#a9aaa8', min: 5 } },
  // Block 3, Röda Bryggan.
  puRow: { style: LAMELLA, plain: 1, walls: ['#d9d5ca'], hall: 4, foot: [1.4, '#8d857a'], sheet: LEAD },
  puBrick: { style: LAMELLA, plain: 1, walls: ['#a59b80'], brick: 1, hall: 3, foot: [1.6, '#8d857a'], roof: 'gabled', sheet: COPPER },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  [-607.5, 769.1, 'puPlaster'], [-616.1, 743.4, 'puBrown'], [-593, 752.1, 'puPlaster'],
  // Norra Allégatan and Järntorgsgatan 14, the low hall behind it, no. 10 (five floors to the street, eight in all).
  [-740.9, 742, 'puCinema', 215], [-732.7, 739.3, 'puHall', 110], [-731.9, 710.5, 'puGlass', 175],
  // The offices on both streets, the low houses in their yard, the church and the roof over its hall.
  [-685.2, 759.4, 'puOffice', 197], [-688.5, 717.4, 'puOfficeNorth', 190], [-695.4, 737.5, 'puYard', 70],
  [-651.8, 738.8, 'puChurch', 168], [-662.4, 744.1, 'puYard', 95],
  [-712.1, 656.9, 'puRow', 130], [-694, 656.5, 'puBrick', 95], [-690.5, 680.9, 'puBrick', 99],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
