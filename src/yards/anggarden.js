// Änggården's rows of the 1910s and 1920s: every house has its own strip of garden behind it, parted from the next by a hedge or a fence, with a shed or a
// greenhouse at the end of some. The city's aerial photo of 2025 shows the strips; which ones have a hedge and where a shed stands is invented, always the same.
const AREA = [-1290, 2830, -920, 3290];                     // m, x and z
const HOMES = new Set(['house', 'semidetached_house', 'terrace', 'detached']);
const LONG = 13, FROM = 0.8, SAME = 0.6, TO_STREET = 11;    // m: a strip, its hedge starts so far from the wall, corners this near are one, on a street's side there is no garden
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses now and then. tools: what placeRows (place.js) knows; `gardens`: the lists of placeGardens, which get the sheds. */
export function* placeRowGardens(ctx, { along, add, crowded, free }, gardens) {
  const houses = [];
  for (const b of ctx.buildings.data) {
    const r = b.r[0], x = r[0] / 10, z = -r[1] / 10;
    if (x > AREA[0] && x < AREA[2] && z > AREA[1] && z < AREA[3] && HOMES.has(b.c)) houses.push(Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, -r[2 * i + 1] / 10]));
  }
  yield;
  const near = ([ax, az], [bx, bz]) => Math.hypot(ax - bx, az - bz) < SAME;
  let n = 0;
  for (const [h, ring] of houses.entries()) for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // A wall that two houses share runs out into the garden behind them.
    if (L < 6 || !houses.some((o, k) => k > h && o.some((p) => near(p, a)) && o.some((p) => near(p, b)))) continue;
    for (const [[x, z], [fx, fz]] of [[a, b], [b, a]]) {
      const dx = (x - fx) / L, dz = (z - fz) / L, luck = hash(x, z, 1), kind = luck < 0.65 ? 'hedge' : luck < 0.85 ? 'fence' : 'shrubs';
      if (ctx.nearestRoad(x + dx * 4, z + dz * 4, TO_STREET, (s) => s.cls !== 'footway' && s.cls !== 'path')) continue;
      along(x, z, dx, dz, FROM, LONG, (u, v) => free(u, v, 0.6) && !crowded(u, v, 0.9), (u, v, len) => { add(u, v, dx, dz, len, kind, 'border', hash(x, z, 2), kind === 'fence' ? 1 : 0.9 + 0.5 * hash(x, z, 3)); n++; });
      const sort = hash(x, z, 4) < 0.3 ? 'shed' : hash(x, z, 4) < 0.42 ? 'greenhouse' : null, u = x + dx * (LONG - 2) - dz * 2.6, v = z + dz * (LONG - 2) + dx * 2.6;
      if (sort && free(u, v, 1.5) && !crowded(u, v, 2)) gardens[sort].push({ x: u, z: v, rot: Math.atan2(dx, dz), luck: hash(x, z, 5) });
    }
    yield;
  }
  return n;
}
