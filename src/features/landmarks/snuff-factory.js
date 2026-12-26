// The factory of 1981 beside Pagoden, between Gullbergs Strandgata and Trollhättegatan: silver corrugated sheet hung over brown brick, on both long sides
// cut along a slanting line, a rounded stair tower of glass with a steel flue beside it, round windows one above the other, and towards the river a low
// canteen under a wide tiled roof round a court. Colours, windows and fronts from the photos in the city's study of Gullbergsvass (2022), outlines and heights
// from the base map, the roof from the air photo of 2025. The front to the west is not in the photos: only that the slanting line returns there.
// Local frame: x along the quay to the north-east, z away from the river, zero at the corner towards Pagoden.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, edges, rect } from './facade.js';
import { flatRoof, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 'smooth'), UP = [0, 1, 0];
const BRICK = paint('#75665b', 'brick'), FOOT = paint('#9b8468', 0), SHEET = paint('#b9bfc0', 'copper'), TRIM = flat('#8d9496'), RIB = flat('#a3aaac'), FRAME = flat('#d3d8da'), WHITE = flat('#e6e8e8');
const TILE = paint('#86503f', 'tile'), RED = paint('#9c5c47', 'copper'), FELT = paint('#4b5155', 'roofing'), WOOD = paint('#3a302b', 'lap'), POST = flat('#2c2624'), GUTTER = flat('#b4b5b1'), PIPE = flat('#b7bbbb'), GATE = flat('#8b929b');
const SOFFIT = flat('#51443c'), DOME = flat('#b4bdc1'), DARK = flat('#34383a'), GREY = paint('#7f8688', 'copper'), SOLAR = paint('#1f3047', 'pane'), GRAVEL = paint('#8d8a82', 'roofing');
const H = (sea) => sea - 2.3; // the base map counts from the sea, the model from the street
const W = 85.4, Z1 = 66.6, STEP = 24.8, TOP = H(19.2), HIGH = H(20.9), LOW = H(11.8), C62 = 62.2; // C62: where the red roof between the two meets the low one
const TOWER = [[4.9, 0], [4.9, -4.65], [9.6, -4.65], [10.2, -4.4], [10.7, -3.9], [11.1, -3.3], [12, -1.25], [12.4, -0.65], [13.2, -0.1], [14.2, 0]];

/** Sheet hung over the wall: a face between two edges [t, y0, y1], a dark drip along its foot and a rib every 0.6 m. */
function sheet(f, w, a, b, d = 0.07) {
  const at = (t, k) => a[k] + ((b[k] - a[k]) * (t - a[0])) / (b[0] - a[0]);
  f.quad(SHEET, w.P(a[0], a[1], d), w.P(b[0], b[1], d), w.P(b[0], b[2], d), w.P(a[0], a[2], d), w.N);
  rod(f, w.P(a[0], a[1], d), w.P(b[0], b[1], d), 0.05, TRIM);
  for (let t = Math.ceil(a[0] / 0.6) * 0.6; t < b[0]; t += 0.6) w.quad(RIB, t - 0.045, t + 0.045, at(t, 1), at(t, 2), d + 0.03);
}
/** A window set nearly flush, with a pale frame and a blind box over the glass. */
function pane(w, t0, t1, y0, y1, { n = 1, box = 0.3, d = 0.13, frame = FRAME } = {}) {
  w.box(frame, t0 - 0.09, t1 + 0.09, y0 - 0.09, y1 + 0.09, 0, d);
  w.pane(t0, t1, y0, y1 - box, { d: d + 0.03, depth: 0.015, n, rails: [y0 + (y1 - box - y0) * 0.5], frame, bar: 0.07, lit: 0.45, blinds: 0.12 });
}
/** A round window that bulges out of the wall. */
function dome(f, w, t, y, r = 0.58) {
  const m = 14, at = (i, k, d) => { const a = (i / m) * Math.PI * 2; return w.P(t + Math.cos(a) * r * k, y + Math.sin(a) * r * k, d); };
  const rings = [[1.16, 0.02], [1.12, 0.12], [0.96, 0.16], [0.72, 0.34], [0.38, 0.45]];
  for (let i = 0; i < m; i++) {
    const a = ((i + 0.5) / m) * Math.PI * 2, out = [w.A[0] * Math.cos(a), Math.sin(a), w.A[2] * Math.cos(a)];
    for (let k = 0; k + 1 < rings.length; k++) {
      const [r0, d0] = rings[k], [r1, d1] = rings[k + 1], tip = k < 1 ? 0.2 : 0.5 + k * 0.4;
      (f.fine ?? f).quad(k < 2 ? DARK : DOME, at(i, r0, d0), at(i + 1, r0, d0), at(i + 1, r1, d1), at(i, r1, d1), out.map((v, j) => v + w.N[j] * tip));
    }
    (f.fine ?? f).tri(DOME, at(i, 0.38, 0.45), at(i + 1, 0.38, 0.45), w.P(t, y, 0.48), w.N);
  }
}

