// The police headquarters of 1967 on Ernst Fontells plats (Backström & Reinius) and what has grown on to it: a spine and bars of dark Helsingborg brick round courts, copper-clad storeys on the roof, a porch of
// pinkish stone with slots of dark glass; a white part in the west, a bar and a long house of dark glass in the north, and between them low roofs: a hall, a court under glass, a garden, one with sedum.
// Outlines and heights of all roofs are the city's base map's. The square is read off a photo in the city museum's programme for post-war houses, the other sides off the photos and the air photo of 2020 in the
// plan papers for the house next door, the roofs off the aerial photos of 2021 and 2025 (all looked at only): docs/reference/police-headquarters.md. Guesses: the fronts towards the inner courts and the west,
// and the place of the mast. The two painted emblems on the porch are left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { range } from './boards.js';
import { rect } from './facade.js';
import { onWall, rod, wallOf } from './on-wall.js';

const SEA = 6.7, X = 922, Z = 142, Y = (s) => s - SEA; // y = 0 on the square; places below are the world's
const BRICK = paint('#74665f', 'brick'), STONE = paint('#94867e', 'granite'), JOINT = paint('#b5a9a0', 0), COPPER = paint('#86a596', 0), SHEET = paint('#7d9b8c', 'roofing'), PATINA = paint('#4c5b5b', 0), WHITE = paint('#dedcd5', 0), DARK = paint('#1f2122', 0);
const ROOF = paint('#565b5e', 'roofing'), PALE = paint('#c9cdcd', 0), PANEL = paint('#d3d6d5', 0), GLASS = paint('#2f3e46', 'enamel'), BLUE = paint('#7d95a5', 'enamel'), GRID = paint('#a9b3b5', 0), STEEL = paint('#4a5257', 0), RAIL = paint('#b9bec0', 0);
const SEDUM = paint('#75633f', 0), LAWN = paint('#7f8a55', 0), PATH = paint('#c3b8a4', 0), GREEN = paint('#b3cbab', 0), BROWN = paint('#7c6a5c', 0), GRANITE = paint('#93979c', 'granite');

// What stands: [west, east, north, south, height of the roof above the sea, kind of front, hex of the roof]
const BRICKS = 31.55, PARTS = [
  [909, 920.5, 159.5, 189.8, BRICKS, 'brick', ROOF], [920.5, 956.8, 178.6, 189.8, BRICKS, 'brick', ROOF], [956.8, 968.4, 159.3, 189.8, BRICKS, 'brick', ROOF],
  [930.3, 949.6, 189.8, 225.7, BRICKS, 'brick', ROOF], // the spine
  [909.5, 921, 225.7, 256.3, BRICKS, 'brick', ROOF], [921, 957.4, 225.7, 237, BRICKS, 'brick', ROOF], [957.4, 968.8, 225.7, 256, BRICKS, 'brick', ROOF],
  [878.5, 909, 179.1, 190.3, 31.7, 'white', PALE], [878.5, 897.5, 190.3, 225.8, 31.7, 'white', PALE], [878.5, 909.5, 225.8, 237.2, 31.7, 'white', PALE],
  [908.9, 967.7, 127.6, 143.8, 31.5, 'glass', PALE], [874.3, 893.2, 27, 144.6, 32.35, 'glass', BLUE],
  [893.2, 908.9, 132.1, 139.4, 25.4, 'link', PALE], [911, 918.4, 143.8, 159.5, 25.5, 'link', PALE], [908.9, 911, 143.8, 159.5, 13.7, 'link', PALE],
  [897.5, 916, 190.3, 225.8, 16.83, 'low', PANEL], [916, 930.3, 189.8, 225.7, 16.83, 'low', GRID], [930.2, 949, 143.8, 178.6, 10.6, 'low', SEDUM],
  [878.5, 898.8, 156.5, 179.1, 7.8, 'low', LAWN], [898.8, 909, 156.4, 159.5, 7.5, 'low', PALE], [886.4, 894, 152.9, 156.5, 8.1, 'low', PALE], [920.5, 930.2, 159.6, 163.1, 7.7, 'low', PALE],
];
const PORCH = [949.6, 953.2, 202.6, 212.8], WALLS = [[955.4, 956.1, 192, 200.6], [955.4, 956.1, 214.8, 223.4]];
const L = ([x0, x1, z0, z1]) => rect(x0 - X, x1 - X, z0 - Z, z1 - Z);

