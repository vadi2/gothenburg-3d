// The travel centre at Stenpiren (Sweco): a glass hall under a folded roof whose corners run out in long points.
// Known: the walls' outline is map data and the roof's edge is drawn on the architect's site plan (docs/reference/stenpiren.md).
// Heights are measured in photos with the glass (5.9 m) as the yardstick, within half a metre or so. The furniture is interpreted.
import { LETTERS } from './eriksberg-crane.js';

/** The signs of rusty steel, x, z, and what stands by the quay's northern edge and east of the hall: read off the aerial photos of 2021 and 2025. */
export const SIGNS = [[-570.5, 90], [-555, 94.6], [-537.6, 99.3], [-521, 104], [-503.1, 109.2], [-484.3, 114], [-468, 118.5]];
const POLES = [[-582.8, 75.5], [-577.2, 76.7], [-571.2, 78.6]], PILLAR = [-525, 118], MAST = [-595, 82.3];
/** The pier's edge towards the west dock, x, z from its western corner. Its face carries on the bands of the floor above, whose formula is in core/pier-paving.js. */
const DOCK = [[-613, 91.8], [-582.3, 100.3]], BAND = 0.4, OUT = 0.15, dice = (x, y) => { const v = Math.sin((((x % 289) + 289) % 289) * 12.99 + y * 78.23) * 437.58; return v - Math.floor(v); };

/** Surface in lamplight: glows a little after dark without mirroring the sky. */
const warm = (hex, glow) => ({ hex, g: 0.001, glow });
// Counter-clockwise from the corner by the pier: A = east, B = north, C = west, D = south.
const WALL = [[-536.2, -113.3], [-576, -101.6], [-578.7, -111.6], [-555.2, -133.6]];
const EDGE = [[-531.1, -111.5, 7.4], [-578.4, -98.1, 6.9], [-580.9, -110.6, 6.8], [-554.5, -142.2, 8.1]];
const PEAK = [-555.4, -118.6, 8.5], H = 5.9, LIP = 0.16;
const TRUNK = [-557.2, -115.6], VAULT = 6.7; // the wooden pillar in the middle, and the ceiling where they meet

const METAL = '#dfe1df', ROOF = '#7d8385', SEAM = '#6b7173', PANEL = { hex: '#2a3450', g: 0.35, lit: 0 }, FRAME = '#3a4144', STONE = '#85847f', DARK = '#2b2e30';
const WOOD = warm('#c4aa8a', 0.1), GAP = warm('#7a6550', 0.03), INNER = warm('#c2a582', 0.28), INNER_GAP = warm('#7f6850', 0.12);
const FLOOR = warm('#aaa69d', 0.22), PALE = warm('#d9d6cd', 0.3), LAMP = { hex: '#fbf6e6', g: 0.05, glow: 1.25 }, SIGN = { hex: '#f1f2ee', g: 0.05, glow: 1.1 };
const CORTEN = ['#614733', '#6c503a'], TUB = '#9c7a52', BOX = ['#35502a', '#3f5d30'], CLOTH = '#c9b594';

const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const next = (list, i) => list[(i + 1) % list.length];
const down = (p, d) => [p[0], p[1], p[2] - d];

