// Majvallen, the sports ground between Majorna and Slottsskogen: the club house with the score hut, two kiosks, the changing house by the tennis court and the hall for boules.
// Outlines from the map, what the map lacks from the air photo of 2025, materials and parts from the city museum's report of 2018 (docs/reference/majvallen.md).
// Guesses: heights to about half a metre, everything on the backs, how many windows the hall has, what is behind the glass. The signs and the score board carry no names.
import { paint } from '../../core/landmark-kit.js';
import { at, boarded, edges, rect, threshold, wall } from './facade.js';

const RED = paint('#a2453b', 0), RED_SHADE = paint('#83352d', 0), WHITE = paint('#e4e3dc', 0), YELLOW = paint('#d8d694', 0), YELLOW_SHADE = paint('#c3c181', 0), FOOT = paint('#a9a69e', 'concrete');
const BLACK = paint('#33363a', 'copper'), FELT = paint('#5b5f61', 'roofing'), GREY_WOOD = paint('#857d70', 'wood'), GREY_SHADE = paint('#6b645a', 0), DOOR = paint('#4a302a', 'wood'), STEEL = paint('#80868a', 0), IRON = paint('#3c4043', 0);
const PANEL = paint('#c3c1ba', 0), BAND = paint('#6f6c66', 0), BROWN = paint('#574437', 'wood'), OCHRE = paint('#c99a34', 0), BLUE = paint('#2f5f9e', 0), BLUE_SHADE = paint('#264e84', 0), PICKET = paint('#8a8362', 0), NIGHT = paint('#1f2326', 0);
const white = { frame: WHITE, bar: WHITE }, closed = (hex, bar = WHITE) => ({ frame: WHITE, bar, door: true, glass: hex, bars: [0, 1] });

/** A roof of two slopes over x0..x1, z0..z1, its ridge along x. `under` = the colour of its gables and underside. */
function ridged(f, x0, x1, z0, z1, y0, y1, hex, under) {
  const m = (z0 + z1) / 2, a = [x0, y1, m], b = [x1, y1, m], c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [x, y0, z]);
  f.quad(hex, c[0], c[1], b, a, [0, 1, -0.3]); f.quad(hex, c[3], c[2], b, a, [0, 1, 0.3]);
  f.tri(under, c[0], c[3], a, [-1, 0, 0]); f.tri(under, c[1], c[2], b, [1, 0, 0]);
  f.quad(under, ...c, [0, -1, 0]);
}
/** A handrail of `hex` on posts from a to b, [x, y, z] of its foot, with two level boards. */
function railing(p, a, b, hex) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.6)), P = (t, y) => a.map((v, i) => v + (b[i] - v) * t + (i === 1 ? y : 0));
  for (const y of [0.35, 0.65, 0.95]) p.limb(P(0, y), P(1, y), 0.055, 0.055, hex, 4);
  for (let i = 0; i <= n; i++) p.limb(P(i / n, 0), P(i / n, 0.98), 0.04, 0.04, hex, 4);
}

