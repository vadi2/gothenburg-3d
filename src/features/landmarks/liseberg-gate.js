// The amusement park's main gate on Örgrytevägen: two pink towers of 1940 with white key patterns, gilded tops and stars, a screen and
// gold letters hung between them, a gate with white columns under a green eave, round white ticket booths beside it, under planted roofs that touch each other, and
// white lamp trees in front. The measures come from a camera fitted to one photo of 2023 (looked at only; it fits within about 3 pixels of
// 2,000, and the screen comes out at 16:9). The word on the gate and the picture on the screen are made up: no name, no logo. Guesses: the
// side towards the park, the six booths the photo does not show, the second lamp tree. The booths' scalloped rims are the city base map's, the colours
// of all roofs those of its aerial photo of 2025.
// Local frame: x along the gate to the west, z towards the street, y = 0 on the ground between the towers.
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, lid, rect, beam, LIT, ROOM } from './facade.js';

const PINK = paint('#bd9a90', 0), SEAM = paint('#a07f76', 0), ROSE = paint('#8d6a63', 0), WHITE = paint('#e4e2dc', 0), CREAM = paint('#d9d3c6', 0), GREEN = paint('#7f9d8c', 0), DEEP = paint('#2f5a4a', 0), MAROON = paint('#4a2f33', 0);
const BLACK = paint('#2b2226', 0), IRON = paint('#22332e', 0), GILT = paint('#d2a548', 12), RED = paint('#a8393c', 0), BULB = paint('#f1ead8', 42), GLOBE = paint('#e8ecec', 42), RIB = paint('#d6d1c4', 0), LEAF = paint('#8fae8c', 0), SETTS = paint('#b9b1a4', 'rubble'), GREY = paint('#7d8a92', 'roofing'), RIM = paint('#d3c8c0', 0), STONECROP = paint('#6b6148', 'ochre');
const PLANT = ['#4f6b38', '#5d7a40'].map((h) => paint(h, 0)), BLOOM = ['#b8434a', '#e0d9d2', '#c77f9a'].map((h) => paint(h, 0)), CLOTH = ['#a9c4d6', '#d9b23c', '#4d6f98'].map((h) => paint(h, 0));
const NIGHT = ['#1c1b2b', '#2a2238', '#45293f', '#6b3a3d'].map((h) => paint(h, 0)), DUSK = ['#1c1b2c', '#2a2239', '#452940', '#6b3a3e'].map((h) => paint(h, 170)), GLOW = paint('#a3a9ad', 138), STRIPE = paint('#ded8d0', 138), SHAPE = paint('#14141c', 0), CASE = paint('#8d9395', 0);

export const O = { origin: [1439.725, 1139.45], heading: 207.56 }; // midway between the towers
const COLUMNS = [4.44, 5.51, 7.62, 8.77], FRONT = 2.35, CAP = 4.2, TX = 4.96, TZ = 0.4, TW = 0.62, TD = 1.15, FOOT = 6.7, HEAD = 16.65;
const BOOTHS = [ // x, z, the scalloped rim of the roof
  [12.3, -0.9, [[14, 0.7], [13.9, -0.4], [14.2, -1.6], [14.5, -2.3], [13.8, -3.6], [13.2, -4], [12.1, -4.3], [11.7, -4.2], [11.1, -3.6], [10.3, -3.6], [9.5, -2.6], [9.1, -0.8], [9.4, 0.8], [9.9, 1.6], [10.8, 2.4], [11.7, 2.7], [12.8, 2], [13.6, 1.9], [14.2, 1.2]]],
  [17.1, -0.9, [[18.5, 1.7], [18.7, 0.1], [19.5, -1.2], [19.5, -1.6], [18.7, -3], [18.2, -3.4], [17.4, -3.6], [16.8, -3.6], [16.3, -3.3], [15.3, -3.1], [14.7, -2.6], [14, -1], [13.9, 0.2], [14.4, 1.8], [15.4, 2.8], [16.4, 3], [17.3, 2.5], [18, 2.6], [18.6, 2]]],
  [21.6, 0.4, [[22.9, 2.6], [23.5, 1.4], [24.2, 0.3], [24.3, -0.1], [24, -1.3], [23.3, -2], [22.8, -2.3], [21, -2.1], [20.4, -2.1], [19.5, -1.2], [18.8, -0.1], [18.5, 1.7], [19.2, 3.4], [20.2, 4.1], [20.7, 4.1], [21.3, 3.8], [22.1, 4], [22.9, 3.8]]],
  [25.9, 2.3, [[27.3, 4.2], [28.8, 2.6], [28.9, 2], [28.3, 0.4], [27.7, -0.1], [27.2, -0.3], [26.1, -0.1], [25.2, -0.2], [24.2, 0.3], [23.2, 1.8], [22.9, 2.6], [23.1, 4.8], [23.8, 5.7], [24.3, 5.8], [25.8, 5.7], [26.2, 5.9], [26.8, 5.7]]],
  [29.6, 4.9, [[30.9, 7.4], [31.3, 6.8], [32.8, 5.7], [33, 4.5], [32.7, 3.4], [32.1, 2.7], [30.4, 2.5], [30.1, 2.2], [29.5, 2.3], [28.6, 2.7], [27.3, 4.2], [26.8, 5.7], [26.8, 6.6], [27.4, 7.8], [28.9, 8.2], [29.6, 8.5], [30.4, 8.5]]],
  [33.1, 8.3, [[34, 10.9], [35.4, 9.8], [36.4, 9.4], [36.8, 7.9], [36.5, 6.7], [35.7, 6], [34.7, 5.9], [33.9, 5.4], [33.4, 5.5], [32.5, 5.9], [31.3, 6.8], [30.4, 8.5], [30.5, 10.1], [31.1, 11], [31.9, 11.1], [33, 11.6], [33.7, 11.6]]],
  [36.9, 11.5, [[35, 14.7], [34.2, 14.5], [33.5, 13.8], [33.4, 13.3], [34, 10.9], [35.4, 9.8], [37.2, 9.2], [37.6, 9.3], [38.3, 9.8], [39, 10], [39.8, 10.8], [40, 11.8], [39.9, 12.5], [39.2, 13.6], [37, 15.1], [35.9, 15.3]]],
];
const WALL_R = 1.72, LAMPS = [[12.7, 11], [-12.7, 11]], TUBS = [[5.6, 3.3, 0.42, 0.8], [6.75, 3.35, 0.46, 1.1], [-5.6, 3.3, 0.42, 0.8], [-6.75, 3.35, 0.46, 1.1]], BINS = [[8.15, 3.5], [-8.15, 3.5]];
const round = (x, z, r, n = 10) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) * 2 * Math.PI) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

