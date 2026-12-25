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

// Row houses on the hill to the west: white, a storey and a half, with a line of small box dormers towards the garden only.
const row = (dormers, to, more) => ({ style: LAMELLA, walls: ['#dad9d2'], roof: 'gabled', pitch: 0.8, tiles: 2, plain: 1, trim: 1, foot: [0.5, PLINTH], seed: 6,
  boxes: { sill: 1, at: Array.from({ length: dormers }, (_, i) => 0.1 + (0.8 * i) / (dormers - 1)), wide: 1, to }, ...more });

// The point blocks: white at the corners to the east and the west, salmon at the two others. The south-east side is seen in no photo, its white end is assumed.
const WHITE_CORNERS = [{ to: [0.47, 0.88], from: 0, upto: 0.35 }, { to: [-0.88, 0.47], from: 0.55, upto: 1 }, { to: [-0.47, -0.88], from: 0, upto: 0.3 }, { to: [0.88, -0.47], from: 0.65, upto: 1 }]
  .map((part) => ({ ...part, col: '#dcdcd6' }));

export const LOOKS = {
  jattLemonS: slab(LEMON, SOUTH), jattLemonW: slab(LEMON, WEST), jattLemonNew: slab(LEMON, SOUTH, { sheet: WHITE }),
  jattBlueS: slab(BLUE, SOUTH), jattBlueW: slab(BLUE, WEST), jattBlueLongS: slab(BLUE, SOUTH, LONG), jattBlueLongW: slab(BLUE, WEST, LONG),
  jattPeaW: slab(PEA, WEST), jattPeaLong: slab(PEA, SOUTH, LONG), jattPeaNew: slab(PEA, SOUTH, { ...LONG, sheet: WHITE }),
  jattGreyS: slab(PLAIN, SOUTH), jattGreyW: slab(PLAIN, WEST), jattGreyNew: slab(PLAIN, SOUTH, { sheet: WHITE }),
  // The older shops: two floors of yellow plaster under orange tiles.
  jattShops: { style: LAMELLA, walls: ['#d6c08c'], roof: 'gabled', felt: '#c98a5e', tiles: 2, plain: 1, hall: 2 },
  jattRow5: row(5, SOUTH), jattRow6: row(6, SOUTH), jattRow10: row(10, SOUTH), jattRow12: row(12, SOUTH), jattRow6W: row(6, WEST), jattRow6Red: row(6, WEST, { tip: '#a3564a' }),
  // Three later point blocks by the crossing: salmon plaster, white balconies (their white corners are not made), low hipped roofs of grey sheet.
  jattPoint: { style: LAMELLA, walls: ['#cda491'], roof: 'hipped', pitch: 0.18, sheet: '#8b9396', fresh: 1, seed: 6, stretch: WHITE_CORNERS, balcony: { cols: ['#dcdcd6'], every: 2, to: [-0.45, -0.89] } },
  // Shop, boiler house and youth club, 1954: red brick and red tiles, and the tall chimney of the boilers.
  jattBoiler: { style: LAMELLA, walls: ['#7a443a'], brick: 1, felt: '#b06a58', tiles: 2, plain: 1, hall: 1,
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
  // The rows on the hill, and the point blocks.
  [-3923, -1208, 'jattRow10'], [-3923, -1276, 'jattRow5'], [-3870, -1270, 'jattRow12'], [-3844, -1199, 'jattRow12'], [-3815, -1264, 'jattRow6'],
  [-3789, -1193, 'jattRow6'], [-3773, -1260, 'jattRow6'], [-3916, -1239, 'jattRow6W'], [-3847, -1231, 'jattRow6Red'], [-3808, -1226, 'jattRow6W'], [-3771, -1222, 'jattRow6W'],
  [-3442, -1166, 'jattPoint'], [-3426, -1125, 'jattPoint'], [-3376, -1137, 'jattPoint'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
