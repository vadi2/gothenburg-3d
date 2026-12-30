// Regionens Hus: the station of the Bergslagsbanan railway, a white palace of 1881 under roofs of green copper, and behind it the region's offices of glass: a tower
// of fifteen floors with round corners, whose bands pass from dark green at the foot to white at the top, and a long low wing covered with solar panels.
// The outline is the map's; heights are the city's base map's, less the ground; roofs are read off its aerial photo of 2025, the fronts off the architects' photographs (looked at only).
// Guesses: the back and the ends of the station, how many windows its low parts have, the ground floor of the offices, how high the copper boxes in the yard are, and the walls of the machine yard by the tower.
// Local frame: x along the street to the north-east, z towards the street, y = 0 the pavement before the station's stairs.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { solar } from './gullbergsvass.js';
import { UNLIT, edges, rect } from './facade.js';
import { front, spread } from './haga-corners.js';
import { flatRoof, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const FRAME = flat('#20292a'), SEAM = flat('#3d4a49'), RIM = flat('#c9cbc4'), DECK = paint('#50585e', 'roofing'), PLANT = flat('#7d8486'), EARTH = paint('#6a5c40', 'roofing');
const MESH = ['#57412f', '#604732', '#4f392b', '#5a4838'].map((hex) => paint(hex, 'enamel')), RIB = flat('#4a3324'), PALE = flat('#7c644c'), DOOR = flat('#a06a4c');

// ---------- The offices
/** The colour of the glass bands at height y: three stops from the foot of the tower to its top. */
const STOPS = [[7, [0x1c, 0x33, 0x31]], [31, [0x64, 0x72, 0x6f]], [50, [0xbc, 0xc5, 0xc0]]];
function tone(y) {
  const i = y < STOPS[1][0] ? 0 : 1, [y0, a] = STOPS[i], [y1, b] = STOPS[i + 1], t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
  return paint(`#${a.map((v, k) => Math.round((v + (b[k] - v) * t) / 3) * 3).map((v) => v.toString(16).padStart(2, '0')).join('')}`, 'enamel');
}
/** Rectangle with round corners. */
const rounded = (x0, x1, z0, z1, r, n = 5) => [[x1 - r, z0 + r, -90], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, 90], [x0 + r, z0 + r, 180]].flatMap(([x, z, from]) => range(n + 1).map((i) => { const a = ((from + (i * 90) / n) * Math.PI) / 180; return [x + r * Math.cos(a), z + r * Math.sin(a)]; }));

/** A wall of glass up to `top`: a dark street floor (its foot high, as the ground rises behind the station), ribbons of windows [y0, y1] and between them smooth bands, `parts` steps of colour in each. */
function glassWall(f, e, top, foot, ribbons, seed, parts, step = 2.4) {
  const w = onWall(f, e, 0, seed), l = e.len, n = Math.round(l / step), round = l < 1.5;
  if (round) { w.quad(UNLIT, 0, l, -1.5, foot); w.box(FRAME, 0, l, foot - 0.35, foot, 0, 0.03, false); } else {
    w.quad(FRAME, 0, l, -1.5, 1.1);
    w.pane(0, l, 1.1, foot - 0.35, { d: 0, depth: 0.05, n, rails: [3.2], frame: FRAME, bar: 0.09, lit: 0.6, blinds: 0 }); w.quad(FRAME, 0, l, foot - 0.35, foot);
  }
  let y = foot;
  for (const [a, b] of [...ribbons, [top, top]]) {
    for (let k = 0, h = (a - y) / parts; k < parts; k++) w.quad(tone(y + h * (k + 0.5)), 0, l, y + h * k, y + h * (k + 1));
    if (b > a) { if (round) w.quad(UNLIT, 0, l, a, b); else w.pane(0, l, a, b, { depth: 0.05, n, frame: FRAME, reveal: FRAME, bar: 0.05, lit: 0.4, blinds: 0.04 }); }
    y = b;
  }
  if (!round) for (let i = 0; i <= n; i++) w.quad(SEAM, (l * i) / n - 0.014, (l * i) / n + 0.014, foot, top, 0.012);
}

