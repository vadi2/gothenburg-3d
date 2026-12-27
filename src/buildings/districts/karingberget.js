// What is no villa on Käringberget and by Hinsholmskilen, x -6592 to -6000, z 3000 to 5168: barracks and halls of the old coastal artillery regiment, the school, terraces and homes round courts (T69).
// Outlines and eaves are the city's survey, roofs and the colours of walls that show are read off its aerial photo of 2025; windows, doors and the walls that lie in shade are a guess: docs/reference/karingberget.md.
// The houses are in public/data/far-houses.json; the villas get their walls in grimmered.js and their roofs in western-villas.js.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { all, houseAt, nameLooks, settleHouses } from './settle.js';

const YELLOW = '#e2cf9c', WHITE = '#e6e3da', RED = '#8c4a3f', GREY = '#a3a9aa', PALE = '#c9cbc6', SEDUM = '#85763f', DARK = '#444c54', TILES = '#9c7264', ORANGE = '#b9794f';
const NORTH = [-0.25, 0.97], EAST = [0.97, 0.25], away = (d) => d.map((v) => -v);

const plaster = (more) => ({ style: LAMELLA, walls: [YELLOW], plain: 1, roof: 'gabled', stack: 0, ...more });
/** Yellow plaster under tiles; `pitch`: metres the roof rises per metre. */
const barracks = (felt, pitch = 0.42, more) => plaster({ pitch, tiles: 1, felt, ...more });
const hall = (wall, sheet, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', pitch: 0.16, sheet, noPlant: 1, lights: 0, ...more });
const flatHall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: PALE, noPlant: 1, ...more });
const school = (felt, more) => ({ style: LAMELLA, walls: ['#d3cfc4'], plain: 1, fresh: 1, roof: 'flat', felt, cap: '#8d9296', noPlant: 1, stack: 0, ...more });

const UNIT = 5.3; // m from one chimney of a terrace to the next on the photo
/** Two floors, a door each on the side of the street, a wide window and a door to the garden on the other. */
const terrace = (ridge, street) => ({ style: LAMELLA, walls: [WHITE], blind: 1, gable: WHITE, roof: 'gabled', pitch: 0.12, pasted: 1, felt: '#7d868c', plain: 1, ridge, stacks: { every: UNIT, to: away(street), size: [0.6, 0.35], high: 1, col: WHITE },
  terrace: { unit: UNIT, white: '#f0eee8', fronts: [
    { to: street, parts: [{ door: '#5d6f78', u: 0.6, w: 0.95, over: 1 }, { win: 1, u: 2.1, w: 0.7, y: [1.1, 2.1] }, { win: 2, u: 3.3, w: 1.4, y: [0.95, 2.2] }, { win: 2, u: 0.7, w: 1.4, y: [3.6, 4.7] }, { win: 2, u: 3.2, w: 1.5, y: [3.6, 4.7] }] },
    { to: away(street), parts: [{ win: 3, u: 0.5, w: 2.4, y: [0.6, 2.2] }, { door: '#d9d6cc', u: 3.5, w: 0.95, glass: 1 }, { win: 3, u: 0.6, w: 2.1, y: [3.5, 4.7] }, { win: 2, u: 3.3, w: 1.4, y: [3.5, 4.7] }] },
  ] } });
