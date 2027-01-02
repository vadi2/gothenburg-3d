// Krokslätt north of z 2300: roofs of houses that have their walls from another table, which gave whole streets the same colour. Colour and shape read house by house
// off the city's aerial photo of 2025, docs/reference/krokslatt-north.md.
import { LOOKS as EKLANDAGATAN } from './eklandagatan.js';
import { LOOKS as KROKSLATT } from './krokslatt.js';
import { boxMiddle, houseAt } from './settle.js';

// The looks of other tables, for houses whose two slopes differ in colour: that of the second slope, and a point far off on the side it falls to.
const twoTone = (look, col, at) => ({ ...look, sheetBy: { col, at: [at] } });
export const LOOKS = {
  eklaSlabTwoTone: twoTone(EKLANDAGATAN.eklaSlab, '#4a4039', [1300, -1e5]),
  eklaSlabPaleTwoTone: twoTone(EKLANDAGATAN.eklaSlabPale, '#4a4039', [1300, -1e5]),
  eklaRenderTwoTone: twoTone(EKLANDAGATAN.eklaRender, '#7c6662', [-1e5, 1358]),
  // The curved rows between Eklandagatan and Södra vägen: brown and dark on the side away from the sun
  eklaRenderPink: twoTone(EKLANDAGATAN.eklaRender, '#986060', [-1e5, 1383]),
  eklaRenderPeach: twoTone(EKLANDAGATAN.eklaRender, '#a8785c', [1263, 1e5]),
  eklaRenderGrey: twoTone(EKLANDAGATAN.eklaRender, '#807874', [1287, 1e5]),
  // South of the court in the block that ends in a point: dark to the court, with the two attics of TOPS
  eklaRenderAttics: { ...twoTone(EKLANDAGATAN.eklaRender, '#504a4a', [1261, -1e5]), dormers: 0 },
  // The long row at Södra vägen: brown tiles to the street, orange towards the hill, pink sheet on the gables of both
  krokGreyRow: { ...twoTone(KROKSLATT.krokGrey, '#b9805a', [-6e4, 1e5]), crossSheet: '#b57f7b' },
  krokRedDark: twoTone(KROKSLATT.krokRed, '#55483d', [1432, 1706]), // the house beside it: dark away from the street; the point is near, so that neither end of the hipped roof faces it
  eklaBlockPaleYard: twoTone(EKLANDAGATAN.eklaBlock, '#947870', [1390, 1e5]),
  eklaBlockPinkYard: twoTone({ ...EKLANDAGATAN.eklaDormers, dormers: 2 }, '#986060', [31400, 1e5]), // 17 degrees east of south, so that the short slope towards the next house is not pink
  eklaBlockBlueYard: twoTone(EKLANDAGATAN.eklaBlock, '#66727f', [-1e5, 1460]),
  eklaBlockRedYard: twoTone(EKLANDAGATAN.eklaBlock, '#80423f', [-1e5, 1460]),
  eklaBlockSouthYard: twoTone(EKLANDAGATAN.eklaBlock, '#b07472', [1290, 1e5]),
};
// The corners of the two blocks south of Eklandagatan, where one ridge runs on round every bend: [x, z of the middle of the house, the ridge as x, z of its end, corner and other end,
// half the depth of the house, colour of the tiles, and of the sheet on the slopes to the yard with a point in that yard]. Each end lies 3 m inside the next house of the row.
const CORNERS = [
  [1360, 1788, [1354.6, 1773.1, 1362.3, 1794.4, 1374.8, 1793.2], 7.5, '#b08460', '#857a80', [1372, 1778]],
  [1353, 1765, [1356.6, 1778.7, 1349.4, 1758.8, 1366.5, 1757.8], 7.4, '#9a7359', '#b57876', [1372, 1778]],
  [1442, 1836, [1440.5, 1822.3, 1445.9, 1834.5, 1429.4, 1844.1], 7.6, '#c18b66', '#a8625f', [1418, 1830]],
  [1385, 1794, [1368.8, 1793.8, 1386.5, 1792.2, 1391.6, 1805.4], 7.6, '#c08a62'],
  [1394, 1817, [1389.4, 1799.8, 1397.6, 1821.1, 1387.7, 1827.5], 7.6, '#bd8763'],
  [1382, 1829, [1392.7, 1824.2, 1376.7, 1834.9, 1384.6, 1854.1], 7.5, '#b08a6e'],
  [1379, 1843, [1392.7, 1824.2, 1376.7, 1834.9, 1384.6, 1854.1], 7.5, '#a58a75'],
  [1388, 1864, [1382.3, 1848.5, 1390, 1866.6, 1399.8, 1861], 7.6, '#c68f60'],
  [1278, 1770, [1282.7, 1784.4, 1275.2, 1764, 1286.5, 1763.2], 7.2, '#a97758', '#b06a68', [1300, 1785]],
  [1316, 1779, [1329.5, 1805.4, 1313.3, 1761.6, 1294.5, 1762.8], 7.5, '#a87a5c', '#b48783', [1300, 1785]],
  [1329, 1891, [1316.9, 1875.5, 1319.9, 1883.2, 1349.2, 1898.4], 7.6, '#c98e64', '#b3716c', [1333, 1868]],
  [1357, 1890, [1355.4, 1875.4, 1359.6, 1886.8, 1344.5, 1899.1], 7.6, '#bf8b6b', '#b3716c', [1333, 1868]],
];
CORNERS.forEach(([,, [x0, z0, x1, z1, x2, z2], deep,, sheet, yard], i) => {
  const look = { ...EKLANDAGATAN.eklaBlock, turn: [[x0, -z0], [x1, -z1], [x2, -z2], deep] };
  LOOKS[`eklaCorner${i}`] = sheet ? twoTone(look, sheet, yard) : look;
});
// [x, z, look]; without a look: the one the house has, with 'TwoTone' behind its name
const TWO_TONE = [[1314, 1923], [1304, 1956], [1293, 1990], [1262, 1358],
  [1375, 1757, 'eklaBlockPaleYard'], [1405, 1760, 'eklaBlockPinkYard'], [1201, 1460, 'eklaBlockBlueYard'], [1200, 1440, 'eklaBlockRedYard'], [1202, 1481, 'eklaBlockRedYard'], [1290, 1763, 'eklaBlockSouthYard'],
  [1274, 1383, 'eklaRenderPink'], [1263, 1456, 'eklaRenderPeach'], [1287, 1453, 'eklaRenderGrey'], [1261, 1418, 'eklaRenderAttics'], [1463, 1707, 'krokGreyRow'], [1427, 1726, 'krokRedDark']];

