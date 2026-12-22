// Makes tree trunks solid for the bike. Registers ctx.postAt(x, z, r, dx, dz), which src/bike/bike.js asks
// about every step: the thin round post that a disc of radius r at x,z touches while moving towards (dx, dz).
// Posts are kept out of ctx.blockedAt on purpose: a trunk must not pull in the camera or count as a wall.
const CELL = 8, SIZE = 1 << 15;           // hashed grid of 8 m cells
const TRUNK = [0.24, 0.16, 0.2];          // m, per species, as drawn by trees.js

export default {
  name: 'tree-trunks',
  order: 1, // only registers an updater; the trees are planted after boot
  init(ctx) {
    ctx.onUpdate(() => {
      if (ctx.postAt || !ctx.trees) return;
      const t0 = performance.now();
      ctx.postAt = index(ctx.trees.list);
      ctx.stats.treeTrunksMs = Math.round(performance.now() - t0);
    });
  },
};

const cellOf = (ix, iz) => (Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663)) & (SIZE - 1);

/** Counting sort into flat arrays: 60,000 trees in about 20 ms, once, and without an object each. */
function index(trees) {
  const start = new Uint32Array(SIZE + 1), cell = new Uint16Array(trees.length), posts = new Float32Array(trees.length * 3);
  trees.forEach((t, i) => { cell[i] = cellOf(Math.floor(t.x / CELL), Math.floor(t.z / CELL)); start[cell[i] + 1]++; });
  for (let c = 0; c < SIZE; c++) start[c + 1] += start[c];
  const next = start.slice();
  trees.forEach((t, i) => { posts.set([t.x, t.z, TRUNK[t.sp] * t.s], 3 * next[cell[i]]++); });

  return (x, z, r, dx, dz) => {
    const m = r + 0.5; // wider than any trunk
    for (let ix = Math.floor((x - m) / CELL); ix <= Math.floor((x + m) / CELL); ix++) {
      for (let iz = Math.floor((z - m) / CELL); iz <= Math.floor((z + m) / CELL); iz++) {
        const c = cellOf(ix, iz);
        for (let i = start[c] * 3; i < start[c + 1] * 3; i += 3) {
          const px = posts[i] - x, pz = posts[i + 1] - z, reach = r + posts[i + 2];
          if (px * px + pz * pz < reach * reach && px * dx + pz * dz > 0) return { kind: 'tree', x: posts[i], z: posts[i + 1], r: posts[i + 2] };
        }
      }
    }
    return null;
  };
}
