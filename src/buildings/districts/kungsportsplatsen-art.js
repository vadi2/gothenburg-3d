// Pieces of front read off two photos (docs/reference/moat-bridge-and-vasaplatsen.md): the chequered slope by Kungsportsplatsen, and the windows of the brick house at Parkgatan and Erik Dahlbergsgatan.
export const CHECKS = {
  /** Small checks in `hex` over the steep lower slope of a roof with a `skirt`, whose sheet starts `over` metres out from the wall and 0.2 m under its top, and ends `inset` metres in and `rise` metres up. */
  checks({ t, at: put, nx, ny, paint }, { hex, inset, rise, over, size = 0.5 }, { L, eaves }) {
    const run = inset + over, up = rise + 0.2, m = Math.round(up / size), h = up / m, l = Math.hypot(run, up), n = Math.round((L + 2 * over) / size), w = (L + 2 * over) / n, out = (y) => over + 0.03 - (run * y) / up;
    paint(hex); t.setNormal((nx * up) / l, run / l, (-ny * up) / l);
    for (let k = 0; k < m; k++) for (let i = k % 2; i < n; i += 2) {
      const y0 = k * h, y1 = y0 + h, edge = (run * y1) / up, a = Math.max(i * w, edge) - over, b = Math.min((i + 1) * w, L + 2 * over - edge) - over; if (b - a < 0.1) continue; // the slope runs in at its corners
      for (const [u, y] of [[a, y0], [b, y0], [b, y1], [a, y1]]) put(u, eaves - 0.2 + y, out(y)); t.quad();
    }
  },
  /** On floor `floor` two windows and two make pairs with round tops under one stepped arch of brick, a chequered field with a round pale stone between; `pairs`: the first window of each, from 0; before each a black balcony of bulging iron. */
  paired({ paint, brick, quad, flat, pane, box }, { hex, rings, frame, light, dark, iron, floor, pairs }, { L, eaves, floors, bays }) {
    const g0 = Math.min(4, (eaves / floors) * 1.25), fh = (eaves - g0) / (floors - 1), y = g0 + (floor - 1) * fh, bay = L / bays, N = 12, R = 1.4, S = y + 1.95, sill = y + 0.35, half = 0.52;
    const arc = (m, r, i, up = S) => [m - Math.cos((Math.PI * i) / N) * r, up + Math.sin((Math.PI * i) / N) * r];
    for (const p of pairs) {
      const m = (p + 1) * bay, side = Math.min(bay - 0.05, 2.3);
      brick(hex); flat(m - side, m + side, y + 0.1, y + fh - 0.05, 0.03);
      rings.forEach((col, k) => { brick(col); const a = R + k * 0.2, b = a + 0.2, o = 0.05 + k * 0.035; for (let i = 0; i < N; i++) quad([arc(m, a, i), arc(m, a, i + 1), arc(m, b, i + 1), arc(m, b, i)], o); for (const s of [-1, 1]) flat(Math.min(m + s * a, m + s * b), Math.max(m + s * a, m + s * b), sill, S, o); });
      paint(dark); for (let i = 0; i < N; i++) quad([[m, S], [m, S], arc(m, R, i + 1), arc(m, R, i)], 0.04);
      const c = 0.16; paint(light); for (let i = -8; i < 8; i++) for (let k = 0; k < 9; k++) if ((i + k) % 2 === 0 && Math.hypot(Math.max(Math.abs(i * c), Math.abs((i + 1) * c)), (k + 1) * c) < R) flat(m + i * c, m + (i + 1) * c, S + k * c, S + (k + 1) * c, 0.05);
      for (let i = 0; i < 2 * N; i++) quad([[m, S + 0.92], [m, S + 0.92], arc(m, 0.26, i + 1, S + 0.92), arc(m, 0.26, i, S + 0.92)], 0.065);
      for (const w of [m - 0.68, m + 0.68]) {
        paint(frame); flat(w - half - 0.1, w + half + 0.1, sill, S - 0.05, 0.07); for (let i = 0; i < N; i++) quad([[w, S - 0.05], [w, S - 0.05], arc(w, half + 0.1, i + 1, S - 0.05), arc(w, half + 0.1, i, S - 0.05)], 0.07);
        for (const s of [-1, 1]) pane(w + (s < 0 ? -half : 0.04), w + (s < 0 ? -0.04 : half), sill + 0.6, S - 0.3, 0.085);
        for (const s of [-1, 1]) pane(w + (s < 0 ? -half * 0.8 : 0.04), w + (s < 0 ? -0.04 : half * 0.8), S - 0.2, S + 0.24, 0.085);
        paint(frame); flat(w - half, w + half, (sill + S) / 2 + 0.12, (sill + S) / 2 + 0.17, 0.095);
      }
      // The balcony: a thin floor on brackets, bars that swell out at the foot, a rail.
      const a = m - 1.75, b = m + 1.75, O = 0.85, bars = 24; paint(iron); box(a, b, y + 0.12, y + 0.24, O); for (const u of [a + 0.25, m, b - 0.25]) { box(u - 0.05, u + 0.05, y - 0.25, y + 0.12, 0.6); box(u - 0.04, u + 0.04, y - 0.55, y - 0.25, 0.3); }
      box(a, b, y + 1.12, y + 1.18, O, O - 0.06); for (const [u0, u1] of [[a, a + 0.05], [b - 0.05, b]]) box(u0, u1, y + 1.12, y + 1.18, O); flat(a, b, y + 0.92, y + 0.95, O - 0.01);
      for (let i = 0; i <= bars; i++) { const u = a + ((b - a) * i) / bars; flat(u - 0.018, u + 0.018, y + 0.62, y + 1.12, O - 0.01); flat(u - 0.018, u + 0.018, y + 0.24, y + 0.62, O + 0.1); if (i % 4 === 2) for (let q = 0; q < 8; q++) { const P = (r, j) => [u + Math.cos((Math.PI * j) / 4) * r, y + 0.77 + Math.sin((Math.PI * j) / 4) * r]; quad([P(0.13, q), P(0.13, q + 1), P(0.1, q + 1), P(0.1, q)], O); } }
      for (const u of [a, b]) for (let q = 1; q < 6; q++) box(u - 0.015, u + 0.015, y + 0.24, y + 1.12, (O * q) / 6 + 0.02, (O * q) / 6 - 0.015);
    }
  },
};
