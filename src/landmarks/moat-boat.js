// The restaurant boat in the moat below Kungsportsbron: two white decks under a flat dark roof, a slatted shed on the quay with a
// ramp down to the stern, and landing stages with open sightseeing boats at both ends. After a photo from May 2023, see
// docs/reference/moat-boat-and-the-book.md. Heights are above the water. Shared with boats.js, so no three.js here.
import { DROP } from '../core/low-water.js';
import { SLABS } from '../bridges/moat.js';

/** The boat's frame: u from the stern towards the bridge, v towards the quay; the origin is the middle of the stern on the map. */
const E = 166.35, N = -436.4, A = Math.atan2(28, 16.9), COS = Math.cos(A), SIN = Math.sin(A);
export const world = (u, v) => [E + u * COS - v * SIN, N + u * SIN + v * COS];
const HALF = 3.6, END = 32.6;                                   // half the beam; where the bow begins to round off
const DECK = 0.95, FLOOR = 4.25, SILL = 5.2, HEAD = 6.25, EAVE = 6.6; // the hull's deck, the upper floor, its windows, the edge of the roof
const HOUSE = 1.3, WALL = 2.75, SALOON = 4.6, JOINT = 18.6;     // where the lower house begins, half its width; where the upper one begins, and is joined

/** Open sightseeing boats that lie still: middle on the map, the way of the bow, colour of the stripe. The first at the landing stage, three abreast and one astern at the jetty: aerial photo of 2025. */
const TOURS = [[189.7, -414.8, -1.52, '#e3b52e'], [158.2, -461.7, 1.36, '#8dbb3a'], [162.5, -462.7, 1.36, '#e3b52e'], [166.8, -463.5, 1.36, '#8dbb3a'], [154.6, -482.4, -1.77, '#e3b52e']];
const LONG = 16.8, BEAM = 2.1; // m, from end to end, and half the width
/** Does a sightseeing boat lie here, or is it too close to one? The boats of the map's quays keep away (boats.js). */
export const atTourBoats = (x, z) => TOURS.some(([e, n, a]) => { const p = x - e, q = -z - n; return Math.abs(p * Math.cos(a) + q * Math.sin(a)) < LONG / 2 + 3 && Math.abs(q * Math.cos(a) - p * Math.sin(a)) < BEAM + 3; });

/** The shed on the quay, in the boat's frame, and whether a spot is by it: the chain along the edge stops there (bridges.js). */
export const SHED = { u0: 0.4, u1: 5.2, v0: HALF + 0.12, v1: HALF + 4.3 };
export const byShed = (x, z) => { const e = x - E, n = -z - N, u = e * COS + n * SIN, v = n * COS - e * SIN; return u > SHED.u0 - 1.6 && u < SHED.u1 + 0.5 && v > 0 && v < SHED.v1 + 1; };

const WHITE = '#e6e7e6', SHADE = '#d3d5d4', SEAM = '#b4b8b8', PALE = '#c9cccb', RED = '#a4523a', RUST = '#8a5237', RUN = '#b39a8b', BLACK = '#26282b', ROOF = '#34383d', STEEL = '#a9afb1', TIMBER = '#7f6750', PLANK = '#8b7b68';
const SLATS = ['#7d736b', '#746a62', '#867b72', '#6d645d'], DARK = '#2b2623', YELLOW = '#d6a92f', PILE = '#7e868a', SEAT = '#2f62a3', LIFE = '#c9502f';
const PANE = { hex: '#33434b', g: 1, lit: 0.75 }, DIM = { hex: '#2e3a40', g: 0.9, lit: 0.3 }, SKY = { hex: '#8fa3ad', g: 1, lit: 0 }, BULB = { hex: '#f6dfb0', g: 0.05, lit: 1.2 };
const mix = (i, j) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;

function build(s, ring, ground) {
  s.finish([WHITE, SHADE, PALE], 0.55); s.finish([RED, ROOF], 0.6); s.finish([BLACK], 0.5); s.finish([STEEL], 0.4, true);
  s.at(E, N, A);
  hull(s); lower(s); upper(s); roof(s); terrace(s); shed(s, ground);
  // Piles that hold her in place, with a timber collar each.
  for (const u of [8.6, 17.8, 26.4]) {
    s.beam([u, -HALF - 0.5, -1.5], [u, -HALF - 0.5, 3.3], 0.13, 0.13, PILE, 9, true); s.poly(circle(u, -HALF - 0.5, 0.13, 3.3), PILE);
    s.box(u - 0.35, u + 0.35, -HALF - 0.72, -HALF - 0.62, 1.35, 1.6, YELLOW); s.box(u - 0.35, u + 0.35, -HALF - 0.38, -HALF - 0.28, 1.35, 1.6, YELLOW);
    for (const d of [-0.42, 0.35]) s.box(u + d, u + d + 0.07, -HALF - 0.72, -HALF + 0.1, 1.38, 1.57, TIMBER);
  }
  stage(s, ground);
  s.at(151, -482, 1.36); s.box(-3, 3, -1, 1, -0.35, 0.45, TIMBER, PLANK); // a low float beside the last boat, where the map's jetty ends
  for (const t of TOURS) tourBoat(s, ...t);
  s.at(0, 0, 0);
  const near = [[-2.2, -HALF], [END, -HALF], [35, -1], [35, 1.6], [END, HALF], [5.4, HALF], [5.4, SHED.v1], [0.2, SHED.v1], [0.2, HALF], [-2.2, HALF]].map((p) => world(...p));
  return [near];
}
const circle = (u, v, r, y, n = 9) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((2 * Math.PI * i) / n), v + r * Math.sin((2 * Math.PI * i) / n), y]);

