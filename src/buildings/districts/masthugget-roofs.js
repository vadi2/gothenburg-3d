// Five roofs in Masthugget and Majorna (T39), read off the city's aerial photo of 2025, with the city's roof outlines (CC0): solar cells, stair heads, the gravel roof with its long raised
// floor, the hips of the school at Fjällgatan, and the older house at the northern end of Bangatan's long brown one. Guesses: the colour of the walls of all but the school, which
// the photo shows from above only.
import { LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';
import { BANGATAN_BROWN } from './stigbergstorget.js';

/** Solid boxes on the roof along a line: middle of one end to that of the other, how wide, how high, of what. */
const box = (x0, z0, x1, z1, wide, walls, skin) => {
  const l = Math.hypot(x1 - x0, z1 - z0), ox = (-(z1 - z0) / l) * (wide / 2), oz = ((x1 - x0) / l) * (wide / 2);
  return { at: [x0 - ox, z0 - oz, x1 - ox, z1 - oz, x1 + ox, z1 + oz, x0 + ox, z0 + oz], skin, walls };
};
const field = (x0, z0, x1, z1, rows, cols) => ({ at: [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], rows, cols, fill: [0.92, 0.92] });

export const LOOKS = {
  // Two long slabs: a dark middle between broad edges of pale sheet
  cemeterySlabs: {
    style: LAMELLA, walls: ['#e3dccb'], roof: 'flat', cap: '#cdd3d1', deck: ['#80878a'], noPlant: 1,
    solar: { at: [
      [-1786.4, 1523.3, -1785.8, 1527.2, 2.4], [-1785.2, 1530.4, -1782.3, 1550, 2.4], [-1781.7, 1553, -1781.4, 1555, 2.2], [-1783.5, 1523, -1781.6, 1535.5, 2.2], [-1781.2, 1539, -1778.9, 1554.8, 2.2],
      [-1774.7, 1561.8, -1774, 1567.2, 2.4], [-1773.7, 1569, -1770.9, 1586.3, 2.4], [-1770.5, 1588, -1767.3, 1607.3, 2.4], [-1767.1, 1609, -1766.5, 1612.8, 2.4],
      [-1772.1, 1561.3, -1769.9, 1573.8, 2.2], [-1769.7, 1575.4, -1766.9, 1593, 2.2], [-1766.3, 1596.4, -1763.7, 1612, 2.2],
    ] },
    works: [
      box(-1791.7, 1523.2, -1785, 1561, 2.4, 0.12, 'link'), box(-1780.9, 1521, -1774.2, 1558, 2.6, 0.12, 'link'), box(-1779.5, 1561.8, -1769.6, 1616.6, 2.4, 0.12, 'link'), box(-1768.1, 1558.6, -1757.6, 1614.6, 2.8, 0.12, 'link'),
      box(-1780.3, 1527.8, -1779.9, 1529.4, 1.4, 1.1, 'pale'), box(-1777, 1547.4, -1776.6, 1549, 1.4, 1.1, 'pale'), box(-1769, 1566.2, -1768.7, 1567.8, 1.4, 1.1, 'pale'), box(-1765.8, 1585.4, -1765.5, 1587, 1.4, 1.1, 'pale'), box(-1762.7, 1604.6, -1762.4, 1606.2, 1.4, 1.1, 'pale'),
    ],
  },
  // One long house with seven stair heads, the cells between them
  sevenStairs: {
    style: LAMELLA, walls: ['#e6e4df'], foot: [3.6, '#8b8a86'], roof: 'flat', cap: '#c9cccd', deck: ['#535b64'], noPlant: 1,
    solar: { at: [
      [-1224.4, 1499.2, -1214.4, 1497.5, 3.6], [-1233.6, 1504.5, -1223, 1503, 5],
      [-1213.4, 1508.4, -1212.4, 1515, 4.6], [-1211.6, 1520.6, -1209.8, 1533, 4.8], [-1209, 1539, -1207.4, 1551.2, 4.8], [-1206.4, 1557.2, -1204.8, 1569.4, 4.8], [-1204, 1575.2, -1202.2, 1587.4, 4.8], [-1201.6, 1593.2, -1200, 1604, 4.8], [-1199, 1612, -1197, 1618, 4.4],
      [-1208.2, 1512.6, -1206.7, 1521.3, 2.3], [-1205.6, 1530.4, -1204, 1539.6, 2.3], [-1202.8, 1548.7, -1201, 1557.8, 2.3], [-1200.3, 1566.7, -1198.6, 1575.8, 2.3], [-1197.9, 1584.7, -1196.3, 1593.6, 2.3], [-1195, 1603.6, -1193.6, 1611, 2.3],
    ] },
    works: [[-1216.3, 1502.8], [-1212.3, 1518.6], [-1209.7, 1536.8], [-1207, 1554.8], [-1204.5, 1572.7], [-1201.8, 1591], [-1199.8, 1606.9]].map(([x, z]) => box(x - 1.7, z - 0.25, x + 1.7, z + 0.25, 2.8, 1.5, 'sheet')).concat(box(-1229.2, 1499.4, -1226.8, 1499.1, 2.8, 1.2, 'pale')),
  },
  // Low, under gravel and moss, with a narrow floor along the middle and a taller part in the north
  gravelRoof: {
    style: LAMELLA, walls: ['#d8cba6'], plain: 1, roof: 'flat', cap: '#a7b8ae', deck: ['#605a4f'], noPlant: 1,
    works: [
      box(-1141, 1843, -1141, 1890, 6.6, 3.4, 'ash'), box(-1153.6, 1831.3, -1134.8, 1831.3, 9.4, 3.8, 'tarred'), box(-1140, 1860, -1140, 1864.3, 4.3, 5.8, 'green'),
      ...[[-1146.6, 1838.4], [-1145, 1846.4], [-1149.7, 1855.4]].map(([x, z]) => box(x - 0.6, z, x + 0.6, z, 1.1, 1, 'pale')),
    ],
  },
  // The school at Fjällgatan, 1888: brick, hips of dark red sheet, cells on every slope that sees the sun
  fjallHips: {
    style: LAMELLA, plain: 1, walls: ['#80493b'], brick: 1, hall: 3, roof: 'hipped', wings: 1, pitch: 0.3, sheet: '#5f4a4b', cap: '#6d6a66',
    cells: [field(-1620.4, 1367.5, -1623.4, 1380, 3, 11), field(-1620, 1390.6, -1623, 1401.6, 3, 9), field(-1629.4, 1393.4, -1626.4, 1403.6, 3, 9), field(-1658, 1373.6, -1656, 1380.8, 2, 7), field(-1657.4, 1382, -1655.4, 1388.6, 2, 6), field(-1656.8, 1391, -1654.8, 1398.4, 2, 7),
      { at: [[-1645.6, 1394.6], [-1630.8, 1393.8], [-1630.8, 1390.8], [-1645.6, 1391.6]], rows: 3, cols: 15, fill: [0.92, 0.92] }],
  },
  fjallLow: { style: LAMELLA, plain: 1, walls: ['#80493b'], brick: 1, hall: 2, roof: 'hipped', wings: 1, pitch: 0.25, sheet: '#5f4a4b', cap: '#6d6a66' },
  // Bangatan's long brown house; its walls are told in stigbergstorget.js. Pale sheet towards the street, darker felt with cells behind
  bangatanBrown: {
    ...BANGATAN_BROWN, deck: ['#54575a'], noPlant: 1, works: [box(-1850.3, 1196.4, -1835.5, 1273.2, 4.3, 0.1, 'steel')],
    solar: { at: [
      [-1845.4, 1202, -1843.4, 1212.5, 2.2], [-1842, 1218, -1840.6, 1225, 2.2], [-1836.8, 1245, -1834.8, 1255, 2.2], [-1833.8, 1260, -1831.4, 1271, 2.2],
      [-1841.4, 1195.6, -1839.6, 1205, 2.2], [-1839, 1208, -1835.4, 1228, 2.2], [-1834.6, 1237, -1830.6, 1258, 2.2], [-1829.6, 1262.4, -1828.2, 1271.4, 2.2],
    ] },
  },
  // Tiles towards the street, flat sheet towards the yard. The walls are not known.
  bangatanOrange: { style: LAMELLA, plain: 1, walls: ['#cbb892'], foot: [3, '#8f897e'], streetFoot: 1, roof: 'gabled', pitch: 0.3, tiles: 1, felt: '#c8713f', cap: '#8f8a90', sheetBy: { col: '#8b868d', at: [[-1830, 1180]] } },
};

const HOUSES = [
  [-1774.6, 1568.9, 'cemeterySlabs'], [-1215, 1558.1, 'sevenStairs'], [-1150.7, 1862.7, 'gravelRoof'], [-1848.3, 1184.7, 'bangatanOrange'], [-1839, 1233.5, 'bangatanBrown'],
  [-1639.1, 1387.9, 'fjallHips'], [-1628.7, 1356.1, 'fjallLow'],
];
export function settle(buildings) {
  settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
}
