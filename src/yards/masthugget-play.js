// Four playgrounds in Masthugget and Majorna and the garden on the terrace behind Bangatan's long brown house (T39), after the city's aerial photo of 2025 (CC0), to about half a metre.
// Seen from above only: which sort a thing on the sand is, is often a guess.
import { placesOf } from './skar-play.js';
import { FERRY_GROUND } from './majorna-ferry.js';
import { FREIGHT_GROUND } from './majorna-freight.js';
import { SANDARNA_GROUND, SANDARNA_KEPT } from './sandarna-yards.js';
import { NURSERY_YARD_GROUND, NURSERY_YARD_KEPT, nurseryYardPlay } from './majorna-nurseries.js';
import { SCHOOL_YARD_GROUND, SCHOOL_YARD_KEPT, schoolYardPlay } from './majorna-school-yards.js';

// The square maze of hedges in the park west of Bangatan: a point `u` metres along its north-western side from the western corner, and `v` in from it.
const [MX, MZ] = [-2049.6, 1109], [UX, UZ] = [0.82, -0.572], WIDE = 11.2, DEEP = 8.6;
const maze = (u, v) => [MX + UX * u - UZ * v, MZ + UZ * u + UX * v];

const COURT_PIT = [[-1935, 1262], [-1931, 1259.6], [-1926.4, 1259.4], [-1923, 1261.4], [-1920, 1266], [-1917.8, 1271], [-1918.2, 1276.6], [-1921.4, 1279.4], [-1926.2, 1280.6], [-1929, 1278], [-1930.4, 1273.6], [-1934.4, 1268.8], [-1935.6, 1265]];

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. */
export const MASTHUGGET_PLAY_GROUND = [
  // the park west of Bangatan
  ['gravel', [[-2051, 1108.6], [-2044.8, 1118.6], [-2039, 1117], [-2033, 1111.4], [-2034, 1104], [-2040, 1100.8]]],
  ['gravel', [[-2034.4, 1104.6], [-2025, 1106], [-2026.4, 1110], [-2022, 1114], [-2018.6, 1117], [-2015.6, 1121], [-2011.6, 1122.4], [-2011, 1125.6], [-2014, 1129.6], [-2019, 1132.6], [-2027, 1133.4], [-2034, 1131.6], [-2040, 1128.6], [-2043.2, 1123.4], [-2043, 1118.6], [-2040, 1116], [-2035.4, 1113.4], [-2034.6, 1110]]],
  ['sand', [[-2027.4, 1118.6], [-2020.4, 1118.4], [-2015.8, 1124.6], [-2018.6, 1126], [-2018.8, 1130.4], [-2023, 1132.4], [-2027.6, 1132.6]]],
  ['sand', [maze(-0.6, -0.6), maze(WIDE + 0.6, -0.6), maze(WIDE + 0.6, DEEP + 0.6), maze(-0.6, DEEP + 0.6)]],
  // the school at Masthuggsterrassen
  ['gravel', [[-1599.4, 1157], [-1588, 1151.4], [-1580.4, 1165], [-1569.4, 1157.2], [-1565.8, 1158], [-1563.6, 1163], [-1570, 1172], [-1566, 1197], [-1584, 1203.4], [-1585.6, 1190], [-1589.4, 1176], [-1595, 1169.4]]],
  // between the long house and the towers at -1925, 1274: asphalt with beds of grass, a pit in a hedge
  ['asphalt', [[-1948, 1246], [-1938, 1254.6], [-1929, 1252], [-1919.6, 1247.4], [-1917.8, 1256], [-1914.4, 1261.4], [-1909.6, 1263], [-1911.2, 1270], [-1910.4, 1276], [-1909.4, 1300], [-1912, 1306], [-1920.4, 1303], [-1935, 1282], [-1948.6, 1258]]],
  ['grass', [[-1916.6, 1286.6], [-1912.6, 1287.4], [-1911, 1290.6], [-1910.8, 1304.4], [-1914, 1306], [-1920.8, 1299], [-1922.2, 1294.6], [-1920.6, 1289.4]]],
  ['sand', COURT_PIT],
  // the school at Fjällgatan
  ['schoolasphalt', [[-1656.6, 1402.8], [-1648, 1399], [-1632, 1398], [-1631, 1410.6], [-1617.4, 1411], [-1615.6, 1420.4], [-1630, 1421.6], [-1646, 1417.6], [-1656, 1409.6]]],
  ['gravel', [[-1656.6, 1409.8], [-1646, 1417.8], [-1630, 1421.8], [-1624.6, 1421.4], [-1624.6, 1434], [-1645, 1434.4], [-1655, 1427], [-1663, 1414]]],
  ['paved', [[-1648.6, 1399], [-1632.2, 1398], [-1632, 1409.4], [-1646, 1410], [-1648.6, 1404]]],
  ['mint', [[-1637.4, 1399.4], [-1632.4, 1399], [-1631.4, 1410], [-1637, 1417], [-1646, 1417.4], [-1646, 1409.4], [-1637.4, 1409]]],
  // the terrace behind Bangatan
  ['asphalt', [[-1840.6, 1193], [-1822.4, 1191], [-1820.6, 1206], [-1819, 1226], [-1814, 1240], [-1811.6, 1262], [-1824, 1267.6]]],
  ...SCHOOL_YARD_GROUND, ...NURSERY_YARD_GROUND, ...SANDARNA_GROUND, ...FERRY_GROUND, ...FREIGHT_GROUND, // by the ferry, and the freight quay
];

