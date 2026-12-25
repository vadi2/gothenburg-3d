// Named houses in the western half of Toltorp in Mölndal. Toltorpsskolan: the white house of 1931 with its gym, and the red wooden one of 1918, cut apart by
// pipeline/blocks/toltorp_school.py. Sources, and what is a guess: docs/reference/toltorp.md.
import { LAMELLA, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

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
};

// x, z, look, height, 1 to use it, roof, floors.
const HOUSES = [
  [959.3, 4094.1, 'toltorpSchoolWhite', undefined, 0, undefined, 3], [975, 4078, 'toltorpSchoolLink'], [982.2, 4092, 'toltorpSchoolGym'], [986.5, 4108.5, 'toltorpSchoolRed'],
];

export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) b.gables = LOOKS[b.look].gables;
  return found;
};