// ---- the club house: +x to the tram, +z to the pitch
const STAIRS = 5.2; // where the stairs meet the ground
function club(p, f, drop, ground) {
  const ring = rect(-12.55, 12.55, -8.64, 0), floor = 1.5, top = 4.15, E = edges(ring);
  f.walls(ring, -drop, floor, WHITE);
  f.walls(ring, floor, top, RED);
  const w = (t, wide = 1) => [t, wide, floor + 0.95, 1.15, white], door = (t) => [t, 1, floor + 0.03, 2.05, closed(WHITE)];
  // The front seen from the pitch, left to right from the score hut to the tram. At the tram end the slope reaches up to the windows, which are lower there.
  const holes = [[2.5, 7, 12, 17, 22].map((t) => w(t)), [2.6, 6].map((t) => [t, 1, floor + 1.35, 0.75, white]), [w(2.2), w(4.4), w(5.9), door(7.6), w(10.6, 1.5), w(13.6, 1.5), w(17.2), w(20.8)].map(([t, ...o]) => [25.1 - t, ...o]), [w(4.3)]];
  E.forEach((e, i) => boarded(f, e, floor, top, RED_SHADE, holes[i]));
  f.band(ring, top - 0.12, top + 0.02, 0.32, WHITE); f.hip(-13, 13, -9.1, 0.45, top + 0.02, top + 1.05, BLACK, { over: 0, end: 4.6 });
  f.quad(WHITE, ...rect(-13, 13, -9.1, 0.45).map(([x, z]) => [x, top + 0.02, z]), [0, -1, 0]);
  // Veranda of bare wood behind red rails, a ramp up to it from the west and broad stairs down to the asphalt.
  const deck = floor - 0.05, z1 = 2.1;
  p.box(11.4, 0.14, z1, GREY_WOOD, -3, deck - 0.07, z1 / 2);
  for (let x = -8.6; x < 3; x += 2.2) { const g = Math.min(deck, ground(x, z1)) - 0.1; if (deck - g > 0.2) p.box(0.14, deck - g, 0.14, GREY_WOOD, x, (deck + g) / 2, z1 - 0.1); }
  const low = Math.min(deck, ground(8, 1.2) + 0.05);
  const ramp = (z, d) => [[2.7, deck + d, z], [8, low + d, z]], [a, b] = ramp(0.6, 0), [d, c] = ramp(z1, 0), [a2, b2] = ramp(0.6, -0.14), [d2, c2] = ramp(z1, -0.14);
  f.quad(GREY_WOOD, a, b, c, d, [0, 1, 0]); f.quad(GREY_WOOD, a2, b2, c2, d2, [0, -1, 0]); f.quad(GREY_WOOD, d, c, c2, d2, [0, 0, 1]); f.quad(GREY_WOOD, a, b, b2, a2, [0, 0, -1]);
  for (const x of [4.4, 6.1]) { const t = deck + ((x - 2.7) / 5.3) * (low - deck) - 0.1, g = ground(x, z1) - 0.1; if (t > g) p.box(0.14, t - g, 0.14, GREY_WOOD, x, (t + g) / 2, z1 - 0.1); }
  railing(p, [2.7, deck, z1], [8, low, z1], RED);
  railing(p, [-3.2, deck, z1 - 0.06], [2.7, deck, z1 - 0.06], RED); railing(p, [-8.7, deck, 0.1], [-8.7, deck, z1 - 0.06], RED);
  for (let z = z1, y = deck - 0.19; z < STAIRS; z += 0.28, y -= 0.19) { const g = Math.min(ground(-8.6, z + 0.28), ground(-3.4, z + 0.28)) - 0.1; if (y > g) p.box(5.2, y - g, 0.28, GREY_WOOD, -6, (y + g) / 2, z + 0.14); }

  // The score hut stands on steel beams: red sheet, one window to the west, the score board and blank signs towards the pitch.
  const x0 = -18.8, x1 = -11.3, z0 = 0.8, front = 4.2, y0 = 0, eaves = 2.2, hut = rect(x0, x1, z0, front), H = edges(hut);
  for (const x of [x0 + 0.5, (x0 + x1) / 2, x1 - 0.5]) for (const z of [z0 + 0.3, front - 0.3]) { const g = ground(x, z) - 0.3; if (g < y0) p.box(0.3, y0 - g, 0.3, FOOT, x, (y0 + g) / 2, z); }
  f.walls(hut, y0, eaves, RED); f.quad(IRON, ...hut.map(([x, z]) => [x, y0, z]), [0, -1, 0]);
  H.forEach((e, i) => boarded(f, e, y0, eaves, RED_SHADE, i === 1 ? [[1.7, 0.75, y0 + 1, 0.9, white]] : []));
  ridged(f, x0 - 0.3, x1 + 0.3, z0 - 0.35, front + 0.35, eaves, eaves + 0.55, BLACK, RED);
  const sign = (t, w, h, y, hex) => f.block(...at(H[2], t), ...H[2].n, w, y, y + h, 0.09, hex);
  sign(2.3, 1.9, 1.15, 0.85, NIGHT); for (const [t, y, digits] of [[1.75, 1.45, 1], [2.55, 1.45, 1], [2.15, 1.05, 2]]) for (let i = 0; i < digits; i++) f.block(...at(H[2], t + i * 0.3), ...H[2].n, 0.18, y, y + 0.32, 0.1, OCHRE);
  sign(2.4, 1.3, 0.6, 0.15, WHITE); sign(4.1, 1.1, 1.3, 0.6, WHITE); for (let i = 0; i < 3; i++) f.block(...at(H[2], 4.1), ...H[2].n, 0.9, 0.7 + i * 0.4, 0.95 + i * 0.4, 0.1, [BLUE, OCHRE, RED][i]); sign(5.3, 0.9, 0.5, 0.75, WHITE);
}

