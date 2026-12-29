// West of the moat: Carl Johans kyrka and Sankt Johannes kyrka.
// Plans follow the map outlines. Heights, towers, windows, colours and all details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step');
const YELLOW = brick('#c2ad86'), YELLOW_DARK = brick('#8f7a58'), SLATE = paint('#4e5357', 'slate'), SAND = stone('#d2c7ae');
const RENDER = paint('#dedad0', 'ochre'), EAVES_GREY = paint('#77756f', 'ochre'), COPPER = metal('#8fbfa8'), OLD_COPPER = metal('#48564f'), DARK_FELT = paint('#5a5d5f', 'roofing'), GREY_DOOR = paint('#8d8d8c', 'wood');
const DOOR = paint('#46301f', 'wood'), LOUVRE = paint('#2b2d2c', 'wood');

export default [
  { name: 'Carl Johans kyrka', at: [-2598.8, 1218.8], origin: [-2598.8, 1218.8], heading: -19, door: [0, 16.5], hall: true, build: carlJohan },
  { name: 'Sankt Johannes kyrka', at: [-1640.5, 936.6], origin: [-1640.5, 936.6], heading: 0, door: [-22, 0], hall: true, build: johannes },
];

/** Small windows in the plinth, for the sides where the ground falls away; `out` = how far the plinth stands proud. */
const cellar = (out, o) => ({ frame: SAND, fw: 0.16, bars: [1, 0], bar: C.trim, lit: 0.3, proud: out, ...o });
const sq = (cx, cz, h) => rect(cx - h, cx + h, cz - h, cz + h);
const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
/** The middle of a wall at height `y`, as p.disc wants it. */
const at3 = (e, y) => { const [x, z] = mid(e); return [x, y, z]; };
const span = (e, t0, t1) => { const P = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len]; return { a: P(t0), b: P(t1), n: e.n, len: t1 - t0 }; };
const cross = (p, x, y, z, k = 1) => { p.box(0.14 * k, 2 * k, 0.14 * k, C.gold, x, y + k, z); p.box(1.1 * k, 0.14 * k, 0.14 * k, C.gold, x, y + 1.35 * k, z); p.ball(0.24 * k, C.gold, x, y, z); };

/**
 * Carl Johans kyrka, 1826: a calm Empire church in white render under pale green copper. The nave lies along the hill, rounded
 * at both ends; the tower stands in the middle of its south side, over the door, and carries a square lantern of copper.
 * Eaves 8.5 m and tower to the cornice 19.4 m by the city's roof outlines; the rest measured in photos against those two.
 */