export default [
  { name: 'Park entrance', at: [1435.2, 1141.8], also: [[1444.3, 1137.1]], ...O, open: true, fine: true, build: gate,
    solids: [rect(3.95, 9, -2.5, 2.5), rect(-9, -3.95, -2.5, 2.5), ...LAMPS.map(([x, z]) => round(x, z, 0.24, 6)), ...TUBS.map(([x, z, r]) => round(x, z, r, 6)), ...BINS.map(([x, z]) => round(x, z, 0.36, 6))] },
  { name: 'Park booths', at: [1429, 1146], also: [[1425, 1148], [1420, 1149], [1416, 1149], [1411, 1149], [1407, 1148], [1401, 1146]], ...O, open: true, fine: true, door: [12.3, 1.4], build: booths,
    solids: BOOTHS.map(([x, z]) => round(x, z, WALL_R + 0.1)) },
];

/** Drawing on a wall: `flat` paints a patch `u` metres right of the middle of the wall's edge e, `line` a stroke between two points of it. */
function sheet(f, e, d) {
  const mx = (e.a[0] + e.b[0]) / 2, mz = (e.a[1] + e.b[1]) / 2, [nx, nz] = e.n, P = (u, y) => [mx + nz * u + nx * d, y, mz - nx * u + nz * d], N = [nx, 0, nz];
  return {
    P,
    flat(hex, u, w, y0, y1) { f.quad(hex, P(u - w / 2, y0), P(u + w / 2, y0), P(u + w / 2, y1), P(u - w / 2, y1), N); },
    line(hex, pts, w) {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [[a, b], [c, g]] = [pts[i], pts[i + 1]], l = Math.hypot(c - a, g - b), s = (-(g - b) / l) * (w / 2), t = ((c - a) / l) * (w / 2), k = ((c - a) / l) * w * 0.35, m = ((g - b) / l) * w * 0.35;
        f.quad(hex, P(a + s - k, b + t - m), P(a - s - k, b - t - m), P(c - s + k, g - t + m), P(c + s + k, g + t + m), N);
      }
    },
  };
}

/** Fine seams of a boarded wall, seen from close by. */
function boards(f, ring, y0, y1, step = 0.16) {
  for (const e of edges(ring)) { const s = sheet(f.fine, e, 0.006), n = Math.round(e.len / step); for (let i = 1; i < n; i++) s.flat(SEAM, -e.len / 2 + (i * e.len) / n, 0.014, y0, y1); }
}

/** A square wave of strips along a wall, between y0 and y1. */
export function key(f, e, y0, y1, d, hex, period = 0.44, w = 0.05) {
  const s = sheet(f, e, d), n = Math.round(e.len / period), l = e.len / n;
  for (let i = 0; i < n; i++) {
    const u = -e.len / 2 + i * l;
    s.flat(hex, u + l * 0.25, l / 2 + w, y1 - w, y1); s.flat(hex, u + l * 0.75, l / 2 + w, y0, y0 + w);
    s.flat(hex, u, w, y0, y1); s.flat(hex, u + l / 2, w, y0, y1);
  }
}

