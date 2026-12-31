// Dicksonska palatset, Parkgatan 2: the house Oscar Dickson had built in 1859 to 1862, its iron fence, coach house, pergola and stable.
// Sizes and heights: the city's base map (CC0), whose outline is the edge of the roof. What it looks like: the photos in the owner's
// heritage study, used as reference only. The roof behind the dormers: the city's aerial photo of 2025. Guesses: the back of the stable, how high the things on the roof's flat top are, and all inner rooms.
// Local frame: +z towards Södra vägen (the porch), +x towards Parkgatan, -x towards Nya Allén, -z the yard.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, LIT, rect, ROOM, UNLIT } from './facade.js';
import { on } from './klippan-houses.js';
import { shrub } from './planters.js';

const WALL = paint('#ece5d8', 'ochre'), JOINT = paint('#cfc4b0', 0), TRIM = paint('#b8aa96', 0), CORNICE = paint('#b7a488', 0), PALE = paint('#e4dccd', 0), CEILING = paint('#fbf8f2', 0);
const OAK = paint('#3b211c', 0), DOOR = paint('#6d2a1c', 'wood'), DARKDOOR = paint('#33201b', 'wood'), ZINC = paint('#6f7a83', 'copper'), LEAD = paint('#4c555c', 0), IRON = paint('#2b2f30', 0);
const FOOT = paint('#77736c', 'granite'), GLASS = paint('#8fa3a0', 'pane'), SKY = paint('#5d7482', 'pane'), GRAVEL = paint('#a99c86', 'ochre'), SETTS = paint('#8b867e', 'step'), SLATE = paint('#5d6161', 'paving'), LAMP = paint('#f3e2b4', 'paneLit');
const UP = [0, 1, 0], DOWN = [0, -1, 0], TAU = Math.PI * 2;

const HERE = { origin: [435.2, 481.7], heading: -51.2 };
const A = 11.6, B = 13.17, M = 6; // half width and half length of the walls; the bays at the corners start at z = 6 and stand 0.2 m proud
const BLOCK = [[-A, -B], [A, -B], [A, -M], [A - 0.2, -M], [A - 0.2, M], [A, M], [A, B], [-A, B], [-A, M], [0.2 - A, M], [0.2 - A, -M], [-A, -M]];
const OVER = 1.15, EAVE = 17.2, DECK = 19.3, FLOOR = 1.6, PORCH = 17.3, GLASSHOUSE = [3.6, 11, B, 16.05];
const FENCE_X = 17.3, FENCE_W = -18, FENCE_Z = 20.6;
/** The iron fence: from, to, and gates [distance along it, half width]. */
const FENCE = [[[FENCE_X, -14.5], [FENCE_X, FENCE_Z], [[9.7, 1.1]]], [[FENCE_X, FENCE_Z], [FENCE_W, FENCE_Z], [[17.3, 1.4]]], [[FENCE_W, FENCE_Z], [FENCE_W, -29.5], []]];
const runs = () => FENCE.flatMap(([a, b, gates]) => { // the parts between the gates
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l], stops = [0, ...gates.flatMap(([m, h]) => [m - h, m + h]), l];
  return stops.flatMap((t, i) => (i % 2 ? [] : [[at(t), at(stops[i + 1])]]));
});
/** The open leaves of the gates, from the post into the garden. */
const leaves = () => FENCE.flatMap(([a, b, gates]) => gates.flatMap(([m, h]) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [-1, 1].map((s) => { const q = [a[0] + t[0] * (m + s * h), a[1] + t[1] * (m + s * h)]; return [q, [q[0] - t[1] * h, q[1] + t[0] * h]]; });
}));
const strip = ([a, b], r = 0.12) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / l) * r, z = ((b[0] - a[0]) / l) * r; return [[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]]; };
const SHED = rect(-9.8, -5, -28.3, -17.6), STABLE = rect(7, 17.9, -31.8, -17.4), PERGOLA_X = [-1.8, 1.15, 4.1], PERGOLA_Z = [-28, -25.1, -22.3, -19.5], YARD = 0.16, PILLARS = [[14, -5.95], [14, -3.65]];

export default [
  { name: 'Dicksonska palatset', ...HERE, at: [434.6, 482.6], door: [0, 18], fine: true, open: true, build: palace,
    solids: [rect(-A, A, -B, B), rect(-11, 11, B, 16.05), rect(-3.6, 3.6, B, PORCH)], fences: [...[...runs(), ...leaves()].map((r) => strip(r)), ...PILLARS.map(([x, z]) => rect(x - 0.24, x + 0.24, z - 0.24, z + 0.24))] },
  { name: 'Dicksonska palatset, coach house', ...HERE, at: [447.3, 462.3], gone: [[455, 462.1]], door: [-4, -22], fine: true, open: true, solids: [SHED, ...PERGOLA_X.flatMap((x) => PERGOLA_Z.map((z) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15)))], build: coachHouse },
  { name: 'Dicksonska palatset, stable', ...HERE, at: [461.4, 476], door: [6, -24], fine: true, open: true, solids: [STABLE], build: stable },
];

