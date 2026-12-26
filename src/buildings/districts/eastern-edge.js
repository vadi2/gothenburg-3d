// The houses of pipeline/blocks/eastern_edge.py and four single ones, x 3740 to 4670 (its parking deck: src/features/landmarks/torpa-deck.js): a fire station, works by the tram depot, slope houses, linked villas, a school, a home for the old (T56).
// Roofs, their colours and what lies on them are read off the city's aerial photo of 2025 (CC0), ridges too. Walls seen only from above are a guess. docs/reference/kalltorp.md, "Farther east".
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';
import { atRoad, inYard } from './torpa-school.js';

const PLASTER = { style: LAMELLA, fresh: 1 }, HALL = { style: INDUSTRY, roof: 'flat' };
/** A part of the curved school: its gable faces the street, so the ridge runs across the row. `ridge`: [east, north]. */
const curved = (ridge, ...art) => ({ ...PLASTER, walls: ['#dcd9d0'], roof: 'gabled', sheet: '#4d555d', ridge, plain: 1, art });
/** One of the six houses of the row with brick at its southern end: the ridge runs along the row, wide boxes of sheet to the street in the west. Every second one has a gable as wide as itself to the lane in the east, and one box; the others have two. */
const across = (gable, wall, more) => ({ ...PLASTER, plain: 1, walls: [wall], roof: 'gabled', sheet: '#46515b', pitch: 0.7, boxes: { sill: 0.5, at: gable ? [0.5] : [0.18, 0.82], wide: 4, to: [-0.973, 0.232] }, ...(gable ? { gables: 'D@0:12.4' } : { overlook: 1 }), ...more });
/** What stands out 2 m from them to the lane: a storey lower, a paved terrace on it, a row of balconies in front. `every`: 2 where the wall is one window wide, or a second one hangs beside it. */
const bay = (wall, more, every = 1) => ({ ...PLASTER, plain: 1, walls: [wall], roof: 'flat', deck: ['#c9b9a6'], paved: 1, cap: wall, noPlant: 1, balcony: { cols: ['#4d5358'], every, from: 0, wide: 1, min: 5, to: [0.973, -0.232] }, ...more });
/** Pale sheet from gable to gable, box dormers on both slopes. */
const pale = { ...PLASTER, walls: ['#b28f7c'], brick: 1, roof: 'gabled', sheet: '#98b0c0', pitch: 0.75, boxes: { col: '#98b0c0', every: 6, sill: 0.6 }, balcony: { cols: ['#c9cdcf'], every: 3, from: 1, min: 14 } };
const slope = (...to) => ({ ...PLASTER, walls: ['#d5d6d3', '#cfd0cd'], roof: 'gabled', sheet: '#879ba6', pitch: 0.36, solar: { to }, fields: { col: '#9aa1a4', at: [0.05, 0.21, 0.37, 0.53, 0.69, 0.85].map((u) => [u, u + 0.09]) }, balcony: { cols: ['#e2e1db'], every: 3, from: 1, min: 12 } });
/** A wing of the home for the old, with the raised part on its ridge. */
const wing = (long) => ({ ...PLASTER, walls: ['#d9d2c0'], roof: 'hipped', sheet: '#46545e', hood: [long, 2.6, 1.6, '#3f474d', 0, '#38434b'], plain: 1 });
const flat = (wall, felt, more) => ({ ...PLASTER, walls: [wall], roof: 'flat', felt, plain: 1, ...more });
const care = { ...PLASTER, walls: ['#d9d2c0'], roof: 'gabled', sheet: '#46545e', plain: 1 }, careFlat = flat('#d9d2c0', '#707a80');
const red = { ...HALL, walls: ['#a9675a'], felt: '#dfc3bb' }, dark = { ...HALL, walls: ['#6b7075'], felt: '#6f7f88' };
const plant = (x, z, w, d, h) => ({ at: [x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2], skin: 'white', walls: h });
const STATION = { ...PLASTER, walls: ['#c9ad74'], brick: 1, plain: 1 };
const link = { style: WOOD, walls: ['#8b8f8c', '#a08d78'], roof: 'flat', felt: '#626c73', plain: 1, noPlant: 1 };

