// Härlanda: Kålltorps egnahem of 1923 to 1930, the wooden flats of the 1940s round it, the later villas and slabs in the south, and the long rows by Munkebäcksgatan.
// Colours are read by eye off the walls to the south in the city's aerial photos of 2021 and 2025. Whether a villa has boards or render is a guess: docs/reference/harlanda.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { ROOFS } from './harlanda-roofs.js';
import { LONG_ROWS, ROW_LOOKS } from './harlanda-rows.js';
import { TOPS } from './harlanda-tops.js';
import { houseAt, settleHouses } from './settle.js';

const WHITES = ['#e9e7df', '#e4e2da', '#ecebe4', '#e0ddd2'], CREAMS = ['#e8dfc6', '#e6dabb', '#e4d9c5'], YELLOWS = ['#dcc585', '#e0cc92', '#e3cf98'];
const render = (walls) => ({ style: LAMELLA, plain: 1, villa: 1, walls, roof: 'gabled', pitch: 0.75, eaves: 0.4 });
const boards = (walls, villa = 1) => ({ style: WOOD, villa, walls, roof: 'gabled' });
const hall = (gates) => ({ style: PLAIN, plain: 1, walls: ['#e6e2d8'], roof: 'gabled', pitch: 0.5, felt: '#8d8172', gates }); // a workshop with its doors towards the yard
const flats = (walls, more) => ({ style: LAMELLA, plain: 1, walls, roof: 'gabled', ...more });

export const LOOKS = {
  ...ROW_LOOKS,
  hrlWhite: render(WHITES), hrlWhiteBoards: boards(WHITES), hrlCream: render(CREAMS), hrlCreamBoards: boards(CREAMS), hrlYellow: render(YELLOWS), hrlYellowBoards: boards(YELLOWS),
  hrlRed: boards(['#8d4a3d']), hrlGreen: boards(['#d0d9c8']), hrlBlue: boards(['#c9d3da']),
  hrlFlatsYellow: boards(['#e0cc92', '#e3d3a0'], 0), hrlFlatsCream: flats(['#e8e0cb', '#e5dbc2', '#e9e7df'], { tiles: 1 }), hrlFlatsTin: flats(['#e8e0cb'], { tiles: 1, tin: '#8b979f' }),
  hrlSlab: flats(['#e6e3da', '#e2dfd4']),
  hrlWorkshop: flats(['#e9cfae'], { villa: 1, pitch: 0.72, sheet: '#46525b', hipAt: [2989.7, 1025] }), // by the south gate of the old prison, in the plaster of the prison; its south end is hipped
  hrlShop: flats(['#e4e0d4'], { hall: 1, roof: 'flat', cap: '#d9d8d2', deck: ['#c9c9c5'], stack: 0 }), // the low wing in the south under white felt
  hrlClub: flats(['#e6dfcb'], { pitch: 0.3, sheet: '#566470' }), // the long house beside the football ground
  // Danska vägen and the cemetery
  hrlHallEast: hall([0.89, 0.45]), hrlHallNorthEast: hall([0.72, 0.69]), hrlHallNorthWest: hall([-0.82, 0.57]),
  hrlGarage: { style: PLAIN, plain: 1, walls: ['#dcd6c8'], roof: 'gabled', felt: '#c8694a', gates: [-0.65, -0.76] },
  hrlSlabGarage: { style: PLAIN, plain: 1, walls: ['#dedbd2'], roof: 'flat', cap: '#80868a', board: 0.2, deck: ['#6d7276'], gates: [-0.5, 0.87] }, // between the slabs in the south
  hrlDriveNorth: { style: PLAIN, plain: 1, walls: ['#dedbd2'], roof: 'gabled', pitch: 0.12, eaves: 0, sheet: '#8a8c98', gates: [-0.5, 0.87] }, hrlDriveWest: { style: PLAIN, plain: 1, walls: ['#dedbd2'], roof: 'flat', cap: '#80868a', board: 0.2, deck: ['#8f9092'], gates: [-0.9, -0.45] }, // doors towards their drives
  hrlVillaGarage: { style: PLAIN, walls: ['#e6e3da'], roof: 'gabled', pitch: 0.35, felt: '#c98058', gates: [0.42, -0.9], street: 1 }, // against the side of a villa, from corner to corner
  hrlFlatsGarage: { style: PLAIN, plain: 1, walls: ['#e6d9b8'], roof: 'gabled', gates: [0, 1] }, // between the flats by the old prison
  hrlHut: { style: PLAIN, plain: 1, walls: ['#8f918d'], roof: 'gabled', pitch: 0.1, eaves: 0, sheet: '#83837f' }, // huts beside the tracks
  hrlKiosk: { style: LAMELLA, plain: 1, hall: 1, walls: ['#d8d4ca'], roof: 'flat', cap: '#3c4247', deck: ['#4d555c'], stack: 0, shop: { to: [[-0.66, -0.75]], h: 2.3, min: 8, every: 9, canopy: '#3c4247', portal: '#4d555c' } }, // glass towards the street
  hrlParlan: flats(['#e8dfc6'], { villa: 1 }), hrlOffices: flats(['#e4e0d4'], { roof: 'flat', cap: '#d6d3c8', deck: ['#77704e', '#6f6a48'], planted: 1 }),
};

