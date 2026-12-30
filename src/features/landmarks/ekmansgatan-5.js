// Ekmansgatan 5, by Inobi and Albert Svensson, 2022; the city's best new building of 2023: a brick house with a classical front of stone pilasters under a pediment, curved shoulders with stone balls, a cross of tiled roofs.
// The front is measured in a photograph taken straight on, the east side and the roofs are read off two more and the city's aerial photo of 2025; outline and eaves are the city's base map.
// Guesses: the west side is taken to mirror the east, the back to have the front's outline in plain brick; the windows of both towards the hill. See docs/reference/merkurhuset-ekmansgatan.md.
// Local frame: x along the front from east to west (to the right, seen from the street), z towards the street, y = 0 the ground before the door.
import { paint } from '../../core/landmark-kit.js';
import { board, DOWN, field, ledge, range, UP } from './boards.js';
import { rect } from './facade.js';

const BRICK = paint('#7f6d66', 'brick'), JOINT = paint('#5a433d', 0), ARCH = paint('#785349', 0), STONE = paint('#bdb8ab', 0), PALE = paint('#c9c4b8', 0), GRANITE = paint('#aea8a7', 'granite'), SEAM = paint('#8f8a88', 0);
const OAK = paint('#9a6430', 'wood'), BAR = paint('#8f5a2c', 0), RED = paint('#7b4132', 0), DARK = paint('#22262a', 0), TILE = paint('#c8623c', 'tile'), GUTTER = paint('#8e3f35', 0), IRON = paint('#26282a', 0), WHITE = paint('#dcdad3', 0);
const W = 14, D = 18, MID = W / 2, A0 = 3.5, A1 = W - A0; // the outline, and the arm of the cross that ends in the front
const C0 = -4.7, C1 = -11.9, CZ = (C0 + C1) / 2; // the other arm, towards the sides
const STRING = 5.78, CORNICE = 11.05, LEVEL = 11.6, EAVE = 14.35, RIDGE = 16.35, HALF = A1 - MID + 0.3, TOP = 13.9; // string course, cornice, the floor over it, the eaves of the cross and its ridge
const FRONT = board([0, 0], [1, 0], [0, 1]), BACK = board([W, -D], [-1, 0], [0, -1]), EAST = board([0, 0], [0, -1], [-1, 0]), WEST = board([W, -D], [0, 1], [1, 0]);
const AXES = [-2.1, 0, 2.1].map((v) => MID + v), PILASTERS = [-3.15, -1.05, 1.05, 3.15].map((v) => MID + v);
const SASH = { frame: RED, fw: 0.07, out: 0.03, bar: BAR, bars: [1, 2], sill: 0.06, lit: 0.4 };

/** The curved shoulder from the pillar in the corner up to the floor under the gable, as [metres from the corner, height]. */
const SHOULDER = [...range(9).map((i) => { const a = (i / 8) * (Math.PI / 2); return [0.65 + 1.48 * Math.sin(a), TOP - 1.55 * Math.cos(a)]; }), [A0, TOP]];

function disc(f, P, hex, t, y, r, d) {
  const q = (i) => P(t + Math.cos((i * Math.PI) / 8) * r, y + Math.sin((i * Math.PI) / 8) * r, d);
  for (const i of range(16)) f.tri(hex, P(t, y, d), q(i), q(i + 1), P.n);
}

