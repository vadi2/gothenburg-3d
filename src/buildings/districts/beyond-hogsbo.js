// Beyond the southern edge of the map (pipeline/beyond_edge.py): Högsbotorp and Högsbohöjd as far as Lantmilsgatan.
// Roofs and the walls that face south were read by eye off the city's aerial photo of 2025; the other walls are taken to be like them.
// The villas and terraces west and south of Grimmered are in grimmered.js.
import { LAMELLA } from '../styles.js';
import { LOOKS as HOGSBO } from './hogsbo.js';
import { LOOKS as HOJD } from './hogsbohojd.js';
import { settleHouses } from './settle.js';

const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.4, tiles: 1, felt: '#8a6a62', eaves: 0.35, balcony: { cols: ['#d8d5ca'], every: 3 }, ...more });

export const LOOKS = {
  southWhite: slab('#e2ddd0', { hall: 3 }),
  southBrick: slab('#b98f78', { hall: 3, brick: 1 }),
  // The long curve along Axel Dahlströms gata, six floors under low sheet.
  southCurve: slab('#ddd5bd', { roof: 'hipped', pitch: 0.12, tiles: undefined, sheet: '#7f706c' }),
  // Six floors, or about four on the three lower ones, under low hipped roofs of dark sheet, balconies on both sides.
  southDark: slab('#e0d9c4', { roof: 'hipped', pitch: 0.25, tiles: undefined, sheet: '#555c63', balcony: { cols: ['#d8d5ca'], every: 2 } }),
  southPoint: slab('#a8735f', { brick: 1, roof: 'hipped', pitch: 0.45, tiles: undefined, sheet: '#6c757d', balcony: { cols: ['#d8d5ca'], every: 2 } }),
  southTower: slab('#ddd5c2', { roof: 'flat', tiles: undefined, felt: '#3a4042', cap: '#4a5052', board: 0.3, balcony: { cols: ['#c9b9a0'], every: 2 } }),
  southNew: slab('#dfdbd0', { roof: 'flat', tiles: undefined, felt: '#59636c', cap: '#6d767d', board: 0.3 }),
  southGarage: { ...HOGSBO.hogsboShed, walls: ['#7c5d53'], brick: 1, cap: '#3f474b', felt: '#3f474b' },
};

// Middle of each house (x east, z south, metres) and its look.
const HOUSES = [
  [-2949, 4156, 'hojdPoint'], [-2908, 4161, 'hojdPoint'], [-2522, 4151, 'bankYellow'], // the last of the six on Bankogatan; its colour is a guess, as theirs
  [-2042, 4240, 'torpCourt'], [-1831, 4150, 'marklandsNew'], [-1889, 4254, 'marklandsNew'],
  [-1959, 4235, 'southPoint'], [-1959, 4271, 'southPoint'], [-1946, 4306, 'southNew'],
  [-2304, 4176, 'southCurve'], [-2343, 4125, 'southWhite'], [-2375, 4145, 'southWhite'], [-2400, 4163, 'southWhite'],
  [-2439, 4205, 'southWhite'], [-2445, 4145, 'southWhite'], [-2399, 4209, 'southWhite'], [-2390, 4255, 'southWhite'], [-2346, 4251, 'southWhite'],
  [-2416, 4297, 'southWhite'], [-2370, 4298, 'southWhite'], [-2325, 4297, 'southWhite'], [-2559, 4190, 'southWhite'], [-2538, 4198, 'southWhite'], [-2580, 4181, 'southWhite'],
  [-2562, 4243, 'southWhite'], [-2559, 4258, 'southWhite'], [-2557, 4273, 'southWhite'], [-2538, 4307, 'southWhite'],
  [-2225, 4192, 'southBrick'], [-2225, 4273, 'southBrick'], [-2214, 4224, 'southNew'], [-2259, 4231, 'southNew'], [-2538, 4438, 'southNew'],
  [-2758, 4300, 'southDark'], [-2697, 4296, 'southDark'], [-2770, 4390, 'southDark'], [-2703, 4442, 'southDark'], [-2866, 4452, 'southDark'], [-2654, 4455, 'southDark'],
  [-1930, 4457, 'southDark'], [-2600, 4283, 'southTower'], [-2590, 4327, 'southTower'], [-2583, 4364, 'southTower'],
  [-1855, 4216, 'southGarage'], [-1826, 4216, 'southGarage'], [-1805, 4254, 'southGarage'], [-1871, 4255, 'southGarage'], [-1842, 4291, 'southGarage'], [-2527, 4227, 'southGarage'], [-2449, 4289, 'southGarage'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, { ...HOGSBO, ...HOJD, ...LOOKS });