/** Corners of the open boats, for tests/moat-boat.mjs. */
export const tourCorners = () => TOURS.map(([e, n, a]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const u = (p * LONG) / 2, v = q * BEAM; return [e + u * Math.cos(a) - v * Math.sin(a), n + u * Math.sin(a) + v * Math.cos(a)]; }));

/** The outline of the hull, `off` m inside its edge: corners cut off astern, rounded at the bow. */
export const outline = (off = 0) => { const b = HALF - off; return [[-1.6 + off, -b + 0.9], [-0.7 + off, -b], [END, -b], [34.3 - off, -b + 1.5], [35 - off, -0.6], [35 - off, 1.2], [34.3 - off, b - 1.1], [END, b], [-0.7 + off, b], [-1.6 + off, b - 0.9]]; };

function hull(s) {
  const p = outline(), q = outline(0.12), n = p.length;
  for (let i = 0; i < n; i++) { // red where she was painted last, else white that rust has run down
    const a = p[i], b = p[(i + 1) % n], c = q[i], d = q[(i + 1) % n], red = a[0] < 0 && b[0] < 0, long = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(long / 2.4));
    s.quad([...c, -0.7], [...d, -0.7], [...b, 0.16], [...a, 0.16], red ? RED : RUST);
    for (let j = 0; j < k; j++) { const at = (t, y) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, y]; s.quad(at(j / k, 0.16), at((j + 1) / k, 0.16), at((j + 1) / k, DECK), at(j / k, DECK), red ? RED : j % 3 ? PALE : SHADE); }
    if (!red) for (let t = 0.35 + mix(i, 1); t < long; t += 0.7 + 1.5 * mix(i, t)) { // runs of rust below the scuppers
      const dx = (b[0] - a[0]) / long, dy = (b[1] - a[1]) / long, w = 0.015 + 0.03 * mix(t, 3), top = 0.45 + 0.45 * mix(t, 5), P = (m, y) => [a[0] + dx * m + dy * 0.012, a[1] + dy * m - dx * 0.012, y];
      s.quad(P(t - w, 0.14), P(t + w, 0.14), P(t + w * 0.5, top), P(t - w * 0.5, top), RUN);
    }
  }
  s.cap(p, DECK, PLANK);
  s.skin(outline(-0.05), () => DECK - 0.1, outline(-0.05), () => DECK + 0.04, WHITE);
  s.cap(outline(-0.05), DECK + 0.04, PALE);
}

/** A window between u0 and u1 on the side d (-1: the water): frame, panes, one bar. */
function pane(s, u0, u1, y0, y1, v, d, glass, bar = 0.5) {
  const f = (a, b, c, e, o, k) => (d < 0 ? s.quad([a, v - o, c], [b, v - o, c], [b, v - o, e], [a, v - o, e], k) : s.quad([b, v + o, c], [a, v + o, c], [a, v + o, e], [b, v + o, e], k));
  f(u0 - 0.07, u1 + 0.07, y0 - 0.07, y1 + 0.07, 0.03, WHITE);
  const m = u0 + (u1 - u0) * bar;
  if (bar) { f(u0, m - 0.03, y0, y1, 0.05, glass); f(m + 0.03, u1, y0, y1, 0.05, glass); } else f(u0, u1, y0, y1, 0.05, glass);
}
/** Upright joints between the sheets of a wall. */
function seams(s, u0, u1, y0, y1, v, d, step = 0.62) {
  for (let u = u0 + step; u < u1 - 0.1; u += step) { const [a, b] = d < 0 ? [u, u + 0.022] : [u + 0.022, u]; s.quad([a, v + d * 0.012, y0], [b, v + d * 0.012, y0], [b, v + d * 0.012, y1], [a, v + d * 0.012, y1], SEAM); }
}

