// Between Berzeliigatan and Korsvägen: the two long blocks west of Södra Vägen, brick towards every street and plaster in the yards, and on the east side the pale houses of about 1905 with a round corner,
// and Burgårdsgatan's brick behind them. From the air photo in the city's report on Korsvägen and street photos in two reports: docs/reference/korsvagen-liseberg-orgryte.md, also for what is a guess.
// Metres along a wall count from its left end, seen from the street.
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const NW = [-0.62, 0.79], NE = [0.67, 0.74], SW = [-0.67, -0.74], EAST = [1, -0.02], WEST = [-1, 0.03];
const IRON = '#2f2d2c', CREAM = '#d9c9a4', WHITE = '#dedbd0', OCHRE = '#b79a62';
// Under eaves without a moulding the shader spreads the rows of windows over 3 m more than the wall has, so seven of them make six; each balcony lies on the floor of its row.
const ROWS = 7, floorAt = (all, k, rows) => { const first = Math.min(4, (all / rows) * 1.25); return +(first + ((k - 1) * (all - first)) / (rows - 1) + 0.12).toFixed(2); };
/** Balconies above each other before window `i` of the `n` along a wall of `L` metres. */
const stack = (to, eaves, [i, n, L], w, floors, more, rows = ROWS, hidden = 3) => floors.map((k) => ({ kind: 'balcony', to, hex: IRON, y: floorAt(eaves + hidden, k, rows), w, m: +(((i - 0.5) * L) / n).toFixed(2), ...more }));
const run = (from, step, n) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(2));

// The roof runs on over most of the houses beside each other.
const TILED = { joined: [8, 0.72, 3], tiles: 1, tiled: 1 };
const old = (wall, more) => ({ style: STONE, walls: [wall], brick: 1, ...TILED, seed: 85, dormers: 1, sober: 1, hall: ROWS, roof: 'hipped', foot: [3.4, '#7b6a60'], ...more });
// `yards`: which way its walls towards the yard face.
const row = (wall, yard, yards, more) => old(wall, { yard, clad: { col: yard, faces: (Array.isArray(yards[0]) ? yards : [yards]).map((to) => ({ to })) }, ...more });
const FLOORS = [2, 3, 4, 5], BURG = [[-0.5, 0.866], [0.77, 0.64], [-0.79, -0.62]];

// The corner of Berzeliigatan: a band of ochre pattern under the wide eaves, corners of brick laid in ribs, and round arches with red frames below.
const BROWN = '#7a604f', RIB = '#5d483c';
const corner = (to, L, top, rib) => [
  { kind: 'patch', to, min: 12, at: [[0, null, top - 1.15, top - 0.35, OCHRE, 0.05], ...run(0.45, 0.9, Math.floor(L / 0.9)).map((u) => [u - 0.24, u + 0.24, top - 0.96, top - 0.54, '#6b5236', 0.07]), ...run(4.2, 0.62, 24).map((y) => [rib, rib + 0.6, y, y + 0.2, RIB, 0.05])] },
  { kind: 'stonearches', to, min: 12, wall: '#6f5a50', dark: '#59463d', frame: '#6e332b', every: 3.4 }];

