// The old boiler shop of the shipyard on Lindholmen: a long low hall in ribbed sheet, its north-east end and north-west side painted in upright
// fields that run through the colours. After a photo and docs/reference/hisingen-compared.md, gotaverken-halls.md; outline from the map.
// The real painting has its artists: this one is of the same kind (fields, half rounds, order of the colours), its pattern is made up here.
// The south side and the size of the stepped gable are interpreted. Drawn with the sculptor of landmarks-river.js.
import { hall, local, row } from './gotaverken.js';

const RED = '#643537', RIB = '#552c2e', BLACK = '#2c2d30', BLACK_RIB = '#232427', WHITE = '#dedcd6', WHITE_RIB = '#d0cec8', SHEET = '#7b7871', SEAM = '#5f5d58', RAIL = '#7d3b45', FOOT = '#8b8882';
const PLASTER = '#a3694f', COPING = '#5d3a2c', STEEL = '#777a7b', DOOR = '#4d5356', SKY = { hex: '#c9cfcf', g: 0.12, lit: 0 }, PANE = { hex: '#3d4a52', g: 0.9, lit: 0.12 };
// Once round the colours: turquoise, blue, violet, wine red, orange, yellow, and back through green.
const WHEEL = ['#2a9aa0', '#1f6f8c', '#2b4a80', '#4b3a77', '#7c2f63', '#a32f50', '#b9402f', '#d06a24', '#d99a2b', '#cfae3a', '#6fa06a'];
const STEPS = 88, SHADES = [0.84, 0.94, 1.04], INK = SHADES.map((f) => Array.from({ length: STEPS }, (_, i) => {
  const x = (i / STEPS) * WHEEL.length, a = WHEEL[Math.floor(x)], b = WHEEL[(Math.floor(x) + 1) % WHEEL.length], t = x % 1;
  return `#${[1, 3, 5].map((j) => Math.min(255, Math.round(f * (parseInt(a.slice(j, j + 2), 16) * (1 - t) + parseInt(b.slice(j, j + 2), 16) * t))).toString(16).padStart(2, '0')).join('')}`;
}));
const FIELD = 5.65, COLUMNS = 14, LOW = 6, EDGE = 1.55; // one gate panel; ribs in it; height of the painted fields; painted band under the roof
const wave = (x, y) => Math.sin(x * 1.7 + 2.1 * Math.sin(y * 0.9 + x * 0.35)) * 0.6 + Math.sin(x * 0.63 - y * 1.3 + 1.7) * 0.4; // -1..1, soft swirls

/** Paints wall `w` from t0 to t1. `phase`: place on the wheel at t0, in fields; `way`: +1 or -1 round it; `foot(t)`: height of the ground. */
function fields(w, t0, t1, phase, way, foot, tongueFirst) {
  const n = Math.round((t1 - t0) / FIELD), d = (t1 - t0) / n, c = d / COLUMNS, P = (t, y, o) => w.at(t, y, o);
  const ink = (f, x, y, j, turn = 0) => {
    const at = (phase + way * f + turn) / 12 + 0.035 * wave(x, y); // twelve fields for a whole round
    return INK[(j % 2) + (wave(y * 1.3 + 4, x * 0.8) > 0.35 ? 1 : 0)][((Math.round(at * STEPS) % STEPS) + STEPS) % STEPS];
  };
  w.face(t0, t1, -1.2, LOW, WHITE, 0.06); w.face(t0, t1, LOW, LOW + 0.02, SEAM, 0.1);
  for (let t = t0; t < t1 - 0.01; t += d / 6) { // unpainted sheets with standing seams
    const e = Math.min(t1, t + d / 6), a = w.top(t) - EDGE, b = w.top(e) - EDGE;
    w.quad(P(t, LOW, 0.06), P(e, LOW, 0.06), P(e, b, 0.06), P(t, a, 0.06), SHEET); w.quad(P(t, LOW, 0.1), P(t + 0.07, LOW, 0.1), P(t + 0.07, a, 0.1), P(t, a, 0.1), SEAM);
    w.quad(P(t, a, 0.07), P(e, b, 0.07), P(e, b + EDGE - 0.28, 0.07), P(t, a + EDGE - 0.28, 0.07), WHITE);
  }
  for (let f = 0; f < n; f++) {
    const a = t0 + f * d, m = a + d / 2, r = d / 2 - 0.1, tongue = (f % 2 === 0) === tongueFirst, arc = (t) => Math.sqrt(Math.max(0, 1 - ((t - m) / r) ** 2));
    for (let j = 0; j < COLUMNS; j++) {
      const l = Math.max(a + 0.1, a + j * c), e = Math.min(a + d - 0.1, a + (j + 1) * c), o = 0.09 + (j % 2) * 0.035, low = (t) => (tongue ? foot(t) + 1.1 + 2.1 * (1 - arc(t)) : -1.2);
      const y0 = low(l), y1 = low(e);
      for (let q = 0; q < 6; q++) {
        const g = (y, z) => y + ((LOW - y) * z) / 6;
        w.quad(P(l, g(y0, q), o), P(e, g(y1, q), o), P(e, g(y1, q + 1), o), P(l, g(y0, q + 1), o), ink(f, l, g(y0, q + 0.5), j));
      }
      // Under the roof the other way about: half rounds above the full fields.
      const base = (t) => w.top(t) - EDGE + 0.03, high = (t) => (tongue ? EDGE - 0.31 : (EDGE - 0.5) * arc(t));
      w.quad(P(l, base(l), o), P(e, base(e), o), P(e, base(e) + high(e), o), P(l, base(l) + high(l), o), ink(f, l, 9, j, 0.5));
    }
  }
}

