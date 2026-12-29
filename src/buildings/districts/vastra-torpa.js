// Västra Torpa, 1946 to 1948, and Björkekärr's schools, homes for the old and shops round it (T67): every house by its own middle.
// What was measured, read off a photo or guessed: docs/reference/vastra-torpa.md.
import { INDUSTRY, LAMELLA, PLAIN, WOOD } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

/** Three floors under a tiled roof without windows in it, with bay windows on the sunny side. `stack`: its only balconies, see balconies(). */
const row = (walls, brick, stack) => ({ style: LAMELLA, walls, brick, roof: 'gabled', tiles: 1, lights: 0, dress: { torpa: { balcony: stack } }, ...(stack ? { balcony: stack } : { plain: 1 }) });
/** One stack of balconies: in bay `from` of the walls of `min` to `max` metres that face `to`, [east, north]. */
const balconies = (from, min, max, to = [0, -1]) => ({ cols: ['#e2e1db'], every: 99, from, min, max, to });
const brick = (stack) => row(['#b09b72', '#a9936a'], 1, stack), render = (stack) => row(['#e8e1bf', '#e6ddb8', '#e9e4c8'], 0, stack);
const GABLE = balconies(1, 9, 11, [-0.9, -0.44]); // on the end wall towards the west

/** One or two floors: a roof of tiles, of metal or a flat one of felt, in the colour given second. */
const low = (wall, felt, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'gabled', felt, pitch: 0.35, stack: 0, lights: 0, ...more });
const metal = (wall, sheet, more) => low(wall, sheet, { sheet, ...more });
/** A part of the school in the wood, its ridge across the house. */
const SCHOOL = metal('#8f5b48', '#565d64', { brick: 1, ridge: [1, 0], pitch: 0.4 });
/** Pale flats of the 1960s under grey felt, balconies to the street. */
const FLATS = { style: LAMELLA, walls: ['#dcd8cd'], roof: 'flat', felt: '#8c9091', cap: '#dadbd8', balcony: { cols: ['#dcd8cd'], every: 3, from: 1, min: 14, to: [0.6, -0.8] } };
/** A villa under tiles, and the garage or passage beside it. The colours of the walls are a guess. */
const villa = (felt) => ({ style: WOOD, walls: ['#e8e2d2'], roof: 'gabled', felt }), ANNEX = { style: WOOD, walls: ['#d9d4c6'], roof: 'flat', felt: '#5f686e' };
const VILLA = villa('#c08a58');
const flat = (wall, felt, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'flat', felt, cap: '#c9cdcb', ...more });
/** One step of a house on a slope: its ground floor stands at the lower end. The top part alone has windows above the roof below it (`overlook`). */
const STEP = flat('#e2d3ab', '#c8643a', { cap: '#b9582f', street: 1 });
/** Flats under a roof of tiles without windows in it; with `balcony`, or plain. */
const tiled = (wall, felt, balcony, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', tiles: 1, felt, lights: 0, ...(balcony ? { balcony } : { plain: 1 }), ...more });
/** Flats of five floors and more under red tiles; balconies on the side that faces `to`. */
const tall = (to) => ({ ...tiled('#e2d3ab', '#b9584a', { cols: ['#d9b98a'], every: 2, from: 1, min: 20, to }) });
/** The pale stone round the shops on Torpa's square. */
const STONE = '#cbc7bc';
/** Its chimneys of yellow brick, at these parts of the ridge from west to east. */
const flues = (...at) => ({ stack: 0, chimneys: [{ at, size: [0.55, 0.45], up: 1.2, col: '#a48d62', brick: 1 }] });
const garages = (felt, to) => ({ style: PLAIN, plain: 1, walls: ['#d9d3c2'], roof: 'gabled', pitch: 0.4, felt, gates: to });

/** A box on a flat roof: its middle x, z, and how wide, deep and high it is, in metres. */
const box = (x, z, w, d, h, skin = 'white') => ({ at: [x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2], skin, walls: h });
/** Four slabs of four floors on a slope: flat roofs of blue-grey sheet with white fans in the middle at x, z, and all their balconies on the end wall towards the woods. */
const slab = (x, z, to) => ({ style: LAMELLA, walls: ['#e6e3da', '#e2dfd4'], roof: 'flat', felt: '#66737d', cap: '#cdd2d3', balcony: balconies(1, 7, 11, to),
  works: [box(x, z, 1.4, 1.4, 1.1), box(x - 0.5, z + 1.5, 1.4, 1.4, 1.1), box(x - 2.6, z + 0.3, 0.7, 0.7, 0.7), box(x + 2.3, z - 3, 0.7, 0.7, 0.7)] });
/** A works hall of red brick under a flat or nearly flat roof, `works` on it. */
const hall = (felt, works) => ({ style: INDUSTRY, walls: ['#8f5b48'], brick: 1, roof: 'flat', felt, cap: '#7a8084', works });

// Middle of each house (x east, z south, metres) and its look.
const HOUSES = [
  // The rows of yellow brick. Most were cut where the next part steps up the hill, and only one part had a look.
  [4146, -1905, brick(balconies(1, 11, 13)) /* one stack at each end */], [4117, -1865, brick(balconies(1, 16.2, 17))], [4112, -1828, brick()], [4135, -1834, brick(balconies(3, 12, 17))], [4092, -1818, brick()],
  [4115, -1791, brick()], [4138, -1800, brick(balconies(3, 12, 17))], [4134, -1760, brick(GABLE)], [4156, -1770, brick(balconies(3, 12, 18))], [4152, -1730, brick()], [4174, -1739, brick(balconies(3, 12, 18))],
  [4178, -1703, brick(GABLE)], [4205, -1715, brick(balconies(2, 12, 16))], [4112, -1713, brick()], [4083, -1696, brick()], [4116, -1667, brick(GABLE)],
  // The rows in render.
  [4387, -1891, render(balconies(0, 12, 14))], [4372, -1859, render(balconies(0, 10, 13))], [4355, -1829, render(balconies(0, 12, 14))], [4338, -1797, render(balconies(0, 12, 14))], [4309, -1764, render(balconies(1, 7, 9))],
  [4268, -1731, render(balconies(0, 10, 12))], [4434, -1880, render()], [4449, -1906, render()], [4408, -1826, render()], [4378, -1778, render()], [4339, -1733, render()], [4272, -1697, render()], [4217, -1678, render()], [4254, -1628, render()],
  // Low links and garages between the rows.
  [4109, -1886, garages('#a5846f', [-0.3, 0.95])], [4080, -1846, garages('#8f8078', [-0.3, 0.95])],
  // Kaggeledstorget, Torpa's square: shops in the three houses round it, over them brick (kaggeledstorget-art.js), and a link south.
  [4047, -1786, { ...low('#b5975f', '#b0785a', { brick: 1, pitch: 0.42, foot: [0.75, STONE], ...flues(0.3, 0.51, 0.63) }), hipAt: [4090, 1830], art: [{ kind: 'torpaPiers', to: [0.566, -0.825], min: 30, long: 23, brick: '#b5975f', foot: STONE }] }],
  [4071, -1769, low('#b09b72', '#7b7d72', { brick: 1, pitch: 0.42, foot: [3.05, STONE], ...flues(0.23, 0.47, 0.76, 0.93) })], [4075, -1741, { ...brick(), foot: [3.05, STONE], ...flues(0.18, 0.42, 0.58, 0.88) }], [4072, -1724, low('#c9ad74', '#6d6058', { brick: 1 })],
  // The slabs west of the main street, and what stands between them.
  [4016, -1740, slab(4016.5, -1743, [-0.87, -0.5])], [4028, -1721, slab(4027.6, -1724.1, [-0.87, -0.5])], [4037, -1702, slab(4037.4, -1705.2, [-0.93, -0.36])], [4046, -1682, slab(4047.1, -1685.1, [-0.96, -0.28])],
  [4031, -1736, flat('#cfcabd', '#5c6166')], [4051, -1696, flat('#cfcabd', '#5c6166')],
  [4186, -1869, low('#dcc27a', '#d98a5f', { style: WOOD, pitch: 0.5, lights: 1 })], [4183, -1627, low('#e4e0d4', '#8d8768', { pitch: 0.42 })], [4375, -1605, flat('#9a5f4c', '#6a7780', { brick: 1 })],
  // Björkekärr: homes of one floor round a yard; the panels on two of them are in bjorkekarr-tops.js.
  [3972, -1520, metal('#e2d6b4', '#8e8f8b', { pitch: 0.2, bend: 1 })], [4000, -1515, metal('#e2d6b4', '#6b7176', { pitch: 0.2 })], [3993, -1535, metal('#e2d6b4', '#8b8f92', { pitch: 0.12 })],
  // School, nurseries and homes in the woods: a ridge for every wing.
  [4198, -1236, metal('#8f5b48', '#7a807c', { brick: 1, pitch: 0.3 })],
  [4134, -1291, metal('#8f5b48', '#6b6865', { brick: 1, wings: 1 })], [4130, -1247, metal('#8f5b48', '#6b6865', { brick: 1, wings: 1 })],
  [4251, -1276, low('#e2d3ab', '#c4683f', { pitch: 0.45 })], [4188, -1271, metal('#8f5b48', '#6f7880', { brick: 1 })], [4373, -1263, low('#8f5b48', '#7b5548', { brick: 1, wings: 1 })],
  [4073.5, -1236, low('#e2d3ab', '#d98a5c', { wings: 1 })], [4169, -1231, flat('#e2dccb', '#68747a')], [4251, -1225, metal('#e2d3ab', '#bd7c6c', { wings: 1 })], [4279, -1197, low('#e2d3ab', '#d2824f')],
  [4387, -1226, low('#8f5b48', '#6d6058', { brick: 1, solar: { to: [0.55, -0.83] } })], [4348, -1200, low('#8f5b48', '#857b75', { brick: 1, wings: 1 })], [4410, -1198, low('#8f5b48', '#857b75', { brick: 1, wings: 1 })],
  // Flats and shops along the streets in the middle.
  [3978, -1135, tiled('#eceae3', '#d08048')], [4013, -1133, tiled('#eceae3', '#a87a64')], [4046, -1131, tiled('#eceae3', '#bf8068', null, { pitch: 0.55, boxes: { col: '#e3bfa8', at: [0.12, 0.23, 0.34, 0.45, 0.56, 0.67, 0.78, 0.89], wide: 1.8, sill: 1.2, to: [0.86, -0.5] } })],
  [4081, -1129, tiled('#eceae3', '#cf7f52')], [4100, -1103, tiled('#e5dcc3', '#cf7f52')],
  [4393, -1105, tiled('#eceae3', '#a8604f', { cols: ['#eceae3'], every: 2, from: 1, min: 12, to: [0, -1] })],
  [4148, -1100, flat('#a5695a', '#4d5359', { brick: 1 })], [4350, -1124, flat('#a5695a', '#4d5359', { brick: 1 })],
  // Homes for the old and schools farther south.
  [4177.3, -993.7, SCHOOL], [4177.7, -980.2, SCHOOL], [4180.1, -965.8, { ...SCHOOL, ridge: [0.92, 0.39] }],
  // Two groups by Torpagatan, part by part (pipeline/blocks/torpagatan_groups.py): two floors, a low middle and three floors; two wings with a link
  [4460, -1258, { ...garages('#8c989c', [0.66, -0.75]), walls: ['#e4e0d6'], roof: 'flat', noPlant: 1 }], // beside a villa in Björkekärr, its door to the drive
  [4300.2, -1007.5, flat('#e6dfcf', '#757f85', { balcony: { cols: ['#eceae3'], every: 3, from: 1, min: 20, to: [0.989, -0.146] } })], [4293.6, -992.4, flat('#e6dfcf', '#626b71', { noPlant: 1 })],
  [4310.5, -989.9, flat('#e6dfcf', '#626b71', { noPlant: 1 })], [4311.1, -967, flat('#e6dfcf', '#69737a', { noPlant: 1 })],
  [4292.5, -956.4, flat('#e6dfcf', '#6d7779', { balcony: { cols: ['#eceae3'], every: 2, from: 1, min: 20, to: [-0.146, -0.989] } })],
  [4372.9, -874.7, low('#e2d3ab', '#c08a76', { tiles: 1 })], [4388.2, -876.8, flat('#e2d3ab', '#5c676c', { noPlant: 1 })],
  [4373.4, -855.1, low('#e2d3ab', '#c98a68', { tiles: 1 })], [4394.7, -865.5, low('#e2d3ab', '#c98a68', { tiles: 1, pitch: 0.45 })],
  // Two floors under orange tiles and a low house behind under pale green sheet.
  [4488.2, -669.4, tiled('#eceae3', '#cf8a6c', null, { stack: 1 })], [4487.9, -684.6, { ...low('#eceae3'), roof: 'hipped', sheet: '#a2a7a4', stack: 1 }],
  // The house that climbs its hill in steps of orange sheet: two with a terrace before the flats above, the top one and a wing up the hill.
  [4175.9, -797.7, STEP], [4180, -803, STEP], [4186.5, -805.6, metal('#e2d3ab', '#c8643a', { street: 1, overlook: 1, art: [{ kind: 'entrance', near: [4188, 807.8], y: 3, hood: 1.4 }] })], [4169.6, -825.8, metal('#e2d3ab', '#c8643a')],
  // Two parts that are entered through the house beside them: the dark wooden one at the end of a row, and the wing of a villa in Björkekärr, with that villa.
  [4363.9, -1801, { style: WOOD, brick: 1, walls: ['#5d4637'], roof: 'flat', felt: '#7a5c48', shut: 1 }], [4442.3, -312, { ...VILLA, shut: 1 }], [4432.3, -314.3, VILLA],
  // Two tall blocks over the stepped house: balconies all along their sunny sides (what lies on their roofs: bjorkekarr-tops.js), and the round shed in the circle where cars turn between them.
  [4142, -784.1, tall([0.69, -0.72])], [4171.1, -753.9, tall([0.81, -0.59])], [4148.9, -760.3, { style: WOOD, brick: 1, walls: ['#6f675c'], roof: 'flat', felt: '#8a9693', noPlant: 1 }],
  // The bent slab on the slope: a low ridge over the high part, along its back a strip a floor lower and a porch in the notch.
  [4186.6, -893.7, tiled('#e4d3a3', '#4b5660', { cols: ['#d8d6cd'], every: 3, from: 1, min: 14, to: [0.8, -0.6] }, { bend: 1, pitch: 0.15, tiles: 0, stack: 0, sheet: '#4b5660' })],
  ...[[4158.6, -876.9], [4200.8, -920.9], [4179.7, -900.8]].map((at) => [...at, flat('#e4d3a3', '#5d6a74', { overlook: 1 })]),
  // Six villas under tiles, each with a garage and a passage beside it under dark felt.
  ...[[4477.3, -928.9, '#d2824c'], [4472.6, -906, '#c2a077'], [4503.2, -879.3, '#d2824c'], [4458.6, -884.3, '#d2824c'], [4436.9, -878.9, '#cf7a48'], [4501.2, -855, '#cb7c4b']].map(([x, z, felt]) => [x, z, villa(felt)]),
  ...[[4483.8, -934.9], [4473.4, -895.3], [4499, -888.9], [4456.1, -875.5], [4438.4, -870.4], [4494.2, -861.7]].map((at) => [...at, ANNEX]),
  // Two houses of flats with grey roofs and a low link; the brick house with small pointed dormers towards the street, more on its roof in bjorkekarr-tops.js; the arched hall by the railway.
  [4001.6, -1800.3, FLATS], [4010.3, -1810.8, { ...FLATS, balcony: undefined }], [4020.1, -1819.7, FLATS],
  [2498.4, -1930, { style: LAMELLA, plain: 1, walls: ['#8c4f42'], brick: 1, roof: 'hipped', pitch: 0.75, sheet: '#8f5a54', gables: 'Hip U@21.5:2 U@18.4:2 U@13.4:2 U@8.5:2 U@3.5:2 U@-1.4:2 U@-6.3:2', stack: 0, lights: 0 }],
  [3586, -2131.2, { style: INDUSTRY, walls: ['#c3c8c4'], roof: 'round', pitch: 0.7, steep: 1, sheet: '#c3c8c4' }],
  // Works: three halls of red brick in Torpa, long windows in all; glass lanterns on the first two, a long box of dark sheet on the third. A store by the main street.
  [2962, -2165, hall('#59646e', [box(2956, -2165, 3, 6.4, 0.9, 'glass'), box(2962.7, -2165.2, 3, 6.4, 0.9, 'glass'), box(2971.2, -2165.4, 3, 6.4, 0.9, 'glass'), box(2976.3, -2165.8, 3, 6.4, 0.9, 'glass'), box(2973, -2175, 5.6, 3.8, 1.6, 'green'), box(2978.8, -2157, 3, 3, 1.6, 'green')])],
  [3646, -2137, hall('#525e69', [{ at: [3635.6, -2133.2, 3659.4, -2140, 3658.9, -2141.8, 3635.1, -2135], skin: 'glass', walls: 0.6 }])],
  [3305, -2083, hall('#747b7a', [{ at: [3294.9, -2080.9, 3315.6, -2087, 3314.2, -2091, 3294, -2084.8], skin: 'slate', walls: 1.2 }])],
  [3946, -1894, flat('#d2d3cf', '#7d807e', { style: INDUSTRY })],
];

export const { LOOKS, named } = nameLooks('vastra', HOUSES);
const RED_CANOPY = [2504.1, -1943.7]; // on posts at the yard side of the red offices, as red as their roof
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (LOOKS[b.look]?.gables) b.gables = LOOKS[b.look].gables;
    if (b.c === 'roof' && houseAt([RED_CANOPY], b.r[0])) b.edge = '#b0605a';
  }
  return found;
}