function build(p, f, drop, ground) {
  const foot = -drop;
  /** A window whose sill stands clear of the ground, which climbs along the sides; else none. */
  const win = (P, t, y, w, h, o = {}) => { const [x, , z] = P(t, 0); if (y > ground(x + P.n[0] * 0.4, z + P.n[2] * 0.4) + 0.15) { f.window(x, z, P.n[0], P.n[2], y, w, h, { ...SASH, ...o }); return true; } return false; };
  /** Flat arch of upright bricks over a window. */
  const head = (P, t, y, w) => field(f, P, ARCH, t - w / 2 - 0.12, t + w / 2 + 0.12, y, y + 0.26, 0.012);
  /** Grooves in the brick of the two lower floors, from t0 to t1, clear of the `holes` [t, width, sill, top]. */
  const grooves = (P, t0, t1, holes) => {
    for (let y = 0.62; y < STRING - 0.2; y += 0.45) {
      let s = t0; for (const [t, w, a, b] of [...holes].sort((m, n) => m[0] - n[0])) if (y > a - 0.15 && y < b + 0.3) { if (t - w / 2 - 0.12 > s) field(f, P, JOINT, s, t - w / 2 - 0.12, y, y + 0.07, 0.015); s = t + w / 2 + 0.12; }
      if (t1 > s) field(f, P, JOINT, s, t1, y, y + 0.07, 0.015);
    }
  };
  const arched = (P, t, y = 0.33, w = 1.8, h = 2.1) => {
    if (!win(P, t, y, w, h, { arch: true, bars: [3, 3] })) return [];
    const r = w / 2 + 0.07, c = y + h - w / 2, q = (i, k) => P(t + Math.cos((i * Math.PI) / 12) * k, c + Math.sin((i * Math.PI) / 12) * k, 0.02);
    for (const i of range(12)) f.quad(i % 2 ? ARCH : BRICK, q(i, r), q(i + 1, r), q(i + 1, r + 0.42), q(i, r + 0.42), P.n);
    return [[t, w + 0.5, y, y + h + 0.1]];
  };

  // The body of the house, and over its cornice the cross.
  f.walls(rect(0, W, -D, 0), foot, LEVEL, BRICK); f.band(rect(0, W, -D, 0), foot, 0.33, 0.04, GRANITE);
  f.band(rect(0, W, -D, 0), CORNICE, LEVEL - 0.14, 0.1, STONE); f.band(rect(0, W, -D, 0), LEVEL - 0.14, LEVEL, 0.2, PALE);
  const cross = [[A0, 0], [A1, 0], [A1, C0], [W, C0], [W, C1], [A1, C1], [A1, -D], [A0, -D], [A0, C1], [0, C1], [0, C0], [A0, C0]];
  f.walls(cross, LEVEL, EAVE, BRICK); f.band(cross, EAVE - 0.5, EAVE - 0.22, 0.05, STONE); f.band(cross, EAVE - 0.22, EAVE, 0.22, PALE);
  gable(f, FRONT, MID, STONE); gable(f, BACK, MID, BRICK); gable(f, EAST, -CZ, BRICK); gable(f, WEST, D + CZ, BRICK);
  roofs(f);
  for (const [P, len] of [[FRONT, W], [BACK, W]]) for (const [u, s] of [[0, 1], [len, -1]]) shoulder(p, f, P, u, s);

  // The front: a floor of granite, three floors between four pilasters, a stone floor under the pediment.
  ledge(f, FRONT, GRANITE, 3.3, 10.7, foot, 3.1, 0.06); ledge(f, FRONT, GRANITE, 3.2, 10.8, 3.1, 3.42, 0.22);
  for (const y of [0.78, 1.55, 2.32]) field(f, FRONT, SEAM, 3.3, 10.7, y, y + 0.02, 0.064);
  for (const t of PILASTERS) {
    ledge(f, FRONT, STONE, t - 0.48, t + 0.48, 3.42, 3.56, 0.24); ledge(f, FRONT, STONE, t - 0.44, t + 0.44, 3.56, 3.7, 0.2); ledge(f, FRONT, STONE, t - 0.39, t + 0.39, 3.7, 10.72, 0.15);
    ledge(f, FRONT, PALE, t - 0.44, t + 0.44, 10.72, CORNICE, 0.22); for (const s of [-1, 1]) { disc(f, FRONT, PALE, t + s * 0.36, 10.78, 0.19, 0.25); disc(f, FRONT, SEAM, t + s * 0.36, 10.78, 0.11, 0.255); disc(f, FRONT, PALE, t + s * 0.36, 10.78, 0.07, 0.26); }
    ledge(f, FRONT, STONE, t - 0.36, t + 0.36, 12.2, 13.7, 0.12); ledge(f, FRONT, PALE, t - 0.39, t + 0.39, 13.7, 13.86, 0.15);
  }
  field(f, FRONT, STONE, A0, A1, LEVEL, EAVE - 0.5, 0.06); ledge(f, FRONT, STONE, A0 - 0.02, A1 + 0.02, LEVEL, 12.15, 0.16);
  for (const t of AXES) {
    win(FRONT, t, 3.5, 1.1, 1.85); win(FRONT, t, 6.7, 1.1, 1.45); win(FRONT, t, 9.5, 1.1, 1.4); win(FRONT, t, 12.32, 1.05, 1.32, { proud: 0.06 });
    for (const y of [5.42, 8.22]) head(FRONT, t, y, 1.1); disc(f, FRONT, WHITE, t, 5.98, 0.21, 0.03);
    ledge(f, FRONT, IRON, t - 0.56, t + 0.56, 4.5, 4.55, 0.13, 0.09); for (const i of range(9)) ledge(f, FRONT, IRON, t - 0.55 + i * 0.1365, t - 0.53 + i * 0.1365, 3.55, 4.5, 0.12, 0.1);
  }
  const bays = [];
  for (const t of [1.8, W - 1.8]) {
    bays.push(...arched(FRONT, t)); win(FRONT, t, 3.76, 1.1, 1.5); head(FRONT, t, 5.33, 1.1); bays.push([t, 1.24, 3.7, 5.33]);
    for (const y of [6.95, 9.72]) { win(FRONT, t, y, 0.6, 0.95, { bars: [1, 1] }); head(FRONT, t, y + 1.02, 0.6); }
  }
  grooves(FRONT, 0, 3.2, bays.filter(([t]) => t < MID)); grooves(FRONT, 10.8, W, bays.filter(([t]) => t > MID));
  for (const [a, b] of [[-0.06, 3.3], [10.7, W + 0.06]]) ledge(f, FRONT, PALE, a, b, STRING, STRING + 0.25, 0.08);

  // The door of oak with its twelve panes, a lamp and a small square window on each side, and the flagpole over it.
  f.window(MID, 0.06, 0, 1, 0.03, 1.95, 2.62, { glass: OAK, frame: RED, fw: 0.05, out: 0.03, bars: [0, 0], door: false, depth: 0.2 });
  const leaf = (hex, x0, x1, y0, y1) => p.block(x0, x1, y0, y1, -0.17, -0.115, hex); leaf(DARK, MID - 0.9, MID + 0.9, 2.33, 2.55);
  for (const u of [-0.78, -0.3, 0.3, 0.78]) for (const y of [0.95, 1.4, 1.85]) { const w = Math.abs(u) > 0.5 ? 0.07 : 0.17; leaf(DARK, MID + u - w, MID + u + w, y - 0.14, y + 0.14); }
  for (const u of [-0.6, 0.6]) leaf(JOINT, MID + u - 0.01, MID + u + 0.01, 0.06, 2.28);
  for (const s of [-1, 1]) { win(FRONT, MID + s * 2.45, 1.62, 0.46, 0.46, { proud: 0.06, bars: [1, 1] }); ledge(f, FRONT, IRON, MID + s * 1.4 - 0.07, MID + s * 1.4 + 0.07, 1.75, 2, 0.24, 0.06); }
  p.limb([MID, 3.2, 0.2], [MID, 7.4, 2.3], 0.045, 0.03, WHITE, 6);

  // The sides, and the back under the hill.
  for (const [P, len] of [[EAST, D], [WEST, D]]) {
    const rows = [1.8, 3.3, 6.1, 8.3, 10.5, 13.3, 14.9].map((t) => (P === EAST ? t : D - t)), holes = [];
    rows.forEach((t, i) => {
      if (i === 0) holes.push(...arched(P, t, 0.33, 1.1, 2.1)); else if (win(P, t, 1.1, 0.8, 1.4, { bars: [1, 1] })) holes.push([t, 0.94, 1.04, 2.5]);
      if (win(P, t, 3.76, 0.8, 1.5, { bars: [1, 1] })) { head(P, t, 5.33, 0.8); holes.push([t, 0.94, 3.7, 5.33]); }
      for (const y of [6.7, 9.45]) { win(P, t, y, 0.8, 1.4); head(P, t, y + 1.47, 0.8); }
      if (i > 1 && i < 5) win(P, t, 12.2, 0.8, 1.35);
    });
    grooves(P, 0, len, holes); ledge(f, P, PALE, -0.06, len + 0.06, STRING, STRING + 0.25, 0.08);
    const e = { a: P(0, 0).filter((_, i) => i !== 1), b: P(len, 0).filter((_, i) => i !== 1), n: [P.n[0], P.n[2]], len };
    for (const t of [4.5, 12.1]) f.drain(e, P === EAST ? t : len - t, foot, LEVEL - 0.1, { out: 0.12, hex: GUTTER });
  }
  const back = [];
  for (const t of [2.2, 5, MID + 2, 11.8]) {
    if (win(BACK, t, 3.76, 1.1, 1.5)) { head(BACK, t, 5.33, 1.1); back.push([t, 1.24, 3.7, 5.33]); }
    for (const y of [6.7, 9.45]) { win(BACK, t, y, 1.1, 1.4); head(BACK, t, y + 1.47, 1.1); }
    if (Math.abs(t - MID) < 3) win(BACK, t, 12.2, 1.1, 1.35);
  }
  grooves(BACK, 0, W, back); ledge(f, BACK, PALE, -0.06, W + 0.06, STRING, STRING + 0.25, 0.08);
}

