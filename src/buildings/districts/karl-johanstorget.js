// Majorna round Karl Johanstorget and Såggatan, thirty-odd blocks of landshövdingehus, from the city museum's conservation programme
// (Kulturhistoriskt värdefull bebyggelse i Göteborg, area 20-23:C), whose map shows which blocks belong to it. South of Amiralitetsgatan they
// are of 1910 to 1940, round large yards, under tiles; between there and Oscarsleden stand the older ones of 1880 to 1910, under sheet.
// The programme gives storeys, materials and roofs, not the colour of each house: the colours are spread by chance over those in
// docs/reference/walls-and-windows.md. Left as they were: kvarteret Kärret and the houses at Hansgatan, partly rebuilt after 1970.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const WALLS = ['#e4d8b8', '#dac591', '#d6d5cc', '#c8ccbe', '#e0d6bf', '#cdb99c', '#e9e6de', '#8e9393', '#8c5a50', '#7a8468'];
const JOINED = [8, 0.62, 4.4]; // the roofs of a row run on over the next house and round the corners, but not on a plan where the ridge would come lower than its neighbours'
const KABYSSEN = { style: LANDSHOVDING, walls: WALLS, seed: 205, tiles: 1 };
const KLAREBORG = { style: LANDSHOVDING, walls: WALLS, tiles: 1, felt: '#887868', joined: JOINED };
const STANDAR = { style: LANDSHOVDING, walls: WALLS, tiles: 1, felt: '#a07a68', joined: JOINED };
const HAMNE = { style: LANDSHOVDING, walls: ['#ddd0b4', '#d6d5cc', '#dac591'], dormers: 1, sheet: '#a8625a', cap: '#a8625a' };
// Points in the yards that the slopes of red sheet fall towards, and the walls with a small gable.
const RED = { col: '#96605a', at: [[-2574, 1440], [-2572, 1490], [-2524, 1430], [-2519, 1475], [-1965, 1408], [-1934, 1400], [-1978, 1353]] };
const small = (at, roof) => ({ at, bays: 2, gable: [[1, 0], [0, 2.1]], deep: 3.2, ...roof });
const YARDS = { ...STANDAR, felt: '#947868', sheetBy: RED, frontons: [[-2599.6, -1455.5], [-2578.2, -1521.6], [-2552.4, -1515], [-2504.9, -1443.5], [-2498.8, -1465.2], [-2526.9, -1508],
  [-2496, -1499.8]].map((at) => small(at, { sheet: RED.col })) };
const YARDS_ORANGE = { ...KLAREBORG, felt: '#b47e60', sheetBy: RED, frontons: [[-2008.7, -1347.5], [-1978.5, -1330.2], [-1951.1, -1333.9], [-2018.7, -1362.1], [-2006.7, -1383.4], [-1963.6, -1366.4],
  [-1987.8, -1378.7]].map((at) => small(at, { tiles: '#83553d' })) };
const GABLE = { bays: 2, gable: [[1, 0], [0, 2.1]], deep: 3.2, sheet: '#775c54' };

