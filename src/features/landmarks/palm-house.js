// Palmhuset in Trädgårdsföreningen, 1878: a white glasshouse of iron with a tall middle, wings and end houses, all vaulted, and a porch.
// You look between the white posts at the plants; the vaults are milky. Plan: map data (landmarks/palm-house-plan.js). Heights, bays,
// lanterns and colours are read off photographs, used as reference only; the back is assumed to look like the front, on a brick foot.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { END, MAIN, PALM_HOUSE, PANES, PORCH, WING } from '../../landmarks/palm-house-plan.js';

const WHITE = paint('#e9e8e0', 'smooth'), PANEL = paint('#cbcac3', 0), RIB = paint('#d3d6d1', 0), FOOT = paint('#8f7565', 'brick'), KERB = paint('#a7a39a', 'step'), FLOOR = paint('#6f685e', 'step');
const MILK = ['#7f8987', '#7a8482', '#858e8b', '#757f7e', '#808985'].map((h) => paint(h, 0)), INSIDE = paint('#8f9a93', 0), CLEAR = ['#9fabac', '#99a6a8', '#a5b0af'].map((h) => paint(h, 0));
const LEAF = ['#3d5a2b', '#4d6b34', '#5c7a3f', '#344f29', '#6a8246'].map((h) => paint(h, 0)), BARK = paint('#5e4a38', 0), TUB = paint('#24211f', 0), HOOP = paint('#8d8f8e', 0), PANE = paint('#38453f', 'pane'), SEAT = paint('#6d4f38', 'wood'), IRON = paint('#1f2221', 0), KNOB = paint('#8b8878', 0);

// In front of the wings, on both sides of the porch: palms in tubs, tables with benches.
const TUBS = [8.2, 10.9, 13.7, 16.6, 19.6], TABLES = [9.55, 15.1], FURNISHED = [-1, 1].flatMap((s) => [...TUBS.map((u) => rect(s * u - 0.4, s * u + 0.4, 6.95, 7.75)), ...TABLES.map((u) => rect(s * u - 0.85, s * u + 0.85, 8.1, 10.1))]);
const { x, z, heading, door } = PALM_HOUSE;
export default [{ name: 'Palmhuset', at: [x, z], origin: [x, z], heading, door, fine: true, solids: FURNISHED, build: palmHouse }];

let seed = 0;
const rnd = () => hash01(seed++);
const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];

