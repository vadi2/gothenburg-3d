// Fässbergs kyrka in Mölndal, 1887, Adrian C. Peterson: neo-Gothic, red brick on a foot of granite, a tower of 52 m in the south-east, a cross of short arms before a choir of five sides.
// Outline from the map; materials, windows, gables, buttresses and the height of the tower after the text of the national register of buildings (21400000266060). Every other height and the shades of the
// colours are guesses. Beyond the city's height grid: `sea` is the ground as the game draws it there, and the steps are drawn here. docs/reference/molndal-centre.md
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { buttress, corbels } from './masonry.js';

const RED = paint('#866458', 'brick'), DEEP = paint('#75493c', 'brick'), LIME = paint('#b0aca0', 'step'), GRANITE = paint('#8f8b83', 'granite'), COPPER = paint('#7ea496', 'copper'), SEAM = paint('#6a8f82', 'copper');
const SASH = paint('#54402f', 'wood'), OAK = paint('#3d2a1e', 'wood'), IRON = paint('#25282a', 0), DIAL = paint('#e4e1d6', 'smooth');

// +x towards the tower, along the nave, y = 0 at the floor. The ground lies 1.2 m below it before the door of the northern arm, and 0.6 m above it before that of the southern one.
export default [
  { name: 'Fässbergs kyrka', at: [2558, 5677], origin: [2558, 5677], heading: -54.33, sea: 25.2, door: [26, -0.5], fine: true, solids: [rect(24.7, 29.7, -2.6, 1.6), rect(-10, -7.4, -17.7, -14)], build },
];

const MID = -0.5, FOOT = -6, PLINTH = 0.9, SILL = 2.7, EAVE = 9.6, RIDGE = 18.2;
const NAVE = [-15, 17.6, MID - 8.1, MID + 8.1], ARM = [-14.2, -3.2], REACH = 14, TOWER = { x: 21.2, half: 3.55 };
const LIGHT = { frame: LIME, fw: 0.12, out: 0.05, depth: 0.32, bar: SASH, point: true, lit: 0.4 };

function build(p, f) {
  nave(p, f); for (const s of [-1, 1]) arm(p, f, s); choir(p, f); tower(p, f); stairs(p, f);
}

/** Brick walls on a granite foot, a belt of limestone below the windows and a cornice of teeth under the eaves; `open`: how many of the walls, from the first, have a cornice. */
function walls(f, ring, eave) {
  f.band(ring, FOOT, PLINTH, 0.18, GRANITE); f.walls(ring, FOOT, eave, RED); f.band(ring, SILL - 0.22, SILL, 0.1, LIME);
  for (const e of edges(ring)) corbels(f, e, eave - 0.28, DEEP, { pitch: 0.42, w: 0.2, h: 0.3, d: 0.14 });
  f.band(ring, eave - 0.28, eave, 0.24, RED);
}

/** Two pointed lights with a small rose over them. */
function pair(p, f, x, z, nx, nz, y, w, h) {
  for (const s of [-1, 1]) f.window(x + nz * s * (w / 2 + 0.16), z - nx * s * (w / 2 + 0.16), nx, nz, y, w, h, { ...LIGHT, bars: [1, 4] });
  p.disc(w * 0.52, LIME, x, y + h + w * 0.42, z, nx, nz, 0.04); p.disc(w * 0.38, C.glass, x, y + h + w * 0.42, z, nx, nz, 0.06);
}

/** A round window with spokes. */
function rose(p, f, x, z, nx, nz, y, R) {
  const P = (r, a, w = 0) => { const u = Math.cos(a) * r - Math.sin(a) * w, v = Math.sin(a) * r + Math.cos(a) * w; return [x + nz * u + nx * 0.12, y + v, z - nx * u + nz * 0.12]; };
  p.disc(R + 0.34, DEEP, x, y, z, nx, nz, 0.04); p.disc(R + 0.14, LIME, x, y, z, nx, nz, 0.07); p.disc(R, C.glass, x, y, z, nx, nz, 0.1);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; f.quad(SASH, P(R * 0.3, a, -0.06), P(R, a, -0.06), P(R, a, 0.06), P(R * 0.3, a, 0.06), [nx, 0, nz]); }
  p.disc(R * 0.32, SASH, x, y, z, nx, nz, 0.13); p.disc(R * 0.22, C.glass, x, y, z, nx, nz, 0.15);
}

