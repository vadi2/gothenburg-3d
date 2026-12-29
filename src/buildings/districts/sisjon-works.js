// The houses at Sisjön that do not get their look by lot in hogsbo-works.js, x -1960 to -1000, z 5900 to 6750 (T61): the shopping centre, the great hall with its north-lights,
// offices, the pavilions in the wood. Roofs, north-lights and solar cells are read off the aerial photo of 2025; walls are a guess where no edge of them shows there.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { onRoof } from './hogsbo-roofs.js';

const WHITE = '#e0e1dd', PALE = '#c9cdca', GREY = '#a4acb0', DARK = '#5f6a72', TEAL = '#7d9aa6', BRICK = '#8f5a47', YELLOW = '#c3a274';
const sheet = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', ...more }), hall = (wall, more) => sheet(wall, { hall: 1, ...more });
const office = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: wall === BRICK ? 1 : 0, plain: 1, roof: 'flat', stack: 0, grounded: 1, ...more });
const HIPPED = office('#dad6cc', { roof: 'hipped', pitch: 0.24, sheet: '#a58d84' }), CABIN = { style: WOOD, walls: ['#8e9a94'], roof: 'gabled', pitch: 0.2, sheet: '#7f9ea6', plain: 1, grounded: 1 };

/** On the western half of the white hall: a dark floor set back from the walls, and what stands on its roof, the ducts, the machines in their pit and the ridge of glass. Its height is a guess; `works` start at the roof of the hall, 3.5 m lower. */
const UPPER = { ring: [-1270.9, -6422.2, -1228.1, -6445.6, -1240.9, -6470.7, -1283.6, -6447.0], h: 11.6, wall: '#50565a', cap: '#d9dcda', deck: '#5a6064', noPlant: 1 }, loft = onRoof(0);
const LOFT = [
  ...loft.duct([-1263.3, 6431.8, -1265.9, 6438.7, -1265.2, 6440.3, -1267.4, 6445.3], 1, 4.9, 'pale'),
  ...loft.duct([-1265.2, 6438.4, -1256.7, 6442.9, -1249.7, 6445.6, -1254.1, 6455.6], 1, 4.9, 'pale'),
  ...loft.duct([-1254.8, 6442.6, -1253.0, 6439.2, -1247.2, 6442.0, -1250.0, 6449.2, -1246.1, 6451.4], 1, 4.7, 'pale'),
  ...loft.duct([-1247.8, 6438.7, -1244.8, 6441.1, -1246.7, 6445.9], 1.4, 5.1, 'white'),
  ...loft.duct([-1271.4, 6434.2, -1266.7, 6436.7], 0.9, 4.7, 'pale'),
  ...loft.duct([-1258.6, 6452.9, -1254.1, 6454.9, -1252.2, 6450.9], 0.9, 4.7, 'pale'),
  ...loft.duct([-1261.7, 6430.3, -1257.8, 6432.0], 4, 5.4, 'sheet'),
  ...loft.duct([-1265.9, 6448.7, -1259.4, 6451.8], 7, 4.4, 'tarred'),
  ...loft.duct([-1256.1, 6448.7, -1253.3, 6449.8], 2, 5.2, 'steel'),
  { at: [-1276.1, 6444.8, -1271.1, 6436.7, -1267.2, 6438.7, -1271.7, 6448.1], skin: 'green', walls: 4.3, rise: 1 },
];