function palmHouse(p, f, drop, ground, quality) {
  seed = 1;
  const g = f.fine; // thin bars cast no shadow
  /** A face seen from both sides. */
  const both = (k, hex, a, b, c, d, n) => { k.quad(hex, a, b, c, d, n); k.quad(hex, a, b, c, d, n.map((v) => -v)); };

  // ---- upright walls: a panelled white foot, posts about every 2.8 m, thin bars between them, a belt along the top
  const wall = ([ax, az, bx, bz, y0, y1], { foot = true, bays = 0 } = {}) => {
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, N = [-uz, 0, ux], n = bays || Math.max(1, Math.round(len / 2.75));
    const P = (t, y, d) => [ax + ux * t + N[0] * d, y, az + uz * t + N[2] * d];
    const slab = (t0, t1, a, b, d, hex = WHITE, k = f) => both(k, hex, P(t0, a, d), P(t1, a, d), P(t1, b, d), P(t0, b, d), N);
    if (foot) {
      slab(0, len, -drop, y0, 0);
      f.block(ax + ux * len / 2, az + uz * len / 2, N[0], N[2], len, -drop, 0.12, 0.16, az < -5 && bz < -5 ? FOOT : KERB); f.block(ax + ux * len / 2, az + uz * len / 2, N[0], N[2], len, y0 - 0.08, y0 + 0.02, 0.12, WHITE);
    }
    for (let i = 0; i <= n; i++) {
      const t = Math.min(len - 0.1, Math.max(0.1, (len * i) / n)), [px, , pz] = P(t, 0, -0.08);
      p.box(0.2, y1 - (foot ? 0 : y0) + 0.05, 0.2, WHITE, px, (y1 + (foot ? 0 : y0)) / 2, pz);
      if (i === n) break;
      const w = len / n, m = Math.max(2, Math.round(w / 0.5));
      for (let k = 1; k < m; k++) { const u = (len * i) / n + (w * k) / m; slab(u - 0.03, u + 0.03, y0, y1, 0.02, WHITE, g); }
      if (foot) slab((len * i) / n + 0.35, (len * (i + 1)) / n - 0.25, 0.22, y0 - 0.18, 0.012, PANEL, g);
    }
    const mid = y0 + (y1 - y0) * 0.36; slab(0, len, mid - 0.018, mid + 0.018, 0.01, RIB, g); slab(0, len, y1 - 0.62, y1 - 0.58, 0.01, RIB, g);
  };
  const upright = (q) => (q[4] === MAIN.up[0] ? { foot: false, bays: Math.abs(q[1] - q[3]) < 0.1 ? 5 : 0 } : {});
  for (const q of PANES) wall(q, upright(q));

  /** White belt round part of a house, from y0 to y1, with a cornice. */
  const belt = (r, y0, y1, skip = () => false) => {
    for (const e of edges(r)) if (!skip(e)) {
      const mx = (e.a[0] + e.b[0]) / 2, mz = (e.a[1] + e.b[1]) / 2; both(f, WHITE, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]);
      f.block(mx, mz, ...e.n, e.len + 0.2, y0, y0 + 0.09, 0.09, WHITE); f.block(mx, mz, ...e.n, e.len + 0.3, y1 - 0.13, y1, 0.2, WHITE);
    }
  };
  const main = rect(-MAIN.x, MAIN.x, MAIN.z0, MAIN.z1);
  belt(main, MAIN.row[1], MAIN.row[1] + 0.16); belt(main, MAIN.belt - 0.16, MAIN.belt); belt(main, MAIN.up[1], MAIN.spring);
  for (const e of edges(main)) { // crossed bars between the two rows of windows
    const n = Math.round(e.len / 1.45), y0 = MAIN.row[1] + 0.16, y1 = MAIN.belt - 0.16, P = (t, y) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / n + e.n[0] * 0.03, y, e.a[1] + ((e.b[1] - e.a[1]) * t) / n + e.n[1] * 0.03], N = [e.n[0], 0, e.n[1]];
    both(f, INSIDE, P(0, y0), P(n, y0), P(n, y1), P(0, y1), N.map((v) => v * -1));
    for (let i = 0; i < n; i++) for (const [a, b] of [[y0, y1], [y1, y0]]) g.quad(WHITE, ...[[i, a - 0.03], [i + 1, b - 0.03], [i + 1, b + 0.03], [i, a + 0.03]].map(([t, y]) => { const q = P(t, y); return [q[0] + N[0] * 0.03, q[1], q[2] + N[2] * 0.03]; }), N);
  }

  // ---- vaults of small milky panes, no two weathered alike
  /** Vault along x or z from u0 to u1, half width r round m; `hip` = how far the end at u1 leans in, per metre. */
  const vault = (along, u0, u1, m, r, y0, rise, { hip = 0, bay = 2.9, cell = 0.5, n = 16 } = {}) => {
    const flip = u1 < u0 ? -1 : 1, X = along === 'x', L = Math.abs(u1 - u0), Q = (u, v, y) => (X ? [u0 + flip * u, y, m + v] : [m + v, y, u0 + flip * u]), D = (u, v, y) => (X ? [flip * u, y, v] : [v, y, flip * u]);
    const at = (i, k = 0) => { const a = (Math.PI * i) / n; return [-Math.cos(a) * (r + k), y0 + Math.sin(a) * (rise + k)]; }, end = (i) => L - hip * (r - Math.abs(at(i)[0]));
    const c = Math.round(L / cell), big = Math.max(1, Math.round(bay / cell));
    for (let i = 0; i < n; i++) {
      const [v0, h0] = at(i), [v1, h1] = at(i + 1), e0 = end(i), e1 = end(i + 1), N = D(0, (v0 + v1) * rise, ((h0 + h1) / 2 - y0) * r * 1.3), [w0, g0] = at(i, 0.04), [w1, g1] = at(i + 1, 0.04), [x0, k0] = at(i, 0.1), [x1, k1] = at(i + 1, 0.1);
      f.quad(INSIDE, Q(0, v0, h0), Q(e0, v0, h0), Q(e1, v1, h1), Q(0, v1, h1), N.map((v) => -v));
      for (let k = 0; k < c; k++) {
        const a = (L * k) / c, b = (L * (k + 1)) / c; if (a >= Math.max(e0, e1)) break;
        f.quad(pick(MILK), Q(Math.min(a, e0), v0, h0), Q(Math.min(b, e0), v0, h0), Q(Math.min(b, e1), v1, h1), Q(Math.min(a, e1), v1, h1), N);
        if (a > Math.min(e0, e1)) continue;
        if (k % big) g.quad(RIB, Q(a - 0.018, w0, g0), Q(a + 0.018, w0, g0), Q(a + 0.018, w1, g1), Q(a - 0.018, w1, g1), N); else f.quad(WHITE, Q(a - 0.06, x0, k0), Q(a + 0.06, x0, k0), Q(a + 0.06, x1, k1), Q(a - 0.06, x1, k1), N);
      }
      if (i) { const s = 0.02, t = Math.atan2(h1 - h0, v1 - v0), dv = Math.cos(t) * s, dh = Math.sin(t) * s; g.quad(RIB, Q(0, w0 - dv, g0 - dh), Q(e0, w0 - dv, g0 - dh), Q(e0, w0 + dv, g0 + dh), Q(0, w0 + dv, g0 + dh), N); }
      if (hip && i < n / 2) { // the leaning end
        const wide = Math.max(1, Math.round((-2 * v0) / cell)), H = D(1, 0, hip * (0.4 + i / n)), S = (t, v, h, o = 0) => Q(t + o, v, h + o);
        f.quad(INSIDE, Q(e0, v0, h0), Q(e0, -v0, h0), Q(e1, -v1, h1), Q(e1, v1, h1), H.map((v) => -v));
        for (let k = 0; k < wide; k++) {
          const a = v0 - (2 * v0 * k) / wide, b = v0 - (2 * v0 * (k + 1)) / wide, lim = (v) => Math.max(v1, Math.min(-v1, v));
          f.quad(pick(MILK), S(e0, a, h0), S(e0, b, h0), S(e1, lim(b), h1), S(e1, lim(a), h1), H);
          if (k && a > v1 && a < -v1) g.quad(RIB, S(e0, a - 0.018, h0, 0.03), S(e0, a + 0.018, h0, 0.03), S(e1, a + 0.018, h1, 0.03), S(e1, a - 0.018, h1, 0.03), H);
        }
        for (const s of [-1, 1]) f.quad(RIB, Q(e0 - 0.05, s * v0, h0 + 0.05), Q(e0 + 0.05, s * (v0 + 0.08), h0 + 0.05), Q(e1 + 0.05, s * (v1 + 0.08), h1 + 0.05), Q(e1 - 0.05, s * v1, h1 + 0.05), D(0.6, -s * 0.6 * Math.sign(-v0), 1));
      }
    }
  };
  /** The upright half-round end of a vault along z: pale clear panes, posts at `posts`, a rail, a broad white arch round it. */
  const gable = (m, zz, s, r, y0, rise, posts, rail) => {
    const top = (v, k = 0) => y0 + (rise + k) * Math.sqrt(Math.max(0, 1 - (v / (r + k)) ** 2)), N = [0, 0, s], n = Math.round((2 * r) / 0.5), q = (v, y, d) => [m + v, y, zz + s * d];
    for (let i = 0; i < n; i++) { const a = -r + (2 * r * i) / n, b = a + (2 * r) / n; both(f, pick(CLEAR), q(a, y0, 0), q(b, y0, 0), q(b, top(b), 0), q(a, top(a), 0), N); if (i) g.quad(WHITE, q(a - 0.025, y0, 0.02), q(a + 0.025, y0, 0.02), q(a + 0.025, top(a), 0.02), q(a - 0.025, top(a), 0.02), N); }
    for (const v of posts) f.block(m + v, zz, 0, s, 0.17, y0, top(v), 0.09, WHITE);
    for (const y of rail) { const h = r * Math.sqrt(1 - ((y - y0) / rise) ** 2); f.block(m, zz, 0, s, 2 * h, y - 0.06, y + 0.06, 0.08, WHITE); }
    const A = (i, k, d) => { const a = (Math.PI * i) / 20; return q(-Math.cos(a) * (r + k), y0 + Math.sin(a) * (rise + k), d); };
    for (let i = 0; i < 20; i++) {
      const up = [(A(i, 0, 0)[0] - m), rise, 0]; f.quad(WHITE, A(i, -0.12, 0.14), A(i + 1, -0.12, 0.14), A(i + 1, 0.14, 0.14), A(i, 0.14, 0.14), N); f.quad(WHITE, A(i, 0.14, 0.14), A(i + 1, 0.14, 0.14), A(i + 1, 0.14, -0.1), A(i, 0.14, -0.1), up); f.quad(WHITE, A(i, -0.12, 0.14), A(i + 1, -0.12, 0.14), A(i + 1, -0.12, 0), A(i, -0.12, 0), up.map((v) => -v));
    }
  };
  /** Glazed lantern along the top: a low row of hatches under a flat pitched roof, with glazed gables. */
  const lantern = (along, u0, u1, m, half, y0, y1, y2, hatch = 1.45) => {
    const X = along === 'x', Q = (u, v, y) => (X ? [u, y, m + v] : [m + v, y, u]), D = (u, v, y) => (X ? [u, y, v] : [v, y, u]), L = u1 - u0, n = Math.round(L / hatch), o = half + 0.22;
    for (const s of [-1, 1]) {
      f.quad(pick(CLEAR), Q(u0, s * half, y0 - 0.3), Q(u1, s * half, y0 - 0.3), Q(u1, s * half, y1), Q(u0, s * half, y1), D(0, s, 0));
      const slab = (a, b, c, d) => f.quad(WHITE, Q(a, s * (half + 0.03), c), Q(b, s * (half + 0.03), c), Q(b, s * (half + 0.03), d), Q(a, s * (half + 0.03), d), D(0, s, 0)); slab(u0, u1, y0 - 0.3, y0 + 0.12); slab(u0, u1, y1 - 0.12, y1);
      for (let i = 0; i <= n; i++) { const u = u0 + (L * i) / n; slab(Math.max(u0, u - 0.05), Math.min(u1, u + 0.05), y0, y1); }
      const c = Math.round(L / 0.72), R = (u, t, k = 0) => Q(u, s * o * (1 - t), y1 - 0.02 + (y2 - y1) * t + k);
      for (let i = 0; i < c; i++) { const a = u0 - 0.12 + ((L + 0.24) * i) / c, b = a + (L + 0.24) / c; f.quad(pick(MILK), R(a, 0), R(b, 0), R(b, 1), R(a, 1), D(0, s * 0.3, 1)); g.quad(WHITE, R(a - 0.022, 0, 0.03), R(a + 0.022, 0, 0.03), R(a + 0.022, 1, 0.03), R(a - 0.022, 1, 0.03), D(0, s * 0.3, 1)); }
      f.quad(WHITE, R(u0 - 0.12, 0, -0.1), R(u1 + 0.12, 0, -0.1), R(u1 + 0.12, 0, 0.03), R(u0 - 0.12, 0, 0.03), D(0, s, 0));
      for (const [u, e] of [[u0, -1], [u1, 1]]) { // half a gable
        const w = u + e * 0.02, E = D(e, 0, 0); f.quad(CLEAR[0], Q(u, 0, y0 - 0.5), Q(u, s * half, y0 - 0.5), Q(u, s * half, y1), Q(u, 0, y1), E); f.tri(CLEAR[1], Q(u, 0, y1), Q(u, s * half, y1), Q(u, 0, y2 - 0.08), E);
        f.quad(WHITE, Q(w, s * o, y1 - 0.14), Q(w, s * o, y1 + 0.05), Q(w, 0, y2 + 0.05), Q(w, 0, y2 - 0.14), E); f.quad(WHITE, Q(w, 0, y1 - 0.08), Q(w, s * half, y1 - 0.08), Q(w, s * half, y1 + 0.04), Q(w, 0, y1 + 0.04), E); f.quad(WHITE, Q(w, 0, y0 - 0.5), Q(w, s * half, y0 - 0.5), Q(w, s * half, y0 + 0.1), Q(w, 0, y0 + 0.1), E); f.quad(WHITE, Q(w, s * (half - 0.09), y0), Q(w, s * half, y0), Q(w, s * half, y1), Q(w, s * (half - 0.09), y1), E); f.quad(WHITE, Q(w, 0, y0), Q(w, s * 0.05, y0), Q(w, s * 0.05, y2 - 0.1), Q(w, 0, y2 - 0.1), E);
      }
    }
  };
  vault('z', MAIN.z0, MAIN.z1, 0, MAIN.x, MAIN.spring, MAIN.rise, { n: 20 });
  for (const [zz, s] of [[MAIN.z1, 1], [MAIN.z0, -1]]) {
    gable(0, zz, s, MAIN.x, MAIN.spring, MAIN.rise, [-3.9, -1.6, 1.6, 3.9], [11.3]);
    for (const v of [-3.9, 3.9]) p.limb([v, 12.9, zz + s * 0.05], [v, 14.1, zz + s * 0.05], 0.05, 0.02, WHITE, 5);
    p.limb([0, 15.6, zz], [0, 19.1, zz], 0.06, 0.02, WHITE, 6); p.ball(0.12, WHITE, 0, 16.4, zz);
    const hoop = (i, k) => { const a = (Math.PI * i) / 12; return [-Math.cos(a) * (1.5 + k), 12.4 + Math.sin(a) * (1.6 + k), zz + s * 0.06]; }; // the small arch in the middle bay
    for (let i = 0; i < 12; i++) f.quad(WHITE, hoop(i, -0.05), hoop(i + 1, -0.05), hoop(i + 1, 0.05), hoop(i, 0.05), [0, 0, s]);
  }
  lantern('z', MAIN.z0 + 0.15, MAIN.z1 - 0.15, 0, 1.6, 14.25, 14.95, 15.85);
  const crown = WING.spring + WING.rise;
  for (const s of [-1, 1]) {
    vault('x', s * WING.x0, s * WING.x1, 0, WING.z, WING.spring, WING.rise, { hip: WING.hip });
    const a = s * (WING.x0 + 0.1), b = s * (WING.x1 - WING.hip * WING.z + 0.55); lantern('x', Math.min(a, b), Math.max(a, b), 0, 1.05, crown, crown + 0.5, crown + 1.15);
    const cx = (s * (END.x0 + END.x1)) / 2, half = (END.x1 - END.x0) / 2, top = END.spring + END.rise;
    vault('z', -END.z, END.z, cx, half, END.spring, END.rise, { n: 12 });
    for (const e of [-1, 1]) gable(cx, e * END.z, e, half, END.spring, END.rise, [], []);
    lantern('z', -END.z + 0.25, END.z - 0.25, cx, 0.85, top - 0.05, top + 0.42, top + 1);
    for (const e of [-1, 1]) for (const v of [-half, half]) { p.box(0.42, END.spring + 0.1 + drop, 0.42, WHITE, cx + v * 0.985, (END.spring + 0.1 - drop) / 2, e * (END.z - 0.06)); p.box(0.56, 0.75 + drop, 0.56, WHITE, cx + v * 0.985, (0.75 - drop) / 2, e * (END.z - 0.06)); p.box(0.6, 0.14, 0.6, WHITE, cx + v * 0.985, END.spring + 0.12, e * (END.z - 0.06)); }
    belt(rect(...(s > 0 ? [WING.x0, WING.x1] : [-WING.x1, -WING.x0]), -WING.z, WING.z), WING.row[1], WING.spring, (e) => Math.abs(e.n[0]) > 0.5); belt(rect(cx - half, cx + half, -END.z, END.z), END.row[1], END.spring);
    leaf(f, cx, END.z, 1.05, 2.2);
  }
  for (const [px, pz] of main) { p.box(0.44, MAIN.spring + drop, 0.44, WHITE, px * 0.985, (MAIN.spring - drop) / 2, pz * 0.993); p.box(0.6, 0.8 + drop, 0.6, WHITE, px * 0.985, (0.8 - drop) / 2, pz * 0.993); p.box(0.62, 0.16, 0.62, WHITE, px * 0.985, MAIN.spring + 0.05, pz * 0.993); }

  // ---- porch: low and wide, a hipped glass roof, the doors under a half-round fan light between lattice panels
  { const { x: X, z1: Z, spring: Y } = PORCH, z0 = MAIN.z1, top = 5, fz = Z + 0.1; belt(rect(-X, X, z0 - 1, Z), PORCH.row[1], Y, (e) => e.n[1] < -0.5);
    const roof = (a, b, c, d, n) => { f.quad(MILK[0], a, b, c, d, n); f.quad(INSIDE, a, b, c, d, n.map((v) => -v)); }, W = X + 0.25, F = Z + 0.25;
    roof([-W, Y, F], [W, Y, F], [2, top, z0], [-2, top, z0], [0, 1, 1]); for (const s of [-1, 1]) roof([s * W, Y, F], [s * W, Y, z0], [s * 2, top, z0], [s * 2, top, z0], [s, 1, 0]);
    for (let i = 1; i < 11; i++) { const t = i / 11, a = -W + 2 * W * t, b = -2 + 4 * t; g.quad(WHITE, [a - 0.03, Y + 0.04, F], [a + 0.03, Y + 0.04, F], [b + 0.03, top + 0.04, z0], [b - 0.03, top + 0.04, z0], [0, 1, 1]); }
    for (const s of [-1, 1]) {
      p.limb([s * W, Y + 0.03, F], [s * 2, top + 0.03, z0], 0.05, 0.05, WHITE, 5);
      f.block(s * 1.15, Z, 0, 1, 0.12, 0.1, 3.5, 0.12, WHITE); f.block(s * 1.78, Z, 0, 1, 0.14, 0.1, 3.6, 0.12, WHITE); f.quad(PANEL, [s * 1.2, 0.1, Z], [s * 1.72, 0.1, Z], [s * 1.72, 0.8, Z], [s * 1.2, 0.8, Z], [0, 0, 1]);
      for (let i = 0; i < 6; i++) for (const d of [0, 1]) { const y = 0.85 + i * 0.45, [u0, u1] = d ? [1.2, 1.74] : [1.74, 1.2]; both(g, WHITE, [s * u0, y - 0.03, Z + 0.06], [s * u1, y + 0.42, Z + 0.06], [s * u1, y + 0.48, Z + 0.06], [s * u0, y + 0.03, Z + 0.06], [0, 0, 1]); }
      for (const [a, b, c, d] of [[0.02, 0.14, 0.12, 2.7], [0.95, 1.1, 0.12, 2.7], [0.02, 1.1, 0.12, 1], [0.02, 1.1, 2.55, 2.75]]) f.quad(WHITE, [s * a, c, Z + 0.05], [s * b, c, Z + 0.05], [s * b, d, Z + 0.05], [s * a, d, Z + 0.05], [0, 0, 1]);
      p.box(0.03, 0.14, 0.08, KNOB, s * 0.09, 1.2, Z + 0.09);
    }
    f.block(0, Z, 0, 1, 2.4, 2.72, 2.84, 0.1, WHITE); for (let i = 0; i < 9; i++) for (const d of [0, 1]) g.quad(WHITE, ...[[-1.1 + i * 0.245, d ? 3.35 : 2.85], [-0.855 + i * 0.245, d ? 2.85 : 3.35]].flatMap(([a, y], k) => (k ? [[a, y + 0.04, Z + 0.05], [a, y - 0.04, Z + 0.05]] : [[a, y - 0.04, Z + 0.05], [a, y + 0.04, Z + 0.05]])), [0, 0, 1]);
    const A = (i, r, d = 0) => { const a = (Math.PI * i) / 16; return [-Math.cos(a) * r, 3.62 + Math.sin(a) * r, fz + 0.15 + d]; };
    for (let i = 0; i < 16; i++) {
      f.quad(CLEAR[1], A(i, 0), A(i, 1.2), A(i + 1, 1.2), A(i + 1, 0), [0, 0, 1]); f.quad(WHITE, A(i, 1.12, 0.05), A(i, 1.42, 0.05), A(i + 1, 1.42, 0.05), A(i + 1, 1.12, 0.05), [0, 0, 1]); f.quad(WHITE, A(i, 1.42, 0.05), A(i + 1, 1.42, 0.05), A(i + 1, 1.42, -1.6), A(i, 1.42, -1.6), [-Math.cos(((i + 0.5) * Math.PI) / 16), Math.sin(((i + 0.5) * Math.PI) / 16), 0]); f.quad(WHITE, A(i, 0.32, 0.04), A(i, 0.4, 0.04), A(i + 1, 0.4, 0.04), A(i + 1, 0.32, 0.04), [0, 0, 1]);
      if (i % 2) { const q = A(i, 0.4, 0.04), r = A(i, 1.14, 0.04); p.limb(q, r, 0.03, 0.045, WHITE, 4); }
    }
    f.block(0, Z + 0.1, 0, 1, 2.9, 3.5, 3.64, 0.25, WHITE); f.quad(FLOOR, [-X, 0.1, z0], [X, 0.1, z0], [X, 0.1, Z], [-X, 0.1, Z], [0, 1, 0]);
    p.steps(0, Z, 0, 1, 2.6, 0.12, 0.4);
  }

  // ---- inside: stone floor, beds of palms and shrubs along the glass, a few tall ones under the high vault
  for (const [x0, x1, z0, z1] of [[-MAIN.x, MAIN.x, MAIN.z0, MAIN.z1], [WING.x0, WING.x1, -WING.z, WING.z], [-WING.x1, -WING.x0, -WING.z, WING.z], [END.x0, END.x1, -END.z, END.z], [-END.x1, -END.x0, -END.z, END.z]]) f.quad(FLOOR, [x0, 0.1, z0], [x1, 0.1, z0], [x1, 0.1, z1], [x0, 0.1, z1], [0, 1, 0]);
  const rich = quality === 'cinematic' ? 1.6 : 1;
