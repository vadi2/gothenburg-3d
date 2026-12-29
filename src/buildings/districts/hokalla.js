// The works between the golf course on Hisingen and the main road west of it, the bus depot, the school, the hotel and the football ground, x -2000 to -1000, z -4380 to -3450, and north of that to z -5150 east of x -1700 (T65).
// The houses are in pipeline/far/hokalla-houses.json, made by pipeline/western_villas.py from hokalla.json beside it, built by src/features/eastern-estates.js. Outlines and eaves are the city's survey, but for four small ones ("more" in hokalla.json); roofs are read off its aerial photo of 2025 (CC0).
// Every colour of a wall is a guess: no photo of them was at hand. The villas west of the road have only their roofs, from the words in the list. See docs/reference/hokalla.md.
import { INDUSTRY } from '../styles.js';
import { modern, works } from './gamlestaden-north.js';
import { gate, tent } from './railway-works.js';
import { all, houseAt, nameLooks, settleHouses } from './settle.js';

const PALE = '#ccd3d3', SLATE = '#5f6a74', FELT = '#50555a';
/** A hall under sheet, four low slopes. */
const hipped = (wall, sheet, more) => ({ style: INDUSTRY, walls: [wall], roof: 'hipped', pitch: 0.2, sheet, felt: sheet, noPlant: 1, ...more });
/** The same with two. */
const ridged = (wall, sheet, more) => hipped(wall, sheet, { roof: 'gabled', ...more });
/** A low house with an edge round its roof, so that what is on it stands on the roof and not in it. */
const edged = (wall, felt, more) => modern(wall, felt, { cap: '#c3c8c9', ...more });
const piece = (skin, walls, ...at) => ({ at, skin, walls });
/** A ridge of glass or sheet along A-B. */
const lantern = (skin, walls, rise, hip, ...at) => ({ at, skin, walls, rise, hip });
/** Solar cells in `rows` that lean towards the south a little. */
const cells = (rows, ...at) => ({ at, skin: 'panel', walls: 0.3, rows, fill: 0.72 });

const TENNIS = ridged('#8f979c', '#5a6066', { blind: 1, gable: '#8f979c', ...gate([-0.92, -0.39], 1.6, 2.2) });
const SCHOOL = '#c9c2b2';
const HOTEL = '#d9d5c9';

