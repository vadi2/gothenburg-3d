// What stands on some roofs of Landala (T59): `b.tops`, see ../slope-works.js. Read off the city's aerial photo of 2025, to about a metre; how high it stands is a guess from the shadows.
import { houseAt } from './settle.js';

const PALE = '#dfe0dc', DARK = '#34373a', RED = '#a8675b';
/** A fan or another machine of white sheet, `w` along the eaves. */
const machine = (w, d, up, ...at) => ({ kind: 'stack', w, d, up, col: PALE, at });
const sheet = (col, w, d, x, z, way) => ({ kind: 'pane', col, w, d, at: [x, z], way });
const HOOD = { kind: 'stack', w: 1.1, d: 2.6, up: 1.5, col: '#b5cfc2' };
const chimney = (...at) => ({ kind: 'stack', w: 1.2, d: 0.9, up: 1.2, at });

/** Karl Gustavsgatan's brick houses: hoods of pale green sheet over the stairs and flats, and low grey pipes. */
const hoods = (...at) => ({ kind: 'stack', w: 1.1, d: 1.1, up: 1, col: '#b5cfc2', at });
const pipes = (...at) => ({ kind: 'stack', w: 0.6, d: 0.6, up: 0.6, col: '#a9b3ac', at });
/** The gangway beside the ridge, `long` metres round its middle. */
const gangway = (long, x, z) => ({ kind: 'pane', col: '#9a9c98', w: long, d: 0.45, at: [x, z] });