/** A gable in steps on the wall point (x, z), `half` wide each way, from y0 up to y1, `n` steps a side, each under a slab of copper. The walls here all run along x or z. */
function stepped(p, x, z, nx, nz, half, y0, y1, n, { deep = 0.55, cap = COPPER } = {}) {
  const box = (w, a, b, d, hex) => p.box(nx ? d : w, b - a, nx ? w : d, hex, x - nx * (deep / 2 - 0.06), (a + b) / 2, z - nz * (deep / 2 - 0.06)), rise = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const w = 2 * half * (1 - i / n) + 0.1, top = y0 + rise * (i + 1); box(w, y0 + rise * i, top, deep, RED); box(w + 0.16, top, top + 0.13, deep + 0.2, cap); }
}

/** Buttress in two steps with weathered caps of limestone. */
const pier = (f, x, z, nx, nz, top, w = 0.85, d = 1.15) => { f.block(x, z, nx, nz, w + 0.24, FOOT, PLINTH, d + 0.14, GRANITE); buttress(f, x, z, nx, nz, w, PLINTH, [[top * 0.5, d], [top, d * 0.55]], RED, LIME, 1.3); };

/** Ribs of the copper sheet on a slope that falls the way of side `s` of z, from the eaves to the ridge. */
function seams(p, x0, x1, z, half, y0, y1, step = 1.3) {
  for (let x = x0 + step / 2; x < x1; x += step) for (const s of [-1, 1]) p.limb([x, y0 + 0.04, z + s * half], [x, y1 + 0.04, z], 0.035, 0.035, SEAM, 4);
}

function nave(p, f) {
  const [x0, x1, z0, z1] = NAVE; walls(f, rect(...NAVE), EAVE);
  f.hip(x0, x1, z0, z1, EAVE, RIDGE, COPPER, { over: 0.35, end: 0, wall: RED }); seams(p, ARM[1] + 0.6, x1 - 0.7, MID, (z1 - z0) / 2 + 0.3, EAVE - 0.1, RIDGE);
  for (const s of [-1, 1]) {
    const z = s < 0 ? z0 : z1;
    for (const x of [-0.6, 4.2, 9, 13.8]) pair(p, f, x, z, 0, s, SILL + 0.1, 0.95, 4.3);
    for (const x of [1.8, 6.6, 11.4, 16.4]) pier(f, x, z, 0, s, EAVE - 1.7);
  }
  stepped(p, x1, MID, 1, 0, 8.25, EAVE, RIDGE + 0.9, 8); stepped(p, x0, MID, -1, 0, 8.25, EAVE, RIDGE + 0.9, 8);
  // The square chimney in copper over the gable by the choir.
  p.box(1.3, 5, 1.3, COPPER, x0 + 0.9, RIDGE + 1.2, MID); p.box(1.6, 0.25, 1.6, SEAM, x0 + 0.9, RIDGE + 3.8, MID); p.box(1, 0.35, 1, C.dark, x0 + 0.9, RIDGE + 4.05, MID);
}

function arm(p, f, s) {
  const [x0, x1] = ARM, x = (x0 + x1) / 2, half = (x1 - x0) / 2, end = s * REACH, ring = rect(x0, x1, Math.min(end, MID), Math.max(end, MID)), top = RIDGE - 1.6;
  walls(f, ring, EAVE);
  // A ridge across the nave's, a little lower: the slopes run into its roof.
  for (const k of [-1, 1]) {
    f.quad(COPPER, [x + k * (half + 0.35), EAVE - 0.3, end - s * 0.4], [x, top, end - s * 0.4], [x, top, MID], [x + k * (half + 0.35), EAVE - 0.3, MID], [k, 0.7, 0]);
    for (let q = 1.2; q < REACH - 6; q += 1.3) p.limb([x + k * (half + 0.3), EAVE - 0.2, end - s * q], [x, top + 0.04, end - s * q], 0.035, 0.035, SEAM, 4);
  }
  stepped(p, x, end, 0, s, half + 0.1, EAVE, top + 0.9, 7);
  rose(p, f, x, end + s * 0.06, 0, s, 11.6, 1.7);
  for (const k of [-1, 1]) { pair(p, f, x + k * 2.6, end, 0, s, SILL + 0.1, 0.85, 4); pier(f, x + k * (half - 0.45), end, 0, s, EAVE - 1.2); }
  const foot = s > 0 ? 0.74 : 0; // the hill reaches higher than the floor on that side: a stone before the door there, steps on the other
  f.window(x, end, 0, s, foot + 0.05, 1.5, 2.9, { point: true, glass: OAK, bar: OAK, frame: LIME, fw: 0.35, out: 0.2, bars: [1, 0], door: true }); p.box(2.6, 1.6, 1.6, GRANITE, x, foot - 0.8, end + s * 0.8);
  if (s < 0) for (let i = 1; i < 7; i++) p.box(2.6, 1.6, 0.36, i % 2 ? LIME : GRANITE, x, -0.8 - i * 0.17, end + s * (1.43 + i * 0.34));
  for (const k of [-1, 1]) { const u = x + k * half; pier(f, u, end - s * 0.45, k, 0, EAVE - 1.2); if (k > 0) f.window(u, end - s * 3.2, k, 0, SILL + 0.1, 0.9, 4.2, { ...LIGHT, bars: [1, 4] }); }
}

