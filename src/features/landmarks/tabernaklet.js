// Tabernaklet, the baptists' church of 1884 on the corner of Storgatan and Götabergsgatan (J. A. Westerberg): cream plaster, a round tower on the corner under a smooth red
// dome, on both streets a gable over a great round-headed window, and along Götabergsgatan a plainer wing with a row of arches.
// Outline: the city's survey. Fronts, storeys and heights: the photo in the congregation's own letterhead (looked at only), measured from the height the map gives. Roofs: the
// city's aerial photo of 2025. Götabergsgatan can be read well in the photo; Storgatan is seen at a flat angle: its bays east of the gable are a guess, like the walls to the yard.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';

const CREAM = paint('#d3c8b2', 'ochre'), TRIM = paint('#ddd4c1', 0), FOOT = paint('#a39c8e', 'granite'), SHEET = paint('#ab5145', 'copper'), LIP = paint('#93443a', 0), RED = paint('#93432f', 0), DOOR = paint('#a5402c', 'wood');
const DARK = paint('#26282a', 0), GOLD = paint('#d8ab45', 'gold'), YARD = paint('#c4b9a4', 'ochre'), LAMP = paint('#7fae9f', 0), LIT = paint('#f0d79a', 'paneLit');

// x along Storgatan to the north-east, z along Götabergsgatan to the south-east, y = 0 at the door in the tower.
const X = 26.7, END = 29.65, BACK = 17.1, WING = 11.6, Z = 24.15; // where the front steps back, the party wall, the yard, the wing's width and end
const CORNER = 4.9, C = 2.45, R = 2.65; // the tower
const TOP = 17.5, CORNICE = 15.75, LOW = 5.35, PEAK = 19.3;
const RING = [[0, CORNER], [CORNER, 0], [X, 0], [X, 0.5], [END, 0.5], [END, BACK], [WING, BACK], [WING, Z], [0, Z]];
const FRONT = 14.2, SIDE = 9.5; // the middle of the two gables
const SIDES = 16, drum = (r) => Array.from({ length: SIDES }, (_, i) => { const a = Math.PI * (1.25 + (2 * i - 1) / SIDES), k = r / Math.cos(Math.PI / SIDES); return [C + k * Math.cos(a), C + k * Math.sin(a)]; });

export default [
  { name: 'Tabernaklet', at: [237, 751], origin: [221.91, 747.74], heading: 37.2, sea: 8.1, door: [-0.5, -0.5], hall: true, open: true, solids: [RING, drum(R)], build },
];