/** The gable of an arm of the cross over the middle `c` of wall `P`: `hex` within, mouldings of stone round it and a broad verge of slabs on the roof. */
function gable(f, P, c, hex) {
  const h = HALF + 0.2, y = (t) => RIDGE + 0.1 - (Math.abs(t - c) / h) * (RIDGE + 0.1 - EAVE);
  f.tri(hex, P(c - h, EAVE, 0.05), P(c + h, EAVE, 0.05), P(c, y(c), 0.05), P.n);
  ledge(f, P, PALE, c - h, c + h, EAVE - 0.22, EAVE, 0.3);
  for (const s of [-1, 1]) {
    const e = c + s * h, q = (t, v, d) => P(t, y(t) + v, d), up = [P.u[0] * s, 2, P.u[2] * s];
    f.quad(PALE, q(e, 0, 0.3), q(c, 0, 0.3), q(c, 0.16, 0.3), q(e, 0.16, 0.3), P.n); f.quad(STONE, q(e, -0.02, 0.2), q(c, -0.2, 0.2), q(c, 0, 0.2), q(e, 0, 0.2), P.n);
    f.quad(PALE, q(e, 0.16, 0.3), q(c, 0.16, 0.3), q(c, 0.16, -0.55), q(e, 0.16, -0.55), up); f.quad(PALE, q(e, 0, 0.3), q(c, 0, 0.3), q(c, 0, 0.05), q(e, 0, 0.05), up.map((v) => -v));
    f.quad(PALE, q(e, 0, -0.55), q(c, 0, -0.55), q(c, 0.16, -0.55), q(e, 0.16, -0.55), P.n.map((v) => -v)); f.quad(PALE, q(e, 0, 0.3), q(e, 0, -0.55), q(e, 0.16, -0.55), q(e, 0.16, 0.3), P.u.map((v) => v * s));
  }
}

