// The two big houses where Hisingsbron lands. Platinan (2022): offices and a hotel of glass, with boxes that shift over each other at the
// south-west corner. Kaj 16: offices in a grid of pale timber with two roofs that rise like sails, cladding on in the summer of
// 2026 and open in 2027; drawn as closed, without cranes. Shapes, floors and colours read off photos; heights from their perspective.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { ROOM, UNLIT } from './facade.js';
import { GRAVEL, sedum, terrace } from './roof-garden.js';
import { BLIND, SEAM, STEEL, flatRoof, onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0), pane = (hex) => paint(hex, 'pane');
const UP = [0, 1, 0], DOWN = [0, -1, 0];
/** Wall from a to b that looks away from the point `from`. */
function wallOf(a, b, from) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, (a[0] - b[0]) / len];
  const s = (a[0] - from[0]) * n[0] + (a[1] - from[1]) * n[1] < 0 ? -1 : 1;
  return { a, b, len, n: [n[0] * s, n[1] * s] };
}

/** Local frame: +z along the long sides to the south, +x to the east, the middle of the block at 0, 0. */
function platinan(p, f) {
  const X = 32.45, N = -51.4, S = 51.2, IN = 36.2, H = 4.1, y = (k) => (k ? 7 + (k - 1) * H : 0);
  const FRIT = paint('#8fa5b0', 'enamel'), EDGE = flat('#c3cdd1'), FIN = flat('#8d9ea8'), SOFFIT = flat('#c9cecd'), LINE = flat('#7d8382'), CONCRETE = paint('#a59f90', 'concrete'), TOP = flat('#c3cacb');
  const CLEAR = ['#1c2a32', '#263740', '#12202a'].map(pane), OFFICE = ['#22323b', '#17262f'].map((hex) => paint(hex, 'paneRoom')); // clear glass: dark by day, each room a little different
  let seed = 11;
  /** A glass front over floors k0 to k1: clear glass behind fins, a fritted strip over each floor, and a glass parapet. */
  const skin = (a, b, from, k0, k1, { parapet = true, dark = false } = {}) => {
    const w = onWall(f, wallOf(a, b, from), 0, seed++), n = Math.max(1, Math.round(w.len / 2.7)), s = w.len / n;
    for (let k = k0; k < k1; k++) {
      const y0 = y(k) + (k ? 0.75 : 0), y1 = y(k + 1) - 0.45;
      for (let i = 0; i < n; i++) {
        const h = hash01(seed * 977 + k * 131 + i * 17), office = hash01(seed * 31 + k * 7 + (i >> 2)) < 0.5; // rooms are lit in groups
        w.quad(!dark && h < 0.05 ? BLIND : office ? OFFICE[(i >> 2) % 2] : CLEAR[Math.floor(h * 60) % 3], s * i, s * (i + 1), y0, y1);
      }
      if (k) w.quad(dark ? STEEL : FRIT, 0, w.len, y(k), y0, 0.02);
      if (k + 1 < k1 || !parapet) w.quad(dark ? STEEL : FRIT, 0, w.len, y1, y(k + 1), 0.02);
      if (k) w.quad(EDGE, 0, w.len, y(k) - 0.07, y(k) + 0.07, 0.14);
    }
    const top = y(k1) + (parapet ? 1.2 : 0), low = y(k0);
    if (parapet) { w.quad(FRIT, 0, w.len, y(k1) - 0.45, top, 0.02); w.quad(EDGE, 0, w.len, y(k1) - 0.07, y(k1) + 0.07, 0.14); w.box(EDGE, 0, w.len, top, top + 0.06, -0.1, 0.36); }
    for (let i = 0, m = n * 2; i <= m; i++) { // fins of glass, seen from the front as a thin line and from the side as a pale blade
      const t = (w.len * i) / m, d = dark ? 0.12 : 0.24;
      w.quad(FIN, t - 0.03, t + 0.03, low, top, d);
      for (const [q, e] of [[-0.03, -1], [0.03, 1]]) (f.fine ?? f).quad(FIN, w.P(t + q, low, 0), w.P(t + q, low, d), w.P(t + q, top, d), w.P(t + q, top, 0), [((b[0] - a[0]) / w.len) * e, 0, ((b[1] - a[1]) / w.len) * e]);
    }
  };
  const roof = (x0, x1, z0, z1, k, busy = 1, taken = null, deck = GRAVEL) => flatRoof(p, f, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y(k) + 1.2, { up: 1.2, edge: 0.12, coping: TOP, inside: TOP, busy, taken, deck });
  /** Plants on such a roof, a step in from its edges. */
  const green = (x0, x1, z0, z1, k, free) => sedum(f, [x0 + 0.9, x1 - 0.9, z0 + 0.9, z1 - 0.9], y(k), { free, seed: seed++ });
  /** Underside of a box: grey sheets with dark joints, and a lighter rim. */
  const soffit = (x0, x1, z0, z1, k) => {
    const h = y(k) - 0.05, sheet = (hex, a, b, c, d, dy) => f.quad(hex, [a, h - dy, c], [b, h - dy, c], [b, h - dy, d], [a, h - dy, d], DOWN);
    sheet(SOFFIT, x0, x1, z0, z1, 0);
    for (let x = x0 + 2.4; x < x1 - 0.5; x += 2.4) sheet(LINE, x - 0.025, x + 0.025, z0, z1, 0.01);
    for (let z = z1 - 1.2; z > z0; z -= 1.2) sheet(LINE, x0, x1, z - 0.02, z + 0.02, 0.01);
    sheet(EDGE, x0, x1, z1 - 0.35, z1, 0.02); sheet(EDGE, x0, x0 + 0.35, z0, z1, 0.02);
  };
  const c = [10, 0]; // a point inside
  // The slab along the bridge ramp: eight floors over a tall ground floor, and one more set back
  skin([-X, N], [-X, IN], c, 0, 9); skin([-X, N], [-14, N], c, 0, 9); skin([-14, N], [-14, IN], [-20, 0], 7, 9);
  roof(-X, -14, N, IN, 9, 0.6, [-31, -45, -16, -45, -16, 34, -31, 34]);
  const t0 = [-29.6, -40], t1 = [-17, 33], m = [-23, 0];
  skin(t0, [t0[0], t1[1]], m, 9, 10); skin([t0[0], t1[1]], t1, m, 9, 10); skin(t1, [t1[0], t0[1]], m, 9, 10); skin([t1[0], t0[1]], t0, m, 9, 10); roof(t0[0], t1[0], t0[1], t1[1], 10);
  green(-X, -14, N, IN, 9, [[-30.2, -40.6, -16.4, -40.6, -16.4, 33.6, -30.2, 33.6]]); green(t0[0], t1[0], t0[1], t1[1], 10);
  // The block behind it, two floors lower, with a set-back top of its own and a terrace to the south
  skin([-14, N], [X, N], c, 0, 7); skin([X, N], [X, 47], c, 0, 7); skin([X, 47], [X, S], c, 0, 5); skin([-12, 47], [X, 47], c, 5, 7); skin([4, S], [X, S], c, 0, 5); skin([-12, IN], [-12, 47], c, 5, 7);
  roof(-14, X, N, 47, 7, 1, [6, -34, 28, -34, 28, 34, X, 34, X, 47, -14, 47, -14, 33, 6, 33]); roof(4, X, 46.9, S, 5, 0); green(4, X, 46.9, S, 5); soffit(-12, 4, IN, 47, 5);
  const q = [16, 0]; skin([8, -32], [8, 32], q, 7, 8); skin([8, 32], [26, 32], q, 7, 8); skin([26, 32], [26, -32], q, 7, 8); skin([26, -32], [8, -32], q, 7, 8); roof(8, 26, -32, 32, 8);
  const deck = [-11, 31.4, 34.6, 45.8]; green(-14, X, N, 47, 7, [[7, -33, 27, -33, 27, 33, 7, 33], [deck[0] - 0.5, deck[2] - 0.5, X, deck[2] - 0.5, X, 47, deck[0] - 0.5, 47]]); green(8, 26, -32, 32, 8);
  terrace(p, f, deck, y(7), 5);
  skin([35, -37.4], [35, -11.3], c, 0, 1); skin([X, -37.4], [35, -37.4], c, 0, 1); skin([X, -11.3], [35, -11.3], [33, -20], 0, 1); roof(X, 35, -37.4, -11.3, 1, 0); // entrance to the east
  // The open corner: dark glass well back from the street, and boxes of two floors that hang over it
  skin([-X, IN], [-14, IN], c, 0, 9, { dark: true, parapet: false }); skin([-14, IN], [4, IN], c, 0, 5, { dark: true, parapet: false }); skin([4, IN], [4, S], [20, 40], 0, 5, { dark: true, parapet: false });
  for (const [x0, x1, z1, k] of [[-X, -10, S, 1], [-X, -10, S, 4], [-X, -17, 47, 7], [-8, 4, S - 0.02, 2]]) {
    const o = [(x0 + x1) / 2, IN];
    if (x0 === -X) skin([x0, IN], [x0, z1], o, k, k + 2); else skin([x0, IN], [x0, z1], o, k, k + 2);
    skin([x0, z1], [x1, z1], o, k, k + 2); if (x1 < 4) skin([x1, z1], [x1, IN], o, k, k + 2);
    soffit(x0, x1, IN, z1, k); roof(x0, x1, IN, z1, k + 2, 0); green(x0, x1, IN, z1, k + 2);
  }
  for (const [x, z] of [[-22, 46], [-12, 47.5]]) p.box(0.8, y(1) + 1.5, 0.8, CONCRETE, x, y(1) / 2 - 0.75, z);
  for (const e of [[-X, N, -X, IN], [-14, N, X, N], [X, N, X, S], [4, S, X, S]]) { const w = onWall(f, wallOf(e.slice(0, 2), e.slice(2), c), 0, 1); w.quad(STEEL, 0, w.len, -1.5, 0.25, 0.36); } // plinth on sloping ground
}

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
  { name: 'Platinan', at: [251, -690], origin: [251.5, -685.9], heading: 34.2, door: [-22, 50], fine: true, build: platinan },
  { name: 'Kaj 16', at: [192, -768], origin: KAJ.at, heading: 0, door: [0, 0], gone: [[164, -799]], fine: true, build: kaj16 },
];
