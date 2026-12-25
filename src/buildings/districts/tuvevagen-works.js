// The works on both sides of Tuvevägen, north of those in tuve-works.js: beyond the old edge of the map, z -3450 to -3004. Read off the city's aerial photo of 2025.
// Seen: roofs, their colours, vents and roof lights, and a strip of some south walls. Measured (the city's survey): outlines and heights. Guessed: the other walls. More: docs/reference/slatta-damm.md.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';
import { CREAM, GREY, PALE, WHITE, box, lights, northward, setBack, vents, works } from './tuve-works.js';

const BRICK = '#a9785f';
/** A hall under a low ridge of sheet. */
const ridged = (sheet, wall, pitch) => ({ style: INDUSTRY, hall: 1, walls: [wall], roof: 'gabled', pitch, sheet: [sheet], stack: 0 });
/** A low house of offices or for the staff: windows and a door, no gates. */
const office = (deck, wall, list = []) => ({ style: LAMELLA, plain: 1, stack: 0, walls: [wall], roof: 'flat', cap: '#59656d', board: 0.3, deck: [deck], works: list });
const HALLS = [ // x, z, look, and how far north of its walls the photo shows this roof, m; below 0: south
  // west of Tuvevägen, from the north: two halls, a workshop of two wings, and the office with its folded roof
  [-1530.6, -3162.7, works('#90969a', WHITE, [...vents([-1529.3, 3183.7], [-1538.3, 3166.7], [-1530.0, 3153.3])]), 2.6],
  [-1583.8, -3149.3, ridged('#d3d2c4', '#c9c5b4', 0.1)],
  [-1557.3, -3122.7, works('#767b7f', BRICK, [...vents([-1541.7, 3118.3], [-1581.7, 3131.7], [-1554.2, 3123.3])]), 1],
  [-1593.7, -3115.6, works('#6a7074', BRICK, []), 0],
  [-1533.2, -3085.2, office('#5f666b', CREAM, [box('slate', [-1548.4, 3077.2, -1518.2, 3092], 0.1, { rise: 2.4 }), { at: northward(-1537.4, 3072, -1528.4, 3098.2), skin: 'slate', walls: 0.1, rise: 2.4, hip: 0.18 }, box('dark', [-1536.6, 3086, -1530, 3089], 2.6)])],
  // east of it: the shop with its annexe, the long hall with a red end, the low houses behind it, the hall of two heights, and a shell of bare concrete
  [-1401.7, -3429.4, { ...works('#5c656b', PALE, [...vents([-1404.0, 3440.8], [-1401.3, 3432.2], [-1401.3, 3410.5]), box('zinc', [-1402, 3422, -1399.8, 3429.6], 2.6)]), roof: 'hipped', pitch: 0.16, felt: '#666d72' }, -2.8],
  [-1417.7, -3360.9, works('#666b6f', GREY, [...lights([-1432.8, 3369.2], [-1420.7, 3368.8], [-1408.7, 3368.7], [-1425.8, 3352.7], [-1421.0, 3352.5], [-1408.8, 3352.3], [-1426.2, 3346.3], [-1421.3, 3346.3]), box('white', [-1412.4, 3356.4, -1408.8, 3358.4], 1.6), box('dark', [-1416, 3340.4, -1413.4, 3343], 1.4), ...vents([-1401.2, 3356.7])]), -2],
  [-1390.7, -3360.2, works('#717679', GREY, [...vents([-1392.5, 3358.3], [-1392.5, 3361.7])]), -1],
  [-1425.1, -3331.5, works('#767c7f', GREY, []), 0],
  [-1426.9, -3229.5, works('#5f6569', WHITE, [box('rose', [-1444.6, 3273.6, -1408.8, 3282], 0.12), ...vents([-1422.7, 3254.2], [-1430.5, 3248.2], [-1438.2, 3228.5], [-1416.0, 3228.5], [-1430.8, 3211.2], [-1423.2, 3211.3], [-1430.8, 3199.2], [-1423.2, 3199.2]), ...vents([-1422.5, 3266.2]), box('dark', [-1430.4, 3212.8, -1428.4, 3215.2], 1.4), ...lights([-1422.7, 3241.7])]), 2.6],
  ...[[-1383.3, -3247.5], [-1376.8, -3222.2], [-1385.4, -3197.4], [-1382.8, -3172.6]].map((p) => [...p, office('#7f7e7b', PALE)]),
  [-1437.7, -3146.4, works('#878e93', WHITE, [...vents([-1435.7, 3158.3], [-1430.0, 3156.3], [-1446.7, 3146.7], [-1436.0, 3140.5], [-1440.3, 3132.8], [-1435.2, 3132.7], [-1429.7, 3136.8])]), 2.4],
  [-1437.8, -3121.5, works('#696f72', WHITE, [...vents([-1440.8, 3124.5])]), 0.8],
  [-1427.2, -3016.8, { style: LAMELLA, plain: 1, blind: 1, stack: 0, walls: ['#a8a6a0'], roof: 'flat', cap: '#c4c1b8', board: 0.3, deck: ['#868686'], works: [] }],
  // the works east of the wood: the goods station of brick with its wing, workshops, and the depot's office
  [-1186.8, -3186.2, works('#727b7e', BRICK, [...lights([-1193.7, 3170.3], [-1183.8, 3170.3], [-1193.7, 3178.8], [-1183.8, 3178.8], [-1193.7, 3186.8], [-1183.8, 3186.8], [-1193.7, 3194.0], [-1183.8, 3194.0], [-1193.7, 3201.0], [-1183.8, 3201.0], [-1193.7, 3208.7], [-1183.8, 3208.7], [-1193.7, 3216.8], [-1183.8, 3216.8], [-1193.7, 3221.5], [-1183.8, 3221.5]), box('dark', [-1181.6, 3184.6, -1177, 3193.8], 1.8), box('zinc', [-1186.4, 3171.6, -1184.4, 3173.8], 1.4)]), 3.2],
  [-1157.0, -3160.3, works('#6e7072', GREY, [...vents([-1148.0, 3164.7])]), 2],
  [-1226.8, -3222.7, ridged('#495760', '#8d8a80', 0.2)],
  [-1149.3, -3190.9, works('#666c70', GREY, []), 0],
  [-1146.8, -3032.8, works('#606a6c', '#5f8396', []), 0],
  [-1228.7, -3016.1, works('#8b9194', WHITE, [...vents([-1233.3, 3020.5], [-1225.2, 3020.3])]), 1.3],
  [-1075.9, -3090.5, works('#60666a', PALE, [box('moss', [-1093, 3103.4, -1077.2, 3106.6], 0.15), box('white', [-1077, 3077.4, -1076.6, 3106.6], 0.3), ...vents([-1085.2, 3093.8], [-1071.5, 3099.2]), ...lights([-1063.0, 3086.5])]), 1],
  [-1077.8, -3045.9, works('#3b4144', WHITE, [...vents([-1091.7, 3050.3], [-1075.2, 3049.2], [-1067.0, 3050.3], [-1063.7, 3048.8], [-1080.0, 3039.7], [-1074.8, 3058.3])]), 1.6],
  [-1102.8, -3046.4, works('#656b6f', GREY, []), 0],
  // seven long workshops, all turned the same way, and what is built onto them
  [-1120.1, -3376.1, works('#717679', PALE, [...vents([-1115.3, 3392.5], [-1116.7, 3388.7], [-1111.8, 3385.8], [-1110.3, 3388.3], [-1118.5, 3375.8], [-1132.3, 3366.2], [-1126.3, 3360.8], [-1124.7, 3363.3])]), 0],
  [-1066.8, -3368.8, works('#6d7276', PALE, [...vents([-1056.3, 3390.8], [-1072.2, 3358.2])]), 0],
  [-1046.4, -3353.7, works('#63686b', PALE, [...vents([-1039.0, 3370.0], [-1035.0, 3368.3], [-1032.7, 3366.7], [-1042.0, 3364.2], [-1064.0, 3335.3], [-1060.3, 3328.2], [-1063.3, 3314.2])]), 0],
  [-1098.8, -3315.0, works('#707578', PALE, [...vents([-1100.7, 3324.2], [-1098.2, 3324.2], [-1112.7, 3298.8])]), 0],
  [-1089.2, -3281.6, works('#63686c', GREY, [...vents([-1078.8, 3297.0], [-1075.0, 3299.5], [-1092.0, 3285.8], [-1097.2, 3280.8])]), 0],
  [-1024.1, -3283.8, works('#6f7376', GREY, [...vents([-1017.8, 3299.7], [-1025.7, 3276.7], [-1032.5, 3265.8], [-1036.8, 3262.2], [-1025.8, 3265.3])]), 0],
  [-1018.3, -3242.8, works('#63686b', GREY, [...vents([-1012.7, 3252.0], [-1020.3, 3245.8], [-1024.8, 3231.7])]), 0],
  [-1057.8, -3227.2, works('#717679', GREY, [...vents([-1053.2, 3228.0], [-1064.0, 3205.5])]), 0],
  [-1050.7, -3188.1, works('#646a6d', GREY, [...vents([-1043.3, 3200.3], [-1051.0, 3194.0], [-1055.7, 3179.7])]), 0],
  [-1012.3, -3089.0, works('#5a6064', GREY, [...vents([-1013.0, 3092.5])]), 0],
  [-1003.6, -3316.9, works('#707478', PALE, []), 0],
  [-1013.0, -3382.8, works('#4e5256', PALE, []), 0],
];

export const LOOKS = Object.fromEntries(HALLS.map(([, , look, lean = 0], i) => [`tuvevagenWorks${i}`, setBack(look, lean)]));
const HOUSES = HALLS.map(([x, z], i) => [x, z, `tuvevagenWorks${i}`]);

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
