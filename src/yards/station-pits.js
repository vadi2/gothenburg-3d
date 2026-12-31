// The open building sites of the railway tunnel's stations, as at the end of 2026 (T42): the two pits at Korsvägen, the two at Hagakyrkan, the yard on both banks at Rosenlund, the cut along the music school with the new house's ground floor,
// and the site between Mölndalsån and the motorway.
// Where things stand: docs/reference/station-sites.md, measured in the city's aerial photo of 2025 and compared with photos of 2026. Guesses: how deep the pits are,
// how high the cranes and rigs reach, and the patterns on the hoardings, which are not the paintings that hang there. features/station-pits.js puts it all together.

/** Pits, x and z in metres: corners north-west, north-east, south-east, south-west; floor: height over the game's zero; sides: what holds the ground in the north, east, south and west;
 *  lid: from which share of the width (0 west, 1 east) a deck covers it, how high it lies, and what it is; struts: at which shares steel runs across, how thick, how high. */
export const PITS = [
  { name: 'korsvagen', quad: [1157, 1206, 1241.2, 1196.5, 1246.8, 1247, 1166, 1263], floor: -3.4, sides: ['piles', 'piles', 'piles', 'piles'], lid: { from: 0.3, y: 2.3, kind: 'forms' }, rail: 'boards', bulbs: true },
  { name: 'korsvagen-east', quad: [1267.2, 1192, 1292.5, 1189, 1301, 1236, 1271.6, 1242], floor: -2.6, sides: ['piles', 'rock', 'piles', 'piles'], struts: { at: [0.1, 0.27, 0.44, 0.61, 0.78, 0.94], y: 3.2, thick: 0.8, along: true, paint: '#b5653a' }, rail: 'boards' },
  { name: 'haga', quad: [-347, 848.5, -286, 851, -279.5, 875, -329.5, 891.5], floor: -7.5, rough: true, sides: ['piles', 'shotcrete', 'rock', 'shotcrete'], lid: { from: 0.46, y: 1.1, kind: 'concrete' }, rail: 'steel' },
  { name: 'haga-north', quad: [-284, 828, -257.5, 829.5, -257.5, 836.6, -284, 834.2], floor: -7.5, sides: ['concrete', 'concrete', 'concrete', 'concrete'], struts: { at: [0.14, 0.32, 0.5, 0.68, 0.86], y: 0.6, thick: 0.6, paint: '#dcdcd6' }, rail: 'steel' },
  // along the music school: from the photo of 19 November 2026, its camera worked out from the solar panels and the roof's corner; to about 2 m
  { name: 'school', quad: [974.6, 1157, 978.5, 1154, 991.9, 1185, 976.4, 1191], floor: 5.5, rough: true, sides: ['piles', 'piles', 'concrete', 'piles'],
    struts: { at: [[0.18, 0.12], [0.34, 0.26], [0.43, 0.45], [0.47, 0.61], [0.66, 0.81], [0.88, 0.95]], y: [11.2, 12.9], thick: 0.9, along: true, paint: '#6a5348' }, rail: 'boards' },
  // where its new house is built, on the rock that was blasted away: a floor of concrete with walls round rooms still open
  { name: 'school-new', quad: [907, 1136, 930, 1119.5, 967, 1156, 944.4, 1175.6], floor: 12.3, paint: '#b9b7af', sides: ['concrete', 'concrete', 'concrete', 'concrete'], rail: 'steel', rooms: true },
  { name: 'river-water', quad: [1622.5, 1147, 1671.4, 1145.6, 1671.4, 1162.4, 1631.5, 1163.4], floor: -1.1, paint: '#6b867c', sides: ['piles', 'concrete', 'piles', 'piles'], raft: [0.77, 0.72], rail: 'boards' },
  { name: 'river-dry', quad: [1675.6, 1145.6, 1692.6, 1144.6, 1697.8, 1164.8, 1675.6, 1162.4], floor: -6, sides: ['piles', 'piles', 'piles', 'concrete'], struts: { at: [0.46, 0.68, 0.9], y: -0.4, thick: 0.9, paint: '#b5653a' }, roofed: [0.05, 0.3], rail: 'boards' },
];

