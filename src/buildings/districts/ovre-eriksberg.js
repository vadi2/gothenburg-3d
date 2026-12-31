// Övre Eriksberg, between Biskopsgatan and Säterigatan: plastered slabs and closed blocks in white, cream and yellow, none of them in brick.
// Sources, and what is seen and what only assumed: docs/reference/ovre-eriksberg.md.
import { LAMELLA, PLAIN } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';
import { TOPS as BAUTASTENSGATAN } from './bautastensgatan-tops.js';
import { TOPS as DOUGLASGATAN } from './douglasgatan-tops.js';

const WHITE = '#dad9d2', CREAM = '#dbd2b9', YELLOW = '#d6c594', STONE = '#8f8c85', RED = '#9c5a4c', ZINC = '#a3a8aa', BROWN = '#7b6052';
// Tiled roof without windows; box dormers of sheet where the attic is lived in.
const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.5, tiles: 2, trim: 1, foot: [0.8, STONE], boxes: { at: [], wide: 2 }, seed: 6, plain: 1, ...more });
// The same under a low roof of grey sheet.
const low = (wall, more) => slab(wall, { pitch: 0.3, tiles: 0, sheet: '#626a6f', ...more });
const railed = (cols, more) => ({ balcony: { cols, every: 3, ...more } });
const boxed = (at, wide, col = RED) => ({ felt: BROWN, boxes: { col, sill: 0.8, at, wide } });
const EAST = [1, 0], WEST = [-1, 0], SOUTH = [0, -1];
const PENTHOUSE = { style: LAMELLA, walls: [WHITE], roof: 'flat', cap: '#c9c8c2', felt: '#6d6a4c', fresh: 1, seed: 6, balcony: { cols: ['#d6d6d0'], every: 3, to: SOUTH } };

const TOPS = [...DOUGLASGATAN, ...BAUTASTENSGATAN];
const DARK = { sheet: '#454f53', stack: 0 };

const HOUSES = [
  // Prebendegatan: five short slabs across the slope.
  [-3413, 85, slab(CREAM)], [-3405, 117, slab(CREAM)], [-3398, 149, slab(CREAM)], [-3391, 181, slab(CREAM)], [-3384, 213, slab(CREAM)],
  // Bautastensgatan: four long slabs under grey sheet, three under tiles, and the short ones on its north side.
  ...[[-3345, 139], [-3313, 140], [-3281, 142], [-3246, 131]].map(([x, z]) => [x, z, low(CREAM, DARK), 0, 0, DARK.sheet]),
  [-3214, 133, slab(CREAM, railed(['#e0ded6'], { long: 1 }))], [-3182, 135, slab(CREAM)], [-3148, 129, slab(CREAM)],
  [-3333, 80, slab(WHITE)], [-3302, 79, slab(WHITE)], [-3269, 76, slab(WHITE, railed(['#e0ded6'], { to: WEST }))], [-3235, 74, slab(YELLOW)],
  [-3202, 71, slab(WHITE, boxed([0.3, 0.5, 0.7], 2))], [-3169, 68, slab(CREAM)], [-3136, 66, slab(CREAM)],
  // Two later houses at Biskopsgatan's southern bend: cream under hipped grey sheet.
  ...[[-3768, 26], [-3733, 48]].map(([x, z]) => [x, z, { style: LAMELLA, walls: ['#dedacd'], roof: 'hipped', pitch: 0.3, sheet: '#6d757b', fresh: 1, trim: 1, seed: 6, boxes: { at: [] }, balcony: { cols: ['#c3cacb'], every: 3 } }]),
  // Danagatan's two bent blocks and the slab between them and the road.
  [-3254, 207, slab(YELLOW, railed(['#d8cba4'], { court: 1 }))], [-3328, 275, slab(YELLOW, railed(['#d8cba4'], { to: [0.84, -0.54], min: 16 }))],
  [-3268, 247, slab(YELLOW, { ...railed(['#d8cba4'], { to: [0.65, -0.76] }), pitch: 0.35 })],
  // North of Biskopsgatan's bend.
  [-3574, -64, slab(WHITE, { felt: '#b67d63', boxes: { col: RED, sill: 0.8, at: [0.3, 0.58, 0.85], wide: 2, to: [-0.97, 0.24] } })],
  [-3564, -23, slab(WHITE, { ...boxed([0.28, 0.78], 3), felt: '#b67d63' })], [-3530, -33, slab(CREAM, boxed([0.1, 0.32, 0.5, 0.68, 0.9], 2))],
  [-3541, -80, slab(YELLOW, boxed([0.2, 0.4, 0.6, 0.8], 3))], [-3494, -45, slab(CREAM, boxed([0.1, 0.4, 0.62, 0.9], 3))],
  [-3506, -91, slab(YELLOW)], [-3471, -103, slab(YELLOW)], [-3437, -121, slab(YELLOW)], [-3459, -55, slab(WHITE)],
  [-3543, -170, slab(WHITE, railed(['#8f8f8a'], { court: 1, every: 5 }))],
  // The two closed blocks east of the church, and what stands round the rock beside them.
  [-3134, -217, slab(WHITE, { felt: '#a8654b' })], [-3050, -218, slab(WHITE, { felt: '#9a604a' })],
  [-3048, -244.3, { style: PLAIN, walls: ['#b9a58a'], roof: 'gabled', pitch: 0.4, tiles: 2, trim: 1, seed: 6, plain: 1 }], // the shed in the yard of the second
  [-2985, -259, slab(CREAM)], [-2931, -262, slab(YELLOW)], [-2931, -224, slab(YELLOW, railed(['#8d8b84'], { to: SOUTH, every: 4 }))],
  [-2946, -181, slab(YELLOW, { ...railed(['#a0604f'], { to: SOUTH }), roof: 'hipped' })], [-2934, -145, slab(YELLOW, railed(['#a0604f'], { to: SOUTH }))],
  [-2979, -135, slab(CREAM, { roof: 'hipped' })],
  ...[[-2983, -100], [-2986, -62]].map(([x, z]) => [x, z, slab(WHITE, { ...boxed([0.4, 0.6], 2, ZINC), ...railed(['#e0ded6'], { to: WEST }) })]),
  // Four that step up the slope.
  ...[[-2931.6, -103.4], [-2936.6, -73.6], [-2941.3, -36], [-2968.8, -11.6]].map(([x, z]) => [x, z, low(CREAM, { ...railed(['#c9ced0'], { to: EAST }), roof: 'hipped', sheet: '#7d8081' })]),
  // Five white houses, much later, under sedum on the slope to the north.
  ...[[-2977, -306], [-2942, -305], [-2914, -322], [-2956, -346], [-2933, -372]].map(([x, z]) => [x, z, PENTHOUSE]),
];

const { LOOKS, named } = nameLooks('ovreEriksberg', HOUSES);
export { LOOKS };

export function settle(buildings) {
  const n = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) b.tops = houseAt(TOPS, b.r[0])?.[2];
  return n;
}
