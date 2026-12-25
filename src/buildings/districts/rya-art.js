// Pieces of front for Rya beyond the western edge, drawn with the pens of wall-art.js after a photo of the harbour from the bridge (docs/reference/rya.md).
export const RYA = {
  /** Folding gates in a row, glazed in small panes above a solid foot; from `from` to `until`, in parts of the wall. */
  quaygates({ paint, flat }, { leaf, pane, from = 0, until = 1, every = 4.8, h = 4 }, { L, ground, eaves }) {
    const a0 = L * from + 0.6, n = Math.floor((L * until - 0.6 - a0) / every), high = Math.min(h, eaves - 0.5), W = every - 0.5;
    for (let i = 0; i < n; i++) {
      const a = a0 + i * every, y = ground((a + W / 2) / L) - 0.05;
      paint('#5c6163'); flat(a - 0.12, a + W + 0.12, y, y + high + 0.12, 0.03);
      paint(leaf); flat(a, a + W, y, y + high, 0.05);
      if (!pane) { paint('#a9adac'); for (let k = 1; k < 6; k++) flat(a, a + W, y + (high * k) / 6, y + (high * k) / 6 + 0.03, 0.06); continue; }
      paint(pane);
      for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++) flat(a + 0.15 + (c * (W - 0.2)) / 6, a + 0.05 + ((c + 1) * (W - 0.2)) / 6, y + 1.1 + (r * (high - 1.3)) / 4, y + 1 + ((r + 1) * (high - 1.3)) / 4, 0.06);
      paint('#5c6163'); flat(a + W / 2 - 0.03, a + W / 2 + 0.03, y, y + high, 0.07);
    }
  },
};