/** The long side to Trollhättegatan: t runs from the river. */
function east(f, wall) {
  const w = wall([W, 0], [W, Z1], [1, 0], 1301), L = Z1, A = [22, 4.3], B = [28.5, 15], C = [57, 4.1]; // foot of the upright edge, the peak, the foot of the slanting line
  w.quad(BRICK, 0, L, 0.9, 15); w.quad(FOOT, 0, L, -1.5, 0.9, 0.03);
  sheet(f, w, [0, A[1], TOP], [A[0], A[1], TOP]); sheet(f, w, [A[0], B[1], TOP], [B[0], B[1], TOP]); sheet(f, w, [B[0], B[1], TOP], [C[0], C[1], TOP]); sheet(f, w, [C[0], C[1], TOP], [L, C[1], TOP]);
  rod(f, w.P(A[0], 0.4, 0.14), w.P(A[0], TOP, 0.14), 0.06, FRAME);
  for (const y of [4.1, 6.9, 9.7, 12.5]) dome(f, w, 23.7, y);
  w.box(GATE, 26, 29, 0.25, 4.1, 0, 0.1); for (const y of [1.2, 2.15, 3.1]) w.quad(TRIM, 26, 29, y, y + 0.04, 0.12);
  w.pane(23, 24.6, 0.3, 1.7, { d: 0.08, depth: 0.02, n: 3, frame: FRAME });
  for (let i = 0; i < 6; i++) { pane(w, 30.9 + i * 4, 32.9 + i * 4, 2.25, 3.95); if (i) w.box(WHITE, 30.8 + i * 4, 33 + i * 4, 0.05, 0.75, 0, 0.08); }
  for (let i = 0; i < 4; i++) pane(w, 30.9 + i * 4, 32.7 + i * 4, 6.35, 8.15);
  pane(w, 41.4, 45.6, 11, 13.1, { n: 2, d: 0.2 }); for (const t of [51.6, 58.6]) pane(w, t, t + 4.4, 7.1, 9.3, { n: 2, d: 0.2 }); pane(w, 58.6, 63, 11, 13.1, { n: 2, d: 0.2 });
  for (const t of [2.6, 9, 15.4]) for (const y of [7.2, 11]) pane(w, t, t + 4.2, y, y + 1.9, { n: 3, d: 0.2 });
  for (const t of [3, 9.5, 16]) pane(w, t, t + 2.4, 2.25, 3.95, { n: 2 });
}

