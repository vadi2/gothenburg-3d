// Skår north of z 1700: the tiled roofs that are plainly orange on the city's aerial photo of 2025. They keep more of that colour than the city's usual tiles
// (`clay` in ../suburbs.js); all else stays as the tables of the district say, so this one runs after them. docs/reference/skar-north.md.
import { LOOKS as ORGRYTE } from './orgryte.js';
import { LOOKS as RANGEL } from './rangeltorp.js';
import { LOOKS as SKAR } from './skar.js';
import { LOOKS as NORTH } from './skar-north.js';
import { LOOKS as BARE } from './skar-roofs.js';
import { houseAt } from './settle.js';

export const LOOKS = Object.fromEntries(Object.entries({ ...ORGRYTE, ...RANGEL, ...SKAR, ...NORTH, ...BARE }).filter(([, l]) => l.tiles).map(([name, l]) => [`${name}Clay`, { ...l, clay: [0.8, 1.45] }]));

// [x, z of the middle]
const ORANGE = [
  [1910, 1231], [1954, 1357], [1958, 1182], [1979, 1329], [1991, 1042], [1997, 1249], [2000, 1255], [2026, 1300], [2028, 1217], [2028, 1505], [2032, 1369],
  [2038, 1321], [2039, 1236], [2041, 1326], [2041, 1385], [2048, 1337], [2051, 1342], [2051, 1453], [2054, 1348], [2060, 1006], [2063, 1425], [2073, 1486],
  [2079, 1061], [2089, 1244], [2089, 1461], [2091, 1408], [2098, 1341], [2100, 1480], [2102, 1347], [2110, 1210], [2114, 1366], [2125, 1467], [2126, 1387],
  [2131, 1397], [2145, 1421], [2156, 1367], [2157, 1116], [2166, 1331], [2177, 1198], [2193, 1292], [2207, 1503], [2212, 1153], [2220, 1334], [2233, 1245],
  [2236, 1491], [2246, 1268], [2247, 1456], [2250, 1079], [2250, 1275], [2255, 1402], [2274, 1366], [2284, 1066], [2285, 1286], [2289, 1555], [2294, 1084],
  [2294, 1204], [2315, 1470], [2336, 1323], [2349, 1535], [2356, 1167], [2357, 1432], [2364, 1485], [2367, 1355], [2373, 1385], [2375, 1391], [2377, 1206],
  [2381, 1211], [2390, 1438], [2391, 1342], [2393, 1444], [2396, 1450], [2398, 1377], [2411, 1422], [2417, 1443], [2423, 1319], [2427, 1464], [2434, 1390],
  [2435, 1376], [2435, 1383], [2441, 1144], [2456, 1329], [2474, 1161], [2480, 1316], [2495, 1261], [2501, 1097], [2503, 1417], [2527, 1314], [2528, 1338],
  [2533, 1459], [2552, 1229], [2553, 1237], [2556, 980], [2556, 1004], [2556, 1104], [2556, 1344], [2563, 1484], [2590, 1274], [2598, 1312], [2598, 1385],
  [2609, 1206], [2687, 1485], [2687, 1585], [2698, 1524], [2709, 1562],
];

export function settle(buildings) {
  for (const b of buildings) if (LOOKS[`${b.look}Clay`] && houseAt(ORANGE, b.r[0])) b.look += 'Clay';
  return 0; // counted where they got their look
}
