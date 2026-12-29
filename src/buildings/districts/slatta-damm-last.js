// The two houses of the workshop by the main road in Slätta Damm, and the hipped house with its three low annexes that belongs to the long house at -3839,-2593 (T73).
// Outlines and eaves are the city's survey, roofs and their colours its aerial photo of 2025; walls, windows and doors are guesses.
import { LAMELLA, PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

const annexe = (sheet) => ({ style: PLAIN, plain: 1, walls: ['#b9bab4'], roof: 'flat', felt: sheet, cap: sheet, rim: 0.08, board: 0.15, noPlant: 1 });
export const LOOKS = {
  sdWorkshop: { style: LAMELLA, plain: 1, walls: ['#ddd3ba'], roof: 'hipped', pitch: 0.3, tiles: 1, sheet: '#60686b', stack: 0, lights: 0 },
  sdWorkshopTwoTone: { style: LAMELLA, plain: 1, walls: ['#cdd3d3'], roof: 'gabled', pitch: 0.4, tiles: 1, sheet: '#57504b', sheetBy: { col: '#b98470', at: [[-1300, 1e5]] }, stack: 0, lights: 0 }, // brown to the north, orange-red to the south
  sdHipped: { style: LAMELLA, plain: 1, walls: ['#d9d5c8'], roof: 'hipped', pitch: 0.4, tiles: 1, sheet: '#5f5a55', stack: 0, lights: 0 },
  sdAnnexePale: annexe('#c7c6ba'),
  sdAnnexeGrey: annexe('#626c70'),
};
const HOUSES = [
  [-1325, -2276.6, 'sdWorkshop'], [-1300.8, -2270.8, 'sdWorkshopTwoTone'],
  [-3815.2, -2586.2, 'sdHipped'], [-3826.1, -2588.1, 'sdAnnexePale'], [-3826.5, -2596.6, 'sdAnnexeGrey'], [-3828.8, -2570.7, 'sdAnnexeGrey'],
];
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
