// Gathenhielmska huset by Stigbergstorget: a timber house of two floors from the 1700s under a steep hipped tile roof, boards cut
// smooth towards the square to look like stone, battens towards the garden, a round stair of five steps. In front of it the terrace
// wall of 1933 with its iron rail, beside it a cobbled yard behind a gate, limes, and three red sheds joined in a row.
// Heights and the spacing of the windows are measured in a photo; the walls, the stair and the garden side follow the plans in the owner's
// care plan of 2022 (all looked at only). Guesses: where two of the windows and the dormers sit towards the garden, the doors of the sheds
// towards the street, the size of the trees. The real ground is flatter: here the hill falls more steeply towards Bangatan.
// Local frame: x along the front to the west, z towards the square, y = 0 at the foot of the stair.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, edges, rect } from './facade.js';

const WALL = paint('#cbc4b4', 0), TRIM = paint('#d6d0c2', 0), SEAM = paint('#a7a396', 0), SASH = paint('#58342f', 0), DOOR = paint('#6b3530', 'wood'), TILE = paint('#9c5a3e', 'tile'), RED = paint('#7c4038', 0), LEDGE = paint('#8d897e', 0);
const GNEISS = paint('#5d5d58', 'granite'), CAP = paint('#76736b', 0), IRON = paint('#25272a', 0), LAMP = paint('#d6c193', 'paneLit'), STEP = paint('#8b7f78', 'step'), COBBLE = paint('#8c867a', 'rubble');
const FALU = paint('#7a4c42', 0), BATTEN = paint('#6b423a', 0), BLACK = paint('#2f3133', 'wood'), PLANT = ['#4d6a34', '#5b7a3c', '#3f5a2b'].map((h) => paint(h, 0));

const A = 11.4, B = 6.05, HOUSE = rect(-A, A, -B, B), F = 0.95, EAVE = F + 7.21, RIDGE = F + 14.8, END = 5.9; // F = threshold
const AXES = [0, 2.53, 5.01, 7.56, 9.78], GROUND = [F + 0.74, 1.73], UPPER = [F + 4.48, 1.78], W = 1.22; // [sill, height]
const lerp = (a, b, t) => a + (b - a) * t;
const on = (e, t, d = 0) => [lerp(e.a[0], e.b[0], t / e.len) + e.n[0] * d, lerp(e.a[1], e.b[1], t / e.len) + e.n[1] * d];

/** Four-light window in a flat moulded frame, with a sill and a heavy ledge on top. */
function light(f, x, z, nx, nz, [y, h], w = W, lit = 0.45) {
  const X = (u, d = 0) => [x + nz * u + nx * d, z - nx * u + nz * d];
  f.window(x, z, nx, nz, y, w, h, { frame: SASH, bar: SASH, fw: 0.05, out: 0.035, depth: 0.09, bars: [1, 2], thick: 0.02, lit });
  for (const s of [-1, 1]) f.block(...X(s * (w / 2 + 0.14)), nx, nz, 0.17, y - 0.06, y + h + 0.22, 0.06, TRIM);
  f.block(x, z, nx, nz, w + 0.12, y + h + 0.05, y + h + 0.22, 0.06, TRIM); f.block(x, z, nx, nz, w + 0.62, y - 0.18, y - 0.05, 0.13, TRIM);
  f.block(x, z, nx, nz, w + 0.36, y + h + 0.22, y + h + 0.44, 0.03, WALL); f.block(x, z, nx, nz, w + 0.6, y + h + 0.42, y + h + 0.5, 0.17, TRIM); f.block(x, z, nx, nz, w + 0.7, y + h + 0.5, y + h + 0.56, 0.23, LEDGE);
  f.fine.block(...X(0, -0.06), nx, nz, 0.1, y, y + h, 0.05, SASH); f.fine.block(...X(0, -0.06), nx, nz, w, y + h * 0.61, y + h * 0.61 + 0.08, 0.05, SASH);
}

