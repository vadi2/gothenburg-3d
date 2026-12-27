// Kålltorp: the landshövdingehus round Björcksgatan, the gardens east of Munkebäcksgatan, Västra Torpa, the slabs in the south and Nya Munkebäck.
// And the first 300 m beyond the edge of the map, which pipeline/beyond_edge.py brings in: the rows of 1936 to 1938 and their school, more of Västra Torpa.
// Colours are read off the city's aerial photos of 2017, 2021 and 2025; what is measured and what is a guess: docs/reference/kalltorp.md.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { inside, signedArea } from '../shapes.js';
import { houseAt, settleHouses } from './settle.js';
import { TOPS } from './kalltorp-tops.js';
import { addEnds } from './kalltorp-ends.js';
import FLOORS from './floors-kalltorp.js';
import EAST_FLOORS from './floors-kalltorp-east.js';
import * as MUNKEBACK from './kalltorp-roofs.js';
import * as GREEN from './kalltorp-green-roofs.js';
import { BOX_ANNEXE, BOX_EAST, BOX_LOW, BOX_WEST, CENTRE_ROOF, CORNER_ROOF, DECK, OFFICE_ROOF, SCHOOL_SHOP, STATION_LOW, STATION_ROOF, STORE_NORTH, STORE_ROOF, SUNNY_ROOF, TERRACE_SUN, WHITE_TOP } from './kalltorp-centre.js';

const SOUTH = [0, -1], WHITES = ['#e9e7df', '#e4e2da', '#ecebe4', '#e0ddd2'], YELLOWS = ['#dcc585', '#e0cc92'];
const RENDER = 205, BRICK = 124; // of the shader's details: a ground floor of render or of brick
/** A house with a garden, in render or in boards: no photo from the street shows which. */
const villa = (...walls) => ({ style: LAMELLA, plain: 1, villa: 1, walls, roof: 'gabled', eaves: 0.4 });
const boards = (...walls) => ({ style: WOOD, walls, roof: 'gabled' });
/** Flats in render or brick under tiles; `more`: balconies and whatever else is special. */
const flats = (walls, more = { plain: 1 }) => ({ style: LAMELLA, walls, roof: 'gabled', tiles: 1, ...more });
const sunny = (col, every = 3) => ({ balcony: { cols: [col], every, from: 1, min: 12, to: SOUTH } });
/** One house of a courtyard block, 10 to 13 m deep. */
const court = (wall, seed = RENDER) => ({ style: LANDSHOVDING, walls: [wall], seed, tiles: 1, joined: [6.4, 0.72] });

/** A low hall with a flat roof. */
const hall = (wall) => ({ style: MODERN, walls: [wall], roof: 'flat', hall: 1 });
/** One house of a long row that ends in gables; the houses beside it share its ridge. */
const row = (wall) => ({ style: LANDSHOVDING, walls: [wall], seed: RENDER, tiles: 1, roof: 'gabled' });

/** Nya Munkebäck, about 2020: pale sand-coloured brick in rows of level grooves, dark windows, frosted glass round the balconies, a planted roof on ground of the colour `felt`. */
const planted = (felt, works) => ({ planted: 1, style: LAMELLA, walls: ['#c4b7a1', '#bdb09b', '#c9bda8'], brick: 1, fresh: 1, roof: 'flat', cap: '#6f6c66', felt, works, balcony: { cols: ['#cfd6d4'], every: 3, from: 1, min: 9 } });
// Read off the same photo: brown on the slabs by the road, rust on the two rows across, olive in the gardens.
const BROWN = '#5c4e44', RUST = '#8a5a42', MOSS = '#4c4630';
const newRoof = (name) => name.startsWith('ROW') ? RUST : name.startsWith('GARDEN') && name !== 'GARDEN_LONG' ? MOSS : BROWN;
const NEW_ROOFS = Object.fromEntries(Object.entries(MUNKEBACK).map(([name, works]) => [`kall_${name}`, planted(newRoof(name), works)]));

// Two blocks under copper by the stream.
const copper = (works) => ({ style: LAMELLA, walls: ['#b0725a'], brick: 1, roof: 'flat', cap: '#a9c2b4', felt: '#8fb0a1', ...sunny('#dddbd4'), works });
const GREEN_ROOFS = Object.fromEntries(Object.entries(GREEN).map(([name, works]) => [`kallCopper_${name}`, copper(works)]));

/** A box of the white villa on Björcksgatan. */
const box = (works, more) => ({ style: LAMELLA, plain: 1, walls: ['#e6e5e0'], roof: 'flat', cap: '#e2e3df', felt: '#8b8587', noPlant: 1, works, ...more });

