// The district court on Ullevigatan (White, 2010): a U of two white wings and a bar, eight floors high, on a foot of three floors, two of greenish glass under a band of dark granite.
// Four ribbons of dark windows run round the white part, a fifth under a thin flat roof that stands out free over a terrace at the northern end of each wing; both ends are cut along one slanting line.
// Outline and heights are the city's base map's (foot 13.4 m, wings 33.4 m above the sea), what lies on the roofs the aerial photo's of 2025, the walls two photographs' (looked at only): the wings from
// the canal and the door in the south. Guesses, as no photo shows them: the walls of the yard, the eastern side, how the windows of the south divide. The coat of arms and every sign are left out.
// Local frame: x east, z south, y = 0 at SEA metres above the sea, the pavement at the door. See docs/reference/centre-from-above.md.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { range } from './boards.js';
import { rect } from './facade.js';
import { onWall, rod, wallOf } from './on-wall.js';

const SEA = 4, deep = -1.6, UP = [0, 1, 0], DOWN = [0, -1, 0];
const TILE = paint('#eff0ee', 'smooth'), GRANITE = paint('#625f62', 'granite'), DARK = paint('#33383b', 0), GREEN = paint('#72888a', 'enamel'), FIELD = paint('#556a6c', 'enamel'), PALE = paint('#c9cdcf', 0), YELLOW = paint('#f3dc2c', 'enamel'), CLEAR = paint('#b9c9b4', 'enamel');
const SEDUM = paint('#55544a', 0), GRAVEL = paint('#75777a', 'roofing'), SLAB = paint('#626e77', 'smooth'), RIM = paint('#e6e8e7', 0), UNDER = paint('#4d5254', 0), DECK = paint('#8d8a83', 0), PIT = paint('#2c3033', 0), POT = paint('#8a8589', 'granite'), BLACK = paint('#26282a', 0);
const LEAF = ['#4c6b35', '#62803f', '#3f5a30'].map((h) => paint(h, 0)), BLOOM = paint('#c2517d', 0);

const FOOT = 9.38, FLOOR = 3.87, TERRACE = FOOT + 4 * FLOOR, SOFFIT = 29.05, TOP = 29.4;
// Each wing: its sides, its northern end at the western and at the eastern side, where the top floor begins behind the terrace, and the hole in the roof over it.
const WINGS = [{ x0: -28.1, x1: -11.4, n0: -23.7, n1: -21.3, back: -14, hole: [-24.5, -14.3, -20, -14.6] }, { x0: 12.3, x1: 29.3, n0: -17.9, n1: -15.6, back: -8.6, hole: [16.3, 27, -14, -9.4] }];
const S = 23.6, YARD = 16.3, N = -3.8, W = -42.3, E = 43.9;
const OUTLINE = [[W, S], [W, N], [WINGS[0].x0, N], [WINGS[0].x0, WINGS[0].n0], [WINGS[0].x1, WINGS[0].n1], [WINGS[0].x1, N], [WINGS[1].x0, N], [WINGS[1].x0, WINGS[1].n0], [WINGS[1].x1, WINGS[1].n1], [WINGS[1].x1, N], [E, N], [E, S]];
const INSIDE = [[-35, 10], [-35, 0], [-20, -10], [-20, -10], [-20, -10], [0, 5], [20, -8], [20, -8], [20, -8], [35, 0], [35, 10], [0, 10]]; // a point behind each of these walls
const PORCH = [-6.1, 5, S, S + 2.4, 3.85], HUT = [-6.2, -0.8, -11, N, 3.6], TUBS = [-5.4, -2.1, 2.3, 6.6];
const wallTo = (f, a, b, inside, seed) => onWall(f, wallOf(a, b, inside), 0, seed);

