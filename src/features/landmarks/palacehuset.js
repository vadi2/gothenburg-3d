// Palacehuset between Brunnsparken and Hotellplatsen: a sugar refinery of 1749-51, made a palace for the Fürstenbergs in the 1880s.
// Cream plaster cut by level grooves, red-brown windows, corner pavilions under steep slate, a loggia over a glass veranda in the west.
// After photographs of 2009-2012 (docs/reference/brunnsparken-fronts.md) and an aerial photo of about 2025 of the west and north sides (johanna-9 in docs/reference/photos.md);
// plan, eaves and cornices from the city's base map, roofs from its aerial photos of 2023 and 2025. Names and signs of the restaurants are left out.
// Guesses: the yard's walls, the shape of the shields, and which openings of the ground floors are doors. The terrace before the veranda has a tent roof in some of the photos and none in others: left out.
// Local frame: x along Södra Hamngatan from the south-west corner to the east, z = 0 the pavilions' south front, falling to the north.
import { paint } from '../../core/landmark-kit.js';
import { rail, wallOf } from './avenyn-parts.js';
import { along } from './boards.js';
import { awning } from './corner-turrets.js';
import { at, edges, rect } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter } from './haga-dragonen.js';

const WALL = paint('#ece5d6', 'ochre'), TRIM = paint('#f1e9d8', 0), GROOVE = paint('#cdc2aa', 0), SASH = paint('#5b2f27', 0), DOOR = paint('#54302a', 'wood'), SLATE = paint('#646c72', 'slate'), GREY = paint('#7d8588', 0), RED = paint('#a16b58', 'roofing');
const GREEN = paint('#3c4a43', 0), PALE = paint('#c9cfca', 'roofing'), BEIGE = paint('#d9cbb0', 0), BLACK = paint('#262626', 0), DECK = paint('#8f8d88', 'roofing'), PLANT = paint('#a9adad', 0), PIPE = paint('#4a4340', 0), GLAZED = paint('#b8c4c8', 'pane');

const L = 63.3, D = 26.5, A = 17.9, B = 45.9, AN = 15.5, BN = 48.1, JUT = 0.6; // the middle parts in the south (A to B) and the north stand out by JUT
const CORNICE = 10.3, EDGE = 14.5, MID = 15.2, NORTH = 14.7, RIDGE = 17; // cornice of the pavilions, top of their slate, eaves of the two middle parts
const S = [0, 1], N = [0, -1], W = [-1, 0], E = [1, 0], UP = [0, 1, 0];
const PLAN = [[0, 0], [A, 0], [A, JUT], [B, JUT], [B, 0], [L, 0], [L, -D], [BN, -D], [BN, -D - JUT], [AN, -D - JUT], [AN, -D], [0, -D]];
const SW = wallOf([0, 0], [A, 0], S), SM = wallOf([A, JUT], [B, JUT], S), SE = wallOf([B, 0], [L, 0], S), EAST = wallOf([L, 0], [L, -D], E), WEST = wallOf([0, -D], [0, 0], W);
const NE = wallOf([L, -D], [BN, -D], N), NM = wallOf([BN, -D - JUT], [AN, -D - JUT], N), NW = wallOf([AN, -D], [0, -D], N);
const YARD = rect(13.8, 47.6, -20.2, -14), LOGGIA = [-21, -5.2], VERANDA = rect(-5.9, 0, -23.3, -3.3);
const END = spread(1.2, 16.4, 5), MIDDLE = [2.8, 6, 10.6, 14, 17.4, 22, 25.2]; // axes of a pavilion, and of the middle in groups of 2, 3 and 2
const LOW = 2.6, HIGH = 3.1; // tops of the shop windows in the pavilions and in the middle

export default [{
  name: 'Palacehuset', at: [232, 15], origin: [204.5, 35], heading: 16.1, door: [31, 1.2], fine: true, build, solids: [VERANDA],
  shops: [counter(SW, [END[0], END[1], END[3], END[4]], END[2], LOW, 3.3, true, { y: 3, out: 0.12 }), counter(SM, [MIDDLE[0], MIDDLE[2]], MIDDLE[1], HIGH, 4.2, true, { y: 3.75, out: 0.12 }),
    counter(SM, [MIDDLE[4], MIDDLE[6]], MIDDLE[5], HIGH, 4.2, true, { y: 3.75, out: 0.12 }), counter(SE, [END[0], END[1], END[3], END[4]], END[2], LOW, 3.3, true, { y: 3, out: 0.12 })],
}];