const HIGH = 56, LOW = 20;
function offices(p, f) {
  let seed = 1201;
  const T = rounded(0, 36.6, -0.1, 17.3, 1.9), storey = 3.5, ribbons = range(14).map((k) => [53.55 - (13 - k) * storey - 1.2, 53.55 - (13 - k) * storey]);
  for (const e of edges(T)) glassWall(f, e, HIGH, 4.6, ribbons, seed++, 3);
  flatRoof(p, f, T, HIGH, { up: 0.6, edge: 2.2, coping: RIM, inside: PLANT, deck: DECK, busy: 0 });
  // Upon it, sunk behind the white rim: plant in a dark well, a low house, a mast
  p.prism(rect(23, 32.6, 5.4, 6.8), HIGH - 0.6, HIGH - 0.52, FRAME, FRAME); p.prism(rect(24, 33, 9.4, 13.2), HIGH - 0.6, HIGH + 0.7, PLANT, PLANT); p.prism(rect(27.4, 29.8, 3.2, 4.6), HIGH - 0.6, HIGH + 0.9, RIM, PLANT);
  p.cyl(0.55, 0.65, 0.5, 12, RIM, 8.6, HIGH - 0.35, 5.2); rod(f, [30, HIGH + 0.6, 11], [30, HIGH + 3.4, 11], 0.06, RIM); rod(f, [28.4, HIGH + 2.6, 11], [31.4, HIGH + 3.4, 11], 0.05, RIM);
  // The wing: two halves of five floors and a sunk slot between them; the same slot joins it to the tower
  const rows = [6.7, 10.45, 14.2, 17.95].map((y) => [y, y + 1.35]);
  for (const [x0, x1] of [[40.8, 84.6], [88.7, 132.4]]) {
    const R = rect(x0, x1, -0.2, 17.3);
    edges(R).forEach((e) => glassWall(f, e, LOW, 4.3, rows, seed++, 1));
    flatRoof(p, f, R, LOW, { up: 0.1, edge: 0.3, coping: PLANT, deck: DECK, busy: 0 });
  }
  solar(f, LOW, [41.4, 89.3].flatMap((x) => range(10).map((i) => [x + i * 4.25, x + i * 4.25 + 4.1, 0.4, 16.9]))); // in blocks, a gap between them
  for (const [x0, x1] of [[36.5, 40.9], [84.5, 88.8]]) {
    const R = rect(x0, x1, 2.6, 15.35), E = edges(R);
    for (const i of [0, 2]) { const w = onWall(f, E[i], 0, seed++); for (let k = 0, y = 0.1; k < 5; k++, y += 3.9) { w.pane(0, w.len, y, y + 3.45, { d: 0, depth: 0.04, n: 3, rails: [y + 2.5], frame: FRAME, bar: 0.08, lit: 0.6, blinds: 0 }); w.quad(FRAME, 0, w.len, y + 3.45, y + 3.9); } w.quad(FRAME, 0, w.len, -1.5, 0.1); w.quad(FRAME, 0, w.len, 0.1, 1.1, 0.02); }
    flatRoof(p, f, R, 19.6, { up: 0.1, edge: 0.2, coping: FRAME, deck: DECK, busy: 0 });
  }
  p.prism(rect(84.9, 88.4, 4.6, 9.6), 19.5, 21.3, PLANT, PLANT);
}

/** A roof of glass at the tower's foot. */
function porch(p) { p.prism(rect(2.7, 14.8, 17.3, 19.6), 4.5, 4.65, FRAME, DECK); }

