// The two quays of Nya Varvet north of z 2500, x -5008 to -4180 (pipeline/nya-varvet-quays.json, T61): the workshops, the dark brick block and the tiled red house in the west, and in the east the red
// restaurant with its glazed veranda, the white hotel and the last hundred metres of Långa längan. Outlines and eaves are the city's survey, roofs its aerial photo of 2025, walls and windows photos that were only looked at:
// docs/reference/nya-varvet.md says which and what is a guess.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const RED = '#7a3129', WHITE = '#e9e7e0', SLATE = '#4d555b', BEIGE = '#a08e76', DARK = '#57534f', GREY = '#a9acab', YELLOW = '#dfc17a', WINE = '#6b2b2e', STONE = '#9a978f';
/** `n` places from `from` metres on, `step` apart. */
const every = (n, from, step) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(2));
const flat = (wall, deck, more) => ({ style: MODERN, walls: [wall], roof: 'flat', deck: [deck], noPlant: 1, ...more });
const plaster = (wall, more) => ({ style: LAMELLA, walls: [wall], plain: 1, lights: 0, stack: 0, ...more });
/** Red boards with white windows: `every` so many metres one of `w` by `h`; w 0: none. */
const boards = (step, w, h, more) => ({ style: WOOD, walls: [RED], lights: 0, stack: 0, casements: { frame: WHITE, trim: WHITE, door: WHITE, leaves: 1, every: step, pair: 0, w, h, sill: 0.9, cross: 0.5 }, ...more });
const shed = (wall, deck, more) => flat(wall, deck, { style: INDUSTRY, blind: 1, gable: wall, rim: 0.05, ...more });
/** Windows alone, drawn on the wall as it is. */
const windows = (to, min, max, frame, rows, more) => ({ kind: 'rows', to, min, max, wall: WHITE, foot: 0, top: 0.01, frame, rows, ...more });

// The restaurant: 14.5 m wide gables to the water with three windows and one more under the ridge, between them the veranda, all glass.
const WATER = [-0.35, 0.94], PARK = [0.35, -0.94];
const TRIM = { trim: [WHITE, 0.14], cross: 4 };
const inn = boards(4.4, 1.3, 1.7, { sheet: '#3f464c', wings: 1, pitch: 0.5, eaves: 0.7, soffit: WHITE, corners: WHITE, sober: 1,
  casements: { frame: WHITE, trim: WHITE, w: 0, every: 4 },
  art: [
    windows(WATER, 13, 16, WHITE, [{ y: 2.3, w: 1.7, h: 2.6, bars: 3, at: [2.4, 12.1], ...TRIM }, { y: 2.3, w: 3.3, h: 2.6, bars: 6, at: [7.25], ...TRIM }, { y: 5.75, w: 1.7, h: 1.1, bars: 3, cross: 2, at: [7.25], trim: [WHITE, 0.12] }]),
    windows(PARK, 13, 16, WHITE, [{ y: 2.3, w: 1.6, h: 2.2, bars: 3, at: [2.4, 5.6, 8.8, 12], ...TRIM }]), windows(PARK, 10, 13, WHITE, [{ y: 2.3, w: 1.6, h: 2.2, bars: 3, at: [2.2, 6.2, 10.2], ...TRIM }]),
    ...[[-0.94, -0.35], [0.94, 0.35]].map((to) => windows(to, 11, 32, WHITE, [{ y: 2.3, w: 1.6, h: 2.2, bars: 3, at: every(3, 2.4, 3.6), ...TRIM }])),
    ...[[-0.94, -0.35], [0.94, 0.35]].map((to) => windows(to, 26, 32, WHITE, [{ y: 2.3, w: 1.6, h: 2.2, bars: 3, at: every(5, 13.2, 3.6), ...TRIM }])),
  ] });