/** What the invented bushes and people keep out of. */
export const MASTHUGGET_PLAY_KEPT = [MASTHUGGET_PLAY_GROUND[1][1], COURT_PIT, MASTHUGGET_PLAY_GROUND[3][1], ...SCHOOL_YARD_KEPT, ...NURSERY_YARD_KEPT, ...SANDARNA_KEPT];

/** [x, z, how far they reach, [[sort, x, z, rot, luck, paint]]], see play-models.js. */
const PLACES = [
  [-2030, 1119, 22, [
    ['swings', -2037.6, 1118.4, 1.4, 0.2, 3], ['swings', -2036.8, 1124, 1.4, 0.7, 3], ['tower', -2020.4, 1121.8, 0.9, 0.6, 3], ['pyramid', -2024.6, 1126.6, 0.2, 0.4, 3], ['logs', -2031.6, 1108.6, 1, 0.5, 3],
    ['greenTable', -2046, 1128, 0.3, 0.4, 3], ['greenTable', -2012.6, 1134.6, 1, 0.7, 3],
  ]],
  [-1582, 1176, 32, [
    ['rocker', -1587.4, 1160, 0.5, 0.4, 0], ['rocker', -1591.6, 1159.4, 1.2, 0.8, 1], ['greenTable', -1588.6, 1164, 1.2, 0.3, 3], ['swings', -1584.6, 1172.6, 0.4, 0.4, 1], ['tower', -1579, 1183.4, 0.3, 0.6, 1], ['logs', -1577, 1194, 0.6, 0.6, 3],
  ]],
  [-1926, 1270, 14, [['tower', -1928.8, 1264.8, 0.1, 0.5, 3], ['nest', -1922.8, 1275.4, 0.2, 0.5, 3]]],
  [-1640, 1408, 14, [['greenTable', -1645.4, 1401.4, 0.1, 0.3, 3], ['greenTable', -1645.4, 1405, 0.1, 0.8, 3], ['logs', -1641.4, 1413, 0.4, 0.6, 3]]],
];
export const masthuggetPlay = (ctx) => [...placesOf(ctx, PLACES), ...schoolYardPlay(ctx), ...nurseryYardPlay(ctx)];

// The maze: the hedge round it off the photo; within it most of the lines that the city's survey has as railings (yards/surveyed-edges.js leaves them to this), and two more that the photo shows.
const ROUND_MAZE = [[0, 0, WIDE, 0], [WIDE, 0, WIDE, DEEP], [0, 0, 0, DEEP], [0, DEEP, 6.7, DEEP], [8.3, DEEP, WIDE, DEEP]]; // [u, v, u, v]; the way in lies between two low walls of the survey
const IN_MAZE = [
  [[-2041.8, 1105.3], [-2041.2, 1106.2]], [[-2041, 1111.5], [-2044.9, 1108.6], [-2045.9, 1109.3], [-2046.4, 1108.4], [-2048.5, 1109.8]], [[-2040.4, 1107.1], [-2041.8, 1107.7], [-2042.2, 1106.7], [-2043.9, 1107.8]],
  [[-2040.2, 1105.9], [-2038.1, 1109.6], [-2040.4, 1111.1]], [[-2047, 1111], [-2044.2, 1113.2], [-2042.2, 1112.6]], [[-2045.6, 1110.8], [-2043.6, 1111.8]],
];
/** [x0, z0, x1, z1] */
export const MAZE_BOX = [-2050, 1103, -2036.5, 1114.5];
const line = (a, b, wide, h, kind = 'shrubs') => ({ a, b, wide, h, kind });
const bed = (x, z, long = 3) => line([x - long / 2, z], [x + long / 2, z], 2.6, 1.2);
const round = COURT_PIT.map((p, i) => [p, COURT_PIT[(i + 1) % COURT_PIT.length]]);
const outward = ([x, z], d = 1.1) => { const l = Math.hypot(x + 1926.5, z - 1270); return [x + ((x + 1926.5) / l) * d, z + ((z - 1270) / l) * d]; };

/** Hedges and bushes, which yards.js plants: from, to, how wide and how high, m. */
export const MASTHUGGET_PLAY_HEDGES = [
  ...ROUND_MAZE.map(([a, b, c, d]) => line(maze(a, b), maze(c, d), 0.55, 1.15, 'hedge')),
  ...IN_MAZE.flatMap((way) => way.slice(1).map((b, i) => line(way[i], b, 0.5, 1, 'hedge'))),
  ...round.filter((_, i) => i !== 0 && i !== 8).map(([a, b]) => line(outward(a), outward(b), 1.7, 1.15)), // open in the north-west and the south
  ...[[-1834, 1192.6], [-1834, 1197.6], [-1833, 1203.8], [-1829, 1210.6], [-1823.6, 1212, 3.4], [-1827.4, 1217.4], [-1822, 1221], [-1825.4, 1225, 3.6], [-1821.4, 1238.4, 4], [-1816, 1247.4, 3.6], [-1823, 1252.6, 3.6], [-1821, 1264, 3.6]].map((p) => bed(...p)),
  line([-1587, 1168], [-1582, 1165.6], 1.2, 0.9),
];
