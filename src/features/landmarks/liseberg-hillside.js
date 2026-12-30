// Three more houses of the Liseberg park: the one below the hill with its mint roofs, two side by side to the north and to the south of a long gable; the round white
// house on the hill, open in the middle where the park's tower stands (landmarks-city/park-tower.js), with its planted wing; and the low hall across the river.
// Outlines and eaves: the city's base map; roofs and their colours: its aerial photo of 2025. Guesses: every front, the ridges, the heights of the spire and of the glass
// pyramid. No names of the park. Local frames as in liseberg-street.js: heights over the sea less the entry's `sea`.
import { paint } from '../../core/landmark-kit.js';
import { at, eaves, edges, lid, rect, wall } from './facade.js';
import { front, gable, shell } from './liseberg-street.js';

const flat = (h) => paint(h, 0), MINT = paint('#a9c9b7', 'copper'), PALE = paint('#c3d8c6', 'copper'), ORANGE = paint('#bd6f4e', 'tile'), SEDUM = paint('#7a6a45', 'ochre'), SHEET = paint('#8797a0', 'copper'), LIGHT = paint('#b9c8cc', 'copper'), SNOW = paint('#e6e8e6', 'roofing');
const ROSE = paint('#cfa9a0', 'lap'), CREAM = paint('#dcd3bb', 'lap'), PANEL = paint('#dfe0dd', 'smooth'), TRIM = flat('#e6e4dc'), JOINT = flat('#c3c6c5'), DARK = flat('#3b3f41'), BOX = flat('#4c5254'), GLASS = paint('#7f97a3', 'pane'), CLOTH = flat('#4f7d68');
const UP = [0, 1, 0], DOWN = [0, -1, 0];

// ---- below the hill: x to the north along the park street, the street at +z; behind, the hill reaches nearly to the eaves
const MAIN = rect(20.9, 32.6, -18.7, 0.3), SOUTH = [[10.4, -8.2], [21, -8.2], [21, 0], [10.4, 0], [8.5, -1.5], [7.6, -3.3], [7.6, -4.9], [8.5, -6.8]], NORTH = [[32.6, -8.4], [42.4, -8.4], [44.8, -7], [45.8, -5], [45.6, -3], [44.6, -1.1], [42.5, 0], [32.6, 0]];
const BACK_SOUTH = rect(0.5, 21, -15.5, -8.2), YARD = rect(0.4, 7.4, -8.7, -6.1), BACK_NORTH = rect(32.6, 47.2, -15.3, -8.4), PORCH = rect(21.6, 31.7, 0.3, 2.75);
function underHill(p, f, drop) {
  const E = 5.2, R = 9.2;
  for (const [ring, hex] of [[MAIN, CREAM], [SOUTH, ROSE], [NORTH, ROSE], [BACK_SOUTH, CREAM], [YARD, CREAM], [BACK_NORTH, CREAM]]) shell(p, f, ring, drop, E, hex);
  f.hip(20.9, 32.6, -14.5, 0.3, E, R, PALE, { over: 0.45, end: 0, wall: CREAM }); f.hip(17.5, 35.7, -18.7, -10.5, E, R, MINT, { over: 0.45 }); // the long gable, and across its western end the roof towards the hill
  for (const [ring, m, a, b] of [[SOUTH, -4.1, 11.6, 26], [NORTH, -4.2, 27.5, 41.8]]) { // round ends; the ridges run on into the long gable
    const lip = eaves(p, f, ring, E, 0.45, TRIM); f.slope(lip.map(([x, z]) => [x > 20.9 && x < 32.6 ? 26.7 : x, z]), lip.map(([x]) => [x > 20 && x < 33 ? 26.7 : Math.min(b, Math.max(a, x)), m]), E, 8.4, MINT);
  }
  f.hip(0.5, 26, -15.5, -8.2, E, 8.1, MINT, { over: 0.45, end: 3 }); f.hip(27.5, 47.2, -15.3, -8.4, E, 8.1, MINT, { over: 0.45, end: 3 }); f.quad(MINT, [0, E - 0.02, -8.7], [7.5, E - 0.02, -8.7], [7.5, E - 0.35, -5.8], [0, E - 0.35, -5.8], UP);
  for (const x of [17.4, 38.4]) f.dormer(x, -1.7, 0, 1, 6.75, 1.6, 1.1, 2.4, ROSE, MINT, { rise: 0.8 });
  for (const [x, z] of [[18.8, -4.6], [35.6, -4.8], [40, -12]]) p.box(1.1, 1.3, 0.9, BOX, x, 8.4, z);
  const o = { up: [3.35], high: 1.7 };
  for (const [ring, door] of [[SOUTH, 1], [NORTH, 1]]) for (const e of edges(ring)) if (e.n[1] > 0.5 || (ring === SOUTH ? e.n[0] < -0.5 : e.n[0] > 0.5)) if (e.len > 1.7) front(f, p, e, { ...o, door: e.len > 5 ? door : -1, margin: e.len > 5 ? 0.6 : 0.15, bay: 2.9 });
  // the way in: a porch under a flat pale roof, over it the gable with a round-headed window
  shell(p, f, PORCH, drop, 4.6, TRIM); front(f, p, edges(PORCH)[2], { door: 1, bay: 2.6, high: 2.4, cloth: CLOTH }); lid(f, p.grow(PORCH, 0.2), [26.7, 1.5], 4.64, PALE); f.band(PORCH, 4.4, 4.62, 0.2, TRIM);
  f.window(26.75, 0.3, 0, 1, 5.5, 2.2, 1.9, { arch: true, frame: TRIM, fw: 0.14, bars: [2, 1], lit: 0.6 });
}

