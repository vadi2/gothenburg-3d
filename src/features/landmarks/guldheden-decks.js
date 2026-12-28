// The open car parks of Guldheden and Medicinareberget: decks of concrete with painted bays and parked cars on the roof.
// Measured on the city's base map: outlines and the top edge of each. Read off its photo of 2025: the rows of bays, the solar cells, the lawn on one
// deck, the ramp along the edge of another (it falls, here it is level), stair houses. Guessed: the fronts (bands of concrete with open strips between), floors every 2.9 m, how high the
// solar roof stands. docs/reference/medicinareberget.md
// Frame of each: x along its first side, z along the next one to the right of it, y = 0 near the ground at the corner between them.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { onWall } from './on-wall.js';
import { car } from './kville-car-park.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const CONCRETE = paint('#aaa8a0', 'step'), VOID = flat('#292a29'), CEIL = flat('#5b5a55'), LAMP = paint('#e2dfd1', 'paneLit'), WHITE = flat('#dfe0dc'), POST = flat('#7d8486');
const PALE = paint('#8f8b82', 'step'), LAWN = flat('#6f7f42'), CELLS = flat('#2b3440'), GAP = flat('#a9b0b3'), HUT = flat('#8d9699');
const ASPHALT = paint('#55575a', 'step'), LANE = flat('#a29d96');
const FLOOR = 2.9, PARAPET = 0.95, IN = 5.5; // m between floors, from the deck to its edge, one sees in

function side(p, f, e, top, i, edge) {
  const w = onWall(f, e, 0, 1700 + i), L = w.len, low = Math.min(p.ground(...e.a), p.ground(...e.b)), foot = low - 0.8, roof = top - PARAPET;
  let y = roof;
  for (; y - FLOOR > low - 1.2; y -= FLOOR) { // from the deck downwards, as far as the front stands out of the hill
    const lo = y - FLOOR, hi = y - 0.45;
    w.quad(CONCRETE, 0, L, hi, y + (y === roof ? edge : PARAPET)); w.ledge(CONCRETE, 0, L, hi, -0.25, 0, DOWN);
    w.quad(VOID, 0, L, lo, hi, -IN); w.ledge(CEIL, 0, L, hi, -IN, -0.25, DOWN); w.ledge(PALE, 0, L, lo, -IN, -0.1);
    for (let t = 0; t <= L; t += L / Math.max(1, Math.round(L / 7.5))) w.box(CONCRETE, Math.max(0, t - 0.2), Math.min(L, t + 0.2), lo, hi, -0.5, -0.06);
    for (let t = 5; t < L - 2; t += 7.5) w.quad(LAMP, t - 0.7, t + 0.7, hi - 0.1, hi - 0.03, -3);
    for (let t = 1.9; t < L - 1.5; t += 2.5) if (hash01(t * 3.1 + y * 7 + i * 37) < 0.4) car(f.fine, (u, h, v) => w.P(t + u, lo + h, -2.9 - v), t * 5 + y + i * 9);
  }
  w.quad(CONCRETE, 0, L, foot, y + (y === roof ? edge : PARAPET));
  if (!edge) return;
  w.ledge(CONCRETE, 0, L, top, -0.22, 0);
  f.quad(CONCRETE, w.P(0, roof, -0.22), w.P(L, roof, -0.22), w.P(L, top, -0.22), w.P(0, top, -0.22), [-e.n[0], 0, -e.n[1]]);
}

