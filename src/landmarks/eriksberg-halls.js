// Eriksberg's old shipyard houses at the harbour basin: Eriksbergshallen, the machine hall that is a hotel now ("Blå hallen" on the map)
// and the wooden villa beside them. Outlines from the map; shapes, storeys and colours from photos: docs/reference/eriksberg.md.
// The map's heights for the two halls (13.5 and 9.8 m) are far too low: these are measured in the photos against the width of each front.
// Sides that no photo shows (north and west) are interpreted. Names of firms on the walls are left out.
// Drawn with the sculptor of landmarks-river.js: u runs along the front by the water, seen from the water, v away from the water.
import { hall } from './gotaverken.js';
import { LETTERS as MORE } from './eriksberg-crane.js';

const APRICOT = '#936c5f', PLINTH = '#b9b29c', INK = '#26262a', SHEET = '#62676c', SEAM = '#53585d', STEEL = '#9ba3a6', WHITE = '#dfe0da', CURB = '#454a50', RUST = '#7d5138';
const BRICK = '#8c6757', DARK = '#2d2f32', DECK = '#3e4043', ROOF = '#3f4144', RED = '#8a3b40', CANOPY = '#3d4c63', CANVAS = '#e4e4df';
const BOARD = '#7b8683', BATTEN = '#6f7a77', TILE = '#a5664c', RIDGE = '#9a4a30', TRIM = '#e4e4de', COPPER = '#b9966c', CHIMNEY = '#c9a273';
const PANE = { hex: '#3f4b52', g: 0.9, lit: 0.45 }, SKYLIGHT = { hex: '#66777a', g: 0.8, lit: 0.12 }, ROOM = { hex: '#2b3640', g: 1, lit: 0.4 }, FOYER = { hex: '#38434a', g: 0.9, lit: 1.01 }, HOME = { hex: '#46535a', g: 0.9, lit: 0.4 };
const FOOT = -1.2; // walls start below the lowest ground

/** Letters missing on the crane: bars [x0, y0, ... x3, y3] in a cell 1 high and 0.62 wide. */
const W = 0.62, T = 0.18, bar = (a, b, c, d) => [a, b, c, b, c, d, a, d], STEM = bar(0, 0, T, 1), POST = bar(W - T, 0, W, 1), FLOOR = bar(T, 0, W - T, T), LID = bar(T, 1 - T, W - T, 1);
const LETTERS = {
  ...MORE, H: [STEM, POST, bar(T, 0.41, W - T, 0.59)], L: [STEM, bar(T, 0, W, T)], O: [STEM, POST, FLOOR, LID], A: [STEM, POST, LID, bar(T, 0.36, W - T, 0.54)],
  D: [STEM, FLOOR, LID, bar(W - T, 0.1, W, 0.9)],
  '&': [bar(0.1, 0.84, 0.48, 1), bar(0.1, 0.6, 0.25, 0.84), bar(0.33, 0.62, 0.48, 0.84), [0.1, 0.62, 0.27, 0.62, 0.68, 0, 0.49, 0], bar(0, 0.1, 0.16, 0.44), [0, 0.44, 0.16, 0.36, 0.36, 0.5, 0.27, 0.62], bar(0.08, 0, 0.46, 0.15), [0.42, 0.24, 0.52, 0.14, 0.68, 0.44, 0.54, 0.44]],
};
/** Goes to a corner of a house and turns along its front. Gives the way from there to the map, and the height of the ground. */
function frame(s, e, n, a, ground) {
  s.at(e, n, a);
  const world = ([u, v]) => [e + u * Math.cos(a) - v * Math.sin(a), n + u * Math.sin(a) + v * Math.cos(a)];
  const soil = (p) => ground(...world(p));
  return { world, soil, rect: (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(world) };
}
/** Base of a wall that follows the ground. */
function plinth(s, w, soil, high, k, out) {
  for (let n = Math.ceil(w.l / 6), i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j) => (j * w.l) / n), [p, q] = [a, b].map((t) => soil(w.at(t, 0)) + high); s.quad(w.at(a, FOOT, out), w.at(b, FOOT, out), w.at(b, q, out), w.at(a, p, out), k); }
}

/** Painted letters spread evenly between two places on a wall. */
function text(s, w, words, t0, t1, y, size, k) {
  const wide = 0.78 * size, cell = (t1 - t0) / words.length;
  [...words].forEach((c, i) => {
    const thin = c === 'I' ? 0.21 * wide : 0, x = t0 + cell * i + (cell - wide * W) / 2 + thin;
    for (const q of LETTERS[c] ?? []) s.quad(...[0, 1, 2, 3].map((j) => w.at(x + q[j * 2] * wide, y + q[j * 2 + 1] * size, 0.05)), k);
  });
}

/** The four walls of a box, each seen from outside: `at(along to the right, height, outwards)`. In the order front, right, back, left. */
const faces = (s, u0, u1, v0, v1) => [
  [u1 - u0, (t, y, o = 0) => [u0 + t, v0 - o, y]], [v1 - v0, (t, y, o = 0) => [u1 + o, v0 + t, y]],
  [u1 - u0, (t, y, o = 0) => [u1 - t, v1 + o, y]], [v1 - v0, (t, y, o = 0) => [u0 - o, v1 - t, y]],
].map(([l, at]) => ({ l, at, face: (t0, t1, y0, y1, k, o = 0) => s.quad(at(t0, y0, o), at(t1, y0, o), at(t1, y1, o), at(t0, y1, o), k) }));

