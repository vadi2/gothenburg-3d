// The last houses of Kortedala by the ground's northern edge, x 3200 to 4190, z -5130 to -5060, and a few small ones further south (T54): the school, the store on the square, works, a preschool and a tower, in pipeline/far/kortedala-edge-houses.json.
// Outlines and heights are surveyed, roofs and what lies on them are read off the city's aerial photo of 2025 (CC0). Every colour of a wall, all windows and doors are a guess: docs/reference/utby-rim.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { LOOKS as KORTEDALA } from './kortedala.js';
import { all, nameLooks, settleHouses } from './settle.js';

const PALE = '#d9dad4', LIGHT = '#cdd4d3', STEEL = '#74859a', RISE = 3.5; // m: from the low eaves of the school up to its high part
const school = (felt, more) => ({ style: MODERN, walls: [PALE], roof: 'flat', felt, cap: PALE, noPlant: 1, stack: 0, ...more });
/** The great roof of the school that rises to the north: [x, z] on it, `u` along its upper edge from the west, `v` down the slope. */
const [A, B, C, D] = [[3991.3, -5109.8], [4018.4, -5095.9], [4013.5, -5090.2], [3983, -5088.5]];
const on = (u, v) => [0, 1].map((i) => (A[i] * (1 - u) + B[i] * u) * (1 - v) + (D[i] * (1 - u) + C[i] * u) * v);
const cells = (u0, u1, v0, v1, rows) => ({ at: [on(u0, v0), on(u1, v0), on(u1, v1), on(u0, v1)].flat(), skin: 'panel', walls: RISE * (1 - v1) + 0.15, rise: RISE * (v1 - v0), ridge: 0, rows });
/** A field of solar cells on the raised strip above it, `from` and `to` in metres from its western end. */
const strip = (from, to, a, b) => [[from, a], [to, a], [to, b], [from, b]].flatMap(([u, v]) => [3994 + 0.89 * u - 0.456 * v, -5117.4 + 0.456 * u + 0.89 * v]);
const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const shed = (wall, felt) => ({ style: WOOD, walls: [wall], roof: 'gabled', pitch: 0.3, felt, plain: 1, stack: 0 });

/** The two older houses of the school: red brick under orange tiles. A chimney as in extrude.js: how far along, of the length from the west; how far from the ridge to the north, of half the width. */
const old = (pitch, chimneys, more) => ({ style: LAMELLA, walls: ['#b8603f'], brick: 1, roof: 'gabled', tiles: 1, felt: '#e0935c', pitch, plain: 1, tight: 1, stack: 0, lights: 0, soffit: '#e2e0d8', chimneys: chimneys.map(([at, off]) => ({ at, off, size: [0.45, 0.65], up: 1.5, col: '#b5705a', brick: 1 })), ...more });

/** Such a chimney on the bent wing, whose roof has more than one ridge: its middle x, z. */
const flue = (x, z) => ({ at: [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]].flatMap(([a, b]) => [x + 0.553 * a - 0.833 * b, z - 0.833 * a - 0.553 * b]), skin: 'orange', walls: 4.4 });