/** The lower house, with a white bulwark along the side decks that curves in at the top. */
function lower(s) {
  s.prism([[HOUSE, -WALL], [31.6, -WALL], [33.6, -1.4], [33.6, 1.4], [31.6, WALL], [HOUSE, WALL]], DECK, FLOOR, WHITE, SHADE);
  for (const d of [-1, 1]) seams(s, HOUSE, 31.6, DECK, FLOOR - 0.1, d * WALL, d);
  for (let v = -WALL + 0.6; v < WALL; v += 0.62) s.quad([HOUSE - 0.012, v + 0.022, DECK], [HOUSE - 0.012, v, DECK], [HOUSE - 0.012, v, FLOOR - 0.1], [HOUSE - 0.012, v + 0.022, FLOOR - 0.1], SEAM);
  const rows = [[8.4, 9], [9.2, 9.9], [10.2, 10.8], [12, 12.6], [12.9, 13.6], [13.9, 14.5], [15.7, 17.1, 0.5], [19.2, 20.5, 0.5], [21, 22.3, 0.5], [22.8, 24.1, 0.5], [24.6, 25.9, 0.5]];
  for (const [u0, u1, bar = 0] of rows) for (const d of [-1, 1]) if (d < 0 || u0 < 14 || u0 > 19) pane(s, u0, u1, 2.9, 3.68, d * WALL, d, DIM, bar);
  // The galley: a wide grille, a bulkhead lamp, small vents and the duct that climbs past the terrace to the roof.
  s.box(4.6, 7.4, -WALL - 0.04, -WALL, 2.75, 3.75, '#3a3532'); for (let i = 0; i < 7; i++) s.box(4.65, 7.35, -WALL - 0.07, -WALL - 0.03, 2.82 + i * 0.13, 2.87 + i * 0.13, '#4c4642');
  for (const u of [5.6, 6.2, 6.8]) s.box(u, u + 0.12, -WALL - 0.03, -WALL, 3.9, 4.02, BLACK);
  s.poly(Array.from({ length: 10 }, (_, i) => { const a = (2 * Math.PI * i) / 10; return [3 + 0.22 * Math.cos(a), -WALL - 0.03, 3.6 + 0.3 * Math.sin(a)]; }), SEAM);
  const duct = [[5.2, -WALL + 0.1, 3.55], [4.35, -HALF - 0.35, 3.55], [4.35, -HALF - 0.35, 4], [4.35, -HALF - 0.35, 7.1]];
  for (let i = 1; i < duct.length; i++) s.beam(duct[i - 1], duct[i], 0.17, 0.17, STEEL, 10, true);
  for (let y = 4.4; y < 7.1; y += 0.55) s.beam([4.35, -HALF - 0.35, y], [4.35, -HALF - 0.35, y + 0.05], 0.185, 0.185, STEEL, 10, true);
  // Heat pumps by the corner.
  for (const y of [2.15, 2.9]) { s.box(0.92, HOUSE, -2.6, -1.8, y, y + 0.62, PALE); s.quad([0.91, -1.92, y + 0.06], [0.91, -2.34, y + 0.06], [0.91, -2.34, y + 0.56], [0.91, -1.92, y + 0.56], BLACK); }

  for (const d of [-1, 1]) { // the bulwark: upright, then a smooth shoulder; a gap where the footbridge lands
    const P = (u, o, y) => [u, d * o, y];
    for (const [u0, u1] of d < 0 ? [[4.7, 31.4]] : [[6.4, 15.4], [19, 31.4]]) {
      const n = Math.round((u1 - u0) / 1.5), h = (u1 - u0) / n;
      for (let i = 0; i < n; i++) {
        const a = u0 + i * h, b = a + h, w = (y0, y1, o0, o1, k, x0 = a, x1 = b) => (d < 0 ? s.quad(P(x0, o0, y0), P(x1, o0, y0), P(x1, o1, y1), P(x0, o1, y1), k, true) : s.quad(P(x1, o0, y0), P(x0, o0, y0), P(x0, o1, y1), P(x1, o1, y1), k, true));
        w(DECK, 1.86, HALF - 0.02, HALF - 0.02, i % 4 === 2 ? SHADE : WHITE);
        w(1.86, 2.02, HALF - 0.02, HALF - 0.2, WHITE);
        w(2.02, 2.5, HALF - 0.2, HALF - 0.34, i % 5 === 3 ? SHADE : WHITE, a + 0.14, b - 0.14); // weather boards between the hoops
        const hoop = [[HALF + 0.03, 0.5], [HALF + 0.03, 2], [HALF - 0.05, 2.42], [HALF - 0.3, 2.62], [WALL, 2.66]];
        for (let j = 1; j < hoop.length; j++) s.beam(P(a, ...hoop[j - 1]), P(a, ...hoop[j]), 0.024, 0.024, j === 1 && mix(i, 9) < 0.45 ? RUST : WHITE, 5, true);
      }
      s.beam(P(u0, HALF + 0.03, 1.02), P(u1, HALF + 0.03, 1.02), 0.024, 0.024, RUST, 4); s.beam(P(u0, HALF + 0.03, 1.88), P(u1, HALF + 0.03, 1.88), 0.024, 0.024, WHITE, 4);
    }
  }
  const [a, b] = [17.35 - 0.6, 17.35 + 0.6]; // the door by the footbridge
  s.box(a - 0.1, b + 0.1, WALL, WALL + 0.05, DROP + 0.05, DROP + 2.2, WHITE); s.box(a, b, WALL + 0.05, WALL + 0.07, DROP + 0.08, DROP + 2.1, '#5b4636'); pane(s, a + 0.2, b - 0.2, DROP + 0.95, DROP + 1.9, WALL + 0.06, 1, PANE, 0);
  s.box(15.6, 19, WALL, HALF, DROP - 0.1, DROP + 0.02, PLANK);
  s.lamp(17.35, WALL + 0.3, FLOOR - 0.2, 0, 1, true); s.box(17.2, 17.5, WALL + 0.02, WALL + 0.2, FLOOR - 0.28, FLOOR - 0.16, BULB);
}

