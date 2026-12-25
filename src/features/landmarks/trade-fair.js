// The trade fair's houses on Skånegatan: two offices round a yard each, a glass atrium between them, the white pillar and the entrance towards Korsvägen.
// Outlines, eaves and canopies are measured (the city's base map), roofs and yards are read off its aerial photo of 2025, the south office is after a photo in
// the heritage report for the new plan (2023) and the plan's own description: light grey plaster, windows in bands of four, a canopy above the two lowest
// floors. The north office's street front is after a drawing in the same plan (p. 40). Guesses: its other sides and roof slopes, the yards' walls, everything behind the glass. The screen shows no advert.
// Local frame: x east, z south, 0,0 at 1200,1000 in the world, y = 0 on the pavement, 4.3 m above the sea.
import { ShapeUtils, Vector2 } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges, lid, rect, UNLIT, wall } from './facade.js';

const PIER = paint('#c9c7c0', 'ochre'), WHITE = paint('#e9e9e5', 'ochre'), GREY = paint('#bdbcb6', 'ochre'), SHEET = paint('#5f6468', 0), PALE = paint('#a9b7bd', 0), LIP = paint('#74797c', 0);
const WOOD = paint('#4a3a2e', 0), STEEL = paint('#d4d8d8', 0), DARK = paint('#23282b', 0), RED = paint('#b3262e', 0), SCREEN = paint('#3a2a2c', 0), FLOOR = paint('#8b8a84', 'paving'), SLAB = paint('#d3d4d0', 0);
const BLACK = [paint('#20272b', 'pane'), paint('#2a3236', 'paneRoom')], SKY = paint('#8fa3a8', 'pane'), HATCH = paint('#9fc4b4', 'pane');

const NORTH = [[-8.6, -48.3], [43.2, -37.9], [49.8, 12.2], [0.1, 18.5]], SOUTH = [[1.4, 28], [51.4, 21.6], [57.8, 71.6], [7.8, 78.1]];
const YARD_N = [[9, -16.5], [28.5, -19], [31, 1.5], [11, 3.5]], YARD_S = [[14.5, 39.5], [40, 37.5], [44, 61.5], [17.5, 65]];
const SLOT = [[-4, -41], [31, -36.5], [28, -34.6], [11, -31.5], [-3.5, -35]]; // between the thin wing towards the arena and the rest
const ARENA_POSTS = [[-9.1, -43], [-7.7, -52], [-5.9, -61], [-4.2, -70]], PORCH_POSTS = [[8.7, 81.4], [15.8, 81.5], [23, 81.6], [30.2, 81.6], [35.8, 80.9]], SQUARE_POSTS = [[55.1, 105.8], [49.6, 101.6], [44.1, 97.4], [38.6, 93.2]];
const EAVES_N = 26.7, EAVES_S = 27, TOP = 30.4, CANOPY = 11.1, STOREY = 3.18;

/** Roof over a ring with holes; `y(x, z, inner)` gives the height at a corner. */
function over(f, ring, holes, y, hex) {
  const all = [...ring.map((v) => [...v, false]), ...holes.flatMap((h) => h.map((v) => [...v, true]))], P = (i) => [all[i][0], y(...all[i]), all[i][1]];
  for (const [a, b, c] of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), holes.map((h) => h.map((v) => new Vector2(...v))))) f.tri(hex, P(a), P(b), P(c), [0, 1, 0]);
}
/** Slab with a top, an underside and an edge. */
function slab(f, ring, y0, y1, hex, edge = hex) {
  f.walls(ring, y0, y1, edge); over(f, ring, [], () => y1, hex);
  for (const t of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), [])) f.tri(hex, ...t.map((i) => [ring[i][0], y0, ring[i][1]]), [0, -1, 0]);
}
/** A flat panel on a wall, `d` metres proud, from `t0` to `t1` along it. */
const panel = (f, e, t0, t1, y0, y1, d, hex) => { const P = (t, y) => { const [x, z] = at(e, t, d); return [x, y, z]; }; f.quad(hex, P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1), [e.n[0], 0, e.n[1]]); };
/** Yard walls look inwards: the same edges with their normals turned round. */
const inward = (ring) => edges(ring).map((e) => ({ ...e, n: e.n.map((v) => -v) }));

