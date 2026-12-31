// Esperantoplatsen 7-9: store and office of the Rosenlund spinning mill, 1849-59, all that is left of the factory. Bare yellow brick, green windows, small attic windows under the eaves, a tiled roof with two gables.
// Outline and height are the city's base map, the roof is read off its aerial photos of 2021, 2023 and 2025, the bays off photographs of the street side, the east end and the yard: good to half a metre or so.
// Guesses: the long side to the west and the south end, which no photograph shows, have the windows of the yard; the yard side of the north wing beyond its first three bays from the corner, with the café's door and how far its frame goes; the hatches in the two gables, which are seen from the air only. See docs/reference/esperantoplatsen.md.
// Local frame: x along the street side from west to east, z towards the yard, y = 0 the paving at the north-west corner; round the house it lies from 0.5 m lower (south-west) to 0.6 m higher (east).
import { paint } from '../../core/landmark-kit.js';
import { along, DOWN, field, ledge, moved, range, UP } from './boards.js';
import { at, eaves, edges, LIT } from './facade.js';
import { rod } from './on-wall.js';
import { shrub } from './planters.js';

const BRICK = paint('#b1a283', 'brick'), HEAD = paint('#a5936f', 'brick'), STONE = paint('#b7b1a3', 'granite'), TILE = paint('#b5704f', 'tile'), RED = paint('#9c553f', 'tile'); // the gables are a darker red
const GREEN = paint('#3f5a4a', 0), BOARDS = paint('#25423a', 'wood'), GUTTER = paint('#8fa596', 0), PIPE = paint('#7d8d92', 0), BLACK = paint('#222527', 0), SHEET = paint('#34383a', 0), WHITE = paint('#d8dad6', 0), RAIL = paint('#b9b2a4', 0), GREY = paint('#8d8f8c', 0), PLANKS = paint('#7d7668', 'wood'), SOIL = paint('#3d342b', 0), LAMP = paint('#efe6c8', 'paneLit'), GLASS = paint('#46545c', 'pane');
const RING = [[0, 0], [28.97, 0], [29.14, 10.5], [7.26, 11.16], [4.92, 12.48], [-7.87, 31.5], [-17.24, 25.3]];
const [STREET, EAST, NORTH_YARD, CORNER, WEST_YARD, SOUTH, WEST] = edges(RING);
const EAVE = 8.95, RIDGE = 11.95, IN = 5.5, K = (RIDGE - EAVE) / IN; // m; half the depth of a wing, and how steep the roof is
const BEND = [3, 5.45], HIP_EAST = [23.5, 5.35], HIP_SOUTH = [-9.45, 23.85]; // the ridge: where it turns, and where it stops
const CAFE = { t0: NORTH_YARD.len - 13.7, t1: NORTH_YARD.len - 1.9, deep: 3.9, top: 2.75, bays: 4, open: 2 }, post = (i) => CAFE.t0 + ((CAFE.t1 - CAFE.t0) * i) / CAFE.bays; // the frame before the café, and the bay one goes in by
const PLANTS = [...[2.4, 4.6, 10.9, 13.4].map((t) => [NORTH_YARD, NORTH_YARD.len - t, 4.5]), [NORTH_YARD, NORTH_YARD.len - 0.75, 0.5], [WEST_YARD, 2.6, 0.5]]; // boxes: wall, metres along it, metres before it
/** Ground before wall `e` that one cannot ride over: from t0 to t1, d0 to d1 metres out. */
const strip = (e, t0, t1, d0, d1) => [at(e, t0, d0), at(e, t1, d0), at(e, t1, d1), at(e, t0, d1)];
const CANOPY = 1.35; // m: its posts to each side of the main door
const GROUND = { y: 1.1, w: 1.12, h: 2.2 }, UPPER = { y: 4.85, w: 1.12, h: 2.15 }, ATTIC = { y: 7.8, w: 1.0, h: 0.62 };
const SASH = { frame: GREEN, fw: 0.045, out: 0.012, sill: 0, bars: [1, 2], thick: 0.03, lit: 0.35 };