// ---- two red log huts end to end, a turnstile and the grey store: +x to the north, +z to the asphalt
const GATE = [8.7, 4.1], STORE = (([x, z]) => { const c = Math.cos(0.69), s = Math.sin(0.69), r = 1.4; return [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]); })([-24.95, 9.67]);
function kiosks(p, f, drop, ground) {
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -2.75 : 0.06, x1 = s < 0 ? -0.06 : 2.6, end = s < 0 ? x0 : x1, ring = rect(x0, x1, -1.1, 1.1), corners = ring.map((v) => ground(...v)), base = Math.max(...corners) - 0.05, top = base + (s < 0 ? 2.05 : 1.95), ridge = top + 0.62, outer = s < 0 ? 3 : 1; // outer = the wall of the gable away from the other hut
    for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [-0.9, 0.9]) { const g = ground(x, z) - 0.2; if (g < base) p.box(0.35, base - g, 0.35, FOOT, x, (base + g) / 2, z); }
    f.walls(ring, base, top, RED); f.quad(IRON, ...ring.map(([x, z]) => [x, base, z]), [0, -1, 0]);
    for (const [i, e] of edges(ring).entries()) {
      const holes = i % 2 === 0 ? [[e.len / 2, 0.99, 0.83, 1.82]] : i === outer ? [[0.55, 0.65, 0.65, 1.9], [1.52, 1, 0, 1.98]] : []; // middle, width, and from where to where up
      for (let h = 0.16; h < top - base; h += 0.16) { // the seams between the logs, broken by windows and doors
        let from = 0;
        for (const [m, w] of [...holes.filter((o) => h > o[2] - 0.02 && h < o[3]), [e.len, 0]]) { const to = m - w / 2; if (to > from) f.block(...at(e, (from + to) / 2), ...e.n, to - from, base + h, base + h + 0.02, 0.02, RED_SHADE); from = m + w / 2; }
      }
      if (i % 2 === 0) f.window(...at(e, e.len / 2), ...e.n, base + 0.95, 0.75, 0.75, { ...white, fw: 0.12, out: 0.06, bars: i ? [0, 0] : [3, 0] });
      for (const t of [0.05, e.len - 0.05]) f.block(...at(e, t), ...e.n, 0.16, base, top, 0.05, WHITE);
    }
    const g = edges(ring)[outer], u = (d) => at(g, 1.1 + d); // the outer gable: a red door in white, beside it a tall window
    f.window(...u(0.42), ...g.n, base + 0.03, 0.8, 1.85, { ...closed(RED, RED_SHADE), fw: 0.1, out: 0.06 }); if (threshold(p, ...u(0.42), ...g.n, 0.8) < base - 0.25) p.steps(...u(0.42), ...g.n, 1.1, base + 0.02, 0.5); f.window(...u(-0.55), ...g.n, base + 0.75, 0.45, 1.05, { ...white, fw: 0.1, out: 0.06 });
    // Black felt, white barge boards; over the door the roof stands out on two posts.
    const o0 = s < 0 ? x0 - 0.75 : x0, o1 = s < 0 ? x1 : x1 + 0.6, out = s < 0 ? o0 : o1;
    for (const [x, n] of [[end, s], [s < 0 ? x1 - 0.03 : x0 + 0.03, -s]]) f.tri(RED, [x, top, -1.1], [x, top, 1.1], [x, ridge, 0], [n, 0, 0]);
    for (const q of [-1, 1]) {
      const A = [o0, top - 0.14, q * 1.38], B = [o1, top - 0.14, q * 1.38], C = [o1, ridge, 0], D = [o0, ridge, 0], lift = ([x, y, z]) => [x, y + 0.07, z];
      f.quad(FELT, ...[A, B, C, D].map(lift), [0, 1, q * 0.5]); f.quad(WHITE, A, B, C, D, [0, -1, -q * 0.5]); f.quad(WHITE, A, B, lift(B), lift(A), [0, 0, q]);
      for (const [x, n] of [[o0, -1], [o1, 1]]) f.quad(WHITE, [x, top - 0.26, q * 1.38], [x, ridge - 0.12, 0], [x, ridge + 0.07, 0], [x, top - 0.07, q * 1.38], [n, 0, 0]);
      const post = Math.min(base, ground(out - s * 0.1, q * 1.02)) - 0.05; p.box(0.09, top - post, 0.09, WHITE, out - s * 0.1, (top + post) / 2, q * 1.02);
    }
  }
  // The turnstile, higher than a person: a cage of steel bars round a post with four combs.
  const [gx, gz] = GATE, g = ground(gx, gz);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.62 + i * 0.095); p.limb([gx + Math.cos(a) * 0.85, g - 0.1, gz + Math.sin(a) * 0.85], [gx + Math.cos(a) * 0.85, g + 2.2, gz + Math.sin(a) * 0.85], 0.03, 0.03, STEEL, 4); }
  p.cyl(0.95, 0.95, 0.08, 16, STEEL, gx, g + 2.24, gz); p.cyl(0.07, 0.07, 2.3, 8, STEEL, gx, g + 1.1, gz);
  for (let i = 0; i < 4; i++) { const a = 0.4 + (i * Math.PI) / 2; for (let k = 0; k < 9; k++) p.limb([gx, g + 0.3 + k * 0.21, gz], [gx + Math.cos(a) * 0.74, g + 0.3 + k * 0.21, gz + Math.sin(a) * 0.74], 0.022, 0.022, STEEL, 4); }
  for (const z of [gz - 1.4, gz - 1.05, gz + 1.05]) p.box(0.1, 2.3, 0.1, STEEL, gx, g + 1.05, z);
  // The store for bins below the club house: grey laths on a frame, open above them under a lattice.
  const base = Math.min(...STORE.map((v) => ground(...v))), top = base + 2.7;
  f.walls(p.grow(STORE, -0.08), base - 0.2, top - 0.5, GREY_SHADE); f.band(STORE, top - 0.14, top, 0.05, GREY_WOOD);
  for (const e of edges(STORE)) for (let t = 0.09; t < e.len; t += 0.18) f.block(...at(e, t, -0.02), ...e.n, 0.13, base - 0.1, top, 0.035, GREY_WOOD);
  const [a, b, c, d] = STORE.map(([x, z]) => [x, top - 0.05, z]), mix = (u, v, t) => u.map((q, i) => q + (v[i] - q) * t);
  for (let i = 1; i < 7; i++) { p.limb(mix(a, b, i / 7), mix(d, c, i / 7), 0.035, 0.035, GREY_WOOD, 4); p.limb(mix(a, d, i / 7), mix(b, c, i / 7), 0.035, 0.035, GREY_WOOD, 4); }
}

