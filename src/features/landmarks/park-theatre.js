// The theatre on the hill of the amusement park, built as a planetarium in 1944: a white shell with raised ribs over the round
// hall, two small mint domes at the entrance, and an open pavilion with a dome on a terrace to the north.
// The outline follows the map, where each dome has its own bulge. Shapes, heights and colours are read off an aerial photo and a
// street photo in the city's Korsvägen report of 2013 (reference only); walls, windows, terrace and stage house are guesses.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, beam, LIT, ROOM, UNLIT } from './facade.js';
import { slidingDoors } from './glass-doors.js';

const CREAM = paint('#dcd7cb', 'ochre'), WHITE = paint('#e8e6e0', 'ochre'), SHELL = paint('#b9c3be', 'copper'), MINT = paint('#a3c0b5', 'copper'), PINK = paint('#c9a6a2', 'ochre'), FLAT = paint('#a3a5a2', 'roofing'), METAL = paint('#d0d3d2', 0), PAVING = paint('#a8a49b', 'paving');

const BODY = [[-11.1, -14.9], [1, -16.5], [9.1, -16], [11.2, -16.1], [13.1, -15.1], [13.7, -12.7], [12.7, -10.7], [14.1, -6.7], [16.7, -6.9], [19.5, -5], [20, -1.7], [18.3, 0.2], [19, 3.5], [18, 6.1], [14.4, 10.8], [10.9, 17.3], [9.3, 16.5], [5.4, 25.5], [-5.8, 21], [-5.5, 20], [-20.6, 12.8], [-15.9, 2.9], [-17.4, -2.8], [-16.6, -7.1], [-14.8, -11.8]];
const STAGE = [[-20.5, 12.8], [-5.5, 19.9], [-5.8, 20.9], [5.4, 25.4], [9.3, 16.4], [10.9, 17.2], [14.4, 10.7], [-16.9, 5]];
const TERRACE = [[-2.9, -25.4], [-0.1, -24], [1.1, -20.9], [6, -19], [9.1, -15.9], [1, -16.4], [-11.1, -14.8], [-12, -17.7], [-8.3, -19.4], [-8.6, -21.7], [-7.9, -23.6], [-6.1, -24.9]];
const HALL = { x: 0, z: 2, r: 10.2, foot: 5.2, rise: 8.2 }, LOW = -1.2; // the terrace lies lower than the hall floor

export default [{ name: 'Park theatre', at: [1413, 1191], origin: [1413, 1191], heading: 0, door: [17, -8.5], solids: [TERRACE], hall: true, build: theatre }];

/** Half a ball on (x, z), `rise` high, with ribs standing out of it that lean a little to one side on their way up. */
function shell(p, f, { x, z, r, foot, rise }, ribs, { hex, rib = WHITE, deep = 0.4, wide = 0.16, lean = 0.12, steps = 12, sides = 56 }) {
  const curve = (t, out = 0) => [Math.cos(t * Math.PI * 0.5) * (r + out), foot + Math.sin(t * Math.PI * 0.5) * (rise + out)];
  p.lathe(Array.from({ length: steps + 1 }, (_, i) => curve(i / steps)), sides, hex, x, 0, z);
  for (let k = 0; k < ribs; k++) {
    const at = (i, out, side) => { // thinner towards the top, where the ribs meet
      const t = (i / steps) * 0.95, a = (k / ribs) * Math.PI * 2 + lean * t * t * 4, [q, y] = curve(t, out * (1 - 0.6 * t)), w = side * wide * (1 - 0.75 * t) * 0.5;
      return [x + Math.cos(a) * q - Math.sin(a) * w, y, z + Math.sin(a) * q + Math.cos(a) * w];
    };
    for (let i = 0; i < steps; i++) {
      const m = at(i + 0.5, 1, 0), c = [m[0] - x, m[1] - foot, m[2] - z], a = (k / ribs) * Math.PI * 2, s = [-Math.sin(a), 0, Math.cos(a)];
      f.quad(rib, at(i, deep, -1), at(i, deep, 1), at(i + 1, deep, 1), at(i + 1, deep, -1), c);
      if (deep < 0.3) continue; // thin ribs: the sides never show
      f.quad(rib, at(i, -0.05, 1), at(i, deep, 1), at(i + 1, deep, 1), at(i + 1, -0.05, 1), s);
      f.quad(rib, at(i, -0.05, -1), at(i, deep, -1), at(i + 1, deep, -1), at(i + 1, -0.05, -1), s.map((v) => -v));
    }
    f.quad(rib, at(0, -0.05, -1), at(0, deep, -1), at(0, deep, 1), at(0, -0.05, 1), [0, -1, 0]);
  }
}
const circle = (x, z, r, n) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** One flat face `d` in front of the wall point c. */
const pane = (f, [x, z], [nx, nz], w, y0, y1, d, hex) => { const at = (u, y) => [x + nx * d - nz * u, y, z + nz * d + nx * u]; f.quad(hex, at(-w / 2, y0), at(w / 2, y0), at(w / 2, y1), at(-w / 2, y1), [nx, 0, nz]); };
const finial = (p, x, y, z, s) => { p.lathe([[0.3 * s, 0], [0.12 * s, 0.25 * s], [0.34 * s, 0.6 * s], [0.12 * s, 0.95 * s], [0.03, 2 * s]], 8, WHITE, x, y, z); };

