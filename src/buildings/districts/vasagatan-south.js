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
  schCorner: light(CREAM, 5, GREEN, { ...foot('#b5b0a4'), ...mansard(GREEN, GREEN, 2.6), yard: '#d3c493', towers: [[160.6, -963.4, 2.2, 'swept', 0.8, 0, GREEN]] }),
  schPeach: light(CREAM, 5, '#b98a72'),
  schRedLofts: light(CREAM, 5, RED, { art: [dormers(E, RED, 3.4)] }),
  schBrownEast: light(CREAM, 5, BROWN, { yard: '#d8c98e' }),
  schDarkEast: light(CREAM, 5, SLATE),
  schPaleEast: light(CREAM, 5, PALE, { towers: [[201, -1100, 2, 'cone', 0.8, 0, PALE]] }),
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
  schPinkRed: light('#cdb3a2', 4, RED, { art: [dormers(E, RED, 3.2)] }),
  schGreyMiddle: light(CREAM, 4, '#8f9397'),
  schRedMiddle: light(CREAM, 4, RED),
  schPinkRoof: light(CREAM, 4, PINK, { art: [dormers(W, PINK, 3.4)] }),
  // South of Engelbrektsgatan.
  schRedSouth: light(CREAM, 5, RED),
  schBlueSouth: light(WHITE, 5, PALE),
  schGreenSouth: light(WHITE, 5, GREEN),
  schOrangeLong: light(CREAM, 5, TILE),
  schRoofMix: light(WHITE, 5, RED),
  schBlueEdge: light(CREAM, 4, PALE),
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
const HOUSES = [
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
