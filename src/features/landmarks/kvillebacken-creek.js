// The four free-standing houses of Kvillebäcken towards the creek, of which no two are alike: dark blue-grey, dark olive with ochre sides to the south,
// grey-beige with a garden on its roof, and white with windows scattered as on a dice. The colours are from a photo of the quarter from the south
// (docs/reference/backaplan.md), outlines from the map, and steps, plant rooms, bays and the garden off the city's aerial photos of 2023 and 2025.
// Guesses: how the windows sit in the first three, the ground floors, and the balconies of the white one.
import { paint } from '../../core/landmark-kit.js';
import { FELT, SEAM, STEEL, flatRoof } from './on-wall.js';
import { CLEAR, DARK, H, LOW, SLAB, balcony, doors, plaster, side } from './plaster-house.js';
import { sedum } from './roof-garden.js';

const flat = (hex) => paint(hex, 0), wall = (hex) => paint(hex, 'ochre');
const FOOT = paint('#7f7d79', 'step'), PALE = wall('#d9d5ca'), CAP = flat('#5d656a'), BOX = flat('#d3d6d5'), IRON = flat('#4a5053'), SHEET = flat('#b9c0c3'), RIB = flat('#969ea2'), BAND = flat('#8f999c');
const BASE = 3, N = [0, -1], E = [1, 0], S = [0, 1], W = [-1, 0]; // the ground floor's height; the ways walls face

/** A wall of `look` from the ground, or from `from` floors up, to `top`; `skip`: [t0, t1] without windows; `door`: where the front door is. */
function face(f, look, a, b, out, floors, top, seed, { from = 0, skip = [], stacks = [], door = null } = {}) {
  const w = side(f, a, b, out, seed), gaps = [...skip, ...stacks].sort((p, q) => p[0] - q[0]);
  const holes = (k) => { let t = 0.5; return [...gaps, [w.len, w.len]].flatMap(([p, q]) => { const l = t; t = q + 0.4; return p - 0.4 - l > 1 ? look.dice(w, l, p - 0.4, k, seed) : []; }); };
  if (!from) {
    const ground = holes(-1).filter(([l, r]) => door === null || r < door - 0.4 || l > door + 2.2);
    if (door !== null) ground.push([door, door + 1.8, 0, 2.3, (l, r, y0, y1) => w.pane(l, r, y0, y1, { depth: 0.5, n: 2, reveal: look.wall, frame: DARK, lit: 1, blinds: 0 })]);
    w.quad(FOOT, 0, w.len, LOW, 0.1); look.storey(w, 0.1, BASE, ground.sort((p, q) => p[0] - q[0]));
  }
  for (let k = from; k < floors; k++) {
    const y = BASE + k * H, all = holes(k);
    for (const [p, q] of stacks) all.push([p + 0.5, q - 0.5, 0.05, 2.35, (l, r) => doors(w, l, r, y + 0.05, 0.12)]);
    look.storey(w, y, k === floors - 1 ? top : y + H, all.sort((p, q) => p[0] - q[0]));
    for (const [p, q, deep] of stacks) balcony(f, w, p, q, y, deep, look.rail);
  }
  return w;
}

/** A stack of glazed balconies from a to b, `deep` metres out: slabs, a band of enamelled glass and clear glass over it. */
function glazed(f, w, a, b, floors, deep) {
  const top = BASE + floors * H, faces = [[(t, y, o) => w.P(a + t, y, deep + o), b - a, w.N], [(t, y, o) => w.P(a - o, y, t), deep, w.A.map((v) => -v)], [(t, y, o) => w.P(b + o, y, t), deep, w.A]];
  w.ledge(SHEET, a, b, top, 0, deep); w.ledge(SLAB, a, b, BASE - 0.2, 0, deep, [0, -1, 0]);
  for (const [P, len, n] of faces) {
    const quad = (hex, t0, t1, y0, y1, o = 0) => (o ? f.fine : f).quad(hex, P(t0, y0, o), P(t1, y0, o), P(t1, y1, o), P(t0, y1, o), n), bars = Math.max(1, Math.round(len / 1.4));
    for (let k = 0; k < floors; k++) { const y = BASE + k * H; quad(SLAB, 0, len, y - 0.2, y + 0.05); quad(BAND, 0, len, y + 0.05, y + 1); quad(CLEAR, 0, len, y + 1, y + H - 0.2); }
    quad(SLAB, 0, len, top - 0.2, top);
    for (let i = 0; i <= bars; i++) { const t = (len - 0.06) * (i / bars); quad(IRON, t, t + 0.06, BASE, top, 0.03); }
  }
}
const roof = (p, f, ring, y, more) => flatRoof(p, f, ring, y, { up: 0.5, coping: CAP, inside: CAP, busy: 0, edge: 0.3, deck: FELT, ...more });
const box = (p, u0, u1, v0, v1, y, h, hex = BOX) => p.box(u1 - u0, h, v1 - v0, hex, (u0 + u1) / 2, y + h / 2, (v0 + v1) / 2);

