// Kvarnberget, the hill in the north-west corner of the old town, and the street below it, 1750 to 1907. Floors, brick or plaster, colours, balconies and ornament are those of the national register
// of buildings and its photos, house by house, roofs those of the city's aerial photo of 2025; what is a guess stands in docs/reference/kvarnberget.md.
import { settlePostwar } from '../postwar.js';
import { balconies, brick, dormers, foot, gable, mansard, plaster } from './viktoriagatan.js';

const QUAY = [-0.86, 0.5], NORTH = [-0.14, 0.99], STREET = [0.65, 0.76], LOW = [-0.54, -0.84];
const YELLOW = '#b59c7c', RED = '#8f3f42', TILE = '#9a5646', ORANGE = '#a5654c', IRON = '#26332e', GREEN = '#33503f';
// Seeds, by what facade-shader.js makes of them. On brick of three floors and more, BANDS: arches of dark and light bricks in turn over the windows, tied together by a dark band round the house;
// PATTERN: dark courses between the floors. On plaster, BARE: smooth, CORNERS: with dressed corner stones, HOODS: and hoods over the windows.
const BANDS = 85, PATTERN = 123, BARE = 110, CORNERS = 88, HOODS = 27;

export const spread = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));
const row = (y, h, at, more) => ({ y, w: 1.15, h, at, ...more });

/** The houses of 1903 and 1904: yellow brick over a ground floor of its own colour. */
const hill = (floors, low, more) => brick(YELLOW, floors, RED, { grounded: 2, seed: BANDS, ...low, ...more });
/** Iron balconies in stacks: before each of the windows `wins`, on the floors from `low` to `high`. */
const stack = (to, min, wins, low, high, more) => wins.flatMap((win) => balconies(to, min, win, 1.9, Array.from({ length: high - low + 1 }, (_, i) => low + i), { hex: IRON, ...more }));

const NINE = spread(1.7, 26.1, 9), BESIDE = NINE.filter((_, i) => i !== 4), THREES = [2, 4.4, 6.8, 9.15, 11.55, 13.95, 16.3, 18.7, 21.1];
const CLAY = '#a97b4a', OCHRE = '#bda683', OFF = '#d8d2c6';