/** A window that is only seen from the air: a dark frame and a pane, both flat. */
const plain = (f, e, t, w, y, h) => { panel(f, e, t - w / 2, t + w / 2, y, y + h, 0.03, WOOD); panel(f, e, t - w / 2 + 0.08, t + w / 2 - 0.08, y + 0.08, y + h - 0.08, 0.05, UNLIT); };
/** Five floors with a band of four windows in every bay, a white panel under each, between `t0` and `t1` of a wall; `flat`: in a yard. */
function bands(f, e, t0, t1, bays, flat) {
  const step = (t1 - t0) / bays, w = step - 0.95;
  for (let i = 0; i < bays; i++) {
    const t = t0 + step * (i + 0.5);
    for (let k = 0; k < 5; k++) {
      const y = CANOPY + k * STOREY + 1.35;
      if (flat) { plain(f, e, t, w, y, 1.55); continue; }
      panel(f, e, t - w / 2 - 0.1, t + w / 2 + 0.1, y - 1.5, y - 0.1, 0.05, WHITE);
      f.window(...at(e, t), ...e.n, y, w, 1.55, { frame: WOOD, fw: 0.05, out: 0.03, bars: [3, 0], thick: 0.06, depth: 0.16, lit: 0.35 });
    }
  }
}
/** Two high floors of glass under the canopy. */
function shopfront(f, e, t0, t1, bays) {
  const step = (t1 - t0) / bays, o = { frame: DARK, fw: 0.05, out: 0.02, bars: [2, 0], thick: 0.04, depth: 0.3, lit: 0.6 };
  for (let i = 0; i < bays; i++) { const p = at(e, t0 + step * (i + 0.5)); f.window(...p, ...e.n, 0.35, step - 0.8, 4.6, o); f.window(...p, ...e.n, 6, step - 0.8, 4.3, o); }
}