function build(p, f, drop) {
  const foot = -drop - 1.2, [cut, storgatan, step, last, party, yard, court, end, side] = edges(RING);
  f.walls(RING, foot, 0.7, FOOT);
  for (const e of [cut, storgatan, step, last, side]) f.quad(CREAM, [e.a[0], 0.7, e.a[1]], [e.b[0], 0.7, e.b[1]], [e.b[0], TOP, e.b[1]], [e.a[0], TOP, e.a[1]], [e.n[0], 0, e.n[1]]);
  for (const e of [party, yard, court, end]) f.quad(YARD, [e.a[0], 0.7, e.a[1]], [e.b[0], 0.7, e.b[1]], [e.b[0], TOP, e.b[1]], [e.a[0], TOP, e.a[1]], [e.n[0], 0, e.n[1]]);
  roofs(p, f);

  // Distances along the two street walls, measured from the tower
  const north = (x) => [x, 0, 0, -1], west = (z) => [0, z, -1, 0];
  street(f, north, CORNER, X, FRONT, [11.4, 17]); street(f, west, CORNER, 14.4, SIDE, [CORNER, 14.4]);
  const tall = { arch: true, frame: RED, bar: RED, bars: [1, 3], fw: 0.09, out: 0.02, depth: 0.24, lit: 0.6 }, shop = { frame: DARK, bar: DARK, bars: [1, 0], fw: 0.09, out: 0.02, depth: 0.2, lit: 0.6 };
  // Storgatan: tall pairs of arched windows and small arcades above them
  for (const [m, n] of [[8.6, 2], [20, 2], [24.8, 1]]) {
    for (let i = 0; i < n; i++) { const x = m + (i - (n - 1) / 2) * 2; f.window(x, 0, 0, -1, 6.6, 1.25, 4.3, tall); arch(f, north(x), 10.9 - 0.625, 0.78, 0.2); f.block(x, 0, 0, -1, 1.7, 6.35, 6.5, 0.14, TRIM); }
    for (let i = 0; i < 2 * n; i++) f.window(m + (i - n + 0.5) * 0.95, 0, 0, -1, 12.4, 0.55, 2.1, { ...tall, bars: [0, 2], depth: 0.18 });
    f.block(m, 0, 0, -1, n * 1.9 + 0.5, 12.1, 12.26, 0.14, TRIM);
  }
  for (const [x, w] of [[7.6, 1.7], [10, 1.7], [18.4, 2.2], [21.4, 2.2]]) f.window(x, 0, 0, -1, 0.75, w, 3.1, { ...shop, arch: 0.35 });
  f.door(FRONT, 0, 0, -1, 3.9, 2.4, { frame: DARK, glass: DOOR, bar: DOOR, bars: [1, 0], panes: true, fan: true, fw: 0.14, out: 0.04, depth: 0.3, lit: 0.6 });
  f.door(24.8, 0, 0, -1, 3.6, 1.4, { frame: TRIM, glass: DOOR, bar: DOOR, bars: [1, 0], panes: true, fan: true, fw: 0.14, out: 0.06, depth: 0.25, lit: 0.6 });
  for (const y of [1, 6.6, 9.6, 12.8]) f.window((X + END) / 2, 0.5, 0, -1, y, 1, y > 12 ? 1.5 : 2, { ...tall, arch: false, bars: [1, 1] });
  // Götabergsgatan: the wing with its row of arches, small windows above and below them, a shop in the ground floor
  for (const z of [15.4, 17.9, 20.4, 22.9]) {
    f.window(0, z, -1, 0, 9.9, 1.05, 2.9, tall); arch(f, west(z), 12.8 - 0.525, 0.78, 0.2); f.block(0, z, -1, 0, 0.95, 14.85, 14.95, 0.08, TRIM);
    f.window(0, z, -1, 0, 15, 0.95, 1.4, { ...tall, arch: false, bars: [1, 0] }); f.window(0, z, -1, 0, 6, 0.95, 2, { ...tall, arch: false, bars: [1, 1], frame: DARK, bar: DARK });
    f.block(0, z, -1, 0, 1.3, 8.1, 8.32, 0.1, TRIM);
  }
  for (const z of [16.65, 19.15, 21.65]) f.block(0, z, -1, 0, 1.15, 12, 12.18, 0.1, TRIM);
  for (const [y, d] of [[9.55, 0.12], [14.5, 0.14]]) f.block(0, (14.4 + Z) / 2, -1, 0, Z - 14.4, y, y + 0.16, d, TRIM);
  f.door(0, SIDE, -1, 0, 4.15, 2.8, { frame: DARK, glass: DARK, bar: DARK, bars: [3, 0], door: true, panes: true, fan: true, fw: 0.1, out: 0.02, depth: 0.35, lit: 0.6 });
  f.door(0, 15.6, -1, 0, 3.9, 1.05, { frame: DARK, glass: DARK, bar: DARK, bars: [1, 0], door: true, panes: true, fan: true, fw: 0.08, out: 0.02, depth: 0.3, lit: 0.6 });
  for (const [z, w] of [[18.8, 2.9], [22.6, 2]]) f.window(0, z, -1, 0, 1.55, w, 2.4, { ...shop, bars: [2, 0] });

  for (const e of [storgatan, last, side]) { courses(f, e, 1, LOW - 0.3); f.block(...at(e, e.len / 2), ...e.n, e.len, LOW - 0.25, LOW, 0.16, TRIM); f.block(...at(e, e.len / 2), ...e.n, e.len, LOW, LOW + 0.1, 0.26, TRIM); f.block(...at(e, e.len / 2), ...e.n, e.len, 0.55, 0.75, 0.08, TRIM); }
  for (const e of [yard, court, end]) { const n = Math.round(e.len / 3.2); for (const y of [1.6, 6, 9.6, 13.2]) f.row(e, n, y, 1.1, 1.9, { frame: TRIM, bar: RED, bars: [1, 1], fw: 0.1, out: 0.03, depth: 0.14, lit: 0.4 }); f.drain(e, 0.5, foot, TOP - 0.3); }
  tower(p, f, foot);
}

