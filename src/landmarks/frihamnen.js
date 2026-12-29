// Frihamnen: the church of 2023 with its crown of slanted bars, the port's three old warehouses (Magasin D, E and 113), the banana
// shed on the pier with two temporary pavilions, and a sheet-clad shed on the west quay.
// Outlines from the map data; shapes, colours and window rows read off drawings and photos listed in docs/reference/frihamnen.md, which
// also says what is measured and what is assumed. Names, signs and murals are left out.
// Drawn with the sculptor of landmarks-river.js. Heights are above the lowest ground under each house.
import { hall } from './gotaverken.js';
import { win } from './klippan-quay.js';

const BOARD = ['#cfc0a6', '#c7b799', '#d6c9b1'], ALU = '#dfe2e2', JOINT = '#a9adae', BAR = '#9c958b', BRONZE = '#6a6159', DARK = '#2f3538', CUT = '#949ca0';
const WHITE = '#dcddda', OXIDE = '#66382e', RAIL = '#55302a', OCHRE = '#a08a66', YELLOW = '#978063', CONCRETE = '#c9c6bd', SHEET = '#b9c2c6', GATE = '#d3ab6d', TAR = '#4c4e50', FELT = '#6f7374';
const CREAM = '#ddd2ae', CREAM_RIB = '#cfc49f', STUCCO = '#dcd2b6', PIER = '#d2c7a8', PLINTH = '#8d8f8c', MAROON = '#561f20', BLACK = '#2c2f31', PVC = '#e6e7e4', PVC_ROOF = '#c4c9cb', STEEL = '#7b8286', LIGHT_ROOF = '#8d908e';
const FOYER = { hex: '#566a70', g: 1, lit: 0.75 }, STRIP = { hex: '#3b4a55', g: 1, lit: 0.3 }, STUDIO = { hex: '#55605f', g: 0.9, lit: 0.45 }, DUSTY = { hex: '#8b8d86', g: 0.55, lit: 0.12 }, LAMP = { hex: '#f3efe2', g: 0.05, lit: 1.2 };
const paint = (s) => {
  s.detailsFirst = true;
  s.photo(BOARD, 'wood-panel'); s.photo([OCHRE, YELLOW], 'brick-red'); s.photo([WHITE, STUCCO, PIER], 'plaster-rough'); s.photo([CONCRETE, PLINTH], 'concrete');
  s.finish([ALU, SHEET, PVC], 0.45); s.finish([BAR, BRONZE, JOINT, STEEL, DARK], 0.5); s.finish([OXIDE, RAIL, MAROON, GATE, CREAM, CREAM_RIB], 0.7); s.finish([TAR, FELT, BLACK, LIGHT_ROOF, PVC_ROOF], 0.85);
};

/** Frame with u from a to b and v to its left; gives back how to bring points of the frame to the map. */
function frame(s, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, d = (b[1] - a[1]) / l;
  s.at(...a, Math.atan2(d, c));
  return { l, to: ([x, y]) => [(x - a[0]) * c + (y - a[1]) * d, (y - a[1]) * c - (x - a[0]) * d], out: (p) => p.map(([u, v]) => [a[0] + u * c - v * d, a[1] + u * d + v * c]) };
}
/** Flat wall from a to b, seen from its right: `at(t, y, out)` and `face` as the walls of `hall` have them. */
function side(s, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, d = (b[1] - a[1]) / l, at = (t, y, o = 0) => [a[0] + c * t + d * o, a[1] + d * t - c * o, y];
  return { l, at, face: (t0, t1, y0, y1, k, o = 0.09) => s.quad(at(t0, y0, o), at(t1, y0, o), at(t1, y1, o), at(t0, y1, o), k), poly: (p, k, o) => s.poly(p.map(([t, y]) => at(t, y, o)), k) };
}
/** Corner of the ring that lies furthest in the direction (e, n), and the wall that starts there (the ring runs counter-clockwise). */
const from = (ring, e, n) => { const i = ring.reduce((m, p, j) => (p[0] * e + p[1] * n > ring[m][0] * e + ring[m][1] * n ? j : m), 0); return [ring[i], ring[(i + 1) % ring.length]]; };
const band = (n, a, b, fn) => { for (let i = 0; i < n; i++) fn(a + ((i + 0.5) * (b - a)) / n, i); };

// ---- The church --------------------------------------------------------------------------------------------------------------------
const TOP = 31.6, BASE = 2.8, FLOORS = [TOP, TOP - 5, TOP - 9, TOP - 12.9]; // roof edge, glass storey, joints between the crown's floors
/** Depth of the crown under the roof edge, along a side from left to right in metres (north-west elevation). */
const HEM = [[0, 17.3], [4, 18.2], [8, 18.9], [10, 19.3], [14, 19.9], [18, 20], [24, 19.5], [28, 19.1], [32, 18.6], [39.5, 17.7]];
const hem = (t) => { const i = Math.max(1, HEM.findIndex(([x]) => x >= t)), [a, b] = [HEM[i - 1], HEM[i]]; return TOP - a[1] - ((b[1] - a[1]) * Math.min(Math.max(t - a[0], 0), b[0] - a[0])) / (b[0] - a[0]); };
const LEAN = 1.41, PITCH = 39.5 / 19;

