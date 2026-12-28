// Landala north of the hill, house by house: the town of 1967 to 1977 that replaced the workers' quarter, and what was left standing of the older one.
// From photos and the city's aerial picture of 2025, see docs/reference/landala.md, which also says what is a guess.
import { LAMELLA, LANDSHOVDING, MODERN, STONE, WOOD } from '../styles.js';
import { CENTRE_NORTH, CENTRE_SOUTH } from './landala-centre.js';
import { slopeRow } from './norra-guldheden.js';
import { settleHouses } from './settle.js';

// The yards of the two closed blocks north and east of Landalagatan and of the ring at Kapellgången: tiles lie only towards the street, see `sheetBy`.
const YARDS = [[224, 1256], [232, 1265], [240, 1276], [246, 1286], [253, 1300], [262, 1318], [284, 1385], [288, 1402], [292, 1422], [297, 1445], [292, 1465], [290, 1478], [218, 1382], [225, 1397], [232, 1415]];
const toStreet = (look) => ({ ...look, sheetBy: { col: look.skirt[2], at: YARDS } });

const CONCRETE = '#aaa69c', TILES = '#c99273', VERDIGRIS = '#8fb8a5', CLAY = [0.76, 0.85]; // of the tiles as the photo has them, see `clay` in suburbs.js
// Landalabergen: long slabs of red brick with a thin pale line of concrete at every floor and low, wide windows side by side.
const slab = { style: MODERN, brick: 1, seed: 60, eaves: 0.5, tiles: 1, modernTiles: 1, pitch: 0.45, felt: TILES, clay: CLAY, bands: { col: CONCRETE, from: -0.035, to: 0.035, smooth: 1 } };
// Landalabergen's slabs have stacks of balconies under small roofs of verdigris, on the aerial photo: 6 m wide and 18 m apart on the south-western side, evenly about its middle, and a narrow one on each gable.
// `from`: on which floor they begin there, `north`: the same on the north-western gable; one higher where the ground lies more than a metre above the foot of the house.
// The stack at (201.1, 1644.2) stands one window further north-west than on the photo, so that it hardly reaches over the entrance beside it. How far they stand out, and their colour, is a guess.
const SLAB_STACKS = [[217.9, -1797.9], [227.6, -1812.8], [246.6, -1778.9], [256.3, -1793.8], [75.2, -1595.2], [84.8, -1610.2], [108.8, -1573.3], [118.6, -1588.2], [108.6, -1662.5], [118.3, -1677.4], [128.1, -1692.3],
  [153, -1648.9], [162.8, -1663.8], [172.7, -1678.6], [182.5, -1693.5], [192.4, -1630.8], [201.1, -1644.2], [234.2, -1695.1], [243.8, -1710.1], [165, -1732.4], [174.8, -1747.3], [275.6, -1758.8], [285.3, -1773.6], [139.9, -1552.7], [149.7, -1567.6], [159.4, -1582.5]];
