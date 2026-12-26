// The hills behind Brunnsbo's northern edge: the slabs and point blocks on Poesigatan, Epiloggatan and Sångspelsgatan, the two rows on Skaldegatan, and the villas on both sides
// of Börsåsgatan and round Bällskärsvägen (T72). Outlines and heights: pipeline/beyond_edge.py. Roofs, balconies and the colours of the tall houses are read off the city's aerial
// photo of 2025, where the walls to the south and west can be seen at a slant; no photo from the street was found, so doors, windows and the walls to the north are assumed.
import { signedArea } from '../shapes.js';
import { LAMELLA, MODERN, PLAIN } from '../styles.js';
import { WHITE } from './grimmered.js';
import { boxMiddle, houseAt, nameLooks, settleHouses } from './settle.js';

const PALE = '#e4e2da', SHADE = '#c9cbc8', SHEET = '#46535f', ORANGE = '#b9532f', DARK = '#454d53', NOWHERE = 99;
const SOUTH = [0, -1], EAST = [1, 0];
const noDoors = (to) => ({ balcony: { cols: [PALE], from: NOWHERE, to } }); // the balconies themselves are in `dress`
const tall = { style: LAMELLA, walls: [PALE], brick: 0, roof: 'gabled', pitch: 0.2, sheet: SHEET, eaves: 0.25, soffit: PALE };

/** A slab of nine floors along Litteraturgatan: balconies towards the car parks in the east, the south wall orange with a pale stripe in the middle. */
const slab = (x, z, end = ORANGE) => [x, z, { ...tall, tip: PALE, ...noDoors(EAST), dress: { stacks: [{ to: EAST, every: 8, w: 3, deep: 1.2, field: SHADE },
  { to: SOUTH, panels: [{ from: 0, upto: 0.4, col: end }, { from: 0.4, upto: 0.6, col: PALE, win: 0.9 }, { from: 0.6, upto: 1, col: end }] }] } }, 0, 0, SHEET, 9];
/** A point block of nine floors: a stack of balconies at both corners of the south wall, before dark walls. */
const point = (x, z) => [x, z, { ...tall, tip: PALE, ...noDoors([-0.4, -0.91]), dress: { stacks: [{ to: [-0.4, -0.91], u: 0.5, n: 2, w: 3.4, gap: 5.6, deep: 1.3, field: '#8d8f8d' }] } }, 0, 0, SHEET, 9];

// The rows on Skaldegatan: nine homes of two floors each under one slope of dark sheet, gardens in the south-west.
const FRAME = '#ecebe5', window = (u, w, panes, from, to) => ({ win: panes, u, w, y: [from, to] });
const GARDEN = [-0.52, -0.86], STREET = GARDEN.map((v) => -v), UP = window(0.6, 1.5, 2, 3.7, 4.9), UP2 = window(3.5, 1.5, 2, 3.7, 4.9);
const row = (x, z) => [x, z, { style: LAMELLA, seed: 6, blind: 1, plain: 1, lights: 0, sober: 1, stack: 0, eaves: 0.35, soffit: FRAME, cap: FRAME, walls: ['#ddd9cf'], brick: 0,
  roof: 'skillion', pitch: 0.09, ridge: [0.86, -0.52], falls: [x + GARDEN[0] * 999, -z + GARDEN[1] * 999], sheet: '#59626a',
  terrace: { unit: 6, white: FRAME, fronts: [{ to: STREET, parts: [{ door: '#6b4d3a', u: 0.7, w: 0.95, over: 1 }, window(2.9, 1.6, 2, 1, 2.2), UP, UP2] }, { to: GARDEN, parts: [window(0.6, 2.6, 3, 0.3, 2.3), window(4, 1.2, 1, 1, 2.2), UP, UP2] }] } }];

