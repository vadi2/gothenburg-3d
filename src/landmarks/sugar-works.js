// The old sugar works at Klippan, up the hill behind the brewery, now studios and offices; with the brewery's brick shed, its office
// of 1913 and the old kilns. Plan from the map data, roofs and heights from an aerial photo: docs/reference/klippan.md.
// Drawn with the sculptor of landmarks-river.js. Heights are above the lowest ground under each group of houses.
import { paint as bricks, roof as pitched, walls as hall, win as windowIn } from './klippan-quay.js';

const RED = '#937769', TAN = '#a08873', DEEP = '#7d6458', SHEET = '#8a5647', SHEET_RIB = '#7a4a3d', MAROON = '#6e4540', PLASTER = '#d9d2c4', TAR = '#54555a', GREY = '#77838a', TILE = '#b06a45', VERDIGRIS = '#8fb3a1', STONE = '#a59f92', GREEN = '#46654f', DOOR = '#7f9f98', STEEL = '#33383a', CONCRETE = '#a9a297', SLATE = '#4a4d52';
const PANE = { hex: '#3c4a4d', g: 0.95, lit: 0.3 }, SKY = { hex: '#a9bcbd', g: 0.4, lit: 0.2 };
const paint = (s) => {
  bricks(s); s.photo([RED, TAN, DEEP], 'brick-red'); s.photo([TILE], 'roof-tiles'); s.photo([CONCRETE], 'concrete'); s.photo([STONE], 'granite-blocks'); s.photo([PLASTER], 'plaster-rough');
  s.finish([SHEET, SHEET_RIB, MAROON, GREEN, DOOR, STEEL, SLATE], 0.7); s.finish([TAR, GREY], 0.85); s.finish([VERDIGRIS], 0.75);
};
const area = (p) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2;
const inside = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

// Four frames, one per direction in which the works were built: [east, north, angle].
const SPINE = [-3616.7, -2032.1, Math.atan2(0.838, -0.545)], WING = [-3656.3, -1949.9, Math.atan2(-29.8, 23.2)], YARD = [-3610.7, -2006.2, Math.atan2(7.1, 45.7)], ROCK = [-3612.7, -1936.5, Math.atan2(-21.9, 20.4)], STREET = [-3586, -2047.4, Math.atan2(-1.6, 34)];
const out = ([e, n, A], [u, v]) => [e + u * Math.cos(A) - v * Math.sin(A), n + u * Math.sin(A) + v * Math.cos(A)];

/**
 * The houses: frame, outline in it, height of the walls (or strips of roof across v), colours, and the windows as
 * [heights of the sills, distance between them, width, height].
 */