/** The upper saloon in two lengths, windows from end to end. */
function upper(s) {
  for (const [u0, u1, n] of [[SALOON, JOINT - 0.12, 7], [JOINT + 0.12, 32.4, 6]]) {
    s.prism([[u0, -HALF], [u1, -HALF], [u1, HALF], [u0, HALF]], FLOOR - 0.12, EAVE, WHITE, SHADE, SHADE);
    for (const d of [-1, 1]) {
      const step = (u1 - u0 - 0.5) / n;
      for (let i = 0; i < n; i++) {
        const a = u0 + 0.35 + i * step;
        pane(s, a + 0.09, a + step - 0.28, SILL, HEAD, d * HALF, d, PANE, i % 3 === 1 ? 0.66 : 0.5);
        if (mix(i, d + u0) < 0.45) s.box(a + 0.09, a + 0.3, ...(d < 0 ? [-HALF - 0.06, -HALF - 0.045] : [HALF + 0.045, HALF + 0.06]), SILL + 0.04, HEAD - 0.04, i % 2 ? '#8f5a3b' : BLACK); // a sash pushed open, a curtain
      }
      seams(s, u0, u1, FLOOR, SILL - 0.2, d * HALF, d, step / 2);
      const o = d * (HALF + 0.05), i = d * (HALF - 0.02), [p, q] = d < 0 ? [o, i] : [i, o];
      s.box(u0, u1, p, q, SILL - 0.2, SILL - 0.13, WHITE); s.box(u0, u1, p, q, FLOOR - 0.2, FLOOR - 0.08, BLACK);
      s.beam([JOINT + (u0 < 9 ? -0.3 : 0.3), d * (HALF + 0.08), 2.7], [JOINT + (u0 < 9 ? -0.3 : 0.3), d * (HALF + 0.08), EAVE], 0.05, 0.05, BLACK, 6, true);
    }
  }
  s.box(JOINT - 0.12, JOINT + 0.12, -HALF + 0.1, HALF - 0.1, FLOOR, EAVE, BLACK);
  // Glass doors on to the terrace, in brown frames.
  const u = SALOON - 0.03;
  s.quad([u, HALF - 0.3, FLOOR + 0.05], [u, -HALF + 0.3, FLOOR + 0.05], [u, -HALF + 0.3, HEAD], [u, HALF - 0.3, HEAD], '#6b4a36');
  for (let i = 0; i < 7; i++) { const v = HALF - 0.4 - i * 0.93; s.quad([u - 0.02, v, FLOOR + 0.2], [u - 0.02, v - 0.82, FLOOR + 0.2], [u - 0.02, v - 0.82, HEAD - 0.08], [u - 0.02, v, HEAD - 0.08], PANE); }
  for (const v of [-1.9, 0.9]) s.box(u - 0.06, u, v - 0.06, v + 0.06, FLOOR, EAVE, WHITE);
  // A box of a landing at the end by the bridge, on two posts.
  s.box(32.4, 34.2, -HALF + 0.2, 1.4, FLOOR - 0.1, FLOOR + 0.02, PALE); s.box(34.1, 34.2, -HALF + 0.2, 1.4, FLOOR, SILL + 0.15, WHITE); s.box(32.4, 34.2, -HALF + 0.2, -HALF + 0.3, FLOOR, SILL + 0.15, WHITE);
  for (const v of [-HALF + 0.3, 1.2]) s.beam([34, v, DECK], [34, v, FLOOR - 0.1], 0.05, 0.05, WHITE, 6, true);
}

