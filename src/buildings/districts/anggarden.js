// Änggården's garden suburb of 1915 to 1950, the Botanical Garden's houses and the university's on Medicinareberget, house by house: two floors of
// painted boards under tiles, not barn red. What is written, measured and guessed is in docs/reference/anggarden.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const RED_SHEET = { col: '#9a5a4b', every: 7 }, GREY = '#7d868a', DARK = '#4c5861', BRICK = '#8f5d4c', YELLOW = '#b99f74', COPPER = '#8db5a6';
const WHITE = '#e6e3da', CREAM = '#e0cf9f', STONE = '#c6cbca', MOSS = '#bfc9b3', PINK = '#dcbfae';
const boarded = (walls, roof, pitch = 0.75) => ({ style: WOOD, walls, roof, dormers: RED_SHEET, pitch });
/** A row or pair of the 1920s, hipped, or of the 1930s, ridged, each in one colour with small dormers in red sheet. */
const row = (wall, roof) => boarded([wall], roof);
const flat = (deck, cap = '#c9cbc8', more) => ({ roof: 'flat', deck: [deck], cap, board: 0.4, ...more });
const brick = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, sober: 2, ...more });
const render = (walls, more) => ({ style: LAMELLA, walls, plain: 1, sober: 2, ...more });
/** A window as part of a row house's front, see terrace.js: from `u`, `w` wide, a bar about every half metre. */
const panes = (u, w, y) => ({ win: Math.round(w / 0.5), u, w, y });

