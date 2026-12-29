// Villas and rows by the hundred west of the height grid, x below -5000 (the lists that pipeline/western_villas.py makes; in public/data/far-houses.json). Outlines and eaves are the city's survey; the shape of each roof was read off the shading in its aerial photo of 2025
// by a program, which agrees with the eye on three villas in four, and corrected by eye where it was clearly wrong. The walls are in western-walls.js where the photo shows them, else a guess with as many of each colour as there. docs/reference/hagen.md
import { settleHouses } from './settle.js';
import { LAMELLA } from '../styles.js';

export const LOOKS = {
  // Rows of homes on a slope in Hagen and Påvelund, one storey high, each a step behind the next and between white walls, under roofs that look flat.
  westernStep: { style: LAMELLA, walls: ['#e6e3da'], plain: 1, roof: 'flat', cap: '#e8e6df', board: 0.3, noPlant: 1, stack: 0 },
  westernRow: { style: LAMELLA, walls: ['#e6e3da'], plain: 1, roof: 'gabled', pitch: 0.3, tiles: 1, stack: 0 },
  westernBrown: { style: LAMELLA, walls: ['#d8cfc0'], plain: 1, roof: 'gabled', pitch: 0.25, stack: 0 },
  westernShop: { style: LAMELLA, walls: ['#dcd8cd'], plain: 1, roof: 'gabled', pitch: 0.25, stack: 0 },
};

const BIG = [[-5276.4, 3432.7, 'westernBrown'], [-5115.3, 3661.2, 'westernShop']]; // x, z, look

/** Sets the roofs, and the looks of the rows. Comes after grimmered.js, which gives the villas and their garages the walls. Returns how many houses it found. */
export function settle(buildings) {
  let found = settleHouses(buildings, BIG, LOOKS);
  for (const b of buildings) {
    if (b.words === undefined || b.look) continue;
    found++;
    if (b.c === 'terrace' && b.words === 'V') { b.look = 'westernRow'; b.rs = 'gabled'; b.gables = 'V'; continue; } // homes under one roof, its ridge along the row
    if (b.c === 'terrace') { b.look = 'westernStep'; continue; }
    b.rs = b.words === 'flat' ? 'flat' : b.words.includes('W Hip') ? 'hipped' : 'gabled';
    b.gables = b.words;
    b.attic = 1;
  }
  return found;
}
