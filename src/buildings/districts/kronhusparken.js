// Three houses round Kronhusparken: the block of flats of 1943 in yellow brick, the office of 1942 in granite slabs at Packhusplatsen, the red house for students of 2004.
// From the photos in the city's report of 2019 on the block, its base map and the aerial photo of 2025: docs/reference/kronhusparken-smedjegatan.md. Metres along a wall count from its left end, seen from the street.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const every = (n, first, step) => Array.from({ length: n }, (_, i) => first + i * step);
/** Heights from the pavement, `d` metres below the house's own zero. */
const from = (d, art) => art.map((a) => ({ drop: d, ...a }));

// The flats: three rows of single panes in thin white frames over a ground floor of smooth granite; at the stairs a strip of small panes all the way up.
const BRICK = '#a99f82', SLAB = '#9d9c97', WHITE = '#d9d6cb', RUST = '#4a3431', DARK = '#3b3431', PARK = [0.96, 0.28], POST = [0.3, -0.95], LANE = [-0.27, 0.96], YARD = [-0.96, -0.27];
const FLOORS = [4.9, 8, 11.2];
const flats = (to, near, at, more = [], stairs = []) => [
  { kind: 'rows', to, near, wall: BRICK, brick: 1, foot: 3.5, frame: WHITE, rows: FLOORS.map((y) => ({ y, w: 1.3, h: 1.4, bars: 1, cross: 1, at })) },
  { kind: 'patch', to, near, at: [[0, null, -1.8, 3.5, SLAB, 0.03], ...[0.95, 2.2].map((y) => [0, null, y, y + 0.03, '#85847f', 0.035]), ...more,
    ...stairs.flatMap((m) => [[m - 0.65, m + 0.65, 3.5, 12.3, WHITE, 0.05], ...[3.7, 4.8, 6.6, 7.7, 9.5, 10.6].map((y) => [m - 0.5, m + 0.5, y, y + 1, null, 0.07, 1]), [m - 0.7, m + 0.7, -0.6, 2.7, DARK, 0.06]])] },
];
const shop = (a, b) => [[a, b, 0.5, 2.8, DARK, 0.05], [a + 0.1, (a + b) / 2 - 0.04, 0.6, 2.7, null, 0.07, 1], [(a + b) / 2 + 0.04, b - 0.1, 0.6, 2.7, null, 0.07, 1]];
const grille = (a, b, y) => [[a, b, y, 3.1, '#1f1a19', 0.05], ...every(5, a, (b - a - 0.06) / 4).map((u) => [u, u + 0.06, y, 3.1, RUST, 0.08]), ...every(6, y, (3.05 - y) / 5).map((v) => [a, b, v, v + 0.05, RUST, 0.09])];
const garage = (a) => [[a, a + 2.4, 0.4, 2.9, '#6d6b66', 0.045], [a + 0.15, a + 2.25, 0.4, 2.8, '#b5b3ac', 0.06], [a + 1.18, a + 1.22, 0.4, 2.8, '#7d7b75', 0.07]];
const rail = (to, near, m, w, y, hex) => ({ kind: 'balcony', to, near, hex, k: 1, w, m, y });
const front = (to, near, m, w, y, hex) => ({ kind: 'patch', to, near, at: [[m - w / 2 - 0.02, m + w / 2 + 0.02, y + 0.1, y + 0.95, hex, 1.13]] });
const stack = (to, near, m, w, hues) => hues.flatMap((hex, i) => [rail(to, near, m, w, FLOORS[i] - 1.1, '#8f918f'), ...(hex ? [front(to, near, m, w, FLOORS[i] - 1.1, hex)] : [])]);
const E = [-281.85, 30.7], S = [-291.2, 6.65], NORTH = [-293.65, 48.35], W1 = [-296, 32.85], N1 = [-300.8, 16.5], W2 = [-307.8, 7.95];

