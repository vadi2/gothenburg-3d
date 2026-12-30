// The offices of about 1990 between Lilla Bommens torg and the bridge ramp: the long pale house with round bays along the street (no. 6), the
// five-floor one with glass stairs behind it (no. 4), and the house that closes their inner street with a gateway. Outlines and heights from
// the map, floors, bays, columns and colours read off photos; the backs nobody photographed follow the fronts.
import { ShapeUtils, Vector2 } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, edges } from './facade.js';
import { SEAM, flatRoof, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), concrete = (hex) => paint(hex, 'concrete');
const UP = [0, 1, 0], DOWN = [0, -1, 0];
const PALE = concrete('#cdc9c4'), BEIGE = concrete('#b8b4ac'), BAND = concrete('#8d7a70'), BASE = concrete('#9f978e'), COLUMN = flat('#a39385'), JOINT = flat('#aba6a0'), COPING = flat('#bfc4c5');
const WHITE = flat('#dedfdc'), BROWN = flat('#62504a'), STEEL = flat('#4b4f53'), METAL = flat('#6c7177'), SOFFIT = flat('#b7b0a8'), BLACK = flat('#202224'), DOOR = flat('#8f9596'), RAIL = flat('#7f8a8f'), SLABS = paint('#99948c', 'paving'), SNOW = flat('#dfe1de'), BLUE = paint('#3f6f9e', 'pane');

/** Metres east and north to the site's own frame. */
const local = ([e0, n0]) => (list) => list.map(([e, n]) => [e - e0, n0 - n]);
const over = (f, ring, y, hex, dir) => { for (const t of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), [])) f.tri(hex, ...t.map((i) => [ring[i][0], y, ring[i][1]]), dir); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Points from a to b on a bow that swells `h` metres away from the point `from`. */
function bow(a, b, h, n, from) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = mix(a, b, 0.5), o = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], s = (m[0] - from[0]) * o[0] + (m[1] - from[1]) * o[1] < 0 ? -1 : 1;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, d = h * s * (1 - (2 * t - 1) ** 2), q = mix(a, b, t); return [q[0] + o[0] * d, q[1] + o[1] * d]; });
}
/** The same line `d` metres further out, seen from the point `from`. */
const push = (line, d, from) => line.map((q, i) => {
  const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], s = (q[0] - from[0]) * o[0] + (q[1] - from[1]) * o[1] < 0 ? -d : d;
  return [q[0] + o[0] * s, q[1] + o[1] * s];
});
const sideOf = (a, b, from) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, (a[0] - b[0]) / len], s = (a[0] - from[0]) * n[0] + (a[1] - from[1]) * n[1] < 0 ? -1 : 1; return { a, b, len, n: [n[0] * s, n[1] * s] }; };

/** Joints between the panels of a wall: one at every floor, uprights `step` apart. */
function joints(w, y0, y1, F, step, d = 0.012) {
  for (let y = y0 + F; y < y1 - 0.5; y += F) w.quad(JOINT, 0, w.len, y - 0.015, y + 0.015, d);
  const n = Math.round(w.len / step); for (let i = 1; i < n; i++) w.quad(JOINT, (w.len * i) / n - 0.015, (w.len * i) / n + 0.015, y0, y1, d);
}

/** Box on a roof. */
const block = (f, ring, y0, y1, hex) => { f.walls(ring, y0, y1, hex); over(f, ring, y1, hex, UP); };
/** Glass over the four corners a, b, c, d, with a ridge from the middle of a-b to the middle of c-d and white bars. */
function glassRoof(f, [a, b, c, d], y, h) {
  const at = ([x, z], k) => [x, y + k, z], p = mix(a, b, 0.5), q = mix(d, c, 0.5), ring = [a, b, c, d], m = mix(p, q, 0.5);
  f.walls(ring, y, y + 0.3, SNOW);
  for (const [s, t] of [[a, d], [b, c]]) {
    f.quad(BLUE, at(s, 0.3), at(t, 0.3), at(q, h), at(p, h), [s[0] - p[0], 2, s[1] - p[1]]);
    for (let i = 0; i <= 8; i++) rod(f, at(mix(s, t, i / 8), 0.33), at(mix(p, q, i / 8), h + 0.03), 0.05, SNOW);
  }
  for (const [s, t, k] of [[a, b, p], [d, c, q]]) f.tri(BLUE, at(s, 0.3), at(t, 0.3), at(k, h), [k[0] - m[0], 0, k[1] - m[1]]);
}

