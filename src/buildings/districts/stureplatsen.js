// The three blocks round Smålandsgatan: Smaragden with its curved front in two bricks, the old power station of 1907, and the flats of the 1980s by Bohusgatan. From the photos in a report of the
// city museum of 2019, the city's base map and the aerial photo of 2025: docs/reference/smalandsgatan.md, also for what is a guess. Metres along a wall count from its left end, seen from the street.
import { LAMELLA, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const N = [-0.01, 1], W = [-1, 0], S = [0, -1], SW = [-0.79, -0.61], SE = [0.59, -0.81], E = [1, 0];
const YELLOW = '#cbbf9d', RED = '#845450', STONES = '#b9b09a', GRANITE = '#7c8286', FRAME = '#4d2b28', BLACK = '#3b424b';
const PALE = '#d8d5cd', SLATE = '#3c4a58', COPPER = '#a3c2ae', IRON = '#26282a';
const YARD = [800, -370]; // a point in the yard of Smaragden

// The long curved house. Every wall of its front: which way it looks, how long it is at least and its cells.
const front = (to, min, cells, more) => ({ kind: 'twotone', to, min, away: YARD, cells, yellow: YELLOW, red: RED, stone: STONES, granite: GRANITE, frame: FRAME, ...more });
const gable = (to, near, m, L, w = 5.6) => ({ kind: 'raised', to, near, min: 10, away: YARD, part: [(m - w / 2 - 0.4) / L, (m + w / 2 + 0.4) / L], hex: YELLOW, trim: STONES, frame: FRAME, sheet: BLACK, w, up: 2, rise: 1.9, n: 2, deep: 4 });
const consoles = { kind: 'brackets', away: YARD, min: 2, hex: STONES, dark: '#c8bd9c', every: 0.75, h: 0.55 };

const plaster = (wall, sheet, more) => ({ style: STONE, walls: [wall], seed: 85, hall: 5, dormers: 0, sheet, yard: '#cfc4a8', foot: [3.9, wall], ...more });
const mansard = (sheet, more) => ({ skirt: [1.7, 3, '#5b646b'], ...more, sheet });
const dormers = (to, hex, more) => ({ kind: 'lucarnes', to, hex, every: 2.9, w: 1.25, h: 1.7, back: 0.55, y: 0.5, ...more });
const rail = (to, m, k, w = 3) => ({ kind: 'balcony', to, min: 10, hex: IRON, k, w, m });

const BROWN = '#8a7256', ROUGH = '#8d8274', DARKRED = '#7a3b38';
const works = (more) => ({ style: LAMELLA, walls: [BROWN], brick: 1, blind: 1, gable: BROWN, plain: 1, shut: 1, noPlant: 1, dormers: 0, ...more });
const base = { kind: 'patch', min: 1, at: [[0, null, -0.9, 1.6, ROUGH, 0.12]] }; // the foot of rough granite
const arched = (to, near, L, at, more) => ({ kind: 'rows', to, near, min: 1, wall: BROWN, brick: 1, foot: 1.3, frame: '#e4dfd4', rows: [{ y: 1.9, w: 1.7, h: 0.7, arch: 1, bars: 3, cross: 1, at, trim: [ROUGH, 0.3], ...more }], ledges: [[-0.8, 2.1, 0.09, ROUGH]] });

const flats = (more) => ({ style: LAMELLA, walls: ['#8e6552'], brick: 1, plain: 1, shut: 1, dormers: 0, lights: 0, ...more });
const glazed = (to, min, at, more) => ({ kind: 'glassbays', to, min, at, w: 5.4, frame: '#dfe0dc', hues: ['#d9d8d3', '#a8604c', '#7f4d49', '#cfcfca', '#ad705e'], ...more });
const every = (n, first, step) => Array.from({ length: n }, (_, i) => first + i * step);

export const LOOKS = {
  stureCurve: { style: STONE, walls: [YELLOW], brick: 1, hall: 4, foot: [1, GRANITE], sheet: BLACK, dormers: 0, lights: 1, yard: '#cdb98a', art: [
    front([0.6, -0.8], 20, 'ryyryry', { bays: [[1, 2]], doors: [2] }), gable([0.6, -0.8], [843.2, -405.8], 7.4, 25.8),
    front([1, -0.03], 2.5, 'y', { near: [853.55, -396.5] }), front([0.83, 0.56], 18, 'yryyr', { near: [848.2, -387], bays: [[2, 2]], doors: [2] }), gable([0.83, 0.56], [848.2, -387], 11.5, 19.2),
    front([0.8, 0.6], 10, 'rrrr', { near: [838.35, -373.2], doors: [2] }), front([0.92, 0.4], 10, 'rrrr', { near: [831, -360.6] }),
    front([0.95, 0.33], 25, 'yyyyrrrrr', { near: [823, -339.3], bays: [[0, 2], [2, 2]], doors: [1, 6] }), ...[3.4, 10.3].map((m) => gable([0.95, 0.33], [823, -339.3], m, 30.9)),
    { kind: 'hoodroof', to: [0.95, 0.33], min: 30, near: [823, -339.3], hex: BLACK, glass: '#5b3a33', m: 6.9, w: 8, run: 8, back: 1.2, rise: 7.2 },
    front([1, 0.09], 32, 'rrrrryyry', { bays: [[5, 2]], doors: [2, 5] }), gable([1, 0.09], [816.45, -308.35], 21.9, 32.8),
    front([0.67, 0.74], 2.5, 'y', { near: [813.85, -290.9] }), front(N, 20, 'yryryry', { doors: [4] }), consoles] },

  // Towards the square: pale plaster; on the cut corner three pointed dormers.
  stureCorner: plaster(PALE, SLATE, mansard(SLATE, { art: [
    dormers(N, SLATE, { min: 25, part: [0, 0.9] }), dormers(W, SLATE, { min: 18, part: [0.13, 1] }),
    { kind: 'pointed', to: [-0.77, 0.63], min: 2, hex: SLATE, frame: '#c9c8c2', at: [[1.4, 2.3, 2.6, 1.7]] }, { kind: 'pointed', to: N, min: 25, hex: SLATE, frame: '#c9c8c2', at: [[29.8, 1.9, 2.1, 1.4]] }, { kind: 'pointed', to: W, min: 18, hex: SLATE, frame: '#c9c8c2', at: [[1.6, 1.9, 2.1, 1.4]] },
    rail(N, 15.8, 1), rail(W, 11, 2)] })),
  stureGreen: plaster('#d5d1c4', COPPER, mansard(COPPER, { art: [dormers([-0.94, 0.34], '#8fb09d', { min: 10 }), rail([-0.94, 0.34], 6.1, 2)] })),
  stureBend: plaster(PALE, SLATE, mansard('#444d56', { art: [dormers([-0.91, 0.41], '#444d56', { min: 14 }), dormers(SW, '#444d56', { min: 25 }), rail([-0.91, 0.41], 7.9, 1), rail(SW, 14.7, 2)] })),
  stureDark: plaster('#dcd6c6', '#444d56', mansard('#444d56', { art: [dormers(SW, '#444d56', { min: 14 }), rail(SW, 8, 1)] })),
  // Towards Sten Sturegatan under green copper, then red brick with a round corner tower.
  stureCopper: plaster('#ddd5c0', COPPER, { art: [dormers(SW, '#8fb09d', { min: 14, every: 3.4 }), rail(SW, 8.5, 1)] }),
  sturePeach: plaster('#dcae94', COPPER, { art: [dormers(SW, '#8fb09d', { min: 14, every: 3.6 }), rail(SW, 9.2, 2)] }),
  stureBrick: { style: STONE, walls: ['#8d5748'], brick: 1, seed: 85, hall: 5, dormers: 0, foot: [3.9, '#a89a8b'], sheet: '#9a5751', yard: '#c8a58c', towers: [[809.2, -429.2, 2.3, 'cone', 1.4, 1, '#9a5751']], art: [
    { kind: 'eyelids', to: SW, min: 25, hex: '#9a5751', at: [3.6, 8.6, 13.6, 18.6], r: 1.25, y: 0.5 }, { kind: 'eyelids', to: SE, min: 25, away: [815, -405], hex: '#9a5751', at: [7.4, 12.4, 17.4, 22.4], r: 1.25, y: 0.5 }] },

  // The old power station. The low part on the corner, round towards the crossing, with a small gable over its widest window.
  stureLow: works({ roof: 'hipped', sheet: DARKRED, art: [
    arched(N, [840, -289.1], 6, [3]), arched([-0.47, 0.88], [835.5, -289.9], 3.4, [1.7]), arched(W, [833.45, -295.5], 6.9, [3.6], { w: 2.6, h: 0.5, bars: 5 }),
    { kind: 'raised', to: W, near: [833.45, -295.5], hex: BROWN, trim: '#e8e4da', frame: '#e4dfd4', sheet: DARKRED, w: 5, up: 0.1, rise: 2.5, n: 0, deep: 4 }] }),
  stureHall: works({ roof: 'flat', cap: ROUGH, art: [{ kind: 'merlons', to: N, min: 15, hex: '#988872', stone: ROUGH, n: 6, low: 7.2, per: 3 }, { kind: 'merlons', to: W, min: 8, hex: '#988872', stone: ROUGH, n: 3, low: 7.2, per: 3 }, { kind: 'merlons', to: E, min: 12, hex: '#988872', stone: ROUGH, n: 5, low: 7.2, per: 3 }, base,
    { kind: 'ridge', to: W, min: 8, hex: DARKRED, m: 5, w: 8, back: 1.6, deep: 14, rise: 3.2 }, { kind: 'ridge', to: W, min: 8, hex: '#9a5548', m: 9, w: 2.6, back: 0.1, deep: 2.6, rise: 1.3, y: 1.4, tip: 1 }] }),
  stureTower: works({ roof: 'flat', cap: ROUGH, art: [{ ...base, to: W }, ...[N, W, S, E].map((to) => ({ kind: 'watchtower', to, hex: BROWN, stone: '#a5978a', copper: '#6fae9a', low: to !== E }))] }),
  // The entrance: an arch of pale granite, a balcony like a piece of castle wall over it, a half-round window.
  stureGate: works({ roof: 'flat', cap: ROUGH, art: [{ ...base, to: W, min: 9, at: [[0, 0.4, -0.9, 1.6, ROUGH, 0.12], [4.2, null, -0.9, 1.6, ROUGH, 0.12]] },
    { kind: 'rows', to: W, min: 9, wall: BROWN, brick: 1, foot: 1.6, frame: '#e4dfd4', rows: [{ y: 5.6, w: 2.2, h: 0.5, arch: 1, bars: 4, cross: 1, at: [2.3], trim: ['#b29d85', 0.35] }, { y: 3, w: 0.8, h: 1.6, bars: 1, at: [6.2, 7.4, 8.6], trim: [ROUGH, 0.15] }, { y: 7.4, w: 0.8, h: 1.7, bars: 1, at: [6.2, 7.4, 8.6], trim: [ROUGH, 0.15] }] },
    { kind: 'gateway', to: W, min: 9, hex: '#283f31', leaf: '#35503f', stone: '#b29d85', m: 2.3, r: 1.5, y: 1.6 },
    { kind: 'patch', to: W, min: 9, at: [[0.2, 4.4, 3.95, 4.3, '#b29d85', 0.9], ...every(4, 0.2, 1.2).map((a) => [a, a + 0.6, 4.3, 5, '#b29d85', 0.9]), [0.2, 4.4, 4.3, 4.6, '#b29d85', 0.88]] }] }),
  stureSteep: works({ roof: 'gabled', steep: 1, pitch: 1.15, blind: 0 }),
  stureAnnex: works({ roof: 'flat', cap: ROUGH, blind: 0, foot: [1.6, ROUGH] }),
  stureBack: works({ roof: 'flat', cap: ROUGH, blind: 0, hall: 3, foot: [1.6, ROUGH] }),

  // The flats: red-brown brick, no stone round the windows, stacks of glazed balconies, no doors to the streets.
  stureFlats: flats({ hall: 5, art: [glazed(SE, 60, every(5, 12, 14.8)), glazed([-0.61, 0.79], 60, every(5, 14, 14.8))] }),
  stureFlatsWest: flats({ hall: 7, art: [...[W, N].map((to) => ({ kind: 'grid', to, min: 25, wall: '#c79352', brick: 1, frame: '#e4e2da', every: 3.4, w: 1.4, h: 1.5, only: [6, 7] })), glazed(W, 30, [9, 27]), glazed(E, 20, [8, 20])] }),
  stureFlatsMiddle: flats({ hall: 8, art: [glazed([0.01, -1], 30, [8, 19, 30]), glazed(N, 30, [10, 28], { w: 3.6, out: 0.9 })] }),
  stureFlatsEast: flats({ hall: 9, art: [glazed(E, 15, [10], { w: 4.5 }), glazed([0.01, -1], 15, [9], { w: 4.5 })] }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [762, -300, 'stureCorner', 16.8, 2], [758, -322, 'stureGreen', 16.9, 2], [757, -345, 'stureBend', 16.7, 2], [772, -371, 'stureDark', 17.7, 2], [782, -384, 'stureCopper', 18, 2], [792, -397, 'sturePeach', 18.1, 2], [808, -418, 'stureBrick', 18.3, 2], [812, -320, 'stureCurve', 16, 2],
  [838, -295, 'stureLow', 4.6, 2], [855, -297, 'stureHall', 12.4, 2], [837, -302, 'stureTower', 23.5, 2], [836, -312, 'stureGate', 9.6, 2], [841, -315, 'stureSteep', 12.8, 2], [836, -319, 'stureAnnex', 5.6, 2], [853, -315, 'stureBack', 12.4, 2],
  [905, -350, 'stureFlats', 17.6, 2], [880, -310, 'stureFlatsWest', 19.1, 2], [920, -295, 'stureFlatsMiddle', 22.2, 2], [963, -305, 'stureFlatsEast', 25.5, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