function church(s, ring) {
  if (!ring) return;
  paint(s);
  const p = ring; s.at(0, 0, 0);
  s.cap(p, TOP - 0.3, FELT);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], w = side(s, a, b); if (w.l < 5) return;
    const k = w.l / 39.5, [ox, oy] = [(b[1] - a[1]) / w.l, (a[0] - b[0]) / w.l], nw = ox < 0 && oy > 0, se = ox > 0 && oy < 0;
    // Glass storey between posts, a little back from the boards
    const n = Math.round(w.l / 3.3);
    for (let j = 0; j < n; j++) { const t = (j * w.l) / n; w.face(t, t + w.l / n, -1.2, BASE, FOYER, -0.35); w.face(t - 0.05, t + 0.05, -1.2, BASE, DARK, -0.3); }
    w.face(0, w.l, -1.2, 0.12, DARK, -0.28); s.quad(w.at(0, BASE, 0), w.at(w.l, BASE, 0), w.at(w.l, BASE, -0.4), w.at(0, BASE, -0.4), DARK, true);
    if (nw || !se) { const c = nw ? 24.5 : 12; w.face(c - 2.6, c + 2.6, 0.1, 2.3, DARK, -0.26); for (let j = -2; j < 2; j++) w.face(c + j * 1.25 + 0.06, c + j * 1.25 + 1.19, 0.2, 2.2, FOYER, -0.22); }
    if (!nw && !se) s.poly([w.at(8, 2.7, 1.9), w.at(20, 2.7, 1.9), w.at(20, 2.7, 0), w.at(8, 2.7, 0)], DARK), s.poly([w.at(8, 2.5, 0), w.at(20, 2.5, 0), w.at(20, 2.5, 1.9), w.at(8, 2.5, 1.9)], BOARD[0]), s.quad(w.at(8, 2.5, 1.9), w.at(20, 2.5, 1.9), w.at(20, 2.7, 1.9), w.at(8, 2.7, 1.9), DARK), s.quad(w.at(8, 2.5, 0), w.at(8, 2.5, 1.9), w.at(8, 2.7, 1.9), w.at(8, 2.7, 0), DARK), s.quad(w.at(20, 2.5, 1.9), w.at(20, 2.5, 0), w.at(20, 2.7, 0), w.at(20, 2.7, 1.9), DARK);
    // Boards of three tones in courses, laid like bricks
    for (let y = BASE, r = 0; y < TOP - 17.2; y += 0.5, r++) for (let t = -(r % 3) * 2.4, j = 0; t < w.l; t += 7.2, j++) w.face(Math.max(t, 0), Math.min(t + 7.2, w.l), y, y + 0.5, BOARD[(r * 5 + j * 3 + (r >> 2)) % 3], 0);
    if (nw) for (const [t0, t1, y0, y1] of [[27.7, 28.35, 5.8, 9.7], [26.85, 29.2, 8.5, 9.1]]) w.face(t0, t1, y0, y1, CUT, 0.03);
    // Crown: white panels, a strip of window in each, its lower edge stepping along the curve
    for (let m = 0; m < 19; m++) {
      const t0 = m * PITCH * k, t1 = t0 + PITCH * k, low = hem((m + 0.5) * PITCH), wide = 0.9 + 0.3 * Math.abs(Math.sin(m * 2.3 + i)), c = t0 + PITCH * k * 0.62;
      w.face(t0, t1, low, TOP, ALU, 0.14); s.quad(w.at(t0, low, 0), w.at(t1, low, 0), w.at(t1, low, 0.14), w.at(t0, low, 0.14), JOINT, true);
      const next = hem((m + 1.5) * PITCH), prev = hem((m - 0.5) * PITCH); // cheeks of the steps
      if (next > low) s.quad(w.at(t1, low, 0.14), w.at(t1, low, 0), w.at(t1, next, 0), w.at(t1, next, 0.14), JOINT); if (prev > low && m) s.quad(w.at(t0, low, 0), w.at(t0, low, 0.14), w.at(t0, prev, 0.14), w.at(t0, prev, 0), JOINT);
      FLOORS.forEach((y1, f) => {
        const y0 = (FLOORS[f + 1] ?? low + 0.1) + 0.05, h = y1 - y0; if (se && !f) return;
        w.face(c - wide / 2, c + wide / 2, y0 + h * 0.66, y1 - 0.08, BRONZE, 0.17); w.face(c - wide / 2, c + wide / 2, y0, y0 + h * 0.66, STRIP, 0.17);
      });
    }
    if (se) for (let j = 0; j < 6; j++) w.face(1.1 + j * 6.4 * k, 6.5 + j * 6.4 * k, TOP - 4.8, TOP - 0.4, STRIP, 0.17); // wide glass on the top floor
    for (const y of FLOORS.slice(1)) w.face(0, w.l, y - 0.02, y + 0.03, JOINT, 0.18);
    s.quad(w.at(0, TOP, 0.14), w.at(w.l, TOP, 0.14), w.at(w.l, TOP, -0.4), w.at(0, TOP, -0.4), ALU); s.quad(w.at(w.l, TOP - 0.35, -0.4), w.at(0, TOP - 0.35, -0.4), w.at(0, TOP, -0.4), w.at(w.l, TOP, -0.4), ALU);
    // Slanted bars, standing out from the wall and past its corners
    for (let q = -7; q < 19; q++) {
      const T = (q * PITCH + 0.2) * k, line = (t) => TOP + 0.35 - (t - T) * LEAN, t0 = Math.max(T, -0.45); let t1 = t0;
      while (t1 < w.l + 0.45 && line(t1) > hem(Math.max(0, Math.min(t1 / k, 39.5))) - 0.45) t1 += 0.1;
      if (t1 - t0 < 0.4) continue;
      const O = 0.5, I = 0.2, e = 0.21, P = (t, up, o) => w.at(t, line(t) + up * e * 1.73, o), F = [P(t0, -1, O), P(t1, -1, O), P(t1, 1, O), P(t0, 1, O)], B = [P(t0, -1, I), P(t1, -1, I), P(t1, 1, I), P(t0, 1, I)];
      s.quad(...F, BAR); for (let j = 0; j < 4; j++) { const z = (j + 1) % 4; s.quad(B[j], B[z], F[z], F[j], BAR); }
    }
  });
  const [c0, c1] = [p.reduce((m, q) => m + q[0] / p.length, 0), p.reduce((m, q) => m + q[1] / p.length, 0)];
  s.at(c0, c1, Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0])); s.box(-3.2, 3.2, -3.2, 3.2, TOP - 0.4, TOP + 1, ALU, STRIP);
  for (const [u, v, a, b, h] of [[-12, 8, 3, 1.5, 1.2], [11, -9, 2.4, 2, 1]]) s.box(u - a, u + a, v - b, v + b, TOP - 0.4, TOP - 0.3 + h, STEEL, FELT);
  return [ring];
}

