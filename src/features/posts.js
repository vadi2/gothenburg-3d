// Makes thin things solid for the bike: tree trunks, lamps, benches, bollards, bins, signs, tram masts, bike racks.
// Features list what they have drawn with ctx.posts.push({ kind, items: [{ x, z, rot }], parts }), at any time.
//   parts: [[ax, az, bx, bz, r], ...] is the footprint in the model's own metres (front towards +z): bars of
//   half thickness r from a to b, or round posts where a = b. It may also be a function of the item.
//   onDeck: true for things on a viaduct: they stand at their own height, item.y, and the street below stays free.
// This file indexes the lists and registers ctx.postAt(x, z, r, dx, dz, y), which src/bike/bike.js asks every
// step: what does a disc of radius r at x,z touch while moving towards (dx, dz), at height y?
// Posts are kept out of ctx.blockedAt on purpose: a lamp must not pull in the camera or count as a wall.
const CELL = 8;                           // hashed grid of 8 m cells
const MARGIN = 0.5;                       // m; the largest disc that may be asked about
const HEADROOM = 2.5;                     // m; a bike this far above or below passes, e.g. on a bridge
const TRUNK = [0.24, 0.16, 0.2];          // m, per species, as drawn by trees.js

export default {
  name: 'posts',
  order: 1, // only registers an updater; the lists arrive after boot
  init(ctx) {
    const lists = [], ms = (ctx.stats.postsMs = {});
    let trees = false, docks = false, taken = 0;
    ctx.onUpdate(() => {
      if (!trees && ctx.trees) { trees = true; ctx.posts.push({ kind: 'tree', items: ctx.trees.list, parts: (t) => [[0, 0, 0, 0, TRUNK[t.sp] * t.s]] }); }
      if (!docks && ctx.bikeShare) { docks = true; ctx.posts.push(dockRows(ctx.bikeShare)); }
      ctx.postsIndexed = taken === ctx.posts.length; // false while postAt does not know all of them yet
      if (ctx.postsIndexed) return;
      const t0 = performance.now(), { kind, items, parts, onDeck } = ctx.posts[taken++]; // one list per frame
      lists.push(Object.assign(index(kind, items, parts), { onDeck: onDeck && nearestHeight(items) }));
      ms[kind] = Math.round(performance.now() - t0);
    });

    ctx.postAt = (x, z, r, dx, dz, y) => {
      for (const touching of lists) {
        const hit = touching(x, z, r, dx, dz);
        if (hit && (y === undefined || Math.abs((touching.onDeck ? touching.onDeck(hit.x, hit.z) : ctx.heightAt(hit.x, hit.z)) - y) < HEADROOM)) return hit;
      }
      return null;
    };
  },
};

/** The height of whichever item stands nearest. For the few things that are not on the ground, and asked on touch only. */
const nearestHeight = (items) => (x, z) => {
  let best = Infinity, y = 0;
  for (const it of items) { const d = (it.x - x) ** 2 + (it.z - z) ** 2; if (d < best) { best = d; y = it.y; } }
  return y;
};

/** Bike-share stations: the docks with their bikes are one long block, front towards the street, with a sign at one end. */
export function dockRows({ stations, halfLen }) {
  const row = halfLen - 1.05;
  return {
    kind: 'dock',
    shade: stations.flatMap((s) => s.shade), // the block is too coarse for sky-contact.js
    items: stations.map((s) => ({ x: s.x, z: s.z, rot: s.facing, k: Math.sin(s.heading - s.facing) })), // k: ±1, which end has the sign
    parts: ({ k }) => [[(0.3 - row) * k, -0.4, (0.3 + row) * k, -0.4, 0.5], [(0.3 - row) * k, 0.4, (0.3 + row) * k, 0.4, 0.5], [(0.3 - halfLen) * k, -0.65, (0.3 - halfLen) * k, -0.35, 0.1]],
  };
}

/** Counting sort into flat arrays: 60,000 trees in about 20 ms, once, and without keeping an object each. */
function index(kind, items, parts) {
  const bars = []; // ax, az, bx, bz, r
  for (const it of items) {
    const s = Math.sin(it.rot || 0), c = Math.cos(it.rot || 0);
    for (const [ax, az, bx, bz, r] of typeof parts === 'function' ? parts(it) : parts) {
      bars.push(it.x + ax * c + az * s, it.z - ax * s + az * c, it.x + bx * c + bz * s, it.z - bx * s + bz * c, r);
    }
  }
  const n = bars.length / 5, size = 2 ** Math.ceil(Math.log2(Math.max(64, n / 2)));
  const cellOf = (ix, iz) => (Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663)) & (size - 1);
  const eachCell = (i, fn) => { // every cell from which a disc could touch bar i
    const [ax, az, bx, bz, r] = [bars[i], bars[i + 1], bars[i + 2], bars[i + 3], bars[i + 4] + MARGIN];
    const x1 = Math.floor((Math.max(ax, bx) + r) / CELL), z1 = Math.floor((Math.max(az, bz) + r) / CELL);
    for (let ix = Math.floor((Math.min(ax, bx) - r) / CELL); ix <= x1; ix++) {
      for (let iz = Math.floor((Math.min(az, bz) - r) / CELL); iz <= z1; iz++) fn(cellOf(ix, iz));
    }
  };
  const start = new Uint32Array(size + 1);
  for (let i = 0; i < 5 * n; i += 5) eachCell(i, (c) => { start[c + 1]++; });
  for (let c = 0; c < size; c++) start[c + 1] += start[c];
  const next = start.slice(), flat = new Float32Array(start[size] * 5);
  for (let i = 0; i < 5 * n; i += 5) eachCell(i, (c) => { const o = 5 * next[c]++; for (let k = 0; k < 5; k++) flat[o + k] = bars[i + k]; });

  return (x, z, r, dx, dz) => {
    const c = cellOf(Math.floor(x / CELL), Math.floor(z / CELL));
    for (let i = start[c] * 5; i < start[c + 1] * 5; i += 5) {
      const ax = flat[i], az = flat[i + 1], ux = flat[i + 2] - ax, uz = flat[i + 3] - az, reach = r + flat[i + 4];
      const t = ux || uz ? Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))) : 0;
      const px = ax + ux * t - x, pz = az + uz * t - z; // from the disc to the nearest point of the bar
      if (px * px + pz * pz < reach * reach && px * dx + pz * dz > 0) return { kind, x: x + px, z: z + pz, r: flat[i + 4] };
    }
    return null;
  };
}