/** Steel window: one pane under a net of thin bars, with a heavier cross. `t` is its middle. */
function steelWindow(w, t, y, wide, high, cols, rows, k = PANE) {
  const a = t - wide / 2, b = t + wide / 2;
  w.face(a - 0.1, b + 0.1, y - 0.1, y + high + 0.1, STEEL, 0.03);
  w.face(a, b, y, y + high, k, 0.06);
  for (let i = 1; i < cols; i++) { const m = i * 2 === cols ? 0.07 : 0.022, x = a + (i * wide) / cols; w.face(x - m, x + m, y, y + high, STEEL, 0.09); }
  for (let i = 1; i < rows; i++) { const m = i === rows >> 1 ? 0.07 : 0.022, x = y + (i * high) / rows; w.face(a, b, x - m, x + m, STEEL, 0.085); }
  w.face(a - 0.2, b + 0.2, y - 0.2, y - 0.08, CURB, 0.12);
}

/** Eriksbergshallen: two low aisles and a high nave under a flat arch, the upright parts between them glazed. */
function eriksbergshallen(s, ring, ground) {
  s.photo([APRICOT], 'plaster-rough'); s.photo([PLINTH], 'concrete'); s.finish([SHEET, SEAM], 0.7); s.finish([STEEL, WHITE], 0.5);
  s.detailsFirst = true;
  const L = 34.1, D = 111.3;
  const { soil } = frame(s, -3113.7, -715.6, Math.atan2(8.7, 33), ground);
  const nave = [[8.1, 13.4], [10.3, 17], [12.4, 17.45], [14.8, 17.75], [17.05, 17.85], [19.3, 17.75], [21.7, 17.45], [23.8, 17], [26, 13.4]];
  const strips = [[0, 11.8, 8.1, 13.4], ...nave.slice(1).map((q, i) => [...nave[i], ...q]), [26, 13.4, L, 11.8]];
  const w = hall(s, [[0, 0], [L, 0], [L, D], [0, D]], 0, strips, { wall: APRICOT, roof: SHEET });
  for (const x of w) plinth(s, x, soil, 0.75, PLINTH, 0.03);
  for (const [x, front] of [[w[0], true], [w[2], false]]) {
    for (const [t, wide] of [[4.3, 4.1], [10.5, 4], [17.05, 4.8], [23.6, 4], [29.8, 4.1]]) {
      const middle = wide > 4.5, outer = t < 5 || t > 29;
      if (!front) { // the ground is as high as the upper windows' sills here
        steelWindow(x, t, 8.5, wide, outer ? 2.4 : 4, 8, outer ? 4 : 6);
        continue;
      }
      if (middle) { // the doors, in a window that reaches the ground
        steelWindow(x, t, 0.15, wide, 5.05, 8, 8);
        x.face(t - 1.35, t + 1.35, 0.15, 3.1, STEEL, 0.1);
        for (const d of [-1, 1]) { x.face(t + d * 0.66 - 0.5, t + d * 0.66 + 0.5, 0.45, 2.95, PANE, 0.13); for (let i = 1; i < 5; i++) x.face(t + d * 0.66 - 0.5, t + d * 0.66 + 0.5, 0.42 + i * 0.5, 0.48 + i * 0.5, STEEL, 0.15); x.face(t + d * 0.66 - 0.03, t + d * 0.66 + 0.03, 0.45, 2.95, STEEL, 0.15); }
      } else steelWindow(x, t, 1.3, wide, 3.9, 8, 6);
      steelWindow(x, t, 8.5, wide, outer ? 2.4 : 4, 8, outer ? 4 : 6);
    }
    if (front) { text(s, x, 'ERIKSBERG', 10.9, 23.2, 14.4, 1.7, INK); text(s, x, 'SHIPBUILDERS ENGINEERS & REPAIRERS', 0.7, 33.4, 6, 1.45, INK); }
  }
  for (const x of [w[1], w[3]]) for (let i = 0, n = 17; i < n; i++) { // the long sides
    const t = ((i + 0.5) * D) / n;
    const sill = Math.max(1.3, soil(x.at(t, 0)) + 0.95), rows = Math.floor((5.2 - sill) / 0.65); // the lane climbs past the lower windows
    if (rows > 1) steelWindow(x, t, 5.2 - rows * 0.65, 3.6, rows * 0.65, 6, rows);
    steelWindow(x, t, 8, 3.6, 2.4, 6, 4);
    if (i % 3 === 1) { const p = t + D / n / 2; s.beam(x.at(p, 0.1, 0.12), x.at(p, 11.5, 0.12), 0.07, 0.07, CURB, 5); }
  }
  for (const [a, h, b, i] of [[8.1, 13.4, 10.3, 17], [26, 13.4, 23.8, 17]]) { // glass along the nave
    const o = a < b ? -1 : 1, P = (f, v, out) => [a + (b - a) * f + o * out * 0.86, v, h + (i - h) * f + out * 0.5];
    const Q = (v0, v1, f0, f1, out, k) => { const q = [P(f0, v0, out), P(f0, v1, out), P(f1, v1, out), P(f1, v0, out)]; s.quad(...(o < 0 ? q.reverse() : q), k); };
    const n = 34; for (let j = 0; j < n; j++) { const v0 = 0.6 + (j * (D - 1.2)) / n, v1 = 0.6 + ((j + 1) * (D - 1.2)) / n; Q(v0, v1, 0.06, 0.94, 0.05, SKYLIGHT); Q(v0 - 0.05, v0 + 0.05, 0.06, 0.94, 0.09, STEEL); }
    for (const f of [0.05, 0.5, 0.93]) Q(0.5, D - 0.5, f, f + 0.03, 0.1, STEEL);
  }
  const lie = (u) => { const q = strips.find(([a, , b]) => u >= a && u <= b); return q[1] + ((u - q[0]) / (q[2] - q[0])) * (q[3] - q[1]); };
  for (let v = 6.2; v < D; v += 6.2) for (const [a, , b] of strips) if (b - a > 2.05 && !(a === 8.1 || b === 26)) s.quad([a, v, lie(a) + 0.03], [b, v, lie(b) + 0.03], [b, v + 0.09, lie(b) + 0.03], [a, v + 0.09, lie(a) + 0.03], SEAM);
  for (const v of [13, 32, 51, 70, 89, 104]) { // ventilators on the ridge
    s.box(16.1, 18, v - 0.95, v + 0.95, 17.5, 18.25, CURB);
    s.beam([17.05, v, 18.2], [17.05, v, 19.3], 0.62, 0.85, WHITE, 12, true); s.beam([17.05, v, 19.3], [17.05, v, 19.85], 1.25, 1.25, WHITE, 14, true); s.beam([17.05, v, 19.85], [17.05, v, 20.2], 1.25, 0.5, WHITE, 14, true);
  }
  for (let i = 0; i < 22; i++) for (const u of [6.1, 28]) { // low roof lights in rows
    const v = 8 + i * 4.4 + (i % 2) * 1.1; if (Math.abs(v - 66) < 4) continue;
    const q = [[u - 1.2, v - 0.3], [u + 1.2, v - 0.3], [u + 1.2, v + 0.3], [u - 1.2, v + 0.3]], y = (h) => (i) => lie(q[i][0]) + h;
    s.skin(q, y(-0.05), q, y(0.35), CURB); s.cap(q, (c) => lie(c[0]) + 0.35, SKYLIGHT);
  }
  for (const u of [4, 30]) s.box(u - 1.1, u + 1.1, 64.8, 67.2, lie(u) - 0.4, lie(u) + 2.3, RUST, CURB); // rusty cooling towers
  return [ring];
}