/** Tools for wall `e`: windows by metres along it, each under a flat arch of upright bricks. */
function tools(f, e) {
  const P = along(e), put = (t, { y, w, h }, o = {}) => f.window(...at(e, t), ...e.n, y, w, h, { ...SASH, ...o });
  const head = (t, w, y) => field(f, P, HEAD, t - w / 2 - 0.12, t + w / 2 + 0.12, y + 0.06, y + 0.36, 0.012);
  const tall = (t) => { put(t, UPPER); head(t, UPPER.w, UPPER.y + UPPER.h); };
  return {
    P, head, put,
    /** A green door whose head is at `top`; returns its threshold. */
    door: (t, top, w, o) => f.door(...at(e, t), ...e.n, top, w, { glass: BOARDS, frame: GREEN, fw: 0.05, out: 0.012, bars: [1, 1], depth: 0.14, ...o }),
    lower: (...ts) => ts.forEach((t) => { put(t, GROUND, { bars: [0, 1] }); head(t, GROUND.w, GROUND.y + GROUND.h); }),
    upper: (...ts) => ts.forEach((t) => { tall(t); put(t, ATTIC, { bars: [2, 1], sill: 0 }); }),
    tall,
    /** A field set back into the wall, square or with a round head. */
    blind: (t, y, w, h, arch = false) => f.window(...at(e, t), ...e.n, y, w, h, { glass: BRICK, frame: BRICK, fw: 0.02, out: 0.004, bars: [0, 0], depth: 0.18, arch }),
    /** A white bell on an arm, as they hang between the windows. */
    lamp(p, t, y, out = 1.1) {
      rod(f, P(t, y + 0.25), P(t, y + 0.25, out), 0.025, BLACK); rod(f, P(t, y - 0.45), P(t, y + 0.2, out * 0.6), 0.018, BLACK);
      const [x, z] = at(e, t, out); p.cyl(0.07, 0.24, 0.22, 10, WHITE, x, y + 0.11, z); p.cyl(0.2, 0.2, 0.03, 10, LAMP, x, y - 0.01, z);
    },
  };
}

/** Capital of a pilaster: a slab over a narrower block (splayed on the real one) over a thin moulding, from t0 to t1. */
function capital(f, P, t0, t1) {
  ledge(f, P, BRICK, t0, t1, 3.0, 3.09, 0.16); ledge(f, P, BRICK, t0 + 0.05, t1 - 0.05, 2.78, 3.0, 0.1); ledge(f, P, BRICK, t0 + 0.02, t1 - 0.02, 2.62, 2.69, 0.07);
}

/** A blind arch between two capitals, with two slots over it. `t` = its middle, `side` = -1 or 1: where the corner of the house is. */
function blindArch(f, W, t, side) {
  const r = 1.2, outer = [t + side * 1.25, t + side * 2.3], inner = t - side * 1.75;
  W.blind(t, 0.66, r * 2, 2.43 + r, true);
  const c = 3.09, q = (i, k) => W.P(t + Math.cos((i * Math.PI) / 12) * k, c + Math.sin((i * Math.PI) / 12) * k, 0.014);
  for (const i of range(12)) f.quad(HEAD, q(i, r + 0.02), q(i + 1, r + 0.02), q(i + 1, r + 0.36), q(i, r + 0.36), W.P.n);
  capital(f, W.P, Math.min(...outer), Math.max(...outer)); capital(f, W.P, inner - 0.5, inner + 0.5);
  for (const s of [-1, 1]) W.blind(t + s * 0.65, 4.85, 0.16, 1.95);
}

