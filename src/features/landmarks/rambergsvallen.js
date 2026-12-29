// Rambergsvallen at Hjalmar Brantingsgatan, 2015: a football ground with four low stands under one grey roof that rises towards the pitch, on an
// open frame of raw concrete, with cut corners and a pair of tall lamp posts at each of them. The changing rooms stand out at the south side.
// Plan and heights of the roof: the city's base map, which has its edges in three dimensions. The strip of clear sheet, the pitch and the masts: the
// aerial photos of 2021 and 2025; how far the masts lean in them against the roof gives their 40 m, good to a few metres. The frame, the seats, the beams and the lamps: a photo from the air and one from a seat.
// Guesses: what is behind the posts, the front of the changing rooms, and the pattern of the seats. Names and adverts are left out.
// The pitch with its lines and goals is not here: src/features/pitches.js lays it.
// Local frame: x along the pitch (east-north-east), z across it (south), y = 0 on the ground east of it, a little above the pitch.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, rect } from './facade.js';
import { DOWN, UP, range } from './boards.js';

const RAW = paint('#a3a29b', 'ochre'), EDGE = paint('#b3b2ac', 'ochre'), STEP = paint('#a3a29d', 0), RISER = paint('#8f8e8a', 0), SHADE = paint('#4a4b4b', 0), DARK = paint('#25282a', 0);
const ROOF = paint('#8b8e8d', 'copper'), UNDER = paint('#8f9698', 0), CLEAR = [paint('#c5ced2', 0), paint('#b4c0c6', 0)], RIM = paint('#d3d5d3', 0), STEEL = paint('#d5d8d7', 0), RAIL = paint('#8f9697', 0);
const SEATS = [paint('#363936', 52), paint('#c3c5bf', 52), paint('#6f726d', 52)], AISLE = paint('#c9a62f', 0), DOOR = paint('#8b3a32', 0), GATE = paint('#7d8385', 37), LAMP = paint('#f0f3f4', 42), PANE = paint('#74857a', 'pane');

// Seats: never more blue than green, or the paint mixes them with teal and orange, as on Ullevi.
const HX = 71.2, HZ = 51.6, NOTCH = 6.4, IN = 3.6; // half the roof along and across; a square of 6.4 m is cut out of each corner, with its inner corner cut off
const HIP = (NOTCH + IN) / 2;                     // metres in where the cut meets the hip
const BACK = 3.5, FRONT = 13.9, RECESS = HIP;     // metres in from the eaves: back wall of the stands, their front, the wall behind the posts
const SHEET = 9.1, LIP = 12.9;                    // where the clear sheet begins, and the edge over the seats
const BAND = [5.9, 6.8], SEAT = [1.1, 5.3];       // concrete beam on the posts; first and last row
const roofAt = (d) => 7.8 + (d * 2.1) / LIP;
const MAST = 40;

/** The four sides: which way the side runs, which way it looks, how long it is and how far out. */
const SIDES = [{ id: 'n', a: [1, 0], n: [0, -1], len: HX, far: HZ }, { id: 'e', a: [0, 1], n: [1, 0], len: HZ, far: HX }, { id: 's', a: [-1, 0], n: [0, 1], len: HX, far: HZ }, { id: 'w', a: [0, -1], n: [-1, 0], len: HZ, far: HX }];
const spot = (s, t, d) => [s.a[0] * t + s.n[0] * (s.far - d), s.a[1] * t + s.n[1] * (s.far - d)];
/** Half the length of a side, `d` metres in from the eaves: up to the notch, or to the hip. */
const half = (s, d) => s.len - (d < IN ? NOTCH : Math.max(d, NOTCH + IN - d));
const POSTS = SIDES.flatMap((s) => { const n = s.len === HX ? 14 : 9, l = half(s, 0) - 0.6; return range(n + 1).map((i) => ({ s, t: -l + (2 * l * i) / n })); });
const box = (s, t0, t1, d0, d1) => [spot(s, t0, d0), spot(s, t1, d0), spot(s, t1, d1), spot(s, t0, d1)];
const ANNEX = rect(-34.9, 34.7, HZ - 1, 64.2), HALL = rect(-13.7, 14, 64.2, 70.4);
const inAnnex = ({ s, t }) => s.id === 's' && Math.abs(t) < 35;
/** The feet of the lamp posts: two at each cut corner, a little outside the roof. */
const CORNERS = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([x, z]) => ({ x, z, feet: [-2.2, 2.2].map((o) => [x * (HX - HIP + 0.9 + o * 0.707), z * (HZ - HIP + 0.9 - o * 0.707)]) }));

