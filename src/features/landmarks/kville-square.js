// The square before Kvillebäcken's market hall: what stands where, for the model (kville-hall.js) and for the people (yard-cafes.js, people.js).
// How many stalls and parasols, and where, is a guess after a photo of 2023. Local frame of the hall: x north along the square, z east. No three.js here.
export const ORIGIN = [-1316.6, -1526.4], HEADING = 87.5, CHAIR = 0.63; // m from the middle of a table to somebody on a chair
/** [x, z, half width, what it sells] */
export const STALLS = [[16.4, 11.4, 1.6, 'fruit'], [20.6, 11.6, 1.6, 'flowers'], [28.6, 11.4, 1.6, 'fruit']];
export const SHADES = [[17, 6.9], [21.4, 7.1], [28.2, 7]], TUBS = [[14.6, 7], [19.2, 6.9], [23.6, 6.9], [30.6, 7.1]];
/** Round tables [x, z, turn of the first of three chairs]: two under every parasol with no chair at the pole, and those on the terrace of the hall. */
export const TABLES = SHADES.flatMap(([x, z]) => [-0.8, 0.8].map((o) => [x + o, z, (o < 0 ? Math.PI : 0) - 2.1 + 0.12 * Math.sin(x * 5 + o)]));
export const TERRACE = [[4.2, -1.7], [6.7, -2.2], [9.6, -1.6], [13.7, 0.4], [16, -1.5], [17.9, 0.6], [20.2, -0.6], [1.5, -5], [1.5, -8.4]].map(([x, z]) => [x, z, x * 3 + z]);
/** The restaurant's terrace before the tower, as in that photo: the ground it takes [x0, x1, z0, z1], tables, shut parasols, troughs [from, to, height], nets. */
export const CORNER = [31.7, 37.8, 2.1, 10.5], CORNER_TABLES = [[33.5, 4.2], [36, 4], [33.5, 6.7], [36.2, 6.5], [33.6, 9], [36.2, 8.9]].map(([x, z]) => [x, z, x * 3 + z]), SHUT = [[34.8, 5.4], [34.9, 7.8]]; // the shops need 2.2 m before their wall
export const TROUGHS = [[[32, 2.5], [32, 3], 0.85], [[32, 4.3], [32, 6.1], 0.5], [[32, 8.2], [32, 10.2], 0.5], [[33.5, 10.2], [35.1, 10.2], 0.5], [[36.2, 10.2], [37.5, 10.2], 0.5], [[33.3, 2.4], [34.5, 2.4], 0.5], [[36.2, 2.4], [37.4, 2.4], 0.5]];
export const NETS = [[[32, 3], [32, 4.3]], [[32, 6.1], [32, 8.2]], [[35.1, 10.2], [36.2, 10.2]], [[32.2, 2.4], [33.3, 2.4]], [[34.5, 2.4], [36.2, 2.4]]], POLES = [[37.7, 2.2], [31.8, 2.2], [31.8, 10.4], [37.7, 10.4]];
export const TROLLEY = [25.4, 4.4], LEANING = [[31.32, 4.9, 0.06], [31.05, 5.8, -0.1], [31.3, 9.1, 3.1]]; // bicycles against the troughs: x, z, turn
export const TERRACE_FLOOR = 4.62, DOOR = [14, 3]; // over the ground at the door
export const chairTurn = (turn, k) => turn + k * 2.1;

const ROT = (HEADING * Math.PI) / 180, C = Math.cos(ROT), S = Math.sin(ROT);
const world = (x, z) => ({ x: ORIGIN[0] + x * C + z * S, z: ORIGIN[1] - x * S + z * C });

/** Tables for ctx.cafeTables; seats: [across, back] as people.js counts them, from the person to the table. */
export const guestTables = (heightAt) => {
  const table = ([x, z, turn], y) => ({ ...world(x, z), y, rot: ROT, group: 0, shuts: 0, seats: [0, 1, 2].map((k) => [-Math.cos(chairTurn(turn, k)) * CHAIR, -Math.sin(chairTurn(turn, k)) * CHAIR]) });
  const door = world(...DOOR), up = heightAt(door.x, door.z) + TERRACE_FLOOR;
  return [...[...TABLES, ...CORNER_TABLES].map((t) => { const p = world(t[0], t[1]); return table(t, heightAt(p.x, p.z)); }), ...TERRACE.map((t) => table(t, up))];
};
/** Bicycles for ctx.yardBikes, along the edge of the terrace. */
export const LEANING_BIKES = LEANING.map(([x, z, turn], i) => ({ ...world(x, z), rot: ROT + turn, id: `kville${i}` }));
/** Behind every stall somebody who sells, before it now and then somebody who buys. h = the way they look. */
export const MARKET_FOLK = STALLS.flatMap(([x, z], i) => [
  { ...world(x + [0.3, -0.5, 0.1][i], z - 0.55), h: ROT, sells: true, pop: 1 },
  { ...world(x - 0.6, z + 1.65), h: ROT + Math.PI, pop: 0.8 }, { ...world(x + 0.8, z + 1.75), h: ROT + Math.PI - 0.25, pop: 0.5 },
]);
