// Pieces of front for the blocks at Stureplatsen, drawn with the pens of wall-art.js: walls in two bricks, a hood on the roof, pointed dormers, the battlements and the tower of the old power station, stacks of glazed balconies.

/** Four sloping sides, a lid and an underside between two level rectangles, each [from, to along the wall, back, front in metres before it]. */
function block({ t, at: put, ux, uy, nx, ny }, [a, b, c, d], y0, [e, f, g, h], y1) {
  const side = (du, dn, inset, p) => { const H = y1 - y0, l = Math.hypot(H, inset), k = H / l; t.setNormal((ux * du + nx * dn) * k, inset / l, -(uy * du + ny * dn) * k); for (const q of p) put(...q); t.quad(); };
  side(0, 1, d - h, [[a, y0, d], [b, y0, d], [f, y1, h], [e, y1, h]]); side(1, 0, b - f, [[b, y0, d], [b, y0, c], [f, y1, g], [f, y1, h]]);
  side(0, -1, g - c, [[b, y0, c], [a, y0, c], [e, y1, g], [f, y1, g]]); side(-1, 0, e - a, [[a, y0, c], [a, y0, d], [e, y1, h], [e, y1, g]]);
  t.setNormal(0, 1, 0); for (const q of [[e, y1, h], [f, y1, h], [f, y1, g], [e, y1, g]]) put(...q); t.quad();
  t.setNormal(0, -1, 0); for (const q of [[a, y0, c], [b, y0, c], [b, y0, d], [a, y0, d]]) put(...q); t.quad();
}
const upright = (pens, r, y0, y1) => block(pens, r, y0, r, y1);

