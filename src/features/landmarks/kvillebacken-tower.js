// The tower of Kvillebäcken by Gustaf Dalénsgatan (16 floors) with its low planted wing, the wing along the street and the house beside it, which share
// one front: white plaster with small dark windows scattered over it, one or two side by side, and stacks of balconies behind grey glass.
// Outlines from the map. Floors, windows, loggias and the glass screen between the houses are read off the city's aerial photo of 2023, which leans
// so far that the southern walls show; roofs off that of 2025. Heights from how far the roofs lean in both. Guesses: the walls to the north,
// the east and the west but for their balconies, and the ground floors.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { FELT, SEAM, STEEL, flatRoof, onWall } from './on-wall.js';
import { sedum } from './roof-garden.js';

const flat = (hex) => paint(hex, 0), DOWN = [0, -1, 0], UP = [0, 1, 0];
const WALL = paint('#e2dccf', 'ochre'), BACK = paint('#c9c4b9', 'ochre'), FOOT = paint('#8f8d88', 'step'), SLAB = flat('#c6c6c2'), CAP = flat('#cfd1cf'), DARK = flat('#2f3335'), RAIL = flat('#8d9496');
const FROST = flat('#a9b1b3'), BOX = flat('#d6d8d6'), CLEAR = paint('#5f7480', 'pane');
const H = 2.9, LOW = -1.5; // a floor; how far the walls go into the ground

// Metres east and south of the tower's south-western corner.
const TOWER = [[0, 0], [14.8, 0.7], [14.9, -4.4], [13.7, -14.2], [10.3, -22.8], [0, -22.8]];
const WING = [[0, -22.8], [10.3, -22.8], [10.36, -35.5], [10.4, -45], [0.1, -44.9]];
const HOUSE = [[17.1, -44.1], [51.5, -42.8], [51, -32.1], [20.2, -33.4]];
const PLANTED = [[14.9, -4.4], [34, -3.6], [34.4, -13.2], [13.7, -14.2]], LINK = [[10.36, -35.5], [19.6, -35.5], [17.1, -44.1], [10.4, -44.6]];

/** Wall from a to b that faces the side `out` points to; t runs from a. */
function side(f, a, b, out, seed) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, (a[0] - b[0]) / len], s = n[0] * out[0] + n[1] * out[1] < 0 ? -1 : 1;
  return onWall(f, { a, b, len, n: [n[0] * s, n[1] * s] }, 0, seed);
}

/** One floor of a wall from y to `top` with holes [t0, t1, sill, head, fill] in it, in their order along the wall; `fill` draws what is in each. */
function storey(w, y, top, holes) {
  let t = 0;
  for (const [a, b, sill, head, fill] of holes) {
    w.quad(WALL, t, a, y, top); w.quad(WALL, a, b, y, y + sill); w.quad(WALL, a, b, y + head, top);
    fill(a, b, y + sill, y + head);
    t = b;
  }
  w.quad(WALL, t, w.len, y, top);
}

/** Small windows scattered between t0 and t1: a grid of places 1.05 m wide, of which each floor takes others. Two side by side make one wide window. */
function dice(w, t0, t1, floor, seed) {
  const n = Math.floor((t1 - t0) / 1.05), step = (t1 - t0) / n, taken = Array.from({ length: n }, (_, i) => hash01(seed * 97.3 + floor * 31.7 + i * 12.9) < 0.46), out = [];
  for (let i = 0; i < n; i++) {
    if (!taken[i]) continue;
    const two = taken[i + 1], a = t0 + i * step + 0.06;
    out.push([a, a + step * (two ? 2 : 1) - 0.12, 0.95, 2.1, (l, r, y0, y1) => w.pane(l, r, y0, y1, { depth: 0.2, n: two ? 2 : 1, reveal: WALL, frame: DARK, lit: 0.4 })]);
    i += two ? 2 : 1; // and a piece of wall after it
  }
  return out;
}

