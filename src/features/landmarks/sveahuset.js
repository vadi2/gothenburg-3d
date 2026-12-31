// Sveahuset, Västra Hamngatan 3, built 1887 to 1889 as an insurance palace: pink-brown stone, rough blocks and tall round arches below, pairs of arched
// windows under one large arch, a row of small arches under a cornice that hangs out over a metre. After docs/reference/sveahuset-dickson-auction-house.md.
// Its plan is where the edge of the roof steps in the city's base map: 22.5 m on the street and 25 m on the side, 19.4 m high as measured there.
// Guesses: the heights of the floors (scaled in one photo), the side street (as the front), the height of the glass roof, the depth of the doorway.
// The word on the statue's plinth is left out: it is the name of a company.
// Local frame: x along the street from the cut corner to the north, front at z = 0, z out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges, lid, rect } from './facade.js';
import { onto } from './corner-turrets.js';
import { corbels } from './masonry.js';
import { motherSvea } from './mother-svea.js';

const WALL = paint('#cdb5a6', 'ochre'), BLOCK = paint('#b7a598', 'granite'), DEEP = paint('#978579', 0), WEDGE = paint('#bda99b', 'granite'), TRIM = paint('#d2bcae', 0), DARK = paint('#a18f84', 0), COPPER = paint('#a3b39f', 'copper'), TOP = paint('#a0ae9b', 'copper');
const SASH = paint('#3d2e29', 0), OAK = paint('#4a3026', 'wood'), CLOTH = paint('#e4dac4', 0), CROSS = paint('#5d514b', 0), BLIND = paint('#b9aaa0', 'ochre');

const N = 22.55, RING = [[N, 0], [0, 0], [-2.97, -2.98], [-2.54, -28.1], [23, -27.2]];
const STRING = 6.3, FIRST = 7.3, SECOND = 12.2, ATTIC = 16, CORNICE = 18.1, EAVES = 19.4, BAY = 3.7;


/** Stones round the head of an arch of radius `r`, its centre at height `y`: `k` of them, `long` metres, every other one a little longer if `step`. */
export function archivolt(f, x, z, n, y, r, long, out, k, hex, step = 0, gap = 0.012) {
  const on = onto(x, z, n), P = (q, a, d) => on(-Math.cos(a) * q, y + Math.sin(a) * q, d);
  for (let i = 0; i < k; i++) {
    const a = (Math.PI * i) / k + gap, b = (Math.PI * (i + 1)) / k - gap, m = (a + b) / 2, q = r + long + (i % 2 ? 0 : step), up = [-n[1] * Math.cos(m), Math.sin(m), n[0] * Math.cos(m)];
    f.quad(hex, P(r, a, out), P(r, b, out), P(q, b, out), P(q, a, out), [n[0], 0, n[1]]);
    f.quad(hex, P(q, a, 0), P(q, b, 0), P(q, b, out), P(q, a, out), up); f.quad(hex, P(r, a, 0), P(r, b, 0), P(r, b, out), P(r, a, out), up.map((v) => -v));
    if (step) for (const [c, s] of [[a, -1], [b, 1]]) f.quad(hex, P(r, c, 0), P(q, c, 0), P(q, c, out), P(r, c, out), [n[1] * Math.sin(c) * s, Math.cos(c) * s, -n[0] * Math.sin(c) * s]);
  }
}
/** Round disc with a rim, as over the pairs of windows. */
function roundel(f, x, z, n, y, r, hex, rim) {
  const on = onto(x, z, n), P = (q, i, d) => { const a = (i / 12) * Math.PI * 2; return on(Math.cos(a) * q, y + Math.sin(a) * q, d); }, F = [n[0], 0, n[1]];
  for (let i = 0; i < 12; i++) { f.quad(rim, P(r * 0.68, i, 0.1), P(r * 0.68, i + 1, 0.1), P(r, i + 1, 0.1), P(r, i, 0.1), F); f.tri(hex, P(0, 0, 0.04), P(r * 0.7, i, 0.04), P(r * 0.7, i + 1, 0.04), F); }
}
/** Awning shaped like half a dome, cream or another colour. */
export function dome(f, x, z, n, w, y, h, out, hex = CLOTH) {
  const K = 10, M = 4, on = onto(x, z, n), P = (i, j) => { const a = (i / K) * Math.PI, b = (j / M) * (Math.PI / 2); return on(-Math.cos(a) * (w / 2) * Math.cos(b), y + Math.sin(b) * h, Math.sin(a) * out * Math.cos(b) + 0.16); };
  for (let i = 0; i < K; i++) for (let j = 0; j < M; j++) { const c = ((i + 0.5) / K) * Math.PI, m = onto(0, 0, n)(-Math.cos(c), 0.3 + j / M, Math.sin(c)); for (const s of [1, -1]) f.quad(hex, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), m.map((v) => v * s)); }
}
/** Rough blocks in courses, leaving `open` ([middle, half width, top] of the arches) free. */
function blocks(f, e, y0, y1, open, seed) {
  const H = 0.62, n = Math.round((y1 - y0) / H), h = (y1 - y0) / n;
  for (let c = 0; c < n; c++) for (let t = c % 2 ? -0.6 : 0, i = 0; t < e.len; i++) {
    const w = 1 + 0.6 * hash01(seed + c * 31 + i * 7), y = y0 + c * h; let a = Math.max(0, t) + 0.015, b = Math.min(e.len, t + w) - 0.015;
    t += w;
    for (const [m, half, top] of open) {
      const spring = top - half, low = Math.max(0, y - spring), r = half + 0.62, reach = y + h * 0.5 < spring ? half + 0.05 : low >= r ? 0 : Math.max(Math.sqrt(r * r - low * low), 0);
      if (!reach || b < m - reach || a > m + reach) continue;
      if ((a + b) / 2 < m) b = Math.min(b, m - reach); else a = Math.max(a, m + reach);
    }
    if (b - a > 0.12) f.block(...at(e, (a + b) / 2), ...e.n, b - a, y + 0.015, y + h - 0.015, 0.07 + 0.08 * hash01(seed + c * 13 + i * 5), BLOCK);
  }
}

