// Göteborg Grand Central, the station hall opened in December 2026, and Park Central beside it with its offices.
// The station's east front follows the architect's elevation: bays, bands, windows and the great arch were measured in it, and the map's
// 51.6 m of width gives the scale. The stepped north side, Park Central's boxes and all colours are read off photographs, the outlines
// come from the map. Guesses: the station's south and west sides, the south side and both ends of Park Central.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, LIT, LIT_HALL, rect, ROOM, UNLIT, wall } from './facade.js';
import { at } from './school-jarntorget.js';

const BRICK = paint('#afa7a0', 'brick'), COURSES = paint('#a29a93', 'brick'), GRILLE = paint('#7d7a75', 'brick'), BAND = paint('#9c9a94', 'step');
const BLACK = paint('#1d1e1f', 0), STEEL = paint('#4b4c4d', 0), FELT = paint('#66675f', 'roofing');

// The beds on the square, as the map has them.
const BEDS = [
  [[5.6, 17.9], [2.3, 17.9], [0.8, 16.5], [4.4, 12.7], [4.4, 9], [7.2, 9], [11.1, 12.4]],
  [[21.3, 15.3], [20.9, 18.5], [20, 19.4], [19.5, 19.3], [16.3, 15.8], [16.6, 12.5], [17.9, 11.3], [20.9, 14.3]],
  [[-4.7, 12.5], [-4.6, 16], [-7.7, 15.8], [-10.9, 12.6], [-11.5, 11.4], [-11.4, 6.9], [-9.5, 7.6]],
];

export default [
  { name: 'Göteborg Grand Central', at: [290, -425], origin: [347.45, -441.25], heading: 107.7, door: [0, 2], hall: true, solids: [...BEDS], build: station },
  { name: 'Park Central', at: [459, -476], origin: [536.7, -478.3], heading: 197.8, door: [39, 44], build: park },
];

// Heights in the elevation: the bands under the storeys, the windows and the parapet.
const MEZZ = 5.07, FIRST = 9.8, SECOND = 14.6, TOP = 20.5, PIER = 0.32;

/** Outline of an arch from the left foot to the right one: half width a, rise b over upright jambs of height s. */
const outline = ({ a, b, s }, n) => {
  const l = s ? [[-a, 0]] : []; for (let i = 0; i <= n; i++) { const q = Math.PI * (1 - i / n); l.push([a * Math.cos(q), s + b * Math.sin(q)]); }
  if (s) l.push([a, 0]); return l;
};

/** The hole of an arch in the wall: five rings of brick, each a step further back, then glass in black frames. */
function arch(f, e, c, o, { rings = 5, step = 0.2, post, rails, n }) {
  const N = e.n, T = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], P = ([u, v], d) => { const [x, z] = at(e, c + u); return [x + N[0] * d, v, z + N[1] * d]; };
  const k = (i) => { const t = (o.band * i) / rings; return outline({ a: o.a - t, b: o.b - t, s: o.s }, n); };
  for (let i = 0; i < rings; i++) {
    const A = k(i), B = k(i + 1), d = 0.14 - i * step, back = i === rings - 1 ? d - 0.5 : d - step;
    for (let j = 0; j + 1 < A.length; j++) {
      f.quad(BRICK, P(A[j], d), P(A[j + 1], d), P(B[j + 1], d), P(B[j], d), [N[0], 0, N[1]]);
      const m = (B[j][0] + B[j + 1][0]) / 2, h = (B[j][1] + B[j + 1][1]) / 2, up = Math.max(0, h - o.s), IN = [-T[0] * m, -up, -T[1] * m], OUT = [T[0] * m, up, T[1] * m]; // towards the middle of the arch, and away from it
      f.quad(BRICK, P(B[j], d), P(B[j + 1], d), P(B[j + 1], back), P(B[j], back), IN);
      if (!i) f.quad(BRICK, P(A[j], 0), P(A[j + 1], 0), P(A[j + 1], d), P(A[j], d), OUT);
    }
  }
  const I = k(rings), g = 0.14 - (rings - 1) * step - 0.5, a = o.a - o.band, b = o.b - o.band, top = (u) => o.s + b * Math.sqrt(Math.max(0, 1 - (u / a) ** 2));
  for (let j = 1; j + 1 < I.length; j++) f.tri(LIT_HALL, P(I[0], g), P(I[j], g), P(I[j + 1], g), [N[0], 0, N[1]]);
  const [x, z] = P([0, 0], g).filter((_, i) => i !== 1), bar = (u, w, y0, y1, d = 0.07) => { const [q, r] = at(e, c + u); f.block(q + x - at(e, c)[0], r + z - at(e, c)[1], ...N, w, y0, y1, d, BLACK); };
  for (let u = post; u < a; u += post) for (const q of [-u, u]) bar(q, 0.09, 0, top(q));
  bar(0, 0.09, rails.at(-1), top(0));
  for (const y of rails) { const w = y <= o.s ? a : a * Math.sqrt(Math.max(0, 1 - ((y - o.s) / b) ** 2)); bar(0, 2 * w, y - 0.05, y + 0.05); }
}

