// Nya Varvet, the navy's yard from 1699 and a prison from 1870 to 1902, before the navy came back, x -5005 to -4500 and z 2500 to 3100 (pipeline/nya-varvet.json): Långa längan's western wing, the prison, Nobis, the barracks and the villas round the cemetery.
// Outlines and eaves are the city's survey, and roofs were read by eye off its aerial photo of 2025. Dates, storeys and what the walls are made of: the city museum's book on its old houses; colours of Långa längan, the
// prison, the red house and Nobis: photos on Wikimedia Commons. The other walls are a guess. docs/reference/nya-varvet.md
import { houseAt, settleHouses } from './settle.js';
import { settleVillas } from './hagen-west.js';
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';

const YELLOW = '#e0c47e', PALE = '#e8dfc8', RED = '#84392e', WHITE = '#ece9e1', TILES = '#c07a56', SHEET = '#474d52', FELT = '#5c656b';
const plaster = (wall, more) => ({ style: LAMELLA, walls: [wall], plain: 1, lights: 0, ...more });
const wood = (wall, more) => ({ style: WOOD, walls: [wall], lights: 0, ...more });
const tiled = { tiles: 1, felt: TILES };
const flat = (wall, deck, more) => ({ style: MODERN, walls: [wall], deck: [deck], noPlant: 1, ...more });
/** White pilasters on the long sides, at these parts of their length. */
const pilasters = (high, wide, at) => ({ fronts: [{ min: 20, parts: [{ from: 0, upto: 1, plates: at.map((u) => [u, 0.1, wide, high, WHITE]) }] }] });
const brickStacks = (at) => [{ at, size: [0.75, 0.5], up: 1.3, col: '#b07c4c', brick: 1 }];
const barrack = (more) => wood(YELLOW, { pitch: 0.3, sheet: FELT, stack: 0, ...more });

export const LOOKS = {
  nvLong: plaster(YELLOW, { foot: [0.7, '#9a978f'], pitch: 0.42, sheet: '#3a3f44', eaves: 0.35 }),
  nvCanteen: wood(RED, { steep: 1, pitch: 0.8, ...tiled }), nvCanteenNeck: wood(RED, { pitch: 0.7, ...tiled }), nvLink: flat('#cfccc2', '#b9bcba', { style: LAMELLA, plain: 1 }),
  nvArrest: plaster('#e3cf98', { brick: 1, foot: [0.6, '#9a978f'], pitch: 0.55, ...tiled }),
  nvGym: plaster(WHITE, { pitch: 0.5, ...tiled }),
  nvCube: flat(WHITE, '#aab8bf', { style: LAMELLA, plain: 1 }), nvCubeLow: flat(WHITE, FELT, { style: LAMELLA, plain: 1 }),
  nvNobis: wood('#e6d594', { pitch: 0.22, sheet: '#5a4a46', stack: 0, chimneys: brickStacks([0.15, 0.55, 0.9]), dress: pilasters(7.7, 0.65, [0.013, 2 / 9, 4 / 9, 5 / 9, 7 / 9, 0.987]) }),
  nvStaff: plaster(PALE, { pitch: 0.65, ...tiled }), nvStaffLow: flat(PALE, '#77693f', { style: LAMELLA, plain: 1, planted: 1 }), // the preschool, its wing under sedum
  nvVirgin: wood(PALE, { steep: 1, pitch: 0.75, sheet: SHEET }),
  nvNobleman: wood(YELLOW, { pitch: 0.55, ...tiled }), nvAlm: wood(YELLOW, { pitch: 0.75, ...tiled }), nvRed: wood(RED, { pitch: 0.55, tin: WHITE, ...tiled }), nvRedLow: flat(RED, '#b89078', { style: WOOD }),
  nvMorgue: plaster(PALE, { pitch: 0.6, ...tiled }), nvBone: { style: LAMELLA, walls: [WHITE], plain: 1, blind: 1, gable: WHITE, pitch: 0.75, ...tiled },
  nvBarrack: barrack(), nvBarrackMid: barrack({ dress: pilasters(9.6, 0.8, [0.012, 0.25, 0.417, 0.583, 0.75, 0.988]) }),
  nvOuthouse: wood(RED, { pitch: 0.6, stack: 0, ...tiled }), nvDark: flat(RED, FELT, { style: WOOD }),
  nvQuay: flat('#b99c6e', '#6a6660', { brick: 1, cap: '#4d4844' }), nvQuayTop: plaster('#4d4844', { pitch: 0.4, eaves: 1.2, shut: 1, tiles: 1, felt: '#8f6450' }), // the dark storey that stands in from the brick, under a roof as wide as the house
  nvQuaySmall: wood(RED, { pitch: 0.3, sheet: '#86625a' }), nvCliff: { style: INDUSTRY, walls: ['#6e3a30'], roof: 'gabled', pitch: 0.22, sheet: '#4b555c', noPlant: 1, lights: 0 },
  nvHallWest: { style: MODERN, walls: ['#e6e7e4'], roof: 'gabled', pitch: 0.2, sheet: '#3f464c', noPlant: 1, lights: 0, dress: { stacks: [{ to: [-0.35, 0.94], u: 0.5, n: 1, w: 6, deep: 1.4, rail: '#9db1b8', from: 1, top: '#3f464c' }] } }, nvHallTop: flat('#e8eae8', '#dde2e1'),
  // The front to the water and the terrace between the two wings, a storey lower; before each wing a slope of glass goes up to its roof.
  nvHallDeck: flat('#e8eae8', '#a8a098', { cap: '#e8eae8', works: [[-4573.3, 2480.4, -4560.2, 2475.7, -4559.3, 2478.4, -4572.3, 2483.1], [-4551.9, 2472.7, -4539.2, 2468.2, -4538.2, 2470.8, -4551, 2475.4]].map((at) => ({ at, skin: 'blueglass', walls: 0.7, rise: 3.7, ridge: 1 })) }),
  nvHallSouth: { style: MODERN, walls: ['#e6e7e4'], roof: 'gabled', pitch: 0.2, sheet: '#454d54', noPlant: 1, lights: 0 }, nvHallLow: flat('#c9ccca', '#59636a'),
  nvFlats: plaster(PALE, { pitch: 0.6, ...tiled }),
  nvShop: plaster('#b0644c', { brick: 1, pitch: 0.22, ...tiled }), nvShopLow: plaster('#b0644c', { brick: 1, pitch: 0.3, ...tiled }),
  nvShopWing: flat('#b0644c', FELT, { style: LAMELLA, brick: 1, plain: 1 }), nvCover: flat('#e4e8ea', '#e4e8ea', { blind: 1 }),
  nvPreschool: wood('#c9a77c', { pitch: 0.45, tiles: 1, felt: '#776f68' }),
};

