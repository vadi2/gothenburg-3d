// Nya Betlehemskyrkan on Vasagatan (Johannes Olivegren, 1963-66): a church, flats, offices and shops in one block of dark red brick round a yard, under copper. A round window of concrete, 5.8 m wide,
// over five panes of coloured glass and an entrance of oak; the other windows sit in groups, drawn back to different depths, a row of small ones runs below the eaves.
// The front and the south-east corner: photographs in the city museum's "Moderna Göteborg: Centrum" (p. 226) and in the city's study of the square (2012). Outline: the game's own map. Eaves: the city's base map. Roof: aerial photo of 2025.
// Guesses: how the windows go on along the side streets, everything towards the yard. See docs/reference/schillerska.md.
// Local frame: x along Vasagatan to the east, z south (the street front looks that way). Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { along, field, ledge, UP } from './boards.js';
import { at, edges, threshold } from './facade.js';
import { counter } from './haga-dragonen.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#725248', 'brick'), COPPER = paint('#8cc3ab', 'copper'), RIM = paint('#6fa58f', 0), METAL = paint('#4a4642', 0), SLAT = paint('#5d5954', 0), CONCRETE = paint('#a9a8a3', 'smooth'), BLACK = paint('#26272a', 0), OAK = paint('#8a5a32', 'wood'), LETTER = paint('#eceae2', 0);
const GLASS = paint('#53646e', 'pane'), STAINED = paint('#3f4f77', 'pane'), SHOP = paint('#3a464c', 'paneLit'), PALE = paint('#cfd4d3', 0), DECK = paint('#77756f', 'roofing');
const SEA = 12.6, Y = (s) => s - SEA, EAVE = Y(30.1), TOP = Y(33.1), IN = Y(30.9);
const RING = [[-15.2, -42.9], [-15.2, -15.3], [-7.4, -15.3], [-3.5, -19], [7.4, -19.2], [11.4, -15.3], [18.9, -15.4], [18.9, -43.2], [33.2, -43.2], [33.2, -0.4], [31.6, 1.4], [-28.2, 1.4], [-29.9, -0.3], [-29.9, -42.6]];
const E = edges(RING), wallTo = (x, z) => E.filter((e) => e.n[0] * x + e.n[1] * z > 0.98).sort((a, b) => b.len - a.len)[0];
const SOUTH = wallTo(0, 1), EAST = wallTo(1, 0), WEST = wallTo(-1, 0), MID = 1.7; // the middle of the front, where the round window sits
const SHOPS = [9.5, 15.5, 21, 26.6, -11.5], AWNING = paint('#4f6f86', 0); // the shops' windows; a door stands west of each
const s = (x) => Math.abs(x - SOUTH.a[0]); // metres along the front of the point x
const win = { frame: METAL, bar: METAL, glass: GLASS, fw: 0.07, out: 0.02, depth: 0.3, bars: [0, 1], lit: 0.3 };
const ROWS = [[17.2, 1.5, 0], [19.6, 2.4, 1], [23.6, 1.5, 0], [26, 2.1, 1]]; // sill, height, bars across: tall and low windows take turns