function tower(p, f, x) {
  const ring = rect(x - TW, x + TW, TZ - TD, TZ + TD), N = 10;
  f.walls(ring, FOOT - 0.4, HEAD, PINK); boards(f, ring, FOOT, HEAD);
  for (const e of edges(ring)) {
    const s = sheet(f, e, 0.05), h = e.len / 2;
    for (const t of [-1, 1]) s.flat(DEEP, t * (h - 0.04), 0.08, FOOT, HEAD);
    if (e.n[1]) { // to the street and to the park: a white rib with a row of hooks on both sides
      f.block(x, TZ + e.n[1] * TD, 0, e.n[1], 0.15, FOOT, HEAD, 0.12, WHITE);
      for (let i = 0; i < N; i++) for (const t of [-1, 1]) {
        const y = FOOT + 0.35 + i * 0.98 + (t > 0 ? 0.42 : 0), u = t * 0.3; if (y + 0.78 > HEAD) continue;
        s.line(WHITE, [[u - 0.11, y + 0.78], [u, y + 0.78], [u, y], [u + 0.11, y]], 0.045);
      }
    } else { // the two other sides: a band of rings and bars between two thin lines
      for (const t of [-1, 1]) s.flat(CREAM, t * 0.62, 0.05, FOOT, HEAD);
      const step = (HEAD - FOOT) / 5;
      for (let i = 0; i < 5; i++) {
        const y = FOOT + i * step, m = y + step / 2;
        s.line(CREAM, Array.from({ length: 9 }, (_, k) => [Math.cos((k * Math.PI) / 4) * 0.2, m + Math.sin((k * Math.PI) / 4) * 0.27]), 0.085);
        for (const t of [-1, 1]) {
          s.flat(CREAM, 0, 0.56, m + t * 0.4 - 0.04, m + t * 0.4 + 0.04); s.flat(CREAM, 0, 0.56, m + t * 0.72 - 0.035, m + t * 0.72 + 0.035);
          for (const u of [-0.24, 0.24]) s.flat(CREAM, u, 0.08, Math.min(m + t * 0.72, m + t * step / 2), Math.max(m + t * 0.72, m + t * step / 2));
          s.flat(CREAM, 0, 0.09, Math.min(m + t * 0.4, m + t * 0.72), Math.max(m + t * 0.4, m + t * 0.72));
        }
      }
    }
  }
  // Toothed band, a cove, and a green cap whose rim turns up at the corners.
  const y1 = HEAD + 0.28, y2 = HEAD + 0.8, lip = rect(x - TW - 0.24, x + TW + 0.24, TZ - TD - 0.24, TZ + TD + 0.24);
  f.band(ring, HEAD, y1, 0.07, DEEP);
  for (const e of edges(p.grow(ring, 0.07))) { const s = sheet(f, e, 0.012), n = Math.round(e.len / 0.17); for (let i = 0; i < n; i++) s.flat(GREEN, -e.len / 2 + ((i + 0.5) * e.len) / n, 0.08, HEAD + 0.05, y1 - 0.05); }
  const low = edges(p.grow(ring, 0.04)); edges(lip).forEach((e, i) => { const g = low[i]; f.quad(PINK, [g.a[0], y1, g.a[1]], [g.b[0], y1, g.b[1]], [e.b[0], y2, e.b[1]], [e.a[0], y2, e.a[1]], [e.n[0], -0.5, e.n[1]]); });
  p.prism(lip, y2, y2 + 0.24, GREEN, GREEN);
  for (const e of edges(lip)) {
    const rim = (t) => y2 + 0.24 + 0.3 * Math.abs(2 * t - 1) ** 2.4 + 0.035 * Math.cos(t * Math.PI * 8), q = (t, out) => [e.a[0] + (e.b[0] - e.a[0]) * t + e.n[0] * out, e.a[1] + (e.b[1] - e.a[1]) * t + e.n[1] * out];
    for (let i = 0; i < 16; i++) { const a = i / 16, b = (i + 1) / 16, A = q(a, 0.03), B = q(b, 0.03), D = q(a, -0.05), E = q(b, -0.05);
      f.quad(GREEN, [A[0], y2 + 0.02, A[1]], [B[0], y2 + 0.02, B[1]], [B[0], rim(b), B[1]], [A[0], rim(a), A[1]], [e.n[0], 0, e.n[1]]); f.quad(GREEN, [D[0], y2 + 0.2, D[1]], [E[0], y2 + 0.2, E[1]], [E[0], rim(b), E[1]], [D[0], rim(a), D[1]], [-e.n[0], 0, -e.n[1]]);
      f.quad(GREEN, [A[0], rim(a), A[1]], [B[0], rim(b), B[1]], [E[0], rim(b), E[1]], [D[0], rim(a), D[1]], [0, 1, 0]); }
  }
  // Round-topped fins set with studs, between two gilded troughs that flare out to the street and to the park.
  const b = y2 + 0.24, top = b + 1.95;
  for (const [z, w, h] of [[-0.42, 0.44, top - 0.12], [-0.14, 0.5, top], [0.14, 0.5, top], [0.42, 0.44, top - 0.12]]) {
    const arch = [[w, b], ...Array.from({ length: 9 }, (_, i) => { const a = (i * Math.PI) / 8; return [Math.cos(a) * w, h - w * 0.6 + Math.sin(a) * w * 0.6]; }), [-w, b]];
    for (const s of [-1, 1]) for (let i = 1; i + 1 < arch.length; i++) f.tri(CREAM, ...[arch[0], arch[i], arch[i + 1]].map(([u, y]) => [x + u, y, TZ + z + s * 0.07]), [0, 0, s]);
    for (let i = 0; i + 1 < arch.length; i++) { const [[u, y], [v, k]] = [arch[i], arch[i + 1]]; f.quad(i % 2 ? CREAM : PINK, [x + u, y, TZ + z - 0.07], [x + v, k, TZ + z - 0.07], [x + v, k, TZ + z + 0.07], [x + u, y, TZ + z + 0.07], [k - y, u - v, 0]); }
  }
  for (const s of [-1, 1]) {
    const n = 7, at = (i) => { const t = i / n; return [0.3 + 0.2 * t ** 2.6, b + 1.9 * t, TZ + s * (0.52 + 0.55 * t ** 2.6)]; };
    for (let i = 0; i < n; i++) { const [w, y, z] = at(i), [v, k, q] = at(i + 1); for (const o of [s, -s]) f.quad(GILT, [x - w, y, z], [x + w, y, z], [x + v, k, q], [x - v, k, q], [0, -0.1 * o * s, o]); for (const t of [-1, 1]) f.quad(GILT, [x + t * w, y, z], [x + t * v, k, q], [x + t * v * 0.8, k, TZ + s * 0.45], [x + t * w * 0.8, y, TZ + s * 0.45], [t, 0, 0]); }
    f.quad(GILT, [x - 0.5, top - 0.05, TZ + s * 1.07], [x + 0.5, top - 0.05, TZ + s * 1.07], [x + 0.4, top - 0.12, TZ + s * 0.45], [x - 0.4, top - 0.12, TZ + s * 0.45], [0, 1, 0]);
  }
  // Mast, dish and star.
  const c = 22.9; p.limb([x, top - 0.3, TZ], [x, c, TZ], 0.075, 0.045, WHITE, 8); p.lathe([[0.05, -0.06], [0.33, 0.05], [0.33, 0.09], [0.05, 0.16]], 12, GREEN, x, 21.6, TZ);
  p.ball(0.24, RED, x, c, TZ);
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, r = i % 2 ? 0.46 : 0.62; p.limb([x, c, TZ], [x + Math.cos(a) * r, c + Math.sin(a) * r, TZ], 0.12, 0.012, GILT, 4); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.8; p.limb([x, c, TZ], [x + Math.cos(a) * 0.3, c + Math.sin(a) * 0.3, TZ + s * 0.42], 0.1, 0.012, GILT, 4); }
}