/** Glass before a balcony, seen from both sides, with its rail. */
function glass(f, P, len, N) {
  const back = N.map((v) => -v), fine = f.fine ?? f;
  f.quad(FROST, P(0, 0.05, 0.01), P(len, 0.05, 0.01), P(len, 1.02, 0.01), P(0, 1.02, 0.01), N); f.quad(FROST, P(0, 0.05, -0.01), P(len, 0.05, -0.01), P(len, 1.02, -0.01), P(0, 1.02, -0.01), back);
  for (const [M, d] of [[N, 0.03], [back, -0.03]]) fine.quad(RAIL, P(0, 1.02, d), P(len, 1.02, d), P(len, 1.09, d), P(0, 1.09, d), M);
  fine.quad(RAIL, P(0, 1.09, -0.03), P(len, 1.09, -0.03), P(len, 1.09, 0.03), P(0, 1.09, 0.03), UP);
}
const doors = (w, a, b, y, d) => w.pane(a, b, y, y + 2.3, { depth: 0.1, d, n: Math.max(2, Math.round((b - a) / 1.1)), frame: DARK, lit: 0.5 });
/** A balcony on the wall from a to b, `deep` metres out. */
function balcony(f, w, a, b, y, deep) {
  w.box(SLAB, a, b, y - 0.2, y, 0, deep);
  glass(f, (s, h, o) => w.P(a + s, y + h, deep - 0.04 + o), b - a, w.N);
  for (const [t, s] of [[a + 0.03, -1], [b - 0.03, 1]]) glass(f, (q, h, o) => w.P(t + o * s, y + h, q), deep - 0.05, w.A.map((v) => v * s));
}
/** A balcony let into the wall: floor, ceiling, cheeks and a back wall with doors, glass in front. */
function loggia(f, w, a, b, y, top, deep = 1.7) {
  w.ledge(SLAB, a, b, y + 0.02, -deep, 0); w.ledge(BACK, a, b, top - 0.2, -deep, 0, DOWN);
  for (const [t, s] of [[a, 1], [b, -1]]) f.quad(BACK, w.P(t, y, -deep), w.P(t, y, 0), w.P(t, top - 0.2, 0), w.P(t, top - 0.2, -deep), w.A.map((v) => v * s));
  w.quad(BACK, a, b, y, top - 0.2, -deep); doors(w, a + 0.5, b - 0.9, y + 0.05, -deep + 0.12);
  w.quad(SLAB, a, b, top - 0.2, top);
  glass(f, (s, h, o) => w.P(a + s, y + h, -0.06 + o), b - a, w.N);
}
const door = (w, y) => (a, b) => doors(w, a, b, y, 0.12);

/** A wall of `floors` over a foot of height `base`: windows as on a dice, and `stacks` [t0, t1, metres out] of balconies with a glass door behind each. */
function front(f, w, base, floors, top, seed, stacks = [], own = null) {
  for (let k = 0; k < floors; k++) {
    const y = base + k * H, holes = own?.(k, y) ?? [];
    let t = own ? w.len : 0.5;
    if (!own) for (const [a, b] of [...stacks, [w.len + 0.1]]) {
      if (a - 0.6 - t > 1.1) holes.push(...dice(w, t, a - 0.6, k, seed));
      if (b) holes.push([a + 0.6, b - 0.6, 0.05, 2.35, door(w, y + 0.05)]);
      t = b + 0.5;
    }
    storey(w, y, k === floors - 1 ? top : y + H, holes);
    for (const [a, b, deep] of stacks) balcony(f, w, a, b, y, deep);
  }
}
/** The ground floor: glass between piers where a shop may be, or wall with small windows. */
function foot(w, base, shops, seed) {
  if (shops) { w.shops(WALL, base, Math.max(1, Math.round(w.len / 4.9)), 0.7, { sign: 0.8, frame: DARK, foot: LOW }); return; }
  w.quad(FOOT, 0, w.len, LOW, 0.1);
  storey(w, 0.1, base, w.len > 3 ? dice(w, 0.5, w.len - 0.5, 0, seed) : []);
}