// ---------- No. 6
const SIX = [110, 567], six = local(SIX);
const R6 = six([
  [87.5, 602.6], [89.5, 603.1], [91.2, 605.4], [90.8, 606.6], [103.5, 610], [104.2, 607.2], [110.2, 608.7], [112.4, 601], [115, 597.2], [115.7, 593.4], [115.3, 590], [119.5, 575], [122.1, 571.4], [122.8, 568.5], [122.5, 564.3],
  [126.5, 549.2], [129.4, 544.8], [130, 541.8], [129.6, 538.2], [130.1, 536.7], [128.5, 535.7], [126.7, 533.3], [124.8, 531.8], [122.8, 530.6], [120.6, 530.1], [109.3, 521.8], [107.2, 529.3], [110.9, 530.3],
  [106.3, 546.7], [102.8, 545.8], [100.2, 550], [97.7, 560.7], [98.6, 561.2], [91.8, 586.2], [90.2, 587.6], [88.3, 595], [87.4, 596.7]]);
const [BACK] = six([[106, 567]]), [ARC1, ARC0] = six([[109.5, 600.2], [116.6, 574.2]]); // the wall behind the arcade
const GATE = six([[122.8, 530.6], [120.6, 530.1], [109.3, 521.8], [107.2, 529.3], [110.9, 530.3], [112, 533], [119, 534.4]]); // what is solid south of the passage
const FLOOR = six([[106.3, 546.7], [126.8, 549.4], [129.6, 535.2], [111.2, 529.2]]); // the ground in the passage
const POSTS = six([[127.4, 546.9], [128.8, 539.4], [127, 535], [122.6, 532.2], [117.4, 545.2], [119.6, 536.6], [118.9, 576], [117.5, 581], [116.1, 586], [115.2, 591], [114.6, 596.2], [112.1, 600.7]]);
const MAIN = [...R6.slice(0, 7), ARC1, ARC0, ...bow(R6[11], R6[14], 1.1, 7, BACK), R6[15], ...R6.slice(28)];
const post = ([x, z], r = 0.42) => Array.from({ length: 6 }, (_, i) => [x + Math.cos((i * Math.PI) / 3) * r, z + Math.sin((i * Math.PI) / 3) * r]);