/** The side to the west: t runs from the river. South of the high part a sheet roof leads down to the low one. */
function west(f, wall) {
  const w = wall([0, 0], [0, 72.4], [-1, 0], 1302), A = 30.35, B = 54.2, C = C62, up = 9.3;
  w.quad(BRICK, 0, B, 0.9, 13.2); w.quad(BRICK, B, 72.4, 0.9, LOW); w.quad(FOOT, 0, 72.4, -1.5, 0.9, 0.03);
  f.tri(BRICK, w.P(B, LOW, 0), w.P(C, LOW, 0), w.P(B, H(16.5), 0), w.N);
  sheet(f, w, [0, up, TOP], [13, up, TOP]); sheet(f, w, [13, 13.2, TOP], [18, 13.2, TOP]); sheet(f, w, [18, 13.2, TOP], [A, 9.1, TOP]); sheet(f, w, [A, 9.1, HIGH], [45, 4.3, HIGH]); sheet(f, w, [45, 4.3, HIGH], [B, 4.3, HIGH]);
  pane(w, 0.35, 1.9, 7.9, 10.1, { n: 2, box: 0, frame: POST, d: 0.2 }); pane(w, 0.35, 1.9, 1.7, 3.6, { n: 2, box: 0, frame: POST });
  for (const t of [4.4, 8.8]) pane(w, t, t + 2.9, 11.6, 13.4, { n: 2, d: 0.2 });
  for (let i = 0; i < 11; i++) pane(w, 4.6 + i * 4.3, 6.8 + i * 4.3, 2.25, 3.95);
  for (let i = 0; i < 6; i++) pane(w, 4.6 + i * 4.3, 6.6 + i * 4.3, 6.35, 8.05);
  for (const [t, y] of [[37, 10], [45.6, 10], [37, 14], [45.6, 14]]) pane(w, t, t + 4.4, y, y + 2, { n: 2, d: 0.2 });
  for (let i = 0; i < 4; i++) pane(w, 55.4 + i * 4.3, 57.6 + i * 4.3, 5.6, 7.1);
  w.box(GATE, 63, 66.4, 0.2, 4, 0, 0.1);
}

/** The river front over the low house: brick fields with cut corners in the sheet, and bays under red roofs between them. */
function north(p, f, wall) {
  const w = wall([0, 0], [W, 0], [0, -1], 1303), up = 9.3;
  w.quad(BRICK, 0, W, 0.9, up); w.quad(FOOT, 0, W, -1.5, 0.9, 0.03);
  sheet(f, w, [0, up, TOP], [4.9, up, TOP]); sheet(f, w, [14.2, up, TOP], [STEP, up, TOP]); sheet(f, w, [STEP, 7, TOP], [W, 7, TOP]);
  for (const y of [9.9, 12.9]) pane(w, 14.8, 21.6, y, y + 1.7, { n: 4, box: 0, d: 0.2 });
  for (const [a, b] of [[34.6, 42.9], [49.5, 60.8], [67.5, 79.5]]) {
    const y = 13.9, c = 1.1, d = 0.16;
    w.quad(BRICK, a, b, 6.4, y - c, d); f.quad(BRICK, w.P(a, y - c, d), w.P(b, y - c, d), w.P(b - c, y, d), w.P(a + c, y, d), w.N);
    for (const [s, e] of [[[a, 6.4], [a, y - c]], [[a, y - c], [a + c, y]], [[a + c, y], [b - c, y]], [[b - c, y], [b, y - c]], [[b, y - c], [b, 6.4]]]) rod(f, w.P(...s, d), w.P(...e, d), 0.08, DARK);
    const n = Math.round((b - a - 2.4) / 1.1);
    for (const q of [7.3, 11]) pane(w, a + 1.2, b - 1.2, q, q + 1.7, { n, box: 0.35, d: 0.26, frame: WHITE });
  }
  for (const [a, b] of [[44, 48.4], [62, 66.2]]) pane(w, a, b, 11.2, 12.7, { n: 2, box: 0, d: 0.2 });
  for (const [a, b, out, y0, y1, foot] of [[25.4, 33.9, 4.4, 12.6, 10, 7.4], [43.2, 49.2, 4.3, H(10.4), H(8.8), 4.3], [61.1, 67.1, 4.4, H(10.1), H(8.6), 4.3]]) {
    const ring = rect(a + 0.5, b - 0.5, -out + 0.7, 0), roof = [[a, y1, -out], [b, y1, -out], [b, y0, 0], [a, y0, 0]];
    p.prism(ring, foot, foot + 0.9, BRICK, BRICK);
    edges(ring).forEach((e, i) => { if (i === 2) return; const v = onWall(f, e, 0, 1310 + i + a); v.pane(0, e.len, foot + 0.9, y1 - 0.15, { depth: 0.02, n: Math.round(e.len / 1), rails: [y1 - 0.75], frame: POST, bar: 0.12, lit: 0.5, blinds: 0 }); });
    f.quad(TILE, ...roof, [0, 1, -0.4]); f.quad(POST, ...roof.map(([x, y, z]) => [x, y - 0.2, z]), [0, -1, 0.4]); f.quad(POST, [a, y1 - 0.2, -out], [b, y1 - 0.2, -out], [b, y1, -out], [a, y1, -out], [0, 0, -1]);
    for (const x of [a + 0.5, b - 0.5]) f.tri(SHEET, [x, y1 - 0.2, 0], [x, y1 - 0.2, -out + 0.7], [x, y0 - 0.1, 0], [x < (a + b) / 2 ? -1 : 1, 0, 0]);
  }
  // A pointed bay of glass near the corner: a pyramid lying against the wall
  const tip = w.P(2.3, 13.1, 1.15), rim = [[2.3, 15], [3.45, 13], [2.3, 11.1], [1.15, 13]].map(([t, y]) => w.P(t, y, 0.08));
  rim.forEach((a, i) => { const b = rim[(i + 1) % 4], n = [(a[0] + b[0]) / 2 - tip[0], (a[1] + b[1]) / 2 - tip[1], -0.8]; f.tri(i > 1 ? UNLIT : SHEET, a, b, tip, n); rod(f, a, tip, 0.035, FRAME); rod(f, a, b, 0.035, FRAME); });
}