/** The foot from t0 to t1: two floors of glass between dark uprights, greenish panels at the floors, then granite with a strip of windows. */
function foot(w, t0, t1, bottom = 0.15) {
  if (t1 - t0 < 0.1) return;
  const n = Math.max(1, Math.round((t1 - t0) / 1.5)), rows = [[0.15, 0.75, 2.9], [3.35, 3.95, 5.75]];
  w.quad(GRANITE, t0, t1, deep, 0.15);
  for (const [y0, y1, y2] of rows) { if (y0 < bottom) continue; w.quad(GREEN, t0, t1, y0, y1, -0.05); w.pane(t0, t1, y1, y2, { depth: 0.06, n, frame: DARK, lit: 0.45, blinds: 0.12, bar: 0.07 }); w.quad(GREEN, t0, t1, y2, y2 + 0.45, -0.05); }
  for (const i of range(n + 1)) { const t = t0 + ((t1 - t0) * i) / n; w.box(DARK, Math.max(t0, t - 0.05), Math.min(t1, t + 0.05), Math.max(0.1, bottom - 0.3), 6.2, -0.05, 0.05); }
  w.grid(GRANITE, 6.2, FOOT, [[t0 + 0.3, t1 - 0.3]], [[7.15, 8.45]], (a, b, y0, y1) => w.pane(a, b, y0, y1, { n: Math.max(1, Math.round((b - a) / 1.3)), frame: DARK, reveal: GRANITE, depth: 0.15, lit: 0.3, blinds: 0.25 }), t0, t1);
  w.box(DARK, t0, t1, FOOT - 0.06, FOOT + 0.05, -0.25, 0.05);
}

/** White tiles over the foot with ribbons of windows from a to b, on floors `from` to `to`. */
function white(w, t0, t1, a, b, from, to, top = SOFFIT) {
  const rows = range(to - from).map((i) => FOOT + FLOOR * (from + i)).map((y) => [y + 0.95, y + 2.85]);
  w.grid(TILE, FOOT + FLOOR * from, top, [[a, b]], rows, (l, r, y0, y1) => w.pane(l, r, y0, y1, { n: Math.max(1, Math.round((r - l) / 1.25)), frame: DARK, reveal: TILE, depth: 0.14, lit: 0.3, blinds: 0.25 }), t0, t1);
}

/** Glass over floors `from` to `to`, `n` panes wide, dark at the floors. */
function glazed(w, a, b, n, from, to, reveal = TILE) {
  const y0 = FOOT + 0.35 + FLOOR * from, y1 = FOOT + FLOOR * to - 0.45;
  w.sunk(FIELD, reveal, a, b, y0, y1, 0.16);
  for (const k of range(to - from)) { const y = FOOT + FLOOR * (from + k); w.pane(a, b, Math.max(y0, y + 0.75), Math.min(y1, y + 3.4), { n, d: -0.08, depth: 0.03, frame: DARK, lit: 0.35, blinds: 0.15, rails: [y + 1.45], bar: 0.07 }); }
  for (const i of range(n + 1)) { const t = a + ((b - a) * i) / n; w.box(DARK, t - 0.05, t + 0.05, y0, y1, -0.16, 0.03); }
}

/** Leaves strewn round `c` within `r`. */
function tuft(f, c, r, n, seed) {
  for (const i of range(n)) { const h = (k) => hash01(seed * 131 + i * 17 + k * 7.3) - 0.5, q = c.map((v, k) => v + h(k + 1) * 2 * r[k]), s = 0.075; f.tri(i % 11 ? LEAF[i % 3] : BLOOM, q, [q[0] + h(4) * s * 2, q[1] + s, q[2] + h(5) * s * 2], [q[0] + h(6) * s * 3 + 0.04, q[1] + h(7) * s, q[2] + h(8) * s * 3], [h(7), 0.6, h(8)]); }
}

function door(p, f, ground) {
  const [x0, x1, z0, z1, top] = PORCH, c = [0, 10], w = wallTo(f, [x0, z1], [x1, z1], c, 60), len = x1 - x0;
  for (const [a, b] of [[0, 1.1], [len - 1.1, len]]) w.quad(GRANITE, a, b, deep, top);
  w.quad(GRANITE, 1.1, len - 1.1, 3.35, top); w.quad(PALE, 1.1, len - 1.1, deep, 0.05, -0.2);
  w.pane(1.1, len - 1.1, 0.05, 3.35, { depth: 0.2, reveal: GRANITE, widths: [1.3, 1.5, 0.7, 0.9, 1.5, 1.5, 1.5], rails: [2.45], frame: PALE, lit: 0.8, blinds: 0, bar: 0.11 });
  for (const y of [0.55, 1.1, 1.65, 2.2, 2.75, 3.3]) for (const [a, b] of [[0, 1.1], [len - 1.1, len]]) f.fine?.quad(DARK, w.P(a, y, 0.012), w.P(b, y, 0.012), w.P(b, y + 0.015, 0.012), w.P(a, y + 0.015, 0.012), w.N);
  for (const x of [x0, x1]) { const s = wallTo(f, [x, z0], [x, z1], c, 61); s.quad(GRANITE, 0, z1 - z0, deep, top); }
  f.quad(GRAVEL, [x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1], UP);
  for (const [i, x] of TUBS.entries()) { const z = z1 + 1.5, g = ground(x, z); p.box(0.72, 1, 0.72, POT, x, g + 0.2, z); p.cyl(0.3, 0.24, 0.42, 10, BLACK, x, g + 0.9, z); tuft(f, [x, g + 1.2, z], [0.42, 0.26, 0.42], 190, i + 3); tuft(f, [x, g + 0.85, z], [0.45, 0.3, 0.45], 80, i + 13); }
}

