// Kvarteret Värnamo, the department store's block between Östra Hamngatan, Drottninggatan, Fredsgatan and Kyrkogatan: six houses round one store. Windows, floors and eaves are read off the
// drawings of the fronts in the city's heritage report of 2023, colours off its photos, roofs off the aerial photo of 2025: docs/reference/kvarteret-varnamo.md. Cuts: pipeline/blocks/ostra_hamngatan.py.
import { MODERN } from '../styles.js';
import { CLOSED } from './rows.js';
import { settlePostwar } from '../postwar.js';

const NORTH = [-0.27, 0.96], SOUTH = [0.27, -0.96], EAST = [0.96, 0.28], WEST = [-0.96, -0.28];
const COPPER = '#8fb3a0', LACQUER = '#54393a', MARBLE = '#777b7c', DARK = '#5a5c60', GLASS = '#cfd6d8';
/** Metres along Drottninggatan from Östra Hamngatan, and south from there, to east and north. */
const at = (u, v) => [117.2 + u * 0.9622 + v * 0.2652, -147.8 + u * 0.2725 - v * 0.9642];
const every = (from, step, n) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(2));
const house = (more) => ({ style: MODERN, walls: ['#4a4643'], seed: 220, roof: 'flat', noPlant: 1, ...more });

const PANELS = { kind: 'grid', wall: '#857d77', every: 8.4, pair: 1.9, w: 1.05, h: 2.6, frame: '#3b3835', glass: GLASS, only: [1, 3] };
const BAND = { kind: 'grid', wall: '#4d4845', every: 7.4, w: 5.9, h: 2.3, frame: '#3b3835', bars: 6, only: [3, 4] };
const OCHRE = '#c39a4e', PALE = '#d3b880', BLUE = '#a3adb8', CREAM = '#d2c6ad', PINK = '#c4b0a1', OFF = '#d8d3ca', ROSY = '#b9a297';
const trim = ['#dfd8c6', 0.17];
// The yellow corner's windows on Kyrkogatan and Fredsgatan
const KYRKO = [3, 6.9, 11, 14.8, 17, 20.5, 24.3, 28.1, 31.9], FREDS = [4.3, 8.3, 12.3, 16.1, 19.9, 23.7, 27.6, 31.8, 36, 39.4];
const corner = (to, places, y) => ({ kind: 'rows', to, wall: PALE, foot: 4.4, frame: '#6a6258', rows: [y, y + 3.35].map((v) => ({ y: v, w: 1.05, h: 1.85, at: places, bars: 1, cross: 1, trim: ['#e2dccd', 0.2] })) });
const CINEMA = every(2.1, 3.84, 6), SMALL = { w: 1.15, h: 1.55, frame: '#dedbd2', bars: 2, cross: 3 };
const COPY = [1.9, 4.1, 6.3, 8.5, 10.7, 12.9], ARCHES = [6.3, 10.15, 14, 17.85], BACK = [2.3, 5.4, 8.7, 11, 13.2, 16.5, 19.8];

