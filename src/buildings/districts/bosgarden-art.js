// Pieces of front for Bosgården in Mölndal, drawn with the pens of wall-art.js after the photos of its inventory (docs/reference/bosgarden.md).

export const BOSGARDEN = {
  /** Doors of garages in the cellar, `w` metres wide and `h` high, one about every `every` metres between the parts `from` and `upto` of the wall, each on the ground before it; none where an entrance is. */
  cellargates({ paint, flat }, { hex, frame, every, w = 2.3, h = 2, from = 0, upto = 1 }, { L, ground, doors }) {
    const run = L * (upto - from), n = Math.floor(run / every);
    for (let i = 0; i < n; i++) {
      const u = L * from + ((i + 0.5) * run) / n, y = ground(u / L) - 0.05;
      if (doors.some((s) => Math.abs(s * L - u) < w / 2 + 0.8)) continue;
      paint(frame); flat(u - w / 2 - 0.1, u + w / 2 + 0.1, y, y + h + 0.1, 0.03);
      paint(hex); flat(u - w / 2, u + w / 2, y, y + h, 0.045);
      paint(frame); flat(u - 0.02, u + 0.02, y, y + h, 0.055);
    }
  },

  /** A ground floor of shops: glass between uprights of wood on a low foot of stone, a door in every other bay, a smooth board for signs above and a roof of sheet over it. */
  woodshops({ paint, flat, pane, box }, { wood, board, sheet, stone, every }, { L, eaves, floors }) {
    const top = eaves / floors - 0.1, glass = top - 0.75, n = Math.round((L - 1) / every), bw = (L - 1) / n;
    paint(board); box(0.2, L - 0.2, -1.5, top, 0.5);
    paint(sheet); box(0.1, L - 0.1, top, top + 0.1, 0.62);
    for (let i = 0; i < n; i++) {
      const a = 0.5 + i * bw, b = a + bw, door = i % 2 ? a + 1.05 : a;
      paint(wood); flat(a, b, 0, glass, 0.51);
      pane(door + 0.1, b - 0.1, 0.5, glass - 0.1, 0.52);
      if (door > a) pane(a + 0.12, door - 0.08, 0.15, glass - 0.1, 0.52);
      paint(stone); flat(door, b, -0.4, 0.42, 0.53);
    }
  },
};
