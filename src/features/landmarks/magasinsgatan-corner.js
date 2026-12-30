// The corner house at the south end of Magasinsgatan: a round stone corner under a copper dome with a lantern, two bowed bays and walls of brick with bands of stone, over a stone ground floor
// with round arches; along Magasinsgatan a plainer wing of brick under a green roof. Outline from the city's base map. The front read off one aerial photo from the south, heights scaled from its width;
// the top floors and roof of the wing off three photos from the yard across the street (looked at only: docs/reference/torget-library-kuggen.md).
// Guesses: the eastern bay (as the western one), the lower floors of the wing and how far the stone reaches back along Magasinsgatan, the yard. The awnings are blank.
// Local frame: x along the front from the round corner, front at z = 0, z out.
import { paint } from '../../core/landmark-kit.js';
import { along, field } from './boards.js';
import { edges, lid } from './facade.js';

const STONE = paint('#b0a48f', 'granite'), SMOOTH = paint('#b9ab95', 'ochre'), TRIM = paint('#bdb09b', 0), PLINTH = paint('#8f7f74', 'granite'), BRICK = paint('#84523f', 'brick'), COURT = paint('#a58f6d', 'brick');
const SASH = paint('#46302a', 0), OAK = paint('#4d342b', 'wood'), IRON = paint('#282a2b', 0), CANVAS = paint('#1f2123', 0), PIPE = paint('#4b3a33', 0);
const DOME = paint('#97c1a0', 'copper'), GABLE = paint('#4a4742', 'roofing'), RIB = paint('#86b192', 0), SHADE = paint('#7aa487', 0), ROOF = paint('#8fae92', 'copper'), RUST = paint('#7d765c', 'copper'), VENT = paint('#93a886', 0), PANE = paint('#8a979b', 'pane');

const EAST = 33.19, C = [4.3, -4.5], R = 4.7, STRING = 5, CORNICE = 16.4, EAVE = 16.1, SPLIT = 19.5; // the wing's eaves; the wing takes this much of the wall to Magasinsgatan, counted from the north
const arc = [189.6, 180, 160, 140, 120, 100, 90].map((d) => [C[0] + Math.cos((d * Math.PI) / 180) * R, C[1] + Math.sin((d * Math.PI) / 180) * R]);
const YARD = [[29.26, -29.19], [27.5, -18.6], [27.5, -17], [28.2, -14.06], [15.2, -14.06], [15, -17.6], [16.4, -18.8], [16.3, -20.2], [15.6, -21.1], [16.7, -31.46]];
const REST = [[EAST, 0], [35.14, -10.27], [37.42, -27.93], ...YARD, [4.42, -33.38]];
const bow = (x) => [[x - 2.25, 0], [x - 1.85, 0.2], [x - 1, 0.8], [x + 1, 0.8], [x + 1.85, 0.2], [x + 2.25, 0]];
const BAYS = [10.6, 29.3], AXES = [16, 20.1, 24.2], FRONT = [...arc, [5.87, 0]];
const LOW = [...FRONT, ...REST], HIGH = [...FRONT, ...BAYS.flatMap(bow), ...REST];

const at = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
/** A point `u` metres to the side of (x, z) along a wall facing n, `d` out. */
const side = (x, z, n, u, d) => [x + n[1] * u + n[0] * d, z - n[0] * u + n[1] * d];