const o = { frame: TRIM, bar: SASH, fw: 0.12, out: 0.06, thick: 0.03, arch: true, bars: [1, 1], lit: 0.45 };
/** One bay of the three upper floors round `t`, `k` of its full width. */
function bay(f, e, t, k = 1) {
  const [x, z] = at(e, t), n = e.n, S = (u) => [x + n[1] * u, z - n[0] * u];
  // First floor: two windows with a column between them and a round ornament over them, under one arch.
  const r = 1.42 * k, spring = FIRST + 3.05;
  for (const u of [-0.68 * k, 0.68 * k]) f.window(...S(u), ...n, FIRST + 0.35, 1.02 * k, 2.95, { ...o, bars: [1, 2] });
  for (const u of [-r - 0.12, r + 0.12]) { f.block(...S(u), ...n, 0.24, FIRST + 0.2, spring - 0.18, 0.16, TRIM); f.block(...S(u), ...n, 0.38, spring - 0.18, spring, 0.24, DARK); }
  f.block(...S(0), ...n, 0.17, FIRST + 0.35, FIRST + 2.62, 0.18, TRIM); f.block(...S(0), ...n, 0.32, FIRST + 2.62, FIRST + 2.8, 0.24, DARK);
  archivolt(f, x, z, n, spring, r, 0.3, 0.18, 14, TRIM, 0, 0); archivolt(f, x, z, n, spring, r + 0.3, 0.12, 0.26, 14, DARK, 0, 0);
  roundel(f, x, z, n, spring + 0.78 * k, 0.3 * k, WALL, DARK);
  // Second floor: one window in a frame set with studs, and a small dark cross on the wall beside it.
  const w = 1.6 * k, y = SECOND + 0.35, h = 3;
  f.window(x, z, ...n, y, w, h, { ...o, bars: [2, 2], fw: 0.2 }); f.block(x, z, ...n, w + 1.1, SECOND + 0.02, SECOND + 0.18, 0.2, DARK);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) f.block(...S(s * (w / 2 + 0.36)), ...n, 0.14, y + 0.12 + i * 0.36, y + 0.26 + i * 0.36, 0.1, DARK);
  archivolt(f, x, z, n, y + h - w / 2, w / 2 + 0.28, 0.16, 0.1, 9, DARK, 0, 0.07);
  if (k === 1) { const [a, b] = S(BAY / 2); if (t + BAY / 2 < e.len - 1) { f.block(a, b, ...n, 0.12, y + 1.3, y + 2, 0.06, CROSS); f.block(a, b, ...n, 0.5, y + 1.6, y + 1.72, 0.07, CROSS); } }
}

