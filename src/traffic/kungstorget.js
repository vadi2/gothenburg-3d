// Kungstorget, between the market hall and the moat: a paved square with cars in two arcs under the trees, along both sides of Basargatan and
// with their noses to the quay. The rows are those on the city's aerial photo of 2025, read car by car. The map has little more than half of them, and two
// driveways, which would be stripes of asphalt on the setts: roads.js leaves them out. The paving is pipeline/market_square.py's. World metres.
import { pointInRing } from '../core/geo.js';
import { fillBays } from './car-park.js';

const RING = [27.9, 459.5, 113.6, 410.2, 116.6, 408.4, 124, 404, 140, 424, 150.5, 417, 153, 405, 159, 412.5, 167.3, 417.6, 162.4, 425.2,
  159.8, 433.8, 158.9, 440.2, 156.1, 447.3, 136.6, 535.5, 35.8, 520.7, 41.7, 511.4, 36.4, 488.4];
const BOX = [27.9, 404, 167.3, 535.5];
const STREETS = new Set(['Basargatan', 'Kungstorget']);
const DEEP = 4.8, WIDE = 2.6;  // m: a bay
const FULL = 0.95;             // of the places in ROWS, all of them taken on the photo: a few are left empty (a guess)
const FLOOR = -0.09;           // m: the setts lie that much lower than the asphalt of parked.js
// The number of cars, on which side of the row its lane lies (1: on the right, seen from the first to the last), and the middles of the cars along it.
const ROWS = [
  [19, 1, 39, 475.7, 45.5, 472.7, 54, 468, 59, 468.2, 66.8, 472, 74, 474.6, 80, 475.2, 89, 473.6],         // the inner arc, round the market
  [9, 1, 97, 466.4, 98.8, 460.8, 100.4, 456, 101.2, 451, 100.2, 444],
  [3, 1, 98.6, 437.7, 96.8, 431.4],
  [6, -1, 39.6, 486.8, 46, 484.8, 53.5, 484.8], [12, -1, 58, 485.6, 66, 487.6, 74, 487.4, 84, 485.9, 91, 483.6, 95, 481.6], // the outer one, some of them under the trees
  [2, -1, 100.6, 477.4, 104.4, 474.9], [9, -1, 108.8, 469, 111.4, 463, 112.5, 455, 112.2, 442.6], [4, -1, 108.8, 439.4, 105.1, 431],
  [4, 1, 110.2, 429, 117.6, 425.1], [4, -1, 104.6, 418.6, 112.2, 414.8],                                // at the corner of the hall
  [17, 1, 66, 510.6, 72, 510.4, 80, 511, 88, 509.9, 95, 509, 102, 505.6, 109.8, 501.8],                    // Basargatan, the side of the trees
  [18, 1, 114.6, 497.4, 121.2, 491.6, 126, 485.4, 131, 477.6, 133.6, 471.6, 134.6, 466, 136.2, 460, 136.8, 454.6],
  [12, -1, 47, 518.6, 53, 518.8, 60, 519.9, 70, 521.6, 79, 522.5], [4, -1, 84.8, 523.4, 94, 524.7],         // with their noses to the quay
  [14, -1, 141, 491.4, 143.4, 482.4, 145.6, 473.6, 147.6, 465, 150.2, 454],
  [4, 1, 101.2, 520.2, 105.8, 526.6], [6, -1, 111.4, 513.4, 119.2, 524.4], [6, 1, 125.4, 503.6, 132.8, 515], // the lots at the corner of the moat
];

/** Is this on the square? Neither the map's bays nor those along its lane are laid here, and there is no kerb. */
export const onKungstorget = (x, z) => x > BOX[0] && x < BOX[2] && z > BOX[1] && z < BOX[3] && pointInRing(x, z, RING);

/** Does this lane run between the cars? Nobody can pull over to the right there. */
export const alongKungstorget = ({ xz, seg }) => STREETS.has(seg.n) && onKungstorget((xz[0] + xz[xz.length - 2]) / 2, (xz[1] + xz[xz.length - 1]) / 2);

/** Every bay, square to the row where it stands. */
function bays() {
  const out = [];
  for (const [n, side, ...p] of ROWS) {
    const far = [0];
    for (let i = 2; i < p.length; i += 2) far.push(far[i / 2 - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
    const length = far[far.length - 1], on = (d) => {
      let i = 1;
      while (i < far.length - 1 && far[i] < d) i++;
      const t = (d - far[i - 1]) / (far[i] - far[i - 1]);
      return [p[2 * i - 2] + (p[2 * i] - p[2 * i - 2]) * t, p[2 * i - 1] + (p[2 * i + 1] - p[2 * i - 1]) * t];
    };
    for (let k = 0; k < n; k++) {
      const d = (length * k) / (n - 1), [x, z] = on(d), a = on(d - 2.5), b = on(d + 2.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      out.push({ x, z, ax: ((b[1] - a[1]) / l) * side, az: (-(b[0] - a[0]) / l) * side, long: DEEP, wide: Math.min(WIDE, length / (n - 1)) });
    }
  }
  return out;
}

/** Adds the lines and the cars to the lists of parked.js. */
export function fillKungstorget(ctx, cars, pick, found, random) {
  const street = (s) => !s.bridge && !s.tunnel && STREETS.has(s.name);
  const off = (x, z) => { const r = ctx.nearestRoad(x, z, 6, street); return r && r.dist < Math.max(3, (r.seg.width || 0) / 2 + 0.05); }; // a bus and a car can pass
  ctx.stats.kungstorget = fillBays(ctx, { bays: bays(), full: FULL, on: onKungstorget, off, floor: FLOOR }, cars, pick, found, random);
}
