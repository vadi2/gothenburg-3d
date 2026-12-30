// Schools, preschools, a care home and a row of shops on Hisingen west of x -2900 (Kyrkbyn with Bräcke, Eriksberg, Jättesten, Tolered), which the game drew as post-war flats or offices.
// Sources, and what is seen and what only assumed: docs/reference/schools-west.md. The ones of several parts are cut by pipeline/blocks/schools.py.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';
import { SHOPS_ROOF } from './eriksberg-roofs.js';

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
  // Bräckeskolan's old houses and the hall finished beside them between 2023 and 2025; Taubeskolan in Eriksberg with its sports hall.
  brackeLong: wall(CREAM, { ...tiled(ORANGE), hall: 3 }), brackeTall: wall(CREAM, { ...tiled(ORANGE, 0.35), hall: 3 }),
  brackeLowBrown: wall(CREAM, tiled(BROWN, 0.3)), brackeLowGrey: wall(CREAM, sheet(GREY)),
  brackeHall: wall(CREAM, { ...tiled(ORANGE, 0.3), ...HILL }), brackeHallGrey: wall(CREAM, { ...flat(GREY), ...HILL, blind: 1 }),
  brackeNewHall: wall('#d5d2c8', { ...flat(DARK), hall: 3 }),
  taubeSchool: wall(WHITE, { ...planted(SEDUM), hall: 3 }), taubeSports: wall(WHITE, { ...planted(RUST), hall: 2 }), taubeSportsLow: wall(WHITE, planted(RUST)),
  careWhite: wall('#b59a83', { brick: 1, ...sheet(PALE, 0.1), wings: 1, ...HILL }), careBrick: wall(BRICK, { brick: 1, ...flat(DARK), ...HILL }),
  careLow: wall(BRICK, { brick: 1, ...flat(DARK) }), careLink: wall('#c9d0d2', flat(PALE)),
  shopsBack: wall('#c9cbc8', { ...flat('#4b5862', { noPlant: 1, works: SHOPS_ROOF }), ...HILL }), shopsFront: wall(WHITE, flat('#4b5862', { noPlant: 1 })),
  yardHomes: wall('#c8b9a2', { ...sheet('#a5958a', 0.2), span: 15 }), yardJoin: wall('#c8b9a2', flat('#a5958a')), yardEnd: wall('#c8b9a2', sheet(GREY, 0.2)),
  // Preschools.
  preYellow: wall('#dccf9f', { ...sheet(PALE, 0.12), wings: 1 }), preYellowEnd: wall('#dccf9f', planted(RUST)),
  preHipped: wall(WHITE, { roof: 'hipped', wings: 1, pitch: 0.5, felt: ORANGE }), preAngle: wall(WHITE, { roof: 'hipped', wings: 1, pitch: 0.4, sheet: '#5d6c79', cells: [{ at: [[-3797.5, -559.6], [-3763, -569], [-3764.1, -573.4], [-3798.6, -564]], rows: 4, cols: 24, fill: [0.93, 0.93] }] }),
  preBlueGrey: wall('#c6c8c4', { ...sheet('#53626f', 0.14), cells: [
    { at: [[-3966.4, -2013.8], [-3964.9, -1987.4], [-3959, -1987.7], [-3960.4, -2014.1]], rows: 3, cols: 16, fill: [0.96, 0.9] },
    { at: [[-3948.8, -1993], [-3949.9, -2013], [-3955.8, -2012.7], [-3954.8, -1993]], rows: 3, cols: 12, fill: [0.96, 0.9] },
  ] }), preGrey: wall('#c9cbc6', sheet(GREY)), preModules: wall('#c8cac7', flat('#c9cdcb')),
  prePlanted: wall(WHITE, planted(SEDUM)), preOrange: wall(WHITE, tiled(ORANGE, 0.4)), preOrangeAngle: wall(WHITE, { ...tiled(ORANGE, 0.4), wings: 1 }),
  preFelt: wall('#cfcbbd', { ...sheet('#6b6966', 0.2), wings: 1 }), preFeltPale: wall(WHITE, { ...sheet('#9a9088', 0.2), wings: 1 }),
  // The hut by the street at Jättestensskolan, whose end wall is painted: src/landmarks/wall-paintings.js.
  paintedHut: wall('#d9d2bd', { roof: 'skillion', pitch: 0.17, ridge: [-0.91, 0.42], falls: [-3753, 1409], sheet: '#2f4a3c', soffit: '#2f4a3c', eaves: 0.15, shut: 1, sober: 1, gable: '#d9d2bd', across: { to: [0.92, -0.39] } }),
  prePair: wall('#cfd2c4', sheet(DARK, 0.2)), prePairLink: wall('#cfd2c4', flat(DARK)),
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-3607.2, 263.3, 'brackeLong'], [-3571.7, 227.7, 'brackeTall'], [-3574.2, 205.6, 'brackeTall'], [-3552.8, 198.3, 'brackeLowBrown'], [-3532.6, 217.2, 'brackeLowGrey'],
  [-3528.3, 253.1, 'brackeHall'], [-3541.6, 258.3, 'brackeHallGrey'], [-3612.5, 324.4, 'brackeNewHall'],
  [-3865, 940.3, 'taubeSchool'], [-3914.8, 933.5, 'taubeSports'], [-3908.5, 943.1, 'taubeSportsLow'],
  [-3204.1, -805.3, 'careWhite'], [-3171.7, -811.8, 'careBrick'], [-3191.1, -822.9, 'careLow'], [-3183.2, -815.7, 'careLink'],
  [-3282.6, 425.9, 'shopsBack'], [-3288.9, 441.9, 'shopsFront'],
  [-3952.2, -216.1, 'yardHomes'], [-3995.3, -208.6, 'yardHomes'], [-3969.2, -189.9, 'yardHomes'], [-3965.8, -168.7, 'yardHomes'], [-3967.9, -179.6, 'yardJoin'], [-3997.9, -173.9, 'yardJoin'], [-3964.7, -161.1, 'yardJoin'], [-3933.2, -200.6, 'yardJoin'], [-3920.6, -188.6, 'yardEnd'],
  [-3511, 112.9, 'preYellow'], [-3531.9, 109.5, 'preYellowEnd'], [-3499.3, 130.4, 'preYellowEnd'],
  [-3028.5, -795.5, 'preHipped'], [-3784.7, -570.6, 'preAngle'], [-3957.7, -1994.8, 'preBlueGrey'], [-3089.8, -2375.3, 'preGrey'],
  [-3698.3, -1318, 'prePlanted'], [-3381, 250.9, 'preOrange'], [-3935.7, -1512, 'preOrangeAngle'], [-3544.9, 371.8, 'preFelt'], [-3403.4, -627.4, 'preFeltPale'],
  [-3897.8, -1528.6, 'preOrange'], [-3377, -605.2, 'preModules'], [-3841.2, 265.4, 'preModules'], [-3834.4, 287.8, 'preModules'], [-2964.7, -1952, 'preModules'], [-2941.7, -1964.8, 'preModules'],
  [-3758.1, -1396.9, 'paintedHut'], [-3758.1, -1499, 'prePair'], [-3745.6, -1511.8, 'prePair'], [-3749.8, -1503, 'prePairLink'],
];

export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.deck) b.rc = undefined; // or the layer 'roofs' wins over the deck
  return found;
};
