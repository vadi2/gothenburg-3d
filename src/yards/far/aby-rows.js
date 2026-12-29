// The gardens of the row houses in Åby, Mölndal (T59): a path of slabs from every door to the street, a terrace behind every home, and hedges. All made up. The other drives, paths, car parks and hedges there: aby.js.
/** The street side of a row in the way its wall runs (the house on the left), how many homes, metres from there to the street, and the garden side, the same way. */
const ROWS_OF_HOMES = [
  [2381.5, 6574.6, 2312.5, 6569.8, 7, 8.4, 2311.8, 6580.5, 2380.7, 6585.3],
  [2385.9, 6521.3, 2317.8, 6516.5, 10, 11.5, 2317.1, 6526.4, 2385.2, 6531.2],
  [2389.6, 6464.2, 2321.3, 6459.4, 10, 11.2, 2320.6, 6469.5, 2388.9, 6474.3],
  [2393.3, 6407.0, 2325.7, 6402.3, 10, 11.0, 2325.0, 6412.8, 2392.6, 6417.6],
  [2397.3, 6359.5, 2329.5, 6354.8, 10, 20.5, 2328.7, 6365.6, 2396.6, 6370.3],
  [2469.1, 6580.9, 2390.7, 6575.4, 8, 8.7, 2390.0, 6585.9, 2468.3, 6591.4],
  [2462.5, 6526.5, 2394.2, 6521.8, 10, 11.8, 2393.5, 6532.0, 2461.8, 6536.8],
  [2439.2, 6467.6, 2398.3, 6464.7, 6, 10.8, 2397.6, 6474.8, 2438.5, 6477.7],
  [2510.9, 6364.5, 2433.4, 6407.5, 13, 10.5, 2438.3, 6416.4, 2515.9, 6373.4],
  [2487.7, 6322.5, 2421.9, 6359.0, 11, 19.4, 2427.0, 6368.2, 2492.9, 6331.7],
  [2564.9, 6530.4, 2504.7, 6563.7, 7, 8.1, 2509.7, 6572.7, 2569.8, 6539.3],
  [2538.2, 6483.1, 2478.3, 6516.3, 10, 10.9, 2483.2, 6525.2, 2543.1, 6492.0],
  [2509.4, 6431.3, 2450.0, 6464.3, 10, 11.0, 2455.1, 6473.5, 2514.5, 6440.5],
  [2618.1, 6500.8, 2574.8, 6524.7, 5, 7.8, 2579.8, 6533.7, 2623.1, 6509.7],
  [2612.0, 6442.4, 2546.8, 6478.5, 11, 11.5, 2551.7, 6487.3, 2616.9, 6451.2],
  [2571.9, 6397.3, 2518.1, 6427.1, 9, 11.2, 2522.9, 6435.8, 2576.7, 6406.0],
];
const DEEP = 8; // m of garden behind a home

/** What lies before the wall from (x0, z0) to (x1, z1): the ring from `from` to `to` along it, `near` to `out` metres off. */
const before = ([x0, z0, x1, z1]) => {
  const L = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / L, (z1 - z0) / L], at = (s, out) => [x0 + u[0] * s - u[1] * out, z0 + u[1] * s + u[0] * out];
  return { L, at, ring: (from, to, near, out) => [at(from, near), at(to, near), at(to, out), at(from, out)] };
};
export const PAVED = [], HEDGES = [];
for (const [ax, az, bx, bz, homes, reach, cx, cz, dx, dz] of ROWS_OF_HOMES) {
  const front = before([ax, az, bx, bz]), back = before([cx, cz, dx, dz]), w = front.L / homes, wide = w > 9, door = wide ? 4.3 : 0.6;
  for (let i = 0; i < homes; i++) {
    PAVED.push([i % 3 ? '#b3aea4' : '#a5a199', front.ring(i * w + door, i * w + door + 1.2, 0, reach)], ['#a5a199', back.ring(i * w + 0.5, i * w + (wide ? 5 : 4.7), 0, 2.8)]);
    HEDGES.push([front.at(i * w + door + 1.6, reach - 0.9), front.at((i + 1) * w + door - 0.4, reach - 0.9)]);
    if (i) HEDGES.push([back.at(i * w, 0.6), back.at(i * w, DEEP)]);
  }
  HEDGES.push([back.at(0, 0.6), back.at(0, DEEP), back.at(back.L, DEEP), back.at(back.L, 0.6)]);
}