/** A gable in the roof over wall `P`: its front `s0` metres in from the wall, `half` wide to each side, its ridge at `top`. No cheeks: its foot is the slope itself. */
function gable(f, P, over, t, s0, half, top, hatch) {
  const y = (s, k = 0) => over(P, t + k, s), s1 = s0 - 0.18, w1 = (half * (top - y(s1))) / (top - y(s0)), u = P.u, slope = [top - y(s0), half];
  let back = s0; while (y(back) < top - 0.02 && y(back + 0.02) > y(back)) back += 0.02;
  f.tri(BRICK, P(t - half, y(s0, -half), -s0), P(t + half, y(s0, half), -s0), P(t, top, -s0), P.n);
  for (const s of [-1, 1]) {
    const foot = P(t + s * w1, y(s1, s * w1), -s1), tip = P(t, top, -s1), n = [u[0] * s * slope[0], slope[1], u[2] * s * slope[0]];
    f.tri(RED, foot, tip, P(t, top, -back), n);
    f.quad(GREEN, foot, tip, P(t, top - 0.17, -s1), P(t + s * (w1 - 0.17), y(s1, s * (w1 - 0.17)), -s1), P.n);
    f.tri(GREEN, foot, tip, P(t, top - 0.02, -s0), n.map((v) => -v));
  }
  const [x, , z] = P(t, 0, -s0); f.window(x, z, P.n[0], P.n[2], y(s0) + 0.12, ...hatch, { glass: BOARDS, frame: GREEN, fw: 0.07, out: 0.02, bars: [0, 0], depth: 0.06 });
}

function roof(p, f) {
  const lip = p.grow(RING, 0.35), low = EAVE - 0.35 * K, J = [BEND[0], RIDGE, BEND[1]], H = [HIP_EAST[0], RIDGE, HIP_EAST[1]], T = [HIP_SOUTH[0], RIDGE, HIP_SOUTH[1]];
  const E = edges(RING), drawn = [], tile = (n, ...t) => { f.tri(TILE, ...t, n); drawn.push(t); };
  const slope = (i, ...top) => { const a = [lip[i][0], low, lip[i][1]], b = [lip[(i + 1) % 7][0], low, lip[(i + 1) % 7][1]], n = [E[i].n[0], 1.8, E[i].n[1]]; tile(n, a, b, top[0]); if (top[1]) tile(n, a, top[0], top[1]); };
  /** Height of the tiles `s` metres in from wall `P`, `t` along it. */
  const over = (P, t, s) => {
    const [x, , z] = P(t, 0, -s);
    for (const [a, b, c] of drawn) {
      const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
      if (Math.min(u, v, 1 - u - v) > -1e-6) return u * a[1] + v * b[1] + (1 - u - v) * c[1];
    }
    throw new Error(`Esperantoplatsen 7-9: no tiles ${s} m in from the wall at ${t} m`);
  };
  eaves(p, f, RING, low, 0.35, GUTTER);
  slope(0, H, J); slope(1, H); slope(2, J, H); slope(3, J); slope(4, T, J); slope(5, T); slope(6, J, T);
  for (const [a, b] of [[J, H], [J, T]]) { // ridge tiles, and the rail one walks along on the street side
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]), u = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], m = b === H ? [0, -1] : [-0.827, -0.563];
    const q = (t, d, y) => [a[0] + u[0] * t + m[0] * d, RIDGE + y, a[2] + u[1] * t + m[1] * d];
    for (const s of [-1, 1]) f.quad(TILE, q(-0.1, s * 0.16, -0.05), q(l, s * 0.16, -0.05), q(l, 0, 0.1), q(-0.1, 0, 0.1), [m[0] * s, 1, m[1] * s]);
    f.quad(RAIL, q(1.2, 0.75, -0.2), q(l - 1.2, 0.75, -0.2), q(l - 1.2, 1.15, -0.2), q(1.2, 1.15, -0.2), UP); f.quad(RAIL, q(1.2, 1.15, -0.27), q(l - 1.2, 1.15, -0.27), q(l - 1.2, 1.15, -0.2), q(1.2, 1.15, -0.2), [m[0], 0, m[1]]);
    for (let t = 1.6; t < l - 1; t += 2.4) rod(f, q(t, 1, -0.55), q(t, 1, -0.2), 0.03, RAIL);
  }
  /** A roof window flat on the slope over wall `e`, `s` metres in from it. */
  const pane = (e, t, s, w = 0.8, h = 1.15) => {
    const P = along(e), q = (a, b, up) => P(t + a, over(P, t + a, s + b) + up, -s - b), n = [e.n[0] * K, 1, e.n[1] * K], box = (a, b, c, d, up, hex) => f.quad(hex, q(a, c, up), q(b, c, up), q(b, d, up), q(a, d, up), n);
    box(-w / 2 - 0.09, w / 2 + 0.09, -h / 2 - 0.09, h / 2 + 0.09, 0.09, SHEET); box(-w / 2, w / 2, -h / 2, h / 2, 0.115, GLASS);
    for (const [c, m] of [[-h / 2 - 0.09, 1], [h / 2 + 0.09, -1]]) f.quad(SHEET, q(-w / 2 - 0.09, c, -0.02), q(w / 2 + 0.09, c, -0.02), q(w / 2 + 0.09, c, 0.09), q(-w / 2 - 0.09, c, 0.09), P.n.map((v) => v * m));
    for (const m of [-1, 1]) f.quad(SHEET, q(m * (w / 2 + 0.09), -h / 2, -0.02), q(m * (w / 2 + 0.09), h / 2, -0.02), q(m * (w / 2 + 0.09), h / 2, 0.09), q(m * (w / 2 + 0.09), -h / 2, 0.09), P.u.map((v) => v * m));
  };
  for (const x of [12.3, 17.6, 22.5]) { pane(STREET, x, 3); pane(NORTH_YARD, NORTH_YARD.len - (x - 7.26), 2.6); }
  for (const t of [9.8, 14.5, 19.4, 24.6]) pane(WEST, WEST.len - t, 2.9);
  for (const t of [13.2, 18.2]) pane(WEST_YARD, t, 3);
  gable(f, along(NORTH_YARD), over, NORTH_YARD.len - 1.75, 0, 1.35, EAVE + 1.8, [0.8, 1]); // over the wall beside the door
  gable(f, along(WEST_YARD), over, 9.4, 2.7, 1.5, RIDGE, [0.7, 0.72]);
}