/** One wall of the station: bays of a window between brick piers on two storeys, below them the arches and a mezzanine. */
function side(f, e, i, { arches = [], small = [], door = [] }) {
  const n = Math.max(2, Math.round((e.len - 0.9) / 1.5)), w = (e.len - 0.9) / n, N = e.n, seed = i * 97;
  const over = (u, extra = 0) => { let y = 0; for (const { c, o } of arches) if (Math.abs(u - c) < o.a + extra) y = Math.max(y, o.s + o.b * Math.sqrt(Math.max(0, 1 - ((u - c) / (o.a + extra)) ** 2))); return y; };
  // Wall: whole above the arches, in strips round them.
  wall(f, e, FIRST, TOP, BRICK);
  const cuts = [0, e.len]; for (const { c, o } of arches) for (let k = 0; k <= 24; k++) cuts.push(c - o.a * Math.cos((k / 24) * Math.PI));
  cuts.sort((p, q) => p - q);
  for (let k = 0; k + 1 < cuts.length; k++) {
    const [u, v] = [cuts[k], cuts[k + 1]]; if (v - u < 1e-3) continue; const hit = arches.some(({ c, o }) => Math.abs((u + v) / 2 - c) < o.a);
    const P = (t, y) => { const [x, z] = at(e, t); return [x, y, z]; };
    if (hit) f.quad(COURSES, P(u, over(u + 1e-4)), P(v, over(v - 1e-4)), P(v, FIRST), P(u, FIRST), [N[0], 0, N[1]]);
    else wall(f, { ...e, a: at(e, u), b: at(e, v) }, 0, FIRST, COURSES);
    if (!hit) f.block(...at(e, (u + v) / 2), ...N, v - u, MEZZ, MEZZ + 0.29, PIER + 0.03, BAND);
  }
  for (const y of [FIRST, SECOND]) f.block(...at(e, e.len / 2), ...N, e.len + 2 * PIER, y, y + 0.3, PIER + 0.04, BAND);
  f.block(...at(e, e.len / 2), ...N, e.len + 2 * PIER, TOP, TOP + 0.3, PIER + 0.06, BAND);
  f.block(...at(e, e.len / 2), ...N, e.len, 19.58, TOP, 0.15, BRICK);
  // Piers in every storey, cut off by the arches.
  for (let k = 0; k <= n; k++) {
    const u = 0.45 + k * w, wide = k && k < n ? 0.48 : 0.9, y = Math.max(over(u - 0.24, 0.1), over(u + 0.24, 0.1));
    if (y < FIRST - 0.15) f.block(...at(e, u), ...N, wide, y ? y - 0.1 : 0, FIRST, PIER, BRICK);
    f.block(...at(e, u), ...N, wide, FIRST + 0.3, SECOND, PIER, BRICK); f.block(...at(e, u), ...N, wide, SECOND + 0.3, TOP, PIER, BRICK);
    if (k === n) break;
    const m = u + w / 2, o = { frame: BLACK, fw: 0.05, out: 0.02, bars: [0, 0], depth: 0.3 };
    for (const [q, v] of [[0, FIRST + 0.33], [1, SECOND + 0.33]]) f.window(...at(e, m), ...N, v, w - 0.56, 3.52, { ...o, glass: hash01(seed + k * 13 + q * 41 + (k >> 2)) < 0.42 ? ROOM : UNLIT });
    if (door.includes(k)) f.window(...at(e, m), ...N, 0.05, w - 0.56, 4.05, { ...o, glass: LIT_HALL, bars: [0, 1] });
  }
  for (const { c, o, more } of arches) arch(f, e, c, o, more);
  // Low round windows of the mezzanine, seen between the piers, over screens of brick with holes.
  for (const c of small) {
    const R = 4.5, cy = 4.2, Q = (r, q, d) => { const [x, z] = at(e, c + r * Math.cos(q)); return [x + N[0] * d, cy + r * Math.sin(q), z + N[1] * d]; }, q0 = Math.asin((MEZZ + 0.29 - cy) / R), S = 14;
    for (let j = 0; j < S; j++) {
      const p = q0 + ((Math.PI - 2 * q0) * j) / S, q = q0 + ((Math.PI - 2 * q0) * (j + 1)) / S, F = [N[0], 0, N[1]], [bx, bz] = at(e, c), B = [bx + N[0] * 0.04, MEZZ + 0.29, bz + N[1] * 0.04];
      f.tri(LIT_HALL, B, Q(R, p, 0.04), Q(R, q, 0.04), F); f.quad(BRICK, Q(R, p, 0.12), Q(R, q, 0.12), Q(R + 0.5, q, 0.12), Q(R + 0.5, p, 0.12), F);
    }
    wall(f, { ...e, a: at(e, c - 1.5 * w).map((v, j) => v + N[j] * 0.03), b: at(e, c + 1.5 * w).map((v, j) => v + N[j] * 0.03) }, 0, 4.1, GRILLE);
  }
}

