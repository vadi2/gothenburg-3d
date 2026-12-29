// Sankt Matteus kapell on Västra kyrkogården (Yngve Rasmussen, 1908), something of a stave church, and its bell tower of 1956 up the slope.
// Plans and eaves by the city's roof outlines, heights above them measured in photos. Facts: docs/reference/majorna-churches.md
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const SHINGLE = paint('#40393a', 'lap'), ETERNIT = paint('#55585a', 'slate'), VERDIGRIS = paint('#8fbfa8', 'copper'), GREEN = paint('#86ab98', 'wood');
const PORTAL = paint('#a87a72', 'wood'), CARVED = paint('#94655d', 'wood'), IRON = paint('#2f3336', 'steel'), LANTERN = paint('#d8d2bd', 'steel');
const TIMBER = paint('#3d2e27', 'wood'), SPIRE = paint('#5f5248', 'lap');

export default [
  { name: 'Sankt Matteus kapell', at: [-2925.3, 2811.8], origin: [-2925.3, 2811.8], heading: 188.9, door: [0, 13], hall: true, build: chapel },
  { name: 'Bell tower of Sankt Matteus', at: [-2945.9, 2871.4], origin: [-2945.9, 2871.4], heading: -12, door: [0, 2.6], gates: false, build: bells },
];

/** A cross with a ring round its middle, as on both gables and the bell tower. */
function ringCross(p, f, x, y, z, hex, k = 1) {
  p.box(0.3 * k, 0.5 * k, 0.3 * k, hex, x, y + 0.2 * k, z); p.box(0.17 * k, 1.7 * k, 0.17 * k, hex, x, y + 1.1 * k, z); p.box(1.35 * k, 0.17 * k, 0.17 * k, hex, x, y + 1.3 * k, z);
  const n = 12, at = (i, r) => [x + Math.cos((i / n) * Math.PI * 2) * r * k, y + 1.3 * k + Math.sin((i / n) * Math.PI * 2) * r * k];
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const [ax, ay] = at(i, 0.36), [bx, by] = at(i + 1, 0.36), [cx, cy] = at(i + 1, 0.5), [dx, dy] = at(i, 0.5), d = z + s * 0.06 * k;
    f.quad(hex, [ax, ay, d], [bx, by, d], [cx, cy, d], [dx, dy, d], [0, 0, s]);
  }
}

