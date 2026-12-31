// Haga's front towards the park: the houses with towers, hoods and gables that mark the way in. Two wooden corner houses on Södra
// Allégatan (1888 and 1894), the long low house and the row of four along Sprängkullsgatan (about 1860 and 1886-89), and the brick
// music hall of 1880. Plans follow the map outlines; heights, windows and colours are measured off photographs, scaled from the width
// of each house on the map. Yards and backs are guesses, and so are the shops' insides. Signs are left out.
import { C, paint } from '../../core/landmark-kit.js';
import { LIT, at, edges, outside, rect } from './facade.js';
import { rustic, strip } from './old-town.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre'), granite = (hex) => paint(hex, 'granite'), wood = (hex) => paint(hex, 'wood'), brick = (hex) => paint(hex, 'brick'), tile = (hex) => paint(hex, 'tile');
const UP = [0, 1, 0], FOOT = granite('#a89d92'), GLASS = paint('#5d7079', 'pane');

export default [
  { name: 'Södra Allégatan/Husargatan', at: [-408, 860], origin: [-407.5, 868], heading: 175.8, door: [4.5, 15.5], build: olive },
  { name: 'Sprängkullsgatan 1', at: [-372, 861], origin: [-372.5, 863], heading: 175.8, door: [-13, 7.5], build: domed },
  { name: 'Sprängkullsgatan 3-5', at: [-367, 883], origin: [-367, 883.3], heading: 85.6, door: [8.5, 6.5], build: low },
  { name: 'Sprängkullsgatan 7-13', at: [-375, 929], also: [[-370, 948], [-372, 964], [-380, 980]], origin: [-372, 956], heading: 85.6, door: [-28, 8], build: row },
  { name: 'Södra Allégatan 9', at: [-461.2, 853.1], also: [[-457.9, 868.6], [-458.7, 883.4]], origin: [-461.2, 853.1], heading: 175.8, door: [0, 4.5], build: musicHall },
];

const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });
const bays = (e, n) => Array.from({ length: n }, (_, i) => (e.len * (i + 0.5)) / n);
/** Points given as [along, out] round a corner at (x, z) that looks towards n. */
const corner = (x, z, n, list) => list.map(([u, d]) => [x + n[1] * u + n[0] * d, z - n[0] * u + n[1] * d]);
const octagon = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 4; return [Math.cos(a) * r, Math.sin(a) * r]; });
/** Hood over a ring: [size, height] steps from the eaves up. */
function hood(p, ring, y, steps, hex) {
  const cx = ring.reduce((n, v) => n + v[0], 0) / ring.length, cz = ring.reduce((n, v) => n + v[1], 0) / ring.length;
  const size = (k) => ring.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
  for (let i = 0; i + 1 < steps.length; i++) p.walls(size(steps[i][0]), y + steps[i][1], y + steps[i + 1][1], hex, size(steps[i + 1][0]));
  return [cx, cz];
}
/** Round roof window: a short drum with a rim, its front `d` metres out from the wall point; it runs `deep` metres back from there into the roof. */
function oxeye(f, x, z, n, y, r, hex, d = 0.3, deep = 1.3) {
  const P = (i, k, q) => { const a = (i * Math.PI) / 6; return [x + n[1] * Math.cos(a) * k + n[0] * q, y + Math.sin(a) * k, z - n[0] * Math.cos(a) * k + n[1] * q]; }, N = [n[0], 0, n[1]];
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * Math.PI) / 6, out = [n[1] * Math.cos(a), Math.sin(a), -n[0] * Math.cos(a)];
    f.quad(hex, P(i, r, d), P(i + 1, r, d), P(i + 1, r, d - deep), P(i, r, d - deep), out); f.quad(hex, P(i, r, d), P(i + 1, r, d), P(i + 1, r * 0.68, d + 0.05), P(i, r * 0.68, d + 0.05), N);
    f.tri(GLASS, P(i, r * 0.68, d + 0.02), P(i + 1, r * 0.68, d + 0.02), P(0, 0, d + 0.02), N);
  }
}
/** Stone foot along a wall whose street climbs: its top edge follows the ground, `up` metres above it. It stops at the `doors`, given as [metres along the wall, half the width]. */
function foot(f, e, ground, up, drop, hex, d = 0.08, doors = []) {
  const N = [e.n[0], 0, e.n[1]], T = [(e.b[0] - e.a[0]) / e.len, 0, (e.b[1] - e.a[1]) / e.len], P = (t, y, q) => { const [x, z] = at(e, t, q); return [x, y, z]; }, h = (t) => ground(t) + up;
  let from = 0;
  for (const [t, half] of [...doors].sort((a, b) => a[0] - b[0]).concat([[e.len, 0]])) {
    const to = t - half, n = Math.ceil((to - from) / 3);
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n;
      f.quad(hex, P(a, -drop, d), P(b, -drop, d), P(b, h(b), d), P(a, h(a), d), N); f.quad(hex, P(a, h(a), d), P(b, h(b), d), P(b, h(b) + 0.04, 0), P(a, h(a) + 0.04, 0), UP);
    }
    for (const [q, s] of [[from, -1], [to, 1]]) f.quad(hex, P(q, -drop, 0), P(q, -drop, d), P(q, h(q), d), P(q, h(q) + 0.04, 0), T.map((v) => v * s));
    from = t + half;
  }
}
/** Steep lower slope of a broken roof, all round. */
const skirt = (p, f, ring, y, h, hex) => { const top = p.grow(ring, -0.6); f.slope(p.grow(ring, 0.5), top, y, y + h, hex); p.prism(top, y + h - 0.05, y + h, hex, hex); };
/** Eaves of a wooden house: frieze, brackets and a gutter board. */
function eaves(f, ring, es, y, hex, pitch = 1.05) {
  f.band(ring, y - 0.75, y - 0.63, 0.08, hex); f.band(ring, y - 0.16, y + 0.04, 0.5, hex);
  for (const e of es) for (const t of bays(e, Math.round(e.len / pitch))) { const [x, z] = at(e, t); f.block(x, z, ...e.n, 0.13, y - 0.62, y - 0.16, 0.36, hex); }
}
/** The two upper floors of one bay: a window with a small gable or flat hood, and a plain one above. */
function floors(f, x, z, n, o, y1, y2, gable = true, w = 1) {
  f.window(x, z, ...n, y1, w, 1.62, { ...o, sill: 0.14, hood: 0.2, ...(gable ? { pediment: 0.32 } : {}) }); f.block(x, z, ...n, w + 0.3, y1 - 0.42, y1 - 0.1, 0.05, o.frame);
  f.window(x, z, ...n, y2, w, 1.68, { ...o, sill: 0.14 });
}
/** Shop window with a sloping awning in one colour. */
function awning(f, x, z, n, w, y, hex, d = 1.3) {
  const P = (u, v, q) => [x + n[1] * u + n[0] * q, y + v, z - n[0] * u + n[1] * q], c = w / 2, N = [n[0], 0, n[1]];
  f.quad(hex, P(-c, 0, 0.08), P(c, 0, 0.08), P(c, -0.6, d), P(-c, -0.6, d), UP); f.quad(hex, P(-c, 0, 0.07), P(c, 0, 0.07), P(c, -0.62, d), P(-c, -0.62, d), [0, -1, 0]); f.quad(hex, P(-c, -0.6, d), P(c, -0.6, d), P(c, -0.82, d), P(-c, -0.82, d), N);
  for (const s of [-c, c]) f.tri(hex, P(s, 0, 0.08), P(s, -0.6, d), P(s, -0.6, 0.08), [n[1] * s, 0, -n[0] * s]);
}

