// More houses inside the moat after the National Heritage Board's photos of 2012 to 2014: Drottninggatan 71 to 77, the two brick houses of 1885 on Köpmansgatan, the brick houses on Postgatan
// from Smedjegatan to Packhusplatsen, and the office house Södra Hamngatan 13 to 15. What was seen on each and what is a guess: docs/reference/drottninggatan.md. The wall pieces of no 75 and 77 hang on their
// looks in ./stora-nygatan.js, whose other fronts stand there.
import { settlePostwar } from '../postwar.js';
import { keepDecks } from './settle.js';
import { even, front, stone } from './drottninggatan.js';
import { dormers, foot, mansard, wide } from './viktoriagatan.js';

const N = [-0.26, 0.96], S = [0.28, -0.96], E = [0.96, 0.27], W = [-0.96, -0.26];
const RED = '#a0504d';
/** Level bands or joints in a wall, `h` high, one every `step` metres from `from` to `to`: only a hair in front of it, so windows cover them. */
const bands = (from, to, step, h, hex) => Array.from({ length: Math.floor((to - from - h) / step) + 1 }, (_, i) => [+(from + i * step).toFixed(2), h, 0.03, hex]);

const D71 = { wall: '#cdc3ae', from: 0, frame: '#7c8d92', ledges: [...bands(0.8, 4, 0.5, 0.04, '#a8966c'), ...bands(4.7, 11.4, 0.45, 0.03, '#b9a984'), [4.15, 0.25, 0.2, '#c4b493'], [11.35, 0.1, 0.1], [12.4, 0.3, 0.4]] };
const SHOPS71 = [1.5, 4.9, 12.9, 16.3];
const D73 = { wall: '#9e8d72', brick: 1, from: 0, frame: '#40302a', ledges: [[4, 0.12, 0.12, '#8d7d64'], [4.45, 0.18, 0.2, '#8d7d64'], [12.5, 0.4, 0.4, '#8d7d64']] };
const FRUIT = { wall: '#b4885a', brick: 1, frame: '#6a2a2a' }, CLAY = '#82504a', PALE = '#a39d8c';
const fruit = (to, L, n, less = 0, gap) => [
  { ...front(to, L, n, { ...FRUIT, wall: CLAY, from: 0, ledges: [[1.5, 0.2, 0.18, PALE], [4.75, 0.1, 0.1], [5.2, 0.2, 0.2, PALE]] }, [[0.8, 1.1, 0.8], [3.5, 1.15, 2, { at: even(L, n).slice(0, n - less) }]]), top: 5.4, gap },
  front(to, L, n, { ...FRUIT, from: 5.4, ledges: [...bands(6.1, 12, 0.78, 0.16, PALE), [8.5, 0.14, 0.1, CLAY], [12.1, 0.5, 0.4, '#8a5a34']] }, [[6.95, 1.1, 1.9], [10.4, 1.1, 1.9]]),
];
const MIXED = '#9a8370', ROUGH = '#a8a396';
const post = (to, L, n, door) => [
  front(to, L, n, { wall: MIXED, brick: 1, from: 4.2, frame: '#6b4a37', ledges: [[4.1, 0.22, 0.16, ROUGH], [12.3, 0.3, 0.3, '#7d5a42']] }, [[5.9, 1.15, 1.75, { sill: '#4a342b', bars: 2 }], [8.7, 1.15, 1.7, { sill: '#4a342b' }], [11.2, 1.05, 1.35, { sill: '#4a342b' }]]),
  { ...front(to, L, n, { wall: ROUGH, from: 0, frame: '#4b3a30' }, [[2.1, 2.2, 2.7, { at: even(L, n).filter((_, i) => i !== door), bars: 3, cross: 1 }]]), top: 4.2 },
];
const SIX = [2.2, 5, 7.8, 17.3, 20.1, 22.9]; // three windows on either side of the door
const BANDED = '#ab9070', BAND = '#80483c', HIGH = [6.35, 9.85, 13.3, 16.55];
const harbour = (to, L, at, w, more = [], gap) => [
  { kind: 'rows', to, min: L - 0.1, max: L + 0.1, wall: '#96584a', brick: 1, top: 4.4, frame: '#5d2527', rows: [{ y: 2.75, w, h: 0.02, at, arch: 1, trim: ['#b9b5ad', 0.36] }, { y: 1.95, w: w - 0.1, h: 1.65, at, arch: 1 }], ledges: [[0, 0.95, 0.12, '#9a978f']], gap },
  { kind: 'rows', to, min: L - 0.1, max: L + 0.1, wall: BANDED, brick: 1, foot: 4.4, frame: '#5d2527', ledges: [[4.35, 0.2, 0.14, BAND], ...HIGH.flatMap((y) => [[y - 0.75, 0.16, 0.03, BAND], [y + 0.65, 0.16, 0.03, BAND]]), [18.05, 0.25, 0.05, '#c9b3a6'], [18.5, 0.3, 0.35, '#6f9a86']],
    rows: HIGH.flatMap((y) => [{ y, w: 1.2, h: 1.9, at, sill: '#4a2f2b' }, ...more.map(([m, wide]) => ({ y, w: wide, h: 2, at: [m], bars: wide > 1 ? 2 : 1 }))]) }];