// Middle of each house on the map (x east, z south, metres), by look.
const HOUSES = {
  hrlWhite: [
    [3187, -648], [3286, -672], [3305, -673], [3026, -889],
    [3341, -1142], [3348, -1127], [3366, -1149], [3373, -1135], [3234, -1082], [3324, -1095], [3392, -1088], [3392, -1109], [3411, -1110], [3201, -1065],
    [3215, -1073], [3250, -1041], [3258, -1066], [3271, -1074], [3311, -1067], [3318, -1052], [3334, -1080], [3348, -1049], [3371, -1047], [3204, -1010],
    [3233, -1033], [3238, -1017], [3270, -1005], [3376, -1001], [3183, -996], [3192, -975], [3232, -994], [3255, -996], [3374, -970], [3400, -996],
    [3181, -954], [3191, -928], [3270, -946], [3285, -947], [3299, -947], [3354, -946], [3390, -925], [3094, -917], [3166, -896], [3299, -882],
    [3362, -899], [3080, -879], [3088, -864], [3114, -873], [3231, -841], [3252, -876], [3347, -850], [3355, -878], [3147, -812], [3238, -808],
    [3264, -813], [3280, -825], [3289, -839], [3300, -809], [3311, -825], [3341, -819], [3366, -814], [3123, -798], [3131, -782], [3194, -800],
    [3208, -790], [3224, -785], [3244, -782], [3288, -797], [3334, -788], [3359, -766], [3362, -783], [3365, -799], [3202, -721], [3217, -751],
    [3206, -654], [3223, -660], [3245, -665], [3252, -647], [3267, -670], [3290, -642], [3310, -651], [3212, -630], [3232, -639], [3237, -611],
    [3256, -621], [3272, -631], [3363, -610], [3288, -569], [3307, -578], [3325, -589], [3343, -567], [3344, -600], [3359, -577], [3311, -550],
    [3328, -558], [3333, -534], [3351, -545], [3351, -515],
  ],
  hrlWhiteBoards: [
    [3338, -1207], [3345, -1193], [3352, -1178], [3359, -1164], [3331, -1125], [3247, -1089], [3262, -1098], [3278, -1105], [3285, -1082], [3292, -1111],
    [3303, -1084], [3314, -1118], [3343, -1103], [3361, -1105], [3365, -1091], [3183, -1061], [3210, -1041], [3227, -1047], [3245, -1056], [3287, -1041],
    [3301, -1047], [3341, -1063], [3368, -1076], [3192, -1036], [3229, -1005], [3284, -1011], [3297, -1018], [3311, -1025], [3329, -1011], [3351, -1003],
    [3375, -1031], [3403, -1011], [3200, -961], [3211, -997], [3219, -983], [3224, -969], [3259, -974], [3274, -974], [3289, -977], [3304, -976],
    [3320, -974], [3325, -994], [3343, -972], [3347, -988], [3359, -971], [3398, -967], [3398, -982], [3166, -947], [3309, -929], [3314, -946],
    [3335, -928], [3366, -925], [3043, -895], [3059, -902], [3120, -895], [3136, -901], [3173, -882], [3305, -913], [3327, -887], [3384, -893],
    [3386, -908], [3097, -847], [3122, -859], [3130, -845], [3149, -874], [3156, -860], [3165, -844], [3181, -869], [3188, -855], [3194, -841],
    [3226, -870], [3256, -861], [3258, -846], [3292, -853], [3315, -841], [3319, -855], [3325, -869], [3351, -863], [3378, -859], [3382, -874],
    [3105, -832], [3113, -816], [3137, -829], [3204, -827], [3219, -812], [3235, -826], [3260, -832], [3338, -805], [3344, -834], [3370, -829],
    [3139, -767], [3165, -779], [3173, -762], [3273, -763], [3291, -765], [3307, -766], [3314, -786], [3147, -751], [3158, -735], [3219, -726],
    [3233, -754], [3236, -730], [3249, -758], [3255, -735], [3280, -738], [3296, -740], [3314, -742], [3331, -742], [3348, -744], [3364, -744],
  ],
  hrlCream: [
    [3397, -1058], [3399, -1042], [3198, -1023], [3376, -986], [3142, -888], [3302, -898], [3346, -905], [3229, -855], [3182, -812], [3201, -747],
    [3185, -716],
  ],
  hrlCreamBoards: [
    [3373, -1062], [3395, -1073], [3275, -1032], [3355, -1018], [3378, -1017], [3118, -926], [3136, -934], [3255, -944], [3393, -941], [3105, -887],
    [3172, -918], [3193, -767],
  ],
  hrlYellow: [
    [3258, -1025], [3327, -1030], [3174, -826], [3268, -787],
  ],
  hrlYellowBoards: [
    [3400, -1027], [3152, -941], [3369, -944], [3076, -910], [3373, -844],
  ],
  hrlRed: [
    [3238, -970], [3338, -946], [3295, -868],
  ],
  hrlGreen: [
    [3154, -910], [3331, -910], [3156, -794],
  ],
  hrlBlue: [
    [3355, -1035],
  ],
  hrlFlatsYellow: [
    [3294, -1201], [3199, -1167], [3221, -1162], [3251, -1182], [3312, -1161], [3155, -1144], [3178, -1140], [3227, -1121], [3270, -1142], [3173, -1105], [3197, -1100], [3130, -963], [3155, -975],
    [3049, -929], [3076, -940], [3103, -952], [3022, -917],
  ],
  hrlFlatsCream: [
    [3054, -862], [3069, -834], [3083, -808], [3099, -778], [3113, -751], [3132, -727], [3386, -737], [3167, -705],
    [3218, -692], [3254, -700], [3293, -704], [3333, -705], [3372, -707], [3183, -679], [3334, -675],
  ],
  hrlSlab: [
    [3308, -616], [3347, -638], [3270, -595],
  ],
  hrlWorkshop: [[2988, -1038]], hrlShop: [[3341, -666]], hrlClub: [[3032, -985]],
  hrlSlabGarage: [[3251.8, -590.2], [3288.9, -609.4], [3325.8, -631.6]], hrlFlatsGarage: [[3061.7, -940.5]], hrlVillaGarage: [[3252.9, -1092]], hrlDriveNorth: [[3160.3, -912.7]], hrlDriveWest: [[3181.2, -862.1]], hrlHut: [[2983, -1147], [3137, -1205]],
  // The works yard: halls of two roofs side by side, cut in pipeline/blocks/ostra_kyrkogarden.py; then the garage, the kiosk, the house Pärlan and the offices
  hrlHallEast: [[2289.9, -835.4], [2286.5, -842.1], [2300.0, -811.4], [2296.1, -817.1]], hrlHallNorthEast: [[2318.2, -792.3], [2312.5, -797.4]], hrlHallNorthWest: [[2347.3, -810.0], [2342.8, -804.0]],
  hrlGarage: [[2336.5, -784]], hrlKiosk: [[2324.3, -772.1]], hrlParlan: [[2258.9, -898.4]], hrlOffices: [[2417.8, -779.5]],
};
// These also have a height, a colour of the roof or a number of floors: the fields of ./settle.js.
const MORE = [
  ...LONG_ROWS,
  [3213, -900, 'hrlFlatsCream', 0, 0, '#cf9468'], [3252, -908, 'hrlFlatsCream', 0, 0, '#ad9086'], // round a corner; some stairs have other tiles: harlanda-tops.js
  [3129, -1172, 'hrlFlatsTin', 0, 0, '#e0a878'], // the map's colour mixes its orange tiles with the grey sheet of its dormers
];