// ---- the changing house: +x to the south, +z to the pitch
const COURT = { x: -12.9, x0: -33.6, z: 2.95, z0: -32 }, BOX = rect(-9.4, -7, -25.4, -13.2);
function changing(p, f, drop, ground) {
  const ring = [[-10.4, 0], [10.4, 0], [10.4, -6.65], [-6.6, -6.65], [-6.6, -8.75], [-10.4, -8.75]], foot = 0.28, y = (x, z) => 3.15 + z * 0.085, over = [[-10.75, 0.55], [10.75, 0.55], [10.75, -6.85], [-6.35, -6.85], [-6.35, -8.95], [-10.75, -8.95]];
  f.walls(ring, -drop, foot, WHITE);
  const E = edges(ring), W = [1.4, 5.6, 7.2, 8.8, 12.4, 14, 15.6, 19.6], D = [3.6, 10.6, 17.6];
  for (const e of E) wall(f, e, foot, y, YELLOW);
  boarded(f, E[0], foot, 3.12, YELLOW_SHADE, [...W.map((t) => [t, 0.62, 1.35, 0.95, { ...white, frame: STEEL }]), ...D.map((t) => [t, 0.9, foot + 0.02, 2, closed(DOOR, DOOR)])]);
  boarded(f, E[1], foot, 2.5, YELLOW_SHADE); boarded(f, E[2], foot, 2.5, YELLOW_SHADE, [3, 7, 11, 15].map((t) => [t, 0.8, 1.5, 0.6, white]));
  for (const e of [E[3], E[4], E[5]]) boarded(f, e, foot, 2.35, YELLOW_SHADE);
  // The roof slopes one way, up towards the pitch: black felt with a white edge.
  const top = ([a, c]) => [a, y(a, c) + 0.2, c], low = ([a, c]) => [a, y(a, c) + 0.02, c];
  for (const q of [rect(-10.75, 10.75, -6.85, 0.55), rect(-10.75, -6.35, -8.95, -6.85)]) { f.quad(FELT, ...q.map(top), [0, 1, 0]); f.quad(WHITE, ...q.map(low), [0, -1, 0]); }
  for (const e of edges(over)) f.quad(WHITE, low(e.a), low(e.b), top(e.b), top(e.a), [e.n[0], 0, e.n[1]]);
  p.box(0.5, 0.5, 0.5, FELT, -8.4, 3, -5.6); p.box(0.4, 0.35, 0.4, FELT, 5.5, 3.1, -3.5);
  // A small wooden step with a rail before each door.
  for (const t of D) { const a = -10.4 + t, g = ground(a, 0.6); p.box(1.2, 0.12, 0.75, GREY_WOOD, a, foot - 0.06, 0.4); p.box(1.2, 0.1, 0.35, GREY_WOOD, a, (foot + g) / 2 - 0.05, 0.95); for (const z of [0.12, 0.72]) p.box(0.06, 1.25, 0.06, GREY_WOOD, a - 0.55, foot + 0.4, z); p.box(0.05, 0.08, 0.7, GREY_WOOD, a - 0.55, foot + 0.98, 0.42); }
  // Unpainted pickets on two sides of the tennis court, lower than its mesh; behind the court two blue containers.
  const pickets = (a, b) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
    for (let t = 0.09; t < len; t += 0.17) {
      const [x, z] = [a[0] + ux * t, a[1] + uz * t], h = ground(x, z), P = (o, y) => [x + ux * o, h + y, z + uz * o];
      for (const s of [-1, 1]) f.quad(PICKET, P(-0.06, 0.06), P(0.06, 0.06), P(0.06, 1.65), P(-0.06, 1.65), [-uz * s, 0, ux * s]);
    }
  };
  pickets([COURT.x0, COURT.z], [COURT.x, COURT.z]); pickets([COURT.x, COURT.z], [COURT.x, COURT.z0]);
  for (const [z0, z1] of [[-25.4, -19.35], [-19.25, -13.2]]) { const c = rect(-9.4, -7, z0, z1), g = Math.min(...c.map((v) => ground(...v))); p.prism(c, g - 0.3, g + 2.6, BLUE, BLUE); for (const e of edges(c)) for (let t = 0.2; t < e.len; t += 0.4) f.block(...at(e, t), ...e.n, 0.16, g + 0.12, g + 2.48, 0.04, BLUE_SHADE); }
}

