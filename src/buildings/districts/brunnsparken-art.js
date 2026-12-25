// Two pieces of wall that say where one is: the dark clock tower on the tiled block at Brunnsparken, and the black round corner where Drottninggatan meets Östra Larmgatan.
// Read off photos 3 (p. 35) and 3b (p. 29) of [sydostra-city-report], the places off the city's base map and aerial photo of 2025: docs/reference/stora-nygatan-ostra-hamngatan.md.
const DARK = '#312d2b', LIT = '#c9ccca';
const FRONT = 2.3, BACK = -1.1; // m before the wall, and over the roof behind it
// Its side, from the wall outwards: [metres out, height]. A foot cut off at a slant, a straight shaft, a head that reaches in over the roof and ends in a curve.
const SIDE = (eaves) => [[[0, 5.8], [1.35, 5.8], [FRONT, 7.2], [0, 7.2]], [[0, 7.2], [FRONT, 7.2], [FRONT, eaves - 0.4], [0, eaves - 0.4]], [[BACK, eaves - 0.4], [FRONT, eaves - 0.4], [FRONT, 24], [BACK, 24]],
  [[BACK, 24], [FRONT, 24], [FRONT, 25.7], [0.1, 25.7]], [[0.1, 25.7], [FRONT, 25.7], [FRONT, 27.2], [1.3, 26.7]]];
const EDGE = [[FRONT, 27.2], [1.3, 26.7], [0.1, 25.7], [BACK, 24]]; // along the top, from the front inwards

export const BRUNNSPARKEN = {
  /** The clock tower: its middle `from` metres before the wall's right end, `wide` metres along the wall. */
  clocktower({ t, at, ux, uy, nx, ny, paint }, { from, wide }, { L, eaves }) {
    const a = L - from - wide / 2, b = a + wide;
    for (const [u, s] of [[a, -1], [b, 1]]) {
      const face = (points, d = 0) => { t.setNormal(ux * s, 0, -uy * s); for (const [o, y] of s < 0 ? points : [...points].reverse()) at(u + s * d, y, o); t.quad(); };
      paint(DARK); for (const q of SIDE(eaves)) face(q);
      paint(LIT); for (const y of [9.7, 12.9, 16.1]) for (let i = 0; i < 4; i++) { const o = 0.36 + i * 0.46; face([[o, y], [o + 0.17, y], [o + 0.17, y + 1.6], [o, y + 1.6]], 0.03); }
      // The dial: a white disc with its hands at ten to two, half of twelve and the quarters marked.
      const disc = (r, hex, d) => { paint(hex); for (let k = 0; k < 8; k++) { const p = (i) => { const w = (i * Math.PI) / 8; return [1.2 + r * Math.cos(w), 21.8 + r * Math.sin(w)]; }; face([[1.2, 21.8], p(2 * k), p(2 * k + 1), p(2 * k + 2)], d); } };
      const hand = (hex, turn, r0, r1, w, d) => { const c = Math.cos(turn), n = Math.sin(turn), p = (r, q) => [1.2 + s * (n * r + c * q), 21.8 + c * r - n * q]; paint(hex); face((s > 0 ? [p(r0, -w), p(r0, w), p(r1, w), p(r1, -w)] : [p(r0, w), p(r0, -w), p(r1, -w), p(r1, w)]), d); };
      disc(1.16, '#6d6a66', 0.04); disc(1.05, '#e9e8e3', 0.06);
      for (let k = 0; k < 12; k++) hand('#2b2a29', (k * Math.PI) / 6, k % 3 ? 0.88 : 0.76, 0.98, 0.03, 0.08);
      hand('#1f1e1e', (-55 * Math.PI) / 180, -0.12, 0.55, 0.055, 0.1); hand('#1f1e1e', (60 * Math.PI) / 180, -0.15, 0.85, 0.04, 0.12);
    }
    paint(DARK);
    t.setNormal(nx, 0, -ny); for (const [u, y] of [[a, 7.2], [b, 7.2], [b, 27.2], [a, 27.2]]) at(u, y, FRONT); t.quad();
    t.setNormal(-nx, 0, ny); for (const [u, y] of [[b, eaves - 0.4], [a, eaves - 0.4], [a, 24], [b, 24]]) at(u, y, BACK); t.quad();
    { const k = Math.hypot(1.4, 0.95), out = 1.4 / k, up = -0.95 / k; t.setNormal(nx * out, up, -ny * out); for (const [u, o, y] of [[a, 1.35, 5.8], [b, 1.35, 5.8], [b, FRONT, 7.2], [a, FRONT, 7.2]]) at(u, y, o); t.quad(); }
    t.setNormal(0, -1, 0); for (const [u, o] of [[a, 0], [b, 0], [b, 1.35], [a, 1.35]]) at(u, 5.8, o); t.quad();
    paint('#8d7f7a');
    for (let i = 0; i < 3; i++) { const [o0, y0] = EDGE[i], [o1, y1] = EDGE[i + 1], k = Math.hypot(o0 - o1, y0 - y1), up = (o0 - o1) / k, back = (y0 - y1) / k; t.setNormal(-nx * back, up, ny * back); for (const [u, o, y] of [[a, o0, y0], [b, o0, y0], [b, o1, y1], [a, o1, y1]]) at(u, y, o); t.quad(); }
  },
  /** One short wall of a round corner: dark glass below, `ribbons` of glass round it, [from, to] in metres, smooth dark wall between and above. */
  drum({ paint, flat, pane }, { wall, bar, ribbons }, { L, eaves }) {
    paint(wall); flat(0, L, -1, 0.25, 0.03); let y = 3.1;
    pane(0, L, 0.25, 3.1, 0.02); paint(bar); flat(L / 2 - 0.03, L / 2 + 0.03, 0.25, 3.1, 0.03);
    for (const [y0, y1] of [...ribbons, [eaves, 0]]) {
      paint(wall); flat(0, L, y, y0, 0.03); if (!y1) break;
      pane(0, L, y0, y1, 0.02); paint(bar); for (const u of [0.05, L / 2]) flat(u - 0.05, u + 0.05, y0, y1, 0.03); y = y1;
    }
  },
};