/** Corner of Husargatan, 1888: dark olive boards, a bay window on the corner under a tall pointed hood. */
function olive(p, f, drop) {
  const WALL = wood('#777664'), TRIM = wood('#676556'), SASH = wood('#4a4638'), ROOF = metal('#a2aa99'), HOOD = metal('#8b9ba3'), OAK = wood('#3a2520'), GREEN = paint('#1f4a36', 0), EAVE = 10.4;
  const ring = [[-3, -14.1], [6.2, -14.1], [6.3, 12.6], [4.4, 14.5], [-4.3, 14.6], [-4.4, 2.4], [-2.7, 2.4]], [back, side, cut, front, yard, , yard2] = edges(ring);
  f.walls(ring, -drop, EAVE, WALL); f.band(ring, 3.55, 3.85, 0.16, TRIM); f.band(ring, 6.95, 7.1, 0.07, TRIM); eaves(f, ring, [side, front], EAVE, TRIM);
  foot(f, side, outside(p, side), 0.4, drop, FOOT, 0.08, [3, 7].map((i) => [10.1 - i * 2.52 - side.a[1], 0.77])); f.block(0.05, 14.55, 0, 1, 8.7, -drop, 0.45, 0.08, FOOT);
  skirt(p, f, ring, EAVE, 1.6, ROOF); f.hip(-2.4, 5.7, -13.5, 14, EAVE + 1.6, EAVE + 2.3, ROOF, { over: 0, end: 4 });
  const o = { frame: TRIM, fw: 0.16, out: 0.07, bar: SASH, bars: [1, 1], lit: 0.45 }, shop = (x, z, n, y, w) => f.window(x, z, ...n, y, w, 3.15 - y, { ...o, bars: [w > 1.5 ? 2 : 1, 0], lit: 0.9 });
  for (const x of [-2.6, -0.75, 2.2]) { floors(f, x, 14.55, [0, 1], o, 4.75, 7.95); shop(x, 14.55, [0, 1], 0.65, x > 0 ? 1.7 : 1.35); oxeye(f, x === -0.75 ? 0.6 : x, 14.55, [0, 1], EAVE + 0.85, 0.48, ROOF); }
  for (let i = 0; i < 10; i++) {
    const z = 10.1 - i * 2.52, x = 6.25; floors(f, x, z, [1, 0], o, 4.75, 7.95); if (i % 2 === 0) oxeye(f, x, z - 0.6, [1, 0], EAVE + 0.85, 0.48, ROOF);
    const y = p.ground(6.8, z);
    if (i === 3 || i === 7) f.window(x, z, 1, 0, y + 0.1, 1.15, 3.1 - y, { glass: OAK, bars: [1, 0], bar: OAK, frame: TRIM, fw: 0.2, out: 0.1, panes: true }); else shop(x, z, [1, 0], y + 0.6, 1.5);
    if (i === 4 || i === 6) awning(f, x, z, [1, 0], 1.9, 3.3, GREEN, 0.9);
    if (i < 9) f.pilaster(side, 26.7 - (12.6 - z) - 1.26 < 0 ? 0.2 : side.len - (12.6 - z) - 1.26, y + 0.45, 3.55, 0.3, 0.07, TRIM);
  }
  for (const [e, n] of [[back, 3], [yard, 4], [yard2, 5]]) for (const y of [4.75, 7.95]) f.row(e, n, y, 1, 1.6, o);
  f.drains(front, 8.4, -drop, EAVE - 0.2, { out: 0.12, hex: TRIM }); f.drains(side, 0.4, -drop, EAVE - 0.2, { out: 0.12, hex: TRIM });
  // Bay window on the corner, over the shop's door.
  const n = cut.n, [cx, cz] = at(cut, cut.len / 2), c = [cx - n[0] * 0.55, cz - n[1] * 0.55], bay = corner(...c, n, octagon(1.95));
  f.window(cx, cz, ...n, 0.2, 1.35, 2.95, { glass: OAK, bars: [1, 0], bar: OAK, frame: TRIM, fw: 0.26, out: 0.1, panes: true });
  p.walls(corner(...c, n, octagon(1.2)), 3.5, 4.05, TRIM, bay); f.walls(bay, 4.05, EAVE + 0.15, WALL); f.band(bay, 4.05, 4.25, 0.1, TRIM); f.band(bay, 6.7, 6.95, 0.12, TRIM); f.band(bay, 7.55, 7.7, 0.08, TRIM); f.band(bay, EAVE - 0.55, EAVE - 0.4, 0.12, TRIM); f.band(bay, EAVE - 0.1, EAVE + 0.2, 0.38, TRIM);
  for (const e of edges(bay)) if (e.n[0] * n[0] + e.n[1] * n[1] > 0.3) for (const y of [4.75, 7.95]) f.window(...at(e, e.len / 2), ...e.n, y, 0.92, 1.75, { ...o, fw: 0.12, arch: y < 5 ? 0.2 : false, lit: 0.7 });
  const [hx, hz] = hood(p, p.grow(bay, 0.3), EAVE + 0.2, [[1, 0], [0.74, 0.55], [0.5, 1.45], [0.02, 3.9]], HOOD); p.limb([hx, EAVE + 4, hz], [hx, EAVE + 4.7, hz], 0.04, 0.02, HOOD, 4);
}