/** Points in front of a wall: u along it from distance t, height y, d out of it. */
const front = (e, t) => { const [x, z] = on(e, t), [nx, nz] = e.n; return (u, y, d = 0) => [x + nz * u + nx * d, y, z - nx * u + nz * d]; };
const N3 = (e) => [e.n[0], 0, e.n[1]];
/** A flat piece of ground cover that follows the terrain. */
function ground(p, f, [x0, x1, z0, z1], hex, y = 0.04, step = 2) {
  const nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), V = (i, k) => { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * k) / nz; return [x, p.ground(x, z) + y, z]; };
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f.quad(hex, V(i, k), V(i + 1, k), V(i + 1, k + 1), V(i, k + 1), UP);
  p.bare([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
}

/** A window with a cross of dark timber, its transom high up. */
function sash(f, e, t, y, w, h, o = {}) {
  f.window(...on(e, t), ...e.n, y, w, h, { frame: TRIM, fw: 0.26, out: 0.1, depth: 0.22, bar: OAK, bars: [1, 0], lit: 0.45, ...o });
  if (o.cross === false) return;
  const P = front(e, t), v = y + h * 0.67;
  f.quad(OAK, P(-w / 2, v - 0.05, -0.17), P(w / 2, v - 0.05, -0.17), P(w / 2, v + 0.05, -0.17), P(-w / 2, v + 0.05, -0.17), N3(e));
}
/** The wide window of the corner rooms: a narrow light on each side. `blind` = those are only niches. */
function triple(f, e, t, y, h, o = {}) {
  const glass = [ROOM, ROOM, UNLIT][Math.floor(hash01(t * 7.1 + y * 3.3 + e.n[0] * 5) * 3)], frame = o.frame ?? TRIM;
  sash(f, e, t, y, 1.2, h, { ...o, frame, fw: 0.13, glass });
  for (const s of [-1, 1]) sash(f, e, t + s * 1.12, y, 0.5, h - (o.arch ?? 0), { frame, fw: 0.13, glass: o.blind ? WALL : glass, bars: [0, 0], cross: !o.blind && o.cross });
  for (const s of [-1, 1]) f.block(...on(e, t + s * 1.57), ...e.n, 0.14, y - 0.13, y + h + 0.13, 0.12, frame);
  if (o.arch) f.block(...on(e, t), ...e.n, 3.28, y + h + 0.13, y + h + 0.25, 0.13, frame);
}
/** Cornice on consoles with a flat gable, over the windows of the main floor. */
function gable(f, e, t, y, half, foot) {
  const [x, z] = on(e, t), P = front(e, t), w = half * 2, n = N3(e), top = 0.24 + half * 0.36, g = Math.min(half, 1.18);
  for (const s of half > 1.3 ? [-1.5, -0.74, 0.74, 1.5] : [-0.74, 0.74]) { f.block(...on(e, t + s), ...e.n, 0.2, y - 0.62, y, 0.26, TRIM); f.fine.block(...on(e, t + s), ...e.n, 0.16, y - 0.86, y - 0.62, 0.17, TRIM); f.block(...on(e, t + s), ...e.n, 0.22, foot, y - 0.86, 0.12, TRIM); }
  f.block(x, z, ...e.n, w - 0.3, y - 0.42, y, 0.12, TRIM); f.block(x, z, ...e.n, w, y, y + 0.2, 0.42, TRIM);
  f.tri(TRIM, P(-g, y + 0.2, 0.2), P(g, y + 0.2, 0.2), P(0, y + top, 0.2), n);
  for (const s of [-1, 1]) { // the raking cornice
    const a = [s * g, y + 0.2], b = [0, y + top], q = 0.17;
    f.quad(TRIM, P(...a, 0.42), P(...b, 0.42), P(b[0], b[1] + q, 0.42), P(a[0], a[1] + q * 0.4, 0.42), n);
    f.quad(TRIM, P(...a, 0.42), P(...b, 0.42), P(...b, 0.2), P(...a, 0.2), DOWN);
    f.quad(LEAD, P(a[0], a[1] + q * 0.4, 0.42), P(b[0], b[1] + q, 0.42), P(b[0], b[1] + q, 0), P(a[0], a[1] + q * 0.4, 0), UP);
  }
}
/** Stone parapet pierced with circles, between two local points; seen from both sides. */
function parapet(f, a, b, y, h = 0.78) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], r = (q, w, y0, y1, hex) => f.walls(strip([[a[0] + t[0] * q[0], a[1] + t[1] * q[0]], [a[0] + t[0] * q[1], a[1] + t[1] * q[1]]], w), y0, y1, hex);
  const cap = (y1, w, up) => f.quad(PALE, ...strip([a, b], w).map(([x, z]) => [x, y1, z]), up);
  r([0, l], 0.09, y, y + h, WALL); r([0, l], 0.15, y, y + 0.14, WALL); cap(y + 0.14, 0.15, UP); r([-0.05, l + 0.05], 0.17, y + h - 0.12, y + h, PALE); cap(y + h, 0.17, UP); cap(y + h - 0.12, 0.17, DOWN);
  for (const q of [0, l]) r([q - 0.14, q + 0.14], 0.15, y, y + h - 0.12, WALL);
  const n = Math.max(1, Math.round((l - 0.4) / 0.42)), v = y + h / 2 + 0.01;
  for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const q = 0.2 + ((l - 0.4) * (i + 0.5)) / n, m = [t[1] * s, -t[0] * s], c = [a[0] + t[0] * q + m[0] * 0.094, a[1] + t[1] * q + m[1] * 0.094], P = (k, rad) => [c[0] + t[0] * Math.cos((k * TAU) / 10) * rad, v + Math.sin((k * TAU) / 10) * rad, c[1] + t[1] * Math.cos((k * TAU) / 10) * rad];
    for (let k = 1; k < 9; k++) f.fine.tri(OAK, P(0, 0.13), P(k, 0.13), P(k + 1, 0.13), [m[0], 0, m[1]]);
  }
}
/** Balcony on heavy consoles. */
function balcony(f, e, t, half, consoles) {
  const Y = 6.42, D = 1.05, P = (u, d) => { const q = front(e, t)(u, 0, d); return [q[0], q[2]]; };
  f.block(...on(e, t), ...e.n, half * 2 + 0.2, Y - 0.3, Y - 0.1, D + 0.12, WALL); f.block(...on(e, t), ...e.n, half * 2 + 0.32, Y - 0.1, Y, D + 0.2, PALE);
  for (const u of consoles) { f.block(...P(u, 0), ...e.n, 0.3, Y - 0.62, Y - 0.3, 0.85, WALL); f.block(...P(u, 0), ...e.n, 0.28, Y - 0.95, Y - 0.62, 0.5, WALL); f.block(...P(u, 0), ...e.n, 0.26, Y - 1.35, Y - 0.95, 0.24, WALL); }
  parapet(f, P(-half, D), P(half, D), Y); parapet(f, P(-half, 0.1), P(-half, D), Y); parapet(f, P(half, D), P(half, 0.1), Y);
}
/** Round-topped roof window in an ornate dark frame. */
function dormer(f, x, z, nx, nz, louvres) {
  const y = 17.62, r = 0.66, s = 0.95, back = 4.6, P = (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d], line = (q) => [[q, 0], ...Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * q, s + Math.sin((i / 8) * Math.PI) * q]), [-q, 0]];
  const ring = line(r), crest = line(r + 0.17);
  ring.slice(1).forEach((b, i) => { const a = ring[i], c = crest[i], d = crest[i + 1], o = [(a[0] + b[0]) / 2, i && i < 9 ? (a[1] + b[1]) / 2 - s : 0], n = [nz * o[0], o[1], -nx * o[0]];
    f.quad(ZINC, P(...a, 0), P(...b, 0), P(...b, -back), P(...a, -back), n);
    f.quad(LEAD, P(...a, 0.1), P(...b, 0.1), P(...d, 0.1), P(...c, 0.1), [nx, 0, nz]); f.quad(LEAD, P(...c, 0.1), P(...d, 0.1), P(...d, -0.12), P(...c, -0.12), n); });
  f.window(x, z, nx, nz, y + 0.3, 0.9, 1.1, { arch: true, frame: LEAD, fw: 0.22, out: 0.09, bar: louvres ? LEAD : OAK, bars: louvres ? [0, 6] : [1, 1], lit: 0.3, ...(louvres ? { glass: IRON } : {}) });
  for (const [u, v, k] of [[0, s + r + 0.22, 0.13], [-0.52, s + r - 0.1, 0.09], [0.52, s + r - 0.1, 0.09], [-0.86, 0.2, 0.14], [0.86, 0.2, 0.14]]) f.fine.block(...((q) => [q[0], q[2]])(P(u, 0, 0)), nx, nz, k * 2, y + v - k, y + v + k, 0.13, LEAD);
}
/** Chimney of the study's photos: a panelled shaft under a flaring cornice and a curved lid. `turned`: its long side runs along z. */
function chimney(f, x, z, turned) {
  const w = 1.05, d = 0.55, [a, b] = turned ? [d, w] : [w, d], R = (k) => rect(x - a - k, x + a + k, z - b - k, z + b + k), y = DECK - 1.2, top = 22;
  f.walls(R(0.06), y, y + 1.5, LEAD); f.walls(R(0), y + 1.5, top, WALL);
  for (const [k, a, b] of [[0.08, -0.55, -0.35], [0.2, -0.35, -0.2], [0.36, -0.2, 0]]) f.band(R(0), top + a, top + b, k, PALE);
  const n = 6, V = (i, s, y = top + Math.sin((i / n) * Math.PI) * 0.34) => { const u = (w + 0.4) * ((2 * i) / n - 1), v = s * (d + 0.4); return turned ? [x + v, y, z + u] : [x + u, y, z + v]; };
  for (let i = 0; i < n; i++) { f.quad(ZINC, V(i, -1), V(i + 1, -1), V(i + 1, 1), V(i, 1), UP); for (const s of [-1, 1]) f.quad(PALE, V(i, s, top), V(i + 1, s, top), V(i + 1, s), V(i, s), turned ? [s, 0, 0] : [0, 0, s]); }
  f.quad(PALE, ...R(0.4).map(([a, b]) => [a, top, b]), DOWN);
}
/** Six-sided street lantern on an iron post. */
function lamp(p, x, z, y, h = 2.5) {
  p.cyl(0.05, 0.08, h, 8, IRON, x, y + h / 2, z); p.cyl(0.14, 0.17, 0.35, 8, IRON, x, y + 0.17, z); p.cyl(0.09, 0.05, 0.1, 8, IRON, x, y + h, z);
  p.cyl(0.2, 0.11, 0.42, 6, LAMP, x, y + h + 0.26, z); p.cyl(0.07, 0.25, 0.18, 6, IRON, x, y + h + 0.56, z); p.cyl(0.02, 0.05, 0.16, 6, IRON, x, y + h + 0.72, z);
}

