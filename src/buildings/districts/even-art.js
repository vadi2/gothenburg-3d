// Whole walls with the same window at even distances, for houses whose walls all look alike. Drawn with the pens of wall-art.js.
export const EVEN = {
  /** Bare brick from the ground to the eaves with rows of windows, `every` metres apart. `rows`: [bottom, height, width] of each, metres under the eaves; `leaves`: panes side by side; `cross`: where a level bar goes, as a part of the height; `head`: colour of the lintel. */
  evenBrick({ paint, brick, flat, pane, box }, { wall, every, rows, frame, leaves = 2, cross, sill, head, edge }, { L, eaves, ground }) {
    const soil = Math.min(ground(0.02), ground(0.98)), n = Math.max(1, Math.round(L / every)), bw = L / n;
    brick(wall); flat(0, L, soil - 0.6, eaves, 0.02);
    if (edge) { paint(edge); flat(0, L, eaves - 0.18, eaves, 0.03); }
    if (bw < 1.9) return;
    for (const [down, h, w] of rows) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * bw, y = eaves - down, a = u - w / 2, b = u + w / 2, one = w / leaves;
      if (y < ground(u / L) + 0.35) continue;
      paint(frame); flat(a, b, y, y + h, 0.035);
      for (let k = 0; k < leaves; k++) pane(a + k * one + 0.08, a + (k + 1) * one - 0.06, y + 0.08, y + h - 0.08, 0.05);
      if (cross) { paint(frame); flat(a, b, y + h * cross - 0.035, y + h * cross + 0.035, 0.065); }
      if (head) { paint(head); flat(a - 0.15, b + 0.15, y + h, y + h + 0.32, 0.03); }
      if (sill) { paint(sill); box(a - 0.06, b + 0.06, y - 0.1, y, 0.09); }
    }
  },
  /** Storeys as level bands: plaster under a band of windows in frames of the colour `frame`, with boards between every other pair. The lowest storey has a darker wall, `foot`. */
  evenBands({ paint, plaster, flat, pane }, { wall, foot, frame, wood, floors, every }, { L, eaves, ground }) {
    const soil = Math.min(ground(0.02), ground(0.98)), h = eaves / floors, n = Math.max(1, Math.round(L / every)), bw = L / n;
    plaster(wall); flat(0, L, h, eaves, 0.02); plaster(foot); flat(0, L, soil - 0.6, h, 0.02);
    for (let k = 0; k < floors; k++) {
      const y0 = k * h + (k ? h * 0.32 : 0.95), y1 = (k + 1) * h - (k === floors - 1 ? 0.12 : 0.25);
      if (k) { paint('#4b504e'); flat(0.12, L - 0.12, y0, y1, 0.035); }
      for (let i = 0; i < n; i++) {
        const u = i * bw, a = u + (k ? 0.2 : bw * 0.18), b = u + bw - (k ? 0.2 : bw * 0.18), m = a + (b - a) * 0.5;
        if (y0 < ground((u + bw / 2) / L) + 0.3) continue;
        paint(frame); flat(a, b, y0 + 0.04, y1 - 0.04, 0.05);
        for (const [p, q] of [[a, m], [m, b]]) pane(p + 0.08, q - 0.05, y0 + 0.12, y1 - 0.12, 0.065, '#4a6462');
        if (k && i) { paint(wood); flat(u - 0.2, u + 0.2, y0, y1, 0.055); }
      }
    }
  },
};
