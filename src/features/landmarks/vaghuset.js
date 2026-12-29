// Three towers of about 2022 between Järntorget and Masthuggskajen, which the map draws as two plain blocks: Våghuset, black and clear glass in ribbons, with four round waves towards Järntorget;
// its sister Brick Studios, a stack of shifted boxes in yellow brick; the low house with a roof terrace between them; and the dark green slab on Första Långgatan.
// Read off photos of the window maker and from the air (wicona-vaghuset and sydney-brochure in docs/reference/photos.md): the ribbons and their number, the waves, the overhang, the boxes and how far they shift, the terrace house, colours.
// Read off the city's aerial photo: outlines of the towers, the set-back top of the green slab, what stands on the roofs. Published: 13 floors for Våghuset, 15 levels and about 55 m for Brick Studios.
// Brick Studios' colours, its 12 and 15 windows in a row to the north and its ground floor there, the grey-white sheet and the band of paintings: docs/reference/forsta-langgatan-2026.md. The paintings here are invented.
// Guesses: the green slab's windows and balconies, the other ground floors, Brick Studios' south side.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, UNLIT, wall } from './facade.js';
import { front, spread } from './haga-corners.js';
import { inner } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), local = ([x0, z0], list) => list.map(([x, z]) => [x - x0, z - z0]);
const O = [-1000, 710], G = [-1048, 768];

// Every plan runs with the house on its left, from the north-west corner down the western wall.
const [A, D0, D, C, B] = local(O, [[-1001.6, 692.5], [-1002.5, 708.5], [-987, 721.7], [-958.6, 716.2], [-962.2, 694.4]]);
const EAST = edge(C, B), LOBES = 4, R = EAST.len / (LOBES * 4 - 2), DEEP = R * 2 + 0.4;
/** The east wall from south to north: half circles out and in, with a short straight piece between them. */
const WAVES = Array.from({ length: LOBES * 2 - 1 }, (_, i) => Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI, s = R * (2 * i + 1 - Math.cos(a)), out = Math.sin(a) * R; return off(at(EAST, s), EAST.n, i % 2 ? R - DEEP - out : out - R); })).flat();
const GLASS = [A, D0, D, ...WAVES], FOOT = [A, D0, D, off(at(EAST, 1.5), EAST.n, -7), off(at(EAST, EAST.len - 1.5), EAST.n, -7)];
const BRICK = local(O, [[-1068, 702.2], [-1061.4, 732.7], [-1026, 726.9], [-1028.9, 717.9], [-1051.1, 699.4]]), SHIFT = 5.5; // so far the north wall stands back in the boxes between
const BACK = inner(round(BRICK), [0, 0, 0, 0, SHIFT]);
const DECK = local(O, [[-1051.1, 699.4], [-1028.9, 717.9], [-1026, 726.9], [-1024.6, 727.6], [-1023.9, 731], [-987, 721.7], [-1002.5, 708.5], [-1001.6, 692.5]]);
const SLAB = local(G, [[-1059.3, 751.1], [-1053, 787], [-1036.4, 784.1], [-1043, 748.6]]);

export default [
  { name: 'Våghuset and Brick Studios', at: [-990, 705], origin: O, heading: 0, door: [38, 20], build: towers, open: true, unplanted: true, solids: [FOOT, BACK, DECK] },
  { name: 'Green slab on Första Långgatan', at: [-1048, 768], origin: G, heading: 0, door: [0, 20], build: slab },
];

const FELT = paint('#6d6550', 'roofing'), BLACK = flat('#14171a'), JOINT = flat('#0f1214'), STEEL = flat('#5f6568'), DOORS = flat('#1b1f21');
const pick = (...n) => (hash01(n.reduce((a, v, i) => a + v * [977, 131, 17][i], 7)) < 0.4 ? LIT : UNLIT);
/** Wall of glass from y0 to y1 with thin black joints. */
const panes = (f, e, y0, y1, step, seed) => { const n = Math.max(1, Math.round(e.len / step)); for (let i = 0; i < n; i++) wall(f, { ...e, a: at(e, (e.len * i) / n), b: at(e, (e.len * (i + 1)) / n) }, y0, y1, pick(seed, y0, i)); };
const joints = (f, e, y0, y1, step, hex = JOINT, out = 0.05) => { const n = Math.max(1, Math.round(e.len / step)); for (let i = 1; i < n; i++) f.block(...at(e, (e.len * i) / n), ...e.n, 0.05, y0, y1, out, hex); };
/** A box whose walls can take windows, closed at the bottom and the top. */
const crate = (p, f, ring, y0, y1, hex, top, low = true) => { f.walls(ring, y0, y1, hex); p.prism(ring, y1 - 0.02, y1, hex, top); if (low) p.prism(ring, y0, y0 + 0.02, hex); };
/** A pair of glazed doors in a steel frame under a thin canopy, standing a hand's breadth out of the glass wall. */
const entrance = (p, f, e, t) => {
  const y = p.ground(...at(e, t));
  f.block(...at(e, t), ...e.n, 2.7, y, y + 2.75, 0.12, DOORS); f.block(...at(e, t), ...e.n, 3.6, y + 2.9, y + 3.05, 1.5, DOORS);
  for (const s of [-1, 1]) { const c = off(at(e, t + s * 0.62), e.n, 0.13), w = 0.52, x = e.n[1] * w, z = -e.n[0] * w; wall(f, { ...e, a: [c[0] - x, c[1] - z], b: [c[0] + x, c[1] + z] }, y + 0.12, y + 2.55, LIT); f.block(...at(e, t + s * 0.18), ...e.n, 0.04, y + 0.8, y + 1.7, 0.2, STEEL); }
};
const railing = (f, e, y, hex) => { f.block(...at(e, e.len / 2), ...e.n, e.len, y + 1.02, y + 1.08, 0.05, hex); const n = Math.ceil(e.len / 1.6); for (let i = 0; i < n; i++) f.block(...at(e, (e.len * i) / n), ...e.n, 0.04, y, y + 1.04, 0.04, hex); };

