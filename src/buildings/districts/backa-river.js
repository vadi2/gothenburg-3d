// The halls between the motorway and the river behind backa-works.js, the first quay north of Marieholm's halls, and west of the motorway the villas and four rows of terraces, z -3530 to -3130, x 1000 to 2000 (T57).
// Outlines and heights: pipeline/beyond_edge.py and pipeline/blocks/backa_river.py. Roofs, solar cells and dormers are read off the city's aerial photo of 2025. No photo from the
// street was found: the walls are the colour of their upper edge in that photo where it shows, else a guess. docs/reference/backa-works.md.
import { LAMELLA, PLAIN } from '../styles.js';
import { brick, hall, office, ridged } from './backa-works.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const WHITE = '#dfe0dc', PALE = '#c3c8c8', GREY = '#a4acb0', BLUE = '#8a969d', DARK = '#66727a', BRICK = '#a5694f', CLOTH = '#e8ebe9', GREEN = '#b7cfc3', CREAM = '#cfcdbd';
const ROW = [0.24, 0.97], STREET = [0.987, -0.16]; // ridges, x east and y north: the halls of white cloth, and the steel merchant's hall

/** A tent of white cloth over round hoops, blue along the foot; a gate in the northern end, where the lorries stand in the aerial photo. */
const barrel = (x, z) => hall(x, z, '#7fb0cc', { plain: 1, noPlant: 1, roof: 'round', pitch: 0.3, ridge: ROW, sheet: CLOTH, shut: ROW }, CLOTH);
/** A wing of the workshops: orange brick under pale green sheet, its ridge along `ridge`. */
const workshop = (x, z, ridge) => ridged(x, z, BRICK, GREEN, { brick: 1, pitch: 0.16, ridge });
/** A row of garages, a door for every car towards `to`. */
const garages = (x, z, wall, felt, to) => [x, z, { style: PLAIN, plain: 1, walls: [wall], roof: 'flat', felt, cap: felt, gates: to }];

const { LOOKS, named: HOUSES } = nameLooks('backaRiver', [
  // The steel merchant's: two halls end to end under one low ridge, a strip and two lean-tos of older sheet, a pair of sheds
  ridged(1396, -3481, BLUE, '#55646f', { ridge: STREET }), ridged(1500, -3471, BLUE, '#55646f', { ridge: STREET, span: 30 }), hall(1436, -3499, BLUE, { noPlant: 1 }, '#6d7983'),
  ridged(1498, -3507, DARK, '#5c6872', { pitch: 0.2 }), ridged(1513, -3505, DARK, '#5c6872', { pitch: 0.2 }), hall(1506, -3506, DARK, { noPlant: 1 }, '#7c8a90'),
  hall(1373, -3459, PALE, { noPlant: 1 }, '#959b9a'), hall(1414, -3453, GREY, { noPlant: 1 }, '#8a9092'),
  hall(1316, -3359, GREY), hall(1345, -3358, BLUE),
  hall(1385, -3341, '#7f9fb8', { cap: '#8fb0c8' }), hall(1382, -3341, WHITE, { noPlant: 1 }, '#bccac3'), // goods gates under the low roof round it
  hall(1442, -3262, WHITE, { cap: WHITE, works: [{ at: [1431, -3249, 1444, -3246.5, 1442, -3235.5, 1428.5, -3238], skin: 'dark', walls: 3 }] }), hall(1436, -3155, WHITE, { cap: WHITE }), hall(1491, -3331, WHITE, { noPlant: 1 }),
  brick(1297, -3274, '#83706a', { pitch: 0.36, ridge: [0.18, 0.98] }), brick(1287, -3291, '#8a7f7b', { pitch: 0.25 }), hall(1293, -3289, BRICK, { brick: 1, noPlant: 1 }),
  hall(1344, -3213, GREY, { cap: WHITE }),
  // The high store with solar cells on its western end and along its southern edge
  hall(1655, -3527, GREY, { cap: PALE, noPlant: 1, solar: { at: [[1594, -3538.5, 1624, -3534, 26], [1625, -3518.4, 1714, -3505.4, 7]] } }, '#6f7b84'),
  hall(1623, -3435, GREY), hall(1613, -3470, GREY, { noPlant: 1 }), hall(1597, -3452, GREY, { noPlant: 1 }), office(1582, -3428, PALE, CREAM, 2), hall(1575, -3384, GREY, { noPlant: 1 }),
  // The great hall by the river and the garages round its yard
  hall(1634, -3305, GREY), hall(1575, -3311, GREY), hall(1642, -3298, GREY), hall(1719, -3320, PALE, { noPlant: 1 }, '#c4c4bb'), hall(1736, -3292, DARK, { noPlant: 1 }, '#4b5661'),
  hall(1732, -3269, DARK, { noPlant: 1 }), ridged(1762, -3276, BRICK, '#687682', { pitch: 0.35, shut: 1 }),
  barrel(1673, -3243), barrel(1692, -3238), barrel(1706, -3232),
  workshop(1568, -3223, [0.27, 0.96]), workshop(1593, -3235, [0.96, -0.27]), workshop(1615, -3222, [0.96, -0.27]), hall(1566, -3199, DARK, { noPlant: 1 }), hall(1666, -3199, GREY),
  // On the other bank: a hall of white cloth with red ends, huts by the quay
  ridged(1930, -3161, '#a4483f', CLOTH, { pitch: 0.16, eaves: 0.05, ridge: ROW }), hall(1946, -3259, GREY, { noPlant: 1 }), hall(1929, -3192, GREY, { noPlant: 1 }), hall(1954, -3193, '#3f93bf', { noPlant: 1 }), hall(1963, -3186, WHITE, { noPlant: 1 }), hall(1902, -3136, PALE, { noPlant: 1 }),
  // The garages on both sides of the terraces
  garages(1025, -3337, '#8b929a', '#8b98a2', [-0.97, 0.24]), garages(1082, -3323, '#8b929a', '#7b8892', [0.97, -0.24]),
]);