/** The stair tower: sheet that swings out of the wall, and seven lights of glass from the street to the top floor. */
function stair(p, f) {
  const top = TOP + 0.7, y0 = 1.3, y1 = 15.1;
  TOWER.slice(1).forEach((b, i) => {
    const a = TOWER[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], w = onWall(f, { a, b, n, len }, 0, 1320 + i), glass = i >= 1 && i <= 5;
    if (!glass) { w.quad(SHEET, 0, len, -1.5, top); for (let t = 0.3; t < len; t += 0.6) w.quad(RIB, t - 0.045, t + 0.045, 0, top, 0.03); return; }
    w.quad(BRICK, 0, len, -1.5, y0); w.quad(SHEET, 0, len, y1, top);
    const rails = []; for (let y = y0 + 1.15, k = 0; y < y1 - 0.3; k++, y += k % 3 === 2 ? 0.75 : 1.55) rails.push(y);
    w.pane(0, len, y0, y1, { depth: 0.02, n: i === 1 ? 5 : 1, rails, frame: FRAME, bar: 0.09, lit: 0, blinds: 0 });
  });
  p.prism(TOWER, top - 0.1, top, TRIM, FELT); f.band(TOWER, top - 0.1, top + 0.08, 0.08, TRIM);
  p.cyl(0.42, 0.42, TOP + 1.9, 14, PIPE, 4.1, (TOP + 1.9) / 2, -0.62); for (const y of [4.4, 8.8, 13.2, TOP + 0.9]) p.cyl(0.46, 0.46, 0.1, 14, TRIM, 4.1, y, -0.62);
}