/** Lower than the nave: a square bay and five sides, and a vestry in the corner on either side. */
function choir(p, f) {
  const xc = -17.2, r = 5.1, eave = 8.2, peak = 14.6, ring = [[NAVE[0] + 0.2, MID - r], ...[-90, -54, -18, 18, 54, 90].map((a) => [xc - Math.cos((a * Math.PI) / 180) * 4.5, MID + Math.sin((a * Math.PI) / 180) * r]), [NAVE[0] + 0.2, MID + r]];
  const out = [...ring].reverse(); walls(f, out, eave);
  const lip = edges(ring).map((e) => e), top = [xc + 1, peak, MID];
  for (const e of lip) {
    if (e.a[0] > -15 && e.b[0] > -15) continue; // against the nave
    const o = 0.3, A = [e.a[0] + e.n[0] * o, eave, e.a[1] + e.n[1] * o], B = [e.b[0] + e.n[0] * o, eave, e.b[1] + e.n[1] * o], m = [e.n[0], 0.7, e.n[1]];
    if (Math.abs(e.n[1]) > 0.98) f.quad(COPPER, A, B, ...(A[0] < B[0] ? [[NAVE[0], peak, MID], top] : [top, [NAVE[0], peak, MID]]), m); else f.tri(COPPER, A, B, top, m);
    p.limb(A, top, 0.05, 0.05, SEAM, 4);
    if (e.len > 2) f.window((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, SILL + 0.1, 0.85, 3.9, { ...LIGHT, bars: [1, 4] });
  }
  for (const [z0, z1, y] of [[MID - 8, MID - r, 3.9], [MID + r, MID + 8, 3.9]]) {
    const v = rect(-18, NAVE[0] + 0.1, z0, z1), s = z0 < MID - 6 ? -1 : 1, edge = s < 0 ? z0 : z1, inner = s < 0 ? z1 : z0;
    f.band(v, FOOT, PLINTH, 0.15, GRANITE); f.walls(v, FOOT, y, RED); f.band(v, y - 0.22, y, 0.18, RED);
    f.quad(COPPER, [-18.3, y, edge + s * 0.3], [NAVE[0], y, edge + s * 0.3], [NAVE[0], y + 1.6, inner], [-18.3, y + 1.6, inner], [0, 1, s]); f.tri(RED, [-18, y, edge], [-18, y, inner], [-18, y + 1.5, inner], [-1, 0, 0]);
    f.window(-16.4, edge, 0, s, 1.6, 0.7, 1.5, { ...LIGHT, bars: [1, 1] });
  }
}

const SHAFT = 27.6, HEAD = 34, SPIRE = 51.2; // m: the walls, the tips of the gables with the clocks, the foot of the cross
function tower(p, f) {
  const { x, half: h } = TOWER, z = MID, ring = rect(x - h, x + h, z - h, z + h);
  f.band(ring, FOOT, PLINTH, 0.24, GRANITE); f.walls(ring, FOOT, SHAFT, RED);
  for (const y of [SILL - 0.1, 9.4, 17.4]) f.band(ring, y, y + 0.24, 0.12, LIME);
  for (const e of edges(ring)) corbels(f, e, SHAFT - 0.3, DEEP, { pitch: 0.42, w: 0.2, h: 0.32, d: 0.16 });
  f.band(ring, SHAFT - 0.3, SHAFT, 0.24, LIME);
  for (const [nx, nz] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
    const at = (u, d = 0) => [x + nx * (h + d) + nz * u, z + nz * (h + d) - nx * u];
    // Heavy buttresses at the corners, in three steps up to the bells.
    if (nx >= 0) for (const s of [-1, 1]) { f.block(...at(s * (h - 0.62)), nx, nz, 1.5, FOOT, PLINTH, 1.5, GRANITE); buttress(f, ...at(s * (h - 0.62)), nx, nz, 1.2, PLINTH, [[7.6, 1.3], [15.6, 0.9], [23.4, 0.5]], RED, LIME, 1.3); }
    // Small roses, narrow lights, and tall sound openings with brown shutters in pairs.
    if (nx >= 0) { if (!nx) f.window(...at(0), nx, nz, SILL + 0.4, 0.8, 3.4, { ...LIGHT, bars: [1, 3] }); f.window(...at(0), nx, nz, 10.6, 0.75, 3.3, { ...LIGHT, bars: [0, 3] }); rose(p, f, ...at(0), nx, nz, 15.8, 0.72); }
    for (const s of [-1, 1]) { f.window(...at(s * 0.85), nx, nz, 18.5, 1.05, 6.6, { point: true, glass: OAK, bar: SASH, frame: LIME, fw: 0.2, out: 0.1, depth: 0.4, bars: [0, 14], lit: false }); }
    p.disc(0.42, LIME, ...((q) => [q[0], 25.9, q[1]])(at(0)), nx, nz, 0.04); p.disc(0.3, OAK, ...((q) => [q[0], 25.9, q[1]])(at(0)), nx, nz, 0.07);
    // The gable with its clock.
    stepped(p, ...at(0), nx, nz, h - 0.5, SHAFT, HEAD - 0.4, 6, { deep: 0.5, cap: LIME });
    p.disc(1.28, LIME, ...((q) => [q[0], 29.8, q[1]])(at(0, 0.06)), nx, nz, 0.05); p.disc(1.12, DIAL, ...((q) => [q[0], 29.8, q[1]])(at(0, 0.06)), nx, nz, 0.09); hands(f, ...at(0, 0.2), nx, nz, 29.8);
    f.pinnacle(...at(0, -0.2), HEAD - 0.4, HEAD + 0.6, 1.1, 0.42, RED, COPPER);
  }
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.pinnacle(x + a * (h - 0.45), z + b * (h - 0.45), SHAFT - 0.1, 30.4, 2.4, 1.05, RED, COPPER);
  // Eight-sided spire of copper, with ribs, out of the four gables.
  const r0 = 3.15, foot = SHAFT + 0.4;
  p.cyl(0.12, r0, SPIRE - foot, 8, COPPER, x, (SPIRE + foot) / 2, z);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, q = (r, y) => [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; for (const o of [0]) p.limb(q(r0 * 0.93 + o, foot), q(0.11, SPIRE), 0.05, 0.04, SEAM, 4); }
  p.cyl(0.26, 0.34, 0.5, 8, SEAM, x, SPIRE - 1.6, z); p.ball(0.24, IRON, x, SPIRE + 0.1, z); p.limb([x, SPIRE, z], [x, SPIRE + 2.1, z], 0.05, 0.035, IRON, 5); p.box(0.07, 0.09, 1.1, IRON, x, SPIRE + 1.35, z);
  // The portal: dark oak under a pointed arch and a small gable, up a flight of stone.
  const e = x + h; stepped(p, e + 0.5, z, 1, 0, 1.9, 4.4, 6.9, 4, { deep: 0.5, cap: LIME }); f.block(e, z - 1.62, 1, 0, 0.66, FOOT, 4.5, 0.55, RED); f.block(e, z + 1.62, 1, 0, 0.66, FOOT, 4.5, 0.55, RED);
  f.window(e, z, 1, 0, 0.06, 2.3, 4.2, { point: true, glass: OAK, bar: IRON, frame: LIME, fw: 0.3, out: 0.3, bars: [1, 2], door: true });
  for (let i = 0; i < 9; i++) p.box((i ? 0.34 : 2.2) + 0.02, 1.6, 4.2, i % 2 ? GRANITE : LIME, e + (i ? 2.2 + (i - 0.5) * 0.34 : 1.1), -0.8 - i * 0.17, z);
}

/** Hands of a clock at ten past ten. */
function hands(f, x, z, nx, nz, y) {
  for (const [a, len, w] of [[-0.95, 0.62, 0.07], [1.05, 0.92, 0.05]]) {
    const c = Math.cos(a), s = Math.sin(a), P = (r, k) => { const u = -(s * r + c * k); return [x + nz * u, y + c * r - s * k, z - nx * u]; };
    f.quad(IRON, P(-0.15, -w), P(-0.15, w), P(len, w * 0.5), P(len, -w * 0.5), [nx, 0, nz]);
  }
}

/** The low round stair houses in the corners between tower and nave. */
function stairs(p, f) {
  for (const s of [-1, 1]) {
    const x = 19.4, z = MID + s * 5.4, y = 6.6;
    p.cyl(2.5, 2.55, PLINTH - FOOT, 12, GRANITE, x, (PLINTH + FOOT) / 2, z); p.cyl(2.3, 2.3, y - PLINTH, 12, RED, x, (y + PLINTH) / 2, z); p.cyl(2.52, 2.4, 0.3, 12, RED, x, y - 0.1, z); p.cyl(0.05, 2.65, 2.8, 12, COPPER, x, y + 1.4, z);
    for (const a of [-20, 25, 70]) { const q = (a * Math.PI) / 180, nx = Math.cos(q), nz = Math.sin(q) * s; f.window(x + nx * 2.28, z + nz * 2.28, nx, nz, SILL, 0.4, 1.7, { ...LIGHT, fw: 0.1, bars: [0, 0], depth: 0 }); }
  }
}
