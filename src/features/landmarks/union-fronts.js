// Two sides of the students' union (chalmers.js) from the owner's photographs: the gable of the house of 1952 on the square with the white frame, and the front of the restaurant on its terrace in the south.
// Where things stand along the walls is read off the photographs, to about half a metre. Left out: the names, the emblem and the flag; the steps before both, for which the ground is too even.
import { paint } from '../../core/landmark-kit.js';
import { at } from './facade.js';

const WINE = paint('#7a4744', 0), IRON = paint('#24282b', 0), WHITE = paint('#dcdad3', 0), DISC = paint('#cfd2cf', 0), STONE = paint('#cbc7bb', 'step'), DOOR = paint('#202326', 0);
const BRICK = paint('#7d5a4d', 'brick'), GREY = paint('#59626a', 0), ZINC = paint('#7d868d', 'roofing'), EAVE = paint('#a9adad', 0), SOFFIT = paint('#8d918f', 0), PANE = paint('#36454e', 'paneRoom'), SKY = paint('#5c7780', 'pane'), PAVED = paint('#85584c', 'step');

/** `e`: the wall, from its western end; heights of the roof [west, ridge, east]. The roof reaches a metre out over it, red-brown underneath, and further down in the east. */
export function gable(p, f, e, [west, ridge, east], roof) {
  const RIDGE = 5.75, OUT = 1, high = (t) => (t < RIDGE ? west + ((ridge - west) * t) / RIDGE : ridge + ((east - ridge) * (t - RIDGE)) / (e.len - RIDGE));
  const P = (t, d, h) => { const [x, z] = at(e, t, d); return [x, high(t) + h, z]; }, n = [e.n[0], 0, e.n[1]], up = [0, 1, 0];
  for (const [t0, t1] of [[-0.35, RIDGE], [RIDGE, e.len + 0.35]]) {
    f.quad(roof, P(t0, 0, 0.12), P(t1, 0, 0.12), P(t1, OUT, 0.12), P(t0, OUT, 0.12), up);
    f.quad(WINE, P(t0, 0, -0.12), P(t1, 0, -0.12), P(t1, OUT, -0.12), P(t0, OUT, -0.12), [0, -1, 0]);
    f.quad(WINE, P(t0, OUT, -0.28), P(t1, OUT, -0.28), P(t1, OUT, 0.14), P(t0, OUT, 0.14), n); f.quad(WINE, P(t0, OUT - 0.04, -0.28), P(t1, OUT - 0.04, -0.28), P(t1, OUT - 0.04, 0.14), P(t0, OUT - 0.04, 0.14), [-n[0], 0, -n[2]]);
    for (let t = t0 + 0.7; t < t1; t += 1.5) p.limb(P(t, 0, -0.18), P(t, OUT - 0.05, -0.18), 0.06, 0.06, WINE, 4);
  }
  for (const [t, s] of [[-0.35, -1], [e.len + 0.35, 1]]) f.quad(WINE, P(t, 0, -0.12), P(t, OUT, -0.12), P(t, OUT, 0.12), P(t, 0, 0.12), [((e.b[0] - e.a[0]) * s) / e.len, 0, ((e.b[1] - e.a[1]) * s) / e.len]);

  const zero = p.ground(...at(e, 11, 0.5)), box = (t0, t1, y0, y1, d, hex) => f.block(...at(e, (t0 + t1) / 2), ...e.n, t1 - t0, zero + y0, zero + y1, d, hex);
  f.window(...at(e, 2.2), ...e.n, zero + 1.2, 2.2, 1, { frame: STONE, fw: 0.2, out: 0.12, depth: 0.3, bars: [0, 0], lit: 1 }); // the hatch
  box(11, 12.7, -0.4, 2.6, 0.04, IRON); for (const [a, b] of [[11.08, 11.84], [11.86, 12.62]]) box(a, b, 0.05, 2.5, 0.08, DOOR); box(11.72, 11.76, 0.9, 1.5, 0.14, WHITE);
  if (zero + 7 < high(10.5) - 0.3) f.window(...at(e, 10.5), ...e.n, zero + 4.3, 1.9, 2.4, { frame: WHITE, fw: 0.1, out: 0.04, bars: [1, 1], bar: WHITE, lit: 0.6 });
  // The balcony: a thin white slab and a railing of upright bars.
  const B = [5.9, 12.6], D = 1.1, y = zero + 4.05; box(...B, 3.9, 4.05, D, WHITE);
  const Q = (t, d, h) => { const [x, z] = at(e, t, d); return [x, y + h, z]; };
  for (const [a, b] of [[[B[0], 0], [B[0], D]], [[B[0], D], [B[1], D]], [[B[1], D], [B[1], 0]]]) {
    for (const h of [0.12, 1.05]) p.limb(Q(...a, h), Q(...b, h), 0.022, 0.022, IRON, 4);
    const m = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.16); for (let i = 0; i <= m; i++) { const t = a[0] + ((b[0] - a[0]) * i) / m, d = a[1] + ((b[1] - a[1]) * i) / m; p.limb(Q(t, d, 0), Q(t, d, 1.05), 0.012, 0.012, IRON, 3); }
  }
  { const N = 18, c = (i, r) => { const [x, z] = at(e, 7.6 + Math.sin((i * 2 * Math.PI) / N) * r, 0.05); return [x, zero + 7.5 + Math.cos((i * 2 * Math.PI) / N) * r, z]; }; for (let i = 0; i < N; i++) f.tri(DISC, c(i, 0.5), c(i + 1, 0.5), c(0, 0), n); }
}

