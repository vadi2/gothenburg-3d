// Single places between Björkekärr, Östra sjukhuset and Delsjön that the map and the city's kerbs lack, x 5095 to 5365 (T67): a school's drive and bays, two car parks, a playground, a riding ring, a farmyard.
// Traced on the city's aerial photo of 2025 (CC0), Helenedal on that of 2021, metres, x east and z south, to about half a metre. Which way a car looks is a guess. The rail across the ring: ../riding-pens.js.
import { oval } from '../oval.js';

const ASPHALT = '#6b6764', GRAVEL = '#7a766f', SAND = '#9d8d73', WORN = '#8f8268', SLABS = '#8d857a', CONCRETE = '#86837c', ORANGE = '#96691f';
const RING = [[5349, 361], [5353, 360.4], [5359, 361.6], [5362, 365], [5361.8, 369], [5357, 388], [5353.6, 398], [5350, 399.8], [5345, 399.4], [5341.8, 396], [5341, 389], [5343, 380]];
const PITCH = oval(5223.2, -350.3, 5.8); // of sand, with the swings

export const COURTS = [
  [ASPHALT, [[5107, -1299], [5116.5, -1299], [5118.4, -1270], [5122, -1267.2], [5161, -1267.2], [5168, -1261.5], [5170, -1256], [5130, -1255.4], [5121, -1257.5], [5108, -1266.5], [5100, -1275.5], [5106.5, -1282]]],
  // West of the villas on the hill north of the hospital
  [ASPHALT, [[5125.4, -1870], [5125.8, -1859], [5131, -1850.5], [5131.5, -1847], [5140, -1846.4], [5145.5, -1848.8], [5147, -1853], [5147, -1876.4], [5125.4, -1876.4]]],
  // In the wood by the road
  [GRAVEL, [[5166, -1132], [5172, -1141], [5180, -1138.5], [5188, -1129], [5200, -1117.5], [5211.5, -1106.5], [5219, -1102], [5219, -1095], [5201, -1095.5], [5190, -1105], [5178, -1116.5], [5168, -1126]]],
  // The playground behind the kiosk
  [SAND, PITCH],
  [SLABS, [[5219.8, -357.5], [5226, -362.5], [5238.5, -363], [5238.8, -356], [5233, -352.5], [5229.6, -352.4], [5227.4, -355.3], [5223.2, -356.6]]],
  [WORN, [[5197, -335], [5206, -334.5], [5213, -327], [5215.5, -318.5], [5197, -318.5]]],
  // The ring: orange sand, gravel round it
  [ORANGE, RING],
  [GRAVEL, [[5347, 357.2], [5356, 356.8], [5363, 360], [5365.5, 367], [5359.5, 392], [5355.5, 402], [5342, 402], [5337.6, 396], [5340.4, 380], [5344.6, 364]], RING],
  // The yard between the barns at Helenedal
  [CONCRETE, [[5196.5, 3837.2], [5200, 3834.2], [5207, 3830], [5213, 3831.4], [5221, 3827.6], [5227, 3828.6], [5226.6, 3836.6], [5233, 3838.6], [5240, 3840], [5229, 3841], [5230.4, 3845.6], [5211.4, 3837.6], [5209.2, 3841.6]]],
];
/** The school's: north of it, along the eastern side up to the walk, the strip before the southern one, in its court, and one with trees by the drive. */
export const LAWNS = [
  [[5106, -1335], [5167.5, -1335], [5168.5, -1304], [5155.5, -1304], [5155.5, -1311], [5111, -1311], [5106, -1312]],
  [[5155.5, -1304], [5168.5, -1304], [5170, -1294], [5172.5, -1282], [5174, -1274], [5176.9, -1264], [5174.5, -1257], [5170.2, -1257], [5168, -1261.5], [5160.5, -1269], [5155.3, -1269]],
  [[5122, -1269.6], [5143.4, -1269.6], [5143.4, -1267.2], [5122, -1267.2]],
  [[5130.2, -1299], [5143.6, -1299], [5143.6, -1281.6], [5130.2, -1281.6]],
  [[5097, -1290], [5106.8, -1290], [5106.5, -1282], [5100, -1275.5], [5094.5, -1281.5]],
];
/** On the northern one: bare ground where they play. */
export const LINES = [[WORN, [[5113, -1327.5], [5122, -1325.5], [5140, -1326], [5153, -1328.5], [5154, -1321], [5140, -1320.5], [5120, -1321.5]]]];
/** No path of the map on top of the courts. */
export const PATHLESS = COURTS.map(([, ring]) => ring), WALKLESS = PATHLESS;

/** The bays with lines; what stood in them that day. */
export const ROWS = [
  [5128.2, -1264, 5159, -1264, 12, 90, 67],
  [5126.6, -1873.4, 5141.6, -1873.4, 6, 90, 50], [5129, -1861, 5141.6, -1861, 6, 90, 83], [5132.2, -1855.6, 5142.2, -1855.6, 5, 270, 40],
];
/** One car each: where it stands, and a point ahead of it. On the gravel nobody painted a line. */
export const KERBS = [
  [5174, -1138.4, 40], [5178.4, -1134, 38], [5186.2, -1125.4, 60], [5193.2, -1119.9, 45], [5190, -1122.4, 45], [5197.8, -1116, 40], [5202, -1112.6, 55], [5204.2, -1110.2, 50], [5208.8, -1106, 45], // along the wood
  [5181.8, -1117.2, 55], [5184.4, -1114.4, 55], [5188.8, -1110.4, 55], [5191.6, -1107.4, 40], [5194, -1104.9, 35], [5195.9, -1102.7, 35], [5197.8, -1101, 40], [5201.2, -1098.6, 60], // along the villas
].map(([x, z, turn]) => [x, z, x + Math.cos((turn * Math.PI) / 180), z - Math.sin((turn * Math.PI) / 180), 1, 100]);

export const PLAY = [
  ['swings', 5223.4, -350.4, 2.3, 0.5, 0], ['tower', 5234.4, -359, 0.1, 0.5, 2], ['rocker', 5231, -353.8, 0.4, 0.5, 1], ['rocker', 5211.4, -346.8, 0.8, 0.5, 1], ['swings', 5201.6, -326.4, 0.6, 0.5, 2],
];
