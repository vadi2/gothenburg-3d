// Jättesten: the 22 slabs of about 1955 round three half-open yards, clad in sheets: 8 slate with pale stairwells, 5 pale all over, 9 grey with lemon or green ones, and the shops between them.
// Sources, and what is seen and what only assumed: docs/reference/jattesten.md.
import { LAMELLA, PLAIN } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const SOUTH = [0, -1], WEST = [-1, 0], GREY = '#a4a7a4', SLATE = '#5c6062', PALE = '#bfc1be', PLINTH = '#94928b', FELT = '#7b7e79', WHITE = '#d3d3cd';
// Three floors on a plastered cellar floor that stands above the ground. For the lemon and green ones the map gives the colour of the stairwells as that of the whole house.
const slab = (col, to, more = {}) => {
  const { every = 13.6, both = 0, sheet = FELT, wall = GREY, clad } = more;
  return { style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.12, sheet, hall: 4, foot: [2.6, PLINTH, 0, 1], gable: wall, trim: 1, clad,
    wells: { col, every }, balcony: { cols: ['#dcdcd6'], every: 1, from: 0, long: 1, to, both, pairs: every } };
};
const LEMON = '#cdc386', PEA = '#aebf94', LONG = { every: 20, both: 1 }; // LONG: larger flats, balconies and entrances on one side
// The blue-grey ones: slate walls and pale stairwells on the shady side ((-3600,-1111) has them by the balconies) and the north gable, pale on the side of the balconies and the south gable.
const slate = (to, more) => slab(PALE, to, { wall: SLATE, clad: { col: PALE, gables: 1, faces: [{ to }, { to: SOUTH }] }, ...more });
const pale = (to, more) => slab(PALE, to, { wall: PALE, ...more });

// Row houses on the hill to the west: white, a storey and a half, with a line of small box dormers towards the garden only.
const row = (dormers, to, more) => ({ style: LAMELLA, walls: ['#dad9d2'], roof: 'gabled', pitch: 0.8, tiles: 2, plain: 1, trim: 1, foot: [0.5, PLINTH], seed: 6,
  boxes: { sill: 1, at: Array.from({ length: dormers }, (_, i) => 0.1 + (0.8 * i) / (dormers - 1)), wide: 1, to }, ...more });

// The point blocks: white at the corners to the east and the west, salmon at the two others. The south-east side is seen in no photo, its white end is assumed.
const WHITE_CORNERS = [{ to: [0.47, 0.88], from: 0, upto: 0.35 }, { to: [-0.88, 0.47], from: 0.55, upto: 1 }, { to: [-0.47, -0.88], from: 0, upto: 0.3 }, { to: [0.88, -0.47], from: 0.65, upto: 1 }]
  .map((part) => ({ ...part, col: '#dcdcd6' }));