/** The flat roof in pieces round its holes: its top, its dark underside, and pale edges at every free end. */
function roof(f) {
  const out = 0.9, pieces = [], rims = [];
  for (const { x0, x1, n0, n1, hole: [h0, h1, z0, z1] } of WINGS) {
    const a = x0 - out, b = x1 + out, north = (x) => n0 + ((n1 - n0) * (x - x0)) / (x1 - x0) - out;
    for (const [l, r] of [[a, h0], [h0, h1], [h1, b]]) if (l === h0) pieces.push([[l, north(l)], [r, north(r)], [r, z0], [l, z0]], [[l, z1], [r, z1], [r, YARD - out], [l, YARD - out]]); else pieces.push([[l, north(l)], [r, north(r)], [r, YARD - out], [l, YARD - out]]);
    rims.push([[a, north(a)], [b, north(b)], [0, 90]], ...rect(h0, h1, z0, z1).map((q, i, ring) => [q, ring[(i + 1) % 4], null, [(h0 + h1) / 2, (z0 + z1) / 2]]));
  }
  const [o, e] = WINGS, x0 = o.x0 - out, x1 = e.x1 + out, y0 = YARD - out, y1 = S + 0.35, slot = [-5.4, -2.4, 18.8];
  pieces.push([[x0, y0], [slot[0], y0], [slot[0], y1], [x0, y1]], [[slot[0], y0], [slot[1], y0], [slot[1], slot[2]], [slot[0], slot[2]]], [[slot[1], y0], [x1, y0], [x1, y1], [slot[1], y1]]);
  const at = (w, q) => q.n0 + ((q.n1 - q.n0) * (w - q.x0)) / (q.x1 - q.x0) - out;
  rims.push([[x0, at(x0, o)], [x0, y1], [0, 0]], [[x1, at(x1, e)], [x1, y1], [0, 0]], [[o.x1 + out, at(o.x1 + out, o)], [o.x1 + out, y0], [-20, 0]], [[e.x0 - out, at(e.x0 - out, e)], [e.x0 - out, y0], [20, 0]], [[o.x1 + out, y0], [e.x0 - out, y0], [0, 20]], [[x0, y1], [slot[0], y1], [0, 0]], [[slot[1], y1], [x1, y1], [0, 0]]);
  for (const q of pieces) { f.quad(SLAB, ...q.map(([x, z]) => [x, TOP, z]), UP); f.quad(UNDER, ...q.map(([x, z]) => [x, SOFFIT, z]), DOWN); }
  for (const [a, b, inside, from] of rims) { const e2 = wallOf(a, b, inside ?? from); if (!inside) e2.n = e2.n.map((v) => -v); const w = onWall(f, e2, 0, 70); w.quad(RIM, 0, e2.len, SOFFIT, TOP + 0.12); w.ledge(RIM, 0, e2.len, TOP + 0.12, -0.18, 0); f.quad(RIM, w.P(0, TOP, -0.18), w.P(e2.len, TOP, -0.18), w.P(e2.len, TOP + 0.12, -0.18), w.P(0, TOP + 0.12, -0.18), w.N.map((v) => -v)); }
  for (const [a, b] of [[[slot[0], slot[2]], [slot[0], S]], [[slot[1], slot[2]], [slot[1], S]], [[slot[0], slot[2]], [slot[1], slot[2]]]]) { const w = onWall(f, wallOf(a, b, [slot[0] - 9 * (a[0] !== slot[1]) + 12 * (a[0] === slot[1]), a[1] === b[1] ? 0 : 21]), 0, 71); w.quad(TILE, 0, w.len, TERRACE + 3, TOP + 0.1); }
  f.quad(TILE, [slot[0], TERRACE + 3, slot[2]], [slot[1], TERRACE + 3, slot[2]], [slot[1], TERRACE + 3, S], [slot[0], TERRACE + 3, S], UP);
}