/** `e`: the front on the terrace, from its eastern end; its last 8 m (in the west) lie behind the high end of the hall. The felt rises 0.224 a metre from an edge 4 m high. */
export function restaurant(p, f, e) {
  const west = e.a[0] < e.b[0], T = (t) => (west ? e.len - t : t), LEN = 32.4, zero = p.ground(...at(e, T(14), 0.6)), TOP = 3.72, n = [e.n[0], 0, e.n[1]];
  const box = (t0, t1, y0, y1, d, hex, o = 0) => f.block(...at(e, T((t0 + t1) / 2), o), ...e.n, t1 - t0, y0, y1, d, hex);
  const bays = 9, step = LEN / bays;
  box(0, LEN, -1, zero + 0.72, 0.12, BRICK); box(0, LEN, zero + 0.72, zero + 0.8, 0.2, GREY); box(0, LEN, zero + 2.5, TOP, 0.14, EAVE);
  for (let k = 0; k <= bays; k++) { const t = Math.min(LEN - 0.25, Math.max(0.25, k * step)); box(t - 0.25, t + 0.25, -1, zero + 2.62, 0.24, BRICK); }
  for (let k = 0; k < bays; k++) {
    const a = k * step + 0.25, b = a + step - 0.5, door = k === 2 || k === 8, w = door ? b - 1.6 : b; // the doors stand at the western end of a bay
    box(a, w, zero + 0.8, zero + 2.5, 0.05, PANE); for (const t of [a + 0.04, (a + w) / 2, w - 0.04]) box(t - 0.05, t + 0.05, zero + 0.8, zero + 2.5, 0.1, GREY); box(a, w, zero + 2.36, zero + 2.52, 0.22, GREY);
    if (door) { box(w, b, zero, zero + 2.5, 0.16, GREY); for (const t of [w + 0.12, w + 0.84]) for (const [y0, y1] of [[0.32, 1.1], [1.26, 2.3]]) box(t, t + 0.62, zero + y0, zero + y1, 0.17, PANE); }
  }
  // The eave hangs out over it.
  const Q = (t, d, y) => { const [x, z] = at(e, T(t), d); return [x, y, z]; }, up = [0, 1, 0], felt = (d) => 4 - 0.224 * d;
  f.quad(ZINC, Q(0, 0, felt(0) + 0.02), Q(LEN, 0, felt(0) + 0.02), Q(LEN, 0.8, felt(0.8)), Q(0, 0.8, felt(0.8)), up); f.quad(SOFFIT, Q(0, 0.1, TOP - 0.05), Q(LEN, 0.1, TOP - 0.05), Q(LEN, 0.8, felt(0.8) - 0.12), Q(0, 0.8, felt(0.8) - 0.12), [0, -1, 0]);
  box(0, LEN, felt(0.8) - 0.14, felt(0.8) + 0.02, 0.05, EAVE, 0.78);
  // Six lanterns stand on the felt: glass to the terrace, sheet on the sides and the back, which falls to the roof.
  for (let k = 0; k < 6; k++) {
    const t = 3.2 + k * 5.3, H = 0.85, front = -1.4, back = -4.2, y0 = felt(front), y1 = felt(back), top = y0 + 1.5;
    const c = (s, d, y) => Q(t + s * H, d, y), side = (s) => { const o = at(e, T(t + s), 0), m = at(e, T(t), 0); return [o[0] - m[0], 0, o[1] - m[1]]; };
    f.quad(SKY, c(-1, front, y0), c(1, front, y0), c(1, front, top), c(-1, front, top), n); f.quad(ZINC, c(-1, front, top), c(1, front, top), c(1, back, y1 + 0.05), c(-1, back, y1 + 0.05), up);
    for (const s of [-1, 1]) f.tri(GREY, c(s, front, y0), c(s, front, top), c(s, back, y1), side(s));
    const m = at(e, T(t), front); f.block(...m, ...e.n, 2 * H + 0.1, top - 0.08, top + 0.06, 0.1, GREY); f.block(...m, ...e.n, 2 * H + 0.1, y0 - 0.05, y0 + 0.12, 0.1, GREY); for (const s of [-1, 1]) f.block(...at(e, T(t + s * H), front), ...e.n, 0.1, y0, top, 0.09, WHITE);
  }
  for (let k = 0; k < 24; k++) f.quad(PAVED, ...[[k, 0.1], [k + 1, 0.1], [k + 1, 1.6], [k, 1.6]].map(([i, d]) => [(i * LEN) / 24, d]).map(([t, d]) => { const [x, z] = at(e, T(t), d); return [x, p.ground(x, z) + 0.08, z]; }), up); // over the asphalt, which lies 0.055 above the ground
}
