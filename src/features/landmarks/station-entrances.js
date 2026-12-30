// The two western entrances of the underground station that opened on 13 December 2026: grey-yellow brick with a wave of arches and
// windows, sedum on the roof. The rhythm (11.3 m), heights, colours and doors are read off photographs of the finished fronts;
// the outlines come from the map. Guesses: how the long slabs of the blind walls are laid, and what grows on the roofs.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, LIT_HALL } from './facade.js';
import { at } from './school-jarntorget.js';

const BRICK = paint('#ada792', 'brick'), UPRIGHT = [paint('#aaa189', 0), paint('#a0977f', 0), paint('#b3aa93', 0), paint('#968d77', 0)], SHADE = paint('#8f8671', 0);
const GRANITE = paint('#a9a8a4', 'step'), METAL = paint('#94989a', 0), PANEL = paint('#aeb2b3', 0), INK = paint('#54585a', 0);
const BRONZE = paint('#47453f', 0), DARK = paint('#2f2c27', 0), BLACK = paint('#1c1c1c', 0);
const SLABS = ['#73716f', '#6b6a68', '#797672', '#666462'].map((h) => paint(h, 'step'));
const SEDUM = ['#6b6748', '#73624a', '#656a46', '#777051'].map((h) => paint(h, 0));

const STEP = 11.3, TOP = 12.85, BASE = 0.4;
// Undersides and tops of the openings: straight slopes that run into a round crown.
const wave = (t, k) => k * (Math.hypot(t, 1.5) - 1.5);
const ARCH = { half: 4.7, y0: () => BASE, y1: (t) => 5.6 - wave(t, 0.61) }, HIGH = { half: 4.85, y0: (t) => 5.75 + wave(t, 0.6), y1: () => 9.57 };

// Letters as strokes on a grid 0..2 wide and 0..4 high.
export const LETTERS = {
  C: [[2, 4, 0, 4], [0, 4, 0, 0], [0, 0, 2, 0]], E: [[2, 4, 0, 4], [0, 4, 0, 0], [0, 0, 2, 0], [0, 2, 1.7, 2]], N: [[0, 0, 0, 4], [0, 4, 2, 0], [2, 0, 2, 4]],
  T: [[0, 4, 2, 4], [1, 4, 1, 0]], R: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 2], [2, 2, 0, 2], [0.8, 2, 2, 0]], A: [[0, 0, 1, 4], [1, 4, 2, 0], [0.4, 1.4, 1.6, 1.4]],
  L: [[0, 4, 0, 0], [0, 0, 2, 0]], S: [[2, 4, 0, 4], [0, 4, 0, 2], [0, 2, 2, 2], [2, 2, 2, 0], [2, 0, 0, 0]], I: [[1, 0, 1, 4]], O: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 0], [2, 0, 0, 0]],
};

/** One street front, measured from the corner between the two. `first` = centre of the first arch, `doors` = which arch has them,
 * `mitre` = how far a surface set back by a metre moves along the wall at that corner, `solid` = from where the openings are closed. */