const SASHES = { frame: WALL, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.02, depth: 0.28, thick: 0.05 };
const SHOP = { frame: SASH, bar: SASH, bars: [1, 0], fw: 0.09, out: 0.03, depth: 0.2, lit: 0.9 };

function build(p, f, drop) {
  const g = f.fine ?? f;
  f.walls(PLAN, -drop, CORNICE, WALL);
  f.band(PLAN, CORNICE - 0.3, CORNICE - 0.12, 0.2, TRIM); f.band(PLAN, CORNICE - 0.12, CORNICE + 0.1, 0.42, TRIM);
  pavilions(p, f, g); middles(p, f, g); east(p, f, g); loggia(p, f, g); veranda(p, f); roofs(p, f);
}

/** Windows of one row, each with a flat keystone. */
function row(F, g, ts, y, w, h, o = {}) {
  for (const t of ts) { F.window(t, y, w, h, { ...SASHES, ...o }); g.block(...at(F.e, t), ...F.e.n, 0.34, y + h + 0.05, y + h + 0.42, 0.08, TRIM); }
}
/** The level grooves that cut the plaster into blocks. */
const grooves = (F, y0, y1) => F.lines(Array.from({ length: Math.ceil((y1 - y0) / 0.52) }, (_, i) => y0 + 0.52 * i), 0.045, GROOVE);
/** The ground floor of a pavilion or a middle part: shop windows and doors that begin at the ground before them. */
const openings = (F, ts, doors, head, w) => { for (const t of ts) if (doors.includes(t)) F.door(t, head, 1.3, { ...SHOP, glass: DOOR, bars: [1, 1], panes: true, door: true }); else { const y = F.sill(t); F.window(t, y, w, head - y, SHOP); } };
const face = (p, f, e) => Object.assign(front(f, e), { sill: (t) => p.ground(...at(e, t, 0.4)) + 0.5 });

/** A carved shield with a crown over it. */
function shield(f, [x, z], n, y, s = 1) { f.block(x, z, ...n, 0.7 * s, y, y + 0.75 * s, 0.14, TRIM); f.block(x, z, ...n, 0.4 * s, y - 0.2 * s, y, 0.12, TRIM); f.block(x, z, ...n, 0.5 * s, y + 0.75 * s, y + 0.98 * s, 0.18, TRIM); }
/** Round-topped roof window of grey sheet on the slate of a pavilion. */
const dormer = (f, [x, z], n) => { f.dormer(x - n[0] * 0.25, z - n[1] * 0.25, ...n, 10.9, 2.1, 2.5, 1.3, GREY, GREY, { arch: true, frame: TRIM, bar: TRIM, bars: [2, 1], rise: 0.5, trim: 0.7, depth: 0 }); };

/** A small iron balcony over the canal. */
function balcony(p, f, e, t, y) {
  const [x, z] = at(e, t), P = (u, v, d) => { const [a, b] = at(e, u, d); return [a, v, b]; };
  f.block(x, z, ...e.n, 2.6, y - 0.14, y, 0.95, TRIM); rail(p, P, t - 1.25, t + 1.25, y, 0.9, BLACK);
  for (const u of [-1.25, 1.25]) { p.limb(P(t + u, y + 1, 0), P(t + u, y + 1, 0.9), 0.02, 0.02, BLACK, 4); f.block(...at(e, t + u * 0.7), ...e.n, 0.16, y - 0.6, y - 0.14, 0.55, TRIM); }
}

function pavilions(p, f, g) {
  for (const [e, street] of [[SW, true], [SE, true], [NW, false], [NE, false]]) {
    const F = face(p, f, e), ts = street ? END.map((t) => (t * e.len) / A) : spread(0.9, e.len - 0.9, 3);
    openings(F, ts, street ? [ts[2]] : [], LOW, street ? 2.1 : 1.1);
    row(F, g, ts, 3.7, street ? 1.3 : 1.1, street ? 2.6 : 2.1, { arch: street }); row(F, g, ts, 7.25, 1.1, 2);
    grooves(F, 0.7, CORNICE - 0.5);
    for (const y of street ? [3.22] : [3.22, 6.6]) F.block(e.len / 2, e.len, y, y + 0.14, 0.1, TRIM);
    if (street) {
      for (const i of [0, 1, 2, 3]) shield(g, at(e, (ts[i] + ts[i + 1]) / 2), e.n, 8.1, 0.8);
      raised(p, f, g, e, e.len / 2, 7.4);
    } else balcony(p, f, e, ts[1], 3.6);
    for (const t of street ? [1.9, e.len - 1.9] : ts) dormer(f, at(e, t), e.n);
    f.drain(e, 0.5, p.ground(...at(e, 0.5, 0.2)), CORNICE - 0.3, { out: 0.06, hex: PIPE });
  }
  for (const e of [EAST, WEST]) for (const t of [2.7, D - 2.7]) dormer(f, at(e, t), e.n);
}

