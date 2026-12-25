// Bay windows for Bagaregården, drawn with the pens of wall-art.js.
export const BAGAREGARDEN = {
  /** Bays with slanting sides over all floors but the lowest, one over the window nearest to each of the `spots` ([metres east, metres north]) that lie on this wall, `w` wide at the wall. */
  bays({ t, at, ux, uy, nx, ny, paint, pane, flat }, { spots, w, hex, roof }, wall) {
    const { ax, ay, L, eaves, floors, bays: n } = wall, storey = eaves / floors, D = 0.85, foot = storey + 0.35, top = eaves - 0.12;
    for (const [x, y] of spots) {
      const s = (x - ax) * ux + (y - ay) * uy;
      if (Math.abs((x - ax) * nx + (y - ay) * ny) > 1.5 || s < 0 || s > L) continue;
      const m = ((Math.floor((s / L) * n) + 0.5) * L) / n; // the middle of a window
      const a = m - w / 2, b = m + w / 2, a1 = a + 0.6, b1 = b - 0.6, plan = [[a, 0], [a1, D], [b1, D], [b, 0]], len = Math.hypot(0.6, D);
      for (let i = 0; i < 3; i++) {
        const [u0, o0] = plan[i], [u1, o1] = plan[i + 1], slant = i - 1, off = slant ? 0.6 / len : 1, side = (slant * D) / len;
        const face = (from, to, y0, y1, out) => { t.setNormal(nx * off + ux * side, 0, -(ny * off + uy * side)); for (const [k, y] of [[from, y0], [to, y0], [to, y1], [from, y1]]) at(u0 + (u1 - u0) * k + side * out, y, o0 + (o1 - o0) * k + off * out); t.quad(); };
        paint(hex); face(0, 1, foot, top, 0);
        t.setNormal(0, -1, 0); for (const [u, o] of [[u1, o1], [u0, o0], [m, 0], [m, 0]]) at(u, foot, o); t.quad();
        paint(roof); t.setNormal(0, 1, 0); for (const [u, o] of [[u0, o0], [u1, o1], [m, 0], [m, 0]]) at(u, top, o); t.quad();
        for (let k = 1; k < floors; k++) {
          const y0 = k * storey + 0.95, y1 = y0 + 1.45, e = slant ? 0.2 : 0.1;
          paint('#ece8dc'); face(e - 0.05, 1.05 - e, y0 - 0.09, y1 + 0.09, 0.02);
          if (slant) { paint('#4c565a'); face(e + 0.03, 0.97 - e, y0, y1, 0.035); } else { pane(a1 + (b1 - a1) * e, b1 - (b1 - a1) * e, y0, y1, D + 0.035); paint('#ece8dc'); flat(m - 0.05, m + 0.05, y0, y1, D + 0.05); }
        }
      }
    }
  },
};
