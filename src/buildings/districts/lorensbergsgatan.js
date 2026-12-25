// Between Avenyn and Södra Vägen, from Vasagatan to Engelbrektsgatan: the two mirrored palaces of 1882, the low houses behind them, the car park with offices, the old courthouse and its neighbours. Fronts are read
// off photos and drawings in the city museum's report of 2022, roofs off the aerial photo of 2025: docs/reference/lorensbergsgatan.md, also for what is a guess. Metres along a wall count from its left end, seen from the street.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const AVENYN = [-0.79, -0.61], LANE = [0.79, 0.61], NORTH = [-0.61, 0.79], SOUTH = [0.61, -0.79], ROAD = [0.68, 0.73]; // the sides: towards Avenyn, Lorensbergsgatan from the west (its east side looks to Avenyn too), the cross streets, Södra Vägen
const evenly = (L, n) => Array.from({ length: n }, (_, i) => +(((i + 0.5) * L) / n).toFixed(2));
const COPPER = '#93bfac', GRAVEL = '#8a8781', IRON = '#2b2d2e';

// The palaces: four windows, a middle bay of three that stands forward, four windows. `x`: middles of the three walls.
const CREAM = '#ddd3bd', TRIM = '#ece4d2', REDDISH = '#6b4a40';
const wing = (near, at) => [
  { kind: 'rows', to: AVENYN, near, min: 6, wall: CREAM, foot: 4.3, frame: REDDISH, rows: [{ y: 6.95, w: 1.05, h: 2.35, at, trim: [TRIM, 0.16], head: 1, sill: TRIM }, { y: 10.6, w: 1.05, h: 2.1, at, trim: [TRIM, 0.16], sill: TRIM }, { y: 14.05, w: 1.05, h: 1.75, at, trim: [TRIM, 0.14] }],
    ledges: [[4.3, 0.3, 0.25, TRIM], [5.2, 0.14, 0.1, TRIM], [8.75, 0.25, 0.2, TRIM], [12.95, 0.12, 0.1, TRIM]] },
  { kind: 'medals', to: AVENYN, near, min: 6, hex: TRIM, field: '#cfc3aa', at, y: 12.3, r: 0.36 },
  { kind: 'patch', to: AVENYN, near, min: 6, at: at.slice(0, -1).map((m, i) => (m + at[i + 1]) / 2).flatMap((m) => [[m - 0.17, m + 0.17, 5.4, 8.7, TRIM, 0.09], [m - 0.15, m + 0.15, 9.05, 12.9, TRIM, 0.08], [m - 0.15, m + 0.15, 13.1, 15.6, TRIM, 0.08]]) },
  { kind: 'brackets', to: AVENYN, near, min: 6, hex: TRIM, dark: CREAM, every: 0.62, h: 0.42 }];
