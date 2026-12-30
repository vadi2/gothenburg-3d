// What grows in Trädgårdsföreningen besides trees: shrubs along the edge of every group of trees, roses beside the paths of the rose
// gardens, and flower beds. Where the groups and beds lie: the plan of about 1907 in the county's care plan for the park (2006), laid over
// today's map; the two belts were traced from the city's aerial photo of 2025, and the roses follow today's paths. Those of the flower beds: read off the photos too. How high, how dense and
// which colours: after its photos of 2005. The single plants are invented.
// Shrubs and roses are rows for yards.js, placed by place.js; the beds are drawn by features/park-beds.js.
import { flatToXZArray } from '../core/geo.js';
import { byCube } from './rose-garden.js';

// Groups of trees: outlines as x, z pairs, m. Trees are added between the mapped ones by PARK and BELTS in pipeline/build_trees.py.
const GROUPS = [
  [452, 137, 470, 131, 498, 121, 501, 128, 498, 140, 480, 145, 455, 146], // north of the great lawn
  [495, 82, 508, 80, 512, 86, 505, 110, 480, 122, 455, 133, 425, 143, 445, 131, 470, 113, 485, 98], // along the moat
  [477, 205, 492, 204, 499, 212, 497, 228, 488, 238, 478, 222], // north of the fountain
  [508, 223, 520, 221, 530, 235, 550, 250, 546, 257, 530, 250, 514, 238], // east of the fountain
  [482, 345, 492, 316, 498, 330, 482, 362],
  [408, 146, 418, 157, 422, 176, 436, 193, 437, 238, 428, 258, 407, 268, 404, 312, 405, 345, 400, 374, 384, 381, 377, 352, 374, 320, 367, 275, 373, 235, 367, 206, 383, 165], // the belt along the moat
  [632, 62, 641, 62, 643, 120, 640, 172, 631, 202, 615, 232, 602, 260, 577, 257, 578, 242, 590, 228, 598, 209, 612, 204, 624, 188, 630, 165, 630, 120], // the belt along the fence to Nya Allén
];
// Rose gardens: roses along both sides of the paths in here, `rows` deep; the first so near that a bed between two paths 3 m apart gets its row in the middle.
const ROSES = [
  { ring: [540, 98, 544, 76, 583, 45, 608, 40, 620, 53, 614, 78, 572, 104, 556, 111], rows: 2, share: 1 },
  { ring: [573, 158, 584, 146, 612, 143, 626, 160, 622, 186, 594, 204, 575, 184], rows: 1, share: 0.55 },
];
// The lawn round the water channel in the middle of them, where none grow (features/landmarks-city/rose-channel.js).
export const CHANNEL_LAWN = [564.2, 79.5, 591.3, 61.2, 596, 68.2, 568.5, 86.5];
// Rhododendron, lilac, mock orange, laurel, dogwood; then the leaves of roses. Linear.
const SHRUBS = [
  { tint: [0.14, 0.25, 0.095], h: 1.75, wide: 1.4 }, { tint: [0.22, 0.35, 0.125], h: 2.3, wide: 1.35 }, { tint: [0.29, 0.4, 0.13], h: 1.7, wide: 1.2 },
  { tint: [0.15, 0.28, 0.095], h: 1.3, wide: 1.2 }, { tint: [0.27, 0.34, 0.16], h: 1.5, wide: 1.25 },
];
const LEAVES = [0.19, 0.27, 0.11];
const PETALS = [[0.62, 0.05, 0.1], [0.72, 0.2, 0.3], [0.78, 0.66, 0.58], [0.45, 0.02, 0.04], [0.75, 0.42, 0.12], [0.76, 0.36, 0.42]];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
export const inside = (r, x, z) => {
  let odd = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) odd = !odd;
  return odd;
};

