// Änggården's row houses and pairs, home by home: 1920s under hipped roofs, 1930s under gabled ones, all of painted boards. Every home has a colour of its own,
// and its front looks at a street: there stands its door, which src/features/anggarden-doors.js builds with steps, surround and roof.
// docs/reference/anggarden-rows.md says what is measured, what is written and what is guessed.
import { WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

/** Roof, where the fronts look (degrees from north, clockwise), which slopes have a dormer for each home ('inner': both, but not on the first and last home; 'two': one to the street, two to the garden), and the
 * homes in their order along the row: x, z, colour, and for a pair that is one house on the map its length in m, below 1 where its dormers are, as a share of its length. Last, for a gabled row: which ends are
 * hipped all the same, 'first' or 'both'. That is so where a row turns a corner: its wing is a row of one home, and the two are cut apart along the hip and the valley (pipeline/blocks/anggarden_corners.py).
 * w white, c cream, y pale yellow: seen on the walls in aerial photos of six years. A capital: no photo shows that wall in the sun, so it is a guess. */
export const ROWS = [
  ['gabled', 131, 'two', [[-1091, 2915, 'w'], [-1084, 2907, 'w'], [-1077, 2899, 'w'], [-1069, 2891, 'w'], [-1062, 2882, 'w']]],
  ['gabled', 318, 'both', [[-1018, 2936, 'w'], [-1012, 2930, 'w']]],
  ['gabled', 125, 'both', [[-1117, 2951, 'w'], [-1113, 2944, 'w'], [-1108, 2938, 'c'], [-1103, 2931, 'w']]],
  ['hipped', 24, 'both', [[-1082, 2942, 'w'], [-1073, 2946, 'w'], [-1065, 2950, 'w'], [-1057, 2953, 'w'], [-1048, 2957, 'w']]],
  ['hipped', 277, 'both', [[-1024, 2972, 'W'], [-1023, 2964, 'C'], [-1022, 2956, 'W']]],
  ['gabled', 306, 'garden', [[-1119, 3002, 'w'], [-1115, 2996, 'w'], [-1110, 2990, 'w'], [-1106, 2984, 'w'], [-1102, 2978, 'w'], [-1097, 2971, 'w'], [-1093, 2965, 'w']]],
  ['gabled', 97, 'both', [[-1053, 3001, 'W'], [-1052, 2995, 'C'], [-1051, 2988, 'W'], [-1050, 2981, 'W']]],
  ['gabled', 126, 'both', [[-1142, 2986, 'w'], [-1138, 2980, 'w'], [-1133, 2973, 'w'], [-1128, 2966, 'c']]],
  ['gabled', 306, 'both', [[-1196.4, 2965, 'w', 0.38]], 'both'],
  ['gabled', 216, 'both', [[-1198.7, 2979.6, 'w', 0.83], [-1188.1, 2983.9, 'w'], [-1180.8, 2989.2, 'w'], [-1173.5, 2994.4, 'w'], [-1166.2, 2999.7, 'w'], [-1157.8, 3005.7, 'w']], 'first'],
  ['gabled', 306, 'both', [[-1231.5, 3013.3, 'w', 0.62]], 'both'],
  ['gabled', 36, 'garden', [[-1216.1, 3010, 'w', 0.38], [-1206, 3020, 'w'], [-1198, 3026, 'w'], [-1189, 3032, 'w'], [-1180, 3038, 'w']], 'first'],
  ['gabled', 109, 'both', [[-1065, 3030, 'W'], [-1062, 3019, 'C']]],
  ['hipped', 276, 'both', [[-1030, 3022, 'W'], [-1030, 3015, 'C'], [-1029, 3009, 'W'], [-1028, 3002, 'W'], [-1027, 2995, 'C'], [-1026, 2989, 'W']]],
  ['hipped', 96, 'both', [[-979, 3033, 'W'], [-978, 3025, 'C'], [-977, 3017, 'W'], [-977, 3009, 'W'], [-976, 3001, 'C'], [-975, 2993, 'W'], [-974, 2984, 'W'], [-974, 2976, 'C']]],
  ['gabled', 215, 'garden', [[-1139, 3023, 'w'], [-1132, 3028, 'w'], [-1124, 3033, 'w'], [-1117, 3038, 'w'], [-1110, 3044, 'w'], [-1103, 3049, 'w']]],
  ['gabled', 36, 'garden', [[-1157, 3051, 'c'], [-1150, 3056, 'w'], [-1144, 3061, 'w'], [-1137, 3066, 'w'], [-1130, 3071, 'w'], [-1123, 3076, 'w']]],
  ['gabled', 126, 'both', [[-1083, 3067, 'c'], [-1078, 3061, 'c'], [-1074, 3054, 'c'], [-1069, 3048, 'c']]],
  ['hipped', 306, 'both', [[-1059, 3076, 'w'], [-1054, 3070, 'w'], [-1050, 3063, 'w'], [-1045, 3057, 'w'], [-1040, 3051, 'w']]],
  ['gabled', 125, 'garden', [[-1217, 3090, 'w'], [-1212, 3084, 'w'], [-1208, 3078, 'w'], [-1203, 3072, 'w'], [-1199, 3065, 'w'], [-1195, 3059, 'w']]],
  ['gabled', 306, 'garden', [[-1191, 3096, 'w'], [-1186, 3090, 'y'], [-1181, 3084, 'w'], [-1177, 3077, 'c'], [-1172, 3071, 'w']]],
  ['hipped', 96, 'both', [[-986, 3087, 'W'], [-985, 3080, 'C'], [-984, 3072, 'W'], [-984, 3065, 'W'], [-983, 3058, 'C']]],
  ['gabled', 125, 'garden', [[-1114, 3111, 'W'], [-1109, 3104, 'C'], [-1104, 3097, 'w'], [-1099, 3090, 'y']]],
  ['gabled', 305, 'both', [[-1054, 3129, 'w'], [-1049, 3121, 'C'], [-1043, 3113, 'w'], [-1037, 3105, 'w'], [-1031, 3097, 'w']]],
  ['gabled', 234, 'both', [[-1202, 3115, 'w'], [-1198, 3121, 'y'], [-1194, 3127, 'y'], [-1189, 3133, 'w']]],
  ['gabled', 162, 'garden', [[-1138, 3121, 'y']]],
  ['gabled', 164, 'both', [[-1163, 3125, 'c', 16.3]]],
  ['hipped', 310, 'both', [[-1100, 3132, 'w'], [-1096, 3126, 'w'], [-1091, 3120, 'w'], [-1087, 3114, 'w'], [-1083, 3108, 'w']]],
  ['gabled', 126, 'garden', [[-1249, 3135, 'w'], [-1245, 3129, 'w'], [-1240, 3123, 'w'], [-1236, 3116, 'w'], [-1231, 3110, 'C'], [-1226, 3104, 'W']]],
  ['gabled', 96, 'inner', [[-991, 3135, 'W'], [-990, 3127, 'C'], [-989, 3119, 'W'], [-988, 3111, 'W'], [-987, 3103, 'C']]],
  ['gabled', 343, 'none', [[-1152, 3150, 'w'], [-1146, 3148, 'w'], [-1139, 3146, 'c'], [-1133, 3144, 'w'], [-1126, 3142, 'w'], [-1119, 3140, 'w']]],
  ['hipped', 163, 'both', [[-1014, 3145, 'c'], [-1007, 3143, 'y']]],
  ['hipped', 163, 'both', [[-1060, 3154, 'w'], [-1052, 3152, 'w'], [-1045, 3150, 'w'], [-1038, 3147, 'w'], [-1031, 3145, 'w']]],
  ['gabled', 343, 'garden', [[-1208, 3167, 'w'], [-1202, 3165, 'w'], [-1196, 3163, 'w'], [-1190, 3161, 'w'], [-1184, 3159, 'w'], [-1178, 3158, 'w'], [-1172, 3156, 'w'], [-1167, 3154, 'w']]],
  ['hipped', 163, 'both', [[-1082, 3168, 'w'], [-1073, 3166, 'w']]],
  ['hipped', 333, 'both', [[-1294, 3192, 'w'], [-1286, 3188, 'w'], [-1277, 3184, 'w'], [-1269, 3179, 'w'], [-1261, 3175, 'w'], [-1252, 3170, 'w'], [-1244, 3166, 'w'], [-1235, 3162, 'w']]],
  ['hipped', 164, 'both', [[-1113, 3177, 'W'], [-1104, 3175, 'c']]],
  ['gabled', 165, 'garden', [[-1169, 3184, 'w'], [-1162, 3182, 'w'], [-1154, 3180, 'w'], [-1147, 3177, 'w'], [-1140, 3175, 'w'], [-1133, 3173, 'w']]],
  ['hipped', 164, 'both', [[-1191, 3201, 'w'], [-1182, 3198, 'w']]],
  ['gabled', 343, 'both', [[-1100, 3202, 'w'], [-1093, 3200, 'w']]],
  ['hipped', 163, 'both', [[-1222, 3210, 'c'], [-1214, 3207, 'y']]],
  ['gabled', 343, 'both', [[-1127, 3210, 'w'], [-1120, 3208, 'w']]],
  ['gabled', 164, 'both', [[-1250, 3215, 'w'], [-1240, 3212, 'w']]],
  ['gabled', 343, 'both', [[-1155, 3218, 'w'], [-1147, 3216, 'w']]],
  ['gabled', 343, 'both', [[-1182, 3226, 'w'], [-1175, 3224, 'w']]],
  ['hipped', 163, 'both', [[-1276, 3227, 'w'], [-1268, 3224, 'w']]],
  ['gabled', 344, 'both', [[-1086, 3228, 'w'], [-1079, 3226, 'w']]],
  ['gabled', 344, 'both', [[-1209, 3234, 'w'], [-1202, 3232, 'w']]],
  ['gabled', 344, 'both', [[-1116, 3237, 'w'], [-1108, 3235, 'w']]],
  ['gabled', 344, 'both', [[-1238, 3243, 'c'], [-1230, 3241, 'w']]],
  ['gabled', 343, 'both', [[-1267, 3252, 'w'], [-1258, 3250, 'w']]],
];
const TONES = { w: ['#e6e3da', '#dedcd4', '#e9e7e0'], c: ['#e5dab6', '#e2d6ad'], y: ['#dfca8c'] }, SHEET = '#a5604c';
const PAIR = [0.32, 0.68]; // where the two dormers of one home stand, in parts of its length
const INNER = 1.9; // m from the wall between two homes of a pair to the middle of their dormers

/** The look of home `i` of a row. One ridge runs over all of them, and the outer ends of a hipped row slope too. */
function lookOf([roof, faces, dormers, homes, hips = roof === 'hipped' && 'both'], i) {
  const a = (faces * Math.PI) / 180, front = [Math.sin(a), Math.cos(a)], ridge = [-front[1], front[0]], [x, z, tone, size] = homes[i], double = size > 1 && size; // east, north
  const look = { style: WOOD, walls: TONES[tone.toLowerCase()], pitch: 0.75, ridge, dormers: 'gables', falls: [x + 99 * front[0], -z + 99 * front[1]] }; // falls: so that the ridge runs this way and not the other
  look.shut = 1; // no painted doors: the wall had one on every side, and none towards the street where the cellar stands high out of the slope
  const along = ([px, pz]) => (px - x) * ridge[0] - (pz - z) * ridge[1], next = homes.length === 2 ? along(homes[1 - i]) : 0; // m to the other half of a pair
  const garden = front.map((v) => -v), box = { col: SHEET, sill: 0.7, wide: 1 }, bare = dormers === 'none' || (dormers === 'inner' && (i === 0 || i === homes.length - 1));
  if (dormers === 'two') look.boxes = [{ ...box, at: [0.5], to: front }, { ...box, at: PAIR, to: garden }];
  else if (!bare) look.boxes = { ...box, at: double ? [0.5 - INNER / double, 0.5 + INNER / double] : [size || (next ? 0.5 + Math.sign(next) * (0.5 - INNER / Math.abs(next)) : 0.5)], to: dormers === 'garden' ? garden : undefined };
  if (hips && homes.length === 1) look.hips = 1;
  else if (hips && (i === 0 || (i === homes.length - 1 && hips === 'both'))) {
    const [px, pz] = homes[i ? i - 1 : 1];
    look.hipAt = [x + 9 * (x - px), -z - 9 * (z - pz)];
  }
  return look;
}

/** One line for each home, as settleHouses() wants it: x, z, look. */
export const HOMES = ROWS.flatMap(([, , , homes]) => homes).map(([x, z], n) => [x, z, `angHome${n}`]);
export const LOOKS = Object.fromEntries(ROWS.flatMap((row) => row[3].map((_, i) => lookOf(row, i))).map((look, n) => [HOMES[n][2], look]));

export function settle(buildings) {
  const found = settleHouses(buildings, HOMES, LOOKS);
  for (const b of buildings) if (Object.hasOwn(LOOKS, b.look ?? '')) b.rs = LOOKS[b.look].hips ? 'hipped' : 'gabled'; // the map's word goes before the look's, and where it says hipped every home of a row would get four slopes of its own
  return found;
}
