// Parts that the ships in ships.js and museum-ships.js are put together from: the hull, deckhouses, funnels, masts, guns, rails.
// Same local frame as the other river models: u points to the bow, v to port, y up from the water. No three.js or ctx here.

export const GREY = '#8d979c', DARK = '#5d666b', BLACK = '#24282b', CREAM = '#efeae0', RED = '#983a32', WOOD = '#7d5233', PLANK = '#a08763', STEEL = '#767d80', ANTIFOUL = '#703832', BUFF = '#d2a24a';

/** Longest axis of an outline, pointing to its finer end. */
export function axis(ring) {
  let best = 0, p, q;
  for (const a of ring) for (const b of ring) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > best) { best = d; p = a; q = b; } }
  if (ring.length === 4) { // a plain rectangle: along its longer sides, not its diagonal
    const side = (i) => Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]);
    const i = side(0) > side(1) ? 0 : 1; p = ring[i]; q = ring[i + 1];
  }
  let angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const c = Math.cos(angle), k = Math.sin(angle), local = ring.map(([x, y]) => [x * c + y * k, y * c - x * k]);
  const us = local.map((r) => r[0]), vs = local.map((r) => r[1]);
  const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), u = (u0 + u1) / 2, v = (v0 + v1) / 2;
  const width = (at) => { // of the outline across the axis
    const hit = [];
    for (let i = 0; i < local.length; i++) { const [a, f] = local[i], [b, g] = local[(i + 1) % local.length]; if (a < at !== b < at) hit.push(f + ((g - f) * (at - a)) / (b - a)); }
    return hit.length ? Math.max(...hit) - Math.min(...hit) : 0;
  };
  const near = (f) => width(u + f * (u1 - u0));
  if (near(-0.44) + near(-0.38) < near(0.44) + near(0.38)) angle += Math.PI;
  return { e: u * c - v * k, n: u * k + v * c, angle, half: (u1 - u0) / 2, beam: (v1 - v0) / 2 };
}

export const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** Lofted hull with deck. Returns helpers: deck height and half beam at u. */
export function hull(s, L, B, { deck, bow, stern, hull: paint, boot, floor, transom = 0.4, bulwark = 0, fine = 2.3, raised = null, coat = null, blunt = 0 }) {
  // `raised` = [t, height]: forward of t the deck lies that much higher, behind a short curved step. `coat(row, column)`: camouflage. `blunt` (0 to 0.6): a bow that is rounded seen from above, more so towards the deck.
  const step = (t) => (raised ? raised[1] * smooth((t - raised[0]) / 0.05) : 0);
  const sheer = (t) => deck + bulwark + step(t) + (t > 0 ? bow : stern) * t * t;
  const at = (t, y) => {
    const h = Math.max(0, Math.min(1, y / sheer(t))), a = Math.abs(t);
    const u = t * (L - (t > 0 ? 0.07 * L : 0.035 * L) * (1 - h));
    const w = t > 0 ? Math.max(0, 1 - a ** (fine + 0.9 * h)) ** (1 - blunt * h) : 1 - (1 - transom * (0.55 + 0.45 * h)) * a ** 4;
    return [u, B * (0.9 + 0.1 * h) * Math.max(0, w)];
  };
  const T = Array.from({ length: 29 }, (_, i) => Math.sin(((i / 14 - 1) * Math.PI) / 2) * 0.7 + (i / 14 - 1) * 0.3);
  if (raised) { T.push(...[0, 0.017, 0.034, 0.05].map((d) => raised[0] + d)); T.sort((a, b) => a - b); }
  if (blunt) for (let i = T.length - 1; i > 18; i--) T.splice(i, 0, (T[i - 1] * 2 + T[i]) / 3, (T[i - 1] + T[i] * 2) / 3); // a tight curve wants more plates
  const between = blunt ? [0.15, 0.35, 0.55, 0.75].map((k) => (t) => sheer(t) * k).concat(bulwark ? (t) => sheer(t) - bulwark : []) : [(t) => sheer(t) * 0.55];
  const rows = [() => -1.2, () => 0.3, ...between, (t) => sheer(t) - 0.12, sheer], last = rows.length - 2, colour = [boot, ...between.map(() => paint), paint, floor === DARK ? paint : CREAM];
  const P = (t, y, d, w = 0) => { const [u, v] = at(t, y); return [u, d * Math.max(0, v - w), y]; };
  for (const d of [-1, 1]) {
    s.grid(rows.map((f) => T.map((t) => P(t, f(t), d))), (r, c) => (coat && r > 0 ? coat(r, c, d) : colour[r]), d < 0);
    if (bulwark) s.grid([(t) => sheer(t) - bulwark - 0.02, sheer].map((f) => T.map((t) => P(t, f(t), d, 0.1))), () => (floor === DARK ? paint : CREAM), d > 0);
  }
  for (let r = 0; r <= last; r++) { // flat stern
    const a = rows[r](-1), b = rows[r + 1](-1);
    s.quad(P(-1, a, 1), P(-1, a, -1), P(-1, b, -1), P(-1, b, 1), colour[r]);
    if (bulwark && r === last) s.quad([-L + 0.12, -B * transom, a - bulwark], [-L + 0.12, B * transom, a - bulwark], [-L + 0.12, B * transom, b], [-L + 0.12, -B * transom, b], CREAM);
  }
  for (let i = 0; i < T.length - 1; i++) {
    const ya = sheer(T[i]) - bulwark - 0.02, yb = sheer(T[i + 1]) - bulwark - 0.02, [a, wa] = at(T[i], ya), [b, wb] = at(T[i + 1], yb); // as wide as the hull is there, not as its rail
    s.quad([a, -wa, ya], [b, -wb, yb], [b, wb, yb], [a, wa, ya], floor);
  }
  const rail = (u) => sheer(u / L);
  return { rail, deck: (u) => rail(u) - bulwark, side: (u, y = 99) => at(u / L, y)[1], plate: at }; // plate: [u, v] of the plating at the part t of the length, y up
}