/** The boxes of pierced copper sheet in the yard and the passages of glass that join them to both houses. */
const BOXES = [[9.8, 36], [45.7, 53.2], [72.2, 91.1], [112.8, 120.3]], PASSAGES = [[14.8, 29.3, 17.2, 19.7], [48.3, 50.7, 17.2, 19.7], [47.1, 50.3, 27, 30.5], [74.6, 79.5, 17.2, 19.7], [86.1, 89.5, 27, 29.8], [115.3, 117.8, 17.2, 19.7], [114.9, 118.1, 27, 30.5]];
function yard(p, f) {
  const TOP = 5.2;
  BOXES.forEach(([x0, x1], box) => {
    const R = rect(x0, x1, 19.6, 27.1);
    for (const e of edges(R)) {
      const w = onWall(f, e, 0, 1); w.quad(MESH[0], 0, e.len, -1.5, 0.1);
      const n = Math.round(e.len / 0.62), s = e.len / n;
      for (let k = 0; k < n; k++) { // sheets of unlike copper; the rows of holes in them as fine lines, paler above, where the light comes through
        const copperOf = (v) => MESH[Math.floor(hash01(k * 31 + v * 7 + Math.round(x0)) * 4)]; w.quad(copperOf(1), k * s, (k + 1) * s, 0.1, 3.75); w.quad(copperOf(2), k * s, (k + 1) * s, 3.75, TOP);
      }
      for (let y = 0.32; y < TOP - 0.1; y += 0.22) w.quad(y > 3.8 && y < 4.8 ? PALE : RIB, 0.05, e.len - 0.05, y, y + 0.07, 0.008);
      for (let i = 0; i <= n; i++) w.quad(RIB, (e.len * i) / n - 0.02, (e.len * i) / n + 0.02, 0, TOP, 0.012); w.quad(RIB, 0, e.len, 3.72, 3.78, 0.013); w.quad(RIB, 0, e.len, -0.2, 0.12, 0.014);
    }
    // The first, beside the tower, is open above: machines stand in it. Earth lies on the others.
    flatRoof(p, f, R, TOP, { up: box ? 0.25 : 1.4, edge: 0.15, coping: RIB, deck: box ? EARTH : DECK, busy: 0 });
    if (!box) for (let k = 0; k < 8; k++) { const x = x0 + 2.2 + k * 3.1, z = k % 3 ? 21.8 : 24.6; p.box(2, 1.1, 2.4, PLANT, x, TOP - 0.8, z); p.cyl(0.6, 0.6, 0.12, 12, FRAME, x, TOP - 0.2, z); }
  });
  PASSAGES.forEach(([x0, x1, z0, z1], i) => {
    const R = rect(x0, x1, z0, z1);
    for (const k of [1, 3]) { const w = onWall(f, edges(R)[k], 0, 1301 + i); w.quad(FRAME, 0, w.len, -1.5, 0.7); w.pane(0, w.len, 0.7, 3.7, { d: 0, depth: 0.03, n: 2, rails: [2.95], frame: k === 1 ? DOOR : FRAME, bar: 0.09, lit: 1, blinds: 0 }); }
    p.prism(p.grow(R, 0.02), 3.7, 3.9, FRAME, DECK);
  });
}

// ---------- The station
const WALL = paint('#d6d7d0', 'ochre'), TRIM = paint('#e2e3dd', 'ochre'), JOINT = flat('#aeb0aa'), FOOT = paint('#bdbdb5', 'granite'), SASH = flat('#23302f'), LEAF = paint('#6a4a30', 'wood');
const GREEN = paint('#8fae9b', 'copper'), GREEN2 = paint('#7d9d8b', 'copper'), IRON = flat('#25292b'), PIPE = flat('#c6c8c2'), FACE = flat('#343c42');
const SILL = 1.95, COURSE = 6.1, GLASS = { frame: SASH, bar: SASH, fw: 0.07, out: 0.01, thick: 0.03, depth: 0.24, lit: 0.35 };
// Its parts: [x0, x1, z0, z1, eaves, walls that show (0 back, 1 right, 2 street, 3 left), axes on the long and on the short side]
const PARTS = [
  [42.9, 54.7, 29.8, 50.4, 11.2, [0, 1, 2, 3], 3, 5], [54.7, 77.6, 30.4, 46.7, 10.2, [0, 2], 6, 0], [98.1, 121, 30.3, 46.4, 10.2, [0, 2], 6, 0], [121, 132.8, 29.6, 50.2, 11.2, [0, 1, 2, 3], 3, 5],
];
const MID = [77.6, 98.1, 29.7, 49.1], EAVES = 13.3, C = 87.85;

