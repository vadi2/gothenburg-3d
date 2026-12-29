// Beyond the northern edge of the map, x 3200 to 3759, z -3330 to -5090: the flats and rows behind Kviberg's old stables, Kvibergshusen, the white estate under tiles north of them, the ring of brick
// with its three-cornered towers at Gregorianska gatan and Julianska gatan, the slabs under white sheet at Halvsekelsgatan, and the works west of them (T54).
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js. Where each look comes from, and what is a guess: docs/reference/kvibergshusen.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const FELT = '#5b656e', WHITE = '#e6e5e0', REDBRICK = '#8a4f40', ORANGE = '#bd6a44', BROWN = '#7d5a4b', DARK = '#4f585f', PALEBLUE = '#9bafba';
const NOWHERE = 99; // no balcony of the shader's: they are in `dress`
/** The two ways the long walls of a house look, [east, north], from the bearing of those walls in degrees north of east: the right-hand side of it, and the other. */
const right = (deg) => [Math.sin(deg * Math.PI / 180), -Math.cos(deg * Math.PI / 180)];
const left = (deg) => right(deg + 180);
const row = (to, rail, every, w, more) => ({ to, rail, every, w, deep: 1.5, ...more });
/** `n` points on a wall from (x, z) to (x1, z1), each in the middle of its part, as `at` of balcony-stacks.js wants them: [east, north]. */
const along = (x, z, x1, z1, n, shift = 0.5) => Array.from({ length: n }, (_, i) => [x + (x1 - x) * (i + shift) / n, -(z + (z1 - z) * (i + shift) / n)]);

/** Flats of any height under a flat roof; `rows`: balconies as in balcony-stacks.js. */
const flats = (wall, rows, more) => ({ style: LAMELLA, walls: [wall], brick: 0, roof: 'flat', felt: FELT, board: 0.4, cap: '#a9aeae', stack: 0, balcony: { cols: [WHITE], from: NOWHERE, to: rows[0].to }, dress: { stacks: rows }, ...more });
/** Three or four floors under tiles, or with `sheet` under metal. */
const tiled = (wall, tile, rows, more) => flats(wall, rows, { roof: 'gabled', tiles: 1, felt: tile, pitch: 0.42, eaves: 0.4, lights: 0, span: 16, cap: undefined, soffit: '#e6e2d8', ...more });
const flat = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const home = (tile, more) => ({ style: LAMELLA, walls: ['#ddd5c4'], brick: 0, roof: 'gabled', tiles: 1, felt: tile, pitch: 0.42, eaves: 0.4, stack: 0, plain: 1, soffit: '#e6e2d8', ...more });

// ---- Kvibergshusen: white, 240 metres long; to the west balconies all along, in turn behind blue glass and dark red, to the east strips of small red ones set in the wall
const WEST = left(74), EAST = right(74);
const SOUTH_SLAB = [3546.4, -3481.8, 3612.8, -3712.5]; // its western wall, from south to north
/** One of the lift houses on its roof, `down` metres from the northern end, in the eastern half of it: [east, north, …]. */
const liftHouse = (down) => ({ ring: [[-4, 5.6], [4, 5.6], [4, 11.4], [-4, 11.4]].flatMap(([u, v]) => { const x = 3612.8 + WEST[1] * -(down + u) + EAST[0] * v, n = 3712.5 - EAST[0] * (down + u) + EAST[1] * v; return [x, n]; }), h: 38.4, wall: '#d6d8d6', brick: 0, cap: '#a9aeae', style: LAMELLA, noPlant: 1, deck: FELT, blind: 1, gable: '#d6d8d6' });
const kvibergSouth = flats('#e8e8e5', [
  ...[[0.125, '#8da3b3'], [0.375, '#8da3b3'], [0.625, '#5d3a40'], [0.875, '#5d3a40']].map(([shift, rail]) => ({ to: WEST, at: along(...SOUTH_SLAB, 10, shift), w: 5.7, deep: 1.5, rail, field: '#d9dad6' })),
  { to: EAST, every: 24, w: 4.2, deep: 0.35, rail: '#8b3f45', field: '#b98d8b' },
], { gable: '#7c3b3f', cap: '#6d7478', noPlant: 1, tower: Array.from({ length: 9 }, (_, i) => liftHouse(18 + i * 25.3)) });
const kvibergNorth = flats('#e2ded2', [{ to: WEST, every: 7.6, w: 6.6, deep: 1.6, rail: '#6f94b4', field: '#d9d8d0' }], { cap: '#dcdedd' });