const GREAT = { o: { a: 13.35, b: 9.72, s: 0, band: 1.75 }, more: { post: 1.63, rails: [2.75, 5.1], n: 36, step: 0.17 } };
const ROUND = { o: { a: 4.3, b: 4.3, s: 5.3, band: 1.2 }, more: { post: 1.55, rails: [2.75, 5.3], n: 16 } };

/** x runs north along the front, z towards the square. */
function station(p, f, drop) {
  const ring = [[5, -80.9], [10.1, -80.9], [10.4, -63], [16.1, -62.9], [15.9, -45], [19.3, -45], [19.4, -23.1], [24.8, -23.1], [25.8, 0], [-25.8, 0], [-26.7, -44], [-26, -119.1], [-0.7, -119.1], [-0.8, -98.8], [4.8, -98.7]];
  edges(ring).forEach((e, i) => {
    wall(f, e, -drop, 0.02, BAND); const mid = e.len / 2;
    if (i === 8) side(f, e, i, { arches: [{ c: mid, ...GREAT }], small: [mid - 19.1, mid + 19.1], door: [1, 5, 6, 27, 28, 32].filter((k) => k < 33) });
    else if (e.len > 15) {
      const n = Math.max(1, Math.floor(e.len / (i === 9 || i === 10 ? 10.5 : 9)));
      side(f, e, i, { arches: Array.from({ length: n }, (_, k) => ({ c: ((k + 0.5) * e.len) / n, ...ROUND })) });
    } else side(f, e, i, { door: [1] });
  });
  p.prism(ring, TOP - 0.3, TOP - 0.05, BAND, FELT);
  // Glass vault over the hall, and round it the screen of steel slats that hides the fans.
  f.barrel(-5.8, 5.8, -44, -9, TOP - 0.1, 2.1, LIT, 'z', { ribs: STEEL, pitch: 2.5, end: STEEL, n: 8 });
  for (const e of edges(rect(-18.5, 17.5, -43, -5.5))) {
    f.block(...at(e, e.len / 2), ...e.n, e.len, 22.75, 22.95, 0.12, STEEL); f.block(...at(e, e.len / 2), ...e.n, e.len, 21.6, 21.7, 0.06, STEEL);
    for (let u = 0; u <= e.len; u += e.len / Math.round(e.len / 2.6)) f.block(...at(e, u), ...e.n, 0.12, TOP - 0.1, 22.8, 0.1, STEEL);
  }
  for (const [x0, x1] of [[-18.5, -7.5], [7.5, 17.5]]) for (let z = -43; z < -5.5; z += 0.9) p.box(x1 - x0, 0.14, 0.22, STEEL, (x0 + x1) / 2, 22.85, z);
  p.box(9, 1.5, 20, STEEL, -13, TOP + 0.7, -28); p.box(7, 1.5, 18, STEEL, 12.5, TOP + 0.7, -26);
  for (let u = -18; u <= 18; u += 36) p.box(1.4, 1.4, 1.4, STEEL, u * 0.5 - 6, TOP + 0.6, -70);
  // Beds of dark soil in concrete edges, newly planted.
  const EDGE = paint('#b4b2ab', 'step'), SOIL = paint('#3a3029', 0), LEAF = [paint('#66753f', 0), paint('#7d8450', 0), paint('#566a3c', 0)];
  BEDS.forEach((bed, b) => {
    const inner = p.grow(bed, -0.4), xs = bed.map((v) => v[0]), zs = bed.map((v) => v[1]); f.walls(bed, -drop, 0.5, EDGE); f.walls(inner, 0.3, 0.5, EDGE, true);
    bed.forEach((v, i) => { const j = (i + 1) % bed.length; f.quad(EDGE, [v[0], 0.5, v[1]], [bed[j][0], 0.5, bed[j][1]], [inner[j][0], 0.5, inner[j][1]], [inner[i][0], 0.5, inner[i][1]], [0, 1, 0]); });
    p.prism(inner, 0.2, 0.38, SOIL, SOIL);
    const inside = (x, z) => inner.reduce((c, [ax, az], i) => { const [bx, bz] = inner[(i + 1) % inner.length]; return az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !c : c; }, false);
    for (let i = 0; i < 260; i++) {
      const h = (k) => hash01(b * 5003 + i * 17 + k * 911), x = Math.min(...xs) + h(1) * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + h(2) * (Math.max(...zs) - Math.min(...zs)); if (!inside(x, z)) continue;
      for (let k = 0; k < 5; k++) { const q = h(3) * 6 + k * 1.26, c = Math.cos(q), t = Math.sin(q), r = 0.16 + h(4 + k) * 0.16, y = 0.25 + h(9 + k) * 0.3; for (const n of [1, -1]) f.tri(LEAF[(i + k) % 3], [x - t * 0.05, 0.36, z + c * 0.05], [x + t * 0.05, 0.36, z - c * 0.05], [x + c * r, 0.36 + y, z + t * r], [c * n, 0.6 * n, t * n]); }
    }
  });
  // Beam with the doors under it, across the arch.
  f.block(0, -1.05, 0, 1, 20.6, 2.75, 3.35, 0.7, BLACK);
  for (const x of [-7.4, -2.5, 2.5, 7.4]) f.block(x, -1.05, 0, 1, 2.5, 0, 2.75, 0.55, STEEL), f.block(x, -0.5, 0, 1, 2.2, 0.05, 2.6, 0.04, LIT);
}

