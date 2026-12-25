// Pieces of front for Kvarteret Johanna, drawn with the pens of wall-art.js: a steep roof with windows let into it, arches over two floors,
// a high entrance, a bay window, a rounded awning, rails round the terraces.
import { MODERN } from '../styles.js';

export const JOHANNA = {
  /** A steep roof of sheet above the wall, `back` metres in from its edge, `run` deep and `rise` high, with `rows` of windows every `every` metres.
   * `hip`: [metres at the start, at the end] by which the upper edge is shorter, where the roof goes on round a corner; the windows keep between them. */
  slope({ t, at, nx, ny, paint, flat }, { hex, back = 0, run, rise, rows = 0, every, w, hip = [0, 0] }, { ux, uy, L, eaves, cap }) {
    const len = Math.hypot(run, rise), a = rise / len, b = run / len, from = hip[0], room = L - hip[0] - hip[1], n = Math.max(1, Math.round(room / every)), P = (u, s, d) => [u, eaves + rise * s + b * d, -back - run * s + a * d];
    const sheet = (u0, u1, s0, s1, d) => { t.setNormal(nx * a, b, -ny * a); for (const [u, s] of [[u0, s0], [u1, s0], [u1, s1], [u0, s1]]) at(...P(u, s, d), u, s * len, L, len); t.quad(); };
    paint(hex);
    if (back) flat(0, L, eaves - 0.75, eaves, -back); // from the deck of the terrace up to the foot of the slope
    t.setNormal(nx * a, b, -ny * a); for (const [u, s] of [[0, 0], [L, 0], [L - hip[1], 1], [hip[0], 1]]) at(...P(u, s, 0)); t.quad();
    for (const [u, s, turns] of [[0, -1, hip[0]], [L, 1, hip[1]]]) { if (turns) continue; t.setNormal(ux * s, 0, -uy * s); const p = [[eaves, -back], [eaves, -back - run], [eaves + rise, -back - run], [eaves + rise, -back - run]]; for (const [y, o] of s > 0 ? p : p.reverse()) at(u, y, o); t.quad(); }
    paint('#8f9493'); for (let u = 1.2; u < L; u += 1.2) sheet(u - 0.02, u + 0.02, 0, Math.min(1, hip[0] ? u / hip[0] : 1, hip[1] ? (L - u) / hip[1] : 1), 0.03); // standing seams
    for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) {
      const m = from + ((i + 0.5) * room) / n, s0 = (k + 0.22) / rows, s1 = (k + 0.78) / rows;
      paint('#54585a'); sheet(m - w / 2 - 0.12, m + w / 2 + 0.12, s0 - 0.03, s1 + 0.03, 0.05);
      t.setColor(cap.set('#3a4144')); t.setFac(MODERN, 200, 1, 0); sheet(m - w / 2, m + w / 2, s0, s1, 0.07);
      paint('#54585a'); for (let q = 1; q < w / 1.2; q++) sheet(m - w / 2 + q * 1.2 - 0.04, m - w / 2 + q * 1.2 + 0.04, s0, s1, 0.09);
    }
  },
  /** The two lowest floors as segmental arches in brick, their stones and the piers' edges in `dark`, with glass and `frame` between and a balcony of `steel` above. */
  arches({ paint, brick, quad, flat, pane, box }, { wall, dark, frame, every, steel }, { L, foot, eaves, floors }) {
    const top = (2 * eaves) / floors, n = Math.max(1, Math.round(L / every)), bw = L / n, hw = bw / 2 - 0.62, rise = Math.min(1.1, hw * 0.45), arch = 0.45, spring = top - 0.5 - arch - rise, mid = top / 2, N = 10;
    const Y = (x) => spring + rise * (1 - x * x), X = (i) => (2 * i) / N - 1;
    for (let q = 0; q < n; q++) {
      const m = (q + 0.5) * bw;
      brick(wall);
      for (const [a, b] of [[q * bw, m - hw], [m + hw, (q + 1) * bw]]) flat(a, b, foot, top, 0.12);
      for (let i = 0; i < N; i++) quad([[m + hw * X(i), Y(X(i))], [m + hw * X(i + 1), Y(X(i + 1))], [m + hw * X(i + 1), top], [m + hw * X(i), top]], 0.12);
      brick(dark);
      for (const s of [-1, 1]) flat(m + s * hw + Math.min(0, s * 0.24), m + s * hw + Math.max(0, s * 0.24), foot, spring, 0.14);
      for (let i = 0; i < N; i++) quad([[m + hw * X(i), Y(X(i))], [m + hw * X(i + 1), Y(X(i + 1))], [m + (hw + 0.24) * X(i + 1), Y(X(i + 1)) + arch], [m + (hw + 0.24) * X(i), Y(X(i)) + arch]], 0.14);
      paint(frame); flat(m - hw, m + hw, foot, spring, 0.03); for (let i = 0; i < N; i++) quad([[m + hw * X(i), spring], [m + hw * X(i + 1), spring], [m + hw * X(i + 1), Y(X(i + 1))], [m + hw * X(i), Y(X(i))]], 0.03);
      const g = hw - 0.14, k = Math.max(2, Math.round((2 * g) / 1.5));
      for (let i = 0; i < k; i++) { const a = m - g + (2 * g * i) / k + 0.05, b = m - g + (2 * g * (i + 1)) / k - 0.05; pane(a, b, 0.12, mid - 0.75, 0.05); pane(a, b, mid + 0.2, Y(Math.max(Math.abs(a - m), Math.abs(b - m)) / hw) - 0.12, 0.05); }
    }
    paint(steel); box(0, L, top - 0.12, top + 0.1, 0.95); box(0, L, top + 1.05, top + 1.1, 0.95, 0.9);
    for (let i = 0, k = Math.round(L / 1.4); i <= k; i++) { const u = Math.min(L - 0.04, (L * i) / k); box(u, u + 0.04, top + 0.1, top + 1.05, 0.94, 0.9); }
  },
  /** The ground floor as an arcade of marble: flat arches on fat round columns, `D` metres before the glass. `ends`: how far it goes on at the start and the end,
   * to meet the one round the corner; 0 where it stops. */
  arcade({ t, at, ux, uy, nx, ny, paint, marble, quad, flat, pane }, { wall, dark, frame, every, ends = [0, 0] }, { L, foot, eaves, floors }) {
    const D = 0.5, R = 0.42, AXIS = D - R, top = eaves / floors, n = Math.max(1, Math.round(L / every)), bw = L / n, hw = bw / 2 - 0.55, rise = 0.55, spring = top - 0.3 - rise, N = 10, from = -ends[0], to = L + ends[1];
    const X = (i) => (2 * i) / N - 1, Y = (x) => spring + rise * (1 - x * x);
    paint(frame); flat(0, L, foot, top, 0.03);
    for (let q = 0; q < n; q++) {
      const m = (q + 0.5) * bw, k = Math.max(2, Math.round((2 * hw) / 1.5)), P = (i, d = 0) => [m + (hw + d) * X(i), Y(X(i)) + d];
      for (let i = 0; i < k; i++) pane(m - hw + (2 * hw * i) / k + 0.05, m - hw + (2 * hw * (i + 1)) / k - 0.05, 0.1, top - 0.35, 0.05);
      marble(wall);
      for (const [a, b] of [[q ? q * bw : from, m - hw], [m + hw, q < n - 1 ? (q + 1) * bw : to]]) flat(a, b, spring, top, D);
      for (let i = 0; i < N; i++) quad([P(i), P(i + 1), [P(i + 1)[0], top], [P(i)[0], top]], D);
      marble(dark); for (let i = 0; i < N; i++) quad([P(i), P(i + 1), P(i + 1, 0.18), P(i, 0.18)], D + 0.02);
      paint(dark); // what one sees from below
      for (let i = 0; i < N; i++) { const [a, y0] = P(i), [b, y1] = P(i + 1), l = Math.hypot(b - a, y1 - y0), s = (y1 - y0) / l; t.setNormal(ux * s, -(b - a) / l, -uy * s); at(b, y1, D); at(a, y0, D); at(a, y0, 0); at(b, y1, 0); t.quad(); }
      t.setNormal(0, -1, 0); for (const [a, b] of [[q ? q * bw : from, m - hw], [m + hw, q < n - 1 ? (q + 1) * bw : to]]) { at(b, spring, D); at(a, spring, D); at(a, spring, 0); at(b, spring, 0); t.quad(); }
    }
    marble(wall);
    for (let q = 0; q <= n; q++) {
      if (q === n && ends[1]) continue; // the wall round the corner draws that column
      const corner = q === 0 && ends[0], m = corner ? (-ends[0] * AXIS) / D : q === 0 ? R : q === n ? L - R : q * bw;
      const M = 14, arc = corner ? 360 : 260, turn = (i) => ((i / M - 0.5) * arc * Math.PI) / 180;
      for (let i = 0; i < M; i++) {
        const put = (j, y) => { const a = turn(j), s = Math.sin(a), c = Math.cos(a); t.setNormal(ux * s + nx * c, 0, -(uy * s + ny * c)); at(m + R * s, y, AXIS + R * c, q * 3.7 + a * R, y, L, eaves); };
        put(i, foot); put(i + 1, foot); put(i + 1, spring); put(i, spring); t.quad();
      }
    }
    paint(wall); t.setNormal(0, 1, 0); at(from, top, D); at(to, top, D); at(to, top, 0); at(from, top, 0); t.quad();
    if (!ends[0]) { t.setNormal(-ux, 0, uy); at(0, spring, 0); at(0, spring, D); at(0, top, D); at(0, top, 0); t.quad(); }
    if (!ends[1]) { t.setNormal(ux, 0, -uy); at(L, spring, D); at(L, spring, 0); at(L, top, 0); at(L, top, D); t.quad(); }
  },
  /** The two lowest floors as `n` openings from the pavement up, between pillars of stone. */
  portal({ paint, flat, pane, box }, { wall, frame, n }, { L, foot, eaves, floors }) {
    const top = (2 * eaves) / floors, bw = (L - 1.6) / n;
    paint(wall); flat(0, L, foot, top, 0.03);
    for (let i = 0; i < n; i++) {
      const a = 0.8 + i * bw + 0.2, b = a + bw - 0.4;
      paint(frame); flat(a, b, foot, top - 0.75, 0.05); pane(a + 0.08, b - 0.08, 0.05, top / 2 - 0.35, 0.07); pane(a + 0.08, b - 0.08, top / 2 + 0.2, top - 0.85, 0.07);
    }
    paint(wall); for (let i = 0; i <= n; i++) box(0.8 + i * bw - 0.2, 0.8 + i * bw + 0.2, foot, top - 0.75, 0.3);
  },
  /** A wide bay window from `y` up, its middle `at` metres from the start of the wall, or from its end. */
  oriel({ t, at: put, nx, ny, paint, pane, box, quad }, { hex, roof, at, w, y, h }, { L }) {
    const m = at < 0 ? L + at : at, a = m - w / 2, b = m + w / 2, D = 1.1, H = y + h;
    paint(hex); box(a, b, y, H, D); pane(a + 0.2, m - 0.15, y + 0.9, H - 0.3, D + 0.02); pane(m + 0.15, b - 0.2, y + 0.9, H - 0.3, D + 0.02);
    paint(roof); t.setNormal(nx * 0.6, 0.8, -ny * 0.6); for (const [u, v, o] of [[a - 0.1, H, D + 0.1], [b + 0.1, H, D + 0.1], [b - 0.3, H + 0.8, 0], [a + 0.3, H + 0.8, 0]]) put(u, v, o); t.quad();
  },
  /** A rounded awning of cloth over an entrance. */
  hood({ t, at: put, ux, uy, nx, ny, paint }, { hex, at, w, y, r }, { L }) {
    const m = at < 0 ? L + at : at, a = m - w / 2, b = m + w / 2, p = (i) => [y + r * Math.sin((i * Math.PI) / 10), r * Math.cos((i * Math.PI) / 10)];
    paint(hex);
    for (let i = 0; i < 5; i++) {
      const [y0, o0] = p(i), [y1, o1] = p(i + 1), c = Math.cos(((i + 0.5) * Math.PI) / 10), s = Math.sin(((i + 0.5) * Math.PI) / 10);
      t.setNormal(nx * c, s, -ny * c); put(a, y0, o0); put(b, y0, o0); put(b, y1, o1); put(a, y1, o1); t.quad();
      for (const [u, d] of [[a, -1], [b, 1]]) { t.setNormal(ux * d, 0, -uy * d); const q = [[y0, o0], [y, 0], [y, 0], [y1, o1]]; for (const [v, o] of d > 0 ? q : q.reverse()) put(u, v, o); t.quad(); }
    }
  },
  /** A flat canopy along the whole wall, its lower side `y` metres up, and on round the corner at its end. */
  ledge({ paint, box }, { hex, y }, { L }) { paint(hex); box(0, L + 0.9, y, y + 0.35, 0.9); },
  /** A thin rail along the edge of a terrace on top of the wall. */
  rail({ paint, box }, { hex }, { L, eaves }) {
    paint(hex); box(0, L, eaves + 0.95, eaves + 1.02, -0.1, -0.16);
    for (let i = 0, k = Math.round(L / 1.3); i <= k; i++) { const u = Math.min(L - 0.04, (L * i) / k); box(u, u + 0.04, eaves, eaves + 0.95, -0.11, -0.15); }
  },
};
