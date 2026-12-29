// What lies and stands on the roofs of the eight closed yards by Svarte mosse (T59): solar panels, white hoods beside the ridge, hatches in the corners. `b.tops`, see ../slope-works.js.
// Read off the city's aerial photo of 2025 to about half a metre. How high the hoods and hatches stand is a guess from their shadows.
import { houseAt } from './settle.js';

const PALE = '#cfd2cf', HOOD = 4.6; // m from the outer wall to the middle of a hood
// Across the roof, m from the wall: along the eaves (one and a half, two and three rows), and high up on the outer slope beside the ridge
const NARROW = [0.4, 2.2], LOW = [0.5, 3], WIDE = [0.5, 3.6], HIGH = [2.9, 5.2], YARD = [0.8, 4.2], YARD_LOW = [0.6, 3.2];

// `lean`: m that the roof lies farther south in the photo than the walls. A side is a wing of the block: N and S along x, E and W along z, as read in the photo.
// `hoods`: their middles. `cells`: [side, across, [from, to], …], in the yard's own slope with a small letter. `corners`: two small hoods where two ridges meet inside, 'hatch' for one little house there.
export const YARDS = [
  { at: [-4666.1, -2299.7], lean: 2.9, corners: 'hoods', hoods: { N: [-4677, -4661.4, -4645.8], W: [-2318, -2302.5, -2287], S: [-4689.3, -4673.6, -4658], E: [-2305.6, -2290, -2274.3] },
    cells: [['S', LOW, [-4707, -4637]], ['E', LOW, [-2325, -2254]], ['N', HIGH, [-4695.4, -4691.5], [-4689, -4679], [-4675, -4671], [-4668, -4664], [-4658.5, -4648], [-4644, -4632]],
      ['n', YARD_LOW, [-4690, -4679], [-4677, -4664], [-4661, -4648.5], [-4645.5, -4635]], ['w', YARD_LOW, [-2329, -2317.5]]] },
  { at: [-4521.5, -2344.5], lean: 3, hoods: { N: [-4580.2, -4563.8, -4550.2, -4536.5, -4523, -4509.5, -4496, -4482.5, -4469, -4452.2], W: [-2368, -2353.9, -2339.7],
    S: [-4590.3, -4576, -4561.8, -4547.6, -4533.4, -4519.4, -4505, -4490.9, -4476.7, -4462.2], E: [-2345, -2330.2, -2315.9] }, cells: [['S', LOW, [-4597, -4457]], ['E', LOW, [-2328, -2298]]] },
  { at: [-4707.1, -2185.6], lean: 3, hoods: { N: [-4721, -4707.3, -4694, -4680.5], W: [-2213.7, -2199.6, -2185.5, -2171, -2157], E: [-2204, -2190, -2175.8, -2161.5, -2147], S: [-4736, -4722.5, -4709, -4695.4] },
    cells: [['E', WIDE, [-2222, -2133]], ['S', LOW, [-4743, -4689]], ['N', HIGH, [-4704.5, -4697]], ['n', YARD_LOW, [-4707, -4703], [-4700.5, -4696.5], [-4693.5, -4690]]] },
  { at: [-4541.1, -2231], lean: 2.7, corners: 'hatch', cells: [['N', HIGH, [-4562, -4522], [-4519, -4497]], ['W', HIGH, [-2241, -2235], [-2230.5, -2214.5], [-2208, -2198]], ['E', NARROW, [-2257, -2175]], ['S', NARROW, [-4588, -4511]]] },
  { at: [-4553, -2081.3], lean: -3.4, corners: 'hoods', hoods: { N: [-4549.7, -4534], W: [-2137.6, -2121.8, -2106, -2090, -2074.5, -2059, -2043.5], E: [-2129, -2113, -2097, -2081.5, -2065.7, -2050, -2034], S: [-4572.5, -4556.7] },
    cells: [['N', HIGH, [-4565, -4552.5], [-4547, -4537], [-4529, -4517]], ['n', YARD, [-4561, -4552.5], [-4550, -4537.5], [-4534, -4524]], ['E', NARROW, [-2146, -2012]], ['S', LOW, [-4591, -4537]]] },
  { at: [-4682.4, -2062.3], lean: -3.3, corners: 'hatch', cells: [['N', LOW, [-4710, -4640]], ['E', NARROW, [-2092, -2020]], ['S', LOW, [-4727, -4652]]] },
  { at: [-4669.6, -1956.8], lean: -3.2, corners: 'hoods', hoods: { N: [-4680, -4664, -4648.3], W: [-1975, -1959.5], E: [-1963, -1947.2], S: [-4689, -4673.5, -4658] },
    cells: [['n', YARD, [-4693, -4682], [-4679, -4667], [-4664, -4651], [-4649, -4640]], ['N', HIGH, [-4662, -4651.5], [-4637.5, -4632]], ['W', HIGH, [-1991, -1977], [-1957, -1945]], ['w', YARD, [-1984, -1975], [-1971, -1960], [-1957, -1948]],
      ['E', NARROW, [-1980, -1924]], ['S', LOW, [-4711, -4639]]] },
  { at: [-4557.6, -1927], lean: -2.5, hoods: { N: [-4586, -4572.5, -4559, -4545.3, -4531.7, -4518.3], W: [-1965.5, -1951.2, -1937, -1922.8, -1908.5], S: [-4601, -4587.4, -4573.7, -4560, -4546.6, -4533], E: [-1952.5, -1938.2, -1924, -1909.5, -1895.5] },
    cells: [['S', LOW, [-4605, -4529]], ['E', LOW, [-1942, -1877]]] },
];