function southOffice(p, f, drop) {
  const [north, east, south, west] = edges(SOUTH), low = p.grow(SOUTH, 0.35), high = p.grow(SOUTH, -3.6);
  for (const e of [north, east, south, west]) wall(f, e, -drop, EAVES_S, PIER);
  bands(f, west, 0.6, west.len - 0.6, 9); shopfront(f, west, 0.6, west.len - 0.6, 9);
  bands(f, east, 0.6, east.len - 0.6, 9); // its first floor looks out over the roof of the entrance
  // South: three bays, a strip of stairs behind glass, the pillar, five bays
  const pillar = [[35.5, 74.4], [41.1, 73.7], [42.4, 83.2], [36.7, 83.9]], right = 14, left = south.len - 22.5;
  bands(f, south, 0.5, right, 3); bands(f, south, south.len - left, south.len - 0.5, 5); shopfront(f, south, south.len - left, south.len - 0.5, 5);
  for (let k = 0; k < 5; k++) f.window(...at(south, right + 1.2), ...south.n, CANOPY + k * STOREY + 0.3, 1.6, 2.6, { frame: STEEL, fw: 0.06, out: 0.03, bars: [1, 2], depth: 0.12, lit: 0.6 });
  // Roof: a steep strip of dark sheet with a row of roof windows, then nearly flat
  f.band(SOUTH, EAVES_S - 0.1, EAVES_S + 0.12, 0.35, LIP); f.slope(low, high, EAVES_S + 0.12, TOP, SHEET);
  edges(low).forEach((e, side) => {
    const n = Math.floor((e.len - 9) / 1.4), rise = TOP - EAVES_S - 0.12, run = 3.95;
    if (side) for (let i = 0; i < n; i++) {
      if (i % 10 === 9 || (side === 2 && Math.abs(4.5 + i * 1.4 - 19.5) < 4)) continue; // none behind the pillar
      const t = 5 + i * 1.4, P = (s, q) => { const [x, z] = at(e, s, -run * q); return [x + e.n[0] * 0.05, EAVES_S + 0.18 + rise * q, z + e.n[1] * 0.05]; };
      f.quad(hash01(i * 7 + side * 31) < 0.2 ? HATCH : UNLIT, P(t, 0.42), P(t + 0.85, 0.42), P(t + 0.85, 0.8), P(t, 0.8), [e.n[0] * rise, run, e.n[1] * rise]);
    }
  });
  over(f, high, [YARD_S], () => TOP, SHEET); f.walls(YARD_S, CANOPY, TOP, WHITE, true);
  over(f, YARD_S, [], () => CANOPY, FLOOR);
  for (const e of inward(YARD_S)) bands(f, e, 0.8, e.len - 0.8, Math.round(e.len / 5.4), true);
  // The glass pyramid over the hall under the yard
  const base = [[20.5, 41], [35.5, 39.8], [37, 54], [22, 55.6]], tip = [28.9, CANOPY + 6, 47.6];
  for (const { a, b, n } of edges(base)) { f.tri(SKY, [a[0], CANOPY + 0.05, a[1]], [b[0], CANOPY + 0.05, b[1]], tip, [n[0], 1, n[1]]); p.limb([a[0], CANOPY + 0.05, a[1]], tip, 0.09, 0.09, STEEL, 4); }
  for (const [x, z, w] of [[11, 58, 2.4], [22, 33, 3.4], [46.5, 40, 3], [11.5, 70, 2.6], [46, 66, 3]]) { const b = [[x - w / 2, z - 1], [x + w / 2, z - 1], [x + w / 2, z + 1], [x - w / 2, z + 1]]; slab(f, b, TOP, TOP + 1.3, SHEET); }

  // The canopy round the west side, on the line between the glass and the plaster, and the one in front of the south side
  slab(f, [[-1.2, 29], [1.5, 28.7], [7.1, 72.3], [4.4, 72.6]], CANOPY - 0.12, CANOPY + 0.12, SLAB);
  const porch = [[7.9, 78.1], [35.5, 74.5], [36.5, 81.4], [30.7, 82.2], [8.2, 81.9]]; slab(f, porch, 6.9, 7.2, SLAB);
  for (const [x, z] of PORCH_POSTS) f.walls([[x - 0.18, z - 0.18], [x + 0.18, z - 0.18], [x + 0.18, z + 0.18], [x - 0.18, z + 0.18]], -drop, 6.9, PIER);
  // The pillar with its screen
  slab(f, pillar, -drop, 31.1, WHITE); const [, side, face] = edges(pillar), mid = at(face, face.len / 2);
  f.block(...mid, ...face.n, face.len - 0.1, 17.6, 31, 0.35, DARK); panel(f, face, 0.3, face.len - 0.3, 19.3, 30.7, 0.38, SCREEN);
  for (const [t0, t1, y0, y1] of [[1, 4.8, 27.5, 28.6], [1.6, 4.2, 24.6, 25.1], [1.3, 4.5, 23.6, 24.1]]) panel(f, face, t0, t1, y0, y1, 0.4, RED);
  for (let k = 0; k < 4; k++) f.window(...at(side, side.len * 0.62), ...side.n, 14 + k * 4.2, 0.9, 1.1, { frame: DARK, fw: 0.05, out: 0.02, bars: [0, 0], depth: 0.15 });
}

