// Two houses inside the Liseberg park, south of the bumper cars. The first has two eight-sided halls under pointed roofs of orange tiles, one
// taller than the other, a white flat roof beside them, a slate lean-to with three skylights and a dark hipped house at its eastern end. The
// second is the long glass maze by the river: white-framed panes under a turquoise cove, grey panels, white fins with rows of bulbs and a
// drawing of neon tubes. Outlines and eaves from the city's base map, roofs from the city's aerial photo of 2025, the lantern on the tiles from
// one photo and the front of the maze from three (looked at only). Guesses: the ground floors of the first house, the maze's height, its other
// sides. No names of the park. Local frames: x along the front, the front at the largest z.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges, lid, rect } from './facade.js';

const flat = (h) => paint(h, 0);
const WHITE = paint('#dcdbd4', 'lap'), TRIM = flat('#e6e4dc'), ORANGE = paint('#bd6f4e', 'tile'), RIDGE = flat('#d9a486'), SNOW = paint('#dfe0dc', 'roofing'), SLATE = paint('#6b7178', 'slate'), DARK = paint('#4a4f54', 'roofing'), GREYWALL = paint('#a9a79d', 'lap');
const STONE = paint('#9c968c', 'granite'), LOUVRE = flat('#33403c'), BOX = flat('#4c5254'), SKY = paint('#8fa3ad', 'pane'), LEAF = paint('#3f5a49', 'wood');
const PANEL = paint('#8b8985', 0), JOINT = flat('#6e6c69'), NAVY = flat('#2f3b57'), TURQUOISE = flat('#4f9aae'), COVE = flat('#3f8b97'), COVE_TOP = flat('#5a8d94'), OFFWHITE = paint('#d5d4cd', 'roofing'), RAIL = flat('#e4e3de'), HALL = paint('#d9b858', 0);
const glow = (h) => paint(h, 42), TUBE = glow('#bfe6f7'), WARM = glow('#f4edc9'), BULB = glow('#f3bf58'), RED = glow('#e8543f'), GOLD = glow('#e7b93c'), LIME = glow('#79c45c'), CREAM = glow('#e9e2b4');
const UP = [0, 1, 0], DOWN = [0, -1, 0];

const eight = (x, z, r) => Array.from({ length: 8 }, (_, i) => [x + (r * Math.cos(((i + 0.5) * Math.PI) / 4)) / Math.cos(Math.PI / 8), z + (r * Math.sin(((i + 0.5) * Math.PI) / 4)) / Math.cos(Math.PI / 8)]);

/** Hipped or pointed roof edge: a pale fascia and a soffit along the lip. */
function eaves(p, f, ring, y, over) {
  const lip = p.grow(ring, over), n = ring.length;
  for (const e of edges(lip)) f.quad(TRIM, [e.a[0], y - 0.16, e.a[1]], [e.b[0], y - 0.16, e.b[1]], [e.b[0], y + 0.02, e.b[1]], [e.a[0], y + 0.02, e.a[1]], [e.n[0], 0, e.n[1]]);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.quad(TRIM, [lip[i][0], y - 0.16, lip[i][1]], [lip[j][0], y - 0.16, lip[j][1]], [ring[j][0], y - 0.16, ring[j][1]], [ring[i][0], y - 0.16, ring[i][1]], DOWN); }
  return lip;
}