/** What stops a bike: the stands from the wall behind the posts to the first row, which close the pitch in as the locked gates do, and the walls of the cut corners. */
const STANDS = [...SIDES.map((s) => { const [a, b] = [half(s, RECESS), half(s, FRONT)]; return [spot(s, -a, RECESS), spot(s, a, RECESS), spot(s, b, FRONT), spot(s, -b, FRONT)]; }),
  ...CORNERS.map(({ x, z }) => [[NOTCH, IN], [HIP, HIP], [IN, NOTCH], [HIP + 1.4, HIP + 1.4]].map(([u, v]) => [x * (HX - u), z * (HZ - v)])),
  ...CORNERS.flatMap(({ x, z }) => [rect(NOTCH, NOTCH + 0.3, 0, IN + 0.3), rect(0, IN + 0.3, NOTCH, NOTCH + 0.3)].map((r) => r.map(([u, v]) => [x * (HX - u), z * (HZ - v)])))];

export default [
  { name: 'Rambergsvallen', at: [-2160, -1378], origin: [-2148.4, -1335.1], heading: 15.2, door: [HX + 3, 0], open: true, hollow: true, fine: true, build, tall: MAST,
    solids: [ANNEX, HALL, ...STANDS, ...POSTS.filter((v) => !inAnnex(v)).map(({ s, t }) => box(s, t - 0.25, t + 0.25, 0.25, 0.85)), ...CORNERS.flatMap((c) => c.feet).map(([x, z]) => rect(x - 0.45, x + 0.45, z - 0.45, z + 0.45))] },
];

function build(p, f, drop, ground) {
  const foot = -drop - 0.5;
  /** A strip along a side between two lines [metres in, height], over its whole length or from t0 to t1. */
  const strip = (s, hex, [d0, y0], [d1, y1], n, t0, t1) => {
    const q = (t, d, y, sign) => { const [x, z] = spot(s, t ?? sign * half(s, d), d); return [x, y, z]; };
    f.quad(hex, q(t0, d0, y0, -1), q(t1, d0, y0, 1), q(t1, d1, y1, 1), q(t0, d1, y1, -1), n);
  };
  for (const s of SIDES) {
    const out = [s.n[0], 0, s.n[1]], inw = [-s.n[0], 0, -s.n[1]];
    roof(s, strip, out, inw);
    under(p, s, strip, out, foot, ground);
    stand(s, strip, inw, ground);
  }
  corners(f, foot);
  for (const { s, t } of POSTS) if (!inAnnex({ s, t })) pillar(p, f, s, t, foot);
  for (const s of SIDES) for (let i = 0, n = s.len === HX ? 14 : 9, l = half(s, BACK) - 7; i <= n; i++) bracket(f, s, -l + (2 * l * i) / n);
  annex(p, f, foot, ground);
  for (const c of CORNERS) mast(p, f, c, foot);
  // A dark screen across the south-east corner, and the two benches of the teams.
  { const [x, z] = [HX - 11.5, HZ - 11.5], d = 2.3, q = (o, y) => [x + o * 0.707, y, z - o * 0.707]; for (const n of [-1, 1]) f.quad(DARK, q(-d, 5), q(d, 5), q(d, 8), q(-d, 8), [n, 0, n]); }
  for (const x of [-22.5, 43.5]) { const z = 37.2, y = ground(x, z); p.block(x - 3.7, x + 3.7, y, y + 0.45, z - 0.2, z + 0.5, SEATS[0]); for (const n of [-1, 1]) { f.quad(CLEAR[0], [x - 3.8, y, z + 0.8], [x + 3.8, y, z + 0.8], [x + 3.8, y + 1.7, z + 0.6], [x - 3.8, y + 1.7, z + 0.6], [0, 0, n]); f.quad(CLEAR[1], [x - 3.8, y + 1.7, z + 0.6], [x + 3.8, y + 1.7, z + 0.6], [x + 3.8, y + 2, z - 0.7], [x - 3.8, y + 2, z - 0.7], [0, n, 0]); } }
}