/** The café's frame of black steel before the yard side of the north wing: beams, a low grey front, strings of bulbs. */
function pergola(p, f, ground) {
  const P = along(NORTH_YARD), { t0, t1, deep, top, bays: n } = CAFE;
  const low = (t, d) => ground(...at(NORTH_YARD, t, d));
  for (const i of range(n + 1)) {
    ledge(f, P, BLACK, post(i) - 0.05, post(i) + 0.05, top - 0.14, top, deep);
    for (const d of [deep, 0.3]) { const [x, z] = at(NORTH_YARD, post(i), d - 0.05), g = low(post(i), d) - 0.2; p.box(0.1, top - g, 0.1, BLACK, x, (top + g) / 2, z); }
  }
  for (const d of [0.3, 1.4, 2.65, deep]) { // the first stands clear of the wall: what lies within 0.14 m of a window is cut away before it
    ledge(f, moved(P, d - 0.1), BLACK, t0 - 0.05, t1 + 0.05, top - 0.1, top + 0.03, 0.1); f.back(...at(NORTH_YARD, (t0 + t1) / 2, d - 0.1), ...NORTH_YARD.n, t1 - t0 + 0.1, top - 0.1, top + 0.03, BLACK);
  }
  const front = moved(P, deep);
  for (const i of range(n)) {
    if (i === CAFE.open) continue;
    const g = Math.min(low(post(i), deep), low(post(i + 1), deep)); ledge(f, front, GREY, post(i) + 0.05, post(i + 1) - 0.05, g - 0.2, g + 0.95, 0, -0.06); f.back(...at(NORTH_YARD, (post(i) + post(i + 1)) / 2, deep - 0.06), ...NORTH_YARD.n, post(i + 1) - post(i), g - 0.2, g + 0.95, GREY);
  }
  for (const d of [1.4, deep + 0.04]) for (let t = t0 + 0.3, i = 0; t < t1; t += 0.55, i++) { const [x, y, z] = P(t, top - 0.2 - 0.12 * Math.abs(Math.sin(i * 0.45)), d); p.box(0.07, 0.1, 0.07, LAMP, x, y, z); }
}

