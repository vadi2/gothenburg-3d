// Four raised courts between the houses on the south side of Karl Johansgatan by Majviken (-2640, 1330) (T42). Outlines and heights are the city's (base map, CC0); what lies and stands on them is read
// off its aerial photo of 2025 to about half a metre. Heights of things, and what the smallest are, are guesses. Metres, x east and z south. docs/reference/masthugget-heights.md

/** What one walks on up there, m over the game's sea. That of the small court is a guess, from the shadow that the hall beside it throws on it. */
export const LEVELS = { paved: 14.6, hall: 16.2, small: 14.6, large: 19.6 };
const UNDER = 0.6; // as in nordost-deck.js

/** Places in a court: a runs from its corner [x, z] along [ax, az], b along [bx, bz]. */
const frame = ([x, z], [ax, az], [bx, bz]) => (a, b) => [x + a * ax + b * bx, z + a * az + b * bz];
const paved = frame([-2650.7, 1327.5], [-0.838, 0.546], [0.51, 0.86]), PAVED_TURN = -Math.atan2(0.546, -0.838); // a: from the east along the red-brick house, b: away from it
const large = frame([-2636.6, 1316.6], [0.486, 0.874], [0.874, -0.486]), LARGE_TURN = -Math.atan2(0.874, 0.486); // a: from the white house up the hill along the white wall, b: away from the wall
const small = frame([-2636.6, 1317], [-0.872, 0.489], [0.489, 0.872]), SMALL_TURN = -Math.atan2(0.489, -0.872); // a: from the east along the white house, b: away from it
const piece = (at, skin, walls) => ([a0, a1, b0, b1]) => ({ at: [...at(a0, b0), ...at(a1, b0), ...at(a1, b1), ...at(a0, b1)], skin, walls: UNDER + walls });

/** On the large court: beds, and the rough green along its edge up the hill. */
const BEDS = [[1.9, 5.5, 1.6, 4], [6.2, 7.8, 1.6, 3], [12.4, 15, 1.2, 3.8], [4.2, 11, 18, 21.2]], GREEN = [16.6, 20.8, 0.8, 11];
/** For roof-works.js. */
export const PAVED_WORKS = [...[[0.4, 23.8, 0.2, 6], [0.4, 18.7, 6, 10.5], [0.4, 11.3, 10.5, 16.8]].map(piece(paved, 'concrete', 0.03)), ...[[1.6, 10.6, 9.6, 16.2]].map(piece(paved, 'drab', 0.05))];
export const LARGE_WORKS = [
  ...[[0.8, 4.5, 7.5, 15]].map(piece(large, 'timber', 0.12)),
  ...BEDS.map(piece(large, 'timber', 0.3)), ...BEDS.map(([a0, a1, b0, b1]) => [a0 + 0.12, a1 - 0.12, b0 + 0.12, b1 - 0.12]).map(piece(large, 'moss', 0.33)), // in a frame of boards: a guess
  ...[GREEN, [13.8, 15.4, 11.4, 14.4], [15.8, 17.8, 11.4, 14.4], [18.2, 20.4, 11.4, 14.4]].map(piece(large, 'lawn', 0.05)),
];

/** What stands there, as [x, z, m along, m across, m from the court's floor, m high, colour, turn]; a round thing has one width and no turn. */
const WHITE = '#dedbd2', DARK = '#3d4347', SHEET = '#8d9498', GREY = '#8a857b', RAIL = '#55585a', WOOD = '#86694e', RED = '#b4605a', WATER = '#4fa9b2', WALL = '#a9a79f';
const stands = (at, turn) => (a0, a1, b0, b1, from, high, colour) => [...at((a0 + a1) / 2, (b0 + b1) / 2), Math.abs(a1 - a0), Math.abs(b1 - b0), from, high, colour, turn];
const onPaved = stands(paved, PAVED_TURN), onLarge = stands(large, LARGE_TURN), onSmall = stands(small, SMALL_TURN);
/** A railing along a line of corners. */
const EVERY = 1.6, TALL = 1.1; // m
const railing = (at, turn) => (a0, b0, a1, b1) => {
  const box = stands(at, turn), long = Math.hypot(a1 - a0, b1 - b0), many = Math.max(1, Math.round(long / EVERY)), thick = 0.025, along = a0 !== a1;
  const bar = (y) => (along ? box(a0, a1, b0 - thick, b0 + thick, y, 0.05, RAIL) : box(a0 - thick, a0 + thick, b0, b1, y, 0.05, RAIL));
  return [bar(TALL - 0.05), bar(TALL / 2), ...Array.from({ length: many + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / many, b = b0 + ((b1 - b0) * i) / many; return box(a - thick, a + thick, b - thick, b + thick, 0, TALL, RAIL); })];
};
const pavedRail = railing(paved, PAVED_TURN);
/** A table between two benches. */
const table = (put) => (a, b) => [put(a - 0.7, a + 0.7, b - 0.35, b + 0.35, 0.68, 0.06, WOOD), put(a - 0.05, a + 0.05, b - 0.05, b + 0.05, 0, 0.68, RAIL), ...[-0.65, 0.65].map((d) => put(a - 0.7, a + 0.7, b + d - 0.14, b + d + 0.14, 0.38, 0.06, WOOD)),
  ...[-0.65, 0.65].flatMap((d) => [-0.5, 0.5].map((c) => put(a + c - 0.03, a + c + 0.03, b + d - 0.12, b + d + 0.12, 0, 0.38, RAIL)))];