// What is painted on the car park at Medicinaregatan, worn by now. The photo has large words, a round picture and two patches in yellow and orange; the signs here only look like writing and mean nothing.
// fields: [colour, x0, x1, z0, z1], rounds: [colour, x, z, radius], lines: [colour, x0, x1, z0, how many signs], lowest first
const PAINTED = {
  fields: [['#d9b63a', 18.4, 24.2, 0.4, 2.4], ['#a8654a', 17.6, 23.4, 2.4, 4.4], ['#d9b63a', 31.4, 36.4, 0.4, 2.6], ['#a8654a', 32.6, 37.4, 2.6, 4.2],
    ['#47695a', 23.4, 27.6, 19.6, 37.4], ['#6a655f', 28.6, 31.4, 13.4, 29.6], ['#56705a', 32.6, 38.4, 33.4, 43.6], ['#b9a94a', 31.6, 38.6, 32.2, 32.8], ['#a5594a', 31.2, 38.8, 44, 44.6], ['#516a5c', 19.4, 24, 47.4, 52.6]],
  rounds: [['#b9a94a', 28.6, 39.4, 4.1], ['#4c7758', 28.6, 39.4, 3.5], ['#b8664a', 29.3, 38.6, 1.9]],
  lines: [['#c2c2bc', 17, 19.6, 20.8, 8], ['#c2c2bc', 24.2, 26.8, 20.6, 7], ['#b98f86', 29, 31, 14, 6], ['#c9b94a', 34.4, 37, 34.4, 4]],
};
function painting(f, { fields, rounds, lines }, y) {
  const field = (hex, x0, x1, z0, z1, h) => f.quad(flat(hex), [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], UP);
  for (const [hex, x0, x1, z0, z1] of fields) field(hex, x0, x1, z0, z1, y);
  rounds.forEach(([hex, x, z, r], i) => {
    const h = y + 0.012 * (i + 1), at = (k) => [x + r * Math.cos((k * Math.PI) / 8), h, z + r * Math.sin((k * Math.PI) / 8)];
    for (let k = 0; k < 16; k += 2) f.quad(flat(hex), [x, h, z], at(k), at(k + 1), at(k + 2), UP);
  });
  for (const [hex, x0, x1, z0, n] of lines) for (let k = 0; k < n; k++) { // each sign from three to five strokes
    const a = z0 + k * 2.2, b = a + 1.6, h = y + 0.012, w = 0.36, mid = (x0 + x1) / 2, pick = hash01(k * 5.7 + x0 * 3.1);
    field(hex, x0, x1, a, a + w, h);
    if (pick < 0.7) field(hex, x0, pick < 0.35 ? x1 : mid, b - w, b, h);
    for (const [x, some] of [[x0, pick > 0.25], [mid - w / 2, pick < 0.8], [x1 - w, pick > 0.55]]) if (some) field(hex, x, x + w, a + w, pick < 0.7 && !(pick >= 0.35 && x > mid) ? b - w : b, h);
  }
}

/**
 * `size` [along x, along z], `sea`: how high its edge is above the sea, `foot`: the same for y = 0, both in m; `open`: sides without a wall round the deck, where it meets the hill (0 = -z, 1 = +x, 2 = +z, 3 = -x). `rows`: bays [across, from, to, share that is taken, 'x' if the row runs along x], `floor` = the deck's
 * colour, `huts` [x0, x1, z0, z1, height above the edge], `ends` the same for parts beside the deck, from the ground up, `solar` / `lawn` / `ramp` = [x0, x1, z0, z1], `art`: see PAINTED, `lamps` = [x, z] of lamp posts.
 */
const deck = ({ size: [W, L], sea, foot, open = [], rows = [], floor = PALE, huts = [], ends = [], solar, lawn, ramp, art, lamps = [] }) => (p, f) => {
  const ring = rect(0, W, 0, L), top = sea - foot, roof = top - PARAPET, y = roof + 0.015;
  edges(ring).forEach((e, i) => side(p, f, e, top, i, open.includes(i) ? 0 : PARAPET));
  p.prism(p.grow(ring, -0.2), roof - 0.3, roof, CEIL, floor);
  const flatAt = (hex, [x0, x1, z0, z1], h) => f.quad(hex, [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], UP);
  for (const [at, from, to, taken, way] of rows) for (let t = from, k = 0; t <= to; t += 2.5, k++) {
    const P = way === 'x' ? (a, h, b) => [a, h, b] : (a, h, b) => [b, h, a];
    f.fine.quad(WHITE, P(t - 0.05, y, at - 2.4), P(t + 0.05, y, at - 2.4), P(t + 0.05, y, at + 2.4), P(t - 0.05, y, at + 2.4), UP);
    if (t + 2.5 <= to && hash01(at * 3.3 + k * 1.7 + W) < taken) car(f, (u, h, v) => P(t + 1.25 + u, y + h, at + v), at + k * 7);
  }
  for (const [x0, x1, z0, z1, h] of huts) p.block(x0, x1, roof, top + h, z0, z1, HUT);
  for (const [x0, x1, z0, z1, h] of ends) p.block(x0, x1, Math.min(p.ground(x0, z0), p.ground(x1, z1), p.ground(x0, z1), p.ground(x1, z0)) - 0.8, top + h, z0, z1, h ? HUT : CONCRETE);
  if (lawn) { p.block(lawn[0], lawn[1], roof, roof + 0.35, lawn[2], lawn[3], CONCRETE); flatAt(LAWN, lawn.map((v, i) => v + (i % 2 ? -0.2 : 0.2)), roof + 0.36); }
  if (ramp) { // a lane of pale concrete along the edge, behind a wall. In reality it falls towards its far end, here it lies level
    const [x0, x1, z0, z1] = ramp;
    flatAt(LANE, ramp, y);
    p.block(x1, x1 + 0.25, roof, roof + 0.95, z0, z1, CONCRETE); p.block(x0 - 1, x1 + 0.25, roof, roof + 0.95, z1, z1 + 0.25, CONCRETE);
  }
  if (art) painting(f.fine, art, y + 0.012);
  if (solar) {
    const [x0, x1, z0, z1] = solar, h = top + 1.9;
    p.block(x0, x1, h, h + 0.12, z0, z1, GAP);
    const n = 4, m = 2, w = (x1 - x0) / n, d = (z1 - z0) / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) flatAt(CELLS, [x0 + i * w + 0.35, x0 + (i + 1) * w - 0.35, z0 + j * d + 0.3, z0 + (j + 1) * d - 0.3], h + 0.14);
    for (let i = 0; i <= 8; i++) for (const z of [z0 + 0.3, (z0 + z1) / 2, z1 - 0.3]) { const x = x0 + 0.3 + (i / 8) * (x1 - x0 - 0.6); p.block(x - 0.09, x + 0.09, roof, h, z - 0.09, z + 0.09, POST); }
  }
  for (const [x, z] of lamps) { p.limb([x, roof, z], [x, roof + 4.5, z], 0.06, 0.05, POST, 6); p.block(x - 0.5, x + 0.5, roof + 4.45, roof + 4.55, z - 0.12, z + 0.12, POST); }
};

