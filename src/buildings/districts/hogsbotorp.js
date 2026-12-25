// Högsbotorp, the villas between Axel Dahlströms torg, Marklandsgatan and the hill in the east. Their gables and wings were read by eye off the city's aerial photo of 2025.
// The slanting photos show pale walls on most: which pale tone each has is a guess; a colour the map gives stays.
import { WOOD } from '../styles.js';
import { boxMiddle, settleHouses } from './settle.js';

const WALLS = ['#eae7de', '#e6e4dc', '#e6d9b8', '#e3e2dd', '#ebe6d8'];

export const LOOKS = {
  // Four houses under dark brown sheet that hardly slopes. The boards of their walls are a guess.
  torpSheetRoof: { style: WOOD, walls: ['#d9cfb9', '#cfc3aa'], roof: 'gabled', pitch: 0.15, sheet: '#6a5146', plain: 1 },
};

// Middle of each house (x east, z south, metres) and what its roof has, in the words of gables.js; no words: the plain roof the map gives it.
const VILLAS = [
  [-1848, 3490, 'W'], [-1825, 3501, 'P'], [-1879, 3513, 'V L@0.7:5.5 R@0.7:3.5'], [-1853, 3518, 'V R@0:9'], [-1831, 3525, 'Hip D@-2.5:4.5 U@-1:5'],
  [-1874, 3547, 'W'], [-1897, 3542, 'V L@-3:6'], [-1687, 3559, 'P L@-2.5:4'], [-1662, 3562, 'V L@0:6 R@0:4'], [-1784, 3571, 'V R@-0.5:5.5 L@0:4'],
  [-1761, 3575, 'V r@0:3.5'], [-1702, 3585, 'V R@0:5.5 L@0:3.5'], [-1678, 3588, 'U@0:6'], [-1683, 3665, 'D@0:4'], [-1682, 3707, 'P'],
  [-1709, 3729, 'Hip UD@0:5'], [-1680, 3736, 'Hip UD@0:5'],
  [-1869, 3479], [-1844, 3553], [-1815, 3563], [-1779, 3542], [-1721, 3555], [-1728, 3581], [-1800, 3509], [-1776, 3520], [-1807, 3532], [-1749, 3536], [-1724, 3658], [-1717, 3694],
  [-1903, 3509], [-1891, 3468], [-1901, 3489],
];

const SHEET = [[-1763, 3689, 'torpSheetRoof'], [-1753, 3711, 'torpSheetRoof'], [-1762, 3736, 'torpSheetRoof'], [-1774, 3767, 'torpSheetRoof'], [-1748, 3766, 'torpSheetRoof']];

/** Sets the roofs, attic windows and walls of the villas. Heights stay as the map has them. Returns how many houses it found. */
export function settle(buildings, chance) {
  let found = settleHouses(buildings, SHEET, LOOKS);
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (b.mh || b.look || x < -19500 || x > -16000 || y > -34000 || y < -38000) continue; // decimetres, y north: round the villas
    const [cx, cz] = boxMiddle(b.r[0]), villa = VILLAS.find(([vx, vz]) => Math.abs(cx - vx) < 2 && Math.abs(cz - vz) < 2);
    if (!villa) continue;
    if (villa[2]) b.gables = villa[2];
    b.attic = 1;
    b.fc ??= WALLS[Math.floor(chance(b) * WALLS.length)];
    found++;
  }
  return found;
}
