// Kilsgatan 10, the brick house of 1888 beside the offices by Hisingsbron (gullbergsvass.js): three floors with seven windows each under flat arches,
// round navy awnings, and the green sheet roof with dormers of 1988. Two wings with a glazed top floor stand round its yard. Rows and dormers from the drawings
// of 1988 in the city's plan, colours from its photo, outline and heights from the base map, roofs from the air photo of 2025. South of it a house
// has been pulled down, so that its plain fire wall shows. Local frame as in gullbergsvass.js: x along the quay to the north-east, z away from the river.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { UNLIT, edges, rect } from './facade.js';
import { onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
const BRICK = paint('#8a4a38', 'brick'), ARCH = paint('#744032', 'brick'), FOOT = paint('#a9a498', 'granite'), RENDER = paint('#d8cbc3', 'trim'), GREEN = paint('#8fb39c', 'copper');
const SHEET = paint('#8b9396', 'copper'), EDGE = flat('#5d7d6b'), FRAME = flat('#e4e3dc'), NAVY = flat('#1f2a48'), DOOR = flat('#2c3f5a'), GLASS = flat('#4b5a57'), STEEL = flat('#7d8386'), GRAVEL = paint('#8d8a82', 'roofing');
const X0 = -74.2, X1 = -61.9, X2 = -52.1, Z0 = 54.45, Z1 = 74.2, YARD = [60.6, 68.2]; // the street wing, and how far its two wings reach; the yard between them
const EAVES = 12.4, RIDGE = 16.5, TOP = 15.7, MID = (X0 + X1) / 2;
const FENCE = [-49.4, -1.6, 73.6]; // x from and to, z
const ROWS = [[1.95, 4.15], [5.55, 7.75], [8.7, 10.95]];

/** A window under a flat brick arch. */
function opening(w, t0, t1, y0, y1, n = 2) {
  w.pane(t0, t1, y0, y1, { depth: 0.2, reveal: BRICK, frame: FRAME, bar: 0.08, n, rails: [y0 + (y1 - y0) * 0.66], lit: 0.4, blinds: 0.15 });
  w.quad(ARCH, t0 - 0.18, t1 + 0.18, y1, y1 + 0.3, 0.05); w.box(FOOT, t0 - 0.12, t1 + 0.12, y0 - 0.12, y0, 0, 0.1);
}
/** Cloth over a hoop: round in front, closed at both ends. */
function awning(f, w, t0, t1, y) {
  const m = 5, out = 0.85, high = 1, at = (i) => { const a = (Math.PI / 2) * (i / m); return [y + Math.cos(a) * high, 0.04 + Math.sin(a) * out]; };
  for (let i = 0; i < m; i++) {
    const [y0, d0] = at(i), [y1, d1] = at(i + 1), dir = [w.N[0], 0.9, w.N[2]];
    const cloth = [w.P(t0, y0, d0), w.P(t1, y0, d0), w.P(t1, y1, d1), w.P(t0, y1, d1)];
    f.quad(NAVY, ...cloth, dir); f.quad(NAVY, ...cloth, dir.map((v) => -v)); // seen from below too
    for (const [t, s] of [[t0, -1], [t1, 1]]) f.tri(NAVY, w.P(t, y, 0.04), w.P(t, y0, d0), w.P(t, y1, d1), w.A.map((v) => v * s));
  }
  w.quad(NAVY, t0, t1, y - 0.16, y, 0.04 + out);
}
/** A dormer with a round sheet roof on the slope that rises `pitch` m per m from the eaves; t = its middle along the wall. */
function dormer(f, w, t, pitch) {
  const r = 0.85, d = -0.55, y0 = EAVES + 0.55 * pitch, y1 = y0 + 1.35, m = 6, arc = Array.from({ length: m + 1 }, (_, i) => { const a = (Math.PI * i) / m; return [t - Math.cos(a) * r, y1 + Math.sin(a) * 0.5]; });
  const back = (y) => -(y - EAVES) / pitch - 0.05; // where that height meets the slope
  w.pane(t - r + 0.14, t + r - 0.14, y0 + 0.05, y1, { d, depth: 0.02, n: 2, rails: [y0 + 0.9], frame: FRAME, bar: 0.09, lit: 0.5, blinds: 0 });
  for (const s of [-1, 1]) {
    f.quad(GREEN, w.P(t + s * r, y0, d), w.P(t + s * r, y1, d), w.P(t + s * r, y1, back(y1)), w.P(t + s * r, y0, back(y0)), w.A.map((v) => v * s));
    w.quad(FRAME, Math.min(t + s * r, t + s * (r - 0.14)), Math.max(t + s * r, t + s * (r - 0.14)), y0, y1, d + 0.03);
  }
  for (let i = 0; i < m; i++) {
    const [[a, ya], [b, yb]] = [arc[i], arc[i + 1]], u = (a + b) / 2 - t;
    f.tri(FRAME, w.P(t, y1, d + 0.02), w.P(a, ya, d + 0.02), w.P(b, yb, d + 0.02), w.N);
    f.quad(GREEN, w.P(a, ya + 0.05, d + 0.12), w.P(b, yb + 0.05, d + 0.12), w.P(b, yb + 0.05, back(yb)), w.P(a, ya + 0.05, back(ya)), [w.A[0] * u, 1, w.A[2] * u]);
  }
}

function build(p, f) {
  const wall = (a, b, n, seed) => onWall(f, { a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }, 0, seed), L = Z1 - Z0;
  // The street
  const w = wall([X0, Z0], [X0, Z1], [-1, 0], 1001), cols = w.cols(7, 1.35, 0.35, L - 0.35), gate = (cols[3][0] + cols[3][1]) / 2;
  w.quad(FOOT, 0, gate - 1.15, -1.5, 1.05, 0.06); w.quad(FOOT, gate + 1.15, L, -1.5, 1.05, 0.06); w.ledge(FOOT, 0, L, 1.05, 0, 0.06);
  for (const i of [0, 1, 2, 4, 5, 6]) w.quad(UNLIT, cols[i][0] + 0.3, cols[i][1] - 0.3, 0.45, 0.8, 0.07);
  w.quad(BRICK, 0, gate - 1.15, 1.05, ROWS[0][0]); w.quad(BRICK, gate + 1.15, L, 1.05, ROWS[0][0]); // on both sides of the door
  w.grid(BRICK, ROWS[0][0], 4.55, cols.map((c, i) => (i === 3 ? [gate - 1.15, gate + 1.15] : c)), [ROWS[0]], (t0, t1, y0, y1, c) => { if (c !== 3) opening(w, t0, t1, y0, y1); });
  w.pane(gate - 1.15, gate + 1.15, 0.05, ROWS[0][1], { depth: 0.35, reveal: BRICK, n: 3, rails: [2.35], frame: DOOR, bar: 0.12, shop: true }); w.quad(ARCH, gate - 1.35, gate + 1.35, ROWS[0][1], ROWS[0][1] + 0.35, 0.05);
  w.grid(BRICK, 4.55, EAVES, cols, ROWS.slice(1), (t0, t1, y0, y1) => opening(w, t0, t1, y0, y1));
  w.box(ARCH, 0, L, 4.75, 5.1, 0, 0.1); w.box(ARCH, 0, L, 11.55, 11.7, 0, 0.08); w.box(ARCH, 0, L, 11.98, 12.2, 0, 0.16); w.box(ARCH, 0, L, 12.2, EAVES, 0, 0.26);
  for (let t = 0.2; t < L; t += 0.42) w.box(ARCH, t, t + 0.2, 11.7, 11.98, 0, 0.12); // teeth under the cornice
  ROWS.forEach(([, y1], r) => cols.forEach(([t0, t1], c) => { if ((r || c !== 3) && hash01(r * 31 + c * 7 + 3) > 0.22) awning(f, w, t0 - 0.12, t1 + 0.12, y1 - 0.62); }));
  w.box(FOOT, gate - 1.15, gate + 1.15, -0.6, 0.04, -0.35, 0.05); // the threshold
  // The house stands 0.7 m before the office in the north
  const jut = wall([X0, Z0], [-73.4, Z0], [0, -1], 1010); jut.quad(FOOT, 0, jut.len, -1.5, 1.05); jut.quad(BRICK, 0, jut.len, 1.05, EAVES);
  // Its roof, with a fire wall in the south
  const pitch = (RIDGE - EAVES) / (MID - X0), out = 0.3;
  f.quad(GREEN, [X0 - out, EAVES - out * pitch * 0.3, Z0], [X0 - out, EAVES - out * pitch * 0.3, Z1], [MID, RIDGE, Z1], [MID, RIDGE, Z0], [-pitch, 1, 0]);
  f.quad(GREEN, [X1 + 0.25, EAVES, Z0], [X1 + 0.25, EAVES, Z1], [MID, RIDGE, Z1], [MID, RIDGE, Z0], [pitch, 1, 0]);
  w.box(EDGE, 0, L, EAVES - 0.12, EAVES + 0.05, 0.1, out + 0.1); 
  f.tri(BRICK, [X0 - out, EAVES - 0.1, Z0 + 0.03], [MID, EAVES - 0.1, Z0 + 0.03], [MID, RIDGE, Z0 + 0.03], [0, 0, -1]); rod(f, [MID, RIDGE + 0.04, Z0], [MID, RIDGE + 0.04, Z1], 0.09, EDGE);
  for (const k of [0.1, 0.33, 0.445, 0.565, 0.68, 0.9]) dormer(f, w, L * k, pitch);
  const fire = wall([X0, Z1], [X2, Z1], [0, 1], 1002);
  fire.quad(FOOT, 0, fire.len, -1.5, 0.35, 0.03); fire.quad(RENDER, 0, fire.len, 0.35, EAVES);
  f.tri(RENDER, [X0, EAVES, Z1], [X1, EAVES, Z1], [MID, RIDGE, Z1], [0, 0, 1]); f.quad(RENDER, [X1, EAVES, Z1], [X2, EAVES, Z1], [X2, TOP - 0.3, Z1], [MID + (RIDGE - TOP + 0.3) / pitch, TOP - 0.3, Z1], [0, 0, 1]); f.quad(RENDER, [X1, EAVES, Z1 - 0.25], [X2, EAVES, Z1 - 0.25], [X2, TOP - 0.3, Z1 - 0.25], [MID + (RIDGE - TOP + 0.3) / pitch, TOP - 0.3, Z1 - 0.25], [0, 0, -1]); // its upper part stands free above the slope
  for (const [a, b] of [[[X0 - 0.2, EAVES], [MID, RIDGE]], [[MID, RIDGE], [X1, EAVES]]]) f.quad(EDGE, [a[0], a[1] + 0.08, Z1 - 0.3], [b[0], b[1] + 0.08, Z1 - 0.3], [b[0], b[1] + 0.08, Z1 + 0.06], [a[0], a[1] + 0.08, Z1 + 0.06], UP);
  // The yard: brick, and over the wings a floor of glass under roofs that reach out
  f.quad(EDGE, [X1, EAVES - 0.02, YARD[0]], [X1, EAVES - 0.02, YARD[1]], [X1 + 0.25, EAVES - 0.02, YARD[1]], [X1 + 0.25, EAVES - 0.02, YARD[0]], [0, -1, 0]); // under the eaves
  const back = wall([X1, YARD[0]], [X1, YARD[1]], [1, 0], 1003);
  back.quad(FOOT, 0, back.len, -1.5, 0.6, 0.03);
  back.grid(BRICK, 0.6, EAVES, back.cols(3, 1.3), ROWS, (t0, t1, y0, y1) => opening(back, t0, t1, y0, y1));
  for (const [z0, z1, roof] of [[Z0, YARD[0], GREEN], [YARD[1], Z1, SHEET]]) {
    const wing = rect(X1, X2, z0, z1), inner = z0 === Z0 ? 2 : 0; // of edges(): the side to the yard
    edges(wing).forEach((e, i) => {
      if (i !== inner && i !== 1) return;
      const v = onWall(f, e, 0, 1004 + i + z0), n = i === 1 ? 2 : 3;
      v.quad(FOOT, 0, e.len, -1.5, 0.6, 0.03);
      v.grid(BRICK, 0.6, EAVES, v.cols(n, 1.5), ROWS, (t0, t1, y0, y1) => opening(v, t0, t1, y0, y1));
      v.box(EDGE, 0, e.len, EAVES, EAVES + 0.2, 0, 0.12);
      v.pane(0, e.len, EAVES + 0.2, TOP - 0.25, { d: -0.05, depth: 0.03, n: Math.round(e.len / 1.1), rails: [EAVES + 1.3], frame: GLASS, bar: 0.09, lit: 0.6, blinds: 0.1 });
    });
    wall([X1 - 0.3, z0], [X1 - 0.3, z1], [-1, 0], 1011).quad(roof, 0, z1 - z0, EAVES - 0.1, TOP - 0.2); // towards the street roof
    const over = rect(X1 - 0.6, X2 + 0.7, z0 === Z0 ? z0 : z0 - 0.7, z0 === Z0 ? z1 + 0.7 : z1);
    p.prism(over, TOP - 0.25, TOP, EDGE, roof); f.band(over, TOP - 0.02, TOP + 0.06, 0.05, EDGE);
  }
  f.quad(GRAVEL, ...[[X1, YARD[0]], [X2, YARD[0]], [X2, YARD[1]], [X1, YARD[1]]].map(([x, z]) => [x, p.ground(x, z) + 0.05, z]), UP);
  for (const z of [YARD[0] + 1.2, YARD[1] - 1.2]) p.box(1.1, 0.5, 0.5, FOOT, X1 + 5 + (z > 64 ? 2 : 0), p.ground(X1 + 5, z) + 0.25, z);
  // The fence between the car park and the empty plot behind the house
  const step = (FENCE[1] - FENCE[0]) / 17, at = (i, y) => { const x = FENCE[0] + step * i; return [x, p.ground(x, FENCE[2]) + y, FENCE[2]]; };
  for (let i = 0; i <= 17; i++) { rod(f, at(i, -0.2), at(i, 1.25), 0.035, STEEL); if (i) for (const y of [0.25, 0.75, 1.2]) rod(f.fine ?? f, at(i - 1, y), at(i, y), 0.014, STEEL); }
}

export default [
  { name: 'Kilsgatan 10', at: [380.5, -757], origin: [401.8, -849.1], heading: 34.62, fine: true, solids: [rect(FENCE[0], FENCE[1], FENCE[2] - 0.08, FENCE[2] + 0.08)], build },
];