/** Pediment on brackets: a triangle, or a segment of a circle. */
function crown(f, x, z, n, w, y, h, round, out = 0.3) {
  const k = round ? 8 : 2, top = (i) => (round ? Math.sin(Math.PI * (0.16 + (0.68 * i) / k)) - Math.sin(Math.PI * 0.16) : i === 1 ? 1 : 0) * h * (round ? 1.92 : 1), P = (i, v, d) => { const [a, b] = side(x, z, n, -w / 2 + (w * i) / k, d); return [a, y + v, b]; };
  f.block(x, z, ...n, w, y - 0.16, y, out, TRIM);
  for (const s of [-1, 1]) f.block(...side(x, z, n, s * (w / 2 - 0.2), 0), ...n, 0.16, y - 0.55, y - 0.16, out * 0.6, TRIM);
  for (let i = 0; i < k; i++) {
    f.quad(SMOOTH, P(i, 0, 0.06), P(i + 1, 0, 0.06), P(i + 1, top(i + 1), 0.06), P(i, top(i), 0.06), [n[0], 0, n[1]]);
    f.quad(TRIM, P(i, top(i), out), P(i + 1, top(i + 1), out), P(i + 1, top(i + 1) + 0.16, out), P(i, top(i) + 0.16, out), [n[0], 0, n[1]]);
    f.quad(TRIM, P(i, top(i) + 0.16, out), P(i + 1, top(i + 1) + 0.16, out), P(i + 1, top(i + 1) + 0.16, 0), P(i, top(i) + 0.16, 0), [0, 1, 0]);
    f.quad(TRIM, P(i, top(i), out), P(i + 1, top(i + 1), out), P(i + 1, top(i + 1), 0.06), P(i, top(i), 0.06), [0, -1, 0]);
  }
}
/** Something turned on a lathe round C: [radius, height] from the foot up. */
function lathe(f, [cx, cz], line, hex, n = 24) {
  for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < n; k++) {
    const [r, y] = line[i], [q, v] = line[i + 1], a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2, m = (a + b) / 2, P = (s, h, w) => [cx + Math.cos(w) * s, h, cz + Math.sin(w) * s];
    f.quad(hex, P(r, y, a), P(r, y, b), P(q, v, b), P(q, v, a), [Math.cos(m) * (v - y), r - q, Math.sin(m) * (v - y)]);
  }
}
/** Blank black awning over a round arch: a quarter of a ball. */
function awning(f, x, z, n, w, y, h, out) {
  const N = 10, M = 5, P = (i, j) => { const a = (i / N) * Math.PI, b = (j / M) * (Math.PI / 2), [p, q] = side(x, z, n, -Math.cos(a) * (w / 2) * Math.cos(b) ** 0.6, Math.sin(a) * out * Math.cos(b) + 0.03); return [p, y + Math.sin(b) * h, q]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const m = side(0, 0, n, -Math.cos(((i + 0.5) / N) * Math.PI), Math.sin(((i + 0.5) / N) * Math.PI)); for (const s of [1, -1]) f.quad(CANVAS, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [m[0] * s, (0.3 + j / M) * s, m[1] * s]); }
}
/** Iron railing along a line of points. */
function railing(p, pts, y) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.16));
    for (const [h, r] of [[0.08, 0.025], [0.98, 0.035]]) p.limb([a[0], y + h, a[1]], [b[0], y + h, b[1]], r, r, IRON, 4);
    for (let k = 0; k < n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; p.box(0.025, 0.95, 0.025, IRON, x, y + 0.5, z); }
  }
}