const redSlab = (from, north = 1) => {
  const stack = { rail: '#cfcac0', top: '#8dbfb1', deep: 1.4 };
  return { ...slab, walls: ['#7f5a49', '#795544'], dress: { stacks: [{ ...stack, to: [-0.84, -0.55], min: 40, at: SLAB_STACKS, w: 6, from }, ...[[0.55, -0.84, 1], [-0.55, 0.84, north]].map(([x, y, from]) => ({ ...stack, to: [x, y], max: 16, u: 0.5, w: 3, from }))] } };
};
// Övre Besvärsgatan: nearly black brick, and pale balconies in stacks under small roofs of verdigris, where the aerial photo of 2025 has those roofs: [metres wide, [east, north], …]. A slanting photo of about 2015 shows
// the stacks on the eastern walls as pale from top to bottom, with dark brick between them. The other walls are taken to be the same; how the rails look is a guess.
const WEST = [-1, 0], EAST = [1, 0], NORTH = [0, 1], SOUTH = [0, -1], NW = [-0.54, 0.84], SE = [0.54, -0.84];
const DARK_STACKS = [
  [11, WEST, [-23.6, -1515], [-22.7, -1538.5], [-21.7, -1561.8]], [11, EAST, [-57.9, -1506.8], [-56.6, -1530], [-58, -1553.5], [-56.7, -1577]],
  [13.5, WEST, [-70.6, -1502.8], [-69, -1582.5]], [8, WEST, [-69, -1532.7], [-70.6, -1552.5], [22.8, -1519.3], [23.7, -1539.8], [24.6, -1560.5]],
  [8, EAST, [-10.8, -1512.3], [-9.9, -1536.3], [-8.8, -1562.8]], [8, NORTH, [-60.7, -1459.5], [-40, -1458.3]],
  [8, NW, [-64, -1631.2], [-47, -1620.4], [-30, -1609.5], [-13, -1598.7]], [8, SE, [-55.5, -1641.5], [-38.3, -1630.5], [-21.5, -1619.7], [-4, -1608.6]]];
const PALE = '#c9c6be';
const darkStacks = DARK_STACKS.map(([wide, to, ...at]) => { const n = wide > 12 ? 3 : 2; return { to, at, n, w: (wide + 0.2) / n - 0.2, gap: 0.2, deep: 1.4, clear: 2.4, cover: wide > 12 ? 4 : 3, rail: PALE, field: '#8f8b82', top: '#8dbfb1' }; });
const dark = { style: LAMELLA, walls: ['#5b483f'], brick: 1, fresh: 1, tiles: 1, felt: TILES, clay: CLAY, pitch: 0.36,
  soffit: VERDIGRIS, balcony: { cols: [PALE], at: [], every: 1, long: 1 }, wells: { col: '#8f8b82', every: 24 }, dress: { stacks: darkStacks } };
// The eastern slab and the northern row have balconies along the whole sunny side: there the photo shows one row of awnings, white, grey and blue.
const AWNINGS = [
  ['#dcdbd6', [36, -1517.5], [36.8, -1532.5], [37.5, -1550.5], [37.9, -1559], [-66.5, -1472.6], [-60.5, -1472.3], [-52, -1471.7], [-47, -1471.4], [-40, -1471], [-33.5, -1470.7], [-15, -1472.4]],
  ['#a9adae', [35.8, -1511], [36.6, -1528], [37.7, -1554.5], [38.4, -1568.5], [-43.5, -1471.2], [-20.5, -1472.6]],
  ['#3f6285', [36.3, -1524], [37.2, -1543.5], [38.1, -1564], [-69.5, -1472.8]]];