// [x, z, look], then the roof in the words of gables.js.
const NAMED = [
  [-4528.2, 2592.9, 'nvLong'], [-4574.7, 2603.9, 'nvCanteen'], [-4575.1, 2595.1, 'nvCanteenNeck'], [-4573.4, 2590.5, 'nvLink'], [-4530.1, 3050.4, 'nvLink'], [-4506.9, 2566.3, 'nvArrest'],
  [-4578.4, 2664.2, 'nvGym'], [-4559, 2657.3, 'nvGym'], [-4596, 2647.5, 'nvCube'], [-4602.1, 2653.1, 'nvCubeLow'], [-4525.8, 2686.4, 'nvNobis'], [-4644.1, 2733.5, 'nvStaff'], [-4651.4, 2704.9, 'nvStaffLow'],
  [-4541.2, 2725.2, 'nvVirgin', 'W'], [-4599.6, 2803.8, 'nvNobleman'], [-4629.4, 2842.7, 'nvAlm'], [-4613.9, 2778.2, 'nvMorgue'], [-4696.6, 2878.1, 'nvBone'],
  [-4559.8, 2907.5, 'nvBarrack'], [-4500.5, 2889.8, 'nvBarrack'], [-4518.1, 2943, 'nvBarrackMid', 'U@0:13'], [-4577.6, 2982.2, 'nvOuthouse'], [-4578.4, 2845.2, 'nvDark'],
  [-4540.3, 2625.2, 'nvRed', 'u@-3.4:1.3 u@0.8:1.3 u@5.8:1.3 d@-3.4:1.3 d@-0.8:1.3 d@3.4:1.3'],
  [-4648.5, 2506.2, 'nvQuay'], [-4682.1, 2506.3, 'nvQuaySmall'], [-4616, 2523.4, 'nvCliff'], [-4596.7, 2545.8, 'nvCliff'],
  [-4583.9, 2507.4, 'nvHallWest'], [-4548.2, 2494.5, 'nvHallTop'], [-4555.7, 2482.3, 'nvHallDeck'], [-4571.3, 2535.5, 'nvHallSouth'], [-4547.6, 2521.2, 'nvHallLow'],
  [-4552.8, 3039.3, 'nvFlats'], [-4558.9, 3016.4, 'nvFlats'], [-4547.7, 3061.3, 'nvFlats'], [-4509.3, 3057.6, 'nvFlats'], [-4519.6, 3008.9, 'nvFlats'],
  [-4598.2, 3039.4, 'nvShop'], [-4618.2, 3046.8, 'nvShop'], [-4613.6, 3078.9, 'nvShopLow'], [-4654.7, 3042.9, 'nvPreschool', 'W Hip'],
  // Low wings of those above, in the colour of their house, and a hall under white cloth.
  [-4545.3, 2634.7, 'nvRedLow'], [-4584.9, 3044.6, 'nvShopWing'], [-4623.8, 3030.8, 'nvShopWing'], [-4567.6, 2545.2, 'nvHallTop'], [-4515.1, 2529.6, 'nvHallLow'], [-4731.3, 2508.2, 'nvCover'],
];