const o = { frame: TRIM, bar: SASH, fw: 0.13, out: 0.05, bars: [3, 3], thick: 0.022, depth: 0.2, lit: 0.5 };
/** Bands of brick in the stone wall between t0 and t1 (metres along the edge), as the photo has them: tall above, narrow below. */
function bands(f, e, t0, t1) {
  const w = t1 - t0, c = at(e, (t0 + t1) / 2);
  for (const [y, h] of [[5.75, 0.4], [6.45, 0.4], [7.15, 0.4], [8.1, 0.45], [8.9, 0.95], [10.2, 0.95], [11.5, 0.95], [12.8, 0.95], [14.1, 0.95]]) { f.block(...c, ...e.n, w, y, y + h, 0.025, BRICK); if (h > 0.5) for (const s of [-1, 1]) f.block(...at(e, (t0 + t1) / 2 + s * (w / 2 + 0.09)), ...e.n, 0.18, y + 0.24, y + h - 0.24, 0.025, BRICK); }
}
/** The three kinds of window above the string course. */
function wide(f, x, z, n) {
  f.window(x, z, ...n, 5.75, 2.1, 1.45, { ...o, bars: [4, 2], arch: 0.45, fw: 0.22 });
  f.window(x, z, ...n, 8.95, 1.9, 2.35, { ...o, bars: [4, 4], fw: 0.2 }); f.block(x, z, ...n, 2.7, 8.35, 8.72, 0.22, TRIM); crown(f, x, z, n, 2.9, 11.75, 0.62, true);
  for (const u of [-0.72, 0.72]) f.window(...side(x, z, n, u, 0), ...n, 13.2, 0.85, 1.65, { ...o, bars: [2, 3] }); f.block(x, z, ...n, 2.7, 12.92, 13.05, 0.16, TRIM);
}
function tall(f, x, z, n, balcony = true) {
  f.window(x, z, ...n, 5.75, 1.15, 1.3, o);
  if (balcony) f.window(x, z, ...n, 7.98, 1.15, 3.05, { ...o, bars: [3, 6], fw: 0.16 }); else { f.window(x, z, ...n, 8.95, 1.15, 2.2, { ...o, bars: [3, 4], fw: 0.16 }); f.block(x, z, ...n, 1.7, 8.55, 8.78, 0.2, TRIM); }
  crown(f, x, z, n, 2.1, 11.6, 0.62, false); f.window(x, z, ...n, 13.2, 1.15, 1.65, o); f.block(x, z, ...n, 1.6, 12.92, 13.05, 0.16, TRIM);
}
/** Round arch with its wedge stones, for a shop window. */
function arch(f, x, z, n, w, y0, h, canvas) {
  f.window(x, z, ...n, y0, w, h, { frame: SMOOTH, bar: SASH, fw: 0.3, out: 0.07, bars: [2, 1], arch: true, depth: 0.35, lit: 1 });
  f.block(...side(x, z, n, 0, 0.02), ...n, 0.42, y0 + h, STRING - 0.05, 0.16, TRIM); f.block(x, z, ...n, w, y0 - 0.02, y0 + 0.42, 0.1, OAK);
  if (canvas) awning(f, x, z, n, w + 0.35, y0 + h - w / 2 - 0.35, w / 2 + 0.6, 1.05);
}

/** A round-headed copper dormer with its window at (x, z), facing n, its sill at y. */
function dormer(f, x, z, n, y) {
  const P = (u, v, d) => { const [a, b] = side(x, z, n, u, d); return [a, v, b]; }, L = (k, d) => { const a = (k / 8) * Math.PI; return P(Math.cos(a) * 0.86, y + 1.72 + Math.sin(a) * 0.55, d); };
  f.quad(RIB, P(-0.675, y - 0.4, 0.15), P(0.675, y - 0.4, 0.15), P(0.675, y + 1.75, 0.15), P(-0.675, y + 1.75, 0.15), [n[0], 0, n[1]]);
  for (const s of [-1, 1]) f.quad(RIB, P(s * 0.675, y - 0.4, 0.15), P(s * 0.675, y - 0.4, -1.5), P(s * 0.675, y + 1.75, -1.5), P(s * 0.675, y + 1.75, 0.15), [n[1] * s, 0, -n[0] * s]);
  f.window(...side(x, z, n, 0, 0.16), ...n, y, 0.75, 1.35, { frame: TRIM, bar: TRIM, fw: 0.1, out: 0.04, bars: [0, 1], depth: 0, lit: 0.5 });
  for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * Math.PI, c = Math.cos(a); f.quad(DOME, L(k, 0.35), L(k + 1, 0.35), L(k + 1, -1.8), L(k, -1.8), [n[1] * c, Math.sin(a), -n[0] * c]); f.tri(RIB, P(0, y + 1.72, 0.34), L(k, 0.34), L(k + 1, 0.34), [n[0], 0, n[1]]); }
}