/** The hotel's doorway, in the place of the two middle bays: a flat frame of smooth stone round a deep arch with a ring of studs, under a ledge. */
function portal(p, f, x, z, n) {
  const on = onto(x, z, n), W = 2.65, r = 1.5, y = 2.95, top = 5.85, out = 0.3, K = 14, F = [n[0], 0, n[1]], P = (i, d) => { const a = (i / K) * Math.PI; return on(-Math.cos(a) * r, y + Math.sin(a) * r, d); };
  f.door(x, z, ...n, y + 1.25, 2.5, { frame: DARK, fw: 0.14, out: 0.05, glass: OAK, bars: [1, 1], panes: true, fan: true, arch: true, depth: 0.7 });
  for (const s of [-1, 1]) { const c = (s * (W + r)) / 2, [a, , b] = on(c, 0, 0); f.block(a, b, ...n, W - r, -0.6, y, out, TRIM); f.quad(TRIM, on(s * W, y, 0), on(s * W, y, out), on(s * W, top, out), on(s * W, top, 0), [n[1] * s, 0, -n[0] * s]); }
  for (let i = 0; i < K; i++) { const a = P(i, out), b = P(i + 1, out), u = (k) => -Math.cos((k / K) * Math.PI) * r; f.quad(TRIM, a, b, on(u(i + 1), top, out), on(u(i), top, out), F); const m = ((i + 0.5) / K) * Math.PI; f.quad(DARK, P(i, 0), P(i + 1, 0), b, a, [n[1] * Math.cos(m), -Math.sin(m), -n[0] * Math.cos(m)]); }
  for (const s of [-1, 1]) f.quad(TRIM, on(s * r, y, out), on(s * W, y, out), on(s * W, top, out), on(s * r, top, out), F);
  archivolt(f, x, z, n, y, r, 0.22, out + 0.1, K, DARK, 0, 0); archivolt(f, x, z, n, y, r + 0.3, 0.3, out + 0.12, 17, WEDGE, 0, 0.03); archivolt(f, x, z, n, y, r + 0.68, 0.1, out + 0.08, K, DARK, 0, 0);
  for (const s of [-1, 1]) { const Q = (u, v, d) => on(s * u, v, d); for (let i = 0; i < 6; i++) { const [a, , b] = Q(r + 0.45, 0, 0); f.block(a, b, ...n, 0.3, 0.3 + i * 0.44, 0.68 + i * 0.44, out + 0.12, WEDGE); } p.disc(0.27, CROSS, ...Q(2.28, 5.05, 0), ...n, out + 0.04); p.disc(0.15, TRIM, ...Q(2.28, 5.05, 0), ...n, out + 0.07); }
  f.block(x, z, ...n, 2 * W + 0.3, top, top + 0.16, out + 0.16, DARK); f.block(x, z, ...n, 2 * W + 0.6, top + 0.16, top + 0.36, out + 0.4, TRIM);
  for (const u of [-2.2, 2.2]) { p.ball(0.42, paint('#4f6a3d', 0), ...on(u, 1.05, 0.95)); p.cyl(0.26, 0.2, 0.55, 10, DARK, ...on(u, 0.4, 0.95)); }
}