/** Corner of Sprängkullsgatan, 1894: red-brown woodwork over striped brick arches, a dome with a lantern; a dark red house joined to it. */
function domed(p, f, drop) {
  const WALL = wood('#987d6d'), TRIM = wood('#836a5b'), SASH = wood('#5a4032'), ROOF = metal('#a4ac9c'), BRICK = brick('#a07766'), PALE = brick('#c0a183'), DARK = wood('#6f5551'), DTRIM = wood('#5c4643'), DSASH = wood('#2c2426'), OAK = wood('#3c241c'), EAVE = 10.6;
  const ring = [[-13, -8.8], [-3, -8.7], [-3, 6.9], [-11.6, 6.8], [-13, 5.4]], [back, , front, cut, side] = edges(ring);
  f.walls(ring, -drop, 3.7, BRICK); f.walls(ring, 3.7, EAVE, WALL); f.band(ring, 3.6, 3.95, 0.2, TRIM); f.band(ring, 6.95, 7.15, 0.09, TRIM); eaves(f, ring, [front, side], EAVE, TRIM, 0.8);
  for (const e of [front, side]) for (let y = 1.3; y < 3.5; y += 0.42) f.band([e.a, e.b, [e.b[0] - e.n[0] * 0.2, e.b[1] - e.n[1] * 0.2], [e.a[0] - e.n[0] * 0.2, e.a[1] - e.n[1] * 0.2]], y, y + 0.12, 0.015, PALE);
  foot(f, front, outside(p, front), 0.8, drop, FOOT, 0.1, [[1.7, 0.89]]); foot(f, side, outside(p, side), 0.5, drop, FOOT, 0.1);
  skirt(p, f, ring, EAVE, 1.7, ROOF); f.hip(-12.4, -3, -8.2, 6.3, EAVE + 1.7, EAVE + 2.3, ROOF, { over: 0, end: 4 });
  const o = { frame: TRIM, fw: 0.17, out: 0.08, bar: SASH, bars: [1, 1], lit: 0.45 }, arch = (x, z, n, y) => f.window(x, z, ...n, y, 1.55, 3.25 - y, { ...o, frame: PALE, fw: 0.24, out: 0.1, arch: 0.55, bars: [2, 1], lit: 0.8 });
  const up = (x, z, n) => { floors(f, x, z, n, o, 4.75, 7.95); for (const s of [-0.78, 0.78]) f.block(x + n[1] * s, z - n[0] * s, ...n, 0.12, 3.95, EAVE - 0.63, 0.07, TRIM); };
  const sill = p.ground(-4.7, 7.4) + 0.04;
  for (const x of [-10, -7.4, -4.7]) { up(x, 6.87, [0, 1]); if (x === -4.7) f.window(x, 6.87, 0, 1, sill, 1.3, 3.15 - sill, { glass: OAK, arch: 0.45, bars: [1, 0], bar: OAK, frame: PALE, fw: 0.24, out: 0.1, panes: true }); else arch(x, 6.87, [0, 1], 0.75); }
  for (const z of [3.2, 1.3, -1.9, -3.8, -7]) up(-13, z, [-1, 0]); for (const z of [2.6, -0.4, -3.4, -6.4]) arch(-13, z, [-1, 0], 0.75 + p.ground(-13.5, z));
  const tent = (x, z, n) => f.dormer(x + n[0] * 0.1, z + n[1] * 0.1, ...n, EAVE + 0.25, 1.25, 0.85, 1.4, TRIM, ROOF, { rise: 0.75, sill: 0.15, trim: 0.55, bar: SASH, frame: WALL });
  tent(-6.2, 6.87, [0, 1]); tent(-13, 0, [-1, 0]); tent(-13, -5, [-1, 0]);
  for (const y of [4.75, 7.95]) f.row(back, 4, y, 1, 1.6, o);
  const n = cut.n, [cx, cz] = at(cut, cut.len / 2), c = [cx - n[0] * 0.7, cz - n[1] * 0.7], bay = corner(...c, n, octagon(2));
  f.window(cx, cz, ...n, 0.7, 1.3, 2.5, { ...o, frame: PALE, fw: 0.2, bars: [1, 0], lit: 0.9 });
  p.walls(corner(...c, n, octagon(1.35)), 3.4, 3.95, TRIM, bay); f.walls(bay, 3.95, EAVE + 0.1, WALL); f.band(bay, 3.95, 4.15, 0.12, TRIM); f.band(bay, 6.9, 7.2, 0.14, TRIM); f.band(bay, EAVE - 0.6, EAVE - 0.45, 0.12, TRIM); f.band(bay, EAVE - 0.14, EAVE + 0.14, 0.4, TRIM);
  for (const e of edges(bay)) if (e.n[0] * n[0] + e.n[1] * n[1] > 0.3) for (const y of [4.75, 7.9]) f.window(...at(e, e.len / 2), ...e.n, y, 1, 1.8, { ...o, fw: 0.12, lit: 0.7 });
  const [hx, hz] = hood(p, p.grow(bay, 0.32), EAVE + 0.14, [[1, 0], [0.99, 0.45], [0.92, 0.95], [0.77, 1.4], [0.55, 1.75], [0.3, 1.95]], ROOF);
  p.cyl(0.62, 0.72, 0.3, 8, ROOF, hx, EAVE + 2.2, hz); p.cyl(0.34, 0.34, 1, 8, C.dark, hx, EAVE + 2.8, hz); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.cyl(0.12, 0.12, 0.98, 6, TRIM, hx + Math.cos(a) * 0.47, EAVE + 2.8, hz + Math.sin(a) * 0.47); }
  p.cyl(0.76, 0.6, 0.1, 8, TRIM, hx, EAVE + 3.22, hz); p.lathe([[0.78, 0], [0.74, 0.12], [0.42, 0.45], [0.26, 1.1], [0.1, 2.1], [0.02, 3]], 8, ROOF, hx, EAVE + 3.25, hz);
  // The dark red house beside it.
  const red = [[-3, -5.7], [14, -5.7], [14, 7], [-3, 7]], [rb, rs, rf] = edges(red), q = { frame: DTRIM, fw: 0.15, out: 0.07, bar: DSASH, bars: [1, 1], lit: 0.45 }, LOW = brick('#ab8d80');
  f.walls(red, -drop, 3.6, LOW); f.walls(red, 3.6, EAVE - 0.2, DARK); f.band(red, 3.5, 3.7, 0.1, DTRIM); f.band(red, EAVE - 0.45, EAVE - 0.2, 0.45, DTRIM); foot(f, rf, outside(p, rf), 0.4, drop, FOOT, 0.08, [[5, 0.7]]);
  p.walls(p.grow(red, 0.42), EAVE - 0.2, EAVE + 1.9, ROOF, p.grow(red, -0.9)); f.hip(-3, 13, -4.8, 6, EAVE + 1.9, EAVE + 2.5, ROOF, { over: 0, end: 0.1 });
  for (let t = 0.3; t < rf.len; t += 0.42) f.block(...at(rf, t), ...rf.n, 0.06, 3.7, EAVE - 0.45, 0.035, DTRIM);
  for (const x of [12.4, 10.6, 7.4, 5.6, 2.2, 0.4]) { f.window(x, 7, 0, 1, 4.7, 1.15, 1.6, { ...q, sill: 0.12 }); f.window(x, 7, 0, 1, 7.75, 1.15, 1.6, { ...q, sill: 0.12 }); }
  for (const x of [11.4, 6.5, 1.2]) { f.window(x, 7, 0, 1, 0.3, 2.3, 2.5, { ...q, frame: LOW, bars: [1, 0], lit: 0.9 }); for (const s of [-0.95, 0.95]) f.dormer(x + s, 7.1, 0, 1, EAVE + 0.15, 1.3, 1.1, 1.6, ROOF, ROOF, { arch: 0.25, sill: 0.1, trim: 0.4, frame: DTRIM, bar: DSASH, rise: 0.4 }); }
  f.window(9, 7, 0, 1, p.ground(9, 7.5) + 0.04, 1.1, 2.5, { ...q, glass: OAK, bars: [1, 0], bar: OAK, panes: true });
  for (const e of [rb, rs]) for (const y of [4.7, 7.75]) f.row(e, e === rb ? 6 : 3, y, 1.1, 1.6, q);
}