function carlJohan(p, f, drop) {
  const EAVE = 8.6, Z = -1.6, HALF = 9.2, w = { arch: true, frame: RENDER, fw: 0.12, bars: [2, 6], lit: 1, sill: 0.18 };
  const dress = (r) => { f.band(r, -drop, 0.6, 0.12, C.granite); f.walls(r, 0.6, EAVE, RENDER); f.band(r, EAVE - 0.45, EAVE, 0.4, EAVES_GREY); };
  const nave = rect(-18.2, 18.3, Z - HALF, Z + HALF), [north, , south] = edges(nave);
  dress(nave); f.hip(-18.2, 18.3, Z - HALF, Z + HALF, EAVE, 13, COPPER, { over: 0.5, end: 0, wall: RENDER });
  for (const e of [north, south]) for (const [a, b] of [[0.6, 13.2], [e.len - 13.2, e.len - 0.6]]) f.row(span(e, a, b), 3, 2.1, 1.6, 4, w);
  f.row(north, 7, -2.3, 1.1, 1.1, cellar(0.12, { skip: (i) => north.a[0] + ((north.b[0] - north.a[0]) * (i + 0.5)) / 7 > -5 }));
  // Rounded ends, a little lower, under dark felt.
  for (const s of [-1, 1]) {
    const ring = f.apse(s < 0 ? -18.2 : 18.3, Z, s, 0, 5.6, 0.6, 7.5, 9.1, RENDER, DARK_FELT, 9, EAVES_GREY);
    f.band(ring, -drop, 0.6, 0.12, C.granite);
    edges(ring).slice(0, 9).forEach((e, i) => { if (i % 2 === 0 && i !== 4) f.row(e, 1, 2.1, 1.1, 3.4, { ...w, bars: [1, 5] }); });
  }
  // The short arm to the north, under a roof across.
  const arm = rect(-4.6, 4.6, -15.3, Z), [back, east, , west] = edges(arm);
  dress(arm); f.hip(-4.6, 4.6, -15.3, Z, EAVE, 11.4, COPPER, { over: 0.35, end: 0, wall: RENDER });
  f.row(back, 1, 2.1, 1.6, 4, w);
  f.row(span(east, east.a[1] < east.b[1] ? 0 : east.len - 4.4, east.a[1] < east.b[1] ? 4.4 : east.len), 1, 2.1, 1.2, 4, w);
  f.row(span(west, west.a[1] < west.b[1] ? 0 : west.len - 4.4, west.a[1] < west.b[1] ? 4.4 : west.len), 1, 2.1, 1.2, 4, w);

  // Tower: a bare square shaft with the door in it.
  const TX = 0.2, TZ = 10.95, H = 4.15, FRONT = TZ + H, TOP = 19.5, T = sq(TX, TZ, H), sides = edges(T);
  f.band(T, -drop, 0.6, 0.12, C.granite); f.walls(T, 0.6, TOP, RENDER); f.band(T, 9.1, 9.25, 0.07, RENDER);
  const front = sides.find((e) => e.n[1] > 0.9);
  p.steps(TX, FRONT + 0.2, 0, 1, 4.8, 0.75, 1.1);
  f.window(TX, FRONT, 0, 1, 0.75, 2.1, 5, { arch: true, glass: GREY_DOOR, frame: SAND, fw: 0.2, out: 0.14, bars: [1, 2], bar: paint('#77787a', 'wood'), hood: 0 });
  for (const s of [-1, 1]) {
    const x = TX + s * 1.75, z = FRONT + 0.5;
    p.box(0.74, 0.4, 0.74, SAND, x, 0.95, z); p.cyl(0.24, 0.29, 4.5, 14, SAND, x, 3.4, z); p.box(0.68, 0.26, 0.68, SAND, x, 5.78, z);
  }
  f.block(TX, FRONT, 0, 1, 4.4, 5.9, 6.5, 0.85, SAND); f.pediment(TX, FRONT + 0.75, 0, 1, 4.2, 6.75, 1.35, 0.75, SAND, SAND, SAND, 0.2);
  f.window(TX, FRONT, 0, 1, 9.45, 2.6, 1.32, { arch: true, frame: RENDER, fw: 0.08, bars: [3, 0], lit: 1, sill: 0 });
  for (const e of sides) f.row(span(e, e.len / 2 - 2.75, e.len / 2 + 2.75), 2, 14.9, 1.2, 3, { arch: true, glass: LOUVRE, frame: RENDER, fw: 0.1, out: 0.05, bars: [0, 9], bar: paint('#565a58', 'wood'), sill: 0.12 });
  // The heavy copper cornice on its brackets, a railing with an urn on each corner.
  f.band(T, TOP, TOP + 0.35, 0.1, OLD_COPPER); f.band(T, TOP + 0.9, TOP + 1.2, 0.5, COPPER); f.band(T, TOP + 1.2, TOP + 1.5, 0.7, COPPER);
  f.walls(p.grow(T, 0.1), TOP + 0.35, TOP + 0.9, OLD_COPPER);
  for (const e of sides) for (let i = 0; i < 9; i++) { const t = ((i + 0.5) / 9) * e.len, [x, z] = span(e, t, t).a; f.block(x, z, ...e.n, 0.26, TOP + 0.35, TOP + 0.9, 0.48, COPPER); }
  const DECK = TOP + 1.5, rail = sq(TX, TZ, H + 0.35);
  f.quad(COPPER, ...p.grow(T, 0.7).map(([x, z]) => [x, DECK, z]), [0, 1, 0]);
  for (const e of edges(rail)) f.balustrade(e.a, e.b, DECK, OLD_COPPER, 0.85, 0.3);
  for (const [x, z] of rail) { p.box(0.5, 1, 0.5, COPPER, x, DECK + 0.5, z); p.lathe([[0.14, 0], [0.12, 0.12], [0.28, 0.4], [0.24, 0.62], [0.08, 0.75], [0.02, 0.95]], 8, COPPER, x, DECK + 1, z); }

  // Lantern: a square foot with the clock before it, four corner piers round open arches, a square dome with round windows.
  const L = 2.05, FOOT = DECK + 1.5, EDGE = DECK + 9.1, foot = sq(TX, TZ, L + 0.35);
  f.walls(foot, DECK, FOOT, OLD_COPPER); f.band(foot, FOOT - 0.2, FOOT, 0.15, COPPER); f.quad(COPPER, ...foot.map(([x, z]) => [x, FOOT, z]), [0, 1, 0]);
  for (const e of edges(foot)) { const [x, z] = mid(e), [nx, nz] = e.n; f.block(x, z, nx, nz, 1.7, DECK, DECK + 1.1, 1.85, OLD_COPPER); p.disc(0.98, COPPER, x + nx * 1.85, DECK + 1.25, z + nz * 1.85, nx, nz, 0.02); f.clock(x + nx * 1.88, z + nz * 1.88, nx, nz, DECK + 1.25, 0.74); }
  const OPEN = 0.75, SPRING = FOOT + 3.9, PIER = L - OPEN;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    f.walls(sq(TX + a * (OPEN + PIER / 2), TZ + b * (OPEN + PIER / 2), PIER / 2), FOOT, EDGE - 0.9, OLD_COPPER);
    for (const [u, v] of [[L - 0.3, L + 0.1], [L + 0.1, L - 0.3]]) p.cyl(0.19, 0.22, EDGE - FOOT - 1.1, 10, COPPER, TX + a * u, (FOOT + EDGE - 1.1) / 2, TZ + b * v);
  }
  for (const e of edges(sq(TX, TZ, L))) {
    // The wall over each opening, down to the arch, and the underside of the arch.
    const [x, z] = mid(e), [nx, nz] = e.n, n = 8, P = (u, y, d) => [x + nz * u - nx * d, y, z - nx * u - nz * d];
    const arch = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * OPEN, SPRING + Math.sin(a) * OPEN]; });
    for (let i = 0; i < n; i++) {
      const [u0, y0] = arch[i], [u1, y1] = arch[i + 1], m = (u0 + u1) / 2;
      f.quad(OLD_COPPER, P(u0, y0, 0), P(u1, y1, 0), P(u1, EDGE - 0.9, 0), P(u0, EDGE - 0.9, 0), [nx, 0, nz]);
      f.quad(OLD_COPPER, P(u0, y0, 0), P(u1, y1, 0), P(u1, y1, PIER), P(u0, y0, PIER), [-nz * m, SPRING - (y0 + y1) / 2, nx * m]);
    }
    const rails = (y) => f.block(x - nx * 0.4, z - nz * 0.4, nx, nz, OPEN * 2, y, y + 0.09, 0.08, OLD_COPPER);
    rails(FOOT + 0.15); rails(FOOT + 0.95);
    for (let i = 0; i < 5; i++) { const u = -OPEN + ((i + 0.5) / 5) * OPEN * 2; f.block(x - nx * 0.4 + nz * u, z - nz * 0.4 - nx * u, nx, nz, 0.05, FOOT + 0.24, FOOT + 0.95, 0.05, OLD_COPPER); }
  }
  const Q = sq(TX, TZ, L);
  f.band(Q, EDGE - 1.1, EDGE - 0.4, 0.34, OLD_COPPER); f.band(Q, EDGE - 0.4, EDGE, 0.65, COPPER); f.quad(OLD_COPPER, ...Q.map(([x, z]) => [x, SPRING + OPEN, z]), [0, -1, 0]);
  const DOME = [[2.7, 0], [2.3, 0.12], [2.25, 0.7], [2.05, 1.35], [1.65, 1.95], [1.05, 2.4], [0.4, 2.62], [0.3, 2.7]];
  for (let i = 0; i + 1 < DOME.length; i++) {
    const [r0, y0] = DOME[i], [r1, y1] = DOME[i + 1], a = sq(TX, TZ, r0), b = sq(TX, TZ, r1);
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, n = edges(a)[k].n; f.quad(COPPER, [a[k][0], EDGE + y0, a[k][1]], [a[j][0], EDGE + y0, a[j][1]], [b[j][0], EDGE + y1, b[j][1]], [b[k][0], EDGE + y1, b[k][1]], [n[0], 1, n[1]]); }
  }
  for (const e of edges(sq(TX, TZ, 2.25))) { p.disc(0.5, OLD_COPPER, ...at3(e, EDGE + 0.85), ...e.n, 0.1); p.disc(0.32, LOUVRE, ...at3(e, EDGE + 0.85), ...e.n, 0.13); }
  p.cyl(0.16, 0.3, 1, 8, OLD_COPPER, TX, EDGE + 3.1, TZ); p.ball(0.42, C.gold, TX, EDGE + 3.9, TZ); cross(p, TX, EDGE + 4.3, TZ, 0.95);
}

