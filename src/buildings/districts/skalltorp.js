// The villas of Skälltorp, between the works along the railway and the wooded hill beyond the northern edge of the map (T65). Outlines and heights: pipeline/beyond_edge.py (skalltorp).
// Roofs, solar panels and the colours of the tall walls are read off the city's aerial photo of 2025, where walls to the south can be seen at a slant; no photo from the street was found,
// so doors, windows and the walls to the north are assumed.
import { signedArea } from '../shapes.js';
import { LAMELLA, MODERN, PLAIN } from '../styles.js';
import { WHITE } from './grimmered.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const PALE = '#e6e4dc', DARK = '#454d53', LANE = [0.97, 0.24]; // the lane east of the garages
/** Houses of two floors under a low roof of dark felt. */
const low = { style: LAMELLA, walls: [PALE], brick: 0, roof: 'gabled', pitch: 0.24, sheet: '#4d565d', eaves: 0.4, soffit: PALE, plain: 1, stack: 0, lights: 0 };
const twin = (x, z) => [x, z, low, 0, 0, '#4d565d', 2];
const single = (x, z) => [x, z, { ...low, sheet: '#697177' }, 0, 0, '#697177', 2];
/** Rows of one floor under grey sheet. */
const row = (x, z) => [x, z, { ...low, pitch: 0.12, sheet: '#757b7a' }, 0, 0, '#757b7a', 1];
/** A room or a wing of one floor built onto a house, which the map does not have: pipeline/skalltorp-sheds.json. */
const wing = (x, z, sheet, more = { roof: 'flat', felt: sheet, cap: sheet }) => [x, z, { style: PLAIN, plain: 1, walls: [PALE], sheet, stack: 0, noPlant: 1, ...more }, 0, 0, sheet];
const LOW_GABLE = { roof: 'gabled', pitch: 0.3, eaves: 0.25 };
const garages = (x, z, gates = LANE) => [x, z, { style: PLAIN, plain: 1, walls: [PALE], roof: 'flat', felt: DARK, cap: DARK, gates }];
/** Terraces of one floor in the north, some with orange boards on the end wall that the photo shows. */
const terrace = (x, z, end) => [x, z, { ...low, pitch: 0.3, sheet: '#56616a', ...end }, 0, 0, '#56616a', 1];
const ORANGE = { gable: '#c2603a', ends: 0.6 };
/** Houses of one floor round a small yard each, under grey felt. */
const yardHouse = (x, z, felt = '#79828a') => [x, z, { style: LAMELLA, walls: [PALE], brick: 0, roof: 'flat', felt, cap: DARK, plain: 1, stack: 0, lights: 0 }, 0, 0, felt, 1];