export const LOOKS = {
  korsBrown: row(BROWN, CREAM, [0, -1], { felt: '#8a5142', foot: [3.4, '#6f5a50'], art: [...corner(NE, 21.6, 20.6, 20.95), ...corner(NW, 21.6, 20.6, 0.05), { kind: 'patch', to: [0, 1], min: 3.5, max: 5, at: [[0, null, 19.45, 20.25, OCHRE, 0.05]] }] }),
  korsRed: row('#9c5845', CREAM, [NE, [0.63, -0.78]], { foot: [3.4, '#86594c'] }),
  korsNorth: row('#7f5848', CREAM, SW),
  korsNorthWhite: row('#7a5447', WHITE, SW),
  // Its roof towards the yard is pale sheet round a terrace.
  korsTerrace: row('#7d5446', WHITE, [-0.87, -0.5], { sheetBy: { col: '#c2c6c6', at: [[955, 1080]] } }),
  korsSouth: row('#8f5f4d', CREAM, NE),
  korsSouthPale: row('#96695a', CREAM, NE),
  korsEnd: old('#885747', { yard: CREAM, clad: { col: CREAM, faces: [{ to: NE, min: 3 }, { to: [-1, 0], min: 3 }] }, art: stack(EAST, 20, [3, 6, 15.3], 1.9, FLOORS, { min: 15 }) }),
  // The southern block; its corner by the steps has a stack of iron balconies.
  korsFar: row('#80513f', CREAM, [EAST, [-0.54, -0.84]]),
  korsFarMiddle: row('#8a5a49', CREAM, EAST),
  korsFarCorner: row('#8e5c4a', CREAM, [0.51, 0.86], { art: stack(SW, 20.4, [2, 7, 18.7], 2, [1, ...FLOORS], { min: 14 }) }),
  korsFarEnd: row('#8e5c4a', CREAM, [-0.81, 0.59], { hall: ROWS + 1 }), // a storey more, where the street falls
  korsFarSouth: row('#92604f', CREAM, [[0.54, 0.84], [-0.81, 0.59]]),
  korsFarNorth: row('#7f5445', WHITE, [-0.57, -0.82]),
  korsFarNorthBrown: row('#7c5b4c', WHITE, [[-0.57, -0.82], [-0.82, 0.57], [0.82, -0.57]]),
  // East of the street: smooth pale plaster, iron balconies above each other.
  korsWhite: old('#dcd8cb', { brick: 0, foot: [3.8, '#c8c2b2'], art: [...stack(SW, 19.2, [3, 9, 25.1], 2.1, [1, 2, 3, 4], { min: 20 }), ...stack(SW, 19.2, [7, 9, 25.1], 2.1, [1, 2, 3, 4], { min: 20 })] }),
  // Its round bay stands between two short stretches of wall.
  korsWhiteNext: old('#e0dccf', { brick: 0, foot: [3.8, '#c8c2b2'], art: [...stack(SW, 19.7, [1, 1, 4], 2, [1, 2, 3, 4], { min: 3.9, max: 4.3 }), ...stack(SW, 19.7, [1, 1, 4.6], 3.6, [1, 2, 3, 4], { min: 4.4, max: 5 })] }),
  // Beige, with a round corner under a low dome and a top floor of grey sheet all round.
  korsRound: old('#cdb9a2', { brick: 0, foot: [3.6, '#b9a48e'], joined: 0, tiles: 0, sober: 0, hall: 6, skirt: [2.7, 3.4, '#8c7b74', 1], sheet: '#8b8c90', towers: [[1045.4, -1071.4, 3.3, 'dome', 1.5, 0, '#a08a80', '#cdb9a2']], art: [
    ...stack([-0.75, -0.66], 20.4, [2, 8, 22.7], 2.2, FLOORS, { min: 20 }, 6, 0), ...stack([0.59, -0.8], 20.4, [4, 6, 15.8], 2, FLOORS, { min: 14 }, 6, 0)] }),
  // White, a broken roof with a steep edge of orange tiles.
  korsMansard: old('#e3dfd3', { brick: 0, foot: [3.8, '#cfcaba'], joined: 0, skirt: [2.6, 3.4, '#a65252', 1], felt: '#c27650', clay: [0.85, 1] }),
  korsBurg: row('#8d7362', WHITE, BURG), korsBurgRed: row('#8f604f', WHITE, BURG), korsBurgPale: row('#a08873', WHITE, BURG),
  // Its front stands back at one end, where `yard` would take it for a wall in the yard.
  korsBurgStep: old('#8d7362', { clad: { col: WHITE, faces: BURG.slice(0, 2).map((to) => ({ to })) } }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [896, -1000, 'korsBrown', 20.6, 2], [876, -1028, 'korsRed', 19.8, 2], [918, -1019, 'korsNorth', 21.3, 2], [934, -1033, 'korsNorthWhite', 21, 2], [950, -1048, 'korsNorth', 20.5, 2], [970, -1069, 'korsTerrace', 20.8, 2],
  [895, -1045, 'korsSouth', 19.8, 2], [909, -1058, 'korsSouthPale', 19.2, 2], [921, -1071, 'korsSouth', 19.2, 2], [935, -1083, 'korsSouthPale', 19, 2], [954, -1104, 'korsEnd', 20, 2],
  [1008, -1100, 'korsFar', 18.4, 2], [1002, -1132, 'korsFarMiddle', 18.5, 2], [1008, -1152, 'korsFarCorner', 20.4, 2], [1024, -1156, 'korsFarSouth', 19.4, 2], [1041, -1166, 'korsFarSouth', 18.6, 2], [1059, -1179, 'korsFarSouth', 17.2, 2],
  [1083, -1189, 'korsFarSouth', 18.1, 2], [1099, -1174, 'korsFarEnd', 22.6, 2], [1096, -1156, 'korsFarNorthBrown', 21.1, 2], [1080, -1149, 'korsFarNorth', 19.9, 2], [1060, -1135, 'korsFarNorth', 19.2, 2], [1045, -1126, 'korsFarNorthBrown', 19, 2],
  [1003, -1030, 'korsWhite', 19.2, 2], [1027, -1046, 'korsWhiteNext', 20.6, 2], [1045, -1062, 'korsRound', 20.4, 2], [1073, -1087, 'korsMansard', 20.2, 2], [1081, -1072, 'korsMansard', 20.9, 2],
  [1061, -1045, 'korsBurg', 19.6, 2], [1073, -1034, 'korsBurgRed', 18.7, 2], [1087, -1023, 'korsBurgRed', 19.6, 2], [1106, -1008, 'korsBurgPale', 21.1, 2], [1119, -1002, 'korsBurgStep', 20.6, 2],
];

export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  for (const b of buildings) b.rc = LOOKS[b.look]?.felt ?? b.rc;
  return n;
}