function palace(p, f, drop) {
  const all = edges(RING), [front, corner, south, back, party] = all, street = [front, corner, south];
  f.walls(RING, -drop, STRING, DEEP); f.walls(RING, STRING, CORNICE + 0.3, WALL);
  for (const [i, e] of street.entries()) for (const [a, b] of i ? [[-0.15, e.len + 0.15]] : [[-0.15, N / 2 - 1.5], [N / 2 + 1.5, N + 0.15]]) f.block(...at(e, (a + b) / 2), ...e.n, b - a, -drop, 0.55, 0.18, BLOCK); // open at the doorway
  for (const [i, e] of street.entries()) {
    const n = i === 1 ? 1 : Math.round(e.len / BAY), step = e.len / n, mids = Array.from({ length: n }, (_, k) => step * (k + 0.5));
    const w = i === 1 ? 2 : 2.35, top = 4.9;
    blocks(f, e, 0.55, STRING - 0.25, i ? mids.map((m) => [m, w / 2, top]) : [...[0, 1, 4, 5].map((k) => [mids[k], w / 2, top]), [e.len / 2, 2.62, 12]], 100 * i);
    if (!i) portal(p, f, ...at(e, e.len / 2), e.n);
    for (const [k, m] of mids.entries()) {
      const [x, z] = at(e, m);
      if (i || k < 2 || k > 3) {
        f.window(x, z, ...e.n, 0.75, w, top - 0.75, { frame: DARK, bar: SASH, fw: 0.1, out: 0.05, bars: [2, 1], arch: true, depth: 0.5, lit: 1 });
        archivolt(f, x, z, e.n, top - w / 2, w / 2 + 0.06, 0.62, 0.2, 13, WEDGE, 0.2); if (i < 2) dome(f, x, z, e.n, w + 0.1, top - w / 2 - 0.35, w / 2 + 0.1, 1.05);
      }
      bay(f, e, m, i === 1 ? 0.92 : 1);
      // The attic: windows in a row of small arches.
      for (let q = 0; q < 3; q++) {
        const u = m + ((q - 1) * step) / 3, [a, b] = at(e, u), s = Math.min(0.42, step / 6 - 0.16);
        f.window(a, b, ...e.n, ATTIC + 0.35, s * 2 - 0.12, 1.25, { ...o, bars: [1, 0], fw: 0.06 }); archivolt(f, a, b, e.n, ATTIC + 1.6 - s + 0.06, s, 0.15, 0.14, 7, TRIM, 0, 0);
        f.block(...at(e, u - step / 6), ...e.n, 0.16, ATTIC + 0.25, ATTIC + 1.6 - s + 0.06, 0.14, TRIM);
      }
    }
    corbels(f, e, CORNICE + 0.62, DARK, { pitch: 0.62, w: 0.24, h: 0.6, d: 0.85 });
    // The carved band: a row of small studs between two mouldings.
    for (let k = 0, c = Math.round(e.len / 0.5); k < c; k++) f.block(...at(e, (e.len * (k + 0.5)) / c), ...e.n, 0.3, STRING + 0.38, STRING + 0.68, 0.09, DARK);
  }
  f.band(RING, STRING - 0.25, STRING + 0.1, 0.24, TRIM); f.band(RING, FIRST - 0.2, FIRST + 0.05, 0.2, TRIM); f.band(RING, SECOND - 0.3, SECOND - 0.1, 0.14, TRIM); f.band(RING, ATTIC - 0.15, ATTIC + 0.12, 0.2, TRIM);
  // The cornice stands out over the streets only: next door begins right behind the other walls.
  const lip = [[N, 1.15], [0.48, 1.15], [-4.12, -2.5], [-3.7, -28.08], [-2.54, -28.1], [23, -27.2]], roof = [[N, -2.6], [1, -2.6], [0.2, -3.6], [0.6, -26.8], [N, -26]];
  const cap = [[N, 1.25], [0.52, 1.25], [-4.22, -2.46], [-3.8, -28.08], [-2.54, -28.1], [23, -27.2]];
  f.walls(lip, CORNICE + 0.62, EAVES - 0.12, DARK); f.walls(cap, EAVES - 0.12, EAVES, COPPER);
  for (const [r, y, d, hex] of [[lip, CORNICE + 0.62, -1, DARK], [cap, EAVES, 1, COPPER]]) for (let i = 1; i + 1 < r.length; i++) f.tri(hex, [r[0][0], y, r[0][1]], [r[i][0], y, r[i][1]], [r[i + 1][0], y, r[i + 1][1]], [0, d, 0]);
  f.walls(RING, CORNICE + 0.3, EAVES - 0.05, BLIND);
  f.slope(RING.map(([x, z], i) => (i < 3 ? [x, z] : [x, z + 0.4])), roof, EAVES, 22, COPPER); lid(f, roof, [11, -14], 22, TOP);
  // The yard in the northern half under a long roof of glass between raised kerbs.
  { const Y = rect(14.2, 19.6, -24, -10.5), mid = 16.9, y = 22.35, GLASS = paint('#5c6f78', 'pane'); f.band(Y, 21.9, y, 0.35, COPPER);
    for (const [x, s] of [[14.2, -1], [19.6, 1]]) f.quad(GLASS, [x, y, -24], [x, y, -10.5], [mid, y + 0.9, -10.5], [mid, y + 0.9, -24], [s * 0.4, 1, 0]);
    for (const [z, s] of [[-24, -1], [-10.5, 1]]) f.tri(GLASS, [14.2, y, z], [19.6, y, z], [mid, y + 0.9, z], [0, 0, s]);
    for (let z = -24; z <= -10.4; z += 1.35) for (const s of [-1, 1]) p.limb([mid, y + 0.93, z], [mid + s * 2.7, y + 0.03, z], 0.04, 0.04, TOP, 4); }
  // Mother Svea on a plinth of copper over the middle of the front, and the small ones at its ends.
  f.block(N / 2, -1.9, 0, 1, 4.9, EAVES, 21, 2.2, COPPER); f.block(N / 2, -1.9, 0, 1, 5.3, 21, 21.2, 2.4, TOP); f.quad(TOP, [N / 2 - 2.65, 21.2, -3], [N / 2 + 2.65, 21.2, -3], [N / 2 + 2.65, 21.2, 0.5], [N / 2 - 2.65, 21.2, 0.5], [0, 1, 0]); motherSvea(p, N / 2, 21.2, -0.95, [0, 1]);
  for (const x of [1.1, N - 0.75]) { f.block(x, -1.4, 0, 1, 1.3, EAVES, 20.7, 1.5, COPPER); f.block(x, -1.4, 0, 1, 1.5, 20.7, 20.85, 1.6, TOP); }
  for (const [x, z] of [[6, -8], [11, -7], [9, -20], [7, -24]]) f.chimney(x, z, 21.8, 23.6, 1.1, 0.7, BLIND);
  for (const e of [back, party]) f.block(...at(e, e.len / 2), ...e.n, e.len, -drop, EAVES - 0.05, 0.02, BLIND);
}

export default [{ name: 'Sveahuset', at: [-240, 235], origin: [-226.4, 239.1], heading: 106.7, door: [N / 2, 1.5], build: palace }];
