// The auction house at Klippan, Banehagsgatan 20: a brick works of around 1900 (guess) with a low middle part, bent in plan, between two towers of two floors under
// slate roofs, and a high flat-roofed house of our own time behind it. Along x runs west (-) to east (+), -z is north, towards the river; heights over the ground at the gateway.
// Plan from the map, eaves from the city's base map, roofs from its aerial photo of 2025, the gateway, the first bay and the west tower's front read off a photo of the north side
// (docs/reference/sveahuset-dickson-auction-house.md). Guesses: every other wall, which repeats what the photo shows, the height of the slate roofs, all of the house behind but its outline and height.
import { pointInRing } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, LIT, rect, UNLIT, wall } from './facade.js';

const BRICK = paint('#a0654f', 'brick'), ARCH = paint('#8d533f', 'brick'), LATER = paint('#80594b', 'brick'), GRANITE = paint('#8f8a83', 'granite'), STONE = paint('#cfc9bb', 'step'), PLASTER = paint('#d5d1c6', 'ochre'), SLATE = paint('#5f666b', 'slate');
const GREEN = paint('#66705a', 0), PANEL = paint('#5a624b', 0), DOOR = paint('#5d7d72', 'wood'), ZINC = paint('#59646d', 0), SEDUM = paint('#575138', 0), DARK = paint('#33383b', 0), BARREL = paint('#3f362e', 'wood'), BOX = paint('#3f5a2c', 0);

const WEST = rect(-22.6, -10.7, -1.6, 13.6), EAST = [[20.64, 6.76], [31.3, 10.8], [25.7, 25.6], [15.04, 21.56]];
const LOW = [[-10.7, -0.3], [0, 0], [20.2, 7.9], [15.6, 20.1], [-4.3, 14], [-10.7, 13]];
const BEHIND = [[-16.8, 14.2], [-4.3, 16.3], [21.8, 25.3], [19.8, 31.9], [-0.6, 32.3], [-0.4, 39.6], [-16.4, 45.2]];
const LINK = [[-16.8, 13.6], [-10.7, 13.6], [-10.7, 13], [-4.3, 14], [-4.3, 16.3], [-16.8, 14.2]]; // between the west tower, the low part and the house behind
const EAVES = 5.6, FLAT = 7.4, TOWER = 8, TOP = 12.5, GATE = 8.2; // GATE = middle of the gateway, from the west tower
const HALF_BAY = 2.41; // half the width of a bay's white field and its brick edge
const BARRELS = [[-4.75, -0.95], [0.1, -0.85]];

export default [
  { name: 'Klippan, auction house', at: [-3724, 1999], origin: [-3724.2, 1979.8], heading: 0, door: [-2.5, -1.5], fine: true, build,
    solids: BARRELS.map(([x, z]) => rect(x - 0.4, x + 0.4, z - 0.4, z + 0.4)) },
];

const up = ([x, z], y) => [x, y, z];
/** Points on a wall round (x, z): u along it, v up from y, d out of it. */
const face = (x, z, [nx, nz], y = 0) => (u, v, d = 0) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d];

function build(p, f, drop, ground) {
  for (const ring of [WEST, EAST]) tower(p, f, ring, drop);
  middle(p, f, drop); behind(p, f, drop, ground);
  for (const [x, z] of BARRELS) { const y = ground(x, z); p.cyl(0.36, 0.3, 0.55, 10, BARREL, x, y + 0.27, z); p.ball(0.36, BOX, x, y + 0.82, z); }
}

/** Window under a flat brick arch, with white stones at the ends of the arch, half way up and under the sill. */
function dressed(f, e, t, y, w, h, stones = true) {
  const rise = w * 0.24, [x, z] = at(e, t), n = [e.n[0], 0, e.n[1]], P = face(x, z, e.n, y), hw = w / 2;
  f.window(x, z, ...e.n, y, w, h, { frame: GREEN, fw: 0.07, out: 0.02, depth: 0.24, arch: rise, bars: [2, 4], thick: 0.018, lit: 0.35 });
  const edge = (k, r) => { const u = -1 + k / 3; return [u * (hw + 0.07 + r * 0.35), h - rise + (rise + 0.07) * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + r]; };
  for (let k = 0; k < 6; k++) { const [a, b, c, d] = [edge(k, 0), edge(k + 1, 0), edge(k + 1, 0.36), edge(k, 0.36)]; f.fine.quad(ARCH, P(...a, 0.03), P(...b, 0.03), P(...c, 0.03), P(...d, 0.03), n); }
  f.block(x, z, ...e.n, w + 0.36, y - 0.22, y - 0.07, 0.13, GRANITE);
  if (stones) for (const s of [-1, 1]) for (const [v, high] of [[h - rise - 0.05, 0.42], [h * 0.58, 0.26], [-0.22, 0.34]]) { const q = P(s * (hw + 0.19), v, 0); f.fine.block(q[0], q[2], ...e.n, 0.24, q[1], q[1] + high, 0.04, STONE); }
}