// The middle of the house (x, z), then its list.
export const TOPS = [
  // Landala torg, the northern roof: a shaft with a long machine by the seam between the two.
  [218.5, 1557.3, [sheet(DARK, 6.5, 2.4, 215.8, 1568), machine(5.6, 1.5, 1.6, 217, 1570.2), machine(2.2, 1.4, 1.3, 210.8, 1572.6)]],
  // The southern one: a lower roof with two fans, a dark step before it, a row of small machines along the seam.
  [246, 1567, [
    sheet('#77706d', 13, 2, 245.4, 1558.6), sheet(DARK, 15, 0.9, 246.2, 1561), sheet('#77655f', 17, 3.8, 247.4, 1563.9), sheet('#77655f', 17, 3.4, 249.5, 1567),
    machine(1.7, 1.4, 1.6, 251.4, 1562.8, 247, 1568.6), machine(1, 1.1, 1.1, 227.2, 1567.2, 228.5, 1566.4, 229.8, 1565.5, 231.1, 1564.7, 232.4, 1563.8),
    sheet('#c4c5bf', 16, 0.35, 226, 1572.4), sheet('#8a948c', 2.2, 2.2, 221, 1589.6),
  ]],
  // The northern end of the block by the pond: five red dormers in a row to the north, two pointed ones to the street, a broad one to the yard. The row stands closer than in the photo: here a hip begins at 303.7.
  [294, 1996, [
    { kind: 'box', col: '#94473f', w: 1.5, d: 2.2, at: [289.7, 1988.4, 292.8, 1988.4, 295.9, 1988.4, 299, 1988.4, 302.1, 1988.4] },
    { kind: 'gable', col: '#a2603f', w: 1.8, d: 2.2, at: [284.6, 1997.5, 284.8, 2002.5] },
    { kind: 'box', col: '#94473f', w: 2.6, d: 2.2, at: [291.2, 2001.8] },
    chimney(288.4, 1998.5, 297.9, 1992.6),
  ]],
  // The block round the octagonal house: white-green hoods of sheet along the ridge, in the east two stacks of red brick; strips of red sheet where the wings meet.
  [320.6, 2142.8, [{ ...HOOD, at: [320, 2117, 320.8, 2126, 321.6, 2136.5, 322.3, 2147, 321.6, 2156.5] }]],
  [341.4, 2100.8, [{ ...HOOD, at: [326, 2112.3, 336, 2107, 346, 2101.6] }, sheet(RED, 7.5, 2.6, 362.3, 2094.5)]],
  [383.9, 2113.2, [{ kind: 'stack', w: 2.2, d: 1.2, up: 1.6, col: '#a3634f', at: [371.5, 2100.5, 387, 2129.5, 389.8, 2133.5] }]],
  [358.2, 2157.1, [{ ...HOOD, at: [334, 2167, 346, 2167.2, 356.5, 2167, 366, 2160.6, 375, 2155] }, sheet(RED, 7.5, 2.6, 391, 2144)]],
  // Karl Gustavsgatan, from west to east. The photo leans up to 3 m; the places are moved back so that its ridge lies on the one here.
  // the western house, its lowest part
  [84.5, 1339.2, [hoods(67.5, 1342, 76, 1339.5, 83.5, 1335.5, 93, 1334, 86, 1332.5, 74.5, 1336.5, 66, 1339, 98, 1327.5, 104.7, 1341.7, 104.5, 1335.5), pipes(63, 1342, 65, 1342, 94, 1333.5, 100, 1333.5, 101.8, 1331)]],
  // the part in the middle
  [112.2, 1350.2, [hoods(110.5, 1349.2, 114.3, 1347.2, 114.5, 1352, 113, 1355, 113.9, 1356.8)]],
  // and the highest one
  [125.9, 1377.2, [hoods(123, 1362.8, 120.8, 1365, 122.7, 1373.5, 124.8, 1379.5, 127.8, 1376, 127.7, 1387.7, 131.3, 1386), pipes(122.7, 1367.3, 125.3, 1370, 127.7, 1383.5)]],
  // the two by the lane
  [152.7, 1334.3, [hoods(142.8, 1312.5, 148.3, 1314.5, 151.2, 1314.3, 143.5, 1319.4, 147.5, 1333.5, 149.1, 1332.2, 151.2, 1337, 149.6, 1339.4, 153.8, 1352.3, 155.2, 1350.3, 156.1, 1358, 157.4, 1354.6), gangway(28, 151.6, 1342.6)]],
  // its southern half
  [166.5, 1382.6, [hoods(159.9, 1370, 162.1, 1375, 164.3, 1372, 168.5, 1380.6, 166.1, 1388, 167.4, 1386.4, 168.9, 1390.7, 167.8, 1393.7), gangway(24, 166.3, 1380.5)]],
  // the long one in the west of the yard
  [177, 1478.8, [hoods(143.8, 1431.5, 145.8, 1423, 148.3, 1445.5, 151.3, 1453, 154.8, 1464.5, 158.3, 1472, 159.3, 1476, 160.8, 1482, 170.8, 1498.5, 176.3, 1506.2, 178.5, 1509.6, 181.2, 1514.5, 199.8, 1521.5, 204.8, 1518, 210.5, 1516, 194.8, 1530), pipes(144.8, 1443.5, 150.9, 1462, 156.7, 1480.1, 166.3, 1497, 177, 1512.5, 208.8, 1520), gangway(57, 150, 1456.9), gangway(45, 175.5, 1503.4)]],
  // the one with solar panels
  [198.7, 1452.5, [hoods(176.3, 1413.2, 176.4, 1415.9, 179.6, 1418.9, 182.3, 1422.2, 183, 1429, 185.3, 1431.2, 185.8, 1437.2, 188, 1439.2, 189, 1446.2, 191.6, 1449.7, 192.1, 1455.2, 194.3, 1457.7, 201.3, 1466.2, 204.8, 1471.2, 207.6, 1471.8, 211.8, 1477.8, 215.3, 1479.7, 219, 1484.2, 221.8, 1485.2)]],
  // The nursery's flat house: a pale strip along the northern side, vents.
  [374.4, 1687.2, [sheet('#8d8f87', 17.6, 2.4, 371.9, 1683.4, [-0.53, 0.85]), { kind: 'stack', w: 0.6, d: 0.6, up: 0.5, col: DARK, way: [-0.53, 0.85], at: [371.6, 1687.2, 371.8, 1691, 381, 1687.4] }]],
];

/** Gives these houses what stands on their roofs. Returns how many were found. */
export function settleTops(buildings) {
  let found = 0;
  for (const b of buildings) {
    const line = !b.mh && houseAt(TOPS, b.r[0]);
    if (line) { b.tops = line[2]; found++; }
  }
  return found;
}
