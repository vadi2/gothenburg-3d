// The western edge of Biskopsgården beyond the edge of the map, x -4960 to -4500, z -1500 to -1000: Mistralen (Erik and Tore Ahlsén, 1957 to 1959), ten bent slabs in white panels with a
// half-round stair tower to every stair, the six towers of Blåsvädersgatan, the square's shop, and Byvädersgatan's villas and rows to the north of them. Outlines and heights come from
// pipeline/beyond_edge.py and blocks/mistralen.py. Roofs, stair towers and balconies are read off the city's aerial photos of 2021 and 2025 (CC0), the colours of walls off the photo of 2021
// and OpenStreetMap; docs/reference/mistralen.md says what is a guess.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const PANELS = ['#e4e4df'], WHITE = ['#e9e8e3'], RAIL = '#eeeeea', BLUE = '#7fa6bd', GREY = '#5c666c', DARK = '#4e585c', BLACK = '#3a3a38', BROWN = '#86807a';
const round1 = (v) => Math.round(v * 100) / 100, way = (deg) => [Math.cos, Math.sin].map((f) => round1(f(deg * Math.PI / 180)));
/**
 * A bent slab under a low roof. `stairs`: the middles of its stair towers on the wall, [east, north, metres over the ground where it begins if it stands on a roof]; `hung`: its stacks of balconies, [east, north, the way they face in degrees from east to
 * north], the first and the last at the corners.
 */
const slab = ({ sheet = GREY, rail = RAIL, round = 1 }, stairs, hung) => ({ style: LAMELLA, walls: PANELS, roof: 'gabled', sheet, tiles: 1, bend: 1, pitch: 0.14, plain: 1, sober: 1,
  ...(round && { shut: 1 }),
  stacks: { every: 8.1, rows: [-2.4, 2.4], size: [0.3, 1], high: 0.45, col: '#d9dad6' },
  dress: { ...(round && { rounds: { at: stairs, r: 2.15, wall: '#dfe2e2', glass: '#46545c', door: '#59616a', lid: '#8b9397' } }), stacks: hung.map(([x, y, deg], i) => ({ to: way(deg), at: [[x, y]], w: i % (hung.length - 1) ? 3.4 : 2.4, deep: 1.1, rail })) } });
/** A tower: a stack of balconies at each corner, on the long sides, which face `deg` and away from it; a shallow roof and a broad lift house across it. */
const tower = (deg, sheet, lift) => ({ style: LAMELLA, walls: PANELS, roof: 'gabled', sheet, pitch: 0.09, plain: 1, sober: 1, stack: 0, chimneys: [{ at: [0.5], size: [2.7, 4.3], up: 2.4, col: lift }],
  dress: { stacks: [deg, deg + 180].flatMap((d) => [0.1, 0.9].map((u) => ({ to: way(d), u, w: 4.5, deep: 1.7, rail: RAIL, top: sheet }))) } });
const low = (walls, more) => ({ style: LAMELLA, walls, plain: 1, ...more });
const boards = (wall, felt, more) => ({ style: WOOD, brick: 1, walls: [wall], roof: 'gabled', tiles: 1, pitch: 0.4, felt, stack: 0, ...more });
const shed = (wall, felt) => low([wall], { roof: 'gabled', tiles: 1, pitch: 0.4, felt, stack: 0, shut: 1, blind: 1, gable: wall });
// The villas of the eastern court, the ridge across each from one long side to the other: `ridge` is the way it runs, [east, north].
const SLATE = '#8f989a', NORTH = [0.24, 0.97], EAST = [0.97, -0.24], WEST = EAST.map((v) => -v);
const villa = (ridge, more) => low(WHITE, { roof: 'gabled', sheet: SLATE, pitch: 0.12, fresh: 1, ridge, ...more });
const PANELLED = { solar: { parts: [EAST, WEST].map((to) => [...to, 0.08, 0.92, 0.2, 0.85]) } }; // solar panels on both slopes since 2021
const flat = (walls, felt, more) => ({ style: INDUSTRY, walls, roof: 'flat', felt, ...more });
/** Houses with so many storeys. */
const storeys = (n, houses) => houses.map(([x, z, look]) => [x, z, look, undefined, undefined, undefined, n]);
/** One look for several houses. */
const of = (look, places) => places.map(([x, z]) => [x, z, look]);

