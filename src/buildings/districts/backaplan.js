// Backaplan: the shopping halls of 1960 to 2010 round their car parks, and the works, stores and bus depot north of them.
// Walls and roofs: the slanted air photos in the city's plan papers for Backaplan (programme of 2019, page 17; detailed plan 2, page 28)
// and the aerial photo of 2025. Heights: eaves in the city's base map. Where on a wall the glass begins and ends is a guess: the photos
// show which sides the shops face, pale bare walls and the coloured pieces at the entrances. The colours of `backPale` and `backDark` too.
// Names and signs are left out. What the map lumps together is cut in pipeline/blocks/backaplan.py; those pieces are measured at the eaves.
import { INDUSTRY, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { CLOSED } from './rows.js';

const ROOF = ['#454c52', '#4e555a', '#3f464b'], PALE_ROOF = '#dfe1de', WHITE = '#dedbd2', OFF = '#d2cdc1';
const NE = [0.71, 0.71], SW = [-0.71, -0.71], NW = [-0.71, 0.71], SE = [0.71, -0.71];
/** A shopping hall: bare walls all round, glass only where `shop` puts it. */
const store = (wall, shop, more) => ({ style: INDUSTRY, walls: [wall], blind: 1, gable: wall, roof: 'flat', cap: '#c9c8c2', board: 0.4, deck: ROOF, shop: { h: 3.1, canopy: '#c4c5c1', portal: '#b9bcb9', ...shop }, ...more });
const back = (walls, more) => ({ style: INDUSTRY, hall: 1, walls, roof: 'flat', cap: '#4a4f52', board: 0.35, deck: ROOF, ...more });
/** One of several ridges side by side on a shopping hall. */
const folds = (shop, more) => store(OFF, shop, { cap: undefined, board: undefined, deck: undefined, hall: 1, roof: 'gabled', pitch: 0.25, ...more });
const small = (y, more) => ({ y, h: 0.8, w: 0.9, step: 2.6, ...more });

/** The sign tower on the large hall: four screens of dark boards, 0.9 m thick, round an open middle, over grey ribbed sheet, with plain fields of colour where the shops' signs hang. Corners x, y and height
 *  (by its shadow, 19 to 21.6 m) from the city's aerial photos of 2023 and 2025; where the sheet ends and the boards begin is a guess. */
const CORNERS = [[-742.4, 1749.8], [-732.7, 1741.5], [-724.5, 1751], [-734.2, 1759.4]], [MX, MY] = [-733.4, 1750.4];
const SIGN_TOWER = CORNERS.flatMap(([ax, ay], i) => {
  const [bx, by] = CORNERS[(i + 1) % 4], l = Math.hypot(bx - ax, by - ay), [ux, uy] = [(bx - ax) / l, (by - ay) / l], s = Math.sign(uy * (ax - MX) - ux * (ay - MY)), [nx, ny] = [uy * s, -ux * s]; // n: outwards
  const slab = (t0, t1, d0, d1) => [[t0, d0], [t1, d0], [t1, d1], [t0, d1]].flatMap(([t, d]) => [ax + ux * t + nx * d, ay + uy * t + ny * d]);
  const field = (t0, t1, wall) => ({ style: CLOSED, ring: slab(t0 * l, t1 * l, -0.75, 0.12), from: 13.2, h: 18.8, wall, cap: wall });
  return [{ style: CLOSED, ring: slab(0, l, -0.8, -0.05), h: 11, wall: '#8d9290', cap: '#8d9290' }, { style: CLOSED, ring: slab(0, l, -0.9, 0), from: 11, h: 20, wall: '#3f4a46', cap: '#2a302e' },
    ...(i === 0 ? [field(0.06, 0.24, '#4d7fae'), field(0.26, 0.74, '#4c7a3f'), field(0.76, 0.94, '#4d7fae')] : [field(0.08, 0.92, ['', '#dcdcd6', '#a3352f', '#d8d3c4'][i])])];
});

export const LOOKS = {
  // Three halls in a row on Swedenborgsgatan, behind the square
  square1: store(WHITE, { to: [NE, [0.9, 0.4]], every: 60, row: small(3.7), portal: '#8f9692' }),
  square2: store(WHITE, { to: [NE], every: 40, row: small(5.6, { w: 1.4, h: 1.1, step: 3.6 }), portal: '#a3352f' }),
  square3: store(OFF, { to: [NE], every: 40, portal: ['#b9bcb9', '#a3352f'] }, { tower: { style: CLOSED, ring: [-893, 1661, -906, 1649, -897, 1639, -883, 1651], h: 12, wall: '#e2e0d8', cap: '#e2e0d8' } }),
  square4: store(WHITE, { to: [NE], every: 40, portal: '#d8d8d2' }),
  square5: store('#8d5843', { to: [NE], every: 45, h: 2.9, canopy: '#6b4335', portal: '#d8d5cb' }, { cap: '#6b4335' }),
  // The large hall, with its sign tower; the gables along its car park, four long ridges and nine small ones south of them
  sawHall: folds({ to: [NW], min: 6, portal: null, h: 2.8 }, { sheet: '#4d565b' }), ridgeHall: folds({ to: [SW, NW], every: 60, portal: '#a3352f' }, { roof: 'hipped', pitch: 0.22, sheet: '#565d62' }),
  yardHall: folds({ to: [] }, { sheet: ['#8d8f8c', '#8a6f60', '#72797b'] }), backPavilion: store(WHITE, { to: [SW, SE], every: 60 }, { deck: ['#e3e4e1'] }), backYardHouse: { ...back([WHITE]), roof: 'gabled', pitch: 0.25, sheet: '#a07d74' },
  bigHall: store(OFF, { to: [SW, NW], every: 42, portal: ['#2f5796', '#b9bcb9', '#a3352f', '#c9c5b8'] }, { tower: SIGN_TOWER }),
  eastRow: store('#c9c1b3', { to: [NW, SW], every: 30, portal: ['#a8402f', '#c9c5b8'], row: small(4.6) }, { cap: '#9a4a38' }),
  blueHall: store('#d9d9d3', { to: [SW], every: 60, portal: '#e0b52e', canopy: '#2f7c93' }, { deck: [PALE_ROOF] }),
  navyHall: store('#e0dfd8', { to: [SW], every: 60, portal: '#24375f', canopy: '#24375f' }),
  longHouse: { style: MODERN, seed: 150, walls: ['#cbb595'], roof: 'flat', cap: '#8b6a4c', deck: ['#3a4045'], bands: { col: '#a87a52', from: 0, to: 0.24 } },
  deltaHall: store('#6b665f', { to: [SW, SE], every: 45, portal: ['#c9c5b8', '#4a7d8f'], canopy: '#4c4a47' }, { cap: '#3d3f40' }),
  deltaStore: store('#c6c6c1', { to: [SW, SE], every: 45, portal: '#3a4046', row: small(6.6, { w: 2, h: 1, step: 3 }) }),
  // West of the park: four barrel vaults of pale sheet, and the long brown house on the street behind them (crown and wall colours by eye)
  vaults: { ...back(['#8b9294']), roof: 'round', pitch: 0.3, sheet: '#c3c9cc' }, vaultLink: back([OFF], { deck: ['#a9b0ae'] }),
  vaultHouse: { style: MODERN, seed: 150, walls: ['#7d6b59'], roof: 'flat', cap: '#4a4f52', deck: ROOF },
  // By the brook, and the corner house north of the vaults: walls guessed
  brookTall: { style: MODERN, seed: 40, walls: ['#d3cdbf'], roof: 'flat', cap: '#e4e2da', deck: ['#565f66'] }, brookPale: back([OFF], { deck: ['#dadcd6'], cap: '#dfe0dc' }),
  arcTent: { ...back(['#e3e4df']), blind: 1, roof: 'round', pitch: 0.6, sheet: '#e6e7e3' },
  // Works and stores north of the shops
  backTent: back(['#dfe0db'], { roof: 'gabled', pitch: 0.3, sheet: '#e2e3df' }), // a white store tent
  backWhite: back(['#d8d8d2', '#cfd0cc'], { deck: [PALE_ROOF, '#d3d5d2'], cap: '#c2c4c1' }), backStrip: back(['#d8d8d2'], { deck: ['#7d7b77'], cap: '#c2c4c1' }), backDark: back(['#6f7679', '#7d7a72', '#5e686d', '#8b8579']),
  backPale: back(['#c9c5b8', '#b9bbb6', '#d0c7ae', '#bdb3a3']), backRed: back(['#b9a894', '#9a5c4a'], { deck: ['#9c5a47'] }),
  depot: back(['#4c605b', '#56625f'], { deck: ['#3d4246', '#454a4d'] }), oldFelt: back(['#8a5a45'], { deck: ['#5d4e44'] }),
};

/** [x east, y north, look, height in metres, 2 when that is the measured eaves]. */
const HOUSES = [
  [-821, 1561, 'square1', 6.0, 2], [-852, 1588, 'square2', 8.5, 2], [-873, 1608, 'square4'], [-866, 1596, 'square4'], [-842, 1609, 'square4'], [-897, 1633, 'square3'], [-921, 1667, 'square4'], [-939, 1713, 'square5'],
  [-721, 1747, 'bigHall'], [-582, 1717, 'eastRow', 7.7, 2], [-647, 1943, 'blueHall', 8.8, 2], [-613, 1917, 'navyHall'], [-505, 1843, 'longHouse'],
  [-807, 2117, 'deltaHall', 8.5, 2], [-853, 2000, 'deltaStore'], [-865, 2066, 'backWhite'], [-746, 2167, 'backWhite'], [-560, 2398, 'backWhite'], [-575, 2368, 'backStrip'],
  [-521, 2343, 'backWhite'], [-672, 2487, 'backWhite'], [-845, 2404, 'backWhite'], [-775, 2189, 'backWhite'], [-685, 2446, 'backWhite'], [-873, 2041, 'backDark'],
  [-833, 2344, 'backDark'], [-828, 2256, 'backDark'], [-1032, 2077, 'backDark', 9.4, 2], [-1058, 2076, 'backDark'], [-1016, 2131, 'backDark'],
  [-948, 2103, 'backDark'], [-961, 2210, 'backDark'], [-954, 2288, 'backDark'], [-1083, 2415, 'backDark', 5.9, 2], [-944, 2369, 'backDark'],
  [-1043, 2272, 'backPale'], [-1149, 2087, 'backDark'], [-1163, 2191, 'backTent'],
  [-1085, 2107, 'backPale'], [-1170, 2054, 'backPale'], [-1185, 2087, 'backPale'], [-1138, 2158, 'backPale'], [-1047, 2340, 'backPale'], [-1079, 2333, 'backPale'],
  [-1044, 2313, 'backPale'], [-1006, 2235, 'backPale'], [-988, 2396, 'backPale'], [-987, 2434, 'backPale'], [-943, 2415, 'backPale'], [-746, 2393, 'backPale'],
  [-726, 2146, 'backPale'], [-768, 2332, 'backPale'], [-1206, 2492, 'backPale'], [-1132, 2342, 'backPale'], [-1051, 2394, 'backPale'], [-1043, 2394, 'backPale'],
  [-1033, 2165, 'backPale'], [-1109, 2463, 'backPale'],
  [-1075, 2456, 'backPale'], [-1074, 2476, 'backPale', 7.7, 2],
  [-1005, 2369, 'backRed'], [-1069, 2181, 'backRed'], [-643, 2302, 'depot'], [-698, 2223, 'depot', 7.5, 2], [-1096, 2218, 'oldFelt'],
  // The vaults and what stands round them
  [-1120, 1974, 'vaults'], [-1113, 1953, 'vaults'], [-1104, 1929, 'vaults'], [-1104, 1904, 'vaults'], [-1160, 1941, 'vaultLink'],
  [-1175, 1942, 'vaultHouse'],
  // By the brook
  [-967, 1981, 'brookTall'], [-947, 1993, 'brookTall'], [-949, 2012, 'backDark'], [-963, 2000, 'backDark'], [-994, 1984, 'backDark'],
  [-984, 2015, 'brookPale'],
  // The folds of the large hall
  [-736, 1848, 'sawHall'], [-741, 1841, 'sawHall'], [-746, 1834, 'sawHall'], [-751, 1827, 'sawHall'], [-756, 1820, 'sawHall'],
  [-761, 1813, 'sawHall'], [-767, 1806, 'sawHall'], [-772, 1799, 'sawHall'], [-777, 1792, 'sawHall'], [-782, 1785, 'sawHall'],
  [-787, 1778, 'sawHall'], [-792, 1772, 'sawHall'], [-798, 1765, 'sawHall'], [-823, 1746, 'ridgeHall'], [-813, 1738, 'ridgeHall'],
  [-803, 1729, 'ridgeHall'], [-793, 1721, 'ridgeHall'], [-765, 1727, 'yardHall'], [-769, 1723, 'yardHall'], [-772, 1719, 'yardHall'],
  [-776, 1714, 'yardHall'], [-780, 1710, 'yardHall'], [-784, 1705, 'yardHall'], [-787, 1701, 'yardHall'], [-791, 1697, 'yardHall'],
  [-795, 1692, 'yardHall'], [-826, 1705, 'backPavilion'], [-679, 1834, 'backYardHouse'],
  // Works and stores that stood lumped together, or were not there: walls guessed
  [-959, 2247, 'backDark'], [-974, 2135, 'backDark'], [-948, 2051, 'backDark'], [-947, 2071, 'backDark'], [-942, 2158, 'backDark'],
  [-1018, 2121, 'backDark'], [-1123, 2285, 'backDark'], [-1054, 2289, 'backDark'], [-1041, 2288, 'backDark'], [-851, 2275, 'backDark'],
  [-1036, 2193, 'backPale'], [-1041, 2259, 'backPale'], [-763, 2401, 'backPale'], [-1242, 2042, 'backPale'], [-1206, 2025, 'backPale'],
  [-1225, 2005, 'backPale'], [-717, 2402, 'backWhite'], [-699, 2152, 'backWhite'], [-1226, 2030, 'backWhite'], [-1217, 2031, 'backWhite'], [-1065, 2343, 'backPale'],
  [-760, 2214, 'arcTent'], [-780, 2234, 'arcTent'], [-1243, 2030, 'brookTall'],
];

export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  // The colour in the layer 'roofs' is read from straight above in full sun, and takes one white annex for the whole roof: the slanted photos show these dark.
  for (const b of buildings) if (LOOKS[b.look]?.deck) b.rc = undefined;
  for (const b of buildings) if (['sawHall', 'ridgeHall', 'yardHall', 'backYardHouse', 'vaults', 'arcTent'].includes(b.look)) b.e = b.h; // measured at the eaves: see isMeasured()
  return n;
}