/** Low roof of black sheet; a band of roof lights slopes along both sides below its flat top. */
function roof(s) {
  for (const [u0, u1] of [[SALOON - 0.7, JOINT], [JOINT, 32.8]]) {
    const r = (e, w) => [[u0 + e, -w], [u1 - e, -w], [u1 - e, w], [u0 + e, w]];
    s.cap(r(0, HALF + 0.4), EAVE - 0.02, WHITE, true);
    s.loft([[r(0, HALF + 0.4), EAVE - 0.02], [r(0, HALF + 0.4), EAVE + 0.12], [r(0.02, 2.25), EAVE + 0.5], [r(0.3, 1.75), EAVE + 0.86], [r(0.3, 1.7), EAVE + 0.95]], ROOF, ROOF);
    for (const d of [-1, 1]) {
      const at = (u, t, o = 0.02) => [u, d * (2.25 - 0.5 * t + o * 0.6), EAVE + 0.5 + 0.36 * t + o], n = Math.round((u1 - u0 - 1) / 1.15), h = (u1 - u0 - 1) / n;
      for (let i = 0; i < n; i++) { const a = u0 + 0.5 + i * h + 0.06, b = a + h - 0.12, c = i % 4 === 1 ? BLACK : SKY; if (d < 0) s.quad(at(a, 0.15), at(b, 0.15), at(b, 0.85), at(a, 0.85), c); else s.quad(at(b, 0.15), at(a, 0.15), at(a, 0.85), at(b, 0.85), c); }
      for (let u = u0 + 0.55; u < u1; u += 0.6) s.beam([u, d * (HALF + 0.38), EAVE + 0.14], [u, d * 2.28, EAVE + 0.52], 0.018, 0.018, ROOF, 3); // standing seams
    }
  }
}

/** The open terrace over the stern: a white parapet on braced posts. */
function terrace(s) {
  const u0 = -0.5, y0 = FLOOR - 0.15, y1 = 5.55, p = [[SALOON, HALF], [u0, HALF], [u0, -HALF], [SALOON, -HALF]];
  s.box(u0, SALOON, -HALF, HALF, FLOOR - 0.15, FLOOR, SHADE, PLANK);
  for (let i = 0; i < 3; i++) {
    const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, P = (t, o, y) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y];
    s.quad(P(0, 0, y0), P(l, 0, y0), P(l, 0, y1), P(0, 0, y1), WHITE); s.quad(P(l, -0.1, y0), P(0, -0.1, y0), P(0, -0.1, y1), P(l, -0.1, y1), SHADE); s.quad(P(0, 0.06, y1), P(l, 0.06, y1), P(l, -0.16, y1), P(0, -0.16, y1), TIMBER); s.quad(P(0, 0.06, y1 - 0.08), P(l, 0.06, y1 - 0.08), P(l, 0.06, y1), P(0, 0.06, y1), TIMBER);
    for (let t = 0.6; t < l; t += 0.62) s.quad(P(t, 0.012, y0), P(t + 0.02, 0.012, y0), P(t + 0.02, 0.012, y1 - 0.08), P(t, 0.012, y1 - 0.08), SEAM);
  }
  const posts = [-HALF + 0.1, -0.05, HALF - 0.1];
  for (const v of posts) s.beam([u0 + 0.1, v, DECK], [u0 + 0.1, v, y0], 0.065, 0.065, WHITE, 4);
  for (let i = 0; i < 2; i++) { const [a, b] = [posts[i], posts[i + 1]], m = (a + b) / 2; s.beam([u0 + 0.1, a, y0], [u0 + 0.1, m, DECK + 0.1], 0.04, 0.04, WHITE, 4); s.beam([u0 + 0.1, b, y0], [u0 + 0.1, m, DECK + 0.1], 0.04, 0.04, WHITE, 4); }
  for (const v of [-HALF + 0.1, HALF - 0.1]) { s.beam([u0 + 0.1, v, y0], [2, v, DECK + 0.1], 0.04, 0.04, WHITE, 4); s.beam([SALOON - 0.2, v, DECK], [SALOON - 0.2, v, y0], 0.05, 0.05, WHITE, 4); }
  // Parasols and tables up there, seen over the parapet; stacked benches and gas bottles below.
  for (const [u, v] of [[1.6, -1.9], [1.6, 1.7]]) {
    s.beam([u, v, FLOOR], [u, v, 6.75], 0.03, 0.03, STEEL, 6, true);
    for (let i = 0; i < 8; i++) { const c = (j) => { const a = ((j + 0.5) * Math.PI) / 4; return [u + 1.45 * Math.cos(a), v + 1.45 * Math.sin(a), 6.35]; }; s.tri(c(i), c(i + 1), [u, v, 6.85], i % 2 ? '#2d3f55' : '#324660', true); }
    s.box(u - 0.4, u + 0.4, v - 0.4, v + 0.4, FLOOR + 0.7, FLOOR + 0.74, TIMBER);
  }
  for (let i = 0; i < 4; i++) { s.box(0.35, 0.75, 1.3, 2.9, DECK + 0.05 + i * 0.42, DECK + 0.12 + i * 0.42, '#9a6a3e'); for (const v of [1.45, 2.7]) s.box(0.4, 0.7, v, v + 0.06, DECK + 0.12 + i * 0.42, DECK + 0.47 + i * 0.42, TIMBER); }
  for (const [u, v] of [[2.2, -3.2], [2.6, -3.15], [3.1, -3.2]]) s.beam([u, v, DECK], [u, v, DECK + 0.75], 0.15, 0.13, STEEL, 9, true);
}

