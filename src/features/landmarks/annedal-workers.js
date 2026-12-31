// The fourteen houses of Göteborgs Arbetarebostads AB on and behind Carl Grimbergsgatan, 1880 to 1886, by Viktor Adler: two floors and an attic of red
// brick, a block at each end that stands out a little, and gables on one ridge height: six, seven on the two long ones, five where a corner is cut off. The row on the street has patterned brickwork, the others little.
// Read off the city museum's photo of about 1890 (GMA:3239:30, corner of the row): floors, windows, cornices, gables; off a colour photo of 2011: brick, trim,
// frames, sills; off the city's base map and aerial of 2025 (CC0): outlines, height of the eaves, cut corners, tiles and chimneys.
// Guesses: the sides to the yard with the doors, the attic windows of the plain houses, and that the northern long house has the trim of no. 14.
import { paint } from '../../core/landmark-kit.js';
import { at, UNLIT } from './facade.js';
import { edge } from './linne-row.js';
import { arch, base, field, on, rake, rakeTeeth, teeth } from './two-bricks.js';

const brick = (h) => paint(h, 'brick'), flat = (h) => paint(h, 0), tile = (h) => paint(h, 'tile');
const WALL = brick('#ac7c70'), YELLOW = brick('#b1a285'), ARCH = brick('#9c6655'), DARK = brick('#6b4a42'), CHIMNEY = brick('#8d6a5e'), FOOT = paint('#7f7a74', 'granite');
const CLAY = tile('#c9774f'), BRIGHT = tile('#d47f45'), RED = tile('#b5654f'), BROWN = tile('#a77259'), TAN = tile('#c08c66');
const SASH = flat('#4a3a34'), SILL = flat('#908b86'), SHEET = flat('#a7a8a6'), VERGE = flat('#4b3f3a'), PIPE = flat('#4a3530'), DOOR = paint('#4b3a30', 'wood'), SKY = flat('#39424b');
const UP = [0, 1, 0], DOWN = [0, -1, 0], SEA = 2; // y is the game's own height: metres above the sea, less 2
const TILES = 0.14; // how far the tiles lie above the line of the roof

// The plan, half of it: out to the end walls and to the long sides, the middle set back, the end gable that stands out, and half the width of the gables.
const Z = 5.8, MID = 5.3, OUT = 0.3, HALF = 2.35, END = 2.2, CUT = 2.9, FRONT = 4;

/** Low buildings beside two of them, off the base map: outline and height of the roof above the sea; what they are made of is seen from above only. */
const GLASSHOUSE = { ring: [[-220.2, 1426.3], [-219.1, 1431.3], [-216.2, 1429.8], [-215.3, 1428.5], [-214.9, 1427], [-215.3, 1425.1]], y: 32.5, wall: UNLIT, roof: flat('#a7b4bb') };
const SHED = { ring: [[-228.5, 1434.9], [-223.3, 1433.6], [-222.9, 1435.4], [-219.2, 1434.6], [-219.7, 1432.5], [-222.4, 1433.1], [-223.2, 1429.7], [-229.4, 1431.2]], y: 31.8, wall: DOOR, roof: SASH };