// Homes of one family each, middles as below: Byvädersgatan's odd numbers, 2 to 8, 10 to 14 and 16 to 34.
const ROW = [[-4719.2, -1415.8], [-4706.8, -1412.2], [-4694, -1409], [-4681.5, -1405.6], [-4668.8, -1402], [-4656.3, -1399.2],
    [-4643.4, -1395.8], [-4630.8, -1392.6], [-4618.3, -1389.1], [-4599.6, -1384.4], [-4587.4, -1380.7], [-4575.7, -1375.4], [-4564.4, -1367.5], [-4553.8, -1355.2], [-4543.7, -1343.1], [-4534.1, -1327.7], [-4523.2, -1321.3]];
const BLACKS = [[-4669.6, -1468.5], [-4636.1, -1465.5], [-4606.1, -1456.3], [-4678.4, -1440.9]];
const BROWNS = [[-4582.8, -1443.5], [-4621.2, -1435.7], [-4590.1, -1415.5]];
const VILLAS = [
  [-4563.1, -1498.8, low(WHITE, { roof: 'flat', felt: SLATE, fresh: 1 })], [-4508.4, -1351, low(WHITE, { roof: 'gabled', sheet: '#454c51', pitch: 0.1, fresh: 1 })],
  ...of(villa(NORTH), [[-4556.6, -1443.7], [-4561.2, -1427.2]]), ...of(villa(EAST), [[-4518.2, -1441.5], [-4536.8, -1437.7]]),
  ...of(villa(NORTH, PANELLED), [[-4561.4, -1415.8], [-4516.1, -1415.4], [-4564.9, -1399.6], [-4520.6, -1399.3]]),
];