/** On the quay by the stern: a shed clad in grey slats under a flat dark roof, on posts over the gap, and the ramp down from its end. */
function shed(s, ground) {
  const { u0, u1, v0, v1 } = SHED, floor = Math.max(DROP + 0.1, ground(...world(u1, v1)) + 0.08), top = floor + 2.75;
  s.box(u0, u1, v0, v1, floor - 0.22, floor, TIMBER, PLANK);
  for (const u of [u0 + 0.2, u1 - 0.2]) for (const v of [v0 + 0.2, v0 + 1.9]) s.beam([u, v, -1.4], [u, v, floor - 0.2], 0.11, 0.11, DARK, 7);
  s.box(u0 + 0.05, u1 - 0.05, v0 + 0.05, v1 - 0.05, floor, top, DARK);
  const ring = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  for (let i = 0; i < 4; i++) {
    const a = ring[i], b = ring[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, P = (t, y) => [a[0] + du * t, a[1] + dv * t, y];
    const door = i === 3 ? [0.4, 1.7] : i === 2 ? [1.6, 3.2] : null; // towards the ramp, and the street
    for (let y = floor + 0.04, j = 0; y < top - 0.08; y += 0.115, j++) for (const [p, q] of door && y < floor + 2.1 ? [[0, door[0]], [door[1], l]] : [[0, l]]) s.quad(P(p, y), P(q, y), P(q, y + 0.09), P(p, y + 0.09), SLATS[Math.floor(4 * mix(i, j))]);
    if (door) { const o = 0.012, D = (t, y) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y]; s.quad(D(door[0] + 0.05, floor), D(door[1] - 0.05, floor), D(door[1] - 0.05, floor + 2.06), D(door[0] + 0.05, floor + 2.06), PANE); }
  }
  const r = [[u0 - 0.7, v0 - 0.05], [u1 + 0.4, v0 - 0.05], [u1 + 0.4, v1 + 0.8], [u0 - 0.7, v1 + 0.8]], h = ([, v]) => top + 0.05 + 0.06 * (v - v0); // rises a little towards the street
  s.cap(r, h, BLACK, true); s.skin(r, (i) => h(r[i]), r, (i) => h(r[i]) + 0.22, BLACK); s.cap(r, (p) => h(p) + 0.22, ROOF);
  s.box(u0 + 1, u0 + 1.8, v1 - 1.4, v1 - 0.7, top + 0.4, top + 0.85, PALE);
  { // a painted board beside the ramp: a bowl and chopsticks, no name
    const u = u0 - 0.03, v = v0 + 0.2, y = floor + 0.75, Q = (a, b, c, d, o, k) => s.quad([u - o, a, c], [u - o, b, c], [u - o, b, d], [u - o, a, d], k);
    Q(v + 1.35, v, y, y + 1.7, 0, '#b23a30'); Q(v + 1.28, v + 0.07, y + 0.07, y + 1.63, 0.01, '#3a2c28');
    const bowl = Array.from({ length: 9 }, (_, i) => [u - 0.03, v + 0.67 + 0.44 * Math.cos((Math.PI * i) / 8), y + 0.75 - 0.42 * Math.sin((Math.PI * i) / 8)]); s.poly(bowl.reverse(), '#e5ddcb'); s.poly(bowl.map(([a, b, c]) => [a, 1.34 + 2 * v - b, y + 0.75 + (y + 0.75 - c) * 0.32]).reverse(), '#c98a3a');
    s.beam([u - 0.04, v + 0.55, y + 0.85], [u - 0.04, v + 1.1, y + 1.45], 0.014, 0.014, '#d8b27a', 4); s.beam([u - 0.04, v + 0.65, y + 0.82], [u - 0.04, v + 1.18, y + 1.38], 0.014, 0.014, '#d8b27a', 4);
  }
  // The ramp runs along the quay side past the stern and lands on a timber deck.
  const y0 = DECK + 0.08, w0 = HALF + 0.35, w1 = w0 + 1.15, a = -3.9, land = (u) => floor + ((y0 - floor) * (u0 - u)) / (u0 - a);
  s.quad([a, w0, land(a)], [u0, w0, floor], [u0, w1, floor], [a, w1, land(a)], STEEL); s.quad([u0, w0, floor - 0.14], [a, w0, land(a) - 0.14], [a, w1, land(a) - 0.14], [u0, w1, floor - 0.14], DARK);
  for (const v of [w0, w1]) { s.beam([a, v, land(a) - 0.07], [u0, v, floor - 0.07], 0.09, 0.09, PALE, 4); for (const q of [0.35, 0.7, 1.05]) s.beam([a, v, land(a) + q], [u0, v, floor + q], 0.02, 0.02, STEEL, 5); for (let i = 0; i <= 4; i++) { const u = a + ((u0 - a) * i) / 4; s.beam([u, v, land(u)], [u, v, land(u) + 1.05], 0.022, 0.022, STEEL, 5); } }
  s.box(-5.2, -1.45, -1, w1 + 0.1, DECK - 0.1, DECK + 0.06, TIMBER, PLANK); // the landing beside the hull
  for (let u = -5.1; u < -1.5; u += 0.2) s.quad([u, -0.98, DECK + 0.066], [u + 0.018, -0.98, DECK + 0.066], [u + 0.018, w1 + 0.08, DECK + 0.066], [u, w1 + 0.08, DECK + 0.066], DARK);
  for (const [u, v] of [[-5, -0.8], [-5, 2.2], [-5, w1], [-1.8, w1]]) s.beam([u, v, -1.4], [u, v, DECK - 0.08], 0.1, 0.1, DARK, 7);
  s.railing([[-1.6, -0.9], [-5.1, -0.9], [-5.1, w1]], DECK + 0.06, 1, WHITE, 1.5, true);
  s.lamp((u0 + u1) / 2, v1 + 0.5, top - 0.05, 0, 1, true);
}