function number6(p, f) {
  const G = 6.9, F = 3.1, TOP = G + 5 * F, EDGE = TOP + 0.7, y = (k) => G + k * F;
  const pane = (w, d = 0) => (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { d, depth: 0.16, reveal: WHITE, frame: WHITE, bar: 0.1, widths: [0.36, 0.95], lit: 0.45, blinds: 0.3 });
  let seed = 501;
  const outline = [];
  /** A flat front: a small white window every three metres or so, on five floors. */
  const plain = (a, b, from = BACK) => {
    outline.push(a);
    const w = onWall(f, sideOf(a, b, from), 0, seed++), n = w.len > 1.9 ? Math.max(1, Math.round(w.len / 3.25)) : 0;
    w.grid(PALE, G, EDGE, n ? w.cols(n, 1.31) : [], n ? [0, 1, 2, 3, 4].map((k) => [y(k) + 0.95, y(k) + 2.4]) : [], pane(w));
    joints(w, G, EDGE, F, 3.25);
    return w;
  };
  /** Ribbon of windows on a line that stands out from the wall behind it; closed below and at both ends. */
  const ribbon = (back, front, from, y0, y1, floors, bars) => {
    for (let i = 0; i + 1 < front.length; i++) {
      const w = onWall(f, sideOf(front[i], front[i + 1], from), 0, seed++);
      w.grid(PALE, y0, y1, [[0.05, w.len - 0.05]], floors.map((k) => [y(k) + 0.9, y(k) + 2.45]), (t0, t1, a, b) => w.pane(t0, t1, a, b, { depth: 0.12, n: bars ? 2 : 1, rails: bars ? [a + 0.95] : [], reveal: WHITE, frame: WHITE, bar: 0.09, lit: 0.5, blinds: 0.35 }));
      for (const [h, dir] of [[y0, DOWN], [y1, UP]]) f.quad(h === y0 ? PALE : COPING, [front[i][0], h, front[i][1]], [front[i + 1][0], h, front[i + 1][1]], [back[i + 1][0], h, back[i + 1][1]], [back[i][0], h, back[i][1]], dir);
      w.quad(JOINT, 0, w.len, y0 + 0.1, y0 + 0.13, 0.012);
    }
    const last = front.length - 1;
    for (const [i, j] of [[0, 1], [last, last - 1]]) { const w = onWall(f, sideOf(back[i], front[i], front[j]), 0, 1); w.quad(PALE, 0, w.len, y0, y1); }
  };
  /** Round bay to the street: a wall that swells a little, a ribbon of three floors on it, and a drum over both on the top floor. */
  const bay = (a, b, from = BACK) => {
    const line = bow(a, b, 1.1, 7, from);
    outline.push(...line.slice(0, -1));
    for (let i = 0; i < 7; i++) {
      const w = onWall(f, sideOf(line[i], line[i + 1], from), 0, seed++);
      for (let k = 0; k < 4; k++) if (k ? i % 6 === 0 : i % 2 === 0) w.grid(PALE, y(k), y(k + 1), w.cols(1, 1.2), [[y(k) + 0.95, y(k) + 2.4]], pane(w)); else if (!k || i % 6 === 0) w.quad(PALE, 0, w.len, y(k), y(k + 1));
      w.quad(PALE, 0, w.len, y(1), y(1) + 0.5); w.quad(PALE, 0, w.len, y(4), EDGE);
    }
    const mid = line.slice(1, 7);
    ribbon(mid, push(mid, 0.6, from), from, y(1) + 0.45, y(4) + 0.05, [1, 2, 3], true);
    ribbon(line, push(line, 1.1, from), from, y(4) - 0.1, EDGE + 0.04, [4], false);
  };
  /** Rounded corner with a ribbon on every floor, on the outline itself. */
  const corner = (pts, from, drum) => {
    outline.push(...pts.slice(0, -1));
    for (let i = 0; i + 1 < pts.length; i++) {
      const w = onWall(f, sideOf(pts[i], pts[i + 1], from), 0, seed++), n = Math.max(1, Math.round(w.len / 1.3));
      w.grid(PALE, G, EDGE, w.len > 0.9 ? [[0.12, w.len - 0.12]] : [], (drum ? [1, 2, 3] : [0, 1, 2, 3, 4]).map((k) => [y(k) + 0.95, y(k) + 2.4]), (t0, t1, a, b) => w.pane(t0, t1, a, b, { depth: 0.16, n, reveal: WHITE, frame: WHITE, bar: 0.09, lit: 0.5 }));
    }
    if (drum) ribbon(pts, push(pts, 0.9, from), from, y(4) - 0.1, EDGE + 0.04, [4], false);
  };
  const [S] = six([[118, 541]]), run = (i, j) => { for (let k = i; k < j; k++) plain(R6[k], R6[k + 1]); };
  run(0, 7); bay(R6[7], R6[10]); const w1 = plain(R6[10], R6[11]); bay(R6[11], R6[14]); const w2 = plain(R6[14], R6[15]); bay(R6[15], R6[18]); plain(R6[18], R6[19], S);
  corner(R6.slice(19, 25), S, true); plain(R6[24], R6[25], S); plain(R6[25], R6[26], S); plain(R6[26], R6[27], six([[112, 527]])[0]); plain(R6[27], R6[28], S); plain(R6[28], R6[29]); corner(R6.slice(29, 32), BACK); plain(R6[31], R6[32]); plain(R6[32], R6[33]); corner(R6.slice(33, 37), BACK); plain(R6[36], R6[0]);
  f.band(outline, G - 0.35, G + 0.08, 0.06, BAND); for (const k of [1, 2]) f.band(outline, y(k) - 0.12, y(k) + 0.12, 0.045, BAND);
  for (const w of [w1, w2]) for (const t of [0.35, w.len - 0.35]) rod(f, w.P(t, 0, 0.12), w.P(t, EDGE - 0.2, 0.12), 0.07, COPING);
  // Glazed top floor, set back from the edge
  const attic = six([[92, 599.5], [106.5, 604], [109.5, 598], [111.5, 590], [115.5, 575], [118.5, 565], [122.5, 549], [125, 542], [123.5, 536.5], [119.5, 534], [113.5, 533], [109.8, 547], [104, 562], [97, 586]]);
  const H = EDGE + 2.4;
  for (const e of edges(attic)) { const w = onWall(f, e, 0, seed++); w.quad(METAL, 0, w.len, TOP, EDGE); w.pane(0, w.len, EDGE, H - 0.2, { depth: 0.02, n: Math.max(1, Math.round(w.len / 1.9)), frame: STEEL, bar: 0.09, blinds: 0, lit: 0.3 }); w.box(COPING, 0, w.len, H - 0.2, H + 0.1, 0, 0.35); }
  flatRoof(p, f, outline, EDGE, { up: 0.7, edge: 0.3, coping: COPING, inside: BASE, busy: 0 }); flatRoof(p, f, attic, H + 0.1, { up: 0.15, coping: SNOW, busy: 0, deck: SNOW });
  // White from end to end, as the aerial photo of 2025 shows it: two long lights of glass, white boxes in rows between them, a low round one in the south
  const Y = H - 0.05;
  for (const [a, b, c, d] of [[[98.6, 591.6], [104.1, 592.6], [106.4, 581.7], [101.1, 580.4]], [[107.8, 558.2], [113.4, 559.4], [116.6, 547], [111.4, 545.2]]]) glassRoof(f, six([a, b, c, d]), Y, 1.5);
  for (const [u, v] of [[97.4, 575.2], [98.5, 570.8], [99.7, 566.2]]) block(f, six([[u, v], [u + 7.6, v + 1.9], [u + 8.3, v - 0.8], [u + 0.7, v - 2.7]]), Y, Y + 1.5, SNOW);
  const [DRUM] = six([[118.8, 541]]); block(f, Array.from({ length: 20 }, (_, i) => [DRUM[0] + Math.cos((i * Math.PI) / 10) * 4.4, DRUM[1] + Math.sin((i * Math.PI) / 10) * 4.4]), Y, Y + 0.9, SNOW);
  // Street level. The upper floors rest on columns: over the passage in the south, and along the footway in the north.
  over(f, outline, G - 0.3, SOFFIT, DOWN);
  for (const q of POSTS) { const [x, z] = q; p.cyl(0.42, 0.42, G + 1.2, 14, COLUMN, x, (G - 1.6) / 2 , z); p.cyl(0.5, 0.5, 0.35, 14, BASE, x, 0.12, z); }
  const tile = (q) => [q[0], p.ground(...q) + 0.05, q[1]];
  for (let i = 0; i < 8; i++) for (let k = 0; k < 10; k++) { // slabs under the passage, on the slope of the ground
    const at = (u, v) => mix(mix(FLOOR[0], FLOOR[1], u), mix(FLOOR[3], FLOOR[2], u), v), c = [at(i / 8, k / 10), at((i + 1) / 8, k / 10), at((i + 1) / 8, (k + 1) / 10), at(i / 8, (k + 1) / 10)];
    f.quad(SLABS, ...c.map(tile), UP);
  }
  p.bare(...FLOOR);
  const base = (a, b, kind) => {
    const w = onWall(f, sideOf(a, b, BACK), 0, seed++), l = w.len, brown = { depth: 0.18, reveal: BROWN, frame: BROWN, bar: 0.12, lit: 0.6, blinds: 0.2 };
    w.quad(BASE, 0, l, -1.5, 0.3, 0.05);
    if (kind === 'glass') { w.pane(0, l, 0.1, G - 0.7, { n: Math.max(1, Math.round(l / 1.5)), rails: [2.5, 4.4], depth: 0.1, frame: STEEL, shop: true }); w.quad(BLACK, 0, l, G - 0.7, G); return; }
    if (kind === 'arcade') { // two rows of brown windows with dark boards between them
      const n = Math.round(l / 2.6), cols = w.cols(n, l / n - 0.35);
      w.grid(BROWN, 0, G, cols, [[1, 2.6], [4.2, 5.7]], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { ...brown, n: 2 })); w.quad(BASE, 0, l, 0, 0.9, 0.04); w.quad(SEAM, 0, l, 3.2, 3.26, 0.02); return;
    }
    const n = l > 2.2 ? Math.max(1, Math.round(l / 3.25)) : 0;
    w.grid(PALE, 3.6, G, n ? w.cols(n, 1.4) : [], n ? [[4.3, 5.7]] : [], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { ...brown, widths: [0.4, 1] }));
    w.grid(kind === 'gate' ? BASE : PALE, 0, 3.6, n ? w.cols(n, 1.5) : [], n ? [[0.4, 2.7]] : [], (t0, t1, y0, y1, c) => { if (c % 3 === 1) w.quad(DOOR, t0, t1, y0, y1, -0.05); else w.pane(t0, t1, y0, y1, { ...brown, rails: [2.1], n: 2 }); });
    if (kind === 'gate') for (let h = 0.7; h < G - 0.6; h += 1.25) w.quad(BAND, 0, l, h, h + 0.3, 0.02); else joints(w, 0, G, 3.45, 3.25);
  };
  MAIN.forEach((a, i) => {
    const b = MAIN[(i + 1) % MAIN.length], kind = i === 7 ? 'arcade' : i > 8 && i < 16 ? (i > 10 ? 'glass' : 'plain') : i === 17 ? 'gate' : 'plain';
    const west = i > 18 && MAIN.length - i <= 8 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 3 && Math.hypot(b[0] - a[0], b[1] - a[1]) < 12;
    base(a, b, west ? 'glass' : kind);
  });
  for (const e of edges(GATE)) { const w = onWall(f, e, 0, seed++); w.quad(BASE, 0, w.len, -1.5, G); for (let h = 0.7; h < G - 0.6; h += 1.25) w.quad(BAND, 0, w.len, h, h + 0.3, 0.02); }
  // Canopy over the main door
  const door = bow(R6[11], R6[14], 1.1, 7, BACK), c = onWall(f, sideOf(door[2], door[6], BACK), 0, 1); c.box(BLACK, 0, c.len, G - 0.75, G - 0.3, 0, 2.2); c.pane(c.len / 2 - 1.3, c.len / 2 + 1.3, 0.14, 2.6, { d: 0.6, depth: 0.05, n: 2, shop: true, frame: RAIL, bar: 0.14 }); c.box(BASE, 0.3, c.len - 0.3, -1, 0.14, 0, 2.6);
  // Round glass stair at the south-west corner
  const [[x, z]] = six([[108.2, 525.4]]), r = 2.2, h = EDGE + 2.6, ring = Array.from({ length: 14 }, (_, i) => [x + Math.cos((i * Math.PI) / 7) * r, z + Math.sin((i * Math.PI) / 7) * r]);
  f.walls(ring, -1, h, UNLIT); over(f, ring, h, COPING, UP);
  for (const [a, b] of ring) rod(f, [x + (a - x) * 1.01, 0, z + (b - z) * 1.01], [x + (a - x) * 1.01, h, z + (b - z) * 1.01], 0.05, WHITE);
  for (let k = 1; k < h / 1.55; k++) f.band(ring, k * 1.55 - 0.03, k * 1.55 + 0.03, 0.04, WHITE);
}

