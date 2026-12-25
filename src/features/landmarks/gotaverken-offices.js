// Three office houses of the old Götaverken shipyard round Regnbågsgatan, Lindholmen: Gothia (a hostel for the yard's workers, 1920, rebuilt 1990),
// Tornen (two towers with a glass hall between them, 1989) and Citadellet (a store of 1960, made into offices in 1987).
// Outlines, heights and the parts on the roofs: the city's base map (CC0) and its aerial photo of 2025. Everything on the walls: photos and the
// elevation of 1988 in the city's report on the yard's houses (docs/reference/gotaverken-halls.md), used as reference only.
// Guesses: Gothia's walls towards the park, Citadellet's north-east end (drawn like the other), Tornen's sides towards the glass hall. No signs.
// Local frame of all three: +x north-east along Regnbågsgatan, +z south-east; the origin is the southern corner, for Citadellet and Tornen on the front.
import { paint } from '../../core/landmark-kit.js';
import { beam, curtain, edges, lid, rect } from './facade.js';
import { slidingDoors } from './glass-doors.js';
import { hash01 } from '../../core/geo.js';

const OCHRE = paint('#b98d5e', 'ochre'), APRICOT = paint('#dfad78', 'ochre'), WHITE = paint('#dddcd4', 'ochre'), PALE = paint('#e2dfd6', 0), JOINT = paint('#a9a79f', 0), GUTTER = paint('#45403f', 0), SHEET = paint('#55585a', 0), DARKSHEET = paint('#4a4749', 0);
const PANE = paint('#46565f', 'pane'), PANE_LIT = paint('#475861', 'paneRoom'), HALL = paint('#5b7079', 'pane'), HALL_LIT = paint('#5f757e', 'paneLit');
const STEEL = paint('#b9bfc0', 0), SILVER = paint('#c2c5c4', 0), FOOT = paint('#8d7d72', 'granite'), GREEN = paint('#8fb9a4', 'copper'), GATE = paint('#b4b8b8', 0), PLASTER = paint('#d8d4c8', 'ochre'), DOOR = paint('#2d3234', 0);
const YELLOW = paint('#e2d5ae', 'ochre'), BLIND = paint('#e4dcc4', 0), LIME = paint('#c6c0b0', 'granite'), BROWN = paint('#5e413b', 0), RUST = paint('#a4573c', 0), POST = paint('#d6cdb8', 0), FRAME = paint('#5c6b68', 0), SEDUM = paint('#75704e', 'roofing');
const UP = [0, 1, 0], DOWN = [0, -1, 0], range = (n) => Array.from({ length: n }, (_, i) => i);
const TURN = -(Math.PI * 46.8) / 180, turned = ([x, z], [lx, lz]) => [x + lx * Math.cos(TURN) - lz * Math.sin(TURN), z + lx * Math.sin(TURN) + lz * Math.cos(TURN)];

/** A wall as a drawing board: P(metres along, height, metres out). `u` runs along the wall, `n` points out of it. */
function board([x, z], [ux, uz], [nx, nz]) {
  const P = (t, y, d = 0) => [x + ux * t + nx * d, y, z + uz * t + nz * d];
  P.n = [nx, 0, nz]; P.u = [ux, 0, uz];
  return P;
}
/** The board of a wall as edges() gives it. */
const along = (e) => board(e.a, [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], e.n);
/** The same board, `d` metres further out. */
const moved = (P, d) => { const o = P(0, 0, d); return board([o[0], o[2]], [P.u[0], P.u[2]], [P.n[0], P.n[2]]); };
const field = (f, P, hex, t0, t1, y0, y1, d = 0) => f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), P.n);
/** Something that stands out from the wall, from depth d0 to d1. */
function ledge(f, P, hex, t0, t1, y0, y1, d1, d0 = 0) {
  field(f, P, hex, t0, t1, y0, y1, d1);
  f.quad(hex, P(t0, y1, d0), P(t1, y1, d0), P(t1, y1, d1), P(t0, y1, d1), UP); f.quad(hex, P(t0, y0, d0), P(t1, y0, d0), P(t1, y0, d1), P(t0, y0, d1), DOWN);
  for (const [t, s] of [[t0, -1], [t1, 1]]) f.quad(hex, P(t, y0, d0), P(t, y0, d1), P(t, y1, d1), P(t, y1, d0), P.u.map((v) => v * s));
}
let count = 0; // of windows in the house being built: which of them are lit
const pane = () => (hash01(++count * 7.13) < 0.4 ? PANE_LIT : PANE);

