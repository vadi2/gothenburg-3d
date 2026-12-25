// Between Berzeliigatan and Korsvägen: the two long blocks west of Södra Vägen, brick towards every street and plaster in the yards, and on the east side the pale houses of about 1905 with a round corner,
// and Hedåsgatan's brick behind them. From the air photo in the city's report on Korsvägen and street photos in two reports: docs/reference/korsvagen-liseberg-orgryte.md, also for what is a guess.
// Metres along a wall count from its left end, seen from the street.
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const NW = [-0.62, 0.79], NE = [0.67, 0.74], SW = [-0.67, -0.74], EAST = [1, -0.02], WEST = [-1, 0.03];
const IRON = '#2f2d2c', CREAM = '#d9c9a4', WHITE = '#dedbd0', OCHRE = '#b79a62';
const stack = (to, m, w, floors, more) => floors.map((k) => ({ kind: 'balcony', to, hex: IRON, k, w, m, ...more }));
const run = (from, step, n) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(2));

// One tiled roof runs on over the whole block.
const TILED = { joined: [8, 0.72, 3], tiles: 1, tiled: 1 };
const old = (wall, more) => ({ style: STONE, walls: [wall], brick: 1, ...TILED, seed: 85, dormers: 1, sober: 1, hall: 6, roof: 'hipped', foot: [3.4, '#7b6a60'], ...more });
// A house in a row has its yard on the other side, a bent one round the inner corner.
const row = (wall, yard, to, more) => old(wall, { clad: { col: yard, faces: [{ to }] }, ...more });
const FLOORS = [2, 3, 4, 5];

// The corner of Berzeliigatan: a band of ochre pattern under the wide eaves, corners of brick laid in ribs, and round arches with red frames below.
const BROWN = '#7a604f', RIB = '#5d483c';
const corner = (to, L, top) => [
  { kind: 'patch', to, min: 12, at: [[0, null, top - 1.15, top - 0.35, OCHRE, 0.05], ...run(0.45, 0.9, Math.floor(L / 0.9)).map((u) => [u - 0.24, u + 0.24, top - 0.96, top - 0.54, '#6b5236', 0.07]), ...run(4.2, 0.62, 24).map((y) => [0.1, 1.3, y, y + 0.2, RIB, 0.05])] },
  { kind: 'stonearches', to, min: 12, wall: '#6f5a50', dark: '#59463d', frame: '#6e332b', every: 3.4 }];