/** Half a ring of plaster round the head of a window: `y` where the arch springs, `r` its radius. */
function arch(f, [x, z, nx, nz], y, r, w, d = 0.12) {
  const P = (q, a, o) => [x + nz * q * Math.cos(a) + nx * o, y + q * Math.sin(a), z - nx * q * Math.cos(a) + nz * o];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10, m = (a + b) / 2, up = [nz * Math.cos(m), Math.sin(m), -nx * Math.cos(m)];
    f.quad(TRIM, P(r, a, d), P(r, b, d), P(r + w, b, d), P(r + w, a, d), [nx, 0, nz]); f.quad(TRIM, P(r + w, a, 0), P(r + w, b, 0), P(r + w, b, d), P(r + w, a, d), up); f.quad(TRIM, P(r, a, 0), P(r, b, 0), P(r, b, d), P(r, a, d), up.map((v) => -v));
  }
}

/** The grooves in the plaster: thin shade lines, broken at the windows. */
function courses(f, e, y0, y1, step = 0.52) {
  const SHADE = paint('#b3a892', 0), holes = f.holes(e);
  for (let y = y0; y < y1; y += step) {
    let parts = [[0.1, e.len - 0.1]];
    for (const [m, w, s, h] of holes) if (y > s - 0.1 && y < s + h + 0.1) parts = parts.flatMap(([a, b]) => (m + w / 2 < a || m - w / 2 > b ? [[a, b]] : [[a, m - w / 2 - 0.1], [m + w / 2 + 0.1, b]]));
    for (const [a, b] of parts) if (b > a + 0.05) f.quad(SHADE, ...[[a, y], [b, y], [b, y + 0.035], [a, y + 0.035]].map(([t, h]) => { const [x, z] = at(e, t, 0.012); return [x, h, z]; }), [e.n[0], 0, e.n[1]]);
  }
}

