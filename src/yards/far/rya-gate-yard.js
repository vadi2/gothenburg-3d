// The gate yard of the car terminal in Rya's port, x -6215 to -6121, z 1583 to 1695 (T61): lanes, hatched islands and the fence that parts it from the fields of new cars. The ground is in rya-port.js.
// Traced on the city's aerial photo of 2023 (CC0), metres, x east and z south; heights are guesses. Format as in ../far.js.
const WHITE = '#d6d6cf', YELLOW = '#c9b96a', KERB = '#a6a49c', FENCE = '#8d9496', HALF = 0.08; // m: half a line
/** A line along points. */
const along = (colour, points, half = HALF) => points.slice(1).map(([x1, z1], i) => {
  const [x0, z0] = points[i], l = Math.hypot(x1 - x0, z1 - z0), u = (-(z1 - z0) / l) * half, v = ((x1 - x0) / l) * half;
  return [colour, [[x0 + u, z0 + v], [x1 + u, z1 + v], [x1 - u, z1 - v], [x0 - u, z0 - v]]];
});
/** An island: its edge, and strokes across it at 45 degrees. */
const island = (ring, every = 1.6) => {
  const out = along(YELLOW, [...ring, ring[0]]), side = ([x, z]) => x + z, low = Math.min(...ring.map(side)), high = Math.max(...ring.map(side));
  for (let s = low + every; s < high; s += every) {
    const cut = ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], a = side(p) - s, b = side(q) - s; return a * b < 0 ? [[p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]] : []; });
    if (cut.length === 2 && Math.hypot(cut[0][0] - cut[1][0], cut[0][1] - cut[1][1]) > 0.5) out.push(...along(WHITE, cut));
  }
  return out;
};
/** An arrow on the ground from a to b. */
const arrow = ([x0, z0], [x1, z1]) => {
  const l = Math.hypot(x1 - x0, z1 - z0), u = (x1 - x0) / l, v = (z1 - z0) / l, neck = [x1 - u * 1.4, z1 - v * 1.4];
  return [...along(WHITE, [[x0, z0], neck], 0.1), [WHITE, [[x1, z1], [neck[0] - v * 0.45, neck[1] + u * 0.45], [neck[0] + v * 0.45, neck[1] - u * 0.45]]]];
};
export const LINES = [
  ...island([[-6173, 1611.5], [-6163, 1614], [-6158.8, 1618.5], [-6158.4, 1624], [-6162, 1629], [-6167, 1630], [-6174, 1628], [-6178, 1625.5], [-6173.5, 1622]]),
  ...island([[-6199.5, 1618], [-6197.5, 1611.5], [-6194.5, 1610.2], [-6191, 1611.5], [-6190.4, 1614.5], [-6193, 1617.6], [-6197, 1619.5]]),
  ...along(YELLOW, [[-6182.5, 1601.5], [-6178.5, 1606], [-6177.8, 1612], [-6179.5, 1618], [-6184, 1623.5], [-6190, 1627]]), // the turning circle round the smaller island
  ...[[[-6175, 1601.5], [-6148, 1609.5]], [[-6173, 1606.5], [-6149, 1613.6]], [[-6172, 1611], [-6152, 1617.6]]].flatMap((lane) => along(WHITE, lane)), // three lanes at the gate
  ...along(WHITE, [[-6183, 1628.5], [-6157, 1638.8]]), ...along(WHITE, [[-6200, 1660.4], [-6167, 1660.6]]), ...along(YELLOW, [[-6146, 1610], [-6134, 1613], [-6132.6, 1622], [-6135.5, 1636], [-6143, 1641.5], [-6152, 1643]]),
  ...[[[-6165, 1597.4], [-6168.8, 1596]], [[-6153, 1616], [-6149, 1617.4]], [[-6190, 1632.4], [-6186, 1633.4]], [[-6172, 1632.6], [-6168, 1633.8]], [[-6152, 1647.6], [-6148.4, 1647.8]], [[-6188, 1655.2], [-6183.6, 1655.4]], [[-6163, 1665.4], [-6163, 1670]], [[-6181, 1682.6], [-6185.4, 1682.6]]].flatMap((ends) => arrow(...ends)),
];
/** A low wall of concrete or a fence from place to place, as BLOCKS: `wide`, `tall`, m. */
const run = (points, wide, tall, colour) => points.slice(1).map(([x1, z1], i) => { const [x0, z0] = points[i]; return [(x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), wide, tall, (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI, colour]; });
export const BLOCKS = [
  ...run([[-6196, 1582], [-6165, 1592.4], [-6135, 1603.2], [-6129.5, 1607.5], [-6126.6, 1614], [-6126, 1640], [-6125.6, 1695]], 0.12, 2.2, FENCE),
  ...[[[-6192.5, 1594.3], [-6187, 1596]], [[-6181, 1597.8], [-6175.5, 1599.6]], [[-6169.4, 1601.6], [-6163.5, 1602.2]], [[-6158.8, 1603.2], [-6147.6, 1607]], [[-6197, 1627.4], [-6192, 1629.3]], [[-6185.6, 1631.2], [-6180.2, 1632.8]], [[-6174.4, 1634.6], [-6169, 1636.4]], [[-6163.2, 1638.4], [-6157.6, 1640.2]]].flatMap((ends) => run(ends, 0.5, 0.8, KERB)), // barriers between the lanes
  [-6156, 1607, 5, 2.4, 0.18, -17, KERB], [-6152, 1612.5, 6, 2.4, 0.18, -17, KERB], [-6122.6, 1615.2, 2.4, 2.4, 2.6, 0, '#a8744a'], [-6122.4, 1622, 3.4, 5.4, 2.8, 0, '#b9bcb8'],
];
export const FELLED = [[-6157.5, 1609.5], [-6136.5, 1615.5], [-6124.5, 1619.5]];