export const HOUSES = [
  { at: STREET, p: [[0, 0], [34, 0], [33.6, 21.4], [0, 21.4]], strips: [[0, 22.6, 15.5, 25.2], [15.5, 25.2, 21.5, 23.6]], wall: RED, roof: TAR, win: [[10.3, 13.4, 16.5, 19.6], 3.5, 1.35, 1.75] },
  { at: SPINE, p: [[-23, -17.4], [-23.2, 0.4], [-5.1, -5.2], [-4.6, -15.6], [-9, -17.6], [-8.4, -25.2], [-13.4, -25.2], [-20, -30]], world: [[-3585.4, -2039], [-3600.5, -2048.7], [-3609.6, -2033.5], [-3601, -2028.2], [-3597.8, -2029.5], [-3591.6, -2025.4], [-3589.1, -2029.6], [-3585.1, -2028.5]], h: 21, wall: RED, roof: TAR, win: [[10.8, 14.4, 17.9], 3.7, 1.7, 2] },
  { at: SPINE, p: [[-4.9, 0.5], [26, 0.5], [26, -14.4], [-5, -15.8]], h: 28, wall: RED, roof: TAR, win: [[10.6, 14.2, 18, 22.2], 5, 1.9, 2.2] },
  { at: SPINE, p: [[26, 0.4], [59.7, 0.4], [59.6, -8.3], [52.8, -14.8], [41, -14.2], [26, -14.2]], h: 25.5, wall: TAN, roof: GREY, win: [[4.4, 8, 11.6, 15.2], 3, 1.2, 1.9] },
  { at: SPINE, p: [[0, 0], [0, 10.7], [3.4, 10.7], [3.4, 0]], h: 19.6, wall: TAN, roof: MAROON, dentils: true, win: [[10.5, 13.9, 17.4], 3.4, 1.5, 1.5] },
  { at: SPINE, p: [[3.4, 0], [3.4, 10.7], [18, 10.7], [18, 0]], h: 19.6, wall: TAN, roof: MAROON, dentils: true, win: [[10.2, 13.6, 16.6], 3.6, 1.4, 1.6] },
  { at: SPINE, p: [[18, 0], [18, 10.7], [34.3, 10.7], [34.4, 0]], h: 17, wall: RED, roof: MAROON, win: [[8, 11, 14], 3.3, 1.3, 1.6] },
  { at: SPINE, p: [[34.6, 0], [34.6, 20.7], [52, 20], [52, 0]], h: 14.4, wall: TAN, roof: MAROON, win: [[7.2, 10.8], 4.3, 1.9, 2.2] },
  { at: SPINE, p: [[52, -1], [52, 20], [59.7, 19], [59.7, -1]], h: 17.4, wall: RED, roof: VERDIGRIS, win: [[4.4, 8, 12], 3.3, 1.5, 2.4] },
  { at: WING, p: [[0, 0], [38, 0], [38, 15.9], [0, 15.9]], strips: [[0, 7.4, 8, 9.8], [8, 9.8, 16, 7.4]], wall: RED, roof: SHEET, win: [[1, 4.3], 3.8, 1.6, 1.7] },
  { at: WING, p: [[26.3, 15.9], [26.2, 21], [41.3, 18.2], [43.5, 14.8], [48.8, 25], [56.9, 20.7], [52, 2], [38, 0], [38, 15.9]], h: 9.2, wall: DEEP, roof: CONCRETE, win: [[5.6], 4, 1.2, 1.4] },
  { at: YARD, p: [[-1, 0], [27, 0], [30, 17.4], [20, 17.8], [-1, 18]], strips: [[0, 19.4, 9.5, 24.6], [9.5, 24.6, 18.1, 19.8]], wall: RED, roof: TILE, win: [[10, 13.3, 16.4], 2.9, 1.5, 1.9] },
  { at: YARD, p: [[-7.6, 4.8], [-1, 4.6], [-1, 18], [-13.8, 18.2]], h: 21.6, wall: RED, roof: SHEET, win: [[5.5, 9, 12.5, 16], 3, 1.2, 1.7] },
  { at: YARD, p: [[27, 0], [46.3, 0], [46.3, 5], [69, 5.9], [65.3, 21.3], [48.7, 17.2], [30, 17.4]], h: 20.4, wall: TAN, roof: TAR, win: [[10.6, 14, 17.2], 3.1, 1.4, 1.8] },
  { at: YARD, p: [[52.1, -24.2], [72.8, -19], [67.9, 0.8], [69.6, 5.8], [47.5, 3], [47.5, -4.4], [49.7, -11.2]], h: 23.4, wall: RED, roof: TAR, edge: PLASTER, win: [[10.4, 13.8, 17.2, 20.4], 3.4, 2, 2.1] },
  { at: ROCK, p: [[-4.6, 30.4], [-3.8, 4.2], [-6.7, -6.6], [-3.2, -7.8], [0, 0], [51.5, 0], [50.6, 18.1], [13.5, 18.2], [14.1, 30.2]], h: 25.3, wall: RED, roof: GREY, win: [[1, 4.2, 7.4, 10.6, 13.8, 17, 20.4], 3.3, 1.25, 1.75] },
  { at: ROCK, p: [[30, 0], [30.4, -14.6], [43.5, -15.5], [48.8, -19.5], [56, -9.9], [52, 0]], h: 18.6, wall: TAN, roof: TAR, win: [[5.2, 8.4, 11.6, 14.8], 3.2, 1.4, 1.7] },
].map((h) => { const p = area(h.p) < 0 ? h.p.slice().reverse() : h.p; return { ...h, p, ring: h.world ?? p.map((q) => out(h.at, q)), high: h.h ?? Math.max(...h.strips.flatMap(([, a, , b]) => [a, b])) - 3 }; });

