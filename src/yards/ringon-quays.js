// Four more places on Ringön after the city's aerial photo of 2025 (CC0), to about half a metre (T36): the car park by the harbour basin, the south of the stone yard, the yard of a firm that hires out machines, and the yard by the slip of the ship repairers.
// How high things are and what lies on a pallet is a guess. The boats on land there: pipeline/boat_yards.py. Drawn by features/ringon-yards.js (walls, heaps, machines), terrain-yards.js (goods) and ringon-quay-cars.js. docs/reference/ringon-works.md
import { pointInRing } from '../core/geo.js';

const luck = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const near = (x, z) => [x + 0.16 * (luck(x, z) - 0.5), z + 0.16 * (luck(z, x) - 0.5)].map((v) => Math.round(v * 10) / 10);
const row = ([ax, az], [bx, bz], n) => Array.from({ length: n }, (_, i) => near(ax + ((bx - ax) * i) / (n - 1), az + ((bz - az) * i) / (n - 1)));
const EN = 2.094, SE = 0.52; // long side to the east-north-east, and square to that
/** Places in rows that fill the outline: `along` m apart to the east-north-east, `across` m square to that; one in fourteen is empty. */
function fill(ring, along, across) {
  const flat = ring.flat(), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, mz = (Math.min(...zs) + Math.max(...zs)) / 2, out = [], n = 40;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const x = mx + i * along * Math.sin(EN) + j * across * Math.sin(SE), z = mz + i * along * Math.cos(EN) + j * across * Math.cos(SE);
    if (pointInRing(x, z, flat) && luck(x + z, i) > 0.07) out.push(near(x, z));
  }
  return out;
}

/** Laid out here: features/terrain-yards.js invents nothing in them, traffic/parked.js no cars. */
export const WORKS = [
  [[344, -1384], [352, -1392], [366, -1402], [381, -1403], [391, -1386], [381, -1376], [389, -1363], [384, -1347], [374, -1343], [366, -1350], [356, -1366]],
  [[146, -1252], [168, -1245], [186, -1250], [199, -1255], [209, -1262], [221, -1246], [240, -1214], [243, -1204], [236, -1182], [218, -1165], [207, -1157], [172, -1157], [160, -1163], [150, -1176], [140, -1188], [128, -1206], [126, -1230], [134, -1250]],
  [[-15, -1362], [-4, -1396], [16, -1409], [40, -1412], [57, -1410], [82, -1379], [84, -1365], [42, -1323], [31, -1318], [13, -1320]],
  [[482, -1371], [522, -1395], [533, -1398], [545, -1376], [538, -1369], [530, -1366], [532, -1361], [499, -1344], [486, -1350]],
].map((r) => r.flat());

/** For features/pitches.js: stone dust in the north-west of the stone yard. The rest is gravel and asphalt as grey as the ground that is there. */
export const QUAY_GROUND = [['stone', [[146, -1252], [168, -1245], [186, -1250], [199, -1255], [209, -1262], [221, -1246], [231, -1228], [222, -1222], [211, -1216], [202, -1206], [191, -1195], [180, -1190], [170, -1184], [158, -1180], [150, -1176], [140, -1188], [128, -1206], [126, -1230], [134, -1250]]]];

