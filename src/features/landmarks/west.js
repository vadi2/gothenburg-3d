// West of the moat: Carl Johans kyrka.
// Its plan follows the map outline. Heights, towers, windows, colours and all details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step');
const LIME = paint('#e6dcc0', 'ochre'), LIME_TRIM = paint('#f3efe2', 'ochre'), BLACK_TIN = metal('#4a4f52');
const SAND = stone('#d2c7ae');
const DOOR = paint('#46301f', 'wood'), LOUVRE = paint('#2b2d2c', 'wood');

export default [
  { name: 'Carl Johans kyrka', at: [-2598.8, 1218.8], origin: [-2598.8, 1218.8], heading: -19, door: [0, 16.5], hall: true, build: carlJohan },
];

/** Small windows in the plinth, for the sides where the ground falls away; `out` = how far the plinth stands proud. */
const cellar = (out, o) => ({ frame: SAND, fw: 0.16, bars: [1, 0], bar: C.trim, lit: 0.3, proud: out, ...o });
const sq = (cx, cz, h) => rect(cx - h, cx + h, cz - h, cz + h);
const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const span = (e, t0, t1) => { const P = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len]; return { a: P(t0), b: P(t1), n: e.n, len: t1 - t0 }; };
const cross = (p, x, y, z, k = 1) => { p.box(0.14 * k, 2 * k, 0.14 * k, C.gold, x, y + k, z); p.box(1.1 * k, 0.14 * k, 0.14 * k, C.gold, x, y + 1.35 * k, z); p.ball(0.24 * k, C.gold, x, y, z); };

/** Carl Johans kyrka, 1826: a calm Empire church in light plaster, rounded at both ends, with its tower over the crossing. */
function carlJohan(p, f, drop) {
  const EAVE = 10.4, Z = -1.6, HALF = 9.2, w = { arch: true, frame: LIME_TRIM, fw: 0.24, bars: [2, 4], lit: 1, sill: 0.22 };
  const dress = (r) => { f.band(r, -drop, 0.9, 0.18, C.granite); f.walls(r, 0.9, EAVE, LIME); f.band(r, EAVE - 1.5, EAVE - 1.25, 0.1, LIME_TRIM); f.band(r, EAVE - 0.5, EAVE, 0.4, LIME_TRIM); };
  const nave = rect(-18.2, 18.3, Z - HALF, Z + HALF), [north, , south] = edges(nave);
  dress(nave); f.hip(-18.2, 18.3, Z - HALF, Z + HALF, EAVE, 16.4, BLACK_TIN, { over: 0.5, end: 6 });
  for (const e of [north, south]) for (const [a, b] of [[0.6, 13.2], [e.len - 13.2, e.len - 0.6]]) f.row(span(e, a, b), 3, 2.9, 1.9, 5, w);
  f.row(north, 7, -2.3, 1.1, 1.1, cellar(0.18, { skip: (i) => north.a[0] + ((north.b[0] - north.a[0]) * (i + 0.5)) / 7 > -5 }));
  // Rounded ends with a half-cone roof.
  for (const s of [-1, 1]) {
    const ring = f.apse(s < 0 ? -18.2 : 18.3, Z, s, 0, 5.6, 0.9, 8, 11.4, LIME, BLACK_TIN, 9);
    f.band(ring, -drop, 0.9, 0.18, C.granite);
    edges(ring).slice(0, 9).forEach((e, i) => { if (i % 2 === 0 && i !== 4) f.row(e, 1, 3.4, 1.15, 3, { ...w, bars: [1, 2] }); });
  }
  // Cross arms as temple fronts: four pilasters, a pediment and the doors.
  for (const s of [-1, 1]) {
    const z = s * 15.3, r = s < 0 ? rect(-4.6, 4.6, -15.3, Z) : rect(-4.6, 4.6, Z, 15.3), front = edges(r)[s < 0 ? 0 : 2];
    dress(r); f.hip(-4.6, 4.6, r[0][1], r[2][1], EAVE, 14.2, BLACK_TIN, { over: 0.35, end: 0, wall: LIME });
    for (const t of [0.55, 2.75, front.len - 2.75, front.len - 0.55]) f.pilaster(front, t, 0.9, EAVE - 0.5, 0.85, 0.24, LIME_TRIM);
    f.pediment(0, z, 0, s, 9.2, EAVE, 3.1, 0.4, LIME, LIME_TRIM, BLACK_TIN, 0.55);
    f.window(0, z, 0, s, 1.1, 2, 3.7, { arch: true, glass: DOOR, frame: LIME_TRIM, fw: 0.34, out: 0.2, bars: [1, 2], bar: paint('#5d432d', 'wood'), hood: 0 });
    f.window(0, z, 0, s, 6, 1.9, 2.6, { ...w, bars: [1, 2] });
    p.steps(0, z + s * 0.2, 0, s, 3.6, 1.05, 1.1);
    for (const e of [edges(r)[1], edges(r)[3]]) { const len = 15.3 - Math.abs(Z + s * HALF), run = s > 0 ? span(e, e.n[0] > 0 ? e.len - len : 0, e.n[0] > 0 ? e.len : len) : span(e, e.n[0] > 0 ? 0 : e.len - len, e.n[0] > 0 ? len : e.len); f.row(run, 1, 2.9, 1.3, 5, { ...w, bars: [1, 4] }); }
  }
  // Tower: a plain square storey, a belfry with corner pilasters, a round lantern under a small dome.
  const T = sq(0, Z, 4.3), B = sq(0, Z, 3.7);
  f.walls(T, 12.5, 22.2, LIME); f.band(T, 21.7, 22.2, 0.35, LIME_TRIM); f.quad(BLACK_TIN, ...T.map(([x, z]) => [x, 22.2, z]), [0, 1, 0]);
  f.walls(B, 22.2, 31, LIME); f.band(B, 22.2, 23.2, 0.2, LIME_TRIM); f.band(B, 30.3, 31, 0.5, LIME_TRIM); f.quad(BLACK_TIN, ...p.grow(B, 0.5).map(([x, z]) => [x, 31, z]), [0, 1, 0]);
  for (const e of edges(T)) f.clock(...mid(e), ...e.n, 19.9, 1.05);
  for (const e of edges(B)) {
    f.window(...mid(e), ...e.n, 24, 2.3, 5.2, { arch: true, glass: LOUVRE, frame: LIME_TRIM, fw: 0.28, out: 0.14, bars: [0, 8], bar: paint('#454846', 'wood') });
    for (const t of [0.55, e.len - 0.55]) f.pilaster(e, t, 23.2, 30.3, 0.8, 0.2, LIME_TRIM);
  }
  p.cyl(2.5, 2.7, 0.6, 16, LIME_TRIM, 0, 31.3, Z); p.cyl(1.75, 1.75, 3.6, 16, LOUVRE, 0, 33.4, Z);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; p.cyl(0.22, 0.26, 3.6, 8, LIME_TRIM, Math.cos(a) * 2.15, 33.4, Z + Math.sin(a) * 2.15); }
  p.cyl(2.6, 2.45, 0.5, 16, LIME_TRIM, 0, 35.5, Z);
  p.lathe([[2.5, 0], [2.4, 0.75], [2, 1.55], [1.3, 2.15], [0.4, 2.5], [0.25, 3.3], [0.02, 3.4]], 16, BLACK_TIN, 0, 35.7, Z); cross(p, 0, 39.1, Z, 0.9);
}