const awnings = (to) => AWNINGS.map(([top, ...at]) => ({ to, at, w: 3, deep: 1.3, top, from: Infinity })); // no balcony of its own, only the roof
// Round Karl Gustavsgatan, 1971 to 1974: hard-burnt dark red brick after the photos in the city's report on the western house, see karl-gustavsgatan-art.js. Of the others there only parts can be seen, so they are taken to be built the same way.
// [middle of the wall, its cells from left to right, floors above the ledge]. Where the oriels stand is on the aerial photo, by a strip of verdigris each has at the eaves, and so are most of the balconies; the windows between them are a guess.
const BRICK = '#654b41';
const FRONTS = [
  [80, -1332, 'SDSSSqODSqODSS', 5], [109, -1330.9, 'SODq', 5], [118.9, -1345.9, 'qODqS', 5], [128.2, -1360.1, 'ODq', 5], [136.9, -1380.5, 'SODqSDSS', 5], [134, -1397.5, 'DSBD'], [122, -1387.4, 'SqDSDBD'], [113.9, -1368.6, 'SqB'], [105.2, -1354.5, 'DSqBS'], [98.7, -1344, 'D'], [78.8, -1348, 'BDqBSBqB'], [57.9, -1347.4, 'SDqS', 5],
  [158.6, -1457.8, 'ODqSOSDqSODSq'], [179.5, -1501.8, 'DSOqDSqOSDqS'], [203.1, -1514, 'SODqSDS'], [218.5, -1512.4, 'DSSD'], [205.2, -1529.5, 'BDqSBSDqBD'], [170.2, -1514.4, 'BDqSBSqDBDqSBSqD'], [142, -1455.6, 'BDqSBSqDBDqSBSqDS'],
  [142.4, -1419.9, 'DSOqDS'], [155.8, -1422.9, 'SOD'], [154.1, -1431.3, 'DSq'],
  [191.2, -1432.9, 'ODSqSODqSOSDS'], [214.6, -1472, 'SDOqDSqODS'], [223.8, -1491.6, 'DSqSD'], [202.9, -1481.6, 'BDSBqBDBS'], [177.8, -1439.3, 'BDqSBSqDBSqSB'], [175.3, -1410.3, 'DSqS'],
];
// The two towards the lane have white balconies, by the edge of a photo; there they begin above the terrace and its screens (1.9 m).
const COURT = [
  [144, -1339.4, 'BDqSDSBqSDqBS', 4, 1.9], [150.2, -1308.7, 'SODqSSqDS'], [167.5, -1310.8, 'DSqSD'], [161.9, -1320.8, 'DqSB'], [160.1, -1342, 'SODqSOSDq'],
  [173.3, -1380.3, 'DqOSqSDOSDq'], [173.4, -1402.5, 'DSqS'], [159.7, -1384.9, 'DSqBDqSDBSq', undefined, 1.9],
];
const fronts = (list, more) => list.map(([x, y, cells, up, over]) => ({ kind: 'kgfront', near: [x, y], cells, up, over, brick: BRICK, ...more }));
const brick = { style: LAMELLA, walls: [BRICK], brick: 1, fresh: 1, tiles: 1, pitch: 0.42, felt: TILES, clay: CLAY, soffit: VERDIGRIS, plain: 1, lights: 0, art: fronts(FRONTS) };
const court = { ...brick, art: fronts(COURT, { rail: '#d3d2cc' }) };
// Where a house stands in steps up the hill, the tiles of each lower part run on into the hipped end of the next one, north-west of it.
const JOINED = [8.2, 0.42];
// Landalagatan and Kapellgången: towards the street balconies along every floor from end to end, fronts of pale pink slabs
// between dark uprights; towards the yard smooth beige slabs. `to`: the way the balconies face.
const gallery = (to, sheet, more) => ({ style: LAMELLA, walls: ['#aca08e'], fresh: 1, sheet, pitch: 0.3, foot: [3.4, '#9d8b6c'],
  balcony: { cols: ['#cdb9a6'], every: 1, from: 0, to, wide: 1, min: 14 }, piers: { col: '#55524e', every: 5.8, out: 1.5, from: 1 }, ...more });
// Dark dormers above the balconies, about 9.8 m apart as on the aerial photo; `gap`: the place in the row where there is none.
const boxes = (to, gap) => ({ col: '#45403b', at: Array.from({ length: 14 }, (_, i) => 0.06 + i * 0.069).filter((_, i) => i !== gap), wide: 2, sill: 0.35, to });
// The slopes to the north-east are green with moss; those towards the points `at` are red-brown.
// At a lower pitch the dormers run out through the ridge of the narrower house.
const mossy = (to, gap, ...at) => gallery(to, '#6a6446', { pitch: 0.36, boxes: boxes(to, gap), sheetBy: { col: '#805d55', at } });
// Towards the yard seven stacks of balconies on each, about 19.5 m apart and 8.5 m wide, pale or grey as on the aerial photo; `at`: their middles, [east, north]. The yard lies 2 m above the foot of the houses, so they begin one floor higher than usual. Floors, fields and glass behind them are a guess.
const yardStacks = (to, rail, at) => ({ dress: { stacks: [{ to, at, from: 2, n: 2, w: 4.2, gap: 0.1, deep: 1.5, rail, field: '#cfc2ae', screen: '#8f8a82' }] } });
// Erik Dahlbergsgatan, 1915 to 1920: a ground floor of red brick, brown boards above it, steep tiled roofs.
const hovding = { style: LANDSHOVDING }, tiled = { ...hovding, tiles: 1, felt: '#a9654b' };
// Kapellplatsen and Aschebergsgatan, 1913 to 1925: brick, five floors, tiles.
const town = { style: STONE, brick: 1, seed: 125, tiles: 1, felt: '#b06a4c' };

