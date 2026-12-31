// The paved square inside the tram's loop at Wieselgrensplatsen (T46), read off the city's aerial photos of 2021 and 2025 (CC0) to about half a metre: one floor of reddish-grey paving from the lawn in the
// west to the platforms, with three low hedges in arcs. That they are hedges and no walls, and how high, is a guess. The loop's own bed: PAVED in features/track-beds.js.
const FLOOR = [[-1900.2, -1494.3], [-1898.2, -1502.5], [-1894.6, -1509], [-1888.4, -1513.9], [-1887.5, -1516], [-1880.5, -1519.3], [-1871.8, -1518.4], [-1851.8, -1513], [-1833, -1508.6], [-1828, -1507.4],
  [-1828, -1485.6], [-1851.8, -1479.2], [-1865.7, -1473.2], [-1872.7, -1469.6], [-1880.5, -1469.4], [-1886.4, -1471.6], [-1891.6, -1475.2], [-1896.6, -1481], [-1899.6, -1486.6]];
/** For BESIDE in features/pitches.js. */
export const WIESELGREN_GROUND = [['schoolslab', FLOOR]];
/** Nothing is planted or set out there by chance. */
export const WIESELGREN_KEPT = [FLOOR];
const ARCS = [
  [[-1892.5, -1492.5], [-1891.8, -1496.4], [-1890.3, -1500.8], [-1887.5, -1504.3], [-1883.3, -1507.7]],
  [[-1877, -1508.6], [-1872.9, -1508.8], [-1868.3, -1507.3], [-1864.9, -1504.7], [-1862.4, -1502.3], [-1861.6, -1499.9]],
  [[-1885.9, -1480.5], [-1883.1, -1478.6], [-1879.2, -1477.6], [-1873.6, -1477.3], [-1868.8, -1478.4]],
];
/** What features/seen-courts.js plants. */
export const WIESELGREN_SHRUBS = ARCS.flatMap((line) => line.slice(1).map(([x, z], i) => {
  const [a, b] = line[i], dx = x - a, dz = z - b;
  return { x: a + dx / 2, z: b + dz / 2, rot: Math.atan2(dx, dz), len: Math.hypot(dx, dz) + 0.15, kind: 'hedge', wide: 0.8, h: 0.9, luck: (i * 0.382) % 1, bedded: 1 };
}));