export const LOOKS = {
  ...GREEN_ROOFS, kallCopperLow: copper(), kallBoxFront: box(undefined, { villa: 1 }), kallBoxWest: box(BOX_WEST), kallBoxEast: box(BOX_EAST), kallBoxLow: box(BOX_LOW), kallBoxAnnexe: box(BOX_ANNEXE),
  kallHofWhite: court('#e6e3d9'), kallHofCream: court('#e5dcc3'), kallHofLemon: court('#e8e1bd'), kallHofYellow: court('#dfc489'), kallHofYellowBrick: court('#dfc489', BRICK), kallHofWhiteBrick: court('#e6e3d9', BRICK),
  kallHofGreen: court('#b4bcab'), kallHofBlue: court('#a9b7c0', BRICK), kallHofPeach: court('#dcae8c'), kallHofLilac: court('#cfd0dc', BRICK), kallHofGrey: court('#c5bfb0'),
  kallRowWhite: row('#e6e3d9'), kallRowCream: row('#e5dcc3'), kallRowLemon: row('#e8e1bd'),
  kallWhite: villa(...WHITES), kallWhiteBoards: boards(...WHITES), kallCream: villa('#e8dfc6', '#e6dabb', '#e4d9c5'), kallYellow: villa('#e3cf98', '#e6d6a6'), kallBeige: villa('#d6c3b0', '#d3bfa9'), kallPeach: villa('#e2bfa0'),
  kallGrey: villa('#bfc2be'), kallBlue: boards('#8ea3b4'), kallBrown: boards('#6d5646'), kallRed: boards('#8d4a3d'), kallGreen: villa('#6e8270'),
  kallBayRow: flats(WHITES, { plain: 1, bays: [[3698.3, 727.2], [3711.7, 727.7], [3725, 728.1]].map((p) => [...p, 7.5, 2.2, 0, 0.02, 1.7]) }),
  kallFlats: flats(WHITES), kallFlatsBend: flats(WHITES, { plain: 1, bend: 1, pitch: 0.6 }), kallFlatsSouth: flats(WHITES, sunny('#dddbd4')), kallFlatsCream: flats(['#e5dbc2', '#e8e0cb']), kallFlatsYellow: flats(['#e4d5a4', '#e6dab3']),
  kallSlab: flats(['#e6e3da', '#e2dfd4'], sunny('#d9d7cf')), kallSlabHipped: { ...flats(['#e6e3da', '#e2dfd4'], sunny('#d9d7cf')), roof: 'hipped' }, kallSlabCream: flats(['#e4d8bb', '#e2d3ae'], sunny('#d9d7cf')), kallSlabYellow: flats(['#c6ac78', '#c9b181'], { brick: 1, ...sunny('#d9d6cb') }),
  kallShop: { style: LAMELLA, plain: 1, walls: ['#c3a871'], brick: 1, hall: 1 },
  kallTorpaBrick: flats(['#c9ad74', '#c4a66b'], { brick: 1, ...sunny('#e2e1db') }), kallTorpaCream: flats(['#e5dcc2', '#e3d8bd'], sunny('#e2e1db')), kallTorpaBrown: flats(['#e7e5dd'], sunny('#7d5040')),
  ...NEW_ROOFS, kallNewSand: planted(MOSS), kallNewDeck: { ...planted('#a5a5a0', DECK), planted: 0 }, kallNewShed: { planted: 1, style: LAMELLA, walls: ['#6f6353'], blind: 1, gable: '#6f6353', roof: 'flat', felt: MOSS },
  kallTerrace: { style: LAMELLA, plain: 1, walls: ['#e9e7e0'], roof: 'flat', cap: '#d9d7d0', felt: '#8f989f' }, kallLong: { style: LAMELLA, walls: ['#e6e4dc'], roof: 'flat', cap: '#e4e2db', ...sunny('#e2e0d9') },
  kallCareHall: flats(['#ddd3c0'], { felt: '#8f6a58' }), kallWalk: { style: LAMELLA, plain: 1, walls: ['#ddd3c0'], roof: 'flat', cap: '#a5524c', felt: '#a5524c', noPlant: 1 },
  kallCareBrick: flats(['#93533f'], { plain: 1, brick: 1 }), kallCarePlaster: flats(['#ddd3c0']), kallCareHips: flats(['#ddd3c0'], { plain: 1, roof: 'hipped', bend: 1, pitch: 0.6, felt: '#a8756a' }), kallCareLodge: flats(['#ddd3c0'], { plain: 1, roof: 'hipped', pitch: 0.6, dormers: 2, felt: '#c98a5e' }),
  kallCentre: flats(['#d8cdb6', '#d3c5ab'], sunny('#dddbd4')), kallCentreShops: { ...hall('#d8cdb6'), cap: '#e4e2da', felt: '#66594f', works: CENTRE_ROOF },
  kallCentreHut: { style: LAMELLA, plain: 1, walls: ['#d8cdb6'], roof: 'hipped', tiles: 1, fresh: 1 },
  // Panels in white, grey and red; a red front on the store.
  kallStoreNorth: { ...hall('#c9c8c3'), cap: '#e9e8e4', felt: '#566570', works: STORE_NORTH },
  kallStore: { ...hall('#c9c8c3'), cap: '#e9e8e4', felt: '#7f929c', works: STORE_ROOF, stretch: [{ to: [0.63, -0.77], from: 0, upto: 1, col: '#a5443c' }] },
  kallOffices: { style: MODERN, walls: ['#e3e1da'], roof: 'flat', cap: '#e9e8e4', felt: '#606c74', works: OFFICE_ROOF },
  kallTorpaYellow: flats(YELLOWS), kallTorpaYellowSouth: flats(YELLOWS, sunny('#e2e1db')), kallTorpaYellowBrown: flats(['#dcc585'], sunny('#7d5040')), kallPeachFlats: flats(['#d9a67c', '#d5a077'], sunny('#e2e1db')),
  kallGym: hall('#d8cfb8'),
  kallPaleSheet: { ...flats(WHITES), sheet: '#bcc6cb' }, // two new houses west of the fire station
  // Flats by Torpaskolan under sheet: dark, white and pale (photo of 2025).
  kallSheet: { style: LAMELLA, plain: 1, walls: ['#ecebe6'], roof: 'gabled', sheet: '#6f7c86' }, kallSheetWhite: { style: LAMELLA, plain: 1, walls: ['#ecebe6'], roof: 'gabled', sheet: '#d3d7d8' },
  kallSheetPale: { style: LAMELLA, plain: 1, walls: ['#ecebe6'], roof: 'gabled', sheet: '#a8b1ae' },
  kallBox: hall('#dcdcd8'),
  // Flat roofs one by one, their colours off the photo of 2025; the walls are guesses unless the row says otherwise.
  kallCorner: { ...hall('#dcdcd8'), cap: '#e9e8e4', felt: '#6d6968', works: CORNER_ROOF }, kallWhiteTop: { ...hall('#dcdcd8'), cap: '#eeede9', felt: '#d5d9d6', works: WHITE_TOP }, kallGreyTop: { ...hall('#c9c8c3'), cap: '#e9e8e4', felt: '#6f7078' },
  kallStation: { ...hall('#dcdcd8'), cap: '#d9dad5', felt: '#545a61', works: STATION_ROOF }, kallStationLow: { ...hall('#dcdcd8'), cap: '#d9dad5', felt: '#545a61', works: STATION_LOW },
  kallSunny: { style: LAMELLA, walls: ['#d7d5cd'], plain: 1, roof: 'flat', cap: '#eeede9', felt: '#e6e8e6', works: SUNNY_ROOF }, kallSedumWing: { style: LAMELLA, walls: ['#d7d5cd'], plain: 1, roof: 'flat', cap: '#dcdcd6', felt: MOSS, noPlant: 1 },
  kallTerraceSun: { style: LAMELLA, plain: 1, walls: ['#e9e7e0'], roof: 'flat', cap: '#d9d7d0', felt: '#8f989f', works: TERRACE_SUN },
  kallSchoolHall: { ...hall('#d8cfb8'), cap: '#c9c9c4', felt: '#545a5b', works: SCHOOL_SHOP }, kallSchoolDark: { style: LAMELLA, walls: ['#a4583f'], brick: 1, plain: 1, roof: 'flat', cap: '#d9dad5', felt: '#5f686e' },
  // Porches, verandas and rooms built on to a house, from the city's base map (pipeline/kalltorp-sheds.json).
  kallAnnexe: { style: LAMELLA, plain: 1, walls: WHITES, roof: 'flat' },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  // The landshövdingehus round Björcksgatan, cut by pipeline/blocks/bjorcksgatan.py: every house in the colour of its own wall.
  [3694, -1161, 'kallHofWhite'], [3621, -1163, 'kallHofWhite'], [3595, -1164, 'kallHofWhite'], [3589, -1140, 'kallHofWhite'], [3535, -1170, 'kallHofWhite'],
  [3554, -1164, 'kallHofWhite'], [3517, -1165, 'kallHofWhite'], [3554, -1140, 'kallHofWhite'], [3516, -1141, 'kallHofWhite'], [3552, -1096, 'kallHofWhite'],
  [3532, -1036, 'kallHofWhite'], [3551, -1029, 'kallHofWhite'], [3511, -1030, 'kallHofWhite'], [3603, -996, 'kallHofWhite'], [3606, -1102, 'kallHofWhite'], [3588, -1097, 'kallHofWhite'],
  [3658, -1001, 'kallHofWhite'], [3695, -1000, 'kallHofWhite'], [3534, -1134, 'kallHofCream'], [3532, -1067, 'kallHofCream'], [3551, -1072, 'kallHofCream'],
  [3514, -1074, 'kallHofCream'], [3622, -1002, 'kallHofCream'], [3605, -1034, 'kallHofCream'], [3587, -1028, 'kallHofCream'], [3604, -1066, 'kallHofCream'],
  [3587, -1073, 'kallHofCream'], [3696, -1025, 'kallHofCream'], [3528, -999, 'kallHofLemon'], [3549, -1004, 'kallHofLemon'], [3508, -1007, 'kallHofLemon'],
  [3667, -1162, 'kallHofYellow'], [3516, -1098, 'kallHofYellow'], [3534, -1103, 'kallHofYellow'], [3586, -1004, 'kallHofYellow'], [3623, -1026, 'kallHofYellow'],
  [3676, -994, 'kallHofYellow'], [3659, -1027, 'kallHofYellow'], [3661, -1138, 'kallHofYellowBrick'], [3698, -1137, 'kallHofWhiteBrick'], [3679, -1130, 'kallHofGreen'],
  [3625, -1139, 'kallHofBlue'], [3606, -1133, 'kallHofPeach'], [3624, -1096, 'kallHofLilac'], [3623, -1072, 'kallHofLilac'], [3677, -1032, 'kallHofGrey'],
  // The three blocks farthest east: their walls to the south are white in the photos of 2021 and 2025, those of the last one a little warmer; the others are not to be seen.
  [3737, -1160, 'kallHofWhite'], [3763, -1159, 'kallHofWhite'], [3768, -1135, 'kallHofWhite'], [3750, -1128, 'kallHofWhite'], [3731, -1136, 'kallHofWhite'], [3733, -1093, 'kallHofWhite'],
  [3751, -1098, 'kallHofWhite'], [3769, -1092, 'kallHofWhite'], [3768, -1067, 'kallHofWhite'], [3750, -1061, 'kallHofWhite'], [3732, -1068, 'kallHofWhite'],
  [3731, -1024, 'kallHofCream'], [3750, -1030, 'kallHofCream'], [3768, -1023, 'kallHofCream'], [3767, -997, 'kallHofCream'], [3748, -990, 'kallHofCream'], [3730, -998, 'kallHofCream'],
  // Villas and rows that are not white: read by eye off the south walls in the aerial photos of 2021 and 2025.
  [3645, -924, 'kallCream'], [3694, -948, 'kallCream'], [3492, -917, 'kallCream'], [3532, -913, 'kallCream'], [3722, -880, 'kallCream'], [3467, -782, 'kallCream'],
  [3459, -744, 'kallCream'], [3568, -772, 'kallCream'], [3643, -748, 'kallCream'], [3609, -802, 'kallCream'], [3648, -775, 'kallCream'], [3681, -793, 'kallCream'],
  [3563, -549, 'kallCream'], [3564, -503, 'kallCream'], [3484, -479, 'kallCream'], [3602, -447, 'kallCream'], [3683, -446, 'kallCream'], [3740, -445, 'kallCream'],
  [3725, -489, 'kallCream'], [3732, -470, 'kallCream'], [3756, -475, 'kallCream'], [3545, -745, 'kallCream'], [3609, -747, 'kallCream'], [3756, -924, 'kallYellow'],
  [3491, -720, 'kallYellow'], [3524, -718, 'kallYellow'], [3592, -901, 'kallBeige'], [3459, -474, 'kallBeige'], [3462, -493, 'kallBeige'], [3516, -548, 'kallBeige'],
  [3529, -503, 'kallBeige'], [3601, -502, 'kallPeach'], [3698, -922, 'kallGrey'], [3530, -894, 'kallBlue'], [3594, -747, 'kallBrown'], [3501, -479, 'kallRed'], [3679, -815, 'kallGreen'],
  // Flats of two floors with balconies to the south.
  [3689, -543, 'kallFlatsSouth'], [3650, -543, 'kallFlatsSouth'], [3529, -448, 'kallFlatsSouth'], [3489, -450, 'kallFlatsSouth'], [3566, -448, 'kallFlatsSouth'],
  [3644, -447, 'kallFlatsSouth'],
  // Two floors west of Munkebäcksgatan, about 1950.
  [3209, -1808, 'kallFlatsCream'], [3170, -1831, 'kallFlatsCream'], [3150, -1843, 'kallFlatsCream'], [3357, -1626, 'kallFlatsCream'], [3390, -1696, 'kallFlatsCream'], [3143, -1804, 'kallFlatsYellow'],
  [3190, -1777, 'kallFlatsYellow'], [3236, -1744, 'kallFlatsYellow'], [3301, -1731, 'kallFlatsYellow'],
  // Slabs of three floors in the south: white or cream plaster, yellow brick, and the shop between them.
  [3483, -22, 'kallSlabCream'], [3499, 91, 'kallSlabCream'], [3601, 85, 'kallSlabCream'], [3652, 84, 'kallSlabCream'], [3567, 49, 'kallSlabCream'], [3494, -197, 'kallSlabYellow'],
  [3502, -240, 'kallSlabYellow'], [3512, -289, 'kallSlabYellow'], [3463, -337, 'kallSlabYellow'], [3430, -224, 'kallSlabYellow'], [3428, -409, 'kallShop'],
  // Two floors in pale render; then Västra Torpa, 1946 to 1948: yellow brick or roughcast, each house as the photo of 2017 shows it.
  [3415, -1584, 'kallTorpaCream'], [3390, -1543, 'kallTorpaCream'], [3431, -1530, 'kallTorpaCream'],
  [3682, -1794, 'kallTorpaBrick'], [3616, -1741, 'kallTorpaBrick'], [3490, -1684, 'kallTorpaBrick'], [3594, -1638, 'kallTorpaBrick'], [3656, -1610, 'kallTorpaBrick'],
  [3770, -1831, 'kallTorpaBrick'], [3769, -1585, 'kallTorpaBrick'], [3792, -1590, 'kallTorpaBrick'], [3728, -1566, 'kallTorpaBrick'], [3631, -1546, 'kallTorpaBrick'], [3673, -1561, 'kallTorpaBrick'], [3667, -1495, 'kallTorpaBrick'],
  [3513, -1658, 'kallSlabHipped', 0, 0, '#b98058'], // its south slope lay under sheeting in the photo of 2025: tiles as in 2021
  [3602, -1707, 'kallTorpaCream'], [3638, -1772, 'kallTorpaCream'], [3737, -1635, 'kallTorpaCream'], [3754, -1675, 'kallTorpaCream'], [3710, -1678, 'kallTorpaCream'],
  [3748, -1752, 'kallTorpaCream'], [3707, -1495, 'kallTorpaCream'], [3693, -1356, 'kallTorpaCream'], [3652, -1369, 'kallTorpaCream'], [3610, -1398, 'kallTorpaCream'],
  [3670, -1457, 'kallTorpaCream'], [3727, -1812, 'kallTorpaBrown'],
  // Nya Munkebäck: roof by roof, the low links between the slabs, the garden deck, bicycle sheds.
  [3483, -1596, 'kall_SLAB_NORTH'], [3490, -1540, 'kall_SLAB_MIDDLE'], [3496, -1472, 'kall_SLAB_SOUTH'], [3503, -1424, 'kall_TOWER_ROOF'], [3525, -1623, 'kall_ROW_NORTH'],
  [3524, -1590, 'kall_ROW_SECOND'], [3552, -1601, 'kall_EAST_HOUSE'], [3530, -1564, 'kall_GARDEN_NORTH'], [3537, -1530, 'kall_GARDEN_MIDDLE'], [3567, -1550, 'kall_GARDEN_EAST'],
  [3543, -1504, 'kall_GARDEN_SOUTH'], [3535, -1468, 'kall_GARDEN_LAST'], [3575, -1484, 'kall_GARDEN_LONG'], [3542, -1420, 'kall_NURSERY_ROOF'],
  [3486, -1567, 'kallNewSand'], [3493, -1514, 'kallNewSand'], [3516, -1424, 'kallNewDeck'],
  [3557, -1587, 'kallNewShed'], [3573, -1520, 'kallNewShed'], [3517, -1546, 'kallNewShed'], [3503, -1543, 'kallNewShed'], [3500, -1558, 'kallNewShed'],
  [3496, -1589, 'kallNewShed'], [3513, -1465, 'kallNewShed'],
  // Terraces by the fire station and the long house of flats beside them: pale, flat roofs.
  [3711, -1220, 'kallTerrace'], [3704, -1220, 'kallTerrace'], [3717, -1220, 'kallTerrace'], [3724, -1220, 'kallTerraceSun'], [3635, -1225, 'kallLong'], [3685, -1221, 'kallTerrace'],
  [3698, -1220, 'kallTerrace'], [3691, -1221, 'kallTerrace'],
  // The care home of 1954. Härlanda church beside it is modelled by hand: src/features/landmarks/harlanda-terminal.js.
  [3425, -1407, 'kallCareBrick'], [3411, -1410, 'kallCareHall'], [3404, -1424, 'kallWalk'], [3432, -1407, 'kallWalk'],
  // The centre at Munkebäckstorget.
  [3518, -1358, 'kallCentre'], [3550, -1321, 'kallCentre'], [3527, -1284, 'kallCentre'], [3526, -1278, 'kallCentre'], [3515, -1262, 'kallCentreHut', 0, 0, '#b4958a'], [3536, -1311, 'kallCentreShops'],
  // Supermarket, shops in boxes of sheet, petrol station.
  [3353, -1809, 'kallBox'], [3367, -1800, 'kallOffices'], [3319, -1785, 'kallStore'], [3288, -1819, 'kallStoreNorth'], [3570, -1249, 'kallBox'], [3616, -1846, 'kallCorner'], [3552, -1799, 'kallWhiteTop'], [3528, -1790, 'kallGreyTop'], [3482, -1804, 'kallStation'], [3484, -1796, 'kallStationLow'], [3725, -1904, 'kallBox'],
  // The rows of 1936 to 1938 beyond the edge of the map, cut by pipeline/blocks/bjorcksgatan_east.py: rendered below, boards above, white, cream or pale lemon as far as their long east walls show in 2025.
  [3815, -1048, 'kallRowWhite'], [3828, -1068, 'kallRowWhite'], [3841, -1088, 'kallRowWhite'], [3811, -988, 'kallRowWhite'], [3837, -1029, 'kallRowWhite'],
  [3877, -1090, 'kallRowWhite'], [3846, -987, 'kallRowWhite'], [3859, -1007, 'kallRowWhite'], [3885, -1047, 'kallRowWhite'], [3910, -1087, 'kallRowWhite'],
  [3924, -1054, 'kallRowWhite'], [3946, -1087, 'kallRowWhite'], [3955, -1044, 'kallRowWhite'], [3982, -1085, 'kallRowWhite'], [3888, -998, 'kallRowWhite'],
  [3992, -1046, 'kallRowWhite'], [4042, -1067, 'kallRowWhite'], [4002, -1007, 'kallRowWhite'], [4034, -1002, 'kallRowWhite'], [3840, -1143, 'kallRowWhite'],
  [3875, -1140, 'kallRowWhite'], [3908, -1139, 'kallRowWhite'], [3944, -1137, 'kallRowWhite'], [3978, -1135, 'kallRowWhite'], [4013, -1133, 'kallRowWhite'],
  [4046, -1131, 'kallRowWhite'],
  [3824, -1009, 'kallRowCream'], [3864, -1070, 'kallRowCream'], [3872, -1027, 'kallRowCream'], [3897, -1067, 'kallRowCream'], [3914, -1037, 'kallRowCream'],
  [3935, -1071, 'kallRowCream'], [3942, -1024, 'kallRowCream'], [3969, -1065, 'kallRowCream'], [3895, -1099, 'kallRowCream'],
  [3851, -1050, 'kallRowLemon'],
  // The school south of them, a house of the old hospital on its hill; the school's tall block and gym and a low shop, all with flat roofs.
  [3871, -882, 'kallCarePlaster'], [3884, -909, 'kallCarePlaster'], [3906, -960, 'kallCarePlaster'], [3930, -991, 'kallCarePlaster'], [3950, -934, 'kallCarePlaster'], [3968, -960, 'kallCarePlaster'],
  [3948, -615, 'kallCareLodge'],
  [3907, -582, 'kallCareHips'],
  [3880, -927, 'kallGym'], [3945, -969, 'kallGym'], [3965, -1095, 'kallGym'],
  // More of Västra Torpa: walls and balconies by the photo of 2017.
  [3812, -1849, 'kallTorpaBrown'], [3843, -1814, 'kallTorpaBrown'],
  [3851, -1865, 'kallTorpaYellowBrown'],
  [3885, -1828, 'kallTorpaYellow'], [3841, -1758, 'kallTorpaYellow'], [3907, -1768, 'kallTorpaYellow'],
  [3867, -1699, 'kallTorpaYellowSouth'], [3818, -1641, 'kallTorpaYellowSouth'], [3841, -1645, 'kallTorpaYellowSouth'],
  [3803, -1789, 'kallFlatsCream'], [3809, -1709, 'kallFlatsCream'], [3882, -1500, 'kallFlatsCream'], [3778, -1350, 'kallFlatsCream'], [3791, -1366, 'kallFlatsCream'], [3804, -1382, 'kallFlatsCream'],
  [3843, -1669, 'kallFlatsSouth'], [3867, -1674, 'kallFlatsSouth'], [3792, -1614, 'kallFlatsSouth'], [3816, -1618, 'kallFlatsSouth'],
  [3449, -669, 'kallFlatsBend'], // its corner is hipped; its two ends are gables in the photo and hipped here
  [3792, -1757, 'kallFlats'], [3926, -1573, 'kallFlats'], [3929, -1529, 'kallFlats'], [3885, -1390, 'kallFlats'],
  [3927, -1479, 'kallPeachFlats'], [3946, -1438, 'kallPeachFlats'],
  // A row with three bays under gables of their own to the north.
  [3712, -722, 'kallBayRow'],
  // A villa of flat boxes.
  [3529.8, -874.1, 'kallBoxFront'], [3524.2, -874.9, 'kallBoxWest'], [3530.5, -879.2, 'kallBoxEast'], [3524.8, -880, 'kallBoxLow'], [3527.7, -882.9, 'kallBoxAnnexe'],
  // An angle of flats in white render, four floors.
  [3757, -1487, 'kallFlats'], [3768, -1481, 'kallFlats'], [3768, -1457, 'kallFlats'], [3780, -1476, 'kallFlats'],
  [3842, -1417, 'kallTorpaCream'], [3796, -1421, 'kallTorpaCream'], [3808, -1437, 'kallTorpaCream'], [3819, -1452, 'kallTorpaCream'], [3830, -1468, 'kallTorpaCream'],
  // Two blocks under copper by the stream; four new houses in the south, and two wings of flats with a low part between them.
  [3847.4, -1547.9, 'kallCopper_NORTH_HIGH'], [3851.4, -1546.4, 'kallCopper_NORTH_LOW'], [3831.6, -1520, 'kallCopper_SOUTH_HIGH'], [3834.1, -1518.3, 'kallCopper_SOUTH_LOW'],
  [3812, -1543, 'kallCopper_MIDDLE'], [3788, -1519, 'kallCopper_WEST'], [3799, -1530, 'kallCopperLow'],
  [3720, -1322, 'kallPaleSheet'], [3750, -1311, 'kallPaleSheet'],
  [3820, -528, 'kallSheet'], [3794, -519, 'kallSheetWhite'], [3834, -501, 'kallSheetWhite'], [3808, -489, 'kallSheet'],
  [3868, -549, 'kallSunny'], [3845, -531, 'kallSedumWing'], [3837, -851, 'kallSchoolHall'], [3891, -425, 'kallSchoolDark'], [3895, -436, 'kallSchoolDark'], [3887, -414, 'kallSchoolDark'],
  [3772, -451, 'kallSheetPale'], [3784, -466, 'kallSheet'], [3763, -458, 'kallLong'],
  // White flats of two and of three floors that otherLook() would find too: here because kalltorp-ends.js knows their end walls.
  [3333, -1681, 'kallFlats'], [3424, -544, 'kallFlats'], [3420, -515, 'kallFlats'], [3417, -485, 'kallFlats'],
  [3709, -1747, 'kallSlab'], [3668, -1730, 'kallSlab'], [3587, -1589, 'kallSlab'], [3512, -396, 'kallSlab'], [3471, -393, 'kallSlab'], [3417, -371, 'kallSlab'], [3549, -367, 'kallSlab'],
  [3531, -329, 'kallSlab'], [3425, -297, 'kallSlab'], [3471, -161, 'kallSlab'], [3527, -12, 'kallSlab'], [3682, 38, 'kallSlab'], [3520, 45, 'kallSlab'], [3457, 55, 'kallSlab'],
];
addEnds(HOUSES, LOOKS);