function northOffice(p, f, drop) {
  const [north, east, south, west] = edges(NORTH), low = p.grow(NORTH, 0.4);
  for (const e of [north, east, south, west]) wall(f, e, -drop, EAVES_N, GREY);
  f.band(NORTH, EAVES_N - 0.12, EAVES_N + 0.12, 0.4, LIP);
  const rim = (x, z, inner) => (!inner ? EAVES_N + 0.12 : SLOT.some((v) => v[0] === x && v[1] === z) ? EAVES_N + 1 : TOP - 0.6);
  over(f, low, [YARD_N, SLOT], rim, PALE);
  for (const [ring, floor, y1] of [[YARD_N, 9, TOP - 0.6], [SLOT, 20, EAVES_N + 1]]) {
    f.walls(ring, floor, y1, WHITE, true); over(f, ring, [], () => floor, FLOOR);
    for (const e of inward(ring)) if (e.len > 8) for (let y = floor + 1; y < EAVES_N - 2; y += 3.3) for (let i = 0, n = Math.round(e.len / 2.6); i < n; i++) plain(f, e, (e.len * (i + 0.5)) / n, 1.5, y, 1.6);
  }
  // The street front after the drawing in the city's plan (its long balcony is only proposed): thirteen bays, `u` metres from the arena's end. Below, high openings on three
  // floors, the second with balconies, the third with a rail of glass; then a row of round windows and two bands of four. The corner by the arena is cut open, on one round column.
  const DEEP = { frame: DARK, fw: 0.05, out: 0.02, bars: [1, 1], thick: 0.04, depth: 0.45, lit: 0.5 }, FOUR = { frame: WOOD, fw: 0.05, out: 0.03, bars: [3, 0], thick: 0.06, depth: 0.16, lit: 0.35 };
  const U = [5.2, 10.1, 14.9, 20.4, ...Array.from({ length: 9 }, (_, i) => 25.3 + i * 4.86)], street = (u) => west.len - u;
  const round = (t, y, rad, d, hex) => { const P = (k) => { const w = (k * Math.PI) / 8, [x, z] = at(west, t + rad * Math.cos(w), d); return [x, y + rad * Math.sin(w), z]; }, [x, z] = at(west, t, d); for (let k = 0; k < 16; k++) f.tri(hex, P(k), P(k + 1), [x, y, z], [west.n[0], 0, west.n[1]]); };
  U.forEach((u, i) => {
    const q = at(west, street(u)), hidden = u > 53 && u < 64; // behind the round bay
    for (const y of [21.2, 24.3]) f.window(...q, ...west.n, y, 3.4, 1.3, FOUR);
    if (!hidden) { round(street(u), 18.4, 0.72, 0.03, WOOD); round(street(u), 18.4, 0.62, 0.05, UNLIT); panel(f, west, street(u) - 0.03, street(u) + 0.03, 17.8, 19, 0.07, WOOD); }
    if (i > 1 && i < 11) f.window(...q, ...west.n, 0.9, 3, 5.2, DEEP);
    if (i < 2 || hidden) return;
    const [t, w] = i < 12 ? [street(u), 3] : [street(64.8), 2.2], p2 = at(west, t); // the last one is narrower, beside the round bay
    f.window(...p2, ...west.n, 7.4, w, 4.1, DEEP); f.window(...p2, ...west.n, 13.1, w, 3.1, DEEP); panel(f, west, t - w / 2 - 0.1, t + w / 2 + 0.1, 13.1, 14.1, 0.12, SKY);
    if (i < 12) f.block(...at(west, street(u)), ...west.n, 3.6, 7.05, 7.3, 0.7, WHITE);
    panel(f, west, t - w / 2 - (i < 12 ? 0.25 : 0.1), t + w / 2 + (i < 12 ? 0.25 : 0.1), 7.35, 8.35, i < 12 ? 0.66 : 0.12, SKY);
  });
  f.window(...at(west, street(61.6)), ...west.n, 0.9, 7.6, 5.2, { ...DEEP, bars: [5, 2] });
  f.block(...at(west, west.len / 2), ...west.n, west.len + 0.4, EAVES_N - 0.75, EAVES_N - 0.45, 0.15, WHITE);
  panel(f, west, street(11.6), street(0.4), -drop, 16.1, 0.03, BLACK[1]); for (let u = 0.8; u < 11.6; u += 0.9) panel(f, west, street(u) - 0.05, street(u) + 0.05, -drop, 16.1, 0.06, STEEL);
  { const [x, z] = at(west, street(2.6), 0.05); p.limb([x, -drop, z], [x, 16.1, z], 0.6, 0.6, PIER, 12); }
  for (const [y0, y1] of [[18.1, 19.7], [21.8, 23], [24.6, 25.6]]) { panel(f, west, street(2.2), street(0.4), y0, y1, 0.04, DARK); panel(f, north, 0.4, 2.2, y0, y1, 0.04, DARK); }
  // On the north side glass up to the low house that joins the office to the arena; above it, and to the halls, bands of four as on the street
  for (let i = 0; i < 9; i++) { const q = at(north, 3 + i * 5.8); if (q[0] > 3.5) break; f.window(...q, ...north.n, 0.35, 4.7, 6.6, { ...DEEP, bars: [2, 0] }); f.window(...q, ...north.n, 8.4, 4.7, 6.8, { ...DEEP, bars: [2, 1] }); }
  for (const e of [north, east]) for (const y of e === east ? [21.2, 24.3] : [17.9, 21.2, 24.3]) for (let i = 0, n = Math.round((e.len - 3) / 4.86); i < n; i++) f.window(...at(e, 3 + ((e.len - 3.6) * (i + 0.5)) / n), ...e.n, y, 3.4, 1.3, FOUR);
  // The top floor stands back from the street, from the round stair to the glass atrium
  const loft = [[24.6, 4.3], [66.9, 4.3], [66.9, 9.5], [24.6, 9.5]].map(([u, d]) => at(west, street(u), -d));
  slab(f, loft, 27, TOP - 0.2, WHITE, GREY); const back = edges(loft)[0], face = back.n[0] < -0.9 ? back : edges(loft).find((e) => e.n[0] < -0.9);
  for (let i = 0; i < 8; i++) f.window(...at(face, face.len * ((i + 0.6) / 8.2)), ...face.n, 28.1, 3.4, 1.5, FOUR);
  // A round stair on the roof's corner, and a round bay on the street side
  const drum = (x, z, r, y0, y1, hex, top) => { const ring = Array.from({ length: 20 }, (_, i) => [x + Math.cos((i / 20) * Math.PI * 2) * r, z + Math.sin((i / 20) * Math.PI * 2) * r]); f.walls(ring, y0, y1, hex); lid(f, ring, [x, z], y1, top); };
  drum(-1.6, -27.5, 3.7, EAVES_N, TOP + 0.6, PALE, SLAB);
  const bay = at(west, west.len * ((18.5 - 10) / 66.8), -2.6); drum(...bay, 5.2, 8.4, 21.1, SKY, SLAB); drum(...bay, 5.3, 8, 8.5, WHITE, WHITE);
  for (let i = 0; i < 20; i++) { const P = (k) => [bay[0] + Math.cos((k / 10) * Math.PI) * 5.3, 8, bay[1] + Math.sin((k / 10) * Math.PI) * 5.3]; f.tri(WHITE, P(i), P(i + 1), [bay[0], 8, bay[1]], [0, -1, 0]); }
  // The canopy at the corner towards the arena, with a red edge
  slab(f, [[-8.5, -48.3], [-6.8, -34.7], [-9.4, -37.2], [-10.7, -41.6], [-10.7, -42.4], [-4.2, -74.7], [-0.5, -69.9], [6.7, -63.8], [3.4, -45.9]], 8.2, 9, SLAB, RED);
  for (const [x, z] of ARENA_POSTS) p.limb([x, -drop, z], [x, 8.2, z], 0.2, 0.2, STEEL, 8);
}

