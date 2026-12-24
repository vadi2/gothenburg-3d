// The garden on the deck south of the round timber hall (modern-halls.js): lawn, planted beds, a terrace of concrete, a pale path in loops for small
// electric cars and bikes, a stair house down to the street. All outlines are traced off the city's aerial photo of 2025, in world metres (x, z);
// the height of the stair house comes from its shadow there. What grows in the beds and the walls and glass of the stair house are guesses.
import { ShapeUtils, Vector2 } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { hash01, pointInRing } from '../../core/geo.js';
import { at, edges, ROOM, wall } from './facade.js';
import { leaves } from './planters.js';

const LAWN = paint('#64773d', 'step'), SOIL = paint('#6d5f49', 'step'), SLABS = paint('#b3aea1', 'paving'), LOOP = paint('#bdb9ae', 0), SLATE = paint('#6f6f70', 'paving'), BRICK = paint('#8b7a72', 'paving');
const RUBBER = paint('#4b6d86', 0), SHEET = paint('#e4e4e0', 0), POST = paint('#55585a', 0), RUST = paint('#7a5136', 'step'), CLAD = paint('#5b4a3c', 'wood'), TREADS = paint('#a5938c', 'step');
const GREEN = ['#4f5c3c', '#5e6b3f', '#6f7344', '#7c6f4e'].map((c) => paint(c, 'step'));

const MOWN = [[1798.6, 2010], [1811.8, 2047.5], [1814.9, 2053.4], [1836.2, 2045.3], [1845.5, 2047.3], [1901, 2026.6], [1896, 2008], [1880, 2004], [1868, 2000], [1864, 2003], [1852, 2010], [1840, 2014], [1828, 2015], [1815, 2013], [1806, 2008]];
const TERRACE = [[1819, 2012], [1819.1, 2019], [1820, 2023.8], [1826, 2024.7], [1831.5, 2025], [1833.8, 2028.1], [1840, 2031.9], [1841.1, 2035], [1845, 2034.7], [1848.8, 2032.5], [1848.8, 2025.6], [1852.8, 2023.4], [1852.2, 2018.8], [1855, 2013.8], [1863.8, 2011.2], [1868.8, 2003.1], [1866, 1999], [1850, 2010], [1835, 2014]];
const BEDS = [
  [[1853, 2019], [1855, 2014.3], [1863.8, 2011.6], [1869, 2003.4], [1873, 1996], [1880, 1995.4], [1890, 2000], [1893, 2004], [1886, 2005.4], [1880, 2005.8], [1874.5, 2008.4], [1871, 2014], [1868, 2017.4], [1861.8, 2018], [1861, 2026], [1856, 2027], [1853.3, 2024]],
  [[1866, 2035], [1869, 2032.6], [1877, 2032.8], [1881.4, 2033.4], [1879.6, 2034.3], [1874.8, 2036.1], [1869, 2038.2], [1865.8, 2038.4]],
  [[1824.5, 2034], [1828, 2032], [1832, 2035], [1832.5, 2041], [1831, 2045], [1825, 2047], [1824, 2041]],
  [[1834, 2037], [1838, 2036], [1839.5, 2041], [1839, 2044.6], [1834.5, 2045], [1833.5, 2041]],
];
const RING = [[1863.7, 2022.5], [1870, 2019.4], [1872.5, 2011.9], [1876.9, 2008.8], [1884.4, 2005.9], [1888.8, 2007.5], [1890.6, 2013.8], [1892.5, 2022.5], [1892.5, 2024.6], [1888.8, 2025.6], [1884.4, 2027.5], [1880.6, 2032.5], [1876.9, 2033.4], [1871.9, 2032.5], [1865, 2030.6], [1863.4, 2027.5]];
const round = (x, z, r) => Array.from({ length: 8 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 4), z + r * Math.sin((i * Math.PI) / 4)]);
const ISLANDS = [
  [[1875.6, 2012.5], [1878.4, 2013.1], [1879, 2016.9], [1876.9, 2020], [1873.1, 2025.6], [1871.6, 2028.4], [1866.9, 2028.4], [1865.6, 2026.3], [1866.9, 2023.1], [1871.9, 2020], [1874.1, 2016.3]],
  [[1881.9, 2009.1], [1885, 2008], [1887.5, 2010], [1888, 2013.1], [1885.6, 2015.1], [1882.5, 2014.4], [1880.9, 2011.3]],
  round(1881.6, 2017.7, 1.1), round(1887.1, 2020, 2.9),
  [[1877.5, 2021.6], [1880.6, 2020.8], [1882.2, 2022.5], [1881.9, 2025.6], [1879.7, 2025.6], [1879.4, 2028.8], [1877.8, 2031.1], [1875.3, 2030.6], [1874.5, 2028.1], [1875.6, 2024.4]],
];
const WAYS = [ // [colour, metres wide, its middle line]
  [BRICK, 2, [[1799.6, 2010.5], [1803, 2018], [1808, 2030], [1813.5, 2039], [1816.8, 2043.4], [1819, 2044.4], [1820.8, 2043], [1821.3, 2038], [1821, 2024.5]]],
  [SLATE, 2.2, [[1882, 2004.6], [1876.5, 2006.6], [1872.6, 2009.6], [1870.4, 2015.2], [1867.6, 2018.3], [1863.2, 2019.4], [1862.3, 2026.5]]],
  [LOOP, 1.6, [[1892, 2023.6], [1896.6, 2025.6]]],
  [SLABS, 2.6, [[1856, 2028], [1864.6, 2028.6]]],
  [SLABS, 1.2, [[1842.5, 2034.6], [1843.2, 2043]]],
];
const KIOSKS = [[1864.8, 2020.4, 2, 2.2, 2.5], [1857, 2022.6, 3.4, 1.8, 2.3]]; // middle, size, height
const STAIRS = [[1840, 2043.4], [1850, 2039.7], [1852, 2044.6], [1845.5, 2047.1], [1841.4, 2046.2]];
/** The stair house, from the terrace down to the street: its end stands two metres out of the deck. */
const HOUSE = [[1848.9, 2034], [1852.8, 2032.5], [1857.3, 2045.7], [1853.5, 2047.2]], HOUSE_HIGH = 4.6;

