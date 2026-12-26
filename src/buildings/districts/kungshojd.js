// The three blocks on top of Kungshöjd. Between Kungsgatan and Hvitfeldtsgatan: five brick houses of 1926-28 at the top of the hill, the lower plaster house of one of them on the street below, and a plaster house of 1881.
// East of them national romantic brick of 1903 to 1915, and towards Arsenalsgatan the yellow brick houses of 1904 to 1913 that stand like a castle over Rosenlund.
// Materials, floors and years: the national register of buildings, house by house. Roofs: the city's aerial photo of 2025. Eaves: its base map. What is a guess stands in docs/reference/kungshojd.md.
import { LAMELLA, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { gable } from './viktoriagatan.js';
import { houseAt } from './settle.js';

const S = [0.28, -0.96], SW = [-0.5, -0.87], N = [-0.26, 0.96]; // Hvitfeldtsgatan, its bend, Kungsgatan
const BRICK = '#8c5443', DARK = '#6e4034', FRAME = '#e2ddd0', COPPER = '#9db8a9', STONEY = '#cbc4b4';
const YELLOW = '#c3a568', LATE = '#76473c', TIN = '#a35750', IRON = '#2b2d2e'; // the yellow has red joints; LATE: brown-red brick of 1909 to 1915; TIN: red sheet
const ARSENAL = [-0.06, -1], EAST = [0.96, 0.28], ORDNANCE = [1, -0.05]; // Arsenalsgatan, Kungshöjdsgatan north and south of Hvitfeldtsgatan
const ORANGE = '#a8654a', PINK = '#a06a5c', RED = '#7a443f';

// Tiles towards the street, sheet towards the yard, as `yard` gives it: [colour, x, z]. The ground floor is of the same brick, laid in bands.
const brick = (floors, sheet, yard, more) => ({ style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, seed: 24, hall: floors, roof: 'hipped', joined: [7.6, 0.62, 3], tiles: 1, tiled: 1, sheet, dormers: 0, sober: 2, grounded: 2, overlook: 1,
  ...(yard && { sheetBy: { col: yard[0], at: [[yard[1], yard[2]]] } }), foot: [3.3, BRICK, 1, 0, 1], ...more });
const bands = (to, more) => ({ kind: 'laidBands', to, min: 2, hex: DARK, at: [0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8], belt: [2.97, 0.66], ...more });
// Two upright panes set straight into the brick, without stone round them, as in the photo of 1928.
const panes = (more) => ({ kind: 'grid', wall: BRICK, brick: 1, every: 3.4, w: 1.2, h: 1.65, bars: 2, frame: FRAME, ...more });
const LOW = { belt: [2.9, 0.5] }; // six floors in the height of five
const round = (to, hex, at, r = 0.85) => ({ kind: 'eyelids', to, min: 6, hex, r, at });
const GLAZED = { kind: 'studio', to: N, min: 6, max: 8, hex: COPPER, every: 1.55, y0: 6.3, top: 0.5, belts: [9.6, 12.9, 16.2, 19.5, 22.5] };

// Sheet in broad folds over brick of the years round 1909, without tiles.
const base = (wall, floors, sheet, more) => ({ style: STONE, walls: [wall], brick: 1, plain: 1, seed: 48, hall: floors, roof: 'hipped', joined: [7.2, 0.45, 3], sheet, dormers: 0, sober: 2, grounded: 2, overlook: 1, ...more });
const tin = (wall, floors, more) => base(wall, floors, TIN, { foot: [3.6, wall, 1, 0, 1], ...more });
const late = (floors, sheet, more) => base(LATE, floors, sheet, { seed: 24, joined: [7.2, 0.62, 3], tiles: 1, tiled: 1, foot: [3.6, LATE, 1, 0, 1], ...more });
const plaster = (wall, floors, sheet) => base(wall, floors, sheet, { brick: 0, seed: 101, foot: [3.6, wall, 0, 0, 1] });
const merlons = (at) => ({ kind: 'battlement', min: 1.5, hex: YELLOW, edge: '#8f6a45', at });
const BAY = { kind: 'roundbay', frame: FRAME, w: 3, out: 0.9, from: 1, upto: 5 }, UP = [-0.28, 0.96];
const bays = (at) => at.flatMap((m) => [{ ...BAY, to: ARSENAL, min: 14, laid: 1, hex: YELLOW, stone: STONEY, sheet: TIN, m }, ...[1, 2, 3, 4].flatMap((k) => [-1, 1].map((e) => ({ kind: 'balcony', to: ARSENAL, min: 14, hex: IRON, k, w: 1.7, m: m + e * 2.4 })))]);

export const LOOKS = {
  kungsBend: brick(5, ORANGE, [COPPER, -553, 530], { art: [panes(), bands(S, { gap: [3.6, 6.8] }), bands(SW), round(SW, COPPER, [3, 8.6, 14.6]), round(S, COPPER, [3.4], 1),
    { kind: 'gateway', to: S, min: 5, hex: '#4c3a30', stone: BRICK, leaf: '#5d4636', m: 5.2, r: 1.15, y: 1.7 }] }),
  kungsShell: brick(5, PINK, [COPPER, -544, 526], { art: [panes(), bands(S), round(S, COPPER, [2.4, 5.6, 8.8, 12, 15.2], 0.75), { kind: 'scallop', to: S, min: 12, hex: STONEY, y: 3.5 }] }),
  kungsMeander: brick(6, ORANGE, [RED, -523, 519], { art: [panes({ min: 5.5 }), bands(S, LOW), round(S, RED, [2.6, 5.8, 9, 12], 0.8), { kind: 'roundheads', to: S, max: 5, min: 3, frame: FRAME, dark: DARK }] }),
  kungsBay: brick(6, ORANGE, null, { art: [panes(), bands(S, LOW), { kind: 'roundbay', to: S, min: 14, hex: '#7fa392', frame: FRAME, stone: '#7fa392', sheet: '#7fa392', m: 9.1, w: 3, out: 0.95, from: 1, upto: 5 },
    ...[1, 2, 3, 4].map((k) => ({ kind: 'balcony', to: S, min: 14, hex: '#2b2d2e', k, w: 2.4, m: 16.4 }))] }),
  kungsUpper: brick(8, PINK, null, { seed: 101, foot: [3.3, BRICK, 1, 0, 1], art: [panes()] }),
  kungsStudio: brick(8, ORANGE, null, { roof: 'gabled', ridge: [0.26, -0.96], joined: undefined, tiles: 0, art: [...[S, [0.96, 0.28], [-0.96, -0.28]].map((to) => panes({ to })), GLAZED] }),
  // The house on the street: pale plaster, a restaurant behind arches, and its flat roof as a terrace.
  kungsTerrace: { style: STONE, walls: ['#d9cfb9'], plain: 1, seed: 101, hall: 4, roof: 'flat', cap: '#cfc7b4', board: 0.9, deck: ['#8d8a84'], noPlant: 1, sober: 2, grounded: 2,
    art: [{ kind: 'stonearches', to: [-0.45, 0.89], min: 5, wall: '#d9cfb9', dark: '#bdb39d', frame: '#4a3f36', every: 3.1 }] },
  kungsRenaissance: { style: STONE, walls: ['#cfc0a2'], plain: 1, seed: 101, hall: 4, roof: 'hipped', joined: [7, 0.4, 3], sheet: '#7c6a62', dormers: 0, streetFoot: 2, foot: [4, '#bcae93', 0, 0, 1], grounded: 2, clad: { col: '#c0ab82', brick: 1, faces: [{ to: [0.28, -0.96] }, { to: [0.96, 0.28] }] } },
  kungsStairs: { style: STONE, walls: ['#c9bda4'], plain: 1, seed: 85, hall: 4, roof: 'hipped', joined: [7.4, 0.62, 3], tiles: 1, tiled: 1, sheet: ORANGE, dormers: 0, streetFoot: 2, grounded: 2, art: [{ kind: 'lucarnes', to: N, min: 14, max: 21, hex: '#9a4a44', every: 9, w: 2.2, h: 1.4, back: 0.7, y: 0.4, deep: 3 }] },

  // Arsenalsgatan from the west: towers with battlements at both ends, a bay with a balcony on each side over every gateway between.
  arsenalWest: tin(YELLOW, 6, { foot: [4, '#b39355', 1, 0, 1], art: [merlons([[-534, -603, 6], [-508.5, -607, 3]])] }),
  arsenalSix: tin(YELLOW, 6, { foot: [4, '#b39355', 1, 0, 1], art: bays([8.96]) }),
  arsenalTwo: tin(YELLOW, 6, { foot: [4, '#b39355', 1, 0, 1], art: bays([8, 24.6]) }),
  arsenalTwelve: tin(YELLOW, 6, { foot: [4, '#b39355', 1, 0, 1], art: bays([8.6]) }),
  arsenalYard: tin(YELLOW, 6),
  arsenalEast: tin(YELLOW, 6, { foot: [4, '#b39355', 1, 0, 1], art: [merlons([[-402, -612, 7], [-409, -616, 3.5], [-424, -615, 5]])] }),
  // Kungshöjdsgatan: two houses of 1904 and 1909 in red and yellow, and the light plaster corner.
  ordnance: tin('#b98a5c', 4, { roof: 'mansard', foot: [4, '#8f5140', 1, 0, 1], art: [{ kind: 'lucarnes', to: ORDNANCE, min: 10, hex: TIN, every: 3.6, w: 1.4, h: 1.6, back: 0.5, y: 0.3, deep: 2.6 }] }),
  ordnanceCorner: { ...plaster('#d8cfba', 5, '#8f6350'), towers: [[-404.4, -527.6, 2.1, 'dome', 0.8, 0, '#8d9b98']], art: [{ kind: 'lucarnes', to: ORDNANCE, min: 10, hex: '#7f8f9c', every: 4, w: 1.5, h: 1.7, back: 0.5, y: 0.3, deep: 2.6 }] },
  // Hvitfeldtsgatan's south side.
  hvitCastle: tin('#b57f55', 6, { art: [merlons([[-531, -561, 6], [-526, -558, 4]])] }),
  hvitThree: tin('#9c5a45', 5), hvitFive: tin(YELLOW, 5),
  hvitSeven: tin(YELLOW, 5, { art: [{ kind: 'roundbay', to: UP, min: 25, laid: 1, hex: YELLOW, frame: FRAME, stone: STONEY, sheet: TIN, m: 17, w: 3.2, out: 0.9, from: 1, upto: 4 }] }),
  // And its north side.
  hvitEight: { ...late(5, ORANGE), art: [...[1, 2, 3, 4].map((k) => ({ kind: 'balcony', to: S, min: 14, hex: LATE, front: LATE, k, w: 3, m: 2 }))] },
  hvitTen: { ...plaster('#d9cfb8', 5, TIN), foot: [3.6, '#9a5a45', 1, 0, 1], art: [{ kind: 'course', to: S, min: 14, hex: '#9a5a45', at: [[6.9, 0.25], [10.1, 0.25], [13.2, 0.25]], out: 0.04 }] },
  hvitFourteen: { ...plaster('#d3c8b0', 6, TIN), towers: [[-409.6, -508.6, 2, 'cone', 1, 1, '#a9c4b8']], art: [{ kind: 'course', to: S, min: 14, hex: '#b8995c', at: [[6.8, 0.2], [13, 0.2]], out: 0.04 }] },
  hvitFourteenSide: { ...plaster('#d3c8b0', 7, TIN) },
  // Kungsgatan 9, 9B, 9C and the corner with its round tower.
  kungsNine: late(6, TIN, { foot: [4, '#a59c8c', 0, 0, 1], art: [gable(N, 14, 5, 5, LATE, { laid: 1, sheet: TIN }), { ...BAY, to: N, min: 14, hex: '#7fa392', stone: '#7fa392', sheet: '#7fa392', m: 15.5 }] }),
  kungsNineB: late(6, '#8c5a50', { foot: [4, '#a59c8c', 0, 0, 1], art: [{ kind: 'stonearches', to: N, min: 10, wall: '#a59c8c', dark: '#8d8475', frame: '#3b3029', every: 3.9 }, gable(N, 10, 7.9, 6.4, LATE, { laid: 1, sheet: '#8c5a50', up: 1 }),
    ...[3, 12.8].map((m) => ({ ...BAY, to: N, min: 10, laid: 1, hex: LATE, stone: '#a59c8c', sheet: '#8c5a50', m }))] }),
  kungsNineC: { ...late(6, '#94584f', { foot: [4, '#a59c8c', 0, 0, 1], art: [{ ...BAY, to: N, min: 10, laid: 1, hex: '#8a4e3f', stone: '#a59c8c', sheet: '#94584f', m: 8 }] }), walls: ['#8a4e3f'] },
  kungsRound: { ...late(6, '#c5cfc6', { foot: [4, '#a59c8c', 0, 0, 1], towers: [[-424.8, -461.2, 3.9, 'dome', 2.2, 0, '#bfcdc4']], sheetBy: { col: '#6f4a48', at: [[-400, 475]] } }), tiles: 0, tiled: 0, walls: ['#8a4e3f'] },
};

// A point inside each house (metres east and north), its look, its height to the eaves; 2: sure.
const HOUSES = [
  [-562, -540, 'kungsBend', 18.1, 2], [-540, -540, 'kungsShell', 18.1, 2], [-522, -533, 'kungsMeander', 18.1, 2], [-503, -528, 'kungsBay', 18.1, 2],
  [-560, -520, 'kungsUpper', 25.1, 2], [-546, -512, 'kungsStudio', 25.1, 2], [-573, -514, 'kungsTerrace', 13.2, 2],
  [-535, -491, 'kungsRenaissance', 17.4, 2], [-510, -492, 'kungsStairs', 14.6, 2],
  [-527, -602, 'arsenalWest', 23.1, 2], [-495, -601, 'arsenalSix', 22.5, 2], [-475, -602, 'arsenalTwo', 22.3, 2], [-443, -603, 'arsenalTwelve', 23, 2], [-456, -584, 'arsenalYard', 21.6, 2], [-445, -584, 'arsenalYard', 21.6, 2],
  [-405, -606, 'arsenalEast', 25.2, 2], [-423, -606, 'arsenalEast', 25.2, 2], [-410, -592, 'arsenalYard', 17.6, 2], [-415, -612, 'arsenalYard', 18.4, 2], [-409, -580, 'ordnance', 16.2, 2], [-409, -563, 'ordnance', 16.1, 2], [-410, -538, 'ordnanceCorner', 18.4, 2],
  [-524, -566, 'hvitCastle', 22.4, 2], [-512, -561, 'hvitCastle', 21.7, 2], [-500, -556, 'hvitThree', 17.8, 2], [-484, -552, 'hvitFive', 17.8, 2], [-484, -575, 'hvitFive', 17.8, 2], [-462, -547, 'hvitSeven', 18.2, 2],
  [-472, -520, 'hvitEight', 17.8, 2], [-447, -514, 'hvitTen', 16.2, 2], [-425, -510, 'hvitFourteen', 19.3, 2], [-417, -495, 'hvitFourteenSide', 23.6, 2],
  [-485, -480, 'kungsNine', 21.2, 2], [-463, -472, 'kungsNineB', 21.7, 2], [-447, -468, 'kungsNineC', 21.9, 2], [-426, -470, 'kungsRound', 22.4, 2],
];

// Where their ground floors stand in the game, in metres: level with the street in front of the door. Without it the houses would sink into the hill, whose other side lies up to 7 m lower.
export const FLOORS = [ // the middle of each house, and its floor
  [-559.0, 541.8, 21.4], [-539.6, 540.1, 21.4], [-522.3, 535.3, 21.4], [-503.4, 527.1, 21.4], [-560.6, 520.9, 14.5], [-546.9, 510.3, 14.5], [-563.8, 514.4, 7.2],
  [-536.1, 500.9, 7.6], [-512.1, 493.3, 9.8], [-519.0, 594.3, 21.7], [-494.8, 593.2, 21.1], [-468.6, 594.1, 20.5], [-442.1, 601.4, 20.6], [-408.6, 606.9, 20.3],
  [-424.9, 606.9, 20.3], [-421.9, 541.3, 15.6], [-523.0, 567.6, 21.4], [-512.1, 562.4, 21.4], [-497.1, 565.6, 21.4], [-482.1, 555.4, 21.4], [-482.9, 571.3, 21.4],
  [-453.9, 556.1, 20.4], [-471.4, 522.0, 20.4], [-444.9, 509.4, 18.2], [-419.3, 510.1, 14.8], [-417.9, 496.7, 13], [-482.9, 493.0, 11.3], [-463.7, 476.6, 11.1],
  [-448.8, 478.1, 10.9], [-428.6, 472.4, 10.4],
];

/** Sets the looks above. Returns how many houses were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    const house = houseAt(FLOORS, b.r[0]);
    if (house) Object.assign(b, { floor: house[2], exact: 1 });
  }
  return found;
}