/** Brick steps under the eaves. */
function corbels(f, e, y) {
  const n = Math.round(e.len / 0.36), m = e.len / 2;
  f.block(...at(e, m), ...e.n, e.len, y - 0.14, y, 0.2, BRICK); f.block(...at(e, m), ...e.n, e.len, y - 0.62, y - 0.54, 0.05, ARCH);
  for (let i = 0; i < n; i++) f.fine.block(...at(e, ((i + 0.5) * e.len) / n), ...e.n, 0.17, y - 0.42, y - 0.14, 0.13, ARCH);
}

/** Two floors under a hipped slate roof with roof lights; the corners run clockwise from the north-west. */
function tower(p, f, ring, drop) {
  const [north, east, south, west] = edges(ring), lip = p.grow(ring, 0.4), high = TOWER + 3.1, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  f.band(ring, -drop, 0.6, 0.09, GRANITE); f.walls(ring, -drop, TOWER, BRICK);
  for (const e of [north, east, south, west]) {
    const long = e === east || e === west; // on a short side the outer two of the three windows below stand closer to the middle
    const free = (t, w) => ![-w, w].some((d) => [LOW, LINK, BEHIND].some((r) => pointInRing(...at(e, t + d, 0.3), r.flat()))); // nothing built against the wall here
    const window = (t, y, w, h) => { if (free(t, w / 2 + 0.1)) dressed(f, e, t, y, w, h); };
    for (let i = 0, n = long ? 4 : 3; i < n; i++) window(((i + 0.5 + (long ? 0 : (1 - i) * 0.22)) * e.len) / n, 0.95, 1.25, 2.95);
    for (let i = 0, n = long ? 5 : 4; i < n; i++) window(((i + 0.5) * e.len) / n, 5.05, 0.95, 2.05);
    corbels(f, e, TOWER); f.quad(DARK, up(e.a, TOWER), up(e.b, TOWER), up(at(e, e.len + 0.4, 0.4), TOWER), up(at(e, -0.4, 0.4), TOWER), [0, -1, 0]);
    f.drain(e, 0.3, -drop, TOWER, { out: 0.12, hex: ZINC });
  }
  const m = mid(lip[0], lip[1]), n = mid(lip[2], lip[3]), ridge = (k) => [m[0] + (n[0] - m[0]) * k, m[1] + (n[1] - m[1]) * k], R = [ridge(0.38), ridge(0.38), ridge(0.62), ridge(0.62)];
  f.slope(lip, R, TOWER + 0.1, high, SLATE); f.walls(lip, TOWER, TOWER + 0.1, ZINC);
  // Roof lights lying on the slopes: one large on each short side, two on each long one.
  const light = (i, u, v, w, h) => {
    const j = (i + 1) % 4, P = (a, b) => { const s = [0, 1].map((k) => lip[i][k] + (lip[j][k] - lip[i][k]) * a), t = [0, 1].map((k) => R[i][k] + (R[j][k] - R[i][k]) * a); return [s[0] + (t[0] - s[0]) * b, TOWER + 0.22 + (high - TOWER - 0.1) * b, s[1] + (t[1] - s[1]) * b]; };
    const o = [0, 1, 0], q = (g, d, hex) => f.quad(hex, ...[[u - w - g, v - h - g], [u + w + g, v - h - g], [u + w + g, v + h + g], [u - w - g, v + h + g]].map(([a, b]) => { const c = P(a, b); c[1] += d; return c; }), o);
    q(0.012, 0, DARK); q(0, 0.03, UNLIT);
  };
  for (const i of [0, 2]) light(i, 0.5, 0.42, 0.13, 0.2); for (const i of [1, 3]) for (const u of [0.38, 0.62]) light(i, u, 0.42, 0.06, 0.14);
}

