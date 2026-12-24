// Stora Nygatan along the moat, from Bastionsplatsen to Södra Hamngatan: thirteen houses, each with a front and a roof of its own. Fronts are read off the photos in the city's report on the
// south-east of the old town, heights off its base map, roofs off the aerial photo of 2025: docs/reference/stora-nygatan-ostra-hamngatan.md. Which outline is which house follows from their order
// and their roofs. Sides that no photo shows have ordinary windows. The synagogue between them is in features/landmarks/centre.js, the yellow house at Södra Hamngatan in johanna.js.
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const evenly = (L, n) => Array.from({ length: n }, (_, i) => +(((i + 0.5) * L) / n).toFixed(2));
const house = (wall, sheet, more) => ({ style: STONE, walls: [wall], seed: 110, dormers: 0, sheet, ...more });
/** Two iron balconies above each other, their middle `m` metres from the start of the wall that faces `to`. */
const stack = (to, m, w, floors = [1, 2], more) => floors.map((k) => ({ kind: 'balcony', to, hex: '#2b2d2e', k, w, m, ...more }));

const COPPER = '#a5c0b2', WHITE = '#dedad0', IRON = '#2b2d2e', RED = '#5d2c2b';
const BRICK = '#8f7d5f', OLIVE = '#a68e62', ORNATE = '#bfa574', GREY = '#a5a591', ORANGE = '#ac7a50';
const cellar = (at) => ({ y: 0.55, w: 0.75, h: 0.45, at, bars: 3, cross: 1, frame: '#2e2c2a' });

// The house south of the synagogue: wide white frames round dark red windows.
const framed = (to, at, more) => ({ kind: 'rows', to, wall: BRICK, brick: 1, frame: RED, rows: [cellar(at), { y: 2.9, w: 1.1, h: 2, at, trim: [WHITE, 0.2], sill: WHITE }, { y: 7, w: 1.15, h: 2.4, at, trim: [WHITE, 0.2], head: 1, sill: WHITE }, { y: 10.8, w: 1.1, h: 1.9, at, trim: [WHITE, 0.2], sill: WHITE }],
  ledges: [[1.05, 0.12, 0.1, '#7d6f58'], [5, 0.22, 0.14, WHITE], [12.2, 0.5, 0.35, WHITE]], ...more });
// Its counterpart to the north: two high floors, the upper one a row of tall narrow windows.
const LOGGIA = evenly(24.5, 11);
// The house full of ornament: round arches below, a carved row and a dark cornice under the red roof.
const ornate = (to, at) => [{ kind: 'rows', to, wall: ORNATE, frame: '#4c5650', rows: [cellar(at), { y: 2.6, w: 1, h: 1.7, arch: 1, at, trim: ['#d2bd90', 0.22], sill: '#d2bd90' }, { y: 7, w: 1.05, h: 2.35, at, trim: ['#d2bd90', 0.18], head: 1, sill: '#d2bd90' }, { y: 11, w: 1.05, h: 2.1, at, trim: ['#d2bd90', 0.18], sill: '#d2bd90' }],
  ledges: [[1.05, 0.14, 0.12], [5.2, 0.32, 0.2, '#cbb486'], [9.1, 0.16, 0.12, '#cbb486']] }, { kind: 'brackets', to, hex: '#d2bd90', dark: '#4a3b31', every: 0.8, h: 0.5 }];
const GREEN9 = evenly(25, 9), GREEN6 = [...GREEN9.slice(0, 3), ...GREEN9.slice(6)], GREEN3 = GREEN9.slice(3, 6), PLAIN_TRIM = ['#b8b8a6', 0.14];
// The office workers' house: six floors in orange brick, the lowest in rough dark stone.
const tall = (to, at, wide = 0) => [{ kind: 'rows', to, wall: ORANGE, brick: 1, foot: 4.3, frame: '#4a3a30', rows: [6.3, 9.7, 12.9, 16.1].map((y, i) => ({ y, w: wide && i === 0 ? wide : 1.15, h: i ? 1.9 : 2.2, bars: wide && i === 0 ? 3 : 2, at })).concat({ y: 19.1, w: 0.85, h: 1.2, at }), ledges: [[17.9, 0.22, 0.18, '#9a6c47']] },
  { kind: 'rows', to, wall: '#77706a', top: 4.3, frame: '#3a322c', rows: [{ y: 1.9, w: wide || 1.3, h: 1.9, arch: wide ? 0 : 1, bars: wide ? 3 : 2, at }], ledges: [[4.3, 0.3, 0.3, '#77706a']] }];