/** Three bays that go on above the cornice, under a crowned gable. */
function raised(p, f, g, e, t, w) {
  const q = (u, y, d) => { const [x, z] = at(e, t + u, d); return [x, y, z]; }, n = [e.n[0], 0, e.n[1]], y0 = CORNICE + 0.05, y1 = EDGE - 0.1, h = w / 2;
  f.quad(WALL, q(-h, y0, 0), q(h, y0, 0), q(h, y1, 0), q(-h, y1, 0), n);
  for (const s of [-1, 1]) f.quad(WALL, q(s * h, y0, 0), q(s * h, y1, 0), q(s * h, y1, -1.6), q(s * h, y0, -1.6), [(e.b[0] - e.a[0]) * s, 0, (e.b[1] - e.a[1]) * s]);
  const F = front(f, e);
  for (const u of [-2.3, 0, 2.3]) for (const v of [-0.62, 0, 0.62]) F.window(t + u + v, 11.5, 0.45, 1.7, { ...SASHES, bars: [0, 1], fw: 0.04 });
  for (const u of [-h + 0.25, -1.2, 1.2, h - 0.25]) g.block(...at(e, t + u), ...e.n, 0.36, y0, y1, 0.12, TRIM);
  g.block(...at(e, t), ...e.n, w - 0.4, 11.05, 11.2, 0.35, TRIM);
  f.pediment(...at(e, t), ...e.n, w - 0.9, y1 + 0.1, 1.75, 4, WALL, TRIM, RED, 0.3); shield(f, at(e, t), e.n, y1 + 0.45, 0.95);
}