/** The low house: brick to the sills, bands of dark windows, boards, and a tiled roof that reaches far out. */
function canteen(p, f) {
  const e = 3.5, r = 8.1, zN = -31.2, zM = -22.45, zS = -13.7, xW = 14.3, xM = 24.1, xE = 33.9, x1 = 75.2, xH = 66.5, T = (n, ...q) => f.quad(TILE, ...q, n);
  T([0, 1, -0.5], [xW, e, zN], [x1, e, zN], [xH, r, zM], [xM, r, zM]); T([0, 1, 0.5], [x1, e, zS], [xE, e, zS], [xM, r, zM], [xH, r, zM]); f.tri(TILE, [x1, e, zN], [x1, e, zS], [xH, r, zM], [0.5, 1, 0]);
  T([-0.5, 1, 0], [xW, e, zN], [xM, r, zM], [xM, r, 0], [xW, e, 0]); T([0.5, 1, 0], [xE, e, zS], [xE, e, 0], [xM, r, 0], [xM, r, zM]);
  for (const [a, b] of [[[xM, r, zM], [xH, r, zM]], [[xM, r, zM], [xM, r, 0]], [[xW, e, zN], [xM, r, zM]], [[x1, e, zN], [xH, r, zM]], [[x1, e, zS], [xH, r, zM]]]) rod(f, a, b, 0.12, TILE);
  const X = [73.8, 87], E = H(8.7), R = E + 3.1, m = 80.4, zE = -23.2, zH = -16.7; // the higher part in the east
  T([-0.5, 1, 0], [X[0], E, zE], [m, R, zH], [m, R, 0], [X[0], E, 0]); T([0.5, 1, 0], [X[1], E, zE], [m, R, zH], [m, R, 0], [X[1], E, 0]); f.tri(TILE, [X[0], E, zE], [X[1], E, zE], [m, R, zH], [0, 1, -0.5]);
  const low = [[xW, 0], [xW, zN], [x1, zN], [x1, zS], [xE, zS], [xE, 0]], tall = [[X[0], 0], [X[0], zE], [X[1], zE], [X[1], 0]];
  const inLow = [[15.9, 0], [15.9, -29.6], [73.8, -29.6], [73.8, -15.2], [32.4, -15.2], [32.4, 0]], inTall = [[75, 0], [75, -21.8], [W, -21.8], [W, 0]];
  for (const [roof, house, y] of [[low, inLow, e], [tall, inTall, E]]) {
    p.prism(roof, y - 0.14, y - 0.02, SOFFIT, SOFFIT); f.band(roof, y - 0.22, y + 0.06, 0.05, GUTTER);
    edges(house).slice(0, -1).forEach((v, i) => {
      const w = onWall(f, v, 0, 1330 + i + Math.round(y)), n = Math.max(1, Math.round(v.len / 3.6)), s = v.len / n, sill = i === 1 && y === e ? 1.1 : 0.7;
      w.quad(BRICK, 0, v.len, -1.5, sill); w.quad(WOOD, 0, v.len, 3, y);
      for (let k = 0; k < n; k++) {
        if (k % 5 === 4) { w.quad(BRICK, k * s, (k + 1) * s, sill, 3); continue; }
        w.pane(k * s, (k + 1) * s, sill, 3, { depth: 0.06, n: 4, rails: [2.35], frame: POST, bar: 0.1, lit: 0.55, blinds: 0.1 });
      }
      for (let k = 0; k <= n; k++) w.box(POST, Math.max(0, k * s - 0.11), Math.min(v.len, k * s + 0.11), 0, y - 0.1, 0, 0.1);
      if (y > 5) { w.pane(1, v.len - 1, 3.9, 5.5, { d: 0.05, depth: 0.02, n: Math.round(v.len / 1.2), frame: POST, bar: 0.1, lit: 0.4, blinds: 0.1 }); }
    });
  }
  p.box(0.9, 0.9, 0.9, DARK, 21, 7.3, -8); p.box(0.7, 0.7, 0.7, DARK, 20.4, 6.9, -14.5);
  p.prism(rect(11.5, 14.3, -19.8, -12.1), 2.9, 3.1, GREY, GREY); for (const z of [-19.6, -16, -12.3]) p.box(0.12, 2.9, 0.12, POST, 11.65, 1.45, z);
  const at = (i, k) => { const x = xE + ((X[0] - xE) * i) / 10, z = (zS * k) / 4; return [x, p.ground(x, z) + 0.06, z]; }; // the court follows the ground
  for (let i = 0; i < 10; i++) for (let k = 0; k < 4; k++) f.quad(GRAVEL, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), UP);
}

