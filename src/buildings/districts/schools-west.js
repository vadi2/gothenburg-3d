// Schools, preschools, a care home and a row of shops west of Sannegården and in Kyrkbyn, Bräcke and Tolered, which the game drew as post-war flats or offices.
// Sources, and what is seen and what only assumed: docs/reference/schools-west.md. The ones of several parts are cut by pipeline/blocks/schools.py.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const WHITE = '#dcdbd4', CREAM = '#d9d0b8', BRICK = '#80584a'; // walls
const ORANGE = '#d08a6c', BROWN = '#94786a', PALE = '#d3d8da', GREY = '#767f83', DARK = '#565c60'; // roofs
const SEDUM = ['#747a42', '#6e743f'], RUST = ['#7f5a47', '#775341']; // stonecrop: green-brown, and the red-brown of drier ground
const wall = (col, more) => ({ style: LAMELLA, plain: 1, fresh: 1, seed: 6, walls: [col], boxes: { at: [] }, ...more });
const flat = (deck, more) => ({ roof: 'flat', cap: '#a9adad', deck: [deck].flat(), ...more });
const planted = (deck) => flat(deck, { planted: 1 });
const tiled = (felt, pitch = 0.45) => ({ roof: 'gabled', pitch, felt, tiles: 2 });
const sheet = (col, pitch = 0.15) => ({ roof: 'gabled', pitch, sheet: col });
const HILL = { street: 1 }; // the lower side shows all its floors, the slope covers the other

export const LOOKS = {
  // Sannegårdsskolan's old houses, the hall of 2025 beside them, and the new school down in Sannegården.
  sannLong: wall(CREAM, { ...tiled(ORANGE), hall: 3 }), sannTall: wall(CREAM, { ...tiled(ORANGE, 0.35), hall: 3 }),
  sannLowBrown: wall(CREAM, tiled(BROWN, 0.3)), sannLowGrey: wall(CREAM, sheet(GREY)),
  sannHall: wall(CREAM, { ...tiled(ORANGE, 0.3), ...HILL }), sannHallGrey: wall(CREAM, { ...flat(GREY), ...HILL }),
  sannNewHall: wall('#d5d2c8', flat(DARK)),
  sannNew: wall(WHITE, planted(SEDUM)), sannSports: wall(WHITE, { ...planted(RUST), hall: 2 }), sannSportsLow: wall(WHITE, planted(RUST)),
  careWhite: wall('#b59a83', { brick: 1, ...sheet(PALE, 0.1), wings: 1, ...HILL }), careBrick: wall(BRICK, { brick: 1, ...flat(DARK), ...HILL }),
  careLow: wall(BRICK, { brick: 1, ...flat(DARK) }), careLink: wall('#c9d0d2', flat(PALE)),
  shopsBack: wall('#c9cbc8', { ...flat(GREY), ...HILL }), shopsFront: wall(WHITE, flat(GREY)),
  tolHomes: wall('#c8b9a2', sheet('#a5958a', 0.2)), tolJoin: wall('#c8b9a2', flat('#a5958a')), tolEnd: wall('#c8b9a2', sheet(GREY, 0.2)),
  // Preschools.
  preYellow: wall('#dccf9f', { ...sheet(PALE, 0.12), wings: 1 }), preYellowEnd: wall('#dccf9f', planted(RUST)),
  preHipped: wall(WHITE, { roof: 'hipped', wings: 1, pitch: 0.5, felt: ORANGE }), preAngle: wall(WHITE, { roof: 'hipped', wings: 1, pitch: 0.4, sheet: '#8494a0' }),
  preBlueGrey: wall('#c6c8c4', sheet('#7f909c', 0.14)), preGrey: wall('#c9cbc6', sheet(GREY)), preModules: wall('#c8cac7', flat('#c9cdcb')),
  prePlanted: wall(WHITE, planted(SEDUM)), preOrange: wall(WHITE, tiled(ORANGE, 0.4)), preOrangeAngle: wall(WHITE, { ...tiled(ORANGE, 0.4), wings: 1 }),
  preFelt: wall('#cfcbbd', { ...sheet('#6b6966', 0.2), wings: 1 }), preFeltPale: wall(WHITE, { ...sheet('#9a9088', 0.2), wings: 1 }),
  prePair: wall('#cfd2c4', sheet(DARK, 0.2)), prePairLink: wall('#cfd2c4', flat(DARK)),
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-3607.2, 263.3, 'sannLong'], [-3571.7, 227.7, 'sannTall'], [-3574.2, 205.6, 'sannTall'], [-3552.8, 198.3, 'sannLowBrown'], [-3532.6, 217.2, 'sannLowGrey'],
  [-3528.3, 253.1, 'sannHall'], [-3541.6, 258.3, 'sannHallGrey'], [-3612.5, 324.4, 'sannNewHall'],
  [-3865, 940.3, 'sannNew'], [-3914.8, 933.5, 'sannSports'], [-3908.5, 943.1, 'sannSportsLow'],
  [-3204.1, -805.3, 'careWhite'], [-3171.7, -811.8, 'careBrick'], [-3191.1, -822.9, 'careLow'], [-3183.2, -815.7, 'careLink'],
  [-3282.6, 425.9, 'shopsBack'], [-3288.9, 441.9, 'shopsFront'],
  [-3952.2, -217.3, 'tolHomes'], [-3953.2, -194.3, 'tolHomes'], [-3951.4, -170.1, 'tolHomes'], [-3966.7, -179.8, 'tolJoin'], [-3933.2, -200.6, 'tolJoin'], [-3920.6, -188.6, 'tolEnd'],
  [-3511, 112.9, 'preYellow'], [-3531.9, 109.5, 'preYellowEnd'], [-3499.3, 130.4, 'preYellowEnd'],
  [-3028.5, -795.5, 'preHipped'], [-3784.7, -570.6, 'preAngle'], [-3957.7, -1994.8, 'preBlueGrey'], [-3089.8, -2375.3, 'preGrey'],
  [-3698.3, -1318, 'prePlanted'], [-3381, 250.9, 'preOrange'], [-3935.7, -1512, 'preOrangeAngle'], [-3544.9, 371.8, 'preFelt'], [-3403.4, -627.4, 'preFeltPale'],
  [-3897.8, -1528.6, 'preOrange'], [-3377, -605.2, 'preModules'], [-3841.2, 265.4, 'preModules'], [-3834.4, 287.8, 'preModules'], [-2964.7, -1952, 'preModules'], [-2941.7, -1964.8, 'preModules'],
  [-3758.1, -1499, 'prePair'], [-3745.6, -1511.8, 'prePair'], [-3749.8, -1503, 'prePairLink'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