function middles(p, f, g) {
  // The south: a floor higher in plaster, small awnings over the lowest and the top row.
  const F = face(p, f, SM);
  box(f, SM, A, B, JUT, S, MID);
  openings(F, MIDDLE, [MIDDLE[1], MIDDLE[3], MIDDLE[5]], HIGH, 2.3);
  for (const y of [4.4, 7.5, 11.3]) row(F, g, MIDDLE, y, 1.15, 2.05);
  grooves(F, 0.7, CORNICE - 0.5); grooves(F, CORNICE + 0.4, MID - 0.6);
  for (const t of MIDDLE) for (const y of [4.4, 11.3]) awning(f, at(SM, t), SM.n, 1.4, y + 1.35, y + 2.1, 0.75, BEIGE);
  for (const [t, w] of [[4.4, 6.4], [14, 9.6], [23.6, 6.4]]) awning(f, at(SM, t), SM.n, w, HIGH - 0.35, HIGH + 0.4, 1.6, BLACK);
  for (const [t, w] of [[4.2, 6.2], [13.7, 6.2]]) awning(f, at(SW, t), S, w, LOW - 0.25, LOW + 0.25, 1.5, BEIGE);
  // The north, towards the canal.
  const G = face(p, f, NM), ts = [0, 1, 2].flatMap((i) => [2.1, 5.45, 8.8].map((t) => t + i * 10.85)); // three times three bays, a rain pipe between the threes
  box(f, NM, AN, BN, -D - JUT, N, NORTH);
  openings(G, ts, [ts[4]], HIGH, 1.7); for (const y of [4.4, 7.5, 11.3]) row(G, g, ts, y, 1.1, 2.05);
  G.lines([3.5, CORNICE], 0.14, TRIM);
  ts.filter((_, i) => i % 3 === 1).forEach((t, i) => G.hood(t, 9.75, 1.7, TRIM, i === 1 ? 'tri' : null, 0.4));
  for (const t of [0.25, 10.85, 21.7, NM.len - 0.25]) f.drain(NM, t, p.ground(...at(NM, t, 0.2)), NORTH - 0.3, { out: 0.06, hex: PIPE });
  
}
/** Walls of a middle part above the cornice, its own cornice and, on its sides, walls back to the roof. */
function box(f, e, x0, x1, z, n, top) {
  const in3 = z - n[1] * 4.2;
  f.quad(WALL, [x0, CORNICE, z], [x1, CORNICE, z], [x1, top, z], [x0, top, z], [0, 0, n[1]]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(WALL, [x, CORNICE, z], [x, top, z], [x, top, in3], [x, CORNICE, in3], [s, 0, 0]);
  f.block((x0 + x1) / 2, z, ...n, x1 - x0 + 0.5, top - 0.42, top - 0.2, 0.25, TRIM); f.block((x0 + x1) / 2, z, ...n, x1 - x0 + 0.9, top - 0.2, top, 0.5, TRIM);
}

/** Hotellplatsen: six half-round openings at the ground, two rows of ten, three arched windows under three gables. */
function east(p, f, g) {
  const F = face(p, f, EAST), C = D / 2, ts = spread(0.8, D - 0.8, 10), y0 = CORNICE + 0.05, w = 12.6, h = w / 2;
  for (const t of spread(1.2, D - 1.2, 6)) { const y = F.sill(t) - 0.1; F.window(t, y, 2.05, Math.max(1.3, 2.35 - y), { ...SHOP, arch: 1, bars: [3, 1] }); }
  row(F, g, ts, 3.35, 1.1, 2.05); row(F, g, ts, 7.05, 1.1, 2.05); grooves(F, 0.7, CORNICE - 0.5);
  const q = (t, y, d) => { const [x, z] = at(EAST, t, d); return [x, y, z]; };
  f.quad(WALL, q(C - h, y0, 0), q(C + h, y0, 0), q(C + h, EDGE, 0), q(C - h, EDGE, 0), [1, 0, 0]);
  for (const s of [-1, 1]) f.quad(WALL, q(C + s * h, y0, 0), q(C + s * h, EDGE, 0), q(C + s * h, EDGE, -1.6), q(C + s * h, y0, -1.6), [0, 0, -s]);
  for (const u of [-4.2, 0, 4.2]) {
    F.window(C + u, 11.05, 1.9, 2.75, { ...SASHES, arch: true, bars: [2, 1] });
    f.balustrade(at(EAST, C + u - 1.2, 0.18), at(EAST, C + u + 1.2, 0.18), y0, TRIM, 0.65, 0.3);
    f.pediment(...at(EAST, C + u), ...E, 3.1, EDGE + 0.1, u ? 1.2 : 1.75, 3.5, WALL, TRIM, RED, 0.28); shield(f, at(EAST, C + u), E, EDGE + 0.25, u ? 0.65 : 0.95);
  }
  for (const u of [-6, -2.1, 2.1, 6]) { f.pilaster(EAST, C + u, y0, EDGE - 0.3, 0.55, 0.15, TRIM); const [x, z] = at(EAST, C + u, -0.1); p.lathe([[0.01, 0.95], [0.12, 0.85], [0.1, 0.72], [0.26, 0.55], [0.2, 0.25], [0.24, 0]], 8, TRIM, x, EDGE + 0.1, z); }
  for (const t of [8.35, D - 8.35]) f.drain(EAST, t, p.ground(...at(EAST, t, 0.2)), CORNICE - 0.3, { out: 0.06, hex: PIPE });
}

/** Five flat arches on paired half-columns over the park, on six brackets. */
function loggia(p, f, g) {
  const F = face(p, f, WEST), [z0, z1] = LOGGIA, X = -1.1, IN = -0.55, y0 = CORNICE + 0.1, SPRING = 12.75, RISE = 0.55, TOP = 14.45, n = 5, bay = (z1 - z0) / n, PIER = 0.9;
  row(F, g, spread(1, D - 1, 9), 7.05, 1.1, 2.05); grooves(F, 5.2, CORNICE - 0.5);
  F.block(D / 2, D, 6.4, 6.55, 0.1, TRIM); for (const t of [1.6, D - 1.6]) { F.window(t, 1.3, 1, 1.9, { arch: true, frame: TRIM, glass: WALL, bars: [0, 0], fw: 0.1, depth: 0.15 }); F.block(t, 0.5, 3.3, 3.75, 0.12, TRIM); } // blind niche
  f.quad(WALL, [0, y0, z0], [0, y0, z1], [0, TOP, z1], [0, TOP, z0], [-1, 0, 0]);
  const slab = (hex, x0, x1, y, h, dir) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, dir, 0], h);
  slab(TRIM, X - 0.2, 0, y0, 0, 1); slab(PALE, X - 0.2, 0, y0 - 0.35, 0, -1); f.quad(TRIM, [X - 0.2, y0 - 0.35, z0], [X - 0.2, y0 - 0.35, z1], [X - 0.2, y0, z1], [X - 0.2, y0, z0], [-1, 0, 0]);
  for (let i = 0; i <= n; i++) {
    const z = Math.min(z1 - PIER / 2, Math.max(z0 + PIER / 2, z0 + bay * i));
    p.box(0.55, TOP - y0, PIER, WALL, (X + IN) / 2, (TOP + y0) / 2, z);
    for (const s of [-0.24, 0.24]) { f.block(X, z + s, ...W, 0.3, y0 + 0.95, SPRING - 0.1, 0.12, TRIM); f.block(X, z + s, ...W, 0.4, SPRING - 0.1, SPRING + 0.12, 0.18, TRIM); }
    for (const [d, h] of [[0.95, 0.5], [0.6, 0.95]]) f.block(0, z, ...W, 0.42, y0 - 0.35 - h, y0 - 0.35, d, TRIM); // carved bracket
    for (const [w, y, h] of [[0.95, 0, 0.3], [0.62, 0.3, 0.45], [0.3, 0.75, 0.25]]) f.block(X + 0.25, z, ...W, w, TOP + 0.35 + y, TOP + 0.35 + y + h, 0.3, TRIM); // shell on the parapet
  }
  for (let i = 0; i < n; i++) {
    const a = z0 + bay * i + (i ? PIER / 2 : PIER), b = z0 + bay * (i + 1) - (i < n - 1 ? PIER / 2 : PIER), k = 8, m = (a + b) / 2, r = (b - a) / 2;
    const P = (j) => { const u = -Math.cos((Math.PI * j) / k); return [m + u * r, SPRING + RISE * Math.sqrt(Math.max(0, 1 - u * u))]; };
    for (let j = 0; j < k; j++) { const [u0, v0] = P(j), [u1, v1] = P(j + 1); for (const [x, s] of [[X, -1], [IN, 1]]) f.quad(WALL, [x, v0, u0], [x, v1, u1], [x, TOP, u1], [x, TOP, u0], [s, 0, 0]); f.quad(TRIM, [X, v0, u0], [X, v1, u1], [IN, v1, u1], [IN, v0, u0], [0, -1, 0]); }
    f.balustrade([X + 0.25, a], [X + 0.25, b], y0, TRIM, 0.9, 0.32);
    F.window(D + m, y0, 1.7, 2.9, { ...SASHES, glass: DOOR, door: false, bars: [1, 2] });
  }
  for (const [z, s] of [[z0, -1], [z1, 1]]) { f.quad(WALL, [IN, SPRING, z], [0, SPRING, z], [0, TOP, z], [IN, TOP, z], [0, 0, s]); f.balustrade([X + 0.4, z - s * 0.2], [0, z - s * 0.2], y0, TRIM, 0.9, 0.32); }
  p.box(3.2, 0.35, z1 - z0 + 0.6, TRIM, 0.2, TOP + 0.175, (z0 + z1) / 2); // the flat top, back into the slate
}