const beds = [[MAIN.x, MAIN.z1], [WING.x1, WING.z], [END.x1, END.z]];
  const shrub = (sx, sz, h) => { // leaves that would go through the glass stay shorter
    const [ex, ez] = beds.find(([x1]) => Math.abs(sx) < x1), k = Math.round((9 + h) * rich);
    for (let i = 0; i < k; i++) {
      const a = (i / k) * 6.28 + rnd(), tilt = 0.25 + rnd() * 0.75, to = 1.15 - tilt * 0.6; let len = h * (0.55 + rnd() * 0.4);
      const hits = () => { const ax = Math.abs(sx + Math.cos(a) * len * to), az = Math.abs(sz + Math.sin(a) * len * to); return ax > ex - 0.15 || az > ez - 0.15 || (ex === END.x1 && ax < END.x0 + 0.15) || (ex === WING.x1 && ax < WING.x0 + 0.15); };
      for (let t = 0; t < 8 && hits(); t++) len *= 0.8;
      blade(f, [sx, 0.35 + rnd() * h * 0.35, sz], a, len, tilt, 0.12 + h * 0.03 + rnd() * 0.1, pick(LEAF));
    }
  };
  for (const s of [-1, 1]) {
    for (let u = 7.6; u < 21; u += 1.5) for (const v of [-4.7, -2.4, 2.4, 4.7]) shrub(s * (u + rnd() * 0.6), v + rnd() * 0.5 - 0.25, 1.4 + rnd() * 1.8);
    for (let v = -8; v <= 8; v += 1.6) for (const u of [23, 25, 26.7, 28.6]) shrub(s * u, v + rnd() * 0.5, 1.3 + rnd() * 1.5);
    for (let v = -14.6; v < 12; v += 1.9) { shrub(s * (4.9 + rnd() * 0.5), v, 2 + rnd() * 2); shrub(s * (2.8 + rnd()), v + 0.8, 2.4 + rnd() * 2.4); }
    for (const [u, v, h] of [[2.6, 9.6, 5.2], [3.9, 6.3, 7.6], [2.4, 1.5, 9.2], [4.1, -3.5, 6.8], [2.7, -8.8, 8.4], [4.2, -13, 5.8]]) palm(p, f, s * u + rnd(), 0.1, v, h, 1.9 + h * 0.08, 11);
    for (const u of [10, 14, 18.5]) palm(p, f, s * u, 0.1, rnd() * 3 - 1.5, 3 + rnd() * 1.4, 1.5, 9);
  }

  // ---- outside: hemp palms in black tubs along the wings, tables and benches between them
  for (const s of [-1, 1]) {
    for (const [i, u] of TUBS.entries()) {
      const px = s * u, pz = 7.35, y = ground(px, pz); p.cyl(0.42, 0.36, 0.72, 12, TUB, px, y + 0.36, pz); for (const h of [0.14, 0.58]) p.cyl(0.43, 0.42, 0.04, 12, HOOP, px, y + h, pz);
      palm(p, f, px, y + 0.7, pz, 1.1 + (i % 3) * 0.35, 0.85, 12, 0.6);
    }
    for (const u of TABLES) {
      const px = s * u, pz = 9.1, y = ground(px, pz); p.box(1.7, 0.05, 0.7, SEAT, px, y + 0.74, pz); for (const e of [-0.7, 0.7]) p.box(0.05, 0.74, 0.55, IRON, px + e, y + 0.37, pz);
      for (const d of [-0.75, 0.75]) { p.box(1.7, 0.05, 0.36, SEAT, px, y + 0.45, pz + d); p.box(1.7, 0.09, 0.04, SEAT, px, y + 0.78, pz + d * 1.28); for (const e of [-0.72, 0.72]) { p.box(0.05, 0.45, 0.34, IRON, px + e, y + 0.22, pz + d); p.box(0.05, 0.42, 0.04, IRON, px + e, y + 0.62, pz + d * 1.26); } }
    }
  }
}