/** A made-up word in gold handwriting ("Karusell", a merry-go-round): strokes per letter, height of a small letter = 1. */
const LETTERS = { K: [1.3, [[0.35, 2], [0.1, 0]], [[1.2, 2], [0.25, 0.95]], [[0.25, 0.95], [0.62, 0.55], [0.95, 0.02], [1.35, 0.15]]], a: [1.12, [[0.95, 0.9], [0.55, 1], [0.15, 0.7], [0.1, 0.25], [0.4, 0], [0.75, 0.25], [0.95, 0.9], [0.9, 0.2], [1.2, 0.12]]],
  r: [0.85, [[0.28, 0.98], [0.22, 0]], [[0.25, 0.6], [0.55, 0.98], [0.85, 0.85]]], u: [1.08, [[0.1, 0.98], [0.06, 0.3], [0.3, 0], [0.65, 0.25], [0.85, 0.98], [0.8, 0.2], [1.1, 0.12]]], s: [0.88, [[0.78, 0.82], [0.45, 1], [0.2, 0.8], [0.35, 0.56], [0.65, 0.4], [0.6, 0.1], [0.3, 0], [0.02, 0.15]]],
  e: [0.98, [[0.1, 0.45], [0.7, 0.6], [0.62, 0.95], [0.3, 0.92], [0.06, 0.45], [0.2, 0.06], [0.55, 0], [0.95, 0.25]]], l: [0.66, [[0.05, 0.3], [0.5, 1.5], [0.42, 2], [0.2, 1.7], [0.12, 0.4], [0.3, 0], [0.68, 0.2]]] };