/** The new house at the music school, in shares of its pit: walls from u0, v0 to u1, v1, decks over rooms (yellow: still in their forms), and what lies about: u, v, wide, high, long, paint. */
export const ROOMS = {
  walls: [[0.03, 0.02, 0.03, 0.98], [0.03, 0.02, 0.97, 0.02], [0.97, 0.02, 0.97, 0.62], [0.97, 0.74, 0.97, 0.98], [0.03, 0.26, 0.4, 0.26], [0.4, 0.02, 0.4, 0.26], [0.52, 0.3, 0.86, 0.3], [0.66, 0.02, 0.66, 0.3], [0.03, 0.14, 0.24, 0.14]],
  decks: [[0.05, 0.15, 0.24, 0.25, 'cast'], [0.42, 0.03, 0.65, 0.17, 'cast'], [0.8, 0.26, 0.96, 0.6, 'forms']],
  things: [[0.2, 0.4, 2.6, 0.9, 1.4, '#2d5fa8'], [0.3, 0.42, 2.4, 0.7, 1.2, '#d9b02a'], [0.36, 0.36, 2.6, 0.8, 1.3, '#d9b02a'], [0.5, 0.4, 5, 0.35, 4.4, '#2d5fa8'], [0.58, 0.44, 4, 0.5, 3, '#2f62a6'], [0.62, 0.36, 3, 0.4, 3, '#7a5139'],
    [0.46, 0.52, 2.8, 0.7, 1.4, '#c9b23a'], [0.6, 0.6, 3.2, 0.6, 1.6, '#d3be45'], [0.1, 0.48, 1.2, 0.8, 2.6, '#8b9195'], [0.1, 0.56, 1.2, 0.8, 2.6, '#8b9195'], [0.1, 0.64, 1.2, 0.7, 2.6, '#a6a08c'], [0.1, 0.72, 1.2, 0.7, 2.6, '#a6a08c'],
    [0.26, 0.62, 1.1, 1.7, 2, '#26292b'], [0.7, 0.7, 2.4, 0.5, 1.2, '#8b9195'], [0.5, 0.74, 2.4, 0.6, 1.4, '#a98a5f'], [0.8, 0.8, 2.6, 0.7, 1.3, '#b5352b']],
};

/** Street lamps of the map that would hang over a pit or stand among what is built there. */
export const NO_LAMPS = [[-322.4, 850.7], [-308.8, 851.8], [-288.3, 853.1], [-330.9, 880.7], [1232, 1279], [-433, 733], [-410, 735], [-386, 735]];

/** Tower cranes: foot x, z; where the jib points to, x, z; height of the jib, its length and that of the arm behind. The first one's jib is a guess. */
export const TOWER_CRANES = [
  [1179, 1190.5, 1218, 1150, 52, 50, 14],
  [1210, 1262, 1148, 1273, 45, 61, 19],
  [1316, 1206, 1260, 1190, 56, 57, 16],
  [977.7, 1213, 982, 1150, 36, 46, 15, 2.8], // the last: half the width of its frame, narrow between the school and the cut
  [1624, 1118.5, 1597, 1168, 46, 54, 17], [1686.6, 1134.4, 1701, 1184, 54, 52, 17],
];

/** White tents over the stairs down: x, z, turn, wide, long, and the height they stand at if that is not the ground: two are on the deck. */
export const TENTS = [[1235.6, 1202, 0.12, 4, 6, 2.3], [1241.4, 1243.4, 0.12, 4, 6, 2.3], [1196.8, 1260.6, 1.38, 4, 7], [1171, 1201.2, 1.45, 3.5, 6], [1223, 1255.2, 1.38, 3.5, 6], [-419, 709.5, 0.2, 10, 12], [-333, 731, 0.5, 5, 6],
  [1674.6, 1112, 1.62, 12.6, 13], [1664.4, 1115.4, 0.05, 5.4, 12.6], [1617, 1108.4, 1.5, 6.4, 7.4], [1677, 1137.4, 0.05, 5, 6]];

/** Cabins on two floors: x, z of the middle, turn, how many side by side, colour, m that a scaffold lifts them. */
export const CABINS = [[1161, 1186, -0.12, 6, '#2a69a6', 0], [-268, 819.6, 0.08, 7, '#34508f', 0], [-446, 795, 0.02, 11, '#44528a', 2.6], [1657, 1103.6, -0.05, 5, '#2a69a6', 0]];