/** Generator. Adds the rows of the park. */
export function* placePark(roads, { free, crowded, add }) {
  const LEN = 2.8;
  for (const ring of GROUPS) {
    let s = 0;
    for (let i = 0; i < ring.length; i += 2) {
      const k = (i + 2) % ring.length, ax = ring[i], az = ring[i + 1], L = Math.hypot(ring[k] - ax, ring[k + 1] - az), dx = (ring[k] - ax) / L, dz = (ring[k + 1] - az) / L;
      const side = inside(ring, ax + dx * L / 2 - dz * 0.5, az + dz * L / 2 + dx * 0.5) ? 1 : -1;
      for (let m = LEN / 2; m < L - LEN / 3; m += LEN) {
        // Clumps of one sort, 8 to 11 m long, with openings in between to look through.
        const clump = Math.floor((s + m) / 9), gone = hash(clump, ring[0], 61) < 0.26;
        if (gone) continue;
        const sort = SHRUBS[Math.floor(hash(clump, ring[1], 62) * 0.999 * SHRUBS.length)];
        for (let row = 0; row < 3; row++) {
          const wave = 1.1 + 0.9 * Math.sin((s + m) * 0.31 + ring[0]), d = 1.1 + wave + row * sort.wide * 0.75, x = ax + dx * m - dz * side * d, z = az + dz * m + dx * side * d;
          // The lower ones stand in front.
          const h = sort.h * [0.55, 0.85, 1.1][row], wide = sort.wide * [0.75, 0.95, 1.1][row];
          if ([-1, 0, 1].some((q) => { const px = x + dx * q * 1.1, pz = z + dz * q * 1.1; return !free(px, pz, 0.5 + wide * 0.5) || crowded(px, pz, 0.62 * sort.wide); })) continue;
          Object.assign(add(x, z, dx, dz, LEN, 'shrubs', 'park', hash(x, z, 63), h), { tint: sort.tint, wide });
        }
      }
      s += L;
      yield;
    }
  }
  for (const { ring, rows, share } of ROSES) for (const s of roads) {
    if (s.t !== 'road') continue;
    const p = flatToXZArray(s.p);
    if (!inside(ring, p[0], p[1]) && !inside(ring, p[p.length - 2], p[p.length - 1])) continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i], az = p[i + 1], L = Math.hypot(p[i + 2] - ax, p[i + 3] - az), dx = (p[i + 2] - ax) / L, dz = (p[i + 3] - az) / L;
      if (L < 1.5) continue;
      for (const side of [-1, 1]) for (let row = 0; row < rows; row++) {
        if (hash(ax + side, az, 64) > share) continue;
        const off = side * (1.52 + row * 0.95), petal = PETALS[Math.floor(hash(ax + side * 3, az, 65) * 0.999 * PETALS.length)];
        const spot = (m) => [ax - dz * off + dx * m, az + dx * off + dz * m], ok = (m) => { const [x, z] = spot(m); return inside(ring, x, z) && !inside(CHANNEL_LAWN, x, z) && !byCube(x, z) && free(x, z, 0.5) && !crowded(x, z, 0.8); };
        for (let from = 0.3, m = 0.3; m <= L + 0.4; m += 0.4) { // the longest runs that are free, up to 9 m
          const on = m <= L - 0.3 && ok(m);
          if (on && m - from < 9) continue;
          if (m - from >= 1.5) Object.assign(add(...spot((from + m - 0.4) / 2), dx, dz, m - 0.4 - from + 0.3, 'shrubs', 'park', 0.5, 0.85 + 0.4 * hash(ax, az, 66 + row)), { tint: LEAVES, bloom: petal });
          from = m + 0.4;
        }
      }
    }
    yield;
  }
}

/** Flower beds, where and how large: the city's aerial photos of 2021 and 2025. x, z: middle; a, b: half length and half width, m; turn: of the length, from north; rings: petals from the rim inwards. */
export const BEDS = (() => {
  const pink = [0.72, 0.12, 0.24], red = [0.58, 0.02, 0.025], white = [0.78, 0.76, 0.68], blue = [0.08, 0.07, 0.42], gold = [0.78, 0.4, 0.03], silver = [0.42, 0.47, 0.4];
  const out = [], bed = (x, z, a, b, turn, rings) => out.push({ x, z, a, b, turn, rings });
  // Round the fountain: long and round ones by turns.
  for (let i = 0; i < 16; i++) {
    const t = ((i * 22.5 + 11.7) * Math.PI) / 180, x = 496.9 + Math.sin(t) * 13.6, z = 257.4 - Math.cos(t) * 13.6;
    if (i % 2) bed(x, z, 2.9, 0.75, t + Math.PI / 2, [white, pink, pink]); else bed(x, z, 1, 1, 0, [white, red, red]);
  }
  // On the lawn south of the director's villa: a large one with six small ones round it, and four at the edge.
  bed(541.6, 128.7, 1.8, 1.8, 0, [silver, blue, pink, pink, gold]);
  for (const [x, z] of [[543.1, 125.5], [539.6, 126.2], [538.1, 129.1], [540.3, 132.3], [543.9, 131.7], [545.2, 128.4]]) bed(x, z, 0.95, 0.95, 0, [white, red, gold]);
  for (const [x, z] of [[541.8, 113.5], [534.4, 118.9], [527.1, 124.5], [548.7, 138.6]]) bed(x, z, 1.5, 1.5, 0, [white, pink, red]);
  // On both sides of the Palm House's door, and on the round lawn before the greenhouse.
  for (const [x, z, r] of [[526.4, 207, 1.5], [532.5, 204.9, 1.9], [538.5, 202.1, 1.6], [553.4, 191.9, 1.5], [557.5, 187.1, 1.9], [561.2, 181.7, 1.6]]) bed(x, z, r, r, 0, r > 1.8 ? [silver, pink, blue, red] : [gold, red]);
  bed(562.2, 147.9, 2.8, 2.8, 0, [silver, blue, pink, gold]);
  return out;
})();
