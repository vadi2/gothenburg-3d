// The hotel of 2007 between Kungstorget and Vallgatan, by Semrén & Månsson, on a plot like a wedge. Its short front towards Kungsportsplatsen is bent inwards and
// has a band of glass on every floor; the long side to the square has tall dark windows that move sideways from floor to floor, and a top floor that stands
// back behind a terrace. On the roof a pool looks out over the front. After docs/reference/botanic-pool-ship-hotel.md and two photos of the front.
// Outline and height (19.6 m) are measured, where the terrace ends is read off the aerial photo of 2025. Guesses: the ground floor, the side to Vallgatan, how
// many windows the long side has. The sign has an invented name.
// Local frame: x east, z south, from the corner towards the square.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges, lid, LIT, rect, ROOM, wall } from './facade.js';

const PLASTER = paint('#e3dccd', 'ochre'), LIP = paint('#8f9599', 0), STONE = paint('#6d6b68', 'granite'), IRON = paint('#1d1f20', 0), PIER = paint('#2b3238', 0), WOOD = paint('#8a5a34', 'wood');
const BLUE = paint('#3b5a75', 'pane'), POOL = paint('#3cc9bf', 0), WATER = paint('#37b8b2', 0), DECK = paint('#c9c4b8', 'paving'), ROOF = paint('#87949e', 'copper'), BOX = paint('#e6e6e2', 0), BLOOM = paint('#a8262c', 0);
const RED = paint('#c23a28', 0), LEAF = paint('#4f7a3a', 0), TRUNK = paint('#6b5436', 0), CLOTH = paint('#ece6d8', 0), POLE = paint('#e8e8e6', 0);

const D = [0, 0], C = [-4, -6], B = [-3.7, -10.7], A = [-38.5, -0.6], E = [-32.7, 17.1], RING = [A, B, C, D, E];
const FOOT = 4, FLOOR = 3.12, TOP = 19.6, STEP = FOOT + 4 * FLOOR; // the floor of the terrace
const END = 8.6, BACK = 3.2; // m: how long the full-height part of the long side is, and how far the top floor stands back beside it

// Capitals from strokes in a box of 1 x 1
const STROKES = { L: [[0, 1, 0, 0], [0, 0, 0.8, 0]], I: [[0.4, 0, 0.4, 1]], N: [[0, 0, 0, 1], [0, 1, 0.85, 0], [0.85, 0, 0.85, 1]], D: [[0, 0, 0, 1], [0, 1, 0.55, 1], [0.55, 1, 0.85, 0.7], [0.85, 0.7, 0.85, 0.3], [0.85, 0.3, 0.55, 0], [0.55, 0, 0, 0]], E: [[0, 0, 0, 1], [0, 1, 0.75, 1], [0, 0.5, 0.65, 0.5], [0, 0, 0.75, 0]] };
/** A word in red letters `h` high, standing on the edge of the roof along wall `e`, from `t` metres along it as read from outside. */
function word(f, e, text, t, y, h) {
  const turn = e.n[1] * (e.b[0] - e.a[0]) - e.n[0] * (e.b[1] - e.a[1]), r = h * 0.09, n = [e.n[0], 0, e.n[1]];
  [...text].forEach((c, i) => {
    const P = (u, v, d) => { const s = t + i * h * 1.02 + u * h * 0.9, [x, z] = at(e, turn > 0 ? s : e.len - s, d); return [x, y + v * h, z]; };
    for (const [a, b, c2, d2] of STROKES[c]) {
      const l = Math.hypot(c2 - a, d2 - b), p = (-(d2 - b) / l) * (r / h), q = ((c2 - a) / l) * (r / h);
      for (const [d, s] of [[-0.25, 1], [-0.37, -1]]) f.quad(RED, P(a - p, b - q, d), P(a + p, b + q, d), P(c2 + p, d2 + q, d), P(c2 - p, d2 - q, d), n.map((v) => v * s));
    }
  });
}

