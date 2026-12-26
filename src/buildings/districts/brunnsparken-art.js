// Pieces of wall that say where one is: the dark clock tower on the tiled block at Brunnsparken, the black round corner where Drottninggatan meets Östra Larmgatan,
// and the glass house on Kvarnberget (its storeys off a photo from the river, its roof off the aerial photo: docs/reference/river-front.md).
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
      disc(1.09, '#6d6a66', 0.04); disc(1, '#e9e8e3', 0.06);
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
    pane(0, L, 0.25, 3.1, 0.02); paint(bar); flat(L / 2 - 0.03, L / 2 + 0.03, 0.25, 3.1, 0.045);
    for (const [y0, y1] of [...ribbons, [eaves, 0]]) {
      paint(wall); flat(0, L, y, y0, 0.03); if (!y1) break;
      pane(0, L, y0, y1, 0.02); paint(bar); for (const u of [0.05, L / 2]) flat(u - 0.05, u + 0.05, y0, y1, 0.045); y = y1;
    }
  },
  /** A wall of the glass house on Kvarnberget: a dark low storey, two of glass with pale upright bars between thin white slabs that reach `out` metres before it
   * and past its ends, round the corners, `before` and `after` as seen from outside. */
  slabglass({ paint, flat, pane, box }, { out = 0.3, before = 0, after = 0 }, { L, eaves }) {
    const n = Math.max(2, Math.round(L / 1.45)), bands = [[2.6, 3], [5.75, 6.05], [eaves - 0.45, eaves + 0.05]];
    // the pavement's floor: panes between posts, on a foot of grey stone
    pane(0, L, 0.4, 2.6, 0.03); paint('#6e7072'); flat(0, L, -0.1, 0.4, 0.05);
    paint('#3c4144'); for (let i = 0; i <= n; i += 2) { const u = Math.min(L - 0.08, Math.max(0.08, (L * i) / n)); flat(u - 0.08, u + 0.08, 0.4, 2.6, 0.06); }
    for (const [y0, y1] of [[3, 5.75], [6.05, eaves - 0.45]]) {
      pane(0, L, y0, y1, 0.03);
      for (let i = 0; i <= n; i++) { const u = Math.min(L - 0.05, Math.max(0.05, (L * i) / n)), w = (i * 7 + (y0 > 4 ? 3 : 0)) % 5 ? 0.05 : 0.09; paint(w > 0.06 ? '#aeb6b6' : '#8b9597'); flat(Math.max(0, u - w), Math.min(L, u + w), y0, y1, 0.06); }
    }
    paint('#d5d6d2'); for (const [y0, y1] of bands) box(-before, L + after, y0, y1, out);
  },
  /** A long glass roof with a ridge, on the roof behind a wall: from `a` to `b` along the wall, `o0` to `o1` metres in from it, its foot at `y`. */
  ridgeglass({ t, at, ux, uy, nx, ny, paint }, { a, b, o0, o1, y, rise }) {
    const mid = (o0 + o1) / 2, half = mid - o0, k = Math.hypot(half, rise), m = Math.round((b - a) / 1.3);
    for (const s of [1, -1]) {
      const foot = -(s > 0 ? o0 : o1), side = (u0, u1, up) => { const p = [[u0, y, foot], [u1, y, foot], [u1, y + rise, -mid], [u0, y + rise, -mid]]; for (const [u, h, o] of s > 0 ? p : p.reverse()) at(u, h + up, o); t.quad(); };
      t.setNormal((nx * s * rise) / k, half / k, (-ny * s * rise) / k);
      paint('#5d7f9e'); side(a, b, 0);
      paint('#c3cbd0'); for (let i = 0; i <= m; i++) { const u = a + ((b - a - 0.1) * i) / m; side(u, u + 0.1, 0.03); }
    }
    paint('#7f8a90');
    for (const [u, s] of [[a, -1], [b, 1]]) { t.setNormal(ux * s, 0, -uy * s); const p = [[-o0, y], [-o1, y], [-mid, y + rise], [-mid, y + rise]]; for (const [o, h] of s > 0 ? p : [p[1], p[0], p[2], p[3]]) at(u, h, o); t.quad(); }
  },
};
