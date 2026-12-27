// The long hall in Högsbo and the works south of it, x -1720 to -1320, z 4260 to 5168 (T61): yards and what stands on them, where the city's data have only lawn or the ground of an industrial estate. The asphalt round them is in pipeline/asphalt_yards.py, the bays in pipeline/hogsbo_bays.py. Format as in ../far.js.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about a metre; heights are guesses. The works round (-1640, 5000) are in flatas-works.js, from z 5168 on in hogsbo-works.js.
import { container, cores } from '../stacks.js';

const ROCK = '#76746d', DRY = '#857b5e', MOWN = '#6d6c49', HAUL = '#979284';

export const COURTS = [
  // The yard beside the lane, and the bank with dry grass below it
  [ROCK, [[-1658.5, 4300], [-1655.5, 4297], [-1650, 4297], [-1646, 4300], [-1641.5, 4304.5], [-1635, 4309], [-1628, 4315], [-1621, 4322], [-1614.5, 4331.5], [-1612, 4340], [-1609.5, 4342], [-1609, 4350], [-1618, 4349.6], [-1628, 4347], [-1640.7, 4342], [-1649.3, 4335], [-1656.4, 4326.4], [-1659.8, 4320], [-1660.6, 4312]]],
  [DRY, [[-1661, 4322], [-1650.5, 4336], [-1641.5, 4343.3], [-1628.5, 4348.4], [-1609.5, 4351.4], [-1609.6, 4359.4], [-1626, 4359], [-1645, 4354.5], [-1660, 4347.5], [-1669.5, 4338], [-1667, 4328]]],
  // The fenced square of the shooting ground
  [MOWN, [[-1577, 4336.5], [-1547, 4312.3], [-1525.3, 4339.5], [-1558.5, 4365.5]]],
  // Two yards for goods
  [ROCK, [[-1371.6, 4843.4], [-1343.3, 4836.2], [-1313.5, 4838.5], [-1313.5, 4865], [-1320, 4868.3], [-1321.7, 4913], [-1324, 4942.2], [-1336, 4942.2], [-1341.6, 4910], [-1342.4, 4870], [-1365, 4870]]],
  // The building ground goes on north of z 5168, up to the wood, with its roads for lorries
  [ROCK, [[-1580, 5156], [-1500, 5132.5], [-1471, 5122.5], [-1466, 5113.5], [-1446, 5110.5], [-1443, 5168], [-1564, 5168]]],
  [ROCK, [[-1436, 5112], [-1400, 5110], [-1345, 5114], [-1343, 5168], [-1433, 5168]]],
  [ROCK, [[-1445, 5102.5], [-1440, 5094], [-1400, 5092], [-1398, 5088], [-1345, 5073], [-1345, 5106], [-1400, 5102]]],
  [HAUL, [[-1466, 5113.5], [-1445, 5102.5], [-1400, 5102], [-1345, 5106], [-1345, 5114], [-1400, 5110], [-1436, 5112], [-1433, 5168], [-1443, 5168], [-1446, 5110.5]]],
];

