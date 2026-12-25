// By the lawn at Näckrosen: the former court of appeal (1948), red-brown brick with next to no ornament under pale green copper, and the university library, a house of red brick (1951-54) beside a browner one
// with two pale bands (1982-85). From the photos in the Transport Administration's report on Västlänken, the city's base map and the aerial photo of 2025: docs/reference/liseberg-inside.md, also for what is a guess.
// Metres along a wall count from its left end, seen from outside. Heights: `T` is the roof edge, measured from the house's own zero (`base` in extrude.js).
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const every = (n, first, step) => Array.from({ length: n }, (_, i) => first + i * step);
const pairs = (at) => at.flatMap((m) => [m - 0.72, m + 0.72]);
const COPPER = '#9cc7b6', WHITE = '#dcdbd4';

// The court of appeal. Thin white frames flush with the wall.
const CLAY = '#a0694f', KERB = '#8d8a84', DOOR = '#4a2a24';
const CT = 8.3, HT = 10.9, LAWN = [-0.57, -0.82], STREET = [-0.82, 0.57], SE = [0.82, -0.57], NE = [0.57, 0.82];
const clay = (to, rows, more) => ({ kind: 'rows', to, wall: CLAY, brick: 1, foot: -5, frame: WHITE, rows, ...more });
const kerb = (to, y, more) => ({ kind: 'patch', to, at: [[0, null, -5, y, KERB, 0.04]], ...more });
/** Two floors with windows in pairs, as towards the lawn. */
const two = (at) => [{ y: CT - 1.55, w: 1, h: 1.6, bars: 1, cross: 1, at }, { y: CT - 4.65, w: 1, h: 1.6, bars: 1, cross: 1, at }];
const grid = (a, b, y0, y1, n, k, out) => [[a, b, y0, y1, WHITE, out], ...every(n, 0, 1).flatMap((i) => every(k, 0, 1).map((j) => { const w = (b - a - 0.08) / n, h = (y1 - y0 - 0.08) / k; return [a + 0.08 + i * w, a + (i + 1) * w, y0 + 0.08 + j * h, y0 + (j + 1) * h, null, out + 0.02, 1]; }))];
const STAIR = [...grid(0.5, 2.3, CT - 8.4, CT - 5.9, 2, 1, 0.05), ...grid(0.5, 2.3, CT - 5.6, CT - 2, 2, 3, 0.05)];
const BAY = [[20.6, 22.4, CT - 3.5, CT - 0.75, '#7d3b36', 0.7], ...every(3, 20.7, 0.56).map((u) => [u, u + 0.48, CT - 2.4, CT - 1, null, 0.72, 1]), [20.45, 22.55, CT - 0.75, CT - 0.55, COPPER, 0.85], [20.75, 22.25, CT - 0.55, CT - 0.3, COPPER, 0.55]];
const NARROW = [9.9, 14.2, 18.6, 23.1, 27.6]; // single windows, far apart
const APRON = NARROW.flatMap((m) => [[m - 0.5, m + 0.5, CT - 3.55, CT - 2.35, WHITE, 0.05], ...every(4, m - 0.42, 0.22).map((u) => [u, u + 0.14, CT - 3.45, CT - 2.5, '#b4aca1', 0.06])]);
const LEAF = [[1.2, 3.4, HT - 12.8, HT - 9.95, '#c9b9a4', 0.05], [1.3, 3.3, HT - 12.8, HT - 10.05, DOOR, 0.07], ...every(6, 1.4, 0.31).flatMap((u) => every(5, HT - 12.15, 0.4).map((y) => [u, u + 0.23, y, y + 0.3, '#6d4236', 0.085]))];
const SHIELDS = [[1.95, 2.65, HT - 8.6, HT - 7.7, '#3c5c96', 0.06], [2.05, 2.55, HT - 7.7, HT - 7.4, '#c6a35a', 0.06], ...every(5, 1, 0.55).map((u, i) => [u, u + 0.4, HT - 9.6, HT - 9.1, ['#e3ded2', '#3c5c96', '#e3ded2', '#8a3b34', '#e3ded2'][i], 0.06])];

