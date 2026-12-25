// Named houses, and roofs made of several parts, in the western half of Toltorp in Mölndal. Toltorpsskolan: the white house of 1931 with its gym, and the red wooden one of 1918, cut apart by
// pipeline/blocks/toltorp_school.py. Sources, and what is a guess: docs/reference/toltorp.md.
import { LAMELLA, STONE, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';
import { ROOFS } from './toltorp-west-roofs.js';

const TILES = '#c8714d', RED = '#8c3a2d', STONE_FOOT = '#8d867b', YARD = [-0.69, -0.72]; // the way the front of 1918 faces, [east, north]
const white = (more) => ({ style: LAMELLA, plain: 1, walls: ['#e9e7df'], lights: 0, ...more });

// `gables`: gables and dormers off the photos of 2017 and 2021, in the words of gables.js.
export const LOOKS = {
  toltorpSchoolWhite: white({ style: STONE, felt: TILES, roof: 'hipped', street: 1, foot: [4, '#d6d3ca', 0, 1], gables: '~0.85 Hip d@-2.6:20.8 D@9.9:3.4 u@-8.9:1.3 u@-2.3:1.3 u@4.3:1.3 u@10.9:1.3',
    art: [{ kind: 'schooldoor', to: [0.72, -0.69], min: 25, m: 28.8, sill: 3.4 }],
  }),
  toltorpSchoolGym: white({ felt: TILES, roof: 'hipped', gables: '~0.9 Hip', hall: 1 }),
  toltorpSchoolLink: white({ felt: '#75675f', roof: 'flat', hall: 1 }),
  toltorpSchoolRed: {
    style: WOOD, walls: [RED], felt: TILES, roof: 'hipped', gables: '~0.86 Hip UD@-4.3:10.6 l@0:5.2 u@4.4:2.6', foot: [0.9, STONE_FOOT], hall: 2,
    art: [{ kind: 'year1918', to: YARD, hex: RED, foot: 0.9 }, { kind: 'whiteboards', foot: 0.9, joint: [984.8, -4101.7] }],
  },
  // The middle of a villa of 565,3973: four rows of solar panels from wall to wall, pale rims (2017 and 2021).
  toltorpSolar: white({ felt: '#a1a7ab', roof: 'flat', cap: '#d5d8d8', board: 0.3, hall: 2, solar: { at: [[558.5, 3973.6, 564.4, 3983.1, 1.3], [559.9, 3972.7, 565.8, 3982.2, 1.3], [561.2, 3971.9, 567.1, 3981.4, 1.3], [562.5, 3971.1, 568.4, 3980.6, 1.3]] } }),
  toltorpFlatVilla: white({ roof: 'flat', board: 0.3 }), // the parts beside it
};

// x, z, look, height, 1 to use it, roof, floors.
const HOUSES = [
  [959.3, 4094.1, 'toltorpSchoolWhite', undefined, 0, undefined, 3], [975, 4078, 'toltorpSchoolLink'], [982.2, 4092, 'toltorpSchoolGym'], [986.5, 4108.5, 'toltorpSchoolRed'],
  [562.8, 3977.3, 'toltorpSolar'], [551.9, 3980.1, 'toltorpFlatVilla'], [556.3, 3977.4, 'toltorpFlatVilla'], [570.6, 3973.8, 'toltorpFlatVilla'],
];

// Houses made of several parts, and three in a row: x, z, the roof in the words of gables.js, its colour, and the walls (READ_WALLS in ../colours.js) where the parts would differ. The other roofs are in toltorp-west-roofs.js.
const PARTS = [
  [756, 3489.4, 'Hip d@0.5:7', '#6b6861'], [772.5, 3494.9, 'Hip d@1:7', '#66645f'], [789.5, 3500.4, 'Hip d@1.5:7', '#565d60'], // three houses in a row, a wide window in each roof to the south
  [704.2, 3987.8, 'UD@0:4.6'], [618, 3334.8, 'W', '#8a6452'],
  [389.2, 3797.9, undefined, '#4a4540'], [382.6, 3802.9, undefined, '#c9d0d6'],
  [820, 3611.6, undefined, '#a8a098', 'white'], [823.5, 3619.8, undefined, '#e0dfda', 'white'],
  [920.5, 3315.5, 'V ~0.3', '#8a8468', 'white'], [918.5, 3323.4, 'V ~0.3', '#8a8468', 'white'], [925.6, 3323.2, undefined, '#b9685a', 'white'],
];

const ROOFED = [...PARTS, ...ROOFS];

export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (LOOKS[b.look]) b.gables = LOOKS[b.look].gables;
    const [x, y] = b.r[0];
    if (b.mh || x < -200 || x > 10200 || y > -32900 || y < -41600) continue; // western Toltorp, dm
    const roof = houseAt(ROOFED, b.r[0]);
    if (roof) { b.gables = roof[2]; b.rc = roof[3] ?? b.rc; b.wall = roof[4] ?? b.wall; }
  }
  return found;
};
