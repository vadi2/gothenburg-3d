// The navigation school on Kvarnberget (1859-62, tower and gable of 1914-16): dark red-brown brick on granite, a tower with clocks and a signal mast. The plan follows the map outline;
// windows and colours are read off photographs, heights scaled from the width of each front on the map. The back is a guess. Signs are left out.
// Järntorget 6, which this file had too, is in jarntorget-brick.js; helpers that other houses use have stayed here.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { strip } from './old-town.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), granite = (hex) => paint(hex, 'granite'), wood = (hex) => paint(hex, 'wood'), brick = (hex) => paint(hex, 'brick');
const UP = [0, 1, 0];

export default [
  { name: 'Navigationsskolan', at: [-270.2, -159.6], also: [[-264.6, -149.6]], origin: [-274.45, -162.2], heading: 238.1, door: [0, 1], build: school },
];

export const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
/** Regular polygon round (x, z) with one side towards `n`. */
export const round = (x, z, n, r, sides) => { const a0 = Math.atan2(n[1], n[0]); return Array.from({ length: sides }, (_, i) => { const a = a0 + ((i + 0.5) * Math.PI * 2) / sides; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }); };
/** Thin bar seen from both sides. */
const bar = (f, hex, A, B, w, n) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d), u = [(d[1] * n[2] - d[2] * n[1]) / l, (d[2] * n[0] - d[0] * n[2]) / l, (d[0] * n[1] - d[1] * n[0]) / l].map((v) => (v * w) / 2), q = [A.map((v, i) => v - u[i]), B.map((v, i) => v - u[i]), B.map((v, i) => v + u[i]), A.map((v, i) => v + u[i])]; f.quad(hex, ...q, n); f.quad(hex, ...q, n.map((v) => -v)); };

/** Balcony: a stone slab 2h wide and q deep with its top at y0, on two brackets (or none), with an iron railing. */
export function balcony(f, x, z, n, y0, h, q, stoneHex, iron, under = stoneHex, brackets = true) {
  const W = [n[0], 0, n[1]], S = [n[1], 0, -n[0]], Q = (u, v, d) => [x + n[1] * u + n[0] * d, y0 + v, z - n[0] * u + n[1] * d];
  f.block(x, z, ...n, 2 * h, y0 - 0.2, y0, q, stoneHex); f.block(x, z, ...n, 2 * h - 0.2, y0 - 0.3, y0 - 0.2, q - 0.12, under);
  if (brackets) for (const s of [0.35 - h, h - 0.35]) { f.block(x + n[1] * s, z - n[0] * s, ...n, 0.26, y0 - 0.62, y0 - 0.3, q * 0.7, stoneHex); f.block(x + n[1] * s, z - n[0] * s, ...n, 0.24, y0 - 1, y0 - 0.62, q * 0.35, stoneHex); }
  const e = h - 0.05, d1 = q - 0.06, nu = Math.round((2 * e) / 0.145);
  for (const v of [0.12, 0.98]) { bar(f, iron, Q(-e, v, d1), Q(e, v, d1), 0.05, W); for (const s of [-e, e]) bar(f, iron, Q(s, v, 0), Q(s, v, d1), 0.05, S); }
  for (let i = 0; i <= nu; i++) { const u = -e + (2 * e * i) / nu; bar(f, iron, Q(u, 0, d1), Q(u, 0.98, d1), 0.028, W); } for (let d = 0.12; d < q - 0.1; d += 0.15) for (const s of [-e, e]) bar(f, iron, Q(s, 0, d), Q(s, 0.98, d), 0.028, S);
}