/** Sprängkullsgatan 3-5, about 1860: two low floors of pale grey boards with thin strips over the joints, tiled roof. */
function low(p, f, drop) {
  const WALL = wood('#c9c0b2'), TRIM = wood('#b8ae9f'), SASH = wood('#6e3b30'), TILE = paint('#93705f', 'tile'), GATE = wood('#6d4034'), EAVE = 8.7, ring = rect(-11.1, 11.1, -6, 6), [back, , front] = edges(ring);
  f.walls(ring, -drop, EAVE, WALL); f.band(ring, EAVE - 0.2, EAVE, 0.42, TRIM); f.band(ring, 5.05, 5.15, 0.05, TRIM);
  foot(f, front, outside(p, front), 0.5, drop, FOOT, 0.08, [[1.8, 1.22]]);
  f.hip(-11.1, 11.1, -6, 6, EAVE, 11.6, TILE, { over: 0.45, end: 0.1 });
  const o = { frame: TRIM, fw: 0.14, out: 0.06, bar: SASH, bars: [1, 2], lit: 0.5 }, xs = [-9.3, -6.1, -3.6, -1, 1, 3.7, 6.2, 9.3];
  for (let x = -10.95; x < 11.1; x += 0.3) if (!xs.some((w) => Math.abs(w - x) < 0.66)) f.block(x, 6, 0, 1, 0.05, p.ground(x, 6.5) + 0.5, EAVE - 0.75, 0.03, TRIM);
  for (const x of xs) {
    if (x < 9) f.window(x, 6, 0, 1, 2.45, 1, 1.75, { ...o, sill: 0.1, hood: 0.12 }); f.window(x, 6, 0, 1, 5.55, 1, 1.85, { ...o, sill: 0.1, hood: 0.12 });
    for (const s of [-0.3, 0.3]) f.window(x + s, 6, 0, 1, 8.05, 0.3, 0.32, { ...o, bars: [0, 0], fw: 0.06, out: 0.04, lit: 0.1 });
  }
  f.window(9.3, 6, 0, 1, 0.02, 2.2, 2.85, { glass: GATE, bars: [1, 0], bar: GATE, frame: TRIM, fw: 0.12, out: 0.05, planks: true });
  for (const y of [2.6, 5.55]) f.row(back, 7, y, 1, 1.7, o);
  for (const x of [-5.2, 2]) { f.chimney(x, 0.6, 10.5, 12.7, 0.8, 0.65, brick('#b08564')); }
  for (const t of [0.25, front.len - 0.25]) f.drains(front, t, -drop, EAVE - 0.2, { out: 0.1, hex: TRIM });
}

