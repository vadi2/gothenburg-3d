// The car park under Skansberget, between Landsvägsgatan and the hill: rendered walls with small square openings, and on top three open decks
// with cars, behind a rim of lean-to roofs in red sheet. Read off the city's aerial photo of 2025, which leans enough to show the north wall:
// the decks, the wall between them, the rim, the stair house, the openings in pairs, the rows of bays. Guesses: the exact heights (from how far
// the walls lean and from the hill, which the upper deck has to clear), the way in from Landsvägsgatan, and everything inside.
// Its own frame: x east, z south from the corner of Landsvägsgatan; plans are written along the north wall (u) and into the hill (v).
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges } from './facade.js';
import { car } from './kville-car-park.js';
import { onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
const RENDER = paint('#cbbfa4', 'ochre'), FOOT = paint('#8d8a84', 'granite'), RED = paint('#94483d', 'copper'), DECK = paint('#7f7e7a', 'roofing'), WHITE = flat('#dcdad2'), SHUTTER = paint('#8f9592', 0), SLAT = flat('#6f7472'), RAIL = flat('#c9cac6');

const pt = (u, v) => [0.946 * u + 0.324 * v, -0.324 * u + 0.946 * v];
// The outline on the map, from the corner at Landsvägsgatan along the north wall and round.
const A = [0, 0], B = [61.1, 0], C = [60.9, 34.4], D = [15.3, 34.4], E = [14.8, 29.2], F = [-13.3, 22.7], G = [-2.5, 3.5];
const WEST = 7, NORTH = 8.4, SOUTH = 11, PARAPET = 1; // heights of the decks above Landsvägsgatan
const RIM = 2.1, LOW = 0.7, HIGH = 1.9;               // the lean-to roofs: width, eaves and ridge above the deck
const SPLIT = 22, STEP = 16;                          // where the west deck ends, and where the upper one begins

/** A body with a flat or sloping top: corners [u, v, height] in turn, walls down to `y0`. */
function body(f, corners, y0, wall, top) {
  const P = corners.map(([u, v, y]) => { const [x, z] = pt(u, v); return [x, y, z]; });
  edges(P.map(([x, , z]) => [x, z])).forEach((e, i) => { const a = P[i], b = P[(i + 1) % P.length]; f.quad(wall, [a[0], y0, a[2]], [b[0], y0, b[2]], b, a, [e.n[0], 0, e.n[1]]); });
  if (P.length === 4) f.quad(top, ...P, UP); else for (let i = 1; i + 1 < P.length; i++) f.tri(top, P[0], P[i], P[i + 1], UP);
}

/** The rim along the wall from a to b, sloping outwards; `n` points into the deck. */
function rim(f, a, b, n, deck) {
  body(f, [[...a, deck + LOW], [...b, deck + LOW], [b[0] + n[0] * RIM, b[1] + n[1] * RIM, deck + HIGH], [a[0] + n[0] * RIM, a[1] + n[1] * RIM, deck + HIGH]], deck - 0.1, RENDER, RED);
}

/** A row of bays, side by side from a to b, with their lines; a third or so are taken. */
function bays(f, a, b, y, seed) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 2.5), du = (b[0] - a[0]) / L, dv = (b[1] - a[1]) / L;
  const at = (t, d, h) => { const [x, z] = pt(a[0] + du * t - dv * d, a[1] + dv * t + du * d); return [x, y + h, z]; };
  for (let k = 0; k <= n; k++) f.fine.quad(WHITE, at(k * 2.5 - 0.05, -2.4, 0.015), at(k * 2.5 + 0.05, -2.4, 0.015), at(k * 2.5 + 0.05, 2.4, 0.015), at(k * 2.5 - 0.05, 2.4, 0.015), UP);
  for (let k = 0; k < n; k++) {
    const s = seed * 37 + k * 7 + 5, way = hash01(s * 1.7) < 0.5 ? 1 : -1;
    if (hash01(s) < 0.38) car(f, (u, h, v) => at(k * 2.5 + 1.25 + u, v * way, h), s);
  }
}

/** The outer wall from a to b up to `top`: openings of a metre in pairs, in rows from the top down as far as the ground lets them. */
function wall(p, f, a, b, top, seed, open, gate) {
  const [e] = edges([pt(...a), pt(...b), pt(20, 12)]), w = onWall(f, e, 0, seed), L = w.len;
  let high = -Infinity, low = Infinity;
  for (let t = 0; t <= L; t += 3) { const [x, , z] = w.P(t, 0, 0.3), g = p.ground(x, z); high = Math.max(high, g); low = Math.min(low, g); }
  const rows = [], cols = [];
  if (open) {
    for (let y = top - 2.1; y > high + 0.9; y -= 1.35) rows.unshift([y, y + 0.75]);
    for (let t = 2.4; t + 2.4 < L; t += 6.6) cols.push([t, t + 0.9], [t + 1.5, t + 2.4]);
  }
  const hole = (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { depth: 0.3, reveal: RENDER, lit: 0.12, blinds: 0 });
  if (!gate) w.grid(RENDER, low - 0.8, top, cols, rows, hole);
  for (const [a, b] of gate ? [[0, gate], [gate + 4.4, L]] : [[0, L]]) w.box(FOOT, a, b, low - 0.8, low + 0.6, 0, 0.05);
  if (gate) { // a steel shutter, set back in the wall
    const end = gate + 4.4, [x, , z] = w.P(gate + 2.2, 0, 0.5), g = p.ground(x, z), head = g + 2.5, foot = low - 0.8, D = -0.4;
    for (const [a, b] of [[0, gate], [end, L]]) w.grid(RENDER, foot, top, cols.filter(([t0, t1]) => t0 > a && t1 < b), rows, hole, a, b);
    w.quad(RENDER, gate, end, head, top); w.ledge(RENDER, gate, end, head, D, 0, [0, -1, 0]);
    for (const [t, s] of [[gate, 1], [end, -1]]) f.quad(RENDER, w.P(t, foot, 0), w.P(t, foot, D), w.P(t, head, D), w.P(t, head, 0), w.A.map((v) => v * s));
    w.quad(SHUTTER, gate, end, foot, head, D); for (let y = g + 0.25; y < head; y += 0.25) w.quad(SLAT, gate, end, y, y + 0.025, D + 0.012);
    w.box(RAIL, gate - 0.2, end + 0.2, head, head + 0.25, 0, 0.16);
  }
}

