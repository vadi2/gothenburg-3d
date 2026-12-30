// The hotel ship at Gullbergskajen: a barge of 100.4 x 11.7 m from 1991, built to look like an old liner. It was away in Sundsvall from 2017 to 2022.
// Read off the city's aerial photos of 2023 and 2025 and off press photos: docs/reference/gullbergskajen.md. Heights are estimates; no name, sign or mark is drawn.
//
// Same local frame as the other river models: u points to the bow, v to port (the river), y up from the water. No three.js or ctx here.
import { BLACK, CREAM, ensign, gangway, mast, rails, smooth } from './ship-parts.js';

const L = 50, B = 5.85, DECK = 5.4, UP = 8.4, ROOF = 11.4, HOUSE = 13.4, FRONT = 14.2; // m: half length, half beam; deck of the hull, two storeys on it, the houses on the roof
const AFT = -41, FORE = 36, WALL = 38.3; // m along: where the round stern and the bow begin, front of the white decks
const WHITE = '#eef0ee', HULL = '#23272b', BOOT = '#6b4238', GREEN = '#3f7b6c', FELT = '#8b7d67', BAND = '#c9402f', BOARDS = '#4a3b31', TIMBER = '#9a7f5a', MAST = '#cda98c', SEAMS = ['#dfe2e0', '#33383c'], PORT = '#7db7bb', STEEL = '#1f2224';
export const HOTEL_PAINT = [WHITE, HULL, BOOT, GREEN, BAND, STEEL];
const both = [-1, 1];

/** Half beam of the deck at u: round at the stern, straight sides, a bow with a sharp stem. */
const beam = (u) => (u < AFT ? B * Math.sqrt(Math.max(0, 1 - ((AFT - u) / (L + AFT)) ** 2)) : u > FORE ? B * (1 - ((u - FORE) / (L - FORE)) ** 1.8) : B);
/** Top of the hull: a little higher towards the stem, with a bulwark round the foredeck's end. */
const top = (u) => DECK + 0.4 * Math.max(0, (u - WALL) / (L - WALL)) + 0.9 * smooth((u - 43.5) / 2);

function hull(s) {
  const T = [...Array.from({ length: 13 }, (_, i) => AFT - (L + AFT) * Math.cos((i * Math.PI) / 24)), -20, 0, 20, ...Array.from({ length: 15 }, (_, i) => FORE + (L - FORE) * (i / 14) ** 0.85)];
  const rows = [() => -1.2, () => 0.3, () => 2.6, top];
  // Below the deck the stern draws in and the bow gets finer.
  const P = (u, y, d, w = 0) => { const f = 1 - Math.max(0, Math.min(1, y / top(u))); return [u < AFT ? AFT + (u - AFT) * (1 - 0.22 * f) : u, d * Math.max(0, beam(u) * (u > FORE ? 1 - 0.3 * f * ((u - FORE) / (L - FORE)) : 1) - w), y]; };
  for (const d of both) {
    s.grid(rows.map((y) => T.map((u) => P(u, y(u), d))), (r) => (r ? HULL : BOOT), d < 0);
    const F = T.filter((u) => u > WALL); s.grid([() => DECK, top].map((y) => F.map((u) => P(u, y(u), d, 0.12))), () => HULL, d > 0);
  }
  const floor = (us) => { for (let i = 1; i < us.length; i++) { const [a, b] = [us[i - 1], us[i]]; s.quad(P(a, DECK - 0.02, -1), P(b, DECK - 0.02, -1), P(b, DECK - 0.02, 1), P(a, DECK - 0.02, 1), GREEN); } };
  floor(T.filter((u) => u <= AFT)); floor([WALL, ...T.filter((u) => u > WALL)]);
}

