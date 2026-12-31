// Eriksberg west of the shipyard's halls: the blocks round the dry dock, the plateau behind them, the three towers and the quay to the west.
// docs/reference/eriksberg-docks.md says what each colour was read from, and which are assumed.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { chequered, chequeredStep, headSlab, headTower, N, E, S, W } from './eriksberg-chequer.js';
import { PANELS } from './eriksberg-panels.js';
import { PLATEAU } from './eriksberg-solar.js';
import { BLUE_ROOF, EAST_SLAB_ROOF, EAST_SLAB_TOP, RED_HOUSES, RED_ROOFS, WEST_SLAB_ROOF } from './eriksberg-row.js';
import { on } from './eriksberg-roofs.js';
import { all, keepDecks } from './settle.js';
import { LOOKS as ROW_LOOKS, HOUSES as ROWS } from './eriksberg-rows.js';

const BROWN = '#7c6d66', CREAM = '#c9c3b2', WHITE = '#dcdcd6', STEEL = '#8d9294', FELT = ['#6a6f73', '#63686c'], PALE_ROOF = ['#d6d8d8', '#cfd2d3'], SEDUM = ['#6d5b38', '#665636'];
const home = (walls, more) => ({ style: LAMELLA, fresh: 1, walls: [walls].flat(), roof: 'flat', cap: '#85898a', deck: FELT, ...more });
const stacks = (col, every, min = 13) => ({ cols: [col], every, min });

/** One of the slabs along the dock: pale towards yard and water, brown clay towards the streets, a top floor set back. */
const slab = (faces, more) => home(CREAM, { clad: { col: BROWN, brick: 1, faces }, set: [2.9, 1.6, '#cfcbbd'], balcony: stacks(STEEL, 4), ...more });
const toYard = { ...stacks(STEEL, 4), to: S };
const WHITE_YARD = { walls: [WHITE], set: [2.9, 1.6, WHITE] }, SLATE = '#666b6e';
const northWest = [{ to: N }, { to: W }], northEast = [{ to: N }, { to: E }], west = [{ to: W, wrap: 11 }], east = [{ to: E, wrap: 11 }];
const redSlab = (faces, terrace) => slab(faces, { ...WHITE_YARD, set: undefined, balcony: toYard, terrace }); // flush up to the roof in the air photos
const tower = (ring, h, wall, brick) => ({ ring, h, wall, brick, cap: '#5a5552' });

/** The higher end of a slab towards the dock. `wall`: its northern wall from the street to the dock, [x, z, x, z]; `long` and `deep` in metres, `top` its height above the ground floor. */
const dockEnd = ([x0, z0, x1, z1], long, deep, top) => {
  const wide = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / wide, uz = (z1 - z0) / wide, south = Math.sign(-ux);
  const at = (u, v) => [x1 - ux * u + south * uz * v, -(z1 - uz * u - south * ux * v)]; // from the corner by the dock along the wall and into the house; east, north
  return { ring: [...at(0.03, 0.03), ...at(0.03, deep), ...at(long, deep), ...at(long, 0.03)], h: top, wall: WHITE, cap: '#d5d8d7', deck: FELT[0] };
};
/** The yard's side in white, without the top floor set back, and a higher end. */
const stepped = (...end) => ({ ...WHITE_YARD, set: undefined, noPlant: 1, tower: dockEnd(...end) }); // the game's machines on the lower roof would stick through its walls
/** A slab with panels, `h` metres high, and its higher end. */
const steppedSlab = (wall, h, long, deep, top) => ({ ...redSlab(northEast, chequeredStep(wall, h, long, top)), noPlant: 1, tower: dockEnd(wall, long, deep, top) });