// Middle, direction of the long side (degrees clockwise from east) and eaves of the end blocks above the sea; tiles of the end at -x, the middle and the end at +x.
const HOUSES = [
  // The row on the street, nos. 16 to 28, and the two long houses north of it.
  [-279.9, 1520.5, 120.5, 33.7, [BROWN, BROWN, RED], { rich: true }], [-293.4, 1544, 120.9, 32.1, [CLAY, CLAY, BROWN], { rich: true }],
  [-307.3, 1567.5, 121, 30.7, [CLAY, CLAY, RED], { rich: true }], [-321.1, 1591, 120.4, 29.7, [TAN, CLAY, BRIGHT], { rich: true }],
  [-259.9, 1485.4, 120.3, 35.6, [BRIGHT, CLAY, RED], { rich: true, long: true }], [-248, 1437.2, 93.1, 35.1, [RED, BRIGHT, RED], { rich: true, long: true }],
  // Behind it, and up the slope.
  [-259.1, 1532.7, 120.8, 35.5, [BRIGHT, RED, RED], { cut: 1 }], [-272.8, 1556.1, 119.8, 34.1, [CLAY, CLAY, CLAY]], [-286.8, 1579.7, 120, 32.8, [CLAY, CLAY, CLAY]],
  [-300.2, 1603.2, 121.1, 31, [CLAY, BROWN, BRIGHT], { cut: -1 }], [-225.4, 1420.9, 165.2, 38.6, [TAN, TAN, TAN], { annexe: GLASSHOUSE }], [-224, 1451.5, 191.8, 40.5, [CLAY, CLAY, CLAY], { annexe: SHED }],
  [-231.8, 1480.9, 191.9, 41.2, [CLAY, CLAY, CLAY]], [-242.1, 1506, 29.7, 39.1, [CLAY, CLAY, CLAY]],
];
/** Further outlines on the map that a model replaces: the row's houses are two each, one house has its shed. */
const ALSO = { '-224': [[-225.6, 1432.2]], '-279.9': [[-283, 1525]], '-293.4': [[-296, 1549]], '-307.3': [[-311, 1572]], '-321.1': [[-324, 1596]] };
const AT = { '-279.9': [-277, 1517], '-293.4': [-291, 1541], '-307.3': [-305, 1564], '-321.1': [-319, 1588] };

/** From metres east and south to the local metres of a house at x0, z0 whose long side runs at `turn` degrees. */
const local = (x0, z0, turn, cos = Math.cos((turn * Math.PI) / 180), sin = Math.sin((turn * Math.PI) / 180)) => ([x, z]) => [(x - x0) * cos + (z - z0) * sin, (z - z0) * cos - (x - x0) * sin];
/** What stops the bike: the plan of the house. */
const plan = (X, cut = 0) => [[-X, Z], [X, Z], ...(cut < 0 ? [[X, CUT - Z], [X - CUT, -Z]] : [[X, -Z]]), ...(cut > 0 ? [[CUT - X, -Z], [-X, CUT - Z]] : [[-X, -Z]])];

// The outlines on the map lie one to four metres beside those of the base map. So only the plan of the model stops the bike, except in the row, where both do (up to 1.5 m of open air at the southern ends).
export default HOUSES.map(([x, z, turn, eave, tiles, { annexe, ...o } = {}]) => { const X = o.long ? 14.65 : 8.8, low = annexe && { ...annexe, ring: annexe.ring.map(local(x, z, turn)) }; return {
  name: `Annedal, Adler house at ${Math.round(x)}, ${Math.round(z)}`, at: AT[x] ?? [x, z], also: ALSO[x], origin: [x, z], heading: -turn, sea: SEA, gates: false, fine: true, open: !AT[x], unplanted: !AT[x],
  solids: [plan(X + OUT, o.cut), ...(low ? [low.ring] : [])],
  build: (p, f) => {
    house(p, f, { eave: eave - SEA, tiles, X, ...o });
    if (low) lowHouse(p, f, low);
  },
}; });