// ---------- Parts ----------

/** Deckhouse with rounded-off front, a row of windows and an overhanging roof. Returns the roof height. */
export function house({ s, glass }, u0, u1, w, y0, h, wall, roof = CREAM, { nose = 0.6, frame = null, step = 1.7, sill = 0.45, over = 0.25 } = {}) {
  const p = [[u0, -w], [u1 - nose, -w], [u1, -w * 0.55], [u1, w * 0.55], [u1 - nose, w], [u0, w]], top = y0 + h;
  s.prism(p, y0 - 0.5, top, wall, roof);
  if (frame) s.windows(p, y0 + h * sill - 0.08, top - 0.32, frame, { step, gap: 0.4, out: 0.03 });
  s.windows(p, y0 + h * sill, top - 0.4, glass, { step, gap: 0.6, out: 0.06 });
  s.box(u0 - over, u1 + over, -w - over, w + over, top, top + 0.12, roof);
  return top + 0.12;
}
/** Raked funnel with a dark top and optional band. */
export function funnel(s, u, y, h, r, k, band = null, v = 0) {
  const P = (f) => [u - h * 0.12 * f, v, y + h * f];
  s.beam(P(-0.1), P(1), r, r * 0.95, k, 12, true);
  if (band) s.beam(P(0.55), P(0.75), r * 1.03, r * 1.02, band, 12, true);
  s.beam(P(0.86), P(1.03), r * 1.04, r * 1.04, BLACK, 12, true);
}
export function mast(s, u, y0, y1, k = BUFF, r = 0.13) { s.beam([u, 0, y0 - 0.3], [u - (y1 - y0) * 0.03, 0, y1], r, r * 0.45, k, 7, true); return [u - (y1 - y0) * 0.03, 0, y1]; }
/** Four-legged lattice mast with yards. */
export function lattice(s, u, y0, y1, r, k) {
  const c = (f, i) => { const q = r * (1 - 0.75 * f); return [u + (i & 1 ? q : -q), (i & 2 ? q : -q), y0 + (y1 - y0) * f]; };
  for (let i = 0; i < 4; i++) s.beam(c(-0.02, i), c(1, i), 0.09, 0.06, k, 4);
  for (let f = 0; f < 0.95; f += 0.2) for (const [i, j] of [[0, 1], [1, 3], [3, 2], [2, 0]]) { s.beam(c(f, i), c(f + 0.2, j), 0.045, 0.045, k, 4); s.beam(c(f + 0.2, i), c(f + 0.2, j), 0.045, 0.045, k, 4); }
  for (const [f, w] of [[0.62, 2.6], [0.85, 1.8]]) s.beam([u, -w, y0 + (y1 - y0) * f], [u, w, y0 + (y1 - y0) * f], 0.06, 0.06, k, 4);
  s.beam([u, 0, y1 - 0.2], [u, 0, y1 + 2.4], 0.07, 0.03, k, 5);
}
/** Gun turret: faceted house with one or two barrels. dir = 1 points to the bow. */
export function turret(s, u, y, r, h, dir, barrel, twin, k = GREY) {
  const p = [[-1, -0.7], [0.45, -0.8], [0.95, -0.4], [0.95, 0.4], [0.45, 0.8], [-1, 0.7]].map(([a, b]) => [u + dir * a * r, dir * b * r]);
  const q = p.map(([a, b]) => [u + (a - u) * 0.82 - dir * r * 0.05, b * 0.85]);
  s.beam([u, 0, y - 0.3], [u, 0, y + 0.25], r * 0.8, r * 0.8, k, 12, true);
  s.loft([[p, y + 0.2], [p, y + 0.2 + h * 0.5], [q, y + 0.2 + h]], k, k);
  for (const v of twin ? [-0.3, 0.3] : [0]) s.beam([u + dir * r * 0.7, v * r, y + h * 0.6], [u + dir * (r * 0.9 + barrel), v * r, y + h * 0.6 + barrel * 0.1], r * 0.07 + 0.04, r * 0.05 + 0.03, DARK, 7, true);
}
/** Guard rail along both sides between u0 and u1. */
export function rails({ s, deck, side }, u0, u1, k = GREY, step = 2.4) {
  const n = Math.max(2, Math.round((u1 - u0) / step));
  for (const d of [-1, 1]) for (let i = 0; i <= n; i++) {
    const P = (j) => { const u = u0 + ((u1 - u0) * j) / n; return [u, d * Math.max(0, side(u) - 0.15), deck(u)]; }, a = P(i), up = ([x, v, y], h) => [x, v, y + h];
    s.beam(a, up(a, 1), 0.03, 0.03, k, 3);
    if (i < n) { const b = P(i + 1); for (const h of [0.5, 1]) s.beam(up(a, h), up(b, h), 0.022, 0.022, k, 3); }
  }
}
/** Portholes in the hull side. */
export function ports({ s, side, glass }, u0, u1, step, y, r = 0.2) {
  for (const d of [-1, 1]) for (let u = u0; u <= u1; u += step) {
    const v = side(u, y) + 0.04, w = side(u + 0.3, y) + 0.04, lean = (w - v) / 0.3;
    s.poly(Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 * -d, x = Math.cos(a) * r; return [u + x, d * (v + lean * x), y + Math.sin(a) * r]; }), glass);
  }
}
/** Small open boat in chocks. */
export function lifeboat(s, u, v, y, len = 5) {
  const p = [[-0.5, 0.05], [-0.33, 0.16], [0, 0.2], [0.33, 0.16], [0.5, 0.03]].map(([a, b]) => [a * len, b * len]);
  const ring = (f) => [...p.map(([a, b]) => [u + a * f, v - b * f]), ...p.slice().reverse().map(([a, b]) => [u + a * f, v + b * f])];
  s.loft([[ring(0.6), y], [ring(0.92), y + 0.45], [ring(1), y + 0.9]], CREAM, '#c96f35');
}
export function hatch(s, u0, u1, w, y, k = '#6f7a63') { s.box(u0, u1, -w, w, y - 0.1, y + 0.8, STEEL); s.box(u0 - 0.1, u1 + 0.1, -w - 0.1, w + 0.1, y + 0.8, y + 0.95, k); }
/** Swedish flag on a staff at the stern. */
export function ensign(s, u, y) {
  s.beam([u, 0, y - 0.2], [u - 0.5, 0, y + 2.6], 0.05, 0.03, CREAM, 5);
  const x = u - 0.5;
  s.box(x - 1.9, x, -0.02, 0.02, y + 1.35, y + 2.5, '#1f5fa8');
  s.box(x - 0.85, x - 0.6, -0.035, 0.035, y + 1.35, y + 2.5, '#f3c62f'); s.box(x - 1.9, x, -0.035, 0.035, y + 1.81, y + 2.04, '#f3c62f');
}