/** Homes round courts, one floor behind white walls. */
const courts = (felt) => ({ style: LAMELLA, walls: [WHITE], plain: 1, roof: 'flat', felt, cap: WHITE, board: 0.3, noPlant: 1, stack: 0 });

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('karingberget', [
  ...all(barracks(TILES), [[-6165.95, 3263.65], [-6187.1, 3336.35], [-6202.35, 3431.8], [-6321.8, 3567.6], [-6256.8, 3569.6], [-6154.5, 3623.5], [-6135.55, 3611.1]]),
  ...all(barracks(ORANGE), [[-6186, 3497.75], [-6017.65, 3645.45], [-6063.25, 3665.85]]),
  ...all(barracks('#a9806a'), [[-6105.4, 3512.1], [-6040.3, 3650.1]]),
  [-6143.8, 3436.7, plaster({ roof: undefined, felt: '#8a6f64', skirt: [5.3, 2.1, '#8a6f64'] })], // slopes to the street and to the court, all round
  [-6108.95, 3422.15, barracks('#8a6f64', 0.35)],
  ...all(plaster({ pitch: 0.2, sheet: '#59636c', walls: ['#d8cfb8'], lights: 0 }), [[-6055.6, 3389.75], [-6039.4, 3389.6], [-6023.5, 3389.6]]),
  ...all(plaster({ pitch: 0.3, sheet: DARK, walls: [RED] }), [[-6481.3, 3382.75], [-6459.9, 3413]]),
  [-6465.55, 3088.1, plaster({ pitch: 0.35, roof: 'hipped', sheet: '#7b838a', walls: [GREY] })],
  ...all(plaster({ roof: 'flat', felt: '#66727a', cap: WHITE, walls: ['#ddd8ca'], noPlant: 1 }), [[-6392.85, 3406.35], [-6417.75, 3432.7]]),
  [-6218.7, 4706.2, barracks('#a07c6c', 0.2, { walls: ['#d9d2c0'] })],
  [-6347.2, 4200.5, plaster({ pitch: 0.1, sheet: '#6f7a80', walls: [WHITE] })],
  // By the quay: six boat halls side by side, the works with its slip, the garages.
  ...all(hall(GREY, '#8f979c', { pitch: 0.22, ridge: [0.94, 0.34] }), [[-6464.35, 2990.65], [-6476.15, 3023.35], [-6472.2, 3012.45], [-6468.3, 3001.55], [-6484, 3045.15], [-6480.1, 3034.25]]),
  ...all(hall(GREY, '#858d93', { pitch: 0.06 }), [[-6428.6, 3039.8], [-6378.3, 3059.1]]),
  [-6406.45, 3041.05, hall(GREY, DARK, { pitch: 0.2 })],
  [-6415.15, 3024.45, flatHall(GREY, '#7a868d')],
  [-6237.9, 3124, hall('#c9c7ba', '#cdd0c9', { pitch: 0.3, plain: 1, blind: 1, terrace: { unit: 11, white: '#c9c7ba', homes: [{ line: [-6247.3, -3109.1, -6253.7, -3117.9], parts: [{ u: 2.2, w: 6.5, board: '#2c2f2e', y: [-4, 3.6] }] }] } })], // a tent, open towards the quay: the dark inside is a field on its short side
  [-6268.8, 3431.7, hall(RED, '#333b43', { pitch: 0.06 })], // the hall with the black roof, in the wood
  [-6133.05, 3481.25, hall(PALE, '#b9bfbf', { pitch: 0.1 })],
  [-6197.4, 3463.85, flatHall(GREY, '#414f57')],
  ...all(flatHall('#d8cfb8', '#59636c', { style: LAMELLA, plain: 1, stack: 0 }), [[-6039.35, 3376.5], [-6039.35, 3402.8]]), // low, between the wings of the H
  [-6287.5, 3116.1, hall(RED, '#4d575e')],
  [-6293.7, 3129.7, flatHall(RED, '#4d565d')],
  ...all(hall(RED, DARK, { pitch: 0.3 }), [[-6482.1, 3560.65], [-6433.95, 3565.45], [-6528.7, 3631.3], [-6377.45, 3516.75]]),
  [-6019.9, 3275.6, flatHall('#b9a58f', '#65727b')],
  [-6022.7, 3171.75, flatHall(RED, '#74828d')],
  ...all(flatHall(PALE, '#b9bfbf'), [[-6132.5, 3351.05], [-6296.3, 3479.5], [-6109.6, 3617.8]]),
  ...all(flatHall(GREY, '#76828a', { cap: '#7f878a' }), [[-6479.6, 3071.35], [-6361.25, 3082.1], [-6275.35, 3134.4], [-6172.4, 3553.3], [-6079.8, 3606.5], [-6224.3, 3895.3], [-6274.05, 3990.15], [-6373.85, 4808.15]]), // garages and stores
  ...all(flatHall(RED, '#4a535b', { cap: '#5b4642' }), [[-6220.55, 3115.5], [-6140, 3317.4], [-6507.05, 3400.7], [-6463.5, 3396.65]]),
  [-6134.2, 3516.5, flatHall('#d9cfb4', '#66727b')],
  // The school: sedum on its low parts, a terrace on the side of the yard, and a storey more under dark sheet and solar panels between them.
  ...all(school(SEDUM), [[-6386.55, 3774.5], [-6361.5, 3832.3], [-6353.2, 3806.3]]),
  [-6370.75, 3810.7, school('#a39d93')],
  [-6369.25, 3800, school(undefined, { roof: 'hipped', pitch: 0.14, tiles: 1, sheet: '#454c53', walls: ['#8f9599'] })],
  // Hinsholmskilen: boathouses, terraces, homes round courts.
  ...all(hall('#7a4a40', '#5f6c73', { pitch: 0.3 }), [[-6486.95, 4976.45], [-6481.35, 4974.25], [-6470.2, 4969.7], [-6464.7, 4967.55], [-6459.2, 4965.25], [-6451.2, 4961.95], [-6475.8, 4971.95], [-6436.4, 4956]]),
  ...all(terrace([0.97, 0.25], NORTH), [[-6083.85, 5139.7], [-6012.15, 5156.7]]),
  [-6054.15, 5149.55, terrace([-0.25, 0.97], EAST)],
  ...all(courts('#6d787f'), [[-6165.3, 5105.85], [-6126, 5132.25], [-6182.15, 5151.1]]),
]);
export { LOOKS };

/** A long dormer under red sheet on the slope towards the wood, on each barracks: w along the ridge, d up the slope. */
const attic = (x, z, w, d) => [{ kind: 'box', col: '#a15650', w, d, at: [x, z] }];
const TOPS = [
  [-6165.95, 3263.65, attic(-6169.3, 3262, 22, 5.6)], [-6187.1, 3336.35, attic(-6190.6, 3333.9, 22, 5.6)], [-6202.35, 3431.8, attic(-6205.7, 3430, 22, 5.6)], [-6186, 3497.75, attic(-6189.4, 3496.2, 21.5, 4.6)],
  [-6321.8, 3567.6, attic(-6325.6, 3567.7, 22, 5)], [-6256.8, 3569.6, attic(-6260.6, 3569, 22, 5.6)],
];

/** Sets their looks, and what stands on the roofs. Comes before western-villas.js, which has the villas. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!b.look?.startsWith('karingberget')) continue;
    if (b.words && b.words !== 'flat' && LOOKS[b.look].roof === 'gabled') b.gables = b.words; // bent plans: a roof on each wing
    b.tops = houseAt(TOPS, b.r[0])?.[2];
  }
  return found;
}
