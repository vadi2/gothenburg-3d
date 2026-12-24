// Jättesten: the 22 slabs of about 1955 round three half-open yards, clad in grey sheets with coloured stairwells, and the shops between them.
// Sources, and what is seen and what only assumed: docs/reference/jattesten.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const SOUTH = [0, -1], WEST = [-1, 0], GREY = '#a4a7a4', PLINTH = '#94928b', FELT = '#7b7e79', WHITE = '#d3d3cd';
// Three floors on a plastered cellar floor that stands above the ground. The map gives the colour of the stairwells as that of the whole house.
const slab = (col, to, more = {}) => {
  const { every = 13.6, both = 0, sheet = FELT } = more;
  return { style: LAMELLA, walls: [GREY], roof: 'gabled', pitch: 0.12, sheet, hall: 4, foot: [2.6, PLINTH, 0, 1], gable: GREY, trim: 1,
    wells: { col, every }, balcony: { cols: ['#dcdcd6'], every: 1, from: 0, long: 1, to, both, pairs: every } };
};
const LEMON = '#cdc386', BLUE = '#9db0c0', PEA = '#aebf94', PLAIN = '#c0c1be', LONG = { every: 20, both: 1 }; // LONG: larger flats, balconies and entrances on one side

export const LOOKS = {
  jattLemonS: slab(LEMON, SOUTH), jattLemonW: slab(LEMON, WEST), jattLemonNew: slab(LEMON, SOUTH, { sheet: WHITE }),
  jattBlueS: slab(BLUE, SOUTH), jattBlueW: slab(BLUE, WEST), jattBlueLongS: slab(BLUE, SOUTH, LONG), jattBlueLongW: slab(BLUE, WEST, LONG),
  jattPeaW: slab(PEA, WEST), jattPeaLong: slab(PEA, SOUTH, LONG), jattPeaNew: slab(PEA, SOUTH, { ...LONG, sheet: WHITE }),
  jattGreyS: slab(PLAIN, SOUTH), jattGreyW: slab(PLAIN, WEST), jattGreyNew: slab(PLAIN, SOUTH, { sheet: WHITE }),
  // The older shops: two floors of yellow plaster under orange tiles.
  jattShops: { style: LAMELLA, walls: ['#d6c08c'], roof: 'gabled', felt: '#c98a5e', tiles: 1, plain: 1, hall: 2 },
  // Shop, boiler house and youth club, 1954: red brick and red tiles, and the tall chimney of the boilers.
  jattBoiler: { style: LAMELLA, walls: ['#7a443a'], brick: 1, felt: '#b06a58', tiles: 1, plain: 1, hall: 1,
    tower: { ring: [-3631.8, 1244.2, -3630.2, 1244.2, -3630.2, 1245.8, -3631.8, 1245.8], h: 15, ground: 1, wall: '#7a443a', brick: 1, cap: '#55504c' } },
};

const HOUSES = [
  // The northern yard.
  [-3650, -1430, 'jattLemonS'], [-3696, -1413, 'jattLemonS'], [-3664, -1323, 'jattLemonW'], [-3616, -1309, 'jattLemonNew'], [-3589, -1342, 'jattLemonW'],
  [-3613, -1389, 'jattLemonW'], [-3657, -1377, 'jattGreyNew'],
  // The middle one.
  [-3502, -1114, 'jattBlueW'], [-3507, -1167, 'jattBlueW'], [-3536, -1214, 'jattBlueS'], [-3586, -1224, 'jattBlueS'], [-3623, -1194, 'jattBlueW'],
  [-3600, -1111, 'jattBlueLongW'], [-3547, -1082, 'jattBlueLongS'], [-3561, -1168, 'jattGreyS'],
  // The southern one.
  [-3517, -1035, 'jattBlueW'], [-3568, -1033, 'jattPeaNew'], [-3623, -1007, 'jattPeaLong'], [-3656, -955, 'jattPeaW'], [-3543, -974, 'jattGreyW'],
  [-3635, -904, 'jattGreyS'], [-3584, -923, 'jattGreyS'],
  [-3693, -1251, 'jattShops'], [-3631, -1243, 'jattBoiler'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