// Metres along the front and into the quarter's south, from each house's north-western corner.

/** Two that share one plan: ten floors, and eight where the south-eastern corner stands forward. What rises above that corner is a pale box over a dark line. */
function stepped(p, f, { main, south, corner: c }) {
  const top = BASE + 9 * H + 0.7, low = BASE + 7 * H + 0.6, x0 = 2.1, x1 = 12.5, x2 = 16.4, z1 = 17, z2 = 26.6, z3 = 31;
  const west = face(f, main, [x0, 0], [x0, z2], W, 9, top, 101, { skip: [[5, 12.6], [21.3, z2]], stacks: [[0.4, 4.2, 1.7]], door: 16 });
  glazed(f, west, 5, 12.6, 9, 2.1); glazed(f, west, 21.3, z2, 9, 2.1);
  face(f, main, [x0, 0], [x2, 0], N, 9, top, 102);
  const east = face(f, main, [x2, 0], [x2, z1], E, 9, top, 103, { skip: [[8.6, 9.9]] });
  east.box(PALE, 8.8, 9.7, 0.1, top, 0, 0.04); // the pale strip from top to bottom
  const front = face(f, south, [x0, z2], [c, z2], S, 9, top, 104, { skip: [[1, c - x0 - 0.6]] });
  glazed(f, front, 1, c - x0 - 0.6, 9, 2.4);
  // The pale box over the corner, two floors
  for (const [a, b, out, i] of [[[c, z2], [x1, z2], S, 0], [[x1, z1], [x1, z2], E, 1], [[x1, z1], [x2, z1], S, 2]]) face(f, pale, a, b, out, 9, top, 105 + i, { from: 7 }).quad(SEAM, 0, i === 0 ? x1 - c : i === 1 ? z2 - z1 : x2 - x1, low - 0.7, low + 0.2, 0.02);
  face(f, main, [x2, z1], [x2, z3], E, 7, low, 108); face(f, main, [c, z2], [c, z3], W, 7, low, 109);
  face(f, south, [c, z3], [x2, z3], S, 7, low, 110, { stacks: [[0.4, 3.4, 1.7]] });
  roof(p, f, [[x0, 0], [x2, 0], [x2, z1], [x1, z1], [x1, z2], [x0, z2]], top, { up: 0.7 });
  roof(p, f, [[x1, z1], [x2, z1], [x2, z3], [c, z3], [c, z2], [x1, z2]], low);
  box(p, 4.4, 11.6, 11.8, 19, top - 0.7, 2.7); box(p, 13.2, 15.8, 10.8, 13.8, top - 0.7, 2.2); box(p, 6, 7.2, 14, 15.2, top + 2, 0.7, IRON); box(p, 8.7, 9.5, 22.4, 23.2, top - 0.7, 0.9, IRON);
}

/** Nine floors in the north, eight in the south, and between them a garden on the seventh floor's roof with a pale box beside it. */
function garden(p, f) {
  const x = 14, x1 = 6, z1 = 17, z2 = 26, z3 = 31.4, top = BASE + 8 * H + 0.5, mid = BASE + 7 * H + 0.5, deck = BASE + 6 * H;
  const west = face(f, grey, [0, 0], [0, z1], W, 8, top, 121, { skip: [[5, 11.5]], door: 13.4 }), yard = face(f, grey, [0, z1], [0, z2], W, 6, deck, 122, { skip: [[2.4, 8.4]] });
  glazed(f, west, 5, 11.5, 8, 1.7); glazed(f, yard, 2.4, 8.4, 6, 1.7);
  face(f, grey, [0, z2], [0, z3], W, 7, mid, 123); face(f, grey, [0, 0], [x, 0], N, 8, top, 124); face(f, grey, [x, 0], [x, z1], E, 8, top, 125, { stacks: [[13, 16.6, 1.3]] });
  face(f, grey, [x, z1], [x, z2], E, 6, deck, 126); face(f, pale, [x, z1], [x, z2], E, 7, mid, 127, { from: 6 });
  face(f, grey, [x, z2], [x, z3], E, 7, mid, 128, { stacks: [[1.9, 5.3, 1.5]] }); face(f, grey, [0, z3], [x, z3], S, 7, mid, 129, { stacks: [[10.4, 13.9, 1.5]] });
  face(f, grey, [0, z1], [x1, z1], S, 8, top, 130, { from: 6 }); face(f, pale, [x1, z1], [x1, z2], W, 7, mid, 131, { from: 6 }); face(f, grey, [0, z2], [x1, z2], N, 7, mid, 132, { from: 6 });
  face(f, grey, [x1, z1], [x, z1], S, 8, top, 133, { from: 7 });
  roof(p, f, [[0, 0], [x, 0], [x, z1], [0, z1]], top); roof(p, f, [[x1, z1], [x, z1], [x, z3], [0, z3], [0, z2], [x1, z2]], mid);
  p.prism([[0.05, z1], [x1, z1], [x1, z2], [0.05, z2]], deck - 0.1, deck, FELT, FELT);
  yard.box(SLAB, 0, 9, deck - 0.1, deck + 0.15, 0, 0.06); yard.quad(CLEAR, 0, 9, deck + 0.15, deck + 1.1, 0.02); side(f, [0, z1], [0, z2], E, 134).quad(CLEAR, 0, 9, deck, deck + 1.1, -0.01);
  sedum(f, [0.4, 5.6, 21.2, 25.6], deck, { seed: 8 });
  for (const u of [0.5, 3, 5.5]) { box(p, u - 0.05, u + 0.05, 17.6, 21, deck + 2.3, 0.12, STEEL); for (const v of [17.7, 20.9]) box(p, u - 0.05, u + 0.05, v - 0.05, v + 0.05, deck, 2.3, STEEL); } // a pergola
  for (let v = 17.9; v < 21; v += 0.55) box(p, 0.4, 5.6, v - 0.03, v + 0.03, deck + 2.42, 0.08, STEEL);
  box(p, 9.5, 11.3, 11.3, 13.4, top - 0.5, 1.4, IRON); box(p, 9.6, 11.6, 19.5, 22, mid - 0.5, 0.9); box(p, 5.6, 6.4, 3.4, 4.2, top - 0.5, 0.8, IRON);
}

