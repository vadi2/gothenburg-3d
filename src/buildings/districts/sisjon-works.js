// The houses at Sisjön that do not get their look by lot in hogsbo-works.js, x -1960 to -1000, z 5900 to 6750 (T61): the shopping centre, the great hall with its north-lights,
// offices, the pavilions in the wood. Roofs, north-lights and solar cells are read off the aerial photo of 2025; walls are a guess where no edge of them shows there.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';

const WHITE = '#e0e1dd', PALE = '#c9cdca', GREY = '#a4acb0', DARK = '#5f6a72', TEAL = '#7d9aa6', BRICK = '#8f5a47', YELLOW = '#c3a274';
const sheet = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', ...more }), hall = (wall, more) => sheet(wall, { hall: 1, ...more });
const office = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: wall === BRICK ? 1 : 0, plain: 1, roof: 'flat', stack: 0, grounded: 1, ...more });
const HIPPED = office('#dad6cc', { roof: 'hipped', pitch: 0.24, sheet: '#a58d84' }), CABIN = { style: WOOD, walls: ['#8e9a94'], roof: 'gabled', pitch: 0.2, sheet: '#7f9ea6', plain: 1, grounded: 1 };

/** x and z of the middle, the look. */
export const SISJON = [
  // The hall of 300 m: nine north-lights in its northern half; the warehouse with high racks at its southern end
  [-1483.2, 6134.3, sheet(GREY, { noPlant: 1, works: [{ at: [-1552, 6087, -1485.6, 6078.6, -1471.4, 6182, -1538, 6190], skin: ['pale', 'dark'], walls: 0.5, rise: 2.6, ridge: 0.25, rows: 9, fill: 0.85 }] })],
  [-1519.9, 6249.9, hall(GREY)], [-1542.1, 6283.9, hall(TEAL)], [-1559.7, 6286.2, hall(TEAL)], [-1503.6, 6299.2, hall(TEAL)], [-1474.6, 6014.3, sheet(GREY)],
  // The shopping centre: the car park on its roof, the block west of it, the great hall, and the hall in the south under solar cells
  [-1146.2, 6228.9, sheet(PALE, { noPlant: 1 })], [-1180, 6242.2, sheet(PALE, { noPlant: 1 })], [-1024.8, 6227.8, hall(GREY)],
  [-1028.9, 6311.1, sheet(PALE, { noPlant: 1, solar: { at: [[-1086, 6304.5, -1031, 6304.5, 7], [-1086, 6313.3, -1031, 6313.3, 7.5], [-1086, 6325, -1031, 6325, 8], [-1070.6, 6334, -1031, 6334, 6]] } })],
  // The white hall and its office on the corner; the new halls and offices with solar cells
  [-1239.7, 6458.9, { style: MODERN, walls: [WHITE], brick: 0, roof: 'flat', cap: WHITE, grounded: 1 }],
  [-1084.2, 6707.4, sheet(DARK, { solar: { at: [[-1107, 6712.8, -1064.5, 6712.8, 7.5]] } })],
  [-1194.8, 5942.9, sheet(GREY, { solar: { at: [[-1202, 5930.5, -1192, 5961, 7], [-1194, 5932, -1184, 5958, 7]] } })],
  [-1890.3, 6118.6, sheet(GREY, { solar: { at: [[-1892.5, 6113.8, -1882.7, 6113.8, 5], [-1897, 6132.5, -1884.5, 6132.5, 7]] } })],
  [-1699.8, 6695.2, office(WHITE, { solar: { at: [[-1746, 6686, -1653, 6686, 9], [-1712, 6702.5, -1664, 6702.5, 8]] } })],
  // Offices of red brick under dark felt along the wood
  [-1803.5, 6478.8, office(BRICK)], [-1939.7, 6624.6, office(BRICK)],
  [-1785, 6395, office(BRICK, { solar: { at: [[-1810, 6392, -1773, 6393.5, 8], [-1811.5, 6404, -1775, 6405.5, 8]] } })],
  [-1769.3, 6451.1, office(BRICK, { solar: { at: [[-1767, 6423.6, -1767, 6442.4, 15]] } })],
  // The office of four pavilions under hipped roofs
  [-1546.5, 6479.7, HIPPED], [-1527.6, 6470.1, HIPPED], [-1490.8, 6472.1, HIPPED], [-1472.1, 6462.4, HIPPED],
  // The shop in the west and the round tower of glass on its corner
  [-1929, 6680.9, hall(WHITE, { cap: WHITE })], [-1957, 6703.8, { style: MODERN, walls: ['#9fb0b8'], brick: 0, roof: 'flat', cap: WHITE, grounded: 1 }], [-1788.5, 6573, sheet(PALE)],
  // The parish house with its orange roof
  [-1826.2, 6558.9, { style: LAMELLA, walls: [YELLOW], brick: 1, plain: 1, roof: 'hipped', pitch: 0.3, stack: 0, grounded: 1 }],
  // Pavilions of wood in the clearing
  ...[[-1284.6, 6618.6], [-1282, 6601.4], [-1226.5, 6615.9], [-1228.7, 6633.9], [-1206.8, 6641.1]].map(([x, z]) => [x, z, CABIN]),
];
