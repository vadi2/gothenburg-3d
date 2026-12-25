// Kronhusparken: the block of flats of 1943 in yellow brick with the pavilion in its yard, and the red house for students of 2004. The granite office behind them is a landmark (landmarks/packhusplatsen.js).
// From the photos in the city's report of 2019 on the block, its base map and the aerial photo of 2025: docs/reference/kronhusparken-smedjegatan.md. Metres along a wall count from its left end, seen from the street.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const every = (n, first, step) => Array.from({ length: n }, (_, i) => first + i * step);
/** Heights from `d` metres below the house's own zero (`base` in extrude.js), about the lowest pavement. */
const from = (d, art) => art.map((a) => ({ drop: d, ...a }));

// The flats: three rows of single panes in thin white frames over a ground floor of smooth granite; at the stairs a strip of small panes all the way up.
const BRICK = '#a99f82', SLAB = '#9d9c97', WHITE = '#d9d6cb', RUST = '#4a3431', DARK = '#3b3431', PARK = [0.96, 0.28], POST = [0.3, -0.95], LANE = [-0.27, 0.96], YARD = [-0.96, -0.27];
const FLOORS = [4.9, 8, 11.2];
const flats = (to, near, at, more = [], stairs = []) => [
  { kind: 'rows', to, near, wall: BRICK, brick: 1, foot: 3.5, frame: WHITE, rows: FLOORS.map((y) => ({ y, w: 1.3, h: 1.4, bars: 1, cross: 1, at })) },
  { kind: 'patch', to, near, at: [[0, null, -1.8, 3.5, SLAB, 0.03], ...[0.95, 2.2].map((y) => [0, null, y, y + 0.03, '#85847f', 0.035]), ...more,
    ...stairs.flatMap(([m, top]) => [[m - 0.65, m + 0.65, 3.5, 12.3, WHITE, 0.05], ...[3.7, 4.8, 6.6, 7.7, 9.5, 10.6].map((y) => [m - 0.5, m + 0.5, y, y + 1, null, 0.07, 1]), [m - 0.7, m + 0.7, -0.6, top, DARK, 0.06]])] },
];
// `g`: how much higher the street is there.
const shop = (a, b, g = 0) => [[a, b, 0.5 + g, 2.8 + g / 2, DARK, 0.05], [a + 0.1, (a + b) / 2 - 0.04, 0.6 + g, 2.7 + g / 2, null, 0.07, 1], [(a + b) / 2 + 0.04, b - 0.1, 0.6 + g, 2.7 + g / 2, null, 0.07, 1]];
const grille = (a, b, y) => [[a, b, y - 0.4, 3.1, '#1f1a19', 0.05], ...every(5, a, (b - a - 0.06) / 4).map((u) => [u, u + 0.06, y, 3.1, RUST, 0.08]), ...every(6, y, (3.05 - y) / 5).map((v) => [a, b, v, v + 0.05, RUST, 0.09])];
const garage = (a) => [[a, a + 2.4, 0.4, 3.25, '#6d6b66', 0.045], [a + 0.15, a + 2.25, 0.4, 3.15, '#b5b3ac', 0.06], [a + 1.18, a + 1.22, 0.4, 3.15, '#7d7b75', 0.07]];
/** Balconies over one another, each with a glazed door and a window behind it; `hues`: { floor: colour of its front, or null for bars }. */
const stack = (to, near, m, w, hues) => Object.entries(hues).flatMap(([i, front]) => { const y = FLOORS[i] - 1.1; return [{ kind: 'balcony', to, near, hex: '#8f918f', k: 1, w, m, y, front },
  { kind: 'patch', to, near, at: [[m - 1.3, m + 1.35, y, y + 2.15, WHITE, 0.05], [m - 1.2, m - 0.4, y + 0.1, y + 2.05, null, 0.07, 1], [m - 0.25, m + 1.25, y + 0.75, y + 2.05, null, 0.07, 1]] }]; });
const E = [-281.85, 30.7], S = [-291.2, 6.65], NORTH = [-293.65, 48.35], W1 = [-296, 32.85], N1 = [-300.8, 16.5], W2 = [-307.8, 7.95];

// The red house: a grey pane from the floor up beside each wide one, moved a little to and fro from floor to floor.
const NAVY = '#262c40', RED = '#6a392e', STEEL = '#6b6f70', L3 = [4.3, 7.05, 9.8];
const student = (to, near, n, first, step, up, more = []) => [{ kind: 'rows', to, near, wall: RED, frame: STEEL, rows: L3.map((y, k) => ({ y: y + up + 0.25, w: 1.35, h: 1.45, cross: 1, at: every(n, first + [0.35, 0, 0.25][k], step) })) },
  { kind: 'patch', to, near, at: [...L3.flatMap((y, k) => every(n, first + [0.35, 0, 0.25][k], step).flatMap((m) => [[m - 1.2, m - 0.72, y + up - 1.15, y + up + 1, STEEL, 0.04], [m - 1.14, m - 0.78, y + up - 1.05, y + up + 0.92, null, 0.06, 1], [m - 1.2, m - 0.72, y + up - 0.2, y + up - 0.15, '#c4c6c5', 0.1]])), ...more] },
  { kind: 'sunshade', to, near, hex: '#3d4145' }];