// ---- Magasin E ---------------------------------------------------------------------------------------------------------------------
/** Wide window of red-brown steel: `lights` wide and one bar across. */
function studio(w, t, y, W, H, lights = 5, k = STUDIO) {
  win(w, t, y, W, H, { k, frame: OXIDE, lights, sill: null });
  if (H > 1) w.face(t - W / 2, t + W / 2, y + H * 0.62, y + H * 0.62 + 0.06, OXIDE, 0.11);
}
/** Way in for goods: two sheet doors folded back on the wall, a window door between them. */
function hatch(w, t, y, H, k = OXIDE) {
  w.face(t - 0.85, t + 0.85, y, y + H, DARK, 0.05); w.face(t - 0.7, t + 0.7, y + 0.1, y + H - 0.1, STUDIO, 0.08); w.face(t - 0.04, t + 0.04, y, y + H, k, 0.1);
  for (const d of [-1, 1]) { const a = t + d * 1.6 - 0.72, b = a + 1.44; w.face(a, b, y, y + H, k, 0.12); for (const q of [0.08, 0.5, 0.92]) w.face(a, b, y + H * q - 0.05, y + H * q + 0.05, RAIL, 0.14); }
}
const LOW = 5.9, FLAT = 13.9, HIGH = 15.6;

function magasinE(s, ring) {
  if (!ring) return;
  paint(s);
  // u along the side to the basin from south-west to north-east, v inland
  const [a, b] = from(ring, 0.2, -1), f = frame(s, a, b), L = f.l, W = Math.max(...ring.map((p) => f.to(p)[1])), D = W - 9, B = L - 6.2, M = L / 19;
  s.box(0, L, 0, W - 3.6, -1.2, LOW, OCHRE, TAR);
  s.box(0, B, 0, D, LOW, HIGH, WHITE, FELT); s.box(0, B, D, W, LOW, FLAT, WHITE, FELT); s.box(B, L, 0, W, LOW, HIGH, WHITE, FELT);
  const south = side(s, [0, 0], [L, 0]), east = side(s, [L, 0], [L, W]), north = side(s, [L, W], [0, W]), west = side(s, [0, W], [0, 0]), brick = side(s, [L, W - 3.6], [0, W - 3.6]);
  // Eaves
  for (const [w, t0, t1, y] of [[south, 0, L, HIGH], [east, 0, W, HIGH], [north, 0, 6.2, HIGH], [north, 6.2, L, FLAT], [west, 0, 9, FLAT], [west, 9, W, HIGH]]) { w.face(t0, t1, y - 0.28, y + 0.08, CONCRETE, 0.22); s.quad(w.at(t0, y + 0.08, 0.22), w.at(t1, y + 0.08, 0.22), w.at(t1, y + 0.08, -0.3), w.at(t0, y + 0.08, -0.3), CONCRETE); s.quad(w.at(t1, y - 0.28, 0.22), w.at(t0, y - 0.28, 0.22), w.at(t0, y - 0.28, 0), w.at(t1, y - 0.28, 0), CONCRETE); }
  // Side to the basin: 19 bays, every fourth with a hatch, upper and lower ones staggered
  const up = [3, 7, 11, 15], down = [1, 5, 9, 13, 17]; // counted from the south-west
  band(19, 0, L, (t, i) => {
    if (up.includes(i)) {
      hatch(south, t, 10.75, 2.8); studio(south, t, 13.75, 1.3, 0.85, 2);
      s.box(t - 6, t + 6, -1.6, 0, 10.42, 10.6, CONCRETE); s.railing([[t - 5.95, 0], [t - 5.95, -1.55], [t + 5.95, -1.55], [t + 5.95, 0]], 10.6, 1.1, RAIL, 1.5, true);
      for (const d of [-3.4, 3.4]) s.beam([t + d, -1.4, 10.45], [t + d, 0, 9.5], 0.09, 0.09, CONCRETE, 4);
    } else { studio(south, t, 13.1, 4.9, 1.45); if (i > 1) win(south, t, 11.3, 4.9, 0.5, { k: STRIP, frame: STEEL, lights: 4, sill: null }); }
    if (down.includes(i)) { hatch(south, t, 6.35, 3); s.box(t - 0.2, t + 0.2, -0.75, 0, 9.75, 9.95, STEEL); } else studio(south, t, 8.4, 4.9, 1.5);
    if (i) for (const w of [south]) s.beam(w.at((i * L) / 19, LOW + 0.4, 0.09), w.at((i * L) / 19, HIGH - 0.3, 0.09), 0.05, 0.05, CONCRETE, 4);
  });
  // Lower building in front of it, with a terrace on its roof
  const X = 3.4, far = L - 3, shop = side(s, [0, -X], [far, -X]);
  s.box(0, far, -X, 0, -1.2, LOW, WHITE, FELT); s.box(-2.4, far, -X - 0.9, 0, LOW, LOW + 0.28, CONCRETE, TAR);
  s.railing([[-2.3, 0], [-2.3, -X - 0.8], [far - 0.1, -X - 0.8], [far - 0.1, 0]], LOW + 0.28, 1.1, RAIL, 1.5, true);
  shop.face(0.4, 3.2 * M, 0.1, LOW - 0.3, STEEL, 0.05); band(8, 0.5, 3.2 * M, (t) => { for (const [y, h] of [[0.3, 2.5], [2.95, 2.5]]) shop.face(t - 1.15, t + 1.15, y, y + h, FOYER, 0.09); });
  band(14, 3.6 * M, 3.6 * M + 14 * 6.1, (t, i) => { win(shop, t, 0.35, 5, 3.05, { k: i % 5 === 2 ? DUSTY : FOYER, frame: STEEL, lights: 3, sill: null }); win(shop, t, 4.35, 4.6, 0.75, { k: STRIP, frame: STEEL, lights: 3, sill: null }); s.beam(shop.at(t - 3.05, 0, 0.1), shop.at(t - 3.05, LOW, 0.1), 0.06, 0.06, CONCRETE, 4); });
  shop.face(0, far, -1.2, 0.3, PLINTH, 0.04);
  for (let u = 9; u < far; u += 18) { s.box(u - 0.2, u + 0.2, -X - 0.75, -X - 0.35, LOW - 0.12, LOW, LAMP); s.lamp(u, -X - 0.55, 5.75, 0, -1); }
  // North-east end: three bays, the last one open below
  east.face(0, 18.6, -1.2, LOW, WHITE, 0.02);
  [4.9, 14.1, 23.1].forEach((t, i) => { studio(east, t, 11, 5.4, 1.75, 6); studio(east, t, 7.95, 5.4, 1.35, 6); win(east, t, 6.85, 5.4, 0.55, { k: STRIP, frame: STEEL, lights: 4, sill: null }); if (i < 2) studio(east, t, 3.5, 5.4, 1.5, 6); });
  studio(east, 14.1, 13.8, 3.2, 0.85, 3); studio(east, 4.9, 0.3, 4, 2.3, 4); hatch(east, 14.1, 0.05, 2.7, STEEL); s.box(L, L + 0.6, 13.8, 14.4, 3.3, 3.4, STEEL); s.lamp(L + 0.5, 14.1, 3.25, 1, 0);
  // Land side: 21 bays over a passage behind posts, yellow brick within
  const N = 21, Q = L / N;
  band(N, 0, L, (t, i) => {
    studio(north, t, 7.8, 4.9, 1.6); studio(north, t, 11.2, 4.9, 1.65); if (!i) studio(north, t, 14.2, 4.9, 0.85);
    if (i) s.beam(north.at(t - Q / 2, LOW, 0.08), north.at(t - Q / 2, FLAT - 0.3, 0.08), 0.06, 0.06, CONCRETE, 4);
    if (i % 3 === 1) hatch(brick, t, 0.05, 2.8, MAROON); else if (i % 3 === 2) brick.face(t - 0.6, t + 0.6, 0.05, 2.3, MAROON, 0.06);
    if (i % 4 !== 2) studio(brick, t, 3.6, i % 3 ? 4.4 : 1.9, 1.55, i % 3 ? 5 : 2);
    if (i % 2) { s.box(L - t - 0.6, L - t + 0.6, W - 1.9, W - 1.7, LOW - 0.1, LOW - 0.01, LAMP); s.lamp(L - t, W - 1.8, LOW - 0.15, 0, 1); }
  });
  const posts = [];
  for (let i = 0; i <= N; i++) { const u = Math.min(Math.max(i * Q, 0.35), L - 0.35), q = [[u - 0.3, W - 0.65], [u + 0.3, W - 0.65], [u + 0.3, W - 0.05], [u - 0.3, W - 0.05]]; s.prism(q, -1.2, LOW, WHITE, WHITE); posts.push(q); }
  brick.face(0, L, -1.2, 0.35, PLINTH, 0.04);
  // South-west end, not seen in any photo: windows like those of the other end
  west.face(3.6, W, -1.2, LOW, WHITE, 0.02); for (const t of [5, 14.1, 23.1]) { studio(west, t, 11, 5.4, 1.75, 6); studio(west, t, 7.95, 5.4, 1.35, 6); }
  // Plant and aerials on the roof
  for (const [u, v, l, w, h] of [[L - 10, 7, 4, 2, 0.9], [L - 22, 12, 2.4, 1.6, 0.7], [70, 9, 3, 1.8, 1.4], [50, 11, 4.5, 2, 1.2], [20, 8, 3, 2, 1], [86, W - 5, 1.6, 1.6, 2.6], [40, W - 5, 1.2, 1.2, 2.4]]) s.box(u - l, u + l, v - w, v + w, FLAT, HIGH + h, v > D ? CONCRETE : TAR, STEEL);
  for (const [u, v, h] of [[L - 7, 12, 6.5], [L - 9, 9, 4.8], [L - 12, 14, 4], [90, 6, 3], [38, 6, 3.4]]) { s.beam([u, v, HIGH - 0.2], [u, v, HIGH + h], 0.09, 0.05, STEEL, 5); if (h > 4) for (const d of [-1, 1]) s.box(u + d * 0.35 - 0.12, u + d * 0.35 + 0.12, v - 0.1, v + 0.1, HIGH + h - 2, HIGH + h - 0.2, PVC); }
  return [f.out([[0, -X], [far, -X], [far, 0], [L, 0], [L, W - 3.6], [0, W - 3.6]]), ...posts.map(f.out)];
}