const soft = (s) => s.length < 3 ? s : s.flatMap((b, i) => { // a smooth stroke through the points
  const c = s[i + 1]; if (!c) return [b]; const a = s[i - 1] ?? b, d = s[i + 2] ?? c;
  return [0, 0.25, 0.5, 0.75].map((t) => [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
});
function script(p, word, x0, y0, z, k) {
  let x = 0; const at = ([u, v]) => [x0 + (x + u + 0.3 * v) * k, y0 + v * k, z];
  for (const c of word) { const [wide, ...strokes] = LETTERS[c]; for (const s of strokes) { const q = soft(s); for (let i = 0; i + 1 < q.length; i++) p.limb(at(q[i]), at(q[i + 1]), 0.085, 0.085, GILT, 6); for (const v of [q[0], q.at(-1)]) p.ball(0.085, GILT, ...at(v)); } x += wide; }
  const tail = [[-0.4, 0.1], [0.4, -0.35], [1.6, -0.42], [2.9, -0.2]]; x = 0; for (let i = 0; i < 3; i++) p.limb(at(tail[i]), at(tail[i + 1]), i ? 0.08 : 0.05, i < 2 ? 0.08 : 0.03, GILT, 6);
}

/** What hangs between the towers: thin white frame, screen, letters, a silver fan and three flags. */
function between(p, f) {
  const E = TX - TW, X0 = -3.35, X1 = 3.35, Y0 = 8.28, Y1 = 12.05, Z = TZ + 0.32;
  for (const y of [9.4, 11.7, 14.05, 16.45]) for (const z of [-0.13, 0.13]) beam(p, [-E, y, TZ + z], [E, y, TZ + z], 0.07, WHITE);
  for (const x of [-2.18, 0, 2.18]) { f.block(x, TZ - 0.07, 0, 1, 0.13, FOOT, 16.5, 0.13, WHITE); p.limb([x, 16.45, TZ], [x, 20.1, TZ], 0.05, 0.035, WHITE, 6); p.ball(0.08, GILT, x, 20.15, TZ); }
  [-2.18, 0, 2.18].forEach((x, i) => { // flags in little wind: they fall in folds along the pole
    const at = (k, low) => [x + 0.04 + k * 0.19, 19.9 - 0.14 * k * k * 0.55 - (low ? 1.75 - k * 0.05 : 0), TZ + Math.sin(k * 1.9 + i) * 0.13];
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) f.quad(CLOTH[i], at(k, 1), at(k + 1, 1), at(k + 1, 0), at(k, 0), [0, 0, s]);
  });
  p.prism(rect(X0, X1, Z - 0.3, Z), Y0, Y1, CASE, CASE);
  const s = sheet(f, { a: [X0, Z], b: [X1, Z], n: [0, 1] }, 0.012), W = X1 - X0 - 0.12, H = Y1 - Y0 - 0.12, y0 = Y0 + 0.06, up = sheet(f, { a: [X0, Z], b: [X1, Z], n: [0, 1] }, 0.02), out = sheet(f, { a: [X0, Z], b: [X1, Z], n: [0, 1] }, 0.045), mid = sheet(f, { a: [X0, Z], b: [X1, Z], n: [0, 1] }, 0.032);
  NIGHT.toReversed().forEach((hex, i) => s.flat(hex, 0, W, y0 + (H * [0, 0.18, 0.36, 0.62][i]), y0 + H * [0.18, 0.36, 0.62, 1][i])); // a fair by night: big wheel, tents, a string of lamps; it glows after dark
  for (let i = 0; i < 20; i++) { const y = (i + 0.5) / 34, h = (0.9 * (1 - i / 20) ** 1.4 * H) / 34 / 2; up.flat(DUSK[y < 0.18 ? 3 : y < 0.36 ? 2 : 1], 0, W, y0 + y * H - h, y0 + y * H + h); } // after dark these shine, closest together at the horizon
  const c = [1.35, y0 + 1.95], ringOf = (r, n) => Array.from({ length: n + 1 }, (_, i) => [c[0] + Math.cos((i * 2 * Math.PI) / n) * r, c[1] + Math.sin((i * 2 * Math.PI) / n) * r]);
  mid.line(GLOW, ringOf(1.35, 24), 0.03); for (const q of ringOf(1.35, 12).slice(1)) { mid.line(GLOW, [c, q], 0.015); out.flat(BULB, q[0], 0.09, q[1] - 0.045, q[1] + 0.045); }
  for (const q of ringOf(1.5, 12).slice(1)) mid.flat(BLOOM[Math.abs(Math.round(q[0] * 7)) % 3], q[0], 0.15, q[1] - 0.12, q[1] + 0.02);
  for (const t of [-1, 1]) mid.line(SHAPE, [c, [c[0] + t * 0.8, y0]], 0.07);
  [[-2.7, 0.75, 1.1], [-1.75, 0.95, 1.5], [-0.7, 0.7, 1]].forEach(([u, w, h], i) => { for (let k = 0; k < 6; k++) { const a = u - w / 2 + (k * w) / 6; f.tri(k % 2 ? STRIPE : BLOOM[i % 2 ? 2 : 0], mid.P(a, y0 + h * 0.55), mid.P(a + w / 6, y0 + h * 0.55), mid.P(u, y0 + h), [0, 0, 1]); mid.flat(k % 2 ? SHAPE : NIGHT[3], a + w / 12, w / 6, y0, y0 + h * 0.55); } });
  for (let i = 0; i <= 22; i++) { const t = i / 22, u = -3 + 3.6 * t; out.flat(BULB, u, 0.045, y0 + 2.7 - 1.1 * Math.sin(Math.PI * t) + 0.5 * t, y0 + 2.745 - 1.1 * Math.sin(Math.PI * t) + 0.5 * t); }
  for (let i = -4; i <= 4; i++) { const h = [1.05, 0.85, 0.85, 0.55, 0.4][Math.abs(i)]; p.box(0.2, h, 0.05, CASE, i * 0.2, Y1 + h / 2 - 0.05, TZ + (i % 2 ? 0.03 : 0)); } // a silver fan behind the screen
  script(p, 'Karusell', -2.95, 13.15, TZ + 0.3, 0.78);
}

/** The serpent of white pipe on each shoulder of the roof, round a black twig. */
function serpent(p, x) {
  const at = (i) => { const t = i / 26, w = 0.42 - 0.24 * t; return [x + Math.sin(t * Math.PI * 6 + 0.4) * w, 6.32 + 2.1 * t, TZ]; };
  for (let i = 0; i < 26; i++) p.limb(at(i), at(i + 1), 0.085, 0.085, WHITE, 6);
  p.limb([x, 6.1, TZ], [x, 8.85, TZ], 0.03, 0.015, BLACK, 5);
  for (const [y, u] of [[6.45, 0.4], [6.5, -0.3], [8.5, 0.16], [8.6, -0.16], [8.72, 0.12]]) p.limb([x, y - 0.1, TZ], [x + u, y + 0.08, TZ], 0.02, 0.01, BLACK, 4);
}

/** One leaf of the iron gate, from the hinge to its lower free end; folded back along the wall. */
function leaf(p, f, a, b, h0, h1) {
  const n = Math.max(6, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.15)), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], h = (t) => h0 + (h1 - h0) * Math.sin((t * Math.PI) / 2);
  for (let i = 0; i <= n; i++) { const [x, z] = at(i / n), r = i % n ? 0.013 : 0.05; p.limb([x, 0.1, z], [x, h(i / n), z], r, r, IRON, i % n ? 4 : 6); if (i < n) { const [u, v] = at((i + 1) / n); for (const y of [[h(i / n), h((i + 1) / n)], [0.2, 0.2], [1.1, 1.1], [1.25, 1.25]]) p.limb([x, y[0], z], [u, y[1], v], 0.02, 0.02, IRON, 4); } }
  const [x, z] = at(0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; for (const s of [-1, 1]) p.disc(0.3, IRON, x, 2.3, z, s * N[0], s * N[1], 0.03);
}