export const PAINTED_HALL = { name: 'Yard, painted hall', e: -1130, n: 260, build(s, ring, ground) {
  if (!ring) return;
  s.detailsFirst = true; // paint before the walls behind it, which then need no shading
  s.finish([RED, RIB, BLACK, BLACK_RIB, WHITE, WHITE_RIB, RAIL, DOOR, ...INK.flat()], 0.6); s.finish([SHEET, SEAM], 0.5); s.finish([STEEL], 0.5, true); s.photo([FOOT], 'concrete'); s.photo([PLASTER], 'plaster-smooth');
  const E = -1117, N = 243, TURN = Math.PI / 6, c = Math.cos(TURN), d = Math.sin(TURN), out = ([u, v]) => [E + u * c - v * d, N + u * d + v * c], floor = (u, v) => ground(...out([u, v]));
  const p = local(s, ring, E, N, 30);
  // One very low roof over the hall, a lower part in two bays along its south side.
  const walls = hall(s, p, 1, [[-27.8, 6, -20.6, 6.7], [-20.6, 6.7, -13.5, 6], [-13.5, 6, -6.4, 6.7], [-6.4, 6.7, 0.7, 6], [0.7, 9.5, 23.3, 10.5], [23.3, 10.5, 46, 9.5]], { wall: RED, ribs: RIB, step: 1.2 });
  for (const w of walls) {
    w.quad = s.quad;
    const [x0, y0] = w.at(0, 0), [x1, y1] = w.at(w.l, 0), foot = (t) => { const q = w.at(t, 0, 0.5); return floor(q[0], q[1]); };
    if (x0 > 100 && x1 > 100) {
      const v0 = 0.7 - y0; // where the high hall begins
      fields(w, v0, w.l, 0, 1, foot, false);
      for (let t = 0; t < v0 - 0.05; t += 0.55) { const e = Math.min(v0, t + 0.55); w.quad(w.at(t, -1.2, 0.07), w.at(e, -1.2, 0.07), w.at(e, w.top(e) - 0.3, 0.07), w.at(t, w.top(t) - 0.3, 0.07), Math.round(t / 0.55) % 2 ? BLACK : BLACK_RIB); }
      // Two white gates with shapes of our own: a sun of arcs, and sails.
      const g = foot(v0 / 2);
      for (const [m, art] of [[v0 * 0.26, 0], [v0 * 0.74, 1]]) {
        w.face(m - 3.1, m + 3.1, -1, g + 4.8, WHITE, 0.1); w.face(m - 0.03, m + 0.03, -1, g + 4.8, SEAM, 0.16); w.face(m - 3.5, m + 3.5, g + 4.85, g + 5.15, art ? WHITE_RIB : BLACK, 0.22);
        if (art) [[2.7, INK[1][46]], [2.05, WHITE], [1.5, INK[1][58]], [0.9, WHITE], [0.45, INK[1][46]]].forEach(([r, k], i) => { for (let j = 0; j < 14; j++) { const P = (q) => w.at(m + r * Math.cos((q * Math.PI) / 14), g + 0.7 + r * 1.35 * Math.sin((q * Math.PI) / 14), 0.115 + i * 0.008); s.tri(w.at(m, g + 0.7, 0.115 + i * 0.008), P(j), P(j + 1), k); } });
        else for (const [q, k] of [[[[-2.7, 0.4], [-0.4, 0.4], [-0.4, 4.4]], INK[1][14]], [[[0.4, 0.8], [2.6, 0.8], [0.4, 3.4]], INK[1][3]], [[[-2.7, 4.4], [-2.7, 2.3], [-1.5, 4.4]], INK[1][52]], [[[1.2, 4.3], [2.6, 2.4], [2.6, 4.3]], INK[1][12]]]) s.poly(q.map(([t, y]) => w.at(m + t, g + y, 0.12)), k);
      }
      rail(s, w, v0 + FIELD * 2.6, w.l - 1.2);
      for (const t of [v0 + 6.5, w.l - 5]) arm(s, w, t, 5.1);
      const y = foot(v0 + 2); w.face(v0 + 1.6, v0 + 2.5, y + 1, y + 1.9, PANE, 0.16); w.face(v0 + 3.3, v0 + 4.2, y + 1, y + 1.9, PANE, 0.16);
      const D = w.l - FIELD * 1.5, z = foot(D); w.face(D - 0.5, D + 0.5, z, z + 2.1, INK[0][46], 0.17); w.face(D + 0.25, D + 0.35, z + 0.95, z + 1.1, STEEL, 0.19);
    } else if (w.l > 200) {
      fields(w, 0, w.l, 9.8, -1, foot, true);
      rail(s, w, FIELD * 3.4, w.l - 14);
      for (let t = 30; t < w.l; t += 34) arm(s, w, t, 5.6);
    } else if (x0 < -80 && x1 < -80) {
      // Towards the engine works a gable in smooth plaster, its top in steps.
      const H = [0, 1, 2, 3, 2, 1, 0], wide = w.l / H.length;
      H.forEach((k, i) => {
        const [t0, t1, y] = [i * wide, (i + 1) * wide, 10.6 + k * 1.25], a = w.at(t0, 0, 0.35), b = w.at(t1, 0, 0.35), e = w.at(t1, 0, -0.35), f = w.at(t0, 0, -0.35), q = [a, b, e, f].map((r) => [r[0], r[1]]);
        s.prism(q, -1.2, y, PLASTER, COPING); s.prism(s.offset(q, 0.06), -1.2, foot((t0 + t1) / 2) + 0.7, FOOT, FOOT); s.prism(s.offset(q, 0.08), y, y + 0.14, COPING, COPING, COPING);
      });
    } else if (y0 < 0 && w.l > 20) {
      w.face(0, w.l, -1.2, foot(w.l / 2) + 0.6, FOOT, 0.12); row(w, 4.75, 5.45, 1.2, 0.12, PANE);
      const k = Math.max(1, Math.round(w.l / 34));
      for (let i = 0; i < k; i++) { const m = ((i + 0.5) * w.l) / k, y = foot(m); w.face(m - 2.6, m - 0.04, -1, y + 3.9, DOOR, 0.16); w.face(m + 0.04, m + 2.6, -1, y + 3.9, DOOR, 0.16); w.face(m - 2.9, m + 5, y + 3.95, y + 4.15, STEEL, 0.2); }
    }
  }
  for (const [v, y] of [[9, 9.95], [23.3, 10.58], [37.5, 9.95]]) s.box(-78, 124, v - 1.1, v + 1.1, y - 0.5, y + 0.12, SKY);
  // Painted concrete blocks at the foot of the long side.
  const blocks = [[121, 8], [112.5, 9], [101, 50], [94, 52], [70, 40]].map(([u, k]) => {
    const g = floor(u, 47.2), q = [[u, 46.6], [u + 2.4, 46.6], [u + 2.4, 47.4], [u, 47.4]];
    s.prism(q, g - 0.3, g + 0.8, INK[1][k], INK[2][k]);
    return q.map(out);
  });
  return [ring, ...blocks];
} };

/** Rail the gates slide on. */
function rail(s, w, t0, t1) {
  const y = LOW - 0.05, strip = (a, o, b, q) => s.quad(w.at(t0, a, o), w.at(t1, a, o), w.at(t1, b, q), w.at(t0, b, q), RAIL);
  strip(y, 0.1, y, 0.36); strip(y, 0.36, y + 0.3, 0.36); strip(y + 0.3, 0.36, y + 0.3, 0.1);
}
/** Lamp on an arm. */
function arm(s, w, t, y) {
  const a = w.at(t, y, 0.1), b = w.at(t, y + 0.25, 1), e = w.at(t, y + 0.2, 1.35);
  s.beam(a, b, 0.03, 0.03, STEEL, 4); s.beam(b, e, 0.07, 0.12, DOOR, 6); s.lamp(e[0], e[1], e[2] - 0.08, e[0] - a[0], e[1] - a[1]);
}
