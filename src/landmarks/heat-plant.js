// The heat plant at Rosenlund: its tall pale chimney is a mark of the skyline from every quay.
// Plan, elevations and photos: a Chalmers thesis of 2025 about the plant; what is known and what is estimated: docs/reference/heat-plant.md.
// Drawn with the sculptor of landmarks-river.js. The frame lies along the river front: u to the north-east, v to the river, the plant at v < 0.
import { hall, row } from './gotaverken.js';

const E0 = -729.4, N0 = -428, TURN = (56.73 * Math.PI) / 180;
const TEAL = '#86a8ab', TEAL_DEEP = '#4d6b70', PALE = '#a6bdbd', PALE_DEEP = '#7b9696', SHAFT = '#a3b9bd', HIGH = '#b4c5c8', RING = '#596a6c', STRAKE = '#93aeb1', FLUE = '#34383a';
const BLUE = '#8a9ca8', PANEL_SEAM = '#728591', WAVE = '#5d7f96', BASE = '#9b9a95', BRICK = '#a99e84', FAWN = '#7c786e', FAWN_RIB = '#67635a', GREY = '#b6babb', GREY_RIB = '#a3a8aa';
const PIPE = '#92979a', STEEL = '#7d8385', TAR = '#66696f', DECK = '#5f5238', RUST = '#64493b', RUST_SEAM = '#4e392e', DOOR = '#3f4548', FRAME = '#d6d5cf', BAY = '#a34a35', CONCRETE = '#b3b0a8', SHED = '#c3c9c7', LEDGE = '#b9b8b0';
const PANE = { hex: '#36424a', g: 0.9, lit: 0.16 }, HALL = { hex: '#3a4548', g: 0.9, lit: 0.3 }, FINS = { hex: '#3b4143', g: 0.7, lit: 0.5 };
const TAU = Math.PI * 2;
const DRUM = 18.5, CONE = 31.2, TALL = 98, ROOF = 17; // heights above the ground

/** Ring of trapezoid ribs, as the sheet round the drum and the cone. */
const ribbed = (u, v, r, deep, n) => Array.from({ length: n * 4 }, (_, i) => {
  const a = ((Math.floor(i / 4) + [0, 0.12, 0.5, 0.62][i % 4]) / n) * TAU, q = i % 4 === 1 || i % 4 === 2 ? r : r - deep;
  return [u + q * Math.cos(a), v + q * Math.sin(a)];
});
/** Wall between two such rings: the outer faces in one colour, the grooves between them darker. */
function ribs(s, low, y0, high, y1, k, deep, top) {
  low.forEach((a, i) => { const j = (i + 1) % low.length; s.quad([...a, y0], [...low[j], y0], [...high[j], y1], [...high[i], y1], i % 4 === 1 ? k : deep); });
  s.cap(high, y1, top);
}
const circle = (u, v, r, n = 20) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * TAU), v + r * Math.sin((i / n) * TAU)]);

/** Flue through the given points, with its corners rounded off. */
function pipe(s, points, r, k = PIPE) {
  const path = [points[0]], mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i], near = (q) => mix(p, q, Math.min(0.5, 2.4 / Math.hypot(...q.map((x, j) => x - p[j])))), a = near(points[i - 1]), b = near(points[i + 1]);
    for (const t of [0, 0.34, 0.67, 1]) path.push(mix(mix(a, p, t), mix(p, b, t), t));
  }
  path.push(points[points.length - 1]);
  for (let i = 1; i < path.length; i++) {
    s.beam(path[i - 1], path[i], r, r, k, 12, true);
    const a = path[i - 1], b = path[i], l = Math.hypot(...a.map((x, j) => x - b[j]));
    for (let d = 1.5; d < l - 0.5; d += 3) s.beam(mix(a, b, d / l), mix(a, b, (d + 0.14) / l), r + 0.05, r + 0.05, STEEL, 12, true); // joints
  }
}