export const LOOKS = {
  majornaTile: { style: LANDSHOVDING, walls: WALLS, roof: 'gabled', tiles: 1 },
  // The blocks west of Såggatan and south-east of the square, on the aerial photo: tiles towards the streets, red sheet towards the yards, small gables in the
  // slopes. Not known: how high the gables stand, and the colours of the walls.
  yardRow: { ...YARDS, roof: 'gabled' },
  yardCorner: { ...YARDS, span: 1 },
  yardOrangeRow: { ...YARDS_ORANGE, roof: 'gabled' },
  yardOrangeCorner: { ...YARDS_ORANGE, span: 1 },
  // Dicksonska stiftelsen's younger house in Vagnborgen, 1931: the boards go all the way down over the ground floor.
  vagnborgen: { style: WOOD, walls: ['#dfd3bf'], roof: 'hipped', tiles: 1 },
  // Kaptensgatan, 1897 to 1900.
  majornaSheet: { style: LANDSHOVDING, walls: ['#e0d6bf', '#dac591', '#d6d5cc', '#cdb99c'], roof: 'gabled', sheet: ['#7e4c42', '#85544a'] },
  // Both sides of Såggatan, 1900 to 1924: broken roofs of red sheet with a row of dormers, and at the north corners a bay with a rounded roof and a spire
  // (Eskulapius) and a broad one under a lantern (Jordklotet, drawn round as well). Ground floors in Jordklotet mostly of brick, in Eskulapius of all kinds.
  eskulapius: { style: LANDSHOVDING, walls: ['#ddd0b4'], seed: 205, dormers: 1, sheet: '#9c5f56', cap: '#9c5f56', towers: [[-2447.2, -1284, 2.1, 'swept', 0.4]] },
  jordklotet: { style: LANDSHOVDING, walls: ['#d6d5cc'], seed: 100, dormers: 1, sheet: '#9c5f56', cap: '#9c5f56', towers: [[-2465.6, -1287.5, 2.5, 'dome', 0.4]] },
  // Kvarteret Pluto on its slope. South: B S Hanson's four houses of 1906 to 1908, smooth brick below, panels under the windows (not drawn). North: three
  // of 1929 that got thicker walls in 1985 to 1987. Not known: the colour of the boards; from the air those that face south look pale.
  plutoSouth: { style: LANDSHOVDING, walls: ['#ddd3bd', '#d6d5cc'], seed: 120, sheet: '#8c4a40', cap: '#8c4a40' },
  plutoNorth: { style: LANDSHOVDING, walls: ['#d9cdb0'], seed: 205, tiles: 1, felt: '#9a8074' }, // the tiles' colour: the narrow part between the wings was read off the red sheet beside it
  // Kvarteret Standaret, Arvid Fuhre's house of 1922 and 1923 along the south side of the square (page 294, with a photo): upright boards down to a low
  // base of plaster, the middle a storey higher under a wide low gable of red sheet, six pilasters and an open lantern of copper. Not known: its colours.
  standaret: { style: WOOD, walls: ['#d9c186'], foot: [1.3, '#b9b0a0'], tiles: 1, eaves: 0.12, dormers: 3, frontons: [{ at: [-2317.2, -1463.1], bays: 7, storey: 1, gable: [[1, 0], [0, 2.7]], sheet: '#9c5f56',
    pilasters: { at: [0, 1, 2.85, 4.15, 6, 7], foot: 1.3, wide: 0.45, col: '#ece6d6' }, lantern: { sides: 4, r: 1.25, h: 2.9, back: 3, col: '#a9bdb0', cap: '#86a899' } }] },
  // Vagnborgen's older house, 1916 and 1917, O G Westerberg (the same page): plaster below, boards above, a curved gable over the middle, two pilasters, a
  // small dark lantern; the red sheet behind the gable shows on the aerial photo, towards the yard as well. Left out: the carved frame with the name.
  vagnborgenOld: { style: LANDSHOVDING, walls: ['#d8c79c'], seed: 205, tiles: 1, frontons: [
    { at: [-2428, -1439], bays: 5, gable: [[1, 0], [0.86, 0.9], [0.72, 2.2], [0.5, 3], [0.25, 3.4], [0, 3.5]], deep: 5.45, sheet: '#a8625a', pilasters: { at: [0, 5], foot: 3.6, wide: 0.55, col: '#ece6d6' }, lantern: { sides: 8, r: 1, h: 1.3, back: 1.6, col: '#4a4540', cap: '#3f403f' } },
    { at: [-2439, -1441], bays: 5, gable: [[1, 0], [0.86, 0.9], [0.72, 2.2], [0.5, 3], [0.25, 3.4], [0, 3.5]], deep: 5.45, sheet: '#a8625a' }] },
  // Kvarteret Kabyssen, 1917 to 1925, mostly D Blomqvist (pages 282 and 294): smooth plaster below, upright boards above, tiles. The gables where the aerial
  // photo shows them, their pilasters as on the photo of the yard. `felt`: the tiles as read next door, its own reading is of the sunny side only. Not known: the colours of the walls.
  kabyssen: KABYSSEN,
  kabyssenYard: { ...KABYSSEN, felt: '#a08078', frontons: [{ ...GABLE, at: [-2530.3, -1541.1], pilasters: { at: [0, 2], foot: 3.6, wide: 0.45, col: '#ece6d6' } }] },
  kabyssenLong: { ...KABYSSEN, frontons: [{ ...GABLE, at: [-2526.9, -1586] }, { ...GABLE, at: [-2507.4, -1587.1], bays: 3, gable: [[1, 0], [0, 3]], deep: 4.5 }, { ...GABLE, at: [-2488.6, -1588.2] }, { ...GABLE, at: [-2541.2, -1577.3] }] },
  // Kvarteret Klareborg, whose south-east corner G Engström drew in 1929 (page 282, with a photo): dark brick below, upright boards above, tiles.
  // The photo shows that house and its neighbour. Not known: the ground floors of the others, and the colours of the walls
  // (on the photo, black and white, both are clearly darker than their white trim). `felt`: the brown
  // tiles as read where both slopes get the same light, the orange ones between their sunny and their shaded side.
  klareborg: KLAREBORG,
  klareborgRow: { ...KLAREBORG, roof: 'gabled' }, // a straight house between two others
  klareborgBrick: { ...KLAREBORG, walls: ['#c4ad82'], seed: 100 },
  klareborgNorth: { ...KLAREBORG, roof: 'gabled', hipAt: [-2400, -1400] },
  klareborgOrange: { ...KLAREBORG, felt: '#b47e60', span: 1 },
  klareborgOrangeRow: { ...KLAREBORG, roof: 'gabled', felt: '#b47e60' },
  klareborgLink: { ...KLAREBORG, roof: 'gabled', ridge: [0.53, -0.85], pitch: 0.47, felt: '#b47e60' }, // narrow, but its ridge goes along the street
  klareborgOrangeBrick: { ...KLAREBORG, roof: 'gabled', walls: ['#bdb79f'], seed: 100, felt: '#b47e60' },
  // The block between Standargatan and Klareborgsgatan and the row east of it, as the aerial photo shows them: tiles, on each wing a short house with a gable to
  // both sides, and two gables to the north. South of them red sheet with dormers, the lower
  // slope steeper than the upper one, which is left out here. Not known: when they were built, their ground floors and wall colours.
  standarBlock: { ...STANDAR, roof: 'gabled' },
  standarCross: { ...STANDAR, roof: 'gabled', frontons: [[-2289.9, -1533.1], [-2278.6, -1529.9], [-2234.3, -1517.7], [-2223, -1514.2]].map((at) => ({ at, bays: 6, gable: [[1, 0], [0, 3.3]], deep: 5.4, tiles: '#a07a68' })) },
  standarNorth: { ...STANDAR, frontons: [[-2280.8, -1501.7], [-2247.8, -1492.5]].map((at) => ({ at, bays: 3, gable: [[1, 0], [0, 3]], deep: 4.5, tiles: '#a07a68' })) },
  standarRow: { ...STANDAR, roof: 'gabled', felt: '#947868' },
  hamneskar: HAMNE,
  hamneskarRow: { ...HAMNE, roof: 'gabled' },
  // The three blocks at the slope south of it: pink-brown, brown and orange tiles; the two houses either side of the opening to Såggatan have small dormers
  // to both sides (red sheet on the aerial photo, not drawn so). Not known: when they were built, their ground floors and wall colours.
  // From there to the south seven more round their yards, the last at Slottsskogsgatan, by the same photo. Not known either: whether they all have three floors.
  slopeCorner: { ...STANDAR, span: 1 }, // `span`: a roof that goes round the corner, also where the house nearly fills its box
  slopeCornerBrown: { ...STANDAR, felt: '#947868', span: 1 },
  slopeWing: { ...STANDAR, joined: 0, roof: 'gabled', ridge: [0.48, 0.88] }, // the end of a wing, shorter along it than it is deep
  slopeDormers: { ...KLAREBORG, roof: 'gabled', felt: '#b47e60', dormers: 1 },
  slopeDormersCorner: { ...KLAREBORG, felt: '#b47e60', dormers: 1 },
  // The steam bakery in the corner of Eskulapius, stone houses of 1909 to 1936: pale sheet and white walls to the yard on the aerial photo, the street side a guess.
  bakery: { style: LAMELLA, walls: ['#dedace'], roof: 'gabled', sheet: '#9aa6a5', balcony: { cols: ['#e4e4de'], court: 1, every: 3, min: 12 } },
};