function build(p, f, drop) {
  const foot = -drop;
  f.walls(RING, foot, EAVE, BRICK);
  const column = (e, t, w = 1.15, depth = 0.4, rows = ROWS) => rows.forEach(([y, h, bar]) => f.window(...at(e, t), ...e.n, Y(y), w, h, { ...win, depth, bars: [0, bar] }));
  const small = (e, from, to) => { const n = Math.round((to - from) / 2.6); for (let i = 0; i <= n; i++) f.window(...at(e, from + ((to - from) * i) / n), ...e.n, Y(28.55), 0.95, 0.95, { ...win, depth: 0.12, bars: [0, 0] }); };

  // Vasagatan: five deep windows abreast at either end, two flat ones nearer the middle, and in the middle nothing but brick, the rose and the five panes.
  for (const k of [-1, 1]) {
    for (const x of [17.6, 19.8, 22, 24.2, 26.4]) column(SOUTH, s(MID + k * x), 1.2, 0.5);
    for (const x of [11.6, 13.3]) column(SOUTH, s(MID + k * x), 1, 0.08);
  }
  small(SOUTH, 2.2, SOUTH.len - 2.2);
  rose(f, MID, 1.4, Y(22.4), 2.9);
  for (const [x, w] of [[-3.6, 1.25], [-1.5, 0.65], [0, 1.2], [1.6, 0.65], [3.5, 1.2]]) f.window(MID + x, 1.4, 0, 1, Y(17.3), w, 1.3, { ...win, glass: STAINED, bar: CONCRETE, frame: CONCRETE, depth: 0.1, bars: [Math.round(w * 4), 4], thick: 0.04 });

  // The entrance: a wide opening under a dark board, doors of oak with small square panes.
  const P = along(SOUTH), a = s(MID) - 4.45, b = s(MID) + 4.45, head = Y(15.7), sill = threshold(p, MID, 1.4, 0, 1, 8.9);
  f.window(MID, 1.4, 0, 1, sill, 8.9, head - sill, { frame: BRICK, fw: 0.02, out: 0.01, depth: 1.5, glass: OAK, door: true, bars: [0, 0], handle: false });
  for (const u of [-3.6, -2.5, 2.5, 3.6]) for (const c of [-0.17, 0.17]) for (const y of [13.15, 13.5, 13.85, 14.75]) field(f, P, paint('#e3c47a', 0), s(MID + u + c) - 0.09, s(MID + u + c) + 0.09, Y(y), Y(y) + 0.2, -1.42);
  ledge(f, P, BLACK, a - 0.15, b + 0.15, head, head + 0.95, 0.5); field(f, P, BLACK, a, b, head, head + 0.95, 0.51);
  capitals(f, (u, v, d) => P(s(MID) + (SOUTH.a[0] < SOUTH.b[0] ? u : -u), head + 0.26 + v, 0.52 + d), 'BETLEHEMSKYRKAN', 0.07, 0.04, LETTER);

  // Shops on both sides and round the corner in the east; the western ones under one awning. North of z = -36 a lower house stands against the yard's walls.
  const shop = (e, t, w, y0, y1) => f.window(...at(e, t), ...e.n, y0, w, y1 - y0, { ...win, glass: SHOP, fw: 0.1, depth: 0.2, bars: [Math.round(w / 1.6), 0], lit: 1 });
  for (const x of [-26, -21.5, -17, -11.5, 9.5, 15.5, 21, 26.6]) shop(SOUTH, s(x), 3.4, Y(12.7), Y(15.6));
  for (const x of SHOPS) { const m = at(SOUTH, s(x - 2.4)), g = p.ground(m[0], m[1] + 0.5); f.window(...m, ...SOUTH.n, g, 1.05, Y(15.6) - g, { ...win, glass: METAL, door: true, panes: true, bars: [0, 0], depth: 0.2 }); }
  for (const n of [1, -1]) f.quad(AWNING, [-15.8, 2.55, 1.42], [-3.8, 2.55, 1.42], [-3.8, 1.9, 3.3], [-15.8, 1.9, 3.3], [0, n, n * 0.3]);

  // The side streets: windows in threes and fours, some of them drawn back as loggias, a gate to the garage.
  for (const e of [EAST, WEST]) {
    const z = (m) => (e === EAST ? e.len - m : m), n = [3.2, 5.4, 7.6, 11.6, 13.8, 17.8, 20, 22.2, 26.2, 28.4, 30.6, 34.6, 36.8, 40];
    for (const m of n) column(e, z(m), 1.2, 0.35);
    small(e, 2, e.len - 2);
    for (const m of [6.5, 13, 19.5, 26]) { const [x, y] = at(e, z(m), 0.5), g = p.ground(x, y) + 0.6; shop(e, z(m), 3, g, Math.min(Y(15.4), g + 2.4)); }
    { const [x, y] = at(e, z(34), 0.5), g = p.ground(x, y); f.window(...at(e, z(34)), ...e.n, g, 3.4, 2.9, { ...win, glass: METAL, bar: SLAT, bars: [0, 9], depth: 0.4, lit: 0 }); }
  }
  for (const e of E.filter((q) => q.len > 1.5 && q.len < 3)) { column(e, e.len / 2, 1.3, 0.12); f.window(...at(e, e.len / 2), ...e.n, Y(28.55), 0.95, 0.95, { ...win, depth: 0.12, bars: [0, 0] }); }
  // The yard.
  const yard = E.filter((e) => Math.abs(e.n[0]) > 0.98 && e.len > 20 && e !== EAST && e !== WEST);
  for (const e of [...yard, ...E.filter((q) => q.n[1] < -0.9 && q.len > 7 && q.len < 12 && q.a[1] > -20)]) for (let t = 2.4; t < e.len - 1.2; t += 2.9) if (at(e, t)[1] > -36) column(e, t, 1.4, 0.15, [...ROWS, [28.6, 1.1, 0]]);

  // Copper all round, steep towards the streets, with a strip of windows let into it above Vasagatan; low towards the yard.
  const v = ([x, z], y) => [x, y, z], o = [[-30.05, -43], [-30.05, -0.3], [-28.2, 1.55], [31.6, 1.55], [33.35, -0.4], [33.35, -43.3]], r = [[-25, -43], [-25, -3.4], [-25, -3.4], [28.3, -3.4], [28.3, -3.4], [28.3, -43.3]];
  for (let i = 0; i < 5; i++) f.quad(COPPER, v(o[i], EAVE), v(o[i + 1], EAVE), v(r[i + 1], TOP), v(r[i], TOP), [i < 1 ? -1 : i > 3 ? 1 : 0, 1, i > 0 && i < 4 ? 1 : 0]);
  f.quad(COPPER, v([-25, -43], TOP), v([-25, -3.4], TOP), v([-15.2, -15.3], IN), v([-15.2, -43], IN), UP); f.quad(COPPER, v([28.3, -43.3], TOP), v([28.3, -3.4], TOP), v([18.9, -15.4], IN), v([18.9, -43.3], IN), UP);
  f.quad(COPPER, v([-25, -3.4], TOP), v([28.3, -3.4], TOP), v([18.9, -15.4], IN), v([-15.2, -15.3], IN), UP);
  f.quad(DECK, v([-7.4, -15.3], IN), v([-3.5, -19], IN), v([7.4, -19.2], IN), v([11.4, -15.3], IN), UP);
  for (const e of E) ledge(f, along(e), RIM, 0, e.len, EAVE - 0.18, EAVE + 0.04, 0.12);
  for (const e of E.filter((q) => !(q.n[1] < -0.9 && q.a[1] < -40) && q !== SOUTH && q !== EAST && q !== WEST && !(q.len < 3))) field(f, along(e), COPPER, 0, e.len, EAVE, IN, 0);
  for (const [x0, x1, x2] of [[-29.9, -25, -15.2], [33.2, 28.3, 18.9]]) { const z = x0 < 0 ? -42.75 : -43.2; f.tri(BRICK, [x0, EAVE, z], [x1, TOP, z], [x2, EAVE, z], [0, 0, -1]); f.tri(BRICK, [x2, EAVE, z], [x1, TOP, z], [x2, IN, z], [0, 0, -1]); }
  { // sixteen panes above the street
    const x0 = -25.5, x1 = 28.9, n = 16, w = (x1 - x0) / n, y0 = EAVE + 0.35, y1 = EAVE + 1.45, z = 1.35;
    f.quad(COPPER, [x0, y1, z], [x1, y1, z], [x1, y1 + 0.08, z - 2.6], [x0, y1 + 0.08, z - 2.6], UP); f.block(MID, z - 0.35, 0, 1, x1 - x0, EAVE - 0.1, y1, 0.35, METAL);
    for (let i = 0; i < n; i++) field(f, P, i % 5 === 2 ? GLASS : PALE, s(x0 + w * i + 0.12) - (SOUTH.a[0] < SOUTH.b[0] ? 0 : w - 0.24), s(x0 + w * i + 0.12) + (SOUTH.a[0] < SOUTH.b[0] ? w - 0.24 : 0), y0, y1 - 0.12, -0.03);
    for (const [x, k] of [[x0, -1], [x1, 1]]) f.tri(COPPER, [x, EAVE, z], [x, y1, z], [x, y1, z - 2.6], [k, 0, 0]);
  }
  for (const [x, z] of [[-20, -30], [-20, -12], [-6, -9], [9, -9], [23.5, -12], [23.5, -30]]) p.box(1.2, 1.5, 1.2, COPPER, x, IN + 1.7, z);
}