// ---- the ring at Gregorianska gatan: slabs of red brick with small balconies towards the yard, round towers with three corners in pale blue sheet
const wall = (rows, more) => flats('#8a4f40', rows, { brick: 1, walls: ['#8f5443'], cap: '#6b6f70', noPlant: 1, ...more });
/** One of the towers with three corners: ribbed sheet of the 1980s, small windows, and at one corner (`at`, 0 to 2) glazed balconies one over the other that go round it, over an open ground floor. `ring`: the corners [x, z],
 * anticlockwise as one sees them from above; `high`: metres to the edge of the roof, as in far-houses.json. As in the photo of the northern two; at the next corner the tall windows of a studio. */
const FIRST = 2.3, STACK = 2.9;
const pane = (at, y, w = 1.05) => ({ win: 1, u: at - w / 2, w, y: [y + 1.05, y + 2.25] });
const tower = (ring, at, high) => {
  const storey = (high - 0.4 - FIRST) / 12, upwards = (parts) => Array.from({ length: 12 }, (_, i) => parts(FIRST + i * storey, i)).flat();
  return {
    ...flats(PALEBLUE, [{}], { cap: '#6d777c', balcony: { cols: [WHITE], from: NOWHERE, to: [0, 1] } }), dress: undefined, blind: 'sheet', gable: PALEBLUE,
    terrace: {
      white: '#e4e7e6', homes: ring.map(([x0, z0], i) => {
        const [x1, z1] = ring[(i + 1) % 3], L = Math.hypot(x1 - x0, z1 - z0), ends = (i + 1) % 3 === at, starts = i === at;
        const from = (d, w = 0) => (starts ? d : L - d - w); // metres from the corner with the balconies, or from the end of a wall without
        const studio = ends ? 0.9 : i === (at + 1) % 3 ? L - 3.1 : undefined; // where the tall windows begin
        const small = [5.6, 8.7, 10.5, 14.4, 16.2, 19.4, ...(ends || starts ? [] : [2.4])].map((d) => from(d)).filter((u) => u > 1 && u < L - 1 && !(studio !== undefined && Math.abs(u - studio - 1.1) < 2));
        const stack = ends || starts ? [
          { board: '#4b5256', raised: 1, u: from(0, 4.6), w: 4.6, y: [-3, FIRST] }, { board: '#e4e7e6', raised: 1, off: 0.02, u: from(0, 0.22), w: 0.22, y: [-3, FIRST] },
          { board: '#dfe3e2', raised: 1, u: from(0, STACK), w: STACK, y: [FIRST, FIRST + 12 * storey] },
          ...upwards((y) => [{ win: 3, u: from(0.1, STACK - 0.2), w: STACK - 0.2, y: [y + 1.12, y + storey - 0.14] }, { board: '#9aa5aa', raised: 1, off: 0.03, u: from(0, STACK), w: STACK, y: [y, y + 0.07] }]),
        ] : [];
        const top = FIRST + 11 * storey;
        return { line: [x0, -z0, x1, -z1], parts: [
          ...stack, ...(starts ? [{ door: '#6f7f86', glass: 1, over: 1, u: 2, w: 1.1 }] : []),
          ...upwards((y) => small.filter((u) => !(ends && y === top && Math.abs(u - from(9.6)) < 1.2)).map((u) => pane(u, y))),
          ...(ends ? [{ board: '#cfd6d6', raised: 1, u: from(8.3, 2.6), w: 2.6, y: [top + 0.5, top + 2.4] }] : []),
          ...(studio === undefined ? [] : upwards((y) => [{ win: 2, u: studio, w: 2.2, y: [y + 0.35, y + 2.3] }])),
        ] };
      }),
    },
  };
};
const TOWERS = [
  [3448.6, -4696.5, tower([[3444.1, -4683.8], [3459.4, -4702.7], [3437.8, -4709.2]], 1, 33.9)], [3502.3, -4690.1, tower([[3496.4, -4679.1], [3514, -4695.8], [3490.6, -4701.1]], 0, 34.6)],
  [3407.6, -4661.1, tower([[3400.3, -4649.5], [3418.6, -4666.4], [3396.7, -4672.7]], 1, 32.9)], [3403.8, -4608.5, tower([[3397.4, -4595.6], [3415.3, -4614.3], [3392.3, -4621.4]], 1, 34.1)], [3427, -4557.1, tower([[3421.2, -4545.4], [3437.7, -4563.2], [3416.3, -4568.8]], 1, 35.1)],
];

