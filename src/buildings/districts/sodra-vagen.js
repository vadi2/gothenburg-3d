// Södra Vägen between Vasagatan and Kristinelundsgatan: the red brick block of the 1970s with sharp bays, yellow brick of the 1930s, a pale palace of the 1880s, and behind them two old houses on Lorensbergsgatan.
// The fronts on Södra Vägen are measured in the drawing on page 29 of the city museum's report of 2022, the other sides go by its street photos: docs/reference/lorensbergsgatan.md, also for what is a guess.
// Metres along a wall count from its left end, seen from the street.
import { LAMELLA, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const LANE = [-0.79, -0.61], VASA = [-0.63, 0.777], ROAD = [0.67, 0.74], KRISTINE = [0.6, -0.8]; // the way the walls face: Lorensbergsgatan, Vasagatan, Södra Vägen, Kristinelundsgatan
const run = (from, step, n) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(2));

// The 1970s: shops, a floor of narrow slots, then four floors of offices with a dark strip on top, or five of flats.
const RED = '#a8735a', DARK = '#2c2623', TILE = '#76605b', OFFICES = [8.1, 11.25, 14.4, 17.5], FLATS = [7.8, 10.4, 12.9, 15.5, 18];
const wall = (to, more, rows) => ({ kind: 'rows', to, wall: RED, brick: 1, frame: DARK, ...more, rows });
const slots = (L) => { const n = Math.floor((L - 0.8) / 1.17); return { y: 5, w: 0.62, h: 1.6, bars: 1, cross: 1, at: run((L - (n - 1) * 1.17) / 2, 1.17, n) }; };
const offices = (at) => [...OFFICES.map((y) => ({ y, w: 1.9, h: 1.8, bars: 3, cross: 1, at })), { y: 20.1, w: 2.1, h: 1.15, bars: 2, cross: 1, at }];
const shops = (at, w) => ({ y: 1.55, w, h: 2.3, bars: Math.round(w / 1.1), cross: 1, at });
const BAYS = [6.4, 13.6, 20.8, 28];
// The upper floors go out to a point over the corners that are cut off below; under each an arched window.
const corner = (to, L, out) => [
  wall(to, { min: 3.5, max: 6 }, [{ y: 1, w: 2.7, h: 1, bars: 3, cross: 1, arch: 1, at: [L / 2], trim: ['#8f5d48', 0.3] }]),
  { kind: 'jut', to, min: 3.5, max: 6, hex: RED, under: '#7b6458', frame: DARK, lid: TILE, at: [0], shape: [[0, 0], [L / 2, out], [L, 0]], y0: 6.2, y1: 20.95, rows: [...OFFICES.map((y) => [y, 1.8]), [20.1, 1.15]], faces: [[0.18, 0.84], [0.16, 0.82]] }];

// The 1930s: yellow brick with thin courses and round marks under the eaves, two granite doorways.
const YELLOW = '#a59472', RUST = '#4a3a33', GRANITE = '#8f8c86', SLATE = '#4c5055';
const NARROW = [6.7, 9.9, 13.1, 16.3], WIDE = [2.7, 20.4];

// The 1880s: pale grey plaster, windows between pilasters under small cornices.
const ASH = '#cbc6ba', PALE = '#dad6cb', GLAZED = '#4a4038';
const palace = (to, at) => ({ kind: 'rows', to, min: 15, wall: ASH, frame: GLAZED, rows: [
  { y: 3.4, w: 1.25, h: 2.2, at, trim: [PALE, 0.14] }, { y: 7.2, w: 1.2, h: 2.4, at, trim: [PALE, 0.22], head: 1, sill: PALE }, { y: 11.1, w: 1.2, h: 2.4, at, trim: [PALE, 0.2], head: 1, sill: PALE }, { y: 15.1, w: 1.25, h: 2, at, trim: [PALE, 0.16] }],
  ledges: [[1.45, 0.18, 0.14, PALE], [5.15, 0.3, 0.3, PALE], [5.75, 0.12, 0.12, PALE], [13.4, 0.28, 0.25, PALE], [17.2, 0.3, 0.4, PALE]] });
// Lines cut into the ground floor, only between the windows: over their stone frames they would flicker.
const grooves = (to, L, at) => ({ kind: 'patch', to, min: 15, at: run(1.7, 0.45, 7).flatMap((y) => [0, ...at].map((u, i) => [i ? u + 0.8 : 0, i < at.length ? at[i] - 0.8 : L, y, y + 0.045, '#aaa598', 0.045])) });
const EIGHT = [2.2, 5.1, 7.9, 10.7, 13.5, 16.3, 19.1, 22], SIDE = run(1.6, 2.8, 8);

