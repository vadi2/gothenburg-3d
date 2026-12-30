// Three yards on Ringön as the city's aerial photo of 2025 shows them (T36): the concrete works by the tram depot, the stone yard on Stenkolsgatan, and the yard of scaffolding by the river.
// Rows and heaps stand to about a metre; how high they are was judged from their shadows, what lies in a stack is assumed.
// The works themselves: features/landmarks/concrete-works.js; heaps, walls, lorries: features/ringon-yards.js; the goods: features/terrain-yards.js. See docs/reference/ringon-works.md.

/** From a to b in n places. */
const row = ([ax, az], [bx, bz], n) => Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) : 0.5; return [ax + (bx - ax) * t, az + (bz - az) * t].map((v) => Math.round(v * 10) / 10); });

/** Yards laid out here: features/terrain-yards.js invents nothing in them, traffic/parked.js no cars. */
export const WORKS = [
  [[322, -1853], [354, -1867], [375, -1870], [379, -1848], [387, -1829], [395, -1806], [386, -1782], [344, -1782], [337, -1808], [340, -1830], [331, -1833]],
  [[100, -1306], [113, -1323], [130, -1331], [146, -1334], [166, -1319], [184, -1306], [201, -1280], [199, -1255], [186, -1250], [168, -1245], [150, -1262], [128, -1284], [108, -1289]],
  [[919, -1698], [933, -1702], [948, -1716], [964, -1727], [976, -1722], [1006, -1725], [1020, -1731], [1040, -1713], [1041, -1678], [1026, -1671], [1008, -1660], [984, -1646], [968, -1640], [919, -1640]],
].map((r) => r.flat());

/** What the ground is made of there, for features/pitches.js: cement dust, stone dust, grey asphalt. */
export const YARD_GROUND = [['palestone', WORKS[0]], ['pale', WORKS[1]], ['slab', WORKS[2]]].map(([surface, r]) => [surface, r.reduce((out, v, i) => (i % 2 ? out : [...out, [v, r[i + 1]]]), [])]);

const LONG = [1, 1, 1.95], EN = 2.09, SE = 0.5; // a container of 40 feet; long side to the east-north-east, and square to that
const GREY = ['grey', 'pale', 'slate', 'pale', 'grey'];

/** As GOODS in brunnsbo-works.js. */
export const GOODS = [
  // The stone yard: pallets of stone along the fence to the street, in rows that thin out to the south
  ['stones', SE, null, 1, null, ...row([184.6, -1300.6], [199, -1279.6], 15)],
  ['stones', SE, null, 1, null, ...row([183, -1298.6], [197.2, -1277.6], 14)],
  ['stones', EN, null, 1, null, ...row([182.6, -1293.6], [194.6, -1275.8], 11)],
  ['stones', EN, null, 1, null, ...row([186, -1284.6], [193.4, -1273], 6)],
  ['stones', EN, null, 1, null, ...row([192.6, -1272.4], [198, -1262.6], 6)], ['stones', EN, null, 1, null, ...row([195, -1273.4], [200, -1264], 5)],
  ['stones', EN, null, 1, null, ...row([166.6, -1283.6], [171.2, -1286.4], 4)], ['stones', EN, null, 1, null, ...row([167.6, -1281.8], [172, -1284.6], 4)],
  ['stones', EN, null, 1, null, ...row([168, -1262.6], [170.4, -1260.4], 3)],
  ['container', SE, ['orange', 'pale'], 1, null, [103.4, -1320.6], [106.2, -1316.2]],
  // The yard of scaffolding: racks and stacks of steel in rows, with lanes between them
  ['timber', EN, GREY, 1, null, ...row([921.5, -1674], [929, -1655], 12)],
  ['timber', EN, ['pale', 'grey', 'grey'], 1, null, ...row([931.5, -1690], [941, -1671], 12)],
  ['timber', EN, ['pale', 'white', 'grey', 'pale'], 1, null, ...row([936.6, -1694], [949, -1674], 14)],
  ['pallets', EN, null, 1, null, ...row([949.4, -1688.6], [954.6, -1678.4], 7)],
  ['pallets', EN, null, 1, null, ...row([951, -1711], [962.6, -1688.6], 14)],
  ['timber', SE, GREY, 1, null, ...row([926, -1685.4], [933, -1689.4], 5), ...row([942.4, -1697.4], [948, -1700.6], 4)],
  ['timber', SE, ['grey', 'slate', 'pale'], 1, [1, 0.7, 1], ...row([974.6, -1699.4], [995, -1710.4], 13)],
  ['timber', EN, ['pale', 'grey', 'grey'], 1, null, ...row([998.6, -1711], [1010, -1691], 13)],
  ['timber', SE, GREY, 1, null, ...row([980.6, -1690.4], [989.6, -1697.6], 5)],
  ['timber', SE, ['pale', 'grey', 'white', 'grey'], 1, null, ...row([987, -1684], [1000.4, -1693.4], 10)],
  ['timber', SE, GREY, 1, null, ...row([984.6, -1674.6], [1010, -1687], 16)], ['pallets', SE, null, 1, null, ...row([985.4, -1671], [1011, -1683.4], 17)],
  ['timber', EN, ['pale', 'white', 'pale'], 1, null, ...row([972, -1682.6], [978.4, -1675.6], 6), ...row([968.4, -1680.6], [974.6, -1673.4], 6)],
  ['timber', SE, GREY, 1, null, ...row([930, -1661.6], [961.6, -1678.8], 19)], ['timber', SE, ['grey', 'pale', 'slate'], 1, null, ...row([941.6, -1664], [964.4, -1676], 13)],
  ['pallets', SE, null, 1, null, ...row([950, -1664.4], [966.4, -1672.6], 10)],
  ['timber', EN, GREY, 1, null, ...row([971.6, -1667.6], [977, -1660.4], 6), ...row([979.4, -1667], [983.4, -1661.6], 4)],
  ['timber', SE, ['pale', 'grey', 'grey', 'white'], 1, null, ...row([931, -1649.6], [961, -1665], 16)], ['timber', SE, GREY, 1, null, ...row([932.6, -1645.4], [963, -1661], 16)],
  ['pallets', SE, null, 1, null, ...row([941, -1645], [962, -1656], 12)],
  ['timber', SE, ['slate', 'grey', 'pale', 'rust'], 1, null, ...row([971.6, -1644.6], [1006.4, -1662.6], 20)], ['pallets', SE, null, 1, null, ...row([983, -1654.4], [1007, -1666.4], 14)],
  ['timber', SE, ['rust', 'grey', 'grey'], 1, null, ...row([1010, -1668.4], [1018.6, -1674], 6)],
  ['container', SE, ['blue'], 1, null, [1024, -1677.2]], ['container', SE, ['blue', 'blue', 'slate'], 1, LONG, [1037.4, -1685.6], [1038.6, -1682]],
  ['skip', SE, ['blue', 'blue', 'orange'], 1, null, [1024.4, -1690.8], [1029.2, -1688], [1023.6, -1686.4]],
  ['container', EN, ['yellow', 'white'], 1, null, [1018.4, -1697.6], [1019.8, -1695.2]],
  ['pallets', SE, null, 1, null, ...row([1003.4, -1722], [1009.4, -1719.2], 5), ...row([1004.4, -1719.6], [1010, -1717], 5)],
  ['timber', 1.8, ['red', 'red'], 1, null, [969.6, -1724.2], [975, -1722.6]],
];