/** The wing's wall to Magasinsgatan: brick over stone, two kinds of window in turns, thin bands and corners of stone. */
function wing(f, e, drop) {
  const P = along(e), W = (t, y, w, h) => { f.window(...at(e, t), ...e.n, y, w, h, { ...o, bars: [w > 1 ? 3 : 2, h > 2 ? 4 : 3], fw: 0.06 }); f.block(...at(e, t), ...e.n, w + 0.3, y - 0.2, y, 0.12, TRIM); for (const [u, q] of [[-w / 2, 0.36], [0, 0.42], [w / 2, 0.36]]) f.block(...at(e, t + u), ...e.n, 0.3, y + h, y + h + q, 0.03, SMOOTH); };
  field(f, P, STONE, 0, e.len, -drop, STRING); field(f, P, BRICK, 0, e.len, STRING, EAVE); field(f, P, PLINTH, 0, e.len, -drop, 0.55, 0.05);
  for (const [y0, y1, out] of [[STRING, STRING + 0.4, 0.16], [7.72, 7.9, 0.06], [12.5, 12.72, 0.045], [15.1, 15.35, 0.045], [15.55, EAVE - 0.12, 0.22], [EAVE - 0.12, EAVE, 0.45]]) f.block(...at(e, e.len / 2), ...e.n, e.len, y0, y1, out, y1 === EAVE ? SHADE : TRIM);
  for (let i = 0; i < 25; i++) { const w = i % 2 ? 0.45 : 0.75; f.block(...at(e, w / 2), ...e.n, w, STRING + 0.4 + i * 0.4, STRING + 0.8 + i * 0.4, 0.03, SMOOTH); }
  for (const t of [2.4, 7.1, 11.8, 16.5]) { W(t, 5.85, 1.35, 1.45); W(t, 8.95, 1.35, 2.3); W(t, 12.95, 1.35, 1.85); arch(f, ...at(e, t), e.n, 2.3, 0.55, 3.5, false); }
  for (const t of [4.75, 9.45, 14.15]) { W(t, 5.85, 0.75, 1.45); W(t, 8.95, 0.75, 2.3); W(t, 12.95, 0.75, 1.85); }
}

/** A wing's roof: steep below, nearly flat above, from `south` (two points inside the front's roof) to its gable, the wall `end` (two points in the same order). */
function wingRoof(f, south, end, n) {
  const lines = [[-0.01, EAVE], [0.11, 19.3], [0.34, 20.3], [0.66, 20.3], [0.89, 19.3], [1.01, EAVE]], P = ([a, b], [u, y]) => [a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u], x = end[1][0] - end[0][0], z = end[1][1] - end[0][1], l = Math.hypot(x, z);
  for (let i = 0; i + 1 < lines.length; i++) { const [p, q] = [lines[i], lines[i + 1]], dy = q[1] - p[1], du = (q[0] - p[0]) * l; f.quad(ROOF, P(south, p), P(south, q), P(end, q), P(end, p), [(-x / l) * dy, du, (-z / l) * dy]); }
  for (let i = 1; i + 1 < lines.length; i++) f.tri(GABLE, P(end, lines[0]), P(end, lines[i]), P(end, lines[i + 1]), n);
}