const erik = (sheet) => toStreet({ ...tiled, walls: ['#5f4335', '#664636'], foot: [3.6, '#7a4d3e', 1], skirt: [3.2, 2.8, sheet, 1], felt: '#bd7a55' });
const street = (sheet, felt) => toStreet({ ...town, seed: 79, walls: ['#6d4a3e', '#74503f'], skirt: [3.4, 3, sheet, 1], felt, dormers: 1 });
const redBrick = (sheet) => ({ ...street(sheet, '#a8623f'), walls: ['#6d4a3e', '#74503f', '#7a5443'] });
const swan = (sheet, felt) => ({ ...hovding, tiles: 1, walls: ['#62352c', '#5d3129'], seed: 205, skirt: [2.8, 2.7, sheet, 1], felt, dormers: 1 });

export const LOOKS = {
  ltSlab: redSlab(1), ltSlabEnd: redSlab(1, 2), ltSlabYard: redSlab(2), ltSlabHill: redSlab(2, 2),
  // The northern one of three houses down the slope by Oscar Hanssons trappor: two stacks of balconies in the west, one broad dormer to the street. The windows between the stacks are a guess.
  ltSlopeRow: slopeRow([[0.14, 0.33], [0.6, 0.79]], [[0.04, 0.1], [0.43, 0.5], [0.86, 0.93]], [0.47], { at: [0.49], wide: 3 }, [-0.89, -0.46]),
  ltDark: dark, ltDarkEast: { ...dark, balcony: [dark.balcony, { to: EAST, cols: [PALE], every: 1, from: 0, min: 12 }], dress: { stacks: [...darkStacks, ...awnings(EAST)] } },
  ltDarkSouth: { ...dark, dress: { stacks: [...darkStacks, { to: SOUTH, min: 12, every: 3.2, w: 2.8, deep: 1.25, clear: 2.2, rail: PALE }, ...awnings(SOUTH)] } },
  // Two rows of solar cells up both slopes, almost from end to end.
  ltDarkSolar: { ...dark, felt: '#c48a6a', cells: [[[-22.4, 1505], [-19.6, 1572], [-16.5, 1571.9], [-19.3, 1505]], [[-9.9, 1571.5], [-12.7, 1504.5], [-15.8, 1504.6], [-13, 1571.6]]].map((at) => ({ at, rows: 2, cols: 24, fill: [0.96, 0.96] })) },
  ltBrick: brick, ltBrickLow: { ...brick, joined: JOINED }, ltBrickMiddle: { ...brick, roof: 'gabled', hipAt: [90, -1315] }, ltBrickCourt: court, ltBrickCourtLow: { ...court, joined: JOINED },
  // The terrace along that one, over the lane west of it: a wall of concrete, and a screen from the edge to the house between two patios (0.4 m of it is in the deck).
  ltTerrace: { style: LAMELLA, blind: 1, gable: CONCRETE, walls: [CONCRETE], roof: 'flat', felt: '#a79f90', cap: '#c4c1b8', noPlant: 1, shut: 1, rim: 0.3, // so high that the ground stays below it
    works: [[135.7, 1327.4], [137.9, 1333.7], [141, 1342.7], [144, 1351.7], [147, 1360.6]].map(([x, z]) => ({ at: [x + 0.3, z - 0.1, x + 3.9, z - 1.34, x + 3.96, z - 1.17, x + 0.36, z + 0.07], skin: 'pale', walls: 2.2 })) },
  // Seven fields up the slope towards the yard, on both sides of the bend.
  ltBrickSolar: { ...brick, cells: [
    [[171.4, 1415.4], [176.3, 1429.2], [180.6, 1427.6], [176.9, 1417.3], 13], [[176.5, 1429.6], [180.5, 1440.8], [184.8, 1439.3], [180.8, 1428.1], 11],
    [[180.6, 1441.3], [184.9, 1453.4], [189.3, 1451.8], [185, 1439.8], 12], [[185.1, 1453.8], [188.1, 1462.3], [192.5, 1460.8], [189.4, 1452.3], 8],
    [[190.8, 1466.6], [197.6, 1473.4], [201, 1470], [194.2, 1463.2], 9], [[198.3, 1474.1], [206.9, 1482.7], [210.3, 1479.3], [201.7, 1470.7], 11],
    [[207.5, 1483.3], [216.2, 1492.1], [218, 1487], [210.9, 1479.9], 11],
  ].map((at) => ({ at: at.slice(0, 4), rows: 3, cols: at[4], fill: [0.97, 0.98] })) },
  ltGalleryWest: { ...mossy([-0.85, -0.52], 6, [283, 1717], [260, 1680], [310, 1750]),
    ...yardStacks([0.85, 0.52], '#b9bebf', [[270.6, -1654], [281.4, -1670.5], [292.3, -1687], [303.1, -1703.6], [313.9, -1720.1], [324.8, -1736.6], [335.6, -1753.1]]) },
  ltGalleryEast: { ...mossy([0.85, 0.52], undefined, [322, 1690], [297, 1655], [350, 1732]),
    ...yardStacks([-0.85, -0.52], '#dedbd3', [[362.8, -1743.2], [352.1, -1726.6], [341.4, -1710.1], [330.7, -1693.6], [320, -1677.1], [309.3, -1660.6], [298.6, -1644]]) },
  ltGalleryRound: gallery([0.85, 0.52], '#68575a', { dormers: 1 }),
  ltHovdingBrown: { ...tiled, walls: ['#5f4335'], foot: [3.6, '#7a4d3e', 1], roof: 'gabled', bend: 1, pitch: 0.9, felt: TILES, clay: CLAY },
  ltHovdingRing: toStreet({ ...tiled, walls: ['#5f4335'], foot: [3.6, '#7a4d3e', 1], skirt: [2.4, 2.4, '#3d4248'], felt: TILES, clay: CLAY, dormers: 1 }), // tiles along the edge, black sheet in the middle
  // Sångsvanen: two floors of boards over one of roughcast, under a steep edge of sheet or tiles that runs on from house to house.
  ltSwanPale: { ...hovding, walls: ['#b9b4a4', '#b1ac9d'], seed: 219, sheet: '#a36661', skirt: [2.6, 2.7, '#ab6963', 1] },
  ltSwanRed: swan('#a5665f', '#b9705a'),
  ltSwanTiled: swan('#7f7062', '#bd7a58'), // moss on the flat part
  ltHovdingPale: { ...hovding, walls: ['#cfcdc6'], seed: 219, roof: 'gabled', pitch: 0.9, sheet: '#45474b' }, // Kapellplatsen 1, of the 1880s
  // The great block at Kapellplatsen: steep tiles towards the streets, sheet in the middle.
  ltYellow: toStreet({ ...town, walls: ['#a08d6b'], foot: [4, '#5b5d60', 0, 0, 1], skirt: [3.4, 3, '#8e9a93', 1], dormers: 1 }), // Kapellplatsen 2, 1923
  ltYellowStrips: toStreet({ ...town, walls: ['#a08d6b'], foot: [4, '#c9c4b8', 0, 0, 1], skirt: [3.4, 3, '#6d6769', 1], felt: '#bd7a55', fields: { col: '#d6d1c4', at: [0.2, 0.4, 0.6, 0.8].map((s) => [s - 0.02, s + 0.02]) } }),
  // Aschebergsgatan, 1915 to 1925: dark tiles towards the street, and behind them sheet in another colour on each house.
  ltStreetMauve: street('#71676c', '#5a4540'), ltStreetRed: street('#7a4d46', '#4d3b36'), ltStreetOrange: street('#874a38', '#664539'),
  ltErikBlue: erik('#727c82'), ltErikMauve: erik('#6c636a'), ltErikGrey: erik('#6e645f'), ltErikPlum: erik('#79696c'),
  // The block north of it, Aschebergsgatan 23 to 31 and Erik Dahlbergsgatan 40 to 48: the sheet behind the tiles changes colour from house to house.
  ltSheetRed: redBrick('#70433c'), ltSheetPink: redBrick('#7a524d'), ltSheetGrey: redBrick('#77827f'), ltSheetBrown: redBrick('#5f5155'),
  ltErikRed: toStreet({ ...tiled, walls: ['#5f4335', '#5a3d31'], foot: [3.6, '#7a4d3e', 1], skirt: [4, 3.2, '#76443c', 1], felt: '#b9693f' }),
  ltBoiler: { style: LAMELLA, walls: ['#b7a468'], brick: 1, roof: 'hipped', sheet: '#d6d9d6', pitch: 0.4, plain: 1 }, // of the Holtermanska hospital, whose other houses are in features/landmarks/holtermanska.js
  ltSchool: { style: STONE, walls: ['#84503f'], brick: 1, seed: 40, roof: 'hipped', sheet: '#a8563f', pitch: 0.5 }, // Landalaskolan
  // Landala torg: two broad hipped roofs of brown sheet side by side.
  ltCentre: { style: MODERN, walls: ['#a79d8a'], seed: 60, foot: [4, '#5f2c28'], roof: 'flat', cap: '#7d625b', board: 0.2, works: CENTRE_NORTH },
  ltSixties: { style: LAMELLA, walls: ['#b7ab93'], brick: 1, felt: '#a9684c', tiles: 1 },
  ltLow: { style: LAMELLA, walls: ['#b7ab93'], brick: 1, roof: 'gabled', ridge: [0.12, 1], pitch: 0.24, felt: '#d79a68', tiles: 1, clay: CLAY }, // orange lichen
  ltLink: { style: LAMELLA, walls: ['#b7ab93'], brick: 1, roof: 'flat', felt: '#b4b8ae' }, // the low link between them
  ltCopper: { style: LAMELLA, walls: ['#6f4c3f'], brick: 1, sheet: '#7fc0ad' },
  ltArbour: { style: WOOD, walls: ['#6b5a4c'], brick: 0, plain: 1, stack: 0, roof: 'pyramidal', pitch: 0.4, sheet: '#b4695c', eaves: 0.35 }, // eight-sided, on the walk between the slabs; its walls are a guess
  ltPump: { style: STONE, walls: ['#dfdcd2'], seed: 40, roof: 'hipped', tiles: 1, felt: '#5a5250', pitch: 0.8, foot: [1.4, '#8b857b'] }, // the pumping station of 1905
};
LOOKS.ltCentreSouth = { ...LOOKS.ltCentre, works: CENTRE_SOUTH };

