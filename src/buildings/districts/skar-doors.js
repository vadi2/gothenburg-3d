// Skår north of z 1700: where the front doors are.
// Villas on a slope with their street on the lower side: there the lowest floor is a real one, with the front door at the street,
// instead of a high foot of stone (`under` in ../extrude.js); towards the garden the slope covers it. Listed are the houses whose ground falls by 2.2 m or more
// from corner to corner, with the nearest street in the lower part of that: docs/reference/skar-north.md.
import { boxMiddle, houseAt } from './settle.js';

export const LOOKS = {}; // each keeps the look that its district gave it

// [x, z of the middle]
const LOW_STREET = [
  [1840, 892], [1860, 856], [1896, 1116], [1900, 1464], [1906, 1484], [1911, 1504], [1927, 1555], [1930, 1531], [1950, 1450], [1956, 1470],
  [1964, 1550], [1973, 1574], [1998, 1433], [2070, 1201], [2079, 1228], [2094, 1523], [2102, 1024], [2129, 938], [2136, 961], [2137, 980],
  [2139, 914], [2141, 1023], [2143, 1001], [2144, 1042], [2151, 1060], [2153, 975], [2155, 1079], [2157, 1116], [2165, 913], [2166, 1095],
  [2178, 1405], [2185, 1118], [2186, 1423], [2187, 904], [2192, 922], [2208, 1113], [2209, 1434], [2263, 951], [2263, 1105], [2271, 1141],
  [2272, 976], [2275, 898], [2283, 898], [2284, 1066], [2294, 1084], [2301, 1117], [2310, 916], [2314, 1097], [2323, 1262], [2326, 1653],
  [2328, 1127], [2328, 1631], [2337, 1333], [2340, 1352], [2342, 1371], [2345, 1390], [2350, 1412], [2357, 1432], [2367, 1454], [2370, 1505],
  [2377, 1526], [2383, 1548], [2390, 1570], [2393, 1601], [2394, 995], [2403, 1397], [2405, 1403], [2409, 1417], [2411, 1422], [2430, 1044],
  [2431, 1049], [2436, 1436], [2455, 1386], [2456, 1408], [2456, 1415], [2456, 1432], [2456, 1480], [2462, 1668], [2496, 1510], [2497, 1554],
  [2507, 1531], [2532, 1520], [2537, 1539], [2539, 1498], [2539, 1559], [2556, 1104], [2561, 915], [2571, 1532], [2576, 1566], [2581, 1597],
  [2586, 1621], [2590, 1646], [2594, 1670], [2603, 1341], [2605, 1698], [2609, 1206], [2616, 912], [2616, 1257], [2618, 1363], [2621, 1275],
  [2627, 1295], [2628, 1380], [2632, 1315], [2633, 980], [2638, 1397], [2638, 1553], [2642, 1334], [2650, 1413], [2650, 1486], [2656, 1509],
  [2656, 1606], [2662, 1430], [2665, 1539], [2665, 1693], [2673, 1447], [2681, 1465], [2682, 1563], [2687, 1585], [2698, 1696], [3528, 846],
];

// Doors that would open onto the house next door, a garage, a surveyed garden wall, a bed or a fence (`noDoor` in ../extrude.js): x, z. The house gets one elsewhere.
const NO_DOOR = [[2442, 1105], [2065, 1431], [2239, 1243], [2476, 1364], [2421, 1106], [2578, 1212]];
const NEAR = 12; // m from the middle of its house to a door

export function settle(buildings) {
  for (const b of buildings) {
    if (b.mh) continue;
    if (houseAt(LOW_STREET, b.r[0])) b.under = 1;
    const [x, z] = boxMiddle(b.r[0]), spots = NO_DOOR.filter((p) => Math.hypot(p[0] - x, p[1] - z) < NEAR);
    if (spots.length) b.noDoor = spots;
  }
  return 0; // counted where they got their look
}