// ---------- Shared by no. 4 and the gateway house
/** Walls with groups of windows in dark frames. `skip(i)` leaves out an edge; `strips` = every third column is steel from top to bottom. */
function office(f, ring, y0, floors, F, wall, { seed = 1, skip = null, bands = null, strips = false, up = 0.7, first = 0.85, frame = STEEL, step = 4.3 } = {}) {
  const top = y0 + floors * F;
  edges(ring).forEach((e, i) => {
    if (skip?.(i)) return;
    const w = onWall(f, e, 0, seed + i);
    if (e.len < 1.8) { w.quad(wall, 0, e.len, y0, top + up); return; }
    const n = Math.max(1, Math.round(e.len / step)), s = e.len / n, wide = s - Math.max(0.7, s * 0.24), k = Math.max(1, Math.round(wide / 1.1));
    const rows = Array.from({ length: floors }, (_, q) => [y0 + q * F + first, y0 + q * F + 2.65]);
    w.grid(wall, y0, top + up, w.cols(n, wide), rows, (t0, t1, a, b, c) => {
      w.pane(t0, t1, a, b, { depth: 0.2, n: k, reveal: frame, frame, bar: 0.1, lit: 0.45, blinds: 0.3 });
      if (strips && c % 3 === 1) { w.quad(METAL, t0 - 0.12, t1 + 0.12, b, b + F - (b - a), 0.05); for (const t of [t0 - 0.12, t1]) w.box(METAL, t, t + 0.12, a - 0.1, b + 0.1, 0, 0.1); }
    });
    joints(w, y0, top, F, s);
  });
  if (bands) for (let q = 0; q < floors; q++) f.band(ring, y0 + q * F - 0.12, y0 + q * F + 0.12, 0.04, bands);
}
/** Ground floor of dark stone with tall windows. */
function plinth(f, ring, h, wall, seed, skip = null) {
  edges(ring).forEach((e, i) => {
    if (skip?.(i)) return;
    const w = onWall(f, e, 0, seed + i), n = e.len > 2.4 ? Math.max(1, Math.round(e.len / 4.3)) : 0;
    w.quad(wall, 0, e.len, -1.5, 0);
    w.grid(wall, 0, h, n ? w.cols(n, e.len / n - 1.1) : [], n ? [[0.55, Math.min(h - 0.6, 3.4)]] : [], (t0, t1, a, b, c) => w.pane(t0, t1, a, b, { depth: 0.3, n: Math.max(1, Math.round((t1 - t0) / 1.4)), rails: c % 4 === 2 ? [2.4] : [], reveal: wall, frame: STEEL, bar: 0.1, lit: 0.7, blinds: 0.15 }));
  });
}
/** Glass stair standing out from a wall, between t0 and t1. */
function stair(f, w, t0, t1, d, top) {
  const n = Math.round((t1 - t0) / 1.1), { P, N } = w, A = P(1, 0, 0), O = P(0, 0, 0), dir = [A[0] - O[0], 0, A[2] - O[2]];
  for (let y = 0, k = 0; y < top; y += 1.65, k++) w.pane(t0, t1, y + 0.02, Math.min(top, y + 1.65), { d, depth: 0, n, frame: STEEL, bar: 0.07, blinds: 0, lit: 0.5 });
  for (const [t, s] of [[t0, -1], [t1, 1]]) { f.quad(UNLIT, P(t, 0, -0.5), P(t, 0, d), P(t, top, d), P(t, top, -0.5), dir.map((v) => v * s)); for (const q of [0, d]) rod(f, P(t, 0, q), P(t, top, q), 0.09, STEEL); for (let y = 1.65; y < top; y += 1.65) rod(f, P(t + s * 0.02, y, 0), P(t + s * 0.02, y, d), 0.04, STEEL); }
  f.quad(UNLIT, P(t0, 14, -2.4), P(t1, 14, -2.4), P(t1, top, -2.4), P(t0, top, -2.4), N.map((v) => -v)); // the back, over the roof
  for (const [t, s] of [[t0, -1], [t1, 1]]) f.quad(UNLIT, P(t, 14, -2.4), P(t, 14, 0), P(t, top, 0), P(t, top, -2.4), dir.map((v) => v * s));
  w.box(COPING, t0 - 0.2, t1 + 0.2, top, top + 0.25, -2.6, d + 0.2);
}
/** Steel box over the street with a row of windows on each floor. */
function steelBay(f, w, t0, t1, d, y0, floors, F) {
  const { P } = w, A = P(1, 0, 0), O = P(0, 0, 0), dir = [A[0] - O[0], 0, A[2] - O[2]], y1 = y0 + floors * F + 0.5;
  w.grid(METAL, y0 - 0.6, y1, [[t0 + 0.2, t1 - 0.2]], Array.from({ length: floors }, (_, k) => [y0 + k * F + 0.75, y0 + k * F + 2.65]), (a, b, c, e) => w.pane(a, b, c, e, { d, depth: 0.1, n: 3, reveal: STEEL, frame: STEEL, bar: 0.09, lit: 0.5 }), t0, t1, d);
  for (const [t, s] of [[t0, -1], [t1, 1]]) { f.quad(METAL, P(t, y0 - 0.6, 0), P(t, y0 - 0.6, d), P(t, y1, d), P(t, y1, 0), dir.map((v) => v * s)); for (let k = 0; k < floors; k++) f.quad(UNLIT, P(t + s * 0.01, y0 + k * F + 0.75, 0.2), P(t + s * 0.01, y0 + k * F + 0.75, d - 0.15), P(t + s * 0.01, y0 + k * F + 2.65, d - 0.15), P(t + s * 0.01, y0 + k * F + 2.65, 0.2), dir.map((v) => v * s)); }
  w.ledge(STEEL, t0, t1, y0 - 0.6, 0, d, DOWN); w.ledge(COPING, t0, t1, y1, 0, d);
  for (let k = 0; k <= floors; k++) w.quad(SEAM, t0, t1, y0 + k * F - 0.02, y0 + k * F + 0.02, d + 0.01);
}