export function stenpiren(s, ring, ground, extra, clear) {
  if (!ring) return;
  s.finish([METAL], 0.4); s.finish([ROOF, SEAM, FRAME], 0.5); s.photo([STONE], 'rock'); s.finish(CORTEN, 0.85);
  s.at(0, 0, 0); clear.at(0, 0, 0);

  // ---- roof: four planes that meet in the middle
  const inset = s.offset(EDGE.map(([e, n]) => [e, n]), -0.85).map(([e, n], i) => [e, n, EDGE[i][2] - 0.75]); // where the wood below begins
  const slats = (a, b, c, d, step, wood, gap) => { // boards with gaps from wall a-b out to edge d-c, seen from below
    const n = Math.max(4, Math.round(dist(a, b) / step));
    for (let j = 0; j < n; j++) {
      const t = [j / n, (j + 0.72) / n, (j + 1) / n];
      for (const q of [0, 1]) { const p = [mix(a, b, t[q]), mix(a, b, t[q + 1]), mix(d, c, t[q + 1]), mix(d, c, t[q])]; s.quad(p[0], p[1], p[2], p[3], q ? gap : wood); }
    }
  };
  for (let i = 0; i < 4; i++) {
    const a = EDGE[i], b = next(EDGE, i), l = dist(a, b);
    s.tri(a, b, PEAK, ROOF);
    s.quad(down(a, LIP), down(b, LIP), b, a, METAL);
    // The white border that slopes in under the edge, in sheets.
    const n = Math.round(l / 3.6), wa = [...WALL[i], H], wb = [...next(WALL, i), H], ia = inset[i], ib = next(inset, i);
    for (let j = 0; j < n; j++) {
      const p = [mix(down(a, LIP), down(b, LIP), j / n), mix(down(a, LIP), down(b, LIP), (j + 1) / n), mix(ia, ib, (j + 1) / n), mix(ia, ib, j / n)];
      s.quad(p[3], p[2], p[1], p[0], METAL);
      if (j) { const q = mix(p[0], p[1], 0.012), r = mix(p[3], p[2], 0.012); s.quad(down(p[3], 0.012), down(r, 0.012), down(q, 0.012), down(p[0], 0.012), SEAM); }
    }
    slats(wa, wb, ib, ia, 0.34, WOOD, GAP);
    // Downlights in the wood.
    for (let u = 2.5, m = Math.max(1, Math.round(l / 5)), k = 0; k < m; k++, u += 5) {
      const t = (k + 0.5) / m, p = mix(mix(wa, wb, t), mix(ia, ib, t), 0.5), r = 0.11;
      s.quad([p[0] - r, p[1] + r, p[2] - 0.03], [p[0] + r, p[1] + r, p[2] - 0.03], [p[0] + r, p[1] - r, p[2] - 0.03], [p[0] - r, p[1] - r, p[2] - 0.03], LAMP);
    }
    // Solar panels in rows on the three large planes, shorter towards the middle.
    if (l < 20) continue;
    for (let k = 0; k < 6; k++) {
      const t0 = 0.13 + k * 0.125, t1 = t0 + 0.085, A = [mix(a, PEAK, t0), mix(b, PEAK, t0)], B = [mix(a, PEAK, t1), mix(b, PEAK, t1)], w = dist(...B), m = Math.floor((w * 0.86) / 1.7);
      const at = (P, t) => { const p = mix(...P, t); p[2] += 0.12; return p; };
      for (let j = 0; j < m; j++) { const u0 = 0.5 + ((j - m / 2) * 1.7) / w, u1 = u0 + 1.62 / w; s.quad(at(A, u0), at(A, u1), at(B, u1), at(B, u0), PANEL); }
    }
  }
  // Lines of light along the folds, from the pillar out to the points.
  for (const i of [0, 3, 1]) {
    const c = [...WALL[i], H], tip = inset[i], strip = (p, q, k) => {
      const l = dist(p, q), x = (-(q[1] - p[1]) / l) * 0.05, y = ((q[0] - p[0]) / l) * 0.05, o = (r, d) => [r[0] + d * x, r[1] + d * y, r[2] - 0.035];
      s.quad(o(p, 1), o(q, 1), o(q, -1), o(p, -1), k, true);
    };
    strip(c, tip, LAMP); strip([...TRUNK, VAULT], c, LAMP);
  }
  s.at(PEAK[0], PEAK[1], -0.6);
  s.loft([[[[-1.3, -1.1], [1.3, -1.1], [1.3, 1.1], [-1.3, 1.1]], PEAK[2] - 0.5], [[[-0.9, -0.75], [0.9, -0.75], [0.9, 0.75], [-0.9, 0.75]], PEAK[2] + 1.2]], SEAM, DARK);

  // ---- walls
  s.at(0, 0, 0);
  s.prism(WALL, -1.5, 0.06, DARK, FLOOR);
  for (let i = 0; i < 4; i++) {
    const a = WALL[i], b = next(WALL, i), l = dist(a, b), stone = i === 0;
    s.along(a, b); clear.along(a, b);
    // Granite from 5.5 m past the tram stop's corner almost to the northern one.
    const from = -l / 2, g0 = stone ? from + 5.5 : l / 2, g1 = l / 2 - 1.4;
    const glazed = stone ? [[from, g0], [g1, l / 2]] : [[from, l / 2]];
    for (const [u0, u1] of glazed) {
      clear.quad([u0, 0, 0.1], [u1, 0, 0.1], [u1, 0, H], [u0, 0, H], '#e6efef');
      const n = Math.max(1, Math.round((u1 - u0) / 1.42));
      for (let j = 0; j <= n; j++) { const u = u0 + ((u1 - u0) * j) / n; s.box(u - 0.035, u + 0.035, -0.09, 0.1, 0.05, H, FRAME); }
      for (const y of [0.09, 2.85, H - 0.06]) s.box(u0, u1, -0.07, 0.08, y - 0.045, y + 0.045, FRAME);
      for (let u = u0 + 2.8; u < u1 - 1.5; u += 5.68) s.beam([u, 0.75, 0], [u, 0.75, H + 0.2], 0.14, 0.14, PALE, 10, true);
      if (u1 - u0 > 20) for (const u of [u0 + 2.8, u1 - 8.5]) for (const d of [0, 1]) s.beam([u, 0.72, d ? H : 0.1], [u + 5.68, 0.72, d ? 0.1 : H], 0.02, 0.02, PALE, 4);
    }
    if (stone) {
      s.quad([g0, -0.12, -1.5], [g1, -0.12, -1.5], [g1, -0.12, H], [g0, -0.12, H], STONE);
      s.quad([g1, 0.3, 0], [g0, 0.3, 0], [g0, 0.3, H], [g1, 0.3, H], INNER);
      s.quad([g0, 0.3, 0], [g0, -0.12, 0], [g0, -0.12, H], [g0, 0.3, H], STONE); s.quad([g1, -0.12, 0], [g1, 0.3, 0], [g1, 0.3, H], [g1, -0.12, H], STONE);
      // Hewn blocks: joints, courses 0.62 m high.
      for (let y = 0.5, r = 0; y < H; y += 0.62, r++) {
        s.quad([g0, -0.126, y - 0.012], [g1, -0.126, y - 0.012], [g1, -0.126, y + 0.012], [g0, -0.126, y + 0.012], DARK);
        for (let u = g0 + 0.7 + (r % 3) * 0.45; u < g1 - 0.3; u += 1.35) s.quad([u - 0.01, -0.126, y], [u + 0.01, -0.126, y], [u + 0.01, -0.126, Math.min(H, y + 0.62)], [u - 0.01, -0.126, Math.min(H, y + 0.62)], DARK);
      }
      const PANE = { hex: '#33434a', g: 1, glow: 0.55 };
      for (let k = 0; k < 9; k++) {
        const u = g0 + 2 + (k * (g1 - g0 - 4)) / 8, tall = k % 3 !== 1, y0 = tall ? 0.15 : 3.2;
        s.box(u - 0.62, u + 0.62, -0.17, -0.12, y0, 5.3, FRAME);
        for (const [y, z] of tall ? [[y0 + 0.08, 2.75], [2.85, 5.22]] : [[y0 + 0.08, 5.22]]) s.quad([u - 0.54, -0.18, y], [u + 0.54, -0.18, y], [u + 0.54, -0.18, z], [u - 0.54, -0.18, z], PANE);
      }
    }
    if (i > 1) {
      // Portal of rough granite with sliding doors, and a clock above it.
      const mid = i === 2 ? from + 13.8 : from + 13.9, o = 1.35;
      for (const d of [-1, 1]) s.box(mid + (d < 0 ? -2.45 : 1.75), mid + (d < 0 ? -1.75 : 2.45), -o, 0.9, -1, 2.55, STONE);
      s.box(mid - 2.45, mid + 2.45, -o, 0.9, 2.55, 3.15, STONE); s.box(mid - 2.5, mid + 2.5, -o - 0.05, 0.95, 3.15, 3.2, DARK);
      for (const y of [0.62, 1.25, 1.9, 2.55]) for (const d of [-1, 1]) s.quad([mid + d * 2.1 - 0.36, -o - 0.006, y - 0.012], [mid + d * 2.1 + 0.36, -o - 0.006, y - 0.012], [mid + d * 2.1 + 0.36, -o - 0.006, y + 0.012], [mid + d * 2.1 - 0.36, -o - 0.006, y + 0.012], DARK);
      s.quad([mid - 1.6, -o + 0.4, 2.54], [mid + 1.6, -o + 0.4, 2.54], [mid + 1.6, 0.5, 2.54], [mid - 1.6, 0.5, 2.54], LAMP);
      for (let j = 0; j <= 4; j++) { const u = mid - 1.75 + j * 0.875; s.box(u - 0.035, u + 0.035, -o + 0.25, -o + 0.32, 0.05, 2.5, FRAME); }
      clear.quad([mid - 1.75, -o + 0.28, 0.1], [mid + 1.75, -o + 0.28, 0.1], [mid + 1.75, -o + 0.28, 2.5], [mid - 1.75, -o + 0.28, 2.5], '#e6efef');
      const disc = (r, v, k) => { const p = Array.from({ length: 20 }, (_, j) => [mid + r * Math.cos((j * Math.PI) / 10), v, 4.75 + r * Math.sin((j * Math.PI) / 10)]); s.poly(p, k); };
      s.beam([mid, -0.1, 4.75], [mid, -0.32, 4.75], 0.42, 0.42, FRAME, 16, true); disc(0.42, -0.325, FRAME); disc(0.37, -0.33, SIGN);
      for (const [t, r, w] of [[0.9, 0.19, 0.025], [-0.5, 0.29, 0.018]]) { const x = Math.sin(t), y = Math.cos(t); s.quad([mid - y * w, -0.335, 4.75 + x * w], [mid + y * w, -0.335, 4.75 - x * w], [mid + x * r + y * w, -0.335, 4.75 + y * r - x * w], [mid + x * r - y * w, -0.335, 4.75 + y * r + x * w], DARK, true); }
      // The name stands on the edge of the roof.
      const ea = EDGE[i], eb = next(EDGE, i), L = dist(ea, eb), y = (u) => ea[2] + ((eb[2] - ea[2]) * (u + L / 2)) / L + 0.14;
      s.along(ea, eb);
      let u = -L / 2 + (i === 2 ? 10 : 6);
      const size = 1.15, wide = 0.84, start = u;
      for (const c of 'STENPIREN RESECENTRUM') {
        if (c === ' ') { u += 0.5; continue; }
        for (const q of LETTERS[c]) { const p = [0, 1, 2, 3].map((j) => { const x = u + q[j * 2] * size * wide; return [x, 0.3, y(x) + q[j * 2 + 1] * size]; }); s.quad(...p, SIGN); s.quad(...p.map(([x, v, z]) => [x, v + 0.06, z]).reverse(), FRAME); }
        u += (c === 'I' ? 0.34 : 0.76) * size * wide;
      }
      s.beam([start - 0.2, 0.36, y(start - 0.2) - 0.02], [u + 0.1, 0.36, y(u + 0.1) - 0.02], 0.04, 0.04, FRAME, 4);
    }
  }
  s.at(0, 0, 0); clear.at(0, 0, 0);
  // Ceiling inside: slats square to each wall, rising to the pillar.
  for (let i = 0; i < 4; i++) {
    const a = WALL[i], b = next(WALL, i), l = dist(a, b), dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], rel = [TRUNK[0] - a[0], TRUNK[1] - a[1]];
    const uT = rel[0] * dir[0] + rel[1] * dir[1], vT = -rel[0] * dir[1] + rel[1] * dir[0];
    const at = (u, f) => [a[0] + dir[0] * u - dir[1] * vT * f, a[1] + dir[1] * u + dir[0] * vT * f, H + (VAULT - H) * f], reach = (u) => Math.max(0, Math.min(u / uT, (l - u) / (l - uT)));
    const n = Math.round(l / 0.5), cuts = [...Array.from({ length: n + 1 }, (_, j) => (j * l) / n), ...Array.from({ length: n }, (_, j) => ((j + 0.72) * l) / n), uT].sort((x, y) => x - y);
    for (let j = 1; j < cuts.length; j++) {
      const u0 = cuts[j - 1], u1 = cuts[j], k = (((u0 + u1) / 2 / l) * n) % 1 < 0.72 ? INNER : INNER_GAP;
      if (u1 - u0 > 1e-6) s.quad(at(u0, reach(u0)), at(u1, reach(u1)), at(u1, 0), at(u0, 0), k);
    }
  }
  const six = (r) => Array.from({ length: 6 }, (_, j) => [TRUNK[0] + r * Math.cos(j * 1.0472 + 0.3), TRUNK[1] + r * Math.sin(j * 1.0472 + 0.3)]);
  s.loft([[six(0.62), 0.06], [six(0.85), 2.6], [six(1.9), VAULT]], INNER, INNER);
  for (let j = 0; j < 6; j++) for (let k = 1; k < 5; k++) {
    const on = (r, y, t) => { const p = six(r + 0.012); return [...mix(p[j], p[(j + 1) % 6], t), y]; }, t0 = k / 5, t1 = t0 + 0.035;
    s.quad(on(0.62, 0.06, t0), on(0.62, 0.06, t1), on(0.85, 2.6, t1), on(0.85, 2.6, t0), INNER_GAP); s.quad(on(0.85, 2.6, t0), on(0.85, 2.6, t1), on(1.9, VAULT, t1), on(1.9, VAULT, t0), INNER_GAP);
  }

  // ---- inside: a café by the southern corner, a shop by the eastern one, benches
  s.along(WALL[2], WALL[3]); // u towards the southern corner, v into the hall
  const FELT = warm('#3b3437', 0.08), PLUM = warm('#5f3a55', 0.15), GOODS = ['#8a5a4c', '#b39a68', '#66776a', '#5c6b7c', '#c9c3b6', '#7d6a58', '#a8a49a'].map((k) => warm(k, 0.4));
  s.box(5.2, 10.4, 5.2, 9.2, 2.95, 3.15, FELT); for (const u of [5.3, 10.3]) for (const v of [5.3, 9.1]) s.box(u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0, 2.95, FELT);
  s.box(5.5, 10.1, 5.4, 6.1, 0.06, 1.1, PLUM, PALE); s.box(5.4, 10.2, 8.7, 9.1, 0.06, 2.9, FELT);
  for (let k = 0; k < 4; k++) s.quad([5.6 + k * 1.13, 8.68, 1.75], [6.6 + k * 1.13, 8.68, 1.75], [6.6 + k * 1.13, 8.68, 2.6], [5.6 + k * 1.13, 8.68, 2.6], GOODS[(k * 2) % 7]);
  for (const [u, v] of [[3, 2.6], [6, 2.8], [9, 2.4], [11.8, 3], [13.2, 5.4], [3.4, 5.8]]) {
    s.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, 0.7, 0.75, PALE); s.beam([u, v, 0], [u, v, 0.7], 0.04, 0.04, FELT, 5);
    for (const d of [-0.75, 0.75]) { s.box(u + d - 0.2, u + d + 0.2, v - 0.2, v + 0.2, 0.4, 0.46, FELT); s.box(u + d * 1.22 - 0.03, u + d * 1.22 + 0.03, v - 0.2, v + 0.2, 0.4, 0.85, FELT); }
    s.box(u - 0.17, u + 0.17, v - 0.17, v + 0.17, 2.7, 2.95, LAMP);
  }
  for (const u of [-9, -5.5]) s.box(u - 1.1, u + 1.1, 3.4, 3.9, 0.06, 0.5, INNER);
  s.along(WALL[3], WALL[0]);
  for (let k = 0; k < 3; k++) { // shelves of the shop
    const v = 3 + k * 1.7; s.box(5, 10.2 - k, v, v + 0.5, 0.06, 1.75, PALE);
    for (let j = 0; j < 17 - k * 3; j++) for (const y of [0.3, 0.8, 1.3]) s.quad([5.1 + j * 0.29, v - 0.02, y], [5.34 + j * 0.29, v - 0.02, y], [5.34 + j * 0.29, v - 0.02, y + 0.2 + 0.14 * ((j * 5 + k) % 3) / 2], [5.1 + j * 0.29, v - 0.02, y + 0.2 + 0.14 * ((j * 5 + k) % 3) / 2], GOODS[(j * j * 3 + k * 2 + j + Math.round(y * 10)) % 7]);
  }

  // ---- outside: box hedges in tubs with a rope round the café's terrace, and the signs of rusty steel along the pier
  const solids = [], world = (a, b, u, v) => { const l = dist(a, b), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, m = mix(a, b, 0.5); return [m[0] + x * u - y * v, m[1] + y * u + x * v]; };
  const block = (a, b, u0, u1, v0, v1) => solids.push([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => world(a, b, u, v)));
  const [A, B, C, D] = WALL;
  block(C, D, -dist(C, D) / 2 + 11.3, -dist(C, D) / 2 + 16.3, -1.4, 0); block(D, A, -dist(D, A) / 2 + 11.4, -dist(D, A) / 2 + 16.4, -1.4, 0);
  s.along(C, D);
  for (let k = 0; k < 5; k++) {
    const u = 2.2 + k * 3.1, y = ground(...world(C, D, u, -5.6));
    s.box(u - 0.75, u + 0.75, -5.95, -5.25, y, y + 0.55, TUB); for (const h of [0.18, 0.36]) s.box(u - 0.76, u + 0.76, -5.96, -5.24, y + h - 0.012, y + h + 0.012, DARK);
    for (const d of [-0.36, 0.36]) ball(s, u + d, -5.6, y + 0.8, 0.36, BOX[(k + (d > 0)) % 2]);
    block(C, D, u - 0.75, u + 0.75, -5.95, -5.25);
    if (k) for (let j = 0, z = [0, 0.22, 0.3, 0.22, 0]; j < 4; j++) s.rope([u - 2.35 + j * 0.4, -5.6, y + 0.75 - z[j]], [u - 1.95 + j * 0.4, -5.6, y + 0.75 - z[j + 1]]);
  }
  for (const u of [3.8, 9.8]) { // closed parasols
    const y = ground(...world(C, D, u, -3.4));
    s.beam([u, -3.4, y], [u, -3.4, y + 2.9], 0.035, 0.035, PALE, 6); s.beam([u, -3.4, y + 1.1], [u, -3.4, y + 1.5], 0.1, 0.24, CLOTH, 8, true); s.beam([u, -3.4, y + 1.5], [u, -3.4, y + 2.8], 0.24, 0.04, CLOTH, 8, true);
  }
  s.along(A, B);
  for (const [x, z] of SIGNS) {
    const l = dist(A, B), m = mix(A, B, 0.5), [ex, ey] = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], u = (x - m[0]) * ex + (-z - m[1]) * ey, V = (-z - m[1]) * ex - (x - m[0]) * ey, y = ground(x, -z);
    // A leg that leans back and an arm towards the hall. T = half its thickness.
    const T = 0.2, leg = [[-0.5, 0], [0.45, 0], [-0.28, 8.5], [-1.0, 8.5]], arm = [[-0.34, 7.75], [1.75, 8.1], [1.75, 8.5], [-1, 8.5]];
    for (const [q, f] of [[leg, 0], [arm, 1]]) for (const d of [-1, 1]) { const p = q.map(([v, h]) => [u + d * T, V + v, y + h - (h ? 0 : 0.5)]); if (d < 0) p.reverse(); s.poly(p, CORTEN[f]); }
    const rim = [[-0.5, -0.5], [0.45, -0.5], [-0.34, 7.75], [1.75, 8.1], [1.75, 8.5], [-1, 8.5]];
    rim.forEach(([v, h], j) => { const [w, i] = next(rim, j); s.quad([u - T, V + v, y + h], [u - T, V + w, y + i], [u + T, V + w, y + i], [u + T, V + v, y + h], CORTEN[1], true); });
    s.quad([u - 0.09, V - 0.1, y + 7.77], [u - 0.09, V + 1.5, y + 8.04], [u + 0.09, V + 1.5, y + 8.04], [u + 0.09, V - 0.1, y + 7.77], LAMP, true);
    s.lamp(u, V + 1, y + 7.9, 0, 1);
    // The name up the leg on both sides.
    for (const d of [-1, 1]) {
      let h = 1.1;
      for (const c of 'STENPIREN') {
        for (const q of LETTERS[c]) { const p = [0, 1, 2, 3].map((j) => { const up = h + q[j * 2] * 0.42, side = (q[j * 2 + 1] - 0.5) * 0.42; return [u + d * (T + 0.012), V - 0.03 - (up * 0.62) / 8.5 - d * side, y + up]; }); s.quad(...p, SIGN, true); }
        h += (c === 'I' ? 0.34 : 0.76) * 0.42;
      }
    }
    block(A, B, u - T, u + T, V - 0.5, V + 0.45);
  }
  s.at(0, 0, 0);
  const spot = ([x, z], r) => solids.push([[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [x + a, -z + b]));
  for (const p of POLES) { // no flags on any of the photos
    const [e, n] = [p[0], -p[1]], y = ground(e, n);
    s.beam([e, n, y - 0.1], [e, n, y + 13], 0.09, 0.045, '#e4e5e2', 8, true); ball(s, e, n, y + 13.08, 0.1, '#d8c06a'); spot(p, 0.12);
  }
  { // what this green pillar with its domed head is for is not known
    const [e, n] = [PILLAR[0], -PILLAR[1]], y = ground(e, n), GREEN = '#33594a', ring = (r, h) => [Array.from({ length: 16 }, (_, j) => [e + r * Math.cos((j * Math.PI) / 8), n + r * Math.sin((j * Math.PI) / 8)]), y + h];
    s.loft([ring(0.78, -0.2), ring(0.78, 0.35)], GREEN, GREEN); s.loft([ring(0.66, 0.35), ring(0.66, 3.75)], GREEN, GREEN);
    s.loft([ring(0.66, 3.75), ring(0.9, 3.95), ring(0.9, 4.15), ring(0.74, 4.5), ring(0.42, 4.8), ring(0.12, 4.95)], GREEN, GREEN); s.loft([ring(0.78, 0.35), ring(0.66, 0.36)], GREEN, GREEN); spot(PILLAR, 0.7);
  }
  {
    const [e, n] = [MAST[0], -MAST[1]], y = ground(e, n);
    s.beam([e, n, y - 0.1], [e, n, y + 8], 0.09, 0.06, DARK, 8, true); spot(MAST, 0.12);
    for (const [a, h] of [[0.6, 7.9], [2.7, 7.5], [4.8, 7.1]]) { const c = Math.cos(a), d = Math.sin(a); s.beam([e, n, y + h], [e + c * 0.3, n + d * 0.3, y + h], 0.03, 0.03, DARK, 5); s.beam([e + c * 0.25, n + d * 0.25, y + h + 0.1], [e + c * 0.5, n + d * 0.5, y + h - 0.15], 0.1, 0.12, DARK, 8, true); s.lamp(e + c * 0.5, n + d * 0.5, y + h - 0.2, 0, 1); }
  }
  // Upright fields of pale and dark smooth stone on the pier's edge, one to each row of slabs.
  const [P, Q] = DOCK, run = dist(P, Q), dx = (Q[0] - P[0]) / run, dz = (Q[1] - P[1]) / run, LONG = [-0.9594, -0.282], CORNER = [-536.2, 113.3], rowAt = (t) => ((P[0] + dx * t - CORNER[0]) * LONG[0] + (P[1] + dz * t - CORNER[1]) * LONG[1]) / BAND;
  for (let t = 0, r = Math.floor(rowAt(0)); t < run; r--) {
    const to = Math.min(run, t + Math.max(0.02, (rowAt(t) - r) * BAND)), dark = dice(r, 3) < 0.56 - 0.44 * Math.min(1, Math.max(0, (r * BAND + 20) / 75));
    const at = (d, h) => { const x = P[0] + dx * d - dz * OUT, z = P[1] + dz * d + dx * OUT; return [x, -z, ground(P[0] + dx * d + dz * 0.5, -(P[1] + dz * d - dx * 0.5)) + h]; };
    s.quad(at(t, -1), at(to, -1), at(to, 0.12), at(t, 0.12), dark ? '#57524e' : '#8e8985'); t = to;
  }
  return [WALL, ...solids];
}

function ball(s, u, v, y, r, k) {
  s.grid(Array.from({ length: 6 }, (_, j) => Array.from({ length: 10 }, (_, i) => {
    const p = -Math.PI / 2 + (j / 5) * Math.PI, t = (-i / 9) * 2 * Math.PI;
    return [u + r * Math.cos(p) * Math.cos(t), v + r * Math.cos(p) * Math.sin(t), y + r * Math.sin(p)];
  })), () => k);
}
