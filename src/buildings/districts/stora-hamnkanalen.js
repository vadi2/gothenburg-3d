// The mouth of Stora Hamnkanalen: the north bank from Smedjegatan to the court of appeal, Wijkska huset with its round tower, and the grey corner house at Lilla Torget.
// From photos in reports of the city museum, the city's base map and the aerial photo of 2025: docs/reference/river-front.md. Metres along a wall count from its left end, seen from the street.
import { LAMELLA, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const every = (n, first, step) => Array.from({ length: n }, (_, i) => first + i * step);
const GRANITE = '#85837d', COPPER = '#a3c2ae', DARK = '#33373a';
const CREAM = '#b5b0a3', CANAL = [-0.18, -0.98], LANE = [0.96, 0.27];
/** All pieces of a front with their heights counted from `d` metres below the house's zero (`base` in extrude.js), which is about the pavement in front. */
const from = (d, art) => art.map((a) => ({ drop: d, ...a }));
const old = (wall, more) => ({ style: STONE, walls: [wall], seed: 85, dormers: 0, lights: 0, sheet: COPPER, ...more });
/** Level joints between two heights, and the stone at the foot. */
const joints = (to, min, hex, y0, y1, foot = 0.5, stone = GRANITE) => ({ kind: 'patch', to, min, at: [[0, null, -1, foot, stone, 0.12], ...every(Math.floor((y1 - y0) / 0.6), y0, 0.6).map((y) => [0, null, y, y + 0.04, hex, 0.03])] });
const door = (to, min, m, w, h, hex) => ({ kind: 'patch', to, min, at: [[m - w / 2 - 0.2, m + w / 2 + 0.2, -0.3, h + 0.2, '#6f6b64', 0.16], [m - w / 2, m + w / 2, -0.3, h, hex, 0.18]] });

// The corner of Smedjegatan: three floors and a low fourth row. `lift`: how much higher the lowest windows start, where the street climbs.
const corner = (to, min, at, arches, doors = [], lift = 0) => {
  const plain = at.filter((_, i) => !arches.includes(i) && !doors.includes(i));
  return [{ kind: 'rows', to, min, wall: CREAM, frame: DARK, rows: [
    { y: 1.95 + lift, w: 1.35, h: 1.7 - lift, at: plain }, ...(arches.length ? [{ y: 1.6 + 1.2 * lift, w: 1.5, h: 1.6 - lift, arch: 1, bars: 3, at: arches.map((i) => at[i]) }] : []),
    { y: 5, w: 1.15, h: 1.95, at, trim: ['#c2bdb0', 0.14], sill: '#c2bdb0', head: 1 }, { y: 8.15, w: 1.15, h: 1.85, at, trim: ['#c2bdb0', 0.14], sill: '#c2bdb0' }, { y: 10.5, w: 0.95, h: 0.75, cross: 1, at }],
    ledges: [[3.5, 0.2, 0.14, '#c2bdb0'], [9.7, 0.14, 0.1, '#c2bdb0'], [11.1, 0.3, 0.35, '#c2bdb0']] },
    joints(to, min, '#8d897e', 0.8, 3.4), ...doors.map((i) => door(to, min, at[i], 1.3, 2.7 + lift, '#2c2a29'))];
};

// The house of about 1960: white fields between strips, over shops behind pillars.
const STRIP = '#9d896d', BOX = '#3f2d2a', BARE = '#b39c74', SIX = every(12, 0.95, 1.882), ROW = [6.4, 8.85, 11.3, 13.75, 16.1];
const boxed = (m, k) => [m - 0.85, m + 0.85, ROW[k] - 1.05, ROW[k] - 0.05, BOX, 0.95];

// The two fronts of the 1880s.
const STONES = '#b9ab95', FRAMES = '#9c8c75', TEN = every(11, 1.35, 2.57);
const OCHRE = '#c09f74', PALE = '#cdb084', FIVE = [1.4, 4, 10.6, 13.4, 16.2];

const WHITE = '#dedbd1', SHADE = '#b7b4aa', TOWN = [0.96, 0.29], QUAY = [0.24, 0.97];
const palace = (to, min, at, low) => [{ kind: 'rows', to, min, wall: WHITE, frame: DARK, rows: [
  { y: 1.1, w: 0.9, h: 0.5, cross: 1, at: low }, { y: 3.7, w: 1.3, h: 2.7, at: low }, { y: 7.6, w: 1.2, h: 2, at }, { y: 11.6, w: 1.25, h: 2.6, at, sill: WHITE, head: 1, trim: [WHITE, 0.12] },
  { y: 16.1, w: 1.2, h: 2.4, at, sill: WHITE, head: 1, trim: [WHITE, 0.12] }, { y: 19.7, w: 1.1, h: 1.7, at, sill: WHITE }],
  ledges: [[2, 0.16, 0.14], [9.1, 0.22, 0.16]] }, joints(to, min, SHADE, 2.5, 9, 0.4, '#a9a69c'), { kind: 'brackets', to, min, hex: WHITE, dark: WHITE, every: 0.8, h: 0.35 }];

const GREY = '#77777a', LIGHT = '#8a8a8c';
const stone = (to, n, first, step, min = 10, less = [0, 0]) => [{ kind: 'rows', to, min, wall: GREY, frame: '#3c4744', rows: [
  { y: 2, w: 1.7, h: 1.6, arch: 1, bars: 3, at: every(n, first, step), trim: [LIGHT, 0.2] }, ...[6.1, 9.6, 13, 16.3].map((y) => ({ y, w: 1.15, h: 1.95, at: every(n, first, step), trim: [LIGHT, 0.12], sill: LIGHT })),
  { y: 19.6, w: 1.15, h: 1.5, arch: 1, at: every(n, first, step), trim: [LIGHT, 0.12], sill: LIGHT }],
  ledges: [[4.3, 0.25, 0.18, LIGHT], [22, 0.4, 0.4, LIGHT]] }, joints(to, min, '#666669', 0.8, 4.2),
  { kind: 'lucarnes', to, min: 10, hex: '#8fb09d', every: step, w: 1.3, h: 1.7, back: 0.5, y: 0.4, less }];

export const LOOKS = {
  hamnCorner: old(CREAM, { hall: 3, art: from(1.4, [...corner(CANAL, 20, every(8, 1.65, 3.34), [2, 4, 5], [3]), ...corner([0.76, -0.64], 4, [2.1], [], [0]), ...corner(LANE, 40, every(13, 1.7, 3.34), [4, 9], [6], 0.4)]) }),
  hamnSixty: { style: LAMELLA, walls: ['#b9b3a4'], gable: BARE, ends: 0.355, roof: 'gabled', plain: 1, hall: 6, dormers: 0, lights: 0, sheet: COPPER, art: from(2, [
    { kind: 'shops', to: CANAL, min: 20, wall: STRIP, top: 5, glass: 1, frame: '#55585a', head: 3.4, stone: GRANITE, band: [3.4, 3.6, '#8d7a60'], piers: { at: every(7, 0.3, 3.667), w: 0.55, hex: '#8b8a86' }, at: every(6, 0.6, 3.667).map((a, i) => [a, a + 3.07, i % 2]) },
    { kind: 'rows', to: CANAL, min: 20, wall: '#cfcac0', foot: 5, frame: '#4a4c4b', rows: ROW.map((y) => ({ y, w: 1.05, h: 1.65, bars: 1, cross: 1, at: SIX })), ledges: [[17.3, 0.3, 0.3, '#8fb5a2']] },
    { kind: 'patch', to: CANAL, min: 20, at: [...every(13, -0.18, 1.882).map((u) => [Math.max(0, u), Math.min(22.6, u + 0.38), 5, 17.3, STRIP, 0.06]), ...[0, 1, 2].map((i) => boxed(SIX[i], 1)), ...[1, 2, 3, 4].map((k) => boxed(SIX[5], k))] },
    // The bare gable over the lower house on the corner.
    { kind: 'raised', to: [0.97, -0.26], near: [-267.5, -98.9], hex: BARE, trim: '#8fb5a2', frame: DARK, sheet: COPPER, w: 11.6, up: 0.1, rise: 3.4, n: 0, deep: 21 }]) },
  hamnCream: old(STONES, { hall: 5, art: from(1, [{ kind: 'rows', to: [-0.23, -0.97], min: 25, wall: STONES, frame: '#3b2f29', rows: [
    { y: 1, w: 1, h: 0.6, cross: 1, at: TEN.filter((_, i) => i !== 5) }, { y: 3.7, w: 1.15, h: 2.1, at: TEN.filter((_, i) => i !== 5) }, ...[7.4, 10.9, 14.2].map((y) => ({ y, w: 1.1, h: 2.1, at: TEN, trim: [FRAMES, 0.22], sill: FRAMES, head: 1 })), { y: 16.75, w: 0.95, h: 0.85, bars: 1, cross: 1, at: every(17, 0.85, 1.67) }],
    ledges: [[5.6, 0.3, 0.2], [15.95, 0.14, 0.12], [17.3, 0.32, 0.45, '#8f7f68']] }, joints([-0.23, -0.97], 25, FRAMES, 1.7, 5.6),
    { kind: 'patch', to: [-0.23, -0.97], min: 25, at: [...every(10, 6.1, 1).flatMap((y) => [[0, 0.65, y, y + 0.5, '#c9bca6', 0.07], [27.7, 28.3, y, y + 0.5, '#c9bca6', 0.07]])] },
    door([-0.23, -0.97], 25, TEN[5], 1.7, 3.2, '#3a2c25'), { kind: 'patch', to: [-0.23, -0.97], min: 25, at: [[TEN[5] - 0.7, TEN[5] + 0.7, 3.5, 5.2, '#3d423f', 0.3], [TEN[5] - 1.1, TEN[5] + 1.1, 5.2, 5.45, '#3d423f', 0.6]] }]) }),
  hamnOchre: old(OCHRE, { hall: 5, art: from(1.2, [{ kind: 'rows', to: [-0.26, -0.97], min: 17, near: [-327.4, -90.6], wall: OCHRE, frame: '#5b4a38', rows: [
    { y: 0.75, w: 0.95, h: 0.6, cross: 1, at: [...FIVE.slice(0, 4), 7.2] }, { y: 3.2, w: 1.1, h: 2, at: [1.4, 4, 6.3, 8.2, 10.6, 13.4] }, { y: 7, w: 1.1, h: 2.1, at: [1.4, 4, 10.6, 13.4, 16.2], trim: [PALE, 0.2], sill: PALE, head: 1 },
    ...FIVE.map((m) => ({ y: 10.9, w: 1.1, h: 2.2, at: [m], trim: [PALE, 0.22], sill: PALE, head: m })), { y: 14.7, w: 1.1, h: 2.1, arch: 1, at: FIVE, trim: [PALE, 0.2], sill: PALE }],
    ledges: [[5.2, 0.3, 0.2, PALE], [8.9, 0.25, 0.2, PALE], [13, 0.25, 0.22, PALE]] }, joints([-0.26, -0.97], 17, '#a08157', 1.5, 5.2),
    door([-0.26, -0.97], 17, 16.2, 1.5, 3.4, '#5b4030'),
    { kind: 'roundbay', to: [-0.26, -0.97], min: 17, near: [-327.4, -90.6], hex: OCHRE, frame: PALE, stone: PALE, sheet: '#8fb5a2', m: 7.2, w: 3.8, out: 1, from: 2.5, shell: 0.9 },
    { kind: 'brackets', to: [-0.26, -0.97], min: 17, near: [-327.4, -90.6], hex: PALE, dark: PALE, every: 0.72, h: 0.45 }]) }),
  hamnWijk: old(WHITE, { hall: 5, sheet: '#9dc4b1', yard: '#c9c2b0', art: from(2.1, [...palace(TOWN, 25, every(11, 2.2, 2.7), every(11, 2.2, 2.7)), ...palace(QUAY, 11, [2.6, 5, 7.4, 9.8], [2.6, 5, 7.4]), door(QUAY, 11, 10.3, 1.3, 2.9, '#6d6a62'),
    { kind: 'patch', to: [-0.12, 0.99], near: [-334.5, -154.6], min: 2, at: [[0, null, -1, 22.4, WHITE, 0.03]] }, // the short piece of wall beside the tower
    { kind: 'rotunda', to: TOWN, min: 25, c: [-333.2, -158.2], r: 3.8, wall: WHITE, line: SHADE, frame: DARK, iron: '#4a4d4c', sheet: '#8fbfa8', grooves: [2.5, 9], balcony: 9.35, top: 28, brim: 1,
      ledges: [[2, 0.16, 0.12], [20.95, 0.2, 0.12], [22.3, 0.2, 0.14]],
      rows: [{ y: 2.4, h: 2.7, w: 1.3 }, { y: 6.6, h: 2, w: 1.2 }, { y: 9.6, h: 2.9, w: 1.35, arch: 1 }, { y: 14.7, h: 2.3, w: 1.3, arch: 1 }, { y: 18.7, h: 1.6, w: 1.1 }, { y: 22.9, h: 2.6, w: 1, arch: 1 }] }]) }),
  hamnGrey: old(GREY, { shut: 1, hall: 6, roof: 'hipped', pitch: 1.1, steep: 1, sheet: '#93b8a5', art: from(1.4, [...stone([-0.97, -0.25], 6, 1.6, 2.95, 10, [0, 1]), ...stone([-0.32, 0.95], 4, 1.5, 2.95, 10, [1, 0]), ...stone([-0.88, 0.47], 1, 1.7, 3, 3),
    { kind: 'lantern', to: [-0.97, -0.25], min: 15, hex: '#93b8a5', glass: '#3a4144', m: 9, back: 7, w: 2, y: 6.6, h: 2.4, tip: 1.4 }]) }),
};

/** [x east, y north, look, height in metres, 2 to use it even so]. The heights bring the eaves to the roof edges of the city's base map: the ground rises behind the fronts, and a pitched roof takes about 0.9 m off. */
const HOUSES = [
  [-247, -92, 'hamnCorner', 11, 2], [-280, -96, 'hamnSixty', 16.5, 2], [-303, -90, 'hamnCream', 17.5, 2], [-328, -84, 'hamnOchre', 18, 2], [-332, -170, 'hamnWijk', 20.9, 2], [-203, -186, 'hamnGrey', 22, 2],
];
export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