/** Through every point of a ring, on a curve; n points for each. */
export const smooth = (ring, n) => ring.flatMap((B, i) => {
  const [A, C, D] = [-1, 1, 2].map((k) => ring[(i + k + ring.length) % ring.length]);
  return Array.from({ length: n }, (_, k) => { const t = k / n; return [0, 1].map((c) => B[c] + 0.5 * t * (C[c] - A[c] + t * (2 * A[c] - 5 * B[c] + 4 * C[c] - D[c] + t * (3 * (B[c] - C[c]) + D[c] - A[c])))); });
});

/** `local`: a point of the world in the frame of the landmark. */
export const houseOutline = (local) => HOUSE.map(local);

/** Draws it. land(x): height of the deck. Returns taken(x, z), local: no bush of the slope may stand there. */
export function garden(p, f, land, drop, local) {
  const sheet = (ring, up, hex, holes = []) => {
    const all = [ring, ...holes].flat(), P = (i) => [all[i][0], land(all[i][0]) + up, all[i][1]];
    for (const [a, b, c] of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), holes.map((h) => h.map((v) => new Vector2(...v))))) f.tri(hex, P(a), P(b), P(c), [0, 1, 0]);
  };
  const lawn = MOWN.map(local), lawnLine = lawn.flat();
  sheet(lawn, 0.06, LAWN);
  const beds = BEDS.map((b) => smooth(b, 3).map(local)), loops = ISLANDS.map((r) => smooth(r, 4).map(local));
  for (const bed of beds) sheet(bed, 0.12, SOIL);
  sheet(TERRACE.map(local), 0.16, SLABS);
  for (const [hex, wide, line] of WAYS) {
    const L = line.map(local), side = L.map(([x, z], i) => { const [ax, az] = L[Math.max(0, i - 1)], [bx, bz] = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az); return [-(bz - az) / l, (bx - ax) / l].map((v) => (v * wide) / 2); });
    const Q = (i, s) => { const x = L[i][0] + side[i][0] * s; return [x, land(x) + 0.2, L[i][1] + side[i][1] * s]; };
    for (let i = 0; i + 1 < L.length; i++) f.quad(hex, Q(i, 1), Q(i + 1, 1), Q(i + 1, -1), Q(i, -1), [0, 1, 0]);
  }
  sheet(smooth(RING, 4).map(local), 0.24, LOOP, loops);
  for (const loop of loops) sheet(loop, 0.22, SOIL);
  sheet(smooth(round(1898.5, 2024.9, 3), 2).map(local), 0.24, RUBBER);
  sheet(STAIRS.map(local), 0.18, TREADS);

  // Nothing grows on the slate path and where the kiosks stand.
  const slate = WAYS[1][2], kept = [...slate.slice(1).map((b, i) => [slate[i], b]), ...KIOSKS.map(([x, z, w, d]) => [[x - w / 2, z], [x + w / 2, z], d])].map(([a, b, d = 2.2]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l, h = d / 2 + 0.6;
    return [[a[0] - u * 0.6 - v * h, a[1] - v * 0.6 + u * h], [b[0] + u * 0.6 - v * h, b[1] + v * 0.6 + u * h], [b[0] + u * 0.6 + v * h, b[1] + v * 0.6 - u * h], [a[0] - u * 0.6 + v * h, a[1] - v * 0.6 - u * h]].flatMap(local);
  });
  // Low planting, thick in the beds and thinner in the islands.
  [...beds, ...loops].forEach((ring, k) => {
    const xs = ring.map((v) => v[0]), zs = ring.map((v) => v[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), w = Math.max(...xs) - x0, d = Math.max(...zs) - z0, line = ring.flat();
    for (let i = 0; i < w * d * 0.55; i++) {
      const seed = i * 3.1 + k * 517, x = x0 + w * hash01(seed), z = z0 + d * hash01(seed + 1.3), s = 0.35 + 0.5 * hash01(seed + 2.1);
      if ([[s, 0], [-s, 0], [0, s], [0, -s]].some(([u, v]) => !pointInRing(x + u, z + v, line))) continue;
      if (kept.some((r) => pointInRing(x, z, r))) continue;
      const y = land(x) + 0.12, tone = Math.floor(hash01(seed + 2.7) * GREEN.length);
      p.cyl(s, s * 0.75, s * 0.5, 6, GREEN[tone], x, y + s * 0.25, z); p.cyl(s * 0.4, s, s * 0.45, 6, GREEN[tone], x, y + s * 0.72, z);
      leaves(f, 36, [x, y, z], s, (h) => s * 1.05 * Math.sqrt(1 - Math.max(0, h * 1.4 - 0.5) ** 2), 0.16, [GREEN[tone], GREEN[(tone + 1) % GREEN.length]], seed);
    }
  });
  // The stair house with its planted roof, the white awning on the terrace, two kiosks.
  const house = houseOutline(local), foot = land(house[0][0]), top = foot + HOUSE_HIGH;
  const sides = edges(house), [door, , street] = sides;
  for (const e of sides) wall(f, e, -drop, top, CLAD);
  for (const [e, y0] of [[door, foot + 0.1], [street, 0.1]]) { // glass at both ends: a door to the terrace, and the stairs behind panes towards the street
    const pane = { ...e, a: at(e, 0.6, 0.04), b: at(e, e.len - 0.6, 0.04), len: e.len - 1.2 };
    wall(f, pane, y0, top - 0.6, ROOM); f.grid(pane, y0, top - 0.6, 1.3, Math.round((top - y0) / 2.4), POST, 0.08, 0.03);
  }
  p.prism(p.grow(house, 0.15), top, top + 0.3, POST, RUST);
  const box = ([x, z], w, d, y0, y1, hex) => { const ring = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => local([x + u / 2, z + v / 2])), g = land(ring[0][0]); p.prism(ring, g + y0, g + y1, hex, hex); };
  box([1828.6, 2022.4], 4.4, 5, 2.7, 2.85, SHEET);
  for (const [u, v] of [[-2, -2.2], [2, -2.2], [2, 2.2], [-2, 2.2]]) box([1828.6 + u, 2022.4 + v], 0.09, 0.09, 0, 2.7, POST);
  for (const [x, z, w, d, high] of KIOSKS) box([x, z], w, d, 0, high, SHEET);
  return (x, z) => pointInRing(x, z, lawnLine);
}