/** Copper cap on a short brick turret: square, u and v = its middle. */
function turret(s, u, v, r, from, brick, top, k = VERDIGRIS) {
  s.box(u - r, u + r, v - r, v + r, from, brick, RED); s.box(u - r - 0.25, u + r + 0.25, v - r - 0.25, v + r + 0.25, brick, brick + 0.3, k); s.pyramid(u, v, r + 0.2, brick + 0.3, top, k); s.beam([u, v, top - 0.2], [u, v, top + 1.6], 0.07, 0.03, STEEL, 5);
}
const square = (u, v, a, b = a) => [[u - a, v - b], [u + a, v - b], [u + a, v + b], [u - a, v + b]];

function sugarWorks(s, ring, ground, extra, clear, gate = () => false) {
  if (!ring) return;
  paint(s);
  // The low houses first: they stand in front of the high ones, which then need no painting behind them
  for (const h of HOUSES.slice().sort((a, b) => a.high - b.high)) {
    // An outline given in world metres keeps its frame, so that only one way of drawing is needed.
    const [e, n, A] = h.at, c = Math.cos(A), d = Math.sin(A), p = h.world ? h.world.map(([x, y]) => [(x - e) * c + (y - n) * d, (y - n) * c - (x - e) * d]) : h.p, shape = area(p) < 0 ? p.slice().reverse() : p;
    s.at(e, n, A);
    const walls = hall(s, shape, 1, h.strips ?? [[-60, h.h, 60, h.h]], { wall: h.wall, roof: h.roof });
    const [sills, pitch, W, H] = h.win;
    for (const w of walls) {
      const n = Math.round((w.l - 0.8) / pitch);
      // Nothing on the wall where a street goes in under the house
      const cut = (t, y) => [-1.1, 0, 1.1].some((d) => [0, 1].some((up) => gate(...out(h.at, w.at(t + d, 0, 0.05)), y + up * H)));
      const free = (t, y, reach) => { const q = out(h.at, w.at(t, 0, reach)); return ground(...q) < y - 0.35 && !cut(t, y) && !HOUSES.some((o) => o !== h && o.high > y && inside(...q, o.ring)); };
      const middle = w.l > 9 ? n >> 1 : -1;
      for (let i = 0; i < n; i++) {
        const t = 0.4 + ((i + 0.5) * (w.l - 0.8)) / n, foot = ground(...out(h.at, w.at(t, 0, 0.6))), rows = sills.filter((y) => y + H < w.top(t) - 0.3 && free(t, y, 0.6));
        // The way in: a door in place of the window in the middle of the ground floor
        const door = i === middle && !cut(t, foot + 0.5) && rows[0] - foot < 1.9 ? rows.shift() : null;
        if (door !== null) windowIn(w, t, foot, 1.5, Math.max(door + H - foot, 2.3), { k: PANE, frame: DOOR, arch: 0.24, sill: null });
        for (const y of rows) windowIn(w, t, y, W, H, { k: PANE, frame: GREEN, arch: 0.24, sill: null });
      }
      if (w.l > 9) for (const t of [0.3, w.l - 0.3]) { const y = w.top(t) - 0.8; if (free(t, y - 1.5, 0.6)) s.beam(w.at(t, ground(...out(h.at, w.at(t, 0, 0.6))), 0.14), w.at(t, y, 0.14), 0.07, 0.07, STEEL, 5); }
      if (h.dentils && free(w.l / 2, 12, 0.6)) for (let t = 0.2; t < w.l - 0.3; t += 0.48) w.face(t, t + 0.24, w.top(t) - 1, w.top(t) - 0.78, PLASTER, 0.1);
      if (Math.abs(w.top(0.2) - w.top(w.l / 2)) < 0.2 && free(w.l / 2, w.top(w.l / 2) - 2, 0.6)) { w.face(0, w.l, w.top(w.l / 2) - 0.75, w.top(w.l / 2) - 0.45, h.edge ?? DEEP, 0.08); if (h.edge) w.face(0, w.l, w.top(w.l / 2) - 0.35, w.top(w.l / 2) + 0.06, h.edge, 0.2); }
    }
  }
  s.at(...STREET); s.box(5, 23, 6, 8.6, 22.5, 25, SHEET); for (const [u, v] of [[27, 9.5], [30.5, 6]]) s.beam([u, v, 23], [u, v, 25.6], 0.8, 0.8, SHEET, 10, true); s.box(0.6, 2.6, 12.5, 14.5, 23, 27, RED, PLASTER);
  // Red penthouse with its chimney over the corner house
  s.at(-3595.5, -2030.5, STREET[2] + 0.5); s.prism(square(0, 0, 3.6, 2.8), 20, 26.4, SHEET, TAR); s.box(1.2, 3.2, 1, 2.6, 26, 30.5, SHEET, MAROON);

  // The spine: long sheet-clad lantern, roof lights, copper cupola and the curved gable over the street
  s.at(...SPINE);
  s.prism([[28, -12], [56, -12], [56, -7], [28, -7]].map(([u, v]) => [u, v]), 25, 29.2, SHEET, MAROON); s.windows([[28, -12], [56, -12], [56, -7], [28, -7]], 27, 28.4, PANE, { step: 3, gap: 1.2, out: 0.05, inset: 1 });
  s.box(36, 45, -6.6, -2.4, 25.3, 26.6, STEEL, SKY); for (const v of [-4.5, -10.5]) s.box(22, 25, v - 1.6, v + 1.6, 27.8, 30.4, SHEET, MAROON);
  s.box(3.4, 18, 0.05, 10.75, 19.4, 26, SHEET, MAROON);
  for (let u = 3.8; u < 18; u += 0.5) s.quad([u + 0.09, 10.79, 19.7], [u - 0.09, 10.79, 19.7], [u - 0.09, 10.79, 25.8], [u + 0.09, 10.79, 25.8], SHEET_RIB);
  for (let v = 0.6; v < 10.6; v += 0.5) s.quad([3.36, v + 0.09, 19.7], [3.36, v - 0.09, 19.7], [3.36, v - 0.09, 25.8], [3.36, v + 0.09, 25.8], SHEET_RIB);
  for (const y of [20.4, 23.4]) { for (const v of [1.9, 5.35, 8.8]) { s.quad([3.32, v + 0.85, y], [3.32, v - 0.85, y], [3.32, v - 0.85, y + 1.6], [3.32, v + 0.85, y + 1.6], GREEN); for (const [x, r, k] of [[3.29, 0.72, PANE], [3.27, 0.05, GREEN]]) s.quad([x, v + r, y + 0.1], [x, v - r, y + 0.1], [x, v - r, y + 1.5], [x, v + r, y + 1.5], k); }
    for (const u of [6, 9.6, 13.2, 16.2]) { s.quad([u + 0.85, 10.83, y], [u - 0.85, 10.83, y], [u - 0.85, 10.83, y + 1.6], [u + 0.85, 10.83, y + 1.6], GREEN); for (const [v, r, k] of [[10.86, 0.72, PANE], [10.88, 0.05, GREEN]]) s.quad([u + r, v, y + 0.1], [u - r, v, y + 0.1], [u - r, v, y + 1.5], [u + r, v, y + 1.5], k); } }
  // Lean-to roof between the low front and the sheet-clad floors
  s.quad([-0.25, 10.9, 19.6], [-0.25, -0.1, 19.6], [3.4, -0.1, 21], [3.4, 10.9, 21], MAROON, true);
  // Arcade under the eaves of the spine: white fields over round brick arches
  const facade = (u) => (o, y) => [u + o, 0.45, y];
  for (let u = 28.5; u < 58; u += 3) { const P = facade(u), arc = (r, y0) => Array.from({ length: 9 }, (_, i) => P(r * Math.cos((i / 8) * Math.PI), y0 + r * Math.sin((i / 8) * Math.PI))).reverse(); const lift = (p, d) => p.map(([a, b, c]) => [a, b + d, c]);
    s.quad(P(1.45, 20.6), P(-1.45, 20.6), P(-1.45, 23.2), P(1.45, 23.2), PLASTER); s.poly(lift(arc(1.15, 21), 0.04), DEEP); s.poly(lift(arc(0.85, 21), 0.08), PANE);
    for (const x of [-0.5, 0.5]) s.quad(...lift([P(x + 0.33, 18.6), P(x - 0.33, 18.6), P(x - 0.33, 19.9), P(x + 0.33, 19.9)], 0.05), PANE); for (const x of [-0.8, 0.8]) s.quad(...lift([P(x + 0.35, 23.8), P(x - 0.35, 23.8), P(x - 0.35, 24.6), P(x + 0.35, 24.6)], 0.05), PANE); }
  const top = [[-3.6, 27.6], [-3.6, 29], [-2.7, 29.3], [-1.9, 30.7], [-1.1, 31.6], [0, 31.9], [1.1, 31.6], [1.9, 30.7], [2.7, 29.3], [3.6, 29], [3.6, 27.6]];
  for (const d of [1, -1]) { const g = top.map(([x, y]) => [9 + d * x, d < 0 ? 0.55 : -0.15, y]); s.poly(g, RED); }
  for (let i = 0; i < top.length - 1; i++) { const [a, b] = [top[i], top[i + 1]]; s.quad([9 + a[0], -0.25, a[1] + 0.05], [9 + b[0], -0.25, b[1] + 0.05], [9 + b[0], 0.7, b[1] + 0.05], [9 + a[0], 0.7, a[1] + 0.05], PLASTER, true); }
  s.quad([10.6, 0.62, 28.2], [7.4, 0.62, 28.2], [7.4, 0.62, 29.3], [10.6, 0.62, 29.3], STONE); // the stone tablet, without its initials
  for (const [x, a, b] of [[-0.9, 29.7, 30.3], [0, 29.7, 30.9], [0.9, 29.7, 30.3]]) s.quad([9 + x + 0.2, 0.62, a], [9 + x - 0.2, 0.62, a], [9 + x - 0.2, 0.62, b], [9 + x + 0.2, 0.62, b], PLASTER);
  s.box(18, 23.4, -4.6, 0.8, 27, 30, RED); s.loft([[square(20.7, -1.9, 3), 30], [square(20.7, -1.9, 3), 30.5], [square(20.7, -1.9, 2.7), 31.6], [square(20.7, -1.9, 2), 32.6], [square(20.7, -1.9, 1.5), 32.8]], VERDIGRIS, VERDIGRIS);
  // Pavilion at the lower end with three copper caps
  for (const [v, r, y] of [[1.4, 2.1, 20.4], [17, 2.1, 20.4]]) s.loft([[square(57.4, v, r), 17.3], [square(57.4, v, r), 18.6], [square(57.4, v, r - 0.5), 19.7], [square(57.4, v, r - 1.2), y]], VERDIGRIS, VERDIGRIS);
  s.loft([[square(57.2, 9.2, 2.6), 17.3], [square(57.2, 9.2, 2.4), 20], [square(57.2, 9.2, 1.5), 21.8], [square(57.2, 9.2, 0.4), 22.4]], VERDIGRIS, VERDIGRIS); s.box(42, 47, 11, 14, 14.2, 15.2, STEEL, SKY);

  // Low wing with its lantern
  s.at(...WING); for (const v of [5, 11]) s.box(3, 36, v - 0.5, v + 0.5, 8.4, 9.5, STEEL); s.box(16.5, 21, 5.8, 10.2, 9, 12.4, GREY, CONCRETE); s.windows(square(18.75, 8, 2.25, 2.2), 10.3, 11.8, PANE, { step: 1.5, gap: 0.3, out: 0.05 });
  // Boiler house: raised back roof, square tower with a pale head, stub of a chimney; pale roof light over the big hall
  s.at(...YARD); s.box(2, 19, 10.4, 14.6, 21, 25.2, RED, TILE); s.box(22.7, 27.3, 12.7, 17.3, 18, 33, RED); s.box(22.4, 27.6, 12.4, 17.6, 33, 35.2, CONCRETE, PLASTER); for (const y of [27, 30]) s.windows(square(25, 15, 2.3), y, y + 1.6, PANE, { step: 4.6, gap: 3.2, out: 0.06 });
  s.beam([11, 15.5, 24], [11, 15.5, 29], 1.5, 1.4, RED, 12, true); s.box(57.5, 61.5, -8, -3.5, 23.2, 24.8, STEEL, SKY); s.box(47.4, 51.6, -5, 0.5, 22, 26, GREY, TAR);
  // The big house on the rock: three turrets and a dormer of copper
  s.at(...ROCK); turret(s, 1, 25.5, 2.4, 24, 27.6, 32.6); turret(s, -1.6, -2.8, 2.4, 24, 27.6, 32.6); turret(s, 48.6, 3, 2.5, 24, 28, 33.4); s.box(20, 24.5, 0.3, 5, 24, 28.6, VERDIGRIS);
  for (const [u, v] of [[10, 9], [18, 14], [30, 12], [38, 8]]) s.box(u - 0.7, u + 0.7, v - 0.7, v + 0.7, 25, 26.8, PLASTER);
  // Red covered bridge from there down to the tower
  const a = out(ROCK, [51.2, 7]), b = out(YARD, [27, 15.5]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), A = Math.atan2(b[1] - a[1], b[0] - a[0]);
  s.at(...a, A);
  const Q = (u, v, y) => [u, v, y - (u / l) * 1.6];
  for (const d of [1, -1]) { const w = [Q(0, -1.3 * d, 20.4), Q(l, -1.3 * d, 20.4), Q(l, -1.3 * d, 23), Q(0, -1.3 * d, 23)]; s.quad(...(d > 0 ? w : w.reverse()), SHEET); }
  s.quad(Q(0, -1.6, 23), Q(l, -1.6, 23), Q(l, 1.6, 23), Q(0, 1.6, 23), MAROON); s.quad(Q(0, 1.3, 20.4), Q(l, 1.3, 20.4), Q(l, -1.3, 20.4), Q(0, -1.3, 20.4), STEEL);
  return [ring];
}