const { LOOKS, named: HOUSES } = nameLooks('skalltorp', [
  ...[[-519, -3096], [-513, -3073], [-503, -3035], [-497, -3011], [-491, -2988]].map((p) => twin(...p)),
  ...[[-499, -3112], [-494, -3094], [-489, -3075], [-481, -3043], [-477, -3029], [-472, -3014], [-468, -2998]].map((p) => single(...p)),
  row(-459, -2976), row(-486, -2965),
  ...[[-540, -3104], [-534, -3082], [-530, -3066], [-521.6, -3033.4], [-517.9, -3018.6], [-512, -2995.3], [-505.6, -2971.5], [-501.6, -2955.3]].map((p) => garages(...p)),
  ...[[-490, -3081], [-499.5, -3118], [-477.4, -3035], [-494.6, -3099.4], [-468.7, -3003.8], [-481.4, -3049.3], [-474.4, -3019.5], [-470.4, -3009]].map((p) => wing(...p, '#485860')), // behind the houses of two floors
  ...[[-427.9, -2902.7, '#607080'], [-313.2, -2775.4, '#485050'], [-366.2, -3104.8, '#3a4450'], [-367.9, -2859, '#505860'], [-302, -3006, '#d8d0c8'], [-406.7, -2858.2, '#586878'], [-429.2, -2797.5, '#707070'],
    [-392.7, -3062.3, '#708090'], [-415.6, -3102.7, '#606870']].map((p) => wing(...p)),
  ...[[-391, -2713.4, '#48566a'], [-410.6, -3019.6, '#82362f'], [-376.4, -2838.5, '#a8674c'], [-401.8, -2821.5, '#b0694c']].map((p) => wing(...p, LOW_GABLE)),
  [-424, -3056, { ...low, pitch: 0.45, sheet: '#77787a' }, 0, 0, '#77787a'], // the photo shows sun on it, not its colour
  [-303, -2778, { style: PLAIN, plain: 1, walls: ['#c9cdcc'], roof: 'pyramidal', pitch: 0.3, sheet: '#c3cbd0', stack: 0, noPlant: 1 }], // a round tent of pale sheets
  [-486, -2924, { style: MODERN, walls: ['#d9c9a0'], brick: 0, roof: 'hipped', pitch: 0.35, eaves: 0.6, sheet: '#7a7470', stack: 0 }],
  // north of z -3120
  ...[[-546, -3266], [-524, -3249], [-555, -3243], [-536, -3226], [-543, -3191], [-537, -3167], [-531, -3144], [-525, -3120]].map((p) => twin(...p)),
  ...[[-522, -3203], [-518, -3187], [-513, -3168], [-508, -3149], [-504, -3131]].map((p) => single(...p)),
  ...[[-509, -3155.2], [-518.6, -3192.5], [-504.3, -3136.6], [-513.8, -3173.8], [-522.5, -3208.9]].map((p) => wing(...p, '#485860')),
  ...[[-558, -3175], [-552, -3151], [-546, -3127], [-563, -3194]].map((p) => garages(...p)),
  garages(-552, -3226, [-0.24, 0.97]), garages(-522, -3231, [-0.24, 0.97]), garages(-561, -3259, [0.24, -0.97]), garages(-528, -3268, [0.24, -0.97]), // round the square between the houses
  ...[[-297.2, -3283.7], [-314.6, -3281.8], [-338.6, -3278.8]].map((p) => garages(...p, [-0.17, -0.98])), // by the terraces: these to the street, the others to the lane
  garages(-293.6, -3264.7, [-0.25, 0.97]), garages(-273.1, -3257.1, [-0.25, 0.97]), garages(-252.9, -3249.2, [-0.97, -0.25]),
  wing(-307.7, -3262.1, '#6c7479'), wing(-343.6, -3247.4, '#6c7479'),
  terrace(-324, -3271, ORANGE), terrace(-288, -3239, ORANGE), terrace(-348, -3267), terrace(-308, -3246), terrace(-268, -3231),
  ...[[-494, -3236], [-476, -3236], [-458, -3237], [-440, -3237], [-422, -3237], [-404, -3238]].map((p) => yardHouse(...p)),
  yardHouse(-496, -3275, '#5a656e'), yardHouse(-495, -3259, '#5a656e'), yardHouse(-471, -3200, '#525c65'), yardHouse(-491, -3194, '#525c65'),
  [-478, -3144, { ...low, pitch: 0.35, sheet: '#7b8794' }, 0, 0, '#7b8794', 2],
  ...[[-304.7, -3181.6, '#a0a0a0'], [-600.2, -3168.1, '#384050'], [-533, -3175, '#e8f0f0'], [-471.7, -3132.8, '#708090'], [-309.6, -3159.3, '#e0e0da']].map((p) => wing(...p)),
  wing(-275.8, -3274.2, '#b8663a', LOW_GABLE),
]);
export { LOOKS };