export const LOOKS = {
  korsBrown: old(BROWN, { yard: CREAM, felt: '#8a5142', foot: [3.4, '#6f5a50'], art: [...corner(NE, 21.6, 20.6), ...corner(NW, 21.6, 20.6)] }),
  korsRed: old('#9c5845', { yard: CREAM, foot: [3.4, '#86594c'] }),
  korsNorth: row('#7f5848', CREAM, SW),
  korsNorthWhite: row('#7a5447', WHITE, SW),
  // Its roof towards the yard is pale sheet round a terrace.
  korsTerrace: old('#7d5446', { yard: WHITE, sheetBy: { col: '#c2c6c6', at: [[955, 1080]] } }),
  korsSouth: row('#8f5f4d', CREAM, NE),
  korsSouthPale: row('#96695a', CREAM, NE),
  korsEnd: old('#885747', { yard: CREAM, art: [...stack(EAST, 7.6, 2.6, FLOORS, { min: 15 })] }),
  // The southern block; its corner by the steps has a stack of iron balconies on both streets.
  korsFar: old('#80513f', { yard: CREAM }),
  korsFarMiddle: row('#8a5a49', CREAM, EAST),
  korsFarCorner: old('#8e5c4a', { yard: CREAM, art: stack(SW, 3.4, 2.6, [1, ...FLOORS], { min: 14 }) }),
  korsFarEnd: old('#8e5c4a', { yard: CREAM, hall: 7 }), // a storey more, where the street falls
  korsFarSouth: row('#92604f', CREAM, [0.54, 0.84]),
  korsFarNorth: row('#7f5445', WHITE, [-0.57, -0.82]),
  korsFarNorthBrown: row('#7c5b4c', WHITE, [-0.57, -0.82]),
  // East of the street: smooth pale plaster, iron balconies above each other.
  korsWhite: old('#dcd8cb', { brick: 0, foot: [3.8, '#c8c2b2'], art: [...stack(SW, 6.2, 2.8, [1, 2, 3, 4], { min: 20 }), ...stack(SW, 18.6, 2.8, [1, 2, 3, 4], { min: 20 })] }),
  korsWhiteNext: old('#e0dccf', { brick: 0, foot: [3.8, '#c8c2b2'], art: stack(SW, 9.4, 2.8, [1, 2, 3, 4], { min: 12 }) }),
  // Beige, with a round corner under a low dome and a top floor of grey sheet all round.
  korsRound: old('#cdb9a2', { brick: 0, foot: [3.6, '#b9a48e'], joined: 0, tiles: 0, skirt: [2.6, 3.4, '#8c7b74', 1], sheet: '#8b8c90', towers: [[1045.4, -1071.4, 3.3, 'dome', 1.5, 0, '#a08a80', '#cdb9a2']], art: [
    ...stack([-0.75, -0.66], 5.2, 2.8, FLOORS, { min: 20 }), ...stack([0.59, -0.8], 10.6, 2.6, FLOORS, { min: 14 })] }),
  // White, a broken roof with a steep edge of orange tiles.
  korsMansard: old('#e3dfd3', { brick: 0, foot: [3.8, '#cfcaba'], joined: 0, tiles: 0, skirt: [2.6, 3.4, '#a65252', 1], sheet: '#c27650' }),
  korsHedas: old('#8d7362', { yard: WHITE }), korsHedasRed: old('#8f604f', { yard: WHITE }), korsHedasPale: old('#a08873', { yard: WHITE }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [896, -1000, 'korsBrown', 20.6, 2], [876, -1028, 'korsRed', 19.8, 2], [918, -1019, 'korsNorth', 21.3, 2], [934, -1033, 'korsNorthWhite', 21, 2], [950, -1048, 'korsNorth', 20.5, 2], [970, -1069, 'korsTerrace', 20.8, 2],
  [895, -1045, 'korsSouth', 19.8, 2], [909, -1058, 'korsSouthPale', 19.2, 2], [921, -1071, 'korsSouth', 19.2, 2], [935, -1083, 'korsSouthPale', 19, 2], [954, -1104, 'korsEnd', 20, 2],
  [1008, -1100, 'korsFar', 18.4, 2], [1002, -1132, 'korsFarMiddle', 18.5, 2], [1008, -1152, 'korsFarCorner', 20.4, 2], [1024, -1156, 'korsFarSouth', 19.4, 2], [1041, -1166, 'korsFarSouth', 18.6, 2], [1059, -1179, 'korsFarSouth', 17.2, 2],
  [1083, -1189, 'korsFarSouth', 18.1, 2], [1099, -1174, 'korsFarEnd', 22.6, 2], [1096, -1156, 'korsFarNorthBrown', 21.1, 2], [1080, -1149, 'korsFarNorth', 19.9, 2], [1060, -1135, 'korsFarNorth', 19.2, 2], [1045, -1126, 'korsFarNorthBrown', 19, 2],
  [1003, -1030, 'korsWhite', 19.2, 2], [1027, -1046, 'korsWhiteNext', 20.6, 2], [1045, -1062, 'korsRound', 20.4, 2], [1073, -1087, 'korsMansard', 20.2, 2], [1081, -1072, 'korsMansard', 20.9, 2],
  [1061, -1045, 'korsHedas', 19.6, 2], [1073, -1034, 'korsHedasRed', 18.7, 2], [1087, -1023, 'korsHedasRed', 19.6, 2], [1106, -1008, 'korsHedasPale', 21.1, 2], [1119, -1002, 'korsHedas', 20.6, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
