// The two office blocks east of Hisingsbron: the brick one of 1988 on Kämpegatan (rebuilt 2019, with a glazed top floor under deep thin roofs) and the
// white one on Kilsgatan (2001 and 2013), whose south-west part is a dark house of its own. The brick house beside that is in kilsgatan-10.js. Outlines from the map; floors, windows, roofs and colours read off photos. The sides that nobody
// photographed follow the fronts. Local frame of both: x along the quay to the north-east, z away from the river.
import { ShapeUtils, Vector2 } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, edges, rect } from './facade.js';
import { CORTEN, RUST, planter } from './planters.js';
import { SEAM, flatRoof, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0], ANGLE = 34.62;
const over = (f, ring, y, hex, dir) => { for (const t of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), [])) f.tri(hex, ...t.map((i) => [ring[i][0], y, ring[i][1]]), dir); };
const FRAME = flat('#33373a'), ROOF = flat('#8b9093'), SOFFIT = flat('#cdd4da'), PIPE = flat('#5a5f62'), STONE = paint('#8f9496', 'granite'), CELLS = flat('#2a3240');

/** Thin roof reaching out over the walls: fascia, soffit and felt. */
function plate(p, f, ring, y, thick, busy, more) {
  for (const e of edges(ring)) { const w = onWall(f, e, 0, 1); w.quad(ROOF, 0, e.len, y - thick, y); w.quad(FRAME, 0, e.len, y - thick, y - thick + 0.05, 0.01); }
  over(f, ring, y - thick, SOFFIT, DOWN);
  flatRoof(p, f, ring, y, { up: 0.12, edge: 0.35, coping: ROOF, busy, ...more });
}
/** Rows of solar panels on a flat roof at `y`, tilted towards +z. */
export function solar(f, y, fields) {
  for (const [x0, x1, z0, z1] of fields) for (let z = z0; z < z1 - 0.8; z += 1.15) f.quad(CELLS, [x0, y + 0.08, z + 1], [x1, y + 0.08, z + 1], [x1, y + 0.3, z], [x0, y + 0.3, z], [0, 1, 0.22]);
}

// ---------- Kämpegatan 3 to 7
const BRICK = paint('#94624c', 'brick'), BRICK2 = paint('#80523f', 'brick'), SPLAY = flat('#d9d7d0'), TIMBER = paint('#a08c74', 'wood');
const BLACK = flat('#2b2f33'), VERDIGRIS = paint('#9db08f', 'copper'), VERDIGRIS2 = paint('#90a68c', 'copper');
const COPPER = 32.4; // from here on, metres from the river, the two houses have hipped roofs of copper
// Solar panels on the grey roofs before it: [x0, x1, z0, z1]
const PANELS = [[-39.8, -33.6, 15.4, 27], [-18.4, -11.4, 15.6, 28], [1.4, 7, 15.4, 30.2], [21.4, 27.6, 15.4, 29]];
const G = 4.4, F = 3.45, TOP = G + 3 * F + 0.45, DEEP = 14;
// Planters of rusty steel in front: [x0, x1, z0, z1, height at x0, height at x1]
const BEDS = [[-37, -24, -8.4, -5.6, 0.5, 1.05], [-19, -11, -7.6, -5.4, 0.95, 0.5], [2.5, 12, -7.2, -4.8, 0.5, 1.1], [19, 27.5, -7.4, -4.8, 1, 0.55]];

