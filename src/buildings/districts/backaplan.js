// Backaplan: the shopping halls of 1960 to 2010 round their car parks, and the works, stores and bus depot north of them.
// Walls and roofs: the slanted air photos in the city's plan papers for Backaplan (programme of 2019, page 17; detailed plan 2, page 28)
// and the aerial photo of 2025. Heights: eaves in the city's base map. Where on a wall the glass begins and ends is a guess: the photos
// show which sides the shops face, pale bare walls and the coloured pieces at the entrances. The colours of `backPale` and `backDark` too.
// Names and signs are left out.
import { INDUSTRY, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { CLOSED } from './rows.js';

const ROOF = ['#454c52', '#4e555a', '#3f464b'], PALE_ROOF = '#dfe1de', WHITE = '#dedbd2', OFF = '#d2cdc1';
const NE = [0.71, 0.71], SW = [-0.71, -0.71], NW = [-0.71, 0.71], SE = [0.71, -0.71];
/** A shopping hall: bare walls all round, glass only where `shop` puts it. */
const store = (wall, shop, more) => ({ style: INDUSTRY, walls: [wall], blind: 1, gable: wall, roof: 'flat', cap: '#c9c8c2', board: 0.4, deck: ROOF, shop: { h: 3.1, canopy: '#c4c5c1', portal: '#b9bcb9', ...shop }, ...more });
const back = (walls, more) => ({ style: INDUSTRY, hall: 1, walls, roof: 'flat', cap: '#4a4f52', board: 0.35, deck: ROOF, ...more });
const small = (y, more) => ({ y, h: 0.8, w: 0.9, step: 2.6, ...more });

export const LOOKS = {
  // Three halls in a row on Swedenborgsgatan, behind the square
  square1: store(WHITE, { to: [NE, [0.9, 0.4]], every: 60, row: small(3.7), portal: '#8f9692' }),
  square2: store(WHITE, { to: [NE], every: 40, row: small(5.6, { w: 1.4, h: 1.1, step: 3.6 }), portal: '#a3352f' }),
  square3: store(OFF, { to: [NE], every: 40, portal: ['#b9bcb9', '#a3352f'] }, { tower: { style: CLOSED, ring: [-893, 1661, -906, 1649, -897, 1639, -883, 1651], h: 12, wall: '#e2e0d8', cap: '#e2e0d8' } }),
  square4: store(WHITE, { to: [NE], every: 40, portal: '#d8d8d2' }),
  square5: store('#8d5843', { to: [NE], every: 45, h: 2.9, canopy: '#6b4335', portal: '#d8d5cb' }, { cap: '#6b4335' }),
  // The large hall, with its sign tower
  bigHall: store(OFF, { to: [SW, NW], every: 42, portal: ['#2f5796', '#b9bcb9', '#a3352f', '#c9c5b8'] }, { tower: { style: CLOSED, ring: [-742.4, 1750, -734, 1758.4, -725.6, 1750, -734, 1741.6], h: 15, wall: '#3f4a46', cap: '#2a302e' } }),
  eastRow: store('#c9c1b3', { to: [NW, SW], every: 30, portal: ['#a8402f', '#c9c5b8'], row: small(4.6) }, { cap: '#9a4a38' }),
  blueHall: store('#d9d9d3', { to: [SW], every: 60, portal: '#e0b52e', canopy: '#2f7c93' }, { deck: [PALE_ROOF] }),
  navyHall: store('#e0dfd8', { to: [SW], every: 60, portal: '#24375f', canopy: '#24375f' }),
  longHouse: { style: MODERN, seed: 150, walls: ['#cbb595'], roof: 'flat', cap: '#8b6a4c', deck: ['#3a4045'], bands: { col: '#a87a52', from: 0, to: 0.24 } },
  deltaHall: store('#6b665f', { to: [SW, SE], every: 45, portal: ['#c9c5b8', '#4a7d8f'], canopy: '#4c4a47' }, { cap: '#3d3f40' }),
  deltaStore: store('#c6c6c1', { to: [SW, SE], every: 45, portal: '#3a4046', row: small(6.6, { w: 2, h: 1, step: 3 }) }),
  // Works and stores north of the shops
  backTent: back(['#dfe0db'], { roof: 'gabled', pitch: 0.3, sheet: '#e2e3df' }), // a white store tent
  backWhite: back(['#d8d8d2', '#cfd0cc'], { deck: [PALE_ROOF, '#d3d5d2'], cap: '#c2c4c1' }), backDark: back(['#6f7679', '#7d7a72', '#5e686d', '#8b8579']),
  backPale: back(['#c9c5b8', '#b9bbb6', '#d0c7ae', '#bdb3a3']), backRed: back(['#b9a894', '#9a5c4a'], { deck: ['#9c5a47'] }),
  depot: back(['#4c605b', '#56625f'], { deck: ['#3d4246', '#454a4d'] }), vaults: back([OFF], { deck: ['#c3c9cc'], cap: '#dfe0dc' }), oldFelt: back(['#8a5a45'], { deck: ['#5d4e44'] }),
};

/** [x east, y north, look, height in metres, 2 when that is the measured eaves]. */
const HOUSES = [
  [-821, 1561, 'square1', 6.0, 2], [-862, 1596, 'square2', 9.1, 2], [-897, 1633, 'square3'], [-921, 1667, 'square4'], [-939, 1713, 'square5'],
  [-721, 1747, 'bigHall'], [-582, 1717, 'eastRow', 7.7, 2], [-647, 1943, 'blueHall', 8.8, 2], [-613, 1917, 'navyHall'], [-505, 1843, 'longHouse'],
  [-807, 2117, 'deltaHall', 8.5, 2], [-853, 2000, 'deltaStore'], [-865, 2066, 'backWhite'], [-746, 2167, 'backWhite'], [-567, 2389, 'backWhite', 8.4, 2],
  [-521, 2343, 'backWhite'], [-672, 2487, 'backWhite'], [-845, 2404, 'backWhite'], [-775, 2189, 'backWhite'], [-685, 2446, 'backWhite'], [-873, 2041, 'backDark'],
  [-833, 2344, 'backDark'], [-828, 2256, 'backDark'], [-1032, 2077, 'backDark', 9.4, 2], [-1058, 2076, 'backDark'], [-1016, 2131, 'backDark'],
  [-951, 2105, 'backDark', 6.7, 2], [-961, 2210, 'backDark'], [-954, 2288, 'backDark'], [-1083, 2415, 'backDark', 5.9, 2], [-944, 2369, 'backDark'],
  [-1124, 2284, 'backDark'], [-1047, 2289, 'backDark'], [-1041, 2259, 'backDark'], [-1043, 2272, 'backPale'], [-1149, 2087, 'backDark'], [-1163, 2191, 'backTent'],
  [-1085, 2107, 'backPale'], [-1170, 2054, 'backPale'], [-1185, 2087, 'backPale'], [-1138, 2158, 'backPale'], [-1047, 2340, 'backPale'], [-1079, 2333, 'backPale'],
  [-1044, 2313, 'backPale'], [-1006, 2235, 'backPale'], [-988, 2396, 'backPale'], [-987, 2434, 'backPale'], [-943, 2415, 'backPale'], [-746, 2393, 'backPale'],
  [-726, 2146, 'backPale'], [-768, 2332, 'backPale'], [-1206, 2492, 'backPale'], [-1132, 2342, 'backPale'], [-1049, 2388, 'backPale', 10.3, 2],
  [-1033, 2165, 'backPale'], [-1174, 2426, 'backPale'], [-1109, 2463, 'backPale'], [-1151, 2434, 'backPale'], [-1134, 2429, 'backPale'], [-1198, 2432, 'backPale'],
  [-1173, 2452, 'backPale'], [-1108, 2429, 'backPale'], [-1075, 2456, 'backPale'], [-1074, 2476, 'backPale', 7.7, 2], [-967, 1999, 'backPale', 8.8, 2],
  [-1005, 2369, 'backRed'], [-1069, 2181, 'backRed'], [-643, 2302, 'depot'], [-698, 2223, 'depot', 7.5, 2], [-1124, 1936, 'vaults', 9.2, 2], [-1096, 2218, 'oldFelt'],
];

export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  // The colour in the layer 'roofs' is read from straight above in full sun, and takes one white annex for the whole roof: the slanted photos show these dark.
  for (const b of buildings) if (LOOKS[b.look]?.deck) b.rc = undefined;
  return n;
}
