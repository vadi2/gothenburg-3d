// The fronts of the park hotel on Avenyn, for wall-art.js. What was seen: docs/reference/landmarks-compared.md; the columns on the long wall are counted in the city's aerial photo of 2025, which leans.
const SASH = '#c9ccca', STONE = '#c8c1b0', DARK = '#1f2224', FOOT = '#4a4844';

export const AVENYN = {
  /**
   * A white wall of the slab. `cols`: middles of its columns of windows in metres, or `every` so many; `w`, `h`: size of a window of two panes; `strips`: [middle, width] of dark glass from the first floor to the top;
   * `top`: { n, w }, windows as wide as this side by side on the top floor, `open`: which of them are loggias; `rail`: floors from this one up have a grey railing before the window; `from`: first floor with windows.
   */
  parkWall({ paint, plaster, flat, pane, box }, { wall, cols, every, w, h, panes = 2, from = 1, strips = [], top, rail, ends = 0 }, { L, eaves }) {
    const N = 11, fh = eaves / N, last = top ? N - 1 : N, n = every ? Math.round((L - 2 * ends) / every) : 0;
    const at = cols ?? Array.from({ length: n }, (_, i) => ends + ((i + 0.5) * (L - 2 * ends)) / n);
    const opening = (u, y, w, h, panes) => {
      paint(SASH); flat(u - w / 2 - 0.07, u + w / 2 + 0.07, y - 0.07, y + h + 0.07, 0.04); pane(u - w / 2, u + w / 2, y, y + h, 0.055);
      paint(SASH); for (let q = 1; q < panes; q++) { const m = u - w / 2 + (w * q) / panes; flat(m - 0.035, m + 0.035, y, y + h, 0.07); }
    };
    plaster(wall); flat(0, L, -0.4, eaves, 0.02);
    for (const m of at) for (let k = from; k < last; k++) {
      const y = k * fh + (rail ? 0.35 : 0.95); opening(m, y, w, h, panes);
      if (rail) { paint('#8c9296'); box(m - w / 2 - 0.1, m + w / 2 + 0.1, y - 0.2, y - 0.08, 0.35); for (let u = m - w / 2 - 0.08; u <= m + w / 2 + 0.1; u += 0.32) flat(u - 0.02, u + 0.02, y - 0.1, y + 0.85, 0.34); flat(m - w / 2 - 0.1, m + w / 2 + 0.1, y + 0.82, y + 0.9, 0.345); }
    }
    for (const [m, wide] of strips) { pane(m - wide / 2, m + wide / 2, fh, eaves - 0.5, 0.05, '#2c3336'); paint(SASH); for (let k = 1; k < N; k++) flat(m - wide / 2, m + wide / 2, k * fh - 0.12, k * fh + 0.12, 0.06); for (const u of [m - wide / 6, m + wide / 6]) flat(u - 0.03, u + 0.03, fh, eaves - 0.5, 0.065); }
    if (!top) return;
    const y = (N - 1) * fh, bw = L / top.n;
    paint('#cfccc6'); flat(0, L, y - 0.03, y + 0.05, 0.03);
    for (let i = 0; i < top.n; i++) {
      const u = (i + 0.5) * bw, wide = bw - top.pier;
      if (!top.open?.includes(i)) { opening(u, y + 0.75, wide, 1.6, 2); continue; }
      paint('#4a4f52'); flat(u - wide / 2, u + wide / 2, y + 0.3, y + 2.4, 0.045); paint(SASH); for (let v = -wide / 2; v <= wide / 2 + 0.01; v += wide / 8) flat(u + v - 0.02, u + v + 0.02, y + 0.3, y + 1.25, 0.06); flat(u - wide / 2, u + wide / 2, y + 1.22, y + 1.3, 0.065);
    }
  },
  /** The brick front over the shops: two rows of windows in frames of pale stone, a blank panel of it under those of the upper row, round awnings, and a course of upright bricks under the edge. `cloth`: colour of the awnings, only towards `street`: over all of the lower row and over two in three above. Below `low` dark plaster with plain windows, behind shops and the restaurant's glass. A wall that looks the other way stands against the wing behind and stays bare. */
  parkBrick({ t, at, ux, uy, nx, ny, paint, brick, plaster, flat, pane }, { wall, cloth, every, low, street }, { L, eaves, ground }) {
    const sunny = nx * street[0] + ny * street[1], soil = Math.min(ground(0.02), ground(0.98)), fields = Math.max(1, Math.round(L / 3.3));
    plaster(FOOT); flat(0, L, soil - 0.5, low, 0.02);
    if (L > 2.5) for (let i = 0; i < fields; i++) { const u = ((i + 0.5) * L) / fields, y = ground(u / L) + 0.7; paint('#4a4d4d'); flat(u - 0.86, u + 0.86, y - 0.06, y + 2.16, 0.03); for (const q of [-0.4, 0.4]) pane(u + q - 0.37, u + q + 0.37, y, y + 2.1, 0.04, '#4b5150'); }
    brick(wall); flat(0, L, low, eaves, 0.02); paint('#8d7658'); flat(0, L, eaves - 0.34, eaves - 0.06, 0.03);
    const n = Math.max(1, Math.round(L / every)), bw = L / n, rise = (eaves - low) / 2, w = 1.25, h = 1.5, R = 0.82, H = 0.72;
    if (bw < 1.9 || sunny < -0.9) return;
    for (let i = 0; i < n; i++) for (const k of [0, 1]) {
      const u = (i + 0.5) * bw, y = low + k * rise + (k ? 0.95 : 0.8), foot = k ? y - 1.05 : y;
      paint(STONE); flat(u - w / 2 - 0.16, u + w / 2 + 0.16, foot - 0.14, y + h + 0.14, 0.05); pane(u - w / 2, u + w / 2, y, y + h, 0.065);
      if (k) { paint('#b9b2a1'); flat(u - w / 2, u + w / 2, foot, y - 0.14, 0.06); }
      paint(DARK); flat(u - 0.03, u + 0.03, y, y + h, 0.075);
      if (sunny < 0.9 || (k && i % 3 === 1)) continue;
      const spot = (i, j) => { const a = (i / 6) * Math.PI, e = (j / 2) * Math.PI / 2, s = Math.cos(a) * Math.cos(e), o = Math.sin(a) * Math.cos(e); t.setNormal(ux * s + nx * o, Math.sin(e), -(uy * s + ny * o)); at(u + s * R, y + h - 0.45 + Math.sin(e) * H, 0.08 + o * R); };
      paint(cloth);
      for (let a = 0; a < 6; a++) for (let e = 0; e < 2; e++) for (const ring of [[[a, e], [a + 1, e], [a + 1, e + 1], [a, e + 1]], [[a + 1, e], [a, e], [a, e + 1], [a + 1, e + 1]]]) { const v = t.nv; for (const p of e ? ring.slice(0, 3) : ring) spot(...p); if (e) t.tri(v, v + 1, v + 2); else t.quad(); } // the upper ring ends in a point
    }
  },
  /** One long awning over a restaurant's front of dark glass, from `a` to `b` metres, and a canopy with a curved front on dark posts before the hotel's door, `door` metres along. */
  parkAwning({ t, at, nx, ny, paint, flat, pane, box }, { a, b, door, hex }, { L, ground }) {
    paint(hex); const out = 1.45, y0 = Math.max(ground(a / L), ground(b / L)) + 2.8, y1 = y0 + 0.5; // clear of heads where the street lies highest
    t.setNormal(nx * 0.3, 0.95, -ny * 0.3); at(a, y0, out); at(b, y0, out); at(b, y1, 0.06); at(a, y1, 0.06); t.quad();
    t.setNormal(0, -1, 0); at(b, y0, out); at(a, y0, out); at(a, y1 - 0.02, 0.06); at(b, y1 - 0.02, 0.06); t.quad(); flat(a, b, y0 - 0.22, y0, out);
    // dark glass from the pavement up, a door in every fourth field
    const top = y0 + 0.1, bays = Math.round((b - a) / 2.8), step = (b - a) / bays;
    for (let i = 0; i < bays; i++) {
      const u = a + i * step, low = Math.max(ground(u / L), ground((u + step) / L)), foot = low + (i % 4 === 2 ? 0.05 : 0.5);
      paint(DARK); flat(u, u + step, low - 0.7, y1, 0.05); pane(u + 0.12, u + step - 0.12, foot, top, 0.06, '#4b5150');
      paint('#3a3c3c'); for (const q of i % 4 === 2 ? [0.33, 0.67] : [0.5]) flat(u + step * q - 0.035, u + step * q + 0.035, foot, top, 0.075); flat(u + 0.12, u + step - 0.12, top - 0.75, top - 0.69, 0.075);
    }
    const [m, wide] = door, n = 8, edge = (i) => { const s = (i / n) * 2 - 1; return [m + (s * wide) / 2, 1.5 + 1.3 * (1 - s * s)]; }, lo = ground(m / L) + 3.2, hi = lo + 0.35;
    for (let i = 0; i < n; i++) {
      const [u0, o0] = edge(i), [u1, o1] = edge(i + 1);
      paint('#d9d6cc'); t.setNormal(nx, 0, -ny); at(u0, lo, o0); at(u1, lo, o1); at(u1, hi, o1); at(u0, hi, o0); t.quad();
      paint('#8f9290'); t.setNormal(0, 1, 0); at(u0, hi, o0); at(u1, hi, o1); at(u1, hi, 0.03); at(u0, hi, 0.03); t.quad();
      t.setNormal(0, -1, 0); at(u1, lo, o1); at(u0, lo, o0); at(u0, lo, 0.03); at(u1, lo, 0.03); t.quad();
    }
    { const y = ground(m / L), w = wide * 0.36; paint(DARK); flat(m - w - 0.15, m + w + 0.15, y - 0.7, lo, 0.05); for (let i = 0; i < 4; i++) pane(m - w + (i * w) / 2 + 0.06, m - w + ((i + 1) * w) / 2 - 0.06, y + 0.08, lo - 0.15, 0.06, '#5a5f5c'); } // glass doors
    paint('#d9d6cc'); box(m - wide / 2, m - wide / 2 + 0.05, lo, hi, 1.5); box(m + wide / 2 - 0.05, m + wide / 2, lo, hi, 1.5);
    paint(DARK); for (const i of [1, 3, 5, 7]) { const [u, o] = edge(i); box(u - 0.06, u + 0.06, ground(u / L) - 0.3, lo, o - 0.12, o - 0.24); t.setNormal(-nx, 0, ny); at(u + 0.06, ground(u / L) - 0.3, o - 0.24); at(u - 0.06, ground(u / L) - 0.3, o - 0.24); at(u - 0.06, lo, o - 0.24); at(u + 0.06, lo, o - 0.24); t.quad(); }
  },
};