/** Sections of sheet with a flange between them, four flues in the mouth and a platform round it. */
function shaft(s, u, v, r, joints, colours) {
  for (let i = 1; i < joints.length; i++) {
    s.beam([u, v, joints[i - 1]], [u, v, joints[i]], r, r, colours(i), 24, true);
    if (i < joints.length - 1) s.beam([u, v, joints[i] - 0.11], [u, v, joints[i] + 0.11], r + 0.2, r + 0.2, RING, 24, true);
  }
  const top = joints[joints.length - 1];
  s.cap(circle(u, v, r, 24), top, STEEL);
  s.prism(circle(u, v, r + 0.75, 16), top - 1.75, top - 1.6, STEEL, STEEL, STEEL);
  s.railing(circle(u, v, r + 0.7, 16), top - 1.6, 1.1, STEEL, 3);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, p = [u + r * 0.5 * Math.cos(a), v + r * 0.5 * Math.sin(a)]; s.prism(circle(...p, r * 0.29, 10), top, top + 0.9, FLUE, FLUE); }
}

/** Ladder with its cage up the side of a chimney; `r(y)` is the distance from the axis. */
function ladder(s, u, v, turn, y0, y1, r) {
  const c = Math.cos(turn), d = Math.sin(turn), P = (out, side, y) => [u + (r(y) + out) * c - side * d, v + (r(y) + out) * d + side * c, y];
  for (const side of [-0.25, 0.25]) s.beam(P(0.25, side, y0), P(0.25, side, y1), 0.04, 0.04, STEEL, 4);
  for (const [out, side] of [[0.75, -0.35], [0.95, 0], [0.75, 0.35]]) s.beam(P(out, side, y0 + 2.4), P(out, side, y1), 0.025, 0.025, STEEL, 3);
  for (let y = y0 + 2.4; y < y1; y += 2.4) { s.beam(P(0.2, -0.4, y), P(0.95, 0, y), 0.03, 0.03, STEEL, 3); s.beam(P(0.95, 0, y), P(0.2, 0.4, y), 0.03, 0.03, STEEL, 3); }
}

function tallChimney(s, u, v, tips) {
  ribs(s, ribbed(u, v, 8.15, 0.34, 48), -1.2, ribbed(u, v, 8.15, 0.34, 48), DRUM, TEAL, TEAL_DEEP, STEEL);
  s.railing(circle(u, v, 7.4, 16), DRUM, 1.1, STEEL, 3);
  ribs(s, ribbed(u, v, 4.95, 0.24, 40), DRUM, ribbed(u, v, 3.02, 0.16, 40), CONE, PALE, PALE_DEEP, RING);
  s.beam([u, v, CONE - 0.12], [u, v, CONE + 0.12], 3.2, 3.2, RING, 24, true);
  const joints = [CONE, CONE + 7.8];
  while (joints.length < 9) joints.push(joints[joints.length - 1] + 7.4);
  joints.push(TALL);
  const r = 2.88, turn = Math.PI * 0.8;
  shaft(s, u, v, r, joints, (i) => (i > 6 ? HIGH : SHAFT));
  // Three spiral strakes on the upper half: they break up the wind.
  for (let k = 0; k < 3; k++) {
    const P = (t, out) => { const a = ((k + t * 2.1) / 3) * TAU; return [u + (r + out) * Math.cos(a), v + (r + out) * Math.sin(a), joints[5] + t * (TALL - 2.2 - joints[5])]; };
    for (let i = 0; i < 28; i++) s.quad(P(i / 28, 0), P((i + 1) / 28, 0), P((i + 1) / 28, 0.42), P(i / 28, 0.42), STRAKE, true);
  }
  ladder(s, u, v, turn, CONE, TALL - 1.6, () => r);
  ladder(s, u, v, turn, DRUM, CONE, (y) => 4.95 + ((y - DRUM) / (CONE - DRUM)) * (r - 4.95));
  const c = Math.cos(TURN), d = Math.sin(TURN);
  for (const [y, side] of [[TALL + 0.3, 0], [TALL + 0.3, 1], [TALL + 0.3, 2], [CONE + 30, 0], [CONE + 30, 1], [CONE + 30, 2]]) {
    const a = (side / 3) * TAU + 0.5, out = y > TALL ? r + 0.75 : r + 0.35, p = [u + out * Math.cos(a), v + out * Math.sin(a)];
    s.beam([...p, y - 0.45], [...p, y], 0.12, 0.12, STEEL, 5);
    tips.push([E0 + p[0] * c - p[1] * d, y + 0.1, N0 + p[0] * d + p[1] * c]);
  }
}