function roof(p, f) {
  const o = 0.42; f.hip(-A, A, -B, B, EAVE, RIDGE, TILE, { over: o, end: END, wall: WALL });
  const R = [A - END, RIDGE, 0]; // sheets on the hips and the ridge
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const P = (x, y, z) => [s * x, y, t * z], c = P(A + o, EAVE + 0.04, B + o), top = P(R[0], R[1] + 0.05, 0), w = 0.36;
    f.quad(RED, c, P(A + o - w, EAVE + 0.04, B + o), P(R[0] - w, R[1] + 0.05, 0), top, [0, 1, t]); f.quad(RED, c, P(A + o, EAVE + 0.04, B + o - w), P(R[0] + 0.12, R[1] - 0.12, 0), top, [s, 1, 0]);
  }
  for (const t of [-1, 1]) f.quad(RED, [-R[0], RIDGE + 0.06, 0], [R[0], RIDGE + 0.06, 0], [R[0], RIDGE - 0.26, t * 0.26], [-R[0], RIDGE - 0.26, t * 0.26], [0, 1, t]);
  for (const s of [-1, 1]) { const x = s * 6.6; f.chimney(x, 0, RIDGE - 2, F + 16.55, 1.35, 0.95, TRIM); f.walls(rect(x - 0.72, x + 0.72, -0.52, 0.52), RIDGE - 2, RIDGE - 0.62, RED); f.walls(rect(x - 0.84, x + 0.84, -0.64, 0.64), F + 16.5, F + 16.6, IRON); f.quad(IRON, ...rect(x - 0.84, x + 0.84, -0.64, 0.64).map(([a, c]) => [a, F + 16.6, c]), [0, 1, 0]); }
  for (const z of [-0.45, 0.45]) { p.limb([-5.8, RIDGE + 0.95, z], [5.8, RIDGE + 0.95, z], 0.018, 0.018, IRON, 4); for (let i = 0; i <= 5; i++) p.limb([-5.8 + i * 2.32, RIDGE - 0.5, z], [-5.8 + i * 2.32, RIDGE + 0.95, z], 0.018, 0.018, IRON, 4); }
  f.block(0, 0, 0, 1, 11.6, RIDGE + 0.05, RIDGE + 0.1, 0.24, LEDGE);
  // Towards the garden: two dormers in red sheet, a hatch between them.
  for (const x of [-3.4, 4.2]) f.dormer(x, -B + 1.15, 0, -1, F + 9.1, 1.2, 1.25, 1.9, RED, RED, { frame: SASH, rise: 0.3, bars: [1, 1], lit: 0.4 });
  { const y = (z) => EAVE + ((B + o - z) / (B + o)) * (RIDGE - EAVE), q = (x, z) => [x, y(z) + 0.1, -z]; f.quad(RED, q(-0.1, 3.4), q(0.9, 3.4), q(0.9, 2.4), q(-0.1, 2.4), [0, 1, -1]); f.quad(LIT, q(0, 3.3).map((v, i) => v + (i === 1 ? 0.03 : 0)), q(0.8, 3.3).map((v, i) => v + (i === 1 ? 0.03 : 0)), q(0.8, 2.5).map((v, i) => v + (i === 1 ? 0.03 : 0)), q(0, 2.5).map((v, i) => v + (i === 1 ? 0.03 : 0)), [0, 1, -1]); }
}

