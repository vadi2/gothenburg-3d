// Houses inside the moat as photos show them: docs/reference/curiosa-artilleriet-old-library.md (the yard behind Magasinsgatan), wall-paintings.md (the hotel
// at Grönsakstorget), sveahuset-dickson-auction-house.md (Victoriapassagen) and rosenlund-canal.md. Heights are the city's; colours seen at dusk are made lighter.
import { MODERN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

// Seeds for STONE: 110 plain with red-brown casements, 85 the same with mouldings over the windows, 76 wine red.
export const LOOKS = {
  // The yard: two low houses with blind end walls that each carry a painting of flowers (ours, not the artist's).
  yardPink: { style: STONE, walls: ['#d3b699'], seed: 110, hall: 2, sheet: '#aebcbe', plain: 1, art: [{ kind: 'flowers', to: [0.28, -0.96], near: [-275, -480], wall: '#e2d8c2', seed: 3 }] },
  yardCream: { style: STONE, walls: ['#e3d6b8'], seed: 110, hall: 3, sheet: '#9a4a40', plain: 1, art: [
    { kind: 'flowers', to: [0.28, -0.96], near: [-267, -460], wall: '#e2d8c2', seed: 11 }, { kind: 'stair', near: [-265, -456], hex: '#6e3529' }] },
  // Grönsakstorget: one outline on the map, three houses.
  moatHotel: { style: STONE, walls: ['#9a9097'], seed: 85, hall: 4, sheet: '#36465b', dormers: 1, art: [{ kind: 'hotel', to: [0.45, -0.89] }] },
  moatNeighbour: { style: STONE, walls: ['#b9ae9c'], seed: 85, hall: 4, sheet: '#7f8f86' },
  moatLow: { style: STONE, walls: ['#cfc3ac'], seed: 110, hall: 3, sheet: '#7f8f86' },
  // Beside Sveahuset: white, that is all the photo shows of it.
  besideSveahuset: { style: STONE, walls: ['#e3e0d8'], seed: 76, hall: 5 },
  // Victoriapassagen, and the east end of the house beside it clad in black slabs.
  victoria: { style: STONE, walls: ['#f0dfc4'], seed: 85, hall: 3, art: [{ kind: 'frieze', to: [-0.27, 0.96] }, { kind: 'lattice', to: [-0.27, 0.96] }] },
  victoriaNext: { style: STONE, walls: ['#d2c7b2'], seed: 76, hall: 3, art: [{ kind: 'slabs', to: [-0.27, 0.96], wide: 6 }] },
  // East of Feskekörka: long and flat, dark glass behind thin upright bars.
  barredGlass: { style: MODERN, walls: ['#2f343c'], seed: 220, hall: 2, roof: 'flat', cap: '#3b414d', board: 1, art: [{ kind: 'bars', hex: '#8f979c', every: 0.9 }] },
};

// A point inside each house (metres east and north) and its look. Heights are the map's.
const HOUSES = [
  [-281, -465, 'yardPink'], [-249, -447, 'yardCream'],
  [-70, -488, 'moatHotel'], [-110, -480, 'moatNeighbour'], [-75, -461, 'moatLow'],
  [-248, -205, 'besideSveahuset'],
  [-68, -392, 'victoria'], [-90, -399, 'victoriaNext'],
  [-460, -704, 'barredGlass'],
];

/** Sets the looks above. Returns how many houses were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