/** Brick wall with a tall window to the street and `floors` rows above, each between white stones that open outwards. */
function brickWall(f, e, floors, seed, { ground = true, top = G + floors * F + 0.6 } = {}) {
  const w = onWall(f, e, 0, seed), l = e.len, n = l > 2.4 ? Math.max(1, Math.round(l / 3.95)) : 0, half = Math.min(1.25, l / n / 2 - 0.5), S = 0.26, D = 0.3;
  const hole = (t0, t1, y0, y1, c, r) => {
    const a = t0 + S, b = t1 - S;
    f.fine.quad(SPLAY, w.P(t0, y0, 0), w.P(t0, y1, 0), w.P(a, y1, -D), w.P(a, y0, -D), w.N); f.fine.quad(SPLAY, w.P(t1, y0, 0), w.P(t1, y1, 0), w.P(b, y1, -D), w.P(b, y0, -D), w.N);
    f.fine.quad(FRAME, w.P(t0, y1, 0), w.P(t1, y1, 0), w.P(b, y1, -D), w.P(a, y1, -D), DOWN); f.fine.quad(ROOF, w.P(t0, y0, 0), w.P(t1, y0, 0), w.P(b, y0, -D), w.P(a, y0, -D), UP);
    w.box(ROOF, t0, t1, y0 - 0.05, y0, 0, 0.05);
    const street = ground && !r;
    w.pane(a, b, y0, y1, { depth: D, n: street && b - a > 1.5 ? 2 : 1, rails: street ? [y1 - 0.85] : [], frame: FRAME, bar: 0.09, lit: street ? 0.8 : 0.5, blinds: street ? 0 : 0.18 });
  };
  const rows = [...(ground ? [[0.45, 3.75]] : []), ...Array.from({ length: floors }, (_, k) => [G + k * F + 0.95, G + k * F + 2.75])], from = ground ? 0 : G;
  if (ground) { w.quad(STONE, -0.03, l + 0.03, -1.5, 0.22, 0.03); w.ledge(STONE, -0.03, l + 0.03, 0.22, 0, 0.03); }
  w.grid(BRICK, from, top, n ? w.cols(n, half * 2) : [], n ? rows : [], hole);
  if (n && ground) for (const [a] of w.cols(n, half * 2)) w.box(BLACK, a - 0.55, a - 0.4, 3.9, 4.25, 0, 0.22);
  for (const [, y] of n ? rows : []) for (const [a, b] of w.cols(n, half * 2)) w.quad(BRICK2, a - 0.05, b + 0.05, y, y + 0.24, 0.012); // upright bricks over the window
  w.box(BRICK2, 0, l, top - 0.5, top - 0.3, 0, 0.05); w.box(PIPE, 0, l, top - 0.07, top + 0.02, -0.3, 0.06);
  return w;
}
/** Curtain wall in dark or bright bars. */
const glazed = (w, t0, t1, y0, y1, step, frame, { d = 0, shop = false, rails = [] } = {}) => w.pane(t0, t1, y0, y1, { d, depth: 0.04, n: Math.max(1, Math.round((t1 - t0) / step)), rails, frame, bar: 0.09, lit: 0.5, blinds: shop ? 0 : 0.08, shop });