// Metres east and north: from Härlanda church to 300 m beyond the edge of the map, Torpavallsgatan and Kålltorp's last slabs.
const QUARTER = [3130, 1870, 3240, 1690, 3380, 1560, 3390, 1480, 3235, 1270, 3400, 1120, 3480, 1050, 3375, 430, 3420, -125, 4060, -200, 4060, 1910, 3800, 1910, 3420, 1850];
const HOMES = new Set(['apartments', 'residential', 'detached', 'house', 'semidetached_house', 'terrace', undefined, null]);
const VILLA = 210, TWO_FLOORS = 80, HIGHEST = 95; // m2, dm, dm: no villa is higher than the last

/** The look of a home that is not listed above; `area` in m2. */
function otherLook(b, area, chance) {
  if (area > VILLA || b.h > HIGHEST) return b.h < TWO_FLOORS ? 'kallFlats' : 'kallSlab';
  return (chance(b) * 389) % 1 < 0.5 ? 'kallWhite' : 'kallWhiteBoards';
}

/** Slopes with a row of roof windows, seen in the photo of 2025, by the middle of the house: the blocks round courtyards and Munkebäckstorget. Their other slopes have none, or one or two. */
const PANES = [
  [3589, -1140, 'WS'], [3587, -1073, 'WS'], [3604, -1066, 'S'], [3551, -1072, 'ES'], [3587, -1028, 'W'], [3586, -1004, 'S'],
  [3603, -996, 'S'], [3622, -1002, 'S'], [3661, -1138, 'WS'], [3694, -1161, 'S'], [3737, -1160, 'WS'], [3763, -1159, 'S'],
  [3768, -1135, 'E'], [3768, -1067, 'ES'], [3731, -1024, 'WN'], [3767, -997, 'ES'], [3768, -1023, 'EN'], [3748, -990, 'S'],
  [3677, -1032, 'N'], [3658, -1001, 'W'], [3552, -1096, 'N'],
];

