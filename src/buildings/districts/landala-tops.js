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
/** Landalagatan: grey vents, and low dark pipes. */
const vents = (...at) => ({ kind: 'stack', w: 0.9, d: 0.9, up: 1.2, col: '#77716c', at });
const darkPipes = (...at) => ({ kind: 'stack', w: 0.6, d: 0.6, up: 0.6, col: '#4a4340', at });
/** Sångsvanen, the block at Aschebergsgatan 53 to 59: chimneys clad in red sheet. */
const flues = (...at) => ({ kind: 'stack', w: 0.7, d: 0.9, up: 1.3, col: '#8c564d', at });
/** The round fans beside the pale hoods on Landalabergen: a pale ring with a dark opening. */
const fans = (...at) => [{ kind: 'stack', w: 1.2, d: 1.2, up: 0.8, col: '#a7b4aa', round: 1, at }, { kind: 'stack', w: 0.75, d: 0.75, up: 0.9, col: '#3a3d3b', round: 1, at }];
/** The gangway beside the ridge, `long` metres round its middle; on Landalabergen in the red of the tiles. */
const gangway = (long, x, z, col = '#9a9c98') => ({ kind: 'pane', col, w: long, d: 0.45, at: [x, z] });

const TILE_RED = '#9c5a3f';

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
  // Landalabergen's eleven slabs: at every stairwell, about 18 m apart, a pale hood and a round fan on the sunny slope, and two pipes across the ridge. Along the slab as in the photo, across it 2 m from the ridge, as the photo leans.
  [85, 1599, [hoods(72.3, 1582.8, 82.5, 1598.6, 92.7, 1614.4), ...fans(73.5, 1584.7, 83.7, 1600.5, 93.9, 1616.3), pipes(80.9, 1588.2, 81.9, 1589.7, 90.6, 1603.3, 91.6, 1604.8), gangway(48, 84.8, 1599.7, TILE_RED)]],
  [118.5, 1577.5, [hoods(105.4, 1561.6, 114.8, 1575.8, 125, 1591.3), ...fans(106.6, 1563.4, 116, 1577.7, 126.2, 1593.1), pipes(113.7, 1566.4, 114.7, 1567.9, 123.7, 1581.5, 124.7, 1583), gangway(47, 117.9, 1578.0, TILE_RED)]],
  [155.1, 1564, [hoods(136.7, 1540.1, 146.7, 1555.3, 156.6, 1570.3, 166.8, 1585.8), ...fans(137.9, 1541.9, 147.9, 1557.1, 157.8, 1572.2, 168, 1587.6), pipes(145.5, 1545.7, 146.5, 1547.2, 155.5, 1560.9, 156.5, 1562.4, 165.6, 1576.2, 166.6, 1577.7), gangway(63, 154.4, 1564.5, TILE_RED)]],
  [123.9, 1673.8, [hoods(106.1, 1650.5, 116, 1665.6, 126.3, 1681.4, 136.5, 1696.9), ...fans(107.3, 1652.4, 117.2, 1667.4, 127.5, 1683.2, 137.7, 1698.8), pipes(114.9, 1656, 115.9, 1657.6, 124.8, 1671.2, 125.8, 1672.7, 135.1, 1686.8, 136, 1688.3), gangway(60, 123.2, 1674.2, TILE_RED)]],
  [173.4, 1667.5, [hoods(151.1, 1637.5, 160.9, 1652.3, 170.8, 1667.4, 180.8, 1682.4, 190.7, 1697.5), ...fans(152.3, 1639.3, 162.1, 1654.2, 172.1, 1669.2, 182, 1684.2, 191.9, 1699.3), pipes(158.6, 1641.1, 159.6, 1642.6, 168.9, 1656.7, 169.9, 1658.2, 178.8, 1671.6, 179.8, 1673.1, 188.8, 1686.7, 189.8, 1688.2), gangway(81, 172.8, 1667.9, TILE_RED)]],
  [202.3, 1634.9, [hoods(189.1, 1618.5, 199.4, 1634.2, 209.9, 1650.1), ...fans(190.3, 1620.4, 200.6, 1636, 211.1, 1651.9), pipes(200.3, 1627.7, 201.3, 1629.2, 210.6, 1643.3, 211.6, 1644.8), gangway(48, 201.8, 1635.3, TILE_RED)]],
  [243.9, 1699.3, [hoods(232.2, 1685.2, 242.3, 1700.7, 252.6, 1716.6), ...fans(233.4, 1687, 243.5, 1702.5, 253.8, 1718.5), pipes(239.9, 1689, 240.8, 1690.6, 250.2, 1705.1, 251.2, 1706.6), gangway(48, 243.3, 1699.8, TILE_RED)]],
  [175.2, 1736.3, [hoods(163.1, 1721.9, 173, 1737, 183.4, 1752.7), ...fans(164.3, 1723.7, 174.3, 1738.8, 184.6, 1754.5), pipes(170.9, 1725.8, 171.8, 1727.4, 181.2, 1741.5, 182.1, 1743), gangway(43, 174.5, 1736.8, TILE_RED)]],
  [285.6, 1762.8, [hoods(274.7, 1750.2, 284.8, 1765.5, 294.8, 1780.8), ...fans(275.9, 1752, 286, 1767.3, 296, 1782.7), pipes(282.4, 1754, 283.4, 1755.5, 292.4, 1769.3, 293.4, 1770.8), gangway(47, 284.9, 1763.2, TILE_RED)]],
  [257, 1783, [hoods(245.4, 1769.7, 255.2, 1784.6, 265.5, 1800.4), ...fans(246.6, 1771.6, 256.4, 1786.4, 266.7, 1802.2), pipes(253.4, 1774.1, 254.4, 1775.6, 264.3, 1790.6, 265.2, 1792.1), gangway(47, 256.0, 1783.4, TILE_RED)]],
  [228, 1802, [hoods(216.6, 1788.7, 226.1, 1803.1, 236.2, 1818.5), ...fans(217.9, 1790.6, 227.3, 1804.9, 237.4, 1820.3), pipes(224.7, 1793.1, 225.7, 1794.6, 234.8, 1808.6, 235.8, 1810.1), gangway(47, 227.2, 1802.4, TILE_RED)]],
  // Landalagatan's two gallery houses: grey vents by the ridge at every stairwell, on the eastern one two larger hoods as well and a row of dark pipes towards the yard.
  [298.2, 1706.8, [vents(267.5, 1660, 278, 1676, 289, 1692.5, 300, 1709, 310.5, 1725.5, 321, 1742, 331.7, 1758), pipes(268.1, 1661.4, 278.6, 1677.4, 289.6, 1693.9, 300.6, 1710.4, 311.1, 1726.9, 321.6, 1743.4, 332.3, 1759.4)]],
  [333.9, 1683.7, [vents(323.1, 1666, 333.8, 1682.5, 344.2, 1699, 355, 1715.5, 365.7, 1732), { ...HOOD, col: '#a9aaa4', at: [301, 1633.5, 311.7, 1649.3] }, darkPipes(300.5, 1644.3, 305.8, 1652.4, 311, 1660.5, 316.3, 1668.6, 321.6, 1676.7, 326.9, 1684.8, 332.1, 1692.9, 337.4, 1701, 342.7, 1709.1, 347.9, 1717.2, 353.2, 1725.3, 358.5, 1733.4)]],
  // Sångsvanen, from the western corner along the slope, round by the main road and back up the western side: two or three chimneys at every stairwell, by the ridge.
  [344.6, 1789.3, [flues(342.5, 1789.6, 346.5, 1787)]],
  [353.1, 1782.5, [flues(353.5, 1782.4)]],
  [365.8, 1779.8, [flues(358.2, 1779.8, 362.8, 1777.2, 369.8, 1772.8, 363, 1788.4)]],
  [384.9, 1765.7, [flues(378.3, 1767.2, 384.5, 1763.2, 388.5, 1767.2)]],
  [392.8, 1779.4, [flues(391, 1776.4, 390.8, 1781.2, 390.8, 1784.6)]],
  [388.4, 1800.8, [flues(389.7, 1790.4, 389.6, 1794, 387.2, 1800.4, 388.6, 1804.6, 386.5, 1809, 388, 1810.4, 388, 1813.5)]],
  [389.2, 1819.5, [flues(385.9, 1817.4, 387.2, 1818.6, 387.8, 1821.6)]],
  [388.6, 1829.8, [flues(388, 1826)]],
  [351.6, 1801.8, [flues(347.7, 1794.4, 351.7, 1802.4)]],
  [360.6, 1812.4, [flues(359, 1810.2, 361.5, 1814.4)]],
  [366.8, 1824.2, [flues(365, 1821.4, 367.2, 1824.8)]],
  [374.6, 1835.7, [flues(371.6, 1833, 373.6, 1836.6, 378, 1840.4)]],
  [383.1, 1852.8, [flues(382.6, 1850.6, 385, 1853.8)]],
  // The nursery's flat house: a pale strip along the northern side, vents.
  [374.4, 1687.2, [sheet('#8d8f87', 17.6, 2.4, 371.9, 1683.4, [-0.53, 0.85]), { kind: 'stack', w: 0.6, d: 0.6, up: 0.5, col: DARK, way: [-0.53, 0.85], at: [371.6, 1687.2, 371.8, 1691, 381, 1687.4] }]],
];

/** Gives these houses what stands on their roofs. Returns how many were found. */
/** Dormers as `b.perched` in ../read-off.js: the middle of the house, then x, z, windows side by side, colour. Sångsvanen's northern houses have four small ones towards the court. */
const DORMERS = [
  [365.8, 1779.8, [365.8, 1778.4, 1, '#a36661']],
  [384.9, 1765.7, [376, 1771.6, 1, '#a36661'], [381.2, 1768.2, 1, '#a36661'], [385.9, 1770.2, 1, '#a36661']],
];

export function settleTops(buildings) {
  let found = 0;
  for (const b of buildings) {
    const line = !b.mh && houseAt(TOPS, b.r[0]);
    if (!b.mh) b.perched ??= houseAt(DORMERS, b.r[0])?.slice(2);
    if (line) { b.tops = line[2]; found++; }
  }
  return found;
}