// The homes of the terraces, each row north to south: first two homes in the west, then four rows. With the wide flat dormers on their roofs: l to the west, r to the east.
const TERRACES = [
  [1002, -3369], [1000, -3362], [1049, -3356, 'r@0:3.6'], [1047, -3349], [1045, -3341], [1042, -3334, 'r@0:3.6'], [1040, -3326, 'r@0:3.6'], [1038, -3319, 'r@0:3.6'], [1036, -3311, 'r@0:3.6'],
  [1071, -3350, 'l@0:4.8'], [1069, -3343, 'l@0:4.8'], [1067, -3335, 'l@0:4.8'], [1065, -3328, 'l@0:4.8'], [1063, -3320, 'l@0:4.8'], [1061, -3313, 'l@0:4.8'], [1059, -3305, 'l@0:4.8'],
  [1029, -3285, 'r@0:3.6'], [1027, -3278, 'r@0:3.6'], [1025, -3270, 'r@0:3.6'], [1023, -3263],
  [1056, -3294, 'l@0:4.8 r@0:3.6'], [1054, -3286, 'l@0:4.8 r@0:3.6'], [1052, -3279, 'l@0:4.8'], [1050, -3271, 'l@0:4.8'], [1048, -3264, 'l@0:4.8'], [1046, -3257, 'l@0:4.8'],
];
// White brick is a guess, from the walls between their gardens.
LOOKS.backaRiverTerrace = { style: LAMELLA, walls: ['#d8d5ca'], brick: 1, plain: 1, roof: 'gabled', pitch: 0.62, eaves: 0.35, stack: 0 };
/** Villas whose roof is read off the photo, in the words of gables.js. */
const VILLAS = [
  [1125, -3529, 'W'], [1095, -3526, 'W'], [1068, -3524, 'W'], [1104, -3482, 'W'], [1125, -3477, 'W'], [1099, -3453, 'W'], [1120, -3450, 'W'], [1073, -3454, 'U@0:4'], [1042, -3430, 'Hip'], [1069, -3419, 'W'], [1089, -3417, 'W'],
  [1021, -3413, 'I'], [1042, -3408, 'P'], [1027, -3224, 'W'], [1014, -3185, 'W'], [1068, -3177, 'Hip ~0.3'], [1029, -3140, 'u@0:3.4'],
];
const ROOFS = new Map([
  ...TERRACES.map(([x, z, dormers]) => [`${x},${z}`, { gables: dormers ? `V ${dormers}` : 'V', look: 'backaRiverTerrace' }]),
  ...VILLAS.map(([x, z, gables]) => [`${x},${z}`, { gables }]),
]);
export { HOUSES, LOOKS, ROOFS };

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    const roof = ROOFS.get(boxMiddle(b.r[0]).map(Math.round).join());
    if (!roof) continue;
    b.gables = roof.gables;
    b.rs = /Hip|P/.test(roof.gables) ? 'hipped' : 'gabled';
    if (roof.look) b.look = roof.look;
    found++;
  }
  return found;
}