/* ---------- Våghuset, the terrace house and Brick Studios ---------- */
function towers(p, f, drop) {
  vaghuset(p, f, drop); terrace(p, f, drop); brick(p, f, drop);
}

function vaghuset(p, f, drop) {
  const PANEL = paint('#3b4349', 'enamel'), y0 = 7.6, h = 3.1, solid = 1.65, top = y0 + 11 * h + solid, E = round(GLASS);
  f.walls(FOOT, -drop, 0.3, BLACK);
  round(FOOT).forEach((e, i) => { panes(f, e, 0.3, 3.7, 2.4, i); wall(f, e, 3.7, 4.3, PANEL); panes(f, e, 4.3, y0, 2.4, i + 9); joints(f, e, 0.3, y0, 2.4, BLACK); });
  for (const i of [2, 3]) entrance(p, f, round(FOOT)[i], round(FOOT)[i].len / 2);
  p.prism(GLASS, y0, top, PANEL, FELT); p.prism(GLASS, y0 - 0.12, y0, BLACK); // black underside of the overhang
  E.forEach((e, i) => {
    for (let k = 0; k < 11; k++) { const y = y0 + solid + k * h, q = { ...e, a: off(e.a, e.n, 0.04), b: off(e.b, e.n, 0.04) }; if (e.len > 4) panes(f, q, y, y + h - solid, 2.9, i * 5 + k); else wall(f, q, y, y + h - solid, pick(i >> 2, k)); }
    if (e.len > 4) joints(f, e, y0, top, 2.9, JOINT, 0.08);
  });
  WAVES.forEach((v, i) => { if (i % 4 === 0 && i % 9) { const e = edge(WAVES[i - 1], v); f.block(...v, ...e.n, 0.05, y0, top, 0.09, JOINT); } });
  p.prism(p.grow(GLASS, 0.05), top - 0.02, top + 0.12, BLACK, FELT);
  const [x, z] = [22, -4]; p.box(9, 1.6, 5, STEEL, x, top + 0.9, z); for (const [a, b] of [[14, -9], [12, 2], [28, 4]]) p.box(1.4, 0.9, 1.4, paint('#c8ccc9', 'copper'), a, top + 0.5, b);
}

