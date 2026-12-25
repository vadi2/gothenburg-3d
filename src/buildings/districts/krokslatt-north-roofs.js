// Krokslätt north of z 2300: roofs of houses that have their walls from another table, which gave all of them one of five colours. Colour and shape read house by house
// off the city's aerial photo of 2025, docs/reference/krokslatt-north.md.
import { boxMiddle } from './settle.js';

export const LOOKS = {}; // only roofs

// [x, z of the middle of the house in metres, east and south, colour, gables and dormers in the words of gables.js]
export const ROOFS = [
  // Villas between Eklandagatan and Gibraltargatan's slope
  [1356, 1970, '#a09890'], [1341, 1996, '#988880'], [1370, 2005, '#b08868'], [1335, 2019, '#c88860'], [1327, 2040, '#c09878'], [1379, 2036, '#887878'], [1357, 2048, '#a88868'],
  [1340, 2057, '#c89070', 'U@0:4.5'], [1319, 2062, '#888880'], [1313, 2094, '#c8a090'], [1363, 2078, '#c09088', 'Hip U@0:3'], [1384, 2071, '#b87060'], [1389, 2088, '#b89890'],
  [1297, 2108, '#c88860', 'D@1:4'], [1346, 2112, '#c8d0d0', 'Hip D@0:4'], [1307, 2141, '#c89070'], [1328, 2136, '#d8a888'], [1375, 2131, '#d0a090'], [1382, 2154, '#b89890'],
  [1337, 2160, '#e0a898'], [1360, 2162, '#c09888', 'Hip U@-3:4 U@3:4'], [1316, 2170, '#787880'], [1350, 2196, '#d8b090'], [1369, 2187, '#b09088', 'Hip U@0:3'],
  [1391, 2182, '#b09890', 'u@-2:2.4 u@2:2.4'], [1331, 2209, '#b8b0a8'], [1380, 2223, '#485060'], [1340, 2237, '#a89088'], [1343, 2258, '#d8b090'], [1365, 2252, '#c88480'],
  [1407, 2263, '#888070'], [1435, 2278, '#909090'], [1346, 2280, '#b88868', 'U@0:5 D@0:5'], [1400, 2120, '#d0a890'], [1403, 2146, '#b09890'], [1450, 2138, '#c8a090', 'u@-1:4.8'], [1415, 2175, '#c89070'],
  [1447, 2165, '#b07068'], [1465, 2157, '#b08870'], [1443, 2094, '#b89890', 'D@0:4'],
  // Along the street down to the works: tall narrow houses with small red dormers
  [1412, 2027, '#b07860', 'ud@8:2.4 ud@1:2.4 ud@-7:2.4'], [1464, 2010, '#b08070', 'u@-3:2.4 d@-3:2.4'], [1491, 2001, '#a08070', 'ud@-1:1.2 ud@-6:1.2'], [1513, 1992, '#b08870'],
  [1443, 2027, '#d8b098'], [1465, 2051, '#b07c70'], [1485, 2045, '#b09088', 'ud@2:2.4'], [1441, 2060, '#b88060'],
  // The slabs down the slope from Eklandagatan
  [1314, 1923, '#b09890'], [1304, 1956, '#b09890'], [1293, 1990, '#b8a098'], [1282, 2023, '#d8a898', 'u@-15:7.2 u@5:4.8 u@15.5:4.8'], [1271, 2056, '#b89890'], [1238, 2092, '#b08070'], [1220, 2148, '#b88878'],
  [1199, 2215, '#b88870'], [1241, 1807, '#907868'],
  // The row down Eklandagatan towards the hill: red towards the garden, dormers towards the street
  [1322, 1467, '#b88868', 'u@-9:1.2 u@-3:2.4 u@3:2.4 u@9:1.2 d@-8:2.4 d@-2:3.6 d@4:3.6 d@9:2.4'], [1334, 1487, '#a87068', 'u@-7.5:1.2 u@-5:1.2 u@3:1.2 u@6:1.2'],
  [1344, 1506, '#a87870', 'u@-5:1.2 u@4.5:1.2'], [1355, 1524, '#986868', 'u@-8.5:2.4 u@-5:2.4 u@-1.5:2.4 u@3:2.4 u@6.5:2.4 d@-2:7.2 d@7:3.6'], [1364, 1544, '#c09080', 'u@-7:2.4 u@-2:2.4 d@-7:2.4'],
  // Slabs and flats further down
  [1422, 1911, '#d8d8d8'], [1458, 1952, '#d8d8d0'],
  [1567, 1896, '#c08a68', 'Hip u@-28:1.2 u@-24:1.2 u@-20:1.2 u@-16:1.2 u@-12:1.2 u@-8:1.2 u@-4:1.2 d@-29:1.2 d@-21:1.2 d@-13:1.2 d@-5:1.2 u@6:1.2 d@14:1.2'],
  [1463, 1707, '#b07c60', 'Hip U@-32:4.5 U@-18:4 U@-1:4 U@16:4 D@-25:6 D@-14:6 D@2:5 D@18:5 D@35:5'],
  [1427, 1726, '#d0a080'], [1563, 2007, '#b88878'], [1543, 2017, '#c89880'], [1582, 2048, '#887068'],
  // The house in the middle of Olofshöjd: brown sheet among the orange tiles of the homes
  [1468, 2191, '#887c7c'], [1487, 2197, '#807070'],
];

/** Sets the roofs; it goes after the tables that give the houses their looks. Returns 0: no house gets a look here. */
export function settle(buildings) {
  const roofs = new Map(ROOFS.map(([x, z, ...roof]) => [`${x},${z}`, roof]));
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]), roof = roofs.get(`${Math.round(x)},${Math.round(z)}`);
    if (!roof) continue;
    const [colour, gables] = roof;
    b.rc = colour;
    if (!gables) continue;
    b.gables = gables;
    b.rs = gables.includes('Hip') ? 'hipped' : 'gabled';
  }
  return 0;
}