/** The sides of all parts, cut where another part leans on them: { a, b: ends in the world, n, foot: roof below or null, top, kind }. */
function fronts() {
  const at = (x, z) => PARTS.find(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1), out = [];
  for (const [x0, x1, z0, z1, top, kind] of PARTS) for (const [fixed, from, to, n] of [[z0, x0, x1, [0, -1]], [z1, x0, x1, [0, 1]], [x0, z0, z1, [-1, 0]], [x1, z0, z1, [1, 0]]]) {
    const along = n[0] ? 2 : 0, cuts = [from, to, ...PARTS.flatMap((q) => [q[along], q[along + 1]]).filter((v) => v > from && v < to)].sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i++) {
      if (cuts[i + 1] - cuts[i] < 0.02) continue;
      const m = (cuts[i] + cuts[i + 1]) / 2, by = n[0] ? at(fixed + n[0] * 0.45, m) : at(m, fixed + n[1] * 0.45);
      if (by && by[4] > top - 0.3) continue;
      out.push({ fixed, from: cuts[i], to: cuts[i + 1], n, foot: by ? by[4] : null, top, kind });
    }
  }
  // One wall again where two pieces go on in line.
  for (let i = 0; i < out.length; i++) for (let k = out.length - 1; k > i; k--) {
    const a = out[i], b = out[k];
    if (Math.abs(a.fixed - b.fixed) > 0.3 || a.n[0] !== b.n[0] || a.n[1] !== b.n[1] || a.foot !== b.foot || a.kind !== b.kind || Math.abs(a.top - b.top) > 0.3) continue;
    if (Math.abs(a.to - b.from) < 0.05) a.to = b.to; else if (Math.abs(b.to - a.from) < 0.05) a.from = b.from; else continue;
    out.splice(k, 1); k = out.length;
  }
  return out;
}

// The seven rows of windows, metres above the square; the top row has a panel of green copper below. Then a band of brick laid on edge, a copper edge, a dark open gallery, the roof.
const ROWS = [[0.75, 2.6], [4.1, 5.8], [7.15, 8.85], [10.2, 11.9], [13.25, 14.95], [16.3, 18], [19.35, 21.05]], TOP = 6, EDGE = 22.75, ROOFLINE = Y(BRICKS);
const MIX = 'WnWWnWWWnWWnWnWWnWWnW'; // the square's back wall: wide and narrow windows in the order of its top row

/** Where the windows of one row stand. */
function columns(len, how, r) {
  if (len < 1.5) return []; // a corner between two parts
  if (how === 'mixed') {
    const s = r % 2 ? [...MIX].reverse() : [...MIX], w = s.map((c) => (c === 'W' ? 1.6 : 0.62)), gap = (len - 1.2 - w.reduce((a, b) => a + b, 0)) / (s.length - 1); let t = 0.6;
    return w.map((v) => { const c = [t, t + v]; t += v + gap; return c; });
  }
  const edge = how === 'end' ? len * 0.2 : 1.3, pitch = how === 'narrow' ? (r > 4 ? 1.9 : 1.02) : how === 'end' ? 1.45 : r === TOP ? 1.9 : 1.36, w = how === 'narrow' ? 0.6 : r === TOP && how !== 'end' ? 1.45 : 0.92;
  const n = Math.max(1, Math.floor((len - 2 * edge) / pitch)), s = (len - 2 * edge) / n; return range(n).map((i) => [edge + s * (i + 0.5) - w / 2, edge + s * (i + 0.5) + w / 2]);
}

