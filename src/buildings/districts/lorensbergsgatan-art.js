// Pieces of front for the blocks at Lorensbergsgatan, drawn with the pens of wall-art.js: ceramic slabs with cased windows, ribs before a car park, bands of windows, and what the palaces on Avenyn carry.
const GLASS = '#3a4144';
export const closed = ({ t, at, nx, ny, box }) => (u0, u1, y0, y1, o, from) => { box(u0, u1, y0, y1, o, from); t.setNormal(-nx, 0, ny); at(u1, y0, from); at(u0, y0, from); at(u0, y1, from); at(u1, y1, from); t.quad(); }; // a box with a back, for what stands free

export const LORENS = {
  /** Square slabs `d` metres wide with thin dark joints over the wall from `foot` up; `rows`: windows of { y middle, w, h, at }, each in a thick frame of `casing` that stands `out` metres before the wall. */
  tiled({ paint, flat, pane, box }, { wall, joint, d, foot, casing, frame, out = 0.16, rows }, { L, eaves }) {
    paint(wall); flat(0, L, foot, eaves, 0.02);
    paint(joint); for (let u = d; u < L - 0.1; u += d) flat(u - 0.012, u + 0.012, foot, eaves, 0.03); for (let y = foot + d; y < eaves - 0.1; y += d) flat(0, L, y - 0.012, y + 0.012, 0.03);
    for (const { y, w, h, at } of rows) for (const m of at) {
      const a = m - w / 2, b = m + w / 2, c = y - h / 2, e = y + h / 2;
      paint(casing); box(a - 0.17, b + 0.17, c - 0.17, e + 0.17, out); paint(frame); flat(a, b, c, e, out + 0.01); pane(a + 0.09, b - 0.09, c + 0.09, e - 0.09, out + 0.02);
    }
  },
  /** Thin upright ribs over `floors` open floors, from `a` to `b` along the wall and from `y0` to `y1` metres up: dark between them, with the edges of the decks in `deck`. */
  ribs({ paint, flat, box }, { hex, dark, deck, a, b, y0, y1, floors, every, w = 0.16, out = 0.42 }) {
    paint(dark); flat(a, b, y0, y1, 0.04);
    const n = Math.round((b - a) / every), fh = (y1 - y0) / floors;
    paint(deck); for (let k = 0; k <= floors; k++) flat(a, b, Math.max(y0, y0 + k * fh - 0.45), Math.min(y1, y0 + k * fh + 0.45), 0.05);
    paint(hex); for (let i = 0; i <= n; i++) { const u = a + w / 2 + ((b - a - w) * i) / n; box(u - w / 2, u + w / 2, y0, y1, out, 0.1); }
  },
  /** Bands of windows from `a` to `b` along the wall, `h` high round the heights in `at`, about every `every` metres a pane; `panel`: what lies between them, `brick`: laid in brick, from `foot` up;
   * `frame`: of the panes, `gap` metres wide; `post`: [colour, metres from one to the next] of upright strips of concrete; `blind`: colour of awnings over the panes numbered in `blinds`, [band, from, to]. */
  ribbon({ t, at: put, nx, ny, paint, brick, flat, pane, box }, { panel, brick: laid, foot, a = 0, b, at, h, every, frame, gap = 0.1, post, blind, blinds = [] }, { L, eaves }) {
    const to = b ?? L, n = Math.round((to - a) / every), w = (to - a) / n;
    (laid ? brick : paint)(panel); flat(0, L, foot, eaves, 0.02);
    for (const y of at) {
      paint(frame); flat(a, to, y - h / 2, y + h / 2, 0.05);
      for (let i = 0; i < n; i++) pane(a + i * w + gap / 2, a + (i + 1) * w - gap / 2, y - h / 2 + 0.07, y + h / 2 - 0.07, 0.065);
    }
    if (post) { paint(post[0]); const k = Math.round(L / post[1]); for (let i = 0; i <= k; i++) { const u = Math.min(L - 0.12, Math.max(0.12, (L * i) / k)); box(u - 0.12, u + 0.12, foot, eaves - 0.1, 0.14); } }
    if (blind) paint(blind);
    for (const [k, i, j] of blinds) {
      const u0 = a + i * w, u1 = a + j * w, y = at[k] + h / 2;
      for (const s of [1, -1]) { t.setNormal(nx * 0.7 * s, 0.7 * s, -ny * 0.7 * s); const p = [[u0, y - 0.8, 0.75], [u1, y - 0.8, 0.75], [u1, y, 0.16], [u0, y, 0.16]]; for (const [u, v, o] of s > 0 ? p : p.reverse()) put(u, v, o - (s < 0 ? 0.01 : 0)); t.quad(); }
    }
  },
  /** An open grid before a dark deck, up to `top`: slats every `every` metres, uprights every `step`. */
  slatgrid({ paint, flat, box }, { dark, slat, post, top, every, step }, { L, ground }) {
    const low = Math.max(-1, Math.min(...[0, 0.25, 0.5, 0.75, 1].map(ground)) - 0.3); // nothing far under the ground
    paint(dark); flat(0, L, low, top, 0.02);
    paint(slat); for (let y = top - 0.16; y > low - 0.16; y -= every) box(0, L, y, y + 0.16, 0.2, 0.1);
    paint(post); const n = Math.max(1, Math.round(L / step)); for (let i = 0; i <= n; i++) { const u = 0.04 + ((L - 0.08) * i) / n; flat(u - 0.04, u + 0.04, low, top, 0.215); }
  },
  /** Fields on the flat roof behind the wall, at the height `y`: [from, to (metres of the wall), from, to (metres in from it)]. */
  rooffields({ t, at, paint }, { y, hex, fields }) {
    paint(hex); t.setNormal(0, 1, 0);
    for (const [a, b, v0, v1] of fields) { for (const [u, v] of [[a, v0], [b, v0], [b, v1], [a, v1]]) at(u, y, -v); t.quad(); }
  },
  /** Plain fields and boxes, each [from, to (null: the end of the wall), low, high, colour, metres before the wall, 1 for glass]; more than 0.1 before it they have sides. */
  patch({ paint, flat, pane, box }, { at }, { L }) {
    for (const [a, to, y0, y1, hex, out = 0.05, glass] of at) { const b = to ?? L; if (glass) { pane(a, b, y0, y1, out, hex ?? GLASS); continue; } paint(hex); if (out > 0.1) box(a, b, y0, y1, out); else flat(a, b, y0, y1, out); }
  },
  /** Round medallions with their middles at `at`, in square fields between two floors. */
  medals({ paint, quad, flat }, { hex, field, at, y, r }) {
    for (const m of at) {
      paint(field); flat(m - r * 1.35, m + r * 1.35, y - r * 1.2, y + r * 1.2, 0.04);
      const P = (i, q) => [m + Math.cos((i * Math.PI) / 4) * q, y + Math.sin((i * Math.PI) / 4) * q], disc = (q, out) => { for (const i of [0, 4]) quad([P(i, q), P(i + 1, q), P(i + 2, q), P(i + 4, q)], out), quad([P(i + 2, q), P(i + 3, q), P(i + 4, q), P(i + 4, q)], out); };
      paint(hex); disc(r, 0.055); paint(field); disc(r * 0.62, 0.07);
    }
  },
  /** Curved balconies behind a closed parapet, on a bowl: `at`: heights of their floors, `m` their middle, `w` wide, `out` metres deep; `ring`: colour of the pattern on the parapet. */
  bow({ t, at: put, ux, uy, nx, ny, paint }, { hex, ring, at, m, w, out, h = 0.95 }) {
    const n = 8, P = (i, k = 1) => { const g = (Math.PI * i) / n; return [m - Math.cos(g) * (w / 2) * k, Math.sin(g) ** 0.7 * out * k]; };
    const face = (i, ya, yb, k0, k1, v, s = 1, a = 0, b = 1) => {
      const p = P(i), q = P(i + 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]), gu = (p[1] - q[1]) / l, go = (q[0] - p[0]) / l, c = Math.sqrt(1 - v * v) * s;
      const on = (e, k, y) => { const f = P(i, k), g = P(i + 1, k); put(f[0] + (g[0] - f[0]) * e, y, f[1] + (g[1] - f[1]) * e); };
      t.setNormal((ux * gu + nx * go) * c, v, -(uy * gu + ny * go) * c); const z = [[a, k0, ya], [b, k0, ya], [b, k1, yb], [a, k1, yb]]; for (const e of s > 0 ? z : z.reverse()) on(...e); t.quad();
    };
    for (const y of at) for (let i = 0; i < n; i++) {
      paint(hex); face(i, y - 0.15, y + h, 1, 1, 0); face(i, y, y + h, 0.9, 0.9, 0, -1); face(i, y + h, y + h, 1, 0.9, 1); face(i, y, y, 0.9, 0, 1); face(i, y - 0.6, y - 0.15, 0.55, 1, -0.6); face(i, y - 0.6, y - 0.6, 0, 0.55, -1);
      paint(ring); face(i, y + 0.2, y + h - 0.18, 1.012, 1.012, 0, 1, 0.14, 0.86); paint(hex); face(i, y + 0.36, y + h - 0.34, 1.02, 1.02, 0, 1, 0.34, 0.66);
    }
  },
  /** The steep roof of its own that a middle bay has, over the whole wall: `up` metres of wall above the eaves, then `rise` metres of sheet up to a flat top with a railing; before it a pale dormer with two round-topped windows. */
  crown(pens, { hex, sheet, frame, up, rise, deep, lean = 1.7 }, { L, eaves }) {
    const { t, at: put, ux, uy, nx, ny, paint, flat, pane, box, quad } = pens, bar = closed(pens);
    const y0 = eaves + up, y1 = y0 + rise, o = 0.3, back = -deep;
    paint(hex); box(0, L, eaves - 0.2, y0, 0.05, back); box(-0.2, L + 0.2, y0 - 0.15, y0 + 0.1, 0.4, back - 0.1);
    const low = [[-o, o], [L + o, o], [L + o, back - o], [-o, back - o]], top = [[lean, -lean], [L - lean, -lean], [L - lean, back + lean], [lean, back + lean]], s = rise / Math.hypot(rise, lean + o), c = (lean + o) / Math.hypot(rise, lean + o);
    paint(sheet);
    [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([u, v], i) => { const j = (i + 1) % 4; t.setNormal((ux * u + nx * v) * s, c, -(uy * u + ny * v) * s); for (const [p, y] of [[low[i], y0 + 0.1], [low[j], y0 + 0.1], [top[j], y1], [top[i], y1]]) put(p[0], y, p[1]); t.quad(); });
    t.setNormal(0, 1, 0); for (const p of top) put(p[0], y1, p[1]); t.quad();
    bar(lean, L - lean, y1 + 0.5, y1 + 0.58, -lean, -lean - 0.06); for (let i = 0; i <= 8; i++) { const u = lean + ((L - 2 * lean - 0.06) * i) / 8; bar(u, u + 0.06, y1, y1 + 0.5, -lean, -lean - 0.06); }
    // its dormer
    const m = L / 2, r = 1.25, z = y0 + 0.1, H = 1.7, N = 8, P = (q, i) => [m - Math.cos((i / N) * Math.PI) * q, z + H + Math.sin((i / N) * Math.PI) * q * 0.7], D = 0.12;
    paint(hex); box(m - r, m + r, z, z + H, D, -lean); for (let i = 0; i < N / 2; i++) quad([P(r, i), P(r, N - i), P(r, N - i - 1), P(r, i + 1)], D);
    paint(sheet); for (let i = 0; i < N; i++) { const [a, v] = P(r + 0.14, i), [b, w] = P(r + 0.14, i + 1), l = Math.hypot(b - a, w - v); t.setNormal((-ux * (w - v)) / l, (b - a) / l, (uy * (w - v)) / l); put(a, v, D + 0.15); put(b, w, D + 0.15); put(b, w, -lean); put(a, v, -lean); t.quad(); }
    for (const e of [-0.5, 0.5]) { paint(frame); flat(m + e - 0.36, m + e + 0.36, z + 0.25, z + 1.85, D + 0.015); pane(m + e - 0.27, m + e + 0.27, z + 0.34, z + 1.76, D + 0.03); paint(hex); for (const f of [-1, 1]) quad(f < 0 ? [[m + e - 0.37, z + 1.5], [m + e - 0.1, z + 1.86], [m + e - 0.37, z + 1.86], [m + e - 0.37, z + 1.86]] : [[m + e + 0.37, z + 1.5], [m + e + 0.37, z + 1.86], [m + e + 0.1, z + 1.86], [m + e + 0.1, z + 1.86]], D + 0.04); }
  },
  /** Carved men who hold up a balcony at the height `y`, one at each place in `at`: a tapering foot, body, arms bent up to the block on their heads. */
  atlantes({ paint, box, quad }, { hex, at, y }) {
    paint(hex);
    for (const m of at) { box(m - 0.2, m + 0.2, 0, y * 0.12, 0.42); box(m - 0.13, m + 0.13, y * 0.12, y * 0.42, 0.34); box(m - 0.19, m + 0.19, y * 0.42, y * 0.55, 0.38); box(m - 0.17, m + 0.17, y * 0.55, y * 0.68, 0.38); box(m - 0.27, m + 0.27, y * 0.68, y * 0.75, 0.42); box(m - 0.1, m + 0.1, y * 0.75, y * 0.83, 0.42); for (const s of [-1, 1]) { const q = [[m + s * 0.27, y * 0.72], [m + s * 0.42, y * 0.76], [m + s * 0.16, y * 0.88], [m + s * 0.1, y * 0.84]]; quad(s > 0 ? q : q.reverse(), 0.4); } box(m - 0.24, m + 0.24, y * 0.83, y, 0.5); }
  },
  /** An arched entrance in stone: `m` its middle, `r` half as wide, the arch begins at `y`, `leaf`: the panels of its doors. */
  gateway({ paint, quad, flat }, { hex, stone, leaf = '#6a4d3c', m, r, y }, { foot }) {
    const N = 10, P = (q, i) => [m + Math.cos((i / N) * Math.PI) * q, y + Math.sin((i / N) * Math.PI) * q], half = (q, out) => { for (let i = 0; i < N / 2; i++) quad([P(q, N - i), P(q, i), P(q, i + 1), P(q, N - i - 1)], out); };
    paint(stone); flat(m - r - 0.35, m + r + 0.35, foot, y, 0.1); half(r + 0.35, 0.1); paint(hex); flat(m - r, m + r, foot, y, 0.12); half(r, 0.12);
    paint(leaf); for (const s of [-1, 1]) flat(m + s * r * 0.5 - r * 0.36, m + s * r * 0.5 + r * 0.36, 0.3, y - 0.1, 0.13);
  },
  /** A long balcony of stone on brackets, from `a` to `b` along the wall with its floor at `y`: balusters, and an urn of `urn` on every post, one at each place in `at`. */
  balustrade(pens, { hex, urn, a, b, y, at, out = 1.1, h = 0.95 }) {
    const { paint, box } = pens, bar = closed(pens);
    paint(hex); box(a, b, y - 0.28, y, out); bar(a, b, y + h - 0.16, y + h, out + 0.05, out - 0.25); bar(a, b, y, y + 0.12, out, out - 0.2);
    for (const m of at) { bar(m - 0.2, m + 0.2, y, y + h, out + 0.02, out - 0.22); box(m - 0.17, m + 0.17, y - 0.95, y - 0.28, 0.35); box(m - 0.17, m + 0.17, y - 0.6, y - 0.28, 0.8); }
    for (let u = a + 0.15; u < b - 0.1; u += 0.32) if (!at.some((m) => Math.abs(m - u) < 0.28)) bar(u - 0.06, u + 0.06, y + 0.12, y + h - 0.16, out - 0.04, out - 0.16);
    for (const u of [a, b - 0.16]) box(u, u + 0.16, y, y + h, out - 0.2);
    paint(urn); for (const m of at) { const o = out - 0.1; bar(m - 0.07, m + 0.07, y + h, y + h + 0.14, o + 0.07, o - 0.07); bar(m - 0.17, m + 0.17, y + h + 0.14, y + h + 0.42, o + 0.17, o - 0.17); bar(m - 0.09, m + 0.09, y + h + 0.42, y + h + 0.6, o + 0.09, o - 0.09); }
  },
};