/** The low part between the towers: the green gateway, bays with a white field over an arched window, a strip of glass along the eaves. */
function middle(p, f, drop) {
  const [a, b, , ...back] = edges(LOW).slice(0, 5), front = [a, b]; // the two walls against the towers are left out
  for (const [e, t0, t1] of [[a, 0, GATE - 1.9], [a, GATE + 1.9, a.len], [b, 0, b.len]]) f.block(...at(e, (t0 + t1) / 2), ...e.n, t1 - t0, -drop, 0.6, 0.09, GRANITE);
  const piece = (e, t0, t1, y0) => wall(f, { ...e, a: at(e, t0), b: at(e, t1) }, y0, EAVES, BRICK);
  piece(a, 0, GATE - 1.9, -drop); piece(a, GATE - 1.9, GATE + 1.9, 4.87); piece(a, GATE + 1.9, a.len, -drop); piece(b, 0, b.len, -drop); for (const e of front) corbels(f, e, EAVES - 0.08);
  for (const e of back) wall(f, e, -drop, FLAT + 0.15, BRICK);
  bay(f, a, 3.28); gateway(p, f, a, GATE);
  for (let i = 0; i < 4; i++) bay(f, b, ((i + 0.5) * b.len) / 4);
  for (const [e, t] of [[a, 0.35], [b, b.len - 0.35], [b, b.len / 2]]) f.drain(e, t, -drop, EAVES - 0.1, { out: 0.22, hex: ZINC });
  // Glass from the eaves up to the planted roof.
  const lip = [at(a, 0, 0.3), p.grow(LOW, 0.3)[1], at(b, b.len, 0.3)], head = [at(a, 0, -1.5), p.grow(LOW, -1.5)[1], at(b, b.len, -1.5)];
  front.forEach((e, i) => {
    const n = Math.round(e.len / 1.15), N = [e.n[0], 0.9, e.n[1]], P = (t, d) => { const q = (s) => [s[i][0] + (s[i + 1][0] - s[i][0]) * t, s[i][1] + (s[i + 1][1] - s[i][1]) * t], o = q(lip), h = q(head); return [up(o, EAVES), up(h, FLAT)].map((v) => [v[0] + e.n[0] * d, v[1] + d, v[2] + e.n[1] * d]); };
    for (let k = 0; k < n; k++) { const [o, h] = P(k / n, 0), [q, r] = P((k + 1) / n, 0); f.quad(k % 5 === 2 ? LIT : UNLIT, o, q, r, h, N); }
    for (let k = 0; k <= n; k++) { const w = 0.045 / e.len, [o, h] = P(k / n - w, 0.04), [q, r] = P(k / n + w, 0.04); f.quad(ZINC, o, q, r, h, N); }
    wall(f, { ...e, a: lip[i], b: lip[i + 1] }, EAVES - 0.16, EAVES + 0.03, ZINC); f.quad(ZINC, up(e.a, EAVES - 0.16), up(e.b, EAVES - 0.16), up(lip[i + 1], EAVES - 0.16), up(lip[i], EAVES - 0.16), [0, -1, 0]);
  });
  lid(f, [...head, ...LOW.slice(3)], [4, 9], FLAT, SEDUM);
  f.walls(LINK, -drop, FLAT, BRICK); lid(f, LINK, [-10.7, 14.3], FLAT, SEDUM);
}

/** A bay: arched window, and over it a white plaster field whose upper edge is stepped in brick. */
function bay(f, e, t) {
  const [x, z] = at(e, t), n = [e.n[0], 0, e.n[1]], hw = HALF_BAY, W = face(x, z, e.n), P = (u, v) => W(u, v, 0.015);
  const field = (u0, u1, v0, v1) => f.fine.quad(PLASTER, P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), n);
  field(-hw + 0.3, hw - 0.3, 3.95, 4.42); for (const s of [-1, 1]) { field(s * 1.02, s * (hw - 0.3), 3.25, 3.95); field(s * 1.3, s * (hw - 0.3), 2.95, 3.25); }
  for (let u = -hw + 0.3; u < hw - 0.4; u += 0.36) field(u, u + 0.18, 4.42, 4.6); // teeth
  dressed(f, e, t, 1, 1.65, 2.9, false);
  for (const s of [-1, 1]) { const q = P(s * 1.03, 0); f.fine.block(q[0], q[2], ...e.n, 0.36, 2.62, 2.86, 0.05, STONE); }
}

