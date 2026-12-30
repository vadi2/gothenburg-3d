// The cemeteries beyond the city's own streets, those of Kviberg, Nya Varvet, Backa and Västra Frölunda, as the city has surveyed them: far-cemeteries.json, made by pipeline/far_cemeteries.py.
// outskirts.js plants their trees, far-yards.js lays the paths, graves.js sets hedges and stones, cemetery-walls.js builds the walls.
import { flatToXZArray, ringBounds, ringTester } from '../core/geo.js';

const reads = new WeakMap(); // ctx -> what farCemeteries() promised

/** A ring with holes: { box: [x0, z0, x1, z1], has(x, z) }. */
export function area(rings) {
  const inside = rings.map(ringTester), { minx, minz, maxx, maxz } = ringBounds(rings[0]);
  return { box: [minx, minz, maxx, maxz], has: (x, z) => x > minx && x < maxx && z > minz && z < maxz && inside.every((test, i) => test(x, z) === !i) };
}

/** Promises [{ gravel, land: [area], paths: [rings of the layer, as triangulateRings takes them], paved: [area; without the gravel that has graves on it], rows: [{ line, share: of its graves that have a frame, 0 to 1 }], hedges: [line], walls, fences: as in cemetery-walls.json, trees: [[x, z, height, evergreen]] }], m; none if the layer does not come. */
export function farCemeteries(ctx) {
  if (!reads.has(ctx)) reads.set(ctx, ctx.load('far-cemeteries').then(({ places }) => places.map(unpack)).catch((e) => { console.warn('[data] no cemeteries beyond the city:', e.message); return []; }));
  return reads.get(ctx);
}

/** The trees of such a layer: [[x, z, height, evergreen]], m. */
export const unpackTrees = (flat) => Array.from({ length: flat.length / 4 }, (_, i) => [flat[4 * i] / 10, -flat[4 * i + 1] / 10, flat[4 * i + 2] / 10, flat[4 * i + 3]]);

function unpack({ gravel, land, paths, plots, rows, hedges, walls, fences, trees }) {
  const rings = paths.map((path) => path.map(flatToXZArray)), graves = plots.map((ring) => area([flatToXZArray(ring)]));
  return {
    gravel, paths, walls, fences, paved: rings.map(area).map(({ box, has }) => ({ box, has: (x, z) => has(x, z) && !graves.some((plot) => plot.has(x, z)) })), land: land.map((ring) => area([flatToXZArray(ring)])),
    rows: rows.map((row) => ({ line: flatToXZArray(row.slice(0, 4)), share: row[4] / 10 })), hedges: hedges.map(flatToXZArray),
    trees: unpackTrees(trees),
  };
}