function palace(p, f, drop) {
  const E = edges(BLOCK), [back, , , side, , , entry, , , park] = E, bays = [1, 5, 7, 11].map((i) => E[i]);
  // Ground floor of plaster drawn as ashlar, with small windows to the basement.
  f.walls(BLOCK, -drop, EAVE - 0.6, WALL); f.band(BLOCK, -drop, 0.95, 0.09, WALL); f.band(BLOCK, 0.95, 1.05, 0.13, PALE);
  for (let y = 1.6; y < 5.6; y += 0.53) f.band(BLOCK, y, y + 0.045, 0.012, JOINT); // thinner ones are not cut at the windows (recess() in facade.js)
  f.band(BLOCK, 5.72, 5.84, 0.1, PALE); f.band(BLOCK, 6.2, 6.3, 0.12, PALE);
  for (const e of E) if (e.len > 1) for (let t = 0.3; t < e.len - 0.2; t += 0.32) f.fine.block(...on(e, t), ...e.n, 0.17, 5.93, 6.1, 0.05, PALE); // the running ornament
  f.band(BLOCK, 6.42, 6.62, 0.16, TRIM); f.band(BLOCK, 11.45, 11.65, 0.16, TRIM);
  // Frieze, teeth, brackets and the wide eaves.
  f.band(BLOCK, 14.95, 15.05, 0.06, CORNICE); f.band(BLOCK, 15.42, 15.62, 0.14, CORNICE); f.band(BLOCK, 15.85, 16, 0.22, CORNICE);
  for (const e of E) if (e.len > 1) {
    for (let t = 0.12; t < e.len; t += 0.27) f.fine.block(...on(e, t), ...e.n, 0.13, 15.1, 15.36, 0.05, CORNICE);
    const n = Math.round(e.len / 0.82); for (let i = 0; i <= n; i++) f.block(...on(e, 0.15 + ((e.len - 0.3) * i) / n), ...e.n, 0.24, 16.12, 16.45, 0.95, CORNICE);
  }
  f.band(BLOCK, 16.45, 16.8, OVER - 0.12, CORNICE); f.band(BLOCK, 16.8, 17.08, OVER, CORNICE); f.band(BLOCK, 17.08, EAVE, OVER + 0.05, LEAD);
  const inner = BLOCK.map(([x, z]) => [Math.sign(x) * (A - 5), Math.abs(z) > 7 ? Math.sign(z) * (B - 5) : z]);
  f.slope(p.grow(BLOCK, OVER + 0.05), inner, EAVE, DECK, ZINC); f.quad(ZINC, ...rect(5 - A, A - 5, 5 - B, B - 5).map(([x, z]) => [x, DECK, z]), UP);
  // On the flat top: the glass roof over the stairs, nine chimneys round it, a low house for the lift, hatches and vents.
  f.walls(rect(-1.8, 1.9, -1.9, 5.3), DECK - 0.1, DECK + 0.5, LEAD); f.slope(rect(-1.9, 2, -2, 5.4), [[0.05, -2], [0.05, -2], [0.05, 5.4], [0.05, 5.4]], DECK + 0.5, DECK + 1.2, SKY);
  for (const z of [-2, 5.4]) f.tri(LEAD, [-1.9, DECK + 0.5, z], [2, DECK + 0.5, z], [0.05, DECK + 1.2, z], [0, 0, z]);
  for (let i = 0; i <= 6; i++) { const z = -1.94 + i * 1.213; for (const s of [-1, 1]) f.quad(LEAD, [0.05, DECK + 1.24, z - 0.04], [0.05, DECK + 1.24, z + 0.04], [0.05 + s * 1.97, DECK + 0.54, z + 0.04], [0.05 + s * 1.97, DECK + 0.54, z - 0.04], UP); }
  for (const [x, z] of [[6.9, -6.8], [6.9, -1.2], [6.9, 6.4], [-6, 6.5], [-6, -6.8]]) chimney(f, x, z);
  for (const [x, z] of [[-2.5, 8], [3.5, 8], [-2.8, -8.2], [3.5, -8.2]]) chimney(f, x, z, true);
  { const r = rect(0.3, 3.7, -6.2, -3); f.walls(r, DECK - 0.1, DECK + 1.1, LEAD); f.band(r, DECK + 1, DECK + 1.12, 0.12, ZINC); f.hip(0.3, 3.7, -6.2, -3, DECK + 1.12, DECK + 1.4, ZINC, { over: 0.12 }); }
  for (const [x, z, h] of [[-5.1, -4.2, 0.4], [-4.9, -1.3, 0.8], [-5.1, 0.6, 0.4], [-5.1, 2.9, 0.4], [4.7, 1.5, 0.5]]) f.walls(rect(x - 0.5, x + 0.5, z - 0.5, z + 0.5), DECK - 0.1, DECK + h, LEAD), f.quad(ZINC, ...rect(x - 0.5, x + 0.5, z - 0.5, z + 0.5).map(([a, b]) => [a, DECK + h, b]), UP);
  for (const z of [-9.6, -4.8, -2.4, 0, 2.4, 4.8, 9.6]) dormer(f, A - 0.55, z, 1, 0, z < -8);
  for (const z of [-9.6, -4, 0, 9.6]) dormer(f, 0.55 - A, z, -1, 0);
  for (const x of [-5.4, -1.8, 1.8, 5.4]) for (const s of [-1, 1]) dormer(f, x, s * (B - 0.55), 0, s);

  // Three floors of windows. Ground floor: splayed joints and a flat arch.
  const LOW = { frame: PALE, fw: 0.1, arch: 0.24 }, HIGH = { arch: 0.2, cross: false };
  const low = (e, t) => {
    sash(f, e, t, 1.95, 1.2, 2.7, LOW); f.block(...on(e, t), ...e.n, 1.9, 1.62, 1.8, 0.28, PALE);
    const P = front(e, t); for (let i = -3; i <= 3; i++) if (i) { const a = i * 0.21, b = i * 0.34, w = 0.02; f.fine.quad(JOINT, P(a - w, 4.86, 0.016), P(a + w, 4.86, 0.016), P(b + w, 5.6, 0.016), P(b - w, 5.6, 0.016), N3(e)); }
  };
  const main = (e, t) => { sash(f, e, t, 6.78, 1.2, 2.75); gable(f, e, t, 10.18, 1.14, 6.62); };
  const top = (e, t) => sash(f, e, t, 11.95, 1.2, 1.85, HIGH);
  for (const e of bays) {
    const m = e.len / 2;
    triple(f, e, m, 1.95, 2.7, { ...LOW, blind: e === E[1] }); f.block(...on(e, m), ...e.n, 3.6, 1.62, 1.8, 0.3, PALE);
    for (const u of [-1.45, -0.6, 0.6, 1.45]) f.fine.block(...on(e, m + u), ...e.n, 0.2, 1.15, 1.62, 0.2, PALE);
    f.block(...on(e, m), ...e.n, 0.3, 4.6, 5.3, 0.16, PALE);
    triple(f, e, m, 6.78, 2.75); gable(f, e, m, 10.18, 1.85, 6.62); triple(f, e, m, 11.95, 1.85, HIGH); balcony(f, e, m, 1.75, [-1.45, -0.55, 0.55, 1.45]);
    f.window(...on(e, m), ...e.n, 0.22, 0.8, 0.5, { frame: PALE, fw: 0.05, out: 0.13, glass: IRON, depth: 0.1, bars: [0, 0] });
  }
  for (const k of [0, 1, 2, 3, 4]) { const t = 1.2 + k * 2.4; if (k) low(side, t); main(side, t); top(side, t); }
  for (const t of [3, 6, 9]) { low(park, t); main(park, t); top(park, t); }
  balcony(f, park, 6, 4.35, [-4.05, -2.4, -0.8, 0.8, 2.4, 4.05]);
  for (let i = 0; i < 6; i++) { const t = 2.1 + i * 3.8; if (i !== 2) low(back, t); main(back, t); top(back, t); }
  for (const e of [side, park]) f.drains(e, 0.16, -drop, 15.4, { out: 0.2, hex: WALL });
  f.drains(back, 7.8, -drop, 15.4, { out: 0.2, hex: WALL });
  for (const t of [entry.len / 2 - 2.35, entry.len / 2 + 2.35]) f.drain(entry, t, 6.72, 15.4, { out: 0.2, hex: WALL });
  { // The door to Parkgatan, at the end of the row of windows, and the one to the yard.
    const Y = 1.02, door = (e, t, hex) => { f.window(...on(e, t), ...e.n, Y, 1.25, 3.6, { glass: hex, frame: PALE, fw: 0.14, bar: OAK, arch: 0.24, depth: 0.35 }); };
    door(side, 1.2, DARKDOOR); door(back, 2.1 + 2 * 3.8, DARKDOOR);
    p.steps(...on(side, 1.2, 0.09), ...side.n, 1.7, Y, 1.1); p.steps(...on(back, 9.7, 0.09), ...back.n, 1.7, Y, 0.9);
    for (const [x, z] of PILLARS) { const r = rect(x - 0.24, x + 0.24, z - 0.24, z + 0.24), g = p.ground(x, z); f.walls(r, g - 0.4, g + 0.35, FOOT); f.walls(p.grow(r, -0.03), g + 0.35, g + 1.15, WALL); f.band(r, g + 1.15, g + 1.27, 0.05, PALE); f.quad(PALE, ...r.map(([a, b]) => [a, g + 1.27, b]), UP); lamp(p, x, z, g + 1.27, 0.9); }
  }

  // Front to Södra vägen: four columns before the door and a glass house on either side.
  for (const u of [-8.6, -4.35, 4.35, 8.6]) { const t = A + u; main(entry, t); top(entry, t); f.block(...on(entry, t), ...entry.n, 1.75, 6.62, 6.76, 0.34, TRIM); for (const s of [-0.62, 0.62]) f.fine.block(...on(entry, t + s), ...entry.n, 0.2, 6.02, 6.42, 0.24, WALL); }
  triple(f, entry, A, 7.05, 2.5); gable(f, entry, A, 10.18, 1.85, 6.9); triple(f, entry, A, 11.95, 1.85, HIGH);
  const stage = rect(-3.6, 3.6, B - 0.05, PORCH), lintel = rect(-3.35, 3.35, B - 0.05, PORCH - 0.2), CAP = 5.75;
  f.walls(stage, -drop, FLOOR, FOOT); f.quad(SLATE, ...stage.map(([x, z]) => [x, FLOOR, z]), UP); p.bare(...stage);
  for (const x of [-2.93, -1.3, 1.3, 2.93]) {
    const z = 16.75; p.box(0.74, 0.16, 0.74, WALL, x, FLOOR + 0.08, z); p.cyl(0.33, 0.35, 0.14, 16, WALL, x, FLOOR + 0.22, z); p.cyl(0.24, 0.29, CAP - 0.32 - FLOOR - 0.28, 16, WALL, x, (CAP - 0.32 + FLOOR + 0.28) / 2, z); p.cyl(0.35, 0.25, 0.16, 16, WALL, x, CAP - 0.22, z); p.box(0.74, 0.14, 0.74, WALL, x, CAP - 0.07, z);
    f.block(x, B, 0, 1, 0.52, FLOOR, CAP, 0.16, WALL); f.block(x, B, 0, 1, 0.66, CAP - 0.28, CAP, 0.24, PALE);
  }
  f.walls(lintel, CAP, 6.3, WALL); f.quad(CEILING, ...lintel.map(([x, z]) => [x, CAP, z]), DOWN); f.band(lintel, 6.02, 6.1, 0.05, PALE);
  for (const e of edges(lintel).slice(1)) for (let t = 0.1; t < e.len; t += 0.24) f.fine.block(...on(e, t), ...e.n, 0.13, 6.3, 6.44, 0.14, PALE);
  f.walls(lintel, 6.3, 6.5, WALL); f.band(lintel, 6.44, 6.72, 0.38, PALE); f.quad(ZINC, ...lintel.map(([x, z]) => [x, 6.72, z]), UP);
  { const x = 3.3, z = PORCH - 0.25; parapet(f, [-x, z], [x, z], 6.72, 0.85); for (const s of [-1, 1]) parapet(f, [s * x, B + 0.1], [s * x, z], 6.72, 0.85); for (const s of [-1.3, 1.3]) f.walls(rect(s - 0.16, s + 0.16, z - 0.17, z + 0.17), 6.72, 7.55, WALL); }
  f.window(...on(entry, A), 0, 1, FLOOR + 0.01, 1.55, 3.9, { glass: DOOR, frame: DOOR, fw: 0.12, bar: DOOR, panes: true, depth: 0.3 });
  for (const s of [-1, 1]) sash(f, entry, A + s * 2.1, FLOOR + 0.3, 1, 3.5, { frame: PALE, fw: 0.06, glass: LIT, bars: [0, 0] });
  p.steps(0, PORCH, 0, 1, 2.5, FLOOR, 0.31);
  for (const x of [-1.525, 1.525]) { const r = rect(x - 0.225, x + 0.225, PORCH, PORCH + 1.5); f.walls(r, -drop, 1.1, FOOT); f.quad(FOOT, ...r.map(([a, b]) => [a, 1.1, b]), UP); }
  for (const s of [-1, 1]) glassHouse(f, s, drop);
  garden(p, f);
}