/** The landing stage between the boat and the bridge, white rails round it, lifebuoys, a yellow cloth, a parasol and a mast with flags. */
function stage(s, ground) {
  const e = 192.2, n = -404.6; // along the wall under the street
  s.at(e, n, 0.09);
  const w = 4.9, d = 1.15, top = 0.55, quay = Math.max(DROP, ground(e, n + 4)) + SLABS;
  s.box(-w, w, -d, d, -0.4, top, PALE, PLANK); s.box(-w - 0.05, w + 0.05, -d - 0.06, -d, 0.2, top + 0.02, WHITE);
  for (let u = -w + 0.6; u < w; u += 0.9) s.box(u, u + 0.09, -d - 0.12, -d - 0.05, -0.1, top, TIMBER);
  const rail = (a, b) => { for (const h of [0.5, 1]) s.beam([a, -d + 0.08, top + h], [b, -d + 0.08, top + h], 0.028, 0.028, WHITE, 5, true); for (let i = 0; i <= 2; i++) s.beam([a + ((b - a) * i) / 2, -d + 0.08, top], [a + ((b - a) * i) / 2, -d + 0.08, top + 1], 0.028, 0.028, WHITE, 5, true); };
  rail(-w + 0.1, -2.6); rail(-1.4, 0.9); rail(2.1, w - 0.1);
  for (const u of [-w + 0.08, w - 0.08]) for (const h of [0.5, 1]) s.beam([u, -d + 0.08, top + h], [u, d - 0.1, top + h], 0.028, 0.028, WHITE, 5, true);
  s.box(-4.4, -1.5, d - 0.12, d - 0.06, top + 0.75, top + 1.5, YELLOW); for (const u of [-4.4, -1.5]) s.beam([u, d - 0.09, top], [u, d - 0.09, top + 1.55], 0.03, 0.03, STEEL, 5, true);
  for (const u of [-0.7, 0.35]) { s.beam([u, d - 0.1, top], [u, d - 0.1, top + 1.7], 0.03, 0.03, WHITE, 5, true); for (let i = 0; i < 12; i++) { const p = (k) => [u + 0.3 * Math.cos((k * Math.PI) / 6), d - 0.2, top + 1.45 + 0.3 * Math.sin((k * Math.PI) / 6)]; s.beam(p(i), p(i + 1), 0.065, 0.065, i % 3 ? LIFE : WHITE, 6); } }
  s.beam([1.6, 0.3, top], [1.6, 0.3, top + 2.7], 0.03, 0.03, WHITE, 6, true); for (let i = 0; i < 8; i++) { const c = (j) => { const a = (j * Math.PI) / 4; return [1.6 + 1.3 * Math.cos(a), 0.3 + 0.95 * Math.sin(a), top + 2.25]; }; s.tri(c(i), c(i + 1), [1.6, 0.3, top + 2.65], i % 2 ? '#2b3447' : '#303a4f', true); }
  s.box(2.9, 4, 0.2, 0.8, top, top + 1.05, '#c8472f', '#e5e2d8');
  // Steps up to the quay.
  for (let i = 0; i < 7; i++) { const y = top + ((quay - top) * (i + 1)) / 7; s.box(3.1 - i * 0.28, 3.38 - i * 0.28, d + 0.05, d + 0.95, y - 0.06, y, PLANK); }
  for (const v of [d + 0.05, d + 0.95]) s.beam([3.4, v, top], [1.4, v, quay], 0.06, 0.06, STEEL, 4);
  // The mast.
  const high = 9.6; s.beam([-3.4, 0.5, top], [-3.4, 0.5, high], 0.07, 0.04, WHITE, 8, true); s.beam([-4.5, 0.5, 6.9], [-2.3, 0.5, 6.9], 0.03, 0.03, WHITE, 5, true);
  const flag = (u, y, l, h, k) => { const P = (i, q) => [u - (l * i) / 4, 0.5 + 0.12 * Math.sin(i * 1.7), y - q * h * (1 - 0.12 * i) - 0.05 * i * i]; for (let i = 0; i < 4; i++) s.quad(P(i + 1, 1), P(i, 1), P(i, 0), P(i + 1, 0), k, true); };
  flag(-3.5, 7.9, 1.7, 0.85, '#2766ab'); s.tri([-4.45, 0.5, 6.85], [-4.4, 0.62, 4.9], [-3.85, 0.45, 5.3], YELLOW, true);
  for (const [to, y] of [[[-5.4, 1.6], 4.4], [[5.2, 2.2], 3.2]]) {
    const a = [-3.4, 0.5, high - 0.1], b = [...to, y], n = 14, P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - 1.1 * t * (1 - t)], K = ['#c9372e', WHITE, '#2766ab', YELLOW, WHITE];
    s.beam([...to, top], [...to, y], 0.03, 0.03, WHITE, 5);
    for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), m = P((i + 0.55) / n); s.rope(p, q); s.quad([p[0], p[1], p[2] - 0.32], [m[0], m[1], m[2] - 0.32], m, p, K[i % 5], true); }
  }
}