function front(f, e, { first, doors, mitre, solid, seed }) {
  const N = [e.n[0], 0, e.n[1]], end = e.len - 0.35, right = Math.sign((e.b[0] - e.a[0]) * e.n[1] - (e.b[1] - e.a[1]) * e.n[0]);
  const P = (u, y, d = 0) => { const [x, z] = at(e, d > 0 ? (u === 0 ? -d * mitre : u) : Math.max(u, -d * mitre)); return [x + N[0] * d, y, z + N[2] * d]; };
  const T = [(e.b[0] - e.a[0]) / e.len, 0, (e.b[1] - e.a[1]) / e.len], along = (s) => T.map((v) => v * s);
  const face = (hex, u0, u1, y0, y1, d) => f.quad(hex, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), N);
  /** A bar in front of the wall or of the glass, from depth d0 out to d1. */
  const bar = (hex, u0, u1, y0, y1, d0, d1) => {
    face(hex, u0, u1, y0, y1, d1);
    f.quad(hex, P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0), along(-1)); f.quad(hex, P(u1, y0, d0), P(u1, y0, d1), P(u1, y1, d1), P(u1, y1, d0), along(1));
    f.quad(hex, P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1), [0, -1, 0]); f.quad(hex, P(u0, y1, d0), P(u1, y1, d0), P(u1, y1, d1), P(u0, y1, d1), [0, 1, 0]);
  };
  const holes = [];
  for (let k = -1; k < 5; k++) for (const [kind, c] of [[ARCH, first + k * STEP], [HIGH, first + (k + 0.5) * STEP]]) {
    const u0 = Math.max(0, c - kind.half), u1 = Math.min(end, c + kind.half); if (u1 - u0 < 0.8) continue;
    holes.push({ kind, c, u0, u1, door: kind === ARCH && k === doors, y0: (u) => (kind === ARCH && k === doors ? 0.03 : kind.y0(u0 ? u - c : Math.max(0, u - c))), y1: (u) => kind.y1(u - c), g: kind === ARCH && !u0 ? 0.9 : 0.42 });
  }
  // The wall, in narrow strips round the openings.
  const cuts = [0, e.len]; for (const h of holes) { const n = Math.ceil((h.u1 - h.u0) / 0.45); for (let i = 0; i <= n; i++) cuts.push(h.u0 + ((h.u1 - h.u0) * i) / n); }
  cuts.sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const u = cuts[i], v = cuts[i + 1], m = (u + v) / 2; if (v - u < 1e-4) continue;
    let low = () => BASE; const over = holes.filter((h) => m > h.u0 && m < h.u1).sort((a, b) => a.y1(m) - b.y1(m));
    for (const h of over) { if (h.kind === HIGH) f.quad(BRICK, P(u, low(u)), P(v, low(v)), P(v, h.y0(v)), P(u, h.y0(u)), N); low = h.y1; }
    f.quad(BRICK, P(u, low(u)), P(v, low(v)), P(v, TOP), P(u, TOP), N);
    if (!over.some((h) => h.door)) bar(GRANITE, u, v, 0, BASE, 0, 0.07);
  }
  for (const h of holes) {
    const n = Math.ceil((h.u1 - h.u0) / 0.45), us = Array.from({ length: n + 1 }, (_, i) => h.u0 + ((h.u1 - h.u0) * i) / n), g = -h.g, arch = h.kind === ARCH;
    // The brick inside of the hole, and a sill of folded metal under the upper windows.
    for (let i = 0; i < n; i++) {
      const [u, v] = [us[i], us[i + 1]];
      f.quad(BRICK, P(u, h.y1(u)), P(v, h.y1(v)), P(v, h.y1(v), g), P(u, h.y1(u), g), [0, -1, 0]);
      f.quad(arch ? GRANITE : METAL, P(u, h.y0(u), arch ? 0 : 0.09), P(v, h.y0(v), arch ? 0 : 0.09), P(v, h.y0(v), g), P(u, h.y0(u), g), [0, 1, 0]);
      if (!arch) { f.quad(METAL, P(u, h.y0(u) - 0.09, 0.09), P(v, h.y0(v) - 0.09, 0.09), P(v, h.y0(v), 0.09), P(u, h.y0(u), 0.09), N); f.quad(METAL, P(u, h.y0(u) - 0.09), P(v, h.y0(v) - 0.09), P(v, h.y0(v) - 0.09, 0.09), P(u, h.y0(u) - 0.09, 0.09), [0, -1, 0]); }
    }
    if (h.u0) f.quad(BRICK, P(h.u0, h.y0(h.u0)), P(h.u0, h.y1(h.u0)), P(h.u0, h.y1(h.u0), g), P(h.u0, h.y0(h.u0), g), along(1));
    f.quad(BRICK, P(h.u1, h.y0(h.u1)), P(h.u1, h.y1(h.u1)), P(h.u1, h.y1(h.u1), g), P(h.u1, h.y0(h.u1), g), along(-1));
    // Bricks on end round the arch.
    if (arch) {
      const line = []; let u = h.u0, left = 0; const q = 0.02; line.push(u);
      for (; u < h.u1; u += q) { left += Math.hypot(q, h.y1(u + q) - h.y1(u)); if (left > 0.17) { line.push(u); left = 0; } } line.push(h.u1);
      const out = (v) => { const s = (h.y1(v + 0.05) - h.y1(v - 0.05)) / 0.1, l = Math.hypot(1, s); return [v === 0 ? 0 : v - (s / l) * 0.36, h.y1(v) + 0.36 / l]; };
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1], A = out(a), B = out(b), hex = UPRIGHT[Math.floor(hash01(seed + i * 7 + h.c * 31) * 4)];
        f.quad(hex, P(a, h.y1(a), 0.05), P(b, h.y1(b), 0.05), P(...B, 0.05), P(...A, 0.05), N);
        f.quad(SHADE, P(...A, 0), P(...B, 0), P(...B, 0.05), P(...A, 0.05), [0, 1, 0]); f.quad(hex, P(a, h.y1(a), 0), P(b, h.y1(b), 0), P(b, h.y1(b), 0.05), P(a, h.y1(a), 0.05), [0, -1, 0]);
      }
    }
    // Panes between broad fins and thin bars; past `solid` they are dark sheets with ribs.
    const wide = arch ? [0.65, 3.35] : [0.73, 2.2], thin = arch ? [1.95] : [3.55], open = h.u0 === 0;
    let bars = [...wide.map((t) => [t, 0.11, 0.3]), ...thin.map((t) => [t, 0.035, 0.08])].flatMap(([t, w, d]) => [[h.c - t, w, d], [h.c + t, w, d]]);
    if (open) bars = (arch ? [[1.75, 0.12, 0.38], [3.35, 0.12, 0.38]] : [[1.25, 0.11, 0.3], [2.8, 0.11, 0.3], [4.15, 0.035, 0.08]]).map(([t, w, d]) => [t, w, d]);
    bars = bars.filter(([t]) => t > h.u0 + 0.3 && t < h.u1 - 0.2).sort((a, b) => a[0] - b[0]);
    const y0 = h.door ? 2.9 : 0, floor = (u) => Math.max(y0, h.y0(u)), stops = [h.u0, ...bars.map((b) => b[0]), h.u1];
    for (let i = 0; i + 1 < stops.length; i++) {
      const u = stops[i], v = stops[i + 1], S = 5, dark = (u + v) / 2 > solid, ring = [];
      for (let k = 0; k <= S; k++) ring.push(P(u + ((v - u) * k) / S, floor(u + ((v - u) * k) / S), g));
      for (let k = S; k >= 0; k--) ring.push(P(u + ((v - u) * k) / S, Math.max(floor(u + ((v - u) * k) / S), h.y1(u + ((v - u) * k) / S)), g));
      for (let k = 1; k + 1 < ring.length; k++) f.tri(dark ? DARK : LIT_HALL, ring[0], ring[k], ring[k + 1], N);
      if (dark) for (let t = u + 0.2; t < v - 0.05; t += 0.2) face(BRONZE, t - 0.03, t + 0.03, floor(t), h.y1(t), g + 0.03);
    }
    for (const [t, w, d] of bars) if (h.y1(t) - floor(t) > 0.1) bar(BRONZE, t - w, t + w, floor(t), Math.min(h.y1(t - w), h.y1(t + w)), g, g + d);
    if (open) bar(BRONZE, 0, 0.05 + h.g * mitre, floor(0), floor(0) + 0.08, g, g + 0.05);
    // A thin frame all round.
    for (let i = 0; i < n; i++) for (const [y, s] of [[h.y1, -0.1], [floor, 0.1]]) { const [u, v] = [us[i], us[i + 1]]; if (h.y1(u) > floor(u) && h.y1(v) > floor(v)) f.quad(BRONZE, P(u, y(u), g + 0.05), P(v, y(v), g + 0.05), P(v, y(v) + s, g + 0.05), P(u, y(u) + s, g + 0.05), N); }
    if (!arch && !open && h.c < solid) for (const y of [7.7, 8.2, 8.7]) for (const c of [-1.465, 0, 1.465]) bar(BRONZE, h.c + c - 0.6, h.c + c + 0.6, y - 0.035, y + 0.035, g, g + 0.08);
    if (h.door) {
      const c = h.c; bar(BRONZE, h.u0, h.u1, 2.35, 2.9, g, g + 0.36); bar(BLACK, c - 1.2, c + 1.2, 2.45, 2.79, g + 0.36, g + 0.45); face(PANEL, c - 1, c + 0.35, 2.59, 2.65, g + 0.46); face(paint('#e2b23a', 0), c + 0.8, c + 0.98, 2.53, 2.71, g + 0.46);
      const jambs = [h.u0 + 0.05, c - 1.35, c + 1.55, c + 3.6, h.u1 - 0.05];
      for (let i = 0; i < 4; i++) {
        const [u, v] = [jambs[i], jambs[i + 1]], m = i === 3 ? 1 : i === 2 ? 2 : 3; face(LIT_HALL, u, v, 0.03, 2.35, g + 0.02);
        for (let k = 1; k < m; k++) { const t = u + ((v - u) * k) / m; bar(BRONZE, t - 0.035, t + 0.035, 0.03, 2.35, g + 0.02, g + 0.07); }
        for (const y of [0.98, 1.62]) if (i < 3) face(METAL, u, v, y, y + 0.045, g + 0.05); face(BRONZE, u, v, 0.03, 0.17, g + 0.05);
      }
      for (const t of jambs) bar(BRONZE, t - 0.09, t + 0.09, 0.03, 2.35, g, g + 0.2);
      face(GRANITE, h.u0, h.u1, -0.4, 0.03, 0);
    }
  }
  // Two courses of bricks on end over the windows, and the cornice with its teeth of different lengths.
  for (const [y0, y1, d] of [[9.62, 9.87, 0.06], [9.93, 10.18, 0.03]]) for (let i = 0, n = Math.round(e.len / 0.32); i < n; i++) { const w = e.len / n; bar(UPRIGHT[Math.floor(hash01(seed + i * 13 + y0) * 4)], i * w, (i + 1) * w, y0, y1, 0, d); }
  bar(BRICK, 0, e.len, 12.42, TOP - 0.06, 0, 0.12); bar(METAL, 0, e.len, TOP - 0.06, TOP + 0.03, -0.1, 0.18);
  for (let i = 0, n = Math.round(e.len / 0.26); i < n; i++) { const u = ((i + 0.5) * e.len) / n; bar(i % 2 ? BRICK : UPRIGHT[0], u - 0.065, u + 0.065, 12.42 - [0.2, 0.52, 0.32, 0.7][Math.floor(hash01(seed + i * 5) * 4)], 12.42, 0, 0.12); }
  // Headers that stick out of the piers between the upper windows.
  for (const h of holes) if (h.kind === ARCH && h.c > 1 && h.c < e.len - 1) for (let i = 0; i < 16; i++) { const s = i % 2 ? 0.07 : -0.07; bar(UPRIGHT[1], h.c + s - 0.055, h.c + s + 0.055, 7.1 + i * 0.16, 7.18 + i * 0.16, 0, 0.05); }
  // The name on a slanting metal plate, with lamps above.
  f.quad(PANEL, P(0, 10.2, 0.07), P(5.75, 10.2, 0.07), P(4.75, 10.95, 0.07), P(0, 10.95, 0.07), N); f.quad(PANEL, P(0, 10.95, 0), P(4.75, 10.95, 0), P(4.75, 10.95, 0.07), P(0, 10.95, 0.07), [0, 1, 0]);
  f.quad(PANEL, P(5.75, 10.2, 0), P(4.75, 10.95, 0), P(4.75, 10.95, 0.07), P(5.75, 10.2, 0.07), along(1));
  const pitch = 0.3, word = 'CENTRALSTATION', from = right > 0 ? 0.25 : 0.25 + word.length * pitch, w = 0.1, r = 0.02;
  [...word].forEach((c, i) => { for (const [x0, y0, x1, y1] of LETTERS[c]) {
    const l = Math.hypot((x1 - x0) * 0.1, (y1 - y0) * 0.11), ax = ((x1 - x0) * 0.1) / l, ay = ((y1 - y0) * 0.11) / l, Q = (x, y, s, q) => P(from + right * (i * pitch + x * w + ax * r * q - ay * r * s), 10.36 + y * 0.11 + ay * r * q + ax * r * s, 0.085);
    f.quad(INK, Q(x0, y0, -1, -1), Q(x1, y1, -1, 1), Q(x1, y1, 1, 1), Q(x0, y0, 1, -1), N);
  } });
  for (const u of [0.9, 2.5, 4.1]) { bar(BLACK, u - 0.02, u + 0.02, 11.42, 11.46, 0, 0.55); bar(BLACK, u - 0.1, u + 0.1, 11.36, 11.52, 0.45, 0.68); }
}

