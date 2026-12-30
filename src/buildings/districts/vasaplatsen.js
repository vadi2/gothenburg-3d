// The west side of Vasaplatsen south of no. 3, as on a street photograph of 1977, and the blocks behind it as far as Viktoriagatan. Roofs are those of the
// city's aerial photo of 2025, which leans enough to show the walls that look north and into the yards; what is a guess stands in docs/reference/vasaplatsen.md.
import { settlePostwar } from '../postwar.js';
import { balconies, brick, dormers, foot, mansard, plaster } from './viktoriagatan.js';

const N = [-0.28, 0.96], E = [0.96, 0.28], W = [-0.96, -0.28];
const RED = '#8c4f47', TILE = '#9a6048', CLAY = '#7f6257', VIOLET = '#7f7076', PALE = '#a3abb0', GREEN = '#93ab9c', SALMON = '#a5705c';
const YELLOW = '#a99b80', LIGHT = '#b9b2a2', PLUM = '#5a4540', CREAM = '#cfc6b1', WHITE = '#d6d2c8', YARD = '#d3ccbc';
/** Brick in dark courses over a dark brown ground floor, with a flat bay [x, y, width, tip of its gable] that hangs from the first floor, and a stack of balconies beside it. */
const banded = (wall, sheet, [x, y, w, tip, top], win, more) => brick(wall, 5, sheet, { ...foot(PLUM, 1), yard: YARD, bays: [[x, y, w, tip, 1, 0.35, 1.1, null, top]], art: balconies(E, 13, win, 2, [1, 2, 3, 4]), ...more });
const light = (wall, floors, sheet, more) => plaster(wall, floors, sheet, { yard: YARD, ...more });

export const LOOKS = {
  vplNorth: banded(YELLOW, CLAY, [131, -857.1, 4.8, 0.3], 1, { seed: 201, ...mansard(CLAY, CLAY, 2.6) }),
  vplMiddle: banded(YELLOW, CLAY, [135.8, -873.1, 4.6, 0.3], 4, { seed: 206, ...mansard(CLAY, CLAY, 2.6) }),
  vplRed: brick(YELLOW, 5, RED, { seed: 216, ...foot(PLUM, 1), yard: YARD, ...mansard(RED, RED, 2.6), art: balconies(E, 13, 3, 2, [1, 2, 3, 4]) }),
  vplGable: banded(LIGHT, RED, [144.1, -901.3, 4.6, 3.4, GREEN], 5, { seed: 163, ...mansard(RED, RED, 2.6) }), // the slope behind the gable is green too: inner-roofs.js
  // The palace at Vasagatan: stone hoods over every window, a heavy cornice, a hood of sheet on the corner.
  vplPalace: plaster('#c6b29c', 5, PALE, { ...foot('#a8a296'), yard: WHITE, ...mansard(PALE, PALE, 2.6), cap: PALE, towers: [[151.8, -933.6, 2.3, 'swept', 0.8]], art: [dormers(E, PALE, 5)] }),
  // Towards Storgatan and Erik Dahlbergsgatan.
  vplBeige: light('#bdb6a6', 5, PALE, mansard(PALE, PALE, 2.4)),
  vplGrey: light('#b7b2a6', 5, RED),
  vplPaleRoof: light(CREAM, 4, PALE, { art: [dormers(W, PALE, 3.2)] }),
  vplRedRoof: light(CREAM, 4, RED),
  vplSalmon: light(WHITE, 4, SALMON),
  vplSalmonCorner: brick('#9a5a48', 4, SALMON, { seed: 101, ...foot(LIGHT, 0, 7.6), yard: YARD, cap: '#bdb7a8' }), // pale stone below, red brick between pale courses above: photograph of 2012 in docs/reference/schillerska.md, source (s)
  vplViolet: light(CREAM, 4, VIOLET),
  // The block between Erik Dahlbergsgatan and Viktoriagatan.
  vplCorner: light('#c2baa8', 4, TILE),
  vplHalf: light('#bcb5a6', 5, VIOLET),
  vplHalfYard: light(YARD, 4, VIOLET),
  vplCopper: brick('#96604a', 5, '#a9b0b0', { ...foot('#96604a', 1), yard: YARD, ...mansard('#7fa596', '#b4b9ba', 2.8) }),
  vplTile: light(CREAM, 4, TILE),
  vplTileHigh: light(CREAM, 5, TILE),
  vplMint: light(WHITE, 3, '#a5bcae', { art: [dormers(W, '#a5bcae', 3)] }),
  vplMintHigh: light(WHITE, 5, '#a5bcae'),
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure. Four whose height came from a count of floors are built 0.9 m lower than they
// stand here (eavesFor in extrude.js): (121,-933), (60,-897), (31,-880) and (64,-910).
const HOUSES = [
  [114.5, -855, 'vplNorth', 18.3, 2], [130, -873, 'vplMiddle', 18.6, 2], [133, -888, 'vplRed', 18.8, 2], [137, -901, 'vplGable', 18.5, 2], [145, -925, 'vplPalace', 19.8, 2],
  [74, -840, 'vplBeige', 17, 2], [93, -835, 'vplGrey', 18.7, 2], [80, -870, 'vplPaleRoof', 16.4, 2], [84, -886, 'vplPaleRoof', 16.4, 2], [87, -899, 'vplRedRoof', 16.4, 2], [92, -913, 'vplRedRoof', 15.3, 2],
  [96, -927, 'vplSalmon', 16.7, 2], [106, -942, 'vplSalmonCorner', 18.2, 2], [121, -933, 'vplViolet', 17.4, 2],
  [2, -858, 'vplCorner', 17.1, 2], [19, -856, 'vplHalf', 18.4, 2], [26, -874, 'vplHalfYard', 15.5, 2], [47, -850, 'vplCopper', 18.2, 2], [56, -877, 'vplTileHigh', 18.4, 2], [31, -880, 'vplTile', 17.5, 2],
  [60, -897, 'vplTile', 17.9, 2], [64, -910, 'vplTileHigh', 18.7, 2], [6, -890, 'vplMint', 13.7, 2], [9, -915, 'vplMintHigh', 18.4, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
