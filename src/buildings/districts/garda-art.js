// The brick fronts of the spinning mill in Gårda, drawn with the pens of wall-art.js: docs/reference/garda.md.

const PALE = '#cdb79a', WHITE = '#e2e2dc';

export const GARDA = {
  /** Brick with large windows close together, one about every `every` metres and `w` wide. `rows`: [sill, top] of each row, `lines`: [from, to] of the pale courses between them, all in metres;
   * `attic`: the height of a row of five upright openings over every window, just below the roof; `panels`: [from, to] of a row of four pale upright strips over every window, between two rows. */
  mill({ paint, brick, flat, pane, box }, { wall, every, w, rows, lines, attic, panels }, { L, foot, eaves }) {
    const n = Math.round(L / every), bw = L / n, half = Math.min(w, bw - 0.7) / 2;
    brick(wall); flat(0, L, foot, eaves, 0.02);
    paint(PALE); for (const [y0, y1] of lines) box(0, L, y0, y1, 0.07);
    /** `q` upright slits in a row round `m`. */
    const slits = (m, q, y0, y1, hex) => { paint(hex); for (let i = 0; i < q; i++) { const u = m + (i - (q - 1) / 2) * 0.38; flat(u - 0.1, u + 0.1, y0, y1, 0.035); } };
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * bw, a = m - half, b = m + half;
      for (const [y0, y1] of rows) {
        paint(WHITE); flat(a - 0.09, b + 0.09, y0 - 0.12, y1 + 0.09, 0.04); pane(a, b, y0, y1, 0.055);
        paint(WHITE); flat(m - 0.06, m + 0.06, y0, y1, 0.07);
        if (y1 - y0 > 1.5) { const y = y1 - (y1 - y0) * 0.3; flat(a, b, y - 0.05, y + 0.05, 0.07); }
      }
      if (panels) slits(m, 4, ...panels, PALE);
      if (attic) slits(m, 5, attic, attic + 0.65, '#33302f');
    }
  },
};