/** Letters and digits as strokes in a box 0.62 wide and 1 high. */
const GLYPHS = {
  J: [[0.55, 1, 0.55, 0.2], [0.55, 0.2, 0.4, 0], [0.4, 0, 0.12, 0], [0.12, 0, 0, 0.2]], P: [[0, 0, 0, 1], [0, 1, 0.5, 1], [0.5, 1, 0.6, 0.76], [0.6, 0.76, 0.5, 0.5], [0.5, 0.5, 0, 0.5]],
  F: [[0, 0, 0, 1], [0, 1, 0.55, 1], [0, 0.53, 0.45, 0.53]], L: [[0, 1, 0, 0], [0, 0, 0.52, 0]], A: [[0, 0, 0.3, 1], [0.3, 1, 0.6, 0], [0.12, 0.33, 0.48, 0.33]],
  D: [[0, 0, 0, 1], [0, 1, 0.38, 1], [0.38, 1, 0.6, 0.7], [0.6, 0.7, 0.6, 0.3], [0.6, 0.3, 0.38, 0], [0.38, 0, 0, 0]], E: [[0, 0, 0, 1], [0, 1, 0.55, 1], [0, 0.52, 0.45, 0.52], [0, 0, 0.55, 0]],
  N: [[0, 0, 0, 1], [0, 1, 0.6, 0], [0.6, 0, 0.6, 1]], 1: [[0.35, 0, 0.35, 1], [0.35, 1, 0.12, 0.8]], 3: [[0, 1, 0.55, 1], [0.55, 1, 0.25, 0.58], [0.25, 0.58, 0.58, 0.4], [0.58, 0.4, 0.55, 0.1], [0.55, 0.1, 0.3, 0], [0.3, 0, 0, 0.08]],
  5: [[0.55, 1, 0.05, 1], [0.05, 1, 0.03, 0.55], [0.03, 0.55, 0.45, 0.58], [0.45, 0.58, 0.6, 0.35], [0.6, 0.35, 0.5, 0.06], [0.5, 0.06, 0, 0.04]], 9: [[0.55, 0.55, 0.15, 0.5], [0.15, 0.5, 0, 0.75], [0, 0.75, 0.15, 1], [0.15, 1, 0.45, 1], [0.45, 1, 0.58, 0.75], [0.58, 0.75, 0.52, 0.3], [0.52, 0.3, 0.2, 0]],
};
/** Text on the hull, `high` metres, its middle at u, on side d = 1 (port) or -1. */
export function lettering({ s, side }, text, u, d, y0, high, k, thick = 0.075) {
  const step = 0.86 * high, x0 = -(text.length * step) / 2 + 0.12 * high;
  [...text].forEach((c, i) => {
    const strokes = GLYPHS[c] ?? [], joins = (X, Y) => (strokes.filter(([a, b, e, f]) => (a === X && b === Y) || (e === X && f === Y)).length > 1 ? 1 : 0);
    for (const [a, b, e, f] of strokes) {
      const p = [x0 + i * step + a * high, y0 + b * high], q = [x0 + i * step + e * high, y0 + f * high], l = Math.hypot(q[0] - p[0], q[1] - p[1]), w = thick * high;
      const n = [(-(q[1] - p[1]) / l) * w, ((q[0] - p[0]) / l) * w], x = [((q[0] - p[0]) / l) * w * 0.7, ((q[1] - p[1]) / l) * w * 0.7], A = joins(a, b), B = joins(e, f); // past the end only where another stroke meets it
      const P = (X, Y) => { const at = u - d * X; return [at, d * (side(at, Y) + 0.045), Y]; }; // left to right as seen from that side
      s.quad(P(p[0] - n[0] - A * x[0], p[1] - n[1] - A * x[1]), P(q[0] - n[0] + B * x[0], q[1] - n[1] + B * x[1]), P(q[0] + n[0] + B * x[0], q[1] + n[1] + B * x[1]), P(p[0] + n[0] - A * x[0], p[1] + n[1] - A * x[1]), k);
    }
  });
}

