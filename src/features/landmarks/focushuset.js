// Focushuset, the parking house of 1,400 cars over a row of shops between Örgrytevägen and the canal: walls of yellow sandstone, three rows of small windows over an
// arcade, a tall stairwell of glass at both ends of the long front, a wide field of upright glass blades towards the canal, and cars, lamps and an office storey on the roof.
// Outline and heights are the city's base map's, the roof is read off its aerial photo of 2025, the fronts off photographs that were only looked at (docs/reference/focushuset.md).
// Guesses: the north side and most of the east side, the walls of the storey on the roof and how high it is, where exactly the lines between the cars run, and the walls of
// the footbridge to the trade fair, of which only the roof is measured.
// Local frame: x along the front to the east, z towards Örgrytevägen, from the south-western corner; y = 0 as in the game, 2 m above the sea.
import { SEA, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { flatRoof, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), range = (n) => Array.from({ length: n }, (_, i) => i), UP = [0, 1, 0];
const STONE = paint('#bfa677', 'smooth'), SLABS = ['#c9b285', '#b59a68', '#c6a467', '#b8a47c', '#cdb98f'].map((hex) => paint(hex, 'smooth')), JOINT = flat('#94815d');
const COPING = flat('#6e6a62'), FRAME = flat('#2b3230'), DARK = flat('#26292a'), PILLAR = flat('#3d3f40'), PORTAL = flat('#5a544e'), PLUM = flat('#37353b'), CONCRETE = paint('#8f8a80', 'concrete'), BOX = flat('#8b8678');
const DECK = paint('#9c9a8d', 'concrete'), PAINT = flat('#bdbcb1'), ASPHALT = flat('#4a4c4e'), ROOF = paint('#6a7076', 'roofing'), GREY = flat('#878d90'), WHITE = flat('#d3d4cf'), BLUE = flat('#2f83b4'), POLE = flat('#5a5f60'), FLIGHT = flat('#55645f'), LANDING = flat('#6d7d77'), PLANT = flat('#666b6e'), SHEET = flat('#8b9094'), STEEL = flat('#5d6366');
const GLASS = paint('#3a4a50', 'pane'), LIT = paint('#4d5654', 'paneRoom');
const BLADES = ['#93b5ac', '#9dbeb4', '#88aca3', '#a8c6bc'].map((hex) => paint(hex, 'enamel'));

// The body, the ramp along its north side, the glass stairwells, the stair towers by the canal. m above y = 0
const E = 118.2, N = -83.2, NE = -87.6, IN = 67.2, F0 = 12.2, F1 = 106.2, FRONT = 9.1;
const TOP = 14.5, FRONT_TOP = 14.2, EAST_TOP = 13.4, FLOOR = 12.7, BACK = FRONT - 3.4, FOOT = -1.5, WELL = 16.4, UP_AT = 110, DOWN = [9, 33.4, -79.9]; // UP_AT: where the ramp reaches the deck. DOWN: the opening of the one that leads down, x from, to, and its south side

const PILLARS = range(17).map((i) => { const x = F0 + ((i + 0.5) * (F1 - F0)) / 17; return rect(x - 0.35, x + 0.35, FRONT - 1, FRONT - 0.25); }); // of the arcade
const LOW = rect(-4.4, 0, -45.4, -21.1), TOWERS = [[-53, -45.4, true], [-64.7, -57.1, false]], HALL = rect(E, 123.4, -46.5, -28.4); // the low shops and the stair towers by the canal, a flat annexe in the east
const POSTS = [-70.7, -82.8].map((z) => rect(E + 13.2, E + 14.4, z - 0.5, z + 0.5)), PORCH = rect(E, E + 14.4, -83.3, -70.2), HEAD = 6.1; // HEAD: its underside, which leaves a rider 2 m where the ground is highest

/** A wall from a to b that looks towards n, see edges(). */
const line = (ax, az, bx, bz, nx, nz) => ({ a: [ax, az], b: [bx, bz], n: [nx, nz], len: Math.hypot(bx - ax, bz - az) });

/** Sandstone in slabs of 1.5 by 0.75 m, a third of them in another tone, with joints. `holes`: [t0, t1, y0, y1] that something else covers. */
function stone(f, e, y0, y1, seed, holes = []) {
  const w = onWall(f, e, 0, seed), H = 0.75, L = 1.5, hit = (a, b, c, d) => holes.some(([p, q, r, s]) => b > p && a < q && d > r && c < s);
  w.quad(STONE, 0, w.len, y0, y1);
  for (let r = 0, y = Math.max(0, y0); y < y1 - 0.05; r++, y += H) {
    const top = Math.min(y + H, y1), shift = hash01(seed * 31 + r * 7) * L;
    for (let t = shift - L, k = 0; t < w.len; t += L, k++) {
      const h = hash01(seed * 131 + r * 53 + k * 17), a = Math.max(0, t), b = Math.min(w.len, t + L);
      if (h < 0.36 && b - a > 0.2 && !hit(a, b, y, top)) w.quad(SLABS[Math.floor((h / 0.36) * SLABS.length)], a, b, y, top, 0.008);
    }
    let from = 0; // before a field of glass no joint shows
    for (const [p, q] of holes.filter(([, , low, high]) => y > low && y < high).sort((m, n) => m[0] - n[0])) { if (p > from) w.quad(JOINT, from, p, y - 0.012, y + 0.012, 0.012); from = Math.max(from, q); }
    if (from < w.len) w.quad(JOINT, from, w.len, y - 0.012, y + 0.012, 0.012);
  }
  w.box(COPING, 0, w.len, y1 - 0.1, y1, 0, 0.08);
  return w;
}

/** The field of frosted glass blades, each turned a little, in three rows within a stone-grey frame that stands out from the wall. */
function blades(f, w, t0, t1) {
  const ROWS = [[4.4, 7.35], [7.45, 10.25], [10.35, 12.3]], n = Math.round((t1 - t0) / 1.05), s = (t1 - t0) / n, OUT = 0.75;
  for (const t of [t0 - 0.2, t1]) w.box(BOX, t, t + 0.2, 4.2, 12.5, 0, OUT + 0.15);
  w.box(BOX, t0, t1, 12.3, 12.5, 0, OUT + 0.15, false); w.box(BOX, t0, t1, 4.2, 4.4, 0, OUT + 0.15, false); w.quad(DARK, t0, t1, 4.4, 12.3, 0.02);
  for (const [y0, y1] of ROWS) {
    if (y0 > 5) w.box(BOX, t0, t1, y0 - 0.1, y0, 0, OUT + 0.02, false);
    for (let i = 0; i < n; i++) {
      const a = t0 + i * s, b = a + s, hex = BLADES[Math.floor(hash01(i * 13 + y0 * 7) * 4)], q = (t, y, d) => w.P(t, y, d);
      f.quad(hex, q(a, y0, 0.38), q(b, y0, OUT), q(b, y1, OUT), q(a, y1, 0.38), w.N); f.quad(DARK, q(b, y0, 0.38), q(b, y0, OUT), q(b, y1, OUT), q(b, y1, 0.38), w.A);
    }
  }
}

/** A stairwell of glass: panes in a dark grid, and the floors and flights that show through them: the panes are not clear, so these lie a centimetre before them. `sides`: walls, and in how many panes each. */
function well(p, f, ring, sides, seed) {
  const rows = 9, h = (WELL - 0.4) / rows, fine = f.fine ?? f;
  for (const [e, n] of sides) {
    const w = onWall(f, e, 0, seed++), l = w.len;
    w.quad(FRAME, 0, l, FOOT, 0.4);
    w.pane(0, l, 0.4, WELL - 0.25, { d: 0, depth: 0.08, n, rails: range(rows - 1).map((i) => 0.4 + (i + 1) * h), frame: FRAME, bar: 0.07, lit: 0.25, blinds: 0 });
    for (let i = 0; i < 5; i++) { // the floors, and on the wide sides a flight up from each to the next
      const y = 0.6 + i * 3.3, q = (u, k, d = -0.07) => w.P(l * u, k, d); fine.quad(LANDING, q(0.02, y), q(0.98, y), q(0.98, y + 0.34), q(0.02, y + 0.34), w.N);
      if (l < 5 || i > 3) continue;
      const strip = (u, v, a, b, hex, high) => fine.quad(hex, q(u, y + a, -0.065), q(v, y + b, -0.065), q(v, y + b + high, -0.065), q(u, y + a + high, -0.065), w.N);
      strip(0.12, 0.86, 0.34, 3.3, FLIGHT, 0.42); strip(0.12, 0.86, 1.35, 4.3, LANDING, 0.07); // the flight and its handrail
    }
  }
  p.prism(p.grow(ring, 0.12), WELL - 0.25, WELL, WHITE, ROOF);
}

/** The long front: three rows of small windows, each row over a dark sill, above the arcade before the shops. */
function front(p, f) {
  const e = line(F0, FRONT, F1, FRONT, 0, 1), l = e.len, OPEN = 3.05, ROWS = [5.1, 8.15, 11.2], n = 88, a0 = 1.6, s = (l - 3.2) / n;
  const w = stone(f, e, OPEN, FRONT_TOP, 21, ROWS.map((y) => [a0, l - a0, y - 0.1, y + 1.3]));
  for (const y of ROWS) { // the windows lie in the wall: a strip of dark glass, before it the pillars of stone between them
    w.pane(a0, l - a0, y, y + 1.25, { d: 0.045, depth: 0.015, n, frame: FRAME, bar: 0.02, lit: 0.12, blinds: 0.08 });
    for (let i = 0; i <= n; i++) w.box(i % 3 ? STONE : SLABS[i % 5], a0 + i * s - 0.24, a0 + i * s + 0.24, y, y + 1.25, 0, 0.1);
    w.box(STONE, a0 - 0.24, l - a0 + 0.24, y + 1.25, y + 1.34, 0, 0.1); w.box(COPING, a0 - 0.3, l - a0 + 0.3, y - 0.14, y, 0, 0.16);
  }
  // Under it: the ceiling, the pillars and the shops 3.4 m further in
  const shop = onWall(f, line(F0, BACK, F1, BACK, 0, 1), 0, 31), bays = PILLARS.length, b = l / bays;
  f.quad(CONCRETE, [F0, OPEN, BACK], [F1, OPEN, BACK], [F1, OPEN, FRONT], [F0, OPEN, FRONT], [0, -1, 0]);
  for (const x of [F0, F1]) f.quad(STONE, [x, FOOT, 0], [x, FOOT, FRONT], [x, FRONT_TOP, FRONT], [x, FRONT_TOP, 0], [x === F0 ? -1 : 1, 0, 0]);
  for (const [x, s] of [[F0, 1], [F1, -1]]) { // the same walls from within the arcade
    const v = x + s * 0.25; f.quad(STONE, [v, FOOT, BACK], [v, FOOT, FRONT], [v, OPEN, FRONT], [v, OPEN, BACK], [s, 0, 0]); f.quad(STONE, [x, FOOT, FRONT], [v, FOOT, FRONT], [v, OPEN, FRONT], [x, OPEN, FRONT], [0, 0, 1]);
  }
  shop.quad(PLUM, 0, l, FOOT, 0.55); shop.quad(PLUM, 0, l, 2.6, OPEN);
  for (let i = 0; i < bays; i++) {
    const door = i === 8 || i === 3 || i === 13;
    shop.quad(PLUM, i * b, i * b + 0.5, 0.55, 2.6); shop.quad(PLUM, (i + 1) * b - 0.5, (i + 1) * b, 0.55, 2.6);
    shop.pane(i * b + 0.5, (i + 1) * b - 0.5, 0.55, 2.6, { n: door ? 4 : 3, depth: 0.12, frame: FRAME, reveal: PLUM, lit: 0.85, blinds: 0 });
    p.prism(PILLARS[i], FOOT, OPEN, PILLAR, PILLAR);
  }
}

/** Towards the canal: a blind corner, the field of blades, low shops, and two stair towers, the southern one with a wall of glass. */
function canal(p, f) {
  const blind = stone(f, line(0, 0, 8.3, 0, 0, 1), FOOT, TOP, 3); blind.quad(COPING, 0, 8.3, FOOT, 0.55, 0.03);
  for (const [t, y, w, h] of [[3.1, 10.2, 0.9, 1.9], [4.2, 10.7, 1.1, 1.4], [3.2, 7.9, 1.2, 1.6], [4.6, 7.6, 0.8, 2], [3.5, 5.6, 1.7, 1.5]]) blind.box(SLABS[0], t, t + w, y, y + h, 0, 0.28); // a relief of cut blocks
  const e = line(0, N, 0, 0, -1, 0), at = (z) => z - N, w = stone(f, e, FOOT, TOP, 5, [[at(-44.8), at(-2.5), 4.1, 12.6]]);
  blades(f, w, at(-44.6), at(-2.7));
  w.quad(COPING, at(-1.2), at(0), FOOT, 0.55, 0.03);
  w.quad(PLUM, at(-21), at(-1.2), FOOT, 3.2, 0.03); w.pane(at(-20.4), at(-9.6), 0.5, 2.7, { d: 0.12, depth: 0.05, n: 6, frame: FRAME, lit: 0.8, blinds: 0 }); w.box(DARK, at(-20.6), at(-9.4), 2.75, 3.2, 0, 0.5);
  for (let i = 1; i < 5; i++) w.quad(FRAME, at(-9.4 + i * 1.6), at(-9.36 + i * 1.6), 0, 3.2, 0.04);
  const L = 4.2;
  for (const i of [2, 3]) { const v = onWall(f, edges(LOW)[i], 0, 41 + i), n = Math.round(v.len / 2.4); v.quad(DARK, 0, v.len, FOOT, 0.45); v.pane(0, v.len, 0.45, 3.4, { d: 0, depth: 0.08, n, rails: [2.75], frame: FRAME, bar: 0.1, lit: 0.8, blinds: 0 }); v.quad(PLUM, 0, v.len, 3.4, L); }
  p.prism(p.grow(LOW, 0.1), L - 0.12, L, COPING, ROOF);
  for (const [z0, z1, glass] of TOWERS) {
    const R = rect(-4.4, 0.2, z0, z1), H = 17.3;
    edges(R).forEach((s, i) => {
      const v = stone(f, i === 1 ? line(0.2, z0, 0.2, z1, 1, 0) : s, i === 1 ? FLOOR : FOOT, H, 50 + i + (glass ? 0 : 7), glass && i === 2 ? [[0.3, 4.3, 0, 17]] : []);
      if (glass && i === 2) v.pane(0.45, 4.15, 0.4, 16.7, { d: 0.05, depth: 0.03, n: 2, rails: [3.4, 6.6, 9.8, 13, 14.9], frame: FRAME, bar: 0.12, lit: 0.3, blinds: 0 });
    });
    p.prism(rect(-4.3, 0.1, z0 + 0.1, z1 - 0.1), H - 0.3, H - 0.02, COPING, ROOF);
  }
}

/** North and east: the ramp along the north side, first behind a wall of its own, from IN on inside the house, open above, up to the deck in the north-east; the way in under its heavy portal. */
function backs(p, f) {
  const small = (w, a, b) => { for (const y of [5.1, 8.15, 11.2]) { w.quad(DARK, a, b, y, y + 1.1, 0.02); for (let t = a + 1.6; t < b; t += 2.4) w.box(STONE, t, t + 0.8, y, y + 1.1, 0, 0.06); w.box(COPING, a, b, y - 0.12, y, 0, 0.12); } };
  const n = stone(f, line(E, NE, IN, NE, 0, -1), FOOT, TOP, 61, [[1.4, 49.6, 5, 12.4]]); small(n, 1.5, 49.5);
  const back = stone(f, line(IN, N, 0, N, 0, -1), FOOT, TOP, 62, [[1.4, 65.6, 8.1, 12.4]]); back.quad(DARK, 1.5, 65.5, 11.2, 12.3, 0.02); for (let t = 3; t < 65; t += 2.4) back.box(STONE, t, t + 0.8, 11.2, 12.3, 0, 0.06);
  // The ramp: [x, top of its outer wall]; the road a metre lower. Where it begins, by the canal, cars drive in on the level of the street
  const RUN = [[0, 5], [25, 4.9], [36.8, 6.2], [54.5, 8.1], [IN, 9.7], [UP_AT, FLOOR + 1]], wall = NE + 0.3;
  for (let i = 0; i + 1 < RUN.length; i++) {
    const [[x0, y0], [x1, y1]] = [RUN[i], RUN[i + 1]], inside = x0 >= IN, over0 = inside ? TOP : y0, over1 = inside ? TOP : y1;
    f.quad(ASPHALT, [x0, y0 - 1, wall], [x1, y1 - 1, wall], [x1, y1 - 1, N], [x0, y0 - 1, N], UP);
    f.quad(CONCRETE, [x0, y0 - 1.1, wall], [x1, y1 - 1.1, wall], [x1, over1 - (inside ? 0.1 : 0), wall], [x0, over0 - (inside ? 0.1 : 0), wall], [0, 0, 1]);
    if (inside) f.quad(CONCRETE, [x0, y0 - 1.1, N], [x1, y1 - 1.1, N], [x1, TOP - 0.1, N], [x0, TOP - 0.1, N], [0, 0, -1]);
    else { f.quad(CONCRETE, [x0, FOOT, NE], [x1, FOOT, NE], [x1, y1, NE], [x0, y0, NE], [0, 0, -1]); f.quad(COPING, [x0, y0, NE], [x1, y1, NE], [x1, y1, wall], [x0, y0, wall], UP); }
  }
  f.quad(STONE, [IN, 9.7, NE], [IN, 9.7, wall], [IN, TOP, wall], [IN, TOP, NE], [-1, 0, 0]);
  f.quad(CONCRETE, [0, FOOT, NE], [0, FOOT, N], [0, 5, N], [0, 5, NE], [-1, 0, 0]); f.quad(DARK, [-0.03, FOOT, wall], [-0.03, FOOT, N - 0.3], [-0.03, 3.7, N - 0.3], [-0.03, 3.7, wall], [-1, 0, 0]);
  const e = line(E, 0, E, NE, 1, 0), at = (z) => -z, w = stone(f, e, FOOT, EAST_TOP, 63, [[at(-5.8), at(-65.2), 4.1, 12.6], [at(-70.2), at(-83.3), FOOT, 7.8]]);
  blades(f, w, at(-6), at(-65));
  w.quad(DARK, at(-71), at(-82.6), FOOT, 6.4, 0.03);
  const P1 = E + 14.4;
  for (let x = E; x < P1 + 1; x += 0.8) for (let z = -82.2; z < -71.5; z += 0.8) { // the drive under it: the map has only grass there
    const c = [[x, z], [x + 0.8, z], [x + 0.8, z + 0.8], [x, z + 0.8]].map(([a, b]) => [a, p.ground(a, b) + 0.07, b]); f.quad(ASPHALT, ...c, UP);
  }
  for (const ring of POSTS) p.prism(ring, FOOT, HEAD, PORTAL, PORTAL);
  p.prism(PORCH, HEAD, 6.65, PORTAL, PORTAL); p.prism(rect(P1 - 0.5, P1 + 0.06, -83.4, -70.1), 6.65, 7.7, BLUE, BLUE); p.prism(rect(E, P1 - 0.5, -83.3, -70.2), 6.65, 7.3, PORTAL, ROOF);
  p.prism(HALL, FOOT, 4.15, CONCRETE, ROOF); // ends under the frame of the blades
  stone(f, line(109.9, -0.1, E, -0.1, 0, 1), FOOT, EAST_TOP, 64);
}

// ---------- The roof
const PITCH = 2.9, BAY = [2.2, 4.7]; // from bay to bay, and a line between two of them
const HUTS = [[20, 28.4, -74.7, -66.3, 16.1], [15.3, 19, -74, -68.4, 14.4], [88.6, 101.2, -74.8, -66.4, 16.1]], HOUSE = [29.7, 90.5, -11.4, 0.9, 18.9];
function roof(p, f) {
  const [d0, d1, dz] = DOWN;
  for (const [x0, x1, z0, z1] of [[0.1, E - 0.1, dz, -0.2], [0.1, d0, N + 0.1, dz], [d1, E - 0.1, N + 0.1, dz], [UP_AT, E - 0.1, NE + 0.1, N + 0.1], [F0 + 0.1, F1 - 0.1, -0.2, FRONT - 0.1]]) p.prism(rect(x0, x1, z0, z1), FLOOR - 0.3, FLOOR, DECK, DECK);
  const T = 0.3, edge = (x0, x1, z0, z1, y) => p.prism(rect(x0, x1, z0, z1), FLOOR - 0.2, y - 0.02, CONCRETE, COPING); // kept 2 cm inside the walls, or the two would flicker
  edge(0.02, T, N + 0.02, -0.02, TOP); edge(T, IN, N + 0.02, N + T, TOP); edge(IN, UP_AT, N + 0.02, N + T, TOP); edge(IN + 0.02, E - 0.02, NE + 0.02, NE + T - 0.02, TOP); edge(E - T, E - 0.02, NE + T, -0.14, EAST_TOP); edge(T, 8.3, -T, -0.02, TOP);
  edge(F0 + 0.02, F0 + T, 0, FRONT - 0.02, FRONT_TOP); edge(F1 - T, F1 - 0.02, 6.5, FRONT - 0.02, FRONT_TOP); edge(F0 + T, F1 - T, FRONT - T, FRONT - 0.02, FRONT_TOP); edge(109.9, E - T, -T - 0.1, -0.12, EAST_TOP);
  // Lines between the cars: rows of slanting bays, two and two, a lane between them
  const fine = f.fine ?? f, Y = FLOOR + 0.02, free = (x, z) => !HUTS.some(([x0, x1, z0, z1]) => x > x0 - 3 && x < x1 + 3 && z > z0 - 3 && z < z1 + 3);
  for (const z of [-34.7, -49.2, -63.7]) for (const s of [-1, 1]) for (let x = 9; x < 111; x += PITCH) {
    const a = [x, z], b = [x + s * BAY[0], z + s * BAY[1]]; if (!free(...a) || !free(...b)) continue;
    fine.quad(PAINT, [a[0] - 0.06, Y, a[1]], [a[0] + 0.06, Y, a[1]], [b[0] + 0.06, Y, b[1]], [b[0] - 0.06, Y, b[1]], UP);
  }
  for (const x of [18, 38, 60, 80.6, 101]) for (const z of [-22, -42, -56]) { rod(f, [x, FLOOR, z], [x, FLOOR + 3.6, z], 0.07, POLE); p.box(0.9, 0.12, 0.3, POLE, x, FLOOR + 3.6, z); }
  // The way down to the floor below, by the north wall: an opening in the deck behind a low wall
  const end = FLOOR - 2.8, north = N + T;
  p.prism(rect(d0, d1 + 0.2, dz, dz + 0.2), FLOOR, FLOOR + 1, CONCRETE, COPING); p.prism(rect(d1, d1 + 0.2, north, dz), FLOOR, FLOOR + 1, CONCRETE, COPING);
  f.quad(ASPHALT, [d0, FLOOR, dz], [d1, end, dz], [d1, end, north], [d0, FLOOR, north], UP); f.quad(DARK, [d1, end, dz], [d1, end, north], [d1, FLOOR - 0.3, north], [d1, FLOOR - 0.3, dz], [-1, 0, 0]);
  f.quad(CONCRETE, [d0, end, dz], [d1, end, dz], [d1, FLOOR - 0.3, dz], [d0, FLOOR - 0.3, dz], [0, 0, -1]); f.quad(CONCRETE, [d0, end, north], [d1, end, north], [d1, FLOOR, north], [d0, FLOOR, north], [0, 0, 1]);
  for (const [x0, x1, z0, z1, y] of HUTS) {
    const R = rect(x0, x1, z0, z1); p.prism(R, FLOOR, y - 0.02, GREY, ROOF); f.band(R, y - 0.25, y, 0.1, COPING);
    if (y > 15) { const w = onWall(f, edges(R)[2], 0, 71); w.pane(1, w.len - 1, FLOOR + 0.1, FLOOR + 2.4, { d: 0.04, depth: 0.02, n: 4, frame: FRAME, lit: 0.6, blinds: 0 }); p.box(1.6, 0.6, 1.2, WHITE, x1 - 2, y + 0.3, z1 - 1.4); p.box(1.4, 0.8, 2, DARK, x0 + 2, y + 0.4, z0 + 4); }
  }
  // Offices: two floors of glass, a dark roof with a wide rim, a lift house behind; lower grey houses at either end
  const [x0, x1, z0, z1, H] = HOUSE, R = rect(x0, x1, z0, z1);
  edges(R).forEach((e, i) => { const w = onWall(f, e, FLOOR, 81 + i), n = Math.round(w.len / 1.6); w.quad(GREY, 0, w.len, 0, 0.3); for (const y of [0.3, 3.2]) { w.pane(0, w.len, y, y + 2.4, { d: 0, depth: 0.04, n, frame: FRAME, bar: 0.07, lit: 0.3, blinds: 0.15 }); w.quad(GREY, 0, w.len, y + 2.4, y + (y < 1 ? 2.9 : 3)); } });
  flatRoof(p, f, R, H, { up: 0.15, edge: 0.25, coping: WHITE, deck: ROOF, busy: 0 }); p.box(1.2, 0.8, 1.2, DARK, 66.4, H + 0.2, -4.4);
  p.prism(rect(56.5, 64, -17, -11.4), FLOOR, 20.4, GREY, GREY); p.box(2.4, 0.5, 2, WHITE, 60.2, 20.6, -14);
  for (const [a, b, c, d, y] of [[14.2, 27.4, -4.7, 5.8, 16.4], [91.8, 105, -5, 5.4, 16.5], [91.8, 111, -11.6, -5, 16.2]]) {
    const Q = rect(a, b, c, d); edges(Q).forEach((e, i) => { const w = onWall(f, e, FLOOR, 91 + i); w.quad(GREY, 0, w.len, 0, y - FLOOR); w.pane(1, w.len - 1, 0.9, 2.5, { d: 0.05, depth: 0.03, n: Math.max(2, Math.round(w.len / 2)), frame: FRAME, lit: 0.3, blinds: 0.1 }); });
    flatRoof(p, f, Q, y, { up: 0.25, edge: 0.3, coping: WHITE, deck: ROOF, busy: 0 });
  }
  p.prism(rect(14.2, 27.4, -13, -9), FLOOR, FLOOR + 1.3, PLANT, ROOF);
}

function focushuset(p, f) {
  canal(p, f); front(p, f); backs(p, f); roof(p, f); // the stairwells last
  well(p, f, rect(8.3, F0, 0, 6.7), [[line(8.3, 0, 8.3, 6.7, -1, 0), 3], [line(8.3, 6.7, F0, 6.7, 0, 1), 2], [line(F0, 0, F0, 6.7, 1, 0), 3], [line(8.3, 0, F0, 0, 0, -1), 2]], 101);
  well(p, f, rect(F1, 109.9, 0, 6.5), [[line(109.9, 0, 109.9, 6.5, 1, 0), 3], [line(F1, 6.5, 109.9, 6.5, 0, 1), 2], [line(F1, 0, F1, 6.5, -1, 0), 3], [line(F1, 0, 109.9, 0, 0, -1), 2]], 111);
}

const ORIGIN = [1520.5, 1008.5], HEADING = 7.95, C = Math.cos((HEADING * Math.PI) / 180), Sn = Math.sin((HEADING * Math.PI) / 180);
const map = (x, z) => [ORIGIN[0] + x * C + z * Sn, -(ORIGIN[1] - x * Sn + z * C)]; // x east, y north, as ../roof-cars.js has them

const [O, B] = [map(0, 0), map(...BAY)], LEN = Math.hypot(...BAY);
const row = (z, side, spots) => ({ top: FLOOR, way: [(B[0] - O[0]) / LEN, (B[1] - O[1]) / LEN], cars: spots.map((k) => map(9 + (k + 0.5) * PITCH + (side * BAY[0]) / 2, z + (side * BAY[1]) / 2)) }); // in the bays number `k` of the row that has its middle line at z
/** The cars on the deck in the photo, five in the sun and eight in the shade of the offices, for ../roof-cars.js. `top`: how high the deck lies in the game. */
export const CARS = [row(-49.2, -1, [2]), row(-34.7, 1, [0, 2, 12, 15]), { ...row(0, 0, []), cars: [35, 37.9, 40.8, 46.6, 66.9, 69.8, 72.7, 81.4].map((x) => map(x, -17.6)) }];

// The footbridge from the trade fair over the brook and Åvägen: x along it to the east, z south. Its roof is measured, [x, y]: it lies lowest over the bank.
const SPAN = 59.6, HALF = 4.65, TOPS = [[-0.4, 11.5], [21.4, 9.4], [SPAN, 10.5]], DEEP = 3.7, LEGS = [[20.8, -3.4], [20.8, 3.4], [42.2, -3.4], [41.1, 3.4]].map(([x, z]) => rect(x - 0.4, x + 0.4, z - 0.4, z + 0.4)); // on the bank and on the quay
const topAt = (x) => { const i = x < TOPS[1][0] ? 0 : 1, [[x0, y0], [x1, y1]] = [TOPS[i], TOPS[i + 1]]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); };
function footbridge(p, f) {
  const n = 20, xs = [...new Set([...range(n + 1).map((i) => TOPS[0][0] + ((SPAN - TOPS[0][0]) * i) / n), TOPS[1][0]])].sort((a, b) => a - b), fine = f.fine ?? f;
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], b = xs[i + 1], ya = topAt(a), yb = topAt(b), strip = (part, hex, z, from, to, out) => part.quad(hex, [a, ya - from, z], [b, yb - from, z], [b, yb - to, z], [a, ya - to, z], [0, 0, out]);
    for (const s of [-1, 1]) {
      const z = s * HALF, e = z + s * 0.12;
      strip(f, SHEET, z, DEEP - 0.45, 2.75, s); strip(f, SHEET, z, 0.8, 0.2, s); strip(f, i % 4 === 1 ? LIT : GLASS, z, 2.75, 0.8, s);
      strip(f, STEEL, e, DEEP, DEEP - 0.45, s); strip(f, STEEL, e, 0.2, 0, s); // the beam that carries it, and the edge of its roof
      f.quad(STEEL, [a, ya - DEEP + 0.45, z], [b, yb - DEEP + 0.45, z], [b, yb - DEEP + 0.45, e], [a, ya - DEEP + 0.45, e], UP); f.quad(STEEL, [a, ya - 0.2, z], [b, yb - 0.2, z], [b, yb - 0.2, e], [a, ya - 0.2, e], [0, -1, 0]);
      for (const x of [a, (a + b) / 2]) { const y = topAt(x); fine.quad(FRAME, [x - 0.05, y - 2.75, z + s * 0.02], [x + 0.05, y - 2.75, z + s * 0.02], [x + 0.05, y - 0.8, z + s * 0.02], [x - 0.05, y - 0.8, z + s * 0.02], [0, 0, s]); }
    }
    const H = HALF + 0.12, SEAM = 1.7; // a seam runs along the roof, two thirds from its northern edge
    f.quad(ROOF, [a, ya, -H], [b, yb, -H], [b, yb, SEAM], [a, ya, SEAM], UP); f.quad(GREY, [a, ya, SEAM], [b, yb, SEAM], [b, yb, H], [a, ya, H], UP); f.quad(PLANT, [a, ya - DEEP, -H], [b, yb - DEEP, -H], [b, yb - DEEP, H], [a, ya - DEEP, H], [0, -1, 0]);
  }
  for (const ring of LEGS) p.prism(ring, -3, topAt(ring[0][0]) - DEEP + 0.1, CONCRETE, CONCRETE);
}

