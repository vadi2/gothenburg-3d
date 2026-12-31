// The old central post office at Drottningtorget, opened in 1925 (Ernst Torulf), a hotel since 2012 with a slate-clad
// tower and low links at the back (Semrén & Månsson). Plan of the parts: OpenStreetMap. Heights, bays, columns, terrace and
// roof are measured from the architects' published plans and sections and from photographs. Interpreted: the middle of the
// south side, the walls towards the court, and which rooms are lit. Hotel signs are left out.
// The tower's southern half is clad in strips of patinated copper, the northern one in slate (Aurubis, who made the copper). The yard and
// the open top floor are in post-hotel-yard.js.
// Drawn with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.

import { SHEET, hotelYard, poolDeck, yardMaterials } from './post-hotel-yard.js';

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2, chance = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5453) % 1;
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const ROOM = glass('#46586a', 1, 0), LIT = glass('#47596b', 1, 1.05), HALL = glass('#4f6572', 1, 1.05), CURTAIN = glass('#8497a3', 0.85, 0.4), GLOBE = glass('#f6f1e4', 0.05, 1.2);
const BRICK = '#b59a75', JOINT = '#806a4e', STONE = '#a79c8e', GRANITE = '#a19b93', COLUMN = '#b99d88', SLATE = '#474643', COPPER = '#7fa895', OAK = '#4a3226', IRON = '#23231f', DOOR = '#40594c';
const PLANK = ['#9fada5', '#84928b', '#7b7571', '#919e97'], TILE = ['#5d5f60', '#696b6b', '#525457'], HEDGE = '#46552f';
const EAVES = 18, KNEE = 22.1, COURT = 10.3;

/** Outline of the brick wings, counter-clockwise from the north end of the front; `kind` of the wall that starts at each corner. */
const WINGS = [
  [443.1, 135.6, 'front'], [468.1, 51.1, 'south'], [538.6, 52, 'back'], [538.2, 68.6, 'back'], [536.2, 80.2, 'back'], [533, 91.3, 'end'],
  [518, 86.6, 'court'], [520.9, 74.7, 'court'], [521.7, 63.5, 'court'], [480.9, 63, 'court'], [461.8, 123.6, 'court'], [479.9, 129.2, 'court'], [500.7, 135.4, 'court'],
  [503.6, 125.6, 'end'], [521.3, 129.6, 'back'], [513.6, 156.6, 'north'],
];

/** The ring moved inwards by d(i) metres at each of its walls. */
function inset(ring, d) {
  const n = ring.length, line = ring.map((a, i) => { const b = ring[(i + 1) % n], l = length(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [a[0] - u[1] * d(i), a[1] + u[0] * d(i)], u }; });
  return ring.map((_, i) => {
    const { p, u } = line[(i + n - 1) % n], { p: q, u: w } = line[i], c = u[0] * w[1] - u[1] * w[0];
    if (Math.abs(c) < 1e-3) return q;
    const t = ((q[0] - p[0]) * w[1] - (q[1] - p[1]) * w[0]) / c;
    return [p[0] + u[0] * t, p[1] + u[1] * t];
  });
}