function atrium(f, drop) {
  const roof = [[6.9, 17.8], [49.8, 12.2], [51.4, 21.6], [6.9, 27.2]], front = { a: [6.9, 27.2], b: [6.9, 17.8], n: [-1, 0], len: 9.4 }, box = [[1.9, 18.4], [6.9, 17.8], [6.9, 27.2], [3.1, 27.7]];
  const pitch = (x, z) => TOP - ((TOP - EAVES_S - 0.6) * Math.max(0, z - 17.8 + (x - 6.9) * 0.1305)) / 9.4; // the roof falls to the south
  wall(f, front, -drop, pitch, UNLIT); f.grid(front, 0, EAVES_S + 0.6, 1.55, 8, STEEL);
  wall(f, edges(roof)[0], EAVES_N, TOP, STEEL); // above the eaves of the north office
  f.quad(SKY, [6.9, TOP, 17.8], [49.8, TOP, 12.2], [51.4, EAVES_S + 0.6, 21.6], [6.9, EAVES_S + 0.6, 27.2], [0, 1, 0.3]);
  for (let i = 0; i <= 28; i++) { const q = i / 28, a = [6.9 + 42.9 * q, TOP + 0.04, 17.8 - 5.6 * q], b = [6.9 + 44.5 * q, EAVES_S + 0.64, 27.2 - 5.6 * q]; f.quad(STEEL, a, [a[0] + 0.12, a[1], a[2]], [b[0] + 0.12, b[1], b[2]], b, [0, 1, 0.3]); }
  const end = edges(roof)[1]; wall(f, end, EAVES_S - 9, pitch, PIER);
  for (const [x, w] of [[10, 10], [34, 6], [43, 5]]) { const z = 17.4 - (x - 6.9) * 0.13; slab(f, [[x, z], [x + w, z - w * 0.13], [x + w, z - w * 0.13 + 3.4], [x, z + 3.4]], EAVES_S, TOP + 0.35, WHITE); } // stairs and lifts
  for (const e of edges(box)) { if (e.n[0] > 0.9) continue; wall(f, e, -drop, 16.6, BLACK[1]); f.grid(e, 0, 16.6, 1.3, 5, STEEL); } lid(f, box, [4.5, 23], 16.6, SKY);
  slab(f, [[-0.2, 18.2], [1.9, 18.4], [3.1, 27.7], [1.1, 28.4]], 8.2, 8.5, SLAB);
}