const { LOOKS, named: HOUSES } = nameLooks('brunnsboHills', [
  slab(346, -2934), slab(372, -2865), slab(398, -2792, PALE),
  ...[[249, -2960], [294, -2961], [226, -2918], [215, -2866], [314, -2872], [207, -2817], [308, -2815], [345, -2782]].map((p) => point(...p)),
  row(188, -2761), row(244, -2727),
  // The parking deck on Poesigatan, under a roof of pale sheet; 59 dm from its lower floor to the eaves, judged by its shadow
  [206, -2952, { style: PLAIN, plain: 1, walls: ['#a9aca9'], roof: 'gabled', pitch: 0.06, sheet: '#cfc9bd', eaves: 0.2, noPlant: 1, gates: [0.92, -0.4] }, 59, 1, '#cfc9bd'],
  [253, -2817, { style: LAMELLA, walls: ['#a8604a'], brick: 1, plain: 1, stack: 0, roof: 'gabled', pitch: 0.2, eaves: 0.5, soffit: PALE }], // the nursery school under red-brown felt; its walls are a guess
  [461, -3076, { style: MODERN, walls: [PALE], brick: 0, roof: 'gabled', pitch: 0.12, sheet: SHEET, eaves: 0.2, span: 20, stack: 0 }, 0, 0, SHEET, 2], // the people's hall
  [475, -2726, { style: MODERN, walls: ['#b98a6c'], brick: 1, roof: 'flat', cap: DARK }, 0, 0, '#59646c', 2], // by the stop, a court of boards on its roof; its walls are a guess
  // The offices with a roof of orange tiles round a yard; the walls are a guess
  [865, -2734, { style: LAMELLA, walls: ['#e6d9b8'], brick: 0, roof: 'hipped', wings: 1, pitch: 0.4, eaves: 0.6, soffit: PALE, plain: 1, stack: 0, lights: 0, grounded: 1 }, 0, 0, '#c8733f'],
  [449, -2774, { style: PLAIN, plain: 1, walls: ['#6b2f2b'], roof: 'flat', felt: '#3f464b', cap: '#3f464b', gates: SOUTH }], // garages between the car parks
]);
export { LOOKS };

// [x, z of the middle of the house in metres, east and south, roof in the words of gables.js, panels in those of panels.js]. '' is a plain ridge along the house, where the map had none or a flat roof.
const ROOFS = [
  // west of Litteraturgatan
  [195, -3103, 'D@2:4'], [230, -3061, 'W'], [261, -3053, 'D@1.5:4'], [263, -3096, 'W'], [269, -3120, 'W'], [309, -3121, 'V'], [343, -3039, '', '-6:-1.2,-4:-1 1.4:6,-4:-1'], [368, -3035, 'V'],
  [179, -2727, 'u@2.5:4.5'],
  // Granåsgatan, Börsåsgatan
  [441, -3044, 'U@1:3'], [472, -3033, 'Hip'], [490, -3118, 'V'], [513, -3025, 'U@0.5:3.6'], [517, -3004, 'V R@0:7'], [548, -3102, '', '-7:1,0.6:4.2 2.6:6.5,0.6:4.2 -7:-1.5,-4.3:-0.6 1:6.5,-4.3:-0.6'],
  [485, -2911, 'U@0:6'], [486, -2890, 'u@1.5:4.5'], [520, -2929, 'D@-5.6:5'], [541, -2924, 'Hip U@4:8'], [526, -2849, 'P'], [552, -2845, 'V'], [567, -2884, 'd@0.5:3.8'],
  [530, -2784, 'u@2.4:3.5'], [531, -2798, 'u@0.8:3.5'], [578, -2778, '', '-5.5:-0.5,-4:-0.6 2:6.3,-4:-0.6'], [582, -2797, 'D@-1:5.5'], [588, -2872, '', '-4:4.5,-4.2:-1'], [590, -2914, 'P'], [599, -2956, 'P'], [609, -2908, 'P'],
  [610, -2867, 'D@-0.6:4.4', '-5.5:-3.2,-3.4:-0.3 1.9:5.6,-3.4:-0.3'], [623, -2947, 'U@1:5 D@0.5:5'], [629, -2790, 'D@-1.8:6.5'], [632, -2861, '', '-4:3,-4.2:-0.9'], [650, -2793, 'D@0.5:6.5'], [652, -2895, 'P'], [663, -2727, 'UD@0.8:8'],
  [691, -2914, 'D@-4.5:6'], [697, -2779, 'u@-1:4 d@-1:4.5'], [737, -2920, '', '-5.4:-2.2,-4.3:-0.8 -1.8:1.2,-3:-1 2:5.4,-4.3:-0.8'], [746, -2744, 'D@0:5'], [766, -2745, '', '-4.4:0.3,-3.9:-0.4'], [769, -2947, ''], [784, -2968, ''],
  // round Bällskärsvägen; first the offices, whose roof is that of their look
  [865, -2734, '', '-23.4:-16.4,-23.5:-18 -12.8:-5.8,-23.5:-18 -4.3:2.7,-23.5:-18.5 4.4:10.4,-22.9:-17.9 11.5:21,-23.1:-17.1 24.3:30.3,18.2:30.2 24.5:30.5,7.1:18.1'],
  [793, -2817, ''], [814, -2819, 'D@-1:4.5'], [815, -2962, 'D@1.5:4'], [816, -3060, ''], [817, -3090, 'V'], [819, -2934, 'D@1.5:3.5'], [833, -2904, 'D@1.5:4'], [844, -2924, 'u@2:4.5'], [859, -3029, 'V'],
  [859, -3112, 'U@-1.2:3.2 d@0.4:1.5 d@3.6:1.5'], [860, -3055, 'u@1:4.5'], [860, -2867, 'u@1.5:4.4'], [861, -3080, 'W'], [861, -2998, 'u@1:4.5'], [867, -2950, 'U@1.5:3.5'], [868, -2824, 'UD@0.3:5.5'], [883, -3023, 'W'],
  [889, -2943, 'U@0.5:6'], [890, -3104, 'Hip'], [896, -3068, 'U@0.5:3.6'], [896, -2964, 'V'], [896, -2857, 'u@0.3:4'], [902, -2987, 'u@1.5:3.4 d@2:3'], [907, -2811, '', '-6.6:6.8,-4.4:-0.4'], [922, -3061, 'UD@1:6'],
  [922, -2904, '', '-3:2,-3:-0.3'], [924, -2847, 'u@0.5:4.4'], [941, -3111, 'V'], [941, -2946, 'u@-1:3.8'], [957, -3012, 'W'], [969, -3037, 'U@-3:3.6 U@3:3.6 D@-3:3'], [972, -3047, 'U@-3:3.6 U@3:3.6 D@-3:3'],
  [971, -2919, 'D@-1:4.5'], [980, -3070, 'V'], [983, -3018, ''], [998, -3038, 'W'],
];
// Flat in the photo: garages, a carport and three homes.
const LEVEL = [[580, -2960], [631, -2777], [925, -2837], [543, -2890], [705, -2738], [646, -2943]];

