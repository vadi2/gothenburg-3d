// Walls of new blocks of flats, as in Kvillebäcken: plaster with small windows, scattered or in rows, balconies behind grey glass on the wall, let into it
// or glazed. `t` runs along a wall `w` (see on-wall.js), y is metres above the ground.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0), DOWN = [0, -1, 0], UP = [0, 1, 0];
export const SLAB = flat('#c6c6c2'), DARK = flat('#2f3335'), CLEAR = paint('#5f7480', 'pane');
const RAIL = flat('#8d9496'), FROST = flat('#a9b1b3');
export const H = 2.9, LOW = -1.5; // a floor; how far the walls go into the ground

/** Wall from a to b that faces the side `out` points to; t runs from a. */
export function side(f, a, b, out, seed) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, (a[0] - b[0]) / len], s = n[0] * out[0] + n[1] * out[1] < 0 ? -1 : 1;
  return onWall(f, { a, b, len, n: [n[0] * s, n[1] * s] }, 0, seed);
}

/** Glass before a balcony, seen from both sides, with its rail. */
function glass(f, P, len, N, hex = FROST) {
  const back = N.map((v) => -v), fine = f.fine ?? f;
  f.quad(hex, P(0, 0.05, 0.01), P(len, 0.05, 0.01), P(len, 1.02, 0.01), P(0, 1.02, 0.01), N); f.quad(hex, P(0, 0.05, -0.01), P(len, 0.05, -0.01), P(len, 1.02, -0.01), P(0, 1.02, -0.01), back);
  for (const [M, d] of [[N, 0.03], [back, -0.03]]) fine.quad(RAIL, P(0, 1.02, d), P(len, 1.02, d), P(len, 1.09, d), P(0, 1.09, d), M);
  fine.quad(RAIL, P(0, 1.09, -0.03), P(len, 1.09, -0.03), P(len, 1.09, 0.03), P(0, 1.09, 0.03), UP);
}
export const doors = (w, a, b, y, d) => w.pane(a, b, y, y + 2.3, { depth: 0.1, d, n: Math.max(2, Math.round((b - a) / 1.1)), frame: DARK, lit: 0.5 });
const door = (w, y) => (a, b) => doors(w, a, b, y, 0.12);

/** A balcony on the wall from a to b, `deep` metres out. */
export function balcony(f, w, a, b, y, deep, hex) {
  w.box(SLAB, a, b, y - 0.2, y, 0, deep);
  glass(f, (s, h, o) => w.P(a + s, y + h, deep - 0.04 + o), b - a, w.N, hex);
  for (const [t, s] of [[a + 0.03, -1], [b - 0.03, 1]]) glass(f, (q, h, o) => w.P(t + o * s, y + h, q), deep - 0.05, w.A.map((v) => v * s), hex);
}

/** Tools for one wall colour; `back`: of the wall behind a loggia; `rows`: windows in even rows, [metres from one to the next, width], instead of scattered ones. */
export function plaster(wall, { back = wall, rows = null, sill = 0.95, head = 2.1, rail } = {}) {
  const window = (w, n) => (l, r, y0, y1) => w.pane(l, r, y0, y1, { depth: 0.2, n, reveal: wall, frame: DARK, lit: 0.4 });

  /** One floor of a wall from y to `top` with holes [t0, t1, sill, head, fill] in it, in their order along the wall; `fill` draws what is in each. */
  function storey(w, y, top, holes) {
    let t = 0;
    for (const [a, b, sill, head, fill] of holes) {
      w.quad(wall, t, a, y, top); w.quad(wall, a, b, y, y + sill); w.quad(wall, a, b, y + head, top);
      fill(a, b, y + sill, y + head);
      t = b;
    }
    w.quad(wall, t, w.len, y, top);
  }

  /** Small windows between t0 and t1. Scattered: a grid of places 1.05 m wide, of which each floor takes others; two side by side make one wide window. */
  function dice(w, t0, t1, floor, seed) {
    if (rows) return t1 - t0 < rows[1] + 0.3 ? [] : w.cols(Math.max(1, Math.round((t1 - t0) / rows[0])), rows[1], t0, t1).map(([l, r]) => [l, r, sill, head, window(w, rows[1] > 1.1 ? 2 : 1)]);
    const n = Math.floor((t1 - t0) / 1.05), step = (t1 - t0) / n, taken = Array.from({ length: n }, (_, i) => hash01(seed * 97.3 + floor * 31.7 + i * 12.9) < 0.46), out = [];
    for (let i = 0; i < n; i++) {
      if (!taken[i]) continue;
      const two = taken[i + 1], a = t0 + i * step + 0.06;
      out.push([a, a + step * (two ? 2 : 1) - 0.12, sill, head, window(w, two ? 2 : 1)]);
      i += two ? 2 : 1; // and a piece of wall after it
    }
    return out;
  }

  /** A balcony let into the wall: floor, ceiling, cheeks and a back wall with doors, glass in front. */
  function loggia(f, w, a, b, y, top, deep = 1.7) {
    w.ledge(SLAB, a, b, y + 0.02, -deep, 0); w.ledge(back, a, b, top - 0.2, -deep, 0, DOWN);
    for (const [t, s] of [[a, 1], [b, -1]]) f.quad(back, w.P(t, y, -deep), w.P(t, y, 0), w.P(t, top - 0.2, 0), w.P(t, top - 0.2, -deep), w.A.map((v) => v * s));
    w.quad(back, a, b, y, top - 0.2, -deep); doors(w, a + 0.5, b - 0.9, y + 0.05, -deep + 0.12);
    w.quad(SLAB, a, b, top - 0.2, top);
    glass(f, (s, h, o) => w.P(a + s, y + h, -0.06 + o), b - a, w.N, rail);
  }

  /** A wall of `floors` over a foot of height `base`: small windows, and `stacks` [t0, t1, metres out] of balconies with a glass door behind each. `own`: the holes of a floor. */
  function front(f, w, base, floors, top, seed, stacks = [], own = null) {
    for (let k = 0; k < floors; k++) {
      const y = base + k * H, holes = own?.(k, y) ?? [];
      let t = own ? w.len : 0.5;
      if (!own) for (const [a, b] of [...stacks, [w.len + 0.1]]) {
        if (a - 0.6 - t > 1.1) holes.push(...dice(w, t, a - 0.6, k, seed));
        if (b) holes.push([a + 0.6, b - 0.6, 0.05, 2.35, door(w, y + 0.05)]);
        t = b + 0.5;
      }
      storey(w, y, k === floors - 1 ? top : y + H, holes);
      for (const [a, b, deep] of stacks) balcony(f, w, a, b, y, deep, rail);
    }
  }
  return { storey, dice, loggia, front };
}
