// Selma Lagerlöfs torg east of x 1000, Backadalen's eastern half and what stands along the motorway, z -5152 to -4440 (T74). The western half: backa-top.js.
// Outlines and eaves: pipeline/far/selma-houses.json, by western_villas.py. Colours of the roofs, solar cells and on which side the gardens lie: the city's aerial photo of 2025. Walls are a guess: docs/reference/selma.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN } from '../styles.js';
import { DECK, WHITE, floorsOf, pinDecks } from './backa.js';
import { flat, fresh, long, ridged } from './backa-top.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';
import { DECKS } from '../../yards/far/selma.js';

const AREA = [1000, -5152, 1440, -4440]; // x0, z0, x1, z1, m
// As the houses of Backadalen stand, turned by 14 degrees: [east, north]
const S = [-0.24, -0.97], E = [0.97, -0.24], W = [-0.97, 0.24];
const SOD = '#6f5a40', BRICK = '#a5644a', CLOTH = '#eceeeb', GREEN = '#b9cdbf', FELT = '#626b72', CREAM = '#d3cdbd';
/** Flat dark roofs and pale panels, a balcony or a small garden behind boards for each home. */
const low = (x, z, to) => [x, z, { style: LAMELLA, walls: [CREAM], brick: 0, roof: 'flat', felt: FELT, cap: '#c9ccca', stack: 0, sober: 1, lights: 0, noPlant: 1, balcony: { cols: [WHITE], from: 99, to }, dress: { stacks: [{ to, every: 7, w: 3.6, deep: 1.5, rail: '#c98f7c', field: '#b9b4a8' }] } }];
const tall = (x, z) => { const [, , look] = low(x, z, W); return [x, z, { ...look, noPlant: undefined, dress: { stacks: [{ to: W, every: 10, w: 4, deep: 1.3, rail: WHITE, field: '#a9b4b8' }] } }]; };
/** The new slabs north of the square. */
const slabOf = (x, z, to) => fresh(x, z, '#8f9290', '#626f78', to);
const strip = (x, z) => fresh(x, z, '#8f9290', '#626f78', W, { dress: undefined });
const LAUNDRY = { style: PLAIN, plain: 1, walls: [CREAM], roof: 'flat', felt: '#6d767c', noPlant: 1 };
const HUT = { style: PLAIN, plain: 1, walls: ['#c9c4b6'], roof: 'hipped', pitch: 0.5, sheet: '#d5dcd3', eaves: 0.3 };
const SHED = { style: PLAIN, plain: 1, walls: ['#8b4c3a', '#8f959a', '#a9aca9'], roof: 'flat', noPlant: 1 };
const COPPER = { style: LAMELLA, walls: ['#d6c7a5'], brick: 0, roof: 'hipped', pitch: 0.3, sheet: GREEN, eaves: 0.3, soffit: WHITE, stack: 0, sober: 1, lights: 0 };
const SCHOOL = { ...flat('#8f6a55', '#6d7982', { brick: 1 }), roof: 'hipped', pitch: 0.1, span: 26, sheet: '#6d7982', eaves: 0.4, stack: 0 };
// The block round the high court stands on the line of the main street, 24 degrees off the compass
const HIGH_S = [-0.4, -0.92], HIGH_W = [-0.92, 0.4], HIGH_E = [0.92, -0.4], STONE = '#cbcac6';
/** The walk round the court, drawn as a dark band on the terrace. */
const WALK = [[1049.7, -4625.5, 1088.2, -4608.6, 1088.9, -4606.7, 1047.8, -4624.8], [1088.2, -4608.6, 1097.3, -4629.1, 1099.1, -4629.9, 1088.9, -4606.7], [1097.3, -4629.1, 1058.8, -4646.1, 1058, -4648, 1099.1, -4629.9], [1058.8, -4646.1, 1049.7, -4625.5, 1047.8, -4624.8, 1058, -4648]].map((at) => ({ at, skin: 'dark', walls: 0.3 }));
const inner = (x, z, felt, to, more) => fresh(x, z, BRICK, felt, to, { brick: 1, [felt === SOD ? 'planted' : 'paved']: 1, ...more });

