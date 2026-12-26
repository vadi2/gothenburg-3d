// The courtyard blocks round Kvilletorget, house by house: cut in pipeline/blocks/bramaregarden.py and bramaregarden_south.py. Walls: the air photo in the city's plan for Väderkvarnsgatan and what the
// aerial photo of 2025 shows of the fronts that face north. Tiles, dormers and seams: that aerial photo. A front that neither shows has the colour of its house's other side.
import { LAMELLA, LANDSHOVDING } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const YELLOW = '#dfc67c', STRAW = '#ddd0a4', OCHRE = '#cfa95c', BLUE = '#b7c3ca', MINT = '#b3c9b7', WHITE = '#e4e1d8', BEIGE = '#d8c79c', SAGE = '#a7ab99', PINK = '#d9a29c', CLAY = '#b87a68', RED = '#87403b', RED_FOOT = '#a3685a', FACTORY = '#c2a670';
const ORANGE = '#b88468', BRIGHT = '#c67a4e', BROWN = '#6b4f45', DUN = '#7d6b60', SALMON = '#b38d7c', GREY = '#716a64', LINK = '#b0705a', WINE = '#a4655c', VIOLET = '#75626a';
const TIN = '#8f5650', ROSE = '#a98a86', SLATE = '#80888b', DARK = '#7c4d47', RUST = '#b0604c';