export function posthuset(s, ring, ground) {
  if (!ring) return;
  s.photo([BRICK], 'brick-yellow'); s.photo([GRANITE, STONE], 'granite-blocks'); s.photo([COLUMN], 'concrete', 0.8); s.photo([...PLANK, ...TILE, SLATE], 'concrete', 0.6);
  s.finish([COPPER, OAK, DOOR], 0.6); s.finish([IRON], 0.4);
  yardMaterials(s);
  let rooms = 0;
  const [A, B] = WINGS, Z = ground(446, 92), all = WINGS.map(([e, n]) => [e, n]), kind = WINGS.map((w) => w[2]), next = (i) => all[(i + 1) % all.length];

  // ---- walls with real openings ---------------------------------------------------------------------------------------------
  const face = (u0, u1, y0, y1, out, k) => s.quad([u0, -out, Z + y0], [u1, -out, Z + y0], [u1, -out, Z + y1], [u0, -out, Z + y1], k);
  const box = (u0, u1, v0, v1, y0, y1, k, top = k) => s.box(u0, u1, v0, v1, Z + y0, Z + y1, k, top);
  /** A block on the wall, `o` deep: its front, top, underside and ends, without the back. */
  const block = (u0, u1, y0, y1, o, k, ends = true) => {
    face(u0, u1, y0, y1, o, k);
    s.quad([u0, -o, Z + y1], [u1, -o, Z + y1], [u1, 0, Z + y1], [u0, 0, Z + y1], k); s.quad([u0, 0, Z + y0], [u1, 0, Z + y0], [u1, -o, Z + y0], [u0, -o, Z + y0], k);
    if (ends) { s.quad([u0, 0, Z + y0], [u0, -o, Z + y0], [u0, -o, Z + y1], [u0, 0, Z + y1], k); s.quad([u1, -o, Z + y0], [u1, 0, Z + y0], [u1, 0, Z + y1], [u1, -o, Z + y1], k); }
  };
  /** What fills an opening: casements of `cols` by `rows` panes, or a door; the part above the spring of an arch is one fan. */
  const fill = (u, { half, y0, y1, rise = 0, rows = 3, cols = 2, pane = ROOM, frame = OAK, door = 0 }, top) => {
    if (pane === ROOM && chance(rooms++ * 1.37) < 0.4) pane = LIT; // a room is lit as a whole, not pane by pane
    const D = 0.3, spring = y1 - rise, at = (x, y, o = 0) => [u + x, D - o, Z + y], m = 0.05;
    s.poly([[-half, y0], [half, y0], ...top].map(([x, y]) => at(x, y)), frame);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const w = (2 * half - 0.12) / cols, h = (spring - y0 - 0.12) / rows, x = -half + 0.06 + c * w, y = y0 + 0.06 + r * h;
      if (r >= door) s.quad(at(x + m, y + m, 0.03), at(x + w - m, y + m, 0.03), at(x + w - m, y + h - m, 0.03), at(x + m, y + h - m, 0.03), pane);
    }
    if (rise > 0.5) for (let c = 0; c < 4; c++) { // the fan, in four panes
      const t = (q) => ((c + q) * Math.PI) / 4, r0 = 0.3, r1 = 0.88, P = (q, r) => at(half * r * Math.cos(t(q)), spring + 0.06 + (rise - 0.06) * r * Math.sin(t(q)), 0.03);
      s.quad(P(0.08, r0), P(0.08, r1), P(0.5, r1), P(0.5, r0), pane); s.quad(P(0.5, r0), P(0.5, r1), P(0.92, r1), P(0.92, r0), pane);
    }
  };
  /** A strip of wall from u0 to u1 and y0 to y1 with openings above each other at u. `rise` makes the head an arch. */
  const strip = (u0, u1, y0, y1, k, u, openings) => {
    let y = y0;
    for (const o of openings) {
      const { half, rise = 0 } = o, l = u - half, r = u + half, D = 0.3;
      if (o.y0 > y) face(u0, u1, y, o.y0, 0, k);
      face(u0, l, o.y0, o.y1, 0, k); face(r, u1, o.y0, o.y1, 0, k);
      const top = rise ? Array.from({ length: 9 }, (_, i) => [half * Math.cos((i / 8) * Math.PI), o.y1 - rise + rise * Math.sin((i / 8) * Math.PI)]) : [[half, o.y1], [-half, o.y1]];
      const side = o.y1 - rise, V = (x, v, h) => [u + x, v, Z + h];
      s.quad(V(-half, 0, o.y0), V(-half, D, o.y0), V(-half, D, side), V(-half, 0, side), k); s.quad(V(half, D, o.y0), V(half, 0, o.y0), V(half, 0, side), V(half, D, side), k);
      s.quad(V(-half, 0, o.y0), V(half, 0, o.y0), V(half, D, o.y0), V(-half, D, o.y0), STONE);
      for (let i = 1; i < top.length; i++) {
        const [a, b] = [top[i], top[i - 1]]; // a lies left of b
        s.quad(V(a[0], D, a[1]), V(b[0], D, b[1]), V(b[0], 0, b[1]), V(a[0], 0, a[1]), k);
        if (rise) s.quad(V(a[0], 0, a[1]), V(b[0], 0, b[1]), V(b[0], 0, o.y1), V(a[0], 0, o.y1), k);
      }
      fill(u, o, top);
      if (o.sill) block(l - 0.1, r + 0.1, o.y0 - 0.16, o.y0, 0.1, STONE, false);
      y = o.y1;
    }
    if (y1 > y) face(u0, u1, y, y1, 0, k);
  };
  const UPPER = [{ y0: 10.9, y1: 13.6, half: 0.76, sill: true }, { y0: 15.6, y1: 17, half: 0.66, rows: 2 }];
  const STREET = [{ y0: 4.55, y1: 5.95, half: 0.62, rows: 2, sill: true }, { y0: 7.3, y1: 8.95, half: 0.66, rise: 0.22, rows: 2, sill: true }, ...UPPER];
  /** Grooves in the brickwork of a corner. */
  const quoin = (u0, u1, y0) => { for (let y = y0 + 0.55; y < 14.9; y += 0.62) face(u0, u1, y, y + 0.09, 0.012, JOINT); };
  /** Everything that runs along a whole wall: string courses and the bracketed eaves. */
  const courses = (l, foot) => {
    const h = l / 2;
    block(-h - 0.12, h + 0.12, foot, foot + 0.24, 0.12, STONE); block(-h - 0.12, h + 0.12, 15.05, 15.3, 0.14, STONE);
    const n = Math.round(l / 1.1);
    for (let i = 0; i < n; i++) { const u = -h + ((i + 0.5) * l) / n; block(u - 0.16, u + 0.16, 17.5, 17.8, 0.55, STONE); }
    block(-h - 0.1, h + 0.1, 17.38, 17.5, 0.1, STONE); block(-h - 0.72, h + 0.72, 17.8, 18.02, 0.72, STONE); block(-h - 0.85, h + 0.85, 18.02, 18.24, 0.85, COPPER);
  };

  // ---- dormers in the steep part of the roof -------------------------------------------------------------------------------
  const oculus = (u) => {
    const y = Z + 20.3, disc = (r, v, k) => s.poly(Array.from({ length: 14 }, (_, i) => [u + r * Math.sin((-i / 14) * TAU), v, y + r * Math.cos((i / 14) * TAU)]).reverse(), k);
    s.beam([u, 2.3, y], [u, 0.71, y], 0.74, 0.74, COPPER, 14, true); disc(0.74, 0.7, COPPER); disc(0.5, 0.66, ROOM);
    s.box(u - 0.03, u + 0.03, 0.62, 0.66, y - 0.5, y + 0.5, COPPER); s.box(u - 0.5, u + 0.5, 0.62, 0.66, y - 0.03, y + 0.03, COPPER);
    for (let i = 0; i < 14; i++) { const P = (q, r) => [u + r * Math.cos((q / 14) * TAU), 0.68, y + r * Math.sin((q / 14) * TAU)]; s.quad(P(i, 0.5), P(i, 0.62), P(i + 1, 0.62), P(i + 1, 0.5), STONE); }
  };
  const gabled = (u) => {
    const y0 = Z + 18.7, y1 = Z + 20.75, v = 0.25;
    s.box(u - 0.82, u + 0.82, v, 2.4, y0, y1, COPPER);
    s.quad([u - 0.55, v - 0.02, y0 + 0.45], [u + 0.55, v - 0.02, y0 + 0.45], [u + 0.55, v - 0.02, y1 - 0.15], [u - 0.55, v - 0.02, y1 - 0.15], OAK);
    for (const d of [-0.27, 0.27]) for (const r of [0, 1]) s.quad([u + d - 0.22, v - 0.04, y0 + 0.52 + r * 0.7], [u + d + 0.22, v - 0.04, y0 + 0.52 + r * 0.7], [u + d + 0.22, v - 0.04, y0 + 1.16 + r * 0.7], [u + d - 0.22, v - 0.04, y0 + 1.16 + r * 0.7], ROOM);
    const [l, r, t] = [[u - 1.1, y1], [u + 1.1, y1], [u, y1 + 0.55]], E = v - 0.25, F = 2.6;
    s.tri([l[0], E, l[1]], [r[0], E, r[1]], [t[0], E, t[1]], COPPER); s.quad([r[0], E, r[1]], [r[0], F, r[1]], [t[0], F, t[1]], [t[0], E, t[1]], COPPER); s.quad([l[0], F, l[1]], [l[0], E, l[1]], [t[0], E, t[1]], [t[0], F, t[1]], COPPER);
    s.quad([l[0], F, l[1]], [r[0], F, r[1]], [r[0], E, r[1]], [l[0], E, l[1]], COPPER);
  };

  // ---- terrace, stairs and the way in under the canopy ---------------------------------------------------------------------
  s.along(all[0], all[1]); // built from front to back, so that what is hidden is not painted first
  const L = length(A, B) / 2, SIDE = 31.9;
  const angle = Math.atan2(B[1] - A[1], B[0] - A[0]), mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const world = ([u, v]) => [mid[0] + u * Math.cos(angle) - v * Math.sin(angle), mid[1] + u * Math.sin(angle) + v * Math.cos(angle)];
  const T = 3.1, V = -8.3, terraces = [[[-L, 0], [-L, -4.8], [-L + 1.3, -5.3], [-L + 3.4, -6.9], [-L + 4.3, V], [2, V], [2, 0]], [[19.7, 0], [19.7, V], [L - 4.3, V], [L - 3.4, -6.9], [L - 1.3, -5.3], [L, -4.8], [L, 0]]];
  const solids = [ring];
  for (const t of terraces) {
    s.prism(t, Z - 4, Z + T, GRANITE, STONE); solids.push(t.map(world));
    // Iron railing along the open edges on a stone lip, with a gap where the stairs arrive, and greenery behind it.
    for (let i = 0; i < t.length - 1; i++) {
      const [a, b] = [t[i], t[i + 1]], long = Math.abs(a[1] - V) < 0.01 && Math.abs(b[1] - V) < 0.01, g = Math.sign(a[0] + b[0]) * SIDE;
      for (const [p, q] of long ? [[a, [g - 1.5, V]], [[g + 1.5, V], b]] : [[a, b]]) {
        const l = length(p, q), N = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], shift = (x) => [[p[0] + N[0] * x, p[1] + N[1] * x], [q[0] + N[0] * x, q[1] + N[1] * x]], [o0, o1] = shift(-0.14), [i0, i1] = shift(0.5);
        s.prism([o0, o1, i1, i0], Z + T - 0.3, Z + T + 0.12, GRANITE, STONE, GRANITE);
        s.railing(shift(0.12), Z + T + 0.12, 0.95, IRON, 1.6, true);
      }
    }
  }
  for (const [u0, u1] of [[-26.5, -22.4], [-21.6, -17.4], [-16.6, -12.4], [-11.6, -7.4], [-6.6, 1.4], [20.3, 25]]) { box(u0, u1, V + 0.55, V + 1.05, T, T + 0.4, IRON); for (let u = u0 + 0.05, i = 0; u < u1 - 0.2; i++) { const e = Math.min(u1 - 0.05, u + 0.4 + 0.5 * chance(i + u0)), d = 0.09 * chance(i * 3 + u0); s.box(u, e, V + 0.45 + d, V + 1.1 + d, Z + T + 0.4, Z + T + 1.02 + 0.22 * chance(i * 7 + u0), HEDGE); u = e; } }
  for (const d of [-1, 1]) {
    const g = d * SIDE, H = 2.2, F = V - 2.9, ends = [];
    box(g - H, g + H, F, V, -4, T, GRANITE, STONE);
    box(g - H, g + H, F, F + 0.3, T, T + 0.8, GRANITE, STONE); box(g - H - 0.05, g + H + 0.05, F - 0.07, F + 0.37, T + 0.8, T + 0.95, STONE);
    for (const q of [-1, 1]) {
      let i = 0, low = T;
      for (; i < 32; i++) {
        const x = g + q * (H + 0.3 * i), y = T - 0.16 * (i + 1), [u0, u1] = [Math.min(x, x + q * 0.3), Math.max(x, x + q * 0.3)];
        if (ground(...world([x, V - 1.4])) - Z > y - 0.02) break;
        box(u0, u1, F + 0.3, V, -4, y, GRANITE, STONE); low = y;
      }
      // Sloping cheek with turned posts between the steps and the square.
      const x0 = g + q * H, x1 = g + q * (H + 0.3 * i + 0.4), P = (x, v, y) => [x, v, Z + y], cheek = (y0, y1, z0, z1, v0, v1, k) => {
        const a = [P(x0, v0, y0), P(x1, v0, z0), P(x1, v0, z1), P(x0, v0, y1)], b = a.map(([x, , y]) => [x, v1, y]);
        if (q < 0) { s.poly([...a].reverse(), k); s.poly(b, k); } else { s.poly(a, k); s.poly([...b].reverse(), k); }
        for (const [m, n] of [[3, 2], [1, 0], [2, 1]]) { const f = [a[m], a[n], b[n], b[m]]; s.poly(q < 0 ? f.reverse() : f, k); }
      };
      cheek(-4, T + 0.1, -4, low - 0.05, F, F + 0.3, GRANITE); cheek(T + 0.75, T + 0.9, low + 0.6, low + 0.75, F - 0.05, F + 0.35, STONE);
      for (let m = 0; m < i; m += 1) { const f = (m + 0.5) / i, x = x0 + (x1 - x0) * f, y = T + 0.1 + (low - 0.15 - T) * f; s.beam(P(x, F + 0.15, y), P(x, F + 0.15, y + 0.66), 0.08, 0.055, STONE, 5); }
      box(x1 - 0.3, x1 + 0.3, F - 0.1, F + 0.45, -4, low + 0.95, GRANITE, STONE);
      ends.push(x1 + q * 0.3);
      // Green lamp post with a white globe beside the landing.
      const lu = g + q * 1.9, lv = V + 0.6;
      s.beam([lu, lv, Z + T], [lu, lv, Z + T + 0.5], 0.2, 0.12, COPPER, 8, true); s.beam([lu, lv, Z + T + 0.5], [lu, lv, Z + T + 2.7], 0.07, 0.055, COPPER, 8, true);
      for (const [r0, r1, y] of [[0.12, 0.24, 2.7], [0.24, 0.24, 2.87], [0.24, 0.1, 3.04]]) s.beam([lu, lv, Z + T + y], [lu, lv, Z + T + y + 0.17], r0, r1, GLOBE, 10, true);
      s.lamp(lu, lv, Z + T + 2.95, 0, -1, true);
    }
    const [e0, e1] = [Math.min(...ends), Math.max(...ends)]; solids.push([[e0, F - 0.1], [e1, F - 0.1], [e1, V], [e0, V]].map(world));
  }
  { // Dark canopy that rises outwards, and a glazed front between panels of brass
    const [u0, u1] = [2, 19.7], P = (u, v, y) => [u, v, Z + y], tip = -5.2, BRASS = '#8d6b36';
    s.finish([BRASS], 0.45, true);
    s.quad(P(u0, tip, 5.35), P(u1, tip, 5.35), P(u1, 0, 4.6), P(u0, 0, 4.6), IRON); s.quad(P(u0, 0, 4), P(u1, 0, 4), P(u1, tip, 5.2), P(u0, tip, 5.2), '#5f4b2e');
    s.quad(P(u0, tip, 5.2), P(u1, tip, 5.2), P(u1, tip, 5.35), P(u0, tip, 5.35), IRON); s.poly([P(u0, 0, 4), P(u0, tip, 5.2), P(u0, tip, 5.35), P(u0, 0, 4.6)], IRON); s.poly([P(u1, tip, 5.2), P(u1, 0, 4), P(u1, 0, 4.6), P(u1, tip, 5.35)], IRON);
    for (const [a, b, k] of [[2, 4.4, BRASS], [17.3, 19.7, BRASS]]) face(a, b, 0, 4, 0.12, k);
    face(4.4, 17.3, 0, 4, 0.08, IRON);
    for (let i = 0; i < 9; i++) { const w = 12.9 / 9; face(4.4 + i * w + 0.05, 4.4 + (i + 1) * w - 0.05, 0.1, 2.6, 0.11, HALL); face(4.4 + i * w + 0.05, 4.4 + (i + 1) * w - 0.05, 2.7, 3.95, 0.11, HALL); }
    for (const u of [2.03, 19.67]) s.quad(...(u < 10 ? [P(u, V + 0.1, 0), P(u, 0, 0), P(u, 0, T), P(u, V + 0.1, T)] : [P(u, 0, 0), P(u, V + 0.1, 0), P(u, V + 0.1, T), P(u, 0, T)]), BRASS);
    for (const u of [6, 13.3]) s.lamp(u, -3, Z + 4.6, 0, -1);
  }
  // Closed parasols, box trees in tubs and parasols over the tables on the northern terrace.
  for (const u of [-20, -15.4, -10.8, -6.2]) { const v = -4.6; s.beam([u, v, Z + T], [u, v, Z + T + 2.6], 0.04, 0.04, IRON, 6); const p = [[-2, -2], [2, -2], [2, 2], [-2, 2]].map(([x, y]) => [u + x, v + y, Z + T + 2.45]); for (let i = 0; i < 4; i++) { s.tri(p[i], p[(i + 1) % 4], [u, v, Z + T + 3.15], '#35343a', true); s.quad([...p[i].slice(0, 2), Z + T + 2.27], [...p[(i + 1) % 4].slice(0, 2), Z + T + 2.27], p[(i + 1) % 4], p[i], '#2d2c31', true); } }
  for (const u of [-39, -36.8, -28.8, 27.5, 36.8, 39]) { const v = V + 0.75; s.beam([u, v, Z + T], [u, v, Z + T + 0.62], 0.26, 0.36, IRON, 8, true); for (const [r0, r1, y0, y1] of [[0.2, 0.42, 0.6, 0.85], [0.42, 0.42, 0.85, 1.1], [0.42, 0.16, 1.1, 1.38]]) s.beam([u, v, Z + T + y0], [u, v, Z + T + y1], r0, r1, HEDGE, 9, true); }

  // ---- the front: eleven arches between two groups of four giant columns ---------------------------------------------------
  const W = 4.54, FOOT = 4.5;
  for (let j = 0; j < 11; j++) {
    const u = (j - 5) * W;
    strip(u - W / 2, u + W / 2, -3, FOOT, GRANITE, u, [{ y0: 3.35, y1: 4.05, half: 0.8, rows: 1, cols: 2 }]);
    strip(u - W / 2, u + W / 2, FOOT, 17.85, BRICK, u, [{ y0: 5.05, y1: 8.4, half: 1.02, rise: 1.02, rows: 3, cols: 3, pane: HALL, frame: '#6b3d2c', sill: true }, ...UPPER]);
    s.box(u - 0.16, u + 0.16, -0.2, 0, Z + 8.62, Z + 9, STONE); s.box(u - 0.28, u + 0.28, -0.14, 0, Z + 8.55, Z + 8.72, STONE);
  }
  for (const d of [-1, 1]) {
    const g = d * SIDE, q = 4.05, near = 5.5 * W;
    for (const [a, b, k] of [[near, SIDE - 1.5 * q, 0], [SIDE + 1.5 * q, L, 1]].map(([a, b, k]) => (d < 0 ? [-b, -a, k] : [a, b, k]))) {
      face(a, b, -3, FOOT, 0, GRANITE); face(a, b, FOOT, 17.85, 0, BRICK);
      if (k) quoin(d < 0 ? a : b - 2.6, d < 0 ? a + 2.6 : b, FOOT + 0.2);
    }
    for (const o of [-1, 0, 1]) {
      const u = g + o * q, k = [u - q / 2, u + q / 2];
      if (o) {
        strip(...k, -3, FOOT, GRANITE, u, []);
        strip(...k, FOOT, 17.85, BRICK, u, [{ y0: 4.95, y1: 6.3, half: 0.55, rows: 2 }, { y0: 7.45, y1: 8.55, half: 0.42, rise: 0.54, rows: 1, cols: 1, pane: ROOM }, ...UPPER]);
      } else {
        strip(...k, -3, 3.1, GRANITE, u, []);
        strip(...k, 3.1, 17.85, BRICK, u, [{ y0: 3.12, y1: 7.6, half: 1.35, rise: 1.35, rows: 3, cols: 2, pane: HALL, frame: DOOR, door: 2 }, { ...UPPER[0], half: 0.95 }, UPPER[1]]);
      }
      // Balcony of turned stone posts in front of the tall windows.
      const w = o ? 1.05 : 1.3;
      box(u - w, u + w, -0.62, 0, 10.35, 10.55, STONE); box(u - w, u + w, -0.6, -0.36, 11.35, 11.5, STONE);
      for (let i = 0; i < 6; i++) s.beam([u - w + 0.14 + (i * (2 * w - 0.28)) / 5, -0.48, Z + 10.55], [u - w + 0.14 + (i * (2 * w - 0.28)) / 5, -0.48, Z + 11.35], 0.085, 0.06, STONE, 5);
    }
    for (const o of [-5.55, -2.55, 2.55, 5.55]) {
      const u = g + o, v = -1.15;
      box(u - 0.82, u + 0.82, v - 0.82, 0, 2.6, 4.75, GRANITE, STONE); s.beam([u, v, Z + 4.75], [u, v, Z + 5.1], 0.8, 0.66, COLUMN, 14, true);
      for (let i = 0; i < 8; i++) { const r = 0.62 - i * 0.012; s.beam([u, v, Z + 5.1 + i * 1.12], [u, v, Z + 6.2 + i * 1.12], r, r - 0.022, COLUMN, 14, true); } // drums with open joints
      box(u - 0.6, u + 0.6, v - 0.6, v + 0.6, 14.05, 14.25, COLUMN);
      for (const x of [-0.62, 0.62]) for (const [r, a, b] of [[0.32, 0.62, 0.62], [0.12, 0.7, 0.7]]) s.beam([u + x, v - a, Z + 13.95], [u + x, v + b, Z + 13.95], r, r, COLUMN, 10); // volutes
      box(u - 0.62, u + 0.62, v - 0.66, 0, 14.25, 15.7, COLUMN); box(u - 0.9, u + 0.9, v - 0.92, 0, 15.7, 15.95, COLUMN);
      for (const [r0, r1, y0, y1] of [[0.42, 0.3, 15.95, 16.15], [0.3, 0.56, 16.15, 16.7], [0.56, 0.5, 16.7, 17.05], [0.5, 0.3, 17.05, 17.2], [0.34, 0.36, 17.2, 17.32]]) s.beam([u, v, Z + y0], [u, v, Z + y1], r0, r1, COLUMN, 12, true);
      for (const x of [-1, 1]) { s.beam([u + x * 0.5, v, Z + 16.7], [u + x * 0.74, v, Z + 16.95], 0.06, 0.06, COLUMN, 5); s.beam([u + x * 0.74, v, Z + 16.95], [u + x * 0.36, v, Z + 17.2], 0.06, 0.06, COLUMN, 5); }
    }
  }
  for (const u of [-36, -27.8, 27.8, 36]) s.lamp(u, -1.6, Z + 5.4, 0, -0.3, true); // uplights between the columns
  courses(2 * L, FOOT);
  for (const u of [-35.8, -27.7, -16.8, -5.6, 5.6, 16.8, 27.7, 35.8]) oculus(u);
  { // clock at the southern corner; it stands still
    const u = 39.9, y = Z + 12.4, disc = (r, v, k) => s.poly(Array.from({ length: 24 }, (_, i) => [u + r * Math.cos((i / 24) * TAU), v, y + r * Math.sin((i / 24) * TAU)]), k);
    disc(1.16, -0.1, COPPER); disc(1.05, -0.12, glass('#ece9df', 0.03, 1.05));
    for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; s.beam([u + 0.82 * Math.cos(t), -0.13, y + 0.82 * Math.sin(t)], [u + 0.97 * Math.cos(t), -0.13, y + 0.97 * Math.sin(t)], 0.028, 0.028, IRON, 4); }
    for (const [r, t] of [[0.5, -0.65], [0.85, 0]]) s.beam([u, -0.15, y], [u + r * Math.cos(t), -0.15, y + r * Math.sin(t)], 0.045, 0.025, IRON, 4);
    block(u - 1.5, u + 1.5, 14, 14.2, 0.3, STONE); block(u - 0.9, u + 0.9, 10.75, 10.85, 0.16, STONE);
  }

  // ---- the street and back walls: granite below, brick above ---------------------------------------------------------------
  all.forEach((a, i) => {
    const b = next(i), l = length(a, b), h = l / 2;
    if (kind[i] === 'front') return;
    s.along(a, b);
    if (kind[i] === 'end') { face(-h, h, -3, EAVES, 0, BRICK); courses(l, 3.9); return; }
    if (kind[i] === 'court') {
      face(-h, h, COURT - 0.5, KNEE, 0, BRICK);
      const n = Math.floor(l / 4.4);
      for (let j = 0; j < n; j++) for (const [y0, y1] of [[11, 13.6], [15.3, 17], [18.9, 20.6]]) { const u = -h + ((j + 0.5) * l) / n; face(u - 0.7, u + 0.7, y0, y1, 0.03, OAK); for (const d of [-0.32, 0.32]) face(u + d - 0.26, u + d + 0.26, y0 + 0.1, y1 - 0.1, 0.05, ROOM); }
      return;
    }
    // The curved back is three walls of the map: corners stand only at its two ends.
    const long = l > 20, c0 = long || i === 2 ? 2.6 : 0, c1 = long || kind[(i + 1) % all.length] === 'end' ? 2.6 : 0, n = Math.max(2, Math.round((l - c0 - c1) / 4.35)), w = (l - c0 - c1) / n, x0 = -h + c0;
    if (c0) { face(-h, x0, 3.9, 17.85, 0, BRICK); quoin(-h, x0 - 0.35, 4.1); face(-h, x0, -3, 3.9, 0, GRANITE); }
    if (c1) { face(h - c1, h, 3.9, 17.85, 0, BRICK); quoin(h - c1 + 0.35, h, 4.1); face(h - c1, h, -3, 3.9, 0, GRANITE); }
    for (let j = 0; j < n; j++) {
      const u0 = x0 + j * w, u = u0 + w / 2, door = chance(j * 3.7 + i) > 0.86;
      strip(u0, u0 + w, -3, 3.9, GRANITE, u, [{ y0: door ? 0 : 0.35, y1: 3.35, half: 1, rise: 1, rows: 2, pane: HALL, door: door ? 1 : 0 }]);
      strip(u0, u0 + w, 3.9, 17.85, BRICK, u, STREET);
      if (kind[i] === 'south') { if (j % 2 === 0) oculus(u); } else if (j < n - 1 || !long) gabled(long ? u0 + w : u);
    }
    for (const u of long ? [x0 - 0.1, h - c1 + 0.1] : []) s.beam([u, -0.14, Z], [u, -0.14, Z + 17.6], 0.08, 0.08, COPPER, 6); // rain pipes
    courses(l, 3.9);
  });

  // ---- mansard roof over the wings -----------------------------------------------------------------------------------------
  s.at(0, 0, 0);
  const rounds = [[-0.85, 0, 18.24], [0.3, 0, 18.7], [1, 0, 19.8], [1.55, 0, 21], [1.95, 0, KNEE], [1.7, -0.25, KNEE], [1.7, -0.25, KNEE + 0.18], [5.4, 4.6, 24.4]].map(([o, c, y]) => [inset(all, (i) => (kind[i] === 'court' ? c : o)), Z + y]);
  for (let r = 1; r < rounds.length; r++) {
    const [[p, y0], [q, y1]] = [rounds[r - 1], rounds[r]];
    all.forEach((_, i) => { const j = (i + 1) % all.length; if (kind[i] !== 'court' || r > 4) s.quad([...p[i], y0], [...p[j], y0], [...q[j], y1], [...q[i], y1], r === 5 || r === 6 ? COPPER : SLATE); });
  }
  s.cap(...rounds.at(-1), SLATE);
  // Copper along the hips, and the courses of the slates as faint lines.
  all.forEach((_, i) => { if (kind[i] === 'court' && kind[(i + 15) % 16] === 'court' || i === 3 || i === 4) return; for (let r = 1; r < 8; r++) if (r !== 5 && r !== 6) s.beam([...rounds[r - 1][0][i], rounds[r - 1][1]], [...rounds[r][0][i], rounds[r][1]], 0.09, 0.09, COPPER, 4); });
  s.along(all[0], all[1]);
  for (const [u, v, r, top] of [[36, 15, 2.2, 28], [-29.4, 7, 1.5, 26.8]]) { // the great chimneys
    s.box(u - r, u + r, v - r, v + r, Z + 21, Z + top - 3, BRICK, STONE); s.box(u - r - 0.15, u + r + 0.15, v - r - 0.15, v + r + 0.15, Z + top - 3, Z + top - 2.7, STONE);
    s.beam([u, v, Z + top - 2.7], [u, v, Z + top - 0.3], r * 0.62, r * 0.62, BRICK, 14, true); s.beam([u, v, Z + top - 0.3], [u, v, Z + top], r * 0.72, r * 0.72, COPPER, 14, true);
  }
  for (const u of [-19.6, -4.6, 8, 23]) { s.box(u - 0.6, u + 0.6, 6.4, 7.8, Z + 23.8, Z + 25.4, COPPER); s.box(u - 0.72, u + 0.72, 6.28, 7.92, Z + 25.4, Z + 25.55, COPPER); }

  // ---- slate-clad tower and links -----------------------------------------------------------------------------------------
  /**
   * Cladding from a to b in courses of long thin strips; `rows` of windows that never stand quite above each other. Between u = open[0] and
   * open[1] the top floor has no roof: its windows are holes in a wall with an inside, down to the floor DECK.
   */
  const clad = (a, b, y0, y1, tones, rows, step, seed, open = [0, 0]) => {
    s.along(a, b);
    const l = length(a, b), h = l / 2, copper = tones === PLANK, n = Math.round((y1 - y0) / (copper ? 0.39 : 0.78)), dy = (y1 - y0) / n, m = Math.max(1, Math.round(l / step)), w = l / m;
    const course = (z) => y0 + Math.round((z - y0) / dy) * dy, holes = [], panes = [];
    rows.forEach(([z0, z1], r) => {
      if (z0 < y0 || z1 > y1) return;
      for (let j = 0; j < m; j++) {
        const q = chance(j * 2.9 + r * 4.7 + seed), half = q > 0.45 ? 0.82 : 0.52, u = -h + (j + 0.5) * w + (chance(j * 5.1 + r * 8.3 + seed) - 0.5) * (w - 2 * half - 0.3);
        if (z1 > DECK && u > open[0] && u < open[1]) { const v = Math.max(open[0] + 1.6, (holes.at(-1)?.[1] ?? -h) + 1.5, Math.min(open[1] - 1.6, u)); if (v < open[1] - 1.5) holes.push([v - 0.95, v + 0.95, course(z0 + 0.3), course(z1 - 0.2)]); }
        else panes.push([u - half, u + half, z0, z1]);
      }
    });
    for (let r = 0; r < n; r++) {
      const y = y0 + r * dy, cut = holes.filter(([, , z0, z1]) => y + dy / 2 > z0 && y + dy / 2 < z1);
      let k = 0;
      [-h, ...cut.map((o) => o[1])].forEach((from, i) => {
        const to = cut[i]?.[0] ?? h;
        for (let u = from; u < to - 0.01; k++) { const v = 2 + 4.5 * chance(r * 7.3 + k * 3.1 + seed), e = to - u - v < 0.7 ? to : u + v; face(u, e, y, y + dy, 0, tones[Math.floor(chance(r * 3.3 + k * 5.7 + seed) * tones.length)]); u = e; }
      });
    }
    for (const [u0, u1, z0, z1] of panes) { face(u0 - 0.05, u1 + 0.05, z0 - 0.05, z1 + 0.05, 0.02, IRON); face(u0, u1, z0, z1, 0.05, CURTAIN); }
    if (open[1] > open[0]) inside(open[0], open[1], holes, y1);
  };
  /** The back of a wall without a room behind it, THICK metres in, with what the holes [u0, u1, y0, y1] show of the wall's thickness. */
  const THICK = 0.45, inside = (from, to, holes, top) => {
    const back = (u0, u1, y0, y1) => s.quad([u1, THICK, Z + y0], [u0, THICK, Z + y0], [u0, THICK, Z + y1], [u1, THICK, Z + y1], SHEET);
    let u = from;
    for (const [u0, u1, z0, z1] of holes) {
      back(u, u0, DECK, top); back(u0, u1, DECK, z0); back(u0, u1, z1, top); u = u1;
      const P = (x, v, z) => [x, v, Z + z];
      s.quad(P(u0, 0, z0), P(u1, 0, z0), P(u1, THICK, z0), P(u0, THICK, z0), IRON); s.quad(P(u0, THICK, z1), P(u1, THICK, z1), P(u1, 0, z1), P(u0, 0, z1), IRON);
      s.quad(P(u0, 0, z0), P(u0, THICK, z0), P(u0, THICK, z1), P(u0, 0, z1), IRON); s.quad(P(u1, THICK, z0), P(u1, 0, z0), P(u1, 0, z1), P(u1, THICK, z1), IRON);
      s.box(u0, u1, 0.2, 0.26, Z + z0 + 0.25, Z + z0 + 0.32, IRON);
    }
    back(u, to, DECK, top);
    s.quad([from, 0, Z + top], [to, 0, Z + top], [to, THICK, Z + top], [from, THICK, Z + top], IRON);
  };
  const LOW = [[4.9, 7.2], [8, 10.4], [11.1, 14.4], [15.1, 17.7]], ROWS = [...LOW, ...Array.from({ length: 7 }, (_, r) => [18.7 + r * 3.1, 21.3 + r * 3.1]), [40.5, 43.4]], TOP = 44.7, LINK = 18.4, DECK = 40, OPEN = 13.65; // OPEN: how far the deck reaches from the western wall
  const tower = [[494.9, 116.6], [499.8, 100.5], [527.5, 107.6], [522.9, 122.9]], cut = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const S2 = length(tower[1], tower[2]) / 2, N2 = length(tower[3], tower[0]) / 2;
  clad(tower[1], tower[2], COURT, TOP, PLANK, ROWS, 3.4, 1, [-S2, OPEN - S2]); clad(tower[3], tower[0], COURT, TOP, TILE, ROWS, 3.4, 2, [N2 - OPEN - 0.9, N2]);
  // Its two ends are split by a slit of glass from top to bottom: planks to the south, dark tiles to the north.
  for (const [a, b, first, second, y0, seed] of [[tower[0], tower[1], TILE, PLANK, COURT, 3], [tower[2], tower[3], PLANK, TILE, -3, 4]]) {
    const half = first === TILE ? length(a, b) * 0.225 : 0; // the western end is that of the deck
    clad(a, cut(a, b, 0.45), y0, TOP, first, ROWS, first === TILE ? 7 : 3.6, seed, [-half, half]); clad(cut(a, b, 0.55), b, y0, TOP, second, ROWS, second === TILE ? 7 : 3.6, seed + 5, [-half, half]);
    s.along(a, b); const w = length(a, b) * 0.05;
    if (half) inside(-w, w, [], TOP);
    face(-w, w, y0, half ? TOP : TOP - 0.7, -0.5, IRON);
    for (const d of [-1, 1]) s.quad(...(d < 0 ? [[-w, 0, Z + y0], [-w, 0.5, Z + y0], [-w, 0.5, Z + TOP], [-w, 0, Z + TOP]] : [[w, 0.5, Z + y0], [w, 0, Z + y0], [w, 0, Z + TOP], [w, 0.5, Z + TOP]]), IRON);
    for (let y = Math.max(y0, 0); y < TOP - 3; y += 3.1) face(-w + 0.08, w - 0.08, y + 0.15, y + 2.95, -0.46, glass('#7f95a3', 0.9, 0.7));
  }
  s.along(tower[1], tower[2]);
  poolDeck(s, Z + DECK, -S2, OPEN - S2, 16.3, Z + TOP);
  for (const v of [1.9, 3.8, 5.6]) s.box(9.3, 10.8, v - 0.75, v + 0.75, Z + TOP - 0.6, Z + TOP + 0.5, '#dfe0dc');
  s.at(0, 0, 0); s.cap([cut(tower[1], tower[2], OPEN / S2 / 2), tower[2], tower[3], cut(tower[0], tower[3], (OPEN + 0.75) / N2 / 2)], Z + TOP - 0.6, '#3a3a38'); s.skin([...tower].reverse(), () => Z + TOP - 0.6, [...tower].reverse(), () => Z + TOP, IRON);
  const north = [[503.6, 125.6], [505.5, 119], [522.9, 122.9], [521, 129.5]], south = [[512.5, 104.5], [518, 86.6], [532.6, 90.8], [527.5, 107.6]];
  clad(north[2], north[3], -3, LINK, TILE, LOW, 2.6, 11); clad(north[0], north[1], COURT, LINK, TILE, LOW, 3, 12); clad(south[2], south[3], -3, LINK, PLANK, LOW, 2.5, 13); clad(south[0], south[1], COURT, LINK, PLANK, LOW, 3, 14);
  s.at(0, 0, 0); for (const r of [north, south]) s.cap(r, Z + LINK, '#3a3a38');
  hotelYard(s, Z + COURT, [[461.8, 123.6], [480.9, 63], [521.7, 63.5], [520.9, 74.7], [518, 86.6], [527, 107], [521.3, 129.6], [503.6, 125.6], [500.7, 135.4], [479.9, 129.2]],
    { front: () => s.along(all[0], all[1]), clad, rows: ROWS, brick: BRICK, planks: PLANK, tiles: TILE });
  // Way in at the back, between dark slots, and the gates of the yard under the tower.
  const back = (e) => ground(...e) - Z;
  s.along(south[2], south[3]); { const y = back([535, 100]); face(-3.6, 1.6, y, 3.9, 0.06, IRON); for (let i = 0; i < 4; i++) face(-3.4 + i * 1.22, -2.28 + i * 1.22, y + 0.1, 2.9, 0.1, HALL); for (const u of [-6.6, 4.4]) face(u, u + 1, y, 3.9, 0.06, IRON); s.lamp(-1, -0.6, Z + 3.6, 0, -1); }
  s.along(tower[2], tower[3]); { const y = back([530, 116]); for (const u of [1.4, 4.5]) face(u, u + 2.6, y, 2.9, 0.05, '#55534c'); }
  s.at(0, 0, 0);
  return solids;
}
