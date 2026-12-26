// What stands in the yards on Järnmalmsgatan on Ringön, after the city's aerial photo of 2025: the stone yard behind its fence, the store of containers, the building firms' depot.
// The rows stand to about a metre and in their colours; how many containers lie on each other was guessed from their shadows, and what lies in a stack is assumed.
// features/terrain-yards.js draws the goods with its own models. The fences: pipeline/plot_edges.py; the rest of the island: goods-rows.js. See docs/reference/ringon-park.md.

/** Yards laid out here: features/terrain-yards.js invents nothing in them. [x, z] in m, laid flat for pointInRing. The third, the lot west of the basin, is empty. */
export const WORKS = [
  [[164, -1404], [186, -1419], [210, -1433], [262, -1465], [275, -1449], [170, -1386]],
  [[330, -1491], [345, -1516], [362, -1524], [375, -1515], [374, -1507], [338, -1487]],
  [[392, -1490], [468, -1541], [492, -1514], [412, -1464]],
  [[666, -1570], [692, -1588], [709, -1598], [736, -1592], [752, -1535], [738, -1503], [700, -1508]],
  [[607, -1666], [612, -1677], [660, -1712], [700, -1766], [735, -1763], [750, -1745], [706, -1700], [690, -1683], [655, -1662], [627, -1639]],
  [[650, -1649], [690, -1664], [705, -1625], [680, -1610], [645, -1639]],
  [[724, -1686], [752, -1708], [758, -1704], [732, -1680]],
].map((r) => r.flat());

/** From a to b in steps of about `gap` metres. */
const row = ([ax, az], [bx, bz], gap) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / gap)); return Array.from({ length: n + 1 }, (_, i) => [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n].map((v) => Math.round(v * 10) / 10)); };
const STREET = 2.09, ACROSS = 0.52, LONG = [1, 1, 1.95]; // along Järnmalmsgatan, square to it; a container of 40 feet

/** As GOODS in brunnsbo-works.js. */
export const GOODS = [
  // The stone yard: pallets of stone in three rows behind the fence, more by the wall, a blue container
  ['stones', STREET, null, 1, null, ...row([192, -1402.6], [240, -1429.3], 1.6)],
  ['stones', STREET, null, 1, null, ...row([193.5, -1406.4], [240, -1432.4], 1.7)],
  ['stones', ACROSS, null, 1, null, ...row([194.5, -1409.3], [221, -1424], 1.9)],
  ['stones', STREET, null, 1, null, ...row([215, -1433.2], [230, -1440.8], 1.5)],
  ['pallets', STREET, null, 1, null, ...row([217, -1431.8], [227.5, -1437.2], 1.4)],
  ['container', STREET, ['blue'], 1, [1, 1, 1.6], [188.2, -1415.6]],
  ['heap', 0, null, 1, null, [180, -1399.5], [184.8, -1402.4]],
  // The store of containers: four blocks with lanes between them
  ['container', STREET, ['yellow', 'yellow', 'rust', 'orange', 'yellow', 'yellow'], 2, LONG, ...row([677.8, -1569.6], [689.7, -1549], 2.6)],
  ['container', STREET, ['red', 'blue', 'sky', 'blue', 'white', 'teal'], 2, LONG, ...row([691.2, -1546.5], [700, -1532.2], 2.6)],
  ['container', ACROSS, ['blue', 'yellow', 'yellow', 'yellow'], 2, LONG, ...row([689.6, -1570.8], [698.3, -1575.8], 2.6)],
  ['container', STREET, ['blue', 'white', 'rust', 'sky', 'blue', 'yellow', 'yellow', 'red', 'orange'], 2, LONG, ...row([697.7, -1566.3], [709.1, -1546.7], 2.6)],
  ['container', STREET, ['sky', 'teal', 'sky', 'sky', 'teal'], 2, LONG, ...row([703, -1585], [710.8, -1571.5], 2.6)],
  ['container', STREET, ['red', 'lime', 'orange', 'orange', 'rust', 'orange', 'orange', 'sky', 'pale', 'orange', 'rust', 'orange'], 2, LONG, ...row([712.3, -1569], [728.4, -1541.2], 2.6)],
  ['container', ACROSS, ['blue', 'green', 'orange', 'orange', 'pale', 'sky', 'blue', 'pale', 'yellow'], 2, LONG, ...row([700.6, -1521], [718.9, -1531.6], 2.6)],
  ['container', STREET, ['yellow', 'white', 'sky', 'blue', 'blue', 'sky'], 1, LONG, ...row([724.8, -1518.4], [731.4, -1507], 2.6)],
  ['container', ACROSS, ['yellow'], 1, LONG, [716.4, -1586.5], [738.6, -1523.8], [742, -1544.6]],
  ['container', ACROSS, ['rust', 'blue'], 1, LONG, [739.6, -1530], [742.2, -1531.6]],
  // The building firms: red beams, stacks of slabs and blue skips by the corner, steel on the far side of the street
  ['timber', STREET, ['red', 'rust', 'rust', 'red'], 1, [1, 1, 1.5], ...row([621.5, -1660.5], [625.6, -1653.4], 1.6)],
  ['stones', STREET, null, 1, null, ...row([626, -1650.5], [633, -1647], 1.4), ...row([625.5, -1648.2], [631.5, -1645.2], 1.4)],
  ['skip', ACROSS, ['blue', 'blue', 'rust'], 1, null, ...row([639.5, -1654], [649.5, -1659.6], 2.8)],
  ['timber', 0.4, ['grey', 'pale'], 1, null, ...row([685.4, -1660], [688.6, -1659.4], 1.8), ...row([686.4, -1655.4], [690.2, -1654.6], 1.8)],
  ['timber', STREET, ['grey'], 1, null, ...row([667, -1650.6], [679.5, -1657.8], 5.4)],
  ['timber', 2.6, ['wood', 'rust', 'wood'], 1, null, [653.9, -1642.4], [655, -1640], [656.5, -1637]],
  // Skips in a row where the lane to the quay begins
  ['skip', ACROSS, ['teal', 'blue', 'green', 'teal', 'grey'], 1, null, ...row([732.9, -1690], [750.9, -1701.4], 4.3)],
];

/** The growing beds on the corner of Manufakturgatan, in frames of planks: x, z of a group, how many side by side. */
export const BEDS = [[354.5, -1514.5, 2], [351, -1512.9, 2], [347.6, -1511.2, 2], [344, -1508.2, 1], [341, -1506.5, 1], [338, -1504.7, 1], [350, -1508, 1], [346.6, -1505.6, 1], [343, -1503.7, 1],
  [353.2, -1504.2, 4], [356.6, -1506, 4], [359.8, -1507.8, 3], [363, -1509.6, 4], [370, -1513.4, 4], [346.6, -1499.4, 3], [339, -1493.6, 3]];