/** A window round t with its sill at y: a plastered surround, `cols` by `rows` panes, a sill. */
function win(f, P, t, y, w, h, { frame = PALE, cols = 2, rows = 1, fw = 0.12, sill = 0.16, glass = pane() } = {}) {
  const a = t - w / 2, b = t + w / 2, bar = 0.045;
  field(f, P, glass, a, b, y, y + h, 0.02);
  for (const [t0, t1, y0, y1] of [[a - fw, a, y, y + h], [b, b + fw, y, y + h], [a - fw, b + fw, y + h, y + h + fw * 1.3]]) ledge(f, P, frame, t0, t1, y0, y1, 0.08);
  for (let i = 1; i < cols; i++) field(f, P, frame, a + (w * i) / cols - bar, a + (w * i) / cols + bar, y, y + h, 0.05);
  for (let i = 1; i < rows; i++) field(f, P, frame, a, b, y + (h * i) / rows - bar, y + (h * i) / rows + bar, 0.05);
  if (sill) ledge(f, P, frame, a - fw - 0.06, b + fw + 0.06, y - 0.16, y, sill);
}
/** A round window, or with `half` the arch above a door or window, its middle at (t, y). */
function round(f, P, t, y, r, { frame = PALE, fw = 0.12, half = false, glass = pane(), cross = true } = {}) {
  const n = half ? 8 : 16, turn = half ? Math.PI : 2 * Math.PI, at = (i, q, d) => P(t + Math.cos((turn * i) / n) * q, y + Math.sin((turn * i) / n) * q, d);
  for (let i = 0; i < n; i++) { f.tri(glass, P(t, y, 0.02), at(i, r, 0.02), at(i + 1, r, 0.02), P.n); f.quad(frame, at(i, r, 0.08), at(i + 1, r, 0.08), at(i + 1, r + fw, 0.08), at(i, r + fw, 0.08), P.n); }
  if (!cross) return;
  field(f, P, frame, t - 0.04, t + 0.04, half ? y : y - r, y + r, 0.05); field(f, P, frame, t - r, t + r, y - 0.04, y + 0.04, 0.05);
}
/** A tall window or opening under a half round. */
function arched(f, P, t, w, y, rise, o = {}) {
  const glass = o.glass ?? pane();
  win(f, P, t, y, w, rise - y - 0.16, { rows: 2, sill: 0, ...o, glass });
  round(f, P, t, rise, w / 2, { half: true, ...o, glass });
}

// ---------------------------------------------------------------------------------------------------------------- Gothia
const GOTHIA = [-1282.9, -328.3], G_RING = [[0, -20.4], [67.4, -20.4], [67.4, 0.2], [55.4, 0.2], [55.4, -8.3], [12, -8.3], [12, 0.2], [0, 0.2]];
const G_STAIR = range(11).map((i) => { const a = (Math.PI * i) / 10; return [33.6 + Math.cos(a) * 4, -8.3 + Math.sin(a) * 3.4]; });

