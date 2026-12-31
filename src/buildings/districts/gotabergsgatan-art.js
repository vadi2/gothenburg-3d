// Pieces of front for the brick houses along Götabergsgatan and Engelbrektsgatan, drawn with the pens of wall-art.js after the photos in the city's report (docs/reference/gotabergsgatan.md).
const HALF = 0.56, HEAD = 0.95, WIDE = 0.95, OVER = 0.45; // WIDE, OVER: what the shader draws over a window reaches so far to the sides of its middle and above it
// HALF, HEAD: // half the width of a window on the upper floors of a STONE house, and how high it reaches over its middle: facade-shader.js

export const GOTABERG = {
  /** Flat piers of brick (`laid`) or stone from the ground floor up to `less` metres under the eaves, between all windows, or only between those listed in `at`: 0 the left end, 1 after the first window. */
  piers({ paint, brick, box }, { hex, laid, w = 0.62, out = 0.12, less = 0.9, from = 4, at }, { L, eaves, bays }) {
    const n = Math.max(1, bays);
    (laid ? brick : paint)(hex);
    for (const i of at ?? Array.from({ length: n + 1 }, (_, k) => k)) { const m = Math.min(L - w / 2, Math.max(w / 2, (i * L) / n)); box(m - w / 2, m + w / 2, from, eaves - less, out); }
  },
  /** Round heads for the windows of the `floors` named: the wall closes in over their upper corners and over the straight heads of the shader, under an arch in `rim`. */
  arched({ paint, brick, quad }, { hex, rim, floors: which }, { L, eaves, floors, bays }) {
    const g0 = Math.min(4, (eaves / floors) * 1.25), fh = (eaves - g0) / (floors - 1), N = 8, mid = Math.min(1.75, fh * 0.56) + Math.min(HEAD, fh * 0.42);
    const P = (m, y, r, i) => [m - Math.cos((Math.PI * i) / N) * r, y + Math.sin((Math.PI * i) / N) * r];
    for (const k of which) for (let b = 0; b < bays; b++) {
      const m = ((b + 0.5) * L) / bays, y = g0 + (k - 1) * fh + mid - HALF; // where the arch springs from
      brick(hex); for (let i = 0; i < N; i++) { const p = P(m, y, HALF, i), q = P(m, y, HALF, i + 1); quad([p, q, [q[0], y + HALF + OVER], [p[0], y + HALF + OVER]], 0.025); }
      for (const [a, c] of [[m - WIDE, m - HALF], [m + HALF, m + WIDE]]) quad([[a, y], [c, y], [c, y + HALF + OVER], [a, y + HALF + OVER]], 0.025);
      paint(rim); for (let i = 0; i < N; i++) quad([P(m, y, HALF, i), P(m, y, HALF, i + 1), P(m, y, HALF + 0.26, i + 1), P(m, y, HALF + 0.26, i)], 0.045);
    }
  },
};