/** The tiled roofs: two that cross, and one in every corner that falls from the cross to the side. */
function roofs(f) {
  for (const s of [-1, 1]) {
    const e = MID + s * HALF; f.quad(TILE, [e, EAVE, 0], [e, EAVE, -D], [MID, RIDGE, -D], [MID, RIDGE, 0], [s, 2, 0]);
    const k = CZ + s * ((C0 - C1) / 2 + 0.3); f.quad(TILE, [0, EAVE, k], [W, EAVE, k], [W, RIDGE, CZ], [0, RIDGE, CZ], [0, 2, s]);
    const x = s < 0 ? 0 : W, wall = s < 0 ? A0 : A1;
    for (const [z0, z1] of [[-0.3, C0], [C1, -D + 0.3]]) {
      f.quad(TILE, [x + s * 0.25, LEVEL, z0], [x + s * 0.25, LEVEL, z1], [wall, 13.6, z1], [wall, 13.6, z0], [s, 2, 0]);
      f.quad(GUTTER, [x + s * 0.27, LEVEL - 0.08, z0], [x + s * 0.27, LEVEL - 0.08, z1], [x + s * 0.27, LEVEL + 0.03, z1], [x + s * 0.27, LEVEL + 0.03, z0], [s, 0, 0]);
      for (const [z, n] of [[z0 === C1 ? z0 - 0.012 : z1 + 0.012, z0 === C1 ? -1 : 1]]) f.quad(GUTTER, [x, LEVEL, z], [wall, 13.6, z], [wall, 13.75, z], [x, LEVEL + 0.18, z], [0, 0, n]); // sheet where the roof meets the wall
    }
  }
  const x = MID - 1.6, z = CZ - 1.5, r = rect(x - 0.45, x + 0.45, z - 0.45, z + 0.45); f.walls(r, 14.8, 16.2, GUTTER); f.quad(GUTTER, ...r.map(([a, b]) => [a, 16.2, b]), UP); // the hood seen from the air east of the crossing
}

