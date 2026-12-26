// The west of Partille beyond the height grid, x 6000 to 6362, z -3060 to -2530 (T66): works and tent halls between the river and the railway, the shopping house, the works and the market on the main street, three houses of flats, white rows of homes. The villas get their paint at the end of this file and their roofs in western-villas.js.
// No survey reaches here: outlines are OpenStreetMap's, roofs and their colours are read off an aerial photo of 2021, heights off its shadows, and the walls are a guess: docs/reference/savenas-utby.md. The yards: src/yards/far/partille-west.js
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { EAST, homes, NORTH, SOUTH, store, WEST } from './bergsjon-east.js';
import { box } from './biskopsgarden.js';
import { giveDoors } from './entrances.js';
import { PAINT, WHITE } from './grimmered.js';
import { all, boxMiddle, nameLooks, settleHouses } from './settle.js';

const FRONT = [0.35, -0.94], BACK = [-0.35, 0.94]; // from its houses on the northern side to the street, and away from it
const flat = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const ridged = (wall, sheet, pitch, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', sheet, pitch, span: 60, noPlant: 1, ...more });
/** White canvas over a frame. */
const tent = ridged('#dfe2df', '#eceeec', 0.35, { blind: 1, gable: '#dfe2df' });
/** Two floors of pale brick under white felt, 5.9 m a home, all of them the same way round: the small window leaves room for the sheds by the doors (BLOCKS in yards/far/partille-west-ways.js). */
const row = (street) => {
  const look = homes('#c9b89c', { roof: 'flat', felt: '#d6dadb', cap: '#e4e4de', noPlant: 1 }, street, { unit: 5.9, door: '#5b6d74' }), [front, garden] = look.terrace.fronts, [door, , ...upstairs] = front.parts;
  return { ...look, terrace: { ...look.terrace, alike: 1, fronts: [{ ...front, parts: [door, { win: 1, u: 4.45, w: 1.1, y: [1, 2.2] }, ...upstairs] }, garden] } };
};
/** Flats in two floors and a third under a roof of pale sheet with round dormers. */
const flats = (street) => ({ style: LAMELLA, walls: ['#e3dcc8'], roof: 'gabled', sheet: '#c3cacc', pitch: 0.5, stack: 0, boxes: { col: '#e2e6e6', every: 4.4, sill: 0.9, to: street }, balcony: { cols: ['#e8e6df'], every: 3, from: 1, min: 9, to: street.map((v) => -v) } });
const inn = (more) => ({ style: LAMELLA, walls: ['#dccfb4'], roof: 'gabled', tiles: 1, felt: '#8a6c5e', pitch: 0.4, stack: 0, boxes: { col: '#7a6156', every: 9, sill: 0.9, to: BACK }, ...more });
const RED = '#b9675c';

export const { LOOKS, named: HOUSES } = nameLooks('partilleWest', [
  // By the river: long sheds of dark sheet, tent halls, the tin sheds of the scrap yard round their court
  ...all(ridged('#a8745c', '#5c6872', 0.18, { brick: 1 }), [[6085.2, -2969.7]]), ...all(ridged('#8d979c', '#5a6670', 0.15), [[6255.4, -3006.9]]), ...all(ridged('#7f8a80', '#525e5e', 0.12), [[6278.3, -3013.2]]), ...all(ridged('#b9ab94', '#5f6d76', 0.25), [[6148.5, -2978]]),
  ...all(tent, [[6233.9, -3021.9], [6319.6, -3024.1], [6306.6, -3024.3]]),
  [6195.3, -2990, flat('#9c8f84', '#b4b6b4', { blind: 1, gable: '#9c8f84', cap: '#8f7a6c' })],
  [6126.6, -2992.3, flat('#9aa3a6', '#4e5c64')], [6117.9, -2964.9, ridged('#c3bfb2', '#727e86', 0.06, { works: [box(6115.5, -2964, [0.1, 0.995], 18, 3, 3.2, 'slate')] })], [6134.3, -3019.4, ridged('#9aa3a6', '#66747c', 0.1)],
  [6025.4, -2987.9, flat('#a8745c', '#5c6a72', { brick: 1 })], [6028.1, -2953.9, ridged('#a8745c', '#6c7a84', 0.1, { brick: 1 })], [6016.9, -3010.3, flat('#d5d5ce', '#ced4d2')],
  [6347.6, -3017.3, ridged('#b7b2a6', '#7f8080', 0.15)], [6027, -3021, store('#8f9698', '#889090', SOUTH)], [6132.2, -2972.2, store('#a7abab', '#b4baba', SOUTH)], [6135.6, -2956.7, store('#8f9698', '#687878', WEST)],
  // The works on the main street: a blue-grey hall, the oldest one under felt, a high one, and the wing with its cooling plant
  [6052.9, -2766, flat('#c3cacd', '#9fb0ba', { cap: '#d6dadb', works: [box(6063.5, -2756, [0.97, -0.25], 12, 9, 2, 'steel')] })], [6084.8, -2771, flat('#a4745f', '#868e92', { brick: 1 })],
  [6113.6, -2791, ridged('#aab0b2', '#7f8a90', 0.05)], [6119.4, -2764.2, flat('#aab0b2', '#8c9496', { works: [box(6112, -2769, [0.97, -0.25], 9, 5, 2.4, 'steel'), box(6107, -2762, [0.97, -0.25], 6, 6, 1.6, 'slate')] })],
  // The shopping house: red sheet, a street under glass through its middle, an arcade along the pavement
  [6290.7, -2856.3, { style: MODERN, walls: ['#b98a72'], brick: 1, roof: 'gabled', sheet: RED, pitch: 0.1, span: 60, noPlant: 1, stack: 0, works: [box(6292.8, -2853.4, [0.19, 0.98], 42, 6.4, 3.4, 'glass')] }],
  [6315.5, -2832.5, { style: MODERN, walls: ['#b98a72'], brick: 1, blind: 1, gable: '#b98a72', roof: 'gabled', sheet: RED, pitch: 0.25, span: 60, noPlant: 1, stack: 0, shop: { to: [FRONT], h: 3, canopy: RED, portal: null } }],
  // West of it: the white hall, the inn with its bays, two villas that became offices
  [6215.1, -2850.9, { style: MODERN, walls: ['#d3cdbf'], roof: 'flat', felt: '#dde2e2', cap: '#b9bdbd', noPlant: 1, works: [box(6211, -2856, [0.92, -0.39], 9, 5, 2, 'pale')] }], [6239.8, -2855.8, { style: MODERN, walls: ['#d3cdbf'], roof: 'flat', felt: '#848d90', noPlant: 1 }],
  [6222.5, -2821.6, inn()], [6205.9, -2793.2, inn({ boxes: { col: '#7a6156', every: 7, sill: 0.9, to: EAST } })], [6219.9, -2792.7, { style: MODERN, walls: ['#dccfb4'], roof: 'hipped', sheet: '#a59c98', pitch: 0.25, stack: 0 }], [6238.7, -2838.5, store('#8d8378', '#808a86', SOUTH)],
  [6173.2, -2776.9, { style: LAMELLA, walls: ['#d8cfba'], roof: 'gabled', sheet: '#6a7680', pitch: 0.4, stack: 0 }],
  // The market: white felt, glass towards its bays; the kiosk beside it
  [6080.5, -2672.3, { style: INDUSTRY, walls: ['#c9c2b2'], blind: 1, gable: '#c9c2b2', roof: 'flat', felt: '#d4d9db', cap: '#a5483c', board: 0.7, noPlant: 1, shop: { to: [NORTH], h: 3, canopy: '#8f9698', portal: '#a5483c', every: 40 }, works: [box(6085, -2681, EAST, 3, 4, 1.6, 'steel'), box(6103, -2670, EAST, 4, 4, 1.2, 'steel')] }],
  [6112.8, -2664.1, store('#a39d92', '#7f8584', EAST)],
  // Flats and rows
  ...all(flats(BACK), [[6205.9, -2734.7], [6229.2, -2743.7], [6256.1, -2755.3]]),
  ...all(row(EAST), [[6074.1, -2630.1], [6076.6, -2605.7], [6080.9, -2577.9], [6082.8, -2560.2], [6084.8, -2542.1]]), ...all(row(WEST), [[6099.1, -2638.6], [6102.1, -2608.3], [6115.1, -2581.7], [6116.9, -2563.8], [6118.8, -2545.7]]),
  [6119.1, -2625.6, store('#6d5a4c', '#36434c', EAST)],
]);

// Of the villas' walls hardly anything shows from above: painted by lot, most of them white or cream, as across the river in Utby.
const [X0, Z0, Z1] = [5998, -2850, -2530];
const PAINTS = [...WHITE, ...WHITE, ...PAINT.cream, ...PAINT.cream, ...PAINT.yellow, PAINT.blue[0], PAINT.grey[0], PAINT.red[0]];

/** The front doors of the three houses of flats, towards their car parks: a guess. */
const DOORS = [6204.7, -2742.6, 6228.2, -2751.9, 6254.6, -2764.1];

export function settle(buildings) {
  giveDoors(buildings, DOORS);
  for (const b of buildings) {
    if (b.c !== 'detached' && b.c !== 'annexe') continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x > X0 && z > Z0 && z < Z1) b.fc ??= b.c === 'annexe' ? WHITE[0] : PAINTS[Math.round(x * 7 - z * 13) % PAINTS.length];
  }
  return settleHouses(buildings, HOUSES, LOOKS);
}