function carPark(p, f) {
  // Outer walls, up to the eaves of the rim
  wall(p, f, A, [SPLIT, 0], WEST + LOW, 11, true); wall(p, f, [SPLIT, 0], B, NORTH + LOW, 12, true);
  wall(p, f, B, [61, STEP], NORTH + LOW, 13, false); wall(p, f, [61, STEP], C, SOUTH + LOW, 14, false); wall(p, f, C, D, SOUTH + LOW, 15, false);
  wall(p, f, D, [15.1, STEP], SOUTH + LOW, 16, false); wall(p, f, E, F, WEST + LOW, 17, false); wall(p, f, F, G, WEST + LOW, 18, true, 8); wall(p, f, G, A, WEST + LOW, 19, false);
  // The decks, and the walls where one is higher than the next
  const deck = (y, ...ring) => { const P = ring.map(([u, v]) => { const [x, z] = pt(u, v); return [x, y, z]; }); for (let i = 1; i + 1 < P.length; i++) f.tri(DECK, P[0], P[i], P[i + 1], UP); };
  deck(WEST, [SPLIT, 0], [SPLIT, 27], E, F, G, A); deck(NORTH, [SPLIT, 0], B, [61, STEP], [SPLIT, STEP]); deck(SOUTH, [15.1, STEP], [61, STEP], C, D);
  const between = (a, b, y0, y1) => body(f, [[...a, y1], [b[0], a[1], y1], [...b, y1], [a[0], b[1], y1]], y0, RENDER, RAIL);
  between([SPLIT - 0.25, 0], [SPLIT, STEP], WEST, NORTH + PARAPET); between([SPLIT, STEP - 0.25], [61, STEP], NORTH, SOUTH + PARAPET); between([14.8, STEP], [15.1, 29.2], WEST, SOUTH + PARAPET);
  // The rim of red sheet
  rim(f, [4.2, 0], [SPLIT, 0], [0, 1], WEST); rim(f, [SPLIT, 0], B, [0, 1], NORTH); rim(f, [61.1, 0], [61, STEP], [-1, 0], NORTH);
  rim(f, [60.9, 34.4], [15.3, 34.4], [0, -1], SOUTH); rim(f, [-13.3, 22.7], [-3.6, 5.6], [0.87, 0.49], WEST);
  // The corner under a hipped roof, the stair house with its lift, and the roof over the ramp
  const hip = [[...A, 0], [4.2, 0, 0], [3.4, 6.6, 0], [-3.8, 5.9, 0], [...G, 0]].map(([u, v]) => [u, v]), [tx, tz] = pt(0.7, 3.4), eave = WEST + LOW;
  body(f, hip.map(([u, v]) => [u, v, eave]), WEST - 0.1, RENDER, RED);
  hip.forEach((a, i) => { const b = hip[(i + 1) % hip.length], [ax, az] = pt(...a), [bx, bz] = pt(...b), mx = (ax + bx) / 2 - tx, mz = (az + bz) / 2 - tz; f.tri(RED, [ax, eave, az], [bx, eave, bz], [tx, eave + 2.2, tz], [mx, Math.hypot(mx, mz), mz]); });
  body(f, [[17, 14, SOUTH + 2.4], [SPLIT + 0.5, 14, SOUTH + 2.9], [SPLIT + 0.5, 25, SOUTH + 2.9], [17, 25, SOUTH + 2.4]], WEST, RENDER, RED);
  body(f, [[SPLIT + 0.5, 13.4, NORTH + 3.6], [29, 13.4, NORTH + 3.6], [29, 16.4, NORTH + 4.4], [SPLIT + 0.5, 16.4, NORTH + 4.4]], NORTH, RENDER, RED);
  body(f, [[5.5, 19, WEST + 3], [15, 19, WEST + 3], [15, 28.6, WEST + 2.2], [5.5, 26.6, WEST + 2.2]], WEST, RENDER, RED);
  // Bays along both sides of each deck
  bays(f, [24, 5], [58, 5], NORTH, 1); bays(f, [30.5, 13], [58, 13], NORTH, 2);
  bays(f, [25, 19], [60, 19], SOUTH, 3); bays(f, [16.5, 29.4], [60, 29.4], SOUTH, 4);
  bays(f, [6.5, 5], [20.5, 5], WEST, 5); bays(f, [-7.4, 20.5], [-0.6, 8.6], WEST, 6);
}

export default [
  { name: 'Car park at Landsvägsgatan', at: [-823.5, 1129], origin: [-855.3, 1125.2], heading: 0, door: pt(6, -1), gates: false, fine: true, build: carPark },
];