/** Brick. `near`: windows with depth, for the sides seen from streets; else frames and panes laid on the wall. `gallery`: the open gallery of the square under the roof. */
function brick(f, w, e, foot, { near, how, gallery, skip, earth }) {
  const top = gallery ? EDGE : ROOFLINE, rows = ROWS.map((r, i) => [r[0], r[1], i]).filter(([y0]) => y0 > foot + 0.4), pane = { frame: WHITE, reveal: WHITE, depth: 0.13, lit: 0.25, blinds: 0.4, bar: 0.09 };
  if (foot < -2.1) rows.unshift([-1.7, -0.7, -1]); // the yards lie lower: one more row
  const laid = (a, b, y0, y1) => { w.quad(WHITE, a, b, y0, y1, 0.03); const wide = b - a > 1.4, m = (a + b) / 2; for (const [l, r] of wide ? [[a + 0.08, m - 0.04], [m + 0.04, b - 0.08]] : [[a + 0.08, b - 0.08]]) w.quad(hash01(l * 3.1 + y0 + e.fixed) < 0.35 ? WHITE_BLIND : PANE, l, r, y0 + 0.08, y1 - 0.08, 0.045); };
  let y = foot;
  for (const [y0, y1, r] of rows) {
    const cols = columns(e.len, how, r).filter(([a, b]) => (!skip || y0 > skip[2] || b < skip[0] || a > skip[1]) && earth((a + b) / 2) < y0), low = r === TOP ? y0 - 0.85 : y0;
    if (near) {
      w.quad(BRICK, 0, e.len, y, low); let t = 0;
      for (const [a, b] of cols) { w.quad(BRICK, t, a, low, y1); if (r === TOP) { w.quad(PATINA, a, b, low, y0, -0.04); w.ledge(BRICK, a, b, low, -0.04, 0); } w.pane(a, b, y0, y1, { ...pane, n: b - a > 1.4 ? 2 : 1 }); t = b; }
      w.quad(BRICK, t, e.len, low, y1); y = y1;
    } else for (const [a, b] of cols) { laid(a, b, y0, y1); if (r === TOP) w.quad(PATINA, a, b, low, y0, 0.03); }
  }
  w.quad(BRICK, 0, e.len, y, top);
  if (near) for (const i of range(Math.floor(e.len / 0.24))) w.quad(RIB, i * 0.24 + 0.1, i * 0.24 + 0.13, 21.75, 22.55, 0.012); // the band of upright bricks
  if (!gallery) { w.box(COPPER, 0, e.len, top - 0.14, top + 0.05, 0, 0.12); return; }
  const shut = gallery.length, on = shut ? 0 : 1.3; // the gallery goes on round the square's inner corners
  w.box(COPPER, 0, e.len, top - 0.12, top, 0, 0.14); w.ledge(DARK, -on, e.len + on, top, -1.3, 0); w.quad(DARK, -1.3, e.len + on, top, ROOFLINE, -1.3);
  w.box(DARK, -on, e.len + on - (shut ? 0.02 : 0), ROOFLINE - 0.42, ROOFLINE - 0.12, -1.3, 0.3); w.box(COPPER, 0, e.len, ROOFLINE - 0.12, ROOFLINE + 0.05, 0, 0.34);
  for (const t of gallery) { const s = t ? e.len - 0.4 : 0; w.box(BRICK, s, s + 0.4, EDGE, ROOFLINE - 0.4, -1.3, 0); } // closed at the corner of the street
}
const PANE = paint('#54636b', 'enamel'), WHITE_BLIND = paint('#b7bbb8', 'enamel'), RIB = paint('#4f3b34', 0);

