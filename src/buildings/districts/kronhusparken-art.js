// A sunshade for the house of 2004 at Kronhusparken, drawn with the pens of wall-art.js.
export const KRON = {
  /** Dark slats over the eaves, slanting inwards from `out` metres before the wall, `n` of them, on struts about every three metres. */
  sunshade({ t, at: put, nx, ny, paint, box }, { hex, n = 7, out = 1, h = 1.7 }, { L, eaves }) {
    const y = (i) => eaves + 0.25 + (i * h) / n, o = (i) => out - (i * (out - 0.25)) / n;
    paint(hex);
    for (let i = 0; i <= n; i++) { box(0, L, y(i), y(i) + 0.06, o(i), o(i) - 0.12); t.setNormal(-nx, 0, ny); for (const [u, v] of [[L, 0], [0, 0], [0, 0.06], [L, 0.06]]) put(u, y(i) + v, o(i) - 0.12); t.quad(); }
    const m = Math.round(L / 3); for (let k = 0; k <= m; k++) { const u = 0.03 + (k * (L - 0.1)) / m; for (let i = 0; i < n; i++) box(u, u + 0.05, y(i), y(i + 1), o(i + 1) - 0.05, o(i + 1) - 0.12); box(u, u + 0.05, eaves + 0.05, eaves + 0.25, out - 0.05); }
  },
};
