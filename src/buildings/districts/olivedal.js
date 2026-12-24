// Olivedal behind Linnégatan: Nordhemsgatan up the hill, Prinsgatan, Nordenskiöldsgatan, Olivedalsgatan and Rosengatan.
// Ages and materials from the city museum's conservation programme, roofs from the aerial photo of 2025: docs/reference/olivedal.md.
import { LAMELLA, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const CLAY = '#b8684a', RED = '#8a4f47', DARK = '#6a5550', GREY = '#8d9296';
/** Town houses of about 1905. The seed decides how richly the windows are set: 91 and 100 plain. */
const brick = (walls, more) => ({ style: STONE, walls, brick: 1, seed: 91, sheet: RED, ...more });
const plaster = (more) => ({ style: STONE, walls: ['#d8cfb9', '#cfc6b0', '#d3cbbd', '#cdbf9f'], sheet: RED, ...more });
const later = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], brick: 1, sheet: RED, roof: 'gabled', ...more });

export const LOOKS = {
  olTwenties: later('#b5a27c', { sheet: null, tiles: 1, felt: CLAY }),
  olYellow: brick(['#bba983', '#b4a07a', '#c0b08c']),
  olSlate: brick(['#bba983'], { sheet: '#7f878d' }),
  olNational: brick(['#85594a'], { seed: 100 }),
  olPaleRoof: brick(['#bba983'], { sheet: '#c3c8ca' }),
  olGreen: brick(['#bba983'], { sheet: '#a3c0b0' }),
  olPrinsgatan: brick(['#c8b993', '#c2b18a']),
  olBrick: brick(['#9a6652', '#a98a5f', '#8f5c49']),
  olMixDark: brick(['#a98a5f', '#9a6652'], { sheet: DARK }),
  olMixGrey: plaster({ sheet: GREY }),
  olPlaster: plaster(),
  olYard: plaster({ plain: 1, style: LAMELLA }),
  ol1985: later('#bba983', { sheet: '#a5604a' }),
  ol1970: later('#96705a'),
  ol1956: later('#a98a5f'),
  ol1971: later('#96705a', { roof: 'flat', felt: '#7d8184' }),
  ol1981: later('#9a6652', { sheet: '#a5604a' }),
  olSchool: later('#85594a', { sheet: null, tiles: 1, felt: '#c9774f' }),
  olSlab: later('#cdbf98', { brick: 0, sheet: '#5f6a70' }),
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  // Rosengatan, blocks 9, Alvhem, 1928 to 1930, and 11, Bäckebron, 1924 to 1929. Its corner to Linnéplatsen is in SEEN (../colours.js).
  [-1083, 1718, 'olTwenties'], [-1061, 1713, 'olTwenties'], [-1046, 1713, 'olTwenties'], [-1033, 1714, 'olTwenties'], [-1012, 1718, 'olTwenties'], [-1090, 1739, 'olTwenties'],
  [-1079, 1768, 'olTwenties'], [-1053, 1762, 'olTwenties'], [-1033, 1754, 'olTwenties'], [-1010, 1745, 'olTwenties'], [-962, 1720, 'olTwenties'], [-939, 1714, 'olTwenties'],
  [-918, 1715, 'olTwenties'], [-894, 1725, 'olTwenties'], [-960, 1747, 'olTwenties'], [-935, 1758, 'olTwenties'],
  // Block 8, Vega, 1905 to 1911: yellow brick; Olivedalsgatan 23 of 1911, 25 to 27 of 1985, 29 with its rounded corner.
  [-1008, 1643, 'olYellow'], [-1029, 1638, 'olYellow'], [-1009, 1673, 'olSlate'], [-1030, 1677, 'olNational'], [-1055, 1678, 'ol1985'], [-1084, 1671, 'olPaleRoof'],
  [-1084, 1641, 'olGreen'], [-1063, 1642, 'olPlaster'], [-1046, 1643, 'olPlaster'],
  // Block 12, Landeriet, 1906 to 1913, and its east end of 1973 to 1979.
  [-961, 1675, 'olYellow'], [-930, 1676, 'olYellow'], [-938, 1638, 'olYellow'], [-912, 1638, 'ol1970'], [-890, 1661, 'ol1970'],
  // Block 13, Bergfästet, 1903 and 1904 on Nordhemsgatan and Majorsgatan; 1956 and 1971 on Nordenskiöldsgatan; the long front of 1981.
  [-949, 1519, 'olMixDark'], [-916, 1523, 'olBrick'], [-954, 1538, 'olPlaster'], [-956, 1556, 'olBrick'], [-958, 1575, 'olPlaster'], [-957, 1597, 'ol1956'],
  [-920, 1596, 'ol1971'], [-883, 1560, 'ol1981'],
  // Block 14, Bergslänten, 1899 to 1904: rendered fronts up the hill, lower than those on Linnégatan.
  [-938, 1389, 'olPlaster'], [-946, 1417, 'olPlaster'], [-949, 1442, 'olPlaster'], [-951, 1460, 'olPlaster'], [-948, 1482, 'olPlaster'],
  // Block 7, Smugglaren: one outline for the whole block, 1902 to 1910 but for its west side.
  [-1036, 1559, 'olYellow'],
  // Block 3, Hejderidaren: Prinsgatan 1909, pale yellow brick; Nordhemsgatan and Övre Djupedalsgatan, 1901 to 1911, brick and plaster in turn; the yard houses.
  [-1010, 1227, 'olPrinsgatan'], [-1043, 1234, 'olPrinsgatan'], [-978, 1260, 'olMixDark'], [-974, 1282, 'olPlaster'], [-970, 1303, 'olBrick'], [-967, 1326, 'olMixGrey'],
  [-963, 1351, 'olPlaster'], [-977, 1357, 'olBrick'], [-991, 1350, 'olPaleRoof'], [-1010, 1356, 'olPlaster'], [-1039, 1352, 'olBrick'], [-1014, 1246, 'olYard'],
  [-1008, 1266, 'olYard'], [-994, 1291, 'olYard'], [-986, 1321, 'olYard'], [-1045, 1327, 'olYard'], [-1014, 1330, 'olYard'],
  // Nordhemsskolan, 1917, and the slab of the 1960s along Vegagatan.
  [-1004, 1422, 'olSchool'], [-1077, 1277, 'olSlab'], [-1082, 1430, 'olSlab'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