/** White panels with rows of small square windows. */
function white(w, len, foot, top) {
  w.quad(PANEL, 0, len, foot, top); const n = Math.round((len - 1) / 1.75), s = (len - 1) / n;
  for (let y = top - 2.2; y > foot + 0.5; y -= 3.05) for (const i of range(n)) { const m = 0.5 + s * (i + 0.5); w.quad(hash01(m + y) < 0.25 ? BLUE : GLASS, m - 0.5, m + 0.5, y, y + 1.15, 0.03); }
  w.box(PALE, 0, len, top - 0.1, top + 0.08, 0, 0.08);
}
/** Dark glass in a grid; `fine` metres from post to post. */
function glazed(w, len, foot, top, pitch, frame, edge) {
  w.quad(GLASS, 0, len, foot, top); const n = Math.max(1, Math.round(len / pitch)), base = Math.max(foot, 0.4 - 3);
  for (const i of range(n + 1)) { const m = (len * i) / n; w.quad(frame, Math.max(0, m - 0.05), Math.min(len, m + 0.05), base, top, 0.05); }
  for (let y = top - 0.55, k = 0; y > foot + 0.6; y -= k++ % 2 ? 2 : 1.05) w.quad(frame, 0, len, y, y + 0.1, 0.04);
  w.box(edge, 0, len, top - 0.5, top + 0.12, 0, 0.12);
}
const VEIL = paint('#4a5a63', 'enamel'), VEIL_LINE = paint('#5d6d75', 0), VEIL_PANE = paint('#26323a', 'enamel'), VEIL_FRAME = paint('#7f9096', 0), FOOT = paint('#22282c', 'enamel');
/** The long house in the north: a skin of blue-grey glass before dark walls, so that floors and windows only shine through, over a black foot two floors high; a dark top floor under a thin pale slab. The northern end
 * is read off a photo of 2010 (docs/reference/centre-from-above.md): between blank edges two windows, three, two. The same groups along the sides are a guess; a piece too short for a group has none. */
function veiled(w, len, foot, top) {
  const low = Math.max(foot, top - 21.4), high = top - 2.9 - low - 0.5, n = Math.max(1, Math.round(high / 3.6)), s = high / n, group = 11, m = len < group + 1 ? 0 : Math.max(1, Math.round(len / 19)), part = len / m;
  w.quad(FOOT, 0, len, foot, low); w.quad(VEIL, 0, len, low + 0.35, top - 2.9); w.quad(FOOT, 0, len, top - 2.9, top - 0.3); w.box(VEIL_FRAME, 0, len, low, low + 0.35, 0, 0.16); w.box(PALE, 0, len, top - 0.3, top + 0.1, 0, 0.5);
  for (const k of range(n + 1)) { const y = low + 0.5 + s * k; if (k < n) for (const i of range(m)) { const c = part * (i + 0.5); for (const [a, q] of [[c - group / 2, 2], [c - 1.5, 3], [c + group / 2 - 1.9, 2]]) for (const j of range(q)) { const t = a + j * 1; w.quad(VEIL_FRAME, t - 0.06, t + 0.96, y + 0.9, y + 2.4, 0.02); w.quad(VEIL_PANE, t + 0.02, t + 0.88, y + 0.98, y + 2.32, 0.035); } } w.quad(VEIL_LINE, 0, len, y - 0.1, y + 0.1, 0.03); }
  const posts = Math.max(1, Math.round(len / 2.95)); for (const i of range(posts + 1)) { const t = (len * i) / posts; w.quad(VEIL_LINE, Math.max(0, t - 0.025), Math.min(len, t + 0.025), low + 0.35, top - 0.3, 0.045); }
}