function gothia(p, f, drop) {
  const slim = { fw: 0.05, sill: 0.07 }; // its windows have no surrounds, only their own white frames
  count = 100;
  const q = f.fine, EAVE = 11.1, ROOF = 11.5, RIDGE = 13.9, ROWS = [5, 7.4, 9.65];
  f.walls(G_RING, -drop, EAVE, OCHRE); f.band(G_RING, EAVE, ROOF, 0.55, GUTTER); q.band(G_RING, -0.2, 0.35, 0.05, WHITE);
  for (const [x0, x1, z0, z1] of [[0, 67.4, -20.4, -8.3], [0, 12, -20.4, 0.2], [55.4, 67.4, -20.4, 0.2]]) f.hip(x0, x1, z0, z1, ROOF, RIDGE, SHEET, { over: 0.55 });
  const quoin = (P, t) => { ledge(q, P, WHITE, t - 0.45, t + 0.45, 0.35, EAVE, 0.06); for (let y = 0.9; y < EAVE; y += 0.52) field(q, P, JOINT, t - 0.45, t + 0.45, y, y + 0.04, 0.065); };
  /** A flat white pilaster with the scrolls of an Ionic capital. */
  const pilaster = (P, t, y0 = 0) => { ledge(q, P, WHITE, t - 0.36, t + 0.36, y0, EAVE - 0.35, 0.1); ledge(q, P, WHITE, t - 0.5, t + 0.5, EAVE - 0.35, EAVE, 0.2); for (const s of [-1, 1]) round(q, moved(P, 0.12), t + s * 0.42, EAVE - 0.55, 0.12, { frame: WHITE, fw: 0.08, glass: WHITE, cross: false }); };

  // Towards Regnbågsgatan: twenty windows a floor, the ground floor arched; in the middle four bays between pilasters, two of them open arches with the doors.
  const north = board([0, -20.4], [1, 0], [0, -1]), front = moved(north, 0.05), MID = 33.7; // the doors lie in front of the white foot
  for (const i of range(20)) {
    const t = MID + (i - 9.5) * 3.1, middle = Math.abs(t - MID) < 6, open = Math.abs(t - MID) < 3;
    if (open) { field(q, front, PALE, t - 1.05, t + 1.05, 0, 2.3, 0.01); round(q, front, t, 2.3, 1.05, { half: true, frame: PALE, glass: PALE, cross: false }); field(q, front, JOINT, t - 0.85, t + 0.85, 0, 2.3, 0.02); field(q, front, FRAME, t - 0.55, t + 0.55, 0, 2.25, 0.03); field(q, front, HALL_LIT, t - 0.42, t + 0.42, 0.25, 2.1, 0.04); } else arched(q, north, t, middle ? 1.9 : 1.6, 0.6, 2.35, { cols: 3 });
    for (const [k, y] of ROWS.entries()) win(q, north, t, y, 1.2, 1.2, middle && k === 1 ? { ...slim, sill: 0.16 } : slim);
    if (middle) { // the third floor's windows here have a low arched hood and a sill on brackets
      ledge(q, north, WHITE, t - 0.85, t + 0.85, 8.75, 8.87, 0.2);
      const at = (a) => [t + Math.cos(a) * 0.85, 8.87 + Math.sin(a) * 0.32];
      for (const j of range(6)) { const [a, b] = [at((Math.PI * j) / 6), at((Math.PI * (j + 1)) / 6)]; q.tri(WHITE, north(t, 8.87, 0.12), north(...a, 0.12), north(...b, 0.12), north.n); }
      for (const s of [-0.6, 0.6]) ledge(q, north, WHITE, t + s - 0.09, t + s + 0.09, 6.95, 7.24, 0.14);
    }
  }
  for (const i of range(5)) pilaster(north, MID + (i - 2) * 3.1);
  quoin(north, 0.45); quoin(north, 66.95);
  f.barrel(MID - 3, MID + 3, -20.7, -15, ROOF, 1.7, DARKSHEET, 'z', { end: DARKSHEET, over: 0.12, n: 12 });
  for (const i of range(9)) field(q, north, GUTTER, MID - 2.4 + i * 0.6 - 0.03, MID - 2.4 + i * 0.6 + 0.03, ROOF, ROOF + 1.7 * Math.sqrt(1 - ((i - 4) / 5) ** 2) - 0.1, 0.35);

  // The two ends are alike, mirrored: an angular glass bay between pilasters, round windows, three windows a floor.
  for (const P of [board([0, -20.4], [0, 1], [-1, 0]), board([67.4, -20.4], [0, 1], [1, 0])]) {
    quoin(P, 0.45); quoin(P, 20.15);
    pilaster(P, 3.5); pilaster(P, 6.9);
    ledge(q, P, WHITE, 0.9, 3.1, 4.05, 4.3, 0.07); ledge(q, P, WHITE, 7.3, 19.7, 4.05, 4.3, 0.07);
    round(q, P, 1.95, 1.6, 0.8);
    field(q, P, DOOR, 4.4, 6, 0, 2.7, 0.07); field(q, P, HALL_LIT, 4.55, 5.15, 0.3, 2.3, 0.09); field(q, P, HALL, 5.25, 5.85, 0.3, 2.3, 0.09);
    const bay = [[4.15, 0], [4.15, 0.85], [6.25, 0.85], [6.25, 0]].map(([t, d]) => { const v = P(t, 0, d); return [v[0], v[2]]; });
    f.walls(bay, 3.9, 11.1, GUTTER); lid(f, bay, bay.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4], [0, 0]), 11.1, GUTTER); q.quad(GUTTER, ...bay.map(([x, z]) => [x, 3.9, z]), DOWN);
    for (const k of range(3)) {
      const y = 4.15 + k * 2.35;
      win(q, moved(P, 0.85), 5.2, y, 1.9, 1.95, { cols: 3, rows: 3, fw: 0.05, sill: 0 });
      for (const [t, s] of [[4.15, -1], [6.25, 1]]) q.quad(HALL, P(t + s * 0.02, y, 0.1), P(t + s * 0.02, y, 0.78), P(t + s * 0.02, y + 1.95, 0.78), P(t + s * 0.02, y + 1.95, 0.1), P.u.map((v) => v * s));
    }
    for (const y of [5.6, 8]) round(q, P, 8.8, y, 0.55);
    win(q, P, 8.8, 10, 1, 0.5, { sill: 0 });
    for (const t of [11.9, 14.7, 17.4]) { win(q, P, t, 0.85, 1.15, 2.3, { rows: 2, ...slim }); for (const y of ROWS) win(q, P, t, y, 1.2, 1.25, slim); }
    hood(f, q, P, 5.2, 0.4, ROOF, 1.7);
  }

  // Towards the park (a): plain windows, the round stair with its dome and urn.
  const park = board([0, -8.3], [1, 0], [0, 1]), wing = board([0, 0.2], [1, 0], [0, 1]);
  for (const t of [13.9, 17, 20.1, 23.2, 26.3, 41.1, 44.2, 47.3, 50.4, 53.5]) { win(q, park, t, 0.9, 1.2, 2, { rows: 2, ...slim }); for (const y of ROWS) win(q, park, t, y, 1.2, 1.2, slim); }
  for (const x of [0, 55.4]) {
    for (const t of [2.6, 6, 9.4]) { win(q, wing, x + t, 0.9, 1.2, 2, { rows: 2, ...slim }); for (const y of ROWS) win(q, wing, x + t, y, 1.2, 1.2, slim); }
    quoin(wing, x + 0.45); quoin(wing, x + 11.55); ledge(q, wing, WHITE, x + 0.9, x + 11.1, 4.05, 4.3, 0.07);
  }
  for (const P of [board([12, -8.3], [0, 1], [1, 0]), board([55.4, -8.3], [0, 1], [-1, 0])]) for (const t of [3, 6]) for (const y of [1, ...ROWS]) win(q, P, t, y, 1.2, 1.2, slim);
  f.walls(G_STAIR, -drop, 11.3, OCHRE); f.band(G_STAIR, 11.3, 11.7, 0.3, GUTTER); q.band(G_STAIR, 4.05, 4.3, 0.07, WHITE);
  for (const [i, e] of edges(G_STAIR).entries()) {
    if (i % 2 === 0 || i > 9) continue;
    const P = along(e);
    for (const y of [1.2, ...ROWS]) win(q, P, e.len / 2, y, 0.7, 1.3, { cols: 1, rows: 2, fw: 0.08 });
  }
  lid(f, G_STAIR, [33.6, -8.2], 11.69, GUTTER);
  const shell = (i, j) => { const a = (Math.PI * 2 * i) / 16, b = (Math.PI / 2) * (j / 5); return [33.6 + Math.cos(a) * 3.9 * Math.cos(b), 11.7 + Math.sin(b) * 2.7, -8.3 + Math.sin(a) * 3.4 * Math.cos(b)]; };
  for (const i of range(16)) for (const j of range(5)) { const m = shell(i + 0.5, j + 0.5); f.quad(DARKSHEET, shell(i, j), shell(i + 1, j), shell(i + 1, j + 1), shell(i, j + 1), [m[0] - 33.6, m[1] - 11.7, m[2] + 8.3]); }
  p.cyl(0.18, 0.3, 0.5, 8, DARKSHEET, 33.6, 14.6, -8.3); p.cyl(0.34, 0.16, 0.6, 8, DARKSHEET, 33.6, 15.1, -8.3);
  for (const x of [13.6, 16.8, 19.9, 47.5, 50.6, 53.8]) hood(f, q, park, x, -1.5, 12.05, 1.3);
  for (const [x, z] of [[24, -15.5], [44, -15.5], [6, -11]]) p.box(1, 1.6, 1, DARKSHEET, x, 13.85, z);
}
/** A small roof window with a round top, its front `d` metres out of the wall. */
function hood(f, q, P, t, d, y, w) {
  const h = 0.55, r = w / 2, back = d - 3.8, at = (i, e) => P(t + Math.cos((Math.PI * i) / 8) * r, y + h + Math.sin((Math.PI * i) / 8) * r, e);
  const front = (a, b) => P(a, b, d);
  f.quad(DARKSHEET, front(t - r, y - 0.4), front(t + r, y - 0.4), front(t + r, y + h), front(t - r, y + h), P.n);
  for (const i of range(8)) {
    const a = (Math.PI * (i + 0.5)) / 8, dir = [P.u[0] * Math.cos(a), Math.sin(a), P.u[2] * Math.cos(a)];
    f.tri(DARKSHEET, front(t, y + h), at(i, d), at(i + 1, d), P.n);
    f.quad(DARKSHEET, at(i, d + 0.12), at(i + 1, d + 0.12), at(i + 1, back), at(i, back), dir);
  }
  for (const s of [-1, 1]) f.quad(DARKSHEET, P(t + s * r, y - 0.4, d), P(t + s * r, y - 0.4, back), P(t + s * r, y + h, back), P(t + s * r, y + h, d), P.u.map((v) => v * s));
  round(q, moved(P, d), t, y + h * 0.75, r * 0.62);
}

