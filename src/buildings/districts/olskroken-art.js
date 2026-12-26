// Landmarks in Olskroken, drawn with the pens of wall-art.js: the cinema Flamman, two schools and the railway's house. docs/reference/olskroken-gardahallen.md, where it is told what is a guess.
import { MODERN, ROOF_METAL } from '../styles.js';
import { drum } from '../roofs.js';
import { tools } from './wall-art.js';

const STONE = '#8d8a84', PALE = '#d9d3c4', IRON = '#2e2f31', YELLOW = '#b99b69', DARK = '#6f3a2d';

/** Pens for another wall of the same house, from `a` to `b`, [east, north], with its outside on the right; `eaves`: the height of its top. */
function side({ t }, { base, cap }, a, b, eaves) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { L, ...tools(t, { ax: a[0], ay: a[1], ux: (b[0] - a[0]) / L, uy: (b[1] - a[1]) / L, base, cap, L, eaves }) };
}

/** The paint of a sheet roof. */
const sheeting = (t, cap) => (hex) => { t.setColor(cap.set(hex)); t.setFac(ROOF_METAL, 7, 0, 0); };

/** Half a disc: `arc(i, q)` is the point `i` of 12 on its round edge, `q` its radius. */
function halfDisc({ quad }, arc, q, out) {
  for (let i = 0; i < 6; i++) quad([arc(i, q), arc(12 - i, q), arc(11 - i, q), arc(i + 1, q)], out);
}

/** A window from `a` to `b` with a frame, a cross and a sill. */
function window({ paint, flat, pane, box }, a, b, y0, y1, frame = PALE) {
  const m = (a + b) / 2, y = y1 - (y1 - y0) * 0.32;
  paint(frame); flat(a, b, y0, y1, 0.03); pane(a + 0.07, b - 0.07, y0 + 0.07, y1 - 0.07, 0.045);
  paint(frame); flat(m - 0.035, m + 0.035, y0, y1, 0.06); flat(a, b, y - 0.035, y + 0.035, 0.06);
  paint('#9c978c'); box(a - 0.08, b + 0.08, y0 - 0.12, y0, 0.12);
}

/** A flat arch of upright bricks over a window, with yellow ends and a yellow middle. */
function lintel({ paint, flat }, a, b, y) {
  paint(DARK); flat(a - 0.12, b + 0.12, y, y + 0.32, 0.035);
  paint(YELLOW); for (const [u, v] of [[a - 0.12, a + 0.1], [(a + b) / 2 - 0.1, (a + b) / 2 + 0.1], [b - 0.1, b + 0.12]]) flat(u, v, y - 0.05, y + 0.37, 0.04);
}