function kampegatan(p, f) {
  let seed = 811;
  const BACK = G + 4 * F + 0.6;
  for (const [x0, a, b, x1, z] of [[-41.3, -29.6, -20.9, -9.1, -1.5], [0, 11.3, 18.2, 29.5, 0]]) { // each house: a brick block, a glass slot with the entrance, a brick block
    const end = z ? 58 : 56.2, zd = z + DEEP, slot = z + 1.7;
    for (const [l, r] of [[x0, a], [b, x1]]) {
      const block = rect(l, r, z, zd), attic = rect(l + 0.25, r - 0.25, z + 0.25, zd);
      edges(block).forEach((e, i) => { if (i === 2) return; // 0 = the river, 1 = right, 3 = left
        const inner = (i === 1 && r === a) || (i === 3 && l === b);
        if (inner) brickWall(f, { ...e, ...(i === 1 ? { a: [a, z], b: [a, slot] } : { a: [b, slot], b: [b, z] }), len: slot - z }, 3, seed++, { top: TOP });
        else brickWall(f, e, 3, seed++, { top: TOP });
      });
      over(f, block, TOP - 0.1, ROOF, UP);
      edges(attic).forEach((e, i) => { if (i !== 2) { const w = onWall(f, e, 0, seed++); glazed(w, 0, e.len, TOP - 0.1, TOP + 2.95, 1.25, FRAME); w.box(BLACK, 0, e.len, TOP + 2.95, TOP + 3.3, -0.1, 0.03); } });
      plate(p, f, rect(l - (l === x0 ? 1.5 : 0.7), r + (r === x1 ? 1.5 : 0.7), z - 2.5, zd + 0.6), TOP + 3.65, 0.35, 0);
      for (let k = 0; k < 2; k++) { const x = l + 1.6 + k * (r - l - 5.2); rod(f, [x, TOP, z + 0.55], [x + 2, TOP + 2.9, z + 0.55], 0.07, SPLAY); rod(f, [x + 2, TOP, z + 0.56], [x, TOP + 2.9, z + 0.56], 0.07, SPLAY); }
    }
    const w = onWall(f, { a: [b, slot], b: [a, slot], len: b - a, n: [0, -1] }, 0, seed++), L = b - a, high = TOP + 3.1; // the slot
    for (let k = 0, y = 4.2; y < high; k++, y += F / 2) glazed(w, 0, L, y, Math.min(high, y + F / 2), 1.15, z ? FRAME : ROOF);
    glazed(w, 0, L, 0.05, 3.4, 1.4, FRAME, { shop: true, rails: [2.5] }); w.quad(BLACK, 0, L, 3.4, 4.2); w.box(BLACK, 0.05, L - 0.05, 3.45, 3.75, 0, 2.6); w.quad(ROOF, 0, L, -1.5, 0.05, 0.02);
    w.box(BLACK, L / 2 - 1.5, L / 2 + 1.5, 2.45, 2.62, 0, 0.12); for (const t of [L / 2 - 1.5, L / 2, L / 2 + 1.5]) w.box(BLACK, t - 0.05, t + 0.05, 0.05, 2.5, 0, 0.1); for (const t of [-0.16, 0.16]) rod(f, w.P(L / 2 + t, 0.85, 0.14), w.P(L / 2 + t, 1.6, 0.14), 0.025, SPLAY);
    // Behind them: five floors of brick around a court with a glass roof
    const ring = z ? [[x0, zd], [a, zd], [a, slot], [b, slot], [b, zd], [x1, zd], [x1, end], [x0, end]] : [[x0, zd], [a, zd], [a, slot], [b, slot], [b, zd], [x1, zd], [x1, end], [-1.25, end], [-1.25, 24], [0, 24]];
    edges(ring).forEach((e, i) => {
      if (i === 0 || i === 4) { const v = onWall(f, e, 0, 1); v.quad(BRICK, 0, e.len, TOP, BACK); return; }
      if (i < 4) return;
      if ((z && i === 5) || (!z && (i === 9 || i === 8))) { // towards the link: its floors hide the lower part up to 24 m from the river
        const hide = 24; if (i === 8) return;
        const [near, far] = e.a[1] < e.b[1] ? [e.a, e.b] : [e.b, e.a], q = [near[0], hide];
        if (far[1] > hide + 1) brickWall(f, { ...e, a: q, b: far, len: far[1] - hide }, 4, seed++);
        const v = onWall(f, { ...e, a: near, b: q, len: hide - near[1] }, 0, 1); v.quad(BRICK, 0, v.len, G, BACK);
        return;
      }
      brickWall(f, e, 4, seed++);
    });
    const sky = rect((x0 + x1) / 2 - 5, (x0 + x1) / 2 + 5, slot + 0.3, COPPER + 1); // the court, and the glass street from it to the river
    flatRoof(p, f, ring, BACK, { coping: PIPE, inside: BRICK2, busy: 0 });
    const c = (x0 + x1) / 2, [z0, z1] = [sky[0][1], sky[2][1]], h = BACK + 1.9;
    for (const s of [-1, 1]) f.quad(UNLIT, [c + 5 * s, BACK - 0.5, z0], [c + 5 * s, BACK - 0.5, z1], [c, h, z1], [c, h, z0], [s, 1.8, 0]);
    for (const [q, dir] of [[z0, -1], [z1, 1]]) f.tri(ROOF, [c - 5, BACK - 0.5, q], [c + 5, BACK - 0.5, q], [c, h, q], [0, 0, dir]);
    // The copper: slopes down to the three outer walls, nearly flat on top with a sunk place for plant, a white box and a low one of glass
    const west = z ? x0 - 0.25 : -1.5, foot = rect(west, x1 + 0.25, COPPER, end + 0.25), brow = rect(x0 + 5.5, x1 - 6.5, COPPER + 0.4, end - 7), Y = BACK + 0.03, high2 = Y + 2.3;
    f.slope(foot, brow, Y, high2, VERDIGRIS); f.quad(VERDIGRIS2, ...brow.map(([u, v]) => [u, high2, v]), UP);
    for (const [l, r] of [[west, c - 5], [c + 5, x1 + 0.25]]) f.quad(VERDIGRIS2, [l, BACK - 0.7, COPPER], [r, BACK - 0.7, COPPER], [r, Y, COPPER], [l, Y, COPPER], [0, 0, -1]);
    p.prism(rect(x1 - 13, x1 - 9.4, COPPER + 4, COPPER + 16), high2, high2 + 0.05, BLACK, BLACK);
    p.prism(rect(x1 - 11.8, x1 - 9.6, COPPER + 1.5, COPPER + 13), high2, high2 + 1.3, SPLAY, SPLAY);
    p.prism(rect(x1 - 17.4, x1 - 13.4, COPPER + 6, COPPER + 13.5), high2, high2 + 0.5, UNLIT, UNLIT);
    for (let q = z0; q <= z1 + 0.1; q += (z1 - z0) / 14) for (const s of [-1, 1]) rod(f, [c + 5 * s, BACK - 0.48, q], [c, h + 0.02, q], 0.05, ROOF);
  }
  solar(f, BACK - 0.7, PANELS);
  // The link between the two: dark steel and glass, with a terrace on top
  const over4 = G + 3 * F;
  for (const [e, front] of [[{ a: [0, 4.35], b: [-9.1, 4.35], len: 9.1, n: [0, -1] }, true], [{ a: [-9.1, 24], b: [0, 24], len: 9.1, n: [0, 1] }, false]]) {
    const w = onWall(f, e, 0, seed++), cols = [[0.15, 1.7], [2.05, 3.3], [3.4, 4.65], [5.05, 6.4], [6.85, 8.95]];
    w.quad(BLACK, 0, 9.1, -1.5, 0);
    w.grid(BLACK, 0, over4 + 0.5, cols, [[0.1, 3.5], ...[0, 1, 2].map((k) => [G + k * F + 0.25, G + k * F + 3.05])], (t0, t1, y0, y1, c, r) => w.pane(t0, t1, y0, y1, { depth: 0.12, reveal: BLACK, frame: FRAME, bar: 0.08, lit: 0.6, blinds: 0, rails: !r && c === 0 ? [2.4] : [] }));
    for (let k = 0; k < 4; k++) w.box(FRAME, 0, 9.1, G + k * F - 0.15, G + k * F + 0.05, 0, 0.1);
    if (!front) continue;
    w.box(BLACK, 0, 9.1, over4 + 0.05, over4 + 0.5, 0, 1.2);
    for (let t = 0; t <= 9.1; t += 0.14) rod(f.fine, w.P(t, over4 + 0.5, 1.1), w.P(t, over4 + 1.55, 1.1), 0.012, FRAME); rod(f, w.P(0, over4 + 1.57, 1.1), w.P(9.1, over4 + 1.57, 1.1), 0.035, FRAME);
  }
  over(f, rect(-9.1, 0, 4.35, 24), over4 + 0.5, TIMBER, UP);
  const back = rect(-9.1, 0, 10, 24); for (const i of [0, 2]) { const e = edges(back)[i], w = onWall(f, e, 0, seed++); glazed(w, 0, e.len, over4 + 0.5, over4 + 3.3, 1.5, FRAME); w.box(BLACK, 0, e.len, over4 + 3.3, over4 + 3.8, 0, 0.3); }
  flatRoof(p, f, back, over4 + 3.8, { up: 0.3, coping: PIPE, busy: 0 });
  for (const x of [-6.8, -3.2]) { p.box(1.8, 0.06, 0.8, TIMBER, x, over4 + 1.24, 6.8); for (const s of [-1, 1]) { p.box(1.8, 0.05, 0.3, TIMBER, x, over4 + 0.95, 6.8 + s * 0.7); p.box(0.08, 0.7, 1.4, FRAME, x + s * 0.7, over4 + 0.85, 6.8); } }
  // Entrance of rusty steel on the side of the inner street
  const s = onWall(f, { a: [-14, 58], b: [-36, 58], len: 22, n: [0, 1] }, 0, 1);
  s.box(CORTEN, 9, 12.4, -1, 7.6, 0, 1.5); s.box(CORTEN, 8.2, 13.2, 7.3, 7.6, 0, 3.2); s.quad(SEAM, 9.6, 11.8, 0, 2.6, 1.51); s.pane(9.7, 11.7, 0.1, 2.5, { d: 1.55, depth: 0.02, n: 2, shop: true, frame: RUST, bar: 0.1 });
  for (let t = 9.3; t < 12.4; t += 0.31) s.box(RUST, t, t + 0.04, 2.8, 7.2, 1.5, 1.54); for (let y = 3.9; y < 7; y += 1.1) s.box(RUST, 9, 12.4, y, y + 0.05, 1.5, 1.55);
  // Planters, with a timber bench along each
  for (const [x0, x1, z0, z1, h0, h1] of BEDS) {
    const g = planter(p, f, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], h0, h1, { seed: x0 });
    for (let k = 0; k < 3; k++) p.box(3.2, 0.06, 0.13, TIMBER, (x0 + x1) / 2, g + 0.47, z1 + 0.13 + k * 0.16); for (const o of [-1.3, 1.3]) p.box(0.1, 0.9, 0.42, RUST, (x0 + x1) / 2 + o, g, z1 + 0.27);
    p.bare([x0 - 0.2, z0 - 0.2], [x1 + 0.2, z0 - 0.2], [x1 + 0.2, z1 + 0.8], [x0 - 0.2, z1 + 0.8]);
  }
}