export const { LOOKS, named: HOUSES } = nameLooks('kortedalaEdge', [
  [4003.8, -5107.3, school(STEEL, { works: [{ at: strip(0, 38.5, 0, 8), skin: 'light', walls: 2 }, ...[[1, 8], [16, 29], [31, 38]].map(([a, b]) => ({ at: strip(a, b, 1, 7), skin: 'panel', walls: 2.2 }))] })],
  [3996.9, -5087.0, school(LIGHT, { works: [{ at: [A, B, C, D].flat(), skin: 'light', walls: 0.05, rise: RISE, ridge: 0 }, cells(0.04, 0.24, 0.15, 0.9, 1), cells(0.32, 0.52, 0.45, 0.95, 1), cells(0.42, 0.85, 0.12, 0.38, 1), { at: [3971, -5083.5, 3981, -5083.5, 3985.6, -5075, 3967, -5073], skin: 'light', walls: 0.05, rise: 2, ridge: 0.4, hip: 0.3 }] })],
  [4038.4, -5094.4, school(LIGHT, { works: [[4031.5, -5096.5, 4036.5, -5093.8, 4033, -5087.5, 4028.6, -5090], [4039, -5094.6, 4044.8, -5097, 4041.4, -5086.8, 4038.6, -5087.8]].map((at) => ({ at, skin: 'panel', walls: 0.25 })) })],
  ...all(school('#6a5640'), [[4020.9, -5088.0], [3994.1, -5079.2], [4007.4, -5083.6]]),
  [4024.4, -5112.4, school(STEEL)],
  [4111.7, -5142.3, old(0.5, [[[0.43, 0.78], -0.35], [[0.85], 0.45]])],
  [4089.7, -5080, old(0.5, [[[0.19, 0.29], 0.25]])],
  [4117.8, -5119.5, old(0.5, [], { works: [[4104, -5100.1], [4112.9, -5113.4], [4114.8, -5116.3], [4124.5, -5130.9]].map(([x, z]) => flue(x, z)), wings: 1, hipAt: [4150, 5170] })],
  [4029, -5137.7, old(0.4, [], { hall: 1, span: 14, felt: '#e08c66' })],
  [4042.5, -5146.9, old(0.22, [], { hall: 1, roof: 'lean_to', falls: [4090, 5230], felt: '#e08c66' })],
  // The store: a white front without windows above its ground floor, a low raised part and coolers on the roof
  [3852.9, -5118.0, { style: MODERN, walls: ['#e3e6df'], gable: '#e3e6df', blind: 1, roof: 'flat', felt: '#5f6d74', cap: '#e3e6df', noPlant: 1, shop: { to: [[-0.2, -0.98]], h: 3.4, canopy: '#dfe3dc', portal: null, min: 9 }, works: [{ at: [3849, -5126, 3874.5, -5120.5, 3872.4, -5110.6, 3847, -5116.2], skin: 'slate', walls: 1.8 }, { at: [3841, -5123.2, 3846.6, -5122, 3846.2, -5119.8, 3840.6, -5121], skin: 'white', walls: 1.4 }] }],
  [3869.6, -5098.6, { style: MODERN, walls: ['#d5d8d2'], roof: 'flat', felt: '#5b6a70', cap: '#e3e6df', noPlant: 1 }],
  [4170.1, -5098.4, KORTEDALA.kortCopper],
  [3594.8, -5086.3, { style: LAMELLA, plain: 1, walls: ['#d9c9a4'], roof: 'gabled', sheet: '#55756f', pitch: 0.2, wings: 1, lights: 0, stack: 0 }],
  [3759.2, -4578.8, { style: LAMELLA, plain: 1, walls: ['#d9c9a4'], roof: 'gabled', tiles: 1, felt: '#9b7a70', pitch: 0.25, lights: 0, stack: 0 }],
  [3213.0, -5119.0, works('#d6d7d1', '#5f7180')], [3233.2, -5120.7, works('#d6d7d1', '#566775')],
  [3256.0, -5121.4, { style: WOOD, plain: 1, walls: ['#8f5a50'], roof: 'flat', felt: '#b3606a', cap: '#b3606a', noPlant: 1, stack: 0 }],
  [3598.6, -5125.9, shed('#7a5b48', '#6b5348')], [3261.2, -2763.6, shed('#8a4a3a', '#a0705c')], [3466.9, -2562.6, shed('#8b8d86', '#9b9f97')], [3467.8, -2555.8, shed('#b9bbb4', '#cfd3cd')],
]);

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.words && LOOKS[b.look]?.roof === 'gabled') b.gables = b.words; // which way the ridge runs, as in western-villas.js
  return found;
};