/** The machine hall: brick below, two dark storeys of glass round it, and on top a glazed storey under a long roof with a lantern. */
function machineHall(s, ring, ground, extra) {
  s.photo([BRICK], 'brick-red'); s.finish([DARK, DECK, CANOPY, RED], 0.5); s.finish([ROOF], 0.7); s.finish([WHITE], 0.5);
  s.detailsFirst = true;
  const L = 30, D = 141, [G, B, U, TOP] = [4.6, 7.6, 15.6, 23.6];
  const { soil, rect } = frame(s, -3162.5, -728, Math.atan2(7.3, 29.1), ground);
  const low = faces(s, 0, L, 0, D), [front, east, back, west] = low;
  for (const x of low) x.face(0, x.l, FOOT, U, BRICK);
  // The front to the water: a band of glass round the corners, a big window over the doors, a round one, small ones at the ground.
  front.face(0, L, G, B, DARK, 0.06);
  for (let i = 0; i < 15; i++) front.face(i * 2 + 0.1, i * 2 + 1.9, G + 0.25, B - 0.2, FOYER, 0.09);
  front.face(10, 19.2, B, 13.6, DARK, 0.06);
  for (let i = 0; i < 6; i++) for (const [y0, y1] of [[B + 0.15, 10.4], [10.7, 13.4]]) front.face(10.15 + i * 1.5, 11.55 + i * 1.5, y0, y1, ROOM, 0.09);
  s.poly(Array.from({ length: 16 }, (_, i) => front.at(1.9 + 0.8 * Math.cos((i * Math.PI) / 8), 9.4 + 0.8 * Math.sin((i * Math.PI) / 8), 0.06)), ROOM);
  for (const t of [2.2, 5.5, 8.8]) { s.beam(front.at(t, 12.2, 0), front.at(t, 12, 0.9), 0.05, 0.05, WHITE, 5); s.beam(front.at(t, 12, 0.9), front.at(t, 10.2, 1), 0.04, 0.04, RED, 5); s.beam(front.at(t, 10.3, 1), front.at(t, 9.9, 1), 0.12, 0.34, WHITE, 10, true); }
  for (const t of [4, 7.6, 21.8, 25.4]) { front.face(t - 0.95, t + 0.95, 0.9, 3.1, DARK, 0.05); front.face(t - 0.85, t + 0.85, 1, 3, FOYER, 0.08); s.box(t - 1.1, t + 1.1, -0.55, 0, 3.2, 3.45, WHITE); }
  front.face(9.8, 19.6, 0, 4.2, DARK, 0.06);
  for (let i = 0; i < 6; i++) front.face(9.95 + i * 1.6, 11.45 + i * 1.6, i === 2 || i === 3 ? 0.45 : 0.75, 3.9, FOYER, 0.09);
  // The bow of glass above and the canopy below follow the same curve
  const bow = (deep, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const x = (i / n) * 2 - 1; return [15.2 + x * 7.8, -deep * (1 - x * x) - 0.3]; });
  const canopy = [...bow(3.2), [23, 0], [7.4, 0]];
  s.prism(canopy, 4.25, 4.6, CANOPY, CANOPY, DECK);
  for (const t of [9.9, 12.5, 17.9, 20.5]) for (const d of [0, 0.9]) s.beam([t + d * 0.6, -1.5, FOOT], [t + d * 0.6, -1.5, 4.3], 0.16, 0.16, RED, 10, true);

  // Long sides. East, along the lane between the halls: white steel posts before glass, then brick with four rows of windows.
  east.face(3, 45, 0.3, 14.9, DARK, 0.06);
  for (let i = 0; i <= 8; i++) s.box(L + 0.5, L + 0.8, 2.85 + i * 5.25, 3.15 + i * 5.25, FOOT, U, WHITE);
  s.box(L + 0.5, L + 0.8, 2.85, 45.15, 13.2, 13.45, WHITE);
  for (let v = 4.2; v < 45; v += 1.05) s.box(L + 0.55, L + 0.75, v - 0.12, v + 0.12, 13.4, U, WHITE);
  const rows = [1.2, 4.9, 8.6, 12.2], house = (x, t0, t1, step = 3.3) => { for (let n = Math.round((t1 - t0) / step), i = 0; i < n; i++) for (const y of rows) { const t = t0 + ((i + 0.5) * (t1 - t0)) / n; if (soil(x.at(t, 0)) > y - 0.5) continue; x.face(t - 0.95, t + 0.95, y, y + 1.9, DARK, 0.04); x.face(t - 0.87, t - 0.04, y + 0.08, y + 1.82, ROOM, 0.07); x.face(t + 0.04, t + 0.87, y + 0.08, y + 1.82, ROOM, 0.07); } };
  const pane = (x, t, y0, y1) => { const low = Math.max(y0, soil(x.at(t + 0.7, 0)) + 0.3); if (y1 - low > 0.6) x.face(t, t + 1.4, low, y1, ROOM, 0.08); }; // from the ground up, where it climbs
  const recess = (x, t0, t1) => { x.face(t0, t1, 0, U, DARK, 0.05); for (let y = 0.4; y < U - 3; y += 3.7) for (let t = t0 + 0.15; t < t1 - 1; t += 1.55) pane(x, t, y, y + 3.3); };
  for (let i = 0; i < 28; i++) for (const [y0, y1] of [[0.5, 3.9], [4.2, 7.5], [7.8, 11], [11.3, 14.6]]) pane(east, 3.1 + i * 1.5, y0, y1);
  house(east, 46, 78); recess(east, 79, 84); house(east, 85, 140);
  house(west, 1, 60); recess(west, 61, 66); house(west, 67, 82); house(west, 110, 140); // between them stands the neighbour
  house(back, 2, 28);

  // Two storeys of dark glass, wider than the house below them, with galleries
  const [u0, u1] = [-0.7, L + 0.7], upper = faces(s, u0, u1, -0.3, D + 0.3);
  s.cap([[u0, -0.3], [u1, -0.3], [u1, D + 0.3], [u0, D + 0.3]], U, DECK, true);
  s.cap([[u0, -0.3], [u1, -0.3], [u1, D + 0.3], [u0, D + 0.3]], TOP, DECK);
  upper.forEach((x, side) => {
    x.face(0, x.l, U, TOP, DARK);
    const n = Math.round(x.l / 2.6), d = x.l / n;
    for (let i = 0; i < n; i++) {
      if (side === 0 && i * d > 7 && (i + 1) * d < 24.5) continue; // behind the bow
      for (const y of [U + 0.75, U + 4.5]) x.face(i * d + 0.1, (i + 1) * d - 0.1, y, y + 2.75, ROOM, 0.05);
    }
    for (const y of [U, U + 3.75]) { // a narrow floor and its rail before each storey
      s.quad(x.at(0, y + 0.3, 0), x.at(0, y + 0.3, 0.7), x.at(x.l, y + 0.3, 0.7), x.at(x.l, y + 0.3, 0), DECK, true);
      x.face(0, x.l, y, y + 0.3, DECK, 0.7);
      if (side) for (const h of [0.75, 1.05, 1.35]) x.face(0, x.l, y + h - 0.02, y + h + 0.02, STEEL, 0.7);
    }
    x.face(0, x.l, TOP - 0.3, TOP + 0.12, DECK, 0.12);
    if (side) s.railing([x.at(0, TOP).slice(0, 2), x.at(x.l, TOP).slice(0, 2)], TOP, 1.05, STEEL, 3, true);
  });
  const glass = bow(2.4); // rows of panes round the bow
  for (let i = 0; i < 12; i++) {
    const [a, b] = [glass[i], glass[i + 1]], P = (f, y, o) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - o, y];
    s.quad(P(0, U - 0.4, 0), P(1, U - 0.4, 0), P(1, TOP + 0.3, 0), P(0, TOP + 0.3, 0), DARK);
    for (let r = 0; r < 4; r++) s.quad(P(0.04, U - 0.2 + r * 2.05, 0.04), P(0.96, U - 0.2 + r * 2.05, 0.04), P(0.96, U + 1.75 + r * 2.05, 0.04), P(0.04, U + 1.75 + r * 2.05, 0.04), ROOM);
  }
  s.cap(glass, TOP + 0.3, DECK); s.cap(glass, U - 0.4, DECK, true);

  // On the roof: a storey set back behind a terrace, its wide low roof, and the lantern running the whole length
  const P0 = 7, P1 = D - 3, eave = 26.5, shoulder = 27.7, wall = 29.6, peak = 31, lamp = [11, 20.2];
  const attic = faces(s, 4.2, 27, P0, P1);
  for (const x of attic) { x.face(0, x.l, TOP, eave + 0.3, DARK); const n = Math.round(x.l / 2.2), d = x.l / n; for (let i = 0; i < n; i++) x.face(i * d + 0.08, (i + 1) * d - 0.08, TOP + 0.3, eave - 0.2, ROOM, 0.04); }
  const [r0, r1, f0, f1] = [2.9, 28.4, P0 - 1.6, P1 + 1];
  s.quad([r0, f0, eave], [lamp[0], f0, shoulder], [lamp[0], f1, shoulder], [r0, f1, eave], ROOF); s.quad([lamp[1], f0, shoulder], [r1, f0, eave], [r1, f1, eave], [lamp[1], f1, shoulder], ROOF);
  for (const [v, k] of [[f0, 1], [f1, -1]]) for (const [a, ya, b, yb] of [[r0, eave, lamp[0], shoulder], [lamp[1], shoulder, r1, eave]]) { const q = [[a, v, ya - 0.3], [b, v, yb - 0.3], [b, v, yb], [a, v, ya]]; s.quad(...(k > 0 ? q : q.reverse()), DECK); }
  for (const [u, d] of [[r0, -1], [r1, 1]]) { const q = [[u, f0, eave - 0.3], [u, f1, eave - 0.3], [u, f1, eave], [u, f0, eave]]; s.quad(...(d > 0 ? q : q.reverse()), DECK); }
  s.quad([r0, f1, eave - 0.3], [r1, f1, eave - 0.3], [r1, f0, eave - 0.3], [r0, f0, eave - 0.3], DECK); // underside
  const [n0, n1] = [P0 - 0.6, P1], mid = (lamp[0] + lamp[1]) / 2;
  faces(s, ...lamp, n0, n1).forEach((x, side) => {
    const gable = side % 2 === 0, foot = side === 0 ? TOP : shoulder;
    if (gable) s.poly([x.at(0, foot), x.at(x.l, foot), x.at(x.l, wall), x.at(x.l / 2, peak - 0.1), x.at(0, wall)], DARK); else x.face(0, x.l, foot, wall, DARK);
    const n = gable ? 8 : Math.round(x.l / 1.9), d = x.l / n, up = (t) => (gable ? wall + (peak - wall) * (1 - Math.abs(t / (x.l / 2) - 1)) : wall) - 0.25;
    for (let i = 0; i < n; i++) {
      const a = i * d + 0.07, b = (i + 1) * d - 0.07, y = side === 0 ? eave + 0.6 : foot + 0.3;
      s.quad(x.at(a, y, 0.05), x.at(b, y, 0.05), x.at(b, up(b), 0.05), x.at(a, up(a), 0.05), gable ? FOYER : ROOM);
      if (side === 0) x.face(a, b, TOP + 0.4, eave + 0.4, FOYER, 0.05);
    }
  });
  for (const d of [-1, 1]) {
    const u = d < 0 ? lamp[0] - 0.5 : lamp[1] + 0.5, y = wall - 0.15, q = [[mid, n0 - 0.7, peak], [mid, n1 + 0.5, peak], [u, n1 + 0.5, y], [u, n0 - 0.7, y]];
    s.quad(...(d < 0 ? q : q.slice().reverse()), ROOF); s.quad(...(d < 0 ? q.slice().reverse() : q).map(([a, b, c]) => [a, b, c - 0.22]), DECK);
    const e = [[u, n0 - 0.7, y - 0.22], [u, n1 + 0.5, y - 0.22], [u, n1 + 0.5, y], [u, n0 - 0.7, y]]; s.quad(...(d > 0 ? e : e.reverse()), DECK);
    const g = [[u, n0 - 0.7, y - 0.3], [mid, n0 - 0.7, peak - 0.3], [mid, n0 - 0.7, peak], [u, n0 - 0.7, y]]; s.quad(...(d < 0 ? g : g.reverse()), DECK);
  }
  s.railing([[2, P0], [2, 0.2], [28.4, 0.2], [28.4, P0]], TOP, 1.1, STEEL, 2.2, true); // the terrace
  for (let i = 0; i < 12; i++) { const u = 22 + (i % 3) * 1.9 + (i % 2) * 0.4, v = 104 + i * 2.4; s.beam([u, v, 26.6], [u, v, 28.9], 0.62, 0.7, DARK, 10, true); s.beam([u, v, 28.9], [u, v, 29.5], 0.7, 0.4, DARK, 10, true); }
  for (const u of [23.4, 27.2, 30.6]) { s.beam([u, -1.3, U + 3.9], [u, -1.3, TOP + 6], 0.07, 0.05, WHITE, 6); s.quad([u + 0.06, -1.3, TOP + 1.8], [u + 0.95, -1.35, TOP + 1.5], [u + 0.95, -1.35, TOP + 5.3], [u + 0.06, -1.3, TOP + 5.7], RED, true); }

  // White canvas over the lane between the halls, hung between the walls and two tall masts
  for (const [v0, v1] of [[9, 21], [22.5, 35]]) {
    const N = 6, H = [[8.3, 6.9], [7, 8.2]], skin = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => {
      const a = i / N, b = j / N, pull = 0.8; // edges curve inwards, corners are high and low in turn
      return [L + 2 + b * 14 + pull * (b < 0.5 ? 1 : -1) * Math.sin(Math.PI * a) * Math.abs(1 - 2 * b), v0 + a * (v1 - v0) + pull * (a < 0.5 ? 1 : -1) * Math.sin(Math.PI * b) * Math.abs(1 - 2 * a), H[0][0] * (1 - a) * (1 - b) + H[0][1] * (1 - a) * b + H[1][0] * a * (1 - b) + H[1][1] * a * b];
    }));
    s.grid(skin, () => CANVAS); s.grid(skin, () => CANVAS, true);
    s.rope([L + 2, v0, 8.3], [L + 0.3, v0, 8.9]); s.rope([L + 2, v1, 7], [L + 0.3, v1, 7.4]);
    s.rope([L + 16, v0, 6.9], [L + 18.4, v0 - 1, 7.3]); s.rope([L + 16, v1, 8.2], [L + 18.4, v1, 8.8]);
  }
  for (const v of [7.6, 21.8]) { s.beam([L + 16.6, v, FOOT], [L + 16.6, v, 25], 0.16, 0.09, WHITE, 8, true); s.rope([L + 16.6, v, 16], [L + 2, v + 1.4, 8.3]); s.rope([L + 16.6, v, 16], [L + 16, v + 1.4, 6.9]); }
  const solids = [ring, ...[7.6, 21.8].map((v) => rect(L + 16.4, L + 16.8, v - 0.2, v + 0.2)), ...[9.9, 12.5, 17.9, 20.5].map((u) => rect(u - 0.16, u + 0.7, -1.66, -1.34)), ...Array.from({ length: 9 }, (_, i) => rect(L + 0.5, L + 0.8, 2.85 + i * 5.25, 3.15 + i * 5.25))];

  // The brick house against its west side
  if (extra[0]) {
    solids.push(extra[0].ring);
    const { soil: near } = frame(s, -3177.4, -698.3, Math.atan2(1.2, 4.7), ground);
    const n = faces(s, 0, 4.9, 0, 26.2);
    for (const x of n) x.face(0, x.l, FOOT, 22, BRICK);
    for (let i = 0; i < 6; i++) for (const y of [...rows, 15.9, 19]) { const t = 2.6 + i * 3.6 + (i > 2 ? 2.4 : 0); if (near(n[3].at(t, 0)) < y - 0.5) { n[3].face(t - 0.95, t + 0.95, y, y + 1.9, DARK, 0.04); n[3].face(t - 0.87, t - 0.04, y + 0.08, y + 1.82, ROOM, 0.07); n[3].face(t + 0.04, t + 0.87, y + 0.08, y + 1.82, ROOM, 0.07); } }
    for (const y of rows) if (near(n[0].at(2.4, 0)) < y - 0.5) n[0].face(1.6, 3.3, y, y + 1.9, ROOM, 0.05);
    s.box(-0.2, 5.1, -0.2, 26.4, 21.8, 22.2, DECK, ROOF);
  }
  return solids;
}