// ---------- Kilsgatan 4
const WHITE = paint('#d3d6d6', 'step'), JOINT = flat('#a9aeb0'), CLOTH = flat('#b4b9bb');
const RK = [[0, 0], [0, 54.4], [-73.5, 54.4], [-73.5, 33.2], [-68.6, 33.2], [-68.6, 16.5], [-73.3, 16.5], [-73.3, 0]];
const DARK = paint('#4b4f53', 'enamel'), PALE = paint('#b9bbb8', 'granite'), GATE = flat('#6b7073'), MEMBRANE = flat('#a6aba7'), LIGHTS = paint('#3f6f9e', 'pane');
// Solar panels on its roof: [x0, x1, z0, z1]
const SOLAR = [[-68.5, -59, 1, 10], [-50, -36, 9.6, 14], [-31, -10.5, 9.2, 11], [-63, -55, 14.5, 30], [-68.5, -58, 33, 50], [-11, -6.5, 20, 25], [-12, -7, 27.5, 31], [-29, -25, 27.5, 31.5], [-29, -24.5, 33, 47]];
const ATRIUM = [[-17.7, 17.4], [-45.2, 17.4], [-52.1, 27.8], [-52.1, 33.1], [-45.3, 43.3], [-37.2, 43.3], [-37.2, 24.5], [-17.7, 24.5]];