// The library. Its older house: a ground floor of grey stone, two floors of brick; a dark glass joint to the newer one.
const RED = '#97563f', STONE = '#8b8886', BLACK = '#33383b', LT = 10.8, FRONT = [-0.91, -0.42], NORTH = [-0.41, 0.91], EAST = [0.91, 0.42], SOUTH = [0.41, -0.91];
const old = (to, at, ground, more) => [{ kind: 'rows', to, wall: RED, brick: 1, foot: LT - 7.95, frame: WHITE, rows: [{ y: LT - 2.6, w: 1.4, h: 1.7, cross: 1, at }, { y: LT - 6, w: 1.4, h: 1.7, cross: 1, at: more?.mid ?? at }, { y: LT - 8.95, w: 1.2, h: 1.2, cross: 1, at: ground }], ledges: [[LT - 0.22, 0.2, 0.3, BLACK]], ...more },
  { kind: 'patch', to, at: [[0, null, -5, LT - 9.6, STONE, 0.03], ...gaps(ground, 0.62).map(([a, b]) => [a, b, LT - 9.6, LT - 8.3, STONE, 0.03]), [0, null, LT - 8.3, LT - 7.95, STONE, 0.03]], ...more }];
/** What is left of a wall between the windows at `at`, each `half` wide to both sides. */
const gaps = (at, half) => [0, ...at.map((m) => m + half)].map((a, i) => [a, i < at.length ? at[i] - half : null]);
const AXES = every(11, 1.75, 3.48), rest = AXES.filter((_, i) => i !== 5), M = AXES[5];
const HALL = [[M - 2.1, M + 2.1, -1, LT - 4.7, BLACK, 1.2], [M - 2.5, M + 2.5, LT - 4.7, LT - 4.35, BLACK, 1.6], ...grid(M - 1.55, M + 1.55, -1, LT - 5.1, 4, 9, 1.22)];
const JOINT = [[39.2, null, -5, LT, BLACK, 0.04], ...every(4, LT - 9, 2.3).map((y) => [39.3, 40.1, y, y + 2, null, 0.06, 1])];

// The newer house: wide dark windows in bays of nearly six metres, a pale band over each floor.
const BROWN = '#85604f', BAND = '#d8c3ad', NT = 11.4;
const wide = (to, at, low, more) => [{ kind: 'rows', to, wall: BROWN, brick: 1, foot: -7, frame: '#4a3f3a', rows: [{ y: NT - 2.95, w: 4.3, h: 1.4, bars: 5, cross: 1, at, frame: '#cfc8bd' }, ...low.map((y) => ({ y, w: 4.4, h: 2.1, bars: 4, cross: 1, at }))],
  ledges: [[NT - 7.95, 0.28, 0.06, BAND], [NT - 0.12, 0.14, 0.08, BAND], [NT - 2.2, 0.24, 0.07, BAND], ...low.map((y) => [y + 1.08, 0.3, 0.09, BAND])], ...more }];