function house(p, f, { X, eave, tiles, rich = false, long = false, cut = 0 }) {
  const g = f.fine ?? f, rise = rich ? 2.5 : 2.9, top = eave + rise, mid = rich ? eave - 1.15 : eave, foot = eave - 8.35; // eaves of the middle; top of the stone foot
  const F1 = foot + 0.5, F2 = foot + 3.85, C = X - HALF, IN = X - 2 * HALF; // sills; where the ridges cross; where the end blocks begin
  const shape = { X, C, IN, eave, mid, top, rise, long, cut, over: rich ? 0.12 : 0.5, tiles };
  const window = (e, t, y, w = 1.12, h = 1.85, o = {}) => {
    const [x, z] = at(e, t), rise = o.arch === true ? w / 2 : 0.16;
    if (y < p.ground(...at(e, t, 0.4)) + 0.1) return false; // the ground is higher here
    f.window(x, z, ...e.n, y, w, h, { frame: ARCH, bar: SASH, fw: 0.05, out: 0.015, bars: [1, 0], arch: 0.16, lit: 0.45, depth: 0.16, ...o });
    arch(g, e, t, y + h - rise, w + 0.08, rise + 0.02, 0.24, ARCH, 0.025);
    if (!o.bare) g.block(x, z, ...e.n, w + 0.16, y - 0.13, y - 0.01, 0.1, SILL);
    return true;
  };
  const line = (e, t0, t1, y0, y1, d, hex) => f.block(...at(e, (t0 + t1) / 2), ...e.n, t1 - t0 + 2 * d, y0, y1, d, hex);
  /** Stone foot, wall up to y1, and the courses between and above the floors. */
  const wall = (e, y1, low = Math.min(p.ground(...e.a), p.ground(...e.b)) - 0.8) => {
    const P = on(e);
    base(f, e, FOOT, low, foot, 0.06); f.quad(FOOT, P(0, foot, 0), P(e.len, foot, 0), P(e.len, foot, 0.06), P(0, foot, 0.06), UP); field(f, e, WALL, 0, e.len, foot, y1);
    if (!rich) { line(e, 0, e.len, foot + 3.3, foot + 3.42, 0.03, YELLOW); return; }
    line(e, 0, e.len, foot + 3.08, foot + 3.15, 0.03, YELLOW); teeth(g, e, YELLOW, 0, e.len, foot + 3.3, foot + 3.5, 0.08); line(e, 0, e.len, foot + 3.5, foot + 3.62, 0.11, DARK); line(e, 0, e.len, foot + 3.62, foot + 3.67, 0.14, SHEET);
  };
  /** The heavy cornice above the upper floor. */
  const cornice = (e, t0 = 0, t1 = e.len) => {
    line(e, t0, t1, mid - 0.78, mid - 0.7, 0.03, YELLOW); teeth(g, e, YELLOW, t0, t1, mid - 0.6, mid - 0.42, 0.08); line(e, t0, t1, mid - 0.42, mid - 0.3, 0.1, ARCH);
    teeth(g, e, YELLOW, t0, t1, mid - 0.3, mid - 0.14, 0.16); line(e, t0, t1, mid - 0.14, mid - 0.05, 0.2, DARK); line(e, t0, t1, mid - 0.05, mid, 0.24, SHEET);
  };
  const cellar = (e, t) => { const free = foot - p.ground(...at(e, t, 0.4)); if (free > 1.9) window(e, t, foot - 1.5, 0.95, 1.1, { proud: 0.07, depth: 0.1 }); else if (free > 0.62) f.window(...at(e, t), ...e.n, foot - 0.5, 0.75, 0.36, { frame: FOOT, bar: SASH, fw: 0.05, lit: 0.1, depth: 0.1, proud: 0.07, out: 0.02 }); };
  const pair = (e, t, half) => { for (const u of [-half, half]) { const low = window(e, t + u, F1); window(e, t + u, F2); if (rich && low) for (const v of [-0.4, -0.13, 0.13, 0.4]) g.block(...at(e, t + u + v), ...e.n, 0.12, F1 - 0.4, F1 - 0.16, 0.05, YELLOW); cellar(e, t + u); } };
  /** A gable `half` wide on both sides of the middle of wall e, above height y0. */
  const gable = (e, half, y0, end) => {
    const P = on(e), m = e.len / 2, N = [e.n[0], 0, e.n[1]];
    f.tri(WALL, P(m - half, y0), P(m + half, y0), P(m, top), N);
    if (!rich) { rake(f, e, m, half, y0, top, 0.3, YELLOW, 0.03); for (const u of [-0.5, 0.5]) window(e, m + u, eave + 0.05, 0.72, 1.2); return; }
    const s = end ? 1.3 : 1, y = end ? mid - 0.05 : mid + 0.14, side = end ? 1.62 : 1.3, tall = end ? 2.35 : 1.98;
    for (const [u, w, h] of [[-0.86 * s, 0.6 * s, side], [0, 0.7 * s, tall], [0.86 * s, 0.6 * s, side]]) window(e, m + u, y, w, h, { arch: true, bare: !end, lit: 0.3 });
    rake(f, e, m, half, y0, top, 0.42, ARCH, 0.06); rake(f, e, m, half, y0 + 0.02, top + 0.02, 0.2, DARK, 0.12); rakeTeeth(g, e, m, half, y0, top, 0.46, YELLOW, 0.07);
    if (end) for (const u of [-1.78, -0.63, 0.63, 1.78]) f.block(...at(e, m + u), ...e.n, 0.18, foot + 3.67, y - 0.12, 0.07, DARK);
    // The edge of brick that rises above the tiles, a block at each foot and one on the top.
    const K = 0.24;
    for (const k of [-1, 1]) {
      const a = m + k * (half + 0.06), q = (t, h, d) => P(t, h, d);
      f.quad(SHEET, q(a, y0 + K, 0.14), q(m, top + K, 0.14), q(m, top + K, -0.26), q(a, y0 + K, -0.26), UP); f.quad(ARCH, q(a, y0 - 0.05, 0.14), q(m, top - 0.05, 0.14), q(m, top + K, 0.14), q(a, y0 + K, 0.14), N); f.quad(ARCH, q(a, y0, -0.26), q(m, top, -0.26), q(m, top + K, -0.26), q(a, y0 + K, -0.26), [-N[0], 0, -N[2]]);
      block(at(e, m + k * (half - 0.12), -0.06), 0.25, y0 - 0.55, y0 + 0.5);
    }
    block(at(e, m, -0.06), 0.27, top - 0.1, top + 0.72); block(at(e, m, -0.06), 0.35, top + 0.6, top + 0.8);
  };
  const block = ([x, z], r, y0, y1) => p.block(x - r, x + r, y0, y1, z - r, z + r, ARCH);

  for (const k of [1, -1]) { // the street side with the end at +x, then the yard side with the end at -x
    const V = (x, z) => [k * x, k * z], E = (a, b) => edge(V(...a), V(...b)), M = E([-IN, MID], [IN, MID]), yard = k < 0;
    // The middle.
    wall(M, mid); if (rich) cornice(M);
    const n = Math.round(M.len / 2.03), doors = yard ? (long ? [M.len / 2 - 5.1, M.len / 2 + 5.1] : [M.len / 2]) : [];
    for (let i = 0; i < n; i++) {
      const t = (M.len * (i + 0.5)) / n, free = doors.every((d) => Math.abs(d - t) > 1.25);
      window(M, t, F2); if (free) { window(M, t, F1); cellar(M, t); }
      if (!rich && i % 2 === (n % 2 ? 0 : i < n / 2 ? 0 : 1)) window(M, t, mid - 1.12, 0.7, 0.72, { arch: 0.08 });
    }
    for (const d of doors) entrance(p, f, M, d, foot);
    if (long && !yard) { const G = E([-FRONT, MID], [FRONT, MID]); gable(G, FRONT, mid, false); }
    for (const s of [-1, 1]) {
      const cutHere = yard && cut === s, pts = (a, b) => (s > 0 ? E(a, b) : E([-b[0], b[1]], [-a[0], a[1]]));
      wall(pts([IN, MID], [IN, Z]), cutHere ? eave - 0.22 : eave); // the short side of the block that stands out
      if (rich) f.tri(WALL, [k * s * IN, eave, k * MID], [k * s * IN, mid, k * MID], [k * s * IN, eave, k * MID * (rise / (top - mid))], [-k * s, 0, 0]);
      const B = pts([IN, Z], [cutHere ? X - CUT : X, Z]);
      wall(B, cutHere ? eave - 0.12 : eave);
      if (cutHere) { window(B, B.len / 2, F1); window(B, B.len / 2, F2); const D = pts([X - CUT, Z], [X, Z - CUT]); wall(D, eave - 0.12); pair(D, D.len / 2, 1); wall(pts([X, Z - CUT], [X, END]), eave); continue; }
      if (rich) cornice(B); pair(B, B.len / 2, 1.05); gable(B, HALF, eave, false);
      const S = pts([X, Z], [X, END]); wall(S, eave);
      if (rich) { const [a, b] = s > 0 ? [0, 2.6] : [S.len - 2.6, S.len]; cornice(S, a, b); teeth(g, S, DARK, a + 0.1, b, mid + 0.3, eave - 0.18, 0.08, 0.55); line(S, a, b, eave - 0.18, eave - 0.06, 0.1, ARCH); }
      const pipe = s > 0 ? B.len - 0.14 : 0.14; f.drain(B, pipe, p.ground(...at(B, pipe, 0.15)) - 0.05, mid - 0.2, { hex: PIPE });
    }
    // The end wall with its gable.
    for (const s of [-1, 1]) wall(s > 0 ? E([X, END], [X + OUT, END]) : E([X + OUT, -END], [X, -END]), eave);
    const G = E([X + OUT, END], [X + OUT, -END]); wall(G, eave);
    if (rich) { window(G, END, F1); window(G, END, F2, 0.95, 1.7); cellar(G, END); } else pair(G, END, 0.95);
    gable(G, END, eave, true);
  }
  roof(f, shape);
  for (const x of long ? [-C + 2.4, -4.6, 4.6, C - 2.4] : [-C + 2.2, C - 2.2]) { f.chimney(x, 0, top - 0.7, top + 1.2, 1.1, 0.7, CHIMNEY); p.block(x - 0.62, x + 0.62, top + 0.95, top + 1.08, -0.42, 0.42, CHIMNEY); }
}