// Nearly square villas whose ridge runs across the longer side: in the photo of 2025 the slope away from the sun is the darker one.
const TURNED = [
  [3732, -470], [3721, -509], [3725, -489], [3729, -950], [3788, -947], [3770, -828], [3742, -753], [3616, -774], [3717, -841], [3797, -844], [3664, -776], [3454, -550], [3767, -809],
  [3765, -791], [3774, -864], [3749, -897], [3584, -773], [3504, -598], [3578, -550], [3793, -826], [3592, -549], [3610, -902], [3772, -846], [3790, -790], [3687, -625], [3542, -647], [3792, -808], [3553, -882],
];
const BOXES = new Set(['kallBoxWest', 'kallBoxEast', 'kallBoxLow', 'kallBoxAnnexe']);
// Doors where paths end at a wall in the photo of 2025: look of the house, [x, z] in metres.
const PATH_ENDS = { kallCopper_NORTH_LOW: [3856.7, -1540], kallCopper_SOUTH_LOW: [3842, -1514.3] };
// Flats round a corner: a ridge along each wing.
const CORNERS = [[3513, -822], [3519, -854], [3694, -948], [3679, -815], [3488, -859], [3551, -856]];

const VILLAS = new Set(['kallWhite', 'kallWhiteBoards', 'kallCream', 'kallYellow', 'kallBeige', 'kallPeach', 'kallGrey', 'kallBlue', 'kallBrown', 'kallRed', 'kallGreen']);
/** A villa has a room under its roof, with a window in each gable: a guess, as in `extrude.js` for villas without a look of their own. Where the roof is too low for one, none is drawn. */
const upstairs = (b) => VILLAS.has(b.look) && Math.abs(signedArea(b.r[0])) / 100 <= VILLA;