/** Hoardings of painted or plain planks, rails round what is covered again, a kerb of concrete blocks, and fences of steel on blocks of concrete, and the line they stand on, the street to the left. Those fences are assumed; the line is that of the site's edge in 2025. */
export const HOARDINGS = [
  ['painted', -349.5, 847.2, -330, 846.6, -300, 847.8, -287, 849.4],
  ['painted', 1271.2, 1241.6, 1265.9, 1190.3],
  ['fence', 1186, 1175.8, 1207, 1172.6, 1217, 1171.6, 1228, 1175.8, 1235.6, 1182.6, 1240, 1190.4, 1241.6, 1195.6],
  ['fence', 1248.4, 1249.5, 1249.6, 1262, 1246.5, 1270, 1242.6, 1277],
  ['planks', -289, 825.2, -254.4, 827.3],
  ['rail', 977.2, 1193.4, 986.4, 1222.2, 1000, 1218.8, 1002.8, 1212.4, 993, 1188.4], ['blocks', 977.6, 1193, 992.4, 1187.4],
  ['fence', 950.8, 1126.8, 966, 1140.4, 980.2, 1153.2],
  ['plain', 1608.4, 1117.6, 1609.6, 1104.8, 1622, 1102.8, 1634.4, 1099.4, 1654, 1097.6, 1661, 1096.8, 1674.6, 1098.6, 1680.4, 1100.4, 1685.4, 1125],
  ['plain', 1692.6, 1141, 1698.4, 1152.6, 1701.4, 1158.8, 1704.6, 1168.6, 1706, 1177.4],
];

/** Containers and huts, in the form of GOODS in brunnsbo-works.js. */
const NONE = null;
export const GOODS = [
  ['container', 1.45, ['works', 'works', 'blue'], 2, NONE, [1203.6, 1183.2], [1210.9, 1182.3], [1218.2, 1181.4]],
  ['container', 1.4, ['works', 'red', 'orange'], 1, NONE, [1214, 1272.6], [1221.5, 1271.2]],
  ['container', 0.05, ['red', 'works', 'orange', 'works'], 2, NONE, [1233.5, 1281], [1236.6, 1281.2], [1239.7, 1281.4]],
  ['container', 0.35, ['pale', 'works'], 1, NONE, [1177, 1271], [1181, 1269.8]],
  ['container', 1.25, ['yellow', 'red'], 1, NONE, [-331, 800], [-323.6, 797.5]],
  ['container', 1.5, ['pale', 'white', 'yellow', 'white', 'white'], 1, NONE, [-392.5, 746], [-392, 749.2], [-391.4, 752.4], [-390.8, 755.6], [-390, 758.8]],
  ['container', 1.5, ['works', 'white', 'orange', 'works'], 2, NONE, [-432, 721], [-425, 721.4], [-432, 727], [-425, 727.4]],
  ['container', 0.4, ['works', 'white'], 1, NONE, [-277, 860]],
  ['container', 0.08, ['white', 'blue', 'blue', 'yellow'], 1, NONE, [-463, 775], [-459.6, 775.3], [-456.2, 775.6], [-452.4, 775.9]],
  ['container', 0.74, ['white', 'white'], 1, NONE, [1641, 1117.7], [1645.5, 1122.7]],
  ['container', 1.57, ['blue', 'red', 'green'], 1, NONE, [1632.6, 1126.6], [1616.6, 1124.6], [1625, 1128.6]],
  ['container', 0.02, ['blue', 'pale'], 1, NONE, [1659.6, 1117], [1654.6, 1118]],
  ['container', 0, ['pale', 'works', 'red', 'white', 'white', 'yellow'], 1, NONE, [1638.6, 1169], [1642, 1169], [1645.4, 1169], [1648.8, 1169], [1652.2, 1169], [1668.8, 1168.8]],
  ['container', 0.35, ['green', 'works', 'pale'], 1, NONE, [1696, 1171.6], [1670.4, 1178], [1684.6, 1174]],
  ['barrier', 1.4, NONE, 1, NONE, [1212, 1277], [1214.4, 1276.6], [1216.8, 1276.2]],
];

