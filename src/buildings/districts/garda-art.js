// The brick fronts of the spinning mill and the old tram hall in Gårda, drawn with the pens of wall-art.js: docs/reference/garda.md, olskroken-gardahallen.md.

const PALE = '#cdb79a', WHITE = '#e2e2dc';

export const GARDA = {
  /** Brick with large windows close together, one about every `every` metres and `w` wide. `rows`: [sill, top] of each row, `lines`: [from, to] of the pale courses between them, all in metres;
   * `attic`: the height of a row of five upright openings over every window, just below the roof; `panels`: [from, to] of a row of four pale upright strips over every window, between two rows. */
  mill({ paint, brick, flat, pane, box }, { wall, every, w, rows, lines, attic, panels }, { L, foot, eaves }) {
    const n = Math.round(L / every), bw = L / n, half = Math.min(w, bw - 0.7) / 2;
    brick(wall); flat(0, L, foot, eaves, 0.02);
    paint(PALE); for (const [y0, y1] of lines) box(0, L, y0, y1, 0.07);
    /** `q` upright slits in a row round `m`. */
    const slits = (m, q, y0, y1, hex) => { paint(hex); for (let i = 0; i < q; i++) { const u = m + (i - (q - 1) / 2) * 0.38; flat(u - 0.1, u + 0.1, y0, y1, 0.035); } };
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * bw, a = m - half, b = m + half;
      for (const [y0, y1] of rows) {
        paint(WHITE); flat(a - 0.09, b + 0.09, y0 - 0.12, y1 + 0.09, 0.04); pane(a, b, y0, y1, 0.055);
        paint(WHITE); flat(m - 0.06, m + 0.06, y0, y1, 0.07);
        if (y1 - y0 > 1.5) { const y = y1 - (y1 - y0) * 0.3; flat(a, b, y - 0.05, y + 0.05, 0.07); }
      }
      if (panels) slits(m, 4, ...panels, PALE);
      if (attic) slits(m, 5, attic, attic + 0.65, '#33302f');
    }
  },
  /** An end of the tram hall: eight gates of pale boards between pink piers, and over them a wall that rises in steps to its middle. `end`: the river's corner is where the wall ends, not where it begins. */
  tramGates({ t, at, nx, ny, paint, brick, flat, box }, { wall, end }, { L, foot, eaves }) {
    const W = 3.9, H = 4.6, steps = 5, back = -0.4;
    const span = (s, w) => (end ? [L - s - w, L - s] : [s, s + w]); // `w` metres of the wall, `s` metres from the river's corner
    brick(wall); flat(0, L, foot, eaves, 0.02);
    const wide = L / (2 * steps + 1);
    for (let i = 0; i <= 2 * steps; i++) {
      const a = i * wide, b = a + wide, y = eaves + 0.35 + 0.42 * Math.min(i, 2 * steps - i);
      brick(wall); box(a, b, eaves, y, 0.02, back);
      t.setNormal(-nx, 0, ny); for (const [u, h] of [[b, eaves - 0.4], [a, eaves - 0.4], [a, y], [b, y]]) at(u, h, back, u, h, L, eaves); t.quad(); // seen from the roof
      paint('#55534f'); box(a - 0.05, b + 0.05, y, y + 0.12, 0.09, back - 0.06);
    }
    paint('#9c6250'); box(0, L, H + 0.95, H + 1.1, 0.09); box(0, L, H + 1.2, H + 1.3, 0.13);
    for (let i = 0, s = 1.6; i < 8; i++) {
      const [a, b] = span(s, W), m = (a + b) / 2, pier = i % 2 ? 0.8 : 0.4;
      paint('#adaca1'); flat(a, b, foot, H, 0.03);
      paint('#959489'); for (let k = 1; k < 10; k++) if (k !== 5) flat(a + (k * W) / 10 - 0.012, a + (k * W) / 10 + 0.012, foot, H, 0.035);
      paint('#4c4a45'); flat(m - 0.025, m + 0.025, foot, H, 0.04); flat(a, b, H - 0.05, H, 0.04);
      paint('#2b2a29'); for (const y of [0.7, 2.3, 3.9]) for (const [u, v] of [[a, a + 0.22], [b - 0.22, b]]) flat(u, v, y, y + 0.09, 0.045);
      paint('#dcdad2'); box(m - 0.18, m + 0.18, H + 0.4, H + 0.76, 0.06); // its number, left blank
      if (!i) { const [c, d] = span(s + 0.3, 0.85); paint('#4c4a45'); for (const [u, v, y0, y1] of [[c, c + 0.03, foot, 2], [d - 0.03, d, foot, 2], [c, d, 1.97, 2]]) flat(u, v, y0, y1, 0.045); } // a door for people in the first
      s += W;
      if (i < 7) {
        const [c, d] = span(s, pier), q = (c + d) / 2;
        paint('#bd8a7b'); box(c, d, foot, H + 0.12, 0.09);
        paint('#5a3a2c'); box(q - 0.09, q + 0.09, foot, 1, 1.3, 1.12); // the post that keeps trams off it
        s += pier;
      }
    }
  },
  /** The tram hall's long sides: a tall narrow window between every two flat piers, courses that step out under the roof, a foot of pale stone. `every`: metres from pier to pier. */
  tramSide({ paint, brick, flat, pane, box }, { wall, every }, { L, foot, eaves, ground }) {
    const n = Math.round(L / every), bw = L / n, stone = ground(0.5) + 0.6, y0 = stone + 1.4, y1 = 5.4; // the ground is lower at the river than at the houses
    brick(wall); flat(0, L, foot, eaves, 0.02);
    for (let i = 0; i <= n; i++) { brick(wall); box(Math.max(0, i * bw - 0.36), Math.min(L, i * bw + 0.36), stone, eaves - 0.5, 0.16); }
    for (const [a, b, out] of [[0.5, 0.36, 0.17], [0.36, 0.22, 0.25], [0.22, 0.08, 0.33]]) { brick(wall); box(0, L, eaves - a, eaves - b, out); }
    paint('#3b3e41'); box(0, L, eaves - 0.08, eaves + 0.06, 0.42);
    paint('#aaa493'); box(0, L, foot, stone, 0.2);
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * bw, a = m - 0.5, b = m + 0.5;
      paint('#c9bea3'); flat(a - 0.07, b + 0.07, y0 - 0.07, y1 + 0.07, 0.03); pane(a, b, y0, y1, 0.04);
      paint('#c9bea3'); for (const u of [m - 0.17, m + 0.17]) flat(u - 0.02, u + 0.02, y0, y1, 0.05);
      for (let k = 1; k < 7; k++) { const y = y0 + ((y1 - y0) * k) / 7, h = k === 4 ? 0.05 : 0.02; flat(a, b, y - h, y + h, 0.05); }
      paint('#aaa493'); box(a - 0.15, b + 0.15, y0 - 0.2, y0 - 0.07, 0.12);
      if (i % 2) { const u = i * bw; paint('#d3d0c6'); box(u - 0.06, u + 0.06, foot, eaves - 0.3, 0.3, 0.16); }
    }
  },
};