// Middle of each house (x east, z south, metres) and its look.
const { LOOKS, named } = nameLooks('eastEdge', [
  // The fire station on Torpagatan: tiles on two wings, nine red skylights on the hall, white roofs on the low parts. The yellow brick is a guess
  [3755.4, -1241.1, { ...STATION, roof: 'gabled', tiles: 1, felt: '#b9805e' }], [3758.3, -1218, { ...STATION, roof: 'gabled', tiles: 1, felt: '#c08a70' }],
  [3762.4, -1244.9, { ...STATION, roof: 'flat', felt: '#6c7780', works: [{ at: [3761.6, -1256.4, 3764.8, -1256.4, 3764.8, -1222.8, 3761.6, -1222.8], skin: 'orange', rise: 1.5, ridge: 0.3, rows: 9, fill: 0.7 }] }],
  [3745.2, -1259.7, { ...STATION, roof: 'flat', felt: '#e2e5e6', noPlant: 1 }], [3781.6, -1264.8, { ...STATION, roof: 'flat', felt: '#e2e5e6', noPlant: 1 }],
  // Its two halls east of the yard under dark felt, and the low wing by the street
  [3824.8, -1225, { ...STATION, roof: 'flat', felt: '#5f676e', noPlant: 1 }], [3812.3, -1246.2, { ...STATION, roof: 'flat', felt: '#5f676e', noPlant: 1 }], [3803.2, -1217.6, { ...STATION, roof: 'gabled', tiles: 1, felt: '#c08a70' }],
  // Two single houses under green sheet
  [4316.6, -1246.4, { ...PLASTER, plain: 1, walls: ['#d9d2c0'], roof: 'gabled', pitch: 0.35, tiles: 1, sheet: '#aab59a', stack: 0, lights: 0 }], [3876, -1455.3, flat('#e2ded2', '#8aa596')],
  // The works: red sheet in the west and south, dark roofs with coolers in the east
  [3903.4, -1646.5, red], [3911, -1605.3, red], [3875.1, -1614.7, red],
  [3893.6, -1615.8, { ...red, works: [{ at: [3897.5, -1617, 3903.6, -1621.6, 3908, -1615.8, 3902.4, -1610.4], skin: 'sheet', walls: 1.6, rows: 2, fill: 0.6 }] }],
  [3913.5, -1636.2, { ...dark, works: [plant(3922, -1640.8, 4, 3.4, 1.3), plant(3914, -1632.2, 4, 3.4, 1.3), plant(3926.6, -1639.8, 2, 2, 1.8), plant(3922.8, -1635.4, 2, 2, 1.8), plant(3919, -1631.2, 2, 2, 1.8), plant(3915.2, -1627, 2, 2, 1.8)] }],
  [3925.4, -1625.7, dark],
  // The branching building and its solar panels
  [4045, -1625.2, { ...PLASTER, walls: ['#ddd8cb'], roof: 'flat', felt: '#8f98a4', works: [plant(4034, -1625, 3.4, 3, 1.4)], solar: { at: [
    [4029.3, -1653, 4031.2, -1645.5, 8], [4032.6, -1643.6, 4036, -1631.5, 5.5], [4047.8, -1625, 4060, -1628.3, 6], [4060.9, -1629.8, 4070, -1632, 5], [4065.7, -1621.9, 4072.3, -1623.5, 6], [4043.6, -1620, 4037.8, -1595, 6]] } }],
  [4036, -1590.8, flat('#ddd8cb', '#8f98a4')], [4058.3, -1622, flat('#ddd8cb', '#8f98a4', { noPlant: 1 })],
  // The curved school, part by part, and the row with red brick on its southern end
  [4155.7, -1019.1, curved([0.85, -0.54])], [4163.2, -1029.6, curved([0.82, -0.57], atRoad(4157.6, 1032.3), inYard(4170.5, 1027))],
  [4167.3, -1036.9, curved([0.82, -0.57], atRoad(4163.3, 1040.8))], [4176.7, -1047.4, curved([0.78, -0.62], atRoad(4173.9, 1052.9), inYard(4185.2, 1044.5))],
  [4185.9, -1054.8, curved([0.69, -0.72], atRoad(4181.3, 1059.8))],
  [4103.2, -925.3, across(0, '#a4583f', { brick: 1, gables: 'V', boxes: { sill: 0.5, at: [0.5], wide: 5, to: [-0.973, 0.232] } })], [4101.8, -919, { ...PLASTER, plain: 1, brick: 1, walls: ['#a4583f'], roof: 'flat', felt: '#c98573', noPlant: 1 }],
  [4105.9, -936.1, across(1, '#d6cfc0')], [4110, -948.7, across(0, '#d6cfc0')], [4113.1, -961.5, across(1, '#d6cfc0')], [4117.9, -974, across(0, '#cbc6bb')], [4120.9, -987, across(1, '#cbc6bb')],
  [4109.9, -924.9, bay('#a4583f', { brick: 1 })], [4111.2, -930.7, bay('#d6cfc0', {}, 2)], [4117.6, -952.9, bay('#d6cfc0')], [4125.4, -977.9, bay('#cbc6bb')],
  // Pale sheet, box dormers; the narrow one across the street, the low hall
  [4099.6, -881.2, pale], [4096.5, -857.7, pale], [4096.7, -824.1, pale], [4099.4, -799.8, pale], [4071.4, -800.1, pale],
  [4064, -848.5, { style: MODERN, walls: ['#b28f7c'], brick: 1, roof: 'flat', felt: '#7e8885' }],
  // Three houses up the slope
  [3968.1, -806.8, slope(0, -1)], [3973.9, -838.7, slope(-0.33, -0.94)], [3988.3, -868, slope(0.6, -0.8)],
  // The home for the old
  [4601.5, -773.8, wing(8)], [4621.6, -798.6, wing(12.5)], [4641.5, -823.5, wing(8)], [4635.3, -804.1, care], [4609.3, -790.8, care],
  [4636.1, -765.2, careFlat], [4632.9, -819.3, careFlat], [4592.9, -769.5, careFlat],
  // The school's three western houses; the eastern one, in three heights, and the house behind it are in kalltorp.js
  [3847.5, -426.9, { ...PLASTER, walls: ['#d9cdb0'], roof: 'gabled', tiles: 1, plain: 1 }],
  [3869.9, -444.9, flat('#a4583f', '#8b6a60', { brick: 1, works: [{ at: [3869.5, -443, 3875, -445.3, 3876.8, -441, 3871.3, -438.7], skin: 'orange', walls: 1.8 }] })],
  [3875, -429.2, flat('#d9cdb0', '#8a9399')],
  // Two halls; the low one has a ridge from end to end
  [4245.8, -883.1, { ...HALL, shut: 1, walls: ['#7d868c'], felt: '#6e7c86', works: [{ at: [4247, -916.8, 4213.8, -873.6, 4246.2, -849.2, 4278, -893], skin: 'slate', rise: 1.8, ridge: 0.48 }] }],
  [4273.7, -866, { ...HALL, walls: ['#9aa39f'], felt: '#7a827e', noPlant: 1 }], [4286, -855.9, { ...HALL, walls: ['#9aa39f'], felt: '#94a6b0' }],
  // The villas under pitched roofs, and the garages and passages that link them
  ...[[4421.3, -806.5], [4475.8, -740], [4416.9, -835.9], [4451.7, -757.2], [4432.9, -779.5], [4393.5, -796.5], [4420.6, -749.3], [4403.9, -770.6], [4389.6, -823], [4463.8, -716.1], [4440.5, -730.5]]
    .map((at) => [...at, { style: LAMELLA, walls: ['#d9cdb0', '#e2ded2', '#b0705a'], roof: 'gabled', plain: 1, eaves: 0.5 }]),
  ...[[4416.8, -820.8], [4440, -767.4], [4462.2, -746.9], [4424.5, -791.2], [4484.2, -731.6], [4479.5, -721], [4412.9, -845.2], [4450.9, -720.7], [4429.8, -737.6], [4385.8, -833.7], [4398.2, -783.2], [4476, -711.3], [4413.8, -761],
    [4444.9, -711.2], [4421, -729.6], [4394.3, -807.5], [4393.4, -813.1]].map((at) => [...at, link]),
]);

export { LOOKS };
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.gables) b.gables = LOOKS[b.look].gables;
  return found;
}
