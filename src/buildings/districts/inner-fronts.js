// Three fronts inside the moat, each read off a photo of its own: the old bank Södra Hamngatan 19 to 21, Östra Hamngatan 41 to 43 in red and white, and the corner Östra Larmgatan 20.
// What was seen on each and what is a guess: docs/reference/drottninggatan.md.
import { settlePostwar } from '../postwar.js';
import { even, stone } from './drottninggatan.js';
import { dormers, foot, mansard } from './viktoriagatan.js';

const SLATE = '#474b52';
/** One front, or the `part` [from, to] of it, for the wall of `L` metres that faces `to`. */
const wall = (to, L, more, part) => ({ kind: 'rows', to, min: L - 1, max: L + 1, part, ...more });
const joints = (from, to, step, hex) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => [+(from + i * step).toFixed(2), 0.045, 0.03, hex]);

// The bank: a pale middle of five windows between two fronts of rough stone with a railing of stone on top.
const NORTH = [-0.29, 0.96], ROUGH = '#aaa294', SASH = '#4a4440', WING = 0.205;
const wing = (part, low) => [
  wall(NORTH, 29.8, { wall: ROUGH, frame: SASH, rows: [low, { y: 5.4, w: 1.6, h: 2.2, at: [3.05], sill: '#bdb6a8' }, { y: 8.7, w: 1.6, h: 1.9, at: [3.05], sill: '#bdb6a8' }, { y: 11.2, w: 1.6, h: 1.3, at: [3.05], arch: 1, trim: ['#bdb6a8', 0.2] }],
    ledges: [...joints(0.5, 12.8, 0.5, '#8d8678'), [3.6, 0.3, 0.2, '#bdb6a8'], [12.95, 0.45, 0.45, '#bdb6a8']] }, part),
  { kind: 'toprail', to: NORTH, min: 28, max: 31, part, hex: '#bdb6a8', h: 0.9 }];
const bank = [...wing([0, WING], { y: 1.9, w: 1.6, h: 1.7, at: [3.05] }), ...wing([1 - WING, 1], { y: 1.4, w: 2, h: 2.7, at: [3.05], cross: 3, down: 1 }),
  wall(NORTH, 29.8, { wall: '#d4d0c6', foot: 3.6, frame: SASH, rows: [[5.4, 2.2], [8.7, 1.8], [11.6, 1.7]].map(([y, h], i) => ({ y, w: 1.35, h, at: even(17.6, 5), sill: '#bdb6a8', head: i ? 0 : 1 })), ledges: [[3.6, 0.3, 0.16, '#bdb6a8'], [12.95, 0.45, 0.35, '#c9c4b8']] }, [WING, 1 - WING]),
  wall(NORTH, 29.8, { wall: ROUGH, top: 3.6, frame: SASH, rows: [{ y: 1.9, w: 1.7, h: 1.7, at: even(17.6, 5) }], ledges: joints(0.5, 3.3, 0.5, '#8d8678') }, [WING, 1 - WING])];

// Two merchants' houses of the early 1800s, rebuilt: the southern one flame red again, both with a band of windows under the roof.
const EAST = [0.96, 0.28], KUNGS = [-0.28, 0.96], PALE = '#cdc9c6', CREAM = '#d2ccc0', WINE = '#6a3036', HALF = 0.465;
const pale = (at) => [5.4, 8.7].map((y) => ({ y, w: 1.2, h: 1.8, at }));
const pair = [
  wall(EAST, 27.8, { wall: '#a65640', foot: 3.9, frame: '#8d9a9a', rows: [...[5.4, 8.7].map((y) => ({ y, w: 1.5, h: 1.9, at: even(12.9, 4), trim: [CREAM, 0.25], bars: 1, cross: 1 })), { y: 12.2, w: 1.4, h: 1.7, at: even(12.9, 6, 1), trim: [CREAM, 0.3], bars: 1, cross: 1 }] }, [0, HALF]),
  wall(EAST, 27.8, { wall: PALE, foot: 3.9, frame: WINE, rows: [...pale(even(14.9, 5)), { y: 12.2, w: 1, h: 1.3, at: even(14.9, 11, 0.5), bars: 1, cross: 1, trim: ['#dedbd6', 0.17] }] }, [HALF, 1]),
  wall(KUNGS, 15.9, { wall: PALE, foot: 3.9, frame: WINE, rows: [...pale(even(15.9, 5)), { y: 12, w: 1.2, h: 1.5, at: even(15.9, 5) }] })];

// The corner of about 1850: arches in a grooved ground floor, hoods over the first floor, a deep cornice on brackets.
const SQUARE = [-0.64, 0.77], STREET = [0.65, 0.76], LIGHT = '#dcd6c8', GROOVED = '#d2cbba', GREY = '#8c8b86';
const corner = (to, L, n, door) => [
  wall(to, L, { wall: GROOVED, top: 4.3, frame: '#4b4a48', rows: [{ y: 1.75, w: 1.35, h: 1.7, arch: 1, trim: [LIGHT, 0.2], at: even(L, n).filter((_, i) => i !== door) }, ...(door === undefined ? [] : [{ y: 1.5, w: 1.45, h: 2.2, arch: 1, trim: [LIGHT, 0.2], at: [even(L, n)[door]], cross: 3, down: 1 }])], ledges: [...joints(0.4, 3.9, 0.5, '#b3ab99'), [4.15, 0.25, 0.2, LIGHT]] }),
  wall(to, L, { wall: '#d6cfc0', foot: 4.3, frame: GREY, rows: [{ y: 6.4, w: 1.15, h: 2, at: even(L, n), trim: [LIGHT, 0.14], head: 1, sill: LIGHT }, { y: 9.7, w: 1.1, h: 1.75, at: even(L, n), trim: [LIGHT, 0.12], sill: LIGHT }] }),
  { kind: 'brackets', to, min: L - 1, max: L + 1, hex: LIGHT, dark: '#c4bca9', every: 0.6, h: 0.4 }];

export const LOOKS = {
  ifBank: stone('#d4d0c6', 4, { ...foot(ROUGH, 0, 3.6), shut: 1, sheet: '#8d7274', art: bank }),
  ifPair: stone(PALE, 3, { ...foot('#77736e', 0, 3.9), ...mansard(SLATE, '#4d5057', 2.2), art: pair }),
  ifCorner: stone('#d6cfc0', 3, { ...foot(GROOVED, 0, 4.3), shut: 1, sheet: '#a4705c', eaves: 0.4, art: [...corner(SQUARE, 17.7, 5, 4), ...corner(STREET, 36.2, 11, 6), { ...dormers(STREET, '#a4705c', 4, { w: 2.1, h: 1.5, back: 0.9 }), min: 35, max: 37.5, part: [0.02, 0.56] }] }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[-109, -150, 'ifBank'], [112, -280, 'ifPair', 14.2, 2], [246, -262, 'ifCorner']];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