// The middle of the box around each house (metres east and south), its walls, its tiles; `yard`: [east, north] towards it and its colour there; `foot`: its ground floor; `wing`: a cross wing with a roof of its own, `past`: the long roof runs on past it; `ends`: it stands further out than the next house, and its roof ends in a white fire wall; `high`: its eaves in decimetres, where the block was not cut. Then the sheet of its dormers and each of them: x, z, windows side by side if more than one.
const HOUSES = [
  // Between Brämaregatan, Väderkvarnsgatan and Herkulesgatan, along Brämaregatan from the east
  [-1009, -1250, YELLOW, BROWN, {}, TIN, [-1011.6, -1269.8, 2], [-1008.1, -1266.5, 2], [-1001.4, -1260.2, 2], [-998.6, -1257.5]],
  [-1027, -1269, STRAW, DUN, {}, TIN, [-1032.2, -1274.0], [-1029.5, -1273.9], [-1024.4, -1273.7], [-1021.9, -1273.6]],
  [-1044, -1269, BLUE, DUN, {}, TIN, [-1050.6, -1274.7, 2], [-1040.9, -1274.4], [-1036.9, -1274.2, 2]],
  [-1062, -1270, YELLOW, DUN, {}, TIN, [-1065.9, -1275.4], [-1063.2, -1275.3], [-1057.9, -1275.0], [-1055.7, -1274.9]],
  [-1080, -1271, BLUE, DUN, {}, TIN, [-1090.2, -1276.3], [-1083.9, -1276.1], [-1081.9, -1276.0], [-1075.4, -1275.7, 2], [-1072.8, -1275.6]],
  [-1102, -1272, YELLOW, DUN, {}, TIN, [-1108.9, -1277.2], [-1106.2, -1277.1], [-1103.6, -1276.9], [-1098.4, -1276.7], [-1095.9, -1276.6], [-1093.2, -1276.5]],
  [-1126, -1273, BLUE, DUN, {}, TIN, [-1135.8, -1278.4, 2], [-1121.3, -1277.7, 2], [-1116.2, -1277.5, 2]],
  [-1152, -1258, WHITE, ORANGE, {}, TIN, [-1161.6, -1264.6], [-1161.7, -1260.6], [-1161.9, -1256.5], [-1162.0, -1252.6], [-1162.2, -1248.5], [-1162.2, -1244.5], [-1162.2, -1240.5], [-1152.4, -1259.9, 3], [-1152.8, -1249.9, 3], [-1153.1, -1241.0, 3]],
  [-1158, -1227, BLUE, ORANGE, {}, TIN, [-1162.8, -1233.5], [-1162.8, -1229], [-1162.8, -1224.5], [-1153.0, -1231.4, 2], [-1154.3, -1220.3]],
  [-1141, -1209, MINT, ORANGE, { past: 1 }, TIN, [-1163.3, -1215.7], [-1163.3, -1211], [-1163.3, -1206.5], [-1154.5, -1214.2, 2], [-1145.8, -1210.7, 2], [-1136.9, -1210.3, 2], [-1126.9, -1209.9, 2], [-1153, -1202.3], [-1148.6, -1202.1], [-1144, -1201.9], [-1139.4, -1201.7], [-1134.8, -1201.5], [-1130.2, -1201.3], [-1124.8, -1201.1], [-1121.2, -1201.0]],
  [-1120, -1218, MINT, ORANGE, { wing: 1 }],
  [-1094, -1218, MINT, ORANGE],
  [-1066, -1216, WHITE, ORANGE, { wing: 1 }, TIN, [-1067.3, -1220.6], [-1063.8, -1213.5]],
  [-1059, -1203, WHITE, ORANGE, { past: 1 }, TIN, [-1060.9, -1207.2, 2], [-1057.6, -1207.1, 2], [-1053.1, -1207.0, 2], [-1048.5, -1206.9, 2]],
  [-1030, -1214, STRAW, SALMON],
  // West of it
  [-1210, -1271, YELLOW, ORANGE, { yard: [[0, -1], WHITE] }],
  [-1186, -1269, YELLOW, ORANGE, { yard: [[-1, 0], WHITE] }],
  [-1180, -1246, BEIGE, ORANGE, { yard: [[-1, 0], WHITE] }],
  [-1181, -1228, BEIGE, ORANGE, { yard: [[-1, 0], WHITE] }],
  [-1184, -1211, BEIGE, ORANGE, { yard: [[-1, 0], WHITE] }],
  [-1203, -1213, WHITE, ORANGE],
  [-1209, -1231, WHITE, ORANGE],
  [-1213, -1249, WHITE, ORANGE],
  // At Hisingsgatan
  [-1263, -1272, CLAY, GREY, {}, TIN, [-1272.4, -1283.4, 2], [-1252.5, -1282.5, 2], [-1288.7, -1273, 2], [-1289.3, -1264, 2], [-1236.5, -1270.5, 2]],
  [-1282, -1251, BEIGE, BROWN],
  [-1278, -1235, YELLOW, BRIGHT, {}, TIN, [-1274.5, -1240.1], [-1273.0, -1234.5], [-1272.2, -1231.6]],
  [-1270, -1216, STRAW, SALMON, {}, TIN, [-1271.8, -1215], [-1269.5, -1211], [-1267.4, -1207.7]],
  [-1257, -1199, BEIGE, DUN],
  [-1248, -1184, BEIGE, DUN, {}, TIN, [-1254.2, -1185.1], [-1251.6, -1180.8], [-1249.4, -1177.2], [-1248.1, -1192.1, 2], [-1244.4, -1186.0, 2], [-1242.6, -1179.2, 2]],
  [-1240, -1248, OCHRE, BRIGHT, {}, TIN, [-1236.8, -1255.5], [-1235.8, -1251.5], [-1235, -1248], [-1234, -1244], [-1246.1, -1256.0], [-1245.4, -1252.9], [-1244.5, -1249.2], [-1243.8, -1246.2], [-1242.9, -1242.8]],
  [-1235, -1230, OCHRE, BRIGHT, {}, TIN, [-1232.3, -1236.7], [-1231.3, -1232.7], [-1230.2, -1228.2], [-1229.3, -1224.7], [-1241.0, -1235.4], [-1239.8, -1230.7], [-1239.1, -1228.1], [-1238.1, -1224.1]],
  [-1230, -1208, YELLOW, ORANGE],
  // East of Herkulesgatan
  [-976, -1209, FACTORY, DUN, { works: 1 }, ROSE, [-1006.2, -1203.1, 4], [-998.4, -1214.6, 3], [-992.8, -1201.8, 4], [-985.2, -1212.9, 4], [-959.2, -1220.4, 4], [-945.5, -1208.0, 4], [-968.9, -1212.9, 4], [-955.6, -1200.0, 4]], // four floors and higher than its neighbours: taken for the porcelain factory of 1898, see docs/reference/vaderkvarnsgatan-kvilleskolan.md
  [-974, -1161, BEIGE, SALMON, { yard: [[0.68, 0.73], RED] }],
  [-936, -1141, WHITE, SALMON],
  [-922, -1176, BEIGE, ORANGE],
  // South of it
  [-1017, -1157, MINT, SALMON],
  [-1042, -1145, WHITE, ORANGE, {}, ROSE, [-1045.5, -1146.6], [-1043.1, -1150.1], [-1040.6, -1153.9], [-1049.8, -1140.4], [-1037.3, -1142.3], [-1039.5, -1138.5]],
  [-1044, -1121, STRAW, DUN, {}, SLATE, [-1052.0, -1119.6], [-1049.3, -1117.1], [-1046.1, -1114.2], [-1043.0, -1111.2], [-1045.2, -1126.3, 2]],
  [-1020, -1097, MINT, DUN],
  [-999, -1078, MINT, DUN],
  [-977, -1113, MINT, BRIGHT, {}, ROSE, [-991.6, -1144.9, 2], [-983.2, -1136.9, 2], [-976.3, -1130.3, 2], [-969.4, -1123.7, 2], [-994.8, -1134.4], [-992.0, -1131.6], [-989.1, -1128.9], [-986.2, -1126.2], [-983.4, -1123.5], [-980.5, -1120.8], [-977.6, -1118.1], [-974.8, -1115.4], [-971.9, -1112.7], [-988.8, -1089.1, 2], [-978.0, -1088.3, 2], [-972.9, -1093.7, 2], [-964.4, -1102.6, 2]],
  // By Lundbyleden
  [-1069, -1098, YELLOW, ORANGE, {}, SLATE, [-1079.9, -1096.0, 2], [-1076.9, -1100.4], [-1074.4, -1104.0, 2], [-1062.0, -1102.2], [-1065.0, -1093.5, 2]],
  [-1044, -1080, WHITE, SALMON, {}, DARK, [-1058.9, -1087.8, 2], [-1050.6, -1079.8, 2], [-1044.7, -1074.2, 2], [-1036.1, -1066.0, 2], [-1053.6, -1095.6, 2], [-1038.8, -1081.7, 2]],
  [-1021, -1054, YELLOW, DUN, {}, SLATE, [-1028.6, -1048.6], [-1025.9, -1051.4, 2]],
  [-1042, -1032, YELLOW, DUN, {}, SLATE, [-1049.3, -1039.8, 2], [-1041.1, -1035.3, 2], [-1037.8, -1038.7, 2], [-1034.4, -1042.4]],
  [-1063, -1045, YELLOW, DUN, {}, SLATE, [-1064.0, -1053.5, 2], [-1060.1, -1049.8, 2], [-1055.5, -1045.6, 2]],
  [-1078, -1059, YELLOW, DUN, {}, SLATE, [-1078.5, -1067.1, 2], [-1069.9, -1059.0, 2]],
  [-1087, -1078, STRAW, DUN],
  // At Väderkvarnsgatan
  [-1120, -1092, PINK, SALMON],
  [-1158, -1101, YELLOW, GREY, {}, DARK, [-1167.6, -1110.9], [-1168.7, -1107.8], [-1169.2, -1105.5], [-1170.2, -1102.8], [-1171, -1100.5], [-1171.8, -1098], [-1154.4, -1109.5], [-1155.2, -1107.1], [-1156.3, -1103.8], [-1157.2, -1100.8], [-1155.9, -1097.5], [-1154.0, -1096.6], [-1148.9, -1094.0], [-1146.7, -1092.9], [-1166.6, -1091.7], [-1164.5, -1090.7], [-1160.6, -1088.6], [-1158.7, -1087.6], [-1151.4, -1083.7]],
  [-1131, -1159, SAGE, ORANGE, { foot: RED_FOOT, whole: 1, high: 99 }], // the green block, painted anew after the air photo was taken: a photo of 2021
  // South of the square: the block shaped like a V, from its eastern corner round by the south
  [-1251, -1043, YELLOW, DUN, {}, TIN, [-1254.9, -1027.3]],
  [-1265, -1023, STRAW, BRIGHT, {}, TIN, [-1269.8, -1024.7], [-1264.5, -1017.0], [-1259.9, -1021.9]],
  [-1283, -1011, YELLOW, VIOLET, {}, VIOLET, [-1297.8, -1021.7], [-1294.1, -1006.7], [-1273.7, -1007.4]],
  [-1292, -1044, STRAW, WINE, { high: 110 }, WINE, [-1293.7, -1062.1], [-1294.6, -1057.4], [-1294.9, -1052.9]],
  [-1282, -1076, STRAW, WINE, { high: 110 }],
  [-1266, -1063, WHITE, ORANGE, {}, SLATE, [-1265.5, -1069.2, 2], [-1263.0, -1066.8, 2], [-1259.0, -1062.9, 2]],
  // North of that, on the slope
  [-1276, -1107, WHITE, GREY, { ends: 1 }, ROSE, [-1276.8, -1110.6, 3], [-1288.5, -1117.2, 2], [-1288.9, -1113.3, 2], [-1287.3, -1108.7], [-1281.5, -1103.1]],
  [-1265, -1140, WHITE, BROWN, {}, TIN, [-1286.7, -1134.0, 2], [-1287.2, -1129.4, 2], [-1287.6, -1126.0, 2], [-1279.1, -1125.9, 2], [-1282.3, -1142.7], [-1275.8, -1145.3], [-1273.8, -1146.1], [-1272.8, -1137.7], [-1270.5, -1138.4]],
  [-1237, -1124, WHITE, DUN],
  [-1214, -1101, WHITE, ORANGE],
  [-1242, -1079, WHITE, ORANGE, { ends: 1 }],
  [-1217, -1079, WHITE, LINK],
  // The closed block east of the V, from its northern corner round by the west
  [-1223, -1021, WHITE, ORANGE, {}, TIN, [-1237.7, -1026.6, 2], [-1231.1, -1033.5, 2], [-1231.2, -1020.9, 2]],
  [-1242, -1016, YELLOW, BRIGHT, {}, TIN, [-1245.0, -1018.7], [-1249.5, -1013.8]],
  [-1252, -1005, YELLOW, BRIGHT, {}, TIN, [-1254.5, -1008.5]],
  [-1260, -985, STRAW, DUN],
  [-1232, -958, STRAW, BRIGHT],
  [-1206, -971, BEIGE, SALMON, {}, TIN, [-1203.8, -979.3, 2], [-1214.5, -967.9, 2]],
  [-1196, -996, YELLOW, DUN, {}, RUST, [-1210.1, -1005.3, 3], [-1207.1, -1002.5, 2], [-1204.3, -999.7, 2], [-1201.1, -996.7, 3], [-1196.8, -992.6, 2], [-1196.6, -986.9, 2]],
  // The one next to it by Lundbyleden, the same way round
  [-1168, -966, WHITE, DUN],
  [-1187, -951, WHITE, SALMON, {}, TIN, [-1185.2, -958.2], [-1188.0, -955.1], [-1190.7, -952.2], [-1193.4, -949.4], [-1196.1, -946.6], [-1197.8, -944.7]],
  [-1201, -930, STRAW, DUN, {}, TIN, [-1203.7, -938.4], [-1208.8, -933.0]],
  [-1187, -912, WHITE, BRIGHT, {}, TIN, [-1196.3, -915.8, 3], [-1191.7, -911.4, 3], [-1187.5, -907.6, 3], [-1183.2, -903.5, 3], [-1190.3, -921.8, 2], [-1183.7, -915.5, 2]],
  [-1167, -898, WHITE, BRIGHT, {}, TIN, [-1179.1, -899.6, 4], [-1171.9, -892.8, 4], [-1162.6, -891.8, 4], [-1159.3, -895.4, 2], [-1155.4, -899.6, 2], [-1173.6, -905.9, 3]],
  [-1147, -914, WHITE, DUN],
  [-1133, -935, WHITE, DUN, {}, RUST, [-1136.1, -947.1, 2]],
  [-1149, -954, WHITE, SALMON, {}, RUST, [-1152.8, -963.1, 2], [-1150.6, -960.9, 2], [-1148.0, -958.5, 2], [-1144.8, -955.5, 2], [-1142.3, -953.0, 2], [-1139.6, -950.4, 2], [-1158.0, -956.1, 2], [-1154.7, -953.0, 2], [-1151.0, -949.4], [-1149.0, -947.5], [-1145.2, -943.9, 3]],
  // The one with a gap to the street, the same way round
  [-1124, -1012, WHITE, ORANGE, {}, ROSE, [-1122.4, -1006.6, 2], [-1119.2, -1003.6, 2]],
  [-1146, -988, WHITE, BRIGHT],
  [-1123, -960, WHITE, ORANGE, {}, SLATE, [-1139.6, -969.7], [-1137.1, -967.3], [-1134.2, -964.6], [-1131.4, -962.0], [-1128.8, -959.5], [-1126.1, -956.8], [-1123.5, -954.3], [-1120.7, -951.7]],
  [-1102, -963, WHITE, SALMON],
  [-1091, -980, WHITE, BRIGHT, {}, TIN, [-1099.2, -984.8, 3], [-1096.7, -982.5, 2], [-1092.6, -990.6, 2], [-1088.8, -986.6, 2], [-1085.9, -983.8, 2], [-1087.9, -971.3, 2], [-1082.7, -976.9, 2]],
  [-1107, -998, WHITE, ORANGE, {}, ROSE, [-1113.9, -998.6, 3], [-1105.5, -990.8, 3]],
];