/** The glass house of the restaurant towards the park. */
function veranda(p, f) {
  const [x0, z0] = VERANDA[0], z1 = VERANDA[2][1], EAVE = 3.2, WALLTOP = 4.9, fronts = [wallOf([x0, z0], [x0, z1], W), wallOf([0, z0], [x0, z0], N), wallOf([x0, z1], [0, z1], S)];
  for (const e of fronts) {
    const F = face(p, f, e), n = Math.round(e.len / 1.85), ts = spread(0.1, e.len - 0.1, n), door = e === fronts[0] ? (n - 1) / 2 : -1;
    f.quad(GREEN, [e.a[0], -1.5, e.a[1]], [e.b[0], -1.5, e.b[1]], [e.b[0], EAVE, e.b[1]], [e.a[0], EAVE, e.a[1]], [e.n[0], 0, e.n[1]]);
    ts.forEach((t, i) => {
      if (Math.abs(i - door) < 0.6) F.door(t, 2.75, 1.5, { frame: GREEN, bar: GREEN, bars: [1, 1], glass: DOOR, door: true, panes: true, fw: 0.06, out: 0.03 });
      else { F.window(t, 0.7, 1.6, 1.45, { frame: GREEN, bar: GREEN, bars: [1, 0], fw: 0.05, out: 0.03, depth: 0.08, lit: 1 }); F.window(t, 2.25, 1.6, 0.8, { frame: GREEN, bar: GREEN, bars: [3, 0], fw: 0.05, out: 0.03, depth: 0.08, lit: 1 }); }
      if (Math.abs(i - door) >= 0.6) F.block(t, 1.4, 0.2, 0.55, 0.04, GREEN);
    });
    F.block(e.len / 2, e.len + 0.3, EAVE - 0.12, EAVE + 0.05, 0.22, GREEN);
  }
  const k = 6, P = (i) => { const u = i / k; return [(x0 - 0.25) * (1 - u), EAVE + 0.05 + (WALLTOP - EAVE) * Math.sin((u * Math.PI) / 2)]; }; // a quarter of a vault against the wall
  for (let i = 0; i < k; i++) {
    const [a, y] = P(i), [b, v] = P(i + 1); f.quad(PALE, [a, y, z0 - 0.2], [b, v, z0 - 0.2], [b, v, z1 + 0.2], [a, y, z1 + 0.2], UP);
    for (const [z, s] of [[z0 - 0.02, -1], [z1 + 0.02, 1]]) f.quad(GLAZED, [a, EAVE, z], [b, EAVE, z], [b, v, z], [a, y, z], [0, 0, s]);
  }
}

