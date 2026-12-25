// Engelbrektsgatan's front towards Heden, from Södra Vägen to Sten Sturegatan: three blocks in brick under red roofs. Fronts, floors and roofs are read off the city's air photo of about 2020, roofs
// checked with the aerial photo of 2025: docs/reference/heden.md. Metres along a wall count from its left end, seen from the street. Brick to the street, plaster to the yard.
import { LAMELLA, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const NW = [-0.62, 0.785], SW = [-0.79, -0.615], NE = [0.79, 0.61], S = [-0.66, -0.75];
const RED = '#9c5c53', PALE = '#cfc8bb', STONES = '#a59d93', IRON = '#2b2d2e', FRAME = '#d9d4ca';
const ORANGE = '#bd8a66', DARK = '#8f6c5f', EIGHTIES = '#a97a63';
const evenly = (L, n) => Array.from({ length: n }, (_, i) => +(((i + 0.5) * L) / n).toFixed(2));
const old = (wall, more) => ({ style: STONE, walls: [wall], brick: 1, seed: 85, dormers: 0, hall: 5, sheet: RED, roof: 'hipped', ...more });
const flats = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 1, seed: 90, plain: 1, dormers: 0, hall: 7, roof: 'hipped', ...more });
const stack = (to, m, w, floors, hex, more) => floors.map((k) => ({ kind: 'balcony', to, hex, k, w, m, ...more }));

// The corner of Södra Vägen: round, with four curved balconies above each other.
const CORNER = [782.55, -833.3];
const facet = (to, near) => ({ kind: 'rows', to, near, min: 2, wall: ORANGE, brick: 1, foot: 4, frame: '#6b4636', rows: [6, 10, 14, 17.9].map((y) => ({ y: y - 0.45, w: 1.05, h: 2.3, at: [1.2], trim: ['#c9a78c', 0.12] })) });
// The dark house at the east end: white frames round every window, joined by white bands; rusticated stone below.
const white = (to, at, min, door) => [
  { kind: 'rows', to, min, wall: '#84776a', brick: 1, foot: 4, frame: '#4a443f', rows: [5.9, 9.4, 12.9, 16.2].map((y, i) => ({ y, w: 1.15, h: i < 3 ? 2 : 1.7, at, trim: ['#dcdcd8', 0.16] })),
    ledges: [4.75, 6.98, 8.25, 10.48, 11.75, 13.98].map((y) => [y, 0.13, 0.05, '#dcdcd8']) },
  { kind: 'rows', to, min, wall: '#b4b0a8', top: 4, frame: '#4a443f', rows: [{ y: 2.1, w: 1.15, h: 2, at: at.filter((m) => m !== door) }], ledges: [0.9, 1.6, 2.3, 3, 3.6].map((y) => [y, 0.05, 0.03, '#8f8b84']).concat([[3.95, 0.22, 0.2, '#c9c6bf']]) }];

