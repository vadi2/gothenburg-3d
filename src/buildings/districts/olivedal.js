// Olivedal behind Linnégatan: Nordhemsgatan up the hill, Prinsgatan, Nordenskiöldsgatan, Olivedalsgatan and Rosengatan.
// Ages and materials from the city museum's conservation programme, roofs from the aerial photo of 2025: docs/reference/olivedal.md.
import { LAMELLA, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const CLAY = '#b8684a', RED = '#8a4f47', DARK = '#6a5550', GREY = '#8d9296', ORANGE = '#a9674f', GREY_BROWN = '#6f605a';
/** Town houses of about 1905. The seed decides how richly the windows are set: 91 and 100 plain. */
const brick = (walls, more) => ({ style: STONE, walls, brick: 1, seed: 91, sheet: RED, ...more });
const plaster = (more) => ({ style: STONE, walls: ['#d8cfb9', '#cfc6b0', '#d3cbbd', '#cdbf9f'], sheet: RED, ...more });
const later = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], brick: 1, sheet: RED, roof: 'gabled', ...more });

/** Yellow brick of the 1920s under tiles; `turn`: its two ridges where it stands round a street corner. */
const twenties = (turn) => later('#b5a27c', { sheet: null, tiles: 1, felt: CLAY, ...(turn && { turn }) });