// Heights of the eaves in dm: the city's base map less the ground beside the house, so far as the game has the house stand above its lowest corner.
const HEIGHTS = [
  // The two blocks south of Eklandagatan. Eaves above the sea, by the city's map (y = 0 in the game is 2 m above it): the eastern block 47 m all the way round;
  // the western one climbs with the hill, from 47.5 m in the north-east to 52.4 m in the south-west.
  [1405, 1760, 202], [1394, 1817, 176], [1360, 1788, 185], [1353, 1765, 193], [1442, 1836, 169], [1385, 1794, 178], [1388, 1864, 171], [1422, 1781, 195],
  [1406, 1857, 170], [1375, 1757, 192], [1424, 1848, 169], [1379, 1843, 178], [1431, 1800, 178], [1438, 1817, 175], [1382, 1829, 179], [1316, 1779, 180],
  [1329, 1891, 170], [1357, 1891, 188], [1278, 1770, 170], [1307, 1848, 155], [1314, 1869, 179], [1285, 1791, 166], [1300, 1829, 167], [1292, 1810, 167],
  [1331, 1810, 194], [1354, 1871, 205], [1342, 1841, 198], [1348, 1856, 199], [1337, 1826, 198], [1291, 1763, 181],
  // The blocks nearest the city, the slabs above the street, and villas on the slope: the same map
  [1198, 1359, 194], [1197, 1379, 199], [1161, 1406, 174], [1274, 1383, 197], [1198, 1399, 196], [1285, 1406, 183], [1162, 1423, 174], [1199, 1419, 196], [1164, 1440, 176],
  [1200, 1440, 202], [1241, 1457, 195], [1242, 1479, 194], [1334, 1487, 185], [1203, 1497, 192], [1344, 1506, 185], [1364, 1544, 179], [1355, 1524, 185],
  [1427, 1726, 137, 5], [1191, 1807, 113, 4], [1201, 1826, 114, 4], [1203, 1849, 114, 4], [1224, 1920, 101],
  [1400, 2120, 31], [1350, 2196, 55], [1340, 2237, 40], [1428, 2279, 50],
  [1810, 2161, 125], [1810, 2172, 125], // the hall at Mölndalsvägen
];