function porch(p, f, ground) {
  const [x0, x1, z0, z1] = PORCH, top = Y(19.45), len = z1 - z0, w = onWall(f, wallOf([x1 - X, z0 - Z], [x1 - X, z1 - Z], [x0 - X, 207 - Z]), 0, 71), n = 11, s = (len - 1) / n, tiers = [[3.75, 7.05], [8.15, 11.5]];
  const slots = range(n).map((i) => [0.5 + s * (i + 0.5) - 0.31, 0.5 + s * (i + 0.5) + 0.31]);
  w.grid(STONE, 2.9, top, slots, tiers, (a, b, y0, y1) => w.pane(a, b, y0, y1, { frame: DARK, reveal: STONE, depth: 0.2, rails: [(y0 + y1) / 2], lit: 0.3, blinds: 0, bar: 0.08 }));
  for (const i of range(n + 1)) w.quad(JOINT, 0.5 + s * i - 0.012, 0.5 + s * i + 0.012, 2.9, top - 0.15, 0.012); w.quad(JOINT, 0, len, 7.58, 7.61, 0.012);
  const doors = [[1.1, 2.7], [3.2, 4.8], [5.4, 7], [7.5, 9.1]]; let t = 0; // glazed doors between stone piers
  for (const [a, b] of doors) { const sill = 0.03 + Math.max(0, ...[a, b].map((u) => ground(x1 - X + 0.4, z0 + u - Z))); w.quad(STONE, t, a, -1.5, 2.9); w.quad(STONE, a, b, -1.5, sill); w.quad(STONE, a, b, 2.55, 2.9); w.pane(a, b, sill, 2.55, { n: 2, frame: DARK, reveal: STONE, depth: 0.45, lit: 0.85, blinds: 0, rails: [2.1] }); t = b; } w.quad(STONE, t, len, -1.5, 2.9);
  for (const [z, away] of [[z0, 1], [z1, -1]]) { const c = onWall(f, wallOf([x0 - X, z - Z], [x1 - X, z - Z], [x0 - X, z + away - Z]), 0, 72); c.quad(STONE, 0, x1 - x0, -1.5, top); for (const u of [1.2, 2.4]) c.quad(JOINT, u - 0.012, u + 0.012, 0, top - 0.15, 0.012); }
  f.quad(SHEET, ...L(PORCH).map(([x, z]) => [x, top + 0.04, z]), [0, 1, 0]);
  const lip = L([x0 - 0.2, x1, z0, z1]); f.band(lip, top - 0.16, top + 0.05, 0.14, COPPER);
}

/** A storey of green copper with sloping sides over [x0, x1] by [z0, z1], `h` high; `eyes`: [x, z, side] of its small windows. */
function copper(f, p, [x0, x1, z0, z1], h, eyes) {
  const y = ROOFLINE + 0.04, d = 1.7, a = L([x0, x1, z0, z1]), b = L([x0 + d, x1 - d, z0 + d, z1 - d]);
  for (const i of range(4)) { const j = (i + 1) % 4, n = [a[i][1] - a[j][1], a[j][0] - a[i][0]], m = [(a[i][0] + a[j][0]) / 2 - (a[0][0] + a[2][0]) / 2, (a[i][1] + a[j][1]) / 2 - (a[0][1] + a[2][1]) / 2], s = Math.sign(n[0] * m[0] + n[1] * m[1]) / Math.hypot(...n); f.quad(SHEET, [a[i][0], y, a[i][1]], [a[j][0], y, a[j][1]], [b[j][0], y + h, b[j][1]], [b[i][0], y + h, b[i][1]], [n[0] * s * h, d, n[1] * s * h]); }
  f.quad(SHEET, ...b.map(([x, z]) => [x, y + h, z]), [0, 1, 0]);
  for (const [x, z] of eyes) { p.box(1.5, 1.5, 1.5, COPPER, x - X, y + 1.05, z - Z); const w = onWall(f, wallOf([x + 0.75 - X, z - 0.6 - Z], [x + 0.75 - X, z + 0.6 - Z], [x - X, z - Z]), y, 73); w.pane(0.08, 1.12, 0.45, 1.65, { d: 0.05, depth: 0.03, n: 2, frame: WHITE, blinds: 0, lit: 0.2 }); }
}