// The office house: thirteen bays, every third of them glass that stands out from the wall.
const OFFICE = '#c2b6ae', COLS = even(34.2, 13), GLASS = [1, 4, 7, 10].map((i) => COLS[i]), OPEN = COLS.filter((m) => !GLASS.includes(m)), FLOORS = [5.95, 8.65, 11.35, 14];

export const LOOKS = {
  // Drottninggatan 71 of 1853: yellow plaster in level courses, broad shop windows with wavy bars on the first floor since 1926.
  drYellow: stone('#cdc3ae', 3, { ...foot('#c4b493', 0, 4), shut: 1, sheet: RED, roof: 'gabled', art: [
    front(N, 17.9, 7, D71, [[2, 2.3, 2.7, { at: SHOPS71, bars: 2, cross: 1 }], [1.7, 1.6, 2.6, { at: [8.95], arch: 1, cross: 3, down: 1 }], [6.35, 2.3, 2.1, { at: even(17.9, 5), bars: 3, cross: 3 }], [9.85, 1.05, 1.6, { sill: '#b9a984', frame: '#a9b7bd' }]])] }),
  // No 73 of 1860: the same order in yellow-brown brick, arches below, slits under the eaves.
  drBrick: stone(D73.wall, 3, { brick: 1, ...foot(D73.wall, 1, 4), shut: 1, sheet: '#a8564c', roof: 'gabled', art: [
    front(N, 17.4, 7, D73, [[1.95, 1.2, 2, { arch: 1, at: even(17.4, 7).filter((_, i) => i !== 3) }], [1.5, 1.3, 2.4, { at: [8.7], arch: 1, cross: 3, down: 1 }], [6.4, 1.1, 1.95, { sill: '#8d7d64' }], [9.8, 1.1, 1.75, { sill: '#8d7d64' }], [11.75, 0.7, 0.3, { bars: 1, cross: 1 }]]),
    { ...dormers(N, '#b06a4e', 3.48, { w: 1.5, h: 1.3, back: 0.8, y: 0.7 }), max: 18.5 }] }),
  // Smedjegatan 6 at Köpmansgatan, 1885, a fruit merchant's store and office: red brick below, orange with grey stripes above. No 4 to 6 beside it: yellow and red in turn.
  drFruit: stone(FRUIT.wall, 3, { brick: 1, ...foot(CLAY, 1, 5.2), shut: 1, sheet: RED, eaves: 0.4, art: [...fruit(S, 22.5, 7, 1, [19.9, 21.9, 3.7]), ...fruit(W, 13.7, 4), ...fruit([-0.49, -0.87], 3.4, 1).map((o) => ({ ...o, min: 3 })),
    { kind: 'doorway', to: S, min: 20, hex: '#2c2624', stone: '#dcd9d0', w: 1.7, h: 3.7, m: 20.9 }] }),
  drStriped: stone('#a8967c', 4, { brick: 1, ...foot('#a8967c', 1, 3.4), shut: 1, sheet: RED, eaves: 0.4, art: [
    front(S, 23.8, 9, { wall: '#a8967c', brick: 1, from: 0, frame: '#41322c', ledges: [...bands(3.7, 12.9, 0.62, 0.28, '#8a5248'), [3.3, 0.2, 0.15, '#8a5248'], [13, 0.5, 0.45, '#8a4a3c']] },
      [[1.6, 2.1, 2.7, { at: [1.6], bars: 2, cross: 1, down: 1 }], [1.6, 1.1, 1.9, { at: even(23.8, 9).slice(1), arch: 0.3 }], ...[4.95, 8.25, 11.55].map((y) => [y, 1.05, 1.75, { head: 1, trim: ['#a8967c', 0.14] }])]),
    { ...dormers(S, RED, 4, { w: 1.2, h: 1.3 }), max: 25 }] }),
  // Postgatan 3 B at Smedjegatan: mottled brick over rough stone, a carved door, a red roof with white glass dormers; no 3 in orange brick has the same roof.
  drMottled: stone(MIXED, 4, { brick: 1, ...foot(ROUGH, 0, 4.2), shut: 1, ...mansard(RED, RED, 2.6), art: [...post(N, 18.8, 6, 3), ...post(E, 14, 5), { kind: 'doorway', to: N, min: 17, max: 20, hex: '#4a3527', stone: '#8d887c', w: 1.3, h: 3.1, m: 10.97, gabled: 1 },
    { ...dormers(N, '#dfe3e2', 3.13, { w: 1.4, h: 1.5, back: 0.5 }), max: 20 }] }),
  drOrange: stone('#b3977c', 4, { brick: 1, ...foot(ROUGH, 0, 4.2), shut: 1, ...mansard(RED, RED, 2.6), art: [
    front(N, 19.8, 5, { wall: '#b3977c', brick: 1, from: 4.2, frame: '#5f4536', ledges: [[3.4, 0.85, 0.06, '#cbbd98'], [4.25, 0.16, 0.2, '#8f7d63'], [12.4, 0.3, 0.3, '#cbbd98']] }, [5.85, 8.65, 11.3].map((y, i) => [y, 1.3, i < 2 ? 1.8 : 1.5, { bars: 3, trim: ['#d6caab', 0.15], sill: '#8f7d63', head: i < 2 ? 1 : 0 }])),
    { ...front(N, 19.8, 5, { wall: ROUGH, from: 0, frame: '#4b3a30' }, [[2, 2.9, 2.5, { at: even(19.8, 5).filter((_, i) => i !== 1), bars: 3, cross: 1 }]]), top: 3.4 }, { kind: 'doorway', to: N, min: 19, hex: '#4a3527', stone: ROUGH, w: 1.7, h: 2.8, m: 5.94 },
    { ...dormers(N, '#dfe3e2', 3.96, { w: 1.6, h: 1.5, back: 0.5 }), min: 19 }] }),
  // Smedjegatan 3: three floors in dark yellow brick, banded pillars, plaster below, a deep pale cornice.
  drBanded: stone('#8c816a', 3, { brick: 1, ...foot('#c3b799', 0, 3.6), shut: 1, sheet: RED, roof: 'gabled', art: [
    { ...front(E, 25.1, 7, { wall: '#8c816a', brick: 1, from: 0, frame: '#8a9092', ledges: [[0, 0.5, 0.12, '#b3a684'], [0.5, 2.95, 0.03, '#c3b799'], [3.45, 0.2, 0.08, '#cbbf9f'], [9.7, 0.7, 0.4, '#d3c7a6']] }, [[1.95, 1.1, 1.9, { at: SIX }], ...[5.1, 8.1].map((y, i) => [y, 1.1, 1.9 - i * 0.3, { at: [...SIX, 12.55] }])]), gap: [11.6, 13.5, 2.7] },
    { kind: 'posts', to: E, min: 24, hex: '#7d735e', at: [0.4, 10.2, 14.9, 24.7], w: 0.8, from: 0.4, top: 9.7 }, { kind: 'doorway', to: E, min: 24, hex: '#7e8688', stone: '#d9d2bf', w: 1.7, h: 2.7, m: 12.55 }, { ...dormers(E, RED, 5, { w: 1.6, h: 1.1, back: 0.9, y: 0.4 }), min: 24 }] }),
  // Packhusplatsen 4 by the river: five floors, red below with arches of rough stone, yellow brick in red bands above, balconies over the portal, green sheet.
  drHarbour: stone(BANDED, 5, { brick: 1, ...foot('#96584a', 1, 4.4), shut: 1, ...mansard('#a3c0b0', '#a9c6b6', 2.7), eaves: 0.4, art: [...harbour([-0.98, 0.22], 18.8, [1.9, 5.2, 13.6, 16.9], 1.7, [[9.4, 1.2], [8.1, 0.6], [10.7, 0.6]], [7.95, 10.85, 2.45]), ...harbour([-0.29, 0.96], 21, even(21, 7), 1.25), ...harbour([-0.22, -0.98], 18.7, even(18.7, 6), 1.25),
    { kind: 'stonegate', to: [-0.98, 0.22], min: 18, hex: '#4a2526', stone: '#aeaba4', m: 9.4, w: 2.9, h: 4.35, side: 0.75, spring: 2.45 }, ...wide([-0.98, 0.22], 18, 5, HIGH.map((y) => y - 1.25), { m: 9.4, hex: '#b4b8b8' }),
    ...[[[-0.98, 0.22], 3.7], [[-0.29, 0.96], 4.2], [[-0.22, -0.98], 4.6]].map(([to, every]) => ({ ...dormers(to, '#6f9a86', every, { w: 1.2, h: 1.3, back: 0.6, arch: 0.35 }), min: 18 }))] }),
  // Södra Hamngatan 13 to 15 of 1980: an office house in pinkish concrete, four stacks of glass, a dark top floor behind.
  drOffice: stone(OFFICE, 6, { ...foot(OFFICE, 0, 4.3), shut: 1, roof: 'flat', deck: ['#8a9398'], set: [3.2, 2, '#4a4f54'], cap: '#3f4448', art: [
    front(N, 34.2, 13, { wall: OFFICE, from: 0, frame: '#454b50', ledges: [[4.35, 0.08, 0.06], [15, 0.35, 0.7, '#3f4448']] }, [[1.95, 1.75, 2.5, { at: COLS.slice(0, 11), bars: 2, cross: 3 }], [1.75, 4.6, 3.3, { at: [31.4], bars: 4, cross: 1, down: 1 }], ...FLOORS.map((y) => [y, 1.25, 1.65, { at: OPEN, bars: 1, cross: 1 }])]),
    { kind: 'glassed', to: N, min: 32, at: GLASS, w: 1.9, h: 1.95, heights: FLOORS, frame: '#565e64', out: 0.6 }] }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[364, -92, 'drYellow'], [381, -82, 'drBrick'], [-240, -37, 'drFruit'], [-217, -30, 'drStriped'], [-276, -11, 'drMottled'], [-297, -14, 'drOrange'], [-268, -28, 'drBanded'], [-325, -20, 'drHarbour'], [-155, -177, 'drOffice', 18.5, 2]];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  keepDecks(buildings, LOOKS, /^drOffice$/);
  return found;
}
