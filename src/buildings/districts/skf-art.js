// The fronts of SKF's old factory on Artillerigatan, drawn with the pens of wall-art.js: docs/reference/gamlestaden.md.
export const SKF = {
  /** Brick with windows in pairs between piers, `every` metres a pair: a tall ground floor of small panes under a cornice, then `rows` floors with a pattern of pale brick below the windows of all but the first.
   * `up`: raised pieces of the edge of the roof, [from, to, height] in metres from the wall's left end, seen from the street; `clock`: [middle, height, radius, half the width of the strip of wall under it]; `sash`: colour of the closed upper part of the windows. */
  works({ t, at, ux, uy, nx, ny, paint, brick, flat, quad, pane, box }, { wall, pale = '#cdbfa2', every = 3.1, rows, up = [], clock, sash, frame = '#d3c8b2' }, { L, foot, eaves }) {
    const n = Math.max(1, Math.round(L / every)), bw = L / n, band = 4.9, fh = (eaves - 0.8 - band) / rows, w = bw * 0.36, stone = '#8d877c';
    brick(wall); flat(0, L, foot, eaves, 0.02);
    paint(stone); flat(0, L, foot, 0.4, 0.05);
    for (let i = 0; i < n; i++) for (const m of [(i + 0.29) * bw, (i + 0.71) * bw]) {
      const a = m - w / 2, b = m + w / 2;
      paint(frame); flat(a - 0.08, b + 0.08, 0.8, 4.05, 0.04); pane(a, b, 0.88, 3.97, 0.055);
      paint(frame); for (const q of [1 / 3, 2 / 3]) flat(a + (b - a) * q - 0.025, a + (b - a) * q + 0.025, 0.88, 3.97, 0.07); for (let q = 1; q < 6; q++) flat(a, b, 0.88 + q * 0.515 - 0.02, 0.88 + q * 0.515 + 0.02, 0.07);
      for (let k = 0; k < rows; k++) {
        const y0 = band + k * fh + 1.2, y1 = band + (k + 1) * fh - 0.15, y = y1 - (y1 - y0) * 0.38;
        paint(frame); flat(a - 0.07, b + 0.07, y0 - 0.07, y1 + 0.07, 0.04); pane(a, b, y0, sash ? y : y1, 0.055);
        if (sash) { paint(sash); flat(a, b, y, y1, 0.055); }
        paint(frame); flat(a, b, y - 0.03, y + 0.03, 0.07);
      }
    }
    for (let i = 0; i < n; i++) for (let k = 1; k < rows; k++) { // upright bricks with rounded tops over a row of low ones
      const a = (i + 0.1) * bw, b = (i + 0.9) * bw, y = band + k * fh, N = 9;
      paint(pale); flat(a, b, y + 0.12, y + 1, 0.03);
      paint(wall); flat(a, b, y + 0.36, y + 0.45, 0.04); for (let q = 1; q < N; q++) { const u = a + ((b - a) * q) / N; flat(u - 0.045, u + 0.045, y + 0.12, y + 1, 0.04); }
    }
    brick(wall);
    for (let i = 0; i <= n; i++) box(Math.max(0, i * bw - 0.2), Math.min(L, i * bw + 0.2), band, eaves - 0.55, 0.14);
    box(0, L, 4.25, 4.75, 0.12); box(0, L, eaves - 0.55, eaves + 0.06, 0.24);
    paint(stone); box(0, L, 4.75, band, 0.3);
    paint(pale); for (let i = 1; i < n; i++) flat(i * bw - 0.09, i * bw + 0.09, eaves - 1.25, eaves - 0.75, 0.15);
    /** A piece of wall that stands up over the edge of the roof, with its back. */
    const raise = (a, b, y0, y1, out = 0.24, back = -0.3) => { brick(wall); box(a, b, y0, y1, out, back); t.setNormal(-nx, 0, ny); at(b, y0, back, b, y0, L, eaves); at(a, y0, back, a, y0, L, eaves); at(a, y1, back, a, y1, L, eaves); at(b, y1, back, b, y1, L, eaves); t.quad(); };
    for (const [a, to, h] of up) {
      const b = Math.min(to, L);
      raise(a, b, eaves, eaves + h);
      paint(stone); box(a - 0.06, b + 0.06, eaves + h, eaves + h + 0.1, 0.32, -0.36);
      for (const m of [a + 0.3, b - 0.3]) raise(m - 0.3, m + 0.3, eaves, eaves + h + 0.55, 0.3, -0.36);
    }
    if (clock) { // the front of the tower goes on down the wall
      const [m, y, r, half] = clock;
      brick(wall); for (const s of [-1, 1]) box(m + s * (half - 0.35) - 0.35, m + s * (half - 0.35) + 0.35, band, y + r + 1.6, 0.34);
      const disc = (q, out) => { for (let i = 0; i < 8; i++) { const p = (k) => [m + Math.cos((k * Math.PI) / 8) * q, y + Math.sin((k * Math.PI) / 8) * q]; quad([p(16 - i), p(15 - i), p(i + 1), p(i)].reverse(), out); } };
      paint(pale); disc(r + 0.25, 0.12); paint('#ece8da'); disc(r, 0.14); paint('#2c2a28');
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, c = Math.cos(a), s = Math.sin(a), d = 0.05; quad([[m + c * r * 0.78 + s * d, y + s * r * 0.78 - c * d], [m + c * r * 0.94 + s * d, y + s * r * 0.94 - c * d], [m + c * r * 0.94 - s * d, y + s * r * 0.94 + c * d], [m + c * r * 0.78 - s * d, y + s * r * 0.78 + c * d]], 0.155); }
      for (const [a, l, d] of [[2.62, 0.5, 0.07], [1.05, 0.74, 0.05]]) { const c = Math.cos(a) * r, s = Math.sin(a) * r; quad([[m + s * d, y - c * d], [m + c * l + s * d, y + s * l - c * d], [m + c * l - s * d, y + s * l + c * d], [m - s * d, y + c * d]], 0.165); }
    }
  },
  /** Upright stripes over the whole height, `w` wide, one every `every` metres. */
  stripes({ paint, box }, { hex, every, w }, { L, eaves, foot }) {
    const n = Math.max(1, Math.round(L / every));
    paint(hex); for (let i = 0; i <= n; i++) box(Math.max(0, (i * L) / n - w / 2), Math.min(L, (i * L) / n + w / 2), foot, eaves, 0.16);
  },
};
