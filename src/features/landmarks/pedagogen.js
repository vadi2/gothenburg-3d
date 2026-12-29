// The university's house for education on an old bastion by the canal ("Sociala huset"): the horseshoe-shaped barracks of yellow brick, two straight
// arms and a half-round back towards the park, and between the arms a long glass house of the 2000s with a round nose, a glass canopy and a
// revolving door. Plan from the map and the city's aerial photo (CC0); eaves and roofs from the measured heights in the city's base map (CC0);
// windows, strings and colours read off press photos (looked at only). Guesses: height of the ridges, how the west arm's front and the walls
// towards the inner yards are divided, how far the panes of the glass house are apart, what the revolving door looks like close up.
// Local frame: x to the east, z towards the park, origin in the centre of the half circle, y = 0 on the terrace.
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, rect, LIT, ROOM, UNLIT } from './facade.js';

const BRICK = paint('#ada38c', 'brick'), BASE = paint('#9e937c', 'brick'), HOOD = paint('#8a7e67', 'brick'), STRING = paint('#6f665a', 'step'), FOOT = paint('#a09a8f', 'granite');
const CREAM = paint('#cbbd9e', 'ochre'), FRAME = paint('#653830', 0), EAVES = paint('#373a3c', 0), SEAMED = paint('#4c5257', 'copper'), FELT = paint('#868f94', 'roofing');
const DARK = paint('#2b2e32', 0), RIM = paint('#3b4046', 0), SLAB = paint('#7f8487', 0), GREEN = paint('#6d9d96', 'pane'), CLEAR = paint('#566872', 'paneLit'), CLEARER = paint('#667a84', 'paneRoom'), GREENER = paint('#578a86', 'paneLit'), BAR = paint('#a9b9b6', 0);
const SLAT = paint('#b8a787', 0), DRUM = paint('#5b3b2a', 0), STEELY = paint('#6a5348', 0), CANOPY = paint('#7c908e', 'pane'), STONE = paint('#a08f88', 'granite'), CONCRETE = paint('#aaa59b', 'concrete');

const R = 33.7, IN = 17.5, STEP = 27, EAVE = 14.5, ARM = 18.1, RIDGE = 22.6, BAYS = 45; // radii of the half circle; heights over the terrace; facets of the wall
const HALF = 11.3, NOSE = -46.05, BACK = -6, GLASS = 12.6, TOP_HALF = 6.4, TOP = 15.8; // the glass house

const polar = (r, a, z0 = 0) => [Math.sin(a) * r, z0 + Math.cos(a) * r]; // 0 = towards the park
const half = (r, n) => Array.from({ length: n + 1 }, (_, i) => polar(r, -Math.PI / 2 + (i * Math.PI) / n));
/** A long shape with a round nose at the north end, from the back's west corner round to its east corner. */
const nosed = (w, z, back, n = 16) => [[-w, back], ...Array.from({ length: n + 1 }, (_, i) => polar(w, -Math.PI / 2 - (i * Math.PI) / n, z)), [w, back]];

// The round granite benches with roof lights in them, on the terrace: angle from north, towards the east.
const BENCH = [0, -31, 30.1, 32.5], ROWS = [[-85, -65], [-50.5, 27], [36, 43], [52.5, 83]];
const bench = ([a, b], r0 = BENCH[2], r1 = BENCH[3], n = Math.ceil((b - a) / 6)) => Array.from({ length: n }, (_, i) => {
  const P = (k, r) => { const t = ((a + ((b - a) * k) / n) * Math.PI) / 180; return [BENCH[0] + Math.sin(t) * r, BENCH[1] - Math.cos(t) * r]; };
  return [P(i, r0), P(i + 1, r0), P(i + 1, r1), P(i, r1)];
});
const WEDGES = [[27.4, 33, -34.9, -32.1], [-27, -32.7, -33.9, -31.1]]; // low end, high end, z