// Middle of each house (x east, z south, metres) and its look.
export const { LOOKS, named: HOUSES } = nameLooks('mistral', [
  ...storeys(4, [
  [-4742.2, -1306.8, slab({}, [[-4710.2, 1319.4], [-4727.3, 1321.5], [-4744.4, 1319.5], [-4760.8, 1314.1], [-4775.5, 1305.2]],
    [[-4705.9, 1307.2, -102], [-4719.7, 1310.2, -102], [-4734.9, 1310.5, -91], [-4749.7, 1307.3, -66], [-4763.6, 1301.1, -54], [-4775, 1292.9, -54]])],
  [-4630.4, -1293.9, slab({}, [[-4581.1, 1256.5], [-4582.9, 1273.5], [-4588.2, 1289.9], [-4596.8, 1304.7], [-4607.9, 1317.8], [-4621.8, 1327.9], [-4637.3, 1335.4], [-4654, 1339.4], [-4671.2, 1339.5]],
    [[-4591.6, 1250.6, 179], [-4592.4, 1263.7, -173], [-4595.1, 1279, -158], [-4601, 1292.3, -154], [-4609.6, 1304.7, -143], [-4620.8, 1314.9, -121], [-4633.8, 1322.6, -109], [-4648.1, 1327.6, -102], [-4663, 1329.7, -87], [-4676, 1328.5, -82]])],
  [-4669.1, -1255, slab({}, [[-4672.5, 1303.2], [-4678.5, 1289.3], [-4681.5, 1274.3], [-4681.3, 1259.1], [-4678.5, 1244.1], [-4672.4, 1230.1], [-4663.3, 1217.9], [-4652.3, 1207.4]],
    [[-4678.3, 1313.8, 147], [-4685.8, 1300.5, 154], [-4690.8, 1283.8, 173], [-4692.1, 1266.5, -179], [-4690.3, 1249.2, -166], [-4684.7, 1232.8, -157], [-4676.7, 1217.4, -146], [-4665.5, 1204.2, -130], [-4652.9, 1195.5, -120]])],
  [-4740.1, -1222.3, slab({}, [[-4707.6, 1177.7, 3.7], [-4706, 1194.9], [-4708.1, 1212], [-4713.7, 1228.3], [-4722.5, 1243.2], [-4734.4, 1255.7], [-4748.2, 1265.9], [-4763.8, 1273.3]],
    [[-4719.5, 1174.3, 169], [-4716.9, 1187.2, 169], [-4717.8, 1202.2, -170], [-4721.2, 1216.7, -159], [-4727.4, 1230.4, -149], [-4735.7, 1242.8, -140], [-4747.1, 1252.5, -123], [-4760.1, 1260, -115], [-4772.4, 1264.6, -103]])],
  [-4577.4, -1233.7, slab({}, [[-4618.9, 1209.1], [-4603.7, 1208.1], [-4588.7, 1210.5], [-4574.5, 1215.8], [-4561.8, 1223.9], [-4551.1, 1234.5], [-4543.2, 1247.4], [-4537.7, 1261.5]],
    [[-4626.4, 1200.4, -96], [-4611.4, 1198.9, -96], [-4594.3, 1199.5, -82], [-4577.6, 1203.6, -70], [-4562.2, 1211, -54], [-4548.7, 1221.6, -50], [-4537.7, 1234.8, -35], [-4530.3, 1250.3, -20], [-4526.6, 1264.9, -10]])],
  [-4708.8, -1139.6, slab({}, [[-4739.4, 1102.1], [-4725.1, 1106.4], [-4712, 1113.8], [-4700.9, 1123.9], [-4691.6, 1135.7], [-4685.9, 1149.6], [-4682.3, 1164.1], [-4681.1, 1179.1]],
    [[-4743.9, 1092.5, -83], [-4729.4, 1095.2, -73], [-4714.1, 1101.9, -57], [-4700.3, 1111.5, -48], [-4688.5, 1123.4, -38], [-4680, 1137.9, -26], [-4674.4, 1153.7, -19], [-4671.2, 1170.2, -2], [-4670.8, 1185, -2]])],
  [-4591.6, -1112.8, slab({ round: 0 }, [[-4570.6, 1101.7], [-4584.5, 1111.6], [-4600.5, 1117.1], [-4617.3, 1118.8]],
    [[-4557.4, 1104.2, 47], [-4569.6, 1114.3, 54], [-4583.6, 1122.3, 67], [-4589.3, 1124.7, 67], [-4603.4, 1128.2, 81], [-4610.3, 1129.1, 89], [-4625.3, 1129.3, 89]])],
  [-4707.4, -1064, slab({}, [[-4730.3, 1067.2], [-4715.3, 1064.8], [-4700.3, 1066.5], [-4685.5, 1069.7]],
    [[-4739.5, 1060.6, -114], [-4724.2, 1056, -94], [-4707.2, 1055.6, -85], [-4690.4, 1058.2, -78], [-4675.3, 1063.3, -65]])],
  [-4653.2, -1043.5, slab({}, [[-4636.8, 1068.5], [-4647.8, 1057.5], [-4656.5, 1044.5], [-4662, 1029.9], [-4664.9, 1014.6]],
    [[-4636.7, 1080, 123], [-4649.9, 1070.1, 130], [-4661.1, 1056.4, 144], [-4670, 1041.1, 158], [-4674.9, 1024, 171], [-4675.4, 1007.6, -178]])],
  [-4633.4, -1012.2, slab({ rail: BLUE }, [[-4674.4, 994.5], [-4658, 992.3], [-4641.6, 994.2], [-4626, 999.9], [-4611.8, 1008.3], [-4599.8, 1019.8], [-4591.3, 1033.9]],
    [[-4684, 987, -108], [-4668, 983.1, -101], [-4649.6, 983.7, -83], [-4631.7, 988, -70], [-4615.1, 996, -63], [-4600.4, 1007, -40], [-4589.3, 1021.7, -30], [-4581.9, 1036.4, -24]])],
  ]),
  // Blåsvädersgatan 24 to 14: pale sheet on the northern ones, dark on the others, rust on the lift houses of the first three
  ...storeys(9, [[-4813.1, -1295.5, tower(-22, '#8b979b', '#b9a595')], [-4800.6, -1253.8, tower(-22, DARK, '#b9a595')], [-4796.9, -1185.5, tower(-20, '#8b979b', '#b9a595')],
  [-4803.7, -1134, tower(-18, GREY, '#6d767a')], [-4795.1, -1083.8, tower(-18, GREY, '#6d767a')], [-4777.8, -1036.6, tower(-20, GREY, '#6d767a')]]),
  // The shop at Väderlekstorget, under the end of a slab, and the garages
  [-4717.8, -1170, { style: INDUSTRY, walls: WHITE, blind: 1, gable: WHITE[0], roof: 'flat', felt: '#6d7779', cap: '#d9d9d4', shop: { to: [[-1, 0]], h: 2.6, canopy: '#d9d9d4', portal: null } }], ...of(flat(['#c9c8c2'], '#4a5256'), [[-4660.1, -1128.6], [-4671.5, -1097.2]]),
  // The nursery: two slopes, the western one wider
  [-4744.2, -1476.8, low(['#8d8780'], { roof: 'gabled', sheet: '#8d8882', pitch: 0.12, tiles: 1, fresh: 1 })],
  // Byvädersgatan 1 to 33: seventeen white houses, each under one slope of dark felt, 1 m lower in the west: the city's base map has the height of each corner
  ...of(low(WHITE, { roof: 'lean_to', felt: '#59636a', pasted: 1, pitch: 0.115, falls: [-9000, 1400], fresh: 1 }), ROW),
  // Numbers 2 to 8, black boards under grey tiles, two wings each, and their sheds
  ...of(boards(BLACK, '#8a817a', { wings: 1 }), BLACKS),
  ...of(shed(BLACK, '#8a817a'), [[-4628.9, -1454.1], [-4617.6, -1451.3], [-4665.9, -1451.3]]),
  // Numbers 10 to 14, grey under red tiles
  ...of(boards(BROWN, '#a7725e'), BROWNS),
  ...of(shed(BROWN, '#a7725e'), [[-4643.1, -1437.3], [-4655.1, -1433.8], [-4612.8, -1413]]),
  [-4637.6, -1444.8, shed(BROWN, '#c8703c')],
  // Numbers 16 to 34, from about 2015: white villas under pale sheet, garages between them, and a home for several at the corner
  ...VILLAS,
  [-4555.7, -1435.2, flat(WHITE, SLATE)], [-4518.6, -1407.5, flat(WHITE, '#d9d9d4')],
  [-4564.6, -1407.7, flat(WHITE, '#565c62', { gates: [1, 0] })], [-4530, -1434.3, flat(WHITE, SLATE, { gates: [0, -1] })],
  [-4526.3, -1384.2, low(WHITE, { roof: 'gabled', sheet: SLATE, pitch: 0.12, fresh: 1, solar: { parts: [[0.25, 0.97, 0.05, 0.42, 0.15, 0.85], [0.25, 0.97, 0.52, 0.95, 0.15, 0.8], [-0.25, -0.97, 0.04, 0.95, 0.2, 0.8]] } })],
]);

const HOMES = [...ROW, ...BLACKS, ...BROWNS, ...VILLAS];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    b.rs = LOOKS[b.look].roof; // read off the photo
    if (houseAt(HOMES, b.r[0])) b.c = 'detached'; // the map does not say it, and the yard of a block of flats would come to them
  }
  return found;
}
