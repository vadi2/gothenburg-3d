// Trädgårdsgatan by Kungsportsplatsen: the corner house with its round turret under red sheet, a lower cream house and a red one. Fronts to the street are read off a photo in the city's
// report on the south-east of the old town, roofs and yards off its aerial photo of 2025 and its base map: docs/reference/centre-from-above.md. Where one house ends in the data: pipeline/blocks/tradgardsgatan.py
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { within } from './inner-roofs.js';
import { houseAt } from './settle.js';
import { dormers } from './viktoriagatan.js';

const evenly = (L, n) => Array.from({ length: n }, (_, i) => +(((i + 0.5) * L) / n).toFixed(2));
const YELLOW = '#d6c596', PALE = '#ddd1ad', SAGE = '#b9bfa9', CREAM = '#d8cdae', RED = '#ab4c51', SHEET = '#96504b', FRAME = '#454a4c';
const SQUARE = [-0.923, 0.385], STREET = [-0.644, -0.765], LOWER = [-0.63, -0.777]; // out from the walls, east and north

/** A front of the corner house: arches over a pale green foot, a heavy ledge on small brackets, hoods over the tall windows of the first floor. */
const front = (to, min, at, doors) => [
  { kind: 'rows', to, min, wall: YELLOW, top: 5, frame: FRAME, rows: [{ y: 2.95, w: 1.35, h: 1.8, arch: 1, at: at.filter((_, i) => !doors.includes(i)), trim: [PALE, 0.16], sill: PALE }, { y: 1.95, w: 1.35, h: 3.8, arch: 1, at: at.filter((_, i) => doors.includes(i)), trim: [PALE, 0.16] }] },
  { kind: 'rows', to, min, wall: YELLOW, foot: 5, frame: FRAME, rows: [{ y: 7.05, w: 1.2, h: 2.2, at, trim: [PALE, 0.16], head: 1 }, { y: 10.4, w: 1.15, h: 1.9, at, trim: [PALE, 0.14], sill: PALE }, { y: 13, w: 1.1, h: 1.4, at, trim: [PALE, 0.12], sill: PALE }],
    ledges: [[5, 0.2, 0.42, PALE], [5.75, 0.12, 0.14, PALE], [9.1, 0.14, 0.1, PALE], [14.05, 0.5, 0.35, PALE]] },
  { kind: 'brackets', to, min, hex: PALE, dark: PALE, every: 0.42, h: 0.22, top: 5 },
];
const plain = (wall, floors, more) => ({ style: STONE, walls: [wall], seed: 85, hall: floors, dormers: 0, roof: 'flat', stack: 0, noPlant: 1, shut: 1, ...more });

export const LOOKS = {
  tgTurret: plain(YELLOW, 4, { foot: [5, SAGE], sheet: SHEET, towers: [[257.2, -259.3, 3.95, 'tent', 1.8, 1, SHEET]], art: [
    ...front(STREET, 18, evenly(20.8, 7), [3]), ...front(SQUARE, 15, evenly(17.7, 6), [1, 3]), dormers(STREET, SHEET, 2.97, { min: 18, less: [2, 0], back: 0.9, y: 0.9, deep: 4 }), dormers(SQUARE, SHEET, 2.2, { min: 15, less: [0, 3], back: 0.9, y: 0.9, deep: 4 })] }),
  tgCream: plain(CREAM, 3, { art: [{ kind: 'rows', to: STREET, min: 10, wall: CREAM, frame: FRAME, rows: [{ y: 2.2, w: 1, h: 2.9, at: evenly(12.9, 5), trim: [PALE, 0.1] }, { y: 5.95, w: 0.95, h: 1.4, at: evenly(12.9, 5) }, { y: 8.55, w: 0.95, h: 1.7, at: evenly(12.9, 5) }],
    ledges: [[4.85, 0.2, 0.16, PALE], [10.5, 0.4, 0.28, PALE]] }] }),
  tgRed: plain(RED, 3, { art: [{ kind: 'rows', to: LOWER, min: 12, wall: RED, foot: 3.8, frame: FRAME, rows: [{ y: 5.5, w: 0.8, h: 1.6, at: evenly(17.6, 8) }, { y: 8, w: 0.8, h: 1.5, at: evenly(17.6, 8) }] },
    { kind: 'rows', to: LOWER, min: 12, wall: '#5a4a48', top: 3.8, frame: '#2c2b2b', rows: [{ y: 1.75, w: 1.5, h: 2.5, at: evenly(17.6, 6) }] }] }),
  tgYard: plain('#d5cfc0', 4),
  tgTerrace: plain(CREAM, 1),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[262, -245, 'tgTurret'], [277, -276, 'tgCream', 10.9, 2], [289, -285, 'tgRed', 9.5, 2], [303, -282, 'tgYard'], [295, -256, 'tgTerrace', 5, 2]];