/** A long open boat without its guests: white with a stripe, rows of blue seats. */
function tourBoat(s, e, n, a, stripe) {
  s.at(e, n, a);
  const L = LONG / 2, T = [[-1, 0.86], [-0.85, 0.98], [-0.4, 1], [0.35, 1], [0.7, 0.84], [0.9, 0.5], [1, 0.08]], W = BEAM;
  const side = (d) => { const row = (y, f) => T.map(([t, w]) => [L * (t - (t > 0.5 ? (1 - f) * 0.05 : 0)), d * W * w * f, y + (t > 0.5 ? (t - 0.5) * 0.3 * (y > 0 ? 1 : 0) : 0)]); s.grid([row(-0.3, 0.8), row(0.1, 0.9), row(0.42, 0.97), row(0.56, 0.99), row(0.66, 1)], (r) => (r === 2 ? stripe : r === 0 ? BLACK : WHITE), d < 0); s.grid([row(0.18, 0.86), row(0.66, 0.95)], () => PALE, d > 0); s.grid([row(0.66, 0.95), row(0.66, 1)], () => WHITE, d < 0); };
  side(-1); side(1);
  s.quad([-L, W * 0.8, -0.3], [-L, -W * 0.8, -0.3], [-L, -W * 0.86, 0.66], [-L, W * 0.86, 0.66], WHITE);
  s.cap([...T.map(([t, w]) => [L * t, -W * w * 0.86]), ...T.map(([t, w]) => [L * t, W * w * 0.86]).reverse()], 0.18, '#6d7276');
  s.cap([[L * 0.62, -W * 0.82], [L * 0.9, -W * 0.46], [L * 0.99, 0], [L * 0.9, W * 0.46], [L * 0.62, W * 0.82]], 0.74, PALE);
  for (let r = 0; r < 14; r++) for (const d of [-1, 1]) { // two benches of three seats in each row, a gangway between them
    const u = L * 0.58 - r * 0.78, box = (v0, v1, u0, u1, y0, y1) => s.box(u + u0, u + u1, Math.min(d * v0, d * v1), Math.max(d * v0, d * v1), y0, y1, SEAT);
    box(0.24, 1.72, -0.2, 0.2, 0.5, 0.56); for (let i = 0; i < 3; i++) box(0.24 + i * 0.5, 0.7 + i * 0.5, -0.24, -0.19, 0.56, 0.86);
  }
  s.cap([[-L * 0.98, -W * 0.85], [-L * 0.72, -W * 0.9], [-L * 0.72, W * 0.9], [-L * 0.98, W * 0.85]], 0.5, PALE);
  s.box(-L * 0.84, -L * 0.77, -0.5, 0.4, 0.5, 1.2, WHITE, BLACK);
  s.beam([-L * 0.96, -1, 0.9], [-L * 0.96, 0.9, 0.9], 0.24, 0.24, WHITE, 9, true); // the raft in its drum
  for (const d of [-1, 1]) for (const t of [-0.6, -0.2, 0.2, 0.5]) s.beam([L * t, d * (W * 0.98), 0.1], [L * t, d * (W * 0.98), 0.5], 0.09, 0.09, BLACK, 6, true); // fenders
}

export const MOAT_BOAT = { name: 'Restaurant boat in the moat', e: 173, n: -424, build, afloat: true };