// [x, z of the middle of the house in metres, east and south, roof in the words of gables.js, panels in those of panels.js, colour of the tiles where panels leave too little of them to measure]. '' is a plain ridge along the house, where the map had none or a flat roof.
const ROOFS = [
  // the red houses west of the railway street, and the sheds between them
  [-586, -3097, ''], [-599, -3095, ''], [-590, -3088, 'Hip'],
  // north of the street that climbs the hill
  [-450, -3119, 'Hip'], [-420, -3119, ''], [-369, -3116, 'V'], [-472, -3116, 'D@1.5:4'], [-312, -3115, ''], [-341, -3113, 'V'], [-9, -3107, 'V'], [-364, -3097, 'u@0.5:3'], [-465, -3095, ''], [-412, -3094, ''],
  [-440, -3088, 'Hip U@0.8:4'], [-332, -3086, ''], [-464, -3085, 'D@1.3:4', '-6:0.4,0.7:4 3:5.8,0.7:4 -6:-1.2,-3.8:-0.7'], [-331, -3078, ''], [-452, -3130, ''], [-326, -3071, ''],
  // south of it, the western streets
  [-369, -3066, ''], [-355, -3065, '', '-8.4:-1,0.5:4.2'], [-387, -3064, 'U@-0.5:3.4'], [-455, -3055, ''], [-274, -3050, ''], [-321, -3046, ''], [-451, -3044, 'UD@0:4.5'], [-346, -3041, 'V L@-1:5'],
  [-380, -3037, 'I ~0.35'], [-315, -3029, ''], [-415, -3025, 'Hip', '-3.6:-1,-1.2:1.2 0:4,-3.8:-2.4 -1.5:2.4,2.4:3.9'], [-348, -3020, ''], [-279, -3018, 'W'], [-440, -3014, 'U@-3.7:2.6 U@1.3:2.6'], [-305, -3013, 'U@0:5'],
  [-371, -3008, 'U@-0.5:3.2 D@1:3'], [-408, -3004, 'I'], [-343, -3002, 'Hip', '-3.6:4,-3.9:-1'], [-305, -2994, ''], [-331, -2988, 'V L@1:4.4'], [-273, -2984, ''], [-360, -2981, ''], [-259, -2979, 'V'], [-305, -2979, ''],
  [-427, -2978, ''], [-400, -2972, 'U@-0.5:3'], [-326, -2969, ''], [-292, -2967, 'V L@-0.5:3'], [-353, -2973, ''], [-362, -2964, 'V'], [-321, -2951, 'V L@0:3.5'], [-350, -2946, 'u@-0.5:3.6'], [-389, -2943, ''],
  [-447, -2942, ''], [-415, -2940, 'u@0.5:3.4'], [-285, -2932, ''], [-314, -2924, 'U@-0.6:2.6'], [-344, -2922, 'U@0:3'],
  // from the bend of the street down to the old edge of the map
  [-376, -2911, 'UD@3.8:4'], [-400, -2908, ''], [-292, -2905, 'I'], [-423, -2903, ''], [-309, -2900, ''], [-456, -2898, ''], [-332, -2898, 'U@-0.5:3'], [-489, -2896, 'Hip'], [-363, -2892, 'V L@-0.3:4.8'], [-395, -2885, ''],
  [-428, -2880, ''], [-315, -2875, ''], [-451, -2874, ''], [-469, -2872, 'U@0.3:3 D@1.5:2.6'], [-337, -2867, 'U@0:7'], [-360, -2859, 'V L@0.8:6'], [-385, -2857, ''], [-413, -2853, 'd@0.2:2.4'], [-437, -2849, 'd@0.3:3'],
  [-309, -2848, 'U@0.7:3.6'], [-282, -2847, 'U@0:3'], [-344, -2846, ''], [-331, -2844, 'U@-0.2:2.5'], [-461, -2844, 'u@0.8:5'], [-356, -2838, ''], [-384, -2833, ''], [-404, -2828, ''], [-428, -2824, ''], [-452, -2819, 'V L@1:2.6'],
  [-300, -2817, ''], [-358, -2808, 'u@-1.3:3.6'], [-319, -2805, 'U@-0.5:2.5'], [-377, -2804, ''], [-400, -2799, '', '-5.2:-1.6,-3.8:-0.6 -5.2:-3.8,0.5:3.8 2.2:5.1,0.5:3.8'], [-423, -2795, ''], [-445, -2791, '', '-5.5:5.5,0.6:4'],
  [-309, -2766, ''], [-435, -2763, ''], [-331, -2760, ''], [-352, -2756, ''], [-446, -2756, 'D@-1.6:3 D@2.4:3'], [-373, -2754, 'W'], [-395, -2751, 'D@0:5'], [-417, -2747, 'UD@-1:4'], [-330, -2728, ''], [-463, -2827, ''],
  [-351, -2727, 'Hip U@0.5:3.6 D@2.5:3.6'], [-372, -2725, ''], [-392, -2722, 'd@-1:2'], [-413, -2720, 'u@-0.2:3'],
  // north of z -3120
  [-626, -3287, 'u@-1.5:7.5'], [-269, -3277, '', '-5:4.8,0.5:3.7 -5:-0.4,-3.7:-0.6 0.3:5,-3.7:-0.6', '#b8663a'], [-463, -3273, 'U@-1.5:3.5'], [-245, -3272, ''], [-442, -3270, ''], [-431, -3267, ''], [-411, -3267, 'U@0:3.2', '-5.2:6.6,-4.2:-1'],
  [-376, -3265, ''], [-317, -3218, ''], [-292, -3209, ''], [-367, -3205, ''], [-332, -3197, ''], [-298, -3187, ''], [-306, -3165, ''], [-381, -3158, ''], [-426, -3145, ''], [-349, -3139, ''], [-604, -3138, ''],
  [-592, -3168, ''], [-366, -3237, ''], [-598, -3178, '', '-3:5,0.6:5 -3:5,-5.2:-0.8', '#b5744e'], [-356, -3176, 'V'], [-474, -3170, 'UD@1:5'], [-461, -3167, 'V'], [-592, -3157, '', '-2.5:5,0.8:4.4 -2.5:5,-4.8:-1', '#b5744e'],
  [-457, -3147, '', '-2.6:6.3,0.8:4.2 -3.8:5.6,-4.4:-0.6'], [-314, -3145, '', '-6:5.5,-3.9:-0.4'], [-375, -3138, 'V'], [-586, -3135, '', '-1.8:5,-4.6:-2'],
];

