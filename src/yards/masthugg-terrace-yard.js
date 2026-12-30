// The yard between the two long houses at Masthuggsterrassen, and the paved place west of the football pitch there (T28), after the city's aerial photo of 2025 (CC0), to about half a metre: paving along
// both houses, narrow beds at their walls, thickets of shrubs behind low walls in the middle. The kerbs and walls are the city's survey (plot-edges.json). Metres, x east and z south.
import { bedRows } from './bed-rows.js';
import { OVER_ASPHALT } from './karralund-gardens.js';
import { placesOf } from './skar-play.js';

// The two walls that look into the yard: where each begins, its direction, and which way the yard lies. A point `u` metres along and `v` out from it.
const NORTH = [[-1609.7, 1139.1], [0.897, -0.442], [0.442, 0.897]], EAST = [[-1572, 1120.5], [0.443, 0.897], [-0.897, 0.443]];
const at = ([[x, z], [ax, az], [ox, oz]], u, v) => [x + ax * u + ox * v, z + az * u + oz * v];
// From one way in to the next: the beds, 0.9 m wide.
const WALL_BEDS = [[NORTH, 1.2, 10.4], [NORTH, 12.4, 28.6], [NORTH, 30.6, 38.6], [EAST, 3.4, 10.4], [EAST, 12.6, 29.6], [EAST, 31.4, 40.6]];
const bed = ([wall, from, to]) => [at(wall, from, 0.08), at(wall, to, 0.08), at(wall, to, 0.95), at(wall, from, 0.95)];

const MIDDLE = [[-1590, 1136.6], [-1584.4, 1132.2], [-1580, 1130.4], [-1573.6, 1130.4], [-1571.2, 1137.2], [-1567.6, 1147], [-1565.6, 1149.4], [-1565.2, 1153], [-1578, 1159], [-1583.4, 1147], [-1587.4, 1145.4], [-1590.4, 1139.4]];
const SEAT = [[-1577, 1146.3], [-1573.6, 1144.8], [-1570.4, 1150.8], [-1572.8, 1151.8], [-1574.6, 1148.2], [-1576.2, 1148.8]]; // between low walls
const WEST_BED = [[-1603, 1143.6], [-1592.4, 1140.6], [-1590, 1144.6], [-1600.9, 1149.6]];
const SLOPE = [[-1605.4, 1148.6], [-1600.6, 1150.2], [-1589.4, 1145.2], [-1588, 1151.2], [-1603.2, 1158.8]]; // down to the wall of the playground
const APRON = [[-1617.6, 1128.4], [-1612, 1140.8], at(NORTH, 0, 1), at(NORTH, 38.8, 1), at(EAST, 1, 1), at(EAST, 41.4, 1), [-1556.4, 1161.2], [-1560, 1153], [-1563.8, 1156.6], [-1565.2, 1153.2], [-1565.6, 1149.4], [-1567.6, 1147], [-1571.2, 1137.2],
  [-1573.6, 1130.4], [-1580, 1130.4], [-1584.4, 1132.2], [-1590, 1136.6], [-1590.4, 1139.4], [-1587.4, 1145.4], [-1579.2, 1162.2], [-1583, 1160.6], [-1587.8, 1151], [-1592.4, 1140.6], [-1603, 1143.6], [-1605.8, 1147.6], [-1609.6, 1149.4], [-1619.6, 1130.6]];

// West of the pitch: paving with three square beds in low walls and a row of shrubs at its southern edge.
// In two parts that meet at z 1200.5: pitches.js draws the ground in squares of 1200 m by the first corner of each ring, and a bed is only sure to be seen on paving of its own square.
const PLACE_NORTH = [[-1637.4, 1176.4], [-1635.6, 1180.4], [-1632.5, 1183.6], [-1630, 1190], [-1625.8, 1195], [-1622.9, 1200.5], [-1641.9, 1200.5], [-1644.2, 1197], [-1641.2, 1195.3], [-1643.2, 1190.8], [-1638.2, 1188.3], [-1640.4, 1183.3], [-1635.6, 1180.8]];
const PLACE_SOUTH = [[-1622.9, 1200.5], [-1621.6, 1203], [-1618.6, 1215.6], [-1618.8, 1219.8], [-1626.6, 1223.4], [-1633.2, 1211.4], [-1636.4, 1208.8], [-1641.9, 1200.5]];
const SQUARES = [[-1638.3, 1198.3], [-1628.1, 1198.9], [-1628.2, 1205.6]].map(([x, z]) => [[-1, -0.1], [0.1, -1], [1, 0.1], [-0.1, 1]].map(([a, b]) => [x + 1.35 * a, z + 1.35 * b]));
const ROW = [[-1633, 1212.2], [-1631, 1211.4], [-1627, 1220], [-1628.8, 1220.8]];

