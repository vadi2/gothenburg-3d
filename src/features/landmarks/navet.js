// Navet, the heart of the science park on Lindholmen (2004 to 2006, a): a long house along the dock with four pointed bays of glass that hang out over two
// lower floors, a wedge-shaped house round the square behind it, and between them an indoor street under a saw-tooth roof.
// Outline, heights, court and canopies: the city's base map (CC0); roofs, their skylights and the fins on the south sides: the aerial photo of 2025.
// The side towards the dock: a photo, used as reference only (lindholmen-dock in docs/reference/photos.md).
// Guesses: the walls towards the square and the street behind, all doors, the floor of the court. No signs.
// Local frame: +x north-north-west along the dock, +z towards the water; the origin is the corner by the dock's southern end.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { along, board, DOWN, field, ledge, range, UP, worldOf } from './boards.js';
import { curtain, edges, lid, rect } from './facade.js';
import { slidingDoors } from './glass-doors.js';

const TILES = [['#2f5a70', 'pane'], ['#45758c', 'pane'], ['#73a0b3', 'pane'], ['#1f3f50', 'pane'], ['#24686f', 'paneRoom'], ['#3a6c7e', 'paneLit']].map(([hex, kind]) => paint(hex, kind));
const DARK = paint('#26323a', 'pane'), DARK_LIT = paint('#2a363e', 'paneLit'), CLEAR = paint('#41555c', 'pane'), CLEAR_LIT = paint('#45595f', 'paneLit'), TEAL = paint('#3f8d93', 'pane');
const LINE = paint('#1d252b', 0), EAVE = paint('#262d33', 0), ROOF = paint('#474d55', 'roofing'), FIN = paint('#98a5a9', 0), SHEET = paint('#6a747d', 0), BOX = paint('#8f979d', 0), AWNING = paint('#a3bcc4', 0), LIGHTS = paint('#9fb2c4', 'pane');
const PLASTER = paint('#cfc4a4', 'ochre'), WOOD = paint('#d9c593', 0), BOTTLE = paint('#35604c', 0), MINT = paint('#a9c9b4', 0), GREEN = paint('#3c7a5c', 0), RED = paint('#b0483c', 0);

const FLOOR = 7.6, TOP = 24.7, WEST = -38.3, WIDE = -47.9; // the glass floors begin at 7.6 m; the indoor street lies between WEST and WIDE
const BAYS = [11, 32.6, 64.9, 86.4], DEEP = 11.6; // where the four bays begin, and how far their points stand out
const COURT = [44.2, 54, -32.1, -11.5], HOUSE = rect(0, 98.2, WEST, 0);
const WEDGE = [[13.1, WIDE], [98.5, WIDE], [98.4, -103.2], [55.9, -60.8], [13.1, -103.5]];
const LOW = rect(98.2, 114.7, WEST, -2.4), DECK = [[8.2, -50.5], [13.1, -50.5], [13.1, -88.9], [11.2, -88.9], [11.2, -85.9], [8.2, -85.9], [8.2, -70.1], [6, -70.1], [6, -53.6], [8.2, -53.6]];