/** Outline in a frame along its longest wall, with its extent. */
function framed(s, ring) {
  let best = 0, A = 0, o = ring[0];
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; A = Math.atan2(b[1] - a[1], b[0] - a[0]); o = a; } });
  const c = Math.cos(A), d = Math.sin(A), p = ring.map(([x, y]) => [(x - o[0]) * c + (y - o[1]) * d, (y - o[1]) * c - (x - o[0]) * d]), u = p.map((q) => q[0]), v = p.map((q) => q[1]);
  s.at(...o, A);
  return { u0: Math.min(...u), u1: Math.max(...u), v0: Math.min(...v), v1: Math.max(...v) };
}
const oblong = ({ u0, u1, v0, v1 }) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

/** The long brick shed of the works: roof lights down both slopes. */
function shed(s, ring) {
  if (!ring) return; paint(s);
  const f = framed(s, ring), mid = (f.v0 + f.v1) / 2, EAVES = 6.6, RIDGE = 12;
  const w = hall(s, oblong(f), 1, [[f.v0, EAVES - 0.3, mid, RIDGE - 0.3], [mid, RIDGE - 0.3, f.v1, EAVES - 0.3]], { wall: RED, roof: SHEET });
  pitched(s, [f.u0, f.u1, f.v0, f.v1], mid, EAVES, RIDGE, { k: '#8a6355', seam: DEEP, wall: RED });
  for (const q of w) { const n = Math.round(q.l / 4.2); for (let i = 0; i < n; i++) windowIn(q, ((i + 0.5) * q.l) / n, 2.3, 2, 2.3, { k: PANE, frame: GREEN, arch: 0.3, sill: null }); q.face(0, q.l, -1.2, 0.5, STONE, 0.06); }
  for (const d of [-1, 1]) for (let i = 0; i < 8; i++) { const u = f.u0 + ((i + 0.5) * (f.u1 - f.u0)) / 8, at = (x, t) => [x, mid + d * t * (f.v1 - mid), RIDGE - t * (RIDGE - EAVES) + 0.12], q = [at(u - 0.6, 0.72), at(u + 0.6, 0.72), at(u + 0.6, 0.38), at(u - 0.6, 0.38)]; s.quad(...(d < 0 ? q : q.reverse()), SKY); }
  return [ring];
}