/** Along the side: 1 = one window, 2 = a pair. */
const BAYS = [[35.6, 1], [30.4, 2], [24.6, 2], [18.6, 2], [13.6, 1], [8.4, 1], [2, 2], [-4, 2], [-9.8, 2], [-14.6, 1], [-19.6, 2], [-25.4, 2], [-31, 1], [-38, 2]];
/** Window in a side wall: white frame, a small pane over a large one, and a bent hood. */
function sideWindow(s, glass, u, y, d) {
  const quad = (a, b, p, q, out, k) => { const v = d * (B + out); s.quad([u + d * a, v, p], [u + d * b, v, p], [u + d * b, v, q], [u + d * a, v, q], k); };
  quad(0.58, -0.58, y - 0.78, y + 0.78, 0.03, WHITE); quad(0.48, -0.48, y - 0.68, y + 0.2, 0.05, glass); quad(0.48, -0.48, y + 0.27, y + 0.68, 0.05, glass);
  const arc = [-1, -0.5, 0, 0.5, 1].map((x) => [u + x * 0.74, y + 0.86 + 0.2 * (1 - x * x)]);
  for (let i = 0; i < 4; i++) { const [[a, p], [b, q]] = [arc[i], arc[i + 1]]; s.quad([a, d * B, p], [b, d * B, q], [b, d * (B + 0.2), q], [a, d * (B + 0.2), p], WHITE, true); }
}
/** Round window in a wall across the ship that looks to the bow (d = 1) or astern. */
function port(s, u, v, y, d) { for (const [r, o, k] of [[0.4, 0.03, WHITE], [0.33, 0.05, PORT]]) s.poly(Array.from({ length: 10 }, (_, i) => { const a = (d * i * Math.PI) / 5; return [u + d * o, v + Math.cos(a) * r, y + Math.sin(a) * r]; }), k); }
/** Pane, door or board in such a wall. */
const across = (s, u, v0, v1, y0, y1, d, k) => s.quad([u, d * v0, y0], [u, d * v1, y0], [u, d * v1, y1], [u, d * v0, y1], k);
/** Open stair against such a wall, up from v0 to v1. */
function stair(s, u, v0, v1, y0, y1) {
  for (const o of [0, 0.9]) { s.beam([u + o, v0, y0], [u + o, v1, y1], 0.07, 0.07, WHITE, 4); s.beam([u + o, v0, y0 + 1], [u + o, v1, y1 + 1], 0.03, 0.03, WHITE, 4); }
  for (let i = 1; i < 12; i++) { const v = v0 + ((v1 - v0) * i) / 12, y = y0 + ((y1 - y0) * i) / 12; s.box(u, u + 0.9, v - 0.14, v + 0.14, y - 0.03, y, WHITE); }
}
/** White funnel, oval, with a red band and a black rim. */
function funnel(s, u, y, h) {
  const ring = (f, r = 1) => [Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return [u - h * 0.06 * f + Math.cos(a) * 2.35 * r, Math.sin(a) * 1.65 * r]; }), y + h * f];
  s.loft([ring(-0.02), ring(1)], WHITE, STEEL); s.loft([ring(0.86, 1.012), ring(0.92, 1.012)], BAND, BAND); s.loft([ring(0.985, 1.015), ring(1.004, 1.015)], STEEL, STEEL);
}