// ---- the estate under tiles: white balconies all along the south, red ones in the north
const SUN = left(171), SHADE = right(171);
const estate = (tile, more) => tiled('#e5dfd2', tile, [row(SUN, '#eeece6', 6.6, 5.9), row(SHADE, '#b0544a', 11, 2.3, { deep: 1.1 })], more);
const crossEstate = (tile, deg) => tiled('#e5dfd2', tile, [row(left(deg), '#eeece6', 6.6, 5.9), row(right(deg), '#b0544a', 11, 2.3, { deep: 1.1 })]);
const sunny = (...parts) => ({ solar: { parts: parts.map(([from, to]) => [...SUN, from, to, 0.35, 0.92]) } });

// ---- under white sheet: slabs with white balconies in pairs, towers on a plan like a T
const sheeted = (to, more) => tiled('#e3dfd3', undefined, [row(to, '#f0efea', 13, 4.6)], { sheet: '#cfd4cf', pitch: 0.14, eaves: 0.25, ...more });
const point = (deg) => flats('#dcd9cf', [{ to: left(deg), every: undefined, u: 0.5, n: 1, w: 5, deep: 1.5, rail: '#eeede8' }], { cap: '#c9cdca' });

// ---- the quarter of the stables
const chain = { style: LAMELLA, walls: ['#d9d4c6'], brick: 0, roof: 'hipped', tiles: 1, felt: undefined, sheet: '#c3c9c4', pitch: 0.32, eaves: 0.4, stack: 0, lights: 0, balcony: { cols: ['#e6e5df'], every: 3, from: 1, min: 8 } };
const stable = { style: LAMELLA, walls: ['#8b4a3a'], brick: 1, roof: 'gabled', wings: 1, tiles: 1, felt: ORANGE, pitch: 0.75, eaves: 0.5, plain: 1, lights: 0 };
const gabledFlats = (deg, more) => tiled('#ddd6c6', ORANGE, [row(right(deg), '#c9d0d2', 9, 3.6), row(left(deg), '#c9d0d2', 9, 3.6)], { fresh: 1, ...more });
/** The three of them with a gable across on both sides, its ridge `u` metres north of the middle, in paler tiles, and two grey hoods on the ridge. */
const gabledPair = (deg, u) => gabledFlats(deg, { felt: '#cf8a66', gables: `UD@${u}:6.6`, chimneys: [{ at: [0.18, 0.68], off: 0, size: [0.8, 0.8], up: 1, col: '#ccd0d1' }] });