/** Four floors in pale panels and ribbons of glass; on the roof a terrace for both towers. */
function terrace(p, f, drop) {
  const PALE = paint('#a8a69b', 'enamel'), DECKING = paint('#a1897b', 'paving'), WOOD = paint('#7c6a59', 'wood'), GREEN = flat('#59683c'), top = 17;
  p.prism(DECK, -drop, top, PALE, DECKING);
  const E = round(DECK), GREY = flat('#8f8e89'), OPEN = { ...E[0], b: at(E[0], 7.2), len: 7.2 }; // the rest of the first wall stands against Brick Studios
  [OPEN, E[2], E[3], E[4], E[7]].forEach((e, i) => { const q = { ...e, a: off(e.a, e.n, 0.02), b: off(e.b, e.n, 0.02) }; panes(f, q, 0.4, 3.6, 2.6, i); for (const y of [5.6, 9.2, 12.8]) panes(f, q, y, y + 1.6, 2.6, i + y); joints(f, e, 0.4, top, 1.3, GREY, 0.07); });
  for (const [k, e] of [E[4], E[7]].entries()) paintings(f, e, 3.75, 5.45, k);
  const RAIL = round(inner(E, E.map(() => 0.4))); for (const e of [{ ...RAIL[0], b: at(RAIL[0], 6.9), len: 6.9 }, RAIL[2], RAIL[3], RAIL[4], RAIL[7]]) railing(f, e, top, STEEL);
  { const [x, z] = at(E[4], 27.7), n = E[4].n; f.block(x, z, ...n, 4.2, p.ground(x, z), 3.5, 0.1, GREY); for (let y = 0.6; y < 3.4; y += 0.45) f.block(x, z, ...n, 4, y, y + 0.05, 0.12, STEEL); } // garage door, where the map's way goes into the house
  entrance(p, f, round(DECK)[4], round(DECK)[4].len * 0.6);
  for (const [x, z, w, d] of [[-38.6, -3.4, 4.4, 2.2], [-33, -8, 4, 2], [-30, 2, 2.2, 6], [-22, 13, 6, 2.2], [-12, -9, 6, 2.2], [-9, 4, 2.2, 5], [-14, 14, 3, 2]]) { p.box(w, 0.55, d, WOOD, x, top + 0.27, z); p.box(w - 0.3, 0.5, d - 0.3, GREEN, x, top + 0.7, z); }
  for (const x of [-26, -22.5, -19]) for (const z of [-6, 0]) p.box(0.14, 2.6, 0.14, WOOD, x, top + 1.3, z); // pergola
  for (let x = -26.4; x < -18; x += 0.8) p.box(0.08, 0.16, 6.8, WOOD, x, top + 2.68, -3);
}

const TAU = Math.PI * 2, ART = ['#d2553f', '#e8b53a', '#2f7f8c', '#e9e2d0', '#4a5a94', '#d98a9a', '#5f9a5b', '#2b2f3a'].map(flat);
/** A band of invented paintings along a wall: a plain ground every three metres, a hill, a sun and stripes on it. */
function paintings(f, e, y0, y1, seed) {
  const n = Math.round(e.len / 3), w = e.len / n, h = y1 - y0, P = (t, y, d) => { const [x, z] = off(at(e, t), e.n, d); return [x, y, z]; }, N = [e.n[0], 0, e.n[1]];
  for (let i = 0; i < n; i++) {
    const c = (k) => ART[(i * 3 + k * 2 + seed + (i >> 2)) % ART.length], t0 = i * w, u = hash01(seed * 31 + i), v = hash01(seed * 57 + i * 3), sun = t0 + w * (0.25 + 0.5 * v), r = h * (0.18 + 0.1 * u);
    f.quad(c(0), P(t0, y0, 0.08), P(t0 + w, y0, 0.08), P(t0 + w, y1, 0.08), P(t0, y1, 0.08), N);
    for (let k = 0; k < 10; k++) { const q = (a) => P(sun + Math.cos(a) * r, y0 + h * 0.62 + Math.sin(a) * r, 0.09); f.tri(c(1), P(sun, y0 + h * 0.62, 0.09), q((k / 10) * TAU), q(((k + 1) / 10) * TAU), N); }
    f.tri(c(2), P(t0, y0, 0.1), P(t0 + w * (0.7 + 0.3 * u), y0, 0.1), P(t0 + w * (0.2 + 0.5 * u), y0 + h * (0.4 + 0.3 * v), 0.1), N);
    if (i % 3) for (let k = 0; k < 3; k++) f.quad(c(3), P(t0 + w * 0.55, y0 + 0.12 + k * 0.2, 0.11), P(t0 + w, y0 + 0.12 + k * 0.2, 0.11), P(t0 + w, y0 + 0.2 + k * 0.2, 0.11), P(t0 + w * 0.65, y0 + 0.2 + k * 0.2, 0.11), N);
  }
}

