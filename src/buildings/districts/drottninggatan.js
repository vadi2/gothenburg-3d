// Houses inside the moat after the National Heritage Board's photos of November 2012 to March 2014: Drottninggatan between Västra and Östra Hamngatan, the corners of Västra Hamngatan at
// Södra Larmgatan, and by the moat the round corner on Stora Nygatan and the old cinema on Östra Larmgatan. Roofs off the city's aerial photo of 2025, eaves off its base map.
// What was seen on each and what is a guess: docs/reference/drottninggatan.md. Cut and added outlines: pipeline/blocks/vastra_hamngatan_corner.py, pipeline/missing_houses.json.
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { keepDecks } from './settle.js';
import { CLOSED } from './rows.js';
import { dormers, foot, mansard } from './viktoriagatan.js';

const N = [-0.28, 0.96], S = [0.26, -0.97], E = [0.96, 0.28], W = [-0.96, -0.28];
const RED = '#a5524f', TILES = '#b4573c';

/** `n` windows spread evenly over a wall of `L` metres. */
const even = (L, n, edge = 0) => Array.from({ length: n }, (_, i) => +(edge + ((i + 0.5) * (L - 2 * edge)) / n).toFixed(2));
/** The floors above the shops of one front of `L` metres: `rows` as [middle, width, height, more]. It is meant for that wall alone, so for walls of about its length. */
const front = (to, L, n, { wall, from = 4, frame: hex, trim, ledges, brick }, rows) => ({
  kind: 'rows', to, min: L - 1.2, max: L + 1.2, wall, foot: from, frame: hex, ledges, brick, rows: rows.map(([y, w, h, more]) => ({ y, w, h, at: even(L, n), trim, ...more })),
});
const stone = (wall, hall, more) => ({ style: STONE, walls: [wall], plain: 1, seed: 110, hall, dormers: 0, ...more });