// ---------------------------------------------------------------------------------------------------------------- Tornen
const TORNEN = [-1314.2, -358.1], SIZE = 25.2, EAST = 41.4;
const T_BLOCK = rect(28.7, 35.9, -27.7, -12), T_STAIR = [[35.9, -27.8], [37.1, -29.3], [38.8, -27.8], [41, -24.4], [38, -23.8], [35.9, -25]];
const T_LINK = [[29.6, 33.9, -36, -27.7, 0], [28.9, 34.1, -43, -36, 0.8], [28.3, 32.6, -50.6, -43, 0]]; // the glass passage to Citadellet; the middle one is higher
const FLOORS = [2.35, 5.4, 8.5, 11.6, 14.7, 17.8, 20.9], COLS = [3.9, 6.8, 9.7, 12.6, 15.5, 18.4, 21.3]; // middles of the windows, from the elevation of 1988

function tower(f, drop, x0, skip) {
  const q = f.fine, S = SIZE, [CUT, SLIM, WIDE, LOW] = [1.3, 1.1, 2, 9.75], x1 = x0 + S;
  const sides = { front: board([x0, 0], [1, 0], [0, 1]), east: board([x1, 0], [0, -1], [1, 0]), back: board([x1, -S], [-1, 0], [0, -1]), west: board([x0, -S], [0, 1], [-1, 0]) };
  for (const [name, P] of Object.entries(sides)) {
    field(f, P, APRICOT, WIDE, S - WIDE, -drop, LOW); field(f, P, APRICOT, SLIM, S - SLIM, LOW, 22.4);
    const inside = name === (x0 ? 'west' : 'east'); // towards the glass hall
    // The corners are glass from the ground to the roof: cut off at an angle on the three lower floors, square above.
    for (const [t0, t1, l0, l1] of [[0, SLIM, CUT, WIDE], [S - SLIM, S, S - WIDE, S - CUT]]) {
      field(f, P, PALE, t0, t1, LOW, 22.4); field(f, P, PALE, l0, l1, -drop, LOW);
      for (const [k, y] of FLOORS.entries()) {
        const [a, b] = k < 3 ? [l0, l1] : [t0, t1], n = k < 3 ? 1 : 2, w = (b - a - 0.12) / n;
        for (const i of range(n)) for (const j of range(3)) field(q, P, pane(), a + 0.1 + i * w, a + 0.02 + (i + 1) * w, y - 1.25 + j * 0.76, y - 0.55 + j * 0.76, 0.03);
      }
    }
    const [c, d] = [P(0, 0, -CUT), P(CUT, 0, 0)], l = Math.hypot(d[0] - c[0], d[2] - c[2]), u = [(d[0] - c[0]) / l, (d[2] - c[2]) / l], D = board([c[0], c[2]], u, [(P.n[0] - P.u[0]) / Math.SQRT2, (P.n[2] - P.u[2]) / Math.SQRT2]);
    field(f, D, PALE, 0, l, -drop, LOW); f.tri(PALE, P(0, LOW, 0), P(CUT, LOW, 0), P(0, LOW, -CUT), DOWN);
    for (const y of FLOORS.slice(0, 3)) for (const i of range(3)) for (const j of range(3)) field(q, D, pane(), 0.08 + i * (l / 3), l / 3 + i * (l / 3) - 0.08, y - 1.25 + j * 0.76, y - 0.55 + j * 0.76, 0.03);
    if (inside) continue;
    ledge(q, P, FOOT, WIDE, S - WIDE, -0.6, 1.15, 0.05);
    for (const t of [SLIM + 0.15, S - SLIM - 0.15]) ledge(q, P, PALE, t - 0.06, t + 0.06, LOW, 22.3, 0.14);
    for (const [k, y] of FLOORS.entries()) for (const [i, t] of COLS.entries()) {
      if (skip[name]?.(k, i)) continue;
      if (k) win(q, P, t, y - 0.75, 1.5, 1.5); else win(q, P, t, y - 1.05, 1.8, 1.9, { rows: 2 });
    }
  }
  const ring = rect(x0, x1, -S, 0), m = x0 + S / 2;
  f.band(ring, 22.3, 22.75, 0.55, PALE); f.hip(x0, x1, -S, 0, 22.75, 24.3, SHEET, { over: 0.5 });
  f.walls(rect(m - 4.3, m + 4.3, -S / 2 - 4.3, -S / 2 + 4.3), 23.2, 24, PALE); // the curved hood over the middle, glazed at its ends
  f.barrel(m - 4.3, m + 4.3, -S / 2 - 4.3, -S / 2 + 4.3, 24, 1.5, SILVER, 'z', { end: HALL, over: 0.35, n: 10 });
  return sides;
}