// The office: pale grey slabs, flush windows without surrounds, a long narrow balcony with a carved front, a wide dark door.
const GREY = '#9b9b98', JOINT = '#83837f', FRAME = '#5b3a30', LIGHT = '#b3b2ac', RIVER = [-0.97, 0.24];
const slabs = (to, at, low, joints, more = []) => [{ kind: 'rows', to, min: 14, wall: GREY, frame: FRAME, rows: [{ y: 2.9, w: 1.55, h: 1.9, cross: 1, at: low, trim: [LIGHT, 0.16] }, ...[7.1, 10.4, 13.9, 17].map((y) => ({ y, w: 1.5, h: 1.5, cross: 1, at }))],
  ledges: [[5.2, 0.22, 0.1, LIGHT]] },
{ kind: 'patch', to, min: 14, at: [[0, null, -1.3, 1.1, '#8b8b88', 0.05], ...every(18, 1.55, 0.98).map((y) => [0, null, y, y + 0.02, JOINT, 0.026]), ...joints.map((u) => [u, u + 0.02, 1.1, 18.9, JOINT, 0.028]), ...more] }];
const TWELVE = every(12, 2.75, 2.98), FOUR = [2.8, 7, 10, 13.6];

// The red house: a grey pane from the floor up beside each wide one, moved a little to and fro from floor to floor.
const RED = '#6a3229', STEEL = '#6b6f70', L3 = [4.3, 7.05, 9.8];
const student = (to, near, n, first, step, up, more = []) => [{ kind: 'rows', to, near, wall: RED, frame: STEEL, rows: L3.map((y, k) => ({ y: y + up + 0.25, w: 1.35, h: 1.45, cross: 1, at: every(n, first + [0.35, 0, 0.25][k], step) })) },
  { kind: 'patch', to, near, at: [...L3.flatMap((y, k) => every(n, first + [0.35, 0, 0.25][k], step).flatMap((m) => [[m - 1.2, m - 0.72, y + up - 1.15, y + up + 1, STEEL, 0.04], [m - 1.14, m - 0.78, y + up - 1.05, y + up + 0.92, null, 0.06, 1], [m - 1.2, m - 0.72, y + up - 0.2, y + up - 0.15, '#c4c6c5', 0.1]])), ...more] },
  { kind: 'sunshade', to, near, hex: '#3d4145' }];
const small = (m, y, w = 0.8, h = 1) => [[m - w / 2, m + w / 2, y, y + h, STEEL, 0.04], [m - w / 2 + 0.08, m + w / 2 - 0.08, y + 0.08, y + h - 0.08, null, 0.06, 1]];
const wood = (m, y) => [[m - 0.65, m + 0.65, y, y + 2.5, STEEL, 0.04], [m - 0.5, m + 0.5, y, y + 2.35, '#8a5a34', 0.06]];