/** The loading side in the south: sheet roofs in red, one of them full of solar panels, and two sheds. */
function yard(p, f, wall) {
  const s = wall([STEP, Z1], [W, Z1], [0, 1], 1340);
  sheet(f, s, [18.5, H(11.1), TOP], [W - STEP, H(11.1), TOP]); sheet(f, s, [0, LOW, TOP], [18.5, LOW, TOP]);
  wall([STEP, 54.2], [STEP, Z1], [-1, 0], 1351).quad(SHEET, 0, Z1 - 54.2, LOW - 0.4, TOP);
  wall([13.6, 72.4], [43.4, 72.4], [0, 1], 1352).quad(TRIM, 0, 29.8, 9, LOW); wall([43.4, Z1], [43.4, 72.4], [1, 0], 1353).quad(BRICK, 0, 72.4 - Z1, 3, LOW); // above the two lean-to roofs
  const lean = (x0, x1, z0, z1, a, b, hex) => {
    f.quad(hex, [x0, a, z0], [x1, a, z0], [x1, b, z1], [x0, b, z1], [0, 1, 0.5]); const w = wall([x0, z1], [x1, z1], [0, 1], 1341 + x0);
    w.quad(BRICK, 0, x1 - x0, -1.5, b); w.box(TRIM, 0, x1 - x0, b - 0.2, b + 0.02, 0, 0.15);
    for (const [x, n] of [[x0, -1], [x1, 1]]) { f.quad(BRICK, [x, -1.5, z0], [x, -1.5, z1], [x, b, z1], [x, b, z0], [n, 0, 0]); f.tri(SHEET, [x, b, z0], [x, b, z1], [x, a, z0], [n, 0, 0]); }
    const n = Math.floor((x1 - x0) / 6); for (let i = 0; i < n; i++) { const t = ((x1 - x0) / n) * (i + 0.5); w.box(GATE, t - 1.7, t + 1.7, 0.1, 3.9, 0, 0.08); w.quad(DARK, t - 1.95, t + 1.95, 3.9, 4.2, 0.1); }
    return (x, z) => a + ((b - a) * (z - z0)) / (z1 - z0);
  };
  lean(43.4, W, Z1, 73.8, H(11.1), H(6.9), RED);
  const y = lean(13.6, 43.8, 72.4, 79.7, H(11.4), H(7.3), RED);
  for (let i = 0; i < 16; i++) for (let k = 0; k < 4; k++) { const x = 15.2 + i * 1.72, z = 72.95 + k * 1.6; f.quad(SOLAR, [x, y(x, z) + 0.13, z], [x + 1.64, y(x, z) + 0.13, z], [x + 1.64, y(x, z + 1.52) + 0.13, z + 1.52], [x, y(x, z + 1.52) + 0.13, z + 1.52], [0, 1, 0.5]); }
  p.prism(rect(0, 13.6, 72.4, 80.5), -1.5, H(13.8), BRICK, FELT); f.band(rect(0, 13.6, 72.4, 80.5), H(13.8) - 0.3, H(13.8) + 0.05, 0.08, TRIM);
  p.prism(rect(67.8, 77, 74.5, 90.6), -1.5, H(9.4), GREY, GREY); p.prism(rect(78.8, 84.9, 73.8, 89.7), -1.5, H(4.6), DARK, FELT);
  const shed = wall([67.8, 90.6], [77, 90.6], [0, 1], 1349); shed.box(GATE, 2.4, 6.8, 0, 4.4, 0, 0.08);
}

