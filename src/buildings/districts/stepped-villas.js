// The three villas of 1938 between Änggården and the hospital, white cubes that step up to a small top floor, each roofed in its own way: tiles and slabs, green copper, pale blue sheet.
// Read off the city's aerial photo of 2025 to about half a metre; how high the steps are is a guess, from their shadows. See docs/reference/anggarden.md.
import { LAMELLA } from '../styles.js';
import { frame } from './medicinareberget.js';
import { keepDecks, settleHouses } from './settle.js';

const UP = 2.7, BODY = 46; // a floor in metres, and the two below it in decimetres
const cube = (deck, works) => ({ style: LAMELLA, walls: ['#eceae4'], plain: 1, sober: 2, fresh: 1, hall: 2, roof: 'flat', deck: [deck], cap: '#e6e5e0', board: 0.4, stack: 0, noPlant: 1, works });

// `u` from the northern corner to the eastern one, `v` from it to the western one
const north = frame(-1045.6, 2816.4, 0.703, 0.711), middle = frame(-1032.3, 2833.4, 0.664, 0.747), south = frame(-1015.4, 2847.4, 0.68, 0.733);
export const LOOKS = {
  steppedTiles: cube('#8d8984', [
    north.piece(0.6, 9.8, 0.5, 3.4, 'tarred', 0.08), north.piece(3.2, 12.6, 3.4, 5.8, 'timber', 0.35), north.piece(10.6, 12.6, 5.8, 9.4, 'timber', 0.35), north.piece(10.6, 12.6, 9.4, 12, 'cream', 0.1),
    north.piece(3.2, 10.6, 5.8, 9.9, 'white', UP), north.piece(7.4, 8.4, 9, 9.7, 'white', UP + 0.8),
  ]),
  steppedCopper: cube('#928e89', [
    middle.piece(0.4, 8.6, 0.3, 3.2, 'verdigris', 0.9, { rise: 0.25 }), middle.piece(8.6, 13, 0.3, 3.2, 'verdigris', 0.1), middle.piece(1.4, 4.2, 3.6, 6.4, 'tarred', 0.08),
    middle.piece(4.2, 12, 4, 7.7, 'white', UP), middle.piece(8.6, 9.6, 6.8, 7.5, 'white', UP + 0.8),
  ]),
  steppedSheet: cube('#8399a2', [
    south.piece(3.8, 12.6, 6.2, 11.2, 'paleBlue', UP, { rise: 0.3 }), south.piece(0.4, 3.8, 6, 9.6, 'white', UP), south.piece(8, 9, 9.4, 10.2, 'white', UP + 1.1), south.piece(0.4, 3.4, 9.8, 12, 'floor', 0.1),
  ]),
};

// Middle of each on the map (x east, z south, metres) and its look.
const HOUSES = [[-1045.5, 2825.6, 'steppedTiles', BODY, 1], [-1031.4, 2841.5, 'steppedCopper', BODY, 1], [-1015.5, 2856.4, 'steppedSheet', BODY, 1]];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