function tornen(p, f, drop) {
  count = 400;
  const q = f.fine;
  const west = tower(f, drop, 0, { west: (k, i) => k > 3 && i < 1 });
  const east = tower(f, drop, EAST, { front: (k, i) => k === 6 && i === 6, east: (k, i) => (k === 6 && i === 0) || (!k && i > 0) });
  // West tower: a glass bay up the three top floors, near the corner towards the yard.
  ledge(f, west.west, PALE, 2.5, 5.1, 13.1, 22.2, 0.7);
  for (const y of FLOORS.slice(4)) win(q, moved(west.west, 0.7), 3.8, y - 1.3, 2.3, 2.5, { cols: 3, rows: 3, fw: 0.05, sill: 0, glass: HALL });
  // East tower: an open corner on the top floor; towards Planetgatan two garage doors and a loading dock under a copper roof.
  for (const [P, a, b] of [[east.front, SIZE - 4.4, SIZE], [east.east, 0, 4.4]]) {
    field(q, P, DOOR, a + 0.1, b, 19.7, 22.2, 0.06); for (const t of [a + 0.1, (a + b) / 2, b - 0.12]) ledge(q, P, PALE, t, t + 0.12, 19.7, 22.3, 0.12);
    ledge(q, P, PALE, a, b, 20.6, 20.7, 0.12);
  }
  for (const t of [7.3, 11.6]) { field(q, east.east, GATE, t, t + 3.2, 0.1, 3.4, 0.07); for (const i of range(5)) field(q, east.east, JOINT, t, t + 3.2, 0.75 + i * 0.55, 0.78 + i * 0.55, 0.075); }
  ledge(f, east.east, FOOT, 15.6, 22.6, -drop, 0.9, 1.6);
  win(q, moved(east.east, 0.05), 17.6, 0.9, 1.5, 2.3, { glass: DOOR, sill: 0 }); win(q, east.east, 20.2, 1.6, 0.9, 1.5, { cols: 1 });
  { // its roof bends down a little to the edge
    const P = east.east, line = [[0, 4.35], [1, 4.2], [2, 3.85], [2.7, 3.35]];
    line.slice(1).forEach(([d, y], i) => { const [e, h] = line[i]; f.quad(GREEN, P(7, h, e), P(23, h, e), P(23, y, d), P(7, y, d), UP); f.quad(PALE, P(7, h - 0.08, e), P(23, h - 0.08, e), P(23, y - 0.08, d), P(7, y - 0.08, d), DOWN); });
    field(f, P, GREEN, 7, 23, 3.27, 3.35, 2.7); for (const [t, s] of [[7, -1], [23, 1]]) line.slice(1).forEach(([d, y], i) => { const [e, h] = line[i]; f.quad(GREEN, P(t, h - 0.08, e), P(t, y - 0.08, d), P(t, y, d), P(t, h, e), P.u.map((v) => v * s)); });
    for (const t of [7.4, 12.6, 17.8, 22.6]) beam(p, P(t, 2.9, 0), P(t, 3.6, 2.3), 0.08, PALE);
  }

  // The glass hall between the towers, a little behind their fronts.
  const front = board([SIZE, -1.9], [1, 0], [0, 1]), W = EAST - SIZE, e = { a: [SIZE, -1.9], b: [EAST, -1.9], len: W, n: [0, 1] };
  curtain(f, e, 0, 22, 3.14, 1.35, [HALL, HALL_LIT], STEEL, { lit: 0.6, solid: 0.06, seed: 5 }); q.grid(e, 0, 22, 1.35, 14, STEEL, 0.08);
  for (const [d, n] of [[0, front.n], [-21.9, [0, 0, -1]]]) f.quad(HALL, front(0, 22, d), front(W, 22, d), front(W - 2, 23.4, d), front(2, 23.4, d), n);
  for (const [t0, t1, a, b] of [[0, 2, 22, 23.4], [2, W - 2, 23.4, 23.4], [W - 2, W, 23.4, 22]]) f.quad(a === b ? SILVER : HALL, front(t0, a), front(t1, b), front(t1, b, -21.9), front(t0, a, -21.9), [a - b, t1 - t0, 0]);
  for (const s of [0, 1]) for (const i of range(15)) { const z = -1 - i * 1.5, a = s ? W - 2 : 0, b = s ? W : 2; q.quad(STEEL, front(a, (s ? 23.4 : 22) + 0.04, z), front(b, (s ? 22 : 23.4) + 0.04, z), front(b, (s ? 22 : 23.4) + 0.04, z - 0.1), front(a, (s ? 23.4 : 22) + 0.04, z - 0.1), UP); }
  ledge(f, front, PLASTER, 5.2, 6.7, -drop, 17.4, 0.32);
  // Two steel shades: one across the front over the third floor, on struts, and one tilted up at the top, which is seen from behind too.
  const behind = moved(front, 0); behind.n = [0, 0, -1];
  for (const i of range(9)) { ledge(q, front, STEEL, 0.1, W - 0.1, 9.7, 9.78, 0.35 + i * 0.38, 0.12 + i * 0.38); ledge(q, front, SILVER, 3.2, W - 3.2, 23.5 + i * 0.09, 23.57 + i * 0.09, 0.2 + i * 0.27, i * 0.27); field(q, behind, SILVER, 3.2, W - 3.2, 23.5 + i * 0.09, 23.57 + i * 0.09, i * 0.27); }
  for (const i of range(6)) { const t = 0.8 + (i * (W - 1.6)) / 5; beam(p, front(t, 8, 0), front(t, 9.65, 2.6), 0.09, STEEL); beam(p, front(t, 9.72, 0), front(t, 9.72, 3.5), 0.08, STEEL); }
  for (const i of range(4)) { const t = 3.4 + (i * (W - 6.8)) / 3; beam(p, front(t, 22.6, 0), front(t, 24.1, 2.2), 0.08, STEEL); }
  // The porch with a bent copper roof.
  for (const [i, w] of edges(rect(26.3, 30.2, -1.9, -0.4)).entries()) if (i && i !== 2) { curtain(f, w, 0.1, 3, 2.9, 1.2, [HALL, HALL_LIT], STEEL, { solid: 0 }); q.grid(w, 0.1, 3, 1.2, 2, FRAME); }
  slidingDoors(f, p, 28.25, -0.4, 0, 1, { metal: FRAME, canopy: 0 });
  f.barrel(26, 30.5, -1.9, 0.1, 3, 0.45, GREEN, 'z', { end: GREEN, over: 0.1, n: 6 }); f.quad(PALE, [26, 3, -1.9], [30.5, 3, -1.9], [30.5, 3, 0.1], [26, 3, 0.1], DOWN);

  // Towards the yard: a pale grey house of stairs and lifts, a glazed spiral stair set at an angle, glass beside them.
  for (const [a, b] of [[SIZE, 28.7], [35.9, EAST]]) { const w = { a: [a, -23.8], b: [b, -23.8], len: b - a, n: [0, -1] }; curtain(f, w, -0.3, 22, 3.14, 1.3, [HALL, HALL_LIT], STEEL, { lit: 0.6, solid: 0.06, seed: 9 }); q.grid(w, 0, 22, 1.3, 14, STEEL); }
  f.walls(T_BLOCK, -drop, 25.5, PLASTER); lid(f, T_BLOCK, [32, -20], 25.59, SILVER); f.band(T_BLOCK, 25.2, 25.6, 0.35, PALE); p.box(4, 1.3, 5, SILVER, 32.3, 26.1, -20);
  const yard = board([28.7, -27.7], [1, 0], [0, -1]);
  for (const y of [4.8, 10.9, 17]) win(q, yard, 2, y, 2.6, 4.4, { frame: BROWN, cols: 3, rows: 5, fw: 0.06, sill: 0 });
  for (const y of [4.6, 7.7, 10.8, 13.9, 17]) win(q, yard, 5.6, y, 1.1, 0.4, { cols: 3, fw: 0.05, sill: 0 });
  field(q, yard, DOOR, 0.3, 6.9, 22.6, 24.9, 0.03); for (const t of [0.3, 1.9, 3.5, 5.1, 6.8]) ledge(q, yard, PLASTER, t, t + 0.12, 22.6, 24.9, 0.08); ledge(q, yard, PALE, 0.2, 7, 23.5, 23.6, 0.1);
  for (const [i, w] of edges(T_STAIR).entries()) if (i !== 3 && i !== 4) { curtain(f, w, -0.5, 24.6, 3.1, 1.2, [HALL, HALL_LIT], STEEL, { lit: 0.8, solid: 0, seed: i }); q.grid(w, 0, 24.6, 1.2, 16, PALE); }
  for (const w of edges(T_STAIR).slice(3, 5)) curtain(f, w, 21.5, 24.6, 3.1, 1.2, [HALL, HALL_LIT], STEEL, { lit: 0.8, solid: 0, seed: 7 }); // above the hall's roof
  lid(f, T_STAIR, [37.8, -26], 24.6, SILVER);

  for (const [i, [a, b, z0, z1, up]] of T_LINK.entries()) {
    for (const [k, w] of edges(rect(a, b, z0, z1)).entries()) if (k % 2 || up) { curtain(f, w, 0.1, 3.1 + up - (k % 2 ? 0 : 0.1), 3.1, 1.4, [HALL, HALL_LIT], STEEL, { lit: 0.7, solid: 0, seed: i }); q.grid(w, 0.1, 3.1 + up, 1.4, 2, POST); }
    f.walls(rect(a, b, z0, z1), -drop, 0.1, PLASTER); f.hip(a, b, z0, z1, 3.1 + up, 4 + up, GREEN, { over: 0.45, end: 0, wall: HALL });
  }
}