// ---- the hall for boules: +x to the west, +z to the pitch
const EDGE = [[-22, 5.25], [14.93, 8.17]], edgeAt = (x) => 5.25 + ((x + 22) * 2.92) / 36.93, GLASS = 3.1;
// The eight floodlights round the pitch, where the air photo shows them: four by the hall's side, then four by the street.
const MASTS = [[12.9, 15.6], [-24.9, 12.5], [46.8, 18.1], [-59.9, 9.5], [41.0, 89.2], [6.4, 86.2], [-30.9, 83.5], [-65.9, 81.0]], LAMP = paint('#d9dee0', 0);
function hall(p, f, drop, ground) {
  const main = [[-20.37, 0], [20.37, 0], [20.37, -17.05], [-20.37, -17.05]], TOP = 7.6, STEP = 0.76, E = edges(main), low = -4;
  f.walls(main, low, TOP, PANEL); p.prism(main, TOP - 0.1, TOP, PANEL, FELT); f.band(main, TOP - 0.12, TOP + 0.14, 0.06, WHITE);
  for (const e of E) for (let y = TOP - STEP; y > -1; y -= STEP) f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + 0.13, 0.015, BAND);
  // Narrow windows between the bands, one step up, one step down.
  const pane = { frame: IRON, bar: IRON, fw: 0.03, out: 0.03, depth: 0.05, bars: [0, 0] };
  for (let i = 0; i < 17; i++) { const row = [2, 3, 2, 1][i % 4]; if (i !== 8) f.window(-18.6 + i * 2.3, 0, 0, 1, TOP - row * STEP + 0.14, 2.1, STEP - 0.16, pane); }
  const west = E[1], port = ground(21, -3); f.window(...at(west, 3), ...west.n, port + 0.05, 1.8, 2.5, { frame: BROWN, bar: BROWN, glass: BROWN, fw: 0.08, bars: [1, 0] });
  f.window(...at(west, 2.6), ...west.n, TOP - 2 * STEP + 0.14, 1.6, STEP - 0.16, pane);

  // The low part in brown boards, to the pitch and round the east end. Its roof falls from west to east and runs out over the stand.
  const roof = (x) => 4.35 + (x - 15) * 0.021, floor = 1.65, wing = [[-27, 2.23], [-21.7, 2.73], [-20.37, 2.2], [-20.37, -17.05], [-3.8, -17.05], [-3.8, -19.4], [-25.35, -19.4]];
  const room = [[-21.7, edgeAt(-21.7) - GLASS], [14.6, edgeAt(14.6) - GLASS], [14.6, 0], [-21.7, 0]], face = edges(room)[0];
  const y1 = (x) => roof(x) - 0.12;
  for (const e of [...edges(wing), ...edges(room)]) wall(f, e, -1, y1, BROWN);
  const plate = [...EDGE, [15.08, 0], [-20.4, 0], [-20.4, -17], [-3.8, -17], [-3.8, -19.4], [-25.35, -19.4], [-27, 2.23], [-21.7, 2.73]], P = (d) => ([x, z]) => [x, roof(x) + d, z];
  for (const q of [[0, 1, 2, 3], [9, 0, 3, 8], [8, 3, 4, 7], [7, 4, 5, 6]]) { const c = q.map((i) => plate[i]); f.quad(FELT, ...c.map(P(0.12)), [0, 1, 0]); f.quad(BROWN, ...c.map(P(-0.1)), [0, -1, 0]); }
  for (const e of edges(plate)) f.quad(BAND, P(-0.1)(e.a), P(-0.1)(e.b), P(0.12)(e.b), P(0.12)(e.a), [e.n[0], 0, e.n[1]]);
  // To the pitch: glass from the floor up in the middle; west of it boards under a strip of small windows and ochre sheet.
  const out = (t) => at(face, t, 0), high = (t) => roof(out(t)[0]) - 0.25;
  for (let i = 0; i < 10; i++) { const t = 3.6 + i * 2.05; f.window(...out(t), ...face.n, floor + 0.05, 1.98, high(t) - floor - 0.1, { ...pane, fw: 0.06, bars: [1, 1] }); }
  for (let i = 0; i < 10; i++) { const t = 25.2 + i * 1.12; if (i % 3 === 1) f.block(...out(t), ...face.n, 1.05, high(t) - 0.55, high(t), 0.03, OCHRE); else f.window(...out(t), ...face.n, high(t) - 0.55, 1.05, 0.55, pane); }
  f.window(...out(1.3), ...face.n, high(1.3) - 0.55, 1.6, 0.55, pane);
  const e = edges(wing).find((q) => q.n[0] < -0.9); for (let i = 0; i < 7; i++) { const [x, z] = at(e, 2.4 + i * 2.8); if (ground(x - 1, z) < roof(x) - 1.2) (i % 3 === 1 ? f.block(x, z, ...e.n, 2, roof(x) - 0.8, roof(x) - 0.25, 0.03, OCHRE) : f.window(x, z, ...e.n, roof(x) - 0.8, 2, 0.55, pane)); }
  // The stand: three broad steps of concrete down to the pitch, and slanting brown posts under the edge of the roof.
  for (let i = 0; i < 4; i++) {
    const o = -GLASS + 0.05 + i * 0.85, Q = (x, d) => [x + face.n[0] * d, edgeAt(x) + face.n[1] * d], ring = [Q(-21.6, o - (i ? 0 : 0.3)), Q(14.5, o - (i ? 0 : 0.3)), Q(14.5, o + 0.9), Q(-21.6, o + 0.9)];
    p.prism(ring, -1.2, floor - i * 0.42, FOOT, FOOT);
  }
  MASTS.forEach(([x, z], i) => {
    const g = ground(x, z), s = i < 4 ? 1 : -1; p.cyl(0.09, 0.17, 15.3, 8, STEEL, x, g + 7.4, z); p.box(2.6, 0.1, 0.1, STEEL, x, g + 15, z);
    for (const d of [-1.05, 0, 1.05]) { p.box(0.7, 0.42, 0.28, STEEL, x + d, g + 14.85, z + s * 0.2); p.box(0.6, 0.05, 0.3, LAMP, x + d, g + 14.62, z + s * 0.24); }
  });
  for (let i = 0; i <= 9; i++) { const x = -21 + i * 3.9, z = edgeAt(x); p.limb([x, floor - 0.05, z - GLASS + 0.7], [x, roof(x) - 0.1, z - 0.5], 0.09, 0.09, BROWN, 4); }
}

