// The closed blocks between Engelbrektsgatan and Burgårdsgatan, east of Södra Vägen: dark brick along Hedåsgatan and the east side of Wadmansgatan, red brick of the 1920s on its west side and by
// Sten Sturegatan, pale plaster of about 1905 along Berzeliigatan. From the city's book on its heritage and the aerial photos: docs/reference/korsvagen-liseberg-orgryte.md, also for what is a guess.
// Metres along a wall count from its left end, seen from the street.
import { STONE, LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const NE = [0.79, 0.61], SW = [-0.79, -0.61], SE = [0.61, -0.79], NW = [-0.61, 0.79], ROAD = [-0.67, -0.74]; // ROAD: towards Södra Vägen
const IRON = '#2f2d2c', CREAM = '#d9c9a4', WHITE = '#dedbd0', FRAME = '#dcd8cf';
const UP = [2, 3, 4, 5];
/** Balconies above each other before window `i` of the `n` along a wall of `L` metres. */
const stack = (to, [i, n, L], w, floors, more) => floors.map((k) => ({ kind: 'balcony', to, hex: IRON, k, w, m: +(((i - 0.5) * L) / n).toFixed(2), ...more }));
const old = (wall, floors, more) => ({ style: STONE, walls: [wall], brick: 1, joined: [8, 0.72, 3], tiles: 1, tiled: 1, seed: 85, dormers: 1, sober: 2, hall: floors, roof: 'hipped', ...more });
// `yards`: which way its walls towards the yard face.
const row = (wall, floors, yard, yards, more) => old(wall, floors, { yard, clad: { col: yard, faces: yards.map((to) => ({ to })) }, ...more });
const SHEET = (sheet) => ({ sheet, tiled: 0 });
const ARCHES = (to, min, wall, dark) => ({ kind: 'stonearches', to, min, wall, dark, frame: '#5b463c', every: 3.1 });
const bay = (to, wall, m, more) => ({ kind: 'roundbay', to, min: 13, laid: 1, hex: wall, frame: FRAME, stone: '#6d4a3d', sheet: '#7d5a50', m, w: 3.6, out: 0.9, from: 2, upto: 5, ...more });

const brick = (hex) => [4, hex, 1, 0, 1]; // the ground floor is laid in brick too, in exactly this colour, up to where the shader would begin its own
const pale = (wall, more) => old(wall, 6, { brick: 0, foot: [3.7, '#bdb4a2'], ...more });
const A = '#7d4f40', B = '#875645', C = '#734a3d', D = '#8f5d4a';

export const LOOKS = {
  // The west side of Wadmansgatan: five floors, brick laid in grooves at the bottom.
  hedasWest: row('#96604c', 5, CREAM, [SW], { foot: brick('#885543') }),
  hedasWestDark: row('#8b5846', 5, WHITE, [SW], { foot: brick('#7d4e3e') }),
  // Its east side, six floors.
  hedasEast: row(A, 6, CREAM, [NE], { foot: brick('#6d4639') }),
  hedasEastBay: row(B, 6, WHITE, [NE], { foot: brick('#74493b'), art: [bay(SW, B, 5), ...stack(SW, [5, 6, 18], 2, UP, { min: 13 })] }),
  hedasEastSheet: row(C, 6, CREAM, [NE], { foot: brick('#664237'), ...SHEET('#8d908b') }),
  hedasEnd: old(B, 6, { yard: CREAM, foot: brick('#74493b') }),
  // Hedåsgatan: bays and stacks of iron balconies, round arches at the bottom here and there.
  hedasBays: row(A, 6, CREAM, [SW], { foot: brick('#6d4639'), art: [bay(NE, A, 4.5), ...stack(NE, [4, 6, 20], 2, UP, { min: 13 })] }),
  hedasGreen: row(D, 6, CREAM, [SW], { foot: brick('#7a5040'), ...SHEET('#839d92') }),
  hedasPlain: row(C, 6, WHITE, [SW], { foot: brick('#664237'), art: stack(NE, [2, 5, 14], 2, UP, { min: 13 }) }),
  hedasArches: row(B, 6, CREAM, [SW], { foot: brick('#74493b'), art: [ARCHES(NE, 13, '#6f463a', '#5a392f'), bay(NE, B, 6), ...stack(NE, [5, 6, 21], 2, UP, { min: 13 })] }),
  hedasOver: row(B, 6, CREAM, [NE], { foot: brick('#74493b'), art: [ARCHES(SW, 13, '#6f463a', '#5a392f'), bay(SW, B, 5), ...stack(SW, [5, 6, 18], 2, UP, { min: 13 })] }),
  hedasOverDark: row(C, 6, WHITE, [NE], { foot: brick('#664237'), art: [bay(SW, C, 13), ...stack(SW, [2, 6, 19], 2, UP, { min: 13 })] }),
  hedasOverPlain: row(D, 6, CREAM, [NE], { foot: brick('#7a5040'), art: stack(SW, [3, 6, 19], 2, UP, { min: 13 }) }),
  // Further south its houses have five floors.
  hedasLow: row('#8d5b48', 5, CREAM, [SW], { foot: brick('#7b4e3e') }),
  hedasLowOver: row('#84533f', 5, WHITE, [NE], { foot: brick('#734837') }),
  hedasLowYard: row('#8d5b48', 5, CREAM, [SW, NE], { foot: brick('#7b4e3e') }),
  // Along Sten Sturegatan one long house of the 1920s.
  hedasLong: old('#97604b', 6, { foot: brick('#8a5644'), yard: CREAM, clad: { col: CREAM, faces: [{ to: SW }] } }),
  hedasSten: old('#8f5b48', 6, { foot: brick('#7f4f3e'), yard: CREAM }),
  // Berzeliigatan: smooth pale plaster under tiles or sheet.
  hedasCream: pale('#d8ccb2', { yard: CREAM }),
  hedasGreyRoof: pale('#d9d3c4', { yard: CREAM, ...SHEET('#8d969d') }),
  hedasBlueRoof: pale('#cfc2a6', { yard: '#cfae6a', ...SHEET('#88959f') }),
  hedasGreenRoof: pale('#d6cdb8', { yard: CREAM, ...SHEET('#8d9b8e') }),
  hedasPaleRoof: pale('#d3cbb9', { yard: CREAM, ...SHEET('#9da99f') }),
  hedasBrownRoof: pale('#cdbfa8', { yard: CREAM, ...SHEET('#8d8582') }),
  hedasPaleBrick: old('#b39b78', 6, { foot: brick('#a08a6b'), yard: CREAM }),
  // The corner of Hedåsgatan, a round tower under a grey cap.
  hedasTower: pale('#d9d2c0', { yard: '#cfae6a', ...SHEET('#818d97'), towers: [[1032.2, -898.6, 2.3, 'dome', 1.4, 1, '#8d9ba6', '#d9d2c0']] }),
  // The corner of Södra Vägen, round under a roof like a bell; two darker floors at the bottom, balconies beside the corner.
  hedasBell: pale('#d9d0bd', { foot: [6.4, '#a99c88'], yard: CREAM, towers: [[935, -972.5, 3.4, 'dome', 0.8, 0, '#b5bab4', '#d9d0bd']], art: stack(ROAD, [3, 7, 23], 2.1, UP, { min: 20 }) }),
  // Orange brick, a round turret with a grey cap on the corner, iron balconies.
  hedasTurret: old('#b9774f', 6, { foot: brick('#a96c49'), yard: CREAM, clad: { col: CREAM, faces: [{ to: [0.67, 0.74] }] }, towers: [[982.6, -1021, 2.4, 'dome', 1.6, 1, '#8f979f', '#b9774f']], art: [...stack(ROAD, [4, 14, 42], 2.1, UP, { min: 30 }), ...stack(ROAD, [11, 14, 42], 2.1, UP, { min: 30 })] }),
  // Tegnérsgatan: five low floors.
  hedasTegner: pale('#d6ccb8', { hall: 5, yard: CREAM, clad: { col: CREAM, faces: [{ to: NW }] }, ...SHEET('#8f989d') }),
  hedasTegnerTiles: pale('#d2c4a8', { hall: 5, yard: CREAM }),
  hedasSouth: row('#94604c', 5, CREAM, [SE], { foot: brick('#845341') }),
  hedasSouthEnd: old('#8c5946', 6, { foot: brick('#7c4d3d'), yard: CREAM, clad: { col: CREAM, faces: [{ to: SE }] } }),
  hedasGreyCorner: old('#8f5f4c', 5, { foot: brick('#7e5241'), clad: { col: WHITE, faces: [{ to: SE }] }, ...SHEET('#6d6a68') }),
  // South of Burgårdsgatan: brick on the yard's side too, with white balconies.
  hedasBurg: old('#8d6250', 6, { foot: brick('#7b5545'), art: [2, 5, 8].flatMap((i) => stack(SE, [i, 9, 32], 2.6, UP, { hex: '#e4e2dc', front: '#e9e7e1', min: 25 })) }),
  // The offices of the 1950s on the corner of Södra Vägen: flat, pale. Their fronts are not seen on any photo.
  hedasOffice: { style: LAMELLA, walls: ['#cdc6b6'], brick: 0, hall: 6, roof: 'flat', plain: 1, seed: 40, foot: [3.8, '#a39d92'], deck: ['#cdd4cd'] },
  hedasOfficeGrey: { style: LAMELLA, walls: ['#cdc6b6'], brick: 0, hall: 6, roof: 'flat', plain: 1, seed: 40, foot: [3.8, '#a39d92'], deck: ['#8a9299'] },
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [857, -819, 'hedasWest', 17.5, 2], [866, -836, 'hedasWestDark', 16.9, 2], [882, -845, 'hedasWest', 16.4, 2], [891, -856, 'hedasWestDark', 16, 2], [901, -869, 'hedasWest', 16.1, 2], [911, -882, 'hedasWestDark', 16.1, 2], [922, -895, 'hedasWest', 15.8, 2],
  [928, -914, 'hedasOfficeGrey', 20, 2], [856, -889, 'hedasOffice', 20.1, 2], [878, -912, 'hedasOffice', 19.9, 2],
  [888, -791, 'hedasEastSheet', 18.5, 2], [895, -805, 'hedasEast', 18.5, 2], [913, -822, 'hedasEastBay', 18.5, 2], [923, -835, 'hedasEast', 18.4, 2], [930, -852, 'hedasEastBay', 18.2, 2], [947, -865, 'hedasEnd', 18.2, 2],
  [949, -875, 'hedasEnd', 18.6, 2], [962, -896, 'hedasEnd', 18.9, 2], [978, -881, 'hedasCream', 19.3, 2], [999, -867, 'hedasEnd', 19.1, 2],
  [930, -787, 'hedasBays', 19.1, 2], [938, -802, 'hedasGreen', 19.1, 2], [946, -818, 'hedasPlain', 19.3, 2], [960, -829, 'hedasArches', 19.2, 2], [974, -849, 'hedasPlain', 18.9, 2],
  [949, -743, 'hedasOverPlain', 18.7, 2], [955, -757, 'hedasOver', 18.8, 2], [974, -775, 'hedasOverDark', 18.6, 2], [980, -792, 'hedasOverPlain', 18.9, 2], [991, -806, 'hedasOver', 19, 2], [1008, -823, 'hedasOverDark', 19, 2],
  [1014, -841, 'hedasGreenRoof', 20, 2], [1024, -846, 'hedasGreenRoof', 20.1, 2], [1048, -826, 'hedasPaleBrick', 20.9, 2], [1029, -797, 'hedasSten', 19.7, 2], [1002, -750, 'hedasLong', 18.8, 2],
  [944, -973, 'hedasBell', 19.2, 2], [977, -961, 'hedasGreyRoof', 20, 2], [980, -954, 'hedasGreyRoof', 20, 2], [1005, -939, 'hedasBlueRoof', 19.6, 2], [1027, -917, 'hedasTower', 20, 2], [1043, -933, 'hedasLow', 18.4, 2], [1058, -950, 'hedasLow', 16.6, 2],
  [1062, -890, 'hedasPaleRoof', 19.2, 2], [1073, -878, 'hedasBrownRoof', 20, 2], [1073, -907, 'hedasLowOver', 16, 2], [1084, -924, 'hedasLowOver', 15.8, 2], [1100, -912, 'hedasLowYard', 16, 2],
  [978, -1000, 'hedasTurret', 19.4, 2], [1000, -998, 'hedasTegner', 14.6, 2], [1013, -988, 'hedasTegner', 14.7, 2], [1027, -967, 'hedasTegnerTiles', 14.8, 2],
  [1038, -1014, 'hedasGreyCorner', 15.8, 2], [1070, -985, 'hedasSouth', 14.8, 2], [1091, -969, 'hedasSouth', 17.3, 2], [1102, -957, 'hedasSouthEnd', 19.8, 2], [1105, -1054, 'hedasBurg', 21, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