/** What both streets share, from t0 to t1 along the wall: the gable at `mid` with its two great windows between pilasters at `piers`, the cornice that climbs with it. */
function street(f, wall, t0, t1, mid, piers) {
  const [, , nx, nz] = wall(0), N = [nx, 0, nz], half = 2.7, P = (t, y, d) => { const [x, z] = wall(t); return [x + nx * d, y, z + nz * d]; };
  const frame = { frame: RED, bar: RED, fw: 0.12, out: 0.03, depth: 0.3, lit: 0.8 };
  f.window(...wall(mid), 6.75, 2.9, 3.75, { ...frame, bars: [5, 2] }); f.window(...wall(mid), 11.8, 2.9, 2.45, { ...frame, arch: true, bars: [5, 2] });
  arch(f, wall(mid), 11.8 + 1, 1.75, 0.35, 0.16); arch(f, wall(mid), 11.8 + 1, 2.3, 0.12, 0.08);
  f.block(...wall(mid), 3.5, 6.4, 6.62, 0.2, TRIM); f.block(...wall(mid), 5, 10.95, 11.2, 0.14, TRIM);
  for (const o of [-1, 1]) { f.block(...wall(mid + o * 2.05), 0.75, 10.45, 10.95, 0.22, TRIM); f.block(...wall(mid + o * 2.35), 1.2, 12.35, 12.5, 0.12, TRIM); f.block(...wall(mid + o * 2.05), 0.5, 6.62, 10.45, 0.06, TRIM); }
  for (const t of new Set([t0 + 0.45, piers[0] + 0.45, piers[1] - 0.45, t1 - 0.45])) f.block(...wall(t), 0.8, LOW + 0.1, CORNICE, 0.1, TRIM);
  // Parapet and cornice climb over the gable
  const lift = (t) => Math.max(0, 1 - Math.abs(t - mid) / half) * (PEAK - TOP), line = [t0, mid - half, mid, mid + half, t1];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [line[i], line[i + 1]], [u, v] = [lift(a), lift(b)];
    if (u || v) f.quad(CREAM, P(a, TOP, 0), P(b, TOP, 0), P(b, TOP + v, 0), P(a, TOP + u, 0), N), f.quad(CREAM, P(a, TOP - 0.6, -0.3), P(b, TOP - 0.6, -0.3), P(b, TOP + v, -0.3), P(a, TOP + u, -0.3), [-nx, 0, -nz]);
    for (const [y0, y1, d, hex] of [[CORNICE, CORNICE + 0.18, 0.14, TRIM], [CORNICE + 0.5, CORNICE + 0.72, 0.4, TRIM], [TOP - 0.14, TOP + 0.01, 0.12, LIP]]) {
      f.quad(hex, P(a, y0 + u, d), P(b, y0 + v, d), P(b, y1 + v, d), P(a, y1 + u, d), N);
      f.quad(hex, P(a, y1 + u, d), P(b, y1 + v, d), P(b, y1 + v, -0.3 * (hex === LIP)), P(a, y1 + u, -0.3 * (hex === LIP)), [0, 1, 0]); f.quad(hex, P(a, y0 + u, d), P(b, y0 + v, d), P(b, y0 + v, 0), P(a, y0 + u, 0), [0, -1, 0]);
    }
    const n = Math.round((b - a) / 0.42);
    for (let k = 0; k < n; k++) { const t = a + ((b - a) * (k + 0.5)) / n; f.block(...wall(t), 0.2, CORNICE + 0.18 + lift(t), CORNICE + 0.5 + lift(t), 0.28, TRIM); }
    if (u || v) for (let k = 0; k < 6; k++) { const t = a + ((b - a) * (k + 0.5)) / 6; f.block(...wall(t), 0.2, CORNICE - 0.55 + lift(t) * 0.92, CORNICE - 0.2 + lift(t) * 0.92, 0.08, TRIM); }
  }
  const [x, z] = wall(mid); f.block(x - nx * 0.45, z - nz * 0.45, nx, nz, 0.95, PEAK - 0.7, PEAK + 0.35, 0.6, CREAM); f.block(x - nx * 0.5, z - nz * 0.5, nx, nz, 1.1, PEAK + 0.35, PEAK + 0.45, 0.7, LIP);
}