/** Four boxes, one on the other; two of them stand back at their north end. */
function brick(p, f, drop) {
  const WALL = paint('#b29b7e', 'brick'), BELOW = paint('#8e6a4e', 'brick'), SILL = paint('#cfc9bf', 'granite'), DARK = flat('#24292a'), base = 5, h = 3.47, MORE = 1.15; // the top floor is so much higher
  const o = { frame: DARK, bar: DARK, bars: [0, 0], fw: 0.04, out: 0.02, depth: 0.22, lit: 0.45 };
  for (const [ring, k0, k1] of [[BACK, -1, 4], [BRICK, 4, 7], [BACK, 7, 10], [BRICK, 10, 14]]) {
    const y0 = k0 < 0 ? -drop : base + k0 * h, y1 = base + k1 * h + (k1 === 14 ? MORE : 0); crate(p, f, ring, y0, y1, WALL, FELT, false); if (k0 > 0) p.prism(ring, y0, y0 + 0.02, BELOW, BELOW);
    round(ring).forEach((e, i) => {
      const F = front(f, e), n = i === 4 ? (ring === BRICK ? 12 : 15) : Math.max(1, Math.round((e.len - 1) / 1.5));
      for (let k = Math.max(0, k0); k < k1; k++) { const y = base + k * h; if (y < 17 && (i === 2 || i === 3)) continue; // behind the terrace house
        if (k === 0 && i === 1) continue; // the shops are two floors high
        for (const t of spread(0.5, e.len - 0.5, n)) { F.window(t, y + 0.6, 0.86, k === 13 ? 3.5 : 2.35, o); F.block(t, 0.92, y + 0.5, y + 0.6, 0.05, SILL); } }
      if (k0 < 0 && i < 2) for (const t of spread(0.6, e.len - 0.6, Math.round(e.len / 4.4))) F.window(t, 0.35, 3.3, i ? 7.4 : 3.9, { ...o, bars: i ? [1, 1] : [1, 0], fw: 0.08, lit: 0.8, depth: 0.35 });
      if (k0 < 0 && i === 4) F.window(e.len / 2, 0.35, 7, 3.6, { ...o, bars: [2, 0], fw: 0.08, lit: 0.8, depth: 0.35 }); // one pane in the middle, brick on both sides
    });
  }
  for (const i of [0, 1]) { const e = round(BACK)[i], ts = spread(0.6, e.len - 0.6, Math.round(e.len / 4.4)); entrance(p, f, e, ts[ts.length >> 1]); }
  const top = base + 14 * h + MORE; p.prism(p.grow(BRICK, 0.02), top, top + 0.35, WALL, FELT); p.box(8, 1.8, 5, STEEL, -48, top + 1.2, 8); for (const [x, z] of [[-55, 0], [-40, 12]]) p.box(1.4, 0.9, 1.4, paint('#c8ccc9', 'copper'), x, top + 0.8, z);
}

/* ---------- the green slab ---------- */
function slab(p, f, drop) {
  const GREEN = paint('#4a544e', 'enamel'), EDGE = paint('#65776f', 'enamel'), DARK = flat('#22302b'), SOFFIT = flat('#8e9a92'), base = 4.6, h = 3.1, floors = 13, top = base + floors * h;
  const o = { frame: DARK, bar: DARK, bars: [1, 0], fw: 0.06, out: 0.01, depth: 0.14, lit: 0.45 };
  crate(p, f, SLAB, -drop, top + 1, GREEN, FELT, false);
  round(SLAB).forEach((e, i) => {
    const F = front(f, e), n = Math.round(e.len / 3.4), ts = spread(0.6, e.len - 0.6, n);
    if (i !== 2) for (const t of ts) F.window(t, 0.35, 2.6, 3.6, { ...o, bars: [2, 0], lit: 0.8, depth: 0.3 });
    if (i < 2) entrance(p, f, e, ts[n >> 1]);
    for (let k = 0; k <= floors; k++) f.block(...at(e, e.len / 2), ...e.n, e.len, base + k * h - 0.18, base + k * h + 0.1, 0.07, EDGE);
    for (let k = i === 2 ? 3 : 0; k < floors; k++) ts.forEach((t, j) => { // the house next door hides the first floors of the east side
      const y = base + k * h, balcony = (i !== 2 || k > 3) && (i % 2 === 0 ? j % 3 === 1 : j === 1); // a stack of balconies at every third window, one stack on each short side
      F.window(t, balcony ? y + 0.2 : y + 0.85, balcony ? 2.2 : 1.9, balcony ? 2.3 : 1.65, o);
      if (!balcony) return;
      F.block(t, 2.8, y - 0.05, y + 0.12, 1.4, SOFFIT); const [x, z] = off(at(e, t), e.n, 1.34); f.block(x, z, ...e.n, 2.8, y + 0.12, y + 1.15, 0.05, EDGE);
      for (const s of [-1, 1]) { const q = off(at(e, t + s * 1.37), e.n, 0.67); f.block(...q, e.n[1] * -s, e.n[0] * s, 1.34, y + 0.12, y + 1.15, 0.03, EDGE); }
    });
  });
  // The top two floors stand back behind terraces on three sides.
  const up = inner(round(SLAB), [2.4, 0.9, 2.7, 3.6]), y1 = top + 6.4; crate(p, f, up, top, y1, EDGE, FELT, false);
  round(up).forEach((e) => { const F = front(f, e); for (const y of [top + 1.2, top + 3.6]) for (const t of spread(0.5, e.len - 0.5, Math.round(e.len / 3))) F.window(t, y, 2.2, 1.9, { ...o, lit: 0.6 }); });
  for (const [x, z] of [[-2.5, -6], [-1.5, 0], [1.5, 3]]) p.box(1.4, 0.9, 1.4, paint('#c8ccc9', 'copper'), x, y1 + 0.45, z);
}