/** Saw-tooth roof of glass over a ring, rows along x: a long blue slope, then a short grey back. */
function sawTeeth(f, ring, y, step = 2.4, h = 1.25) {
  const zs = ring.map((v) => v[1]), end = Math.max(...zs), E = edges(ring);
  for (let z = Math.min(...zs); z < end - 1; z += step) {
    const c = Math.min(end, z + step), cross = (m) => E.filter(({ a, b }) => (a[1] - m) * (b[1] - m) < 0).map(({ a, b }) => a[0] + ((b[0] - a[0]) * (m - a[1])) / (b[1] - a[1])).sort((a, b) => a - b);
    const near = cross(z + 0.2), far = cross(c - 0.2), cut = near.map((v, i) => Math[i % 2 ? 'min' : 'max'](v, far[i])), k = z + (c - z) * 0.72;
    for (let i = 0; i + 1 < cut.length; i += 2) {
      const l = cut[i] + 0.3, r = cut[i + 1] - 0.3;
      f.quad(LIGHTS, [l, y, z], [r, y, z], [r, y + h, k], [l, y + h, k], [0, 1, -0.7]); f.quad(MEMBRANE, [l, y + h, k], [r, y + h, k], [r, y, c], [l, y, c], [0, 0.5, 1]);
      for (const [x, s] of [[l, -1], [r, 1]]) f.tri(MEMBRANE, [x, y, z], [x, y, c], [x, y + h, k], [s, 0, 0]);
      for (let x = l; x < r; x += 3) f.quad(MEMBRANE, [x, y + 0.03, z], [x + 0.09, y + 0.03, z], [x + 0.09, y + h + 0.03, k], [x, y + h + 0.03, k], [0, 1, -0.7]);
    }
  }
}