/** Cast iron and glass on a foot of dark granite, under a quarter-round glass roof. */
function glassHouse(f, s, drop) {
  const [a, b, z0, z1] = GLASSHOUSE, R = s > 0 ? rect(a, b, z0 - 0.05, z1) : rect(-b, -a, z0 - 0.05, z1), out = s * b, S0 = 2.1, S1 = 5, TOP = 1.0;
  f.walls(R, -drop, 0.75, FOOT); f.band(R, -drop, 0.75, 0.14, FOOT); f.walls(R, 0.75, S0, FOOT); f.band(R, 1.3, 1.42, 0.05, FOOT); f.band(R, S0, S0 + 0.13, 0.17, TRIM);
  const E = edges(R), long = E[2], [outer, porch] = s > 0 ? [E[1], E[3]] : [E[3], E[1]];
  for (const [e, n] of [[long, 5], [outer, 2], [porch, 2]]) {
    for (let i = 0; i < n; i++) f.quad(ROOM, ...[[i, S0 + 0.13], [i + 1, S0 + 0.13], [i + 1, S1 - 0.2], [i, S1 - 0.2]].map(([k, y]) => { const q = on(e, (e.len * k) / n); return [q[0], y, q[1]]; }), N3(e));
    f.grid(e, S0 + 0.13, S1 - 0.2, e.len / n / 2, 2, OAK, 0.045, 0.03);
    for (let i = 0; i <= n; i++) { const q = on(e, Math.min(e.len - 0.1, Math.max(0.1, (e.len * i) / n))); f.block(...q, ...e.n, 0.17, S0 + 0.13, S1 - 0.2, 0.12, TRIM); f.block(...q, ...e.n, 0.26, S1 - 0.5, S1 - 0.2, 0.19, TRIM); f.fine.block(...q, ...e.n, 0.24, S0 + 0.13, S0 + 0.36, 0.17, TRIM); }
  }
  f.band(R, S1 - 0.2, S1 + 0.1, 0.2, TRIM); f.walls(R, S1 - 0.2, S1 + 0.1, TRIM);
  // The roof: a quarter of an ellipse from the wall plate up to the house, a rib over each post.
  const n = 8, deep = z1 - z0 + 0.12, V = (x, i, k = 0) => { const q = (i / n) * Math.PI / 2; return [x, S1 + 0.1 + Math.sin(q) * (TOP + k), z0 + Math.cos(q) * (deep + k)]; }, x0 = Math.min(s * a, out), x1 = Math.max(s * a, out);
  for (let i = 0; i < n; i++) {
    const m = ((i + 0.5) / n) * Math.PI / 2, N = [0, Math.sin(m) * deep, Math.cos(m)], span = (u, w, k, hex) => f.quad(hex, V(u, i, k), V(w, i, k), V(w, i + 1, k), V(u, i + 1, k), N);
    span(x0, x1, 0, GLASS); for (let k = 0; k <= 10; k++) { const x = x0 + ((x1 - x0) * k) / 10, w = k % 2 ? 0.02 : 0.045; span(Math.max(x0, x - w), Math.min(x1, x + w), 0.03, k % 2 ? OAK : TRIM); }
    for (const [x, o] of [[out, s], [s * a, -s]]) { // both ends: glass behind a rim
      const G = (q, w, d) => { const v = V(x, q); return [x + o * d, S1 + 0.1 + (v[1] - S1 - 0.1) * w, z0 + (v[2] - z0) * w]; };
      f.tri(ROOM, G(i, 1, 0), G(i + 1, 1, 0), G(0, 0, 0), [o, 0, 0]);
      for (const [w0, w1] of [[0.88, 1.02], [0.6, 0.65]]) f.quad(TRIM, G(i, w0, 0.05), G(i + 1, w0, 0.05), G(i + 1, w1, 0.05), G(i, w1, 0.05), [o, 0, 0]);
    }
  }
  for (let j = 0; j < 4; j++) for (let k = 0; k < 10; k++) { // rings between the two rims
    const q = ((j + 0.5) / 4) * Math.PI / 2, c = [Math.cos(q) * deep * 0.765, Math.sin(q) * TOP * 0.765], W = (i, r) => [out + s * 0.05, S1 + 0.1 + c[1] + Math.sin((i * TAU) / 10) * r, z0 + c[0] + Math.cos((i * TAU) / 10) * r];
    f.fine.quad(TRIM, W(k, 0.1), W(k + 1, 0.1), W(k + 1, 0.14), W(k, 0.14), [s, 0, 0]);
  }
}