const D15 = { wall: '#cdbfa7', frame: '#c9cbc6', trim: ['#dacdb6', 0.13], ledges: [[4, 0.3, 0.2, '#8c8478'], [7.4, 0.14, 0.1, '#dacdb6'], [10.35, 0.18, 0.14, '#dacdb6'], [12.2, 0.3, 0.4, '#dacdb6']] };
const D15_ROWS = [[5.85, 1.15, 1.95, { frame: '#76878b' }], [8.95, 1.1, 1.9, { head: 1 }], [11.35, 1, 0.75, { bars: 1, cross: 1 }]];
const D17 = { wall: '#d5cba8', from: 1.1, frame: '#3b3430', trim: ['#dedbcd', 0.16], ledges: [[1, 0.12, 0.08, '#62656a'], [7.95, 0.3, 0.25, '#d9cda4'], [11.2, 0.3, 0.4, '#c9bc92']] };
const D17_ROWS = [[2.75, 1, 1.5], [6, 1.1, 2], [9.7, 1, 1.35]];
const D21 = { wall: '#cbc4b6', frame: '#8b6353', trim: ['#d9d3c6', 0.16], ledges: [[4, 0.35, 0.3, '#d3ccbe'], [8.05, 0.16, 0.12, '#d9d3c6'], [11.8, 0.4, 0.45, '#d9d3c6']] };
const D21_ROWS = [[6.25, 1.15, 2.1, { sill: '#d9d3c6' }], [9.9, 1.1, 1.85, { sill: '#d9d3c6' }]];
const GREY = '#a8a097';
const D22 = { wall: '#d3a59d', frame: '#6d3338', trim: [GREY, 0.2], ledges: [[3.95, 0.25, 0.14, GREY], [7.9, 0.28, 0.16, GREY], [10.35, 0.35, 0.45, '#8f8a84']] };
const pinkTop = (L, n) => [9.25, L / n - 0.42, 1.75, { at: even(L, n), trim: [GREY, 0.22] }]; // window by window between grey stone posts
const pink = (to, L, n, top) => { const o = front(to, L, n, D22, [[6, 1.15, 2.2, { head: 1, tips: 1, sill: GREY }], pinkTop(L, top)]); return o; };
const D25 = { wall: '#e2ddd0', frame: '#7a3035', trim: ['#ebe7dc', 0.12], ledges: [[4, 0.3, 0.25], [8.4, 0.35, 0.4]] };
const D25_ROWS = [[6.25, 1.1, 1.95]];
const D29 = { wall: '#c6bfb3', frame: '#4b5553', ledges: [[4, 0.25, 0.16], [9.25, 0.3, 0.35]] };
const D31 = { wall: '#d8cfbd', frame: '#3d3531', trim: ['#e2dac9', 0.16], ledges: [[3.7, 0.45, 0.3, '#e2dac9'], [7.35, 0.14, 0.12, '#e2dac9'], [9.7, 0.45, 0.45, '#e2dac9']] };
const D33 = { wall: '#e6e0d0', from: 0.5, frame: '#8d3036', trim: ['#efeadd', 0.2], ledges: [[0.4, 0.3, 0.12], [3.9, 0.5, 0.35], [7.75, 0.4, 0.3], [10.1, 0.4, 0.5]] };
const D35 = { wall: '#dccca4', frame: '#e6e4dc', trim: ['#e9e6dc', 0.16], ledges: [[4, 0.18, 0.16, '#4b4c4e'], [10.45, 0.35, 0.4, '#d6cbb0']] };
const D30 = { wall: '#a2a29d', from: 3.6, frame: '#6d4f41', ledges: [[4.05, 0.28, 0.35, '#3a4a42'], [6.85, 0.08, 0.1, '#8f8f8a'], [9.35, 0.08, 0.1, '#8f8f8a'], [11.15, 0.35, 0.7, '#55504b']] };
const D69 = { wall: '#b2b1a9', frame: '#8ba79c', trim: ['#bebdb4', 0.18], ledges: [[4, 0.3, 0.22, '#bebdb4'], [13.6, 0.4, 0.5, '#a5a49c']] };
const OCEAN = { wall: '#e8e4da', from: 1, frame: '#70392f', trim: ['#f0ede5', 0.18], ledges: [[0.95, 0.14, 0.12, '#a9a69e'], [4.9, 0.4, 0.28], [9.1, 0.12, 0.1], [12.4, 0.5, 0.5]] };
const ocean = (to, L, n, arches = []) => {
  const all = even(L, n), low = all.filter((_, i) => !arches.includes(i));
  return front(to, L, n, OCEAN, [[3, 1.2, 1.9, { at: low, trim: undefined }], ...(arches.length ? [[2.85, 1.2, 1.5, { at: all.filter((_, i) => arches.includes(i) && i !== 5), arch: 1, trim: undefined }]] : []), [6.95, 1.2, 2.3, { head: 1, sill: '#f0ede5' }], [10.75, 1.15, 1.7, { sill: '#f0ede5' }]]);
};
// The white corner: a wall of sheet, small windows in pairs of panes, tall glass over the shops.
const SHEET = '#e6e4df', PANES = '#b9c2c2';
const white = (to, part, L, at, w, bars, wide) => ({ kind: 'rows', to, part, min: 9, wall: SHEET, foot: 3.6, frame: PANES, rows: [{ y: 5.3, w: wide ?? w * 1.25, h: 2.2, at, bars, cross: 1 }, ...[8.45, 11.25, 14.05, 16.8].map((y) => ({ y, w, h: 1.45, at, bars, cross: 1 }))] });
const WETTER = { wall: '#c4b18c', brick: 1, frame: '#6f4335', ledges: [[4, 0.3, 0.2, '#c8bfae'], [8.4, 0.16, 0.08, '#a5916d'], [12.95, 0.45, 0.4, '#a5916d']] };
const BAST = { wall: '#d9d3c5', frame: '#5d6b6e', trim: ['#e4dfd3', 0.12] };
const bast = (to, L, n) => front(to, L, n, { ...BAST, ledges: [[4.3, 0.35, 0.4, '#5f8f7e'], [14.95, 0.45, 0.45, '#e4dfd3']] }, [[6.4, 1.5, 2.1, { bars: 3, at: even(L, n, 1) }], [10.1, 1.1, 1.75, { at: even(L, n, 1) }], [13.6, 1.1, 1.75, { at: even(L, n, 1), sill: '#e4dfd3' }]]);
const CINE = { cream: '#e3dac4', white: '#e4dfd1', brick: '#ab9873', frame: '#7c3f33' };
const cinema = (to, L, n) => [
  { kind: 'rows', to, min: L - 1.5, max: L + 1.5, wall: CINE.white, foot: 0.4, top: 5.1, frame: '#4a4440', rows: [{ y: 1.95, w: 1.75, h: 2.7, at: even(L, n), arch: 1, bars: 2, cross: 1, trim: ['#d3ccba', 0.22] }], ledges: [[0.35, 0.25, 0.12, '#a9a196'], [4.9, 0.3, 0.3]] },
  { kind: 'rows', to, min: L - 1.5, max: L + 1.5, wall: CINE.brick, brick: 1, foot: 5.1, top: 12.6, frame: CINE.frame, rows: [6.95, 10.5].map((y) => ({ y, w: 1.35, h: 2.2, at: even(L, n), bars: 3, cross: 3 })) },
  { kind: 'posts', to, min: L - 1.5, max: L + 1.5, hex: CINE.cream, at: Array.from({ length: n + 1 }, (_, i) => (i * L) / n), w: 0.8, from: 5.2, top: 12.6 },
  { kind: 'rows', to, min: L - 1.5, max: L + 1.5, wall: CINE.cream, foot: 12.6, frame: CINE.frame, rows: [{ y: 14.4, w: 1.35, h: 1.8, at: even(L, n), bars: 3, cross: 3 }], ledges: [[12.55, 0.45, 0.4], [15.5, 0.45, 0.55]] },
];