const STONES = [
  [[197.8, -1258], [206.6, -1260.6], [211, -1249.5], [209.5, -1245.5], [205.5, -1248], [201.5, -1254]],
  [[212.5, -1248], [216, -1250], [219.5, -1245], [219, -1241], [213, -1240.5], [212.5, -1244]],
  [[218, -1229.5], [221, -1227], [226, -1232.5], [234.5, -1221], [233.5, -1219.5], [220.5, -1221.8]],
  [[186, -1207.5], [195, -1214.5], [203, -1218], [208, -1225.5], [211.5, -1223.5], [211, -1218.5], [203.5, -1212.5], [203.5, -1210.5], [192, -1200.5]],
  [[142, -1234.5], [146, -1236], [151, -1229], [157, -1219], [160, -1218.5], [157, -1215.4], [149.6, -1224]],
  [[163, -1210], [166.5, -1211.5], [172, -1204], [169, -1201], [164.5, -1205]],
];
const PALE = [[[214, -1240], [223, -1239], [224.3, -1234.6], [219.8, -1230.6], [217, -1231], [214.5, -1234.5]], [[190.5, -1247.5], [195.5, -1247.5], [197, -1242.5], [191.5, -1241.3]]];
const TALL = [[[172, -1225.5], [181.5, -1231.8], 9], [[173.5, -1223], [183, -1229.4], 9], [[174.8, -1220.8], [185.4, -1227.8], 10], [[177.5, -1220], [187, -1226.2], 9], [[186.5, -1233.4], [199.5, -1240], 11], [[188.5, -1231.6], [201.3, -1238.4], 11], [[191.5, -1229.4], [201.8, -1235.6], 9]];
/** The blue machines under tarpaulins that stand about in the yard for hire, and on which side their pale end is. */
const BLUE = [[48, -1396.4, 1], [61.7, -1375.6, 1], [66.1, -1372.8, 1], [54.4, -1368.9, -1], [59.2, -1361.7, 1], [62.5, -1358.8, 1], [74.4, -1363, 1]];