function build(p, f, drop, ground) {
  const [o, e] = WINGS;
  OUTLINE.forEach((a, i) => {
    const b = OUTLINE[(i + 1) % OUTLINE.length], w = wallTo(f, a, b, INSIDE[i], 1 + i), len = w.len;
    if (i === 5) { const c = HUT.slice(0, 2).map((x) => x - a[0]); foot(w, 0, c[0]); foot(w, c[0], c[1], 3.3); w.quad(DARK, c[0], c[1], 3.3, 3.6); foot(w, c[1], len); return; } // over the hut in the yard
    if (i !== 11) { foot(w, 0, len); return; }
    // The south, from the east: glass, the yellow panel right beside the door, the porch, glass.
    const t = (x) => a[0] - x; foot(w, 0, t(PORCH[1] + 1.7)); foot(w, t(PORCH[1]), t(PORCH[0]), 3.3); foot(w, t(PORCH[0]), len);
    const y0 = t(PORCH[1] + 1.7), y1 = t(PORCH[1]); foot(w, y0, y1); w.quad(YELLOW, y0, y1, 0.1, 6.2, 0.08); w.box(DARK, y0, y0 + 0.06, 0.1, 6.2, 0, 0.12);
    for (const k of range(70)) { const h = (q) => hash01(k * 9.7 + q * 3.1), s = y0 + 0.1 + h(1) * 1.35, y = 0.2 + h(2) * 5.6; w.quad(k % 3 ? CLEAR : GREEN, s, s + 0.06 + h(3) * 0.2, y, y + 0.1 + h(4) * 0.4, 0.095); }
    for (const y of [2.1, 4.1]) w.quad(DARK, y0, y1, y, y + 0.06, 0.1);
  });
  // The wings: ribbons along both sides, a glazed field in the end set off towards the west.
  for (const [i, { x0, x1, n0, n1, back }] of WINGS.entries()) {
    const c = [(x0 + x1) / 2, 0], outer = i ? x1 : x0, inner = i ? x0 : x1, z = (x) => (x === x0 ? n0 : n1);
    for (const [x, s] of [[outer, S], [inner, YARD]]) {
      const w = wallTo(f, [x, z(x)], [x, s], c, 20 + i * 4 + (x === outer)), from = back - z(x);
      white(w, 0, w.len, 1.6, w.len - (x === outer ? 0.8 : 0.3), 0, 4, TERRACE); white(w, from, w.len, from + 0.8, w.len - (x === outer ? 0.8 : 0.3), 4, 5);
      w.quad(TILE, 0, from, TERRACE, TERRACE + 0.85); w.ledge(TILE, 0, from, TERRACE + 0.85, -0.25, 0); f.quad(TILE, w.P(0, TERRACE, -0.25), w.P(from, TERRACE, -0.25), w.P(from, TERRACE + 0.85, -0.25), w.P(0, TERRACE + 0.85, -0.25), w.N.map((v) => -v));
    }
    const end = wallTo(f, [x0, n0], [x1, n1], c, 30 + i), a = 0.45, b = end.len * 0.74, y0 = FOOT + 0.35, y1 = TERRACE - 0.45, rim = TERRACE + 0.85;
    end.quad(TILE, 0, a, FOOT, rim); end.quad(TILE, b, end.len, FOOT, rim); end.quad(TILE, a, b, FOOT, y0); end.quad(TILE, a, b, y1, rim); glazed(end, a, b, 6, 0, 4);
    end.ledge(TILE, 0, end.len, rim, -0.25, 0); f.quad(TILE, end.P(0, TERRACE, -0.25), end.P(end.len, TERRACE, -0.25), end.P(end.len, rim, -0.25), end.P(0, rim, -0.25), end.N.map((v) => -v));
    // The terrace, the glass behind it, and the posts under the roof.
    f.quad(DECK, [x0, TERRACE + 0.02, n0], [x1, TERRACE + 0.02, n1], [x1, TERRACE + 0.02, back], [x0, TERRACE + 0.02, back], UP);
    const g = wallTo(f, [x0, back], [x1, back], c, 34 + i); g.quad(TILE, 0, 0.8, TERRACE, SOFFIT); g.quad(TILE, g.len - 0.8, g.len, TERRACE, SOFFIT); g.pane(0.8, g.len - 0.8, TERRACE + 0.05, SOFFIT, { n: 10, frame: DARK, depth: 0.1, reveal: TILE, lit: 0.4, blinds: 0.1, rails: [TERRACE + 2.6], bar: 0.07 });
    for (const x of [x0 + 0.6, x1 - 0.6]) for (const k of [0.9, (back - n0) / 2]) rod(f, [x, TERRACE, z(x < c[0] ? x0 : x1) + k], [x, SOFFIT, z(x < c[0] ? x0 : x1) + k], 0.07, DARK);
    const h = WINGS[i].hole; p.box(2.4, 0.7, 1.5, PALE, (h[0] + h[1]) / 2, TOP + 0.35, h[3] + 1.1);
  }
  white(wallTo(f, [o.x1, YARD], [e.x0, YARD], [0, 20], 40), 0, e.x0 - o.x1, 0.3, e.x0 - o.x1 - 0.3, 0, 5);
  // The south: white, a tall field of glass near the middle, ribbons on both sides of it.
  const w = wallTo(f, [o.x0, S], [e.x1, S], [0, 0], 41), t = (x) => x - o.x0;
  white(w, 0, t(-2.4), 3, t(-6.4), 0, 5); white(w, t(5.6), w.len, t(7.6), w.len - 3, 0, 5);
  w.quad(TILE, t(-2.4), t(5.6), FOOT, FOOT + 0.35); w.quad(TILE, t(-2.4), t(5.6), FOOT + 5 * FLOOR - 0.45, SOFFIT); glazed(w, t(-2.4), t(5.6), 6, 0, 5);
  // Roofs of the foot: moss and sedum outside the U, gravel in the yard; a framed shaft and a hatch on each side.
  const y = FOOT - 0.12, lid = (hex, [a, b, c, d], h = y) => f.quad(hex, [a, h, c], [b, h, c], [b, h, d], [a, h, d], UP);
  lid(SEDUM, [W, o.x0, N, S]); lid(SEDUM, [e.x1, E, N, S]); lid(GRAVEL, [o.x1, e.x0, N, YARD]);
  for (const [a, b] of [[-32.2, o.x0], [e.x1, 33.4]]) { lid(PIT, [a, b, 13, 18.4], y + 0.03); f.band(rect(a, b, 13, 18.4), y, y + 0.5, 0.18, RIM); p.box(1.5, 0.5, 1.4, PALE, a < 0 ? -30.6 : 31, y + 0.25, 21); }
  roof(f); door(p, f, ground);
  { // the hut of glass by the way in from the car park
    const [a, b, z0, z1, top] = HUT, c = [(a + b) / 2, -6], g = (m, n, s) => { const v = wallTo(f, m, n, c, s); v.quad(GRANITE, 0, v.len, deep, 0.1); v.pane(0, v.len, 0.1, top - 0.3, { depth: 0.04, n: Math.round(v.len / 1.3), rails: [2.3], frame: DARK, lit: 0.6, blinds: 0, bar: 0.08 }); v.box(DARK, 0, v.len, top - 0.3, top + 0.05, 0, 0.1); };
    g([a, z0], [b, z0], 50); g([a, z0], [a, z1], 51); g([b, z0], [b, z1], 52); lid(GRAVEL, [a, b, z0, z1], top);
  }
}

export default [{
  name: 'The district court on Ullevigatan', at: [910, 60], origin: [944, 55], heading: 0, sea: SEA, door: [0, PORCH[3] + 0.5],
  solids: [rect(PORCH[0], PORCH[1], PORCH[2], PORCH[3]), rect(HUT[0], HUT[1], HUT[2], HUT[3])], fences: TUBS.map((x) => rect(x - 0.36, x + 0.36, PORCH[3] + 1.14, PORCH[3] + 1.86)), build,
}];
