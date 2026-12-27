// Krokslätt north of z 2300: roofs of houses that have their walls from another table, which gave whole streets the same colour. Colour and shape read house by house
// off the city's aerial photo of 2025, docs/reference/krokslatt-north.md.
import { LOOKS as EKLANDAGATAN } from './eklandagatan.js';
import { LOOKS as KROKSLATT } from './krokslatt.js';
import { LOOKS as SLOPE } from './krokslattSlope.js';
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
};
// [x, z, look]; without a look: the one the house has, with 'TwoTone' behind its name
const TWO_TONE = [[1314, 1923], [1304, 1956], [1293, 1990], [1262, 1358],
  [1375, 1757, 'eklaBlockPaleYard'], [1405, 1760, 'eklaBlockPinkYard'], [1201, 1460, 'eklaBlockBlueYard'], [1200, 1440, 'eklaBlockRedYard'], [1202, 1481, 'eklaBlockRedYard'],
  [1274, 1383, 'eklaRenderPink'], [1263, 1456, 'eklaRenderPeach'], [1287, 1453, 'eklaRenderGrey'], [1261, 1418, 'eklaRenderAttics'], [1463, 1707, 'krokGreyRow'], [1427, 1726, 'krokRedDark']];

// Heights of the eaves by the south of Eklandagatan, in dm: the city's base map less the ground beside the house; the map's are up to a floor or two off.
const HEIGHTS = [
  [1395, 1816, 175], [1353, 1763, 196], [1442, 1836, 170], [1384, 1794, 175], [1389, 1863, 169], [1406, 1857, 169], [1424, 1847, 170], [1379, 1843, 175], [1383, 1830, 175],
  [1316, 1779, 190], [1356, 1889, 188], [1307, 1849, 161], [1314, 1869, 190], [1292, 1810, 168], [1331, 1810, 197], [1354, 1871, 201], [1342, 1840, 200], [1348, 1855, 200], [1337, 1826, 199],
  [1318, 2262, 77], [1261, 1728, 79], // a house on a slope, and the clinic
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
  [1447, 2165, '#b0705a', 'U@2:6 D@2:6'], [1254, 2260, '#a8a09e'], [1260, 2286, '#8d8378'], [1465, 2157, '#b08870'], [1443, 2094, '#b89890', 'D@0:4'],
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
  // Slabs and flats further down
  [1422, 1911, '#d8d8d8'], [1458, 1952, '#d8d8d0'],
  [1567, 1896, '#c08a68', 'Hip u@-24:1.2 u@-20:1.2 u@-16:1.2 u@-12:1.2 u@-8:1.2 u@-4:1.2 d@-21:1.2 d@-13:1.2 d@-5:1.2 u@6:1.2 d@14:1.2'],
  [1463, 1707, '#8a6a50', 'Hip U@-17:4 U@-1:4 U@16:4 D@-2.6:5.5 D@14:5.5'],
  [1427, 1726, '#cf9468'], [1563, 2007, '#b88878'], [1543, 2017, '#c89880'], [1582, 2048, '#887068'],
  [1630, 2011, '#8d9694'], // the shops in front of the two long houses
  [1487, 2197, '#807070'], // beside the common house of Olofshöjd, brown as that
];

// Villas whose ridge runs across the longer side, and which have gables, also where the map says gambrel
const TURNED = [[1384, 2071], [1360, 2232], [1440, 2278]];

const box = (col, x, z, w, d) => ({ kind: 'box', w, d, col, at: [x, z] });
const pane = (col, x, z, w, d) => ({ kind: 'pane', w, d, col, at: [x, z] });
const cells = (x, z, w, d) => ({ kind: 'solar', w, d, at: [x, z] });
const stacks = (...at) => ({ kind: 'stack', w: 0.7, d: 0.7, up: 1, at });

// [x, z of the middle of the house, attics as in slope-works.js]; such a house gets no chimneys by chance: those the photo shows are listed here
const TOPS = [
  // Villas: solar cells, red sheet on dormers, panes of glass, and the grey sheet over the middle of the double house
  [1441, 2060, [cells(1437.5, 2062.2, 3.5, 2), cells(1443.5, 2060.3, 6.6, 2), cells(1438.7, 2064.1, 3.8, 1), cells(1444.3, 2062.1, 6.4, 1), stacks(1439.7, 2059.8)]],
  [1331, 2091, [cells(1328.5, 2088.4, 6.2, 3), cells(1332.1, 2087.7, 7.2, 3), cells(1334.2, 2093.8, 2.9, 3)]],
  [1360, 2232, [{ kind: 'slope', col: '#587288', at: [1360, 2228] }, cells(1358.6, 2235, 6.8, 4)]],
  [1384, 2071, [pane('#7d929c', 1384.7, 2072.9, 3.5, 2.8), stacks(1385.9, 2069.3)]],
  [1403, 2146, [pane('#778b94', 1403.8, 2148, 4.5, 2.6), { kind: 'gable', w: 2.2, d: 2.2, col: '#a9684f', at: [1401.6, 2142.2] }, stacks(1399.5, 2147.2, 1406.2, 2144.9)]],
  [1360, 2162, [box('#9a5053', 1358.4, 2158, 4.5, 3), box('#9a5053', 1361.4, 2164.6, 6, 3), box('#9a5053', 1365.2, 2158, 2.6, 2.4), stacks(1357, 2163.1, 1362.7, 2161.1)]],
  [1248, 2222, [cells(1241.4, 2214.7, 12, 4.4), cells(1245.1, 2226.4, 11, 4.4), cells(1250, 2222.2, 7, 5)]], // the preschool
  [1440, 2278, [pane('#5e646a', 1439.4, 2275.9, 11, 4.8), pane('#5e646a', 1440.8, 2280.7, 11, 4.8)]],
  [1261, 1418, [box('#5f9a86', 1263, 1413, 9, 4.6), box('#8a6468', 1252.4, 1413.7, 4, 3.4)]],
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
  const roofs = new Map(ROOFS.map(([x, z, ...roof]) => [`${x},${z}`, roof]));
  for (const b of buildings) {
    const ring = b.r[0], [x, z] = boxMiddle(ring);
    if (x < 1150 || x > 2020 || z < 1300 || z > 2310) continue;
    const height = houseAt(HEIGHTS, ring)?.[2], roof = roofs.get(`${Math.round(x)},${Math.round(z)}`);
    if (height && b.g) b.h = b.e = height; // both: see isMeasured()
    const second = houseAt(TWO_TONE, ring);
    if (second?.[2]) b.look = second[2];
    else if (second && LOOKS[`${b.look}TwoTone`]) b.look += 'TwoTone';
    const tops = houseAt(TOPS, ring)?.[2];
    if (tops) b.tops = tops;
    if (houseAt(TURNED, ring)) { b.rx = 1; b.rs = 'gabled'; }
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