/** Gravel with a strip of planting along the fence, slabs to the doors, and the tall iron fence. */
function garden(p, f) {
  ground(p, f, [FENCE_W + 1.5, FENCE_X - 1.3, B, FENCE_Z - 1.3], GRAVEL); ground(p, f, [FENCE_W + 1.5, -A, -13, B], GRAVEL); ground(p, f, [A - 0.2, FENCE_X - 1.3, -14.4, B], GRAVEL);
  ground(p, f, [-1.5, 1.5, PORCH, FENCE_Z + 0.6], SLATE, 0.06); ground(p, f, [A - 0.2, FENCE_X + 0.5, -6, -3.6], SLATE, 0.06);
  const spike = (x, z, t, y, h) => { for (const s of [1, -1]) { const n = [t[1] * s, 0, -t[0] * s], P = (u, v) => [x + t[0] * u, y + v, z + t[1] * u]; f.fine.quad(IRON, P(-0.012, 0.1), P(0.012, 0.1), P(0.012, h), P(-0.012, h), n); f.fine.tri(IRON, P(-0.045, h), P(0.045, h), P(0, h + 0.17), n); } };
  const post = (x, z) => { const y = p.ground(x, z); p.cyl(0.055, 0.075, 2, 8, IRON, x, y + 0.95, z); p.cyl(0.11, 0.13, 0.3, 8, IRON, x, y + 0.1, z); p.cyl(0.1, 0.07, 0.08, 8, IRON, x, y + 1.98, z); p.cyl(0.05, 0.11, 0.1, 8, IRON, x, y + 2.16, z); p.cyl(0.11, 0.06, 0.09, 8, IRON, x, y + 2.07, z); };
  const panel = (a, b, y0, y1) => { // rods with spear heads, and a band of crosses under the upper rail
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.round(l / 0.17), Y = (q) => y0 + ((y1 - y0) * q) / l, at = (q, v) => [a[0] + t[0] * q, Y(q) + v, a[1] + t[1] * q];
    for (const s of [1, -1]) { const N = [t[1] * s, 0, -t[0] * s]; for (const [v, h] of [[0.12, 0.05], [1.12, 0.04], [1.5, 0.05]]) f.quad(IRON, at(0, v), at(l, v), at(l, v + h), at(0, v + h), N);
      for (let i = 0; i < n; i += 2) for (const [u, v] of [[1.15, 1.51], [1.51, 1.15]]) { const q0 = (l * i) / n, q1 = Math.min(l, (l * (i + 2)) / n); f.fine.quad(IRON, at(q0, u), at(q1, v), at(q1, v + 0.03), at(q0, u + 0.03), N); } }
    for (let i = 0; i < n; i++) { const q = (l * (i + 0.5)) / n, c = at(q, 0); spike(c[0], c[2], t, c[1], i % 2 ? 1.58 : 1.72); }
  };
  runs().forEach(([a, b], r) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.7)), at = (i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let i = 0; i <= n; i++) post(...at(i));
    for (let i = 0; i < n; i++) {
      panel(at(i), at(i + 1), p.ground(...at(i)), p.ground(...at(i + 1)));
      const s = 0.3 + 0.4 * hash01(r * 41 + i), [x, z] = [a[0] + ((b[0] - a[0]) * (i + s)) / n - t[1] * 0.75, a[1] + ((b[1] - a[1]) * (i + s)) / n + t[0] * 0.75]; // the bed inside the fence
      if (z > -13) shrub(f, [x, p.ground(x, z) - 0.05, z], 0.55 + s * 0.5, 0.45 + s * 0.4, [0, 3, 2][(r + i) % 3], r * 100 + i);
    }
  });
  // The gates stand open: each leaf turned into the garden.
  for (const [q, w] of leaves()) panel(q, w, p.ground(...q) + 0.03, p.ground(...q) + 0.03);
  for (const [x, z] of [[-3.4, 19.3], [3.4, 19.3], [-14.6, 9.4], [14.6, 9.4], [-14.6, -9.4], [14.6, -9.4]]) lamp(p, x, z, p.ground(x, z) - 0.05);
}