// The shops round the crossing.
const EAST = [0.96, 0.29], MUSTARD = '#ac9d7e', BRICK = '#81523e', RED = '#8a4234';
const SHOPS = { style: LAMELLA, walls: [MUSTARD], roof: 'gabled', pitch: 0.55, felt: '#d58f68', tiles: 2, plain: 1, hall: 2, sober: 2 };
const CLUB = { style: LAMELLA, walls: [BRICK], brick: 1, roof: 'gabled', pitch: 0.84, steep: 1, felt: '#bf7a5d', soffit: RED, tiles: 2, plain: 1, hall: 1, sober: 2 };
/** Pointed windows in the gable whose middle is at x east, y north. */
const lancets = (x, y) => ({ kind: 'lancets', near: [x, y], wall: BRICK, pitch: CLUB.pitch });
const PORCH = { w: 5.3, out: 2 };
const CHIMNEY = [-3632.8, 1247.8]; // east, north
const stack = (r) => [-r, -r, r, -r, r, r, -r, r].map((v, i) => v + CHIMNEY[i % 2]);
// Read off the aerial photo of 2025, see ../slope-works.js: windows set back in cuts of the slope, between cheeks and fins of dark red sheet; low chimneys; the glass gable to the yard.
const cuts = (w, ...at) => ({ kind: 'terrace', w, d: 1.9, cheek: RED, at });
const TOPS = [
  [-3641, -1254.6, [cuts(1.9, -3646.3, -1256.8, -3644.9, -1252.1, -3643.5, -1247.3, -3638.2, -1259.1, -3636.8, -1254.3, -3635.3, -1249.8),
    { kind: 'stack', w: 0.9, d: 0.7, up: 0.8, col: RED, at: [-3642.2, -1258.7, -3639.9, -1248.2] }]],
  [-3634.1, -1235.3, [cuts(1.9, -3628.2, -1233.6, -3626.8, -1228.9), cuts(9, -3639.4, -1234.2),
    { kind: 'pane', w: 0.3, d: 1.9, col: RED, at: Array.from({ length: 10 }, (_, i) => [-3640.7 + 0.29 * i, -1238.5 + 0.957 * i]).flat() },
    { kind: 'gable', w: 4.8, d: 4.4, col: '#bf7a5d', at: [-3630, -1239.4] },
    { kind: 'stack', w: 0.9, d: 0.7, up: 0.8, col: BRICK, at: [-3636.3, -1242.6, -3634.3, -1227.2] }]],
  [-3675.6, -1247.4, [{ kind: 'terrace', w: 3, d: 2.4, over: 2.8, col: '#b8604e', cheek: RED, at: [-3683.4, -1253.8, -3677, -1232.4] },
    { kind: 'stack', w: 2, d: 0.9, up: 1.2, col: RED, at: [-3678.1, -1253.8] }, { kind: 'stack', w: 0.8, d: 0.8, up: 1, col: RED, at: [-3677.5, -1250.5, -3674, -1248.5, -3676, -1243.8] }]],
  [-3704.1, -1262.1, [{ kind: 'terrace', w: 2.2, d: 2, over: 2.6, col: '#b8604e', cheek: RED, at: [-3705.3, -1256.6, -3700.6, -1257.4] }, { kind: 'stack', w: 2.4, d: 0.9, up: 1.2, col: RED, at: [-3706.5, -1262.6] }]],
];

export const LOOKS = {
  jattLemonS: slab(LEMON, SOUTH), jattLemonW: slab(LEMON, WEST), jattLemonNew: slab(LEMON, SOUTH, { sheet: WHITE }),
  jattSlateS: slate(SOUTH), jattSlateW: slate(WEST), jattSlateLongS: slate(SOUTH, { every: 20 }), jattSlateLongW: slate(WEST, LONG),
  jattPeaW: slab(PEA, WEST), jattPeaLong: slab(PEA, SOUTH, LONG), jattPeaNew: slab(PEA, SOUTH, { ...LONG, sheet: WHITE }),
  jattPaleS: pale(SOUTH), jattPaleW: pale(WEST), jattPaleNew: pale(SOUTH, { sheet: WHITE }),
  // The older shops: two floors of mustard plaster under orange tiles, white verges; glass under awnings towards the street.
  jattShops: { ...SHOPS, shut: 1, shop: { to: [EAST], h: 2.6, canopy: '#c4a05a', portal: null } },
  jattShopHomes: SHOPS,
  jattGarages: { style: PLAIN, walls: ['#d3b8a9'], roof: 'flat', cap: '#34363a', board: 0.4, deck: ['#7f8786'], gates: EAST, street: 1 },
  jattRow5: row(5, SOUTH), jattRow6: row(6, SOUTH), jattRow10: row(10, SOUTH), jattRow12: row(12, SOUTH), jattRow6W: row(6, WEST), jattRow6Red: row(6, WEST, { tip: '#a3564a' }),
  // Three later point blocks by the crossing: salmon plaster, white corners and balconies, low hipped roofs of grey sheet.
  jattPoint: { style: LAMELLA, walls: ['#cda491'], roof: 'hipped', pitch: 0.18, sheet: '#8b9396', fresh: 1, seed: 6, stretch: WHITE_CORNERS, balcony: { cols: ['#dcdcd6'], every: 2, to: [-0.45, -0.89] } },
  // Shops, boilers and a youth club under one roof, 1954: mottled brick, steep orange tiles with dark red edges, and the tall chimney with a black head.
  jattClub: { ...CLUB, art: [lancets(-3643.9, 1264)] },
  jattClubSouth: { ...CLUB, art: [lancets(-3630.9, 1225.3), { kind: 'porch', near: [-3640, 1233.7], wall: BRICK, w: PORCH.w, out: PORCH.out }], tower: [{ ring: stack(0.85), h: 15.4, ground: 1, wall: BRICK, brick: 1, cap: BRICK }, { ring: stack(1), h: 18.8, from: 15.4, wall: '#2f3134', cap: '#2f3134' }] },
  jattClubLow: { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, hall: 1, roof: 'flat', cap: RED, board: 0.3, deck: ['#b46c62'] },
};