// ---------------------------------------------------------------------------------------------------------------- Citadellet
const CITADEL = [-1351.2, -392.8], L = 66.9, B = 18.5, C_RING = rect(0, L, -B, 0), C_BLOCK = rect(21.8, 39.8, -23.4, -B);
const C_GLASS = range(17).map((i) => { const a = Math.PI * (0.02 + (0.96 * i) / 16); return [30.8 + Math.cos(a) * 6.3, -23.4 - Math.sin(a) * 6.3]; });

function citadel(p, f, drop) {
  count = 900;
  const q = f.fine, WALL = 22.2, EAVE = 25.7, TOP = 26.2, ROWS = [1, 5.4, 9.9, 14.3, 18.7];
  f.walls(C_RING, -drop, WALL, YELLOW); f.walls(C_RING, WALL, EAVE, BROWN);
  f.band(C_RING, -0.6, 4.2, 0.05, LIME); f.band(C_RING, 4.2, 4.5, 0.14, LIME); q.band(C_RING, 8.5, 8.8, 0.12, YELLOW); f.band(C_RING, WALL - 0.1, WALL + 0.2, 0.18, POST);
  f.band(C_RING, EAVE, EAVE + 0.25, 0.75, RUST); f.band(C_RING, EAVE + 0.25, TOP, 0.95, BROWN); lid(f, C_RING, [L / 2, -B / 2], TOP - 0.02, SEDUM);
  const yard = board([0, 0], [1, 0], [0, 1]), street = board([0, -B], [1, 0], [0, -1]), WIDE = 2.9;
  /** The windows of the five plastered floors at one place, the lowest in front of the limestone; the third and fourth floor have a pale panel above, where the older openings went higher. */
  const column = (P, t) => { for (const [k, y] of ROWS.entries()) { win(q, k ? P : moved(P, 0.05), t, y, k ? 1.3 : 1.5, k ? 1.7 : 2.3, { frame: k ? BLIND : FRAME, fw: 0.08, sill: k ? 0.2 : 0 }); if (k === 2 || k === 3) field(q, P, BLIND, t - 0.72, t + 0.72, y + 1.85, y + 2.65, 0.05); } };
  /** The sixth floor: broad panes between pale posts, or brown sheet with a round window. */
  const band = (P, t0, t1, closed = false) => {
    const n = Math.round((t1 - t0) / WIDE), w = (t1 - t0) / n;
    for (const i of range(n)) { const a = t0 + i * w; if (closed) continue; field(q, P, pane(), a + 0.35, a + w - 0.35, WALL + 0.75, EAVE - 0.35, 0.04); field(q, P, FRAME, a + w / 2 - 0.04, a + w / 2 + 0.04, WALL + 0.75, EAVE - 0.35, 0.06); }
    for (const i of range(n + 1)) for (const s of [-0.18, 0.02]) ledge(q, P, POST, t0 + i * w + s, t0 + i * w + s + 0.15, WALL + 0.2, EAVE, 0.2);
  };
  for (const i of range(18)) column(yard, 13.6 + i * WIDE);
  for (const y of [11, 15.3, 19.6]) round(q, yard, 8, y, 0.5, { frame: BLIND });
  band(yard, 0.2, 11.8, true); round(q, yard, 8, 24, 0.5); band(yard, 11.8, L - 0.2);
  for (const i of range(7)) { column(street, 1.9 + i * WIDE); column(street, 42.2 + i * WIDE); }
  for (const y of [11, 15.3, 19.6]) round(q, street, 64.6, y, 0.5, { frame: BLIND });
  band(street, 0.2, 20.5); band(street, 41, L - 0.2);
  for (const P of [board([0, -B], [0, 1], [-1, 0]), board([L, -B], [0, 1], [1, 0])]) {
    for (const t of [1.9, 5.1, 14.1]) column(P, t);
    band(P, 0.2, B - 0.2);
    // The bay of brown copper, half round, over a dark door.
    const M = 9.3, ring = range(9).map((i) => { const a = (Math.PI * i) / 8, v = P(M - Math.cos(a) * 2.1, 0, Math.sin(a) * 1.6); return [v[0], v[2]]; });
    f.walls(ring, 4.4, 21.6, BROWN); f.band(ring, 21.6, 22, 0.25, RUST); lid(f, ring, ring.reduce((s, v) => [s[0] + v[0] / 9, s[1] + v[1] / 9], [0, 0]), 22, BROWN);
    for (const i of range(7)) f.tri(BROWN, ...[0, i + 1, i + 2].map((k) => [ring[k][0], 4.4, ring[k][1]]), DOWN);
    for (const w of edges(ring).slice(0, 8)) for (const y of ROWS.slice(1)) { const F = along(w); field(q, F, pane(), 0.06, w.len - 0.06, y - 0.2, y + 2.4, 0.03); field(q, F, BROWN, 0.06, w.len - 0.06, y + 1.6, y + 1.7, 0.04); }
    field(q, P, DOOR, M - 2.1, M + 2.1, 0, 4, 0.08); for (const i of range(3)) field(q, P, FRAME, M - 1.85 + i * 1.3, M - 0.75 + i * 1.3, 0.3, 3.6, 0.1);
  }

  // The seventh floor, set back, under a low roof of green copper; dark plant rooms.
  const upper = rect(6, 61, -B + 2, -2);
  f.walls(upper, TOP, 28.7, BROWN); f.band(upper, 28.7, 28.95, 0.7, BROWN); f.hip(6, 61, -B + 2, -2, 28.95, 29.8, GREEN, { over: 0.65, end: 0, wall: BROWN });
  for (const [i, w] of edges(upper).entries()) { const P = along(w), n = Math.round(w.len / WIDE); for (const k of range(n)) if (i % 2 === 0 || k % 2) field(q, P, pane(), (k * w.len) / n + 0.3, ((k + 1) * w.len) / n - 0.3, TOP + 0.6, 28.4, 0.04); }
  p.box(5, 2, 7, BROWN, 11, 29.8, -10);
  for (const [x0, z0, x1, z1] of [[0.4, -0.4, L - 0.4, -0.4], [L - 0.4, -0.4, L - 0.4, 0.4 - B], [L - 0.4, 0.4 - B, 0.4, 0.4 - B], [0.4, 0.4 - B, 0.4, -0.4]]) { // the terrace's rail
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 3);
    for (const y of [0.55, 0.8, 1.05]) p.limb([x0, TOP + y, z0], [x1, TOP + y, z1], 0.025, 0.025, STEEL, 4);
    for (const i of range(n)) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; p.limb([x, TOP - 0.05, z], [x, TOP + 1.05, z], 0.03, 0.03, STEEL, 4); }
  }

  // Towards Lindholmsallén: the stairs, with round windows, and in front of them the tall round glass hall with the entrance.
  f.walls(C_BLOCK, -drop, 24.6, YELLOW); lid(f, C_BLOCK, [30.8, -21], 24.74, GREEN); f.band(C_BLOCK, 24.4, 24.75, 0.12, POST); f.band(C_BLOCK, -0.6, 1.2, 0.05, LIME);
  const stair = board([21.8, -23.4], [1, 0], [0, -1]);
  for (const y of [2.3, 6.4, 10.8, 15.2, 19.6, 22.9]) round(q, stair, 17.1, y, 0.62, { frame: BROWN });
  f.walls(rect(35.4, 39.6, -23, -16), 24.6, 31.4, BROWN); lid(f, rect(35.4, 39.6, -23, -16), [37.5, -19.5], 31.4, BROWN); // lifts
  for (const w of edges(rect(35.4, 39.6, -23, -16))) q.grid(w, 26.2, 31.4, 0.7, 1, GUTTER, 0.08, 0.06);
  for (const [i, w] of edges(C_GLASS).entries()) {
    if (i === 16) continue;
    curtain(f, w, -0.5, 24.9, 3.1, 1.3, [HALL, HALL_LIT], FRAME, { lit: 0.8, solid: 0.03, seed: i }); q.grid(w, 0, 24.9, 1.24, 1, FRAME, 0.09);
    for (const k of range(8)) { const y = 0.9 + k * 3.1 + (i % 3) * 0.8, F = along(w); field(q, F, FRAME, 0, w.len, y, y + 0.08, 0.05); }
  }
  f.band(C_GLASS, 24.9, 25.3, 0.35, RUST); f.band(C_GLASS, 25.3, 25.9, 0.6, GREEN); lid(f, C_GLASS, [30.8, -25.5], 25.89, SILVER);
  slidingDoors(f, p, 30.8, -29.75, 0, -1, { metal: FRAME, canopy: 0 });
  f.barrel(28.4, 33.2, -34.6, -29.5, 3.9, 0.7, GREEN, 'z', { end: GREEN, over: 0.1, n: 8 }); f.quad(GREEN, [28.4, 3.9, -34.6], [33.2, 3.9, -34.6], [33.2, 3.9, -29.5], [28.4, 3.9, -29.5], DOWN);
  for (const [x, z] of C_POSTS) p.cyl(0.07, 0.07, 3.9 + drop, 8, GREEN, x, 1.95 - drop / 2, z);
}
const C_POSTS = [[28.8, -34.2], [32.8, -34.2], [28.8, -31.6], [32.8, -31.6]];

