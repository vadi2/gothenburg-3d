// What the river's shores are at Marieholm, and beyond the western edge of the old map, at Rya and Nya Varvet: quays, laid stones, bare rock and beaches. All of it was one bank
// of grass. Read off the city's aerial photo of 2025 (0.2 m a pixel; docs/reference/far-shores.md); the line of the shore is the map's. How high the rock
// stands above the water's edge and how far a beach runs out are guesses.
// No three.js or ctx here.
import { distSqToSegment } from '../core/geo.js';

/** Kind, then the corners of that stretch, [east, north, ...] in metres. */
const STRETCHES = [
  ['stones', -5014.8, -1683.7, -4981.6, -1679.1, -4949.3, -1687.4, -4881.9, -1684.8],
  ['sand', -4881.9, -1684.8, -4864.3, -1702.4, -4841.5, -1742.4],
  ['stones', -4841.5, -1742.4, -4875.1, -1770.4, -4879.9, -1779.2, -4899.2, -1788.7, -4897.3, -1792.1, -4890.2, -1790.1, -4877.4, -1796.9, -4857.4, -1826.7, -4849.9, -1848.7, -4839.1, -1855.4, -4827.5, -1855.2, -4829.6, -1871.6],
  ['rock', -4829.6, -1871.6, -4825.6, -1881.7, -4791.9, -1908.4, -4773.9, -1917.1, -4776.3, -1919.6, -4768.9, -1928.8, -4751.9, -1934.7, -4743.2, -1940.5, -4739.3, -1951.1, -4722, -1959.7, -4689.7, -1948.7, -4665.9, -1905, -4652.3, -1899.1, -4656.9, -1891, -4650.3, -1880, -4654, -1873.4, -4652.3, -1866.5],
  ['stones', -4652.3, -1866.5, -4650.5, -1859.5, -4631.7, -1817.5],
  ['quay', -4631.7, -1817.5, -4504.4, -1789.7, -4504.4, -1782.3],
  ['stones', -4504.4, -1782.3, -4475.8, -1782.6, -4376.9, -1822.2],
  ['quay', -4376.9, -1822.2, -4378.9, -1828.9, -4307.4, -1852.6, -4304.5, -1845.3],
  ['stones', -4304.5, -1845.3, -4292.9, -1845, -4289.8, -1831.4],
  ['quay', -4289.8, -1831.4, -4281.3, -1833.6, -4278.5, -1824.7],
  ['stones', -4278.5, -1824.7, -4253.6, -1819.3, -4214.8, -1795.6, -4196.6, -1763.9],
  ['quay', -4196.6, -1763.9, -4191.4, -1761.1, -4185.6, -1768.9],
  ['stones', -4185.6, -1768.9, -4095.2, -1706.4],
  ['quay', -4095.2, -1706.4, -4140.6, -1618.7],
  ['stones', -4140.6, -1618.7, -4116, -1604.2, -4100.4, -1602.7, -4095.2, -1612.7],
  ['quay', -4095.2, -1612.7, -4058.9, -1682.7],
  ['stones', -4058.9, -1682.7, -3957, -1615.8],
  ['stones', -3972.7, -2010.3, -3989.5, -2020.4, -4020.4, -2064],
  ['rock', -4020.4, -2064, -4031.1, -2062.7, -4035, -2055.8, -4054.3, -2071.5, -4057.8, -2067.6, -4058.8, -2076.7, -4067.7, -2084.5],
  ['stones', -4067.7, -2084.5, -4094.3, -2107.7, -4117.8, -2136.6, -4119.9, -2168.2, -4114.6, -2191.3],
  ['sand', -4114.6, -2191.3, -4138.4, -2239.3],
  ['stones', -4138.4, -2239.3, -4181.5, -2268.9, -4198.1, -2260, -4217, -2278.5, -4258.5, -2299.6, -4269.7, -2298.3, -4311.9, -2311.3, -4366.1, -2338],
  ['quay', -4366.1, -2338, -4368.2, -2329.8, -4391.3, -2339, -4371.7, -2387.9, -4376.8, -2393.7, -4498.2, -2440.6],
  ['stones', -4498.2, -2440.6, -4591.5, -2470.6, -4618.6, -2472.8],
  ['quay', -4618.6, -2472.8, -4628.9, -2466.6, -4628.1, -2455.9, -4793.1, -2436.7, -4804.3, -2408.4, -4811.9, -2411.3],
  ['stones', -4811.9, -2411.3, -4836.6, -2347.8, -4856.6, -2327.3],
  ['quay', -4856.6, -2327.3, -4868.2, -2338, -4904.1, -2338.6],
  ['rock', -4904.1, -2338.6, -4914.6, -2362.9],
  ['sand', -4914.6, -2362.9, -4927.3, -2368.2, -4953.1, -2364],
  ['rock', -4953.1, -2364, -4958.1, -2357.2, -4956.5, -2339.7, -4993, -2334.7, -5002.1, -2346.2],
  // In the city itself: Sannegårdshamnen south of the bridge, a small beach and laid stones (sannegarden-beach.js).
  ['shingle', -2343.5, -254.1, -2339.2, -259.4, -2335.4, -279, -2331.4, -289.6],
  ['stones', -2331.4, -289.6, -2319.3, -321.6, -2320.3, -329.9, -2319.8, -338.5, -2320.9, -343.9, -2319.8, -348.9, -2319.2, -354.9, -2321.1, -357.1, -2323.5, -364, -2323.7, -375.5, -2325, -383, -2323.4, -393.1, -2321.4, -398.6, -2321.5, -416.1, -2322.1, -422.3, -2323.7, -428.2, -2323.1, -429.5, -2320.4, -430.5],
  // The basin below the railway's bridges at Marieholm, concrete all round, and laid stones from there on under the bridges.
  ['quay', 1441.5, 2216.3, 1446.7, 2231.3, 1356.4, 2262.3, 1375.9, 2319, 1406.7, 2308.1, 1417.6, 2339.8, 1422.5, 2354.2, 1391.3, 2364.8, 1403.5, 2400.1, 1493.9, 2369.3, 1495.4, 2373.3, 1496.8, 2373.5, 1498.6, 2383],
  ['stones', 1498.6, 2383, 1494.8, 2384, 1503.6, 2400.4, 1505.4, 2407.4, 1503.9, 2420.2, 1507.8, 2435.4, 1515.7, 2441.1, 1518, 2445.1],
];
const NEAR = 2.5;
/** Each stretch with the box round it, or every piece of shore in the city would be measured against all of them. */
const BOXED = STRETCHES.map(([kind, ...p]) => {
  const xs = p.filter((_, i) => i % 2 === 0), zs = p.filter((_, i) => i % 2).map((n) => -n), parts = xs.slice(1).map((x, i) => [xs[i], zs[i], x, zs[i + 1]]);
  return { kind, parts, x0: Math.min(...xs) - NEAR, x1: Math.max(...xs) + NEAR, z0: Math.min(...zs) - NEAR, z1: Math.max(...zs) + NEAR };
});