/** A shoulder at the end `u` of wall `P`, which goes on in the direction `s`: brick under a coping of stone, the pillar in the corner and its ball. */
function shoulder(p, f, P, u, s) {
  const deep = -0.32, inward = P.n.map((v) => -v), T = (t) => u + s * t;
  for (const i of range(SHOULDER.length - 1)) {
    const [a, y0] = SHOULDER[i], [b, y1] = SHOULDER[i + 1], run = b - a, up = P.u.map((v, k) => (k === 1 ? run : -v * s * (y1 - y0)));
    for (const [d, n, o] of [[0.001, P.n, 0.05], [deep, inward, -0.05]]) {
      f.quad(BRICK, P(T(a), LEVEL, d), P(T(b), LEVEL, d), P(T(b), y1, d), P(T(a), y0, d), n);
      const m = Math.hypot(run, y1 - y0), cx = ((y1 - y0) / m) * 0.2, cy = (-run / m) * 0.2; f.quad(PALE, P(T(a), y0, d + o), P(T(b), y1, d + o), P(T(b + cx), y1 + cy, d + o), P(T(a + cx), y0 + cy, d + o), n);
    }
    f.quad(PALE, P(T(a), y0, 0.051), P(T(b), y1, 0.051), P(T(b), y1, deep - 0.05), P(T(a), y0, deep - 0.05), up);
  }
  const [t0, t1] = [T(-0.05), T(0.65)].sort((a, b) => a - b); ledge(f, P, PALE, t0, t1, LEVEL, 12.36, 0.05, -0.65); ledge(f, P, PALE, t0 - 0.05, t1 + 0.05, 12.36, 12.5, 0.1, -0.7);
  for (const d of [-0.65]) f.quad(PALE, P(t0, LEVEL, d), P(t1, LEVEL, d), P(t1, 12.36, d), P(t0, 12.36, d), inward);
  f.quad(PALE, P(t0 - 0.05, 12.36, -0.7), P(t1 + 0.05, 12.36, -0.7), P(t1 + 0.05, 12.5, -0.7), P(t0 - 0.05, 12.5, -0.7), inward);
  const [bx, , bz] = P(T(0.3), 0, -0.3); p.ball(0.23, PALE, bx, 12.72, bz);
}

export default [{ name: 'Ekmansgatan 5', at: [721, 1264], origin: [723.1, 1252.4], heading: 204.9, door: [MID, 0.6], solids: [rect(0, W, -D, 0)], build }];