export const LOOKS = {
  ebCorner: old(ORANGE, { towers: [[785.9, -833.7, 3.2, 'dome', 0.2, 5, RED]], art: [
    { kind: 'eyelids', to: NW, min: 20, hex: RED, r: 0.85, at: [2.4, 4.9, 7.4, 16.9, 19.7] }, { kind: 'stepped', to: NW, min: 20, hex: PALE, wall: ORANGE, m: 11.9, w: 6.2, up: 5.4 },
    ...stack(NW, 10.6, 4.6, [2, 3, 4], PALE, { min: 20 }), ...stack(NW, 10.6, 4.6, [1], IRON, { min: 20 }),
    facet([-0.99, 0.12], CORNER), facet([-0.76, 0.65], [783.6, -831]), facet([-0.8, -0.59], [783.1, -835.5]), { kind: 'rondel', to: [-0.99, 0.12], near: CORNER, min: 2, hex: '#b9b6b0', at: [4, 8, 12, 16], r: 4.5, c: 3.3 },
    { kind: 'strips', to: S, min: 8, near: [787.5, -839.7], hex: RED, at: [[1.8, 2.8], [4.4, 5.4], [7, 8]] },
    { kind: 'stepped', to: [-0.42, -0.9], near: [792.8, -846.3], min: 6, hex: PALE, wall: ORANGE, m: 3.5, w: 5.6, up: 5.6 }, { kind: 'doorway', to: [-0.42, -0.9], near: [792.8, -846.3], min: 6, hex: '#5a3a28', stone: PALE, w: 2, h: 3.1, gabled: 1 }] }),
  // Its two dark neighbours, each with a gable of stone and balconies under it.
  ebBay: old(DARK, { art: [
    { kind: 'gable', to: NW, near: [806.95, -809.8], hex: RED, from: 0.1, w: 4.1, up: 2.3 }, { kind: 'stepped', to: NW, near: [806.95, -809.8], hex: PALE, wall: STONES, m: 2.9, w: 3.6, up: 4.6, back: 1.7 },
    ...stack(NW, 0, 3.6, [1, 2, 3, 4], IRON, { near: [811.2, -807.6] }), ...stack(NW, 1.9, 3.6, [2, 3, 4], PALE, { near: [804.25, -813.75] }), { kind: 'strips', to: NW, near: [811.2, -807.6], hex: RED, at: [[0.8, 1.9], [2.7, 3.8]] }] }),
  ebRound: old(DARK, { art: [
    { kind: 'gable', to: NW, min: 12, hex: STONES, from: 5.2, w: 4.9, up: 4 }, { kind: 'eyelids', to: NW, min: 12, hex: RED, r: 0.85, at: [1.8, 4, 11.5, 13.7] }, ...stack(NW, 7.65, 4, [2, 3, 4], PALE, { min: 12 }), ...stack(NW, 7.65, 4, [1], IRON, { min: 12 })] }),
  ebWhite: old('#84776a', { art: [...white(NW, [2, 6, 7.8, 9.6, 12.2, 14.4, 17.6, 19.8], 18, 9.6), { kind: 'doorway', to: NW, min: 18, hex: '#4a3328', stone: '#c9c6bf', w: 1.2, h: 2.6, m: 9.6 }, ...white(NE, evenly(26, 9), 20), ...white([-0.2, 0.98], [1.55], 2.5), ...stack(NW, 9.4, 6.4, [1], IRON, { min: 18 }), ...stack(NW, 9.4, 3, [2, 3], IRON, { min: 18 })] }),
  // One long house of the 1980s: bays of brick, balconies set in beside them, rows of glass along the foot of the roof.
  ebLong: flats(EIGHTIES, { sheet: '#8d5750', art: [
    { kind: 'bayed', lid: '#8d5750', to: NW, min: 40, hex: EIGHTIES, front: '#a8705a', frame: '#5a4136', from: 0, bays: [[4.4, 8.4, 2], [22.6, 28.4, 3], [51.6, 56.6, 2]], niches: [[8.4, 11.4], [28.4, 31.4], [48.4, 51.6]] },
    { kind: 'strips', to: NW, min: 40, hex: '#7b4038', at: [[4.7, 8.2], [13.2, 15.6], [17.4, 20.6], [22.7, 28.3], [31, 38.4], [41, 44.4], [46, 48.2], [51.8, 56.4], [58, 61.2]] },
    { kind: 'bayed', lid: '#8d5750', to: SW, min: 20, hex: EIGHTIES, front: '#a8705a', frame: '#5a4136', from: 0, bays: [[4.8, 9.4, 1]], niches: [[9.4, 12]] }, { kind: 'strips', to: SW, min: 20, hex: '#7b4038', at: [[5.2, 9], [12.4, 16], [18, 19.4], [21.6, 22.8]] }] }),
  ebNorthCorner: flats('#b08268', { sheet: '#a5604f', art: [
    { kind: 'bayed', lid: '#a5604f', to: NW, min: 18, hex: '#b08268', front: '#8d5f4c', frame: '#5a4136', from: 2, bays: [[11.4, 13.4, 1]], niches: [[4.1, 6.3]], low: 2 }, { kind: 'strips', to: NW, min: 18, hex: '#a5604f', at: [2.5, 5.3, 8.6, 11.9, 14.9, 17.5].map((m) => [m - 0.65, m + 0.65]) },
    { kind: 'bayed', to: [-1, 0.07], near: [916.25, -726.6], min: 3, hex: '#b08268', front: '#8d5f4c', niches: [[0.3, 3.9]], low: 2 },
    { kind: 'strips', to: SW, min: 18, hex: '#a5604f', at: [3.7, 6.6, 9.8, 13.2, 16.4, 19.6].map((m) => [m - 0.65, m + 0.65]) }, { kind: 'bayed', lid: '#a5604f', to: SW, min: 18, hex: '#b08268', front: '#8d5f4c', frame: '#5a4136', from: 2, bays: [[8.6, 13, 2]], niches: [[15.6, 18.2]], low: 2 }] }),
  ebPale: flats('#d3c5ae', { brick: 0, hall: 6, sheet: '#9c4a4c', art: [
    { kind: 'bayed', to: NW, hex: '#dcccaa', front: '#4b4640', frame: FRAME, smooth: 1, bays: [[7.7, 10.4, 1]], niches: [[4.9, 7.7]] }, { kind: 'strips', to: NW, hex: '#6d3c38', at: [[1, 3.2], [6.6, 8.8], [12, 14.2]] }] }),
  ebBrown: old('#8a6a58', { hall: 6, sheet: '#a04f4b', art: [{ kind: 'strips', to: NW, min: 20, hex: '#a04f4b', at: [9.7, 12.8, 15.5, 18.4, 21.8].map((m) => [m - 0.6, m + 0.6]) }, { kind: 'turrets', to: NW, min: 20, hex: '#c08e68', sheet: '#c9c6bf', at: [0.5], w: 1, from: 3.2, top: 19.4 }] }),
  ebCopper: flats('#7d5146', { hall: 6, sheet: '#8fbfa8' }),
  ebPink: old('#dcc9c0', { brick: 0, hall: undefined, sheet: '#625a66', dormers: 1 }),
  ebPeach: old('#dfb18c', { brick: 0, hall: undefined, sheet: '#625a66', dormers: 1 }),
  ebPeachRed: old('#dfb18c', { brick: 0, hall: undefined, dormers: 1 }),
  // Two pavilions of a preschool on Heden, there for a time.
  ebPavilion: { style: LAMELLA, walls: ['#e6e6e2'], roof: 'flat', cap: '#dcdcd8', plain: 1, noPlant: 1, stack: 0, hall: 2 },
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [800, -835, 'ebCorner', 20.8, 2], [817, -819, 'ebBay', 18.8, 2], [824, -813, 'ebRound', 18.6, 2], [843, -799, 'ebWhite', 18.8, 2], [887, -763, 'ebLong', 20.2, 2], [917, -768, 'ebCopper', 17.5, 2],
  [929, -729, 'ebNorthCorner', 20, 2], [944, -713, 'ebPale', 19.4, 2], [962, -701, 'ebBrown', 18.8, 2], [816, -855, 'ebPink', 20.6, 2], [823, -868, 'ebPeach', 21.3, 2], [842, -883, 'ebPeachRed', 21, 2], [829, -712, 'ebPavilion', 7, 2], [836, -689, 'ebPavilion', 7, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