/** Coach house: walls with blind arches to the lawn, a roof that falls to the yard, three pairs of doors; and the pergola of 2024. */
function coachHouse(p, f, drop) {
  const [x0, x1, z0, z1] = [-9.8, -5, -28.3, -17.6], R = SHED, [north, yard, south, lawn] = edges(R), H = 4.7, LOW = 3.4;
  for (const e of [north, south, lawn]) { // parapet walls: the short ones step down towards the yard
    f.walls(rect(...(e === lawn ? [x0, x0 + 0.45, z0, z1] : e === north ? [x0, x1, z0, z0 + 0.45] : [x0, x1, z1 - 0.45, z1])), -drop, H - 0.5, WALL);
    const n = e === lawn ? 5 : 2, w = e.len / n, P = (t) => front(e, t);
    for (let i = 0; i < n; i++) {
      const t = w * (i + 0.5), r = w / 2 - 0.36, Q = P(t), spring = 2.35, a = 0.09, arc = (k, q, d) => Q(Math.cos((k / 12) * Math.PI) * q, spring + Math.sin((k / 12) * Math.PI) * q, d);
      for (let k = 0; k < 12; k++) { f.quad(TRIM, arc(k, r, a), arc(k + 1, r, a), arc(k + 1, r + 0.24, a), arc(k, r + 0.24, a), N3(e)); f.quad(TRIM, arc(k, r, a), arc(k + 1, r, a), arc(k + 1, r, 0), arc(k, r, 0), DOWN); f.quad(TRIM, arc(k, r + 0.24, a), arc(k + 1, r + 0.24, a), arc(k + 1, r + 0.24, 0), arc(k, r + 0.24, 0), UP); }
    }
    for (let i = 0; i <= n; i++) { const t = Math.min(e.len - 0.3, Math.max(0.3, w * i)); f.block(...on(e, t), ...e.n, 0.6, -drop, 2.15, 0.12, TRIM); f.block(...on(e, t), ...e.n, 0.72, 2.15, 2.35, 0.2, TRIM); f.fine.block(...on(e, t), ...e.n, 0.34, 0.6, 1.9, 0.14, WALL); }
    f.block(...on(e, e.len / 2), ...e.n, e.len + 0.1, -drop, 0.35, 0.18, FOOT);
  }
  const caps = [rect(x0, x0 + 0.45, z0, z1), rect(x0, x1, z0, z0 + 0.45), rect(x0, x1, z1 - 0.45, z1)];
  for (const r of caps) { f.walls(r, H - 0.5, H, WALL); f.band(r, H - 0.62, H - 0.42, 0.1, TRIM); f.band(r, H - 0.12, H, 0.2, TRIM); f.band(r, H, H + 0.06, 0.24, LEAD); f.quad(LEAD, ...r.map(([x, z]) => [x, H + 0.06, z]), UP); }
  const Z0 = z0 + 0.45, Z1 = z1 - 0.45, X1 = x1 + 0.35; // the lean-to roof between them
  f.quad(ZINC, [x0 + 0.45, H - 0.35, Z0], [x0 + 0.45, H - 0.35, Z1], [X1, LOW, Z1], [X1, LOW, Z0], UP); f.quad(OAK, [x1 - 0.2, LOW, Z0], [x1 - 0.2, LOW, Z1], [X1, LOW - 0.05, Z1], [X1, LOW - 0.05, Z0], DOWN); f.quad(LEAD, [X1, LOW - 0.16, Z0], [X1, LOW - 0.16, Z1], [X1, LOW, Z1], [X1, LOW, Z0], [1, 0, 0]);
  f.quad(WALL, [x1 - 0.2, -drop, Z0], [x1 - 0.2, -drop, Z1], [x1 - 0.2, LOW, Z1], [x1 - 0.2, LOW, Z0], [1, 0, 0]);
  for (let i = 0; i < 3; i++) { const z = Z0 + ((Z1 - Z0) * (i + 0.5)) / 3; f.window(x1 - 0.2, z, 1, 0, Math.max(0, p.ground(x1, z) + YARD + 0.03), 2.9, 2.95, { glass: DARKDOOR, frame: PALE, fw: 0.12, bars: [3, 1], fan: false, depth: 0.08 }); }

  // Yard: setts over the driveway of the map, which would run through the pergola as asphalt.
  ground(p, f, [-5.2, 6.9, -31, -13.3], SETTS, YARD); ground(p, f, [6.9, 19.5, -17.3, -14.5], SETTS, YARD); ground(p, f, [-2.4, 4.7, -28.6, -18.9], SLATE, YARD + 0.02);
  // Pergola: four rows of posts with brackets, beams along and rafters across.
  const top = 3.05;
  for (const x of PERGOLA_X) {
    for (const z of PERGOLA_Z) {
      const g = p.ground(x, z); p.box(0.3, 0.45, 0.3, PALE, x, g + 0.2, z); p.cyl(0.085, 0.1, top - g, 8, PALE, x, (top + g) / 2, z);
      for (const s of [-1, 1]) { f.block(x - 0.05, z + s * 0.1, 0, s, 0.1, top - 0.34, top, 0.24, PALE); f.block(x - 0.05, z + s * 0.1, 0, s, 0.1, top - 0.16, top, 0.45, PALE); }
    }
    p.box(0.14, 0.24, 9.9, PALE, x, top + 0.12, -23.75);
  }
  for (let i = 0; i < 24; i++) p.box(7.1, 0.16, 0.07, PALE, 1.15, top + 0.32, -28.5 + (i * 9.5) / 23);
}