const veranda = flat(RED, '#3f464c', { style: WOOD, casements: { frame: WHITE, trim: WHITE, w: 0, every: 4 }, cap: WHITE, rim: 0.05,
  art: [{ kind: 'rows', to: WATER, min: 20, wall: WHITE, foot: -0.6, top: 0.35, frame: WHITE, rows: [
    { y: 1.95, w: 1.75, h: 2.3, bars: 4, cross: 4, at: [1.6, 8.55, 10.45, 14.3, 16.2, 18.1, 27.1], trim: [WHITE, 0.08] }, { y: 1.95, w: 3.2, h: 2.3, bars: 7, cross: 4, at: [4.6, 24.2], trim: [WHITE, 0.08] }, { y: 1.95, w: 1.75, h: 2.3, bars: 4, cross: 4, at: [21.2], trim: [WHITE, 0.08] }] }] });

// The hotel: white plaster, two rows of windows in wine red frames, tiles, black dormers.
const two = (to, min, max, at) => windows(to, min, max, WINE, [{ y: 1.9, w: 1.25, h: 1.6, at }, { y: 5.1, w: 1.25, h: 1.45, at }]);
const WHITE_WALL = { blind: 1, gable: WHITE };
const hotel = plaster(WHITE, { ...WHITE_WALL, pitch: 0.55, tiles: 1, felt: '#a9624a', eaves: 0.35, tin: '#2f3336',
  art: [two(WATER, 40, 60, every(13, 2.6, 3.28)), two([-0.94, -0.35], 9, 12, [1.6, 3.9, 6.6, 8.9]), two([-0.94, -0.35], 20, 30, every(7, 2.2, 3.35)), two(PARK, 9, 12, [2, 5, 8]), two(PARK, 15, 25, every(6, 1.9, 3.3))] });

// Långa längan's last wing: one row of arched windows and doors in dark red over a foot of granite.
const ARCHES = every(26, 2.4, 3.4), DOORS = ARCHES.filter((_, i) => i % 8 === 4);
const arched = (to, doors) => ({ kind: 'rows', to, min: 60, wall: YELLOW, foot: -2, frame: '#642a24', ledges: [[-2, 3.3, 0.045, STONE]], rows: [
  { y: 2.6, w: 1.2, h: 1.1, arch: 1, sill: STONE, at: ARCHES.filter((u) => !doors.includes(u)) }, { y: 1.6, w: 1.5, h: 2.9, arch: 1, at: doors, cross: 1 }] });

// The dark brick block, three boxes on its roof over the side to the water.
const box = (x, z, w, d, a) => { const c = Math.cos(a), s = Math.sin(a); return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [+(x + u * c - v * s).toFixed(1), +(-z + u * s + v * c).toFixed(1)]).flat(); };
const roofBox = (x, z, a) => ({ ring: box(x, z, 2.7, 3, a), from: 12.8, h: 17.2, blind: 1, gable: '#2f3336', wall: '#2f3336', cap: '#2f3336' });

