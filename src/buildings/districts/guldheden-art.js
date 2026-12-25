// Pieces of front for Guldheden, drawn with the pens of wall-art.js.
export const GULDHEDEN = {
  /** A glazed double door under a flat roof, `y` metres above the base of the house, where it opens onto a terrace; `m`: its middle, a part of the wall. */
  terracedoor({ paint, flat, pane, box }, { m, y, frame }, { L }) {
    const u = m * L;
    paint(frame); flat(u - 1.05, u + 1.05, y, y + 2.3, 0.05);
    for (const a of [u - 0.97, u + 0.04]) pane(a, a + 0.93, y + 0.1, y + 2.2, 0.06);
    box(u - 1.4, u + 1.4, y + 2.45, y + 2.6, 1.3);
  },
  /** Closed bay windows (burspråk) from the first floor to the eaves, `wide` and `out` metres large, with a window on every floor; `at`: their middles, parts of the wall. */
  burspraak({ paint, flat, pane, box }, { at, wide, out, col, lid }, { L, eaves, floors }) {
    const fh = eaves / floors;
    for (const u of at.map((p) => p * L)) {
      const a = u - wide / 2, b = u + wide / 2;
      paint(col); box(a, b, fh - 0.25, eaves - 0.35, out);
      paint(lid); box(a - 0.06, b + 0.06, eaves - 0.35, eaves - 0.25, out + 0.06);
      for (let k = 1; k < floors; k++) {
        const y = k * fh + 0.85;
        paint('#eceae3'); flat(a + 0.25, b - 0.25, y, y + 1.4, out + 0.02);
        for (const [c, d] of [[a + 0.33, u - 0.04], [u + 0.04, b - 0.33]]) pane(c, d, y + 0.08, y + 1.32, out + 0.03);
      }
    }
  },
};