const house = (name, origin, at, door, build, solids, gone) => ({ name, at, origin, heading: 46.8, door, open: true, fine: true, build, solids, gone });
export default [
  house('Gothia, Lindholmen', GOTHIA, turned(GOTHIA, [30, -14]), [33.7, -21.5], gothia, [G_RING, G_STAIR], [[6, -4], [61, -4], [33.6, -6]].map((v) => turned(GOTHIA, v))),
  house('Tornen, Lindholmen', TORNEN, turned(TORNEN, [12, -12]), [28.2, 1], tornen, [rect(0, 25.2, -25.2, 0), rect(41.4, 66.6, -25.2, 0), rect(25.2, 41.4, -23.8, -1.9), rect(26.3, 30.2, -1.9, -0.4), rect(66.6, 68.2, -22.6, -15.6), T_BLOCK, T_STAIR, ...T_LINK.map(([a, b, z0, z1]) => rect(a, b, z0, z1))], [[33, -12], [54, -12], [31, -35]].map((v) => turned(TORNEN, v))),
  house('Citadellet, Lindholmen', CITADEL, turned(CITADEL, [12, -9]), [30.8, -31], citadel, [C_RING, C_BLOCK, C_GLASS, ...C_POSTS.map(([x, z]) => rect(x - 0.1, x + 0.1, z - 0.1, z + 0.1))], [turned(CITADEL, [30.8, -26])]),
];