// Middle of each house (x east, z south, metres) and its look.
export const { LOOKS, named: HOUSES } = nameLooks('hokalla', [
  // The school: the old brick house, the hall for sports, the low wing with its boxes of light, and the large new house with north lights
  [-1509.3, -4566.6, modern('#9a5a44', '#a0664e', { brick: 1, roof: 'gabled', pitch: 0.5 })],
  [-1549.9, -4536.5, ridged('#b9b4a8', '#7d8893')],
  [-1509.4, -4479.4, modern(SCHOOL, '#565e66', { roof: 'gabled', pitch: 0.3, sheet: '#565e66' })],
  [-1456.8, -4486.6, modern(SCHOOL, '#6b7680', { works: [
    { at: [-1467.4, -4495, -1456, -4499, -1448.6, -4480, -1460, -4475], skin: ['dark', 'glass'], walls: 0.1, rise: 1.3, ridge: 0.8, rows: 6, fill: 0.6 },
    piece('dark', 2.2, -1456, -4501, -1444, -4505, -1439, -4492, -1451, -4487), piece('steel', 0.9, -1471, -4469, -1437, -4480, -1434, -4471.6, -1468.6, -4461)] })],
  // South of it, on both sides of the street: pale and dark flat roofs, two of them under solar cells
  [-1571.0, -4398.1, works('#b9bdbb', '#cfd2cb', { works: [piece('steel', 1.6, -1586, -4407, -1578, -4407, -1578, -4396, -1586, -4396), piece('zinc', 1.2, -1585, -4387, -1572, -4387, -1572, -4384, -1585, -4384)] })],
  [-1517.3, -4416.9, works('#b9bdbb', '#cfd2cb', { works: [cells(3, -1530, -4419, -1505, -4420.6, -1504.6, -4415.4, -1530, -4414), cells(3, -1530, -4412.6, -1504, -4414.4, -1503.6, -4410, -1529.6, -4408.6)] })],
  [-1484.2, -4404.0, works('#8f979c', '#5b646b', { works: [cells(16, -1500.4, -4418, -1472, -4420, -1468, -4391, -1498.6, -4389)] })],
  [-1583.8, -4318.5, modern('#cfcfc6', PALE, { roof: 'hipped', pitch: 0.18, sheet: PALE })],
  [-1490.0, -4315.8, works('#7d878d', '#4a525a', { works: [piece('steel', 1.3, -1493, -4332, -1490.4, -4332, -1490, -4322, -1492.6, -4322)] })],
  [-1590.0, -4238.8, modern('#dcdcd4', PALE, { works: [lantern('blueglass', 0.6, 1.6, 0.3, -1592.5, -4247, -1592, -4238, -1587, -4238, -1587.5, -4247)] })],
  [-1540.5, -4240.4, works('#c4c9c8', PALE, { works: [{ at: [-1560, -4270, -1558.6, -4212, -1520.4, -4212, -1522.6, -4270], skin: 'sheet', walls: 0.1, rise: 2.6 }, { at: [-1572.6, -4263, -1571, -4215, -1559, -4215, -1560, -4263], skin: 'sheet', walls: 0.1, rise: 1.2, ridge: 0.98 },
    { at: [-1509, -4266, -1508.4, -4217, -1520.8, -4216, -1522, -4266], skin: 'sheet', walls: 0.1, rise: 1.2, ridge: 0.98 }] })],
  [-1416.7, -4277.8, modern('#dfe0da', PALE, { works: [lantern('blueglass', 0.8, 2.6, 0.25, -1424, -4287.6, -1423.4, -4267, -1410, -4267, -1410.4, -4287.6), lantern('light', 1, 1.6, 0.4, -1423, -4300, -1410.6, -4300, -1410.6, -4289.6, -1423, -4289.6)] })],
  [-1387.2, -4318.2, hipped('#c4c9c8', PALE)], [-1367.9, -4284.2, ridged('#c4c9c8', PALE)],
  [-1573.3, -4116.9, hipped('#a9b0b1', FELT, { pasted: 1 })], [-1546.2, -3986.7, hipped('#a9b0b1', FELT, { pasted: 1 })], [-1531.8, -4000.5, works('#a9b0b1', '#566069')],
  ...all(tent([0, -1]), [[-1524.6, -4167.8], [-1558.5, -4167.5], [-1546.1, -4166.1]]), ...all(tent([1, 0]), [[-1232.3, -3618.2], [-1232.4, -3649.8], [-1231.7, -3630.9]]),
  [-1500.4, -4005.6, ridged('#a9b0b1', '#4b5661', { blind: 1, pitch: 0.12, ...gate([-1, 0], 2.6, 2.3) })],
  [-1548.7, -4108.5, tent([0.22, -0.98])], [-1394.2, -4243.9, works('#6b747b', '#454c58')], [-1126.7, -3601, works('#a9b0b1', '#7f8b94')], // not in the survey: read off the photo
  // The two halls for tennis with a low house between them
  [-1521.6, -3929.2, TENNIS], [-1510.9, -3880.8, TENNIS], [-1517.8, -3904.4, works('#c9cbc6', '#5a6670')],
  // By the course for miniature golf, and a hall by the road north of the works
  [-1734.4, -4008.2, ridged('#d9d5c8', '#57636f', { pitch: 0.12 })], [-1698.3, -4461.7, ridged('#b9b4a8', '#596068', { pitch: 0.15 })],
  [-1666.7, -4006.1, modern('#d8c9a4', '#c4835f', { roof: 'gabled', pitch: 0.42 })],
  // The golf course's own house: low, pale, bent along the first tee, solar cells on all parts but one, the restaurant with a round end
  ...[[-1272.0, -4340.5, [cells(9, -1277, -4349, -1266, -4349, -1265.4, -4332, -1275.6, -4332)]], [-1278.1, -4302.2], [-1272.2, -4323.6, [cells(5, -1274, -4330, -1269, -4330, -1267, -4320, -1272, -4318.6)]], [-1266.8, -4319.1, [cells(6, -1268.6, -4329, -1264, -4330, -1261.4, -4315, -1266, -4312.4)]],
    [-1267.5, -4291.7, [cells(4, -1281.4, -4297.2, -1266, -4300.6, -1264.8, -4294, -1279.8, -4290), cells(6, -1263.4, -4310.6, -1260.6, -4310.8, -1257, -4296, -1259.6, -4295), cells(6, -1262.6, -4285, -1254.6, -4284.6, -1252.9, -4277.4, -1259.6, -4275.2)]],
    [-1264.5, -4270.2, [cells(4, -1275.2, -4279.6, -1270.2, -4280.6, -1268.6, -4272.6, -1273.6, -4271.4)]]].map(([x, z, on]) => [x, z, edged('#b98f6a', PALE, on && { works: on })]),
  [-1247.2, -4262.4, tent([-0.85, -0.53], { roof: 'hipped', pitch: 0.25, ...gate([-0.85, -0.53], 1.2, 2.1) })],
  // The hotel: the tall square house with a low one of dark sheet round its garden, lawn on the roofs between them; and the house across the road under stonecrop
  [-1316.9, -4033.2, edged(HOTEL, '#74808a', { works: [piece('zinc', 2.2, -1328, -4045, -1310, -4050, -1302, -4032, -1320, -4027), piece('dark', 0.9, -1325, -4040, -1319, -4041.6, -1316, -4031, -1322, -4029.4)] })],
  [-1336.0, -4101.2, edged(HOTEL, '#57616a', { works: [{ at: [-1371, -4126.4, -1350.6, -4099.4, -1343.6, -4106.4, -1364.4, -4132], skin: 'zinc', walls: 0.1, rise: 1.2 }, { at: [-1326.6, -4128.6, -1323, -4106, -1301.8, -4103.4, -1303.6, -4119.4], skin: 'zinc', walls: 0.1, rise: 1.2 },
    piece('steel', 0.8, -1314, -4095, -1303.6, -4098.4, -1300.6, -4087.6, -1311, -4084.6), piece('lawn', 0.15, -1351, -4091, -1342, -4094, -1337, -4084, -1346, -4072)] })],
  [-1328.9, -4065.4, edged(HOTEL, '#4d5a34', { works: [piece('lawn', 0.2, -1344.4, -4069.4, -1318, -4077, -1312.6, -4061.6, -1339.6, -4053.8)] })],
  [-1325.1, -4052.2, edged(HOTEL, '#4b545c')], [-1306.3, -4059.4, edged(HOTEL, '#d9dad5')], [-1313.6, -4013.4, edged(HOTEL, '#b0b0a8')], [-1337.4, -4028.4, edged(HOTEL, '#6b6358')],
  [-1295.1, -4038.3, edged(HOTEL, '#6b6a48', { works: [piece('moss', 0.15, -1301, -4050.6, -1296, -4052, -1289, -4027, -1294, -4025.4)] })],
  ...all(edged('#8a7a68', '#7a6a52'), [[-1231.0, -4118.0], [-1226.7, -4119.3]]), [-1217.8, -4117.6, edged('#8a7a68', '#7d8080', { works: [piece('sedum', 0.2, -1226.8, -4131.8, -1201.2, -4118.4, -1209.2, -4103.4, -1234, -4116.6)] })],
  // The bus depot, and the works round it
  ...all(hipped('#c9cdc8', '#b5bcbc'), [[-1319.2, -3876.6], [-1400.5, -3843.4], [-1399.5, -3678.8], [-1325.3, -3673.6], [-1353.9, -3674.9], [-1406.3, -3704.9], [-1321.4, -3691.8], [-1348.6, -3633.1], [-1320.8, -3622.5]]),
  ...all(ridged('#8d8f8a', '#59646f', { blind: 1, gable: '#8d8f8a', ...gate([0, 1], 2.6, 2.3) }), [[-1279.6, -3687.8], [-1268.5, -3687.8]]),
  [-1324.8, -3774.9, ridged('#6f8496', '#61707e', { roof: 'flat', works: [{ at: [-1347, -3783, -1304.4, -3787.4, -1302, -3768, -1345.6, -3763], skin: 'zinc', walls: 0.1, rise: 1.3 }] })],
  [-1469.6, -3779.9, works('#c4c9c8', '#bdc4c4', { works: [piece('steel', 0.9, -1472, -3767, -1468.6, -3767, -1468, -3758.4, -1471.4, -3758)] })], [-1450.2, -3764.1, works('#c4c9c8', '#d5dcd6')],
  [-1473.8, -3710.6, modern('#d3d5ce', '#c3cac6', { works: [lantern('blueglass', 0.4, 1.8, 0.2, -1481, -3726.6, -1478, -3699, -1470, -3698, -1474, -3727.6), lantern('light', 0.8, 1.6, 0.4, -1473, -3728, -1466, -3730, -1462.4, -3705, -1469.4, -3703)] })],
  [-1453.5, -3621.2, works('#d3d5ce', '#d5dbd4', { works: [piece('steel', 0.9, -1456.6, -3615, -1452, -3615.6, -1451.4, -3609.6, -1456, -3609)] })],
  [-1407.9, -3512.9, modern('#c9c4b8', SLATE, { roof: 'hipped', pitch: 0.2, sheet: SLATE })], [-1399.5, -3559.4, modern('#c9c4b8', '#8797a5', { roof: 'hipped', pitch: 0.2, sheet: '#8797a5' })], [-1374.1, -3559.0, modern('#c9c4b8', '#7f929c')],
  [-1215.1, -3741.3, hipped('#cfcdc4', PALE)], [-1201.0, -3745.7, ridged('#cfcdc4', PALE)],
  [-1063.6, -3502.1, works('#b3b7b2', '#b9b7ac')],
  // The football club
  [-1124.5, -3786.0, ridged('#8d8f8a', '#5f6a74')], [-1128.5, -3733.1, ridged('#b9b4a8', '#6d7e90', { pitch: 0.12 })], [-1139.2, -3606.7, works('#8d8f8a', '#566677')],
  [-1123.9, -3688.8, modern('#b9b4a8', '#bcc2c1', { works: [cells(9, -1132, -3707, -1119.6, -3709.4, -1116.4, -3690, -1129, -3687.4)] })], [-1117.7, -3647.5, modern('#b9b4a8', '#b5bbba', { works: [cells(4, -1121, -3652, -1113, -3654, -1111, -3645, -1119, -3643), cells(5, -1118.6, -3642, -1111, -3643.2, -1108.8, -3628.2, -1120, -3626.6)] })],
  [-1116.2, -3689.7, modern('#b9b4a8', '#aeb2ac')], [-1110.0, -3648.6, edged('#b9b4a8', '#9d988b')], [-1105.1, -3646.9, edged('#b9b4a8', '#5b5140', { works: [piece('sedum', 0.15, -1110, -3657.4, -1104, -3658.6, -1100.6, -3636, -1106.6, -3634.6)] })],
]);

const IN_THE_LAWN = [[-1605.5, -3669.3]]; // garages in the city's survey, but no drive leads there: a door, no gates

/** Roofs of those that also have a gable or boxes, in the words of gables.js, by a point in the middle. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.words?.includes('@') && LOOKS[b.look]) b.gables = b.words;
  for (const b of buildings) if (b.c === 'garage' && houseAt(IN_THE_LAWN, b.r[0])) b.c = 'shed';
  return found;
}