/** The gateway, filled with green boards; double door, arched glass over it. */
function gateway(p, f, e, t) {
  const [x, z] = at(e, t), n = [e.n[0], 0, e.n[1]], P = face(x, z, e.n), flat = (hex, u0, u1, v0, v1, d) => f.quad(hex, P(u0, v0, d), P(u1, v0, d), P(u1, v1, d), P(u0, v1, d), n);
  const D = -0.28, arc = (r, k) => [Math.cos((k * Math.PI) / 10) * r, 2.85 + (r / 1.24) * (0.55 + 0.72 * Math.sin((k * Math.PI) / 10))]; // half of the glass is upright, the rest an arch
  for (const [hex, r, d] of [[GREEN, 1.36, D], [LIT, 1.24, D + 0.02]]) { flat(hex, -r, r, 2.85, 2.85 + 0.55 * (r / 1.24), d); for (let k = 0; k < 10; k++) f.tri(hex, P(0, 3.4, d), P(...arc(r, k), d), P(...arc(r, k + 1), d), n); }
  for (const u of [-0.62, 0, 0.62]) flat(GREEN, u - 0.04, u + 0.04, 2.85, 3.4 + 0.72 * Math.sqrt(1 - (u / 1.24) ** 2), D + 0.05);
  for (const v of [3.2, 3.6]) f.fine.quad(GREEN, P(-1.2, v, D + 0.05), P(1.2, v, D + 0.05), P(1.2, v + 0.04, D + 0.05), P(-1.2, v + 0.04, D + 0.05), n);
  flat(PANEL, -1.9, 1.9, -0.3, 4.87, D - 0.02); for (const s of [-1, 1]) f.quad(BRICK, P(s * 1.9, -0.3, D - 0.02), P(s * 1.9, 4.87, D - 0.02), P(s * 1.9, 4.87, 0), P(s * 1.9, -0.3, 0), [-s * e.n[1], 0, s * e.n[0]]); f.quad(BRICK, P(-1.9, 4.87, D - 0.02), P(1.9, 4.87, D - 0.02), P(1.9, 4.87, 0), P(-1.9, 4.87, 0), [0, -1, 0]);
  flat(DOOR, -1.3, 1.3, 0.05, 2.76, D + 0.03); for (const s of [-1, 1]) { const a = s * 0.65; flat(DARK, a - 0.44, a + 0.44, 1.2, 2.5, D + 0.04); flat(LIT, a - 0.41, a + 0.41, 1.23, 2.47, D + 0.06); } flat(DARK, -0.015, 0.015, 0.05, 2.76, D + 0.05); flat(STONE, 0.06, 0.09, 1, 1.25, D + 0.09);
  for (const s of [-1, 1]) for (let v = 0.55; v < 4.8; v += 0.62) f.fine.quad(GREEN, P(s * 1.42, v, D), P(s * 1.86, v, D), P(s * 1.86, v + 0.05, D), P(s * 1.42, v + 0.05, D), n); // ledges between the boards
  p.box(0.22, 0.34, 0.14, DARK, ...P(-2.45, 2.35, 0.1)); // lamp
}

/** The house behind: brick, a planted flat roof with a zinc edge, glass under the edge towards the narrow yard; elsewhere three rows of windows, only where the ground is low enough. */
function behind(p, f, drop, ground) {
  const all = edges(BEHIND), [n0, n1] = all, foot = -drop - 1.5;
  f.walls(BEHIND, foot, TOP, LATER); f.band(BEHIND, TOP - 0.25, TOP + 0.12, 0.12, ZINC); lid(f, BEHIND, [-7, 27], TOP + 0.05, SEDUM);
  for (const e of [n0, n1]) { const n = Math.round(e.len / 1.3); for (let k = 0; k < n; k++) f.window(...at(e, ((k + 0.5) * e.len) / n), ...e.n, TOP - 2.1, e.len / n - 0.1, 1.7, { frame: ZINC, fw: 0.05, out: 0.02, depth: 0.05, bars: [0, 0], lit: 0.5 }); }
  for (const e of all.slice(2)) { const n = Math.max(1, Math.round(e.len / 3.4)); for (const y of [1, 4.7, 8.4]) for (let k = 0; k < n; k++) { const t = ((k + 0.5) * e.len) / n; if (ground(...at(e, t, 1)) < y - 0.4) f.window(...at(e, t), ...e.n, y, 2.2, 2, { frame: DARK, fw: 0.07, out: 0.02, depth: 0.22, bars: [1, 0], lit: 0.4 }); } }
  p.box(1.3, 0.5, 1.3, STONE, -8, TOP + 0.3, 19);
}
