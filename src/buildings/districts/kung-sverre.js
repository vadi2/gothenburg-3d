// Kung Sverres gata, about 1970: 18 rows of small red brick houses with steep dark roofs in a narrow valley, and the garages by the street.
// Sources, and what is seen and what only assumed: docs/reference/kung-sverre.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const BOARDS = '#4a3a31', TILES = '#4a474a', HOME = 6.6; // m, width of one home
export const LOOKS = {
  // One floor of brick, with dark boards round the door of each home and up in the gables; two box dormers of zinc a home on each side.
  sverreRow: { style: LAMELLA, walls: ['#7c4b40', '#76473c'], brick: 1, roof: 'gabled', pitch: 0.84, felt: TILES, tiles: 1, trim: 1, plain: 1, hall: 1, fresh: 1,
    gable: '#79493e', tip: BOARDS, wells: { col: BOARDS, every: HOME }, boxes: { col: '#767d80', every: HOME, sill: 0.9 } },
};

const HOUSES = [
  [-3454, -2381, 'sverreRow'], [-3424, -2370, 'sverreRow'], [-3397, -2367, 'sverreRow'], [-3458, -2347, 'sverreRow'], [-3398, -2317, 'sverreRow'], [-3424, -2313, 'sverreRow'],
  [-3453, -2312, 'sverreRow'], [-3452, -2282, 'sverreRow'], [-3423, -2271, 'sverreRow'], [-3396, -2268, 'sverreRow'], [-3457, -2248, 'sverreRow'], [-3396, -2218, 'sverreRow'],
  [-3451, -2214, 'sverreRow'], [-3423, -2214, 'sverreRow'], [-3451, -2185, 'sverreRow'], [-3422, -2172, 'sverreRow'], [-3394, -2172, 'sverreRow'], [-3455, -2150, 'sverreRow'],
  [-3450, -2116, 'sverreRow'], [-3418, -2116, 'sverreRow'],
];
const GARAGES = [[-3487, -2359], [-3486, -2319], [-3485, -2260], [-3485, -2220], [-3483, -2161], [-3482, -2121]]; // two-sided, grey boards under dark sheets

export const settle = (buildings) => {
  for (const b of buildings) {
    if (b.c !== 'garages') continue;
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (GARAGES.some(([gx, gz]) => Math.abs(gx - x) < 14 && Math.abs(gz - z) < 9)) { b.fc = '#8f918e'; b.rc = '#4d5358'; b.rs = 'gabled'; }
  }
  return settleHouses(buildings, HOUSES, LOOKS);
};
