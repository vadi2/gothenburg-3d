// Yards by Eklandagatan in Johanneberg and northern Krokslätt, off the city's aerial photo of 2025 (CC0), to about half a metre: the paving round the three point houses, the car park west of the slab on Meijerbergsgatan,
// the service yard behind the tall office, the path, patios and beds behind the flats, and two places laid with slabs. What lies in the shade of the office, which cars stand in pairs, and what is in the boxes is a guess.
// The asphalt is in pipeline/asphalt_yards.py, the row of cars along the slab in pipeline/krokslatt_bays.py. See docs/reference/krokslatt-north.md.
const PALE = '#a59c8a', WARM = '#9c877a', WALK = '#8f8e8a', BED = '#6c5e50';

export const COURTS = [
  // the point houses: between them, before the eastern one, and along the street
  [PALE, [[1133, 2206], [1164.5, 2183.5], [1169.5, 2176], [1177, 2173.6], [1187, 2168.5], [1188.5, 2172], [1179.5, 2178], [1176.5, 2184.5], [1162.5, 2192.5], [1151, 2200], [1146.2, 2200.6], [1136.5, 2206.2]]],
  [WARM, [[1128.5, 2203], [1133, 2206], [1137, 2210], [1153, 2237.5], [1152, 2241], [1148, 2241], [1142, 2232], [1131, 2212.5]]],
  // behind the flats at 1241,1807: a level place, two beds, the walk along the wall
  [WALK, [[1219.5, 1807.5], [1222.8, 1806.5], [1225.8, 1818], [1220.5, 1819.5]]],
  [BED, [[1223, 1803], [1231, 1801.5], [1232.5, 1809.5], [1224.4, 1811.5]]], [BED, [[1225, 1813.3], [1233, 1811.3], [1234.8, 1819], [1226.6, 1818.2]]],
  // by Olofshöjd: a grey place and a sandy one along the wall
  [WALK, [[1530.5, 2241], [1533.6, 2240.4], [1536.4, 2250.8], [1532.2, 2253.5]]], [PALE, [[1532.2, 2253.5], [1536.4, 2250.8], [1539.6, 2262], [1536.4, 2264], [1533.2, 2260]]],
];
export const PAVED = [
  [PALE, [[1682, 2204], [1685.3, 2203.6], [1686, 2207], [1682.6, 2207.6]]], // before the glass house of features/sandarna-yards.js
  [WALK, [[1237.8, 1859], [1239.4, 1859], [1240.6, 1874], [1241.2, 1889], [1242.4, 1897.5], [1240.8, 1898], [1239.5, 1889], [1239, 1874]]],
  [WALK, [[1231, 1799], [1233.4, 1798], [1239.2, 1822], [1237.2, 1823]]],
  ...[[1852.2, 1856.6], [1866.5, 1871.5], [1874.5, 1879], [1881, 1884.5], [1888.5, 1893.5]].map(([a, b]) => [PALE, [[1242.4, a], [1245, a], [1245, b], [1242.4, b]]]),
];

/** Cars that stand as they came: middle, and a point ahead. */
const cars = (dx, dz, ...at) => at.map(([x, z]) => [x, z, x + dx, z + dz, 1, 100]);
export const KERBS = [
  ...cars(0.45, 0.9, [1138.2, 1943], [1138.6, 1957.5], [1143.4, 1966]),
  ...cars(0.9, -0.4, [1149, 1981.6], [1150.2, 1984.6], [1153, 1988.8]),
  ...cars(0.8, -0.55, [1142.4, 1991.6], [1144.4, 1995.8]),
  ...cars(0.5, -0.87, [1221.5, 1945]),
];
export const GOODS = [
  ['container', 1222.6, 1950.5, 5, '#3f6f9a', 5, 2.3], ['container', 1226, 1956.5, 75, '#6f3f36', 6, 2.4], ['skip', 1223.6, 1968, 75, '#8b8f94', 4.2, 2.2],
];