/** The blue boiler house of the 1950s in its sheet of 1983, with the stair tower and the smaller chimney. */
function boilerHouse(s) {
  const house = [[-64, 0], [-64, -38.9], [-48, -38.9], [-48, -19.4], [-40.9, -19.4], [-40.9, 0]];
  const tower = [[-72.2, -16.6], [-64, -16.6], [-64, -7.1], [-72.2, -7.1]];
  const plain = { wall: BLUE, roof: TAR };
  const w = hall(s, house, 1, [[-38.9, 31.8, -29.5, 31.6], [-29.5, 31.6, -13, 33.1], [-13, 33.1, 0, 32]], plain), t = hall(s, tower, 1, [[-16.6, 35, -7.1, 35]], plain), river = w[5];
  // The pattern of 1983: a wave of darker sheets, each one panel wide, that runs round the house and the tower.
  const wave = (q, from, phase) => {
    const n = Math.round(q.l / 1.15), d = q.l / n;
    for (let i = 0; i < n; i++) {
      const x = from + i * d, thick = 1.1 + 2.6 * Math.abs(Math.sin(x * 0.13 + phase)), mid = 12.4 + 1.7 * Math.sin(x * 0.21 + phase);
      if (q.l > 5) q.face(i * d, (i + 1) * d, mid - thick, mid + thick, WAVE, 0.03);
      if (i) q.face(i * d - 0.035, i * d + 0.035, 6, q.top(i * d) - 0.35, PANEL_SEAM, 0.05);
    }
    q.face(0, q.l, -1, 6, BASE, 0.1);
  };
  wave(w[5], 0, 0.6); wave(w[0], 23, 0.6); wave(t[2], 23, 0.6); wave(t[3], 31, 0.6);
  for (const q of [w[1], w[2], w[4], t[0], t[1]]) for (let x = 1.15; x < q.l; x += 1.15) q.face(x - 0.035, x + 0.035, 0, q.top(x) - 0.35, PANEL_SEAM, 0.05);
  for (const q of [w[5], w[0]]) row(q, 29.2, 30.4, 3.6, 2.8, PANE, 1.4, q.l - 1);
  for (const x of [15.7, 8.7]) { river.face(x - 0.75, x + 0.75, 7.2, 25.2, STEEL, 0.08); for (let y = 7.4; y < 25; y += 1.48) river.face(x - 0.6, x + 0.6, y, y + 1.3, PANE, 0.12); }
  for (const x of [6, 12.5]) river.face(x, x + 1.6, 1.6, 3.4, PANE, 0.13);
  river.face(19.2, 22.2, 0, 4.4, DOOR, 0.14);
  t[3].face(2, 4.4, 0, 3, DOOR, 0.14); row(t[3], 32.4, 33.5, 3, 2, PANE);
  w[1].face(5, 11, 24.5, 29, STEEL, 0.08); w[1].face(5.2, 10.8, 24.7, 28.8, PANE, 0.12); // louvres to the street
  s.railing(house, 32, 1, STEEL, 4, false, (a, b) => a[1] === 0 && b[1] === 0);
  const u = -56, v = -12.2;
  s.loft([[circle(u, v, 2.6), 32], [circle(u, v, 1.75), 41]], SHAFT, STEEL);
  shaft(s, u, v, 1.7, [41, 49.4, 57.8, 67], () => SHAFT);
  ladder(s, u, v, 2.2, 41, 65.4, () => 1.7);
}