/** A box of weathered planks with a shrub in it, `d` metres before wall `e`. */
function plantBox(f, ground, e, t, d, seed) {
  const [x, z] = at(e, t, d), g = ground(x, z), h = 0.34, i = h - 0.05, box = [...at(e, t, d - h), ...e.n, 2 * h, g - 0.15, g + 0.5];
  f.block(...box, 2 * h, PLANKS); f.back(...box, PLANKS);
  f.quad(SOIL, ...strip(e, t - i, t + i, d + i, d - i).map(([u, v]) => [u, g + 0.51, v]), UP);
  shrub(f, [x, g + 0.5, z], 0.45 + 0.1 * (seed % 3), 0.42, seed % 4, seed * 17);
}

/** The low pale foot of wall `e`, which climbs with the paving. */
function foot(f, ground, e, y0) {
  const P = along(e), n = Math.ceil(e.len / 3), a = -0.06, l = e.len + 0.12, y = (t) => ground(...at(e, t, 0.3)) + 0.28;
  for (const i of range(n)) {
    const t0 = a + (l * i) / n, t1 = a + (l * (i + 1)) / n, h0 = y(t0), h1 = y(t1);
    f.quad(STONE, P(t0, y0, 0.06), P(t1, y0, 0.06), P(t1, h1, 0.06), P(t0, h0, 0.06), P.n); f.quad(STONE, P(t0, h0, 0.06), P(t1, h1, 0.06), P(t1, h1), P(t0, h0), UP);
  }
}