export const LOOKS = {
  // At Linnéplatsen: the low pavilion whose pale sheet slopes up to a flat middle (its orange front is what OpenStreetMap says). In Slottsskogen and
  // beside it: the art school, flat and dark; two kindergartens under pale sheet, walls guessed.
  slotPavilion: { style: MODERN, walls: ['#c9914f'], seed: 60, roof: 'flat', sheet: '#c2c5bd', skirt: [4.6, 1.1, '#6f7273'] },
  slotDome: render(['#8f7d68'], flat('#3f464c', '#5b6166')),
  slotPale: render(['#d8d2c4'], flat('#c4c5bf', '#dcdad2')),
  angRowWhite: row(WHITE, 'hipped'), angRowYellow: row(CREAM, 'hipped'), angRowGrey: row(STONE, 'hipped'), angRowGreen: row(MOSS, 'hipped'),
  angBoardWhite: row(WHITE, 'gabled'), angBoardYellow: row(CREAM, 'gabled'), angBoardGrey: row(STONE, 'gabled'), angBoardGreen: row(MOSS, 'gabled'), angBoardPink: row(PINK, 'gabled'),
  // Villas along the wood's edge and south of Apotekaregatan; the tarred ones, and no. 6 in grey-blue.
  angVilla: boarded([WHITE, CREAM, STONE, MOSS, WHITE, PINK], 'hipped', 0.7),
  angVillaTurned: { ...boarded([WHITE], 'hipped', 0.7), bend: 1 }, // round a corner
  angVillaGreen: { style: WOOD, walls: [WHITE], roof: 'gabled', sheet: COPPER },
  angVillaOld: boarded([CREAM, WHITE, '#8a6a4c', STONE, '#b08a55'], 'hipped', 0.9),
  angVillaRed: { style: WOOD, walls: [WHITE], roof: 'hipped', sheet: '#8c3a40' },
  angVillaSheet: { style: WOOD, walls: [WHITE, STONE], roof: 'gabled', felt: '#8d8a84' },
  angTarred: { style: WOOD, walls: ['#4a3a30', '#54433a'], roof: 'gabled', dormers: 1, pitch: 0.95 },
  angBlue: { style: WOOD, walls: ['#8796a1'], roof: 'gabled', felt: '#b98f7c', dormers: 1, pitch: 0.95 },
  // Villas of the 1950s and later under low, dark roofs; two under dark hips.
  angSheet: render(['#d9d5ca', '#c9b9a0', '#a88d78'], flat(DARK, '#454e55')),
  angDark: { style: WOOD, walls: ['#8b7f70'], roof: 'hipped', bend: 1, felt: '#5e5a55', tiles: 1, pitch: 0.45 },
  // The tram hall Slottsskogen, two roofs side by side; the orange walls are OpenStreetMap's. The pair of the 1950s beside the dark hips has brown tiles.
  angTrams: { style: INDUSTRY, walls: ['#c98d68'], brick: 1, ...flat('#5f6972', '#8b9398') },
  angTramsPale: { style: INDUSTRY, walls: ['#c98d68'], brick: 1, ...flat('#a4b3b2', '#b9c3c2') },
  angBrown: { style: WOOD, walls: ['#8b7f70'], roof: 'gabled', pitch: 0.55 },
  // The three villas of 1938: white cubes, a terrace round the top floor (its shadow is in the photo, its width a guess).
  angCube: render(['#eceae4'], flat('#c4c8c8', '#e6e5e0', { fresh: 1, set: [2.7, 2.4, '#eceae4'], hall: 2 })),
  // PLAIN, or a garage gets the windows of a house instead of its doors.
  angGarage: { style: PLAIN, walls: [WHITE, '#8c4336', CREAM], roof: 'gabled', pitch: 0.45 },
  angStoreRed: { style: PLAIN, walls: [WHITE], roof: 'gabled', sheet: '#b0605c', pitch: 0.45 },
  angGarageDark: { style: PLAIN, walls: ['#8b7f70'], roof: 'hipped', felt: '#5e5a55', pitch: 0.45 },
  angGarageFlat: { style: PLAIN, walls: ['#d9d5ca'], ...flat(DARK, '#454e55') },
  // The two long rows of 1939 along the main road, with wooden fronts of 1989 under dark sheet.
  angHsb: { style: WOOD, walls: ['#dcdad2'], roof: 'gabled', sheet: '#5d696d', pitch: 0.18, sober: 2 },
  // The teachers' house of 1923 round its garden, and the eight rendered slabs of 1945.
  angTeachers: { style: WOOD, walls: ['#8c99a3'], roof: 'hipped', tiles: 1, pitch: 0.75 },
  angSlab: render(['#e0dac8'], { roof: 'gabled', pitch: 0.4, eaves: 0.4, stacks: { every: 11, rows: [1.4], to: [0.95, 0.3], from: 8 } }),
  // Änggårdsplatsen, 1915: rendered homes in a row under one very steep roof of orange tiles, a chimney on each wall between two; the end houses stand across it. The dormers are
  // seen on the aerial photo, the windows and doors are a guess.
  angPlats: { style: LAMELLA, seed: 6, walls: ['#e6dcb8'], blind: 1, plain: 1, roof: 'gabled', pitch: 0.95, eaves: 0.3, felt: '#dc9c76', boxes: { col: '#a85c43', every: 8.75, sill: 1.6, to: [-0.18, -0.98] }, stacks: { every: 8.75, to: [0.18, 0.98], from: 0.45, size: [0.45, 0.6] },
    terrace: { unit: 8.75, white: WHITE, fronts: [
      { to: [0.18, 0.98], parts: [{ door: '#5c4a3a', u: 1, w: 1, over: 1 }, panes(3, 1.2, [1.1, 2.4]), panes(6, 1.5, [1.1, 2.4]), panes(0.9, 1.1, [3.9, 5.2]), panes(3, 1.2, [3.9, 5.2]), panes(6, 1.5, [3.9, 5.2])] },
      { to: [-0.18, -0.98], parts: [{ door: '#5c4a3a', u: 5.6, w: 1.1, over: 1 }, panes(1.2, 2.4, [0.9, 2.4]), panes(1.4, 1.6, [3.9, 5.2]), panes(5.4, 1.6, [3.9, 5.2])] },
    ] } },
  angPlatsEnd: { style: LAMELLA, walls: ['#e6dcb8'], plain: 1, roof: 'hipped', pitch: 1.25, eaves: 0.3, felt: '#dc9c76', dormers: { col: '#a85c43', every: 5 } },
  // The Botanical Garden's old glasshouses, low and ridged.
  botGlass: { style: MODERN, walls: ['#a9b9b8'], roof: 'gabled', sheet: '#b3c1c3', pitch: 0.3, sober: 2 },
  // The Botanical Garden: office, gatehouses and marine botany in red brick under high hips of tiles, the office's older wing in copper, its end in
  // sheet; sheds and stores in sheet.
  botOffice: brick(BRICK, { roof: 'hipped', pitch: 0.85, eaves: 0.4, felt: '#c9805a' }),
  botCopper: brick(BRICK, { roof: 'hipped', wings: 1, pitch: 0.6, eaves: 0.4, sheet: '#93bfae' }),
  botEnd: brick(BRICK, { roof: 'hipped', pitch: 0.3, sheet: '#9aa3ab' }),
  botGate: brick(BRICK, { roof: 'hipped', pitch: 0.9, eaves: 0.4, felt: '#b87455' }),
  botWorkshop: brick(BRICK, flat('#505c63', '#8b9398')),
  botMarine: brick(BRICK, { roof: 'hipped', pitch: 0.7, eaves: 0.4, felt: '#b87a58', dormers: { col: COPPER, every: 5.5 } }),
  botShed: { style: WOOD, walls: ['#7a3a30'], roof: 'gabled', sheet: '#55616a', pitch: 0.3 },
  botPlanted: brick(BRICK, flat('#7d7a4e', '#5b5f61')),
  botStore: { style: WOOD, walls: ['#8a3a2e'], roof: 'gabled', pitch: 0.8 },
  botHouse: brick('#a08c78', flat('#7f8c92', '#8b979d')),
  botWing: brick('#a08c78', flat('#4c565c', '#6c777c')),
  botInstitute: brick('#a08c78', flat('#98a5a8', '#a9b0b3')),
  // The children's hospital of 1909, brownish yellow brick under tiled hips; the university's houses round it.
  uniChildren: brick('#a08d72', { roof: 'hipped', wings: 1, tiles: 1, pitch: 0.75, felt: '#c47c5a', eaves: 0.5 }),
  uniPassage: brick('#a08d72', { roof: 'gabled', sheet: '#a5624f', pitch: 0.3 }),
  uniGlass: { style: MODERN, walls: ['#a9b9bd'], ...flat('#cfd9da', '#e4e7e6') },
  uniLift: { style: MODERN, walls: ['#8d979b'], ...flat('#66727b', '#6c777c') },
  uniCrown: render(['#cfc6b2'], flat('#4e5357')),
  uniYellow: brick(YELLOW, flat('#545f67', '#8b9599')),
  uniRed: brick(BRICK, flat('#4f585e', '#7a848b')),
  uniWhite: render(['#dedcd5'], flat('#505b63')), uniPale: render(['#dedcd5'], flat('#c3c9ca')), uniMossy: render(['#dedcd5'], flat('#4e4531')),
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-851, 1962, 'slotPavilion'], [-1358, 2384, 'slotDome'], [-2036, 2181, 'slotPale'], [-1229, 1822, 'slotPale'],
  [-973, 2976, 'angRowWhite'], [-975, 2993, 'angRowWhite'], [-974, 2984, 'angRowWhite'], [-976, 3001, 'angRowWhite'], [-977, 3009, 'angRowWhite'], [-977, 3017, 'angRowWhite'], [-978, 3025, 'angRowWhite'],
  [-979, 3033, 'angRowWhite'],
  [-1026, 2989, 'angRowWhite'], [-1027, 2995, 'angRowWhite'], [-1028, 3002, 'angRowWhite'], [-1029, 3009, 'angRowWhite'], [-1030, 3015, 'angRowWhite'], [-1030, 3022, 'angRowWhite'],
  [-1048, 2957, 'angRowWhite'], [-1082, 2942, 'angRowWhite'], [-1073, 2946, 'angRowWhite'], [-1057, 2953, 'angRowWhite'], [-1065, 2950, 'angRowWhite'],
  [-1139, 3023, 'angRowWhite'], [-1132, 3028, 'angRowWhite'], [-1110, 3044, 'angRowWhite'], [-1124, 3033, 'angRowWhite'], [-1117, 3039, 'angRowWhite'], [-1103, 3049, 'angRowWhite'], [-924, 2573, 'angRowWhite'],
  [-1179, 2984, 'angRowWhite'],
  [-1073, 3166, 'angRowWhite'], [-1082, 3168, 'angRowWhite'], [-1222, 3210, 'angRowWhite'], [-1214, 3207, 'angRowWhite'],
  [-984, 3073, 'angRowYellow'], [-983, 3065, 'angRowYellow'], [-983, 3058, 'angRowYellow'], [-985, 3080, 'angRowYellow'], [-986, 3087, 'angRowYellow'],
  [-1100, 3132, 'angRowYellow'], [-1087, 3114, 'angRowYellow'], [-1083, 3108, 'angRowYellow'], [-1091, 3120, 'angRowYellow'], [-1096, 3126, 'angRowYellow'],
  [-1022, 2956, 'angRowYellow'], [-1023, 2964, 'angRowYellow'], [-1024, 2972, 'angRowYellow'],
  [-1180, 3038, 'angRowYellow'], [-1189, 3032, 'angRowYellow'], [-1197, 3026, 'angRowYellow'], [-1206, 3020, 'angRowYellow'], [-1215, 3013, 'angRowYellow'], [-1228, 3013, 'angRowYellow'],
  [-959, 2635, 'angRowYellow'], [-954, 2627, 'angRowYellow'], [-950, 2619, 'angRowYellow'], [-945, 2612, 'angRowYellow'], [-941, 2604, 'angRowYellow'], [-1113, 3177, 'angRowYellow'], [-1104, 3175, 'angRowYellow'],
  [-1267, 3224, 'angRowYellow'], [-1276, 3227, 'angRowYellow'],
  [-1059, 3076, 'angRowGrey'], [-1054, 3070, 'angRowGrey'], [-1049, 3063, 'angRowGrey'], [-1040, 3051, 'angRowGrey'], [-1045, 3057, 'angRowGrey'],
  [-1059, 3154, 'angRowGrey'], [-1052, 3152, 'angRowGrey'], [-1031, 3145, 'angRowGrey'], [-1038, 3147, 'angRowGrey'], [-1045, 3150, 'angRowGrey'],
  [-1294, 3192, 'angRowGrey'], [-1277, 3184, 'angRowGrey'], [-1286, 3188, 'angRowGrey'], [-1269, 3179, 'angRowGrey'], [-1252, 3170, 'angRowGrey'], [-1244, 3166, 'angRowGrey'], [-1235, 3162, 'angRowGrey'],
  [-1261, 3175, 'angRowGrey'],
  [-1191, 3201, 'angRowGrey'], [-1182, 3198, 'angRowGrey'], [-1014, 3145, 'angRowGrey'], [-1007, 3143, 'angRowGrey'],
  [-1062, 2882, 'angRowGreen'], [-1077, 2899, 'angRowGreen'], [-1084, 2907, 'angRowGreen'], [-1069, 2891, 'angRowGreen'], [-1091, 2915, 'angRowGreen'],
  [-1217, 3090, 'angBoardWhite'], [-1212, 3084, 'angBoardWhite'], [-1208, 3078, 'angBoardWhite'], [-1203, 3072, 'angBoardWhite'], [-1195, 3059, 'angBoardWhite'], [-1199, 3065, 'angBoardWhite'],
  [-1119, 3002, 'angBoardWhite'], [-1115, 2996, 'angBoardWhite'], [-1110, 2990, 'angBoardWhite'], [-1106, 2984, 'angBoardWhite'], [-1093, 2965, 'angBoardWhite'], [-1097, 2971, 'angBoardWhite'], [-1102, 2978, 'angBoardWhite'],
  [-987, 3103, 'angBoardWhite'], [-989, 3119, 'angBoardWhite'], [-990, 3127, 'angBoardWhite'], [-988, 3111, 'angBoardWhite'], [-991, 3135, 'angBoardWhite'],
  [-1065, 2790, 'angBoardWhite'], [-1070, 2797, 'angBoardWhite'], [-1075, 2804, 'angBoardWhite'], [-1086, 2817, 'angBoardWhite'], [-1081, 2811, 'angBoardWhite'],
  [-1167, 3154, 'angBoardWhite'], [-1172, 3156, 'angBoardWhite'], [-1178, 3158, 'angBoardWhite'], [-1190, 3161, 'angBoardWhite'], [-1184, 3159, 'angBoardWhite'], [-1202, 3165, 'angBoardWhite'], [-1196, 3163, 'angBoardWhite'],
  [-1208, 3167, 'angBoardWhite'],
  [-1040, 2753, 'angBoardWhite'], [-1045, 2760, 'angBoardWhite'], [-1050, 2767, 'angBoardWhite'], [-1055, 2774, 'angBoardWhite'], [-1093, 3200, 'angBoardWhite'], [-1100, 3202, 'angBoardWhite'], [-1108, 3235, 'angBoardWhite'],
  [-1116, 3237, 'angBoardWhite'],
  [-1238, 3243, 'angBoardWhite'], [-1230, 3241, 'angBoardWhite'], [-1163, 3125, 'angBoardWhite'], [-1138, 3121, 'angBoardWhite'],
  [-1226, 3104, 'angBoardYellow'], [-1231, 3110, 'angBoardYellow'], [-1236, 3116, 'angBoardYellow'], [-1240, 3123, 'angBoardYellow'], [-1249, 3135, 'angBoardYellow'], [-1245, 3129, 'angBoardYellow'],
  [-1054, 3129, 'angBoardYellow'], [-1049, 3121, 'angBoardYellow'], [-1031, 3097, 'angBoardYellow'], [-1037, 3105, 'angBoardYellow'], [-1043, 3113, 'angBoardYellow'],
  [-1128, 2967, 'angBoardYellow'], [-1133, 2973, 'angBoardYellow'], [-1138, 2980, 'angBoardYellow'], [-1142, 2986, 'angBoardYellow'], [-1147, 3216, 'angBoardYellow'], [-1155, 3218, 'angBoardYellow'], [-1127, 3210, 'angBoardYellow'],
  [-1120, 3208, 'angBoardYellow'],
  [-1250, 3215, 'angBoardYellow'], [-1240, 3212, 'angBoardYellow'],
  [-1181, 3084, 'angBoardGrey'], [-1186, 3090, 'angBoardGrey'], [-1191, 3096, 'angBoardGrey'], [-1177, 3077, 'angBoardGrey'], [-1172, 3071, 'angBoardGrey'],
  [-1113, 3111, 'angBoardGrey'], [-1109, 3104, 'angBoardGrey'], [-1099, 3090, 'angBoardGrey'], [-1104, 3097, 'angBoardGrey'],
  [-1152, 3150, 'angBoardGrey'], [-1146, 3148, 'angBoardGrey'], [-1139, 3146, 'angBoardGrey'], [-1133, 3144, 'angBoardGrey'], [-1126, 3142, 'angBoardGrey'], [-1119, 3140, 'angBoardGrey'],
  [-1113, 2944, 'angBoardGrey'], [-1117, 2951, 'angBoardGrey'], [-1108, 2938, 'angBoardGrey'], [-1103, 2931, 'angBoardGrey'], [-1182, 3226, 'angBoardGrey'], [-1175, 3224, 'angBoardGrey'], [-1079, 3226, 'angBoardGrey'],
  [-1086, 3228, 'angBoardGrey'],
  [-1065, 3030, 'angBoardGrey'], [-1062, 3019, 'angBoardGrey'],
  [-1133, 3173, 'angBoardGreen'], [-1140, 3175, 'angBoardGreen'], [-1147, 3177, 'angBoardGreen'], [-1169, 3184, 'angBoardGreen'], [-1162, 3182, 'angBoardGreen'], [-1154, 3180, 'angBoardGreen'],
  [-1083, 3067, 'angBoardGreen'], [-1078, 3061, 'angBoardGreen'], [-1069, 3048, 'angBoardGreen'], [-1073, 3054, 'angBoardGreen'],
  [-1189, 3133, 'angBoardGreen'], [-1194, 3127, 'angBoardGreen'], [-1198, 3121, 'angBoardGreen'], [-1202, 3115, 'angBoardGreen'], [-1202, 3232, 'angBoardGreen'], [-1209, 3235, 'angBoardGreen'], [-1267, 3252, 'angBoardGreen'],
  [-1258, 3250, 'angBoardGreen'],
  [-1018, 2936, 'angBoardGreen'], [-1012, 2930, 'angBoardGreen'],
  [-1123, 3076, 'angBoardPink'], [-1137, 3066, 'angBoardPink'], [-1144, 3061, 'angBoardPink'], [-1150, 3056, 'angBoardPink'], [-1130, 3071, 'angBoardPink'], [-1157, 3051, 'angBoardPink'],
  [-1053, 3001, 'angBoardPink'], [-1052, 2995, 'angBoardPink'], [-1051, 2988, 'angBoardPink'], [-1050, 2981, 'angBoardPink'],
  [-951, 2985, 'angVilla'], [-1008, 3054, 'angVilla'], [-921, 3030, 'angVilla'], [-953, 3041, 'angVilla'], [-952, 3017, 'angVilla'], [-927, 3080, 'angVilla'], [-929, 3104, 'angVilla'],
  [-959, 3088, 'angVilla'], [-924, 3056, 'angVilla'], [-956, 3065, 'angVilla'], [-962, 3114, 'angVilla'], [-967, 3139, 'angVilla'], [-953, 2925, 'angVilla'], [-1001, 2873, 'angVilla'],
  [-970, 2906, 'angVilla'], [-986, 2889, 'angVilla'], [-917, 2962, 'angVilla'], [-920, 2999, 'angVilla'], [-1032, 3179, 'angVilla'], [-1013, 3173, 'angVilla'], [-994, 3173, 'angVillaTurned'],
  [-1050, 3185, 'angVilla'], [-1070, 3193, 'angVilla'], [-1203, 3279, 'angVilla'], [-1132, 3258, 'angVilla'], [-1160, 3256, 'angVilla'], [-1183, 3260, 'angVilla'], [-1226, 3274, 'angVilla'],
  [-1250, 3278, 'angVilla'], [-1226, 3184, 'angVilla'], [-941, 3169, 'angVilla'], [-1368, 3314, 'angVilla'],
  [-939, 2943, 'angVillaGreen'],
  [-893, 2527, 'angVillaOld'], [-837, 2575, 'angVillaOld'], [-798, 2582, 'angVillaOld'], [-769, 2584, 'angVillaOld'], [-875, 2598, 'angVillaOld'], [-839, 2602, 'angVillaOld'], [-804, 2606, 'angVillaOld'],
  [-806, 2633, 'angVillaOld'], [-841, 2627, 'angVillaOld'], [-768, 2635, 'angVillaOld'], [-730, 2578, 'angVillaOld'], [-703, 2491, 'angVillaOld'], [-694, 2538, 'angVillaOld'], [-722, 2471, 'angVillaOld'],
  [-673, 2512, 'angVillaOld'], [-709, 2652, 'angVillaOld'],
  [-861, 2522, 'angTarred'], [-767, 2545, 'angTarred'], [-869, 2566, 'angTarred'], [-826, 2532, 'angTarred'],
  [-798, 2539, 'angBlue'],
  [-769, 2609, 'angVillaRed'],
  [-721, 2532, 'angVillaSheet'], [-736, 2634, 'angVillaSheet'], [-731, 2607, 'angVillaSheet'],
  [-1026, 3230, 'angSheet'], [-1017, 3222, 'angGarageFlat'], [-1010, 3212, 'angSheet'],
  [-954, 3239, 'angSheet'], [-961, 3216, 'angSheet'], [-982, 3224, 'angSheet'], [-972, 3248, 'angSheet'], [-995, 3195, 'angSheet'], [-965, 3193, 'angSheet'], [-968, 3169, 'angSheet'],
  [-932, 3141, 'angSheet'],
  [-1073, 3250, 'angBrown'], [-1084, 3253, 'angBrown'], [-1038, 3251, 'angGarageDark'], [-1048, 3240, 'angDark'],
  [-1031, 2842, 'angCube'], [-1016, 2856, 'angCube'], [-1045, 2826, 'angCube'],
  [-694, 2664, 'angGarageFlat'], [-1276, 3150, 'angGarage'], [-996, 2949, 'angGarage'], [-1005, 3028, 'angGarage'], [-1284, 3208, 'angGarage'], [-1113, 3159, 'angGarage'], [-1199, 3182, 'angGarage'], [-1089, 3149, 'angGarage'],
  [-1077, 2863, 'angStoreRed'], [-861, 2589, 'angGarage'], [-691, 2502, 'angGarage'], [-970, 3154, 'angGarage'], [-1118, 3151, 'angGarage'], [-1100, 3229, 'angGarage'], [-1168, 3056, 'angGarage'],
  [-1131, 3111, 'angGarage'], [-965, 2948, 'angGarage'], [-724, 2550, 'angGarage'], [-782, 2619, 'angGarage'],
  [-1130, 2887, 'angHsb'], [-1133, 2890, 'angHsb'], [-1135, 2894, 'angHsb'], [-1138, 2897, 'angHsb'], [-1140, 2901, 'angHsb'], [-1143, 2904, 'angHsb'], [-1145, 2908, 'angHsb'],
  [-1148, 2911, 'angHsb'], [-1150, 2915, 'angHsb'], [-1155, 2922, 'angHsb'], [-1158, 2925, 'angHsb'], [-1160, 2929, 'angHsb'], [-1153, 2918, 'angHsb'], [-1173, 2946, 'angHsb'],
  [-1175, 2949, 'angHsb'], [-1178, 2953, 'angHsb'], [-1170, 2942, 'angHsb'], [-1168, 2939, 'angHsb'], [-1163, 2932, 'angHsb'], [-1165, 2935, 'angHsb'],
  [-1278, 3093, 'angHsb'],
  [-1107, 2860, 'angTeachers'],
  [-1402, 3255, 'angSlab'], [-1431, 3286, 'angSlab'], [-1334, 3308, 'angSlab'], [-1304, 3275, 'angSlab'], [-1356, 3266, 'angSlab'], [-1373, 3223, 'angSlab'], [-1324, 3234, 'angSlab', undefined, undefined, '#6b625c'],
  [-1343, 3192, 'angSlab'],
  [-852, 2485, 'angPlatsEnd'], [-764, 2501, 'angPlatsEnd'], [-808, 2494, 'angPlats'], [-879, 2683, 'botGlass'], [-870, 2665, 'botGlass'], [-855, 2655, 'botGlass'], [-835, 2665, 'botGlass'], [-868, 2696, 'botGlass'], [-894, 2663, 'botGlass'], [-904, 2680, 'botGlass'],
  // Lilla Änggården, 1780 and later; the depot by the tramway; Stora Änggården's store with its bell.
  [-1172, 3345, 'angVillaOld'], [-1361, 2989, 'angTrams'], [-1368, 3020, 'angTramsPale'], [-1262, 2843, 'angVilla'], [-739, 2848, 'botStore'], [-768, 2797, 'botStore'],
  // The Botanical Garden.
  [-951, 2664, 'botOffice'], [-968, 2659, 'botCopper'], [-982, 2675, 'botEnd'], [-994, 2687, 'botGate'], [-1004, 2701, 'botGate'], [-1018, 2727, 'botMarine'], [-1008, 2713, 'botPlanted'], [-990, 2725, 'botWorkshop'], [-909, 2646, 'botPlanted'],
  [-920, 2634, 'botShed'], [-881, 2652, 'botShed'], [-927, 2663, 'botInstitute'], [-770, 2435, 'uniWhite'],
  // Botanhuset, cut by the edges of its roofs: pipeline/blocks/anggarden.py.
  [-949, 2854, 'botHouse'], [-967, 2837, 'botHouse'], [-986, 2817, 'botHouse'], [-965, 2810, 'botHouse'], [-944, 2824, 'botHouse'], [-932, 2838, 'botHouse'], [-1021, 2789, 'botWing'], [-1012, 2805, 'botInstitute'], [-959, 2869, 'botInstitute'], [-983, 2842, 'botInstitute'],
  // Medicinareberget.
  [-662, 2224, 'uniChildren'], [-675, 2257, 'uniChildren'], [-686, 2317, 'uniChildren'], [-669, 2294, 'uniPale'], [-685, 2285, 'uniPassage'], [-653, 2242, 'uniGlass'],
  [-684, 2236, 'uniPale'], [-636, 2252, 'uniLift'], [-438, 2087, 'uniCrown'], [-467, 2107, 'uniGlass'], [-444, 2187, 'uniWhite'],
  [-709, 2182, 'uniRed'], [-690, 2190, 'uniRed'], [-648, 2363, 'uniWhite'], [-676, 2406, 'uniMossy'], [-681, 2355, 'uniWhite'],
  // The lower parts of the laboratories; their wings are in medicinareberget.js.
  [-459, 2259, 'uniYellow'], [-461, 2285, 'uniYellow'], [-445, 2243, 'uniYellow'], [-434, 2288, 'uniYellow'], [-434, 2233, 'uniYellow'], [-457, 2262, 'uniYellow'], [-426, 2259, 'uniYellow'], [-439, 2223, 'uniYellow'], [-467, 2303, 'uniYellow'],
  [-494, 2285, 'uniYellow'], [-436, 2323, 'uniYellow'], [-522, 2388, 'uniYellow'], [-514, 2289, 'uniYellow'],
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