// ---- the round house: x to the east, z to the south, round the shaft of the tower. [from, to (degrees, 0 = east, 90 = south), radius, height]
const HOLE = 7.1, RIM = 9, FANS = [[-98, -32, 23.3, 7.2], [-32, 34, 22.2, 8.3], [34, 60, 30, 7.1], [60, 93, 30.5, 6.6], [93, 115, 26.1, 6.9], [115, 145, 22.2, 8.3], [145, 180, 18, 8.3], [180, 262, 16.5, 8.9]];
const spot = (deg, r) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r], steps = (a, b, by = 7) => { const n = Math.ceil((b - a) / by); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
const fan = ([a, b, r]) => [...steps(a, b).map((t) => spot(t, r)), ...steps(a, b, 14).reverse().map((t) => spot(t, HOLE))];
const PLANTED = [[-29.1, -36.5], [-15, -49.5], [-6.9, -41.1], [-3.8, -28.6], [-6.2, -26.1], [-3.3, -23], spot(262, 16.5), spot(228, 16.5), spot(207, 16.5), [-22.5, -7.6], [-26, -8.6], [-24.3, -10.3], [-30.15, -12.46], [-17.74, -24.37]];
const LOW = [[-31.5, -33.7], [-28.8, -36.3], [-17.74, -24.37], [-28.45, -14.07]], STRIP = [[-23.5, -3.5], [-17.8, -2.4], spot(163, 18), spot(145, 18), [-17.2, 12.2], [-27, -4.2]], EXITS = [[21.5, 25.7, -6, -0.6, 7.2], [21.8, 26.4, 0.4, 6.8, 7.8]]; // the second ends at the footpath
// Where the coaster runs through the planted wing: edge of its outline, metres along it, height of the rail.
const TUNNELS = [2, 11].map((i, k) => { const e = edges(PLANTED)[i], [x, z] = [[-4.8, -32.7], [-27.5, -11.3]][k]; return { e, t: ((x - e.a[0]) * (e.b[0] - e.a[0]) + (z - e.a[1]) * (e.b[1] - e.a[1])) / e.len, y: [5.6, 6.5][k] }; });
function roundHouse(p, f, drop) {
  const P = ([x, z], y) => [x, y, z];
  FANS.forEach((s, i) => {
    const [a, b, r, y] = s, T = steps(a, b), next = FANS[(i + 1) % FANS.length], prev = FANS[(i + FANS.length - 1) % FANS.length];
    for (let k = 0; k + 1 < T.length; k++) {
      const [c, d] = [T[k], T[k + 1]], [o0, o1, i0, i1] = [spot(c, r), spot(d, r), spot(c, HOLE), spot(d, HOLE)], n = spot((c + d) / 2, 1), e = { a: o0, b: o1, n, len: Math.hypot(o1[0] - o0[0], o1[1] - o0[1]) };
      f.quad(SNOW, P(o0, y), P(o1, y), P(i1, y + 0.25), P(i0, y + 0.25), UP); wall(f, e, -drop, y + 0.35, PANEL); f.block(...at(e, e.len / 2), ...n, e.len + 0.02, y + 0.12, y + 0.37, 0.1, TRIM);
      f.quad(TRIM, P(o0, y), P(o1, y), P(o1, y + 0.35), P(o0, y + 0.35), [-n[0], 0, -n[1]]);
      f.block(...at(e, 0), ...n, 0.06, -drop, y + 0.12, 0.02, JOINT);
      if (i < 6) { const g = p.ground(...at(e, e.len / 2, 0.6)); if (y - g > 3.6 && !EXITS.some(([, , z0, z1]) => o0[0] > 15 && at(e, e.len / 2)[1] > z0 - 1.4 && at(e, e.len / 2)[1] < z1 + 1.4)) f.window(...at(e, e.len / 2), ...n, y - 2.2, e.len - 0.35, 1.5, { frame: DARK, fw: 0.06, out: 0.03, bars: [1, 0], lit: 0.5 }); }
      f.quad(DARK, P(i0, -1), P(i1, -1), P(i1, RIM), P(i0, RIM), [-n[0], 0, -n[1]]); // the open middle, with a white rim
      const [q0, q1] = [spot(c, HOLE + 0.7), spot(d, HOLE + 0.7)]; f.quad(TRIM, P(i0, RIM), P(i1, RIM), P(q1, RIM), P(q0, RIM), UP); f.quad(TRIM, P(q0, y), P(q1, y), P(q1, RIM), P(q0, RIM), [n[0], 0, n[1]]);
    }
    for (const [t, o, w] of [[a, prev, 1], [b, next, -1]]) if (o[3] !== y || o[2] !== r) { // sides where the next field is lower or shorter
      const n = spot(t - 90 * w, 1); f.quad(PANEL, P(spot(t, HOLE), Math.min(y, o[3])), P(spot(t, r), o[2] < r ? -drop : Math.min(y, o[3])), P(spot(t, r), y + 0.35), P(spot(t, HOLE), y + 0.35), [n[0], 0, n[1]]);
      if (o[2] < r) f.quad(PANEL, P(spot(t, o[2]), -drop), P(spot(t, r), -drop), P(spot(t, r), y + 0.35), P(spot(t, o[2]), y + 0.35), [n[0], 0, n[1]]);
      const from = o[3] > y ? o[2] : HOLE; if (from < r) f.quad(TRIM, P(spot(t, from), y), P(spot(t, r), y), P(spot(t, r), y + 0.35), P(spot(t, from), y + 0.35), [-n[0], 0, -n[1]]); // the inside of the parapet
    }
    for (const t of steps(a, b, 24)) { const [u, v] = [spot(t, HOLE + 1), spot(t, r - 0.2)]; p.limb(P(u, y + 0.24), P(v, y + 0.02), 0.05, 0.05, JOINT, 4); }
  });
  for (const [ring, c, y, hex] of [[PLANTED, [-13, -25], 11.4, PANEL], [LOW, [-24, -26], 4.6, PANEL], [STRIP, [-19.5, 3], 8.1, PANEL]]) { f.walls(ring, -drop, y + 0.25, hex); f.walls(ring, y - 0.05, y + 0.25, TRIM, true); f.band(ring, y, y + 0.25, 0.08, TRIM); lid(f, ring, c, y, SEDUM); }
  edges(PLANTED).forEach((e, k) => { if (e.len > 9 && e.n[1] < 0.3) { const n = Math.round(e.len / 3.4); for (let i = 0; i < n; i++) { const t = (e.len * (i + 0.5)) / n, g = p.ground(...at(e, t, 0.6)); for (const y of k > 11 ? [6.8] : [2.6, 6.8]) if (y > g + 0.5 && !TUNNELS.some((o) => o.e.a === e.a && Math.abs(o.t - t) < 2.9)) f.window(...at(e, t), ...e.n, y, 2.3, 2, { frame: DARK, fw: 0.07, out: 0.03, bars: [1, 0], lit: 0.5 }); } } });
  for (const { e, t, y } of TUNNELS) { f.block(...at(e, t), ...e.n, 3.4, y - 1.2, y + 2.4, 0.06, TRIM); f.block(...at(e, t), ...e.n, 3, y - 1.2, y + 2.2, 0.09, DARK); }
  for (const [x0, x1, z0, z1, y] of EXITS) { const r = rect(x0, x1, z0, z1); f.walls(r, -drop, y, PANEL); lid(f, r, [(x0 + x1) / 2, (z0 + z1) / 2], y, SNOW); }
  { const [a, b, c, top] = [[-20, 11.5, -15.3], [-13.7, 11.5, -15.8], [-16.2, 11.5, -9.7], [-16.6, 14, -13.6]]; f.tri(GLASS, a, b, top, [0, 0.6, -1]); f.tri(GLASS, b, c, top, [1, 0.6, 0.4]); f.tri(GLASS, c, a, top, [-1, 0.6, 0.4]); for (const [u, v] of [[a, top], [b, top], [c, top], [a, b], [b, c], [c, a]]) p.limb(u, v, 0.07, 0.07, TRIM, 4); }
  for (const [x, z, y, w] of [[9.6, 4.5, 8.8, 2.6], [0, 13.5, 7.2, 1], [2, 14, 7.2, 1], [2, 17.5, 7.1, 1], [-12, 3.6, 8.8, 1], [-13.5, -36, 12, 3.4]]) p.box(w, 1, 1, BOX, x, y, z);
}

// ---- across the river: x to the east, the paved yard at +z
const WEST = rect(-0.9, 6.8, -24.5, -10.4), CORNER = rect(0, 6.8, -10.4, 0), TILED = rect(6.8, 20.4, -24.5, 1.1), SHED = rect(20.4, 28, -22.2, -12.3), CROSS = rect(20.4, 29.3, -12.3, -2.1), ENTRY = rect(21.5, 26.5, -2.1, 0.6), BED = rect(9.2, 20.3, 1.1, 4);
function acrossRiver(p, f, drop) {
  for (const [ring, top, hex] of [[WEST, 2.95, CREAM], [CORNER, 3.05, CREAM], [TILED, 3.7, ROSE], [SHED, 3.4, CREAM], [CROSS, 3.6, ROSE], [ENTRY, 3.1, TRIM], [BED, 3.3, CREAM]]) shell(p, f, ring, drop, top, hex);
  lid(f, p.grow(WEST, 0.2), [3, -17], 2.97, SEDUM); f.band(WEST, 2.85, 3, 0.2, TRIM); p.box(2.5, 0.5, 3.6, TRIM, 3, 3.2, -16.6); f.quad(LIGHT, [1.9, 3.46, -18.2], [4.1, 3.46, -18.2], [4.1, 3.46, -15], [1.9, 3.46, -15], UP);
  f.hip(0, 7.6, -10.4, 0, 3.05, 4.7, SEDUM, { over: 0.35 }); f.hip(6.8, 20.4, -24.5, 1.1, 3.7, 6.5, ORANGE, { over: 0.4, end: 3.2, wall: ROSE });
  for (const [x, z] of [[11.8, -14.4], [12.4, -11.5]]) p.box(0.9, 1, 0.9, BOX, x, 6.2, z);
  f.quad(SHEET, [20.2, 4.9, -22.5], [25.7, 3.7, -22.5], [25.7, 3.7, -11.9], [20.2, 4.9, -11.9], UP); f.quad(SEDUM, [25.7, 3.7, -22.5], [28.3, 3.55, -22.5], [28.3, 3.55, -11.9], [25.7, 3.7, -11.9], UP); f.tri(CREAM, [20.4, 3.38, -22.2], [28, 3.38, -22.2], [25.7, 3.66, -22.2], [0, 0, -1]); f.tri(CREAM, [20.4, 3.38, -22.2], [25.7, 3.66, -22.2], [20.4, 4.82, -22.2], [0, 0, -1]);
  for (const [x0, y0, x1, y1] of [[20.2, 4.9, 25.7, 3.7], [25.7, 3.7, 28.3, 3.55]]) { f.quad(TRIM, [x0, y0 - 0.15, -22.5], [x1, y1 - 0.15, -22.5], [x1, y1, -22.5], [x0, y0, -22.5], [0, 0, -1]); if (x0 < 25) f.quad(TRIM, [x0, y0 - 0.15, -22.5], [x1, y1 - 0.15, -22.5], [x1, y1 - 0.15, -22.2], [x0, y0 - 0.15, -22.2], DOWN); }
  f.quad(TRIM, [25.7, 3.5, -22.5], [28.3, 3.35, -22.5], [28.3, 3.35, -11.9], [25.7, 3.5, -11.9], DOWN); f.quad(TRIM, [28.3, 3.35, -22.5], [28.3, 3.35, -11.9], [28.3, 3.57, -11.9], [28.3, 3.57, -22.5], [1, 0, 0]);
  { const [x0, x1, z0, z1, m, y, r] = [16, 29.7, -12.7, -1.7, -7.2, 3.5, 6.4]; f.quad(SHEET, [x0, y, z0], [x1, y, z0], [x1, r, m], [x0, r, m], UP); f.quad(LIGHT, [x0, y, z1], [x1, y, z1], [x1, r, m], [x0, r, m], UP); for (const [a, s] of [[z0, -1], [z1, 1]]) { f.quad(TRIM, [20.4, y - 0.18, a], [x1, y - 0.18, a], [x1, y + 0.02, a], [20.4, y + 0.02, a], [0, 0, s]); f.quad(TRIM, [20.4, y - 0.03, a], [x1, y - 0.03, a], [x1, y - 0.03, a - s * 0.4], [20.4, y - 0.03, a - s * 0.4], DOWN); } gable(f, 29.3, 1, -12.3, -2.1, 3.65, 6.45, ROSE);
    for (const z of [z0, z1]) { f.quad(TRIM, [29.3, y - 0.14, z], [x1, y - 0.14, z], [x1, r - 0.14, m], [29.3, r - 0.14, m], DOWN); f.quad(TRIM, [x1, y - 0.14, z], [x1, y, z], [x1, r, m], [x1, r - 0.14, m], [1, 0, 0]); } } // the verge
  // the way in under a small spire
  { const top = rect(22.4, 25.6, -2.3, 0.3); f.walls(top, 3, 5.4, TRIM); f.band(top, 5.15, 5.4, 0.12, TRIM); f.slope(eaves(p, f, top, 5.4, 0.3, TRIM), top.map(() => [24, -1]), 5.4, 9.4, LIGHT); p.ball(0.13, TRIM, 24, 9.45, -1); f.window(24, 0.3, 0, 1, 3.7, 1.1, 1.1, { arch: true, frame: TRIM, fw: 0.1, bars: [1, 0], lit: 0.6 }); lid(f, p.grow(ENTRY, 0.15), [24, -0.8], 3.12, LIGHT); }
  lid(f, BED, [14.7, 2.5], 3.2, SEDUM); f.walls(rect(9.2, 20.3, 1.12, 4), 3.2, 3.32, TRIM, true);
  const o = { high: 1.55, bay: 2.8 };
  front(f, p, edges(BED)[2], { ...o, door: 1, cloth: null }); front(f, p, edges(ENTRY)[2], { ...o, door: 0, bay: 4 }); front(f, p, edges(CORNER)[2], { ...o, door: -1 }); front(f, p, edges(CROSS)[1], { ...o, door: 1 }); front(f, p, edges(SHED)[1], { ...o, door: 1 });
  front(f, p, edges(WEST)[3], { ...o, door: -1, high: 1.3, bay: 3.4 });
}

export default [
  { name: 'Mint roofs below the park hill', at: [1586, 1511], origin: [1595, 1539], heading: 92.16, sea: 3.6, door: [26, 4], open: true, solids: [MAIN, SOUTH, NORTH, BACK_SOUTH, YARD, BACK_NORTH, PORCH], build: underHill },
  { name: 'Round house at the park tower', at: [1436, 1330], origin: [1426.2, 1319], heading: 0, sea: 31, door: [0, 32], open: true, solids: [...FANS.map(fan), PLANTED, LOW, STRIP, ...EXITS.map(([a, b, c, d]) => rect(a, b, c, d))], build: roundHouse },
  { name: 'Low hall across the park river', at: [1680, 1515], origin: [1666.8, 1523.2], heading: 7.56, sea: 2, door: [14, 5], open: true, solids: [WEST, CORNER, TILED, SHED, CROSS, ENTRY, BED], build: acrossRiver },
];