/** Lamp tree: five arms from one collar, each with a cup that carries five clear globes, all white. */
function lampTree(p, f, x, z, drop) {
  p.lathe([[0.2, -drop], [0.2, 0.9], [0.13, 1.06], [0.115, 4.1], [0.1, 5.05]], 12, WHITE, x, 0, z); p.cyl(0.2, 0.2, 0.2, 12, WHITE, x, 5.0, z);
  const arm = (o, a, r, h, w, n) => { const at = (i) => { const t = (i / n) * (Math.PI / 2); return [o[0] + Math.cos(a) * (0.05 + r * (1 - Math.cos(t))), o[1] + h * Math.sin(t), o[2] + Math.sin(a) * (0.05 + r * (1 - Math.cos(t)))]; }; for (let i = 0; i < n; i++) p.limb(at(i), at(i + 1), w, w, WHITE, 6); return at(n); };
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 + 0.3, tall = i % 2 ? 1.95 : 1.35, c = arm([x, 5.05, z], a, tall > 1.5 ? 0.75 : 1.2, tall, 0.05, 6);
    p.cyl(0.17, 0.17, 0.16, 12, WHITE, c[0], c[1] + 0.06, c[2]);
    for (let k = 0; k < 5; k++) { const e = arm([c[0], c[1] + 0.12, c[2]], a + k * 1.2566, k % 2 ? 0.3 : 0.6, k % 2 ? 0.95 : 0.52, 0.026, 4); p.cyl(0.1, 0.07, 0.12, 8, WHITE, e[0], e[1] + 0.05, e[2]); p.ball(0.215, GLOBE, e[0], e[1] + 0.29, e[2]); }
  }
}