/** Office of 1913, kiln with a slate cone and the long wing beside it, all one outline on the map. */
function officeAndKiln(s, ring) {
  if (!ring) return; paint(s);
  const office = [[-3446, -1855.9], [-3434.9, -1868.8], [-3426.5, -1857.9], [-3438.7, -1847]], wing = [[-3449.5, -1878.4], [-3456.6, -1900.1], [-3452.3, -1911.2], [-3444, -1904.9], [-3433.6, -1869.6]];
  const f = framed(s, office), mid = (f.v0 + f.v1) / 2, w = hall(s, oblong(f), 1, [[f.v0, 10.3, mid, 16.3], [mid, 16.3, f.v1, 10.3]], { wall: RED, roof: SHEET }), um = (f.u0 + f.u1) / 2;
  pitched(s, [f.u0, f.u1, f.v0, f.v1], mid, 10.6, 16.6, { k: '#8f5a4a', seam: DEEP, wall: RED, step: 0 });
  pitched(s, [f.v0 - 0.4, mid, um - 3.2, um + 3.2], um, 11.4, 15.6, { k: '#8f5a4a', seam: DEEP, wall: RED, step: 0, turn: true });
  for (const q of w) { const n = q.l > 14 ? 5 : 3; for (let i = 0; i < n; i++) for (const y of [1.3, 4.6, 7.8]) { const door = y < 2 && n === 5 && i === 2; windowIn(q, ((i + 0.5) * q.l) / n, door ? -0.4 : y, door ? 1.5 : 1.25, door ? 3.6 : y < 2 ? 1.9 : 1.75, { k: PANE, frame: door ? DOOR : PLASTER, arch: y < 2 ? 0.4 : 0, sill: null }); } q.face(0, q.l, -1.2, 0.9, STONE, 0.06); }
  for (const u of [f.u0 + 3, f.u1 - 3]) s.box(u - 0.6, u + 0.6, mid - 0.5, mid + 0.5, 15.5, 18.2, RED, STEEL);
  s.at(-3444.75, -1888.5, Math.atan2(-21.7, -7.1)); // the long wing, along its western wall
  const c = Math.cos(Math.atan2(-21.7, -7.1)), d = Math.sin(Math.atan2(-21.7, -7.1)), p = wing.map(([x, y]) => [(x + 3444.75) * c + (y + 1888.5) * d, (y + 1888.5) * c - (x + 3444.75) * d]);
  const v = p.map((q) => q[1]), v0 = Math.min(...v), v1 = Math.max(...v), m = (v0 + v1) / 2;
  const b = hall(s, area(p) < 0 ? p.reverse() : p, 1, [[v0, 6.4, m, 11.2], [m, 11.2, v1, 6.4]], { wall: RED, roof: TILE });
  for (const q of b) { const n = Math.max(1, Math.round(q.l / 4)); for (let i = 0; i < n; i++) for (const y of [1.4, 4.3, 7.4]) { const t = ((i + 0.5) * q.l) / n; if (y + 1.3 < q.top(t) - 0.3) windowIn(q, t, y, 0.95, 0.85, { k: PANE, frame: '#c9a24e', sill: null }); } }
  s.at(-3450.6, -1871.6, 0);
  const ring16 = (r) => Array.from({ length: 16 }, (_, i) => [r * Math.cos((i / 16) * Math.PI * 2), r * Math.sin((i / 16) * Math.PI * 2)]);
  s.prism(ring16(4.9), -1.2, 5.2, RED, SLATE); s.loft([[ring16(5.2), 5.2], [ring16(1.5), 12.4]], SLATE, SLATE); s.prism(ring16(1.6), 12.3, 13, STEEL, STEEL); s.windows(ring16(4.9), 2.2, 3.1, PANE, { step: 4, gap: 1, out: 0.05 });
  return [ring];
}

export const SUGAR_WORKS = [
  { name: 'Klippan, sugar works', e: -3600, n: -1995, build: sugarWorks, gates: true },
  { name: 'Klippan, brick shed', e: -3515, n: -1972, build: shed },
  { name: 'Klippan, office and kiln', e: -3443, n: -1880, build: officeAndKiln },
];
