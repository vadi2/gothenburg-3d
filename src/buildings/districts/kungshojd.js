// Kungshöjd between Kungsgatan and Hvitfeldtsgatan: five brick houses of 1926-28 at the top of the hill, the lower plaster house of one of them on the street below, and a plaster house of 1881.
// Materials, floors and years: the national register of buildings, house by house. Roofs: the city's aerial photo of 2025. Eaves: its base map. What is a guess stands in docs/reference/kungshojd.md.
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const S = [0.28, -0.96], SW = [-0.5, -0.87], N = [-0.26, 0.96]; // Hvitfeldtsgatan, its bend, Kungsgatan
const BRICK = '#8c5443', DARK = '#6e4034', FRAME = '#e2ddd0', COPPER = '#9db8a9', STONEY = '#cbc4b4';
const ORANGE = '#a8654a', PINK = '#a06a5c', RED = '#7a443f';

// Tiles towards the street, sheet towards the yard, as `yard` gives it: [colour, x, z]. The ground floor is of the same brick, laid in bands.
const brick = (floors, sheet, yard, more) => ({ style: STONE, walls: [BRICK], brick: 1, plain: 1, seed: 24, hall: floors, roof: 'hipped', joined: [7.6, 0.62, 3], tiles: 1, tiled: 1, sheet, dormers: 0, sober: 2, grounded: 2, overlook: 1,
  ...(yard && { sheetBy: { col: yard[0], at: [[yard[1], yard[2]]] } }), foot: [3.3, BRICK, 1, 0, 1], ...more });
const bands = (to, more) => ({ kind: 'course', to, min: 8, hex: DARK, at: [[0.7, 0.07], [1.15, 0.07], [1.6, 0.07], [2.05, 0.07], [2.5, 0.07], [2.95, 0.07], [3.4, 0.22]], out: 0.04, ...more });
const round = (to, hex, at, r = 0.85) => ({ kind: 'eyelids', to, min: 8, hex, r, at });
const GLAZED = { kind: 'studio', to: N, min: 6, max: 8, hex: COPPER, every: 1.55, y0: 6.3, top: 0.5, belts: [9.6, 12.9, 16.2, 19.5, 22.5] };

export const LOOKS = {
  kungsBend: brick(5, ORANGE, [COPPER, -553, 530], { art: [bands(S), bands(SW), round(SW, COPPER, [3, 8.6, 14.6]), round(S, COPPER, [3.4], 1),
    { kind: 'gateway', to: S, min: 5, hex: '#4c3a30', stone: BRICK, leaf: '#5d4636', m: 5.2, r: 1.15, y: 1.7 }] }),
  kungsShell: brick(5, PINK, [COPPER, -544, 526], { art: [bands(S), round(S, COPPER, [2.4, 5.6, 8.8, 12, 15.2], 0.75), { kind: 'scallop', to: S, min: 12, hex: STONEY, m: 9, y: 3.5 }] }),
  kungsMeander: brick(6, ORANGE, [RED, -523, 519], { art: [bands(S), round(S, RED, [2.6, 5.8, 9, 12], 0.8), { kind: 'roundheads', to: S, max: 5, min: 3, frame: FRAME, dark: DARK }] }),
  kungsBay: brick(6, ORANGE, null, { art: [bands(S), { kind: 'roundbay', to: S, min: 14, hex: '#7fa392', frame: FRAME, stone: '#7fa392', sheet: '#7fa392', m: 9.1, w: 3, out: 0.95, from: 1, upto: 5 },
    ...[1, 2, 3, 4].map((k) => ({ kind: 'balcony', to: S, min: 14, hex: '#2b2d2e', k, w: 2.4, m: 15.2 }))] }),
  kungsUpper: brick(8, PINK, null, { seed: 101, foot: [3.3, BRICK, 1, 0, 1] }),
  kungsStudio: brick(8, ORANGE, null, { roof: 'gabled', ridge: [0.26, -0.96], joined: undefined, tiles: 0, art: [GLAZED] }),
  // The house on the street: pale plaster, a restaurant behind arches, and its flat roof as a terrace.
  kungsTerrace: { style: STONE, walls: ['#d9cfb9'], plain: 1, seed: 101, hall: 4, roof: 'flat', cap: '#cfc7b4', board: 0.9, deck: ['#8d8a84'], noPlant: 1, sober: 2, grounded: 2,
    art: [N, [-0.63, 0.77]].map((to) => ({ kind: 'stonearches', to, min: 5, wall: '#d9cfb9', dark: '#bdb39d', frame: '#4a3f36', every: 3.1 })) },
  kungsRenaissance: { style: STONE, walls: ['#cfc0a2'], plain: 1, seed: 101, hall: 4, roof: 'hipped', joined: [7, 0.4, 3], sheet: '#7c6a62', dormers: 0, streetFoot: 2, foot: [4, '#bcae93', 0, 0, 1], grounded: 2, clad: { col: '#c0ab82', brick: 1, faces: [{ to: [0.28, -0.96] }, { to: [0.96, 0.28] }] } },
  kungsStairs: { style: STONE, walls: ['#c9bda4'], plain: 1, seed: 85, hall: 4, roof: 'hipped', joined: [7.4, 0.62, 3], tiles: 1, tiled: 1, sheet: ORANGE, dormers: 0, streetFoot: 2, grounded: 2, art: [{ kind: 'lucarnes', to: N, min: 14, max: 21, hex: '#9a4a44', every: 5, w: 2.2, h: 1.4, back: 0.7, y: 0.4, deep: 3 }] },
};

// A point inside each house (metres east and north), its look, its height to the eaves; 2: sure.
const HOUSES = [
  [-562, -540, 'kungsBend', 18.1, 2], [-540, -540, 'kungsShell', 18.1, 2], [-522, -533, 'kungsMeander', 18.1, 2], [-503, -528, 'kungsBay', 18.1, 2],
  [-560, -520, 'kungsUpper', 25.1, 2], [-546, -512, 'kungsStudio', 25.1, 2], [-573, -514, 'kungsTerrace', 13.2, 2],
  [-535, -491, 'kungsRenaissance', 17.4, 2], [-510, -492, 'kungsStairs', 14.6, 2],
];

// Where their ground floors stand in the game, in metres: level with the street in front of the door. Without it the houses would sink into the hill, whose other side lies up to 7 m lower.
const FLOORS = { kungsBend: 21.4, kungsShell: 21.4, kungsMeander: 21.4, kungsBay: 21.4, kungsUpper: 14.5, kungsStudio: 14.5, kungsTerrace: 7.2, kungsRenaissance: 7.6, kungsStairs: 9.8 };

/** Sets the looks above. Returns how many houses were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (FLOORS[b.look]) Object.assign(b, { floor: FLOORS[b.look], exact: 1 });
  return found;
}
