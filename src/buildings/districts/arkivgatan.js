// The blocks on both sides of Arkivgatan, between Engelbrektsgatan, Avenyn and Götaplatsen: red brick and cream plaster under steep tiles of about 1920 on the west side and south of Geijersgatan, yellow brick of the
// 1930s under grey sheet on the east side, and the cinema house of 1936. From the city's book on its heritage and the aerial photo of 2025: docs/reference/arkivgatan.md, also for what is a guess.
import { STONE, LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const N = [-0.09, 1], S = [0.1, -0.99], E = [1, -0.08], W = [-1, 0.08], NE = [0.8, 0.6], SW = [-0.8, -0.6], SE = [0.61, -0.79], NW = [-0.61, 0.79];
const CREAM = '#d9cfb4', WHITE = '#dbd6c8', FRAME = '#dcd8cf', DARK = '#2f2f2d', GREEN = '#2c3b33', COPPER = '#7f9c8c', RED = '#8f4a42';

// Red brick under tiles.
const A = '#84523f', B = '#8d5b47', C = '#7a4d3e', D = '#96624c';
const laid = (hex) => [4, hex, 1, 0, 1]; // the ground floor in brick of exactly this colour
const old = (wall, floors, foot, more) => ({ style: STONE, walls: [wall], brick: 1, joined: [8, 0.95, 3], tiles: 1, tiled: 1, seed: 85, dormers: 1, sober: 2, hall: floors, roof: 'hipped', streetFoot: 2, foot: laid(foot), ...more });
const cream = (wall, more) => old(wall, 6, wall, { brick: 0, foot: [4, '#b5ad99', 0, 0, 1], ...more });
const row = (wall, floors, foot, yard, yards, more) => old(wall, floors, foot, { yard, clad: { col: yard, faces: yards.map((to) => ({ to })) }, ...more });
const bay = (to, wall, win, more) => ({ kind: 'roundbay', to, min: 13, laid: 1, hex: wall, frame: FRAME, stone: '#5f4337', sheet: '#7d5a50', win, w: 3.4, out: 0.9, from: 2, upto: 5, ...more });
const bell = (to, m, wall, more) => ({ kind: 'bell', to, min: 13, hex: wall, laid: 1, edge: '#7d5a50', m, w: 5.2, up: 4.2, eye: 1, ...more });

const peak = (to, m, wall, more) => ({ kind: 'raised', to, min: 8, hex: wall, laid: 1, trim: '#6a4335', frame: FRAME, sheet: '#a8603f', m, w: 6, up: 0.3, rise: 3.2, n: 0, deep: 4, ...more });

// Yellow brick: a ground floor of dark stone, five floors over it. `stacks`: [middle, width, colour of the sheet] of balconies above each other; windows fill the wall between them,
// or stand as in `own`: [middle, width, panes].
const HONEY = '#cdb592', YELLOW = '#bcb093', SOFT = '#c3b89d', SHOP = 4.1;
const front = (to, L, h, wall, stacks = [], { own, floors = 5, ...more } = {}) => {
  const storey = (h - SHOP - 0.4) / floors, level = Array.from({ length: floors }, (_, k) => k).map((k) => SHOP + k * storey), at = [];
  let from = 0.5;
  for (const [m, w] of [...stacks, [L + 0.5, 2]]) {
    const to = m - w / 2, n = Math.floor((to - from) / 2.5);
    for (let i = 0; i < n; i++) at.push(+(from + ((i + 0.5) * (to - from)) / n).toFixed(2));
    if (w > 5) at.push(m - 2.6, m + 2.6); // beside the door of a long balcony
    from = m + w / 2;
  }
  return [
    { kind: 'rows', to, min: L - 1.5, max: L + 1.5, wall, brick: 1, foot: SHOP, frame: FRAME, rows: level.flatMap((y) => [...(own ?? [[at, 1.5, 2]]).map(([u, w, bars]) => ({ y: y + 1.6, w, h: 1.45, bars, cross: 1, at: [u].flat() })), { y: y + 1.25, w: 1.9, h: 2.15, bars: 3, cross: 1, at: stacks.map(([m]) => m) }]), ...more },
    ...stacks.flatMap(([m, w, sheet]) => level.map((y) => ({ kind: 'balcony', to, min: L - 1.5, max: L + 1.5, hex: DARK, front: sheet, y: y + 0.1, w, m }))),
  ];
};
const slab = (wall, art, more) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, hall: 6, dormers: 0, roof: 'hipped', joined: [9, 0.42, 3], tiles: 1, sheet: '#5a5d5f', foot: [SHOP, '#8b8474', 0, 0, 1], sober: 1, art, ...more });