const HOUSES = [
  [228, 1802, 'ltSlabEnd', 178, 1], [257, 1783, 'ltSlab'], [85, 1599, 'ltSlab'], [118.5, 1577.5, 'ltSlab'], [123.9, 1673.8, 'ltSlab'], [173.4, 1667.5, 'ltSlab'], [198.5, 1667.2, 'ltArbour'],
  [202.3, 1634.9, 'ltSlabYard'], [243.9, 1699.3, 'ltSlabYard'], [175.2, 1736.3, 'ltSlabHill'], [285.6, 1762.8, 'ltSlabYard'], [155.1, 1564, 'ltSlabYard'], [169.6, 1785.5, 'ltSlopeRow'],
  [-35.5, 1620.8, 'ltDark'], [-63.4, 1542.8, 'ltDark'], [-16.2, 1538.2, 'ltDarkSolar'], [-40.8, 1465.3, 'ltDarkSouth'], [-21, 1465, 'ltDarkSouth'], [-63, 1466, 'ltDarkSouth'], [30.4, 1539.5, 'ltDarkEast'],
  [84.5, 1339.2, 'ltBrickLow'], [112.2, 1350.2, 'ltBrickMiddle'], [125.9, 1377.2, 'ltBrick'], [152.7, 1334.3, 'ltBrickCourtLow'], [144.2, 1335.6, 'ltTerrace'], [166.5, 1382.6, 'ltBrickCourt'], [198.7, 1452.5, 'ltBrickSolar'], [177, 1478.8, 'ltBrick'],
  [298.2, 1706.8, 'ltGalleryWest'], [333.9, 1683.7, 'ltGalleryEast'], [328.8, 1610.2, 'ltGalleryRound'],
  [198.4, 1324.8, 'ltHovdingBrown'], [224.6, 1396.8, 'ltHovdingRing'],
  [216, 1271, 'ltErikRed', 0, 0, undefined, 4], [228, 1291, 'ltErikRed', 0, 0, undefined, 4], [240.3, 1311.5, 'ltErikRed', 0, 0, undefined, 3], [250.9, 1330.5, 'ltErikRed'], [258.4, 1344.8, 'ltErikRed'],
  [208, 1258, 'ltSheetRed'], [218, 1247, 'ltSheetRed'], [232, 1231, 'ltSheetPink'], [238, 1222, 'ltSheetPink'], [247, 1244, 'ltSheetGrey'], [256, 1262, 'ltSheetBrown'],
  [264, 1280, 'ltSheetRed'], [272, 1298, 'ltSheetPink'], [279, 1314, 'ltSheetPink'], [278, 1333, 'ltSheetRed'],
  [235.3, 1481, 'ltHovdingPale'],
  [292.6, 1366.0, 'ltStreetMauve'], [308.9, 1400.7, 'ltStreetRed'], [319.8, 1441.8, 'ltStreetOrange'], [310.6, 1468.5, 'ltYellowStrips'], [287.4, 1489.0, 'ltYellow'], [275.4, 1459.5, 'ltErikPlum'], [275.4, 1440.7, 'ltErikGrey'], [273.6, 1422.2, 'ltErikBlue'], [271.0, 1404.4, 'ltErikBlue'], [266.2, 1385.5, 'ltErikMauve'], [266.4, 1368.6, 'ltErikMauve'],
  [344.6, 1789.3, 'ltSwanPale'], [353.1, 1782.5, 'ltSwanPale'], [365.8, 1779.8, 'ltSwanPale'], [384.9, 1765.7, 'ltSwanPale'], [392.8, 1779.4, 'ltSwanPale'], [388.4, 1800.8, 'ltSwanPale'], [389.2, 1819.5, 'ltSwanPale'], [388.6, 1829.8, 'ltSwanTiled'], [351.6, 1801.8, 'ltSwanRed'], [360.6, 1812.4, 'ltSwanRed'], [366.8, 1824.2, 'ltSwanTiled'], [374.6, 1835.7, 'ltSwanTiled'], [383.1, 1852.8, 'ltSwanTiled'],
  [293.2, 1863.9, 'ltBoiler'],
  [254.9, 1623, 'ltSchool'], [218.5, 1557.3, 'ltCentre'], [246.7, 1566.8, 'ltCentreSouth'], [126.1, 1505.4, 'ltSixties'], [103.5, 1515.9, 'ltSixties'], [41, 1483, 'ltLow'], [64, 1482, 'ltLow'], [52.9, 1482.8, 'ltLink'], [14.6, 1481.8, 'ltCopper'], [15.4, 1435.8, 'ltPump'],
];

/** Sets the look of the houses above, and a height only where the map's is wrong. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