function chapel(p, f, drop) {
  const SILL = 1.35, B = 7.3, FRONT = 9.8, W = 4.15, LOW = 4.8, NAVE = 3.75, MEET = 7.1, EAVE = 7.6, RIDGE = 13.3, over = 0.4;
  const lancet = { arch: true, frame: GREEN, fw: 0.06, bars: [1, 6], bar: IRON, thick: 0.015, lit: 1, sill: 0 }, small = { ...lancet, bars: [1, 2] };
  // Walls of shingles on a foot of rough granite; the middle of the front stands out.
  const plan = [[-B, B], [-W, B], [-W, FRONT], [W, FRONT], [W, B], [B, B], [B, -B], [-B, -B]];
  f.band(plan, -drop, SILL - 0.25, 0.12, C.rubble); f.walls(plan, SILL - 0.25, LOW, SHINGLE); f.band(plan, LOW - 0.95, LOW - 0.8, 0.06, SHINGLE); f.band(plan, LOW - 0.15, LOW, 0.3, IRON);
  for (const e of edges(plan)) {
    if (e.n[1] < -0.9) continue; // the south gable has had none since 1917
    const n = e.len > 10 ? 5 : e.len > 8 ? 0 : 1;
    for (let i = 0; i < n; i++) for (const s of [-0.38, 0.38]) { if (e.len < 2.6) continue; const t = ((i + 0.5) / n) * e.len + s, k = t / e.len; f.window(e.a[0] + (e.b[0] - e.a[0]) * k, e.a[1] + (e.b[1] - e.a[1]) * k, ...e.n, 3.35, 0.5, 1, small); }
  }
  for (const s of [-1, 1]) for (const q of [0, 0.72]) f.window(s * (2.75 + q), FRONT, 0, 1, 3.35, 0.5, 1, small);

  // The low roofs round the nave: along both sides, hipped at the corners, and a hipped one over the front.
  const k = (MEET - LOW) / (B - NAVE), o = B + over, y = LOW - over * k, corner = B - NAVE, up = [0, 1, 0];
  for (const s of [-1, 1]) {
    f.quad(ETERNIT, [s * o, y, o], [s * o, y, -o], [s * NAVE, MEET, -B + corner], [s * NAVE, MEET, B - corner], up);
    f.tri(ETERNIT, [s * o, y, o], [s * NAVE, y, o], [s * NAVE, MEET, B - corner], up);
    f.tri(ETERNIT, [s * o, y, -o], [s * NAVE, y, -o], [s * NAVE, MEET, -B + corner], up);
    f.tri(ETERNIT, [s * (W + over), y, FRONT + over], [s * NAVE, MEET, B], [s * (W + over), y, B], [s, 0.3, 0]);
    f.quad(IRON, [s * o, y - 0.01, o], [s * o, y - 0.01, -o], [s * B, y - 0.01, -o], [s * B, y - 0.01, o], [0, -1, 0]);
  }
  f.quad(ETERNIT, [-W - over, y, FRONT + over], [W + over, y, FRONT + over], [NAVE, MEET, B], [-NAVE, MEET, B], up);
  f.quad(IRON, [-W - over, y - 0.01, FRONT + over], [W + over, y - 0.01, FRONT + over], [W + over, y - 0.01, FRONT], [-W - over, y - 0.01, FRONT], [0, -1, 0]);

  // Nave: steep, with a gable of shingles at both ends and five lancets in the northern one.
  const nave = rect(-NAVE, NAVE, -B, B);
  f.walls(nave, LOW - 0.2, EAVE, SHINGLE); f.hip(-NAVE, NAVE, -B, B, EAVE, RIDGE, ETERNIT, { over: 0.5, end: 0, wall: SHINGLE });
  for (const s of [-1, 1]) f.quad(IRON, [s * (NAVE + 0.55), EAVE - 0.01, B + 0.5], [s * (NAVE + 0.55), EAVE - 0.01, -B - 0.5], [s * NAVE, EAVE - 0.01, -B - 0.5], [s * NAVE, EAVE - 0.01, B + 0.5], [0, -1, 0]);
  verge(p, f, 0, B + 0.5, 0, 1, NAVE + 0.5, EAVE, RIDGE); verge(p, f, 0, -B - 0.5, 0, -1, NAVE + 0.5, EAVE, RIDGE);
  f.block(0, B, 0, 1, NAVE * 2, MEET + 0.05, MEET + 0.2, 0.1, SHINGLE);
  for (const [x, h] of [[-1.6, 1.9], [-0.85, 3], [0, 4], [0.85, 3], [1.6, 1.9]]) f.window(x, B, 0, 1, MEET + 0.35, x ? 0.52 : 0.6, h, lancet);
  ringCross(p, f, 0, RIDGE, B + 0.3, VERDIGRIS); ringCross(p, f, 0, RIDGE, -B - 0.3, VERDIGRIS);

  // The arms, each with a gable of its own over the low roof.
  const Z = -1.2, HALF = 3.2, ARM = 6.7, FOOT = 5.4, TOP = 10.3;
  for (const s of [-1, 1]) {
    const r = s < 0 ? rect(-ARM, 0, Z - HALF, Z + HALF) : rect(0, ARM, Z - HALF, Z + HALF);
    f.walls(r, LOW - 0.4, FOOT, SHINGLE);
    for (const t of [-1, 1]) for (const [hex, d, way] of [[ETERNIT, 0, 1], [IRON, 0.02, -1]]) f.quad(hex, [s * (ARM + 0.4), FOOT - 0.5 - d, Z + t * (HALF + 0.33)], [0, FOOT - 0.5 - d, Z + t * (HALF + 0.33)], [0, TOP - d, Z], [s * (ARM + 0.4), TOP - d, Z], [0, way, 0]); // and its underside
    f.tri(SHINGLE, [s * ARM, FOOT - 0.4, Z - HALF], [s * ARM, FOOT - 0.4, Z + HALF], [s * ARM, TOP - 0.1, Z], [s, 0, 0]);
    verge(p, f, s * (ARM + 0.4), Z, s, 0, HALF + 0.33, FOOT - 0.5, TOP);
    for (const [d, h] of [[-0.75, 1.7], [0, 2.4], [0.75, 1.7]]) f.window(s * ARM, Z + d, s, 0, FOOT + 0.6, 0.46, h, lancet);
  }

  // The portal, all painted red: a steep gable over two round-headed doors.
  const P = FRONT + 0.7, HW = 2.05, PE = 5.1, PT = 7.9;
  f.walls(rect(-HW, HW, FRONT - 0.5, P), 0.2, PE, PORTAL); f.tri(PORTAL, [-HW, PE, P], [HW, PE, P], [0, PT - 0.15, P], [0, 0, 1]);
  f.tri(CARVED, [-1.35, PE + 0.25, P + 0.03], [1.35, PE + 0.25, P + 0.03], [0, PT - 0.75, P + 0.03], [0, 0, 1]);
  f.block(0, P, 0, 1, 3.3, PE - 0.32, PE + 0.05, 0.05, PORTAL); f.block(0, P, 0, 1, 2.9, PE - 0.24, PE - 0.04, 0.06, IRON);
  for (const s of [-1, 1]) {
    for (const [hex, d, way] of [[ETERNIT, 0, 1], [PORTAL, 0.02, -1]]) f.quad(hex, [0, PT - d, P + 0.35], [0, PT - d, NAVE], [s * (HW + 0.35), PE - 0.48 - d, NAVE], [s * (HW + 0.35), PE - 0.48 - d, P + 0.35], [0, way, 0]);
    f.block(s * 1.75, P, 0, 1, 0.5, SILL, PE - 0.32, 0.14, PORTAL);
    f.window(s * 0.72, P, 0, 1, SILL, 1.2, 3.1, { arch: true, glass: paint('#ad8078', 'wood'), frame: CARVED, fw: 0.1, out: 0.06, bars: [0, 0], bar: CARVED, hood: 0 });
    f.block(s * 0.72, P, 0, 1, 1.16, SILL + 0.02, SILL + 0.85, 0.05, IRON); f.block(s * 0.72, P, 0, 1, 1.1, SILL + 2.1, SILL + 2.18, 0.07, IRON);
    p.disc(0.26, CARVED, s * 0.72, SILL + 2.6, P, 0, 1, 0.05);
  }
  verge(p, f, 0, P + 0.35, 0, 1, HW + 0.35, PE - 0.48, PT);
  // Granite steps between two blocks, each with a lantern on a pole.
  p.steps(0, P + 0.15, 0, 1, 4.3, SILL, 2.9);
  for (const s of [-1, 1]) {
    p.box(0.75, SILL + drop, 0.75, C.rubble, s * 2.55, (SILL - drop) / 2 + 0.15, P + 1.35);
    p.cyl(0.05, 0.06, 3, 6, IRON, s * 2.55, SILL + 1.6, P + 1.35); p.cyl(0.2, 0.15, 0.5, 6, LANTERN, s * 2.55, SILL + 3.3, P + 1.35); p.cyl(0.05, 0.25, 0.2, 6, IRON, s * 2.55, SILL + 3.65, P + 1.35);
  }
}