function theatre(p, f, drop) {
  const TOP = 4.6;
  p.prism(BODY, -drop, TOP, CREAM, FLAT);
  f.band(BODY, -drop, 0.45, 0.07, C.granite); f.band(BODY, TOP - 0.5, TOP - 0.38, 0.08, WHITE); f.band(BODY, TOP, TOP + 0.3, 0.28, WHITE);
  p.prism(STAGE, 1, 7.6, PINK, FLAT); f.band(STAGE, 7.6, 7.85, 0.25, WHITE); f.band(STAGE, 4.95, 5.07, 0.05, WHITE);
  // White half columns all round; behind them tall windows to the north and east, blind panels elsewhere.
  edges(BODY).forEach((e, i) => {
    if (i >= 14 && i < 20) return; // the stage house
    const n = Math.max(1, Math.round(e.len / 2.1)), q = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
    for (let k = 0; k <= n; k++) { const [x, z] = q(k / n); p.limb([x, i === 0 || i === 1 ? LOW : -drop, z], [x, TOP - 0.45, z], 0.19, 0.16, WHITE, 8); }
    if (i === 6) { slidingDoors(f, p, ...q(0.5), ...e.n, { sets: 1, metal: WHITE, canopy: 2.2 }); return; }
    const w = e.len / n - 0.75; if (w < 0.6) return;
    for (let k = 0; k < n; k++) {
      const c = q((k + 0.5) / n), glass = i < 13;
      f.block(...c, ...e.n, w + 0.2, 0.7, 3.75, 0.05, WHITE);
      pane(f, c, e.n, w, 0.8, 3.65, 0.06, glass ? [LIT, ROOM, UNLIT][(i * 3 + k) % 3] : PINK);
      if (glass) { pane(f, c, e.n, 0.05, 0.8, 3.65, 0.08, WHITE); for (const y of [1.75, 2.7]) pane(f, c, e.n, w, y, y + 0.05, 0.08, WHITE); }
    }
  });
  // The hall: a drum above the flat roof, then the shell. Its ribs run out over the edge.
  const drum = circle(HALL.x, HALL.z, HALL.r + 0.1, 28);
  p.prism(drum, 1, HALL.foot, WHITE, WHITE); f.band(drum, HALL.foot - 0.25, HALL.foot, 0.4, WHITE);
  shell(p, f, HALL, 28, { hex: SHELL, deep: 0.62, wide: 0.42 });
  finial(p, HALL.x, HALL.foot + HALL.rise - 0.05, HALL.z, 0.9);
  // Two small domes, one over each bulge beside the doors.
  for (const [x, z, r] of [[10.1, -12.6, 3.3], [16.1, -2.9, 3.4]]) {
    const ring = circle(x, z, r, 14); p.prism(ring, 1, 5.5, CREAM, WHITE); f.band(ring, 5.3, 5.5, 0.22, WHITE);
    shell(p, f, { x, z, r: r + 0.05, foot: 5.5, rise: r * 1.02 }, 12, { hex: MINT, deep: 0.12, wide: 0.13, lean: 0, steps: 10, sides: 36 }); finial(p, x, 5.45 + r * 1.02, z, 0.55);
  }
  // Terrace with a balustrade, and the open pavilion on it.
  p.prism(TERRACE, -drop, LOW, C.graniteDark, PAVING);
  edges(TERRACE).forEach((e, i) => {
    if (i === 4 || i === 5) return; // along the house
    const n = Math.max(2, Math.round(e.len / 0.42)), q = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t - e.n[0] * 0.2, e.a[1] + (e.b[1] - e.a[1]) * t - e.n[1] * 0.2];
    for (let k = 0; k < n; k++) { const [x, z] = q(k / n); p.limb([x, LOW, z], [x, LOW + 0.85, z], k ? 0.05 : 0.13, k ? 0.05 : 0.13, WHITE, k ? 4 : 8); }
    const [a, b] = [q(0), q(1)]; beam(p, [a[0], LOW + 0.88, a[1]], [b[0], LOW + 0.88, b[1]], 0.15, WHITE); beam(p, [a[0], LOW + 0.08, a[1]], [b[0], LOW + 0.08, b[1]], 0.12, WHITE);
  });
  const G = { x: -3.8, z: -20.9 }, posts = circle(G.x, G.z, 2.9, 8), y = LOW + 3.5;
  posts.forEach(([x, z], i) => {
    p.lathe([[0.24, 0], [0.24, 0.16], [0.16, 0.24], [0.14, 2.6], [0.24, 2.78], [0.24, 2.9]], 10, WHITE, x, LOW, z);
    const b = posts[(i + 1) % 8], n = 4, arc = (t) => { const u = 2 * t - 1; return [x + (b[0] - x) * t, y - 0.68 * u * u, z + (b[1] - z) * t]; }; // arches from column to column
    for (let k = 0; k < n; k++) beam(p, arc(k / n), arc((k + 1) / n), 0.15, WHITE);
  });
  const ring = circle(G.x, G.z, 3.05, 16); f.band(ring, y, y + 0.42, 0.1, WHITE); f.walls(circle(G.x, G.z, 2.8, 16), y, y + 0.42, WHITE, true);
  shell(p, f, { ...G, r: 3.12, foot: y + 0.42, rise: 2.5 }, 16, { hex: PINK, deep: 0.1, wide: 0.12, lean: 0, steps: 8, sides: 32 });
  p.prism(circle(G.x, G.z, 3.1, 16), y + 0.36, y + 0.44, WHITE, WHITE);
  finial(p, G.x, y + 2.85, G.z, 0.6); p.limb([G.x, y + 3.6, G.z], [G.x, y + 5, G.z], 0.035, 0.02, METAL, 5);
  // A pergola along the north front, from the pavilion to the west corner: columns, two beams and white rafters.
  const A = [-1.2, -16.9], B = [-10.6, -15.8], len = Math.hypot(B[0] - A[0], B[1] - A[1]), nz = (B[0] - A[0]) / len, out = 1.7;
  const P = (t, o) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + nz * o]; const yy = LOW + 3.05;
  for (let k = 0; k <= 5; k++) { const [x, z] = P(k / 5, out); p.limb([x, LOW, z], [x, yy, z], 0.15, 0.13, WHITE, 8); }
  for (const o of [0.2, out]) { const [a, b] = [P(-0.03, o), P(1.03, o)]; beam(p, [a[0], yy + 0.08, a[1]], [b[0], yy + 0.08, b[1]], 0.2, WHITE); }
  for (let k = 0; k <= 16; k++) { const a = P(k / 16, -0.1), b = P(k / 16, out + 0.45); beam(p, [a[0], yy + 0.24, a[1]], [b[0], yy + 0.24, b[1]], 0.12, WHITE); }
}