/** The panels alone, for tests/solar-panels.mjs. */
export const PANELS = ROOFS.filter((r) => r[3]).map(([x, z, , solar]) => [x, z, solar]);

const AREA = [-645, -3290, 0, -2712], HOME = 45, WEST = [-505, -3040]; // m: x0, z0, x1, z1; m2; west of this and south of it are the works of railway-works.js
const N = [0, 1], E = [1, 0], S = [0, -1], W = [-1, 0]; // east, north
/** Buildings of 28 to 60 m2 without a kind in the map: these are garages, each with the way to its street or drive. The others are sheds. */
const GARAGES = {
  '-423,-3269': N, '-592,-3168': E, '-459,-3159': E,
  '-452,-3130': E, '-455,-3055': W, '-375,-2992': W, '-280,-2987': S, '-381,-2982': W, '-378,-2973': W, '-372,-2954': W, '-312,-2934': N, '-376,-2925': N, '-321,-2900': N, '-344,-2846': N, '-465,-2812': N,
};
const CREAM = ['#e6d9b8', '#e3d4b4'];

/** Sets the looks of the listed houses, and roofs, panels and walls of the villas. Nearly every wall that the photo shows is white or cream. */
export function settle(buildings) {
  const placed = settleHouses(buildings, HOUSES, LOOKS), roofs = new Map(ROOFS.map((r) => [`${r[0]},${r[1]}`, r]));
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]).map(Math.round);
    if (LOOKS[b.look]?.gates) Object.assign(b, { c: 'garage', g: 1 }); // only garages get gates
    if (x < AREA[0] || x > AREA[2] || z < AREA[1] || z > AREA[3] || (x < WEST[0] && z > WEST[1])) continue;
    if (b.look) continue;
    const roof = roofs.get(`${x},${z}`);
    if (roof?.[3]) b.solar = roof[3];
    if (roof?.[2]) b.gables = roof[2];
    if (roof?.[4]) b.rc = roof[4];
    b.rs = !roof ? 'flat' : /Hip/.test(roof[2]) ? 'hipped' : 'gabled';
    const area = Math.abs(signedArea(b.r[0])) / 100;
    if (!b.c && area > 28 && area < 60) { b.lane = GARAGES[`${x},${z}`]; b.c = b.lane ? 'garage' : 'shed'; }
    if (area > HOME) {
      const paint = (x + z) % 5 ? WHITE : CREAM;
      b.fc = paint[Math.abs(x * 3 + z) % paint.length];
    }
  }
  return placed;
}