// Middle of each house (x east, z south, metres) and its look; then height in decimetres, 1 to set it whatever was measured, colour of the roof, floors.
export const { LOOKS, named: HOUSES } = nameLooks('kvibergshusen', [
  [3585.9, -3595.3, kvibergSouth, 0, 0, FELT, 12], [3548.7, -3760.6, kvibergNorth, 0, 0, FELT, 14],
  // The new house by the barracks, five floors and, in the corner, many more; panels on its roof
  [3677.8, -3782.4, flats('#a9b59c', [row(right(74), '#5f6f5c', 7.5, 3.4), row(left(74), '#5f6f5c', 7.5, 3.4)], { fresh: 1, noPlant: 1, solar: { at: [[3651, -3764, 3676, -3757, 5], [3649.5, -3758.5, 3684, -3748.5, 5], [3684, -3757, 3697.5, -3806, 5], [3689.5, -3757, 3702, -3803, 5]] } }), 0, 0, FELT, 9],
  // The nursery school with panels on its roof, the workshops and garages west of the slabs
  [3619.7, -3770.1, { style: MODERN, walls: ['#cfc7b6'], brick: 0, roof: 'flat', felt: '#8897a0', cap: '#e5e6e2', noPlant: 1, solar: { at: [[3601.2, -3775.3, 3617, -3771, 9]] } }],
  [3512.7, -3762.9, flat('#8f8a80', '#59646c')], [3652, -3690.6, flat('#7a3f3c', '#72828a')], [3521.1, -3693.3, flat('#b5b2a8', '#6c7c88')], [3504.4, -3698.2, flat('#b5b2a8', '#5a6a74')], [3538.5, -3688.1, flat('#8a5a4c', '#66768a')],

  // South of them, behind the street: rows of homes, flats under orange tiles, the stables with four chains of houses of 2010
  ...all(home('#a87a64'), [[3529.7, -3357.4], [3537.7, -3408.5]]), ...all(home('#b8906f'), [[3481.6, -3410.3], [3515.6, -3440.4], [3465.3, -3447.8], [3491.4, -3450.3]]),
  ...all(home(BROWN), [[3427.7, -3377.1], [3435.4, -3423.3]]), ...all(home('#bd967c'), [[3453.7, -3376.5], [3476.6, -3377.6], [3499.8, -3378.1]]),
  [3593.1, -3380.3, gabledPair(81, -2.5)], [3625.7, -3430.2, gabledPair(81, -3.9)], [3657.5, -3478.8, gabledPair(82, -4.4)], [3645.5, -3371.3, gabledFlats(53, { felt: DARK })],
  [3704.4, -3386.2, { style: LAMELLA, walls: ['#d8c9a4'], brick: 0, roof: 'hipped', wings: 1, tiles: 1, felt: '#59646c', pitch: 0.6, eaves: 0.5, plain: 1, stack: 0, lights: 0 }],
  [3727.9, -3454.7, { style: LAMELLA, walls: ['#d9d4c6'], brick: 0, roof: 'hipped', wings: 1, tiles: 1, felt: undefined, sheet: '#c3c9c4', pitch: 0.2, eaves: 0.4, fresh: 1, stack: 0, lights: 0, balcony: { cols: ['#e6e5df'], every: 3, from: 1, min: 10 } }, 0, 0, 0, 4],
  ...all({ style: WOOD, walls: ['#8f3f33'], roof: 'gabled', tiles: 1, felt: undefined, sheet: '#b9c0be', pitch: 0.22, eaves: 0.3 }, [[3711.3, -3485.1], [3742.2, -3485.8]]),
  [3725.8, -3520.4, stable], [3673.1, -3520.7, flat('#8b4a3a', '#444c54', { roof: 'hipped', pitch: 0.2, brick: 1 })], ...all(chain, [[3707.4, -3567.3], [3742.8, -3567.5], [3707.3, -3601.2], [3742.5, -3601.5], [3716.5, -3640.6]]),

  // The estate under tiles
  [3651.5, -4059.1, crossEstate(ORANGE, 147)], [3629.1, -4102.2, crossEstate(BROWN, 147)], [3584.1, -4105.1, crossEstate(BROWN, 146)],
  ...all(estate(ORANGE), [[3636.4, -4156.2], [3635.4, -4194.4], [3604, -4314.2], [3684.9, -4300.1]]), ...all(estate(BROWN), [[3659.1, -4228.7], [3597, -4238.9], [3668.5, -4265.7], [3605.9, -4275.4]]),
  [3684.9, -4340.2, estate('#a3614a', sunny([0.02, 0.17], [0.18, 0.33], [0.35, 0.5], [0.55, 0.7]))], [3614.6, -4351.9, estate('#a3614a', sunny([0.03, 0.22], [0.24, 0.47], [0.49, 0.73], [0.75, 0.97]))],
  [3658.7, -4382.3, estate('#a3614a', sunny([0.11, 0.21], [0.23, 0.32], [0.34, 0.43], [0.49, 0.58], [0.6, 0.69], [0.71, 0.8]))],
  ...all(flat('#c8c3b5', '#bcc4bc'), [[3627.6, -4009.1], [3634.3, -4019.7], [3601.7, -4038.3], [3589.7, -4047.4], [3577.2, -4058.8], [3569.3, -4072.6]]).map((h) => [...h, 26, 1]),
  [3603.4, -4378.8, { style: WOOD, walls: ['#d9cdb2'], roof: 'gabled', tiles: 1, felt: '#a8514a', pitch: 0.3 }],
  // The decks for cars and the small houses west of it
  [3514.9, -4409.9, flat('#a8a59c', '#9d9e9b', { paved: 1 }), 25, 1], [3617.1, -4431.4, flat('#a8a59c', '#9d9e9b', { paved: 1 })], // the first 0.3 m higher than it is, or the game's hill comes through its roof
  ...all(home('#c08468'), [[3385.4, -4245.5], [3365.5, -4258.1], [3423.4, -4270.1], [3405.1, -4282.1], [3324.1, -4284.9], [3345.4, -4314.4]]), ...all(home('#7d6a60'), [[3345.2, -4273]]), ...all(home('#a37a68'), [[3386.6, -4292.8], [3367.9, -4302.7]]),
  [3473.8, -4282.8, tiled('#dfd6c2', '#c8693f', [row(right(70), '#e5e2da', 8, 3.4)], { pitch: 0.45, dormers: { col: '#a5543f', every: 9 } })],

  // The ring at Gregorianska gatan and Julianska gatan
  ...TOWERS.map((h) => [...h, 0, 0, FELT, 12]),
  [3537.9, -4619.6, wall([row(left(101), WHITE, 9.5, 2.6, { deep: 1.2 })])], [3387.1, -4656.6, wall([row(right(98), WHITE, 9.5, 2.6, { deep: 1.2 })])], [3488.4, -4741.1, wall([row(left(150), WHITE, 9.5, 2.6, { deep: 1.2 })])],
  [3360.7, -4466.4, wall([row(right(74), WHITE, 9.5, 2.6, { deep: 1.2 })])], [3483.9, -4522.8, wall([row(left(67), WHITE, 9.5, 2.6, { deep: 1.2 })])],
  [3432.7, -4415.9, wall([row(left(67), WHITE, 9.5, 2.6, { deep: 1.2 }), row(right(159), WHITE, 9.5, 2.6, { deep: 1.2 })])], [3356.3, -4354.7, wall([row(right(159), WHITE, 9.5, 2.6, { deep: 1.2 })])], [3443.6, -4325.4, wall([row(left(67), WHITE, 9.5, 2.6, { deep: 1.2 })])],
  // ... the nursery school with its red roof, the garages
  [3458, -4532.5, { style: MODERN, walls: ['#c9b38c'], brick: 0, roof: 'flat', felt: '#9a4a42', cap: '#d8d5cb', noPlant: 1, solar: { at: [[3466.5, -4544, 3460, -4528.5, 6]] } }],
  [3511.5, -4629.3, { style: MODERN, walls: ['#a89f8f'], brick: 0, roof: 'flat', felt: '#66717a', cap: '#c9ccc8', noPlant: 1 }],
  ...all(flat('#8f8a80', '#4c5a66'), [[3292.4, -4601.1], [3318.3, -4604.5], [3318.2, -4623.4], [3321.2, -4706.4], [3321.7, -4725.7], [3394.7, -4788.1]]),

  // By Kortedala's southern streets: the shop, the church round its small court, the nursery school and the schools
  [3719.3, -4518.3, { style: MODERN, walls: ['#b8a688'], brick: 1, roof: 'flat', felt: '#59646c', cap: '#d6d3c9' }], [3655.5, -4568.8, { style: MODERN, walls: ['#9c6a50'], brick: 1, roof: 'flat', felt: '#6b7b83', cap: '#7fa394', noPlant: 1, tower: [{ ring: [3654, 4588, 3671, 4590.5, 3673.8, 4571.5, 3656.8, 4568.7], h: 7.2, wall: '#9c6a50', brick: 1, cap: '#7fa394', top: '#7fa394', noPlant: 1 }] }],
  [3745.6, -4571.1, { style: LAMELLA, plain: 1, walls: ['#cdbf9f'], roof: 'gabled', wings: 1, tiles: 1, felt: '#9b7a70', pitch: 0.25, lights: 0, stack: 0 }], ...all({ style: MODERN, walls: ['#a8704f'], brick: 1, roof: 'flat', felt: '#717474', cap: '#c9ccc8' }, [[3685.2, -4678.9], [3723.8, -4700.3]]),

  // Halvsekelsgatan
  [3533.9, -4843.7, point(151)], [3591.8, -4896.8, point(152)], [3647.4, -4954.7, point(157)],
  [3585.8, -4843.3, sheeted(left(151))], [3637.8, -4902.5, sheeted(left(153))], [3686, -4966.8, sheeted(left(157))], [3733.6, -5028.2, sheeted(left(150))],
  [3599.7, -4778.3, sheeted(left(61))], [3653.1, -4851.1, sheeted(left(63))], [3698.1, -4916.4, sheeted(left(65))], [3747.6, -4976.9, sheeted(left(68))],
  [3715.1, -4850.9, tiled('#d9cdb4', undefined, [row(left(61), '#e5e2da', 9, 3.6)], { sheet: '#2f373e', pitch: 0.16, eaves: 0.25 })],
  [3700.1, -5004.5, { style: MODERN, walls: ['#e2e0da'], brick: 0, roof: 'flat', felt: '#c9d2d2', cap: '#eceeec', noPlant: 1 }],
  ...all(flat('#8f8a80', '#5c676d'), [[3682.6, -4749.7], [3668.1, -4765.3], [3659.4, -4783.6], [3532.9, -4894.4], [3556.4, -4916.2]]),

  // The works in the west, and the yard of the woods
  [3274.4, -4824.4, flat('#a9aeae', '#58666a')], [3324.9, -4864.9, { ...flat('#a8a49a', '#707d84'), roof: 'gabled', tiles: 1, felt: undefined, sheet: '#707d84', pitch: 0.12, span: 40 }], [3396, -4902.1, flat('#b9b6ac', '#84939b')],
  [3290.8, -4912.8, flat('#8f5c4a', '#5d6c74', { brick: 1 })], [3347.4, -5002.1, flat('#b1b5b3', '#586468')], [3247.9, -5047.5, flat('#a49c8d', '#68767a')], [3203.9, -5084.9, flat('#a49c8d', '#70808a')], [3432.3, -4932, flat('#7a6a55', '#857d74')],
  [3303.4, -3915.3, { style: WOOD, walls: ['#8f3f33'], roof: 'gabled', tiles: 1, felt: undefined, sheet: '#bcc2ba', pitch: 0.3 }], [3332.9, -3943.7, flat('#8f3f33', '#929494')],
]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.gables) b.gables = LOOKS[b.look].gables;
  return found;
}