/** Heaps of setts and kerbstones between the low walls: x, z, half length, half width, height, turn in degrees, what of. */
export const HEAPS = [
  [130.6, -1289.6, 12.4, 3, 2.3, 34, 'setts'], [136.2, -1284.6, 12.2, 3.2, 2.4, 33, 'setts'], [143.6, -1279, 9.8, 3, 2.1, 31, 'setts'],
  [160.8, -1291.4, 11, 3.6, 2.5, 30, 'setts'], [160, -1281.2, 8, 2.6, 2, 32, 'setts'], [165.2, -1275.2, 8.4, 2.6, 1.9, 34, 'setts'], [169.6, -1270.4, 8.8, 2.8, 2, 32, 'setts'],
  [151, -1266.6, 8.2, 2.7, 2, 33, 'setts'], [154.4, -1261.6, 8, 2.6, 1.8, 32, 'setts'],
  [111.4, -1313.4, 5.2, 3.2, 1.4, 33, 'setts'], [118.6, -1318.6, 4.2, 3, 1.5, 33, 'setts'], [130.4, -1305.6, 6.4, 2, 1.5, 36, 'setts'],
  [123.4, -1321.4, 3.4, 2.8, 2.2, 0, 'grit'], [131.6, -1301.4, 6, 2, 1.1, 34, 'grit'], [115.2, -1286.6, 3.2, 2.4, 1.2, 20, 'grit'], [155.4, -1255.4, 3, 2.6, 1.4, 0, 'grit'],
];

/** Low walls of concrete, points in m: those the map does not have (west of x 150 its edges end). */
export const WALLS = [
  [[101, -1308.6], [113, -1320.2]], [[105.2, -1303], [113.8, -1308.4]], [[111.2, -1300.4], [123, -1308.8]], [[115, -1296.6], [133.2, -1310.6]], [[111.6, -1288.4], [136.2, -1306.2]],
  [[128.6, -1320], [145, -1293.8], [149.6, -1286.6]], [[120.8, -1279], [142.4, -1294.6]], [[129.6, -1273.2], [149.4, -1286.8]], [[134.4, -1267.8], [141.4, -1271.4]], [[138.6, -1261.8], [150, -1269]],
];

/** Lorries that carry concrete: x, z, which way the cab looks (degrees counter-clockwise from east), the colour of the drum. */
const SKY = '#4aa3bf', WHITE = '#d5d8d6';
export const MIXERS = [
  [333.8, -1835.4, 18, SKY], [334.4, -1814, -72, SKY], [354.5, -1850.8, 200, SKY], [367.6, -1851, -72, SKY], [371.2, -1852.4, -70, WHITE], [374.8, -1853.4, -73, SKY],
  [370.6, -1827.6, 21, SKY], [372.2, -1823, 20, WHITE], [367.6, -1792, -75, WHITE], [371.8, -1790.6, -75, WHITE], [383.7, -1795.5, -68, SKY], [386.6, -1801, -68, WHITE],
];

/** The two long blue trailers beside the white hall: x, z, length, degrees. */
export const TRAILERS = [[150.3, -1322, 13.4, -56], [157.4, -1310.5, 10.8, -53]];

/** Blocks cast from what is left over, along the wall to the tram depot: from, to, how many. */
export const BLOCKS = [[[323, -1853.6], [352, -1864.8], 17], [[340, -1853.8], [357, -1859.6], 8]];