/** Car tyres hung over the side as fenders. */
export function tyres({ s, side }, us, y, k = '#1c1e1f', r = 0.42) {
  for (const d of [-1, 1]) for (const u of us) {
    const v = d * (side(u, y) + 0.12), N = 8, P = (i, q) => { const a = (i / N) * 2 * Math.PI; return [u + Math.cos(a) * q, v, y + Math.sin(a) * q]; };
    for (let i = 0; i < N; i++) s.beam(P(i, r - 0.1), P(i + 1.1, r - 0.1), 0.11, 0.11, k, 4);
  }
}

/** Gangway: a dark floor between two white lattice sides. a, b = [e, n, y] in the frame set with `s.at`. */
export function gangway(s, a, b, half = 0.8, { side = '#dfe3e3', floor = '#4c5254', high = 1.05 } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], n = Math.max(2, Math.round(l / 1.5));
  const P = (t, o, h) => [a[0] + (b[0] - a[0]) * t + x[0] * o, a[1] + (b[1] - a[1]) * t + x[1] * o, a[2] + (b[2] - a[2]) * t + h];
  s.quad(P(0, -half, 0), P(1, -half, 0), P(1, half, 0), P(0, half, 0), floor); s.quad(P(0, half, -0.16), P(1, half, -0.16), P(1, -half, -0.16), P(0, -half, -0.16), side);
  for (const o of [-half, half]) {
    for (const [h, r] of [[-0.08, 0.075], [0.5, 0.022], [high, 0.04]]) s.beam(P(0, o, h), P(1, o, h), r, r, side, h === 0.5 ? 3 : 4);
    for (let i = 0; i <= n; i++) { s.beam(P(i / n, o, -0.05), P(i / n, o, high), 0.032, 0.032, side, 3); if (i < n) s.beam(P((i + (i % 2)) / n, o, 0), P((i + 1 - (i % 2)) / n, o, high), 0.026, 0.026, side, 3); }
  }
}