export const LOOKS = {
  nackCourt: { style: LAMELLA, walls: [CLAY], brick: 1, plain: 1, shut: 1, hall: 2, dormers: 0, lights: 0, fresh: 1, joined: [4.3, 0.62], tiles: 1, pitch: 0.62, sheet: COPPER, art: [
    clay(LAWN, [{ ...two([]).at(0), at: pairs([5.4, 9.4, 13.4, 17.4, 25.6]) }, { ...two([]).at(1), at: pairs([5.4, 9.4, 13.4, 17.4, 21.5, 25.6]) }, { y: CT - 7.4, w: 0.9, h: 0.7, bars: 1, cross: 1, at: [7.9] }], { min: 25 }), { kind: 'patch', to: LAWN, min: 25, at: [...STAIR, ...BAY] },
    clay(STREET, [{ y: CT - 1.65, w: 1, h: 1.4, bars: 1, cross: 1, at: NARROW }, { y: CT - 5.9, w: 1, h: 1.5, bars: 1, cross: 1, at: NARROW }, { y: CT - 8.9, w: 1.3, h: 1.3, cross: 1, at: [2, 6.5] }, { y: CT - 9, w: 1, h: 0.8, bars: 1, cross: 1, at: NARROW }], { min: 25 }), { kind: 'patch', to: STREET, min: 25, at: APRON }, kerb(STREET, CT - 10, { min: 25 }), kerb(LAWN, -0.2, { min: 25, at: [[2.4, 9, 0.2], [9, 16, 0.9], [16, 24, 1.3], [24, null, 1.65]].map(([a, b, y]) => [a, b, -5, y, KERB, 0.04]) }),
    clay(SE, two(pairs(every(9, 3, 4.1))), { min: 30 }), clay(NE, [...two(pairs(every(10, 3.8, 4.1))), { y: CT - 8.1, w: 1, h: 0.8, bars: 1, cross: 1, at: every(2, 28.4, 4.1) }], { min: 40 })] },
  // One storey higher, with a hall under the roof: tall windows; the entrance under the arms of the kingdom.
  nackCourtHall: { style: LAMELLA, walls: [CLAY], brick: 1, plain: 1, shut: 1, dormers: 0, lights: 0, fresh: 1, skirt: [1.4, 2.2], sheet: COPPER, art: [
    clay(LAWN, [{ y: HT - 3.4, w: 1.5, h: 3, at: every(5, 1.65, 2.8), trim: ['#cfc4b3', 0.1] }, { y: HT - 8.2, w: 1.5, h: 1.5, cross: 1, at: every(5, 1.65, 2.8) }, { y: HT - 10.75, w: 1.5, h: 1.3, cross: 1, at: every(3, 1.65, 2.8) }], { min: 12 }),
    clay(STREET, [{ y: HT - 3.4, w: 1.5, h: 3, at: [2.3, 5.1, 8], trim: ['#cfc4b3', 0.1] }], { min: 9 }), { kind: 'patch', to: STREET, min: 9, at: [...LEAF, ...SHIELDS, [6.9, 8.1, HT - 11.8, HT - 10.8, WHITE, 0.05], [6.98, 8.02, HT - 11.72, HT - 10.88, null, 0.07, 1], [6.75, 8.25, HT - 10.7, HT - 10.4, COPPER, 0.6], [7.1, 7.9, HT - 10.4, HT - 10.15, COPPER, 0.4]] }] },
  nackLibrary: { style: LAMELLA, walls: [RED], brick: 1, plain: 1, shut: 1, dormers: 0, lights: 0, fresh: 1, tiles: 1, pitch: 0.09, sheet: '#a3c4b5', art: [
    ...old(FRONT, AXES, AXES.filter((_, i) => i !== 5 && i < 9), { min: 35, mid: rest }), { kind: 'patch', to: FRONT, min: 35, at: [...HALL, ...JOINT] },
    ...old(NORTH, every(11, 1.9, 3.5), every(11, 1.9, 3.5), { min: 35 }), ...old(EAST, every(6, 1.8, 3.5), every(6, 1.8, 3.5), { min: 18 }), ...old(NORTH, every(4, 1.65, 3.5), [], { min: 12, near: [1115, -1274.7] }),
    ...old(EAST, [2.6, 6.4], [2.6, 6.4], { min: 9, near: [1118.8, -1301.2] }), ...old(EAST, [2.6, 6.5], [2.6, 6.5], { min: 9, near: [1106.8, -1273.3] }), ...old(SOUTH, [2.4, 6], [2.4, 6], { min: 9, near: [1121.7, -1294.9] }), ...old(SOUTH, [2.1], [2.1], { min: 4, near: [1128.1, -1291.9] })] },
  // The library's court under a glass roof.
  nackGlass: { style: MODERN, walls: ['#9aa3a4'], plain: 1, shut: 1, blind: 1, hall: 1, roof: 'flat', felt: '#a9b8bb', noPlant: 1 },
  nackAnnex: { style: MODERN, walls: [BROWN], brick: 1, plain: 1, shut: 1, hall: 3, roof: 'flat', cap: '#6f6a64', felt: '#6d6a6a', noPlant: 1, art: [
    ...wide(FRONT, every(6, 2.78, 5.85), [NT - 6.45], { min: 30 }), ...wide(EAST, every(6, 3.1, 5.9), [NT - 6.45, NT - 9.9], { min: 30 }), ...wide(SOUTH, every(4, 5, 6), [NT - 6.45], { min: 20 }), ...wide(SOUTH, [4.7], [NT - 6.45, NT - 9.9], { min: 8, near: [1130.6, -1340.3] }),
    { kind: 'ridge', to: FRONT, min: 30, hex: '#8db3a3', m: 15.9, w: 10, back: 15, deep: 10, rise: 2, y: 0.5, tip: 1 }, { kind: 'ridge', to: FRONT, min: 30, hex: '#8db3a3', m: 3.6, w: 7, back: 11, deep: 20, rise: 1, y: 0.8 }, { kind: 'ridge', to: FRONT, min: 30, hex: BLACK, m: 1, w: 4, back: 0.4, deep: 6, rise: 0.05, y: 1 }] },
};

/** [x east, y north, look, height in metres, 2 to use it even so]. The heights bring the eaves to the roof edges of the city's base map. */
const HOUSES = [[1020, -1250, 'nackCourt', CT, 2], [1003, -1239, 'nackCourtHall', HT, 2], [1078, -1290, 'nackLibrary', LT, 2], [1111, -1330, 'nackAnnex', NT, 2]];
/** Its point lies inside the outline of the library too, whose hole settlePostwar() doesn't see. */
const GLASS = [[1098, -1294, 'nackGlass', 4, 2]];
export function settle(buildings) { return settlePostwar(buildings, HOUSES) + settlePostwar(buildings.filter((b) => b.r.length === 1), GLASS); }