// The brick house with the white turrets at Drottninggatan; its corner is a tower of four floors.
const LIGHT = '#d5cdbd', PINK = '#b3948a', E = [0.961, 0.277], S = [0.266, -0.964];
const towerSide = (to, part, m, d, bare) => [{ kind: 'rows', to, part, min: 5, wall: OLIVE, brick: 1, foot: 3.8, top: 15.9, frame: '#5a3a34', rows: [{ y: 6.2, w: 1.15, h: 2.1, at: [m - d, m + d], trim: [LIGHT, 0.12] }, { y: 9.5, w: 1.15, h: 1.5, arch: 1, at: [m - d, m + d], trim: [LIGHT, 0.12] }, { y: 13.3, w: 0.7, h: 1, arch: 1, bars: 1, at: [m - 1.05, m, m + 1.05], trim: [LIGHT, 0.12] }],
  ledges: [[3.7, 0.25, 0.16, LIGHT], [7.9, 0.2, 0.12, LIGHT], [11.6, 0.35, 0.2, LIGHT], [15.3, 0.6, 0.3, LIGHT]] },
{ kind: 'rows', to, part, min: 5, wall: PINK, top: 3.7, frame: '#5a3a34', rows: bare ? [] : [{ y: 1.9, w: 1.1, h: 1.4, arch: 1, at: [m - d, m + d], trim: ['#c4aaa0', 0.12] }] }];
const beside = (to, part, at) => [{ kind: 'rows', to, part, wall: OLIVE, brick: 1, foot: 3.8, frame: '#5a3a34', rows: [6.2, 10].map((y) => ({ y, w: 1.05, h: 1.95, at, trim: [LIGHT, 0.12], sill: LIGHT })), ledges: [[3.7, 0.25, 0.16, LIGHT], [7.9, 0.16, 0.1, LIGHT], [12, 0.45, 0.3, LIGHT]] },
  { kind: 'rows', to, part, wall: PINK, top: 3.7, frame: '#5a3a34', rows: [{ y: 2.1, w: 1.05, h: 1.8, at, trim: ['#c4aaa0', 0.12] }] }];
const C = [435.3, -49.2], on = (e, w) => [C[0] - 0.277 * e - 0.964 * w, C[1] + 0.961 * e - 0.266 * w];

