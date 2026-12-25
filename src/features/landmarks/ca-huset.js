// The house of the university's administration on Chalmersplatsen (1950s and 60s): red-brown brick in three parts. A main part of three storeys with a brick pier between every two windows under a deep strip
// of grey sheet, a long southern wing with white sheet between its windows and a green copper edge, and a lower part of two storeys in the north. Between main part and wing a low glazed hall with the way in.
// Outlines and heights: the city's survey. The walls towards the square: the owner's photo. Roofs: the aerial photo of 2025.
// Guesses: the walls towards the hill, drawn plainer. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { LIT, at, edges, lid } from './facade.js';

const BRICK = paint('#855f50', 'brick'), PIER = paint('#7a5649', 'brick'), SHEET = paint('#a9aca6', 0), EDGE = paint('#4c4340', 0), COPPER = paint('#8fb3a2', 0), WHITE = paint('#e4e3dc', 0), PANEL = paint('#d3d1c6', 0), DECK = paint('#807d82', 'roofing'), BROWN = paint('#6e665b', 'roofing'), PINK = paint('#b39d93', 'brick'), BRONZE = paint('#39322e', 0), CLOTH = paint('#e6e2d6', 0), FLAG = paint('#a3a09a', 'step');
const AT = [440.1, 1941.9], local = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
const MAIN = local([[435.6, 1946], [424.6, 1927.8], [433.2, 1922.7], [443.4, 1938.7], [445.4, 1941.2], [445.3, 1942.6], [444.6, 1943.7], [443.3, 1944.3], [440.8, 1944.3]]);
const WING = local([[449, 1981.1], [429.9, 1949.6], [435.6, 1946], [440.8, 1944.3], [458.5, 1973.6], [454.5, 1976.2], [455.2, 1977.2]]);
const NORTH = local([[429.3, 1925], [423.1, 1914.6], [428.8, 1911.2], [429.6, 1912.6], [432.9, 1910.6], [448.3, 1935.8], [443.4, 1938.7], [433.2, 1922.7]]);
const HALL = local([[435.6, 1946], [429.9, 1949.6], [427.8, 1946.1], [433.5, 1942.6]]), PORCH = local([[430, 1949.4], [427.2, 1951.1], [425.1, 1947.7], [427.9, 1946]]);
const [STAIR, SQUARE] = local([[428.3, 1925.5], [424, 1946]]), FLOOR = 0.12, STOREY = 3.2, HIGH = 10.3; // heights above the square
const TOWER = Array.from({ length: 16 }, (_, i) => [STAIR[0] + Math.cos((i * Math.PI) / 8) * 1.5, STAIR[1] + Math.sin((i * Math.PI) / 8) * 1.5]);

export default [{ name: 'CA-huset', at: AT, gone: [[431.1, 1946.5]], origin: AT, heading: 0, door: SQUARE, solids: [HALL, PORCH, TOWER], build }];