/** Turbine hall and offices of 1954 in yellow brick, along the canal. */
function turbineHall(s) {
  const p = [[-73.6, -16.5], [-86.2, -53.1], [-54.6, -53.1], [-54.6, -38.9], [-64, -38.9], [-64, -16.5]];
  const w = hall(s, p, 1, [[-53.1, 21.4, -16.5, 21.4]], { wall: BRICK, roof: TAR }), canal = w[0], street = w[1];
  for (const y of [3.2, 6.6, 9.9, 13.2, 16.5]) row(canal, y, y + (y < 4 ? 0.7 : 1.5), 1.62, 0.6, PANE, 1.6, 19.4, y < 4 ? null : FRAME);
  for (const y of [6.6, 9.9, 16.5]) row(canal, y, y + 1.5, 1.7, 0.7, PANE, 20.8, 24.2, FRAME);
  canal.face(21.5, 23.7, 12.6, 15.2, BAY, 0.3); canal.face(21.9, 23.3, 13.1, 14.8, PANE, 0.34); // a small red bay window
  // The great window of the turbine hall
  canal.face(25.8, 37, 7.6, 18, FRAME, 0.05);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const t = 26 + i * 1.21; canal.face(t, t + 1.02, 7.8 + j * 2.02, 9.68 + j * 2.02, HALL, 0.1); }
  canal.face(8.4, 11.6, 0, 4, DOOR, 0.12); canal.face(11.9, 16.2, 0, 4.6, FRAME, 0.1);
  for (let i = 0; i < 4; i++) for (const y of [0.1, 2.4]) canal.face(12 + i * 1.05, 12.95 + i * 1.05, y, y + 2, HALL, 0.14);
  canal.face(31, 36, 0, 4.6, DOOR, 0.12); for (let y = 0.5; y < 4.6; y += 0.5) canal.face(31, 36, y, y + 0.05, STEEL, 0.14);
  canal.face(0, canal.l, -1, 0.9, BASE, 0.06);
  street.face(0, street.l, 6, 13, CONCRETE, 0.04);
  for (let t = 3; t < street.l; t += 5.6) street.face(t, t + 0.9, 7, 21, FAWN, 0.3);
  s.beam([-66, -53.9, 7], [-66, -53.9, 25.5], 0.35, 0.35, FAWN, 10, true);
  for (const [u, v] of [[-70, -30], [-74, -40], [-62, -45]]) s.box(u - 1.6, u + 1.6, v - 1, v + 1, 21, 22.7, GREY);
}

