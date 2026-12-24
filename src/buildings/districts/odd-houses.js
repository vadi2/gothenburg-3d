// Four places on western Hisingen that are no ordinary flats, though the game drew them so: the office in the old yard's brick buildings at Sörhallstorget,
// the brick house in Säterigatan's bend, the flats with a low part behind them, and Jättestensskolan. What is seen and what assumed: docs/reference/odd-houses.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const BRICK = '#875f50', RED = '#a0604a', PALE = '#d3d8da', DARK = '#565b5c', FELT = ['#5f676a', '#5a6265'], WHITE = ['#d6dadb'];
const yard = (more) => ({ style: LAMELLA, plain: 1, fresh: 1, walls: [BRICK], brick: 1, ...more });
const flat = (deck) => yard({ roof: 'flat', cap: '#a9a79f', deck });
const school = (more) => ({ style: LAMELLA, plain: 1, fresh: 1, seed: 6, walls: ['#b4b5b1'], roof: 'flat', cap: '#8b938c', deck: FELT, ...more });

export const LOOKS = {
  oldYardDark: yard({ roof: 'gabled', pitch: 0.3, sheet: DARK, boxes: { at: [] } }), oldYardWhite: yard({ roof: 'hipped', pitch: 0.3, sheet: PALE, boxes: { at: [] } }),
  oldYardFlatDark: flat(FELT), oldYardFlatWhite: flat(WHITE), oldYardTower: flat(WHITE),
  bendHouse: { style: LAMELLA, plain: 1, fresh: 1, walls: [RED], brick: 1, blind: 1, gable: RED, across: { to: [0, 0], brick: 1 }, roof: 'gabled', pitch: 0.12, sheet: '#767e81', boxes: { at: [] } },
  bendSide: { style: LAMELLA, plain: 1, fresh: 1, walls: [RED], brick: 1, blind: 1, gable: RED, across: { to: [0, 0], brick: 1 }, roof: 'flat', cap: '#8a5a48', deck: ['#7d817c'] },
  slopeFlats: { style: LAMELLA, fresh: 1, walls: ['#ddcfae'], roof: 'gabled', pitch: 0.25, sheet: '#9c6254', boxes: { at: [] }, balcony: { cols: ['#dedcd4'], every: 3, to: [-0.98, -0.2] } },
  slopeLow: { style: LAMELLA, plain: 1, fresh: 1, walls: ['#ddcfae'], roof: 'flat', cap: '#b0644f', deck: ['#666c6e'] },
  jattSchool: school(), jattSchoolLow: school({ hall: 1 }),
  jattSchoolWhite: school({ cap: '#d6dadb', deck: WHITE }),
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-2683.6, 515.9, 'oldYardDark'], [-2653.6, 523.4, 'oldYardWhite'], [-2652, 511, 'oldYardFlatWhite'], [-2643.3, 494.9, 'oldYardFlatWhite'], [-2672, 485.7, 'oldYardFlatDark'],
  [-2675, 500, 'oldYardFlatDark'], [-2690, 503, 'oldYardTower'],
  [-3234.9, 519.6, 'bendHouse'], [-3222.4, 521.4, 'bendSide'], [-3363, 312.4, 'slopeFlats'], [-3350.9, 309.9, 'slopeLow'],
  [-3868.3, -1414.9, 'jattSchool'], [-3916.1, -1408.8, 'jattSchoolLow'], [-3925.1, -1461.4, 'jattSchoolLow'], [-3789.2, -1411.8, 'jattSchoolLow'], [-3791.3, -1397.9, 'jattSchoolLow'],
  [-3782.7, -1367.6, 'jattSchoolWhite'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