// ---- Magasin 113 -------------------------------------------------------------------------------------------------------------------
function magasin113(s, ring) {
  if (!ring) return;
  paint(s);
  // u along the quay from north to south, v away from the water
  const H = 14.4, [a, b] = from(ring, -0.35, 1), f = frame(s, a, b), L = f.l, W = Math.max(...ring.map((p) => f.to(p)[1]));
  s.box(0, L, 0, W, -1.2, H, YELLOW, FELT);
  const quay = side(s, [0, 0], [L, 0]), south = side(s, [L, 0], [L, W]), land = side(s, [L, W], [0, W]), north = side(s, [0, W], [0, 0]);
  for (const w of [quay, south, land, north]) {
    // Pale concrete along the roof and the corners
    w.face(-0.16, w.l + 0.16, H - 0.75, H + 0.1, CONCRETE, 0.16); s.quad(w.at(0, H + 0.1, 0.16), w.at(w.l, H + 0.1, 0.16), w.at(w.l, H + 0.1, -0.4), w.at(0, H + 0.1, -0.4), CONCRETE); s.quad(w.at(w.l, H - 0.75, 0.16), w.at(0, H - 0.75, 0.16), w.at(0, H - 0.75, 0), w.at(w.l, H - 0.75, 0), CONCRETE);
    for (const t of [0, w.l - 0.65]) w.face(t, t + 0.65, -1.2, H - 0.75, CONCRETE, 0.1);
    w.face(0.65, w.l - 0.65, -1.2, 0.3, PLINTH, 0.08);
  }
  const gates = [18.5, 50.2, 74.6, 107.3], high = [28.4, 60.5, 97.1], low = [8.9, 40.2, 84.8, 117.3], ROWS = [[2.8, gates, 4.4, 22, 118], [7.2, low, 3.4, 9, 114], [11.5, high, 3.4, 15, 118]];
  const pane = (w, t, y) => win(w, t, y, 3.35, 1.2, { k: DUSTY, frame: STEEL, lights: 4, sill: CONCRETE });
  for (const [y, skip, near, t0, t1] of ROWS) for (let t = t0; t < t1; t += 3.95) { if (!skip.some((g) => Math.abs(g - t) < near)) pane(quay, t, y); if (y > 5 || Math.abs((t % 24) - 12) > 5) pane(land, L - t, y); }
  for (const w of [quay, land]) for (const t of [3.6, w.l - 3.6]) for (const y of [7.6, 11.4]) win(w, t, y, 1, 1, { k: DUSTY, frame: STEEL, lights: 1, sill: null });
  const gate = (w, t) => { w.face(t - 2.45, t + 2.45, 0, 4.55, CONCRETE, 0.1); w.face(t - 2.1, t + 2.1, 0, 4.2, GATE, 0.13); for (let y = 0.6; y < 4.1; y += 0.6) w.face(t - 2.1, t + 2.1, y, y + 0.04, YELLOW, 0.15); };
  for (const t of gates) gate(quay, t); for (const t of [12, 36, 60, 84, 108]) gate(land, L - t);
  // Loading doors of pale sheet over concrete balconies with splayed ends
  const balcony = (t, y) => {
    quay.face(t - 2.2, t + 2.2, y, y + 3, SHEET, 0.12); for (let q = -1.8; q < 2; q += 0.45) quay.face(t + q, t + q + 0.05, y, y + 3, STEEL, 0.14);
    s.prism([[t - 4.2, 0], [t - 4.2, -2.3], [t + 4.2, -2.3], [t + 4.2, 0]], y - 0.3, y - 0.06, CONCRETE, CONCRETE, CONCRETE);
    for (const d of [-2, 2]) for (const e of [-0.18, 0.18]) s.poly(e > 0 ? [[t + d + e, 0, y - 1.15], [t + d + e, -2, y - 0.6], [t + d + e, -2, y - 0.3], [t + d + e, 0, y - 0.3]].reverse() : [[t + d + e, 0, y - 1.15], [t + d + e, -2, y - 0.6], [t + d + e, -2, y - 0.3], [t + d + e, 0, y - 0.3]], CONCRETE);
    for (const d of [-2, 2]) s.quad([t + d - 0.18, -2, y - 0.6], [t + d + 0.18, -2, y - 0.6], [t + d + 0.18, -2, y - 0.3], [t + d - 0.18, -2, y - 0.3], CONCRETE), s.quad([t + d + 0.18, -2, y - 0.6], [t + d - 0.18, -2, y - 0.6], [t + d - 0.18, 0, y - 1.15], [t + d + 0.18, 0, y - 1.15], CONCRETE);
    const foot = [[t - 4.2, 0], [t - 4.2, -2.3], [t + 4.2, -2.3], [t + 4.2, 0]], rim = [[t - 5.1, 0], [t - 5.1, -2.9], [t + 5.1, -2.9], [t + 5.1, 0]];
    for (let j = 0; j < 3; j++) { const n = j === 1 ? 14 : 4, P = (r, q) => [r[j][0] + (r[j + 1][0] - r[j][0]) * q, r[j][1] + (r[j + 1][1] - r[j][1]) * q]; for (let q = 0; q <= n; q++) s.beam([...P(foot, q / n), y - 0.06], [...P(rim, q / n), y + 0.95], 0.03, 0.03, CONCRETE, 4); s.beam([...P(rim, 0), y + 0.95], [...P(rim, 1), y + 0.95], 0.05, 0.05, CONCRETE, 4); }
  };
  for (const t of high) balcony(t, 10.1); for (const t of low) balcony(t, 5.75);
  for (const t of [26.3, 42.2, 82.6, 99.2, 115.2]) s.beam(quay.at(t, 0, 0.12), quay.at(t, 5.2, 0.12), 0.07, 0.07, BRONZE, 5);
  // North end: the mural's wall left pale, doors beside each other under a shelf roof
  north.face(W - 13, W - 1, 4.6, H - 1, CONCRETE, 0.05); for (const t of [9, 13]) north.face(t - 1.1, t + 1.1, 0, 2.6, OXIDE, 0.12); north.face(16, 17.4, 0, 2.4, STEEL, 0.12); s.box(-2.4, 0, W - 16, W - 5, 3.2, 3.45, DARK);
  for (const t of [5, 11, 17]) for (const [y] of ROWS.slice(1)) pane(south, t, y); gate(south, W / 2); s.lamp(-1.6, W / 2, 3.1, -1, 0);
  for (const t of [30, 62, 95]) s.lamp(t, -0.5, 4.9, 0, -1);
  // On the roof: a cream house for the lifts at each end, a chimney, low vents
  for (const [u0, u1] of [[5, 19], [109, 121]]) s.box(u0, u1, 9, 18, H, H + 2, CREAM, FELT);
  for (const [u, v] of [[34, 8], [58, 14], [80, 9]]) s.box(u - 0.6, u + 0.6, v - 0.6, v + 0.6, H, H + 1, CONCRETE, TAR);
  const masts = [16, 63, 112].map((u) => mast(s, u, W + 9));
  return [ring, ...masts.map(f.out)];
}
/** Tall harbour mast with a ring of floodlights. */
function mast(s, u, v, h = 27) {
  s.beam([u, v, -1], [u, v, h], 0.32, 0.16, STEEL, 8); s.beam([u, v, h - 0.5], [u, v, h - 0.2], 1.3, 1.3, STEEL, 8, true);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, [c, d] = [Math.cos(a), Math.sin(a)]; s.beam([u + c * 0.9, v + d * 0.9, h - 0.35], [u + c * 1.9, v + d * 1.9, h - 0.35], 0.06, 0.06, STEEL, 4); s.box(u + c * 2 - 0.3, u + c * 2 + 0.3, v + d * 2 - 0.3, v + d * 2 + 0.3, h - 0.6, h - 0.35, STEEL); s.quad([u + c * 2 - 0.24, v + d * 2 + 0.24, h - 0.62], [u + c * 2 + 0.24, v + d * 2 + 0.24, h - 0.62], [u + c * 2 + 0.24, v + d * 2 - 0.24, h - 0.62], [u + c * 2 - 0.24, v + d * 2 - 0.24, h - 0.62], LAMP); }
  for (const d of [-1, 1]) s.lamp(u + d * 2, v, h - 0.7, d, 0, true);
  return [[u - 0.4, v - 0.4], [u + 0.4, v - 0.4], [u + 0.4, v + 0.4], [u - 0.4, v + 0.4]];
}