// The last house of a row that ends in a gable on the aerial photo; the others have a hip there.
const ENDS = [[-2194.4, 1878.1], [-2271.6, 1810.4], [-2270.2, 1760.4], [-2103.3, 1727.2], [-2131.2, 1764.5], [-2158.9, 1770.8], [-2228, 1755.1], [-2192.9, 1538.9], [-2171.6, 1617], [-2136.7, 1742.2],
  [-2147, 2193.7], [-2014.7, 1297.2]];
for (const look of ['standarBlock', 'standarRow', 'klareborgOrangeRow', 'slopeDormers']) LOOKS[`${look}End`] = { ...LOOKS[look], joined: 0 };

const THREE_FLOORS = 103; // dm, as the map has it where somebody has counted the floors
// Middle of each block on the map (x east, z south, metres).
const TILE = [[-2434, 1596], [-2201, 1472], [-2169, 1889], [-2160, 1664], [-2249, 1870]];
const PLUTO_SOUTH = [[-2018.5, 1416.95], [-2005.35, 1438], [-2026.2, 1442.65], [-2040.4, 1424.9]];
const PLUTO_NORTH = [[-2049.5, 1368.45], [-2032.8, 1383.95], [-2024.95, 1397.65], [-2033.85, 1408.05], [-2047.75, 1407.55], [-2052.05, 1392.9], [-2056.1, 1379.9]];
const KABYSSEN_REST = [[-2424, 1527], [-2501, 1531], [-2463, 1568], [-2470, 1523]];
const KLAREBORG_BROWN = [[-2344.8, 1527.5], [-2322.4, 1521.2], [-2306.7, 1573.8], [-2311.4, 1651.4], [-2328.6, 1579]];
const KLAREBORG_BROWN_ROW = [[-2363.1, 1570.5], [-2367.9, 1552.2], [-2360.3, 1529.8], [-2312.6, 1537], [-2307.8, 1554.1], [-2298, 1594], [-2293.1, 1611], [-2335.1, 1561.9], [-2339.8, 1544.3]];
const STANDAR_BLOCK = [[-2224, 1532.2], [-2280.2, 1547.7], [-2269.1, 1504], [-2256.8, 1500.7]];
const STANDAR_ROW = [[-2192.9, 1538.9], [-2187.8, 1557.2], [-2182.3, 1577.6], [-2176.8, 1597.9], [-2171.6, 1617]];
const HAMNESKAR_ROW = [[-2217, 1563.1], [-2211.4, 1583.4], [-2205.7, 1604.1]];
// The blocks at the slope, south of it and at Kabyssgatan, by the colour of their tiles.
const SLOPE_ROW = [[-2244.6, 1819.3], [-2239.3, 1812.5], [-2198.2, 2204.8], [-2265, 1676], [-2247.5, 1671.3], [-2230.2, 1666.6], [-2212.8, 1661.9], [-2205.5, 1694.4], [-2225.8, 1700], [-2246.3, 1705.7], [-2186.6, 1791.4],
  [-2244.6, 1785.6], [-2257.5, 1772.7], [-2270.2, 1760.4], [-2271.6, 1810.4],
  [-2087.9, 1807.1], [-2099.8, 1822.6], [-2140.9, 1727.2], [-2136.7, 1742.2], [-2077.6, 1837],
  [-2248.2, 1985.7], [-2257.7, 2059.8], [-2237.6, 2141.2], [-2269.8, 2133.1], [-2285.1, 2206.9], [-2259.2, 2218.8], [-2147, 2193.7]];