// The corner of Kristinelundsgatan: red brick with pale stone round the windows, over a ground floor all of stone.
const CLAY = '#a8674d', STONEWORK = '#cdc7b8';
const clay = (to, L, n) => { const at = run(L / n / 2, L / n, n); return [
  { kind: 'rows', to, min: 15, wall: STONEWORK, top: 5, frame: GLAZED, rows: [{ y: 3.1, w: 1.25, h: 2.3, at, trim: ['#dbd6c9', 0.14] }], ledges: [[0.9, 0.16, 0.12, '#8d8b85'], [4.75, 0.3, 0.28, '#dbd6c9']] },
  { kind: 'rows', to, min: 15, wall: CLAY, brick: 1, foot: 5, frame: GLAZED, rows: [{ y: 7.4, w: 1.2, h: 2.3, at, trim: [STONEWORK, 0.24], head: 1, sill: STONEWORK }, { y: 11.8, w: 1.2, h: 2.2, at, trim: [STONEWORK, 0.24], head: 1, sill: STONEWORK }], ledges: [[9.45, 0.2, 0.14, STONEWORK], [14.3, 0.3, 0.35, STONEWORK]] }]; };

const old = { style: STONE, seed: 85, sober: 1 };
export const LOOKS = {
  sodraRed: { style: LAMELLA, walls: [RED], brick: 1, plain: 1, dormers: 0, hall: 7, shut: 1, roof: 'hipped', pitch: 0.62, tiles: 1, sheet: TILE, art: [
    wall(ROAD, { min: 30 }, [
      shops([12.9, 19.8, 26.7], 4), shops([9.3, 16.3, 23.2], 1.6), shops(run(33, 2.62, 6), 1.9), slots(47.2),
      ...FLATS.map((y) => ({ y, w: 1.75, h: 1.2, bars: 2, cross: 1, at: [1.95, ...BAYS.map((u) => u - 1.1)] })), ...offices(run(33, 2.62, 6))]),
    { kind: 'patch', to: ROAD, min: 30, at: [[0.6, 7.4, -0.3, 2.7, '#5f5a55', 0.04], ...[0.55, 1.1, 1.65, 2.2].map((y) => [0.6, 7.4, y, y + 0.04, '#474340', 0.05]), [3.5, 4.1, -0.3, 2.7, '#b9b4aa', 0.06]] },
    { kind: 'jut', to: ROAD, min: 30, hex: RED, under: '#7b6458', frame: DARK, lid: '#8b8078', at: BAYS, shape: [[0, 0], [2.7, 1.95], [3.9, 0]], y0: 5.95, y1: 23.4, deep: 3.4, rows: [7.6, 10.1, 12.7, 15.2, 17.8, 20.6].map((y) => [y, 1.55]), faces: [[0.3, 0.97], [0.05, 0.5]] },
    wall(VASA, { min: 20 }, [shops(run(1.9, 2.62, 10), 1.9), slots(27.3), ...offices(run(1.9, 2.62, 10))]),
    wall(LANE, { min: 14, max: 20 }, [shops([1.3, 3.9, 6.5, 9.1, 11.7, 14.2], 1.7), slots(15.5), ...offices([1.3, 3.9, 6.5, 9.1, 11.7, 14.2])]),
    ...corner([-1, 0.12], 4.33, 2.1), ...corner([0.02, 1], 4.5, 1.85)] },
  sodraLow: { style: LAMELLA, walls: [RED], brick: 1, plain: 1, hall: 2, shut: 1, roof: 'flat', cap: RED, board: 0.9, noPlant: 1, deck: ['#6d6a58'], art: [
    wall(LANE, { min: 20 }, [shops(run(2, 4.1, 6), 3), slots(24.3)])] },
  // Its middle floors stand out in sharp bays as well.
  sodraRedYard: { style: LAMELLA, walls: [RED], brick: 1, plain: 1, hall: 5, shut: 1, roof: 'flat', cap: RED, board: 0.5, noPlant: 1, deck: ['#8d8177'], art: [
    wall(LANE, { min: 8 }, [shops([2.3, 7.4], 3), { y: 5, w: 0.62, h: 1.6, bars: 1, cross: 1, at: run(0.95, 1.17, 8) }, ...[7.9, 10.5, 13.1].map((y) => ({ y, w: 1.7, h: 1.3, bars: 2, cross: 1, at: [1.6] }))]),
    { kind: 'jut', to: LANE, min: 8, hex: RED, under: '#7b6458', frame: DARK, lid: '#8d8177', at: [4.4], shape: [[0, 0], [2.7, 1.5], [3.9, 0]], y0: 6.2, y1: 15.4, rows: [7.8, 10.4, 13].map((y) => [y, 1.55]), faces: [[0.3, 0.97], [0.05, 0.5]] }] },
  sodraYellow: { style: LAMELLA, walls: [YELLOW], brick: 1, plain: 1, dormers: 0, hall: 6, shut: 1, roof: 'gabled', pitch: 0.62, span: 20, sheet: '#6a5550', sheetBy: { col: '#a8605a', at: [[592, 737]] }, art: [
    { kind: 'rows', to: ROAD, min: 18, wall: YELLOW, brick: 1, frame: RUST, rows: [
      ...[5.95, 9, 12.2, 15.5].flatMap((y, i) => [{ y, w: 2.1, h: 1.65, bars: 3, cross: 1, at: WIDE, trim: i < 2 ? ['#94835f', 0.12] : undefined }, { y, w: 1.4, h: 1.65, cross: 1, at: NARROW, trim: i < 2 ? ['#94835f', 0.12] : undefined }]),
      { y: 18.9, w: 2.1, h: 1.6, bars: 3, cross: 1, at: WIDE }, { y: 18.9, w: 1.4, h: 1.6, cross: 1, at: NARROW },
      { y: 2.05, w: 2, h: 2.9, cross: 1, at: [4.6, 7.2, 16.4, 18.9, 21.4] }], ledges: [[4.75, 0.25, 0.22, '#94835f'], [17.9, 0.12, 0.12, '#94835f'], [20.6, 0.3, 0.35, '#5b4a44']] },
    { kind: 'medals', to: ROAD, min: 18, hex: '#8c7b58', field: YELLOW, at: [4.7, 8.3, 11.5, 14.7, 18.4], y: 19, r: 0.35 },
    { kind: 'patch', to: ROAD, min: 18, at: [[0, 1, -0.5, 0.5, SLATE, 0.12], [3, 8.75, -0.5, 0.5, SLATE, 0.12], [14.35, null, -0.5, 0.5, SLATE, 0.12], ...NARROW.map((m) => [m - 0.7, m + 0.7, 13.35, 14.05, '#8c7b58', 0.08]), [1, 3, -0.5, 3.4, GRANITE, 0.08], [1.4, 2.6, 0.1, 2.7, '#5e4638', 0.1],
      [8.75, 14.35, -0.5, 4.2, GRANITE, 0.12], [9.4, 13.7, 0.1, 3.5, '#25211f', 0.14], [9.8, 11.2, 0.1, 3.2, '#5e4638', 0.16], [11.9, 13.3, 0.1, 3.2, '#5e4638', 0.16], ...[9.2, 11.55, 13.9].map((m) => [m - 0.24, m + 0.24, -0.5, 3.6, GRANITE, 0.42]), [8.75, 14.35, 3.6, 4.2, GRANITE, 0.45]] }] },
  sodraPalace: { ...old, walls: [ASH], dormers: 0, hall: 4, sheet: '#76635f', art: [
    palace(ROAD, EIGHT), grooves(ROAD, null, EIGHT), palace(KRISTINE, SIDE), grooves(KRISTINE, null, SIDE),
    { kind: 'jut', to: [1, 0], min: 2, max: 5, smooth: 1, hex: ASH, frame: GLAZED, lid: '#9b978c', at: [0], shape: [[0, 0], [0.6, 1.1], [2.5, 1.1], [3.1, 0]], y0: 5.2, y1: 13.7, rows: [[7.2, 2.4], [11.1, 2.4]], faces: [[0.2, 0.8], [0.1, 0.9], [0.2, 0.8]] }] },
  sodraClay: { ...old, walls: [CLAY], brick: 1, hall: 3, foot: [5, STONEWORK, 0, 0, 1], dormers: 1, sheet: '#b3b8b8', art: [...clay(LANE, 27.4, 10), ...clay(KRISTINE, 24.7, 8)] },
  // Yellow plaster on a grey foot, many small dark dormers.
  sodraPlaster: { ...old, walls: ['#cfb98c'], hall: 4, foot: [1.3, '#85827b', 0, 0, 1], dormers: 1, sheet: '#5b6972' },
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
const HOUSES = [
  [564, -688, 'sodraRed', 20.9, 2], [562, -712, 'sodraLow', 7.7, 2], [565, -727, 'sodraRedYard', 15.5, 2], [598, -721, 'sodraYellow', 20.9, 2],
  [616, -743, 'sodraPalace', 17.9, 2], [586, -757, 'sodraClay', 14.8, 2], [600, -765, 'sodraClay', 14.8, 2], [574, -743, 'sodraPlaster', 14.1, 2],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