const HOUSES = [
  // The northern yard.
  [-3650, -1430, 'jattLemonS'], [-3696, -1413, 'jattLemonS'], [-3664, -1323, 'jattLemonW'], [-3616, -1309, 'jattLemonNew'], [-3589, -1342, 'jattLemonW'],
  [-3613, -1389, 'jattLemonW'], [-3657, -1377, 'jattPaleNew'],
  // The middle one.
  [-3502, -1114, 'jattSlateW'], [-3507, -1167, 'jattSlateW'], [-3536, -1214, 'jattSlateS'], [-3586, -1224, 'jattSlateS'], [-3623, -1194, 'jattSlateW'],
  [-3600, -1111, 'jattSlateLongW'], [-3547, -1082, 'jattSlateLongS'], [-3561, -1168, 'jattPaleS'],
  // The southern one.
  [-3517, -1035, 'jattSlateW'], [-3568, -1033, 'jattPeaNew'], [-3623, -1007, 'jattPeaLong'], [-3656, -955, 'jattPeaW'], [-3543, -974, 'jattPaleW'],
  [-3635, -904, 'jattPaleS'], [-3584, -923, 'jattPaleS'],
  [-3675.6, -1247.4, 'jattShops'], [-3704.1, -1262.1, 'jattShopHomes'], [-3687.1, -1261.1, 'jattShopHomes'], [-3663.7, -1212.8, 'jattGarages'],
  [-3641, -1254.6, 'jattClub'], [-3634.1, -1235.3, 'jattClubSouth'], [-3623, -1236.9, 'jattClubLow'],
  // The rows on the hill, and the point blocks.
  [-3923, -1208, 'jattRow10'], [-3923, -1276, 'jattRow5'], [-3870, -1270, 'jattRow12'], [-3844, -1199, 'jattRow12'], [-3815, -1264, 'jattRow6'],
  [-3789, -1193, 'jattRow6'], [-3773, -1260, 'jattRow6'], [-3916, -1239, 'jattRow6W'], [-3847, -1231, 'jattRow6Red'], [-3808, -1226, 'jattRow6W'], [-3771, -1222, 'jattRow6W'],
  [-3442, -1166, 'jattPoint'], [-3426, -1125, 'jattPoint'], [-3376, -1137, 'jattPoint'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (/^jatt(Shop|Club)/.test(b.look)) {
    b.tops = houseAt(TOPS, b.r[0])?.[2];
    if (/^jattClub(South)?$/.test(b.look)) b.attic = 1; // windows high in the gables
    if (b.look === 'jattClubSouth') b.noDoor = [CHIMNEY[0], -CHIMNEY[1]];
  }
  return found;
}