function gate(p, f, drop) {
  const Z = 2.05, BEAM = 4.28, tops = rect(-9, 9, -2.55, 2.55);
  for (const s of [-1, 1]) {
    tower(p, f, s * TX); serpent(p, s * 7.85);
    const span = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], [i0, i1] = span(4.1, 5.85), [o0, o1] = span(7.3, 8.95), [m0, m1] = span(5.85, 7.3);
    for (const pier of [rect(i0, i1, -Z, Z), rect(o0, o1, -Z, Z)]) { f.walls(pier, -drop, 0.32, ROSE); f.walls(pier, 0.32, BEAM, PINK); f.band(pier, 0.3, 0.36, 0.03, ROSE); boards(f, pier, 0.36, BEAM); }
    for (const t of [-1, 1]) { // between the piers a low wall with a poster case; above it you see the sky
      const y = 3.14, wall = rect(m0, m1, Math.min(t * 1.55, t * 1.8), Math.max(t * 1.55, t * 1.8)); p.prism(wall, -drop, y, PINK, SEAM); f.block(s * 6.575, t * 1.8, 0, t, 1.45, y - 0.08, y, 0.05, CREAM);
      f.block(s * 6.575, t * 1.8, 0, t, 1.2, 1.05, 2.75, 0.06, WHITE); f.block(s * 6.575, t * 1.8, 0, t, 1.34, 2.75, 2.87, 0.14, WHITE); f.block(s * 6.575, t * 1.8, 0, t, 1.3, 0.98, 1.05, 0.12, WHITE);
      f.block(s * 6.575, t * 1.8, 0, t, 0.92, 1.2, 2.6, 0.075, LEAF); const q = sheet(f, { a: [s * 6.575, t * 1.8], b: [s * 6.575, t * 1.8], n: [0, t] }, 0.085); // poster: a tent and a sun, no words
      q.flat(BLOOM[1], 0, 0.8, 1.27, 2.53); q.flat(GREEN, 0, 0.8, 1.27, 1.6); f.tri(BLOOM[0], q.P(-0.3, 1.6), q.P(0.3, 1.6), q.P(0, 2.15), [0, 0, t]); p.disc(0.09, GILT, s * 6.575 + 0.22, 2.32, t * 1.8, 0, t, 0.09);
      for (const x of COLUMNS) {
        p.limb([s * x, -drop, t * FRONT], [s * x, 3.78, t * FRONT], 0.205, 0.19, WHITE, 16);
        p.lathe([[0.2, 0], [0.225, 0.02], [0.215, 0.12], [0.24, 0.3], [0.3, 0.44]], 12, BLACK, s * x, CAP - 0.44, t * FRONT);
        for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, r = 0.235, w = 0.13, P = (q, y) => [s * x + Math.cos(q) * r, y, t * FRONT + Math.sin(q) * r]; f.tri(DEEP, P(a - w * 2, 3.79), P(a + w * 2, 3.79), P(a, 3.95), [Math.cos(a), 0, Math.sin(a)]); }
        p.box(0.72, 0.08, 0.72, CREAM, s * x, CAP + 0.04, t * (FRONT - 0.02)); p.disc(0.11, BLACK, s * x, 4.5, t * 2.55, 0, t, 0.03);
      }
    }
    leaf(p, f, [s * 3.98, 1.5], [s * 3.6, -1.5], 3.75, 2.5);
  }
  // Beam, moulding, the deep eave with its white key pattern on maroon, and a green edge all round.
  p.prism(tops, BEAM, 4.74, PINK, PINK); f.band(tops, 4.72, 4.84, 0.17, CREAM);
  const under = rect(-9.88, 9.88, -3.12, 3.12), edge = rect(-10.05, 10.05, -3.28, 3.28), inner = rect(-8.75, 8.75, -2.25, 2.25);
  p.prism(under, 4.84, 5.12, MAROON, MAROON); { const Y = 4.835; f.quad(CREAM, [-9.88, Y, -3.12], [9.88, Y, -3.12], [9.88, Y, 3.12], [-9.88, Y, 3.12], [0, -1, 0]); }
  for (const e of edges(under)) key(f, e, 4.88, 5.07, 0.012, WHITE);
  p.prism(p.grow(under, 0.07), 5.12, 5.2, WHITE, WHITE); p.prism(edge, 5.2, 5.42, GREEN, GREEN); f.slope(edge, inner, 5.42, 5.6, GREY);
  f.quad(CREAM, [-4.1, BEAM - 0.01, -2.5], [4.1, BEAM - 0.01, -2.5], [4.1, BEAM - 0.01, 2.5], [-4.1, BEAM - 0.01, 2.5], [0, -1, 0]); // ceiling of the way in, with a row of bulbs round it
  const dot = (x, z, y = BEAM - 0.03) => f.quad(BULB, [x - 0.04, y, z - 0.04], [x + 0.04, y, z - 0.04], [x + 0.04, y, z + 0.04], [x - 0.04, y, z + 0.04], [0, -1, 0]);
  const lamp = (x, z, y, t) => { dot(x, z, y); f.quad(BULB, [x - 0.045, y - 0.01, z], [x + 0.045, y - 0.01, z], [x + 0.045, y + 0.08, z], [x - 0.045, y + 0.08, z], [0, 0, t]); }; // seen from the street as well
  for (let x = -3.8; x <= 3.81; x += 0.29) for (const t of [-1, 1]) lamp(x, t * 2.1, BEAM - 0.1, t); for (let z = -1.8; z < 2; z += 0.3) for (const x of [-3.8, 3.8]) dot(x, z);
  for (let x = -9.5; x <= 9.51; x += 0.5) for (const t of [-1, 1]) lamp(x, t * 2.9, 4.75, t);
  // Attic with a garland of white bows, a sunflower under each tower, and lower shoulders for the serpents.
  const attic = rect(-5.75, 5.75, -2.25, 2.25); p.prism(attic, 5.4, 6.7, PINK, GREY); f.band(attic, 6.62, 6.74, 0.1, SEAM); f.band(attic, 6.74, 6.79, 0.14, DEEP);
  for (const s of [-1, 1]) { const low = rect(Math.min(s * 5.75, s * 8.7), Math.max(s * 5.75, s * 8.7), -1.95, 1.95); p.prism(low, 5.4, 6.12, PINK, GREY); f.band(low, 6.08, 6.16, 0.1, MAROON); }
  for (const t of [-1, 1]) {
    const e = { a: [0, t * 2.25], b: [0, t * 2.25], n: [0, t] }, s = sheet(f, e, 0.06), w = 0.12, hi = 6.36, lo = 5.88;
    for (const m of [-1, 1]) {
      for (let i = 0; i < 3; i++) { const c = 1.42 + i * 0.98; s.line(CREAM, [[c - 0.49, hi], ...Array.from({ length: 7 }, (_, k) => { const a = Math.PI * (1 + k / 6); return [c + Math.cos(a) * 0.4, lo + 0.3 + Math.sin(a) * 0.3]; }), [c + 0.49, hi]].map(([u, y]) => [m * u, y]), w); }
      s.line(CREAM, [[3.87, hi], [3.87, lo], [4.1, lo]].map(([u, y]) => [m * u, y]), w); s.line(CREAM, [[0.93, hi], [0.93, lo], [0.52, lo], [0.52, 6.2], [0.74, 6.2]].map(([u, y]) => [m * u, y]), w); s.line(CREAM, [[0.52, hi], [0.1, hi], [0.1, lo], [0.3, lo], [0.3, 6.12]].map(([u, y]) => [m * u, y]), w);
      const x = m * 4.95, P = (a, r) => [x + Math.cos(a) * r, 6.06 + Math.sin(a) * r, t * 2.32];
      for (let i = 0; i < 18; i++) { const a = (i * Math.PI) / 9; f.tri(GILT, P(a - 0.16, 0.2), P(a + 0.16, 0.2), P(a, 0.33), [0, 0, t]); } p.disc(0.235, GILT, x, 6.06, t * 2.25, 0, t, 0.09); p.disc(0.13, BLACK, x, 6.06, t * 2.25, 0, t, 0.11);
    }
  }
  between(p, f);
  // The way for one beside the gate: a small green roof and an iron leaf, up to the first booth.
  { const y = 2.88, a = rect(8.95, 10.55, 0.1, 2.3); p.prism(a, y, y + 0.2, MAROON, MAROON); for (const e of edges(a)) key(f, e, y + 0.03, y + 0.17, 0.012, WHITE, 0.3, 0.035); const lip = p.grow(a, 0.12); p.prism(lip, y + 0.2, y + 0.32, GREEN, GREEN); f.slope(lip, rect(8.96, 9.6, 0.8, 1.6), y + 0.32, y + 0.72, GREEN);
    for (const z of [0.3, 2.15]) p.limb([10.42, -drop, z], [10.42, y, z], 0.05, 0.05, IRON, 6); leaf(p, f, [10.42, 2.15], [10.42, 0.35], 2.4, 2.4); for (let x = 9.2; x < 10.5; x += 0.25) dot(x, 1.9, y - 0.01); }
  for (const [x, z, r, h] of TUBS) {
    p.lathe([[r * 0.55, -0.3], [r * 0.6, 0.06], [r * 0.95, h * 0.6], [r, h], [r * 0.9, h]], 14, RIB, x, 0, z);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * (0.25 + 0.62 * ((i * 0.37) % 1)); p.ball(r * 0.42, PLANT[i % 2], x + Math.cos(a) * q, h + 0.1 + 0.05 * (i % 4), z + Math.sin(a) * q); }
    for (let i = 0; i < 22; i++) { const a = i * 2.4, q = r * (0.2 + 0.95 * ((i * 0.29) % 1));  p.box(0.08, 0.08, 0.08, BLOOM[i % 3], x + Math.cos(a) * q, h + 0.42 - 0.25 * (q / r) ** 2 + 0.03 * (i % 3), z + Math.sin(a) * q); }
  }
  for (const [x, z] of BINS) { // white bins of upright slats under a domed lid
    p.cyl(0.29, 0.29, 0.95, 14, RIB, x, 0.52, z); for (let i = 0; i < 18; i++) { const a = (i * Math.PI) / 9; f.block(x + Math.cos(a) * 0.29, z + Math.sin(a) * 0.29, Math.cos(a), Math.sin(a), 0.055, -0.3, 1.02, 0.04, WHITE); }
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.4; p.limb([x + Math.cos(a) * 0.27, 0.95, z + Math.sin(a) * 0.27], [x + Math.cos(a) * 0.27, 1.32, z + Math.sin(a) * 0.27], 0.018, 0.018, WHITE, 5); }
    p.lathe([[0, -0.01], [0.4, 0], [0.41, 0.05], [0.3, 0.14], [0.14, 0.19], [0, 0.2]], 14, WHITE, x, 1.32, z);
  }
  for (const [x, z] of LAMPS) lampTree(p, f, x, z, drop);
}

