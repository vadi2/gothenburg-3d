// Pieces of front for Stora Nygatan, drawn with the pens of wall-art.js: slender turrets, a raised middle under a low gable, dormers on one side of a roof, a carved row under the eaves, a doorway.
export const MOAT = {
  /** Slender white turrets up the wall and on above the roof, each under a small cap: `at`: middles, `w` wide, up to `top` metres, from the ground or `from` metres. */
  turrets({ t, at: put, nx, ny, paint, box }, { hex, sheet, at, w, top, from }, { foot, eaves, L }) {
    for (const u of at) {
      const m = Math.min(L - w / 2, Math.max(w / 2, u < 0 ? L + u : u)), a = m - w / 2, b = m + w / 2, D = 0.22, back = D - w;
      paint(hex); box(a, b, from ?? foot, eaves - 0.4, D); box(a, b, eaves - 0.4, top, D, back); box(a - 0.14, b + 0.14, top, top + 0.22, D + 0.14, back - 0.14); box(a - 0.08, b + 0.08, top - 0.9, top - 0.75, D + 0.08, back - 0.08);
      t.setNormal(-nx, 0, ny); for (const [c, d, y0, y1, o] of [[a, b, eaves - 0.4, top, back], [a - 0.14, b + 0.14, top, top + 0.22, back - 0.14]]) { put(d, y0, o); put(c, y0, o); put(c, y1, o); put(d, y1, o); t.quad(); }
      paint(sheet); const y = top + 0.22, q = [[a - 0.2, D + 0.2], [b + 0.2, D + 0.2], [b + 0.2, back - 0.2], [a - 0.2, back - 0.2]], c = D - w / 2;
      for (let i = 0; i < 4; i++) {
        const [u0, o0] = q[i], [u1, o1] = q[(i + 1) % 4], along = [0, 1, 0, -1][i], off = [1, 0, -1, 0][i];
        t.setNormal(ny * -along * 0.6 + nx * off * 0.6, 0.8, -(nx * along * 0.6 + ny * off * 0.6)); put(u0, y, o0); put(u1, y, o1); put(m, y + 0.55, c); put(m, y + 0.55, c); t.quad();
      }
    }
  },
  /** The middle of the front goes up one low storey more, with `n` windows, under a gable: `w` wide, `up` to the foot of the gable, `rise` from there to its tip, `deep` back over the roof; `m`: its middle, if not that of the wall, `laid`: in brick;
   * `eye`: [width, height, 1 for an oval] of one window up in the gable, `timber`: colour of its half-timbering. */
  raised({ t, at: put, ux, uy, paint, brick, flat, pane, box, quad, back }, { hex, trim, frame, sheet, w, up, rise, n, deep, m: mid, laid, eye, timber }, { L, eaves }) {
    const m = mid ?? L / 2, a = m - w / 2, b = m + w / 2, y = eaves + up, tip = y + rise, O = 0.3, len = Math.hypot(w / 2, rise), s = rise / len, c = w / 2 / len;
    (laid ? brick : paint)(hex); box(a, b, eaves - 0.5, y, 0.1, -deep); quad([[a, y], [b, y], [m, tip], [m, tip]], 0.1);
    back([[b, eaves], [a, eaves], [a, y], [b, y]], -deep); back([[b, y], [a, y], [m, tip], [m, tip]], -deep);
    paint(trim); box(a - 0.1, b + 0.1, y - 0.12, y + 0.12, 0.32, 0.1);
    for (let i = 0; i < n; i++) { const u = m + ((i + 0.5) / n - 0.5) * w * 0.72, k = 0.36; paint(frame); flat(u - k - 0.07, u + k + 0.07, eaves + 0.35, y - 0.4, 0.12); pane(u - k, u + k, eaves + 0.42, y - 0.47, 0.135); }
    if (timber) {
      paint(timber); flat(a, b, y + 0.12, y + 0.3, 0.12);
      for (let u = a + 0.9; u < b - 0.8; u += 0.9) { const top = y + rise * (1 - Math.abs(u - m) / (w / 2)) - 0.1; flat(u - 0.07, u + 0.07, y + 0.12, top, 0.12); }
      flat(m - w / 4, m + w / 4, y + rise * 0.42, y + rise * 0.42 + 0.14, 0.12);
    }
    if (eye) {
      const [ew, eh, round] = eye, c0 = y + rise * 0.36, disc = (k, out) => { const P = (i) => [m - Math.cos((Math.PI * i) / 8) * (ew / 2 + k), Math.sin((Math.PI * i) / 8) * (eh / 2 + k)]; for (let i = 0; i < 8; i++) { const [p, g] = P(i), [q, h] = P(i + 1); quad([[p, c0 - g], [q, c0 - h], [q, c0 + h], [p, c0 + g]], out); } };
      paint(frame);
      if (round) { disc(0.1, 0.14); paint('#3a4144'); disc(0, 0.155); paint(frame); flat(m - 0.03, m + 0.03, c0 - eh / 2, c0 + eh / 2, 0.165); } else { flat(m - ew / 2 - 0.08, m + ew / 2 + 0.08, c0 - eh / 2 - 0.08, c0 + eh / 2 + 0.08, 0.14); pane(m - ew / 2, m + ew / 2, c0 - eh / 2, c0 + eh / 2, 0.155); }
    }
    for (const e of [-1, 1]) {
      const u = m + (e * (w / 2 + 0.25)), low = y - (0.25 * rise) / (w / 2);
      paint(sheet); t.setNormal(ux * e * s, c, -uy * e * s); const p = [[u, low + 0.18, O], [m, tip + 0.18, O], [m, tip + 0.18, -deep], [u, low + 0.18, -deep]]; for (const [x, v, o] of e > 0 ? p.reverse() : p) put(x, v, o); t.quad();
      paint(trim); t.setNormal(-ux * e * s, -c, uy * e * s); for (const [x, v, o] of [...p].reverse()) put(x, v - 0.02, o); t.quad(); // and its underside, where it hangs over
      paint(trim); const q = [[u, low - 0.1], [m, tip - 0.1], [m, tip + 0.18], [u, low + 0.18]]; quad(e < 0 ? q : q.reverse(), O);
    }
  },
  /** Dormers of sheet on the slope above this wall only, one every `every` metres, `back` metres in and `deep` metres long, until the slope closes them; `less`: how many are missing at the left end and at the right, where a hipped roof is too low for them; `skip`: which of the others, counted from 0, where a gable stands; `arch`: a round top so high, laid in four steps. */
  lucarnes({ paint, pane, box }, { hex, every, w, h, back, y, deep = 2.4, less: [first, last] = [0, 0], skip = [], arch }, { L, eaves }) {
    const n = Math.round(L / every);
    for (let i = first; i < n - last; i++) if (!skip.includes(i)) { const m = ((i + 0.5) * L) / n, y0 = eaves + y; paint(hex); box(m - w / 2, m + w / 2, y0, y0 + h, -back, -back - deep); if (arch) for (let k = 0; k < 4; k++) { const r = (w / 2 + 0.1) * Math.sqrt(1 - ((k + 0.5) / 4) ** 2); box(m - r, m + r, y0 + h + (arch * k) / 4, y0 + h + (arch * (k + 1)) / 4, -back + 0.12, -back - deep - 0.2); } else box(m - w / 2 - 0.1, m + w / 2 + 0.1, y0 + h, y0 + h + 0.1, -back + 0.12, -back - deep - 0.2); pane(m - w / 2 + 0.16, m + w / 2 - 0.16, y0 + 0.3, y0 + h - 0.16, -back + 0.015); }
  },
  /** A row of small brackets under a dark cornice, below the eaves or `top` metres up. */
  brackets({ paint, box }, { hex, dark, every, h, top }, { L, eaves: under }) {
    const n = Math.round(L / every), eaves = top ?? under;
    paint(hex); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n; box(u - 0.11, u + 0.11, eaves - 0.3 - h, eaves - 0.3, 0.3); }
    paint(dark); box(0, L, eaves - 0.3, eaves, 0.45);
  },
  /** A doorway from the pavement up to `h` metres above the base of the house: two leaves of wood in stone, `gabled` under a low gable; `m`: middle, from the end of the wall if below 0, else the middle of the wall. */
  doorway({ paint, flat, box, quad }, { hex, stone, w, h, m, gabled }, { L, foot }) {
    const u = m ? (m < 0 ? L + m : m) : L / 2, a = u - w / 2, b = u + w / 2, y = h + 0.3;
    paint(stone); for (const [c, d] of [[a - 0.35, a], [b, b + 0.35]]) box(c, d, foot, h, 0.22); box(a - 0.45, b + 0.45, h, y, 0.3);
    if (gabled) { quad([[a - 0.5, y], [b + 0.5, y], [u, y + 0.75], [u, y + 0.75]], 0.24); }
    paint(hex); flat(a, b, foot, h, 0.1); paint('#1d1a18'); flat(u - 0.02, u + 0.02, foot, h - 0.6, 0.11); flat(a + 0.12, b - 0.12, h - 0.55, h - 0.12, 0.11);
  },
};
