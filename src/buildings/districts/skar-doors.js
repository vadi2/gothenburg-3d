// Skår north of z 1700: where the doors are.
// Villas on a slope with their street on the lower side: there the lowest floor is a real one, with a door at the foot of the slope,
// instead of a high foot of stone (`under` in ../extrude.js); towards the garden the slope covers it. Listed are the houses whose ground falls by about 2 m or more
// from corner to corner, with the nearest street in the lower part of that: docs/reference/skar-north.md.
import FLOORS from './floors-skar-north.js';
import { PLAIN } from '../styles.js';
import { houseAt } from './settle.js';

// Each keeps the look that its district gave it, but for one garage: its gate is on the street corner in the north-east, by the aerial photo of 2025; the game looked for the nearest street, across the lawn.
export const LOOKS = { skarCornerGarage: { style: PLAIN, plain: 1, walls: ['#d8d2c4'], roof: 'flat', felt: '#7f868d', cap: '#6c7072', gates: [0.86, 0.5] } };
const GARAGE = [2240, 1299];

// [x, z of the middle]
const LOW_STREET = [
  [1900, 1464], [1906, 1484], [1927, 1555], [1930, 1531], [1950, 1450], [1956, 1470],
  [1964, 1550], [1973, 1574], [1998, 1433], [2070, 1201], [2079, 1228], [2094, 1523], [2102, 1024], [2129, 938], [2136, 961], [2137, 980],
  [2139, 914], [2141, 1023], [2141, 1004], [2144, 1042], [2151, 1060], [2155, 1079], [2157, 1116], [2166, 1095],
  [2178, 1405], [2185, 1118], [2186, 1423], [2187, 904], [2192, 922], [2208, 1113], [2209, 1434], [2263, 951], [2263, 1105], [2271, 1141],
  [2272, 976], [2275, 898], [2283, 898], [2284, 1066], [2294, 1084], [2301, 1117], [2310, 916], [2314, 1097], [2323, 1262], [2326, 1653],
  [2328, 1127], [2328, 1631], [2336, 1323], [2337, 1333], [2340, 1352], [2342, 1371], [2345, 1390], [2350, 1412], [2357, 1432], [2367, 1454], [2370, 1505],
  [2377, 1526], [2383, 1548], [2390, 1570], [2393, 1601], [2394, 995], [2403, 1397], [2405, 1403], [2409, 1417], [2411, 1422], [2430, 1044],
  [2431, 1049], [2433, 1055], [2436, 1436], [2455, 1386], [2456, 1408], [2456, 1415], [2456, 1432], [2456, 1480], [2462, 1668], [2497, 1554],
  [2507, 1531], [2532, 1520], [2539, 1498], [2539, 1559], [2556, 1104], [2561, 915], [2571, 1532], [2576, 1566], [2581, 1597],
  [2586, 1621], [2590, 1646], [2594, 1670], [2603, 1341], [2605, 1698], [2609, 1206], [2616, 912], [2616, 1257], [2618, 1363], [2621, 1275],
  [2627, 1295], [2628, 1380], [2632, 1315], [2633, 980], [2638, 1397], [2638, 1553], [2642, 1334], [2650, 1413], [2656, 1509],
  [2656, 1606], [2662, 1430], [2665, 1539], [2665, 1693], [2673, 1447], [2681, 1465], [2682, 1563], [2687, 1585],
];

// Of these: the game's ground lies 1 to 3 m lower at the street than the city's height model has it. One floor of 3 m stands on stone here, or they would get two floors that the houses don't have.
const DEEP = [[2586, 1621], [2357, 1432], [2342, 1371], [2141, 1004], [2632, 1315], [2627, 1295]];

// Doors that would open onto the house next door, a garage, a surveyed garden wall, a bed or a fence: x, z of the house's middle, x, z of the door that it does not get (`noDoor` in
// ../extrude.js). It has or gets one elsewhere.
const NO_DOOR = [[2443, 1110, 2442, 1105], [2068, 1433, 2065, 1431], [2233, 1245, 2239, 1243], [2480, 1369, 2476, 1364], [2416, 1108, 2421, 1106], [2574, 1207, 2578, 1212],
  [2151, 1060, 2143, 1058.8], // the round bay stands there
  [-1008, 2713, -1011.5, 2709], // the Botanical Garden's hut under plants, behind a hedge (T60)
  [236, -1469, 217.3, -1436.1], // Ringön's stone yard: pallets of stone stand against that wall
  [-379, 588, -383.1, 601.7]]; // a gable on the edge of a terrace, with the surveyed railing before it

export function settle(buildings) {
  for (const b of buildings) {
    if (b.mh) continue;
    if (houseAt([GARAGE], b.r[0])) { b.look = 'skarCornerGarage'; b.g = 1; } // its height is a guess; without g no low building gets doors, see isLow() in ../classify.js
    if (houseAt(LOW_STREET, b.r[0])) b.under = houseAt(DEEP, b.r[0]) ? 3 : true;
    const floor = houseAt(FLOORS, b.r[0]); // the ground floor as surveyed: they stood too low in the slope
    if (floor) b.floor = floor[2];
    const spot = houseAt(NO_DOOR, b.r[0]);
    if (spot) b.noDoor = spot.slice(2);
  }
  return 0; // counted where they got their look
}