export const LOOKS = {
  // Drottninggatan 15: beige plaster of 1879 over grey-brown shops, a low top floor. No 11, the "Dutch house": grey-green, big arches, a grey mansard over two low floors.
  drBeige: stone('#c6b9a2', 4, { ...foot('#8c8478', 0, 4), sheet: '#9c4a45', roof: 'hipped', pitch: 0.2, art: [front(N, 10.6, 4, D15, D15_ROWS), front(E, 24.9, 9, D15, D15_ROWS)] }),
  drGreen: stone('#abb1a7', 2, { ...foot('#abb1a7', 0, 4), ...mansard('#59625f', '#8d9f94', 3.6), eaves: 0.35, art: [
    front(N, 27, 9, { wall: '#abb1a7', frame: '#3f5a50', trim: ['#b6bab1', 0.12], ledges: [[4.15, 0.3, 0.12, '#9da399'], [7.9, 0.3, 0.4, '#4d5653']] }, [[6.2, 1.15, 1.75]]),
    { kind: 'stonearches', to: N, min: 25, wall: '#abb1a7', dark: '#9da399', frame: '#3f5a50', every: 4.5, rise: 0.95 }, { ...dormers(N, '#59625f', 3.4, { w: 1.4, h: 1.2, back: 0.5, y: 0.8 }), min: 25 }] }),
  // No 17 to 19: rough pale yellow over a smooth grey base, few openings below.
  drPale: stone('#d5cba8', 3, { ...foot('#62656a', 0, 1), blind: 1, sheet: '#85797c', roof: 'hipped', pitch: 0.24, art: [front(N, 23.8, 8, D17, D17_ROWS), front(W, 24.9, 8, D17, D17_ROWS), { kind: 'doorway', to: N, min: 20, hex: '#4b3b32', stone: '#dedbcd', w: 1.3, h: 2.6, m: 13.4 }] }),
  // No 21 to 23 and round the corner: grey-beige with mouldings, a red mansard with a row of dormers.
  drMould: stone('#cbc4b6', 3, { ...foot('#cbc4b6', 0, 4), ...mansard(RED, RED, 2.7), eaves: 0.4, art: [front(N, 30.5, 11, D21, D21_ROWS), front(E, 22.8, 8, D21, D21_ROWS), { ...front([0.45, 0.89], 3.1, 1, D21, D21_ROWS), min: 2.6 },
    { ...dormers(N, RED, 2.8, { w: 1.2, h: 1.5, back: 0.5 }), min: 29 }, { ...dormers(E, RED, 2.8, { w: 1.2, h: 1.5, back: 0.5 }), min: 22 }] }),
  // No 22: pink with grey stone of 1904, the top floor a row of posts, the corner cut off.
  drPink: stone('#d3a59d', 3, { ...foot('#b0afab', 0, 4), sheet: '#a0605f', roof: 'hipped', pitch: 0.3, eaves: 0.5, art: [pink(S, 22.9, 8, 13), pink(E, 14.4, 5, 8), { ...pink([0.9, -0.44], 3.44, 1, 1), min: 3 }] }),
  // No 25, a merchant's house of 1813: cream over grooved stone, round dormers in red sheet.
  drCream: stone('#e2ddd0', 2, { ...foot('#dcd6c8', 0, 4), ...mansard(RED, RED, 2.5), eaves: 0.45, art: [front(N, 19, 7, D25, D25_ROWS), front(W, 10.7, 4, D25, D25_ROWS), { ...front([-0.88, 0.47], 3.6, 1, D25, D25_ROWS), min: 3 },
    { kind: 'shops', glass: 1, to: N, min: 18, wall: '#dcd6c8', grooves: '#bdb6a6', top: 4, frame: '#54373a', at: [[1, 3.6], [4.6, 7.2], [8.2, 9.6, 1], [10.6, 13.2], [14.2, 15.4, 1], [16, 18.2]] }, { kind: 'shops', glass: 1, to: W, min: 10, wall: '#dcd6c8', grooves: '#bdb6a6', top: 4, frame: '#54373a', at: [[0.9, 3], [3.9, 6], [7, 9.6]] },
    { ...dormers(N, RED, 2.7, { w: 1.25, h: 1.15, back: 0.5, arch: 0.4 }), min: 18 }, { ...dormers(W, RED, 2.7, { w: 1.25, h: 1.15, back: 0.5, arch: 0.4 }), min: 10 }] }),
  drPlain: stone('#c6bfb3', 3, { ...foot('#c6bfb3', 0, 4), sheet: RED, art: [front(N, 10.7, 4, D29, [[5.95, 1.15, 1.8], [8.2, 1.1, 1.35]])] }),
  // No 31: stucco of 1887, a small gable over each window of the first floor, thin iron columns between the shops.
  drGables: stone('#d8cfbd', 3, { ...foot('#d8cfbd', 0, 4), ...mansard(RED, RED, 2.5), eaves: 0.5, art: [front(N, 19.1, 8, D31, [[5.75, 1.15, 1.9, { head: 1, tips: 1 }], [8.55, 1.1, 1.6]]),
    { kind: 'shops', glass: 1, to: N, min: 18, wall: '#d8cfbd', top: 3.75, frame: '#2f2b29', at: [[0.8, 4.4], [5, 8.4], [9, 10.4, 1], [11, 13.6], [14.2, 18.4]] }, dormers(N, RED, 2.4, { w: 1.15, h: 1.3, back: 0.5, min: 18 })] }),
  // No 33, a savings bank of 1886: round arches below, tall ones between half columns above.
  drBank: stone('#e6e0d0', 3, { ...foot('#e6e0d0', 0, 4), blind: 1, sheet: '#7f8a8c', roof: 'flat', art: [
    front(N, 15.3, 6, D33, [[2.1, 1.3, 2, { at: even(15.3, 6).slice(0, 5), arch: 1, bars: 1, cross: 1 }], [5.7, 1.25, 1.9, { arch: 1 }], [9.05, 1.15, 1.45]]),
    { kind: 'posts', to: N, min: 14, hex: '#efeadd', at: Array.from({ length: 7 }, (_, i) => (i * 15.3) / 6), w: 0.42, from: 4.4, top: 7.75, out: 0.28 },
    { kind: 'doorway', to: N, min: 14, hex: '#7a4426', stone: '#efeadd', w: 1.9, h: 3.1, m: 14 }] }),
  // No 35: rough yellow and white over dark granite.
  drGranite: stone('#dccca4', 3, { ...foot('#4f5052', 0, 4), sheet: RED, roof: 'gabled', art: [front(N, 18.8, 8, D35, [[5.7, 1.15, 1.75], [8.85, 1.1, 1.65]]), dormers(N, '#7c3a3a', 4.7, { w: 1.2, h: 0.9, back: 0.9, y: 0.4, arch: 0.4, min: 18 })] }),
  // No 30: smooth grey, three ribbons of windows, a dark green ledge over the shops.
  drRibbon: stone('#a2a29d', 4, { ...foot('#8f8f8a', 0, 4), roof: 'flat', deck: ['#727d81'], art: [front(S, 23.2, 20, D30, [5.55, 8.05, 10.35].map((y) => [y, 0.8, 1.55, { bars: 1, cross: 1 }]))] }),
  // No 69 of 1853: grey blocks with pale green windows, arches below, slits under the eaves.
  drBlocks: stone('#b2b1a9', 4, { ...foot('#b2b1a9', 0, 4), art: [front(N, 18, 7, D69, [[6.2, 1.15, 2.1, { head: 1 }], [10, 1.1, 1.85, { sill: '#a5a49c' }], [12.75, 0.75, 0.4, { bars: 1, cross: 1, frame: '#55564f' }]])] }),
  // The insurance company's house on Västra Hamngatan: white, three floors, a gable over the five middle windows.
  drOcean: stone('#e8e4da', 3, { ...foot('#a9a69e', 0, 1), blind: 1, sheet: '#a3c4bd', eaves: 0.4, art: [ocean(W, 30.2, 11, [3, 4, 5, 6, 7]), ocean(N, 27.3, 9),
    { kind: 'raised', to: W, min: 28, hex: '#e8e4da', trim: '#f0ede5', frame: '#70392f', sheet: '#a3c4bd', m: 15.1, w: 14, up: 0.1, rise: 2.7, n: 0, deep: 9, eye: [1.1, 1.1, 1] },
    { kind: 'doorway', to: W, min: 28, hex: '#4a342b', stone: '#b9b3a8', w: 1.7, h: 3, m: 15.1 }] }),
  // The office house of the thirties at the corner of Södra Larmgatan, in white sheet; its corner stands a storey higher, with three broad windows a floor.
  drWhite: stone(SHEET, 6, { ...foot('#3c4042', 0, 3.6), roof: 'flat', deck: ['#a9d4c3'], cap: '#7fae9c', art: [
    white([0.43, -0.9], [0.83, 1], 33.2, [3], 2.2, 3, 4.2), white([0.43, -0.9], [0, 0.83], 33.2, even(27.5, 13), 1.05, 2, 1.7), white(E, undefined, 13.7, [4.6, 7.4, 10.2], 2.3, 3)],
  tower: { style: CLOSED, noPlant: 1, ring: [-155.7, -488.8, -160.7, -491.2, -164.6, -477.2, -159.7, -475.7], h: 20.6, wall: SHEET, cap: '#8fb5a6' } }),
  drBrow: stone('#cfc5b0', 4, { ...foot('#8d857a', 0, 4), sheet: '#8fa39c', roof: 'hipped', pitch: 0.4, eaves: 0.4, art: [front(E, 18.8, 7, { wall: '#cfc5b0', frame: '#5f4239', ledges: [[4, 0.2, 0.12], [13.1, 0.4, 0.45, '#5f7a70']] }, [[5.7, 0.95, 1.6], [8.8, 0.95, 1.6], [11.8, 0.95, 1.4]])] }),
  // The bookshop's corner of the 1860s: yellow brick in patterns over plain plaster, a frieze of small brackets; and its white neighbour of four floors.
  drBooks: stone('#c4b18c', 3, { brick: 1, ...foot('#cbc2b1', 0, 4), sheet: '#a3403f', roof: 'hipped', pitch: 0.3, eaves: 0.4, art: [front(W, 21.1, 9, WETTER, [[6.4, 1.2, 2.1], [10.5, 1.2, 2]]), front([-0.47, -0.88], 5.1, 2, WETTER, [[6.4, 1.2, 2.1], [10.5, 1.2, 2]]), front([0.5, -0.86], 27.9, 10, WETTER, [[6.4, 1.2, 2.1], [10.5, 1.2, 2]]),
    { kind: 'posts', to: W, min: 20, max: 24, hex: '#b7a580', at: Array.from({ length: 10 }, (_, i) => (i * 21.1) / 9), w: 0.4, from: 4.3, top: 12.2, out: 0.09 },
    ...[W, [0.5, -0.86], [-0.47, -0.88]].map((to) => ({ kind: 'brackets', to, min: 5, max: 29, hex: '#b7a580', dark: '#a5916d', every: 0.62, h: 0.45, top: 12.95 }))] }),
  drNorth: stone('#e0dcd4', 4, { ...foot('#c9c4ba', 0, 4), sheet: '#9e6260', eaves: 0.4 }),
  // Stora Nygatan 33, as it became in 1929: light plaster, a copper ledge over the shops, the top floor behind a railing, a round corner a floor higher.
  drRound: stone('#d9d3c5', 4, { ...foot('#d9d3c5', 0, 4.3), roof: 'flat', deck: ['#a9d8c8'], set: [2.6, 1.7, '#cfc6b4'], cap: '#a9d8c8', noPlant: 1, art: [bast([-0.8, -0.6], 15.3, 6), bast([0.07, -1], 17.4, 5),
    ...[[-0.8, -0.6, 15.3], [0.07, -1, 17.4]].map(([e, n, L]) => ({ kind: 'toprail', to: [e, n], min: L - 1, max: L + 1, hex: '#55706a' }))],
  towers: [[247.1, -338.8, 3.4, 'plate', 3.4, 0, '#8fa9a0']] }),
  // The former cinema of 1917: white arches, yellow brick between white pilasters, a cream top floor, a steep roof of orange tiles with dormers.
  drCinema: stone(CINE.cream, 4, { ...foot(CINE.white, 0, 5), blind: 1, tiled: 1, ...mansard(TILES, '#a9544f', 4), eaves: 0.5, art: [...cinema([-0.8, -0.61], 39.8, 12), ...cinema([-0.63, 0.77], 30.4, 9),
    ...[[-0.8, -0.61, 38], [-0.63, 0.77, 29]].map(([e, n, min]) => dormers([e, n], '#8e4b42', 3.4, { w: 1.3, h: 1.2, back: 0.8, y: 0.8, min }))] }),
  // The fire brigade's pump house: yellow-brown brick, arched windows, a gate in the gable.
  drPumps: stone('#a69171', 1, { brick: 1, ...foot('#b5aa97', 0, 0.5), blind: 1, roof: 'gabled', sheet: '#a0605f', art: [
    { kind: 'rows', to: E, min: 17, wall: '#a69171', brick: 1, foot: 0.5, frame: '#3b4b49', rows: [{ y: 1.75, w: 1.05, h: 1.5, at: even(18.2, 6), arch: 1, cross: 3 }] },
    { kind: 'rows', to: W, min: 17, wall: '#a69171', brick: 1, foot: 0.5, frame: '#3b4b49', rows: [{ y: 1.75, w: 1.05, h: 1.5, at: even(18.2, 6), arch: 1, cross: 3 }] },
    { kind: 'doorway', to: [-0.29, 0.96], min: 11, max: 13, hex: '#23352f', stone: '#8a775a', w: 2.1, h: 2.8, m: 4.6 }] }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [-120, -231, 'drBeige'], [-139, -230, 'drGreen', 8.2, 2], [-93, -213, 'drPale'], [-70, -208, 'drMould'], [-62, -186, 'drPink'], [-36, -198, 'drCream'], [-12, -190, 'drPlain'], [3, -185, 'drGables'], [18, -183, 'drBank'], [38, -175, 'drGranite'], [-5, -170, 'drRibbon', 11.5, 2],
  [346, -88, 'drBlocks'], [-190, -245, 'drOcean'], [-168, -484, 'drWhite'], [-168, -466, 'drBrow', 14.05, 2], [-125, -462, 'drBooks', 13.4, 2], [-136, -418, 'drNorth'], [240, -325, 'drRound', 18, 2], [217, -296, 'drCinema'], [-272, -553, 'drPumps'],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  keepDecks(buildings, LOOKS, /^dr(Ribbon|White|Round)$/);
  return found;
}