/** Double door with a half-round light, a ledge, and above it a carved shield between two scrolls. */
function portal(p, f) {
  const y = F, z = B;
  f.window(0, z, 0, 1, y, 1.42, 1.9, { glass: DOOR, bar: SASH, frame: SASH, fw: 0.04, out: 0.03, depth: 0.16, bars: [1, 1] });
  f.block(0, z, 0, 1, 1.5, y + 1.9, y + 2.46, 0.03, SASH);
  for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 8, b = (Math.PI * (i + 1)) / 8, P = (q, d) => [Math.cos(q) * 0.6, y + 1.99 + Math.sin(q) * 0.4, z + d]; f.tri(LIT, [0, y + 1.99, z + 0.04], P(a, 0.04), P(b, 0.04), [0, 0, 1]); if (i > 1 && i % 2 === 0) p.limb([0, y + 1.99, z + 0.05], P(a, 0.05), 0.014, 0.014, SASH, 4); }
  for (const s of [-1, 1]) for (const [v, h] of [[0.42, 0.2], [0.98, 0.32], [1.55, 0.2]]) { // raised eight-sided panels
    const c = [s * 0.36, y + v, z - 0.05], ring = [[0.2, h * 0.5], [0.1, h], [-0.1, h], [-0.2, h * 0.5], [-0.2, -h * 0.5], [-0.1, -h], [0.1, -h], [0.2, -h * 0.5]];
    ring.forEach(([u, w], i) => { const [u2, w2] = ring[(i + 1) % 8]; p.limb([c[0] + u, c[1] + w, c[2]], [c[0] + u2, c[1] + w2, c[2]], 0.022, 0.022, SASH, 4); });
  }
  for (const s of [-1, 1]) f.block(s * 0.88, z, 0, 1, 0.2, y, y + 2.95, 0.08, TRIM); f.block(0, z, 0, 1, 1.56, y + 2.46, y + 2.9, 0.06, TRIM);
  f.block(0, z, 0, 1, 2.0, y + 2.9, y + 3.02, 0.22, TRIM); f.block(0, z, 0, 1, 2.1, y + 3.02, y + 3.08, 0.3, LEDGE);
  f.block(0, z, 0, 1, 1.86, y + 4.08, y + 4.16, 0.1, TRIM); // under the window above
  const at = (u, v, d = 0.1) => [u, y + 3.58 + v, z + d];
  p.disc(0.3, TRIM, 0, y + 3.56, z, 0, 1, 0.12); p.ball(0.2, TRIM, ...at(0, -0.04, 0.05)); // the shield
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 0.37 + (i % 2) * 0.05; p.limb(at(Math.cos(a) * r, Math.sin(a) * r * 0.95), at(Math.cos(a + 0.42) * (r + 0.04), Math.sin(a + 0.42) * (r + 0.02) * 0.95), 0.055, 0.035, TRIM, 5); }
  p.ball(0.1, TRIM, ...at(0, 0.42)); for (const s of [-1, 1]) {
    p.limb(at(s * 0.12, 0.36), at(s * 0.34, 0.44), 0.05, 0.02, TRIM, 5);
    const curl = [[0.72, -0.44], [0.86, -0.42], [0.9, -0.28], [0.78, -0.2], [0.7, -0.08], [0.72, 0.1], [0.68, 0.26], [0.76, 0.4], [0.86, 0.36], [0.84, 0.26]]; for (let i = 0; i + 1 < curl.length; i++) p.limb(at(s * curl[i][0], curl[i][1]), at(s * curl[i + 1][0], curl[i + 1][1]), 0.06, 0.055, TRIM, 5);
  }
  // Half-round stair, a rail on either side.
  const seg = 14, P = (r, h, a) => [Math.cos(a) * r, h, z + 0.02 + Math.sin(a) * r * 0.98];
  for (let k = 0; k < 5; k++) { const r = 1.02 + k * 0.32, top = F - 0.03 - k * 0.185, low = k === 4 ? -1 : top - 0.2; for (let i = 0; i < seg; i++) { const a = (Math.PI * i) / seg, b = (Math.PI * (i + 1)) / seg, m = (a + b) / 2; f.quad(STEP, P(r, top, a), P(r, top, b), P(k ? r - 0.36 : 0, top, b), P(k ? r - 0.36 : 0, top, a), [0, 1, 0]); f.quad(STEP, P(r, top - 0.07, a), P(r, top - 0.07, b), P(r, top, b), P(r, top, a), [Math.cos(m), 0, Math.sin(m)]); f.quad(STEP, P(r - 0.035, low, a), P(r - 0.035, low, b), P(r - 0.035, top - 0.07, b), P(r - 0.035, top - 0.07, a), [Math.cos(m), 0, Math.sin(m)]); } }
  for (const s of [-1, 1]) { const l = [[s * 1.12, F + 0.92, z + 0.1], [s * 1.2, F + 0.92, z + 0.35], [s * 1.98, F + 0.18, z + 1.45], [s * 2.02, F + 0.05, z + 1.52]]; for (let i = 0; i < 3; i++) p.limb(l[i], l[i + 1], 0.026, 0.026, IRON, 6); p.limb([s * 1.2, F - 0.1, z + 0.35], l[1], 0.02, 0.02, IRON, 5); p.limb([s * 1.98, -0.4, z + 1.45], l[2], 0.02, 0.02, IRON, 5); }
}

function house(p, f, drop, ground) {
  const [back, west, front, east] = edges(HOUSE);
  f.walls(HOUSE, -drop, F - 0.12, CAP); f.walls(HOUSE, F - 0.12, EAVE, WALL); f.band(HOUSE, F - 0.14, F - 0.02, 0.1, TRIM);
  f.band(HOUSE, EAVE - 0.34, EAVE - 0.2, 0.15, TRIM); f.band(HOUSE, EAVE - 0.2, EAVE - 0.02, 0.34, TRIM); f.band(HOUSE, EAVE - 0.04, EAVE + 0.05, 0.46, LEDGE);
  roof(p, f);
  // Front: nine axes, a broad flat pilaster between each two.
  const xs = AXES.flatMap((a) => (a ? [-a, a] : [0]));
  for (const x of xs) { light(f, x, B, 0, 1, UPPER); if (x) light(f, x, B, 0, 1, GROUND); }
  for (const x of [1.27, 3.77, 6.28, 8.67, A - 0.31]) for (const s of [-1, 1]) { f.block(s * x, B, 0, 1, 0.62, F - 0.02, EAVE - 0.34, 0.11, TRIM); f.block(s * x, B, 0, 1, 0.72, EAVE - 0.46, EAVE - 0.34, 0.17, TRIM); f.block(s * x, B, 0, 1, 0.7, F - 0.02, F + 0.2, 0.15, TRIM); }
  portal(p, f);
  // Ends: smooth boards, pilasters at the corners and in the middle.
  for (const e of [east, west]) for (const t of [0.31, e.len / 2, e.len - 0.31]) if (e === east || t !== e.len / 2) f.block(...on(e, t), ...e.n, 0.62, F - 0.02, EAVE - 0.34, 0.09, TRIM);
  light(f, -A, 1.4, -1, 0, GROUND); for (const z of [4, 0.15]) light(f, A, z, 1, 0, UPPER);
  const joints = (e, step, hex, w, d, clear) => { for (let t = step / 2; t < e.len; t += step) { let y = F; for (const [c, half, y0, y1] of [...clear.filter(([c, h]) => Math.abs(t - c) < h).sort((a, b) => a[2] - b[2]), [0, 0, EAVE - 0.34, 0]]) { if (y0 > y + 0.05) f.fine.block(...on(e, t + (d < 0.02 ? (hash01(t * 7.7) - 0.5) * 0.1 : 0)), ...e.n, w, y, y0, d, hex); y = Math.max(y, y1); } } };
  const clear = (e, l) => l.map(([v, [y, h]]) => [Math.abs(e.n[1]) > 0.5 ? Math.abs(v - e.a[0]) : Math.abs(v - e.a[1]), W / 2 + 0.3, y - 0.18, y + h + 0.56]);
  joints(front, 0.27, SEAM, 0.012, 0.004, [...clear(front, xs.flatMap((x) => (x ? [[x, GROUND], [x, UPPER]] : [[x, UPPER]]))), [A, 1.05, 0, F + 4.2]]);
  joints(east, 0.27, SEAM, 0.012, 0.004, clear(east, [[1.4, GROUND]])); joints(west, 0.27, SEAM, 0.012, 0.004, clear(west, [[4, UPPER], [0.15, UPPER]]));
  // Garden side: boards with battens, a glazed porch.
  const low = [-9.7, -8.1, -4.8, 3.1, 5, 9], up = [-9.7, -8.1, -4.8, -2.3, 0.3, 3.1, 5.6, 9]; for (const x of low) light(f, x, -B, 0, -1, GROUND); for (const x of up) light(f, x, -B, 0, -1, UPPER);
  for (const s of [-1, 1]) f.block(s * (A - 0.12), -B, 0, -1, 0.24, F - 0.02, EAVE - 0.34, 0.06, TRIM);
  joints(back, 0.24, TRIM, 0.055, 0.035, [...clear(back, [...low.map((x) => [x, GROUND]), ...up.map((x) => [x, UPPER])]), [A - 1.02 + 0, 2.45, 0, F + 3.4]]);
  for (const e of [front, back]) f.drains(e, 0.12, ground(...on(e, 0.12, 0.3)) - 0.2, EAVE - 0.1, { out: 0.14, hex: TRIM });
  porch(p, f, ground);
}