/** Sprängkullsgatan 7-13, 1886-89: one long red roof over four wooden houses round a yard, a bay window under a steep hood of red sheet at both ends. */
function row(p, f, drop) {
  const RED = metal('#b8735a'), PINK = metal('#ab6a62'), LOW = plaster('#bfae98'), JOINT = plaster('#9f8e79'), BOARDS = wood('#d3c8b2'), TRIM = wood('#c2b59d'), SASH = wood('#6a3029'), GREEN = wood('#a9aa94'), GTRIM = wood('#94907a'), HOOD = metal('#a85f54'), DOOR = wood('#5b2126'), ORANGE = paint('#d98a2b', 0), EAVE = 9.9, Z = 6;
  const ring = [[-31.1, -20.6], [-20.9, -20.6], [-20.9, -4.8], [20.9, -4.8], [20.9, -21.2], [31, -21.2], [31, 3.7], [28.4, 6], [-28.4, 6], [-31, 3.7]], E = edges(ring), [, , , , , north, , front, , south] = E;
  const wing = [[-4.3, -25.5], [14.8, -25.6], [14.8, -21.2], [20.9, -21.2], [20.9, -16.2], [14.8, -16.2], [14.8, -15.5], [5.4, -15.5], [5.4, -4.8], [-4.4, -4.8]];
  // The boards change colour towards the north end; everything below the band is plaster.
  f.walls(ring, -drop, 3.35, LOW); f.walls(ring, 3.35, EAVE, BOARDS); f.walls([[7.7, -0.5], [31.03, -0.5], [31.03, 3.72], [28.42, 6.03], [7.7, 6.03]], 3.35, EAVE, GREEN); f.walls([[20.87, -21.23], [31.03, -21.23], [31.03, 3.7], [20.87, 3.7]], 3.35, EAVE, GREEN);
  f.band(ring, 3.3, 3.55, 0.12, TRIM); f.band(ring, 6.35, 6.45, 0.05, TRIM); f.band(ring, -drop, 0.5, 0.07, plaster('#a5937e')); eaves(f, ring, [front, north, south], EAVE, TRIM);
  f.walls(wing, -drop, EAVE, BOARDS);
  // Roofs, [x, z, up]: a ridge in the middle of every wing. The arm across the yard belongs to one house and has a pinker red.
  const top = EAVE + 3.1, roof = (hex, ...list) => { const v = list.map(([x, z, up]) => [x, up ? top : EAVE, z]); for (let i = 1; i + 1 < v.length; i++) f.tri(hex, v[0], v[i], v[i + 1], [0, 1, 0]); };
  const S = [-26, 0.55, 1], N = [26, 0.55, 1], A = [0.5, 0.55, 1], B = [0.5, -21.2, 1], back = [26, -21.2, 1];
  roof(RED, [-31.4, -20.6], [-31.4, 3.9], S, [-26, -20.6, 1]); roof(RED, [-31.4, 3.9], [-28.6, 6.4], S); roof(RED, [-28.6, 6.4], [28.6, 6.4], N, S); roof(RED, [28.6, 6.4], [31.4, 3.9], N); roof(RED, [31.4, 3.9], [31.4, -21.2], back, N);
  roof(RED, [-20.5, -20.6], [-20.5, -5.2], S, [-26, -20.6, 1]); roof(RED, [-20.5, -5.2], [-4.8, -5.2], A, S); roof(RED, [5.8, -5.2], [20.5, -5.2], N, A); roof(RED, [20.5, -5.2], [20.5, -15.8], back, N); roof(RED, [20.5, -15.8], [14.8, -15.8], [14.8, -21.2, 1], back);
  roof(PINK, [-4.8, -5.2], [-4.8, -25.9], B, A); roof(PINK, [5.8, -5.2], [5.8, -15.1], B, A); roof(PINK, [-4.8, -25.9], [14.8, -25.9], [14.8, -21.2, 1], B); roof(PINK, [5.8, -15.1], [14.8, -15.1], [14.8, -21.2, 1], B);
  // Undersides of the eaves towards the yard and round the arm.
  for (const [x0, x1, z0, z1] of [[-20.9, -20.5, -20.6, -4.8], [-20.5, -4.8, -5.2, -4.8], [5.8, 20.5, -5.2, -4.8], [20.5, 20.9, -15.8, -4.8], [14.8, 20.9, -16.2, -15.8], [-4.8, -4.3, -25.9, -4.8], [5.4, 5.8, -15.5, -4.8], [5.4, 14.8, -15.5, -15.1], [-4.4, 14.8, -25.9, -25.5]])
    f.quad(TRIM, ...rect(x0, x1, z0, z1).map(([x, z]) => [x, EAVE - 0.02, z]), [0, -1, 0]);
  // Where the wings end against the neighbours.
  f.tri(LOW, [-31.4, EAVE, -20.6], [-20.5, EAVE, -20.6], [-26, top, -20.6], [0, 0, -1]); f.tri(LOW, [14.8, EAVE, -25.9], [14.8, EAVE, -15.1], [14.8, top, -21.2], [1, 0, 0]);
  f.quad(LOW, [14.8, EAVE, -21.2], [31.4, EAVE, -21.2], [26, top, -21.2], [14.8, top, -21.2], [0, 0, -1]);
  const south1 = { frame: TRIM, fw: 0.15, out: 0.07, bar: SASH, bars: [1, 1], lit: 0.45 }, north1 = { ...south1, frame: GTRIM };
  const holes = [], hole = (x, w, y0, y1) => holes.push([28.4 - x, w / 2 + 0.2, y0 - 0.2, y1 + 0.2]);
  const low = (x, o, arch) => { f.window(x, Z, 0, 1, 1.25, 1, 1.65, { ...o, sill: 0.12, arch: arch ? 0.18 : false }); hole(x, 1, 1.25, 2.9); };
  const street = (x, z, n) => p.ground(x + n[0] * 0.5, z + n[1] * 0.5) + 0.05; // it falls 1.7 m along the row: doors start on it
  const gate = (x) => { const y = street(x, Z, [0, 1]); f.window(x, Z, 0, 1, y, 1.9, 2.95 - y, { glass: DOOR, bars: [1, 0], bar: DOOR, frame: TRIM, fw: 0.14, out: 0.06, planks: true }); hole(x, 1.9, y, 3); };
  // From the south: six windows over shops, six with a gate at the left, then pairs under small gabled dormers.
  for (const [i, x] of [-26.6, -24.7, -22.8, -20.9, -19, -17].entries()) { floors(f, x, Z, [0, 1], south1, 4.2, 7.05); if (i > 3) low(x, south1); }
  for (const x of [-25.7, -22.4]) { f.window(x, Z, 0, 1, 0.45, 2.3, 2.35, { ...south1, bars: [1, 0], lit: 0.95 }); hole(x, 2.3, 0, 2.9); }
  const shop = street(-20.4, Z, [0, 1]); f.window(-20.4, Z, 0, 1, shop, 1, 2.75 - shop, { ...south1, glass: DOOR, bar: DOOR, bars: [1, 0], panes: true }); hole(-20.4, 1, shop, 2.8);
  for (const [i, d] of [1.37, 4.45, 6.45, 8.54, 10.6, 13.7].entries()) { floors(f, d - 15.2, Z, [0, 1], south1, 4.2, 7.05, false); if (i) low(d - 15.2, south1); else gate(d - 15.2); }
  for (let i = 0; i < 13; i++) { const x = 1.1 + i * 2.17, o = x > 7.7 ? north1 : south1; floors(f, x, 6.03, [0, 1], o, 4.2, 7.05); if (i === 6) gate(x); else low(x, o, true); }
  rustic(f, front, 0.5, 3.3, 7, JOINT, holes);
  const round = (x, z, n) => oxeye(f, x, z, n, EAVE + 0.8, 0.46, RED, 0.3, 2.6);
  for (let i = 0; i < 5; i++) { round(-26.8 + i * 2.5, Z, [0, 1]); round(-13.7 + i * 3.02, Z, [0, 1]); }
  const gabled = (x, z, n) => f.dormer(x + n[0] * 0.12, z + n[1] * 0.12, ...n, EAVE + 0.2, 1.05, 0.95, 2.4, TRIM, RED, { sill: 0.1, trim: 0.4, rise: 0.42, bar: SASH, frame: TRIM, fw: 0.07 });
  for (let i = 0; i < 8; i++) gabled(2.2 + i * 3.25, 6, [0, 1]);
  for (const x of [-15.2, 0, 15.4]) { p.limb([x, EAVE + 0.06, 6.4], [x, top + 0.06, 0.55], 0.12, 0.12, RED, 4); if (x) p.limb([x, top + 0.06, 0.55], [x, EAVE + 0.06, -5.2], 0.12, 0.12, RED, 4); f.drains(front, 28.4 - x, -drop, EAVE - 0.2, { out: 0.12, hex: TRIM }); }
  f.drains(front, 53.9, -drop, EAVE - 0.2, { out: 0.12, hex: TRIM }); f.drains(front, 2.4, -drop, EAVE - 0.2, { out: 0.12, hex: GTRIM });
  // Short sides. South: shops towards Haga Nygata. North: a gate, and the ground falls away.
  const side = (e, x0, n, o, isShop) => {
    const cut = [];
    for (const [i, t] of bays(e, n).entries()) {
      const [x, z] = at(e, t), k = e === south ? n - 1 - i : i; floors(f, x, z, e.n, o, 4.2, 7.05);
      if (isShop && i < 6) { if (i % 2 === 0) { const q = at(e, t + 1); f.window(...q, ...e.n, 0.45, 2.4, 2.35, { ...o, bars: [1, 0], lit: 0.95 }); cut.push([t + 1, 1.4, 0, 3]); } }
      else if (!isShop && i === 4) { const y = street(x, z, e.n), head = Math.min(2.9, y + 2.7); f.window(x, z, ...e.n, y, 1.5, head - y, { ...o, glass: DOOR, bar: DOOR, bars: [1, 0], planks: true }); if (head < 2.2) f.window(x, z, ...e.n, head + 0.2, 1.5, 2.7 - head, { ...o, bars: [1, 0] }); cut.push([t, 0.95, y, 3.1]); }
      else { f.window(x, z, ...e.n, 1.25, 1, 1.65, { ...o, sill: 0.12, arch: isShop ? false : 0.18 }); cut.push([t, 0.7, 1.05, 3.1]); }
      if (i % 2 === 1) (isShop ? round : gabled)(x, z, e.n);
    }
    rustic(f, e, 0.5, 3.3, 7, JOINT, cut);
  };
  side(south, 0, 11, south1, true); side(north, 0, 11, north1, false);
  const arm = edges(wing);
  for (const y of [1.3, 4.2, 7.05]) { // only on walls that no neighbour stands against
    f.row(E[1], 6, y, 1, 1.6, south1); f.row(span(E[3], 0.4, 11), 4, y, 1, 1.6, south1);
    for (const [t0, t1] of [[0.4, 16.2], [26.4, 41.4]]) f.row(span(E[2], t0, t1), 6, y, 1, 1.6, south1);
    for (const i of [0, 4, 6, 7, 9]) { const e = arm[i]; f.row(e, Math.round(e.len / 2.6), y, 1, 1.6, south1); }
  }
  awning(f, -24.1, 6, [0, 1], 6.6, 3.25, ORANGE, 1.5); awning(f, ...at(south, 3.6), south.n, 5.4, 3.25, ORANGE, 1.5);
  for (const [x, z] of [[18, 0.9], [7.6, 0.9], [-2.1, 0.9], [-5.3, 0.9], [-13.6, 0.9], [-23.3, 0.9], [-26, -12.3], [0.5, -9]]) f.chimney(x, z, top - 0.6, top + 0.9, 0.9, 0.7, brick('#5f5450'));

  /** Corner bay under its hood. */
  const tower = (e, o, wall, door) => {
    const n = e.n, [cx, cz] = at(e, e.len / 2), bay = corner(cx, cz, n, [[-1.75, -2.3], [1.75, -2.3], [1.75, 0.35], [1.15, 0.95], [-1.15, 0.95], [-1.75, 0.35]]), under = corner(cx, cz, n, [[-1.4, -2.3], [1.4, -2.3], [1.4, -0.1], [0.9, 0.2], [-0.9, 0.2], [-1.4, -0.1]]);
    p.walls(under, 2.95, 3.5, o.frame, bay); f.walls(bay, 3.5, EAVE + 0.1, wall); f.band(bay, 3.5, 3.72, 0.1, o.frame); f.band(bay, 6.15, 6.35, 0.16, o.frame); f.band(bay, EAVE - 0.7, EAVE - 0.55, 0.1, o.frame); f.band(bay, EAVE - 0.12, EAVE + 0.12, 0.38, o.frame);
    for (const q of edges(bay)) { const k = q.n[0] * n[0] + q.n[1] * n[1]; if (k > 0.3) for (const [y, h] of [[4.15, 1.75], [6.95, 1.95]]) f.window(...at(q, q.len / 2), ...q.n, y, k > 0.95 ? 1.7 : 0.5, h, { ...o, fw: 0.1, bars: k > 0.95 ? [2, 1] : [0, 1], lit: 0.7 }); }
    if (door) f.window(cx, cz, ...n, 0.1, 1.3, 2.75, { ...o, glass: DOOR, bar: DOOR, bars: [1, 0], panes: true }); else f.window(cx, cz, ...n, 1.1, 1.2, 1.7, { ...o, sill: 0.12, bars: [2, 1] });
    for (const s of [-1.35, 1.35]) f.block(cx + n[1] * s, cz - n[0] * s, ...n, 0.4, -drop, 2.95, 0.12, LOW);
    const base = corner(cx, cz, n, [[-1.85, -2.6], [1.85, -2.6], [1.85, 0.75], [-1.85, 0.75]]);
    hood(p, base, EAVE + 0.12, [[1, 0], [0.92, 0.25], [0.42, 4.1]], HOOD); hood(p, base, EAVE + 4.2, [[0.4, 0], [0.5, 0.12], [0.5, 0.4], [0.42, 0.5], [0.42, 0.62], [0.01, 0.66]], metal('#7f453e'));
    f.dormer(cx + n[0] * 0.55, cz + n[1] * 0.55, ...n, EAVE + 0.35, 1.35, 1.1, 1.5, o.frame, HOOD, { arch: 0.4, sill: 0.1, trim: 0.55, rise: 0.4, bar: SASH, frame: o.frame });
  };
  tower(E[8], south1, BOARDS, true); tower(E[6], north1, GREEN, false);
}

