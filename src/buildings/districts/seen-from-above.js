// Houses inside the moat whose roofs the map had wrong, read off the city's aerial photo of 2025, with eaves off its base map: the block between Kungstorget and
// Södra Larmgatan, the long house on Kungsgatan above Rosenlund with two small yards beside it, and two small things south of Vasaparken. The first has its walls off a photo in a study of the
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
  [390.75, 1469.2, { rc: '#c4714b', rs: 'hipped' }], // the wooden house in the yard on Lorensberg
];

export function settle(buildings) {
  for (const b of buildings) {
    const line = houseAt(ROOFS, b.r[0]);
    if (line) Object.assign(b, line[2]);
  }
  return settlePostwar(buildings, HOUSES);
}