export const LOOKS = {
  syDome: house('#dcdad2', '#96483e', { foot: [4, '#80868b'], dormers: 1, cap: '#7d3a36', towers: [[306.2, -336.6, 2.4, 'dome', 0.9, 1]] }),
  syOchre: house('#cba974', '#96483e', { dormers: 1 }),
  syKontor: house(ORANGE, '#4a4e52', { brick: 1, hall: 6, cap: '#3c4046', towers: [[333.3, -304.2, 2.4, 'cone', 1.2, 1], [310, -306.6, 2.7, 'dome', 0.6, 1, '#8fb5a4']], art: [
    ...tall([0.99, 0.13], [4.2, 7, 9.8, 12.6, 15.4, 18.2, 21, 23.8]), ...tall([0.1, -0.995], [4.4, 8.6, 12.8, 17], 2.6), ...tall([-0.645, -0.764], evenly(19.4, 6).slice(0, 5)),
    ...stack([0.99, 0.13], 11.2, 4.4, [2, 3, 4]), ...stack([0.1, -0.995], 10.7, 7.5, [2])] }),
  syGable: house(GREY, COPPER, { hall: 3, art: [
    { kind: 'rows', to: [0.993, 0.116], wall: GREY, frame: '#5b5a50', rows: [{ y: 2.2, w: 1.05, h: 1.7, at: GREEN9, trim: PLAIN_TRIM }, { y: 5.9, w: 1.05, h: 2, at: GREEN9, trim: PLAIN_TRIM, sill: '#b8b8a6' }, { y: 9.3, w: 1.05, h: 1.8, at: GREEN6, trim: PLAIN_TRIM, sill: '#b8b8a6' }, { y: 9.2, w: 1.05, h: 1.5, arch: 1, at: GREEN3, trim: PLAIN_TRIM }],
      ledges: [[3.8, 0.2, 0.14, '#b8b8a6'], [7.6, 0.14, 0.1, '#b8b8a6'], [10.9, 0.4, 0.3, '#b8b8a6']] },
    { kind: 'raised', to: [0.993, 0.116], hex: GREY, trim: '#b8b8a6', frame: '#d5d5c8', sheet: '#93b3a4', w: 8.4, up: 2.3, rise: 1.3, n: 4, deep: 4 }, ...stack([0.993, 0.116], 12.5, 6, [1])] }),
  syOrnate: house(ORNATE, '#a4483f', { cap: '#8a3038', towers: [[323.2, -227.8, 2, 'cone', 2.8, 3]], art: [
    ...ornate([0.993, 0.119], evenly(27, 9)), ...ornate([0.347, 0.938], evenly(22.2, 7)),
    { kind: 'rows', to: [0.794, 0.607], wall: ORNATE, frame: '#4c5650', rows: [{ y: 6.9, w: 1.5, h: 1.9, arch: 1, at: [2.14], trim: ['#d2bd90', 0.25] }, { y: 10.9, w: 1.6, h: 2, arch: 1, at: [2.14], trim: ['#d2bd90', 0.28] }], ledges: [[5.2, 0.32, 0.2, '#cbb486'], [13.2, 0.5, 0.4, '#cbb486']] },
    { kind: 'doorway', to: [0.794, 0.607], hex: '#7a5032', stone: '#d2bd90', w: 1.9, h: 3.2, gabled: 1 }, ...stack([0.794, 0.607], 2.14, 3.2, [2])] }),
  syFramed: house(BRICK, COPPER, { brick: 1, roof: 'hipped', art: [framed([0.93, -0.365], evenly(24.1, 9)), framed([-0.364, -0.93], evenly(20.6, 7).slice(1)), framed([0.36, 0.93], evenly(20.7, 5)),
    { kind: 'doorway', to: [-0.364, -0.93], hex: '#5a2a28', stone: WHITE, w: 1.8, h: 3.2, m: 1.6 }, ...stack([0.93, -0.365], 12.05, 4.6, [1])] }),
  syLoggia: house(BRICK, '#9ea9ab', { brick: 1, hall: 2, roof: 'hipped', art: [
    { kind: 'rows', to: [0.93, -0.367], wall: BRICK, brick: 1, frame: RED, rows: [cellar(LOGGIA), { y: 2.9, w: 0.95, h: 2.1, at: LOGGIA, trim: ['#b5a588', 0.14] }, { y: 6.8, w: 1.35, h: 2.9, at: LOGGIA, trim: ['#b5a588', 0.22] }], ledges: [[1.05, 0.12, 0.1, '#7d6f58'], [4.6, 0.3, 0.18, '#b5a588'], [8.7, 0.6, 0.4, WHITE]] },
    { kind: 'rows', to: [-0.367, -0.93], wall: BRICK, brick: 1, frame: RED, rows: [{ y: 2.8, w: 4.8, h: 2.3, bars: 4, at: [6.2], trim: ['#b5a588', 0.2] }, { y: 6.6, w: 5.6, h: 2.8, bars: 5, at: [6.2], trim: ['#b5a588', 0.25] }], ledges: [[4.6, 0.3, 0.18, '#b5a588'], [8.7, 0.6, 0.4, WHITE]] }] }),
  // The corner of Lilla Drottninggatan, its neighbours towards Drottninggatan: white, brown brick, pale under the one red roof.
  syBalconies: house('#b8a680', COPPER, { brick: 1, art: [...stack([0.65, -0.76], 11, 3.4), ...stack([0.8, -0.6], 1.2, 2.3, [1, 2], { min: 2 }), ...stack([-0.3, -0.95], 1.35, 2.5, [1, 2], { min: 2 })] }),
  syCool: house('#dcdfde', COPPER, { art: stack([0.65, -0.76], 9.1, 2.8) }),
  syBrown: house('#94806a', COPPER, { brick: 1, art: stack([0.63, -0.77], 9, 2.8) }),
  syRedRoof: house('#d6d1c8', '#ad5046', { art: stack([0.666, -0.746], 3, 2.6) }),
  syCream: house('#cbc2b2', '#a9c6b8', { seed: 76, art: [{ kind: 'lucarnes', to: [-0.269, 0.963], hex: '#a9c6b8', every: 3.1, w: 1.35, h: 1.7, back: 0.75, y: 0.5 }] }),
  syTower: house(OLIVE, '#565c62', { brick: 1, tower: { ring: [...on(0, 0), ...on(7.6, 0), ...on(7.6, 6), ...on(0, 6)], h: 15.9, wall: OLIVE, brick: 1, cap: LIGHT, blind: 1, noPlant: 1 }, art: [
    ...towerSide(E, [0, 0.369], 3.8, 0.95), ...beside(E, [0.369, 1], evenly(13, 5)), ...towerSide(S, [0, 1], 2.7, 0.95), { kind: 'turrets', to: E, hex: LIGHT, sheet: '#4a4f54', at: [0.5, 7.3], w: 1, top: 17.9 }, { kind: 'turrets', to: S, hex: LIGHT, sheet: '#4a4f54', at: [-0.5], w: 1, top: 17.9 }] }),
  syTowerSide: house(OLIVE, '#565c62', { brick: 1, dormers: 1, art: beside(S, [0, 1], evenly(19.5, 7)) }),
  syWhite: house('#dfd9d1', '#474c51', { dormers: 1, foot: [3.6, '#8b7f76'] }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [290, -330, 'syDome', 13.3, 2], [278, -307, 'syOchre', 12.9, 2], [330, -300, 'syKontor', 20.5, 2], [326, -270, 'syGable', 11.3, 2], [320, -245, 'syOrnate', 13.7, 2], [325, -205, 'syFramed', 12.8, 2],
  [345, -160, 'syLoggia', 9.5, 2], [366, -130, 'syBalconies', 13.1, 2], [378, -120, 'syCool', 13.2, 2], [394, -108, 'syBrown', 13.2, 2], [407, -97, 'syRedRoof', 13.2, 2], [436, -70, 'syCream', 14, 2],
  [432, -42, 'syTower', 12.7, 2], [415, -50, 'syTowerSide', 12.7, 2], [424, -20, 'syWhite', 13, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
