// Pieces of front for the brick houses of 1926-28 on Kungshöjd, drawn with the pens of wall-art.js.
const GLASS = '#33393d';

export const KUNGSHOJD = {
  /** One window over the other up a narrow front, all but the lowest with round heads: under each a field of brick in `dark`, over the lowest a band. `shop`: how high the glass of the ground floor is. */
  roundheads({ paint, quad, flat, pane, box }, { frame, dark, w = 1.5, shop = 2.4 }, { L, eaves, floors }) {
    const fh = eaves / floors, m = L / 2, r = w / 2, N = 8;
    const arch = (k, o, y) => { for (let i = 0; i < N / 2; i++) { const p = (i / N) * Math.PI, q = ((i + 1) / N) * Math.PI; quad([[m - Math.cos(p) * k, y + Math.sin(p) * k], [m + Math.cos(p) * k, y + Math.sin(p) * k], [m + Math.cos(q) * k, y + Math.sin(q) * k], [m - Math.cos(q) * k, y + Math.sin(q) * k]], o); } };
    for (let f = 1; f < floors; f++) {
      const y0 = f * fh + 0.85, y1 = (f + 1) * fh - 0.35 - r;
      paint(dark); flat(m - r - 0.1, m + r + 0.1, y0 - 0.55, y0 - 0.15, 0.04);
      paint(frame); flat(m - r - 0.08, m + r + 0.08, y0 - 0.08, y1, 0.04); arch(r + 0.08, 0.04, y1);
      paint(GLASS); arch(r - 0.04, 0.06, y1); pane(m - r + 0.04, m + r - 0.04, y0, y1, 0.06);
      paint(frame); for (const s of [-1, 1]) flat(m + s * r * 0.36 - 0.04, m + s * r * 0.36 + 0.04, y0, y1 + r * 0.9, 0.08);
    }
    paint(dark); box(0, L, fh - 0.12, fh + 0.12, 0.1);
    paint(frame); flat(m - r - 0.1, m + r + 0.1, 0.55, 0.7 + shop, 0.04); pane(m - r, m + r, 0.65, 0.6 + shop, 0.06);
  },
  /** A tall front of glass between uprights of `hex`, in as many panes as fit, from `y0` metres up to `top` below the eaves; `belts`: heights of panels in `hex` across it. */
  studio({ paint, flat, pane, box }, { hex, every, y0, top, belts }, { L, eaves }) {
    const a = 0.45, b = L - 0.45, y1 = eaves - top, n = Math.round((b - a) / every), u = (i) => a + ((b - a) * i) / n;
    paint(hex); flat(a, b, y0, y1, 0.03);
    const rows = [y0, ...belts, y1];
    for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) pane(u(i) + 0.07, u(i + 1) - 0.07, rows[k] + (k ? 0.75 : 0.15), rows[k + 1] - 0.1, 0.05);
    paint(hex); for (let i = 0; i <= n; i++) box(Math.max(0, u(i) - 0.08), Math.min(L, u(i) + 0.08), y0, y1, 0.16);
  },
  /** A scallop of plaster over a street door: `m` metres from the start of the wall, its foot at `y`. */
  scallop({ paint, quad }, { hex, m, y, r = 0.5 }) {
    const N = 6; paint(hex);
    for (let i = 0; i < N / 2; i++) { const p = (i / N) * Math.PI, q = ((i + 1) / N) * Math.PI; quad([[m - Math.cos(p) * r, y + Math.sin(p) * r], [m + Math.cos(p) * r, y + Math.sin(p) * r], [m + Math.cos(q) * r, y + Math.sin(q) * r], [m - Math.cos(q) * r, y + Math.sin(q) * r]], 0.14); }
  },
};