function pedagogen(p, f, drop) {
  const P3 = ([x, z], y) => [x, y, z], up = [0, 1, 0];
  const at = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
  const win = (q, n, y, w, h, o) => f.window(...q, ...n, y, w, h, { frame: FRAME, bar: FRAME, fw: 0.08, out: 0.03, bars: [2, 3], thick: 0.03, depth: 0.26, arch: true, lit: 0.45, ...o });
  /** Arch of darker brick round the head of a window. */
  const hood = (q, n, y, w, h, wide = 0.26, gap = 0.1) => {
    const K = 10, r0 = w / 2 + gap, A = (i, r) => { const a = (i * Math.PI) / K, u = Math.cos(a) * r; return [q[0] + n[1] * u + n[0] * 0.05, y + h - w / 2 + Math.sin(a) * r, q[1] - n[0] * u + n[1] * 0.05]; };
    for (let i = 0; i < K; i++) f.quad(HOOD, A(i, r0), A(i + 1, r0), A(i + 1, r0 + wide), A(i, r0 + wide), [n[0], 0, n[1]]);
  };
  /** Brackets under the eaves, in the fine mesh; the band behind them shows from afar. */
  const frieze = (e, y, h, n) => { for (let i = 0; i < n; i++) f.fine?.block(...at(e, (e.len * (i + 0.5)) / n), ...e.n, 0.26, y, y + h, 0.24, BRICK); };
  const strip = (e, y0, y1, d, hex) => f.block(...at(e, e.len / 2), ...e.n, e.len + d, y0, y1, d, hex);

  // The half-round back: three floors, a bracketed frieze, a roof that rises gently to a step and then lies flat.
  const outer = half(R, BAYS), wall = outer.slice(1).map((b, i) => edges([outer[i], b, [0, 0]])[0]);
  wall.forEach((e, i) => {
    const [a, b] = [e.a, e.b], N = [e.n[0], 0, e.n[1]], q = at(e, e.len / 2), side = (y0, y1, hex) => f.quad(hex, P3(a, y0), P3(b, y0), P3(b, y1), P3(a, y1), N);
    side(-drop, 0.55, FOOT); side(0.55, 3.8, BASE); side(3.8, EAVE, BRICK);
    for (const [y0, y1, d, hex] of [[0.45, 0.6, 0.08, FOOT], [3.7, 3.9, 0.1, STRING], [8.6, 8.76, 0.08, STRING], [12.45, 12.58, 0.06, HOOD], [13.45, 14.1, 0.26, BRICK], [14.1, 14.4, 0.42, BRICK]]) strip(e, y0, y1, d, hex);
    frieze(e, 12.75, 0.72, 4);
    if (i % 2) {
      win(q, e.n, 0.95, 1.25, 2.05, { arch: 0.2, bars: [1, 1] }); win(q, e.n, 4.35, 1.35, 3); win(q, e.n, 8.86, 1.35, 2.75);
      if (i % 8 === 5) f.drain(wall[i + 1] ?? e, 1.2, -drop, 14.2, { out: 0.32, hex: DARK });
    }
  });
  const ring = (r0, y0, r1, y1, hex, n = BAYS) => { const a = half(r0, n), b = half(r1, n); for (let i = 0; i < n; i++) f.quad(hex, P3(a[i], y0), P3(a[i + 1], y0), P3(b[i + 1], y1), P3(b[i], y1), up); };
  const drum = (r, y0, y1, hex, inward) => { const a = half(r, BAYS); for (let i = 0; i < BAYS; i++) { const m = [(a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2], s = inward ? -1 : 1; f.quad(hex, P3(a[i], y0), P3(a[i + 1], y0), P3(a[i + 1], y1), P3(a[i], y1), [m[0] * s, 0, m[1] * s]); } };
  drum(R + 0.6, EAVE - 0.12, EAVE + 0.1, EAVES); ring(R + 0.6, EAVE + 0.1, STEP, 15.5, SEAMED); drum(STEP, 13.7, 15.5, DARK, true); ring(STEP, 13.7, IN, 13.6, FELT);
  { const a = half(R + 0.6, BAYS), b = half(R, BAYS); for (let i = 0; i < BAYS; i++) f.quad(EAVES, P3(a[i], EAVE - 0.12), P3(a[i + 1], EAVE - 0.12), P3(b[i + 1], EAVE - 0.12), P3(b[i], EAVE - 0.12), [0, -1, 0]); }
  for (let i = 0; i < 17; i++) {
    const a = ((i - 8) * 9.6 * Math.PI) / 180, [x, z] = polar(25, a), c = Math.cos(a), s = Math.sin(a), Q = (u, v) => [x + c * u + s * v, z - s * u + c * v], box = [Q(-1.3, -0.65), Q(1.3, -0.65), Q(1.3, 0.65), Q(-1.3, 0.65)];
    f.walls(box, 13.6, 14.05, EAVES); f.quad(GREEN, ...box.map((v) => P3(v, 14.05)), up);
  }
  // Glass over the round yard, up against the back of the glass house.
  drum(IN, 13.55, 13.85, RIM); ring(IN, 13.8, 12, 14.7, GREEN, 24); ring(12, 14.7, TOP_HALF, 15.3, GREENER, 24);
  for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 24; p.limb(P3(polar(IN, a), 13.85), P3(polar(12, a), 14.74), 0.05, 0.05, BAR, 4); if (i % 2 === 0) p.limb(P3(polar(12, a), 14.74), P3(polar(TOP_HALF, a), 15.34), 0.05, 0.05, BAR, 4); }
  for (const [r, y] of [[14.7, 14.3], [12, 14.74], [9, 15.05]]) { const a = half(r, 24); for (let i = 0; i < 24; i++) p.limb(P3(a[i], y), P3(a[i + 1], y), 0.05, 0.05, BAR, 4); }

  // The two arms.
  for (const s of [-1, 1]) {
    const x0 = Math.min(s * 16.85, s * R), x1 = Math.max(s * 16.85, s * R), body = rect(x0, x1, -29, 0), [north, east, , west] = edges(body), out = s > 0 ? east : west, inn = s > 0 ? west : east;
    f.walls(body, -drop, 0.55, FOOT); f.walls(body, 0.55, 3.8, BASE); f.walls(body, 3.8, ARM, BRICK);
    f.band(body, 0.45, 0.6, 0.08, FOOT); f.band(body, 16.95, 17.6, 0.24, BRICK); f.band(body, 17.6, 17.95, 0.42, BRICK); f.band(body, 17.95, ARM + 0.06, 0.62, EAVES);
    f.hip(x0, x1, -29, 0, ARM + 0.06, RIDGE, SEAMED, { over: 0.62, end: 8.2 });
    for (const z of [-20.4, -8.6]) { const b = rect(s * 25.3 - 0.8, s * 25.3 + 0.8, z - 0.8, z + 0.8); f.walls(b, 21, 23.5, DARK); f.band(b, 23.3, 23.5, 0.1, EAVES); lid(f, b, [s * 25.3, z], 23.5, DARK); }
    for (const e of [north, out, inn]) frieze(e, 16.2, 0.76, Math.round(e.len / 0.6));
    // Front: plaster between brick corners up to the string under the attic.
    strip(north, 12.5, 12.68, 0.1, STRING); f.block(...at(north, north.len / 2), ...north.n, north.len - 1.5, 0.6, 12.5, 0.04, CREAM);
    const F = (a) => [s * a, -29.04];
    for (const a of [28.7, 26.1, 23.8, 21.1]) { win(F(a), north.n, 4.35, 1.4, 3); win(F(a), north.n, 8.7, 1.4, 2.95); }
    for (const a of [29, 26.4, 25.1, 23.7, 21.9]) win([s * a, -29], north.n, 12.75, 0.62, 1.6, { bars: [0, 2] });
    win(F(24.1), north.n, 1.05, 1.9, 1.8, { arch: 0.2, bars: [3, 1] }); win(F(21.8), north.n, 1.25, 1.05, 1.55, { arch: false, bars: [1, 1] });
    // Side: three fields between the rainwater pipes, the middle one with tall arches.
    const S = (z) => [s * R, z], n = out.n;
    strip(out, 3.7, 3.9, 0.1, STRING); strip(out, 8.7, 8.88, 0.08, STRING);
    for (const [z0, z1] of [[-29, -22], [-8.6, 0]]) {
      const m = (z0 + z1) / 2; f.block(s * R, m, ...n, z1 - z0, 12.5, 12.66, 0.08, STRING);
      for (const d of [-1, 0, 1]) { win(S(m + d * 1.02), n, 12.85, 0.62, 1.75, { bars: [0, 2] }); hood(S(m + d * 1.02), n, 12.85, 0.62, 1.75, 0.14, 0.08); }
      for (const d of [-0.98, 0.98]) for (const [y, h] of [[4.5, 2.7], [9.2, 2.6]]) { win(S(m + d), n, y, 1.05, h, { bars: [1, 3] }); hood(S(m + d), n, y, 1.05, h); }
      for (const d of [-0.98, 0.98]) win(S(m + d), n, 1.1, 0.85, 1.5, { arch: 0.14, bars: [1, 1] });
    }
    for (const z of [-19, -15.3, -11.6]) {
      win(S(z), n, 9.4, 1.4, 5.3, { bars: [1, 5] }); hood(S(z), n, 9.4, 1.4, 5.3, 0.36, 0.5); win(S(z), n, 4.5, 1.4, 2.7, { bars: [1, 3] }); hood(S(z), n, 4.5, 1.4, 2.7, 0.32, 0.42);
      win(S(z), n, 1.1, 1.05, 1.6, { arch: 0.16, bars: [1, 1] });
    }
    for (const z of [-28.6, -22, -8.6]) f.drain(out, Math.abs(z - out.a[1]), -drop, 17.8, { out: 0.26, hex: DARK });
    // Towards the inner yard.
    const Y = (z) => [s * 16.85, z], k = inn.n;
    strip(inn, 3.7, 3.9, 0.1, STRING); strip(inn, 8.7, 8.88, 0.08, STRING);
    for (const z of [-26, -6.2]) { for (const [y, h] of [[4.5, 2.8], [9.2, 2.7]]) { win(Y(z), k, y, 1.3, h); hood(Y(z), k, y, 1.3, h); } for (const d of [-0.5, 0.5]) win(Y(z + d), k, 12.9, 0.62, 1.6, { bars: [0, 2] }); win(Y(z), k, 1, 1.1, 1.7, { arch: 0.16, bars: [1, 1] }); }
    for (const z of [-20.8, -16.5, -12.2]) { win(Y(z), k, 9.3, 1.9, 5, { bars: [2, 4] }); hood(Y(z), k, 9.3, 1.9, 5, 0.34, 0.16); win(Y(z), k, 4.5, 1.9, 3.1); hood(Y(z), k, 4.5, 1.9, 3.1); win(Y(z), k, 1, 1.1, 1.7, { arch: 0.16, bars: [1, 1] }); }
    // Glass link between the arm and the glass house.
    const link = rect(Math.min(s * TOP_HALF, s * 16.85), Math.max(s * TOP_HALF, s * 16.85), -3, 0), face = edges(link)[0];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const [q, r] = [at(face, (face.len * i) / 4), at(face, (face.len * (i + 1)) / 4)], y = 0.2 + j * 3.8; f.quad((i + j) % 3 ? UNLIT : ROOM, P3(q, y), P3(r, y), P3(r, y + 3.5), P3(q, y + 3.5), [0, 0, -1]); f.block(...at(face, (face.len * i) / 4), 0, -1, 0.09, 0, TOP, 0.08, DARK); }
    for (let j = 0; j < 5; j++) strip(face, j * 3.8 - 0.1, j * 3.8 + 0.2, 0.06, RIM);
    f.walls(link, 13.5, TOP, RIM); lid(f, link, [s * 11.6, -1.5], TOP, FELT);
  }

  // The glass house: storey-high panes in thin dark frames, a set-back top floor, both under flat roofs with dark edges.
  /** Panes along an open line of points, `rows` = [y0, y1]; `lit(i, j)` gives the glass. */
  const glazed = (line, rows, pitch, pane) => line.slice(1).forEach((b, k) => {
    const e = edges([line[k], b, [0, -24]])[0], n = Math.max(1, Math.round(e.len / pitch)), N = [e.n[0], 0, e.n[1]];
    for (let i = 0; i < n; i++) {
      const q = at(e, (e.len * i) / n), r = at(e, (e.len * (i + 1)) / n);
      rows.forEach(([y0, y1], j) => f.quad(pane(k * 5 + i, j), P3(q, y0), P3(r, y0), P3(r, y1), P3(q, y1), N));
      f.block(...q, ...e.n, 0.07, rows[0][0], rows.at(-1)[1], 0.09, DARK);
    }
    rows.forEach(([y0], j) => strip(e, j ? rows[j - 1][1] : y0 - 0.15, y0, 0.07, j === 0 ? STONE : y0 - rows[j - 1][1] > 0.3 ? SLAB : DARK));
  });
  const shell = nosed(HALF, NOSE, BACK), nose = shell.slice(1, -1);
  glazed(shell, [[0.2, 2.9], [3, 3.9], [4.15, 6.5], [6.6, 7.65], [8.05, 10.6], [10.7, 11.9]], 2.25, (i, j) => (i > 4 && i < 90 ? ((i + (j >> 1)) % 3 ? CLEAR : CLEARER) : (i * 7 + (j >> 1) * 5) % 3 ? CLEARER : UNLIT));
  f.walls([[-HALF, BACK], [HALF, BACK], [HALF, BACK - 0.3], [-HALF, BACK - 0.3]], -drop, GLASS, RIM); f.walls(shell, -drop, 0.06, STONE);
  p.prism(p.grow(shell, 0.45), 11.9, GLASS, RIM, FELT);
  const crown = [...nosed(TOP_HALF, -45.6, 0), ...half(TOP_HALF, 10).reverse().slice(1, -1)];
  glazed(crown, [[GLASS + 0.15, 15.2]], 2.4, (i) => (i % 3 ? ROOM : UNLIT)); p.prism(p.grow(crown, 0.4), 15.2, TOP, RIM, FELT);
  for (const z of [-44, -32, -20, -8]) { const b = rect(-0.85, 0.85, z - 0.85, z + 0.85); f.walls(b, TOP, TOP + 0.3, EAVES); b.forEach((v, i) => f.tri(GREEN, P3(v, TOP + 0.3), P3(b[(i + 1) % 4], TOP + 0.3), [0, TOP + 0.95, z], up)); }
  for (const x of [-2, 3]) { p.cyl(1.35, 1.35, 1.1, 14, BAR, x, TOP + 0.55, -2); p.cyl(1.5, 1.5, 0.14, 14, EAVES, x, TOP + 1.15, -2); }
  // Screens of yellow brick bars along the ground floor.
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) f.block(s * (HALF + 0.1), -25, s, 0, 37, 0.25 + i * 0.32, 0.41 + i * 0.32, 0.14, SLAT);
  // Canopy round the nose, hung from the roof's edge.
  const rib = [[-1, -41], ...Array.from({ length: 17 }, (_, i) => i), [1, -41]].map((v) => (Array.isArray(v) ? [[v[0] * HALF, v[1]], [v[0] * 15.2, v[1]]] : [nose[v], polar(15.2, -Math.PI / 2 - (v * Math.PI) / 16, NOSE)]));
  rib.forEach(([a, b], i) => {
    p.limb(P3(a, 3.86), P3(b, 4.56), 0.1, 0.06, STEELY, 4);
    const next = rib[i + 1]; if (!next) return;
    for (const d of [1, -1]) f.quad(CANOPY, P3(a, 4 + d * 0.02), P3(b, 4.7 + d * 0.02), P3(next[1], 4.7 + d * 0.02), P3(next[0], 4 + d * 0.02), [0, d, 0]);
    const mid = ([q, r], t) => P3([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t], 3.92 + 0.7 * t);
    for (const t of [0.5, 1]) p.limb(mid(rib[i], t), mid(next, t), t === 1 ? 0.09 : 0.05, t === 1 ? 0.09 : 0.05, STEELY, 5);
    if (i % 3 === 2) p.limb(P3([b[0] * 0.98, b[1]], 4.7), P3([a[0] * 1.02, a[1]], 12), 0.025, 0.025, DARK, 4);
  });
  // Revolving door in a bronze drum, a little east of the middle.
  {
    const a = Math.PI - 0.35, [x, z] = polar(HALF + 0.55, a, NOSE), pt = (i, r) => [x + Math.sin(a + (i * Math.PI) / 8) * r, z + Math.cos(a + (i * Math.PI) / 8) * r];
    for (let i = -8; i < 8; i++) {
      const q = pt(i, 1.55), r = pt(i + 1, 1.55), N = [q[0] + r[0] - 2 * x, 0, q[1] + r[1] - 2 * z], open = i >= -3 && i < 3;
      f.quad(DRUM, P3(q, 2.75), P3(r, 2.75), P3(r, 3.5), P3(q, 3.5), N); f.quad(open ? LIT : DRUM, P3(q, 0), P3(r, 0), P3(r, 2.75), P3(q, 2.75), N); f.tri(DRUM, P3(q, 3.5), P3(r, 3.5), [x, 3.5, z], up);
    }
    for (const i of [-3, 3]) p.limb(P3(pt(i, 1.6), 0), P3(pt(i, 1.6), 2.9), 0.09, 0.09, DRUM, 6);
    for (const i of [-1, 1]) p.limb(P3(pt(i, 1.57), 0), P3(pt(i, 1.57), 2.75), 0.03, 0.03, EAVES, 4);
  }

  // Terrace: the granite benches with roof lights, and a concrete wedge over the stairs down in front of each arm.
  for (const row of ROWS) {
    const lights = bench(row, 30.6, 32);
    bench(row).forEach((r, i) => { f.walls(r, -drop, 0.5, STONE); f.quad(STONE, ...r.map((v) => P3(v, 0.5)), up); if (i % 2 === 0) f.quad(GREEN, ...lights[i].map((v) => P3(v, 0.52)), up); });
  }
  for (const [a, b, z0, z1] of WEDGES) {
    const s = Math.sign(b);
    f.quad(CONCRETE, [a, 0.1, z0], [b, 4, z0], [b, 4, z1], [a, 0.1, z1], up);
    for (const [z, d] of [[z0, -1], [z1, 1]]) f.quad(CONCRETE, [a, -drop, z], [b, -drop, z], [b, 4, z], [a, 0.1, z], [0, 0, d]);
    f.quad(CONCRETE, [b, -drop, z0], [b, -drop, z1], [b, 4, z1], [b, 4, z0], [s, 0, 0]);
    f.window(b, (z0 + z1) / 2, s, 0, 0.05, 1.2, 2.3, { frame: EAVES, bar: EAVES, fw: 0.06, bars: [0, 0], lit: 1, depth: 0.3 });
  }
}

export default [{
  name: 'Pedagogen', at: [-155.8, 570.2], origin: [-148.26, 588.76], heading: 22.05, door: [0, -60], fine: true, build: pedagogen,
  solids: [...ROWS.flatMap((r) => bench(r)), ...WEDGES.map(([a, b, z0, z1]) => rect(Math.min(a, b), Math.max(a, b), z0, z1))],
}];