/** For BESIDE in features/pitches.js; the later is seen. */
export const TERRACE_YARD_GROUND = [
  ['yardstone', APRON], ['yardstone', PLACE_NORTH, null, OVER_ASPHALT], ['yardstone', PLACE_SOUTH, null, OVER_ASPHALT], ['scrubgreen', MIDDLE], ['scrubgreen', SLOPE], ['court', SEAT],
  ...[...WALL_BEDS.map(bed), WEST_BED].map((ring) => ['mud', ring]), ...[...SQUARES, ROW].map((ring) => ['mud', ring, null, OVER_ASPHALT]),
];
/** Nothing is planted there by chance, and nobody stands in the beds. */
export const TERRACE_YARD_KEPT = [APRON, MIDDLE, WEST_BED, SLOPE, PLACE_NORTH, PLACE_SOUTH, ...WALL_BEDS.map(bed)];

/** Low shrubs in the beds at the walls, for place.js (as GARDEN_ROWS): in short pieces, for it leaves out what stands before a door.
 * Slim ones, the last number: the kerb runs 0.8 m from the wall, and a usual shrub grows into it. */
export const TERRACE_WALL_ROWS = WALL_BEDS.flatMap(([wall, from, to]) => {
  const n = Math.round((to - from) / 3), each = (to - from) / n;
  return Array.from({ length: n }, (_, i) => [...at(wall, from + (i + 0.5) * each, 0.46), ...wall[1], each - 0.3, 0.45 + 0.35 * ((i * 0.618) % 1), 'shrubs', 0.55]);
});

const DARK = [0.12, 0.2, 0.075]; // evergreen, linear; the others have the usual colours of features/yards.js: the photo of April shows them without leaves
const rows = (ring, h, tint) => bedRows([ring]).map(([x, z, dx, dz, len], i) => ({ x, z, rot: Math.atan2(dx, dz), len, wide: 1.2, h: h + 0.25 * ((i * 0.618) % 1), kind: 'shrubs', luck: (i * 0.382) % 1, ...(tint && { tint }) }));
/** The thickets, as ctx.gardenHedges takes them. Two dark conifers stand in the south of the middle one: here broad bushes. */
export const TERRACE_SHRUBS = [
  ...rows([[-1589.4, 1137], [-1584.2, 1133], [-1580, 1131], [-1574.4, 1131], [-1573.6, 1133], [-1580, 1133.4], [-1587.4, 1137.4], [-1589, 1139.4]], 1.4, DARK),
  ...rows([[-1586.6, 1139.6], [-1576, 1134.6], [-1573.4, 1140.4], [-1584.6, 1145.6]], 1),
  ...rows([[-1602, 1144], [-1592.8, 1141.4], [-1591, 1144.2], [-1600.6, 1148.5]], 0.85), ...rows([[-1604.4, 1149.6], [-1600.4, 1151.4], [-1589.6, 1146.6], [-1588.6, 1150.6], [-1602.8, 1157.4]], 0.8),
  ...rows([[-1580.6, 1151.4], [-1576.8, 1149.8], [-1571.8, 1152.6], [-1566.6, 1151], [-1566.4, 1152.6], [-1577.8, 1158]], 0.9), ...rows(ROW, 1.1), ...rows(SQUARES[0], 1.1), // over its wall; in the second stands a birch, the third is empty
  ...[[-1575.4, 1152.9, 2.6, 3], [-1579, 1152, 1.8, 2.2]].map(([x, z, wide, h], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h, luck: 0.1, tint: DARK })),
];
/** For placePlay(): a bench in the small place between the walls and one west of the pitch. That there are benches is a guess. */
export const terraceBenches = (ctx) => placesOf(ctx, [[-1573.2, 1148.4, 5, [['greenBench', -1573.2, 1148.4, -1.1, 0.4, 0]]], [-1640, 1194.2, 5, [['greenBench', -1640, 1194.2, 1.1, 0.6, 0]]]]);