/** The music hall of 1880: yellow brick, five tall arched windows, a stepped gable between two pyramid hoods. */
function musicHall(p, f, drop) {
  const BRICK = brick('#cdc3b0'), DARK = brick('#a08c78'), BAND = stone('#b5a689'), RED = metal('#83504e'), SASH = wood('#77713f'), LEAD = metal('#7a7568'), GATE = wood('#6b4238'), EAVE = 10, Z = 4.05;
  const ring = rect(-8.5, 8.5, -4.2, Z), [, , front] = edges(ring), M = 5.85;
  f.walls(ring, -drop, EAVE, BRICK); f.block(0, Z, 0, 1, M * 2, -drop, EAVE, 0.22, BRICK); const z = Z + 0.22;
  for (const [y0, y1, d, hex] of [[1.6, 1.8, 0.08, BAND], [5.95, 6.3, 0.14, BAND], [7, 7.12, 0.07, DARK], [9.55, 9.75, 0.12, DARK], [9.75, 10, 0.3, BAND]]) { f.band(ring, y0, y1, d, hex); f.block(0, z, 0, 1, M * 2 + 0.1, y0, y1, d, hex); }
  for (let x = -8.2; x < 8.4; x += 0.42) f.block(x, Math.abs(x) < M ? z : Z, 0, 1, 0.18, 9.32, 9.55, 0.1, DARK);
  const o = { frame: DARK, fw: 0.2, out: 0.08, bar: SASH, bars: [2, 3], lit: 0.6 };
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.2;
    f.window(x, z, 0, 1, 2.2, 1.45, 3.3, { ...o, arch: true, fw: 0.3, out: 0.14, sill: 0.16 }); f.window(x, z, 0, 1, 7.25, 1.15, 1.85, { ...o, arch: 0.2, bars: [1, 1], frame: BAND, sill: 0.12 });
    f.window(x, z, 0, 1, 0.3, 1.35, 0.85, { ...o, arch: 0.25, glass: DARK, bars: [0, 0], lit: 0 });
  }
  for (const x of [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5]) { p.cyl(0.11, 0.13, 2, 8, BAND, x, 3.2, z + 0.12); p.box(0.4, 0.28, 0.34, BAND, x, 4.3, z + 0.12); p.box(0.36, 0.22, 0.32, BAND, x, 2.1, z + 0.12); }
  for (const s of [-1, 1]) {
    const x = s * 7.1; f.window(x, Z, 0, 1, 0.05, 1.7, 2.3, { glass: GATE, arch: 0.3, bars: [1, 0], bar: GATE, frame: DARK, fw: 0.2, out: 0.1, planks: true });
    f.window(x, Z, 0, 1, 3.4, 1.35, 2.05, { ...o, arch: true, fw: 0.3, out: 0.12, bars: [2, 1], sill: 0.14 }); f.window(x, Z, 0, 1, 7.25, 1.15, 1.85, { ...o, arch: 0.2, bars: [1, 1], frame: BAND, sill: 0.12 });
  }
  f.drains(front, 0.3, -drop, EAVE - 0.3, { out: 0.12, hex: LEAD }); f.drains(front, 16.7, -drop, EAVE - 0.3, { out: 0.12, hex: LEAD });
  p.walls(p.grow(ring, 0.3), EAVE, EAVE + 1.1, RED, p.grow(ring, -1)); f.hip(-7.5, 7.5, -3.2, 3.05, EAVE + 1.1, EAVE + 1.9, RED, { over: 0, end: 0.1 });
  // Gable: half widths at each height, from the eaves up.
  const G = [[3.65, 10], [3.65, 10.35], [1.5, 12.3], [1.5, 12.95], [0.95, 13.1], [0.95, 13.9], [0.4, 14.35], [0.4, 14.6], [0, 14.75]], back = z - 0.55;
  for (let i = 0; i + 1 < G.length; i++) {
    const [w, y] = G[i], [v, h] = G[i + 1];
    if (h > y) { f.quad(BRICK, [-w, y, z], [w, y, z], [v, h, z], [-v, h, z], [0, 0, 1]); f.quad(BRICK, [-w, y, back], [w, y, back], [v, h, back], [-v, h, back], [0, 0, -1]); }
    for (const s of [-1, 1]) { const k = Math.hypot(w - v, h - y), N = [(s * (h - y)) / k, (w - v) / k, 0], u = 0.07; f.quad(LEAD, [s * w, y + u, z + 0.1], [s * v, h + u, z + 0.1], [s * v, h + u, back - 0.05], [s * w, y + u, back - 0.05], N); f.quad(LEAD, [s * w, y + u, z + 0.1], [s * v, h + u, z + 0.1], [s * v, h - 0.08, z + 0.1], [s * w, y - 0.08, z + 0.1], [0, 0, 1]); }
  }
  f.hip(-3.4, 3.4, -3, 3.75, 10, 12.2, RED, { over: 0, end: 0.05 });
  f.window(0, z, 0, 1, 10.55, 1.3, 1.45, { ...o, arch: true, bars: [1, 0], frame: BAND, fw: 0.2 }); f.block(0, z, 0, 1, 3.1, 12.3, 12.45, 0.14, BAND); f.block(0, z, 0, 1, 2, 13, 13.12, 0.12, BAND);
  for (const x of [-0.5, 0, 0.5]) strip(f, x, z, 0, 1, 0.32, 12.5, 12.92, 0.04, DARK);
  for (const [x, y] of [[-1.4, 12.95], [1.4, 12.95], [-0.8, 13.9], [0.8, 13.9]]) p.lathe([[0.14, 0], [0.16, 0.15], [0.05, 0.45], [0.02, 0.8]], 6, LEAD, x, y, z - 0.25);
  p.limb([0, 14.7, z - 0.25], [0, 16.2, z - 0.25], 0.04, 0.02, LEAD, 5); p.limb([-0.28, 15.7, z - 0.25], [0.28, 15.7, z - 0.25], 0.02, 0.02, LEAD, 4);
  for (const s of [-1, 1]) { const b = rect(s * 4.75 - 1.05, s * 4.75 + 1.05, z - 2.1, z); f.walls(b, EAVE, EAVE + 0.25, BRICK); hood(p, p.grow(b, 0.12), EAVE + 0.25, [[1, 0], [0.9, 0.2], [0.03, 2.75]], RED); p.ball(0.12, RED, s * 4.75, EAVE + 3.1, z - 1.05); }
  musicHallYard(p, f, drop, { BRICK: brick('#bdb09c'), TILE: tile('#b8713f'), RED, SASH, DARK });
}