const SLOPE_ROW_BROWN = [[-2184.6, 1751.9], [-2103.3, 1727.2], [-2087.3, 1784.3], [-2084.4, 1793.3], [-2127.1, 1779.7], [-2131.2, 1764.5]];
const SLOPE_CORNER = [[-2286.3, 1688.6], [-2268.1, 1707.6], [-2163.4, 1798.7], [-2255.8, 1825.8], [-2231.8, 1800.3],
  [-2136.8, 1706.5], [-2056.3, 1868.2], [-2082.2, 1856], [-2240.4, 1967.8], [-2217.3, 1975.5], [-2221.3, 2003.5], [-2245.1, 2004.7], [-2251.8, 2080.7], [-2242.4, 2039.8],
  [-2238.8, 2121.8], [-2243.2, 2156.1], [-2266.2, 2153.8], [-2261.4, 2113.2], [-2282.5, 2221.8], [-2273.7, 2190.8], [-2243.3, 2191.4], [-2236.2, 2209.5]];
const SLOPE_CORNER_BROWN = [[-2193, 1660.7], [-2185.8, 1683.8], [-2171.4, 1737.1]];
const SLOPE_ORANGE = [[-2147.9, 1862.3], [-2158.9, 1770.8], [-2198.1, 1720.5], [-2218.9, 1726.5], [-2167.3, 1849.2], [-2194.4, 1878.1], [-2208.6, 1901.3], [-2231.6, 1911.9], [-2172.7, 2199.2]];
const SLOPE_ORANGE_CORNER = [[-2177.2, 1717.3], [-2242.6, 1738.2], [-2115.6, 1839.4], [-2202.4, 1864.6], [-2185.5, 1843.7],
  [-2221.2, 1895.3], [-2199.5, 1912.6], [-2209.8, 1934.3], [-2233.9, 1929.7], [-2405.3, 1575.2], [-2395.4, 1608.3]];