/** Eight-sided hall: white boards, a pointed roof of tiles with paler hips and a louvred lantern on top. `side` = where the other one is (+1 south, -1 north); `door` in the west. */
function tent(p, f, x, z, r, drop, top, peak, sills, side, door) {
  const ring = eight(x, z, r), neck = eight(x, z, 1.25), cap = peak + 1.35;
  f.walls(ring, -drop, top, WHITE); f.band(ring, top - 0.35, top - 0.1, 0.09, TRIM);
  const lip = eaves(p, f, ring, top, 0.55);
  f.slope(lip, neck, top, peak, ORANGE);
  for (let i = 0; i < 8; i++) p.limb([lip[i][0], top + 0.03, lip[i][1]], [neck[i][0], peak + 0.03, neck[i][1]], 0.11, 0.09, RIDGE, 5);
  f.walls(neck, peak - 0.1, cap, TRIM); for (const e of edges(neck)) f.block(...at(e, e.len / 2), ...e.n, e.len - 0.35, peak + 0.2, cap - 0.18, 0.02, LOUVRE);
  f.slope(eaves(p, f, neck, cap, 0.35), neck.map(() => [x, z]), cap, cap + 1, ORANGE); p.ball(0.13, TRIM, x, cap + 1.1, z);
  for (const e of edges(ring)) {
    if (e.n[0] > 0.5 || e.n[1] * side > 0.5) continue; // built against
    if (door && e.n[0] < -0.9) { f.door(...at(e, e.len / 2), ...e.n, p.ground(...at(e, e.len / 2, 0.6)) + 2.6, 1.7, { glass: LEAF, frame: TRIM, bars: [1, 1], door: true }); continue; }
    for (const [y, w, h] of sills) f.window(...at(e, e.len / 2), ...e.n, y, w, h, { frame: TRIM, fw: 0.13, bars: [w > 2 ? 2 : 1, 1], lit: 0.6 });
  }
}

const FLAT = [[12.8, -2.2], [25.9, -2.5], [28.4, -0.6], [28.2, 3.4], [27, 7.4], [25.9, 11.9], [12.8, 12.2]].reverse(), LEAN = [[13.6, 12.1], [25.9, 11.9], [25.6, 17.7], [13.7, 17.8]].reverse(), HOUSE = [[29.3, 3.2], [37.1, 5.7], [32.6, 16.6], [25.4, 13.6]].reverse();
function halls(p, f, drop) {
  tent(p, f, 7, 3.75, 6.9, drop, 7.4, 10.5, [[0.7, 2.3, 2], [4.3, 1.5, 1.6]], 1, false); tent(p, f, 7, 15.8, 6.7, drop, 4.2, 7.3, [[0.8, 2.3, 2]], -1, true);
  { const link = rect(2.2, 12.8, 8, 11.5); f.walls(link, -drop, 3.6, WHITE); lid(f, p.grow(link, 0.15), [7, 9.7], 3.62, SNOW); f.band(link, 3.4, 3.62, 0.15, TRIM); } // where the two meet
  f.walls(FLAT, -drop, 5.4, WHITE); f.band(FLAT, 5.15, 5.4, 0.1, TRIM); lid(f, FLAT, [20, 5], 5.05, SNOW); f.walls(FLAT, 5.05, 5.4, TRIM, true); for (const [x, z] of [[14.5, 0.8], [18.6, -0.4], [22, 8]]) p.box(1.1, 0.8, 1, BOX, x, 5.5, z);
  // the lean-to with its skylights
  const fall = (x, z) => 4.75 - (z - 12) * 0.2;
  f.walls(LEAN, -drop, 3.5, WHITE); lid(f, p.grow(LEAN, 0.3), [19.7, 15], fall, SLATE); for (const e of edges(LEAN)) if (Math.abs(e.n[0]) > 0.7) f.tri(WHITE, [e.a[0], 3.5, e.a[1]], [e.b[0], 3.5, e.b[1]], [e.a[1] < e.b[1] ? e.a[0] : e.b[0], 4.75, Math.min(e.a[1], e.b[1])], [e.n[0], 0, e.n[1]]);
  for (const x of [16, 19.2, 22.4]) f.quad(SKY, [x, fall(0, 13.2) + 0.06, 13.2], [x + 1.2, fall(0, 13.2) + 0.06, 13.2], [x + 1.2, fall(0, 16.8) + 0.06, 16.8], [x, fall(0, 16.8) + 0.06, 16.8], UP);
  { const e = edges(LEAN).find((q) => q.n[1] > 0.9); for (const x of [2.6, 6.2, 9.8]) f.window(...at(e, x), ...e.n, p.ground(...at(e, x, 0.6)) + 0.7, 2.4, 1.7, { frame: TRIM, fw: 0.12, bars: [2, 0], lit: 0.7 }); }
  // the dark hipped house
  f.walls(HOUSE, -drop, 5.1, GREYWALL); f.band(HOUSE, 4.85, 5.1, 0.08, TRIM);
  { const lip = eaves(p, f, HOUSE, 5.1, 0.45), E = edges(lip), long = E.filter((e) => e.len > 10), short = E.filter((e) => e.len < 10), tip = short.map((e) => at(e, e.len / 2, -3.6)), P = ([x, z], y = 5.1) => [x, y, z];
    short.forEach((e, i) => f.tri(DARK, P(e.a), P(e.b), P(tip[i], 8), UP)); for (const e of long) { const near = (q) => [...tip].sort((a, b) => Math.hypot(a[0] - q[0], a[1] - q[1]) - Math.hypot(b[0] - q[0], b[1] - q[1]))[0]; f.quad(DARK, P(e.a), P(e.b), P(near(e.b), 8), P(near(e.a), 8), UP); } }
  for (const e of edges(HOUSE)) if (e.n[0] > -0.5) { const n = Math.round(e.len / 3); for (let i = 0; i < n; i++) { const t = (e.len * (i + 0.5)) / n, [x, z] = at(e, t), g = p.ground(...at(e, t, 0.6)); if (i === 1) f.door(x, z, ...e.n, g + 2.5, 1.5, { glass: LEAF, frame: TRIM, bars: [1, 1], door: true }); else f.window(x, z, ...e.n, g + 0.8, 1.9, 1.9, { frame: TRIM, fw: 0.12, bars: [1, 0], lit: 0.7 }); } }
  for (const [ring] of [[FLAT], [HOUSE], [eight(7, 3.75, 6.9)], [eight(7, 15.8, 6.7)]]) f.band(ring, -drop, Math.min(...ring.map(([x, z]) => p.ground(x, z))) + 0.4, 0.05, STONE);
  { const e = edges(FLAT).find((q) => q.n[1] < -0.9), n = 4; for (let i = 0; i < n; i++) { const t = (e.len * (i + 0.5)) / n; f.window(...at(e, t), ...e.n, p.ground(...at(e, t, 0.6)) + 0.7, 2.4, 2, { frame: TRIM, fw: 0.12, bars: [1, 0], lit: 0.7 }); } }
}