const PORCH = [-3.4, 1.35, -B - 1.7]; // x0, x1, z of its front
function porch(p, f, ground) {
  const [x0, x1, z] = PORCH, ring = rect(x0, x1, z, -B), g = Math.min(ground(x0, z), ground(x1, z)) - 0.3, y = F + 0.02, top = F + 2.75, m = (x0 + x1) / 2, [south, w, , e] = edges(ring);
  f.walls(ring, g, y, CAP); f.walls(ring, y, y + 0.95, WALL);
  f.block(m, -B, 0, -1, 0.02, y, y + 0.1, 0.02, WALL); f.quad(TRIM, [x0, top, z], [x1, top, z], [x1, top, -B], [x0, top, -B], [0, 1, 0]);
  const pane = (E, a, b, h0, h1, cross) => { const P = (t, v, d) => { const q = on(E, t, d); return [q[0], v, q[1]]; }, N = [E.n[0], 0, E.n[1]]; f.quad(LIT, P(a, h0, -0.05), P(b, h0, -0.05), P(b, h1, -0.05), P(a, h1, -0.05), N); const c = on(E, (a + b) / 2, -0.05); for (const [u0, u1, v0, v1] of [[a, b, h0, h0 + 0.08], [a, b, h1 - 0.08, h1], [a, a + 0.07, h0, h1], [b - 0.07, b, h0, h1]]) f.quad(SASH, P(u0, v0, -0.02), P(u1, v0, -0.02), P(u1, v1, -0.02), P(u0, v1, -0.02), N);
    if (cross) { p.limb(P(a, h0, 0), P(b, h1, 0), 0.02, 0.02, SASH, 4); p.limb(P(a, h1, 0), P(b, h0, 0), 0.02, 0.02, SASH, 4); } return c; };
  const L = south.len, d = [L / 2 - 0.55, L / 2 + 0.55];
  for (const [a, b] of [[0.1, d[0] / 2], [d[0] / 2 + 0.05, d[0] - 0.05], [d[1] + 0.05, (d[1] + L) / 2 - 0.02], [(d[1] + L) / 2 + 0.03, L - 0.1]]) pane(south, a, b, y + 0.95, y + 2.2, true);
  for (const E of [w, e]) { pane(E, 0.1, E.len / 2 - 0.03, y + 0.95, y + 2.2, true); pane(E, E.len / 2 + 0.03, E.len - 0.1, y + 0.95, y + 2.2, true); }
  f.window(...on(south, L / 2, 0.03), ...south.n, y, 1, 2.15, { glass: DOOR, bar: SASH, frame: TRIM, fw: 0.06, out: 0.04, depth: 0.02, bars: [1, 1], panes: true });
  for (const E of [south, w, e]) for (const t of [0.05, ...(E === south ? d : []), E.len - 0.05]) f.block(...on(E, t), ...E.n, 0.12, y, top, 0.05, TRIM);
  f.walls(ring, y + 2.2, top, WALL); f.band(ring, top - 0.12, top, 0.22, TRIM);
  for (const E of [south, w, e]) for (let t = 0.15; t < E.len; t += 0.15) f.fine.block(...on(E, t), ...E.n, 0.03, y + 0.05, y + 0.9, 0.02, SEAM);
  const o = 0.3, r = [[x0 - o, z - o], [x1 + o, z - o], [x1 + o, -B], [x0 - o, -B]], t = [[x0 + 0.9, -B], [x1 - 0.9, -B]], q = (v, h) => [v[0], h, v[1]], hi = top + 0.75;
  f.quad(RED, q(r[0], top), q(r[1], top), q(t[1], hi), q(t[0], hi), [0, 1, -1]); f.tri(RED, q(r[1], top), q(r[2], top), q(t[1], hi), [1, 1, 0]); f.tri(RED, q(r[3], top), q(r[0], top), q(t[0], hi), [-1, 1, 0]);
  const s = ground(m, z - 0.4); for (let k = 0; y - 0.16 * k > s + 0.05 && k < 5; k++) p.box(1.7 + k * 0.3, 0.8, 0.34 + k * 0.32, STEP, m, y - 0.16 * k - 0.42, z - 0.17 - k * 0.16);
}