// The six round the square's southern streets: red sheet to the yard, of brown or of orange tiles; and those of tiles to both sides.
const YARD_ROW = [[-2565.8, 1513], [-2587.3, 1490.2], [-2590, 1472.2], [-2592.3, 1454.5], [-2564.8, 1447], [-2561.7, 1464.8], [-2558.6, 1483], [-2556.2, 1496.6], [-2510.8, 1498], [-2519.2, 1500.2], [-2542.1, 1435.1], [-2514.3, 1429], [-2509.5, 1446.3], [-2504.6, 1463.8], [-2500.1, 1480], [-1981.9, 1416.4], [-1977.8, 1401.4], [-1970.1, 1397.3], [-1920.7, 1397.5], [-1921.5, 1421], [-1931.2, 1423.3]];
const YARD_CORNER = [[-1987.8, 1406.2], [-2499.3, 1494.5], [-2555.2, 1508.7], [-2581.2, 1511.7], [-2591.7, 1435], [-2583.3, 1424.2], [-2569.7, 1426.8], [-2529.8, 1502.5], [-2541.3, 1418.7], [-2522.3, 1415], [-1971.5, 1428.4], [-1956.3, 1393.4], [-1934.5, 1380.5], [-1910.9, 1413.5], [-1948, 1418.2]];
const YARD_ORANGE_ROW = [[-1966.7, 1363.4], [-1981.5, 1371.6], [-2006.8, 1373], [-1988.6, 1342.3], [-1977, 1336], [-1956.3, 1336], [-1952.3, 1343]];
const YARD_ORANGE_CORNER = [[-1964.2, 1328.9], [-1949.6, 1354], [-1997.7, 1381.8], [-2008.3, 1356.9]];
const BROWN = [[-2532.9, 1488], [-2535.9, 1470.6], [-2539.1, 1452.8]];
const PINK_ROW = [[-2115.4, 1303], [-2074.1, 1308.5], [-2032.8, 1321.3], [-2048.1, 1293.2], [-2034.8, 1258.3], [-1987.5, 1281.5], [-2002.3, 1317.4], [-2014.3, 1324.2], [-2014.7, 1297.2]];
const PINK_CORNER = [[-2025.4, 1330.2], [-2136.3, 1318.5], [-2089.3, 1291.8], [-2105.2, 1343.2], [-2130.6, 1342], [-2034, 1308.5], [-2053.8, 1273.2], [-2013.7, 1248.5], [-2006.7, 1270.3], [-1982.4, 1302.2]];
const ORANGE_ROW = [[-2065.3, 1323.5], [-2082.8, 1343.6]];
const ORANGE_CORNER = [[-2060.6, 1338]];
const SHEET = [[-2153, 1214]]; // Kolumbus