/** x and z of the middle, the look. */
export const SISJON = [
  // The hall of 300 m: nine north-lights in its northern half; the warehouse with high racks at its southern end
  [-1483.2, 6134.3, sheet(GREY, { noPlant: 1, works: [{ at: [-1552, 6087, -1485.6, 6078.6, -1471.4, 6182, -1538, 6190], skin: ['pale', 'dark'], walls: 0.5, rise: 2.6, ridge: 0.25, rows: 9, fill: 0.85 }] })],
  [-1519.9, 6249.9, hall(GREY)], [-1542.1, 6283.9, hall(TEAL)], [-1559.7, 6286.2, hall(TEAL)], [-1503.6, 6299.2, hall(TEAL)], [-1474.6, 6014.3, sheet(GREY)],
  // The shopping centre: the car park on its roof, the block west of it, the great hall, and the hall in the south under solar cells
  [-1146.2, 6228.9, sheet(PALE, { noPlant: 1 })], [-1180, 6242.2, sheet(PALE, { noPlant: 1 })], [-1024.8, 6227.8, hall(GREY)],
  [-1028.9, 6311.1, sheet(PALE, { noPlant: 1, solar: { at: [[-1086, 6304.5, -1031, 6304.5, 7], [-1086, 6313.3, -1031, 6313.3, 7.5], [-1086, 6325, -1031, 6325, 8], [-1070.6, 6334, -1031, 6334, 6]] } })],
  // The white hall and its office on the corner; the new halls and offices with solar cells
  [-1239.7, 6458.9, { style: MODERN, walls: [WHITE], brick: 0, roof: 'flat', cap: WHITE, grounded: 1, noPlant: 1, tower: [UPPER], works: LOFT }],
  [-1084.2, 6707.4, sheet(DARK, { solar: { at: [[-1107, 6712.8, -1064.5, 6712.8, 7.5]] } })],
  [-1194.8, 5942.9, sheet(GREY, { solar: { at: [[-1202, 5930.5, -1192, 5961, 7], [-1194.6, 5933, -1185.6, 5957, 5.4]] } })],
  [-1890.3, 6118.6, sheet(GREY, { solar: { at: [[-1892.5, 6113.8, -1882.7, 6113.8, 5], [-1897, 6132.5, -1884.5, 6132.5, 7]] } })],
  [-1699.8, 6695.2, office(WHITE, { solar: { at: [[-1746, 6687.5, -1653, 6686, 9], [-1712, 6702.5, -1664, 6704, 8]] } })],
  // Round a deep court: pipes along its edge, plant in the north
  [-1895, 6233.7, sheet(GREY, { noPlant: 1, works: [...loft.duct([-1899.6, 6223.6, -1901, 6243.9, -1890.4, 6244.1, -1889.3, 6223.4, -1899.6, 6223.6], 0.7, 1.4), ...loft.duct([-1898, 6219.5, -1892, 6219.2], 2.4, 2.4, 'sheet')] })],
  // Offices of red brick under dark felt along the wood
  [-1803.5, 6478.8, office(BRICK)], [-1939.7, 6624.6, office(BRICK)],
  [-1769.3, 6451.1, office(BRICK, { solar: { at: [[-1811, 6396.8, -1775, 6400, 6], [-1811.5, 6404.6, -1776, 6406.6, 7], [-1767, 6423.6, -1767, 6442.4, 15]] } })],
  // The office of four pavilions under hipped roofs
  [-1546.5, 6479.7, HIPPED], [-1527.6, 6470.1, HIPPED], [-1490.8, 6472.1, HIPPED], [-1472.1, 6462.4, HIPPED],
  // The shop in the west and the round tower of glass on its corner
  [-1929, 6680.9, hall(WHITE, { cap: WHITE })], [-1957, 6703.8, { style: MODERN, walls: ['#9fb0b8'], brick: 0, roof: 'flat', cap: WHITE, grounded: 1 }], [-1788.5, 6573, sheet(PALE)],
  // The parish house with its orange roof
  [-1826.2, 6558.9, { style: LAMELLA, walls: [YELLOW], brick: 1, plain: 1, roof: 'hipped', pitch: 0.3, stack: 0, grounded: 1 }],
  // Pavilions of wood in the clearing
  ...[[-1284.6, 6618.6], [-1282, 6601.4], [-1226.5, 6615.9], [-1228.7, 6633.9], [-1206.8, 6641.1]].map(([x, z]) => [x, z, CABIN]),
];