/** The white slabs east of the dock, each pair of end walls in a colour of its own. */
const eastPlain = home(WHITE, { deck: PALE_ROOF, cap: '#c9cbca', balcony: stacks('#d9dcdb', 3) });
const gabled = (col) => ({ ...eastPlain, clad: { col, faces: [{ to: N, min: 3 }, { to: S, min: 3 }] } }); // not the narrow walls where the long sides step back
const slate = home(SLATE, { set: [2.9, 1.6, SLATE], balcony: stacks('#a9b0b3', 3) });
/** Brick up to `foot` metres towards the streets, pale above it and round the yard. */
const plateau = (foot, more) => home('#bfbdb4', { foot: [foot, '#796c66', 1], streetFoot: 1, balcony: stacks(STEEL, 4), ...more });
const SUNSET = [-0.82, -0.57], point = (back) => home('#5b5f62', { set: [3, back, '#6b7073'], balcony: stacks('#dadcda', 1, 12) });
const red = { sheet: ['#b9776a', '#b37166'], cap: '#c4c4be' }, plainSlab = home('#cfcfc9', { balcony: stacks('#c9ccca', 3) });
const BLUE = ['#7f8f9c', '#7a8a97'], LINK_SHEET = ['#737d85', '#6d777f'];

export const LOOKS = {
  ...ROW_LOOKS,
  dockNorthWest: slab(northWest, stepped([-3519.2, 918.6, -3477, 913.8], 25, 7, 27.6)), dockEast: slab(east, stepped([-3367.5, 871.4, -3403.4, 875.1], 24, 8, 28.3)),
  dockWestFirst: slab(west, stepped([-3521.9, 822.6, -3487.3, 818.9], 23.5, 8.3, 27.8)), dockWestSecond: slab(west, stepped([-3515.9, 887.2, -3481, 883.7], 25.5, 9.5, 28.9)),
  dockWestThird: slab(west, stepped([-3508.9, 950.3, -3473.5, 948.1], 23.7, 7, 27.6)),
  // Panels in red and grey towards the street in the north; the number is the height.
  dockWestRed: { ...redSlab(northWest, chequered(24.9)), noPlant: 1, tower: dockEnd([-3527, 856, -3484, 851.2], 24, 8, 28.7) }, // its higher end stands back from the panels
  // Those whose end towards the dock is one or two floors higher than the rest: length, depth and height of that end.
  dockEastRedNorth: steppedSlab([-3370.8, 771.1, -3412.2, 775.3], 24.1, 22, 8, 27.8), dockEastRed: steppedSlab([-3373.7, 806.5, -3410.4, 810.4], 24.2, 24.2, 7.5, 27.8),
  dockEastRedLow: steppedSlab([-3368.8, 836.6, -3406.9, 840.7], 20.8, 23, 6.8, 27.1), dockEastRedHigh: steppedSlab([-3364.7, 901.4, -3400.5, 905.2], 24.8, 24.7, 8.4, 29),
  dockLowEnd: slab(northEast, { walls: [WHITE], set: undefined }), // the end of a slab without its top floor
  dockCream: slab(west), // the one in the photo from the hill
  dockOchre: slab([{ to: E, wrap: 9 }, { to: W, wrap: 9 }], { walls: ['#bda878'] }), dockSlate: { ...slate, deck: ['#bcc0c0'] }, dockSlateTower: { ...slate, set: undefined, deck: ['#bcc0c0'] },
  // Two more carry a tower at the end towards the dock.
  dockHead: slab([{ to: W }], { ...WHITE_YARD, set: undefined, balcony: toYard, terrace: headSlab }), dockHeadTower: home(WHITE, { blind: 1, gable: WHITE, plain: 1, terrace: headTower }),
  dockBridgeTower: { ...slate, tower: tower([-3397.4, -935.6, -3396.3, -952.2, -3377.3, -951.1, -3378.4, -934.7], 40, SLATE) },
  dockWhiteTower: slab(northWest, { ...WHITE_YARD, tower: tower([-3485.6, -998.1, -3469, -996.2, -3470.6, -982.2, -3487.3, -983.4], 30.5, '#d3d3cd') }),
  dockRust: home('#a27563', { brick: 1, balcony: stacks('#4a4644', 2), cap: '#6d5a50' }),
  // Rust-brown walls, a frame of white balconies across the south end, and on the roof of grey sheet a low white box.
  dockQuayRust: home('#806459', { deck: ['#6b7270'], cap: '#8d9496', tower: { ...tower([-3483.9, -1055.9, -3483.0, -1064.3, -3470.9, -1063.0, -3471.8, -1054.5], 20, '#d9dad6'), blind: 1, gable: '#d9dad6', cap: '#d9dad6', deck: '#dfe1e0', noPlant: 1 },
    balcony: [{ ...stacks('#c9d0d2', 3), to: E }, { cols: ['#e2e4e2'], every: 1, wide: 1, from: 0, min: 13, to: S }] }),
  // Backen: pale concrete with a dark line of windows up the stair, glazed balconies at the corners, the top floor in dark sheet.
  hillTower: home('#b4b5b0', { stairLine: { width: 1.3, min: 15, col: '#4a5257', seed: 235 }, set: [3.2, 2.2, '#565a5d'], glazed: 1, balcony: { cols: ['#b9c6ca'], every: 5, min: 17 } }),
  // Kajen: brown brick on a white ground floor, the side towards the sunset white with glazed bays.
  kajen: home('#836e64', { brick: 1, foot: [3.3, '#c4c2bb'], clad: { col: '#c8c9c5', faces: [{ to: SUNSET }] }, glazed: 1, balcony: { ...stacks('#aeb8bb', 2, 8), to: SUNSET }, cap: '#6d5a50' }),
  // Platån: brick towards the streets and a pale top floor, all pale round the yard.
  plateau: plateau(8.7), plateauWhiteRoof: plateau(8.7, { deck: PALE_ROOF, ...PLATEAU }), plateauLow: plateau(7.4), // the last has a floor less
  plateauBent: home('#796c66', { brick: 1, yard: '#bfbdb4', balcony: stacks(STEEL, 4) }),
  // East of the dock.
  gableOchre: gabled('#a59470'), gableRust: gabled('#7a625a'), gableRed: gabled('#93665e'),
  eastPanel: home('#cfd0cc', { deck: ['#a9acb0', '#a3a6aa'], balcony: stacks('#d9dcdb', 3) }),
  eastPlain,
  eastYellow: { ...eastPlain, walls: ['#e6d6a4'], balcony: { ...stacks('#cfcabb', 3), to: [0.56, -0.83] } }, // the long one along the railway
  eastDarkRoof: plainSlab,
  slabWest: { ...plainSlab, works: WEST_SLAB_ROOF },
  slabEast: { ...plainSlab, works: EAST_SLAB_ROOF, tower: { ring: EAST_SLAB_TOP, h: 16.5, wall: '#cfcfc9', cap: '#85898a', deck: FELT[0] } },
  slabEastWing: { ...plainSlab, plain: 1, noPlant: 1, deck: ['#c3beb2'] },
  riverBlue: { ...plainSlab, sheet: BLUE, ...BLUE_ROOF },
  // A tower in white, its south-western part two floors lower and with a terrace on top; there two stacks of grey balconies, and to the right of them two of red ones.
  eastTower: home(WHITE, { balcony: stacks('#8d8a84', 2, 9) }),
  eastTowerLow: home(WHITE, { deck: ['#7d7468'], noPlant: 1, plain: 1, dress: { stacks: [[0.27, '#8d8a84'], [0.76, '#c0483a']].map(([u, rail]) => ({ to: SUNSET, u, n: 2, w: 3, gap: 0.3, deep: 1.4, rail })) } }),
  squareTower: home(WHITE, { set: [6, 1.4, '#53585b'], balcony: stacks('#d9dcdb', 3, 12) }),
  riverPoint: point(6), riverPointSmall: point(1.6),
  yardShed: home(BROWN, { brick: 1, plain: 1, deck: SEDUM, cap: '#5a5552' }), // between the slabs, as high as the map has them
  // The terrace by the dock's mouth: paving, a lawn in a pale rim, beds and hedges. Seen from above only, the walls are a guess.
  dockGarden: home(BROWN, { brick: 1, blind: 1, gable: BROWN, shut: 1, plain: 1, cap: '#b9b4aa', deck: ['#aba294'], works: [
    { at: [-3361.8, 1045.2, -3348.6, 1044.6, -3347.6, 1058.2, -3360.8, 1059.4], skin: 'pale', walls: 0.12 },
    { at: [-3360.4, 1047.4, -3349.6, 1046.9, -3348.8, 1057.2, -3359.4, 1058], skin: 'lawn', walls: 0.18 },
    { at: [-3360.5, 1045.5, -3349.7, 1045.2, -3349.6, 1046.5, -3360.4, 1046.9], skin: 'hedge', walls: 0.5 },
    { at: [-3365.4, 1046.6, -3362, 1046.4, -3361.3, 1055.2, -3364.6, 1055.4], skin: 'hedge', walls: 0.4 },
    { at: [-3361.2, 1059.9, -3352, 1058.9, -3351.8, 1060.1, -3361, 1061], skin: 'hedge', walls: 0.9 },
    { at: [-3349.4, 1058.6, -3345.4, 1058.2, -3346.2, 1059.6, -3349.3, 1060.1], skin: 'hedge', walls: 0.7 },
    { at: [-3348.4, 1042, -3347.5, 1042, -3346.6, 1056.6, -3347.4, 1056.6], skin: 'timber', walls: 0.35 },
  ] }),
  yardPlain: home(['#d8d7d0', '#d2d2cc'], { plain: 1, deck: PALE_ROOF, cap: '#c9cbca' }),
  yardPoint: home('#7f6256', { brick: 1, plain: 1, deck: SEDUM, cap: '#dadbd8' }), // brown walls in the air photo of the report
  yardHouse: home('#c6c5be', { plain: 1, deck: SEDUM }), yardHouseGrey: home('#c6c5be', { plain: 1, deck: ['#a9acb0'] }),
  ...Object.fromEntries(Object.entries(RED_ROOFS).map(([name, roof]) => [name, home(WHITE, { ...red, balcony: stacks('#d9d9d3', 3), ...roof })])),
  riverRedLink: home('#c6c5be', { deck: LINK_SHEET, balcony: stacks('#d9d9d3', 3) }),
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  // The dock, west side from the north, then the east side
  [-3520, -797, 'dockHead'], [-3497, -791, 'dockHeadTower'], [-3508, -828, 'dockWestFirst', 24.5, 1], [-3505, -858, 'dockWestRed', 24.9, 1], [-3501, -893, 'dockWestSecond', 25.3, 1],
  [-3497, -923, 'dockNorthWest', 24, 1], [-3494, -956, 'dockWestThird', 23.8, 1], [-3490, -991, 'dockWhiteTower'], [-3487, -1023, 'dockCream'], [-3478, -1059, 'dockQuayRust'],
  [-3391, -779, 'dockEastRedNorth'], [-3391, -814, 'dockEastRed'], [-3370, -813, 'dockLowEnd'], [-3385, -845, 'dockEastRedLow'], [-3381, -879, 'dockEast'],
  [-3378, -910, 'dockEastRedHigh'], [-3375, -942, 'dockBridgeTower'], [-3379, -980, 'dockSlate'], [-3359, -978, 'dockSlateTower'], [-3368, -1014, 'dockOchre'], [-3375, -1049, 'dockRust'], [-3374, -1061, 'dockRust'],
  ...[[-3522, -876], [-3496, -1008], [-3487, -875], [-3516, -940], [-3516, -876], [-3406, -799], [-3372, -793], [-3398, -864], [-3365, -861], [-3393, -927],
    [-3358, -924], [-3384, -996], [-3350, -996], [-3276, -691], [-3256, -689], [-3257, -774]].map((p) => [...p, 'yardShed']),
  [-3355, -1052, 'dockGarden', 3.4, 1], [-3244, -846, 'yardPlain'],
  [-3538, -1034, 'hillTower'], [-3535, -1083, 'hillTower'], [-3529, -1134, 'hillTower'],
  [-3541, -1189, 'kajen'], [-3567, -1210, 'kajen'], [-3593, -1231, 'kajen'], [-3624, -1250, 'kajen'], [-3600, -1291, 'kajen'],
  [-3571, -1269, 'kajen'], [-3542, -1246, 'kajen'], [-3628, -1314, 'kajen'], [-3654, -1264, 'kajen'], [-3515, -1224, 'kajen'],
  // The plateau: courtyard blocks, then the town houses
  [-3699, -842, 'plateauLow'], [-3787, -882, 'plateau'], [-3611, -816, 'plateau'], [-3569, -880, 'plateauWhiteRoof'],
  [-3603, -960, 'plateauBent'], [-3585, -930, 'plateauBent'], [-3564, -953, 'plateauBent'], ...ROWS,
  // East of the dock, row by row
  [-3356, -732, 'gableRust'], [-3350, -788, 'gableOchre'], [-3346, -825, 'gableRust'], [-3341, -867, 'gableRed'], [-3337, -904, 'gableOchre'],
  [-3343, -686, 'eastYellow'], [-3304, -725, 'eastPlain'], [-3299, -787, 'eastPlain'], [-3295, -821, 'eastPlain'], [-3259, -877, 'eastPlain'], [-3221, -860, 'eastPlain'],
  [-3292, -860, 'eastPanel'], [-3288, -896, 'eastPanel'], [-3284, -931, 'eastPanel'],
  [-3282, -664, 'eastDarkRoof'], [-3296, -654, 'eastDarkRoof'], [-3301, -662, 'eastTower'], [-3308, -667, 'eastTowerLow'], [-3272, -717, 'eastDarkRoof'], [-3267, -800, 'slabWest', 15.6, 1], [-3236, -795, 'slabEast', 13.6, 1], [-3244, -772, 'slabEastWing', 10.8, 1], [-3170, -789, 'riverBlue'],
  [-3263, -749, 'squareTower'], [-3247, -935, 'riverPoint'], [-3221, -899, 'riverPointSmall'], [-3215, -888, 'riverPointSmall'],
  ...all('yardPoint', [[-3329, -748], [-3326, -779], [-3321, -826], [-3318, -857], [-3313, -904]]),
  ...all('yardHouse', [[-3255, -699], [-3249, -723], [-3198, -731], [-3224, -738]]),
  [-3268, -645, 'yardHouseGrey'], [-3261, -672, 'yardHouseGrey'],
  ...RED_HOUSES,
  [-3188, -761, 'riverRedLink'], [-3208, -781, 'yardHouse', 3.7, 1], [-3203, -809, 'riverRedLink', 6.3, 1], [-3194, -842, 'riverRedLink', 7.1, 1], // lower than the red houses, by the city's roof edges
];