/** The copper on both edges of a gable whose tip is at (x, `top`, z); `half` = how far out, `low` = how high its feet are. */
function verge(p, f, x, z, nx, nz, half, low, top) {
  const P = (u, y, d) => [x + nz * u + nx * d, y, z - nx * u + nz * d], T = 0.32;
  for (const s of [-1, 1]) {
    f.quad(VERDIGRIS, P(s * half, low - T, 0.06), P(s * half, low + 0.06, 0.06), P(0, top + 0.06, 0.06), P(0, top - T, 0.06), [nx, 0, nz]);
    f.quad(VERDIGRIS, P(s * half, low + 0.06, 0.06), P(0, top + 0.06, 0.06), P(0, top + 0.06, -0.14), P(s * half, low + 0.06, -0.14), [0, 1, 0]);
    f.quad(VERDIGRIS, P(s * half, low - T, 0.06), P(0, top - T, 0.06), P(0, top - T, -0.1), P(s * half, low - T, -0.1), [0, -1, 0]);
  }
}

/** A foot of boulders, a storey of crossed timbers with the bell in it, and a thin spire of shingles. */
function bells(p, f, drop) {
  const FOOT = 3.1, EAVE = 5.5, half = (r) => rect(-r, r, -r, r);
  const batter = (low, high, y0, y1, hex) => { const a = half(low), b = half(high); edges(a).forEach((e, i) => { const j = (i + 1) % 4; f.quad(hex, [a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], [e.n[0], (low - high) / (y1 - y0), e.n[1]]); }); };
  f.walls(half(2.15), -drop, 0, C.rubble); batter(2.15, 1.85, 0, FOOT, C.rubble); f.quad(C.granite, ...half(1.85).map(([x, z]) => [x, FOOT, z]), [0, 1, 0]);
  for (const e of edges(half(2))) if (Math.abs(e.n[0]) > 0.9) f.window((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, 1.6, 0.45, 0.9, { arch: true, frame: C.granite, fw: 0.1, bars: [0, 0], lit: 0, sill: 0 });
  for (const x of [-1.65, 1.65]) for (const z of [-1.65, 1.65]) p.box(0.28, EAVE - FOOT, 0.28, TIMBER, x, (FOOT + EAVE) / 2, z);
  for (const e of edges(half(1.65))) {
    const [x, z] = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], [nx, nz] = e.n, h = 1.55, y0 = FOOT + 0.1, y1 = EAVE - 0.15, P = (u, y, d) => [x + nz * u + nx * d, y, z - nx * u + nz * d];
    for (const y of [FOOT + 0.02, EAVE - 0.22]) for (const s of [-1, 1]) f.block(x - (s < 0 ? nx * 0.1 : 0), z - (s < 0 ? nz * 0.1 : 0), s * nx, s * nz, 3.3, y, y + 0.2, 0.1, TIMBER);
    // Slanting timbers both ways, seen from outside and from inside.
    for (const lean of [-1, 1]) for (let i = -2; i <= 3; i++) {
      const w = 0.17, at = (v) => lean * (i * 0.82 - 0.41 - (y1 - y0) / 2 + v), cut = (u) => Math.max(-h, Math.min(h, u)), a = [at(0), at(w * 1.4)], b = [at(y1 - y0), at(y1 - y0 + w * 1.4)];
      if (Math.max(...a, ...b) < -h || Math.min(...a, ...b) > h) continue;
      const foot = (u, v) => { const c = cut(u); return [c, v + Math.abs(c - u) * (v === y0 ? 1 : -1)]; };
      const [q0, q1, q2, q3] = [foot(a[0], y0), foot(a[1], y0), foot(b[1], y1), foot(b[0], y1)];
      for (const s of [-1, 1]) f.quad(TIMBER, P(...q0, s * 0.05 + lean * 0.02), P(...q1, s * 0.05 + lean * 0.02), P(...q2, s * 0.05 + lean * 0.02), P(...q3, s * 0.05 + lean * 0.02), [nx * s, 0, nz * s]);
    }
  }
  p.lathe([[0.62, 0], [0.5, 0.2], [0.42, 0.7], [0.3, 0.95], [0.02, 1]], 12, C.bronzeDark, 0, FOOT + 0.7, 0); p.box(0.16, 0.9, 0.16, TIMBER, 0, EAVE - 0.35, 0);
  batter(2.25, 0.72, EAVE - 0.05, EAVE + 1, ETERNIT); f.quad(TIMBER, ...half(2.25).map(([x, z]) => [x, EAVE - 0.06, z]), [0, -1, 0]);
  batter(0.72, 0.2, EAVE + 0.95, 14.2, SPIRE); f.quad(C.gold, ...half(0.2).map(([x, z]) => [x, 14.2, z]), [0, 1, 0]);
  p.ball(0.2, C.gold, 0, 14.4, 0); ringCross(p, f, 0, 14.5, 0, C.gold, 0.8);
}
