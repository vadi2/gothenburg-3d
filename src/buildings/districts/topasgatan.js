// Topasgatan, Briljantgatan and the west of Skattegårdsvägen in Tynnered, x -4000 to -3000, z 5770 to 6750 (T57): Bostadsbolaget's long blocks of brick from 1964 to 1967, the white slabs along the tram, slabs of yellow brick under tiles, the tower of ten floors
// of the 2010s or later on Briljantgatan, decks for cars, a food hall, schools. Outlines and heights: the city's survey (pipeline/far/topasgatan.json); roofs and the walls towards the south: the aerial photo of 2025.
// Brick and window bands on Topasgatan, and the tower: pictures in the city's programme for Tynnered. The walls in the west follow their neighbours in tynnered.js; those of the schools and small houses are a guess; the church in Tynnered: a photo, see frolunda-art.js. docs/reference/frolunda.md
import { INDUSTRY, MODERN, PLAIN } from '../styles.js';
import { DECKS } from '../../yards/far/topasgatan.js';
import { DECK, floorsOf, pinDecks } from './backa.js';
import { lay, openRoofs } from './roof-pieces.js';
import { WEATHERED, all, chimneys, flat, floors, markStores, nameLooks, settleHouses, store } from './settle.js';

const SEDUM = '#6b6340', WHITE = '#e8e6de', STONE = '#b9b5aa', GREY = '#66747f', TILES = '#b56a4b';
/** The walls of a parking house on a slope, `high` above its zero, with a band `mid` between two floors; `walls`: [the middle of each, its ways in]. They are closed: no light falls through them into the shadow on the aerial photo. */
const parked = (mid, high, walls) => ({ ...DECK, art: walls.map(([east, north, ways]) => ({ kind: 'parked', slabs: [mid, [high - 0.95, high - 0.05]], hex: '#a9aca9', dark: '#989b98', deep: '#989b98', near: [east, north], ways })) });
const hipped = (wall, sheet, more) => flat(wall, undefined, { roof: 'hipped', sheet, pitch: 0.2, cap: undefined, board: undefined, foot: [0.6, STONE], ...more });
/** Corners [east, north, ...] of a rectangle round (x, z), `a` metres to each end along the direction [ux, uz] and `b` to each side. */
const plot = (x, z, [ux, uz], a, b) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([s, r]) => [x + ux * a * s - uz * b * r, -(z + uz * a * s + ux * b * r)]);
/** Solar cells on a pitched roof: fields `a` metres to each end of (x, z) along [ux, uz], at each of `sides`, metres off the ridge. */
const cells = (x, z, [ux, uz], a, sides = [3.2, -3.2]) => sides.map((d) => {
  const p = plot(x - uz * d, z + ux * d, [ux, uz], a, 1.7);
  return { at: [0, 2, 4, 6].map((i) => [p[i], -p[i + 1]]), rows: 3, cols: Math.round(a * 1.1), fill: [0.95, 0.97] };
});

/** Topasgatan: brown-red brick between long white bands of windows, balconies one above the other, every other stack with yellow fronts. */
const windows = (from, upto) => ({ from, upto, first: 1, bands: 1, every: 4.4, frame: WHITE, sill: '#dcd7ca' });
const topas = (more) => hipped('#985a45', GREY, { brick: 1, balcony: { cols: [WHITE], from: 99, to: [0, -1] }, dress: { fronts: [{ min: 24, every: 25, parts: [
  windows(0, 0.36), { from: 0.36, upto: 0.5, first: 1, loggias: '#d9b968', n: 1 },
  windows(0.5, 0.86), { from: 0.86, upto: 1, first: 1, loggias: '#dfddd4', n: 1 }] }] }, ...more });

/** Briljantgatan: white walls, balconies drawn in between them, lift houses on the roof. Slabs lie along ACROSS or stand along ALONG. */
const ACROSS = [0.983, 0.183], ALONG = [0.182, -0.983], SOUTH = [0.18, -0.98], EAST = [0.98, 0.18], GREEN = '#8c9a86';
export const RUST = '#9a5a4a';
export const white = (to, rail, more) => hipped(WHITE, GREY, { balcony: { cols: [rail], every: 4, from: 0, to, min: 14 }, ...more });
export const lift = (x, z, way, h = 14) => ({ ring: plot(x, z, way, 5, 2.9), h, wall: '#7d8a94', gable: '#7d8a94', blind: 1, noPlant: 1, deck: '#7d8a94', cap: '#6b7780' });