/** A point inside each terrace a floor below the roof of the slabs above (pipeline/blocks/eriksberg_terraces.py), under the point of its house. */
const TERRACES = {
  '-3356,-732': [[-3361.7, -724.2], [-3360.2, -738.2]], '-3350,-788': [[-3356.2, -777.5], [-3354.6, -792.5]], '-3346,-825': [[-3351.3, -824.3]],
  '-3292,-860': [[-3299, -848.9], [-3290.8, -870.3]], '-3288,-896': [[-3282.1, -907.9]], '-3304,-725': [[-3308.7, -757.8], [-3307.6, -739.2]],
};

/** The two hatches beside the panels of one roof, in the photo of 2025. */
const HATCHES = { '-3221,-860': [on([-3225.8, 852.3], [0.97, 0.26])('zinc', 0, 2.8, 0, 2, 0.4), on([-3220.6, 871.6], [0.97, 0.26])('zinc', 0, 2.8, 0, 2, 0.4)] };

// The strips lie where the photo has them, so each roof with panels gets its house's look under a name of its own.
const seats = HOUSES.flatMap(([x, y, look, ...height]) => {
  const key = `${x},${y}`, at = PANELS[key], terraces = TERRACES[key] ?? [], name = `${look} ${key}`;
  if (!at) return [[x, y, look, ...height]];
  LOOKS[name] = { ...LOOKS[look], noPlant: 1, overlook: 1, solar: { at }, works: HATCHES[key] ?? LOOKS[look].works }; // windows onto its terraces
  if (terraces.length) LOOKS[`${name} terrace`] = { ...LOOKS[look], clad: LOOKS[look].clad && { ...LOOKS[look].clad, faces: [{ to: N }, { to: S }] }, balcony: stacks(LOOKS[look].balcony.cols[0], 2, 5.5), noPlant: 1, shut: 1, deck: ['#a39c90', '#948b7d'] };
  return [[x, y, name, ...height], ...terraces.map((place) => [...place, `${name} terrace`])];
});

/** Sets look and height of the houses above. Returns how many were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, seats);
  for (const b of buildings) if (ROW_LOOKS[b.look]) b.rs = 'flat'; // four of the rows are tagged as gabled; the city's photos show pale sheet with terraces in it
  keepDecks(buildings, LOOKS, /^(dockQuayRust|riverRedLink|plateauWhiteRoof)$/); // the photo has two of the links in shade, nearly black, and the white roof greyer than it is
  return found;
}
