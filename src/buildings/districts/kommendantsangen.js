// Kommendantsängen between Linnégatan and Övre Husargatan, and the brick houses of the 1870s and 1880s in the south of Annedal.
// Ages and materials from the city museum's conservation programme, roofs from the aerial photo of 2025: docs/reference/kommendantsangen.md.
import { LAMELLA, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const CLAY = '#c9774f', RED = '#8a4f47', BROWN = '#6a4a44', YELLOW_BRICK = '#b99a5e', PALE_BRICK = '#b8aa8c', ORANGE = '#a9674f', GREY_BROWN = '#6f605a';
/** Town houses of brick. The seed decides how richly the windows are set: 91 and 100 plain, 104 with arches in two colours. */
const town = (walls, more) => ({ style: STONE, walls, brick: 1, seed: 91, ...more });
/** Red brick in two floors, bands of yellow brick between them. */
const workers = (felt, band, more) => ({ style: LAMELLA, plain: 1, walls: ['#99624e', '#94604d', '#9f6a55'], brick: 1, hall: 2, roof: 'gabled', felt, ...(band && { bands: { col: YELLOW_BRICK, from: -band / 2, to: band / 2 } }), ...more });

/** Sveagatan's blocks of the 1970s; `to` is the way their balconies face, [east, north]; `both` keeps the doors on that side too. */
const seventies = (to, both) => ({ style: LAMELLA, walls: ['#a8967a'], brick: 1, sheet: '#6f605a', roof: 'gabled', pitch: 0.4, balcony: { cols: ['#cfcabd'], every: 3, min: 4, to, both } });

/** Pale facing brick, a roof of `sheet`; `iron`: with stacks of iron balconies. */
const pale = (sheet, iron) => town(['#bda67c', '#b39b70', '#c4b08a', '#b8a47f'], { sheet, ...(iron && { iron }) });

/** Yellow brick over a rendered ground floor, 1925 to 1931. */
const yellow = (sheet, more) => ({ style: LAMELLA, plain: 1, walls: ['#ab9166'], brick: 1, foot: [3.3, '#cfc6b0'], roof: 'gabled', sheet, ...more });
/** Batteriet's red brick on a stone ground floor, 1936. */
const batteriet = (sheet) => ({ style: LAMELLA, plain: 1, walls: ['#8f5f4d'], brick: 1, foot: [3.6, '#a39c90'], roof: 'gabled', sheet });
/** Kastellanen's tan brick. */
const tan = (sheet, more) => town(['#a98a5f', '#b0946a', '#9c7c58'], { sheet, ...more });

export const LOOKS = {
  koBrick72: { style: LAMELLA, plain: 1, walls: ['#604d45'], brick: 1, roof: 'gabled', sheet: RED },
  // 1976 to 1980: brown sheet, balconies on the yard, in the south towards the street. The map's wall colour for two of them is the one read as yellow-brown brick.
  koSeventies: seventies([-0.97, 0.22]), koSeventiesSouth: seventies([0.21, -0.98], 1),
  // Known from the air only: white sheet, plaster guessed; brown sheet over pale yellow yard walls.
  koPaleRoof: { style: STONE, walls: ['#d8d0bd', '#d5cdba', '#cfc9bd'], sheet: '#d3d6d4' }, koBrownRoof: { style: STONE, walls: ['#d3c7a9'], sheet: '#6f605a' },
  koBrown: { style: LAMELLA, plain: 1, walls: ['#75635b'], brick: 1, foot: [3.4, '#c3a28f'], roof: 'gabled', sheet: RED }, // Sveagatan 8, seen on Commons: dark brown brick over plaster
  // In the paler brick of its twin round the corner, Linnégatan 52, which is a model; its two bays with gables are read off the aerial photo.
  koPattern: town(['#c9bda2'], { seed: 104, sheet: RED, bays: [[-804, -1492, 4.6, 2.6, 1, 1.2], [-793.6, -1490, 5, 2.8, 1, 1.2]] }),
  // The corner of 1964: roofs from the aerial photo, a flat one of copper with a steep edge and a ridge of orange sheet with a dark hip in the north. Its walls are a guess.
  koCopper64: { style: LAMELLA, plain: 1, walls: [PALE_BRICK], brick: 1, skirt: [1.5, 2.2, '#a9c6b4', 1], sheet: '#5c8073', stack: 0 },
  koCorner64: { style: LAMELLA, plain: 1, walls: [PALE_BRICK], brick: 1, roof: 'gabled', ridge: [-0.205, 0.979], hipAt: [-791.4, -1403], pitch: 0.45, sheet: '#b57a56', sheetBy: { col: '#5a5049', at: [[-791.4, 1403]] } },
  // Karl XII's east side, each roof in its colour on the aerial photo of 2025. The southern slopes on Majorsgatan are white there on a red and on a brown roof alike: glare, not paint.
  koYellow: yellow(RED), koYellowOrange: yellow(ORANGE), koYellowTwo: yellow(ORANGE, { sheetBy: { col: '#8f9499', at: [[-775, 1560]] } }),
  koYellowCorner: yellow(GREY_BROWN, { turn: [[-754.5, -1583.5], [-749.4, -1609.1], [-771, -1608.7], 6.3] }),
  koRed13: town(['#8f5c49'], { seed: 100, sheet: RED }),
  // Block 5, Utanverket, each roof in its colour on the aerial photo of 2025. The pale houses on Sveagatan, nos. 14 to 22, have a stack of iron balconies each (seen on a photo; which bay is a guess).
  utRed: pale(RED), utOrange: pale('#a9674f'), utBrown: pale('#8d665a'), utMint: pale('#a9c2b8'), utSand: pale('#c4b093'),
  utIronRed: pale(RED, 1), utIronOrange: pale('#a9674f', 1), utIronTan: pale('#a67a5c', 1), utIronSlate: pale('#56595c', 1),
  // Block 6, Kastellanen: roofs as on the same photo. The two flat ones, slate and pale, have their colour from the layer 'roofs'.
  koTan: tan(RED), koTanOrange: tan(ORANGE),
  koTower: town(['#a98a5f'], { sheet: '#a9cbb8' }),
  koBakery: { style: STONE, walls: ['#cdc4b0'], sheet: '#c9cccb' },
  koRed36: batteriet('#a5603f'), koRed36Red: batteriet(RED),
  anDickson: workers('#7d6358', 0.12),
  anDicksonClay: workers(CLAY, 0.12),
  anStriped: workers('#a5604e', 0.08),
  anWorkers: workers('#a5604e'),
  anSchool: { style: STONE, walls: ['#94604d'], brick: 1, seed: 100, bands: { col: YELLOW_BRICK, from: -0.04, to: 0.04 }, sheet: '#96564a' },
  anSchoolSide: { style: STONE, walls: ['#94604d'], brick: 1, seed: 100, sheet: '#96564a' },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  // Block 2: Sveagatan's west side of 1976 to 1980 and round the corner in the south; the older house beside the corner in the north (the corner itself is src/features/landmarks/sveagatan-1.js).
  [-791.5, 1409.5, 'koSeventies'], [-784, 1454.5, 'koSeventiesSouth'], [-803, 1465, 'koSeventiesSouth'], [-827, 1363, 'koBrownRoof'],
  // Majorsgatan and the corner behind it, block 3.
  [-688, 1412, 'koPaleRoof'], [-700, 1440, 'koPaleRoof'], [-720, 1440, 'koPaleRoof'],
  // Block 3: the brick house of 1972. The two old corners are models, src/features/landmarks/vaktposten.js.
  [-760, 1401, 'koBrick72'], [-730, 1380, 'koBrick72'], [-752, 1425, 'koBrown'],
  // Block 4, Karl XII: a house of patterned brick, 1907, then yellow brick over a rendered ground floor, 1925 to 1931.
  [-797, 1498, 'koPattern'], [-784, 1495.5, 'koCopper64', undefined, undefined, undefined, 7], [-771, 1501, 'koCorner64', undefined, undefined, undefined, 7],
  [-768, 1524, 'koYellow'], [-764, 1541, 'koYellow'], [-761, 1557, 'koYellowTwo'], [-757, 1575, 'koYellowOrange'], [-757, 1599, 'koYellowCorner'],
  [-779, 1609, 'koYellow'],
  // Block 5, Utanverket: red brick of 1913 on the corner, the rest pale facing brick, 1899 to 1924.
  [-738, 1492, 'koRed13'], [-719, 1481, 'utRed'], [-697, 1483, 'utOrange'], [-696, 1507, 'utMint'], [-694, 1522, 'utRed'], [-689, 1540, 'utRed'], [-687, 1556, 'utRed'],
  [-694, 1575.5, 'utSand'], [-675, 1571, 'utSand'], [-702, 1587, 'utOrange'], [-696, 1608, 'utBrown'], [-675, 1598, 'utOrange'],
  [-728, 1515, 'utIronTan'], [-725, 1530, 'utIronRed'], [-721, 1548, 'utIronSlate'], [-718, 1563, 'utIronOrange'], [-714, 1579, 'utIronRed'], [-716, 1602, 'utRed'],
  // Block 6, Kastellanen, 1905 to 1907: brick; the steam bakery of 1900 with its dressed stone.
  [-652, 1433, 'koTan'], [-630, 1445, 'koTan'], [-653, 1481, 'koTan'], [-653, 1500, 'koTanOrange'], [-640, 1519, 'koTanOrange'], [-622, 1509, 'koTanOrange'],
  [-642, 1545, 'koTanOrange'], [-609, 1495, 'koTan'], [-665, 1458, 'koTower'], [-606, 1465, 'koBakery'],
  // Block 7, Batteriet: red brick on a stone ground floor, 1936. The west, and the corset factory across the street, are in src/features/landmarks/kastellgatan.js.
  [-546, 1342, 'koRed36'], [-548, 1366, 'koRed36Red'],
  [-556, 1391, 'koRed36'],
  // Annedal, Dickson's ten houses of 1875 to 1878. The map guesses one twice as high as the others.
  [-331, 1617, 'anDickson'], [-349, 1637, 'anDickson'], [-357, 1662, 'anDickson'], [-369, 1682, 'anDickson'], [-383, 1696, 'anDickson', 86], [-388, 1716, 'anDickson'],
  [-400, 1735, 'anDicksonClay'], [-414, 1750, 'anDicksonClay'], [-420, 1770, 'anDicksonClay'], [-399, 1782, 'anDicksonClay'],
  // The houses of Göteborgs Arbetarebostads AB, 1880 to 1886, along Carl Grimbergsgatan and behind it.
  [-277, 1517, 'anStriped'], [-283, 1525, 'anStriped'], [-291, 1541, 'anStriped'], [-296, 1549, 'anStriped'], [-305, 1564, 'anStriped'], [-311, 1572, 'anStriped'],
  [-319, 1588, 'anStriped'], [-324, 1596, 'anStriped'], [-260, 1534, 'anWorkers'], [-274, 1557, 'anWorkers'], [-287, 1581, 'anWorkers'], [-301, 1604, 'anWorkers'],
  [-260, 1487, 'anWorkers'], [-241, 1507, 'anWorkers'], [-232, 1482, 'anWorkers'], [-224, 1449, 'anWorkers'], [-247, 1439, 'anWorkers'], [-225, 1422, 'anWorkers'],
  // The pair of 1876 at Brunnsgatan 14 and the school, 1883 and 1899.
  [-355, 1545, 'anWorkers'], [-352, 1498, 'anSchool'], [-311, 1500, 'anSchoolSide'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