export function settle(buildings) {
  const all = (list, look) => list.map(([x, z]) => [x, z, ENDS.some(([a, b]) => a === x && b === z) ? `${look}End` : look, THREE_FLOORS, 1]);
  return settleHouses(buildings, [...all(TILE, 'majornaTile'), ...all(YARD_ROW, 'yardRow'), ...all(YARD_CORNER, 'yardCorner'), ...all(YARD_ORANGE_ROW, 'yardOrangeRow'), ...all(YARD_ORANGE_CORNER, 'yardOrangeCorner'), ...all([[-2468, 1449]], 'vagnborgen'), ...all([[-2433, 1440]], 'vagnborgenOld'), ...all([[-2314, 1478]], 'standaret'), ...all(KABYSSEN_REST, 'kabyssen'), ...all([[-2537, 1542]], 'kabyssenYard'), ...all([[-2513, 1575]], 'kabyssenLong'), ...all(KLAREBORG_BROWN, 'klareborg'), ...all(KLAREBORG_BROWN_ROW, 'klareborgRow'), ...all([[-2351.3, 1591.8]], 'klareborgOrange'), ...all([[-2321.3, 1639.7]], 'klareborgLink'), ...all([[-2371.1, 1535.5]], 'klareborgNorth'), ...all([[-2324.2, 1628.3], [-2335.5, 1611.5]], 'klareborgOrangeRow'), ...all([[-2287.1, 1648.5]], 'klareborgBrick'), ...all([[-2288.2, 1628.5]], 'klareborgOrangeBrick'), ...all([...STANDAR_BLOCK, ...SLOPE_ROW, ...PINK_ROW], 'standarBlock'), ...all([...SLOPE_ROW_BROWN, ...BROWN], 'standarRow'), ...all([...SLOPE_CORNER, ...PINK_CORNER], 'slopeCorner'), ...all(SLOPE_CORNER_BROWN, 'slopeCornerBrown'), ...all([...SLOPE_ORANGE, ...ORANGE_ROW], 'klareborgOrangeRow'), ...all([...SLOPE_ORANGE_CORNER, ...ORANGE_CORNER], 'klareborgOrange'), ...all([[-2228, 1755.1], [-2096.1, 1753], [-2090.9, 1771.5]], 'slopeDormers'), ...all([[-2199.9, 1771.6], [-2136, 1823.5], [-2126.6, 1801.3]], 'slopeDormersCorner'), ...all([[-2070.4, 1824]], 'slopeWing'), ...all([[-2284.8, 1531.2], [-2228.7, 1515.6]], 'standarCross'), ...all([[-2285.1, 1513.2], [-2238.8, 1499.1]], 'standarNorth'), ...all(STANDAR_ROW, 'standarRow'), ...all(HAMNESKAR_ROW, 'hamneskarRow'), ...all([[-2211.6, 1626.3]], 'hamneskar'), ...all(SHEET, 'majornaSheet'), ...PLUTO_SOUTH.map((p) => [...p, 'plutoSouth']), ...PLUTO_NORTH.map((p) => [...p, 'plutoNorth']), ...all([[-2486, 1340]], 'jordklotet'), ...all([[-2401.5, 1327]], 'eskulapius'), [-2386.5, 1299.5, 'bakery']], LOOKS);
}