const palace = (sheet, left, mid, right, boxes) => ({ style: STONE, walls: [CREAM], seed: 85, dormers: 0, hall: 4, sober: 1, eaves: 0, foot: [4.3, '#d9ceb8'], sheet, roof: 'gambrel', pitch: 0.55, yard: '#e8e5dd', art: [
  ...wing(left, [1.05, 2.95, 4.85, 6.7]), ...wing(right, [0.95, 2.85, 4.75, 6.65]),
  { kind: 'rows', to: AVENYN, near: mid, min: 6, wall: CREAM, foot: 4.3, frame: REDDISH, rows: [6.95, 10.6, 14.05].map((y, i) => ({ y, w: 1.15, h: [2.5, 2.4, 2][i], arch: i === 1 ? 1 : 0, at: [1.35, 3.5, 5.65], trim: [TRIM, 0.18] })), ledges: [[4.3, 0.3, 0.25, TRIM], [8.75, 0.25, 0.2, TRIM], [12.95, 0.12, 0.1, TRIM]] },
  { kind: 'patch', to: AVENYN, near: mid, min: 6, at: [0.25, 2.42, 4.58, 6.75].flatMap((m) => [[m - 0.2, m + 0.2, 5.2, 8.7, TRIM, 0.14], [m - 0.2, m + 0.2, 9.05, 12.9, TRIM, 0.14], [m - 0.2, m + 0.2, 13.1, 15.8, TRIM, 0.14]]) },
  { kind: 'brackets', to: AVENYN, near: mid, min: 6, hex: TRIM, dark: CREAM, every: 0.62, h: 0.42 },
  { kind: 'bow', to: AVENYN, near: mid, min: 6, hex: TRIM, ring: '#cdbfa3', at: [9.05, 12.75], m: 3.5, w: 4.7, out: 1.25 }, { kind: 'bow', to: AVENYN, near: mid, min: 6, hex: TRIM, ring: '#cdbfa3', at: [5.25], m: 3.5, w: 6.4, out: 1.3 },
  { kind: 'atlantes', to: AVENYN, near: mid, min: 6, hex: TRIM, at: [0.7, 2.6, 4.4, 6.3], y: 4.65 },
  { kind: 'crown', to: AVENYN, near: mid, min: 6, hex: TRIM, sheet, frame: REDDISH, up: 0.25, rise: 5.4, deep: 6.5 },
  ...[left, right].map((near) => ({ kind: 'strips', to: AVENYN, near, min: 6, hex: sheet, back: -0.25, y: 0.1, h: boxes, deep: 2.5, at: [[1.4, 2.5], [5.2, 6.3]] })),
  // The roof lies over the middle bay, 1.4 m before these walls, so they reach that much above the cornice: the foot of the mansard, in its sheet.
  ...[left, right].map((near) => ({ kind: 'patch', to: AVENYN, near, min: 6, at: [[0, null, 16.5, 18.2, sheet]] }))] });

// 1964: white slabs of ceramic, windows in thick white frames, everything black at the pavement.
const slabs = (to, more) => ({ kind: 'tiled', to, wall: '#d5d5d3', joint: '#6f7070', d: 0.7, foot: 3.7, casing: '#dededb', frame: '#6d4f3a', ...more });
const white = { style: LAMELLA, walls: ['#d5d5d3'], fresh: 1, plain: 1, roof: 'flat', foot: [3.7, '#212224'], noPlant: 1 };
const FIVE = [5.75, 8.8, 11.9, 15, 18.05], six = (at) => FIVE.map((y) => ({ y, w: 1.2, h: 1.45, at }));

// 1935: windows of three panes and of two take turns with balconies, every 25.4 m the same again.
const YELLOW = '#a59472', SLATE = '#54585d', RUST = '#74463a';
const brick = (to, wide, narrow, doors, more) => [
  { kind: 'rows', to, min: 20, wall: YELLOW, brick: 1, foot: 3.9, frame: RUST, rows: [6.1, 9.1, 12.1, 15.2, 18.3].flatMap((y) => [{ y, w: 2.7, h: 1.5, bars: 3, cross: 1, at: wide }, { y, w: 1.4, h: 1.5, cross: 1, at: narrow }, { y: y - 0.25, w: 2.5, h: 2, bars: 3, cross: 1, at: doors }]), ...more },
  ...doors.flatMap((m) => [4.75, 7.75, 10.75, 13.85, 16.95].map((y) => ({ kind: 'balcony', to, min: 20, hex: IRON, y, w: 2.9, m })))];
const boxes = (to, L, min, step = 2.55) => ({ kind: 'strips', to, min, hex: '#8d9aa3', back: 0.7, y: 0.7, h: 1.25, deep: 2.2, at: evenly(L, Math.round(L / step)).map((m) => [m - 0.62, m + 0.62]) });
const along = (L, from) => [0, 25.4, 50.8].flatMap((o) => from.map((m) => m + o)).filter((m) => m < L - 1.6);