function tower(p, f) {
  const base = 6.7, top = base + 14 * H + 0.8, [sw, se, e1, e2, ne, nw] = TOWER, wing = 4.1 + 6 * H + 0.6;
  // South: the loggias in the east, a window on every floor beside them, the scattered ones in the west
  const south = side(f, sw, se, [0, 1], 11);
  front(f, south, base, 14, top, 11, [], (k, y) => [...dice(south, 0.9, 6.5, k, 11),
    [7.3, 9.2, 0.95, 2.1, (a, b, y0, y1) => south.pane(a, b, y0, y1, { depth: 0.2, n: 2, reveal: WALL, frame: DARK })],
    [9.8, 14.3, 0, k === 13 ? H - 0.1 : H, (a, b) => loggia(f, south, a, b, y, y + (k === 13 ? H - 0.1 : H))]]);
  const west = side(f, sw, nw, [-1, 0], 13), east = [[se, e1, 1], [e1, e2, 2], [e2, ne, 3]].map(([a, b, i]) => side(f, a, b, [1, i === 3 ? -0.4 : 0], 16 + i));
  front(f, west, base, 14, top, 13, [[0.35, 4.6, 1.9], [12, 16.6, 0.9]]);
  east.forEach((w, i) => front(f, w, base, 14, top, 21 + i));
  const north = side(f, nw, ne, [0, -1], 29);
  for (let k = 0; k < 14; k++) { const y = base + k * H; if (y >= wing) storey(north, y, k === 13 ? top : y + H, dice(north, 0.6, north.len - 0.6, k, 29)); else north.quad(WALL, 0, north.len, y, y + H); }
  // Two floors of glass between piers at the foot; the planted wing stands before the rest
  for (const w of [south, west, east[0]]) {
    const n = Math.max(1, Math.round(w.len / 3.7)), s = w.len / n;
    w.quad(WALL, 0, w.len, base - 0.5, base); w.quad(SEAM, 0, w.len, 3.35, 3.75, -0.3);
    for (let i = 0; i < n; i++) {
      const a = s * i + 0.35, b = s * (i + 1) - 0.35;
      w.quad(WALL, a - 0.35, a, LOW, base - 0.5); w.quad(WALL, b, b + 0.35, LOW, base - 0.5); w.quad(FOOT, a, b, LOW, 0.2);
      w.bay(a, b); w.pane(a, b, 0.2, 3.35, { shop: true, n: 2, rails: [2.5], depth: 0.35, reveal: WALL, frame: DARK });
      w.pane(a, b, 3.75, base - 0.5, { n: 2, depth: 0.35, reveal: WALL, frame: DARK, lit: 0.5 });
    }
  }
  for (const w of east.slice(1)) w.quad(WALL, 0, w.len, LOW, base);
  flatRoof(p, f, TOWER, top, { up: 0.7, coping: CAP, inside: CAP, busy: 0, edge: 0.3 });
  for (const [x, z, a, b, h] of [[9.8, -13.2, 1.7, 1.7, 1.1], [12.1, -12.4, 1.7, 1.2, 1.1], [11.4, -14.8, 1.1, 1.2, 0.9], [7.1, -14.3, 0.6, 1, 0.9], [4.9, -14, 1.1, 2.2, 0.3]]) p.box(a, h, b, h < 0.5 ? CLEAR : BOX, x, top - 0.7 + h / 2, z);
}

function wing(p, f) {
  const base = 4.1, top = base + 6 * H + 0.6, [a, b, c, d, e] = WING;
  [[a, e, [-1, 0], 1, [[4, 8.4, 1.4]]], [e, d, [0, -1], 1, []], [d, c, [1, 0], 0, []], [c, b, [1, 0], 0, [[3, 7.4, 1.4]]]].forEach(([from, to, out, shops, stacks], i) => {
    const w = side(f, from, to, out, 41 + i);
    front(f, w, base, 6, top, 41 + i, stacks, i === 2 ? (k) => dice(w, 1.4, w.len - 0.5, k, 43) : null); // clear of the noise screen
    if (i === 2) w.quad(WALL, 0, w.len, LOW, base); else foot(w, base, shops, 51 + i); // behind the link
  });
  flatRoof(p, f, [a, b, d, e], top, { up: 0.5, coping: CAP, inside: CAP, busy: 0.6, edge: 0.3 });
}