/** One ridge along Storgatan, hipped behind the tower, small roofs behind the gables, a gentle slope over the wing. */
function roofs(p, f) {
  const y = 16.9, ridge = 20.7, mid = 8.5, hip = 7.2, q = (...c) => f.quad(SHEET, ...c), IN = 0.3;
  q([IN, y, IN], [END, y, IN], [END, ridge, mid], [hip, ridge, mid], [0, 1, -1]); q([IN, y, BACK], [END, y, BACK], [END, ridge, mid], [hip, ridge, mid], [0, 1, 1]);
  f.tri(SHEET, [IN, y, IN], [IN, y, BACK], [hip, ridge, mid], [-1, 1, 0]); f.tri(YARD, [END, y, 0.5], [END, y, BACK], [END, ridge, mid], [1, 0, 0]);
  p.limb([hip, ridge, mid], [END, ridge, mid], 0.1, 0.1, LIP, 5);
  for (const e of edges(RING).slice(1)) { const c = p.grow(RING, -0.3), i = RING.indexOf(e.a), k = (i + 1) % RING.length; f.quad(YARD, [c[i][0], y - 0.3, c[i][1]], [c[k][0], y - 0.3, c[k][1]], [c[k][0], TOP, c[k][1]], [c[i][0], TOP, c[i][1]], [-e.n[0], 0, -e.n[1]]); f.quad(LIP, [e.a[0], TOP, e.a[1]], [e.b[0], TOP, e.b[1]], [c[k][0], TOP, c[k][1]], [c[i][0], TOP, c[i][1]], [0, 1, 0]); }
  q([IN, y, 12.5], [IN, y, Z - IN], [WING - IN, 18.9, Z - IN], [WING - IN, 18.9, 12.5], [-0.2, 1, 0]); f.quad(YARD, [WING - IN, y - 0.3, 12.5], [WING - IN, y - 0.3, BACK], [WING - IN, 18.95, BACK], [WING - IN, 18.95, 12.5], [1, 0, 0]);
  f.quad(YARD, [WING - IN, y - 0.3, BACK], [WING, y - 0.3, BACK], [WING, 18.95, BACK], [WING - IN, 18.95, BACK], [0, 0, -1]);
  f.quad(YARD, [WING, TOP, BACK], [WING, TOP, Z], [WING, 18.95, Z], [WING, 18.95, BACK], [1, 0, 0]); f.quad(LIP, [WING, 18.95, BACK], [WING, 18.95, Z], [WING - 0.35, 18.95, Z], [WING - 0.35, 18.95, BACK], [0, 1, 0]);
  f.tri(YARD, [0, TOP, Z], [WING, TOP, Z], [WING, 18.95, Z], [0, 0, 1]); f.quad(YARD, [0, TOP - 0.7, Z - IN], [WING, TOP - 0.7, Z - IN], [WING, 18.95, Z - IN], [0, TOP + 0.02, Z - IN], [0, 0, -1]);
  f.quad(LIP, [0, TOP + 0.02, Z], [WING, 18.95, Z], [WING, 18.95, Z - 0.35], [0, TOP + 0.02, Z - 0.35], [0, 1, 0]);
  f.block(0, (14.4 + Z) / 2, -1, 0, Z - 14.4, TOP - 0.14, TOP + 0.01, 0.12, LIP); f.block((X + END) / 2, 0.5, 0, -1, END - X, TOP - 0.14, TOP + 0.01, 0.12, LIP);
  for (const o of [-1, 1]) { // behind the two gables
    q([FRONT + o * 2.7, TOP - 0.1, IN], [FRONT, PEAK - 0.1, IN], [FRONT, PEAK - 0.1, 5.7], [FRONT + o * 2.7, TOP - 0.1, 1.6], [o, 1, 0]);
    q([IN, TOP - 0.1, SIDE + o * 2.7], [IN, PEAK - 0.1, SIDE], [5, PEAK - 0.1, SIDE], [1.6, TOP - 0.1, SIDE + o * 2.7], [0, 1, o]);
  }
  for (const [x, z, h] of [[12.5, 8, 22], [6, 19.5, 20.4], [22, 14, 20.6]]) { p.block(x - 0.45, x + 0.45, h - 3.4, h, z - 0.75, z + 0.75, YARD); p.block(x - 0.52, x + 0.52, h, h + 0.12, z - 0.82, z + 0.82, DARK); }
}