/** The round window: panes behind a grid of concrete, five bars each way that lean outwards towards the rim. */
function rose(f, x, z, y, r) {
  const n = 40, q = (a, k, d) => [x + r * k * Math.cos(a), y + r * k * Math.sin(a), z + d], N = [0, 0, 1];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n, b = ((i + 1) * 2 * Math.PI) / n;
    f.tri(GLASS, [x, y, z + 0.02], q(a, 1, 0.02), q(b, 1, 0.02), N); f.quad(CONCRETE, q(a, 0.94, 0.12), q(b, 0.94, 0.12), q(b, 1.03, 0.12), q(a, 1.03, 0.12), N);
    f.quad(CONCRETE, q(a, 0.94, 0.02), q(b, 0.94, 0.02), q(b, 0.94, 0.12), q(a, 0.94, 0.12), [-Math.cos(a), -Math.sin(a), 0]);
  }
  const bar = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), ux = ((y1 - y0) / l) * w / 2, uy = ((x0 - x1) / l) * w / 2, c = (px, py, k, d = 0.1) => [x + r * px + ux * k, y + r * py + uy * k, z + d];
    f.quad(CONCRETE, c(x0, y0, -1), c(x0, y0, 1), c(x1, y1, 1), c(x1, y1, -1), N); for (const k of [-1, 1]) f.quad(CONCRETE, c(x0, y0, k), c(x1, y1, k), c(x1, y1, k, 0.02), c(x0, y0, k, 0.02), [ux * k, uy * k, 0]); };
  for (const k of [-1, 1]) {
    for (const [u, w] of [[0.17, 0.95], [0.55, 0.36]]) { bar(k * u, -w, k * u, w, 0.3); bar(-w, k * u, w, k * u, 0.3); }
    for (const m of [-1, 1]) { bar(k * 0.52, m * 0.36, k * 0.86, m * 0.44, 0.26); bar(k * 0.36, m * 0.52, k * 0.44, m * 0.86, 0.26); bar(k * 0.52, m * 0.52, k * 0.69, m * 0.69, 0.3); }
  }
}

export default [{ name: 'Betlehemskyrkan', at: [27, 960], origin: [50.6, 964.5], heading: 16.2, sea: SEA - 0.15, door: [MID, 1.4], gates: false, build,
  shops: SHOPS.map((x) => counter(SOUTH, [s(x - 0.8), s(x + 0.8)], s(x - 2.4), Y(15.6), Y(17), true)) }];
