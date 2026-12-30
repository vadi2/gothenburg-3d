// Vasagatan between Viktoriagatan and Aschebergsgatan, and the blocks round the old school: fronts towards the square and at the corners from the photographs in the city's own study
// of the block (2012), roofs and yard walls from its aerial photo of 2025, eaves from its base map. What is a guess stands in docs/reference/schillerska.md.
import { settlePostwar } from '../postwar.js';
import { brick, dormers, foot, mansard, plaster } from './viktoriagatan.js';

const N = [-0.28, 0.96], E = [0.96, 0.28], S = [0.28, -0.96], W = [-0.96, -0.28];
const RED = '#8c4f47', TILE = '#9a5a44', BROWN = '#7f5f57', VIOLET = '#6f666b', SLATE = '#5b5a60', PALE = '#a3abb0', GREEN = '#a3b8ac', PINK = '#a86e62';
const WHITE = '#d6d2c8', CREAM = '#cfc6b1', YELLOW = '#cdb67c', OCHRE = '#b59a6a', STONEY = '#aaa08a', YARD = '#d9d4c6';
const light = (wall, floors, sheet, more) => plaster(wall, floors, sheet, { yard: YARD, ...more });

export const LOOKS = {
  // The east side of the square, from Vasagatan south: a white palace under a pale mansard full of round dormers, then plain houses in white, cream and yellow.
  schWhitePalace: light(WHITE, 5, PALE, { ...foot('#b5b0a4'), ...mansard(PALE, PALE, 3), art: [dormers(W, PALE, 3.3), dormers(N, PALE, 3.3)] }),
  schCreamRed: light('#cfc0a6', 5, RED),
  schWhiteRed: light(WHITE, 5, RED),
  schWhiteBrown: light(WHITE, 5, BROWN),
  schYellowDark: light(YELLOW, 5, SLATE),
  schYellowViolet: light('#c9b68c', 5, VIOLET),
  schYellowPink: light(YELLOW, 5, BROWN, { yard: '#cfc09a' }),
  // The same block towards Aschebergsgatan and Vasaplatsen.
  schCorner: light(CREAM, 5, GREEN, { ...foot('#b5b0a4'), ...mansard(GREEN, GREEN, 2.6), yard: '#d3c493', towers: [[160.5, -972.4, 2.5, 'dome', 0.6, 1, GREEN]] }),
  schPeach: light('#c9b79c', 5, '#b98a72'),
  schRedLofts: light(WHITE, 5, RED, { art: [dormers(E, RED, 3.4)] }),
  schBrownEast: light(CREAM, 5, '#736a6d', { yard: '#d8c98e' }),
  schDarkEast: light('#d0c49c', 5, SLATE),
  schPaleEast: light(CREAM, 5, PALE),
  // The west side: stone below, red brick in upright fields above at the corner of Vasagatan; then white, then yellow. Behind them the houses towards Viktoriagatan.
  schStripes: brick('#a0543c', 5, RED, { seed: 101, ...foot(STONEY, 0, 7.6), yard: YARD, cap: '#a99f8a' }),
  schWhiteTile: light(WHITE, 5, TILE),
  schYellowTile: light('#cdb98a', 5, TILE),
  schOchreGrey: light(OCHRE, 5, PALE),
  schRedNorth: light(CREAM, 5, RED, { yard: '#d8c98e', art: [dormers(N, RED, 3.4)] }),
  schPaleWest: light(CREAM, 5, PALE, { ...mansard(PALE, PALE, 2.6), art: [dormers(W, PALE, 3.4), dormers(N, PALE, 3.4)] }),
  schPaleFlat: light(CREAM, 5, PALE),
  schRedWest: light(CREAM, 5, RED),
  schGreyWest: light(CREAM, 5, '#8f9397'),
  schBrownWest: light(CREAM, 5, BROWN),
  schRedCorner: light(WHITE, 5, RED),
  // North of Vasagatan, west of the church: a rich front of yellow stone over a grey cellar, then pink and white towards the park.
  schYellowStone: brick('#b3a077', 4, PALE, { seed: 101, ...foot('#9b9990'), yard: YARD, ...mansard(PALE, PALE, 2.6), art: [dormers(E, PALE, 3.6), dormers(S, PALE, 3.6)] }),
  schPinkRed: light('#cdb3a2', 4, RED),
  schWhiteMiddle: light(WHITE, 4, RED, { art: [dormers(E, RED, 3.2)] }),
  schGreyMiddle: light(CREAM, 4, '#8f9397'),
  schRedMiddle: light(CREAM, 4, RED),
  schPinkRoof: light(CREAM, 4, PINK, { art: [dormers(W, PINK, 3.4)] }),
  // South of Engelbrektsgatan.
  schRedSouth: light(CREAM, 5, RED),
  schBlueSouth: light(WHITE, 5, PALE),
  schGreenSouth: light(WHITE, 5, GREEN),
  schOrangeLong: light(CREAM, 5, TILE),
  schRoofMix: light(WHITE, 5, RED, { roof: 'flat', joined: undefined }), // what lies on it: inner-roofs.js
  schBlueEdge: light(CREAM, 4, PALE),
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
const HOUSES = [
  // East of the square, from Vasagatan south; then the same block towards Aschebergsgatan.
  [122, -996, 'schWhitePalace', 19.4, 2], [127, -1018, 'schCreamRed', 18.5, 2], [125, -1032, 'schWhiteRed', 17.7, 2], [132, -1053, 'schWhiteBrown', 17.1, 2], [138, -1073, 'schYellowDark', 17.2, 2], [151, -1087, 'schYellowViolet', 16.6, 2], [157, -1108, 'schYellowPink', 16.6, 2],
  [155, -985, 'schCorner', 20.9, 2], [158, -1005, 'schPeach', 19.1, 2], [170, -1019, 'schRedLofts', 18.7, 2], [166, -1034, 'schBrownEast', 18.4, 2], [179, -1047, 'schBrownEast', 18.4, 2], [175, -1063, 'schDarkEast', 18.2, 2], [187, -1076, 'schDarkEast', 18, 2], [187, -1098, 'schPaleEast', 18, 2],
  // West of it, from Vasagatan south; two wings in the yard; then Viktoriagatan.
  [7, -1031, 'schStripes', 19.7, 2], [13, -1060, 'schWhiteTile', 20.6, 2], [27, -1079, 'schYellowTile', 20.9, 2], [19, -1100, 'schOchreGrey', 21.2, 2], [-5, -1064, 'schWhiteTile', 16.1, 2], [-13, -1067, 'schPaleFlat', 16, 2], [-20, -1033, 'schRedNorth', 16.9, 2],
  [-41, -1046, 'schPaleWest', 18.1, 2], [-34, -1071, 'schPaleFlat', 17.7, 2], [-34, -1095, 'schRedWest', 16.6, 2], [-28, -1110, 'schRedWest', 16.5, 2], [-15, -1127, 'schGreyWest', 17.3, 2], [-15, -1144, 'schBrownWest', 19, 2], [-7, -1161, 'schRedCorner', 21.3, 2],
  // North of Vasagatan.
  [-12, -970, 'schYellowStone', 15.3, 2], [-26, -930, 'schWhiteMiddle', 14.8, 2], [-12, -949, 'schPinkRed', 16.3, 2], [-23, -975, 'schRedMiddle', 15.6, 2], [-46, -979, 'schGreyMiddle', 15.8, 2], [-60, -986, 'schPinkRoof', 15.8, 2],
  // South of Engelbrektsgatan.
  [99, -1173, 'schBlueSouth', 16, 2], [109, -1175, 'schGreenSouth', 15.7, 2], [129, -1161, 'schRedSouth', 17.6, 2], [132, -1189, 'schBlueEdge', 15.1, 2], [172, -1160, 'schOrangeLong', 16.3, 2], [198, -1141, 'schRoofMix', 21.4, 2], [213, -1159, 'schRedSouth', 19.6, 2], [212, -1179, 'schRedSouth', 18.8, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