/** The stable: two floors, stone-coloured quoins, arched windows between blind niches, and a louvred turret on the ridge. */
function stable(p, f, drop) {
  const [x0, x1, z0, z1] = [7, 17.9, -31.8, -17.4], R = STABLE, E = edges(R), T = 8.5, MID = 4.3, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  f.walls(R, -drop, T, WALL); f.band(R, -drop, 0.45, 0.1, FOOT); f.band(R, MID, MID + 0.16, 0.08, TRIM); f.band(R, T - 0.75, T - 0.62, 0.08, CORNICE);
  for (const e of E) { const n = Math.round(e.len / 0.85); for (let i = 0; i <= n; i++) f.block(...on(e, 0.12 + ((e.len - 0.24) * i) / n), ...e.n, 0.16, T - 0.38, T - 0.12, 0.72, CORNICE); }
  f.band(R, T - 0.12, T + 0.14, 0.95, CORNICE); f.hip(x0, x1, z0, z1, T + 0.14, 10.9, ZINC, { over: 1, end: 5.2 });
  for (const e of E) for (const s of [0, 1]) for (let y = 0.5, i = 0; y < T - 0.9; y += 0.52, i++) { const w = i % 2 ? 0.42 : 0.68; f.block(...on(e, s ? e.len - w / 2 : w / 2), ...e.n, w, y, y + 0.46, 0.06, TRIM); }
  // Turret with louvres and a gilt vane.
  { const r = rect(cx - 0.85, cx + 0.85, cz - 0.85, cz + 0.85); f.walls(r, 10, 12.4, WALL); f.band(r, 10.6, 10.75, 0.08, LEAD); f.band(r, 12.3, 12.5, 0.3, PALE); f.hip(cx - 0.85, cx + 0.85, cz - 0.85, cz + 0.85, 12.5, 13, ZINC, { over: 0.34 });
    for (const e of edges(r)) f.window(...on(e, 0.85), ...e.n, 11.1, 0.7, 0.9, { glass: IRON, frame: PALE, bar: TRIM, fw: 0.07, bars: [0, 5], depth: 0.12 });
    p.cyl(0.02, 0.02, 0.9, 5, IRON, cx, 13.4, cz); p.box(0.03, 0.22, 0.42, C.gold, cx, 13.65, cz); }
  const upper = (e, t) => { sash(f, e, t, 5.55, 1.05, 1.65, { arch: 0.24, fw: 0.16, bars: [1, 0], cross: false }); for (const s of [-1, 1]) f.window(...on(e, t + s * 1.05), ...e.n, 5.55, 0.48, 1.45, { frame: TRIM, fw: 0.13, glass: WALL, arch: 0.2, bars: [0, 0], depth: 0.1 }); f.block(...on(e, t), ...e.n, 3, 5.12, 5.36, 0.26, TRIM); for (const s of [-1.2, 0, 1.2]) f.fine.block(...on(e, t + s), ...e.n, 0.18, 4.86, 5.12, 0.16, TRIM); };
  const lower = (e, t) => { for (const s of [-1, 0, 1]) sash(f, e, t + s * 0.85, 1.75, s ? 0.5 : 0.8, 1.7, { fw: 0.14, cross: false, bars: [s ? 0 : 1, 0], glass: hash01(t * 3 + e.n[0]) < 0.5 ? ROOM : UNLIT }); f.block(...on(e, t), ...e.n, 2.6, 1.36, 1.58, 0.22, TRIM); };
  const portal = (e, t, w) => { const [x, z] = on(e, t, 0.6), y = p.ground(x, z) + YARD + 0.14; f.window(...on(e, t), ...e.n, y, w, 3.1, { glass: DARKDOOR, bar: OAK, frame: TRIM, fw: 0.22, arch: 0.24, panes: true, depth: 0.25 }); f.block(...on(e, t), ...e.n, w + 0.5, y - 0.6, y + 0.01, 0.7, FOOT); };
  const [back, street, , yard] = E, end = E[2];
  for (const t of [2.6, 5.7, 8.7, 11.8]) { upper(street, t); lower(street, t); upper(yard, t); }
  for (const t of [2.4, 8.5]) lower(yard, t); for (const t of [5.6, 11.8]) portal(yard, t, 2);
  for (const t of [3, 7.9]) { upper(end, t); upper(back, t); lower(back, t); }
  lower(end, 7.9); portal(end, 3, 1.25);
}