export const { LOOKS: LISTED, named: HOUSES } = nameLooks('selma', [
  // Backadalen in the west: three floors, a garden or a balcony to each home on the side of the park or of the meadow
  long(1095.2, -5058.4, E), long(1076.4, -4985.1, E), long(1057.7, -4911.9, E), long(1036.8, -4830.7, E), long(1053, -5022.9, W), long(1028.8, -4928.1, W), long(1014.5, -5087, S),
  // Round the three courts: across them four floors or less, balconies to the south; along the lane two floors with gardens to the east; laundries like cubes
  low(1209, -5060.6, S), low(1194.2, -5003.6, S), low(1179.6, -4946.4, S), low(1165.3, -4890.8, S), low(1275.8, -5104.8, S), low(1245.7, -5069.1, E), low(1231.2, -5011.8, E), low(1216.3, -4954.6, E), low(1202.2, -4899.4, E), low(1318, -5121.6, E), low(1345.7, -5105.2, E), low(1319.7, -5072.1, S), [1244.6, -5039.9, LAUNDRY], [1229.8, -4982.6, LAUNDRY], [1215.2, -4925.6, LAUNDRY],
  // Three floors along the meadow, stepping sideways towards it; the first two were behind scaffolding and white cloth in the photo
  low(1229.4, -5135.5, W), low(1165.8, -5050.7, W), low(1151.2, -4993.4, W), low(1135.6, -4928.8, W),
  // Six floors in the east, their stairs on the street
  tall(1275.3, -5053.2), tall(1261, -4997.5), tall(1246.5, -4941.8),
  // Small houses in the yards under pyramids of white sheet
  [1303, -5148.9, HUT, 0, 0, '#d5dcd3'], [1085.3, -5087.2, HUT, 0, 0, '#d5dcd3'], [1045.4, -4974.7, HUT, 0, 0, '#d5dcd3'], [1194.5, -4929.1, HUT, 0, 0, '#d5dcd3'], [1026.5, -4859.6, HUT, 0, 0, '#d5dcd3'],
  // The home with solar cells (not drawn), the health centre, the hall under brown sheet by the main road
  [1171.5, -4846.8, { style: LAMELLA, walls: ['#d9d5c9'], brick: 0, roof: 'hipped', pitch: 0.35, span: 26, sheet: '#76858e', eaves: 0.4, soffit: WHITE, stack: 0, lights: 0 }, 0, 0, '#76858e'], [1240.8, -4842.9, flat('#8a5a48', '#6b7278', { brick: 1 })], [1355.9, -4793.6, { ...flat('#cfc6b4', '#6d5f58'), roof: 'gabled', pitch: 0.2, span: 26, sheet: '#6d5f58', eaves: 0.4, stack: 0 }, 0, 0, '#6d5f58'],
  // North of the square: the hall with planted roofs and a white storey on top, three slabs of five floors with narrow strips along them, most of them nearly as high, low houses between them under sedum
  [1075.3, -4794.6, flat('#a5644a', '#e2e5e2', { brick: 1, noPlant: 1 })], slabOf(1107, -4764.9, E), slabOf(1147.8, -4754.4, E), slabOf(1188.6, -4743.9, E), strip(1098, -4768.7), strip(1113.3, -4758.9), strip(1139, -4751.6), strip(1154.2, -4748.5), strip(1179.8, -4740.9), strip(1194.8, -4737), [1138, -4790.9, flat('#a5644a', SOD, { brick: 1, planted: 1, noPlant: 1 })], [1185, -4780.6, flat('#a5644a', SOD, { brick: 1, planted: 1, noPlant: 1 })],
  // The house for the old under pale green sheet, with its low wings
  [1229.3, -4735.1, { ...COPPER, pitch: 0.2, span: 26 }, 0, 0, GREEN], [1206.8, -4730.8, COPPER, 0, 0, GREEN], [1204.7, -4720.1, COPPER, 0, 0, GREEN],
  // The square's eastern end: a block under yellow and red sheet; the school, its hall and its pavilions; the great white tent for sport
  fresh(1019, -4748.9, '#d7b35a', '#d8bd74', W, ridged('#cdaa62')), [1091.6, -4700.7, SCHOOL, 0, 0, '#6d7982'], [1141.3, -4683.5, flat('#8f6a55', '#6d7982', { brick: 1 })], [1167, -4677.1, flat('#8f6a55', '#6b7881', { brick: 1 })], [1244.8, -4658.9, flat('#d9dad6', '#d3d7d6', { noPlant: 1 })], [1229, -4647.8, flat('#d9dad6', '#d3d7d6', { noPlant: 1 })], [1209.3, -4604.6, { style: INDUSTRY, walls: [CLOTH], brick: 0, roof: 'hipped', pitch: 0.32, span: 26, steep: 1, sheet: CLOTH, eaves: 0.02, hall: 1, noPlant: 1, stack: 0 }, 0, 0, CLOTH],
  // Along the main street: brown roofs with solar cells round a high yard, two white ones round gardens
  inner(1065.1, -4610.1, SOD, HIGH_S, { solar: { at: [[1043, -4620.2, 1055.8, -4614.5, 6], [1057.2, -4613.9, 1070.5, -4608.1, 6], [1071.9, -4607.5, 1085.1, -4601.6, 6]] } }), inner(1047.2, -4645.1, SOD, HIGH_W, { solar: { at: [[1040.4, -4630, 1044.2, -4638.7, 6.5], [1044.8, -4640, 1048.6, -4648.7, 6.5], [1049.2, -4650.1, 1053.1, -4658.8, 6.5]] } }), inner(1100, -4609.8, SOD, HIGH_E, { dress: undefined, solar: { at: [[1097.4, -4604.3, 1102.7, -4616.1, 5]] } }),
  // its lower part with the terrace round the court, a strip of sedum along the northern edge; the shop between it and the eastern house, and that house, the southern half of it two floors higher
  inner(1083, -4637.7, STONE, S, { dress: undefined, works: [...WALK, { at: [1074.4, -4646.8, 1113.7, -4629.4, 1115.4, -4633.4, 1076.2, -4650.7], skin: 'sedum', walls: 0.12 }, { at: [1102, -4620.1, 1107.1, -4617.8, 1112.5, -4630, 1107.4, -4632.2], skin: 'sedum', walls: 0.12 }] }), inner(1070.8, -4620.3, STONE, S, { dress: undefined }), inner(1103.8, -4592.9, STONE, HIGH_S, { dress: undefined }), inner(1118.2, -4596.6, SOD, HIGH_E), inner(1127.5, -4618, SOD, HIGH_E),
  fresh(1020, -4584.7, '#dcdeda', '#dfe4e6', S, ridged('#d5dde1')), fresh(1066.5, -4560.3, '#dcdeda', '#dfe4e6', S, ridged('#d5dde1')),
  // By the motorway: the tall office, the lower ones; the four decks for cars, of which the first two stand further north
  [1314.7, -4711.2, flat('#c9cbc6', '#6d787f')], [1325, -4702.3, flat('#9aa2a4', '#6d787f', { noPlant: 1 })], [1294.2, -4647, flat('#9aa2a4', '#6d787f', { noPlant: 1 })], [1302.5, -4644.8, flat('#9aa2a4', '#6d787f', { noPlant: 1 })], [1309.5, -4630.1, flat('#9aa2a4', '#6d787f', { noPlant: 1 })], [1009.2, -5130.2, DECK], [1342.8, -5022, DECK], [1272.5, -4722.4, DECK], [1289.2, -4598.9, DECK],
  // South of the main street: brown offices, works, the house with the green roofs on the hill
  [1051.2, -4507.4, flat('#7f5444', '#8a7a72', { brick: 1 })], [1043, -4465.9, flat('#b9bcb8', '#66727a')], [1129.2, -4500.2, { ...COPPER, walls: ['#a5644a'], brick: 1, pitch: 0.28 }, 0, 0, '#a6c3b6'], [1161.1, -4476.1, flat('#c9c5b8', '#93a2a3')], [1227.3, -4454, { style: INDUSTRY, walls: ['#e1e2df'], brick: 0, roof: 'flat', hall: 1 }, 0, 0, '#e4e5e1'],
  // Garages in long rows
  [1404.8, -5140.9, SHED], [1403.8, -5087.9, SHED],
]);
export const LOOKS = { ...LISTED, selmaShed: SHED, selmaWork: flat('#b9bcb8', '#66727a', { noPlant: 1 }) };

/** The parking decks, as in backa.js. */
export const FLOORS = floorsOf(DECKS);

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) { // the rest: sheds, kiosks and pump houses, and a few low works
    if (b.look || b.mh || b.words === undefined && b.c !== 'annexe' && b.c !== 'garage') continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x < AREA[0] || x > AREA[2] || z < AREA[1] || z > AREA[3]) continue;
    b.look = b.c === 'detached' ? 'selmaWork' : 'selmaShed';
    b.rs = 'flat';
    found++;
  }
  pinDecks(buildings, FLOORS);
  return found;
}