// Villas with one door, in the inner corner, under a canopy or behind steps in the base map. canopy_doors.py finds them too, but entrances.js gives no door to a wall this short.
const CORNER_DOORS = [[3400.0, -995.8, [3395.4, -995.4]], [3398.3, -981.8, [3393.9, -981.0]], [3274.7, -1032.4, [3272.5, -1028.1]], [3211.2, -996.6, [3205.2, -996.8]]];

/** Sets the looks, and the roofs that were read off the photo. Returns how many houses it found. */
export function settle(buildings) {
  const listed = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look]));
  const found = settleHouses(buildings, [...listed, ...MORE], LOOKS);
  for (const b of buildings) {
    if (!b.look?.startsWith('hrl') || b.rs === 'flat') continue;
    const roundCorner = b.look.startsWith('hrlFlats') && b.r[0].length > 8;
    b.gables = houseAt(ROOFS, b.r[0])?.[2] ?? (roundCorner ? 'W' : undefined); // flats round a corner: two wings
    b.attic = 1;
    b.doors = houseAt(CORNER_DOORS, b.r[0])?.[2] ?? b.doors;
    if ((b.tops = houseAt(TOPS, b.r[0])?.[2])) b.panes = ''; // what the photo shows; roof windows then only from there
  }
  return found;
}