function roof(s, strip, out, inw) {
  const lines = [0, IN, HIP, SHEET].map((d) => [d, roofAt(d)]);
  for (const [a, b] of lines.slice(1).map((v, i) => [lines[i], v])) { strip(s, ROOF, a, b, UP); strip(s, UNDER, [a[0], a[1] - 0.25], [b[0], b[1] - 0.25], DOWN); }
  strip(s, RIM, [0, roofAt(0) - 0.25], lines[0], out);
  // The clear sheet over the first rows, in ribs, with a white edge.
  const l = half(s, SHEET), n = Math.round(l / 0.9);
  for (let i = 0; i < 2 * n; i++) { // the last ones run out on the hip
    const t0 = -l + (l * i) / n, t1 = t0 + l / n, most = half(s, LIP), c = (t) => Math.max(-most, Math.min(most, t));
    for (const [y, dir] of [[0, UP], [-0.12, DOWN]]) if (Math.abs(t0 + t1) / 2 < most) strip(s, CLEAR[i % 2], [SHEET, roofAt(SHEET) + y], [LIP, roofAt(LIP) + y], dir, c(t0), c(t1));
  }
  strip(s, UNDER, [SHEET, roofAt(SHEET) - 0.25], [SHEET, roofAt(SHEET)], inw);
  strip(s, RIM, [LIP, roofAt(LIP) - 0.22], [LIP, roofAt(LIP)], inw);
}

/** Outside: the beam on the posts with a dark gap under the roof, and a deep shadow with doors behind the posts. */
function under(p, s, strip, out, foot, ground) {
  const [lo, hi] = BAND;
  strip(s, EDGE, [0.1, lo], [0.1, hi], out); strip(s, EDGE, [0.1, hi], [0.5, hi], UP); strip(s, DARK, [0.5, hi], [0.5, roofAt(0.5) - 0.2], out);
  strip(s, SHADE, [0.1, lo], [IN, lo], DOWN); // under the gallery it is lower
  strip(s, SHADE, [IN, SEAT[1] - 0.1], [IN, lo], out); strip(s, SHADE, [IN, SEAT[1] - 0.1], [RECESS, SEAT[1] - 0.1], DOWN);
  strip(s, RAW, [RECESS, foot], [RECESS, SEAT[1] - 0.1], out);
  const l = half(s, RECESS) - 4, n = Math.round(l / 2.3);
  for (let i = 0; i < 2 * n; i++) {
    const t = -l + (l * (i + 0.5)) / n, kind = (i * 7 + s.id.charCodeAt(0)) % 11;
    if (kind > 7 || inAnnex({ s, t })) continue;
    const w = kind < 4 ? 1.05 : kind < 6 ? 0.8 : 0.5, h = kind < 4 ? 2.9 : 2.2, y = ground(...spot(s, t, RECESS)) + 0.03;
    strip(s, kind < 3 ? DARK : kind < 4 ? GATE : kind < 6 ? ROOM : DOOR, [RECESS - 0.04, y], [RECESS - 0.04, y + h], out, t - w, t + w);
  }
}

/** The notches at the corners: beam, gap and roof edge go on round them. */
function corners(f, foot) {
  for (const { x, z } of CORNERS) {
    const line = [[NOTCH, 0], [NOTCH, IN], [HIP, HIP], [IN, NOTCH], [0, NOTCH]].map(([u, v]) => ({ at: [x * (HX - u), z * (HZ - v)], y: roofAt(Math.min(u, v)) })), dirs = [[x, 0], [x, z], [x, z], [0, z]];
    dirs.forEach(([u, v], i) => {
      const [a, b] = [line[i], line[i + 1]], n = [u, 0, v];
      const q = (hex, lo, hi, k = 0) => f.quad(hex, ...[[a, lo[0]], [b, lo[1]], [b, hi[1]], [a, hi[0]]].map(([e, h]) => [e.at[0] - u * k, h, e.at[1] - v * k]), n);
      q(RIM, [a.y - 0.25, b.y - 0.25], [a.y, b.y]); q(EDGE, [foot, foot], [BAND[1], BAND[1]], 0.07); q(DARK, [BAND[1], BAND[1]], [a.y - 0.2, b.y - 0.2], 0.1);
      f.quad(RAW, ...[[a, foot], [b, foot], [b, b.y - 0.2], [a, a.y - 0.2]].map(([e, h]) => [e.at[0] - u * 0.15, h, e.at[1] - v * 0.15]), [-u, 0, -v]); // its back, seen from the pitch
    });
  }
}

