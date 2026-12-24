// Övre Johanneberg, 1937 to 1939: rows of six to eight floors in smooth pale render, wide windows, balconies on the ends too, and flat roofs of
// red-brown sheet in two steps. Floors are counted on photos of each street; where no photo shows a house, its colour follows its neighbours.
// See docs/reference/johanneberg.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const SHEET = '#7d4a40';
/** One house of a row: its render and its balconies. */
const row = (wall, balcony, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', felt: SHEET, attic: 1, balcony: { cols: [balcony], every: 3, min: 9 }, ...more });

export const LOOKS = {
  joCream: row('#d9d0b8', '#ddd3b4'),
  joWhite: row('#dcd8cc', '#d8d3c5'),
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
  joShops: row('#d6d0c1', '#6b5144', { foot: [4, '#8d8a84'] }),
  // Eklandagatan 59, 2010s: three point houses in off-white over two floors of dark slate, with white balconies.
  joPoint: { style: LAMELLA, walls: ['#dfe0da'], roof: 'flat', cap: '#d5d8d4', felt: '#8b8e8e', fresh: 1, foot: [7, '#5a5d5f'], balcony: { cols: ['#e3e8e5'], every: 2, min: 9 } },
  // Olof Rudbecksgatan, 1942 to 1944: the same render under saddle roofs.
  joSaddle: { style: LAMELLA, walls: ['#d9d0b8', '#dcd8cc'], roof: 'gabled', balcony: { cols: ['#d8d3c5'], every: 3, min: 9 } },
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres, and 1 where the photos go over the map's.
const HOUSES = [
  // Gibraltargatan 36 to 42.
  [836, 1966, 'joOchre', 195], [846, 1986, 'joPink', 194], [856, 2007, 'joSage', 191], [866, 2027, 'joCream', 183],
  // Gibraltargatan 44 to 52: one roof line, a floor fewer where the street has climbed.
  [886, 2070, 'joStraw', 194, 1], [895, 2089, 'joWhite', 190, 1], [904, 2108, 'joGrey', 183, 1], [914, 2126, 'joWhite', 177, 1], [923, 2145, 'joCream', 178, 1],
  // Gibraltargatan 54 to 62.
  [942, 2186, 'joSand', 186, 1], [951, 2205, 'joStrawDark', 185, 1], [960, 2223, 'joCream', 191, 1], [969, 2242, 'joWhite', 195, 1], [978, 2261, 'joCream', 199, 1],
  // Gibraltargatan 64 to 68.
  [997, 2302, 'joCream', 179], [1005, 2318, 'joWhite', 191], [1012, 2335, 'joShops', 206],
  // Rosensköldsgatan and Palmstedtsgatan.
  [919, 1905, 'joCream', 222], [919, 1949, 'joCream', 222], [919, 1971, 'joCream', 222], [919, 1993, 'joPink', 222], [919, 2014, 'joPink', 222], [919, 2036, 'joCream', 222, 1], [862, 1912, 'joCream', 222],
  // Spaldingsgatan.
  [975, 1989, 'joRed', 222, 1], [975, 2009, 'joWhite', 222, 1], [976, 2029, 'joCream', 222, 1], [976, 2049, 'joRed', 222, 1], [976, 2096, 'joWhite', 253, 1], [976, 2130, 'joCream', 253], [976, 2152, 'joWhite', 253],
  // Örnehufvudsgatan.
  [1032, 2084, 'joRose', 222], [1033, 2107, 'joCream', 222], [1032, 2129, 'joPink', 222], [1032, 2151, 'joCream', 222], [1032, 2187, 'joOrange', 222], [1032, 2207, 'joOrange', 222], [1032, 2228, 'joCream', 222], [1032, 2248, 'joWhite', 222], [1032, 2268, 'joCream', 222],
  // von Gerdesgatan.
  [1089, 2187, 'joChalk', 222], [1089, 2207, 'joChalkDark', 222], [1089, 2228, 'joStrawDark', 222], [1089, 2247, 'joChalkDark', 222], [1088, 2283, 'joCream', 222], [1088, 2306, 'joWhite', 222],
  // Viktor Rydbergsgatan and Richertsgatan.
  [995, 1899, 'joCream', 222, 1], [1006, 1917, 'joCream', 222, 1], [1016, 1934, 'joWhite', 222, 1], [1034, 1966, 'joChalk', 222], [1044, 1983, 'joChalk', 222], [1053, 1999, 'joCream', 222], [1063, 2015, 'joCream', 222], [1072, 2032, 'joWhite', 222],
  // Fribergsgatan.
  [1080, 1935, 'joCream', 221], [1091, 1952, 'joCream', 221], [1101, 1970, 'joCream', 222], [1111, 1987, 'joWhite', 226], [1121, 2004, 'joWhite', 233],
  // Meijerbergsgatan.
  [1153, 1945, 'joSand', 222], [1164, 1964, 'joWhite', 222], [1175, 1982, 'joWhite', 222], [1186, 2001, 'joCream', 222],
  // Stuartsgatan.
  [1085, 2093, 'joCream', 222], [1103, 2083, 'joWhite', 222], [1121, 2072, 'joWhite', 225], [1138, 2062, 'joCream', 232],
  // Lemansgatan 2 to 10.
  [1112, 2141, 'joSand', 222], [1130, 2131, 'joWhite', 222], [1147, 2120, 'joWhite', 222], [1165, 2110, 'joWhite', 222], [1183, 2100, 'joWhite', 222],
  [1135, 1906, 'joSaddle'], [1154, 1894, 'joSaddle'],
  [1172, 2155, 'joPoint'], [1146, 2183, 'joPoint'], [1148, 2219, 'joPoint'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