// [x, z of the middle of the house in metres, east and south, colour, gables and dormers in the words of gables.js]
export const ROOFS = [
  // Villas between Eklandagatan and Gibraltargatan's slope
  [1356, 1970, '#a09890'], [1341, 1996, '#988880'], [1370, 2005, '#b08868'], [1335, 2019, '#c88860'], [1327, 2040, '#c09878'], [1379, 2036, '#887878'], [1357, 2048, '#a88868'],
  [1340, 2057, '#c89070', 'U@0:4.5'], [1319, 2062, '#888880'], [1313, 2094, '#c8a090'], [1363, 2078, '#c09088', 'Hip U@0:3'], [1384, 2071, '#c07060'], [1389, 2088, '#b89890'],
  [1297, 2108, '#c88860', 'D@1:4'], [1346, 2112, '#c8d0d0', 'Hip D@0:4'], [1307, 2141, '#c89070'], [1328, 2136, '#d8a888'], [1375, 2131, '#d0a090'], [1382, 2154, '#b88878', 'Hip'],
  [1337, 2160, '#e0a898'], [1360, 2162, '#c08c6c', 'Hip'], [1316, 2170, '#787880'], [1350, 2196, '#d8b090'], [1369, 2187, '#b09088', 'Hip U@0:3'],
  [1391, 2182, '#b09890', 'u@-2:2.4 u@2:2.4'], [1331, 2209, '#b8b0a8'], [1380, 2223, '#485060'], [1340, 2237, '#a89088'], [1343, 2258, '#d8b090'], [1365, 2252, '#c88480'],
  [1407, 2263, '#888070'], [1428, 2279, '#c88a80'], [1440, 2278, '#b8835f'], [1346, 2280, '#b88868', 'U@0:5 D@0:5'], [1400, 2120, '#d0a890'], [1403, 2146, '#b08068', 'Hip'], [1450, 2138, '#c8a090', 'u@-1:4.8'], [1415, 2175, '#c89070'],
  [1447, 2165, '#b0705a', 'Hip U@2:6 D@2:6'], [1254, 2260, '#a8a09e'], [1260, 2286, '#8d8378'], [1465, 2157, '#b08870'], [1443, 2094, '#b89890', 'D@0:4'],
  // Along the street down to the works: tall narrow houses with small red dormers
  [1412, 2027, '#b07860', 'ud@8:2.4 ud@1:2.4 ud@-7:2.4'], [1464, 2010, '#b08070', 'u@-3:2.4 d@-3:2.4'], [1491, 2001, '#a08070', 'ud@-1:1.2 ud@-6:1.2'], [1513, 1992, '#b08870'],
  [1443, 2027, '#d8b098'], [1465, 2051, '#b07c70'], [1485, 2045, '#b09088', 'ud@2:2.4'], [1441, 2060, '#c88860', 'u@-1:3'],
  // The slabs down the slope from Eklandagatan
  [1314, 1923, '#b09890'], [1304, 1956, '#b09890'], [1293, 1990, '#b8a098'], [1282, 2023, '#d8a898', 'u@-15:7.2 u@5:4.8 u@15.5:4.8'], [1271, 2056, '#b89890'], [1238, 2092, '#b08070'], [1220, 2148, '#b88878'],
  [1199, 2215, '#b88870'], [1241, 1807, '#907868'],
  // The row on Södra vägen; one colour for both slopes, though the photo has the garden side redder
  [1322, 1467, '#b88868', 'u@-9:1.2 u@-3:2.4 u@3:2.4 u@9:1.2 d@-8:2.4 d@-2:3.6 d@4:3.6 d@9:2.4'], [1334, 1487, '#a87068', 'u@-7.5:1.2 u@-5:1.2 u@3:1.2 u@6:1.2'],
  [1344, 1506, '#a87870', 'u@-5:1.2 u@4.5:1.2'], [1355, 1524, '#986868', 'u@-8.5:2.4 u@-5:2.4 u@-1.5:2.4 u@3:2.4 u@6.5:2.4 d@-2:7.2 d@7:3.6'], [1364, 1544, '#c09080', 'u@-7:2.4 u@-2:2.4 d@-7:2.4'],
  [1243, 1498, '#a87850', 'u@6.9:1.4 u@3.4:1.4 u@-1.1:1.4 d@6.9:2.4'], // the wing behind the corner of the eastern row
  // Eklandagatan's western row: orange and brown to the street
  [1201, 1460, '#b07850', 'd@7.6:1.4 d@3.3:1.4 d@-0.8:1.4 d@-5.3:1.4 d@-8.6:1.4'], [1200, 1440, '#b08468', 'd@7.1:1.4 d@1.6:1.4 d@-3.4:1.4 d@-8.4:1.4'],
  [1202, 1481, '#b08468', 'd@3.8:1.4 d@-0.7:1.4 d@-4.7:1.4'],
  // The eastern row of Eklandagatan's second block: wide attics to the yard, dormers to the street in the last house
  [1422, 1781, '#b88060', 'd@-7:5 d@-2:2.4'], [1431, 1800, '#b88060', 'd@-5:5 d@0:2.4'], [1438, 1817, '#b87068', 'd@2:11.4 d@-6.3:2.8 u@-4.7:1.4 u@-1.6:1.4 u@2:1.4 u@6.2:1.4'],
  // The southern row of that block: wide attics to the yard, four narrow dormers a house to the street
  [1406, 1857, '#b88060', 'u@-4:9 u@3.9:5 d@-6.1:1.4 d@-2.3:1.4 d@1.8:1.4 d@5.6:1.4'],
  [1424, 1848, '#b88060', 'u@-5.4:5 u@-0.8:3.6 u@4.8:7 d@-7.4:1.4 d@-3.2:1.4 d@1.2:1.4 d@4.7:1.4'],
  // Its northern row and the bend: dark to the street, pink to the yard
  [1375, 1757, '#685c54', 'u@3.7:2.4 u@8.4:2.4'], [1405, 1760, '#6c4c44'],
  [1249, 1330, '#7c8284'], // a low hut by the point, in shadow on the photo: the colour is a guess
  [1274, 1383, '#74584c'], [1263, 1456, '#5c4a40'], [1287, 1453, '#504c4a'],
  [1262, 1358, '#c08050'], // the east side of the block that ends in a point: orange to the street, mauve to the court
  [1290, 1763, '#7d6354'], // in the first block's northern row, dark to the street like its neighbours
  [1164, 2293, '#c8937a'],
  // Slabs and flats further down
  [1422, 1911, '#d8d8d8'], [1458, 1952, '#d8d8d0'],
  [1567, 1896, '#c08a68', 'Hip u@-24:1.2 u@-20:1.2 u@-16:1.2 u@-12:1.2 u@-8:1.2 u@-4:1.2 d@-21:1.2 d@-13:1.2 d@-5:1.2 u@6:1.2 d@14:1.2'],
  [1463, 1707, '#8a6a50', 'Hip U@-17:4 U@-1:4 U@16:4 D@-2.6:5.5 D@14:5.5'],
  [1427, 1726, '#cf9468'], [1563, 2007, '#b88878'], [1543, 2017, '#c89880'], [1582, 2048, '#887068'],
  [1630, 2011, '#8d9694'], // the shops in front of the two long houses
  [1487, 2197, '#807070'], // beside the common house of Olofshöjd, brown as that
];