export const OLSKROKEN = {
  /** Smooth plaster over a dark foot. `path`: corners of the outline, [east, north], along which one band of tall windows runs without a break, its lower edge from `low[0]` up to `low[1]`, its upper edge at `top`; it ends `rest`
   * metres after the last corner but one, over a door. */
  flamman({ paint, plaster, flat, quad, box, pane }, { wall, path = [], low, top, rest }, { ax, ay, L, foot, eaves, ground }) {
    const floor = (s) => ground(Math.min(1, Math.max(0, s / L)));
    plaster(wall); flat(0, L, foot, eaves, 0.02);
    paint('#6b6861'); quad([[-0.04, foot], [L + 0.04, foot], [L + 0.04, floor(L) + 0.45], [-0.04, floor(0) + 0.45]], 0.06); // a little wider than the wall, or slits stay open round the curve
    paint('#4b4c50'); box(-0.06, L + 0.06, eaves - 0.16, eaves + 0.03, 0.14);
    const i = path.findIndex((p, k) => k + 1 < path.length && Math.hypot(p[0] - ax, p[1] - ay) < 0.3);
    if (i >= 0) {
      const far = [0]; for (let k = 1; k < path.length; k++) far.push(far[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
      const whole = far.at(-2) + rest, end = i === path.length - 2 ? rest : L, edge = (u) => low[0] + ((low[1] - low[0]) * (far[i] + u)) / whole, n = Math.max(1, Math.round(end / 0.85));
      for (let k = 0; k < n; k++) { // some of them with a curtain drawn
        const a = (k * end) / n, b = a + end / n;
        pane(a, b, edge(a), top, 0.03, ['#3a4144', '#777a78', '#8f908a', '#565c5e', '#3a4144'][(i * 3 + k * 2) % 5]);
      }
      plaster(wall); quad([[0, edge(0) - 0.2], [end, edge(end) - 0.2], [end, edge(end)], [0, edge(0)]], 0.05);
      paint('#4b4a47'); for (let k = 0; k <= n; k++) { const u = Math.min(end - 0.03, Math.max(0.03, (k * end) / n)); flat(u - 0.03, u + 0.03, edge(u), top, 0.06); }
      flat(0, end, top - 0.06, top, 0.06);
      paint('#efeade'); quad([[0, edge(0) - 0.06], [end, edge(end) - 0.06], [end, edge(end) + 0.04], [0, edge(0) + 0.04]], 0.09);
      if (end < L) {
        flat(end - 0.05, end + 0.08, edge(end) - 0.06, top + 0.05, 0.09);
        const m = end - 0.9, sill = floor(m) + 0.55;
        paint('#4a3a2e'); flat(m - 0.55, m + 0.55, sill, sill + 2.2, 0.05); pane(m - 0.35, m + 0.35, sill + 0.9, sill + 2, 0.06);
        paint('#a29d92'); for (let k = 0; k < 3; k++) box(m - 0.8, m + 0.8, floor(m) - 0.3, sill - k * 0.18, 0.7 + k * 0.32);
      }
    }
  },
  /** Flamman's two double doors under a thin roof that swings upwards; `edge`: its corners, [east, north], those on the wall first and last. */
  flammanEntrance({ t, paint, flat, pane }, { edge }, { L, base, ground }) {
    for (const s of [1 / 3, 2 / 3]) {
      const m = L * s, y = ground(s);
      paint('#4a3a2e'); flat(m - 0.95, m + 0.95, y, y + 2.35, 0.07);
      for (const e of [-0.48, 0.48]) pane(m + e - 0.34, m + e + 0.34, y + 0.75, y + 2.15, 0.08);
    }
    const y = ground(0.5) + 2.9, p = edge.map(([x, n], k) => [x, n, y + (k && k < edge.length - 1 ? 0.35 : 0)]), v = ([x, n, h], up) => t.vert(x, base + h + up, -n, 1, 1, 2, 9);
    paint('#efeade');
    for (let k = 1; k + 1 < p.length; k++) {
      t.setNormal(0, 1, 0); for (const q of [p[0], p[k], p[k + 1], p[k + 1]]) v(q, 0.18); t.quad();
      t.setNormal(0, -1, 0); for (const q of [p[k + 1], p[k], p[0], p[0]]) v(q, 0); t.quad();
    }
    for (let k = 0; k + 1 < p.length; k++) {
      const [a, b] = [p[k], p[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      t.setNormal((b[1] - a[1]) / l, 0, (b[0] - a[0]) / l); v(a, 0); v(b, 0); v(b, 0.18); v(a, 0.18); t.quad();
    }
  },
  /** Red brick with yellow in the arches over its narrow windows. `rows`: [sill, top] of the windows of each floor, on a wall under a gable (`gable`: how steep) one window in place of two in the last;
   * `every`: metres from one to the next, `door`: at this part of the wall. */
  redberg(pens, { wall, rows, every, gable, door }, { L, foot, eaves, ground }) {
    const { paint, brick, flat, quad, box, pane } = pens, n = Math.max(1, Math.round(L / every)), bw = L / n, W = 1.15;
    brick(wall); flat(0, L, foot, eaves, 0.02);
    paint(STONE); box(0, L, foot, 0.5, 0.1);
    const belt = rows[0][1] + 0.62;
    paint(DARK); box(0, L, belt, belt + 0.14, 0.1); box(0, L, belt + 0.26, belt + 0.38, 0.14); paint(YELLOW); flat(0, L, belt + 0.14, belt + 0.26, 0.05);
    rows.forEach(([y0, y1], k) => {
      const at = gable && k === rows.length - 1 ? [L / 2] : Array.from({ length: n }, (_, i) => (i + 0.5) * bw);
      for (const m of at) {
        if (door && !k && Math.abs(m - door * L) < bw / 2) {
          const g = ground(door); paint(PALE); flat(m - 1, m + 1, g, y1, 0.11); paint('#4d3a2b'); flat(m - 0.85, m + 0.85, g, g + 2.5, 0.125); pane(m - 0.85, m + 0.85, g + 2.65, y1 - 0.12, 0.125); // clear of the foot
          paint('#a29d92'); box(m - 1.3, m + 1.3, g - 0.3, g + 0.16, 1.1);
        } else window(pens, m - W / 2, m + W / 2, y0, y1);
        lintel(pens, m - W / 2, m + W / 2, y1);
      }
    });
    if (gable) { // little arches climb along its edges, a block of stone sits on the point
      const up = (gable * L) / 2, N = 9;
      for (const e of [-1, 1]) {
        const u = (s) => L / 2 + e * (1 - s) * (L / 2), line = (s, d) => eaves + up * s - d, strip = (a, b, d0, d1, o) => { const p = [[u(a), line(a, d1)], [u(b), line(b, d1)], [u(b), line(b, d0)], [u(a), line(a, d0)]]; quad(e < 0 ? p : [p[1], p[0], p[3], p[2]], o); };
        paint(DARK); strip(0, 1, 0.1, 0.35, 0.12);
        for (let i = 0; i < N; i++) strip((i + 0.2) / N, (i + 0.65) / N, 0.35, 0.75, 0.08);
      }
      paint(STONE); box(L / 2 - 0.25, L / 2 + 0.25, eaves + up - 0.3, eaves + up + 0.75, 0.2, -0.35);
    } else {
      paint(DARK); box(0, L, eaves - 0.3, eaves - 0.05, 0.16);
      const N = Math.round(L / 0.6); for (let i = 0; i < N; i++) flat(((i + 0.25) * L) / N, ((i + 0.75) * L) / N, eaves - 0.62, eaves - 0.3, 0.06);
    }
  },
  /** The railway's house: red brick patterned in yellow over a striped ground floor and a cellar of hewn stone; windows in pairs. `yard`: plain red brick over the stone foot, windows and a door; `free`: metres without windows at the corner with the
   * tower, there the wall begins, or with `end` it ends. */
  railway(pens, { wall, yard, free = 0, end }, { L, foot, eaves, ground }) {
    const { paint, brick, flat, box } = pens, from = end ? 0 : free, to = end ? L - free : L, n = Math.max(1, Math.round((to - from) / 4.1)), bw = (to - from) / n;
    const tall = 1.95;
    brick(wall); flat(0, L, foot, eaves, 0.02);
    patterned(pens, 0, L, foot, eaves, yard);
    for (let i = 0; i < n; i++) for (const e of [-0.78, 0.78]) {
      const m = from + (i + 0.5) * bw + e, a = m - 0.5, b = m + 0.5;
      OLD_ROWS.forEach((y) => { window(pens, a, b, y, y + tall, '#cfc6b2'); if (!yard) lintel(pens, a, b, y + tall); });
      if (!yard) { paint('#23272a'); flat(m - 0.35, m + 0.35, 0.35, 0.95, 0.12); paint(YELLOW); flat(m - 0.45, m + 0.45, 0.95, 1.1, 0.12); }
    }
    if (yard) { const m = bw * Math.floor(n / 2), g = ground(m / L), h = Math.max(g + 2.3, 2.6); if (m) { paint('#bdb39c'); flat(m - 0.72, m + 0.72, g, h + 0.2, 0.15); paint('#4a3527'); flat(m - 0.55, m + 0.55, g, h, 0.16); } }
    else { const N = Math.round(L / 0.55); paint('#5d3228'); for (let i = 0; i < N; i++) flat(((i + 0.2) * L) / N, ((i + 0.8) * L) / N, eaves - 0.85, eaves - 0.45, 0.05); box(0, L, eaves - 0.45, eaves - 0.2, 0.18); }
  },
  /** The round tower on the corner of the railway's house, before the wall that cuts it off. `r`: its radius, `back`: how far its middle lies behind that wall, `up`: metres above the eaves, `sheet`: its flat cone. */
  railwayTower(pens, { wall, r, back, up, sheet }, w) {
    const { t, nx, ny, ux, uy } = pens, { ax, ay, L, foot, eaves, base, cap } = w, N = 14, cx = ax + (ux * L) / 2 - nx * back, cy = ay + (uy * L) / 2 - ny * back, top = eaves + up;
    const turn = Math.atan2(ny, nx), p = (k, q) => [cx + Math.cos(turn + ((k - 0.5) * 2 * Math.PI) / N) * q, cy + Math.sin(turn + ((k - 0.5) * 2 * Math.PI) / N) * q];
    const ring = (q, y0, y1, q1 = q) => drum(t, cx, cy, N, turn, q, base + y0, q1, base + y1);
    for (let k = -4; k <= 4; k++) {
      const s = side(pens, w, p(k, r), p(k + 1, r), top);
      s.brick(wall); s.flat(0, s.L, foot, top, 0);
      patterned(s, -0.04, s.L + 0.04, foot, top); // a little wider than its side, or the courses leave slits between them
      if (k % 2 === 0) for (const y of OLD_ROWS) { window(s, s.L / 2 - 0.5, s.L / 2 + 0.5, y, y + 1.95, '#cfc6b2'); lintel(s, s.L / 2 - 0.5, s.L / 2 + 0.5, y + 1.95); }
      s.paint('#5d3228'); for (let i = 0; i < 3; i++) s.flat(((i + 0.2) * s.L) / 3, ((i + 0.8) * s.L) / 3, top - 1, top - 0.5, 0.05);
    }
    // The balcony of iron over the ground floor: its floor, and rails between posts.
    const q = r + 1.15, y = OLD_ROWS[1] - 0.45;
    for (let k = -4; k <= 4; k++) {
      const s = side(pens, w, p(k, q), p(k + 1, q), top), [a, b] = [p(k, r), p(k + 1, r)], [c, d] = [p(k, q), p(k + 1, q)];
      s.paint(IRON); s.flat(0, s.L, y - 0.18, y, 0);
      for (const [h, e] of [[0, 1], [-0.18, -1]]) { t.setNormal(0, e, 0); for (const [x, n] of e > 0 ? [c, d, b, a] : [a, b, d, c]) t.vert(x, base + y + h, -n, 1, 1, 2, 9); t.quad(); }
      for (const h of [0.12, 0.55, 1]) s.flat(0, s.L, y + h - 0.025, y + h + 0.025, 0);
      for (let i = 0; i < 9; i++) s.flat((i * s.L) / 9, (i * s.L) / 9 + (i ? 0.025 : 0.06), y, y + 1, 0.005);
    }
    const metal = sheeting(t, cap);
    pens.paint('#5d3228'); ring(r, top - 0.5, top - 0.2, r + 0.35); ring(r + 0.35, top - 0.2, top); ring(r + 0.35, top, top, r + 0.45);
    metal(sheet); ring(r + 0.45, top, top + 0.12); ring(r + 0.45, top + 0.12, top + 2.5, 0.5); ring(0.5, top + 2.5, top + 2.9, 0.4); ring(0.6, top + 2.9, top + 3.2, 0.02);
  },
  /** Ånässkolan's clock tower: before the wall and a floor higher, three windows side by side on each floor over an arch of rough stone, a clock under a round gable, a low dome, a lantern and a thin spire.
   * `m`: its middle on the wall, `half`: half its width, `out` and `back`: how far it stands before the wall and goes back, `top`: its eaves, metres above those of the house; `rows`: [sill, top]. */
  schoolTower(pens, { wall, m, half, out, back, top: more, rows, sheet, green }, w) {
    const { t, ux, uy, nx, ny } = pens, { ax, ay, foot, eaves, base, cap, ground, L } = w, top = eaves + more, P = (u, d) => [ax + ux * u + nx * d, ay + uy * u + ny * d];
    const ring = [P(m - half, out), P(m + half, out), P(m + half, -back), P(m - half, -back)], g = ground(m / L);
    for (let k = 0; k < 4; k++) {
      const s = side(pens, w, ring[k], ring[(k + 1) % 4], top), y0 = k === 2 ? eaves : foot;
      s.brick(wall); s.flat(0, s.L, y0, top, 0);
      s.paint('#d8cba6'); s.flat(0, s.L, top - 1.5, top - 0.1, 0.02); s.box(0, s.L, top - 1.6, top - 1.45, 0.08);
      if (k) continue;
      const c = s.L / 2, r = 1.6, rim = r + 0.6;
      s.paint('#d8cba6'); for (const [a, b] of [[0, c - rim], [c + rim, s.L]]) s.box(a, b, rows[0][0] - 1.45, rows[0][0] - 1.2, 0.12); // on both sides of the arch
      for (const [a, b] of rows) {
        s.paint('#d8cba6'); s.flat(c - 2.75, c + 2.75, b + 0.1, b + 0.35, 0.03); s.box(c - 2.75, c + 2.75, a - 0.25, a - 0.1, 0.1);
        for (const e of [-1.75, 0, 1.75]) window(s, c + e - 0.6, c + e + 0.6, a, b);
      }
      const spring = g + 2.1, K = 12, arc = (i, q) => [c - Math.cos((i * Math.PI) / K) * q, spring + Math.sin((i * Math.PI) / K) * q]; // the door in its arch
      s.plaster('#b5ad98'); s.flat(c - rim, c + rim, foot, spring, 0.05); halfDisc(s, arc, rim, 0.05);
      s.paint('#8f8874'); for (let i = 0; i < K; i++) { const [a, b, d, e] = [arc(i + 0.94, r), arc(i + 0.94, rim), arc(i + 1, rim), arc(i + 1, r)]; s.quad([a, e, d, b], 0.06); }
      s.paint('#5a4534'); s.flat(c - r, c + r, g, spring, 0.07); s.paint('#3a4144'); halfDisc(s, arc, r, 0.07);
      s.paint('#453527'); for (const e of [-1.4, -0.7, 0, 0.7, 1.4]) s.flat(c + e - 0.05, c + e + 0.05, g, spring + Math.sqrt(r * r - e * e) - 0.05, 0.085); s.flat(c - r, c + r, spring - 0.1, spring + 0.1, 0.085);
      for (const e of [-1.05, -0.35, 0.35, 1.05]) s.pane(c + e - 0.24, c + e + 0.24, g + 0.95, g + 1.9, 0.085);
    }
    const [cx, cy] = P(m, (out - back) / 2), deep = (out + back) / 2, metal = sheeting(t, cap);
    // The edge of the roof, drawn on all four sides, and a gently rising skirt up to the dome.
    const o = 0.65, lip = (q, h) => [[-half - q, deep + q], [half + q, deep + q], [half + q, -deep - q], [-half - q, -deep - q]].map(([u, d]) => [cx + ux * u + nx * d, cy + uy * u + ny * d, h]);
    const v = ([x, n, h]) => t.vert(x, base + h, -n, 1, 1, 2, 9), band = (a, b, up) => { for (let k = 0; k < 4; k++) { const i = (k + 1) % 4, p = a[k], q = a[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), f = Math.sqrt(1 - up * up); t.setNormal((f * (q[1] - p[1])) / l, up, (f * (q[0] - p[0])) / l); v(p); v(q); v(b[i]); v(b[k]); t.quad(); } };
    metal('#6e3b34'); band(lip(0, top - 0.15), lip(o, top - 0.05), -0.95); band(lip(o, top - 0.05), lip(o, top + 0.25), 0);
    metal(sheet); band(lip(o, top + 0.25), lip(-half * 0.6, top + 1.1), 0.97);
    const round = (n, c) => { for (let i = 0; i + 1 < c.length; i++) drum(t, cx, cy, n, 0.2, c[i][0], base + top + c[i][1], c[i + 1][0], base + top + c[i + 1][1]); }; // `c`: [radius, metres above the eaves] from below
    const R = Math.min(half, deep) * 0.88;
    round(16, [[R, 0.4], [R * 0.99, 1.4], [R * 0.88, 2.5], [R * 0.64, 3.4], [R * 0.36, 3.95], [0.3, 4.2]]);
    pens.paint('#3b3531'); round(8, [[0.75, 3.9], [0.75, 6.2]]);
    pens.paint('#d8cba6'); for (let k = 0; k < 8; k++) drum(t, cx + Math.cos((k * Math.PI) / 4) * 1.15, cy + Math.sin((k * Math.PI) / 4) * 1.15, 4, 0, 0.13, base + top + 3.8, 0.13, base + top + 6.2);
    metal(sheet); round(8, [[1.45, 3.7], [1.35, 4.15]]);
    metal(green); round(8, [[1.55, 6.1], [1.55, 6.25], [0.95, 6.7], [0.62, 7.6], [0.02, 11.2]]);
    // The round gable with the clock, before the dome.
    const f = side(pens, w, ring[0], ring[1], top), c = f.L / 2, y = top + 0.25, K = 12, q = 2, arc = (i, k) => [c - Math.cos((i * Math.PI) / K) * k, y + Math.sin((i * Math.PI) / K) * k * 0.86];
    metal(sheet); for (let i = 0; i < K; i++) { const [a, b] = [arc(i, q), arc(i + 1, q)], a0 = Math.cos(((i + 0.5) * Math.PI) / K), b0 = Math.sin(((i + 0.5) * Math.PI) / K); t.setNormal(-ux * a0, b0, uy * a0); for (const [e, d] of [[a, 0.72], [b, 0.72], [b, -2.2], [a, -2.2]]) f.at(e[0], e[1], d); t.quad(); }
    f.paint('#6e3b34'); halfDisc(f, arc, q, 0.7); f.paint('#d8cba6'); halfDisc(f, arc, q - 0.22, 0.71);
    const dial = (k, hex, d) => { f.paint(hex); const D = 8, z = (i) => [c + Math.cos((i * Math.PI) / D + 0.0001) * k, y + 0.85 + Math.sin((i * Math.PI) / D) * k]; for (let i = 0; i < D; i++) f.quad([z(-i), z(i), z(i + 1), z(-i - 1)], d); };
    dial(0.92, '#6b5a3c', 0.72); dial(0.8, '#ece8dc', 0.735); f.paint(IRON); f.flat(c - 0.03, c + 0.03, y + 0.85, y + 1.5, 0.75); f.flat(c, c + 0.42, y + 0.82, y + 0.88, 0.75);
  },
};

const OLD_ROWS = [2.15, 5.65, 9.05, 12.45]; // the sills of the railway's house, m

/** Its pale and red courses from `a` to `b`: stripes on the ground floor, thin lines above; in the yard only the stone foot. */
function patterned({ paint, plaster, flat, box }, a, b, foot, eaves, plain) {
  plaster('#8f8b83'); flat(a, b, foot, 1.35, 0.1); paint('#a6a096'); box(a, b, 1.35, 1.5, 0.14);
  if (plain) return;
  paint(YELLOW);
  for (let y = 1.75; y < 4.6; y += 0.52) flat(a, b, y, y + 0.24, 0.025);
  for (const y of OLD_ROWS.slice(1)) { flat(a, b, y + 0.35, y + 0.47, 0.025); flat(a, b, y + 1.45, y + 1.57, 0.025); }
  paint(DARK); box(a, b, 4.85, 5.05, 0.12); flat(a, b, 8.25, 8.45, 0.05); flat(a, b, 11.65, 11.85, 0.05);
}