// ---------- No. 4
const FOUR = [65, 560], four = local(FOUR);
const R4 = four([[78.7, 599.9], [94.4, 543.1], [93.8, 542.9], [91.5, 539.3], [84, 537.2], [83.2, 540.2], [68.9, 536.3], [47.2, 530.1], [47.9, 527.2], [40.6, 525.2], [40.2, 525.7], [36.9, 527.3], [36.2, 527], [34.4, 534.5], [64.9, 587.4], [62.9, 595.8], [65.3, 596.3], [67.2, 598.4], [67, 599.8], [73.3, 601.4], [73.7, 600.4], [76.7, 599.4]]);
// Two triangles of glass in its roof, the tip first, and what stands in a row between them
const LIGHTS4 = [[[73.2, 581], [66.3, 567.7], [79.1, 560.3]], [[55.7, 550.6], [48.7, 537.9], [69, 543]]].map((r) => four(r)), ROW4 = [[65.2, 565.6], [62.6, 561], [60, 556.6], [57.6, 552.4]];
function number4(p, f) {
  const G = 4.2, F = 3, top = G + 4 * F; // the eaves lie 16 m over the street in the city's base map, and its shadow says the same
  plinth(f, R4, G, BASE, 601); office(f, R4, G, 4, F, BEIGE, { seed: 631, strips: true });
  f.band(R4, G - 0.1, G + 0.1, 0.05, BAND);
  flatRoof(p, f, R4, top + 0.7, { coping: SNOW, inside: SNOW, busy: 0, deck: SNOW });
  for (const r of LIGHTS4) { // a low pyramid of glass on a white kerb
    const c = [0, 1].map((i) => (r[0][i] + r[1][i] + r[2][i]) / 3), P = ([x, z], y) => [x, top + y, z];
    f.walls(r, top, top + 0.35, SNOW);
    r.forEach((a, i) => { const b = r[(i + 1) % 3], m = mix(a, b, 0.5); f.tri(BLUE, P(a, 0.35), P(b, 0.35), P(c, 2.6), [m[0] - c[0], 6, m[1] - c[1]]); for (let k = 0; k < 7; k++) rod(f, P(mix(a, b, k / 7), 0.38), P(c, 2.63), 0.05, SNOW); });
  }
  for (const q of ROW4) { const [x, y] = q; block(f, four([[x, y], [x + 4.4, y - 2.6], [x + 3.7, y - 3.8], [x - 0.7, y - 1.2]]), top, top + 1.3, METAL); }
  const w = onWall(f, edges(R4)[0], 0, 691); // the inner street
  steelBay(f, w, 52.6, 57.4, 1.35, G + F, 3, F); stair(f, w, 46.4, 51.2, 1, top + 2.4);
  steelBay(f, w, 1.4, 6.2, 1.35, G + F, 3, F); stair(f, w, 7.6, 12.4, 1, top + 2.4);
  for (const t of [18.6, 31.4, 44.2]) rod(f, w.P(t, 0, 0.13), w.P(t, top + 0.3, 0.13), 0.07, STEEL);
}