/** Sankt Johannes kyrka, 1866: a small brick church on the slope of Masthugget. A steep roof, a west tower with a slate spire. */
function johannes(p, f, drop) {
  const EAVE = 8.6, RIDGE = 17.6, w = { arch: true, frame: YELLOW_DARK, fw: 0.26, bars: [1, 4], bar: SAND, lit: 1, sill: 0.2 };
  const wall = (r, eave) => { f.band(r, -drop, 0.9, 0.2, C.granite); f.walls(r, 0.9, eave, YELLOW); f.band(r, eave - 1, eave - 0.75, 0.1, YELLOW_DARK); f.band(r, eave - 0.35, eave, 0.25, YELLOW_DARK); };
  const frieze = (e, y) => { const n = Math.round(e.len / 0.75); for (let i = 0; i < n; i++) { const t = (e.len * (i + 0.5)) / n; f.block(e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n, 0.34, y - 0.4, y, 0.2, YELLOW_DARK); } };
  const nave = rect(-20.5, 11.6, -7, 6.7), [north, , south, west] = edges(nave);
  wall(nave, EAVE); f.hip(-20.5, 11.6, -7, 6.7, EAVE, RIDGE, SLATE, { over: 0.4, end: 0, wall: YELLOW });
  for (const e of [north, south]) {
    const run = e === north ? span(e, 0, 15) : span(e, e.len - 15, e.len);
    f.row(run, 4, 2.7, 1.4, 4.4, w); frieze(run, EAVE - 0.35);
    for (let i = 0; i <= 4; i++) f.pilaster(run, Math.min(Math.max(3.75 * i, 0.4), 14.6), -drop, EAVE - 1, 0.7, 0.45, YELLOW, false);
  }
  // Transept with stepped window groups in the gables.
  for (const s of [-1, 1]) {
    const r = s < 0 ? rect(-5.5, 3.9, -10.9, 0) : rect(-5.5, 3.9, 0, 10.9), e = edges(r)[s < 0 ? 0 : 2], z = s * 10.9;
    wall(r, EAVE); f.hip(-5.5, 3.9, r[0][1], r[2][1], EAVE, 16.2, SLATE, { over: 0.35, end: 0, wall: YELLOW }); frieze(e, EAVE - 0.35);
    for (const o of [-2, 0, 2]) f.window(-0.8 + o, z, 0, s, 2.7, 1.2, o ? 4 : 4.8, { ...w, bars: [1, 3] });
    f.window(-0.8, z, 0, s, 10.6, 1.8, 1.8, { ...w, arch: true, bars: [1, 1] });
    for (const x of [-5.1, 3.5]) f.pinnacle(x, z - s * 0.25, -drop, EAVE + 2, 2.4, 1.15, YELLOW, SLATE);
  }
  // Choir: one straight bay and three sides of an octagon.
  const choir = [[11.6, -4.3], [17.8, -4.3], [20.5, -1.7], [20.5, 2.4], [17.8, 4.9], [11.6, 4.9]];
  wall(choir, 7.6); edges(choir).slice(0, 5).forEach((e) => { f.row(e, 1, 2.6, 1.2, 3.6, { ...w, bars: [1, 3] }); });
  { const g = p.grow(choir, 0.4), top = [17, 13.6, 0.3], back = [11.4, 13.6, 0.3]; for (let i = 0; i < 5; i++) { const a = [g[i][0], 7.6, g[i][1]], b = [g[i + 1][0], 7.6, g[i + 1][1]]; if (i === 0 || i === 4) f.quad(SLATE, a, b, i ? back : top, i ? top : back, [0, 1, 0]); else f.tri(SLATE, a, b, top, [0, 1, 0]); } }
  cross(p, 17, 13.5, 0.3, 0.7);
  edges(choir).slice(0, 3).forEach((e) => f.row(e, e.len > 5 ? 2 : 1, -3.1, 1, 1.9, cellar(0.2, { arch: true })));
  f.row(edges(rect(-5.5, 3.9, -10.9, 0))[0], 3, -3.1, 1, 1.9, cellar(0.2, { arch: true }));
  // West tower, half inside the nave: portal, clock storey, belfry, four gablets and the spire.
  const cx = -18.6, cz = -0.15, h = 3.1, T = sq(cx, cz, h), TOP = 27, front = edges(T)[3];
  f.band(T, -drop, 0.9, 0.2, C.granite); f.walls(T, 0.9, TOP, YELLOW);
  for (const y of [8.4, 15.6, 18.6, TOP - 0.5]) f.band(T, y, y + 0.35, 0.18, YELLOW_DARK);
  for (const e of edges(T)) {
    const [x, z] = mid(e), c = h - 0.4;
    f.row(e, 2, 19.8, 1.3, 5.4, { arch: true, glass: LOUVRE, frame: YELLOW_DARK, fw: 0.22, bars: [0, 7], margin: 0.8 }); frieze(e, TOP - 0.5);
    f.clock(x, z, ...e.n, 17.25, 0.85);
    for (const t of [0.4, e.len - 0.4]) f.pilaster(e, t, e === front ? -drop : 9, TOP - 0.9, 0.8, 0.22, YELLOW, false);
    f.tri(YELLOW, [x - e.n[1] * c, TOP, z + e.n[0] * c], [x + e.n[1] * c, TOP, z - e.n[0] * c], [x, TOP + 4, z], [e.n[0], 0, e.n[1]]);
    for (const s of [-1, 1]) f.quad(SLATE, [x + s * e.n[1] * (c + 0.2) + e.n[0] * 0.15, TOP, z - s * e.n[0] * (c + 0.2) + e.n[1] * 0.15], [x + e.n[0] * 0.15, TOP + 4.3, z + e.n[1] * 0.15], [cx, TOP + 4.3, cz], [cx + s * e.n[1] * (c + 0.2), TOP, cz - s * e.n[0] * (c + 0.2)], [0, 1, 0]);
  }
  p.cyl(0.08, 2.95, 18, 8, SLATE, cx, TOP + 9, cz); cross(p, cx, TOP + 18, cz, 0.9);
  f.window(cx - h, cz, -1, 0, 0.9, 2, 3.9, { arch: true, glass: DOOR, frame: SAND, fw: 0.45, out: 0.35, bars: [1, 0] });
  f.window(cx - h, cz, -1, 0, 9.8, 1.5, 4, { ...w, bars: [1, 3] }); p.steps(cx - h - 0.3, cz, -1, 0, 3.8, 0.9, 1);
  for (const t of [1.9, west.len - 1.9]) { const q = span(west, t - 0.5, t + 0.5); f.row(q, 1, 2.7, 1, 3.4, { ...w, bars: [1, 2] }); }
}