/** The parking deck is cut into the slope: it stands on the ground in the east, and in the west the hill comes up to its roof. x, z and the height of its floor, m; also for tests/solar-panels.mjs. */
export const DECK = [206, -2952, 20.1];

/** The panels alone, for tests/solar-panels.mjs. */
export const PANELS = ROOFS.filter((r) => r[3]).map(([x, z, , solar]) => [x, z, solar]);

const AREA = [0, -3130, 1000, -2712], HOME = 50, HIGH = 90; // m: x0, z0, x1, z1; m2; dm: taller ones are no villas
const CREAM = ['#e6d9b8', '#e3d4b4'];

/** Roofs and panels as `list` has them (see ROOFS), flat ones where `level` says so, and pale walls for the villas in the `area`. Nearly every wall that the photo shows is white or cream. */
export function settleVillas(buildings, area, list, level = []) {
  const roofs = new Map(list.map((r) => [`${r[0]},${r[1]}`, r])), levels = new Set(level.map((p) => p.join()));
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]).map(Math.round);
    if (x < area[0] || x > area[2] || z < area[1] || z > area[3]) continue;
    const roof = roofs.get(`${x},${z}`);
    if (roof?.[3]) b.solar = roof[3];
    if (b.look) continue;
    if (roof) {
      if (roof[2]) b.gables = roof[2];
      b.rs = /Hip|P/.test(roof[2]) ? 'hipped' : 'gabled';
    }
    if (levels.has(`${x},${z}`)) b.rs = 'flat';
    if (b.h < HIGH && Math.abs(signedArea(b.r[0])) / 100 > HOME) {
      const paint = (x + z) % 5 ? WHITE : CREAM;
      b.fc = paint[Math.abs(x * 3 + z) % paint.length];
    }
  }
}

/** Sets the looks of the listed houses, and roofs, panels and walls of the villas. */
export function settle(buildings) {
  const placed = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]?.gates) continue;
    Object.assign(b, { c: 'garage', g: 1 }); // the map calls the deck 'parking', and only garages get gates
    if (houseAt([DECK], b.r[0])) Object.assign(b, { floor: DECK[2], exact: 1 });
  }
  settleVillas(buildings, AREA, ROOFS, LEVEL);
  return placed;
}