/** The tower: the way in, a stair's windows, an arcade all round, over the roofs a ring of upright windows, a dome of red sheet and a gilded cross. */
function tower(p, f, foot) {
  const ring = drum(R), wide = (r, y0, y1, d) => f.band(drum(r), y0, y1, d, TRIM), side = (k) => { const a = Math.PI * (1.25 + (2 * k) / SIDES), n = [Math.cos(a), Math.sin(a)]; return [C + n[0] * R, C + n[1] * R, ...n]; };
  f.walls(ring, foot, 0.7, FOOT); f.walls(ring, 0.7, 19.9, CREAM);
  f.band(ring, LOW - 0.25, LOW + 0.1, 0.18, TRIM); f.band(ring, 12, 12.22, 0.12, TRIM); f.band(ring, CORNICE, CORNICE + 0.18, 0.1, TRIM); f.band(ring, CORNICE + 0.5, CORNICE + 0.8, 0.34, TRIM); f.band(ring, 16.9, 17.02, 0.08, TRIM); f.band(ring, 19.2, 19.35, 0.08, TRIM); f.band(ring, 19.6, 19.95, 0.42, TRIM);
  const pane = { frame: RED, bar: RED, fw: 0.07, out: 0.02, depth: 0.16, lit: 0.6 };
  for (let k = 0; k < SIDES; k++) {
    const s = side(k), a = Math.PI * (1.25 + (2 * k + 1) / SIDES), q = (r) => [C + r * Math.cos(a), C + r * Math.sin(a)], low = k < 5 || k > SIDES - 5; // the others look into the house
    f.window(...s, 17.1, 0.56, 2, { ...pane, bars: [0, 2] });
    { const [x, z] = q(R + 0.02); p.box(0.16, 2.2, 0.16, TRIM, x, 18.1, z); }
    for (const o of [-0.26, 0.26]) for (const [y0, y1, d] of [[CORNICE + 0.18, CORNICE + 0.5, 0.24], [19.35, 19.6, 0.3]]) f.block(s[0] + s[3] * o, s[1] - s[2] * o, s[2], s[3], 0.2, y0, y1, d, TRIM);
    if (!low) continue;
    f.window(...s, 12.4, 0.56, 2.2, { ...pane, arch: true, bars: [0, 3] }); arch(f, s, 14.32, 0.36, 0.13, 0.08);
    const [x, z] = q(R + 0.03); p.limb([x, 12.25, z], [x, 14.2, z], 0.1, 0.09, TRIM, 8); p.box(0.28, 0.2, 0.28, TRIM, x, 14.28, z);
  }
  for (const [k, y] of [[0, 8.05], [-2, 8.05], [2, 7.45]]) {
    f.window(...side(k), y, 0.8, 2.2, { ...pane, arch: true, bars: [1, 2] }); arch(f, side(k), y + 1.8, 0.5, 0.16, 0.08);
    if (k < 2) f.window(...side(k), 5.95, 0.86, 0.95, { ...pane, bars: [1, 1] });
  }
  for (const k of [-2, 2]) f.window(...side(k), 1.4, 0.8, 2.75, { ...pane, bars: [0, 2] });
  // The door in a flat surround, a lamp over it
  const [x, z, nx, nz] = side(0), d = 0.3, front = [x + nx * d, z + nz * d, nx, nz], sill = f.threshold(...front, 1.6);
  f.block(x - nx * 0.3, z - nz * 0.3, nx, nz, 2.3, foot, 4.45, d + 0.3, CREAM); f.block(x, z, nx, nz, 2.5, 4.45, 4.6, d + 0.1, TRIM);
  f.window(...front, sill, 1.6, 3.15 - sill, { frame: TRIM, glass: DOOR, bar: DOOR, bars: [1, 0], panes: false, fan: false, fw: 0.1, out: 0.05, depth: 0.12 });
  for (const o of [-0.38, 0.38]) f.block(front[0] + nz * o, front[1] - nx * o, nx, nz, 0.22, 2.1, 2.6, 0.02, DARK);
  { const [a, b] = [x + nx * 0.85, z + nz * 0.85]; p.limb([x, 5, z], [a, 5.05, b], 0.03, 0.03, DARK, 5); p.lathe([[0.3, 4.72], [0.22, 4.9], [0.05, 5.05]], 8, LAMP, a, 0, b); p.lathe([[0.1, 4.4], [0.17, 4.72]], 8, LIT, a, 0, b); }
  // Dome and cross
  p.lathe([[R + 0.32, 19.95], [R - 0.05, 20.1], ...Array.from({ length: 9 }, (_, i) => { const a = (Math.PI / 2) * (i / 8.4); return [(R - 0.12) * Math.cos(a), 20.1 + 2.45 * Math.sin(a)]; })], 28, SHEET, C, 0, C);
  p.ball(0.16, GOLD, C, 22.62, C); p.box(0.1, 1.35, 0.1, GOLD, C, 23.3, C);
  f.block(C, C, nz, -nx, 0.1, 23.45, 23.57, 0.42, GOLD); f.block(C, C, -nz, nx, 0.1, 23.45, 23.57, 0.42, GOLD);
}