// ---- Terrace, gate and yard
const arc = (cx, cz, r, a0, a1) => Array.from({ length: 6 }, (_, i) => { const a = lerp(a0, a1, i / 5); return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
const T = F - 0.25, EDGE_E = [[-A, 7.35], [-5.1, 8.5], ...arc(-5.1, 6.7, 1.75, Math.PI / 2, 0), [-3.35, B + 0.1]], EDGE_W = [[3.9, B + 0.1], ...arc(5.65, 6.6, 1.75, Math.PI, Math.PI / 2), [A, 7.5]], WEST_END = [19.8, 6.7];
const GATE = [[-14.6, 7], [-17.3, 6.85]], EAST_END = [-21.2, 6.6];
/** Wall of dressed gneiss from a to b, its top at ya … yb, with a coping and an iron rail on it. */
function wallRun(p, f, ground, a, b, ya, yb, rail = 0.88) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-t[1], t[0]], h = 0.2, P = (s, d, y) => [a[0] + t[0] * s + n[0] * d, y, a[1] + t[1] * s + n[1] * d], Y = (s) => lerp(ya, yb, s / l);
  const g = Math.min(ground(...a), ground(...b), ground((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - 0.5;
  const slab = (hex, d, y0, dy) => { for (const s of [-1, 1]) f.quad(hex, P(0, s * d, y0 ?? ya - 0.1), P(l, s * d, y0 ?? yb - 0.1), P(l, s * d, yb + dy), P(0, s * d, ya + dy), [n[0] * s, 0, n[1] * s]); for (const [s, q, y] of [[0, -1, ya], [l, 1, yb]]) f.quad(hex, P(s, -d, y0 ?? y - 0.1), P(s, d, y0 ?? y - 0.1), P(s, d, y + dy), P(s, -d, y + dy), [t[0] * q, 0, t[1] * q]); };
  slab(GNEISS, h, g, -0.1); slab(CAP, h + 0.04, null, 0); f.quad(CAP, P(0, -h - 0.04, ya), P(l, -h - 0.04, yb), P(l, h + 0.04, yb), P(0, h + 0.04, ya), [0, 1, 0]);
  if (!rail) return;
  for (const y of [0.12, rail]) p.limb(P(0, 0, ya + y), P(l, 0, yb + y), y > 0.5 ? 0.025 : 0.016, y > 0.5 ? 0.025 : 0.016, IRON, 5);
  const k = Math.max(1, Math.round(l / 1.9)); for (let i = 0; i <= k; i++) { const s = (l * i) / k; p.limb(P(s, 0, Y(s) - 0.05), P(s, 0, Y(s) + rail), 0.022, 0.022, IRON, 4); }
  for (let s = 0.07; s < l; s += 0.13) f.fine.block(...[0, 2].map((i) => P(s, -0.01, 0)[i]), ...n, 0.018, Y(s) + 0.12, Y(s) + rail, 0.018, IRON);
}
function gatePost(p, x, z, g, h = 1.75) { p.box(0.46, h + 0.6, 0.46, CAP, x, g + h / 2 - 0.3, z); p.box(0.58, 0.12, 0.58, CAP, x, g + h + 0.04, z); p.ball(0.23, CAP, x, g + h + 0.28, z); }
function gateLeaf(p, f, x, z, g, dx, dz) { // one leaf, open
  const w = 1.15, P = (s, y) => [x + dx * s, g + y, z + dz * s]; for (const y of [0.18, 0.75, 1.45]) p.limb(P(0, y), P(w, y), 0.022, 0.022, IRON, 4); for (const s of [0, w]) p.limb(P(s, 0.1), P(s, 1.55), 0.028, 0.028, IRON, 5);
  for (let s = 0.12; s < w; s += 0.12) f.fine.block(x + dx * s, z + dz * s, -dz, dx, 0.018, g + 0.18, g + 1.45, 0.018, IRON);
}
const LAMPS = [[-3.75, 9], [3.75, 9]], LIMES = [[-13, 3.8], [-13, -0.1], [-13.1, -4], [-18.6, 3.4], [-18.6, -1]], CHAIN = [[-14.1, 5.9], [-14.1, 2.2], [-14.1, -1.5], [-14.1, -5.2], [-12.2, -6.6]];

function terrace(p, f, ground) {
  for (const [l, corner] of [[EDGE_E, [-A, B]], [EDGE_W, [A, B]]]) {
    for (let i = 0; i + 1 < l.length; i++) wallRun(p, f, ground, l[i], l[i + 1], T, T);
    const bed = [corner, ...l]; for (let i = 1; i + 1 < bed.length; i++) f.tri(PLANT[2], [bed[0][0], T - 0.05, bed[0][1]], [bed[i][0], T - 0.05, bed[i][1]], [bed[i + 1][0], T - 0.05, bed[i + 1][1]], [0, 1, 0]);
    f.tri(PLANT[2], [bed[0][0], T - 0.05, B], [bed.at(-1)[0], T - 0.05, B], [bed.at(-1)[0], T - 0.05, bed.at(-1)[1]], [0, 1, 0]);
  }
  wallRun(p, f, ground, [-A, 7.35], GATE[0], T + 0.3, T + 0.3); wallRun(p, f, ground, [A, 7.5], WEST_END, T, T - 0.1);
  const g = GATE.map((q) => ground(...q)), end = ground(...EAST_END); wallRun(p, f, ground, GATE[1], EAST_END, g[1] + 1.05, Math.max(end + 0.95, g[1] + 0.55));
  gatePost(p, -A, 7.35, ground(-A, 7.35), 1.95); GATE.forEach(([x, z], i) => { gatePost(p, x, z, g[i]); gateLeaf(p, f, x + (i ? 0.3 : -0.3), z - 0.2, ground(x, z - 0.8), i ? 0.12 : -0.12, -0.99); });
  for (const [x, z] of LAMPS) { // lantern on a cast post
    const y = ground(x, z), at = (h, r = 0) => [x + r, y + h, z]; p.limb(at(-0.1), at(0.75), 0.13, 0.1, IRON, 8); p.limb(at(0.75), at(0.85), 0.13, 0.13, IRON, 8); p.limb(at(0.85), at(3.2), 0.06, 0.045, IRON, 8); p.limb(at(2.75, -0.4), at(2.75, 0.4), 0.02, 0.02, IRON, 5); p.ball(0.045, IRON, ...at(2.75, -0.42)); p.ball(0.045, IRON, ...at(2.75, 0.42)); p.limb(at(3.15), at(3.28), 0.14, 0.14, IRON, 6);
    const k = [0.12, 0.23]; f.slope(rect(x - k[0], x + k[0], z - k[0], z + k[0]), rect(x - k[1], x + k[1], z - k[1], z + k[1]), y + 3.28, y + 3.72, LAMP); f.slope(rect(x - 0.27, x + 0.27, z - 0.27, z + 0.27), rect(x - 0.08, x + 0.08, z - 0.08, z + 0.08), y + 3.72, y + 3.95, IRON); p.limb(at(3.93), at(4.12), 0.06, 0.02, IRON, 6);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.limb([x + a * k[0], y + 3.28, z + b * k[0]], [x + a * k[1], y + 3.72, z + b * k[1]], 0.014, 0.014, IRON, 4);
  }
  for (const s of [-1, 1]) { const x = s * 2.75, z = 7.55, y = ground(x, z); p.limb([x, y - 0.05, z], [x, y + 0.55, z], 0.24, 0.36, CAP, 12); tuft(f, x, y + 0.6, z, 0.42, 0.3, 160, x); } // flower tubs at the stair
}
/** Leaves on a rounded body, near by; from afar the body alone. */
function tuft(f, x, y, z, r, h, n, seed) {
  for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) { const a = (i * Math.PI) / 4, b = a + Math.PI / 4, u = -1 + k / 2, v = u + 0.5, P = (q, w) => { const c = Math.sqrt(1 - w * w) * (0.86 + 0.14 * hash01(((i + (q === b ? 1 : 0)) % 8) * 3.1 + w * 9 + seed)); return [x + Math.cos(q) * c * r, y + w * h, z + Math.sin(q) * c * r]; }; f.quad(PLANT[(i + k) % 2 ? 2 : 0], P(a, u), P(b, u), P(b, v), P(a, v), [Math.cos((a + b) / 2), (u + v) / 2 + 0.05, Math.sin((a + b) / 2)]); }
  for (let i = 0; i < n; i++) { const R = (s) => hash01(i * 7.3 + s * 13.1 + seed * 3.7), a = R(1) * 6.283, w = R(2) * 2 - 1, c = Math.sqrt(1 - w * w), k = 0.93 + R(3) * 0.18, s = 0.05 + R(4) * 0.055, N = [Math.cos(a) * c, w, Math.sin(a) * c], q = [x + N[0] * r * k, y + w * h * k, z + N[2] * r * k], t = R(5) * 6.283, C = Math.cos(t) * s, D = Math.sin(t) * s;
    f.fine.tri(PLANT[i % 3], [q[0] - Math.sin(a) * C, q[1] - D, q[2] + Math.cos(a) * C], [q[0] + Math.sin(a) * C, q[1] + D, q[2] - Math.cos(a) * C], [q[0] + Math.sin(a) * D + N[0] * s, q[1] + C * 0.7, q[2] - Math.cos(a) * D + N[2] * s], [N[0], N[1] + 0.3, N[2]]); }
}
function yard(p, f, ground) {
  const lay = (hex, x0, x1, z0, z1, d) => { const nx = Math.ceil((x1 - x0) / 1.6), nz = Math.ceil((z1 - z0) / 1.6); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const q = (a, b) => { const x = lerp(x0, x1, a / nx), z = lerp(z0, z1, b / nz); return [x, ground(x, z) + d, z]; }; f.quad(hex, q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1), [0, 1, 0]); } p.bare([x0, z0], [x1, z0], [x1, z1], [x0, z1]); };
  lay(COBBLE, -20.2, -14.2, -7.6, 6.4, 0.1);
  CHAIN.forEach(([x, z], i) => { const y = ground(x, z); p.limb([x, y - 0.2, z], [x, y + 0.72, z], 0.17, 0.12, CAP, 8); const q = CHAIN[i + 1]; if (q) { const h = ground(...q); for (let k = 0; k < 6; k++) { const P = (t) => [lerp(x, q[0], t), lerp(y, h, t) + 0.68 - Math.sin(Math.PI * t) * 0.24, lerp(z, q[1], t)]; p.limb(P(k / 6), P((k + 1) / 6), 0.018, 0.018, IRON, 4); } } });
}