function kilsgatan(p, f) {
  const G0 = 5.9, F0 = 3.55, T = G0 + 3 * F0 + 0.45, H = T + 2.3;
  let seed = 901;
  const slab = { depth: 0.16, reveal: FRAME, frame: FRAME, bar: 0.08, lit: 0.5, blinds: 0.12 };
  /** Three ribbons over a tall street floor. `shade` = cloth blinds held out from the wall; `first`/`last` = the ribbon turns the corner. */
  const front = (e, { shade = false, first = false, last = false, blank = false, box = 0 } = {}) => {
    const w = onWall(f, e, 0, seed++), l = e.len, n = Math.max(1, Math.round(l / 15.5)), s = l / n;
    w.quad(STONE, -0.03, l + 0.03, -1.5, 0.95, 0.03); w.ledge(STONE, -0.03, l + 0.03, 0.95, 0, 0.03);
    if (l < 2.6) { w.quad(WHITE, 0, l, 0.95, T); return w; }
    const m = Math.max(1, Math.round(l / 2.45)), tall = blank ? [] : w.cols(m, 1.55).map(([a, b], i) => (first && !i ? [0, b] : last && i === m - 1 ? [a, l] : [a, b]));
    w.grid(WHITE, 0.95, G0 - 0.2, tall, tall.length ? [[0.96, 5]] : [], (t0, t1, y0, y1, c) => w.pane(t0, t1, y0, y1, { ...slab, depth: 0.3, reveal: WHITE, rails: [3.6], n: t1 - t0 > 1.8 ? 2 : 1, lit: 0.8, blinds: 0 }));
    if (blank) w.quad(STONE, 0, l, 0.95, 3.4, 0.03);
    const cols = Array.from({ length: n }, (_, i) => [i ? i * s + 0.45 : first ? 0 : 0.7, i < n - 1 ? (i + 1) * s - 0.45 : last ? l : l - 0.7]);
    w.grid(WHITE, G0 - 0.2, T, cols, [0, 1, 2].map((k) => [G0 + k * F0 + 0.95, G0 + k * F0 + 2.6]), (t0, t1, y0, y1, c, r) => {
      const gap = r === 2 && box ? 1.4 + box : 0, a = gap && first && !c ? gap : t0, b = gap && last && c === n - 1 ? l - gap : t1; // the top one stops short of the corner window
      if (a > t0) w.quad(WHITE, t0, a, y0, y1); if (b < t1) w.quad(WHITE, b, t1, y0, y1);
      w.pane(a, b, y0, y1, { ...slab, n: Math.max(1, Math.round((b - a) / 1.7)) });
      if (!shade) return;
      for (let t = a + (first && !c ? 1.6 : 0.05); t < b - 1.6; t += 1.75) { const u = Math.min(b, t + 1.65), low = y1 - 0.62; for (const [d, dir] of [[0.012, UP], [0, DOWN]]) f.quad(CLOTH, w.P(t, y1 + 0.05 + d, 0.06), w.P(u, y1 + 0.05 + d, 0.06), w.P(u, low + d, 1), w.P(t, low + d, 1), [w.N[0], dir[1] * 2, w.N[2]]); rod(f.fine, w.P(t, y0 + 0.2, 0.05), w.P(t, low, 1), 0.018, PIPE); }
      rod(f, w.P(a, y1 - 0.62, 1), w.P(b, y1 - 0.62, 1), 0.03, PIPE); w.box(ROOF, a, b, y1 + 0.02, y1 + 0.16, 0, 0.14);
    });
    for (let i = 1; i < n; i++) rod(f, w.P(i * s, 0.2, 0.12), w.P(i * s, T, 0.12), 0.07, ROOF);
    for (const y of [G0 - 0.2, ...[1, 2].map((k) => G0 + k * F0)]) w.quad(JOINT, 0, l, y - 0.012, y + 0.012, 0.012);
    for (let i = 1, q = Math.round(l / 5); i < q; i++) for (let k = 0; k < 3; k++) w.quad(JOINT, (l * i) / q - 0.012, (l * i) / q + 0.012, G0 + k * F0 - (k ? 0.95 : 0.2), G0 + k * F0 + 0.95, 0.012);
    return w;
  };
  /** The dark house: a pale street floor with a gate for cars, four ribbons of windows. */
  const dark = (e) => {
    const w = onWall(f, e, 0, seed++), l = e.len, low = 3.75, high = (T - low) / 4;
    w.quad(STONE, 0, l, -1.5, 0.3, 0.02);
    w.grid(PALE, 0.3, low, [[1.2, 5.4], [6.6, 9.4], [10.2, 13], [13.8, 16.6], [17.6, 20]], [[0.35, 3]], (t0, t1, y0, y1, c) => (c ? w.pane(t0, t1, y0, y1, { ...slab, n: 2, lit: 0.8, blinds: 0 }) : w.quad(GATE, t0, t1, y0, y1, 0.02)));
    for (let y = 0.8; y < 3; y += 0.45) w.quad(JOINT, 1.2, 5.4, y, y + 0.02, 0.035);
    w.grid(DARK, low, T, [[0.5, l - 0.5]], [0, 1, 2, 3].map((k) => [low + k * high + 1, low + k * high + 2.65]), (t0, t1, y0, y1) => { w.pane(t0, t1, y0, y1, { ...slab, n: 12 }); w.box(PIPE, t0, t1, y0 - 0.06, y0, 0, 0.1); });
  };
  /** The south wall, bare since the house before it was pulled down: white slabs, and some windows in the middle. `out` = as far as nothing hides it. */
  const blind = (e, out) => {
    const w = onWall(f, e, 0, seed++), l = e.len, step = (T - 0.35) / 5;
    w.quad(STONE, 0, l, -1.5, 0.35, 0.02);
    w.grid(WHITE, 0.35, T, w.cols(6, 1.5, 19, 32), [1, 2, 3, 4].map((k) => [0.35 + k * step + 0.9, 0.35 + k * step + 2.4]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { ...slab, n: 1 }));
    for (let k = 1; k < 5; k++) w.quad(JOINT, 0, l, 0.35 + k * step - 0.015, 0.35 + k * step + 0.015, 0.012);
    for (let t = 4.9; t < l; t += 4.9) if (t < 18.5 || t > 32.5) w.quad(JOINT, t - 0.015, t + 0.015, t > out ? 12 : 0.35, T, 0.012);
  };
  edges(RK).forEach((e, i) => (i === 1 ? blind(e, 52) : i === 2 ? dark(e) : front(e, { shade: i === 0, first: i === 0, last: i === 7, box: i === 0 || i === 7 ? 4.6 : 0, blank: i === 3 || i === 4 })));
  // The corner by the quay: a window of two panes round the top floor, in a frame that stands out
  const E = edges(RK), y0 = G0 + 2 * F0 + 0.5, y1 = T - 0.25;
  for (const [e, a, b] of [[E[0], 0, 4.8], [E[7], E[7].len - 4.8, E[7].len]]) {
    const w = onWall(f, e, 0, seed++); w.pane(a, b, y0, y1, { d: 0.14, depth: 0, n: 1, frame: FRAME, bar: 0.16, lit: 1, blinds: 0 }); w.ledge(FRAME, a, b, y1, 0, 0.14); w.ledge(FRAME, a, b, y0, 0, 0.14, DOWN);
    const end = a ? a : b, A = w.P(1, 0, 0), O = w.P(0, 0, 0), k = a ? -1 : 1; f.quad(FRAME, w.P(end, y0, 0), w.P(end, y0, 0.14), w.P(end, y1, 0.14), w.P(end, y1, 0), [(A[0] - O[0]) * k, 0, (A[2] - O[2]) * k]);
  }
  p.box(0.3, y1 - y0, 0.3, FRAME, 0, (y0 + y1) / 2, 0);
  // Two glass slots from the ground up, and the door
  const slot = (e, a, b) => { const w = onWall(f, e, 0, seed++); for (let k = 0; k < 4; k++) glazed(w, a, b, k ? G0 + (k - 1) * F0 + 0.35 : 0.3, G0 + k * F0 + 0.2, 1.5, FRAME, { d: 0.2, shop: !k, rails: k ? [] : [2.6] }); w.box(FRAME, a - 0.1, b + 0.1, T - 0.25, T, 0, 0.26); for (const t of [a - 0.1, b]) w.box(FRAME, t, t + 0.1, 0, T, 0, 0.26); return w; };
  slot(E[0], 34, 38.6); const d = slot(E[7], 34.4, 40.2);
  d.box(PIPE, 34, 40.6, 3.1, 3.32, 0, 2.4); d.quad(STONE, 34.4, 40.2, -1, 0.3, 0.22);
  for (const t of [36, 37.3, 38.6]) d.box(ROOF, t - 0.05, t + 0.05, 0.3, 2.6, 0.2, 0.3);
  p.steps(-73.3 + 37.3, -0.3, 0, -1, 3.4, 0.3);
  // Top floor, set back, and the roof that reaches out over the walls
  const attic = p.grow(RK, -1.3);
  over(f, RK, T, ROOF, UP);
  for (const e of edges(attic)) { const w = onWall(f, e, 0, seed++); glazed(w, 0, e.len, T, H, 1.6, FRAME); }
  plate(p, f, p.grow(RK, 1.5), H + 0.3, 0.3, 0.9, { deck: MEMBRANE, taken: rect(-52.1, -2.4, 17.4, 43.3).flat() });
  solar(f, H + 0.22, SOLAR);
  p.prism(ATRIUM, H, H + 0.5, FRAME, ROOF); f.band(ATRIUM, H + 0.35, H + 0.55, 0.08, ROOF);
  sawTeeth(f, ATRIUM, H + 0.5); sawTeeth(f, rect(-16.4, -2.4, 33.6, 43.2), H + 0.2);
}

export default [
  { name: 'Kämpegatan 3', at: [345, -855], origin: [333.5, -893.7], heading: ANGLE, door: [14.7, -1], fine: true, solids: BEDS.map(([a, b, c, d]) => rect(a, b, c, d + 0.5)), build: kampegatan },
  { name: 'Kilsgatan 4', at: [420, -815], also: [[365, -785]], origin: [401.8, -849.1], heading: ANGLE, door: [-36, -1], fine: true, build: kilsgatan },
];
