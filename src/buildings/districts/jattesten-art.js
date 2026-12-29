// The boiler house of Jättesten, drawn with the pens of wall-art.js: docs/reference/jattesten-centre.md.
const FRAME = '#e3e1da', GLASS = '#3a4144';

export const JATTESTEN = {
  /** Up in a gable of brick three narrow windows with pointed tops, close together, and a round-topped slot over them. `pitch`: slope of the roof. */
  lancets({ paint, brick, flat, quad, pane }, { wall, pitch }, { L, eaves }) {
    const m = L / 2, y0 = eaves + 0.75, y1 = eaves + 2, W = 0.56, TIP = 0.55;
    const point = (u, w, tip, out) => quad([[u - w / 2, y1], [u + w / 2, y1], [u + w * 0.3, y1 + tip * 0.62], [u, y1 + tip]], out);
    const other = (u, w, tip, out) => quad([[u - w / 2, y1], [u, y1], [u, y1 + tip], [u - w * 0.3, y1 + tip * 0.62]], out);
    brick(wall); quad([[0.2, eaves], [L - 0.2, eaves], [m, eaves + (m - 0.2) * pitch], [m, eaves + (m - 0.2) * pitch]], 0.02);
    for (const u of [m - 0.95, m, m + 0.95]) {
      paint(FRAME); flat(u - W / 2 - 0.07, u + W / 2 + 0.07, y0 - 0.07, y1, 0.04); for (const half of [point, other]) half(u, W + 0.14, TIP + 0.09, 0.04);
      pane(u - W / 2, u + W / 2, y0, y1, 0.055); paint(GLASS); for (const half of [point, other]) half(u, W, TIP, 0.055);
      paint(FRAME); flat(u - 0.025, u + 0.025, y0, y1 + TIP * 0.8, 0.07); flat(u - W / 2, u + W / 2, y0 + 0.8, y0 + 0.85, 0.07);
    }
    const s = y1 + TIP + 0.4;
    paint('#2f2c2a'); flat(m - 0.13, m + 0.13, s, s + 0.4, 0.04); quad([[m - 0.13, s + 0.4], [m + 0.13, s + 0.4], [m + 0.07, s + 0.52], [m - 0.07, s + 0.52]], 0.04);
  },
  /** A low porch `out` metres deep at the far end of the wall, `w` wide: a white frame round a panel of brick, and a glazed door of steel. */
  porch({ paint, brick, flat, pane, box }, { wall, w, out, top = 2.8 }, { L, foot }) {
    const b = L - 0.3, a = b - w, door = a + 1.5;
    brick(wall); flat(a - 1.4, a, 0.6, top, 0.03); // no window half behind it
    paint(FRAME); box(a, b, foot, top, out);
    brick(wall); flat(door + 0.2, b - 0.25, 0.25, top - 0.3, out + 0.02);
    paint('#4b4f50'); flat(a + 0.25, door, 0, 2.3, out + 0.02); pane(a + 0.37, door - 0.12, 0.35, 2.18, out + 0.04);
  },
};