// ---- The sheds: a milk kiosk of 1909, a rope store of the 1700s, a garage, on one outline from the map.
const SHED = [[-20, -7.8], [-21.3, 6.4], [-26.1, 6], [-24.9, -8.2]];
function sheds(p, f, drop, ground) {
  const [S0, N0, N1, S1] = SHED, len = Math.hypot(N0[0] - S0[0], N0[1] - S0[1]), X = (a, b) => { const u = a / len, v = b / 4.85; return [lerp(lerp(S0[0], N0[0], u), lerp(S1[0], N1[0], u), v), lerp(lerp(S0[1], N0[1], u), lerp(S1[1], N1[1], u), v)]; }; // a = from the south, b = from the yard
  const g = Math.max(ground(-19.7, 5), ground(-19.5, 0), ground(-19.4, -6)), t = [(N0[0] - S0[0]) / len, (N0[1] - S0[1]) / len], yardN = [-t[1], t[0]].map((v) => v * (-t[1] > 0 ? 1 : -1)), D = 4.85;
  const part = (a0, a1, b0, b1, y, eave) => { const r = [X(a0, b0), X(a1, b0), X(a1, b1), X(a0, b1)]; f.walls(r, -drop, y + 0.2, CAP); f.walls(r, y + 0.2, eave, FALU); for (const e of edges(r)) for (let s = 0.14; s < e.len; s += 0.27) f.fine.block(...on(e, s), ...e.n, 0.05, y + 0.2, eave, 0.03, BATTEN); return r; };
  const cover = (a0, a1, b0, b1, eave, top, r0, r1, bm = (b0 + b1) / 2) => { const o = 0.35, L = (a, b, y) => { const q = X(a, b); return [q[0], y, q[1]]; }, c = [L(a0 - o, b0 - o, eave), L(a1 + o, b0 - o, eave), L(a1 + o, b1 + o, eave), L(a0 - o, b1 + o, eave)], R = [L(r0, bm, top), L(r1, bm, top)], up = [0, 1, 0];
    f.quad(TILE, c[0], c[1], R[1], R[0], up); f.quad(TILE, c[2], c[3], R[0], R[1], up); f.tri(TILE, c[1], c[2], R[1], up); f.tri(TILE, c[3], c[0], R[0], up); f.quad(BATTEN, ...c.map(([x, y, z]) => [x, y - 0.02, z]), [0, -1, 0]);
    for (const [q, w] of [[c[0], R[0]], [c[3], R[0]], [c[1], R[1]], [c[2], R[1]], [R[0], R[1]]]) p.limb(q, w, 0.08, 0.08, IRON, 5); for (let i = 0; i < 4; i++) p.limb(c[i], c[(i + 1) % 4], 0.06, 0.06, BATTEN, 4); return c; };
  const door = (a, b, w, h, y, side = 1) => { const q = X(a, b); f.window(...q, yardN[0] * side, yardN[1] * side, y, w, h, { glass: BLACK, bar: IRON, frame: BATTEN, fw: 0.07, out: 0.05, depth: 0.05, bars: [w > 1.4 ? 1 : 1, 1], planks: true, fan: false }); };
  const lampAt = (a, b, y) => { const q = X(a, b), n = yardN; p.limb([q[0], y, q[1]], [q[0] + n[0] * 0.35, y + 0.1, q[1] + n[1] * 0.35], 0.02, 0.02, IRON, 4); p.limb([q[0] + n[0] * 0.35, y + 0.1, q[1] + n[1] * 0.35], [q[0] + n[0] * 0.35, y - 0.06, q[1] + n[1] * 0.35], 0.05, 0.16, IRON, 8); p.ball(0.06, LAMP, q[0] + n[0] * 0.35, y - 0.08, q[1] + n[1] * 0.35); };
  part(0, 4.3, 0.5, D, g, g + 2.4); { const c = cover(0, 4.3, 0.5, D, g + 2.4, g + 3.65, -0.35, 4.6); f.tri(FALU, c[0], c[3], [...X(-0.3, 0.25 + (D + 0.25) / 2)].flatMap((v, i) => (i ? [g + 3.6, v] : [v])), [-t[0], 0, -t[1]]); } door(2.1, 0.5, 2.7, 2.1, g + 0.08); lampAt(2.1, 0.5, g + 2.3);
  part(4.3, 10.4, 0, D, g, g + 2.3); cover(4.3, 10.4, 0, D, g + 2.3, g + 5.6, 6.9, 7.8); door(5.6, 0, 1.35, 1.95, g + 0.08); door(9.3, 0, 1.1, 1.75, g + 0.08); lampAt(7.4, 0, g + 2.15);
  { const q = X(7, 1.05), h = g + 3.75; p.box(0.5, 0.7, 0.5, RED, q[0], h, q[1]); } // hatch in the roof
  part(10.4, len, 0.5, D - 0.4, g, g + 2.35); cover(10.4, len, 0.5, D - 0.4, g + 2.35, g + 4.1, 12.1, 12.6);
  // The kiosk's hatch towards the square, with its shutter down.
  { const q = X(len, 2.5), n = t; f.block(...q, ...n, 2.1, g + 0.97, g + 2.15, 0.04, TRIM); f.block(...q, ...n, 1.9, g + 1.05, g + 2.05, 0.06, FALU); for (let i = 0; i < 9; i++) { const c = X(len, 2.5 + (i - 4) * 0.21); f.fine.block(...c, ...n, 0.02, g + 1.05, g + 2.05, 0.065, BATTEN); } f.block(...q, ...n, 2.3, g + 0.9, g + 0.97, 0.28, TRIM); }
}

