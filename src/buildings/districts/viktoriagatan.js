// The blocks west of Viktoriagatan from Parkgatan up to Vasagatan and on to the hill, 1870 to 1897, and the brick house of 1900 at Parkgatan 9-11. Floors, brick or plaster, colours, bays, balconies and towers are those
// of the national register of buildings, house by house, roofs those of the city's aerial photo of 2025; what is a guess stands in docs/reference/viktoriagatan.md.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { keepDecks } from './settle.js';

const N = [-0.28, 0.96], S = [0.28, -0.96], E = [0.96, 0.28], W = [-1, 0.07], WEST = [-0.96, -0.28];
const RED = '#86504a', BROWN = '#7d5a4c', ORANGE = '#8f5a44', GREY = '#7f868c', DARK = '#54595d', GREEN = '#93a896', IRON = '#2b2d2e';
const YELLOW = '#d6c08c', BRICK = '#c0ab82', REDBRICK = '#8d5a48', STONEY = '#cfc8b8';

// The seed decides what facade-shader.js puts on a front: hoods and gables over the windows, dressed corners, dark courses between the floors of a brick one.
const HOODS = 101, PLAIN = 85, COURSES = 48, SMOOTH = 24;
export const base = (wall, floors, sheet, more) => ({ style: STONE, walls: [wall], brick: 0, plain: 1, seed: HOODS, hall: floors, roof: 'hipped', joined: [7, 0.5, 3], sheet, dormers: 0, streetFoot: 2, ...more });
export const foot = (hex, brick = 0, high = 4) => ({ foot: [high, hex, brick, 0, 1] });
const RAISED = 4.9; // m, a ground floor over a raised cellar, where three floors share 13 to 15 m
export const plaster = (wall, floors, sheet, more) => base(wall, floors, sheet, { ...foot(wall), ...more });
export const brick = (wall, floors, sheet, more) => base(wall, floors, sheet, { brick: 1, seed: COURSES, ...foot(STONEY), ...more });
export const mansard = (sheet, middle, rise = 2.8) => ({ joined: undefined, skirt: [2.2, rise, middle ?? sheet, 1], sheet });
const yard = (col, ...to) => ({ yard: col, clad: { col, faces: to.map((one) => ({ to: one })) } });

// `deep`: how far a dormer runs back, until the slope of its roof closes it.
const STEEP = { y: 0.4, deep: 2.4 }, SLACK = { deep: 3.8 }, FLAT = { h: 1.35, deep: 4.8 };
export const dormers = (to, hex, every, more) => ({ kind: 'lucarnes', to, min: 11, hex, every, w: 1.3, h: 1.5, back: 0.6, y: 0.15, deep: 2.8, ...more });
export const gable = (to, min, m, w, hex, more) => ({ kind: 'raised', to, min, hex, trim: '#ddd8cc', frame: '#ddd8cc', sheet: BROWN, m, w, up: 0.2, rise: w * 0.32, n: 0, deep: 3.5, ...more });
// Before the window `win`, on the floors of the house; `wide`: in the middle of the wall before two windows, `heights` metres up.
export const balconies = (to, min, win, w, floors, more) => floors.map((k) => ({ kind: 'balcony', to, min, hex: IRON, k, w, win, ...more }));
export const wide = (to, min, w, heights, more) => heights.map((y) => ({ kind: 'balcony', to, min, hex: IRON, y, w, ...more }));
const stepped = (to, min, m, w, hex, wall, up = 4) => ({ kind: 'stepped', to, min, hex, wall, m, w, up });

// The windows of the house on Erik Dahlbergsgatan, off a photo of its northern corner; that they go on along both streets is a guess.
const PAIRED = { hex: '#967d6b', rings: ['#7d5647', '#a58a70', '#6e4d41'], frame: '#426054', light: '#cdbf9f', dark: '#5f4a40', iron: '#232526', floor: 3 };