// ---- the glass maze: x from north to south, the front at z = 0 looks west
const LONG = 24.8, HIGH = 7.1, MAZE = [[0, -10.4], [28.3, -10.2], [LONG, 0], [0, 0]], LOW = [[30.1, 7], [31.4, 2.9], [24.7, 0.7], [28.4, -10.1], [42.8, -8.8], [38.2, 4.3], [35.8, 8.9]];
const tube = (p, line, hex, z = 0.09, r = 0.035) => { for (let i = 0; i + 1 < line.length; i++) p.limb([...line[i], z], [...line[i + 1], z], r, r, hex, 5); };
function maze(p, f, drop) {
  const ring = MAZE, g = Math.max(0, p.ground(12, 0.6)) + 0.02;
  f.walls(ring, -drop, HIGH, PANEL); f.band(ring, HIGH - 0.02, HIGH + 0.16, 0.1, flat('#4b5668')); lid(f, ring, [12, -5], HIGH + 0.1, OFFWHITE);
  for (const [x, z] of [[4, -4], [9.6, -7.6], [15, -3], [20, -6.5]]) p.box(1.1, 0.8, 1.2, BOX, x, HIGH + 0.5, z);
  for (const y of [4.2, 5.2, 6.2]) f.block(LONG / 2, 0, 0, 1, LONG, y, y + 0.03, 0.012, JOINT); for (let x = 1.24; x < LONG; x += 1.24) f.fine.block(x, 0, 0, 1, 0.03, 3.9, HIGH, 0.011, JOINT);
  // the river side and the north end: panels, a row of plain windows, one door for the staff
  for (const e of edges(ring)) if (e.n[1] < 0.5 && e.n[0] < 0.5) {
    for (const y of [1.4, 2.8, 4.2, 5.6]) f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + 0.03, 0.012, JOINT);
    for (let i = 0, n = Math.round(e.len / 4); i < n; i++) { const t = (e.len * (i + 0.5)) / n, y = p.ground(...at(e, t, 0.6)); if (i === 2) f.door(...at(e, t), ...e.n, y + 2.3, 1.1, { glass: LEAF, frame: TRIM, bars: [1, 1], door: true }); else f.window(...at(e, t), ...e.n, y + 1.2, 1.6, 1, { frame: TRIM, fw: 0.1, bars: [1, 0], lit: 0.5 }); f.window(...at(e, t), ...e.n, 4.4, 1.6, 1, { frame: TRIM, fw: 0.1, bars: [1, 0], lit: 0.4 }); }
  }
  // ground floor: maze, way in, poster, door, stalls
  f.block(LONG / 2, 0, 0, 1, LONG, -drop, 3.3, 0.05, NAVY);
  const Z = 0.05; for (let i = 0; i < 9; i++) f.window(2.4 + i * 0.82, Z, 0, 1, g + 0.35, 0.72, 2.2, { frame: RAIL, fw: 0.06, out: 0.06, bars: [0, 0], lit: 1, depth: 0.3 });
  f.block(5.68, Z, 0, 1, 7.9, g, g + 0.29, 0.07, RAIL); f.block(5.68, Z, 0, 1, 7.9, g + 2.6, g + 2.72, 0.1, RAIL);
  f.window(11.4, Z, 0, 1, g, 2.6, 2.55, { frame: RAIL, fw: 0.12, bars: [0, 0], glass: HALL, depth: 1.1 });
  f.block(13.6, Z, 0, 1, 0.9, g + 0.7, g + 2.3, 0.06, flat('#20242c')); f.block(13.6, Z, 0, 1, 0.74, g + 0.8, g + 2.2, 0.07, flat('#c8b48a'));
  for (const [x, w] of [[15.4, 1.6], [18.4, 1.7], [20.1, 1.6], [21.7, 1.5]]) { f.block(x, Z, 0, 1, w, g, g + 1.1, 0.06, TURQUOISE); f.window(x, Z, 0, 1, g + 1.2, w - 0.2, 1.3, { frame: TURQUOISE, fw: 0.1, bars: [0, 0], lit: 0.9 }); }
  f.door(16.9, Z, 0, 1, g + 2.5, 1, { glass: paint('#4a93a8', 'wood'), frame: RAIL, bars: [1, 1], door: true }); f.block(23.6, Z, 0, 1, 1.9, g, g + 2.55, 0.07, TURQUOISE); for (let y = 0.2; y < 2.5; y += 0.2) f.fine.block(23.6, Z + 0.07, 0, 1, 1.9, g + y, g + y + 0.02, 0.01, COVE);
  // the white rail before the panes
  for (const y of [0.55, 1.0]) p.limb([1.6, g + y, 1.25], [9.6, g + y, 1.25], 0.03, 0.03, RAIL, 5); for (let x = 1.6; x < 9.7; x += 2) p.limb([x, g - 0.1, 1.25], [x, g + 1.02, 1.25], 0.035, 0.035, RAIL, 5);
  // the cove: a hollow curve from the panels down and out, with a tube of light every half metre
  const curve = [[0.02, 3.95], [0.1, 3.62], [0.3, 3.36], [0.66, 3.18], [1.25, 3.08]];
  for (let i = 0; i < 4; i++) {
    const [[a, b], [c, d]] = [curve[i], curve[i + 1]];
    f.quad(COVE, [0, b, a], [LONG, b, a], [LONG, d, c], [0, d, c], [0, 0.7, 0.7]); f.quad(COVE_TOP, [0, b - 0.06, a], [LONG, b - 0.06, a], [LONG, d - 0.06, c], [0, d - 0.06, c], [0, -0.7, -0.7]);
    for (let x = 0.3; x < LONG; x += 0.55) f.fine.quad(WARM, [x, b + 0.03, a + 0.03], [x + 0.05, b + 0.03, a + 0.03], [x + 0.05, d + 0.03, c + 0.01], [x, d + 0.03, c + 0.01], [0, 0.7, 0.7]);
  }
  f.quad(COVE, [0, 3.02, 1.25], [LONG, 3.02, 1.25], [LONG, 3.09, 1.25], [0, 3.09, 1.25], [0, 0, 1]);
  // the fins, a blue tube on the edge of each, and bulbs between them
  for (let i = 0; i < 14; i++) {
    const x = 3.4 + i * 1.03; f.block(x, 0, 0, 1, 0.07, 3.95, HIGH + 0.5, 0.42, RAIL); p.limb([x, 4, 0.44], [x, HIGH + 0.45, 0.44], 0.025, 0.025, TUBE, 5);
    if (i < 13) for (let k = 0; k < 9; k++) p.ball(0.045, BULB, x + 0.2 + hash01(i * 9.1 + k) * 0.65, 4.2 + k * 0.32 + hash01(i * 3.7 + k * 5) * 0.12, 0.04);
  }
  // the drawing in neon
  const A = (list) => list.map(([x, y]) => [18.6 + x * 1.05, 4.1 + y * 0.95]);
  tube(p, A([[0.35, 1.9], [0.1, 2.5], [0.3, 2.85], [1.3, 2.95], [0.8, 2.5], [0.35, 1.9]]), TUBE); tube(p, A([[0.55, 1.5], [1.3, 2.9], [2.1, 3.1], [3.2, 2.85], [3.05, 2.2], [2.9, 2.6], [2, 2.75], [1.3, 2.4], [0.55, 1.5]]), GOLD);
  tube(p, A([[1.5, 1.7], [2.6, 1.05], [2.95, 1.2], [2.95, 2.35], [2, 2.4], [2.6, 2], [2.4, 1.5], [1.5, 1.7]]), RED); tube(p, A([[0.1, 1.8], [0.5, 1], [2, 0.5], [0.3, 0.4], [0.05, 0.7], [0.1, 1.8]]), RED);
  tube(p, A([[0.75, 2], [0.6, 1.4], [0.95, 0.9], [0.8, 1.4], [0.75, 2]]), LIME); tube(p, A([[2.7, 3], [4, 3.05], [5, 2.6], [5.1, 1.9], [4.4, 1.3], [3, 0.7], [4.3, 0.5], [5.2, 0.9]]), CREAM); tube(p, A([[1, 1.5], [1.6, 1.05], [2.3, 1.2], [4.4, 1.35]]), CREAM);
  tube(p, A(Array.from({ length: 13 }, (_, i) => [1.8 + 0.33 * Math.cos((i * Math.PI) / 6), 2 + 0.33 * Math.sin((i * Math.PI) / 6)])), TUBE);
  // the low grey sheet roofs in the south, falling towards the river
  const low = [...LOW].reverse(), fall = (x, z) => 4.55 + Math.max(-10, z - 4) * 0.13;
  for (const e of edges(low)) { const P = ([x, z], y) => [x, y, z]; f.quad(GREYWALL, P(e.a, -drop), P(e.b, -drop), P(e.b, fall(...e.b)), P(e.a, fall(...e.a)), [e.n[0], 0, e.n[1]]); }
  for (const e of edges(low)) if (e.n[1] > 0.3 && e.len > 3.5) for (const u of [0.3, 0.7]) f.window(...at(e, e.len * u), ...e.n, p.ground(...at(e, e.len * u, 0.6)) + 0.9, 1.5, 1.3, { frame: TRIM, fw: 0.1, bars: [1, 0], lit: 0.5 });
  lid(f, low, [33.5, -1], (x, z) => fall(x, z) + 0.03, DARK);
}

export default [
  { name: 'Eight-sided halls in the park', at: [1601, 1450], origin: [1593, 1447.8], heading: 14.6, sea: 3.6, door: [-1, 4], build: halls },
  { name: 'Glass maze in the park', at: [1645, 1455], origin: [1642.3, 1440], heading: -98, sea: 2, door: [11.4, 1], fine: true, build: maze },
];
