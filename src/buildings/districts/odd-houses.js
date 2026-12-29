// Four places on western Hisingen that are no ordinary flats or offices, though the game drew them so: the office in the old yard's brick buildings at Sörhallstorget,
// the brick house in Säterigatan's bend, the flats with a low part behind them, and Jättestensskolan. What is seen and what assumed: docs/reference/odd-houses.md.
import { LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const BRICK = '#875f50', RED = '#a0604a', PALE = '#d3d8da', DARK = '#4b5054', FELT = ['#48545c'], WHITE = ['#d6dadb'], TURQUOISE = '#93abb0';
const yard = (more) => ({ style: LAMELLA, plain: 1, fresh: 1, walls: [BRICK], brick: 1, ...more });
const flat = (deck) => yard({ roof: 'flat', cap: '#a9a79f', deck });
const school = (more) => ({ style: LAMELLA, plain: 1, fresh: 1, seed: 6, walls: ['#b4b5b1'], roof: 'flat', cap: '#8b938c', ...more }); // the layer 'roofs' has the colours of its roofs

export const LOOKS = {
  oldYardDark: yard({ roof: 'gabled', pitch: 0.3, sheet: DARK, boxes: { at: [] } }), oldYardWhite: yard({ roof: 'hipped', pitch: 0.3, sheet: TURQUOISE, sheetBy: { col: PALE, at: [[-2657, 620]] }, boxes: { at: [] } }), // white to the south, pale turquoise to the north
  oldYardPale: flat([TURQUOISE]), oldYardNew: yard({ walls: ['#d3d5d2'], brick: 0, roof: 'gabled', pitch: 0.06, ridge: [-0.2, -0.98], sheet: '#d9dcda', boxes: { at: [] } }), // the hall put up between them after 2023; its walls are not seen
  oldYardFlatDark: flat(FELT), oldYardTower: flat(WHITE),
  bendHouse: { style: LAMELLA, plain: 1, fresh: 1, walls: [RED], brick: 1, blind: 1, gable: RED, roof: 'gabled', pitch: 0.12, sheet: '#767e81', boxes: { at: [] } },
  bendSide: { style: LAMELLA, walls: [RED], brick: 1, blind: 1, gable: RED, roof: 'flat', cap: '#8a5a48', deck: ['#7d817c'] },
  slopeFlats: { style: LAMELLA, fresh: 1, walls: ['#ddcfae'], roof: 'gabled', pitch: 0.25, sheet: '#9c6254', boxes: { at: [] }, balcony: { cols: ['#dedcd4'], every: 3, to: [-0.98, -0.2] } },
  slopeLow: { style: LAMELLA, plain: 1, fresh: 1, walls: ['#ddcfae'], roof: 'flat', cap: '#b0644f', deck: ['#666c6e'] },
  jattSchool: school(),
  jattSchoolWhite: school({ cap: '#d6dadb' }),
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-2683.6, 515.9, 'oldYardDark'], [-2653.6, 523.4, 'oldYardWhite'], [-2652, 511, 'oldYardPale'], [-2643.3, 494.9, 'oldYardPale'], [-2656.6, 491.4, 'oldYardNew'], [-2672, 485.7, 'oldYardFlatDark'],
  [-2675, 500, 'oldYardFlatDark'], [-2690, 503, 'oldYardTower'],
  [-3234.9, 519.6, 'bendHouse'], [-3222.4, 521.4, 'bendSide'], [-3363, 312.4, 'slopeFlats'], [-3350.9, 309.9, 'slopeLow'],
  [-3868.3, -1414.9, 'jattSchool'], [-3923.2, -1405.5, 'jattSchool'], [-3908.2, -1440, 'jattSchool'], [-3925.1, -1461.4, 'jattSchool'], [-3789.2, -1411.8, 'jattSchool'], [-3791.3, -1397.9, 'jattSchool'],
  [-3782.7, -1367.6, 'jattSchoolWhite'],
];

export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, /^oldYard(Pale|FlatDark)$/);
  return found;
};