/** As GOODS in brunnsbo-works.js. */
export const GOODS = [
  // The stone yard
  ...STONES.map((ring) => ['stones', EN, null, 1, null, ...fill(ring, 1.45, 1.15)]),
  ...PALE.map((ring) => ['stones', EN, ['white', 'pale'], 1, null, ...fill(ring, 1.4, 1.1)]),
  ...TALL.map((line) => ['stones', EN, null, 3, null, ...row(...line)]),
  ['stones', EN, ['yellow', 'orange'], 1, null, ...fill([[131, -1229], [136, -1237], [139, -1236], [136, -1232], [132.5, -1228.6]], 1.4, 1.2)],
  ['stones', EN, ['slate', 'grey'], 1, null, ...fill([[173.5, -1167], [175, -1172], [186, -1179.5], [189, -1177], [192.5, -1170], [184, -1162.5], [177.5, -1158.5]], 1.7, 1.5)],
  ['pallets', EN, null, 1, null, ...fill([[174.5, -1195], [178.5, -1197.4], [182.5, -1192.5], [179, -1189.5]], 1.6, 1.3), ...fill([[205, -1172.4], [212.6, -1163.8], [207, -1160], [201.8, -1168.6]], 1.9, 1.7)],
  ['skip', 0.67, ['blue'], 1, [1.3, 1.6, 2], [142.4, -1184.4], [145.6, -1186.7], [148.9, -1189.4]],
  ['container', 0.67, ['white'], 1, [0.95, 0.9, 1.35], [154.6, -1194.3]], ['container', 0.67, ['pale'], 1, [1, 0.9, 0.7], [160, -1198.2]],
  ['container', 0.57, ['sky', 'white', 'pale', 'teal', 'white'], 1, [0.98, 1, 0.95], [156.1, -1169.6], [158.5, -1171.2], [160.9, -1172.8], [163.3, -1174.4], [165.7, -1176]],
  ['container', EN, ['pale'], 1, [0.9, 0.8, 0.42], [191.8, -1177.5]], ['container', EN, ['orange'], 1, [0.8, 0.9, 0.58], [236.2, -1214.6]], ['skip', SE, ['rust'], 1, [1, 1, 0.9], [189, -1241.6]],
  ['timber', 0.6, ['yellow'], 1, [0.8, 1, 1.4], [213, -1177.4]],
  // The yard for hire: open containers full of scrap, yellow and pale boxes, the blue machines
  ['skip', 3.02, ['rust', 'slate', 'rust', 'orange'], 1, [1.3, 1.1, 1.6], [16.3, -1378.3], [20, -1373.6], [27.7, -1361.8], [33, -1357.5]],
  ['container', EN, ['yellow'], 1, [0.9, 0.75, 0.8], [3.6, -1363.4]], ['container', EN, ['yellow'], 1, [0.8, 0.6, 0.5], [9.1, -1359.3]],
  ['container', EN, ['pale'], 1, [0.95, 0.9, 0.85], [3.9, -1393.3], [5.8, -1389.8]], ['container', EN, ['white'], 1, [1, 0.8, 0.45], [31.1, -1331.6], [62, -1346.7]],
  ['container', EN, ['white', 'slate'], 1, [0.7, 0.5, 0.36], [52.2, -1355.3], [52.8, -1347.5], [56.2, -1354], [56, -1347.4]], ['container', EN, ['yellow'], 1, [0.6, 0.7, 0.4], [59.4, -1353]],
  ['container', EN, ['blue', 'sky'], 1, [0.8, 0.68, 0.5], ...BLUE.map(([x, z]) => [x, z])],
  ['container', EN, ['fresh'], 1, [0.8, 0.5, 0.14], ...BLUE.map(([x, z, side]) => [x + side * 1.75, z - side * 1.01])],
  // By the slip: a stack under pale tarpaulin, a blue crate, trestles for hulls, long steel, planks, pale sacks beside the red shed
  ['container', SE, ['pale'], 1, [1.05, 0.7, 0.8], [530.4, -1392.9], [533, -1388.3]], ['container', SE, ['sky'], 1, [0.75, 0.7, 0.4], [534.6, -1392.7]],
  ['timber', EN, ['slate', 'rust'], 1, [0.7, 0.6, 1], [527.4, -1386.9], [528.4, -1383.8], [529.3, -1381.2], [530.8, -1378.7]],
  ['timber', SE, ['slate', 'grey'], 1, [1.2, 0.9, 1.15], [526.4, -1374.3], [529, -1369.6]], ['timber', SE, ['rust'], 1, [0.6, 0.7, 1.2], [524.9, -1374.4]],
  ['container', EN, ['blue'], 1, [0.7, 0.6, 0.85], [515.6, -1380.6]], ['timber', EN, ['slate'], 1, [1.4, 1, 1.2], [516, -1377.2]], ['timber', EN, ['yellow'], 1, [0.7, 0.7, 0.8], [522.6, -1381.9]],
  ['timber', EN, ['rust'], 1, [2.4, 0.3, 0.9], [517, -1384.8]], ['stones', SE, ['white', 'pale'], 1, null, ...row([486.4, -1359.8], [490.2, -1353.8], 5)],
];

/** As in ringon-yards.js: low walls of the pens, the heaps of chippings in them. */
export const WALLS = [
  [[140.5, -1232.5], [157.5, -1213]], [[140.5, -1232.5], [135, -1228.6]], [[144, -1228.5], [139.5, -1225.7]], [[147, -1225], [142.5, -1222.2]], [[150, -1221.6], [145.5, -1218.8]], [[153, -1218.2], [148.5, -1215.4]], [[156, -1214.7], [149, -1210.4]],
  [[191, -1197.2], [210.5, -1214.5]],
  [[205, -1174.6], [215, -1163.6], [207, -1158], [199.7, -1170]],
  [[172.6, -1181.6], [184.6, -1191]],
];
export const HEAPS = [[140, -1228.3, 2.4, 1.5, 1.2, 32, 'grit'], [143.4, -1224.8, 2.4, 1.5, 1.4, 32, 'grit'], [146.4, -1221.4, 2.4, 1.5, 1, 32, 'grit'], [149.4, -1218, 2.4, 1.5, 1.3, 32, 'grit'], [152, -1214.6, 2.6, 1.6, 1.1, 32, 'grit']];

