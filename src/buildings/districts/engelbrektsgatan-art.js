// Pieces of front for Engelbrektsgatan, drawn with the pens of wall-art.js: curved balconies round a corner, stepped gables of stone, dormers, bays of brick with balconies set in beside them.
const N = 8; // steps in half a circle
const GLASS = '#33393d';

export const HEDEN_SIDE = {
  /** Balconies round a corner behind a curved parapet, one at each height in `at`: `r` their radius, the middle of the circle `c` metres inside this wall. */
  rondel({ t, at: put, ux, uy, nx, ny, paint }, { hex, at, r, c, h = 0.95, bars }, { L }) {
    const n = 12, T = 1.65, P = (i, R) => { const a = -T + (2 * T * i) / n; return [L / 2 + R * Math.sin(a), R * Math.cos(a) - c]; };
    const face = (i, R, y0, y1, s, w = 1) => {
      const a = -T + (2 * T * (i + 0.5)) / n, x = Math.sin(a) * s, o = Math.cos(a) * s, p = P(i, R), q = P(i + w, R), [l, m] = s > 0 ? [p, q] : [q, p];
      t.setNormal(ux * x + nx * o, 0, -(uy * x + ny * o)); put(l[0], y0, l[1]); put(m[0], y0, m[1]); put(m[0], y1, m[1]); put(l[0], y1, l[1]); t.quad();
    };
    const level = (i, y, R, q, up) => { const p = [P(i, R), P(i + 1, R), P(i + 1, q), P(i, q)]; t.setNormal(0, up, 0); for (const [u, o] of up > 0 ? p : p.reverse()) put(u, y, o); t.quad(); };
    paint(hex);
    for (const y of at) for (let i = 0; i < n; i++) {
      if (bars) { // open, with a rail on thin bars
        for (const e of [1, -1]) { face(i, r, y - 0.2, y + 0.06, e); face(i, r, y + h - 0.07, y + h, e); for (let k = 0; k < 4; k++) face(i + (k + 0.45) / 4, r, y, y + h, e, 0.1); }
        level(i, y, r, r - 1.7, 1); level(i, y - 0.2, r, r - 1.7, -1); continue;
      }
      face(i, r, y - 0.2, y + h, 1); face(i, r - 0.14, y, y + h, -1); level(i, y + h, r, r - 0.14, 1); level(i, y, r - 0.14, r - 1.7, 1); level(i, y - 0.2, r, r - 1.7, -1); }
  },
  /** A gable of stone in steps with a point on top, standing on the edge of the roof: `m` its middle, `w` wide, `up` high, `back` metres in from the wall, `hex` its edge, `wall` inside. */
  stepped({ t, at: put, nx, ny, paint, box, flat, pane }, { hex, wall, m, w, up, back = 0, deep = 1.6 }, { eaves }) {
    const S = 4, out = 0.12 - back, rear = out - deep, W = (i) => (w / 2) * (1 - i / S) + 0.3, H = up * 0.82;
    for (let i = 0; i < S; i++) {
      const y0 = eaves - 0.2 + (H * i) / S, y1 = eaves - 0.2 + (H * (i + 1)) / S, a = m - W(i), b = m + W(i);
      paint(hex); box(a, b, y0, y1, out, rear); t.setNormal(-nx, 0, ny); put(b, y0, rear); put(a, y0, rear); put(a, y1, rear); put(b, y1, rear); t.quad();
      box(a - 0.06, a + 0.3, y1, y1 + 0.28, out + 0.06, out - 0.3); box(b - 0.3, b + 0.06, y1, y1 + 0.28, out + 0.06, out - 0.3);
      if (i < S - 1) { paint(wall); flat(a + 0.32, b - 0.32, y0, y1 - (i ? 0.12 : 0), out + 0.02); }
    }
    paint(hex); box(m - 0.16, m + 0.16, eaves - 0.2 + H, eaves + up, out, out - 0.32);
    for (const s of w > 5 ? [-1.1, 0, 1.1] : [-0.55, 0.55]) { paint(hex); flat(m + s - 0.45, m + s + 0.45, eaves + 0.4, eaves + H * 0.5, out + 0.035); pane(m + s - 0.34, m + s + 0.34, eaves + 0.5, eaves + H * 0.5 - 0.1, out + 0.05); }
  },
  /** Dormers with a round top on the slope above this wall: `at` their middles, `r` half as wide, `back` metres in. */
  eyelids({ t, at: put, ux, uy, paint, box, flat, quad }, { hex, at, r, back = 0.5, y = 0.75, h = 0.8 }, { eaves }) {
    const y0 = eaves + y, y1 = y0 + h, D = 2.6, P = (m, q, i) => [m - Math.cos((i / N) * Math.PI) * q, y1 + Math.sin((i / N) * Math.PI) * q];
    const half = (m, q, out) => { for (let i = 0; i < N / 2; i++) quad([P(m, q, i), P(m, q, N - i), P(m, q, N - i - 1), P(m, q, i + 1)], out); };
    for (const m of at) {
      paint(hex); box(m - r, m + r, y0, y1, -back, -back - D); half(m, r, -back);
      for (let i = 0; i < N; i++) { const [a, v] = P(m, r, i), [b, w] = P(m, r, i + 1), g = ((i + 0.5) / N) * Math.PI, c = -Math.cos(g); t.setNormal(ux * c, Math.sin(g), -uy * c); put(a, v, -back + 0.12); put(b, w, -back + 0.12); put(b, w, -back - D); put(a, v, -back - D); t.quad(); }
      paint(GLASS); flat(m - r + 0.16, m + r - 0.16, y0 + 0.2, y1, -back + 0.02); half(m, r - 0.16, -back + 0.02); paint('#c9c2b8'); flat(m - 0.03, m + 0.03, y0 + 0.2, y1 + r - 0.2, -back + 0.03);
    }
  },
  /** This wall's part of a low tent of sheet over a round room: from `over` metres outside the wall up to the point `at`, [east, north], `rise` metres higher; `glass`: metres that a small lantern stands on top of it. */
  tent({ t, at: put, nx, ny, paint, flat }, { hex, at, rise, over = 0.4, glass }, { ax, ay, ux, uy, L, eaves }) {
    const m = (at[0] - ax) * ux + (at[1] - ay) * uy, d = (ax - at[0]) * nx + (ay - at[1]) * ny, y = eaves + 0.35, k = (d + over) / d, g = glass ? 0.26 : 0;
    const slope = (k0, y0, k1, y1) => {
      const run = d * (k0 - k1), sl = Math.hypot(run, y1 - y0);
      t.setNormal((nx * (y1 - y0)) / sl, run / sl, (-ny * (y1 - y0)) / sl);
      for (const [q, v, u] of [[k0, y0, 0], [k0, y0, L], [k1, y1, L], [k1, y1, 0]]) put(m + (u - m) * q, v, d * (q - 1));
      t.quad();
    };
    const top = y + rise * (1 - g / k);
    paint(hex); flat(m - m * k, m + (L - m) * k, y - 0.3, y, over); slope(k, y, g, top); if (glass) { paint(GLASS); slope(g, top, 0, top + glass); }
    paint('#d8d5cc'); t.setNormal(0, -1, 0); put(m + (L - m) * k, y - 0.3, over); put(m - m * k, y - 0.3, over); put(0, eaves - 0.02, 0); put(L, eaves - 0.02, 0); t.quad();
  },
  /** Square dormers or long rows of glass in the slope above this wall, each [from, to]. */
  strips({ t, at: put, nx, ny, paint, box, pane }, { hex, at, back = 0.5, y = 0.15, h = 1.5, deep = 3.6 }, { eaves }) {
    const y0 = eaves + y, rear = -back - deep;
    for (const [a, b] of at) {
      const n = Math.max(1, Math.round((b - a) / 1.3)), w = (b - a - 0.24) / n;
      paint(hex); box(a, b, y0, y0 + h, -back, rear); box(a - 0.1, b + 0.1, y0 + h, y0 + h + 0.12, -back + 0.15, rear);
      t.setNormal(-nx, 0, ny); put(b, y0, rear); put(a, y0, rear); put(a, y0 + h + 0.12, rear); put(b, y0 + h + 0.12, rear); t.quad();
      for (let i = 0; i < n; i++) pane(a + 0.12 + i * w + 0.04, a + 0.12 + (i + 1) * w - 0.04, y0 + 0.2, y0 + h - 0.12, -back + 0.02);
    }
  },
  /** `bays`: [from, to, windows side by side], brick (or plaster with `smooth`) under a `lid` of sheet, `out` metres before the wall, from floor `from` up to `up` metres above the eaves; `niches`: [from, to], balconies set into
   * the wall behind parapets in `front`, on floor `low` and all above it. */
  bayed({ paint, brick, flat, box, pane }, { hex, front = hex, frame, bays = [], niches = [], from = 1, low = 1, out = 0.8, up = 0.25, smooth, lid }, { eaves, floors }) {
    const fh = eaves / floors;
    for (const [a, b, n] of bays) {
      const y0 = from * fh, y1 = eaves + up, w = (b - a) / n;
      paint(hex); box(a, b, y0, y1, out); if (!smooth) { brick(hex); flat(a, b, y0, Math.min(y1, eaves - 0.35), out + 0.01); }
      paint(lid ?? hex); box(a - 0.1, b + 0.1, eaves - 0.35, y1 + 0.02, out + 0.12, -0.7);
      for (let k = from; k < floors; k++) for (let i = 0; i < n; i++) { const c = a + i * w + w * 0.16, d = a + (i + 1) * w - w * 0.16, v = k * fh + 0.85, z = (k + 1) * fh - 0.5; paint(frame); flat(c, d, v, z, out + 0.03); pane(c + 0.07, d - 0.07, v + 0.07, z - 0.07, out + 0.045); }
    }
    for (const [a, b] of niches) for (let k = low; k < floors; k++) {
      const y = k * fh; paint('#2e2a28'); flat(a, b, y, y + fh - 0.1, 0.03); pane(a + 0.3, b - 0.3, y + 0.05, y + fh - 0.5, 0.05);
      paint(front); box(a, b, y - 0.15, y + 0.95, 0.95);
    }
  },
};