/** A low building with a flat roof. */
function lowHouse(p, f, { ring, y, wall, roof }) {
  const h = y - SEA;
  p.prism(ring, h - 0.12, h, roof);
  ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length], e = edge(v, w), foot = Math.min(p.ground(...v), p.ground(...w)) - 0.3; field(f, e, wall, 0, e.len, foot, h - 0.12); });
}

/** Tiles on all slopes. The heights: `across` over the end blocks, `along` over the middle, `little` over the gable of an end wall. */
function roof(f, { X, C, IN, eave, mid, top, rise, long, cut, over, tiles }) {
  const across = (x) => top - (rise * Math.abs(Math.abs(x) - C)) / HALF, along = (x, z) => top - ((top - mid) * Math.abs(z)) / MID, little = (x, z) => top - (rise * Math.abs(z)) / END, front = (x) => top - ((top - mid) * Math.abs(x)) / FRONT;
  const y = (h) => ([x, z]) => [x, h(x, z) + TILES, z];
  const slope = (hex, h, pts) => { const q = pts.map(y(h)), low = q.map(([x, v, z]) => [x, v - TILES - 0.02, z]); for (let i = 1; i + 1 < q.length; i++) { f.tri(hex, q[0], q[i], q[i + 1], UP); f.tri(VERGE, low[0], low[i], low[i + 1], DOWN); } };
  /** Board under the free edge of a slope, from a to b, seen from the side n. */
  const board = (h, a, b, n) => { const A = y(h)(a), B = y(h)(b), d = TILES + 0.1; f.quad(VERGE, [A[0], A[1] - d, A[2]], [B[0], B[1] - d, B[2]], B, A, [n[0], 0, n[1]]); };
  const eaves = MID + over, side = Z + (over > 0.3 ? over : 0), valley = (HALF * (top - mid)) / (rise * MID); // the valley beside the middle runs `valley` m along for every metre out
  for (const e of [-1, 1]) for (const s of [-1, 1]) {
    const hex = tiles[e + 1], K = ([x, z]) => [e * x, s * z], V = (...pts) => pts.map(K), x1 = X + over, z1 = (END * (HALF + over)) / HALF, x2 = X + OUT + (over > 0.3 ? over : 0);
    const free = Math.min(side, (HALF + over) / valley), xi = C - valley * free; // where the inner slope of the end block meets the middle, at most
    if (cut && s < 0 && e === -cut) { // a corner cut off: a fan of tiles in place of the gable
      const P = [[C - valley * eaves, eaves], [X - CUT + 0.2, side], [x1, Z - CUT + 0.2], [x1, z1]], h = [along(0, eaves), eave - 0.42, eave - 0.42, across(x1)], q = P.map((v, i) => { const [x, z] = K(v); return [x, h[i] + TILES, z]; });
      for (let i = 0; i < 3; i++) { f.tri(hex, [e * C, top + TILES, 0], q[i], q[i + 1], UP); const [a, b] = [q[i], q[i + 1]], low = (v) => [v[0], v[1] - TILES - 0.1, v[2]]; f.quad(VERGE, low(a), low(b), b, a, [e * (i + 0.2), 0, s]); f.tri(VERGE, [e * C, top - 0.02, 0], low(a), low(b), DOWN); }
    } else {
      slope(hex, across, V([C, 0], [C, side], ...(free < side ? [[C - HALF - over, side]] : []), [xi, free]));
      slope(hex, across, V([C, 0], [C, side], [x1, side], [x1, z1]));
      board(across, K([C, side]), K([x1, side]), [0, s]); board(across, K([C, side]), K([Math.max(xi, C - HALF - over), side]), [0, s]); board(across, K([x1, side]), K([x1, z1]), [e, 0]); board(across, K(free < side ? [xi, free] : [C - valley * eaves, eaves]), K([xi, side]), [-e, 0]);
    }
    slope(hex, little, V([C, 0], [x2, 0], [x2, z1], [x1, z1])); board(little, K([x2, 0]), K([x2, z1]), [e, 0]); board(little, K([x1, z1]), K([x2, z1]), [0, s]);
    // The middle: up to where the block begins, or to the valley.
    const last = Math.max(over > 0.3 ? 0 : IN, C - valley * eaves), at0 = (C - last) / valley, split = long ? IN - 3.4 : last, gap = long && s > 0 ? (FRONT * eaves) / MID : 0;
    if (long) { slope(tiles[1], along, V([0, 0], [split, 0], [split, eaves], [gap, eaves])); slope(hex, along, V([split, 0], [C, 0], [last, at0], [last, eaves], [split, eaves])); }
    else slope(tiles[1], along, V([0, 0], [C, 0], [last, at0], [last, eaves], [0, eaves]));
    board(along, K([gap, eaves]), K([last, eaves]), [0, s]);
    if (gap) { slope(tiles[1], front, V([0, 0], [0, eaves], [gap, eaves])); }
    // Ridge tiles over the party walls, and windows in the roof.
    for (const x of long ? [split] : [0]) f.quad(RED, ...[[x - 0.14, 0], [x + 0.14, 0], [x + 0.14, eaves], [x - 0.14, eaves]].map(K).map(y((a, b) => along(a, b) + 0.07)), UP);
    for (const [x, u] of long ? [[7.6, 0.5], [5, 0.62]] : [[1.5, 0.5], [2.9, 0.68]]) if (x < last - 0.3) f.quad(SKY, ...[[x - 0.4, u * MID - 0.55], [x + 0.4, u * MID - 0.55], [x + 0.4, u * MID + 0.55], [x - 0.4, u * MID + 0.55]].map(K).map(y((a, b) => along(a, b) + 0.05)), UP);
  }
}

/** A double door on the yard, with its steps. */
function entrance(p, f, e, t, foot) {
  const [x, z] = at(e, t), y = Math.max(p.ground(...at(e, t, 0.7)) + 0.15, f.threshold(x, z, ...e.n, 1.35), foot - 0.9);
  f.window(x, z, ...e.n, y + 0.02, 1.35, 2.75, { frame: ARCH, glass: DOOR, bar: DOOR, fw: 0.08, out: 0.09, bars: [1, 1], arch: 0.2, door: true, panes: true, depth: 0.2 });
  arch(f.fine ?? f, e, t, y + 2.55, 1.5, 0.24, 0.26, ARCH, 0.1);
  p.steps(x, z, ...e.n, 1.9, y, 1.1);
}