export const LOOKS = {
  // West of Arkivgatan, round the block: along Geijersgatan from the west, up Arkivgatan, back along Engelbrektsgatan.
  arkivBeige: old('#b8a68f', 6, '#a3917b', { brick: 0, foot: [4, '#a3937f', 0, 0, 1], cheeks: '#7c4a3a' }),
  arkivGreenGable: cream('#cfc8b4', { cheeks: '#4d4a45', art: [bell(S, 8.06, '#cfc8b4', { w: 5.4, laid: 0, edge: COPPER })] }),
  arkivTileGable: cream('#cbc2a9', { art: [bell(S, 12.5, '#cbc2a9', { w: 4.8, laid: 0, edge: '#a8603f' })] }),
  arkivCorner: old(B, 6, '#7a4e3d', { cheeks: '#6f8a7c', art: [bay(S, B, 2, { sheet: COPPER }), bay(E, B, 4)] }),
  arkivSheet: row(A, 6, '#734737', CREAM, [W], { tiled: 0, sheet: RED }),
  arkivNorthCorner: old(D, 6, '#835541', { tiled: 0, sheet: '#95857a' }),
  arkivLow: row(B, 5, '#7a4e3d', WHITE, [SE], {}),
  arkivNorth: row(C, 6, '#6a4335', CREAM, [SE], { art: [bay(NW, C, 2)] }),
  arkivNorthWest: row(A, 6, '#734737', CREAM, [SE], { art: [bay(NW, A, 2), bay(NW, A, 8)] }),
  // East of it, 1932 to 1939.
  arkivYellowNorth: slab(YELLOW, [...front(W, 17.2, 19, YELLOW), ...front(NW, 31, 19, YELLOW), ...front(NE, 25, 19, YELLOW)]),
  arkivYellow: slab(SOFT, front(W, 20.6, 18.6, SOFT, [[5.4, 2.8, DARK], [15.2, 2.8, DARK]]), { sheet: RED }),
  arkivSix: slab(YELLOW, front(W, 20.4, 18.7, YELLOW, [[6, 2.8, DARK], [14, 2.8, '#d3cfc2']], { own: [[[1.6, 3.3], 1.3, 2], [[9, 11], 0.9, 1], [18, 2.7, 3]] })),
  arkivYellowWest: slab(SOFT, front(W, 30, 19.1, SOFT, [[8, 3, DARK], [22, 3, DARK]])),
  arkivGreenBalconies: slab(YELLOW, front(S, 31, 19, YELLOW, [[7, 3, GREEN], [17.5, 7.6, GREEN]])),
  arkivGreyBays: slab(SOFT, [...front(S, 18, 18.4, SOFT, [[3.2, 2.6, '#8e908d'], [12.2, 2.6, '#8e908d']])]),
  arkivYellowBend: slab(YELLOW, [...front(S, 10, 18.5, YELLOW, [[5, 2.6, '#cfc9b6']]), ...front(SE, 13, 18.5, YELLOW, [[5.8, 3, DARK]])]),
  arkivYellowSouth: slab(SOFT, [...front(SE, 26, 19.6, SOFT, [[3, 2.6, '#d3ccb6'], [9.9, 3.2, '#d3ccb6'], [23.4, 3.6, '#d3ccb6']]), ...front(NE, 26, 19.6, SOFT, [[2.6, 3.6, '#d3ccb6']])]),
  arkivYellowAvenyn: slab(YELLOW, front(NE, 23, 20, YELLOW)),
  arkivSoftAvenyn: slab(SOFT, front(NE, 22, 20.1, SOFT)),
  // South of Geijersgatan.
  arkivTorpa: old(D, 5, '#84543f', { art: [peak(SW, 14.6, D, { min: 17 })] }),
  arkivTorpaLong: old(B, 5, '#7a4e3d', { art: [peak(SE, 30.6, B, { min: 30 }), bay(SE, B, 4, { min: 30, upto: 4, sheet: COPPER }), peak(SW, 5, B, { max: 11 })] }),
  arkivTorpaEnd: { style: STONE, walls: ['#c9bd9c'], sober: 2, hall: 5, roof: 'hipped', joined: [8, 0.95, 3], tiles: 1, tiled: 1, dormers: 1, foot: [4, '#a99b7c', 0, 0, 1], seed: 85 },
  arkivTorpaNorth: row(A, 5, '#734737', CREAM, [S], {}),
  // The house of 1936 beside the concert hall: four floors over a tall ground floor. Towards the square twenty narrow windows a floor in dark frames, on the side street wide ones, two stacks of open balconies and
  // garages behind brown-red doors, from a photo; how many garages, and Geijersgatan's windows, are guesses.
  arkivPalace: {
    ...slab(HONEY, [
      ...front(NE, 34.5, 17.5, HONEY, [], { floors: 4, frame: DARK, own: [[Array.from({ length: 20 }, (_, i) => +(3.5 + i * 1.447).toFixed(2)), 0.95, 1]] }),
      ...front(SE, 30.4, 17.5, HONEY, [[7.8, 3], [21, 3]], { floors: 4, own: [[[3, 12.1, 16.7, 26.6], 2.5, 4]] }),
      { kind: 'rowgates', to: SE, min: 28, cols: ['#6f3f33'], post: '#b9b1a0', every: 3.4, h: 2.35, top: SHOP },
      ...front(NW, 29.2, 17.5, HONEY, [], { floors: 4 }),
      ...[NE, SE, NW].map((to) => ({ kind: 'cornice', to, min: 28, hex: COPPER, h: 0.12, out: 0.45 })),
    ]), hall: 5, stacks: { every: 99, to: SE, rows: [], from: 1 },
  },
  // In its yard, a floor up: low roofs.
  arkivPalaceYard: { style: MODERN, walls: [HONEY], brick: 1, plain: 1, roof: 'flat', noPlant: 1, cap: '#54585a', deck: ['#6d6f6e'], board: 0.2, art: [] },
  // The low part before it, with the way in to the cinema.
  arkivLobby: { style: MODERN, walls: ['#cfc4a4'], plain: 1, roof: 'flat', noPlant: 1, cap: '#54585a', deck: ['#6d6f6e'], board: 0.3, art: [{ kind: 'ribbon', to: NE, min: 20, panel: '#cfc4a4', foot: 0, at: [1.6], h: 2.5, every: 2.9, frame: DARK, a: 0.6, b: 33.9 }] },
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
const HOUSES = [
  [484, -1077, 'arkivBeige', 19.3, 2], [523, -1082, 'arkivGreenGable', 18.9, 2], [542, -1080, 'arkivTileGable', 19.2, 2], [566, -1078, 'arkivCorner', 19.6, 2], [570, -1048, 'arkivSheet', 19.7, 2],
  [570, -1020, 'arkivNorthCorner', 20.1, 2], [554, -1020, 'arkivLow', 16.6, 2], [537, -1034, 'arkivNorth', 19.9, 2], [516, -1050, 'arkivNorthWest', 20.3, 2],
  [612, -1003, 'arkivYellowNorth', 19, 2], [611, -1025, 'arkivYellow', 18.6, 2], [609, -1045, 'arkivSix', 18.7, 2], [606, -1064, 'arkivYellowWest', 19.1, 2], [614, -1076, 'arkivGreenBalconies', 19, 2],
  [636, -1073, 'arkivGreyBays', 18.4, 2], [654, -1070, 'arkivYellowBend', 18.5, 2], [675, -1055, 'arkivYellowSouth', 19.6, 2], [659, -1030, 'arkivYellowAvenyn', 20, 2], [645, -1012, 'arkivSoftAvenyn', 20.1, 2],
  [616, -1106, 'arkivTorpa', 15, 2], [655, -1138, 'arkivTorpaLong', 15, 2], [684, -1123, 'arkivTorpaEnd', 15, 2], [658, -1105, 'arkivTorpaNorth', 16.6, 2],
  [700, -1097, 'arkivPalace', 17.5, 2], [679, -1108, 'arkivPalaceYard', 4.7, 2], [704, -1088, 'arkivLobby', 4.1, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