/** Navigation school: a long front with a curved gable a little left of the middle and the clock tower behind it. */
function school(p, f, drop) {
  const BRICK = brick('#866251'), JOINT = brick('#5f4139'), FOOT = granite('#968b82'), TILE = paint('#c0745a', 'tile'), GREEN = metal('#a3bfb0'), SASH = wood('#8b8794'), WHITE = paint('#e9e6dc', 0), IRON = paint('#3b4f55', 0), DARK = paint('#33302f', 0), CAST = metal('#5d5552');
  const B = 2.6, EAVE = 10.5, TOP = 13.4, ring = rect(-27.6, 27.4, -11.2, -0.1), wing = rect(-7.9, 6.8, -41.7, 0.1), [back, end, front, north] = edges(ring), [wb, wr, wf, wl] = edges(wing);
  const o = { frame: JOINT, fw: 0.05, out: 0.02, bar: SASH, bars: [1, 2], lit: 0.4, depth: 0.16 }, win = (x, z, n, y, w, h) => { f.window(x, z, ...n, y, w, h, o); f.block(x, z, ...n, w + 0.16, y - 0.12, y, 0.07, JOINT); };
  f.walls(ring, -drop, B, FOOT); f.walls(ring, B, EAVE, BRICK); f.band(ring, B, B + 0.12, 0.06, FOOT); f.band(ring, EAVE - 0.3, EAVE - 0.12, 0.1, BRICK); f.band(ring, EAVE - 0.12, EAVE + 0.08, 0.3, GREEN);
  // Tiled lower slope, a flat roof behind it with a railing between little copper chests.
  const lip = p.grow(ring, 0.28), high = p.grow(ring, -1.15); p.walls(lip, EAVE + 0.08, TOP, TILE, high); f.quad(paint('#8a8783', 'roofing'), ...high.map(([x, z]) => [x, TOP, z]), UP);
  for (const e of edges(high)) {
    const n = Math.max(2, Math.round(e.len / 3)), N = [e.n[0], 0, e.n[1]];
    for (let i = 0; i <= n; i++) { const [x, z] = at(e, (e.len * i) / n); if (i < n && !(x > -8 && x < 7)) p.box(0.62, 0.75, 0.62, GREEN, x, TOP + 0.35, z); }
    for (const y of [0.5, 0.95]) bar(f, IRON, [e.a[0], TOP + y, e.a[1]], [e.b[0], TOP + y, e.b[1]], 0.05, N);
    for (let t = 0.6; t < e.len; t += 1) { const [x, z] = at(e, t); bar(f, IRON, [x, TOP, z], [x, TOP + 0.95, z], 0.04, N); }
  }
  /** Copper dormer under a barrel hood. */
  const dormer = (x, z, n) => {
    const w = 0.92, h = 1.45, y = EAVE + 0.3, deep = 1.5, N = [n[0], 0, n[1]], P = (u, v, d) => [x + n[1] * u + n[0] * (d + 0.02), y + v, z - n[0] * u + n[1] * (d + 0.02)], K = 8, arc = Array.from({ length: K + 1 }, (_, i) => { const a = (i * Math.PI) / K; return [Math.cos(a) * w, h + Math.sin(a) * 0.68]; });
    f.quad(GREEN, P(-w, 0, 0), P(w, 0, 0), P(w, h, 0), P(-w, h, 0), N); for (const s of [-1, 1]) f.quad(GREEN, P(s * w, 0, 0), P(s * w, h, 0), P(s * w, h, -deep), P(s * w, 0, -deep), [n[1] * s, 0, -n[0] * s]);
    for (let i = 0; i < K; i++) {
      const [a, b] = [arc[i], arc[i + 1]], m = (a[0] + b[0]) / 2 / w, up = [n[1] * m, 0.8, -n[0] * m], g = 1.12, G = ([u, v], d) => P(u * g, h + (v - h) * g + 0.03, d);
      f.tri(GREEN, P(0, h, 0), P(...a, 0), P(...b, 0), N); f.quad(GREEN, G(a, 0.16), G(b, 0.16), G(b, -deep - 0.6), G(a, -deep - 0.6), up); f.quad(GREEN, G(a, 0.16), G(b, 0.16), P(...b, 0.16), P(...a, 0.16), N); f.quad(GREEN, P(...a, 0.16), P(...b, 0.16), P(...b, 0), P(...a, 0), up.map((v) => -v));
    }
    const [wx, , wz] = P(0, 0, 0); f.window(wx, wz, ...n, y + 0.12, 1.2, 1.6, { ...o, frame: GREEN, bars: [1, 1], arch: 0.25 });
  };
  for (const x of [-25, -22, -19, -16.05, -13.1, -10.1]) { win(x, -0.1, [0, 1], 3.4, 1.35, 1.9); win(x, -0.1, [0, 1], 7.1, 1.35, 2.25); dormer(x, -0.1, [0, 1]); }
  for (const x of [8.1, 10.4, 13.4, 16.4, 19.3]) { win(x, -0.1, [0, 1], 3.4, 1.35, 1.9); win(x, -0.1, [0, 1], 7.1, 1.35, 2.25); }
  for (const x of [8.7, 12.3, 16, 19.7, 23.5]) dormer(x, -0.1, [0, 1]);
  for (const z of [-3.2, -8]) { for (const [e, x] of [[end, 27.4], [north, -27.6]]) { win(x, z, e.n, 3.4, 1.2, 1.9); win(x, z, e.n, 7.1, 1.2, 2.25); dormer(x, z, e.n); } }
  for (let x = -25; x < 26; x += 3) if (x < -9 || x > 9.6) { win(x, -11.2, [0, -1], 3.4, 1.35, 1.9); win(x, -11.2, [0, -1], 7.1, 1.35, 2.25); dormer(x, -11.2, [0, -1]); }
  for (const [x, z] of [[-22, -0.1], [-16, -0.1], [-11, -0.1], [12, -0.1], [18.6, -0.1], [23.5, -0.1], [-5.1, 0.1], [0.9, 0.1], [3.9, 0.1]]) f.window(x, z, 0, 1, 1.05, 0.95, 0.95, { ...o, frame: FOOT, fw: 0.16, out: 0.05, arch: 0.35, bars: [1, 0] });
  for (const x of [-21, -14.6, 11.9, 21.3]) strip(f, x, -0.1, 0, 1, 0.12, B + 0.1, EAVE - 0.35, 0.03, JOINT);
  for (const x of [-27.2, -8.15, 7.05]) f.drain(front, 27.4 - x, -drop, EAVE, { out: 0.05, hex: DARK });
  // On the south end of the front: a stone tablet over a compass in an iron frame.
  strip(f, 23.5, -0.1, 0, 1, 2.1, 7.8, 9.5, 0.06, stone('#d3b8a2'));
  const cx = 23.4, cy = 5.85, z = 0.06, ringAt = (r0, r1, hex, d) => { for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, b = ((i + 1) * Math.PI) / 12; f.quad(hex, [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, d], [cx + Math.cos(b) * r0, cy + Math.sin(b) * r0, d], [cx + Math.cos(b) * r1, cy + Math.sin(b) * r1, d], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, d], [0, 0, 1]); } };
  for (const s of [-1, 1]) { f.block(cx + s * 1.52, -0.1, 0, 1, 0.2, cy - 1.62, cy + 1.62, 0.14, CAST); f.block(cx, -0.1, 0, 1, 3.2, cy + s * 1.52 - 0.1, cy + s * 1.52 + 0.1, 0.14, CAST); }
  ringAt(1.12, 1.4, CAST, z); ringAt(0.28, 0.42, CAST, z);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, l = i % 2 ? 0.8 : 1.18, w = 0.2; f.tri(CAST, [cx + Math.cos(a) * l, cy + Math.sin(a) * l, z], [cx - Math.sin(a) * w, cy + Math.cos(a) * w, z], [cx + Math.sin(a) * w, cy - Math.cos(a) * w, z], [0, 0, 1]); }

  // Cross wing with the curved gable: half widths at each height.
  const mid = -0.55, H = 14.3, G = [[7.35, H], [7, 14.75], [6.55, 15.5], [6.15, 16.5], [5.85, 17.5], [0, 22.1]], deep = -41.7;
  f.walls(wing, -drop, B, FOOT); f.walls(wing, B, H, BRICK); f.band([[-7.9, -0.4], [6.8, -0.4], [6.8, 0.1], [-7.9, 0.1]], B, B + 0.12, 0.06, FOOT);
  for (let i = 0; i + 1 < G.length; i++) {
    const [w, y] = G[i], [v, h] = G[i + 1];
    for (const [q, s] of [[0.1, 1], [deep, -1]]) f.quad(BRICK, [mid - w, y, q], [mid + w, y, q], [mid + v, h, q], [mid - v, h, q], [0, 0, s]);
    for (const s of [-1, 1]) {
      const k = Math.hypot(w - v, h - y), N = [(s * (h - y)) / k, (w - v) / k, 0], P = (a, b, up, q) => [mid + s * a + N[0] * up, b + N[1] * up, q];
      f.quad(TILE, P(w, y, 0, -0.35), P(v, h, 0, -0.35), P(v, h, 0, deep + 0.45), P(w, y, 0, deep + 0.45), N);
      for (const [q0, q1] of [[0.16, -0.4], [deep + 0.5, deep - 0.06]]) { // coping of the gable, a little above the tiles
        f.quad(GREEN, P(w, y, 0.16, q0), P(v, h, 0.16, q0), P(v, h, 0.16, q1), P(w, y, 0.16, q1), N); f.quad(GREEN, P(w, y, 0.16, q0), P(v, h, 0.16, q0), P(v, h, 0, q0), P(w, y, 0, q0), [0, 0, 1]); f.quad(GREEN, P(w, y, 0.16, q1), P(v, h, 0.16, q1), P(v, h, 0, q1), P(w, y, 0, q1), [0, 0, -1]);
      }
    }
  }
  for (const x of [-5.1, -2.1, 0.8, 3.8]) for (const [y, h] of [[3.4, 1.9], [7.1, 2.35], [11.1, 2]]) win(x, 0.1, [0, 1], y, 1.35, h);
  for (const x of [-3.65, -0.6, 2.45]) win(x, 0.1, [0, 1], 15.1, 1.25, 1.6);
  for (const s of [-1, 1]) for (let y = B + 0.4; y < H - 0.3; y += 0.62) { strip(f, mid + s * 6.75, 0.1, 0, 1, 1.15, y, y + 0.05, 0.012, JOINT); strip(f, 27.4 - 0.55, -0.1, 0, 1, 1, Math.min(y, EAVE - 0.5), Math.min(y, EAVE - 0.5) + 0.05, 0.012, JOINT); }
  for (const x of [-4.9, -2.4, 0.1, 2.5, 4.2]) f.block(x + (x > 4 ? 0.3 : 0), 0.1, 0, 1, 0.1, H + 0.05, H + 0.5, 0.05, DARK); // wall anchors
  strip(f, mid + 0.35, 0.1, 0, 1, 0.08, 18.4, 21, 0.02, JOINT);
  p.limb([mid, 22, -0.15], [mid, 24.2, -0.15], 0.05, 0.03, IRON, 5); p.limb([mid - 0.7, 23.6, -0.15], [mid + 0.7, 23.6, -0.15], 0.03, 0.03, IRON, 4); f.tri(IRON, [mid + 0.2, 23.65, -0.15], [mid + 1, 23.65, -0.15], [mid + 0.75, 24.15, -0.15], [0, 0, 1]); f.tri(IRON, [mid + 0.2, 23.65, -0.15], [mid + 1, 23.65, -0.15], [mid + 0.75, 24.15, -0.15], [0, 0, -1]);
  for (const [e, x] of [[wr, 6.8], [wl, -7.9]]) for (let q = -21; q > -40; q -= 3) for (const y of [3.4, 7.1, 11.1]) win(x, q, e.n, y, 1.35, 1.95);
  for (const x of [-5.1, -2.1, 0.8, 3.8]) for (const y of [3.4, 7.1, 11.1]) win(x, deep, [0, -1], y, 1.35, 1.95);
  for (const q of [-18, -33]) f.chimney(mid, q, 21, 23.4, 1.1, 0.8, BRICK);

  // Clock tower with a copper lantern and the signal mast.
  const T = 27.4, box = rect(2.3, 9, -19, -11.1), tx = 5.65, tz = -15.05;
  f.walls(box, -drop, B, FOOT); f.walls(box, B, T, BRICK); f.band(box, T - 0.25, T, 0.12, BRICK); f.band(box, T, T + 0.12, 0.26, GREEN); f.quad(GREEN, ...box.map(([x, q]) => [x, T + 0.1, q]), UP);
  for (const e of edges(box)) {
    const [mx, mz] = at(e, e.len / 2), N = [e.n[0], 0, e.n[1]], [nx, nz] = e.n, P = (r, a, d) => [mx + nz * Math.cos(a) * r + nx * d, 24.2 + Math.sin(a) * r, mz - nx * Math.cos(a) * r + nz * d];
    for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, b = ((i + 1) * Math.PI) / 12; f.tri(WHITE, P(0, 0, 0.1), P(1.12, a, 0.1), P(1.12, b, 0.1), N); f.quad(DARK, P(1.12, a, 0.13), P(1.12, b, 0.13), P(1.28, b, 0.13), P(1.28, a, 0.13), N); f.quad(DARK, P(1.28, a, 0), P(1.28, b, 0), P(1.28, b, 0.13), P(1.28, a, 0.13), [nz * Math.cos(a), Math.sin(a), -nx * Math.cos(a)]); }
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; bar(f, DARK, P(0.82, a, 0.12), P(1.04, a, 0.12), i % 3 ? 0.07 : 0.12, N); }
    bar(f, DARK, P(0.12, 4.02, 0.14), P(0.62, 0.88, 0.14), 0.11, N); bar(f, DARK, P(0.15, 5.0, 0.15), P(0.95, 1.86, 0.15), 0.07, N);
    win(mx, mz, e.n, 20.4, 1, 1.1); for (const s of [-0.85, 0.85]) win(mx + nz * s, mz - nx * s, e.n, 17.4, 0.6, 1.5);
    for (const s of [-1, 1]) strip(f, mx + nz * s * (e.len / 2 - 0.55), mz - nx * s * (e.len / 2 - 0.55), ...e.n, 0.09, 14, T - 0.4, 0.02, JOINT);
  }
  const rail = p.grow(box, 0.1); for (const e of edges(rail)) { const N = [e.n[0], 0, e.n[1]]; for (const y of [0.55, 1.05]) bar(f, IRON, [e.a[0], T + y, e.a[1]], [e.b[0], T + y, e.b[1]], 0.05, N); for (let t = 0; t < e.len; t += 0.55) { const [x, q] = at(e, t); bar(f, IRON, [x, T, q], [x, T + 1.05, q], 0.035, N); } }
  p.lathe([[1.9, 0], [1.75, 0.5], [1.5, 0.75], [1.5, 2.3], [1.75, 2.45], [1.7, 2.6], [1.2, 3.1], [0.7, 3.5], [0.5, 4.1], [0.28, 4.5]], 8, GREEN, tx, T + 0.1, tz);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4, n = [Math.cos(a), Math.sin(a)], r = 1.5 * Math.cos(Math.PI / 8) + 0.01; f.quad(DARK, ...[[-0.3, 0.95], [0.3, 0.95], [0.3, 2.1], [-0.3, 2.1]].map(([u, y]) => [tx + n[0] * r + n[1] * u, T + 0.1 + y, tz + n[1] * r - n[0] * u]), [n[0], 0, n[1]]); }
  p.ball(0.55, GREEN, tx, T + 5, tz); const M = T + 5.4; p.limb([tx, M, tz], [tx, M + 7, tz], 0.13, 0.05, WHITE, 6); p.limb([tx - 4.6, M + 4, tz], [tx + 4.6, M + 4, tz], 0.07, 0.07, WHITE, 5);
  for (const s of [-1, 1]) { p.limb([tx + s * 4.5, M + 4, tz], [tx, M + 6.6, tz], 0.012, 0.012, C.dark, 3); for (const u of [4.4, 3.4, 2.6]) p.limb([tx + s * u, M + 4, tz], [tx + s * 3.1, T + 0.9, tz + (u - 3.4) * 2.5], 0.012, 0.012, C.dark, 3); }
}