function roofs(p, f) {
  for (const [x0, x1, z0, z1, top, kind, hex] of PARTS) f.quad(hex, ...L([x0, x1, z0, z1]).map(([x, z]) => [x, Y(top) + 0.04, z]), [0, 1, 0]);
  const box = (x0, x1, z0, z1, asl, h, hex) => p.box(x1 - x0, h, z1 - z0, hex, (x0 + x1) / 2 - X, Y(asl) + h / 2, (z0 + z1) / 2 - Z), lay = (hex, asl, q, up = 0.07) => f.quad(hex, ...L(q).map(([x, z]) => [x, Y(asl) + up, z]), [0, 1, 0]);
  copper(f, p, [958, 968.2, 226.4, 255.2], 3.2, [[966.6, 233], [966.6, 238.5]]); copper(f, p, [932.4, 949, 211.5, 227.5], 3.2, [[947.4, 216], [947.4, 220]]);
  for (const [z, s] of [[193, 5.5], [200.5, 5], [206.8, 2.6]]) box(936.5, 943.5, z, z + s, BRICKS, 1.7, STEEL);
  for (const [x, z] of [[913, 164], [962, 164]]) { box(x - 1.6, x + 1.6, z - 1.5, z + 1.5, BRICKS, 2.2, SHEET); box(x - 4, x + 4, z + 4, z + 9, BRICKS, 1.1, RAIL); } // huts and netting over the wings
  for (const k of [0, 1]) rod(f, [912 - X, Y(BRICKS) + 0.3, 183 + k * 2.4 - Z], [965 - X, Y(BRICKS) + 0.3, 183 + k * 2.4 - Z], 0.09, BROWN);
  for (const [x, z] of [[925, 231], [934, 233], [945, 231.5], [952, 232], [914, 230]]) box(x - 1, x + 1, z - 0.8, z + 0.8, BRICKS, 1.1, STEEL);
  // The white part: fields of pale green, a brown square, a lattice mast.
  lay(GREEN, 31.7, [880, 897, 196, 220]); lay(BROWN, 31.7, [880, 890, 201, 211], 0.12); lay(GREEN, 31.7, [892, 907, 226.5, 229.5]); box(881, 894, 180.5, 183.5, 31.7, 1.5, BLUE);
  const mast = [886.5, 216], up = 17, y = Y(31.7); for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) rod(f, [mast[0] + a - X, y, mast[1] + b - Z], [mast[0] + a * 0.5 - X, y + up, mast[1] + b * 0.5 - Z], 0.05, RAIL);
  for (const i of range(10)) { const h0 = (up * i) / 10, h1 = (up * (i + 1)) / 10, r = (h) => 0.45 * (1 - h / up / 2), [m0, m1] = [mast[0] - X, mast[1] - Z]; for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) rod(f, [m0 + ax * r(h0), y + h0, m1 + az * r(h0)], [m0 + bx * r(h1), y + h1, m1 + bz * r(h1)], 0.03, RAIL); }
  // The glass houses in the north: a long low box on the bar; panes along both sides of the long roof, a pale strip down its middle.
  box(911, 949.5, 129.4, 138.2, 31.5, 1.5, PANEL); lay(PANEL, 32.35, [879, 889, 27.5, 144]); box(880.4, 886.6, 34, 137, 32.35, 1.3, RAIL);
  for (const i of range(39)) for (const x of [874.6, 889.2]) f.fine?.quad(WHITE, ...L([x, x + 4, 29 + i * 2.95, 29.12 + i * 2.95]).map(([a, b]) => [a, Y(32.35) + 0.09, b]), [0, 1, 0]);
  // The glass over the court falls both ways.
  const gy = Y(16.83) + 0.06, [g0, g1, g2, g3] = [916.6 - X, 929.8 - X, 192 - Z, 225.2 - Z], gm = (g0 + g1) / 2; for (const [a, s] of [[g0, -1], [g1, 1]]) { f.quad(BLUE, [a, gy, g2], [a, gy, g3], [gm, gy + 1.3, g3], [gm, gy + 1.3, g2], [s * 0.2, 1, 0]); for (const i of range(18)) { const z = g2 + ((g3 - g2) * i) / 17; f.fine?.quad(WHITE, [a, gy + 0.03, z - 0.05], [a, gy + 0.03, z + 0.05], [gm, gy + 1.33, z + 0.05], [gm, gy + 1.33, z - 0.05], [s * 0.2, 1, 0]); } }
  for (const [z, s] of [[g2, -1], [g3, 1]]) f.tri(GRID, [g0, gy, z], [g1, gy, z], [gm, gy + 1.3, z], [0, 0, s]);
  // The garden: a path in curves over the lawn.
  const N = 40, rim = range(N + 1).map((i) => { const t = (i / N) * 17.8, x = 880 + t, z = 167.5 + Math.sin(t / 2.5) * 5.5, k = Math.cos(t / 2.5) * 2.2, l = Math.hypot(1, k) / 0.7; return [1, -1].map((s) => [x - (k / l) * s - X, Y(7.8) + 0.1, z + s / l - Z]); });
  for (const i of range(N)) f.quad(PATH, rim[i][0], rim[i + 1][0], rim[i + 1][1], rim[i][1], [0, 1, 0]);
}

