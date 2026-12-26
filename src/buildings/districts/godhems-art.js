// The fronts of Godhems Backe in Majorna, drawn with the pens of wall-art.js: docs/reference/godhemsberget.md.
const FLOOR = 2.9, FRAME = '#a39c88', JOINT = '#6d6a5c', BRONZE = '#6e5430', DOOR = '#3b3733', RAIL = '#3f3a36', SLAB = '#a39d92', SHEET = '#c9ccc9';

/** A railing of upright bars from `a` to `b`, `out` metres off the wall, seen from both sides. */
function railing({ t, at, paint, flat, box, nx, ny }, a, b, y, out) {
  paint(RAIL); box(a, b, y + 1.06, y + 1.12, out + 0.02, out - 0.03); box(a, b, y + 0.06, y + 0.1, out + 0.01, out - 0.02);
  for (let i = 0, n = Math.round((b - a) / 0.3); i <= n; i++) {
    const u = a + ((b - a - 0.04) * i) / n;
    t.setNormal(nx, 0, -ny); flat(u, u + 0.04, y + 0.1, y + 1.06, out);
    t.setNormal(-nx, 0, ny); at(u + 0.04, y + 0.1, out - 0.01); at(u, y + 0.1, out - 0.01); at(u, y + 1.06, out - 0.01); at(u + 0.04, y + 1.06, out - 0.01); t.quad();
  }
}

export const GODHEM = {
  /** Smooth panels in `wall` with joints at every floor, and windows of two lights, two and two, each over a darker field, `plate`; `doors`: metres from the left end, on the ground there. `n`: number of floors, `fh`: their height, `rail`: a railing round the roof terrace. */
  godhemFront(pens, { wall, plate, n, rail, doors = [], fh = FLOOR }, { L, eaves, foot, ground }) {
    const { paint, plaster, flat, pane } = pens, count = Math.max(1, Math.round(L / 2.9)), step = L / count, w = 1.55;
    plaster(wall); flat(0, L, foot, eaves, 0.02);
    paint(JOINT); for (let k = 1; k < n; k++) flat(0, L, k * fh - 0.13, k * fh - 0.09, 0.028);
    for (let i = 0; i < count; i++) {
      const m = (i + 0.5) * step + (count > 1 ? (i % 2 ? -0.35 : 0.35) : 0), a = m - w / 2, b = m + w / 2;
      for (let k = 0; k < n; k++) {
        const y0 = k * fh + 0.75, y1 = y0 + 1.7;
        if (ground(m / L) > y0 - 0.1 || (y0 < ground(m / L) + 2.6 && doors.some((d) => Math.abs(d - m) < 1.5))) continue;
        paint(plate); flat(a, b, y0 - 0.6, y0, 0.03);
        paint(FRAME); flat(a - 0.03, b + 0.03, y0 - 0.05, y1 + 0.04, 0.06); pane(a + 0.08, b - 0.08, y0 + 0.05, y1 - 0.05, 0.075);
        paint(FRAME); flat(m - 0.06, m + 0.06, y0, y1, 0.09); flat(m, b, y0 + 0.36, y0 + 0.42, 0.09);
      }
    }
    for (const d of doors) { const y = ground(d / L); paint(DOOR); flat(d - 0.75, d + 0.75, y - 0.2, y + 2.35, 0.06); pane(d - 0.1, d + 0.6, y + 0.25, y + 2.2, 0.075); }
    if (rail) railing(pens, 0, L, eaves - 0.1, -0.1);
  },
  /** Towards the rock: open galleries with railings of bars, on every floor that lies above it; a dark door and a wide window to each flat; `lid`: a thin roof of sheet over the uppermost. */
  godhemGalleries(pens, { wall, n, rail, lid }, { L, eaves, foot, ground }) {
    const { paint, plaster, flat, pane, box, quad } = pens, flats = Math.max(1, Math.round(L / 5.2)), step = L / flats, soil = (u) => Math.max(ground(Math.max(0, u - 1) / L), ground(Math.min(L, u + 1) / L));
    plaster(wall); flat(0, L, foot, eaves, 0.02);
    for (let k = 0; k < n; k++) {
      const y = k * FLOOR;
      for (let i = 0; i < flats; i++) {
        const a = i * step;
        if (soil(a + 0.95) < y + 0.4) { paint(DOOR); flat(a + 0.45, a + 1.45, y, y + 2.15, 0.05); }
        if (step < 3.8 || soil(a + 3) > y + 0.8) continue;
        const l = a + 2.2, r = Math.min(a + 4.1, a + step - 0.4);
        paint(FRAME); flat(l - 0.05, r + 0.05, y + 0.85, y + 2.15, 0.05); pane(l + 0.04, r - 0.04, y + 0.94, y + 2.06, 0.065); paint(FRAME); flat((l + r) / 2 - 0.05, (l + r) / 2 + 0.05, y + 0.85, y + 2.15, 0.08);
      }
      if (soil(L / 2) > y - 0.3) continue;
      paint(SLAB); box(0, L, y - 0.2, y, 1.5); railing(pens, 0, L, y, 1.5);
    }
    if (lid) { paint(SHEET); const y = n * FLOOR - 0.35; box(0, L, y - 0.05, y, 1.6); quad([[0, y - 0.12], [L, y - 0.12], [L, y + 0.02], [0, y + 0.02]], 1.62); }
    if (rail) railing(pens, 0, L, eaves - 0.1, -0.1);
  },
  /** The stairs behind glass from the pavement to the roof, in ochre frames, with the entrance in it. */
  godhemStairs({ paint, flat, pane }, { hex }, { L, eaves, ground }) {
    const y0 = ground(0.5), top = eaves - 0.25, columns = 4, rows = Math.round((top - y0) / 1.45), w = (L - 0.3) / columns, h = (top - y0) / rows;
    paint(hex); flat(0, L, y0 - 1, eaves, 0.02);
    for (let i = 0; i < columns; i++) for (let k = 0; k < rows; k++) pane(0.15 + i * w + 0.05, 0.15 + (i + 1) * w - 0.05, y0 + k * h + 0.05, y0 + (k + 1) * h - 0.05, 0.035, '#8a6a3c');
    paint(BRONZE); for (let i = 0; i <= columns; i++) flat(0.15 + i * w - 0.04, 0.15 + i * w + 0.04, y0, top, 0.06);
    for (let k = 1; k * FLOOR < top - y0; k++) flat(0.15, L - 0.15, y0 + k * FLOOR - 0.12, y0 + k * FLOOR, 0.055);
    paint(DOOR); flat(0.15, 0.15 + 2 * w, y0 - 0.1, y0 + 2.6, 0.07); pane(0.15 + w, 0.05 + 2 * w, y0 + 0.1, y0 + 2.1, 0.085);
  },
};
