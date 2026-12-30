// Kaj 16, where Hisingsbron lands: offices in a grid of pale timber with two roofs that rise like sails, cladding on in the summer of 2026 and open in 2027;
// drawn as closed, without cranes. Shapes, floors and colours read off photos; heights from their perspective. Platinan across the street: platinan.js.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { ROOM, UNLIT } from './facade.js';
import { SEAM, onWall, wallOf } from './on-wall.js';

const flat = (hex) => paint(hex, 0), pane = (hex) => paint(hex, 'pane');
const UP = [0, 1, 0], DOWN = [0, -1, 0];

/** Local frame: metres from the block's north corner; the sides are not square to each other. */
const KAJ = { at: [192, -768], n: [202.3, -815.4], e: [236.8, -762.7], w: [148.4, -767.3], s: [179.2, -721.8] };
function kaj16(p, f) {
  const loc = ([x, z]) => [x - KAJ.at[0], z - KAJ.at[1]], [A, B, D, E] = [KAJ.n, KAJ.e, KAJ.w, KAJ.s].map(loc);
  const Q = (u, v) => [0, 1].map((i) => (A[i] * (1 - u) + B[i] * u) * (1 - v) + (D[i] * (1 - u) + E[i] * u) * v); // u along the quay's far side, v towards the bridge
  const G = 8, H = 3.8, y = (k) => G + k * H;
  const WOOD = paint('#bfae92', 7), POST = flat('#b0a085'), RAIL = flat('#c8b99d'), SHEET = flat('#c9ccca'), FRAME = flat('#4b4338'), DECK = flat('#8b8d8a'), ROOFGLASS = pane('#4b5f68');
  let seed = 301;
  /** Timber front from q0 to q1, from floor k0 up to the line `top` (a height, or two for a slope). */
  const front = (q0, q1, from, k0, top0, top1 = top0) => {
    const w = onWall(f, wallOf(q0, q1, from), 0, seed++), n = Math.max(1, Math.round(w.len / 3.9)), s = w.len / n, at = (t) => top0 + ((top1 - top0) * t) / w.len, base = y(k0);
    for (let i = 0; i < n; i++) {
      const a = s * i, b = a + s, room = Math.min(at(a), at(b)), floors = Math.max(0, Math.floor((room - base - 0.5) / H + 1e-6)), l = a + 0.55, r = b - 0.55;
      const end = base + floors * H;
      if (floors) { w.quad(WOOD, a, l, base, end); w.quad(WOOD, r, b, base, end); w.box(POST, a + 0.12, a + 0.42, base, end, 0, 0.1); w.box(POST, b - 0.42, b - 0.12, base, end, 0, 0.1); }
      for (let k = 0; k < floors; k++) {
        const o = base + k * H;
        w.quad(WOOD, l, r, o, o + 0.75); w.quad(WOOD, l, r, o + 3.35, o + H);
        w.pane(l, r, o + 0.75, o + 3.35, { depth: 0.38, n: 1, reveal: RAIL, frame: FRAME, bar: 0.09, lit: 0.45, blinds: 0.25 });
      }
      f.quad(WOOD, w.P(a, end, 0), w.P(b, end, 0), w.P(b, at(b), 0), w.P(a, at(a), 0), w.N);
    }
    for (let k = 0; base + k * H < Math.max(top0, top1); k++) { // a beam at every floor, as far as the slope allows
      const h = base + k * H, cut = top0 === top1 ? 1 : Math.max(0, Math.min(1, (h + 0.3 - top0) / (top1 - top0))), [t0, t1] = top0 === top1 ? [0, w.len] : top1 > top0 ? [cut * w.len, w.len] : [0, h < top1 ? w.len : cut * w.len];
      if (t1 - t0 > 1) w.box(RAIL, t0, t1, h - 0.16, h + 0.2, 0, 0.16);
    }
    f.quad(SHEET, w.P(0, top0 - 0.45, 0.2), w.P(w.len, top1 - 0.45, 0.2), w.P(w.len, top1 + 0.12, 0.2), w.P(0, top0 + 0.12, 0.2), w.N); // white sheet along the edge
    f.quad(SHEET, w.P(0, top0 + 0.12, 0.2), w.P(w.len, top1 + 0.12, 0.2), w.P(w.len, top1 + 0.12, -0.6), w.P(0, top0 + 0.12, -0.6), UP);
  };
  /** Sloping roof a-b (low edge) to d-c (high edge): stepped rows of glass between strips of deck. */
  const slope = (a, b, c, d, ya, yd, rows) => {
    const mix = (q, r, t) => q.map((v, i) => v + (r[i] - v) * t), P3 = ([x, z], h) => [x, h, z];
    for (let i = 0; i < rows; i++) {
      const t0 = i / rows, t1 = (i + 1) / rows, l0 = mix(a, d, t0), r0 = mix(b, c, t0), l1 = mix(a, d, t1), r1 = mix(b, c, t1), h0 = ya + (yd - ya) * t0, h1 = ya + (yd - ya) * t1;
      f.quad(DECK, P3(l0, h0), P3(r0, h0), P3(mix(r0, r1, 0.45), h0), P3(mix(l0, l1, 0.45), h0), UP);
      const n = Math.max(1, Math.round(Math.hypot(r0[0] - l0[0], r0[1] - l0[1]) / 3.9)), g0 = mix(l0, l1, 0.45), g1 = mix(r0, r1, 0.45), out = [a[0] - d[0], 0, a[1] - d[1]], back = [l0, r0];
      for (let j = 0; j < n; j++) {
        if (i === rows - 1 && c === d && j) break;
        const h = hash01(seed * 7 + i * 31 + j), u0 = mix(g0, g1, j / n), u1 = mix(g0, g1, (j + 1) / n), v0 = mix(l1, r1, j / n), v1 = mix(l1, r1, (j + 1) / n);
        f.quad(h < 0.4 ? ROOM : ROOFGLASS, P3(u0, h0), P3(u1, h0), P3(v1, h1), P3(v0, h1), [out[0], 6, out[2]]);
        f.quad(SHEET, P3(mix(u0, u1, 0), h0 + 0.06), P3(mix(u0, u1, 0.05), h0 + 0.06), P3(mix(v0, v1, 0.05), h1 + 0.06), P3(v0, h1 + 0.06), [out[0], 6, out[2]]);
      }
      for (const [q, r] of [[l0, l1], [r0, r1]]) { const g = mix(q, r, 0.45); f.tri(SHEET, P3(q, h0), P3(g, h0), P3(r, h1), [back[1][0] - back[0][0], 0, back[1][1] - back[0][1]].map((v) => (q === l0 ? -v : v))); }
    }
  };
  const mid = Q(0.5, 0.5), K = 0.45, L = 0.58, U = 0.42, low = y(5), court = y(3), ridge = y(14), high = y(13), end = y(9);
  // The sail to the east: timber to the fifth floor, then a roof of glass and terraces up to the ridge
  front(Q(0, 0), Q(1, 0), mid, 0, low); front(Q(0, 0), Q(0, K), mid, 0, low); front(Q(1, 0), Q(1, K), mid, 0, low);
  const r0 = Q(0.55, K), r1 = Q(0.84, K), a = Q(0, 0), b = Q(1, 0);
  slope(a, b, r1, r0, low, ridge, 9);
  const three = ([x, z], h) => [x, h, z];
  for (const [q, r, s] of [[Q(0, 0), Q(0, K), r0], [Q(1, 0), Q(1, K), r1]]) { slope(q, r, s, s, low, ridge, 9); }
  const inner = Q(0.5, 0.2);
  front(Q(0, K), r0, inner, 3, low, ridge); front(r0, r1, inner, 3, ridge); front(r1, Q(1, K), inner, 3, ridge, low);
  // The tower towards the bridge, highest beside the court
  const t = Q(U / 2, 0.8);
  front(Q(0, L), Q(0, 1), t, 0, high, end); front(Q(0, 1), Q(U, 1), t, 0, end); front(Q(U, 1), Q(U, L), t, 3, end, high); front(Q(0, L), Q(U, L), t, 3, high);
  f.quad(DECK, three(Q(0, L), high), three(Q(U, L), high), three(Q(U, 1), end), three(Q(0, 1), end), UP);
  // The low part between and behind them
  front(Q(0, K), Q(0, L), mid, 0, court); front(Q(U, 1), Q(1, 1), mid, 0, court); front(Q(1, K), Q(1, 1), mid, 0, court);
  for (const [u0, u1, v0, v1] of [[0, 1, K, L], [U, 1, L, 1]]) f.quad(DECK, three(Q(u0, v0), court), three(Q(u1, v0), court), three(Q(u1, v1), court), three(Q(u0, v1), court), UP);
  // Two storeys of glass behind posts at street level
  const ring = [Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], c0 = mid;
  ring.forEach((q, i) => {
    const r = ring[(i + 1) % 4], back = (v) => v.map((o, k) => o + (c0[k] - o) * 0.07), w = onWall(f, wallOf(back(q), back(r), c0), 0, seed++), o = onWall(f, wallOf(q, r, c0), 0, 1), n = Math.round(o.len / 7.8);
    w.quad(SEAM, 0, w.len, -1.5, 0.3); w.pane(0, w.len, 0.3, G - 0.5, { n: Math.round(w.len / 2.6), rails: [3, 4.2], depth: 0.05, lit: 0.7, blinds: 0, frame: FRAME }); w.quad(SEAM, 0, w.len, G - 0.5, G);
    f.quad(RAIL, o.P(0, G - 0.02, 0), o.P(o.len, G - 0.02, 0), w.P(w.len, G - 0.02, 0), w.P(0, G - 0.02, 0), DOWN);
    for (let j = 0; j < n; j++) { const [x, , z] = o.P((o.len * (j + 0.5)) / n, 0, -0.45); p.box(0.55, G + 1.5, 0.55, POST, x, (G - 1.5) / 2, z); }
  });
}

export default [
  { name: 'Kaj 16', at: [192, -768], origin: KAJ.at, heading: 0, door: [0, 0], gone: [[164, -799]], fine: true, build: kaj16 },
];
