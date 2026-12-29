// Ground in Slottsskogen that the map has as lawn or as narrow paths, after the city's aerial photo of 2025, to about 0.3 m: the children's zoo and its
// riding ring, and Plikta's squares and coloured rubber. Then some places in the rest of the park and one in Botaniska trädgården. And, last, a practice pitch in the east. The fences round the first two are the surveyed ones in animal-park.json.
const round = (x, z, r, n = 8) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });

/** The sand of the riding ring, up to its fence, and the gravel walk round it. */
const RING = [[-1386.8, 2507.7], [-1382.6, 2503.8], [-1380.7, 2499.3], [-1380.5, 2493.8], [-1382.8, 2487.4], [-1386.9, 2482.9], [-1393.7, 2480.2], [-1401.5, 2479.6],
  [-1406.4, 2481.6], [-1409.2, 2485.1], [-1410.8, 2490.8], [-1410.1, 2496.7], [-1407.2, 2503.5], [-1401.3, 2508.2], [-1393.8, 2509.2]];
const WALK = [[-1413.6, 2478], [-1404, 2475.4], [-1394, 2475.6], [-1385, 2478.8], [-1379.4, 2484.6], [-1376.9, 2492.6], [-1376.4, 2500], [-1377.8, 2506.4], [-1383, 2511.4],
  [-1392, 2514.6], [-1401, 2513.8], [-1409.4, 2510.4], [-1413.8, 2502], [-1415.6, 2492], [-1415.2, 2484]];
/** The red yard of the children's zoo between the pens and the fence along the way; how far it goes under the trees in the south-west is a guess. */
const ZOO = [[-1433, 2427.5], [-1431.3, 2430.1], [-1429.2, 2434.5], [-1428.1, 2439.3], [-1427.9, 2443.4], [-1428.3, 2447.6], [-1428.8, 2451.9], [-1429.7, 2455.9], [-1430.9, 2459.9],
  [-1433.2, 2464.8], [-1435, 2469], [-1434.8, 2473.8], [-1443.2, 2485.6], [-1447, 2483], [-1452, 2478], [-1452.5, 2471], [-1455, 2464], [-1453.1, 2457.6], [-1445.2, 2450],
  [-1441.3, 2445.6], [-1441.9, 2444.7], [-1436.4, 2437], [-1435, 2435.3], [-1436, 2431.5]];
/** Where the ways meet in front of it. */
const SQUARE = [[-1436, 2400], [-1427, 2398], [-1424, 2408], [-1420.6, 2417], [-1417, 2422.4], [-1409, 2424.6], [-1409, 2428.6], [-1416, 2429.6], [-1420, 2433], [-1422.4, 2440], [-1423.4, 2455],
  [-1424, 2461], [-1421, 2468], [-1414, 2475], [-1415.6, 2480.4], [-1419, 2479], [-1425, 2471.5], [-1430.4, 2470.6], [-1433, 2467], [-1432.4, 2464], [-1430.2, 2460], [-1429, 2456], [-1427.6, 2447.6],
  [-1427.2, 2443.4], [-1427.4, 2439.3], [-1428.5, 2434.4], [-1431, 2429], [-1436, 2422], [-1440, 2418.4], [-1444, 2418], [-1449, 2426], [-1449, 2434], [-1454, 2438], [-1456, 2430], [-1450, 2421], [-1444, 2409]];

/** All of Plikta's ground: pink gravel, on which the rest lies. */
const PLIKTA = [[-1259, 1915], [-1248, 1911.6], [-1247.4, 1892.6], [-1232.6, 1892.6], [-1231.6, 1907], [-1223, 1908], [-1221.4, 1917], [-1206, 1926], [-1201, 1933], [-1198.4, 1941.6], [-1199.4, 1962],
  [-1206, 1969.6], [-1214.4, 1974], [-1215.4, 1995.4], [-1232, 1995], [-1255, 1992.6], [-1257.4, 1970], [-1258.4, 1961], [-1261.4, 1957.4], [-1268, 1955], [-1267, 1939], [-1261, 1937]];
const PLIKTA_GROUND = [
  ['redgravel', PLIKTA],
  ['court', [[-1259, 1915], [-1247, 1912], [-1240, 1910.4], [-1226, 1910.4], [-1223, 1908], [-1221.4, 1911], [-1228, 1923], [-1231, 1924.6], [-1240, 1920.8], [-1252, 1918.8], [-1255, 1923], [-1257, 1930], [-1259.6, 1938], [-1261, 1937]]],
  ['stone', [[-1261, 1937], [-1259.6, 1938], [-1258.4, 1950], [-1254, 1957], [-1250.4, 1958], [-1249.4, 1964], [-1240, 1979], [-1232.4, 1993], [-1232.6, 1995], [-1255, 1992.6], [-1256.4, 1970], [-1257.4, 1961], [-1261.4, 1957.4], [-1268, 1955], [-1267, 1939]]],
  ['stone', round(-1233.6, 1915.9, 4.7, 14)], ['grit', round(-1236, 1914.2, 0.8)], ['grit', round(-1231.4, 1914, 0.8)], ['grit', round(-1233.5, 1917.8, 0.8)], // three trampolines, level with the ground
  ['mist', [[-1253.4, 1920], [-1244, 1920.6], [-1232.4, 1925], [-1231, 1931], [-1237, 1929.4], [-1247, 1929.6], [-1248, 1935.4], [-1251, 1936], [-1253, 1930]]],
  ['sky', [[-1249.8, 1920.4], [-1246.4, 1920.6], [-1246.6, 1926], [-1247.6, 1929.4], [-1249.8, 1929]]],
  ['slab', [[-1226, 1919.4], [-1215, 1921.4], [-1206, 1926.6], [-1201, 1933], [-1198.6, 1941], [-1209, 1936.4], [-1218, 1931], [-1225, 1926]]],
];