/** Flat roof at `eave`: a pale scalloped rim round a field of stonecrop, bulbs below it, and a square lantern of glass over each of `lights`. */
export function planted(p, f, rim, eave, lights) {
  const lip = p.grow(rim, -0.45), [cx, cz] = rim.reduce(([a, b], [x, z]) => [a + x / rim.length, b + z / rim.length], [0, 0]), top = eave + 0.34;
  edges(rim).forEach((e) => f.tri(WHITE, [e.a[0], eave, e.a[1]], [e.b[0], eave, e.b[1]], [cx, eave, cz], [0, -1, 0]));
  f.walls(rim, eave, eave + 0.28, RIM); f.slope(rim, lip, eave + 0.28, top, RIM); lid(f, lip, [cx, cz], (x, z) => top - 0.03 + 0.1 * Math.max(0, 1 - Math.hypot(x - cx, z - cz) / 2.5), STONECROP);
  for (const e of edges(p.grow(rim, -0.36))) for (let k = 0, m = Math.max(1, Math.round(e.len / 0.42)); k < m; k++) { const [a, b] = at(e, ((k + 0.5) * e.len) / m), d = 0.035; f.quad(BULB, [a - d, eave - 0.01, b - d], [a + d, eave - 0.01, b - d], [a + d, eave - 0.01, b + d], [a - d, eave - 0.01, b + d], [0, -1, 0]); }
  for (const [x, z] of lights) { const box = rect(x - 0.5, x + 0.5, z - 0.75, z + 0.75); f.walls(box, top - 0.05, top + 0.18, CASE); f.walls(p.grow(box, -0.06), top + 0.18, top + 0.5, LIT); p.prism(p.grow(box, 0.05), top + 0.5, top + 0.58, WHITE, CASE); }
}

/** Round ticket booth: white ribs and a band of windows in green frames, standing on the ground there; `planted` is its roof. */
export function booth(p, f, x, z, y, drop, seed, ground) {
  const n = 44, sill = y + 1.05, head = y + 2.45, eave = y + 3.35;
  { const m = 20, P = (i, r) => { const a = (i * 2 * Math.PI) / m, u = x + Math.cos(a) * r, w = z + Math.sin(a) * r; return [u, ground(u, w) + 0.05, w]; }; // setts up to the wall
    for (let i = 0; i < m; i++) for (const [r0, r1] of [[1.6, 2.4], [2.4, 3.75]]) f.quad(SETTS, P(i, r0), P(i + 1, r0), P(i + 1, r1), P(i, r1), [0, 1, 0]); }
  const ribs = (y0, y1) => { for (let i = 0; i < n; i++) { const P = (k, r) => { const a = (k * 2 * Math.PI) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }, q = [P(i, WALL_R), P(i + 0.3, WALL_R), P(i + 0.42, WALL_R + 0.05), P(i + 0.88, WALL_R + 0.05), P(i + 1, WALL_R)], a = ((i + 0.5) * 2 * Math.PI) / n; for (let k = 0; k < 4; k++) f.quad(k === 2 ? WHITE : RIB, [q[k][0], y0, q[k][1]], [q[k + 1][0], y0, q[k + 1][1]], [q[k + 1][0], y1, q[k + 1][1]], [q[k][0], y1, q[k][1]], [Math.cos(a), 0, Math.sin(a)]); } };
  f.walls(round(x, z, WALL_R + 0.06, 22), -drop, y + 0.16, DEEP); ribs(y + 0.14, sill); ribs(head + 0.28, eave);
  const ring = round(x, z, WALL_R, 11); f.band(ring, head, head + 0.28, 0.1, CASE);
  edges(ring).forEach((e, i) => { const [mx, mz] = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; f.quad((i * 5 + seed) % 7 < 4 ? LIT : ROOM, [e.a[0], sill, e.a[1]], [e.b[0], sill, e.b[1]], [e.b[0], head, e.b[1]], [e.a[0], head, e.a[1]], [e.n[0], 0, e.n[1]]);
    p.limb([e.a[0], sill, e.a[1]], [e.a[0], head, e.a[1]], 0.05, 0.05, LEAF, 6); f.block(mx, mz, ...e.n, e.len + 0.04, sill - 0.02, sill + 0.07, 0.13, LEAF); f.block(mx, mz, ...e.n, e.len, head - 0.06, head, 0.05, LEAF); });
}
function booths(p, f, drop, ground) {
  BOOTHS.forEach(([x, z, rim], i) => { const y = ground(x, z) - 0.05; booth(p, f, x, z, y, drop, i, ground); planted(p, f, rim, y + 3.35, [[x, z]]); p.bare([x - 3.2, z - 3.2], [x + 3.2, z - 3.2], [x + 3.2, z + 3.2], [x - 3.2, z + 3.2]); });
}