function build(p, f, drop, ground) {
  for (const [i, e] of fronts().entries()) {
    const P = (v) => (e.n[0] ? [e.fixed - X, v - Z] : [v - X, e.fixed - Z]), a = P(e.from), b = P(e.to), o = { ...wallOf(a, b, [a[0] - e.n[0], a[1] - e.n[1]]), fixed: e.fixed }, w = onWall(f, o, 0, 100 + i), top = Y(e.top);
    const spots = Math.ceil(o.len / 2), under = (t, d) => ground(a[0] + ((b[0] - a[0]) * t) / o.len + e.n[0] * d, a[1] + ((b[1] - a[1]) * t) / o.len + e.n[1] * d);
    const foot = e.foot ? Y(e.foot) : Math.min(...range(spots + 1).map((k) => under((o.len * k) / spots, 0.5))) - 0.6, earth = (t) => (e.foot ? -99 : under(t, 0.4));
    if (e.kind === 'brick') {
      const east = e.n[0] > 0 && e.fixed > 940, square = e.from >= 189 && e.to <= 226 && e.fixed === 949.6 || !e.n[0] && e.from >= 949 && (e.fixed === 189.8 || e.fixed === 225.7);
      const how = !square ? (o.len < 13 ? 'end' : 'even') : e.n[0] ? 'mixed' : e.fixed === 189.8 ? 'narrow' : 'even';
      brick(f, w, o, foot, { near: square || east || (e.n[1] > 0 && e.from > 920), how, gallery: square && (e.n[0] ? [] : [1]), skip: square && e.n[0] ? [PORCH[2] - e.from - 0.1, PORCH[3] - e.from + 0.1, Y(19.45)] : null, earth });
    } else if (e.kind === 'white') white(w, o.len, foot, top);
    else if (e.kind === 'glass' && (e.fixed < 894 && e.n[0] || !e.n[0] && e.to < 894)) veiled(w, o.len, foot, top);
    else if (e.kind === 'glass') glazed(w, o.len, foot, top, 1.5, GRID, PANEL);
    else if (e.kind === 'link') glazed(w, o.len, foot, top, 1.5, GRID, PANEL);
    else { w.quad(BRICK, 0, o.len, foot, top); w.box(PALE, 0, o.len, top - 0.2, top + 0.06, 0, 0.1); }
  }
  porch(p, f, ground); roofs(p, f);
  for (const q of WALLS) { const g = ground((q[0] + q[1]) / 2 - X, (q[2] + q[3]) / 2 - Z); p.box(q[1] - q[0], 1, q[3] - q[2], GRANITE, (q[0] + q[1]) / 2 - X, g, (q[2] + q[3]) / 2 - Z); }
}

export default [{ name: 'Ernst Fontells plats 2', at: [940, 208], origin: [X, Z], heading: 0, sea: SEA, door: [PORCH[1] - X + 0.6, 207.7 - Z], open: true, solids: [...PARTS, PORCH].map(L), fences: WALLS.map(L), build }];
