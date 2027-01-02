// Övre Johanneberg, 1937 to 1939: rows of six to eight floors in smooth pale render, wide windows, balconies on the ends too, and flat roofs of
// red-brown sheet in two steps. Floors are counted on photos of each street; where no photo shows a house, its colour follows its neighbours.
// See docs/reference/johanneberg.md.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

/** One house of a row: its render and its balconies. */
const row = (wall, balcony, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', attic: 1, bleached: 1, balcony: { cols: [balcony], every: 3, min: 9 }, ...more });
const rounded = (look) => ({ ...look, balcony: { ...look.balcony, round: 1 } });
const tiled = (wall, balcony) => ({ style: LAMELLA, walls: [wall], tiles: 1, skirt: [6.2, 3.2, '#8a5a48', 1], balcony: { cols: [balcony], every: 3, min: 9 } });

// The three point houses by Eklandagatan, after the aerial photo of 2025, brought back by 8 to 13 m, which is how far their roofs lean in it: long balconies from end to end on both long sides, ends
// without windows, dark felt with a low raised part, fans in a row and small white boxes. The highest has a floor set back at both ends. How high things stand on the roofs is a guess.
const POINT_FELT = '#66727c', small = (x, z, r = 0.7, walls = 1.2) => ({ at: [x - r, z - r, x + r, z - r, x + r, z + r, x - r, z + r], skin: 'white', walls });
const EAST_ROOF = [
  { at: [1166.3, 2146.2, 1173, 2142.8, 1180.8, 2157, 1172.5, 2161.8], skin: 'gullSlate', walls: 2 }, { at: [1174.3, 2162.8, 1175.5, 2165, 1182.5, 2161.2, 1181.3, 2159], skin: 'white', walls: 0.9, rows: 4, fill: 0.7 },
  small(1169.5, 2147.2, 0.7, 3.1), small(1173.4, 2146.4, 0.7, 3.1), small(1168, 2150.5), small(1173, 2159.6, 0.7, 3), small(1178.3, 2155, 0.7, 3),
];
const WEST_ROOF = [
  { at: [1135.5, 2185.2, 1145.8, 2178.8, 1150.3, 2185.2, 1139.5, 2191.6], skin: 'gullSlate', walls: 2 }, { at: [1149.5, 2177, 1151.5, 2175.8, 1154, 2180.5, 1152, 2181.7], skin: 'white', walls: 0.9, rows: 4, fill: 0.7 },
  small(1156.8, 2179.5), small(1155.8, 2182), small(1146, 2180.6, 0.7, 3.1), small(1141.2, 2189.6, 1, 3.3),
];
const HIGH_ROOF = [small(1143.4, 2216, 1, 4.6), small(1155, 2216.6, 1.2, 4.4), small(1154, 2220.4, 0.8, 4.3)];
const pointHouse = (own) => ({ style: LAMELLA, walls: ['#dfe0da'], roof: 'flat', cap: '#d5d8d4', felt: POINT_FELT, fresh: 1, foot: [7, '#5a5d5f'], plain: 1, gable: '#e3e4df', noPlant: 1,
  dress: { fronts: [{ min: 20, parts: [{ from: 0, upto: 1, gallery: '#e3e8e5', doors: 0 }] }] }, ...own });

export const LOOKS = {
  joCream: row('#d9d0b8', '#ddd3b4'),
  joWhite: row('#dcd8cc', '#d8d3c5'),
  // Three houses with something on the roof. Walls count from 0.7 m under the eaves, and the middle of these roofs lies 1.6 m over them.
  joWhiteSolar: row('#dcd8cc', '#d8d3c5', { solar: { at: [[1002.2, 2310.3, 1004.4, 2315, 5, 2]] } }),
  joRedRaised: row('#dedbd2', '#a03f35', { stacks: {}, solar: { at: [[978.1, 1979.6, 978.1, 1985.1, 5.6, 2.6]] },
    works: [{ at: [968.4, 1979.4, 981.8, 1979.4, 981.8, 1985.4, 968.4, 1985.4], skin: 'steel', walls: 2.9 }, { at: [970.2, 1985.6, 979, 1985.6, 979, 1988.2, 970.2, 1988.2], skin: 'dark', walls: 2.4 },
      { at: [972.0, 1993.1, 972.6, 1993.1, 972.6, 1994.3, 972.0, 1994.3], skin: 'johannebergRose', walls: 3.4 }, { at: [977.8, 1995.1, 978.4, 1995.1, 978.4, 1996.3, 977.8, 1996.3], skin: 'johannebergRose', walls: 3.4 }] }),
  joChalkBox: row('#e3e1da', '#dcd9d0', { works: [{ at: [1034.8, 1970.2, 1039, 1967.8, 1041.2, 1971.8, 1037, 1974.2], skin: 'white', walls: 2.9 }] }),
  joChalk: row('#e3e1da', '#dcd9d0'),
  joChalkDark: row('#dedbd4', '#55514c'),
  joGrey: row('#c4c3bb', '#cfcdc4'),
  joPink: row('#dfcdb9', '#dccbb6'),
  joRose: row('#c4b9b3', '#d6d0c6'),
  joOrange: row('#c9a27c', '#d0ab84'),
  joOchre: row('#d5c08c', '#c98a4e'),
  joSand: row('#b9a987', '#cfc4a5'),
  joStraw: row('#d8cc96', '#d8cb8c'),
  joStrawDark: row('#ddd4b0', '#5a5348'),
  joSage: row('#d3d4c0', '#56665a'),
  joRed: row('#dedbd2', '#a03f35'),
  joShops: rounded(row('#d6d0c1', '#6b5144', { foot: [4, '#8d8a84'] })),
  joSandRound: rounded(row('#b9a987', '#cfc4a5')),
  // Fribergsgatan and Meijerbergsgatan: tiles from end to end, with a hip where the row ends.
  joCreamTiled: tiled('#d9d0b8', '#ddd3b4'), joWhiteTiled: tiled('#dcd8cc', '#d8d3c5'), joRedTiled: tiled('#dedbd2', '#a03f35'), joSandTiled: tiled('#b9a987', '#cfc4a5'), joRoundTiled: rounded(tiled('#dcd8cc', '#d8d3c5')),
  // Eklandagatan 59, 2010s: three point houses in off-white over two floors of dark slate, with white balconies.
  joPointEast: pointHouse({ works: EAST_ROOF }), joPointWest: pointHouse({ works: WEST_ROOF }),
  joPointHigh: pointHouse({ works: HIGH_ROOF, tower: { ring: [1138.9, -2210, 1148.6, -2204.3, 1162.5, -2228, 1152.8, -2233.8], h: 49.7, wall: '#e2e3de', blind: 1, noPlant: 1, deck: [POINT_FELT], cap: '#d5d8d4' } }),
  // Olof Rudbecksgatan, 1942 to 1944: the same render under one long roof of tiles with a hip at either end.
  joSaddle: { style: LAMELLA, walls: ['#d9d0b8', '#dcd8cc'], tiles: 1, joined: [7.2, 0.5], lights: 0, balcony: { cols: ['#d8d3c5'], every: 3, min: 9 } },
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres where nobody has measured it, 1 where the photos go over the map's, the
// colour of its roof on the city's aerial photo of 2025, which changes from house to house, and how many floors there are on photos. Read off with the lean of these tall houses taken out, up to 10 m.
const HOUSES = [
  // Gibraltargatan 36 to 42.
  [836, 1966, 'joOchre', 0, 0, '#b78581', 6], [846, 1986, 'joPink', 0, 0, '#b88278', 6], [856, 2007, 'joSage', 0, 0, '#7d9595', 6], [866, 2027, 'joCream', 0, 0, '#c29392', 6],
  // Gibraltargatan 44 to 52: one roof line, a floor fewer where the street has climbed.
  [886, 2070, 'joStraw', 194, 1, '#b0584e', 6], [895, 2089, 'joWhite', 0, 0, '#b1554d', 6], [904, 2108, 'joGrey', 0, 0, '#aa665d', 6], [914, 2126, 'joWhite', 0, 0, '#b1b1ac', 6], [923, 2145, 'joCream', 0, 0, '#bbc0bc', 6],
  // Gibraltargatan 54 to 62.
  [942, 2186, 'joSandRound', 0, 0, '#968164', 6], [951, 2205, 'joStrawDark', 0, 0, '#ad6a64', 6], [960, 2223, 'joCream', 0, 0, '#b5645c', 6], [969, 2242, 'joWhite', 0, 0, '#c07268', 6], [978, 2261, 'joCream', 0, 0, '#c0746a', 6],
  // Gibraltargatan 64 to 68.
  [997, 2302, 'joCream', 0, 0, '#a87e74', 6], [1005, 2318, 'joWhiteSolar', 0, 0, '#c07f7f', 6], [1012, 2335, 'joShops', 0, 0, '#b46e66', 7],
  // Rosensköldsgatan and Palmstedtsgatan.
  [919, 1905, 'joCream', 0, 0, '#bf7c71', 7], [919, 1949, 'joCream', 0, 0, '#ae876c', 7], [919, 1971, 'joCream', 0, 0, '#c39590', 7], [919, 1993, 'joPink', 0, 0, '#bc837e', 7], [919, 2014, 'joPink', 0, 0, '#bc807c', 7], [919, 2036, 'joCream', 0, 0, '#c18782', 7], [862, 1912, 'joCream', 0, 0, '#8f6658', 7],
  // Spaldingsgatan.
  [975, 1989, 'joRedRaised', 0, 0, '#bc887b', 7], [975, 2009, 'joWhite', 0, 0, '#c08f8d', 7], [976, 2029, 'joCream', 0, 0, '#7f9093', 7], [976, 2049, 'joRedTiled', 0, 0, '#cf6a50', 7], [976, 2096, 'joWhite', 0, 0, '#8d8182', 8], [976, 2130, 'joCream', 0, 0, '#d1d8ca', 8], [976, 2152, 'joWhite', 0, 0, '#c27c72', 8],
  // Örnehufvudsgatan.
  [1032, 2084, 'joRose', 0, 0, '#798e90', 7], [1033, 2107, 'joCream', 0, 0, '#738d90', 7], [1032, 2129, 'joPink', 0, 0, '#bd7f6c', 7], [1032, 2151, 'joCream', 0, 0, '#bc786e', 7], [1032, 2187, 'joOrange', 0, 0, '#b37b6e', 7], [1032, 2207, 'joOrange', 0, 0, '#b86f65', 7], [1032, 2228, 'joCream', 0, 0, '#c17269', 7], [1032, 2248, 'joWhite', 0, 0, '#c17168', 7], [1032, 2268, 'joCream', 0, 0, '#bc746c', 7],
  // von Gerdesgatan.
  [1089, 2187, 'joChalk', 0, 0, '#b26b62', 7], [1089, 2207, 'joChalkDark', 0, 0, '#bc827a', 7], [1089, 2228, 'joStrawDark', 0, 0, '#a57666', 7], [1089, 2247, 'joChalkDark', 0, 0, '#aeadae', 7], [1088, 2283, 'joCream', 222, 0, '#8fb3a3', 7], [1088, 2306, 'joWhite', 0, 0, '#897e79', 7],
  // Viktor Rydbergsgatan and Richertsgatan.
  [995, 1899, 'joCream', 0, 0, '#b2b9b4', 7], [1006, 1917, 'joCream', 0, 0, '#c18c89', 7], [1016, 1934, 'joWhite', 0, 0, '#c4908d', 7], [1034, 1966, 'joChalkBox', 0, 0, '#877c80', 7], [1044, 1983, 'joChalk', 0, 0, '#bd8c8a', 7], [1053, 1999, 'joCream', 0, 0, '#cba594', 7], [1063, 2015, 'joCream', 0, 0, '#a9807d', 7], [1072, 2032, 'joWhite', 0, 0, '#c77f75', 7],
  // Fribergsgatan.
  [1080, 1935, 'joCreamTiled', 0, 0, '#c8936f', 7], [1091, 1952, 'joCreamTiled', 0, 0, '#c5936e', 7], [1101, 1970, 'joCreamTiled', 0, 0, '#c59478', 7], [1111, 1987, 'joWhiteTiled', 0, 0, '#c79877', 7], [1121, 2004, 'joWhiteTiled', 0, 0, '#c99a81', 8],
  // Meijerbergsgatan.
  [1153, 1945, 'joSandTiled', 0, 0, '#ab6558', 7], [1164, 1964, 'joRoundTiled', 0, 0, '#88695d', 7], [1175, 1982, 'joRoundTiled', 0, 0, '#aa7a65', 7], [1186, 2001, 'joCreamTiled', 0, 0, '#b18570', 7],
  // Stuartsgatan.
  [1085, 2093, 'joCream', 0, 0, '#8e8089', 7], [1103, 2083, 'joWhite', 0, 0, '#7b8087', 7], [1121, 2072, 'joWhite', 0, 0, '#ad8377', 7], [1138, 2062, 'joCream', 0, 0, '#c37d77', 8],
  // Lemansgatan 2 to 10.
  [1112, 2141, 'joSand', 0, 0, '#9c7669', 7], [1130, 2131, 'joWhite', 0, 0, '#b29795', 7], [1147, 2120, 'joWhite', 0, 0, '#b5756b', 7], [1165, 2110, 'joWhite', 0, 0, '#b4756a', 7], [1183, 2100, 'joWhite', 0, 0, '#b37369', 7],
  [1135, 1906, 'joSaddle', 0, 0, '#c08a72'], [1154, 1894, 'joSaddle', 0, 0, '#c08a72'],
  [1172, 2155, 'joPointEast'], [1146, 2183, 'joPointWest'], [1148, 2219, 'joPointHigh'],
];

// What stands on roofs, after the aerial photo of 2025; how high is a guess. See ../slope-works.js.
const PALE = '#b9b4ac', deck = (w, d, ...at) => ({ kind: 'terrace', w, d, at }), stack = (col, ...at) => ({ kind: 'stack', w: 0.9, d: 0.9, up: 1.2, col, at });
const TOPS = [
  // Fribergsgatan's middle house: two broad dormers under pale sheet towards the west, chimneys by the ridge
  [1164, 1964, [
    { kind: 'box', w: 4.7, d: 4.2, col: '#ded2c2', at: [1158.2, 1962.2] }, { kind: 'box', w: 3.5, d: 4.2, col: '#ded2c2', at: [1162.9, 1970.6] },
    { kind: 'stack', w: 1.2, d: 0.9, up: 1.3, at: [1165.1, 1963.9, 1167.1, 1967.4] },
  ]],
  // Olof Rudbecksgatan: terraces cut into both slopes and the western hip
  [1135, 1906, [deck(3, 2.6, 1134, 1910.2, 1137.8, 1908.2), deck(4, 2.4, 1126.8, 1908.7), deck(2.4, 2.4, 1136.7, 1900), stack(PALE, 1135.3, 1904), stack(undefined, 1131.4, 1907.4)]],
  [1154, 1894, [deck(3, 2.6, 1147.2, 1902.5, 1156.8, 1897), deck(2.4, 2.4, 1143.6, 1895.8, 1149, 1892.8, 1153.8, 1889.6), stack(PALE, 1156.3, 1892.8), stack(undefined, 1149.4, 1897)]],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'joRoundTiled' || b.look === 'joSaddle') { const own = houseAt(TOPS, b.r[0]); if (own) b.tops = own[2]; }
  return found;
}