/** What the shore is here (the middle of a piece of it): 'quay', 'stones', 'rock', 'sand', 'shingle', or null elsewhere. */
export function farShore(x, z) {
  let best = NEAR ** 2, found = null;
  for (const { kind, parts, x0, x1, z0, z1 } of BOXED) if (x > x0 && x < x1 && z > z0 && z < z1) for (const s of parts) { const d = distSqToSegment(x, z, ...s); if (d < best) { best = d; found = kind; } }
  return found;
}

/** Does e go on in o without a gap? Round a corner sharper than this the two have no mitre in common, and each closes its own end. */
export const goesOn = (e, o) => e.side === o.side && 1 + e.nx * o.nx + e.nz * o.nz > MITRE;
export const MITRE = 0.35;

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Soft humps some 5 m apart, 0 to 1. */
const humps = (x, z) => {
  const u = x / 5, v = z / 5, i = Math.floor(u), k = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - k);
  return (hash(i, k, 3) * (1 - a) + hash(i + 1, k, 3) * a) * (1 - b) + (hash(i, k + 1, 3) * (1 - a) + hash(i + 1, k + 1, 3) * a) * b;
};
/** How a shore runs: m out from the edge (below 0: over the land), and there how high, 1 on land and 0 under the water. up: how much higher the rock may stand, m. loose: how far a line of it strays, m. */
const SHAPES = {
  rock: { piece: 1.4, colour: 'gneiss', outs: [-3.6, -2, -0.6, 0.7, 2, 3.4], down: [1, 1, 0.97, 0.78, 0.42, 0], up: [0, 0.8, 1.2, 1.15, 0.9, 0], loose: 1.5 },
  sand: { piece: 4, colour: 'sand', outs: [-6.5, -3, 0, 2, 4, 6.5], down: [1, 1, 0.97, 0.7, 0.34, 0], up: [0, 0, 0, 0, 0, 0], loose: 3 },
  shingle: { piece: 2.5, colour: 'shingle', outs: [-2.4, -1.2, 0, 1.1, 2.2, 3.3], down: [1, 1, 0.9, 0.62, 0.3, 0], up: [0, 0, 0, 0, 0, 0], loose: 0.8 },
};