/** `corner` = index of the corner between the fronts in `ring`; the walls either side of it are the fronts. */
function entrance(ring, corner, opts) {
  return (p, f, drop) => {
    const n = ring.length, all = edges(ring), next = all[corner], prev = all[(corner + n - 1) % n], back = { ...prev, a: prev.b, b: prev.a };
    const dir = (e) => [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], [a, b] = [dir(next), dir(back)], cos = a[0] * b[0] + a[1] * b[1], mitre = Math.sqrt((1 + cos) / (1 - cos));
    front(f, next, { ...opts, ...opts.next, mitre, seed: 11 }); front(f, back, { ...opts, ...opts.back, mitre, seed: 67 });
    f.walls(ring, -drop, 0.01, GRANITE);
    // Blind walls of long, thin slabs in shades of grey.
    all.forEach((e, i) => {
      if (e === next || e === prev) return;
      const N = [e.n[0], 0, e.n[1]], rows = 58, h = TOP / rows, l = 2.3;
      f.quad(SLABS[3], ...[[e.a, 0], [e.b, 0], [e.b, TOP], [e.a, TOP]].map(([v, y]) => [v[0] - N[0] * 0.03, y, v[1] - N[2] * 0.03]), N);
      for (let k = 0; k < rows; k++) for (let u = -hash01(i * 31 + k) * l, j = 0; u < e.len; u += l, j++) {
        const A = at(e, Math.max(0, u)), B = at(e, Math.min(e.len, u + l));
        f.quad(SLABS[Math.floor(hash01(i * 97 + k * 13 + j * 7) * 4)], [A[0], k * h, A[1]], [B[0], k * h, B[1]], [B[0], (k + 1) * h, B[1]], [A[0], (k + 1) * h, A[1]], N);
      }
    });
    // Metal coping and, behind it, the planted roof in patches.
    const inner = p.grow(ring, -0.4), S = (v, y) => [v[0], y, v[1]];
    ring.forEach((v, i) => { const j = (i + 1) % n; f.quad(METAL, S(v, TOP), S(ring[j], TOP), S(inner[j], TOP), S(inner[i], TOP), [0, 1, 0]); });
    f.walls(inner, TOP - 0.4, TOP, METAL, true); p.prism(inner, TOP - 0.6, TOP - 0.35, SEDUM[0], SEDUM[0]);
    const deep = p.grow(ring, -2.2), xs = deep.map((v) => v[0]), zs = deep.map((v) => v[1]);
    const inside = (x, z) => deep.reduce((c, [ax, az], i) => { const [bx, bz] = deep[(i + 1) % n]; return az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !c : c; }, false);
    for (let i = 0; i < 520; i++) {
      const q = (k) => hash01(i * 17 + k * 911 + corner), x = Math.min(...xs) + q(1) * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + q(2) * (Math.max(...zs) - Math.min(...zs)); if (!inside(x, z)) continue;
      const y = TOP - 0.3 + q(3) * 0.12, R = 0.35 + q(4) * 0.8, pt = (k) => { const a = (k / 7) * Math.PI * 2, s = R * (0.65 + 0.35 * q(5 + (k % 7))); return [x + Math.cos(a) * s, y - 0.04, z + Math.sin(a) * s]; };
      for (let k = 0; k < 7; k++) f.tri(SEDUM[1 + (i % 3)], [x, y, z], pt(k), pt(k + 1), [0, 1, 0]);
    }
  };
}

const local = (E, N, ring) => ring.map(([e, n]) => [e - E, N - n]);
const SOUTH = local(143, 335, [[150.9, 328], [148.5, 330.1], [145.2, 331.6], [141.7, 332.1], [138.9, 331.7], [134.3, 339.2], [129.1, 337.5], [128, 340.9], [132.7, 342.5], [153.8, 355.6], [162, 328.3], [153.5, 323.7]]);
const NORTH = local(148, 412, [[161.4, 428.7], [166.8, 408.7], [138.3, 390.9], [132.1, 410.3], [143.9, 423.8]]);

export default [
  { name: 'Stationens södra entré', at: [143, -335], origin: [143, -335], heading: 0, door: [14, -8], build: entrance(SOUTH, 9, { first: 6.46, doors: 1, next: { solid: 23.6 }, back: { solid: 23.6 } }) },
  { name: 'Stationens norra entré', at: [148, -412], origin: [148, -412], heading: 0, door: [14, 8], build: entrance(NORTH, 1, { first: 0, doors: 2, next: { solid: 28.4 }, back: { solid: 17.2, doors: 1 } }) },
];
