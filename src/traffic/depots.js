// What stands on the depots of Ringön and Gullbergsvass, and the buses by the golf course on Hisingen: lorries, trailers, buses, vans and cars, read by eye off the city's aerial photo of 2025 (CC0).
// Whatever stands under the canopy of the haulier's hall there, stands in front of it here: in the game the canopy is part of the hall.
// The containers and stacks between them are in src/yards/goods-rows.js. Placed by src/features/standing-lorries.js. In m, x and z.
import { NORTHERN_BUSES } from './bus-depots-north.js';

const WHITE = '#e2e3e1', PALE = '#cfc6b2', GREY = '#8f9598', YELLOW = '#d3a62c', BLUE = '#1f3f6e', LIGHT_BLUE = '#7fa9c4', RED = '#8e1b1f', DARK = '#2a323b';

// x, z of the rear end and of the front; colour of the cab, and of the semitrailer. Without the second colour: a lorry in one piece, 10 m long.
export const LORRIES = [
  // Ringön: the yard of the haulier between the long hall and the shed
  [1258, -901.5, 1250.9, -893, WHITE], [1261.8, -892.7, 1254.6, -884.1, WHITE], [1315.8, -937.1, 1305.5, -924.2, WHITE, WHITE], [1335.2, -922.4, 1328.7, -914.8, LIGHT_BLUE],
  // Gullbergsvass: south of the long hall, and the yard of the tippers north of the motorway
  [980.7, -771, 975.3, -779.3, YELLOW], [921.2, -717.5, 918.8, -734.6, YELLOW, GREY],
  [682.2, -923.6, 678.4, -932.6, YELLOW], [689, -926.4, 685.7, -935.4, YELLOW], [696, -931.7, 692.8, -940.7, YELLOW], [664, -920, 660.2, -910.7, YELLOW],
];
// The same of a lorry with a trailer behind it, 24 m in all.
export const ROAD_TRAINS = [[948.6, -781.2, 961.4, -761.3, WHITE, WHITE], [962, -781.3, 976.4, -761, YELLOW, WHITE], [996.4, -752.2, 1018.5, -762.1, LIGHT_BLUE, WHITE]];
// The same of trailers that wait for a tractor.
export const TRAILERS = [
  [1254.3, -903.8, 1246.3, -894, WHITE], [1260.2, -898.3, 1252.2, -889, WHITE], [1277, -902.3, 1268.8, -892.7, WHITE], [1284.7, -895.4, 1276.3, -885.6, WHITE],
  [1300.2, -901.1, 1309.4, -909, WHITE], [1302, -896.7, 1312.3, -904.8, GREY], [1304.3, -892.6, 1314.7, -898.7, WHITE], [1306.7, -890, 1317, -896, YELLOW], [1307.7, -886.5, 1317.6, -892.3, WHITE],
  [1310.4, -884.2, 1320.7, -890.2, WHITE], [1319.5, -881.3, 1336, -886.3, WHITE], [1325.7, -879, 1337, -882.5, PALE], [1320.9, -902.7, 1334.2, -897.8, PALE], [1300.2, -974.3, 1309, -984.3, WHITE],
  [930.7, -724.4, 941, -729, WHITE], [931.2, -720.5, 942, -726, GREY], [932.7, -717.3, 943, -722.5, WHITE], [1006.5, -782.7, 995.3, -775.5, PALE],
];
// The same of the buses: those by the golf course on Hisingen, and in the yard south of the hall in Gullbergsvass, which waited there for their next turn.
export const BUSES = [
  ...NORTHERN_BUSES,
  [873.2, -768.3, 879.8, -758.2, WHITE], [876.8, -770.6, 883.4, -760.6, WHITE], [880.9, -773.3, 887.4, -763.3, WHITE], [884.2, -775.5, 890.7, -765.4, WHITE], [887.0, -777.4, 893.5, -767.3, WHITE], [891.1, -780.1, 897.6, -770.0, WHITE], [896.9, -784.0, 903.4, -773.9, WHITE],
  [767.3, -694.5, 774.7, -682.2, LIGHT_BLUE], [771, -695, 777.3, -685, WHITE], [774, -697, 780.2, -687, WHITE], [776.5, -700, 784, -688.5, LIGHT_BLUE], [782, -703.5, 789.5, -692.5, WHITE],
  [824.5, -754, 832.5, -742, BLUE], [796, -734, 803.5, -722, DARK], [854.8, -697, 862.8, -687.3, WHITE], [861.5, -701.5, 869.5, -689, DARK], [867.5, -703.7, 874.7, -694, WHITE],
  [817, -679, 826, -667.5, WHITE], [823.7, -682, 832, -670, WHITE],
];

// The way they are driven in, and the middle of each.
export const CARS = [
  // In front of the building firm's fence on Ringön, and on both sides of the yard behind its shed
  [[-0.45, -0.89], [[1364.7, -1082], [1367, -1083.2], [1369.7, -1084.5], [1372.3, -1086.3], [1374.7, -1087.6], [1377, -1088.6], [1379.3, -1089.7], [1381.7, -1090.9], [1386.5, -1093], [1388.9, -1094], [1391.3, -1095.2], [1393.7, -1096.8], [1396.2, -1098], [1398.6, -1099.3], [1401.2, -1100.8]]],
  [[0.93, -0.37], [[1407, -1102.4], [1413, -1105]]],
  [[0.5, -0.86], [[1444.5, -1099.7], [1451.2, -1097.8], [1453.7, -1096], [1456.6, -1094], [1460, -1090.6], [1462.3, -1089.2]]],
  [[0.55, -0.83], [[1438, -1092], [1443.8, -1088], [1448.5, -1084.8], [1451.4, -1082.6], [1453.7, -1080.7], [1456, -1078.9], [1460.5, -1075.1], [1462.8, -1073.2], [1467, -1068.6], [1469.4, -1066.8], [1471.8, -1065], [1474.1, -1063.4]]],
  [[0.8, 0.6], [[1481.3, -1096.5]]],
  // By the haulier's hall
  [[0.8, 0.6], [[1376.9, -922.7], [1374.5, -919.3], [1372.1, -916.9]]], [[0.5, -0.86], [[1382.1, -925], [1384, -923.6], [1386, -922], [1350.7, -909.2], [1248.7, -906.7]]],
  [[0.45, 0.89], [[1373, -903.6], [1375.6, -905.4], [1378.8, -907.6], [1382.3, -908.9]]],
  // Beside the buses
  [[0.5, 0.86], [[808.3, -739], [831.8, -754.6], [836.2, -754.5], [839.2, -756], [840.2, -761], [842.8, -763], [790.5, -709], [794.8, -703.6], [797.2, -705], [779.8, -700.5]]],
];
// The same of the vans.
export const VANS = [[[0.4, 0.92], [[1361.8, -1080], [1384.3, -1091.6], [1480, -1064.5]]], [[-0.96, -0.29], [[1401.2, -1062.5]]], [[-0.56, 0.83], [[1345.5, -912.4], [1339.6, -917.2]]], [[0.4, -0.92], [[1337.3, -902.2]]], [[0.45, 0.89], [[1242.2, -910.9], [800.4, -706.6]]], [[0.75, -0.66], [[990.2, -770]]]];