/** Arched window with a moulded ring and a keystone. */
function arched(f, F, t, y, w, h, o = {}) {
  F.window(t, y, w, h, { ...GLASS, arch: true, bars: [2, 3], ...o });
  const r = w / 2 + 0.07, top = y + h - w / 2, n = 10, q = (i, d) => { const a = (i * Math.PI) / n; return [t - Math.cos(a) * d, top + Math.sin(a) * d]; }, w3 = onWall(f, F.e, 0, 1), N = w3.N;
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [q(i, r), q(i + 1, r), q(i + 1, r + 0.2), q(i, r + 0.2)].map(([u, v]) => w3.P(u, v, 0.07)); f.quad(TRIM, a, b, c, d, N); f.quad(TRIM, d, c, w3.P(...q(i + 1, r + 0.2), 0), w3.P(...q(i, r + 0.2), 0), UP); }
  F.block(t, 0.3, y + h + 0.02, y + h + 0.42, 0.16, TRIM); F.keep(t - r - 0.2, t + r + 0.2, top, y + h + 0.4);
}

/** One wall of the station: a foot of granite, a jointed ground floor with arched windows, a course, an upper floor under straight hoods, a cornice on brackets. */
function wall(f, e, eaves, axes, o = {}) {
  const F = front(f, e), l = e.len;
  f.quad(WALL, [e.a[0], -1.5, e.a[1]], [e.b[0], -1.5, e.b[1]], [e.b[0], eaves, e.b[1]], [e.a[0], eaves, e.a[1]], [e.n[0], 0, e.n[1]]);
  F.block(l / 2, l + 0.1, -1.5, 1.05, 0.12, FOOT);
  const ts = o.at ?? spread(l * 0.03, l * 0.97, axes);
  for (const t of ts) {
    arched(f, F, t, SILL, 1.35, 3.1); F.block(t, 1.8, SILL - 0.2, SILL - 0.05, 0.16, TRIM);
    const h = Math.min(2.2, eaves - 8.4); F.window(t, 7.15, 1.2, h, { ...GLASS, bars: [1, 2] }); F.block(t, 1.7, 6.95, 7.08, 0.14, TRIM);
    for (const s of [-1, 1]) F.block(t + s * 0.78, 0.2, 7.08, 7.15 + h + 0.2, 0.06, TRIM);
    F.hood(t, 7.15 + h + 0.2, 1.95, TRIM);
  }
  for (const t of o.doors ?? []) arched(f, F, t, 0.9, 1.6, 4.3, { bars: [1, 2] });
  for (const t of o.low ?? []) { arched(f, F, t, SILL, 1.45, 3.2); F.block(t, 1.9, SILL - 0.2, SILL - 0.05, 0.16, TRIM); }
  F.lines(range(11).map((i) => 1.5 + i * 0.42), 0.03, JOINT);
  F.block(l / 2, l + 0.2, COURSE, COURSE + 0.2, 0.16, TRIM); F.block(l / 2, l + 0.1, COURSE + 0.2, COURSE + 0.42, 0.08, TRIM);
  F.block(l / 2, l + 0.1, eaves - 1, eaves - 0.86, 0.1, TRIM); F.brackets(eaves - 0.52, eaves - 0.22, 0.62, 0.24, 0.42, TRIM); F.block(l / 2, l + 1.1, eaves - 0.22, eaves, 0.6, TRIM);
  return F;
}