// ---- Low sheds ---------------------------------------------------------------------------------------------------------------------
/** Magasin D: three gables side by side towards the open ground in the south-east, dark red doors. On the grey roofs the south-western half of
 *  each stands higher over most of its length, with a wall along the ridge: `STEPS`, the ends of the three walls in the aerial photo of 2025. */
const STEPS = [[[-327, 1068], [-354, 1091]], [[-313, 1083], [-343, 1110]], [[-299, 1099], [-333, 1128]]], GREY_ROOF = '#69767d', DARK_ROOF = '#2b3138', BLUE_ROOF = '#4f5c68';
function magasinD(s, ring) {
  if (!ring) return;
  paint(s);
  const [a, b] = from(ring, 0.2, -1), f = frame(s, a, b), G = f.l / 3, EAVES = 3.9, RIDGE = 6.5;
  const w = hall(s, ring.map(f.to), 0, [0, 1, 2].flatMap((i) => [[i * G, EAVES, (i + 0.5) * G, RIDGE], [(i + 0.5) * G, RIDGE, (i + 1) * G, EAVES]]), { wall: STUCCO, roof: GREY_ROOF });
  for (const ends of STEPS) step(s, ends.map(f.to), f.to([-299, 1099])[0] > f.to([-327, 1068])[0] ? 1 : -1, G, EAVES, RIDGE);
  for (const q of w) {
    const n = Math.max(1, Math.round(q.l / 5.4)), d = q.l / n, front = Math.abs(q.at(0, 0)[1]) < 1 && Math.abs(q.at(q.l, 0)[1]) < 1;
    q.face(0, q.l, -1.2, 0.35, PLINTH, 0.05); q.face(0, q.l, 3.35, 3.5, PIER, 0.07);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) * d; q.face(i * d - (i ? 0.17 : 0), i * d + 0.17, 0, 3.4, PIER, 0.08);
      const kind = front ? [0, 1, 0, 1, 2, 1][i % 6] : [0, 1, 3, 0, 3, 1][i % 6];
      if (kind === 1) { q.face(t - 1.35, t + 1.35, 0.02, 2.75, MAROON, 0.1); q.face(t - 0.03, t + 0.03, 0.02, 2.75, BLACK, 0.12); } else if (kind === 2) { q.face(t - 2.4, t + 2.4, 0.02, 3.4, MAROON, 0.1); for (const e of [-1.2, 0, 1.2]) q.face(t + e - 0.03, t + e + 0.03, 0.02, 3.4, BLACK, 0.12); } else if (kind === 3) win(q, t, 1.7, 3.4, 1.1, { k: STUDIO, frame: OXIDE, lights: 4, sill: PIER });
    }
    if (front) for (let i = 0; i < 3; i++) { const t = (i + 0.5) * G; win(q, t, 4.3, 2.6, 0.8, { k: STUDIO, frame: OXIDE, lights: 3, sill: null }); s.lamp(t, -0.4, 3.9, 0, -1); }
  }
  return [ring];
}