/** A wall of coloured panes with thin dark lines: each column changes its glass after one to three rows, never all at the same height. */
function mosaic(f, P, w, y0, y1, seed) {
  const cols = Math.round(w / 1.27), rows = Math.round((y1 - y0) / 1.03), a = w / cols, h = (y1 - y0) / rows;
  for (const i of range(cols)) for (let k = 0; k < rows;) {
    const r = hash01(seed * 31.7 + i * 7.31 + k * 3.17), n = Math.min(rows - k, 1 + Math.floor(r * 3));
    field(f, P, TILES[Math.floor(hash01(seed * 5.3 + i * 13.7 + k * 1.9) * TILES.length)], i * a, (i + 1) * a, y0 + k * h, y0 + (k + n) * h);
    k += n;
  }
  const q = f.fine;
  for (const i of range(cols + 1)) field(q, P, LINE, i * a - 0.03, i * a + 0.03, y0, y1, 0.03);
  for (const k of range(rows + 1)) field(q, P, LINE, 0, w, y0 + k * h - 0.03, y0 + k * h + 0.03, 0.03);
}
/** Thin fins against the sun, from y0 to y1. */
const fins = (f, P, w, y0, y1, out = 0.55) => {
  for (let y = y0; y < y1; y += 2.2) { field(f.fine, P, FIN, 0, w, y, y + 0.1, out); f.fine.quad(FIN, P(0, y + 0.1), P(w, y + 0.1), P(w, y + 0.1, out), P(0, y + 0.1, out), UP); f.fine.quad(FIN, P(0, y), P(w, y), P(w, y, out), P(0, y, out), DOWN); }
};
const flat = (f, x0, x1, z0, z1, y, hex, dir = UP) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], dir);