function railing(f, e, t0, t1, y, d) {
  const len = t1 - t0, m = at(e, (t0 + t1) / 2, d), n = Math.max(2, Math.round(len / 0.24));
  for (const v of [0.08, 1]) f.block(...m, ...e.n, len, y + v, y + v + 0.05, 0.05, IRON);
  for (let i = 0; i <= n; i++) f.block(...at(e, t0 + (len * i) / n, d), ...e.n, 0.025, y + 0.1, y + 1, 0.025, IRON);
}

/** The tall windows of a long side between `t0` and `t1`: a wide one and a slit in turn, moved a little on every floor. */
function windows(f, e, t0, t1, floors, flowers, seed) {
  const pitch = (t1 - t0) / Math.max(1, Math.round((t1 - t0) / 3.1));
  for (let k = 0; k < floors; k++) for (let i = 0, t = t0; t < t1 - 0.1; i++, t += pitch) {
    const y = FOOT + k * FLOOR + 0.18, shift = [0, 0.32, -0.28, 0.2, -0.1][k % 5], u = t + pitch * 0.32 + shift, v = t + pitch * 0.74 + shift, [x, z] = at(e, u);
    const pane = { frame: IRON, fw: 0.05, out: 0.03, bars: [0, 0], depth: 0.22, lit: 0.3 };
    f.window(x, z, ...e.n, y, 0.75, 2.5, pane); f.window(...at(e, v), ...e.n, y, 0.32, 2.5, pane);
    for (let s = -3; s <= 3; s++) f.block(...at(e, u + s * 0.115), ...e.n, 0.02, y, y + 0.95, 0.05, IRON);
    if (flowers && hash01(seed + k * 17 + i * 5) < 0.75) { f.block(x, z, ...e.n, 0.8, y + 0.82, y + 1.06, 0.3, BOX); f.block(x, z, ...e.n, 0.7, y + 1.06, y + 1.24, 0.24, BLOOM); }
  }
}

/** Upright box from the ring of a square, with a lid. */
const post = (f, x, z, r, y0, y1, hex, top = hex) => { const q = rect(x - r, x + r, z - r, z + r); f.walls(q, y0, y1, hex); f.quad(top, ...q.map(([a, b]) => [a, y1, b]), [0, 1, 0]); };
/** Floor, ceiling and, where asked for, the sides of an opening set `deep` metres into wall `e`. */
function lining(f, e, s0, s1, y0, y1, deep, hex, ceiling, ends) {
  const P = (s, y, d) => { const [x, z] = at(e, s, d); return [x, y, z]; }, u = [(e.b[0] - e.a[0]) / e.len, 0, (e.b[1] - e.a[1]) / e.len];
  f.quad(hex, P(s0, y0, 0), P(s1, y0, 0), P(s1, y0, -deep), P(s0, y0, -deep), [0, 1, 0]); f.quad(ceiling, P(s0, y1, 0), P(s1, y1, 0), P(s1, y1, -deep), P(s0, y1, -deep), [0, -1, 0]);
  for (const [s, way, there] of [[s0, 1, ends[0]], [s1, -1, ends[1]]]) if (there) f.quad(hex, P(s, y0, 0), P(s, y0, -deep), P(s, y1, -deep), P(s, y1, 0), u.map((v) => v * way));
}
/** Where the line through p along u meets the line from a to b. */
const meet = (p, u, a, b) => { const v = [b[0] - a[0], b[1] - a[1]], t = ((a[0] - p[0]) * v[1] - (a[1] - p[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]); return [p[0] + u[0] * t, p[1] + u[1] * t]; };

function palm(f, x, z, y, seed) {
  post(f, x, z, 0.3, y, y + 0.5, STONE, TRUNK); post(f, x, z, 0.08, y + 0.5, y + 1.5, TRUNK);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + seed, r = 0.85 + 0.25 * hash01(seed * 9 + i), c = Math.cos(a), s = Math.sin(a), w = 0.11, Y = y + 1.5, R = r * 0.55;
    const up = Y + 0.45 * hash01(i + seed), P = [x, Y, z], L = [x + c * R - s * w, up, z + s * R + c * w], Q = [x + c * R + s * w, up, z + s * R - c * w], T = [x + c * r, up - 0.35, z + s * r];
    for (const v of [1, -1]) { f.tri(LEAF, P, L, Q, [0, v, 0]); f.tri(LEAF, L, Q, T, [0, v, 0]); }
  }
}

