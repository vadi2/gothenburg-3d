// Föreningsgatan's villas, the wooden houses of Södra Viktoriagatan, the yellow brick blocks of the 1970s beside them, and Karl Gustavsgatan with the listed houses at Engelbrektsgatan.
// Materials, floors, bays and gables are those of the national register of buildings and of the photos in two reports of the city, roofs those of its aerial photo of 2025;
// what is a guess stands in docs/reference/foreningsgatan-karl-gustavsgatan.md.
import { LAMELLA, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { balconies, brick, dormers, foot, gable, mansard, plaster, wide } from './viktoriagatan.js';

const N = [-0.33, 0.95], S = [0.33, -0.95], E = [0.95, 0.33], W = [-0.95, -0.33]; // along Föreningsgatan
const RED = '#93453f', PINK = '#a8736c', ZINC = '#b7c2c6', COPPER = '#93b0a0', GREY = '#7f868c';
const STONEY = '#cfc8b8', BOARD = '#6f553f', POST = '#4a3328', WHITE = '#e4e3dc';

/** A wooden villa. */
const villa = (wall, floors, sheet, more) => ({ style: WOOD, walls: [wall], plain: 1, hall: floors, roof: 'hipped', sheet, dormers: 0, noPlant: 1, ...more });
/** Dark boards without white trim, with brown posts at the corners. */
const dark = (floors, sheet, more) => villa(BOARD, floors, sheet, { brick: 1, corners: POST, ...more });
/** A gable of boards; its edges in the colour `trim`. */
const point = (to, min, m, w, hex, sheet, more) => gable(to, min, m, w, hex, { trim: POST, frame: POST, sheet, rise: w * 0.45, eye: [1, 1.2], ...more });
/** Yellow brick in bands over a dark strip, 1970s: windows, balconies and ground floor are drawn by sodra-viktoriagatan-art.js. */
const OCHRE = '#c4953f', bands = (art, more) => ({ style: LAMELLA, walls: [OCHRE], brick: 1, roof: 'hipped', dormers: 0, plain: 1, eaves: 0, shut: 1, art: art.map((a) => ({ kind: 'vikBands', wall: OCHRE, min: 1, ...a })), ...more });

/** Yellow-brown brick over a red ground floor of arches, under sheet of zinc with a row of small vents: the listed block of 1892. */
const granen = (more) => brick('#bfa985', 5, ZINC, {
  seed: 85, ...mansard(ZINC, ZINC), ...foot('#a3705f', 1),
  art: [[0.96, 0.28], [0.28, -0.96]].flatMap((to) => [{ kind: 'stonearches', to, min: 9, wall: '#a3705f', dark: '#8a5546', frame: '#3f3a38', every: 3.3 }, { kind: 'lucarnes', to, min: 9, hex: ZINC, every: 2.8, w: 0.6, h: 0.9, back: 0.5, y: 0.1, deep: 1.4 }]), ...more,
});

export const LOOKS = {
  // South side of Föreningsgatan, numbers 13 to 23.
  fgBrownLow: dark(2, RED),
  fgBrownHigh: dark(2, COPPER, { art: [point(N, 12, 4, 5.4, BOARD, COPPER, { up: 0.6 })] }),
  fgOval: plaster('#d9cfb4', 2, '#5f8078', { seed: 24, ...foot('#8d877c', 1, 1), art: [gable(N, 12, 4, 7, '#d9cfb4', { rise: 2.6, deep: 7, up: 0.5, frame: POST, eye: [1.5, 1, 1], sheet: '#5f8078' }), gable(N, 12, 10.9, 5.4, '#d9cfb4', { rise: 0.9, up: 1.6, deep: 7, frame: POST, n: 4, sheet: '#5f8078' }),
    { kind: 'jut', to: N, min: 12, hex: '#d9cfb4', smooth: 1, frame: POST, lid: '#5f8078', at: [10.9], shape: [[-2.4, 0], [-2.4, 0.9], [2.4, 0.9], [2.4, 0]], y0: 0.2, y1: 4, rows: [[2.2, 2.1]], faces: [null, [0.14, 0.86], null] }] }),
  fgChains: brick('#865746', 3, RED, { ...foot('#8b6252', 1), joined: undefined, pitch: 0.4, corners: STONEY, art: [N, S, E, W].map((to) => ({ kind: 'course', to, min: 5, hex: STONEY, at: [[2.9, 0.22], [5.8, 0.22], [8.3, 0.35]] })) }),
  fgWhiteTower: villa(WHITE, 2, '#9c5750', { towers: [[-57.5, -1366.2, 2.5, 'tent', 0.9, 2, '#9c5750']] }),
  fgHalfTimber: plaster('#d9cfb4', 2, COPPER, { seed: 24, ...foot('#8d877c', 1, 1), joined: undefined, art: [
    gable([-0.05, 1], 7, 3.85, 7, '#d9cfb4', { max: 8.2, up: 0.4, rise: 2.6, deep: 7, trim: POST, frame: POST, timber: POST, eye: [1, 1.1], sheet: COPPER }), ...wide([1, 0.05], 14, 4, [3.1])] }),
  // Södra Viktoriagatan 27 to 31: one floor of stone and two of wood.
  fgPaleA: villa('#dcdcd6', 3, '#a38f8d', { foot: [2.8, STONEY], art: [point([1, 0.04], 11, 6.1, 5.4, '#dcdcd6', '#a38f8d', { trim: WHITE, frame: WHITE, up: 0.8 })] }),
  fgPaleB: villa('#d3d6d2', 3, GREY, { foot: [2.8, STONEY], art: [point([1, 0.04], 11, 6.9, 5.4, '#d3d6d2', GREY, { trim: WHITE, frame: WHITE, up: 0.8 })] }),
  fgPaleC: villa('#dddbd0', 3, '#6f7b82', { foot: [2.8, STONEY], art: [point([1, 0.05], 11, 5.7, 5.4, '#dddbd0', '#6f7b82', { trim: WHITE, frame: WHITE, up: 0.8 })] }),
  // North side: number 12 and the concrete house behind it.
  fgOrangeBrown: dark(2, COPPER, { walls: ['#8f6746'], art: [
    point(S, 16, 14, 6.6, '#8f6746', COPPER, { up: 0.3, rise: 3.4, deep: 7 }), point(E, 12, 9.8, 6, '#8f6746', COPPER, { up: 0.3, rise: 3, deep: 6.5 }),
    { kind: 'roundbay', to: S, min: 16, hex: '#7d5a3e', frame: POST, stone: '#8f8a80', sheet: COPPER, m: 14, w: 5, out: 1.7, from: 0, upto: 1 }] }),
  fgConcrete: { style: LAMELLA, walls: ['#a19f98'], plain: 0, hall: 8, dormers: 0, roof: 'flat', deck: ['#7c868c'], cap: '#9a9a95', noPlant: 1, balcony: { cols: ['#a5a39c'], every: 9, min: 11, from: 1 } },
  // Between Föreningsgatan, Viktoriagatan and Karl Gustavsgatan, 1970s.
  fgBands: bands([{ boxes: 1 }], { sheet: '#ad5840' }),
  fgBandsGarage: bands([{ to: [-1, 0], boxes: 1, low: 'concrete' }, { skip: [-1, 0], boxes: 1, garage: [-6.4, -1330.8, 3, 7.2] }], { sheet: '#ad5840' }),
  fgBandsGreen: bands([{ to: [0, -1], loggias: 1, low: 'shop' }, { to: [0.7, -0.7], loggias: 1, low: 'shop' }, { to: [1, 0], low: 'shop' }, { to: [0.59, 0.81] }, { to: [-1, 0] }, { to: [0, 1] }], { sheet: '#8fb3a2', dormers: 1, cheeks: '#8fb3a2' }),
  // Karl Gustavsgatan, east side, and round the corner.
  fgOrnate: brick('#8f4f40', 4, RED, { street: 1, seed: 101, ...mansard(RED, RED), ...foot('#8a5c4c') , art: [gable(W, 9, 4.8, 3.4, STONEY, { max: 10, up: 0.5, sheet: RED })] }),
  fgCream: plaster(STONEY, 3, '#93978a', { art: balconies(W, 14, 2, 2.2, [1, 2]) }),
  fgCreamRed: plaster('#d3cab6', 3, RED, { art: balconies(W, 14, 3, 2.2, [1, 2]) }),
  fgWhiteCorner: plaster('#e2e0d8', 4, '#a8322e', { ...mansard('#a8322e', '#a8322e', 2.8), ...foot('#d8d5cb', 0, 3), art: [dormers([-0.85, -0.52], '#a8322e', 3, { min: 8 }), dormers([0.46, -0.89], '#a8322e', 3), dormers([-0.38, -0.93], '#a8322e', 4.8, { min: 4 })] }),
  fgSalmon: plaster('#cf9f80', 4, PINK, { street: 1, seed: 85, ...foot('#9a958a', 0, 3) }),
  fgBrownBrick: brick('#7d5848', 4, '#a5603f', { seed: 24, ...foot('#7d5848', 1), art: [gable([0.65, -0.76], 18, 10, 4.6, '#7d5848', { laid: 1, up: 1, rise: 1.6, sheet: COPPER }), ...balconies([0.65, -0.76], 18, 3, 2.6, [1, 2, 3])] }),
  // At Engelbrektsgatan: the brown corner over a pale ground floor, and the listed block of 1892.
  fgBanded: brick('#9f6a42', 5, RED, { street: 1, seed: 213, ...mansard(RED, RED), foot: [4, STONEY, 0], art: [gable([-1, 0.07], 18, 6, 4.4, '#9f6a42', { laid: 1, up: 1, sheet: RED }), gable([-0.3, 0.95], 14, 7.9, 4.4, '#9f6a42', { laid: 1, up: 1, sheet: RED })] }),
  fgGranen: granen(),
  fgGranenCorner: granen({ towers: [[54.2, -1151.6, 1.9, 'dome', 2.6, 4, '#8d99a0']] }),
  fgSchool: brick('#8b5040', 3, '#a05f56', { ...foot('#8b5040', 1), joined: undefined, pitch: 0.45 }),
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
const HOUSES = [
  [-150, -1399, 'fgBrownLow', 4.9, 2], [-130, -1392, 'fgBrownHigh', 6.8, 2], [-110, -1385, 'fgOval', 7.5, 2], [-86, -1383, 'fgChains', 8.7, 2], [-60, -1376, 'fgWhiteTower', 5.7, 2], [-27, -1362, 'fgHalfTimber', 5.6, 2],
  [-26, -1389, 'fgPaleA', 8.5, 2], [-28, -1409, 'fgPaleB', 8.2, 2], [-24, -1430, 'fgPaleC', 8.1, 2],
  [-118, -1350, 'fgOrangeBrown', 6.3, 2], [-83, -1325, 'fgConcrete', 20, 2],
  [5, -1265, 'fgBands', 19.5, 2], [40, -1315, 'fgBandsGarage', 16, 2], [-40, -1325, 'fgBandsGreen', 15.8, 2],
  [83, -1236, 'fgOrnate', 12.8, 2], [88, -1254, 'fgCream', 11.3, 2], [96, -1269, 'fgCreamRed', 10.2, 2], [105, -1285, 'fgCreamRed', 9, 2],
  [118, -1296, 'fgWhiteCorner', 11.9, 2], [137, -1277, 'fgSalmon', 13.8, 2], [158, -1256, 'fgBrownBrick', 12.9, 2],
  [81, -1174, 'fgBanded', 18.4, 2], [48, -1140, 'fgGranenCorner', 21, 2], [17, -1151, 'fgGranen', 21.2, 2], [26, -1113, 'fgGranen', 20, 2],
  [40, -1209, 'fgSchool', 13.7, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
