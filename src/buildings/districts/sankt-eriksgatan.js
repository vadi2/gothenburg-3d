// Sankt Eriksgatan and the northern end of Östra Hamngatan, below Kvarnberget, 1875 to the camera maker's block of the 1970s. Floors, material, colours and ornament off the national register of
// buildings and its photos, roofs off the city's aerial photo of 2025; what is a guess stands in docs/reference/kvarnberget.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { brick, dormers, foot, mansard, plaster } from './viktoriagatan.js';

const NORTH = [-0.14, 0.99], EAST = [0.96, 0.27];
const ORANGE = '#a5654c', RED = '#8f3f42', PATINA = '#7fa593', PALE = '#c6c7c2';

const spread = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));
const NINE = spread(1.5, 18.2, 9), BESIDE = [1.5, 3.6, 5.7, 7.8, 15.8, 17.9, 20, 22.1, 24.2, 26];
const GREY = '#a2a3a3', LEAF = '#4f6a58', BEIGE = '#b3a999', PEACH = '#dec3a5', STONE = '#e6d8c4';

// The camera maker's front: bands of polished granite between ribbons of windows, `GRANITE` from the eastern end of the wall.
const GRANITE = [6, 27], RIBBONS = [5.6, 8.6, 11.6, 14.6];

/** A front of the merchant's palace: windows framed in stone, a cornice over those of the first and second floor, brackets under the eaves. */
const palace = (to, min, at) => [
  { kind: 'rows', to, min, wall: PEACH, foot: 5, frame: '#6b5442', rows: [[7.6, 2.4, 1], [12.2, 2.3, 1], [16.5, 1.8]].map(([y, h, head]) => ({ y, w: 1.2, h, at, trim: [STONE, 0.2], head, sill: STONE })), ledges: [[4.85, 0.35, 0.2, STONE], [9.75, 0.18, 0.12, STONE], [14.5, 0.18, 0.12, STONE]] },
  { kind: 'brackets', to, min, hex: STONE, dark: '#cdb08e', every: 0.6, h: 0.35 }, dormers(to, PALE, 3, { min })];

export const LOOKS = {
  eriCamera: { style: MODERN, walls: ['#565c62'], hall: 5, plain: 1, dormers: 0, roof: 'flat', cap: '#6d7276', set: [5.8, 3, '#7c8184', 2], art: [
    { kind: 'patch', to: NORTH, min: 50, at: [
      [...GRANITE, 0, 3.6, '#2c3033', 0.13, 0], [GRANITE[0] + 0.3, GRANITE[1] - 0.3, 0.4, 3.3, null, 0.14, 1], [...GRANITE, 3.6, 16.5, '#704a43', 0.13],
      ...RIBBONS.flatMap((y) => [[GRANITE[0] + 0.5, GRANITE[1] - 0.5, y - 0.85, y + 0.85, '#dfe0dc', 0.16], ...spread(GRANITE[0] + 0.65, GRANITE[1] - 2.35, 11).map((a) => [a, a + 1.7, y - 0.72, y + 0.72, null, 0.175, 1])]),
      [...GRANITE, 16.3, 16.75, PATINA, 0.3]] }] },
  eriCorner: plaster(PEACH, 4, PALE, { grounded: 2, towers: [[-38.6, 284.4, 3, 'dome', 1.5, 0]], art: [...palace(NORTH, 12, spread(3.4, 16.4, 6)), ...palace([0.97, 0.24], 20, spread(1.9, 23.6, 9))] }),
  // Östra Hamngatan 5: a tall stairwell of glass in a green frame up the middle.
  eriStair: { style: LAMELLA, walls: [BEIGE], hall: 6, plain: 1, dormers: 0, roof: 'hipped', sheet: ORANGE, sober: 1, cap: PATINA, art: [
    { kind: 'rows', to: EAST, min: 20, wall: BEIGE, foot: 3.6, frame: '#e4e2da', rows: spread(5.1, 17.7, 5).map((y) => ({ y, w: 1.4, h: 1.5, at: BESIDE, bars: 2, cross: 1 })), ledges: [[3.45, 0.2, 0.12, '#8f877a']] },
    { kind: 'patch', to: EAST, min: 20, at: [[10.4, 14, 3.8, 18.6, PATINA, 0.14], ...spread(4, 16.7, 6).flatMap((y) => [[10.6, 12.15, y, y + 1.75, null, 0.16, 1], [12.25, 13.8, y, y + 1.75, null, 0.16, 1]])] }] },
  eriLow: { style: LAMELLA, walls: [BEIGE], hall: 6, plain: 1, dormers: 0, roof: 'hipped', sheet: '#8f9d92', cap: PATINA, sober: 1 },
  eriSlabs: { style: LAMELLA, walls: ['#c9c6bd'], hall: 6, plain: 1, roof: 'hipped', sheet: ORANGE, sober: 1, cap: PATINA, dormers: 0, foot: [3.4, '#4a4644'], art: [dormers(EAST, ORANGE, 3.2)] },
  eriOrange: brick('#94614a', 4, RED, { grounded: 2, seed: 110, ...foot('#94614a', 1) }),
  // Östra Hamngatan 17 and 19.
  eriHoods: plaster(GREY, 3, '#7a7f82', { grounded: 2, seed: 27, art: [
    { kind: 'rows', to: EAST, min: 15, wall: GREY, foot: 4.2, frame: LEAF, rows: [{ y: 6, w: 1.1, h: 2, at: NINE, trim: ['#b4b5b3', 0.16], head: 1 }, { y: 9.2, w: 1.1, h: 1.7, at: NINE, trim: ['#b4b5b3', 0.16], sill: '#b4b5b3' }, { y: 11.3, w: 1, h: 0.8, at: NINE, bars: 2, cross: 1 }], ledges: [[4.1, 0.28, 0.16, '#b4b5b3'], [7.7, 0.14, 0.08, '#b4b5b3'], [10.4, 0.16, 0.1, '#b4b5b3']] },
    { kind: 'brackets', to: EAST, min: 15, hex: '#b4b5b3', dark: '#8f9191', every: 0.6, h: 0.3 }] }),
  eriArcade: plaster('#d6cba6', 5, PATINA, { grounded: 2, seed: 110, ...foot('#57463c') }),
  eriWhite: plaster('#dcdad3', 4, '#8b8f90', { grounded: 2, seed: 110, ...mansard('#7f9c8c', '#8b8f90'), ...foot('#4b4a49') }),
};

/** x east, y north, look, height (m), 2: sure. */
const HOUSES = [
  [-95, 264, 'eriCamera', 22.4, 2], [-41, 273, 'eriCorner', 19.6, 2], [-33, 232, 'eriStair', 19.4, 2], [-50, 235, 'eriLow', 18.7, 2], [-29, 211, 'eriSlabs', 19.5, 2], [-48, 202, 'eriOrange', 13.3, 2],
  [-6, 127, 'eriHoods', 12.6, 2], [1, 104, 'eriArcade', 17.9, 2], [-31, 149, 'eriWhite', 15.5, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