function hotel(p, f, drop) {
  const [north, tip, front, square, party] = edges(RING), cut = square.len - END;
  const along = (t, d) => at(square, t, d); // from D: 0 is the corner towards Kungsportsplatsen
  // Walls: full height round the short front, one floor less behind the terrace.
  for (const e of [north, tip, front]) wall(f, e, -drop, TOP, PLASTER);
  const run = [(E[0] - D[0]) / square.len, (E[1] - D[1]) / square.len], w0 = along(END, -BACK), w1 = meet(w0, run, E, A), long = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]);
  wall(f, { ...party, a: w1, b: A }, -drop, TOP, PLASTER); wall(f, { ...party, a: E, b: w1 }, -drop, STEP, PLASTER);
  wall(f, { ...square, b: along(END) }, -drop, TOP, PLASTER); wall(f, { ...square, a: along(END) }, -drop, STEP, PLASTER);
  // The top floor behind the terrace: glass from floor to roof, under a roof that sticks out with a wooden underside.
  const set = { a: w0, b: w1, n: square.n, len: long };
  wall(f, set, STEP, TOP - 0.45, IRON);
  const n = Math.round(long / 2.6);
  for (let i = 0; i < n; i++) { const s = (long * (i + 0.5)) / n; f.window(...at(set, s), ...set.n, STEP + 0.1, long / n - 0.16, 2.35, { frame: PIER, fw: 0.05, out: 0.03, bars: [1, 0], thick: 0.03, depth: 0.05, lit: 0.4 }); }
  const cheek = { a: along(END), b: w0, n: [-square.n[1], square.n[0]] }; if ((w1[0] - w0[0]) * cheek.n[0] + (w1[1] - w0[1]) * cheek.n[1] < 0) cheek.n = cheek.n.map((v) => -v);
  wall(f, cheek, STEP, TOP, PLASTER);
  f.quad(DECK, ...[along(END), along(square.len), w1, w0].map(([x, z]) => [x, STEP, z]), [0, 1, 0]);
  const e0 = along(END, -BACK + 1.7), e1 = meet(e0, run, E, A), eave = { a: e0, b: e1, n: square.n };
  f.quad(WOOD, ...[e0, e1, w1, w0].map(([x, z]) => [x, TOP - 0.45, z]), [0, -1, 0]); for (const e of [eave, { a: w1, b: e1, n: party.n }, { a: w0, b: e0, n: cheek.n.map((v) => -v) }]) wall(f, e, TOP - 0.45, TOP, LIP);
  f.block(...along(END + cut / 2), ...square.n, cut, STEP - 0.12, STEP + 0.05, 0.1, LIP); railing(f, square, END, square.len, STEP, -0.1);
  for (let i = 0; i < 7; i++) { const [x, z] = along(END + 2 + i * 3.6, -1.3); post(f, x, z, 0.28, STEP, STEP + 0.7, i % 2 ? IRON : BOX, LEAF); }
  // Roof and its edge
  lid(f, [A, B, C, D, along(END), w0, w1], [-9, -3.5], TOP, ROOF); f.quad(ROOF, ...[w0, w1, e1, e0].map(([x, z]) => [x, TOP, z]), [0, 1, 0]);
  for (const [t, w, d] of [[0.28, 7, 3.2], [0.42, 4, 4], [0.66, 3, 2.2]]) { const q = at(north, north.len * t, -2.2 - d); f.block(...q, ...north.n, w, TOP, TOP + 1.5, d, ROOF); f.back(...q, ...north.n, w, TOP, TOP + 1.5, ROOF); } // plant along the lane
  for (const e of [north, tip, front, { ...square, b: along(END), len: END }]) { const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; f.block(...m, ...e.n, e.len + 0.1, TOP - 0.1, TOP + 0.35, 0.09, LIP); f.back(...m, ...e.n, e.len, TOP, TOP + 0.35, LIP); }

  // The short front: a band of glass on each floor from edge to edge, with thin uprights and one dark panel.
  for (const [e, right] of [[front, false], [tip, true]]) {
    const outer = 0.55, corner = Math.hypot(e.a[0] - C[0], e.a[1] - C[1]) < 0.1, s0 = corner ? 0 : outer, s1 = e.len - (corner ? outer : 0), len = s1 - s0, mid = at(e, (s0 + s1) / 2);
    for (let k = 0; k < 6; k++) {
      const y0 = k ? FOOT + (k - 1) * FLOOR + 0.3 : 0.25, y1 = k ? FOOT + k * FLOOR - 0.28 : FOOT - 0.45, open = right && k === 5;
      f.block(...mid, ...e.n, len, y1, y1 + 0.09, 0.07, STONE); f.block(...mid, ...e.n, len, y0 - 0.09, y0, 0.07, STONE);
      if (open) { // a balcony in the corner of the top floor: dark behind, wood overhead
        f.window(...mid, ...e.n, y0, len, y1 - y0, { frame: PIER, fw: 0, bars: [3, 0], thick: 0.04, depth: 1.2, glass: BLUE }); lining(f, e, s0, s1, y0, y1, 1.2, PIER, WOOD, [true, true]); railing(f, e, s0, s1, y0 - 0.05, 0.02); continue;
      }
      lining(f, e, s0, s1, y0, y1, 0.17, PIER, PIER, [!corner, corner]);
      const cuts = right ? [0, 0.3, 0.52, 1] : [0, 0.19, 0.36, 0.55, 0.64, 0.84, 1];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const a = s0 + cuts[i] * len, b = s0 + cuts[i + 1] * len, m = at(e, (a + b) / 2), lit = hash01(k * 31 + i * 7 + right * 3);
        f.window(...m, ...e.n, y0, b - a, y1 - y0, { frame: PIER, fw: 0, bars: [0, 0], depth: 0.16, glass: !right && i === 3 ? PIER : lit < 0.3 ? ROOM : lit < 0.36 ? LIT : BLUE });
        if (i) f.block(...at(e, a), ...e.n, 0.07, y0, y1, 0.02, PIER);
      }
      if (right && k > 1 && k < 4) railing(f, e, s0, s1, y0 - 0.1, 0.06);
    }
  }
  { const u = [tip.n[0] + front.n[0], tip.n[1] + front.n[1]], l = Math.hypot(...u) / 0.11; post(f, C[0] - u[0] / l, C[1] - u[1] / l, 0.09, 0.2, TOP - 0.1, PIER); } // where the glass of the two halves meets
  // The long side to the square, and the one to Vallgatan
  windows(f, square, END, square.len - 0.4, 4, true, 3); windows(f, square, 3.4, END - 0.6, 5, true, 11); windows(f, north, 1, north.len - 0.8, 5, false, 29);
  const door = at(square, 1.9);
  for (let k = 0; k < 5; k++) { const y = FOOT + k * FLOOR + 0.14; f.window(...door, ...square.n, y, 0.95, 2.5, { frame: IRON, fw: 0.06, out: 0.03, bars: [1, 0], depth: 0.25 }); if (k < 4) railing(f, square, 1.4, 2.4, y - 0.08, 0.06); }
  { const y = STEP + 0.05; f.block(...door, ...square.n, 1.9, y - 0.2, y, 1.1, WOOD); railing(f, square, 0.95, 2.85, y, 1.06); for (const t of [0.95, 2.85]) for (let i = 0; i < 5; i++) f.block(...at(square, t, 0.1 + i * 0.24), ...square.n, 0.03, y + 0.05, y + 1.05, 0.03, IRON); }
  f.drain(square, END - 0.17, 3.7, STEP - 0.1); // it ends above the awnings
  // Ground floor: a restaurant behind glass under cream awnings
  const bays = 8, step = (square.len - 2) / bays;
  for (let i = 0; i < bays; i++) {
    const t = 1 + step * (i + 0.5), [x, z] = at(square, t);
    f.window(x, z, ...square.n, i === 4 ? 0.05 : 0.4, step - 0.8, i === 4 ? 2.95 : 2.6, { frame: IRON, fw: 0.08, out: 0.03, bars: [2, 0], thick: 0.04, depth: 0.2, lit: 0.8 });
    if (i < 6) { const P = (s, y, d) => { const q = at(square, t + s * (step / 2 - 0.12), d); return [q[0], y, q[1]]; }; f.quad(CLOTH, P(-1, 3.5, 0.05), P(1, 3.5, 0.05), P(1, 2.75, 2.4), P(-1, 2.75, 2.4), [0, 1, 0]); f.quad(CLOTH, P(-1, 3.48, 0.05), P(1, 3.48, 0.05), P(1, 2.73, 2.4), P(-1, 2.73, 2.4), [0, -1, 0]); f.quad(CLOTH, P(-1, 2.75, 2.4), P(1, 2.75, 2.4), P(1, 2.5, 2.4), P(-1, 2.5, 2.4), [square.n[0], 0, square.n[1]]); f.quad(CLOTH, P(-1, 2.74, 2.38), P(1, 2.74, 2.38), P(1, 2.5, 2.38), P(-1, 2.5, 2.38), [-square.n[0], 0, -square.n[1]]); }
  }
  f.row(north, 9, 0.9, 1.6, 2.2, { frame: IRON, fw: 0.07, out: 0.03, bars: [1, 0], depth: 0.2, lit: 0.5 });

  // The pool runs along the wall to Vallgatan: a trough of glass between two blocks of grey stone, standing out over the front
  const P = (s, d) => at(tip, s + Math.max(0, -d) * 0.36, d), y0 = TOP - 0.05, y1 = TOP + 1.45, out = 0.75, len = tip.len;
  const box = (s0, s1, d0, d1, lo, hi, hex) => { const r = [P(s0, d0), P(s1, d0), P(s1, d1), P(s0, d1)]; f.walls(r, lo, hi, hex); f.quad(hex, ...r.map(([x, z]) => [x, hi, z]), [0, 1, 0]); f.quad(hex, ...r.map(([x, z]) => [x, lo, z]), [0, -1, 0]); };
  box(0.05, 0.5, -7, out + 0.06, y0, y1 + 0.12, STONE); box(len - 0.5, len - 0.05, -7, out + 0.06, y0, y1 + 0.12, STONE); box(0.5, len - 0.5, -7, -6.6, TOP, y1, STONE);
  box(0.5, len - 0.5, -6.6, out, y0 + 0.05, y1 - 0.12, POOL); f.quad(WATER, ...[P(0.5, -6.6), P(len - 0.5, -6.6), P(len - 0.5, out), P(0.5, out)].map(([x, z]) => [x, y1 - 0.11, z]), [0, 1, 0]);
  f.block(...P(len / 2, out), ...tip.n, len - 1, y0 + 0.03, y0 + 0.12, 0.04, LIP);

  // On the roof: decking, palms in pots, a flagpole, red letters
  f.quad(DECK, ...[[-5.2, -5.2], [-2.2, -0.9], [-8.5, 2.3], [-15, -3.6]].map(([x, z]) => [x, TOP + 0.03, z]), [0, 1, 0]);
  for (let i = 0; i < 4; i++) palm(f, ...at(front, front.len * (0.12 + i * 0.25), -1.4), TOP, i * 1.7 + 0.4);
  for (let i = 0; i < 3; i++) palm(f, ...along(2.4 + i * 2.3, -1.4), TOP, i * 2.1 + 3);
  for (const s of [0.35, 1.1, 1.85]) post(f, ...at(tip, len + s, -1.6), 0.035, TOP, TOP + 4.2, POLE);
  word(f, front, 'LINDEN', 0.35, TOP + 0.4, 1.1); word(f, square, 'LINDEN', square.len - 7.4, TOP + 0.4, 1.1);
}

export default [{ name: 'Hotel at Kungstorget', at: [99, 343], also: [[88, 356]], origin: [107.5, 348.3], heading: 0, door: [2, -1], build: hotel }];