export const LOOKS = {
  olTwenties: twenties(), olTwentiesBrown: later('#b5a27c', { sheet: GREY_BROWN }),
  olAlvhemNW: twenties([[-1069.3, -1711.8], [-1090.8, -1711.8], [-1090.9, -1730.5], 6.7]), olAlvhemNE: twenties([[-1026.9, -1713.1], [-1004.7, -1713.1], [-1004.7, -1730.1], 7.2]),
  olAlvhemSE: twenties([[-1005.4, -1730.1], [-1005.4, -1750.2], [-1020.9, -1751.9], 7.8]), olBackebronNW: twenties([[-967, -1732.4], [-966.9, -1713.8], [-949.3, -1714], 6.8]),
  olBackebronNE: twenties([[-894.9, -1740.4], [-888.4, -1714.7], [-907.7, -1714.7], 7.9]),
  olBackebronSW: twenties([[-967.1, -1732.4], [-967.1, -1750.6], [-946.9, -1754], 7.1]),
  olYellow: brick(['#bba983', '#b4a07a', '#c0b08c']), olYellowOrange: brick(['#bba983', '#b4a07a', '#c0b08c'], { sheet: ORANGE }),
  olSlate: brick(['#bba983'], { sheet: '#7f878d' }),
  olNational: brick(['#85594a'], { seed: 100 }),
  olPaleRoof: brick(['#bba983'], { sheet: '#c3c8ca' }),
  olGreen: brick(['#bba983'], { sheet: '#a3c0b0' }),
  olPrinsgatan: brick(['#c8b993', '#c2b18a']),
  olBrick: brick(['#9a6652', '#a98a5f', '#8f5c49']),
  olMixDark: brick(['#a98a5f', '#9a6652'], { sheet: DARK }),
  olMixGrey: plaster({ sheet: GREY }),
  olPlaster: plaster(), olPlasterBrown: plaster({ sheet: GREY_BROWN }),
  olYard: plaster({ plain: 1, style: LAMELLA }), olYardBrown: plaster({ plain: 1, style: LAMELLA, sheet: GREY_BROWN }), olYardGrey: plaster({ plain: 1, style: LAMELLA, sheet: GREY }),
  ol1985: later('#bba983', { sheet: '#a5604a' }),
  ol1970: later('#96705a'), ol1970Brown: later('#96705a', { sheet: GREY_BROWN }),
  ol1956: later('#a98a5f'),
  ol1971: later('#96705a', { roof: 'flat', felt: '#7d8184' }),
  // Its round bays rise about 2 m over the eaves (base map) under white domes (aerial photo of 2025); the brick up there is a guess.
  ol1981: later('#9a6652', { sheet: '#a5604a', towers: [[-875.2, 1505], [-870.4, 1532.4], [-869.4, 1540.1], [-868, 1555.9], [-867.3, 1563.4], [-866.9, 1579.3], [-866.7, 1587], [-867.6, 1615], [-892.2, 1614.4]]
    .map(([x, z]) => [x, -z, 1.6, 'dome', 2, 0, '#e2e3df', '#9a6652']) }),
  olSlab: later('#cdbf98', { brick: 0, sheet: '#5f6a70' }),
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  // Rosengatan, blocks 9, Alvhem, 1928 to 1930, and 11, Bäckebron, 1924 to 1929. Its corner to Linnéplatsen is a model (src/features/landmarks/backebron.js).
  [-1083, 1718, 'olAlvhemNW'], [-1061, 1713, 'olTwenties'], [-1046, 1713, 'olTwenties'], [-1033, 1714, 'olTwenties'], [-1012, 1718, 'olAlvhemNE'], [-1090, 1739, 'olTwenties'],
  [-1079, 1768, 'olTwenties'], [-1053, 1762, 'olTwenties'], [-1033, 1754, 'olTwenties'], [-1010, 1745, 'olAlvhemSE'], [-962, 1720, 'olBackebronNW'], [-939, 1714, 'olTwentiesBrown'],
  [-918, 1715, 'olTwentiesBrown'], [-894, 1725, 'olBackebronNE'], [-960, 1747, 'olBackebronSW'], [-935, 1758, 'olTwenties'],
  // Block 8, Vega, 1905 to 1911: yellow brick; Olivedalsgatan 23 of 1911, 25 to 27 of 1985, 29 with its rounded corner.
  [-1008, 1643, 'olYellow'], [-1029, 1638, 'olYellow'], [-1009, 1673, 'olSlate'], [-1030, 1677, 'olNational'], [-1055, 1678, 'ol1985'], [-1084, 1671, 'olPaleRoof'],
  [-1084, 1641, 'olGreen'], [-1063, 1642, 'olPlaster'], [-1046, 1643, 'olPlasterBrown'],
  // Block 12, Landeriet, 1906 to 1913, and its east end of 1973 to 1979.
  [-961, 1675, 'olYellow'], [-930, 1676, 'olYellowOrange'], [-938, 1638, 'olYellowOrange'], [-912, 1638, 'ol1970Brown'], [-890, 1661, 'ol1970'],
  // Block 13, Bergfästet, 1903 and 1904 on Nordhemsgatan and Majorsgatan; 1956 and 1971 on Nordenskiöldsgatan; the long front of 1981.
  [-949, 1519, 'olMixDark'], [-916, 1523, 'olBrick'], [-954, 1538, 'olPlaster'], [-956, 1556, 'olBrick'], [-958, 1575, 'olPlaster'], [-957, 1597, 'ol1956'],
  [-920, 1596, 'ol1971'], [-883, 1560, 'ol1981'],
  // Block 14, Bergslänten, 1899 to 1904: rendered fronts up the hill, lower than those on Linnégatan.
  [-938, 1389, 'olPlaster'], [-946, 1417, 'olPlaster'], [-949, 1442, 'olPlaster'], [-951, 1460, 'olPlaster'], [-948, 1482, 'olPlaster'],
  // Block 7, Smugglaren, is in majorna-slopes.js.
  // Block 3, Hejderidaren: Prinsgatan 1909, pale yellow brick; Nordhemsgatan and Övre Djupedalsgatan, 1901 to 1911, brick and plaster in turn; the yard houses.
  [-1010, 1227, 'olPrinsgatan'], [-1043, 1234, 'olPrinsgatan'], [-978, 1260, 'olMixDark'], [-974, 1282, 'olPlaster'], [-970, 1303, 'olBrick'], [-967, 1326, 'olMixGrey'],
  [-963, 1351, 'olPlaster'], [-977, 1357, 'olBrick'], [-991, 1350, 'olPaleRoof'], [-1010, 1356, 'olPlaster'], [-1039, 1352, 'olBrick'], [-1014, 1246, 'olYardBrown'],
  [-1008, 1266, 'olYard'], [-994, 1291, 'olYard'], [-993, 1313.7, 'olYard'], [-984.5, 1326.3, 'olYardGrey'], [-1045, 1327, 'olYard'], [-1014, 1330, 'olYard'],
  // The slab of the 1960s along Vegagatan; Nordhemsskolan beside it is a model, landmarks/nordhemsskolan.js.
  [-1077, 1277, 'olSlab'], [-1082, 1430, 'olSlab'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