function build(p, f, drop) {
  const zero = p.ground(...SQUARE), floor = zero + FLOOR, top = zero + HIGH, low = top - STOREY - 0.2, foot = -drop - 0.5, ground = (e, t) => p.ground(...at(e, Math.max(0, Math.min(e.len, t)), 0.4));
  p.bare(...MAIN, ...WING, ...NORTH);
  const inward = (v) => [-v[0], 0, -v[1]];
  /** Walls with an edge round the roof, whose inner side shows from the hill. `middle`: a spot from which the whole roof is seen. */
  const body = (ring, y, hex, edge, h, middle) => {
    f.walls(ring, foot, y, BRICK); lid(f, ring, local([middle])[0], y - 0.25, hex);
    for (const e of edges(ring)) { const [a, b] = [e.a, e.b]; f.quad(edge, [a[0], y - 0.3, a[1]], [b[0], y - 0.3, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], inward(e.n)); }
    f.band(ring, y - 0.02, y + 0.1, 0.14, EDGE); if (h) f.band(ring, y - h, y - 0.02, 0.07, edge);
  };
  body(NORTH, low, DECK, SHEET, 0, [433.6, 1922.2]); body(MAIN, top, DECK, SHEET, 0, [435.5, 1936]); body(WING, top, DECK, COPPER, 0.4, [444, 1962]);
  const pane = { frame: WHITE, fw: 0.09, bars: [0, 0], lit: 0.35 };
  let count = 0;
  /** A wall of windows one beside the other. `y`: top of the wall; `piers`: brick between them, up to a strip of sheet; `white`: panels under the upper windows; `ends`: brick left plain at both ends. */
  const front = (e, y, rows, { piers = false, white = false, ends = [1, 1], step = 1.55, w = 1.02, shades = 0 } = {}) => {
    const len = e.len - ends[0] - ends[1], n = Math.round(len / step), gap = len / n, under = piers ? 1.15 : 0.55;
    if (piers) f.block(...at(e, e.len / 2 + (ends[0] - ends[1]) / 2), ...e.n, len + 0.3, y - 1.1, y - 0.02, 0.2, SHEET);
    for (let k = 0; k <= n; k++) {
      const t = ends[0] + k * gap;
      if (piers || white) f.block(...at(e, t), ...e.n, white ? 0.24 : 0.3, ground(e, t) - 0.3, y - under, 0.13, PIER);
      if (k === n) break;
      for (let r = 0; r < rows; r++) {
        const s = y - under - 0.1 - 1.45 - r * STOREY, m = t + gap / 2; count++;
        if (s < ground(e, m) + 0.4) continue;
        f.window(...at(e, m), ...e.n, s, w, 1.45, pane);
        if (white && r < rows - 1) f.block(...at(e, m), ...e.n, gap - 0.3, s - 0.95, s - 0.12, 0.05, PANEL);
        if (shades && (count * 7919) % 100 < shades) { // white cloth held out in front of the pane
          const q = (d, v, u) => { const [x, z] = at(e, m + u, d); return [x, v, z]; }, v = s + 1.42, dir = [e.n[0], 1.2, e.n[1]];
          for (const g of [1, -1]) f.quad(CLOTH, q(0.1, v, -0.5), q(0.1, v, 0.5), q(0.62, v - 0.5, 0.5), q(0.62, v - 0.5, -0.5), dir.map((c) => c * g));
        }
      }
    }
  };
  const M = edges(MAIN), W = edges(WING), N = edges(NORTH);
  front(M[0], top, 3, { piers: true, ends: [0.9, 1], shades: 30 }); front(W[0], top, 3, { white: true, ends: [3.4, 0.7], shades: 25 }); front(N[0], low, 2, { piers: true, ends: [1.6, 1.8], step: 1.9, w: 1.2, shades: 12 });
  front(W[3], top, 3, { ends: [1.5, 1.5], step: 2.4, w: 1.2 }); front(N[4], low, 2, { ends: [1.5, 1.5], step: 2.4, w: 1.2 }); front(N[1], low, 2, { ends: [1.2, 1], step: 2.2 });
  front(M[2], top, 1, { ends: [1, 2], step: 2.4, w: 1.2 }); // above the roof of the northern part
  for (const y of [top - 3.6, top - 6.8, top - 10]) for (const t of [2.2, 4.4]) f.window(...at(W[6], t), ...W[6].n, y, 1.1, y > top - 9 ? 1.6 : 2.2, pane); // the southern end
  { // the round stair of brick in the corner between the northern part and the main one
    f.walls(TOWER, foot, low + 0.35, BRICK); f.band(TOWER, low + 0.3, low + 0.45, 0.08, EDGE); lid(f, TOWER, STAIR, low + 0.45, DECK);
  }
  { // glazed hall under a dark edge, and the porch at its end with the doors
    const h = zero + 3.1, glass = (ring, y) => edges(ring).forEach((e, i) => {
      if (ring === HALL && (i === 3 || i === 1)) return;
      f.quad(LIT, [e.a[0], zero - 0.2, e.a[1]], [e.b[0], zero - 0.2, e.b[1]], [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]], [e.n[0], 0, e.n[1]]);
      const n = Math.max(2, Math.round(e.len / 1.2)); for (let k = 0; k <= n; k++) f.block(...at(e, (e.len * k) / n), ...e.n, 0.08, zero - 0.2, y, 0.06, BRONZE);
      for (const v of [0, 2.3]) f.block(...at(e, e.len / 2), ...e.n, e.len, zero + v, zero + v + 0.1, 0.06, BRONZE);
    });
    for (const [ring, y, deep] of [[HALL, h, 0.75], [PORCH, h + 0.1, 0.9]]) { glass(ring, y); f.band(ring, y, y + deep, 0.25, BRONZE); lid(f, p.grow(ring, 0.25), ring.reduce(([a, b], v) => [a + v[0] / 4, b + v[1] / 4], [0, 0]), y + deep + 0.01, DECK); }
    const e = edges(PORCH)[1]; f.window(...at(e, e.len / 2, 0.02), ...e.n, zero, 1.9, 2.3, { frame: BRONZE, fw: 0.1, bars: [1, 1], bar: SHEET, lit: 1 }); f.block(...at(e, e.len / 2), ...e.n, 2.6, zero - 0.3, floor - 0.06, 0.9, FLAG);
  }
  // On the roofs: a long low box of pale brick along the main part, a dark one in the north, two chimneys and a dome of glass on the wing.
  const bar = (a, b, w, y, h, hex, cap) => { const [[ax, az], [bx, bz]] = local([a, b]), l = Math.hypot(bx - ax, bz - az), n = [(-(bz - az) / l) * (w / 2), ((bx - ax) / l) * (w / 2)]; const ring = [[ax + n[0], az + n[1]], [ax - n[0], az - n[1]], [bx - n[0], bz - n[1]], [bx + n[0], bz + n[1]]]; p.prism(ring, y - 0.4, y + h, hex, cap); };
  bar([433.6, 1930.2], [440.4, 1941], 3.2, top, 1, PINK, PINK); bar([437.2, 1923.6], [443.6, 1934], 2.8, low, 1.7, BROWN, BROWN); bar([432.3, 1928.8], [433.6, 1930.9], 1.6, top, 1.9, BRICK, EDGE);
  for (const [x, z] of [[441.9, 1961], [444.8, 1958.6]]) bar([x - 0.35, z - 0.6], [x + 0.35, z + 0.6], 1, top, 1.3, BRICK, SHEET);
  { const [x, z] = local([[449.5, 1975]])[0]; p.cyl(0.6, 1, 0.45, 12, SHEET, x, top, z); }
}