/** The higher half of one of those roofs, its wall towards `side` along u. How high the wall is (2 m) comes from its shadow. */
function step(s, [[u0, v0], [u1, v1]], side, G, EAVES, RIDGE) {
  const u = (Math.floor((u0 + u1) / 2 / G) + 0.5) * G, low = u - side * (G / 2 - 0.3), [a, b] = v0 < v1 ? [v0, v1] : [v1, v0], top = RIDGE + 2, foot = EAVES + 0.12;
  s.quad([u, a, top], [u, b, top], [low, b, foot], [low, a, foot], GREY_ROOF, true);
  s.quad([u, a, RIDGE - 0.1], [u, b, RIDGE - 0.1], [u, b, top], [u, a, top], STUCCO, true);
  s.quad([u + side * 0.05, a + 0.6, RIDGE + 0.5], [u + side * 0.05, b - 0.6, RIDGE + 0.5], [u + side * 0.05, b - 0.6, top - 0.35], [u + side * 0.05, a + 0.6, top - 0.35], STUDIO, true);
  for (const v of [a, b]) s.quad([low, v, foot - 0.2], [u, v, RIDGE - 0.1], [u, v, top], [low, v, foot], GREY_ROOF, true);
}

/** What the aerial photo shows on the shed on the west quay: felt almost black north of `line`, with white roof lights in two rows. */
const WEST_QUAY = {
  line: [-515, 808],
  lights: [[-501.5, 867], [-504, 860], [-506.5, 853], [-508.5, 846], [-511, 839], [-513.5, 832], [-494.5, 857], [-497, 850], [-499.5, 843], [-502, 836], [-504, 829], [-506.5, 822], [-509, 815]],
};

