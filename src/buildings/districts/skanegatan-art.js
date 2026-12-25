// Pieces of front for the brick houses along Skånegatan, drawn with the pens of wall-art.js: round bays, gables with a curved outline, bands of stone.
const GLASS = '#33393d', BELL = [[0.5, 0], [0.5, 0.12], [0.43, 0.2], [0.39, 0.36], [0.37, 0.56], [0.3, 0.78], [0.18, 0.93], [0.01, 1]]; // half its width and its height, from the foot up

export const SKANE = {
  /** The ground floor as flat arches of stone, one about every `every` metres, their edges in `dark`, with glass in `frame` between and the door where the wall has one. */
  stonearches({ paint, quad, flat, pane }, { wall, dark, frame, every }, { L, foot, eaves, floors, bays, door }) {
    const top = eaves / floors, n = Math.max(1, Math.round(L / every)), bw = L / n, hw = bw / 2 - 0.62, rise = 0.6, arch = 0.2, spring = top - 0.3 - rise, N = 10;
    const Y = (x) => spring + rise * (1 - x * x), X = (i) => (2 * i) / N - 1;
    for (let q = 0; q < n; q++) {
      const m = (q + 0.5) * bw, P = (i, d = 0, up = 0) => [m + (hw + d) * X(i), Y(X(i)) + up];
      paint(wall); for (const [a, b] of [[q * bw, m - hw], [m + hw, (q + 1) * bw]]) flat(a, b, foot, top, 0.12);
      for (let i = 0; i < N; i++) quad([P(i), P(i + 1), [P(i + 1)[0], top], [P(i)[0], top]], 0.12);
      paint(dark); for (const s of [-1, 1]) flat(m + s * hw + Math.min(0, s * 0.24), m + s * hw + Math.max(0, s * 0.24), foot, spring, 0.14);
      for (let i = 0; i < N; i++) quad([P(i), P(i + 1), P(i + 1, 0.24, arch), P(i, 0.24, arch)], 0.14);
      paint(frame); flat(m - hw, m + hw, foot, spring, 0.03); for (let i = 0; i < N; i++) quad([[P(i)[0], spring], [P(i + 1)[0], spring], P(i + 1), P(i)], 0.03);
      const g = hw - 0.14, k = Math.max(2, Math.round((2 * g) / 1.5));
      for (let i = 0; i < k; i++) { const a = m - g + (2 * g * i) / k + 0.05, b = m - g + (2 * g * (i + 1)) / k - 0.05; pane(a, b, 0.1, Y(Math.max(Math.abs(a - m), Math.abs(b - m)) / hw) - 0.12, 0.05); }
      const d = door ? ((door - 0.5) * L) / bays : -1; // the house's own door, in the arch it falls in
      if (d >= q * bw && d < (q + 1) * bw) { const c = Math.min(Math.max(d, m - g + 0.8), m + g - 0.8); paint('#4b3327'); flat(c - 0.8, c + 0.8, foot, spring - 0.05, 0.08); paint('#2e2019'); flat(c - 0.03, c + 0.03, foot, spring - 0.05, 0.1); }
    }
  },
  /** A round bay `w` wide with its middle at `m`, `out` metres before the wall, from floor `from` up to the eaves (or floor `upto`), on a bowl of `stone`; `laid`: in brick, 2 for plaster. On top a half dome of `sheet`, `shell` metres high, or a flat lid. */
  roundbay({ t, at: put, ux, uy, nx, ny, paint, brick, plaster }, { hex, laid, frame, stone, sheet, m, w, out, from, upto, shell, level = (k) => (k * eaves) / floors }, { L, eaves, floors }) {
    const n = 5, y0 = level(from), y1 = upto ? level(upto) : eaves + 0.3, P = (i, k = 1) => [m - Math.cos((Math.PI * i) / n) * (w / 2) * k, Math.sin((Math.PI * i) / n) * out * k];
    // One of its sides between two heights, `k0` and `k1` as wide there; `a` to `b`: part of its width, `off` metres before it, `v`: how far it looks up.
    const side = (i, ya, yb, k0 = 1, k1 = 1, v = 0, a = 0, b = 1, off = 0) => {
      const p = P(i), q = P(i + 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]), gu = (p[1] - q[1]) / l, go = (q[0] - p[0]) / l, h = Math.sqrt(1 - v * v);
      const at = (s, k, y) => { const c = P(i, k), d = P(i + 1, k); put(c[0] + (d[0] - c[0]) * s + gu * off, y, c[1] + (d[1] - c[1]) * s + go * off, (i + s) * l, y, L, eaves); };
      t.setNormal((ux * gu + nx * go) * h, v, -(uy * gu + ny * go) * h); at(a, k0, ya); at(b, k0, ya); at(b, k1, yb); at(a, k1, yb); t.quad();
    };
    const all = (...a) => { for (let i = 0; i < n; i++) side(i, ...a); };
    if (laid) (laid === 2 ? plaster : brick)(hex); else paint(hex);
    all(y0, y1);
    for (let f = from; level(f + 1) < y1 + 0.5; f++) for (let i = 1; i < n - 1; i++) { const a = level(f) + 0.9, b = level(f + 1) - 0.55; paint(frame); side(i, a, b, 1, 1, 0, 0.16, 0.84, 0.03); paint(GLASS); for (const [q, r] of [[0.23, 0.47], [0.53, 0.77]]) for (const [g, h] of [[a + 0.12, b - 0.8], [b - 0.7, b - 0.12]]) side(i, g, h, 1, 1, 0, q, r, 0.05); }
    paint(stone); all(y0 - 0.25, y0, 1.06, 1.06); all(y0, y0, 1.06, 1, 1); all(y0 - 0.9, y0 - 0.25, 0.8, 1.06, -0.4); all(y0 - 1.5, y0 - 0.9, 0.3, 0.8, -0.8);
    all(y1 - 0.12, y1 + 0.18, 1.06, 1.06); all(y1 - 0.12, y1 - 0.12, 1, 1.06, -1);
    paint(sheet);
    if (!shell) {
      all(y1 + 0.18, y1 + 0.18, 1.06, 0, 1);
      if (!upto) { t.setNormal(-nx, 0, ny); for (const [e, y] of [[1, eaves - 0.4], [-1, eaves - 0.4], [-1, y1 + 0.18], [1, y1 + 0.18]]) put(m + e * w * 0.53, y, 0); t.quad(); } // its back, over the edge of the roof
      return;
    }
    for (let j = 0; j < 4; j++) { const a = (j / 4) * (Math.PI / 2), b = ((j + 1) / 4) * (Math.PI / 2); all(y1 + 0.18 + Math.sin(a) * shell, y1 + 0.18 + Math.sin(b) * shell, 1.06 * Math.cos(a), 1.06 * Math.cos(b), Math.sin((a + b) / 2)); }
  },
  /** A gable shaped like a bell on the edge of the roof: `m` its middle, `w` wide, `up` high, `out` metres before the wall, `edge` the colour of its rim, `laid`: in brick, `eye`: with a small window. */
  bell({ t, at: put, ux, uy, nx, ny, paint, brick, quad, pane }, { hex, laid, edge, m, w, up, out = 0.1, deep = 2.6, eye }, { L, eaves }) {
    const y0 = eaves - 0.35, mid = m ? (m < 0 ? L + m : m) : L / 2, rim = (o) => BELL.map(([a, v]) => [a * w + o, y0 + v * (up + o)]), steps = (p, f) => { for (let i = 0; i + 1 < p.length; i++) f(p[i], p[i + 1]); };
    const big = rim(0.28), face = (p, o) => steps(p, ([a, ya], [b, yb]) => quad([[mid - a, ya], [mid + a, ya], [mid + b, yb], [mid - b, yb]], o));
    paint(edge); face(big, out - 0.02);
    steps(big, ([a, ya], [b, yb]) => {
      const l = Math.hypot(a - b, yb - ya) || 1, s = (yb - ya) / l, c = (a - b) / l;
      for (const e of [-1, 1]) { t.setNormal(ux * e * s, c, -uy * e * s); const p = [[a, ya, out], [a, ya, -deep], [b, yb, -deep], [b, yb, out]]; for (const [u, y, o] of e > 0 ? p : p.reverse()) put(mid + e * u, y, o); t.quad(); }
      t.setNormal(-nx, 0, ny); put(mid + a, ya, -deep); put(mid - a, ya, -deep); put(mid - b, yb, -deep); put(mid + b, yb, -deep); t.quad();
    });
    if (laid) brick(hex); else paint(hex);
    face(rim(0), out);
    if (eye) { paint(edge); quad([[mid - 0.55, y0 + up * 0.42], [mid + 0.55, y0 + up * 0.42], [mid + 0.4, y0 + up * 0.42 + 1.25], [mid - 0.4, y0 + up * 0.42 + 1.25]], out + 0.02); pane(mid - 0.36, mid + 0.36, y0 + up * 0.42 + 0.12, y0 + up * 0.42 + 1.05, out + 0.035); }
  },
  /** A round awning over each opening, spaced as the `arches` of johanna-art.js: `r` its radius, `y` the height of its lower edge. */
  hoods({ t, at: put, ux, uy, nx, ny, paint }, { hex, every, r, y }, { L }) {
    const n = Math.max(1, Math.round(L / every)), N = 8, M = 3, dir = (i, j) => { const a = (Math.PI * i) / N, b = (Math.PI * j) / (2 * M); return [-Math.cos(a), Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b)]; };
    paint(hex);
    for (let q = 0; q < n; q++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const [u, v, o] = dir(i + 0.5, j + 0.5), m = ((q + 0.5) * L) / n;
      for (const s of [1, -1]) { // outside and inside: from the pavement one looks up into it
        const p = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]]; t.setNormal((ux * u + nx * o) * s, v * s, -(uy * u + ny * o) * s);
        for (const [a, b] of s > 0 ? p : p.reverse()) { const [c, d, e] = dir(a, b); put(m + c * r, y + d * r, 0.12 + e * r); } t.quad();
      }
    }
  },
  /** Level bands along the whole wall, each [height, how thick]. */
  course({ paint, box }, { hex, at, out = 0.08 }, { L }) { paint(hex); for (const [y, h] of at) box(0, L, y, y + h, out); },
};