/** Nine floors of white plaster and one in seamed sheet, set back towards the north and the yard. */
function dice(p, f) {
  const x = 11.7, z = 26, low = BASE + 8 * H + 0.5, top = low - 0.5 + H + 0.2, [a, b, c, d] = [[1.6, 7.7], [x - 0.5, 7.7], [x - 0.5, z - 0.5], [1.6, z - 0.5]];
  face(f, white, [0, 0], [0, z], W, 8, low, 143, { stacks: [[2.6, 6.6, 1.5], [17.5, 21.9, 1.5]], door: 11 });
  face(f, white, [0, 0], [x, 0], N, 8, low, 144); face(f, white, [x, 0], [x, z], E, 8, low, 145); face(f, white, [0, z], [x, z], S, 8, low, 146);
  roof(p, f, [[0, 0], [x, 0], [x, z], [0, z]], low, { coping: SHEET, inside: SHEET, deck: SHEET });
  for (const [from, to, out, i] of [[a, b, N, 0], [b, c, E, 1], [d, c, S, 2], [a, d, W, 3]]) {
    const w = face(f, sheet, from, to, out, 9, top, 147 + i, { from: 8 });
    for (let t = 0.3; t < w.len; t += 0.6) w.quad(RIB, t, t + 0.03, low, low + 0.4, 0.012), w.quad(RIB, t, t + 0.03, top - 0.42, top, 0.012);
  }
  roof(p, f, [a, b, c, d], top, { up: 0.2, coping: SHEET, inside: SHEET, deck: SHEET });
  box(p, 8, 9.2, 14, 15.4, top - 0.2, 0.7, IRON); box(p, 4.4, 5, 20, 20.6, top - 0.2, 0.8);
}

const UPRIGHT = { rows: [2.5, 1], sill: 0.6, head: 1.75 };
const look = (hex, more) => ({ ...plaster(wall(hex), more), wall: wall(hex), rail: more?.rail });
const blue = look('#606e7b', UPRIGHT), olive = look('#6d7568', UPRIGHT), ochre = look('#cdb07f', UPRIGHT), silver = look('#a9acab', UPRIGHT), pale = look('#d9d5ca', { rows: [2.7, 1.5] });
const grey = look('#a8a299', { rows: [2.9, 1.6], sill: 0.8, head: 1.6, rail: flat('#43484a') }), white = look('#e4e3de'), sheet = { ...plaster(SHEET, { rows: [3.2, 1.6] }) };

export default [
  { name: 'The blue house by the creek, Kvillebäcken', at: [-1057, -1808], origin: [-1065.6, -1824.1], heading: -2.3, door: [17, 8], fine: true, build: (p, f) => stepped(p, f, { main: blue, south: silver, corner: 9 }) },
  { name: 'The olive house by the creek, Kvillebäcken', at: [-1060, -1737], origin: [-1068.4, -1753], heading: -2.3, door: [17, 8], fine: true, build: (p, f) => stepped(p, f, { main: olive, south: ochre, corner: 10.8 }) },
  { name: 'The house with a garden on its roof, Kvillebäcken', at: [-1063, -1666], origin: [-1070.2, -1682.3], heading: -0.5, door: [15, 8], fine: true, build: garden },
  { name: 'The dice house by the creek, Kvillebäcken', at: [-1066, -1598], origin: [-1071.9, -1611.3], heading: -2.4, door: [12.5, 8], fine: true, build: dice },
];