/** The slabs by the interchange, as those next to them on Smyckegatan: yellow brick under orange tiles. */
const WEST = [-0.87, -0.5], DOWN = [0.5, -0.87];
const fields = (...spans) => spans.map(([from, to]) => `${from}:${to},-1.2:-5.6`).join(' ');
// Their tiles have weathered to brown. Small roofs stand over the stairs (`gables`, words for ../gables.js), chimneys on the ridge, solar panels in fields (`panels`, see ../panels.js), all where the aerial photo of 2025 has them.
/** Where the paths meet the wall of the southern house in that photo, on the side of its balconies: [x, z, ...], each a door. */
const PATH_ENDS = [-3982, 5957.4, -3973.9, 5971.7, -3966.2, 5985.2, -3957.8, 6000, -3949.9, 6013.9, -3942, 6027.8, -3933.8, 6042.1, -3925.9, 6056];
const honey = (to, more) => hipped('#cfa564', undefined, { ...WEATHERED, brick: 1, foot: [0.8, STONE], balcony: { cols: [WHITE], every: 2, from: 1, min: 14, to }, ...more });
/** Tynnereds kyrka: one reddish brown brick for the church, its tower and the office. */
const CHURCH = '#836152', PARISH = [{ kind: 'parish', brick: CHURCH, min: 0.9 }];
const low = (wall, felt, more) => flat(wall, felt, { style: MODERN, ...more });

/** A deck in two halves behind a wall along x: the western one of darker asphalt; huts at both ends of the bays beside the wall, and between them a passage with walls from one z to the other. */
const halved = (x, north, [from, to], south) => ({ ...DECK, felt: '#7b7b7a', works: [lay('ash', x - 16.4, north, x, south, 0.04), lay('pale', x - 0.15, north, x + 0.15, south, 1), lay('light', x + 0.4, north, x + 5.6, north + 2.4, 2.4), lay('light', x + 0.4, south - 5, x + 5.6, south, 2.4),
  ...[from, to].map((z) => lay('pale', x, z - 0.12, x + 5.6, z + 0.12, 1))] });