/** Inside these nothing is made up: x, z, .... */
export const WORKS = [
  [1150, 1172, 1246, 1172, 1252, 1250, 1246, 1293, 1165, 1293, 1150, 1210],
  [1264, 1184, 1312, 1180, 1312, 1244, 1271, 1246],
  [-353, 845, -276, 848, -272, 882, -332, 900, -353, 900],
  [-296, 812, -254, 812, -254, 838, -296, 836],
  [903, 1112, 1000, 1150, 1004, 1232, 974, 1232, 974, 1160, 960, 1180, 944, 1179, 903, 1140],
  [1600, 1096, 1684, 1094, 1708, 1180, 1650, 1192, 1626, 1150, 1600, 1125],
  [-450, 700, -318, 700, -300, 770, -290, 800, -345, 812, -450, 805, -476, 800, -476, 762, -450, 768],
];

/** Machines: kind, x, z, turn, colour, and the height they stand at if that is not the ground. The drills and the crane with a boom of lattice rule the skyline at Rosenlund; the lorries are the usual ones. */
export const MACHINES = [
  ['lattice', -372, 799, 2.5, '#dba61d'],
  ['rig', -392, 789, 0.6, '#d8a31c'], ['rig', -318, 779, -2.2, '#d8a31c'], ['rig', -374, 741, 1.9, '#d8a31c'],
  ['crane', -332, 742.5, -2.4, '#d8a31c'], ['crane', -404, 787, 2.2, '#3f74a8'], ['crane', -385, 727, 0.7, '#c9582c'],
  ['mixer', -329, 767.5, 1.75, '#dfe1df'], ['mixer', 1226, 1266.5, 1.4, '#dfe1df'], ['mixer', -412, 729, 1.75, '#dfe1df'],
  ['excavator', -335, 868, 0.9, '#c98a1c', -6.9], ['excavator', -298, 862, 2.4, '#e4e5e2', 1.1], ['excavator', -362, 786, 2.8, '#c9582c'], ['excavator', 1196, 1272, 1, '#d3a11c'],
  ['excavator', 990.6, 1167, -2.8, '#d8622a'], ['excavator', 981.5, 1172, -0.4, '#2f9a96', 6.4],
  ['crane', 1629.4, 1139.2, 0, '#e0ab1e'], ['excavator', 1662.4, 1134.4, -1.2, '#d3a11c'], ['mixer', 1657.4, 1176.6, 1.5, '#dfe1df'], ['excavator', 1642, 1136.6, 1.9, '#c9582c'],
];

/** Boards, steel, crates and pipes in stacks: the places are made up, that the sites are full of them is not. Fields x0, z0, x1, z1 and how many across and down. */
const FIELDS = [[1637, 1106.5, 1650, 1113.5, 4, 3], [1650.5, 1123.6, 1668, 1130.6, 5, 2], [1672, 1121.5, 1682, 1129, 3, 3], [1613.5, 1114, 1617, 1120, 1, 2], [1614, 1131.5, 1624, 1140, 3, 3], [1639.5, 1174.8, 1651, 1183, 3, 3],
  [1674, 1168.4, 1691, 1171.2, 5, 1], [1656, 1182.4, 1669, 1185, 4, 1], [1634, 1128.6, 1651, 1130.4, 4, 1], [983.4, 1156.8, 986.4, 1159, 1, 1], [991.4, 1173.6, 993.4, 1181, 1, 3], [976.5, 1219.5, 980.5, 1227, 1, 3]];
const part = (a, b) => Math.abs(Math.sin(a * 91.7 + b * 47.3) * 9631.7) % 1;
/** x, z, turn, wide, high, long and which of the paints. */
export const STACKS = FIELDS.flatMap(([x0, z0, x1, z1, n, m], f) => Array.from({ length: n * m }, (_, i) => {
  const u = (i % n) + 0.5, v = Math.floor(i / n) + 0.5, k = f * 40 + i;
  return [x0 + ((x1 - x0) * u) / n, z0 + ((z1 - z0) * v) / m, part(k, 4) > 0.5 ? 1.57 : 0.06, 0.8 + part(k, 1) * 0.5, 0.35 + part(k, 2) * 0.9, 1.5 + part(k, 3), k];
}));
