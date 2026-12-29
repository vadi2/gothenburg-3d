// Rows of windows in long walls of the 1950s to 1970s, for the landmark houses: glass set back between belts of wall, with narrow posts before it.
// Much cheaper than a window of its own for every bay: a house of ten floors has a thousand of them.
import { hash01 } from '../../core/geo.js';
import { ROOM, UNLIT } from './facade.js';
import { DOWN, field, UP } from './boards.js';

/** A wall `len` long from y0 to y1 on the board P with `rows` in it, from the lowest to the highest: { y, h, from, to, step, post, hex (of the posts), deep, deepPosts, pair = bays that light up together }. */
export function ribbons(f, P, len, y0, y1, hex, rows, seed = 1) {
  let y = y0;
  rows.forEach(({ y: a, h, from = 0, to = len, step = 1.4, post = 0.3, hex: stone = hex, deep = 0.2, proud = 0, lit = 0.35, pair = 2 }, k) => {
    const b = a + h, n = Math.max(1, Math.round((to - from) / step)), w = (to - from) / n;
    field(f, P, hex, 0, len, y, a);
    if (from > 0.01) field(f, P, hex, 0, from, a, b);
    if (to < len - 0.01) field(f, P, hex, to, len, a, b);
    for (let i = 0; i < n; i += pair) field(f, P, hash01(seed * 977 + k * 131 + i * 17) < lit ? ROOM : UNLIT, from + w * i, from + w * Math.min(n, i + pair), a, b, -deep);
    f.quad(hex, P(from, a, 0), P(to, a, 0), P(to, a, -deep), P(from, a, -deep), UP); f.quad(hex, P(from, b, 0), P(to, b, 0), P(to, b, -deep), P(from, b, -deep), DOWN);
    for (const [t, s, open] of [[from, 1, from > 0.01], [to, -1, to < len - 0.01]]) if (open) f.quad(hex, P(t, a, 0), P(t, b, 0), P(t, b, -deep), P(t, a, -deep), P.u.map((v) => v * s));
    for (let i = 0; i <= n; i++) {
      const t = from + w * i, l = Math.max(0, t - post / 2), r = Math.min(len, t + post / 2);
      field(f, P, stone, l, r, a, b, proud);
      if (post > 0.15) for (const [q, s] of [[l, -1], [r, 1]]) f.quad(stone, P(q, a, proud), P(q, b, proud), P(q, b, -deep), P(q, a, -deep), P.u.map((v) => v * s)); // the side of a pier is seen from along the street
    }
    y = b;
  });
  field(f, P, hex, 0, len, y, y1);
}
