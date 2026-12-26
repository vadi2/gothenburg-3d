// The works by Tuvevägen beyond the old edge of the map, behind the building market: halls, workshops and one office. Read off the city's aerial photo of 2025.
// Seen: roofs, their colours, roof lights, vents, solar panels, and a strip of each south wall. Measured (the city's survey): heights, and how the roof of the office slopes. Guessed: the other walls. More: docs/reference/slatta-damm.md.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

/** Corners for roof-works.js of a piece from x0 to x1 and, in metres north, from y0 to y1: its ridge runs from west to east, or from south to north. */
export const eastward = (x0, y0, x1, y1) => [x0, -y1, x1, -y1, x1, -y0, x0, -y0], northward = (x0, y0, x1, y1) => [x0, -y0, x0, -y1, x1, -y1, x1, -y0];
export const box = (skin, at, walls, more) => ({ at: eastward(...at), skin, walls, ...more });
/** Things of one size with these middles. */
export const each = (skin, w, d, walls, ...at) => at.map(([x, y]) => box(skin, [x - w / 2, y - d / 2, x + w / 2, y + d / 2], walls));
export const lights = (...at) => each('light', 2.2, 1.4, 0.35, ...at), vents = (...at) => each('dark', 0.9, 0.9, 1, ...at);
/** Rows of solar panels, flat on the roof. */
export const solar = (...areas) => areas.map((at) => box('panel', at, 0.2));
/** The same on a slope: `high` is the side along the ridge. */
const solarOn = (rise, high) => ({ at: high, skin: 'panel', walls: 0.32, rise, ridge: 0 });
/** Two slopes that fall away from the diagonal between the corners (x0, y1) and (x1, y0). Their low corners are 0.1 m wide: roof-works.js needs an edge there. */
const folded = (x0, y0, x1, y1, rise) => [[x0 + 0.1, y0 + 0.1], [x1 - 0.1, y1 - 0.1]].map(([x, y]) => ({ at: [x0, -y1, x1, -y0, x + 0.05, 0.05 - y, x - 0.05, -0.05 - y], skin: 'slate', walls: 0.1, rise, ridge: 0 }));
/** A thin wall that stands up out of such a roof from edge to edge, across a corner; it follows the slopes. */
const fin = (ax, ay, bx, by, rise) => ({ at: [ax, -ay, bx, -by, bx + 0.12, 0.12 - by, ax + 0.12, 0.12 - ay], skin: 'sheet', walls: rise / 2 + 0.8, rise: rise / 2, hip: 0.5 });
export const works = (deck, wall, list = [], more) => ({ style: INDUSTRY, hall: 1, walls: [wall], roof: 'flat', cap: '#5a6064', board: 0.35, deck: [deck], works: list, ...more });
/** A low house of offices or for the staff: windows and a door, no gates. */
export const office = (deck, wall, list = []) => ({ style: LAMELLA, plain: 1, stack: 0, walls: [wall], roof: 'flat', cap: '#59656d', board: 0.3, deck: [deck], works: list });
const across = (xs, y) => xs.map((x) => [x, y]);