/** x runs west along the side to the park, z north. Boxes of glass behind upright fins, pushed over each other. */
function park(p, f, drop) {
  const FIN = paint('#d2ae7e', 0), PALE = paint('#dcc7a2', 0), STONE = paint('#b3a896', 'brick'), CAP = paint('#2d2c2a', 0), GLASS = paint('#2f5560', 'pane'), SHOP = paint('#2f4a52', 'paneLit'), OFFICE = paint('#31545e', 'paneRoom'), HEAD = paint('#1f3038', 0), MOSS = paint('#5f5d4b', 'roofing');
  const box = (ring, y0, y1, floors, seed, fins = 1) => {
    const h = (y1 - y0 - 0.3) / floors;
    edges(ring).forEach((e, s) => {
      const n = Math.round(e.len / 1.35), w = e.len / n;
      for (let k = 0; k < floors; k++) {
        const y = y0 + 0.12 + k * h;
        for (let i = 0; i < n; i += 3) wall(f, { ...e, a: at(e, i * w), b: at(e, Math.min(n, i + 3) * w) }, y, y + h - 0.55, hash01(seed * 91 + s * 37 + k * 131 + i * 7) < 0.36 ? OFFICE : GLASS);
        wall(f, e, y + h - 0.55, y + h, HEAD); if (k) f.block(...at(e, e.len / 2), ...e.n, e.len, y - 0.04, y + 0.04, 0.05, HEAD);
      }
      for (let i = 0; i <= n; i++) { // one face of each fin is pale, the other the colour of sand
        const u = Math.min(e.len - 0.13, Math.max(0.13, i * w)), [x, z] = at(e, u); f.block(x, z, ...e.n, 0.26 * fins + 0.08, y0 + 0.1, y1 - 0.16, 0.5 * fins, i % 2 ? FIN : PALE);
      }
      f.block(...at(e, e.len / 2), ...e.n, e.len + 1.1, y1 - 0.18, y1 + 0.02, 0.62 * fins, CAP); f.block(...at(e, e.len / 2), ...e.n, e.len + 1, y0, y0 + 0.12, 0.55 * fins, CAP);
    });
    f.quad(PALE, ...ring.map(([x, z]) => [x, y0 + 0.05, z]), [0, -1, 0]); f.quad(FELT, ...ring.map(([x, z]) => [x, y1 - 0.1, z]), [0, 1, 0]);
  };
  // Two storeys of brick piers; the passage lies between them.
  for (const ring of [rect(1.2, 35, 1.2, 41.3), rect(43.5, 147.4, 1.2, 41.3)]) edges(ring).forEach((e, s) => {
    wall(f, e, -drop, 0.35, STONE); const n = Math.round(e.len / 4.1), w = e.len / n;
    for (let i = 0; i < n; i++) { const a = { ...e, a: at(e, i * w), b: at(e, (i + 1) * w) }; wall(f, a, 0.35, 4.3, SHOP); wall(f, a, 5, 8.2, hash01(s * 17 + i * 5) < 0.4 ? OFFICE : GLASS); f.block(...at(e, (i + 0.5) * w), ...e.n, 0.08, 0.35, 8, 0.06, CAP); }
    f.block(...at(e, e.len / 2), ...e.n, e.len, 4.25, 5.05, 0.3, STONE); f.block(...at(e, e.len / 2), ...e.n, e.len, 7.9, 8.25, 0.3, STONE);
    for (let i = 0; i <= n; i++) f.block(...at(e, Math.min(e.len - 0.4, Math.max(0.4, i * w))), ...e.n, 0.85, 0, 8.25, 0.4, STONE);
  });
  box(rect(0.6, 36, 0.6, 41.9), 8.2, 15.8, 2, 1); box(rect(3, 42, 2.8, 39.7), 15.8, 19.4, 1, 2, 0.6); box(rect(0.6, 47, 0.6, 41.9), 19.4, 27, 2, 3);
  box(rect(42.5, 148, 0.6, 41.9), 8.2, 15.8, 2, 4); box(rect(47, 147.6, 2, 40.5), 15.8, 19.5, 1, 5);
  // The glass passage between the halves, with the way down to the trains.
  for (const e of edges(rect(35, 43.5, 4, 38.5))) if (e.n[1]) { for (let y = 0; y < 19; y += 3.85) wall(f, e, y, y + 3.85, y < 4 || y > 15 ? SHOP : OFFICE); wall(f, e, -drop, 0.02, STONE); f.grid(e, 0, 19.4, 2.1, 5, CAP, 0.12); f.block(...at(e, e.len / 2), ...e.n, 7, 3.1, 3.4, 1.6, CAP); }
  // Planted mounds over the plant rooms, and roof lights.
  for (const [x0, x1] of [[56, 84], [104, 138]]) p.roof(rect(x0, x1, 12, 31), 19.4, 22.3, MOSS, 0.55);
  p.box(16, 2, 12, FIN, 20, 28, 21);
}