// ---------- The house with the gateway
const LAST = [67, 512], last = local(LAST);
const RG = last([[42.8, 515.1], [50.2, 516.8], [51, 514.1], [87.2, 523.5], [86.2, 526.9], [93.8, 529.2], [94.3, 527], [97.7, 527.9], [101.3, 516.3], [78.7, 500.1], [76.1, 508.6], [63.5, 505.2], [66.9, 492.1], [52.4, 481.4], [46.4, 503.2], [42.6, 502.2], [40.1, 511.2], [43.3, 512.1]]);
const SPAN = last([[97.7, 527.9], [107.2, 529.3], [109.3, 521.8], [101.3, 516.3]]); // the floors over the gateway, up to no. 6
function gateHouse(p, f) {
  const G = 6.1, F = 3.15, top = G + 6 * F, look = { bands: BAND, frame: WHITE, step: 3.9 };
  plinth(f, RG, 4.4, BASE, 701); edges(RG).forEach((e) => { const w = onWall(f, e, 0, 1); w.quad(PALE, 0, e.len, 4.4, G); });
  office(f, RG, G, 6, F, PALE, { ...look, seed: 731, skip: (i) => i === 7 }); office(f, SPAN, G, 5, F, PALE, { ...look, seed: 761, skip: (i) => i === 1 || i === 3 });
  const inner = onWall(f, edges(RG)[7], 0, 1); inner.quad(PALE, 0, inner.len, top - F, top + 0.7);
  flatRoof(p, f, RG, top + 0.7, { coping: COPING, inside: BASE }); flatRoof(p, f, SPAN, top - F + 0.7, { coping: COPING, inside: BASE, busy: 0 }); over(f, SPAN, G, SOFFIT, DOWN);
  const sides = edges(SPAN);
  for (const i of [0, 2]) { // a flat arch between two columns
    const e = sides[i], w = onWall(f, e, 0, 1), N = w.N, a = 0.9, b = e.len - 0.9, rise = (t) => 4.3 + 1.5 * Math.sqrt(Math.max(0, 1 - ((2 * (t - a)) / (b - a) - 1) ** 2)), n = 12;
    for (let k = 0; k < n; k++) { const t0 = a + ((b - a) * k) / n, t1 = a + ((b - a) * (k + 1)) / n; f.quad(BASE, w.P(t0, rise(t0), 0), w.P(t1, rise(t1), 0), w.P(t1, G, 0), w.P(t0, G, 0), N); f.quad(SOFFIT, w.P(t0, rise(t0), 0), w.P(t1, rise(t1), 0), w.P(t1, rise(t1), -0.7), w.P(t0, rise(t0), -0.7), DOWN); }
    for (const [l, r] of [[0, a], [b, e.len]]) w.box(BASE, l, r, -1.5, G, -0.7, 0);
  }
}

export default [
  { name: 'Lilla Bommen 6', at: [110, -567], origin: [SIX[0], -SIX[1]], heading: 0, door: six([[126, 569]])[0], open: true, solids: [MAIN, GATE, ...POSTS.map((q) => post(q))], fine: true, build: number6 },
  { name: 'Lilla Bommen 4', at: [65, -560], origin: [FOUR[0], -FOUR[1]], heading: 0, door: four([[91, 572]])[0], fine: true, build: number4 },
  { name: 'Lilla Bommen, gateway', at: [67, -512], origin: [LAST[0], -LAST[1]], heading: 0, door: last([[103, 531]])[0], fine: true, build: gateHouse },
];