const BLUE = '#2f6fb5', WHITE = '#dcdedd', RUST = '#8a4a34', GREEN = '#4f9a3c', DARK = '#3d4244', STEEL = '#9fb0b5', NET = '#4d7f8c', CONCRETE = '#b5b1a8';
/** `n` things alike, one behind the other from one place to another, as GOODS: what, how long and wide, and which way they lie. */
const row = (kind, x0, z0, x1, z1, n, [long, wide], turn, colour) => Array.from({ length: n }, (_, i) => [kind, x0 + ((x1 - x0) * i) / (n - 1), z0 + ((z1 - z0) * i) / (n - 1), turn + 2 * ((i % 3) - 1), colour, long, wide]);
export const TIMBER = [
  [-1650.6, 4299.4, 5.4, 1.4, 1.1, -38], [-1648.4, 4301, 5.4, 1.4, 0.8, -36], [-1646, 4303, 4.6, 1.2, 1.2, -44], // boards in the corner of the yard
  [-1494, 4596.5, 7, 1.6, 1.3, 12], [-1488, 4594.6, 7, 1.6, 1, 14], // behind the great hall
];
export const GOODS = [
  // In the yard: long white packs, bundles of steel, crates
  ...row('timber', -1656, 4300, -1653.2, 4305.4, 3, [3, 1], 40, WHITE), ...row('timber', -1657.6, 4304, -1657.4, 4308, 2, [3.4, 0.9], 75, WHITE), ...row('timber', -1649.2, 4306, -1647.7, 4308.2, 2, [4.4, 1.1], 28, WHITE), ...row('timber', -1638.6, 4309.3, -1636, 4311.5, 3, [3.6, 1.1], 33, WHITE),
  ...row('timber', -1635, 4318, -1632, 4315.5, 3, [5.2, 1.1], -52, STEEL), ...row('timber', -1630.7, 4324.8, -1626.5, 4320.5, 4, [4.8, 1.1], -52, STEEL), ...row('timber', -1624.6, 4327.5, -1622, 4325, 3, [4.6, 1], -45, STEEL), ...row('timber', -1618.6, 4331.6, -1616.5, 4330.4, 2, [4, 1.1], -35, STEEL),
  ...row('timber', -1637.4, 4336.5, -1634.4, 4338.6, 2, [8, 1.6], 78, '#3f5f55'), ['timber', -1630.2, 4342, 85, DARK, 7, 1.8], ['skip', -1624, 4345.2, -4, '#8d938c', 7.5, 2.3], ['skip', -1610.8, 4344.6, 60, '#c2572f', 3.2, 1.7],
  // The yard for goods by the wood: skips, and rows of pallets and crates down the lane
  ...row('skip', -1371.6, 4848, -1367.4, 4866, 5, [5, 2.2], 20, GREEN), ...row('skip', -1360.5, 4862.5, -1347.5, 4867, 5, [4.6, 2], 72, RUST),
  ...row('skip', -1327.6, 4874, -1329.5, 4936, 8, [4.4, 1.9], 6, '#7d6e5c'), ...row('pallets', -1326, 4878.5, -1327.5, 4931.5, 7, [1.3, 0.9], 6, '#b39a6d'), ...row('pallets', -1328.6, 4878.8, -1330.1, 4931.8, 7, [1.3, 0.9], 6, '#a5a49c'),
  // The yard west of the small house: skips along it
  ...row('skip', -1559.5, 4851, -1556.5, 4871, 6, [5.5, 2.3], 12, RUST),
];
/** `n` blocks alike in a row. */
const blocks = (x0, z0, x1, z1, n, size, turn, colour) => row('', x0, z0, x1, z1, n, [], 0, '').map(([, x, z]) => [x, z, ...size, turn, colour]);
export const BLOCKS = [
  container(-1614.3, 4346.1, -5, BLUE), container(-1614.3, 4348.9, -5, BLUE),
  // The shooting ground: slabs across the shots along the hall, screens at two sides of the square, the wall behind the targets, a shed
  ...blocks(-1604.2, 4307, -1582.4, 4335.4, 13, [3.6, 0.3, 2.6], 37, CONCRETE), [-1562, 4323.6, 38.5, 0.25, 2.2, 39, NET], [-1541.2, 4353, 42.5, 0.25, 2.2, 38, NET], [-1531.7, 4323.2, 32.5, 1.6, 2.6, -53.7, DARK],
  [-1532.6, 4361.4, 14, 3.4, 2.8, -61, '#c9c7c0'],
  // Behind the great hall, and by the wood
  container(-1503.5, 4569, 82, RUST), container(-1501.4, 4578.5, 82, '#b9a88a'), container(-1490.5, 4614.5, 12, RUST),
  ...blocks(-1321, 4841.5, -1319.8, 4850.5, 4, [6.1, 2.5, 2.6], 0, DARK), ...blocks(-1321.5, 4854, -1321, 4860, 3, [12, 2.4, 2.6], -3, '#cfd3d1'), container(-1346, 4936.5, 75, DARK),
  ...cores(GOODS),
];

export const HEAPS = [
  [-1587, 4862, 6, 3.5, 2, 20, '#8b7a66'], [-1573, 4880.5, 7, 4, 2.4, -20, '#9a958c'], [-1556, 4888, 6, 3, 1.8, 10, '#a19c93'],
  ...[[-1441.5, 5092], [-1433.5, 5094], [-1426, 5095], [-1418, 5096.5], [-1410, 5097]].map(([x, z], i) => [x, z, 4.4, 2.6, 1.8 + 0.25 * (i % 3), 10, '#6f7072']), // crushed rock, tipped along the wood
];
export const LORRIES = [[-1652, 4329.6, -1644, 4337.4, '#e4e6e5', '#2457b0']];
export const FELLED = [[-1361.5, 5145.5]];
export const HEDGES = [[[-1598.8, 4388.6], [-1586, 4391.6]]];
