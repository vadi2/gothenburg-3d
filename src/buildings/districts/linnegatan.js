// Linnégatan's houses from between the wars and after: docs/reference/linnegatan.md. The old ones there are in SEEN (../colours.js) and in
// src/features/landmarks/linne-*.js.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const yellowFront = (sheet) => ({
  style: LAMELLA, plain: 1, walls: ['#ab9166'], brick: 1, foot: [3.3, '#cfc6b0'], roof: 'gabled', ridge: [-0.08, 1], sheet, sheetBy: { col: '#9c5a4c', at: [[-790, 1560]] },
});

export const LOOKS = {
  mustardSlab: { style: LAMELLA, plain: 1, walls: ['#a48d5c'], brick: 1, roof: 'flat', cap: '#ddd3a4', board: 0.8 },
  paleHipped: { style: LAMELLA, plain: 1, walls: ['#d6d3c2'], roof: 'hipped', pitch: 0.4, sheet: '#8a5548', balcony: { cols: ['#8f938f'], every: 2, long: 1, from: 2 } },
  shopRow: { style: MODERN, walls: ['#c9c4b6'], seed: 230, roof: 'flat', cap: '#6f7376', deck: ['#8d8a83'] },
  // Nos. 54 to 60, four outlines but one front: yellow brick between a plaster ground floor and a plaster band. New sheet on the slopes towards the street, red on those to the yard.
  yellowFront: yellowFront('#b0664a'), yellowFrontBrown: yellowFront('#7a665c'), yellowFrontCorner: { ...yellowFront('#83625a'), wings: 1, hipAt: [-900, -1608] },
  corner1982: { style: LAMELLA, plain: 1, walls: ['#9a7462'], brick: 1, roof: 'hipped', sheet: '#7d4a40' },
  plasterCorner: { style: STONE, walls: ['#cfc8b6'] }, // Nordenskiöldsgatan 20: here for its height, the rest is in SEEN
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  [-830, -1262, 'mustardSlab'], [-860, -1218, 'paleHipped', 13.6, 1], [-877, -1216, 'shopRow', 4.2],
  [-816, -1532, 'yellowFront'], [-815, -1548, 'yellowFront'], [-814, -1565, 'yellowFrontBrown'], [-813, -1581, 'yellowFrontBrown'],
  [-812, -1606, 'yellowFrontCorner'],
  [-890, -1470, 'corner1982'], [-954, -1636, 'plasterCorner', 19.6],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