function house(p, f) {
  const base = 3, top = base + 6 * H, [nw, ne, se, sw] = HOUSE; // seven floors
  const south = side(f, sw, se, [0, 1], 61), yard = [[0.4, 4.2, 1.5], [8.6, 14.1, 1.5], [14.3, 19.7, 1.5], [26.6, 30.3, 1.5]];
  const north = side(f, nw, ne, [0, -1], 62), ends = [side(f, sw, nw, [-1, 0], 63), side(f, ne, se, [1, 0], 64)];
  for (const [w, stacks] of [[south, yard], [ends[0], []], [ends[1], []]]) front(f, w, base, 6, top, 61 + stacks.length, stacks);
  front(f, north, base, 6, top, 62, [], (k) => [[0.5, 8.8], [14.1, 24], [29.2, north.len - 0.5]].flatMap(([a, b], i) => dice(north, a, b, k, 62 + i))); // none behind the stairs
  foot(south, base, 0, 71); foot(north, base, 1, 72); foot(ends[0], base, 0, 73); foot(ends[1], base, 0, 74);
  for (const [a, b] of [[9.2, 13.7], [24.4, 28.8]]) { // the stairs stand out over the street
    const o = side(f, [north.P(a, 0, 1.4)[0], north.P(a, 0, 1.4)[2]], [north.P(b, 0, 1.4)[0], north.P(b, 0, 1.4)[2]], [0, -1], 81);
    north.box(WALL, a, b, base, top, 0, 1.4);
    for (let k = 0; k < 6; k++) o.pane(1.2, o.len - 1.2, base + k * H + 0.5, base + k * H + 2.4, { depth: 0.02, d: 0.06, n: 2, frame: DARK, lit: 0.8, blinds: 0 });
  }
  flatRoof(p, f, HOUSE, top, { up: 0.5, coping: CAP, inside: CAP, busy: 0.7, edge: 0.3 });
}

function low(p, f) {
  // The planted wing: one tall floor of glass towards the square and the yard
  const [a, b, c, d] = PLANTED, y = 4.9;
  for (const [from, to, out, i] of [[a, b, [0, 1], 0], [b, c, [1, 0], 1], [d, c, [0, -1], 2]]) {
    const w = side(f, from, to, out, 91 + i);
    if (i === 0) { w.shops(WALL, y, 4, 0.6, { sign: 0.9, frame: DARK, foot: LOW }); continue; }
    w.quad(FOOT, 0, w.len, LOW, 0.1);
    storey(w, 0.1, y, w.cols(Math.round(w.len / 3.2), 1.9).map(([l, r]) => [l, r, 0.7, 2.9, (q, s, y0, y1) => w.pane(q, s, y0, y1, { depth: 0.2, n: 2, reveal: WALL, frame: DARK })]));
  }
  flatRoof(p, f, PLANTED, y, { up: 0.4, coping: CAP, inside: CAP, busy: 0, edge: 0.3, deck: FELT });
  sedum(f, [15.6, 33.5, -12.9, -4.6], y - 0.4, { seed: 5 });
  // The link by the street, planted too, and the tall screen of glass over it that keeps the traffic's noise out of the yard
  const [q, r, s, t] = LINK, yl = 3.9, yard = side(f, q, r, [0, 1], 95), street = side(f, t, s, [0, -1], 96), high = 4.1 + 6 * H;
  yard.quad(WALL, 0, yard.len, LOW, yl); doors(yard, 2.5, 5, 0.05, 0.12);
  street.quad(WALL, 0, street.len, LOW, yl); doors(street, 1.6, 4.6, 0.05, 0.12);
  flatRoof(p, f, LINK, yl, { up: 0.3, coping: CAP, inside: CAP, busy: 0, edge: 0.2 });
  sedum(f, [10.9, 17, -43.6, -36], yl - 0.3, { seed: 6 });
  const inner = side(f, t, s, [0, 1], 97), foot0 = yl - 0.3, bar = (a, b, y0, y1) => { street.box(STEEL, a, b, y0, y1, -0.35, -0.2); inner.quad(STEEL, a, b, y0, y1, 0.35); }; // a box has no back
  for (const k of [0, 1, 2, 3]) { const a = (street.len - 0.12) * (k / 3); bar(a, a + 0.12, foot0, high); }
  for (let i = 0; i < 9; i++) { const h = yl + (high - yl) * (i / 8); bar(0, street.len, h - 0.05, h + 0.05); }
  for (const [w, d] of [[street, -0.27], [inner, 0.29]]) w.quad(CLEAR, 0, w.len, foot0, high, d);
}

export default [
  { name: "Kvillebäcken's tower, Gustaf Dalénsgatan", at: [-1163, -1795], also: [[-1165, -1820], [-1145, -1795], [-1157, -1826], [-1136, -1825]], origin: [-1170, -1786.5], heading: 0, door: [7, 2], fine: true,
    build(p, f) { tower(p, f); wing(p, f); house(p, f); low(p, f); } },
];