/** The villa: two storeys of upright boards, a tiled roof with a break in its slope, a cross gable and a stair tower towards the halls. */
function villa(s, ring, ground) {
  s.finish([BOARD, BATTEN, TRIM], 0.7); s.photo([TILE], 'roof-tiles'); s.finish([COPPER], 0.5);
  s.detailsFirst = true;
  const L = 13.35, D = 48.4, E = 6.5, K = 9.9, R = 12.6, IN = 1.45; // eaves, break and ridge
  const { soil, rect } = frame(s, -3068.3, -694.1, Math.atan2(4.7, 12.5), ground);
  const walls = faces(s, 0, L, 0, D), [front, east, back, west] = walls, mid = L / 2;
  const line = (t) => { const d = Math.min(t, L - t); return d < IN ? E + ((K - E) * d) / IN : K + ((R - K) * (d - IN)) / (mid - IN); };
  for (const x of walls) {
    const gable = x === front || x === back;
    if (gable) s.poly([[0, FOOT], [L, FOOT], [L, E], [L - IN, K], [mid, R], [IN, K], [0, E]].map(([t, y]) => x.at(t, y)), BOARD); else x.face(0, x.l, FOOT, E, BOARD);
    plinth(s, x, soil, 0.45, PLINTH, 0.08);
    for (let n = Math.round(x.l / 0.6), i = 1; i < n; i++) { const t = (i * x.l) / n; x.face(t - 0.03, t + 0.03, 0, gable ? line(t) - 0.2 : E, BATTEN, 0.025); }
    for (const t of [0, x.l - 0.28]) x.face(t, t + 0.28, 0.45, E, TRIM, 0.06);
  }
  /** Sash window in white boards. */
  const sash = (x, t, y, wide = 1.1, high = 1.6, lights = 2, o = 0) => {
    const low = soil(x.at(t, 0)) + 0.6; if (y < low) { high -= low - y; y = low; } if (high < 0.9) return; // where the ground climbs
    x.face(t - wide / 2 - 0.14, t + wide / 2 + 0.14, y - 0.14, y + high + 0.16, TRIM, o + 0.05); x.face(t - wide / 2, t + wide / 2, y, y + high, HOME, o + 0.08);
    for (let i = 1; i < lights; i++) { const a = t - wide / 2 + (i * wide) / lights; x.face(a - 0.045, a + 0.045, y, y + high, TRIM, o + 0.1); }
    for (const f of lights > 2 ? [0.64] : [0.34, 0.67]) x.face(t - wide / 2, t + wide / 2, y + high * f - 0.02, y + high * f + 0.02, TRIM, o + 0.1);
  };
  for (const x of [front, back]) {
    for (const t of [2.9, L - 2.9]) { sash(x, t, 0.95); sash(x, t, 4); }
    sash(x, mid, 0.95, 1.7, 1.6, 3);
    if (x === front) { x.face(mid - 1.05, mid + 1.05, 3.35, 5.85, TRIM, 0.05); for (const d of [-0.5, 0.5]) x.face(mid + d - 0.4, mid + d + 0.4, 3.5, 5.7, HOME, 0.08); } else sash(x, mid, 4, 1.7, 1.6, 3);
    for (const t of [3.4, L - 3.4]) sash(x, t, 7.4, 1.1, 1.4);
    sash(x, mid, 7.3, 1.8, 1.55, 3);
    const half = (r) => Array.from({ length: 11 }, (_, i) => [mid + r * Math.cos((i * Math.PI) / 10), 10.5 + r * Math.sin((i * Math.PI) / 10)]);
    s.poly(half(0.95).map(([t, y]) => x.at(t, y - 0.08, 0.05)), TRIM); s.poly(half(0.74).map(([t, y]) => x.at(t, y, 0.08)), HOME);
    for (const a of [0.27, 0.5, 0.73]) { const c = Math.cos(a * Math.PI), d = Math.sin(a * Math.PI); s.beam(x.at(mid, 10.5, 0.09), x.at(mid + 0.74 * c, 10.5 + 0.74 * d, 0.09), 0.025, 0.025, TRIM, 4); }
  }
  text(s, front, 'HOTELL', 4.6, 8.8, 9.35, 0.62, INK);
  // The deck before the first floor, on white posts
  s.box(2.2, L - 1.2, -3.2, 0, 3, 3.25, TRIM, '#8b7f70');
  for (const u of [2.4, 5.5, 8.7, L - 1.4]) s.box(u - 0.09, u + 0.09, -3.1, -2.92, FOOT, 3, TRIM);
  s.bars([2.25, -3.15, 3.25], [L - 1.25, -3.15, 3.25], [L - 1.25, -3.15, 4.25], [2.25, -3.15, 4.25], TRIM); s.box(2.2, L - 1.2, -3.2, -3.1, 4.2, 4.3, TRIM);
  for (const u of [2.25, L - 1.25]) { s.bars([u, -3.15, 3.25], [u, 0, 3.25], [u, 0, 4.25], [u, -3.15, 4.25], TRIM); s.box(u - 0.05, u + 0.05, -3.15, 0, 4.2, 4.3, TRIM); }

  const out = 0.35, A = -0.4, B = D + 0.4; // the roof reaches past the walls
  const slope = (a, ya, b, yb) => { // one plane on each side
    s.quad([a, B, ya], [a, A, ya], [b, A, yb], [b, B, yb], TILE); s.quad([L - a, A, ya], [L - a, B, ya], [L - b, B, yb], [L - b, A, yb], TILE);
    for (const [v, d] of [[A, 1], [B, -1]]) for (const f of [(u) => u, (u) => L - u]) { const q = [[f(a), v, ya - 0.3], [f(b), v, yb - 0.3], [f(b), v, yb + 0.06], [f(a), v, ya + 0.06]]; s.quad(...q, TRIM, true); }
  };
  const drop = ((K - E) / IN) * out; slope(-out, E - drop, IN, K); slope(IN, K, mid, R);
  for (const u of [-out, L + out]) s.box(u - 0.07, u + 0.07, A, B, E - drop - 0.12, E - drop + 0.03, TRIM);
  s.box(mid - 0.14, mid + 0.14, A, B, R - 0.1, R + 0.09, RIDGE);
  for (const [v, d] of [[7, 0.7], [19.5, 0.8], [27, 0.8], [32.5, 0.45], [36, 0.7], [43, 0.8]]) { s.box(mid + 0.5, mid + 1.6, v - d, v + d, R - 1.4, R + 1.05, CHIMNEY); s.box(mid + 0.42, mid + 1.68, v - d - 0.08, v + d + 0.08, R + 1.05, R + 1.2, COPPER); }

  // Long sides: pairs of windows, roof windows in the steep part; on the west side the stair tower, a cross gable and two porches
  const TOWER = 17.5, CROSS = 37, WEST = (v) => D - v;
  for (const x of [west, east]) for (let i = 0; i < 17; i++) {
    const v = 2 + (i * (D - 4)) / 16; if (x === west && (Math.abs(v - TOWER) < 2.4 || Math.abs(v - CROSS) < 2.4)) continue;
    for (const y of [0.95, 4]) sash(x, x === west ? WEST(v) : v, y);
  }
  for (const d of [-1, 1]) for (const v of [5, 8.2, 24.5, 27.4, 30.2, 43, 45.6]) for (const a of [-0.55, 0.55]) {
    const at = (f, w, o) => { const u = IN * f - 0.9 * o, y = E + (K - E) * f + 0.4 * o; return [d < 0 ? u : L - u, v + a + w, y]; };
    const flap = (h, f0, f1, o, k) => { const q = [at(f0, h, o), at(f0, -h, o), at(f1, -h, o), at(f1, h, o)]; s.quad(...(d < 0 ? q : q.reverse()), k); };
    flap(0.48, 0.3, 0.75, 0.06, DARK); flap(0.4, 0.33, 0.72, 0.09, HOME);
  }
  { // stair tower
    const [v0, v1, u0, u1] = [TOWER - 1.9, TOWER + 1.9, -1.1, 3.2];
    for (const x of faces(s, u0, u1, v0, v1)) x.face(0, x.l, FOOT, 11, BOARD);
    const w = faces(s, u0, u1, v0, v1)[3]; sash(w, 1.9, 7.4, 0.9, 2.3); for (const t of [0, w.l - 0.2]) w.face(t, t + 0.2, 0.45, 11, TRIM, 0.05);
    s.poly(Array.from({ length: 14 }, (_, i) => w.at(1.9 + 0.36 * Math.cos((i * Math.PI) / 7), 4.7 + 0.6 * Math.sin((i * Math.PI) / 7), 0.05)), TRIM); s.poly(Array.from({ length: 14 }, (_, i) => w.at(1.9 + 0.26 * Math.cos((i * Math.PI) / 7), 4.7 + 0.48 * Math.sin((i * Math.PI) / 7), 0.08)), HOME);
    const e = [[u0 - 0.35, v0 - 0.35], [u1 + 0.35, v0 - 0.35], [u1 + 0.35, v1 + 0.35], [u0 - 0.35, v1 + 0.35]], tip = [(u0 + u1) / 2, TOWER, 13.9];
    s.prism(e, 10.9, 11.1, TRIM, TRIM, TRIM); e.forEach((p, i) => s.tri([...p, 11.1], [...e[(i + 1) % 4], 11.1], tip, COPPER));
    s.box(-2.8, u0, v0 + 0.5, v1 + 1.6, 3, 3.15, STEEL); s.box(-2.8, -2.6, v0 + 0.5, v1 + 1.6, FOOT, 3, TRIM); s.box(-2.6, u0, v1 + 1.4, v1 + 1.6, FOOT, 3, TRIM); // porch
  }
  { // cross gable: the wall runs up through the eaves
    const w = faces(s, -0.5, 3, CROSS - 2.2, CROSS + 2.2)[3];
    s.poly([[0, FOOT], [4.4, FOOT], [4.4, 9.4], [2.95, 11.2], [1.45, 11.2], [0, 9.4]].map(([t, y]) => w.at(t, y)), BOARD);
    for (const d of [-1, 1]) { const v = CROSS + d * 2.2, q = [[-0.5, v, FOOT], [3, v, FOOT], [3, v, 9.4], [-0.5, v, 9.4]]; s.quad(...(d < 0 ? q : q.reverse()), BOARD);
      const r = [[-0.8, v + d * 0.2, 9.2], [3.2, v + d * 0.2, 9.2], [3.2, CROSS + d * 0.7, 11.25], [-0.8, CROSS + d * 0.7, 11.25]]; s.quad(...(d < 0 ? r : r.reverse()), TILE);
      const g = [[-0.82, v + d * 0.22, 8.95], [-0.82, CROSS + d * 0.7, 11], [-0.82, CROSS + d * 0.7, 11.35], [-0.82, v + d * 0.22, 9.3]]; s.quad(...g, TRIM, true); }
    s.quad([-0.8, CROSS - 0.7, 11.25], [4.2, CROSS - 0.7, 11.25], [4.2, CROSS + 0.7, 11.25], [-0.8, CROSS + 0.7, 11.25], TILE);
    s.box(-0.85, -0.78, CROSS - 0.7, CROSS + 0.7, 11, 11.35, TRIM);
    for (const y of [4, 7.6]) sash(w, 2.2, y + (y < 5 ? 0.7 : 0), 2.4, y < 5 ? 1.3 : 1.6, 3);
    s.box(-2.4, -0.5, CROSS - 1, CROSS + 1, 4.05, 4.2, STEEL); for (const v of [CROSS - 0.9, CROSS + 0.9]) s.beam([-2.3, v, FOOT], [-2.3, v, 4.05], 0.06, 0.06, TRIM, 6);
    const y = soil([0, CROSS]); w.face(1.3, 3.1, y, y + 2.2, TRIM, 0.05); w.face(1.5, 2.9, y + 0.1, y + 2.05, HOME, 0.08);
  }
  return [ring, rect(-2.8, 0, 16, 21), rect(-0.5, 0, 34.8, 39.2), ...[36.1, 37.9].map((v) => rect(-2.4, -2.2, v - 0.1, v + 0.1)), ...[2.4, 5.5, 8.7, L - 1.4].map((u) => rect(u - 0.1, u + 0.1, -3.1, -2.9))];
}

export const ERIKSBERG_HALLS = [
  { name: 'Eriksbergshallen', e: -3111, n: -657, build: eriksbergshallen },
  { name: 'Blå hallen', e: -3165, n: -656, extra: [[-3178, -685]], build: machineHall },
  { name: 'Hotell Villan', e: -3070.5, n: -669, build: villa },
];