const small = (m, y, w = 0.8, h = 1) => [[m - w / 2, m + w / 2, y, y + h, STEEL, 0.04], [m - w / 2 + 0.08, m + w / 2 - 0.08, y + 0.08, y + h - 0.08, null, 0.06, 1]];
const wood = (m, y) => [[m - 0.65, m + 0.65, y, y + 2.5, STEEL, 0.04], [m - 0.5, m + 0.5, y, y + 2.35, '#8a5a34', 0.06]];

export const LOOKS = {
  kronFlats: { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, shut: 1, hall: 4, dormers: 0, lights: 0, roof: 'hipped', wings: 1, pitch: 0.42, eaves: 0.4, felt: '#735850', art: from(1.2, [
    ...flats(PARK, E, [1.4, 4.5, 7.4, 10.3, 12.9, 15.6, 20.8, 23.4, 26, 28.6, 34.7, 38.3], [...shop(7.2, 10.8), ...shop(13.6, 16.2), ...shop(20.4, 23.4, 0.2), ...shop(25.6, 29, 0.5), [34.1, 35.5, 1.7, 2.8, WHITE, 0.05], [34.2, 35.4, 1.8, 2.7, null, 0.07, 1], ...grille(37.9, 40.3, 1.25)], [[18.2, 2.7], [31.1, 3.2]]),
    ...flats(LANE, NORTH, [5.2, 8.6], [...grille(0.1, 2.5, 1.2), ...[3.3, 6.4, 9.5].flatMap(garage)]),
    ...flats(POST, S, every(12, 1.7, 2.52), [...shop(2, 4.6), ...shop(5.6, 8.2), ...shop(9.2, 11.8), [16, 18, -0.8, 3.2, '#8a8883', 0.12], [16.35, 17.65, -0.8, 2.6, DARK, 0.14], ...shop(19.6, 22.6), ...shop(27.6, 31)]),
    ...flats(YARD, W1, [2.4, 5.4, 12.2, 15.4, 22, 25.4]), ...stack(YARD, W1, 8.8, 3.4, { 0: null, 1: WHITE, 2: WHITE }), ...stack(YARD, W1, 18.7, 3.4, { 0: null, 1: null, 2: '#8fb0b8' }),
    ...flats([-0.29, 0.96], N1, every(7, 1.7, 2.45)), ...flats(YARD, W2, [3, 9.4]), ...stack(YARD, W2, 6.2, 4.6, { 1: '#3f5f96', 2: null }),
    { kind: 'strips', to: PARK, near: E, hex: '#8a5a48', at: [[22.3, 27.1]], back: 0.7, y: 0.25, h: 1.6, deep: 2.6 }]) },
  // The low pavilion in the yard: dark blue boards, one long pane towards the street, an open porch at its left end.
  kronPavilion: { style: MODERN, walls: [NAVY], plain: 1, blind: 1, hall: 1, roof: 'flat', felt: '#4b4e52', noPlant: 1, art: [{ kind: 'patch', to: [-0.25, -0.97], at: [
    [0.3, 3.9, 0.1, 3.1, '#0f1116', 0.03], [0.5, 1.4, 0.3, 2.6, '#8d9187', 0.05], [2, 3.1, 0.1, 2.4, '#262c40', 0.05], [4.2, 12.7, 0.75, 2.75, '#15181f', 0.03], ...every(5, 4.3, 1.68).map((u) => [u, u + 1.6, 0.85, 2.65, null, 0.05, 1]), [13, 15.1, 0.1, 2.6, '#17181a', 0.03]] }] },
  kronRed: { style: MODERN, walls: [RED], plain: 1, shut: 1, hall: 3, roof: 'flat', felt: '#c9ccca', noPlant: 1, yard: RED, art: [
    ...from(3.2, [...student([0.31, -0.95], [-270.05, 66.45], 7, 2, 3.3, 0, [...[2, 5.3, 8.6].flatMap((m) => small(m, 0.6)), ...wood(12, 0), ...small(15.2, 0.8, 0.8, 1.2), ...wood(18.4, 0.25)]),
      ...student([0.27, -0.96], [-248.4, 72.95], 6, 2.2, 3.35, 0, [...[3, 6.4].flatMap((m) => small(m, 1.2)), ...small(13, 1.3), ...small(14.4, 1.3), ...wood(17.6, 0.5)])]),
    ...from(4.6, student([-0.96, -0.28], [-285, 75.1], 7, 2.6, 3.4, 1.4, [...every(6, 2.6, 3.4).flatMap((m) => small(m, 2.2, 1.3, 1.3)), ...wood(23.6, 0.2)]))] },
};

/** [x east, y north, look, height in metres, 2 to use it even so]. The heights bring the eaves to the roof edges of the city's base map. */
const HOUSES = [[-285, 25, 'kronFlats', 12.3, 2], [-316, 12, 'kronPavilion', 3.7, 2], [-275, 75, 'kronRed', 7.95, 2]];
export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