/** `a` = the corner that is the origin, `b` = the other end of the side along x. */
const at = (name, middle, a, b, spec) => ({
  name, at: middle, origin: a, heading: (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI, sea: spec.foot, gates: false, fine: true, build: deck({ ...spec, size: [Math.hypot(b[0] - a[0], b[1] - a[1]), spec.long] }),
});
export default [
  at('Car park, Medicinaregatan', [-558, 2052], [-595.4, 2039.5], [-562.2, 2012.7], {
    long: 67, sea: 66.1, foot: 59, floor: ASPHALT, ramp: [1.3, 7.9, 13.8, 47.8], art: PAINTED, lamps: [[17, 14], [17, 33], [17, 52], [31, 14], [31, 33], [31, 52]],
  }),
  at('Car park with the solar roof, Ehrenströmsgatan', [-23, 3045], [-51, 3013.6], [17, 3044.7], {
    long: 36, sea: 63.1, foot: 43.2, solar: [2, 73, 4, 22], ends: [[-4.1, 0, 0, 3.8, 0], [-2.1, 0.4, 3.5, 6.9, 3.7], [74.8, 78.8, 0, 4, 0]], rows: [[33.2, 4, 72, 0.8, 'x'], [22.4, 4, 72, 0.6, 'x'], [16.5, 4, 72, 0.4, 'x'], [6.5, 4, 72, 0.4, 'x']],
  }),
  at('Car park, Ehrenströmsgatan', [64, 3107], [24.1, 3086.3], [46.9, 3065.8], {
    long: 84.2, sea: 64.7, foot: 54.1, huts: [[22.6, 26.4, 0.2, 3.2, 1.8]], rows: [[2.7, 6, 80, 0.05], [12.9, 9, 76, 0.08], [17.8, 9, 76, 0.04], [28, 6, 80, 0.06]], lamps: [[15.3, 18], [15.3, 42], [15.3, 66]],
  }),
  // 1.8 m above the edge on the map: the game's hill is higher than the real one here and would come up through the deck. To the south it lies level with the hill.
  at('Car park, Doktor Lindhs gata', [79, 2807], [52.9, 2795.5], [96.2, 2785], {
    long: 35.3, sea: 79.1, foot: 70.5, open: [2], lawn: [6.5, 11.5, 1.5, 28], rows: [[3.4, 14, 42, 0.5, 'x'], [14.5, 28, 42, 0.5, 'x'], [19.4, 24, 42, 0.45, 'x'], [31.8, 24, 42, 0.4, 'x'], [15.2, 7, 32, 0.4]], lamps: [[22, 17]],
  }),
  at('Car park, Doktor Allards gata', [551, 3097], [536.2, 3095.7], [548.4, 3083.3], { long: 24.2, sea: 95.6, foot: 92.3, rows: [[2.9, 1, 14, 0.5], [14.4, 1, 22, 0.55]] }),
];