// [x, z of the middle in metres, the roof in the words of gables.js].
const VILLAS = [
  [-4759, 2716, 'D@1.7:6'], [-4754, 2739, 'W Hip'], [-4786, 2744, 'V R@0:4'], [-4769, 2766, ''], [-4782, 2791, ''], [-4813, 2775, ''],
  [-4730, 2691, 'u@0.7:3'], [-4867, 2783, 'U@0.2:3.5 D@0:4.5'], [-4849, 2802, 'V L@0.3:4'], [-4872, 2802, ''], [-4846, 2824, 'W'],
  [-4857, 2863, 'V L@0.2:4'], [-4886, 2886, 'ud@-0.3:6.5'], [-4918, 2899, 'D@-1.5:6'], [-4939, 2904, 'I'], [-4976, 2899, 'D@-5.6:4.5 D@4.7:4.5'],
  [-4974, 2936, 'Hip U@2:4 D@-1.2:4'], [-4943, 2632, 'W'], [-4757, 2977, 'V R@0:4.5 l@1:1.5 l@-2:1.5'], [-4737, 2998, 'u@0:4'],
  [-4704, 3018, 'V R@0:4.5 l@1:1.5 l@-2:1.5'], [-4734, 2829, ''], [-4648, 2896, 'V[-1:8.5] L@2.6:9.6'], [-4678, 2965, 'W'], [-4681, 2951, 'D@0.5:3'], [-4658, 2941, ''],
  [-4653, 2962, 'W'], [-4652, 2970, 'U@0:3 D@-0.5:5'], [-4628, 2979, 'U@0:5'], [-4676, 3000, 'Hip'], [-4672, 3010, 'd@0:5'], [-4659, 3018, ''],
  [-4673, 3080, 'W Hip'], [-4697, 3084, 'Hip'], [-4706, 3059, 'Hip U@1:4'], [-4754, 3032, ''], [-4740, 3053, ''], [-4755, 3084, ''], [-4524, 2758, ''],
  [-4652, 2928, ''], [-4731, 2723, ''], [-4627, 2884, 'V'], [-4623, 2896, 'W'], [-4674, 2802, 'flat'],
];
const GARAGES = [[-4741, 2974, 'Hip'], [-4734, 3070, 'P']];
export const PANELS = [[-4731, 2723, '-3.1:0.2,-3:-0.6 0.4:4,-3:-0.6'], [-4627, 2979, '-5.7:-2.6,-4:-1.9 -2.3:0.9,-4:-1.9 1.4:5,-4:-2.9']]; // in the form of grimmered-panels.js

/** What stands and lies on the roofs, as `tops` of slope-works.js. */
const TOPS = [
  // A tall chimney of blue sheet at the back of the northern hall under the rock. Its shadow on the photo of 2025, 32 m long where the eaves of the office throw one of 11 m, makes it about 27 m high
  [-4616, 2523.4, [{ kind: 'stack', col: '#6489a6', w: 1.1, d: 1.1, up: 20, round: 1, at: [-4623.6, 2524] }]],
  // The preschool in the old staff building: twelve windows in its roof, and the chimney
  [-4644.1, 2733.5, [
    { kind: 'pane', w: 1, d: 1.2, at: [-4653.1, 2726.3, -4651.5, 2730, -4646.4, 2741.8, -4645, 2745.5, -4644.6, 2722.5, -4642.7, 2726.5, -4641.2, 2730.2, -4639.7, 2734.2, -4638, 2738, -4636.4, 2741.8, -4638.8, 2748, -4650.5, 2719.8] },
    { kind: 'stack', w: 0.9, d: 0.9, up: 1.4, at: [-4643.7, 2730.3] },
  ]],
];

const within = (x, z) => x > -5005 && x < -4500 && z > 2480 && z < 3100 && (z < 2930 || x > -4766);

/** Sets looks, roofs, walls and panels. Comes after grimmered.js, which has the villas south of z 2840. Returns how many houses it found. */
export function settle(buildings, chance) {
  const found = settleHouses(buildings, NAMED.map(([x, z, look]) => [x, z, look]), LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) {
    if (b.look === 'nvQuay') { // two houses with the same middle, and so with one colour in the list of roofs
      if (b.h > 80) b.look = 'nvQuayTop';
      b.rc = LOOKS[b.look].felt;
    }
    b.gables = houseAt(NAMED, b.r[0])[3];
    if (LOOKS[b.look].roof) b.rs = LOOKS[b.look].roof; // the survey has these as flat
    b.tops = houseAt(TOPS, b.r[0])?.[2] ?? b.tops;
  }
  return found + settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, garages: GARAGES, within });
}