/** Middle of each, x east and z south in metres, its look, and its roof in the words of gables.js. */
const HOUSES = [
  [-4876, 2353.4, plaster('#e6e4de', { foot: [2.6, '#8b8a84'], pitch: 0.42, sheet: '#7d868b', eaves: 0.3 })],
  [-4844.2, 2375.4, plaster('#978d7e', { brick: 1, pitch: 0.12, steep: 1, sheet: '#596166' })], [-4842.7, 2391.2, flat('#8a8175', SLATE, { style: LAMELLA, plain: 1 })],
  ...[[-4820.3, 2392.2], [-4818.7, 2396.6]].map((at) => [...at, boards(4, 0, 1, { pitch: 0.4, sheet: '#565c60' })]),
  [-4909.2, 2404, boards(3, 0.9, 1.1, { pitch: 0.75, tiles: 1, felt: '#8c5c4a' })], [-4930.6, 2434.8, boards(3.2, 1, 1.2, { pitch: 0.7, tiles: 1, felt: '#9a5f49', hearth: 1, stack: undefined })],
  [-4886.9, 2437.7, flat(BEIGE, '#59616a', { style: LAMELLA, brick: 1, plain: 1 })], [-4877.6, 2424.2, shed(BEIGE, '#59616a')], [-4871.9, 2420.5, shed(DARK, SLATE)],
  [-4848, 2409.6, { style: LAMELLA, walls: [DARK], plain: 1, lights: 0, stack: 0, hall: 2, pitch: 0.12, steep: 1, sheet: '#5a636b' }, 'I'],
  [-4856.6, 2431.1, shed('#5f3a34', '#474e52', { blind: 0 })], [-4851.7, 2435.2, shed('#5f3a34', '#474e52')],
  [-4889.4, 2474.9, { style: LAMELLA, walls: [BEIGE], brick: 1, plain: 1, lights: 0, stack: 0, hall: 2, pitch: 0.09, steep: 1, sheet: '#636c72' }, 'I'], [-4896, 2490.6, shed(RED, '#555d62', { blind: 0 })],
  [-4934.6, 2459.3, flat(BEIGE, '#7b868d', { style: LAMELLA, brick: 1, plain: 1 })], [-4923.6, 2454.3, flat(BEIGE, '#5c656b', { style: LAMELLA, brick: 1, plain: 1, shut: 1 })],
  [-4921.2, 2450, { style: LAMELLA, walls: [BEIGE], brick: 1, plain: 1, lights: 0, stack: 0, shut: 1, pitch: 0.4, sheet: '#7b868d' }],
  [-4931.4, 2480.6, boards(4.4, 1.6, 1.3, { pitch: 0.3, steep: 1, sheet: '#5c656b' })], [-4978.5, 2473.6, boards(6, 1.5, 1.2, { pitch: 0.3, steep: 1, sheet: '#5a636b' })], [-4966.7, 2458.2, shed('#77736b', SLATE)],
  [-4825, 2466.1, { style: LAMELLA, walls: ['#4a4541'], brick: 1, plain: 1, fresh: 1, lights: 0, stack: 0, hall: 4, bend: 1, pitch: 0.42, sheet: '#767d82', eaves: 0.5, tower: [roofBox(-4835.5, 2461.5, 0.3), roofBox(-4822, 2458, 0.15), roofBox(-4807.5, 2456.3, 0.14)] }],
  [-4824, 2485.2, shed('#b5603a', '#c4744a')], [-4797.3, 2442.7, shed('#2f6f9e', '#3f7fae')],
  [-4782.9, 2478.5, plaster(GREY, { pitch: 0.2, steep: 1, sheet: '#5d646a' })], [-4770.5, 2482.6, flat(GREY, '#4b5257', { style: LAMELLA, plain: 1 })], [-4764.1, 2483.2, flat(GREY, '#4b5257', { style: LAMELLA, plain: 1, shut: 1 })],
  [-4751.2, 2483.7, plaster(GREY, { pitch: 0.4, sheet: '#6f777d', chimneys: [{ at: [0.25, 0.5, 0.75], off: -0.25, size: [0.6, 0.6], up: 1, col: '#33383b' }] })], [-4736.8, 2488.2, flat(GREY, '#5f676d', { style: LAMELLA, plain: 1 })],
  [-4713.2, 2491.7, boards(3.6, 1.2, 1.3, { pitch: 0.35, steep: 1, sheet: '#6f777d' })], [-4719.5, 2497.9, shed('#8b8f90', '#6f777d')], [-4729.4, 2460.3, shed(RED, '#454c51')],
  [-4662.7, 2472.8, { ...boards(4.2, 1.5, 1.2, { pitch: 0.36, steep: 1, tiles: 1, felt: '#b07050', eaves: 0.6, soffit: '#dfe1df' }), art: [{ kind: 'rows', to: [0.11, 0.99], min: 30, wall: '#66767c', foot: 0.9, frame: WHITE, rows: [{ y: 2, w: 1.5, h: 1.1, at: [2, 3.8, 7.4, 13.6, 17, 21.4, 30.6, 34.2, 36] }] }], casements: { frame: WHITE, trim: WHITE, w: 0, every: 4 } }],
  [-4658.3, 2462.5, flat('#7b8f97', '#8fa3ab', { seed: 255 })], [-4675.1, 2460.7, flat('#7b8f97', '#8fa3ab', { seed: 255 })], [-4663.6, 2482.6, flat('#7b8f97', '#6e7a80', { seed: 255 })],
  [-4631.4, 2468.8, boards(4, 0, 1, { pitch: 0.4, tiles: 1, felt: '#8f5f48' })],
  [-4513.3, 2480.8, shed('#6d6e6c', '#5b646b')], [-4522.3, 2505.5, shed('#6d6e6c', '#5b646b')],
  [-4420.3, 2448.9, inn], [-4425.7, 2435.2, veranda],
  [-4458.9, 2475.4, flat('#d9dcda', '#7e8c98', { seed: 255 })], [-4449.1, 2473.3, boards(4, 0, 1, { pitch: 0.4, tiles: 1, felt: '#b9704a' })], [-4423, 2475.1, shed(RED, SLATE)], [-4477.8, 2440.2, boards(4, 0, 1, { pitch: 0.4, sheet: SLATE })],
  [-4372.1, 2421.6, boards(3.6, 1.25, 1.5, { pitch: 0.82, steep: 1, tiles: 1, felt: '#8f5b45', soffit: WHITE, foot: [2.5, '#ad6b47', 1], stack: undefined, hearth: 1 })], [-4375, 2415.3, shed(RED, '#3f4549')],
  [-4350.2, 2440.1, boards(3, 1.25, 1.2, { pitch: 0.62, steep: 1, tiles: 1, felt: '#8a5647', soffit: WHITE, tin: '#4b5257', hearth: 1, stack: undefined }), 'V r@0:5/0.15 l@0:5/0.15'],
  ...[[-4357.9, 2442.7], [-4342.6, 2437.3]].map((at) => [...at, flat(RED, '#a5684f', { style: WOOD, cap: WHITE, casements: { frame: WHITE, trim: WHITE, every: 3, pair: 0, w: 1.2, h: 1.2, sill: 0.9, cross: 0.5 } })]),
  [-4345.4, 2409.9, shed('#8d8a80', '#7d8487')], [-4353.8, 2348, boards(3, 1.3, 1.4, { pitch: 0.5, tiles: 1, felt: '#96604c' })],
  [-4341.1, 2373.7, hotel, 'W Hip u^@-17:2 u^@-12:2 u^@-7:2 u^@-2:2 u^@3:2 u^@8:2 u^@13:2'],
  [-4327.5, 2374.9, plaster(WHITE, { roof: 'flat', deck: ['#dfe1de'], noPlant: 1, pyramid: { at: [-4328.5, 2371], half: 2.6, rise: 1.8, way: [0.94, 0.35] } })],
  [-4349.6, 2385.6, flat('#35393b', '#3a4045', { seed: 255 })], [-4352.9, 2395.3, flat('#35393b', '#33383c', { seed: 255 })], [-4318.7, 2356.9, plaster(WHITE, { roof: 'flat', deck: ['#a9624a'], noPlant: 1, shut: 1 })], [-4320.7, 2350.4, flat('#35393b', '#444b50')],
  [-4327.7, 2445.8, plaster(YELLOW, { shut: 1, roof: 'gabled', pitch: 0.55, tiles: 1, felt: '#c07a56', art: [arched([-1, 0.07], DOORS), arched([1, 0.08], [])] })],
  [-4299.8, 2348.1, flat('#cfc9bb', '#59626a', { style: LAMELLA, plain: 1, hall: 2 })], [-4302.2, 2342.4, flat('#4a4f52', SLATE, { shut: 1 })],
  [-4221.1, 2321.8, shed('#d5d9da', '#59616a')], [-4228.1, 2330.4, shed('#d5d9da', '#b9814f')], [-4202.4, 2289.7, { style: INDUSTRY, walls: ['#8f7f68'], lights: 1, stack: 0, pitch: 0.12, steep: 1, sheet: SLATE }],
  [-4243.9, 2358, shed('#6f7274', '#454b4f')], [-4245.1, 2344.4, shed('#8a857a', '#8a857a')], [-4267.4, 2373.3, shed('#a9a9a3', '#a9a9a3')], [-4256.6, 2356.7, shed('#33506b', '#474d52')],
];
const { LOOKS, named } = nameLooks('nvQuays', HOUSES);
export { LOOKS };

/** Sets looks and roofs. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named.map(([x, z, look]) => [x, z, look]), LOOKS);
  const roofs = named.filter((h) => h[3]);
  for (const b of buildings) if (b.look?.startsWith('nvQuays')) { const text = roofs.find((h) => h[2] === b.look)?.[3]; if (text) b.gables = text; }
  return found;
}
