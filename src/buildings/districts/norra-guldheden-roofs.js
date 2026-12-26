// What stands on the roofs of the towers at Raketgatan, Reutersgatan and Lövskogsgatan and is cut into them, for `tops` in ../slope-works.js: chimneys round the lift house, a terrace in the roof of some.
// Read off the city's aerial photo of 2025 (CC0), as metres from the middle of the lift house; how high things are is a guess.
import { topsOn } from './guldheden-roofs.js';

const at = (houses, spots) => houses.flatMap(([x, z]) => spots.flatMap(([e, s]) => [x + e, z + s]));
const bar = (along, north) => [0.88 * along + 0.47 * north, 0.47 * along - 0.88 * north]; // on the long part of the T-shaped ones: metres along its ridge, and down its northern side
const chimneys = (houses, spots, col, more) => ({ kind: 'stack', at: at(houses, spots), w: 0.95, d: 0.95, up: 1.3, col, ...more });

const PINK = [[-211.1, 1730.1], [-144.4, 1732], [-84.7, 1735], [-5.5, 1720.5]], PALE = [[52.2, 1766], [111.2, 1815.3], [139.3, 1884.8]], WHITE = [[-52.8, 1775.8], [-120.9, 1785.3], [-197.3, 1781.7], [-1.6, 1775.7]];
const PAIR = [bar(-7, 1.3), bar(7, 1.3)], FIVE = [[-3.8, -2.1], [0.2, -4.6], [3.6, -3], [3.4, 1.6], [-1.6, 2.6]];
const TOPS = [
  chimneys(PINK, PAIR, '#b5746a'), chimneys(PALE, PAIR, '#cbb3a6'), chimneys(WHITE, FIVE, '#cfccc6'), chimneys([[55.5, 1824]], [...FIVE.slice(0, 4), [-1.9, 3.1]], '#b5746a'),
  { kind: 'terrace', at: at([PINK[1], PINK[2], PALE[1], PALE[2]], [bar(-9.3, 2.6)]), w: 4, d: 2.4 },
  // Lövskogsgatan, white on the green copper, from the middle of the house.
  chimneys([[-350.6, 1919.4], [-295.6, 1910.7], [-267.8, 1958], [-316.6, 1971.3]], [[-4.3, -1.8], [0.9, -4], [3.6, -2.6], [-1.8, 3], [4.2, 3.2]], '#dcdad3', { up: 1.8 }),
  // The yellow tower at Reutersgatan.
  { kind: 'stack', at: [-53.1, 1945.7, -47.1, 1945.2, -48.4, 1949, -47.7, 1939.1], w: 0.95, d: 0.95, up: 1.1, col: '#c79a8a' },
];

export const towerTops = (buildings) => { for (const b of buildings) if (/^ng(Washed|White|Copper|YellowTower)/.test(b.look ?? '')) b.tops = topsOn(TOPS, b.r[0]); };