// Houses whose ridge runs across the longer side, and which have gables, also where the map says gambrel: villas, and one in the row north of Eklandagatan's first block
const TURNED = [[1290, 1763], [1164, 2293], [1384, 2071], [1360, 2232], [1440, 2278]];

const box = (col, x, z, w, d) => ({ kind: 'box', w, d, col, at: [x, z] });
const pane = (col, x, z, w, d) => ({ kind: 'pane', w, d, col, at: [x, z] });
const dormers = (col, w, d, ...at) => ({ kind: 'box', w, d, col, at });
const cells = (x, z, w, d) => ({ kind: 'solar', w, d, at: [x, z] });
const skylights = (...at) => ({ kind: 'pane', w: 0.9, d: 2.7, col: '#7d93a6', at });
const stacks = (...at) => ({ kind: 'stack', w: 0.7, d: 0.7, up: 1, at });

// [x, z of the middle of the house, attics as in slope-works.js]; such a house gets no chimneys by chance: those the photo shows are listed here
const TOPS = [
  // Villas: solar cells, red sheet on dormers, panes of glass, and the grey sheet over the middle of the double house
  [1441, 2060, [cells(1437.5, 2062.2, 3.5, 2), cells(1443.5, 2060.3, 6.6, 2), cells(1438.7, 2064.1, 3.8, 1), cells(1444.3, 2062.1, 6.4, 1), stacks(1439.7, 2059.8)]],
  [1331, 2091, [cells(1328.5, 2088.4, 6.2, 3), cells(1332.1, 2087.7, 7.2, 3), cells(1334.2, 2093.8, 2.9, 3), { kind: 'terrace', w: 3.6, d: 3, at: [1331, 2095.3] }]],
  [1447, 2165, [pane('#3b4650', 1444.6, 2156.2, 3.6, 2), pane('#c9d2d6', 1446.5, 2170, 2, 1.4), stacks(1447.6, 2159.4)]],
  // Two slabs of Olofshöjd: a row of roof windows across the western part, and a hatch
  [1624, 2202, [skylights(1619.3, 2190.8, 1621.3, 2198, 1623.2, 2204.8, 1625.2, 2211.8), box('#a5765f', 1628.8, 2197.6, 1.5, 1.5)]], [1635, 2229, [skylights(1630.5, 2217.7, 1632.3, 2224.7, 1634.2, 2231.5, 1636.2, 2238.5), box('#a5765f', 1639.2, 2224.6, 1.5, 1.5)]],
  [1360, 2232, [{ kind: 'slope', col: '#587288', at: [1360, 2228] }, cells(1358.6, 2235, 6.8, 4)]],
  [1384, 2071, [pane('#7d929c', 1384.7, 2072.9, 3.5, 2.8), { ...stacks(1385.9, 2069.3), up: 1.9 }]],
  [1403, 2146, [pane('#778b94', 1403.8, 2148, 4.5, 2.6), { kind: 'gable', w: 2.2, d: 2.2, col: '#a9684f', at: [1401.6, 2142.2] }, stacks(1399.5, 2147.2, 1406.2, 2144.9)]],
  [1360, 2162, [box('#9a5053', 1358.4, 2158, 4.5, 3), box('#9a5053', 1361.4, 2164.6, 6, 3), box('#9a5053', 1365.2, 2158, 2.6, 2.4), stacks(1357, 2163.1, 1362.7, 2161.1)]],
  [1248, 2222, [cells(1241.4, 2214.7, 12, 4.4), cells(1245.1, 2226.4, 11, 4.4), cells(1250, 2222.2, 7, 5)]], // the preschool
  [1440, 2278, [pane('#5e646a', 1439.4, 2275.9, 11, 4.8), pane('#5e646a', 1440.8, 2280.7, 11, 4.8)]],
  [1261, 1418, [box('#5f9a86', 1263, 1413, 9, 4.6), box('#8a6468', 1252.4, 1413.7, 4, 3.4)]],
  // Corners of the blocks south of Eklandagatan: dormers in red sheet to the streets, wide ones and glass to the yards, chimneys by the ridge
  [1316, 1779, [dormers('#b5605a', 2, 3.6, 1299.3, 1758.8, 1302.5, 1758.6, 1305.8, 1758.4, 1309, 1758.2, 1312.7, 1757.9),
    dormers('#b5605a', 2, 3.8, 1319.4, 1765.9, 1320.7, 1769.4, 1322.2, 1773.4, 1323.4, 1776.6, 1324.9, 1780.6, 1326.3, 1784.4, 1328.2, 1789.5, 1329.4, 1792.6, 1330.5, 1795.6),
    stacks(1308.5, 1763, 1314.5, 1767.5, 1320, 1784, 1324, 1794)]],
  [1278, 1770, [pane('#8f9a97', 1282.6, 1774.5, 4.5, 4), stacks(1276, 1761.5, 1278.3, 1770, 1281, 1777)]],
  [1329, 1891, [dormers('#c0705f', 1.6, 3.4, 1321.6, 1888.5, 1324, 1889.8, 1328.2, 1891.9, 1331, 1893.4, 1334, 1895, 1337.6, 1896.8, 1341.4, 1898.8, 1344, 1900.1),
    dormers('#b3716c', 4, 3.6, 1326.5, 1881.7, 1335.6, 1886.4), stacks(1318.2, 1880.5, 1323.5, 1884.5, 1332, 1889, 1340.5, 1893.2)]],
  [1357, 1890, [dormers('#c0705f', 1.6, 3.4, 1351.5, 1897.6, 1354, 1895.6, 1358.8, 1891.7, 1361.2, 1889.8), stacks(1350.2, 1894.2, 1356, 1889.4, 1357.5, 1880.5)]],
  [1353, 1765, [stacks(1351.7, 1765.5, 1356.5, 1759, 1362, 1758.2)]],
  [1360, 1788, [stacks(1357.5, 1782, 1361, 1790.5), pane('#5b5a5e', 1369.2, 1789.2, 4, 4)]],
  [1385, 1794, [pane('#5b5550', 1382, 1788.4, 5.5, 4), stacks(1379.5, 1792.6, 1388, 1797)]],
  [1394, 1817, [dormers('#a8625f', 5, 4, 1390, 1813.6), stacks(1392.7, 1808.5, 1396.3, 1817.5, 1393, 1823.8)]],
  [1442, 1836, [dormers('#a8625f', 3, 3.4, 1451.6, 1835.4), stacks(1443.8, 1829.5, 1441.5, 1837.3, 1435, 1841)]],
  [1379, 1843, [pane('#9db0ae', 1384.6, 1842.8, 6.5, 5), dormers('#9db0ae', 2, 3, 1373.8, 1841, 1375.3, 1844.8), stacks(1379.6, 1841.5)]],
  [1388, 1864, [stacks(1386.3, 1857.5, 1389.6, 1865), pane('#6d5648', 1393.8, 1860.2, 7, 4.6)]],
  // The row at Södra vägen: a dormer in copper to the street, sheet with boxes on it towards the hill, copper at the northern end and pink further on, chimneys along the ridge
  [1463, 1707, [
    box('#8fbfae', 1448.4, 1678.2, 3.6, 4.4), pane('#8fbfae', 1443.5, 1685.5, 11, 4.6), pane('#b0605c', 1447.8, 1691.6, 9, 5), pane('#b0605c', 1476, 1734, 8, 5),
    box('#a85854', 1440.4, 1684.4, 7.5, 2.8), box('#b87878', 1447, 1695.2, 6.5, 2.8), box('#9a9c9e', 1478, 1739, 4, 2.8),
    { kind: 'stack', w: 0.9, d: 0.9, up: 1.2, at: [1451.5, 1690.5, 1456, 1702.5, 1461.5, 1708, 1465, 1716.8, 1470.5, 1722.5, 1472, 1727, 1480, 1731.5, 1483.5, 1736.5] },
  ]],
  // The house beside it: a deck with plant and a white box on its dark slope to the north
  [1427, 1726, [box('#8d8f90', 1424, 1722.8, 4.4, 4), box('#dfe3e6', 1431, 1724.8, 4, 3.8)]],
  // The old works at Mölndalsvägen: long sheds in copper and white plant on the slope to the car park
  [1803, 2158, [
    box('#8fb09c', 1794.3, 2155.2, 23.6, 4.4), box('#8fb09c', 1814.9, 2145.3, 6, 4.4), box('#8fb09c', 1820, 2142.8, 3.6, 4.4),
    { kind: 'stack', w: 6, d: 2.4, up: 1.3, col: '#d5d8d6', at: [1807.8, 2149.2] },
  ]],
  // South of the hall: a grey deck where the tiles would go on
  [1818, 2186, [pane('#87919a', 1822.4, 2176.3, 14, 6)]],
];

