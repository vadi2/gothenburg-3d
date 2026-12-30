// Spanjoletten at Fixfabriken in Majorna (T39), the block of 2024 named the city's best new building of 2025: nine parts, cut in pipeline/blocks/spanjoletten.py.
// Heights, windows and patterns from the architects' drawings, roofs also from the city's survey (CC0) and its aerial photo: docs/reference/fixfabriken.md. The brick's scattered blue-grey stones are left out.
import { LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const NW = [-0.742, 0.67], SE = [0.742, -0.67], SW = [-0.67, -0.742], NE = [0.67, 0.742]; // [east, north]
const TAN = '#8f6d59', GREY = '#8b7566', RED = '#8a6a5c', BROWN = '#846a5e', YELLOW = '#a69472', T = 0.92; // T: the third floor of the western towers and those above it lie so many metres higher than a plain row of storeys
const DARK = '#3d322c';
const wall = (hex, art, more) => ({ style: LAMELLA, walls: [hex], gable: hex, brick: 1, blind: 1, plain: 1, fresh: 1, sober: 1, lights: 0, stack: 0, noPlant: 1, art: art.map((a) => ({ kind: 'spanjFront', brick: hex, min: 2, ...a })), ...more });
const ridged = (fold) => ({ roof: 'gabled', sheet: '#6b5b52', cap: '#5d4e45', fold, eaves: 0.1 });
const flat = { roof: 'flat', cap: '#6b5a4c', deck: ['#8f8a7e'] };
const TALL = { frame: DARK, dark: 1, rail: DARK };
const EIGHTS = Array.from({ length: 8 }, (_, k) => 11.2 + k * 2.9);

export const LOOKS = {
  spanjTall: wall(TAN, [
    { to: SW, ...TALL, lift: T, win: [[3, 12, 1.35, 0.95, 3.6, 12.2, 14.85]], french: [[3, 13, 2.2, 5.65, 9.35]], rails: [[3, 13, 5.45, 8.1, 0.9], [3, 13, 9.15, 11.75, 0.9]], dormer: [5.2, 12.1, 4, 0.83],
      more: [{ lift: 0.55, dark: 1, win: [[1, 2, 1.35, 0.95, 3.6, 12.2, 14.85]], french: [[1, 2, 2.2, 5.65, 9.35]], rails: [[1, 2, 5.45, 8.1, 0.9], [1, 2, 9.15, 11.75, 0.9]] }, { lift: 0, dark: 1, french: [[0, 0, 2.2, 5.65, 9.35], [0, 0, 1.35, 0.95, 3.6, 12.2, 14.85]] }] },
    { to: NW, ...TALL, lift: T, gable: [5.9, 7.07], win: [[3, 12, 1.5, 1.8, 10.6]], french: [[3, 13, 2.6, 5.8]], rails: [[3, 13, 5.55, 8.65, 0.95]],
      more: [{ lift: 0.55, dark: 1, win: [[1, 2, 1.5, 1.8, 10.6]], french: [[1, 2, 2.6, 5.8]], rails: [[1, 2, 5.55, 8.65, 0.95]] }, { lift: 0, dark: 1, french: [[0, 0, 2.6, 5.8], [0, 0, 1.5, 1.8, 10.6]] }] },
    { to: NE, ...TALL, lift: T, win: [[0, 12, 1.4, 10.5, 14]], dormer: [5.1, 12, 4, 0.83], french: [[13, 13, 1, 5.6, 8.1, 10.5]] },
  ], ridged([[-6.4, 5.7, 5.9], [6.4, -5.8, 5.9]])),
  spanjFlat: wall(GREY, [
    { to: SW, pattern: 'triangles', max: 6, eights: [[1.3, 1.5, 2.3, 4.95, 7.85, ...EIGHTS]], doors: [[2.3, 1, 1]] },
    { to: NW, pattern: 'triangles', from: 8.2, lift: T, win: [[3, 10, 1.15, 1, 3.15, 5.3, 7.5, 9.65]] },
    { to: NE, pattern: 'triangles', from: 8.2, lift: T, win: [[3, 10, 1.2, 9, 11.4]], eights: [[0.8, 0.95, 7.35, ...EIGHTS]], rails: [[3, 10, 0, 2.3, 0.6]] },
    { to: SE, lift: T, win: [[6, 10, 1.9, 1.6, 13], [6, 10, 1.35, 4.9, 9.7], [6, 10, 0.95, 7.5], [-1, 5, 1.6, 18.6]], french: [[6, 10, 1.5, 16.1], [-1, 5, 1.5, 16.1, 22.5], [6, 10, 2, 22.5]], rails: [[0, 10, 15.3, 18.3, 1.6], [0, 10, 22.2, 26, 1.8]] },
  ], flat),
  spanjFront: wall(RED, [
    { to: SW, framed: 1, ...units([[1, 1, 1.5, 1.2, 3.65], [2, 3, 1.5, 1.2], [0, 0, 1.5, 1.2]], [[2, 3, 1.4, 3.65]], [[2, 3, 0.95, 5.2, 1.75]]), doors: Array.from({ length: 6 }, (_, i) => [i * 5.56 + 3.75, 1.2]) },
    { kind: 'spanjTerraces', to: SW, unit: 5.56, start: -0.65, deep: 3.1 },
  ], { ...flat, deck: ['#77695c'] }),
  spanjRow: wall(RED, [
    { to: SW, min: 20, framed: 1, french: [[4, 4, 1.9, ...[0, 1, 2, 3, 4, 5].map((i) => i * 5.56 + 2.6)]], lift: 1.25 },
    { to: SW, min: 5, max: 10, framed: 1, win: [[1, 4, 1.5, 1.5]], french: [[1, 4, 1.25, 4.3], [0, 0, 1.5, 1.5, 4.2]], rails: [[1, 4, 1.45, 5.75, 0.95]] },
    { to: SE, framed: 1, pattern: 'crosses', from: 0.4, gable: [3, 4.4], win: [[0, 4, 1.45, 2]] },
    { to: NE, framed: 1, win: [[-1, 4, 1.5, 2, 5.4, 8.8, 12.2, 15.6, 19, 22.4, 25.8]] },
  ], ridged([[-14.4, 11.4, 3], [15.4, -15.5, 3]])),
  spanjSide: wall(RED, [
    { to: SE, framed: 1, win: [[0, 4, 1.5, 3.85, 6.5, 11.7, 14.25], [-1, -1, 1.5, 11.7, 14.25]], french: [[0, 4, 1.4, 1.35, 9.2, 17.6]], rails: [[1, 4, 1.1, 5.6, 1.75], [1, 4, 8.85, 13.4, 1.75], [1, 4, 16.8, 19.8, 1.75]] },
    { to: SW, pattern: 'crosses', from: 0.4 },
    { to: NW, framed: 1, win: [[-1, 4, 1.5, 3.5]], french: [[-1, 4, 1.5, 7]], rails: [[0, 4, 5.8, 9.4, 1.6]] },
  ], ridged([[-8.5, -8.8, 3], [4.9, 6.1, 3]])),
  spanjLower: wall(BROWN, [
    { to: SE, framed: 1, win: [[0, 7, 1.5, 1, 3.85, 12.75, 15.55]], french: [[0, 8, 2.2, 6.2, 9.75]], rails: [[0, 8, 5.95, 8.5, 0.9], [0, 8, 9.6, 12.15, 0.9]], dormer: [5.7, 12.4, 2.9, 0.67], lift: -0.3 },
    { to: SW, pattern: 'diamonds', from: 14.5, gable: [5.1, 7.6] },
    { to: NE, pattern: 'diamonds', from: 0.4, doors: [[2.3, 1.9, 1]] },
    { to: NW, framed: 1, win: [[-1, 7, 1.5, 1.3]], french: [[-1, 7, 1.5, 4, 7]], rails: [[0, 7, 3.6, 9.1, 1.7]] },
  ], ridged([[-6.1, -4.1, 5.1], [6.3, 9.6, 5.1]])),
  spanjSecond: wall(BROWN, [
    { to: NE, framed: 1, win: [[1, 9, 1.6, 1.65, 5, 8.35, 11.7, 15.05], [0, 0, 1.6, 15.05]], tall: [[-3.4, 2, 1.65, 5, 8.35, 11.7]], french: [[10, 10, 2.9, 7.7]], rails: [[10, 10, 7.5, 10.7, 0.15]], dormer: [6.6, 11.7, 3.1, 0.92] },
    { to: NW, pattern: 'diamonds', from: 13.5, gable: [6.3, 6.9] },
    { to: SE, framed: 1, gable: [6.3, 6.9], win: [[0, 9, 1.6, 10.9]], french: [[0, 9, 1.6, 8.2]], rails: [[0, 9, 7.6, 12.7, 1.9]] },
    { to: SW, framed: 1, win: [[-1, 9, 1, 6.9]], french: [[-1, 9, 1.6, 1.3, 4.1]], rails: [[0, 9, 0.7, 6.3, 1.7]], dormer: [6.1, 11, 3.1, 0.92] },
  ], ridged([[-6.8, 6.2, 6.3], [6.8, -6.1, 6.3]])),
  spanjBruks: wall(RED, [
    { to: NE, framed: 1, win: [[1, 3, 1.6, 1.85, 5.2, 8.5, 11.8, 15.2]], tall: [[-3.4, 2, 1.85, 5.2, 8.5, 11.8, 15.2]] },
    { to: NW, framed: 1, gable: [2.9, 7.1], win: [[1, 3, 1.5, 7.5, 10.4]], french: [[1, 3, 1.5, 1.2]], rails: [[1, 3, 0.9, 5.6, 1.6]] },
    { to: SW, framed: 1, win: [[-1, 3, 1.5, 4.9, 10.2, 15.5]], french: [[-1, 3, 1.5, 2, 7.3, 12.6]], rails: [[0, 3, 1.4, 6.2, 1.7], [0, 3, 6.7, 11.5, 1.7], [0, 3, 12, 16.8, 1.7]] },
  ], ridged([[-7.5, 6.7, 2.9], [7.4, -6.7, 2.9]])),
  spanjOffice: wall(YELLOW, [{ kind: 'spanjOffice', to: NW, side: 1, min: 20 }, { kind: 'spanjOffice', to: NE, min: 10 }], { roof: 'flat', cap: '#5d4d40', deck: ['#6f706b'] }),
};
/** The same windows, doors and balconies in each of the row's six homes, 5.56 m wide. */
function units(win, french, rails) {
  const all = (list) => list.flatMap(([a, b, w, ...us]) => [[a, b, w, ...[0, 1, 2, 3, 4, 5].flatMap((i) => us.map((u) => +(u + i * 5.56 - 0.65).toFixed(2)))]]);
  return { win: all(win), french: all(french), rails: rails.flatMap(([a, b, u0, u1, deep]) => [0, 1, 2, 3, 4, 5].map((i) => [a, b, u0 + i * 5.56 - 0.65, u1 + i * 5.56 - 0.65, deep])) };
}

/** Middle of the box round each part (x east, z south, metres), and its look. */
const HOUSES = [
  [-3434, 2296.1, 'spanjTall'], [-3421.9, 2295.7, 'spanjFlat'], [-3415.4, 2319.5, 'spanjFront'], [-3411, 2317.8, 'spanjRow'], [-3387.1, 2324.5, 'spanjSide'],
  [-3377.6, 2313.1, 'spanjLower'], [-3376.4, 2299.6, 'spanjSecond'], [-3391.2, 2287.2, 'spanjBruks'], [-3414.9, 2277.4, 'spanjOffice'],
];
/** Metres over the game's sea: all nine parts share it, though the street falls by 3 m along them. */
const FLOOR = 17.2;
/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.map(([x, z]) => [x, z, FLOOR]);

export function settle(buildings) {
  settleHouses(buildings, HOUSES, LOOKS); keepDecks(buildings, LOOKS);
  for (const b of buildings) if (b.look in LOOKS) { b.floor = FLOOR; b.exact = 1; }
}