/** A practice pitch beyond the eastern edge of the mapped city: its turf, the gravel bank above it and the car park. Its sand court: pipeline/far_pitches.py. */
const PRACTICE = [
  ['pale', [[3972, 3122], [3971.4, 3116], [3980, 3104], [3983, 3092], [3988, 3091], [3996, 3093], [4018, 3107], [4032, 3115], [4036, 3120], [4032, 3128], [4028, 3137], [4022, 3145], [4012, 3154], [4010, 3150], [4014, 3142], [4016.4, 3131], [4019.8, 3127.6], [3984.5, 3106.5], [3980, 3112], [3976, 3120.6]]],
  ['turf', [[3984.5, 3106.5], [4019.8, 3127.6], [4016.4, 3131], [4014.4, 3136], [4013.8, 3142], [4011.4, 3148], [4008.6, 3148.6], [3973, 3123], [3977, 3120], [3980, 3112]]],
  ['slab', [[4008, 3150], [4011, 3150], [4011.4, 3160], [4020, 3161], [4034, 3168], [4040, 3172], [4039, 3184], [4006, 3182], [4008, 3164]]],
];

/** The deer pen's flat part, trodden bare; the gravel pitch by the brook on Stora mattan; the fenced black court by Slottsskogsvallen (what is played there is not known); and the
 *  turf round the small pitch beside Majvallen's big one, which fills the corner up to the fence. */
const DEER = [[-1689, 2194], [-1684, 2191], [-1676, 2187.5], [-1661.7, 2187], [-1650, 2188], [-1645, 2191.7], [-1640, 2195], [-1646.7, 2200.8], [-1640.4, 2206.7], [-1639.6, 2213.3], [-1643, 2218], [-1650, 2220.8], [-1655, 2225],
  [-1661.7, 2221.7], [-1668.3, 2224], [-1673.3, 2220], [-1675.8, 2214], [-1675, 2208.4], [-1680, 2209], [-1684, 2201.7]];
const STORA = [[-1219.6, 2507.5], [-1205, 2500.7], [-1202.9, 2501.1], [-1200, 2507.9], [-1197.1, 2515.7], [-1192.9, 2525.7], [-1192.3, 2529.3], [-1200, 2533.9], [-1210.7, 2539.3], [-1212.5, 2535.7], [-1215, 2522.9], [-1217.9, 2512.1]];
const COURT = [[-1709.6, 3128.6], [-1688.2, 3158.8], [-1717, 3179.4], [-1738.6, 3149.3]];
const CORNER = [[-1778, 1924], [-1766.7, 1926], [-1750, 1930.7], [-1747.6, 1934], [-1741.3, 1972], [-1738.7, 1978.7], [-1750.7, 1985.3], [-1764.7, 1990.7], [-1768.4, 1988]];

<<<<<<< HEAD
/** The pale concrete channel round Plikta's southern side, down to the brook. The map's stream runs on under it, hidden by the playground's gravel as far as x -1214. */
=======
/** The pale concrete channel round Plikta's southern side, down to the brook. The map's stream runs on under it, hidden by the playground's gravel. */
>>>>>>> origin/main
const CHANNEL = [[-1248.4, 1961.6], [-1245.4, 1963.3], [-1242, 1963.6], [-1238, 1967.4], [-1234, 1970.6], [-1229, 1973.2], [-1224, 1974.9], [-1218, 1975.6], [-1213.5, 1975.4], [-1210, 1973.6], [-1206, 1971.9]];
const band = (line, half) => { // one side of the line there, and the other back
  const side = (s) => line.map(([x, z], i) => { const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) / half; return [x - (s * (b[1] - a[1])) / l, z + (s * (b[0] - a[0])) / l]; });
  return [...side(1), ...side(-1).reverse()];
};

/** Botaniska trädgården, between the wood and the glasshouses: a bed of gravel in the lawn, and a terrace south of it, inside the surveyed fence. */
const HERBS = [[-648, 2741], [-643.4, 2740], [-641.6, 2745], [-642, 2750.6], [-645.6, 2750.6], [-648, 2746.6]];
const TERRACE = [[-644.8, 2764.8], [-637.4, 2764.1], [-637.8, 2769], [-639, 2774.4], [-643, 2775], [-649.4, 2770.4], [-647.6, 2768.4]];

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. */
export const SLOTTSSKOGEN_GROUND = [['slab', SQUARE], ['redgravel', ZOO], ['gravel', WALK], ['dust', RING], ['trodden', DEER], ['redgravel', STORA], ['slate', COURT], ['paleturf', CORNER], ...PLIKTA_GROUND, ['palestone', band(CHANNEL, 0.7)], ['redgravel', HERBS], ['gravel', TERRACE], ...PRACTICE];