/** Long shed with one low gable roof: sheet over a grey plinth, gates of grey sheet along the sides and in the ends. */
const shed = ({ eaves, ridge, roof, plinth = 1.7, gate = 4.6, every = 20, dark }) => (s, ring) => {
  if (!ring) return;
  paint(s);
  const i = ring.reduce((m, p, j) => { const l = (k) => Math.hypot(ring[(k + 1) % ring.length][0] - ring[k][0], ring[(k + 1) % ring.length][1] - ring[k][1]); return l(j) > l(m) ? j : m; }, 0);
  const f = frame(s, ring[i], ring[(i + 1) % ring.length]), W = Math.max(...ring.map((p) => f.to(p)[1])), L = f.l;
  const walls = hall(s, [[0, 0], [L, 0], [L, W], [0, W]], 1, [[0, eaves, W / 2, ridge], [W / 2, ridge, W, eaves]], { wall: CREAM, ribs: CREAM_RIB, step: 1.5, roof });
  for (const q of walls) {
    q.face(0, q.l, -1.2, plinth, PLINTH, 0.07);
    const long = q.l > L - 1, n = long ? Math.round(q.l / every) : 1;
    band(n, 0, q.l, (t, j) => {
      const r = long ? 2.1 : 2.6; q.face(t - r - 0.25, t + r + 0.25, 0, gate + 0.25, CREAM, 0.1); q.face(t - r, t + r, 0, gate, SHEET, 0.13);
      for (let y = 0.65; y < gate - 0.2; y += 0.65) q.face(t - r, t + r, y, y + 0.05, STEEL, 0.15);
      if (long && j % 2) { q.face(t + 4, t + 5.1, 0, 2.2, DARK, 0.12); } if (long && j < n - 1) q.face(t + every / 2 - 0.06, t + every / 2 + 0.06, 0, eaves - 0.3, STEEL, 0.13);
    });
    if (!long) { win(q, q.l / 2, ridge - 2.4, 1.1, 0.9, { k: DARK, frame: STEEL, lights: 1, sill: null }); const p = q.at(q.l / 2, 0, 0.6), c = q.at(q.l / 2, 0, 1.6); s.lamp(p[0], p[1], gate + 0.6, c[0] - p[0], c[1] - p[1]); }
  }
  if (dark) {
    const cut = f.to(dark.line)[0], end = f.to(dark.lights[0])[0] > cut ? L + 0.3 : -0.3, on = (v) => eaves + ((W / 2 - Math.abs(v - W / 2)) * (ridge - eaves)) / (W / 2);
    for (const v of [-0.3, W + 0.3]) s.quad([cut, v, on(v) + 0.07], [end, v, on(v) + 0.07], [end, W / 2, ridge + 0.07], [cut, W / 2, ridge + 0.07], DARK_ROOF, true);
    for (const [u, v] of dark.lights.map(f.to)) s.quad([u - 1.5, v - 0.5, on(v - 0.5) + 0.15], [u + 1.5, v - 0.5, on(v - 0.5) + 0.15], [u + 1.5, v + 0.5, on(v + 0.5) + 0.15], [u - 1.5, v + 0.5, on(v + 0.5) + 0.15], PVC, true);
  }
  // Seams of the roofing felt and a row of vents along the ridge
  for (let u = 6; u < L; u += 6) for (const [v, y] of [[0, eaves], [W, eaves]]) s.quad([u - 0.06, v, y + 0.1], [u + 0.06, v, y + 0.1], [u + 0.06, W / 2, ridge + 0.04], [u - 0.06, W / 2, ridge + 0.04], STEEL, true);
  for (let u = 10; u < L - 5; u += 15) s.box(u - 0.5, u + 0.5, W / 2 - 0.5, W / 2 + 0.5, ridge - 0.3, ridge + 0.8, STEEL, DARK);
  return [ring];
};

