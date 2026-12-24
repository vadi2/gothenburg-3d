// Kvarteret Idegranen, the tower blocks of 1961 to 1963 on the hill north of Föreningsgatan (Nils Einar Eriksson), the tower north-east of them,
// and the houses at the foot of the hill along Västergatan.
// What is known and what is assumed about each: docs/reference/idegranen.md.
import { LAMELLA, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

/** Eleven floors and one of studios on top, a low roof without eaves. Balconies on walls of at least `min` metres, where the stairwell leaves room. */
const tower = (wall, rail, sheet, more, min = 7) => ({
  style: LAMELLA, walls: [wall], hall: 12, roof: 'hipped', pitch: 0.12, eaves: 0, sheet,
  balcony: { cols: [rail], every: 3, min }, ...more,
});
const WHITE = '#e2e3df', DARK = '#565b60', PALE = '#d9dcdb';

export const LOOKS = {
  idRed: tower('#c9bc99', '#9a4438', DARK),
  // Balconies on its long walls only: a low building stands against the others in the north.
  idPanels: tower('#b7a079', WHITE, PALE, { bands: { col: '#d3d5d2', from: -0.2, to: 0.27 } }, 14),
  idGreyDark: tower('#c1beb2', WHITE, DARK),
  idGreyPale: tower('#c1beb2', WHITE, PALE),
  idFifth: { style: LAMELLA, walls: ['#d8d6cd'], roof: 'flat', cap: '#aeb4b6', deck: ['#a3aaad'], balcony: { cols: [WHITE], every: 3, min: 7 } },
  vg1889: { style: STONE, walls: ['#d3c9b2'], sheet: '#7a625c' },
  vg1942: { style: LAMELLA, plain: 1, walls: ['#ab9166'], brick: 1, roof: 'gabled', felt: '#b06a44' },
  vgJugend: { style: STONE, walls: ['#d8cfb9'], sheet: '#9cc4b0' },
  vgVillaPale: { style: WOOD, hall: 2, walls: ['#d9d2bc'], sheet: '#c3c8c8' },
  vgVillaGreen: { style: WOOD, hall: 2, walls: ['#d9d2bc'], sheet: '#7d9c8c' },
  vgVillaLink: { style: WOOD, walls: ['#d9d2bc'], sheet: '#7d9c8c' },
  vgNursery: { style: LAMELLA, walls: ['#8a4f40'], brick: 1, roof: 'gabled', sheet: '#5c5b5d' },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  // The towers, each in its two halves.
  [-224.2, 1327.5, 'idRed'], [-213, 1333.2, 'idRed'], [-192, 1366.7, 'idPanels'], [-181, 1368, 'idPanels'],
  [-188.9, 1304.8, 'idGreyDark'], [-178.4, 1310.8, 'idGreyDark'], [-150.8, 1352.1, 'idGreyPale'], [-139.5, 1353.5, 'idGreyPale'],
  [-142.8, 1294.5, 'idFifth'], [-135.4, 1301, 'idFifth'],
  // Västergatan from the north: the wooden villa of 1878 in its five parts, no. 2, no. 4, Jugendhuset; the nursery school across the lane.
  [-288.3, 1220.6, 'vgVillaPale'], [-299.4, 1220.5, 'vgVillaPale'], [-287.4, 1230.5, 'vgVillaLink'], [-289.9, 1240.5, 'vgVillaGreen'], [-301, 1240.1, 'vgVillaGreen'],
  [-267.2, 1288.2, 'vg1889'], [-278.3, 1293.5, 'vg1889'], [-269.6, 1336.5, 'vg1942'], [-271.4, 1365.6, 'vg1942'], [-281.6, 1394.4, 'vgJugend'],
  [-237.8, 1360.7, 'vgNursery'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