const LEAN_TO = 2.9; // m high: a guess

/** Round tubs with shrubs [x, z] on the paved deck and one on the small court. */
const TUBS = [[-2648.9, 1335.5], [-2648, 1337.7], [-2651.2, 1340.3], [-2656.2, 1342.7], [-2657.4, 1339.1], [-2660.3, 1344.8]], SMALL_TUB = [-2637.2, 1321.2];
const tub = ([x, z]) => [x, z, 1.3, 0, 0, 0.6, WHITE];

export const MAJVIKEN_DECKS = [
  { floor: LEVELS.paved, things: [
    onPaved(1.3, 18, 0, 2.5, 0, LEAN_TO, DARK), onPaved(18, 21.7, 0, 3.7, 0, LEAN_TO, GREY), onPaved(1.1, 18, 0, 2.7, LEAN_TO, 0.14, SHEET), onPaved(18, 21.9, 0, 3.9, LEAN_TO, 0.14, SHEET), // glazed rooms along the house
    ...Array.from({ length: 14 }, (_, i) => onPaved(1.3 + i * 1.28, 1.38 + i * 1.28, 2.46, 2.56, 0, LEAN_TO, SHEET)),
    ...pavedRail(0.4, 0.4, 0.4, 16.8), ...pavedRail(0.4, 16.8, 11.3, 16.8), ...pavedRail(11.3, 10.5, 11.3, 16.8), ...pavedRail(11.3, 10.5, 18.7, 10.5), ...pavedRail(18.7, 6, 18.7, 10.5), ...pavedRail(18.7, 6, 23.8, 6), ...pavedRail(23.8, 0.3, 23.8, 6),
    ...[3, 7, 10.4, 14].flatMap((a) => table(onPaved)(a, 4.1)), ...TUBS.map(tub),
  ] },
  { floor: LEVELS.small, things: [...table(onSmall)(6.6, 3.2), ...table(onSmall)(2.2, 3.2), tub(SMALL_TUB), onSmall(12.6, 14.6, 4, 6.8, 0, 2.3, WHITE), onSmall(12.5, 14.7, 3.9, 6.9, 2.3, 0.12, RED)] },
  { floor: LEVELS.large, things: [
    onLarge(0.3, 21, 0.05, 0.4, 0, 1, WHITE), [...large(1.9, 19.6), 1.9, 0, 0, 0.55, WATER], // the pale wall along its edge, and a round pool
    ...table(onLarge)(2.6, 10), ...table(onLarge)(2.6, 13), ...railing(large, LARGE_TURN)(-0.2, 22, 12.6, 22),
  ] },
];
/** The hall's southern corner lies up to 2 m in the hill: there the ground is left open over its roof (ctx.groundHoles), and a low wall, a guess, holds the hill back. */
export const HALL_HOLE = [-2630.6, 1340.3, -2625.3, 1337.3, -2627.5, 1333.4, -2632.8, 1336.4];
const wall = (x0, z0, x1, z1, high) => [(x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), 0.3, 0, high, WALL, -Math.atan2(z1 - z0, x1 - x0)];
MAJVIKEN_DECKS.push({ floor: LEVELS.hall, things: [wall(-2630.7, 1340.4, -2627.9, 1338.8, 1.4), wall(-2627.9, 1338.8, -2625, 1337.2, 2.2), wall(-2625.1, 1337.3, -2626.3, 1335.1, 2.2)] });
/** The door of the garage, in the wall at the foot of the ramp, on the ground: that it is there is a guess, from where the ramp ends. */
export const GARAGE_DOOR = [[-2659.1, 1347.6, 4.6, 0.16, -0.3, 2.7, DARK, 0.319], [-2659.1, 1347.6, 5, 0.12, -0.3, 2.9, SHEET, 0.319]];

/** Shrubs and hedges, as ctx.gardenHedges takes them: rows along [a0, b0] to [a1, b1] of the large court. */
const row = (kind, wide, h) => ([a0, b0, a1, b1], i) => {
  const [x0, z0] = large(a0, b0), [x1, z1] = large(a1, b1), luck = (i * 0.618) % 1;
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: Math.atan2(x1 - x0, z1 - z0), len: Math.hypot(x1 - x0, z1 - z0), wide, kind, h: h * (0.8 + 0.4 * luck), luck, top: LEVELS.large + 0.05 };
};
export const MAJVIKEN_SHRUBS = [
  ...[...TUBS, SMALL_TUB].map(([x, z], i) => ({ x, z, rot: i, len: 1, wide: 1, kind: 'shrubs', h: 0.6 + 0.4 * ((i * 0.618) % 1), luck: (i * 0.382) % 1, top: LEVELS.paved + 0.55 })),
  ...[13.6, 15.6, 18].map((a) => [a, 11, a, 14.6]).map(row('hedge', 0.5, 1.1)),
  ...[...BEDS.map(([a0, a1, b0, b1]) => (a1 - a0 > b1 - b0 ? [a0 + 0.3, (b0 + b1) / 2, a1 - 0.3, (b0 + b1) / 2] : [(a0 + a1) / 2, b0 + 0.3, (a0 + a1) / 2, b1 - 0.3])), [17.4, 1.4, 17.2, 4.6], [20, 1.4, 20.2, 7.4], [18.4, 5.6, 18.8, 9.6], [20.2, 8.4, 20.2, 10.8]].map(row('shrubs', 1.3, 0.8)),
];