/** A white glazed door in an end wall that looks along +z. */
function leaf(f, x, z, w, h) {
  const q = (a, b, c, d, hex, o) => f.quad(hex, [x + a, c, z + o], [x + b, c, z + o], [x + b, d, z + o], [x + a, d, z + o], [0, 0, 1]);
  q(-w / 2 - 0.12, w / 2 + 0.12, 0.05, h + 0.12, WHITE, 0.05); q(-w / 2 + 0.16, w / 2 - 0.16, 0.95, h - 0.2, PANE, 0.06); q(-0.03, 0.03, 0.95, h - 0.2, WHITE, 0.07); q(-w / 2 + 0.16, w / 2 - 0.16, 0.25, 0.75, PANEL, 0.06);
}

/** One long leaf from `o`, towards angle a, rising by `tilt` and bending over; seen from both sides. */
function blade(f, o, a, len, tilt, w, hex) {
  const c = Math.cos(a), s = Math.sin(a), P = (t, side) => { const r = len * t * (1.15 - tilt * 0.6), y = len * tilt * t * (1.5 - 0.75 * t); return [o[0] + c * r - s * side, o[1] + y, o[2] + s * r + c * side]; };
  for (const n of [[-c * 0.4, 1, -s * 0.4], [c * 0.4, -1, s * 0.4]]) { f.quad(hex, P(0, -w * 0.3), P(0, w * 0.3), P(0.5, w), P(0.5, -w), n); f.tri(hex, P(0.5, -w), P(0.5, w), P(1, 0), n); }
}

/** A palm: a rough trunk of height h and a crown of `n` hanging leaves `r` long. */
function palm(p, f, x, y, z, h, r, n, wide = 0.42) {
  const lean = (rnd() - 0.5) * 0.12 * h; p.limb([x, y, z], [x + lean, y + h, z], 0.13, 0.1, BARK, 6);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + rnd() * 0.4, up = i % 3 === 0 ? 0.9 : i % 3 === 1 ? 0.45 : 0.05, c = Math.cos(a), s = Math.sin(a), hex = pick(LEAF), P = (t, side, sag) => [x + lean + c * r * t - s * side, y + h + r * (up * t - 0.75 * t * t) - sag, z + s * r * t + c * side];
    for (const d of [1, -1]) for (const e of [-1, 1]) { const w = wide * r * 0.5, N = [0, d, 0]; f.tri(hex, P(0, 0, 0), P(0.45, 0, 0), P(0.5, e * w, 0.12 * r), N); f.quad(hex, P(0.45, 0, 0), P(1, 0, 0), P(0.95, e * w * 0.35, 0.1 * r), P(0.5, e * w, 0.12 * r), N); }
  }
}
