// The playground at Värmlandsgatan's southern end, the playground on Uddevallaplatsen and the yard before Rambergskyrkan (T28), after the city's aerial photo of 2025 (CC0), to about half a metre.
// Most railings, hedges and rails round them are the city's survey (plot-edges.json). What each toy is and how high things are is a guess. Metres, x east and z south.
import { placesOf } from './skar-play.js';
import { soft } from './slottsskogen-ground.js';

/** For BESIDE in features/pitches.js; the later is seen. */
export const PARK_GROUND = [
  // Värmlandsgatan: gravel with two benches, orange-brown sand and a blue floor that lies partly on it
  ['redgravel', [[-1195, 1070.4], [-1190.2, 1072.2], [-1189, 1078], [-1186.4, 1078.4], [-1186.6, 1079.8], [-1194.6, 1080], [-1196, 1074]]],
  ['bark', soft([[-1201.6, 1087], [-1198, 1085.6], [-1194.6, 1084], [-1187, 1083.6], [-1185.2, 1088], [-1184.6, 1091], [-1186, 1094.6], [-1189, 1096.4], [-1194.8, 1094.8], [-1200.6, 1094.4]])],
  ['ballcourt', [[-1193.6, 1079.6], [-1186.6, 1079.4], [-1186.4, 1087.8], [-1193.4, 1087.7]]],
  // Uddevallaplatsen: a lawn in the north, gravel with two sandpits, a field of slabs behind its hedge
  ['redgravel', [[2370.6, -1156.4], [2390, -1153.4], [2391, -1144], [2387.4, -1128], [2378, -1126], [2367.4, -1128.4], [2366.4, -1140]]],
  ['grass', [[2371.4, -1162], [2387, -1159], [2386.6, -1155.4], [2372, -1156.6]]],
  ['playsand', [[2375, -1154.4], [2382.6, -1153], [2382.2, -1149], [2378.5, -1149.4], [2376.5, -1151]]], ['playsand', soft([[2384.6, -1152.6], [2389, -1152], [2388.8, -1148.2], [2385.4, -1148.4], [2384.4, -1150]])],
  ['pathstone', [[2380, -1143], [2389, -1141.4], [2387, -1135], [2378, -1134.6], [2378.6, -1140]]],
  // Rambergskyrkan: pinkish gravel, and a drive of asphalt from the street
  ['redgravel', [[-1668, -1442.6], [-1653, -1441], [-1647, -1440], [-1645, -1435], [-1641, -1434.6], [-1638.6, -1428], [-1638.8, -1412], [-1641, -1410], [-1649, -1419], [-1650.4, -1422], [-1656.6, -1422.4], [-1669.8, -1422.6], [-1670.2, -1429.2], [-1669, -1435.6]]],
  ['asphalt', [[-1671.4, -1435.7], [-1650, -1434], [-1650, -1427.2], [-1671.4, -1429.5]]],
];

/** The parts read off the photo: nothing is planted there by chance. */
export const PARK_KEPT = [
  [[-1196, 1068], [-1184, 1067.5], [-1181.5, 1074], [-1184.6, 1090], [-1185.6, 1096.6], [-1189, 1097.4], [-1202.4, 1095], [-1202, 1086], [-1196, 1084]],
  [[2368, -1163], [2391, -1158.6], [2392, -1143], [2388.4, -1126.6], [2376, -1124.6], [2366, -1128], [2365.4, -1146]],
  [[-1671, -1443.4], [-1645, -1440.6], [-1637.6, -1430], [-1637.8, -1410], [-1642, -1408.6], [-1671, -1420.6]],
  [[-2047, 905], [-2020, 905], [-2020, 941], [-2047, 941]], [[-2075, 920], [-2050, 920], [-2050, 950], [-2075, 950]], // the two lawns before the Maritime Museum
];

const ROWS = [
  [[2379.8, -1147], [2389.5, -1144.6], 0.7, 1.1, 'hedge'], // Uddevallaplatsen, between the sandpits and the slabs
  [[-1669.6, -1421.9], [-1660.4, -1420.8], 0.8, 0.9, 'hedge'], [[-1672.8, -1413.4], [-1674.2, -1402.4], 1.1, 1.3, 'hedge'], // Rambergskyrkan: the southern bay, the street
].map(([[ax, az], [bx, bz], wide, h, kind], i) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: (i * 0.382) % 1 }));
const BUSHES = [
  [-1657.6, -1416.6, 2.6, 2.4], [-1655, -1418.8, 3.2, 2.8], [-1652.4, -1419, 2.8, 2.4], [-1656.6, -1413.6, 2.4, 2], [-1653.8, -1415.6, 3, 2.6, 1], [-1660.6, -1416.4, 1.6, 1.3],
  [-1183.6, 1074, 2, 1.7, 1], [-1184.4, 1077, 2.2, 1.8, 1], [-1184, 1081.6, 2.2, 1.6], [-1184.4, 1085.6, 2, 1.6],
].map(([x, z, wide, h, dark], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h, luck: (i * 0.382) % 1, ...(dark && { tint: [0.12, 0.2, 0.075] }) }));
/** What seen-courts.js plants. */
export const PARK_SHRUBS = [...ROWS, ...BUSHES];

/** For placePlay(). */
export const parkPlay = (ctx) => placesOf(ctx, [
  [-1192, 1083, 22, [['tower', -1191.2, 1083.4, 0.2, 0.4, 'orange'], ['rocker', -1187.8, 1081, 0.4, 0.3, 1], ['bar', -1191, 1090.6, 0.1, 0.6, 3], ['logs', -1197, 1090.8, 0.5, 0.5, 3], ['greenBench', -1191.1, 1072.6, 1.5, 0.3, 0], ['greenBench', -1190.9, 1075.2, 1.5, 0.6, 0]]],
  [2380, -1145, 25, [['greenBench', 2376, -1157.4, 0.1, 0.3, 0], ['greenTable', 2379.2, -1157, 0.1, 0.5, 0], ['greenBench', 2382.2, -1156.4, 0.1, 0.6, 0], ['rocker', 2378.4, -1151.8, 0.5, 0.4, 0], ['rocker', 2386.6, -1150.2, 1.2, 0.7, 1],
    ['swings', 2374.4, -1145.6, 0.15, 0.4, 2], ['greenBench', 2371.6, -1137.6, 0.1, 0.7, 0], ['greenBench', 2377, -1133, 1.4, 0.2, 0]]],
]);