function roofs(p, f) {
  const wide = rect(0, L, -D, 0), top = rect(1.1, L - 1.1, -D + 1.1, -1.1), ridge = rect(7.2, 55.4, -23.2, -7), DEEP = 9.5, INNER = 15.3;
  f.slope(wide, top, CORNICE + 0.05, EDGE, SLATE); f.band(top, EDGE - 0.12, EDGE + 0.06, 0.14, GREY);
  f.slope(top, ridge, EDGE + 0.05, RIDGE, RED);
  ridge.forEach((a, i) => { const j = (i + 1) % 4, [b, c, d] = [ridge[j], YARD[j], YARD[i]]; f.quad(RED, [a[0], RIDGE, a[1]], [b[0], RIDGE, b[1]], [c[0], INNER, c[1]], [d[0], INNER, d[1]], UP); });
  f.walls(YARD, DEEP, INNER, WALL, true); p.prism(YARD, DEEP - 0.1, DEEP, DECK);
  for (const [x, z, w] of [[20, -17, 5], [30, -17.6, 6], [40, -17, 4]]) p.box(w, 1.4, 3, x === 30 ? GLAZED : PLANT, x, DEEP + 0.7, z);
  // The two middle parts have roofs of their own that run into the ridge.
  const rise = (RIDGE - EDGE) / 5.9;
  for (const [x0, x1, s, z, y, back] of [[A, B, 1, JUT + 0.5, MID, -7], [AN, BN, -1, -D - JUT - 0.5, NORTH, -23.2]]) {
    const e0 = x0 - 0.45, e1 = x1 + 0.45, meet = (s > 0 ? -1.1 : -D + 1.1) - (s * (y - EDGE)) / rise;
    f.quad(RED, [e0, y, z], [e1, y, z], [x1 - 4, RIDGE + 0.03, back], [x0 + 4, RIDGE + 0.03, back], [0, 1, s]);
    for (const [e, x, d] of [[e0, x0 + 4, -1], [e1, x1 - 4, 1]]) f.tri(RED, [e, y, z], [e, y, meet], [x, RIDGE + 0.03, back], [d, 1, 0]);
  }
  for (const x of [24, 30, 36]) f.dormer(x, -13.7, ...N, INNER - 0.2, 1.7, 1.6, 2.6, RED, RED, { arch: true, frame: TRIM, bar: TRIM, depth: 0, rise: 0.45 }); // towards the yard
  for (const x of [22, 28, 30.4, 32.8, 40]) p.box(1.1, 0.5, 1.2, PLANT, x, 16.2, -3.2); // roof lights
  for (const [x, z] of [[9, -11], [13, -22.6], [24, -23], [36, -23], [50, -8], [52, -19]]) f.chimney(x, z, 15.4, 18, 1.1, 0.8, WALL);
  for (const [x, z, w] of [[50.6, -16, 4], [50.6, -12, 3]]) p.box(3.4, 1.5, w, PLANT, x, 17.2, z);
}
