// Högsbohöjd round Pennygången: the blocks on Växelmyntsgatan, rebuilt in the 1990s in pale plaster on a brick-red ground floor, some of them
// ochre or orange under tiles, and the new blocks of about 2020 on what used to be Pennygången's car park: brick to the street, sage green to
// the yard. Pennygången itself is in hogsbo.js. Sources and what is assumed: docs/reference/suburbs.md.
import { LAMELLA, PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#86594c', BROWN = '#8f7b72', PALE = '#7d878c', SAGE = '#80857b', IRON = '#3a3f42';
const rebuilt = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'hipped', tiles: 1, pitch: 0.3, felt: BROWN, foot: [2.8, RED], balcony: { cols: ['#cfcfc9'], every: 3, min: 9 }, ...more });
const recent = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], brick: 1, yard: SAGE, roof: 'flat', cap: IRON, felt: '#4b5053', board: 0.3, balcony: { cols: [IRON], every: 3, min: 9 }, ...more });

export const LOOKS = {
  vaxelPale: rebuilt('#c6c5be'),
  vaxelOchre: rebuilt('#c2a67c'),
  vaxelTiled: rebuilt('#b98a70'),
  // The same blocks under pale sheet.
  vaxelSheet: rebuilt('#c6c5be', { pitch: 0.2, sheet: PALE }),
  vaxelOchreSheet: rebuilt('#c2a67c', { pitch: 0.2, sheet: PALE }),
  // Garages between the rows, each under a small hipped roof.
  vaxelGarage: { style: PLAIN, walls: ['#8a6458'], pitch: 0.4, roof: 'hipped', felt: BROWN, plain: 1 },
  hojdenWhite: recent('#bfbdb7'),
  hojdenRose: recent('#9c897f'),
  hojdenPoint: recent(SAGE, { brick: 0, yard: undefined }),
  hojdenCare: recent('#857f76', { brick: 0, yard: undefined, cap: '#8a5a3f', plain: 1, balcony: undefined }),
  // The point houses west of Tunnlandsgatan: low blue-grey sheet roofs in two slopes; the last few metres on the outer side, nearly white in the aerial photo, are not told apart here.
  hojdPoint: { style: LAMELLA, walls: ['#c9c7c0'], roof: 'gabled', pitch: 0.12, sheet: '#8d9ca6', balcony: { cols: ['#d8d8d3'], every: 2, min: 6 } },
  // One low house in every court, for laundry and the like, in the boards of Pennygången's ground floor.
  courtHouse: { style: LAMELLA, walls: ['#86665d'], roof: 'flat', cap: '#35383b', felt: '#3b3e42', board: 0.25, plain: 1 },
};

const LOW = 31;
const HOUSES = [
  [-3152, 3834, 'vaxelPale', 128], [-3166, 3897, 'vaxelPale', 128], [-3144, 3967, 'vaxelSheet', 128], [-3093, 3881, 'vaxelOchre', 128],
  [-3029, 3892, 'vaxelPale', 128], [-2975, 3874, 'vaxelSheet', 128], [-2985, 3931, 'vaxelOchreSheet', 128], [-2905, 3888, 'vaxelTiled', 128],
  [-2838, 3890, 'vaxelPale', 128], [-2929, 3997, 'vaxelTiled', 128], [-2899, 4028, 'vaxelPale', 128], [-3017, 3989, 'vaxelSheet'],
  [-3220, 3909, 'vaxelSheet', 128], [-3220, 3812, 'vaxelSheet', 128],
  [-2937, 3906, 'vaxelGarage'], [-2944, 3941, 'vaxelGarage'], [-2951, 3959, 'vaxelGarage'], [-2952, 3988, 'vaxelGarage'],
  [-2871, 3631, 'hojdenWhite', 245], [-2892, 3648, 'hojdenPoint', 218], [-2856, 3654, 'hojdenPoint', 218], [-2905, 3550, 'hojdenCare', 200],
  [-3043, 3572, 'hojdenRose', 218], [-3083, 3579, 'hojdenRose', 190], [-3056, 3618, 'hojdenPoint', 218],
  [-2944, 4116, 'hojdPoint'], [-2902, 4120, 'hojdPoint'],
  [-3130, 3539, 'courtHouse', LOW], [-3178, 3760, 'courtHouse', LOW], [-2875, 3725, 'courtHouse', LOW], [-2974, 3676, 'courtHouse', LOW],
  [-3074, 3686, 'courtHouse', LOW], [-3166, 3666, 'courtHouse', LOW], [-3155, 3640, 'courtHouse', LOW], [-3067, 3598, 'courtHouse', LOW],
  [-2974, 3640, 'courtHouse', LOW], [-3124, 3849, 'courtHouse', LOW], [-3136, 3902, 'courtHouse', LOW], [-2783, 3791, 'courtHouse', LOW],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