/** Temporary event hall: white cloth over arched frames, glass towards the river in the south-east, a deck before it. */
function pavilion(s, ring) {
  if (!ring) return;
  paint(s);
  const [a, b] = from(ring, -0.3, -1), f = frame(s, a, b), L = f.l, W = Math.max(...ring.map((p) => f.to(p)[1])), E = 3.5, R = 6.6, n = 9;
  const arch = [0, 0.18, 0.36, 0.5, 0.64, 0.82, 1].map((q) => [q * W, E + (R - E) * (1 - Math.abs(2 * q - 1) ** 1.7)]);
  for (let j = 1; j < arch.length; j++) { const [v0, y0] = arch[j - 1], [v1, y1] = arch[j]; s.quad([0, v0, y0], [L, v0, y0], [L, v1, y1], [0, v1, y1], PVC_ROOF); for (let i = 0; i <= n; i++) { const u = Math.min(Math.max((i * L) / n, 0.08), L - 0.08); s.quad([u - 0.08, v0, y0 + 0.06], [u + 0.08, v0, y0 + 0.06], [u + 0.08, v1, y1 + 0.06], [u - 0.08, v1, y1 + 0.06], PVC, true); } }
  for (const u of [0, L]) { const p = [[u, 0, -1.2], ...arch.map(([v, y]) => [u, v, y]), [u, W, -1.2]]; s.poly(u ? p.slice().reverse() : p, PVC); }
  const front = side(s, [0, 0], [L, 0]), back = side(s, [L, W], [0, W]), end = side(s, [L, 0], [L, W]);
  front.face(0, L, -1.2, E, PVC, 0); back.face(0, L, -1.2, E, PVC, 0);
  band(18, 0.6, L - 5, (t) => { front.face(t - 1, t + 1, 0.15, 2.9, FOYER, 0.06); }); front.face(0.4, L - 4.9, 2.9, 3.05, STEEL, 0.08); front.face(0.4, L - 4.9, 0, 0.15, STEEL, 0.08);
  hatch(end, W / 2, 0.05, 2.5, PVC_ROOF);
  for (const t of [L * 0.3, L * 0.7]) s.lamp(t, -0.6, 3.1, 0, -1);
  return [ring];
}

/** Outlines that no photo or plan explains, or that are containers: a low box of sheet `h` high instead of a town house. */
const low = (h, wall, rib) => (s, ring) => {
  if (!ring) return;
  paint(s); s.finish([wall, rib], 0.6); s.at(0, 0, 0);
  s.prism(ring, -1.2, h, wall, FELT);
  ring.forEach((a, i) => {
    const w = side(s, a, ring[(i + 1) % ring.length]); w.face(0, w.l, h - 0.18, h + 0.06, STEEL, 0.05); w.face(0, w.l, -1.2, 0.14, DARK, 0.05);
    if (w.l > 1) band(Math.round(w.l / 0.6), 0, w.l, (t) => w.face(t - 0.1, t + 0.1, 0.14, h - 0.18, rib, 0.04));
    if (w.l > 7) for (const t of [w.l * 0.3]) { w.face(t - 0.9, t + 0.9, 0.14, 2.2, STEEL, 0.08); w.face(t - 0.02, t + 0.02, 0.14, 2.2, DARK, 0.1); }
  });
  return [ring];
};

export const FRIHAMNEN = [
  { name: 'Frihamnskyrkan', e: -372, n: 1033, build: church },
  { name: 'Magasin E', e: -338, n: 944, build: magasinE },
  { name: 'Magasin 113', e: -458, n: 985, build: magasin113 },
  { name: 'Magasin D', e: -330, n: 1098, build: magasinD },
  { name: 'Kajskjul 105', e: -225, n: 798, build: shed({ eaves: 6.4, ridge: 11, roof: BLACK }) },
  { name: 'Frihamnen, shed on the west quay', e: -512, n: 811, build: shed({ eaves: 5, ridge: 8.4, roof: BLUE_ROOF, plinth: 1.2, gate: 4, every: 24, dark: WEST_QUAY }) },
  { name: 'Bananpiren, pavilion', e: -314, n: 663, build: pavilion },
  { name: 'Bananpiren, second pavilion', e: -265, n: 706, build: pavilion },
  ...[[-268, 795, '#8a4a3c', '#7b4135'], [-262, 793, '#56707c', '#4b636e'], [-292, 686, '#b3b2a8', '#a5a49a'], [-237, 723, '#b3b2a8', '#a5a49a'], [-491, 889, '#5d7363', '#526657']].map(([e, n, a, b]) => ({ name: 'Frihamnen, containers', e, n, build: low(2.7, a, b) })),
];
