// The open building sites of the railway tunnel's stations, as at the end of 2026 (T42): the two pits at Korsvägen, the two at Hagakyrkan and the yard on both banks at Rosenlund.
// Where things stand: docs/reference/station-sites.md, measured in the city's aerial photo of 2025 and compared with photos of 2026. Guesses: how deep the pits are,
// how high the cranes and rigs reach, and the patterns on the hoardings, which are not the paintings that hang there. features/station-pits.js puts it all together.

/** Pits, x and z in metres: corners north-west, north-east, south-east, south-west; floor: height over the game's zero; sides: what holds the ground in the north, east, south and west;
 *  lid: from which share of the width (0 west, 1 east) a deck covers it, how high it lies, and what it is; struts: at which shares steel runs across, how thick, how high. */
export const PITS = [
  { name: 'korsvagen', quad: [1157, 1206, 1241.2, 1196.5, 1246.8, 1247, 1166, 1263], floor: -3.4, sides: ['piles', 'piles', 'piles', 'piles'], lid: { from: 0.3, y: 2.3, kind: 'forms' }, rail: 'boards', bulbs: true },
  { name: 'korsvagen-east', quad: [1267.2, 1192, 1292.5, 1189, 1301, 1236, 1271.6, 1242], floor: -2.6, sides: ['piles', 'rock', 'piles', 'piles'], struts: { at: [0.1, 0.27, 0.44, 0.61, 0.78, 0.94], y: 3.2, thick: 0.8, along: true, paint: '#b5653a' }, rail: 'boards' },
  { name: 'haga', quad: [-347, 848.5, -286, 851, -279.5, 875, -329.5, 891.5], floor: -7.5, rough: true, sides: ['piles', 'shotcrete', 'rock', 'shotcrete'], lid: { from: 0.46, y: 1.1, kind: 'concrete' }, rail: 'steel' },
  { name: 'haga-north', quad: [-284, 828, -257.5, 829.5, -257.5, 836.6, -284, 834.2], floor: -7.5, sides: ['concrete', 'concrete', 'concrete', 'concrete'], struts: { at: [0.14, 0.32, 0.5, 0.68, 0.86], y: 0.6, thick: 0.6, paint: '#dcdcd6' }, rail: 'steel' },
];

/** Street lamps of the map that would hang over a pit or stand among what is built there. */
export const NO_LAMPS = [[-322.4, 850.7], [-308.8, 851.8], [-288.3, 853.1], [-330.9, 880.7], [1232, 1279], [-433, 733], [-410, 735], [-386, 735]];

/** Tower cranes: foot x, z; where the jib points to, x, z; height of the jib, its length and that of the arm behind. The first one's jib is a guess. */
export const TOWER_CRANES = [
  [1179, 1190.5, 1218, 1150, 52, 50, 14],
  [1210, 1262, 1148, 1273, 45, 61, 19],
  [1316, 1206, 1260, 1190, 56, 57, 16],
];

/** White tents over the stairs down: x, z, turn, wide, long, and the height they stand at if that is not the ground: two are on the deck. */
export const TENTS = [[1235.6, 1202, 0.12, 4, 6, 2.3], [1241.4, 1243.4, 0.12, 4, 6, 2.3], [1196.8, 1260.6, 1.38, 4, 7], [1171, 1201.2, 1.45, 3.5, 6], [1223, 1255.2, 1.38, 3.5, 6], [-419, 709.5, 0.2, 10, 12], [-333, 731, 0.5, 5, 6]];

/** Cabins on two floors: x, z of the middle, turn, how many side by side, colour, m that a scaffold lifts them. */
export const CABINS = [[1161, 1186, -0.12, 6, '#2a69a6', 0], [-268, 819.6, 0.08, 7, '#34508f', 0], [-446, 795, 0.02, 11, '#44528a', 2.6]];

/** Hoardings of painted or plain planks, and fences of steel on blocks of concrete, and the line they stand on, the street to the left. Those fences are assumed; the line is that of the site's edge in 2025. */
export const HOARDINGS = [
  ['painted', -349.5, 847.2, -330, 846.6, -300, 847.8, -287, 849.4],
  ['painted', 1271.2, 1241.6, 1265.9, 1190.3],
  ['fence', 1186, 1175.8, 1207, 1172.6, 1217, 1171.6, 1228, 1175.8, 1235.6, 1182.6, 1240, 1190.4, 1241.6, 1195.6],
  ['fence', 1248.4, 1249.5, 1249.6, 1262, 1246.5, 1270, 1242.6, 1277],
  ['planks', -289, 825.2, -254.4, 827.3],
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
  ['barrier', 1.4, NONE, 1, NONE, [1212, 1277], [1214.4, 1276.6], [1216.8, 1276.2]],
];

/** Inside these nothing is made up: x, z, .... */
export const WORKS = [
  [1150, 1172, 1246, 1172, 1252, 1250, 1246, 1293, 1165, 1293, 1150, 1210],
  [1264, 1184, 1312, 1180, 1312, 1244, 1271, 1246],
  [-353, 845, -276, 848, -272, 882, -332, 900, -353, 900],
  [-296, 812, -254, 812, -254, 838, -296, 836],
  [-450, 700, -318, 700, -300, 770, -290, 800, -345, 812, -450, 805, -476, 800, -476, 762, -450, 768],
];

/** Machines: kind, x, z, turn, colour, and the height they stand at if that is not the ground. The drills and the crane with a boom of lattice rule the skyline at Rosenlund; the lorries are the usual ones. */
export const MACHINES = [
  ['lattice', -372, 799, 2.5, '#dba61d'],
  ['rig', -392, 789, 0.6, '#d8a31c'], ['rig', -318, 779, -2.2, '#d8a31c'], ['rig', -374, 741, 1.9, '#d8a31c'],
  ['crane', -332, 742.5, -2.4, '#d8a31c'], ['crane', -404, 787, 2.2, '#3f74a8'], ['crane', -385, 727, 0.7, '#c9582c'],
  ['mixer', -329, 767.5, 1.75, '#dfe1df'], ['mixer', 1226, 1266.5, 1.4, '#dfe1df'], ['mixer', -412, 729, 1.75, '#dfe1df'],
  ['excavator', -335, 868, 0.9, '#c98a1c', -6.9], ['excavator', -298, 862, 2.4, '#e4e5e2', 1.1], ['excavator', -362, 786, 2.8, '#c9582c'], ['excavator', 1196, 1272, 1, '#d3a11c'],
];
