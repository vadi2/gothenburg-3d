// The yard of Borgen on Godhemsberget, drawn with the pens of wall-art.js: docs/reference/godhemsberget.md.
const YELLOW = '#d3bf8c', FRAME = '#e9e6dc', CONCRETE = '#a9a59c', WOOD = '#9a5f35', RAIL = '#55585a', BAY = 3.3, STEPS = 7;

export const BORGEN = {
  /** Yellow brick with windows for one and two lights by turns, `n` floors of `fh` metres of which the lowest is a cellar with low windows; at each of `doors`, metres from the left end, steps up to
   * a glazed door of wood under a thin canopy, with the windows of the stairs above it. */
  borgenYard({ paint, brick, flat, pane, box }, { n, fh, doors }, { L, base, eaves, foot, gates, ground }) {
    const arches = gates.map((g) => [g[0] * L - 0.3, g[1] * L + 0.3, g[3] - base + 0.3]).sort((p, q) => p[0] - q[0]);
    let from = 0;
    brick(YELLOW);
    for (const [a, b, top] of arches) { if (a > from) flat(from, a, foot, eaves, 0.02); flat(Math.max(0, a), Math.min(L, b), top, eaves, 0.02); from = b; }
    if (from < L) flat(from, L, foot, eaves, 0.02);
    const free = (a, b, y) => !arches.some((w) => b > w[0] && a < w[1] && y < w[2] + 0.2);
    const window = (m, w, y0, y1) => {
      const a = m - w / 2, b = m + w / 2;
      if (!free(a, b, y0) || ground(m / L) > y0 - 0.05) return;
      paint(FRAME); flat(a, b, y0, y1, 0.04); pane(a + 0.08, b - 0.08, y0 + 0.08, y1 - 0.08, 0.055);
      if (w > 1.2) { paint(FRAME); flat(m - 0.05, m + 0.05, y0, y1, 0.07); }
    };
    const count = L < 5 ? 0 : Math.round(L / BAY), step = L / count;
    for (let i = 0; i < count; i++) {
      const m = (i + 0.5) * step, stairs = doors.some((d) => Math.abs(d - m) <= step / 2);
      if (!stairs) window(m, 0.9, fh - 1, fh - 0.45);
      for (let k = 1; k < n; k++) if (stairs) { if (k > 1) window(m, 1, k * fh - 0.6, k * fh + 0.7); } else window(m, i % 3 === 1 ? 0.95 : 1.6, k * fh + 0.85, k * fh + 2.2);
    }
    for (const d of doors) {
      const m = (Math.min(count - 1, Math.floor(d / step)) + 0.5) * step, y = fh, low = Math.min(y, ground(m / L)), rise = (y - low) / STEPS;
      if (!free(m - 0.9, m + 0.9, y)) continue;
      paint(WOOD); flat(m - 0.55, m + 0.55, y, y + 2.15, 0.05); pane(m - 0.4, m + 0.4, y + 0.35, y + 2, 0.065);
      paint(CONCRETE); box(m - 1, m + 1, y + 2.35, y + 2.47, 1.3); box(m - 0.9, m + 0.9, low - 0.5, y, 1.2);
      for (let s = 1; s < STEPS; s++) box(m - 0.75, m + 0.75, low - 0.5, y - s * rise, 1.2 + s * 0.3, 0.9 + s * 0.3);
      paint(RAIL); for (const u of [m - 0.88, m + 0.84]) { box(u, u + 0.04, y + 0.86, y + 0.9, 1.2); for (const o of [0.1, 1.18]) box(u, u + 0.04, y, y + 0.88, o, o - 0.04); }
    }
  },
};