const { LOOKS, named } = nameLooks('topas', [
  ...floors(3, [[-3609.8, 6625.4, topas()]]), // 9.5 m high, the others 10.7 or more
  ...floors(4, all(topas(), [[-3598.05, 6369.05], [-3610.65, 6557], [-3381.55, 6502.35], [-3527.05, 6545.3], [-3304, 6603.15], [-3302.7, 6702], [-3608.1, 6733.5]])),
  ...floors(4, [[-3524.9, 6709.15, topas({ cells: cells(-3524.5, 6690, [0.02, 1], 42) })]]), ...floors(5, all(topas(), [[-3665.9, 6393.6], [-3528.95, 6391.75], [-3617.35, 6517.75], [-3305.5, 6511.1]])),
  // The tower: dark towards the tram, pale towards its own street, three deep stacks of balconies in the south
  ...floors(10, [[-3693.35, 6556.5, flat('#8d979b', '#5f6c76', { fresh: 1, cap: '#aab3b5', solar: { at: [[-3709.5, 6556.5, -3700, 6556.5, 11], [-3687, 6556.5, -3677, 6556.5, 11]] }, balcony: { cols: ['#6b757b'], from: 99, to: [0, -1] },
    dress: { stacks: [{ to: [0, -1], at: [[-3707, -6564], [-3692.5, -6564], [-3678, -6564]], w: 6.5, deep: 1.6, rail: '#59646b', field: '#7b858a', screen: '#4f585e', top: '#7b858a' }, { to: [0, 1], at: [[-3703, -6549], [-3683, -6549]], w: 5, deep: 1.6, rail: '#59646b', field: '#7b858a', screen: '#4f585e', top: '#7b858a' }] },
    tower: [{ ring: plot(-3691, 6555, [1, 0], 6, 4), h: 32, wall: '#6b757b', gable: '#6b757b', blind: 1, noPlant: 1, deck: '#59646b', cap: '#6b757b' }] })]]),
  // Briljantgatan from the north
  ...floors(4, [[-3855.1, 6337.95, white(SOUTH, GREEN, { tower: [lift(-3848, 6341, ACROSS)], cells: cells(-3860, 6337, ACROSS, 30, [3.2]) })], [-3845.8, 6383.4, white(SOUTH, GREEN, { tower: [lift(-3839, 6382.5, ACROSS)], cells: cells(-3858, 6381, ACROSS, 9) })],
    [-3853.6, 6425.45, white(SOUTH, GREEN, { tower: [lift(-3858, 6421, ACROSS)] })], [-3852.9, 6469.15, white(SOUTH, GREEN)], [-3858.7, 6525.15, white(SOUTH, RUST, { tower: [lift(-3860, 6547, ACROSS), lift(-3873, 6514, ALONG)] })],
    [-3866.4, 6590.3, white(SOUTH, RUST, { tower: [lift(-3862, 6587, ACROSS)], cells: cells(-3879, 6588, ACROSS, 11) })], [-3874.3, 6632.45, white(SOUTH, RUST, { tower: [lift(-3877, 6628.5, ACROSS)] })], [-3882.1, 6674.65, white(SOUTH, RUST, { tower: [lift(-3879, 6671, ACROSS)] })],
    [-3963.4, 6668.75, white([0.52, -0.85], RUST, { tower: [lift(-3963.4, 6668, [0.856, -0.517])] })], [-3938.6, 6715.9, white([0.52, -0.85], RUST, { tower: [lift(-3932, 6700.5, [0.856, -0.517])] })], [-3989.3, 6740.3, white([-0.86, -0.51], RUST, { cells: cells(-3989.3, 6740.3, [0.514, 0.857], 19) })]]),
  ...floors(3, [[-3912, 6416.55, white(EAST, GREEN, { tower: [lift(-3913.5, 6388.5, ALONG, 12.2), lift(-3921.5, 6433, ALONG, 12.2)], cells: [...cells(-3917.5, 6410, ALONG, 12), ...cells(-3911.4, 6377, ALONG, 6)] })],
    [-3925.65, 6559, white(EAST, RUST, { tower: [lift(-3921, 6520, ALONG, 12), lift(-3936, 6602, ALONG, 12)], cells: [...cells(-3928, 6558, ALONG, 24), ...cells(-3915, 6503, ALONG, 9)] })]]),
  // Yellow brick under tiles, and the northernmost slab on Turkosgatan
  ...floors(4, [[-3992.05, 6010.85, honey(DOWN, { chimneys: chimneys(-0.15, 0.46, 0.53), panels: '-14.3:-9.5,-1.6:-5.4 -9.5:-4.3,-3.4:-5.4 -4.3:-0.8,-2.4:-5.4 0.6:3.6,-2.3:-5.4 3.6:9.2,-3.3:-5.4 9.2:12.6,-1.6:-5.4' })],
    [-3948.25, 6003.15, honey(WEST, { doorsAt: PATH_ENDS, gables: 'Hip X D@-40:5.4 D@-7.5:5.4 D@8.5:5.4 D@41:5.4', chimneys: chimneys(0.15, 0.23, 0.395, 0.6, 0.715), panels: fields([-56.3, -51.5], [-50.5, -45.6], [-36.5, -29], [-28, -21.2], [-20.5, -11.2], [-3.8, 4.4], [11.2, 20.6]) })],
    [-3998.25, 6172.55, honey(WEST, { gables: 'Hip X U@-7.5:5.4 U@8.3:5.4', chimneys: chimneys(-0.12, 0.48, 0.54) })]]),
  ...floors(3, [[-3955.3, 6049.2, honey(WEST, { gables: 'Hip X U@-9:5.4 U@7:5.4', chimneys: chimneys(-0.12, 0.2, 0.56, 0.8), panels: fields([-27, -13.5], [-12.5, -10], [-7.5, 9.5], [11.5, 28]) })],
    [-3881.3, 6070.65, honey(WEST, { chimneys: chimneys(0.15, 0.24, 0.456, 0.78) })], [-3932.1, 6120.85, honey(DOWN, { chimneys: chimneys(0.12, 0.2, 0.37, 0.56, 0.74) })], [-3914.85, 6144.55, honey(DOWN, { chimneys: chimneys(-0.15, 0.2, 0.374, 0.586, 0.75) })],
    [-3998.45, 6441.9, hipped('#c2a06a', '#707f88', { brick: 1, foot: [0.9, STONE], wells: { col: WHITE, every: 21, bare: 1 }, balcony: { cols: [WHITE], every: 2, from: 1, min: 14, to: [-0.88, -0.48] } })]]),
  // A hall under facets of grey sheet round a higher eight-sided middle with solar cells
  [-3683.2, 6204.2, hipped('#d3cdc0', '#76828b', { style: MODERN, tower: [{ ring: [-3691.2, -6185.6, -3683.1, -6185.6, -3676, -6191.2, -3676, -6205.3, -3683, -6212, -3691, -6212, -3697.9, -6205.3, -3697.9, -6191.2], h: 8.7, wall: '#d3cdc0', noPlant: 1, deck: '#3b4657', cap: '#8a959c' }] })],
  // Tynnered's church: brick, the parish rooms under grey sheet round a higher nave of green copper; and its bell tower, 12 m high
  [-3998.2, 6351.15, hipped(CHURCH, '#8d999b', { style: MODERN, brick: 1, foot: undefined, art: PARISH, tower: [
    { ring: [-3998.1, -6349.6, -3991.9, -6361.1, -4006.5, -6369, -4012.7, -6357.5], h: 11, wall: CHURCH, gable: CHURCH, brick: 1, blind: 1, noPlant: 1, top: '#a5cbb5', cap: '#b9d8c6' },
    { ring: [-4012.7, -6357.5, -4006.5, -6369, -4011.9, -6371.9, -4018.1, -6360.4], h: 12, wall: CHURCH, gable: CHURCH, brick: 1, blind: 1, noPlant: 1, top: '#7d878b', cap: '#9aa3a5' }] })],
  [-3976.75, 6361.05, flat(CHURCH, '#6b7a80', { style: PLAIN, brick: 1, blind: 1, shut: 1, cap: '#3b302d', art: [{ kind: 'belfry', brick: CHURCH, min: 3, max: 4.1 }, { kind: 'beams', brick: CHURCH, min: 4.2 }] })],
  ...floors(1, [[-3964.15, 6344.15, low(CHURCH, '#909898', { brick: 1, cap: '#3b302d', board: 0.6, art: PARISH })]]),
  // Schools, the church by Näsetvägen, the food hall, the inn, the works by the tram
  ...floors(1, [[-3965.45, 6387.25, low('#b58a5c', '#909898', { brick: 1 })], [-3150.85, 6734.5, low('#a87a55', '#6f7b84', { brick: 1 })], [-3735.55, 6311.15, low('#8a5f45', '#8d6a56', { brick: 1, cap: '#6d5547' })], [-3735.3, 6325.4, low('#8a5f45', '#b08878', { brick: 1 })],
    [-3064.35, 6730.6, low('#e4e2da', undefined, { roof: 'hipped', sheet: '#a9bcba', pitch: 0.45, cap: undefined })]]),
  ...floors(1, [[-3158.05, 6614.65, low('#a9aba6', '#66747e', { blind: 1, gable: '#a9aba6', shop: { to: [[1, 0]], h: 3.4, canopy: '#7d8a94', portal: null, min: 20 }, solar: { at: [[-3184, 6602, -3151, 6602, 14]] },
    tower: [{ ring: [-3193.5, -6536.5, -3179, -6536.3, -3153.4, -6554.5, -3153, -6590.6, -3186, -6590.6, -3193, -6589], h: 7.4, wall: '#8a6a55', gable: '#8a6a55', blind: 1, noPlant: 1, deck: SEDUM, cap: '#b9b5aa' }] })], [-3120.8, 6622.9, flat('#7d8a94', '#687880')]]),
  ...floors(1, all(flat('#a39c8f', '#7d868d', { shut: 1, cap: '#8b9296' }), [[-3722.15, 6258.85], [-3699.4, 6280.8], [-3697.7, 6284.95]])), ...floors(2, [[-3707.45, 6275.35, flat('#a39c8f', '#727a80', { cap: '#8b9296' })]]),
  // Laundries under tiles, houses for the waste, sheds
  ...floors(1, all(hipped(WHITE, undefined, { felt: '#c4764c', tiles: 1, pitch: 0.34 }), [[-3882.6, 6398.3], [-3900.9, 6605.65]])),
  ...all(store('#4a4b4a', '#6c7880'), [[-3579.35, 6468.55], [-3359.5, 6589.05], [-3553.15, 6671.75], [-3516.05, 6749.3]]), ...all(store('#4a4b4a', SEDUM), [[-3363.6, 6517.55], [-3324.75, 6556.1]]), [-3255.5, 6536.2, store('#985a45', '#5f6469')],
  ...all(store('#985a45', '#5f6469'), [[-3245, 6540.65], [-3681.35, 6591.1], [-3680.45, 6657.7]]), ...all(store('#8a7a68', '#5d6870'), [[-3944.5, 5803.75], [-3995.15, 5938.95], [-3930.05, 5999.45], [-3971.05, 6189.15], [-3926.1, 6168.9], [-3948.5, 6341.75], [-3946.45, 6395.6], [-3975.2, 6421.6], [-3756.3, 6337.15], [-3514.95, 6331.8], [-3775, 6522.75], [-3174.8, 6735.15], [-3025.05, 6666.55], [-3010.75, 6657.6]]),
  // The car wash by the petrol station, under a round roof of sheet. That it washes cars, its walls and the gate towards the pumps are a guess
  [-3777.05, 6208.15, { style: INDUSTRY, plain: 1, walls: ['#cfd3d3'], roof: 'round', pitch: 0.3, sheet: '#aebcc0', noPlant: 1, shut: [0.6, -0.8] }],
  // Glazed stairs before the long slab in the north
  ...all(flat('#c9cdc9', TILES, { shut: 1 }), [[-3969.8, 5949.35], [-3961.9, 5963.2], [-3954.05, 5977.05], [-3947.6, 5988.55]]),
  [-3604.7, 6304.35, parked([-1.2, -0.2], 2.9, [[-3604.8, -6295.8], [-3604.65, -6312.8], [-3630.55, -6304.65, [[1.5, 8, 2.6]]]])],
  [-3569.7, 6303.8, parked([-2, -1], 2.4, [[-3569.85, -6295.35], [-3569.6, -6312.25], [-3560.55, -6303.65]])],
  // North of the street: from it cars drive onto the roof at the south-western corner; the lower floor has its way in from the path in the east. That its other walls are closed is a guess
  [-3579.5, 6271.6, { ...DECK, cap: undefined, art: [{ kind: 'parked', near: [-3539, -6271], slabs: [[2.1, 2.5]], hex: '#a9aca9', dark: '#989b98', deep: '#989b98', ways: [[6.2, 11.4, 2.05]] },
    { kind: 'roofWall', hex: '#c2c5c4', skip: [0, -1] }, { kind: 'roofWall', hex: '#c2c5c4', to: [0, -1], at: [[7.7]] }],
    tower: { ring: [-3609.9, -6268.4, -3605.5, -6268.4, -3605.5, -6264.7, -3609.9, -6264.7], h: 5, wall: '#6f6a66', gable: '#6f6a66', blind: 1, noPlant: 1, deck: '#5b5653', cap: '#5b5653' } }],
  ...all(DECK, [[-3705.3, 6630.9], [-3354.75, 6438.9], [-3337.3, 6446.1]]),
  [-3246.3, 6602.9, halved(-3246.4, 6565.6, [6613.4, 6618.2], 6640.2)], [-3244.8, 6701.65, halved(-3245.1, 6664.4, [6712.4, 6717.2], 6738.8)],
]);
export { LOOKS };

/** Looks for the houses on Topasgatan and Briljantgatan. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  openRoofs(buildings, [[-3158.05, 6614.65, [[-3175.6, 6664], [-3164.6, 6664], [-3164.6, 6680], [-3175.6, 6680]]]]); // the court in the middle of the shops
  pinDecks(buildings, floorsOf(DECKS)); // the cars stand on their roofs: far-yards.js
  markStores(buildings, LOOKS);
  for (const b of buildings) {
    const look = LOOKS[b.look];
    if (look?.gables) b.gables = look.gables;
    if (look?.panels) b.solar = look.panels;
    if (look?.doorsAt) b.doors = look.doorsAt;
  }
  return found;
}