/** Machines: what, x, z, degrees from east counter-clockwise that it looks to, size, colour. */
const RED = '#a83a35', PLUM = '#7a4456', SKY = '#2f7fc0', YELLOW = '#d3a11c', GREEN = '#6fae7c', ORANGE = '#d0762c';
export const MACHINES = [
  ['excavator', 182.4, -1209.6, 120, 0.42, RED],
  ['tractor', 1.6, -1366.4, 30, 0.6, YELLOW], ['tractor', 18.2, -1354, 60, 0.7, SKY], ['tractor', 13.6, -1348.8, 30, 0.6, PLUM], ['excavator', 16.2, -1345.9, 35, 0.4, SKY], ['tractor', 19, -1343.2, 30, 0.75, RED],
  ['tractor', 25, -1342, 110, 0.6, PLUM], ['tractor', 30.2, -1338.8, 30, 0.75, YELLOW], ['tractor', 27.4, -1336.8, 30, 0.6, '#8a8450'], ['tractor', 36.2, -1331.6, 30, 0.75, YELLOW], ['tractor', 37.6, -1328.8, 30, 0.7, YELLOW],
  ['excavator', 66.6, -1355.4, 176, 0.62, ORANGE], ['tractor', 64.6, -1351, 30, 0.7, GREEN], ['tractor', 64.4, -1340.6, 60, 0.7, SKY],
];
/** Small machines on two wheels, in two long rows: x, z. Every seventh is red. */
export const SMALL = [...row([34, -1400], [46.6, -1384], 13), ...row([39, -1402], [54.4, -1379.6], 19), ...row([38, -1398.5], [46.8, -1387], 9), ...row([54.6, -1375.4], [60.6, -1369.6], 5), ...row([65, -1367], [68.4, -1361.6], 4), ...row([69.4, -1360.4], [71.4, -1356], 3)];

/** Cars and vans, by the way they stand: [direction, places]. */
const E = [0.866, -0.5], S = [0.5, 0.866];
export const CARS = [
  [E, [[351.2, -1385.7], [355, -1388.2], [356.5, -1386.4], [359.2, -1390.4], [360.4, -1388.7], [359, -1385.2], [363.2, -1392.7], [364.4, -1390.7], [354.5, -1379.2], [356.7, -1376.4], [358.2, -1374], [360.5, -1379.2], [361.8, -1377], [363.4, -1375],
    [364.3, -1372.8], [366, -1370.6], [367.2, -1368.3], [369.5, -1363.9], [362.6, -1365.2], [365.2, -1360.6], [366.5, -1358.4], [373.2, -1358.2], [374.5, -1355.7], [369.5, -1354.7], [370.7, -1351.9], [372.2, -1349.5], [377.2, -1351.7], [380.4, -1396.2], [372.7, -1394.9], [372.9, -1392.5]]],
  [S, [[364.5, -1382], [349.5, -1377.7], [351.9, -1373], [372.5, -1385.7], [376.2, -1375.7], [379.2, -1375.5], [381, -1367.2], [384, -1369], [362.5, -1397.6]]],
  [E, [[8.4, -1329.5], [13, -1324.8], [501.6, -1366.2], [504.6, -1360.9]]],
  [S, [[526.6, -1392.4]]],
];
export const VANS = [[E, [[352.4, -1383.3], [368, -1365.9], [371.5, -1361.7], [360.4, -1367.4], [362.7, -1362.3], [377.2, -1398.2], [380.4, -1393.5], [9.8, -1355.2], [23.4, -1333], [34.6, -1334.4], [57.5, -1340.5], [56.7, -1385], [13.3, -1395.3]]], [E, [[503.6, -1363.6]]], [S, [[-8.2, -1392.6]]]];
/** Rear and front, colour: as LORRIES in features/standing-lorries.js. */
export const LORRIES = [[21.6, -1362.4, 25, -1371.6, '#d5d8d6'], [49.6, -1338.6, 44.4, -1347.6, '#5f666b']];