export const PALE = '#cfccc0', WHITE = '#dcdcd6', GREY = '#a9adac', CREAM = '#d8cda6';
const HALLS = [ // x, z, look, and how far north of its walls the photo shows this roof, m: it leans with the height
  // along the northern street
  [-1089, -2990.7, works('#5f6467', PALE, [...solar([-1098.6, 2977.4, -1094.2, 3018], [-1093.6, 2983.5, -1091.8, 2991], [-1089, 3002, -1079.6, 3014], [-1089.5, 2969.5, -1080.2, 2985]),
    ...lights([-1092.8, 3012.8], [-1092.2, 2993], [-1093, 2980.6], [-1093.6, 2975.2]), ...vents([-1090.2, 3019], [-1082.8, 3019.4], [-1086.4, 2996.6], [-1091.6, 2998.8])]), 1.5],
  [-1023.2, -2990, works('#595e62', WHITE, vents([-1040, 2975.2], [-1035.4, 2975.2], [-1037.6, 2973.4]))],
  [-1210.7, -2980.1, works('#707374', '#9a615b', [...each('light', 2.4, 1.6, 0.35, ...across([-1256, -1243.9, -1231.9, -1219.9, -1201.8, -1189.8, -1177.8, -1165.8], 2985.4)),
    ...each('light', 1, 1, 0.35, ...across([-1253.7, -1241.6, -1229.6, -1217.6, -1205.5, -1193.5, -1181.5, -1169.4], 2980.6)), ...each('brown', 1.4, 2.2, 1.6, ...across([-1247.8, -1235.8, -1223.8, -1211.8, -1199.8, -1187.7, -1175.7], 2981.4)),
    box('orange', [-1201.4, 2970.2, -1199.7, 2976], 2.2)]), 1.5],
  // between the two streets, from the west: the long hall with its wings, two halls of a haulier with a yard between them, then the smaller workshops
  [-1277.6, -2867.8, works('#64696e', '#d3cdb9', [...[2932, 2906.8, 2883.6, 2859.6, 2835.4, 2811.2].flatMap((y) => lights(...across([-1288.5, -1282.3, -1276, -1270, -1264, -1258], y))),
    ...[2918.5, 2870, 2821.5].flatMap((y) => vents([-1295, y + 3], [-1295, y - 2.6], [-1291.2, y + 2.4], [-1289.8, y], [-1291.4, y - 3.6])), box('white', [-1270.4, 2913.4, -1268, 2919.4], 1.8), box('dark', [-1271.6, 2866, -1268.9, 2871.8], 0.8)]), 1.1],
  ...[[-1242.5, -2798.8], [-1242.3, -2823.2]].map((p) => [...p, works('#4d5156', PALE)]),
  ...[[-1249.1, -2935.2], [-1263.7, -2942.5], [-1285.8, -2943.2]].map((p) => [...p, works('#919493', GREY)]),
  [-1181.5, -2924.5, works('#747879', CREAM, [...each('drab', 1.4, 2.4, 0.25, [-1195, 2937.6], [-1188.6, 2937.6], [-1192, 2929.4], [-1182.6, 2929.4], [-1192.4, 2914.8], [-1183, 2914.8]),
    ...vents([-1198.4, 2932.4], [-1195.8, 2932], [-1193.4, 2932], [-1175, 2941.6], [-1175.4, 2938], [-1178.8, 2934], [-1172.2, 2931.8], [-1173.2, 2928.8], [-1176.8, 2927.4], [-1175.4, 2919.8], [-1177, 2908.4])]), 1.4],
  [-1204, -2876.8, works('#87a2a6', WHITE, [box('white', [-1207.4, 2858.4, -1207, 2897], 0.3)]), 1.1],
  [-1197.7, -2818.8, works('#515558', '#8c8f8c', [box('tarred', [-1199.6, 2816.6, -1195.2, 2819.6], 1.4), ...each('tarred', 1, 1, 0.3, ...[2831, 2825, 2819.8, 2814.6].flatMap((y) => [[-1205.4, y], [-1191.4, y]])), ...vents([-1198.7, 2831.4], [-1203, 2816.4], [-1194.8, 2808.8])], { cap: '#d8cda6' }), 0.7],
  [-1189.3, -2798.4, works('#868888', CREAM, [box('sheet', [-1191.8, 2800.4, -1189.8, 2804.1], 1.2), box('sheet', [-1172.8, 2801, -1171.4, 2804.1], 1.2), ...vents([-1205.8, 2802.6], [-1195, 2799.4], [-1181, 2797.6])]), 0.4],
  [-1169.8, -2800.3, works('#5c5f63', PALE)],
  [-1147.8, -2799.4, works('#6b6f6e', GREY)],
  [-1107.2, -2930.7, works('#6a6f6e', PALE, vents([-1110.6, 2940.6], [-1106.6, 2938.6], [-1102, 2935], [-1109.4, 2925])), 0.6],
  [-1046.8, -2935.5, works('#5b5f63', WHITE, solar([-1063, 2934.6, -1048.6, 2939.6], [-1045.6, 2934.4, -1029.4, 2939.6])), 1.7],
  [-1057.3, -2919.8, works('#85776d', GREY, [2923, 2919.6].map((y) => box('drab', [-1066, y - 0.2, -1048.6, y + 0.2], 0.4))), 0.8], // an open frame of steel in the photo
  [-1087.7, -2896.6, works('#aac2b1', '#d9c9a0', [box('red', [-1101, 2891.4, -1096.6, 2899], 0.12), box('white', [-1096.4, 2892, -1087.2, 2899], 0.12), ...vents([-1095.8, 2900], [-1089.8, 2898.6])]), 1],
  [-1061.2, -2888.9, works('#dadbdb', WHITE, vents([-1061.6, 2893.6])), 1.3],
  [-1045.2, -2885.2, works('#dfe0de', WHITE, [box('dark', [-1054.8, 2884.6, -1035.6, 2884.9], 0.15), ...vents([-1053.6, 2890.6], [-1049.4, 2891.4], [-1039.4, 2891.2])]), 1.1],
  ...[[-1046.2, -2865.3], [-1046, -2857.2], [-1045.8, -2849.3]].map((p) => [...p, works('#666a6d', GREY)]),
  ...[[-1063, -2849.4], [-1066.8, -2843.1]].map((p) => [...p, works('#4c5053', GREY)]),
  [-1081.2, -2815.6, works('#6d7274', PALE, [box('drab', [-1075.2, 2820.2, -1073.6, 2823.4], 0.9), box('dark', [-1081.6, 2807, -1079.4, 2809.2], 0.8), ...vents([-1076, 2799.4])]), 0.9],
  [-1058.7, -2815.1, works('#5e6367', GREY, [box('dark', [-1066.7, 2791.7, -1046.8, 2798.8], 1.6), ...each('straw', 2.2, 1.2, 0.3, ...[2833.2, 2830.4, 2828.6, 2825.4, 2823.4, 2820.6, 2818.8, 2816, 2814, 2811, 2809.2, 2806.4, 2804.8, 2801.8].map((y) => [-1068, y]))]), 0.5],
  // south of the street, from the west
  [-1293.6, -2753, works('#989ea0', '#5c7a92', [...solar([-1317, 2745.6, -1287.2, 2754.6]), box('dark', [-1286.4, 2743, -1270.4, 2754.8], 0.25), box('dark', [-1317, 2743.2, -1287, 2744.8], 0.15), ...vents([-1304.6, 2756])]), 0.4],
  [-1277.8, -2735.6, works('#4e5255', '#4e6b83')],
  [-1231.2, -2752.9, works('#969ca1', PALE, vents([-1248.2, 2762.9], [-1249, 2758], [-1219.6, 2752.6], [-1221.6, 2745.4])), 0.4],
  [-1237.5, -2739.2, works('#969ca1', PALE)],
  [-1165, -2744.2, works('#959da1', WHITE, [...lights([-1182.5, 2752.6], [-1158.6, 2752.2], [-1152.6, 2752.2], [-1140.6, 2751.8], [-1176.8, 2749.4]), ...each('zinc', 1.8, 2, 1.4, [-1182.4, 2743.2], [-1180.8, 2740.4])]), 0.5],
  [-1107.2, -2725.6, works('#656a6f', GREY, [box('white', [-1106.6, 2733, -1105.6, 2735.8], 1), ...vents([-1108, 2732.2], [-1108, 2725.6], [-1108.2, 2721.8])])],
  [-1002.1, -2714.7, works('#616669', '#4b6a8b', [box('panel', [-1007.6, 2695.6, -1003, 2703], 0.15), ...vents([-1010, 2726.8], [-1010.8, 2719.8], [-1008.4, 2711.4], [-1009.2, 2709.2], [-997.8, 2703.6], [-998, 2697.2])], { cap: '#5b7b9b' }), 0.4],
  [-1294.6, -2670.7, works('#aeb1b0', PALE, each('tarred', 1.8, 1.8, 0.3, [-1293.6, 2688.2], [-1294.2, 2675.6], [-1294.4, 2669], [-1294.6, 2662.4], [-1294.8, 2655.8]))],
  [-1258, -2679.5, works('#737676', GREY, [box('ash', [-1272.9, 2667.6, -1243.3, 2684], 1.9, { rise: 0.5, ridge: 1 }), ...vents([-1264, 2688])])], // the south two thirds stand higher
  [-1205.7, -2676.8, works('#e0e1df', WHITE)],
  [-1181.6, -2669.3, works('#6e6f6e', '#8f6f66', [...lights([-1179.4, 2682.8], [-1179.4, 2676.2], [-1179.6, 2664.8], [-1179.8, 2658]), ...vents([-1180.6, 2685.8], [-1180.8, 2674], [-1180.8, 2667.8], [-1181, 2656.2])])],
  [-1128.3, -2679.7, works('#9ba2a5', GREY, [box('sheet', [-1150, 2675.6, -1106.5, 2689.2], 0.4, { rise: 0.7, ridge: 0.3 }), ...vents([-1112.6, 2673.2], [-1108, 2673.2])])],
  [-1123.2, -2649.2, works('#979ea2', WHITE, [box('sheet', [-1139.6, 2643.6, -1134, 2655.4], 0.8), ...vents([-1112, 2646.6], [-1109, 2649.6])])],
  // low ridges on three sides of a yard, with solar panels
  [-1069.7, -2665.4, works('#54585b', GREY, [
    box('dark', [-1093, 2678.4, -1065, 2688.8], 0.1, { rise: 0.9 }), box('dark', [-1093.2, 2643.2, -1045.4, 2653.2], 0.1, { rise: 0.9 }), { at: northward(-1093.2, 2643.2, -1082.4, 2688.8), skin: 'dark', walls: 0.1, rise: 0.9 },
    solarOn(0.75, eastward(-1093, 2643.4, -1045.6, 2648)), solarOn(0.75, eastward(-1080, 2679, -1066, 2683.8)),
    solarOn(0.7, [-1089, -2654.6, -1089, -2682, -1093, -2682, -1093, -2654.6]), solarOn(0.7, [-1087.6, -2654.6, -1087.6, -2680, -1083, -2680, -1083, -2654.6]),
  ])],
  [-1041.4, -2657.2, works('#434649', GREY)],
  [-1041.8, -2676.7, works('#72777a', PALE)],
  // the office: two square pavilions, folded along a diagonal, and the entrance between them
  ...[[-1057.6, -2738.6, [...folded(-1066.6, 2729.5, -1048.6, 2747.7, 3.4), fin(-1066.6, 2739, -1057.2, 2747.7, 3.4), fin(-1057.4, 2729.6, -1048.6, 2738.4, 3.4)]], [-1076.2, -2720.9, [...folded(-1085.5, 2712, -1067, 2729.8, 3.4), fin(-1085.4, 2721.4, -1076, 2729.8, 3.4), fin(-1076.4, 2712.1, -1067, 2721, 3.4)]], [-1066.8, -2729.8, folded(-1071.4, 2725, -1062, 2734.7, 1.6)]]
    .map(([x, z, list]) => [x, z, office('#5b6064', '#d5cdb8', list)]),
  [-1309.3, -2996.9, { style: LAMELLA, plain: 1, stack: 0, walls: ['#d8d3c4'], roof: 'hipped', pitch: 0.35, felt: '#8f9290', foot: [0.6, '#a39e92'] }], // a house in the wood
];

/** A look whose pieces on the roof stand `lean` metres farther south. */
export const setBack = (look, lean) => (lean ? { ...look, works: look.works.map((piece) => ({ ...piece, at: piece.at.map((v, k) => (k % 2 ? v + lean : v)) })) } : look);
export const LOOKS = Object.fromEntries(HALLS.map(([, , look, lean = 0], i) => [`tuveWorks${i}`, setBack(look, lean)]));
const HOUSES = HALLS.map(([x, z], i) => [x, z, `tuveWorks${i}`]);

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