function pillar(p, f, s, t, foot) {
  const [a, b] = [spot(s, t - 0.25, 0.25), spot(s, t + 0.25, 0.85)], xs = [a[0], b[0]].sort((u, v) => u - v), zs = [a[1], b[1]].sort((u, v) => u - v);
  p.block(xs[0], xs[1], foot, BAND[0], zs[0], zs[1], EDGE);
}

/** Inside: a wall in front, rows of black, grey and white seats between yellow stairs, a gallery with a back wall. Where they stand there are bare steps. */
function stand(s, strip, inw, ground) {
  const tilt = [inw[0] * 3, 9, inw[2] * 3], low = Math.min(...[-1, 0, 1].map((t) => ground(...spot(s, t * half(s, FRONT), FRONT))));
  const last = BACK + 1.6, y = (d) => SEAT[0] + ((FRONT - 0.3 - d) * (SEAT[1] - SEAT[0])) / (FRONT - 0.3 - last);
  strip(s, RAW, [FRONT, low - 0.5], [FRONT, 1.15], inw); strip(s, DARK, [FRONT + 0.02, 0.2], [FRONT + 0.02, 0.95], inw); strip(s, STEP, [FRONT, 1.15], [FRONT - 0.3, SEAT[0]], UP);
  for (const [h, w] of [[1.45, 0.05], [1.75, 0.06]]) strip(s, RAIL, [FRONT - 0.1, h], [FRONT - 0.1, h + w], inw);
  strip(s, RAW, [FRONT - 0.3, SEAT[0]], [last, SEAT[1]], tilt); // the steps themselves; the seats lie on them
  strip(s, STEP, [last, SEAT[1]], [BACK, SEAT[1]], UP); strip(s, RAW, [BACK, SEAT[1]], [BACK, roofAt(BACK) - 0.2], inw);
  const l = half(s, FRONT), n = Math.round((2 * l) / 9), rows = 4, d = (k) => FRONT - 0.5 - ((FRONT - 0.7 - last) * k) / rows, lift = (k) => [d(k), y(d(k)) + 0.05];
  for (let i = 0; i < n; i++) {
    const t0 = -l + (2 * l * i) / n + 0.6, w = (2 * l) / n - 1.2, bare = (s.id === 'e' && i < n / 2) || (s.id === 'w' && i >= n - 3);
    if (i) strip(s, AISLE, lift(0), lift(rows), tilt, t0 - 1.1, t0 - 0.1);
    if (bare) { for (let k = 1; k < 9; k++) { const v = FRONT - 0.5 - ((FRONT - 0.7 - last) * k) / 9; strip(s, RISER, [v, y(v) + 0.02], [v - 0.3, y(v - 0.3) + 0.02], tilt, t0, t0 + w); } continue; }
    for (let k = 0; k < rows; k++) for (let j = 0; j < 3; j++) { const h = Math.sin(i * 12.9 + k * 78.2 + j * 37.7 + s.len) * 43758.5, v = h - Math.floor(h); strip(s, SEATS[v < 0.45 ? 0 : v < 0.8 ? 1 : 2], lift(k), lift(k + 1), tilt, t0 + (w * j) / 3, t0 + (w * (j + 1)) / 3); }
    if (s.id === 's') strip(s, i % 3 ? PANE : ROOM, [BACK + 0.05, SEAT[1] + 0.9], [BACK + 0.05, SEAT[1] + 1.9], inw, t0, t0 + w); // rooms with a view, over the changing rooms
    else strip(s, DARK, [BACK + 0.05, SEAT[1] + 1.1], [BACK + 0.05, SEAT[1] + 1.8], inw, t0 + 1, t0 + w - 1);
  }
}