/** The hall they call the church, and the car park of 2014 with its round nose. */
function streetSide(s) {
  hall(s, [[-54.6, -53.1], [-32.9, -53.1], [-32.9, -39.6], [-54.6, -39.6]], 1, [[-53.1, 9.5, -50.6, 14.6], [-50.6, 14.6, -46, 17], [-46, 17, -42, 14.6], [-42, 14.6, -39.6, 11]], { wall: GREY, ribs: GREY_RIB, roof: TAR });
  const w = hall(s, PARK, 1, [[-76, 7, -53.1, 7]], { wall: CONCRETE, roof: DECK });
  for (const q of w) {
    if (q.l < 0.6 || q.top(0) > 7.1) continue;
    q.face(0, q.l, 4.9, 6.55, FINS, 0.07);
    const n = Math.max(1, Math.round(q.l / 0.6));
    for (let i = 0; i <= n; i++) q.face(Math.max(0, (i * q.l) / n - 0.05), Math.min(q.l, (i * q.l) / n + 0.05), 4.8, 6.65, FRAME, 0.2);
    if (q.l > 20) { q.face(q.l * 0.42, q.l * 0.42 + 5, 0, 4.7, FRAME, 0.09); for (let i = 0; i < 4; i++) q.face(q.l * 0.42 + 0.1 + i * 1.22, q.l * 0.42 + 1.18 + i * 1.22, 0.1, 4.6, HALL, 0.13); }
  }
  // Between the halls and the sedum on the car park: a pale upper part, the head of a stair, and a low strip of pale sheet along the turbine hall
  s.box(-54.6, -31.9, -57.9, -53.1, 6.9, 12.9, SHED, SHED); s.box(-59.3, -54.6, -56.6, -53.1, 6.9, 23, BRICK, TAR); s.box(-81.6, -59.3, -54.7, -53.1, 6.9, 7.8, LEDGE, LEDGE);
  // The yard round the big chimney, behind a wall of rusted steel
  for (const i of [0, 1, 3, 4]) {
    const a = COURT[i], b = COURT[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.4)), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, P = (t, o, y) => [a[0] + du * t - dv * o, a[1] + dv * t + du * o, y];
    s.quad(P(0, 0, -1.2), P(l, 0, -1.2), P(l, 0, 3.7), P(0, 0, 3.7), RUST); s.quad(P(l, 0.2, -1.2), P(0, 0.2, -1.2), P(0, 0.2, 3.7), P(l, 0.2, 3.7), RUST); s.quad(P(0, 0, 3.7), P(l, 0, 3.7), P(l, 0.2, 3.7), P(0, 0.2, 3.7), RUST_SEAM);
    for (let j = 1; j < n; j++) s.quad(P((j * l) / n - 0.03, -0.02, -1.2), P((j * l) / n + 0.03, -0.02, -1.2), P((j * l) / n + 0.03, -0.02, 3.7), P((j * l) / n - 0.03, -0.02, 3.7), RUST_SEAM);
  }
}
// In the road data Stora Badhusgatan touches the drum, so the wall stops at the drum on both sides instead of passing in front of it.
const COURT = [[-32.6, -64.4], [-25, -61.6], [-20, -59.1], [-12.9, -56.9], [-8.6, -54.6], [-3.6, -52.1], [-8, -40.2], [-32.9, -40.2]];
const LODGE = [[-8.2, -51.9], [-2.6, -51.9], [-0.9, -50.1], [-0.9, -41.4], [-7.9, -41.2]]; // the small house at the corner
const PARK = [[-83.1, -53.1], [-84.8, -60.8], [-84.6, -63.9], [-83.2, -68], [-80.8, -71], [-78.3, -72.9], [-74.9, -74.2], [-71.7, -74.7], [-58.7, -71.9], [-35, -66], [-33.8, -65.3], [-32.6, -63.9], [-32.2, -58.2], [-31.8, -53.1]]; // as on the map

