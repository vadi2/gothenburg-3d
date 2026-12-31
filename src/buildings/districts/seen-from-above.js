// Houses inside the moat whose roofs the map had wrong, read off the city's aerial photo of 2025, with eaves off its base map: the block between Kungstorget and
// Södra Larmgatan, the long house on Kungsgatan above Rosenlund with two small yards beside it, and two small things south of Vasaparken. The first has its walls off a photo in a study of the
// city; for the others no photo of the walls was found, so those stay as they were (`leanRed` takes the plaster of its house). What is a guess: docs/reference/gronsakstorget.md
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt } from './settle.js';
import { dormers, foot } from './viktoriagatan.js';

// The black house's walls: to Kungsportsplatsen, to its northern end, to the moat.
const SIDES = [[0.79, 0.61], [-0.61, 0.8], [0.61, -0.79]];
// The white house by the moat over its shops: tall windows under small hoods, small square ones above. How many is a guess.
const tallAndSmall = (to, min, at) => ({ kind: 'rows', to, min, wall: '#e6e2d8', foot: 4.1, frame: '#5a4a40', rows: [{ y: 6.1, w: 1.1, h: 2.1, at, head: 1, trim: ['#f0ede6', 0.14] }, { y: 9, w: 1, h: 1, cross: 1, at, trim: ['#f0ede6', 0.12] }], ledges: [[4.05, 0.2, 0.12, '#d8d3c7'], [10.35, 0.3, 0.3, '#f0ede6']] });
const MINT = '#a3c2b5', stone = (wall, hall, more) => ({ style: STONE, walls: [wall], plain: 1, seed: 110, hall, ...more });

export const LOOKS = {
  // Kungstorget's east side: a long yellow-grey house under a hipped copper roof, a white corner of three floors with a steep green one, and behind it a small house with an orange gable.
  squareLong: stone('#d0ab85', 3, { brick: 1, seed: 24, roof: 'hipped', sheet: MINT, dormers: 0, ...foot('#d9c4a4', 0, 4), art: [{ kind: 'course', min: 9, hex: '#e4d6bd', at: [[10.5, 0.55]], out: 0.12 }] }),
  squareWhite: stone('#dedbd3', 3, { roof: 'mansard', sheet: MINT, dormers: 1 }),
  squareTiles: stone('#e6e2d8', 3, { roof: 'flat', noPlant: 1, art: [[[0.97, -0.25], 18, 20.2, 8], [[0.76, 0.64], 6, 6.7, 3]].map(([to, min, long, n]) => tallAndSmall(to, min, Array.from({ length: n }, (_, i) => ((i + 0.5) * long) / n))) }),
  squareYard: stone('#d9bd80', 2, { roof: 'flat', felt: '#a9544f' }),
  squareBlack: stone('#e6cd94', 2, { ...foot('#dfc68e', 0, 3.8), roof: 'flat', skirt: [1.3, 2.7, '#a9b8a4', 0], sheet: '#33373c', tiled: 1, eaves: 0.4, dormers: 0, stack: 0, noPlant: 1, art: [[SIDES[0], 35.4, 11], [SIDES[1], 17.8, 6], [SIDES[2], 17.7, 6], [[-0.79, -0.61], 35.5, 11]].flatMap(([to, L, n]) => [
    { kind: 'rows', to, min: L - 1, wall: '#e6cd94', foot: 3.8, frame: '#5d6b4a', rows: [{ y: 5.85, w: 1.05, h: 1.7, at: Array.from({ length: n }, (_, i) => ((i + 0.5) * L) / n) }], ledges: [[3.8, 0.22, 0.16], [7.3, 0.45, 0.4]] }, dormers(to, '#3a4046', 3.9, { back: 0.35, deep: 1.6, w: 1.2, h: 1.25, y: 0.65, arch: 0.45, min: L - 1 })]) }),
  // Molinsgatan: a low extension along a house, under one slope of the same red sheet.
  leanRed: stone('#d8d2c4', 1, { roof: 'lean_to', falls: [60000, -80000], sheet: '#b5605a', dormers: 0, sober: 1, shut: 1 }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[130, -405, 'squareLong', 11.1, 2], [118, -386, 'squareWhite', 8.9, 2], [128, -375, 'squareWhite', 8.3, 2], [149, -405, 'squareTiles', 10.7, 2], [140, -390, 'squareYard', 9.7, 2], [146, -374, 'squareBlack', 7.9, 2],
  [439.5, -1361.1, 'leanRed']];

const box = (skin, walls, at, more) => ({ at, skin, walls, ...more });
const RED = '#b0665f';

/** Fields of solar panels, as `solar` in panels.js reads them: glass at the northern end of the slope to the street, then panels. */
export const PANELS = [[-554, 422, ['21.3:24.7,-3.9:-0.9,#8fb5a8', '15.9:19.3,-3.9:-0.9,#8fb5a8', ...[[10.7, 14.6], [5.6, 9.6], [0.6, 4.4], [-4.7, -0.9], [-18.4, -14.4], [-23.5, -19.6]].map(([a, b]) => `${a}:${b},-3.9:-0.9`)].join(' ')]];
// [x east, z south of the middle of the box round the house, what is set]
const ROOFS = [
  // Flat red sheet round two yards, two hipped roofs of tiles across it, and a terrace with a glass roof.
  [-568.75, 421.75, { rc: RED, rs: 'flat', works: [
    box('redTile', 0.3, [-572.6, 399, -562.7, 399, -562.7, 403, -572.6, 403], { rise: 1.7, hip: [0.2, 0] }), box('redTile', 0.3, [-572.6, 421, -562.7, 421, -562.7, 427.4, -572.6, 427.4], { rise: 2.4, hip: [0.3, 0] }),
    box('drab', 0.12, [-572.2, 427.8, -562.7, 427.8, -562.7, 440, -572.2, 440]), box('glass', 2.3, [-566.4, 431.2, -562.7, 431.2, -562.7, 438, -566.4, 438], { rise: 0.3 })] }],
  // East of it the long tiled house: glass at the northern end of its slope to the street, then solar panels.
  [PANELS[0][0], PANELS[0][1], { solar: PANELS[0][2] }],
  // By the moat: a low ridge of orange tiles over the white house, and black slopes round a narrow yard on the house at Kungsportsplatsen.
  [148.4, 406, { rc: '#b9a48c', works: [box('tanTile', 0.05, [149.9, 417.3, 154.3, 399.6, 146.6, 397, 142.5, 411.7], { rise: 1.7 })] }],
  [146.2, 374.2, { works: [box('soot', 3.2, [142.7, 356.4, 162.5, 382.2, 157.4, 386.2, 137.5, 360.4], { rise: 2.7, ridge: 0.62, hip: [0.12, 0.12] }), box('soot', 3.2, [130, 366, 142.7, 356.4, 145.6, 360.3, 132.9, 370], { rise: 2.5, ridge: 0.6, hip: [0.25, 0.25] }), box('soot', 3.2, [162.5, 382.2, 150.3, 391.8, 146.9, 387.4, 159.1, 377.8], { rise: 2.5, ridge: 0.6, hip: [0.25, 0.25] })] }],
  [390.75, 1469.2, { rc: '#c4714b', rs: 'hipped' }], // the wooden house in the yard on Lorensberg
];

export function settle(buildings) {
  for (const b of buildings) {
    const line = houseAt(ROOFS, b.r[0]);
    if (line) Object.assign(b, line[2]);
  }
  return settlePostwar(buildings, HOUSES);
}