/** Hipped copper roof with a flat top, `inset` metres in from the walls. */
function copper(p, f, ring, y, inset, rise) {
  const top = p.grow(ring, -inset); f.slope(p.grow(ring, 0.62), top, y, y + rise, GREEN); f.quad(GREEN2, ...top.map(([x, z]) => [x, y + rise, z]), UP);
  f.band(ring, y, y + 0.1, 0.63, GREEN2);
}
const turret = (p, x, z, y, w = 1) => { p.box(w, 1.5, w, GREEN2, x, y + 0.5, z); p.box(w + 0.3, 0.14, w + 0.3, GREEN, x, y + 1.3, z); };

/** A wall that runs from z0 to z1 at x and looks to n, for wall(). */
const along = (x, z0, z1, n) => ({ a: [x, n[0] > 0 ? z0 : z1], b: [x, n[0] > 0 ? z1 : z0], len: z1 - z0, n });

function station(p, f) {
  for (const [x0, x1, z0, z1, eaves, sides, n, m] of PARTS) {
    const R = rect(x0, x1, z0, z1), E = edges(R);
    for (const i of sides) {
      const e = E[i];
      if (m && i % 2) { // the end houses: of their inner sides one sees what stands out before the low part, a strip behind it and what rises over it
        const west = x0 < 50, low = PARTS[west ? 1 : 2];
        if (west === (i === 1)) {
          const x = west ? x1 : x0, n = [west ? 1 : -1, 0], w = onWall(f, e, 0, 1);
          wall(f, along(x, low[3] - 0.1, z1, n), eaves, 1); w.quad(WALL, 0, w.len, 9.9, eaves, -0.02); f.quad(WALL, [x, -1.5, z0], [x, -1.5, low[2] + 0.1], [x, eaves, low[2] + 0.1], [x, eaves, z0], [n[0], 0, 0]);
          continue;
        }
        wall(f, e, eaves, m); continue;
      }
      wall(f, e, eaves, n);
    }
    copper(p, f, R, eaves, m ? 4.2 : 5.4, m ? 2.1 : 2.4);
  }
  for (const [x, z] of [[47, 37], [50.4, 43], [64, 37.4], [71, 39.4], [106, 38], [113, 37.4], [125, 36], [129, 42]]) turret(p, x, z, x > 54 && x < 122 ? 12.4 : 13.1);
  // The middle: a storey more, its street side in five axes; the outer two stand out a little under blocks of their own
  const [x0, x1, z0, z1] = MID, R = rect(x0, x1, z0, z1), E = edges(R);
  const upper = (F, ts) => { for (const t of ts) for (const s of [-0.5, 0.5]) { F.window(t + s, 10.35, 0.62, 1.75, { ...GLASS, bars: [0, 1] }); } for (const t of ts) { F.block(t, 2.1, 10.12, 10.26, 0.12, TRIM); F.block(t, 2, 12.18, 12.28, 0.08, TRIM); } };
  { // to the street
    const e = E[2], l = e.len, side = [l / 2 - 8.1, l / 2 + 8.1], mid = [l / 2 - 3.5, l / 2, l / 2 + 3.5], F = wall(f, e, EAVES, 0, { at: [], doors: mid, low: side });
    for (const t of side) {
      F.window(t, 7.05, 1.3, 2.25, { ...GLASS, bars: [1, 2] }); F.block(t, 1.9, 6.85, 6.98, 0.16, TRIM); F.hood(t, 9.42, 2.3, TRIM, 'tri', 0.55); for (const s of [-1, 1]) F.block(t + s * 0.86, 0.24, 6.98, 9.42, 0.08, TRIM);
      for (const s of [-1, 1]) F.block(t + s * 1.85, 0.55, 6.55, 12.2, 0.1, TRIM); // flat pillars at both sides of the outer axes
    }
    for (const t of mid) { arched(f, F, t, 7, 1.3, 2.75); F.block(t, 2.5, 6.6, 6.98, 0.12, TRIM); F.block(t, 2.4, 9.92, 10.02, 0.12, TRIM); F.block(t, 0.34, 5.45, 6.1, 0.3, TRIM); }
    upper(F, [...side, ...mid]);
    // The leaves go among the thin things: a window cuts out what stands in it among the walls
    for (const t of mid) { const w = onWall(f, e, 0, 1); (f.fine ?? f).quad(t === l / 2 ? LEAF : SASH, w.P(t - 0.68, 0.95, -0.12), w.P(t + 0.68, 0.95, -0.12), w.P(t + 0.68, 3.2, -0.12), w.P(t - 0.68, 3.2, -0.12), w.N); }
    for (const t of [l / 2 - 1.75, l / 2 + 1.75, l / 2 - 5.9, l / 2 + 5.9]) { const w = onWall(f, e, 0, 1); rod(f, w.P(t, 3.1, 0), w.P(t, 3.45, 0.6), 0.035, IRON); p.cyl(0.19, 0.11, 0.42, 6, IRON, w.P(t, 0, 0.6)[0], 3.62, w.P(t, 0, 0.6)[2]); }
  }
  { // to the yard, and what rises over the low parts at both ends
    const e = E[0], F = wall(f, e, EAVES, 5); upper(F, spread(e.len * 0.03, e.len * 0.97, 5));
    for (const i of [1, 3]) { const w = onWall(f, E[i], 0, 1); w.quad(WALL, 0, w.len, -1.5, EAVES, -0.02); w.box(TRIM, 0, w.len, EAVES - 0.22, EAVES, 0, 0.6); w.box(TRIM, 0, w.len, EAVES - 1, EAVES - 0.86, 0, 0.1); const G = front(f, E[i]); G.brackets(EAVES - 0.52, EAVES - 0.22, 0.62, 0.24, 0.42, TRIM); }
    wall(f, along(x1, PARTS[2][3] - 0.1, z1, [1, 0]), EAVES, 0); wall(f, along(x0, PARTS[1][3] - 0.1, z1, [-1, 0]), EAVES, 0); // the corners towards the street
  }
  for (const [e, t] of [[E[2], 0.35], [E[2], E[2].len - 0.35], [E[0], 0.35], [E[0], E[0].len - 0.35]]) f.drain(e, t, 0, EAVES - 0.4, { out: 0.12, hex: PIPE });
  copper(p, f, R, EAVES, 6.2, 3.1);
  for (const x of [x0 + 2.2, x1 - 2.2]) { p.prism(rect(x - 1.9, x + 1.9, z1 - 1.4, z1 + 0.1), EAVES, EAVES + 0.95, TRIM, GREEN2); f.pediment(x, z1 + 0.1, 0, 1, 3, EAVES + 0.95, 0.65, 0.8, TRIM, TRIM, GREEN2, 0.12); p.box(0.45, 1.3, 0.3, TRIM, x, EAVES + 0.75, z1 + 0.2); f.tri(TRIM, [x - 2, EAVES + 0.9, z1 - 0.69], [x + 2, EAVES + 0.9, z1 - 0.69], [x, EAVES + 1.9, z1 - 0.69], [0, 0, -1]); for (const s of [-1, 1]) f.quad(TRIM, [x + 2 * s, EAVES + 0.45, z1 - 0.7], [x + 2 * s, EAVES + 0.45, z1 + 0.22], [x + 2 * s, EAVES + 0.9, z1 + 0.22], [x + 2 * s, EAVES + 0.9, z1 - 0.7], [s, 0, 0]); }
  // The clock over the cornice in a round gable, with a barrel of copper behind it and the flagpole
  const D = z1 + 0.15, W = 1.75, Y = EAVES + 1.9, P = (u, y, d = 0) => [C + u, y, D - d], arc = range(13).map((i) => { const a = (i * Math.PI) / 12; return [Math.cos(a) * W, Y + Math.sin(a) * W]; });
  f.quad(WALL, P(-W, EAVES), P(W, EAVES), P(W, Y), P(-W, Y), [0, 0, 1]); f.quad(GREEN2, P(-W * 1.16, EAVES, 3.4), P(W * 1.16, EAVES, 3.4), P(W * 1.16, Y, 3.4), P(-W * 1.16, Y, 3.4), [0, 0, -1]);
  for (let i = 0; i < 12; i++) {
    const [a, b] = [arc[i], arc[i + 1]], o = ([u, y], k) => [u * k, Y + (y - Y) * k];
    f.tri(WALL, P(0, Y), P(...a), P(...b), [0, 0, 1]);
    f.quad(TRIM, P(...a, -0.22), P(...b, -0.22), P(...o(b, 1.16), -0.22), P(...o(a, 1.16), -0.22), [0, 0, 1]); f.quad(TRIM, P(...a, -0.22), P(...b, -0.22), P(...b), P(...a), [-a[0], Y - a[1], 0]);
    f.tri(GREEN2, P(0, Y, 3.4), P(...o(a, 1.16), 3.4), P(...o(b, 1.16), 3.4), [0, 0, -1]);
    f.quad(GREEN, P(...o(a, 1.16), -0.22), P(...o(b, 1.16), -0.22), P(...o(b, 1.16), 3.4), P(...o(a, 1.16), 3.4), [a[0], a[1] - Y, 0]);
  }
  for (const s of [-1, 1]) {
    f.quad(WALL, P(s * W, EAVES), P(s * W, EAVES, 3.4), P(s * W, Y, 3.4), P(s * W, Y), [s, 0, 0]);
    p.box(0.75, 0.3, 0.7, TRIM, C + s * 1.95, Y + 0.05, D - 0.1); p.box(0.5, 1.8, 0.45, TRIM, C + s * 1.85, EAVES + 0.95, D - 0.05);
    f.tri(TRIM, P(s * 2.1, EAVES, -0.05), P(s * 3.7, EAVES, -0.05), P(s * 2.1, EAVES + 1.3, -0.05), [0, 0, 1]); f.quad(GREEN2, P(s * 3.7, EAVES, -0.05), P(s * 2.1, EAVES + 1.3, -0.05), P(s * 2.1, EAVES + 1.3, 0.5), P(s * 3.7, EAVES, 0.5), [s, 1, 0]); f.tri(TRIM, P(s * 2.1, EAVES, 0.5), P(s * 3.7, EAVES, 0.5), P(s * 2.1, EAVES + 1.3, 0.5), [0, 0, -1]);
  }
  p.disc(1.02, TRIM, C, Y, D, 0, 1, 0.1); p.disc(0.86, FACE, C, Y, D, 0, 1, 0.13); // a dark clock with pale marks and hands
  const ray = (a, from, to, w) => { const s = Math.sin(a), c = Math.cos(a), q = (u, v) => P(c * u + s * v, Y - s * u + c * v, -0.15); f.quad(RIM, q(-w, from), q(w, from), q(w, to), q(-w, to), [0, 0, 1]); };
  for (let i = 0; i < 12; i++) ray((i * Math.PI) / 6, 0.64, 0.78, i % 3 ? 0.018 : 0.035);
  ray(5.25, -0.1, 0.42, 0.04); ray(1.05, -0.12, 0.66, 0.028);
  p.cyl(0.4, 0.55, 0.5, 10, TRIM, C, Y + W * 1.16 + 0.2, D - 0.5); rod(f, [C, Y + 2.2, D - 0.5], [C, Y + 10.4, D - 0.5], 0.06, RIM);
  p.steps(C, D - 0.15, 0, 1, 12.5, 0.9, 1.3); // stairs along the three doors
}

function regionensHus(p, f) { offices(p, f); porch(p); yard(p, f); station(p, f); }

// `also`: the machine yard. `covers`: the glass roof beside it, and a canopy over the station's stairs that the photographs do not show
export default [
  { name: 'Regionens Hus', at: [335, -563], also: [[347, -554]], covers: [[332.7, -550], [415.6, -568.9]], origin: [315, -560.4], heading: 34.3, door: [C, 52], fine: true, build: regionensHus },
];