export const LOOKS = {
  kronFlats: { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, shut: 1, hall: 4, dormers: 0, lights: 0, wings: 1, pitch: 0.42, eaves: 0.7, felt: '#735850', art: from(1.2, [
    ...flats(PARK, E, [1.4, 4.5, 7.4, 10.3, 12.9, 15.6, 20.8, 23.4, 26, 28.6, 34.7, 38.3], [...shop(7.2, 10.8), ...shop(13.6, 16.2), ...shop(20.4, 23.4), ...shop(25.6, 29), [34.1, 35.5, 1.2, 2.3, WHITE, 0.05], [34.2, 35.4, 1.3, 2.2, null, 0.07, 1], ...grille(37.9, 40.3, 0.3)], [18.2, 31.1]),
    ...flats(LANE, NORTH, [5.2, 8.6], [...grille(0.1, 2.5, 0.3), ...[3.3, 6.4, 9.5].flatMap(garage)]),
    ...flats(POST, S, every(12, 1.7, 2.52), [...shop(2, 4.6), ...shop(5.6, 8.2), ...shop(9.2, 11.8), [16, 18, -0.8, 3.2, '#8a8883', 0.12], [16.35, 17.65, -0.8, 2.6, DARK, 0.14], ...shop(19.6, 22.6), ...shop(27.6, 31)]),
    ...flats(YARD, W1, [2.4, 5.4, 12.2, 15.4, 22, 25.4]), ...stack(YARD, W1, 8.8, 3.4, [null, WHITE, WHITE]), ...stack(YARD, W1, 18.7, 3.4, [null, null, '#8fb0b8']),
    ...flats([-0.29, 0.96], N1, every(7, 1.7, 2.45)), ...flats(YARD, W2, [3, 9.4]), ...stack(YARD, W2, 6.2, 5.6, [null, '#3f5f96', null]).filter((a) => a.y !== FLOORS[0] - 1.1),
    { kind: 'strips', to: PARK, near: E, hex: '#8a5a48', at: [[22.3, 27.1]], back: 0.7, y: 0.5, h: 1.5, deep: 2.6 }]) },
  kronOffice: { style: MODERN, walls: [GREY], plain: 1, shut: 1, hall: 5, dormers: 0, lights: 0, sheet: '#9ac4b2', pitch: 0.4, eaves: 0.6, art: from(0.5, [
    ...slabs(RIVER, TWELVE, [2.75, 5.73, 8.71, 11.69, 26.5, 29.6, 32.6, 35.6], every(13, 1.26, 2.98), [[1.6, 36.7, 8.5, 8.65, LIGHT, 0.75], [1.6, 36.7, 8.65, 9.45, LIGHT, 0.72], [16.6, 21.8, -0.5, 4.8, LIGHT, 0.14], [17.2, 21.2, -0.5, 4.2, '#2c2d2f', 0.16], [18, 20.4, -0.5, 3.4, '#7a4128', 0.18], [18.1, 19.15, 0.3, 3.3, null, 0.2, 1], [19.25, 20.3, 0.3, 3.3, null, 0.2, 1]]),
    ...slabs([-0.24, -0.97], FOUR, FOUR, [4.9, 8.5, 11.8], [[4.6, 5.2, 1.9, 4, LIGHT, 0.16], [11.5, 12.1, 1.9, 4, LIGHT, 0.16]]), ...slabs([0.27, 0.96], FOUR, FOUR, [4.9, 8.5, 11.8]), ...slabs([0.97, -0.24], TWELVE, TWELVE, every(13, 1.26, 2.98)),
    ...[7.1, 10.4, 13.9].map((y) => ({ kind: 'balcony', to: [0.97, -0.24], min: 30, hex: '#6b3a33', k: 1, w: 2, m: 20.6, y: y - 1.05 }))]) },
  kronRed: { style: MODERN, walls: [RED], plain: 1, shut: 1, hall: 3, roof: 'flat', felt: '#c9ccca', noPlant: 1, yard: RED, art: [
    ...from(3.2, [...student([0.31, -0.95], [-270.05, 66.45], 7, 2, 3.3, 0, [...[2, 5.3, 8.6].flatMap((m) => small(m, 0.6)), ...wood(12, -0.4), ...small(15.2, 0.8, 0.8, 1.2), ...wood(18.4, -0.2)]),
      ...student([0.27, -0.96], [-248.4, 72.95], 6, 2.2, 3.35, 0, [...[3, 6.4].flatMap((m) => small(m, 0.7)), ...small(13, 1.1), ...small(14.4, 1.1), ...wood(17.6, 0.1)])]),
    ...from(4.6, student([-0.96, -0.28], [-285, 75.1], 7, 2.6, 3.4, 1.4, [...every(6, 2.6, 3.4).flatMap((m) => small(m, 2.2, 1.3, 1.3)), ...wood(23.6, 0.2)]))] },
};

/** [x east, y north, look, height in metres, 2 to use it even so]. The heights bring the eaves to the roof edges of the city's base map. */
const HOUSES = [[-285, 25, 'kronFlats', 12.3, 2], [-330, 17, 'kronOffice', 19.8, 2], [-275, 75, 'kronRed', 7.95, 2]];
export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