// The nursery with the orange tiles: panels on its eastern slope, a hood on the northern one.
const panels = (w, d, ...at) => ({ kind: 'solar', w, d, at });
const NURSERY = [[-4645.4, -2200.8, [panels(12.5, 3.2, -4633.9, -2224.6), panels(3.6, 3.2, -4635.2, -2216), panels(5.8, 3, -4636.7, -2207.8), panels(12.5, 4.4, -4638.3, -2198), panels(12.7, 4.5, -4640.5, -2184.9), panels(11.7, 4.5, -4642.7, -2172.2),
  { kind: 'stack', w: 2.4, d: 1.8, up: 1, col: PALE, at: [-4644.5, -2228.5] }]]];

const FACES = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };

/** The wall of a ring (dm, x east and y north) that looks most towards a side: (along, across) in metres to a place on the roof, `along` its x or z in the photo, `across` from the wall over the house. */
function wallOf(ring, side, hole) {
  const [fx, fz] = FACES[side.toUpperCase()], n = ring.length / 2, p = Array.from({ length: n }, (_, i) => [ring[i * 2] / 10, -ring[i * 2 + 1] / 10]);
  const [mx, mz] = [0, 1].map((k) => p.reduce((sum, q) => sum + q[k], 0) / n);
  const walls = p.map((a, i) => { const b = p[(i + 1) % n]; return { a, b, out: ((a[0] + b[0]) / 2 - mx) * fx + ((a[1] + b[1]) / 2 - mz) * fz }; });
  const { a, b } = walls.reduce((q, w) => (w.out > q.out ? w : q)), long = Math.hypot(b[0] - a[0], b[1] - a[1]), k = fx ? 1 : 0; // k: runs along x or z
  let [nx, nz] = [(b[1] - a[1]) / long, (a[0] - b[0]) / long];
  if ((nx * fx + nz * fz > 0) !== hole) [nx, nz] = [-nx, -nz]; // over the house: inwards from the outer wall, outwards from the yard's
  return { long, scale: long / Math.abs(b[k] - a[k]), at: (along, across) => { const t = (along - a[k]) / (b[k] - a[k]); return [a[0] + (b[0] - a[0]) * t + nx * across, a[1] + (b[1] - a[1]) * t + nz * across].map((v) => Math.round(v * 10) / 10); } };
}

/** What stands on the roof of one yard, as `b.tops`. */
function topsOf({ lean, hoods = {}, cells, corners }, [outer, hole]) {
  const tops = [], back = (side) => (/[ew]/i.test(side) ? lean : 0); // only what is read along z moved with the roof
  for (const [side, places] of Object.entries(hoods)) {
    const wall = wallOf(outer, side, false);
    tops.push({ kind: 'stack', w: 3.3, d: 1.2, up: 0.7, col: PALE, at: places.flatMap((v) => wall.at(v - back(side), HOOD)) });
  }
  for (const [side, [near, far], ...runs] of cells) {
    const yard = side > 'Z', wall = wallOf(yard ? hole : outer, side, yard);
    for (const [from, to] of runs) tops.push({ kind: 'solar', w: (to - from) * wall.scale, d: far - near, at: wall.at((from + to) / 2 - back(side), (near + far) / 2) });
  }
  if (corners) for (let i = 0; i < hole.length; i += 2) { // just outside a corner of the yard, towards that of the block
    const [x, y] = [hole[i] / 10, hole[i + 1] / 10], n = hole.length, away = (k) => { const dx = x - hole[k % n] / 10, dy = y - hole[(k + 1) % n] / 10, l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    const [p, q] = [away(i + 2), away(i + n - 2)], put = (u, v) => [x + p[0] * u + q[0] * v, -y - p[1] * u - q[1] * v].map((c) => Math.round(c * 10) / 10);
    if (corners === 'hatch') tops.push({ kind: 'stack', w: 2.4, d: 2.4, up: 1.3, col: PALE, at: put(2.6, 2.6) });
    else tops.push({ kind: 'stack', w: 1.5, d: 1.1, up: 0.7, col: PALE, at: [...put(3.9, 1.6), ...put(1.6, 3.9)] });
  }
  return tops;
}

/** Gives the yards and the nursery what is on their roofs. Returns how many were found. */
export function settleTops(buildings) {
  let found = 0;
  const places = YARDS.map((yard) => [...yard.at, yard]);
  for (const b of buildings) {
    const line = b.r.length > 1 && houseAt(places, b.r[0]);
    if (line) { b.tops = topsOf(line[2], b.r); found++; }
    const nursery = houseAt(NURSERY, b.r[0]);
    if (nursery) { b.tops = nursery[2]; found++; }
  }
  return found;
}
