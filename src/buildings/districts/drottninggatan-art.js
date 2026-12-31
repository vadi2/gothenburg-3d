// Pieces of front for ./drottninggatan.js, drawn with the pens of wall-art.js: flat pillars between the windows and a railing on top of a wall.
export const MOATSIDE = {
  /** Flat pillars `w` wide with a foot and a head, from `from` to `top` metres up, `out` off the wall; `at`: their middles, half a pillar at either end of the wall. */
  posts({ paint, box }, { hex, at, w, from, top, out = 0.16 }, { L }) {
    paint(hex);
    for (const m of at) { const a = Math.max(0, m - w / 2), b = Math.min(L, m + w / 2); box(a, b, from, top, out); box(Math.max(0, a - 0.07), Math.min(L, b + 0.07), top - 0.35, top, out + 0.08); box(Math.max(0, a - 0.05), Math.min(L, b + 0.05), from, from + 0.3, out + 0.05); }
  },
  /** Boxes of glass before the wall, `w` wide and `h` high, one at each of `at` on every one of `heights` (their middles). */
  glassed({ paint, box, pane, cheek }, { at, w, h, heights, frame, out }) {
    for (const m of at) for (const y of heights) {
      const a = m - w / 2, b = m + w / 2, y0 = y - h / 2, y1 = y + h / 2;
      paint(frame); box(a, b, y0, y1, out); for (const [c, d] of [[a + 0.06, m - 0.03], [m + 0.03, b - 0.06]]) pane(c, d, y0 + 0.1, y1 - 0.1, out + 0.015);
      for (const s of [-1, 1]) cheek(s < 0 ? a : b, s, y0 + 0.1, y1 - 0.1, 0.05, out - 0.05);
    }
  },
  /** Gates and doors flat in the wall, from the ground up to `h` metres; `at`: [from, to]. */
  openings({ paint, flat }, { hex, at, h }, { foot }) { paint(hex); for (const [a, b] of at) flat(a, b, foot, h, 0.05); },
  /** A thin iron railing at the edge of the roof, seen from both sides. */
  toprail({ paint, box, flat, back }, { hex, h = 1 }, { L, eaves }) {
    paint(hex); box(0, L, eaves + h - 0.05, eaves + h, 0.05); back([[L, eaves + h - 0.05], [0, eaves + h - 0.05], [0, eaves + h], [L, eaves + h]], 0);
    for (let u = 0.15; u < L; u += 0.3) { const a = u - 0.015, b = u + 0.015; flat(a, b, eaves, eaves + h, 0.03); back([[b, eaves], [a, eaves], [a, eaves + h], [b, eaves + h]], 0.02); }
  },
};
