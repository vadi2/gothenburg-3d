// The block between Aschebergsgatan and Molinsgatan, about 1910: smooth plaster in white, beige and orange-beige, three to six floors, under sheet roofs in a new colour at every door. The colours of the roofs
// and of the walls towards Aschebergsgatan and the yards are from the city's aerial photo of 2025, the fronts on Molinsgatan guessed: docs/reference/aschebergsgatan.md.
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const SW = [-0.91, -0.41], NE = [0.91, 0.41], WHITE = '#d8d5ca', FRAME = '#e2dfd6', COPPER = '#93a896', RED = '#86504a', CREAM = '#d6cdb6';
const house = (wall, floors, sheet, more) => ({ style: STONE, walls: [wall], brick: 0, plain: 1, seed: 85, sober: 2, hall: floors, roof: 'hipped', joined: [8, 0.55, 3], sheet, dormers: 0, streetFoot: 2, foot: [4, '#a59c8b', 0, 0, 1], ...more });
const yard = (col, to) => ({ yard: col, clad: { col, faces: [{ to }] } });
const yardSheet = (col, x, z) => ({ sheetBy: { col, at: [[x, z]] } }); // the slope towards the yard in another colour
const west = (wall, floors, sheet, more) => house(wall, floors, sheet, { ...yard('#cfc8b8', NE), ...more });
const east = (wall, floors, sheet, more) => house(wall, floors, sheet, { ...yard(CREAM, SW), grounded: 1, ...more });
const bay = (to, win, hex, sheet, more) => ({ kind: 'roundbay', to, min: 9, laid: 2, hex, frame: FRAME, stone: hex, sheet, win, w: 3.6, out: 0.9, from: 2, upto: 5, ...more });
const dormers = (to, hex, every, more) => ({ kind: 'lucarnes', to, min: 9, hex, every, w: 1.3, h: 1.6, back: 0.6, y: 0.4, ...more });
const white = { foot: [4, '#c6c2b6', 0, 0, 1], cheeks: COPPER };

export const LOOKS = {
  // The white house with the round corner, in four outlines.
  aschDome: house(WHITE, 6, COPPER, { ...white, towers: [[266.8, -1191.7, 5.9, 'dome', 0.3, 1, COPPER]] }),
  aschCopper: house(WHITE, 6, COPPER, { ...white, art: [bay(SW, 2, WHITE, COPPER)] }),
  aschCopperNorth: house(WHITE, 5, COPPER, { ...white, joined: [6, 0.55, 1] }),
  aschCopperEnd: house(WHITE, 6, COPPER, white),
  // Along Aschebergsgatan from there.
  aschBlue: west('#c4a47e', 6, '#8494a5', { art: [dormers(SW, '#8494a5', 2.5)] }),
  aschRed: west('#c2a180', 6, RED, { art: [bay(SW, 5, '#8c7663', RED)] }),
  aschRedPairs: west('#c09078', 6, RED, { art: [bay(SW, 3, '#c09078', '#7f9c8c', { min: 10 }), dormers(SW, RED, 5)] }),
  aschPatchy: west('#cdb8a6', 6, '#a9aaa2', { art: [bay(SW, 2, '#cdb8a6', '#a9aaa2'), bay(SW, 4, '#cdb8a6', '#a9aaa2')] }),
  aschPink: west('#cbbfa8', 6, '#b08a72', { art: [dormers(SW, RED, 3)] }),
  aschPlainRed: west('#c2b9a6', 5, RED),
  aschMint: west('#cfc6b2', 5, '#6b4a3c', { joined: [8, 0.4, 3], ...yardSheet('#a3b8aa', 350, 1328), art: [bay(NE, 0, '#cfc8b8', '#b5cbbb', { min: 4, m: 2.4, w: 3 })] }),
  aschRedDormers: west('#cbbda4', 5, RED, { art: [dormers(SW, RED, 4.2)] }),
  // The white house at the southern corner, in three outlines.
  aschOrange: house(WHITE, 6, '#a8603f', { ...white, joined: undefined, skirt: [2.6, 2.6, '#b5cbbb', 1] }),
  // Molinsgatan from the north.
  molinCorner: east('#cfc3ad', 6, RED),
  molinSlate: east('#c9bda9', 5, '#4d4f52', { ...yardSheet('#8a5753', 314, 1236) }),
  molinOrange: east('#d0c4a6', 5, '#8a5242'),
  molinRed: east('#c8baa0', 5, RED),
  molinGrey: east('#cdc6b6', 5, '#8b968a'),
  molinBlack: east('#d2cbbb', 5, '#4a4d50', { art: [bay([0.9, 0.44], 3, '#dedbd2', '#d3d1ca')] }),
  molinGreenDormers: east('#cabf9f', 4, '#7a5842', { ...yardSheet(RED, 341, 1315), art: [dormers([0.9, 0.44], '#8fb09d', 5)] }),
  molinTile: east('#cfc2a4', 4, '#7a5842', yardSheet(RED, 349, 1332)),
  molinBrown: east('#c7bca8', 4, '#7a6660', { grounded: 0 }),
  molinLow: { ...east('#cfc6b4', 3, '#a56a60'), lights: 1, clad: { col: CREAM, faces: [{ to: SW }, { to: [-0.82, 0.57] }] } },
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
const HOUSES = [
  [270, -1193, 'aschDome', 25.1, 2], [276, -1205, 'aschCopper', 24.8, 2], [295, -1205, 'aschCopperNorth', 20.5, 2], [280, -1219, 'aschCopperEnd', 24.7, 2],
  [286, -1230, 'aschBlue', 24.1, 2], [295, -1249, 'aschRed', 22.7, 2], [304, -1270, 'aschRedPairs', 22.1, 2], [312, -1287, 'aschPatchy', 22.1, 2], [318, -1301, 'aschPink', 21.8, 2],
  [326, -1317, 'aschPlainRed', 20.5, 2], [334, -1335, 'aschMint', 19.9, 2], [343, -1354, 'aschRedDormers', 19.7, 2],
  [349, -1375, 'aschOrange', 20.8, 2], [354, -1401, 'aschOrange', 21.2, 2], [363, -1391, 'aschOrange', 21, 2],
  [317, -1219, 'molinCorner', 21.1, 2], [329, -1242, 'molinSlate', 20.2, 2], [338, -1260, 'molinOrange', 19.3, 2], [345, -1277, 'molinRed', 18.4, 2], [353, -1292, 'molinGrey', 17.6, 2],
  [360, -1308, 'molinBlack', 16.8, 2], [369, -1326, 'molinGreenDormers', 15.5, 2], [378, -1345, 'molinTile', 14.3, 2], [387, -1360, 'molinBrown', 13.9, 2], [377, -1375, 'molinLow', 12.8, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