function corner(p, f, drop) {
  const all = edges(HIGH), lowEdges = edges(LOW), street = all.slice(0, FRONT.length + 2 * 6), front = { a: [0, 0], b: [EAST, 0], len: EAST, n: [0, 1] }, west = all.at(-1), party = lowEdges.slice(FRONT.length, FRONT.length + 2);
  const [ne, nw] = [lowEdges[FRONT.length + 2], lowEdges.at(-2)], split = at(west, SPLIT), pavilion = { ...west, a: split, len: west.len - SPLIT }, show = [...street, pavilion];
  const wall = (e, y0, y1, hex) => field(f, along(e), hex, 0, e.len, y0, y1), trim = (y0, y1, out, hex) => { for (const e of show) f.block(...at(e, e.len / 2), ...e.n, e.len + out * 0.3, y0, y1, out, hex); };
  for (const e of [...lowEdges.slice(0, FRONT.length), pavilion]) wall(e, -drop, STRING, STONE); for (const e of show) wall(e, STRING, CORNICE, SMOOTH);
  for (const e of [...lowEdges.slice(0, FRONT.length), pavilion]) f.block(...at(e, e.len / 2), ...e.n, e.len, -drop, 0.55, 0.06, PLINTH);
  trim(STRING, STRING + 0.4, 0.16, TRIM); trim(7.72, 7.9, 0.1, TRIM); trim(15.35, 15.5, 0.08, TRIM); trim(15.95, CORNICE, 0.5, TRIM); trim(CORNICE, CORNICE + 0.05, 0.55, SHADE);
  wing(f, { ...west, b: split, len: SPLIT }, drop);
  for (const x of BAYS) { const b = bow(x); for (let i = 1; i + 1 < b.length; i++) f.tri(TRIM, [b[0][0], STRING, b[0][1]], [b[i][0], STRING, b[i][1]], [b[i + 1][0], STRING, b[i + 1][1]], [0, -1, 0]); }
  const F = [0, 1];
  for (const e of show) { const n = Math.max(1, Math.round(e.len / 0.32)); for (let i = 0; i < n; i++) f.block(...at(e, (e.len * (i + 0.5)) / n), ...e.n, 0.16, 15.7, 15.95, 0.2, TRIM); } // dentils

  // The round corner: three axes, all with doors to one long balcony.
  const spot = (d) => { const a = (d * Math.PI) / 180, n = [Math.cos(a), Math.sin(a)], r = R * Math.cos(Math.PI / 18); return [C[0] + n[0] * r, C[1] + n[1] * r, n]; };
  const axes = [spot(170), spot(130), [4.62, 0.2, F]]; for (const [x, z, n] of axes) tall(f, x, z, n);
  const swing = Array.from({ length: 13 }, (_, i) => 194 - i * 8.67).map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]), rim = (r) => [...swing.map(([a, b]) => [C[0] + a * r, C[1] + b * r]), [5.82, C[1] + r]];
  const [inner, outer] = [rim(R - 0.2), rim(R + 0.95)]; for (let i = 0; i + 1 < outer.length; i++) { const v = (q, y) => [q[0], y, q[1]], n = [outer[i][0] - C[0], 0, outer[i][1] - C[1]]; for (const [y, s] of [[7.96, 1], [7.7, -1]]) f.quad(TRIM, v(inner[i], y), v(inner[i + 1], y), v(outer[i + 1], y), v(outer[i], y), [0, s, 0]); f.quad(TRIM, v(outer[i], 7.7), v(outer[i + 1], 7.7), v(outer[i + 1], 7.96), v(outer[i], 7.96), n); }
  const edge = rim(R + 0.88); railing(p, [inner[0], ...edge, inner.at(-1)], 7.96); f.quad(TRIM, [5.82, 7.7, outer.at(-1)[1]], [5.82, 7.7, inner.at(-1)[1]], [5.82, 7.96, inner.at(-1)[1]], [5.82, 7.96, outer.at(-1)[1]], [1, 0, 0]);
  for (const d of [190, 150, 110]) { const [x, z, n] = spot(d); f.block(x, z, ...n, 0.3, 7.15, 7.7, 0.7, TRIM); }
  { const [x, z, n] = spot(150); const b = spot(130); arch(f, b[0], b[1], b[2], 1.5, 0.55, 3.5, true); arch(f, ...spot(170).slice(0, 2), spot(170)[2], 1.3, 0.55, 3.4, false); p.limb([x + n[0] * 0.1, 9.2, z + n[1] * 0.1], [x + n[0] * 1.9, 10.3, z + n[1] * 1.9], 0.04, 0.03, TRIM, 6); }
  f.window(6.8, 0, ...F, 0.12, 1.35, 3, { frame: TRIM, fw: 0.16, out: 0.05, glass: OAK, bars: [1, 1], panes: true, depth: 0.35 });

  // The bays: three windows on every floor.
  for (const x of BAYS) {
    const fs = edges(bow(x)).slice(0, 5), out = (q) => { const m = at(q, q.len / 2), s = q.n[1] < 0 ? -1 : 1; return [m[0], m[1], [q.n[0] * s, q.n[1] * s]]; };
    for (const i of [1, 3]) { const [a, b, n] = out(fs[i]); f.window(a, b, ...n, 5.75, 0.6, 1.3, { ...o, bars: [1, 3] }); f.window(a, b, ...n, 8.95, 0.6, 2.2, { ...o, bars: [1, 4] }); f.window(a, b, ...n, 13.2, 0.6, 1.65, { ...o, bars: [1, 3] }); f.block(a, b, ...n, 0.95, 11.5, 11.65, 0.2, TRIM); }
    const [a, b, n] = out(fs[2]); tall(f, a, b, n, false); for (const u of [-1.3, 0, 1.3]) f.block(x + u, 0, 0, 1, 0.35, 4.4, STRING, 0.5, TRIM);
    arch(f, x, 0, F, 2.9, 0.55, 3.7, true);
  }
  // Three axes between them, with brick in the wall.
  for (const x of [AXES[0], AXES[2]]) { wide(f, x, 0, F); arch(f, x, 0, F, 2.5, 0.55, 3.6, x > 20); }
  const d = AXES[1]; tall(f, d, 0, F); p.block(d - 1.15, d + 1.15, 7.72, 7.96, 0, 0.85, TRIM); railing(p, [[d - 1.1, 0.02], [d - 1.1, 0.8], [d + 1.1, 0.8], [d + 1.1, 0.02]], 7.96); for (const s of [-0.85, 0.85]) f.block(d + s, 0, ...F, 0.22, 7.2, 7.72, 0.55, TRIM);
  f.window(d, 0, ...F, 0.12, 1.55, 3.1, { frame: TRIM, fw: 0.42, out: 0.2, glass: OAK, bars: [1, 1], panes: true, fan: true, depth: 0.45 }); crown(f, d, 0, F, 3, 3.95, 0.72, true, 0.5);
  for (const [a, b] of [[6.75, 8.15], [13.15, 14.35], [17.65, 18.75], [21.45, 22.55], [25.85, 26.75], [31.75, 33]]) bands(f, front, a, b);
  for (const x of [12.98, 26.93]) f.drain(front, x, -drop, 15.9, { out: 0.1, hex: PIPE });

  // Behind the round corner towards Magasinsgatan as on the front; the yard in plain yellow brick; the walls against the neighbours blank.
  const W = at(pavilion, 4.2); wide(f, ...W, west.n); arch(f, ...W, west.n, 2.3, 0.55, 3.5, false); bands(f, pavilion, 0.3, 2.5); bands(f, pavilion, 5.85, pavilion.len - 0.3);
  const cut = 2.95; wall(party[0], -drop, CORNICE + 0.04, COURT); wall({ ...party[1], b: at(party[1], cut), len: cut }, -drop, CORNICE + 0.04, COURT); wall({ ...party[1], a: at(party[1], cut), len: party[1].len - cut }, -drop, EAVE, COURT); // as high as the front's roof goes back
  for (const e of [ne, nw]) wall(e, -drop, EAVE, COURT);
  for (const e of lowEdges.slice(FRONT.length + 3, -2)) { wall(e, -drop, e.len > 12 && e.a[1] === e.b[1] ? CORNICE + 0.06 : EAVE, COURT); const n = Math.floor(e.len / 3.2); if (n > 1) for (const y of [1.6, 5.6, 9, 13]) f.row(e, n, y, 1.1, 1.8, { ...o, fw: 0.08, bars: [1, 2] }); }

  // Balustrade with a post and an urn at every joint.
  const inset = (e, t) => at(e, t, 0.12);
  lid(f, [...HIGH.slice(0, FRONT.length + 13), [35.14, -10.27], [35.5, -13.2], split], [20, -6], CORNICE + 0.04, SHADE);
  for (const e of show.filter((e) => e.len > 0.7)) {
    const n = Math.max(1, Math.round(e.len / 3)); for (let i = 0; i < n; i++) { const [a, b] = [inset(e, (e.len * i) / n), inset(e, (e.len * (i + 1)) / n)]; f.balustrade(a, b, CORNICE, TRIM, 0.95, 0.3); if (e.len > 1.5) { p.box(0.42, 1.2, 0.42, TRIM, a[0], CORNICE + 0.6, a[1]); p.box(0.26, 0.42, 0.26, STONE, a[0], CORNICE + 1.4, a[1]); } }
  }
  // Steep lower roof, streaked brown and green, and a flat upper one.
  const lip = [[0.9, -5.5], [3.2, -1], [32.3, -1], [34.9, -14.15], [2.35, -14.15]], mid = [[2, -5.8], [4, -2.1], [31.4, -2.1], [33.5, -13], [3.4, -13]], top = [[5.2, -6.4], [6.2, -5.4], [28.7, -5.4], [29.6, -8.8], [5.6, -8.8]];
  f.slope(lip, mid, CORNICE + 0.05, 20.1, RUST); f.band(mid, 20.02, 20.2, 0.14, SHADE); f.slope(mid, top, 20.2, 21.9, ROOF); lid(f, top, [17, -7], 21.9, ROOF);
  wingRoof(f, [[0.55, -10.5], [14.9, -10.5]], [nw.b, nw.a], [nw.n[0], 0, nw.n[1]]); wingRoof(f, [[26.9, -10.5], [35.15, -10.5]], [ne.b, ne.a], [ne.n[0], 0, ne.n[1]]);
  lid(f, [split, [14.9, -10.5], ...LOW.slice(-7)], [9, -20], EAVE - 0.01, SHADE); lid(f, [[27, -10.5], ...REST.slice(1, 7)], [31.5, -18], EAVE - 0.01, SHADE); // the ledges beside the wings' roofs, where the yard's walls bend
  for (const t of [2.4, 7.1, 11.8, 16.5]) dormer(f, ...at(west, t, -0.75), west.n, 17); dormer(f, ...at(pavilion, 4.2, -1.05), west.n, 17.25);
  for (const x of [BAYS[0], ...AXES, BAYS[1]]) dormer(f, x, -1.05, F, 17.25);
  for (const x of [14, 18.1, 22.2]) { const k = 1.7 / 3.2, q = (u, v, l) => [x + u, 20.2 + v * k + l, -2.1 - v]; for (const [a, b, c, h] of [[0.52, 0.6, 1.9, SASH], [0.42, 0.72, 1.78, PANE]]) f.quad(h, q(-a, b, h === PANE ? 0.12 : 0.09), q(a, b, h === PANE ? 0.12 : 0.09), q(a, c, h === PANE ? 0.12 : 0.09), q(-a, c, h === PANE ? 0.12 : 0.09), [0, 1, k]); }
  for (const [x, z, s, y = 0] of [[8.2, -6.2, 1.3], [12.2, -7.2, 1], [16.2, -5.6, 1.1], [20.8, -5.6, 1.2], [26.6, -6.4, 1.2], [7.2, -16.5, 1.1, -1.4], [8, -20.5, 1.1, -1.4], [9, -25.5, 1.2, -1.4], [9.8, -31, 1.8, -1.4], [31.6, -18, 1.1, -1.4], [33, -24, 1.1, -1.4]]) { p.box(s, 2.6, 0.9, VENT, x, 21.7 + y, z); p.box(s + 0.2, 0.14, 1.1, SHADE, x, 23 + y, z); p.box(s, 0.4, 0.7, SHADE, x, 23.25 + y, z); }

  // The dome: an eight-sided drum with windows, a flared skirt, eight ribs, and the lantern.
  const O = [3.97, -4.3], ring = (r, turn = 0) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2 + turn; return [O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r]; }), drum = ring(2.42);
  f.walls(drum, CORNICE, 21.35, DOME); f.band(drum, 19.35, 19.6, 0.1, RIB); f.band(drum, CORNICE, 16.9, 0.12, RIB); f.band(drum, 21.1, 21.35, 0.12, RIB);
  for (const e of edges(drum)) {
    const c = e.len / 2; for (const u of [-0.4, 0.4]) { f.window(...at(e, c + u), ...e.n, 19.75, 0.62, 1.2, { frame: TRIM, bar: TRIM, fw: 0.07, out: 0.05, bars: [0, 0], depth: 0.08, lit: 0.6 }); f.window(...at(e, c + u), ...e.n, 17, 0.42, 0.5, { frame: TRIM, fw: 0.06, out: 0.04, bars: [0, 0], depth: 0.05, lit: 0.2 }); }
    for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((k) => { const u = (k / 6 - 0.5) * 1.2, q = at(e, c + u, 0.08); return [q[0], 18.95 - Math.cos((u / 0.6) * (Math.PI / 2)) * 0.32, q[1]]; }); p.limb(a, b, 0.075, 0.075, SHADE, 5); } // garlands
  }
  for (const v of drum) { const l = Math.hypot(v[0] - O[0], v[1] - O[1]), n = [(v[0] - O[0]) / l, (v[1] - O[1]) / l]; for (const [y0, y1, a, b] of [[16.45, 17.2, 0.75, 0.42], [17.2, 18.3, 0.42, 0.2], [18.3, 21.3, 0.2, 0.18]]) { const P = (u, d, y) => { const q = side(...v, n, u, d); return [q[0], y, q[1]]; }; f.quad(RIB, P(-0.15, a, y0), P(0.15, a, y0), P(0.15, b, y1), P(-0.15, b, y1), [n[0], 0.2, n[1]]); for (const s of [-1, 1]) f.quad(RIB, P(s * 0.15, 0, y0), P(s * 0.15, a, y0), P(s * 0.15, b, y1), P(s * 0.15, 0, y1), [n[1] * s, 0, -n[0] * s]); } }
  const shell = [[2.42, 22.25], [2.46, 22.9], [2.36, 23.7], [2.1, 24.5], [1.7, 25.2], [1.22, 25.75], [0.85, 26.05]];
  lathe(f, O, [[2.75, 21.35], [2.98, 21.3], [2.98, 21.42], [2.68, 21.75], [2.42, 22.25]], DOME); lathe(f, O, shell, DOME); lathe(f, O, [[2.52, 22.18], [2.52, 22.34], [2.42, 22.36]], RIB);
  for (const v of ring(1)) for (let i = 0; i + 1 < shell.length; i++) { const u = [v[0] - O[0], v[1] - O[1]], P = ([r, y]) => [O[0] + u[0] * r, y, O[1] + u[1] * r]; p.limb(P(shell[i]), P(shell[i + 1]), 0.06, 0.06, RIB, 5); }
  lathe(f, O, [[0.95, 26], [0.95, 26.15], [0.72, 26.35], [0.72, 26.85], [0.84, 26.9], [0.84, 27], [0, 27.02]], RIB, 16);
  for (const v of ring(0.62)) { p.limb([v[0], 27, v[1]], [v[0], 28.4, v[1]], 0.07, 0.07, RIB, 6); p.box(0.13, 0.2, 0.13, RIB, O[0] + (v[0] - O[0]) * 1.4, 28.75, O[1] + (v[1] - O[1]) * 1.4); }
  lathe(f, O, [[0, 28.38], [0.8, 28.4], [0.92, 28.6], [0.62, 28.85], [0.46, 29.25], [0.4, 29.5], [0.24, 29.7], [0.16, 30.2], [0.05, 30.4]], DOME, 16); lathe(f, O, [[0.03, 30.35], [0.17, 30.5], [0.17, 30.62], [0.03, 30.78]], RIB, 8);
}

export default [{ name: 'Corner house on Magasinsgatan', at: [-212, 505], origin: [-215.51, 517.59], heading: 25.7, door: [20.1, 1], open: true, solids: [LOW], build: corner }];
