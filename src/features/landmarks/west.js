// West of the moat: Carl Johans kyrka, Sankt Johannes kyrka and Naturhistoriska museet.
// Plans follow the map outlines, and the museum's brown wall is the colour in the map data. Heights, towers, windows, the
// churches' colours and all details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step');
const LIME = paint('#e6dcc0', 'ochre'), LIME_TRIM = paint('#f3efe2', 'ochre'), BLACK_TIN = metal('#4a4f52'), VERDIGRIS = metal('#86b3a0');
const YELLOW = brick('#c2ad86'), YELLOW_DARK = brick('#8f7a58'), SLATE = paint('#4e5357', 'slate'), SAND = stone('#d2c7ae');
const BROWN = brick('#8a6448'), BROWN_DARK = brick('#6b4d38'), TILE = paint('#74503f', 'tile'), DOOR = paint('#46301f', 'wood'), LOUVRE = paint('#2b2d2c', 'wood');

export default [
  { name: 'Carl Johans kyrka', at: [-2598.8, 1218.8], origin: [-2598.8, 1218.8], heading: -19, door: [0, 16.5], hall: true, build: carlJohan },
  { name: 'Sankt Johannes kyrka', at: [-1640.5, 936.6], origin: [-1640.5, 936.6], heading: 0, door: [-22, 0], hall: true, build: johannes },
  { name: 'Naturhistoriska museet', at: [-1033.1, 1927.9], origin: [-1033.1, 1927.9], heading: 80.5, door: [-29.56, 8], build: museum },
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

/** Naturhistoriska museet, 1923: long brown-brick wings on the hill in Slottsskogen, tall windows between lesenes, roofs of tile. */
function museum(p, f, drop) {
  const long = rect(-61.8, 16.5, -22.7, 5.1), head = rect(16.5, 60, -20.4, 24.6), E1 = 12.6, E2 = 15.6;
  const dress = (r, eave) => { f.band(r, -drop, 1.2, 0.2, C.granite); f.walls(r, 1.2, eave, BROWN); f.band(r, 4.9, 5.2, 0.12, SAND); f.band(r, eave - 1.1, eave - 0.85, 0.12, BROWN_DARK); f.band(r, eave - 0.45, eave, 0.45, SAND); };
  const w = { frame: SAND, fw: 0.14, bar: C.trim, sill: 0.2 };
  /** Low ground-floor windows, tall ones for the exhibition halls, lesenes between the bays. */
  const front = (e, n, eave, { skip = () => false, low = true } = {}) => {
    const step = e.len / n;
    if (low) f.row(e, n, 1.9, 1.5, 2.1, { ...w, bars: [1, 1], lit: 0.35, skip });
    f.row(e, n, 6.3, 1.9, eave - 8.6, { ...w, bars: [2, 4], lit: 0.5, skip });
    for (let i = 0; i <= n; i++) f.pilaster(e, Math.min(Math.max(step * i, 0.5), e.len - 0.5), 5.2, eave - 1.1, 0.8, 0.28, BROWN, false);
  };
  dress(long, E1); dress(head, E2);
  f.hip(-61.8, 18, -22.7, 5.1, E1, 19.2, TILE, { over: 0.7, end: 9 }); f.hip(16.5, 60, -20.4, 24.6, E2, 22.4, TILE, { over: 0.7, end: 15 });
  const [ln, , ls, lw] = edges(long), [hn, he, hs, hw] = edges(head), door = (e, x) => (i) => Math.abs(e.a[0] + ((e.b[0] - e.a[0]) * (i + 0.5)) / 17 - x) < 3.2;
  const hill = { low: false };
  front(ln, 17, E1, hill); front(ls, 17, E1, { skip: door(ls, -29.56) }); front(lw, 6, E1, hill); front(he, 9, E2); front(hs, 9, E2);
  f.drains(ls, (ls.len / 17) * 3 + 0.62, -drop, E1 - 1.1, { out: 0.21 }); f.drains(hs, hs.len / 9 + 0.62, -drop, E2 - 1.1, { out: 0.21 }); f.drains(he, he.len / 9 + 0.62, -drop, E2 - 1.1, { out: 0.21 });
  // A full cellar storey towards the valley.
  f.row(hs, 9, -3.4, 1.7, 2.3, cellar(0.2, { bars: [1, 1], sill: 0.2 })); f.row(he, 9, -3.4, 1.7, 2.3, cellar(0.2, { bars: [1, 1], sill: 0.2, skip: (i) => Math.abs(he.a[1] + ((he.b[1] - he.a[1]) * (i + 0.5)) / 9 - 20) > 4 }));
  front(span(hn, 0, 13.3), 3, E2, hill); front(span(hn, 29.4, 43.5), 3, E2, hill); front(span(hw, hw.len - 45 + 0.1, 19.4), 4, E2);
  // Bow on the west side: tall windows between brick piers.
  const bow = [[29.8, -20.3], [29.8, -27.5], [34.3, -31.9], [41.2, -31.9], [45.8, -27.3], [45.8, -20.3]];
  f.band(bow, -drop, 1.2, 0.2, C.granite); f.walls(bow, 1.2, E1, BROWN); f.band(bow, E1 - 0.45, E1, 0.35, SAND);
  edges(bow).slice(0, 5).forEach((e) => { f.row(e, 2, 6.3, 1.8, 4, { ...w, bars: [2, 4], lit: 0.6 }); });
  { const g = p.grow(bow, 0.45); for (let i = 0; i < 5; i++) f.tri(TILE, [g[i][0], E1, g[i][1]], [g[i + 1][0], E1, g[i + 1][1]], [37.8, 16, -20.4], [0, 1, 0]); }
  // Entrance: a stone frame two storeys high.
  const X = -29.56, z = 6.4;
  f.walls(rect(X - 3.4, X + 3.4, 4, z), -drop, 9.6, SAND); f.band(rect(X - 3.4, X + 3.4, 4, z), 9.2, 9.8, 0.3, SAND); f.quad(BLACK_TIN, ...rect(X - 3.6, X + 3.6, 4, z + 0.2).map(([a, b]) => [a, 9.8, b]), [0, 1, 0]);
  f.window(X, z, 0, 1, 0.9, 2.6, 3.6, { glass: DOOR, frame: SAND, fw: 0.3, out: 0.16, bars: [1, 1], hood: 0.6 });
  f.window(X, z, 0, 1, 5.7, 2.6, 2.7, { ...w, bars: [2, 1], lit: 1 }); p.steps(X, z + 0.1, 0, 1, 5.2, 0.9, 1.3);
  // Roof lights over the halls, small dormers and chimneys.
  for (const [x, u] of [[-50, 0], [-34, 0], [-18, 0], [-2, 0]]) for (const s of [-1, 1]) f.dormer(x, -8.8 + s * 9.6, 0, s, 14.2, 1.9, 1.7, 2.6 + u, BROWN, TILE, { rise: 0.6 });
  for (const [x, zc] of [[-42, -6], [-10, -11.5], [27, 9], [50, -4]]) f.chimney(x, zc, 15, x > 16 ? 24 : 21, 1.5, 1.1, BROWN_DARK);
  const L = rect(31, 45.5, -4.4, 8.6); f.walls(L, 18, 23.4, C.trim); for (const e of edges(L)) f.row(e, Math.round(e.len / 2.4), 21.2, 1.8, 1.5, { frame: C.trim, fw: 0.06, bars: [1, 0], lit: 0.7 });
  f.hip(31, 45.5, -4.4, 8.6, 23.4, 26, VERDIGRIS, { over: 0.4 });
}