/** Hot water boilers of about 1970 in fawn sheet, with everything that stands on their roof. */
function hotBoilers(s) {
  const p = [[-40.9, 0], [-40.9, -19.4], [-48, -19.4], [-48, -38.9], [-20, -39], [-0.7, -40.2], [0, -32.2], [0, 0]];
  const w = hall(s, p, 1, [[-40.2, ROOF, 0, ROOF]], { wall: FAWN, ribs: FAWN_RIB, step: 1.1, roof: TAR }), river = w[7], end = w[6], corner = w[5];
  for (const q of [river, end, corner]) q.face(0, q.l, -1, 0.9, BASE, 0.1);
  for (const y of [3.6, 6.8, 10, 13]) { row(river, y, y + 1.1, 3.4, 2.4, PANE, 3, 20); row(river, y, y + 1.1, 3, 2, PANE, 33, 36.4); row(end, y, y + 1.1, 3, 2, PANE, 27, 30.4); }
  for (const t of [4, 9.5]) for (const y of [4.5, 8]) end.face(t, t + 1.1, y, y + 1.1, PANE);
  end.face(14, 16, 0, 2.6, DOOR, 0.14); end.face(22, 23.2, 0, 2.3, DOOR, 0.14);
  s.box(-47.6, -30, -38.7, -26.5, ROOF - 0.5, 25, BLUE, TAR); s.box(-29.8, -22.4, -38.8, -30, ROOF - 0.5, 22, FAWN, TAR);
  s.box(-40, -28, -17, -6.5, ROOF - 0.5, 21, FAWN, TAR); s.prism(LODGE, -1.2, 5, GREY, TAR);
  for (const [u, v] of [[-10.4, -36], [-4.7, -35.2]]) {
    for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.125) * TAU; s.beam([u + 1.5 * Math.cos(a), v + 1.5 * Math.sin(a), ROOF], [u + 1.5 * Math.cos(a), v + 1.5 * Math.sin(a), ROOF + 1.2], 0.1, 0.1, STEEL, 4); }
    s.beam([u, v, ROOF + 1], [u, v, ROOF + 3.4], 1.9, 1.9, GREY, 16, true); s.beam([u, v, ROOF + 3.4], [u, v, ROOF + 4.1], 1.9, 1.45, GREY, 16, true); s.beam([u, v, ROOF + 4.1], [u, v, ROOF + 4.5], 1.45, 0.4, GREY, 16, true);
    s.railing(circle(u, v, 0.7, 6), ROOF + 4.4, 1, STEEL, 2);
  }
  for (const [u, v] of [[-24, -8], [-12, -8], [-18, -24], [-6, -18]]) s.box(u - 1.2, u + 1.2, v - 0.8, v + 0.8, ROOF - 0.5, ROOF + 1.3, GREY);
  // Four flues, one above the other, leave the cone towards the river and part over the roof.
  const u = U, v = V;
  pipe(s, [[u, v + 2, 29.6], [u, -28, 29.6], [u, -10, 20.5], [u, -7, ROOF - 0.3]], 1.05);
  pipe(s, [[u, v + 2, 26.8], [u, -30, 26.8], [-6, -28, 25.5], [-6, -27.5, ROOF - 0.3]], 1.05);
  pipe(s, [[u, v + 2, 24.2], [u, -27, 24.2], [-34, -22, 23.6], [-37, -21, ROOF - 0.3]], 1.05);
  pipe(s, [[u, v + 2, 21.6], [u, -33, 21.6], [u, -31, ROOF - 0.3]], 1.05);
  for (const x of [-1.5, 1.5]) for (const y of [-40.6, -36]) s.beam([u + x, y, y < -40 ? 0 : ROOF], [u + x, y, 31], 0.12, 0.12, STEEL, 4);
  for (const y of [20.4, 23, 25.6, 28.4, 31]) { for (const x of [-1.5, 1.5]) s.beam([u + x, -40.6, y], [u + x, -36, y], 0.08, 0.08, STEEL, 4); for (const q of [-40.6, -36]) s.beam([u - 1.5, q, y], [u + 1.5, q, y], 0.08, 0.08, STEEL, 4); }
}
const U = -18.6, V = -51; // axis of the tall chimney: the middle of its outline in the map data

const heatPlant = (tips) => (s, ring, ground, extra) => {
  if (!ring) return;
  s.finish([TEAL, TEAL_DEEP, PALE, PALE_DEEP, SHAFT, HIGH, STRAKE, BLUE, WAVE, PANEL_SEAM, FAWN, FAWN_RIB, GREY, GREY_RIB, SHED, LEDGE, BAY, FRAME, RING], 0.68); s.finish([TAR, DECK, RUST, RUST_SEAM], 0.9);
  s.finish([PIPE, STEEL], 0.5, true); s.photo([BRICK], 'brick-yellow'); s.photo([BASE, CONCRETE], 'concrete');
  s.at(E0, N0, TURN);
  const c = Math.cos(TURN), d = Math.sin(TURN);
  hotBoilers(s); boilerHouse(s); turbineHall(s); streetSide(s); tallChimney(s, U, V, tips);
  return [ring, extra[0]?.ring, ...[LODGE, COURT].map((r) => r.map(([u, v]) => [E0 + u * c - v * d, N0 + u * d + v * c]))].filter(Boolean);
};
export const heatPlantModel = (tips) => ({ name: 'Rosenlundsverket', e: -729, n: -481, build: heatPlant(tips), extra: [[-697, -471], [-693, -457.3]] });