/** The houses above, then white walls for every other home here whose colour the map does not know: that is what nearly all of them have. Returns how many were given a look. */
export function settle(buildings, chance) {
  let n = settleHouses(buildings, HOUSES, LOOKS);
  const floors = [...FLOORS, ...EAST_FLOORS, [3847, -1548, 33.2]]; // the last: the other half of the copper house, too little too low for the tool, goes up with the first
  for (const b of buildings) {
    if (b.r[0][0] > 30000) { const floor = houseAt(floors, b.r[0]); if (floor) b.floor = floor[2]; } // sunk into the slope else
    const here = inside(QUARTER, b.r[0][0] / 10, b.r[0][1] / 10);
    if (here && (b.tops = houseAt(TOPS, b.r[0])?.[2])) b.panes = ''; // what the photo shows; roof windows then only from there and from PANES
    if (here && houseAt(TURNED, b.r[0])) b.rx = 1;
    if (here && houseAt(CORNERS, b.r[0])) b.gables = 'W';
    if (here && BOXES.has(b.look)) b.doors = []; // the villa of boxes has its doors in the first one
    if (PATH_ENDS[b.look]) b.doors = PATH_ENDS[b.look];
    if (here && upstairs(b)) b.attic = 1;
    if (here && b.c === 'annexe') { b.look = 'kallAnnexe'; n++; continue; }
    const inCourt = b.look?.startsWith('kallHof');
    if (inCourt || b.look === 'kallCentre') b.panes = houseAt(PANES, b.r[0])?.[2] ?? ''; // '': none, not left to chance
    if (inCourt) { delete b.rs; b.ro = 'pitched'; } // 'hipped' was said of the whole block, not of each house in it
    if (b.look || b.fc || b.mh || !HOMES.has(b.c) || b.h < 38) continue;
    const area = Math.abs(signedArea(b.r[0])) / 100;
    if (area < 55 || !here) continue;
    b.look = otherLook(b, area, chance);
    if (upstairs(b)) b.attic = 1;
    n++;
  }
  return n;
}