const beside = [LOW, HALL, ...TOWERS.map(([z0, z1]) => rect(-4.4, 0, z0, z1)), ...POSTS, ...PILLARS];
export default [
  { name: 'Focushuset', at: [1559, 968], gone: [[1638, 956]], origin: ORIGIN, heading: HEADING, door: [60, 11], sea: SEA, fine: true, build: focushuset, open: true, unplanted: true,
    solids: [rect(0, E, N, 0), rect(0, E, NE, N), rect(8.3, 109.9, 0, BACK), rect(8.3, F0, BACK, 6.7), rect(F1, 109.9, BACK, 6.5), rect(F0, F0 + 0.25, BACK, FRONT), rect(F1 - 0.25, F1, BACK, FRONT), rect(E, E + 0.9, -65.2, -46.5), ...beside],
    roofs: [{ ring: rect(F0, F1, BACK, FRONT), under: 3.05, top: FRONT_TOP }, { ring: PORCH, under: HEAD, top: 7.7 }] },
  { name: 'Footbridge from the trade fair to Focushuset', at: [1486, 942], origin: [1452.4, 948.8], heading: 10.87, door: [30, 0], sea: SEA, fine: true, build: footbridge, open: true, gates: false,
    solids: LEGS, roofs: [{ ring: rect(0, SPAN, -HALF, HALF), under: 5.7, top: 11.5 }] },
];