export const STURE = {
  /** A wall in two bricks on a foot of granite: `cells`, a letter for each part of its length, `y` yellow or `r` red, with a pair of windows on every floor; the ground floor of the red ones is striped.
   * `bays`: [first cell, how many], framed by strips of stone; `doors`: the cells with an arched door instead of windows on the ground floor. */
  twotone({ paint, brick, plaster, box, flat, pane, quad }, { cells, yellow, red, stone, granite, frame, bays = [], doors = [] }, { L, eaves, floors }) {
    const y0 = 1, fh = (eaves - y0 - 0.9) / floors, w = L / cells.length;
    paint(granite); box(0, L, -1, y0, 0.12); plaster(granite); flat(0, L, -1, y0 - 0.02, 0.13); brick(yellow); flat(0, L, y0, eaves, 0.02);
    [...cells].forEach((c, i) => {
      const a = i * w, b = a + w, m = a + w / 2;
      if (c === 'r') {
        brick(red); flat(a, b, y0 + fh, eaves - 1, 0.035); for (let y = y0 + 0.4; y < y0 + fh - 0.3; y += 0.8) flat(a, b, y, y + 0.4, 0.035);
        paint(yellow); for (let k = 1; k < floors; k++) for (const v of [0.62, fh - 0.62]) flat(a, b, y0 + k * fh + v, y0 + k * fh + v + 0.13, 0.05);
      }
      for (let k = 0; k < floors; k++) for (const u of k || !doors.includes(i) ? [m - 0.68, m + 0.68] : []) {
        const l = y0 + k * fh + 0.75, h = y0 + (k + 1) * fh - 0.62;
        paint(yellow); quad([[u - 0.62, h - 0.14], [u + 0.62, h - 0.14], [u + 0.5, h + 0.3], [u - 0.5, h + 0.3]], 0.065); box(u - 0.58, u + 0.58, l - 0.16, l, 0.14);
        paint(frame); flat(u - 0.43, u + 0.43, l, h, 0.075); pane(u - 0.36, u - 0.03, l + 0.08, h - 0.08, 0.09); pane(u + 0.03, u + 0.36, l + 0.08, h - 0.08, 0.09);
      }
    });
    for (const i of doors) STURE.archway({ paint, flat, quad }, (i + 0.5) * w, granite, frame);
    paint(stone); box(0, L, y0 + fh - 0.14, y0 + fh + 0.2, 0.16);
    for (const [first, n] of bays) for (const e of [first, first + n]) { const u = Math.max(0.36, e * w); box(u - 0.28, u + 0.28, y0 + fh + 0.2, eaves - 0.3, 0.24); box(u - 0.36, u + 0.36, eaves - 1.5, eaves - 1.1, 0.34); }
  },
  /** An arched doorway in a surround of stone, for `twotone`. */
  archway({ paint, flat, quad }, m, stone, wood) {
    const half = (r, out) => { for (let i = 0; i < 4; i++) { const P = (j) => [m + Math.cos((j * Math.PI) / 8) * r, 2.9 + Math.sin((j * Math.PI) / 8) * r]; quad([P(8 - i), P(i), P(i + 1), P(7 - i)], out); } };
    paint(stone); flat(m - 1.2, m + 1.2, -1, 2.9, 0.15); half(1.2, 0.15); paint(wood); flat(m - 0.85, m + 0.85, -1, 2.9, 0.17); half(0.85, 0.17);
    paint('#1f1a19'); flat(m - 0.02, m + 0.02, -1, 2.8, 0.18); for (const u of [m - 0.62, m + 0.16]) flat(u, u + 0.46, 1.3, 2.6, 0.185);
  },
  /** A steep hood of sheet on the roof, `w` wide and `run` deep with its middle at `m`, `back` metres in from the wall and `rise` high, under a lantern with a flat lid. */
  hoodroof(pens, { hex, glass, m, w, run, back, rise }, { eaves }) {
    const c = -back - run / 2, r = 1.25, y = eaves + rise, lantern = [m - r, m + r, c - r, c + r];
    pens.paint(hex); block(pens, [m - w / 2, m + w / 2, -back - run, -back], eaves - 0.2, lantern, y);
    pens.paint(glass); upright(pens, lantern, y, y + 1.2); pens.paint(hex); for (const u of [m - r - 0.05, m - 0.2, m + r - 0.35]) for (const o of [c - r - 0.05, c + r - 0.35]) upright(pens, [u, u + 0.4, o, o + 0.4], y, y + 1.2);
    upright(pens, [m - r - 0.6, m + r + 0.6, c - r - 0.6, c + r + 0.6], y + 1.2, y + 1.42);
  },
  /** A low roof of sheet standing on a flat one, its middle at `m`, `w` wide, from `back` metres in from the wall on `deep` metres, `y` above the edge; `tip`: up to a point instead of a ridge. */
  ridge(pens, { hex, m, w, back, deep, rise, y = 0, tip }, { eaves }) {
    const c = [m - w / 2, m + w / 2, -back - deep, -back], o = -back - deep / 2; pens.paint(hex);
    if (y) upright(pens, c, eaves - 0.3, eaves + y); block(pens, c, eaves + y, tip ? [m, m, o, o] : [m, m, -back - deep, -back], eaves + y + rise);
  },
  /** Dormers under a pointed roof of their own, each [middle, width, height, height of the point], `back` metres in. */
  pointed(pens, { hex, frame, at, back = 0.35, deep = 1.7 }, { eaves }) {
    const { paint, flat, pane } = pens;
    for (const [m, w, h, tip] of at) {
      const y = eaves + 0.2, a = m - w / 2, b = m + w / 2, c = -back - deep / 2;
      paint(hex); upright(pens, [a, b, -back - deep, -back], y, y + h); block(pens, [a - 0.2, b + 0.2, -back - deep - 0.2, 0.2 - back], y + h, [m - 0.05, m + 0.05, c - 0.05, c + 0.05], y + h + tip);
      paint(frame); flat(a + 0.2, b - 0.2, y + 0.45, y + h - 0.15, 0.02 - back); pane(a + 0.28, m - 0.04, y + 0.53, y + h - 0.23, 0.035 - back); pane(m + 0.04, b - 0.28, y + 0.53, y + h - 0.23, 0.035 - back);
    }
  },
  /** Piers that rise `up` metres above the wall like battlements, `n` spaces between them, from `low` metres up; in every space `per` tall narrow windows. */
  merlons(pens, { hex, stone, n, low, up = 1, per }, { L, eaves }) {
    const { paint, flat, pane, box } = pens, w = L / n, k = 0.36;
    paint(stone); box(0, L, low - 0.35, low, 0.12);
    for (let i = 0; i <= n; i++) { const m = Math.min(L - k, Math.max(k, i * w)); paint(hex); box(m - k, m + k, low, eaves - 0.5, 0.3); upright(pens, [m - k, m + k, -0.5, 0.3], eaves - 0.5, eaves + up); paint(stone); upright(pens, [m - k - 0.06, m + k + 0.06, -0.56, 0.36], eaves + up, eaves + up + 0.16); }
    const room = w - 2 * k - 0.4;
    for (let i = 0; i < n; i++) for (let j = 0; j < per; j++) { const u = i * w + k + 0.2 + ((j + 0.5) * room) / per, h = room / per / 2 - 0.1; paint(stone); flat(u - h - 0.07, u + h + 0.07, low + 0.3, eaves - 1.1, 0.03); pane(u - h, u + h, low + 0.4, eaves - 1.2, 0.045); }
  },
  /** One side of a square tower: its corners end as short piers `up` metres higher, between them the edge is a low arch; below it a ring of stone round a small window and a crescent of copper; `low`: one more window further down. */
  watchtower(pens, { hex, stone, copper, up = 1.3, low }, { L, eaves }) {
    const { t, at: put, nx, ny, brick, paint, flat, box, quad, pane } = pens, N = 10, k = 1.25, m = L / 2, y = eaves - 2.7, P = (r, i, n = 16) => [m + Math.cos((2 * Math.PI * i) / n) * r, y + Math.sin((2 * Math.PI * i) / n) * r];
    for (const s of [0, L - k]) { paint(hex); box(s, s + k, eaves - 6, eaves, 0.13); brick(hex); flat(s, s + k, eaves - 6, eaves, 0.14); paint(hex); upright(pens, [s, s + k, -1.1, 0.14], eaves, eaves + up); paint(copper); upright(pens, [s - 0.08, s + k + 0.08, -1.18, 0.22], eaves + up, eaves + up + 0.14); }
    const arch = (i) => { const u = k + ((L - 2 * k) * i) / N; return [u, eaves + 0.25 + Math.sin((Math.PI * i) / N) * 0.85]; };
    paint(stone);
    for (let i = 0; i < N; i++) {
      const [a, ya] = arch(i), [b, yb] = arch(i + 1), l = Math.hypot(b - a, yb - ya); quad([[a, eaves - 1.1], [b, eaves - 1.1], [b, yb], [a, ya]], 0.06);
      t.setNormal(-nx, 0, ny); for (const q of [[b, eaves - 0.3, -0.4], [a, eaves - 0.3, -0.4], [a, ya, -0.4], [b, yb, -0.4]]) put(...q); t.quad();
      t.setNormal((-pens.ux * (yb - ya)) / l, (b - a) / l, (pens.uy * (yb - ya)) / l); for (const q of [[a, ya, 0.06], [b, yb, 0.06], [b, yb, -0.4], [a, ya, -0.4]]) put(...q); t.quad();
    }
    for (let i = 0; i < 16; i++) quad([P(0.62, i), P(1.15, i), P(1.15, i + 1), P(0.62, i + 1)], 0.09);
    paint('#33393d'); for (let i = 0; i < 4; i++) quad([P(0.62, 8 - i), P(0.62, i), P(0.62, i + 1), P(0.62, 7 - i)], 0.05); for (let i = 0; i < 4; i++) quad([P(0.62, 9 + i), P(0.62, 15 - i), P(0.62, 16 - i), P(0.62, 8 + i)], 0.05);
    paint(copper); const c = (i, h) => [m + ((i / 4) - 1) * 1.5, y - 2.5 + Math.sin((Math.PI * i) / 8) * h]; for (let i = 0; i < 8; i++) quad([[c(i, 0)[0], y - 2.5], [c(i + 1, 0)[0], y - 2.5], c(i + 1, 0.8), c(i, 0.8)], 0.1);
    for (const [u, v, h] of [[m - 0.5, eaves - 7.4, 0.5], [m + 0.7, eaves - 7.9, 0.5], ...(low ? [[m, eaves - 11.5, 1.7]] : [])]) { paint(stone); flat(u - 0.32, u + 0.32, v - 0.12, v + h + 0.12, 0.03); pane(u - 0.2, u + 0.2, v, v + h, 0.045); }
  },
  /** Glazed balconies one above the other from floor `from` up, a stack `w` wide at each middle in `at`; `hues`: the colours their fronts take in turn; `ends`: 1 for glass at both sides too; `lid`: colour of a flat roof over the topmost. */
  glassbays({ paint, box, flat, pane, cheek }, { at, w, frame, hues, from = 0, out = 1.3, ends, lid }, { eaves, floors }) {
    const fh = eaves / floors;
    at.forEach((m, j) => {
      const a = m - w / 2, b = m + w / 2, n = Math.round(w / 1.1);
      for (let k = from; k < floors; k++) {
        const y = k * fh + (k ? 0 : 0.35), z = (k + 1) * fh - 0.02;
        paint(frame); box(a, b, y, z, out); paint(hues[(j + k * 2) % hues.length]); flat(a + 0.05, b - 0.05, y + 0.12, y + 1.1, out + 0.02);
        for (let i = 0; i < n; i++) pane(a + 0.05 + (i * (w - 0.1)) / n + 0.03, a + 0.05 + ((i + 1) * (w - 0.1)) / n - 0.03, y + 1.18, z - 0.18, out + 0.02);
        if (ends) for (const s of [-1, 1]) cheek(s < 0 ? a : b, s, y + 1.18, z - 0.18, 0.06, out - 0.06);
      }
      if (lid) { paint(lid); box(a - 0.06, b + 0.06, eaves - 0.02, eaves + 0.1, out + 0.12); }
    });
  },
};
