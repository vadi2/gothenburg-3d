// Utby north of z -3900 and west of x 5000: what has a look of its own among the villas of pipeline/far/utby-north-west.json (T54): the row houses on Remsnidaregatan, Burskapsgatan and Hindersmässogatan, the block of flats and a home on Gärdsåsgatan.
// Heights are the city's survey. How many homes a row has, on which side their porches are, roofs, dormers and panels are read off its aerial photo of 2025; walls, windows and doors are a guess: docs/reference/utby-north-west.md.
import { LAMELLA } from '../styles.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const FRAME = '#eeece5', LOW = [1, 2.2], HIGH = [3.05, 3.95], BOARDS = ['#e6dfca', '#e3d2a4', '#dcd9d0'], EAST = [0.97, 0.24], NORTH = [-0.3, 0.95]; // m: the windows of the two floors; the way porches look, [east, north]
/** Homes `unit` metres wide in one row, all alike: a small roof on two posts over the door and one window beside it to the lane, a wide window and a glazed door to the garden. `two`: the eaves leave room for a floor above. */
function row(to, unit, wall, felt, two, more) {
  const mid = unit / 2, up = (...us) => (two ? us.map((u) => ({ win: 2, u, w: 1.2, y: HIGH })) : []);
  const lane = [{ door: '#6d4a35', u: 1.1, w: 0.95 }, { porch: '#b06a4a', u: 0.55, w: 2.05, y: 2.85, deep: 1.3 }, { win: 2, u: mid + 0.6, w: 1.5, y: LOW }, { win: 1, u: 3, w: 0.6, y: [1.5, 2.2] }, ...up(1.2, mid + 0.7)];
  const garden = [{ door: FRAME, glass: 1, u: 0.8, w: 0.95 }, { win: 3, u: 2, w: 2.1, y: [0.8, 2.2] }, { win: 2, u: unit - 2.6, w: 1.5, y: LOW }, ...up(1.2, unit - 2.6)];
  return { style: LAMELLA, walls: [wall], gable: wall, plain: 1, blind: 1, roof: 'gabled', tiles: 1, tiled: 1, pitch: 0.5, felt, stack: 0, chimneys: [{ at: [0.95], off: 0.1, size: [0.6, 0.5], up: 0.8, col: '#a5654c' }],
    terrace: { unit, white: FRAME, alike: 1, fronts: [{ to, parts: lane }, { to: to.map((c) => -c), parts: garden }] }, ...more };
}
const TILE = '#c4744a', FADED = '#cf8a68', BROWN = '#8d5a48';

export const { LOOKS, named: HOUSES } = nameLooks('utbyNorthWest', [
  [4927.85, -4251.2, row(EAST, 7.65, BOARDS[0], TILE, 1)], [4937.65, -4209.9, row(EAST, 8.4, BOARDS[1], BROWN, 1)], [4998.9, -4272.65, row(EAST, 7.65, BOARDS[0], TILE)],
  [4953.75, -4270.8, row(NORTH, 7.75, BOARDS[2], FADED)], [4963.85, -4228.55, row(NORTH, 7.75, BOARDS[0], FADED)], [4966.65, -4189, row(NORTH, 7.5, BOARDS[1], FADED)], [4981.4, -4193.45, row(NORTH, 7.8, BOARDS[1], FADED)],
  [4918.95, -4332.1, row([-0.41, 0.91], 7.63, '#e8ddd2', '#c98a68')], [4863.35, -4144.05, row([-0.39, 0.92], 8.2, '#ddd8cc', '#b48f86', 1, { pitch: 0.4 })],
  // the block of flats by the square, two floors on a high base, balconies in the west
  [4898.55, -4171.4, { style: LAMELLA, walls: ['#dccda6'], roof: 'gabled', tiles: 1, tiled: 1, pitch: 0.28, felt: '#85695c', foot: [0.9, '#a39c90'], balcony: { cols: ['#d9d6cc'], every: 2, from: 0, min: 12, to: [-0.97, -0.24] } }],
  [4886.3, -4155.1, { style: LAMELLA, walls: ['#cfc3a4'], roof: 'gabled', pitch: 0.12, felt: '#5c6d78', stack: 0 }], // the low house between it and the row, which the city's survey does not have: pipeline/far/utby-north-west-link-houses.json
  // a new home for people who need care, or a nursery school: one storey, white edges round a tiled roof
  [4825.75, -4512.85, { style: LAMELLA, walls: ['#e4ddd0'], plain: 1, roof: 'gabled', wings: 1, tiles: 1, tiled: 1, pitch: 0.36, felt: '#ae7552', cap: '#eceae4', stack: 0 }, 31],
]);

// Solar panels: the middle of the house in whole metres and the fields in its frame (panels.js); and the gates of the garages between Burskapsgatan and the car park that garage_fronts.py turned to the planting behind them, [east, north]
export const PANELS = [[4919, -4332, '-30:-23.6,-4.3:-0.6 -22.4:-16,-4.3:-0.6 -14.7:-8.3,-4.3:-0.6 -7.1:-0.7,-4.3:-0.6 8.2:14.6,-4.3:-0.6 15.8:22.2,-4.3:-0.6'], [4826, -4513, '-11:-4.2,-8:-1 -3.2:5,-8:-1 6:14.6,-8:-1']];
const GATES = [4911.35, -4291.35, [-0.35, 0.94]];

export function settle(buildings) {
  const near = (b, [x, z]) => { const [u, v] = boxMiddle(b.r[0]); return Math.abs(u - x) < 1 && Math.abs(v - z) < 1; };
  for (const b of buildings) {
    if (near(b, GATES)) b.lane = GATES[2];
    for (const s of PANELS) if (near(b, s)) b.solar = s[2];
  }
  return settleHouses(buildings, HOUSES, LOOKS);
}