/** Rock or a beach from a to b instead of a wall. rocks: where the rock goes, which has a material of its own. p, q: towards land there. last: how the wall beside it ends, [towards the water, towards land, top], where ends says that there is one. roof: how high it may stand at x, z, for the decks above it. */
export function drawFarShore(structure, rocks, kind, a, b, p, q, ground, foot, ends, last, roof = () => Infinity) {
  const { piece, colour, outs, down, up, loose } = SHAPES[kind], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / piece)), low = foot + 0.05, pen = kind === 'rock' ? rocks : structure;
  const shade = (k) => (kind !== 'rock' || down[k] > 0.5 ? colour : down[k] ? 'damp-gneiss' : 'wet-gneiss'); // where the water reaches
  const row = (t) => {
    const [x, z] = mix(a, b, t), [u, v] = mix(p, q, t), X = Math.round(x * 10), Z = Math.round(z * 10); // the next piece begins at the same corner
    return outs.map((o, k) => {
      const strays = kind === 'rock' ? k > 0 : k === 0, far = o + (strays ? loose * (humps(x + 31 * k, z) - 0.5) + (kind === 'rock' ? hash(X, Z, k) - 0.5 : 0) : 0);
      const px = x - u * far, pz = z - v * far, g = ground(far > -0.4 ? x + u * 0.4 : px, far > -0.4 ? z + v * 0.4 : pz) + 0.03;
      return [px, Math.min(roof(px, pz), low + (g - low) * down[k] + up[k] * (0.55 * humps(px, pz) + 0.45 * hash(X, Z, k + 9))), pz];
    });
  };
  const close = (line, c, v, wall) => { // the end, seen from the side
    for (let k = 1; k < line.length; k++) { const [e, f] = [line[k], line[k - 1]]; pen.quad(e[0], foot, e[2], f[0], foot, f[2], ...f, ...e, shade(k)); }
    if (!wall) return;
    const [o, i, y] = last, P = (d, h) => [c[0] - v[0] * d, h, c[1] - v[1] * d];
    structure.quad(...P(o, foot), ...P(-i, foot), ...P(-i, y), ...P(o, y), 'pier');
  };
  let before = row(0);
  if (ends[0] !== 'same') close(before, a, p, ends[0] === 'wall');
  for (let i = 1; i <= n; i++) {
    const next = row(i / n);
    for (let k = 1; k < outs.length; k++) {
      pen.quad(...before[k], ...next[k], ...next[k - 1], ...before[k - 1], shade(k));
      if (kind !== 'rock') structure.slope(1 - down[k], 1 - down[k - 1]);
    }
    before = next;
  }
  if (ends[1] !== 'same') close(before, b, q, ends[1] === 'wall');
}