/** A beam under the roof, deep at the back and thin at the edge, on a short post on the gallery. */
function bracket(f, s, t) {
  const w = 0.17, line = [[BACK + 0.5, 1.1], [SHEET, 0.7], [LIP - 0.5, 0.3]], side = [s.a[0], 0, s.a[1]], q = (o, d, y) => { const [x, z] = spot(s, t + o, d); return [x, y, z]; };
  for (let i = 1; i < line.length; i++) {
    const [[d0, h0], [d1, h1]] = [line[i - 1], line[i]], y0 = roofAt(d0) - 0.2, y1 = roofAt(d1) - 0.2;
    f.quad(EDGE, q(-w, d0, y0 - h0), q(w, d0, y0 - h0), q(w, d1, y1 - h1), q(-w, d1, y1 - h1), DOWN);
    for (const o of [-1, 1]) f.quad(EDGE, q(o * w, d0, y0 - h0), q(o * w, d1, y1 - h1), q(o * w, d1, y1), q(o * w, d0, y0), side.map((v) => v * o));
  }
  for (const o of [-1, 1]) f.quad(EDGE, q(o * w, BACK, SEAT[1]), q(o * w, BACK + 0.8, SEAT[1]), q(o * w, BACK + 0.8, roofAt(BACK) - 0.2), q(o * w, BACK, roofAt(BACK) - 0.2), side.map((v) => v * o));
  f.quad(EDGE, q(-w, BACK + 0.8, SEAT[1]), q(w, BACK + 0.8, SEAT[1]), q(w, BACK + 0.8, roofAt(BACK) - 0.2), q(-w, BACK + 0.8, roofAt(BACK) - 0.2), [-s.n[0], 0, -s.n[1]]);
}

/** The changing rooms: a flat grey house of raw concrete along the south side, with a lower part in the middle. */
function annex(p, f, foot, ground) {
  p.prism(ANNEX, foot, 7.45, RAW, ROOF); p.prism(HALL, foot, 7.4, RAW, ROOF);
  for (const [r, y] of [[ANNEX, 7.45], [HALL, 7.4]]) f.walls(p.grow(r, 0.06), y - 0.35, y + 0.12, RIM);
  const front = (z, x0, x1, hex, y0, y1) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]);
  for (const [z, x0, x1] of [[64.24, -28.5, -16.2], [64.24, 16, 31], [70.44, -11.5, 11]]) {
    const n = Math.round((x1 - x0) / 3), g = ground((x0 + x1) / 2, z);
    for (const i of range(n)) { const a = x0 + ((x1 - x0) * i) / n + 0.15, b = x0 + ((x1 - x0) * (i + 1)) / n - 0.15; front(z, a, b, z > 70 || i % 3 ? [ROOM, PANE][i % 2] : GATE, g + 0.05, g + 2.7); if (z < 70) front(z, a, b, i % 2 ? PANE : ROOM, g + 4.1, g + 5.6); }
  }
  for (const [x, z, w, d, h] of [[-24.2, 53, 3.6, 3.8, 1], [17, 54.2, 2.2, 1.4, 0.7], [27.3, 56.3, 1.3, 3.6, 0.9], [32.2, 54.2, 1.6, 2, 0.8]]) p.block(x - w / 2, x + w / 2, 7.45, 7.45 + h, z - d / 2, z + d / 2, RAIL);
  p.cyl(0.9, 0.9, 0.6, 12, RAIL, -0.6, 7.7, 65.6);
}

/** Two tapered posts with a rack of lamps across them, turned to the middle of the pitch. */
function mast(p, f, { x, z, feet }, foot) {
  const mid = [0, 1].map((i) => (feet[0][i] + feet[1][i]) / 2), tops = feet.map((v) => v.map((q, i) => q + (mid[i] - q) * 0.25)), len = Math.hypot(...mid), inw = mid.map((v) => -v / len), side = [x * 0.707, -z * 0.707];
  feet.forEach(([a, b], i) => p.limb([a, foot, b], [tops[i][0], MAST - 0.5, tops[i][1]], 0.42, 0.26, STEEL, 10));
  for (const y of [9, MAST - 4.2]) { const q = (i) => feet[i].map((v, k) => v + (tops[i][k] - v) * (y / MAST)); p.limb([q(0)[0], y, q(0)[1]], [q(1)[0], y, q(1)[1]], 0.16, 0.16, STEEL, 8); }
  for (const row of range(4)) {
    const y = MAST - 3.4 + row * 1.05, at = (o, k, h = 0) => [mid[0] + side[0] * o + inw[0] * k, y + h, mid[1] + side[1] * o + inw[1] * k];
    p.limb(at(-3, 0.45), at(3, 0.45), 0.07, 0.07, RAIL, 5);
    for (const i of range(7)) { const o = -2.7 + i * 0.9; p.limb(at(o, 0.5, 0.1), at(o, 0.85, -0.12), 0.3, 0.36, RAIL, 8); p.limb(at(o, 0.85, -0.12), at(o, 0.89, -0.145), 0.33, 0.33, LAMP, 8); }
  }
}