/** Sets roofs, attics and heights; it goes after the tables that give the houses their looks. Returns 0: they are counted there. */
export function settle(buildings) {
  for (const b of buildings) {
    const ring = b.r[0], [x, z] = boxMiddle(ring);
    if (x < 1150 || x > 2020 || z < 1300 || z > 2310) continue;
    const [, , height, floors] = houseAt(HEIGHTS, ring) ?? [], roof = houseAt(ROOFS, ring)?.slice(2);
    if (height) b.h = b.e = height; // both: see isMeasured()
    if (floors) b.f = floors;
    else if (/^ekla(Block|Dormers)/.test(b.look) && b.h < 176) b.f = 6; // as its neighbours, whose eaves are as high but whose ground lies lower
    const second = houseAt(TWO_TONE, ring);
    if (second?.[2]) b.look = second[2];
    else if (second && LOOKS[`${b.look}TwoTone`]) b.look += 'TwoTone';
    const tops = houseAt(TOPS, ring)?.[2];
    if (tops) b.tops = tops;
    if (houseAt(TURNED, ring)) { b.rx = 1; b.rs = 'gabled'; }
    const corner = CORNERS.indexOf(houseAt(CORNERS, ring));
    if (corner >= 0) { b.look = `eklaCorner${corner}`; b.rc = CORNERS[corner][4]; }
    if (!roof) continue;
    const [colour, gables] = roof;
    b.rc = colour;
    if (!gables) continue;
    if (b.look === 'eklaDormers') b.look = 'eklaBlock'; // the same without its own dormers
    b.gables = gables;
    b.rs = gables.includes('Hip') ? 'hipped' : 'gabled';
  }
  return 0;
}