function build(p, f, drop, ground) {
  const pipes = (e, ...ts) => ts.forEach((t) => f.drain(e, t, 0.1, EAVE - 0.3, { hex: PIPE }));
  f.walls(RING, -drop, EAVE - 0.06, BRICK); f.band(RING, 7.42, 7.5, 0.05, BRICK); for (const e of edges(RING)) foot(f, ground, e, -drop);
  roof(p, f);
  const street = tools(f, STREET), G = STREET.len, east = tools(f, EAST), north = tools(f, NORTH_YARD), B = NORTH_YARD.len, corner = tools(f, CORNER), M = CORNER.len / 2, west = tools(f, WEST_YARD), D = WEST_YARD.len, back = tools(f, WEST), south = tools(f, SOUTH);

  // The street side: a blind arch at each end, three windows to the pavement and blind fields between them.
  blindArch(f, street, G - 2.3, 1); blindArch(f, street, 2.3, -1);
  street.upper(...[7.3, 11.2, 13, 15.2, 19.6, 22].map((t) => G - t)); street.lower(...[10.9, 14.6, 21.3].map((t) => G - t));
  for (const t of [6, 12.75, 16.5, 22.9]) { street.blind(G - t, 0.75, 1.15, 2.2); ledge(f, street.P, BRICK, G - t - 0.7, G - t + 0.7, 3, 3.09, 0.09); }
  pipes(STREET, G - 4.85, G - 23.7);
  for (const t of [9.2, 17.4]) street.lamp(p, G - t, 7.1);

  // The east end, nearly blank: one window over a door of boards.
  capital(f, east.P, 0, 0.55);
  east.tall(3.8); east.door(3.8, 2.55, 1.35, { bars: [1, 0], planks: true, fan: false });
  east.put(3.8, { y: 2.62, w: 1.35, h: 0.6 }, { bars: [2, 0], sill: 0 }); east.head(3.8, 1.35, 3.22);
  east.lamp(p, 2.2, 7.3, 1.6);

  // The yard: the north wing behind the café's frame, the door in the cut corner, the west wing.
  north.upper(...range(7).map((i) => B - 2.3 - i * 2.95)); north.lower(...[2.9, 5.85, 11.75, 14.7, 17.65].map((t) => B - t));
  const cafe = B - 8.8; north.door(cafe, 3.3, 1.5, { fw: 0.07, panes: true });
  north.head(cafe, 1.5, 3.3); pipes(NORTH_YARD, B - 4.05);
  pergola(p, f, ground);
  corner.door(M, 3.05, 1.8, { fw: 0.08, arch: 0.3, panes: true, depth: 0.2 });
  corner.upper(M);
  for (const i of range(8)) { // a shallow curved roof of black sheet on four posts
    const q = (j, d, y = 0) => { const v = j / 4 - 1; return corner.P(M + v * 1.45, 3.14 + 0.3 * (1 - v * v) + y, d); }, n = [corner.P.u[0] * (i / 4 - 0.875) * 0.4, 1, corner.P.u[2] * (i / 4 - 0.875) * 0.4];
    f.quad(BLACK, q(i, 0, 0.07), q(i + 1, 0, 0.07), q(i + 1, 1.5, 0.07), q(i, 1.5, 0.07), n); f.quad(BLACK, q(i, 0), q(i + 1, 0), q(i + 1, 1.5), q(i, 1.5), DOWN); f.quad(BLACK, q(i, 1.5), q(i + 1, 1.5), q(i + 1, 1.5, 0.07), q(i, 1.5, 0.07), corner.P.n);
  }
  for (const s of [-CANOPY, CANOPY]) for (const d of [0.12, 1.4]) { const [x, z] = at(CORNER, M + s, d), g = ground(x, z) - 0.2; p.box(0.08, 3.2 - g, 0.08, BLACK, x, (3.2 + g) / 2, z); }

  PLANTS.forEach(([e, t, d], i) => plantBox(f, ground, e, t, d, i + 1));

  west.upper(3.9, 6.3, 9.4, ...[7.8, 4.9, 2.1].map((t) => D - t)); west.lower(3.9, 6.3, ...[11.3, 7.8, 4.9, 2.1].map((t) => D - t));
  west.door(1.55, 3.3, 0.95, { panes: true }); west.head(1.55, 0.95, 3.3);
  const wide = west.door(9.4, 3.45, 2.35, { glass: LIT, fw: 0.09, arch: 0.35, bars: [2, 1], depth: 0.22, shop: false });
  f.block(...at(WEST_YARD, 9.4, -0.12), ...WEST_YARD.n, 2.3, wide, wide + 0.38, 0.06, GREEN);
  { const q = (i, k) => { const v = i / 5 - 1; return west.P(9.4 + v * (1.27 + k * 0.6), 3.2 + (0.37 + k * 0.25) * (1 - v * v) + k * (1 - Math.abs(v) * 0.45), 0.014); }; for (const i of range(10)) f.quad(HEAD, q(i, 0), q(i + 1, 0), q(i + 1, 0.36), q(i, 0.36), west.P.n); }
  pipes(WEST_YARD, 0.12, D - 3.55); west.lamp(p, D - 9.4, 7.1);

  const every = range(10).map((i) => 2 + i * 2.95); back.upper(...every); back.lower(...every); pipes(WEST, 0.5, 15.25, WEST.len - 0.5);
  south.upper(2.2, 5.6, 9); south.lower(2.2, 5.6, 9);
}

export default [
  { name: 'Esperantoplatsen 7-9', at: [-675.8, 532.5], origin: [-680.2, 527.2], heading: 15.6, sea: 3.15, fine: true, build,
    solids: [...range(CAFE.bays).filter((i) => i !== CAFE.open).map((i) => strip(NORTH_YARD, post(i), post(i + 1), CAFE.deep - 0.1, CAFE.deep + 0.1)), ...[-CANOPY, CANOPY].map((s) => strip(CORNER, CORNER.len / 2 + s - 0.1, CORNER.len / 2 + s + 0.1, 1.3, 1.5)), ...PLANTS.map(([e, t, d]) => strip(e, t - 0.34, t + 0.34, d - 0.34, d + 0.34))] },
];