/** The hall itself: low walls under a steep tiled roof with six pointed dormers a side, and a lower back building under red sheet. */
function musicHallYard(p, f, drop, { BRICK, TILE, RED, SASH, DARK }) {
  // Eaves are the city's survey; the ridge just cuts into the front's roof, as from the air. Windows and the height of the low roof are guesses.
  const [x0, x1, z0, z1] = [-11.2, 2.5, -26.2, -4.15], EAVE = 3.3, RIDGE = 10.9, OVER = 0.25, m = (x0 + x1) / 2, slope = (RIDGE - EAVE) / ((x1 - x0) / 2 + OVER);
  const hall = rect(x0, x1, z0, z1), [, east, , west] = edges(hall), o = { frame: DARK, fw: 0.14, out: 0.06, sill: 0.1, bar: SASH, bars: [1, 2], lit: 0.4 };
  f.walls(hall, -drop, EAVE, BRICK); f.hip(x0, x1, z0, z1, EAVE, RIDGE, TILE, { over: OVER, end: 0, wall: BRICK }); f.tri(BRICK, [x0 - OVER, EAVE, z0 - 0.02], [x1 + OVER, EAVE, z0 - 0.02], [m, RIDGE, z0 - 0.02], [0, 0, -1]); // the gable reaches the slopes
  for (const s of [-1, 1]) f.tri(TILE, [m + s / slope, RIDGE - 1, z1], [m, RIDGE, z1], [m, RIDGE, z1 + 0.9], [s, 1, 0]);
  // The ground rises towards the back: sills keep half a metre over it.
  const windows = (e, n, w, y1, more = {}) => {
    for (let i = 0; i < n; i++) { const [x, z] = at(e, 1 + ((e.len - 2) * (i + 0.5)) / n), y = Math.max(0.9, p.ground(x + e.n[0] * 0.5, z + e.n[1] * 0.5) + 0.5); f.window(x, z, ...e.n, y, w, y1 - y, { ...o, ...more }); }
  };
  windows(east, 6, 1.2, 2.65, { arch: 0.2 }); windows(span(west, 4, west.len), 5, 1.2, 2.65, { arch: 0.2 }); // a neighbour stands against the first four metres
  const out = (y) => (RIDGE - y) / slope, FOOT_Y = 6, TOP = 7.5, W = 0.95; // a dormer's face, W to each side
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z = -5.9 - i * 3.65, d = out(FOOT_Y), P = (w, y, u) => [m + s * u, y, z + w], N = [s, 0, 0], pane = d + 0.03;
    f.tri(DARK, P(-W, FOOT_Y, d), P(W, FOOT_Y, d), P(0, TOP, d), N);
    f.tri((i * 5 + s) % 4 ? GLASS : LIT, P(-W * 0.66, FOOT_Y + 0.17, pane), P(W * 0.66, FOOT_Y + 0.17, pane), P(0, TOP - 0.32, pane), N);
    for (const q of [-1, 1]) {
      const foot = [q * (W + 0.14), FOOT_Y - 0.1], top = [0, TOP + 0.1], lip = d + 0.14;
      f.quad(TILE, P(...foot, lip), P(...top, lip), P(...top, out(top[1])), P(...foot, out(foot[1])), [0, 1, q]);
      f.quad(DARK, P(...foot, lip), P(...top, lip), P(...top, d), P(...foot, d), [0, -1, -q]); // under the overhang
    }
  }
  const back = [[-10.5, z0], [-10.6, -32.6], [-9, -34.3], [0.5, -34.4], [2.4, -32.5], [2.4, z0]], low = 2.9, peak = [m, 5.3, -28.2];
  const lip = [[-10.75, z0], [-10.85, -32.7], [-9.1, -34.55], [0.6, -34.65], [2.65, -32.6], [2.65, z0]].map(([x, z]) => [x, low, z]);
  f.walls(back, -drop, low, BRICK);
  for (let i = 0; i < 5; i++) f.tri(RED, lip[i], lip[i + 1], peak, [0, 1, 0]), f.quad(C.trim, lip[i], lip[i + 1], [back[i + 1][0], low, back[i + 1][1]], [back[i][0], low, back[i][1]], [0, -1, 0]);
  for (const c of [lip[0], lip[5]]) f.tri(RED, c, peak, [m, peak[1], z0], [0, 1, 0]);
  for (const e of edges(back)) if (e.len > 5 && e.n[1] < 0.5) windows(e, e.len > 8 ? 3 : 2, 1.1, 2.4, { bars: [1, 1] });
}