function build(p, f, drop) {
  const q = f.fine, dock = board([0, 0], [1, 0], [0, 1]), glass = (e, y0, y1, seed, step = 1.5) => { curtain(f, e, y0, y1, 4.1, step, [DARK, DARK_LIT], EAVE, { lit: 0.5, solid: 0.12, seed }); q.grid(e, y0, y1, step, Math.round((y1 - y0) / 4.1) * 2, LINE); };
  const [back, north, , south] = edges(HOUSE), W = 98.2;

  // The two lower floors: tall clear panes, here and there a teal one from the pavement up.
  const foot = { a: [0, 0], b: [W, 0], len: W, n: [0, 1] };
  f.walls(HOUSE, -drop, 0.35, EAVE);
  curtain(f, foot, 0.35, FLOOR - 0.6, 3.4, 1.6, [CLEAR, CLEAR_LIT], EAVE, { lit: 0.6, solid: 0.1, seed: 3 }); q.grid(foot, 0.35, FLOOR - 0.6, 1.6, 4, LINE);
  for (const i of range(61)) if (hash01(i * 4.7) < 0.16) { field(q, dock, TEAL, (i * W) / 61, ((i + 1) * W) / 61, 0.35, 3.4, 0.035); if (hash01(i * 9.1) < 0.6) field(q, dock, TEAL, (i * W) / 61, ((i + 1) * W) / 61, 3.75, 6.7, 0.035); }
  // The upper floors: dark glass set between the bays, under a thick dark eave and over a balcony.
  f.walls([[0, 0], [W, 0], [W, -0.01], [0, -0.01]], FLOOR - 0.6, FLOOR, EAVE);
  const gaps = [[0, BAYS[0]], ...BAYS.map((b, i) => [b + DEEP, BAYS[i + 1] ?? W])].filter(([a, b]) => b - a > 1);
  glass(foot, FLOOR, TOP - 1, 11);
  f.walls(rect(0, W, -0.01, 0), TOP - 1, TOP - 0.6, EAVE);
  for (const [a, b] of gaps) { ledge(f, dock, EAVE, a, b, TOP - 1, TOP, 2.6); ledge(f, dock, EAVE, a, b, FLOOR - 0.6, FLOOR, 2.6); q.grid({ a: [a, 2.5], b: [b, 2.5], len: b - a, n: [0, 1] }, FLOOR, FLOOR + 1.05, 1.5, 1, LINE, 0.05); }
  for (const [i, x] of BAYS.entries()) {
    const ring = [[x, 0], [x + DEEP, DEEP], [x + DEEP, 0]], face = Math.hypot(DEEP, DEEP), s = Math.SQRT1_2;
    mosaic(f, board([x, 0], [s, s], [-s, s]), face, FLOOR - 0.1, TOP - 0.4, i * 2 + 1);
    mosaic(f, board([x + DEEP, DEEP], [0, -1], [1, 0]), DEEP, FLOOR - 0.1, TOP - 0.4, i * 2 + 2);
    f.tri(ROOF, ...ring.map(([a, c]) => [a, TOP - 0.45, c]), UP); f.tri(EAVE, ...ring.map(([a, c]) => [a, FLOOR - 0.1, c]), DOWN);
  }

  // The long house: its short sides, the flat roof round the court, skylights.
  for (const [e, seed] of [[south, 21], [north, 22]]) glass(e, 0.35, TOP - 0.6, seed, 1.6);
  fins(f, along(south), south.len, 2.6, TOP - 0.8);
  glass(back, 0.35, TOP - 0.6, 23);
  f.band(HOUSE, TOP - 0.6, TOP, 0.12, EAVE);
  const [cx0, cx1, cz0, cz1] = COURT;
  for (const [a, b, c, d] of [[0, cx0, WEST, 0], [cx1, W, WEST, 0], [cx0, cx1, WEST, cz0], [cx0, cx1, cz1, 0]]) flat(f, a, b, c, d, TOP - 0.02, ROOF);
  for (const e of edges(rect(...COURT))) { const w = { ...e, n: e.n.map((v) => -v) }; f.quad(PLASTER, [w.a[0], FLOOR, w.a[1]], [w.b[0], FLOOR, w.b[1]], [w.b[0], TOP, w.b[1]], [w.a[0], TOP, w.a[1]], [w.n[0], 0, w.n[1]]); for (const y of [8.6, 12.7, 16.8, 20.9]) for (let t = 0.6; t + 1.4 < w.len; t += 2.1) field(q, along(w), hash01(t + y) < 0.4 ? DARK_LIT : DARK, t, t + 1.4, y, y + 2.2, 0.03); }
  flat(f, cx0, cx1, cz0, cz1, FLOOR, WOOD);
  for (const x of [2.4, 8.8, 15.2]) { p.box(1.5, 0.5, 28.5, BOX, x, TOP + 0.2, -16.4); flat(q, x - 0.68, x + 0.68, -30.5, -2.3, TOP + 0.47, LIGHTS); }
  for (const [x, z, a, b] of [[82, -23.5, 5, 6.5], [20.3, -24, 5, 6.5], [87.5, -61.5, 5, 6], [81, -66, 5, 6], [29, -62, 6, 6], [22, -65, 6, 6]]) p.box(a, 2.2, b, BOX, x, TOP + 0.9, z);

  // The indoor street: thirteen teeth, each with its window to the north.
  const N = 13, STEP = (92.6 - 16.5) / N, [LO, HI] = [TOP + 0.2, 28];
  for (const i of range(N)) {
    const a = 16.5 + i * STEP, b = a + STEP;
    f.quad(SHEET, [a, LO, WIDE], [b, HI, WIDE], [b, HI, WEST], [a, LO, WEST], UP);
    f.quad(hash01(i * 3.3) < 0.5 ? CLEAR_LIT : CLEAR, [b, LO, WIDE], [b, HI, WIDE], [b, HI, WEST], [b, LO, WEST], [1, 0, 0]);
    for (const [z, s] of [[WIDE, -1], [WEST, 1]]) f.tri(SHEET, [a, LO, z], [b, LO, z], [b, HI, z], [0, 0, s]);
  }
  for (const [z, s] of [[WIDE, -1], [WEST, 1]]) f.quad(SHEET, [16.5, TOP - 0.4, z], [92.6, TOP - 0.4, z], [92.6, LO, z], [16.5, LO, z], [0, 0, s]);
  for (const [x, s] of [[16.5, -1], [92.6, 1]]) glass({ a: [x, WIDE], b: [x, WEST], len: WEST - WIDE, n: [s, 0] }, -drop, LO, 30 + s);
  for (const [x0, x1, y] of [[11, 16.5, 4.9], [92.6, 98.4, 5.7]]) { p.box(x1 - x0, 0.25, WEST - WIDE, EAVE, (x0 + x1) / 2, y - 0.13, (WEST + WIDE) / 2); }
  slidingDoors(f, p, 16.4, -43, -1, 0, { metal: LINE, canopy: 0 }); slidingDoors(f, p, 92.7, -43, 1, 0, { metal: LINE, canopy: 0 });

  // The wedge round the square.
  f.walls(WEDGE, -drop, 0.35, EAVE); lid(f, WEDGE, [55.9, -54], TOP - 0.22, ROOF); f.band(WEDGE, TOP - 0.9, TOP - 0.2, 0.12, EAVE);
  const [street, end, plazaN, plazaS, sunny] = edges(WEDGE);
  for (const [e, seed] of [[street, 40], [end, 41], [plazaN, 42], [plazaS, 43], [sunny, 44]]) glass(e, 0.35, TOP - 0.9, seed);
  fins(f, along(sunny), sunny.len, 2.6, TOP - 1);
  for (const e of [plazaN, plazaS]) ledge(f, along(e), AWNING, 0, e.len, TOP - 1.05, TOP - 0.92, 2.1);
  const porch = [[55.9, -60.8], [51.8, -64.9], [55.9, -69], [60, -64.9]]; // the roof over the way in, in the inner corner
  f.walls(porch, 8.45, 8.75, EAVE); lid(f, porch, [55.9, -65], 8.75, EAVE); f.quad(EAVE, ...porch.map(([x, z]) => [x, 8.45, z]), DOWN);

  // Low parts: a deck of pale wood on the sunny side, a glass box towards the dock's end, and the green house of triangles in the north.
  f.walls(DECK, -drop, 6, EAVE); for (const e of edges(DECK)) if (e.len > 4) q.grid(e, 0.2, 5.6, 1.5, 2, LINE);
  for (const [a, b, c, d] of [[8.2, 13.1, -85.9, -50.5], [11.2, 13.1, -88.9, -85.9], [6, 8.2, -70.1, -53.6]]) flat(f, a, b, c, d, 6, WOOD);
  const annex = rect(-2.7, 0, -33.3, -10.8); f.walls(annex, -drop, 5.2, EAVE); flat(f, -2.7, 0, -33.3, -10.8, 5.2, ROOF);
  for (const e of edges(annex)) if (e.n[0] <= 0) q.grid(e, 0.2, 5, 1.5, 2, FIN);
  f.walls(LOW, -drop, 7.8, BOTTLE); flat(f, 98.2, 114.7, WEST, -2.4, 7.78, ROOF);
  for (const e of edges(LOW)) {
    if (e.n[0] < 0) continue;
    const P = along(e), n = Math.round(e.len / 1.9), w = e.len / n;
    for (const i of range(n)) for (const k of [0, 1]) {
      const r = hash01(i * 5.9 + k * 2.3 + e.len), [y0, y1] = [0.3 + k * 3.7, 3.95 + k * 3.7], t = i * w, hex = r < 0.05 ? RED : r < 0.55 ? MINT : GREEN;
      if (r > 0.86) continue;
      f.tri(hex, ...((i + k) % 2 ? [P(t, y0, 0.03), P(t + w, y0, 0.03), P(t + w / 2, y1, 0.03)] : [P(t, y1, 0.03), P(t + w, y1, 0.03), P(t + w / 2, y0, 0.03)]), P.n);
    }
  }
}

const ORIGIN = [-1532.8, 55.8], HEADING = 113.5;
export default [{
  name: 'Navet, Lindholmen', origin: ORIGIN, heading: HEADING, at: worldOf(ORIGIN, HEADING)([50, -5]), door: [55.9, -64], open: true, fine: true, build,
  solids: [HOUSE, WEDGE, LOW, DECK, rect(-2.7, 0, -33.3, -10.8), rect(16.5, 92.6, WIDE, WEST)],
}];