/** Flat roofs of felt on three levels, with the plant that stands on them. */
function roofs(p, f) {
  const opt = { up: 0.35, coping: TRIM, busy: 0, deck: FELT }, box = (x0, x1, z0, z1, y, h, hex, top = FELT) => { p.prism(rect(x0, x1, z0, z1), y, y + h, hex, top); f.band(rect(x0, x1, z0, z1), y + h - 0.12, y + h + 0.06, 0.1, TRIM); };
  flatRoof(p, f, rect(0, STEP, 0, 30.35), TOP, opt); flatRoof(p, f, rect(STEP, W, 0, Z1), TOP, opt); flatRoof(p, f, rect(0, STEP, 30.35, 54.2), HIGH, opt);
  for (const e of edges(rect(0, STEP, 30.35, 54.2)).slice(0, 3)) onWall(f, e, 0, 1350).quad(SHEET, 0, e.len, LOW, HIGH);
  f.quad(RED, [0, H(16.5), 54.2], [STEP, H(16.5), 54.2], [STEP, LOW, C62], [0, LOW, C62], [0, 1, 0.5]);
  for (let i = 0; i < 6; i++) p.box(2, 0.12, 1.1, flat('#c98a86'), 3 + i * 3.7, (H(16.5) + LOW) / 2 + 0.12, 58.2);
  flatRoof(p, f, rect(0, 43.4, C62, 72.4), LOW, opt); p.prism(rect(STEP, 43.4, 54.2, C62), LOW - 0.4, LOW - 0.3, FELT, FELT);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) { p.box(1.5, 1.5, 1.7, PIPE, 4.2 + k * 1.9, LOW + 0.5, 63.8 + i * 2.7); p.cyl(0.55, 0.55, 0.12, 10, DARK, 4.2 + k * 1.9, LOW + 1.3, 63.8 + i * 2.7); }
  box(9.6, 26.8, 6.6, 24.6, TOP - 0.35, 2.6, SHEET);
  for (const [x0, x1, z0, z1] of [[28.4, 42.8, 5, 11.1], [29.7, 42.4, 30.4, 34.3], [64.8, 86 - 1.2, 44.4, 49.7], [71.4, 79.2, 26, 32.8]]) box(x0, x1, z0, z1, TOP - 0.35, 2.3, GREY);
  for (const [x0, x1, z0, z1] of [[45.8, 63.3, 4.7, 7.2], [30.4, 45.6, 18.1, 23.6], [44.4, 51.8, 30.4, 34], [30, 41.6, 44.3, 48], [63.4, 70.4, 25.8, 31.4]]) {
    box(x0, x1, z0, z1, TOP - 0.1, 1.6, PIPE, PIPE);
    for (let x = x0 + 1.2; x < x1 - 0.8; x += 2.1) p.cyl(0.62, 0.62, 0.22, 12, DARK, x, TOP + 1.6, (z0 + z1) / 2);
  }
  for (const [x, z] of [[33, 1.6], [58, 20], [75, 12], [52, 41], [60, 57], [80, 60], [38, 57], [5, 4], [16, 3]]) { p.box(1.5, 0.5, 1.5, PIPE, x, TOP - 0.1, z); p.cyl(0.4, 0.4, 0.5, 10, TRIM, x, TOP + 0.35, z); }
  for (const [x, z] of [[6, 36], [6, 43], [13, 47], [18, 36], [20, 45]]) { p.box(3, 0.45, 1.1, TRIM, x, HIGH - 0.15, z); p.box(2.8, 0.06, 0.9, UNLIT, x, HIGH + 0.1, z); }
  for (const [x, z] of [[47.5, 55], [50, 57.5], [55, 35], [57, 37]]) p.cyl(0.35, 0.35, 2.4, 10, PIPE, x, TOP + 0.9, z);
}

function build(p, f) {
  const wall = (a, b, n, seed) => onWall(f, { a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }, 0, seed);
  for (const [x, z, y] of [[0, 0, 9.3], [W, 0, 4.3], [W, Z1, 4.1]]) p.box(0.2, TOP - y, 0.2, TRIM, x, (TOP + y) / 2, z); // where the sheets of two walls meet
  east(f, wall); west(f, wall); north(p, f, wall); stair(p, f); canteen(p, f); yard(p, f, wall); roofs(p, f);
}

export default [
  { name: 'Snuff factory on Trollhättegatan', at: [527, -956], origin: [477.4, -955.3], heading: 34.5, fine: true, solids: [-19.6, -16, -12.3].map((z) => rect(11.55, 11.75, z - 0.1, z + 0.1)), build },
];