// The car park of 1967: ribs of white concrete before six open floors, closed at the ends; offices towards Kristinelundsgatan.
const PARK = 20.9, CONCRETE = '#a6a49e', RIBS = '#c9c9c3', PANEL = '#9d9285', ALU = '#5a5650';
const slots = (from, n) => Array.from({ length: 6 * n }, (_, i) => { const y = 3.6 + (i % 6) * 2.85, u = from + Math.floor(i / 6) * 0.85; return [u, u + 0.45, y, y + 1.9, '#3c3e40', 0.05]; });
const parked = (to, L, a, b, more) => [{ kind: 'patch', to, min: 30, at: [[0, L, 0, PARK, CONCRETE, 0.03], ...more] }, { kind: 'ribs', to, min: 30, hex: RIBS, dark: '#33363a', deck: '#8d8d88', a, b, y0: 3, y1: PARK - 0.4, floors: 6, every: 0.62 }];
// A strip of green copper on the deck along the offices, from `s0` to `s1` metres along that wall.
const strip = (s0, s1, d0, d1) => { const p = (s, d) => [603 + 0.795 * s + 0.607 * d, -792.1 + 0.607 * s - 0.795 * d]; return [...p(s0, d1), ...p(s1, d1), ...p(s1, d0), ...p(s0, d0)]; };
const onDeck = (ring) => ({ ring, h: PARK + 1.9, wall: COPPER, gable: COPPER, cap: COPPER, blind: 1, noPlant: 1 });

const PINK = '#c8a19c', ROSE = '#bd8a84', ASH = '#bfbdb2', SEVEN = [2.05, 5.6, 9.1, 12.7, 16.2, 19.8, 23.3], FIVES = SEVEN.slice(1, 6);