export default [
  { name: 'Majvallen, klubbhuset', at: [-1914.7, 2011.2], also: [[-1898.2, 2011.1]], origin: [-1912.95, 2007.25], heading: 155.8, door: [-6, 2.5], build: club, solids: [rect(-8.7, 8, 0, 2.1), rect(-8.6, -3.4, 2.1, STAIRS)] },
  { name: 'Majvallen, kioskerna', at: [-1908, 1999.5], open: true, origin: [-1912.9, 1969], heading: 78.3, door: [0, 1.5], build: kiosks, solids: [rect(-3.5, 3.2, -1.2, 1.2), rect(GATE[0] - 0.9, GATE[0] + 0.9, GATE[1] - 1.45, GATE[1] + 1.1), STORE] },
  { name: 'Majvallen, omklädningshuset', at: [-1722.5, 1942.5], origin: [-1725.95, 1942.9], heading: -79.2, door: [0, 1.2], build: changing, solids: [BOX], fences: [rect(COURT.x0, COURT.x, COURT.z - 0.1, COURT.z + 0.1), rect(COURT.x - 0.1, COURT.x + 0.1, COURT.z0, COURT.z)] },
  { name: 'Majvallen, boulehallen', at: [-1820, 2023], also: [[-1799.5, 2015]], origin: [-1822.65, 2014.65], heading: 195.25, door: [0, 8.5], build: hall, solids: [[...EDGE, [14.93, 0], [-22, 0]], ...MASTS.map(([x, z]) => rect(x - 0.2, x + 0.2, z - 0.2, z + 0.2))] },
];