const BUSHES = [[6.4, -13.2, 1.5], [4.4, -14, 1.3], [-5.8, -14.2, 1.4]], BOX = [[-7.6, 6.6], [5.6, 6]]; // [x, z, height]; [middle, length] along the back
const post = ([x, z], r) => rect(x - r, x + r, z - r, z + r);
/** Outline of a wall from a to b that stops a bike. */
const strip = (a, b, h = 0.28) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * h, ((b[0] - a[0]) / l) * h]; return [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]; };
export default [{
  name: 'Gathenhielmska huset', at: [-1944.5, 960.6], also: [[-1922, 955]], origin: [-1944.5, 960.6], heading: -163.2, door: [0, 8.5], fine: true,
  solids: [[[-A, B], ...EDGE_E], [[A, B], ...EDGE_W], strip([-A, 7.35], GATE[0]), strip([A, 7.5], WEST_END), strip(GATE[1], EAST_END), rect(-2.1, 2.1, B, B + 1.7), rect(PORCH[0], PORCH[1], PORCH[2], -B), ...LAMPS.map((q) => post(q, 0.18)), ...BUSHES.map(([x, z]) => post([x, z], 0.55)), ...BOX.map(([x, len]) => rect(x - len / 2, x + len / 2, -B - 1, -B))],
  // Pollarded limes in the yard, clipped box along the garden side, low green on the terrace, round bushes by the gravel path.
  trees: LIMES.map(([x, z]) => [x, z, 0.41]),
  hedges: [...BOX.map(([x, len]) => ({ x, z: -B - 0.75, rot: Math.PI / 2, len, kind: 'hedge', luck: 0.1, h: 0.5, wide: 0.5 })), ...[[-8, 6, 0.9], [8, 5, 0.9]].map(([x, len]) => ({ x, z: B + 0.75, rot: Math.PI / 2, len, kind: 'shrubs', luck: 0.4, h: 0.35, wide: 0.7, top: T - 0.08 })),
    ...BUSHES.map(([x, z, h]) => ({ x, z, rot: x, len: 0, kind: 'bush', luck: 0.3, h, wide: h * 1.2 }))],
  build(p, f, drop, ground) { house(p, f, drop, ground); terrace(p, f, ground); yard(p, f, ground); sheds(p, f, drop, ground); },
}];
