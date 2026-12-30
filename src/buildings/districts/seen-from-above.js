// Houses inside the moat and on Skånegatan whose roofs the map had wrong, read off the city's aerial photo of 2025, with eaves off its base map: the block between Kungstorget and
// Södra Larmgatan, the long house on Kungsgatan above Rosenlund with two small yards beside it, the long office on Skånegatan, and two small things south of Vasaparken. The first has its walls off a photo in a study of the
// city; for the others no photo of the walls was found, so those stay as they were (`leanRed` takes the plaster of its house). What is a guess: docs/reference/gronsakstorget.md
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt } from './settle.js';

const MINT = '#a3c2b5', stone = (wall, hall, more) => ({ style: STONE, walls: [wall], plain: 1, seed: 110, hall, ...more });

export const LOOKS = {
  // Kungstorget's east side: a long yellow-grey house under a hipped copper roof, a white corner of three floors with a steep green one, and behind it a small house with an orange gable.
  squareLong: stone('#c8bb9c', 3, { roof: 'hipped', sheet: MINT, dormers: 0 }),
  squareWhite: stone('#dedbd3', 3, { roof: 'mansard', sheet: MINT, dormers: 1 }),
  squareTiles: stone('#dcd6c8', 3, { roof: 'gabled', sheet: undefined, tiled: 1, tiles: 1, felt: '#c0703f', dormers: 0 }),
  squareYard: stone('#d9bd80', 2, { roof: 'flat', felt: '#a9544f' }),
  squareBlack: stone('#d8d2c4', 3, { roof: 'flat', skirt: [3.5, 2.6, '#93a493', 1], sheet: '#3b444b', dormers: 1, noPlant: 1 }),
  // Molinsgatan: a low extension along a house, under one slope of the same red sheet.
  leanRed: stone('#d8d2c4', 1, { roof: 'lean_to', falls: [60000, -80000], sheet: '#b5605a', dormers: 0, sober: 1, shut: 1 }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[130, -405, 'squareLong', 11.1, 2], [118, -386, 'squareWhite', 8.9, 2], [128, -375, 'squareWhite', 8.3, 2], [149, -405, 'squareTiles', 10.7, 2], [140, -390, 'squareYard', 9.7, 2], [146, -374, 'squareBlack', 7.9, 2],
  [439.5, -1361.1, 'leanRed']];

const box = (skin, walls, at, more) => ({ at, skin, walls, ...more });
const RED = '#b0665f', GREY = '#5f6567', VENTS = { rows: 3, fill: 0.55 };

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
  // Skånegatan: its north-east side stands a little higher; between two walls three rows of white fans and a few vents.
  [866.6, 463.15, { rc: GREY, works: [
    box('slate', 1.2, [859.5, 437.6, 870.6, 429.2, 900.4, 467.2, 886, 478.4]), box('dark', 0.15, [853, 462, 865.6, 452.8, 873.4, 463.4, 860.6, 473.4]), box('white', 1, [855.4, 465, 864.4, 458.2, 869.8, 465.6, 860.8, 472.4], VENTS),
    box('steel', 1.6, [876, 474.5, 879, 472.4, 881, 475.2, 878, 477.3]), box('steel', 1.8, [863.8, 475.4, 866.4, 473.6, 867.6, 475.4, 865, 477.2]),
    ...[[874, 480], [871.4, 482.4], [876.2, 483], [873.4, 485.4]].map(([x, z]) => box('steel', 0.9, [x - 0.8, z - 0.8, x + 0.8, z - 0.8, x + 0.8, z + 0.8, x - 0.8, z + 0.8]))] }],
  [895.85, 507.5, { rc: GREY, works: [
    box('slate', 1.1, [883.4, 484.8, 886.8, 482.4, 911.6, 515.4, 908.4, 518]), box('steel', 2, [911, 523, 915, 520, 917.4, 523.2, 913.4, 526.2]), box('steel', 0.8, [874, 493.6, 875.4, 492.6, 880, 498.6, 878.6, 499.6])] }],
  [893.85, 530.15, { rc: '#a5978d', works: [box('hedge', 1.3, [892, 531, 896, 528.2, 897, 529.6, 893, 532.4]), box('hedge', 1.3, [896.4, 536.4, 899, 534.4, 899.8, 535.6, 897.2, 537.6])] }],
  [921.9, 508.05, { rc: GREY }],
  [907.85, 484.15, { rc: '#737b7f', works: [[0.07, 0.35], [0.38, 0.66], [0.69, 0.97]].map(([a, b]) => { // three fields of solar panels
    const P = (u, v) => [901 + 21.5 * u - 7.45 * v, 467.3 + 28.1 * u + 5.85 * v];
    return box('panel', 0.35, [...P(a, 0.12), ...P(b, 0.12), ...P(b, 0.8), ...P(a, 0.8)], { rows: 3, fill: 0.9 });
  }) }],
  [390.75, 1469.2, { rc: '#c4714b', rs: 'hipped' }], // the wooden house in the yard on Lorensberg
  [877.05, 509.1, { rc: '#74808a', works: [] }],
];

export function settle(buildings) {
  for (const b of buildings) {
    const line = houseAt(ROOFS, b.r[0]);
    if (line) Object.assign(b, line[2]);
  }
  return settlePostwar(buildings, HOUSES);
}