export const LOOKS = {
  // Between Parkgatan and Storgatan: two houses of 1870 as one, and the church house of 1941 with its hall and its glass front of 1981.
  vikPark: plaster('#d9c795', 4, RED, { ...foot('#a3a199'), art: [
    dormers([-0.29, 0.96], RED, 2.6, STEEP), gable([-0.3, 0.95], 8, 4.15, 7.4, '#d9c795', { max: 8.6 }), gable([-0.32, 0.95], 9.5, 4.95, 7.4, '#d9c795', { max: 10.5 }), gable([0.96, 0.29], 6.5, 3.4, 6.2, '#d9c795', { max: 7.2 })] }),
  vikTower: { style: LAMELLA, walls: ['#cfc0a8'], hall: 6, plain: 1, dormers: 0, roof: 'flat', set: [2.7, 1.5, '#7f9c8c'], cap: '#b0675c', deck: ['#9a7a6c'], noPlant: 1 },
  vikHall: { style: LAMELLA, walls: ['#cfc0a8'], hall: 3, plain: 1, dormers: 0, roof: 'hipped', sheet: '#8a6a60', noPlant: 1 },
  vikGlass: { style: MODERN, walls: ['#5d5148'], hall: 3, plain: 1, dormers: 0, seed: 255, roof: 'flat', deck: ['#7d6a66'], cap: '#5d5148', noPlant: 1 },
  // Between Storgatan and Bellmansgatan, 1869 to 1876.
  vikGrey: plaster('#b5b3ab', 3, ORANGE, { grounded: 2, ...foot('#a5a39c', 0, RAISED), art: [dormers(N, ORANGE, 2.8), dormers(E, ORANGE, 3)] }),
  vikYellowAttic: plaster(YELLOW, 4, GREY, { grounded: 2, seed: SMOOTH, ...foot('#c9bfa6', 1), art: [{ kind: 'course', to: N, min: 12, hex: '#b8a274', at: [[4.1, 0.7], [10, 0.6]], out: 0.05 }] }),
  vikFoundation: brick(BRICK, 3, '#a9b0ab', { ...foot(BRICK, 1, RAISED), ...yard('#dcdad2', S), art: [{ kind: 'course', to: N, min: 20, hex: '#a08457', at: [[4.95, 0.35], [9.5, 0.35]], out: 0.05 }] }),
  vikSchool: brick(BRICK, 3, '#55635f', { grounded: 2, ...foot(BRICK, 1), ...yard(STONEY, WEST, E), art: [gable(N, 14, 7.9, 6, BRICK, { laid: 1, trim: '#8d5a48', rise: 1.6, up: 0.6 }), ...[2.6, 13.2].map((m) => gable(N, 14, m, 1.7, '#55635f', { trim: '#55635f', up: 0.5, rise: 1.7, sheet: '#55635f' })), { kind: 'balcony', to: N, min: 14, hex: '#8d5a48', front: '#b39c70', y: 4.1, w: 4.6 }] }),
  vikChurchCorner: plaster('#d8c591', 3, RED, { grounded: 2, art: [dormers(N, RED, 3.2, SLACK), dormers(W, RED, 3.1, SLACK)] }),
  vikYellowHoods: plaster(YELLOW, 3, BROWN, { ...foot(YELLOW, 0, RAISED), art: [dormers(E, BROWN, 4.9, FLAT)] }),
  vikRudebeck: brick(BRICK, 3, '#96665c', foot(BRICK, 1, RAISED)),
  // Between Bellmansgatan and Vasagatan, 1877 and 1878.
  vikBeige: plaster('#c3bba9', 4, ORANGE),
  vikPale: plaster('#c6c8bd', 4, ORANGE, { grounded: 2 }),
  vikYellowGable: plaster('#cdb682', 3, BROWN, { grounded: 2, art: [gable(N, 20, 13.2, 4.6, '#cdb682', { rise: 1.9, up: 0.5 })] }),
  vikSparse: plaster('#d6c594', 3, RED, { grounded: 2, seed: SMOOTH, roof: 'gabled', pitch: 0.4, joined: undefined }),
  vikYellowBrick: brick(BRICK, 3, RED, { ...foot(BRICK, 1), ...yard(STONEY, S), art: [dormers(N, '#a7726c', 3)] }),
  vikRough: plaster(STONEY, 3, RED, { ...mansard(RED, RED, 3.2), art: [{ kind: 'eyelids', to: S, min: 14, hex: RED, r: 0.8, at: [3, 12.4] }, { kind: 'roundbay', to: S, min: 14, laid: 2, hex: STONEY, frame: '#ddd8cc', stone: STONEY, sheet: '#b9b3a6', m: 7.7, w: 4.4, out: 0.9, from: 1, upto: 2 }, gable(S, 14, 7.7, 4.6, STONEY)] }),
  vikRedCorner: plaster(YELLOW, 3, RED, { grounded: 2, ...mansard('#8d5748', '#8d5748'), art: [dormers(N, '#8d5748', 4.2, STEEP), dormers(E, '#8d5748', 4.2, STEEP), { kind: 'balcony', to: [0.47, 0.88], min: 3, hex: IRON, k: 1, w: 2.8, win: 1 }, { kind: 'balcony', to: [0.47, 0.88], min: 3, hex: IRON, k: 2, w: 2.8, win: 1 }] }),
  vikSmooth: plaster('#cdc4b0', 3, RED, mansard(RED, RED)),
  vikTwin: plaster(STONEY, 3, RED, { ...mansard('#8d5a58', '#8d5a58'), art: [{ kind: 'eyelids', to: S, min: 14, hex: '#8d5a58', r: 0.8, at: [3.2, 7.6, 12] }] }),
  vikRosettes: plaster('#cfc6b1', 3, ORANGE, { ...foot('#cfc6b1', 0, RAISED), art: [gable(S, 14, 2.2, 3.6, '#cfc6b1'), gable(S, 14, 14.2, 3.6, '#cfc6b1')] }),
  vikMiddle: plaster('#d2c9b4', 3, ORANGE, { ...foot('#d2c9b4', 0, RAISED), art: [{ kind: 'raised', to: S, min: 14, hex: '#d2c9b4', trim: '#ddd8cc', frame: '#ddd8cc', sheet: ORANGE, m: 7.85, w: 6.4, up: 1.9, rise: 0.3, n: 3, deep: 3 }] }),
  // Between Vasagatan and the hill, 1892 to 1897.
  vikStoneGable: brick(BRICK, 6, '#8b8f90', { grounded: 2, seed: PLAIN, ...foot('#b7a98c'), art: [gable(N, 13, 7.05, 5.6, BRICK, { laid: 1, sheet: '#8b8f90', up: 1.2 })] }),
  vikRedBands: brick('#c8b48c', 6, RED, { grounded: 2, ...foot('#b9ad98'), art: [...balconies(N, 20, 3, 2.2, [2, 3, 4, 5]), ...balconies(N, 20, 7, 2.2, [2, 3, 4, 5])] }),
  vikPattern: brick(BRICK, 4, BROWN, { ...foot(REDBRICK, 1), art: [gable(E, 12, 7.3, 5, BRICK, { laid: 1, up: 0.6 })] }),
  vikGothic: brick(BRICK, 4, '#6f5f60', { grounded: 2, seed: SMOOTH, street: 1, ...foot(STONEY), art: [stepped(W, 16, 2.6, 4.4, '#b39c70', BRICK), stepped(W, 16, 15.7, 4.4, '#b39c70', BRICK)] }),
  vikStoneBands: brick(BRICK, 4, RED, { grounded: 2, seed: SMOOTH, street: 1, ...mansard(RED, RED), ...foot(REDBRICK, 1) }),
  vikRedRow: brick(REDBRICK, 4, RED, { seed: HOODS, street: 1, ...mansard(RED, RED), ...foot('#c3b8a4') }),
  vikRedThree: brick(REDBRICK, 4, '#94645a', { seed: HOODS, street: 1, ...mansard('#94645a', '#94645a'), ...foot('#c3b8a4'), art: [gable(W, 14, 7.4, 4.6, STONEY, { up: 1.2 }), { kind: 'eyelids', to: W, min: 14, hex: '#94645a', r: 0.7, at: [2.4, 12.4] }, ...balconies(W, 14, 3, 2.4, [1, 2, 3], { front: STONEY })] }),
  vikRedArches: brick(REDBRICK, 4, RED, { seed: HOODS, street: 1, ...mansard(RED, RED), ...foot('#c3b8a4'), art: [{ kind: 'eyelids', to: W, min: 12, hex: RED, r: 0.7, at: [3, 12.7] }, ...wide(W, 12, 4.4, [4.1, 7.55, 11])] }),
  vikRecessed: brick(BRICK, 4, '#c3c6c4', { seed: SMOOTH, street: 1, ...foot('#a8684a', 1), art: [gable(E, 14, 7.9, 5, STONEY, { up: 0.8, sheet: '#c3c6c4' }), ...wide(E, 14, 4.4, [4.1, 7.9, 11.7], { front: STONEY })] }),
  vikRedPlaster: brick('#a5764f', 4, ORANGE, { street: 1, ...foot('#9c4f40') }),
  vikCastle: brick(BRICK, 5, '#757b86', { ...foot(STONEY), towers: [[-202.6, -1186.5, 2.6, 'cone', 1.2, 0, '#757b86'], [-151.6, -1154.2, 2.4, 'cone', 1.2, 1, '#757b86']] }),
  // The hill's east side: detached houses in gardens, 1887 to 1896.
  vikGreenFrames: brick(BRICK, 6, GREEN, { seed: PLAIN, street: 1, ...foot(STONEY), art: [gable(N, 20, 12.8, 6, BRICK, { laid: 1, up: 2.2, sheet: GREEN })] }),
  vikLodge: brick(REDBRICK, 3, DARK, { grounded: 2, seed: HOODS, ...foot('#c9c1b1'), clad: { col: '#cfc7b7', faces: [{ to: [-0.26, 0.97] }] }, art: [gable([-0.26, 0.97], 15, 8, 8, '#cfc7b7', { up: 1, sheet: DARK }), gable([-0.96, -0.27], 15, 8, 6, REDBRICK, { laid: 1, sheet: DARK })] }),
  vikClimber: brick('#bfaa82', 5, GREEN, { grounded: 2, street: 1, ...foot('#aaa596'), art: [stepped(WEST, 12, 6.4, 5, '#8a6a42', '#bfaa82'), ...balconies(WEST, 12, 1, 2.1, [1, 2, 3, 4])] }),
  vikClimberTop: brick('#bfaa82', 4, GREEN, { ...foot('#aaa596'), towers: [[-132.6, -1159.4, 1.9, 'cone', 1.6, 0, GREEN]], art: [stepped(WEST, 15, 6, 5, '#8a6a42', '#bfaa82'), ...balconies(WEST, 15, 5, 2.2, [1, 2, 3])] }),
  vikGothicVilla: brick(REDBRICK, 4, ORANGE, { grounded: 2, seed: PLAIN, ...foot('#c3b8a4'), towers: [[-68.7, -1080.3, 1.9, 'cone', 2.2, 1, '#9c5c4a'], [-72.9, -1065.3, 1.6, 'cone', 2, 1, '#9c5c4a']], art: [{ kind: 'jut', to: E, min: 14, hex: '#c3b8a4', smooth: 1, frame: '#ddd8cc', at: [9.28], shape: [[-1.5, 0], [-1.1, 1], [1.1, 1], [1.5, 0]], y0: 4.4, y1: 8.4, rows: [[6.4, 2.2]], faces: [[0.2, 0.8], [0.15, 0.85], [0.2, 0.8]] }, { kind: 'balcony', to: E, min: 14, hex: IRON, k: 2, w: 2.4, win: 4 }] }),
  vikSlate: brick('#c9b893', 5, '#8d98a0', { grounded: 2, seed: PLAIN, ...foot('#b9b2a2'), towers: [[-46.8, -1155.2, 2.3, 'cone', 1.8, 1, '#8d98a0']], art: [...balconies([0.96, 0.27], 16, 4, 2.4, [1, 2, 3])] }),
  vikGardens: brick(BRICK, 5, RED, { grounded: 2, street: 1, ...foot('#bfb299'), ...yard('#d2c9b2', WEST), art: [...wide(E, 12, 4.8, [4.1, 8.1, 12.05, 16])] }),
  // Parkgatan 9-11, 1900.
  vikCastlePark: brick('#8b5f50', 6, '#6d6f73', { seed: PLAIN, ...foot('#7c5446', 1), towers: [[-6.6, -805.6, 1.3, 'dome', 1.4, 3, '#a9b5b8'], [12.4, -799.8, 1.3, 'dome', 1.4, 3, '#a9b5b8']], art: [gable(N, 18, 10.1, 9, '#8b5f50', { laid: 1, up: 0.6, trim: '#9c5a4c', sheet: '#6d6f73' }), { kind: 'stonearches', to: N, min: 18, wall: '#7c5446', dark: '#64443a', frame: '#4a3a34', every: 3.3 }] }),
  vikCastleSide: brick('#8b5f50', 5, '#8f5348', { seed: PLAIN, ...foot('#7c5446', 1), art: [{ kind: 'stonearches', to: N, min: 10, wall: '#7c5446', dark: '#64443a', frame: '#4a3a34', every: 3.3 }] }),
  vikCastleWing: brick('#a56f5e', 5, '#8f5348', { seed: PLAIN, ...foot('#7c5446', 1), art: [stepped(S, 16, 9.2, 9, '#b07a68', '#a56f5e', 7.5)] }),
  vikCastleEast: brick('#967d6b', 5, '#8f5348', { seed: PLAIN, ...foot('#7c5446', 1), towers: [[34, -825.4, 2, 'dome', 1, 1, GREEN]], art: [{ kind: 'stonearches', to: N, min: 10, wall: '#7c5446', dark: '#64443a', frame: '#4a3a34', every: 3.3 },
    { kind: 'paired', to: N, min: 10, ...PAIRED, pairs: [0, 3] }, { kind: 'paired', to: E, min: 14, max: 16, ...PAIRED, pairs: [2, 4] }, { kind: 'paired', to: E, min: 16, ...PAIRED, pairs: [0, 2, 4] }] }),
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
// Four corners towards the green are models of their own: src/features/landmarks/haga-corners.js.
const HOUSES = [
  [-168, -862, 'vikPark', 16.9, 2], [-192, -878, 'vikTower', 21, 2], [-176, -873, 'vikHall', 12.7, 2], [-204, -882, 'vikGlass', 9.8, 2],
  [-128, -901, 'vikGrey', 14.1, 2], [-150, -907, 'vikYellowAttic', 13.5, 2], [-172, -912, 'vikFoundation', 14.1, 2], [-191, -920, 'vikSchool', 13.1, 2], [-217, -930, 'vikChurchCorner', 12.6, 2],
  [-114, -935, 'vikYellowHoods', 13.6, 2], [-166, -955, 'vikRudebeck', 13.7, 2], [-142, -949, 'vikRudebeck', 14.1, 2],
  [-198, -988, 'vikBeige', 14.4, 2], [-183, -984, 'vikPale', 14, 2], [-165, -980, 'vikYellowGable', 12.9, 2], [-144, -973, 'vikSparse', 12.6, 2], [-133, -970, 'vikYellowBrick', 13, 2],
  [-121, -1008, 'vikRough', 12, 2], [-106, -965, 'vikRedCorner', 12.6, 2], [-136, -1014, 'vikSmooth', 12.4, 2], [-150, -1017, 'vikTwin', 12.7, 2], [-165, -1022, 'vikTwin', 13.4, 2],
  [-180, -1027, 'vikRosettes', 13.9, 2], [-196, -1032, 'vikMiddle', 14.6, 2],
  [-201, -1091, 'vikStoneGable', 19.7, 2], [-181, -1085, 'vikRedBands', 19, 2], [-166, -1114, 'vikPattern', 16, 2],
  [-231, -1122, 'vikGothic', 15.1, 2], [-232, -1139, 'vikStoneBands', 14.8, 2], [-233, -1155, 'vikRedRow', 14.9, 2], [-235, -1172, 'vikRedThree', 14.7, 2], [-235, -1187, 'vikRedArches', 14.3, 2],
  [-165, -1127, 'vikRecessed', 15.4, 2], [-159, -1140, 'vikRedPlaster', 14.8, 2], [-184, -1153, 'vikRedPlaster', 13.3, 2], [-176, -1183, 'vikCastle', 17.7, 2],
  [-147, -1078, 'vikGreenFrames', 21.4, 2], [-112, -1070, 'vikLodge', 11.7, 2], [-128, -1131, 'vikClimber', 17.1, 2], [-121, -1152, 'vikClimberTop', 15.1, 2],
  [-76, -1075, 'vikGothicVilla', 17.2, 2], [-67, -1168, 'vikSlate', 18.8, 2], [-45, -1198, 'vikGardens', 19.9, 2],
  [5, -807, 'vikCastlePark', 24, 2], [-1, -828, 'vikCastleWing', 20.3, 2], [-11, -811, 'vikCastleSide', 19.5, 2], [24, -815, 'vikCastleEast', 20.3, 2],
];

export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  keepDecks(buildings, LOOKS, /^vikTower$/);
  return n;
}