// The roofs, in metres east and south. Pieces of ../roof-works.js begin 0.7 m under the top of the walls.
const LOW = 0.7, UP = { ridge: 1 }, DOWN = { ridge: 0 };
const step = ([x, z], [dx, dz], d) => [x + dx * d, z + dz * d];
const piece = (skin, walls, corners, more) => ({ at: corners.flat().map((n) => Math.round(n * 100) / 100), skin, walls: LOW + walls, ...more });
// The corner house: P and Q end the wall to the square, R and S the one to the street, N is the far corner; `d` metres in from both the slopes meet at `meet(d)`.
const P = [253.8, 257], Q = [260.6, 240.7], R = [254.8, 262.4], S = [270.7, 275.8], N = [288.5, 251.9];
const inQ = (d) => step(Q, [0.928, 0.373], d), inS = (d) => step(S, [0.597, -0.802], d);
const meet = (d) => { const [ax, az] = step(P, [0.923, 0.385], d), [bx, bz] = step(R, [0.644, -0.765], d), k = ((bx - ax) * 0.644 - (bz - az) * 0.765) / (0.385 * 0.644 + 0.923 * 0.765); return step([ax, az], [0.385, -0.923], k); };
const Y = [[278.1, 253.5], [269.6, 250.3], [268.1, 254.4], [268.6, 257.3], [273.9, 261.5], [278.5, 255.7]]; // its yard
const STEEP = 3.4, TOP = 4.3, EDGE = 3; // m over the walls: where the slope with the dormers ends, the ridge, the edge of the yard
const glass = (x, z, dx, dz, y) => { const at = (u, v) => [x + dx * u - dz * v, z + dz * u + dx * v]; return piece('deepGlass', y, [at(-0.4, -0.5), at(0.4, -0.5), at(0.4, 0.5), at(-0.4, 0.5)]); };
const TURRET = [
  piece('innerRed', 0, [P, Q, inQ(6), meet(6)], { rise: STEEP, ...UP }), piece('innerRed', 0, [R, S, inS(6), meet(6)], { rise: STEEP, ...UP }),
  piece('innerRed', STEEP, [meet(6), inQ(6), inQ(9.6), meet(9.6)], { rise: TOP - STEEP, ...UP }), piece('innerRed', STEEP, [meet(6), inS(6), inS(9.6), meet(9.6)], { rise: TOP - STEEP, ...UP }),
  ...[[meet(9.6), inQ(9.6), Y[1], Y[2]], [meet(9.6), meet(9.6), Y[3], Y[2]], [meet(9.6), inS(9.6), Y[4], Y[3]], [inQ(9.6), N, Y[0], Y[1]], [N, N, Y[5], Y[0]], [N, inS(9.6), Y[4], Y[5]]].map((c) => piece('innerRed', EDGE, c, { rise: TOP - EDGE, ...DOWN })),
  ...[2.4, 4.6, 6.8, 9].map((u) => { const [x, z] = step(inQ(7.6), [-0.385, 0.923], u); return glass(x, z, 0.385, -0.923, TOP - 0.35); }),
  ...[2, 5, 8, 11, 14].map((u) => { const [x, z] = step(inS(7.6), [-0.765, -0.644], u); return glass(x, z, 0.765, 0.644, TOP - 0.35); }),
];
const CREAMS = [piece('innerRed', 0, [[270.7, 275.8], [280.5, 284.2], [285.3, 278.1], [275.4, 269.5]], { rise: 2.8, ...UP }), piece('innerRed', 0, [[275.9, 268.8], [285.9, 277.3], [287, 276], [277, 267.4]], { rise: 1.4, ...DOWN })];
const REDS = [piece('dull', 0, [[280.5, 284.2], [294.2, 295.3], [299.9, 289.6], [285.5, 277.9]], { rise: 3.8, ...UP })];
// The house at Stora Nygatan behind them, whose walls are in stora-nygatan.js: clay-coloured sheet that rises from the street to the yard, a red slope to the lane, the round tops of its two stairs.
const G = [302, 217.6], H = [322.8, 225.3], round = (c, r) => Array.from({ length: 8 }, (_, i) => step(c, [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)], r));
const drum = (c, r, y) => { const o = round(c, r); return [[0, 1, 2, 3], [4, 5, 6, 7], [3, 4, 7, 0]].map((k) => piece('innerClay', y, k.map((i) => o[i]))); };
const ORNATE = [
  piece('innerRed', 0, [G, H, [318.4, 229.2], [300.2, 222.3]], { rise: 2.4, ...UP }), piece('innerClay', 2.4, [[300.2, 222.3], [318.4, 229.2], [312, 233.5], [306.5, 231.5]], { rise: 0.8, ...UP }),
  piece('innerClay', 0, [H, [325.4, 228.7], [315.2, 237], [318.4, 229.2]], { rise: 3.2, ...UP }), piece('innerClay', 0, [[325.4, 228.7], [328.6, 255.5], [317.1, 256.4], [315.2, 237]], { rise: 3.2, ...UP }),
  piece('innerClay', 3, [N, [300.2, 222.3], [306.5, 231.5], [301, 247.8]]), piece('innerClay', 3, [N, [301.3, 257.8], [305, 249.3], [301, 247.8]]), piece('innerClay', 3, [[301.3, 257.8], [317.1, 256.4], [316.7, 250.6], [305, 251.2]]),
  ...drum([315, 232.6], 3.4, 4), ...drum([305.2, 237.8], 2.1, 3),
];
// [x east, z south of the middle of the box round the house, its pieces, the colour under them]
const ROOFS = [[270.9, 258.25, TURRET, '#a5575a'], [278.85, 275.8, CREAMS, '#a5575a'], [290.2, 286.6, REDS, '#9aa09f'], [308.55, 237.7, ORNATE, '#8f6350']];

export function settle(buildings) {
  for (const b of buildings) {
    const line = houseAt(ROOFS, b.r[0]);
    if (line) Object.assign(b, { rs: 'flat', rc: line[3], works: within(line[2], b.r[0]) });
  }
  return settlePostwar(buildings, HOUSES);
}