function entrance(p, f, drop) {
  const ring = [[41.1, 73.7], [57.8, 71.6], [64.9, 71.1], [77.8, 69.4], [77.8, 73.4], [78.5, 79.8], [72.9, 87.2], [80.9, 93.3], [74.3, 101.8], [65.7, 95.1], [61.9, 100.1], [42.5, 85], [42.4, 83.2]], H = 12;
  for (const e of edges(ring).slice(4, 12)) { // the others stand against the south office, the glass behind and the pillar
    const n = Math.max(1, Math.round(e.len / 1.7));
    for (let i = 0; i < n; i++) for (const [y0, y1, k] of [[-drop, 4, 0], [4, 8, 1], [8, H, 2]]) panel(f, e, (e.len * i) / n, (e.len * (i + 1)) / n, y0, y1, 0, BLACK[hash01(i * 13 + k * 5 + e.len) < (k ? 0.3 : 0.75) ? 1 : 0]);
    f.grid(e, 0, H, e.len / n, 3, DARK, 0.07, 0.04);
  }
  lid(f, ring, [62, 84], H, SHEET); f.quad(SHEET, [52.4, H, 29.2], [59.4, H, 28.2], [64.9, H, 71.1], [57.8, H, 71.6], [0, 1, 0]);
  // The great canopy over the square, on thin dark posts
  const roof = [[41.4, 86.3], [61, 101.3], [56.1, 107.7], [36.5, 92.7]]; slab(f, roof, 11.2, 11.75, SLAB);
  for (const [x, z] of SQUARE_POSTS) p.limb([x, -drop, z], [x, 11.2, z], 0.15, 0.15, DARK, 8);
}

export default [{
  name: 'Offices and entrance of the trade fair', at: [1200, 1000], also: [[1225, 1021], [1205, 1050], [1260, 1085]],
  gone: [[1192, 955], [1250, 1096]], // two canopies that one rides under
  origin: [1200, 1000], heading: 0, door: [-3, 23], gates: false,
  solids: [[[35.5, 74.4], [41.1, 73.7], [42.4, 83.2], [36.7, 83.9]], rect(-9, -7.7, -46.4, -45.1), // the pillar, and the round column at the arena's corner
    ...[...ARENA_POSTS, ...PORCH_POSTS, ...SQUARE_POSTS].map(([x, z]) => rect(x - 0.2, x + 0.2, z - 0.2, z + 0.2))],
  build(p, f, drop) { northOffice(p, f, drop); atrium(f, drop); southOffice(p, f, drop); entrance(p, f, drop); },
}];
