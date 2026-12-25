// Härlanda: Kålltorps egnahem of 1923 to 1930, the wooden flats of the 1940s round it, the later villas and slabs in the south, and the long rows by Munkebäcksgatan.
// Colours are read by eye off the walls to the south in the city's aerial photos of 2021 and 2025. Whether a villa has boards or render is a guess: docs/reference/harlanda.md.
import { LAMELLA, WOOD } from '../styles.js';
import { ROOFS } from './harlanda-roofs.js';
import { houseAt, settleHouses } from './settle.js';

const WHITES = ['#e9e7df', '#e4e2da', '#ecebe4', '#e0ddd2'], CREAMS = ['#e8dfc6', '#e6dabb', '#e4d9c5'], YELLOWS = ['#dcc585', '#e0cc92', '#e3cf98'];
const render = (walls) => ({ style: LAMELLA, plain: 1, walls, roof: 'gabled', pitch: 0.75, eaves: 0.4 });
const boards = (walls) => ({ style: WOOD, walls, roof: 'gabled' });
const flats = (walls, more = { plain: 1, tiles: 1 }) => ({ style: LAMELLA, walls, roof: 'gabled', ...more });

export const LOOKS = {
  hrlWhite: render(WHITES), hrlWhiteBoards: boards(WHITES), hrlCream: render(CREAMS), hrlCreamBoards: boards(CREAMS), hrlYellow: render(YELLOWS), hrlYellowBoards: boards(YELLOWS),
  hrlRed: boards(['#8d4a3d']), hrlGreen: boards(['#d0d9c8']), hrlBlue: boards(['#c9d3da']),
  hrlFlatsYellow: boards(['#e0cc92', '#e3d3a0']), hrlFlatsCream: flats(['#e8e0cb', '#e5dbc2', '#e9e7df']),
  hrlSlab: flats(['#e6e3da', '#e2dfd4'], { plain: 1 }), hrlRow: { style: LAMELLA, plain: 1, walls: ['#e9e7e0'], roof: 'flat', cap: '#d9d7d0' },
  hrlWorkshop: flats(['#e9cfae'], { plain: 1 }), // by the south gate of the old prison, in the plaster of the prison; its gable carries a painting (landmarks/wall-paintings.js)
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [3341, -1142, 'hrlWhite'], [3348, -1127, 'hrlWhite'], [3366, -1149, 'hrlWhite'], [3373, -1135, 'hrlWhite'], [3234, -1082, 'hrlWhite'], [3324, -1095, 'hrlWhite'],
  [3392, -1088, 'hrlWhite'], [3392, -1109, 'hrlWhite'], [3411, -1110, 'hrlWhite'], [3201, -1065, 'hrlWhite'], [3215, -1073, 'hrlWhite'], [3250, -1041, 'hrlWhite'],
  [3258, -1066, 'hrlWhite'], [3271, -1074, 'hrlWhite'], [3311, -1067, 'hrlWhite'], [3318, -1052, 'hrlWhite'], [3334, -1080, 'hrlWhite'], [3348, -1049, 'hrlWhite'],
  [3371, -1047, 'hrlWhite'], [3204, -1010, 'hrlWhite'], [3233, -1033, 'hrlWhite'], [3238, -1017, 'hrlWhite'], [3270, -1005, 'hrlWhite'], [3376, -1001, 'hrlWhite'],
  [3183, -996, 'hrlWhite'], [3192, -975, 'hrlWhite'], [3232, -994, 'hrlWhite'], [3255, -996, 'hrlWhite'], [3374, -970, 'hrlWhite'], [3400, -996, 'hrlWhite'],
  [3181, -954, 'hrlWhite'], [3191, -928, 'hrlWhite'], [3270, -946, 'hrlWhite'], [3285, -947, 'hrlWhite'], [3299, -947, 'hrlWhite'], [3354, -946, 'hrlWhite'],
  [3390, -925, 'hrlWhite'], [3094, -917, 'hrlWhite'], [3166, -896, 'hrlWhite'], [3299, -882, 'hrlWhite'], [3362, -899, 'hrlWhite'], [3080, -879, 'hrlWhite'],
  [3088, -864, 'hrlWhite'], [3114, -873, 'hrlWhite'], [3231, -841, 'hrlWhite'], [3252, -876, 'hrlWhite'], [3347, -850, 'hrlWhite'], [3355, -878, 'hrlWhite'],
  [3147, -812, 'hrlWhite'], [3238, -808, 'hrlWhite'], [3264, -813, 'hrlWhite'], [3280, -825, 'hrlWhite'], [3289, -839, 'hrlWhite'], [3300, -809, 'hrlWhite'],
  [3311, -825, 'hrlWhite'], [3341, -819, 'hrlWhite'], [3366, -814, 'hrlWhite'], [3123, -798, 'hrlWhite'], [3131, -782, 'hrlWhite'], [3194, -800, 'hrlWhite'],
  [3208, -790, 'hrlWhite'], [3224, -785, 'hrlWhite'], [3244, -782, 'hrlWhite'], [3288, -797, 'hrlWhite'], [3334, -788, 'hrlWhite'], [3359, -766, 'hrlWhite'],
  [3362, -783, 'hrlWhite'], [3365, -799, 'hrlWhite'], [3202, -721, 'hrlWhite'], [3217, -751, 'hrlWhite'], [3206, -654, 'hrlWhite'], [3223, -660, 'hrlWhite'],
  [3245, -665, 'hrlWhite'], [3252, -647, 'hrlWhite'], [3267, -670, 'hrlWhite'], [3290, -642, 'hrlWhite'], [3310, -651, 'hrlWhite'], [3212, -630, 'hrlWhite'],
  [3232, -639, 'hrlWhite'], [3237, -611, 'hrlWhite'], [3256, -621, 'hrlWhite'], [3272, -631, 'hrlWhite'], [3363, -610, 'hrlWhite'], [3288, -569, 'hrlWhite'],
  [3307, -578, 'hrlWhite'], [3325, -589, 'hrlWhite'], [3343, -567, 'hrlWhite'], [3344, -600, 'hrlWhite'], [3359, -577, 'hrlWhite'], [3311, -550, 'hrlWhite'],
  [3328, -558, 'hrlWhite'], [3333, -534, 'hrlWhite'], [3351, -545, 'hrlWhite'], [3351, -515, 'hrlWhite'],
  [3338, -1207, 'hrlWhiteBoards'], [3345, -1193, 'hrlWhiteBoards'], [3352, -1178, 'hrlWhiteBoards'], [3359, -1164, 'hrlWhiteBoards'], [3331, -1125, 'hrlWhiteBoards'], [3247, -1089, 'hrlWhiteBoards'],
  [3262, -1098, 'hrlWhiteBoards'], [3278, -1105, 'hrlWhiteBoards'], [3285, -1082, 'hrlWhiteBoards'], [3292, -1111, 'hrlWhiteBoards'], [3303, -1084, 'hrlWhiteBoards'], [3314, -1118, 'hrlWhiteBoards'],
  [3343, -1103, 'hrlWhiteBoards'], [3361, -1105, 'hrlWhiteBoards'], [3365, -1091, 'hrlWhiteBoards'], [3183, -1061, 'hrlWhiteBoards'], [3210, -1041, 'hrlWhiteBoards'], [3227, -1047, 'hrlWhiteBoards'],
  [3245, -1056, 'hrlWhiteBoards'], [3287, -1041, 'hrlWhiteBoards'], [3301, -1047, 'hrlWhiteBoards'], [3341, -1063, 'hrlWhiteBoards'], [3368, -1076, 'hrlWhiteBoards'], [3192, -1036, 'hrlWhiteBoards'],
  [3229, -1005, 'hrlWhiteBoards'], [3284, -1011, 'hrlWhiteBoards'], [3297, -1018, 'hrlWhiteBoards'], [3311, -1025, 'hrlWhiteBoards'], [3329, -1011, 'hrlWhiteBoards'], [3351, -1003, 'hrlWhiteBoards'],
  [3375, -1031, 'hrlWhiteBoards'], [3403, -1011, 'hrlWhiteBoards'], [3200, -961, 'hrlWhiteBoards'], [3211, -997, 'hrlWhiteBoards'], [3219, -983, 'hrlWhiteBoards'], [3224, -969, 'hrlWhiteBoards'],
  [3259, -974, 'hrlWhiteBoards'], [3274, -974, 'hrlWhiteBoards'], [3289, -977, 'hrlWhiteBoards'], [3304, -976, 'hrlWhiteBoards'], [3320, -974, 'hrlWhiteBoards'], [3325, -994, 'hrlWhiteBoards'],
  [3343, -972, 'hrlWhiteBoards'], [3347, -988, 'hrlWhiteBoards'], [3359, -971, 'hrlWhiteBoards'], [3398, -967, 'hrlWhiteBoards'], [3398, -982, 'hrlWhiteBoards'], [3166, -947, 'hrlWhiteBoards'],
  [3309, -929, 'hrlWhiteBoards'], [3314, -946, 'hrlWhiteBoards'], [3335, -928, 'hrlWhiteBoards'], [3366, -925, 'hrlWhiteBoards'], [3043, -895, 'hrlWhiteBoards'], [3059, -902, 'hrlWhiteBoards'],
  [3120, -895, 'hrlWhiteBoards'], [3136, -901, 'hrlWhiteBoards'], [3173, -882, 'hrlWhiteBoards'], [3305, -913, 'hrlWhiteBoards'], [3327, -887, 'hrlWhiteBoards'], [3384, -893, 'hrlWhiteBoards'],
  [3386, -908, 'hrlWhiteBoards'], [3097, -847, 'hrlWhiteBoards'], [3122, -859, 'hrlWhiteBoards'], [3130, -845, 'hrlWhiteBoards'], [3149, -874, 'hrlWhiteBoards'], [3156, -860, 'hrlWhiteBoards'],
  [3165, -844, 'hrlWhiteBoards'], [3181, -869, 'hrlWhiteBoards'], [3188, -855, 'hrlWhiteBoards'], [3194, -841, 'hrlWhiteBoards'], [3226, -870, 'hrlWhiteBoards'], [3256, -861, 'hrlWhiteBoards'],
  [3258, -846, 'hrlWhiteBoards'], [3292, -853, 'hrlWhiteBoards'], [3315, -841, 'hrlWhiteBoards'], [3319, -855, 'hrlWhiteBoards'], [3325, -869, 'hrlWhiteBoards'], [3351, -863, 'hrlWhiteBoards'],
  [3378, -859, 'hrlWhiteBoards'], [3382, -874, 'hrlWhiteBoards'], [3105, -832, 'hrlWhiteBoards'], [3113, -816, 'hrlWhiteBoards'], [3137, -829, 'hrlWhiteBoards'], [3204, -827, 'hrlWhiteBoards'],
  [3219, -812, 'hrlWhiteBoards'], [3235, -826, 'hrlWhiteBoards'], [3260, -832, 'hrlWhiteBoards'], [3338, -805, 'hrlWhiteBoards'], [3344, -834, 'hrlWhiteBoards'], [3370, -829, 'hrlWhiteBoards'],
  [3139, -767, 'hrlWhiteBoards'], [3165, -779, 'hrlWhiteBoards'], [3173, -762, 'hrlWhiteBoards'], [3273, -763, 'hrlWhiteBoards'], [3291, -765, 'hrlWhiteBoards'], [3307, -766, 'hrlWhiteBoards'],
  [3314, -786, 'hrlWhiteBoards'], [3147, -751, 'hrlWhiteBoards'], [3158, -735, 'hrlWhiteBoards'], [3219, -726, 'hrlWhiteBoards'], [3233, -754, 'hrlWhiteBoards'], [3236, -730, 'hrlWhiteBoards'],
  [3249, -758, 'hrlWhiteBoards'], [3255, -735, 'hrlWhiteBoards'], [3280, -738, 'hrlWhiteBoards'], [3296, -740, 'hrlWhiteBoards'], [3314, -742, 'hrlWhiteBoards'], [3331, -742, 'hrlWhiteBoards'],
  [3348, -744, 'hrlWhiteBoards'], [3364, -744, 'hrlWhiteBoards'],
  [3397, -1058, 'hrlCream'], [3399, -1042, 'hrlCream'], [3198, -1023, 'hrlCream'], [3376, -986, 'hrlCream'], [3142, -888, 'hrlCream'], [3302, -898, 'hrlCream'],
  [3346, -905, 'hrlCream'], [3229, -855, 'hrlCream'], [3182, -812, 'hrlCream'], [3201, -747, 'hrlCream'], [3185, -716, 'hrlCream'],
  [3373, -1062, 'hrlCreamBoards'], [3395, -1073, 'hrlCreamBoards'], [3275, -1032, 'hrlCreamBoards'], [3355, -1018, 'hrlCreamBoards'], [3378, -1017, 'hrlCreamBoards'], [3118, -926, 'hrlCreamBoards'],
  [3136, -934, 'hrlCreamBoards'], [3255, -944, 'hrlCreamBoards'], [3393, -941, 'hrlCreamBoards'], [3105, -887, 'hrlCreamBoards'], [3172, -918, 'hrlCreamBoards'], [3193, -767, 'hrlCreamBoards'],
  [3258, -1025, 'hrlYellow'], [3327, -1030, 'hrlYellow'], [3174, -826, 'hrlYellow'], [3268, -787, 'hrlYellow'],
  [3400, -1027, 'hrlYellowBoards'], [3152, -941, 'hrlYellowBoards'], [3369, -944, 'hrlYellowBoards'], [3076, -910, 'hrlYellowBoards'], [3373, -844, 'hrlYellowBoards'],
  [3238, -970, 'hrlRed'], [3338, -946, 'hrlRed'], [3295, -868, 'hrlRed'],
  [3154, -910, 'hrlGreen'], [3331, -910, 'hrlGreen'], [3156, -794, 'hrlGreen'],
  [3355, -1035, 'hrlBlue'],
  [3294, -1201, 'hrlFlatsYellow'], [3208, -1162, 'hrlFlatsYellow'], [3251, -1182, 'hrlFlatsYellow'], [3312, -1161, 'hrlFlatsYellow'], [3164, -1140, 'hrlFlatsYellow'], [3227, -1121, 'hrlFlatsYellow'],
  [3270, -1142, 'hrlFlatsYellow'], [3182, -1101, 'hrlFlatsYellow'], [3130, -963, 'hrlFlatsYellow'], [3155, -975, 'hrlFlatsYellow'], [3049, -929, 'hrlFlatsYellow'], [3076, -940, 'hrlFlatsYellow'],
  [3103, -952, 'hrlFlatsYellow'], [3022, -917, 'hrlFlatsYellow'],
  [3213, -900, 'hrlFlatsCream'], [3252, -908, 'hrlFlatsCream'], [3054, -862, 'hrlFlatsCream'], [3069, -834, 'hrlFlatsCream'], [3083, -808, 'hrlFlatsCream'], [3099, -778, 'hrlFlatsCream'],
  [3113, -751, 'hrlFlatsCream'], [3132, -727, 'hrlFlatsCream'], [3386, -737, 'hrlFlatsCream'], [3167, -705, 'hrlFlatsCream'], [3218, -692, 'hrlFlatsCream'], [3254, -700, 'hrlFlatsCream'],
  [3293, -704, 'hrlFlatsCream'], [3333, -705, 'hrlFlatsCream'], [3372, -707, 'hrlFlatsCream'], [3183, -679, 'hrlFlatsCream'], [3334, -671, 'hrlFlatsCream'],
  [3308, -616, 'hrlSlab'], [3347, -638, 'hrlSlab'], [3270, -595, 'hrlSlab'],
  [3436, -1078, 'hrlRow', 60, 1, '#3f474e', 2], [3437, -1038, 'hrlRow', 60, 1, '#3f474e', 2], [3434, -993, 'hrlRow', 60, 1, '#3f474e', 2], [3423, -910, 'hrlRow', 60, 1, '#3f474e', 2], [3403, -818, 'hrlRow', 60, 1, '#3f474e', 2],
  [2988, -1038, 'hrlWorkshop'],
  [3129, -1172, 'hrlFlatsCream', 0, 0, '#cd8672'], // the map's colour mixes its orange tiles with the grey sheet of its dormers
];

const FLATS = new Set(['hrlFlatsYellow', 'hrlFlatsCream']);

/** Sets the looks, and the roofs that were read off the photo. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!b.look?.startsWith('hrl') || b.rs === 'flat') continue;
    b.gables = houseAt(ROOFS, b.r[0])?.[2] ?? (FLATS.has(b.look) && b.r[0].length > 8 ? 'W' : undefined); // flats round a corner: two wings
    b.attic = 1;
  }
  return found;
}