export function hotelShip({ s, glass }) {
  s.photo([TIMBER], 'wood-panel');
  hull(s);
  const wall = (u0, u1, v0, v1, y0, y1, roof) => s.box(u0, u1, v0, v1, y0, y1, WHITE, roof);
  wall(-34.4, WALL, -B, B, DECK, ROOF, GREEN); wall(-42, -34.4, -B, B, DECK, UP, GREEN);
  for (const [u0, u1, v0, v1, y] of [[-33.4, -17, -4.9, 4.6, ROOF], [14.7, 25, -4.9, 4.9, ROOF], [-40.8, -37.6, 0.6, 5, UP], [-40.8, -37.6, -4.9, -0.8, UP]]) s.box(u0, u1, v0, v1, y, y + 0.05, FELT);
  // Forward of the white wall the paint runs out in a curve on the bow.
  for (const d of both) for (let i = 0; i < 6; i++) { const P = (j, h) => { const u = WALL + 0.7 * j; return [u, d * beam(u), DECK + h * 2 * (1 - j / 6) ** 2]; }; s.quad(P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1), WHITE, true); }
  // Seams of the plates: where the decks meet, and upright ones.
  for (const d of both) {
    const line = (a, b, y0, y1, k) => s.quad([a, d * (B + 0.012), y0], [b, d * (B + 0.012), y0], [b, d * (B + 0.012), y1], [a, d * (B + 0.012), y1], k, true);
    line(-34.4, WALL, UP - 0.02, UP + 0.02, SEAMS[0]); line(AFT, FORE, 2.6, 2.65, SEAMS[1]);
    for (let u = -33; u < FORE; u += 5.6) { line(u, u + 0.03, DECK, ROOF, SEAMS[0]); line(u, u + 0.03, 0.6, DECK, SEAMS[1]); }
  }
  // The entrance takes the place of one bay of the lowest row on the quay side.
  for (const d of both) for (const [at, n] of BAYS) for (const [row, y] of [4.2, 7.1, 9.9].entries()) {
    if ((row === 2 && at < -34) || (row === 0 && d < 0 && at === 2)) continue;
    for (const o of n === 2 ? [-0.85, 0.85] : [0]) sideWindow(s, glass, at + o, y, d);
  }

  // On the roof: a long house with the funnels, one across the front with the bridge's row of windows, vents.
  wall(-16.4, 14.1, -4, 3.7, ROOF, HOUSE, GREEN); wall(26, WALL, -4.7, B, ROOF, FRONT, GREEN);
  for (let u = -14.5; u < 13; u += 3.4) for (const [v, d] of [[-4, -1], [3.7, 1]]) s.quad([u + d * 0.5, v + d * 0.04, ROOF + 0.75], [u - d * 0.5, v + d * 0.04, ROOF + 0.75], [u - d * 0.5, v + d * 0.04, ROOF + 1.6], [u + d * 0.5, v + d * 0.04, ROOF + 1.6], glass);
  for (const u of [-20.9, 18.3]) s.box(u - 1.3, u + 1.3, -1, 1, ROOF, ROOF + 1.5, WHITE);
  funnel(s, 8.7, HOUSE, 8.6); funnel(s, -10.6, HOUSE, 8.6);
  for (const u of [-16.2, -5.4, 3.4, 14]) s.beam([u, 4.9, ROOF], [u, 4.9, ROOF + 2.2], 0.05, 0.05, WHITE, 4);
  s.beam([-16.2, 4.9, ROOF + 2.2], [14, 4.9, ROOF + 2.2], 0.06, 0.06, WHITE, 4); for (let u = -7; u < 7.1; u += 1.75) s.beam([u, 3.7, ROOF + 2], [u, 5.1, ROOF + 2.25], 0.05, 0.05, WHITE, 4);
  s.box(WALL, WALL + 0.12, -4.7, B, ROOF, ROOF + 1.15, BOARDS);
  for (let i = 0; i < 7; i++) across(s, WALL + 0.04, -4.3 + i * 1.42, -3.15 + i * 1.42, ROOF + 1.3, FRONT - 0.35, 1, glass);
  for (const u of [28.4, 31.6, 34.8]) s.quad([u - 0.5, -4.74, ROOF + 1.1], [u + 0.5, -4.74, ROOF + 1.1], [u + 0.5, -4.74, FRONT - 0.5], [u - 0.5, -4.74, FRONT - 0.5], glass);

  // Front and stern: round windows, doors, stairs.
  for (const y of [7.1, 9.9]) { for (const v of [-4.4, -2.3, 2.3, 4.4]) port(s, WALL, v, y, 1); across(s, WALL + 0.04, -0.45, 0.45, y - 1.5, y + 0.6, 1, glass); }
  s.box(WALL, WALL + 1.2, -0.8, 0.9, UP - 0.1, UP, WHITE); stair(s, WALL + 0.25, 4.6, 0.9, DECK, UP);
  for (const [u, y] of [[-42, 7], [-34.4, 9.9]]) { for (const v of [-4.4, 4.4]) port(s, u, v, y, -1); across(s, u - 0.04, -0.45, 0.45, y - 1.45, y + 0.6, -1, glass); }
  stair(s, -43.1, 4.4, 1, DECK, UP); stair(s, -35.5, -4.4, -1, UP, ROOF);

  const ship = { s, side: () => B, deck: () => ROOF };
  rails(ship, -34.2, 25.8, WHITE); rails({ ...ship, deck: () => UP }, -41.9, -34.6, WHITE, 1.8);
  rails({ s, side: beam, deck: () => DECK }, -49.7, -42.2, WHITE, 1.2); rails({ s, side: beam, deck: () => DECK }, 42, 44, WHITE, 1);
  for (const [u, y] of [[-34.3, ROOF], [-41.9, UP]]) s.railing([[u, -B + 0.15], [u, B - 0.15]], y, 1, WHITE, 2, true);
  const fore = mast(s, 24.4, ROOF, 28, MAST, 0.17), aft = mast(s, -24.4, ROOF, 27, MAST, 0.15);
  s.beam([24, -2.2, 22.6], [24, 2.2, 22.6], 0.06, 0.06, MAST, 5);
  s.rope(fore, [49.5, 0, top(49.5)]); s.rope(aft, [-42, 0, UP + 1]); for (const [m, u] of [[fore, 20], [aft, -28]]) for (const d of both) s.rope(m, [u, d * 5.6, ROOF]);
  s.beam([49.4, 0, top(49)], [49.4, 0, top(49) + 2.6], 0.05, 0.04, WHITE, 5); ensign(s, -49.6, DECK + 0.1);
  for (const [u, v] of [[-47, 2.4], [-46.4, -2.2], [-44.4, 3.6], [40.6, -2.8], [43, 1.8]]) { s.beam([u, v, DECK], [u, v, DECK + 0.72], 0.04, 0.04, STEEL, 4); s.beam([u, v, DECK + 0.7], [u, v, DECK + 0.76], 0.5, 0.5, FELT, 8); }
  return landing(s, glass);
}