export const LOOKS = {
  // On the hill: the tall houses above the water, and the row down Kvarnbergsgatan.
  kvaHigh: hill(5, foot('#b3a39d'), { art: [...stack(QUAY, 15, [3], 1, 4), ...stack(QUAY, 15, [6], 2, 4), { kind: 'course', to: QUAY, min: 10, hex: '#8b6f58', at: [[17.7, 0.5]], out: 0.05 }] }),
  kvaHighEnd: hill(5, foot('#b3a39d')),
  kvaGreen: hill(5, foot('#6f8577'), { art: stack(QUAY, 15, [2, 5], 1, 4, { hex: GREEN, front: '#3f6650' }) }),
  kvaCorner: hill(4, foot('#8a5f4a', 1), { ...mansard(RED, RED, 3), art: [dormers(STREET, RED, 2.6, { y: 0.4, deep: 2.4 }), ...[STREET, [0.84, -0.54]].map((to) => ({ kind: 'course', to, min: 1.4, hex: '#5d4438', at: [[3.9, 0.3]], out: 0.16 }))] }),
  kvaCornerWest: hill(4, foot('#a9a59b'), { ...mansard(RED, RED, 3), art: [dormers(LOW, RED, 2.7, { y: 0.4, deep: 2.4 }), { kind: 'course', to: LOW, min: 12, hex: '#8b6f58', at: [[7.6, 0.25], [11.4, 0.25]], out: 0.05 }] }),
  kvaPoint: brick(YELLOW, 4, ORANGE, { grounded: 2, seed: BANDS, ...foot(YELLOW, 1) }),
  kvaPale: brick('#a8775a', 8, '#b9cfc2', { seed: PATTERN, ...foot('#a8775a', 1) }),
  kvaJugend: plaster('#989f8a', 4, RED, { grounded: 2, seed: CORNERS, ...foot('#a08a72', 1), art: [gable([-0.27, 0.96], 10, 5.4, 5, '#989f8a', { up: 0.5, sheet: RED })] }),
  kvaRough: plaster('#c9bda2', 3, ORANGE, { grounded: 2, seed: BARE }),
  kvaMixed: brick('#a87a5c', 3, TILE, { grounded: 2, seed: PATTERN, ...foot('#a87a5c', 1) }),
  kvaLight: plaster('#d4cbb8', 3, TILE, { grounded: 2, seed: BARE }),
  kvaCeramic: brick('#8d5a48', 3, TILE, { grounded: 2, seed: BANDS, ...mansard(TILE, TILE), ...foot('#8d8780', 0, 1.2) }),
  // Below, round Sankt Eriksgatan.
  kvaGreyBrick: brick('#aa9d82', 2, RED, { grounded: 2, seed: PATTERN, ...foot('#b0a48a', 0, 1.6), art: [
    { kind: 'rows', to: NORTH, min: 25, wall: '#aa9d82', brick: 1, foot: -3, frame: '#6e1f28', rows: [row(0.95, 0.75, BESIDE, { cross: 1 }), row(3.7, 1.9, BESIDE, { arch: 1 }), row(7.2, 1.9, NINE, { arch: 1, trim: [CLAY, 0.2], sill: CLAY })], ledges: [[1.7, 0.25, 0.09, '#9c9384'], [5.35, 0.3, 0.1, '#8b6a48']] },
    { kind: 'patch', to: NORTH, min: 25, at: [[0, null, -3, 1.75, '#a39c8f', 0.035]] }, // the wall of the cellar, behind its windows
    { kind: 'doorway', to: NORTH, min: 25, m: 13.9, w: 1.5, h: 3.3, hex: '#5d3a2a', stone: CLAY },
    { kind: 'brackets', to: NORTH, min: 25, hex: CLAY, dark: '#9a8a68', every: 0.55, h: 0.3 },
    { kind: 'lucarnes', to: NORTH, min: 25, hex: RED, every: 1.9, w: 1.7, h: 1.1, back: 1.8, y: 0.8, deep: 2.6, less: [2, 2] }] }),
  kvaGreyBack: brick('#aa9d82', 3, RED, { grounded: 2, seed: PATTERN, ...foot('#aa9d82', 1) }),
  kvaCream: plaster('#d8cfb8', 3, ORANGE, { grounded: 2, joined: undefined, bend: 1, pitch: 0.5 }),
  kvaOld: plaster('#c9b070', 3, ORANGE, { grounded: 2, seed: CORNERS, joined: undefined }),
  kvaPilasters: plaster(OFF, 3, TILE, { grounded: 2, seed: HOODS, art: [
    { kind: 'rows', to: NORTH, min: 20, wall: OFF, foot: 4.1, frame: '#8a7c68', rows: [row(5.95, 2.1, THREES, { trim: [OCHRE, 0.18], head: 11.55 }), row(9.2, 1.75, THREES, { trim: [OCHRE, 0.16], sill: OCHRE })], ledges: [[4, 0.3, 0.16, OCHRE], [7.75, 0.16, 0.08, OCHRE], [10.5, 0.2, 0.12, OCHRE]] },
    { kind: 'piers', to: NORTH, min: 20, hex: '#e2dccf', w: 0.5, out: 0.16, less: 0.9, from: 4.3, at: [3.1, 4.03, 4.97, 5.9] },
    { kind: 'brackets', to: NORTH, min: 20, hex: OCHRE, dark: OFF, every: 0.6, h: 0.3 }] }),
};

/** x east, y north, look, height (m), 2: sure. */
const HOUSES = [
  [-237, 199, 'kvaHigh', 18.6, 2], [-232, 193, 'kvaHighEnd', 18.6, 2], [-230, 214, 'kvaGreen', 17.4, 2], [-212, 201, 'kvaCorner', 13.7, 2], [-217, 186, 'kvaCornerWest', 15.7, 2], [-192, 222, 'kvaPoint', 14.7, 2],
  [-209, 244, 'kvaPale', 24.3, 2], [-178, 201, 'kvaJugend', 12.8, 2], [-168, 205, 'kvaRough', 10.7, 2], [-146, 201, 'kvaRough', 9.9, 2], [-187, 188, 'kvaMixed'], [-196, 175, 'kvaLight', 11.8, 2], [-173, 172, 'kvaLight'], [-153, 175, 'kvaCeramic', 9.7, 2],
  [-178, 264, 'kvaGreyBrick', 9.8, 2], [-163, 255, 'kvaGreyBack', 10.4, 2], [-163, 230, 'kvaCream', 11.4, 2], [-128, 243, 'kvaOld', 10.9, 2], [-143, 267, 'kvaPilasters', 11.4, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
