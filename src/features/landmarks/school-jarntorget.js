// Two brick landmarks. The navigation school on Kvarnberget (1859-62, tower and gable of 1914-16): dark red-brown brick on granite, a tower with
// clocks and a signal mast. The corner house on Järntorget: orange brick striped with grey stone, three corner bays under onion domes.
// Plans follow the map outlines; bays, windows and colours are read off photographs, heights scaled from the width of each front on
// the map; Järntorget 6 has its roof edges from the city's base map (23.4 m to the street, 19.8 m to the yard) and the rest by a photograph of 1925. Yards and backs are guesses. Signs are left out.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { strip } from './old-town.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), granite = (hex) => paint(hex, 'granite'), wood = (hex) => paint(hex, 'wood'), brick = (hex) => paint(hex, 'brick');
const UP = [0, 1, 0];

export default [
  { name: 'Navigationsskolan', at: [-270.2, -159.6], also: [[-264.6, -149.6]], origin: [-274.45, -162.2], heading: 238.1, door: [0, 1], build: school },
  { name: 'Järntorget 6', at: [-832, 858], origin: [-828, 865], heading: 0, door: [-10, -13], build: onions },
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

/** Corner house on Järntorget. Local axes are the map's: x east, z south; the square lies to the north. */
function onions(p, f, drop) {
  const BRICK = brick('#deb08a'), GREY = stone('#c6c2b8'), SLAB = stone('#6f655b'), DARK = brick('#82604f'), PIER = granite('#8b6c66'), SASH = wood('#8a4d46'), OAK = wood('#9a7d58'), ROOF = metal('#85828a'), RED = metal('#b0665a'), DOME = metal('#8d9fb4'), PIPE = metal('#a7adb4'), IRON = paint('#2c2b2d', 0), YELLOW = brick('#c9a573'), YARD = brick('#cdb48c'), MOSS = paint('#38503f', 0), WINE = paint('#6a2630', 0);
  const SHOP = 4.2, FLOOR = 3.93, SILL = [0, 1, 2, 3].map((i) => 5.25 + i * FLOOR), LEDGE = 16.15, EAVE = 20.8, TOP = 23.4, LOW = 19.8, RIDGE = TOP + 1.3; // LOW: eaves to the yard
  const A = [-26.7, 9.3], NWc = [-21.37, -8.34], N = [-0.49, -12.79], NE = [22.99, -6.71], E = [19.3, 9.2], ring = [A, NWc, N, NE, E, [7.7, 10.5], [9, 4.4], [-1.8, 1.8], [-11.7, 3.7], [-14.7, 13.2]];
  const all = edges(ring), [west, north, east, side] = all;
  for (const [i, e] of all.entries()) { const w = (y0, y1, hex) => f.quad(hex, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]); w(-drop, SHOP, i < 4 ? PIER : YARD); w(SHOP, i < 4 ? EAVE : LOW, i < 4 ? BRICK : YARD); }
  // Mansard towards the streets with a low red roof on top, which runs down to the eaves of the yard.
  const lip = p.grow(ring, 0.3), inner = p.grow(ring, -1.2), P = ([x, z], y) => [x, y, z], ridge = [0, 1, 2, 3, 4].map((i) => [(inner[i][0] + inner[9 - i][0]) / 2, (inner[i][1] + inner[9 - i][1]) / 2]);
  all.forEach((e, i) => { const k = (i + 1) % ring.length, y = i < 4 ? EAVE : LOW; f.quad(ROOF, P(lip[i], y), P(lip[k], y), P(ring[k], y), P(ring[i], y), [0, -1, 0]); });
  for (let i = 0; i < 4; i++) {
    const [a, b] = [9 - i, 8 - i], { n } = all[i];
    f.quad(ROOF, P(lip[i], EAVE), P(lip[i + 1], EAVE), P(inner[i + 1], TOP), P(inner[i], TOP), [n[0], 0.6, n[1]]);
    f.quad(RED, P(inner[i], TOP), P(inner[i + 1], TOP), P(ridge[i + 1], RIDGE), P(ridge[i], RIDGE), UP); f.quad(RED, P(lip[a], LOW), P(lip[b], LOW), P(ridge[i + 1], RIDGE), P(ridge[i], RIDGE), UP);
  }
  for (const [i, k, e, front] of [[0, 9, all[9], west], [4, 5, all[4], side]]) { // the fire walls against the neighbours, and their edge to the street
    const rim = [P(lip[i], LOW), P(lip[i], EAVE), P(inner[i], TOP), P(ridge[i], RIDGE)];
    for (let j = 0; j < 3; j++) f.tri(YARD, P(lip[k], LOW), rim[j], rim[j + 1], [e.n[0], 0, e.n[1]]);
    f.quad(YARD, P(ring[i], LOW), P(lip[i], LOW), P(lip[i], EAVE), P(ring[i], EAVE), [front.n[0], 0, front.n[1]]);
  }
  for (const [k, t] of [[0, 0.5], [1, 0.3], [1, 0.75], [2, 0.25], [2, 0.6], [3, 0.5]]) f.chimney(ridge[k][0] + (ridge[k + 1][0] - ridge[k][0]) * t, ridge[k][1] + (ridge[k + 1][1] - ridge[k][1]) * t + 1, TOP + 0.2, TOP + 2.7, 1.3, 0.7, BRICK);
  const o = { frame: SASH, fw: 0.07, out: 0.03, bar: SASH, bars: [1, 1], thick: 0.05, arch: 0.22, lit: 0.45, depth: 0.18 };

  /** One street front: windows centred at the distances `ts`, free of the corner bays between `t0` and `t1`. */
  const street = (e, t0, t1, ts, iron, doors, pipes, blinds = []) => {
    const X = (t) => at(e, t), n = e.n, W = [n[0], 0, n[1]], piers = [t0, ...ts, t1], w = 1.15, H = 2.2;
    const run = (y0, y1, d, hex) => { const m = X((t0 + t1) / 2); f.block(...m, ...n, t1 - t0 + 0.6, y0, y1, d, hex); };
    run(SHOP - 0.45, SHOP - 0.1, 0.12, GREY); run(SHOP - 0.1, SHOP + 0.08, 0.28, GREY); run(LEDGE, LEDGE + 0.12, 0.1, GREY); run(LEDGE + 0.12, LEDGE + 0.3, 0.2, DARK); run(EAVE - 0.55, EAVE - 0.4, 0.12, DARK); run(EAVE - 0.18, EAVE + 0.06, 0.42, GREY);
    for (let t = t0 + 0.2; t < t1; t += 0.45) f.block(...X(t), ...n, 0.2, EAVE - 0.4, EAVE - 0.18, 0.28, DARK);
    for (const [k, y] of SILL.entries()) {
      for (const [i, t] of ts.entries()) {
        const [x, z] = X(t), door = i === iron && k < 3; f.window(x, z, ...n, door ? y - 0.55 : y, w, door ? H + 0.55 : H, { ...o, bars: [1, door ? 2 : 1] });
        if (!door) { f.block(x, z, ...n, w + 0.22, y - 0.22, y - 0.05, 0.1, SLAB); f.block(x, z, ...n, w, y - 0.38, y - 0.22, 0.04, SLAB); }
        f.block(x, z, ...n, 0.3, y + H + 0.06, y + H + 0.36, 0.1, SLAB); for (const s of [-1, 1]) f.block(x + n[1] * s * 0.42, z - n[0] * s * 0.42, ...n, 0.4, y + H - 0.02, y + H + 0.1, 0.045, SLAB); // keystone and hood over the arch
      }
      // Grey courses between the windows, each with a dark stone in the middle; dark panels on the top floor.
      for (let i = 0; i + 1 < piers.length; i++) {
        const a = piers[i] + (i ? w / 2 + 0.09 : 0), b = piers[i + 1] - (i + 2 < piers.length ? w / 2 + 0.09 : 0), l = b - a, [x, z] = X((a + b) / 2);
        if (l < 0.25) continue;
        for (const v of [0.1, 1.6]) { strip(f, x, z, ...n, l, y + v, y + v + 0.17, 0.02, GREY); if (l > 0.8) strip(f, x, z, ...n, Math.min(0.6, l * 0.5), y + v + 0.03, y + v + 0.14, 0.045, SLAB); }
        if (k === 3 && l > 0.9) strip(f, x, z, ...n, 0.62, y + 0.33, y + 1.55, 0.035, DARK);
      }
      if (k < 2) { // chequered course under the next floor
        const y0 = y + H + 0.62; strip(f, ...X((t0 + t1) / 2), ...n, t1 - t0, y0, y0 + 0.2, 0.015, GREY);
        for (let t = t0 + 0.15; t < t1; t += 0.36) { const [x, z] = X(t); f.quad(SLAB, ...[[-0.08, 0.05], [0.08, 0.05], [0.08, 0.15], [-0.08, 0.15]].map(([u, v]) => [x + n[1] * u + n[0] * 0.03, y0 + v, z - n[0] * u + n[1] * 0.03]), W); }
      }
    }
    // Iron balconies one above the other.
    if (iron >= 0) for (const y of SILL.slice(0, 3)) balcony(f, ...X(ts[iron]), n, y - 0.6, 1.5, 1.05, GREY, IRON, SLAB);
    // Shops: wide panes in timber between red granite piers.
    for (const [i, t] of ts.entries()) { const [x, z] = X(t); if (doors.includes(i)) f.window(x, z, ...n, 0.05, 1.45, 3.3, { ...o, arch: false, glass: OAK, bar: OAK, frame: SLAB, fw: 0.12, bars: [1, 0], panes: true }); else f.window(x, z, ...n, 0.6, Math.min(1.8, (t1 - t0) / ts.length - 0.55), 2.8, { ...o, arch: false, frame: OAK, bar: OAK, bars: [0, 0], fw: 0.09, out: 0.05, lit: 0.95, depth: 0.2 }); }
    f.block(...X((t0 + t1) / 2), ...n, t1 - t0 + 0.4, -drop, 0.32, 0.07, GREY);
    // Awnings: a sloping cloth, its two cheeks and a short valance.
    for (const [a, b, hex] of blinds) {
      const p0 = X(ts[a] - 1), p1 = X(ts[b] + 1), y1 = 3.6, y0 = 2.9, d = 1.35, O = (q, y, k) => [q[0] + n[0] * k, y, q[1] + n[1] * k], S = [n[1], 0, -n[0]];
      for (const s of [1, -1]) { f.quad(hex, O(p0, y1, 0.06), O(p1, y1, 0.06), O(p1, y0, d), O(p0, y0, d), [n[0] * s, 1.6 * s, n[1] * s]); f.quad(hex, O(p0, y0, d), O(p1, y0, d), O(p1, y0 - 0.26, d), O(p0, y0 - 0.26, d), [n[0] * s, 0, n[1] * s]); for (const q of [p0, p1]) f.tri(hex, O(q, y1, 0.06), O(q, y0, d), O(q, y0, 0.06), S.map((v) => v * s)); }
    }
    // Gabled dormers over every second window.
    for (const [i, t] of ts.entries()) if (i % 2) { const [x, z] = X(t); f.dormer(x + n[0] * 0.12, z + n[1] * 0.12, ...n, EAVE + 0.2, 1.35, 1.35, 1.5, ROOF, ROOF, { sill: 0.12, trim: 0.3, rise: 1.15, bar: SASH, frame: ROOF, bars: [2, 1] }); }
    for (const t of pipes) f.drain(e, t, -drop, EAVE - 0.15, { out: 0.1, hex: PIPE });
  };
  const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
  // North-west front, seen from the square: six bays with the balconies in the fourth from the middle bay. North-east front: eight, balconies fourth from its outer corner.
  const nw = spread(2.1, north.len - 2.2, 6), ne = spread(2.2, east.len - 2.1, 8);
  street(north, 2.1, north.len - 2.2, nw, 2, [4], [2.25, (nw[4] + nw[5]) / 2], [[0, 1, MOSS]]);
  street(east, 2.2, east.len - 2.1, ne, 4, [4, 6], [(ne[0] + ne[1]) / 2, east.len - 2.25], [[0, 1, WINE], [5, 5, WINE], [7, 7, MOSS]]);
  street(west, 0, west.len - 2.1, spread(0, west.len - 2.1, 6), 3, [2], [0.2, west.len - 2.25]); street(side, 2.1, side.len, spread(2.1, side.len, 5), 2, [2], [2.25, side.len - 0.2]);
  for (const e of all.slice(5, 9)) for (const y of [1.2, ...SILL]) f.row(e, Math.max(1, Math.round(e.len / 3)), y, 1.05, 1.8, { ...o, arch: false, depth: 0 });

  /** Corner bay with its dome. The outer two are angular from the first floor up; the middle one is round above a pair of columns. */
  const bay = ([cx, cz], a, b, middle) => {
    const l = Math.hypot(a.n[0] + b.n[0], a.n[1] + b.n[1]), n = [(a.n[0] + b.n[0]) / l, (a.n[1] + b.n[1]) / l], k = middle ? 1.05 : 1.25, x = cx - n[0] * k, z = cz - n[1] * k, sides = middle ? 12 : 8, R = middle ? 2.25 : 2.1, low = round(x, z, n, R - 0.28, sides), up = round(x, z, n, R, sides), shaft = middle ? round(x, z, n, 1.45, 12) : low;
    const flare = (y0, y1, r0, r1, hex) => p.walls(round(x, z, n, r0, sides), y0, y1, hex, round(x, z, n, r1, sides)), FOOT = 8.4, CROWN = 24.1;
    const faces = (r, fn) => { for (const e of edges(r)) { const q = e.n[0] * n[0] + e.n[1] * n[1]; if (q > (middle ? 0.4 : 0.5)) fn(e, ...at(e, e.len / 2)); } };
    // Ground floor: a door set back under the bay.
    const door = round(x, z, n, middle ? 1.35 : 1.5, 8); f.walls(door, -drop, SHOP - 0.4, PIER); faces(door, (e, mx, mz) => { const q = e.n[0] * n[0] + e.n[1] * n[1]; if (q > 0.95) f.window(mx, mz, ...e.n, 0.08, 0.95, 2.75, { ...o, arch: false, glass: OAK, bar: OAK, frame: SLAB, fw: 0.08, bars: [1, 0], panes: true }); });
    flare(SHOP - 0.75, SHOP - 0.15, middle ? 1.35 : 1.5, R - 0.1, GREY); flare(SHOP - 0.15, SHOP + 0.1, R - 0.05, R - 0.05, GREY); f.quad(GREY, ...[0, 1, 2, 3].map((i) => { const q = round(x, z, n, R - 0.05, 4)[i]; return [q[0], SHOP + 0.1, q[1]]; }), UP);
    f.walls(shaft, SHOP, FOOT - 0.3, BRICK);
    if (middle) for (const s of [-0.62, 0.62]) { const a1 = Math.atan2(n[1], n[0]) + s, px = x + Math.cos(a1) * 1.85, pz = z + Math.sin(a1) * 1.85; for (let i = 0; i < 6; i++) p.cyl(i % 2 ? 0.24 : 0.21, i % 2 ? 0.24 : 0.21, 0.52, 10, i % 2 ? GREY : YELLOW, px, SHOP + 0.4 + i * 0.52, pz); p.cyl(0.42, 0.24, 0.35, 10, GREY, px, SHOP + 3.42, pz); }
    flare(FOOT - 0.75, FOOT - 0.1, R - 0.55, R + 0.22, GREY); flare(FOOT - 0.1, FOOT + 0.1, R + 0.22, R + 0.22, GREY); flare(FOOT + 0.1, FOOT + 0.2, R + 0.22, R, GREY);
    f.walls(up, FOOT, CROWN, BRICK);
    faces(shaft, (e, mx, mz) => { const q = e.n[0] * n[0] + e.n[1] * n[1]; if (!middle || q > 0.95) f.window(mx, mz, ...e.n, SILL[0], middle ? 0.62 : 0.8, 2.15, { ...o, arch: 0.18, bars: [middle ? 0 : 1, 1] }); });
    const wide = middle ? 0.72 : 0.9; for (const y of [...SILL.slice(1), EAVE + 0.35]) faces(up, (e, mx, mz) => { f.window(mx, mz, ...e.n, y, wide, 2.15, { ...o, arch: 0.2, bars: [1, 1], lit: 0.6 }); f.block(mx, mz, ...e.n, wide + 0.12, y - 0.2, y - 0.05, 0.08, SLAB); });
    for (const y of SILL.slice(1)) for (const v of [-0.38, 2.45]) f.band(up, y + v, y + v + 0.15, 0.025, GREY);
    f.band(up, LEDGE, LEDGE + 0.3, 0.14, GREY); f.band(up, EAVE - 0.2, EAVE + 0.06, 0.3, GREY); f.band(up, CROWN - 0.3, CROWN - 0.1, 0.18, DARK); flare(CROWN - 0.1, CROWN + 0.12, R + 0.12, R + 0.5, DOME); flare(CROWN + 0.12, CROWN + 0.32, R + 0.5, 1.5, DOME);
    p.lathe([[1.5, 0], [1.72, 0.25], [1.85, 0.7], [1.78, 1.15], [1.45, 1.65], [0.95, 2.1], [0.55, 2.45], [0.42, 2.75], [0.5, 2.85], [0.12, 3]], 16, DOME, x, CROWN + 0.25, z);
    p.ball(0.24, DOME, x, CROWN + 3.75, z); p.limb([x, CROWN + 3, z], [x, CROWN + 5.6, z], 0.05, 0.02, DOME, 5);
    for (let i = 0; i < 4; i++) { const a1 = Math.atan2(n[1], n[0]) + (i * Math.PI) / 2, r = 1.86; p.cyl(0.34, 0.34, 0.3, 8, ROOF, x + Math.cos(a1) * r * 0.9, CROWN + 0.95, z + Math.sin(a1) * r * 0.9); }
  };
  bay(NWc, west, north, false); bay(N, north, east, true); bay(NE, east, side, false);
}