const QUAY = 1.6, FLOOR = QUAY + 0.7; // m over the water: the quay, and the timber deck in front of the door
/** On the quay: a timber deck with a ramp at each end under a bent roof on leaning black posts, a covered way over to the door; two gangways, mooring lines. Returns what stops the bike: the landing with its ramps, too narrow to ride, and the feet of the gangways. */
function landing(s, glass) {
  const u0 = -2.5, u1 = 10.5, v0 = -13, v1 = -9.6, MID = (v0 + v1) / 2;
  s.box(u0, u1, v0, v1, QUAY - 0.3, FLOOR, TIMBER);
  for (const [a, b] of [[u0, u0 - 5], [u1, u1 + 5]]) { // ramps
    const x = Math.min(a, b), X = Math.max(a, b), h = (u) => (u === a ? FLOOR : QUAY);
    s.quad([x, v0, h(x)], [X, v0, h(X)], [X, v1, h(X)], [x, v1, h(x)], TIMBER);
    for (const v of [v0, v1]) s.quad([x, v, QUAY - 0.3], [X, v, QUAY - 0.3], [X, v, h(X)], [x, v, h(x)], TIMBER, true);
  }
  const fence = (a, b, ya, yb, v) => { const n = Math.round(Math.abs(b - a) / 0.3); for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n, y = ya + ((yb - ya) * i) / n; s.box(u - 0.05, u + 0.05, v - 0.03, v + 0.03, y, y + 1, TIMBER); } s.beam([a, v, ya + 1.03], [b, v, yb + 1.03], 0.07, 0.07, TIMBER, 4); };
  for (const v of [v0, v1]) { fence(u0 - 5, u0, QUAY, FLOOR, v); fence(u1, u1 + 5, FLOOR, QUAY, v); }
  fence(u0, u1, FLOOR, FLOOR, v0); fence(u0, 0.6, FLOOR, FLOOR, v1); fence(3.4, u1, FLOOR, FLOOR, v1);
  // The roof is a barrel along the quay: boards below, sheet above.
  const arc = Array.from({ length: 9 }, (_, i) => { const a = (Math.PI * (i + 1)) / 10; return [MID - Math.cos(a) * 2.7, FLOOR + 2.5 + Math.sin(a) * 1.5]; });
  for (let i = 0; i < 8; i++) { const [[v, y], [w, z]] = [arc[i], arc[i + 1]]; s.quad([u0, v, y + 0.1], [u1, v, y + 0.1], [u1, w, z + 0.1], [u0, w, z + 0.1], '#6d7376'); s.quad([u0, w, z], [u1, w, z], [u1, v, y], [u0, v, y], TIMBER); for (const u of [u0, u1]) s.quad([u, v, y], [u, w, z], [u, w, z + 0.1], [u, v, y + 0.1], '#6d7376', true); }
  for (const [v, y] of [arc[0], arc[8]]) s.quad([u0, v, y], [u1, v, y], [u1, v, y + 0.1], [u0, v, y + 0.1], '#6d7376', true);
  for (const u of [u0 + 0.6, (u0 + u1) / 2, u1 - 0.6]) { for (const d of both) s.beam([u, MID + d * 1.5, FLOOR], [u, MID + d * 2.5, FLOOR + 3], 0.11, 0.11, STEEL, 8, true); for (let i = 0; i < 8; i++) s.beam([u, arc[i][0], arc[i][1] - 0.06], [u, arc[i + 1][0], arc[i + 1][1] - 0.06], 0.08, 0.08, STEEL, 4); }
  // Over the gap to the door.
  s.box(0.6, 3.4, v1, -B, FLOOR - 0.15, FLOOR, STEEL); for (const u of [0.6, 3.4]) { s.railing([[u, v1], [u, -B]], FLOOR, 1, STEEL, 1.2, true); for (const v of [v1, -B - 0.3]) s.beam([u, v, FLOOR], [u, v, FLOOR + 2.35], 0.06, 0.06, STEEL, 4); }
  for (let i = 0; i < 6; i++) { const P = (j) => [2 - Math.cos((Math.PI * j) / 6) * 1.7, FLOOR + 2.35 + Math.sin((Math.PI * j) / 6) * 0.6], [a, p] = P(i), [b, q] = P(i + 1); s.quad([a, v1, p], [a, -B, p], [b, -B, q], [b, v1, q], CREAM, true); }
  s.quad([1, -B - 0.04, FLOOR], [3, -B - 0.04, FLOOR], [3, -B - 0.04, FLOOR + 2.1], [1, -B - 0.04, FLOOR + 2.1], TIMBER);
  for (const u of [1.15, 2.1]) s.quad([u, -B - 0.06, FLOOR + 0.3], [u + 0.75, -B - 0.06, FLOOR + 0.3], [u + 0.75, -B - 0.06, FLOOR + 1.95], [u, -B - 0.06, FLOOR + 1.95], glass);
  // Emergency gangways at both ends of the white decks, and lines to bollards.
  const WAYS = [[35, 33.4], [-39, -37.4]], WIDE = 0.55;
  for (const [a, b] of WAYS) gangway(s, [a, -B, 3.2], [b, -10.6, QUAY + 0.15], WIDE);
  for (const [u, v, to] of [[47, -beam(47), 53], [46, -beam(46), 39], [-47, -4, -54], [-45, -5, -36]]) { s.beam([to, -10, QUAY - 0.1], [to, -10, QUAY + 0.55], 0.16, 0.2, BLACK, 8, true); s.rope([u, v, top(u) + 0.03], [to, -10, QUAY + 0.45]); }
  return [
    [[u0 - 5, v0], [u1 + 5, v0], [u1 + 5, v1], [3.4, v1], [3.4, -B], [0.6, -B], [0.6, v1], [u0 - 5, v1]],
    ...WAYS.map(([a, b]) => [[b - WIDE, -10.6], [b + WIDE, -10.6], [a + WIDE, -B], [a - WIDE, -B]]),
  ];
}