const SLOPE = [8, 0.7, 4.4]; // the roofs run on over the next house and round the corners
const PLASTER = 203; // the seed for a ground floor of render in the colour of `foot`, see facade-shader.js
const { LOOKS: TABLE, named } = nameLooks('kville', HOUSES.map(([x, z, wall, felt, { yard, foot, whole, works, wing, past, ends, high } = {}]) => [x, z, {
  ...(works ? { style: LAMELLA, plain: 1, tight: 1, brick: 1, hall: 4 } : { style: LANDSHOVDING, hall: 3 }), walls: [wall], tiles: 1, felt, ...(whole || wing ? { roof: 'hipped', pitch: 0.7, lights: whole } : { joined: ends ? [...SLOPE, 2] : past ? [...SLOPE, 1] : SLOPE, upright: ends && '#d9d6cd' }),
  ...(foot && { foot: [3.1, foot], seed: PLASTER }), ...(yard && { clad: { col: yard[1], faces: [{ to: yard[0] }] } }),
}, ...(high ? [high, 1] : [])]));

export const LOOKS = TABLE;

export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    const [, , , , , tin, ...dormers] = houseAt(HOUSES, b.r[0]);
    if (dormers.length) b.perched = dormers.map(([x, z, wide = 1]) => [x, z, wide, tin]);
  }
  return found;
}
