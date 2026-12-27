// Eastern Utby and the yards by the railway south of it, beyond the height grid, x 6000 to 6362, z -4180 to -3080 (T66): the rows round Fjällbovägen's green, the school and the flat halls. The villas get their paint in utby.js and their roofs in western-villas.js.
// Outlines and eaves are the city's survey, but for four sheds in pipeline/far/utby-yards-houses.json; roofs are read off its aerial photo of 2025, walls are a guess: docs/reference/savenas-utby.md. The yards: src/yards/far/utby-east.js
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { EAST, homes, NORTH, SOUTH, store, WEST } from './bergsjon-east.js';
import { box } from './biskopsgarden.js';
import { all, houseAt, nameLooks, settleHouses } from './settle.js';

/** Rows of 1.5 floors, 7.7 m a home: doors to the street, two dormers of sheet to the garden. */
const row = (wall, tiles, street, tin = '#8a6a5c') => homes(wall, { tiles: 1, felt: tiles, pitch: 0.55, steep: 1 }, street, { unit: 7.75, storeys: 1, dormers: 'gables', boxes: { col: tin, every: 7.75, sill: 1.1, to: street.map((v) => -v) } });
const RED = '#a5573f', BROWN = '#8a6254', CLAY = '#c4744a', PALE = '#dcd3bf', YELLOW = '#cdb184';
const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const ridged = (wall, sheet, pitch) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', sheet, pitch, span: 40, noPlant: 1 });

export const { LOOKS, named: HOUSES } = nameLooks('utbyEast', [
  ...all(row(PALE, RED, EAST), [[6063.4, -3832.2]]), ...all(row(PALE, BROWN, EAST), [[6072.1, -3794.1], [6083.2, -3716.8]]), ...all(row(YELLOW, CLAY, EAST), [[6074.6, -3755.2], [6085.9, -3678]]),
  ...all(row(PALE, RED, EAST), [[6212.9, -3817.2]]), ...all(row(PALE, CLAY, EAST), [[6214.6, -3777.9], [6224.1, -3739.8], [6225.8, -3700.8]]),
  ...all(row(YELLOW, CLAY, EAST), [[6137.5, -3842.9], [6116.5, -3744.5]]), ...all(row(YELLOW, BROWN, EAST), [[6184.6, -3754.4]]),
  ...all(row(YELLOW, CLAY, NORTH), [[6097.6, -3850.3], [6134.9, -3811.8]]), ...all(row(PALE, '#4d5a66', NORTH), [[6163.8, -3859.9]]), ...all(row(PALE, RED, NORTH), [[6153.6, -3700.8]]),
  // The school under the hill: classrooms round a court with a pale floor, the gymnasium, the nursery under red sheet with panels, the house of flats
  [6206.3, -3986.3, { style: MODERN, walls: ['#c3a077'], brick: 1, roof: 'flat', felt: '#4a545e', cap: '#7a838a', noPlant: 1, works: [box(6205.5, -3987.3, EAST, 13.8, 12.6, 0.3, 'white')] }],
  [6168.3, -3994.7, hall('#c3a077', '#707d86', { brick: 1 })],
  ...all({ style: LAMELLA, walls: ['#a8644c'], plain: 1, roof: 'gabled', sheet: '#b06a50', pitch: 0.2, stack: 0 }, [[6110.3, -3909.9], [6112.9, -3920.5], [6116.7, -3930.7]]), // its three wings side by side
  [6145.2, -3951, { style: LAMELLA, walls: ['#d9d2c0'], roof: 'gabled', tiles: 1, felt: '#a08a74', pitch: 0.35, balcony: { cols: ['#e2e0d8'], every: 3, from: 1, min: 9, to: SOUTH } }],
  // On the main street: the old works under tiles with its flat wing, and the sheds on the plot east of it
  [6071, -3620.9, { style: LAMELLA, walls: ['#b48a72'], brick: 1, plain: 1, roof: 'gabled', tiles: 1, felt: '#a07868', pitch: 0.3, stack: 0, grounded: 1 }], [6040.5, -3597.1, { style: MODERN, walls: ['#b48a72'], brick: 1, roof: 'flat', felt: '#66747e', noPlant: 1 }],
  [6156.9, -3647.4, store('#dfe6e8', '#a9cddd')], [6192.6, -3659.2, store('#b5b2a8', '#b4b4b0', SOUTH)], [6172.5, -3636.2, store('#b5b2a8', '#b4b4ac', EAST)], [6187.2, -3636.2, store('#b5b2a8', '#b4bbb0', WEST)], [6164.6, -3617.8, store('#e3e5e2', '#d8dede')],
  // By the railway: sheds for sleepers and rails, and those of the scrap yard
  [6339, -3558.4, ridged('#5a6066', '#8f8c86', 0.2)], [6312, -3565.8, ridged('#7fb0d0', '#e6e9e8', 0.15)], [6262.8, -3532, ridged('#dfe2e0', '#f0f1ef', 0.4)], [6227.2, -3574.5, hall('#9aa3a6', '#8c9aa2')], [6144.5, -3315, hall('#9aa3a6', '#7f8c96')],
  [6233.2, -3245.8, ridged('#c9cdcc', '#eef0ee', 0.12)], [6350.6, -3321, hall('#8d979c', '#4a545c')],
]);

/** Villas with solar panels, fields as `solar` in ../panels.js has them; tests/solar-panels.mjs counts them. */
export const PANELS = [[6302, -3773, '-6:6,-4.2:-0.5']];

export function settle(buildings) {
  for (const b of buildings) if (b.r[0][0] > 60000) b.solar ??= houseAt(PANELS, b.r[0])?.[2];
  return settleHouses(buildings, HOUSES, LOOKS);
}