export const LOOKS = {
  lorensBlack: palace('#43454a', [508.85, -752.75], [512.2, -759.4], [518, -764.5], 1.15),
  lorensGreen: palace('#8b9a9b', [522.8, -770.75], [526.05, -777.55], [531.85, -782.5], 1.5),
  // The corner houses of the same row: no photo shows their fronts straight on.
  lorensVasa: { style: STONE, walls: ['#ddd0b3'], seed: 85, dormers: 1, hall: 5, foot: [4.3, '#cfc2a6'], sheet: '#4c5157', yard: '#d8b988', towers: [[490.6, -728, 2.9, 'dome', 1.2, 0, '#6d767c']] },
  lorensKristine: { style: STONE, walls: ['#ddd3bd'], seed: 85, dormers: 1, hall: 5, foot: [4.3, '#cfc5b0'], sheet: '#4c5157', yard: '#d8b988', towers: [[551, -806.6, 2.8, 'dome', 0.8, 0, '#5b6167'], [536.8, -788.4, 2.7, 'dome', 0.8, 0, '#5b6167']] },
  lorensWhite: { ...white, cap: '#93bfac', deck: ['#a3c7b8'], set: [3, 1.6, '#9cc3b2'], art: [slabs(LANE, { rows: six([2.6, 5, 7.4, 9.8]) }), { kind: 'patch', to: LANE, min: 10, at: [0.8, 4.4, 8, 11.6].map((a) => [a, a + 3.2, 0.35, 3.1, undefined, 0.06, 1]) }, slabs(NORTH, { rows: six([3.4, 6, 8.6, 11.2, 13.8, 16.4]) })] },
  lorensWhiteLow: { ...white, cap: '#c9cac8', deck: ['#c2c2bf'], art: [slabs(LANE, { min: 10, rows: [5.8, 9.1].map((y) => ({ y, w: 0.85, h: 1.45, at: Array.from({ length: 8 }, (_, i) => 4.4 + i * 1.25) })) })] },
  // One floor of 1974: rough-cast fields under strips of glass brick, a door and a garage. Its base is the yard's, 1.05 m above the pavement.
  lorensLow: { style: LAMELLA, walls: ['#a9a8a4'], blind: 1, gable: '#a9a8a4', plain: 1, hall: 1, shut: 1, noPlant: 1, roof: 'flat', cap: '#3a3f44', deck: ['#6f6b64'], art: [{ kind: 'patch', to: LANE, min: 20, at: [
    [0, 24.2, -1.5, 0, '#8c8b86', 0.04], [1.2, 5.9, 0, 3.05, '#868586'], [1.9, 3.4, -1.2, 1.15, '#75797c', 0.07], ...[7, 11.3, 15.6].flatMap((a) => [[a, a + 3.5, 0, 2.1, '#868586'], [a, a + 3.5, 2.25, 2.95, '#a89a72', 0.04]]), [19.7, 23.7, -1.2, 2.25, '#8b8c8b', 0.06]] }] },
  // 1981: a crooked mansard of blue-grey sheet, two bays under it.
  lorensBank: { style: LAMELLA, walls: ['#b4b2ad'], plain: 1, dormers: 0, hall: 3, shut: 1, roof: 'gambrel', pitch: 0.62, sheet: '#8fa3ad', art: [
    { kind: 'rows', to: LANE, min: 15, wall: '#b4b2ad', frame: '#8e8f89', rows: [6.85, 9.5].flatMap((y) => [{ y, w: 1.15, h: 1.55, cross: 1, at: [1.2, 9.7, 12.7, 21.2] }, { y: y - 0.15, w: 0.95, h: 1.9, bars: 1, cross: 1, at: [2.7, 19.7] }]).concat({ y: 2.5, w: 1.15, h: 1.7, cross: 1, at: [1.2, 2.7, 4.6, 6.2, 16.4, 18, 19.8, 21.3] }), ledges: [[10.65, 0.3, 0.12, '#dad9d5']] },
    { kind: 'patch', to: LANE, min: 15, at: [[0, 22.4, -0.5, 0.95, '#8b7b70', 0.05], [0, 22.4, 3.75, 4.35, '#dddcd8', 0.05], [0, 0.4, 0.95, 10.6, '#dddcd8', 0.05], [22, 22.4, 0.95, 10.6, '#dddcd8', 0.05], [7.7, 14.8, -0.8, 3, '#1f2224', 0.06], [7.9, 14.6, -0.4, 2.3, undefined, 0.07, 1]] },
    { kind: 'bayed', to: LANE, min: 15, smooth: 1, hex: '#bcbab5', frame: '#8e8f89', lid: '#8fa3ad', bays: [[5.4, 8.6, 2], [13.8, 17, 2]], out: 0.7 }, { kind: 'strips', to: LANE, min: 15, hex: '#7f949f', at: [[1.7, 4.4], [18, 20.7]], y: 0.4, h: 1.7, back: 0.7, deep: 2.4 }] },
  lorensYard: { style: LAMELLA, walls: ['#d8cfc0'], plain: 1, dormers: 0, hall: 1, noPlant: 1, sheet: '#a8564b', pitch: 0.3 },
  lorensBeige: { style: STONE, walls: ['#cdb990'], seed: 85, dormers: 0, hall: 4, foot: [4.2, '#bfab86'], sheet: '#5f666b', yard: '#d5cbb5', art: [[LANE, 28.5, 12], [SOUTH, 16.9, 7]].flatMap(([to, L, n]) => [{ kind: 'rows', to, min: 15, wall: '#cdb990', foot: 4.2, frame: '#5a4a3c', rows: [
    { y: 5.95, w: 1.05, h: 2, at: evenly(L, n), trim: ['#dccba4', 0.16], head: 1 }, { y: 9.2, w: 1.05, h: 2, at: evenly(L, n), trim: ['#dccba4', 0.16], head: 1 }, { y: 12.4, w: 1.05, h: 1.75, at: evenly(L, n), trim: ['#dccba4', 0.14] }], ledges: [[4.2, 0.28, 0.2, '#dccba4'], [11, 0.14, 0.1, '#dccba4']] },
    { kind: 'brackets', to, min: 15, hex: '#dccba4', dark: '#b7a37d', every: 0.7, h: 0.35 }]) },
  lorensPark: { style: LAMELLA, walls: [CONCRETE], blind: 1, gable: CONCRETE, plain: 1, shut: 1, roof: 'flat', cap: '#8f9a92', deck: ['#6b6f6c'], board: 0.4, tower: [onDeck(strip(2, 29, 1.5, 8)), onDeck(strip(30.5, 49, 2.5, 7.5))], art: [
    ...parked(ROAD, 37, 4.6, 29, [...slots(0.9, 4), ...slots(29.6, 4), [0.6, 33.2, -0.8, 2.7, '#2b2e2c', 0.06], ...evenly(32, 8).map((m) => [m - 0.9, m + 2.3, -0.1, 2.5, undefined, 0.08, 1]), [0.6, 33.2, 2.7, 3, '#d3d3cd', 0.2]]), ...parked(AVENYN, 45, 13, 44.4, [[0, 6.4, 0, PARK, PANEL, 0.04], ...slots(9.2, 1), [13, 44.4, -0.8, 2.6, '#55575a', 0.05], ...[14, 18, 22, 26].map((m) => [m, m + 3.2, 0.5, 2.3, undefined, 0.07, 1]), [31, 37, -0.8, 2.5, '#17181a', 0.07], [38, 44, -0.8, 2.5, '#17181a', 0.07]]),
    { kind: 'ribbon', to: NORTH, min: 40, panel: PANEL, foot: 0, a: 3, b: 54, at: [5.7, 8.9, 12.1, 15.3, 18.5], h: 1.7, every: 1.55, frame: ALU },
    { kind: 'patch', to: NORTH, min: 40, at: [[0, 54.4, -0.8, 3.6, '#25282a', 0.07], ...evenly(48, 10).map((m) => [m + 3.4, m + 4.6, -0.3, 3, undefined, 0.09, 1]), [2.6, 54.4, 3.6, 4.2, '#7f8f96', 2.2], ...evenly(48, 8).map((m) => [m + 2.9, m + 3.4, -0.8, 3.6, '#c3beb4', 0.6]),
      ...[5.7, 8.9, 12.1, 15.3, 18.5].flatMap((y) => [[3.4, 5.8, y - 1.1, y + 1.1, '#d9d9d5', 0.7], [3.6, 5.6, y - 0.8, y + 0.9, undefined, 0.72, 1]])] }] },
  // Behind the car park: a round terrace, a wide shed of 1987.
  lorensTerrace: { style: LAMELLA, walls: ['#9b9a95'], blind: 1, gable: '#9b9a95', plain: 1, hall: 1, shut: 1, noPlant: 1, roof: 'flat', cap: '#8a9298', deck: ['#8f959a'] },
  lorensShed: { style: LAMELLA, walls: ['#b7ab93'], brick: 1, plain: 1, dormers: 0, hall: 1, noPlant: 1, roof: 'gabled', pitch: 0.12, sheet: '#b9b5a4' },
  lorensGravel: { style: LAMELLA, walls: [PANEL], plain: 1, dormers: 0, hall: 4, shut: 1, roof: 'gabled', pitch: 0.58, sheet: '#565b5e', art: [
    { kind: 'ribbon', to: AVENYN, min: 12, panel: '#9d9080', foot: 4.2, a: 0.4, b: 15.6, at: [5.7, 8.95, 12.2], h: 1.75, every: 1.52, frame: '#aeb0ae', post: ['#a09c95', 1.52], blind: '#33489a', blinds: [[2, 3, 5], [2, 8, 10], [1, 3, 5], [1, 7, 8]] },
    { kind: 'shops', to: AVENYN, min: 12, glass: 1, wall: '#6f6861', top: 4.2, frame: '#2d2f30', head: 2.8, stone: '#77736d', at: [[0.7, 3, 1], [3.7, 5.9, 1], [6.5, 7.9], [8.2, 9.6], [9.9, 11.2], [11.5, 12.6]] }, { kind: 'patch', to: AVENYN, min: 12, at: [[13.1, 15.8, -0.6, 3.1, '#8f9293', 0.08], [0, null, 13.3, 13.55, COPPER, 0.18]] }] },
  lorensBand: { style: LAMELLA, walls: ['#aaa399'], plain: 1, hall: 4, shut: 1, roof: 'flat', cap: '#8f9296', deck: ['#97907f'], board: 0.3, art: [
    { kind: 'ribbon', to: AVENYN, min: 12, panel: '#aaa399', foot: 4.5, a: 0.7, b: 16.3, at: [6.6, 10.15, 13.7], h: 1.75, every: 1.12, frame: '#4a3f38', gap: 0.3 },
    { kind: 'shops', to: AVENYN, min: 12, glass: 1, wall: '#26272a', top: 4.4, frame: '#1c1d1f', head: 3, stone: '#1f2022', at: [[1.2, 2.6, 1], [6.2, 8.6], [8.9, 11.2], [11.5, 13.8]], band: [4.35, 4.55, COPPER] }] },
  lorensYellow: { style: LAMELLA, walls: [YELLOW], brick: 1, plain: 1, dormers: 0, hall: 6, roof: 'hipped', pitch: 0.5, sheet: '#8d9aa3', foot: [3.9, SLATE], art: [
    ...brick(SOUTH, along(75.1, [3.1, 13.6, 23.9]), along(75.1, [10.2, 16.8]), along(75.1, [6.9, 20])), ...brick(ROAD, [2.1, 12.5, 22.9, 29], [9.3, 15.8], [6, 19.2]),
    { kind: 'rows', to: AVENYN, near: [671.8, -882.5], min: 10, wall: YELLOW, brick: 1, foot: 3.9, frame: RUST, rows: [6.1, 9.1, 12.1, 15.2, 18.3].map((y) => ({ y, w: 1.4, h: 1.5, cross: 1, at: [2.2, 5.3, 8.4] })) },
    { kind: 'roundbay', to: [-0.08, -1], min: 2, laid: 1, hex: YELLOW, frame: '#8d3f34', stone: '#8a7a5e', sheet: '#8d9aa3', m: 1.2, w: 4, out: 1.3, from: 1.2, upto: 5.9 }, boxes(SOUTH, 75.1, 40), boxes(ROAD, 31.1, 25)] },
  lorensYellowLow: { style: LAMELLA, walls: [YELLOW], brick: 1, plain: 1, dormers: 0, hall: 4, roof: 'gabled', pitch: 0.35, sheet: '#74706a', art: [
    { kind: 'rows', to: AVENYN, min: 20, wall: YELLOW, brick: 1, frame: '#4d4038', rows: [3, 6, 9, 12].flatMap((y) => [{ y, w: 2.6, h: 1.5, bars: 3, cross: 1, at: [2.2, 9, 15.8, 22.6] }, { y, w: 1.3, h: 1.5, cross: 1, at: [5.6, 12.4, 19.2, 26.6] }]) }, { kind: 'patch', to: AVENYN, min: 20, at: [[0, 29.5, -0.6, 1.3, SLATE, 0.05]] }] },
  // The old courthouse of 1887: pink plaster cut like granite, a balcony with urns, a stone floor of 1952 on top.
  lorensCourt: { style: STONE, walls: [ASH], seed: 85, dormers: 0, hall: 4, shut: 1, sober: 1, roof: 'gabled', pitch: 0.28, sheet: '#7f868c', yard: '#a8987a', art: [
    { kind: 'rows', to: ROAD, min: 20, wall: ASH, foot: 8.9, frame: '#d8d8d2', rows: [{ y: 11, w: 1.15, h: 2.1, at: SEVEN, trim: [ROSE, 0.2], head: 1 }, { y: 14.45, w: 1.25, h: 1.75, at: SEVEN, trim: ['#a9aaa8', 0.14] }], ledges: [[12.75, 0.18, 0.12, ROSE], [16.3, 0.25, 0.25, '#77756d'], [16.55, 0.3, 0.5, '#5f5e59']] },
    { kind: 'rows', to: ROAD, min: 20, wall: PINK, top: 8.9, frame: '#d8d8d2', rows: [...FIVES.map((m) => ({ y: 3.3, w: 1.25, h: 2, at: [m], trim: [ROSE, 0.22], head: m, sill: ROSE })), { y: 7.2, w: 1.2, h: 1.65, at: SEVEN, trim: [ROSE, 0.2], sill: ROSE }], ledges: [[5.55, 0.28, 0.16, ROSE], [8.55, 0.35, 0.22, ROSE]] },
    { kind: 'patch', to: ROAD, min: 20, at: [[3.5, 21.9, -0.5, 1.2, '#8f8780', 0.09], ...[1.4, 1.95, 2.5, 3.05, 3.6, 4.15, 6.4, 6.95, 7.5, 8.05].map((y) => [0, 25.4, y, y + 0.045, '#a87871', 0.033])] },
    ...[SEVEN[0], SEVEN[6]].map((m) => ({ kind: 'gateway', to: ROAD, min: 20, hex: '#3a2a22', stone: ROSE, m, r: 1.05, y: 2.4 })), { kind: 'balustrade', to: ROAD, min: 20, hex: '#cfa49e', urn: '#7fa895', a: 3.3, b: 22.1, y: 9.3, at: [3.55, 7.35, 10.9, 14.45, 18, 21.85] }] },
  // 1966: smooth red-brown brick between long bands of windows; the floor on top stands back.
  lorensDoctors: { style: MODERN, homes: 0, walls: ['#8f5a4b'], brick: 1, seed: 220, plain: 1, hall: 6, shut: 1, roof: 'flat', cap: '#c9ccca', set: [3, 2.4, '#d3d5d3'], yard: '#c4c0b8', foot: [3.6, '#1f2123'], art: [
    { kind: 'ribbon', to: ROAD, min: 20, panel: '#8f5a4b', brick: 1, foot: 3.7, a: 1.1, b: 24, at: [5.75, 9, 12.2, 15.35, 18.4], h: 1.35, every: 1, frame: '#1f2123', gap: 0.34 }, { kind: 'patch', to: ROAD, min: 20, at: [[9, 17, 3.35, 3.7, '#1c1d1f', 1.5]] }] },
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [520, -754, 'lorensBlack', 17.4, 2], [533, -772, 'lorensGreen', 17.4, 2], [496, -729, 'lorensVasa', 17.4, 2], [553, -802, 'lorensKristine', 17, 2], [515, -710, 'lorensWhite', 22.9, 2], [528, -724, 'lorensWhiteLow', 10.6, 2],
  [518, -735, 'lorensLow', 4.8, 2], [540, -740, 'lorensLow', 3.75, 2], [554, -756, 'lorensBank', 11.9, 2], [562, -775, 'lorensYard', 4.6, 2], [572, -782, 'lorensBeige', 15.9, 2], [641, -793, 'lorensPark', PARK, 2],
  [650, -821, 'lorensTerrace', 3.2, 2], [668, -813, 'lorensShed', 5.2, 2], [641, -830, 'lorensGravel', 14.5, 2], [651, -843, 'lorensBand', 16.5, 2], [725, -840, 'lorensYellow', 19.8, 2], [664, -862, 'lorensYellowLow', 14, 2],
  [682, -802, 'lorensCourt', 17.8, 2], [701, -817, 'lorensDoctors', 22.9, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