export const LOOKS = {
  // The main house of 1971: closed panels with narrow slits, glass all round the top floor, a set-back floor behind it, a balcony at each street corner.
  vaStore: house({ walls: ['#5b5550'], hall: 4, cap: '#5f5a56', board: 0.5, deck: ['#4d5257'],
    tower: { style: MODERN, seed: 220, ring: [[2.4, 2.4], [2.4, 49.3], [18.6, 49.3], [18.6, 40.9], [29.4, 40.9], [29.4, 2.4]].flatMap((p) => at(...p)), h: 19.6, wall: '#4b5054', cap: '#55585c' },
    art: [{ ...PANELS, canopy: { to: WEST, at: 17, w: 11, hex: '#7fae9c' } }, BAND,
      { kind: 'perch', to: WEST, hex: '#3b3835', at: 0, long: 3.2, y: 12.9 }, { kind: 'perch', to: WEST, hex: '#3b3835', at: 1, long: 3.2, y: 12.9 },
      { kind: 'perch', to: NORTH, hex: '#3b3835', at: 1, long: 3.2, y: 12.9 }, { kind: 'perch', to: SOUTH, hex: '#3b3835', at: 0, long: 3.2, y: 12.9 }] }),
  vaStoreLow: house({ walls: ['#5b5550'], hall: 3, cap: '#5f5a56', board: 0.4, deck: ['#a8646a'], shut: 1, art: [PANELS, { kind: 'rail', to: SOUTH, hex: '#3b3835' }] }),
  // What fills the middle, and over it the long glass lantern of the light well.
  vaCore: house({ walls: ['#6b6e70'], blind: 1, gable: '#6b6e70', cap: '#74787a', deck: ['#50555a'], shut: 1,
    tower: { style: CLOSED, ring: [[14.8, 15.6], [14.8, 29.3], [67, 29.3], [67, 15.6]].flatMap((p) => at(...p)), h: 22.2, from: 16.7, wall: '#a9adac', cap: '#d5d8d6' },
    pyramid: { at: [at(40.9, 22.45)[0], -at(40.9, 22.45)[1]], half: [26.1, 6.85], from: 22.2, rise: 3.6, way: [0.9622, 0.2725] } }),
  // Drottninggatan 41, front of about 1920: arches over rough stone, brick washed over in cream, a bay for the stairs.
  vaArches: house({ hall: 3, cap: CREAM, sheet: '#4f4845', skirt: [2.6, 3.7, '#50555a'], dormers: 1, dormerBay: 3.85, art: [
    { kind: 'rows', to: NORTH, wall: CREAM, foot: 3, frame: '#6d3a34', rows: [{ y: 7.6, w: 1.6, h: 2.1, at: ARCHES }, { y: 11, w: 1.6, h: 1.8, at: ARCHES }], ledges: [[6.05, 0.16, 0.14, '#a99887'], [12.65, 0.2, 0.3]] },
    { kind: 'shops', to: NORTH, wall: '#8f8178', top: 3.3, at: ARCHES.map((m) => [m - 1.5, m + 1.5]), frame: LACQUER, head: 3, stone: '#8f8178' },
    { kind: 'lunettes', to: NORTH, hex: '#9a8a7f', wall: CREAM, at: ARCHES, r: 1.05, y: 3.7 },
    { kind: 'stairBay', to: NORTH, hex: CREAM, stone: '#8f8178', frame: '#6d3a34', sheet: '#4f4845', at: 2.1, w: 3.5, top: 16.1 }] }),
  // Drottninggatan 43 of 1992, made after the front that stood there: beige pink, cornices over the windows, a row of dormers in green sheet.
  vaCopy: house({ hall: 3, cap: PINK, sheet: COPPER, skirt: [2.4, 3.9, '#50555a'], dormers: 1, dormerBay: 2.2, art: [
    { kind: 'rows', to: NORTH, wall: PINK, foot: 3, frame: '#2f4f58', rows: [5.8, 9.35].map((y) => ({ y, w: 1.1, h: 2.05, at: COPY, trim: ['#d0beaf', 0.16], head: 1, sill: '#d0beaf' })), ledges: [[4.25, 0.28, 0.2], [11.1, 0.35, 0.4]] },
    { kind: 'shops', to: NORTH, wall: PINK, top: 4.3, at: [[0.9, 2, 1], [3.1, 5.4], [5.8, 8.1], [8.6, 10.9], [11.3, 13.8]], frame: LACQUER, grooves: '#a39184' }] }),
  // The old cinema's house at Fredsgatan, front of 1917: deep ochre, pilasters with urns.
  vaOchre: house({ hall: 4, roof: 'hipped', pitch: 0.42, sheet: COPPER, art: [
    { kind: 'rows', to: NORTH, wall: OCHRE, foot: 3, frame: '#dedbd2', rows: [{ y: 5.9, w: 2.25, h: 1.7, at: CINEMA, bars: 4, cross: 3 }, { ...SMALL, y: 9, at: CINEMA }, { ...SMALL, y: 12, at: CINEMA }] },
    { kind: 'shops', to: NORTH, wall: OCHRE, top: 3.3, at: CINEMA.map((m, i) => [m - 1.35, m + 1.35, i === 1 || i === 5]), frame: LACQUER, awning: '#33383a' },
    { kind: 'pilasters', to: NORTH, hex: BLUE, at: every(0.4, 3.8, 7), top: 7.2, arch: { at: CINEMA, r: 1.3, y: 6.95, hex: '#a58140' }, hang: { at: CINEMA, y: 10.75 } },
    { kind: 'rows', to: EAST, wall: OCHRE, foot: 3, frame: '#dedbd2', rows: [{ ...SMALL, h: 1.75, y: 5.9, at: [1.9, 4.3, 6.8, 9.2] }, { ...SMALL, y: 9, at: [1.9, 4.3, 6.8, 9.2] }, { ...SMALL, y: 12, at: [1.9, 4.3, 6.8, 9.2] }] },
    { kind: 'shops', to: EAST, wall: OCHRE, top: 3.4, at: [[0.8, 3.3], [4.2, 6.7], [7.3, 9.6]], frame: LACQUER, band: [3.3, 4.4, MARBLE], piers: { at: [0.3, 3.75], w: 0.7, hex: MARBLE }, awning: '#33383a' },
    { kind: 'rows', to: SOUTH, wall: OCHRE, frame: '#dedbd2', rows: [] }, { kind: 'rows', to: WEST, wall: OCHRE, frame: '#dedbd2', rows: [] }] }),
  // The corner of Fredsgatan and Kyrkogatan, 1966: smooth pale yellow, few windows, a wide box of green sheet under the eaves; marble only on Fredsgatan.
  vaYellow: house({ hall: 3, cap: COPPER, sheet: COPPER, skirt: [3.4, 2, '#5a5e60'], dormers: 0, art: [
    corner(SOUTH, KYRKO, 6.1), corner(EAST, FREDS, 6.2),
    { kind: 'shops', to: SOUTH, wall: PALE, top: 4.5, at: [[0.7, 4.3], [4.8, 6.3, 1], [6.8, 10.3], [10.8, 14.2], [14.8, 18], [18.6, 22], [22.6, 26], [26.6, 29.4], [30, 31.6, 1], [32.2, 33.8, 1], [34.4, 38.3]], frame: LACQUER, stone: '#6d7276', band: [4.1, 4.4, '#a98f5f'] },
    { kind: 'shops', to: EAST, wall: MARBLE, top: 4.4, at: [[1, 5.2], [5.6, 7, 1], [8.2, 11, 1], [11.4, 15], [16.2, 20], [20.4, 22.4], [23.6, 33.4, 1], [34.4, 40.2]], frame: LACQUER, stone: '#6d7276', band: [3.3, 4.4, MARBLE], piers: { at: [0.4, 7.6, 15.6, 23, 34, 40.8], w: 0.9, hex: '#696d6e' } },
    { kind: 'cornice', to: SOUTH, hex: COPPER, h: 0.75, out: 0.95, ends: [0, 1] }, { kind: 'cornice', to: EAST, hex: COPPER, h: 0.75, out: 0.95 }] }),
  // Kyrkogatan 50 of 1992, made after the one before it: off-white over a grooved pink ground floor.
  vaWhite: house({ hall: 3, cap: OFF, sheet: COPPER, skirt: [2.4, 3.5, '#50555a'], dormers: 1, dormerBay: 3, art: [
    { kind: 'rows', to: SOUTH, wall: OFF, foot: 3, frame: '#8a6f55', rows: [{ y: 7, w: 1.1, h: 2.05, at: BACK, trim: ['#e4e0d8', 0.16], head: 11, sill: '#e4e0d8' }, { y: 10.45, w: 1.1, h: 2, at: BACK, trim: ['#e4e0d8', 0.16], sill: '#e4e0d8' }], ledges: [[4.35, 0.25, 0.18, '#b7a79a'], [5, 0.22, 0.14], [12.1, 0.38, 0.45]] },
    { kind: 'shops', to: SOUTH, wall: ROSY, top: 4.4, at: [[1.4, 2.5, 1], [4, 7], [7.6, 9.9], [10.3, 11.8, 1], [12.4, 14.6], [15.6, 17.8, 1], [19.4, 20.9, 1]], frame: LACQUER, grooves: '#99857b' }] }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [...at(10, 25), 'vaStore', 16.7, 2], [...at(25, 49), 'vaStoreLow', 13.2, 2], [...at(50, 35), 'vaCore', 18.5, 2], [...at(40, 4), 'vaArches', 13, 2],
  [...at(58, 4), 'vaCopy', 11.6, 2], [...at(78, 5), 'vaOchre', 13.6, 2], [...at(84, 30), 'vaYellow', 12.2, 2], [...at(40, 48), 'vaWhite', 12.6, 2],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]) b.rc = undefined; // the map has one green for the whole block
  return found;
}
